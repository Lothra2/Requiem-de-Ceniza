#!/usr/bin/env python3
# suelos_selva.py: la tierra de la Selva de Yhuantl (barro rojo encharcado, tierra roja pisada) y lo que hacen sus manos: el cuero tensado (la mitad de abajo, con las manos de todos) y la talla (seis frisos con signos propios).
#   python suelos_selva.py <salida>   y después  python empacar_suelos.py <salida> juego/acto1/suelos barro_rojo,tierra_roja,cuero,talla_yhuantl
# En el cuero y la talla un punto es 1/20 de celda y las filas van de arriba abajo. Frisos de la talla (64 puntos cada uno): 0 agua, 1 dientes, 2 ojos, 3 manos, 4 trenza, 5 raíces; y de la fila 384 para abajo, la piel de piedra con espirales de agua.
import sys, math, numpy as np
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, h1, fb, vor, ss, mz, rampa, ruido, sacar
from suelos5 import hx, TAU
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, distance_transform_edt

def barro_rojo():
    # el barro que deja el río cuando baja: liso y brillante donde quedó el agua, cuarteado en los lomos, con pisadas a medio borrar y hojas hundidas
    b = fb(.5, 4001, 5); H = b * .36 + fb(2, 4003, 4) * .07; F1, F2, ID, DX, DY = vor(P, Q, .5, 4005, PX, PY, .85, 1); an = ID * 6.283; u = (DX * np.cos(an) + DY * np.sin(an)) / .5; v = (-DX * np.sin(an) + DY * np.cos(an)) / .5
    for lado in (-1, 1):
        a = u + lado * .3; w = v - lado * .36; pie = np.maximum(np.hypot(a / .12, w / .28), np.abs(w) / .31); on = (ID > .45) * 1.; H -= on * .13 * (1 - ss(.72, 1.05, pie)); H += on * .05 * np.exp(-((pie - 1.2) / .2) ** 2)
    G1, G2, GI, _, _ = vor(P, Q, 1.6, 4007, PX, PY, .9, 1); gr = ss(.05, .015, G2 - G1) * ss(.56, .7, b); H -= gr * .05; k = np.clip((H - np.percentile(H, 2)) / (np.percentile(H, 98) - np.percentile(H, 2)), 0, 1)
    c = rampa(k * .8 + fb(4, 4009, 3) * .26 - .05, ['#150a07', '#22100a', '#33170e', '#472113', '#5d2e1a', '#733d24', '#8a5233']); hj, hk, hi, _, _ = vor(P, Q, 1.3, 4011, PX, PY, .9, 1.8); ho = ss(.24, .2, hj) * (hi > .8); c = mz(c, rampa((hi * 7) % 1 * .7 + .2, ['#1c120b', '#33230f', '#4c3517', '#6a4c22']), (ho * .85)[..., None])
    return H + ho * .02, c * (1 - gr * .35)[..., None] * np.array([.92, .84, .86]), np.clip(.2 + k * .55, .16, .8)
def tierra_roja():
    # el camino: la misma tierra, apretada por pies descalzos, con raíces que asoman gastadas y piedritas
    b = fb(.5, 4021, 5); H = b * .18 + fb(3, 4023, 3) * .05; c = rampa(b * .6 + fb(5, 4025, 3) * .45 - .03, ['#1f110b', '#301a10', '#442617', '#5a341f', '#70452b', '#875a3b', '#9c7150'])
    for f, s, u, al in ((2, 4027, .9, .08), (4, 4029, .86, .05)):
        F1, F2, ID, DX, DY = vor(P, Q, f, s, PX, PY, .85, 1); rr = .2 + .18 * ((ID * 7) % 1); m = (ID > u) * ss(rr, rr * .8, F1 + (fb(6, s, 2) - .5) * .12); H = np.maximum(H, H * (1 - m) + (b * .18 + al * np.sqrt(np.clip(1 - (F1 / rr) ** 2, 0, 1))) * m); c = mz(c, rampa(((ID * 31) % 1) * .7 + .2, ['#2a211a', '#41342a', '#5a4a3c', '#766452']), m[..., None])
    r = np.abs(fb(.75, 4031, 4) - .5); ra = ss(.014, .004, r) * ss(.5, .6, fb(.5, 4033, 3)); H += ra * .07; c = mz(c, rampa(np.clip(.4 + fb(6, 4035, 2) * .5, 0, 1), ['#3a2415', '#5c3d25', '#82603f', '#a3835c']), (ra * .9)[..., None]); c = c * np.array([.80, .72, .74]); return H, c, .74 - ra * .2

# ---------------------------------------------------------------- lo que se dibuja a mano, en puntos de la lámina
L = 512; K = N // L
def lienzo(): im = Image.new('L', (N, N), 0); return im, ImageDraw.Draw(im)
def arr(im): return np.asarray(im).astype(float) / 255
def mano(d, x, y, t, g, ab=1., v=255, dedo=None):
    """una mano abierta: la palma, cuatro dedos y el pulgar. x, y, t en puntos; g hacia dónde"""
    c, s = math.cos(g), math.sin(g); q = lambda a, b: ((x + (a * c - b * s) * t) * K, (y + (a * s + b * c) * t) * K)
    def cap(a0, b0, a1, b1, r):
        p0, p1 = q(a0, b0), q(a1, b1); R = r * t * K; d.line([p0, p1], fill=v, width=max(1, int(R * 2)))
        for p_ in (p0, p1): d.ellipse([p_[0] - R, p_[1] - R, p_[0] + R, p_[1] + R], fill=v)
    d.polygon([q(-.3, .42), q(-.36, .05), q(-.3, -.16), q(.3, -.16), q(.36, .08), q(.28, .42)], fill=v); cap(-.18, .3, .18, .3, .16)
    for i, (a, l) in enumerate(((-.27, .46), (-.1, .58), (.08, .55), (.25, .42))):
        if dedo == i: l *= .35
        cap(a, -.1, a * (1 + .5 * ab), -.16 - l, .082)
    cap(.26, .22, .56 * ab + .08, -.08, .09)
def cuero():
    b = fb(.5, 4101, 5); ve = np.abs(fb(1, 4103, 5) - .5); vena = ss(.022, .004, ve) * ss(.42, .6, fb(.5, 4105, 3)); po = fb(14, 4107, 2); t = .5 + (b - .5) * .8 + (po - .5) * .16 - vena * .16
    c = rampa(t, hx('4a3320 6a4b2f 8b6743 a98459 c09c70 d2b288 dfc49e')); H = b * .05 + vena * .03 + po * .012
    lo = ss(.66, .76, fb(.75, 4109, 4)); c = mz(c, rampa(np.clip(t - .1, 0, 1), hx('2c1d12 44301d 5d442b 775a3b')), (lo * .7)[..., None])  # (donde quedó pelo)
    R = np.random.default_rng(41); cal, dc = lienzo(); san, ds = lienzo(); hol, dh = lienzo(); P_ = []
    for n in range(4200):
        x, y = R.uniform(0, L), R.uniform(268, L - 12); chico = R.random() < .26; ta = R.uniform(8.5, 10.5) if chico else R.uniform(13, 17.5)
        if any(min(abs(x - a), L - abs(x - a)) ** 2 + (y - e) ** 2 < ((ta + r) * .66) ** 2 for a, e, r in P_): continue
        P_.append((x, y, ta)); q = R.random(); D = dc if q < .46 else ds if q < .86 else dh; g = R.normal(0, .34)
        for o in (-L, 0, L): mano(D, x + o, y, ta, g, R.uniform(.8, 1.15), 255, int(R.integers(0, 4)) if R.random() < .05 else None)
    ga = ss(.3, .62, fb(5, 4111, 3)) * .5 + .5; gas = ss(.3, .55, fb(1.5, 4113, 3))
    for im, col, f in ((hol, '#2a211b', .8), (san, '#6e1d12', .9), (cal, '#d9ceb4', .92)):
        m = gaussian_filter(arr(im), K * .35) * ga * (.45 + .55 * gas) * f; c = mz(c, np.array([int(col[i:i + 2], 16) for i in (1, 3, 5)], float) * (.82 + .3 * po)[..., None], m[..., None]); H += m * .008
    return H, c, .56 - vena * .1 + lo * .2
def talla_yhuantl():
    b = fb(.5, 4201, 5); fi = fb(6, 4203, 3); im, d = lienzo(); G = lambda *q: [(a * K, e * K) for a, e in q]; an = lambda w: max(1, int(w * K)); O = (-L, 0, L)
    def linea(pts, w):
        d.line(G(*pts), fill=255, width=an(w), joint='curve')
        for a, e in pts: d.ellipse([(a - w / 2) * K, (e - w / 2) * K, (a + w / 2) * K, (e + w / 2) * K], fill=255)
    for y in range(0, 385, 64): linea([(-4, y + 3), (L + 4, y + 3)], 2.4)
    for i in range(3): linea([(x, 17 + i * 15 + 4.6 * math.sin(x / 64 * TAU + i * .5)) for x in range(-8, L + 9, 4)], 4.6 - i * .8)      # el agua: tres olas, la de abajo más fina
    for x in range(16, L, 64): d.ellipse([(x - 3) * K, 46 * K, (x + 3) * K, 54 * K], fill=255)                                                                                                 # y lo que cae
    for i, x in enumerate(range(0, L, 32)):                                                                                                                   # dientes de dos bocas que no cierran
        h = 30 if i % 4 else 22; d.polygon(G((x + 2, 70), (x + 30, 70), (x + 17, 70 + h)), fill=255); d.polygon(G((x + 18, 124), (x + 46, 124), (x + 31, 124 - h + 4)), fill=255)
    for i, x in enumerate(range(32, L, 64)):                                                                                                                  # ojos: uno de cada cuatro, vacío
        y = 160; linea([(x - 25, y), (x - 13, y - 13), (x, y - 17), (x + 13, y - 13), (x + 25, y), (x + 13, y + 11), (x, y + 14), (x - 13, y + 11), (x - 25, y)], 4)
        if i % 4 != 3: d.ellipse([(x - 7) * K, (y - 9) * K, (x + 7) * K, (y + 7) * K], fill=255)
        linea([(x - 6, y + 18), (x - 8, y + 26)], 3); linea([(x + 6, y + 18), (x + 7, y + 24)], 3)
    for i, x in enumerate(range(24, L, 43)): mano(d, x, 226, 24 if i % 3 else 17, .12 * ((i * 7) % 5 - 2), 1)                                                  # manos
    for s in (0, 1, 2): linea([(x, 288 + 15 * math.sin(x / 64 * TAU + s * TAU / 3)) for x in range(-8, L + 9, 3)], 7.5 if s else 7.5)                          # la trenza: tres cabos
    for x in range(0, L, 64):                                                                                                                                 # raíces que se abren en dos
        for o in O: linea([(x + 32 + o, 326), (x + 32 + o, 340)], 6); linea([(x + 32 + o, 340), (x + 20 + o, 356), (x + 20 + o, 378)], 4.6); linea([(x + 32 + o, 340), (x + 46 + o, 354), (x + 50 + o, 378)], 4.6); linea([(x + 20 + o, 356), (x + 8 + o, 370)], 3.4); linea([(x + 46 + o, 354), (x + 58 + o, 366)], 3.4)
    R = np.random.default_rng(5)
    for k in range(10):                                                                                                                                       # el agua que gira
        cx, cy, r0, s = 26 + k * 51.2, 448 + (22 if k % 2 else -20), R.uniform(16, 23), 1 if k % 3 else -1
        for o in O: linea([(cx + o + math.cos(a * s) * r0 * (1 - a / 15), cy + math.sin(a * s) * r0 * (1 - a / 15)) for a in np.arange(0, 13, .35)], 4)
    m = arr(im); dd = distance_transform_edt(m > .5) / K; ho = np.clip(dd / 2.2, 0, 1); rot = ss(.64, .72, fb(1.5, 4205, 5)); ho = ho * (1 - rot * .8); H = b * .07 + fi * .035 - ho * .13 - rot * .05; H = gaussian_filter(H, K * .35)
    t = .55 + (b - .5) * .6 + (fi - .5) * .34 - ho * .42 - rot * .1; c = rampa(t, hx('1e1b17 38332b 575042 787060 978d7a b2a891 c8bea8')); li = ss(.6, .72, fb(1.25, 4207, 4)) * (1 - ho); c = mz(c, rampa(fi, hx('4c5638 6e7a52 98a278')), (li * .5)[..., None]); return H, c, .86 - ho * .1
if __name__ == '__main__':
    for f in (barro_rojo, tierra_roja, cuero, talla_yhuantl): r = f(); sacar(f.__name__, *r)
