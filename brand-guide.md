# TRMK Brand Guide & Design System

Single Source of Truth für **TRMK** (`trmk.de`, YouTube, Talks, Slides, Web-Projekte und Agentic-AI-Workflows).  
Dieses Dokument ist gleichzeitig Markenleitfaden für Menschen und maschinenlesbare Anti-Slop-Spezifikation für KI-Agents.

---

## 1. Wer hinter TRMK steckt

Ein kurzer, ehrlicher Steckbrief für `trmk.de`, YouTube-Kanalinfos und Talk-Bios – ohne Lebenslauf-Floskeln, sondern über die tatsächliche Arbeitsweise:

> **Tobias R.M.K. Meyer** arbeitet dort, wo Bits auf Biologie und Batteriekapazität treffen. Zwischen Oszilloskop, Mikrocontroller-Schlafströmen und Feldaufnahmen im Wald entwickelt er Edge-ML-Systeme für Biodiversität und Bioakustik – Sensorik, die draußen monatelang autark lauscht, Arten erkennt und nur das Nötigste funkt.
>
> Gleichzeitig dokumentiert er ungeschönt den Wandel der eigenen Software-Entwicklung: weg vom naiven „Just build it with AI“-Prompting hin zu Agentic-AI-Workflows, die in mehreren echten Anläufen aufgebaut, verworfen, gemessen und mit echter Hardware verdrahtet werden. Kein Hochglanz-Marketing, sondern Notizen aus der Werkbank und dem Gelände.

---

## 2. Manifesto: Biodiversity, Edge ML & Agentic AI

In der Cloud ist Rechenleistung billig. Im Wald kostet jedes Milliwatt Batterielebensdauer, Gewicht und Wartung.

Wer Biodiversität messen will, kann kein Rechenzentrum an einen Baum nageln. Bioakustische Sensoren und Edge-ML-Modelle müssen auf winzigen Mikrocontrollern laufen – bei `2 µA` Schlafstrom, wechselndem Wetter und begrenztem Speicher. Genau diese harten physikalischen Grenzen sind der Kern von TRMK: **Limits sind der Ort, an dem kreative Ingenieurslösungen entstehen.**

Dasselbe Prinzip gilt für den Einsatz von KI in der Entwicklung. Die Phase von „Just build it with AI“ – ein Prompt, fertiges Produkt – stößt bei echter Hardware sofort an Grenzen. Ein Agent kann zwar in Sekunden Firmware schreiben, merkt aber nicht, wenn ein Interrupt den Deep-Sleep blockiert. Erst über viele iterative Versuche hinweg entsteht belastbare Agentic AI: Agents, die nicht nur Code generieren, sondern gegen echte Messgeräte, Power-Profiler und Spektrogramme prüfen.

Bei TRMK zählen keine ungetesteten KI-Versprechen und keine grünen CI-Häkchen ohne Messwert. **Grüne CI-Pipelines messen keine Watt – und kein Vogelgesang wartet auf einen Cloud-Roundtrip.**

---

## 3. Die drei TRMK-Säulen & Tonalität

Jedes Thema auf `trmk.de`, YouTube und in Talks lässt sich sauber in eine von drei Säulen einordnen, die direkt mit den drei Signalfarben verknüpft sind:

| Säule & Farbe | Fokus | Typische Fragestellung & Ton |
| :--- | :--- | :--- |
| **01 · Hardware & Power**<br>Marigold `#FFB703` | Ultra-Low-Power, PCB-Design, LiPo/Solar, Energiebudgets | „Wie drücken wir den Ruhestrom von 45 µA auf 1,8 µA, bevor der Akku im Winter einbricht?“ |
| **02 · Biodiversity & Edge ML**<br>Emerald `#00A859` | Bioakustik, Spektrogramme, Modell-Quantisierung (`INT8`), Feld-Deployments | „Läuft das Audio-Modell direkt auf dem Cortex-M, und was passiert bei Regen und Windrauschen?“ |
| **03 · Agentic AI & Workflows**<br>Cobalt `#0077E6` | Vom „Just build it“-Hype zu robusten Agent-Loops, Hardware-in-the-Loop-Tests | „Was nach fünf gescheiterten Agent-Setups übrig blieb – und wie der Agent jetzt selbst Strom misst.“ |

### Sprach-Regeln

- **Prozess statt fertige Illusion:** Bei Agentic AI nicht nur das Endergebnis zeigen, sondern die Iterationen („Versuch 1–4 sind daran gescheitert, dass…“). Das unterscheidet TRMK sofort vom generischen AI-Hype.
- **Biologie trifft Bit-Breite:** Fachbegriffe aus Ökologie/Bioakustik (Artenvielfalt, Rufmuster, Ruf-Dichte) stehen selbstverständlich neben Hardware-Metriken (`kHz`, `INT8`, `mWh`, `SRAM`, `µA`).
- **Messwert vor Meinung:** Behauptungen über Firmware, Modelle oder Agents werden mit echten Messwerten, Spektrogrammen oder Logs belegt.

---

## 4. Anti-Slop-Architektur & Design-System

Diese Sektion definiert das visuelle System so präzise, dass KI-Agents bei Webseiten, Diagrammen, Slides und Thumbnails keine generischen SaaS- oder „AI-Standard“-Muster erzeugen.

### A. Design-Vokabular (statt „modern & clean“)

- **Layout-Struktur:** Swiss International Grid kombiniert mit PCB-Silkscreen-Ästhetik – sichtbare `1px`-Haarlinien (`rgba(34, 24, 44, 0.14)`), präzise Kanten (`0px` bis max. `4px` Radius statt `18px` SaaS-Bubbles), technische Passermarken (`+`) an Modul-Ecken und ein subtiles `24px`-Punktraster auf dem Papier-Canvas (`#F7F6F2`).
- **Typografie:**
  - **Display / Headlines:** `Sora` (`800`, `letter-spacing: -0.03em`) für klare, straffe Aussagen.
  - **Body:** `Inter` für gut lesbaren Fließtext.
  - **Code / Telemetrie / Labels:** `Fira Code` mit Ligaturen (`->`, `!=`, `>=`) für Telemetrie, Hardware-Pins, Agent-States und Biodiversitäts-Metadaten.
- **Flächen & Tiefe:** Kein `box-shadow`-Nebel. Trennung entsteht über `1px`-Rahmen, feine Raster-Hintergründe und harte Farbakzente.

### B. TRMK Anti-Slop Rules (STRICT)

- **KEINE** lila/pink/cyan Neon-Gradients (kein `#FF5D8F` oder `#00A6FB`; Verläufe nutzen ausschließlich `Marigold #FFB703 -> Emerald #00A859 -> Cobalt #0077E6`).
- **KEINE** abgerundeten SaaS-Karten (`rounded-2xl` / `18px`) und **KEINE** Drop-Shadows (`shadow-lg`). Maximal `4px` Radius für Badges, `0px–2px` für Container.
- **KEINE** Standard-Emojis als UI-Icons (nutze lineare `1.5px`-Vektor-Icons, Passermarken `+` oder BGA-Nodes).
- **KEINE** generischen AI-Floskeln („Unleash“, „Revolutionize“, „Seamless“, „Just build it with AI“ ohne kritische Einordnung).
- **KEINE** dunklen „Hacker-Terminal“-Hintergründe als Standard; Basis ist immer der helle Tageslicht-Canvas (`#F7F6F2`).

### C. Semantische Design-Tokens

```json
{
  "surface": {
    "canvas": "#F7F6F2",
    "paper": "#FFFFFF",
    "hairline": "rgba(34, 24, 44, 0.14)"
  },
  "ink": {
    "primary": "#22182C",
    "secondary": "#554A61"
  },
  "signal": {
    "hardware_power": "#FFB703",
    "biodiversity_field": "#00A859",
    "agentic_ai": "#0077E6"
  },
  "gradient": {
    "signal_spectrum": "linear-gradient(90deg, #FFB703 0%, #00A859 50%, #0077E6 100%)"
  },
  "typography": {
    "display": "Sora",
    "body": "Inter",
    "mono": "Fira Code"
  },
  "geometry": {
    "radius_container": "2px",
    "radius_tag": "4px",
    "border_width": "1px",
    "grid_dot_spacing": "24px"
  }
}
```

---

## 5. Foto-, Visual- & Thumbnail-Konzept

Jedes Visual verbindet Feld/Biodiversität, Werkbank/Edge ML und Agentic AI über die Formel: **Physisches Foto + Telemetrie-Overlay**.

- **Biodiversity × Edge ML (Feld-Motive):**
  Nahaufnahmen von wetterfesten Sensor-Knoten an Baumrinde, im Moos oder auf einer Streuobstwiese – kombiniert mit einem eingeblendeten 3-Farben-Spektrogramm (`#FFB703 -> #00A859 -> #0077E6`) und `Fira Code`-Labels wie `CONF: 0.94 // PARUS_MAJOR` oder `RAM: 38 KB // INT8`.
- **Werkbank × Agentic AI (Labor-Motive):**
  Top-Down-Aufnahme von Mikrocontroller, Power-Profiler und Notizbuch, überlagert mit einem echten Agent-Loop-Diagramm (z. B. `AGENT_ITER_04 -> FLASH -> MEASURE_UA -> PASS`) statt abstrakter Gehirn- oder Roboter-Grafiken.
- **YouTube-Thumbnails („Honest Bench Spoiler“):**
  - **Ecke oben links:** Ehrlicher Telemetrie-Status (`5 VERSUCHE // AGENT + OSZI` oder `2.03 µA // EDGE ML IM WALD`).
  - **Hauptbild:** Echtes Objekt (Sensor im Moos oder Platine an Messspitzen) + eingeblendete Messkurve / Spektrogramm.
  - **Headline (`Sora 800`, max. 4 Wörter, scharfe `2px`-Box):** z. B. „WARUM VIBE-CODING AM CHIP SCHEITERT“ oder „EDGE ML IM WALD“.

---

## 6. Marken-Assets & wiederverwendbare Templates

### SVG-Marken (`trmk-brand-kit/`)
- [Branching K Wordmark](trmk-brand-kit/trmk-wordmark-branching-k.svg) — Wortmarke für Header, Cover und Slides
- [BGA-to-Spectrogram Emblem](trmk-brand-kit/trmk-bga-spectrogram-emblem.svg) — Emblem zwischen Chip-Footprint und Bioakustik-Spektrogramm
- [Chip-Waveform Icon](trmk-brand-kit/trmk-chip-waveform-icon.svg) — Kompaktes Icon für Avatare, Favicons und Badges

### Templates im Repository
- `banners/` — Social-Banner-Templates (X/Twitter, LinkedIn)
- `thumbnails/` — YouTube-Thumbnail-Template
- `stickers/` — Sticker-SVGs und Druckbögen
- `presentation/` — Interaktives Slide-Deck-Template ([Details](presentation/README.md))
