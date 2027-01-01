"""La cabeza del templario (1 ene 2027), medida sobre su hoja de diseño (../../b3d/referencias/templario_hoja.jpg): un hombre de cincuenta y tantos que ya enterró a toda su orden. Los ojos claros y hundidos debajo de un arco pesado, la mejilla seca, la nariz
que se partió una vez y soldó torcida, la barba corta que se le puso gris, la boca apretada con las comisuras para abajo.

Milímetros de la cabeza, como heroe_monje_cara.py (de ahí son la oreja, el cráneo y cómo se lee la máscara): el origen en el medio de las orejas a la altura de los ojos, x a su izquierda, y arriba, z adelante. `A_M` los lleva a los metros del marco de
`gente_cara.marco`, que es el que usan los cascos. Mira (`ojo_l`, `ojo_r`), parpadea (`parpado`) y abre la boca (`quijada`): se esculpe con los labios apenas separados y se guarda con la boca ya cerrada, así que al hueso se le da de 0 (cerrada) a 18 grados (grita)."""
import math, numpy as np
from numba import njit
from scipy.interpolate import RectBivariateSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, suave
import heroe_monje_cara as MC
from heroe_monje_cara import _lee, _fila, roto, huevo_r, oreja, craneo
import comun_cuerpos as C
from comun_cuerpos import sm, mez, rn, cel, hondo, u_, qnor, cu
c3 = lambda *x: np.array(x, float); n3 = c3
ESC = 1.03                                                                                              # un metro de `gente_cara` por cada metro de la hoja
COR = n3(0, -.0030, -.0300); A_M = lambda V: np.asarray(V, float) / 1000 * ESC + COR; DE_M = lambda q: (np.asarray(q, float) - COR) / ESC * 1000
OJO = (32.6, 0.0, 79.4, 13.0); BOCA = -71.0; GOZNE = (0.0, -20.0, 6.0); CIERRA, CIERRA_B = 36.0, -2.7      # el globo; la línea de los labios; donde gira la quijada; lo que baja el párpado para cerrar y lo que sube la quijada para juntar los labios (grados)
# ---------------------------------------------------------------- la máscara: la del monje, con los años y el hambre encima (mm que sale la cara en cada lugar visto de frente)
_Y, _X = MC._Y, MC._X; _yy, _xx = np.meshgrid(_Y, _X, indexing='ij'); _g = lambda cx, cy, rx, ry: np.exp(-((_xx - cx) / rx) ** 2 - ((_yy - cy) / ry) ** 2)
_A = MC._A + 3.0 * _g(46, -15, 12, 9) - 8.5 * _g(50, -50, 13, 21) - 3.5 * _g(25, -33, 9, 11) - 4.5 * _g(63, 12, 9, 26) - 2.0 * _g(0, 66, 60, 20) + 2.0 * _g(0, -106, 15, 12)
_S = RectBivariateSpline(_Y, np.concatenate([-_X[:0:-1], _X]), np.concatenate([_A[:, :0:-1], _A], 1), kx=3, ky=3, s=0); _gy, _bx = np.arange(-124.0, 92.01, .5), np.arange(-72.0, 72.01, .5); _G = gaussian_filter(_S(_gy, _bx), 2.6); MASCARA = _G[:, 142:].copy(); _dy, _dx = np.gradient(_G, .5); PEND = (1 / np.sqrt(1 + _dx ** 2 + _dy ** 2))[:, 142:].copy()
_W = PchipInterpolator([-121.4, -120.2, -117, -111, -103, -94, -84, -73, -60, -44, -28, -14, 0, 16, 36, 60, 92], [0, 6, 17, 27, 36, 44, 50.2, 54.8, 58.6, 62.4, 65.2, 66.8, 67.0, 68.0, 69.4, 68, 59]); _wy = np.arange(-121.5, 92, .5); ANCHO = np.maximum(_W(_wy), 0); APEND = 1 / np.sqrt(1 + np.minimum(np.abs(np.gradient(ANCHO, .5)), 3.0) ** 2)
@njit(fastmath=True)
def almendra(x, y):
    """La abertura del ojo (de frente, desde su medio, x hacia afuera): negativo adentro. El párpado de arriba pesado y caído hacia afuera."""
    x, y = roto(x, y, -.055); a = math.sqrt((x + 2.8) ** 2 + (y + 34.0) ** 2) - 37.1; b = math.sqrt((x - .6) ** 2 + (y - 26.6) ** 2) - 31.8; return max(a, b)
@njit(fastmath=True)
def cara(x, y, z):
    xn = x - 3.4 * math.exp(-((y + 11.0) / 9.0) ** 2) + 2.0 * math.exp(-((y + 33.0) / 11.0) ** 2); an = abs(xn)                          # (la nariz: se fue a su izquierda donde se partió, y la punta quedó para el otro lado)
    x = x + .7 * math.sin(y * .037 + 1.9) * suave(20.0, 90.0, z); ax = abs(x); d = craneo(x, y, z)
    v = cruza((ax - _fila(ANCHO, y)) * _fila(APEND, y), (-(y + 81.0) - (z - 22.0) * .62) * .85, 9.0) if y < 40 else (ax - _fila(ANCHO, y)); v = cruza(v, 6.0 - z, 14.0); v = cruza(v, y - 60.0, 20.0); m = (z - _lee(MASCARA, ax, y)) * _lee(PEND, ax, y); d = une(d, cruza(v, m, 9.0), 9.0)
    if z > 30.0:
        ex, ey, ez, r = OJO; al = almendra(ax - ex, y - ey); gl = math.sqrt((ax - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2)
        # el arco de la ceja: pesado, que se viene abajo hacia la nariz, y el ceño de siempre
        d = une(d, hueso(ax, y, z, 8.5, 11.4, 111.6, 26.0, 15.6, 108.0, 5.8, 6.4), 8.0); d = une(d, hueso(ax, y, z, 26.0, 15.6, 108.0, 44.0, 16.4, 92.6, 6.4, 5.4), 10.0); d = une(d, hueso(ax, y, z, 44.0, 16.4, 92.6, 57.0, 7.6, 70.5, 5.4, 3.6), 14.0)
        d = quita(d, hueso(ax, y, z, 5.6, 27.0, 121.0, 6.6, 8.0, 119.6, 1.3, 1.7), 4.0); d = quita(d, hueso(ax, y, z, 13.0, 23.0, 119.6, 11.6, 14.0, 119.4, .7, 1.0), 3.5); d = quita(d, hueso(x, y, z, -5.0, 9.6, 118.0, 6.0, 9.0, 118.4, .8, .6), 3.0)
        d = quita(d, hueso(ax, y, z, 0.0, 32.0, 120.4, 31.0, 34.6, 112.0, 1.1, .7), 4.2); d = quita(d, hueso(ax, y, z, 0.0, 43.0, 118.0, 34.0, 46.0, 107.6, 1.0, .6), 4.4); d = quita(d, hueso(ax, y, z, -6.0, 54.0, 114.2, 24.0, 56.5, 109.0, .7, .4), 4.0)
        # el ojo: la cuenca honda, la carne que le cae encima, los párpados sobre el globo, la bolsa de no dormir
        d = quita(d, huevo_r(ax, y, z, 19.6, 3.0, 104.0, 9.6, 9.0, 11.6, 0.0, 0.0, .3), 7.0); d = quita(d, huevo_r(ax, y, z, 34.0, 1.0, 102.5, 17.5, 9.6, 10.6, 0.0, .25, 0.0), 6.0); d = une(d, huevo_r(ax, y, z, 37.0, 10.4, 89.4, 17.0, 4.8, 8.8, 0.0, .28, -.18), 4.6)
        d = une(d, gl - (r + 1.8), 3.2); d = quita(d, hueso(ax, y, z, 18.6, 5.4, 97.6, 31.0, 8.6, 97.2, .7, .9), 2.0); d = quita(d, hueso(ax, y, z, 31.0, 8.6, 97.2, 46.0, 4.0, 88.6, .9, .7), 2.0)
        d = une(d, hueso(ax, y, z, 21.5, -11.6, 95.6, 39.0, -12.4, 91.4, 2.4, 2.2), 3.6); d = quita(d, hueso(ax, y, z, 18.6, -9.6, 100.4, 29.0, -18.0, 100.4, 1.0, 1.3), 3.8); d = quita(d, hueso(ax, y, z, 29.0, -18.0, 100.4, 46.0, -15.6, 94.6, 1.3, .8), 4.2)
        d = quita(d, max(al, 77.0 - z), .9); d = quita(d, bola(ax, y, z, 17.0, -1.8, 94.0, 2.1), 1.6)
        for k in range(3): d = quita(d, hueso(ax, y, z, 51.0, 2.0 - 5.5 * k, 84.0 - 1.0 * k, 62.5, 6.0 - 9.0 * k, 70.0, 1.0, .6), 3.2)
        # el pómulo que sobresale y la mejilla que se hundió debajo
        d = une(d, huevo_r(ax, y, z, 46.0, -18.0, 76.0, 17.0, 9.6, 12.0, 0.0, .66, -.24), 17.0); d = quita(d, huevo_r(ax, y, z, 60.0, -50.0, 79.0, 9.0, 24.0, 20.0, 0.0, .80, -.32), 17.0)
        # la nariz: larga, con el escalón donde soldó, la punta caída
        d = une(d, hueso(xn, y, z, 0.0, 7.0, 106.5, 0.0, -9.0, 115.0, 6.4, 7.0), 8.0); d = une(d, bola(xn, y, z, 0.0, -10.5, 117.6, 6.6), 4.5); d = une(d, hueso(xn, y, z, 0.0, -11.0, 114.6, 0.0, -31.0, 122.6, 6.6, 7.6), 6.0); d = une(d, hueso(an, y, z, 4.2, -4.0, 102.8, 8.8, -32.0, 109.4, 7.2, 8.8), 11.0)
        d = une(d, bola(xn, y, z, 0.0, -37.4, 124.6, 9.4), 6.0); d = une(d, huevo_r(an, y, z, 12.6, -39.6, 113.0, 7.2, 8.0, 11.4, .24, .30, 0.0), 6.0); d = une(d, huevo_r(an, y, z, 6.8, -41.0, 119.2, 6.8, 5.6, 7.0, .2, .3, 0.0), 6.0); d = une(d, hueso(xn, y, z, 0.0, -44.0, 121.4, 0.0, -49.6, 112.8, 5.0, 6.2), 5.0)
        d = quita(d, huevo_r(an, y, z, 9.2, -47.6, 117.4, 3.7, 3.1, 6.0, .18, .36, 0.0), 1.6); d = quita(d, hueso(an, y, z, 21.6, -31.0, 109.0, 22.0, -44.6, 106.4, 1.0, 1.2), 4.2)
        # del ala a la boca y de la boca al mentón: las dos rayas que le hizo apretar los dientes
        d = quita(d, hueso(ax, y, z, 21.6, -42.0, 111.6, 34.0, -64.0, 102.4, 1.7, 2.0), 5.0); d = quita(d, hueso(ax, y, z, 34.0, -64.0, 102.4, 36.0, -84.0, 94.8, 1.6, .9), 4.8)
        # la boca: fina, las comisuras para abajo
        d = une(d, hueso(ax, y, z, 4.6, -65.4, 115.6, 11.0, -66.2, 114.0, 2.6, 2.6), 3.4); d = une(d, hueso(ax, y, z, 11.0, -66.2, 114.0, 27.0, -73.4, 102.4, 2.6, 1.1), 3.4); d = une(d, huevo_r(ax, y, z, 6.0, -77.4, 110.6, 13.0, 3.6, 5.6, 0.0, .16, 0.0), 3.6); d = une(d, hueso(ax, y, z, 13.0, -77.4, 109.6, 27.0, -76.8, 101.0, 3.0, 1.0), 3.6)
        yb = BOCA - .8 - .0052 * ax * ax; d = quita(d, max(abs(y - yb) - 1.5 * (1 - suave(19.0, 28.0, ax)), max(ax - 28.0, 92.0 - .012 * ax * ax - z)), .7); d = quita(d, huevo(x, y, z, 0.0, BOCA - 3.0, 84.0, 21.0, 6.5, 15.0), 1.5); d = quita(d, bola(ax, y, z, 30.0, -76.6, 103.0, 2.2), 4.6); d = quita(d, hueso(ax, y, z, 0.0, -89.0, 115.6, 14.0, -88.0, 111.4, 3.2, 2.4), 5.0)
        # la barba, el bulto: el bigote, el mentón con su punta y la quijada
        d = une(d, hueso(ax, y, z, 2.6, -58.2, 117.8, 14.0, -62.6, 114.8, 5.6, 5.6), 4.0); d = une(d, hueso(ax, y, z, 14.0, -62.6, 114.8, 29.5, -77.0, 102.6, 5.6, 4.0), 4.2); d = quita(d, hueso(x, y, z, 0.0, -52.0, 122.6, 0.0, -62.0, 124.0, .6, 1.0), 2.4)
        d = une(d, huevo(x, y, z, 0.0, -108.0, 96.0, 25.0, 17.0, 20.0), 8.0); d = une(d, hueso(x, y, z, 0.0, -112.0, 102.0, 2.0, -137.0, 99.0, 17.0, 6.0), 10.0); d = une(d, hueso(ax, y, z, 11.0, -110.0, 98.0, 15.0, -128.0, 90.0, 11.0, 5.0), 8.0); d = une(d, hueso(ax, y, z, 30.0, -76.0, 98.0, 24.0, -104.0, 94.0, 4.6, 9.0), 7.0)
        d = max(d, -max(gl - (r + .5), al - .2))
    if z > -6.0: d = une(d, hueso(ax, y, z, 20.0, -106.0, 84.0, 45.0, -82.0, 56.0, 10.0, 8.6), 9.0); d = une(d, hueso(ax, y, z, 45.0, -82.0, 56.0, 58.6, -44.0, 26.0, 8.6, 5.0), 9.0)
    if ax > 48.0: d = une(d, oreja(ax, y, z), 3.4)
    return d
@njit(fastmath=True)
def cuello(x, y, z):
    ax = abs(x); d = hueso(x, y, z, 0.0, -40.0, -4.0, 0.0, -190.0, -20.0, 41.0, 46.0); d = une(d, hueso(ax, y, z, 48.0, -30.0, -12.0, 11.0, -176.0, 24.0, 7.6, 7.0), 11.0); d = une(d, hueso(x, y, z, 0.0, -112.0, 34.0, 0.0, -170.0, 22.0, 9.0, 8.0), 12.0); d = une(d, huevo(x, y, z, 0.0, -134.0, 41.0, 7.0, 10.0, 7.5), 8.0)
    return une(d, hueso(ax, y, z, 20.0, -36.0, -36.0, 38.0, -190.0, -42.0, 22.0, 27.0), 20.0)
@njit(fastmath=True)
def cabeza(x, y, z): return une(cara(x, y, z), cuello(x, y, z), 11.0)

# ---------------------------------------------------------------- la piel de treinta años de intemperie
PIEL, RUBOR, SOMBRA, OJERA = c3(.590, .436, .356), c3(.565, .318, .256), c3(.290, .190, .156), c3(.245, .142, .126); LABIO_A, LABIO_B = c3(.315, .190, .164), c3(.415, .272, .232); SANGRE = c3(.300, .070, .052); MUGRE = c3(.255, .200, .160)
CANA = (c3(.318, .276, .228), c3(.600, .560, .492), c3(.118, .096, .080)); CEJA = (c3(.165, .128, .102), c3(.400, .360, .310)); PESTA = c3(.060, .040, .036)      # la barba y el pelo: base, luz, hondo
def seg(P, a, b): a, b = np.asarray(a, float), np.asarray(b, float); t = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(P - a - (b - a) * t[:, None], axis=1), t
def linea(P, pts):
    """Distancia a una quebrada y por dónde va (0 a 1)."""
    d, s, n = np.full(len(P), 1e9), np.zeros(len(P)), len(pts) - 1
    for i in range(n): e, t = seg(P, pts[i], pts[i + 1]); k = e < d; d[k] = e[k]; s[k] = (i + t[k]) / n
    return d, s
CEJAS = np.array([(7.6, 8.0), (16, 10.4), (27, 14.6), (38, 17.0), (49.0, 14.8), (58, 8.4)]); CEJA_G = ([0, .14, .45, .75, 1], [3.0, 4.2, 4.0, 3.1, 1.2])
RASGUNOS = (((-38, -14), (-44, -27), (-45, -40)), ((-46, -16), (-49, -29)), ((-33, -22), (-38, -33)), ((36, -20), (44, -30)))      # los de la hoja, en el pómulo derecho, y uno del otro lado
CICATRIZ = ((40.0, 31), (38.5, 20), (36.6, 12)); CICATRIZ_B = ((37.0, -14), (40.5, -28), (40.0, -40))              # la vieja: le parte la ceja izquierda, el ojo se salvó, y sigue por el pómulo
def abertura(x, y): return np.array([almendra(a, b) for a, b in zip(np.ravel(x), np.ravel(y))]) if np.size(x) else np.zeros(0)
def lleva_barba(P):
    """Cuánta barba hay en cada punto (quijada y mentón), y cuánto bigote."""
    x, y, z = P.T; ax = np.abs(x); n = 2.2 * rn(P, .16, 71, 2); arriba = np.interp(ax, [0, 9, 14, 21, 28, 35, 45, 55, 63, 70], [-83, -84, -87, -84, -70, -60, -51, -40, -20, -6]); cae = -124 - .42 * np.maximum(60 - z, 0) * -.55
    ba = sm(1.5, -3.5, y + n - arriba) * sm(-3, 7, z + .10 * (y + 60)) * sm(0, 1, np.where((y < -118) & (z < 74), np.clip((z - 52) / 22, 0, 1), 1)); ba = ba * (1 - .55 * np.exp(-((ax - 17) / 5) ** 2 - ((y + 83) / 5) ** 2))
    bi = sm(-50.0, -54.5, y + .05 * ax + .6 * n) * sm(-68.5 - .36 * np.maximum(ax - 8, 0) - 3.2, -65.0 - .36 * np.maximum(ax - 8, 0), y) * sm(35, 29, ax + .4 * n) * sm(.2, 2.4, ax) * (z > 90); return ba, bi
def piel(P, N, hu, lejos=False, cerca=False):
    """P en milímetros de la cabeza. `cerca`: la ceja y la barba van pelo por pelo encima. `lejos`: la del teléfono, con los ojos más grandes."""
    x, y, z = P.T; ax = np.abs(x); F2 = np.stack([ax, y], 1); S2 = np.stack([x, y], 1); fr = sm(20, 60, z); n1, n2, n4 = rn(P, .055, 3, 3), rn(P, .16, 5, 2), rn(P, .032, 9, 3); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); K = np.tile(PIEL, (len(P), 1)); os = lambda K, c, m: np.minimum(K, mez(K, c, np.clip(m, 0, 1)))
    K = mez(K, PIEL * [.90, .83, .80], .55 * sm(-.1, .55, n1)); K = mez(K, np.minimum(PIEL * [1.13, 1.12, 1.10], 1), .55 * sm(.05, .6, n4) * fr); luz = .66 * g(0, 38, 30, 17) + .85 * g(43, -14, 13, 6) + .60 * np.exp(-((x - 2) / 5) ** 2 - ((y + 12) / 16) ** 2) * sm(104, 116, z) + .50 * g(26, 17, 20, 4); K = mez(K, np.minimum(PIEL * [1.20, 1.18, 1.15], 1), np.clip(luz, 0, .85) * fr)
    K = mez(K, RUBOR, fr * np.clip(.40 * g(42, -24, 14, 10) + .74 * np.exp(-(x / 12) ** 2 - ((y + 35) / 10) ** 2) * sm(106, 120, z) + .34 * np.exp(-(x / 9) ** 2 - ((y + 10) / 12) ** 2) * sm(102, 112, z) + .20 * g(24, 30, 24, 12), 0, .8)); K = mez(K, RUBOR * .95, .60 * sm(60, 68, ax) * sm(20, 8, z) * sm(-36, -30, y) * sm(26, 20, y))
    # los planos: la sien, debajo del pómulo, los costados de la nariz
    K = os(K, SOMBRA, .50 * g(60, 12, 9, 17) * fr); K = os(K, SOMBRA, .74 * np.exp(-(((ax - 49) / 9) ** 2 + ((y + 45 - .7 * (ax - 49)) / 12) ** 2)) * fr); K = os(K, SOMBRA, .40 * g(14, -18, 4, 13) * fr)
    # los ojos: la cuenca roja de no dormir, la ojera, las patas de gallo
    K = os(K, OJERA, .84 * np.exp(-(((ax - 33) / 18) ** 2 + ((y - 7.6) / 5.0) ** 2)) * fr); K = os(K, OJERA, .62 * np.exp(-(((ax - 16.5) / 5.4) ** 2 + ((y - 1) / 9) ** 2)) * fr); K = os(K, OJERA, .62 * np.exp(-(((ax - 31) / 15) ** 2 + ((y + 9.8) / 4.4) ** 2)) * fr); d, _ = linea(F2, [(17, -10.0), (24, -15.0), (34, -17.4), (46, -14.6)]); K = os(K, SOMBRA, .42 * sm(2.0, .3, d) * fr)
    for a, b in (((50, 3.4), (62, 8.0)), ((50.5, -1.0), (63, -2.6)), ((49.6, -5.2), (61, -12.0))): d, t = linea(F2, [a, b]); K = os(K, SOMBRA, .64 * sm(1.4, .25, d) * sm(1.0, .4, t) * fr)
    # la frente, el ceño, las dos rayas de la boca
    for y0, w, q in ((32.6, 38, .62), (43.6, 40, .60), (55, 32, .44)): K = os(K, SOMBRA, q * sm(1.5, .35, np.abs(y - y0 - 1.6 * np.sin(x * .075 + y0) - 1.0 * n2)) * sm(w, w * .5, ax) * fr)
    for s, h in ((1, 1.0), (-1, .8)): d, _ = linea(S2, [(s * 5.0, 8.5), (s * 5.6, 16), (s * 4.8, 26 * h)]); K = os(K, SOMBRA, .74 * sm(1.8, .25, d) * fr)
    d, t = linea(F2, [(20, -39), (26, -49), (32, -60), (34.5, -70)]); K = os(K, SOMBRA, .78 * sm(3.0, .3, d) * sm(1.05, .6, t) * fr)
    # manchas de los años, la mugre del camino, los rasguños y las cicatrices
    pe = cel(P, .11, 21); K = mez(K, PIEL * [.66, .50, .42], .55 * sm(.36, .20, pe[:, 0]) * (pe[:, 2] > .42) * fr * (y > -45)); K = mez(K, MUGRE, .42 * sm(.14, .60, rn(P, .042, 33, 4) + .20 * sm(.5, .30, hu)) * (1 - .6 * np.exp(-(((ax - 32) / 20) ** 2 + (y / 10) ** 2))))
    for L in RASGUNOS: d, t = linea(S2, L); K = mez(K, RUBOR * [1.0, .95, .90], .26 * sm(2.8, .6, d) * fr); K = mez(K, SANGRE * 1.25, .80 * sm(1.0, .2, d + .6 * n2) * sm(1.1, .6, t) * fr)
    for L in (CICATRIZ, CICATRIZ_B): d, t = linea(S2, L); K = mez(K, np.minimum(PIEL * [1.16, 1.02, .98], 1), .85 * sm(2.2, .8, d) * fr); K = mez(K, RUBOR * [.84, .84, .88], .6 * sm(.8, .1, d) * fr)
    # las cejas, la barba y el bigote: hebra por hebra en la dirección en que crecen
    d, t = linea(F2, CEJAS); gr = np.interp(t, *CEJA_G); pel = .84 + .16 * np.sin((ax * 1.0 - y * 1.1 * np.interp(ax, [8, 30, 54], [.2, -.5, -1.4])) * 2.3 + 2 * n2); K = mez(K, mez(CEJA[0], CEJA[1], sm(.15, .75, rn(P, .5, 41, 2) + .2)), np.clip(sm(gr + 1.0, gr - 1.2, d) * pel * (1 - .95 * sm(2.4, .9, np.abs(x - 38.2 - .1 * (y - 16)))), 0, 1) * (.72 if cerca else .97) * sm(66, 82, z))
    ba, bi = lleva_barba(P); flu = np.where(bi > ba, x * .9 * np.sign(x) * .0 + (ax * .42 + y) * 1.0, ax); he = rn(np.stack([flu * .95, y * .11 + z * .03, z * .10], 1), 1, 43, 2); he2 = rn(np.stack([flu * .36, y * .05, z * .05], 1), 1, 44, 2); Kb = mez(CANA[0], CANA[1], sm(-.20, .55, he + .4 * he2 + .25 * np.exp(-(x / 11) ** 2) * (y < -84))); Kb = mez(Kb, CANA[2], .72 * sm(.0, -.5, he + .2 * he2)); Kb = Kb * (1 - .22 * bi * (1 - ba))[:, None] * mez(c3(1, 1, 1), c3(.86, .74, .62), .40 * np.exp(-(x / 20) ** 2 - ((y + 66) / 9) ** 2) + .25 * sm(38, 60, ax)); q = np.clip(np.maximum(ba, bi), 0, 1); K = mez(K, Kb, q * .97)
    # los ojos: pestañas, borde húmedo y lagrimal
    al = abertura(ax - OJO[0], y - OJO[1]); ce = (z > 71) & (al > -3) & (al < 9) & (y > -12) & (y < 14); arr = sm(-1.6, 1.2, y - .4 + (ax - 32) * .05); K = mez(K, PESTA, np.where(ce, np.clip(sm(2.4, .5, al) * (.22 + .78 * arr), 0, 1), 0)); K = mez(K, c3(.64, .34, .29), np.where((z > 72) & (al < .8), .85 * sm(-.5, .3, -al + .2) * (1 - arr), 0)); K = mez(K, c3(.66, .36, .31), .8 * np.exp(-(((ax - 17.2) / 1.9) ** 2 + ((y + 1.9) / 1.7) ** 2)) * fr)
    # la boca: partida por el frío
    lz = sm(90, 96, z); u = np.clip(ax / 26, 0, 1); yb = BOCA - .8 - .0052 * ax * ax; K = mez(K, LABIO_A, sm(.6, -.6, np.abs(y - yb - 2.6) - np.interp(u, [0, .5, 1], [1.8, 1.4, .2])) * lz * (1 - .7 * bi)); K = mez(K, LABIO_B * (1 + .10 * np.sin(x * 2.3 + n2))[:, None], sm(.6, -.6, np.abs(y - yb + 4.2) - np.interp(u, [0, .5, 1], [2.7, 2.2, .3])) * lz * .9); K = mez(K, c3(.120, .052, .046), sm(2.2, .6, np.abs(y - yb)) * sm(29, 25, ax) * lz * .96); d = np.hypot((ax - 9.4) / 3.6, (y + 47.4) / 2.8); K = mez(K, c3(.150, .072, .060), sm(1.15, .55, d) * sm(104, 111, z) * sm(.2, -.3, N[:, 1]) * .95)
    if lejos: K = mez(K, c3(.180, .100, .082), .94 * sm(1.20, .80, np.hypot((ax - 32) / 19.0, (y - 5.5) / 12.0)) * sm(58, 70, z)); K = mez(K, CANA[1], .5 * sm(1.1, .7, np.hypot(x / 26.0, (y + 104) / 24.0)) * sm(70, 84, z))
    k = sm(-112, -128, y + .5 * np.maximum(z - 40, 0) * -.3) * (1 - ba); K = K * mez(np.ones(3), c3(.84, .79, .75), k); K = K * (1 - .40 * np.clip(.5 - hu, 0, .5) * 2)[:, None] * (1 + .12 * sm(.55, .8, hu))[:, None]
    M = np.tile([.52, 0, .24, 0.0], (len(P), 1)); M[:, 0] = .54 + .05 * n2 - .13 * np.exp(-((x / 12) ** 2 + ((y + 24) / 24) ** 2)) * fr; M = mez(M, c3(.70, 0, .16, 0), q); return np.clip(K, 0, 1), np.clip(M, 0, 1)
RAYA = ([0, 10, 24, 40, 52, 62, 72, 84], [60, 63, 58, 42, 26, 8, 2, 0])                                  # por dónde le nace el pelo (alto según cuánto a un lado): entradas de los años
def tiene_pelo(P):
    """Dónde hay pelo: la coronilla, los costados con su patilla y la nuca."""
    x, y, z = P.T; ax = np.abs(x); li = np.interp(ax, *RAYA); k = np.maximum(sm(-3.0, 5.0, y - li + 3 * rn(P, .09, 51, 2)) * sm(-4, 4, y + 62 - np.clip(z + 10, 0, 90) * 1.2), sm(6, -8, z) * sm(-52, -36, y)); k = np.maximum(k, sm(59, 63, ax) * sm(36, 26, z) * sm(4, 14, z) * sm(-24, -12, y) * (y < 30)); return np.clip(k, 0, 1) * (1 - sm(60, 66, ax) * sm(28, 20, y) * sm(-28, -18, z) * sm(9, -2, z))

# ---------------------------------------------------------------- ponerla en su sitio
IRIS = c3(.430, .500, .515)
def globo(anillos, n, lado=1, r=None):
    """Un casquete con los anillos a la medida de la pupila y el iris (mm, mirando a z): gris claro, casi sin color, con su borde oscuro. Da V, T y color."""
    R = OJO[3] if r is None else r; V, T, K = [], [], []; k = lambda j, i: 0 if j == 0 else 1 + (j - 1) * n + i % n
    for q in anillos:
        for i in range(n if q else 1):
            a = 2 * math.pi * i / n + .13; X, Y = q * math.cos(a), q * math.sin(a); V.append((X, Y, math.sqrt(max(0, R * R - q * q)) + .6 * max(0, 1 - (q / 6.3) ** 2))); ra = .5 + .5 * math.sin(a * 9 + 1.7 * math.sin(a * 4) + lado)
            c = c3(.028, .026, .028) if q < 2.0 else IRIS * ([1.30, 1.15, .95] if q < 3.0 else [1.0, 1.0, 1.0]) * (.80 + .44 * ra) * (1.10 - .28 * Y / 6) if q < 5.5 else IRIS * .26 if q < 6.7 else mez(c3(.745, .690, .625), c3(.640, .350, .290), np.float64(np.interp(abs(X + .3 * Y), [7.2, 12.0], [0, .95]))); so = np.interp(Y, [-3, 1.0, 4.0], [0, .16, .55]); K.append(np.asarray(c) * (1 - so))
    for j in range(1, len(anillos)):
        for i in range(n): T += [(0, k(1, i), k(1, i + 1))] if j == 1 else [(k(j - 1, i), k(j, i), k(j, i + 1)), (k(j - 1, i), k(j, i + 1), k(j - 1, i + 1))]
    return np.array(V), np.array(T, np.int32), np.clip(np.array(K), 0, 1)
def parpadeo(P):
    """Cuánto baja cada punto cuando cierra el ojo: 1 en el canto del párpado de arriba, 0 en su pliegue y en las comisuras."""
    x, y, z = P.T; ax = np.abs(x); dx = ax - OJO[0]; an = np.degrees(np.arctan2(y - OJO[1], np.maximum(z - OJO[2], 1e-3))); gl = np.linalg.norm(np.stack([dx, y - OJO[1], z - OJO[2]], 1), axis=1); w = sm(42, 24, an) * (an > -5) * sm(20.0, 16.6, gl) * (z > OJO[2]); return w * np.clip(1 - (np.abs(dx + .2) / 15.8) ** 2.2, 0, 1) * sm(-3.4, .4, y - OJO[1] + .05 * dx)
def quijada(P):
    """Cuánto sigue cada punto a la quijada: del labio de abajo al mentón entero, y cada vez menos hacia la oreja."""
    x, y, z = P.T; ax = np.abs(x); yb = BOCA - .8 - .0052 * ax * ax; w = sm(.9, -.9, y - yb + .25 * np.maximum(ax - 27, 0) * 0); lejos_ = sm(27, 46, ax); w = w * (1 - lejos_) + lejos_ * sm(-52, -84, y); w = np.where(z > 30, w, sm(-58, -92, y)); return w * sm(-8, 44, z) * sm(-178, -140, y + .35 * np.maximum(50 - z, 0) * -1)
def marco(p): import gente_cara as CA; hh, R, k, _ = CA.marco(p.c, p.kc); return (lambda V: hh(A_M(V))), R, k, (lambda V: DE_M((np.asarray(V, float) - hh((0, 0, 0))) @ R / k))
def _gira_q(V, w, g):
    """Los puntos (mm) con la quijada girada `g` grados (positivo abre)."""
    a = math.radians(g); c, s = math.cos(a), math.sin(a); q = V - n3(*GOZNE); r = np.stack([q[:, 0], q[:, 1] * c - q[:, 2] * s, q[:, 1] * s + q[:, 2] * c], 1) + n3(*GOZNE); return V + (r - V) * w[:, None]
def esculpe():
    V, N, T = f.malla_sdf(cabeza, ((-96, -205, -108), (96, 125, 152)), 1.30, None, 3); V, T, N = C.recorta(V, T, V[:, 1] + 182, N); N = u_(N); x, y, z = V.T; ax = np.abs(x); ba, bi = lleva_barba(V); q = np.maximum(ba, bi); flu = np.where(bi > ba, ax * .42 + y, ax); he = rn(np.stack([flu * .55, y * .07 + z * .02, z * .06], 1), 1, 61, 2); fl = rn(np.stack([flu * .17, y * .035, z * .04], 1), 1, 62, 2)
    V = V + N * (q * (1.2 * he + 2.1 * fl + .3))[:, None]; V = _gira_q(V, quijada(V), CIERRA_B); N2 = C.normales_de(V, T); return V, N2 * np.sign((N2 * N).sum(1).mean()), T
def pon_cara(p):
    """La cabeza en sus tres niveles, atada a la cabeza, al cuello, al párpado y a la quijada."""
    import gente as G
    en, R, k, de = marco(p); V, N, T = esculpe(); hu = hondo(V, N, T, 2); x, y, z = V.T; ax = np.abs(x); e = p.esq; H = qnor(cu.qdem(R)); e.agrega('quijada', 'Head', en(n3(*GOZNE)), H); e.agrega('parpado', 'Head', en((0, OJO[1], OJO[2])), H); W = p.cabeza_pesos(en(V)); W = np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))); pa, qu = parpadeo(V), quijada(V); W = W * ((1 - pa) * (1 - qu))[:, None]; W[:, e.i['parpado']] += pa; W[:, e.i['quijada']] += qu * (1 - pa)
    g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); ve = sm(12, 46, z) * sm(78, 56, y); cui = .12 + .55 * ve + ve * sm(54, 74, z) * (4.8 * g(32, 1, 19, 11) + 2.6 * g(0, -70, 30, 12) + 2.0 * g(0, -34, 19, 15) + 1.5 * g(32, 15, 26, 7) + 1.0 * g(24, -52, 12, 14)) + .25 * (y < -95) * (z > -20); Nw = N @ R.T; O = []
    pe = tiene_pelo(V)
    for q in (dict(), dict(lejos=True), dict(cerca=True)): K, M = piel(V, N, hu, **q); O.append((mez(K, mez(CANA[2], CANA[0], .35 + .5 * rn(V * [1, .25, .4], .35, 77, 2)), .80 * pe), mez(M, c3(.72, 0, .1, 0), pe)))
    p.mete('cara', en(V), Nw, T, *O[0], W, 2100, 1, 0, cui, .036, 1.0, nivel=0, piso=.74, fina=1.0); p.mete('cara_lejos', en(V), Nw, T, *O[1], W, 470, 1, 0, cui, .034, 1.0, nivel=1, piso=.80, fina=1.0); p.piel, p.rasgos = PIEL, dict(ancho=1.0, largo=1.02, craneo=1.0, craneo_alto=1.0, cuello=1.1)
    x_ = G.Pieza('cara_c', en(V), Nw, T, *O[2], C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(W.shape[1])), 1, 0, 1.0, 4300, cui, .034); x_.cuaja(); j = x_.j; WW = np.zeros((len(j[0]), p.nb)); np.put_along_axis(WW, np.asarray(j[7], int), np.asarray(j[8]), 1); p.cercas['cara'] = (j[0], j[1], j[2], j[4], j[5], WW); p._cara = (V, N, T, W, hu); return en, R, k, de
def pon_ojos(p):
    """Los globos, cada uno en su hueso, y la luz que les queda quieta encima. El iris guarda un resto de luz: debajo del yelmo los ojos no se apagan."""
    en, R, k, _ = marco(p); e = p.esq; H = qnor(cu.qdem(R)); [e.agrega(f'ojo_{l}', 'Head', en(n3(OJO[0] * s, OJO[1], OJO[2])), H) for l, s in (('l', 1), ('r', -1))]
    def hace(an, n, luz):
        A = [[], [], [], [], [], []]; o = 0
        for l, s in (('l', 1), ('r', -1)):
            c = n3(OJO[0] * s, OJO[1], OJO[2]); v, t, c_ = globo(an, n, s); ra = np.hypot(v[:, 0], v[:, 1]); br = .085 * sm(6.2, 5.0, ra) * (ra > 2.0) + .03; G_ = [(v, u_(v), t, c_, np.stack([0 * br + .06, 0 * br, 0 * br + .10, br], 1), f'ojo_{l}')]
            if luz: q = u_(n3(.22, .26, .93)) * (OJO[3] + .95); a, b = n3(1.0, 0, -.25), n3(0, 1.0, -.31); G_.append((np.array([q - a - b, q + a - b, q + a + b, q - a + b]), np.tile(u_(q), (4, 1)), np.array([(0, 1, 2), (0, 2, 3)]), np.tile(c3(.95, .96, .97), (4, 1)), (.2, 0, 0, .36), 'Head'))
            for v_, n_, t_, k_, m_, h_ in G_: A[0].append(en(v_ + c)); A[1].append(n_ @ R.T); A[2].append(np.asarray(t_) + o); A[3].append(k_); A[4].append(np.tile(m_, (len(v_), 1)) if np.ndim(m_) == 1 else m_); A[5].append(p.tabla(len(v_), **{h_: 1.0})); o += len(v_)
        return tuple(np.concatenate(q) for q in A)
    V, N, T, K, M, W = hace((0, 2.0, 5.4, 6.6, 10.0, 12.9), 9, True); p.mete('ojos', V, N, T, K, M, W, 9999, 1, piso=.84, liviana=1.0, nivel=0); p.cercas['ojos'] = hace((0, 1.9, 2.15, 3.4, 5.4, 6.3, 6.9, 10.0, 12.95), 18, True)
def _briznas(p, V0, N0, W0, I, D, L, G_, alza, tono, dado, est=2):
    """Pelos: desde los puntos `I` de la piel, hacia `D`, de largo `L` y grueso `G_` (mm). Cada uno es una hoja de dos tramos que se levanta un poco de la piel. Da V (mm), N, T, K, W."""
    r = np.random.default_rng(dado); n = len(I); o, nn = V0[I], N0[I]; D = D + 0.0; D = D - nn * np.minimum((D * nn).sum(1), 0)[:, None]; D = u_(D); la = u_(np.cross(nn, D)) * G_[:, None] * .5; al = np.broadcast_to(np.asarray(alza, float), (n,)); a = o + nn * .1; b = o + D * (L * .55)[:, None] + nn * (al * .9)[:, None]; c = o + D * L[:, None] + nn * (al * 1.0)[:, None] + n3(0, -.10, 0) * L[:, None] * 0
    V = np.stack([a - la, a + la, b - la * .85, b + la * .85, c], 1).reshape(-1, 3); q = np.arange(n)[:, None] * 5; T = np.concatenate([q + [0, 1, 3], q + [0, 3, 2], q + [2, 3, 4]]).astype(np.int32); N = np.repeat(u_(nn + D * .25), 5, 0); K = (tono[:, None] * np.array([.78, .78, 1.0, 1.0, 1.10])[None, :, None]).reshape(-1, 3); return V, N, T, np.clip(K, 0, 1), np.repeat(W0[I], 5, 0)
def _siembra(V, w, paso, r):
    from scipy.spatial import cKDTree
    I = np.nonzero(w > r.random(len(w)) * .8 + .12)[0]; I = r.permutation(I); t = cKDTree(V[I]); q = np.zeros(len(I), bool); O = []
    for i in range(len(I)):
        if q[i]: continue
        O.append(I[i]); q[t.query_ball_point(V[I[i]], paso)] = True
    return np.array(O)
def pon_pelos(p, GR):
    """Las cejas, la barba y el bigote pelo por pelo (de cerca muchos y finos, jugando pocos y gruesos) y el pelo corto de la cabeza, que solo se ve sin el yelmo (grupo `pelo_bajo`)."""
    import gente as G
    en, R, k, _ = marco(p); V, N, T, W, hu = p._cara; x, y, z = V.T; ax = np.abs(x); ba, bi = lleva_barba(V); si = np.where(x >= 0, 1.0, -1.0); d, t = linea(np.stack([ax, y], 1), CEJAS); ce = sm(1.0, -.6, d - np.interp(t, *CEJA_G)) * (z > 66) * (1 - sm(2.0, .8, np.abs(x - 38.2 - .1 * (y - 16)))); pe = tiene_pelo(V)
    def junta_(L): o = 0; A = [[], [], [], [], []]; [(A[0].append(v), A[1].append(n), A[2].append(t_ + sum(len(q) for q in A[0][:-1])), A[3].append(k_), A[4].append(w)) for v, n, t_, k_, w in L]; v, n, t_, k_, w = (np.concatenate(q) for q in A); v = en(v); n = n @ R.T; return v, n, G.derecho(v, n, t_), k_, np.tile([.60, 0, .14, 0.0], (len(v), 1)), w
    def cara_(fi, dado=5):
        r = np.random.default_rng(dado + fi); O = []; pb, pm, pc = ((11.5, 8.0, 7.5), (6.1, 4.5, 2.9))[fi]; gr = (2.9, 1.55)[fi]
        for que, w, paso in (('b', ba, pb), ('m', bi, pm), ('c', ce, pc)):
            I = _siembra(V, w, paso, r); n = len(I); a = r.normal(0, 1, (n, 3)); xi, yi, s = ax[I], y[I], si[I]; men = sm(26, 8, xi) * sm(-84, -104, yi); cl = np.clip(r.normal(.42, .26, n) + .18 * men, 0, 1)[:, None]
            if que == 'b': D = np.stack([.10 * s * sm(0, 20, xi) - .22 * s * men * sm(4, 20, xi), -1 + 0 * s, .18 + .25 * men - .25 * sm(40, 60, xi)], 1) + a * [.20, .06, .14]; L = r.uniform(7.0, 12.0, n) + 9.0 * men; al = r.uniform(.8, 2.6, n) + 1.0 * men; K = mez(CANA[0] * .92, CANA[1], cl[:, 0])
            elif que == 'm': D = np.stack([.80 * s, -.66 + 0 * s, -.10 + 0 * s], 1) + a * [.10, .14, .08]; L = r.uniform(8.0, 12.5, n); al = r.uniform(.7, 1.7, n); K = mez(CANA[0] * [.86, .80, .74], CANA[1] * [.98, .94, .88], cl[:, 0])
            else: q = np.interp(t[I], [0, .12, .4, .75, 1], [1.35, .95, .45, -.06, -.55]) + .14 * a[:, 0]; D = np.stack([np.cos(q) * s, np.sin(q), .10 + 0 * s], 1); L = r.uniform(7.0, 11.5, n) * np.interp(t[I], [0, .2, .8, 1], [.8, 1, .95, .7]); al = r.uniform(1.0, 2.8, n); K = mez(CEJA[0] * .85, CEJA[1], np.clip(r.normal(.36, .28, n), 0, 1))
            O.append(_briznas(p, V, N, W, I, D, L, np.full(n, gr * (1.25 if que == 'c' and not fi else 1)) * r.uniform(.7, 1.25, n), al, K, dado + 3))
        return junta_(O)
    v, n, t_, k_, m, w = cara_(0); p.mete('barba', v, n, t_, k_, m, w, 9999, 1, piso=.74, liviana=1.0, nivel=0); p.cercas['barba'] = cara_(1)
    # el pelo corto: una cáscara con su volumen y encima los pelos, echados para atrás y a los lados
    al = pe * (5.2 + 1.6 * rn(V, .10, 91, 3) + 1.3 * rn(V * [1, .3, .6], .5, 92, 2)); V2 = V + N * al[:, None]; a_ = np.minimum(pe - .18, 1); Nn = C.normales_de(V2, T); Nn = Nn * np.sign((Nn * N).sum(1).mean()); he = rn(np.stack([x * .55, y * .22, z * .16], 1), 1, 93, 2); K = mez(mez(CANA[0] * .95, CANA[1], sm(-.15, .6, he)), CANA[2], .70 * sm(0, -.5, he)); vv, tt, nn, kk, ww = C.recorta(V2, T, a_, Nn, K, W); p.mete('pelo_corto', en(vv), u_(nn) @ R.T, tt, np.clip(kk, 0, 1), np.tile([.66, 0, .12, 0.0], (len(vv), 1)), ww, 620, 1, GR['pelo_bajo'], None, .016, .34, piso=.56, fina=2.0)
    def corto(fi):
        r = np.random.default_rng(61 + fi); I = _siembra(V, pe, (11.0, 5.4)[fi], r); n = len(I); a = r.normal(0, 1, (n, 3)); atras = sm(-10, 60, z[I]); D = np.stack([.45 * si[I] * sm(10, 50, ax[I]), -.35 - .5 * sm(30, 60, ax[I]) + .2 * atras, -1.0 + .4 * sm(40, 64, ax[I])], 1) + a * [.24, .16, .16]; return junta_([_briznas(p, V2, Nn, W, I, D, r.uniform(8.0, 15.0, n), np.full(n, (3.0, 1.45)[fi]) * r.uniform(.7, 1.2, n), r.uniform(.2, 1.1, n), mez(CANA[0] * .9, CANA[1], np.clip(r.normal(.40, .28, n), 0, 1)), 7)])
    v, n, t_, k_, m, w = corto(0); p.mete('pelo_suelto', v, n, t_, k_, m, w, 9999, 1, GR['pelo_bajo'], piso=.70, liviana=1.0, nivel=0); p.cercas['pelo_suelto'] = corto(1)
