# PR merge order — 2026-12-04

Generated: 2026-12-05 (UTC). Account: `gideonblaauw-creator`.

## Summary

| Metric | Count |
|--------|------:|
| total open | 286 |
| december | 49 |
| november | 75 |
| fold or review | 162 |
| needs rebase | 12 |
| close candidates | 148 |
| first batch size | 34 |
| batch1 waves | 16 |
| batch1 prs | 49 |
| batch2 waves | 9 |
| batch2 prs | 75 |
| dependency edges | 2 |
| overlap pairs | 151 |
| fetch errors | 0 |

Data: **286** open PRs across **15** repos — **197** from `gh pr view` (`cth-plugin`, `cth-matters`, `cth-nexus`) plus **89** from Orchestrator inventory JSON in `/cursor/stores/bot/pr-inventory/` (12 additional repos).

Wave 1 GO'd leads (`cth-plugin`): #241 → #242 → #243 → #245 (then other December PRs with no path overlap within repo+base). #246 is wave 2 (depends on #243; shares `action-item-protocol` paths).

## Groups by repo + base branch

- `gideonblaauw-creator/air4u-brandbook` @ `main`: 1 open PRs
- `gideonblaauw-creator/babo-wa` @ `main`: 1 open PRs
- `gideonblaauw-creator/climate-commons-mcp` @ `main`: 1 open PRs
- `gideonblaauw-creator/climate-commons-mcp` @ `rewrite/wave-1`: 5 open PRs
- `gideonblaauw-creator/climate-commons-mcp` @ `rewrite/wave-2`: 1 open PRs
- `gideonblaauw-creator/cth-datalab` @ `air4u-sandbox-deck`: 4 open PRs
- `gideonblaauw-creator/cth-datalab` @ `air4u-sandbox-v3`: 2 open PRs
- `gideonblaauw-creator/cth-datalab` @ `cursor/air4u-closed-sandbox-3eee`: 1 open PRs
- `gideonblaauw-creator/cth-datalab` @ `cursor/curriculum-en-only-2c5f`: 1 open PRs
- `gideonblaauw-creator/cth-datalab` @ `cursor/datalab-2-0-map-first`: 1 open PRs
- `gideonblaauw-creator/cth-datalab` @ `earth-observatory-deck`: 1 open PRs
- `gideonblaauw-creator/cth-datalab` @ `main`: 31 open PRs
- `gideonblaauw-creator/cth-matters` @ `cursor/air4u-l3-custody-memo-2fd4`: 2 open PRs
- `gideonblaauw-creator/cth-matters` @ `main`: 34 open PRs
- `gideonblaauw-creator/cth-nexus` @ `cursor/ecosystem-story-mock-directions-2ef2`: 1 open PRs
- `gideonblaauw-creator/cth-nexus` @ `cursor/location-audit-ef81`: 7 open PRs
- `gideonblaauw-creator/cth-nexus` @ `main`: 19 open PRs
- `gideonblaauw-creator/cth-nexus` @ `research/ecosystem-directions`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `babo-wa-poll-route`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/ai-apps-self-host-plan-0567`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/air4u-datathon-teams-deck-ec98`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/javeriana-2026-11`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/nexus-co2-wave1-e25c`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/nexus-co2-wave2-431b`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/nexus-co2-wave3-0799`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/nexus-co2-wave4-b2a8`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/nexus-co2-wave5-63ee`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/nexus-co2-wave6-81e4`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `cursor/reveal-library-fixup-a17b`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `feat/pre-checker-standing-agent`: 1 open PRs
- `gideonblaauw-creator/cth-plugin` @ `main`: 121 open PRs
- `gideonblaauw-creator/gideon-tracker` @ `main`: 1 open PRs
- `gideonblaauw-creator/gina-travels` @ `main`: 1 open PRs
- `gideonblaauw-creator/granola-reminder` @ `main`: 4 open PRs
- `gideonblaauw-creator/mubon-workshop` @ `main`: 1 open PRs
- `gideonblaauw-creator/runupholdings-matters` @ `main`: 7 open PRs
- `gideonblaauw-creator/sustenttia-v2` @ `cursor/delete-benchmark-grey-track-d9f5`: 1 open PRs
- `gideonblaauw-creator/sustenttia-v2` @ `cursor/round12-deepseek-writer-8ce2`: 1 open PRs
- `gideonblaauw-creator/sustenttia-v2` @ `main`: 15 open PRs
- `gideonblaauw-creator/teclogi-financial-model` @ `cursor/innovbo-model-eval-127d`: 1 open PRs
- `gideonblaauw-creator/teclogi-financial-model` @ `main`: 2 open PRs
- `gideonblaauw-creator/teclogi-monday` @ `main`: 5 open PRs

## Batch 1 — opened December 2026 (merge waves)

Gideon GO'd PRs (`cth-plugin` #241, #242, #243, #245, #246) are ordered first where mergeable; #243 before #246.

### First batch (wave 1 — merge first)

| Repo | # | Title | Link | Files touched (count) |
|------|--:|-------|------|----------------------:|
| `gideonblaauw-creator/cth-plugin` | 241 | Standing Pre-Checker agent (Action Item Protocol v2.2) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/241) | 4 |
| `gideonblaauw-creator/cth-plugin` | 242 | Add CTH Meeting Protocol v1 skill | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/242) | 1 |
| `gideonblaauw-creator/cth-plugin` | 243 | Action Item Protocol v2.4: Output type and review pack | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/243) | 2 |
| `gideonblaauw-creator/cth-plugin` | 245 | Deck (draft): Datalab × Air4U × AC Transformación — 11 dic 2026 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/245) | 28 |
| `gideonblaauw-creator/climate-commons-mcp` | 1 | Wave 1: J01-J11 scaffold, core, MCP shell (ID-24) | [PR](https://github.com/gideonblaauw-creator/climate-commons-mcp/pull/1) | 39 |
| `gideonblaauw-creator/cth-datalab` | 82 | A8-4: showcase.json copy-risk remediation (draft, do not merge) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/82) | 13 |
| `gideonblaauw-creator/cth-datalab` | 83 | A8-3: remove demo cards from Datalab homepage (draft, do not merge) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/83) | 22 |
| `gideonblaauw-creator/cth-datalab` | 87 | MANIFEST Bogotá pilot: draft stills (Puente Aranda) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/87) | 18 |
| `gideonblaauw-creator/cth-nexus` | 127 | P3-22 Colombia mapping — checker report (FAIL) | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/127) | 3 |
| `gideonblaauw-creator/cth-nexus` | 128 | Redesign Air4U /s/air4u compact pilot profile | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/128) | 4 |
| `gideonblaauw-creator/cth-nexus` | 129 | Air4U compact profile — checker report (PR #128) | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/129) | 5 |
| `gideonblaauw-creator/cth-plugin` | 198 | Constructora Bolívar × Air4U walkthrough deck (ES, Baviera gemelo) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/198) | 55 |
| `gideonblaauw-creator/cth-plugin` | 199 | Deck: Fluvia × Mompox Living Lab walkthrough (ES, Dec 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/199) | 56 |
| `gideonblaauw-creator/cth-plugin` | 204 | docs(datalab): money-shot sim video rendering strategy | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/204) | 1 |
| `gideonblaauw-creator/cth-plugin` | 206 | W1-d: Datalab money-shot Remotion video template v0 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/206) | 25 |
| `gideonblaauw-creator/cth-plugin` | 214 | Standard: PDF download pill bottom-left (reveal nav clear) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/214) | 7 |
| `gideonblaauw-creator/cth-plugin` | 217 | deck: cth-board-q4-2026 v1 (Q4 2026 Advisory Board deck, 13-item agenda) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/217) | 100 |
| `gideonblaauw-creator/cth-plugin` | 219 | feat(deck): Datatón Q1 2027 Campus Nova × Javeriana | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/219) | 27 |
| `gideonblaauw-creator/cth-plugin` | 220 | deck(datathon-2027-manizales-mas): Manizales Más co-host proposal (Q1 2027) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/220) | 47 |
| `gideonblaauw-creator/cth-plugin` | 221 | feat(deck): datathon-2027-propuesta — propuesta co-host Q1 2027 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/221) | 34 |
| `gideonblaauw-creator/cth-plugin` | 222 | deck(datathon): propuesta territorial Ibagué Q1 2027 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/222) | 26 |
| `gideonblaauw-creator/cth-plugin` | 223 | Infra: agent-tooling repos assessment (17 repos, read-only) - 2026-12-03 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/223) | 1 |
| `gideonblaauw-creator/cth-plugin` | 225 | docs: LiteLLM + xai-org repo adoption assessment (2026-12-03) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/225) | 1 |
| `gideonblaauw-creator/cth-plugin` | 226 | docs: usability eval — Context7, Promptfoo, Langfuse, Firecrawl | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/226) | 1 |
| `gideonblaauw-creator/cth-plugin` | 227 | Harness: cross-provider judge step for research and grant Hands packs | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/227) | 4 |
| `gideonblaauw-creator/cth-plugin` | 228 | docs: Grok fleet schedule→trigger audit (read-only, 3 Dec 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/228) | 1 |
| `gideonblaauw-creator/cth-plugin` | 233 | docs: per-graph WORKSPACE STANDARD + Grant Graph pilot (spec only) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/233) | 17 |
| `gideonblaauw-creator/cth-plugin` | 234 | Add K-Dense GeoMaster skill (Earth Observatory, open STAC) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/234) | 25 |
| `gideonblaauw-creator/cth-plugin` | 235 | Tryout: Impeccable automated design check on datalab-free-twin (draft) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/235) | 28 |
| `gideonblaauw-creator/cth-plugin` | 236 | Tryout: animated illustrative air plume (plume-fx-tryout-2026-12) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/236) | 36 |
| `gideonblaauw-creator/cth-plugin` | 237 | Draft: Hyperframes + WhisperX deck video POC (CPU) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/237) | 24 |
| `gideonblaauw-creator/cth-plugin` | 238 | docs: Local AI on AMD Gorgon Halo — Infra research memo (Dec 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/238) | 2 |
| `gideonblaauw-creator/cth-plugin` | 240 | Add 17:00 COT pre-check flag paths (Action Item Lifecycle stage 0) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/240) | 7 |
| `gideonblaauw-creator/cth-plugin` | 244 | Deck: Mubon round USD 2M meeting (December 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/244) | 100 |

<details><summary>First batch — file paths</summary>

- **gideonblaauw-creator/cth-plugin#241**: `.cursor/skills/pre-checker/SKILL.md`, `FLEET_REGISTRY.yaml`, `ops/schedules/pre-checker.yaml`, `skills/pre-checker/SKILL.md`
- **gideonblaauw-creator/cth-plugin#242**: `skills/meeting-protocol/SKILL.md`
- **gideonblaauw-creator/cth-plugin#243**: `.cursor/skills/action-item-protocol/SKILL.md`, `skills/action-item-protocol/SKILL.md`
- **gideonblaauw-creator/cth-plugin#245**: `decks/cth-air4u-actransformacion-2026-12-11/.gitignore`, `decks/cth-air4u-actransformacion-2026-12-11/PLAN.md`, `decks/cth-air4u-actransformacion-2026-12-11/README.md`, `decks/cth-air4u-actransformacion-2026-12-11/SOURCES.md`, `decks/cth-air4u-actransformacion-2026-12-11/assets/chingaza.jpg`, `decks/cth-air4u-actransformacion-2026-12-11/assets/cocora.jpg`, `decks/cth-air4u-actransformacion-2026-12-11/assets/datalab-data-first.jpg`, `decks/cth-air4u-actransformacion-2026-12-11/assets/deck-air4u.css`, `decks/cth-air4u-actransformacion-2026-12-11/cth-air4u-actransformacion-2026-12-11.pdf`, `decks/cth-air4u-actransformacion-2026-12-11/deck-meta.json`, `decks/cth-air4u-actransformacion-2026-12-11/deck.yaml`, `decks/cth-air4u-actransformacion-2026-12-11/image-credits.md`, `decks/cth-air4u-actransformacion-2026-12-11/index.html`, `decks/cth-air4u-actransformacion-2026-12-11/logos/cleantechhub.svg`, `decks/cth-air4u-actransformacion-2026-12-11/logos/datalab-logo.svg`, `decks/cth-air4u-actransformacion-2026-12-11/review/capture.mjs`, `decks/cth-air4u-actransformacion-2026-12-11/review/hashes.txt`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-01.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-02.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-03.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-04.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-05.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-06.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-07.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-08.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-09.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-10.png`, `decks/cth-air4u-actransformacion-2026-12-11/review/slide-11.png`
- **gideonblaauw-creator/climate-commons-mcp#1**: `.github/workflows/ci.yml`, `CONTRIBUTING.md`, `README.md`, `SPEC.md`, `docs/JOBS.md`, `docs/SPEC-v2.md`, `docs/ai-use-policy.md`, `eslint.config.js`, `package.json`, `packages/core/package.json`, `packages/core/src/envelope.ts`, `packages/core/src/http-server.ts`, `packages/core/src/index.ts`, `packages/core/src/ledger-hash.ts`, `packages/core/tsconfig.json`, `packages/core/vitest.config.ts`, `packages/mcp-server/package.json`, `packages/mcp-server/src/main.ts`, `packages/mcp-server/src/register-tools.ts`, `packages/mcp-server/tsconfig.json`, `packages/mcp-server/vitest.config.ts`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `prettier.config.js`, `reference/origo-mcp/README.md`, `reference/origo-mcp/index.ts`, `reference/origo-mcp/package.json`, `reference/origo-mcp/tsconfig.json`, `schemas/dcat-record-stub.json`, `schemas/provenance-envelope.json`, `scripts/validate-schemas.mjs`, `tests/contract/mcp-tools.snap.json`, `tests/contract/mcp-tools.test.ts`, `tests/fixtures/envelope/happy.json`, `tests/fixtures/envelope/incomplete.json`, `tests/unit/envelope.test.ts`, `tests/unit/http-server.test.ts`, `tests/unit/ledger-hash.test.ts`, `tsconfig.base.json`
- **gideonblaauw-creator/cth-datalab#82**: `api/tests/test_gated_static.py`, `app/app/js/datalab-showcase-home.js`, `data/showcase-index-4.0.0.json`, `data/showcase-index-4.1.0.json`, `data/versions/showcase-index-4.0.0.json`, `data/versions/showcase-index-4.1.0.json`, `deploy/Caddyfile.example`, `deploy/DEPLOY.md`, `docs/copy-risk/A8-4-FINDINGS.md`, `docs/review/a8-4/vitrina-datalab-after.png`, `docs/review/a8-4/vitrina-datalab-before.png`, `docs/review/a8-4/vitrina-home-local.png`, `pipeline/showcase_versioning.py`
- **gideonblaauw-creator/cth-datalab#83**: `app/app/css/phase0-public.css`, `app/app/js/map-first-home.js`, `app/app/js/phase0-public-shell.js`, `app/data-base/index.html`, `app/data-dashboard/index.html`, `app/data-flows/index.html`, `app/datathon-demo/index.html`, `app/living-lab/index.html`, `docs/review/a8-3/DEPLOY.md`, `docs/review/a8-3/INVENTORY.md`, `docs/review/a8-3/capture_before_live.py`, `docs/review/a8-3/capture_home.py`, `docs/review/a8-3/capture_review.py`, `docs/review/a8-3/home-after-1440x900.png`, `docs/review/a8-3/home-after-390x844.png`, `docs/review/a8-3/home-before-1440x900.png`, `docs/review/a8-3/home-before-390x844.png`, `docs/review/a8-3/living-lab-after-1440x900.png`, `docs/review/a8-3/living-lab-after-390x844.png`, `docs/review/a8-3/living-lab-before-1440x900.png`, `docs/review/a8-3/living-lab-before-390x844.png`, `docs/review/a8-3/verify_a83.py`
- **gideonblaauw-creator/cth-datalab#87**: `pilots/manifest-bogota-2026-12/CHECKER.md`, `pilots/manifest-bogota-2026-12/REPORT.md`, `pilots/manifest-bogota-2026-12/build-log.md`, `pilots/manifest-bogota-2026-12/gpu-quote.md`, `pilots/manifest-bogota-2026-12/labels_visible_v3.json`, `pilots/manifest-bogota-2026-12/manifest.json`, `pilots/manifest-bogota-2026-12/render.sh`, `pilots/manifest-bogota-2026-12/sources.json`, `pilots/manifest-bogota-2026-12/stills/shot_film_00.40.jpg`, `pilots/manifest-bogota-2026-12/stills/shot_film_02.50.jpg`, `pilots/manifest-bogota-2026-12/stills/shot_film_03.60.jpg`, `pilots/manifest-bogota-2026-12/stills/shot_film_04.50.jpg`, `pilots/manifest-bogota-2026-12/stills/shot_film_06.50.jpg`, `pilots/manifest-bogota-2026-12/stills/shot_film_08.20.jpg`, `pilots/manifest-bogota-2026-12/stills/shot_film_09.00.jpg`, `pilots/manifest-bogota-2026-12/stills/shot_film_10.80.jpg`, `pilots/manifest-bogota-2026-12/stills/shot_film_11.50.jpg`, `pilots/manifest-bogota-2026-12/stills/stills-sheet.jpg`
- **gideonblaauw-creator/cth-nexus#127**: `docs/colombia-mapping/CHECKER_REPORT.md`, `docs/colombia-mapping/FINAL_RECHECK.md`, `docs/colombia-mapping/RECHECK_REPORT.md`
- **gideonblaauw-creator/cth-nexus#128**: `onepagers/sites/air4u/assets/hero.jpg`, `onepagers/sites/air4u/assets/logo-air4u.png`, `onepagers/sites/air4u/assets/team/miguel.png`, `onepagers/sites/air4u/index.html`
- **gideonblaauw-creator/cth-nexus#129**: `docs/air4u/CHECKER_REPORT.md`, `docs/air4u/checker-screenshots/desktop-1280x800-en.png`, `docs/air4u/checker-screenshots/desktop-1280x800-es.png`, `docs/air4u/checker-screenshots/mobile-390x844-en.png`, `docs/air4u/checker-screenshots/mobile-390x844-es.png`
- **gideonblaauw-creator/cth-plugin#198**: `decks/constructora-bolivar-airtwin-2026-12/.gitignore`, `decks/constructora-bolivar-airtwin-2026-12/SOURCES.md`, `decks/constructora-bolivar-airtwin-2026-12/assets/bolivar-baviera-capas-map.png`, `decks/constructora-bolivar-airtwin-2026-12/assets/bolivar-skin.css`, `decks/constructora-bolivar-airtwin-2026-12/assets/bolivar-web/baviera-fachada-exterior.png`, `decks/constructora-bolivar-airtwin-2026-12/assets/bolivar-web/baviera-obra-enero-2026-1-hero.png`, `decks/constructora-bolivar-airtwin-2026-12/assets/bolivar-web/baviera-planta-urbana.png`, `decks/constructora-bolivar-airtwin-2026-12/assets/cth-logo-white.png`, `decks/constructora-bolivar-airtwin-2026-12/assets/cth-logo.png`, `decks/constructora-bolivar-airtwin-2026-12/assets/deck-lang.css`, `decks/constructora-bolivar-airtwin-2026-12/assets/deck-lang.js`, `decks/constructora-bolivar-airtwin-2026-12/assets/deck.css`, `decks/constructora-bolivar-airtwin-2026-12/assets/fonts/TitilliumWeb-Bold.ttf`, `decks/constructora-bolivar-airtwin-2026-12/assets/fonts/open-sans-latin-400-normal.woff2`, `decks/constructora-bolivar-airtwin-2026-12/assets/fonts/open-sans-latin-600-normal.woff2`, `decks/constructora-bolivar-airtwin-2026-12/assets/fonts/open-sans-latin-700-normal.woff2`, `decks/constructora-bolivar-airtwin-2026-12/assets/fonts/titillium-web-latin-700-normal.woff2`, `decks/constructora-bolivar-airtwin-2026-12/assets/gemelo-walkthrough-poster.jpg`, `decks/constructora-bolivar-airtwin-2026-12/assets/gemelo-walkthrough.mp4`, `decks/constructora-bolivar-airtwin-2026-12/assets/gemelo-walkthrough.webm`, `decks/constructora-bolivar-airtwin-2026-12/assets/pdf-download.css`, `decks/constructora-bolivar-airtwin-2026-12/assets/video/bolivar-aire-v4-720p.mp4`, `decks/constructora-bolivar-airtwin-2026-12/assets/video/bolivar-aire-v4-poster.jpg`, `decks/constructora-bolivar-airtwin-2026-12/assets/video/bolivar-aire-v4.webm`, `decks/constructora-bolivar-airtwin-2026-12/build.sh`, `decks/constructora-bolivar-airtwin-2026-12/constructora-bolivar-airtwin-2026-12-en.pdf`, `decks/constructora-bolivar-airtwin-2026-12/constructora-bolivar-airtwin-2026-12.pdf`, `decks/constructora-bolivar-airtwin-2026-12/deck-meta.json`, `decks/constructora-bolivar-airtwin-2026-12/index.html`, `decks/constructora-bolivar-airtwin-2026-12/review/check-en-visible-text.mjs`, `decks/constructora-bolivar-airtwin-2026-12/review/contact-sheet-en.png`, `decks/constructora-bolivar-airtwin-2026-12/review/contact-sheet.png`, `decks/constructora-bolivar-airtwin-2026-12/review/en/slide-01.png`, `decks/constructora-bolivar-airtwin-2026-12/review/en/slide-02.png`, `decks/constructora-bolivar-airtwin-2026-12/review/en/slide-03.png`, `decks/constructora-bolivar-airtwin-2026-12/review/en/slide-04.png`, `decks/constructora-bolivar-airtwin-2026-12/review/en/slide-05.png`, `decks/constructora-bolivar-airtwin-2026-12/review/en/slide-06.png`, `decks/constructora-bolivar-airtwin-2026-12/review/en/slide-07.png`, `decks/constructora-bolivar-airtwin-2026-12/review/en/slide-08.png`
  - … and 15 more
- **gideonblaauw-creator/cth-plugin#199**: `decks/fluvia-mompox-2026-12/.gitignore`, `decks/fluvia-mompox-2026-12/SOURCES.md`, `decks/fluvia-mompox-2026-12/assets/cth-logo-white.png`, `decks/fluvia-mompox-2026-12/assets/cth-logo.png`, `decks/fluvia-mompox-2026-12/assets/deck.css`, `decks/fluvia-mompox-2026-12/assets/fluvia-skin.css`, `decks/fluvia-mompox-2026-12/assets/fonts/TitilliumWeb-Bold.ttf`, `decks/fluvia-mompox-2026-12/assets/fonts/open-sans-latin-400-normal.woff2`, `decks/fluvia-mompox-2026-12/assets/fonts/open-sans-latin-600-normal.woff2`, `decks/fluvia-mompox-2026-12/assets/fonts/open-sans-latin-700-normal.woff2`, `decks/fluvia-mompox-2026-12/assets/fonts/titillium-web-latin-700-normal.woff2`, `decks/fluvia-mompox-2026-12/assets/gemelo-walkthrough-poster.jpg`, `decks/fluvia-mompox-2026-12/assets/gemelo-walkthrough.mp4`, `decks/fluvia-mompox-2026-12/assets/gemelo-walkthrough.webm`, `decks/fluvia-mompox-2026-12/assets/i18n.js`, `decks/fluvia-mompox-2026-12/assets/mompox-closing-riverfront.jpg`, `decks/fluvia-mompox-2026-12/assets/mompox-cover-riverfront.jpg`, `decks/fluvia-mompox-2026-12/assets/mompox-hero-santa-barbara.jpg`, `decks/fluvia-mompox-2026-12/assets/mompox-ll-overview.png`, `decks/fluvia-mompox-2026-12/assets/mompox-statement-albarrada.jpg`, `decks/fluvia-mompox-2026-12/assets/pdf-download.css`, `decks/fluvia-mompox-2026-12/assets/video/mompox-inundacion-v4-720p.mp4`, `decks/fluvia-mompox-2026-12/assets/video/mompox-inundacion-v4-poster.jpg`, `decks/fluvia-mompox-2026-12/assets/video/mompox-inundacion-v4.webm`, `decks/fluvia-mompox-2026-12/build.sh`, `decks/fluvia-mompox-2026-12/deck-meta.json`, `decks/fluvia-mompox-2026-12/fluvia-mompox-2026-12-en.pdf`, `decks/fluvia-mompox-2026-12/fluvia-mompox-2026-12.pdf`, `decks/fluvia-mompox-2026-12/index.html`, `decks/fluvia-mompox-2026-12/review/commons-credits.json`, `decks/fluvia-mompox-2026-12/review/contact-sheet-en.png`, `decks/fluvia-mompox-2026-12/review/contact-sheet.png`, `decks/fluvia-mompox-2026-12/review/export-pdf.mjs`, `decks/fluvia-mompox-2026-12/review/image-credits.md`, `decks/fluvia-mompox-2026-12/review/make_contact_sheet.py`, `decks/fluvia-mompox-2026-12/review/record-gemelo.py`, `decks/fluvia-mompox-2026-12/review/slide-en-01.png`, `decks/fluvia-mompox-2026-12/review/slide-en-02.png`, `decks/fluvia-mompox-2026-12/review/slide-en-03.png`, `decks/fluvia-mompox-2026-12/review/slide-en-04.png`
  - … and 16 more
- **gideonblaauw-creator/cth-plugin#204**: `docs/datalab/sim-video-strategy.md`
- **gideonblaauw-creator/cth-plugin#206**: `tools/datalab-video-template/.gitignore`, `tools/datalab-video-template/README.md`, `tools/datalab-video-template/package-lock.json`, `tools/datalab-video-template/package.json`, `tools/datalab-video-template/public/datalab-logo-dark.png`, `tools/datalab-video-template/public/gemelo-walkthrough.mp4`, `tools/datalab-video-template/remotion.config.ts`, `tools/datalab-video-template/sample/gemelo-walkthrough.mp4`, `tools/datalab-video-template/sample/mompox-manifest.json`, `tools/datalab-video-template/scripts/qc.sh`, `tools/datalab-video-template/scripts/render-all.mjs`, `tools/datalab-video-template/src/DatalabEndCard.tsx`, `tools/datalab-video-template/src/DatalabSimVideo.tsx`, `tools/datalab-video-template/src/Root.tsx`, `tools/datalab-video-template/src/colors.ts`, `tools/datalab-video-template/src/components/IllustrativeLabel.tsx`, `tools/datalab-video-template/src/components/LogoBadge.tsx`, `tools/datalab-video-template/src/components/MapPass.tsx`, `tools/datalab-video-template/src/components/TitleBand.tsx`, `tools/datalab-video-template/src/components/WaterOverlay.tsx`, `tools/datalab-video-template/src/constants.ts`, `tools/datalab-video-template/src/fonts.ts`, `tools/datalab-video-template/src/index.ts`, `tools/datalab-video-template/src/manifest.ts`, `tools/datalab-video-template/tsconfig.json`
- **gideonblaauw-creator/cth-plugin#214**: `decks/_templates/clp26-rein-shell/pdf-download.css`, `decks/_templates/pdf-download.css`, `docs/html-deck-protocol.md`, `skills/cth-html-deck-visual/SKILL.md`, `skills/harness/references/hands-ticket-hard.md`, `skills/reveal-deck-build/SKILL.md`, `tools/reveal/theme/cleantechhub.css`
- **gideonblaauw-creator/cth-plugin#217**: `decks/cth-board-q4-2026/README.md`, `decks/cth-board-q4-2026/REPORT.md`, `decks/cth-board-q4-2026/SOURCES.md`, `decks/cth-board-q4-2026/assets/baviera-fachada.png`, `decks/cth-board-q4-2026/assets/baviera-fachada.webp`, `decks/cth-board-q4-2026/assets/baviera-map.png`, `decks/cth-board-q4-2026/assets/baviera-map.webp`, `decks/cth-board-q4-2026/assets/baviera-plume-orbit-poster.jpg`, `decks/cth-board-q4-2026/assets/baviera-plume-orbit.mp4`, `decks/cth-board-q4-2026/assets/baviera-plume-orbit.webm`, `decks/cth-board-q4-2026/assets/blob-cyan.png`, `decks/cth-board-q4-2026/assets/blob-green.png`, `decks/cth-board-q4-2026/assets/cacao.jpg`, `decks/cth-board-q4-2026/assets/cacao.webp`, `decks/cth-board-q4-2026/assets/chart.umd.js`, `decks/cth-board-q4-2026/assets/chingaza.jpg`, `decks/cth-board-q4-2026/assets/chingaza.webp`, `decks/cth-board-q4-2026/assets/clp26-earth-obs.webp`, `decks/cth-board-q4-2026/assets/cocora.jpg`, `decks/cth-board-q4-2026/assets/cocora.webp`, `decks/cth-board-q4-2026/assets/cth-logo-white.png`, `decks/cth-board-q4-2026/assets/cth-logo.png`, `decks/cth-board-q4-2026/assets/datalab-data-first.jpg`, `decks/cth-board-q4-2026/assets/datalab-data-first.webp`, `decks/cth-board-q4-2026/assets/datathon-capitolio.webp`, `decks/cth-board-q4-2026/assets/datathon-event-stage.webp`, `decks/cth-board-q4-2026/assets/datathon-landing.webp`, `decks/cth-board-q4-2026/assets/deck-interactive.js`, `decks/cth-board-q4-2026/assets/deck.css`, `decks/cth-board-q4-2026/assets/estrategia-skin.css`, `decks/cth-board-q4-2026/assets/fonts/open-sans-latin-400-normal.woff2`, `decks/cth-board-q4-2026/assets/fonts/open-sans-latin-600-normal.woff2`, `decks/cth-board-q4-2026/assets/fonts/open-sans-latin-700-normal.woff2`, `decks/cth-board-q4-2026/assets/fonts/titillium-web-latin-700-normal.woff2`, `decks/cth-board-q4-2026/assets/magdalena.jpg`, `decks/cth-board-q4-2026/assets/magdalena.webp`, `decks/cth-board-q4-2026/assets/mompox-albarrada.jpg`, `decks/cth-board-q4-2026/assets/mompox-albarrada.webp`, `decks/cth-board-q4-2026/assets/mompox-flood-orbit-poster.jpg`, `decks/cth-board-q4-2026/assets/mompox-flood-orbit.mp4`
  - … and 60 more
- **gideonblaauw-creator/cth-plugin#219**: `decks/datathon-2027-campus-nova-javeriana/.gitignore`, `decks/datathon-2027-campus-nova-javeriana/README.md`, `decks/datathon-2027-campus-nova-javeriana/SOURCES.md`, `decks/datathon-2027-campus-nova-javeriana/assets/cocora.jpg`, `decks/datathon-2027-campus-nova-javeriana/assets/datathon-capitolio.webp`, `decks/datathon-2027-campus-nova-javeriana/assets/datathon-landing.webp`, `decks/datathon-2027-campus-nova-javeriana/assets/datathon-skin.css`, `decks/datathon-2027-campus-nova-javeriana/assets/fonts/open-sans-latin-400-normal.woff2`, `decks/datathon-2027-campus-nova-javeriana/assets/fonts/open-sans-latin-600-normal.woff2`, `decks/datathon-2027-campus-nova-javeriana/assets/fonts/open-sans-latin-700-normal.woff2`, `decks/datathon-2027-campus-nova-javeriana/assets/hero-data-abstract.png`, `decks/datathon-2027-campus-nova-javeriana/assets/icons-dataton.svg`, `decks/datathon-2027-campus-nova-javeriana/assets/icons/dataton.svg`, `decks/datathon-2027-campus-nova-javeriana/assets/icons/living-lab.svg`, `decks/datathon-2027-campus-nova-javeriana/assets/icons/mercado.svg`, `decks/datathon-2027-campus-nova-javeriana/assets/icons/producto.svg`, `decks/datathon-2027-campus-nova-javeriana/assets/icons/vitrina.svg`, `decks/datathon-2027-campus-nova-javeriana/assets/video/kuo-mvp-poster.jpg`, `decks/datathon-2027-campus-nova-javeriana/assets/video/kuo-mvp.mp4`, `decks/datathon-2027-campus-nova-javeriana/datathon-2027-campus-nova-javeriana.pdf`, `decks/datathon-2027-campus-nova-javeriana/deck-meta.json`, `decks/datathon-2027-campus-nova-javeriana/deck.yaml`, `decks/datathon-2027-campus-nova-javeriana/index.html`, `decks/datathon-2027-campus-nova-javeriana/logos/cleantechhub.png`, `decks/datathon-2027-campus-nova-javeriana/logos/cleantechhub.svg`, `decks/datathon-2027-campus-nova-javeriana/review/apply-deck-patches.sh`, `decks/datathon-2027-campus-nova-javeriana/review/image-credits.md`
- **gideonblaauw-creator/cth-plugin#220**: `decks/datathon-2027-manizales-mas/.gitignore`, `decks/datathon-2027-manizales-mas/README.md`, `decks/datathon-2027-manizales-mas/REPORT.md`, `decks/datathon-2027-manizales-mas/SOURCES.md`, `decks/datathon-2027-manizales-mas/assets/cocora.jpg`, `decks/datathon-2027-manizales-mas/assets/cth-logo.png`, `decks/datathon-2027-manizales-mas/assets/deck-skin.css`, `decks/datathon-2027-manizales-mas/assets/examples-slide6.js`, `decks/datathon-2027-manizales-mas/assets/fonts/open-sans-latin-400-normal.woff2`, `decks/datathon-2027-manizales-mas/assets/fonts/open-sans-latin-600-normal.woff2`, `decks/datathon-2027-manizales-mas/assets/fonts/open-sans-latin-700-normal.woff2`, `decks/datathon-2027-manizales-mas/assets/fonts/titillium-web-latin-700-normal.woff2`, `decks/datathon-2027-manizales-mas/assets/icons/ambiental.svg`, `decks/datathon-2027-manizales-mas/assets/icons/ciudadana.svg`, `decks/datathon-2027-manizales-mas/assets/icons/dataton.svg`, `decks/datathon-2027-manizales-mas/assets/icons/living-lab.svg`, `decks/datathon-2027-manizales-mas/assets/icons/mercado.svg`, `decks/datathon-2027-manizales-mas/assets/icons/producto.svg`, `decks/datathon-2027-manizales-mas/assets/icons/rural.svg`, `decks/datathon-2027-manizales-mas/assets/icons/urbana.svg`, `decks/datathon-2027-manizales-mas/assets/icons/vitrina.svg`, `decks/datathon-2027-manizales-mas/assets/logos/cleantechhub.svg`, `decks/datathon-2027-manizales-mas/assets/video/kuo-mvp-poster.jpg`, `decks/datathon-2027-manizales-mas/assets/video/kuo-mvp.mp4`, `decks/datathon-2027-manizales-mas/assets/vitrina-showcase-composite.webp`, `decks/datathon-2027-manizales-mas/datathon-2027-manizales-mas.pdf`, `decks/datathon-2027-manizales-mas/deck-meta.json`, `decks/datathon-2027-manizales-mas/deck.yaml`, `decks/datathon-2027-manizales-mas/index.html`, `decks/datathon-2027-manizales-mas/review/air4u-processed-f0.jpg`, `decks/datathon-2027-manizales-mas/review/air4u-processed-f3.jpg`, `decks/datathon-2027-manizales-mas/review/air4u-processed-f9.jpg`, `decks/datathon-2027-manizales-mas/review/apply-deck-patches.sh`, `decks/datathon-2027-manizales-mas/review/capture.mjs`, `decks/datathon-2027-manizales-mas/review/image-credits.md`, `decks/datathon-2027-manizales-mas/review/slide-01.png`, `decks/datathon-2027-manizales-mas/review/slide-03.png`, `decks/datathon-2027-manizales-mas/review/slide-04.png`, `decks/datathon-2027-manizales-mas/review/slide-05.png`, `decks/datathon-2027-manizales-mas/review/slide-06.png`
  - … and 7 more
- **gideonblaauw-creator/cth-plugin#221**: `decks/datathon-2027-propuesta/.gitignore`, `decks/datathon-2027-propuesta/README.md`, `decks/datathon-2027-propuesta/SOURCES.md`, `decks/datathon-2027-propuesta/assets/chingaza.jpg`, `decks/datathon-2027-propuesta/assets/cocora.jpg`, `decks/datathon-2027-propuesta/assets/cth-logo.png`, `decks/datathon-2027-propuesta/assets/datathon-capitolio.webp`, `decks/datathon-2027-propuesta/assets/datathon-landing.webp`, `decks/datathon-2027-propuesta/assets/datathon-skin.css`, `decks/datathon-2027-propuesta/assets/fonts/open-sans-latin-400-normal.woff2`, `decks/datathon-2027-propuesta/assets/fonts/open-sans-latin-600-normal.woff2`, `decks/datathon-2027-propuesta/assets/fonts/open-sans-latin-700-normal.woff2`, `decks/datathon-2027-propuesta/assets/fonts/titillium-web-latin-700-normal.woff2`, `decks/datathon-2027-propuesta/assets/icons/ambiental.svg`, `decks/datathon-2027-propuesta/assets/icons/ciudadana.svg`, `decks/datathon-2027-propuesta/assets/icons/dataton.svg`, `decks/datathon-2027-propuesta/assets/icons/living-lab.svg`, `decks/datathon-2027-propuesta/assets/icons/mercado.svg`, `decks/datathon-2027-propuesta/assets/icons/producto.svg`, `decks/datathon-2027-propuesta/assets/icons/rural.svg`, `decks/datathon-2027-propuesta/assets/icons/urbana.svg`, `decks/datathon-2027-propuesta/assets/icons/vitrina.svg`, `decks/datathon-2027-propuesta/assets/video/kuo-mvp-poster.jpg`, `decks/datathon-2027-propuesta/assets/video/kuo-mvp.mp4`, `decks/datathon-2027-propuesta/assets/vitrina-dataton-2026-capture.png`, `decks/datathon-2027-propuesta/assets/vitrina-showcase-composite.webp`, `decks/datathon-2027-propuesta/datathon-2027-propuesta.pdf`, `decks/datathon-2027-propuesta/deck-meta.json`, `decks/datathon-2027-propuesta/deck.yaml`, `decks/datathon-2027-propuesta/index.html`, `decks/datathon-2027-propuesta/logos/cleantechhub.svg`, `decks/datathon-2027-propuesta/review/apply-deck-patches.sh`, `decks/datathon-2027-propuesta/review/examples-slide-fragment.html`, `decks/datathon-2027-propuesta/review/image-credits.md`
- **gideonblaauw-creator/cth-plugin#222**: `decks/datathon-2027-ibague/.gitignore`, `decks/datathon-2027-ibague/CHECK.md`, `decks/datathon-2027-ibague/README.md`, `decks/datathon-2027-ibague/SOURCES.md`, `decks/datathon-2027-ibague/assets/datathon-examples-videos.js`, `decks/datathon-2027-ibague/assets/datathon-landing.webp`, `decks/datathon-2027-ibague/assets/datathon-skin.css`, `decks/datathon-2027-ibague/assets/fonts/open-sans-latin-400-normal.woff2`, `decks/datathon-2027-ibague/assets/fonts/open-sans-latin-600-normal.woff2`, `decks/datathon-2027-ibague/assets/fonts/open-sans-latin-700-normal.woff2`, `decks/datathon-2027-ibague/assets/hero-paramo-murillo.jpg`, `decks/datathon-2027-ibague/assets/hero-represa-prado.jpg`, `decks/datathon-2027-ibague/assets/icons/ambiental.svg`, `decks/datathon-2027-ibague/assets/icons/ciudadana.svg`, `decks/datathon-2027-ibague/assets/icons/rural.svg`, `decks/datathon-2027-ibague/assets/icons/urbana.svg`, `decks/datathon-2027-ibague/assets/video/kuo-mvp-poster.jpg`, `decks/datathon-2027-ibague/assets/video/kuo-mvp.mp4`, `decks/datathon-2027-ibague/datathon-2027-ibague.pdf`, `decks/datathon-2027-ibague/deck-meta.json`, `decks/datathon-2027-ibague/deck.yaml`, `decks/datathon-2027-ibague/index.html`, `decks/datathon-2027-ibague/rebuild.sh`, `decks/datathon-2027-ibague/review/apply-deck-patches.sh`, `decks/datathon-2027-ibague/review/fragments/datathon-2026-examples.html`, `decks/datathon-2027-ibague/review/image-credits.md`
- **gideonblaauw-creator/cth-plugin#223**: `docs/assessments/2026-12-03-agent-tooling-repos.md`
- **gideonblaauw-creator/cth-plugin#225**: `docs/assessments/2026-12-03-litellm-xai-repos.md`
- **gideonblaauw-creator/cth-plugin#226**: `docs/assessments/2026-12-03-usability-context7-promptfoo-langfuse-firecrawl.md`
- **gideonblaauw-creator/cth-plugin#227**: `PROTOCOLS.md`, `skills/desks-workbenches-hands-tickets/SKILL.md`, `skills/desks-workbenches-hands-tickets/references/cross-provider-judge-checker-ticket.md`, `tickets/TEMPLATE.md`
- **gideonblaauw-creator/cth-plugin#228**: `docs/assessments/2026-12-03-routine-schedule-to-trigger-audit.md`
- **gideonblaauw-creator/cth-plugin#233**: `docs/standards/graph-workspace.md`, `graphs/grant-graph/CONSTRAINTS.md`, `graphs/grant-graph/README.md`, `graphs/grant-graph/SCHEMA.md`, `graphs/grant-graph/aliases.csv`, `templates/graph-workspace/00-launches/README.md`, `templates/graph-workspace/10-returns/.gitkeep`, `templates/graph-workspace/20-graph/README.md`, `templates/graph-workspace/30-queries/needs-human.md`, `templates/graph-workspace/40-runs/.gitkeep`, `templates/graph-workspace/CONSTRAINTS.md`, `templates/graph-workspace/SCHEMA.md`, `templates/graph-workspace/SKILL.md`, `templates/graph-workspace/aliases.csv`, `templates/graph-workspace/gate-script-spec.md`, `templates/graph-workspace/return-schema.json`, `templates/graph-workspace/validate-return-stub.py`
- **gideonblaauw-creator/cth-plugin#234**: `README.md`, `skills/geomaster/CTH-NOTE.md`, `skills/geomaster/LICENSE`, `skills/geomaster/README.md`, `skills/geomaster/SKILL.md`, `skills/geomaster/UPSTREAM.md`, `skills/geomaster/examples/puente-aranda-ndvi/generate_ndvi.py`, `skills/geomaster/examples/puente-aranda-ndvi/ndvi.png`, `skills/geomaster/examples/puente-aranda-ndvi/provenance.json`, `skills/geomaster/references/advanced-gis.md`, `skills/geomaster/references/big-data.md`, `skills/geomaster/references/code-examples.md`, `skills/geomaster/references/coordinate-systems.md`, `skills/geomaster/references/core-libraries.md`, `skills/geomaster/references/data-sources.md`, `skills/geomaster/references/gis-software.md`, `skills/geomaster/references/industry-applications.md`, `skills/geomaster/references/machine-learning.md`, `skills/geomaster/references/programming-languages.md`, `skills/geomaster/references/remote-sensing.md`, `skills/geomaster/references/review.md`, `skills/geomaster/references/scientific-domains.md`, `skills/geomaster/references/specialized-topics.md`, `skills/geomaster/references/troubleshooting.md`, `skills/geomaster/scripts/raster_workflows.py`
- **gideonblaauw-creator/cth-plugin#235**: `reports/impeccable/datalab-free-twin/FINDINGS-url.csv`, `reports/impeccable/datalab-free-twin/REPORT.md`, `reports/impeccable/datalab-free-twin/capture-shots.mjs`, `reports/impeccable/datalab-free-twin/crops/crop-bolivar-hero-gradient.png`, `reports/impeccable/datalab-free-twin/crops/crop-mompox-side-tab-card-dossier.png`, `reports/impeccable/datalab-free-twin/raw/audit-tryout.md`, `reports/impeccable/datalab-free-twin/raw/commands.sh`, `reports/impeccable/datalab-free-twin/raw/critique-tryout.md`, `reports/impeccable/datalab-free-twin/raw/detect-source.json`, `reports/impeccable/datalab-free-twin/raw/detect-url-1280x720.json`, `reports/impeccable/datalab-free-twin/shots/EN-NOT-APPLICABLE.md`, `reports/impeccable/datalab-free-twin/shots/es-01-bolivar-home.png`, `reports/impeccable/datalab-free-twin/shots/es-02-mompox-mapa.png`, `reports/impeccable/datalab-free-twin/shots/es-03-mompox-simulacion.png`, `reports/impeccable/datalab-free-twin/shots/es-04-mompox-gemelo3d.png`, `reports/impeccable/datalab-free-twin/shots/es-05-mompox-capture-pilot.png`, `reports/impeccable/datalab-free-twin/shots/es-06-mompox-capture-report.png`, `tools/impeccable/LICENSE`, `tools/impeccable/NOTICE.md`, `tools/impeccable/PINNED-SHA.txt`, `tools/impeccable/README.md`, `tools/impeccable/scripts/VERSION`, `tools/impeccable/scripts/impeccable`, `tools/impeccable/scripts/impeccable.cmd`, `tools/impeccable/skills/impeccable/SKILL.md`, `tools/impeccable/skills/impeccable/reference/audit.md`, `tools/impeccable/skills/impeccable/reference/critique-rubric.md`, `tools/impeccable/skills/impeccable/reference/critique.md`
- **gideonblaauw-creator/cth-plugin#236**: `decks/plume-fx-tryout-2026-12/.gitignore`, `decks/plume-fx-tryout-2026-12/README.md`, `decks/plume-fx-tryout-2026-12/REPORT.md`, `decks/plume-fx-tryout-2026-12/SOURCES.md`, `decks/plume-fx-tryout-2026-12/assets/cth-logo.png`, `decks/plume-fx-tryout-2026-12/assets/deck-lang.css`, `decks/plume-fx-tryout-2026-12/assets/deck-lang.js`, `decks/plume-fx-tryout-2026-12/assets/deck.css`, `decks/plume-fx-tryout-2026-12/assets/fonts/TitilliumWeb-Bold.ttf`, `decks/plume-fx-tryout-2026-12/assets/fonts/open-sans-latin-400-normal.woff2`, `decks/plume-fx-tryout-2026-12/assets/fonts/open-sans-latin-600-normal.woff2`, `decks/plume-fx-tryout-2026-12/assets/fonts/open-sans-latin-700-normal.woff2`, `decks/plume-fx-tryout-2026-12/assets/fonts/titillium-web-latin-700-normal.woff2`, `decks/plume-fx-tryout-2026-12/assets/pdf-download.css`, `decks/plume-fx-tryout-2026-12/assets/plume-deck.js`, `decks/plume-fx-tryout-2026-12/assets/plume-fx.css`, `decks/plume-fx-tryout-2026-12/assets/plume-print-still.png`, `decks/plume-fx-tryout-2026-12/assets/plume-skin.css`, `decks/plume-fx-tryout-2026-12/assets/vendor/webgl-fluid-simulation/LDR_LLL1_0.png`, `decks/plume-fx-tryout-2026-12/assets/vendor/webgl-fluid-simulation/LICENSE`, `decks/plume-fx-tryout-2026-12/assets/vendor/webgl-fluid-simulation/README.md`, `decks/plume-fx-tryout-2026-12/assets/vendor/webgl-fluid-simulation/fluid-simulation-deck.js`, `decks/plume-fx-tryout-2026-12/assets/video/map-base-aerial.jpg`, `decks/plume-fx-tryout-2026-12/build.sh`, `decks/plume-fx-tryout-2026-12/deck-meta.json`, `decks/plume-fx-tryout-2026-12/index.html`, `decks/plume-fx-tryout-2026-12/plume-fx-tryout-2026-12-en.pdf`, `decks/plume-fx-tryout-2026-12/plume-fx-tryout-2026-12.pdf`, `decks/plume-fx-tryout-2026-12/review/capture-proof.mjs`, `decks/plume-fx-tryout-2026-12/review/plume-fx-slide2-en-mid.png`, `decks/plume-fx-tryout-2026-12/review/plume-fx-slide2-es-1280x720.mp4`, `decks/plume-fx-tryout-2026-12/review/plume-fx-slide2-es-mid.png`, `decks/plume-fx-tryout-2026-12/review/plume-fx-slide2-print-pdf.png`, `decks/plume-fx-tryout-2026-12/review/slide-02-en-mid.png`, `decks/plume-fx-tryout-2026-12/review/slide-02-es-mid.png`, `decks/plume-fx-tryout-2026-12/review/slide-02-print-pdf.png`
- **gideonblaauw-creator/cth-plugin#237**: `tools/deck-video-test/.gitignore`, `tools/deck-video-test/README.md`, `tools/deck-video-test/THIRD_PARTY_LICENSES.md`, `tools/deck-video-test/assets/piper-voices/es_ES-davefx-medium.onnx.json`, `tools/deck-video-test/deck/index.html`, `tools/deck-video-test/deck/narration-script.es.txt`, `tools/deck-video-test/hyperframes-project/index.html`, `tools/deck-video-test/hyperframes-project/package-lock.json`, `tools/deck-video-test/hyperframes-project/package.json`, `tools/deck-video-test/licences/Hyperframes-Apache-2.0.txt`, `tools/deck-video-test/licences/Piper-MIT.txt`, `tools/deck-video-test/licences/VOICE-AND-ALIGNMENT-NOTES.md`, `tools/deck-video-test/licences/WhisperX-BSD-2-Clause.txt`, `tools/deck-video-test/output/contact-sheet.png`, `tools/deck-video-test/output/final.mp4`, `tools/deck-video-test/output/qc-report.txt`, `tools/deck-video-test/output/slide_segments.json`, `tools/deck-video-test/output/subtitles.srt`, `tools/deck-video-test/output/words.json`, `tools/deck-video-test/scripts/build_hyperframes_index.py`, `tools/deck-video-test/scripts/generate_narration.py`, `tools/deck-video-test/scripts/qc.sh`, `tools/deck-video-test/scripts/run_whisperx.py`, `tools/deck-video-test/scripts/srt_from_words.py`
- **gideonblaauw-creator/cth-plugin#238**: `docs/infrastructure/local-ai-amd-halo-2026-12/memo.md`, `docs/infrastructure/local-ai-amd-halo-2026-12/workloads.csv`
- **gideonblaauw-creator/cth-plugin#240**: `.cursor/skills/precheck-flags/SKILL.md`, `scripts/precheck/list_flags.sh`, `scripts/precheck/summarize.sh`, `scripts/precheck/write_flag.sh`, `skills/precheck-flags/SKILL.md`, `templates/hands/precheck-1700.md`, `tests/precheck/test_flags.sh`
- **gideonblaauw-creator/cth-plugin#244**: `decks/mubon-round-2m-2026-12/README.md`, `decks/mubon-round-2m-2026-12/SOURCES.md`, `decks/mubon-round-2m-2026-12/deck-meta.json`, `decks/mubon-round-2m-2026-12/deck.yaml`, `decks/mubon-round-2m-2026-12/dist/deck-meta.json`, `decks/mubon-round-2m-2026-12/dist/index.html`, `decks/mubon-round-2m-2026-12/dist/reveal.js/.codespellrc`, `decks/mubon-round-2m-2026-12/dist/reveal.js/LICENSE`, `decks/mubon-round-2m-2026-12/dist/reveal.js/README.md`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/layout.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/print/paper.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/print/pdf.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/reveal.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/README.md`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/beige.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/black-contrast.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/black.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/blood.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/dracula.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/league.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/moon.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/night.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/serif.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/simple.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/sky.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/solarized.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/white-contrast.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/source/white.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/template/exposer.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/template/mixins.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/template/settings.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/css/theme/template/theme.scss`, `decks/mubon-round-2m-2026-12/dist/reveal.js/demo.html`, `decks/mubon-round-2m-2026-12/dist/reveal.js/dist/reset.css`, `decks/mubon-round-2m-2026-12/dist/reveal.js/dist/reveal.css`, `decks/mubon-round-2m-2026-12/dist/reveal.js/dist/reveal.esm.js`, `decks/mubon-round-2m-2026-12/dist/reveal.js/dist/reveal.esm.js.map`, `decks/mubon-round-2m-2026-12/dist/reveal.js/dist/reveal.js`, `decks/mubon-round-2m-2026-12/dist/reveal.js/dist/reveal.js.map`, `decks/mubon-round-2m-2026-12/dist/reveal.js/dist/theme/beige.css`
  - … and 60 more

</details>

### Batch 1 — wave 2

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 246 | Nightly Runs autonomy ramp (Gideon 4 Dec 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/246) | 6 |

### Batch 1 — wave 3

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/climate-commons-mcp` | 2 | Wave 2 Lane C: Datalab adapter (J12–J13) | [PR](https://github.com/gideonblaauw-creator/climate-commons-mcp/pull/2) | 16 |

### Batch 1 — wave 4

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/climate-commons-mcp` | 3 | Wave 2 Lane D: J14–J18 raster cache + EU connectors (CDS, JRC, EEA) | [PR](https://github.com/gideonblaauw-creator/climate-commons-mcp/pull/3) | 25 |

### Batch 1 — wave 5

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/climate-commons-mcp` | 4 | Wave 2 Lane E: Worker IPC + GFW Hansen + deforestation_check (J19–J22) | [PR](https://github.com/gideonblaauw-creator/climate-commons-mcp/pull/4) | 25 |

### Batch 1 — wave 6

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/climate-commons-mcp` | 5 | Wave 2 Lane F: CKAN + IDEAM adapters and J25 MCP tools (J23–J25) | [PR](https://github.com/gideonblaauw-creator/climate-commons-mcp/pull/5) | 31 |

### Batch 1 — wave 7

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/climate-commons-mcp` | 6 | Wave 2 integration: J12-J25 | [PR](https://github.com/gideonblaauw-creator/climate-commons-mcp/pull/6) | 85 |

### Batch 1 — wave 8

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/climate-commons-mcp` | 7 | Wave 3 (lane G): J26–J29 ship — docs, README, health parity, CHANGELOG prep | [PR](https://github.com/gideonblaauw-creator/climate-commons-mcp/pull/7) | 16 |

### Batch 1 — wave 9

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 202 | Blender CPU pilot: Mompox twin explainer clip | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/202) | 14 |

### Batch 1 — wave 10

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 212 | SIGRA × Air4U deck — slide 4 maturity table PDF fix | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/212) | 100 |

### Batch 1 — wave 11

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 213 | AGV Open Market × CTH Datalab deck (draft, public unlisted, no deploy) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/213) | 95 |

### Batch 1 — wave 12

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 229 | docs: arena competing-Hands protocol (DO NOT MERGE until #227) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/229) | 5 |

### Batch 1 — wave 13

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 230 | docs: AGENT-CHATTER CAP protocol (Gideon GO 3 Dec 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/230) | 3 |

### Batch 1 — wave 14

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 231 | docs: USAGE BRAKE routine spec (spec only, Gideon GO 3 Dec 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/231) | 3 |

### Batch 1 — wave 15

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 232 | docs: FRESH-CHAT HANDOFF protocol (Gideon GO 3 Dec 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/232) | 5 |

### Batch 1 — wave 16

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 239 | Night lanes: makers push to own cursor/* branch | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/239) | 4 |

## Batch 2 — opened November 2026 (checked against Batch 1 file overlap)

### Batch 2 — wave 1

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/air4u-brandbook` | 1 | Air4U brand book DRAFT (BORRADOR · pendiente aprobación Air4U) | [PR](https://github.com/gideonblaauw-creator/air4u-brandbook/pull/1) | 92 |
| `gideonblaauw-creator/cth-datalab` | 59 | Add FEATURE-MAP.md for the Datalab app (routes, gates, verify) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/59) | 1 |
| `gideonblaauw-creator/cth-datalab` | 60 | Air4U Living Lab: data card + share-back pack (synthetic, no reload) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/60) | 5 |
| `gideonblaauw-creator/cth-datalab` | 62 | fix(demo-nov24): drop loading panel in ensurePanel so unlock form binds | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/62) | 1 |
| `gideonblaauw-creator/cth-datalab` | 66 | Runbook YouTube Live del 24 nov (Externado), GO de creación detenido | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/66) | 1 |
| `gideonblaauw-creator/cth-datalab` | 67 | Draft Spanish communications for the 24 Nov event | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/67) | 1 |
| `gideonblaauw-creator/cth-datalab` | 68 | Draft Spanish Datatón page for 24 Nov | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/68) | 8 |
| `gideonblaauw-creator/cth-datalab` | 69 | Draft Datatón cards for 24 Nov | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/69) | 26 |
| `gideonblaauw-creator/cth-datalab` | 70 | Draft English personal posts for 24 Nov (do not send) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/70) | 1 |
| `gideonblaauw-creator/cth-datalab` | 76 | Air4U datathon view 5: Open Air Sandbox registration card | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/76) | 3 |
| `gideonblaauw-creator/cth-datalab` | 81 | Mompox Living Lab — gemelo digital (piloto, staging) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/81) | 41 |
| `gideonblaauw-creator/cth-matters` | 176 | AuRA: borrador propuesta Female Climate Founders (nov 2026) | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/176) | 2 |
| `gideonblaauw-creator/cth-matters` | 177 | AuRA desk: pack evidencia Cubo Social (nov 2026) | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/177) | 7 |
| `gideonblaauw-creator/cth-matters` | 178 | Org map v2: two harnesses (Blaauw + CTH) with BMC gaps | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/178) | 5 |
| `gideonblaauw-creator/cth-plugin` | 98 | docs(n8n-li): workflow FEATURE-MAP for n8n-li.cleantechhub.net | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/98) | 1 |
| `gideonblaauw-creator/cth-plugin` | 100 | Add skill evals (rubrics, prompts, RUNNER) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/100) | 17 |
| `gideonblaauw-creator/cth-plugin` | 102 | docs(decks): FEATURE-MAP for cth-clp26 interactive scroll deck | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/102) | 1 |
| `gideonblaauw-creator/cth-plugin` | 109 | Energy Coop: FENOGE public ZNI/solar data map (Nov 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/109) | 12 |
| `gideonblaauw-creator/cth-plugin` | 115 | Nexus CO₂ research — wave 1 (portfolio startups 1–20) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/115) | 2 |
| `gideonblaauw-creator/cth-plugin` | 116 | Nexus CO₂ research — wave 2 (startups 21–40) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/116) | 2 |
| `gideonblaauw-creator/cth-plugin` | 117 | Nexus CO₂ research — wave 3 (startups 41–60) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/117) | 2 |
| `gideonblaauw-creator/cth-plugin` | 118 | Nexus CO₂ research — wave 4 (startups 61–80) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/118) | 2 |
| `gideonblaauw-creator/cth-plugin` | 119 | Nexus CO₂ research — wave 5 (startups 81–100) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/119) | 2 |
| `gideonblaauw-creator/cth-plugin` | 120 | Nexus CO₂ research — wave 6 (startups 101–120) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/120) | 2 |
| `gideonblaauw-creator/cth-plugin` | 121 | Nexus CO₂ research — wave 7 (final webOnly segment) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/121) | 8 |
| `gideonblaauw-creator/cth-plugin` | 127 | docs: AI Apps for Good self-host plan (apps.cleantechhub.net) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/127) | 1 |
| `gideonblaauw-creator/cth-plugin` | 128 | apps.cleantechhub.net: self-host 4 AI Apps + OpenRouter LLM proxy | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/128) | 16 |
| `gideonblaauw-creator/cth-plugin` | 129 | Diagnostico consent snippet source (unchecked checkbox) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/129) | 1 |
| `gideonblaauw-creator/cth-plugin` | 131 | Draft: Spanish LinkedIn posts — Data Lab soft launch (Nov 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/131) | 1 |
| `gideonblaauw-creator/cth-plugin` | 134 | Datalab brand book (Nov 2026) — draft | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/134) | 93 |
| `gideonblaauw-creator/cth-plugin` | 136 | Earth Observatory logo concepts (internal review) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/136) | 100 |
| `gideonblaauw-creator/cth-plugin` | 137 | EO datathon agenda one-pager (24 Nov 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/137) | 6 |
| `gideonblaauw-creator/cth-plugin` | 138 | EO brand book v1: manual, templates, agenda fixes | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/138) | 100 |
| `gideonblaauw-creator/cth-plugin` | 140 | Open Air Sandbox two-pager v12 (corporate context + print) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/140) | 43 |
| `gideonblaauw-creator/cth-plugin` | 141 | Protocol: daily usage alerts prep (Grok >10pp, Cursor >4pp), BLOCKED sources | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/141) | 3 |
| `gideonblaauw-creator/cth-plugin` | 142 | ECI HELIX-A deck: fix blank scroll PDF export | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/142) | 22 |
| `gideonblaauw-creator/cth-plugin` | 143 | draft: CTH LinkedIn SIFI Investment Window (ES, 2026-11-11) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/143) | 2 |
| `gideonblaauw-creator/cth-plugin` | 144 | Energy Coop brochure v2 — designed ES/EN two-pager | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/144) | 100 |
| `gideonblaauw-creator/cth-plugin` | 145 | Energy Coop demo: living lab on the Data Lab screen | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/145) | 7 |
| `gideonblaauw-creator/cth-plugin` | 148 | feat(quarto): CleantechHUB Quarto tool for data-heavy sites (draft) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/148) | 58 |
| `gideonblaauw-creator/cth-plugin` | 152 | feat(decks): FODESEP fodesep-2026-11 reveal library test run | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/152) | 19 |
| `gideonblaauw-creator/cth-plugin` | 154 | draft: desk skill cth-image-library (Hands J3) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/154) | 2 |
| `gideonblaauw-creator/cth-plugin` | 156 | DRAFT: Gideon AI Security Manifesto v1 + desk skill | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/156) | 5 |
| `gideonblaauw-creator/cth-plugin` | 157 | Draft: Junta Asesora 4Q26 deck (cth-advisory-board-4q26) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/157) | 100 |
| `gideonblaauw-creator/cth-plugin` | 161 | Research: Energy Coop 30×30 biodiversity (Colombia / NL × WWF) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/161) | 1 |
| `gideonblaauw-creator/cth-plugin` | 162 | Draft: Energy Coop DGGF proposal (PASO / Linares) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/162) | 4 |
| `gideonblaauw-creator/cth-plugin` | 164 | babo-wa: poll send route + poll vote read | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/164) | 6 |
| `gideonblaauw-creator/cth-plugin` | 167 | Datatón 2026 teams deck (Air4U pilot) — draft, gated | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/167) | 100 |
| `gideonblaauw-creator/cth-plugin` | 171 | Datatón panel guide — moderator pack (Observatorio de la Tierra) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/171) | 12 |
| `gideonblaauw-creator/cth-plugin` | 172 | Datatón Hoja 5 — plantilla pitch 5 min (ES) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/172) | 100 |
| `gideonblaauw-creator/cth-plugin` | 174 | Datalab certificate: Datatón Observatorio de la Tierra (Nov 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/174) | 26 |
| `gideonblaauw-creator/cth-plugin` | 175 | MentorXs Datalab deck + Part 3 mentor questionnaire (draft) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/175) | 34 |
| `gideonblaauw-creator/cth-plugin` | 176 | Datalab desk: Datatón agenda PDF v2 (24 Nov 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/176) | 26 |
| `gideonblaauw-creator/cth-plugin` | 177 | Run 7: Guía técnica layout rebuild (PR #177) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/177) | 100 |
| `gideonblaauw-creator/cth-plugin` | 178 | Datatón 24 nov · preguntas por espacio (PDF, ES) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/178) | 41 |
| `gideonblaauw-creator/cth-plugin` | 179 | Datatón 08:40 panel one-pager PDF (A4, Open Sans) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/179) | 43 |
| `gideonblaauw-creator/cth-plugin` | 180 | Datatón 2026 post-event wave 1 (protocol, Monday spec, thank-yous) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/180) | 26 |
| `gideonblaauw-creator/cth-plugin` | 185 | Draft: Datalab two-page fact sheet for Felipe Hernandez | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/185) | 10 |
| `gideonblaauw-creator/cth-plugin` | 186 | Portafolio CleantechHUB para aliados universitarios (borrador PDF) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/186) | 14 |
| `gideonblaauw-creator/cth-plugin` | 190 | Design: Fleet ↔ Atlassian wiring (94 bots, v1) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/190) | 11 |
| `gideonblaauw-creator/cth-plugin` | 193 | Draft: NVIDIA VC Alliance application answers (CleantechHUB) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/193) | 1 |
| `gideonblaauw-creator/cth-plugin` | 194 | Zidi MEG deck Fix-4 — full-bleed, flips, v4 review PDF (Gideon 27 Nov) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/194) | 100 |
| `gideonblaauw-creator/cth-plugin` | 195 | Draft: EO RAP Pacífico reveal deck (30 nov 2026, gated) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/195) | 24 |
| `gideonblaauw-creator/gina-travels` | 1 | Family passcode + read-only follow links | [PR](https://github.com/gideonblaauw-creator/gina-travels/pull/1) | 18 |
| `gideonblaauw-creator/teclogi-financial-model` | 2 | Evaluate the Innovbo November 2026 model as a new scenario | [PR](https://github.com/gideonblaauw-creator/teclogi-financial-model/pull/2) | 9 |
| `gideonblaauw-creator/teclogi-financial-model` | 3 | Price the EcoEnterprises term sheet against encoded GAWA | [PR](https://github.com/gideonblaauw-creator/teclogi-financial-model/pull/3) | 7 |
| `gideonblaauw-creator/teclogi-monday` | 5 | Draft: Otrosí No. 1 integrado para revisión (30 Nov 2026) | [PR](https://github.com/gideonblaauw-creator/teclogi-monday/pull/5) | 6 |

### Batch 2 — wave 2

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-datalab` | 75 | Record deployed Datatón static files (app/dataton evidence) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/75) | 8 |

### Batch 2 — wave 3

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 99 | harness: require Proof before READY on tickets (Gideon 2 Nov 2026) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/99) | 7 |

### Batch 2 — wave 4

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 101 | Deck brand guard CI for decks/** PRs | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/101) | 11 |

### Batch 2 — wave 5

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 135 | Datathon / Earth Observatory social assets + expanded comms kit | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/135) | 100 |

### Batch 2 — wave 6

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 153 | fix(reveal): library real-deck mode unblocks FODESEP deck | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/153) | 39 |

### Batch 2 — wave 7

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 165 | babo-wa: group create, description, invite and meta routes | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/165) | 6 |

### Batch 2 — wave 8

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 168 | SOP: Infra reorg to Control Tower + Engine Room, Autopilot, Vault, Toolbox; Hand | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/168) | 11 |

### Batch 2 — wave 9

| Repo | # | Title | Link | Files |
|------|--:|-------|------|------:|
| `gideonblaauw-creator/cth-plugin` | 170 | Fleet optimization Build A (skills + routines manifest) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/170) | 15 |

## Needs rebase (GitHub conflicting / DIRTY)

| Repo | # | Title | mergeStateStatus | Link |
|------|--:|-------|------------------|------|
| `gideonblaauw-creator/cth-nexus` | 83 | Ecosystem: Nature Challenges label + challenge area selector | DIRTY | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/83) |
| `gideonblaauw-creator/sustenttia-v2` | 4 | feat: access / security / Word-first hold (PR #3) | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/4) |
| `gideonblaauw-creator/sustenttia-v2` | 7 | test: PR #3 client-flow suite (no UI, no scoring change) | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/7) |
| `gideonblaauw-creator/sustenttia-v2` | 13 | Document live Caddy product block; ensure-only merge; DNS ru | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/13) |
| `gideonblaauw-creator/sustenttia-v2` | 22 | feat: Wompi keys sidebar on VPS admin panel | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/22) |
| `gideonblaauw-creator/sustenttia-v2` | 28 | GoDaddy plan buttons → app checkout (JS fix + marketing prox | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/28) |
| `gideonblaauw-creator/sustenttia-v2` | 42 | fix: reset VPS checkout when deploy diverges from main | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/42) |
| `gideonblaauw-creator/sustenttia-v2` | 44 | Round 4 session-bench: Word + PDF publish for dashboard | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/44) |
| `gideonblaauw-creator/sustenttia-v2` | 54 | R7–R12 comparative study: table, 120 samples, ranking (do no | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/54) |
| `gideonblaauw-creator/sustenttia-v2` | 57 | fix: clean untracked VPS files before deploy sync | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/57) |
| `gideonblaauw-creator/sustenttia-v2` | 70 | feat(desk): grok-4.6 depth-bench reports (esqueleto + Spanis | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/70) |
| `gideonblaauw-creator/sustenttia-v2` | 88 | Ticket 3C: Live hybrid 4-co bench + public Vercel HITL pack  | DIRTY | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/88) |

## Conflict risk if merged out of order (same repo, overlapping files)

Total overlapping pairs in same base group: 151. Non-conflicting pairs listed (max 80):

- climate-commons-mcp#3 ↔ climate-commons-mcp#2 — shared: pnpm-lock.yaml, pnpm-workspace.yaml
- climate-commons-mcp#4 ↔ climate-commons-mcp#3 — shared: packages/core/src/index.ts, pnpm-lock.yaml, pnpm-workspace.yaml
- climate-commons-mcp#4 ↔ climate-commons-mcp#2 — shared: packages/mcp-server/package.json, packages/mcp-server/src/register-tools.ts, packages/mcp-server/vitest.config.ts, pnpm-lock.yaml, pnpm-workspace.yaml (+1 more)
- climate-commons-mcp#5 ↔ climate-commons-mcp#4 — shared: packages/mcp-server/package.json, packages/mcp-server/src/register-tools.ts, packages/mcp-server/vitest.config.ts, pnpm-lock.yaml, pnpm-workspace.yaml (+1 more)
- climate-commons-mcp#5 ↔ climate-commons-mcp#3 — shared: pnpm-lock.yaml, pnpm-workspace.yaml
- climate-commons-mcp#5 ↔ climate-commons-mcp#2 — shared: packages/mcp-server/package.json, packages/mcp-server/src/register-tools.ts, packages/mcp-server/vitest.config.ts, pnpm-lock.yaml, pnpm-workspace.yaml (+1 more)
- climate-commons-mcp#6 ↔ climate-commons-mcp#5 — shared: packages/adapters/ckan/package.json, packages/adapters/ckan/src/adapter.ts, packages/adapters/ckan/src/client.ts, packages/adapters/ckan/src/index.ts, packages/adapters/ckan/src/types.ts (+26 more)
- climate-commons-mcp#6 ↔ climate-commons-mcp#4 — shared: deploy/systemd/ccmcp-worker.service.example, packages/adapters/gfw-hansen/package.json, packages/adapters/gfw-hansen/python/read_fixture_tile.py, packages/adapters/gfw-hansen/src/index.ts, packages/adapters/gfw-hansen/tsconfig.json (+20 more)
- climate-commons-mcp#6 ↔ climate-commons-mcp#3 — shared: packages/adapters/copernicus-cds/package.json, packages/adapters/copernicus-cds/src/client.ts, packages/adapters/copernicus-cds/src/index.ts, packages/adapters/copernicus-cds/tests/client.test.ts, packages/adapters/copernicus-cds/tsconfig.json (+20 more)
- climate-commons-mcp#6 ↔ climate-commons-mcp#2 — shared: packages/adapters/datalab/package.json, packages/adapters/datalab/src/client.ts, packages/adapters/datalab/src/index.ts, packages/adapters/datalab/tsconfig.json, packages/adapters/datalab/vitest.config.ts (+11 more)
- cth-datalab#29 ↔ cth-datalab#26 — shared: .gitignore
- cth-datalab#36 ↔ cth-datalab#30 — shared: docs/air4u-sandbox/control-flow-proposal.md, living-lab/air4u-sandbox/docs/stage-decomposition.md
- cth-datalab#45 ↔ cth-datalab#44 — shared: decks/air4u-sandbox-proposal/index.html, decks/air4u-sandbox-proposal/v2/m3-slides.html
- cth-datalab#47 ↔ cth-datalab#45 — shared: decks/air4u-sandbox-proposal/index.html, decks/air4u-sandbox-proposal/v2/PLAN-M2.md, decks/air4u-sandbox-proposal/v2/m1-slides.html, decks/air4u-sandbox-proposal/v2/m2-slides.html, decks/air4u-sandbox-proposal/v2/m2.css (+5 more)
- cth-datalab#47 ↔ cth-datalab#44 — shared: decks/air4u-sandbox-proposal/index.html, decks/air4u-sandbox-proposal/v2/m3-slides.html, decks/air4u-sandbox-proposal/v2/m3.css
- cth-datalab#75 ↔ cth-datalab#68 — shared: app/dataton/README.md, app/dataton/fonts/OFL.txt, app/dataton/fonts/OpenSans-Regular.ttf, app/dataton/fonts/OpenSans-SemiBold.ttf, app/dataton/fonts/TitilliumWeb-Bold.ttf (+3 more)
- cth-datalab#76 ↔ cth-datalab#27 — shared: app/app/index.html
- cth-matters#9 ↔ cth-matters#10 — shared: sustenttia-build-progress-20260914/GIDEON-DESK-NOTE.md, sustenttia-build-progress-20260914/index.html, sustenttia-build-progress-20260914/vercel.json
- cth-nexus#58 ↔ cth-nexus#59 — shared: nexus-assets/nexus-latam-map.js, static/ecosystem/ecosystem.js
- cth-nexus#58 ↔ cth-nexus#60 — shared: nexus-assets/nexus-latam-map.js, static/ecosystem/data/actors.json, static/ecosystem/data/relations.json, static/ecosystem/ecosystem.js
- cth-nexus#58 ↔ cth-nexus#81 — shared: static/ecosystem/data/actors.json, static/ecosystem/data/relations.json
- cth-nexus#58 ↔ cth-nexus#124 — shared: static/ecosystem/data/actors.json
- cth-nexus#59 ↔ cth-nexus#60 — shared: nexus-assets/nexus-latam-map.js, pages/p/startup-portfolio/index.html, portfolio/startup-portfolio.html, scripts/deploy_nexus_live.sh, site/cth-static/hubs/hubs-data.json (+8 more)
- cth-nexus#59 ↔ cth-nexus#80 — shared: static/ecosystem/ecosystem.css
- cth-nexus#59 ↔ cth-nexus#81 — shared: static/ecosystem/ecosystem.css
- cth-nexus#59 ↔ cth-nexus#84 — shared: static/ecosystem/ecosystem.css, static/ecosystem/index.html
- cth-nexus#60 ↔ cth-nexus#80 — shared: static/ecosystem/ecosystem.css
- cth-nexus#60 ↔ cth-nexus#81 — shared: static/ecosystem/data/actors.json, static/ecosystem/data/relations.json, static/ecosystem/ecosystem.css
- cth-nexus#60 ↔ cth-nexus#84 — shared: static/ecosystem/ecosystem.css, static/ecosystem/index.html
- cth-nexus#60 ↔ cth-nexus#124 — shared: static/ecosystem/data/actors.json
- cth-nexus#80 ↔ cth-nexus#81 — shared: ops/ecosystem/actor_relations_review.csv, ops/ecosystem/actor_relations_verified.csv, scripts/ecosystem/build_actor_relations.py, static/ecosystem/data/actor_relations.json, static/ecosystem/ecosystem.css (+3 more)
- cth-nexus#80 ↔ cth-nexus#84 — shared: static/ecosystem/ecosystem.css, static/ecosystem/ecosystem.mjs
- cth-nexus#81 ↔ cth-nexus#84 — shared: static/ecosystem/data/story-chapters.json, static/ecosystem/ecosystem.css, static/ecosystem/ecosystem.mjs
- cth-nexus#81 ↔ cth-nexus#124 — shared: static/ecosystem/data/actors.json
- cth-plugin#51 ↔ cth-plugin#52 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#51 ↔ cth-plugin#53 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#51 ↔ cth-plugin#54 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#51 ↔ cth-plugin#55 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#51 ↔ cth-plugin#60 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#51 ↔ cth-plugin#61 — shared: skills/harness/SKILL.md
- cth-plugin#51 ↔ cth-plugin#67 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#51 ↔ cth-plugin#99 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#51 ↔ cth-plugin#168 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#51 ↔ cth-plugin#214 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#52 ↔ cth-plugin#53 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#52 ↔ cth-plugin#54 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#52 ↔ cth-plugin#55 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#52 ↔ cth-plugin#60 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#52 ↔ cth-plugin#61 — shared: skills/harness/SKILL.md
- cth-plugin#52 ↔ cth-plugin#67 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#52 ↔ cth-plugin#99 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#52 ↔ cth-plugin#168 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#52 ↔ cth-plugin#214 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#53 ↔ cth-plugin#54 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#53 ↔ cth-plugin#55 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#53 ↔ cth-plugin#60 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#53 ↔ cth-plugin#61 — shared: skills/harness/SKILL.md
- cth-plugin#53 ↔ cth-plugin#67 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#53 ↔ cth-plugin#99 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#53 ↔ cth-plugin#168 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#53 ↔ cth-plugin#214 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#54 ↔ cth-plugin#55 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#54 ↔ cth-plugin#60 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#54 ↔ cth-plugin#61 — shared: skills/harness/SKILL.md
- cth-plugin#54 ↔ cth-plugin#67 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#54 ↔ cth-plugin#99 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#54 ↔ cth-plugin#168 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#54 ↔ cth-plugin#214 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#55 ↔ cth-plugin#60 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#55 ↔ cth-plugin#61 — shared: skills/harness/SKILL.md
- cth-plugin#55 ↔ cth-plugin#67 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#55 ↔ cth-plugin#99 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#55 ↔ cth-plugin#168 — shared: skills/harness/SKILL.md, skills/harness/references/hands-ticket-hard.md
- cth-plugin#55 ↔ cth-plugin#214 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#60 ↔ cth-plugin#67 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#60 ↔ cth-plugin#99 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#60 ↔ cth-plugin#168 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#60 ↔ cth-plugin#214 — shared: skills/harness/references/hands-ticket-hard.md
- cth-plugin#61 ↔ cth-plugin#67 — shared: CHANGELOG.md, skills/harness/SKILL.md
- cth-plugin#61 ↔ cth-plugin#99 — shared: skills/harness/SKILL.md, skills/harness/references/skill-toolkit.json

## Dependency chains (from PR title/body + known edges)

_No multi-PR chains auto-detected beyond individual edges._

### All dependency edges

- cth-plugin#229 depends on cth-plugin#227
- cth-plugin#246 depends on cth-plugin#243

## Close candidates (draft, no activity ≥30 days — not in merge plan)

Counts by repo:

- `gideonblaauw-creator/cth-plugin`: 45
- `gideonblaauw-creator/cth-matters`: 32
- `gideonblaauw-creator/cth-datalab`: 27
- `gideonblaauw-creator/cth-nexus`: 19
- `gideonblaauw-creator/sustenttia-v2`: 17
- `gideonblaauw-creator/teclogi-monday`: 4
- `gideonblaauw-creator/runupholdings-matters`: 3
- `gideonblaauw-creator/mubon-workshop`: 1

| Repo | # | Updated | Title | Link |
|------|--:|---------|-------|------|
| `gideonblaauw-creator/cth-datalab` | 7 | 2026-10-13 | Draft: CLP Colombia gate scorecard (HITL, do not d | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/7) |
| `gideonblaauw-creator/cth-datalab` | 26 | 2026-10-16 | Closed Air4U living-lab sandbox (synthetic data on | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/26) |
| `gideonblaauw-creator/cth-datalab` | 27 | 2026-10-17 | Stage Datalab on self-hosted Appwrite without swit | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/27) |
| `gideonblaauw-creator/cth-datalab` | 28 | 2026-10-18 | Add Air4U closed sandbox architecture diagram (v2) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/28) |
| `gideonblaauw-creator/cth-datalab` | 29 | 2026-10-18 | Add an English-only datathon curriculum PDF | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/29) |
| `gideonblaauw-creator/cth-datalab` | 30 | 2026-10-18 | docs(air4u): control-flow proposal and stage decom | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/30) |
| `gideonblaauw-creator/cth-datalab` | 31 | 2026-10-18 | docs: remove client name from Datathon lesson | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/31) |
| `gideonblaauw-creator/cth-datalab` | 32 | 2026-10-18 | Add Air4U closed sandbox interactive wire | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/32) |
| `gideonblaauw-creator/cth-datalab` | 33 | 2026-10-18 | fix: remove client name (for PR #29) | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/33) |
| `gideonblaauw-creator/cth-datalab` | 34 | 2026-10-18 | Draft concept note v2: Earth Observatory on Geels’ | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/34) |
| `gideonblaauw-creator/cth-datalab` | 36 | 2026-10-19 | Propuesta del sandbox cerrado Air4U (tablero HTML  | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/36) |
| `gideonblaauw-creator/cth-datalab` | 37 | 2026-10-19 | Earth Observatory concept-note deck | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/37) |
| `gideonblaauw-creator/cth-datalab` | 38 | 2026-10-19 | Quote unquoted commas in observatories.csv overlap | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/38) |
| `gideonblaauw-creator/cth-datalab` | 39 | 2026-10-19 | Plan the move of teclogi-financial-model to apps.c | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/39) |
| `gideonblaauw-creator/cth-datalab` | 40 | 2026-10-19 | Plan: move Mubon workshop off Vercel (no live chan | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/40) |
| `gideonblaauw-creator/cth-datalab` | 42 | 2026-10-19 | Air4U deck v2 check: fail on fit, print, cover, an | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/42) |
| `gideonblaauw-creator/cth-datalab` | 43 | 2026-10-20 | Earth Observatory deck: L1 Bruto, L2 Limpio, L3 Li | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/43) |
| `gideonblaauw-creator/cth-datalab` | 44 | 2026-10-20 | Add the CTH sandbox fee structure slide | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/44) |
| `gideonblaauw-creator/cth-datalab` | 45 | 2026-10-20 | Name Air4U deck layers L1 Bruto, L2 Limpio, and L3 | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/45) |
| `gideonblaauw-creator/cth-datalab` | 47 | 2026-10-20 | Assemble the fully updated Air4U sandbox proposal | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/47) |
| `gideonblaauw-creator/cth-datalab` | 48 | 2026-10-20 | Protocol check of the Air4U sandbox deck | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/48) |
| `gideonblaauw-creator/cth-datalab` | 49 | 2026-10-20 | Air4U Climate Data Sandbox v5 proposal | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/49) |
| `gideonblaauw-creator/cth-datalab` | 50 | 2026-10-21 | Research: is flows → sets → dashboards a peer patt | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/50) |
| `gideonblaauw-creator/cth-datalab` | 51 | 2026-10-21 | Four house-diagram directions for the Earth Observ | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/51) |
| `gideonblaauw-creator/cth-datalab` | 54 | 2026-10-26 | LinkedIn pain-point notes for GEB, EPM, Enel, ISA  | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/54) |
| `gideonblaauw-creator/cth-datalab` | 55 | 2026-10-29 | docs: pack demo cuatro sandboxes Datalab + chequeo | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/55) |
| `gideonblaauw-creator/cth-datalab` | 56 | 2026-10-29 | GEB vitrina borrador + tabla factores emisión UPME | [PR](https://github.com/gideonblaauw-creator/cth-datalab/pull/56) |
| `gideonblaauw-creator/cth-matters` | 1 | 2026-08-21 | Park CCB-Bucaramanga proposal inventory (Drive + A | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/1) |
| `gideonblaauw-creator/cth-matters` | 2 | 2026-08-21 | Rebuild Behold invoice from INV-7; number [PENDIEN | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/2) |
| `gideonblaauw-creator/cth-matters` | 4 | 2026-08-25 | GRP 2026 full proposal first draft for PASO review | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/4) |
| `gideonblaauw-creator/cth-matters` | 5 | 2026-08-29 | AIC homepage mock pointer (AS/COA · Corridor) | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/5) |
| `gideonblaauw-creator/cth-matters` | 9 | 2026-09-14 | Add Sustenttia client slide deck (Aug–Sep 2026) | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/9) |
| `gideonblaauw-creator/cth-matters` | 10 | 2026-09-14 | Sustenttia: HITL meeting pack for Juan/Javier (15  | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/10) |
| `gideonblaauw-creator/cth-matters` | 11 | 2026-09-16 | Data Town 30s still pack — official CleantechHUB l | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/11) |
| `gideonblaauw-creator/cth-matters` | 16 | 2026-09-25 | Mail Finder deep50: no-domain resolve + first craw | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/16) |
| `gideonblaauw-creator/cth-matters` | 18 | 2026-09-25 | Wave2 website backfill: 7 firm sites for blank Mon | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/18) |
| `gideonblaauw-creator/cth-matters` | 22 | 2026-09-25 | Mail Finder Wave2: Wayback CDX arm (20 EMPTY deep5 | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/22) |
| `gideonblaauw-creator/cth-matters` | 23 | 2026-09-25 | Mail Finder: Wave2 eval + public OSINT sources res | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/23) |
| `gideonblaauw-creator/cth-matters` | 24 | 2026-09-25 | Wave3 press_mailto: press/podcast arm (12 seats, 0 | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/24) |
| `gideonblaauw-creator/cth-matters` | 25 | 2026-09-25 | Wave3 impact_lp_pdf: 12-seat PDF search-seed pass  | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/25) |
| `gideonblaauw-creator/cth-matters` | 26 | 2026-09-25 | Mail Finder Wave3 Arm 4: directory-mercury (12 sea | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/26) |
| `gideonblaauw-creator/cth-matters` | 27 | 2026-09-25 | Wave3 regulatory_pdf arm: 12-seat search-seed (0 F | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/27) |
| `gideonblaauw-creator/cth-matters` | 28 | 2026-09-25 | Wave3 Arm5: hygiene-gated first-party crawl (12 se | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/28) |
| `gideonblaauw-creator/cth-matters` | 37 | 2026-09-25 | Resolve official firm websites for investor firms  | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/37) |
| `gideonblaauw-creator/cth-matters` | 159 | 2026-09-25 | Made in Santander: cluster energía directory extra | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/159) |
| `gideonblaauw-creator/cth-matters` | 160 | 2026-09-25 | CCB energía 3/9: RUES public matrícula/status asse | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/160) |
| `gideonblaauw-creator/cth-matters` | 161 | 2026-09-25 | CCB workshop A+B+C: Monday feed pilot60 pack (desk | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/161) |
| `gideonblaauw-creator/cth-matters` | 162 | 2026-09-28 | MF LI enrich-26 Arm B: press/speaker mailto (24 se | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/162) |
| `gideonblaauw-creator/cth-matters` | 165 | 2026-09-29 | Lane B: Teclogi 60s story video — script, storyboa | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/165) |
| `gideonblaauw-creator/cth-matters` | 166 | 2026-10-07 | BVC listed-company counts from primary sources | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/166) |
| `gideonblaauw-creator/cth-matters` | 167 | 2026-10-07 | 50 Colombian companies with 2024 or 2025 sustainab | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/167) |
| `gideonblaauw-creator/cth-matters` | 168 | 2026-10-07 | RNVE ESG filings for BVC local issuers | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/168) |
| `gideonblaauw-creator/cth-matters` | 169 | 2026-10-08 | Colombia sustainability reports 2024/2025: 50 veri | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/169) |
| `gideonblaauw-creator/cth-matters` | 170 | 2026-10-16 | Air4U L3 custody memo for Legal (vitrina v0.2 × sa | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/170) |
| `gideonblaauw-creator/cth-matters` | 171 | 2026-10-16 | Brief: The Ocean Cleanup in Colombia and Latin Ame | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/171) |
| `gideonblaauw-creator/cth-matters` | 172 | 2026-10-16 | Coffee brief: CTH angles for The Ocean Cleanup in  | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/172) |
| `gideonblaauw-creator/cth-matters` | 173 | 2026-10-16 | Add the live three-party schema for the Air4U sand | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/173) |
| `gideonblaauw-creator/cth-matters` | 174 | 2026-10-21 | Review Innovbo markup of Teclogi Otrosí No. 1 (20  | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/174) |
| `gideonblaauw-creator/cth-matters` | 175 | 2026-10-21 | Final T&C for CTH Sandbox Tier 1 Explore (October  | [PR](https://github.com/gideonblaauw-creator/cth-matters/pull/175) |
| `gideonblaauw-creator/cth-nexus` | 57 | 2026-10-21 | Stage LATAM policy dataset for ecosystem Policy ch | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/57) |
| `gideonblaauw-creator/cth-nexus` | 64 | 2026-10-21 | docs: Nexus ecosystem system map (internal review) | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/64) |
| `gideonblaauw-creator/cth-nexus` | 81 | 2026-10-21 | MOCK: Peru Water guided story (PE-2-agua) | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/81) |
| `gideonblaauw-creator/cth-nexus` | 83 | 2026-10-21 | Ecosystem: Nature Challenges label + challenge are | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/83) |
| `gideonblaauw-creator/cth-nexus` | 84 | 2026-10-21 | Mock: guided story directions E–H (river, wheel, j | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/84) |
| `gideonblaauw-creator/cth-nexus` | 85 | 2026-10-21 | Mock: Startup journey (Camino de la startup) — sto | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/85) |
| `gideonblaauw-creator/cth-nexus` | 86 | 2026-10-21 | docs(geo): Nexus location audit (read-only invento | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/86) |
| `gideonblaauw-creator/cth-nexus` | 87 | 2026-10-21 | fix(geo): HubMap hub verified addresses (batch hub | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/87) |
| `gideonblaauw-creator/cth-nexus` | 88 | 2026-10-21 | fix(geo): CLP26 people city fixes (mentors + jury  | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/88) |
| `gideonblaauw-creator/cth-nexus` | 89 | 2026-10-21 | fix(geo): eco-a ecosystem_actor pin verification ( | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/89) |
| `gideonblaauw-creator/cth-nexus` | 90 | 2026-10-21 | fix(geo): investor CRM HQ locations (batch investo | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/90) |
| `gideonblaauw-creator/cth-nexus` | 91 | 2026-10-21 | fix(geo): eco-b ecosystem actor location fixes (ba | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/91) |
| `gideonblaauw-creator/cth-nexus` | 92 | 2026-10-21 | feat(geo): startups-b location fixes (second half  | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/92) |
| `gideonblaauw-creator/cth-nexus` | 93 | 2026-10-21 | feat(geo): startups-a portfolio head-office fixes  | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/93) |
| `gideonblaauw-creator/cth-nexus` | 102 | 2026-10-22 | Plan: Datalab-Nexus moat and Colombia CSO demo | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/102) |
| `gideonblaauw-creator/cth-nexus` | 111 | 2026-10-22 | Move 2 (maker): Odoo partner import script + priva | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/111) |
| `gideonblaauw-creator/cth-nexus` | 122 | 2026-10-23 | docs(colombia): actor list v1 aligned to Peru ecos | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/122) |
| `gideonblaauw-creator/cth-nexus` | 124 | 2026-10-26 | Existing actor location corrections (review) | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/124) |
| `gideonblaauw-creator/cth-nexus` | 125 | 2026-10-29 | Add Nexus CO startup cities CSV (Wiki + Nexus sour | [PR](https://github.com/gideonblaauw-creator/cth-nexus/pull/125) |
| `gideonblaauw-creator/cth-plugin` | 48 | 2026-10-07 | APC Colombia deck · 7 oct 2026 (reunión de seguimi | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/48) |
| `gideonblaauw-creator/cth-plugin` | 49 | 2026-10-08 | Deck CEE Externado × CTH · 14 oct 2026 (draft, no  | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/49) |
| `gideonblaauw-creator/cth-plugin` | 53 | 2026-10-16 | Harness: LinkedIn HARD — no box-browser login (Gid | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/53) |
| `gideonblaauw-creator/cth-plugin` | 54 | 2026-10-17 | harness: report stopped Hands sessions to the Orch | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/54) |
| `gideonblaauw-creator/cth-plugin` | 55 | 2026-10-19 | harness: Infra ticket verifier, Health alerts, and | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/55) |
| `gideonblaauw-creator/cth-plugin` | 56 | 2026-10-19 | Health workbench: Claude folder audit and draft ch | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/56) |
| `gideonblaauw-creator/cth-plugin` | 57 | 2026-10-19 | REIN × EcoForest: six collaboration options for 19 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/57) |
| `gideonblaauw-creator/cth-plugin` | 58 | 2026-10-19 | EcoForest business model brief, 19 Oct 2026 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/58) |
| `gideonblaauw-creator/cth-plugin` | 59 | 2026-10-19 | Internal brief: Fátima Montiel, EcoForest, and DUA | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/59) |
| `gideonblaauw-creator/cth-plugin` | 60 | 2026-10-19 | harness: HTML decks have one owner, the Presentati | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/60) |
| `gideonblaauw-creator/cth-plugin` | 61 | 2026-10-19 | Draft: cth-html-deck skill (supersedes cth-html-de | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/61) |
| `gideonblaauw-creator/cth-plugin` | 62 | 2026-10-19 | Plan Gideon Daily Output tracker | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/62) |
| `gideonblaauw-creator/cth-plugin` | 63 | 2026-10-20 | Eco Home investor-matching brief, 20 Oct 2026 KLU  | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/63) |
| `gideonblaauw-creator/cth-plugin` | 64 | 2026-10-20 | ACity physical and programme assets for a REIN Gha | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/64) |
| `gideonblaauw-creator/cth-plugin` | 65 | 2026-10-20 | Internal REIN Ghana one-pager for Laurence before  | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/65) |
| `gideonblaauw-creator/cth-plugin` | 67 | 2026-10-20 | harness: GitHub-before-live HARD (Gideon 20 Oct 20 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/67) |
| `gideonblaauw-creator/cth-plugin` | 68 | 2026-10-21 | REIN Hubs funding call sheet for Aris Woodyear, 21 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/68) |
| `gideonblaauw-creator/cth-plugin` | 69 | 2026-10-21 | Log Monday API block on a read-only view for Aris | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/69) |
| `gideonblaauw-creator/cth-plugin` | 70 | 2026-10-22 | REIN Hubs comms package v1 (draft, HITL) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/70) |
| `gideonblaauw-creator/cth-plugin` | 71 | 2026-10-21 | Spanish one-pagers for Nexus and Datalab | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/71) |
| `gideonblaauw-creator/cth-plugin` | 72 | 2026-10-22 | Add Colombia CSO GTM plan for Datalab gap analysis | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/72) |
| `gideonblaauw-creator/cth-plugin` | 73 | 2026-10-22 | Add FIBRA wireframe, proposal, and deploy decks | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/73) |
| `gideonblaauw-creator/cth-plugin` | 75 | 2026-10-22 | REIN Hubs: NCUK data room plan (research only, 29  | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/75) |
| `gideonblaauw-creator/cth-plugin` | 76 | 2026-10-22 | feat(ncuk-dataroom): Docmost deploy pack + Docusau | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/76) |
| `gideonblaauw-creator/cth-plugin` | 77 | 2026-10-22 | infra: rsnapshot snapshot_root fix (live on VPS 22 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/77) |
| `gideonblaauw-creator/cth-plugin` | 78 | 2026-10-22 | docs(gtm): CSO gap snapshot intro templates (Linke | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/78) |
| `gideonblaauw-creator/cth-plugin` | 79 | 2026-10-22 | Add Celsia gap snapshot teaser (draft, noindex) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/79) |
| `gideonblaauw-creator/cth-plugin` | 81 | 2026-10-22 | NCUK data room: REIN Hubs sidebar mockup (static H | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/81) |
| `gideonblaauw-creator/cth-plugin` | 82 | 2026-10-23 | oauth2-proxy shared Google login (pilot: origo-sta | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/82) |
| `gideonblaauw-creator/cth-plugin` | 86 | 2026-10-23 | CC roster one-pagers: Blaauw research and client P | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/86) |
| `gideonblaauw-creator/cth-plugin` | 91 | 2026-10-28 | Draft: CTH × Nova Hub deck (Escuela Ing., Oct 2026 | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/91) |
| `gideonblaauw-creator/cth-plugin` | 92 | 2026-10-29 | AFE foundations deck mock-up (decks/afe-foundation | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/92) |
| `gideonblaauw-creator/cth-plugin` | 93 | 2026-10-29 | Rebuild Javeriana Nov–Dec 2026 deck (12 slides, ES | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/93) |
| `gideonblaauw-creator/cth-plugin` | 95 | 2026-10-30 | Add Atenea BankPro 1200 social card | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/95) |
| `gideonblaauw-creator/cth-plugin` | 115 | 2026-11-04 | Nexus CO₂ research — wave 1 (portfolio startups 1– | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/115) |
| `gideonblaauw-creator/cth-plugin` | 116 | 2026-11-04 | Nexus CO₂ research — wave 2 (startups 21–40) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/116) |
| `gideonblaauw-creator/cth-plugin` | 117 | 2026-11-04 | Nexus CO₂ research — wave 3 (startups 41–60) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/117) |
| `gideonblaauw-creator/cth-plugin` | 118 | 2026-11-04 | Nexus CO₂ research — wave 4 (startups 61–80) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/118) |
| `gideonblaauw-creator/cth-plugin` | 119 | 2026-11-04 | Nexus CO₂ research — wave 5 (startups 81–100) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/119) |
| `gideonblaauw-creator/cth-plugin` | 120 | 2026-11-04 | Nexus CO₂ research — wave 6 (startups 101–120) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/120) |
| `gideonblaauw-creator/cth-plugin` | 121 | 2026-11-04 | Nexus CO₂ research — wave 7 (final webOnly segment | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/121) |
| `gideonblaauw-creator/cth-plugin` | 131 | 2026-11-04 | Draft: Spanish LinkedIn posts — Data Lab soft laun | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/131) |
| `gideonblaauw-creator/cth-plugin` | 134 | 2026-11-04 | Datalab brand book (Nov 2026) — draft | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/134) |
| `gideonblaauw-creator/cth-plugin` | 135 | 2026-11-04 | Datathon / Earth Observatory social assets + expan | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/135) |
| `gideonblaauw-creator/cth-plugin` | 136 | 2026-11-04 | Earth Observatory logo concepts (internal review) | [PR](https://github.com/gideonblaauw-creator/cth-plugin/pull/136) |
| `gideonblaauw-creator/mubon-workshop` | 7 | 2026-10-17 | Move the Mubon workshop onto self-hosted Appwrite | [PR](https://github.com/gideonblaauw-creator/mubon-workshop/pull/7) |
| `gideonblaauw-creator/runupholdings-matters` | 4 | 2026-10-18 | AIC LinkedIn drafts: DeveloperWeek 2027 + AI DevWo | [PR](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/4) |
| `gideonblaauw-creator/runupholdings-matters` | 5 | 2026-10-18 | AIC LinkedIn drafts: The AI Frontier (Jan 2027) | [PR](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/5) |
| `gideonblaauw-creator/runupholdings-matters` | 6 | 2026-10-18 | AIC LinkedIn drafts for NVIDIA GTC 2027 | [PR](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/6) |
| `gideonblaauw-creator/sustenttia-v2` | 4 | 2026-08-19 | feat: access / security / Word-first hold (PR #3) | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/4) |
| `gideonblaauw-creator/sustenttia-v2` | 7 | 2026-08-19 | test: PR #3 client-flow suite (no UI, no scoring c | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/7) |
| `gideonblaauw-creator/sustenttia-v2` | 8 | 2026-08-19 | docs: pack visual del flujo cliente (Fillout + HTM | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/8) |
| `gideonblaauw-creator/sustenttia-v2` | 13 | 2026-08-21 | Document live Caddy product block; ensure-only mer | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/13) |
| `gideonblaauw-creator/sustenttia-v2` | 22 | 2026-08-26 | feat: Wompi keys sidebar on VPS admin panel | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/22) |
| `gideonblaauw-creator/sustenttia-v2` | 28 | 2026-08-26 | GoDaddy plan buttons → app checkout (JS fix + mark | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/28) |
| `gideonblaauw-creator/sustenttia-v2` | 34 | 2026-09-01 | docs: Juan case library ingest readiness audit | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/34) |
| `gideonblaauw-creator/sustenttia-v2` | 42 | 2026-09-02 | fix: reset VPS checkout when deploy diverges from  | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/42) |
| `gideonblaauw-creator/sustenttia-v2` | 44 | 2026-09-02 | Round 4 session-bench: Word + PDF publish for dash | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/44) |
| `gideonblaauw-creator/sustenttia-v2` | 54 | 2026-09-03 | R7–R12 comparative study: table, 120 samples, rank | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/54) |
| `gideonblaauw-creator/sustenttia-v2` | 57 | 2026-09-04 | fix: clean untracked VPS files before deploy sync | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/57) |
| `gideonblaauw-creator/sustenttia-v2` | 62 | 2026-09-09 | fix(benchmark): delete grey sector position track  | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/62) |
| `gideonblaauw-creator/sustenttia-v2` | 63 | 2026-09-09 | Client review bench 2026-09-09: findings token fix | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/63) |
| `gideonblaauw-creator/sustenttia-v2` | 64 | 2026-09-10 | Client feedback traceability Excel (Sep 2026 revie | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/64) |
| `gideonblaauw-creator/sustenttia-v2` | 70 | 2026-09-15 | feat(desk): grok-4.6 depth-bench reports (esquelet | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/70) |
| `gideonblaauw-creator/sustenttia-v2` | 88 | 2026-09-23 | Ticket 3C: Live hybrid 4-co bench + public Vercel  | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/88) |
| `gideonblaauw-creator/sustenttia-v2` | 138 | 2026-10-15 | docs: sesión de entrega HTML (15 oct 2026) para fu | [PR](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/138) |
| `gideonblaauw-creator/teclogi-monday` | 1 | 2026-09-25 | Research: freight WC similar deals & investors (20 | [PR](https://github.com/gideonblaauw-creator/teclogi-monday/pull/1) |
| `gideonblaauw-creator/teclogi-monday` | 2 | 2026-09-25 | Research: LatAm WC / embedded lending similar deal | [PR](https://github.com/gideonblaauw-creator/teclogi-monday/pull/2) |
| `gideonblaauw-creator/teclogi-monday` | 3 | 2026-09-25 | Global freight finance comps: 14 NEW deals + inves | [PR](https://github.com/gideonblaauw-creator/teclogi-monday/pull/3) |
| `gideonblaauw-creator/teclogi-monday` | 4 | 2026-09-25 | HITL workbook: similar deals + NEW investors for G | [PR](https://github.com/gideonblaauw-creator/teclogi-monday/pull/4) |

## Fold-or-review bucket (October 2026 and older)

### `gideonblaauw-creator/babo-wa` (1 PRs)

- #1 (2026-10-30, draft=False) — still needed — non-draft; review for relevance — [Add POST /send-document for outbox file delivery](https://github.com/gideonblaauw-creator/babo-wa/pull/1)

### `gideonblaauw-creator/cth-datalab` (27 PRs)

- #7 (2026-10-13, draft=True) — close candidate (stale draft) — [Draft: CLP Colombia gate scorecard (HITL, do not deploy)](https://github.com/gideonblaauw-creator/cth-datalab/pull/7)
- #26 (2026-10-16, draft=True) — close candidate (stale draft) — [Closed Air4U living-lab sandbox (synthetic data only)](https://github.com/gideonblaauw-creator/cth-datalab/pull/26)
- #27 (2026-10-17, draft=True) — close candidate (stale draft) — [Stage Datalab on self-hosted Appwrite without switching the live host](https://github.com/gideonblaauw-creator/cth-datalab/pull/27)
- #28 (2026-10-18, draft=True) — close candidate (stale draft) — [Add Air4U closed sandbox architecture diagram (v2) and interactive HTM](https://github.com/gideonblaauw-creator/cth-datalab/pull/28)
- #29 (2026-10-18, draft=True) — close candidate (stale draft) — [Add an English-only datathon curriculum PDF](https://github.com/gideonblaauw-creator/cth-datalab/pull/29)
- #30 (2026-10-18, draft=True) — close candidate (stale draft) — [docs(air4u): control-flow proposal and stage decomposition (draft)](https://github.com/gideonblaauw-creator/cth-datalab/pull/30)
- #31 (2026-10-18, draft=True) — close candidate (stale draft) — [docs: remove client name from Datathon lesson](https://github.com/gideonblaauw-creator/cth-datalab/pull/31)
- #32 (2026-10-18, draft=True) — close candidate (stale draft) — [Add Air4U closed sandbox interactive wire](https://github.com/gideonblaauw-creator/cth-datalab/pull/32)
- #33 (2026-10-18, draft=True) — close candidate (stale draft) — [fix: remove client name (for PR #29)](https://github.com/gideonblaauw-creator/cth-datalab/pull/33)
- #34 (2026-10-18, draft=True) — close candidate (stale draft) — [Draft concept note v2: Earth Observatory on Geels’ MLP](https://github.com/gideonblaauw-creator/cth-datalab/pull/34)
- #36 (2026-10-19, draft=True) — close candidate (stale draft) — [Propuesta del sandbox cerrado Air4U (tablero HTML v2)](https://github.com/gideonblaauw-creator/cth-datalab/pull/36)
- #37 (2026-10-19, draft=True) — close candidate (stale draft) — [Earth Observatory concept-note deck](https://github.com/gideonblaauw-creator/cth-datalab/pull/37)
- #38 (2026-10-19, draft=True) — close candidate (stale draft) — [Quote unquoted commas in observatories.csv overlap_with_datalab](https://github.com/gideonblaauw-creator/cth-datalab/pull/38)
- #39 (2026-10-19, draft=True) — close candidate (stale draft) — [Plan the move of teclogi-financial-model to apps.cleantechhub.net](https://github.com/gideonblaauw-creator/cth-datalab/pull/39)
- #40 (2026-10-19, draft=True) — close candidate (stale draft) — [Plan: move Mubon workshop off Vercel (no live changes)](https://github.com/gideonblaauw-creator/cth-datalab/pull/40)
- #42 (2026-10-19, draft=True) — close candidate (stale draft) — [Air4U deck v2 check: fail on fit, print, cover, and boards](https://github.com/gideonblaauw-creator/cth-datalab/pull/42)
- #43 (2026-10-20, draft=True) — close candidate (stale draft) — [Earth Observatory deck: L1 Bruto, L2 Limpio, L3 Listo](https://github.com/gideonblaauw-creator/cth-datalab/pull/43)
- #44 (2026-10-20, draft=True) — close candidate (stale draft) — [Add the CTH sandbox fee structure slide](https://github.com/gideonblaauw-creator/cth-datalab/pull/44)
- #45 (2026-10-20, draft=True) — close candidate (stale draft) — [Name Air4U deck layers L1 Bruto, L2 Limpio, and L3 Listo](https://github.com/gideonblaauw-creator/cth-datalab/pull/45)
- #47 (2026-10-20, draft=True) — close candidate (stale draft) — [Assemble the fully updated Air4U sandbox proposal](https://github.com/gideonblaauw-creator/cth-datalab/pull/47)
- #48 (2026-10-20, draft=True) — close candidate (stale draft) — [Protocol check of the Air4U sandbox deck](https://github.com/gideonblaauw-creator/cth-datalab/pull/48)
- #49 (2026-10-20, draft=True) — close candidate (stale draft) — [Air4U Climate Data Sandbox v5 proposal](https://github.com/gideonblaauw-creator/cth-datalab/pull/49)
- #50 (2026-10-21, draft=True) — close candidate (stale draft) — [Research: is flows → sets → dashboards a peer pattern?](https://github.com/gideonblaauw-creator/cth-datalab/pull/50)
- #51 (2026-10-21, draft=True) — close candidate (stale draft) — [Four house-diagram directions for the Earth Observatory concept note](https://github.com/gideonblaauw-creator/cth-datalab/pull/51)
- #54 (2026-10-26, draft=True) — close candidate (stale draft) — [LinkedIn pain-point notes for GEB, EPM, Enel, ISA and Vanti](https://github.com/gideonblaauw-creator/cth-datalab/pull/54)
- #55 (2026-10-29, draft=True) — close candidate (stale draft) — [docs: pack demo cuatro sandboxes Datalab + chequeo ISA (2026-10-29)](https://github.com/gideonblaauw-creator/cth-datalab/pull/55)
- #56 (2026-10-29, draft=True) — close candidate (stale draft) — [GEB vitrina borrador + tabla factores emisión UPME/XM (SQLite)](https://github.com/gideonblaauw-creator/cth-datalab/pull/56)

### `gideonblaauw-creator/cth-matters` (33 PRs)

- #1 (2026-08-21, draft=True) — close candidate (stale draft) — [Park CCB-Bucaramanga proposal inventory (Drive + Archive SoT)](https://github.com/gideonblaauw-creator/cth-matters/pull/1)
- #2 (2026-08-21, draft=True) — close candidate (stale draft) — [Rebuild Behold invoice from INV-7; number [PENDIENTE]](https://github.com/gideonblaauw-creator/cth-matters/pull/2)
- #3 (2026-08-22, draft=False) — still needed — non-draft; review for relevance — [AIC W1 Pack Copy · Voice Agents in Fintech](https://github.com/gideonblaauw-creator/cth-matters/pull/3)
- #4 (2026-08-25, draft=True) — close candidate (stale draft) — [GRP 2026 full proposal first draft for PASO review](https://github.com/gideonblaauw-creator/cth-matters/pull/4)
- #5 (2026-08-29, draft=True) — close candidate (stale draft) — [AIC homepage mock pointer (AS/COA · Corridor)](https://github.com/gideonblaauw-creator/cth-matters/pull/5)
- #9 (2026-09-14, draft=True) — close candidate (stale draft) — [Add Sustenttia client slide deck (Aug–Sep 2026)](https://github.com/gideonblaauw-creator/cth-matters/pull/9)
- #10 (2026-09-14, draft=True) — close candidate (stale draft) — [Sustenttia: HITL meeting pack for Juan/Javier (15 Sep 2026)](https://github.com/gideonblaauw-creator/cth-matters/pull/10)
- #11 (2026-09-16, draft=True) — close candidate (stale draft) — [Data Town 30s still pack — official CleantechHUB lockup](https://github.com/gideonblaauw-creator/cth-matters/pull/11)
- #16 (2026-09-25, draft=True) — close candidate (stale draft) — [Mail Finder deep50: no-domain resolve + first crawl (2 FOUND)](https://github.com/gideonblaauw-creator/cth-matters/pull/16)
- #18 (2026-09-25, draft=True) — close candidate (stale draft) — [Wave2 website backfill: 7 firm sites for blank Monday Website seats](https://github.com/gideonblaauw-creator/cth-matters/pull/18)
- #22 (2026-09-25, draft=True) — close candidate (stale draft) — [Mail Finder Wave2: Wayback CDX arm (20 EMPTY deep50 seats)](https://github.com/gideonblaauw-creator/cth-matters/pull/22)
- #23 (2026-09-25, draft=True) — close candidate (stale draft) — [Mail Finder: Wave2 eval + public OSINT sources research (2026-09-24)](https://github.com/gideonblaauw-creator/cth-matters/pull/23)
- #24 (2026-09-25, draft=True) — close candidate (stale draft) — [Wave3 press_mailto: press/podcast arm (12 seats, 0 FOUND)](https://github.com/gideonblaauw-creator/cth-matters/pull/24)
- #25 (2026-09-25, draft=True) — close candidate (stale draft) — [Wave3 impact_lp_pdf: 12-seat PDF search-seed pass (0 FOUND)](https://github.com/gideonblaauw-creator/cth-matters/pull/25)
- #26 (2026-09-25, draft=True) — close candidate (stale draft) — [Mail Finder Wave3 Arm 4: directory-mercury (12 seats)](https://github.com/gideonblaauw-creator/cth-matters/pull/26)
- #27 (2026-09-25, draft=True) — close candidate (stale draft) — [Wave3 regulatory_pdf arm: 12-seat search-seed (0 FOUND)](https://github.com/gideonblaauw-creator/cth-matters/pull/27)
- #28 (2026-09-25, draft=True) — close candidate (stale draft) — [Wave3 Arm5: hygiene-gated first-party crawl (12 seats)](https://github.com/gideonblaauw-creator/cth-matters/pull/28)
- #37 (2026-09-25, draft=True) — close candidate (stale draft) — [Resolve official firm websites for investor firms (hitl57)](https://github.com/gideonblaauw-creator/cth-matters/pull/37)
- #159 (2026-09-25, draft=True) — close candidate (stale draft) — [Made in Santander: cluster energía directory extract (2026-09-25)](https://github.com/gideonblaauw-creator/cth-matters/pull/159)
- #160 (2026-09-25, draft=True) — close candidate (stale draft) — [CCB energía 3/9: RUES public matrícula/status assessment](https://github.com/gideonblaauw-creator/cth-matters/pull/160)
- #161 (2026-09-25, draft=True) — close candidate (stale draft) — [CCB workshop A+B+C: Monday feed pilot60 pack (desk mirror)](https://github.com/gideonblaauw-creator/cth-matters/pull/161)
- #162 (2026-09-28, draft=True) — close candidate (stale draft) — [MF LI enrich-26 Arm B: press/speaker mailto (24 seats)](https://github.com/gideonblaauw-creator/cth-matters/pull/162)
- #165 (2026-09-29, draft=True) — close candidate (stale draft) — [Lane B: Teclogi 60s story video — script, storyboard, shot list (HITL)](https://github.com/gideonblaauw-creator/cth-matters/pull/165)
- #166 (2026-10-07, draft=True) — close candidate (stale draft) — [BVC listed-company counts from primary sources](https://github.com/gideonblaauw-creator/cth-matters/pull/166)
- #167 (2026-10-07, draft=True) — close candidate (stale draft) — [50 Colombian companies with 2024 or 2025 sustainability reports](https://github.com/gideonblaauw-creator/cth-matters/pull/167)
- #168 (2026-10-07, draft=True) — close candidate (stale draft) — [RNVE ESG filings for BVC local issuers](https://github.com/gideonblaauw-creator/cth-matters/pull/168)
- #169 (2026-10-08, draft=True) — close candidate (stale draft) — [Colombia sustainability reports 2024/2025: 50 verified, quality pass o](https://github.com/gideonblaauw-creator/cth-matters/pull/169)
- #170 (2026-10-16, draft=True) — close candidate (stale draft) — [Air4U L3 custody memo for Legal (vitrina v0.2 × sandbox PR #26)](https://github.com/gideonblaauw-creator/cth-matters/pull/170)
- #171 (2026-10-16, draft=True) — close candidate (stale draft) — [Brief: The Ocean Cleanup in Colombia and Latin America](https://github.com/gideonblaauw-creator/cth-matters/pull/171)
- #172 (2026-10-16, draft=True) — close candidate (stale draft) — [Coffee brief: CTH angles for The Ocean Cleanup in Colombia](https://github.com/gideonblaauw-creator/cth-matters/pull/172)
- #173 (2026-10-16, draft=True) — close candidate (stale draft) — [Add the live three-party schema for the Air4U sandbox](https://github.com/gideonblaauw-creator/cth-matters/pull/173)
- #174 (2026-10-20, draft=True) — close candidate (stale draft) — [Review Innovbo markup of Teclogi Otrosí No. 1 (20 Oct 2026)](https://github.com/gideonblaauw-creator/cth-matters/pull/174)
- #175 (2026-10-21, draft=True) — close candidate (stale draft) — [Final T&C for CTH Sandbox Tier 1 Explore (October 2026)](https://github.com/gideonblaauw-creator/cth-matters/pull/175)

### `gideonblaauw-creator/cth-nexus` (25 PRs)

- #47 (2026-10-14, draft=False) — still needed — large change; review before fold — [CLP26 draft one-pagers: AgriVoltaic Dragón fruit, DrainAlert, Nutri Fr](https://github.com/gideonblaauw-creator/cth-nexus/pull/47)
- #57 (2026-10-20, draft=True) — close candidate (stale draft) — [Stage LATAM policy dataset for ecosystem Policy chapter (D5)](https://github.com/gideonblaauw-creator/cth-nexus/pull/57)
- #58 (2026-10-20, draft=False) — still needed — non-draft; review for relevance — [Ecosystem: Peru enrichment from Jennifer's Mapa de Actores (381 actors](https://github.com/gideonblaauw-creator/cth-nexus/pull/58)
- #59 (2026-10-20, draft=False) — still needed — non-draft; review for relevance — [Portfolio left-sidebar filters + Leaflet maps (already live 20 Oct)](https://github.com/gideonblaauw-creator/cth-nexus/pull/59)
- #60 (2026-10-20, draft=False) — still needed — non-draft; review for relevance — [Ecosystem tab public: remove lock, strip internal fields (already live](https://github.com/gideonblaauw-creator/cth-nexus/pull/60)
- #64 (2026-10-21, draft=True) — close candidate (stale draft) — [docs: Nexus ecosystem system map (internal review)](https://github.com/gideonblaauw-creator/cth-nexus/pull/64)
- #80 (2026-10-21, draft=False) — still needed — non-draft; review for relevance — [Ecosystem actor cards: descriptions + vetted relations](https://github.com/gideonblaauw-creator/cth-nexus/pull/80)
- #81 (2026-10-21, draft=True) — close candidate (stale draft) — [MOCK: Peru Water guided story (PE-2-agua)](https://github.com/gideonblaauw-creator/cth-nexus/pull/81)
- #83 (2026-10-21, draft=True) — close candidate (stale draft) — [Ecosystem: Nature Challenges label + challenge area selector](https://github.com/gideonblaauw-creator/cth-nexus/pull/83)
- #84 (2026-10-21, draft=True) — close candidate (stale draft) — [Mock: guided story directions E–H (river, wheel, journey, storyboard)](https://github.com/gideonblaauw-creator/cth-nexus/pull/84)
- #85 (2026-10-21, draft=True) — close candidate (stale draft) — [Mock: Startup journey (Camino de la startup) — story-directions G2](https://github.com/gideonblaauw-creator/cth-nexus/pull/85)
- #86 (2026-10-21, draft=True) — close candidate (stale draft) — [docs(geo): Nexus location audit (read-only inventory)](https://github.com/gideonblaauw-creator/cth-nexus/pull/86)
- #87 (2026-10-21, draft=True) — close candidate (stale draft) — [fix(geo): HubMap hub verified addresses (batch hubs)](https://github.com/gideonblaauw-creator/cth-nexus/pull/87)
- #88 (2026-10-21, draft=True) — close candidate (stale draft) — [fix(geo): CLP26 people city fixes (mentors + jury batch)](https://github.com/gideonblaauw-creator/cth-nexus/pull/88)
- #89 (2026-10-21, draft=True) — close candidate (stale draft) — [fix(geo): eco-a ecosystem_actor pin verification (batch 1/2)](https://github.com/gideonblaauw-creator/cth-nexus/pull/89)
- #90 (2026-10-21, draft=True) — close candidate (stale draft) — [fix(geo): investor CRM HQ locations (batch investors)](https://github.com/gideonblaauw-creator/cth-nexus/pull/90)
- #91 (2026-10-21, draft=True) — close candidate (stale draft) — [fix(geo): eco-b ecosystem actor location fixes (batch 2/2)](https://github.com/gideonblaauw-creator/cth-nexus/pull/91)
- #92 (2026-10-21, draft=True) — close candidate (stale draft) — [feat(geo): startups-b location fixes (second half + Epic/IMD ideas)](https://github.com/gideonblaauw-creator/cth-nexus/pull/92)
- #93 (2026-10-21, draft=True) — close candidate (stale draft) — [feat(geo): startups-a portfolio head-office fixes (batch A, first half](https://github.com/gideonblaauw-creator/cth-nexus/pull/93)
- #102 (2026-10-22, draft=True) — close candidate (stale draft) — [Plan: Datalab-Nexus moat and Colombia CSO demo](https://github.com/gideonblaauw-creator/cth-nexus/pull/102)
- #111 (2026-10-22, draft=True) — close candidate (stale draft) — [Move 2 (maker): Odoo partner import script + privacy test (dry run blo](https://github.com/gideonblaauw-creator/cth-nexus/pull/111)
- #121 (2026-10-22, draft=False) — still needed — non-draft; review for relevance — [Move 3B: short case files (Air4U, YakuSmart)](https://github.com/gideonblaauw-creator/cth-nexus/pull/121)
- #122 (2026-10-23, draft=True) — close candidate (stale draft) — [docs(colombia): actor list v1 aligned to Peru ecosystem categories](https://github.com/gideonblaauw-creator/cth-nexus/pull/122)
- #124 (2026-10-26, draft=True) — close candidate (stale draft) — [Existing actor location corrections (review)](https://github.com/gideonblaauw-creator/cth-nexus/pull/124)
- #125 (2026-10-29, draft=True) — close candidate (stale draft) — [Add Nexus CO startup cities CSV (Wiki + Nexus sources)](https://github.com/gideonblaauw-creator/cth-nexus/pull/125)

### `gideonblaauw-creator/cth-plugin` (41 PRs)

- #48 (2026-10-06, draft=True) — close candidate (stale draft) — [APC Colombia deck · 7 oct 2026 (reunión de seguimiento)](https://github.com/gideonblaauw-creator/cth-plugin/pull/48)
- #49 (2026-10-08, draft=True) — close candidate (stale draft) — [Deck CEE Externado × CTH · 14 oct 2026 (draft, no merge)](https://github.com/gideonblaauw-creator/cth-plugin/pull/49)
- #51 (2026-10-13, draft=False) — still needed — non-draft; review for relevance — [Harness: shared-account browser jobs run serially + mandatory blocker ](https://github.com/gideonblaauw-creator/cth-plugin/pull/51)
- #52 (2026-10-13, draft=False) — still needed — non-draft; review for relevance — [harness: push-to-Hands, box browser limit, channel queues, bc-id repor](https://github.com/gideonblaauw-creator/cth-plugin/pull/52)
- #53 (2026-10-16, draft=True) — close candidate (stale draft) — [Harness: LinkedIn HARD — no box-browser login (Gideon 16 Oct 2026)](https://github.com/gideonblaauw-creator/cth-plugin/pull/53)
- #54 (2026-10-17, draft=True) — close candidate (stale draft) — [harness: report stopped Hands sessions to the Orchestrator (Gideon 16 ](https://github.com/gideonblaauw-creator/cth-plugin/pull/54)
- #55 (2026-10-19, draft=True) — close candidate (stale draft) — [harness: Infra ticket verifier, Health alerts, and VPS backup (ASD-STE](https://github.com/gideonblaauw-creator/cth-plugin/pull/55)
- #56 (2026-10-19, draft=True) — close candidate (stale draft) — [Health workbench: Claude folder audit and draft charter](https://github.com/gideonblaauw-creator/cth-plugin/pull/56)
- #57 (2026-10-19, draft=True) — close candidate (stale draft) — [REIN × EcoForest: six collaboration options for 19 Oct](https://github.com/gideonblaauw-creator/cth-plugin/pull/57)
- #58 (2026-10-19, draft=True) — close candidate (stale draft) — [EcoForest business model brief, 19 Oct 2026](https://github.com/gideonblaauw-creator/cth-plugin/pull/58)
- #59 (2026-10-19, draft=True) — close candidate (stale draft) — [Internal brief: Fátima Montiel, EcoForest, and DUA](https://github.com/gideonblaauw-creator/cth-plugin/pull/59)
- #60 (2026-10-19, draft=True) — close candidate (stale draft) — [harness: HTML decks have one owner, the Presentations desk (Gideon 19 ](https://github.com/gideonblaauw-creator/cth-plugin/pull/60)
- #61 (2026-10-19, draft=True) — close candidate (stale draft) — [Draft: cth-html-deck skill (supersedes cth-html-deck-visual) + aic-bra](https://github.com/gideonblaauw-creator/cth-plugin/pull/61)
- #62 (2026-10-19, draft=True) — close candidate (stale draft) — [Plan Gideon Daily Output tracker](https://github.com/gideonblaauw-creator/cth-plugin/pull/62)
- #63 (2026-10-20, draft=True) — close candidate (stale draft) — [Eco Home investor-matching brief, 20 Oct 2026 KLU call](https://github.com/gideonblaauw-creator/cth-plugin/pull/63)
- #64 (2026-10-20, draft=True) — close candidate (stale draft) — [ACity physical and programme assets for a REIN Ghana Hub](https://github.com/gideonblaauw-creator/cth-plugin/pull/64)
- #65 (2026-10-20, draft=True) — close candidate (stale draft) — [Internal REIN Ghana one-pager for Laurence before Pav](https://github.com/gideonblaauw-creator/cth-plugin/pull/65)
- #67 (2026-10-20, draft=True) — close candidate (stale draft) — [harness: GitHub-before-live HARD (Gideon 20 Oct 2026)](https://github.com/gideonblaauw-creator/cth-plugin/pull/67)
- #68 (2026-10-21, draft=True) — close candidate (stale draft) — [REIN Hubs funding call sheet for Aris Woodyear, 21 Oct 2026](https://github.com/gideonblaauw-creator/cth-plugin/pull/68)
- #69 (2026-10-21, draft=True) — close candidate (stale draft) — [Log Monday API block on a read-only view for Aris](https://github.com/gideonblaauw-creator/cth-plugin/pull/69)
- #70 (2026-10-21, draft=True) — close candidate (stale draft) — [REIN Hubs comms package v1 (draft, HITL)](https://github.com/gideonblaauw-creator/cth-plugin/pull/70)
- #71 (2026-10-21, draft=True) — close candidate (stale draft) — [Spanish one-pagers for Nexus and Datalab](https://github.com/gideonblaauw-creator/cth-plugin/pull/71)
- #72 (2026-10-22, draft=True) — close candidate (stale draft) — [Add Colombia CSO GTM plan for Datalab gap analysis](https://github.com/gideonblaauw-creator/cth-plugin/pull/72)
- #73 (2026-10-22, draft=True) — close candidate (stale draft) — [Add FIBRA wireframe, proposal, and deploy decks](https://github.com/gideonblaauw-creator/cth-plugin/pull/73)
- #75 (2026-10-22, draft=True) — close candidate (stale draft) — [REIN Hubs: NCUK data room plan (research only, 29 Oct deadline)](https://github.com/gideonblaauw-creator/cth-plugin/pull/75)
- #76 (2026-10-22, draft=True) — close candidate (stale draft) — [feat(ncuk-dataroom): Docmost deploy pack + Docusaurus fallback for /nc](https://github.com/gideonblaauw-creator/cth-plugin/pull/76)
- #77 (2026-10-22, draft=True) — close candidate (stale draft) — [infra: rsnapshot snapshot_root fix (live on VPS 22 Oct)](https://github.com/gideonblaauw-creator/cth-plugin/pull/77)
- #78 (2026-10-22, draft=True) — close candidate (stale draft) — [docs(gtm): CSO gap snapshot intro templates (LinkedIn + email)](https://github.com/gideonblaauw-creator/cth-plugin/pull/78)
- #79 (2026-10-22, draft=True) — close candidate (stale draft) — [Add Celsia gap snapshot teaser (draft, noindex)](https://github.com/gideonblaauw-creator/cth-plugin/pull/79)
- #81 (2026-10-22, draft=True) — close candidate (stale draft) — [NCUK data room: REIN Hubs sidebar mockup (static HTML + PNG)](https://github.com/gideonblaauw-creator/cth-plugin/pull/81)
- #82 (2026-10-22, draft=True) — close candidate (stale draft) — [oauth2-proxy shared Google login (pilot: origo-staging)](https://github.com/gideonblaauw-creator/cth-plugin/pull/82)
- #85 (2026-10-23, draft=False) — still needed — non-draft; review for relevance — [NCUK data room: 04 REIN nine-chapter structure mockup](https://github.com/gideonblaauw-creator/cth-plugin/pull/85)
- #86 (2026-10-23, draft=True) — close candidate (stale draft) — [CC roster one-pagers: Blaauw research and client PDFs](https://github.com/gideonblaauw-creator/cth-plugin/pull/86)
- #88 (2026-10-26, draft=False) — still needed — non-draft; review for relevance — [EU-ProVerde: 3 LinkedIn posts (CTH) + kit visuals](https://github.com/gideonblaauw-creator/cth-plugin/pull/88)
- #89 (2026-10-27, draft=False) — still needed — non-draft; review for relevance — [Event pack: Epic Angels × APC-Colombia mujeres climatech (Bogotá, Nov ](https://github.com/gideonblaauw-creator/cth-plugin/pull/89)
- #90 (2026-10-27, draft=False) — still needed — non-draft; review for relevance — [Deck: Javeriana Bogotá × CTH — noviembre 2026 (HTML + PDF)](https://github.com/gideonblaauw-creator/cth-plugin/pull/90)
- #91 (2026-10-28, draft=True) — close candidate (stale draft) — [Draft: CTH × Nova Hub deck (Escuela Ing., Oct 2026)](https://github.com/gideonblaauw-creator/cth-plugin/pull/91)
- #92 (2026-10-28, draft=True) — close candidate (stale draft) — [AFE foundations deck mock-up (decks/afe-foundations-2026-10)](https://github.com/gideonblaauw-creator/cth-plugin/pull/92)
- #93 (2026-10-29, draft=True) — close candidate (stale draft) — [Rebuild Javeriana Nov–Dec 2026 deck (12 slides, ES/EN)](https://github.com/gideonblaauw-creator/cth-plugin/pull/93)
- #95 (2026-10-30, draft=True) — close candidate (stale draft) — [Add Atenea BankPro 1200 social card](https://github.com/gideonblaauw-creator/cth-plugin/pull/95)
- #97 (2026-10-30, draft=False) — still needed — large change; review before fold — [EO Externado v7: Dynamic Intelligence Hub + Colombia startup map](https://github.com/gideonblaauw-creator/cth-plugin/pull/97)

### `gideonblaauw-creator/gideon-tracker` (1 PRs)

- #4 (2026-10-23, draft=False) — still needed — large change; review before fold — [Finish Monday and ActivityWatch collectors; dry-run week Oct 19–23](https://github.com/gideonblaauw-creator/gideon-tracker/pull/4)

### `gideonblaauw-creator/granola-reminder` (4 PRs)

- #1 (2026-10-16, draft=False) — still needed — non-draft; review for relevance — [Add macOS package, signed app build, CI, and bilingual README](https://github.com/gideonblaauw-creator/granola-reminder/pull/1)
- #2 (2026-10-16, draft=False) — still needed — non-draft; review for relevance — [Add Granola launcher and menu-bar app](https://github.com/gideonblaauw-creator/granola-reminder/pull/2)
- #3 (2026-10-16, draft=False) — still needed — non-draft; review for relevance — [Add the centred meeting alert panel](https://github.com/gideonblaauw-creator/granola-reminder/pull/3)
- #4 (2026-10-16, draft=False) — still needed — non-draft; review for relevance — [Add calendar scheduler that alerts five minutes before meetings](https://github.com/gideonblaauw-creator/granola-reminder/pull/4)

### `gideonblaauw-creator/mubon-workshop` (1 PRs)

- #7 (2026-10-17, draft=True) — close candidate (stale draft) — [Move the Mubon workshop onto self-hosted Appwrite](https://github.com/gideonblaauw-creator/mubon-workshop/pull/7)

### `gideonblaauw-creator/runupholdings-matters` (7 PRs)

- #4 (2026-10-18, draft=True) — close candidate (stale draft) — [AIC LinkedIn drafts: DeveloperWeek 2027 + AI DevWorld](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/4)
- #5 (2026-10-18, draft=True) — close candidate (stale draft) — [AIC LinkedIn drafts: The AI Frontier (Jan 2027)](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/5)
- #6 (2026-10-18, draft=True) — close candidate (stale draft) — [AIC LinkedIn drafts for NVIDIA GTC 2027](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/6)
- #7 (2026-10-24, draft=False) — still needed — non-draft; review for relevance — [feat(aic): add LinkedIn survey shortlist scoring script](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/7)
- #8 (2026-10-24, draft=False) — still needed — large change; review before fold — [AIC encuesta 2026: plantilla benchmark, cuestionario e invitaciones](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/8)
- #9 (2026-10-27, draft=False) — still needed — large change; review before fold — [feat(aic): self-hosted LimeSurvey CE for 2026 cyber survey](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/9)
- #10 (2026-10-27, draft=False) — still needed — large change; review before fold — [AIC Frank deck: cybersecurity benchmark & Stanford side event (13 slid](https://github.com/gideonblaauw-creator/runupholdings-matters/pull/10)

### `gideonblaauw-creator/sustenttia-v2` (17 PRs)

- #4 (2026-08-19, draft=True) — close candidate (stale draft) — [feat: access / security / Word-first hold (PR #3)](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/4)
- #7 (2026-08-19, draft=True) — close candidate (stale draft) — [test: PR #3 client-flow suite (no UI, no scoring change)](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/7)
- #8 (2026-08-19, draft=True) — close candidate (stale draft) — [docs: pack visual del flujo cliente (Fillout + HTML/PDF/Word)](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/8)
- #13 (2026-08-21, draft=True) — close candidate (stale draft) — [Document live Caddy product block; ensure-only merge; DNS runbook](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/13)
- #22 (2026-08-26, draft=True) — close candidate (stale draft) — [feat: Wompi keys sidebar on VPS admin panel](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/22)
- #28 (2026-08-26, draft=True) — close candidate (stale draft) — [GoDaddy plan buttons → app checkout (JS fix + marketing proxy)](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/28)
- #34 (2026-09-01, draft=True) — close candidate (stale draft) — [docs: Juan case library ingest readiness audit](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/34)
- #42 (2026-09-02, draft=True) — close candidate (stale draft) — [fix: reset VPS checkout when deploy diverges from main](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/42)
- #44 (2026-09-02, draft=True) — close candidate (stale draft) — [Round 4 session-bench: Word + PDF publish for dashboard](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/44)
- #54 (2026-09-03, draft=True) — close candidate (stale draft) — [R7–R12 comparative study: table, 120 samples, ranking (do not merge)](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/54)
- #57 (2026-09-04, draft=True) — close candidate (stale draft) — [fix: clean untracked VPS files before deploy sync](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/57)
- #62 (2026-09-09, draft=True) — close candidate (stale draft) — [fix(benchmark): delete grey sector position track bars](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/62)
- #63 (2026-09-09, draft=True) — close candidate (stale draft) — [Client review bench 2026-09-09: findings token fix + Vercel pack](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/63)
- #64 (2026-09-10, draft=True) — close candidate (stale draft) — [Client feedback traceability Excel (Sep 2026 review)](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/64)
- #70 (2026-09-15, draft=True) — close candidate (stale draft) — [feat(desk): grok-4.6 depth-bench reports (esqueleto + Spanish overlays](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/70)
- #88 (2026-09-23, draft=True) — close candidate (stale draft) — [Ticket 3C: Live hybrid 4-co bench + public Vercel HITL pack (23 Sep 20](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/88)
- #138 (2026-10-15, draft=True) — close candidate (stale draft) — [docs: sesión de entrega HTML (15 oct 2026) para fundadores](https://github.com/gideonblaauw-creator/sustenttia-v2/pull/138)

### `gideonblaauw-creator/teclogi-financial-model` (1 PRs)

- #1 (2026-10-23, draft=False) — still needed — non-draft; review for relevance — [Price the GAWA mezzanine term sheet on the Teclogi engine](https://github.com/gideonblaauw-creator/teclogi-financial-model/pull/1)

### `gideonblaauw-creator/teclogi-monday` (4 PRs)

- #1 (2026-09-25, draft=True) — close candidate (stale draft) — [Research: freight WC similar deals & investors (2026-09-24)](https://github.com/gideonblaauw-creator/teclogi-monday/pull/1)
- #2 (2026-09-25, draft=True) — close candidate (stale draft) — [Research: LatAm WC / embedded lending similar deals (Teclogi IR)](https://github.com/gideonblaauw-creator/teclogi-monday/pull/2)
- #3 (2026-09-25, draft=True) — close candidate (stale draft) — [Global freight finance comps: 14 NEW deals + investor contacts (2026-0](https://github.com/gideonblaauw-creator/teclogi-monday/pull/3)
- #4 (2026-09-25, draft=True) — close candidate (stale draft) — [HITL workbook: similar deals + NEW investors for Gideon review (2026-0](https://github.com/gideonblaauw-creator/teclogi-monday/pull/4)
