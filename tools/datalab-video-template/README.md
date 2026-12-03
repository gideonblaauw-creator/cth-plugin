# Datalab money-shot video template (v0)

CPU-only [Remotion](https://www.remotion.dev/) compositor for CTH Data Lab territorial twin marketing clips. Strategy: [`docs/datalab/sim-video-strategy.md`](../../docs/datalab/sim-video-strategy.md) (draft on branch `cursor/datalab-sim-video-strategy-4c92`).

**Status:** Draft template v0 · nothing deployed or posted.

## Compositions

| ID | Size | Duration |
|----|------|----------|
| `Hero` | 1920×1080 (16:9) | 11 s (map pass) |
| `Vertical` | 1080×1920 (9:16) | 11 s |
| `Square` | 1080×1080 (1:1) | 11 s |
| `EndCard` | 1920×1080 | 4 s |

Props come from `sample/mompox-manifest.json` (wired in `src/Root.tsx`). Override at render time with `DATALAB_MANIFEST_FILE` or `DATALAB_MANIFEST` JSON env (see `src/manifest.ts`).

### Manifest fields

- `inputClip` — file under `public/` (default: Mompox `gemelo-walkthrough.mp4`)
- Territory name / subtitle (ES + EN)
- `scenarioReadout` — e.g. `+2 m ilustrativo`
- `ctaText` / `ctaUrl` — end card CTA

### Layers (map comps)

1. Map pass video (`OffthreadVideo`)
2. Optional 2D water shimmer (`screen`, radial mask) when `waterOverlay: true`
3. Navy title band + scenario readout
4. Data Lab logo (`brand/datalab-logo-2026-11` dark PNG copy in `public/`)
5. Persistent bilingual illustrative strip (sized for ≥14 px at 390 px preview width)

## Quick start

```bash
cd tools/datalab-video-template
npm ci
npm run render:all   # masters + web (≤9 MB) + WhatsApp (≤4 MB) for Hero/Vertical/Square
bash scripts/qc.sh   # contact sheets, ffprobe, freezedetect → /opt/cursor/artifacts/datalab-video-template
```

Sample input: `sample/gemelo-walkthrough.mp4` (from `decks/fluvia-mompox-2026-12`, branch `cursor/fluvia-mompox-2026-12`). A copy also lives in `public/` for Remotion static assets.

Palette: `#0C498A`, `#69B5FA`, `#2D6A4F`, `#95D5B2`. Fonts: Titillium Web + Open Sans via `@remotion/google-fonts` (network at render time).

## Remotion licence (CleantechHUB)

Remotion 4.x uses a **two-tier** licence ([FAQ](https://www.remotion.dev/docs/license/faq), [LICENSE](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)):

| Eligible for **Free License** | **Company License** required |
|------------------------------|------------------------------|
| Individuals | For-profit orgs with **4+ employees** (total headcount, not just Remotion users) |
| Teams ≤3 people | |
| Non-profits / not-for-profit (with exceptions: govt, edu, etc.) | ~$25/month per creator seat or usage-based automation pricing |

**CleantechHUB note:** As a **non-profit foundation**, CTH likely qualifies for the **Free License** for this internal marketing template (confirm with counsel if a commercial subsidiary or 4+ FTE headcount applies). **No Remotion Cloud / Lambda** is used here — local/VPS CPU CLI only.

If counsel determines a Company License is required and you want zero licence ambiguity, use the **ffmpeg + MLT fallback** described in the strategy doc: composite the same layers with `ffmpeg` filters and a fixed overlay PNG pack (no Remotion dependency).

## Outputs

- `out/*_master.mp4` — Remotion lossless-ish masters
- `out/*_web.mp4` — H.264, `-fs 9M`
- `out/*_wa.mp4` — H.264, `-fs 4M` (Hero / Vertical / Square only)

## CPU rendering

No GPU, no Remotion Cloud. Concurrency follows CPU count in `remotion.config.ts`. Chromium bundling is handled by `@remotion/cli` on first render.