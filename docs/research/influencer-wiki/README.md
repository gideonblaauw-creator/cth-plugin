# Grok Bot influencer wiki (research)

Markdown wiki of **concrete, reusable Grok Bot creator tips** mined from public X posts. Audience: Gideon Blaauw and the CTH Infra desk. Weeks 1–2 are seeded from staged research runs; this tree lives in `cth-plugin` under `docs/research/influencer-wiki/`.

## Purpose

- Preserve ranked influencers, deduped recommendations (R-items), and source URLs in one place.
- Track who enters and leaves the weekly top 10 as the xAI/Grok Bot playbook evolves.
- Give Infra a citeable index for harness, skills, and routine design—without inventing facts beyond the weekly inputs.

## Method (ranking rule)

Each weekly run uses **public X search** (eight topic queries per run) plus, from week 2 onward, a `from:` sweep of the prior week’s top 10.

**Rank order:**

1. **Relevance first** — concrete, reusable setup tips (not viral copy-paste roundups without new substance).
2. **Engagement second** — likes + 2× reposts + replies + quotes + bookmarks.

Posts whose substance sits only in images or linked articles are cited in the weekly file but recommendations are not extracted (marked **content in media** in the source run).

Deduped recommendations are numbered **R1, R2, …** per theme in the weekly markdown; this wiki maps each R-item to exactly one theme page.

## How to add a week

1. Run the X research pass for the new window and draft a weekly file: `weekly/YYYY-MM-DD.md` (same sections as existing weeks: window, top 10, new R-items, changelog).
2. Update **influencers** — create or update `influencers/<handle>.md` for every handle that was **ever** in a top 10; set status `in`, `left`, or `watch` per the run notes.
3. Add new **R-items** to the correct `themes/<theme-slug>.md` (one theme per item; no duplicates across themes).
4. Append a row to **CHANGELOG.md** (entered / left top 10).
5. Add every new cited URL to **SOURCES.md** (handle, date if given, R-numbers).
6. Open a **draft** PR; do not merge until HITL (Gideon / Infra).

## Index

### Weekly runs

- [2026-12-07 (seed, week 1)](weekly/2026-12-07.md)
- [2026-12-14 (week 2)](weekly/2026-12-14.md)

### Meta

- [CHANGELOG.md](CHANGELOG.md)
- [SOURCES.md](SOURCES.md)

### Influencers (ever in top 10, weeks 1–2)

| Handle | Page | Status |
| --- | --- | --- |
| @Michael_Fenech_ | [influencers/Michael_Fenech_.md](influencers/Michael_Fenech_.md) | in |
| @vartekxx | [influencers/vartekxx.md](influencers/vartekxx.md) | in |
| @0xRafy | [influencers/0xRafy.md](influencers/0xRafy.md) | in |
| @0xdav1d_k | [influencers/0xdav1d_k.md](influencers/0xdav1d_k.md) | in |
| @wtf4uk | [influencers/wtf4uk.md](influencers/wtf4uk.md) | in |
| @MichaelHyatt | [influencers/MichaelHyatt.md](influencers/MichaelHyatt.md) | in |
| @Kiiiiira777 | [influencers/Kiiiiira777.md](influencers/Kiiiiira777.md) | in |
| @omarships | [influencers/omarships.md](influencers/omarships.md) | in |
| @fleyta88 | [influencers/fleyta88.md](influencers/fleyta88.md) | in |
| @sammy_capital | [influencers/sammy_capital.md](influencers/sammy_capital.md) | in |
| @gregisenberg | [influencers/gregisenberg.md](influencers/gregisenberg.md) | left |
| @danysvnt | [influencers/danysvnt.md](influencers/danysvnt.md) | left |
| @sboudis | [influencers/sboudis.md](influencers/sboudis.md) | left |
| @wayneb | [influencers/wayneb.md](influencers/wayneb.md) | left |
| @mayaislam_ai | [influencers/mayaislam_ai.md](influencers/mayaislam_ai.md) | left |

### Themes (R1–R30)

| Theme | Page |
| --- | --- |
| Self-monitoring | [themes/self-monitoring.md](themes/self-monitoring.md) |
| Hygiene / accuracy | [themes/hygiene-accuracy.md](themes/hygiene-accuracy.md) |
| Token efficiency | [themes/token-efficiency.md](themes/token-efficiency.md) |
| Triggers | [themes/triggers.md](themes/triggers.md) |
| Skills | [themes/skills.md](themes/skills.md) |
| Memory | [themes/memory.md](themes/memory.md) |
| Team design | [themes/team-design.md](themes/team-design.md) |
| Self-improvement loop | [themes/self-improvement-loop.md](themes/self-improvement-loop.md) |
| Templates and docs | [themes/templates-docs.md](themes/templates-docs.md) |
| Simpler path | [themes/simpler-path.md](themes/simpler-path.md) |