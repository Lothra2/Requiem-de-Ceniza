"""La cabeza de Rick el monje, esculpida a la medida de su hoja de diseño (../../b3d/referencias/monje_hoja.jpg). Milímetros de la cabeza: el origen en el medio de las orejas a la altura de los ojos, x a su izquierda, y arriba,
z adelante; los números salen de medir la hoja de frente, de perfil y de atrás (1 punto de la hoja = 1,2 mm). `a_marco` los lleva al sentido de gente_cara.marco (metros, 31 mm más atrás), que es el que usan los cascos.

La cabeza y el cuello son una sola piel. Tiene quijada (`quijada`) y párpados (`parpados`): se esculpe con los labios apenas separados y el ojo abierto, y los clips la cierran (heroe_monje_clips.py)."""
import math, numpy as np
import comun_cuerpos as C
from numba import njit, prange
from scipy.interpolate import RectBivariateSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter
from forja import une, quita, cruza, bola, huevo, hueso, suave
from comun_cuerpos import u_, sm, mez, rn, cu, qnor
c3 = lambda *a: np.array(a, float)
ATRAS = 31.0                                                                                            # lo que se corre el origen entre la hoja y gente_cara.marco (mm)
OJO = (33.4, 0.0, 82.4, 12.6)                                                                          # el globo: lugar y radio
BOCA = -72.0                                                                                            # la línea de los labios
CIERRA, ABRE = -2.6, 20.0                                                                               # lo que gira la quijada para juntar los labios y para abrir la boca del todo (grados)
PARPADO = 34.0                                                                                          # lo que baja el párpado de arriba para cerrar el ojo
# la máscara: cuánto sale la cara (z) en cada lugar visto de frente, sin nariz ni labios ni ojos
_X = np.array([0, 8, 15, 22, 30, 38, 45, 52, 58, 64, 70.0])
_M = {88: (84, 83.5, 82, 79, 74, 67, 58.5, 48, 36, 21, 2), 74: (96, 95.6, 94.2, 91.8, 87, 80, 71.5, 61, 49, 34, 14), 58: (106.6, 106.2, 104.9, 102.6, 98.2, 91.5, 83, 72.5, 60.5, 46, 26), 40: (114.0, 113.6, 112.4, 110.2, 106.0, 99.4, 90.6, 79.6, 66.6, 52, 32), 26: (116.4, 116.0, 115.0, 113.0, 109.2, 102.6, 93.4, 81.6, 68, 53, 32),
      14: (116.6, 116.4, 115.8, 114.4, 111.4, 105.8, 97.2, 85.0, 70.4, 54.5, 32), 3: (110, 107, 101, 96.5, 94.5, 93, 89.0, 81.0, 68.0, 53, 31), -12: (108, 106.5, 103, 99.5, 97.4, 96.2, 93.4, 86.2, 73.6, 57.4, 32), -26: (109.5, 108.5, 106, 102, 97.6, 93.0, 87.0, 78.6, 67.2, 52.6, 30),
      -40: (113.0, 112.0, 109.6, 105.2, 98.0, 89.2, 79.4, 68.4, 56.6, 44, 25), -52: (115.6, 114.6, 111.6, 106.2, 97.6, 87, 75.4, 63, 50.8, 38.6, 20), -64: (115.0, 114, 110.8, 104.8, 95.6, 84.2, 71.8, 59, 46.4, 34, 15), -76: (110.8, 109.8, 106.8, 100.8, 91.4, 79.6, 66.8, 53.6, 40.4, 27.4, 8),
      -88: (106.4, 105.6, 103, 97.4, 87.8, 75.6, 62.4, 48.6, 35, 21.6, 2), -100: (107.4, 106.6, 103.6, 97, 86, 72.2, 58, 43.6, 29.4, 15.4, -4), -110: (105.4, 104.4, 100.8, 92.4, 79.4, 64.6, 49.2, 34, 19, 4.4, -16), -120: (97, 95.5, 90.5, 80.5, 66, 50, 34, 18, 2, -13, -32)}
_Y = np.array(sorted(_M)); _A = np.array([_M[k] for k in _Y], float); _S = RectBivariateSpline(_Y, np.concatenate([-_X[:0:-1], _X]), np.concatenate([_A[:, :0:-1], _A], 1), kx=3, ky=3, s=0)
_pa = 0.5; _gy = np.arange(-124.0, 92.01, _pa); _bx = np.arange(-72.0, 72.01, _pa); _G = gaussian_filter(_S(_gy, _bx), 3.0); MASCARA = _G[:, 142:].copy(); _dy, _dx = np.gradient(_G, _pa); PEND = (1 / np.sqrt(1 + _dx ** 2 + _dy ** 2))[:, 142:].copy()      # (empieza en x = -1)
# el contorno de frente: la mitad del ancho a cada altura
_W = PchipInterpolator([-121.4, -120.4, -118, -113.5, -107, -99, -90, -80, -70, -58, -44, -28, -14, 0, 16, 36, 60, 92], [0, 6, 16, 26, 34.5, 42.5, 50.0, 56.4, 60.0, 62.2, 64.4, 66.8, 68.2, 68.4, 69.6, 70.6, 69, 60]); _wy = np.arange(-121.5, 92, 0.5); ANCHO = _W(_wy); APEND = 1 / np.sqrt(1 + np.minimum(np.abs(np.gradient(ANCHO, 0.5)), 3.0) ** 2)

@njit(fastmath=True, cache=True)
def _lee(G, x, y):
    a, b = (y + 124.0) / 0.5, (x + 1.0) / 0.5; a = min(max(a, 0.0), G.shape[0] - 1.001); b = min(max(b, 0.0), G.shape[1] - 1.001); i, j = int(a), int(b); u, v = a - i, b - j; return (G[i, j] * (1 - v) + G[i, j + 1] * v) * (1 - u) + (G[i + 1, j] * (1 - v) + G[i + 1, j + 1] * v) * u
@njit(fastmath=True, cache=True)
def _fila(G, y): a = min(max((y + 121.5) / 0.5, 0.0), G.shape[0] - 1.001); i = int(a); u = a - i; return G[i] * (1 - u) + G[i + 1] * u
@njit(fastmath=True, cache=True)
def roto(x, y, a): c, s = math.cos(a), math.sin(a); return x * c + y * s, -x * s + y * c
@njit(fastmath=True, cache=True)
def huevo_r(x, y, z, cx, cy, cz, rx, ry, rz, gx, gy, gz):
    """Un huevo girado: primero alrededor de x, después de y, después de z (radianes)."""
    x, y, z = x - cx, y - cy, z - cz; y, z = roto(y, z, gx); z, x = roto(z, x, gy); x, y = roto(x, y, gz); return huevo(x, y, z, 0.0, 0.0, 0.0, rx, ry, rz)
@njit(fastmath=True, cache=True)
def almendra(x, y):
    """La abertura del ojo (de frente, en mm desde el medio del ojo, x hacia afuera): negativo adentro. El párpado de arriba pesado, casi recto y un poco caído hacia afuera."""
    x, y = roto(x, y, -0.015); a = math.sqrt((x + 1.8) ** 2 + (y + 38.2) ** 2) - 41.3; b = math.sqrt((x - 0.4) ** 2 + (y - 28.6) ** 2) - 32.8; return max(a, b)
@njit(fastmath=True, cache=True)
def oreja(ax, y, z):
    px, py, pz = ax - 68.5, y + 16.5, z + 2.0; pz, px = roto(pz, px, 0.66); py, pz = roto(py, pz, -0.10); u, v, w = pz, py, px               # el plano de la oreja: u adelante, v arriba, w hacia afuera (pegada adelante, despegada atrás)
    if u * u + v * v + w * w > 3600.0: return math.sqrt(u * u + v * v + w * w) - 46.0
    d = 9.0; P = ((11.5, 3.0, -1.0), (14.6, 9.5, 0.2), (13.6, 19.5, 1.2), (6.6, 27.8, 2.8), (-3.6, 30.4, 4.0), (-12.8, 27.4, 5.2), (-18.2, 18.4, 6.0), (-19.0, 6.6, 6.2), (-16.8, -4.8, 5.6), (-12.4, -14.4, 4.2), (-7.0, -22.6, 2.2)); R = (1.8, 2.4, 2.8, 3.0, 3.1, 3.2, 3.2, 3.0, 2.8, 2.8, 3.2)
    for i in range(10): d = une(d, hueso(u, v, w, P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2], R[i], R[i + 1]), 1.0)
    d = une(d, huevo(u, v, w, -0.8, -24.4, 0.5, 7.0, 7.8, 3.4), 5.0)                                   # lóbulo
    f = huevo(u, v, w, -2.6, 2.4, -0.6, 16.2, 26.0, 3.2); f = quita(f, huevo(u, v, w, 1.6, -3.4, 5.0, 8.0, 10.6, 6.4), 2.5); d = une(d, f, 2.5)              # el fondo y la concha
    d = une(d, hueso(u, v, w, -7.4, 19.2, 3.0, -11.2, 5.8, 4.0, 2.0, 2.4), 2.4); d = une(d, hueso(u, v, w, -11.2, 5.8, 4.0, -7.4, -9.4, 3.4, 2.4, 2.6), 2.4); d = une(d, hueso(u, v, w, -11.2, 6.4, 3.8, 1.5, 16.5, 2.0, 2.0, 1.4), 2.4); d = une(d, huevo(u, v, w, 9.8, -5.0, 1.4, 3.0, 5.8, 3.4), 2.6)     # antehélix (con su horqueta) y trago
    return d
@njit(fastmath=True, cache=True)
def craneo(x, y, z):
    d = une(huevo(x, y, z, 0.0, 36.0, 12.0, 72.5, 76.0, 86.0), huevo(x, y, z, 0.0, 37.0, 57.0, 61.0, 61.0, 57.0), 26.0); return une(d, huevo(x, y, z, 0.0, 4.0, -26.0, 57.0, 44.0, 42.0), 34.0)
@njit(fastmath=True, cache=True)
def cara(x, y, z, MA, PE, AN, AP):
    x = x + 0.6 * math.sin(y * 0.041 + 0.4) * suave(20.0, 90.0, z); ax = abs(x); d = craneo(x, y, z)          # (nadie es parejo)
    v = cruza((ax - _fila(AN, y)) * _fila(AP, y), (-(y + 79.0) - (z - 22.0) * 0.60) * 0.857, 9.0) if y < 40 else (ax - _fila(AN, y)); v = cruza(v, 6.0 - z, 14.0); v = cruza(v, y - 60.0, 20.0); m = (z - _lee(MA, ax, y)) * _lee(PE, ax, y); d = une(d, cruza(v, m, 9.0), 9.0)
    if z > 30.0:
        ex, ey, ez, r = OJO; al = almendra(ax - ex, y - ey); gl = math.sqrt((ax - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2)
        # el hueso de la frente: el arco fuerte y bajo hacia adentro, y el entrecejo apretado
        d = une(d, hueso(ax, y, z, 9.0, 11.6, 112.6, 26.0, 15.4, 107.6, 5.4, 5.6), 9.0); d = une(d, hueso(ax, y, z, 26.0, 15.4, 107.6, 43.0, 16.6, 92.0, 5.6, 4.6), 11.0); d = une(d, hueso(ax, y, z, 43.0, 16.6, 92.0, 56.0, 9.0, 71.5, 4.6, 3.4), 15.0)
        d = quita(d, hueso(ax, y, z, 5.4, 25.0, 121.6, 6.8, 8.0, 119.6, 1.0, 1.4), 4.0); d = quita(d, hueso(ax, y, z, 12.6, 22.0, 119.8, 11.4, 14.0, 119.4, 0.6, 0.9), 3.5)                                      # las dos rayas del ceño
        d = quita(d, hueso(ax, y, z, 0.0, 33.0, 120.4, 30.0, 35.0, 112.2, 0.8, 0.5), 4.2); d = quita(d, hueso(ax, y, z, 0.0, 44.0, 118.2, 33.0, 46.4, 108.0, 0.8, 0.5), 4.4); d = quita(d, hueso(ax, y, z, -6.0, 54.0, 114.4, 22.0, 56.5, 109.6, 0.5, 0.3), 4.0)      # las de la frente
        # el ojo: la cuenca, la carne que cae de la ceja, los párpados sobre el globo
        d = quita(d, huevo_r(ax, y, z, 20.0, 3.0, 104.5, 9.0, 8.5, 10.0, 0.0, 0.0, 0.3), 8.0); d = quita(d, huevo_r(ax, y, z, 34.0, 1.0, 102.0, 17.0, 9.0, 8.5, 0.0, 0.25, 0.0), 6.0); d = une(d, huevo_r(ax, y, z, 35.0, 10.2, 91.0, 17.0, 5.0, 8.6, 0.0, 0.25, -0.10), 5.0)
        s = gl - (r + 1.8); d = une(d, s, 3.4); d = quita(d, hueso(ax, y, z, 19.5, 5.6, 98.2, 33.0, 8.0, 98.0, 0.7, 0.9), 2.2); d = quita(d, hueso(ax, y, z, 33.0, 8.0, 98.0, 47.0, 3.4, 89.0, 0.9, 0.7), 2.2)                                                         # el pliegue del párpado
        d = une(d, hueso(ax, y, z, 23.0, -11.0, 96.4, 40.0, -11.4, 92.2, 2.0, 1.8), 4.0); d = quita(d, hueso(ax, y, z, 20.5, -10.0, 100.6, 31.0, -17.2, 100.2, 0.8, 1.0), 4.0); d = quita(d, hueso(ax, y, z, 31.0, -17.2, 100.2, 45.0, -15.0, 95.4, 1.0, 0.7), 4.5)        # la bolsa y la ojera
        d = quita(d, max(al, 78.0 - z), 0.9); d = quita(d, bola(ax, y, z, 18.2, -1.2, 95.0, 2.1), 1.6)      # la abertura y el lagrimal
        for k in range(3): d = quita(d, hueso(ax, y, z, 52.0, 3.0 - 5.5 * k, 84.0 - 1.0 * k, 62.0, 6.5 - 8.5 * k, 70.5, 0.8, 0.5), 3.4)                                                                                                       # patas de gallo
        # el pómulo
        d = une(d, huevo_r(ax, y, z, 46.0, -18.0, 76.0, 18.0, 11.0, 12.0, 0.0, 0.66, -0.22), 19.0)
        d = quita(d, huevo_r(ax, y, z, 61.0, -52.0, 76.0, 9.0, 26.0, 20.0, 0.0, 0.80, -0.30), 18.0)
        # la nariz: puente alto y recto, punta llena, alas anchas
        d = une(d, hueso(x, y, z, 0.0, 6.0, 110.0, 0.0, -14.0, 115.6, 7.4, 7.0), 8.0); d = une(d, hueso(x, y, z, 0.0, -14.0, 115.6, 0.0, -31.0, 122.2, 7.0, 8.0), 7.0); d = une(d, hueso(ax, y, z, 4.4, -4.0, 104.6, 8.4, -32.0, 110.0, 7.6, 9.0), 12.0)
        d = une(d, bola(x, y, z, 0.0, -36.4, 124.6, 10.2), 6.0); d = une(d, huevo_r(ax, y, z, 12.4, -39.4, 113.0, 7.6, 8.4, 11.6, 0.24, 0.30, 0.0), 6.5); d = une(d, huevo_r(ax, y, z, 7.0, -40.4, 119.0, 7.0, 5.6, 7.0, 0.2, 0.3, 0.0), 6.0)                                                                                       # la punta y las alas
        d = une(d, hueso(x, y, z, 0.0, -43.0, 121.6, 0.0, -49.6, 113.0, 5.2, 6.4), 5.0); d = quita(d, huevo_r(ax, y, z, 9.4, -47.4, 117.6, 3.8, 3.2, 6.0, 0.18, 0.36, 0.0), 1.6); d = quita(d, hueso(ax, y, z, 22.4, -32.0, 109.6, 22.6, -44.6, 106.6, 0.9, 1.1), 4.5)      # la columna, los hoyos y el surco del ala
        # la boca: los labios separados apenas, la quijada los junta
        d = une(d, hueso(ax, y, z, 4.6, -65.2, 117.6, 11.0, -65.8, 116.0, 3.9, 3.9), 3.8); d = une(d, hueso(ax, y, z, 11.0, -65.8, 116.0, 20.0, -68.2, 110.6, 3.9, 3.0), 3.8); d = une(d, hueso(ax, y, z, 20.0, -68.2, 110.6, 29.0, -71.8, 102.4, 3.0, 1.2), 3.6); d = une(d, bola(x, y, z, 0.0, -66.8, 118.0, 3.3), 3.4)
        d = une(d, huevo_r(ax, y, z, 6.5, -80.0, 112.0, 13.5, 5.8, 6.8, 0.0, 0.16, 0.0), 4.0); d = une(d, hueso(ax, y, z, 14.0, -78.8, 111.0, 22.0, -76.6, 106.0, 4.8, 3.4), 4.0); d = une(d, hueso(ax, y, z, 22.0, -76.6, 106.0, 28.4, -73.8, 101.2, 3.4, 1.3), 3.6)
        yb = BOCA - 1.1 - 0.0016 * ax * ax; ancho_b = 1.55 * (1 - suave(20.0, 30.0, ax)); d = quita(d, max(abs(y - yb) - ancho_b, max(ax - 30.0, 92.0 - 0.012 * ax * ax - z)), 0.7)                                                       # el tajo, con fondo
        d = quita(d, huevo(x, y, z, 0.0, BOCA - 3.0, 84.0, 22.0, 6.5, 15.0), 1.5)                         # lo hueco de adentro
        d = une(d, hueso(ax, y, z, 5.6, -54.0, 114.6, 6.0, -62.0, 116.8, 2.2, 1.8), 4.0); d = quita(d, hueso(x, y, z, 0.0, -54.0, 121.0, 0.0, -61.0, 122.2, 1.4, 2.0), 3.4); d = quita(d, bola(ax, y, z, 32.0, -73.8, 103.6, 2.4), 5.0)                                       # el filtro y las comisuras
        d = quita(d, hueso(ax, y, z, 0.0, -91.0, 116.0, 14.0, -90.0, 112.0, 4.0, 3.0), 6.0); d = une(d, huevo(ax, y, z, 7.0, -106.0, 98.0, 15.0, 12.0, 12.6), 8.0); d = quita(d, hueso(x, y, z, 0.0, -102.0, 114.8, 0.0, -112.0, 111.0, 0.6, 0.6), 5.0)                    # bajo el labio, el mentón partido
        d = quita(d, hueso(ax, y, z, 22.6, -43.0, 111.4, 35.0, -66.0, 102.0, 1.3, 1.5), 5.4); d = quita(d, hueso(ax, y, z, 35.0, -66.0, 102.0, 38.0, -84.0, 95.0, 1.2, 0.7), 5.0)                                                                                           # del ala a la boca y de la boca al mentón
        d = max(d, -max(gl - (r + 0.5), al - 0.2))
    if ax > 48.0: d = une(d, oreja(ax, y, z), 3.4)
    return d
@njit(parallel=True, fastmath=True, cache=True)
def _cara_en(P, MA, PE, AN, AP):
    O = np.empty(len(P))
    for i in prange(len(P)):
        x, y, z = P[i]; l = math.sqrt(x * x + (y + 4) ** 2 + (z - 20) ** 2) - 175.0; O[i] = l + 20.0 if l > 0 else cara(x, y, z, MA, PE, AN, AP)
    return O
cara_en = lambda P: _cara_en(np.asarray(P, float), MASCARA, PEND, ANCHO, APEND)
a_marco = lambda P: (np.asarray(P, float) - np.array([0, 0, ATRAS])) / 1000.0                          # de la hoja (mm) al sentido de gente_cara.marco (m)
de_marco = lambda P: np.asarray(P, float) * 1000.0 + np.array([0, 0, ATRAS])

def cuello(c, h):
    """El cuello de toro en masas (sobre la Carne `c`; `h`: un lugar de la cabeza al mundo): los dos cordones, la nuez, la nuca y los trapecios."""
    w, e = c.w, c.e; H = lambda x, y, z, s=1: h(a_marco((x, y, z)), s); T = lambda P, r, **k: c.tubo(P, np.asarray(r, float) * e, **k)
    c.cap(H(0, -44, 4), w('neck_01', (0, 1.555, -.022)), .0530 * e, .0600 * e, k=.04); c.cap(w('neck_01', (0, 1.560, -.022)), w('spine_03', (0, 1.448, -.034)), .0600 * e, .0760 * e, k=.05); c.cap(H(0, -96, 52), w('neck_01', (0, 1.560, .020)), .0230 * e, .0200 * e, k=.030); T([w('neck_01', (0, 1.560, .026)), w('spine_03', (0, 1.480, .032))], [.0190, .0160], k=.022); c.huevo(w('neck_01', (0, 1.566, .0440)), np.array((.0110, .0150, .0100)) * e, c.giro_w('neck_01'), k=.011)
    for s in (1, -1): T([H(60, -32, -14, s), H(54, -62, 4, s), w('neck_01', (.036, 1.530, .022), s), w('spine_03', (.013, 1.474, .046), s)], [.0145, .0155, .0130, .0080], k=.020); T([H(18, -20, -28, s), H(22, -58, -31, s), w('neck_01', (.030, 1.540, -.056), s), w('clavicle', (.104, 1.476, -.060), s)], [.0150, .0220, .0265, .0220], k=.050); T([w('neck_01', (.036, 1.530, .010), s), w('clavicle', (.080, 1.474, .038), s)], [.0100, .0070], k=.014)
def malla(c, h, R_, k, paso=.0016, limite=1.440):
    """La piel de la cabeza y el cuello (`c`: la Carne con el cuello; `h`, `R_`, `k`: los de gente_cara.marco). Da V, N, T y los puntos en el sentido de la hoja (mm)."""
    from skimage.measure import marching_cubes
    o = h((0, 0, 0)); loc = lambda P: (P - o) @ R_ / k * 1000 + np.array([0, 0, ATRAS]); A = c.tabla(); une_ = lambda a, b, q: np.minimum(a, b) - (np.maximum(q - np.abs(a - b), 0) / q) ** 3 * q / 6
    def campo(P): return une_(cara_en(loc(P)) * k / 1000, C._puntos(P, 0.0, *A)[0], .012)
    e = c.e; a, b = np.array([-.130, limite, -.215]) * e + [0, 0, o[2]], np.array([.130, 0, .150]) * e + [0, 0, o[2]]; b[1] = o[1] + .128 * k; G = paso * 4; n = np.ceil((b - a) / G).astype(int) + 1; X = np.stack(np.meshgrid(*[a[i] + G * np.arange(n[i]) for i in range(3)], indexing='ij'), -1).reshape(-1, 3); g = campo(X).reshape(n)
    m = (n - 1) * 4 + 1; from scipy.ndimage import zoom; F = zoom(g, (m / n), order=1, grid_mode=False, mode='nearest'); cer = np.abs(F) < G * 3.2; i = np.nonzero(cer.ravel())[0]; q = np.stack(np.unravel_index(i, m), 1) * paso + a; F = F.ravel().copy()
    for j in range(0, len(i), 2000000): F[i[j:j + 2000000]] = campo(q[j:j + 2000000])
    V, T, _, _ = marching_cubes(F.reshape(m), 0.0); V = V.astype(float) * paso + a; T = T[:, ::-1].astype(np.int32); d_ = paso * .5; E = np.eye(3) * d_
    def nor(P): return u_(np.stack([campo(P + E[j]) - campo(P - E[j]) for j in range(3)], 1))
    for _ in range(2): N = nor(V); V = V - N * np.clip(campo(V), -paso, paso)[:, None] * .85
    N = nor(V); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if ((g * N[T[:, 0]]).sum(1) < 0).mean() > .5 else T; return V, N, T, loc(V)
def globo(n=18, R=(0, 1.1, 1.9, 2.4, 3.6, 5.0, 5.7, 6.4, 8.4, 10.2, 11.7, 12.5)):
    """Un ojo: el casquete con anillos a la medida de la pupila y el iris. Da V (mm desde el medio del globo), T y el radio."""
    V, T, rr = [], [], []; r = OJO[3]
    for r_ in R:
        for i in range(n if r_ else 1): a = 2 * math.pi * i / n; V.append((r_ * math.cos(a), r_ * math.sin(a), math.sqrt(max(0, r * r - r_ * r_)) + (0.7 * max(0, 1 - (r_ / 6.1) ** 2)))); rr.append(r_)
    k = lambda j, i: 0 if j == 0 else 1 + (j - 1) * n + i % n
    for j in range(1, len(R)):
        for i in range(n): T += [(0, k(1, i), k(1, i + 1))] if j == 1 else [(k(j - 1, i), k(j, i), k(j, i + 1)), (k(j - 1, i), k(j, i + 1), k(j - 1, i + 1))]
    return np.array(V), np.array(T, np.int32), np.array(rr)
