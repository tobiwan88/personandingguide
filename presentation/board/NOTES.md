# crabby A3 board artwork (source: crabby/track-c-hw-fw/ecad-1s/crabby.kicad_pcb)

kicad-cli 10.0.7. Source was copied to a scratch dir first; the source repo was not touched.

## Commands
    kicad-cli pcb export svg --mode-multi --layers Edge.Cuts,F.Cu,B.Cu,F.SilkS,F.Mask \
      --black-and-white --exclude-drawing-sheet --page-size-mode 2 -o OUT crabby.kicad_pcb
    kicad-cli pcb render -o board-3d-top.png -w 2400 -h 2100 --side top --background transparent --quality high crabby.kicad_pcb
    kicad-cli pcb render -o board-3d-iso.png -w 2400 -h 1800 --side top --rotate '-45,0,45' --background transparent --quality high crabby.kicad_pcb
Post-processing of the SVGs (Python): normalised to width=65mm height=55mm viewBox="0 0 65 55"; all ink
`#000` replaced by `currentColor` (set `color:` on the <svg>/<img>-inlined element to recolor); KiCad's white
drill shapes were converted into an SVG <mask> so holes are real transparent holes.

## Coordinates
Board 65 x 55 mm, outline = KiCad rect (100,55)-(165,110). SVG user unit = 1 mm, origin = board top-left,
y down, top view (not mirrored). x_mm = kicad_x - 100, y_mm = kicad_y - 55. placement.csv in the repo uses a
lower-left origin, Y up: y_csv = 55 - y_mm. PNG renders are ~2384 px wide (kicad-cli adjusts), board is
not exactly edge-to-edge (margins, soft shadow), so do not overlay parts.json on them without measuring.

## Files
board-edge.svg, board-cu-top.svg (F.Cu), board-cu-bottom.svg (B.Cu), board-silk-top.svg (F.SilkS),
board-mask-top.svg (F.Mask openings), parts.json, board-3d-top.png, board-3d-iso.png.
parts.json: key_parts (roles) + all_parts (133 footprints, bbox_mm from pad extents).

## Regulators (real topology)
- U5 TPS61288 = 5 V servo rail. It is a BOOST converter (VBAT_SW -> 5V_SERVO), inductor L2 (1 uH 13 A, the large inductor).
- U6 AP63200WU-7 = 3.3 V logic BUCK (3V3_LOGIC), inductor L3 (4.7 uH).
- U4 BQ24074 charger/power-path; U7 TPS22990 and U9 TPS2553 load switches; U8 TLV803 supervisor (not a regulator).

## Do NOT claim
- No LDO (AP2112K or other) exists on this board, and no TLV62569: 3.3 V comes from the AP63200 buck, 5 V from the boost.
- The 5 V servo rail is not a buck.
- J1/J2 servo headers, J4 (XT30) and J6 are vacant manual-THT sites in the SMT assembly. Test points are on the bottom side.
- README thermal figures are datasheet sensitivity cases, not measurements.
