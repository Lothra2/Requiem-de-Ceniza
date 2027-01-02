"""La cara de la gente que habla y vende (1 ene 2027), para verla de cerca: cuando te hablan o te venden, su cara llena un tercio de la pantalla y cada punto del dibujo son unos 3 mm.

La cabeza se esculpe en milímetros, como las de los héroes (heroina_cazadora_cara.py, heroe_monje_cara.py, de donde salen las dos máscaras de hueso: la de hombre y la de mujer), pero con rasgos: cuánto mide cada tercio de la cara, el
pómulo, la quijada, el puente de la nariz, el párpado que pesa, cada arruga con su surco de verdad. Encima van los ojos, los dientes, las cejas y el pelo, mechón por mechón y cada uno con su raíz en la piel (gente_pelo.py).

    RS.cara(p, PIEL, sexo=0, yn=-49, yb=-71, yc=-119, pomulo=2, nariz=dict(giba=2, aleta=18), arruga=.8, iris=..., ceja=dict(col=...))

El sentido es el de gente_cara.marco, en milímetros: x a su izquierda, y arriba, z adelante, el origen a la altura de los ojos y en el medio de las orejas. Los huesos (`quijada`, `parpado_l`, `parpado_r`) quedan donde estaban.
`yn`: el pie de la nariz. `yb`: la línea de la boca (si se mueve, va también su `largo` en charla_gente.ts: -yb / 61,5). `yc`: la punta del mentón."""
import math, numpy as np
from numba import njit, prange
from scipy.interpolate import RectBivariateSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates
import comun_cuerpos as C, gente as G, al2_cara as A2
from comun_cuerpos import cu, u_, qnor, sm, mez, rn, cel, hondo
from forja import une, quita, cruza, bola, huevo, hueso, suave
from heroe_monje_cara import oreja, huevo_r
from gente_cara import marco
c3 = n3 = lambda *a: np.array(a, float)
OJO = (32.5, -4.0, 65.2); QUIJ = n3(0, -14.0, -4.0)
# ---------------------------------------------------------------- las dos máscaras: cuánto sale la cara en cada lugar visto de frente, sin nariz, ni labios, ni ojos
_XH = n3(0, 8, 15, 22, 30, 38, 45, 52, 58, 64, 70); _XM = n3(0, 8, 15, 22, 30, 38, 45, 52, 58, 62, 68)
_H = {88: (84, 83.5, 82, 79, 74, 67, 58.5, 48, 36, 21, 2), 74: (96, 95.6, 94.2, 91.8, 87, 80, 71.5, 61, 49, 34, 14), 58: (106.6, 106.2, 104.9, 102.6, 98.2, 91.5, 83, 72.5, 60.5, 46, 26), 40: (114.0, 113.6, 112.4, 110.2, 106.0, 99.4, 90.6, 79.6, 66.6, 52, 32), 26: (116.4, 116.0, 115.0, 113.0, 109.2, 102.6, 93.4, 81.6, 68, 53, 32),
      14: (116.6, 116.4, 115.8, 114.4, 111.4, 105.8, 97.2, 85.0, 70.4, 54.5, 32), 3: (110, 107, 101, 96.5, 94.5, 93, 89.0, 81.0, 68.0, 53, 31), -12: (108, 106.5, 103, 99.5, 97.4, 96.2, 93.4, 86.2, 73.6, 57.4, 32), -26: (109.5, 108.5, 106, 102, 97.6, 93.0, 87.0, 78.6, 67.2, 52.6, 30),
      -40: (113.0, 112.0, 109.6, 105.2, 98.0, 89.2, 79.4, 68.4, 56.6, 44, 25), -52: (115.6, 114.6, 111.6, 106.2, 97.6, 87, 75.4, 63, 50.8, 38.6, 20), -64: (115.0, 114, 110.8, 104.8, 95.6, 84.2, 71.8, 59, 46.4, 34, 15), -76: (110.8, 109.8, 106.8, 100.8, 91.4, 79.6, 66.8, 53.6, 40.4, 27.4, 8),
      -88: (106.4, 105.6, 103, 97.4, 87.8, 75.6, 62.4, 48.6, 35, 21.6, 2), -100: (107.4, 106.6, 103.6, 97, 86, 72.2, 58, 43.6, 29.4, 15.4, -4), -110: (105.4, 104.4, 100.8, 92.4, 79.4, 64.6, 49.2, 34, 19, 4.4, -16), -120: (97, 95.5, 90.5, 80.5, 66, 50, 34, 18, 2, -13, -32)}
_M = {74: (90, 89.5, 88, 85.5, 80.5, 73.5, 65.5, 55, 42, 31, 12), 60: (102, 101.6, 100.4, 97.8, 93, 86, 77.8, 67, 54.6, 43.6, 24), 42: (111.0, 110.7, 109.4, 106.4, 101, 93.4, 84.6, 72.8, 59.2, 47.8, 27), 28: (112.6, 112.4, 111.4, 108.8, 103.8, 96.4, 87, 74.6, 60.8, 49, 28),
      15: (109.8, 109.6, 108.8, 107.2, 103.8, 97.8, 89.2, 76.2, 61.2, 49, 28), 3: (104.8, 102.4, 98, 94.8, 93.6, 92, 87.6, 77.6, 63.2, 50.4, 28.5), -13: (103.6, 102.2, 99.6, 97.6, 96.8, 96.4, 94.2, 86.4, 71.2, 55.8, 30), -29: (104.8, 103.8, 101.4, 98, 93.6, 88, 80.6, 69.8, 56.6, 44.8, 24),
      -44: (108, 107, 104.2, 99.2, 91.2, 80.8, 69.6, 57.8, 46.2, 36, 17), -56: (108.2, 107.2, 104.2, 98.2, 88.8, 77.2, 65.2, 52.2, 39.4, 28.4, 9), -66: (106.6, 105.6, 102.2, 95.8, 86.4, 74.8, 61.6, 47, 33, 21.4, 2), -77: (105.2, 104, 100, 92.6, 81.4, 67.8, 52.8, 36, 20.4, 7.6, -12),
      -87: (106.4, 105, 99.8, 89.6, 75.4, 59.4, 43, 25.6, 9, -4, -26), -100: (100.6, 98.8, 92.2, 80.8, 65.4, 48, 30.6, 13, -4, -17, -39)}
def _tabla(D, X, kx, oy, ojo, k):
    """La tabla en las medidas de acá: los ojos en su sitio, y lo que sale más que el ojo, a `k`."""
    Y = np.array(sorted(D)); A = np.array([D[i] for i in Y], float) * kx; A = A - ojo * kx + 79.0; A = np.where(A > 79.0, 79.0 + (A - 79.0) * k, A); X = X * kx; return RectBivariateSpline(Y * kx + oy, np.concatenate([-X[:0:-1], X]), np.concatenate([A[:, :0:-1], A], 1), kx=3, ky=3, s=0)
_TH, _TM = _tabla(_H, _XH, .973, -4.0, 95.0, .80), _tabla(_M, _XM, 1.07, -4.0, 97.2, .96)
_LH, _LM = n3(-122.0, -107.0, -92.5, -74.0, -52.0, -4.0, 12.0, 66.0), n3(-111.5, -99.7, -88.5, -70.5, -49.4, -4.0, 12.0, 66.0)              # los mojones de cada una: punta del mentón, mentón, bajo el labio, boca, pie de la nariz, ojos, ceja y frente
_WH = PchipInterpolator(n3(-122.1, -121.1, -118.8, -114.4, -108.1, -100.3, -91.6, -81.8, -72.1, -60.4, -46.8, -31.2, -17.6, -4, 11.6, 31, 54.4, 90), n3(0, 5.8, 15.6, 25.3, 33.6, 41.4, 48.6, 54.9, 58.4, 60.5, 62.7, 65, 66.4, 66.6, 67.7, 68.7, 67, 58))
_WM = PchipInterpolator(n3(-111.5, -110.4, -107.8, -103.5, -97.1, -86.4, -74.6, -63.9, -51.1, -36.1, -19, -4, 11, 26, 60, 92), n3(0, 4.7, 12.4, 18.8, 27.2, 38.3, 47.3, 53, 58.4, 64, 67.5, 68, 68, 67.8, 67.6, 63))
PASO = .5; GY, GX = np.arange(-130.0, 70.01, PASO), np.arange(-76.0, 76.01, PASO)
RASGOS = dict(sexo=0.0, yn=None, yb=None, yc=None, ancho=1.0, quijada=1.0, menton=1.0, menton_sale=0.0, hoyuelo=0.0, pomulo=0.0, hueco=0.0, cachete=0.0, papada=0.0, frente=2.0, ceno=0.0, ceno_baja=0.0, hundido=0.0, craneo=1.0, craneo_alto=.93, surco=.5, bolsa=.3, arruga=0.0, rugoso=.25, filtro=1.0, gonion=None,
              oreja=1.0, orejas_fuera=0.0, asim=(.8, .6), cuello=1.0, tendones=0.0, nuez=0.0, trazos=(), lunares=())
OJOS = dict(alto=4.8, bajo=5.2, dentro=-15.6, fuera=15.4, baja=-2.6, sube=.4, pico=-1.0, globo=13.9, pliegue=1.0, pega=4.2, carga=0.0)                                       # `carga`: cuánto le cae la carne de la ceja sobre el párpado (mm)
NARIZ = dict(sale=21.0, puente=0.0, giba=0.0, grueso=1.0, punta=7.4, aleta=16.8, cae=0.0, torcida=.8, fosa=1.0)
BOCA = dict(medio=24.5, arriba=.85, abajo=.85, baja=0.0)                                                 # `baja`: cuánto caen las comisuras (mm)
def _linea(X, Y, P):
    """A cuánto queda cada lugar de una línea quebrada, y por dónde va de ella (0 a 1)."""
    P = np.asarray(P, float); d = np.full(X.shape, 1e9); t = np.zeros(X.shape); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    for i in range(len(P) - 1): a, b = P[i], P[i + 1]; w = b - a; u = np.clip(((X - a[0]) * w[0] + (Y - a[1]) * w[1]) / max(w @ w, 1e-9), 0, 1); e = np.hypot(X - a[0] - w[0] * u, Y - a[1] - w[1] * u); k = e < d; d = np.where(k, e, d); t = np.where(k, (L[i] + u * (L[i + 1] - L[i])) / max(L[-1], 1e-9), t)
    return d, t
def arrugas(q):
    """Las rayas de su edad: (línea de un lado, ancho, hondo, cuánto se ve, de qué lado: 0 los dos)."""
    a, yn, yb, bo, al = q['arruga'], q['yn'], q['yb'], q['boca']['medio'], q['nariz']['aleta']; O = []; r = np.random.default_rng(int(1000 * abs(yn) + 10 * abs(yb)))
    if a > .05:
        for i, (y0, w) in enumerate(((22.5, 27), (31, 34), (40, 36), (49, 28))[: 2 + int(a * 2.2)]): x = np.linspace(-w, w * .92, 9) + r.normal(0, 1); O.append((np.stack([x, y0 + 1.5 * np.sin(x * .07 + i * 2.1) + .045 * np.abs(x) + r.normal(0, .5, 9)], 1), 1.5, .95 * a, .62 * a, 9))
        O += [([(4.6, 7.0), (5.2, 13.5), (4.2, 22.0 + 4 * a)], 1.4, 1.25 * a, .75 * a, 1), ([(4.9, 8.0), (5.0, 14.0), (4.4, 20.0)], 1.4, 1.0 * a, .6 * a, -1), ([(10.5, 15.0), (10.0, 23.0)], 1.3, .6 * a, .35 * a, 1)]
        O += [([(50.0, -1.0), (57, 3.5), (63.0, 9.0)], 1.3, .85 * a, .62 * a, 0), ([(50.5, -5.0), (58, -5.0), (65, -3.0)], 1.3, .85 * a, .62 * a, 0), ([(49.5, -9.0), (56, -13.5), (61, -20)], 1.3, .75 * a, .55 * a, 0), ([(23, -22.5), (34, -27.0), (46.5, -23.0)], 1.5, .8 * a, .50 * a, 0)]
        O += [([(bo + 3.5, yb - 4), (bo + 6, yb - 14), (bo + 4.5, yb - 27)], 1.9, 1.3 * a, .6 * a, 0)]
    if a > .6: O += [([(x, yb + 9), (x * 1.06, yb + 15.5)], 1.0, .55 * a, .45 * (a - .4), s) for s, x in ((1, 3.5), (1, 10), (1, 16.5), (-1, 7), (-1, 13.5))]
    if a > .85: O += [([(45, -27), (51, -44), (48, -64), (40, -80)], 1.8, 1.2 * (a - .5), .55 * (a - .4), 0), ([(53, -24), (57, -42), (53, -60)], 1.6, 1.0 * (a - .5), .4 * (a - .4), 0), ([(20, -12.5), (30, -15.5), (41, -14)], 1.1, .6 * a, .4 * a, 0)]
    if q['surco']: s = q['surco']; O.append(([(al + 1.5, yn + 14), (al + 8, yn + 3), (bo + 7.5, yb + 9), (bo + 9.5, yb - 3)], 2.5, 2.4 * s, .30 + .35 * s, 0))
    if q['bolsa']: b = q['bolsa']; O.append(([(17.5, -12.5), (27, -19.5), (38, -19.5), (47, -14)], 1.7, 1.5 * b, .30 + .35 * b, 0))
    return O + list(q['trazos'])
def mascara(q):
    """El relieve de la cara (z en cada lugar visto de frente) con sus rasgos y sus arrugas, cuánto mide la cara de ancho en cada altura, y las rayas para pintarlas."""
    Y, X = np.meshgrid(GY, GX, indexing='ij'); ax = np.abs(X); sx = q['sexo']; L0 = mez(_LH, _LM, np.float64(sx)); yn, yb, yc = q['yn'], q['yb'], q['yc']; ys, ym = yb + (yc - yb) * .42, yb + (yc - yb) * .70; L = n3(yc, ym, ys, yb, yn, -4, 12, 66); q['ym'], q['ys'] = ym, ys
    Yq = Y - np.tanh(X / 18) * (q['asim'][0] * np.exp(-((Y - 12) / 13) ** 2) + q['asim'][1] * np.exp(-((Y - yb) / 15) ** 2)); en = lambda y, M: np.where(y < L[0], M[0] + (y - L[0]), np.interp(y, L, M)); an = lambda y: q['ancho'] * np.interp(y, [yc + 6, yb - 8, -28, 0], [q['menton'], q['quijada'], 1.0, 1.0])
    F = 0
    for w, T, M in ((1 - sx, _TH, _LH), (sx, _TM, _LM)):
        if w > 1e-3: F = F + w * T.ev(en(Yq, M), np.clip(X / an(Y), -74, 74))
    g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((Y - cy) / ry) ** 2); F = np.where((Y > 4) & (F > 79), 79 + (F - 79) * (1 - .22 * sm(0, 12, Y)), F); ca, cr = q['craneo_alto'], q['craneo']; zc = 31.0 + (49 + q['frente']) * np.sqrt(np.maximum(0, 1 - (X / (60 * cr)) ** 2 - ((Y - 43 * ca) / (51 * ca)) ** 2)); t_ = sm(15, 43, Y); F = F * (1 - t_) + zc * t_
    yce = np.interp(ax, [0, 10, 26, 42, 54], [9, 10, 14, 14.5, 8]) - q['ceno_baja'] * np.interp(ax, [0, 14, 40], [1, 1, .3]); F = F + q['ceno'] * np.interp(ax, [0, 6, 14, 34, 50, 62], [.45, .7, 1, 1, .8, 0]) * np.exp(-((Y - yce) / 6.2) ** 2)
    F = F + q['pomulo'] * np.exp(-((ax - 43) / 13) ** 2 - ((Y + 20 + .30 * (43 - ax)) / 8) ** 2) - q['hueco'] * g(45, (yn + yb) / 2 - 2, 11, 15) + q['cachete'] * g(35, yb + 13, 15, 16) + q['papada'] * g(39, yb - 19, 10, 9) + q['menton_sale'] * g(0, ym, 13, 9) - q['hoyuelo'] * np.exp(-(X / 2.2) ** 2 - ((Y - ym) / 7) ** 2) - 1.2 * g(0, ys, 15, 4.5) - q['hundido'] * g(33, 2, 16, 8.5)
    F = gaussian_filter(F, 2.3 / PASO); dy, dx = np.gradient(F, PASO); PE = 1 / np.sqrt(1 + dx ** 2 + dy ** 2); ray = arrugas(q)
    for P, w, h, _, l in ray:
        P = np.asarray(P, float); x = X if l == 9 else ax if l == 0 else X * l; d, t = _linea(x, Y, P); m = h * np.clip(4 * t * (1 - t) + .25, 0, 1) * (1 if l in (0, 9) else X * l > -2); F = F + m * (.38 * np.exp(-((d - 2.1 * w) / (1.1 * w)) ** 2) - np.exp(-(d / w) ** 2))
    for x, y, r, h in q['lunares']: F = F + h * np.exp(-(((X - x) ** 2 + (Y - y) ** 2) / r ** 2) ** 1.4)
    if q['rugoso']: F = F + q['rugoso'] * (1.1 * rn(np.stack([X.ravel(), Y.ravel(), 0 * X.ravel()], 1), .085, 77, 2) + .7 * rn(np.stack([X.ravel(), Y.ravel(), 0 * X.ravel()], 1), .21, 78, 2)).reshape(X.shape)
    AN = np.maximum(0, sum(w * W(np.clip(en(GY, M), M[0] - .5, 90)) for w, W, M in ((1 - sx, _WH, _LH), (sx, _WM, _LM)))) * an(GY); AN[GY < yc] = 0; AP = 1 / np.sqrt(1 + np.minimum(np.abs(np.gradient(AN, PASO)), 3.0) ** 2); return F, PE, AN, AP, ray
@njit(fastmath=True, cache=True)
def _lee(A, x, y):
    a, b = (y + 130.0) / .5, (x + 76.0) / .5; a = min(max(a, 0.0), A.shape[0] - 1.001); b = min(max(b, 0.0), A.shape[1] - 1.001); i, j = int(a), int(b); u, v = a - i, b - j; return (A[i, j] * (1 - v) + A[i, j + 1] * v) * (1 - u) + (A[i + 1, j] * (1 - v) + A[i + 1, j + 1] * v) * u
@njit(fastmath=True, cache=True)
def _fila(A, y): a = min(max((y + 130.0) / .5, 0.0), A.shape[0] - 1.001); i = int(a); u = a - i; return A[i] * (1 - u) + A[i + 1] * u
@njit(fastmath=True, cache=True)
def _cabeza(x, y, z, MA, PE, AN, AP, Q):
    ax = abs(x); s = 1.0 if x >= 0 else -1.0; ca, cr = Q[1], Q[0]
    d = une(huevo(x, y, z, 0.0, 30 * ca, -14.0, 73.5 * cr, 87.5 * ca, 95.5), huevo(x, y, z, 0.0, 43 * ca, 30.0, 60 * cr, 51 * ca, 49 + Q[2]), 45.0); d = une(d, huevo(x, y, z, 0.0, 14.0, -66.0, 55 * cr, 54.5, 38.5), 40.0); d = quita(d, huevo(ax, y, z, 87.5, 30.0, 32.0, 13.5, 28.0, 32.0), 36.0)
    v = (ax - _fila(AN, y)) * _fila(AP, y); v = cruza(v, (-(y - Q[3]) - (z - Q[4]) * Q[5]) * Q[6], 9.0) if y < 20 else v; v = cruza(v, -2.0 - z, 20.0); v = cruza(v, y - 52.0, 20.0); d = une(d, cruza(v, (z - _lee(MA, x, y)) * _lee(PE, x, y), 8.5), 9.0)
    wa = _fila(AN, -20.0) / 66.0; d = une(d, hueso(ax, y, z, 57.0 * wa, -22.0, -17.0, 47.0 * wa, Q[3] + 12.0, -6.0, 12.5, 10.0), 20.0)     # lo que rellena detrás de la quijada
    if z > 26.0:
        ex, ey, ez = 32.5, -4.0, 65.2; r = Q[7]; yo = y - s * Q[53]; gl = math.sqrt((ax - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2); au = math.sqrt((ax - ex - Q[8]) ** 2 + (yo - ey - Q[9]) ** 2) - Q[10]; ab = math.sqrt((ax - ex - Q[11]) ** 2 + (yo - ey - Q[12]) ** 2) - Q[13]; al = max(au, ab)
        d = quita(d, huevo_r(ax, y, z, 20.8, .8, 87.5, 9.0, 8.0, 9.4, 0.0, 0.0, .3), 7.0)                # el hueco junto a la nariz
        if Q[23] > 0: d = quita(d, huevo_r(ax, y, z, 34.5, -1.0, 91.0, 17.5, 9.0, 8.0 + Q[23], 0.0, .25, 0.0), 6.0)
        d = une(d, huevo_r(ax, y, z, 37.0, Q[19], Q[20], 17.0, Q[21], 7.6, 0.0, .27, .04), 5.0)           # la carne que cae de la ceja
        d = une(d, gl - (r + 1.7), 3.2); wz = suave(r + 8.0, r + 3.5, gl) * suave(20.0, 14.0, abs(ax - ex))  # los párpados, su pliegue y el de abajo
        d += Q[16] * 1.3 * math.exp(-((au - Q[17]) / 1.15) ** 2) * wz * (1.0 if y > ey - 2 else 0.0); d += .55 * math.exp(-((ab - 4.6) / 1.5) ** 2) * wz * (1.0 if y < ey - 1 else 0.0)
        d = quita(d, max(al, 58.0 - z), .9); d = quita(d, bola(ax, yo, z, 32.5 + Q[14] + .7, -4.0 + Q[15] - .2, 77.5, 2.2), 1.5)  # la abertura y el lagrimal
        xn = x - Q[36] * math.exp(-((y + 20.0) / 15.0) ** 2) * suave(78.0, 96.0, z); an = abs(xn); yt, zt, rt, ala, yn, zn = Q[30], Q[31], Q[32], Q[33], Q[34], Q[35]; fo = Q[37]
        d = une(d, hueso(xn, y, z, 0.0, Q[24], Q[25] - Q[26], 0.0, Q[27], Q[28] - Q[29], Q[26], Q[29]), 7.5); d = une(d, hueso(xn, y, z, 0.0, Q[27], Q[28] - Q[29], 0.0, yt + 3.0, zt - rt - 2.2, Q[29], rt * .80), 6.5)
        d = une(d, hueso(an, y, z, 3.0 * Q[38], -5.0, Q[25] - 9.5, .34 * ala, yn + 13.0, zt - 16.5, 5.2 * Q[38], 6.6 * Q[38]), 11.0)
        d = une(d, bola(xn, y, z, 0.0, yt, zt - rt, rt), 5.0); d = une(d, huevo_r(an, y, z, .62 * ala, yn + 7.6, zt - 17.0, .40 * ala, 6.6, 9.8, .28, .30, 0.0), 5.0); d = une(d, huevo_r(an, y, z, .36 * ala, yn + 6.2, zt - 9.5, 5.2, 4.6, 6.2, .2, .3, 0.0), 5.0)
        d = une(d, hueso(xn, y, z, 0.0, yt - .52 * rt, zt - rt * .95, 0.0, yn + 1.2, zn + 1.0, 3.3, 3.8), 4.0); d = quita(d, huevo_r(an, y, z, .47 * ala, yn + 2.4, zt - 13.0, 3.2 * fo, 2.8 * fo, 5.6 * fo, .20, .32, 0.0), 1.5)
        d = quita(d, hueso(an, y, z, ala + 2.2, yn + 15.0, Q[39] + 1.6, ala + 2.0, yn + 2.0, Q[39] + 2.4, .9, 1.2), 4.2)                                                                            # el surco del ala
        # la boca: los dos labios, el arco, el tajo (que entra hacia abajo) y el filtro
        ym = y - Q[52] * x / 25.0; yb, bo, co, lu, ll = Q[40], Q[41], Q[42], Q[43], Q[44]
        d = une(d, hueso(ax, ym, z, 4.6, yb + 6.0 * lu, Q[46] - .6, .55 * bo, yb + 4.1 * lu + .3 * co, Q[47] - .5, 3.9 * lu, 3.4 * lu), 2.8); d = une(d, hueso(ax, ym, z, .55 * bo, yb + 4.1 * lu + .3 * co, Q[47] - .5, bo, yb + .5 + co, Q[48] - .5, 3.4 * lu, 1.0), 3.0); d = une(d, bola(ax, ym, z, 0.0, yb + 3.5 * lu, Q[45] - .1, 3.0 * lu), 3.0)
        d = une(d, hueso(ax, ym, z, 0.0, yb - 6.9 * ll, Q[49] - 1.0, .38 * bo, yb - 6.1 * ll + .2 * co, Q[50] - .9, 6.3 * ll, 5.9 * ll), 2.8); d = une(d, hueso(ax, ym, z, .38 * bo, yb - 6.1 * ll + .2 * co, Q[50] - .9, .94 * bo, yb - .9 + co, Q[51] - .5, 5.9 * ll, 1.1), 3.0)
        u = min(1.0, ax / bo); zf = _lee(MA, x, yb) + 3.4 * (1 - u * u); yl = yb + co * u * u - .30 * max(zf - z, 0.0) + .5 * math.sin(u * 5.6); d = quita(d, max(abs(ym - yl) - Q[54] * (1 - .55 * u * u), max(ax - bo, zf - 11.0 * (1 - .6 * u * u) - z)), .8); d = quita(d, bola(ax, ym, z, bo + 2.0, yb + co - .4, Q[48] + 3.0, 2.0), 4.0)
        d = une(d, hueso(ax, y, z, 3.3, yn - 1.5, zn + .8, 4.3, yb + 9.0 * lu + 1, Q[46] + .9, 1.6 * Q[55], 1.7 * Q[55]), 5.0); d = quita(d, hueso(x, y, z, 0.0, yn - 2.0, zn + 3.9, 0.0, yb + 9.0 * lu + 1, Q[45] + 3.9, 1.3, 1.9), 3.0)
        d = max(d, -max(gl - (r + .45), al - .2))
    if ax > 48.0: so = Q[56]; d = une(d, so * oreja((ax - Q[57]) / so + 68.5, (y - Q[58]) / so - 16.5, (z - Q[59]) / so - 2.0), 3.6)
    return d
@njit(parallel=True, fastmath=True, cache=True)
def _en(P, MA, PE, AN, AP, Q):
    O = np.empty(len(P))
    for i in prange(len(P)): x, y, z = P[i, 0], P[i, 1], P[i, 2]; l = math.sqrt(x * x + (y - 5) ** 2 + (z + 5) ** 2) - 178.0; O[i] = l + 20.0 if l > 0 else _cabeza(x, y, z, MA, PE, AN, AP, Q)
    return O
def _circulo(a, b, c_):
    """El arco que pasa por tres lugares: su medio y su radio."""
    (x1, y1), (x2, y2), (x3, y3) = a, b, c_; D = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)); A, B, E = x1 * x1 + y1 * y1, x2 * x2 + y2 * y2, x3 * x3 + y3 * y3; ux, uy = (A * (y2 - y3) + B * (y3 - y1) + E * (y1 - y2)) / D, (A * (x3 - x2) + B * (x1 - x3) + E * (x2 - x1)) / D; return ux, uy, math.hypot(x1 - ux, y1 - uy)
def completa(q):
    """Los rasgos de uno, enteros: lo que no se dijo sale de si es hombre o mujer."""
    q = {**RASGOS, **q}; s = q['sexo']; q['yn'] = q['yn'] or -49 + 2.5 * s; q['yb'] = q['yb'] or -71 + 3.5 * s; q['yc'] = q['yc'] or -119 + 8.5 * s; q['ojos'] = {**OJOS, **q.get('ojos', {})}; q['nariz'] = {**NARIZ, **(dict(sale=18.0, punta=6.3, aleta=14.8, grueso=.82) if s > .5 else {}), **q.get('nariz', {})}; q['boca'] = {**BOCA, **(dict(medio=23.0, arriba=1.0, abajo=1.0) if s > .5 else {}), **q.get('boca', {})}; return q
def arma(q):
    """La cabeza lista para preguntarle: la función en milímetros y sus tablas."""
    MA, PE, AN, AP, ray = mascara(q); q['F'] = MA; Z = lambda x, y: float(_lee(MA, float(x), float(y))); o, n, b, s = q['ojos'], q['nariz'], q['boca'], q['sexo']; Q = np.zeros(64); Q[:3] = q['craneo'], q['craneo_alto'], q['frente']; yg = q['gonion'] or -80 + 22 * s; sl = (abs(q['yc']) + 2 - abs(yg)) / 70.0; Q[3:7] = yg, 2 - 8 * s, sl, 1 / math.sqrt(1 + sl * sl); Q[7] = o['globo']
    a, c_ = (o['dentro'], o['baja']), (o['fuera'], o['sube']); Q[8:11] = _circulo(a, (o['pico'], o['alto']), c_); Q[11:14] = _circulo(a, (1.5, -o['bajo']), c_); Q[14:16] = a; Q[16], Q[17] = o['pliegue'], o['pega']; ca = o['carga']; Q[19:22] = 11.0 - .9 * ca + .6 * s, Z(37, 11) - 7.2 + .10 * ca, 4.0 + .35 * ca; Q[23] = q['hundido']; yn, yb = q['yn'], q['yb']; zn = Z(0, yn)
    zt = zn + n['sale']; yt = yn + 8.2 - .9 * n['cae']; zr = Z(0, 2) + 2.6 + n['puente'] * .6 - .8 * s; ym = .5 * yt - 1; g = n['grueso']; Q[24:30] = 4.5, zr, 6.6 * g, ym, zr + (zt - zr) * .50 + n['giba'] + n['puente'] * .4, 6.7 * g; Q[30:40] = yt, zt, n['punta'], n['aleta'], yn, zn, n['torcida'], n['fosa'], g, Z(n['aleta'] + 2, yn + 6)
    bo, co, lu, ll = b['medio'], -b['baja'], b['arriba'], b['abajo']; Q[40:45] = yb, bo, co, lu, ll; Q[45:52] = Z(0, yb + 4), Z(4.6, yb + 5), Z(.55 * bo, yb + 4), Z(bo, yb), Z(0, yb - 7 * ll), Z(.38 * bo, yb - 6 * ll), Z(.94 * bo, yb - 1); Q[52], Q[53] = q['asim'][1], .35 * q['asim'][0]; Q[54] = .62; Q[55] = q['filtro']; so = .92 * q['oreja']; Q[56:60] = so, 69.5 * q['ancho'] ** .5 + q['orejas_fuera'], -39 + 32 * so, -11.0; q['Z'], q['Q'] = Z, Q
    q['en'] = lambda P: _en(np.asarray(P, float), MA, PE, AN, AP, Q); q['rayas'] = ray; return q
# ---------------------------------------------------------------- la malla, lo que mueve la quijada y los párpados
def esculpe(p, q, paso=.0017, baja=1.462):
    """La piel de la cabeza y el cuello. Da V, N, T y los puntos en milímetros de la cabeza."""
    from skimage.measure import marching_cubes
    from scipy.ndimage import zoom
    c = p.masa(); h, R, k, loc = marco(c, p.kc); e = c.e; g = q['cuello']; H = lambda a, s=1: h(np.asarray(a, float), s)
    c.cap(H((0, -.047, -.030)), c.w('neck_01', (0, 1.560, -.020)), .0480 * k * g, .0525 * e * g, k=.04); c.cap(c.w('neck_01', (0, 1.570, -.018)), c.w('spine_03', (0, 1.450, -.030)), .0515 * e * g, .0690 * e * g ** .5, k=.05)
    for s in (1, -1): c.tubo([c.w('spine_03', (.066, 1.462, -.066), s), c.w('neck_01', (.034, 1.560, -.045), s), H((.030, -.040, -.062), s)], n3(.0130, .0120, .0150) * e, k=.04); t = q['tendones'] + .15; c.tubo([c.w('spine_03', (.014, 1.470, .034), s), c.w('neck_01', (.029, 1.545, .024), s), H((.052, -.046, -.014), s)], n3(.0070, .0092, .0110) * e * t ** .4, k=.028)
    if q['nuez']: c.huevo(c.w('neck_01', (0, 1.556, .032)), n3(.0110, .0150, .0115) * e * q['nuez'] ** .5, c.giro_w('neck_01'), k=.014)
    if q.get('mas'): q['mas'](c, h)
    A = c.tabla(); un = lambda a, b, j: np.minimum(a, b) - (np.maximum(j - np.abs(a - b), 0) / j) ** 3 * j / 6; ma = lambda P: (P - h((0, 0, 0))) @ R / k * 1000
    def campo(P): P = np.asarray(P, float).reshape(-1, 3); return un(q['en'](ma(P)) * k / 1000, C._puntos(P, 0.0, *A)[0], .018)
    o = h((0, 0, 0)); a = np.array([-.135 * e, p.w('spine_03', (0, baja - .02, 0))[1], o[2] - .145 * k]); b = np.array([.135 * e, o[1] + .125 * k, o[2] + .150 * k]); g_ = paso * 4; n = np.ceil((b - a) / g_).astype(int) + 1; X = np.stack(np.meshgrid(*[a[i] + g_ * np.arange(n[i]) for i in range(3)], indexing='ij'), -1).reshape(-1, 3); S = campo(X).reshape(n)
    m = (n - 1) * 4 + 1; F = zoom(S, (m / n), order=1, grid_mode=False, mode='nearest'); i = np.nonzero((np.abs(F) < g_ * 3.0).ravel())[0]; X = np.stack(np.unravel_index(i, m), 1) * paso + a; F = F.ravel().copy()
    for j in range(0, len(i), 1500000): F[i[j:j + 1500000]] = campo(X[j:j + 1500000])
    V, T, _, _ = marching_cubes(F.reshape(m), 0.0); V = V.astype(float) * paso + a; T = T[:, ::-1].astype(np.int32); E = np.eye(3) * paso * .55; nor = lambda P: u_(np.stack([campo(P + E[j]) - campo(P - E[j]) for j in range(3)], 1))
    for _ in range(2): N = nor(V); V = V - N * np.clip(campo(V), -paso, paso)[:, None] * .85
    N = nor(V); t = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1] if ((t * N[T[:, 0]]).sum(1) < 0).mean() > .5 else T; V, T, N = C.recorta(V, T, V[:, 1] - p.w('spine_03', (0, baja, 0))[1], N); q['campo'], q['h'], q['R'], q['k'], q['ma'] = campo, h, R, k, ma; return V, u_(N), T, ma(V)
def boca_en(q, ax, z): b = q['boca']; u = np.minimum(1, ax / b['medio']); zf = map_coordinates(q['F'], [np.full(len(ax), (q['yb'] + 130) / PASO), (ax + 76) / PASO], order=1, mode='nearest') + 3.4 * (1 - u * u); return q['yb'] - b['baja'] * u * u - .30 * np.clip(zf - z, 0, 11)
def arcos(q, P):
    """De cada punto: a cuánto queda por encima del canto del párpado de arriba, por debajo del de abajo, y del medio del globo."""
    x, y, z = P.T; ax = np.abs(x); Q = q['Q']; yo = y - np.sign(x) * Q[53]; return np.hypot(ax - 32.5 - Q[8], yo + 4 - Q[9]) - Q[10], np.hypot(ax - 32.5 - Q[11], yo + 4 - Q[12]) - Q[13], np.sqrt((ax - 32.5) ** 2 + (y + 4) ** 2 + (z - 65.2) ** 2)
def quijada_en(q, P):
    """Cuánto va cada punto con la quijada."""
    x, y, z = P.T; ax = np.abs(x); an = lambda y_: np.degrees(np.arctan2(-(y_ - QUIJ[1]), z - QUIJ[2])); a, am = an(y - q['Q'][52] * x / 25), an(boca_en(q, ax, z)); ab = .5 + 14 * sm(q['boca']['medio'] * .92, 46, ax); return sm(am - ab, am + ab, a) * sm(118, 84, a) * sm(-20, 15, z)
def rig(p, q, V, P):
    """Los pesos: la cabeza con el cuello, y encima la quijada y los dos párpados."""
    i = p.esq.i; W = p.cabeza_pesos(V); W = np.pad(W, ((0, 0), (0, max(0, p.nb - W.shape[1])))); w = quijada_en(q, P); W *= (1 - w)[:, None]; W[:, i['quijada']] += w; au, ab, gl = arcos(q, P); r = q['ojos']['globo']; dx = np.abs(P[:, 0]) - 32.5; w = sm(r + 4.8, r + 2.6, gl) * sm(-1.1, -.1, au) * sm(q['ojos']['pega'] + 4.5, q['ojos']['pega'] - 1.0, au) * np.clip(1 - (np.abs(dx) / 17.5) ** 5, 0, 1) * (P[:, 1] > -9) * (P[:, 2] > 62) * (1 - w)
    for l, s in (('l', 1), ('r', -1)): k = w * (P[:, 0] * s > 0); W *= (1 - k)[:, None]; W[:, i[f'parpado_{l}']] += k
    return W
# ---------------------------------------------------------------- la piel
def labios(q, x, y, z):
    """Dentro de los labios: cuánto es del de arriba y del de abajo."""
    b = q['boca']; bo, lu, ll = b['medio'], b['arriba'], b['abajo']; y = y - q['Q'][52] * x / 25; ax = np.abs(x); u = ax / bo; yl = q['yb'] - b['baja'] * np.minimum(1, u) ** 2; ar = np.interp(u, [0, .20, .55, .85, 1.02], n3(8.0, 9.7, 7.3, 3.0, .4) * [lu, lu, lu, lu, 1]); ba = np.interp(u, [0, .38, .72, .92, 1.02], n3(12.6, 11.6, 7.0, 2.6, .4) * [ll, ll, ll, ll, 1]); fr = (z > 68) * sm(1.06, .97, u); return fr * sm(ar + .7, ar - .9, y - yl) * (y > yl - .8), fr * sm(ba + .9, ba - .9, yl - y) * (y <= yl - .8), yl
def pinta(q, P, N, hu, tono, s0=100, lejos=False, rubor=1.0, rojo=c3(.600, .262, .205), ojera=1.0, pecas=0.0, manchas=0.0, venas=0.0, kohl=0.0, sudor=0.0, barba=0.0, barba_c=(.20, .17, .16), rapado=None, labio=None, cicatriz=(), ceja=None, piel_pelo=None, tapado=None, extra=None, luz=0.0, cuello=.72, lagrima=.5):
    """El color de la piel, en milímetros de la cabeza. `lejos`: la del nivel liviano, con los ojos y la boca más grandes y oscuros."""
    tono = np.asarray(tono, float); x, y, z = P.T; ax = np.abs(x); yn, yb, yc, ym = q['yn'], q['yb'], q['yc'], q['ym']; fr = sm(18, 52, z); n1, n2, n4 = rn(P, .055, s0, 3), rn(P, .17, s0 + 1, 2), rn(P, .030, s0 + 2, 3); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); os = lambda K, c, m: np.minimum(K, mez(K, c, np.clip(m, 0, 1))); cl = np.clip
    RO, SO = mez(tono, rojo, .58), tono * [.50, .395, .375]; OJ = tono * [.415, .315, .345]; K = np.tile(tono, (len(P), 1)); K = mez(K, tono * [.90, .855, .83], .50 * sm(-.1, .55, n1)); K = mez(K, np.minimum(tono * [1.13, 1.13, 1.11], 1), .50 * sm(.0, .6, n4) * fr)
    lu = .60 * g(0, 36, 30, 17) + .75 * np.exp(-((ax - 41) / 13) ** 2 - ((y + 15 + .2 * (41 - ax)) / 6.5) ** 2) + .60 * np.exp(-(x / 5.5) ** 2 - ((y + 18) / 18) ** 2) * sm(84, 96, z) + .40 * g(0, ym, 13, 8) + .28 * g(12, yb + 15, 8, 5); K = mez(K, np.minimum(tono * [1.18, 1.17, 1.15], 1), cl(lu, 0, .85) * fr)
    K = mez(K, RO, cl(rubor * fr * (.50 * g(42, -25, 14, 10) + .62 * np.exp(-(x / 13) ** 2 - ((y - yn - 8) / 10) ** 2) * sm(88, 100, z) + .26 * np.exp(-(x / 8) ** 2 - ((y + 12) / 13) ** 2) * sm(82, 92, z) + .24 * g(0, ym, 15, 8) + .14 * g(24, 28, 24, 14)) * (1 + .5 * n1), 0, .85)); K = mez(K, RO * .96, cl(rubor, 0, 1.3) * .55 * sm(66, 74, ax) * sm(18, 4, z) * sm(-42, -34, y) * sm(28, 20, y))
    if q['sexo'] < .5: K = mez(K, tono * [.80, .83, .87], (.32 + .2 * barba) * sm(yn + 6, yb + 4, y) * sm(yc - 22, yc + 2, y) * fr)                                                                                     # de la nariz para abajo, el hombre es más gris
    # los planos: la sien, bajo el pómulo, el costado de la nariz, bajo la quijada
    K = os(K, SO, .40 * g(60, 14, 9, 18) * fr); K = os(K, SO, (.34 + .035 * q['hueco'] + .03 * q['pomulo']) * np.exp(-((ax - 47) / 10) ** 2 - ((y - (yn + 2) - .7 * (ax - 47)) / 12) ** 2) * fr); K = os(K, SO, .34 * g(13.5, -20, 4.5, 13) * fr); K = os(K, SO, .55 * sm(yc + 13, yc - 3, y) * sm(5, 40, z)); K = os(K, SO, .30 * sm(42, 56, ax) * sm(yb + 6, yb - 14, y) * fr)
    # los ojos: la cuenca, la ojera, el lagrimal
    K = os(K, SO, .62 * np.exp(-((ax - 32) / 18) ** 2 - ((y - 5.5) / 5.5) ** 2) * fr); K = os(K, OJ, .62 * np.exp(-((ax - 16.5) / 5.5) ** 2 - ((y + 3.5) / 9) ** 2) * fr); K = os(K, OJ, cl(ojera, 0, 2) * .50 * np.exp(-((ax - 29) / 14.5) ** 2 - ((y + 15.5) / 5.0) ** 2) * fr); K = mez(K, RO, .20 * np.exp(-((ax - 32) / 17) ** 2 - ((y + 11.5) / 3.0) ** 2) * fr)
    for L, w, h, ve, l in q['rayas']:
        if ve < .03: continue
        d, t = _linea(x if l == 9 else ax if l == 0 else x * l, y, L); K = os(K, SO, cl(1.25 * ve, 0, .9) * sm(1.35 * w, .25 * w, d) * np.clip(5 * t * (1 - t) + .2, 0, 1) * (1 if l in (0, 9) else (x * l > -2)) * fr)
    if pecas: pe = cel(P, .205, s0 + 7); K = mez(K, tono * [.72, .52, .42], cl(pecas * .95 * sm(.42, .20, pe[:, 0]) * (pe[:, 2] > -.1) * (1.1 * np.exp(-((ax - 26) / 27) ** 2 - ((y + 22) / 17) ** 2) + .4 * np.exp(-((y - 34) / 18) ** 2) + .12), 0, 1) * fr)
    if manchas: pm = cel(P, .085, s0 + 8); K = mez(K, tono * [.64, .48, .39], manchas * .65 * sm(.36, .20, pm[:, 0]) * (pm[:, 2] > .15) * sm(14, 42, np.maximum(y, ax * .8)) * sm(-60, -20, z + 30))
    if venas: d, _ = _linea(ax, y, [(56, 8), (53, 20), (57, 29), (52, 42), (54, 54)]); K = mez(K, tono * [.74, .74, .84], venas * .55 * sm(1.9, .4, d + n2) * (x > 0))
    if barba: hi = .50 + .50 * sm(-.25, .30, rn(P * [1, .30, 1], .25, s0 + 5, 2)); ba = sm(yn + 20, yb + 16, y + .30 * np.maximum(0, 30 - ax) * (ax > 12)) * sm(yc - 26, yc + 6, y) * sm(-26, 4, z) + .9 * np.exp(-((y - (yn + yb) / 2 - 1) / 6.5) ** 2) * sm(34, 24, ax) * fr; K = mez(K, np.asarray(barba_c, float), cl(ba, 0, 1) * barba * hi)
    if rapado is not None: th = np.interp(z, [-100, -50, -12, 30, 60, 84], [-45, -36, 8, 34, 58, 66]) + 5 * n2; K = mez(K, np.asarray(rapado[0], float), rapado[1] * sm(-11, 10, y - th) * (.66 + .34 * sm(-.3, .4, rn(P, .19, s0 + 6, 2))))
    for L, w, m in cicatriz: d, _ = _linea(x, y, L); K = mez(K, mez(RO, np.minimum(tono * 1.36, 1), .62), m * sm(1.5 * w, .5 * w, d) * fr); K = os(K, SO, m * .45 * sm(2.7 * w, 1.6 * w, d) * sm(1.2 * w, 1.7 * w, d) * fr)
    if piel_pelo is not None:
        for fn, co, m in piel_pelo: K = mez(K, np.asarray(co, float), cl(fn(q)(P, N), 0, 1) * m)
    # la boca
    lc = mez(tono, c3(.560, .225, .185), .30 + .16 * q['sexo']) * [.86, .78, .76] if labio is None else np.asarray(labio, float); a, b, yl = labios(q, x, y, z); es = 1 + .10 * np.sin(x * 1.7 + 2 * n2); K = mez(K, lc * .74, .95 * a); K = mez(K, lc * es[:, None], .95 * b); K = mez(K, np.minimum(lc * 1.32, 1), .55 * np.exp(-((ax - 4) / 8) ** 2 - ((y - (q['yb'] - 7 * q['boca']['abajo'])) / 2.6) ** 2) * b); K = os(K, SO, .45 * np.exp(-(x / 16) ** 2 - ((y - q['ys']) / 4.0) ** 2) * fr); K = os(K, SO, .30 * np.exp(-(x / 3.0) ** 2 - ((y - (yn + yb) / 2 - 2) / 6) ** 2) * fr)
    dentro = (q['Zx'](x, y) + 1.5 - z) * (ax < q['boca']['medio'] + 1) * (np.abs(y - yl + 2) < 7); K = mez(K, lc * .34, cl(.92 * sm(1.35, .45, np.abs(y - yl)) * (ax < q['boca']['medio'] * .97) * (z > 60), 0, 1)); K = mez(K, c3(.110, .042, .038), cl(sm(1.0, 4.0, dentro), 0, 1))
    d = np.hypot((ax - .47 * q['nariz']['aleta']) / (3.6 * q['nariz']['fosa']), (y - yn - 1.6) / 3.2); K = mez(K, tono * [.30, .19, .17], .95 * sm(1.25, .6, d) * sm(86, 94, z) * sm(.25, -.25, N[:, 1])); K = mez(K, c3(.16, .08, .07), .7 * sm(6.5, 3.0, np.hypot(y + 11, z + 7)) * (ax > 62))
    # los párpados: la carne, las pestañas y el borde húmedo
    au, ab, gl = arcos(q, P); r = q['ojos']['globo']; ce = (gl < r + 6) & (z > 62) & (ax > 13) & (ax < 53); ar = y > -6.5; K = np.where((ce & ar & (au > 1.4) & (au < q['ojos']['pega'] + 1))[:, None], os(K, OJ * 1.12, .42 + .35 * kohl), K); K = np.where((ce & ar)[:, None], os(K, OJ * .8, .62 * np.exp(-((au - q['ojos']['pega']) / 1.1) ** 2)), K)
    if kohl: TI = c3(.070, .050, .052); K = np.where(ce[:, None], os(K, TI, kohl * cl(.95 * sm(6.5, 1, au) * ar + .65 * sm(4.5, .5, ab) * ~ar, 0, .95)), K); d, _ = _linea(ax, y, [(47, -3.0), (58.5, 3.0)]); K = os(K, TI, kohl * .8 * sm(2.6, .8, d) * fr)
    es = np.where(ce & (au < 2.1) & (au > -1.6) & (y > -7) & (ab < 1.2), 1.0, 0.0); K = mez(K, c3(.070, .046, .042), .96 * es); K = np.where((ce & (ab > -1.6) & (ab < 1.3) & (y < -5.5) & (au < .5))[:, None], mez(K, mez(tono, c3(.640, .330, .290), .65) * (.95 - .45 * kohl), .75), K); K = mez(K, c3(.60, .30, .26) * lagrima + tono * .5 * (1 - lagrima), .85 * np.exp(-(((ax - 17.4) / 2.0) ** 2 + ((y + 6.9) / 1.8) ** 2)) * (z > 66)); K[(gl < r + .9) & (al_ := np.maximum(au, ab) < .2) & (z > 50)] *= .30
    if ceja is not None: X_, Y_, A_ = linea_ceja(**{k: v for k, v in ceja.items() if k in ('g', 'alza', 'ceno', 'arco', 'cae')}); yq = y - np.sign(x) * q['asim'][0] * .9; K = mez(K, np.asarray(ceja['col'], float) * 1.1, cl(ceja.get('densa', .85) * sm(1.45, .55, np.abs(yq - np.interp(ax, X_, Y_)) / np.interp(ax, X_, A_)), 0, 1) * sm(8.0, 11.5, ax) * sm(58, 53, ax) * sm(50, 62, z) * (.78 + .22 * sm(-.3, .3, rn(P * [.5, 1, 1], .26, s0 + 4, 2))))
    if sudor: K = mez(K, np.minimum(tono * 1.34, 1), .35 * sudor * sm(.35, .15, cel(P, .10, s0 + 9)[:, 0]) * sm(5, 36, y) * fr)
    if lejos: K = mez(K, SO * .40, .94 * sm(1.18, .78, np.hypot((ax - 32) / 19.0, (y + 3.0) / 11.5)) * sm(45, 60, z)); K = mez(K, lc * .42, .92 * sm(1.18, .78, np.hypot(x / (q['boca']['medio'] * 1.05), (y - yb) / 8.6)) * sm(60, 72, z))
    if extra is not None: K = extra(K, P / 1000, np.zeros(len(P), int), N)
    k = sm(yc + 2, yc - 16, y - .10 * np.maximum(0, 20 - z)) * sm(70, 40, z + .3 * (y - yc)); K = K * mez(np.ones(3), cuello * c3(1.04, .98, .96), k); K = K * (1 - .50 * cl(.5 - hu, 0, .5) * 2)[:, None] * (1 + .14 * sm(.55, .85, hu))[:, None]
    M = np.tile([.56, 0, .26, luz], (len(P), 1)); M[:, 0] += .08 * n2 - (.10 + .16 * sudor) * np.exp(-(x / 13) ** 2 - ((y + 18) / 30) ** 2) * fr - .14 * sudor * sm(18, 50, y); M[:, 0] = np.where(a + b > .4, .40, M[:, 0]); M[:, 2] *= 1 - .5 * k; return cl(K, 0, 1), cl(M, 0, 1)
def linea_ceja(g=1.0, alza=0.0, ceno=0.0, arco=1.0, cae=0.0):
    """Por dónde va la ceja (mm): a lo ancho, a qué altura y medio alto."""
    return n3(9.8, 17, 28, 41, 55), n3(12.0, 15.4, 18.2, 18.0, 10.0) + 3.0 * alza * n3(.5, 1, 1.2, 1.1, .4) + 2.5 * (arco - 1) * n3(0, .6, 1, .6, 0) - 5.2 * ceno * n3(1, .55, .15, 0, 0) - 3 * cae * n3(0, 0, .2, .6, 1), n3(2.6, 3.4, 3.2, 2.4, .9) * g
def cara(p, tono, meta=(1300, 430), fina=2.84, piso=.56, iris=c3(.30, .17, .08), blanco=c3(.74, .70, .64), mira=(.0, .0), ciego=False, ceja=None, pestanas=0.0, dientes=.6, nube=None, mas=None, pesos=None, baja=1.462, **q):
    """Esculpe y pinta la cabeza (la de jugar, la liviana y la de cerca), con sus ojos, sus dientes, su quijada y sus párpados. Los rasgos, en `RASGOS`, `OJOS`, `NARIZ` y `BOCA`; lo demás, de `pinta`. Da los rasgos completos (para el pelo)."""
    import gente_pelo as PE_
    K0 = set(RASGOS) | {'ojos', 'nariz', 'boca'}; qp = {k: v for k, v in q.items() if k not in K0}; q = completa({k: v for k, v in q.items() if k in K0}); q['mas'] = mas; arma(q); q['Zx'] = lambda x, y: map_coordinates(q['F'], [(np.atleast_1d(y) + 130.0) / PASO, (np.atleast_1d(x) + 76.0) / PASO], order=1, mode='nearest')
    V, N, T, P = esculpe(p, q, baja=baja); R, h, k = q['R'], q['h'], q['k']; NL = N @ R; p.piel = np.asarray(tono, float); p.rasgos = dict(largo=-q['yb'] / 62.0, ancho=q['ancho']); QH = qnor(cu.qdem(R)); p.esq.agrega('quijada', 'Head', h(QUIJ / 1000), QH); [p.esq.agrega(f'parpado_{l}', 'Head', h(n3(*OJO) / 1000, s), QH) for l, s in (('l', 1), ('r', -1))]
    W = rig(p, q, V, P); W = pesos(P, W) if pesos else W; hu = hondo(V, N, T, 3); x, y, z = P.T; ax = np.abs(x); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)
    cui = np.where(z > 28, 1.0, np.where(y < -95, .85, .30)) * np.where((y > 46) & (z < 60), .45, 1) + (z > 45) * (4.6 * g(32.5, -4, 18.5, 9.5) + 2.0 * g(0, q['yb'] - 1, 29, 11) + 4.5 * g(0, q['yb'], 27, 3.2) + 1.5 * g(0, q['yn'] + 8, 19, 15) + 1.0 * g(30, 14, 30, 8) + .8 * g(36, q['yb'] + 12, 18, 20)) + .9 * (ax > 66) * (np.abs(y + 9) < 36) * (z < 12)
    for nv in (0, 1): K, M = pinta(q, P, NL, hu, tono, p.s0 + 10, bool(nv), ceja=ceja, **qp); m = p.mete('cara' if not nv else 'cara_lejos', V, N, T, K, M, W, meta[nv], 1, 0, cui, .036, 1.0, nivel=nv, piso=piso); m.fina = fina if nv == 0 else 1.0; m.luego = tapa_de(q, qp.get('tapado'))
    q.update(V=V, N=NL, P=P, T=T, hu=hu, tono=np.asarray(tono, float), W=W); ojos(p, q, iris, blanco, mira, ciego, nube); dientes and muelas(p, q, dientes); ceja is not None and PE_.cejas(p, q, **ceja); pestanas and PE_.pestanas(p, q, pestanas); return q
def tapa_de(q, pelo=None):
    """Lo hondo no agarra el filo frío de la noche: el tajo de la boca, los hoyos de la nariz, el rincón de los ojos y el pliegue del párpado."""
    b, n, yn = q['boca'], q['nariz'], q['yn']
    def en(P):
        x, y, z = P.T; ax = np.abs(x); yl = boca_en(q, ax, z); au, ab, gl = arcos(q, P); r = q['ojos']['globo']; k = np.exp(-((y - q['Q'][52] * x / 25 - yl) / 1.9) ** 2) * sm(b['medio'] + 3, b['medio'] - 2, ax) * (z > 50); k = np.maximum(k, np.exp(-((ax - .47 * n['aleta']) / 4) ** 2 - ((y - yn - 2.5) / 3.2) ** 2) * (z > 80)); k = np.maximum(k, (gl < r + 6) * (z > 55) * np.maximum(np.exp(-(np.maximum(au, ab) / 1.6) ** 2), .6 * np.exp(-((au - q['ojos']['pega']) / 1.5) ** 2) * (y > -5))); k = k if pelo is None else np.maximum(k, pelo(q)(P, None)); return 1 - .80 * np.clip(k, 0, 1)          # (`pelo`: el cuero que queda debajo de un peinado de antes)
    def luego(m):
        j = list(m.j); j[6] = j[6] * en(q['ma'](j[0])); m.j = tuple(j)
        if getattr(m, 'jf', None) is not None: j = list(m.jf); j[6] = j[6] * en(q['ma'](j[0])); m.jf = tuple(j)
    return luego
ROJO = .85                                                                                              # cuánto se enrojece el blanco hacia los rincones (norte_pelo.finas lo baja: a este tamaño todos parecían haber llorado)
def ojos(p, q, iris, blanco, mira=(0, 0), ciego=False, nube=None, n=12, anillos=(0, 2.25, 3.0, 4.6, 5.9, 6.9, 8.8, 12.6)):
    """Los dos globos: la pupila honda, el iris con sus hebras y su borde oscuro, el blanco enrojecido en los rincones, la sombra del párpado de arriba y una luz."""
    h, R, r = q['h'], q['R'], q['ojos']['globo']; ir, bl = np.asarray(iris, float), np.asarray(blanco, float); O = []; kk = lambda j, i: 0 if j == 0 else 1 + (j - 1) * n + i % n; T = [t for j in range(1, len(anillos)) for i in range(n) for t in ([(0, kk(1, i), kk(1, i + 1))] if j == 1 else [(kk(j - 1, i), kk(j, i), kk(j, i + 1)), (kk(j - 1, i), kk(j, i + 1), kk(j - 1, i + 1))])]; W = []
    uno, ir0, bl0 = ciego, ir, bl
    for s in (1, -1):
        ciego = uno is True or uno == ('l' if s > 0 else 'r'); ir, bl = (np.asarray(nube[0], float), np.asarray(nube[1], float)) if ciego and nube else (ir0, bl0); mi = u_(n3(mira[0] * s, mira[1], 1)); X = u_(np.cross([0, 1.0, 0], mi)); Y = np.cross(mi, X); v, k = [], []
        for a in anillos:
            for i in range(n if a else 1):
                b = 2 * math.pi * i / n + .2; u, w = a * math.cos(b), a * math.sin(b); d = X * u + Y * w + mi * (math.sqrt(max(0, r * r - a * a)) + .7 * max(0, 1 - (a / 6.9) ** 2)); v.append(h((n3(*OJO) + d) / 1000, s)); he = .5 + .5 * math.sin(b * 9 + 1.7 * math.sin(b * 4) + s); yy, xx = d[1], d[0]
                if ciego: c = mez(ir * (.85 + .2 * he), bl, np.float64(np.interp(a, [1, 5, 6.9, 8], [0, .15, .30, 1])))
                else: c = c3(.022, .020, .024) if a < 2.4 else ir * ([1.34, 1.18, .95] if a < 3.3 else [1.06, 1.02, 1.0]) * (.78 + .46 * he) * (1.10 - .34 * yy / 6) if a < 5.5 else ir * .42 if a < 6.0 else mez(ir * .18, bl * .55, np.float64(.45)) if a < 7.0 else mez(bl, c3(.640, .385, .330), np.float64(np.interp(abs(xx + .3 * yy), [8.2, 12.8], [0, ROJO])))
                au = float(arcos(q, (n3(*OJO) + d)[None] * [s, 1, 1])[0][0]); k.append(np.asarray(c) * (1 - float(np.interp(au, [-5.5, -2.5, .5], [0, .30, .72]))))
        O.append((np.array(v), np.array(T, np.int32), np.clip(np.array(k), 0, 1), (.08 if not ciego else .20, 0, .1, 0), 180)); W.append(v)
        c = n3(*OJO) + (mi * 1.0 + X * .17 * s + Y * .17) * (r + .55) / math.sqrt(1 + 2 * .17 ** 2); a_, b_ = X * 1.55, Y * 1.55; O.append((np.array([h((c + t) / 1000, s) for t in (-a_ - b_, a_ - b_, a_ + b_, b_ - a_)]), np.array([(0, 1, 2), (0, 2, 3)], np.int32), c3(.96, .96, .93) * (.5 if ciego else 1), (.2, 0, 0, .34 if not ciego else .1), 60))
    V, N, T, K, M = C.junta_piezas(O); ce = (V - h((0, 0, 0))) @ R[:, 0] > 0; N = u_(V - np.where(ce[:, None], h(n3(*OJO) / 1000, 1), h(n3(*OJO) / 1000, -1))); return p.mete('ojos', V, N, G.derecho(V, N, T), K, M, 'Head', 9999, 1, piso=.78, liviana=1.0, nivel=0)
def muelas(p, q, claro=.75, n=9):
    """Los dientes de arriba, detrás del labio: se ven cuando abre la boca."""
    x = np.linspace(-.72, .72, n) * q['boca']['medio']; yb = q['yb']; z = q['Zx'](x, 0 * x + yb) - 7.0 + 3.4 * (1 - (x / q['boca']['medio']) ** 2); V = np.concatenate([np.stack([x, 0 * x + yb + 2.0, z + .6], 1), np.stack([x, 0 * x + yb - 6.8 + .6 * (x / 14) ** 2, z - .4], 1)]); T = np.array([t for i in range(n - 1) for t in ((i, i + 1, n + i + 1), (i, n + i + 1, n + i))], np.int32); V = np.array([q['h'](v / 1000) for v in V]); N = np.tile(q['R'][:, 2], (len(V), 1)); K = c3(.640, .560, .420) * claro * np.r_[np.full(n, .45), .78 + .22 * (np.arange(n) % 2)][:, None]
    import gente_pelo as PE_; I, Wt = C.uno(len(V), p.esq.i['Head']); c = (q['ma'](V), np.tile([0, 0, 1.0], (len(V), 1)), T, K, np.full(len(V), .30)); return PE_.pone(p, q, 'dientes', dict(poca=c, mucha=c), lambda c: (I, Wt), (.5, 0, .1, 0), .05, 2)                       # (solo de cerca)
