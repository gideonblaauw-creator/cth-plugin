# Replit free-tier pilot — one Ideation cohort (Option A)

**Program:** CTH Ideation  
**Tier:** Free only (Starter or unpaid; no Core/Pro purchases)  
**GitHub SoT:** mandatory export every session  
**Accessed:** 2026-12-07 ([Starter plan](https://docs.replit.com/billing/plans/starter-plan))

## Cohort

| Parameter | Value |
|-----------|--------|
| **Size** | **12 founders** (6 teams × 2) |
| **Duration** | **12 contact hours** (3 × 4 h) over 2 weeks |
| **Facilitators** | 1 lead mentor + 1 GitHub/export operator |
| **Prerequisite** | Personal Replit account; **Free Mode only**; no paid Agent confirmation |

## Session outline (12 h)

| Session | Hours | Focus |
|---------|-------|--------|
| **S1 — Problem & metric** | 4 | Climate problem, user, one success metric; Agent **plans** only; synthetic/demo data |
| **S2 — Build** | 4 | Lite build: landing + form or simple app; demo in editor (`replit.dev`); no production publish unless Starter’s single 30-day slot is intentionally used |
| **S3 — Test & handoff** | 4 | 5 user tests; **GitHub export**; README (problem, metric, next VPS step); showcase |

## Facilitator checklist

**Before cohort**

- [ ] Confirm accounts on **Starter/free** (no 3-day Core trial). [Starter plan](https://docs.replit.com/billing/plans/starter-plan)
- [ ] Create GitHub org/repos per naming convention (below).
- [ ] Share data rules: **no client data, no PII, no real emails/IDs** in prompts or apps.
- [ ] Set **Agent: Free Mode only**; facilitators block paid “Allow once” prompts.
- [ ] Brief mentors: effort-based paid work is off-limits. [Pricing](https://docs.replit.com/help/pricing-and-plans)

**Each session (start)**

- [ ] Remind: fictional personas and placeholder data only.
- [ ] Check Settings → Usage (Free Mode allowance).

**Each session (end) — mandatory**

- [ ] **GitHub export:** Git pane → commit → push to team repo `main`.
- [ ] Verify repo visible on GitHub; tag release `session-N`.
- [ ] Log risks/issues in cohort risk log.

**Spend caps**

- **$0** target: no paid modes, no autoscale/Reserved VM, no credit top-ups.
- If a founder triggers paid confirmation, **cancel** and retry in Free Mode.

## GitHub org / repo naming

| Element | Convention |
|---------|----------------|
| **Org** | `cleantechhub` (or existing CTH GitHub org) |
| **Repo** | `ideation-<cohort-id>-<team-slug>` |
| **Cohort ID** | `2026-q1-bog` (ISO year + quarter + city) |
| **Team slug** | lowercase ASCII, hyphenated startup name |
| **Example** | `cleantechhub/ideation-2026-q1-bog-solar-route` |
| **Branches** | `main` only for pilot; facilitator may use `session-1` tags |

## Founder quickstart (1 page, ES)

### Arranque rápido — MVP en Replit (solo plan gratis)

**Objetivo:** Probar tu idea de negocio climática con una página o mini-app en el navegador, sin instalar nada.

1. **Cuenta:** Crea cuenta en [replit.com](https://replit.com). No actives prueba de pago ni modos de pago.
2. **Modo:** Usa solo **Free Mode** para la IA. Si pide confirmación de pago, cancela y simplifica la petición.
3. **Datos:** Usa datos **inventados** (nombres ficticios). **No** subas datos de clientes, correos reales ni información personal.
4. **Construye:** Describe en español qué quieres (landing + formulario o encuesta). Pide un plan antes de construir.
5. **Demo:** Muestra el proyecto en el editor; evita publicar en producción salvo indicación del facilitador.
6. **GitHub (obligatorio):** Al cerrar cada sesión, el facilitador te guía para **exportar el código a GitHub** — ese repositorio es la fuente de verdad.
7. **Después del piloto:** Producción y datos sensibles van en infraestructura CleantechHUB (VPS + GitHub), no en Replit.

**Ayuda:** Facilitador CTH Ideation · Programas: `programs.cleantechhub.net`

## Success metric

**Primary:** ≥ **80%** of teams (≥ 5/6) complete **GitHub export** with README (problem, metric, demo link) by end of S3.

**Secondary:** ≥ **70%** of founders report “I can explain what my MVP tests” (1–5 Likert, ≥ 4).

## Evaluation rubric (facilitator, per team)

| Criterion | 1 | 3 | 5 |
|-----------|---|---|---|
| **Problem/climate relevance** | Unclear | Plausible | Clear user + impact hypothesis |
| **MVP scope** | No working UI | Partial | Clickable demo in editor |
| **Learning goal** | No metric | Weak metric | One testable success metric |
| **GitHub handoff** | Missing | Partial push | Clean `main` + README |
| **Data hygiene** | PII/real client data | Minor slip | Synthetic data only |

**Pass:** average ≥ 3.5 and no PII breach.

## Risk log (template)

| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|------------|--------|------------|
| R1 | Paid Agent charge | M | M | Free Mode only; facilitator gate |
| R2 | PII in prompts | M | H | Synthetic data rule; spot-check exports |
| R3 | No GitHub export | M | H | Mandatory end-of-session; operator role |
| R4 | Free Mode exhaustion | M | L | Shorter prompts; pair programming |
| R5 | Founder lock-in on Replit host | L | M | No prod deploy; VPS path in README |
| R6 | Platform outage | L | M | Export early; local clone from GitHub |

## Cost table ($0 baseline)

| Line item | Unit | Qty | Unit cost | Total |
|-----------|------|-----|-----------|-------|
| Replit subscription | cohort | 1 | $0 | **$0** |
| Agent (Free Mode) | founder | 12 | $0 | **$0** |
| Deploy/hosting | cohort | 1 | $0 | **$0** |
| Facilitator labor | — | internal | — | (not in SaaS budget) |
| GitHub | repos | 6 | $0 public/private Free tier | **$0** |
| **SaaS total** | | | | **$0** |

**Contingency:** Any accidental paid usage → cancel; document in risk log; not part of baseline.