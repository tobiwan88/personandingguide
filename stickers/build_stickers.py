"""Generates the one-ink sticker set + sheet. Run from repo root: python3 stickers/build_stickers.py"""
import pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / 'presentation'))
from spectro import grid, dots
INK, CAN, MG, EM, CO = '#2A1F2D', '#F3EEE4', '#FFB703', '#00A859', '#0063C2'
F = "font-family=\"'Fira Code', ui-monospace, Menlo, monospace\""
S = "font-family=\"'Sora', system-ui, sans-serif\""
N = "font-family=\"'Newsreader', Georgia, serif\" font-style=\"italic\""
GRAIN = '<defs><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .17  0 0 0 0 .12  0 0 0 0 .08  0 0 0 .9 -.15"/></filter></defs>'
def layer(name):
    s = (root / 'presentation/board' / name).read_text()
    s = re.sub(r'^.*?<svg[^>]*>', '', s, flags=re.S); s = re.sub(r'</svg>\s*$', '', s); return re.sub(r'<title>.*?</title>', '', s, flags=re.S)
DARK = {'Crabby A3 board sticker','Listen local spectrogram sticker','Agent loop sticker','TRMK wordmark sticker'}
def wrap(w, h, body, name, shape, pad=18, uid='s'):
    """shape: SVG element string (no fill) outlining the sticker in 0..w, 0..h."""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w+2*pad} {h+2*pad}" width="{w+2*pad}" height="{h+2*pad}" role="img" aria-label="{name}">
  {GRAIN}<g transform="translate({pad},{pad})">
  <g fill="#FBF8F1" stroke="#FBF8F1" stroke-width="22" stroke-linejoin="round">{shape}</g>
  <clipPath id="c-{uid}">{shape}</clipPath>
  <g clip-path="url(#c-{uid})">{body}<rect width="{w}" height="{h}" filter="url(#g)" opacity="{'.12' if name in DARK else '.38'}" style="mix-blend-mode:{'screen' if name in DARK else 'multiply'}"/></g></g></svg>
'''
out = {}
# 1 real board
cu, mask, silk, edge = (layer(f) for f in ('board-cu-top.svg', 'board-mask-top.svg', 'board-silk-top.svg', 'board-edge.svg'))
sc = 4.8; bw, bh = 65 * sc, 55 * sc
body = f'''<rect width="{bw}" height="{bh+44}" fill="{INK}"/>
<g transform="scale({sc})"><g color="{MG}" opacity=".3">{cu}</g><g color="{MG}" opacity=".62">{mask}</g><g color="#EFE6D6" opacity=".88">{silk}</g><g color="#EFE6D6" opacity=".7">{edge}</g></g>
<text x="14" y="{bh+27}" {F} font-size="12" fill="#EFE6D6" fill-opacity=".75">crabby A3 · 65 × 55 mm · 6 layers</text>'''
out['crabby-board'] = wrap(bw, bh + 44, body, 'Crabby A3 board sticker', f'<rect width="{bw}" height="{bh+44}" rx="6"/>', uid='a')
# 2 spectrogram, circular die-cut
g = grid(70, 70, 1000, 9000, floor=.10); R = 150
body = f'''<rect width="{2*R}" height="{2*R}" fill="{INK}"/>{dots(g, 18, 18, (2*R-36)/70, (2*R-36)/70, 2.5, EM)}
<text x="{R}" y="{2*R-40}" {S} font-size="30" font-weight="800" fill="#EFE6D6" text-anchor="middle" letter-spacing="-1">listen local.</text>'''
out['listen-local'] = wrap(2*R, 2*R, body, 'Listen local spectrogram sticker', f'<circle cx="{R}" cy="{R}" r="{R}"/>', uid='b')
# 3 scope sleep floor (peeled corner)
import random; random.seed(7); pts = []
for x in range(0, 330, 4):
    if 100 <= x <= 216:
        y = 96 + (14 if (x // 4) % 3 == 0 else 0) + random.uniform(-6, 6)
        if x < 112: y = 175 - (x - 100) * 6.5
    else: y = 210 + random.uniform(-1.5, 1.5)
    pts.append(f'{x} {y:.1f}')
body = f'''<rect width="330" height="270" fill="{CAN}"/><g stroke="{INK}" stroke-opacity=".12">{''.join(f'<path d="M0 {y}H330"/>' for y in range(40,270,40))}{''.join(f'<path d="M{x} 0V270"/>' for x in range(0,330,55))}</g>
<path d="M{' L'.join(pts)}" fill="none" stroke="{MG}" stroke-width="4.5"/>
<text x="18" y="254" {S} font-size="44" font-weight="800" fill="{INK}" letter-spacing="-2">≈ 2 <tspan {F} font-size="20" font-weight="500" fill="#8A5D00">µA</tspan></text>
<text x="226" y="254" {F} font-size="12" fill="#6B5F5A" text-anchor="end">sleep floor</text>
<text x="312" y="30" {F} font-size="11" fill="#6B5F5A" text-anchor="end">illustrative profile</text>'''
out['sleep-floor'] = wrap(330, 270, body, 'Sleep floor sticker', '<rect width="330" height="270" rx="3"/>', uid='c')
# 4 agent log (illustrative), clipped corner
body = f'''<rect width="330" height="230" fill="{INK}"/>
<g {F} font-size="15" fill="#EFE6D6"><text x="22" y="52" fill-opacity=".55">1  sleep 45.2 µA</text><path d="M20 47H190" stroke="#E0976A" stroke-width="2"/>
<text x="22" y="82" fill-opacity=".55">2  sleep 11.8 µA</text><path d="M20 77H190" stroke="#E0976A" stroke-width="2"/>
<text x="22" y="112" fill-opacity=".55">3  DRC 0.12 mm</text><path d="M20 107H178" stroke="#E0976A" stroke-width="2"/>
<text x="22" y="152" fill="#4DA6FF" font-weight="600">4  sleep 2.03 µA</text></g>
<path d="M20 166H300" stroke="#4DA6FF" stroke-width="2"/>
<text x="22" y="204" {N} font-size="28" fill="#E0976A">three tries.</text>
<text x="308" y="208" {F} font-size="11" fill="#EFE6D6" fill-opacity=".6" text-anchor="end">illustrative loop</text>'''
out['agent-loop'] = wrap(330, 230, body, 'Agent loop sticker', '<path d="M0 0H300L330 30V230H0Z"/>', uid='d')
# 5 label tape
body = f'''<rect width="440" height="84" fill="#EADFC8"/>
<text x="22" y="36" {F} font-size="20" font-weight="600" fill="{INK}" letter-spacing=".5">crabby A3 · rev A3</text>
<text x="22" y="62" {F} font-size="13" fill="#6B5F5A">ESP32-S3 · 6 layers · 65 × 55 mm</text>'''
out['label-tape'] = wrap(440, 84, body, 'Crabby A3 label tape sticker', '<rect width="440" height="84" rx="2"/>', uid='e')
# 6 wordmark (real brand-kit SVG, inverted)
_wm = (root / 'trmk-brand-kit/trmk-wordmark-mono.svg').read_text()
_wm = re.sub(r'^.*?<svg[^>]*>', '', _wm, flags=re.S); _wm = re.sub(r'</svg>\s*$', '', _wm).replace('#2A1F2D', '#EFE6D6').replace('fill="#F3EEE4"', 'fill="#2A1F2D"')
_wm = re.sub(r'<defs>.*?</defs>', '', _wm, flags=re.S)
_wm = _wm.replace('class="ink"', 'fill="#EFE6D6"').replace('class="node-warm"', 'fill="#FFB703"').replace('class="node-bio"', 'fill="#FFB703"').replace('class="node-cool"', 'fill="#FFB703"')
_wm = re.sub(r'class="trace-(warm|bio|cool)"', 'stroke="#FFB703"', _wm)
body = f'''<rect width="440" height="150" fill="{INK}"/>
<g transform="translate(26 -6) scale(.62)">{_wm}</g>
<text x="30" y="132" {F} font-size="12" fill="#EFE6D6" fill-opacity=".7">field &amp; bench</text>'''
out['wordmark'] = wrap(440, 150, body, 'TRMK wordmark sticker', '<path d="M24 0H440V150H0V24Z"/>', uid='f')
for k, v in out.items(): (root / f'stickers/sticker-{k}.svg').write_text(v)
for old in root.glob('stickers/sticker-*.svg'):
    if old.stem.replace('sticker-', '') not in out: old.unlink()
def inl(k, x, y, rot):
    return f'<div class="s" style="left:{x}px;top:{y}px;transform:rotate({rot}deg)">{out[k]}</div>'
GR = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .17  0 0 0 0 .12  0 0 0 0 .08  0 0 0 .9 -.15'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/><title>TRMK · Sticker Sheet</title>
<link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Newsreader:ital,wght@1,400&family=IBM+Plex+Sans:wght@400&family=Sora:wght@800&display=swap" rel="stylesheet"/>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1400px;height:940px;overflow:hidden;background:#F3EEE4;position:relative;font-family:'IBM Plex Sans',sans-serif;color:#2A1F2D}}
body::after{{content:'';position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.3;background-image:{GR}}}
.s{{position:absolute;transform-origin:center}} .s svg{{display:block}}
.h{{position:absolute;left:56px;top:46px;font-size:16px;color:#6B5F5A}}
.h b{{font-family:'Sora';font-weight:800;font-size:46px;letter-spacing:-.04em;display:block;margin-bottom:8px;color:#2A1F2D}}
.note{{position:absolute;left:520px;top:62px;font-family:'Newsreader',serif;font-style:italic;font-size:34px;color:#B5653A;transform:rotate(-3deg)}}
</style></head><body>
<div class="h"><b>Sticker sheet 01</b>One ink per sticker, die-cut matte vinyl</div>
{inl('crabby-board',56,170,-3)}
{inl('listen-local',470,110,4)}
{inl('sleep-floor',900,140,-4)}
{inl('agent-loop',538,560,1.5)}
{inl('label-tape',36,640,-1.5)}
{inl('wordmark',914,640,2).replace('rotate(2deg)','rotate(2deg) scale(.92)')}
</body></html>'''
(root / 'stickers/sticker-sheet.html').write_text(html)
