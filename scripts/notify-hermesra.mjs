#!/usr/bin/env node
// Telegram digest & completion notifier for @hermesra_bot.
// Reads HERMESRA_BOT_TOKEN and HERMESRA_CHAT_ID strictly from env vars (zero hardcoded secrets/PII).
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRY_PATH = join(root, "registry", "projects.json");
const LESSONS_PATH = join(root, "registry", "lessons.json");
const BUILDS_PATH = join(root, "registry", "builds.json");

function loadJson(path, fallback) {
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : fallback;
}

function esc(s) {
  return String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const n = argv[i + 1];
      if (!n || n.startsWith("--")) out[k] = true;
      else { out[k] = n; i++; }
    }
  }
  return out;
}

function buildDailyMessage(reg, lessons, builds) {
  const counts = {};
  for (const p of reg.projects) counts[p.state] = (counts[p.state] || 0) + 1;
  const live = reg.projects.filter((p) => p.state === "Live");
  const queued = reg.projects.filter((p) => ["Queued", "Research", "Building"].includes(p.state));
  const degraded = reg.projects.filter((p) => p.state === "Degraded");
  const recentLessons = (lessons.lessons || []).slice(-3);

  const lines = [
    "<b>Atelier Daily Update</b>",
    `Total: <b>${reg.projects.length}</b> · Live: <b>${counts.Live || 0}</b> · Building: <b>${counts.Building || 0}</b> · Queued: <b>${counts.Queued || 0}</b> · Degraded: <b>${counts.Degraded || 0}</b>`,
    "",
  ];
  if (live.length) {
    lines.push("<b>Live Apps</b>");
    for (const p of live) {
      lines.push(`• <b>${esc(p.title)}</b> — <a href="${esc(p.repoUrl)}">GitHub</a> · <a href="${esc(p.pagesUrl)}">GH Pages</a> · <a href="${esc(p.liveUrl)}">Live</a> · <a href="${esc(p.mcpUrl)}">MCP</a>`);
    }
    lines.push("");
  }
  if (queued.length) {
    lines.push(`<b>Queue (${queued.length})</b>`);
    lines.push(queued.slice(0, 6).map((p) => `• ${esc(p.title)} (W${p.wave}, ${p.state})`).join("\n"));
    lines.push("");
  }
  if (degraded.length) {
    lines.push("<b>Needs Attention</b>");
    for (const p of degraded) lines.push(`• ${esc(p.title)}: ${esc(p.notes || "Check monitor logs")}`);
    lines.push("");
  }
  lines.push(`<b>Build Runs Logged:</b> ${(builds.builds || []).length} · <b>Lessons Tracked:</b> ${(lessons.lessons || []).length}`);
  if (recentLessons.length) {
    lines.push("Recent lessons: " + recentLessons.map((l) => `<code>${esc(l.id)}</code>`).join(", "));
  }
  if (reg.hubWorkerUrl) {
    lines.push(`\n<a href="${esc(reg.hubWorkerUrl)}">Atelier Hub</a> · <a href="https://github.com/maximusmaximus/atelier/blob/main/PROJECTS.md">PROJECTS.md</a>`);
  }
  return lines.join("\n");
}

function buildCompletedMessage(project) {
  return [
    `<b>Atelier App Live: ${esc(project.title)}</b>`,
    esc(project.summary || ""),
    "",
    `• <b>GitHub Repo:</b> ${esc(project.repoUrl)}`,
    `• <b>GitHub Pages:</b> ${esc(project.pagesUrl)}`,
    `• <b>Live Worker:</b> ${esc(project.liveUrl)}`,
    `• <b>MCP Endpoint:</b> ${esc(project.mcpUrl)}`,
    project.ciUrl ? `• <b>Green CI:</b> ${esc(project.ciUrl)}` : "",
    project.buildModel ? `• <b>Model:</b> <code>${esc(project.buildModel)}</code> (${esc(project.matrixWeek || "")})` : "",
  ].filter(Boolean).join("\n");
}

async function main() {
  const [mode = "daily", ...rest] = process.argv.slice(2);
  const args = parseArgs(rest);
  const reg = loadJson(REGISTRY_PATH, { projects: [] });
  const lessons = loadJson(LESSONS_PATH, { lessons: [] });
  const builds = loadJson(BUILDS_PATH, { builds: [] });

  let text = "";
  if (mode === "completed") {
    const p = reg.projects.find((x) => x.project === args.project);
    if (!p) throw new Error(`Unknown project: ${args.project}`);
    text = buildCompletedMessage(p);
  } else if (mode === "alert") {
    text = `<b>Atelier Alert${args.project ? `: ${esc(args.project)}` : ""}</b>\n${esc(args.summary || "Check GitHub Actions monitor.")}`;
  } else {
    text = buildDailyMessage(reg, lessons, builds);
  }

  const token = process.env.HERMESRA_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN || "";
  const chatId = process.env.HERMESRA_CHAT_ID || process.env.TELEGRAM_CHAT_ID || "";
  if (args["dry-run"] || !token || !chatId) {
    console.log(JSON.stringify({ ok: true, skipped: !args["dry-run"], reason: args["dry-run"] ? "dry-run" : "missing HERMESRA_BOT_TOKEN or HERMESRA_CHAT_ID", message: text }, null, 2));
    return;
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });
  if (!res.ok) {
    throw new Error(`Telegram API failed (${res.status}): ${await res.text()}`);
  }
  console.log(JSON.stringify({ ok: true, sent: true, mode }));
}

main().catch((e) => {
  console.error(String(e.message || e));
  process.exit(1);
});
