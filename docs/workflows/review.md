# Independent Review Workflow

Before marking any app `Live` in `registry/projects.json` or merging hub changes:

1. Use a read-only check pass (separate from the author turn) covering:
   - Zero secrets, PII, non-noreply emails, local paths, or device names (`secret-shield` + `node scripts/check.mjs`).
   - No skipped, weakened, or mocked-out production tests (`TEST-2`).
   - Every `SPEC.md` ID present and tested in the app repo's `docs/TRACEABILITY.md`.
   - Real HTTP 200 verification for GH Pages, Worker `/healthz`, `/s/<id>` OG tags, `/og/<id>.png` (1200×630 PNG), `/mcp` (`tools/list`), and `/llms.txt`.
2. If any check fails, record the state as `Building` (or `Degraded` if previously `Live`) with exact notes.
