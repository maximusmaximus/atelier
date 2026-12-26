#!/usr/bin/env node
// Repository checks for the Atelier specification repository.
// Zero dependencies: runs with plain Node.js.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (msg) => errors.push(msg);

// 1. Required files
const required = [
  "README.md",
  "SPEC.md",
  "AGENTS.md",
  "PROJECTS.md",
  "research/README.md",
  "research/TEMPLATE.md",
  "registry/projects.json",
  "schema/projects.schema.json",
  "scripts/hub.mjs",
  "docs/mcp-standard.md",
  "docs/ci-cd.md",
];
for (const f of required) {
  if (!existsSync(join(root, f))) fail(`Missing required file: ${f}`);
}

// Collect files
const skipDirs = new Set([".git", "node_modules"]);
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
const files = walk(root);
const textExts = new Set([".md", ".mjs", ".js", ".json", ".yml", ".yaml", ".txt", ".html", ".css"]);
const textFiles = files.filter((f) => textExts.has(extname(f)) || extname(f) === "");
const mdFiles = files.filter((f) => extname(f) === ".md");
const rel = (f) => relative(root, f).split("\\").join("/");

// 2. Broken relative Markdown links
const linkRe = /!?\[[^\]]*\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const refDefRe = /^\s{0,3}\[[^\]]+\]:\s*<?([^\s>]+)>?/gm;
for (const f of mdFiles) {
  const src = readFileSync(f, "utf8");
  const targets = [];
  for (const m of src.matchAll(linkRe)) targets.push(m[1]);
  for (const m of src.matchAll(refDefRe)) targets.push(m[1]);
  for (const t of targets) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(t)) continue;
    const path = decodeURIComponent(t.split("#")[0].split("?")[0]);
    if (!path) continue;
    if (path.startsWith("/")) {
      fail(`${rel(f)}: absolute link "${t}" is not allowed; use a relative link`);
      continue;
    }
    if (!existsSync(resolve(dirname(f), path))) fail(`${rel(f)}: broken relative link "${t}"`);
  }
}

// 3. Hygiene scan
const hygiene = [
  { name: "local path", re: new RegExp("/" + "workspace(?:/|\\b)") },
  { name: "local path", re: new RegExp("/" + "home/[A-Za-z0-9._-]+") },
  { name: "local path", re: new RegExp("/" + "Users/[A-Za-z0-9._-]+") },
  { name: "local path", re: /[A-Za-z]:\\Users\\/ },
  { name: "private key", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "token-like secret", re: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[abprs]-[A-Za-z0-9-]{10,})\b/ },
  { name: "wallet address", re: /\b0x[a-fA-F0-9]{40}\b/ },
  { name: "phone number", re: /(?:\+\d{1,3}[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/ },
  { name: "device hostname", re: /\b[A-Za-z0-9-]+\.(?:local|lan|ts\.net)\b/ },
];
const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
for (const f of textFiles) {
  const lines = readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const h of hygiene) {
      if (h.re.test(line)) fail(`${rel(f)}:${i + 1}: possible ${h.name}`);
    }
    for (const m of line.matchAll(emailRe)) {
      if (!/@users\.noreply\.github\.com$/i.test(m[0])) {
        fail(`${rel(f)}:${i + 1}: email address that is not a noreply address`);
      }
    }
  });
}

// 4. Daily research entries
const researchDir = join(root, "research");
const entryNameRe = /^\d{4}-\d{2}-\d{2}-[a-z]+\.md$/;
let entries = 0;
if (existsSync(researchDir)) {
  for (const name of readdirSync(researchDir)) {
    if (name === "README.md" || name === "TEMPLATE.md") continue;
    const p = join(researchDir, name);
    if (statSync(p).isDirectory()) {
      fail(`research/${name}: unexpected directory in research/`);
      continue;
    }
    if (!entryNameRe.test(name)) {
      fail(`research/${name}: name must match YYYY-MM-DD-<oneword>.md`);
      continue;
    }
    const [y, mo, d] = name.slice(0, 10).split("-").map(Number);
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
      fail(`research/${name}: invalid date`);
    }
    entries++;
    const src = readFileSync(p, "utf8");
    const heading = /^#{1,6}\s+Inspired by\b.*$/im.exec(src);
    if (!heading) {
      fail(`research/${name}: missing an "Inspired by" section`);
      continue;
    }
    const start = heading.index + heading[0].length;
    const rest = src.slice(start);
    const next = /^#{1,6}\s+/m.exec(rest);
    const section = next ? rest.slice(0, next.index) : rest;
    const ghLinks = new Set([...section.matchAll(/https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/g)].map((m) => m[0]));
    if (ghLinks.size < 2) {
      fail(`research/${name}: "Inspired by" must link at least two GitHub repositories (found ${ghLinks.size})`);
    }
  }
}

if (errors.length) {
  console.error(`Checks failed (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`All checks passed: ${mdFiles.length} Markdown files, ${textFiles.length} text files scanned, ${entries} research entries.`);
