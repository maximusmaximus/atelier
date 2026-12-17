# Atelier

**Atelier** is the single, generic reference specification for building art, music, and design experience applications. It is also the ongoing home for each day's research and the tracker for every project built from it.

It has three jobs:

1. **Reference specification.** [`SPEC.md`](SPEC.md) defines what every app built from this repo must do: design, data, sharing, sensors, performance, hosting, privacy, and testing.
2. **Daily research archive.** Each day, [`research/`](research/README.md) gets one brief. The brief combines ideas from two or more repos on the Top Product Research list into one concrete app concept.
3. **Build-state tracker.** [`PROJECTS.md`](PROJECTS.md) lists every daily brief and every project built from it, along with its current state.

## Quick navigation

| File | What it is |
| --- | --- |
| [`SPEC.md`](SPEC.md) | The generic application specification, with numbered, testable requirements |
| [`AGENTS.md`](AGENTS.md) | The build guide for Google Antigravity and other coding agents |
| [`PROJECTS.md`](PROJECTS.md) | The tracker of daily research and built projects, with their states |
| [`research/`](research/README.md) | The daily research archive and its brief template |
| [`research/TEMPLATE.md`](research/TEMPLATE.md) | The template for each daily brief |
| [`scripts/check.mjs`](scripts/check.mjs) | The repository checks that CI runs |

## How to build an app from this repo

1. Read [`SPEC.md`](SPEC.md) in full. Every requirement has an ID and acceptance criteria.
2. Open the latest brief in [`research/`](research/README.md), or pick the one you were given.
3. Create a new public repository named with the brief's one-word app name.
4. Build the app so that every requirement in `SPEC.md` is met.
5. Keep unit, end-to-end, and smoke tests passing in CI. Never skip or weaken a test to get green.
6. Deploy to Cloudflare Workers, and publish the built app's GitHub Pages view.
7. Report the app repo, its live URL, its Pages URL, and its state so that [`PROJECTS.md`](PROJECTS.md) can be updated.

[`AGENTS.md`](AGENTS.md) has the full step-by-step guide.

Newly pushed repositories built from [`AGENTS.md`](AGENTS.md) are watched automatically for completion: the watcher finishes and verifies their GitHub Pages view, wires up and deploys the required Cloudflare resources, secrets, and variables, and updates the status in [`PROJECTS.md`](PROJECTS.md). See [Post-Build Handoff & Completion](AGENTS.md#8-post-build-handoff--completion).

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
