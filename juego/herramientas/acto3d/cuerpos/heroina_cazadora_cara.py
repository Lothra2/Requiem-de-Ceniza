"""La cabeza de la cazadora (1 ene 2027), medida sobre su hoja de diseño (../../b3d/referencias/cazadora_hoja.jpg, de frente y de perfil): los ojos entornados con la comisura de afuera más alta, la ceja baja y recta que casi los toca, el pómulo
ancho, la quijada firme, la nariz que alguna vez se quebró. Treinta y tantos años al sereno: patas de gallo, la frente marcada, los dos rasguños de la hoja.

Milímetros de la cabeza, como ../heroina_cara.py (de ahí son la oreja, el cráneo y el cuello): el origen en el medio de las orejas a la altura de los ojos, x a su izquierda, y arriba, z adelante. `A_M` los lleva a los metros del marco de
`gente_cara.marco`. Lo que tiene de nuevo: los ojos giran (`ojo_l`, `ojo_r`) y el párpado baja (`parpado`): puede mirar y parpadear."""
import math, numpy as np
from numba import njit
from scipy.interpolate import RectBivariateSpline, PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, suave
from heroina_cara import _lee, _fila, roto, huevo_r, oreja, craneo
from comun_cuerpos import sm, mez, rn, cel, hondo, u_
c3 = lambda *x: np.array(x, float); n3 = c3
ESC = 1.07                                                                                              # un metro de `gente_cara` por cada metro de la hoja
A_M = lambda V: np.asarray(V, float) / 1000 * ESC + [0, -.0040, -.0253]; DE_M = lambda q: (np.asarray(q, float) - [0, -.0040, -.0253]) / ESC * 1000
OJO = (30.8, 0.0, 84.0, 12.7)                                                                           # el globo: lugar y radio
# ---------------------------------------------------------------- la máscara: cuánto sale la cara (z) en cada lugar visto de frente, sin nariz ni labios ni ojos
_X = np.array([0, 8, 15, 22, 30, 38, 45, 52, 58, 62, 68.0])
_M = {74: (90, 89.5, 88, 85.5, 80.5, 73.5, 65.5, 55, 42, 31, 12), 60: (102.4, 102, 100.8, 98.2, 93.4, 86.4, 78.2, 67.5, 55, 44, 24), 42: (111.2, 110.9, 109.8, 107, 101.8, 94.2, 85.4, 73.6, 60, 48.5, 27), 28: (114.2, 113.9, 112.8, 110.2, 105.2, 97.6, 88, 75.4, 61.5, 49.5, 28),
      15: (113.2, 113.0, 112.2, 110.6, 107, 100.4, 90.8, 77, 61.5, 49, 28), 3: (107.2, 104.6, 99.4, 95.6, 94.2, 92, 87, 76.6, 62.5, 50, 28.5), -13: (105, 103.4, 100.4, 97.6, 96, 95, 92.2, 84.4, 70, 55.6, 30), -29: (105.6, 104.6, 102, 98.2, 93.2, 87.6, 81.0, 71.6, 59.4, 47.6, 26),
      -44: (109, 108, 105.2, 100.4, 92.8, 83.2, 73.2, 62.2, 51, 40.6, 20), -56: (109, 108, 105.2, 99.8, 91.2, 80.8, 70.2, 58.4, 46, 35, 14), -66: (107, 106, 102.8, 97.2, 89, 79, 67.6, 54.6, 41.2, 29.4, 8), -77: (105.6, 104.4, 101, 94.4, 84.6, 73, 60, 44.8, 29.4, 16, -5),
      -87: (107.4, 106, 101.6, 92.8, 80.6, 66.8, 52.4, 36, 19.4, 6.4, -17), -100: (101.6, 100, 94.6, 85, 71.6, 56, 40, 23, 6, -7, -30)}
_Y = np.array(sorted(_M)); _A = np.array([_M[k] for k in _Y], float); _S = RectBivariateSpline(_Y, np.concatenate([-_X[:0:-1], _X]), np.concatenate([_A[:, :0:-1], _A], 1), kx=3, ky=3, s=0)
_gy, _bx = np.arange(-104.0, 78.01, .5), np.arange(-70.0, 70.01, .5); _G = gaussian_filter(_S(_gy, _bx), 2.6); MASCARA = _G[:, 138:].copy(); _dy, _dx = np.gradient(_G, .5); PEND = (1 / np.sqrt(1 + _dx ** 2 + _dy ** 2))[:, 138:].copy()
_W = PchipInterpolator([-100.5, -99.4, -97, -93, -87, -77, -66, -56, -44, -30, -14, 0, 14, 28, 60, 90], [0, 5.5, 14.5, 21.5, 30.4, 41.0, 48.4, 52.6, 56.2, 60.2, 63.4, 64.0, 64.2, 64.8, 64.8, 60]); _wy = np.arange(-99.5, 90, .5); ANCHO = np.maximum(_W(_wy), 0); APEND = 1 / np.sqrt(1 + np.minimum(np.abs(np.gradient(ANCHO, .5)), 3.0) ** 2)

@njit(fastmath=True)
def almendra(x, y):
    """La abertura del ojo (de frente, desde su medio, x hacia afuera): negativo adentro. Entornada: el párpado de arriba casi recto y la comisura de afuera dos milímetros más alta."""
    x, y = roto(x, y, .120); a = math.sqrt((x + .8) ** 2 + (y + 30.0) ** 2) - 34.1; b = math.sqrt((x - .8) ** 2 + (y - 22.6) ** 2) - 27.0; return max(a, b)
@njit(fastmath=True)
def cara(x, y, z):
    x = x - .9 * math.exp(-((y + 12.0) / 13.0) ** 2) * suave(92.0, 108.0, z) + .6 * math.sin(y * .041 + 2.1) * suave(20.0, 90.0, z); ax = abs(x); d = craneo(x, y, z)                                            # (la nariz se corrió un pelo donde se quebró)
    v = cruza((ax - _fila(ANCHO, y)) * _fila(APEND, y), (-(y + 49.0) - (z - 16.0) * .74) * .80, 7.0) if y < 40 else (ax - _fila(ANCHO, y)); v = cruza(v, 4.0 - z, 14.0); v = cruza(v, y - 58.0, 20.0); m = (z - _lee(MASCARA, ax, y)) * _lee(PEND, ax, y); d = une(d, cruza(v, m, 8.0), 8.0)
    if z > 30.0:
        ex, ey, ez, r = OJO; al = almendra(ax - ex, y - ey); gl = math.sqrt((ax - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2)
        d = une(d, hueso(ax, y, z, 10.0, 11.4, 104.8, 29.0, 16.8, 101.0, 4.2, 4.6), 9.0); d = une(d, hueso(ax, y, z, 29.0, 16.8, 101.0, 49.0, 14.8, 84.6, 4.6, 3.8), 9.0)                         # el arco de la ceja: bajo por dentro, seguido hacia afuera
        d = quita(d, huevo_r(ax, y, z, 20.6, 3.6, 105.0, 8.8, 7.0, 9.0, 0.0, 0.0, .3), 7.0)            # el hueco junto a la nariz
        d = une(d, huevo_r(ax, y, z, 34.0, 10.2, 90.4, 17.0, 4.6, 7.6, 0.0, .28, .02), 4.5)             # la carne que le cae de la ceja sobre el párpado
        d = une(d, gl - (r + 1.7), 3.2)                                                                # los párpados sobre el globo
        d = quita(d, hueso(ax, y, z, 17.5, 4.8, 99.6, 30.0, 8.0, 99.8, .6, .9), 1.9); d = quita(d, hueso(ax, y, z, 30.0, 8.0, 99.8, 46.0, 6.0, 91.6, .9, .6), 1.9)                                  # el pliegue, pegado a las pestañas
        d = quita(d, max(al, 80.0 - z), .9); d = quita(d, bola(ax, y, z, 15.4, -1.8, 97.6, 2.1), 1.5)  # la abertura y el lagrimal
        d = quita(d, hueso(ax, y, z, 18.0, -8.6, 100.6, 31.0, -11.6, 100.4, .8, 1.0), 3.4); d = quita(d, hueso(ax, y, z, 31.0, -11.6, 100.4, 43.0, -9.4, 95.0, 1.0, .6), 3.4)                         # la bolsa: un surco
        d = quita(d, hueso(ax, y, z, 15.0, -6.0, 103.4, 27.0, -16.0, 101.4, 1.3, 1.5), 5.0)            # del lagrimal al pómulo
        # la nariz: el caballete con su golpe viejo, la punta redonda, las alas
        d = une(d, hueso(x, y, z, 0.0, 6.5, 103.8, 0.0, -9.0, 110.8, 6.2, 6.5), 8.0); d = une(d, hueso(x, y, z, 0.0, -9.0, 110.8, 0.0, -30.0, 117.0, 6.5, 6.9), 6.5)
        d = une(d, hueso(ax, y, z, 3.4, -4.0, 100.4, 6.0, -28.0, 105.8, 6.4, 7.3), 12.0); d = une(d, bola(x, y, z, 0.0, -32.6, 119.2, 7.1), 4.0); d = une(d, huevo_r(ax, y, z, 9.3, -36.6, 108.6, 4.5, 5.5, 8.8, .30, .30, 0.0), 5.5)
        d = une(d, hueso(x, y, z, 0.0, -38.4, 117.6, 0.0, -44.2, 108.8, 3.4, 3.9), 3.0); d = quita(d, huevo_r(ax, y, z, 5.7, -42.8, 111.6, 2.5, 3.1, 5.0, .35, .24, 0.0), 1.6); d = quita(d, hueso(ax, y, z, 16.4, -30.6, 108.4, 15.8, -41.5, 106.8, .8, 1.0), 4.0)
        # la boca cerrada, el labio de abajo lleno
        d = une(d, hueso(ax, y, z, 4.9, -57.2, 107.0, 13.2, -58.9, 103.8, 3.1, 2.8), 3.0); d = une(d, hueso(ax, y, z, 13.2, -58.9, 103.8, 22.4, -61.9, 97.2, 2.8, .9), 3.0); d = une(d, bola(x, y, z, 0.0, -59.4, 107.4, 2.3), 3.0)
        d = une(d, hueso(ax, y, z, 0.0, -67.9, 105.0, 9.0, -67.3, 103.8, 5.3, 4.9), 2.8); d = une(d, hueso(ax, y, z, 9.0, -67.3, 103.8, 21.0, -63.2, 97.6, 4.9, 1.0), 2.8)
        d = quita(d, hueso(ax, y, z, 0.0, -62.2, 113.0, 11.5, -61.9, 110.2, 1.05, 1.05), 1.3); d = quita(d, hueso(ax, y, z, 11.5, -61.9, 110.2, 23.6, -63.2, 100.6, 1.05, .9), 1.3)                     # la línea de los labios
        d = quita(d, hueso(x, y, z, 0.0, -45.5, 114.6, 0.0, -53.2, 113.4, 1.4, 1.9), 2.4); d = quita(d, bola(ax, y, z, 25.8, -63.8, 100.0, 2.3), 4.6); d = quita(d, hueso(ax, y, z, 0.0, -78.0, 110.6, 13.0, -76.8, 107.0, 3.4, 2.6), 5.5)
        d = une(d, huevo(x, y, z, 0.0, -88.6, 93.0, 15.5, 11.0, 17.0), 8.0)                              # el mentón
        d = quita(d, hueso(ax, y, z, 18.6, -39.0, 107.6, 29.0, -58.0, 99.4, 1.3, 1.5), 4.4); d = quita(d, hueso(ax, y, z, 27.0, -66.0, 98.6, 29.0, -79.0, 93.0, .9, .8), 4.6)                          # del ala a la boca, y de la comisura para abajo
        d = quita(d, hueso(ax, y, z, 3.6, 13.0, 116.0, 4.2, 22.0, 117.6, .5, .4), 2.6)                  # el entrecejo
        d = max(d, -max(gl - (r + .5), al - .2))
    if ax > 45.0: d = une(d, oreja(ax, y, z), 3.0)
    return d
@njit(fastmath=True)
def cuello(x, y, z):
    ax = abs(x); d = hueso(x, y, z, 0.0, -30.0, -2.0, 0.0, -185.0, -16.0, 40.0, 46.0); d = une(d, hueso(ax, y, z, 46.0, -28.0, -10.0, 11.0, -172.0, 27.0, 8.0, 7.0), 12.0); d = une(d, hueso(x, y, z, 0.0, -112.0, 35.0, 0.0, -166.0, 26.0, 10.5, 9.0), 10.0)
    return une(d, hueso(ax, y, z, 22.0, -36.0, -36.0, 40.0, -190.0, -40.0, 22.0, 26.0), 18.0)
@njit(fastmath=True)
def cabeza(x, y, z): return une(cara(x, y, z), cuello(x, y, z), 11.0)

# ---------------------------------------------------------------- la piel: curtida, con el sol y el viento en la nariz y los pómulos
PIEL, RUBOR, SOMBRA, OJERA = c3(.700, .530, .428), c3(.705, .385, .310), c3(.415, .275, .232), c3(.400, .262, .240); LABIO_A, LABIO_B = c3(.500, .250, .222), c3(.640, .362, .312); CEJA, PESTA = c3(.150, .092, .068), c3(.070, .046, .042)
CABELLO = (c3(.335, .205, .135), c3(.560, .372, .250), c3(.125, .074, .052))                              # castaño: base, luz, hondo
def seg(P, a, b): a, b = np.asarray(a, float), np.asarray(b, float); t = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(P - a - (b - a) * t[:, None], axis=1), t
def linea(P, pts):
    """Distancia a una quebrada y por dónde va (0 a 1)."""
    d, s, n = np.full(len(P), 1e9), np.zeros(len(P)), len(pts) - 1
    for i in range(n): e, t = seg(P, pts[i], pts[i + 1]); k = e < d; d[k] = e[k]; s[k] = (i + t[k]) / n
    return d, s
CEJAS = np.array([(9.6, 7.0), (18, 10.0), (28, 14.2), (38, 16.9), (47, 16.2), (55, 12.4)]); CEJA_G = ([0, .14, .45, .75, 1], [2.5, 3.7, 3.5, 2.3, .6])
RASGUNOS = (((-45.5, -20), (-43.5, -31), (-40, -42)), ((-41, -24), (-42, -32)), ((-38, -36), (-33.5, -44)), ((27, -13), (36, -25), (41.5, -36)), ((38, -27), (43.5, -31)))
def abertura(x, y): return np.array([almendra(a, b) for a, b in zip(np.ravel(x), np.ravel(y))]) if np.size(x) else np.zeros(0)
def cuanto_cuello(P): x, y, z = P.T; q = y + 51 + .52 * np.maximum(z, 0) + .08 * np.maximum(-z, 0); return sm(.5, -6, q), np.exp(-((q + 15) / 17) ** 2)
def piel(P, N, hu, lejos=False, cerca=False):
    """P en milímetros de la cabeza. `cerca`: la ceja va pelo por pelo encima, así que debajo queda apenas su sombra. `lejos`: la del teléfono, con los ojos y la boca más grandes."""
    x, y, z = P.T; ax = np.abs(x); F2 = np.stack([ax, y], 1); S2 = np.stack([x, y], 1); fr = sm(20, 60, z); n1, n2, n4 = rn(P, .055, 3, 3), rn(P, .16, 5, 2), rn(P, .032, 9, 3); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); K = np.tile(PIEL, (len(P), 1)); os = lambda K, c, m: np.minimum(K, mez(K, c, m))
    K = mez(K, PIEL * [.92, .87, .84], .50 * sm(-.1, .55, n1)); K = mez(K, np.minimum(PIEL * [1.13, 1.13, 1.12], 1), .55 * sm(.05, .6, n4) * fr); luz = .62 * g(0, 38, 27, 17) + .55 * g(36, -13, 13, 6) + .55 * np.exp(-(x / 5) ** 2 - ((y + 12) / 16) ** 2) * sm(100, 112, z) + .40 * g(0, -88, 12, 7) + .30 * g(13, -51, 7, 4); K = mez(K, np.minimum(PIEL * [1.17, 1.16, 1.14], 1), np.clip(luz, 0, .8) * fr)
    K = mez(K, RUBOR, fr * np.clip(.34 * g(43, -23, 14, 10) + .55 * np.exp(-(x / 10) ** 2 - ((y + 32) / 9) ** 2) * sm(104, 117, z) + .28 * np.exp(-(x / 9) ** 2 - ((y + 10) / 12) ** 2) * sm(100, 110, z) + .22 * g(0, -90, 14, 8) + .16 * g(24, 30, 22, 12), 0, .75)); K = mez(K, RUBOR * .95, .60 * sm(58, 66, ax) * sm(20, 8, z) * sm(-34, -28, y) * sm(26, 20, y))
    # los planos de la cara: la sien, bajo el pómulo, los costados de la nariz, bajo la quijada
    K = os(K, SOMBRA, .42 * g(59, 12, 9, 17) * fr); K = os(K, SOMBRA, .46 * np.exp(-(((ax - 49) / 9) ** 2 + ((y + 45 - .5 * (ax - 49)) / 12) ** 2)) * fr); K = os(K, SOMBRA, .34 * g(12.5, -18, 4, 13) * fr); K = os(K, SOMBRA, .52 * sm(-90, -101, y) * sm(10, 40, z)); K = os(K, SOMBRA, .34 * sm(40, 54, ax) * sm(-62, -80, y) * fr)
    # los ojos: la cuenca, la ojera, las patas de gallo
    K = os(K, OJERA, .62 * np.exp(-(((ax - 29) / 16) ** 2 + ((y - 7.5) / 5.5) ** 2)) * fr); K = os(K, OJERA, .50 * np.exp(-(((ax - 15.5) / 5) ** 2 + ((y - 1) / 8) ** 2)) * fr); K = os(K, OJERA, .52 * np.exp(-(((ax - 27) / 13) ** 2 + ((y + 9.0) / 4.6) ** 2)) * fr); d, _ = linea(F2, [(17, -8.4), (24, -11.6), (33, -12.2), (43, -9.0)]); K = os(K, SOMBRA, .44 * sm(1.7, .3, d) * fr)
    for a, b in (((48.5, 4.2), (57.5, 8.6)), ((49.0, 1.2), (59.0, 1.6)), ((48.0, -2.4), (57.0, -6.0))): d, t = linea(F2, [a, b]); K = os(K, SOMBRA, .42 * sm(1.15, .25, d) * sm(1.0, .5, t) * fr)
    # la frente, el entrecejo, del ala a la boca
    for y0, w, q in ((31, 28, .17), (41, 30, .15)): K = os(K, SOMBRA, q * sm(1.3, .35, np.abs(y - y0 - 1.6 * np.sin(x * .075 + y0) - 1.0 * n2)) * sm(w, w * .55, ax) * fr)
    for s, h in ((1, 1.0), (-1, .7)): d, _ = linea(S2, [(s * 3.9, 9.5), (s * 4.3, 15), (s * 3.4, 23 * h)]); K = os(K, SOMBRA, .30 * sm(1.3, .25, d) * fr)
    d, t = linea(F2, [(17.8, -38), (23, -46), (28, -55), (30, -63)]); K = os(K, SOMBRA, .34 * sm(2.0, .3, d) * sm(1.0, .5, t) * fr); K = mez(K, np.minimum(PIEL * 1.1, 1), .25 * sm(4.8, 3.0, d) * sm(1.6, 3.0, d) * fr); d, _ = linea(F2, [(26.5, -66), (29.0, -78)]); K = os(K, SOMBRA, .30 * sm(1.8, .3, d) * fr); K = os(K, SOMBRA, .40 * np.exp(-(x / 15) ** 2 - ((y + 78.5) / 3.6) ** 2) * fr)
    # pecas del sol, la mugre del camino y los rasguños
    pe = cel(P, .20, 21); K = mez(K, PIEL * [.78, .60, .50], .55 * sm(.36, .16, pe[:, 0]) * (pe[:, 2] > .05) * np.exp(-(((ax - 24) / 24) ** 2 + ((y + 16) / 13) ** 2)) * fr); K = mez(K, c3(.395, .300, .235), .40 * sm(.18, .62, rn(P, .042, 33, 4) + .22 * sm(-60, -95, y) + .20 * np.exp(-((x + 40) / 16) ** 2 - ((y - 34) / 12) ** 2)) * (1 - .6 * np.exp(-(((ax - 30) / 20) ** 2 + (y / 10) ** 2))))
    for L in RASGUNOS: d, t = linea(S2, L); K = mez(K, RUBOR * [1.0, 1.08, 1.06], .26 * sm(2.6, .6, d) * fr); K = mez(K, c3(.430, .190, .150), (.30 if cerca else .62) * sm(1.05, .20, d + .5 * n2) * sm(1.08, .7, t) * fr)
    # la ceja: recta, baja y tupida
    d, t = linea(F2, CEJAS); gr = np.interp(t, *CEJA_G); pel = .90 + .10 * np.sin((ax * 1.0 - y * 1.1 * np.interp(ax, [8, 30, 54], [.2, -.5, -1.4])) * 2.6 + 2 * n2); K = mez(K, CEJA, np.clip(sm(gr + 1.0, gr - 1.1, d) * pel, 0, 1) * (.55 if cerca else .96) * sm(70, 84, z))
    # los ojos: pestañas, borde húmedo y lagrimal
    al = abertura(ax - OJO[0], y - OJO[1]); ce = (z > 74) & (al > -3) & (al < 9) & (y > -9) & (y < 11); arr = sm(-1.6, 1.2, y - (ax - 30) * .13); K = mez(K, PESTA, np.where(ce, np.clip(sm(2.5, .5, al) * (.22 + .78 * arr), 0, 1), 0)); K = mez(K, PESTA, np.where(ce & (ax > 42) & (y > -2), sm(3.2, .7, al) * .8, 0)); K = mez(K, c3(.60, .33, .29), np.where((z > 74) & (al < .7), .75 * sm(-.4, .3, -al + .2) * (1 - arr), 0)); K = mez(K, c3(.66, .37, .33), .8 * np.exp(-(((ax - 15.6) / 1.9) ** 2 + ((y + 2.2) / 1.7) ** 2)) * fr)
    # la boca: seca del viento
    arriba, _ = linea(F2, [(0, -58.6), (4.9, -57.5), (13.2, -59.1), (23.2, -62.6)]); abajo, _ = linea(F2, [(0, -67.9), (9, -67.3), (17, -65.2), (23.0, -63.4)]); u = np.clip(ax / 23.6, 0, 1); lz = sm(90, 96, z); K = mez(K, LABIO_A, sm(1.2, -.4, arriba - np.interp(u, [0, .2, .6, 1], [3.0, 4.2, 3.2, .7])) * lz * sm(-64.6, -61.6, y)); K = mez(K, LABIO_B * (1 + .10 * np.sin(x * 2.3 + n2))[:, None], sm(1.2, -.5, abajo - np.interp(u, [0, .4, .8, 1], [6.0, 5.5, 3.0, .7])) * lz * sm(-61.4, -63.6, y)); K = mez(K, np.minimum(LABIO_B * 1.28, 1), .55 * np.exp(-((ax - 4) / 7) ** 2 - ((y + 68.2) / 2.2) ** 2) * lz)
    d, _ = linea(F2, [(0, -62.2), (11.5, -61.9), (24.4, -63.5)]); K = mez(K, c3(.200, .086, .078), sm(1.5, .3, d) * lz * .94); d = np.hypot((ax - 6.2) / 3.2, (y + 42.6) / 2.6); K = mez(K, c3(.175, .085, .072), sm(1.15, .55, d) * sm(100, 106, z) * sm(.2, -.3, N[:, 1]) * .95)
    if lejos: K = mez(K, c3(.130, .078, .066), .96 * sm(1.20, .80, np.hypot((ax - 30) / 18.0, (y - 6.5) / 11.5)) * sm(60, 72, z)); K = mez(K, c3(.395, .135, .115), .95 * sm(1.20, .80, np.hypot(x / 24.0, (y + 63) / 9.0)) * sm(80, 90, z))
    k, so = cuanto_cuello(P); K = K * mez(np.ones(3), c3(.66, .60, .57), k) * (1 - k * (.22 * so + .10 * sm(-125, -165, y) + .16 * sm(34, 58, ax)))[:, None]; K = K * (1 - .34 * np.clip(.5 - hu, 0, .5) * 2)[:, None] * (1 + .10 * sm(.55, .8, hu))[:, None]
    M = np.tile([.54, 0, .26, 0.0], (len(P), 1)); M[:, 2] *= 1 - .5 * k; lab = sm(1.2, -.5, abajo - 4.5) * lz * sm(-61, -64, y); M[:, 0] = np.where(lab > .3, .36, .55 + .05 * n2 - .12 * np.exp(-((x / 11) ** 2 + ((y + 22) / 24) ** 2)) * fr); return np.clip(K, 0, 1), np.clip(M, 0, 1)
def casco(P, C_, M, color):
    """Bajo el pelo el cráneo va de su color hondo: entre mecha y mecha no se ve la piel."""
    x, y, z = P.T; ax = np.abs(x); li = np.interp(ax, [0, 10, 26, 44, 56, 64, 80], [57, 56, 50, 34, 16, 1, -2]); k = np.clip(np.maximum(sm(-2.5, 4.0, y - li) * sm(-4, 4, y + 62 - np.clip(z + 10, 0, 90) * 1.2), sm(6, -8, z) * sm(-46, -30, y) * sm(60, 48, ax + np.maximum(0, -y) * .1)), 0, 1) * (1 - sm(56, 62, ax) * sm(26, 20, y) * sm(-26, -16, z)); return mez(C_, color, k), mez(M, c3(.60, 0, .1, 0), k), k

# ---------------------------------------------------------------- los ojos: gris azulado, con su borde oscuro
IRIS = c3(.345, .420, .455)
def globo(anillos, n, lado=1, r=None):
    """Un casquete con los anillos a la medida de la pupila y el iris, desde el medio del globo (mm, mirando a z). Da V, T, color y materia."""
    R = OJO[3] if r is None else r; V, T, K = [], [], []; k = lambda j, i: 0 if j == 0 else 1 + (j - 1) * n + i % n
    for q in anillos:
        for i in range(n if q else 1):
            a = 2 * math.pi * i / n + .13; X, Y = q * math.cos(a), q * math.sin(a); V.append((X, Y, math.sqrt(max(0, R * R - q * q)) + .6 * max(0, 1 - (q / 5.9) ** 2))); ra = .5 + .5 * math.sin(a * 9 + 1.7 * math.sin(a * 4) + lado)
            c = c3(.030, .028, .032) if q < 2.05 else IRIS * ([1.35, 1.12, .80] if q < 2.9 else [1.0, 1.0, 1.0]) * (.84 + .40 * ra) * (1.12 - .30 * Y / 6) if q < 5.1 else IRIS * .30 if q < 6.3 else mez(c3(.730, .690, .640), c3(.640, .400, .350), np.float64(np.interp(abs(X + .3 * Y), [7.2, 11.4], [0, .9]))); so = np.interp(Y, [-3, 1.0, 3.4], [0, .18, .62]); K.append(np.asarray(c) * (1 - so))
    for j in range(1, len(anillos)):
        for i in range(n): T += [(0, k(1, i), k(1, i + 1))] if j == 1 else [(k(j - 1, i), k(j, i), k(j, i + 1)), (k(j - 1, i), k(j, i + 1), k(j - 1, i + 1))]
    return np.array(V), np.array(T, np.int32), np.clip(np.array(K), 0, 1)
def parpadeo(P):
    """Cuánto baja cada punto cuando cierra el ojo: 1 en el canto del párpado de arriba, 0 en su pliegue y en las comisuras. Gira alrededor del medio de los globos: `CIERRA` grados lo cierran."""
    x, y, z = P.T; ax = np.abs(x); dx = ax - OJO[0]; an = np.degrees(np.arctan2(y - OJO[1] - .120 * dx * .6, np.maximum(z - OJO[2], 1e-3))); gl = np.linalg.norm(np.stack([dx, y - OJO[1], z - OJO[2]], 1), axis=1); w = sm(39, 21, an) * (an > -4) * sm(20.0, 16.4, gl) * (z > OJO[2]); return w * np.clip(1 - (np.abs(dx + .2) / 15.6) ** 2.2, 0, 1) * sm(-3.2, .6, y - OJO[1] - .120 * dx)
CIERRA = 34.0

# ================================================================ la capucha: lana verde, con su costura al medio, el pico atrás y la orilla vuelta que deja la cara entera afuera
_YE, _ZE = np.array([-260., -196, -176, -152, -113, -80, -45, -12, 14, 38, 62, 76, 100]), np.array([190., 140, 90, 54, 37, 38, 47, 64, 82, 102, 122, 134, 146])
@njit(fastmath=True)
def capa_vol(x, y, z):
    """Por dónde va la lana (mm de la cabeza): negativo adentro. Floja arriba, con el pico caído atrás, y abajo se junta en pliegues alrededor del cuello."""
    ax = abs(x); d = huevo(x, y, z, 0.0, 35.0, 2.0, 88.0, 90.0, 109.0); d = une(d, hueso(x, y, z, 0.0, 53.0, 54.0, 0.0, 50.0, 108.0, 49.0, 26.0), 22.0); d = une(d, hueso(ax, y, z, 26.0, 50.0, 92.0, 46.0, 26.0, 78.0, 25.0, 23.0), 16.0); d = une(d, hueso(x, y, z, 0.0, 72.0, -64.0, 0.0, 56.0, -118.0, 46.0, 10.0), 24.0); d = une(d, hueso(ax, y, z, 59.0, 2.0, 22.0, 72.0, -62.0, 2.0, 30.0, 33.0), 26.0)
    d = une(d, hueso(x, y, z, 0.0, 10.0, -56.0, 0.0, -70.0, -62.0, 60.0, 54.0), 30.0); d = une(d, hueso(ax, y, z, 72.0, -62.0, 2.0, 72.0, -135.0, -14.0, 33.0, 35.0), 24.0); d = une(d, huevo(x, y, z, 0.0, -158.0, -22.0, 110.0, 44.0, 88.0), 24.0); d = une(d, huevo(x, y, z, 0.0, -192.0, -22.0, 129.0, 34.0, 108.0), 16.0)
    d = une(d, huevo(x, y, z, 0.0, -204.0, 38.0, 80.0, 46.0, 73.0), 18.0)                                # el pliegue que cae sobre el pecho y cierra el cuello
    d = min(d, hueso(x, y, z, 0.0, 30.0, -8.0, 0.0, -188.0, -24.0, 74.0, 80.0))                          # (relleno: sin él quedaban paredes adentro, entre una masa y otra)
    a = math.atan2(x, -(z + 10.0)); fr = math.exp(-((z - 78.0) / 46.0) ** 2) * suave(-120.0, -165.0, y)   # (adelante los pliegues cuelgan en arco)
    r = math.sqrt((y + 150.0) ** 2 + (z - 52.0) ** 2); fi = math.atan2(y + 150.0, 52.0 - z); la = suave(18.0, 46.0, ax) * suave(30.0, 120.0, r) * suave(118.0, 78.0, y); d -= la * 4.2 * (abs(math.sin(fi * 3.6 + .9 * math.sin(fi * 2.3 + x * .02) + .5)) - .62)                            # las tiranteces que se abren en abanico desde la garganta hasta el pico
    ba = suave(10.0, -90.0, y) * suave(40.0, -20.0, z); d -= ba * (5.4 * (abs(math.sin(a * 3.6 + .8 * math.sin(a * 2.0 + .7) + y * .006)) - .62) + 1.8 * (abs(math.sin(a * 8.3 + 1.2 * math.sin(a * 3.0) - y * .010 + 1.0)) - .62)); d -= fr * 4.0 * (abs(math.sin((y + .0024 * x * x) * .085 + .4)) - .62)      # los que bajan por la nuca y los que cuelgan sobre el pecho
    return d + 1.7 * math.exp(-(x / 2.0) ** 2) - .7 * math.exp(-((ax - 5.5) / 2.6) ** 2)               # la costura del medio
@njit(fastmath=True)
def orilla(x, y): s = 1.0 if x > 0 else -1.0; return np.interp(y, _YE, _ZE) + 1.5 * math.sin(y * .23 + s * 1.3) + 1.1 * math.sin(y * .61 + s * 2.1) + .8 * math.sin(y * 1.27 + s)
@njit(fastmath=True)
def capucha_sdf(x, y, z):
    d = capa_vol(x, y, z); e = orilla(x, y) - z; g = 3.9 + 2.8 * math.exp(-(e / 7.0) ** 2); d = d - 1.6 * math.exp(-((e - 5.0) / 5.5) ** 2); a = math.atan2(x, -(z + 10.0)); return max(max(max(d, -(d + g)), -e), -204.0 - 30.0 * math.exp(-((math.pi - abs(a)) / .62) ** 2) + 6.0 * math.sin(a * 3.0 + 1.0) + 4.5 * math.sin(a * 8.0) + 2.5 * math.sin(a * 17.0) - y)
LANA_V = (c3(.268, .306, .226), c3(.446, .482, .364), c3(.092, .112, .082)); FORRO = (c3(.262, .218, .170), c3(.400, .345, .278), c3(.100, .078, .060)); HILO = c3(.585, .520, .385); BARRO, SANGRE_S = c3(.265, .205, .150), c3(.235, .070, .052)
def lana_verde(V, N, T, s0, it=4, gasto=.80, mugre=.5):
    """La lana del bosque: manchas de sol y de musgo, el hilo, los cantos gastados casi claros. Da color, materia y curva."""
    b, c, h = LANA_V; n1, n2, n4 = rn(V, 7.5, s0, 3), rn(V, 30, s0 + 1, 2), rn(V, 3.6, s0 + 2, 2); cv = hondo(V, N, T, it); K = mez(b, c, .62 * sm(-.05, .55, n1 + .35 * n2)); K = mez(K, h, .48 * sm(.05, .55, -n1 + .2 * n2)); K = mez(K, c3(.352, .330, .222), .60 * sm(.0, .5, n4)); K = mez(K, c3(.215, .262, .222), .45 * sm(.05, .55, -n4 + .3 * n1)); K = mez(K, h * .9, .86 * sm(.47, .30, cv)); K = mez(K, c * 1.08, gasto * sm(.55, .74, cv)); K = mez(K, BARRO, mugre * .55 * sm(.20, .55, rn(V, 12, s0 + 4, 3))); hi = rn(V * [1, .30, 1], 190, s0 + 7, 2) + .6 * rn(V * [.35, 1, 1], 230, s0 + 8, 1); q = cel(V, 58, s0 + 9); K = mez(K, c * 1.12, .60 * sm(.30, .12, q[:, 0]) * (q[:, 2] > .55)); K = mez(K, c3(.300, .250, .178), .50 * sm(.16, .42, rn(V, 14, s0 + 10, 3) + .25 * n2)); return np.clip(K * (1 + .17 * hi)[:, None], 0, 1), np.tile([.93, 0, .10, 0.0], (len(V), 1)), cv, n1

# ================================================================ cómo se le pone todo a la persona (`p`, ver heroina_cazadora.py)
def marco(p):
    import gente_cara as CA
    hh, R, k, loc = CA.marco(p.c, p.kc); return (lambda V, s=1: hh(0 * n3(0, 0, 0)) + (A_M(np.asarray(V, float) * [s, 1, 1]) * k) @ R.T), R, k * ESC / 1000, (lambda W: DE_M(loc(W)))
def pon_cara(p):
    """La cabeza en sus tres niveles, atada a la cabeza y al cuello, con el párpado en su hueso."""
    import comun_cuerpos as C
    en, R, k, de = marco(p); V, N, T = f.malla_sdf(cabeza, ((-94, -200, -100), (94, 125, 142)), 1.35, None, 3); V, T, N = C.recorta(V, T, V[:, 1] + 178, N); N = u_(N); hu = hondo(V, N, T, 2); x, y, z = V.T; ax = np.abs(x); W = p.cabeza_pesos(en(V)); pa = parpadeo(V); e = p.esq; e.agrega('parpado', 'Head', en((0, OJO[1], OJO[2])), C.qnor(C.cu.qdem(R))); W = np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))); W = W * (1 - pa)[:, None]; W[:, e.i['parpado']] = pa
    g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); ve = sm(12, 46, z) * sm(78, 56, y); cui = .12 + .55 * ve + ve * sm(56, 76, z) * (4.8 * g(30, 2, 18, 11) + 3.0 * g(0, -62, 27, 11) + 2.0 * g(0, -34, 17, 15) + 1.4 * g(33, 13, 24, 6) + .9 * g(20, -52, 12, 14)) + .25 * (y < -95) * (z > -20); K0, M0 = piel(V, N, hu); K0, M0, _ = casco(V, K0, M0, CABELLO[2]); K1, M1 = piel(V, N, hu, lejos=True); K1, M1, _ = casco(V, K1, M1, CABELLO[2]); K2, M2 = piel(V, N, hu, cerca=True); K2, M2, _ = casco(V, K2, M2, CABELLO[2]); Nw = N @ R.T
    p.mete('cara', en(V), Nw, T, K0, M0, W, 2050, 1, 0, cui, .036, 1.0, nivel=0, piso=.80, fina=1.0); p.mete('cara_lejos', en(V), Nw, T, K1, M1, W, 440, 1, 0, cui, .034, 1.0, nivel=1, piso=.84, fina=1.0); p.piel, p.rasgos = PIEL, dict(ancho=.94, largo=1.02, craneo=.97, craneo_alto=.95, cuello=.92)
    from gente import Pieza
    x_ = Pieza('cara_c', en(V), Nw, T, K2, M2, C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(W.shape[1])), 1, 0, 1.0, 5200, cui, .036); x_.cuaja(); j = x_.j; WW = np.zeros((len(j[0]), p.nb)); np.put_along_axis(WW, np.asarray(j[7], int), np.asarray(j[8]), 1); p.cercas['cara'] = (j[0], j[1], j[2], j[4], j[5], WW); return en, R, k, de
def pon_ojos(p):
    """Los globos, cada uno en su hueso (`ojo_l`, `ojo_r`), y la luz que les queda quieta encima."""
    en, R, k, _ = marco(p); e = p.esq; import comun_cuerpos as C; H = C.qnor(C.cu.qdem(R)); [e.agrega(f'ojo_{l}', 'Head', en(n3(OJO[0] * s, OJO[1], OJO[2])), H) for l, s in (('l', 1), ('r', -1))]
    def hace(an, n, luz):
        A = [[], [], [], [], [], []]; o = 0
        for l, s in (('l', 1), ('r', -1)):
            c = n3(OJO[0] * s, OJO[1], OJO[2]); v, t, c_ = globo(an, n, s); G = [(v, u_(v), t, c_, (.06, 0, .10, 0), f'ojo_{l}')]
            if luz: q = u_(n3(.24, .30, .92)) * (OJO[3] + .95); a, b = n3(.95, 0, -.25), n3(0, .95, -.31); G.append((np.array([q - a - b, q + a - b, q + a + b, q - a + b]), np.tile(u_(q), (4, 1)), np.array([(0, 1, 2), (0, 2, 3)]), np.tile(c3(.95, .96, .97), (4, 1)), (.2, 0, 0, .34), 'Head'))
            for v_, n_, t_, k_, m_, h_ in G: A[0].append(en(v_ + c)); A[1].append(n_ @ R.T); A[2].append(np.asarray(t_) + o); A[3].append(k_); A[4].append(np.tile(m_, (len(v_), 1))); A[5].append(p.tabla(len(v_), **{h_: 1.0})); o += len(v_)
        return tuple(np.concatenate(q) for q in A)
    V, N, T, K, M, W = hace((0, 2.0, 5.0, 6.3, 9.4, 12.5), 9, True); p.mete('ojos', V, N, T, K, M, W, 9999, 1, piso=.80, liviana=1.0, nivel=0); p.cercas['ojos'] = hace((0, 1.3, 2.0, 2.15, 3.1, 4.2, 5.0, 5.9, 6.4, 8.4, 10.4, 12.0, 12.6), 20, True)
def _sobre(P, alto, veces=7):
    """Lleva un punto (mm) a `alto` milímetros de la piel."""
    P = np.array(P, float); g = lambda Q: np.array([cabeza(*q) for q in Q])
    for _ in range(veces): d = g(P); N = u_(np.stack([g(P + z) - g(P - z) for z in np.eye(3) * .8], 1)); P = P + N * np.clip(alto - d, -5, 5)[:, None]
    return P, N
def pon_cejas(p):
    """De cerca, pelo por pelo; jugando, un trazo que se levanta un pelo de la piel. Y las pestañas."""
    import gente as G
    en, R, k, _ = marco(p); r = np.random.default_rng(17); H = p.esq.i['Head']; V, T, n = [], [], 0; t_ = np.linspace(0, 1, 6); d_ = np.linspace(0, 1, len(CEJAS)); cx, cy = (np.interp(t_, d_, CEJAS[:, q]) for q in (0, 1)); gr = np.interp(t_, *CEJA_G)
    for s in (1, -1):
        A = [_sobre(np.stack([cx, cy + q * gr * .80, 108 - .012 * cx ** 2], 1), 1.3)[0] for q in (1, -1)]; V.append(np.concatenate(A) * [s, 1, 1]); T += [z for i in range(5) for z in ((n + i, n + 6 + i, n + 7 + i), (n + i, n + 7 + i, n + 1 + i))]; n += 12
    V = np.concatenate(V); T = np.array(T, np.int32); N = _sobre(V * [1, 1, 1], 1.3, 1)[1]; p.mete('cejas', en(V), N @ R.T, G.derecho(V, N, T), CEJA * 1.05, (.7, 0, 0, 0), 'Head', 9999, 1, piso=.85, liviana=1.0, nivel=0); V, T, K, n = [], [], [], 0
    m = 150; u = r.uniform(0, 1, m) ** .92; bx, by, gr = np.interp(u, d_, CEJAS[:, 0]), np.interp(u, d_, CEJAS[:, 1]), np.interp(u, *CEJA_G); o = r.uniform(-.95, .85, m); l = r.uniform(4.6, 7.6, m) * np.interp(u, [0, .2, .7, 1], [.8, 1, .85, .48]); a = np.interp(u, [0, .10, .35, .7, .88, 1], [1.45, 1.05, .52, .02, -.42, -.58]) - .22 * o * np.interp(u, [0, .6, 1], [1, .7, .2]) + r.normal(0, 1, m) * np.interp(u, [0, .6, 1], [.13, .10, .04]); S = np.stack([bx, by + o * gr, 108 - .012 * bx ** 2], 1); D = np.stack([np.cos(a), np.sin(a), 0 * a], 1) * l[:, None]
    for s in (1, -1):
        q = [_sobre(S + D * f_, h_) for f_, h_ in ((0, .1), (.5, 1.1), (1.0, 1.5))]; P0, P1, P2 = (x[0] for x in q); N1 = q[1][1]; la = u_(np.cross(N1, P2 - P0)) * .36
        for i in range(m): V.append(np.array([P0[i] - la[i], P0[i] + la[i], P1[i] - la[i] * .9, P1[i] + la[i] * .9, P2[i]]) * [s, 1, 1]); T += [(n, n + 1, n + 3), (n, n + 3, n + 2), (n + 2, n + 3, n + 4)]; n += 5; K += [mez(CEJA * .85, CABELLO[0] * .95, np.float64(r.random() ** 1.6))] * 5
    nc = n; al = lambda x: -30.0 + math.sqrt(max(0, 34.1 ** 2 - (x + .8) ** 2))                         # el canto del párpado de arriba, en su marco girado
    for s in (1, -1):
        for x in np.linspace(-12.8, 15.4, 30): c_, s_ = math.cos(.120), math.sin(.120); y0 = al(x) - .2; X, Y = x * c_ - y0 * s_, x * s_ + y0 * c_; z0 = OJO[2] + math.sqrt(max(1, (OJO[3] + 1.5) ** 2 - X * X - Y * Y)); b = n3(OJO[0] + X, Y, z0); af = n3(.030 * X + r.normal(0, .07), .42 + r.normal(0, .06), .95); l = np.interp(x, [-13, 0, 15], [2.4, 4.6, 6.0]) * r.uniform(.85, 1.15); m1 = b + u_(af) * l * .6; p2 = b + u_(af + [0, .55, -.1]) * l; la = n3(.30, 0, 0); V.append(np.array([b - la, b + la, m1 - la * .7, m1 + la * .7, p2]) * [s, 1, 1]); T += [(n, n + 1, n + 3), (n, n + 3, n + 2), (n + 2, n + 3, n + 4)]; n += 5; K += [PESTA] * 5
    nr = n                                                                                              # los rasguños: un corte fino con su costra
    for L in RASGUNOS:
        c = np.array(L, float); c = np.stack([np.interp(np.linspace(0, 1, 6), np.linspace(0, 1, len(c)), c[:, q]) for q in (0, 1)], 1); P, N_ = _sobre(np.concatenate([c, 108 - .012 * c[:, :1] ** 2], 1), .22); d = u_(np.gradient(P, axis=0)); la = u_(np.cross(N_, d)) * (np.array([.10, .42, .55, .50, .34, .06]) * r.uniform(.8, 1.1))[:, None]; V.append(np.stack([P - la, P + la], 1).reshape(-1, 3)); T += [z for i in range(5) for z in ((n + 2 * i, n + 2 * i + 1, n + 2 * i + 3), (n + 2 * i, n + 2 * i + 3, n + 2 * i + 2))]; n += 12; K += [mez(c3(.340, .085, .070), c3(.480, .200, .150), np.float64(r.random())) for _ in range(12)]
    V = np.concatenate(V); T = np.array(T, np.int32); N = np.tile(n3(0, .25, 1), (len(V), 1)); N[:nc] = _sobre(V[:nc], 1.0, 1)[1]; N[nr:] = _sobre(V[nr:], .3, 1)[1]; W = p.tabla(len(V), Head=1.0); pa = np.zeros(len(V)); pa[nc:nr] = np.repeat(np.clip(1 - (np.abs(np.tile(np.linspace(-12.8, 15.4, 30), 2) + .2) / 15.6) ** 2.2, 0, 1), 5); W[:, H] = 1 - pa; W[:, p.esq.i['parpado']] = pa; N = u_(N); p.cercas['cejas'] = (en(V), N @ R.T, G.derecho(V, N, T), np.array(K), np.tile([.62, 0, .1, 0.0], (len(V), 1)), W)
def pon_capucha(p, GR):
    """La capucha puesta (grupo del pelo: con un casco se va con él)."""
    en, R, k, _ = marco(p); V, N, T = f.malla_sdf(capucha_sdf, ((-140, -256, -152), (140, 145, 150)), 1.7, None, 3); x, y, z = V.T; a = np.arctan2(x, -(z + 10)); d = np.array([capa_vol(*q) for q in V]); e = np.array([orilla(q[0], q[1]) for q in V]) - z; from gente import parejo; ce = np.stack([0 * x, np.minimum(y, 45), np.interp(y, [-200, -100, 30, 120], [-22, -30, -5, 0])], 1); ad = (parejo(((N * (V - ce)).sum(1) < 0).astype(float)[:, None], T, 4)[:, 0] > .5) & (e > 2.0); Vm = V / 1000      # (`ad`: la cara de adentro, la que mira a la cabeza)
    K, M, cv, n1 = lana_verde(Vm, N, T, p.s0 + 700, 4); K2 = mez(FORRO[0], FORRO[1], sm(-.1, .5, rn(Vm, 24, p.s0 + 711, 3))); K2 = mez(K2, FORRO[2], .75 * sm(6, 60, e)); K = np.where(ad[:, None], K2, K); pu = (np.abs(x) < 6.6) & ~ad & (d > -1.5); t = np.where(z > 20, z * .9 - y * .5, -y); K = np.where((pu & (np.abs(x) > 2.4) & (np.mod(t, 11.0) < 4.6) & (np.abs(np.abs(x) - 4.6) < 1.9))[:, None], HILO, K); K = mez(K, LANA_V[2], .85 * (pu & (np.abs(x) < 1.7)))
    K = mez(K, LANA_V[1] * 1.12, .62 * sm(6.5, 1.5, e) * (.6 + .4 * sm(-.3, .3, rn(Vm, 120, p.s0 + 712, 2)))); K = np.where((~ad & (np.abs(e - 9.5) < 1.1) & (np.mod(y, 9.0) < 5.0))[:, None], HILO * .92, K); K = mez(K, BARRO, .40 * sm(-140, -206, y) * sm(-.3, .3, rn(Vm, 22, p.s0 + 713, 3)) * ~ad)
    vi = .35 + .9 * sm(22, 2, e) + .35 * (np.abs(x) < 9) * ~ad - .22 * ad * sm(14, 40, e); W = p.cabeza_pesos(en(V)); vi = np.clip(vi, .08, 2)
    for nom, k, meta, liv, pi in (('capucha', ~(ad & (e > 13.0)), 1180, .28, .40), ('capucha_forro', ad & (e > 8.0), 300, .26, .34)):      # lo de afuera y el forro, cada uno por su lado: juntos, al bajar los triángulos se mezclaban las normales de las dos caras. El forro va unos milímetros más adentro: con pocos triángulos asomaba en los valles como un parche negro
        t = T[k[T].all(1)]; us = np.unique(t); j = np.full(len(V), -1); j[us] = np.arange(len(us)); Vp = V + N * (9.0 * sm(9, 34, e))[:, None] if nom != 'capucha' else V; p.mete(nom, en(Vp[us]), N[us] @ R.T, j[t].astype(np.int32), K[us], M[us], W[us], meta, 2, GR['pelo'], vi[us], .016, liv, piso=pi, fina=1.85 if nom == 'capucha' else 1.4)

# ================================================================ el pelo: castaño, partido al medio y metido en la capucha; los mechones que se le escapan y las dos trenzas
_Q = {0.0: [(2, 59, 107), (20, 54, 103), (43, 36, 87), (57, 10, 69), (62, -22, 50), (59, -62, 30)], .5: [(2, 73, 99), (27, 70, 93), (53, 47, 71), (67, 14, 46), (70, -22, 28), (62, -68, 10)], 1.0: [(2, 88, 86), (32, 84, 74), (60, 56, 46), (73, 20, 16), (73, -22, 0), (62, -74, -14)]}
_qk = np.array(sorted(_Q)); _qp = np.array([_Q[k] for k in _qk], float)
def guia(q, n): P = np.stack([np.interp(q, _qk, _qp[:, i, j]) for i in range(6) for j in range(3)]).reshape(6, 3); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return CubicSpline(s / s[-1], P)(np.linspace(0, 1, n))
# los que se le escapan (su lado, por dónde van en mm, ancho): dos en la frente, los de las sienes y los que bajan junto a la mandíbula
SUELTOS = ((-1, ((9, 61, 108), (17, 49, 116), (21, 34, 117), (22, 18, 115)), 4.6), (1, ((14, 60, 107), (25, 50, 113), (32, 37, 112), (35, 24, 109)), 5.0), (-1, ((40, 42, 92), (53, 20, 82), (59, -8, 74), (60, -38, 64), (55, -70, 56), (50, -98, 58)), 5.4), (1, ((44, 40, 88), (56, 14, 78), (62, -16, 68), (60, -48, 58), (52, -82, 54), (44, -112, 62)), 5.8),
           (-1, ((50, 30, 80), (61, 0, 64), (64, -34, 50), (62, -72, 42), (60, -112, 44), (52, -142, 58)), 4.6), (1, ((51, 28, 78), (62, -4, 62), (66, -40, 46), (64, -80, 40), (58, -118, 48)), 4.2))
def _tono(r): return mez(CABELLO[0] * .92, CABELLO[1], np.float64(np.clip(r.normal(.34, .22), 0, 1)))
def _mechas(fino, dado=5):
    """Da (V, N, T, color) en milímetros. `fino`: 1 para jugar, 2 de cerca."""
    import heroina_pelo as HP
    r = np.random.default_rng(dado); O = []; m = (7, 10)[fino - 1]; sc = (7, 9)[fino - 1]; nc = (3, 4)[fino - 1]
    def suma(P, D, an, co, tono, raiz=.0, nc=nc):
        V, N, w, t = HP.cinta(P, D, an, co, nc); w, t = w.ravel(), t.ravel(); N = N.reshape(-1, 3); s = .62 + .38 * sm(raiz, raiz + .22, t) - .22 * np.abs(w) ** 2 + .16 * np.exp(-((t - .30) / .14) ** 2) + .07 * np.sin(w * 8 + tono[0] * 70); O.append((V.reshape(-1, 3), N, HP.caras(len(P), nc), np.clip(tono * s[:, None], 0, 1)))
    for s in (1, -1):
        M_ = n3(s, 1, 1)
        for i in range(m):
            q = (i + .35) / m + r.uniform(-.02, .02); P = guia(q, sc); t = np.linspace(0, 1, sc); P, N_ = _sobre(P, 0, 5); P = P + N_ * ((2.4 + 3.2 * np.sin(np.pi * np.clip(t * 1.1, 0, 1)) + (i % 2) * 1.2) * np.interp(t, [0, .12], [.25, 1]))[:, None]; D = guia(min(1, q + .08), sc) - guia(max(0, q - .08), sc); suma(P * M_, D * M_ * s, np.interp(t, [0, .12, .5, 1], [7, 15, 17, 12]) * r.uniform(.95, 1.15) * 11 / m, np.interp(t, [0, .3, 1], [.8, 3.4, 2.4]), _tono(r), .02)
        for i in range((0, 12)[fino - 1]): q = r.uniform(0, 1); a = r.uniform(0, .35); P = guia(q, 40)[int(a * 39):int(min(1, a + .6) * 39) + 1]; P = P[np.linspace(0, len(P) - 1, 8).astype(int)]; P, N_ = _sobre(P, 0, 5); P = P + N_ * (5.2 + 1.6 * r.random()); D = np.gradient(P, axis=0); D = np.cross(N_, D); suma(P * M_, D * M_, np.interp(np.linspace(0, 1, 8), [0, .3, .8, 1], [.5, 3.4, 2.6, .3]), .6, _tono(r) * 1.12, nc=2)
    for s, P, an in SUELTOS:
        c = HP.curva(np.array(P, float), (7, 11)[fino - 1]); t = np.linspace(0, 1, len(c)); c[:, 0] += 1.3 * np.sin(t * 8 + an * 5) * t; M_ = n3(s, 1, 1); D = np.stack([np.full(len(c), 1.0), 0 * t, -.35 * np.ones(len(c))], 1)
        for k in range((1, 4)[fino - 1]): dz = 0 if fino == 1 else r.uniform(-.5, .5) * an; cc = c + n3(dz, 0, abs(dz) * .3) * (.5 + .5 * t[:, None]) + (r.normal(0, .8, 3) * t[:, None] ** 2 if k else 0); suma(cc * M_, D * M_ * s, np.interp(t, [0, .2, .7, 1], [.8, 1, .75, .12]) * an * (1.5 if fino == 1 else .62), .8, _tono(r) * 1.05, nc=3)
    o = 0; A = [[], [], [], []]
    for v, n, t, k in O: A[0].append(v); A[1].append(n); A[2].append(t + o); A[3].append(k); o += len(v)
    return tuple(np.concatenate(a) for a in A)
def pon_pelo(p, GR):
    import gente as G
    en, R, k, de = marco(p); Mm = (.50, 0, .20, 0); X = []
    for fi in (1, 2): V, N, T, K = _mechas(fi); W = en(V); X.append((W, u_(N) @ R.T, G.derecho(V, N, T), K, np.tile(Mm, (len(V), 1)).astype(float), p.cabeza_pesos(W)))
    for g, nom in (('pelo', 'pelo'), ('pelo_bajo', 'pelo_bajo')):                                      # lo mismo debajo de un casco abierto
        p.mete(nom, *X[0], 9999, 1, GR[g], piso=.55, liviana=.45); p.cercas[nom] = X[1]
def trenza(P, X, Nn, an, fo, paso, lados, anillos, dado=1):
    """Una trenza de tres cabos de verdad: cada cabo cruza por encima de los otros dos. P: por dónde va; X: el costado; Nn: hacia afuera; `an` y `fo`, el medio ancho y el medio fondo (por punto). Da V, N, T, color y por dónde va cada punto."""
    import comun_cuerpos as C
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; x = np.linspace(0, L[-1], anillos); at = lambda A: np.stack([np.interp(x, L, np.asarray(A, float)[:, q]) for q in range(3)], 1); Q, XX, NN = at(P), u_(at(X)), u_(at(Nn)); a_, f_ = np.interp(x, L, an), np.interp(x, L, fo); O = [[], [], [], [], []]; o = 0; r = np.random.default_rng(dado)
    for i in range(3):
        fa = 2 * math.pi * (x / paso + i / 3); c = Q + XX * (a_ * .58 * np.sin(fa))[:, None] + NN * (f_ * .50 * np.sin(2 * fa))[:, None]; v, n, t, uv = C.tubo_malla(c, a_ * .50, lados); j = np.r_[np.repeat(np.arange(len(c)), lados), 0, len(c) - 1]; h, w = (.5 + .5 * np.sin(2 * fa))[j], x[j] / L[-1]
        sa = ((v - c[j]) * NN[j]).sum(1) / np.maximum(a_[j] * .5, 1e-6)
        ton = mez(CABELLO[2] * 1.25, CABELLO[0], sm(-.3, .55, sa * .6 + h - .35)); ton = mez(ton, CABELLO[1], .80 * sm(.35, 1.0, sa) * sm(.35, .9, h)); O[0].append(v); O[1].append(n); O[2].append(t + o); O[3].append(np.clip(ton * (1 + .16 * np.sin(np.arange(len(v)) * 2.39 + i))[:, None], 0, 1)); O[4].append(w); o += len(v)
    return tuple(np.concatenate(q) for q in O)
