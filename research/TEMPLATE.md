# <App Name>

- **Date:** YYYY-MM-DD
- **App name:** `<oneword>` (one word, lowercase, no hyphens, no numbers)
- **State:** Research
- **Specification:** [`../SPEC.md`](../SPEC.md)

## Concept

Two to four sentences: what the user does, what they create, and why it is delightful.

## Inspired by

Ideas only. No code is copied from these repositories.

| Repository | License | Idea taken |
| --- | --- | --- |
| [<owner>/<repo>](https://github.com/<owner>/<repo>) | <license> | <one sentence> |
| [<owner>/<repo>](https://github.com/<owner>/<repo>) | <license> | <one sentence> |

## Experience

- **Core loop:** how a session starts, develops, and ends.
- **Creative tools:** the main tools and what they do.
- **Output:** what the user keeps, such as an image, loop, animation, or file.

## Modules and "i" Help Map

| Module | What it does | "i" (top right) explains | Controls needing an "i" |
| --- | --- | --- | --- |
| <Module> | <short description> | <explanation> | <controls whose purpose needs more than three words> |

## Sensors and Pairing

- **Sensors:** which phone sensors are used, what they control, and the non-sensor alternative.
- **Pairing:** whether desktop is preferred, and how a paired phone controls the desktop canvas.

## Data and Sharing

- **Local drafts:** what is saved locally and when.
- **Cloud save:** what is saved after Google login.
- **Export and import:** formats supported.
- **Remix:** how a shared creation can be remixed.
- **Share link:** what a shared view shows.

## OG Image Plan

How the 1200 x 630 PNG is composed from the user's actual creation, including title and branding.

## Animated Loading Logo

A short description of the logo, its animation, and its reduced-motion version.

## Cloudflare Services

| Service | Use |
| --- | --- |
| Workers | API, share pages, OG rendering, auth verification |
| D1 | <data stored> |
| R2 | <files stored> |
| KV | <sessions, pairing codes, caches> |
| Turnstile | <protected endpoints> |

## GitHub Pages View

What the static or demo view of the built app includes, and what it links to for the full experience.

## Privacy Notes

Data used and collected, cookies used, and sensor permissions requested.

## MCP Tools and Agentic Access

- **Core MCP tools:** `<project>_info`, `<project>_list_presets`, `<project>_validate_recipe`, `<project>_create_draft`, `<project>_export_spec`.
- **Domain-specific MCP tools:** list 2–3 brief-specific tools for AI agents.
- **Discovery & negotiation:** `/mcp`, `/.well-known/mcp.json`, `/llms.txt`, `server.json`, `glama.json`, `gemini-extension.json`, and `Accept: text/markdown` / `application/json`.

## Test Plan

| Gate | Covers |
| --- | --- |
| Unit | <core logic> |
| End-to-end | <flows, "i" rule, viewports, pairing, sharing> |
| Smoke | <live endpoints and Pages view after deploy> |

## Acceptance Checklist

- [ ] One-word name and Inspired by section (NAME)
- [ ] Responsive and accessible on mobile, tablet, and desktop (UI)
- [ ] "i" info rule applied (INFO)
- [ ] Local-first data, Google login for cloud saves, export and import (DATA)
- [ ] Share links with OG metadata and a 1200 x 630 PNG (SHARE)
- [ ] GitHub Pages view for the built app (PAGES)
- [ ] Sensors and pairing where useful (SENS)
- [ ] Animated loading logo with reduced-motion support (LOGO)
- [ ] Load budgets and privacy-respecting telemetry (PERF)
- [ ] Cloudflare Workers hosting (CF)
- [ ] Terms, privacy, and cookies disclosed (PRIV)
- [ ] Unit, end-to-end, and smoke tests passing (TEST)
- [ ] No personal information, device names, secrets, or local paths (HYG)
