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
OJO = (31.0, 0.6, 83.6, 13.6)                                                                           # el globo: lugar y radio
# ---------------------------------------------------------------- la máscara: cuánto sale la cara (z) en cada lugar visto de frente, sin nariz ni labios ni ojos
_X = np.array([0, 8, 15, 22, 30, 38, 45, 52, 58, 62, 68.0])
_M = {74: (90, 89.5, 88, 85.5, 80.5, 73.5, 65.5, 55, 42, 31, 12), 60: (102, 101.6, 100.4, 97.8, 93, 86, 77.8, 67, 54.6, 43.6, 24), 42: (111.0, 110.7, 109.4, 106.4, 101, 93.4, 84.6, 72.8, 59.2, 47.8, 27), 28: (112.6, 112.4, 111.4, 108.8, 103.8, 96.4, 87, 74.6, 60.8, 49, 28),
      15: (109.8, 109.6, 108.8, 107.2, 103.8, 97.8, 89.2, 76.2, 61.2, 49, 28), 3: (104.8, 102.4, 98, 94.8, 93.6, 92, 87.6, 77.6, 63.2, 50.4, 28.5), -13: (103.6, 102.2, 99.6, 97.6, 96.8, 96.4, 94.2, 86.4, 71.2, 55.8, 30), -29: (104.8, 103.8, 101.4, 98, 93.6, 88, 80.6, 69.8, 56.6, 44.8, 24),
      -44: (108, 107, 104.2, 99.2, 91.2, 80.8, 69.6, 57.8, 46.2, 36, 17), -56: (108.2, 107.2, 104.2, 98.2, 88.8, 77.2, 65.2, 52.2, 39.4, 28.4, 9), -66: (106.6, 105.6, 102.2, 95.8, 86.4, 74.8, 61.6, 47, 33, 21.4, 2), -77: (105.2, 104, 100, 92.6, 81.4, 67.8, 52.8, 36, 20.4, 7.6, -12),
      -87: (106.4, 105, 99.8, 89.6, 75.4, 59.4, 43, 25.6, 9, -4, -26), -100: (100.6, 98.8, 92.2, 80.8, 65.4, 48, 30.6, 13, -4, -17, -39)}
_Y = np.array(sorted(_M)); _A = np.array([_M[k] for k in _Y], float); _S = RectBivariateSpline(_Y, np.concatenate([-_X[:0:-1], _X]), np.concatenate([_A[:, :0:-1], _A], 1), kx=3, ky=3, s=0)
_gy, _bx = np.arange(-104.0, 78.01, .5), np.arange(-70.0, 70.01, .5); _G = gaussian_filter(_S(_gy, _bx), 2.6); MASCARA = _G[:, 138:].copy(); _dy, _dx = np.gradient(_G, .5); PEND = (1 / np.sqrt(1 + _dx ** 2 + _dy ** 2))[:, 138:].copy()
_W = PchipInterpolator([-100.5, -99.4, -97, -93, -87, -77, -66, -56, -44, -30, -14, 0, 14, 28, 60, 90], [0, 4.4, 11.6, 17.6, 25.4, 35.8, 44.2, 49.6, 54.6, 59.8, 63.8, 64.0, 63.6, 63.4, 63.2, 59]); _wy = np.arange(-99.5, 90, .5); ANCHO = np.maximum(_W(_wy), 0); APEND = 1 / np.sqrt(1 + np.minimum(np.abs(np.gradient(ANCHO, .5)), 3.0) ** 2)

SESGO, ALM_Y, ALM_R, ALM_A = .150, 22.1, 27.2, 16.6                                                     # la almendra del ojo: cuánto sube hacia afuera (radianes), el arco de arriba (su medio y su radio) y su medio ancho
@njit(fastmath=True)
def almendra(x, y):
    """La abertura del ojo (de frente, desde su medio, x hacia afuera): negativo adentro. Grande y un poco rasgada: el párpado de arriba abierto en arco y la comisura de afuera cuatro milímetros más alta que el lagrimal."""
    x, y = roto(x, y, SESGO); a = math.sqrt((x + .9) ** 2 + (y + ALM_Y) ** 2) - ALM_R; b = math.sqrt((x - 1.0) ** 2 + (y - 26.5) ** 2) - 31.4; return max(a, b)
@njit(fastmath=True)
def cara(x, y, z):
    x = x - .9 * math.exp(-((y + 12.0) / 13.0) ** 2) * suave(92.0, 108.0, z) + .6 * math.sin(y * .041 + 2.1) * suave(20.0, 90.0, z); ax = abs(x); d = craneo(x, y, z)                                            # (la nariz se corrió un pelo donde se quebró)
    v = cruza((ax - _fila(ANCHO, y)) * _fila(APEND, y), (-(y + 49.0) - (z - 16.0) * .74) * .80, 7.0) if y < 40 else (ax - _fila(ANCHO, y)); v = cruza(v, 4.0 - z, 14.0); v = cruza(v, y - 58.0, 20.0); m = (z - _lee(MASCARA, ax, y)) * _lee(PEND, ax, y); d = une(d, cruza(v, m, 8.0), 8.0)
    if z > 30.0:
        ex, ey, ez, r = OJO; al = almendra(ax - ex, y - ey); gl = math.sqrt((ax - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2)
        d = une(d, hueso(ax, y, z, 11.0, 14.8, 102.6, 29.0, 19.2, 99.0, 3.5, 3.9), 9.0); d = une(d, hueso(ax, y, z, 29.0, 19.2, 99.0, 49.0, 17.0, 83.8, 3.9, 3.5), 9.0)                          # el arco de la ceja: suave, seguido hacia afuera
        d = quita(d, huevo_r(ax, y, z, 20.0, 4.6, 104.6, 8.4, 7.4, 8.6, 0.0, 0.0, .3), 7.0)            # el hueco junto a la nariz
        d = une(d, huevo_r(ax, y, z, 35.0, 14.0, 88.8, 16.0, 3.6, 6.8, 0.0, .28, .04), 4.5)             # la carne que le cae de la ceja sobre el párpado
        d = une(d, gl - (r + 1.6), 3.0)                                                                # los párpados sobre el globo
        d = quita(d, hueso(ax, y, z, 16.8, 6.4, 99.6, 30.0, 11.0, 99.4, .6, .9), 1.9); d = quita(d, hueso(ax, y, z, 30.0, 11.0, 99.4, 47.4, 9.4, 90.4, .9, .6), 1.9)                                # el pliegue, pegado a las pestañas
        d = quita(d, max(al, 79.0 - z), .9); d = quita(d, bola(ax, y, z, 14.6, -2.4, 97.0, 2.1), 1.5)  # la abertura y el lagrimal
        d = quita(d, hueso(ax, y, z, 18.0, -9.6, 100.4, 31.0, -12.4, 100.4, .4, .5), 3.4); d = quita(d, hueso(ax, y, z, 31.0, -12.4, 100.4, 43.0, -9.8, 95.2, .5, .3), 3.4)                         # la bolsa: apenas un surco
        # la nariz: angosta y derecha, con el golpe viejo que casi no se nota, la punta fina
        d = une(d, hueso(x, y, z, 0.0, 8.0, 102.0, 0.0, -9.0, 108.4, 4.6, 4.8), 8.0); d = une(d, hueso(x, y, z, 0.0, -9.0, 108.4, 0.0, -28.6, 115.2, 4.8, 5.0), 6.0)
        d = une(d, hueso(ax, y, z, 2.8, -4.0, 99.6, 4.6, -26.6, 104.6, 5.2, 5.8), 11.0); d = une(d, bola(x, y, z, 0.0, -30.8, 117.4, 5.7), 4.0); d = une(d, huevo_r(ax, y, z, 7.5, -34.6, 107.2, 3.6, 4.7, 7.8, .30, .30, 0.0), 4.8)
        d = une(d, hueso(x, y, z, 0.0, -36.2, 115.8, 0.0, -42.4, 108.0, 2.7, 3.2), 3.0); d = quita(d, huevo_r(ax, y, z, 4.8, -40.6, 110.0, 2.0, 2.5, 4.6, .35, .24, 0.0), 1.5); d = quita(d, hueso(ax, y, z, 13.4, -29.0, 107.2, 13.0, -39.6, 105.6, .8, 1.0), 3.6)
        # la boca cerrada, con cuerpo: el arco de arriba marcado, el labio de abajo lleno
        d = une(d, hueso(ax, y, z, 4.5, -56.6, 107.6, 12.6, -58.5, 104.6, 3.6, 3.2), 2.6); d = une(d, hueso(ax, y, z, 12.6, -58.5, 104.6, 22.2, -61.8, 97.6, 3.2, .9), 3.0); d = une(d, bola(x, y, z, 0.0, -59.2, 108.2, 2.7), 3.0)
        d = une(d, hueso(ax, y, z, 0.0, -68.6, 106.0, 8.6, -67.8, 104.8, 6.1, 5.6), 2.6); d = une(d, hueso(ax, y, z, 8.6, -67.8, 104.8, 20.8, -63.0, 97.8, 5.6, 1.0), 2.8)
        d = quita(d, hueso(ax, y, z, 0.0, -62.4, 113.8, 11.5, -61.8, 111.0, 1.05, 1.05), 1.2); d = quita(d, hueso(ax, y, z, 11.5, -61.8, 111.0, 23.2, -62.2, 100.8, 1.05, .9), 1.2)                     # la línea de los labios
        d = quita(d, hueso(x, y, z, 0.0, -44.6, 113.6, 0.0, -52.6, 113.2, 1.3, 1.8), 2.4); d = quita(d, bola(ax, y, z, 25.2, -62.8, 100.0, 2.0), 4.2); d = quita(d, hueso(ax, y, z, 0.0, -79.2, 110.6, 12.0, -78.0, 107.0, 3.2, 2.4), 5.0)
        d = une(d, huevo(x, y, z, 0.0, -89.4, 92.6, 12.4, 9.8, 15.6), 8.0)                               # el mentón
        d = quita(d, hueso(ax, y, z, 18.0, -40.0, 106.8, 27.0, -56.0, 100.0, .3, .4), 4.0)              # del ala a la boca, apenas
        d = max(d, -max(gl - (r + .5), al - .2))
    if ax > 45.0: d = une(d, oreja(ax, y, z), 3.0)
    return d
@njit(fastmath=True)
def cuello(x, y, z):
    ax = abs(x); d = hueso(x, y, z, 0.0, -30.0, -4.0, 0.0, -185.0, -16.0, 34.5, 40.0); d = une(d, hueso(ax, y, z, 42.0, -28.0, -12.0, 9.5, -174.0, 21.0, 5.6, 5.0), 11.0); d = une(d, hueso(x, y, z, 0.0, -110.0, 27.0, 0.0, -166.0, 19.0, 7.5, 7.0), 12.0)
    return une(d, hueso(ax, y, z, 20.0, -36.0, -34.0, 37.0, -190.0, -38.0, 20.0, 24.0), 18.0)
@njit(fastmath=True)
def cabeza(x, y, z): return une(cara(x, y, z), cuello(x, y, z), 11.0)

# ---------------------------------------------------------------- la piel: curtida, con el sol y el viento en la nariz y los pómulos
PIEL, RUBOR, SOMBRA, OJERA = c3(.545, .402, .326), c3(.545, .292, .236), c3(.285, .184, .152), c3(.205, .128, .116); LABIO_A, LABIO_B = c3(.335, .168, .146), c3(.455, .258, .222); CEJA, PESTA = c3(.130, .078, .060), c3(.050, .034, .034); TIZNE = c3(.150, .118, .104)
CABELLO = (c3(.172, .100, .068), c3(.360, .225, .150), c3(.052, .030, .023))                              # castaño rojizo: base, luz, hondo
def seg(P, a, b): a, b = np.asarray(a, float), np.asarray(b, float); t = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(P - a - (b - a) * t[:, None], axis=1), t
def linea(P, pts):
    """Distancia a una quebrada y por dónde va (0 a 1)."""
    d, s, n = np.full(len(P), 1e9), np.zeros(len(P)), len(pts) - 1
    for i in range(n): e, t = seg(P, pts[i], pts[i + 1]); k = e < d; d[k] = e[k]; s[k] = (i + t[k]) / n
    return d, s
CEJAS = np.array([(10.6, 8.6), (18, 11.4), (28, 15.6), (38, 18.7), (47, 18.4), (55.5, 14.2)]); CEJA_G = ([0, .14, .45, .75, 1], [1.5, 2.5, 2.3, 1.5, .4])
RASGUNOS = (((-45.5, -20), (-43.5, -31), (-40, -42)), ((-41, -24), (-42, -32)), ((27, -15), (36, -26), (41.5, -36)), ((38, -27), (43.5, -31)))
CICATRIZ = ((-36.5, 30), (-38.0, 19), (-41.0, 12), (-43.6, -8), (-46.0, -22), (-46.5, -33))                  # la vieja: le parte la ceja derecha y le baja por el pómulo
def abertura(x, y): return np.array([almendra(a, b) for a, b in zip(np.ravel(x), np.ravel(y))]) if np.size(x) else np.zeros(0)
def cuanto_cuello(P): x, y, z = P.T; q = y + 51 + .52 * np.maximum(z, 0) + .08 * np.maximum(-z, 0); return sm(.5, -6, q), np.exp(-((q + 15) / 17) ** 2)
def piel(P, N, hu, lejos=False, cerca=False):
    """P en milímetros de la cabeza. `cerca`: la ceja va pelo por pelo encima, así que debajo queda apenas su sombra. `lejos`: la del teléfono, con los ojos y la boca más grandes."""
    x, y, z = P.T; ax = np.abs(x); F2 = np.stack([ax, y], 1); S2 = np.stack([x, y], 1); fr = sm(20, 60, z); n1, n2, n4 = rn(P, .055, 3, 3), rn(P, .16, 5, 2), rn(P, .032, 9, 3); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); K = np.tile(PIEL, (len(P), 1)); os = lambda K, c, m: np.minimum(K, mez(K, c, m))
    K = mez(K, PIEL * [.92, .87, .84], .50 * sm(-.1, .55, n1)); K = mez(K, np.minimum(PIEL * [1.13, 1.13, 1.12], 1), .55 * sm(.05, .6, n4) * fr); luz = .62 * g(0, 38, 27, 17) + .80 * g(40, -11, 13, 6) + .55 * np.exp(-(x / 5) ** 2 - ((y + 12) / 16) ** 2) * sm(100, 112, z) + .40 * g(0, -88, 12, 7) + .30 * g(13, -51, 7, 4); K = mez(K, np.minimum(PIEL * [1.17, 1.16, 1.14], 1), np.clip(luz, 0, .8) * fr)
    K = mez(K, RUBOR, fr * np.clip(.46 * g(43, -21, 13, 9) + .55 * np.exp(-(x / 10) ** 2 - ((y + 32) / 9) ** 2) * sm(104, 117, z) + .28 * np.exp(-(x / 9) ** 2 - ((y + 10) / 12) ** 2) * sm(100, 110, z) + .22 * g(0, -90, 14, 8) + .16 * g(24, 30, 22, 12), 0, .75)); K = mez(K, RUBOR * .95, .60 * sm(58, 66, ax) * sm(20, 8, z) * sm(-34, -28, y) * sm(26, 20, y))
    # los planos de la cara: la sien, bajo el pómulo, los costados de la nariz, bajo la quijada
    K = os(K, SOMBRA, .42 * g(59, 12, 9, 17) * fr); K = os(K, SOMBRA, .56 * np.exp(-(((ax - 47) / 9) ** 2 + ((y + 41 - .7 * (ax - 47)) / 11) ** 2)) * fr); K = os(K, SOMBRA, .34 * g(12.5, -18, 4, 13) * fr); K = os(K, SOMBRA, .52 * sm(-90, -101, y) * sm(10, 40, z)); K = os(K, SOMBRA, .34 * sm(40, 54, ax) * sm(-62, -80, y) * fr)
    # los ojos: la cuenca, la ojera, las patas de gallo
    K = os(K, OJERA, .74 * np.exp(-(((ax - 31) / 17) ** 2 + ((y - 10.0) / 5.2) ** 2)) * fr); K = os(K, OJERA, .50 * np.exp(-(((ax - 15.5) / 5) ** 2 + ((y - 1) / 8) ** 2)) * fr); K = os(K, OJERA, .50 * np.exp(-(((ax - 30) / 14) ** 2 + ((y + 8.6) / 3.8) ** 2)) * fr); d, _ = linea(F2, [(17, -9.4), (24, -12.4), (33, -13.0), (43, -10.0)]); K = os(K, SOMBRA, .16 * sm(1.7, .3, d) * fr)
    for a, b in (((48.5, 4.2), (57.5, 8.6)), ((49.0, 1.2), (59.0, 1.6)), ((48.0, -2.4), (57.0, -6.0))): d, t = linea(F2, [a, b]); K = os(K, SOMBRA, .12 * sm(1.15, .25, d) * sm(1.0, .5, t) * fr)
    # la frente, el entrecejo, del ala a la boca
    for y0, w, q in ((31, 28, .05), (41, 30, .05)): K = os(K, SOMBRA, q * sm(1.3, .35, np.abs(y - y0 - 1.6 * np.sin(x * .075 + y0) - 1.0 * n2)) * sm(w, w * .55, ax) * fr)
    for s, h in ((1, 1.0), (-1, .7)): d, _ = linea(S2, [(s * 3.9, 9.5), (s * 4.3, 15), (s * 3.4, 23 * h)]); K = os(K, SOMBRA, .14 * sm(1.3, .25, d) * fr)
    d, t = linea(F2, [(17.8, -38), (23, -46), (28, -55), (30, -63)]); K = os(K, SOMBRA, .10 * sm(2.0, .3, d) * sm(1.0, .5, t) * fr); K = os(K, SOMBRA, .40 * np.exp(-(x / 15) ** 2 - ((y + 78.5) / 3.6) ** 2) * fr)
    # pecas del sol, la mugre del camino y los rasguños
    pe = cel(P, .20, 21); K = mez(K, PIEL * [.70, .50, .40], .78 * sm(.40, .18, pe[:, 0]) * (pe[:, 2] > -.05) * np.exp(-(((ax - 22) / 27) ** 2 + ((y + 17) / 12) ** 2)) * fr); K = mez(K, TIZNE * 2.1, .34 * sm(.18, .62, rn(P, .042, 33, 4) + .22 * sm(-60, -95, y) + .20 * np.exp(-((x + 40) / 16) ** 2 - ((y - 34) / 12) ** 2)) * (1 - .6 * np.exp(-(((ax - 30) / 20) ** 2 + (y / 10) ** 2))))
    for L in RASGUNOS: d, t = linea(S2, L); K = mez(K, RUBOR * [1.0, 1.08, 1.06], .26 * sm(2.6, .6, d) * fr); K = mez(K, c3(.430, .190, .150), (.30 if cerca else .62) * sm(1.05, .20, d + .5 * n2) * sm(1.08, .7, t) * fr)
    ti = np.exp(-((y + 13.5 + .10 * (ax - 34) + 2.0 * n2) / 4.6) ** 2) * sm(13, 22, ax) * sm(60, 44, ax) * sm(-.55, .25, n2 + .5 * n1 + .35 * np.sin(y * 2.1 + x * .2)); K = mez(K, TIZNE * 1.5, .50 * ti * fr)      # dos dedos de tizne debajo de los ojos: corta el reflejo de la nieve y del agua
    d, t = linea(S2, CICATRIZ); K = mez(K, np.minimum(PIEL * [1.10, .98, .96], 1), .85 * sm(1.9, .7, d) * fr); K = mez(K, RUBOR * [.92, .92, .95], .55 * sm(.8, .1, d) * fr)
    # la ceja: recta, baja y tupida
    d, t = linea(F2, CEJAS); gr = np.interp(t, *CEJA_G); pel = .90 + .10 * np.sin((ax * 1.0 - y * 1.1 * np.interp(ax, [8, 30, 54], [.2, -.5, -1.4])) * 2.6 + 2 * n2); K = mez(K, CEJA, np.clip(sm(gr + 1.0, gr - 1.1, d) * pel * (1 - .9 * sm(2.2, .9, np.abs(x + 39.0 - .16 * (y - 16)))), 0, 1) * (.55 if cerca else .96) * sm(70, 84, z))
    # los ojos: pestañas, borde húmedo y lagrimal
    al = abertura(ax - OJO[0], y - OJO[1]); ce = (z > 73) & (al > -3) & (al < 9) & (y > -10) & (y < 14); arr = sm(-1.6, 1.2, y - .6 - (ax - 31) * .15); K = mez(K, PESTA, np.where(ce, np.clip(sm(3.0, .6, al) * (.34 + .66 * arr), 0, 1), 0)); K = mez(K, PESTA, np.where(ce & (ax > 42) & (y > -2), sm(4.6, .9, al) * .9, 0)); K = mez(K, c3(.60, .33, .29), np.where((z > 74) & (al < .7), .75 * sm(-.4, .3, -al + .2) * (1 - arr), 0)); K = mez(K, c3(.66, .37, .33), .8 * np.exp(-(((ax - 14.8) / 1.9) ** 2 + ((y + 2.8) / 1.7) ** 2)) * fr)
    # la boca: seca del viento
    arriba, _ = linea(F2, [(0, -58.4), (4.5, -56.9), (12.6, -58.7), (22.8, -61.9)]); abajo, _ = linea(F2, [(0, -68.6), (8.6, -67.8), (16.5, -65.2), (22.6, -62.8)]); u = np.clip(ax / 23.2, 0, 1); lz = sm(90, 96, z); K = mez(K, LABIO_A, sm(1.2, -.4, arriba - np.interp(u, [0, .2, .6, 1], [3.4, 4.6, 3.7, .8])) * lz * sm(-64.6, -61.6, y)); K = mez(K, LABIO_B * (1 + .10 * np.sin(x * 2.3 + n2))[:, None], sm(1.2, -.5, abajo - np.interp(u, [0, .4, .8, 1], [6.9, 6.3, 3.6, .8])) * lz * sm(-61.4, -63.6, y)); K = mez(K, np.minimum(LABIO_B * 1.28, 1), .55 * np.exp(-((ax - 4) / 7) ** 2 - ((y + 68.2) / 2.2) ** 2) * lz)
    d, _ = linea(F2, [(0, -62.4), (11.5, -61.8), (23.4, -62.3)]); K = mez(K, c3(.200, .086, .078), sm(1.5, .3, d) * lz * .94); d = np.hypot((ax - 5.2) / 2.6, (y + 40.4) / 2.2); K = mez(K, c3(.175, .085, .072), sm(1.15, .55, d) * sm(100, 106, z) * sm(.2, -.3, N[:, 1]) * .95)
    if lejos: K = mez(K, c3(.130, .078, .066), .96 * sm(1.20, .80, np.hypot((ax - 31) / 18.0, (y - 7.5) / 12.0)) * sm(60, 72, z)); K = mez(K, c3(.395, .135, .115), .95 * sm(1.20, .80, np.hypot(x / 24.0, (y + 63) / 9.0)) * sm(80, 90, z))
    k, so = cuanto_cuello(P); K = K * mez(np.ones(3), c3(.86, .815, .79), k) * (1 - k * (.24 * so + .05 * sm(-125, -165, y) + .12 * sm(34, 58, ax)))[:, None]; K = K * (1 - .34 * np.clip(.5 - hu, 0, .5) * 2)[:, None] * (1 + .10 * sm(.55, .8, hu))[:, None]
    M = np.tile([.54, 0, .26, 0.0], (len(P), 1)); M[:, 2] *= 1 - .5 * k; lab = sm(1.2, -.5, abajo - 4.5) * lz * sm(-61, -64, y); M[:, 0] = np.where(lab > .3, .36, .55 + .05 * n2 - .12 * np.exp(-((x / 11) ** 2 + ((y + 22) / 24) ** 2)) * fr); return np.clip(K, 0, 1), np.clip(M, 0, 1)
def casco(P, C_, M, color):
    """Bajo el pelo el cráneo va de su color hondo: entre mecha y mecha no se ve la piel."""
    x, y, z = P.T; ax = np.abs(x); li = np.interp(ax, [0, 10, 26, 44, 56, 64, 80], [57, 56, 50, 34, 16, 1, -2]); k = np.clip(np.maximum(sm(-2.5, 4.0, y - li) * sm(-4, 4, y + 62 - np.clip(z + 10, 0, 90) * 1.2), sm(6, -8, z) * sm(-46, -30, y) * sm(60, 48, ax + np.maximum(0, -y) * .1)), 0, 1) * (1 - sm(56, 62, ax) * sm(26, 20, y) * sm(-26, -16, z)); return mez(C_, color, k), mez(M, c3(.60, 0, .1, 0), k), k

# ---------------------------------------------------------------- los ojos: gris azulado, con su borde oscuro
IRIS = c3(.235, .335, .365)
def globo(anillos, n, lado=1, r=None):
    """Un casquete con los anillos a la medida de la pupila y el iris, desde el medio del globo (mm, mirando a z). Da V, T, color y materia."""
    R = OJO[3] if r is None else r; V, T, K = [], [], []; k = lambda j, i: 0 if j == 0 else 1 + (j - 1) * n + i % n
    for q in anillos:
        for i in range(n if q else 1):
            a = 2 * math.pi * i / n + .13; X, Y = q * math.cos(a), q * math.sin(a); V.append((X, Y, math.sqrt(max(0, R * R - q * q)) + .6 * max(0, 1 - (q / 6.3) ** 2))); ra = .5 + .5 * math.sin(a * 9 + 1.7 * math.sin(a * 4) + lado)
            c = c3(.030, .028, .032) if q < 2.2 else IRIS * ([1.35, 1.12, .80] if q < 3.1 else [1.0, 1.0, 1.0]) * (.84 + .40 * ra) * (1.12 - .30 * Y / 6) if q < 5.5 else IRIS * .22 if q < 6.8 else mez(c3(.730, .690, .640), c3(.640, .400, .350), np.float64(np.interp(abs(X + .3 * Y), [7.8, 12.4], [0, .9]))); so = np.interp(Y, [-3, 1.0, 3.4], [0, .18, .62]); K.append(np.asarray(c) * (1 - so))
    for j in range(1, len(anillos)):
        for i in range(n): T += [(0, k(1, i), k(1, i + 1))] if j == 1 else [(k(j - 1, i), k(j, i), k(j, i + 1)), (k(j - 1, i), k(j, i + 1), k(j - 1, i + 1))]
    return np.array(V), np.array(T, np.int32), np.clip(np.array(K), 0, 1)
def parpadeo(P):
    """Cuánto baja cada punto cuando cierra el ojo: 1 en el canto del párpado de arriba, 0 en su pliegue y en las comisuras. Gira alrededor del medio de los globos: `CIERRA` grados lo cierran."""
    x, y, z = P.T; ax = np.abs(x); dx = ax - OJO[0]; an = np.degrees(np.arctan2(y - OJO[1] - SESGO * dx * .6, np.maximum(z - OJO[2], 1e-3))); gl = np.linalg.norm(np.stack([dx, y - OJO[1], z - OJO[2]], 1), axis=1); w = sm(45, 26, an) * (an > -4) * sm(20.8, 17.2, gl) * (z > OJO[2]); return w * np.clip(1 - (np.abs(dx + .2) / ALM_A) ** 2.2, 0, 1) * sm(-3.2, .6, y - OJO[1] - SESGO * dx)
CIERRA = 40.0

# ================================================================ la capucha: honda y en punta, de lana vieja, con su costura al medio y la orilla deshecha. Le hace sombra a la frente y deja afuera los ojos, también desde la cámara del juego (35 grados desde arriba)
_YE, _ZE = np.array([-260., -196, -176, -152, -113, -80, -45, -12, 14, 38, 62, 84, 106, 130, 160]), np.array([196., 160, 138, 128, 120, 112, 94, 58, 66, 89, 116, 137, 150, 156, 160])
@njit(fastmath=True)
def capa_vol(x, y, z):
    """Por dónde va la lana (mm de la cabeza): negativo adentro. Floja arriba, con el pico caído atrás, y abajo se junta en pliegues alrededor del cuello."""
    ax = abs(x); d = huevo(x, y, z, 0.0, 34.0, -4.0, 96.0, 92.0, 116.0); d = une(d, hueso(ax, y, z, 10.0, 66.0, 56.0, 6.0, 76.0, 126.0, 49.0, 25.0), 22.0); d = une(d, hueso(ax, y, z, 29.0, 52.0, 94.0, 62.0, 18.0, 82.0, 28.0, 26.0), 18.0); d = une(d, hueso(ax, y, z, 66.0, 12.0, 56.0, 86.0, -66.0, 26.0, 27.0, 34.0), 24.0); d = une(d, hueso(ax, y, z, 82.0, -48.0, 46.0, 88.0, -150.0, 46.0, 19.0, 30.0), 20.0)      # (y los costados, que bajan derechos hasta el pecho)
    d = une(d, hueso(x, y, z, 0.0, 80.0, 86.0, 0.0, 104.0, -6.0, 20.0, 26.0), 34.0); d = une(d, hueso(x, y, z, 0.0, 106.0, -6.0, 0.0, 127.0, -112.0, 28.0, 11.0), 32.0); d = une(d, hueso(x, y, z, 0.0, 70.0, -60.0, 0.0, 104.0, -114.0, 52.0, 16.0), 30.0); d = une(d, hueso(ax, y, z, 59.0, 2.0, 22.0, 72.0, -62.0, 2.0, 30.0, 33.0), 26.0)      # la punta: un lomo que sube desde la frente y termina en pico, atrás y arriba
    d = une(d, hueso(x, y, z, 0.0, 10.0, -56.0, 0.0, -70.0, -62.0, 60.0, 54.0), 30.0); d = une(d, hueso(ax, y, z, 76.0, -62.0, 0.0, 88.0, -138.0, -16.0, 36.0, 42.0), 24.0); d = une(d, huevo(x, y, z, 0.0, -160.0, -24.0, 128.0, 48.0, 96.0), 24.0); d = une(d, huevo(x, y, z, 0.0, -198.0, -24.0, 152.0, 38.0, 116.0), 18.0)
    d = une(d, huevo(x, y, z, 0.0, -204.0, 38.0, 80.0, 46.0, 73.0), 18.0)                                # el pliegue que cae sobre el pecho y cierra el cuello
    d = min(d, hueso(x, y, z, 0.0, 30.0, -8.0, 0.0, -188.0, -24.0, 74.0, 80.0))                          # (relleno: sin él quedaban paredes adentro, entre una masa y otra)
    a = math.atan2(x, -(z + 10.0)); fr = math.exp(-((z - 78.0) / 46.0) ** 2) * suave(-120.0, -165.0, y)   # (adelante los pliegues cuelgan en arco)
    r = math.sqrt((y + 150.0) ** 2 + (z - 52.0) ** 2); fi = math.atan2(y + 150.0, 52.0 - z); la = suave(18.0, 46.0, ax) * suave(30.0, 120.0, r) * suave(118.0, 78.0, y); d -= la * 4.2 * (abs(math.sin(fi * 3.6 + .9 * math.sin(fi * 2.3 + x * .02) + .5)) - .62)                            # las tiranteces que se abren en abanico desde la garganta hasta el pico
    ba = suave(10.0, -90.0, y) * suave(40.0, -20.0, z); d -= ba * (5.4 * (abs(math.sin(a * 3.6 + .8 * math.sin(a * 2.0 + .7) + y * .006)) - .62) + 1.8 * (abs(math.sin(a * 8.3 + 1.2 * math.sin(a * 3.0) - y * .010 + 1.0)) - .62)); d -= fr * 4.0 * (abs(math.sin((y + .0024 * x * x) * .085 + .4)) - .62)      # los que bajan por la nuca y los que cuelgan sobre el pecho
    return d + 1.7 * math.exp(-(x / 2.0) ** 2) - .7 * math.exp(-((ax - 5.5) / 2.6) ** 2)               # la costura del medio
@njit(fastmath=True)
def orilla(x, y):
    """Hasta dónde llega adelante, con el canto deshecho: ondas, mordidas anchas y tajos."""
    s = 1.0 if x > 0 else -1.0; w = y - .95 * abs(x) * suave(40.0, 84.0, y); a = max(0.0, math.sin(w * .150 + s * 1.9 + .9 * math.sin(w * .052 + s))); b = max(0.0, math.sin(w * .385 + s * .7))
    return np.interp(y, _YE, _ZE) + (1.6 * math.sin(w * .23 + s * 1.3) + 1.2 * math.sin(w * .61 + s * 2.1) + .9 * math.sin(w * 1.27 + s)) * suave(-44.0, 8.0, y) - (4.6 * a ** 5 + 3.2 * b ** 7) * suave(-34.0, 6.0, y)
@njit(fastmath=True)
def capucha_sdf(x, y, z):
    d = capa_vol(x, y, z); e = orilla(x, y) - z; g = 3.9 + 2.8 * math.exp(-(e / 7.0) ** 2); d = d - 1.6 * math.exp(-((e - 5.0) / 5.5) ** 2); a = math.atan2(x, -(z + 10.0)); return max(max(max(d, -(d + g)), -e), -204.0 - 66.0 * math.exp(-((math.pi - abs(a)) / .70) ** 2) + 6.0 * math.sin(a * 3.0 + 1.0) + 4.5 * math.sin(a * 8.0) + 2.5 * math.sin(a * 17.0) - y)
LANA_V = (c3(.118, .131, .108), c3(.318, .346, .284), c3(.043, .050, .041)); FORRO = (c3(.056, .060, .050), c3(.118, .122, .100), c3(.017, .019, .016)); HILO = c3(.400, .350, .262); BARRO, SANGRE_S = c3(.150, .112, .080), c3(.150, .034, .026)
def lana_verde(V, N, T, s0, it=4, gasto=.80, mugre=.5):
    """La lana del bosque: manchas de sol y de musgo, el hilo, los cantos gastados casi claros. Da color, materia y curva."""
    b, c, h = LANA_V; n1, n2, n4 = rn(V, 7.5, s0, 3), rn(V, 30, s0 + 1, 2), rn(V, 3.6, s0 + 2, 2); cv = hondo(V, N, T, it); K = mez(b, c, .34 * sm(-.05, .55, n1 + .35 * n2)); K = mez(K, h, .48 * sm(.05, .55, -n1 + .2 * n2)); K = mez(K, c3(.142, .136, .106), .55 * sm(.0, .5, n4)); K = mez(K, c3(.080, .100, .086), .50 * sm(.05, .55, -n4 + .3 * n1)); K = mez(K, h * .9, .86 * sm(.47, .30, cv)); K = mez(K, c * 1.08, gasto * sm(.535, .70, cv)); K = mez(K, BARRO, mugre * .55 * sm(.20, .55, rn(V, 12, s0 + 4, 3))); hi = rn(V * [1, .30, 1], 190, s0 + 7, 2) + .6 * rn(V * [.35, 1, 1], 230, s0 + 8, 1); q = cel(V, 58, s0 + 9); K = mez(K, c * 1.05, .42 * sm(.30, .12, q[:, 0]) * (q[:, 2] > .55)); K = mez(K, c3(.118, .096, .070), .50 * sm(.16, .42, rn(V, 14, s0 + 10, 3) + .25 * n2)); return np.clip(K * (1 + .27 * hi)[:, None], 0, 1), np.tile([.93, 0, .10, 0.0], (len(V), 1)), cv, n1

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
    x_ = Pieza('cara_c', en(V), Nw, T, K2, M2, C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(W.shape[1])), 1, 0, 1.0, 4700, cui, .036); x_.cuaja(); j = x_.j; WW = np.zeros((len(j[0]), p.nb)); np.put_along_axis(WW, np.asarray(j[7], int), np.asarray(j[8]), 1); p.cercas['cara'] = (j[0], j[1], j[2], j[4], j[5], WW); return en, R, k, de
def pon_ojos(p):
    """Los globos, cada uno en su hueso (`ojo_l`, `ojo_r`), y la luz que les queda quieta encima."""
    en, R, k, _ = marco(p); e = p.esq; import comun_cuerpos as C; H = C.qnor(C.cu.qdem(R)); [e.agrega(f'ojo_{l}', 'Head', en(n3(OJO[0] * s, OJO[1], OJO[2])), H) for l, s in (('l', 1), ('r', -1))]
    def hace(an, n, luz):
        A = [[], [], [], [], [], []]; o = 0
        for l, s in (('l', 1), ('r', -1)):
            c = n3(OJO[0] * s, OJO[1], OJO[2]); v, t, c_ = globo(an, n, s); br = .09 * sm(6.2, 5.0, np.hypot(v[:, 0], v[:, 1])) * (np.hypot(v[:, 0], v[:, 1]) > 2.2) + .02; G = [(v, u_(v), t, c_, np.stack([0 * br + .06, 0 * br, 0 * br + .10, br], 1), f'ojo_{l}')]      # (el iris guarda un resto de luz: debajo de la capucha los ojos no se apagan)
            if luz: q = u_(n3(.24, .30, .92)) * (OJO[3] + .95); a, b = n3(.95, 0, -.25), n3(0, .95, -.31); G.append((np.array([q - a - b, q + a - b, q + a + b, q - a + b]), np.tile(u_(q), (4, 1)), np.array([(0, 1, 2), (0, 2, 3)]), np.tile(c3(.95, .96, .97), (4, 1)), (.2, 0, 0, .34), 'Head'))
            for v_, n_, t_, k_, m_, h_ in G: A[0].append(en(v_ + c)); A[1].append(n_ @ R.T); A[2].append(np.asarray(t_) + o); A[3].append(k_); A[4].append(np.tile(m_, (len(v_), 1)) if np.ndim(m_) == 1 else m_); A[5].append(p.tabla(len(v_), **{h_: 1.0})); o += len(v_)
        return tuple(np.concatenate(q) for q in A)
    V, N, T, K, M, W = hace((0, 2.15, 5.4, 6.7, 10.0, 13.4), 9, True); p.mete('ojos', V, N, T, K, M, W, 9999, 1, piso=.80, liviana=1.0, nivel=0); p.cercas['ojos'] = hace((0, 1.4, 2.1, 2.3, 3.3, 4.5, 5.4, 6.3, 6.9, 9.0, 11.2, 12.9, 13.5), 20, True)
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
    nc = n; al = lambda x: -ALM_Y + math.sqrt(max(0, ALM_R ** 2 - (x + .9) ** 2))                         # el canto del párpado de arriba, en su marco girado
    for s in (1, -1):
        for x in np.linspace(-13.6, 16.4, 30): c_, s_ = math.cos(SESGO), math.sin(SESGO); y0 = al(x) - .2; X, Y = x * c_ - y0 * s_, x * s_ + y0 * c_; z0 = OJO[2] + math.sqrt(max(1, (OJO[3] + 1.5) ** 2 - X * X - Y * Y)); b = n3(OJO[0] + X, Y, z0); af = n3(.030 * X + r.normal(0, .07), .42 + r.normal(0, .06), .95); l = np.interp(x, [-13, 0, 16], [2.6, 5.2, 7.4]) * r.uniform(.85, 1.15); m1 = b + u_(af) * l * .6; p2 = b + u_(af + [0, .55, -.1]) * l; la = n3(.30, 0, 0); V.append(np.array([b - la, b + la, m1 - la * .7, m1 + la * .7, p2]) * [s, 1, 1]); T += [(n, n + 1, n + 3), (n, n + 3, n + 2), (n + 2, n + 3, n + 4)]; n += 5; K += [PESTA] * 5
    nr = n                                                                                              # los rasguños: un corte fino con su costra
    for L in RASGUNOS:
        c = np.array(L, float); c = np.stack([np.interp(np.linspace(0, 1, 6), np.linspace(0, 1, len(c)), c[:, q]) for q in (0, 1)], 1); P, N_ = _sobre(np.concatenate([c, 108 - .012 * c[:, :1] ** 2], 1), .22); d = u_(np.gradient(P, axis=0)); la = u_(np.cross(N_, d)) * (np.array([.10, .42, .55, .50, .34, .06]) * r.uniform(.8, 1.1))[:, None]; V.append(np.stack([P - la, P + la], 1).reshape(-1, 3)); T += [z for i in range(5) for z in ((n + 2 * i, n + 2 * i + 1, n + 2 * i + 3), (n + 2 * i, n + 2 * i + 3, n + 2 * i + 2))]; n += 12; K += [mez(c3(.340, .085, .070), c3(.480, .200, .150), np.float64(r.random())) for _ in range(12)]
    V = np.concatenate(V); T = np.array(T, np.int32); N = np.tile(n3(0, .25, 1), (len(V), 1)); N[:nc] = _sobre(V[:nc], 1.0, 1)[1]; N[nr:] = _sobre(V[nr:], .3, 1)[1]; W = p.tabla(len(V), Head=1.0); pa = np.zeros(len(V)); pa[nc:nr] = np.repeat(np.clip(1 - (np.abs(np.tile(np.linspace(-13.6, 16.4, 30), 2) + .2) / ALM_A) ** 2.2, 0, 1), 5); W[:, H] = 1 - pa; W[:, p.esq.i['parpado']] = pa; N = u_(N); p.cercas['cejas'] = (en(V), N @ R.T, G.derecho(V, N, T), np.array(K), np.tile([.62, 0, .1, 0.0], (len(V), 1)), W)
def pon_capucha(p, GR):
    """La capucha puesta (grupo del pelo: con un casco se va con él)."""
    en, R, k, _ = marco(p); V, N, T = f.malla_sdf(capucha_sdf, ((-166, -274, -166), (166, 172, 176)), 1.7, None, 3); x, y, z = V.T; a = np.arctan2(x, -(z + 10)); d = np.array([capa_vol(*q) for q in V]); e = np.array([orilla(q[0], q[1]) for q in V]) - z; from gente import parejo; ce = np.stack([0 * x, np.minimum(y, 45), np.interp(y, [-200, -100, 30, 120], [-22, -30, -5, 0])], 1); ad = (parejo(((N * (V - ce)).sum(1) < 0).astype(float)[:, None], T, 4)[:, 0] > .5) & (e > 2.0); Vm = V / 1000      # (`ad`: la cara de adentro, la que mira a la cabeza)
    K, M, cv, n1 = lana_verde(Vm, N, T, p.s0 + 700, 4); K2 = mez(FORRO[0], FORRO[1], sm(-.1, .5, rn(Vm, 24, p.s0 + 711, 3))); K2 = mez(K2, FORRO[2], .75 * sm(6, 60, e)); K = np.where(ad[:, None], K2, K); pu = (np.abs(x) < 6.6) & ~ad & (d > -1.5); t = np.where(z > 20, z * .9 - y * .5, -y); K = np.where((pu & (np.abs(x) > 2.4) & (np.mod(t, 11.0) < 4.6) & (np.abs(np.abs(x) - 4.6) < 1.9))[:, None], HILO, K); K = mez(K, LANA_V[2], .85 * (pu & (np.abs(x) < 1.7)))
    ro = .22 + .78 * sm(-34, 8, y); K = mez(K, LANA_V[1] * 1.10, .70 * ro * sm(3.8, .8, e) * (.5 + .5 * sm(-.3, .3, rn(Vm, 120, p.s0 + 712, 2)))); K = mez(K, LANA_V[2] * 1.3, .55 * (1 - ro) * ~ad * sm(13, 4, e)); K = np.where((~ad & (y > 4) & (np.abs(e - 9.5) < 1.1) & (np.mod(y, 9.0) < 5.0))[:, None], HILO * .92, K); K = mez(K, BARRO, .40 * sm(-140, -206, y) * sm(-.3, .3, rn(Vm, 22, p.s0 + 713, 3)) * ~ad)
    vi = .35 + .9 * sm(22, 2, e) + .35 * (np.abs(x) < 9) * ~ad - .22 * ad * sm(14, 40, e); W = p.cabeza_pesos(en(V)); vi = np.clip(vi, .08, 2)
    for nom, k, meta, liv, pi in (('capucha', ~(ad & (e > 13.0)), 1180, .28, .40), ('capucha_forro', ad & (e > 8.0), 300, .26, .24)):      # lo de afuera y el forro, cada uno por su lado: juntos, al bajar los triángulos se mezclaban las normales de las dos caras. El forro va unos milímetros más adentro: con pocos triángulos asomaba en los valles como un parche negro
        t = T[k[T].all(1)]; us = np.unique(t); j = np.full(len(V), -1); j[us] = np.arange(len(us)); Vp = V + N * (9.0 * sm(9, 34, e))[:, None] if nom != 'capucha' else V; p.mete(nom, en(Vp[us]), N[us] @ R.T, j[t].astype(np.int32), K[us], M[us], W[us], meta, 2, GR['pelo'], vi[us], .016, liv, piso=pi, fina=1.85 if nom == 'capucha' else 1.4)

# ================================================================ el pelo: castaño, partido al medio y metido en la capucha; los mechones que se le escapan y las dos trenzas
_Q = {0.0: [(2, 59, 107), (20, 54, 103), (43, 36, 87), (57, 10, 69), (62, -14, 50), (61, -40, 24)], .5: [(2, 73, 99), (27, 70, 93), (53, 47, 71), (67, 14, 46), (70, -14, 26), (64, -42, 4)], 1.0: [(2, 88, 86), (32, 84, 74), (60, 56, 46), (73, 20, 16), (73, -14, -4), (64, -46, -20)]}
_qk = np.array(sorted(_Q)); _qp = np.array([_Q[k] for k in _qk], float)
def guia(q, n): P = np.stack([np.interp(q, _qk, _qp[:, i, j]) for i in range(6) for j in range(3)]).reshape(6, 3); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return CubicSpline(s / s[-1], P)(np.linspace(0, 1, n))
# los que se le escapan (su lado, por dónde van en mm, ancho): dos en la frente, y los de las sienes
SUELTOS = ((-1, ((9, 61, 108), (17, 49, 116), (21, 34, 117), (22, 18, 115)), 4.6), (1, ((14, 60, 107), (25, 50, 113), (32, 37, 112), (35, 24, 109)), 5.0), (-1, ((40, 42, 92), (52, 22, 83), (57, 0, 76), (58, -24, 69)), 5.0), (1, ((44, 40, 88), (55, 16, 79), (60, -8, 71), (59, -32, 64)), 5.2))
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
COLETA = ((0, -34, -70, 33), (2, -82, -100, 23), (3, -114, -117, 17.5), (6, -168, -138, 14.5))          # por dónde se junta el pelo hasta la trenza de atrás: lugar y radio (mm)
@njit(cache=True)
def _recogido(x, y, z):
    """El pelo que se le ve por debajo de un casco: pegado al cráneo y juntándose en la nuca, de donde nace la trenza de atrás (mm)."""
    a = hueso(x, y, z, 0., -34., -70., 2., -82., -100., 33., 23.); b = hueso(x, y, z, 2., -82., -100., 3., -114., -117., 23., 17.5); c = hueso(x, y, z, 3., -114., -117., 6., -168., -138., 17.5, 14.5)
    g = min(max((y - 4.) / 30., 0.), 1.); return une(cabeza(x, y, z) - 6.2 + 5.0 * g, une(une(a, b, 10.), c, 8.), 15.)
def pon_nuca(p, GR):
    """Va en `pelo_bajo`: la capucha no lo necesita. Peinado hacia atrás: los surcos salen de la sien y de la coronilla y se juntan donde nace la trenza."""
    import comun_cuerpos as C
    en, R, k, de = marco(p); V, N, T = f.malla_sdf(_recogido, ((-92, -172, -162), (92, 66, 60)), 1.9, None, 3); N = u_(N); cola = np.min([np.subtract(*(lambda q: (q[0], a[3] + (b[3] - a[3]) * q[1]))(seg(V, a[:3], b[:3]))) for a, b in zip(COLETA, COLETA[1:])], 0); q = casco(V, np.tile(CABELLO[0], (len(V), 1)), np.tile([.5, 0, 0, 0.0], (len(V), 1)), CABELLO[0])[2]
    V, T, N, q = C.recorta(V, T, np.minimum(np.maximum((q - .34) * 12, 4.5 - cola), np.minimum(50 - V[:, 1], V[:, 1] + 166)), N, q[:, None]); N = u_(N); x, y, z = V.T; cae = sm(-58, -92, y) * sm(-62, -84, z); on = lambda a, s: .52 * np.sin(a * 25 + 1.9 * np.sin(a * 5 + s)) + .30 * np.sin(a * 57 + 2 + s) + .30 * rn(np.stack([a * 9, a * 0 + s, .012 * y], 1), 1.0, 5 + s, 2)
    eje = n3(.04, -.86, -.51); d = V - n3(2, -82, -100); d = d - (d @ eje)[:, None] * eje; S = on(np.arctan2(x - 1, y + 68), 1) * (1 - cae) + on(np.arctan2(d[:, 0], -(d @ n3(0, .51, -.86))), 4) * cae; V = V + N * (1.25 * S)[:, None]
    K = mez(CABELLO[2] * 1.5, CABELLO[0], sm(-.75, .25, S)); K = mez(K, CABELLO[1], .72 * sm(.10, .85, S) * sm(-.35, .5, N[:, 1] + .5 * np.abs(N[:, 0]))); K = K * (1 - .34 * sm(18, 46, y) - .22 * sm(-40, -62, y) * (1 - cae))[:, None] * (1 + .10 * rn(V, .05, 9, 2))[:, None]
    W = en(V); p.mete('nuca', W, C.normales_de(V, T) @ R.T, T, np.clip(K, 0, 1), np.tile([.50, 0, .18, 0.0], (len(V), 1)), p.cabeza_pesos(W), 340, 1, GR['pelo_bajo'], piso=.50, liviana=.40, fina=3.4)
def trenza(P, X, Nn, an, fo, paso, lados, anillos, dado=1):
    """Una trenza de tres cabos de verdad: cada cabo cruza por encima de los otros dos. P: por dónde va; X: el costado; Nn: hacia afuera; `an` y `fo`, el medio ancho y el medio fondo (por punto). Da V, N, T, color y por dónde va cada punto."""
    import comun_cuerpos as C
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; x = np.linspace(0, L[-1], anillos); at = lambda A: np.stack([np.interp(x, L, np.asarray(A, float)[:, q]) for q in range(3)], 1); Q, XX, NN = at(P), u_(at(X)), u_(at(Nn)); a_, f_ = np.interp(x, L, an), np.interp(x, L, fo); O = [[], [], [], [], []]; o = 0; r = np.random.default_rng(dado)
    for i in range(3):
        fa = 2 * math.pi * (x / paso + i / 3); c = Q + XX * (a_ * .58 * np.sin(fa))[:, None] + NN * (f_ * .50 * np.sin(2 * fa))[:, None]; v, n, t, uv = C.tubo_malla(c, a_ * .50, lados); j = np.r_[np.repeat(np.arange(len(c)), lados), 0, len(c) - 1]; h, w = (.5 + .5 * np.sin(2 * fa))[j], x[j] / L[-1]
        sa = ((v - c[j]) * NN[j]).sum(1) / np.maximum(a_[j] * .5, 1e-6)
        ton = mez(CABELLO[2] * 1.25, CABELLO[0], sm(-.3, .55, sa * .6 + h - .35)); ton = mez(ton, CABELLO[1], .80 * sm(.35, 1.0, sa) * sm(.35, .9, h)); O[0].append(v); O[1].append(n); O[2].append(t + o); O[3].append(np.clip(ton * (1 + .16 * np.sin(np.arange(len(v)) * 2.39 + i))[:, None], 0, 1)); O[4].append(w); o += len(v)
    return tuple(np.concatenate(q) for q in O)
