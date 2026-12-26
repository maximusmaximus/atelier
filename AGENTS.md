# AGENTS.md — Atelier Hub

> **North Star:** Keep `maximusmaximus/atelier` a clean, machine-verifiable specification, daily research archive, and single source of truth for building standalone, MCP-ready creative apps—each shipped in its own one-word repo via Gemini on Antigravity and GitHub + Cloudflare CI/CD.

**System flow:** `research/YYYY-MM-DD-<oneword>.md` → `registry/projects.json` → `PROJECTS.md` → FIFO builder (`agentic-model-matrix` Stage 5 Gemini on `agy`) → standalone `<oneword>` repo (from `atelierkit`) → GH Pages + Cloudflare Worker + `/mcp` → daily `monitor.yml` health sync.

## Owning Docs (Read Order)

| Path | Owns |
| --- | --- |
| [`SPEC.md`](SPEC.md) | All 15 testable requirement families (`NAME`..`HYG`, `MCP`, `AGENT`) |
| [`registry/projects.json`](registry/projects.json) | Single source of truth for project state, URLs, MCP endpoints, CI links, and build model |
| [`PROJECTS.md`](PROJECTS.md) | Auto-generated human tracker (never hand-edit) |
| [`docs/mcp-standard.md`](docs/mcp-standard.md) | Remote `/mcp`, stdio bridge, discovery files, and transparent `actor_kind` detection |
| [`docs/ci-cd.md`](docs/ci-cd.md) | GitHub Actions, Cloudflare Workers, Pages, model routing, and secrets matrix |
| [`docs/workflows/planning.md`](docs/workflows/planning.md) | Multi-phase app build sequence |
| [`docs/workflows/review.md`](docs/workflows/review.md) | Independent pre-`Live` verification pass |
| [`docs/gaps/README.md`](docs/gaps/README.md) | Known operational gaps and missing optional secrets |

## Verification Commands

```sh
node scripts/check.mjs
node scripts/hub.mjs check
python3 scripts/check_agents_hygiene.py --strict-headroom --no-placeholders
```

Canonical code exemplars:
- `scripts/hub.mjs:validateRegistry` — enforces registry schema, brief parity, and `Live` URL completeness.
- `scripts/hub.mjs:pickNextProject` — FIFO queue picker (`desiredAction: build/rebuild` → `Building` → `Queued` → oldest `Research`).
- `scripts/check.mjs` — zero-dep link, hygiene, and research-brief gate.

## Failure-Mode Inversions & Hard Stop Conditions

1. **No app code or GH Pages in `atelier`.** Specs, research, registry, and workflows only `[enforced by: SPEC.md PAGES-4, ci.yml]`. Build apps in separate public `^[a-z]+$` repos using `maximusmaximus/atelierkit`.
2. **No backlog starvation.** Never pick only the newest brief; always pull from `scripts/hub.mjs:pickNextProject`.
3. **No hand-edited tracker drift.** Change state only via `node scripts/hub.mjs set` or `manage-project.yml` `[enforced by: scripts/hub.mjs:validateRegistry]`.
4. **No fake green / no silent fallbacks.** Mark `Live` only when CI is green, GH Pages returns HTTP 200, and Worker `/healthz`, `/s/<id>`, `/og/<id>.png` (1200×630 PNG), `/mcp` (`tools/list`), and `/llms.txt` pass smoke checks. Never skip, weaken, or delete tests (`TEST-2`). Stop and report exact blockers as `Building` or `Degraded`.
5. **No leaks or personal identifiers.** Zero PII, non-noreply emails, device names, wallet addresses, secrets, or local paths `[enforced by: scripts/check.mjs, secret-shield]`. Use noreply git author.
6. **No copied code.** Inspiration repos are credited for ideas only, with verified licenses (`NAME-4`).

## Build Handoff Contract (`.atelier.json`)

Every standalone app repo MUST include a root `.atelier.json` plus a `README.md` link to `https://github.com/maximusmaximus/atelier`:

```json
{
  "spec": "maximusmaximus/atelier",
  "brief": "research/YYYY-MM-DD-<name>.md",
  "project": "<name>",
  "mcp": "/mcp",
  "buildModel": "<matrix-model-id>",
  "matrixWeek": "YYYY-Www"
}
```

And every built app MUST satisfy all 15 `SPEC.md` families, expose `POST /mcp` + `/.well-known/mcp.json` + `/llms.txt` + `server.json` + `glama.json` + `gemini-extension.json` + `scripts/mcp-stdio.mjs`, document **For Humans** and **For AI Agents (MCP & CLI)** in `README.md`, and run `scripts/smoke.mjs` after deploy.

## Decision Tests

- **Is an app `Live`?** Pass only if two reviewers verify: (a) green default-branch CI, (b) GH Pages HTTP 200, (c) Worker `/healthz`, `/s/<id>`, `/og/<id>.png` (PNG 1200×630), `/mcp` (`tools/list`), `/llms.txt` all HTTP 200, (d) `registry/projects.json` updated with links and `lastVerified`.
- **Should an agent change `SPEC.md` or `AGENTS.md`?** Only with explicit user approval for structural edits; always run all three verification commands before pushing.
- **How are docs kept concise?** Keep hub dispatch here; put MCP schemas, CI workflows, and waiver details in the owning `docs/` spoke above.
