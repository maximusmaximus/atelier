# Build Guide for Agents

This guide is for Google Antigravity and any other coding agent that builds an application from this repository.

## 1. Understand the repository

| Path | Use it to |
| --- | --- |
| [`SPEC.md`](SPEC.md) | Learn every requirement an app must meet, with IDs and acceptance criteria |
| [`research/`](research/README.md) | Find the daily brief that describes the app to build |
| [`PROJECTS.md`](PROJECTS.md) | See each brief and project, and the state it is in |
| [`scripts/check.mjs`](scripts/check.mjs) | Validate this repository |

Read `SPEC.md` from start to finish before writing code. Treat every **MUST** as required.

## 2. Pick a daily brief

1. List the files in `research/`. Daily briefs are named `research/YYYY-MM-DD-<oneword>.md`.
2. Use the brief you were given. If none was given, use the most recent brief whose project is in state `Research` in `PROJECTS.md`.
3. Read the brief's concept, inspirations, modules, sensors, data and sharing plan, and test plan.

## 3. Create the app repository

1. Create a new public repository named with the brief's one-word app name (lowercase, no hyphens, no numbers).
2. Add a README with a clear description, setup, test, and deploy commands, and an **Inspired by** section copied from the brief, with links and licenses.
3. Add a license, a `.gitignore`, and CI workflows for tests and deployment.
4. Do not copy code from inspiration repos. Rebuild ideas from their public descriptions.

## 4. Build to the specification

Work through `SPEC.md` section by section:

1. **Naming and attribution** (NAME): one-word name, Inspired by section.
2. **Responsive UI and UX** (UI): mobile, tablet, and desktop layouts; accessibility; keyboard support.
3. **"i" info rule** (INFO): an "i" for any item that needs more than three words to explain, and an "i" at the top right of every module.
4. **User data and Google login** (DATA): local-first drafts, cloud save behind Google login, export, import, remix, and delete.
5. **Share links and OG images** (SHARE): server-rendered share pages and a 1200 x 630 PNG of the user's creation.
6. **GitHub Pages view** (PAGES): a static or demo view of the built app on GitHub Pages.
7. **Sensors and pairing** (SENS): opt-in sensors, and phone-to-desktop pairing when desktop is preferred.
8. **Animated loading logo** (LOGO): a simple animated logo that respects reduced motion.
9. **Performance and telemetry** (PERF): load budgets, Web Vitals targets, and privacy-respecting telemetry.
10. **Cloudflare hosting** (CF): Workers, plus D1, R2, KV, and Turnstile as needed.
11. **Terms, privacy, and cookies** (PRIV): plain-language disclosures and helpful cookies only.
12. **Testing gates** (TEST): unit, end-to-end, and smoke tests that always pass.
13. **Repository hygiene** (HYG): clean layout, and no personal information, device names, secrets, or local paths.

Keep a short checklist in the app repository, for example `docs/TRACEABILITY.md`, that maps each requirement ID to where it is implemented and which test covers it.

## 5. Pass every test gate

- Run unit, end-to-end, and smoke tests locally before pushing.
- Make sure CI passes on the default branch and that the deploy workflow passes.
- **Never skip, weaken, or delete a test or CI gate to get green.** If a check fails, fix the cause. If you cannot fix it, stop and report the exact failure, and leave the project state unchanged.
- Never commit or print secrets, tokens, personal information, non-noreply emails, wallet addresses, local paths, or device names.

## 6. Deploy

1. Deploy the Worker and its resources to Cloudflare, with preview, staging, and production environments.
2. Publish the built app's GitHub Pages view.
3. Verify that `/healthz`, a sample share page, and a sample OG image (a valid 1200 x 630 PNG) return HTTP 200, and that the Pages URL loads.
4. Run the smoke tests against the deployed URLs.

## 7. Report back

Report the following so that [`PROJECTS.md`](PROJECTS.md) can be updated:

| Field | Example |
| --- | --- |
| Brief | `research/YYYY-MM-DD-<name>.md` |
| App repository | URL of the new app repository |
| Live URL | Cloudflare Workers URL |
| Pages URL | GitHub Pages URL of the built app |
| CI | URLs of the green test and deploy runs |
| State | `Building`, or `Live` only when deployed and all tests and smoke tests are green |
| Notes | Anything missing, such as optional sign-in or bot-check setup |

State rules:

- `Building` while work is in progress or any check is failing.
- `Live` only when the app is deployed, the Pages view works, and unit, end-to-end, and smoke tests are all green.

## 8. Post-Build Handoff & Completion

After Antigravity creates and pushes the new one-word app repository, an automated watcher finishes the app: it enables and verifies GitHub Pages, wires up and deploys the Cloudflare resources, and keeps [`PROJECTS.md`](PROJECTS.md) up to date. Leave the repository ready for that handoff as described below.

### 8.1 Detection marker

Every app repository built from Atelier MUST include a small `.atelier.json` file at the repository root so the watcher can detect it reliably:

```json
{
  "spec": "maximusmaximus/atelier",
  "brief": "research/YYYY-MM-DD-<name>.md",
  "project": "<name>"
}
```

| Field | Value |
| --- | --- |
| `spec` | Always `maximusmaximus/atelier` |
| `brief` | Path of the daily brief the app was built from |
| `project` | The one-word app name, the same as the repository name |

The app `README.md` MUST also link to <https://github.com/maximusmaximus/atelier>. Do not put personal information, secrets, or local paths in `.atelier.json`.

### 8.2 Ready-to-wire deliverables

Antigravity MUST leave these in the app repository so the app can be finished without rewriting app code:

1. **GitHub Pages.** A working Pages workflow (`.github/workflows/pages.yml` or equivalent) and a static or demo build, so GitHub Pages can be enabled and verified at `https://<owner>.github.io/<repo>/`.
2. **Cloudflare configuration.** Complete configuration (`wrangler.jsonc` or `wrangler.toml`) with preview, staging, and production environments; a provisioning script or a clear resource manifest listing the Workers, D1 databases, R2 buckets, KV namespaces, Turnstile widgets, secrets, and variables the app needs; and GitHub Actions workflows for deployment and tests (`deploy.yml` and `ci.yml`, or equivalent). Placeholders for resource IDs are fine; secret values MUST NOT be committed.
3. **Passing tests.** Unit, end-to-end, and smoke tests that pass, never weakened or skipped.

### 8.3 Automated completion and tracking

1. When the new repository is pushed, the watcher detects it by its `.atelier.json` marker and its README link to Atelier.
2. It enables the GitHub Pages workflow as the Pages source and verifies that the Pages URL returns HTTP 200 and loads the app.
3. It provisions and wires up the required Cloudflare resources, secrets, and variables, then deploys. If a credential or token is missing, it flags exactly what is missing instead of guessing or weakening any check.
4. It verifies the live checks (`/healthz`, a sample share page, and a sample OG image returning HTTP 200) and confirms that CI is green.
5. It updates [`PROJECTS.md`](PROJECTS.md) in `maximusmaximus/atelier`: the state is `Building` while wiring is in progress or blocked, and `Live` only once everything is verified.

The state rules in section 7 still apply.

## 9. Rules for this repository

- This repository holds specifications, research, and tracking only. Do not add application code to it.
- Do not enable GitHub Pages on this repository.
- Keep links in this repository working, and run `node scripts/check.mjs` before committing changes here.
