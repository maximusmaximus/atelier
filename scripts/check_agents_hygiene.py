#!/usr/bin/env python3
"""Zero-dependency CI hygiene guard for AGENTS.md and companion agent docs.

Checks:
  1. AGENTS.md UTF-8 byte budget (hard cap + headroom warning threshold).
  2. Relative markdown link and #heading-anchor resolution across doc roots.
  3. Backticked file:Symbol and file:line reference integrity.
  4. Unresolved <PLACEHOLDER> detection (opt-in via --no-placeholders or config).
  5. Companion code-review instructions link synchronization.
  6. Line-ending (LF), trailing whitespace, and final-newline hygiene.

Compatible with Python 3.7+ standard library only.
"""

import argparse
import json
import os
import re
import sys
import urllib.parse
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple

MAX_READ_BYTES = 5 * 1024 * 1024  # 5 MiB bound for untrusted/large repo files

DEFAULT_CONFIG: Dict[str, Any] = {
    "agents_file": "AGENTS.md",
    "max_bytes": 24000,
    "warn_bytes": 20000,
    "doc_roots": ["AGENTS.md", "README.md", "docs", ".github"],
    "review_instructions_file": ".github/instructions/code-review.instructions.md",
    "check_whitespace": True,
    "enforce_lf": True,
    "check_symbol_refs": True,
    "allow_placeholders": True,
}

ALLOWED_CONFIG_KEYS: Set[str] = set(DEFAULT_CONFIG.keys())

HTML_TAGS: Set[str] = {
    "a", "abbr", "b", "blockquote", "br", "code", "dd", "del", "details",
    "div", "dl", "dt", "em", "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i",
    "img", "ins", "kbd", "li", "mark", "ol", "p", "picture", "pre", "q", "s",
    "samp", "small", "source", "span", "strong", "sub", "summary", "sup",
    "table", "tbody", "td", "tfoot", "th", "thead", "tr", "u", "ul", "var",
}

EXTERNAL_SCHEMES = ("http://", "https://", "mailto:", "tel:", "data:", "ftp://")

FENCE_RE = re.compile(r"^\s*(`{3,}|~{3,})")
HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
MD_LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")
INLINE_CODE_RE = re.compile(r"(`+)([^`]+?)\1")
HTML_COMMENT_RE = re.compile(r"<!--.*?-->", re.DOTALL)

# Matches path/to/file.ext:SymbolName or path/to/file.ext:123 (no spaces or angle brackets).
SYMBOL_REF_RE = re.compile(
    r"^(?P<path>[A-Za-z0-9_.\-]+(?:/[A-Za-z0-9_.\-]+)+\.[A-Za-z0-9]{1,10}):(?P<target>[A-Za-z_][A-Za-z0-9_.]*|[0-9]+)$"
)

# Matches template placeholders such as <PROJECT_NAME>, <GAP-001>, or <one-line description>.
PLACEHOLDER_RE = re.compile(
    r"<(?P<inner>[A-Z][A-Z0-9_-]{2,}|[a-z][a-z0-9_./:-]*(?:\s+[A-Za-z0-9_./:'\",()-]+)+|[a-z][a-z0-9_-]*(?:/[a-z0-9_.:-]+)+)>"
)


class Finding:
    """Single hygiene error or warning."""

    def __init__(self, severity: str, check: str, path: str, message: str, line: Optional[int] = None) -> None:
        self.severity = severity  # "error" or "warning"
        self.check = check
        self.path = path
        self.message = message
        self.line = line

    def to_dict(self) -> Dict[str, Any]:
        data: Dict[str, Any] = {
            "severity": self.severity,
            "check": self.check,
            "path": self.path,
            "message": self.message,
        }
        if self.line is not None:
            data["line"] = self.line
        return data

    def format_text(self) -> str:
        loc = "%s:%d" % (self.path, self.line) if self.line is not None else self.path
        tag = "FAIL" if self.severity == "error" else "WARN"
        return "[%s] (%s) %s: %s" % (tag, self.check, loc, self.message)


class ConfigError(ValueError):
    """Raised when configuration is malformed or contains unknown keys."""


class HygieneConfig:
    """Validated configuration for hygiene checks."""

    def __init__(self, data: Dict[str, Any]) -> None:
        self.agents_file = _expect_str(data, "agents_file")
        self.max_bytes = _expect_positive_int(data, "max_bytes")
        self.warn_bytes = _expect_positive_int(data, "warn_bytes")
        if self.warn_bytes > self.max_bytes:
            raise ConfigError("warn_bytes (%d) must not exceed max_bytes (%d)" % (self.warn_bytes, self.max_bytes))
        self.doc_roots = _expect_str_list(data, "doc_roots")
        review_file = data.get("review_instructions_file")
        if review_file is not None and not isinstance(review_file, str):
            raise ConfigError("review_instructions_file must be a string or null")
        self.review_instructions_file = review_file or ""
        self.check_whitespace = _expect_bool(data, "check_whitespace")
        self.enforce_lf = _expect_bool(data, "enforce_lf")
        self.check_symbol_refs = _expect_bool(data, "check_symbol_refs")
        self.allow_placeholders = _expect_bool(data, "allow_placeholders")


def _expect_str(data: Dict[str, Any], key: str) -> str:
    val = data.get(key)
    if not isinstance(val, str) or not val.strip():
        raise ConfigError("%s must be a non-empty string" % key)
    return val


def _expect_positive_int(data: Dict[str, Any], key: str) -> int:
    val = data.get(key)
    if isinstance(val, bool) or not isinstance(val, int) or val <= 0:
        raise ConfigError("%s must be a positive integer" % key)
    return val


def _expect_bool(data: Dict[str, Any], key: str) -> bool:
    val = data.get(key)
    if not isinstance(val, bool):
        raise ConfigError("%s must be a boolean" % key)
    return val


def _expect_str_list(data: Dict[str, Any], key: str) -> List[str]:
    val = data.get(key)
    if not isinstance(val, list) or not all(isinstance(x, str) and x.strip() for x in val):
        raise ConfigError("%s must be a list of non-empty strings" % key)
    return list(val)


def load_config(repo_root: Path, config_path: Optional[Path]) -> HygieneConfig:
    """Load and strictly validate config JSON, rejecting unknown fields."""
    merged = dict(DEFAULT_CONFIG)
    target = config_path if config_path is not None else (repo_root / ".agents-hygiene.json")
    if target.exists():
        raw = read_bounded_bytes(target)
        try:
            parsed = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise ConfigError("Failed to parse %s: %s" % (target, exc))
        if not isinstance(parsed, dict):
            raise ConfigError("%s must contain a JSON object" % target)
        unknown = sorted(set(parsed.keys()) - ALLOWED_CONFIG_KEYS)
        if unknown:
            raise ConfigError("Unknown config key(s) in %s: %s" % (target, ", ".join(unknown)))
        merged.update(parsed)
    elif config_path is not None:
        raise ConfigError("Config file not found: %s" % config_path)
    return HygieneConfig(merged)


def read_bounded_bytes(path: Path) -> bytes:
    """Read file bytes up to MAX_READ_BYTES, failing closed on oversized files."""
    size = path.stat().st_size
    if size > MAX_READ_BYTES:
        raise ValueError("File exceeds %d byte safety limit: %s (%d bytes)" % (MAX_READ_BYTES, path, size))
    with path.open("rb") as handle:
        data = handle.read(MAX_READ_BYTES + 1)
    if len(data) > MAX_READ_BYTES:
        raise ValueError("File grew beyond %d byte safety limit during read: %s" % (MAX_READ_BYTES, path))
    return data


def rel_posix(path: Path, repo_root: Path) -> str:
    """Return path relative to repo_root using forward slashes."""
    return path.resolve().relative_to(repo_root.resolve()).as_posix()


def is_within_root(path: Path, repo_root: Path) -> bool:
    """Return True if path resolves inside repo_root (Python 3.7 compatible)."""
    try:
        path.resolve().relative_to(repo_root.resolve())
        return True
    except ValueError:
        return False


def collect_markdown_files(repo_root: Path, doc_roots: Sequence[str]) -> List[Path]:
    """Collect deduplicated sorted markdown files from configured roots."""
    found: Set[Path] = set()
    root_resolved = repo_root.resolve()
    for entry in doc_roots:
        candidate = (root_resolved / entry).resolve()
        if not candidate.exists():
            continue
        if candidate.is_file() and candidate.suffix.lower() == ".md":
            found.add(candidate)
        elif candidate.is_dir():
            for md_file in candidate.rglob("*.md"):
                if md_file.is_file():
                    found.add(md_file.resolve())
    return sorted(found, key=lambda p: p.as_posix())


def iter_non_fenced_lines(text: str) -> List[Tuple[int, str]]:
    """Return (1-based line_no, line_text) pairs outside fenced code blocks."""
    result: List[Tuple[int, str]] = []
    fence_char = ""
    fence_len = 0
    for idx, line in enumerate(text.splitlines(), start=1):
        match = FENCE_RE.match(line)
        if match:
            marker = match.group(1)
            if not fence_char:
                fence_char = marker[0]
                fence_len = len(marker)
                continue
            if marker[0] == fence_char and len(marker) >= fence_len and line.strip() == marker:
                fence_char = ""
                fence_len = 0
                continue
        if not fence_char:
            result.append((idx, line))
    return result


def strip_html_comments_preserve_lines(text: str) -> str:
    """Replace HTML comments with same-line-count whitespace so line numbers stay exact."""
    def _replace(match: re.Match) -> str:
        return "\n" * match.group(0).count("\n")

    return HTML_COMMENT_RE.sub(_replace, text)


def github_slugify(heading: str) -> str:
    """Approximate GitHub markdown heading slug generation."""
    cleaned = re.sub(r"`([^`]*)`", r"\1", heading)
    cleaned = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cleaned)
    cleaned = cleaned.strip().lower()
    out_chars: List[str] = []
    for ch in cleaned:
        if ch.isalnum() or ch in (" ", "-", "_"):
            out_chars.append(ch)
    slug = "".join(out_chars).replace(" ", "-")
    return slug


def extract_heading_slugs(text: str) -> Set[str]:
    """Return all GitHub-style heading anchors defined in a markdown document."""
    slugs: Set[str] = set()
    counts: Dict[str, int] = {}
    for _, line in iter_non_fenced_lines(text):
        match = HEADING_RE.match(line)
        if not match:
            continue
        base = github_slugify(match.group(2))
        if not base:
            continue
        seen = counts.get(base, 0)
        slug = base if seen == 0 else "%s-%d" % (base, seen)
        counts[base] = seen + 1
        slugs.add(slug)
    return slugs


def measure_sections(text: str) -> List[Dict[str, Any]]:
    """Measure UTF-8 bytes per ## / ### section in a markdown document."""
    total = len(text.encode("utf-8"))
    sections: List[Tuple[str, str]] = []
    current_name = "(preamble)"
    current_lines: List[str] = []
    in_fence = False
    fence_char = ""
    fence_len = 0

    for line in text.splitlines(True):
        m_fence = FENCE_RE.match(line)
        if m_fence:
            marker = m_fence.group(1)
            if not in_fence:
                in_fence = True
                fence_char = marker[0]
                fence_len = len(marker)
            elif marker[0] == fence_char and len(marker) >= fence_len and line.strip() == marker:
                in_fence = False
                fence_char = ""
                fence_len = 0
        if not in_fence and re.match(r"^#{2,3}\s+", line):
            sections.append((current_name, "".join(current_lines)))
            current_name = line.strip()
            current_lines = [line]
        else:
            current_lines.append(line)
    sections.append((current_name, "".join(current_lines)))

    report: List[Dict[str, Any]] = []
    for name, body in sections:
        size = len(body.encode("utf-8"))
        pct = round((100.0 * size / total), 1) if total > 0 else 0.0
        report.append({"section": name, "bytes": size, "percent": pct})
    report.sort(key=lambda item: item["bytes"], reverse=True)
    return report


def check_byte_budget(
    repo_root: Path,
    cfg: HygieneConfig,
    strict_headroom: bool,
) -> Tuple[List[Finding], Dict[str, Any]]:
    """Verify AGENTS.md exists and stays within configured byte ceilings."""
    findings: List[Finding] = []
    agents_path = (repo_root / cfg.agents_file).resolve()
    if not agents_path.is_file():
        findings.append(Finding("error", "budget", cfg.agents_file, "Missing root agent instructions file"))
        return findings, {"bytes": 0, "max_bytes": cfg.max_bytes, "warn_bytes": cfg.warn_bytes, "sections": []}

    raw = read_bounded_bytes(agents_path)
    byte_count = len(raw)
    text = raw.decode("utf-8")
    sections = measure_sections(text)
    headroom = cfg.max_bytes - byte_count
    meta = {
        "bytes": byte_count,
        "max_bytes": cfg.max_bytes,
        "warn_bytes": cfg.warn_bytes,
        "headroom_bytes": headroom,
        "sections": sections,
    }

    if byte_count > cfg.max_bytes:
        findings.append(
            Finding(
                "error",
                "budget",
                cfg.agents_file,
                "Exceeds hard byte ceiling: %d / %d bytes (%+d bytes)" % (byte_count, cfg.max_bytes, byte_count - cfg.max_bytes),
            )
        )
    elif byte_count > cfg.warn_bytes:
        sev = "error" if strict_headroom else "warning"
        findings.append(
            Finding(
                "error" if sev == "error" else "warning",
                "budget",
                cfg.agents_file,
                "Crossed headroom warning threshold: %d / %d bytes (warn at %d, %d bytes headroom left)"
                % (byte_count, cfg.max_bytes, cfg.warn_bytes, headroom),
            )
        )
    return findings, meta


def _clean_link_target(raw_target: str) -> str:
    """Strip optional title and angle brackets from a markdown link target."""
    target = raw_target.strip()
    if target.startswith("<") and ">" in target:
        return target[1 : target.index(">")].strip()
    # Strip optional title separated by whitespace.
    parts = target.split(None, 1)
    return parts[0] if parts else ""


def check_markdown_links(repo_root: Path, md_files: Sequence[Path]) -> List[Finding]:
    """Verify relative markdown links and #heading anchors across all scanned files."""
    findings: List[Finding] = []
    slug_cache: Dict[Path, Set[str]] = {}
    root_resolved = repo_root.resolve()

    def _get_slugs(path: Path) -> Set[str]:
        if path not in slug_cache:
            content = read_bounded_bytes(path).decode("utf-8", errors="replace")
            slug_cache[path] = extract_heading_slugs(content)
        return slug_cache[path]

    for md_path in md_files:
        rel = rel_posix(md_path, root_resolved)
        text = strip_html_comments_preserve_lines(read_bounded_bytes(md_path).decode("utf-8", errors="replace"))
        for line_no, line in iter_non_fenced_lines(text):
            # Remove inline code spans so example links in backticks are not checked.
            scrubbed = INLINE_CODE_RE.sub("", line)
            for match in MD_LINK_RE.finditer(scrubbed):
                target = _clean_link_target(match.group(1))
                if not target or target.startswith(EXTERNAL_SCHEMES):
                    continue
                if "<" in target or ">" in target:
                    continue
                path_part, _, fragment = target.partition("#")
                path_part = urllib.parse.unquote(path_part.split("?", 1)[0])

                if not path_part:
                    resolved = md_path
                elif path_part.startswith("/"):
                    resolved = (root_resolved / path_part.lstrip("/")).resolve()
                else:
                    resolved = (md_path.parent / path_part).resolve()

                if not is_within_root(resolved, root_resolved):
                    findings.append(
                        Finding("error", "links", rel, "Relative link escapes repository root: %s" % target, line=line_no)
                    )
                    continue

                if not resolved.exists():
                    findings.append(
                        Finding("error", "links", rel, "Broken relative link target: %s" % target, line=line_no)
                    )
                    continue

                if fragment and resolved.is_file() and resolved.suffix.lower() == ".md":
                    anchor = urllib.parse.unquote(fragment).lower()
                    if anchor not in _get_slugs(resolved):
                        findings.append(
                            Finding(
                                "error",
                                "links",
                                rel,
                                "Broken heading anchor '#%s' in %s" % (fragment, rel_posix(resolved, root_resolved)),
                                line=line_no,
                            )
                        )
    return findings


def _symbol_exists_in_source(source: str, symbol: str, suffix: str) -> bool:
    """Check whether symbol (or Type.Method) is defined or referenced cleanly in source."""
    # Support dotted references like Type.Method or Class.method by checking the leaf symbol
    # and confirming the qualifier also appears in the file.
    parts = symbol.split(".")
    leaf = parts[-1]
    for part in parts[:-1]:
        if not re.search(r"\b%s\b" % re.escape(part), source):
            return False

    esc = re.escape(leaf)
    if suffix == ".py":
        def_re = re.compile(r"(?m)^\s*(?:async\s+def|def|class)\s+%s\b|^\s*%s\s*(?::[^=]+)?=" % (esc, esc))
        return bool(def_re.search(source))
    if suffix == ".go":
        def_re = re.compile(
            r"(?m)^\s*(?:func\s+(?:\([^)]+\)\s+)?|type\s+|const\s+|var\s+)%s\b|^\s*%s\s*=" % (esc, esc)
        )
        return bool(def_re.search(source))
    if suffix in (".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"):
        def_re = re.compile(
            r"(?m)(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|class|interface|type|enum|const|let|var)\s+%s\b|^\s*(?:public|private|protected|static|async)?\s*%s\s*\("
            % (esc, esc)
        )
        return bool(def_re.search(source))
    if suffix == ".rs":
        def_re = re.compile(r"(?m)^\s*(?:pub(?:\([^)]+\))?\s+)?(?:async\s+)?(?:fn|struct|enum|trait|type|const|static|mod)\s+%s\b" % esc)
        return bool(def_re.search(source))
    # Fallback for other languages (Java, C, C++, Ruby, Shell, YAML, etc.)
    return bool(re.search(r"\b%s\b" % esc, source))


def check_symbol_refs(repo_root: Path, md_files: Sequence[Path]) -> List[Finding]:
    """Verify backticked path/to/file.ext:Symbol and path/to/file.ext:line anchors."""
    findings: List[Finding] = []
    root_resolved = repo_root.resolve()
    source_cache: Dict[Path, str] = {}

    for md_path in md_files:
        rel = rel_posix(md_path, root_resolved)
        text = strip_html_comments_preserve_lines(read_bounded_bytes(md_path).decode("utf-8", errors="replace"))
        for line_no, line in iter_non_fenced_lines(text):
            for match in INLINE_CODE_RE.finditer(line):
                span = match.group(2).strip()
                ref = SYMBOL_REF_RE.match(span)
                if not ref:
                    continue
                target_rel = ref.group("path")
                target_sym = ref.group("target")
                target_file = (root_resolved / target_rel).resolve()

                if not is_within_root(target_file, root_resolved):
                    findings.append(
                        Finding(
                            "error",
                            "symbols",
                            rel,
                            "Symbol anchor escapes repository root: '%s'" % span,
                            line=line_no,
                        )
                    )
                    continue

                if not target_file.is_file():
                    findings.append(
                        Finding(
                            "error",
                            "symbols",
                            rel,
                            "Referenced file does not exist for anchor '%s'" % span,
                            line=line_no,
                        )
                    )
                    continue

                if target_file not in source_cache:
                    source_cache[target_file] = read_bounded_bytes(target_file).decode("utf-8", errors="replace")
                source = source_cache[target_file]

                if target_sym.isdigit():
                    target_line = int(target_sym)
                    line_total = len(source.splitlines())
                    if target_line < 1 or target_line > line_total:
                        findings.append(
                            Finding(
                                "error",
                                "symbols",
                                rel,
                                "Line anchor '%s' is out of range (file has %d lines)" % (span, line_total),
                                line=line_no,
                            )
                        )
                elif not _symbol_exists_in_source(source, target_sym, target_file.suffix.lower()):
                    findings.append(
                        Finding(
                            "error",
                            "symbols",
                            rel,
                            "Symbol '%s' not found in %s" % (target_sym, target_rel),
                            line=line_no,
                        )
                    )
    return findings


def check_placeholders(repo_root: Path, md_files: Sequence[Path]) -> List[Finding]:
    """Flag unreplaced template placeholders outside fenced code blocks and HTML comments."""
    findings: List[Finding] = []
    root_resolved = repo_root.resolve()
    for md_path in md_files:
        rel = rel_posix(md_path, root_resolved)
        text = strip_html_comments_preserve_lines(read_bounded_bytes(md_path).decode("utf-8", errors="replace"))
        for line_no, line in iter_non_fenced_lines(text):
            for match in PLACEHOLDER_RE.finditer(line):
                inner = match.group("inner")
                tag_name = inner.split()[0].lstrip("/").lower()
                if tag_name in HTML_TAGS:
                    continue
                findings.append(
                    Finding(
                        "error",
                        "placeholders",
                        rel,
                        "Unresolved template placeholder '<%s>'" % inner,
                        line=line_no,
                    )
                )
    return findings


def check_review_instructions_sync(repo_root: Path, cfg: HygieneConfig) -> List[Finding]:
    """Verify companion review instructions exist and link back to AGENTS.md."""
    findings: List[Finding] = []
    if not cfg.review_instructions_file:
        return findings

    root_resolved = repo_root.resolve()
    agents_resolved = (root_resolved / cfg.agents_file).resolve()
    review_path = (root_resolved / cfg.review_instructions_file).resolve()
    if not review_path.is_file():
        findings.append(
            Finding(
                "error",
                "sync",
                cfg.review_instructions_file,
                "Configured review instructions file does not exist",
            )
        )
        return findings

    text = strip_html_comments_preserve_lines(read_bounded_bytes(review_path).decode("utf-8", errors="replace"))
    links_to_agents = False
    for _, line in iter_non_fenced_lines(text):
        scrubbed = INLINE_CODE_RE.sub("", line)
        for match in MD_LINK_RE.finditer(scrubbed):
            target = _clean_link_target(match.group(1)).partition("#")[0]
            if not target or target.startswith(EXTERNAL_SCHEMES):
                continue
            resolved = (review_path.parent / target).resolve()
            if resolved == agents_resolved:
                links_to_agents = True
                break
        if links_to_agents:
            break

    if not links_to_agents:
        findings.append(
            Finding(
                "error",
                "sync",
                cfg.review_instructions_file,
                "Review instructions file must link back to %s" % cfg.agents_file,
            )
        )
    return findings


def check_whitespace(repo_root: Path, md_files: Sequence[Path], enforce_lf: bool) -> List[Finding]:
    """Verify LF line endings, no trailing whitespace, and final trailing newline."""
    findings: List[Finding] = []
    root_resolved = repo_root.resolve()
    for md_path in md_files:
        rel = rel_posix(md_path, root_resolved)
        raw = read_bounded_bytes(md_path)
        if enforce_lf and b"\r\n" in raw:
            findings.append(Finding("error", "whitespace", rel, "Contains CRLF line endings; expected LF"))
        if raw and not raw.endswith(b"\n"):
            findings.append(Finding("error", "whitespace", rel, "Missing trailing newline at end of file"))
        text = raw.decode("utf-8", errors="replace")
        for idx, line in enumerate(text.splitlines(), start=1):
            if line.endswith(" ") or line.endswith("\t"):
                findings.append(Finding("error", "whitespace", rel, "Trailing whitespace", line=idx))
    return findings


def run_checks(
    repo_root: Path,
    cfg: HygieneConfig,
    strict_headroom: bool = False,
    no_placeholders: bool = False,
) -> Dict[str, Any]:
    """Orchestrate all hygiene checks and return a structured report."""
    findings: List[Finding] = []
    md_files = collect_markdown_files(repo_root, cfg.doc_roots)

    budget_findings, budget_meta = check_byte_budget(repo_root, cfg, strict_headroom=strict_headroom)
    findings.extend(budget_findings)
    findings.extend(check_markdown_links(repo_root, md_files))

    if cfg.check_symbol_refs:
        findings.extend(check_symbol_refs(repo_root, md_files))
    if no_placeholders or not cfg.allow_placeholders:
        findings.extend(check_placeholders(repo_root, md_files))

    findings.extend(check_review_instructions_sync(repo_root, cfg))

    if cfg.check_whitespace:
        findings.extend(check_whitespace(repo_root, md_files, enforce_lf=cfg.enforce_lf))

    errors = [f for f in findings if f.severity == "error"]
    warnings = [f for f in findings if f.severity == "warning"]
    return {
        "ok": len(errors) == 0,
        "files_checked": len(md_files),
        "budget": budget_meta,
        "error_count": len(errors),
        "warning_count": len(warnings),
        "findings": [f.to_dict() for f in findings],
        "_finding_objects": findings,
    }


def print_text_report(report: Dict[str, Any], show_sections: bool) -> None:
    """Render a human-readable summary of hygiene results."""
    budget = report["budget"]
    print(
        "AGENTS.md budget: %d / %d bytes (warn: %d, headroom: %d bytes) | %d markdown file(s) scanned"
        % (
            budget["bytes"],
            budget["max_bytes"],
            budget["warn_bytes"],
            budget.get("headroom_bytes", 0),
            report["files_checked"],
        )
    )

    if show_sections or budget["bytes"] > budget["warn_bytes"]:
        print("\nSection byte breakdown:")
        for item in budget.get("sections", []):
            print("  %6d B (%4.1f%%)  %s" % (item["bytes"], item["percent"], item["section"]))

    findings: List[Finding] = report["_finding_objects"]
    if findings:
        print("")
        for item in findings:
            print(item.format_text())

    status = "PASS" if report["ok"] else "FAIL"
    print("\nResult: %s (%d error(s), %d warning(s))" % (status, report["error_count"], report["warning_count"]))


def parse_args(argv: Optional[Sequence[str]] = None) -> argparse.Namespace:
    """Parse CLI arguments."""
    parser = argparse.ArgumentParser(description="Validate AGENTS.md budget, markdown links, symbol anchors, and doc hygiene.")
    parser.add_argument("--root", default=".", help="Repository root directory (default: current directory)")
    parser.add_argument("--config", default=None, help="Path to JSON config file (default: <root>/.agents-hygiene.json)")
    parser.add_argument("--strict-headroom", action="store_true", help="Treat crossing warn_bytes as a hard error")
    parser.add_argument("--no-placeholders", action="store_true", help="Fail if unresolved <PLACEHOLDER> tokens remain")
    parser.add_argument("--report-sections", action="store_true", help="Always print per-section byte breakdown")
    parser.add_argument("--json", action="store_true", dest="as_json", help="Emit machine-readable JSON report")
    return parser.parse_args(argv)


def main(argv: Optional[Sequence[str]] = None) -> int:
    """CLI entrypoint."""
    args = parse_args(argv)
    repo_root = Path(args.root).resolve()
    config_path = Path(args.config).resolve() if args.config else None

    try:
        cfg = load_config(repo_root, config_path)
    except (ConfigError, OSError, ValueError) as exc:
        sys.stderr.write("Config error: %s\n" % exc)
        return 2

    try:
        report = run_checks(
            repo_root,
            cfg,
            strict_headroom=args.strict_headroom,
            no_placeholders=args.no_placeholders,
        )
    except (OSError, ValueError) as exc:
        sys.stderr.write("Runtime error: %s\n" % exc)
        return 2

    if args.as_json:
        output = {k: v for k, v in report.items() if k != "_finding_objects"}
        print(json.dumps(output, indent=2))
    else:
        print_text_report(report, show_sections=args.report_sections)

    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
