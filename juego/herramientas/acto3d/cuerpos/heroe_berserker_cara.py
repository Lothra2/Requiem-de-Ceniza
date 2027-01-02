"""La cabeza del berserker (2 ene 2027), medida sobre su hoja (../../b3d/referencias/berserker_hoja.jpg): un hombre del norte de cuarenta y largos, ancho de cara, quemado por el viento. Los ojos claros y hundidos, con la bolsa de no dormir; la ceja caída para
afuera (no está enojado: está de luto), la nariz ancha que le partieron dos veces, la boca que no se ve debajo del bigote. La barba castaña con canas le llega al pecho, es de mechones y va con él: cuelga de tres huesos (`cuelga_barba`). A los lados, dos trenzas
con anillas de plomo, una por cada hijo.

Milímetros de la cabeza, como heroe_templario_cara.py (de ahí son los ojos, el parpadeo, la quijada y cómo se siembra el pelo): el origen en el medio de las orejas a la altura de los ojos, x a su izquierda, y arriba, z adelante."""
import math, numpy as np
from numba import njit
from scipy.interpolate import RectBivariateSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, suave
import heroe_monje_cara as MC, heroe_templario_cara as TC, heroe_berserker_piel as PI
from heroe_monje_cara import _lee, _fila, roto, huevo_r, oreja, craneo
from heroe_templario_cara import A_M, DE_M, OJO, BOCA, GOZNE, CIERRA, CIERRA_B, seg, linea, parpadeo, quijada, marco, _gira_q, _briznas, _siembra
import comun_cuerpos as C
from comun_cuerpos import sm, mez, rn, cel, hondo, u_, qnor, cu
c3 = lambda *x: np.array(x, float); n3 = c3
# ---------------------------------------------------------------- la máscara: la del monje, más ancha y con treinta inviernos de mar encima (mm que sale la cara en cada lugar visto de frente)
_Y, _X = MC._Y, MC._X; _yy, _xx = np.meshgrid(_Y, _X, indexing='ij'); _g = lambda cx, cy, rx, ry: np.exp(-((_xx - cx) / rx) ** 2 - ((_yy - cy) / ry) ** 2)
_A = MC._A + 4.5 * _g(46, -15, 14, 10) - 4.5 * _g(50, -50, 13, 20) - 2.5 * _g(26, -34, 9, 11) - 3.0 * _g(63, 12, 9, 26) - 3.0 * _g(0, 66, 60, 20)
_S = RectBivariateSpline(_Y, np.concatenate([-_X[:0:-1], _X]), np.concatenate([_A[:, :0:-1], _A], 1), kx=3, ky=3, s=0); _gy, _bx = np.arange(-124.0, 92.01, .5), np.arange(-72.0, 72.01, .5); _G = gaussian_filter(_S(_gy, _bx), 2.6); MASCARA = _G[:, 142:].copy(); _dy, _dx = np.gradient(_G, .5); PEND = (1 / np.sqrt(1 + _dx ** 2 + _dy ** 2))[:, 142:].copy()
_W = PchipInterpolator([-121.4, -120.2, -117, -111, -103, -94, -84, -73, -60, -44, -28, -14, 0, 16, 36, 60, 92], [0, 8, 21, 33, 43, 51.5, 57.5, 61.8, 65.0, 68.0, 70.0, 70.8, 70.2, 70.0, 71.0, 69, 60]); _wy = np.arange(-121.5, 92, .5); ANCHO = np.maximum(_W(_wy), 0); APEND = 1 / np.sqrt(1 + np.minimum(np.abs(np.gradient(ANCHO, .5)), 3.0) ** 2)
@njit(fastmath=True)
def almendra(x, y):
    """La abertura del ojo (de frente, desde su medio, x hacia afuera): negativo adentro. El párpado de arriba cargado, que se cae hacia afuera: el que lloró y ya no."""
    x, y = roto(x, y, -.115); a = math.sqrt((x + 2.4) ** 2 + (y + 33.6) ** 2) - 37.0; b = math.sqrt((x - .6) ** 2 + (y - 25.8) ** 2) - 31.2; return max(a, b)
@njit(fastmath=True)
def cara(x, y, z):
    xn = x + 3.0 * math.exp(-((y + 9.0) / 8.0) ** 2) - 2.4 * math.exp(-((y + 30.0) / 11.0) ** 2); an = abs(xn)                          # (la nariz: dos veces partida, una para cada lado)
    x = x + .8 * math.sin(y * .035 + .6) * suave(20.0, 90.0, z); ax = abs(x); d = craneo(x, y, z)
    v = cruza((ax - _fila(ANCHO, y)) * _fila(APEND, y), (-(y + 83.0) - (z - 22.0) * .60) * .85, 9.0) if y < 40 else (ax - _fila(ANCHO, y)); v = cruza(v, 6.0 - z, 14.0); v = cruza(v, y - 60.0, 20.0); m = (z - _lee(MASCARA, ax, y)) * _lee(PEND, ax, y); d = une(d, cruza(v, m, 9.0), 9.0)
    if z > 30.0:
        ex, ey, ez, r = OJO; al = almendra(ax - ex, y - ey); gl = math.sqrt((ax - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2)
        # el arco de la ceja: una viga. Alto en el medio y caído hacia afuera (pena, no rabia), con el nudo del entrecejo
        d = une(d, hueso(ax, y, z, 8.0, 15.0, 111.4, 25.0, 17.8, 109.6, 6.4, 7.4), 8.0); d = une(d, hueso(ax, y, z, 25.0, 17.8, 109.6, 44.0, 14.6, 94.6, 7.4, 6.4), 10.0); d = une(d, hueso(ax, y, z, 44.0, 14.6, 94.6, 59.0, 3.6, 71.0, 6.4, 4.0), 14.0)
        d = quita(d, hueso(ax, y, z, 5.0, 31.0, 120.6, 6.8, 11.0, 119.4, 1.2, 1.9), 4.0); d = quita(d, hueso(ax, y, z, 13.0, 29.0, 118.8, 10.4, 17.0, 119.4, .7, 1.1), 3.5); d = quita(d, hueso(x, y, z, -7.0, 8.6, 117.0, 7.0, 7.6, 117.4, 1.0, .8), 3.0)
        d = quita(d, hueso(ax, y, z, 0.0, 37.0, 119.6, 30.0, 35.0, 112.0, 1.3, .8), 4.4); d = quita(d, hueso(ax, y, z, 0.0, 47.5, 117.0, 33.0, 46.0, 107.6, 1.1, .7), 4.4); d = quita(d, hueso(ax, y, z, -6.0, 57.5, 112.6, 24.0, 57.0, 108.0, .7, .4), 4.0)
        # el ojo: la cuenca honda, la carne de la ceja que le cae encima, la bolsa
        d = quita(d, huevo_r(ax, y, z, 19.0, 3.4, 104.0, 9.8, 9.4, 12.6, 0.0, 0.0, .3), 7.0); d = quita(d, huevo_r(ax, y, z, 34.0, .6, 102.5, 18.0, 9.8, 11.8, 0.0, .25, 0.0), 6.0); d = une(d, huevo_r(ax, y, z, 39.0, 9.0, 88.6, 17.0, 5.4, 9.0, 0.0, .30, -.34), 4.6)
        d = une(d, gl - (r + 1.8), 3.2); d = quita(d, hueso(ax, y, z, 18.6, 6.4, 97.6, 31.0, 8.4, 97.2, .8, .9), 2.0); d = quita(d, hueso(ax, y, z, 31.0, 8.4, 97.2, 46.5, 1.6, 88.0, .9, .7), 2.0)
        d = une(d, hueso(ax, y, z, 21.0, -12.4, 95.8, 39.0, -14.2, 91.4, 3.1, 2.9), 3.6); d = quita(d, hueso(ax, y, z, 18.2, -9.8, 100.8, 29.0, -20.4, 101.0, 1.2, 1.6), 3.8); d = quita(d, hueso(ax, y, z, 29.0, -20.4, 101.0, 47.0, -18.0, 94.6, 1.6, .9), 4.2)
        d = quita(d, max(al, 77.0 - z), .9); d = quita(d, bola(ax, y, z, 17.0, -1.8, 94.0, 2.1), 1.6)
        for k in range(4): d = quita(d, hueso(ax, y, z, 51.0, 1.0 - 5.0 * k, 84.0 - 1.0 * k, 64.0, 5.0 - 9.0 * k, 69.5, 1.1, .6), 3.2)
        # el pómulo ancho y el cachete lleno, curtido
        d = une(d, huevo_r(ax, y, z, 46.0, -19.0, 77.0, 19.0, 11.0, 13.0, 0.0, .64, -.20), 17.0); d = une(d, huevo_r(ax, y, z, 38.0, -42.0, 84.0, 15.0, 15.0, 12.0, 0.0, .5, 0.0), 16.0)
        # la nariz: ancha, aplastada en el puente, la punta gorda
        d = une(d, hueso(xn, y, z, 0.0, 7.0, 105.0, 0.0, -9.0, 112.6, 8.2, 9.2), 8.0); d = une(d, bola(xn, y, z, 0.0, -9.0, 115.0, 7.6), 4.5); d = une(d, hueso(xn, y, z, 0.0, -11.0, 112.0, 0.0, -30.0, 120.6, 8.8, 10.2), 6.0); d = une(d, hueso(an, y, z, 5.4, -4.0, 101.8, 11.4, -31.0, 107.4, 8.0, 10.0), 11.0)
        d = une(d, bola(xn, y, z, 0.0, -36.0, 122.6, 12.0), 6.0); d = une(d, huevo_r(an, y, z, 16.2, -38.6, 110.6, 8.6, 9.2, 12.0, .24, .30, 0.0), 6.0); d = une(d, huevo_r(an, y, z, 8.6, -40.0, 117.6, 8.2, 6.4, 7.8, .2, .3, 0.0), 6.0); d = une(d, hueso(xn, y, z, 0.0, -43.0, 120.0, 0.0, -49.0, 111.8, 6.0, 7.0), 5.0)
        d = quita(d, huevo_r(an, y, z, 11.6, -46.8, 115.4, 4.5, 3.3, 6.4, .18, .36, 0.0), 1.6); d = quita(d, hueso(an, y, z, 26.4, -30.0, 106.0, 27.0, -44.0, 103.6, 1.2, 1.4), 4.2)
        d = quita(d, hueso(ax, y, z, 25.4, -40.0, 109.0, 38.0, -62.0, 99.6, 2.2, 2.4), 5.0); d = quita(d, hueso(ax, y, z, 38.0, -62.0, 99.6, 40.0, -84.0, 91.0, 1.8, .9), 4.8)
        # la boca: casi no se ve
        d = une(d, hueso(ax, y, z, 4.6, -65.4, 114.4, 11.0, -66.2, 113.0, 2.8, 2.8), 3.4); d = une(d, hueso(ax, y, z, 11.0, -66.2, 113.0, 28.0, -74.8, 101.0, 2.8, 1.2), 3.4); d = une(d, huevo_r(ax, y, z, 6.0, -78.4, 110.4, 15.0, 4.6, 6.4, 0.0, .16, 0.0), 3.6); d = une(d, hueso(ax, y, z, 13.0, -78.0, 109.4, 28.0, -77.6, 100.4, 3.6, 1.2), 3.6)
        yb = BOCA - .8 - .0052 * ax * ax; d = quita(d, max(abs(y - yb) - 1.5 * (1 - suave(19.0, 28.0, ax)), max(ax - 28.0, 92.0 - .012 * ax * ax - z)), .7); d = quita(d, huevo(x, y, z, 0.0, BOCA - 3.0, 84.0, 21.0, 6.5, 15.0), 1.5)
        d = une(d, hueso(ax, y, z, 2.6, -57.4, 117.0, 15.0, -62.0, 114.0, 6.6, 6.8), 4.0); d = une(d, hueso(ax, y, z, 15.0, -62.0, 114.0, 32.0, -78.0, 101.0, 6.8, 5.6), 4.2); d = une(d, huevo(x, y, z, 0.0, -106.0, 94.0, 29.0, 17.0, 20.0), 8.0)
        d = max(d, -max(gl - (r + .5), al - .2))
    if z > -6.0: d = une(d, hueso(ax, y, z, 20.0, -106.0, 84.0, 50.0, -84.0, 56.0, 11.0, 9.6), 9.0); d = une(d, hueso(ax, y, z, 50.0, -84.0, 56.0, 62.0, -44.0, 26.0, 9.6, 6.0), 9.0)
    if ax > 48.0: d = une(d, oreja(ax, y, z), 3.4)
    return d
@njit(fastmath=True)
def cuello(x, y, z):
    ax = abs(x); d = hueso(x, y, z, 0.0, -40.0, -6.0, 0.0, -190.0, -24.0, 54.0, 62.0); d = une(d, hueso(ax, y, z, 50.0, -30.0, -12.0, 13.0, -176.0, 24.0, 9.0, 9.0), 11.0); return une(d, hueso(ax, y, z, 22.0, -36.0, -38.0, 46.0, -190.0, -46.0, 30.0, 36.0), 20.0)
@njit(fastmath=True)
def cabeza(x, y, z): return une(cara(x, y, z), cuello(x, y, z), 11.0)
@njit(fastmath=True)
def barba(x, y, z):
    """El bulto de la barba: nace en la patilla, tapa la quijada, se abre a los lados y cae hacia adelante en una punta."""
    ax = abs(x); d = hueso(ax, y, z, 63.0, -26.0, 20.0, 57.0, -74.0, 50.0, 6.0, 15.0); d = une(d, hueso(ax, y, z, 57.0, -74.0, 50.0, 34.0, -112.0, 82.0, 15.0, 27.0), 12.0)
    d = une(d, huevo(x, y, z, 0.0, -112.0, 92.0, 50.0, 32.0, 27.0), 14.0); d = une(d, hueso(ax, y, z, 20.0, -72.0, 104.0, 40.0, -104.0, 94.0, 7.0, 14.0), 9.0); d = une(d, huevo(x, y, z, 0.0, -154.0, 98.0, 78.0, 52.0, 30.0), 16.0); d = une(d, huevo(x, y, z, 2.0, -206.0, 104.0, 66.0, 54.0, 27.0), 16.0)
    d = une(d, hueso(x, y, z, 2.0, -226.0, 107.0, 5.0, -292.0, 112.0, 30.0, 8.0), 14.0); d = une(d, hueso(ax, y, z, 32.0, -214.0, 106.0, 28.0, -276.0, 110.0, 21.0, 6.0), 10.0); d = une(d, hueso(ax, y, z, 56.0, -172.0, 94.0, 60.0, -232.0, 97.0, 18.0, 5.0), 9.0); return d

# ---------------------------------------------------------------- la piel quemada por el viento
PIEL, RUBOR, SOMBRA, OJERA = c3(.640, .462, .372), c3(.640, .330, .262), c3(.300, .186, .150), c3(.265, .150, .136); LABIO = c3(.400, .232, .200); MUGRE = c3(.270, .206, .164); CENIZA_L = c3(.235, .250, .272)
CASTANO = (c3(.150, .102, .066), c3(.285, .202, .134), c3(.480, .360, .252)); CANOSO = (c3(.200, .166, .136), c3(.360, .306, .252), c3(.610, .550, .476)); HONDO_P = (c3(.116, .078, .050), c3(.210, .144, .094), c3(.345, .248, .168)); CEJA = (c3(.235, .150, .090), c3(.520, .385, .255)); PESTA = c3(.070, .046, .040); PLOMO = (c3(.330, .335, .350), c3(.620, .625, .640), c3(.120, .120, .130))
IRIS = c3(.300, .420, .490)                                                                              # claros, de hielo: lo único claro debajo del casco
CEJAS = np.array([(7.4, 14.6), (15, 18.0), (26, 20.4), (38, 18.6), (50.0, 11.6), (60, 2.4)]); CEJA_G = ([0, .14, .45, .75, 1], [3.6, 5.2, 5.0, 3.8, 1.6])
CICATRIZ = ((-58.0, 30), (-50.0, 12), (-40.0, -12), (-33.0, -30), (-29.0, -46)); RASGUNOS = (((39, -16), (46, -30)), ((33, -23), (39, -36)), ((-8, 26), (-3, 15)))
def abertura(x, y): return np.array([almendra(a, b) for a, b in zip(np.ravel(x), np.ravel(y))]) if np.size(x) else np.zeros(0)
def lleva_barba(P):
    """Cuánta barba hay en cada punto (quijada y cachete), y cuánto bigote."""
    x, y, z = P.T; ax = np.abs(x); n = 2.2 * rn(P, .16, 71, 2); arriba = np.interp(ax, [0, 9, 14, 24, 32, 40, 50, 60, 70], [-80, -81, -84, -80, -62, -50, -40, -24, 4]); ba = sm(2.5, -4.5, y + n - arriba) * sm(-16, -4, z + .10 * (y + 60)); bi = sm(-49.0, -54.0, y + .05 * ax + .6 * n) * sm(-86.0, -76.0, y) * sm(44, 36, ax + .4 * n) * (z > 84); return ba, bi
def piel(P, N, hu, lejos=False, cerca=False):
    """P en milímetros de la cabeza. `lejos`: la del teléfono, con los ojos más grandes."""
    x, y, z = P.T; ax = np.abs(x); F2 = np.stack([ax, y], 1); S2 = np.stack([x, y], 1); fr = sm(20, 60, z); n1, n2, n4 = rn(P, .055, 3, 3), rn(P, .16, 5, 2), rn(P, .032, 9, 3); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); K = np.tile(PIEL, (len(P), 1)); os = lambda K, c, m: np.minimum(K, mez(K, c, np.clip(m, 0, 1)))
    K = mez(K, PIEL * [.92, .84, .80], .55 * sm(-.1, .55, n1)); K = mez(K, np.minimum(PIEL * [1.12, 1.10, 1.08], 1), .50 * sm(.05, .6, n4) * fr); luz = .60 * g(0, 40, 30, 15) + .80 * g(44, -13, 14, 6) + .55 * np.exp(-((x - 1) / 7) ** 2 - ((y + 12) / 16) ** 2) * sm(104, 114, z) + .5 * g(28, 19, 20, 5); K = mez(K, np.minimum(PIEL * [1.20, 1.17, 1.14], 1), np.clip(luz, 0, .85) * fr)
    # el viento y el frío: cachetes, nariz y orejas coloradas, con las venitas
    ve = sm(.42, .62, rn(P, .30, 15, 3)); K = mez(K, RUBOR, fr * np.clip(.80 * g(44, -25, 17, 13) + .90 * np.exp(-(x / 17) ** 2 - ((y + 35) / 12) ** 2) * sm(102, 118, z) + .40 * np.exp(-(x / 11) ** 2 - ((y + 8) / 14) ** 2) * sm(100, 112, z) + .22 * g(22, 34, 26, 12), 0, .88)); K = mez(K, RUBOR * [.86, .68, .66], .40 * ve * fr * np.clip(g(44, -25, 16, 12) + np.exp(-(x / 16) ** 2 - ((y + 36) / 11) ** 2), 0, 1)); K = mez(K, RUBOR * .98, .74 * sm(60, 68, ax) * sm(20, 8, z) * sm(-36, -30, y) * sm(26, 20, y))
    K = os(K, SOMBRA, .46 * g(62, 12, 9, 17) * fr); K = os(K, SOMBRA, .50 * np.exp(-(((ax - 53) / 9) ** 2 + ((y + 46 - .7 * (ax - 53)) / 12) ** 2)) * fr); K = os(K, SOMBRA, .46 * g(18, -18, 4, 13) * fr)
    # los ojos: la cuenca roja, la ojera de no dormir, las patas de gallo de mirar el mar
    K = os(K, OJERA, .84 * np.exp(-(((ax - 33) / 18) ** 2 + ((y - 8.4) / 5.4) ** 2)) * fr); K = os(K, OJERA, .66 * np.exp(-(((ax - 16.5) / 5.6) ** 2 + ((y - 1) / 9) ** 2)) * fr); K = os(K, OJERA, .74 * np.exp(-(((ax - 31) / 16) ** 2 + ((y + 10.4) / 4.8) ** 2)) * fr); d, _ = linea(F2, [(17, -10.0), (24, -16.5), (34, -20.0), (47, -16.8)]); K = os(K, SOMBRA, .52 * sm(2.2, .3, d) * fr)
    for a, b in (((50, 2.0), (64, 5.0)), ((50.5, -3.0), (65, -4.6)), ((49.6, -8.0), (63, -14.0)), ((48, -13), (58, -23))): d, t = linea(F2, [a, b]); K = os(K, SOMBRA, .66 * sm(1.5, .25, d) * sm(1.0, .4, t) * fr)
    for y0, w, q in ((36.5, 38, .66), (47.0, 40, .62), (57.4, 32, .44)): K = os(K, SOMBRA, q * sm(1.7, .35, np.abs(y - y0 + .0024 * x * x - 1.0 * n2)) * sm(w, w * .5, ax) * fr)
    for s, h in ((1, 1.0), (-1, .8)): d, _ = linea(S2, [(s * 5.0, 11), (s * 6.4, 19), (s * 4.8, 31 * h)]); K = os(K, SOMBRA, .76 * sm(2.0, .25, d) * fr)
    d, t = linea(F2, [(24, -38), (30, -48), (37, -60), (40, -72)]); K = os(K, SOMBRA, .78 * sm(3.2, .3, d) * sm(1.05, .6, t) * fr)
    pe = cel(P, .12, 21); K = mez(K, PIEL * [.70, .50, .40], .50 * sm(.36, .20, pe[:, 0]) * (pe[:, 2] > .36) * fr * (y > -50)); K = mez(K, MUGRE, .36 * sm(.14, .60, rn(P, .042, 33, 4) + .20 * sm(.5, .30, hu)) * (1 - .6 * np.exp(-(((ax - 32) / 20) ** 2 + (y / 10) ** 2))))
    for L in RASGUNOS: d, t = linea(S2, L); K = mez(K, c3(.330, .075, .058), .70 * sm(1.1, .2, d + .6 * n2) * sm(1.1, .6, t) * fr)
    d, t = linea(S2, CICATRIZ); K = mez(K, np.minimum(PIEL * [1.16, 1.02, .98], 1), .88 * sm(2.8, 1.0, d) * fr); K = mez(K, RUBOR * [.90, .84, .88], .6 * sm(1.0, .1, d) * fr)
    d, t = linea(F2, CEJAS); gr = np.interp(t, *CEJA_G); pel = .84 + .16 * np.sin((ax * 1.0 - y * 1.1 * np.interp(ax, [8, 30, 54], [.2, -.5, -1.4])) * 2.3 + 2 * n2); K = mez(K, mez(CEJA[0], CEJA[1], sm(.15, .75, rn(P, .5, 41, 2) + .2)), np.clip(sm(gr + 1.0, gr - 1.2, d) * pel * (1 - .9 * sm(3.0, 1.0, np.abs(x + 51.0 - .4 * (y - 14)))), 0, 1) * (.72 if cerca else .97) * sm(62, 78, z))
    ba, bi = lleva_barba(P); q = np.clip(np.maximum(ba, bi), 0, 1); K = mez(K, mez(CASTANO[0], CASTANO[1], sm(-.3, .5, rn(P * [1, .3, .4], .5, 43, 2))) * .80, q * .97)
    al = abertura(ax - OJO[0], y - OJO[1]); ce = (z > 71) & (al > -3) & (al < 9) & (y > -13) & (y < 14); arr = sm(-1.6, 1.2, y - .4 + (ax - 32) * .11); K = mez(K, PESTA, np.where(ce, np.clip(sm(2.4, .5, al) * (.22 + .78 * arr), 0, 1), 0)); K = mez(K, c3(.68, .36, .31), np.where((z > 72) & (al < .8), .85 * sm(-.5, .3, -al + .2) * (1 - arr), 0)); K = mez(K, c3(.68, .36, .31), .8 * np.exp(-(((ax - 17.2) / 1.9) ** 2 + ((y + 1.9) / 1.7) ** 2)) * fr)
    lz = sm(90, 96, z); yb = BOCA - .8 - .0052 * ax * ax; K = mez(K, LABIO, sm(.6, -.6, np.abs(y - yb + 4.0) - np.interp(np.clip(ax / 26, 0, 1), [0, .5, 1], [3.0, 2.4, .3])) * lz * .9); K = mez(K, c3(.110, .050, .044), sm(2.4, .6, np.abs(y - yb)) * sm(30, 25, ax) * lz * .96); d = np.hypot((ax - 11.6) / 4.2, (y + 46.8) / 3.0); K = mez(K, c3(.160, .074, .062), sm(1.15, .55, d) * sm(102, 110, z) * sm(.2, -.3, N[:, 1]) * .95)
    if lejos: K = mez(K, c3(.200, .110, .092), .92 * sm(1.20, .80, np.hypot((ax - 32) / 19.0, (y - 6) / 12.0)) * sm(58, 70, z))
    K = K * (1 - .40 * np.clip(.5 - hu, 0, .5) * 2)[:, None] * (1 + .12 * sm(.55, .8, hu))[:, None]; M = np.tile([.52, 0, .24, 0.0], (len(P), 1)); M[:, 0] = .54 + .05 * n2 - .12 * np.exp(-((x / 15) ** 2 + ((y + 26) / 22) ** 2)) * fr; M = mez(M, c3(.72, 0, .12, 0), q); return np.clip(K, 0, 1), np.clip(M, 0, 1)
RAYA = ([0, 10, 24, 40, 52, 62, 72, 84], [68, 69, 66, 52, 34, 10, 2, 0])
def tiene_pelo(P):
    x, y, z = P.T; ax = np.abs(x); li = np.interp(ax, *RAYA); k = np.maximum(sm(-3.0, 5.0, y - li + 3 * rn(P, .09, 51, 2)) * sm(-4, 4, y + 62 - np.clip(z + 10, 0, 90) * 1.2), sm(6, -8, z) * sm(-80, -60, y)); return np.clip(k, 0, 1) * (1 - sm(60, 66, ax) * sm(28, 20, y) * sm(-28, -18, z) * sm(9, -2, z))
# ---------------------------------------------------------------- ponerla en su sitio
def esculpe():
    V, N, T = f.malla_sdf(cabeza, ((-98, -205, -112), (98, 125, 152)), 1.30, None, 3); V, T, N = C.recorta(V, T, V[:, 1] + 182, N); V = _gira_q(V, quijada(V), CIERRA_B); N2 = C.normales_de(V, T); return V, N2 * np.sign((N2 * u_(N)).sum(1).mean()), T
def pon_cara(p):
    """La cabeza en sus tres niveles, atada a la cabeza, al cuello, al párpado y a la quijada."""
    import gente as G
    en, R, k, de = marco(p); V, N, T = esculpe(); hu = hondo(V, N, T, 2); x, y, z = V.T; ax = np.abs(x); e = p.esq; H = qnor(cu.qdem(R)); e.agrega('quijada', 'Head', en(n3(*GOZNE)), H); e.agrega('parpado', 'Head', en((0, OJO[1], OJO[2])), H); W = p.cabeza_pesos(en(V)); W = np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))); pa, qu = parpadeo(V), quijada(V); W = W * ((1 - pa) * (1 - qu))[:, None]; W[:, e.i['parpado']] += pa; W[:, e.i['quijada']] += qu * (1 - pa)
    g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); ve = sm(12, 46, z) * sm(78, 56, y); cui = .10 + .55 * ve + ve * sm(54, 74, z) * (4.8 * g(32, 1, 19, 11) + .5 * g(0, -72, 30, 12) + 2.4 * g(0, -34, 24, 15) + 1.6 * g(32, 16, 26, 8) + .8 * g(26, -50, 12, 14)) - .07 * (y < -90); Nw = N @ R.T; O = []; pe = tiene_pelo(V)
    for q in (dict(), dict(lejos=True), dict(cerca=True)): K, M = piel(V, N, hu, **q); O.append((mez(K, mez(CASTANO[0], CASTANO[1], .25 + .4 * rn(V * [1, .25, .4], .35, 77, 2)) * .8, .92 * pe), mez(M, c3(.72, 0, .1, 0), pe)))
    p.mete('cara', en(V), Nw, T, *O[0], W, 1560, 1, 0, cui, .036, 1.0, nivel=0, piso=.72, fina=1.0); p.mete('cara_lejos', en(V), Nw, T, *O[1], W, 420, 1, 0, cui, .034, 1.0, nivel=1, piso=.78, fina=1.0); p.piel, p.rasgos = PIEL, dict(ancho=1.05, largo=1.02, craneo=1.0, craneo_alto=1.0, cuello=1.3)
    x_ = G.Pieza('cara_c', en(V), Nw, T, *O[2], C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(W.shape[1])), 1, 0, 1.0, 3100, cui, .034); x_.cuaja(); j = x_.j; WW = np.zeros((len(j[0]), p.nb)); np.put_along_axis(WW, np.asarray(j[7], int), np.asarray(j[8]), 1); p.cercas['cara'] = (j[0], j[1], j[2], j[4], j[5], WW); p._cara = (V, N, T, W, hu); return en, R, k, de
def pon_ojos(p):
    v = TC.IRIS, TC.almendra; TC.IRIS = IRIS
    try: TC.pon_ojos(p)
    finally: TC.IRIS = v[0]
    m = p.L[-1]; oj = lambda V, K: K * (1 - .38 * (K.min(1) > .42) * (V.std(0).sum() > 0))[:, None]; m.C = oj(m.V, m.C); m.M[:, 3] = np.where(m.M[:, 3] < .2, m.M[:, 3] * .62, m.M[:, 3] * .7); q = list(p.cercas['ojos']); q[3] = oj(q[0], np.asarray(q[3], float)); q[4] = q[4] * 1.0; q[4][:, 3] *= .62; p.cercas['ojos'] = tuple(q)
def pon_cejas(p):
    """La ceja pelo por pelo: larga, tupida, que le hace sombra."""
    import gente as G
    en, R, k, _ = marco(p); V, N, T, W, hu = p._cara; x, y, z = V.T; ax = np.abs(x); si = np.where(x >= 0, 1.0, -1.0); d, t = linea(np.stack([ax, y], 1), CEJAS); ce = sm(1.0, -.6, d - np.interp(t, *CEJA_G)) * (z > 62) * (1 - sm(2.6, 1.0, np.abs(x + 51.0 - .4 * (y - 14))))
    def hace(fi): r = np.random.default_rng(5 + fi); I = _siembra(V, ce, (6.6, 2.7)[fi], r); n = len(I); q = np.interp(t[I], [0, .12, .4, .75, 1], [1.25, .85, .30, -.35, -.80]) + .16 * r.normal(0, 1, n); D = np.stack([np.cos(q) * si[I], np.sin(q), .16 + 0 * q], 1); v, nn, tt, kk, w = _briznas(p, V, N, W, I, D, r.uniform(9.0, 15.0, n), np.full(n, (3.8, 1.7)[fi]) * r.uniform(.7, 1.2, n), r.uniform(1.6, 4.0, n), mez(CEJA[0], CEJA[1], np.clip(r.normal(.42, .28, n), 0, 1)), 8); v = en(v); nn = nn @ R.T; return v, nn, G.derecho(v, nn, tt), kk, np.tile([.62, 0, .14, 0.0], (len(v), 1)), w
    v, n, t_, k_, m, w = hace(0); p.mete('cejas', v, n, t_, k_, m, w, 9999, 1, piso=.74, liviana=1.0, nivel=0); p.cercas['cejas'] = hace(1)
def pon_ceniza(p):
    """Tres dedos de ceniza en la frente, del lado de adentro del casco: se los puso el día que enterró el último remo y no se los quitó. Solo se ven sin él."""
    import gente as G
    from scipy.spatial import cKDTree
    en, R, k, _ = marco(p); Vc, Nc, *_r = p._cara; fr = Vc[:, 2] > 60; kd = cKDTree(Vc[fr][:, :2]); V, N, T, K = [], [], [], []
    for j, (x0, a, b) in enumerate(((-11.5, 27, 61), (.6, 24, 57), (12.5, 28, 63))):
        ys = np.linspace(b, a, 9); x = x0 + 1.1 * np.sin(ys * .10 + j * 2); w = np.interp(ys, [a, a + 4, a + 16, b - 5, b], [1.2, 3.3, 3.5, 3.0, 1.4]); o = sum(len(q) for q in V)
        for s in (-1, 1): q = np.stack([x + s * w, ys], 1); i = kd.query(q)[1]; V.append(np.concatenate([q, (Vc[fr][i, 2] + .8)[:, None]], 1)); N.append(Nc[fr][i])
        n = len(ys); i = np.arange(n - 1)[:, None]; T.append(np.concatenate([i + [0, n, n + 1], i + [0, n + 1, 1]]) + o); K.append(np.tile(mez(PIEL, CENIZA_L, np.clip(.72 - .30 * sm(.45, 1.0, np.linspace(0, 1, n)) + .16 * np.sin(ys * 1.7 + j), 0, 1)), (2, 1)))
    V, N, T, K = (np.concatenate(q) for q in (V, N, T, K)); V = en(V); N = N @ R.T; p.mete('ceniza', V, N, G.derecho(V, N, T.astype(np.int32)), K, (.80, 0, .10, 0), 'Head', 9999, 1, PI.GR['pelo_bajo'], piso=.8, liviana=1.0, nivel=0)
def _pelo_de(P, r, n, cana, hondo_=.16):
    """Castaño, con las canas donde van (`cana` de 0 a 1 en cada raíz) y mechones hondos."""
    q = r.random(n); k = np.where(q < hondo_, 2, np.where(r.random(n) < cana, 1, 0)); O = np.stack([np.stack(t) for t in (CASTANO, CANOSO, HONDO_P)])[k]; return np.clip(O * r.uniform(.88, 1.12, n)[:, None, None], 0, 1)
def pon_barba(p, pecho):
    """La barba: un bulto oscuro (lo que se ve entre mechón y mechón) y los mechones que bajan por encima. `pecho`: el campo del cuerpo vestido, para que se apoye en él y no le entre."""
    import gente as G
    en, R, k, de = marco(p); V, N, T = f.malla_sdf(barba, ((-100, -312, -4), (100, -12, 150)), 2.2, None, 3); y = V[:, 1]; X = en(V); X = C.aparta(X, pecho, .020 * p.e); V = de(X); N = C.normales_de(V, T) * (1 if (C.normales_de(V, T) * N).sum(1).mean() > 0 else -1); e = p.esq
    C_ = [(0, -98, 92), (2, -160, 104), (3, -226, 114), (5, -296, 120)]; d0 = C.aparta(en(np.array(C_, float)), pecho, .034 * p.e); e.cadena('cuelga_barba', 'quijada', d0); p.cuelgan['cuelga_barba'] = dict(rigidez=150, peso=2.2, viento=.10, freno=.34)
    def pesos(V):
        y = V[:, 1]; q = np.interp(-y, [70, 128, 192, 258], [0, 1, 2, 3]); W = np.zeros((len(V), p.nb)); lado_ = sm(30, 62, np.abs(V[:, 0])) * sm(-118, -70, y); i = [e.i[n] for n in ('quijada', 'cuelga_barba_1', 'cuelga_barba_2', 'cuelga_barba_3')]
        for a, b in enumerate(i): W[:, b] = np.clip(1 - np.abs(q - a), 0, 1)
        W *= (1 - lado_)[:, None]; W[:, e.i['Head']] += lado_ * .6; W[:, e.i['quijada']] += lado_ * .4; return W
    x, y, z = V.T; ax = np.abs(x); K = mez(CASTANO[0] * .9, CASTANO[1] * .62, sm(-.3, .5, rn(V * [1, .22, 1], .10, 61, 3))); p.mete('barba_bulto', en(V), N @ R.T, T, K, (.76, 0, .10, 0), pesos(V), 340, 1, 0, None, .012, .42, piso=.50, fina=1.5)
    def hace(que):
        paso, la, an = ((10.6, 104.0, 12.5), (7.7, 102.0, 9.8), (26.0, 110.0, 34.0))[que]; w = sm(-.35, .10, N[:, 2] + .35 * np.abs(N[:, 0]) - .6 * sm(-60, -20, y)) * sm(-300, -280, y); I = PI.siembra(V, paso, 21 + que, np.maximum(w, .0)); r = np.random.default_rng(33 + que); n = len(I); P = V[I]; q = P[:, 1]; s = P[:, 0]; lejos_ = np.clip((-q - 60) / 220, 0, 1)
        D = np.stack([s * .0016 * (1 - 2.3 * lejos_) * 6 + .16 * np.sin(q * .045 + s * .05), -1 + 0 * q, .20 - .24 * lejos_], 1) + r.normal(0, 1, (n, 3)) * [.075, .02, .05]; L = la * r.uniform(.75, 1.25, n) * (1 - .30 * sm(-70, -20, q)) * (1 - .26 * lejos_); cana = np.clip(.10 + .62 * np.exp(-((np.abs(s) - 17) / 11) ** 2) * sm(-60, -120, q) + .35 * sm(-60, -24, q), 0, .9)
        v, nn, t, kk, m, J = PI.mechones(P, N[I], D, L, an * r.uniform(.72, 1.25, n), np.clip(r.normal(.13, .05, n), .02, .3), _pelo_de(P, r, n, cana), 41 + que, fi=int(que == 1), cae=.04, hunde=2.0, tuerce=12, riza=.085, sobre=(V, N), libre=16.0, est=[0, .36, .70, 1.0] if que == 1 else None); W = pesos(P)[J]; return en(v), nn @ R.T, t, kk, m, (J, W)
    ww = {}
    def une_(que): v, n, t, k_, m, (J, W) = hace(que); ww[que] = W; return v, n, t, k_, m, J
    PI.pelusa(p, 'barba', une_, 0, lambda V, I, que: ww[que], piso=.66)
    # el bigote: dos alas pesadas que bajan y se meten en la barba
    Vc, Nc, Tc, Wc, _ = p._cara; ba, bi = lleva_barba(Vc)
    def bigote(que):
        r = np.random.default_rng(71 + que); I = PI.siembra(Vc, (5.6, 3.7, 14.0)[que], 51 + que, bi * (Vc[:, 1] > -70)); n = len(I); P = Vc[I]; s = np.sign(P[:, 0] + .01); a = np.abs(P[:, 0]); D = np.stack([s * (.34 + .016 * a), -1 + 0 * s, .10 - .010 * a], 1) + r.normal(0, 1, (n, 3)) * [.12, .06, .06]; v, nn, t, kk, m, J = PI.mechones(P, Nc[I], D, r.uniform(32, 52, n) * (1 + .010 * a), np.full(n, (7.5, 5.6, 19.0)[que]) * r.uniform(.8, 1.2, n), np.clip(r.normal(.26, .07, n), .08, .5), _pelo_de(P, r, n, .30), 61 + que, fi=int(que == 1), cae=.05, hunde=1.5, tuerce=18, riza=.10)
        W = Wc[I][J]; W = np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))); ww[10 + que] = W; return en(v), nn @ R.T, t, kk, m, J
    PI.pelusa(p, 'bigote', bigote, 0, lambda V, I, que: ww[10 + que], piso=.74)
def pon_melena(p):
    """El pelo largo que le sale por debajo del casco hasta los hombros, y el de arriba, echado para atrás, que solo se ve sin él (`pelo_bajo`)."""
    en, R, k, de = marco(p); V, N, T, W, hu = p._cara; W = np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))); pe = tiene_pelo(V); x, y, z = V.T; ax = np.abs(x); e = p.esq; iH, iN = e.i['Head'], e.i['neck_01']; ww = {}
    def abajo(que):
        r = np.random.default_rng(81 + que); w = pe * sm(34, 18, y) * sm(40, 22, z) * np.maximum(sm(-58, -40, y), 0); I = PI.siembra(V, (11.0, 7.4, 24.0)[que], 82 + que, w); n = len(I); P = V[I]; s = P[:, 0]; at = sm(10, -40, P[:, 2]); D = np.stack([s * .0052 + .12 * np.sin(s * .09 + P[:, 2] * .05), -1 + 0 * s, -.22 - .16 * at + .30 * (1 - at)], 1) + r.normal(0, 1, (n, 3)) * [.08, .04, .07]; L = r.uniform(130, 190, n) * (1 - .10 * (1 - at)) + np.maximum(P[:, 1], 0) * 1.0
        v, nn, t, kk, m, J = PI.mechones(P, N[I], D, L, np.full(n, (13.0, 9.5, 42.0)[que]) * r.uniform(.75, 1.2, n), np.clip(r.normal(.16, .05, n), .05, .4), _pelo_de(P, r, n, .22 + .3 * sm(20, 50, P[:, 2])), 83 + que, fi=int(que == 1), cae=.06, hunde=2.0, tuerce=20, riza=.16, est=([0, .34, .70, 1.0], [0, .34, .70, 1.0], [0, .5, 1.0])[que]); q = sm(.25, .95, (P[J, 1] - v[:, 1]) / 120.0); X = np.zeros((len(v), p.nb)); X[:, iH] = 1 - .62 * q; X[:, iN] = .62 * q; ww[que] = X; return en(v), nn @ R.T, t, kk, m, J
    PI.pelusa(p, 'melena', abajo, 0, lambda V, I, que: ww[que], piso=.56)
    def arriba(que):
        r = np.random.default_rng(91 + que); w = pe * np.maximum(sm(8, 26, y), sm(30, 5, z) * sm(-10, 10, y)); I = PI.siembra(V, (9.6, 7.6, 26.0)[que], 92 + que, w); n = len(I); P = V[I]; s = P[:, 0]; fr = sm(-20, 70, P[:, 2]); D = np.stack([s * .010 * sm(0, 40, np.abs(s)) + .10 * np.sin(s * .12), .24 * fr - .9 * (1 - fr) * sm(60, -60, P[:, 2]) - .35 * sm(44, 66, np.abs(s)), -1.0 + .55 * (1 - fr)], 1) + r.normal(0, 1, (n, 3)) * [.06, .05, .05]
        v, nn, t, kk, m, J = PI.mechones(P, N[I], D, r.uniform(96, 142, n), np.full(n, (12.0, 9.0, 40.0)[que]) * r.uniform(.75, 1.2, n), np.clip(r.normal(.085, .025, n), .03, .16), _pelo_de(P, r, n, .20 + .5 * sm(40, 64, np.abs(s)) * sm(-10, 40, P[:, 2])), 93 + que, fi=int(que == 1), cae=.05, hunde=1.0, tuerce=9, riza=.05, sobre=(V, N), libre=14.0, est=[0, .36, .70, 1.0] if que == 1 else None); X = np.zeros((len(v), p.nb)); X[:, iH] = 1; ww[10 + que] = X; return en(v), nn @ R.T, t, kk, m, J
    PI.pelusa(p, 'pelo_arriba', arriba, 'pelo_bajo', lambda V, I, que: ww[10 + que], piso=.62)
def pon_trenzas(p, pecho):
    """Dos trenzas que nacen en la sien y cuelgan delante de la oreja, apretadas con anillas de plomo (marcadas a cuchillo). Cada una en dos huesos que se balancean solos."""
    en, R, k, de = marco(p); e = p.esq
    for l, s in (('l', 1), ('r', -1)):
        J = np.array([(68 * s, -34, 30), (74 * s, -84, 52), (70 * s, -134, 78), (64 * s, -176, 98)], float); Q = C.aparta(en(C.curva(J, 26)), pecho, .018 * p.e); nom = f'pelo_trenza_{l}'; e.cadena(nom, 'Head', Q[[0, 12, 25]]); p.cuelgan[nom] = dict(rigidez=190, peso=1.5, viento=.12, freno=.32)
        def pesos(V, Q=Q, nom=nom): d, t = C.camino(V, Q)[::-1]; t = np.asarray(t, float) / (len(Q) - 1); X = np.zeros((len(V), p.nb)); b = sm(.34, .66, t); a = sm(.0, .14, t); X[:, e.i['Head']] = 1 - a; X[:, e.i[f'{nom}_1']] = a * (1 - b); X[:, e.i[f'{nom}_2']] = a * b; return X
        def hace(fi, Q=Q, s=s):
            O = []; n = (15, 30)[fi]; q = C.curva(Q, n); t = np.linspace(0, 1, n); r = np.interp(t, [0, .1, .6, .9, 1], [.0085, .0100, .0092, .0070, .0030]) * p.e * (1 + (.16 * np.abs(np.sin(t * 17)) if fi else .0)); V, _, T, uv = C.tubo_malla(q, r, (5, 9)[fi], trenza=.0 if not fi else .16, vueltas=150, cabos=3); K = mez(CASTANO[1] * .86, CASTANO[2] * .96, np.clip(.5 + .5 * np.sin(uv[:, 0] * 260 / p.e * .5 + np.round(uv[:, 1] / math.pi) * 1.9), 0, 1)); K = mez(K, CANOSO[1], .45 * (rn(V, 40, 5 + s, 2) > .1)); O.append((V, T, K, (.66, 0, .12, 0), 80, pesos(V)))
            for u, w in ((.30, .0115), (.56, .0125), (.80, .0105)):                                     # las anillas de plomo
                i = u * (n - 1); a = int(i); c = q[a] + (q[min(a + 1, n - 1)] - q[a]) * (i - a); ax_ = u_(q[min(a + 1, n - 1)] - q[max(a - 1, 0)]); v, _, tt = C.torno([(w * .86, -.0068), (w * 1.10, -.0050), (w * 1.12, 0), (w * 1.10, .0050), (w * .86, .0068)] if fi else [(w * .9, -.0066), (w * 1.18, 0), (w * .9, .0066)], (6, 12)[fi]); v = (v * p.e) @ C.u_rot(ax_, 0).T + c; kk = mez(PLOMO[0], PLOMO[1], np.clip(.4 + 1.2 * rn(v, 90, 7, 2), 0, 1)); O.append((v, tt, kk, (.42, .74, 0, 0), 50, np.tile(pesos(c[None]), (len(v), 1))))
            return O
        import heroe_templario_acero as AC
        AC.acera(p, f'trenza_{l}', hace, 'siempre', 1, piso=.66, liviana=.45)
