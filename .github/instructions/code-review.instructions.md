---
description: Code and documentation review instructions for maximusmaximus/atelier
excludeAgent: coding-agent
---

# Review Instructions

Mirror of [`AGENTS.md`](../../AGENTS.md). Flag any PR that violates these checks:

1. **Pure Hub Rule:** No application code or GitHub Pages config inside `maximusmaximus/atelier`.
2. **Registry Parity:** `PROJECTS.md` MUST match `registry/projects.json` (`node scripts/hub.mjs check`).
3. **Hygiene:** Zero PII, non-noreply emails, device names, wallet addresses, secrets, or local filesystem paths.
4. **Brief Naming & Attribution:** New briefs match `research/YYYY-MM-DD-<oneword>.md` with at least two GitHub inspiration links and license notes (ideas only).
5. **Agent Docs Hygiene:** `AGENTS.md` stays within headroom (`python3 scripts/check_agents_hygiene.py --strict-headroom --no-placeholders`) and keeps links and `file:Symbol` anchors valid.
6. **Fail-Closed Gates:** Never approve skipped, weakened, or deleted tests or fake `Live` statuses.
