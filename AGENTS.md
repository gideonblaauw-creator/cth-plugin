# AGENTS.md

Cursor-oriented pointer for this repo. Keep `CLAUDE.md` as-is for the Claude Desktop plugin.

This repository is the skill source of truth for CleantechHUB. Open this folder as the Cursor project. Do not copy playbooks into a second tree.

## Skills

CTH skills live in `skills/<name>/SKILL.md`. Cursor cannot auto-discover that folder, so `.cursor/skills/<name>/SKILL.md` files are thin stubs. When a stub matches, read the canonical `skills/<name>/SKILL.md` and follow it. Do not fork or rewrite playbooks under `.cursor/skills/`.

Edit skills in `skills/<name>/SKILL.md` (see `CLAUDE.md`). Stubs only need a description update if the canonical trigger text changes.

### Skip

- `skills/secrets` — do not load this skill in Cursor. Do not copy its contents into Cursor config.
- `dual-desktop-macos` — Claude Desktop only. It is not on `main`. Do not invent it.

### Routing

- Grant, donor, and competitive-bid work uses `cth-grant`.
- Commercial client service proposals use `cth-proposal-build`.
- Never mix those two playbooks.
- CleantechHUB brand work uses `cleantechhub-brand`.
- Presentations desk HTML+SVG diagrams (no Mermaid deliverables) use `diagram-design` (`skills/diagram-design/SKILL.md`).
- Never cite REIN Hubs dollar amounts.
- **Cloud Hands agents executing a ticket** must read `skills/harness/SKILL.md` first; **Hands-ticket HARD (24 Sep 2026)** — every Desk/Workbench crafts via Cloud Hands, no local executor grind — `skills/harness/references/hands-ticket-hard.md`; harness-engineering patterns (verification loops, autonomy bands, maker≠checker) live in `skills/harness/references/harness-engineering.md`. Ticket contracts use `tickets/TEMPLATE.md`. Token lock **2026-08-26** in §5: Grok Bot coordination only. **Token budget protocol (22 Oct 2026):** every Cloud Hands job runs on `composer-2.5` (`fast=true`). One content job per wave. Checker by risk. Scoped tickets. Canonical: `skills/harness/SKILL.md`. Skill inventory: `skills/harness/references/skill-toolkit.json`. Hands-shift lock (2026-08-17), Lane A repo lock (2026-08-19), OSS-first tiny/private (2026-08-20) remain in the same §5. **Understanding Lab tiers (Gideon 2026-09-12):** default **Tier 0** (no lab, no View Understanding Lab CTA). Ticket must name `tier: 1` or `tier: 2` plus `escalate:` to plant a lab. CTA + full five-beat PASS only for Tier 1–2. Canonical: `docs/understanding-lab-tiers.md`.
- **Before promoting a tree, creating a repo, or opening a branch on any app/service/pipeline**, read `skills/app-build/SKILL.md`. Do not create a GitHub repo until Gideon marks the row.
- **Authoring or reviewing skills**, read `skills/skill-template/SKILL.md` and `skills/skill-template/references/SKILL-TEMPLATE.md`.
- **Production / client LangGraph agent graphs** use `langgraph-production` (`langgraph: yes` on the ticket). OpenCode is OSS experiments only.
- **Hands model routing:** **Token budget protocol (22 Oct 2026)** — every Cloud Hands job runs on `composer-2.5` with `model_params` `{fast:false}` (Fast OFF, Gideon 17 Nov 2026). Private residency stays local Ollama `LFM2.5-VL-3B`. Canonical: `docs/hands-model-routing.md`.
- **Wire diagrams, diagramas, diagrama de cables, diagrama de flujo, explainer video, image, or MD from a loose ask:** run `wire-brief` first (STE-80 intake + optional G0 for voice/strategy only), then `diagram-design` (`wire.py`) or `multi-agent-team-report` when the deliverable is a harness team report MD.
- **Desk Brief PDFs (new or refresh, all desks):** follow `docs/standards/DESK-BRIEF-PROTOCOL.md` (A4 `page-shell`, Pillow letterhead band crops, **20mm** left/right body margins, visual PNG QA on every page). Reference HTML: `runs/ac-transformacion-2026-12-10/AC_Transformacion_Desk_Brief.html`.

## HITL: GO / NO GO inline buttons

Every desk, workbench, tool, and bot that asks Gideon for GO / NO GO (or any HITL approval) must use SendToUser widget buttons, not prose-only asks.
Canonical rule: `HARNESS.md` — **GO / NO GO decisions: inline buttons (Gideon 22 Nov 2026)**.

## VPS files

Operational files on the OVH VPS (`/opt/claude-files`, reached via files-mcp there) stay on the VPS. They are the source of truth. Do not clone them into this repo. Do not add MCP tokens or invent files-mcp credentials here. Access VPS files via Remote SSH or OpenCode.

## Claude plugin

Leave `.claude-plugin/plugin.json` intact. This Cursor config must not break the existing Claude Desktop plugin.

## Cursor Cloud specific instructions

This repo is content-only: Markdown skill playbooks (`skills/<name>/SKILL.md`), Cursor stubs (`.cursor/skills/<name>/SKILL.md`), and two JSON manifests (`.claude-plugin/plugin.json`, `.mcp.json`). There is **no** application, dev server, build system, test framework, lint config, or dependency manifest (no `package.json`, lockfile, or `requirements.txt`). Do not add a build toolchain to "make it runnable" — nothing compiles or serves here.

The base image already provides everything needed: `node`, `npm`, `python3` (with `pyyaml`), `jq`, `git`, and `google-chrome-stable`. The startup update script is intentionally a no-op because there are no dependencies to refresh.

The closest thing to lint/test/build is validating that the content is well-formed and consistent — a harness parses these files, so "valid" means "loads":

- JSON manifests: `jq empty .claude-plugin/plugin.json .mcp.json`
- Skill frontmatter + stub/canonical parity: parse every `SKILL.md` frontmatter with `python3` + `pyyaml`, assert `name` matches its directory, and assert every canonical skill has a matching `.cursor/skills/` stub. Note: `skills/secrets` intentionally has **no** Cursor stub (see the Skip list above), so exclude it from the stub-parity check.

Desk Brief PDFs must pass the PNG QA checklist in `docs/standards/DESK-BRIEF-PROTOCOL.md` §8 before merge (full-width letterhead bands, **20mm** side margins on body content, no header overlap).

To preview an HTML artifact produced by a skill (e.g. `cleantechhub-brand`, `nexus-onepager`, `cth-proposal-build`), render it headlessly:
`google-chrome-stable --headless --no-sandbox --disable-gpu --screenshot=out.png --window-size=820,860 file:///abs/path.html`
(harmless `dbus`/`NameHasOwner` errors are expected in headless mode). The `html-to-pdf` skill uses Playwright, which is not preinstalled — install it on demand only if that skill is exercised.
