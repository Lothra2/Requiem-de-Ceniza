"""La Campana que Ahoga (acto 6), como su retrato: la última sacerdotisa de Ysmeral, ahogada, cantando con los ojos cerrados. Corona de coral de hueso, pelo de algas, túnica empapada, estola
de obispo, y de la cintura para abajo la campana mayor: bronce con verdín, percebes, anémonas vivas y la cadena que la cruza. Cada pieza se esculpe acá; la tela, en campana_tela.py.
    PY=<venv>; $PY campana.py cabeza | corona | bronce | cuerpo | todo | exportar"""
import sys, os, math, numpy as np
from numba import njit, prange
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot
SAL = '/tmp/w/forja/campana'

# ------------------------------------------------------------------ la cabeza (en centímetros: origen en medio del cráneo a la altura de las orejas, `F` hacia la cara), la boca abierta de cantar
# el bulto sale de sus cortes: a cada alto, hasta dónde llega adelante, hasta dónde atrás, el medio ancho y qué tan cuadrado es el corte
#                 alto   adelante atrás  ancho  cuadrado
_PC = np.array([( 10.2,    0.6,   -2.6,   0.4,  2.0), (  9.4,    3.6,   -5.4,   3.6,  2.0), (  8.0,    5.9,   -7.6,   5.4,  2.1), (  6.0,    7.45,  -9.0,   6.45, 2.2), (  4.0,    8.05,  -9.5,   6.85, 2.3), (  2.4,    8.15,  -9.5,   6.85, 2.4), (  0.8,    7.70, -9.1,    6.75, 2.4),
                (-1.0,    7.60,  -8.2,   6.65, 2.3), (-2.8,    7.85,  -6.8,   6.25, 2.2), (-4.6,    8.15,  -5.0,   5.80, 2.1), (-6.4,    7.75,  -3.2,   5.45, 2.1), (-8.2,    7.05,  -1.4,   5.00, 2.1), (-9.8,    6.55,   0.3,   4.35, 2.1), (-11.2,   6.25,   1.7,   3.35, 2.2), (-12.4,   5.55,   2.8,   2.15, 2.2), (-13.1,   4.3,    3.0,   0.8,  2.0)])[::-1].copy()
@njit(cache=True, fastmath=True)
def _corte(Z, k):
    T = _PC; n = T.shape[0]
    if Z <= T[0, 0]: return T[0, k]
    if Z >= T[n - 1, 0]: return T[n - 1, k]
    i = 0
    while Z > T[i + 1, 0]: i += 1
    a, b = max(i - 1, 0), min(i + 2, n - 1); h = T[i + 1, 0] - T[i, 0]; t = (Z - T[i, 0]) / h; m0 = (T[i + 1, k] - T[a, k]) / (T[i + 1, 0] - T[a, 0]) * h; m1 = (T[b, k] - T[i, k]) / (T[b, 0] - T[i, 0]) * h; t2, t3 = t * t, t * t * t
    return (2 * t3 - 3 * t2 + 1) * T[i, k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * T[i + 1, k] + (t3 - t2) * m1
@njit(cache=True, fastmath=True)
def _bulto(X, F, Z):
    zt = min(max(Z, -13.1), 10.2); a, b, w, n = _corte(zt, 1), _corte(zt, 2), max(_corte(zt, 3), 0.3), _corte(zt, 4); c = b + (a - b) * 0.46; r = (a - c) if F > c else (c - b); r = max(r, 0.3); q = ((X / w) ** n + (abs(F - c) / r) ** n) ** (1 / n); g = math.sqrt(X * X + (F - c) ** 2) + 1e-6; d = (q - 1) * g / max(q, 0.2) if q > 0.05 else -min(w, r)
    e = max(Z - 10.2, -13.1 - Z); return max(d, e) if e < 0 else math.sqrt(max(d, 0.0) ** 2 + e * e)
@njit(cache=True, fastmath=True)
def _g(x, s): return math.exp(-(x / s) ** 2)
@njit(cache=True, fastmath=True)
def _boca(X, Z):
    """La boca abierta en el plano de la cara: distancia a su borde (menos de 0, adentro), si es el labio de arriba (1) o el de abajo (0), y el ancho del labio ahí."""
    z = Z + 7.0; ar = z > 0; a = 2.25; b, n = (1.95, 2.5) if ar else (2.55, 2.15); m = 0.0
    if ar: m = 0.16 * _g(X - 0.62, 0.42) - 0.22 * _g(X, 0.34)
    z = z - m * suave(0.6, 1.8, z); q = ((X / a) ** n + (abs(z) / b) ** n) ** (1 / n); g = math.sqrt(X * X + z * z) + 1e-6; s = (q - 1) * g / q if q > 0.05 else -a
    u = suave(-0.7, 0.7, z); co = suave(2.35, 1.2, X * (1 if abs(z) < 1.6 else 0.8)); return s, u, 0.24 + co * (0.72 - 0.30 * u)
@njit(cache=True, fastmath=True)
def _cara(x, F, Z):
    X = abs(x); d = _bulto(X, F, Z); fr = suave(2.0, 4.5, F)
    d -= 0.40 * _g(X - 4.7, 1.7) * _g(Z + 1.5 + 0.20 * (X - 5), 1.25) * suave(0.5, 3.5, F)                       # el pómulo
    d += 0.72 * _g(X - 4.6, 1.45) * _g(Z + 5.7, 2.5) * suave(-0.5, 2.5, F)                                      # la mejilla chupada
    d += 0.45 * _g(X - 6.5, 1.1) * _g(Z - 2.9, 1.8) * _g(F - 3.2, 2.2); d -= 0.30 * _g(X - 5.0, 1.0) * _g(Z + 7.6, 2.0) * _g(F - 0.2, 1.8)   # las sienes y el ángulo de la quijada
    # las cejas: el entrecejo apretado y la punta de adentro que sube
    zc = 2.35 + 0.50 * suave(2.6, 0.9, X) - 0.055 * max(X - 2.4, 0.0) ** 2; d -= 0.34 * _g(Z - zc, 0.72) * suave(0.2, 1.3, X) * suave(5.8, 4.2, X) * fr
    # la cuenca, honda hacia la nariz y bajo la ceja; el ojo cerrado: la bola apenas, con sus dos párpados, y el de arriba que cae sobre el de abajo
    d += (0.42 * _g(X - 3.0, 1.75) * _g(Z - 0.35, 1.25) + 0.50 * _g(X - 1.62, 0.62) * _g(Z - 0.75, 0.85) + 0.26 * _g(X - 3.2, 1.5) * _g(Z - 1.52, 0.42)) * fr
    u = (X - 3.12) / 1.42; au = abs(u); zl = -0.18 - 0.30 * (1 - u * u) - 0.10 * u; b = huevo(X, F, Z, 3.12, 5.42, 0.18, 1.62, 1.40, 1.36); b -= 0.13 * suave(-0.05, 0.05, Z - zl) * suave(1.12, 0.8, au); d = une(d, b, 0.75)
    if au < 1.25: v = suave(1.2, 0.9, au) * suave(5.0, 5.7, F); d += 0.15 * _g(Z - zl + 0.02, 0.10) * v; zp = 1.12 - 0.42 * u * u - 0.10 * u; d += 0.10 * _g(Z - zp, 0.16) * v; zb = -1.10 + 0.40 * u * u; d += 0.08 * _g(Z - zb, 0.18) * v; d -= 0.05 * _g(Z - 0.5 * (zl + zb), 0.22) * v
    # la nariz: la pirámide, el lomo, la punta, las aletas con su pliegue y los agujeros, que miran un poco adelante
    d = une(d, hueso(X, F, Z, 0, 6.55, 1.9, 0, 7.35, -2.2, 0.85, 1.45), 0.9); d = une(d, hueso(X, F, Z, 0, 7.75, 1.4, 0, 9.05, -1.6, 0.50, 0.66), 0.8); d = une(d, huevo(X, F, Z, 0, 9.20, -2.30, 0.92, 0.88, 0.78), 0.85); d = une(d, huevo(X, F, Z, 1.18, 8.20, -2.62, 0.62, 1.25, 0.74), 0.75)
    d = quita(d, huevo(X, F, Z, 0.64, 8.60, -3.30, 0.36, 0.74, 0.46), 0.22); d += 0.12 * _g(X - 2.02 + 0.12 * (Z + 2.8), 0.24) * _g(Z + 2.60, 0.80) * suave(6.4, 7.4, F)
    # el surco de la aleta a la comisura y su pliegue, el hoyo del labio y el del mentón
    t = min(1.0, max(0.0, (-2.9 - Z) / 4.6)); xs = 1.95 + 1.55 * t ** 0.8; d += (0.20 * _g(X - xs, 0.30) - 0.15 * _g(X - xs - 0.75, 0.55)) * suave(-2.5, -3.6, Z) * suave(-8.4, -6.6, Z) * fr
    d += 0.10 * _g(X, 0.26) * suave(-3.5, -4.0, Z) * suave(-5.1, -4.6, Z) * fr; d += 0.30 * _g(Z + 10.65 + 0.04 * X * X, 0.48) * suave(2.4, 0.8, X) * fr; d -= 0.30 * _g(X, 1.30) * _g(Z + 11.7, 0.85) * fr
    # la boca: los labios, más finos en la comisura, y el hueco
    s, ar, an = _boca(X, Z); k = min(1.0, max(0.0, (s + 0.08) / (an + 0.08))); al = (0.34 - 0.12 * ar) * suave(0.2, 0.7, an) + 0.07; co = math.sin(math.pi * k ** 0.70) if s > -0.08 else 0.0
    d -= al * co * fr; d += 0.05 * _g(s - an, 0.14) * fr; d -= 0.022 * math.sin(math.atan2(Z + 7.0, X) * 40.0) * co * fr
    h = max(s, 3.4 - F); h = une(h, huevo(X, F, Z, 0, 3.1, -7.3, 2.75, 3.6, 3.0), 0.5); d = quita(d, h, 0.22)
    # arrugas del entrecejo y de la frente
    d += 0.10 * _g(X - 0.46 - 0.06 * (Z - 2), 0.18) * suave(0.9, 1.7, Z) * suave(4.0, 3.0, Z) * fr
    for i in range(2): zf = 4.2 + 1.05 * i + 0.28 * math.cos(X * 1.1 + i) - 0.12 * X; d += 0.035 * _g(Z - zf, 0.20) * suave(4.6, 2.0, X) * fr
    return d
@njit(cache=True, fastmath=True)
def _cuello(x, F, Z):
    """Estirado de cantar: los dos cordones que van de la oreja al hoyo entre las clavículas, y la garganta."""
    X = abs(x); d = hueso(X, F, Z, 0, -2.9, -5.0, 0, -4.2, -21.0, 3.7, 4.4); d = une(d, hueso(X, F, Z, 0, 1.0, -10.6, 0, -1.0, -20.0, 2.3, 2.9), 2.0); d = une(d, hueso(X, F, Z, 0, 2.6, -11.4, 0, 0.4, -13.0, 2.0, 2.4), 1.8)
    d = une(d, hueso(X, F, Z, 4.3, -2.8, -6.6, 1.25, 0.9, -21.0, 0.90, 0.75), 1.3); d = une(d, huevo(X, F, Z, 0, 1.9, -15.6, 0.95, 1.1, 1.7), 1.2)
    return quita(d, huevo(X, F, Z, 0, 2.6, -21.2, 1.1, 1.3, 1.3), 1.0)
KC = 1.17   # la cabeza va más grande que la de verdad: tiene que leerse desde arriba
@njit(cache=True, fastmath=True)
def cabeza(x, y, z):
    X, F, Z = x * 100, -y * 100, z * 100; d = une(_cara(X, F, Z), _cuello(X, F, Z), 1.4)
    # ahogada: la piel se le arruga y se le levanta
    n = fbm(X * 0.8, F * 0.8, Z * 0.55, 4); a, b, q = celdas(X * 0.62 + 0.4 * n, F * 0.62, Z * 0.40 + 0.3 * n, 5); g = suave(0.10, 0.0, b - a) * suave(0.45, 0.8, q); d += 0.030 * g + 0.035 * n + 0.008 * ruido(X * 5, F * 5, Z * 5)
    return d * 0.01
# ------------------------------------------------------------------ adentro de la boca: los dientes (los de abajo y la lengua van con la quijada) y la corona de coral de hueso
@njit(cache=True, fastmath=True)
def _arco(X, F, Z, zr, zp, f0, rx, rf, n):
    """Una fila de dientes: de la raíz `zr` a la punta `zp`."""
    d = 9.0
    for i in range(n):
        a = (i + 0.5) * 0.262; w = 0.40 if i == 0 else 0.34 if i < 3 else 0.40; cx, cf = rx * math.sin(a), f0 + rf * math.cos(a); u = (X - cx) * math.cos(a) - (F - cf) * math.sin(a); v = (X - cx) * math.sin(a) + (F - cf) * math.cos(a); t = (Z - zr) / (zp - zr); w *= 0.82 + 0.18 * min(max(t, 0.0), 1.0); g = 0.24 - 0.10 * min(max(t, 0.0), 1.0); m = 0.5 * (zr + zp); d = min(d, caja(u, v, Z, 0, 0, m, w - 0.03, g, abs(zp - zr) * 0.5, 0.13))
    return d
@njit(cache=True, fastmath=True)
def dientes_a(x, y, z): X, F, Z = abs(x) * 100, -y * 100, z * 100; d = _arco(X, F, Z, -4.1, -5.78, 4.0, 2.35, 2.95, 5); q = math.sqrt((X / 2.35) ** 2 + ((F - 4.0) / 2.95) ** 2); return min(d, max(abs(q - 1) * 2.5 - 0.42, abs(Z + 4.15) - 0.75, 4.2 - F)) * 0.01
@njit(cache=True, fastmath=True)
def dientes_b(x, y, z):
    X, F, Z = abs(x) * 100, -y * 100, z * 100; d = _arco(X, F, Z, -10.3, -9.15, 2.9, 1.95, 2.25, 5); q = math.sqrt((X / 1.95) ** 2 + ((F - 2.9) / 2.25) ** 2); d = min(d, max(abs(q - 1) * 2.0 - 0.36, abs(Z + 10.2) - 0.55, 3.0 - F))
    l = huevo(X, F, Z, 0, 2.7, -9.55, 1.50, 2.35, 0.95) + 0.16 * math.exp(-(X / 0.22) ** 2) + 0.03 * ruido(X * 4, F * 4, Z * 4); return min(d, l) * 0.01
# las puntas de la corona: (giro desde la frente, cuánto se echa afuera, largo, grueso abajo, grueso en la punta) en grados y centímetros
PUNTAS = [(7, 7, 13.4, 1.30, 0.62), (-25, 13, 9.2, 0.95, 0.40), (-54, 20, 12.8, 1.25, 0.58), (-82, 32, 7.2, 0.90, 0.40), (-106, 40, 12.8, 1.25, 0.55), (-137, 56, 12.4, 1.20, 0.50), (-164, 62, 8.4, 0.95, 0.42), (167, 58, 11.4, 1.15, 0.50), (139, 54, 8.2, 0.95, 0.42), (111, 42, 12.6, 1.25, 0.56), (83, 32, 7.8, 0.90, 0.40), (56, 21, 11.8, 1.20, 0.55), (32, 13, 7.4, 0.85, 0.38)]
CX, CF, CC = 7.95, 9.45, -0.95   # el aro: medio ancho, medio largo y dónde queda su centro
def _coral():
    """Todo lo que asoma del aro, como huesos (a, b, ra, rb): cada punta en cinco tramos que se doblan, con sus nudos y sus muñones."""
    R = np.random.default_rng(66); S = []
    for th, inc, la, r0, r1 in PUNTAS:
        a = math.radians(th); af = np.array([math.sin(a), math.cos(a), 0]); up = np.array([0, 0, 1.0]); la_ = np.cross(up, af); zb = 6.15 - 0.9 * (1 - math.cos(a)) * 0.5; p = np.array([CX * math.sin(a), CC + CF * math.cos(a), zb]); tw = R.uniform(-0.16, 0.16); n = 5; P = [p]; rr = [r0 * 1.35]
        for k in range(n):
            t = (k + 0.5) / n; q = math.radians(inc * (1.22 - 0.55 * t)); d = up * math.cos(q) + af * math.sin(q) + la_ * (tw * math.sin(t * 5 + th) + R.uniform(-0.07, 0.07)); d /= np.linalg.norm(d); p = p + d * la / n; P.append(p); rr.append((r0 + (r1 - r0) * ((k + 1) / n) ** 0.75) * R.uniform(0.90, 1.12))
        for k in range(n): S.append((*P[k], *P[k + 1], rr[k], rr[k + 1]))
        for sg in (-1, 1):   # las raíces con que se agarra al aro
            b = a + sg * R.uniform(0.13, 0.20); g = P[1] * 0.55 + P[2] * 0.45; m = np.array([CX * math.sin(b), CC + CF * math.cos(b), zb - 0.6]); c = 0.5 * (g + m) + [0, 0, -0.55]; S.append((*g, *c, r0 * 0.50, r0 * 0.42)); S.append((*c, *m, r0 * 0.42, r0 * 0.50))
        b = P[-1]; d = (P[-1] - P[-2]) / np.linalg.norm(P[-1] - P[-2]); o = np.cross(d, af); S.append((*(b - la_ * r1 * 0.5), *(b + la_ * r1 * 0.7 + d * 0.25), r1 * 0.95, r1 * 0.80))   # la punta, gastada en horqueta
        for k in range(int(3 + la * 0.28)):
            t = R.uniform(0.14, 0.93); j = min(int(t * n), n - 1); g = P[j] + (P[j + 1] - P[j]) * (t * n - j); an = R.uniform(0, 6.283); v = la_ * math.cos(an) + np.cross(up, la_) * math.sin(an) * 0.8 + up * R.uniform(0.1, 0.8); v /= np.linalg.norm(v); l = R.uniform(0.7, 1.5) + rr[j]; rg = R.uniform(0.26, 0.42) * (0.7 + 0.35 * r0); S.append((*g, *(g + v * l), rg * 1.25, rg))
    return np.array(S)
_CO = _coral()
@njit(cache=True, fastmath=True)
def corona(x, y, z):
    """Coral de hueso: un aro calado como esponja y sus puntas, con poros y vetas a lo largo."""
    X, F, Z = x * 100, -y * 100, z * 100; X += 0.18 * ruido(X * 0.7, F * 0.7, Z * 0.7); F += 0.18 * ruido(X * 0.7 + 9, F * 0.7, Z * 0.7); f0 = F - CC; g = math.sqrt((X / CX) ** 2 + (f0 / CF) ** 2) + 1e-6; r = math.sqrt(X * X + f0 * f0); d0 = (g - 1) * r / g; co = f0 / (CF * g); zb = 5.95 - 0.9 * (1 - co) * 0.5; an = math.atan2(X / CX, f0 / CF)
    al = 1.75 + 0.75 * ruido(an * 3.2, 1.0, 4.0); q = max(abs(d0) - 0.85, abs(Z - zb) - al); d = 9.0
    if q < 1.6:
        a, b, _ = celdas(an * 8.6 * 0.50, Z * 0.44 + 0.2 * an, d0 * 0.22 + 3.0, 3); red = (b - a) * 1.05 - 0.27 - 0.12 * ruido(X * 1.5, F * 1.5, Z * 1.5); d = -une(-q, -red, 0.30)
        d = une(d, math.sqrt((d0 - 0.15) ** 2 + (Z - zb + 1.55 + 0.22 * math.sin(an * 9) + 0.2 * ruido(an * 6, 0, 0)) ** 2) - 0.46 - 0.16 * ruido(an * 11, 3, 0), 0.35); d = une(d, math.sqrt((d0 + 0.2) ** 2 + (Z - zb - 1.15 - 0.3 * math.sin(an * 7 + 1)) ** 2) - 0.36, 0.4)
    e = 9.0
    for i in range(_CO.shape[0]):
        s = _CO[i]; mx, mf, mz = 0.5 * (s[0] + s[3]) - X, 0.5 * (s[1] + s[4]) - F, 0.5 * (s[2] + s[5]) - Z
        if mx * mx + mf * mf + mz * mz < 30.0: e = une(e, hueso(X, F, Z, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7]), 0.42)
    d = une(d, e, 0.75)
    if d < 0.9:
        a, b, h = celdas(X * 1.05, F * 1.05, Z * 0.85, 9); d += 0.20 * suave(0.36, 0.12, a) * suave(0.35, 0.75, h); d += 0.10 * fbm(X * 1.4, F * 1.4, Z * 0.7, 4) + 0.05 * math.sin(an * 60 + 5 * ruido(X * 0.8, F * 0.8, Z * 0.8))
    return d * 0.0085
CAJA_CO = ((-0.215, -0.165, 0.028), (0.215, 0.235, 0.215))

# ------------------------------------------------------------------ la campana mayor (z = 0 en el labio): perfil de campana de verdad, golpeada por el mar; por dentro, el badajo
#                  alto    radio
_PB = np.array([(-0.004, 0.528), (0.004, 0.552), (0.018, 0.564), (0.045, 0.562), (0.066, 0.552), (0.110, 0.516), (0.165, 0.480), (0.240, 0.447), (0.340, 0.418), (0.460, 0.396), (0.590, 0.378), (0.710, 0.360), (0.790, 0.343), (0.850, 0.318), (0.895, 0.282), (0.925, 0.236), (0.945, 0.180), (0.955, 0.120)])
HB = 0.955
@njit(cache=True, fastmath=True)
def radio(z):
    T = _PB; n = T.shape[0]
    if z <= T[0, 0]: return T[0, 1]
    if z >= T[n - 1, 0]: return T[n - 1, 1]
    i = 0
    while z > T[i + 1, 0]: i += 1
    a, b = max(i - 1, 0), min(i + 2, n - 1); h = T[i + 1, 0] - T[i, 0]; t = (z - T[i, 0]) / h; m0 = (T[i + 1, 1] - T[a, 1]) / (T[i + 1, 0] - T[a, 0]) * h; m1 = (T[b, 1] - T[i, 1]) / (T[b, 0] - T[i, 0]) * h; t2, t3 = t * t, t * t * t
    return (2 * t3 - 3 * t2 + 1) * T[i, 1] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * T[i + 1, 1] + (t3 - t2) * m1
@njit(cache=True, fastmath=True)
def costra(a, z):
    """Dónde se pegó la vida del mar: 0 el bronce limpio, 1 costra gruesa. Una banda sobre el labio y manchones más arriba."""
    n = ruido(a * 2.6, z * 7.0, 2.0) + 0.5 * ruido(a * 6.0, z * 17.0, 5.0); c = suave(0.02, 0.10, z) * suave(0.31, 0.15, z + 0.07 * n)
    for q in ((0.62, 0.80, 0.30, 0.10, 1.0), (0.90, 0.42, 0.34, 0.12, 0.9), (-0.75, 0.40, 0.26, 0.09, 0.8), (-2.2, 0.62, 0.40, 0.14, 1.0), (2.5, 0.46, 0.45, 0.13, 0.9), (-0.15, 0.62, 0.18, 0.06, 0.55)):
        d = math.atan2(math.sin(a - q[0]), math.cos(a - q[0])); c = max(c, q[4] * suave(1.25, 0.45, math.sqrt((d / q[2]) ** 2 + ((z - q[1]) / q[3]) ** 2) + 0.45 * n))
    return min(1.0, c)
@njit(cache=True, fastmath=True)
def relieve(a, z):
    """Lo que se levanta el bronce sobre su perfil, en metros: molduras, abolladuras, picaduras y la costra."""
    x, y = math.sin(a) * 0.45, -math.cos(a) * 0.45; h = 0.0
    for q in ((0.062, 0.0060, 0.0062), (0.082, 0.0042, 0.0044), (0.262, 0.0050, 0.0050), (0.279, 0.0034, 0.0036), (0.700, 0.0036, 0.0036), (0.776, 0.0058, 0.0060), (0.795, 0.0036, 0.0038)): h += q[1] * math.exp(-((z - q[0]) / q[2]) ** 2)
    h += 0.0052 * ruido(x * 3.2, y * 3.2, z * 3.2) + 0.0026 * ruido(x * 8, y * 8, z * 8); c = costra(a, z); a1, b1, q1 = celdas(x * 34, y * 34, z * 34, 4); h -= 0.0036 * suave(0.42, 0.10, a1) * suave(0.62, 0.90, q1) * (1 - c)
    return h + c * (0.0055 + 0.0085 * suave(0.55, 0.0, a1) + 0.0060 * ruido(x * 26, y * 26, z * 26))
@njit(cache=True, fastmath=True)
def _torno(na, zs, fuera):
    """La malla de la campana por fuera o por dentro: (punto, normal del perfil, giro, alto)."""
    n = zs.shape[0]; V = np.empty((na * n, 3)); U = np.empty((na * n, 2)); C = np.empty(na * n)
    for i in range(na):
        a = 2 * math.pi * i / na
        for j in range(n):
            z = zs[j]; r = radio(z); e = 0.002; dr = (radio(z + e) - radio(z - e)) / (2 * e); nr, nz = 1 / math.sqrt(1 + dr * dr), -dr / math.sqrt(1 + dr * dr)
            if fuera: h = relieve(a, z)
            else: h = -(0.026 + 0.026 * suave(0.16, 0.02, z)) + 0.0045 * ruido(math.sin(a) * 6, math.cos(a) * 6, z * 11) + 0.0065 * suave(0.2, 0.6, ruido(math.sin(a) * 3 + 7, math.cos(a) * 3, z * 5)) * ruido(math.sin(a) * 15, math.cos(a) * 15, z * 30)
            k = i * n + j; V[k, 0] = math.sin(a) * (r + nr * h); V[k, 1] = -math.cos(a) * (r + nr * h); V[k, 2] = z + nz * h; U[k, 0] = a; U[k, 1] = z; C[k] = costra(a, z)
    return V, U, C
def _cose(na, n, cerrada=True):
    i, j = np.meshgrid(np.arange(na if cerrada else na - 1), np.arange(n - 1), indexing='ij'); i, j = i.ravel(), j.ravel(); k = (i + 1) % na; a, b, c, d = i * n + j, k * n + j, k * n + j + 1, i * n + j + 1; return np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)]).astype(np.int32)
def campana(na=184, nz=74):
    # más filas donde hay molduras y en el labio
    d = lambda z: 1 + 2.2 * math.exp(-((z - 0.02) / 0.05) ** 2) + 1.6 * math.exp(-((z - 0.072) / 0.022) ** 2) + 1.5 * math.exp(-((z - 0.270) / 0.022) ** 2) + 1.4 * math.exp(-((z - 0.786) / 0.024) ** 2) + 1.2 * math.exp(-((z - 0.90) / 0.05) ** 2)
    q = np.linspace(-0.004, HB, 900); c = np.concatenate([[0], np.cumsum([d(z) for z in q[1:]])]); zs = np.interp(np.linspace(0, c[-1], nz), c, q); V, U, C = _torno(na, zs, True); T = _cose(na, nz)
    zi = np.concatenate([[0.0, 0.006, 0.02], np.linspace(0.045, 0.90, 19)]); W, U2, _ = _torno(int(na * 0.55), zi, False); T2 = _cose(int(na * 0.55), len(zi))[:, ::-1]
    # el labio: cierra el grueso entre el borde de afuera y el de adentro
    m = na; o = V.reshape(na, nz, 3)[:, 0]; a = np.arange(m) * 2 * math.pi / m; ri = radio(0.0) - 0.052; L = np.stack([o + (np.stack([np.sin(a) * ri, -np.cos(a) * ri, np.full(m, 0.0)], 1) - o) * t + np.array([0, 0, -0.012 * math.sin(math.pi * t)]) for t in (0, 0.25, 0.5, 0.75, 1.0)], 1).reshape(-1, 3); T3 = _cose(m, 5)[:, ::-1]
    return (V, T, U, C), (W, T2, U2), (L, T3, np.stack([np.repeat(a, 5), np.zeros(m * 5)], 1))
@njit(cache=True, fastmath=True)
def badajo(x, y, z):
    """Colgado de adentro del techo: el vástago, la bola y la cola que asoma bajo el labio."""
    r = math.sqrt(x * x + y * y); d = hueso(x, y, z, 0, 0, 0.90, 0, 0, 0.16, 0.017, 0.025); d = une(d, huevo(x, y, z, 0, 0, 0.055, 0.074, 0.074, 0.088), 0.03); d = une(d, hueso(x, y, z, 0, 0, -0.02, 0, 0, -0.105, 0.030, 0.024), 0.03); d = une(d, math.sqrt((r - 0.030) ** 2 + (z - 0.165) ** 2) - 0.010, 0.008)
    return une(d, math.sqrt((math.sqrt(y * y + (z - 0.905) ** 2) - 0.032) ** 2 + x * x) - 0.011, 0.01) + 0.0022 * ruido(x * 22, y * 22, z * 22) + 0.0012 * ruido(x * 60, y * 60, z * 60)
def en_bronce(a, z, alza=0.0):
    """El punto del bronce a ese giro y ese alto, con su normal."""
    r, dr = radio(z), (radio(z + 0.004) - radio(z - 0.004)) / 0.008; q = math.sqrt(1 + dr * dr); n = np.array([math.sin(a) / q, -math.cos(a) / q, -dr / q]); return np.array([math.sin(a) * r, -math.cos(a) * r, z]) + n * (relieve(a, z) + alza), n
def junta(L):
    """Junta mallas sueltas (V, T, uv, azar)."""
    o, V, T, U, B = 0, [], [], [], []
    for v, t, u, b in L: V.append(v); T.append(np.asarray(t) + o); U.append(u); B.append(np.broadcast_to(b, len(v))); o += len(v)
    return np.concatenate(V), np.concatenate(T).astype(np.int32), np.concatenate(U), np.concatenate(B).astype(float)
def percebes(n=190):
    """Conos de cal con su boca, en racimos donde hay costra: los grandes abajo."""
    R = np.random.default_rng(14); L = []; P = []; k = 0
    while len(L) < n and k < 60000:
        k += 1; a = R.uniform(-math.pi, math.pi); z = 0.03 + 0.92 * R.uniform() ** 1.9; c = costra(a, z)
        if R.uniform() > c ** 1.6 * 0.9: continue
        s = (0.0085 + 0.0195 * R.uniform() ** 2.2) * (1.0 if z < 0.3 else 0.8); p, m = en_bronce(a, z, -0.004)
        if any(np.linalg.norm(p - q) < (s + t) * 0.80 for q, t in P): continue
        P.append((p, s)); m = m + R.normal(0, 0.22, 3); m /= np.linalg.norm(m); t = np.cross(m, [0.3, 0.1, 1]); t /= np.linalg.norm(t); b = np.cross(m, t); g = 8 if s > 0.017 else 6; h = s * R.uniform(0.75, 1.25); an = R.uniform(0, 6.28); f1 = R.uniform(0.8, 1.2, g); v = []
        for r_, z_ in ((1.05, -0.05), (0.80, 0.55), (0.52, 0.98), (0.36, 0.86), (0.10, 0.35)): q = np.arange(g) * 2 * math.pi / g + an; e = (r_ * s * (1 + (f1 - 1) * (1.2 if r_ > 0.5 else 0.4)))[:, None]; v.append(p + (t * np.cos(q)[:, None] + b * np.sin(q)[:, None]) * e + m * (h * z_ * (1 + 0.16 * (f1[::-1] - 1)))[:, None] if False else p + (t * np.cos(q)[:, None] + b * np.sin(q)[:, None]) * e + m * h * z_)
        v = np.stack(v, 1).reshape(-1, 3); u = np.stack([np.repeat(np.arange(g) / g, 5), np.tile([0, 0.4, 0.75, 0.88, 1.0], g)], 1); L.append((v, _cose(g, 5), u, R.uniform()))
    print(len(L), 'percebes'); return junta(L)
def eslabon(c, t, n, largo, ancho, r, lados=6, vueltas=14, sem=0):
    """Un eslabón: centro, hacia dónde corre, la normal de su plano. Un óvalo de barra gastada."""
    t = t / np.linalg.norm(t); n = n - t * (n @ t); n /= np.linalg.norm(n); b = np.cross(n, t); R = np.random.default_rng(sem); hl = largo / 2 - ancho / 2; Q = []
    for i in range(vueltas):
        q = 2 * math.pi * (i + 0.5) / vueltas; co, se = math.cos(q), math.sin(q); w = ancho / 2 - r; ce = t * (hl * np.sign(co) * min(1, abs(co) * 2.2) + w * co) + b * w * se; tg = t * (-w * se - (0.0 if abs(co) > 0.45 else hl * 2.2 * abs(se))) + b * w * co; tg /= np.linalg.norm(tg) + 1e-9; o = np.cross(tg, n); g = r * (1 + 0.10 * R.normal()) * (1 - 0.12 * abs(co) ** 6)
        Q.append(np.array([c + ce + (n * math.sin(p) + o * math.cos(p)) * g for p in np.arange(lados) * 2 * math.pi / lados]))
    V = np.concatenate(Q); i, j = np.meshgrid(np.arange(vueltas), np.arange(lados), indexing='ij'); i, j = i.ravel(), j.ravel(); i1, j1 = (i + 1) % vueltas, (j + 1) % lados; A, B, C, D = i * lados + j, i1 * lados + j, i1 * lados + j1, i * lados + j1; T = np.concatenate([np.stack([A, C, B], 1), np.stack([A, D, C], 1)]).astype(np.int32)
    return V, T, np.stack([i / vueltas, j / lados], 1), 0.0
def por_curva(P, paso):
    """Puntos cada `paso` a lo largo de una curva, con su rumbo."""
    P = np.asarray(P, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(1, int(round(s[-1] / paso))); q = (np.arange(n) + 0.5) * s[-1] / n; e = paso * 0.3; en = lambda x: np.stack([np.interp(x, s, P[:, i]) for i in range(3)], 1); T = en(np.minimum(q + e, s[-1])) - en(np.maximum(q - e, 0)); return en(q), T / np.linalg.norm(T, axis=1, keepdims=True)
def cadena_campana():
    """La que la cruza en diagonal: una vuelta entera, alta a su izquierda, y el sobrante que monta encima y cuelga por detrás."""
    a = np.linspace(1.80, 1.80 - 2 * math.pi - 0.42, 420); z = 0.470 + 0.165 * np.sin(a - 0.25) + 0.012 * np.sin(a * 5); so = np.clip((1.80 - 2 * math.pi + 0.18 - a) / 0.22, 0, 1); z = z + 0.050 * so; P = []; N = []
    for q, h, o in zip(a, z, so): p, n = en_bronce(q, h, 0.0); r = radio(h); m = np.array([math.sin(q), -math.cos(q), 0]); P.append(m * (r + 0.026 + 0.026 * o) + [0, 0, h]); N.append(n)
    p1 = P[-1]; m = np.array([math.sin(a[-1]), -math.cos(a[-1]), 0]); lat = np.array([math.cos(a[-1]), math.sin(a[-1]), 0])
    for k in range(1, 40): t = k / 39; h = p1[2] - 0.30 * t ** 1.2; P.append(m * (radio(max(h, 0.05)) + 0.030 + 0.020 * (1 - t)) + lat * 0.05 * math.sin(t * 2) + [0, 0, h]); N.append(m)
    P, N = np.array(P), np.array(N); C, T = por_curva(P, 0.0745); L = []
    from scipy.spatial import cKDTree; ix = cKDTree(P).query(C)[1]
    for i, (c, t) in enumerate(zip(C, T)): n = N[ix[i]]; b = np.cross(t, n); g = math.radians(38 if i % 2 else -52); L.append(eslabon(c, t, n * math.cos(g) + b * math.sin(g), 0.108, 0.066, 0.0125, sem=i)[:3] + ((i * 0.618) % 1,))
    print(len(L), 'eslabones en la campana'); return junta(L)
# las anémonas: (giro, alto, radio del pie, largo del tentáculo, cuántos, cuánto cae). La primera, la grande, sobre el labio a su izquierda; dos cuelgan del borde de atrás; una chica y pálida adelante
ANEM = [(0.66, 0.215, 0.052, 0.150, 58, 0.10, 6), (-2.62, 0.004, 0.040, 0.135, 40, 0.95, 5), (2.55, 0.004, 0.040, 0.135, 40, 0.95, 5), (-0.50, 0.118, 0.028, 0.080, 26, 0.25, 4)]
def anemona(k):
    """El pie y sus tentáculos; `u` de cada punto: a qué sector va y qué tan lejos de la raíz queda."""
    g, z, r0, la, n, cae, sec = ANEM[k]; R = np.random.default_rng(50 + k); p, m = en_bronce(g, max(z, 0.012), 0.0); 
    if cae > 0.5: p = np.array([math.sin(g), -math.cos(g), 0]) * (radio(0.0) - 0.022) + [0, 0, -0.004]; m = np.array([math.sin(g) * 0.55, -math.cos(g) * 0.55, -0.85]); m /= np.linalg.norm(m)
    t = np.cross([0, 0, 1.0], m); t /= np.linalg.norm(t); b = np.cross(m, t); L = []; G = []
    # el pie: un bulto carnoso
    na, nr = 14, 5; q = np.arange(na) * 2 * math.pi / na; v = np.stack([p + (t * np.cos(q)[:, None] + b * np.sin(q)[:, None]) * r0 * rr + m * r0 * hh for rr, hh in ((1.15, -0.25), (1.12, 0.25), (0.92, 0.55), (0.55, 0.62), (0.08, 0.42))], 1).reshape(-1, 3); L.append((v, _cose(na, nr), np.stack([np.repeat(q / 6.283, nr), np.tile([0.0, 0.0, 0.05, 0.05, 0.05], na)], 1), 0.5)); G.append(np.stack([np.zeros(len(v)), np.zeros(len(v))], 1))
    for i in range(n):
        an = 2 * math.pi * i * 0.61803; rr = math.sqrt((i + 0.5) / n); o = t * math.cos(an) + b * math.sin(an); ab = 0.25 + 1.05 * rr; d = m * math.cos(ab) + o * math.sin(ab); l = la * R.uniform(0.75, 1.2) * (0.80 + 0.35 * rr); q0 = p + o * r0 * rr * 0.92 + m * r0 * 0.45; ns = 6; P = [q0]; dd = d.copy()
        for s in range(ns): dd = dd + np.array([0, 0, -1]) * cae * 0.30 + R.normal(0, 0.16, 3) + o * 0.06; dd /= np.linalg.norm(dd); P.append(P[-1] + dd * l / ns)
        P = np.array(P); w = 0.0042 * (1.15 if k == 0 else 1.0) * R.uniform(0.8, 1.2); V = []
        for s in range(ns + 1):
            tg = P[min(s + 1, ns)] - P[max(s - 1, 0)]; tg /= np.linalg.norm(tg); e1 = np.cross(tg, m + [0.01, 0.02, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(tg, e1); rw = w * (1 - 0.72 * (s / ns) ** 1.3)
            for c in range(3): f_ = 2 * math.pi * c / 3; V.append(P[s] + (e1 * math.cos(f_) + e2 * math.sin(f_)) * rw)
        T = [];
        for s in range(ns):
            for c in range(3): a_, b_ = s * 3 + c, s * 3 + (c + 1) % 3; T += [(a_, b_ + 3, b_), (a_, a_ + 3, b_ + 3)]
        L.append((np.array(V), np.array(T, np.int32), np.stack([np.tile(np.arange(3) / 3, ns + 1), np.repeat(np.linspace(0, 1, ns + 1), 3)], 1), R.uniform())); G.append(np.stack([np.full(len(V), 1 + int((an % 6.2832) / 6.2832 * sec)), np.repeat(np.linspace(0, 1, ns + 1), 3)], 1))
    V, T, U, B = junta(L); return V, T, U, B, np.concatenate(G), p, m
def musgo(n=64):
    """Los hilachos de alga que chorrean del borde de adentro del labio."""
    R = np.random.default_rng(23); L = []
    for i in range(n):
        g = R.uniform(-math.pi, math.pi) if i % 3 else R.choice([0.12, -0.75, 1.1, 2.2, -2.0]) + R.normal(0, 0.10); la = R.uniform(0.03, 0.13) * (1.35 if i % 3 == 0 else 1.0); an = R.uniform(0.006, 0.017); r = radio(0.0) - R.uniform(0.015, 0.060); o = np.array([math.sin(g), -math.cos(g), 0]); t = np.array([math.cos(g), math.sin(g), 0]); ns = 5; V = []
        for s in range(ns + 1): u = s / ns; c = o * (r + 0.010 * math.sin(u * 4 + i)) + t * 0.012 * math.sin(u * 5 + i * 2) + [0, 0, 0.012 - la * u]; w = an * (1 - 0.75 * u); V += [c - t * w, c + t * w]
        T = [];
        for s in range(ns): a = s * 2; T += [(a, a + 1, a + 3), (a, a + 3, a + 2)]
        L.append((np.array(V), np.array(T, np.int32), np.stack([np.tile([0, 1.0], ns + 1), np.repeat(np.linspace(0, 1, ns + 1), 2)], 1), R.uniform()))
    return junta(L)

# ------------------------------------------------------------------ el cuerpo (metros, z = 0 el piso): sale del techo de la campana; los brazos, mucho más largos que los de nadie
ZL = 0.25   # a qué alto flota el labio
_p = dict(pelvis=(0, 0.012, 1.215), lomo=(0, 0.014, 1.330), pecho=(0, 0.020, 1.490), cuello=(0, 0.026, 1.735), cabeza=(0, 0.018, 1.968), hombro=(0.176, 0.016, 1.668), codo=(0.345, 0.046, 1.218), mano=(0.532, -0.044, 0.790)); _p = {k: np.array(v, float) for k, v in _p.items()}
_H, _C, _M = _p['hombro'], _p['codo'], _p['mano']; LA = float(np.linalg.norm(_M - _C)); EA = (_M - _C) / LA
@njit(cache=True, fastmath=True)
def tronco(x, y, z):
    X = abs(x); d = huevo(X, y, z, 0, 0.016, 1.500, 0.130, 0.092, 0.180); d = une(d, huevo(X, y, z, 0, 0.012, 1.605, 0.142, 0.078, 0.095), 0.05); d = une(d, hueso(X, y, z, 0.03, 0.022, 1.690, _H[0], _H[1], _H[2] + 0.004, 0.040, 0.043), 0.045); d = une(d, huevo(X, y, z, 0, 0.014, 1.290, 0.108, 0.080, 0.150), 0.05)
    d = une(d, huevo(X, y, z, 0.060, -0.056, 1.515, 0.052, 0.044, 0.056), 0.045); d = une(d, hueso(X, y, z, 0.03, 0.044, 1.790, 0.135, 0.030, 1.705, 0.030, 0.024), 0.05); d = une(d, hueso(X, y, z, 0.017, -0.050, 1.692, 0.148, -0.008, 1.712, 0.0085, 0.0075), 0.012)
    return quita(d, huevo(X, y, z, 0.075, -0.052, 1.725, 0.045, 0.022, 0.018), 0.02)
@njit(cache=True, fastmath=True)
def brazo(x, y, z):   # el izquierdo; el otro es su espejo
    H, C, M = _H, _C, _M; d = huevo(x, y, z, H[0] + 0.006, H[1], H[2] - 0.012, 0.050, 0.052, 0.062); d = une(d, hueso(x, y, z, H[0], H[1], H[2] - 0.02, C[0], C[1], C[2], 0.042, 0.0315), 0.03)
    a, b = 0.42, 0.62; d = une(d, hueso(x, y, z, H[0] * (1 - 0.25) + C[0] * 0.25, H[1] - 0.012, H[2] * 0.75 + C[2] * 0.25, H[0] * (1 - b) + C[0] * b, C[1] * b + H[1] * (1 - b) - 0.012, H[2] * (1 - b) + C[2] * b, 0.034, 0.028), 0.03)
    d = une(d, bola(x, y, z, C[0], C[1], C[2], 0.0335), 0.03); d = une(d, bola(x, y, z, C[0] + 0.004, C[1] + 0.024, C[2] + 0.004, 0.0165), 0.022); d = une(d, hueso(x, y, z, C[0], C[1], C[2], M[0], M[1], M[2], 0.0330, 0.0215), 0.025); q = 0.24; d = une(d, hueso(x, y, z, C[0] * 0.92 + M[0] * 0.08 + 0.010, C[1] * 0.92 + M[1] * 0.08, C[2] * 0.92 + M[2] * 0.08, C[0] * (1 - 0.42) + M[0] * 0.42 + 0.006, C[1] * 0.58 + M[1] * 0.42, C[2] * 0.58 + M[2] * 0.42, 0.031, 0.024), 0.03)
    return d
@njit(cache=True, fastmath=True)
def _piel(x, y, z, k):
    """Piel de ahogada: se arruga a lo largo y se levanta en escamas."""
    n = fbm(x * 30, y * 30, z * 14, 4); a, b, q = celdas(x * 46 + 0.5 * n, y * 46, z * 26 + 0.4 * n, 7); return k * (0.0016 * n + 0.0011 * suave(0.12, 0.0, b - a) * suave(0.4, 0.8, q) - 0.0009 * suave(0.80, 0.95, q))
@njit(cache=True, fastmath=True)
def piel_tronco(x, y, z): return tronco(x, y, z) + _piel(x, y, z, 1.0)
@njit(cache=True, fastmath=True)
def piel_brazo(x, y, z): return brazo(x, y, z) + _piel(x, y, z, 1.25)
@njit(cache=True, fastmath=True)
def maniqui(x, y, z):
    """El cuerpo liso y los dos brazos: donde se apoya la tela."""
    return une(tronco(x, y, z), brazo(abs(x), y, z), 0.02)
def base(eje, ref):
    """Un marco con Z a lo largo de `eje` y X lo más cerca de `ref`."""
    z = np.asarray(eje, float); z = z / np.linalg.norm(z); x = np.asarray(ref, float); x = x - z * (x @ z); x /= np.linalg.norm(x); return np.stack([x, np.cross(z, x), z], 1)
@njit(cache=True, fastmath=True)
def grillete(x, y, z):
    """Alrededor del eje Z: la banda de hierro con sus dos rebordes, la bisagra, los remaches y la oreja (a +X) de donde cuelga la cadena."""
    r = math.sqrt(x * x + y * y); an = math.atan2(y, x); R0 = 0.0520; d = max(abs(r - R0) - 0.0062, abs(z) - 0.0400); d = min(d, math.sqrt((r - R0 - 0.003) ** 2 + (abs(z) - 0.0385) ** 2) - 0.0088) ; d = une(d, math.sqrt((r - R0 - 0.004) ** 2 + z * z * 1.0) - 0.0052, 0.003)
    for q in (1.35, -1.75): c = math.cos(q) * (R0 + 0.010), math.sin(q) * (R0 + 0.010); d = min(d, max(math.sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2) - 0.0105, abs(z) - 0.036)); d = min(d, bola(x, y, z, c[0], c[1], 0.040, 0.0095)); d = min(d, bola(x, y, z, c[0], c[1], -0.040, 0.0095))
    for i in range(10): q = i * 0.6283 + 0.3; d = une(d, huevo(x, y, abs(z), math.cos(q) * (R0 + 0.006), math.sin(q) * (R0 + 0.006), 0.0205, 0.0070, 0.0070, 0.0062), 0.0015)
    u = math.sqrt((x - R0 - 0.022) ** 2 + (z + 0.012) ** 2) - 0.0200; d = une(d, math.sqrt(u * u + y * y) - 0.0072, 0.006); return d + 0.0014 * ruido(x * 70, y * 70, z * 70) + 0.0007 * ruido(x * 190, y * 190, z * 190)
KM = 1.42; DEDOS = ['pulgar', 'indice', 'medio', 'anular', 'menique']; LARGO = {'indice': (0.054, 0.036, 0.030), 'medio': (0.060, 0.040, 0.032), 'anular': (0.056, 0.037, 0.030), 'menique': (0.045, 0.029, 0.026)}
def mano_huesos(dobla, abre, pulgar):
    """La mano derecha que cuelga (hacia -Z, la palma a +Y, el pulgar a +X): 5 dedos x 4 puntos."""
    J = np.zeros((5, 4, 3)); J[0] = pulgar
    for i, d in enumerate(DEDOS[1:]):
        J[i + 1, 0] = ((0.0290, 0.0100, -0.0100, -0.0285)[i], (-0.002, -0.0055, -0.0035, 0.001)[i], (-0.086, -0.090, -0.086, -0.078)[i]); a = 0.0; p = J[i + 1, 0].copy(); q = math.radians(abre[i])
        for k in range(3): a += math.radians(dobla[i][k]); v = np.array([math.sin(q) * math.cos(a), math.sin(a), -math.cos(q) * math.cos(a)]); p = p + v / np.linalg.norm(v) * LARGO[d][k]; J[i + 1, k + 1] = p
    return J
MANO = dict(f=(0.20, -0.16, -0.97), palma=(-0.80, 0.45, -0.30), dobla=[(6, 14, 10), (12, 18, 12), (18, 24, 14), (24, 28, 16)], abre=(10, 3, -5, -13), pulgar=((0.021, 0.004, -0.024), (0.046, 0.010, -0.056), (0.058, 0.016, -0.092), (0.062, 0.024, -0.122)))
@njit(cache=True, fastmath=True)
def _falange(x, y, z, ax, ay, az, bx, by, bz, ra, rb):
    dx, dy, dz = bx - ax, by - ay, bz - az; L = dx * dx + dy * dy + dz * dz; t = min(1.0, max(0.0, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / L)); e = min(t, 1 - t) * math.sqrt(L); return math.sqrt((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 + (z - az - dz * t) ** 2) - (ra + (rb - ra) * t) * (1 - 0.13 * math.sin(math.pi * t)) + 0.0006 * math.exp(-(e / 0.0022) ** 2)
def campo_mano(J, A):
    J = J.copy(); ax, ay, az = (float(q) * 0.12 for q in np.asarray(A) / np.linalg.norm(A))
    @njit(fastmath=True)
    def mano(x, y, z):
        d = hueso(x, y, z, ax, ay, az, 0.0, 0.0, 0.0, 0.0165, 0.0150); d = une(d, bola(x, y, z, -0.0135, -0.0060, 0.004, 0.0085), 0.008)
        for i in range(1, 5): b = J[i, 0]; d = une(d, hueso(x, y, z, b[0] * 0.42, 0.0020, -0.010, b[0], b[1] + 0.0020, b[2], 0.0118, 0.0084), 0.010); d = une(d, hueso(x, y, z, b[0] * 0.45, -0.0118, -0.010, b[0], b[1] - 0.0080, b[2] + 0.004, 0.0026, 0.0032), 0.004)
        d = une(d, hueso(x, y, z, 0.010, 0.006, -0.016, J[0, 1, 0], J[0, 1, 1], J[0, 1, 2], 0.0125, 0.0092), 0.014)
        for i in range(5):
            g = 1.0 if i else 1.10
            for k in range(3):
                a, b = J[i, k], J[i, k + 1]; r0 = (0.0074, 0.0066, 0.0058)[k] * g; r1 = (0.0066, 0.0058, 0.0036)[k] * g; e = _falange(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], r0, r1)
                if k < 2: e = une(e, bola(x, y, z, b[0], b[1], b[2], (0.0086, 0.0074)[k] * g), 0.005)
                if k == 2: l = math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2); vx, vy, vz = (b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l; e = une(e, hueso(x, y, z, a[0] + vx * l * 0.72, a[1] + vy * l * 0.72 - 0.0022, a[2] + vz * l * 0.72, b[0] + vx * 0.013, b[1] + vy * 0.013 + 0.001, b[2] + vz * 0.013, 0.0034, 0.0009), 0.0012)   # la uña, larga
                d = une(d, e, 0.0045 if k else 0.007)
            d = une(d, bola(x, y, z, J[i, 0, 0], J[i, 0, 1] - 0.0020, J[i, 0, 2], 0.0104 if i else 0.0088), 0.006)
        return d + 0.0008 * fbm(x * 90, y * 90, z * 60, 3)
    return mano
def marco_mano(f_, palma):
    z = -np.asarray(f_, float); z /= np.linalg.norm(z); y = np.asarray(palma, float); y = y - z * (y @ z); y /= np.linalg.norm(y); return np.stack([np.cross(y, z), y, z], 1)
def mano(tris, h):
    """La mano izquierda en su lugar (se modela la derecha y se espeja). Devuelve la pieza y las coyunturas en el mundo."""
    w = _M * [-1, 1, 1]; e = _C * [-1, 1, 1]; Rm = marco_mano(np.array(MANO['f']) * [-1, 1, 1], np.array(MANO['palma']) * [-1, 1, 1]); J = mano_huesos(MANO['dobla'], MANO['abre'], MANO['pulgar']); A = Rm.T @ (e - w); A /= np.linalg.norm(A); fn = campo_mano(J, A); P = np.concatenate([J.reshape(-1, 3), (A * 0.045)[None]]); V, N, T = malla_sdf(fn, (P.min(0) - 0.024, P.max(0) + 0.024), h, tris)
    return Pieza('mano_d', V * KM, N, T, 0, uv=V[:, [0, 2]]).mover(Rm, w, 1.0).espejo('mano_i'), (J * KM @ Rm.T + w) * [-1, 1, 1]
# ------------------------------------------------------------------ las cadenas de los brazos: un aro de eslabones bajo el codo, un tramo flojo por afuera hasta el grillete, y la que cuelga y arrastra
KG = 1.12; GR = _C + EA * LA * 0.845; MG = base(EA, (0.75, -0.55, 0.35))   # el grillete: dónde va y su marco (la oreja a +X)
PASO, NE = 0.0660, 17; OREJA = GR + MG @ (np.array([0.052 + 0.022 + 0.014, 0, -0.012 - 0.016]) * KG)   # de dónde cuelga la cadena larga
def cadena_brazo():
    L = []; M2 = base(EA, (1, 0, 0)); c0 = _C + EA * LA * 0.10
    for i in range(10):
        q = 2 * math.pi * i / 10; o = M2 @ [math.cos(q), math.sin(q), 0]; r = 0.0465; t = M2 @ [-math.sin(q), math.cos(q), 0.12 * math.sin(q)]; g = math.radians(35 if i % 2 else -50); b = np.cross(t, o); L.append(eslabon(c0 + o * r + EA * 0.010 * math.cos(q * 2), t, o * math.cos(g) + b * math.sin(g), 0.0400, 0.0270, 0.0052, 5, 10, i)[:3] + (i / 10,))
    a = c0 + M2 @ [0.050, -0.012, 0.0]; b = GR + MG @ [0.050 * KG, 0.012, 0.048 * KG]; o = np.array([0.86, -0.30, 0.35]); u = np.linspace(0, 1, 60)[:, None]; P = a + (b - a) * u + o * 0.050 * np.sin(math.pi * u) + np.array([0, 0, -0.022]) * np.sin(math.pi * u) ** 2; C, T = por_curva(P, 0.0300)
    for i, (c, t) in enumerate(zip(C, T)): n = np.cross(t, [0, 1, 0]) if i % 2 else np.array([0, 1.0, 0]); L.append(eslabon(c, t, n + 0.25 * o, 0.0430, 0.0270, 0.0052, 5, 10, 30 + i)[:3] + (((i * 0.618) % 1),))
    return junta(L), len(L)
def cadena_larga():
    """En reposo cuelga derecha de la oreja; cada eslabón es un hueso (la física la dobla y la arrastra)."""
    L = [];
    for i in range(NE): L.append(eslabon(OREJA - [0, 0, PASO * (i + 0.5)], np.array([0, 0, -1.0]), np.array([1.0, 0, 0]) if i % 2 else np.array([0, 1.0, 0]), 0.0960, 0.0600, 0.0118, 6, 12, 60 + i)[:3] + (((i * 0.618) % 1),))
    return L

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'cabeza'; os.makedirs(SAL, exist_ok=True); import ver
    def mira(L, sal, vistas, tam=(560, 660), **k):
        from PIL import Image; I = []
        for i, (oj, mi) in enumerate(vistas): ver.foto(L, f'{SAL}/_v{i}.png', ojo=oj, mira=mi, tam=tam, **k); I.append(Image.open(f'{SAL}/_v{i}.png').convert('RGB'))
        O = Image.new('RGB', (sum(i.width for i in I), I[0].height)); x = 0
        for i in I: O.paste(i, (x, 0)); x += i.width
        O.save(sal)
    CHICA = [((-0.7, -0.9, 0.8), (0.92, 1.0, 0.95), 8, 0.22), ((0.8, 0.5, 0.5), (0.4, 0.9, 0.8), 6, 0.3), ((0.9, -0.9, -0.2), (0.5, 0.7, 0.9), 1.2, 0.5)]
    if q == 'cabeza':
        V, N, T = malla_sdf(cabeza, ((-0.095, -0.125, -0.225), (0.095, 0.115, 0.120)), 0.0014, 90000); b = np.array([_boca(abs(p[0]) * 100, p[2] * 100) for p in V]); la = (np.clip((b[:, 2] - b[:, 0]) / 0.25 + 0.5, 0, 1) * np.clip((-V[:, 1] * 100 - 4) / 1, 0, 1))[:, None]; col = np.array([[0.34, 0.38, 0.35]]) * (1 - la) + np.array([[0.20, 0.11, 0.10]]) * la
        L = [(V, N, T, col, 0, 0.42)]
        for fn, c, co, a in ((dientes_a, ((-0.03, -0.075, -0.062), (0.03, -0.035, -0.032)), (0.42, 0.38, 0.28), 0.3), (dientes_b, ((-0.03, -0.065, -0.118), (0.03, 0.0, -0.085)), (0.24, 0.10, 0.09), 0.3), (corona, CAJA_CO, (0.46, 0.45, 0.36), 0.6)): v, n, t = malla_sdf(fn, c, 0.0009 if fn is not corona else 0.0018, 60000); print(len(t)); L.append((v, n, t, co, 0, a))
        mira(L, f'{SAL}/cabeza.png', [((0.0, -1.10, 0.0), (0, 0, 0.0)), ((-0.62, -0.95, -0.35), (0, 0, 0.0)), ((-0.8, -0.8, 0.9), (0, 0, 0.02))], lente=85, muestras=16, luces=CHICA)
    if q == 'bronce':
        (V, T, U, C), (W, T2, U2), (B, T3, U3) = campana(); co = np.array([[0.05, 0.22, 0.17]]) * (1 - C[:, None]) + np.array([[0.13, 0.12, 0.09]]) * C[:, None]; L = [(V, f.normales_malla(V, T), T, co, 0, 0.6), (W, f.normales_malla(W, T2), T2, (0.04, 0.13, 0.09), 0, 0.7), (B, f.normales_malla(B, T3), T3, (0.04, 0.14, 0.11), 0, 0.5)]
        v, t, u, b = percebes(); L.append((v, f.normales_malla(v, t), t, (0.24, 0.23, 0.18), 0, 0.8)); v, t, u, b = cadena_campana(); L.append((v, f.normales_malla(v, t), t, (0.03, 0.03, 0.03), 0.6, 0.45)); v, n, t = malla_sdf(badajo, ((-0.09, -0.09, -0.14), (0.09, 0.09, 0.95)), 0.004, 5000); L.append((v, n, t, (0.06, 0.08, 0.06), 0.5, 0.5)); v, t, u, b = musgo(); L.append((v, f.normales_malla(v, t), t, (0.10, 0.16, 0.05), 0, 0.7))
        for k in range(4): v, t, u, b, *_ = anemona(k); c = np.array([[0.30, 0.10, 0.09]]) * (1 - u[:, 1:]) + np.array([[0.36, 0.50, 0.34]]) * u[:, 1:]; L.append((v, f.normales_malla(v, t), t, c, 0, 0.5))
        print([len(q[2]) for q in L]); mira(L, f'{SAL}/bronce.png', [((0.3, -2.6, -0.35), (0, 0, 0.42)), ((-1.2, -2.4, 1.9), (0, 0, 0.42)), ((1.5, 2.2, 1.2), (0, 0, 0.42))], tam=(600, 620), lente=70, muestras=16, luces=[((-1.4, -2.0, 2.6), (0.92, 1.0, 0.95), 110, 0.5), ((1.8, 1.4, 1.6), (0.4, 0.9, 0.8), 90, 0.5), ((0, 0, 0.30), (0.4, 1.0, 0.7), 14, 0.1)])
    if q == 'cuerpo':
        PI, HI = (0.34, 0.38, 0.35), (0.035, 0.032, 0.030); V, N, T = malla_sdf(piel_tronco, ((-0.24, -0.13, 1.18), (0.24, 0.13, 1.84)), 0.004, 30000); L = [(V, N, T, PI, 0, 0.45)]; V, N, T = malla_sdf(piel_brazo, ((0.10, -0.10, 0.74), (0.60, 0.12, 1.76)), 0.0030, 30000); L.append((V, N, T, PI, 0, 0.45)); L.append((V * [-1, 1, 1], None, T[:, ::-1], PI, 0, 0.45))
        m, J = mano(14000, 0.0016); L.append((m.V, m.N, m.T, PI, 0, 0.45)); V, N, T = malla_sdf(grillete, ((-0.085, -0.085, -0.06), (0.11, 0.085, 0.06)), 0.0018, 9000); L.append((V @ MG.T * KG + GR, N @ MG.T, T, HI, 0.8, 0.5)); (V, T, U, B), n = cadena_brazo(); L.append((V, f.normales_malla(V, T), T, HI, 0.8, 0.45)); V, T, U, B = junta(cadena_larga()); L.append((V, f.normales_malla(V, T), T, HI, 0.8, 0.45)); print(n, [len(q[2]) for q in L])
        v, n, t = malla_sdf(cabeza, ((-0.095, -0.125, -0.225), (0.095, 0.115, 0.120)), 0.0020, 40000); L.append((v * KC + _p['cabeza'], n, t, PI, 0, 0.45)); (V, T, U, C), _, _ = campana(100, 40); L.append((V + [0, 0, ZL], f.normales_malla(V, T), T, (0.05, 0.22, 0.17), 0, 0.6))
        mira(L, f'{SAL}/cuerpo.png', [((-0.3, -4.6, 1.2), (0, 0, 1.12)), ((1.35, -1.1, 1.35), (0.45, 0, 1.0)), ((1.05, -0.55, 0.75), (0.58, -0.05, 0.68))], tam=(560, 700), lente=62, muestras=14, luces=[((-1.4, -2.4, 3.0), (0.95, 1.0, 0.95), 150, 0.5), ((1.8, 1.4, 1.9), (0.4, 0.9, 0.8), 110, 0.5), ((2.2, -1.6, 1.0), (0.7, 0.9, 1.0), 40, 0.5)])
