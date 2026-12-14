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
| **01 · Hardware & Power**<br>Marigold `#FFB703` (Text: `#9E6B00`) | Ultra-low-power, PCB design, LiPo/solar, thermal & weight budgets | “How do we push sleep current from 45 µA down to 2 µA before winter drains the cell?” |
| **02 · Biodiversity & Edge ML**<br>Emerald `#00A859` | Bioacoustics, spectrograms, `INT8` quantization, autonomous field nodes | “Does the audio model run directly on Cortex-M — and what happens in wind and rain?” |
| **03 · Agentic AI & Workflows**<br>Cobalt `#0077E6` | Iterative agent loops, hardware-in-the-loop testing, multi-model reviews | “What survived four failed agent setups — and how the loop verifies real measurements.” |

### Voice Rules
- **Process over polished illusion:** Show real iterations and failures (`ITER_01 -> ITER_04`).
- **Biology meets bit-width:** Ecology/bioacoustics terms sit naturally beside hardware metrics (`kHz`, `INT8`, `mWh`, `SRAM`, `µA`).
- **Measurement over opinion:** Back every claim about firmware, models, or agents with real traces, logs, or numbers.
- **Language:** Default **English**; telemetry tags, pin labels, and diagram keys always English/Uppercase (`SLEEP_UA`, `CONF: 0.94`, `ITER_04`).

---

## 4. Design System & Anti-Slop Architecture

### A. Closed 3-Signal Color System (STRICT)
- **Ratio:** 90% neutral (`#F7F6F2`, `#FFFFFF`, `#22182C`), max 10% signal color, max 1 primary pillar color per module/section.
- **Marigold Contrast Rule (STRICT):** NEVER use `#FFB703` as text or a `1px` line on light surfaces (`#F7F6F2`/`#FFFFFF`). Always use `hardware_power_text: #9E6B00` for light-surface text labels. Reserve `#FFB703` for fills, bars, nodes, or dark-surface callouts.
- **Dark Surface Contrast Rule (`#22182C`):** Never reuse light-surface `ink.secondary` (`#554A61`) or `surface.hairline` on `#22182C`. Use `ink.inverted_secondary` (`rgba(247, 246, 242, 0.68)`), `surface.inverted_hairline` (`rgba(247, 246, 242, 0.16)`), and `signal.agentic_ai_inverted` (`#4DA6FF`) for small Cobalt telemetry labels on dark backgrounds.
- **Only Allowed Gradient:** `linear-gradient(90deg, #FFB703 0%, #00A859 50%, #0077E6 100%)` — reserved strictly for spectrograms, telemetry plots, brand marks, and `2px–3px` accent rules.

### B. Typography
- **Display / Headlines:** `'Sora', system-ui, sans-serif` (`800`, `letter-spacing: -0.03em`)
- **Body:** `'IBM Plex Sans', system-ui, sans-serif`
- **Code / Telemetry / Labels:** `'Fira Code', ui-monospace, monospace` (with ligatures `->`, `!=`, `>=`)

### C. Anti-Boring & Layout Rules (Web, Guide, Previews)
- **Domain Metaphor over SaaS Template:** Design like a precision instrument, field manual, or PCB silkscreen — never a generic SaaS landing page.
- **Proof-of-Work UI:** Replace static feature lists with small functional interactions (live calculator, state toggle, real trace) rather than decorative motion.
- **NO 3-column SaaS feature cards under the hero.** Use asymmetric editorial grids (`1fr / 2fr` or `5 / 7`), clear section markers (`§ 01`, `01 //`), `1px` hairlines, and generous negative space.
- **NO box-in-box nesting and NO bordered pill badges.** Max 1 border level (`0px–4px`); when in doubt, drop borders and use bare `Fira Code` labels with a `6px` signal square.
- **Typographic Anchors over KPI Boxes:** Set real numbers (`2.03 µA`, `103 °C`, `38 KB`) large and free (`64px+`) directly on the canvas.
- **Contrast Rhythm:** Alternate open light editorial (`#F7F6F2`), full-width dark instrument sections (`#22182C`), and real full-bleed photography.
- **Dot Grid (optional, subtle):** `radial-gradient(rgba(34, 24, 44, 0.14) 1px, transparent 1px)` at `24px 24px`.

### D. TRMK Anti-Slop Rules (STRICT)
- **NO** purple/pink/cyan neon gradients, glow effects, or glassmorphism.
- **NO** rounded SaaS cards (`rounded-xl` / `rounded-2xl` / `18px`), **NO** bordered pill badges, **NO** drop shadows (`shadow-lg`).
- **NO** stock or AI-generated placeholder photos masquerading as real hardware/field work — use flat `#22182C` or clean instrument graphics until your own real photograph drops in.
- **NO** standard emojis as UI icons (use `1.5px` stroke icons, typographic marks `→`, `●`, `×`, registration marks `+`, or BGA nodes).
- **NO** AI buzzword clichés (“Elevate”, “Unleash”, “Revolutionize”, “Seamless”, “Next-Gen”, “Vibe-Coding”).

### E. Semantic Design Tokens

```json
{
  "surface": {
    "canvas": "#F7F6F2",
    "paper": "#FFFFFF",
    "inverted": "#22182C",
    "hairline": "rgba(34, 24, 44, 0.14)",
    "inverted_hairline": "rgba(247, 246, 242, 0.16)"
  },
  "ink": {
    "primary": "#22182C",
    "secondary": "#554A61",
    "inverted": "#F7F6F2",
    "inverted_secondary": "rgba(247, 246, 242, 0.68)"
  },
  "signal": {
    "hardware_power": "#FFB703",
    "hardware_power_text": "#9E6B00",
    "biodiversity_field": "#00A859",
    "agentic_ai": "#0077E6",
    "agentic_ai_inverted": "#4DA6FF"
  },
  "gradient": {
    "signal_spectrum": "linear-gradient(90deg, #FFB703 0%, #00A859 50%, #0077E6 100%)"
  },
  "typography": {
    "display": "'Sora', system-ui, sans-serif",
    "body": "'IBM Plex Sans', system-ui, sans-serif",
    "mono": "'Fira Code', ui-monospace, monospace"
  },
  "geometry": {
    "radius_container": "2px",
    "border_width": "1px",
    "grid_dot_spacing": "24px"
  },
  "motion": {
    "easing": "cubic-bezier(0.22, 1, 0.36, 1)",
    "duration_ui": "220ms",
    "duration_trace": "1200ms"
  }
}
```

---

## 5. S+ No-Card Keynote Architecture (`presentation/`)

- **STRICT NO-CARD POLICY:** No white boxes, no KPI cards, no bordered bullet lists. Max 1 core idea (≤ 25 words body copy) per slide.
- **Contrast Rhythm:** Never more than 2 light slides in a row. Alternate full-bleed real photo, light editorial (`#F7F6F2`), and dark instrument (`#22182C`).
- **Motion = Signal Flow:** Strictly use `cubic-bezier(0.22, 1, 0.36, 1)` (`220ms` UI/state transitions, `1200ms` SVG trace draw-in). Never use `ease-in-out`, spring, or bounce curves.
- **5 Slide Archetypes:**
  1. **Full-Bleed Reality** — Edge-to-edge real photo + directional scrim + free `Sora 800` headline + minimal `Fira Code` HUD.
  2. **Monumental Metric** — Giant number (`200–250px`, state change `103 °C -> 38 °C`) + asymmetric editorial context column.
  3. **Live Scope / Real Trace** — Dark `#22182C` PPK2 log-scale instrument with real graticule, cursors (`Δt`), and data-anchored callouts.
  4. **Animated System Trace** — Open 45°-mitered PCB silkscreen SVG (`U1..U4`) with `<animateMotion>` pulses + bare step-by-step agent log.
  5. **Hard Split (50 / 50)** — 50% edge-to-edge real photo + 50% calm `#F7F6F2` editorial space.

---

## 6. Photo & Thumbnail Formula

Formula: **Your own real photo + neutral directional scrim + free `Sora 800` headline (no box) + honest `Fira Code` telemetry**.  
Keep the bottom-right `260×84px` clear on YouTube thumbnails for the duration badge.

---

## 7. Assets & Reusable Templates

### SVG Brand Marks (`trmk-brand-kit/`) — Always embed the real SVG, never recreate with CSS shapes
- **[Branching K Wordmark](trmk-brand-kit/trmk-wordmark-branching-k.svg)** — Header, cover mastheads, banners, and slide footers (wide horizontal lockup; never squeeze into tiny square slots).
- **[BGA-to-Spectrogram Emblem](trmk-brand-kit/trmk-bga-spectrogram-emblem.svg)** — Hero panels, closing slides, and stickers.
- **[Chip-Waveform Icon](trmk-brand-kit/trmk-chip-waveform-icon.svg)** — Favicon, social avatars, and compact corner bugs.

### Reusable Templates
- `banners/` — Social masthead templates (LinkedIn, X/Twitter)
- `thumbnails/` — YouTube thumbnail template
- `stickers/` — Sticker SVGs & print sheets
- `presentation/` — S+ No-Card slide deck template ([details](presentation/README.md))
