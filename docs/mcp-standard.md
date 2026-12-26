# MCP & Agentic Tooling Standard

Owning reference for `MCP-1..4` and `AGENT-1..5` in [`../SPEC.md`](../SPEC.md).

## 1. Dual-Audience Contract

Every app built from `maximusmaximus/atelier` MUST work seamlessly for both:

- **Humans**: browser UI on Cloudflare Workers + standalone static demo on GitHub Pages.
- **Agents**: Remote Streamable HTTP MCP (`/mcp`), offline stdio MCP (`scripts/mcp-stdio.mjs`), discovery manifests, content-negotiated responses, and clear README instructions.

## 2. Required Discovery & Registry Files

| Path | Format | Purpose |
| --- | --- | --- |
| `POST /mcp` | JSON-RPC 2.0 Streamable HTTP | Remote MCP endpoint on the Cloudflare Worker |
| `/.well-known/mcp.json` | JSON | Machine discovery card (`endpoint`, `tools`, `auth`, `version`) |
| `GET /llms.txt` | Plain text / Markdown | Concise agent handbook (live URL, Pages URL, MCP tools, schema) |
| `server.json` | MCP Registry schema (`2025-12-11`) | Registry metadata using `io.github.maximusmaximus/<project>` |
| `glama.json` | Glama schema | Directory metadata (`maintainers: ["maximusmaximus"]`) |
| `gemini-extension.json` | Gemini CLI / AGY extension | Plug-and-play HTTP MCP config (`httpUrl`) pointing at `/mcp` |
| `AGENTS.md` | Markdown (< 20 KB) | Bounded repo guide following `agents-md-kit` |
| `GEMINI.md` | Markdown | Compact Gemini / Antigravity context pointer |

## 3. Core MCP Tool Surface

Every built app exposes these base tools (no auth required for read/pure-compute tools; scoped Bearer token or Turnstile-free rate limit for public draft writes):

| Tool | Kind | Input / Output |
| --- | --- | --- |
| `<project>_info` | Read | Returns app summary, spec version, URLs (`repo`, `pages`, `live`, `mcp`), and capabilities |
| `<project>_list_presets` | Read | Lists curated starter presets and parameter bounds |
| `<project>_validate_recipe` | Pure compute | Validates a `.<project>.json` recipe against domain rules and returns errors/warnings |
| `<project>_create_draft` | Bounded write | Creates a shareable, read-only draft `/s/<id>` + `/og/<id>.png` preview link tagged `actor_kind: "agent"` |
| `<project>_export_spec` | Pure compute | Returns documented JSON / SVG / Markdown representation without a headless browser |

Plus 2–3 domain-specific tools defined in each daily brief (for example, `stanza_proof_layout`, `quarto_compose_prefix`, `plinth_query_look_graph`).

## 4. Transparent Agent Identification (`AGENT-1`)

Never fingerprint human browsers. Classify `actor_kind` (`"agent" | "human"`) strictly from explicit, opt-in signals:

1. **Path signal:** `/mcp`, `/.well-known/mcp.json`, `/llms.txt`, `/api/v1/*`.
2. **Header signal:** `X-Atelier-Actor: agent`, `X-Agent-Client: <name>`, `Accept: text/markdown` or `application/json` on `/` or `/s/<id>`, known agent harness `User-Agent` tokens (e.g., `MCP-Client`, `Antigravity`, `Gemini-CLI`, `Claude-Desktop`, `Cursor`), or `Authorization: Bearer <token>`.
3. **Storage & privacy:** Record `actor_kind` only as an aggregate counter or optional remix badge ("Created via agent"); disclose this plainly on `/privacy`.

## 5. Content Negotiation & HTML Discovery (`AGENT-2`, `AGENT-3`)

Every HTML response (`/` and `/s/<id>`) includes:

```html
<link rel="mcp" href="/mcp" />
<link rel="alternate" type="text/markdown" href="/llms.txt" />
```

When a client sends `Accept: text/markdown` or `Accept: application/json` to `/` or `/s/<id>`, return concise Markdown or JSON describing the app/creation, its recipe, and runnable MCP calls.

## 6. README Agentic Section (`AGENT-4`)

Every app `README.md` MUST contain:

- **For Humans**: Live URL, GitHub Pages demo link, local dev/test/deploy commands.
- **For AI Agents (MCP & CLI)**: Copy-paste MCP configs for Antigravity, Gemini CLI, Cursor, and Claude Desktop, plus one `curl` smoke example against `/mcp` (`tools/list`) and stdio invocation (`node scripts/mcp-stdio.mjs`).
