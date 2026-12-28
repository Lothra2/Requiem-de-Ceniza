#!/usr/bin/env python3
# suelos5.py: las pinturas de Sahrim (acto 2). Mismo oficio que suelos.py: cada capa sale de una altura de verdad (los rizos de la arena, las placas del barro, lo cavado en los muros).
#   python suelos5.py <salida> [capa,...]   y después  python empacar_suelos.py <salida> juego/acto1/suelos capa,...
import sys, numpy as np
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, h1, fb, vor, ss, mz, rampa, ruido, sacar, hileras, losas, XX, YY
from scipy.ndimage import gaussian_filter, distance_transform_edt
X_ = (P + Q) / 2; Z_ = (Q - P) / 2; TAU = 2 * np.pi
hx = lambda *c: ['#' + q for q in ' '.join(c).split()]
ARENA = hx('7d5630 9c7241 b98c54 cda167 dcb57c e8c793 f2d9ae'); DORADA = hx('4a3522 6b4e30 8c6a42 ab8656 c5a06c d9b985 e8cfa2'); NEGRA = hx('0c0d11 14161b 1e2127 2a2e35 3a3f47 4e545c 686e75')
def rizo(m, n, w1, w2, s, filo=.74):
    """una familia de rizos que cierra en la baldosa: m vueltas a lo ancho y n a lo alto, torcida por el ruido, con la cara del viento larga y la otra corta"""
    f = (P / PX * m + Q / PY * n + (fb(.5, s, 3) - .5) * w1 + (fb(1.5, s + 1, 3) - .5) * w2) % 1; return np.where(f < filo, f / filo, (1 - f) / (1 - filo))
def grano(s, k=.1): return (ruido(P, Q, 24, s, PX, PY) - .5) * k + (ruido(P, Q, 12, s + 1, PX, PY) - .5) * k * .8
def arena():
    b = fb(.5, 1001, 4); r = rizo(11, 70, 3.2, .7, 1003); r2 = rizo(7, 43, 2.6, .9, 1007, .7); ma = ss(.36, .62, fb(.5, 1011, 3)); h = r * (.35 + .65 * ma); H = h * .07 + r2 * .035 * (1 - ma * .6) + b * .22 + grano(1013, .012)
    t = .36 + (h - .4) * .24 + (r2 - .5) * .08 + (b - .5) * .5 + grano(1015, .16); c = rampa(t, ARENA); os = (ruido(P, Q, 16, 1017, PX, PY) > .93) * .3; return H, c * (1 - os)[..., None], np.full((N, N), .93)
def arena_dura():
    # donde se pisa: apretada, con pasos viejos, rodadas y piedritas
    b = fb(.5, 1031, 5); H = b * .2 + fb(3, 1033, 3) * .05; F1, F2, ID, DX, DY = vor(P, Q, .75, 1035, PX, PY, .85, 1); an = ID * TAU; u = (DX * np.cos(an) + DY * np.sin(an)) / .5; v = (-DX * np.sin(an) + DY * np.cos(an)) / .5
    for l in (-1, 1): pie = np.hypot((u + l * .28) / .15, (v - l * .32) / .34); on = ID > .3; H -= on * .075 * (1 - ss(.7, 1.05, pie)); H += on * .03 * np.exp(-((pie - 1.2) / .22) ** 2)
    G1, G2, GI, _, _ = vor(P, Q, 3, 1037, PX, PY, .9, 1); m = (GI > .95) * ss(.3, .22, G1); H += m * .06
    k = np.clip((H - np.percentile(H, 2)) / (np.percentile(H, 98) - np.percentile(H, 2)), 0, 1); t = .16 + k * .42 + (fb(3, 1039, 4) - .5) * .4 + grano(1041, .14); c = rampa(t, hx('5e4227 7c5a36 997347 b38a58 c8a06c dab887')); return H, mz(c, rampa(GI * 5 - 4.1 + .2, hx('6a5a48 8a765c ab9574 c8b492')), m[..., None]), .92 - m * .1
def con_arena(H, c, a, s, cuanto=.5, alto=.1):
    """la arena que se metió encima: tapa a manchas y llena lo hondo"""
    m = ss(.5, .62, fb(1, s, 4) * .8 + (1 - np.clip((H - np.percentile(H, 3)) / (np.percentile(H, 97) - np.percentile(H, 3) + 1e-6), 0, 1)) * .34 + cuanto - .62); r = rizo(11, 70, 2.6, .6, s + 3); Ha = np.percentile(H, 60) + alto * .4 + r * .05; ca = rampa(.38 + r * .14 + (fb(2, s + 5, 3) - .5) * .4 + grano(s + 7, .14), ARENA); return mz(H, Ha, m), mz(c, ca, m[..., None]), mz(a, .93, m)
def losa_base(s, ax, az, cols, junta=.05, tras=.5, desg=.5):
    # (la baldosa cierra en P + 32, que es (x + 16, z - 16): cada 16 en z la cuenta de x se corre 16, si no la losa del borde cambia de número a la mitad)
    kz = np.floor(Z_ / az); nz = int(round(32 / az)); nz2 = int(round(16 / az)); m_ = np.floor(kz / nz2); iz = (kz - m_ * nz2).astype(int); x = X_ / ax + (iz % 2) * tras; kx = np.floor(x); nx = int(round(32 / ax)); ix = ((kx + m_ * int(round(16 / ax))) % nx).astype(int); tab = np.array([[h1(a, b, s) for a in range(nx)] for b in range(nz)]); I = tab[iz, ix]; u = (x - kx) * ax; v = Z_ - kz * az; w = (fb(1.5, s + 3, 3) - .5) * .14; d = np.minimum(np.minimum(u, ax - u), np.minimum(v, az - v)) + w * .6; ju = ss(junta * .4, junta * 2.2, d)
    ro = np.abs(fb(1, s + 5, 4) - .5); gr = ss(.014, .003, ro) * (((I * 29) % 1) > 1 - desg); pi = ss(.7, .8, fb(3, s + 7, 3) + (1 - ss(0, .3, d)) * .2); H = ju * .13 + ((u - ax / 2) * np.cos(I * 17) + (v - az / 2) * np.sin(I * 17)) * .03 * ((I * 13) % 1) + I * .05 - gr * .06 - pi * .05 + fb(5, s + 9, 3) * .03
    c = rampa(I * .3 + fb(2, s + 11, 4) * .5 + .12 + grano(s + 13, .08) - pi * .1, cols) * (.42 + .58 * ju)[..., None] * (1 - gr * .5)[..., None]; return H, c, .8 - ju * .08, I, u, v, d, ju
def junta_arena(H, c, ju, s, k=.86):
    """la junta de una calle del desierto no es negra: está llena de arena, un pelo más oscura y más baja que la losa, y de a ratos se derrama por encima del canto"""
    j = 1 - ju; der = ss(.3, .75, fb(3, s, 3) * .7 + j * .55); q = np.clip(np.maximum(j, der * ss(0, .5, j + .12)) * k, 0, 1); ca = rampa(.24 + (fb(2, s + 1, 3) - .5) * .34 + grano(s + 3, .16), ARENA); return H + j * .07, mz(c / (.42 + .58 * ju)[..., None], ca, q[..., None])
def losa_sahrim(): H, c, a, I, u, v, d, ju = losa_base(1051, 3.2, 1.6, DORADA, .045, .5, .5); H, c = junta_arena(H, c, ju, 1055); return con_arena(H, c, a, 1061, .22)
def arena_losa(): H, c, a, I, u, v, d, ju = losa_base(1071, 2.6667, 2.6667, DORADA, .06, .5, .7); H, c = junta_arena(H, c, ju, 1075); return con_arena(H, c, a, 1081, .5, .12)
def piedritas(base, H0, s, umbr, cols, tam=(6, 3, 1.5)):
    H = H0; c = base
    for f, s_, al in zip(tam, (s, s + 2, s + 4), (.045, .09, .16)):
        F1, F2, ID, DX, DY = vor(P, Q, f, s_, PX, PY, .9, 1); rr = .26 + .2 * ((ID * 7) % 1); m = (ID > (umbr if f > 4 else umbr + .22 if f > 2 else umbr + .42)) * (F1 + (fb(6, s_, 2) - .5) * .14 < rr); h = H * .4 + al * np.sqrt(np.clip(1 - (F1 / rr) ** 2, 0, 1)) + (DX * np.cos(ID * 40) + DY * np.sin(ID * 40)) * al * .8; H = np.where(m, h, H); c = np.where(m[..., None], rampa(((ID * 31) % 1) * .7 + fb(8, s_ + 1, 2) * .35, cols), c)
    return H, c
def cascajo(): H, c, a = arena(); H, c = piedritas(c, H * .6, 1091, .5, hx('4c3626 6e5038 8e6c4c ab8862 c4a47c dac09a')); return H, c, np.full((N, N), .86)
def grava_seca(): b = fb(1, 1101, 4); H, c = piedritas(rampa(b * .6 + .1 + grano(1103, .14), hx('5c4229 7c5c3a 9c784e b59164')), b * .1, 1105, .06, hx('443227 63493a 84654c a28465 bfa381 d8c2a0')); return H, c, np.full((N, N), .84)
def placas(s, f, cols, borde, sal=0.):
    w = (fb(1, s, 3) - .5) * .5 / f; F1, F2, ID, DX, DY = vor(P + w, Q + w * 1.3, f, s + 1, PX, PY, .85, 1); e = F2 - F1; G1, G2, GI, _, _ = vor(P + w, Q, f * 3, s + 5, PX, PY, .85, 1); g = G2 - G1; ju = ss(.03, .1, e); j2 = ss(.02, .07, g); al = ss(.05, .5, e); H = ju * (.1 + .07 * (1 - al)) + (ID - .5) * .05 + j2 * .02 + fb(6, s + 9, 2) * .02; t = ID * .3 + fb(2, s + 11, 4) * .45 + (1 - al) * borde + j2 * .1 - .02 + grano(s + 13, .08); return H, rampa(t, cols) * (.24 + .76 * ju)[..., None] * (.75 + .25 * j2)[..., None], np.full((N, N), .9 - sal)
def barro_seco(): return placas(1121, 1, hx('5a4230 775b41 957555 b0906c c7aa86 dcc6a6'), .24)
def sal(): H, c, a = placas(1141, .75, hx('8d7f6c a99b86 c4b8a4 d9d0bf e8e2d5 f3f0e8'), .34, .22); return H, c, a
def roca_sahrim():
    # el farallón, de frente: bancos gruesos partidos a plomo en bloques y capas blandas que el viento comió entre uno y otro; adentro de cada banco, la arena de hace mil años en láminas cruzadas. v baja por la pared
    L = T / 19.6; V = YY / 19.6; w = (fb(.5, 1161, 4) - .5) * 1.5 + (fb(2, 1163, 3) - .5) * .22; n = 18; g = [k % 2 == 0 for k in range(n)]; bo = np.cumsum([(1.5 + 1.7 * h1(k, 3, 1165)) if g[k] else (.28 + .5 * h1(k, 4, 1165)) for k in range(n)]); bo = np.concatenate([[0], bo / bo[-1] * L])
    y = (V + w) % L; k = np.clip(np.searchsorted(bo, y, 'right') - 1, 0, n - 1); a0 = bo[k]; al = bo[k + 1] - a0; f = (y - a0) / al; gor = np.array(g)[k]; ton = np.array([h1(q, 7, 1165) for q in range(n)])[k]; sale = np.where(gor, .7 + .3 * np.array([h1(q, 5, 1165) for q in range(n)])[k], .12)
    # las juntas a plomo: cada banco con las suyas, torcidas y a medio abrir
    nb = 9; des = np.array([h1(q, 9, 1165) for q in range(n)])[k]; PW = P + (fb(1.5, 1173, 4) - .5) * 1.1 + (fb(6, 1174, 2) - .5) * .16; u = (PW / PX + des) % 1; cor = np.array([[(b + .75 * (h1(q, b, 1167) - .5)) / nb for b in range(nb)] for q in range(n)]); C = cor[k]; du = np.abs(u[..., None] - C); du = np.minimum(du, 1 - du) * PX; dj = du.min(-1); m = (u[..., None] >= C).sum(-1) % nb; I = np.array([[h1(q, b, 1169) for b in range(nb)] for q in range(n)])[k, m]
    abre = ss(.3, .55, fb(1, 1175, 3) + (I - .5) * .3); ju = ss(.02, .3, dj) * abre + 1 - abre; ju = np.where(gor, ju, 1); rd = ss(0, .55, dj) * .5 + .5
    dy = np.minimum(f, 1 - f) * al; pan = ss(0, .5, dy) ** .6; lam = np.sin((V * 5.2 + P * (1.3 * (I - .5) + .5 * (ton - .5)) + fb(1, 1176, 3) * 2.4) * 6.283) * .5 + .5; gra = fb(8, 1177, 3); ho = ss(.62, .74, ruido(P, Q * .5, 3, 1178, PX, PY * .5)) * ss(.52, .66, fb(.5, 1179, 3)) * gor
    H = sale * (.42 + .3 * pan) + (I - .5) * .3 * gor * rd + ju * .16 * gor + lam * .035 + fb(3, 1181, 4) * .2 + gra * .06 - ho * .22
    t = .3 + ton * .26 + (I - .5) * .2 * gor + (fb(1, 1183, 4) - .5) * .5 + (lam - .5) * .1 + (gra - .5) * .16 - .16 * (~gor); c = rampa(t, hx('5b3524 7d4a30 a0633f bd8152 d3a06b e4be88')); cl = rampa(t + .12, hx('8a6440 ad8556 c9a270 dfbf8d efd7aa')); c = mz(c, cl, (ss(.35, .7, ton) * .7 + ss(.55, .72, fb(1, 1185, 4)) * .3).clip(0, 1)[..., None])
    cae = ss(.56, .82, ruido(P + (fb(2, 1187, 2) - .5) * .5, Q * .03, 2, 1188, PX, PY)) * ss(1.7, .1, f * al) * gor; techo = .74 + .26 * ss(0, .42, f * al); return H, c * (.72 + .28 * ju)[..., None] * (1 - ho * .22)[..., None] * techo[..., None] * (1 - cae * .2)[..., None], np.full((N, N), .9)
def palma():
    # el tronco de palmera: escamas de las hojas caídas, en espiral, con la fibra que asoma. v sube por el tronco
    fi = 32; q = (Q / PY * fi + P / PX * 4) ; k = np.floor(q); f = q % 1; u = (P / PX * 16 + (k % 2) * .5) % 1; d = np.abs(u - .5) * 2; pun = ss(0, .3, f - d * .45 + .12); fib = ruido(P, Q * .08, 14, 1191, PX, PY); H = pun * (1 - f) * .32 + fib * .06 + fb(4, 1193, 2) * .05; t = .12 + (1 - f) * .34 * pun + fib * .32 + (fb(2, 1195, 3) - .5) * .3; return H, rampa(t, hx('241a12 3a2a1c 55402a 73583a 93744f b0926a')), np.full((N, N), .92)
def hilada(s, alto, ancho, cols, desg=.5):
    w = (fb(1, s, 3) - .5) * 1.1; D, dx, dy, I, u, v = hileras(alto, ancho, s + 1); d = D + w - .4; de = ss(-.2, .8, d); ca = ss(.4, 4, d); ro = ss(.7, .8, fb(1.5, s + 3, 4) + (1 - ss(0, 5, D)) * .12 + desg * .06); po = ss(.3, .16, vor(P, Q, 4, s + 5, PX, PY, .9, 1)[0]) * (ruido(P, Q, 4, s + 6, PX, PY) > .7); H = de * (.14 + I * .05) + ca * .03 + fb(3, s + 7, 4) * .05 - ro * .08 - po * .03; t = I * .24 + fb(1.5, s + 9, 4) * .4 + fb(6, s + 11, 3) * .16 + ca * .08 + .04 - ro * .1 - po * .1; vi = ss(.5, .85, ruido(P, Q * .05, 3, s + 13, PX, PY)) * ss(.44, .66, fb(.5, s + 15, 3)); c = rampa(t, cols) * (.6 + .4 * de)[..., None]; return H, c * (1 - vi * .24)[..., None], np.full((N, N), .86), de
def arenisca(): H, c, a, _ = hilada(1201, 25.6, 56.8889, DORADA); return H, c, a
def adobe():
    b = fb(1, 1221, 5); pj = trazos_paja(1223); cae = ss(.63, .66, fb(1, 1225, 5)); D, dx, dy, I, u, v = hileras(8.5333, 17.0667, 1227); lad = rampa(I * .5 + fb(4, 1229, 3) * .4, hx('5c3f28 7a5638 98704c b28a62')) * (.35 + .65 * ss(0, 1.6, D))[..., None]; gr = ss(.013, .003, np.abs(fb(1, 1231, 5) - .47)); man = ruido(P, Q * .06, 5, 1233, PX, PY); t = .4 + b * .42 + (fb(7, 1235, 2) - .5) * .14 - gr * .34 - ss(.6, .85, man) * .16 + pj * .14; c = rampa(t, hx('8a6644 a67e56 c0986e d4b088 e4c8a4 f0dcc0')); H = .22 + b * .08 + pj * .02 - gr * .05 - cae * (.14 - ss(0, 2, D) * .06) + fb(3, 1237, 3) * .05; return H, mz(c, lad, cae[..., None]), np.full((N, N), .93)
def trazos_paja(s):
    o = np.zeros((N, N)); rng = np.random.RandomState(s); n = 2600; x = rng.rand(n) * N; y = rng.rand(n) * N; a = rng.rand(n) * TAU; l = (6 + rng.rand(n) * 12) * SS
    for k in range(n): m = int(l[k]); i = np.arange(m); X = (x[k] + np.cos(a[k]) * i).astype(int) % N; Y = (y[k] + np.sin(a[k]) * i * .6).astype(int) % N; o[Y, X] = 1; o[Y, (X + 1) % N] = 1
    return o
# ---------------------------------------------------------------- lo cavado: la escritura y las procesiones de Sahrim (signos propios: el ojo cerrado, el sol que mira hacia abajo, las manos que tapan la cara, la corona de placas, el agua, el perro de tumba)
def lienzo(): return np.zeros((N, N), np.float32)
def disco(M, x, y, rx, ry=None, v=1.):
    ry = ry or rx; x0, x1, y0, y1 = int(x - rx - 2), int(x + rx + 3), int(y - ry - 2), int(y + ry + 3); yy, xx = np.mgrid[y0:y1, x0:x1]; m = ((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 <= 1; Y = yy % N; X_i = xx % N; M[Y[m], X_i[m]] = v
def linea(M, a, b, g, v=1.):
    n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1])) / max(1, g * .35)) + 1
    for i in range(n + 1): t = i / n; disco(M, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, g, g, v)
def poli(M, pts, g, v=1.):
    for a, b in zip(pts, pts[1:]): linea(M, a, b, g, v)
def signo(M, k, x, y, s, g):
    """un signo de Sahrim en un cuadro de lado s con centro (x, y)"""
    e = lambda q: [(x + a * s, y + b * s) for a, b in q]; ar = lambda cx, cy, r, a0, a1, ry=None, n=9: [(x + (cx + np.cos(a0 + (a1 - a0) * i / n) * r) * s, y + (cy + np.sin(a0 + (a1 - a0) * i / n) * (ry or r)) * s) for i in range(n + 1)]
    if k == 0: poli(M, ar(0, -.12, .42, .25, np.pi - .25, .3), g); [linea(M, *e([(a, .16 + (1 - abs(a) * 2) * .06), (a * 1.25, .42)]), g) for a in (-.3, -.1, .1, .3)]          # el ojo cerrado, con pestañas
    elif k == 1: poli(M, ar(0, -.2, .26, 0, TAU, n=16), g); [linea(M, *e([(a * .55, .12), (a, .46)]), g) for a in (-.36, -.12, .12, .36)]                                             # el sol que mira hacia abajo
    elif k == 2: [poli(M, e([(-.42, b), (-.2, b - .12), (0, b), (.2, b - .12), (.42, b)]), g) for b in (-.22, .04, .3)]                                                                # el agua
    elif k == 3: poli(M, e([(-.3, .44), (-.3, -.1), (-.12, -.44)]), g); poli(M, e([(.3, .44), (.3, -.1), (.12, -.44)]), g); linea(M, *e([(-.3, .1), (.3, .1)]), g)                    # las manos juntas
    elif k == 4: poli(M, e([(-.38, .4), (-.38, -.3), (-.13, .02), (0, -.42), (.13, .02), (.38, -.3), (.38, .4), (-.38, .4)]), g)                                                       # la corona de placas
    elif k == 5: linea(M, *e([(0, -.44), (0, .44)]), g); [linea(M, *e([(0, b), (.34 * l, b - .16)]), g) for b, l in ((-.22, 1), (.02, -1), (.26, 1))]                                  # el que bajó
    elif k == 6: poli(M, e([(-.4, .4), (-.4, .02), (-.2, -.08), (-.12, -.44), (.02, -.14), (.4, -.02), (.12, .1), (.12, .4)]), g)                                                       # el perro de tumba
    elif k == 7: poli(M, ar(0, 0, .38, -.6, np.pi + .6), g); disco(M, x, y - .06 * s, g * 1.5)                                                                                           # la copa
    elif k == 8: [linea(M, *e([(-.36, b), (.36, b)]), g) for b in (-.3, 0, .3)]; linea(M, *e([(.1, -.3), (.1, .3)]), g)
    else: poli(M, e([(-.34, -.36), (.34, -.36), (-.34, .36), (.34, .36)]), g)
def cavado(M, fondo, canto=2.2):
    d = distance_transform_edt(M > 0); return np.clip(d / (canto * SS), 0, 1) * fondo
def figura(M, x, y, al, k, g):
    """uno de la procesión, de pie y de perfil hacia un lado: alto `al` en puntos de muestra; k dice quién es"""
    s = al; h = h1(k, 9, 77); disco(M, x, y - s * .8, s * .085, s * .1); linea(M, (x, y - s * .68), (x, y - s * .66), s * .035)
    poli(M, [(x - s * .1, y - s * .62), (x + s * .1, y - s * .62)], s * .045); [linea(M, (x + (a * .16 - .08) * s * .9, y - s * .6), (x + (a * .26 - .13) * s, y - s * .04), s * .05) for a in (0, .33, .66, 1)]; linea(M, (x - s * .05, y - s * .02), (x + s * .09, y - s * .02), s * .03)
    if h < .3: [poli(M, [(x + l * s * .11, y - s * .6), (x + l * s * .2, y - s * .74), (x + l * s * .05, y - s * .82)], g * 1.4) for l in (-1, 1)]                 # se tapa la cara
    elif h < .6: poli(M, [(x + s * .1, y - s * .6), (x + s * .26, y - s * .52), (x + s * .24, y - s * .68)], g * 1.4); disco(M, x + s * .25, y - s * .74, s * .055, s * .045)   # lleva la copa
    elif h < .8: linea(M, (x + s * .2, y - s * .98), (x + s * .2, y), g * 1.3); linea(M, (x + s * .1, y - s * .58), (x + s * .2, y - s * .56), g * 1.4); disco(M, x + s * .2, y - s * .99, s * .06)   # la vara con el sol
    else: [linea(M, (x + s * (.02 + .028 * a), y - s * .9), (x + s * (.02 + .05 * a), y - s * 1.04), s * .02) for a in (-3, -1, 1, 3)]; linea(M, (x - s * .06, y - s * .89), (x + s * .1, y - s * .89), s * .025)   # el rey, con su corona
def relieve():
    H, c, a, de = hilada(1241, 64, 113.7778, DORADA, .3); M = lienzo(); al = N / 4
    for f in range(4):
        y0 = f * al; [linea(M, (0, y0 + b * al), (N, y0 + b * al), SS * .8) for b in (.045, .095, .9)]
        if f % 2 == 0: [figura(M, (i + .5) * N / 12, y0 + al * .87, al * .66, i + f * 31, SS * 1.0) for i in range(12)]
        else: [signo(M, int(h1(i, j, 1243 + f) * 10), (i + .5) * N / 20, y0 + al * (.24 + j * .25), al * .19, SS * .85) for i in range(20) for j in range(3)]
    ras = ss(.62, .72, fb(1, 1245, 4)); q = cavado(M, 1.) * (1 - ras * .85); t = q[..., None]; H = H - q * .13; pin = np.where((np.floor(YY / 128) % 2 == 0)[..., None], np.array([150, 62, 38.]), np.array([44, 86, 120.])); return H, c * (1 - t * .46) + pin * t * .16 * ss(.4, .6, fb(1, 1247, 3))[..., None], a
def nombres():
    # las contrahuellas del pozo: hileras de nombres cavados, unos hondos y otros casi borrados
    H, c, a, de = hilada(1261, 21.3333, 85.3333, hx('24262a 34373c 474b50 5d6165 767979 90908b a9a69c'), .3); M = lienzo(); filas = 48; p = N / filas
    for f in range(filas):
        x = h1(f, 1, 1263) * p
        while x < N - p * .2:
            n = 3 + int(h1(int(x), f, 1265) * 5)
            for i in range(n): signo(M, int(h1(int(x) + i, f, 1267) * 10), x + (i + .5) * p * .74, (f + .5) * p, p * .56, SS * .5)
            x += (n + .9) * p * .74
    ras = ss(.5, .66, fb(1.5, 1269, 4)); q = cavado(M, 1., 1.1) * (1 - ras * .9); return H - q * .1, c * (1 - q * .55)[..., None], a - .12
def losa_sol():
    H, c, a, I, u, v, d, ju = losa_base(1281, 4, 4, hx('5c4427 7d5f36 a07d49 be9a5f d4b47a e6cd9b'), .05, 0, .4); U = u - 2; V = v - 2; r = np.hypot(U, V); an = np.arctan2(V, U); on = ((I * 37) % 1) > .35; aro = (np.abs(r - .72) < .1) | (np.abs(r - 1.62) < .05) | ((r > .95) & (r < 1.45) & (np.abs(((an / TAU * 16) % 1) - .5) < .17 * (1.7 - r))) | (r < .16); q = ss(.0, 1., gaussian_filter((aro & on).astype(float), SS * .7)); des = ss(.4, .66, fb(1.5, 1283, 4)); br = rampa(fb(4, 1285, 3) * .7 + .2, hx('6a4418 966626 c08c38 e2b45a')); ve = rampa(fb(5, 1287, 3), hx('2e4a40 46695a 64887a')); br = mz(br, ve, (ss(.6, .75, fb(2, 1289, 3)) * .6)[..., None]); c = mz(c, br, (q * (1 - des * .7))[..., None]); H = H + q * .02 - des * q * .05; H, c, a = con_arena(H, c, a - q * .4 * (1 - des), 1291, .04); return H, c, a
def basalto():
    H, c, a, I, u, v, d, ju = losa_base(1301, 4, 4, NEGRA, .035, .5, .35); U = np.minimum(u, 4 - u); V = np.minimum(v, 4 - v); m = np.minimum(U, V); on = ((I * 41) % 1) > .5; oro = ((np.abs(m - .5) < .045) | ((np.abs(U - V) < .05) & (m < .5) & (m > .1))) & on; q = np.clip(gaussian_filter(oro.astype(float), SS * .5) * 1.4, 0, 1); des = ss(.52, .7, fb(2, 1303, 4)); ve = ss(.02, .0, np.abs(fb(1, 1305, 4) - .5)) * .5; c = c + ve[..., None] * np.array([40, 34, 44.]); c = mz(c, rampa(fb(5, 1307, 2) * .6 + .35, hx('6a4a1c 9a7430 cba04a ecc878')), (q * (1 - des))[..., None]); pol = ss(.42, .7, fb(.5, 1309, 4)); return H + q * .01, mz(c, rampa(fb(4, 1311, 3), hx('3a3230 524740 6a5c50')), (pol * .28)[..., None]), .26 + pol * .4
def lapis():
    H, c, a, I, u, v, d, ju = losa_base(1321, 1.3333, 1.3333, hx('0c1630 122348 1a3464 254a86 3a66a4 6488bc'), .04, 0, .4); es = (ruido(P, Q, 12, 1323, PX, PY) > .93) * 1.; ve = ss(.018, .0, np.abs(fb(1.5, 1325, 4) - .5)); c = c + (es * 110)[..., None] * np.array([1, .8, .4]) + (ve * 70)[..., None] * np.array([1, .84, .5]); po = ss(.5, .72, fb(1, 1327, 4)); return H, mz(c, rampa(fb(4, 1329, 3), hx('5a4a36 7c674a 9c8462')), (po * .5)[..., None]), .34 + po * .5
def losa_pozo():
    H, c, a, I, u, v, d, ju = losa_base(1341, 3.2, 1.6, hx('1c1f23 2a2e33 3b4045 4f5458 65696b 7e807d 98968e'), .045, .5, .6); hu = ss(.45, .72, fb(.5, 1343, 4)); gas = ss(.7, .2, np.abs(u - 1.6) / 1.6) * .05; mu = ss(.62, .76, fb(1, 1345, 4) + (1 - ju) * .14) * .4; c = mz(c * (1 - hu * .36)[..., None], rampa(fb(7, 1347, 2), hx('16221e 243530 36493f')), mu[..., None]); return H - gas, c, .62 - hu * .36
def venda():
    H, c, a, I, u, v, d, ju = losa_base(1361, 4, 2, hx('4c3a28 6a533a 896f50 a68a68 bfa583 d4bf9f'), .04, .5, .4); po = ss(.36, .66, fb(1, 1363, 4)); c = mz(c, rampa(fb(5, 1365, 3) * .6 + .3, hx('8c7350 a98e68 c4aa84 d8c3a0')), (po * .7)[..., None]); H = mz(H, np.percentile(H, 70) + fb(4, 1367, 3) * .03, po * .7); rng = np.random.RandomState(1369); M = lienzo()
    for k in range(34):
        x, y, an = rng.rand() * N, rng.rand() * N, rng.rand() * TAU; pts = []
        for i in range(16): pts.append((x, y)); an += (rng.rand() - .5) * .9; x += np.cos(an) * 9 * SS; y += np.sin(an) * 9 * SS * .6
        poli(M, pts, SS * (1.8 + rng.rand() * 1.4), .4 + rng.rand() * .6)
    m = M > 0; tr = (np.sin((XX * .6 + YY) * 2.4) * .5 + .5) * m; bo = ss(0, 1, np.clip(distance_transform_edt(m) / (SS * 1.2), 0, 1)); H = H + bo * .05 + tr * .01; c = np.where(m[..., None], rampa(M * .5 + tr * .2 + bo * .2 - .1, hx('6e5c42 92805f b5a37e d2c3a0 e8dcc0')), c); return H, c, np.full((N, N), .94)
def quitina():
    H, c, a = arena(); H = H * .7
    for f, s, um in ((3, 1381, .52), (2, 1383, .72)):
        F1, F2, ID, DX, DY = vor(P, Q, f, s, PX, PY, .85, 1); an = ID * TAU * 3; u = (DX * np.cos(an) + DY * np.sin(an)); v = (-DX * np.sin(an) + DY * np.cos(an)); e = np.hypot(u / .3, v / .21); m = (ID > um) * (e < 1); al = np.sqrt(np.clip(1 - e ** 2, 0, 1)); su = ss(.03, .0, np.abs(v)) + ss(.03, .0, np.abs(u + .12)); H = np.where(m, H + al * .12 - su * .03, H); br = rampa(al * .7 + ((ID * 53) % 1) * .3 - su * .3, hx('07100e 0f231c 1a3d2e 2c5e40 5a8a4e a8b464')); c = np.where(m[..., None], br, c); a = np.where(m, .28, a)
    return H, c, a
CAPAS5 = dict(arena=arena, arena_dura=arena_dura, arena_losa=arena_losa, cascajo=cascajo, grava_seca=grava_seca, sal=sal, barro_seco=barro_seco, losa_sahrim=losa_sahrim, roca_sahrim=roca_sahrim, palma=palma, arenisca=arenisca, adobe=adobe, relieve=relieve, nombres=nombres, losa_sol=losa_sol, basalto=basalto, lapis=lapis, losa_pozo=losa_pozo, venda=venda, quitina=quitina)
if __name__ == '__main__':
    filas = []; cual = sys.argv[2].split(',') if len(sys.argv) > 2 else list(CAPAS5)
    for k in cual:
        H, c, a = CAPAS5[k](); A, B, n = sacar(k, H, c, a); L = np.array([-.68, .6, .32]); L /= np.linalg.norm(L); d = np.clip((n * L).sum(-1), 0, 1); al = (A[..., :3] / 255.) ** 2.2; im = al * (d[..., None] * np.array([1.9, 1.7, 1.35]) + (B[..., 3:] / 255.) * np.array([.3, .38, .55])); filas.append((np.clip(im, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[:256])
    from PIL import Image
    cc = 4; R = [np.hstack(filas[i:i + cc] + [np.zeros((256, T, 3), np.uint8)] * (cc - len(filas[i:i + cc]))) for i in range(0, len(filas), cc)]; Image.fromarray(np.vstack(R)).save('/tmp/w/acto3d/suelos5.png'); print('ok')
