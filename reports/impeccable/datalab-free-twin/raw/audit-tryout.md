# Impeccable audit (agent-run, degraded)

**Method:** `⚠️ DEGRADED: single-context (delegated read-only Cloud Hands run; no sub-agent isolation)`  
**Target:** `decks/datalab-free-twin/` (web territory twins, not a slide deck)  
**Detector:** `node …/impeccable/cli/bin/cli.js detect` — source + URL @ 1280×720

## Audit Health Score

| # | Dimension | Score | Key Finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 2 | Layer tier labels ~10px; some contrast risks on chips; semantic structure generally sound |
| 2 | Performance | 3 | Lazy embed for 3D; external tile/CDN deps; no obvious thrash in static HTML |
| 3 | Theming | 3 | CSS variables on Mompox/Bolívar; Bolívar hero gradient not tokenized like Mompox |
| 4 | Responsive Design | 3 | Breakpoints present; dense sidebar + map on 1280×720 acceptable |
| 5 | Implementation Integrity | 2 | Detector: repeated side-tab cards, undersized UI text, Bolívar gradient hero |
| **Total** | | **13/20** | **Acceptable** |

## Implementation Integrity Verdict

**Pass with caveats.** The twin reads as a deliberate Datalab product (territory config, capture layer, open-data attribution), not generic AI chrome. Repeated `border-left` card pattern and sub-11px tier labels are systemic, not one-offs.

## Executive Summary

- **P0:** 0  
- **P1:** 3 (undersized functional labels; Bolívar low-contrast/footer sizing if URL render fails)  
- **P2:** 8+ (side-tab pattern, hero gradient on Bolívar, tiny photo credit line)  
- **P3:** detector slop advisories (overused-font false positive for CTH Open Sans)

**Next steps:** `/impeccable typeset` on layer tier chips; `/impeccable layout` on card borders; `/impeccable harden` for locale toggle if EN is required.

## Top findings (severity)

### [P1] Undersized functional UI text (layer tier chips)

- **Location:** `territories/mompox/` — `.layer-tier` (~9.9px)  
- **Category:** Accessibility / quality  
- **Impact:** Hard to read on high-DPI; functional label, not decorative  
- **Recommendation:** ≥11px or remove tier as separate micro-label  

### [P1] Bolívar hero gradient + glow shadow (slop + CTH deck rule tension)

- **Location:** `territories/bolivar/css/bolivar.css` `.dept-hero`  
- **Category:** Theming / Implementation Integrity  
- **Impact:** Matches marketing gradient; conflicts with **flat-fill** slide rule when judged as deck  
- **CTH map:** false flag for web twin branding OR valid if judged under presentation rubric  

### [P2] Side-tab accent on `.card` (13× source, 12× rendered)

- **Location:** Mompox index + CSS `.card`  
- **Category:** Implementation Integrity  
- **Impact:** Visual noise; Impeccable slop rule  
- **CTH map:** **valid** UI polish, not a brand violation  

### [P2] Mompox `.card.highlight` linear gradient

- **Location:** `styles.css` `.card.highlight`  
- **Category:** Theming  
- **CTH map:** **unsure** — subtle fill gradient, not purple AI palette  

### [P2] No `prefers-reduced-motion` guard

- **Location:** map/tour JS (not fully audited in runtime)  
- **Category:** Accessibility  
- **Severity:** P2  

## Positive findings

- Open Sans aligns with CTH body typography for Datalab web.  
- Navy `#0C498A` + greens present in tokens.  
- Capture layer: labels, consent, honeypot, rate limit.  
- Hero photo credit visible (Wikimedia), not anonymous stock.