# REIN Hubs · 2026 Year in Review (flashy-v2, full build)

Confidential working build. It lives on this server only: nothing here has been pushed, published or emailed.

One scrolling page, `index.html`, in the approved mockup style (`../mockup/`). Every figure comes from the outline lock, `../../source/2026-12-03-year-in-review-outline.md`. No number was added that is not in that file.

## Open it

The page fetches its captions, map data and globe module, so serve the folder rather than opening the file directly:

```bash
cd site && python3 -m http.server 8080 --bind 127.0.0.1
# then open http://127.0.0.1:8080/
```

Opened straight from disk it still works: captions fall back to an inline copy of the VTT, and the globe falls back to the SVG map.

## Chapters

| # | Anchor | What it shows | Share card |
|---|---|---|---|
| 01 | `#story` | Wrapped-style 7-card story, synced to the voice-over through `assets/audio/intro-en.vtt` | `share-cards/rein-2026-story-1080x1350.png` |
| 02 | `#data` | 3D globe with the five hubs (inline SVG fallback), capital, 2026 programme year, participants since 2019, deals / jobs / CO2e | `share-cards/rein-2026-data-1080x1350.png` |
| 03 | `#colombia` | 26 of 58 ventures in the 2026 incubation portfolio, the largest cohort; 80 ClimateLaunchpad 2026 applications | `share-cards/rein-2026-colombia-1080x1350.png` |
| 04 | `#peru` | 94 ClimateLaunchpad 2026 applications, the most of the five hubs; 11 ventures | `share-cards/rein-2026-peru-1080x1350.png` |
| 05 | `#costa-rica` | 64 applications; 7 ventures; what a hub runs (Climathon, ClimateLaunchpad, ClimAccelerator) | `share-cards/rein-2026-costa-rica-1080x1350.png` |
| 06 | `#guatemala` | 10 ventures; 32 applications; Piña & Kakaw, winner of the REIN Central America Mini-final | `share-cards/rein-2026-guatemala-1080x1350.png` |
| 07 | `#el-salvador` | 43 applications; 4 ventures; full cohorts in all five hub countries (3 in 2024, 5 in 2025, 5 in 2026) | `share-cards/rein-2026-el-salvador-1080x1350.png` |
| 08 | `#next` | 2027: continuation at least at the 2026 level, about US$50,000 for March to September, decision before the holiday break; points to the separate committee note; FIBRA as the 2026–27 programme example | `share-cards/rein-2026-2027-1080x1350.png` |
| — | footer | "How to read the numbers" in plain language, Download PDF | — |

Share cards are rendered from `sharecard.html?c=<id>` (ids: story, data, colombia, peru, costa-rica, guatemala, el-salvador, 2027).

## RH-5 changelog (2026-12-08)

- **Opener card:** Year disc and `20`/`26` sit higher; the tagline lives in its own cream panel above the play row; the sound hint is darker and full contrast.
- **Mobile PDF pin:** Icon-only pill, safe-area insets, extra bottom padding on the scroll chapters, hidden near the footer. Footer PDF link unchanged.
- **2027 share card:** Decorative ring moved down so it no longer covers the “What comes next” kicker.
- **Globe / map labels:** Leader lines and offsets for Guatemala, El Salvador and Costa Rica on the 3D labels, inline SVG fallback and print PDF.
- **Data hero:** Orange wash behind the header logo removed; globe legend clipped inside the map frame (fixes the stray `ETWORK` edge fragment on mobile).
- **PDF page 6:** The `23 deals` impact tile is back in the print layout.
- **motion.mp4:** Recording starts at play (no long pre-roll), trims to voice-over length plus a short tail, with a soft fade-out.

## What changed from the mockup

- **Ticker on the hubs card.** The country band used to sit on top of the label and clipped "university hubs". It now sits in the card's flow above the label (`.c1-foot` in `css/site.css`), so the label is never covered. See `png/01-story-card1-hubs-*.png`.
- **Removed venture.** The venture the brief asked to remove is gone from the page, the capital bars, the share cards and the PDF. The capital chart now shows SunCompany, Glasst and Bioeutectics against the total.
- **Colombia chapter.** It tells a different outline-lock story: the largest 2026 incubation cohort (26 of 58), with 80 ClimateLaunchpad 2026 applications. It no longer mentions the removed venture or the earlier fundraise story.
- **Voice-over** `assets/audio/intro-en-voice.mp3` is byte-identical to the mockup (md5 `e603800d0cac5bcb1083cd3bf041b4ff`). The participants card still reads "since 2019".
- **PDF.** One Download PDF button in the footer and one pinned bottom-right (hidden in print; icon-only on phones while the story is on screen). Both link to `REIN_Hubs_2026_Year_in_Review.pdf` in this folder: 13 A4 landscape pages, rendered from the page's own print stylesheet.
- **Kept:** the SVG globe fallback (now inline, so its labels use the self-hosted Poppins), `prefers-reduced-motion` support, self-hosted GSAP and three.js (no CDN, no globe.gl), no autoplay, and pause and mute controls. The story keys (arrows, Space, M) only respond while the story is on screen, and the voice-over pauses when you scroll away.
- **Brand:** #335D4F, #FF6633 and #666666, with Poppins headings and Lora body text, both self-hosted in `assets/fonts/`. Every character on the page is covered by those fonts; arrows, the subscript 2 and stars are drawn as SVG or `<sub>`. The PDF embeds only Poppins and Lora.

URL switches for review: `?card=N` (open the story on card N), `?rm=1` (reduced motion), `?still=1` (final states, no animation), `?nowebgl=1` (SVG globe), `?print=1` (the PDF state).

## Hub photos

All photos come from the REIN Photos Hubs Drive folder (`1es4kdujBuQtS2XOcZZFQD8_iM4guDvWG`). The CTH Image Library (`1ZgrwVzJePYvMo8rRRJMSgVrYidBl6UQM`) was searched as well; it holds client images and email-attachment flyers, but no hub photos. EXIF metadata was stripped from every file. No stock photos and no logo stand-ins were used.

| Hub | File in site | Resolution | Drive file (ID) | Notes |
|---|---|---|---|---|
| Colombia | `assets/photos/hub-colombia.jpg` | 1300 × 867 | `maraton_de_-emprendimiento_-externadista.jpg` (`13jSUlyH-iYb7c9-HTlOZCFKJcAO2fYqv`), folder "Fotos U. Externado" (`1MvbBjq7SIIlNPQNP9bfaPrR-xZvWAiFZ`) via REIN Hub Colombia (`1cw0KYx1P1tVqqEmuasjGavfUMlIrvwEr`) | Replaces the 605 × 373 aerial. Group photo in front of the campus building. |
| Peru | `assets/photos/hub-peru.jpg` | 848 × 480 | Frame at about 6.1 s of `WhatsApp Video 2026-01-09 at 11.56.53 AM.mp4` (`1HJj7DJLHDnKdYOo-F38TfuxO52A4eZDk`), REIN Hub Peru (`12MZmuoCvsQp0g6NVd5UELDvMVAfuw3Yk`) | The Peru folder has no stills. This is the sharpest frame of the hub's own video (Emprende UP sign above a green wall), at the video's full resolution. |
| Costa Rica | none | — | REIN Hub Costa Rica (`1rKZkdjfVC0TlmCqZLc-2pVxPOc_4cFAT`) is empty | **No photo.** The chapter shows the Costa Rica outline map instead. No photo was faked. |
| Guatemala | `assets/photos/hub-guatemala.jpg` | 1200 × 1600 | Landívar Innovation Lab photo (`1DJBpsEFS01R3yECTlAN3GPk1ns08zoT4`), folder `1mTbe4kBDINgnjpycf_DXMEaglr3Ol5gE` | Native Drive resolution. |
| El Salvador | `assets/photos/hub-elsalvador.jpg` + `assets/photos/full/hub-elsalvador-3456x4608.jpg` | 1800 × 2400 web, 3456 × 4608 original (served via `srcset`) | `IMG_20251128_094206.jpg` (`1_kA4z9d5pL7WXpZNVDkLKTOeygCdjtro`), folder `1Hwyyn_B6_Yp31PBVE1jxyrAh_CE7E2TX` | Universidad Tecnológica building. |

## Exclusion check

`bash tools/exclusion-grep.sh` greps the whole folder and writes `EXCLUSION-GREP.txt`. The patterns are stored base64-encoded so that the script, this README and the output never contain the terms themselves:

- excluded terms: `UWF0YXJ8QWwgVGhhbml8UUZ8TkNVS3xNYXJtb2xlam98TXViT258SW52ZXNkb3J8VGVjbG9naQ==`
- internal tags (Spanish pending markers, placeholder and fix-me markers, fact-sheet status tags, version tags, internal paths): `XFtQRU5ESUVOVEVcXXxQRU5ESUVOVEV8VE9ET3xGSVhNRXxUQkR8WFhYfENPTVBVVEVEfFZFUklGSUVEfFNFTEYtUkVQT1JURUR8UFJPSkVDVElPTnx2M2Z8c291cmNlOnwvd29ya3NwYWNlLw==`

Decode them with `printf '%s' '<pattern>' | base64 -d`. The check covers all text files (case-sensitive and case-insensitive), the PDF's extracted text, image/audio/video/PDF metadata, and file names. Every check returns 0 hits; see `EXCLUSION-GREP.txt`.

The three.js bundle is built without identifier mangling: the minifier's generated short names would otherwise produce accidental case-insensitive matches.

## Rebuild

```bash
cd site
# globe module (three.js r170 + globe code, comments stripped, MIT licence header kept)
esbuild tools/src/globe.js --bundle --format=esm --minify-whitespace --minify-syntax --legal-comments=inline \
  --alias:three=../mockup/vendor/three.module.js --outfile=js/globe.bundle.js
python3 tools/build-outlines.py          # hub outline SVGs from assets/geo/world-110m.geojson
node tools/capture.mjs cards             # share-cards/*.png
node tools/capture.mjs shots             # png/*.png (1440x900 and 390x844)
node tools/capture.mjs pdf               # REIN_Hubs_2026_Year_in_Review.pdf
node tools/capture.mjs record            # motion.mp4 (story with voice-over, then every chapter)
bash tools/exclusion-grep.sh             # EXCLUSION-GREP.txt
```

`tools/capture.mjs` serves the folder on 127.0.0.1 only and uses the Playwright install in `../../node_modules`.

## Screenshots

`png/` holds every screen at 1440 × 900 and 390 × 844: the seven story cards, the story playing with captions, reduced motion, each part of the data chapter, the SVG fallback, each hub (top, story card, share row), the closing chapter and the footer. The two full-page overviews are rendered at 50% and 40% pixel density, because software rendering cannot composite taller images.

`motion.mp4` (1280 × 800, 85 s, H.264 + AAC) plays the story with the voice-over starting at 1 s, then scrolls through every chapter. It was recorded with software WebGL, about 22 fps effective; a real GPU is smoother.

## Open issues

1. **Capital total.** US$42.2M (US$42,210,151), 23 deals and 13 ventures are the outline-lock totals, and those totals still include the removed venture's lines. They were not recomputed, since that would mean inventing a number. Only the bars changed. Decide whether to keep the totals as they are or get revised totals from the outline owner.
2. **Costa Rica has no photo** in either Drive folder. The chapter uses a map panel. A hub photo would need to come from the Costa Rica hub.
3. **Peru photo is a video still** (848 × 480), lower resolution than the others. A real still from the Peru hub would be better. The caption names Emprende UP because the sign is visible in the frame; confirm that is fine to show.
4. **Colombia, higher resolution.** The REIN Hub Colombia folder also holds a 14.3 MB DSLR original (`Maratón 2024-1 partiicpantes.JPG`, `1UNAzXL35Vkw0uQcdFR63cV7fJksz-l99`). The Drive connector refuses files over 10 MB, so it could not be fetched from here. A manual download would replace the 1300 × 867 image. Both photos are from the 2024 marathon, and the caption doesn't claim a year.
5. **Piña & Kakaw.** The outline lock says the Mini-final win may be used if it can be cited. The Guatemala card uses it. Confirm the citation before release, or swap the card for the full-cohort or stack story.
6. **The voice-over is unchanged, as required, but two lines don't match the page exactly.** It says "around 1,400 people", while the figure mixes people (Climathon) and teams (ClimateLaunchpad, ClimAccelerator); the page and footer say so. It also invites viewers to "see the hubs, the founders", but there are no founder stories yet (the outline leaves room for three to five once they're supplied).
7. **Decorative change:** the participants card shows 90 dots instead of the mockup's 110, so the longer "since 2019" label fits under "1,400". The dots don't represent a count.
8. **Committee note.** The closing chapter points to the separate committee note. That note isn't part of this folder.
