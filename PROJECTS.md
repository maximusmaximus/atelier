# Projects

This page tracks every daily research brief and every project built from [`SPEC.md`](SPEC.md).

## States

| State | Meaning |
| --- | --- |
| `Research` | The daily brief is logged, and no build has started. |
| `Building` | The app repository is in progress, or a check is not yet green. |
| `Live` | The app is deployed, its Pages view works, and unit, end-to-end, and smoke tests are all green. |
| `Paused` | Work has stopped for now and may resume. |
| `Archived` | The project is no longer maintained. |

## Tracker

| Date | Project | Research Brief | Inspired By | App Repo | Live / Pages | State |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-18 | Tessera | [research/2026-12-18-tessera.md](research/2026-12-18-tessera.md) | [nb3-pixel-scene-craft](https://github.com/cayden970207/nb3-pixel-scene-craft), [pixel-barista](https://github.com/cayden970207/pixel-barista), [gamedev-craft](https://github.com/ndragun92/gamedev-craft) | — | — | Research |
| 2026-12-19 | Quarto | [research/2026-12-19-quarto.md](research/2026-12-19-quarto.md) | [PaperDraw](https://github.com/xzx34/PaperDraw), [LoomNano](https://github.com/kaicianflone/LoomNano), [AnyDive](https://github.com/jd-opensource/AnyDive) | — | — | Research |
| 2026-12-20 | Stanza | [research/2026-12-20-stanza.md](research/2026-12-20-stanza.md) | [NanoSkydive](https://github.com/TianyuCodings/NanoSkydive), [hinge-skillAll](https://github.com/deonmenezes/hinge-skillAll), [Lachesis](https://github.com/builtin-pb/Lachesis) | — | — | Research |
| 2026-12-21 | Plinth | [research/2026-12-21-plinth.md](research/2026-12-21-plinth.md) | [bob](https://github.com/Bndrwe/bob), [pretrain-index](https://github.com/Sudhendra/pretrain-index) | — | — | Research |
| 2026-12-22 | Vivarium | [research/2026-12-22-vivarium.md](research/2026-12-22-vivarium.md) | [Project-Genesis](https://github.com/musadosmeme/Project-Genesis), [developer-spotlight](https://github.com/OpenSourceAds/developer-spotlight) | — | — | Research |
| 2026-12-23 | Cadence | [research/2026-12-23-cadence.md](research/2026-12-23-cadence.md) | [slopsans](https://github.com/context-dot-dev/slopsans), [Harmonic-Reasoning](https://github.com/houlong-xiong/Harmonic-Reasoning), [UMI-GT](https://github.com/Xin200203/UMI-GT) | — | — | Research |
| 2026-12-24 | Torque | [research/2026-12-24-torque.md](research/2026-12-24-torque.md) | [firing-order](https://github.com/Meenic/firing-order), [kinetic-reel-editor](https://github.com/aminulzisan/kinetic-reel-editor) | — | — | Research |
| 2026-12-25 | Maquette | [research/2026-12-25-maquette.md](research/2026-12-25-maquette.md) | [PixRenderer](https://github.com/Enderfga/PixRenderer), [ai-ugc-realism-skill](https://github.com/ESRHENG/ai-ugc-realism-skill) | — | — | Research |
| 2026-12-26 | Plume | [research/2026-12-26-plume.md](research/2026-12-26-plume.md) | [mesh-2-hair](https://github.com/vibegameengine/mesh-2-hair), [localdive](https://github.com/EschatiaLabs/localdive), [matter](https://github.com/current/matter) | — | — | Research |

Each new brief adds a row in state `Research`, and the row is updated as the app is built and deployed.

## How to update this page

1. When a daily brief is added to [`research/`](research/README.md), add a row with the date, the project name, a link to the brief, links to the inspiration repos, and state `Research`.
2. When an app repository is created, add its link and set the state to `Building`.
3. When the app is deployed and all tests are green, add the live and Pages links and set the state to `Live`.
4. Run `node scripts/check.mjs` after editing.
