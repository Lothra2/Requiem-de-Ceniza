"""Lámina de las obras de la orquesta (las que tocó t4170_obras.cjs): el rollo de notas por instrumento con las partes, el espectro y el volumen (LUFS cada 0,4 s) en el tiempo, y la cuenta de roces de
medio tono entre la melodía y las voces sostenidas.   python3 juego/herramientas/t4171_obras.py <id,id,...> [salida.png]"""
import sys, wave, re, numpy as np
from scipy.signal import lfilter, spectrogram
from PIL import Image, ImageDraw, ImageFont
D = '/tmp/requiem-pruebas/sonidos/obras/'; ids = sys.argv[1].split(','); sal = sys.argv[2] if len(sys.argv) > 2 else D + 'lamina.png'
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11); W, H1, H2, H3 = 1500, 190, 150, 70
COL = {'violin': '#ffd070', 'violines': '#e8a840', 'violas': '#c88838', 'chelos': '#b06830', 'contrabajo': '#804820', 'flauta': '#80e0c0', 'fagot': '#60a080', 'trompas': '#e0c0ff', 'trombones': '#b080e0', 'arpa': '#80b0ff', 'glock': '#d0f0ff', 'pad': '#806840', 'coro': '#d07090', 'campana': '#ffffff'}
def k(x, sr): # (ponderación K aproximada)
    from math import pi, tan, sqrt
    def shelf(f, g, q): A = 10 ** (g / 40); w = 2 * pi * f / sr; c, s = np.cos(w), np.sin(w); al = s / (2 * q); b = [A * ((A + 1) + (A - 1) * c + 2 * sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * sqrt(A) * al)]; a = [(A + 1) - (A - 1) * c + 2 * sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * sqrt(A) * al]; return np.array(b) / a[0], np.array(a) / a[0]
    def hpf(f, q): w = 2 * pi * f / sr; c, s = np.cos(w), np.sin(w); al = s / (2 * q); return np.array([(1 + c) / 2, -(1 + c), (1 + c) / 2]) / (1 + al), np.array([1, -2 * c / (1 + al), (1 - al) / (1 + al)])
    b, a = shelf(1681, 4, .707); x = lfilter(b, a, x); b, a = hpf(38, .5); return lfilter(b, a, x)
filas = []
for id in ids:
    w = wave.open(D + id + '.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768; w.close(); T = len(x) / sr; px = W / T
    n = int(.4 * sr); y = [k(x[:, c], sr) for c in (0, 1)]; e = sum(q ** 2 for q in y); m = len(e) // n; L = -.691 + 10 * np.log10(e[:m * n].reshape(m, n).mean(1) + 1e-12); vivo = L[L > -60]; tot = -.691 + 10 * np.log10(np.mean(10 ** ((vivo + .691) / 10))) if len(vivo) else -99
    im = Image.new('RGB', (W, H1 + H2 + H3 + 16), '#0c0c10'); d = ImageDraw.Draw(im); ev = [l.split(' ', 1) for l in open(D + id + '.txt')]; bpm = None
    for t, s in ev:
        if s.startswith('['): d.line([(float(t) * px, 16), (float(t) * px, 16 + H1)], fill='#444'); d.text((float(t) * px + 3, 18), s.strip(), fill='#aaa', font=F)
    Y = lambda mi: 16 + H1 - (mi - 28) * H1 / 76; roces = 0; mel = 0; pad = []; sosten = {}
    for i, (t, s) in enumerate(ev):
        t = float(t); s = s.strip(); q = re.match(r'(pad|coro) ([\d,]+)', s)
        if q:
            sig = next((float(a) for a, b in ev[i + 1:] if b.startswith(q[1] + ' ') or b.startswith('[')), T); l = [int(v) for v in q[2].split(',')]; sosten[q[1]] = (t, sig, l)
            for v in l: d.rectangle([t * px, Y(v) - 1, sig * px - 1, Y(v) + 1], fill=COL[q[1]])
            continue
        q = re.match(r'(\w+) (\d+) (\d+)$', s)
        if q:
            mel += 1; mi = int(q[2]); dur = int(q[3]); d.rectangle([t * px, Y(mi) - 2, t * px + max(3, dur * .5 * px), Y(mi) + 1], fill=COL.get(q[1], '#fff'))
            for a, b, l in sosten.values():
                if a <= t + .01 < b and dur >= 3 and any(abs(mi - v) % 12 in (1, 11) for v in l): roces += 1
            continue
        q = re.match(r'campana (\d+)', s)
        if q: d.ellipse([t * px - 3, Y(int(q[1])) - 3, t * px + 3, Y(int(q[1])) + 3], fill='#fff')
        elif s.startswith('color'): d.text((t * px, 16 + H1 - 13), s[6:], fill='#c06060', font=F)
    f, tt, S = spectrogram(x.mean(1), sr, nperseg=4096, noverlap=2048); S = 10 * np.log10(S + 1e-14); lf = np.geomspace(40, 12000, H2)[::-1]; idx = np.clip(np.searchsorted(f, lf), 0, len(f) - 1); ti = np.clip((np.arange(W) / W * len(tt)).astype(int), 0, len(tt) - 1); Z = np.clip((S[idx][:, ti] + 110) / 75, 0, 1)
    im.paste(Image.fromarray((np.stack([np.clip(Z * 1.6, 0, 1), np.clip(Z * 1.6 - .5, 0, 1), np.clip(.35 * Z + (Z > .85) * .6, 0, 1)], -1) * 255).astype('uint8')), (0, 16 + H1)); pts = [(i * .4 * px, 16 + H1 + H2 + H3 - np.clip((v + 60) / 50, 0, 1) * H3) for i, v in enumerate(L)]; d.line(pts, fill='#80ff80')
    for db in (-20, -30, -40, -50): yy = 16 + H1 + H2 + H3 - (db + 60) / 50 * H3; d.line([(0, yy), (W, yy)], fill='#223'); d.text((2, yy - 11), str(db), fill='#668', font=F)
    d.text((4, 2), f'{id}   {tot:.1f} LUFS   máx {L.max():.1f}   mín {np.percentile(L, 5):.1f}   notas de melodía {mel}   roces largos {roces}', fill='#fff', font=F); filas.append(im); print(f'{id:14s} {tot:6.1f} LUFS  máx {L.max():6.1f}  p5 {np.percentile(L, 5):6.1f}  mel {mel:3d}  roces {roces}')
M = Image.new('RGB', (W, sum(i.height + 6 for i in filas))); y = 0
for i in filas: M.paste(i, (0, y)); y += i.height + 6
M.save(sal); print(sal)
