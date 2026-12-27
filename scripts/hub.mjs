#!/usr/bin/env node
// Hub state manager and PROJECTS.md renderer for maximusmaximus/atelier.
// Zero dependencies: plain Node.js 20+.
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRY_PATH = join(root, "registry", "projects.json");
const LESSONS_PATH = join(root, "registry", "lessons.json");
const BUILDS_PATH = join(root, "registry", "builds.json");
const LESSONS_MD_PATH = join(root, "docs", "lessons-learned.md");
const PROJECTS_MD_PATH = join(root, "PROJECTS.md");
const RESEARCH_DIR = join(root, "research");

const VALID_STATES = new Set([
  "Research",
  "Queued",
  "Building",
  "Live",
  "Degraded",
  "Paused",
  "Archived",
]);
const VALID_ACTIONS = new Set(["build", "rebuild", "pause", "archive", "none"]);
const PROJECT_RE = /^[a-z]+$/;
const BRIEF_RE = /^research\/(\d{4}-\d{2}-\d{2})-([a-z]+)\.md$/;

export function loadRegistry() {
  return JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));
}

export function saveRegistry(data) {
  data.projects.sort((a, b) => a.date.localeCompare(b.date) || a.project.localeCompare(b.project));
  data.updatedAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  writeFileSync(REGISTRY_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function parseBriefMetadata(fileName) {
  const fullPath = join(RESEARCH_DIR, fileName);
  const src = readFileSync(fullPath, "utf8");
  const titleMatch = /^#\s+(.+?)\s*$/m.exec(src);
  const conceptMatch = /^##\s+Concept\s*\n+([\s\S]*?)(?=\n##\s+|$)/m.exec(src);
  const inspiredMatch = /^##\s+Inspired by\b.*$/im.exec(src);
  const inspiredBy = [];
  if (inspiredMatch) {
    const rest = src.slice(inspiredMatch.index + inspiredMatch[0].length);
    const nextHeading = /^#{1,6}\s+/m.exec(rest);
    const section = nextHeading ? rest.slice(0, nextHeading.index) : rest;
    const rowRe = /\|\s*\[([^\]]+)\]\((https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)\)\s*\|\s*([^|]+)\|/g;
    for (const m of section.matchAll(rowRe)) {
      const name = m[1].includes("/") ? m[1].split("/").pop() : m[1];
      inspiredBy.push({
        name: name.trim(),
        url: m[2].trim(),
        license: m[3].trim().slice(0, 60),
      });
    }
    if (inspiredBy.length === 0) {
      const linkRe = /https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/g;
      const seen = new Set();
      for (const m of section.matchAll(linkRe)) {
        const url = m[0];
        if (!seen.has(url)) {
          seen.add(url);
          inspiredBy.push({ name: m[2], url, license: "See brief" });
        }
      }
    }
  }
  const date = fileName.slice(0, 10);
  const project = fileName.slice(11, -3);
  const rawSummary = conceptMatch ? conceptMatch[1].replace(/\s+/g, " ").trim() : "";
  const firstSentence = rawSummary.split(/(?<=\.)\s+/)[0] || "";
  return {
    date,
    project,
    title: titleMatch ? titleMatch[1].trim() : project[0].toUpperCase() + project.slice(1),
    summary: firstSentence.slice(0, 160),
    brief: `research/${fileName}`,
    inspiredBy,
  };
}

export function discoverNewBriefs(data) {
  const known = new Set(data.projects.map((p) => p.project));
  const added = [];
  if (!existsSync(RESEARCH_DIR)) return added;
  for (const name of readdirSync(RESEARCH_DIR).sort()) {
    if (!/^\d{4}-\d{2}-\d{2}-[a-z]+\.md$/.test(name)) continue;
    const project = name.slice(11, -3);
    if (known.has(project)) continue;
    const meta = parseBriefMetadata(name);
    if (meta.inspiredBy.length < 2) continue;
    data.projects.push({
      ...meta,
      wave: 1,
      state: "Research",
      desiredAction: "build",
      repoUrl: null,
      pagesUrl: null,
      liveUrl: null,
      mcpUrl: null,
      llmsUrl: null,
      ciUrl: null,
      smokePath: "/s/starter",
      buildModel: null,
      matrixWeek: null,
      lastVerified: null,
      notes: "Auto-discovered from research/ and queued for build.",
    });
    known.add(project);
    added.push(project);
  }
  return added;
}

export function renderProjectsMarkdown(data) {
  const counts = {};
  for (const s of VALID_STATES) counts[s] = 0;
  for (const p of data.projects) counts[p.state] = (counts[p.state] || 0) + 1;

  const hubLinks = [];
  if (data.templateRepo) hubLinks.push(`[Template (atelierkit)](${data.templateRepo})`);
  if (data.hubRepo) hubLinks.push(`[Hub Worker (atelierhub)](${data.hubRepo})`);
  if (data.hubMcpUrl) hubLinks.push(`[Hub MCP](${data.hubMcpUrl})`);
  hubLinks.push("[Registry JSON](registry/projects.json)");

  const rows = data.projects.map((p) => {
    const inspired = p.inspiredBy.map((r) => `[${r.name}](${r.url})`).join(", ");
    const repoCell = p.repoUrl ? `[repo](${p.repoUrl})` : "—";
    const links = [];
    if (p.liveUrl) links.push(`[Live](${p.liveUrl})`);
    if (p.pagesUrl) links.push(`[Pages](${p.pagesUrl})`);
    if (p.mcpUrl) links.push(`[MCP](${p.mcpUrl})`);
    if (p.llmsUrl) links.push(`[llms.txt](${p.llmsUrl})`);
    const liveCell = links.length ? links.join(" · ") : "—";
    const ciCell = p.ciUrl ? `[CI](${p.ciUrl})` : "—";
    const modelCell = p.buildModel ? `\`${p.buildModel}\`` : "—";
    const stateBadge = p.desiredAction && p.desiredAction !== "none"
      ? `\`${p.state}\` (${p.desiredAction})`
      : `\`${p.state}\``;
    return `| ${p.date} | ${p.title} | [${p.brief}](${p.brief}) | ${inspired} | ${repoCell} | ${liveCell} | ${ciCell} | ${modelCell} | ${stateBadge} |`;
  });

  return [
    "# Projects",
    "",
    "This page is auto-generated from [`registry/projects.json`](registry/projects.json) via `node scripts/hub.mjs sync`.",
    "Do not edit the tracker table by hand; update state through `node scripts/hub.mjs set` or the `Manage Project` GitHub Action.",
    "",
    `Infrastructure: ${hubLinks.join(" · ")}`,
    "",
    "## Summary",
    "",
    `| Total | Live | Building | Queued | Research | Degraded | Paused | Archived |`,
    `| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |`,
    `| ${data.projects.length} | ${counts.Live} | ${counts.Building} | ${counts.Queued} | ${counts.Research} | ${counts.Degraded} | ${counts.Paused} | ${counts.Archived} |`,
    "",
    "## States",
    "",
    "| State | Meaning |",
    "| --- | --- |",
    "| `Research` | Daily brief logged; waiting for scheduling. |",
    "| `Queued` | Marked for the next FIFO build run (`desiredAction: build`). |",
    "| `Building` | App repository created or checks/deployments are still incomplete. |",
    "| `Live` | Deployed to Cloudflare, GH Pages HTTP 200, `/mcp` live, and unit/E2E/smoke tests green. |",
    "| `Degraded` | Previously `Live`, but a scheduled health probe failed. |",
    "| `Paused` | Work paused from the hub; may resume later. |",
    "| `Archived` | No longer maintained. |",
    "",
    "## Tracker",
    "",
    "| Date | Project | Research Brief | Inspired By | App Repo | Live / Pages / MCP | CI | Build Model | State |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
    "## Managing State From This Repo",
    "",
    "```sh",
    "# Register any newly added research/*.md briefs and regenerate PROJECTS.md",
    "node scripts/hub.mjs sync",
    "",
    "# Inspect the next FIFO build target",
    "node scripts/hub.mjs next",
    "",
    "# Update a project's state and links",
    "node scripts/hub.mjs set --project stanza --state Live --repo https://github.com/maximusmaximus/stanza --pages https://maximusmaximus.github.io/stanza/ --live https://stanza.example.workers.dev --mcp https://stanza.example.workers.dev/mcp --action none",
    "",
    "# Validate registry invariants and PROJECTS.md parity",
    "node scripts/hub.mjs check",
    "```",
    "",
    "See [`docs/ci-cd.md`](docs/ci-cd.md) for automated `on-new-brief`, `manage-project`, and daily `monitor` workflows.",
    "",
  ].join("\n");
}

export function validateRegistry(data) {
  const errors = [];
  if (data.specRepo !== "maximusmaximus/atelier") {
    errors.push(`registry/projects.json: specRepo must be "maximusmaximus/atelier"`);
  }
  if (!Array.isArray(data.projects)) {
    errors.push("registry/projects.json: projects must be an array");
    return errors;
  }
  const seen = new Set();
  for (const p of data.projects) {
    if (!PROJECT_RE.test(p.project || "")) {
      errors.push(`Invalid project name: "${p.project}" (must match ^[a-z]+$)`);
    }
    if (seen.has(p.project)) {
      errors.push(`Duplicate project entry: "${p.project}"`);
    }
    seen.add(p.project);
    const bm = BRIEF_RE.exec(p.brief || "");
    if (!bm || bm[2] !== p.project) {
      errors.push(`${p.project}: brief path "${p.brief}" must match research/YYYY-MM-DD-${p.project}.md`);
    } else if (!existsSync(join(root, p.brief))) {
      errors.push(`${p.project}: missing brief file "${p.brief}"`);
    }
    if (!VALID_STATES.has(p.state)) {
      errors.push(`${p.project}: invalid state "${p.state}"`);
    }
    if (!VALID_ACTIONS.has(p.desiredAction)) {
      errors.push(`${p.project}: invalid desiredAction "${p.desiredAction}"`);
    }
    if (!Array.isArray(p.inspiredBy) || p.inspiredBy.length < 2) {
      errors.push(`${p.project}: must list at least 2 inspiredBy repos`);
    }
    if (p.state === "Live") {
      for (const field of ["repoUrl", "pagesUrl", "liveUrl", "mcpUrl"]) {
        if (!p[field]) errors.push(`${p.project}: Live projects require ${field}`);
      }
    }
    for (const urlField of ["repoUrl", "pagesUrl", "liveUrl", "mcpUrl", "llmsUrl", "ciUrl"]) {
      if (p[urlField] && !/^https:\/\//.test(p[urlField])) {
        errors.push(`${p.project}: ${urlField} must start with https://`);
      }
    }
  }
  if (existsSync(RESEARCH_DIR)) {
    for (const name of readdirSync(RESEARCH_DIR)) {
      if (!/^\d{4}-\d{2}-\d{2}-[a-z]+\.md$/.test(name)) continue;
      const slug = name.slice(11, -3);
      if (!seen.has(slug)) {
        errors.push(`research/${name} is not registered in registry/projects.json (run: node scripts/hub.mjs sync)`);
      }
    }
  }
  const expectedMd = renderProjectsMarkdown(data);
  const actualMd = existsSync(PROJECTS_MD_PATH) ? readFileSync(PROJECTS_MD_PATH, "utf8") : "";
  if (actualMd !== expectedMd) {
    errors.push("PROJECTS.md is out of sync with registry/projects.json (run: node scripts/hub.mjs sync)");
  }
  return errors;
}

export function pickNextProject(data) {
  const active = data.projects.filter(
    (p) => !["Live", "Paused", "Archived"].includes(p.state)
  );
  const explicitBuild = active
    .filter((p) => p.desiredAction === "build" || p.desiredAction === "rebuild")
    .sort((a, b) => a.wave - b.wave || a.date.localeCompare(b.date) || a.project.localeCompare(b.project));
  if (explicitBuild.length) return explicitBuild[0];

  const building = active
    .filter((p) => p.state === "Building")
    .sort((a, b) => a.date.localeCompare(b.date) || a.project.localeCompare(b.project));
  if (building.length) return building[0];

  const queued = active
    .filter((p) => p.state === "Queued")
    .sort((a, b) => a.wave - b.wave || a.date.localeCompare(b.date) || a.project.localeCompare(b.project));
  if (queued.length) return queued[0];

  const research = active
    .filter((p) => p.state === "Research")
    .sort((a, b) => a.date.localeCompare(b.date) || a.project.localeCompare(b.project));
  return research[0] || null;
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        out[key] = true;
      } else {
        out[key] = next;
        i++;
      }
    }
  }
  return out;
}

export function loadLessons() {
  if (!existsSync(LESSONS_PATH)) return { schemaVersion: "1.0.0", updatedAt: null, lessons: [] };
  return JSON.parse(readFileSync(LESSONS_PATH, "utf8"));
}

export function renderLessonsMarkdown(doc) {
  const rows = (doc.lessons || []).map(
    (l) => `| \`${l.id}\` | ${l.date} | \`${l.category}\` | \`${l.status}\` | ${l.symptom} | ${l.fix} | \`${l.enforcedBy}\` |`
  );
  return [
    "# Lessons Learned (Auto-Fed Self-Healing Ledger)",
    "",
    "Auto-generated from [`../registry/lessons.json`](../registry/lessons.json) via `node scripts/hub.mjs sync`.",
    "Every future build reads this ledger before coding so fixed failures never repeat.",
    "",
    "| ID | Date | Category | Status | Symptom | Permanent Fix | Enforced By |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
  ].join("\n");
}

function main() {
  const [cmd = "check", ...rest] = process.argv.slice(2);
  const args = parseArgs(rest);
  const data = loadRegistry();

  if (cmd === "sync") {
    const added = discoverNewBriefs(data);
    if (added.length > 0 || args.write) {
      saveRegistry(data);
    }
    writeFileSync(PROJECTS_MD_PATH, renderProjectsMarkdown(data), "utf8");
    const lessons = loadLessons();
    writeFileSync(LESSONS_MD_PATH, renderLessonsMarkdown(lessons), "utf8");
    console.log(JSON.stringify({ ok: true, added, total: data.projects.length, lessons: lessons.lessons.length }));
    return;
  }

  if (cmd === "record-lesson") {
    const doc = loadLessons();
    const id = args.id || `L-${String((doc.lessons || []).length + 1).padStart(3, "0")}`;
    const existing = doc.lessons.find((l) => l.id === id);
    const today = new Date().toISOString().slice(0, 10);
    if (existing) {
      existing.occurrences = (existing.occurrences || 1) + 1;
      existing.date = today;
      if (args.fix) existing.fix = String(args.fix);
      if (args.status) existing.status = String(args.status);
    } else {
      doc.lessons.push({
        id,
        date: today,
        category: String(args.category || "general"),
        symptom: String(args.symptom || "Unspecified issue"),
        fix: String(args.fix || "Investigate and fix root cause"),
        enforcedBy: String(args.enforced || "manual"),
        occurrences: 1,
        status: String(args.status || "mitigated"),
      });
    }
    doc.updatedAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    writeFileSync(LESSONS_PATH, JSON.stringify(doc, null, 2) + "\n", "utf8");
    writeFileSync(LESSONS_MD_PATH, renderLessonsMarkdown(doc), "utf8");
    console.log(JSON.stringify({ ok: true, id, total: doc.lessons.length }));
    return;
  }

  if (cmd === "record-build") {
    const doc = existsSync(BUILDS_PATH)
      ? JSON.parse(readFileSync(BUILDS_PATH, "utf8"))
      : { schemaVersion: "1.0.0", updatedAt: null, builds: [] };
    doc.builds.push({
      timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      project: String(args.project || "unknown"),
      status: String(args.status || "Building"),
      buildModel: String(args.model || "unknown"),
      matrixWeek: String(args.week || "unknown"),
      attempts: Number(args.attempts || 1),
      bundleKbGz: args.bundle ? Number(args.bundle) : null,
      repoUrl: args.repo || null,
      pagesUrl: args.pages || null,
      liveUrl: args.live || null,
      mcpUrl: args.mcp || null,
      ciUrl: args.ci || null,
      lessonsLogged: args.lessons ? String(args.lessons).split(",").filter(Boolean) : [],
    });
    doc.updatedAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    writeFileSync(BUILDS_PATH, JSON.stringify(doc, null, 2) + "\n", "utf8");
    console.log(JSON.stringify({ ok: true, totalBuilds: doc.builds.length }));
    return;
  }

  if (cmd === "check" || cmd === "--check") {
    const errors = validateRegistry(data);
    if (errors.length) {
      console.error(`Hub check failed (${errors.length}):`);
      for (const e of errors) console.error(`  - ${e}`);
      process.exit(1);
    }
    console.log(`Hub check passed: ${data.projects.length} projects valid and PROJECTS.md in sync.`);
    return;
  }

  if (cmd === "next") {
    const next = pickNextProject(data);
    console.log(JSON.stringify(next || null, null, 2));
    return;
  }

  if (cmd === "set") {
    const before = JSON.stringify({
      hubWorkerUrl: data.hubWorkerUrl ?? null,
      hubMcpUrl: data.hubMcpUrl ?? null,
      projects: data.projects,
    });
    if (args.hubWorkerUrl !== undefined) data.hubWorkerUrl = args.hubWorkerUrl === "null" ? null : String(args.hubWorkerUrl);
    if (args.hubMcpUrl !== undefined) data.hubMcpUrl = args.hubMcpUrl === "null" ? null : String(args.hubMcpUrl);
    if (args.project) {
      const item = data.projects.find((p) => p.project === args.project);
      if (!item) {
        console.error(`Unknown project: ${args.project}`);
        process.exit(1);
      }
      const map = {
        state: "state",
        action: "desiredAction",
        repo: "repoUrl",
        pages: "pagesUrl",
        live: "liveUrl",
        mcp: "mcpUrl",
        llms: "llmsUrl",
        ci: "ciUrl",
        model: "buildModel",
        week: "matrixWeek",
        verified: "lastVerified",
        notes: "notes",
        wave: "wave",
      };
      for (const [flag, prop] of Object.entries(map)) {
        if (args[flag] !== undefined) {
          if (prop === "wave") item[prop] = Number(args[flag]);
          else item[prop] = args[flag] === "null" ? null : String(args[flag]);
        }
      }
    }
    const after = JSON.stringify({
      hubWorkerUrl: data.hubWorkerUrl ?? null,
      hubMcpUrl: data.hubMcpUrl ?? null,
      projects: data.projects,
    });
    if (before === after) {
      const errors = validateRegistry(data);
      if (errors.length) {
        console.error(`Validation failed (${errors.length}):`);
        for (const e of errors) console.error(`  - ${e}`);
        process.exit(1);
      }
      console.log(JSON.stringify({ ok: true, project: args.project || "hub", changed: false }));
      return;
    }
    saveRegistry(data);
    writeFileSync(PROJECTS_MD_PATH, renderProjectsMarkdown(data), "utf8");
    const errors = validateRegistry(data);
    if (errors.length) {
      console.error(`Validation failed after update (${errors.length}):`);
      for (const e of errors) console.error(`  - ${e}`);
      process.exit(1);
    }
    console.log(JSON.stringify({ ok: true, project: args.project || "hub", changed: true }));
    return;
  }

  console.error(`Unknown command: ${cmd}. Use sync | check | next | set.`);
  process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
