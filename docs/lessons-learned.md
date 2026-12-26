# Lessons Learned (Auto-Fed Self-Healing Ledger)

Auto-generated from [`../registry/lessons.json`](../registry/lessons.json) via `node scripts/hub.mjs sync`.
Every future build reads this ledger before coding so fixed failures never repeat.

| ID | Date | Category | Status | Symptom | Permanent Fix | Enforced By |
| --- | --- | --- | --- | --- | --- | --- |
| `L-001` | 2026-12-26 | `ci-actions` | `mitigated` | GitHub Actions runners warn Node.js 20 is deprecated on checkout@v4, setup-node@v4, upload-pages-artifact@v3, and deploy-pages@v4. | Pin actions/checkout@v7, actions/setup-node@v7, actions/setup-python@v7, actions/upload-pages-artifact@v5, and actions/deploy-pages@v5. | `atelierkit/.github/workflows/*.yml` |
| `L-002` | 2026-12-26 | `line-endings` | `mitigated` | Windows CRLF checkouts fail scripts/check_agents_hygiene.py enforce_lf checks. | Include .gitattributes with '* text=auto eol=lf' and normalize text files into a variable before writing. | `.gitattributes + check_agents_hygiene.py` |
| `L-003` | 2026-12-26 | `tooling-windows` | `mitigated` | Bare 'python' resolves to WindowsApps Python 3.7 on this host. | Always invoke 'py -3.12' in sidecars, scripts, and secret-shield calls on Windows. | `daily-atelier-project-build/sidecar.json + build_queue.py` |
| `L-004` | 2026-12-26 | `cloudflare-wrangler` | `mitigated` | Running wrangler from System32 fails with EACCES writing .wrangler/cache. | Always Set-Location/cwd into the project directory before invoking npx wrangler. | `build_queue.py + scripts/provision-cf.mjs` |
| `L-005` | 2026-12-26 | `layout-proof` | `mitigated` | Starter preset line in Stanza crossed the 56px safe area at 34px on a 600px poster. | Run domain proof invariants against every starter preset in unit tests; size starter text to fit inside margins. | `stanza/tests/unit/stanza.test.mjs` |
| `L-006` | 2026-12-26 | `queue-starvation` | `mitigated` | Selecting the newest Research brief leaves older queued briefs unbuilt. | Select strictly via 'node scripts/hub.mjs next' (FIFO by desiredAction -> Building -> wave -> date). | `scripts/hub.mjs:pickNextProject` |
| `L-007` | 2026-12-26 | `ci-secrets` | `open-secret` | deploy.yml fails when CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID secrets are not yet configured on a newly created repo. | Keep deploy.yml fail-closed (never fake green); deploy live via authenticated local wrangler CLI until secrets are added. | `atelierkit/.github/workflows/deploy.yml` |
| `L-008` | 2026-12-26 | `e2e-accessibility` | `mitigated` | Unit-only checks miss mobile horizontal overflow, keyboard focus traps, and WCAG 2.2 AA violations. | Include Playwright E2E (390x844, 820x1180, 1440x900) + axe-core + 'i' popover Escape test + reduced-motion logo check in atelierkit and every app. | `tests/e2e/app.spec.mjs + .github/workflows/ci.yml` |
| `L-009` | 2026-12-26 | `e2e-isolation` | `mitigated` | Playwright reuseExistingServer=true silently attached to an unrelated Vite preview server on port 4173. | Always set reuseExistingServer: false and a dedicated per-app port (4181+) in playwright.config.mjs. | `playwright.config.mjs` |
