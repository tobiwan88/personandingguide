# TRMK · S+ No-Card Presentation Template (`1920×1080`)

Keynote-Architektur für technische Talks ohne Karten-Slop.

## Regeln (STRICT)
- **No-Card Policy:** Keine weißen Boxen, keine KPI-Karten, keine umrahmten Bullet-Listen. Maximal 1 Kernaussage (≤ 25 Wörter Fließtext) pro Folie.
- **Kontrast-Dramaturgie:** Niemals mehr als 2 helle Folien hintereinander. Wechsel zwischen Vollbild-Foto, hellem Editorial (`#F7F6F2`) und dunklem Messgerät-Modus (`#22182C`).
- **Animation = Signalfluss:** Technisch-präzises Easing (`cubic-bezier(0.22, 1, 0.36, 1)`), keine Bounce- oder Zoom-Effekte.

## Die 5 Slide-Archetypen
1. **Full-Bleed Reality** — Randloses Vollbild-Foto + weicher Scrim (`linear-gradient(to top, rgba(34,24,44,0.85), transparent)`), große `Sora 800`-Headline und `Fira Code`-HUD.
2. **Monumental Metric** — Gigantische Kennzahl (`160–200px`, animierter Zustandswechsel `103 °C -> 38 °C` per Fragment-Step) frei auf dem Canvas + 1 Satz Kontext.
3. **Live Scope / Real Trace** — Dunkler `#22182C`-Messgerät-Canvas mit PPK2-Stromkurve aus JSON-Datenarray, SVG `stroke-dashoffset`-Zeichnung und `PEAK`/`SLEEP`-Callouts.
4. **Animated System Trace** — Offenes PCB-Leiterbahn-SVG (`CODE -> FLASH -> MEASURE -> FIX`) mit animierten `<animateMotion>`-Signalimpulsen und Fragment-Steps (`opacity: 0.2` für inaktive Pfade).
5. **Hard Split (50 / 50)** — 50 % randloses Foto ohne Margin/Border + 50 % ruhiger `#F7F6F2`-Editorial-Raum mit einer starken These.

## Steuerung
| Taste | Aktion |
| :--- | :--- |
| `ArrowRight` / `Space` | Nächster Fragment-Step oder nächste Folie |
| `ArrowLeft` | Vorheriger Fragment-Step oder vorherige Folie |
| `Home` / `End` | Erste / letzte Folie |
