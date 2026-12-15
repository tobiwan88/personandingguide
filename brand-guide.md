# TRMK Brand Guide & Design System (V2)

Single Source of Truth for **TRMK** (`trmk.de`, YouTube, talks, slides, web projects, and agentic AI workflows).  
Default language: **English** (body copy may switch to German when needed; telemetry tags, pin labels, and diagram keys are always English/Uppercase).

---

## 1. Who Is Behind TRMK

**Tobias R.M.K. Meyer** builds where bits meet biology and battery budgets. Built on years of low-power embedded experience — from energy-harvesting devices and industrial sensors to autonomous forest bioacoustics — he turns hard physical constraints into new ideas.

Between oscilloscope probes, microamp sleep budgets, and field deployments, he documents how modern agentic AI changes real engineering: AI today can operate at expert level, yet domain knowledge and knowing *what* to build remain decisive for nudging agents in the right direction and verifying every result against real hardware. No glossy marketing — just field and bench notes.

### Core Positioning & Claim
- **Primary Claim:** *Built on years of low-power embedded experience — creating new ideas from real-world constraints.*
- **Short Tagline:** *Low-power embedded craft. Turning constraints into ideas.*
- **Manifesto Hook:** *Green CI pipelines don't measure watts.*

---

## 2. Manifesto: Constraints, Craft & Real Measurements

In the cloud, compute is cheap. In the forest — or on a 300-gram robot — every milliwatt, gram, and byte costs battery life, torque, or reliability.

You can't nail a data center to a tree. Bioacoustic sensors and edge-ML models have to run on tiny microcontrollers at `2 µA` sleep current, in rain, cold, and tight SRAM budgets. Those physical limits are the core of TRMK: **limits are where creative engineering begins.**

The same principle shapes how TRMK uses AI. Modern AI agents can operate at expert level across code, schematics, and analysis — but defining *what* is worth building and having the domain knowledge to nudge the agent in the right direction still makes all the difference. Real engineering happens when expert agents are guided by clear constraints and grounded in real power profilers, schematics, and spectrograms.

At TRMK, untested AI promises and green CI checkmarks without a measurement don't count. **Green CI pipelines don't measure watts — and no birdsong waits for a cloud roundtrip.**

---

## 3. The Three TRMK Pillars & Voice

| Pillar & Signal Color | Focus | Typical Question & Tone |
| :--- | :--- | :--- |
| **01 · Hardware & Power**<br>Marigold `#FFB703` (Text: `#8A5D00`) | Ultra-low-power, PCB design, LiPo/solar, thermal & weight budgets | “How do we push sleep current from 45 µA down to 2 µA before winter drains the cell?” |
| **02 · Biodiversity & Edge ML**<br>Emerald `#00A859` | Bioacoustics, spectrograms, `INT8` quantization, autonomous field nodes | “Does the audio model run directly on Cortex-M — and what happens in wind and rain?” |
| **03 · Agentic AI & Workflows**<br>Cobalt `#0077E6` | Iterative agent loops, hardware-in-the-loop testing, multi-model reviews | “What survived four failed agent setups — and how the loop verifies real measurements.” |

### Voice Rules
- **Process over polished illusion:** Show real iterations and failures (`ITER_01 -> ITER_04`).
- **Biology meets bit-width:** Ecology/bioacoustics terms sit naturally beside hardware metrics (`kHz`, `INT8`, `mWh`, `SRAM`, `µA`).
- **Measurement over opinion:** Back every claim about firmware, models, or agents with real traces, logs, or numbers.
- **Language:** Default **English**; telemetry tags, pin labels, and diagram keys always English/Uppercase (`SLEEP_UA`, `CONF: 0.94`, `ITER_04`).

---

## 4. Design System: Positive Composition

The old guide was a list of "NO"s. Agents satisfied it by deleting borders while keeping the same card-shaped layout. This version states what to build. Prohibitions are reduced to a short list in 4F.

### A. Ink System (one ink per artifact)
- **Every artifact gets exactly ONE pillar ink + aubergine on canvas.** Marigold, Emerald or Cobalt, never two at once. Overprint with `mix-blend-mode: multiply` and, where it fits, a 1-3px registration offset.
- **Fixed color jobs:** Marigold = *measurement* (current, thermal, mass). Emerald = *field / biology / status*. Cobalt = *signal path / agent*. A color is never decoration.
- **Warm neutrals (cozy, never clinical):** canvas `#F3EEE4` (bone paper), ink `#2A1F2D`, secondary `#6B5F5A` (warm graphite), inverted text `#EFE6D6`. Dark plates use `#2A1F2D` (soot, not black).
- **Clay `#B5653A` (`#E0976A` on dark)** is the fourth, *paper-only* tone: handwritten notes, underlines, strike-throughs, stamps. It is never data and does not count as an ink.
- **Marigold on light:** never as text or a 1px line. Text uses `#8A5D00`; `#FFB703` only as fills, bars, nodes, or on dark.
- **Dark plate contrast:** use `rgba(239,230,214,0.68)` secondary text, `rgba(239,230,214,0.16)` hairlines, `#4DA6FF` for small Cobalt labels.
- **The spectrum gradient** (`#FFB703 -> #00A859 -> #0077E6`) is only allowed as a 2-3px rule and as a real spectrogram scale. Never as a fill, border, sticker body, or text.

### A2. Paper & Hand (required on every artifact)
- **Grain is required, flat fills are not allowed.** Overlay SVG `feTurbulence` (`baseFrequency .8`, 3 octaves): `multiply` at 30% on light, `screen` at 10% on dark.
- **One human hand per artifact:** exactly one handwritten-feeling note in `Newsreader` italic (28-38px), clay-colored, rotated -3 deg, with a hand-drawn arrow or underline (`feDisplacementMap` scale 3). Examples: "ouch.", "this is the whole trick", "measured, not assumed."
- **Print imperfection:** silkscreen strokes get 1-2px displacement jitter; stickers get a white vinyl edge and, once per sheet, a peeled corner.
- **Caps are rationed:** monospace caps only for measured values, pin and net names (max 6 per artifact). Headers, captions and footers are sentence case Plex Sans. "Iteration 1", not `ITER_01`.
- **No interaction copy on static exports** ("HOVER TO SCRUB", "DRAG TO ORBIT").

### B. Typography
- **Display:** `Sora 800`, `-0.03em`. **Body:** `IBM Plex Sans`. **Labels / numbers:** `Fira Code` (tabular figures, ligatures).
- **Required editorial accent:** the one handwritten note per artifact is set in `Newsreader` italic (see A2). Never for UI.
- **Scale contrast 10:1.** The largest type on a page is at least 10x the smallest. Hierarchy comes from size, not from boxes.
- **Crop it.** One display element may bleed off an edge, set as an image-like mass.

### C. Composition Rules (what TO do)
1. **One dominant element.** One headline, number, trace, or plate fills the view. Everything else is subordinate.
2. **Structure with rules, not containers.** Use 1px hairlines, a visible module grid, and whitespace. Content is never wrapped in a surface that differs from its background.
3. **Plates, not cards.** Every figure is a plate: `FIG. 3.2` number, leader lines to named parts, a caption with units, and a margin column (`1fr / 3fr`) for metadata, footnotes and running heads.
4. **Annotate with real numbers.** Captions carry measured values, timestamps, coordinates, component designators. If a label could be removed without losing information, remove it.
5. **Asymmetry on a named grid.** Anchor to one edge, leave the opposite side empty. Break the grid exactly once per layout with one off-axis element.
6. **No equal-weight N-up rows.** Three or four same-size items side by side are cards without borders. Set one value large and the others as inline text or a single mono readout line.
7. **Data is the image.** Spectrograms, PPK2 traces, logic-analyzer captures, dithered or halftoned from real recordings, are the illustration. Mirror what exists; do not invent landscapes.

### D. Motif Library (pick one per artifact, ration it)
- **PCB silkscreen:** reference designators (`U1`, `TP4`, `R12`), net names (`VBAT`, `SLEEP_UA`), pin-1 dot, fiducials, revision marks (`REV C`), 45 degree mitered traces. Marigold silkscreen on aubergine is the signature plate.
- **Field-notebook plate:** hairline frame ticks, figure numbers, leader lines, margin notes, inline sparklines.
- **Single-ink print:** one ink, overprint, slight misregistration, halftone or dither texture from real data.
- **Thermal-paper / label-tape:** narrow `Fira Code` strip with a real readout, used where a container would otherwise appear.

### E. Photography
- Only your own photos. Hard crops, duotone (aubergine + one ink), a caption with the measurement. Where no photo exists, use a flat `#2A1F2D` plate or a data image. No stock or generated photos.

### F. Short Reject List
- Rounded containers (>4px radius), drop shadows, glow, glassmorphism, bordered pill badges, emoji as icons.
- Rainbow or multi-ink fills; pink, purple or cyan.
- Buzzwords ("Elevate", "Unleash", "Seamless", "Next-Gen", "Vibe-Coding").

### G. Slop Test (run before shipping)
0. Does it feel printed and handled (grain, warm paper, one hand-written note)? If it looks like a screen, rebuild.
1. Remove all lines and backgrounds. Does the layout still read as tiles? If yes, rebuild it.
2. Count the inks. More than one pillar color: rebuild.
3. Point to the one dominant element. If you cannot, rebuild.
4. Is there a figure number or a real measured value on every plate? If not, add it.
5. Is anything symmetric only because the template was? Offset it.

### H. Semantic Design Tokens

```json
{
  "surface": { "canvas": "#F3EEE4", "inverted": "#2A1F2D",
    "hairline": "rgba(42, 31, 45, 0.14)", "inverted_hairline": "rgba(239, 230, 214, 0.16)" },
  "ink": { "primary": "#2A1F2D", "secondary": "#6B5F5A",
    "inverted": "#EFE6D6", "inverted_secondary": "rgba(239, 230, 214, 0.68)" },
  "paper_tone": { "clay": "#B5653A", "clay_inverted": "#E0976A", "usage": "handwriting, underlines, strike-throughs only" },
  "grain": { "light": "multiply 30%", "dark": "screen 10%", "filter": "feTurbulence 0.8 / 3 octaves" },
  "signal": { "measure": "#FFB703", "measure_text": "#8A5D00",
    "field": "#00A859", "agent": "#0077E6", "agent_text": "#0063C2", "agent_inverted": "#4DA6FF" },
  "rule": { "spectrum": "linear-gradient(90deg, #FFB703 0%, #00A859 50%, #0077E6 100%)",
    "usage": "2-3px rules and real spectrogram scales only" },
  "type": { "display": "'Sora', system-ui, sans-serif", "body": "'IBM Plex Sans', system-ui, sans-serif",
    "mono": "'Fira Code', ui-monospace, monospace", "accent_serif": "'Newsreader', Georgia, serif (italic, handwritten notes)",
    "scale_ratio": "10:1 largest to smallest" },
  "geometry": { "radius": "0-2px", "hairline": "1px", "module": "24px", "margin_column": "1fr / 3fr" },
  "motion": { "easing": "cubic-bezier(0.22, 1, 0.36, 1)", "ui": "220ms", "trace": "1200ms",
    "rule": "motion is data: scrub, trace draw-in, time axis. No decorative motion." }
}
```

---

## 5. Keynote Architecture (`presentation/`)

- **Plates, not cards.** No boxes, no equal-weight stat rows. One idea per slide (<= 25 words).
- **One ink per slide.** The slide's pillar color is the only chromatic color on it.
- **Contrast rhythm:** never more than 2 light slides in a row; a deck must visibly alternate light editorial, dark plate and (when available) own photo.
- **Motion = signal flow:** `cubic-bezier(0.22, 1, 0.36, 1)`, `220ms` UI, `1200ms` trace draw-in. No ease-in-out, spring or bounce.
- **5 archetypes:**
  1. **Cover**: free `Sora 800` headline plus one labelled data plate (spectrogram or board), a `Fig.` caption and one handwritten note.
  2. **Monumental Metric**: giant number (`200-250px`, e.g. `103 °C -> 70 °C`) beside a real board plate, with the assumptions written under it.
  3. **Live Scope / Real Trace**: dark PPK2 plate, graticule, `Δt` cursors; readouts as one mono line, not a row of tiles.
  4. **Silkscreen System Trace**: mitered PCB silkscreen SVG with designators and net names, plus bare agent log.
  5. **Asymmetric Split (~62 / 38)**: data plate + calm canvas with a single thesis.

## 6. Photo & Thumbnail Formula

Formula: **Your own real photo + neutral directional scrim + free `Sora 800` headline (no box) + honest `Fira Code` telemetry**.  
Keep the bottom-right `260×84px` clear on YouTube thumbnails for the duration badge.

---

## 7. Assets & Reusable Templates

### SVG Brand Marks (`trmk-brand-kit/`) — Always embed the real SVG, never recreate with CSS shapes
- **[Branching K Wordmark](trmk-brand-kit/trmk-wordmark-branching-k.svg)** — Header, cover mastheads, banners, and slide footers (wide horizontal lockup; never squeeze into tiny square slots).
- **[BGA-to-Spectrogram Emblem](trmk-brand-kit/trmk-bga-spectrogram-emblem.svg)** — Hero panels, closing slides, and stickers.
- **[Chip-Waveform Icon](trmk-brand-kit/trmk-chip-waveform-icon.svg)** — Favicon, social avatars, and compact corner bugs.
- **[Silkscreen Plate](trmk-brand-kit/trmk-silkscreen-plate.svg)** — Banner/hero plate: U1 + test points, marigold on aubergine.

### Reusable Templates
- `banners/` — Social masthead templates (LinkedIn, X/Twitter), silkscreen plate
- `thumbnails/` — YouTube thumbnail template
- `stickers/` — One-ink sticker SVGs + sheet
- `presentation/` — Plate-based slide deck template ([details](presentation/README.md))

---

## 8. Data Honesty (required)
- Every number on an artifact is either **measured**, **modeled from a cited datasheet value**, or **labelled illustrative/synthetic**. Never leave it ambiguous.
- Hardware facts come from the real project (e.g. crabby A3: ESP32-S3, 65 x 55 mm, 6 layers, U5 TPS61288 boost, no LDO). Check `presentation/board/NOTES.md` before claiming anything about it.
- Placeholder coordinates, node names and sleep currents must not sit next to a real board or photo.
- **Contrast:** text tokens on canvas are `#8A5D00` (marigold text), `#0063C2` (cobalt text). Clay is for large handwritten notes only.
