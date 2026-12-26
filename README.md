# Atelier

**Atelier** is the single, generic reference specification for building art, music, and design experience applications. It is also the ongoing home for each day's research and the tracker for every project built from it.

It has three jobs:

1. **Reference specification.** [`SPEC.md`](SPEC.md) defines what every app built from this repo must do: design, data, sharing, sensors, performance, hosting, privacy, and testing.
2. **Daily research archive.** Each day, [`research/`](research/README.md) gets one brief. The brief combines ideas from two or more repos on the Top Product Research list into one concrete app concept.
3. **Build-state tracker.** [`PROJECTS.md`](PROJECTS.md) lists every daily brief and every project built from it, along with its current state.

## Quick navigation

| File | What it is |
| --- | --- |
| [`SPEC.md`](SPEC.md) | The generic application specification, with 15 numbered, testable requirement families (including MCP & agentic tooling) |
| [`AGENTS.md`](AGENTS.md) | Bounded build guide (`agents-md-kit` aligned) for Google Antigravity and coding agents |
| [`registry/projects.json`](registry/projects.json) | Machine-readable single source of truth for every project's state, URLs, MCP endpoint, CI run, and build model |
| [`PROJECTS.md`](PROJECTS.md) | Auto-generated tracker rendered from `registry/projects.json` |
| [`docs/mcp-standard.md`](docs/mcp-standard.md) | Remote `/mcp`, stdio MCP, discovery files, and transparent `actor_kind` detection |
| [`docs/ci-cd.md`](docs/ci-cd.md) | GitHub Actions, Cloudflare Workers, Pages, model routing, and secrets matrix |
| [`research/`](research/README.md) | The daily research archive and its brief template |
| [`research/TEMPLATE.md`](research/TEMPLATE.md) | The template for each daily brief |
| [`scripts/hub.mjs`](scripts/hub.mjs) | Hub state CLI (`sync`, `check`, `next`, `set`) |
| [`scripts/check.mjs`](scripts/check.mjs) | The repository checks that CI runs |

Companion repositories:
- **[`atelierkit`](https://github.com/maximusmaximus/atelierkit)** — Golden starter template (Cloudflare Worker, `/mcp`, responsive UI, `"i"` rule, GH Pages, CI/CD, tests).
- **[`atelierhub`](https://github.com/maximusmaximus/atelierhub)** — Read-only Cloudflare Worker exposing live portfolio JSON, `/llms.txt`, and remote `/mcp` over `registry/projects.json`.

## How to build an app from this repo

1. Read [`SPEC.md`](SPEC.md) in full. Every requirement has an ID and acceptance criteria.
2. Open the latest brief in [`research/`](research/README.md), or pick the one you were given.
3. Create a new public repository named with the brief's one-word app name.
4. Build the app so that every requirement in `SPEC.md` is met.
5. Keep unit, end-to-end, and smoke tests passing in CI. Never skip or weaken a test to get green.
6. Deploy to Cloudflare Workers, and publish the built app's GitHub Pages view.
7. Report the app repo, its live URL, its Pages URL, and its state so that [`PROJECTS.md`](PROJECTS.md) can be updated.

[`AGENTS.md`](AGENTS.md) has the full step-by-step guide.

Newly pushed repositories built from [`AGENTS.md`](AGENTS.md) are tracked in [`PROJECTS.md`](PROJECTS.md) (generated from [`registry/projects.json`](registry/projects.json)): each app includes a `.atelier.json` marker, a working GitHub Pages view, Cloudflare Worker deployment + `/mcp` endpoint, and passing unit, end-to-end, and smoke tests. See [Build Handoff Contract](AGENTS.md#build-handoff-contract-atelierjson) and [CI/CD & Automation](docs/ci-cd.md).

## Repository rules

- This repository holds specifications, research, and tracking only. It has no application code.
- This repository never enables GitHub Pages. Only apps built from it ship a Pages view.
- Nothing in this repository may contain personal information, device names, secrets, or local filesystem paths.
- Inspiration repos are credited for their ideas only. No code is copied from them.

## Checks

```sh
node scripts/check.mjs
```

The checks confirm that the required files exist, that relative links resolve, that the repository is free of personal information and local paths, and that daily briefs follow the naming and structure rules. CI runs them on every push and pull request.
