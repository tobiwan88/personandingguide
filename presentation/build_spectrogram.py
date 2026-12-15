"""Injects inline halftone spectrogram plates into index.html (cover + slide 5). Run from presentation/."""
import re, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from spectro import grid, dots
html = pathlib.Path(__file__).parent / 'index.html'
s = html.read_text()
def plate(w, h, cols, rows, f_lo, f_hi, color, cap, left_ticks, rmax, tcol, pad=(70, 24, 56, 8)):
    pl, pt, pb, pr = pad; iw, ih = w - pl - pr, h - pt - pb
    g = grid(cols, rows, f_lo, f_hi); cw, ch = iw / cols, ih / rows
    ticks = ''.join(f'<text x="{pl-12}" y="{pt + ih*(1-(f-f_lo)/(f_hi-f_lo)) + 5:.0f}" text-anchor="end">{f//1000} kHz</text><path d="M{pl-6} {pt + ih*(1-(f-f_lo)/(f_hi-f_lo)):.0f}h6" />' for f in left_ticks)
    tt = ''.join(f'<text x="{pl + iw*sec/14:.0f}" y="{pt+ih+26}" text-anchor="middle">{sec} s</text><path d="M{pl + iw*sec/14:.0f} {pt+ih}v6"/>' for sec in (0, 2, 4, 6, 8, 10, 12, 14))
    return (f'<svg class="spec" viewBox="0 0 {w} {h}" role="img" aria-label="{cap}">'
            f'{dots(g, pl, pt, cw, ch, rmax, color)}'
            f'<g font-family="Fira Code, monospace" font-size="15" fill="{tcol}" stroke="{tcol}" stroke-width="1" >{ticks}{tt}</g>'
            f'<path d="M{pl} {pt}V{pt+ih}H{pl+iw}" fill="none" stroke="{tcol}" stroke-width="1"/></svg>')
cover = plate(820, 430, 190, 78, 1000, 9000, '#FFB703', 'Synthetic spectrogram, 1 to 9 kilohertz, 14 seconds', (2000, 4000, 6000, 8000), 2.0, 'rgba(239,230,214,.68)')
split = plate(1100, 960, 170, 130, 1000, 9000, '#00A859', 'Synthetic spectrogram, 1 to 9 kilohertz, 14 seconds', (2000, 4000, 6000, 8000), 3.4, 'rgba(239,230,214,.68)', pad=(84, 20, 52, 20))
for key, svg in (('COVER', cover), ('SPLIT', split)):
    s = re.sub(rf'<!--{key}-->.*?<!--/{key}-->', lambda m: f'<!--{key}-->{svg}<!--/{key}-->', s, flags=re.S)
html.write_text(s)
print(len(cover), len(split))
