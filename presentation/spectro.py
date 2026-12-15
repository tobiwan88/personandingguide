"""Synthetic dawn-chorus spectrogram (numpy STFT) -> halftone dots. Synthetic example, not a field recording."""
import numpy as np
FS = 24000
def synth(dur=14.0, seed=3):
    rng = np.random.default_rng(seed)
    n = int(FS * dur); t = np.arange(n) / FS; x = np.zeros(n)
    def sweep(t0, d, f0, f1, vib=0, vibf=30, amp=1.0, harm=(1, .35, .12)):
        i0, i1 = int(t0 * FS), min(n, int((t0 + d) * FS)); tt = np.arange(i1 - i0) / FS
        u = tt / d; f = f0 + (f1 - f0) * u + vib * np.sin(2 * np.pi * vibf * tt)
        ph = 2 * np.pi * np.cumsum(f) / FS; env = np.sin(np.pi * u) ** 0.8
        x[i0:i1] += amp * env * sum(a * np.sin(h * ph) for h, a in zip(range(1, len(harm) + 1), harm))
    for k in range(5):                       # two-note 'tee-cher' phrases
        b = 0.6 + k * 2.55
        sweep(b, .16, 4300, 5200, amp=.9); sweep(b + .22, .20, 5600, 3900, amp=.9)
    for t0, f in [(2.2, 2600), (8.4, 2300)]: # flutey glides with vibrato
        sweep(t0, .9, f, f * 1.5, vib=180, vibf=18, amp=.8, harm=(1, .25))
    for k in range(9):                       # wren-like trill, each note slides down
        sweep(10.8 + k * .17, .05, 7900 - (k % 3) * 300, 6000, amp=.6, harm=(1, .2))
    for k in range(7):                       # soft low hoots
        sweep(1.0 + k * 1.9, .35, 1500, 1350, vib=25, vibf=9, amp=.7, harm=(1, .5, .2))
    for t0 in (3.9, 7.7, 12.6):              # insect buzz band
        i0 = int(t0 * FS); L = int(.9 * FS); x[i0:i0 + L] += .09 * np.sin(2 * np.pi * 7400 * np.arange(L) / FS) * (1 + np.sin(2 * np.pi * 60 * np.arange(L) / FS))
    for k in range(9):                       # short chips
        sweep(5.2 + k * .21, .05, 3400 + (k % 3) * 300, 4300, amp=.5)
    x += 0.06 * rng.standard_normal(n)       # wind / rain floor
    return x
def stft(x, nfft=1024, hop=256):
    w = np.hanning(nfft); fr = [np.abs(np.fft.rfft(x[i:i + nfft] * w)) for i in range(0, len(x) - nfft, hop)]
    S = 20 * np.log10(np.array(fr).T + 1e-6); return S  # [freq, time]
def grid(cols, rows, f_lo, f_hi, floor=0.10):
    S = stft(synth()); freqs = np.fft.rfftfreq(1024, 1 / FS)
    fsel = (freqs >= f_lo) & (freqs <= f_hi); S = S[fsel][::-1]       # high freq on top
    S = (S - np.percentile(S, 35)) / (np.percentile(S, 99.5) - np.percentile(S, 35)); S = np.clip(S, 0, 1)
    # reverb-like smear along time
    for k in range(1, 4): S[:, k:] = np.maximum(S[:, k:], S[:, :-k] * (0.78 ** k))
    # resample to cols x rows by block max-mean
    out = np.zeros((rows, cols)); fh, th = S.shape
    for r in range(rows):
        for c in range(cols):
            blk = S[int(r * fh / rows):max(int((r + 1) * fh / rows), int(r * fh / rows) + 1), int(c * th / cols):max(int((c + 1) * th / cols), int(c * th / cols) + 1)]
            out[r, c] = blk.mean() * .5 + blk.max() * .5
    out = np.clip((out - floor) / (1 - floor), 0, 1); return out
def dots(g, x0, y0, cw, ch, rmax, color, stagger=True):
    rows, cols = g.shape; s = []
    for r in range(rows):
        for c in range(cols):
            a = g[r, c]
            if a < .045: continue
            x = x0 + (c + (.5 if stagger and r % 2 else 0) + .5) * cw; y = y0 + (r + .5) * ch
            s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rmax * a ** .75:.2f}"/>')
    return f'<g fill="{color}">' + ''.join(s) + '</g>'
