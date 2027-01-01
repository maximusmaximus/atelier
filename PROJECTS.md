# Projects

This page is auto-generated from [`registry/projects.json`](registry/projects.json) via `node scripts/hub.mjs sync`.
Do not edit the tracker table by hand; update state through `node scripts/hub.mjs set` or the `Manage Project` GitHub Action.

Infrastructure: [Template (atelierkit)](https://github.com/maximusmaximus/atelierkit) · [Hub Worker (atelierhub)](https://github.com/maximusmaximus/atelierhub) · [Hub MCP](https://atelierhub.maxinfeld-artshow.workers.dev/mcp) · [Registry JSON](registry/projects.json)

## Summary

| Total | Live | Building | Queued | Research | Degraded | Paused | Archived |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 15 | 9 | 0 | 0 | 6 | 0 | 0 | 0 |

## States

| State | Meaning |
| --- | --- |
| `Research` | Daily brief logged; waiting for scheduling. |
| `Queued` | Marked for the next FIFO build run (`desiredAction: build`). |
| `Building` | App repository created or checks/deployments are still incomplete. |
| `Live` | Deployed to Cloudflare, GH Pages HTTP 200, `/mcp` live, and unit/E2E/smoke tests green. |
| `Degraded` | Previously `Live`, but a scheduled health probe failed. |
| `Paused` | Work paused from the hub; may resume later. |
| `Archived` | No longer maintained. |

## Tracker

| Date | Project | Research Brief | Inspired By | App Repo | Live / Pages / MCP | CI | Build Model | State |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-18 | Tessera | [research/2026-12-18-tessera.md](research/2026-12-18-tessera.md) | [nb3-pixel-scene-craft](https://github.com/cayden970207/nb3-pixel-scene-craft), [pixel-barista](https://github.com/cayden970207/pixel-barista), [gamedev-craft](https://github.com/ndragun92/gamedev-craft) | [repo](https://github.com/maximusmaximus/tessera) | [Live](https://tessera.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/tessera/) · [MCP](https://tessera.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://tessera.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/tessera/actions/runs/52031967302) | `gemini-helium-xhigh` | `Live` |
| 2026-12-19 | Quarto | [research/2026-12-19-quarto.md](research/2026-12-19-quarto.md) | [PaperDraw](https://github.com/xzx34/PaperDraw), [LoomNano](https://github.com/kaicianflone/LoomNano), [AnyDive](https://github.com/jd-opensource/AnyDive) | [repo](https://github.com/maximusmaximus/quarto) | [Live](https://quarto.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/quarto/) · [MCP](https://quarto.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://quarto.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/quarto/actions/runs/52031962159) | `gemini-helium-xhigh` | `Live` |
| 2026-12-20 | Stanza | [research/2026-12-20-stanza.md](research/2026-12-20-stanza.md) | [NanoSkydive](https://github.com/TianyuCodings/NanoSkydive), [hinge-skillAll](https://github.com/deonmenezes/hinge-skillAll), [Lachesis](https://github.com/builtin-pb/Lachesis) | [repo](https://github.com/maximusmaximus/stanza) | [Live](https://stanza.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/stanza/) · [MCP](https://stanza.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://stanza.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/stanza/actions/runs/52031957476) | `gemini-helium-xhigh` | `Live` |
| 2026-12-21 | Plinth | [research/2026-12-21-plinth.md](research/2026-12-21-plinth.md) | [bob](https://github.com/Bndrwe/bob), [pretrain-index](https://github.com/Sudhendra/pretrain-index) | [repo](https://github.com/maximusmaximus/plinth) | [Live](https://plinth.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/plinth/) · [MCP](https://plinth.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://plinth.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/plinth/actions/runs/52042360203) | `gemini-helium-xhigh` | `Live` |
| 2026-12-22 | Vivarium | [research/2026-12-22-vivarium.md](research/2026-12-22-vivarium.md) | [Project-Genesis](https://github.com/musadosmeme/Project-Genesis), [developer-spotlight](https://github.com/OpenSourceAds/developer-spotlight) | [repo](https://github.com/maximusmaximus/vivarium) | [Live](https://vivarium.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/vivarium/) · [MCP](https://vivarium.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://vivarium.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/vivarium/actions/runs/52032434027) | `gemini-helium-xhigh` | `Live` |
| 2026-12-23 | Cadence | [research/2026-12-23-cadence.md](research/2026-12-23-cadence.md) | [slopsans](https://github.com/context-dot-dev/slopsans), [Harmonic-Reasoning](https://github.com/houlong-xiong/Harmonic-Reasoning), [UMI-GT](https://github.com/Xin200203/UMI-GT) | [repo](https://github.com/maximusmaximus/cadence) | [Live](https://cadence.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/cadence/) · [MCP](https://cadence.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://cadence.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/cadence/actions/runs/52037281555) | `gemini-helium-xhigh` | `Live` |
| 2026-12-24 | Torque | [research/2026-12-24-torque.md](research/2026-12-24-torque.md) | [firing-order](https://github.com/Meenic/firing-order), [kinetic-reel-editor](https://github.com/aminulzisan/kinetic-reel-editor) | [repo](https://github.com/maximusmaximus/torque) | [Live](https://torque.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/torque/) · [MCP](https://torque.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://torque.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/torque/actions/runs/52038012279) | `gemini-helium-xhigh` | `Live` |
| 2026-12-25 | Maquette | [research/2026-12-25-maquette.md](research/2026-12-25-maquette.md) | [PixRenderer](https://github.com/Enderfga/PixRenderer), [ai-ugc-realism-skill](https://github.com/ESRHENG/ai-ugc-realism-skill) | [repo](https://github.com/maximusmaximus/maquette) | [Live](https://maquette.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/maquette/) · [MCP](https://maquette.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://maquette.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/maquette/actions/runs/52042375376) | `gemini-helium-xhigh` | `Live` |
| 2026-12-26 | Plume | [research/2026-12-26-plume.md](research/2026-12-26-plume.md) | [mesh-2-hair](https://github.com/vibegameengine/mesh-2-hair), [localdive](https://github.com/EschatiaLabs/localdive), [matter](https://github.com/current/matter) | [repo](https://github.com/maximusmaximus/plume) | [Live](https://plume.maxinfeld-artshow.workers.dev) · [Pages](https://maximusmaximus.github.io/plume/) · [MCP](https://plume.maxinfeld-artshow.workers.dev/mcp) · [llms.txt](https://plume.maxinfeld-artshow.workers.dev/llms.txt) | [CI](https://github.com/maximusmaximus/plume/actions/runs/52042393562) | `gemini-helium-xhigh` | `Live` |
| 2026-12-27 | Sway | [research/2026-12-27-sway.md](research/2026-12-27-sway.md) | [nb3-pixel-character-craft](https://github.com/cayden970207/nb3-pixel-character-craft), [live2d-from-image](https://github.com/shino369/live2d-from-image), [swingverse](https://github.com/earthtojake/swingverse) | — | — | — | — | `Research` (build) |
| 2026-12-28 | Reel | [research/2026-12-28-reel.md](research/2026-12-28-reel.md) | [bloodshot](https://github.com/anomalyco/bloodshot), [anime-pilot](https://github.com/andrewtdiz/anime-pilot) | — | — | — | — | `Research` (build) |
| 2026-12-29 | Glade | [research/2026-12-29-glade.md](research/2026-12-29-glade.md) | [anime-meadow](https://github.com/andrewtdiz/anime-meadow), [Overclock.js](https://github.com/Cookiebubba/Overclock.js), [better-microcopy](https://github.com/rileycx/better-microcopy) | — | — | — | — | `Research` (build) |
| 2026-12-30 | Hone | [research/2026-12-30-hone.md](research/2026-12-30-hone.md) | [smear](https://github.com/alecharmon/smear), [unslop-ui](https://github.com/una/unslop-ui) | — | — | — | — | `Research` (build) |
| 2026-12-31 | Stroll | [research/2026-12-31-stroll.md](research/2026-12-31-stroll.md) | [wet-pixels](https://github.com/DeadInternetStudios/wet-pixels), [bloodlathe](https://github.com/Sstobo/bloodlathe) | — | — | — | — | `Research` (build) |
| 2027-01-01 | Nook | [research/2027-01-01-nook.md](research/2027-01-01-nook.md) | [blood-sound](https://github.com/anomalyco/blood-sound), [token-meter](https://github.com/RodolfoNavarro4251/token-meter), [diff-sentinel](https://github.com/RodolfoNavarro4251/diff-sentinel) | — | — | — | — | `Research` (build) |

## Managing State From This Repo

```sh
# Register any newly added research/*.md briefs and regenerate PROJECTS.md
node scripts/hub.mjs sync

# Inspect the next FIFO build target
node scripts/hub.mjs next

# Update a project's state and links
node scripts/hub.mjs set --project stanza --state Live --repo https://github.com/maximusmaximus/stanza --pages https://maximusmaximus.github.io/stanza/ --live https://stanza.example.workers.dev --mcp https://stanza.example.workers.dev/mcp --action none

# Validate registry invariants and PROJECTS.md parity
node scripts/hub.mjs check
```

See [`docs/ci-cd.md`](docs/ci-cd.md) for automated `on-new-brief`, `manage-project`, and daily `monitor` workflows.
