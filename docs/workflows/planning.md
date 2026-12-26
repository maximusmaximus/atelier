# Multi-Phase Planning Workflow

1. Confirm the active brief from `node scripts/hub.mjs next` and read `SPEC.md`, `docs/mcp-standard.md`, and `docs/ci-cd.md`.
2. Verify no duplicate repo exists under `maximusmaximus/<project>`.
3. Map every requirement ID (`NAME`, `UI`, `INFO`, `DATA`, `SHARE`, `PAGES`, `SENS`, `LOGO`, `PERF`, `CF`, `PRIV`, `TEST`, `HYG`, `MCP`, `AGENT`) into `docs/TRACEABILITY.md` inside the app repo.
4. Land vertical slices end-to-end: core pure engine → MCP tools & schema → responsive UI + `"i"` rule → Worker API/OG/DO → CI/Pages/deploy → unit, E2E, and smoke tests.
5. Update `registry/projects.json` via `node scripts/hub.mjs set` only with verified URLs and green CI links.
