"""Liquidos vivos (23 dic 2026): agua, pantano y lava en un bucle sin corte ni costura, a puntos del juego. Cada cuadro mide 320 x 80 (se repite cada 2
baldosas, bajar 80 corre 160) y van uno debajo del otro. El juego los pinta debajo del trozo del piso, que trae el agujero con su orilla y su hondura.
Uso: python3 liquidos.py hornear <carpeta>   |   python3 liquidos.py lamina <salida.png>"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from taller import oklab, de_oklab, hexa
P, W, H = 160, 320, 80
_jj, _ii = np.mgrid[0:H, 0:W]
PX, PY = _ii + .5, _jj + .5
U, V = (PY + PX / 2) / P, (PY - PX / 2) / P   # 0 a 1 por periodo
TAU = 2 * np.pi
def paso(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ondas(sem, n, ks, f, F, diag=None, vel=(1, 2)):
    """Suma de ondas viajeras que cierran en el periodo y en el bucle. diag: crestas a lo ancho de la pantalla."""
    r = np.random.default_rng(sem); h = 0; at = 0
    for _ in range(n):
        if diag: a = r.integers(*ks); b = a + r.integers(-diag, diag + 1)
        else: th = r.random() * TAU; k = r.uniform(*ks); a, b = int(round(k * np.cos(th))), int(round(k * np.sin(th)))
        am = 1 / (3 + np.hypot(a, b)); w = int(r.integers(vel[0], vel[1] + 1)) * (1 if r.random() < .5 else -1); h = h + am * np.sin(TAU * (a * U + b * V + w * f / F) + r.random() * TAU); at += am
    return h / at
def baja(a):
    """La fila de arriba de cada punto (el dibujo se repite corrido: bajar 80 corre 160)."""
    b = np.roll(a, 1, 0); b[0] = np.roll(a[-1], P); return b
def ruido_fijo(sem, ks, n=26): return ondas(sem, n, ks, 0, 1)
def caustica(f, F, esc=1, vel=(-2, -1, 1, 1), inten=.0052, sem=0.0):
    p0 = (U * esc) % 1 * TAU - 250 + sem; p1 = (V * esc) % 1 * TAU - 250 + sem * .7; i0, i1 = p0.copy(), p1.copy(); c = np.ones_like(U)
    for k in vel:
        t = TAU * f / F * k + k * 1.7; a0 = p0 + np.cos(t - i0) + np.sin(t + i1); a1 = p1 + np.sin(t - i1) + np.cos(t + i0); i0, i1 = a0, a1
        c = c + 1 / np.hypot(p0 / (np.sin(i0 + t) / inten), p1 / (np.cos(i1 + t) / inten)).clip(1e-6)
    c = c / len(vel); c = 1.17 - np.abs(c) ** 1.4; return np.clip(np.abs(c) ** 8, 0, 1)
def color(t, rampa, n=26):
    L = oklab(np.array([hexa(h) for h in rampa])); q = np.linspace(0, len(L) - 1, n); k = np.minimum(q.astype(int), len(L) - 2); g = (q - k)[:, None]; lut = np.clip(de_oklab(L[k] * (1 - g) + L[k + 1] * g), 0, 255)
    bay = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; return lut[np.clip(np.round(np.clip(t, 0, 1) * (n - 1) + bay[_jj % 4, _ii % 4]), 0, n - 1).astype(int)].astype(np.uint8)
AGUA = ['#070d11', '#0c161c', '#122128', '#1a2f37', '#254149', '#36565c', '#507376', '#7a9998', '#b4c8c3']
PANT = ['#080a06', '#0f130a', '#181e10', '#232b17', '#313a20', '#434c2c', '#59623c', '#7c8455', '#a9ac7d']
LAVA = ['#0c0605', '#1a0a07', '#33100a', '#5c1a0b', '#93300d', '#cc5512', '#f0851f', '#ffbe48', '#ffeaa0']
def agua(f, F):
    """Agua de verdad: ondas cortas con su lomo claro y su valle hondo, la red de luz del fondo que se teje y pocos destellos finos."""
    c = caustica(f, F, 1, sem=.6); c2 = caustica(f, F, 2, (1, -1, 2, -1), .0060, 3.3); h = ondas(11, 11, (6, 14), f, F, 4, (1, 2)); g = ondas(12, 16, (4, 12), f, F); g1 = ondas(12, 16, (4, 12), f - .8, F); fondo = ruido_fijo(13, (2, 9)); fino = ruido_fijo(14, (18, 34), 40)
    t = .25 + fondo * .12 + g * .20 + (g - g1) * .9 + c * .34 + c2 * .20 + fino * .05; o = h + g * .30; t = t + paso(.30, .62, o) * .24 - paso(.25, .60, -o) * .10; t = np.where(o > .66, t + .20, t); return color(t, AGUA, 15)
def pantano(f, F):
    """Agua negra de manglar: la nata verde de lentejas (a puntos, con su canto), el reflejo gris que respira y las burbujas que suben y revientan."""
    h = ondas(21, 7, (4, 10), f, F, 2, (1, 1)); g = ondas(22, 14, (2, 8), f, F, None, (1, 1)); q = np.random.default_rng(26); m = ruido_fijo(23, (2, 7)); fino = ruido_fijo(24, (14, 30), 40); mm = m + fino * .30 + g * .05; nata = mm > .13; t = .20 + g * .16 + paso(.30, .66, h) * .26
    gr = q.random((H, W)); bajo = baja(nata) & ~nata; t = np.where(nata, .40 + (gr - .5) * .30 + fino * .22 + paso(.13, .40, mm) * .10, t); suelta = (gr > .955) & (mm > -.12) & ~nata; t = np.where(suelta, .50 + fino * .1, t); t = np.where(bajo & ~suelta, .08, t); arriba = nata & ~baja(nata); t = np.where(arriba, t + .14, t); r = np.random.default_rng(25)
    for k in range(9):
        x, y, d = r.random() * W, r.random() * H, r.integers(0, F); e0 = (f - d) % F
        if e0 < 7:
            for ox, oy in ((0, 0), (P, H), (-P, H), (P, -H), (-P, -H), (W, 0), (-W, 0)): e = np.hypot(PX - x - ox, (PY - y - oy) * 2); R = 1.4 + max(0, e0 - 2) * 1.3; t = np.where((e < 2.2) & (e0 < 3), .56, t); t = np.where((np.hypot(PX - x - ox + .8, (PY - y - oy + .5) * 2) < 1.0) & (e0 < 3), .95, t); t = np.where((np.abs(e - R) < .9) & (e0 >= 3), .66 - (e0 - 3) * .10, t)
    return color(t, PANT)
def lava(f, F):
    """Lava que camina: costra en placas negras que se corre y se parte, y el rojo que asoma entre ellas y late."""
    c = caustica(f, F, 1, (-1, 1, 1, -1), .0062, 2.1); c2 = caustica(f, F, 2, (1, -1, 1, 1), .0050, 4.2); g = ondas(31, 16, (2, 8), f, F, None, (1, 1)); cr = ruido_fijo(33, (12, 34), 50); h = ruido_fijo(34, (2, 7)); k = h * .9 + g * .55 + cr * .14 - c * .62 + .16; costra = paso(-.05, .10, k); hoy = .46 + g * .22 + c * .62; fria = .13 + cr * .20 + paso(.45, .9, c2) * .52 + (1 - paso(.0, .5, k)) * .14
    t = hoy * (1 - costra) + fria * costra; bo = (costra > .06) & (costra < .75); t = np.where(bo, np.maximum(t, .66), t); return color(t, LAVA, 32)
LIQ = {'agua': (agua, 16), 'pantano': (pantano, 16), 'lava': (lava, 24)}
def tira(n): fn, F = LIQ[n]; return np.concatenate([fn(f, F) for f in range(F)])
if __name__ == '__main__':
    if sys.argv[1] == 'hornear':
        for n in LIQ: q = Image.fromarray(tira(n)); a = f'{sys.argv[2]}/liq_{n}.webp'; q.save(a, lossless=True, quality=100, method=6); print(n, q.size, os.path.getsize(a) // 1024, 'KB')
    else:
        L = Image.new('RGB', (4 * 484, 3 * 246))
        for j, n in enumerate(LIQ):
            fn, F = LIQ[n]
            for i in range(4):
                im = fn(i * F // 8, F); jj, ii = np.mgrid[0:120, 0:240]; b = jj // H; L.paste(Image.fromarray(im[jj % H, (ii - P * b) % W]).resize((480, 240), 0), (i * 484, j * 246))
        L.save(sys.argv[2])
