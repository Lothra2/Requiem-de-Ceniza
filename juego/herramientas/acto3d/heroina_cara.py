"""La cabeza de la arcanista, esculpida a la medida de su hoja de diseño (../b3d/referencias/arcanista_hoja.jpg). Milímetros de la cabeza: el origen en el medio de las orejas a la altura de los ojos, x a su
izquierda, y arriba, z adelante. Los números salen de medir la hoja de frente y de perfil (1 punto de la hoja = 1,165 mm)."""
import math, numpy as np
from numba import njit
from scipy.interpolate import RectBivariateSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave

# el perfil de la hoja (z, y), para comparar
PERFIL = np.array([(106, 60), (113.5, 42), (115.5, 28), (113, 13.7), (111, 3), (113.5, -6), (117, -15), (122.5, -26), (126.6, -33.5), (124, -40), (116, -43.5), (111, -45), (109.8, -50), (111, -57), (106.5, -62.3), (108.8, -68.5), (102, -76.5), (101.5, -86.7), (97, -95), (87, -98.6), (52, -96)], float)
OJO = (30.4, 0.0, 84.6, 12.2)                                                                          # el globo: lugar y radio
# la máscara: cuánto sale la cara (z) en cada lugar visto de frente, sin nariz ni labios ni ojos
_X = np.array([0, 8, 15, 22, 30, 38, 45, 52, 58, 62, 68.0])
_M = {74: (92, 91.5, 90, 87.5, 82, 74.5, 66, 55, 42, 31, 12), 60: (104, 103.6, 102.2, 99.5, 94.5, 87, 78.5, 67.5, 55, 44, 24), 42: (112.6, 112.2, 110.8, 107.8, 102.4, 94.4, 85.4, 73.6, 60, 48.5, 27), 28: (114.8, 114.4, 113, 110.2, 105, 97, 87.6, 75.4, 61.5, 49.5, 28),
      15: (112.6, 112.3, 111.6, 109.8, 106.2, 99.4, 90, 76.6, 61.5, 49, 28), 3: (106.5, 104, 99, 95.5, 94, 91.5, 86.2, 75.5, 61.5, 49, 28), -13: (104.5, 103, 100, 97, 94.8, 92.6, 88.8, 80.2, 66.0, 52.5, 28), -29: (105, 104, 101.6, 98.0, 93.2, 87.6, 80.6, 70.2, 57, 45, 24),
      -44: (108.4, 107.4, 104.8, 100.4, 93.6, 84.8, 74.6, 62, 49, 38, 18), -56: (107.6, 106.6, 104, 99.2, 91.4, 81.2, 69.6, 56, 42.5, 31, 10), -66: (105, 104, 101, 95.8, 88, 77.6, 65.4, 50.6, 35.5, 23, 2), -77: (101.4, 100.4, 97.2, 91.4, 82.6, 71, 57.6, 41.6, 25.5, 12, -9), -87: (101, 99.8, 96, 89.2, 79, 66, 51.6, 35, 18, 5, -18), -100: (96, 94.6, 90, 82, 70, 55, 39, 22, 5, -8, -30)}
_Y = np.array(sorted(_M)); _A = np.array([_M[k] for k in _Y], float); _S = RectBivariateSpline(_Y, np.concatenate([-_X[:0:-1], _X]), np.concatenate([_A[:, :0:-1], _A], 1), kx=3, ky=3, s=0)
_pa = 0.5; _gx, _gy = np.arange(-1.0, 70.01, _pa), np.arange(-104.0, 78.01, _pa); _bx = np.arange(-70.0, 70.01, _pa); _G = gaussian_filter(_S(_gy, _bx), 3.0); MASCARA = _G[:, 138:].copy(); _dy, _dx = np.gradient(_G, _pa); PEND = (1 / np.sqrt(1 + _dx ** 2 + _dy ** 2))[:, 138:].copy()
# el contorno de frente: la mitad del ancho a cada altura
_W = PchipInterpolator([-99.5, -98.6, -96.5, -93, -87, -77, -66, -56, -44, -30, -14, 0, 14, 28, 60, 90], [0, 5, 14, 21, 29.5, 40, 47.6, 51.8, 54.8, 58.4, 62.2, 63.6, 64.6, 65.5, 65.5, 60]); _wy = np.arange(-99.5, 90, 0.5); ANCHO = _W(_wy); APEND = 1 / np.sqrt(1 + np.minimum(np.abs(np.gradient(ANCHO, 0.5)), 3.0) ** 2)

@njit(fastmath=True)
def _lee(G, x, y):
    a, b = (y + 104.0) / 0.5, (x + 1.0) / 0.5; a = min(max(a, 0.0), G.shape[0] - 1.001); b = min(max(b, 0.0), G.shape[1] - 1.001); i, j = int(a), int(b); u, v = a - i, b - j; return (G[i, j] * (1 - v) + G[i, j + 1] * v) * (1 - u) + (G[i + 1, j] * (1 - v) + G[i + 1, j + 1] * v) * u
@njit(fastmath=True)
def _fila(G, y): a = min(max((y + 99.5) / 0.5, 0.0), G.shape[0] - 1.001); i = int(a); u = a - i; return G[i] * (1 - u) + G[i + 1] * u
@njit(fastmath=True)
def roto(x, y, a): c, s = math.cos(a), math.sin(a); return x * c + y * s, -x * s + y * c
@njit(fastmath=True)
def huevo_r(x, y, z, cx, cy, cz, rx, ry, rz, gx, gy, gz):
    """Un huevo girado: primero alrededor de x, después de y, después de z (radianes)."""
    x, y, z = x - cx, y - cy, z - cz; y, z = roto(y, z, gx); z, x = roto(z, x, gy); x, y = roto(x, y, gz); return huevo(x, y, z, 0.0, 0.0, 0.0, rx, ry, rz)
@njit(fastmath=True)
def almendra(x, y):
    """La abertura del ojo (de frente, en mm desde el medio del ojo, x hacia afuera): negativo adentro. Párpado de arriba curvo y un poco caído hacia afuera, el de abajo casi recto."""
    x, y = roto(x, y, 0.03); a = math.sqrt((x + 1.0) ** 2 + (y + 35.6) ** 2) - 38.7; b = math.sqrt((x - 0.6) ** 2 + (y - 27.6) ** 2) - 31.5; return max(a, b)
@njit(fastmath=True)
def oreja(ax, y, z):
    px, py, pz = ax - 63.0, y + 7.0, z + 3.0; pz, px = roto(pz, px, 0.36); py, pz = roto(py, pz, -0.13); u, v, w = pz, py, px                # el plano de la oreja: u adelante, v arriba, w hacia afuera (pegada adelante, despegada atrás)
    if u * u + v * v + w * w > 2500.0: return math.sqrt(u * u + v * v + w * w) - 40.0
    d = 9.0; P = ((11.0, 1.0, -1.0), (13.5, 8.0, 0.2), (12.5, 17.0, 1.2), (6.0, 24.6, 2.6), (-3.0, 27.0, 3.8), (-11.5, 24.4, 4.8), (-16.6, 16.5, 5.4), (-17.6, 6.0, 5.6), (-15.6, -4.0, 5.0), (-11.5, -12.5, 3.8), (-6.5, -20.0, 2.0)); R = (1.6, 2.1, 2.5, 2.7, 2.8, 2.9, 2.9, 2.8, 2.6, 2.6, 3.0)
    for i in range(10): d = une(d, hueso(u, v, w, P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2], R[i], R[i + 1]), 1.0)
    d = une(d, huevo(u, v, w, -0.5, -21.5, 0.5, 6.2, 7.0, 3.0), 5.0)                                   # lóbulo
    f = huevo(u, v, w, -2.5, 2.0, -0.6, 15.0, 23.5, 3.0); f = quita(f, huevo(u, v, w, 1.5, -3.0, 4.6, 7.2, 9.6, 5.4), 2.5); d = une(d, f, 2.5)              # el fondo y la concha
    d = une(d, hueso(u, v, w, -7.0, 17.0, 2.8, -10.2, 5.0, 3.6, 1.8, 2.2), 2.4); d = une(d, hueso(u, v, w, -10.2, 5.0, 3.6, -6.8, -8.5, 3.2, 2.2, 2.4), 2.4); d = une(d, huevo(u, v, w, 9.0, -4.5, 1.0, 2.8, 5.2, 3.0), 2.6)     # antehélix y trago
    return d
@njit(fastmath=True)
def craneo(x, y, z): return une(huevo(x, y, z, 0.0, 41.0, 2.0, 69.0, 66.0, 81.0), huevo(x, y, z, 0.0, 42.0, 40.0, 58.0, 57.0, 63.0), 26.0)
@njit(fastmath=True)
def cara(x, y, z):
    x = x + 0.7 * math.sin(y * 0.045 + 0.6) * suave(20.0, 90.0, z); ax = abs(x); d = craneo(x, y, z)
    # la máscara: lo ancho de frente, por abajo la línea de la quijada, por atrás la rama, y adelante lo que sale la cara
    v = cruza((ax - _fila(ANCHO, y)) * _fila(APEND, y), (-(y + 47.0) - (z - 16.0) * 0.74) * 0.80, 9.0) if y < 40 else (ax - _fila(ANCHO, y)); v = cruza(v, 4.0 - z, 14.0); v = cruza(v, y - 58.0, 20.0); m = (z - _lee(MASCARA, ax, y)) * _lee(PEND, ax, y); d = une(d, cruza(v, m, 9.0), 9.0)
    if z > 30.0:
        ex, ey, ez, r = OJO; al = almendra(ax - ex, y - ey); gl = math.sqrt((ax - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2)
        d = une(d, hueso(ax, y, z, 12.0, 13.6, 104.0, 30.0, 17.4, 100.0, 4.2, 4.6), 10.0); d = une(d, hueso(ax, y, z, 30.0, 17.4, 100.0, 46.0, 13.8, 84.6, 4.6, 4.2), 10.0)                         # el arco de las cejas
        d = quita(d, huevo_r(ax, y, z, 21.0, 4.5, 104.5, 9.5, 7.5, 9.0, 0.0, 0.0, 0.3), 8.0)          # el hueco junto a la nariz
        d = une(d, huevo_r(ax, y, z, 32.0, 9.0, 90.0, 16.0, 5.2, 8.0, 0.0, 0.25, -0.05), 5.0)         # la carne bajo la ceja
        s = gl - (r + 1.7); d = une(d, s, 3.4)                                                         # los párpados sobre el globo
        d = quita(d, hueso(ax, y, z, 18.0, 5.0, 99.5, 30.0, 8.6, 99.6, 0.7, 0.9), 2.2); d = quita(d, hueso(ax, y, z, 30.0, 8.6, 99.6, 44.0, 4.6, 92.0, 0.9, 0.7), 2.2)                              # el pliegue del párpado
        d = quita(d, max(al, 80.0 - z), 0.9); d = quita(d, bola(ax, y, z, 15.6, -0.9, 97.5, 2.2), 1.6)       # la abertura y el lagrimal
        # la nariz
        d = une(d, hueso(x, y, z, 0.0, 6.0, 103.8, 0.0, -13.0, 109.4, 6.6, 6.2), 9.0); d = une(d, hueso(x, y, z, 0.0, -13.0, 109.4, 0.0, -31.0, 117.6, 6.2, 6.8), 7.0)
        d = une(d, hueso(ax, y, z, 3.4, -4.0, 100.4, 6.2, -28.0, 105.6, 6.6, 7.6), 13.0)               # los costados
        d = une(d, bola(x, y, z, 0.0, -33.6, 119.2, 7.3), 4.0); d = une(d, huevo_r(ax, y, z, 9.6, -36.8, 108.4, 4.8, 5.6, 8.6, 0.30, 0.30, 0.0), 6.5)                                            # la punta y las alas
        d = une(d, hueso(x, y, z, 0.0, -38.4, 118.0, 0.0, -44.0, 108.6, 3.4, 3.8), 3.0); d = quita(d, huevo_r(ax, y, z, 5.9, -43.0, 111.4, 2.6, 3.2, 5.0, 0.35, 0.24, 0.0), 1.8)                     # la columna y los hoyos
        d = quita(d, hueso(ax, y, z, 17.0, -31.0, 108.4, 16.4, -41.5, 106.6, 0.8, 1.0), 4.5)          # el surco del ala
        # la boca
        d = une(d, hueso(ax, y, z, 5.2, -57.9, 105.3, 13.5, -59.6, 101.9, 2.9, 2.6), 3.2); d = une(d, hueso(ax, y, z, 13.5, -59.6, 101.9, 23.0, -62.1, 95.4, 2.6, 0.9), 3.0); d = une(d, bola(x, y, z, 0.0, -60.0, 105.6, 2.2), 3.0)
        d = une(d, hueso(ax, y, z, 0.0, -67.4, 103.0, 8.5, -67.0, 102.0, 4.7, 4.4), 3.0); d = une(d, hueso(ax, y, z, 8.5, -67.0, 102.0, 21.6, -63.2, 95.8, 4.4, 1.0), 3.0)
        d = quita(d, hueso(ax, y, z, 0.0, -62.4, 110.6, 11.5, -62.1, 107.8, 1.0, 1.0), 1.4); d = quita(d, hueso(ax, y, z, 11.5, -62.1, 107.8, 23.8, -62.6, 98.6, 1.0, 0.9), 1.4)                     # la línea de los labios
        d = quita(d, hueso(x, y, z, 0.0, -45.5, 113.6, 0.0, -53.6, 112.0, 1.4, 1.9), 2.6)              # el filtro
        d = quita(d, bola(ax, y, z, 26.0, -63.0, 98.4, 2.2), 5.0)                                      # las comisuras
        d = quita(d, hueso(ax, y, z, 0.0, -77.4, 107.6, 12.0, -76.4, 104.4, 3.4, 2.6), 6.0)            # bajo el labio
        d = quita(d, hueso(ax, y, z, 18.0, -41.0, 106.8, 28.5, -57.0, 98.6, 1.0, 1.2), 5.0)            # del ala a la boca
        d = quita(d, hueso(ax, y, z, 15.0, -5.0, 103.0, 25.0, -14.0, 101.0, 1.2, 1.2), 5.0)            # bajo el ojo
        d = max(d, -max(gl - (r + 0.5), al - 0.2))
    if ax > 45.0: d = une(d, oreja(ax, y, z), 3.0)
    return d
@njit(fastmath=True)
def cuello(x, y, z):
    ax = abs(x); d = hueso(x, y, z, 0.0, -30.0, 0.0, 0.0, -175.0, -14.0, 41.0, 45.0); d = une(d, hueso(ax, y, z, 46.0, -28.0, -10.0, 11.0, -158.0, 27.0, 7.5, 6.5), 13.0)              # el cuello y su cuerda de la oreja al esternón
    d = une(d, hueso(x, y, z, 0.0, -108.0, 36.0, 0.0, -152.0, 27.0, 11.5, 9.5), 10.0); d = une(d, hueso(ax, y, z, 22.0, -36.0, -36.0, 38.0, -185.0, -42.0, 23.0, 25.0), 20.0)                     # la tráquea y la nuca
    if y > -70.0: return d
    d = une(d, huevo(x, y, z, 0.0, -244.0, -14.0, 122.0, 76.0, 52.0), 24.0); d = une(d, hueso(ax, y, z, 30.0, -92.0, -36.0, 104.0, -152.0, -34.0, 20.0, 19.0), 22.0)                                                 # el pecho y el trapecio
    d = une(d, hueso(ax, y, z, 10.0, -173.0, 29.0, 98.0, -152.0, -16.0, 5.2, 6.4), 8.0); return quita(d, bola(x, y, z, 0.0, -165.0, 41.0, 9.0), 10.0)                                                                  # las clavículas y el hoyo del cuello
@njit(fastmath=True)
def cabeza(x, y, z): return une(cara(x, y, z), cuello(x, y, z), 11.0)
def globos(n=22):
    """Los ojos: un casquete con anillos hechos a la medida de la pupila y el iris. Da V, N, T y el radio desde el medio de la pupila (mm)."""
    R = [0, 1.0, 1.7, 2.1, 3.2, 4.4, 5.3, 5.9, 6.4, 8.2, 10.0, 11.4, 12.15]; V, T, rr = [], [], []; ex, ey, ez, r = OJO
    for r_ in R:
        for i in range(n if r_ else 1): a = 2 * math.pi * i / n; V.append((r_ * math.cos(a), r_ * math.sin(a), math.sqrt(max(0, r * r - r_ * r_)) + (0.7 * max(0, 1 - (r_ / 5.9) ** 2)))); rr.append(r_)
    k = lambda j, i: 0 if j == 0 else 1 + (j - 1) * n + i % n
    for j in range(1, len(R)):
        for i in range(n):
            if j == 1: T.append((0, k(1, i), k(1, i + 1)))
            else: T += [(k(j - 1, i), k(j, i), k(j, i + 1)), (k(j - 1, i), k(j, i + 1), k(j - 1, i + 1))]
    V, T, rr = np.array(V), np.array(T, np.int32), np.array(rr); return V, T, rr
