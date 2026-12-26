# Known Gaps & Waivers

Record every temporary waiver, missing external secret, or spec gap here instead of hiding it inside skipped tests or silent fallbacks.

| Area | Status | Notes |
| --- | --- | --- |
| CI Cloudflare deploy secrets | Open (manual fallback active) | App repos ship complete `wrangler.jsonc` + `scripts/provision-cf.mjs`. Until `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are added to app repo secrets, deploys run via authenticated local `wrangler` CLI and `deploy.yml` fails explicitly rather than faking green. |
| Optional Google OAuth & Turnstile | Per-app optional | Apps run local-first + Pages + read-only `/mcp` without these vars; cloud save and Turnstile checks report exact missing config when unset. |
| Hub dispatch token (`ATELIER_HUB_TOKEN`) | Optional | Without it, `atelier/.github/workflows/monitor.yml` reconciles live URLs and CI status daily. |
