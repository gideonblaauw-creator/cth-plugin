# KUO SIGR CAD rebuild vs reference frames

**Internal illustrative simulation.** Compare CadQuery orthographic exports (`cad-review/png/`) to read-only reference stills in agent store `kuo-sigr-ref/frames/`.

Legend: **Match** = topology/role aligns; **Guess** = parametric placeholder; **Gap** = not yet modeled.

| Feature | Ref (`frame_01`–`08`, prototype sim) | Parametric model (`tools/kuo-sigr-cad`) | Verdict |
|---------|--------------------------------------|----------------------------------------|---------|
| Frosted cuboid base, 4 quadrants | Yes; translucent shell + cross divider | Hollow box + orthogonal dividers + 4 floor pads | **Match** (material translucency deferred to Blender) |
| Floor label USABLE (green, front-left) | Yes | `floor_label_usable` pad, green | **Match** (text deferred — geometry only) |
| Floor label POTENTIAL (yellow, front-right) | Yes | `floor_label_potential` | **Match** |
| Floor label NON-USABLE (grey, back-right) | Yes | `floor_label_non_usable` | **Match** |
| 4th quadrant label (back-left) | Not readable in frames | `floor_label_quadrant_4` grey pad, no text | **Guess** — **[PENDIENTE]** name in pitch PDF |
| Four struts + top ring | Tapered square struts, U-brackets | `struts_frame` struts + ring + corner brackets | **Match** |
| Transparent hemisphere dome | Yes; top insert hole | Spherical shell + cylindrical cut | **Guess** — glass thickness/material in phase 2 |
| Camera PCB on dome top | Green Pi-like board + mount | `camera_pcb` plate + PCB solid | **Match** (simplified ports) |
| Cable down strut | Thin black wire on rear strut | `cable` cylinder along back-right strut | **Match** |
| Iris / scan platform under opening | Black disc with shutter motion | `iris_blade_01`–`06` + `iris_ring`; `iris_open` param | **Match** (blade count **Guess** = 6) |
| White funnel (tolva) | Conical hopper below iris | `funnel` loft cone | **Match** |
| Orange chute (brazo) | Half-pipe to quadrant | `chute` box-profile segment | **Guess** — true half-pipe sweep |
| Rotor aims at POTENTIAL (~90°) | frame_04 caption | `rotor_angle_deg=90` on funnel+chute | **Match** |
| PET bottle on iris | Translucent bottle, blue cap | `pet_bottle` single material | **Guess** — cap colour separate in phase 2 |
| Overall scale ~90 cm (pitch sim slide) | Deck ~90 cm; frames look desk-scale cube | **900 mm** tall (`overall_height_mm`; pitch PDF cited in `README`) | **Match** (footprint still **Guess**) |
| Animation beats (6-step UI) | UI pills 1/6–6/6 | Not in CAD — see `phase-2-blender-handoff.md` | **Gap** (phase 2) |

## View alignment notes

| View PNG | Reference frame | Notes |
|----------|-----------------|-------|
| `view_iso.png` | `frame_01`, `frame_04` | Same isometric family; ref has studio lighting |
| `view_front.png` | `frame_02` (bottle insert) | Bottle pose not keyed to ref frame |
| `view_side.png` | `frame_06` (chute to Potential) | Rotor at 90° matches beat 4–6 |
| `view_top.png` | — | Shows quadrant layout + rotor swing |