# TRMK Brand Guide & Design System (V2)

Single Source of Truth für **TRMK** (`trmk.de`, YouTube, Talks, Slides, Web-Projekte und Agentic-AI-Workflows).  
Markenleitfaden für Menschen und verbindliche Anti-Slop-Spezifikation für KI-Agents.

---

## 1. Wer hinter TRMK steckt

**Tobias R.M.K. Meyer** arbeitet dort, wo Bits auf Biologie und Batteriekapazität treffen. Zwischen Oszilloskop, Mikrocontroller-Schlafströmen und Feldaufnahmen im Wald entwickelt er Edge-ML-Systeme für Biodiversität und Bioakustik – Sensorik, die draußen monatelang autark lauscht, Arten erkennt und nur das Nötigste funkt.

Gleichzeitig dokumentiert er ungeschönt den Wandel der eigenen Software- und Hardware-Entwicklung: weg vom naiven „Just build it with AI“-Prompting hin zu Agentic-AI-Workflows, die in mehreren echten Anläufen aufgebaut, verworfen, gemessen und mit echter Hardware verdrahtet werden. Kein Hochglanz-Marketing, sondern Notizen aus der Werkbank und dem Gelände.

---

## 2. Manifesto: Biodiversity, Edge ML & Agentic AI

In der Cloud ist Rechenleistung billig. Im Wald kostet jedes Milliwatt Batterielebensdauer, Gewicht und Wartung.

Wer Biodiversität messen will, kann kein Rechenzentrum an einen Baum nageln. Bioakustische Sensoren und Edge-ML-Modelle müssen auf winzigen Mikrocontrollern laufen – bei `2 µA` Schlafstrom, wechselndem Wetter und begrenztem Speicher. Genau diese harten physikalischen Grenzen sind der Kern von TRMK: **Limits sind der Ort, an dem kreative Ingenieurslösungen entstehen.**

Dasselbe Prinzip gilt für den Einsatz von KI in der Entwicklung. Ein Prompt, fertiges Produkt – das stößt bei echter Hardware sofort an Grenzen. Ein Agent kann zwar in Sekunden Firmware schreiben, merkt aber nicht, wenn ein Interrupt den Deep-Sleep blockiert. Erst über viele iterative Versuche hinweg entsteht belastbare Agentic AI: Agents, die nicht nur Code generieren, sondern gegen echte Messgeräte, Power-Profiler und Spektrogramme prüfen.

Bei TRMK zählen keine ungetesteten KI-Versprechen und keine grünen CI-Häkchen ohne Messwert. **Grüne CI-Pipelines messen keine Watt – und kein Vogelgesang wartet auf einen Cloud-Roundtrip.**

---

## 3. Die drei TRMK-Säulen & Tonalität

| Säule & Farbe | Fokus | Typische Fragestellung & Ton |
| :--- | :--- | :--- |
| **01 · Hardware & Power**<br>Marigold `#FFB703` (Text: `#9E6B00`) | Ultra-Low-Power, PCB-Design, LiPo/Solar, Energiebudgets | „Wie drücken wir den Ruhestrom von 45 µA auf 1,8 µA, bevor der Akku im Winter einbricht?“ |
| **02 · Biodiversity & Edge ML**<br>Emerald `#00A859` | Bioakustik, Spektrogramme, Modell-Quantisierung (`INT8`), Feld-Deployments | „Läuft das Audio-Modell direkt auf dem Cortex-M, und was passiert bei Regen und Windrauschen?“ |
| **03 · Agentic AI & Workflows**<br>Cobalt `#0077E6` | Robuste Agent-Loops, Hardware-in-the-Loop-Tests, echte Review-Runden | „Was nach vier gescheiterten Agent-Setups übrig blieb – und wie der Agent jetzt selbst Strom misst.“ |

### Sprach-Regeln

- **Prozess statt fertige Illusion:** Iterationen und Fehlschläge ehrlich zeigen („Versuch 1–4 sind daran gescheitert, dass…“).
- **Biologie trifft Bit-Breite:** Fachbegriffe aus Ökologie/Bioakustik (Artenvielfalt, Rufmuster, Ruf-Dichte) stehen selbstverständlich neben Hardware-Metriken (`kHz`, `INT8`, `mWh`, `SRAM`, `µA`).
- **Messwert vor Meinung:** Behauptungen über Firmware, Modelle oder Agents werden mit echten Messwerten, Spektrogrammen oder Logs belegt.
- **Sprach-Trennung:** Fließtext auf Deutsch oder Englisch je nach Kontext; Telemetrie-Tags, Pin-Labels und Diagramm-Keys immer einheitlich Englisch/Uppercase (`SLEEP_UA`, `CONF: 0.94`, `ITER_04`).

---

## 4. Verbindliches Design-System & Anti-Slop-Architektur

### A. Farbsystem (Geschlossenes 3-Signalfarben-System, STRICT)

- **Dosierung:** 90 % neutral (`#F7F6F2`, `#FFFFFF`, `#22182C`), max. 10 % Signalfarbe, max. 1 primäre Säulenfarbe pro Modul/Sektion.
- **Marigold-Kontrast-Regel (STRICT):** `#FFB703` **NIEMALS** als Textfarbe oder `1px`-Linie auf hellem Grund (`#F7F6F2`/`#FFFFFF`) verwenden. Für Text-Labels der Säule 01 immer `hardware_power_text: #9E6B00` nutzen. `#FFB703` nur für Flächen, Balken, Nodes oder Badges mit `#22182C`-Text.
- **Einziger erlaubter Gradient:** `linear-gradient(90deg, #FFB703 0%, #00A859 50%, #0077E6 100%)` — reserviert ausschließlich für Spektrogramme, Telemetrie-Plots, Brand-Marks und feine `2px`-Trennlinien.

### B. Typografie

- **Display / Headlines:** `'Sora', system-ui, sans-serif` (`800`, `letter-spacing: -0.03em`)
- **Body:** `'IBM Plex Sans', system-ui, sans-serif`
- **Code / Telemetrie / Labels:** `'Fira Code', ui-monospace, monospace` (mit Ligaturen `->`, `!=`, `>=`)

### C. Anti-Boring & Layout-Regeln (Web, Guide, Previews)

- **Domain-Metapher statt SaaS-Template:** Gestalte Interfaces wie ein präzises Werkzeug, Field-Manual oder Labor-Instrument (Oszilloskop / PCB-Silkscreen / Messprotokoll).
- **Proof-of-Work UI:** Ersetze statische Feature-Listen wo möglich durch kleine, funktionale Interaktionen (Live-Rechner, Zustands-Toggle, Filter, Daten-Trace) statt rein dekorativer Animationen.
- **KEINE 3-Spalten-SaaS-Feature-Karten unter dem Hero.** Nutze stattdessen ein asymmetrisches Editorial-Grid (`1fr / 2fr` oder `5 / 7`), klare Sektions-Marker (`§ 01`, `01 //`), offene Trennlinien (`1px solid rgba(34, 24, 44, 0.14)`) und großzügigen Weißraum.
- **KEINE Box-in-Box-Verschachtelungen und KEINE gerahmten Tag-Pills.** Maximal 1 Rahmen-Ebene (`0px`–`4px`); im Zweifel Rahmen weglassen, Typografie direkt auf den Canvas setzen und Status/Kategorien als bare `Fira Code`-Labels mit `6px`-Farbpunkt darstellen.
- **Typografische Anker statt KPI-Kästchen:** Echte Messwerte (`2.03 µA`, `103 °C`, `38 KB`) groß und frei (`64px+`) direkt auf den Canvas setzen statt in kleine graue Kästchen.
- **Kontrast-Rhythmus:** Wechsel zwischen offenen hellen Editorial-Sektionen (`#F7F6F2`), vollflächigen Kontrast-Sektionen (`#22182C` für Messdaten/Code/Agent-Logs) und Vollbild-Foto-Bereichen.
- **Punktraster-Pattern (optional, subtil):** `radial-gradient(rgba(34, 24, 44, 0.14) 1px, transparent 1px)` mit `background-size: 24px 24px`.

### D. TRMK Anti-Slop Rules (STRICT)

- **KEINE** lila/pink/cyan Neon-Gradients, Glow-Effekte oder Glassmorphismus-Overkill (Verläufe nutzen ausschließlich `Marigold #FFB703 -> Emerald #00A859 -> Cobalt #0077E6`).
- **KEINE** abgerundeten SaaS-Karten (`rounded-xl` / `rounded-2xl` / `18px`), **KEINE** gerahmten Pill-Badges und **KEINE** Drop-Shadows (`shadow-lg`).
- **KEINE** Standard-Emojis als UI-Icons (nutze lineare `1.5px`-Vektor-Icons wie Lucide/Phosphor, typografische Zeichen `→`, `●`, `×`, Passermarken `+` oder BGA-Nodes).
- **KEINE** generischen AI-Floskeln („Elevate“, „Unleash“, „Revolutionize“, „Seamless“, „Next-Gen“, „Vibe-Coding“).
- **KEINE** dunklen „Hacker-Terminal“-Hintergründe als Standard; Basis ist immer der helle Tageslicht-Canvas (`#F7F6F2`), mit `#22182C` gezielt als Messgerät-/Code-Kontrast.

### E. Semantische Design-Tokens

```json
{
  "surface": {
    "canvas": "#F7F6F2",
    "paper": "#FFFFFF",
    "inverted": "#22182C",
    "hairline": "rgba(34, 24, 44, 0.14)"
  },
  "ink": {
    "primary": "#22182C",
    "secondary": "#554A61",
    "inverted": "#F7F6F2"
  },
  "signal": {
    "hardware_power": "#FFB703",
    "hardware_power_text": "#9E6B00",
    "biodiversity_field": "#00A859",
    "agentic_ai": "#0077E6"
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
  }
}
```

---

## 5. S+ No-Card Keynote-Architektur (`presentation/`)

- **STRICT NO-CARD POLICY:** Keine weißen Boxen, keine KPI-Karten, keine umrahmten Bullet-Listen auf Folien. Maximal 1 Kernaussage (≤ 25 Wörter Fließtext) pro Folie.
- **Kontrast-Dramaturgie:** Niemals mehr als 2 helle Folien hintereinander. Wechsel zwischen Vollbild-Foto, hellem Editorial (`#F7F6F2`) und dunklem Messgerät-Modus (`#22182C`).
- **5 verbindliche Slide-Archetypen:**
  1. **Full-Bleed Reality:** 100 % randloses Vollbild-Foto + weicher Scrim (`linear-gradient(to top, rgba(34,24,44,0.85), transparent)`), große `Sora 800`-Headline und feines `Fira Code`-HUD.
  2. **Monumental Metric:** Gigantische Kennzahl (`140–220px`, animierter Zustandswechsel z. B. `103 °C -> 38 °C` oder `2.03 µA`) frei auf dem Canvas + genau 1 Satz Kontext.
  3. **Live Scope / Real Trace:** Dunkler `#22182C`-Canvas wie ein echtes Messgerät (PPK2-Stromkurve / Spektrogramm), SVG `stroke-dashoffset`-Zeichnung + präzise `PEAK`/`SLEEP`-Callouts.
  4. **Animated System Trace:** Offenes SVG-Diagramm (Leiterbahn-Optik / `CODE -> FLASH -> MEASURE -> FIX`) mit animierten Signal-Impulsen (`<animateMotion>`) und Fragment-Steps (`ArrowRight`/`ArrowLeft`).
  5. **Hard Split (50 / 50):** Eine Hälfte 100 % randloses Foto ohne Margin/Border, andere Hälfte ruhiger `#F7F6F2`-Editorial-Raum mit einer starken These.
- **Animation = Signalfluss:** Technisch-präzises Easing (`cubic-bezier(0.22, 1, 0.36, 1)`), keine Bounce- oder Zoom-Effekte.

---

## 6. Foto-, Visual- & Thumbnail-Konzept

Formel: **Vollflächiges physisches Foto + Scrim + freie Typografie + echtes Telemetrie-Overlay**.

- **Biodiversity × Edge ML (Feld-Motive):** Nahaufnahmen von wetterfesten Sensor-Knoten an Baumrinde oder im Moos + eingeblendetes 3-Farben-Spektrogramm (`#FFB703 -> #00A859 -> #0077E6`) und `Fira Code`-Labels (`CONF: 0.94 // PARUS_MAJOR`, `RAM: 38 KB // INT8`).
- **Werkbank × Agentic AI (Labor-Motive):** Makro/Top-Down von Platine, Messspitzen oder Wärmebild + echter Agent-Loop (`AGENT_ITER_04 -> FLASH -> MEASURE_UA -> PASS`).
- **YouTube-Thumbnails („Honest Bench Spoiler“):**
  - **Basis:** Vollflächiges Foto/Makro/Wärmebild mit gezieltem Scrim (kein steriler weißer Split-Screen).
  - **Oben links:** Ehrliches `Fira Code`-Telemetrie-Label (`2.03 µA // EDGE ML IM WALD` oder `ITER_04 // AGENT + OSZI`).
  - **Headline:** Große, freie `Sora 800`-Headline (max. 4 Wörter, **ohne** einsperrenden Kasten).
  - **Overlay:** Echte Messkurve oder Spektrogramm im 3-Farben-Spektrum.

---

## 7. Marken-Assets & wiederverwendbare Templates

- `trmk-brand-kit/` — [Branching K Wordmark](trmk-brand-kit/trmk-wordmark-branching-k.svg), [BGA-to-Spectrogram Emblem](trmk-brand-kit/trmk-bga-spectrogram-emblem.svg), [Chip-Waveform Icon](trmk-brand-kit/trmk-chip-waveform-icon.svg)
- `banners/` — Social-Banner-Templates (X/Twitter, LinkedIn)
- `thumbnails/` — YouTube-Thumbnail-Template („Honest Bench Spoiler“)
- `stickers/` — Sticker-SVGs und Druckbögen
- `presentation/` — S+ No-Card Slide-Deck-Template ([Details](presentation/README.md))
