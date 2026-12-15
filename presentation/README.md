# TRMK · Plate-Based Keynote (`1920×1080`)

Five slides, no cards, one ink per slide, grain on everything. Open `index.html` directly (file://-safe, no network except Google Fonts).

## Rules
- **Plates, not cards:** no boxes, no equal-weight stat rows; one dominant element per slide.
- **One ink per slide:** Cover marigold, board marigold, scope marigold, agent loop cobalt, split emerald. Clay `#B5653A` is paper-only (handwritten note, underline), never data.
- **Honest data:** slide 2 uses the real crabby A3 board and a datasheet-case thermal estimate; slides 1, 3, 4, 5 are labeled synthetic or illustrative. Replace them with your own captures before presenting them as measurements.
- **Motion = signal flow:** `cubic-bezier(0.22, 1, 0.36, 1)`, 220 ms UI, 1200 ms trace draw-in.

## Slides
1. **Cover** – headline + synthetic spectrogram plate (`spectro.py`, injected by `build_spectrogram.py`).
2. **Metric** – real crabby A3 board (`board/`), halftone heat around U5 (TPS61288), 103 °C vs 70 °C datasheet sensitivity cases. See `board/NOTES.md`.
3. **Power profile** – illustrative log-scale profile; avg and life are computed from the trace (1 wake per 10 min, 16 mAh cell).
4. **Agent loop** – illustrative four-iteration loop with schematic + logic analyzer.
5. **Split** – synthetic spectrogram plate + thesis.

## Controls
| Key | Action |
| :--- | :--- |
| `ArrowRight` / `Space` | Next fragment step or slide |
| `ArrowLeft` | Previous fragment step or slide |
| `Home` / `End` | First / last slide |

## Rebuild
```sh
python3 presentation/build_spectrogram.py   # cover + split plates (numpy)
python3 presentation/board/build_plate.py   # real-board layer data
python3 stickers/build_stickers.py          # sticker set + sheet
```
