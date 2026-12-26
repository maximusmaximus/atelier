# Atelier Specification

This is the generic specification for every art, music, and design experience application built from this repository. Each requirement has an ID (for example `UI-3`) and acceptance criteria that a reviewer or a test can check.

Keywords: **MUST** means required, **SHOULD** means recommended unless there is a documented reason not to, and **MAY** means optional.

Daily briefs in [`research/`](research/README.md) describe *what* an app does. This specification describes *how* every app must be built.

---

## 1. Naming and Attribution

- **NAME-1** Every built app MUST have a one-word name: lowercase, English, with no hyphens and no numbers. The app repository and the product use the same name.
- **NAME-2** Every built app MUST include an **Inspired by** section in its README. The section lists each inspiration repo as a direct link, with its license and one sentence on the idea that was taken from it.
- **NAME-3** Each daily brief MUST combine ideas from **two or more** repos on the Top Product Research list.
- **NAME-4** Inspiration is limited to ideas. Apps MUST NOT copy code, assets, or text from inspiration repos. The license of each inspiration repo MUST be checked and recorded. If a repo has no license, the brief credits it and notes that its idea must be rebuilt from its public description only.
- **NAME-5** Each app README SHOULD link back to the daily brief it was built from, in this repository.

**Acceptance criteria**
- The app repository name matches `^[a-z]+$`.
- The README contains a heading named "Inspired by" with at least two GitHub links, each with a license note.

## 2. Responsive UI and UX

- **UI-1** Layouts MUST work on mobile (from 320 px wide), tablet, and desktop (up to 1920 px and beyond), in both portrait and landscape.
- **UI-2** Use fluid layouts (CSS Grid, Flexbox, container queries) and relative units. Avoid fixed pixel widths for content.
- **UI-3** Interactive targets MUST be at least 44 x 44 CSS px, with enough spacing to avoid mis-taps.
- **UI-4** Typography MUST be legible: body text at least 16 px on mobile, line length of about 45 to 80 characters for reading, and support for 200% text zoom without loss of content.
- **UI-5** Every feature MUST be usable with a keyboard alone, with a visible focus indicator and a logical tab order.
- **UI-6** Meet WCAG 2.2 AA: color contrast of at least 4.5:1 for text, accessible names for controls, and no information conveyed by color alone.
- **UI-7** Support pointer, touch, and pen input. Respect safe-area insets on notched phones.
- **UI-8** Support light and dark color schemes when the app has a visual theme.

**Acceptance criteria**
- End-to-end tests run at mobile (390 x 844), tablet (820 x 1180), and desktop (1440 x 900) viewports with no horizontal scrolling.
- Automated accessibility checks (for example axe) report no serious or critical violations on the main views.

## 3. Progressive Disclosure: the "i" Info Rule

- **INFO-1** Any control, setting, menu item, or label that needs **more than three words** to explain MUST have an **"i"** button that opens a short popover or menu with the explanation.
- **INFO-2** Every module (panel, tool group, or distinct feature area) MUST have an **"i"** button in its **top-right corner** that explains what the module does and how to use it.
- **INFO-3** "i" popovers MUST be reachable by keyboard and touch, closable with Escape or a tap outside, and announced to screen readers (`aria-expanded`, `aria-controls`, and a label such as "About Brush settings").
- **INFO-4** Explanations SHOULD be short, plain language, and written for first-time users.

**Acceptance criteria**
- A test inventories controls and confirms that each one whose description exceeds three words has an "i" affordance.
- A test confirms that every module has an "i" button in its top-right corner, and that it opens and closes correctly.

## 4. User Data and Google Login

- **DATA-1** Saving and reusing work MUST be easy and creative: auto-saved local drafts, named projects, versions or history, duplication, and remixing from an existing creation.
- **DATA-2** Use a **local-first** model: work is saved in the browser immediately (IndexedDB or similar), then synced to the cloud when the user signs in.
- **DATA-3** Wherever a user saves data persistently to the cloud, the app MUST offer **Google login** through Google Identity Services. Verify ID tokens on the server.
- **DATA-4** Users MUST be able to **export** their work in an open or documented format, and **import** it back. Exports SHOULD be reusable in other tools where a standard format exists.
- **DATA-5** Creations SHOULD be remixable: opening a shared creation offers "Remix", which starts a new draft from it without changing the original.
- **DATA-6** Users MUST be able to delete their saved data, and deletion MUST remove it from cloud storage.
- **DATA-7** Store user content and metadata in Cloudflare D1, large files and renders in R2, and short-lived session or pairing state in KV.

**Acceptance criteria**
- A draft survives a page reload while signed out.
- Saving to the cloud while signed out prompts Google login, and after login the draft is synced.
- Export followed by import reproduces the creation.
- Deleting a project removes it from the library and from storage.

## 5. Share Links and OG Images

- **SHARE-1** Every view where a user creates something MUST offer a share link.
- **SHARE-2** Share URLs MUST be served by the Cloudflare Worker with server-rendered Open Graph and Twitter Card metadata (`og:title`, `og:description`, `og:image`, `og:url`, `twitter:card=summary_large_image`).
- **SHARE-3** Each shared creation MUST have a generated **1200 x 630 PNG** Open Graph image that shows the **user's actual creation**, not a generic placeholder.
- **SHARE-4** Shared views MUST be readable without signing in, and SHOULD load quickly on link-preview crawlers.
- **SHARE-5** Share links MUST NOT expose private data, account identifiers, or edit permissions.

**Acceptance criteria**
- `GET /s/<id>` returns HTTP 200 with the OG metadata in the HTML.
- `GET /og/<id>.png` returns HTTP 200, `Content-Type: image/png`, and a valid PNG whose dimensions are 1200 x 630.

## 6. GitHub Pages View

- **PAGES-1** Every **built** app MUST ship a working GitHub Pages view: a static build or demo of the app that runs from GitHub Pages.
- **PAGES-2** The Pages view MUST include the core creative experience. Features that need the Worker (cloud save, share rendering) MAY be limited, but the view MUST say so clearly and link to the full deployment.
- **PAGES-3** The Pages build MUST be produced and deployed by CI, and covered by a smoke test.
- **PAGES-4** Specification and research repositories, including this one, MUST NOT enable GitHub Pages.

**Acceptance criteria**
- The built app's Pages URL returns HTTP 200 and loads the app.
- This repository has Pages disabled.

## 7. Phone Sensors and Device Pairing

- **SENS-1** Use the gyroscope, accelerometer, camera, microphone, or other phone sensors where they make the experience better, for example tilting to move a brush, using the camera for color or texture input, or using sound level to drive motion.
- **SENS-2** Sensor access MUST be opt-in, requested only after a user action, and explained before the permission prompt. Provide a non-sensor alternative for every sensor feature.
- **SENS-3** Sensor data SHOULD be processed on the device. Raw camera, microphone, or motion streams MUST NOT be uploaded unless the user explicitly chooses to.
- **SENS-4** When a desktop viewport is preferred, the app MUST support **pairing a phone with the desktop**: the desktop shows a QR code and a short code, the phone joins as a companion, and the phone's sensors or controls drive the desktop canvas in real time.
- **SENS-5** Pairing sessions MUST use short-lived codes, expire automatically, and end when either device disconnects or the user ends the session.

**Acceptance criteria**
- Pairing a phone to a desktop session works end to end in a test using two browser contexts.
- Denying a sensor permission leaves the app fully usable.
- An expired or ended pairing code cannot join a session.

## 8. Animated Loading Logo

- **LOGO-1** Every app MUST have a simple, memorable animated logo shown while the app loads.
- **LOGO-2** The logo SHOULD use crisp, performant effects (SVG animation, CSS, canvas, or a small WebGL shader) that match the app's concept.
- **LOGO-3** The animation MUST NOT delay loading. It ends as soon as the app is ready, with a short minimum display time to avoid flicker.
- **LOGO-4** When `prefers-reduced-motion: reduce` is set, the logo MUST show a static or gently fading version.
- **LOGO-5** The logo SHOULD double as the favicon, app icon, and share-image branding.

**Acceptance criteria**
- The loading logo appears on first load and disappears when the app is interactive.
- With reduced motion emulated, no continuous motion runs.

## 9. Performance and Telemetry

- **PERF-1** Optimize for fast load: route- and feature-level code splitting, tree shaking, minification, modern image formats, compressed assets (Brotli or gzip), and caching headers with immutable hashed assets.
- **PERF-2** Targets on a mid-range phone over 4G: Largest Contentful Paint (LCP) at or under 2.5 s, Interaction to Next Paint (INP) at or under 200 ms, and Cumulative Layout Shift (CLS) at or under 0.1.
- **PERF-3** The initial JavaScript for the main view SHOULD stay within a documented budget (suggested: 200 KB compressed), enforced in CI.
- **PERF-4** Heavy work (physics, audio analysis, image processing) SHOULD run in Web Workers or on the GPU, and keep the main thread responsive.
- **PERF-5** Collect **lightweight, privacy-respecting telemetry**: load timing (Web Vitals), interaction health (errors during key actions), and client and server error capture.
- **PERF-6** Telemetry MUST NOT include personal information, precise location, or the content of user creations. Respect Do Not Track or Global Privacy Control where feasible, and disclose telemetry in the privacy page.

**Acceptance criteria**
- CI checks the bundle budget and fails if it is exceeded.
- Lighthouse or equivalent performance checks meet the documented thresholds, or regressions are reported.
- Telemetry payloads contain only the documented fields.

## 10. Cloudflare Hosting

- **CF-1** Host dynamic APIs, share pages, OG image generation, auth verification, pairing sessions, and storage on **Cloudflare Workers**.
- **CF-2** Use Cloudflare services as needed: **D1** for structured data, **R2** for files and rendered images, **KV** for sessions, pairing codes, and caches, and **Turnstile** to protect public write endpoints from abuse.
- **CF-3** Keep configuration in `wrangler.jsonc` (or `wrangler.toml`) with separate preview, staging, and production environments.
- **CF-4** Secrets MUST be stored as Worker secrets or CI secrets, never committed.
- **CF-5** Expose a `/healthz` endpoint that returns HTTP 200 when the Worker is healthy.
- **CF-6** Deploy through CI, and run smoke tests against the deployed URL.

**Acceptance criteria**
- `/healthz`, a sample share page, and a sample OG image return HTTP 200 on the deployed environment.
- No secret values appear in the repository.

## 11. Terms, Privacy, and Cookies

- **PRIV-1** Every app MUST provide clear, plain-language **Terms** and **Privacy** pages, linked from the footer and from sign-in.
- **PRIV-2** The privacy page MUST state exactly what is used and collected: account data from Google login (for example name, email, and profile image), saved creations, telemetry, cookies, and third-party services (Google, Cloudflare).
- **PRIV-3** The privacy page MUST explain why each item is collected, how long it is kept, and how users can export or delete it.
- **PRIV-4** Use **cookies only where they help the user**, such as keeping a session or remembering preferences. Do not use advertising or cross-site tracking cookies.
- **PRIV-5** If any non-essential cookie or storage is used, ask for consent first. Essential cookies MUST be listed.
- **PRIV-6** Camera, microphone, and motion access MUST be explained in the privacy page.

**Acceptance criteria**
- Terms and Privacy pages exist, are linked, and list every data category the app actually uses.
- A test confirms that no non-essential cookies are set before consent.

## 12. Quality and Testing Gates

- **TEST-1** Every app MUST have **unit tests**, **end-to-end tests**, and **post-deploy smoke tests**, all run in CI.
- **TEST-2** All tests MUST always pass. Never skip, weaken, or delete a test or CI gate to get green. If a check fails, fix the cause and keep the project state as it was.
- **TEST-3** Unit tests cover core logic: creation state, serialization, export and import, share encoding, and pairing logic.
- **TEST-4** End-to-end tests cover the main creative flow, the "i" info rule, saving with Google login (mocked where needed), sharing, pairing, and the three viewport sizes.
- **TEST-5** Smoke tests run after deploy against the live Worker (`/healthz`, a share page, an OG image) and the GitHub Pages view.
- **TEST-6** CI MUST also check formatting or linting, type checking where TypeScript is used, and the bundle budget.

**Acceptance criteria**
- CI is green on the default branch, and deploy workflows are green.
- Smoke tests pass against production and the Pages view.

## 13. Repository Hygiene

- **HYG-1** Each app repository MUST be clean, readable, and easy to understand, with a clear README, a documented layout, and setup and test commands that work from a fresh clone.
- **HYG-2** Repositories MUST NOT contain personal information (real names of private individuals, non-noreply email addresses, postal addresses, phone numbers, wallet addresses), device names, secrets or tokens, or local filesystem paths.
- **HYG-3** Git commits SHOULD use a noreply email address.
- **HYG-4** Include a license file and a `.gitignore` that excludes build output, dependencies, and local environment files.
- **HYG-5** Each daily brief and each built app MUST be linked from [`PROJECTS.md`](PROJECTS.md), with its current state kept up to date.

**Acceptance criteria**
- A hygiene scan in CI finds no personal information, secrets, device names, or local paths.
- `PROJECTS.md` lists the app with the correct state.

## 14. Agentic & MCP Tooling

- **MCP-1** Every built app MUST expose a Remote Streamable HTTP MCP endpoint at `POST /mcp` on its Cloudflare Worker (plus `GET /.well-known/mcp.json`) using JSON-RPC 2.0, with zero authentication required for read and pure-compute tools and scoped Bearer auth or strict rate limits for draft writes.
- **MCP-2** Every built app MUST ship a zero-dependency local stdio MCP wrapper (`scripts/mcp-stdio.mjs`) wrapping its pure domain engine for offline agent workflows.
- **MCP-3** Every built app MUST publish `llms.txt`, `server.json`, `glama.json`, `gemini-extension.json`, `AGENTS.md` (bounded under `agents-md-kit` rules), and `GEMINI.md` linking back to `maximusmaximus/atelier` and the app's MCP endpoint.
- **MCP-4** Every MCP tool MUST provide explicit JSON Schemas, safe payload limits, deterministic errors, and domain-specific operations from the brief (in addition to core `info`, `list_presets`, `validate_recipe`, `create_draft`, and `export_spec`).

**Acceptance criteria**
- `POST /mcp` responds HTTP 200 to `initialize` and `tools/list` with valid JSON-RPC 2.0 schemas.
- `scripts/mcp-stdio.mjs` answers `tools/list` and `validate_recipe` locally with zero network access.

## 15. Transparent Agent Identification & Dual-Audience Docs

- **AGENT-1** Identify agent callers strictly from explicit, opt-in signals (paths `/mcp`, `/.well-known/mcp.json`, `/llms.txt`, `/api/v1/*`; headers `X-Atelier-Actor: agent`, `X-Agent-Client`, `Accept: text/markdown` or `application/json`; known harness `User-Agent` prefixes; or `Authorization: Bearer`). Never fingerprint human browsers.
- **AGENT-2** HTML responses (`/` and `/s/<id>`) MUST include `<link rel="mcp" href="/mcp">` and `<link rel="alternate" type="text/markdown" href="/llms.txt">`.
- **AGENT-3** `/` and `/s/<id>` MUST honor `Accept: text/markdown` and `Accept: application/json` content negotiation, returning clean structured summaries and available MCP tool names instead of raw HTML.
- **AGENT-4** Every built app `README.md` MUST include clear **For Humans** and **For AI Agents (MCP & CLI)** sections with copy-paste MCP configs (Antigravity, Gemini CLI, Cursor, Claude Desktop), a `curl` test command, and stdio invocation.
- **AGENT-5** Record `actor_kind: "agent" | "human"` only as aggregate telemetry or optional remix metadata, disclose it in `/privacy`, and never block or degrade human browser UX.

**Acceptance criteria**
- Unit and smoke tests verify `actor_kind` classification, HTML discovery links, and `Accept: text/markdown` negotiation.
- Privacy page discloses explicit agent signal handling and aggregate counters.

---

## Requirement summary

| Area | IDs |
| --- | --- |
| Naming and attribution | NAME-1 to NAME-5 |
| Responsive UI and UX | UI-1 to UI-8 |
| "i" info rule | INFO-1 to INFO-4 |
| User data and Google login | DATA-1 to DATA-7 |
| Share links and OG images | SHARE-1 to SHARE-5 |
| GitHub Pages view | PAGES-1 to PAGES-4 |
| Sensors and pairing | SENS-1 to SENS-5 |
| Animated loading logo | LOGO-1 to LOGO-5 |
| Performance and telemetry | PERF-1 to PERF-6 |
| Cloudflare hosting | CF-1 to CF-6 |
| Terms, privacy, and cookies | PRIV-1 to PRIV-6 |
| Testing gates | TEST-1 to TEST-6 |
| Repository hygiene | HYG-1 to HYG-5 |
| Agentic & MCP tooling | MCP-1 to MCP-4 |
| Agent identification & dual docs | AGENT-1 to AGENT-5 |
