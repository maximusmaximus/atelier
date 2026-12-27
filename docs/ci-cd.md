# CI/CD & Automation Architecture

Owning reference for building, deploying, and monitoring Atelier apps across GitHub Actions, GitHub Pages, Cloudflare Workers, and Antigravity (`agy`).

## 1. Repositories

| Repo | Role | GH Pages |
| --- | --- | --- |
| `maximusmaximus/atelier` | Spec, daily research, `registry/projects.json`, `PROJECTS.md`, workflows | **Disabled** (`PAGES-4`) |
| `maximusmaximus/atelierkit` | Golden starter template (Worker, `/mcp`, UI shell, tests, CI workflows) | Enabled (template demo) |
| `maximusmaximus/atelierhub` | Read-only Cloudflare Worker exposing `/`, `/api/projects`, `/llms.txt`, and `/mcp` over Atelier's registry | Disabled |
| `maximusmaximus/<oneword>` | Standalone app built from one brief in `research/` | **Enabled** (static demo) |

## 2. Dynamic Gemini Model Routing (`agentic-model-matrix`)

- Every automated build resolves its model at runtime from [`maximusmaximus/agentic-model-matrix`](https://github.com/maximusmaximus/agentic-model-matrix) Stage 5 (`app_build`), cross-checked against live `agy models`.
- Policy: strictly Gemini on Antigravity (`gemini-4-neon-xhigh` primary in `2026-W52`, falling back along the matrix's ordered chain on quota/availability limits).
- Use `py -3.12` (never bare `python` on Windows where PATH may point to Python 3.7).
- Queue selection is **FIFO** via `node scripts/hub.mjs next`: `desiredAction: build/rebuild` first (by wave, then date), then `Building`, then `Queued`, then oldest `Research`.

## 3. Hub Workflows (`atelier/.github/workflows/`)

| Workflow | Trigger | Purpose |
| --- | --- | --- |
| `ci.yml` | push / PR | Runs `node scripts/check.mjs`, `node scripts/hub.mjs check`, and `check_agents_hygiene.py --strict-headroom --no-placeholders` |
| `on-new-brief.yml` | push to `research/*.md` | Runs `node scripts/hub.mjs sync`, commits updated `registry/projects.json` + `PROJECTS.md`, and opens a labeled `atelier:queued` issue for each new brief |
| `manage-project.yml` | `workflow_dispatch` / `repository_dispatch` (`atelier_project_update`) | Updates a project's state/URLs/CI/model/action via `scripts/hub.mjs set` and validates parity |
| `monitor.yml` | daily cron + manual | Probes every `Live`, `Building`, and `Degraded` project's GH Pages URL, `/healthz`, `/s/starter`, `/og/starter.png` (1200×630 PNG), `/mcp` (`tools/list`), and `/llms.txt`; updates `PROJECTS.md`, marks broken `Live` apps `Degraded`, opens an issue, and alerts `@hermesra_bot` |
| `daily-digest.yml` | daily cron + manual | Sends daily `@hermesra_bot` digest (live counts, direct GitHub + GH Pages + MCP links, queue, build runs, recent lessons) via `scripts/notify-hermesra.mjs` |

## 4. App Workflows (Inherited from `atelierkit`)

| Workflow | Trigger | Gate |
| --- | --- | --- |
| `ci.yml` | push / PR | lint, typecheck, unit tests, bundle budget (`≤ 200 KB` gz), MCP contract test, Playwright E2E (3 viewports + axe AA + `"i"` rule + reduced motion), hygiene scan |
| `pages.yml` | push to `main` / manual | Static build → artifact wait + retry deploy → live HTTP 200 check |
| `deploy.yml` | PR (`staging`, non-fork only) / `main` (`production`) | Requires `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` secrets (checked via `env:`); fails closed if missing, then deploys via Wrangler |
| `sync-hub.yml` | after `CI` / `Deploy GitHub Pages` | Optional `repository_dispatch` back to `atelier` when `ATELIER_HUB_TOKEN` secret is set (falls back to daily `monitor.yml`) |

## 5. Secrets Matrix (Names Only — Zero Values Committed)

| Scope | Secret / Var | Required? | Purpose |
| --- | --- | --- | --- |
| Hub repo (`atelier`) | `HERMESRA_BOT_TOKEN` | Yes (alerts) | Telegram Bot API token for `@hermesra_bot` daily digests, `Live` completion cards, and `Degraded` alerts |
| Hub repo (`atelier`) | `HERMESRA_CHAT_ID` | Yes (alerts) | Target Telegram chat ID for `@hermesra_bot` notifications |
| Worker + template repos (11) | `CLOUDFLARE_ACCOUNT_ID` | For CI auto-deploy | Target Cloudflare account ID |
| Worker + template repos (11) | `CLOUDFLARE_API_TOKEN` | For CI auto-deploy | Scoped Cloudflare Workers / D1 / R2 / KV deploy token (never copy an expiring Wrangler OAuth token) |
| App + template repos (10) | `ATELIER_HUB_TOKEN` | Optional | Fine-grained PAT (`atelier` `contents:write`) for instant `repository_dispatch` hub updates |
| Live Worker runtime (9) | `GOOGLE_CLIENT_ID` | Optional (cloud save) | Google Identity Services ID token verification (`/api/v1/auth/verify` returns `501` while unset) |
| Live Worker runtime (9) | `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Optional (public write guard) | Turnstile verification on anonymous browser writes |
| Live Worker runtime (9) | `AGENT_WRITE_TOKEN` | Optional (agent writes) | Scoped Bearer token for authenticated MCP cloud writes |

### Per-Repository Status Snapshot (2026-12-27 UTC, Names Only)

| Repo | `HERMESRA_*` | `CLOUDFLARE_ACCOUNT_ID` | `CLOUDFLARE_API_TOKEN` | `ATELIER_HUB_TOKEN` | Runtime Auth (`GOOGLE_CLIENT_ID` / `TURNSTILE_SECRET_KEY`) |
| --- | --- | --- | --- | --- | --- |
| `atelier` (hub) | Configured | n/a | n/a | n/a | n/a |
| `atelierhub` | n/a | Configured | Pending | n/a | n/a (read-only) |
| `atelierkit` (template) | n/a | Configured | Pending | Optional | n/a (template) |
| `stanza` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
| `quarto` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
| `tessera` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
| `vivarium` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
| `cadence` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
| `torque` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
| `plinth` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
| `maquette` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
| `plume` | n/a | Configured | Pending | Optional | Optional (`501` baseline) |
