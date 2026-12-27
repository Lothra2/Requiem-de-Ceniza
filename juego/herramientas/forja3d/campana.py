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
_PC = np.array([( 10.2,    0.6,   -2.6,   0.4,  2.0), (  9.4,    3.6,   -5.4,   3.6,  2.0), (  8.0,    5.9,   -7.6,   5.4,  2.1), (  6.0,    7.40,  -9.0,   6.30, 2.2), (  4.0,    7.95,  -9.5,   6.60, 2.3), (  2.4,    7.95,  -9.5,   6.50, 2.3), (  0.8,    7.55, -9.1,    6.40, 2.3),
                (-1.0,    7.45,  -8.2,   6.25, 2.2), (-2.8,    7.60,  -6.8,   5.85, 2.15), (-4.6,   7.90,  -5.0,   5.35, 2.1), (-6.4,    7.60,  -3.2,   4.85, 2.05), (-8.2,   7.00,  -1.4,   4.30, 2.05), (-9.8,   6.50,   0.3,   3.55, 2.0), (-11.0,   6.15,   1.6,   2.65, 2.0), (-12.0,   5.65,   2.6,   1.75, 2.0), (-12.8,   4.6,    3.0,   0.75,  2.0)])[::-1].copy()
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
    zt = min(max(Z, -12.8), 10.2); a, b, w, n = _corte(zt, 1), _corte(zt, 2), max(_corte(zt, 3), 0.3), _corte(zt, 4); c = b + (a - b) * 0.46; r = (a - c) if F > c else (c - b); r = max(r, 0.3); q = ((X / w) ** n + (abs(F - c) / r) ** n) ** (1 / n); g = math.sqrt(X * X + (F - c) ** 2) + 1e-6; d = (q - 1) * g / max(q, 0.2) if q > 0.05 else -min(w, r)
    e = max(Z - 10.2, -12.8 - Z); return max(d, e) if e < 0 else math.sqrt(max(d, 0.0) ** 2 + e * e)
@njit(cache=True, fastmath=True)
def _g(x, s): return math.exp(-(x / s) ** 2)
@njit(cache=True, fastmath=True)
def _boca(X, Z):
    """La boca abierta en el plano de la cara: distancia a su borde (menos de 0, adentro), si es el labio de arriba (1) o el de abajo (0), y el ancho del labio ahí."""
    a = 1.86; z = Z + 6.95 + 0.46 * min(1.7, (X / a) ** 2); ar = z > 0; b, n = (2.12, 2.25) if ar else (2.36, 2.30); m = 0.0
    if ar: m = 0.13 * _g(X - 0.55, 0.38) - 0.17 * _g(X, 0.30)
    z = z - m * suave(0.6, 1.8, z); q = ((X / a) ** n + (abs(z) / b) ** n) ** (1 / n); g = math.sqrt(X * X + z * z) + 1e-6; s = (q - 1) * g / q if q > 0.05 else -a
    u = suave(-0.7, 0.7, z); co = suave(1.95, 1.0, X * (1 if abs(z) < 1.6 else 0.8)); return s, u, 0.20 + co * (0.46 - 0.14 * u)
@njit(cache=True, fastmath=True)
def _tramo(X, Z, ax, az, bx, bz):
    """Distancia en el plano de la cara a un tramo (los pliegues se dibujan así)."""
    dx, dz = bx - ax, bz - az; t = min(1.0, max(0.0, ((X - ax) * dx + (Z - az) * dz) / (dx * dx + dz * dz))); return math.sqrt((X - ax - dx * t) ** 2 + (Z - az - dz * t) ** 2), t
@njit(cache=True, fastmath=True)
def _parpado(u):
    """El borde del párpado de arriba y el del de abajo (u: de -1 a 1 a lo ancho del ojo)."""
    k = max(0.0, 1 - u * u) ** 0.75; z = -0.40 - 0.20 * (1 - u * u) - 0.13 * u; return z + 0.36 * k, z - 0.29 * k
OJO = (3.10, 4.40, -0.30, 1.50)   # el globo: centro y radio
@njit(cache=True, fastmath=True)
def _cara(x, F, Z):
    """Una mujer ahogada: la quijada que se afina, el mentón chico, el pómulo alto con la mejilla tersa, la nariz fina; la frente lisa con las cejas que suben al medio."""
    X = abs(x); d = _bulto(X, F, Z); fr = suave(2.0, 4.5, F)
    d = une(d, hueso(X, F, Z, 3.0, 6.60, -1.9, 4.70, 4.95, -1.35, 0.24, 0.20), 2.9); d = une(d, hueso(X, F, Z, 4.70, 4.95, -1.35, 5.75, 1.6, -0.5, 0.20, 0.10), 2.6)
    d += (0.62 * _g(X - 4.55, 1.75) * _g(Z + 5.6, 2.9)) * suave(-0.5, 2.5, F); d += 0.45 * _g(X - 6.2, 1.2) * _g(Z - 2.9, 1.9) * _g(F - 3.2, 2.2)
    d = une(d, hueso(X, F, Z, 0.9, 5.2, -11.9, 3.7, 0.4, -8.0, 0.22, 0.42), 1.5); d = une(d, huevo(X, F, Z, 0, 5.72, -11.45, 0.88, 0.78, 0.78), 1.0)
    # la ceja apenas insinuada, con la punta de adentro que sube, y el entrecejo apretado
    zc = 2.25 + 0.70 * suave(2.7, 0.8, X) - 0.075 * max(X - 2.4, 0.0) ** 2; d -= 0.15 * _g(Z - zc, 0.80) * suave(0.2, 1.8, X) * suave(5.9, 4.0, X) * fr; d += 0.11 * _g(X - 0.55 - 0.14 * (Z - 2.2), 0.24) * suave(1.0, 1.9, Z) * suave(4.2, 3.0, Z) * fr
    # la cuenca, honda y ancha, y el ojo: una rendija bajo un párpado pesado que cae desde la ceja (no una bola)
    d = quita(d, huevo(X, F, Z, 3.05, 8.28, 0.46, 2.14, 2.46, 1.46), 0.90); d += 0.40 * _g(X - 1.65, 0.62) * _g(Z - 0.60, 0.95) * fr
    u = (X - 3.10) / 1.48; au = abs(u); zu, zd = _parpado(u); b = huevo(X, F, Z, 3.10, 4.62, 0.05, 1.85, 1.56, 1.72); b -= 0.17 * suave(-0.05, 0.05, Z - zu) * suave(1.15, 0.75, au); d = une(d, b, 0.55)
    if au < 1.3:
        v = suave(1.12, 0.80, au) * suave(4.2, 5.0, F); zp = 1.05 - 0.42 * u * u - 0.12 * u; d += 0.12 * _g(Z - zp, 0.20) * v; zb = -1.62 + 0.42 * u * u + 0.05 * u; d += 0.08 * _g(Z - zb, 0.26) * v; d -= 0.07 * _g(Z - 0.5 * (zd + zb), 0.22) * v
        d = quita(d, max(Z - zu, zd - Z, abs(X - 3.10) - 1.50, 4.30 - F), 0.045)
    # la nariz: fina, de lomo derecho, la punta blanda y las aletas chicas
    d = une(d, hueso(X, F, Z, 0, 6.45, 1.9, 0, 7.45, -2.4, 0.70, 1.22), 0.9); d = une(d, hueso(X, F, Z, 0, 7.40, 1.6, 0, 8.45, -0.50, 0.36, 0.40), 0.75); d = une(d, hueso(X, F, Z, 0, 8.45, -0.50, 0, 9.02, -2.08, 0.38, 0.38), 0.65); d = une(d, huevo(X, F, Z, 0, 9.02, -2.36, 0.52, 0.58, 0.48), 0.60)
    d = une(d, huevo(X, F, Z, 0.98, 8.10, -2.72, 0.38, 0.95, 0.52), 0.55); d = quita(d, huevo(X, F, Z, 0.56, 8.30, -3.24, 0.31, 0.72, 0.42), 0.16); q, t = _tramo(X, Z, 1.10, -2.05, 1.52, -2.75); d += 0.09 * _g(q, 0.20) * suave(5.8, 6.8, F)
    # lo que estira el canto: apenas un surco de la aleta a la comisura
    q1, t1 = _tramo(X, Z, 1.70, -2.95, 2.72, -5.3); q2, t2 = _tramo(X, Z, 2.72, -5.3, 2.86, -8.3); q = min(q1, q2); d += 0.13 * _g(q, 0.36) * suave(-8.6, -6.8, Z) * fr
    d += 0.09 * _g(X, 0.28) * suave(-3.6, -4.0, Z) * suave(-5.1, -4.7, Z) * fr; d += 0.26 * _g(Z + 10.35 + 0.05 * X * X, 0.50) * suave(2.4, 0.8, X) * fr
    # la boca: los labios, de borde limpio, más finos en la comisura, y el hueco
    s, ar, an = _boca(X, Z); k = min(1.0, max(0.0, (s + 0.08) / (an + 0.08))); al = (0.31 - 0.10 * ar) * suave(0.2, 0.6, an) + 0.04; co = math.sin(math.pi * k ** 0.62) if s > -0.08 else 0.0
    d -= al * co * fr; h = max(s, 3.4 - F); h = une(h, huevo(X, F, Z, 0, 2.9, -7.3, 2.40, 3.8, 3.0), 0.4); return quita(d, h, 0.20)
@njit(cache=True, fastmath=True)
def _cuello(x, F, Z):
    """Largo y liso: dos tendones claros que bajan en V de la oreja a la clavícula, y el hueco de la garganta entre los dos."""
    X = abs(x); d = hueso(X, F, Z, 0, -1.5, -5.5, 0, -2.9, -21.0, 4.55, 5.15); d = une(d, huevo(X, F, Z, 0, 2.05, -15.2, 0.95, 0.95, 2.0), 1.6)   # el cuello lleno, con la nuez apenas
    d = quita(d, hueso(X, F, Z, 2.45, 3.75, -12.6, 1.95, 3.35, -19.0, 0.80, 0.95), 1.3); t = hueso(X, F, Z, 5.05, -2.9, -4.4, 3.90, 0.62, -13.0, 0.92, 0.80); t = une(t, hueso(X, F, Z, 3.90, 0.62, -13.0, 1.22, 2.12, -21.8, 0.80, 0.66), 0.5); d = une(d, t, 0.55)
    return quita(d, huevo(X, F, Z, 0, 3.7, -20.9, 1.10, 2.30, 2.2), 0.8)
KC = 1.28   # la cabeza va más grande que la de verdad: tiene que leerse desde arriba
@njit(cache=True, fastmath=True)
def cabeza(x, y, z):
    X, F, Z = x * 100, -y * 100, z * 100; d = une(_cara(X, F, Z), _cuello(X, F, Z), 1.7)
    n = fbm(X * 0.55, F * 0.55, Z * 0.55, 4); return (d + 0.026 * n + 0.012 * ruido(X * 1.9 + n, F * 1.9, Z * 1.9) + 0.004 * ruido(X * 5, F * 5, Z * 5)) * 0.01
# ------------------------------------------------------------------ adentro de la boca: los dientes (los de abajo y la lengua van con la quijada) y la corona de coral de hueso
@njit(cache=True, fastmath=True)
def _arco(X, F, Z, zr, zp, f0, rx, rf, n, pa, an):
    """Una fila de dientes: de la raíz `zr` a la punta `zp`; cada uno con su ancho, su largo y su torcedura."""
    d = 9.0; sg = 1.0 if zp > zr else -1.0
    for i in range(n):
        a = (i + 0.5) * pa; w = an * (1.10 if i == 0 and sg < 0 else 0.90 if i == 1 else 1.0); cx, cf = rx * math.sin(a), f0 + rf * math.cos(a); q = a + 0.10 * math.sin(i * 2.7 + zr); u = (X - cx) * math.cos(q) - (F - cf) * math.sin(q); v = (X - cx) * math.sin(q) + (F - cf) * math.cos(q); z1 = zp - sg * 0.16 * abs(math.sin(i * 1.9 + 0.6 * sg)); t = min(1.0, max(0.0, (Z - zr) / (z1 - zr))); w *= 0.80 + 0.20 * t; g = 0.26 - 0.13 * t; d = min(d, caja(u, v, Z, 0, 0, 0.5 * (zr + z1), w, g, abs(z1 - zr) * 0.5, 0.12))
    return d
@njit(cache=True, fastmath=True)
def dientes_a(x, y, z): X, F, Z = abs(x) * 100, -y * 100, z * 100; d = _arco(X, F, Z, -4.0, -5.72, 4.30, 2.16, 2.75, 6, 0.272, 0.292); q = math.sqrt((X / 2.16) ** 2 + ((F - 4.35) / 2.75) ** 2); return min(d, max(abs(q - 1) * 2.6 - 0.44, abs(Z + 4.25) - 0.80, 4.0 - F)) * 0.01
@njit(cache=True, fastmath=True)
def dientes_b(x, y, z):
    X, F, Z = abs(x) * 100, -y * 100, z * 100; d = _arco(X, F, Z, -10.0, -8.86, 2.65, 1.72, 2.55, 6, 0.245, 0.212); q = math.sqrt((X / 1.72) ** 2 + ((F - 2.75) / 2.55) ** 2); d = min(d, max(abs(q - 1) * 2.2 - 0.30, abs(Z + 9.95) - 0.38, 2.6 - F))
    l = huevo(X, F, Z, 0, 2.55, -8.40, 1.40, 2.60, 1.06) + 0.17 * math.exp(-(X / 0.24) ** 2) + 0.05 * ruido(X * 3.4, F * 3.4, Z * 3.4); return min(d, l) * 0.01
# las puntas de la corona: (giro desde la frente, cuánto se echa afuera, largo, grueso abajo, grueso en la punta) en grados y centímetros
PUNTAS = [(7, 9, 13.6, 1.55, 0.40), (-25, 17, 9.4, 1.10, 0.27), (-54, 26, 13.0, 1.50, 0.38), (-82, 38, 7.4, 1.05, 0.27), (-106, 46, 13.0, 1.48, 0.36), (-137, 61, 12.6, 1.42, 0.34), (-164, 66, 8.6, 1.08, 0.28), (167, 62, 11.6, 1.35, 0.34), (139, 58, 8.4, 1.08, 0.28), (111, 47, 12.8, 1.48, 0.36), (83, 38, 8.0, 1.05, 0.27), (56, 27, 12.0, 1.42, 0.36), (32, 17, 7.6, 1.02, 0.26)]
CX, CF, CC = 7.95, 9.45, -0.95   # el aro: medio ancho, medio largo y dónde queda su centro
def _aro(a, dr, dz):
    """Un punto del aro: giro, cuánto hacia afuera y cuánto hacia arriba de su medio."""
    return np.array([(CX + dr) * math.sin(a), CC + (CF + dr) * math.cos(a), 6.85 - 2.2 * (1 - math.cos(a)) * 0.5 + dz])
def _coral():
    """Todo lo que asoma del aro, como huesos (a, b, ra, rb): la trenza de raíces de la base; cada punta en seis tramos que se doblan, gruesa abajo y fina arriba, con sus raíces y sus muñones."""
    R = np.random.default_rng(66); S = []; T = 2 * math.pi
    for h in range(4):   # la trenza: cuatro raíces que se cruzan alrededor del aro, cada una con su grueso; entre una y otra quedan los huecos
        n = 60; f1 = h * T / 4; gr = R.uniform(0.36, 0.56); w = 9 if h % 2 else -8; P = [_aro(T * i / n, 0.62 * math.cos(w * T * i / n + f1) + R.uniform(-0.08, 0.08), 1.42 * math.sin(w * T * i / n + f1) - 0.30 + R.uniform(-0.12, 0.12)) for i in range(n)]
        for i in range(n): r = gr * (1 + 0.28 * math.sin(i * 1.7 + h)); S.append((*P[i], *P[(i + 1) % n], r, gr * (1 + 0.28 * math.sin((i + 1) % n * 1.7 + h))))
    for th, inc, la, r0, r1 in PUNTAS:
        la, r0, r1 = la * 0.86, r0 * 1.17, r1 * 1.12; a = math.radians(th); af = np.array([math.sin(a), math.cos(a), 0]); up = np.array([0, 0, 1.0]); la_ = np.cross(up, af); p = _aro(a, 0.0, 0.1); tw = R.uniform(-0.16, 0.16); n = 6; P = [p]; rr = [r0 * 1.18]
        for k in range(n):
            t = (k + 0.5) / n; q = math.radians(inc * (1.20 - 0.45 * t)); d = up * math.cos(q) + af * math.sin(q) + la_ * (tw * math.sin(t * 5 + th) + R.uniform(-0.08, 0.08)); d /= np.linalg.norm(d); p = p + d * la / n; P.append(p); rr.append((r1 + (r0 - r1) * (1 - (k + 1) / n) ** 1.25) * R.uniform(0.90, 1.12))
        for k in range(n): S.append((*P[k], *P[k + 1], rr[k], rr[k + 1]))
        for sg in (-1, 1):   # las raíces con que se agarra al aro
            b = a + sg * R.uniform(0.15, 0.24); g = P[1] * 0.45 + P[2] * 0.55; m = _aro(b, 0.1, -0.4); c = 0.5 * (g + m) + [0, 0, -0.75]; S.append((*g, *c, r0 * 0.36, r0 * 0.24)); S.append((*c, *m, r0 * 0.24, r0 * 0.34))
        b = P[-1]; d = (P[-1] - P[-2]) / np.linalg.norm(P[-1] - P[-2]); S.append((*(b - la_ * r1 * 0.4), *(b + la_ * r1 * 0.9 + d * 0.30), r1 * 1.15, r1 * 0.85))   # la punta, con su nudo
        for k in range(int(3 + la * 0.30)):
            t = R.uniform(0.18, 0.95); j = min(int(t * n), n - 1); g = P[j] + (P[j + 1] - P[j]) * (t * n - j); an = R.uniform(0, 6.283); v = la_ * math.cos(an) + np.cross(up, la_) * math.sin(an) * 0.8 + up * R.uniform(0.2, 0.9); v /= np.linalg.norm(v); l = R.uniform(0.45, 1.05) + rr[j]; rg = R.uniform(0.20, 0.32) * (0.7 + 0.3 * r0); S.append((*g, *(g + v * l), rg * 1.6, rg * 0.8))
    return np.array(S)
_CO = _coral()
def _ojos():
    """(giro, alto, medio ancho, medio alto): uno grande entre cada par de puntas y otro más chico al pie de cada una."""
    R = np.random.default_rng(5); L = []; g = sorted(math.radians(p[0]) % (2 * math.pi) for p in PUNTAS); n = len(g)
    for i in range(n): b = g[(i + 1) % n] + (2 * math.pi if i == n - 1 else 0); m = 0.5 * (g[i] + b); L.append((m + R.uniform(-0.03, 0.03), R.uniform(0.35, 0.95), R.uniform(0.55, 0.85), R.uniform(0.60, 0.95))); L.append((g[i] + R.uniform(-0.12, 0.12), R.uniform(-0.75, -0.35), R.uniform(0.38, 0.62), R.uniform(0.34, 0.60))); L.append((m + R.uniform(-0.09, 0.09), R.uniform(-1.15, -0.85), R.uniform(0.28, 0.48), R.uniform(0.24, 0.42)))
    return np.array(L)
_OJ = _ojos()
@njit(cache=True, fastmath=True)
def corona(x, y, z):
    """Coral de hueso: la base es una trenza de raíces con huecos hondos entre medio, y de ahí salen las puntas; cantos en vez de bultos, y pocos poros."""
    X, F, Z = x * 100, -y * 100, z * 100; X += 0.14 * ruido(X * 0.7, F * 0.7, Z * 0.7); F += 0.14 * ruido(X * 0.7 + 9, F * 0.7, Z * 0.7); f0 = F - CC; an = math.atan2(X / CX, f0 / CF); e = 9.0
    for i in range(_CO.shape[0]):
        s = _CO[i]; mx, mf, mz = 0.5 * (s[0] + s[3]) - X, 0.5 * (s[1] + s[4]) - F, 0.5 * (s[2] + s[5]) - Z
        if mx * mx + mf * mf + mz * mz < 22.0: e = une(e, hueso(X, F, Z, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7]), 0.30)
    zb = 6.85 - 2.2 * (1 - f0 / (CF * math.sqrt((X / CX) ** 2 + (f0 / CF) ** 2) + 1e-6)) * 0.5
    if abs(Z - zb) < 4 and e < 2:   # los huecos entre raíz y raíz: ojos hondos y desparejos que atraviesan el aro
        for i in range(_OJ.shape[0]): o = _OJ[i]; da = math.atan2(math.sin(an - o[0]), math.cos(an - o[0])) * 8.6; e = quita(e, (math.sqrt((da / o[2]) ** 2 + ((Z - zb - o[1] - 0.25 * da) / o[3]) ** 2) - 1) * min(o[2], o[3]), 0.12)
    # las vetas: surcos a lo largo, con el lomo vivo entre uno y otro
    if e < 1.0:
        a = ruido(X * 1.25 + 0.5 * ruido(X * 0.5, F * 0.5, Z * 0.5), F * 1.25, Z * 0.34); b = ruido(X * 2.7, F * 2.7, Z * 0.8 + 3.0); e += 0.34 * (abs(a) - 0.16) + 0.15 * (abs(b) - 0.16) + 0.05 * fbm(X * 1.6, F * 1.6, Z * 1.1, 3); c, _, h = celdas(X * 0.95, F * 0.95, Z * 0.75, 9); e += 0.22 * suave(0.30, 0.12, c) * suave(0.72, 0.90, h)
    return e * 0.0085
CAJA_CO = ((-0.215, -0.175, 0.020), (0.215, 0.235, 0.230))

# ------------------------------------------------------------------ la campana mayor (z = 0 en el labio): perfil de campana de verdad, golpeada por el mar; por dentro, el badajo
#                  alto    radio
_PB = np.array([(-0.004, 0.556), (0.002, 0.563), (0.010, 0.566), (0.026, 0.560), (0.046, 0.547), (0.070, 0.533), (0.110, 0.508), (0.165, 0.480), (0.240, 0.447), (0.340, 0.418), (0.460, 0.396), (0.590, 0.378), (0.710, 0.360), (0.790, 0.343), (0.850, 0.318), (0.895, 0.282), (0.925, 0.236), (0.945, 0.180), (0.955, 0.120)]) * [1, 0.87]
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
            else: h = -(0.024 + 0.012 * suave(0.16, 0.02, z)) + 0.0045 * ruido(math.sin(a) * 6, math.cos(a) * 6, z * 11) + 0.0065 * suave(0.2, 0.6, ruido(math.sin(a) * 3 + 7, math.cos(a) * 3, z * 5)) * ruido(math.sin(a) * 15, math.cos(a) * 15, z * 30)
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
    m = na; o = V.reshape(na, nz, 3)[:, 0]; a = np.arange(m) * 2 * math.pi / m; ri = radio(0.0) - 0.035; L = np.stack([o + (np.stack([np.sin(a) * ri, -np.cos(a) * ri, np.full(m, 0.0)], 1) - o) * t + np.array([0, 0, -0.004 * math.sin(math.pi * t)]) for t in (0, 0.25, 0.5, 0.75, 1.0)], 1).reshape(-1, 3); T3 = _cose(m, 5)[:, ::-1]
    # el techo, por fuera y por dentro: sin él, cuando la campana se echa atrás se le ve la luz por arriba (dos ojos blancos)
    tapa = lambda V, T, U, n, na, z: (np.concatenate([V, [[0, 0, z]]]), np.concatenate([T, np.stack([np.arange(na) * n + n - 1, ((np.arange(na) + 1) % na) * n + n - 1, np.full(na, len(V))], 1).astype(np.int32)]), np.concatenate([U, [[0, z]]])); V, T, U = tapa(V, T, U, nz, na, HB + 0.006); C = np.append(C, 0.0); W, T2, U2 = tapa(W, T2, U2, len(zi), int(na * 0.55), 0.915)
    return (V, T, U, C), (W, T2, U2), (L, T3, np.stack([np.repeat(a, 5), np.zeros(m * 5)], 1))
@njit(cache=True, fastmath=True)
def badajo(x, y, z):
    """Colgado de adentro del techo: el vástago, la bola y la cola que asoma bajo el labio."""
    r = math.sqrt(x * x + y * y); d = hueso(x, y, z, 0, 0, 0.90, 0, 0, 0.16, 0.020, 0.032); d = une(d, huevo(x, y, z, 0, 0, 0.040, 0.088, 0.088, 0.112), 0.035); d = une(d, hueso(x, y, z, 0, 0, -0.05, 0, 0, -0.125, 0.034, 0.027), 0.03); d = une(d, math.sqrt((r - 0.038) ** 2 + (z - 0.180) ** 2) - 0.013, 0.010)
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
        s = (0.0095 + 0.0260 * R.uniform() ** 2.4) * (1.0 if z < 0.3 else 0.8); p, m = en_bronce(a, z, -0.004)
        if any(np.linalg.norm(p - q) < (s + t) * 0.80 for q, t in P): continue
        P.append((p, s)); m = m + R.normal(0, 0.22, 3); m /= np.linalg.norm(m); t = np.cross(m, [0.3, 0.1, 1]); t /= np.linalg.norm(t); b = np.cross(m, t); g = 8 if s > 0.017 else 6; h = s * R.uniform(0.75, 1.25); an = R.uniform(0, 6.28); f1 = R.uniform(0.8, 1.2, g); v = []
        for r_, z_ in ((1.05, -0.05), (0.80, 0.55), (0.52, 0.98), (0.36, 0.86), (0.10, 0.35)): q = np.arange(g) * 2 * math.pi / g + an; e = (r_ * s * (1 + (f1 - 1) * (1.2 if r_ > 0.5 else 0.4)))[:, None]; v.append(p + (t * np.cos(q)[:, None] + b * np.sin(q)[:, None]) * e + m * (h * z_ * (1 + 0.16 * (f1[::-1] - 1)))[:, None] if False else p + (t * np.cos(q)[:, None] + b * np.sin(q)[:, None]) * e + m * h * z_)
        v = np.stack(v, 1).reshape(-1, 3); u = np.stack([np.repeat(np.arange(g) / g, 5), np.tile([0, 0.4, 0.75, 0.88, 1.0], g)], 1); L.append((v, _cose(g, 5), u, R.uniform()))
    print(len(L), 'percebes'); return junta(L)
def eslabon(c, t, n, largo, ancho, r, lados=6, vueltas=14, sem=0):
    """Un eslabón: centro, hacia dónde corre, la normal de su plano. Dos medias vueltas y dos tramos rectos de barra gastada."""
    t = t / np.linalg.norm(t); n = n - t * (n @ t); n /= np.linalg.norm(n); b = np.cross(n, t); R = np.random.default_rng(sem); w = ancho / 2 - r; hl = largo / 2 - ancho / 2; m = vueltas // 2; Q = []; lados_ = np.arange(lados) * 2 * math.pi / lados
    for sg in (1, -1):
        for i in range(m):   # media vuelta (los tramos rectos salen solos entre una y otra)
            q = -math.pi / 2 + math.pi * i / (m - 1); u, v = math.cos(q), math.sin(q); ce = (t * (hl + w * u) + b * w * v) * sg; o = (t * u + b * v) * sg; g = r * (1 + 0.07 * R.normal()) * (1 - 0.10 * u); Q.append(c + ce + (o[None] * np.cos(lados_)[:, None] + n[None] * np.sin(lados_)[:, None]) * g)
    V = np.concatenate(Q); vu = len(Q); i, j = np.meshgrid(np.arange(vu), np.arange(lados), indexing='ij'); i, j = i.ravel(), j.ravel(); i1, j1 = (i + 1) % vu, (j + 1) % lados; A, B, C, D = i * lados + j, i1 * lados + j, i1 * lados + j1, i * lados + j1; T = np.concatenate([np.stack([A, B, C], 1), np.stack([A, C, D], 1)]).astype(np.int32)
    return V, T, np.stack([i / vu, j / lados], 1), 0.0
def por_curva(P, paso):
    """Puntos cada `paso` a lo largo de una curva, con su rumbo."""
    P = np.asarray(P, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(1, int(round(s[-1] / paso))); q = (np.arange(n) + 0.5) * s[-1] / n; e = paso * 0.3; en = lambda x: np.stack([np.interp(x, s, P[:, i]) for i in range(3)], 1); T = en(np.minimum(q + e, s[-1])) - en(np.maximum(q - e, 0)); return en(q), T / np.linalg.norm(T, axis=1, keepdims=True)
def cadena_campana():
    """La que la cruza en diagonal: una vuelta entera, alta a su izquierda, y el sobrante que monta encima y cuelga por detrás."""
    a = np.linspace(1.80, 1.80 - 2 * math.pi - 0.42, 420); z = 0.470 + 0.165 * np.sin(a - 0.25) + 0.012 * np.sin(a * 5); so = np.clip((1.80 - 2 * math.pi + 0.18 - a) / 0.22, 0, 1); z = z + 0.050 * so; P = []; N = []
    for q, h, o in zip(a, z, so): p, n = en_bronce(q, h, 0.0); r = radio(h); m = np.array([math.sin(q), -math.cos(q), 0]); P.append(m * (r + 0.029 + 0.028 * o) + [0, 0, h]); N.append(n)
    p1 = P[-1]; m = np.array([math.sin(a[-1]), -math.cos(a[-1]), 0]); lat = np.array([math.cos(a[-1]), math.sin(a[-1]), 0])
    for k in range(1, 40): t = k / 39; h = p1[2] - 0.30 * t ** 1.2; P.append(m * (radio(max(h, 0.05)) + 0.033 + 0.024 * (1 - t)) + lat * 0.05 * math.sin(t * 2) + [0, 0, h]); N.append(m)
    P, N = np.array(P), np.array(N); C, T = por_curva(P, 0.0790); L = []
    from scipy.spatial import cKDTree; ix = cKDTree(P).query(C)[1]
    for i, (c, t) in enumerate(zip(C, T)): n = N[ix[i]]; b = np.cross(t, n); g = math.radians(38 if i % 2 else -52); L.append(eslabon(c, t, n * math.cos(g) + b * math.sin(g), 0.116, 0.073, 0.0142, sem=i)[:3] + ((i * 0.618) % 1,))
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
def musgo(n=110):
    """Los hilachos de alga que chorrean del borde de adentro del labio."""
    R = np.random.default_rng(23); L = []
    for i in range(n):
        g = R.uniform(-math.pi, math.pi) if i % 3 else R.choice([0.12, -0.75, 1.1, 2.2, -2.0]) + R.normal(0, 0.10); la = R.uniform(0.03, 0.13) * (1.35 if i % 3 == 0 else 1.0); an = R.uniform(0.0025, 0.0075) * (1.6 if i % 7 == 0 else 1); r = radio(0.0) - R.uniform(0.015, 0.060); o = np.array([math.sin(g), -math.cos(g), 0]); t = np.array([math.cos(g), math.sin(g), 0]); ns = 5; V = []
        for s in range(ns + 1): u = s / ns; c = o * (r + 0.010 * math.sin(u * 4 + i)) + t * 0.012 * math.sin(u * 5 + i * 2) + [0, 0, 0.012 - la * u]; w = an * (1 - 0.75 * u); V += [c - t * w, c + t * w]
        T = [];
        for s in range(ns): a = s * 2; T += [(a, a + 1, a + 3), (a, a + 3, a + 2)]
        L.append((np.array(V), np.array(T, np.int32), np.stack([np.tile([0, 1.0], ns + 1), np.repeat(np.linspace(0, 1, ns + 1), 2)], 1), R.uniform()))
    return junta(L)

# ------------------------------------------------------------------ el cuerpo (metros, z = 0 el piso): sale del techo de la campana; los brazos, mucho más largos que los de nadie
ZL = 0.25   # a qué alto flota el labio
CRECE = 1.11   # al final, de la cintura para arriba todo crece esto (la cara y la corona tienen que mandar sobre el bronce)
_p = dict(pelvis=(0, 0.012, 1.215), lomo=(0, 0.014, 1.330), pecho=(0, 0.020, 1.490), cuello=(0, 0.026, 1.735), cabeza=(0, 0.018, 1.985), hombro=(0.178, 0.016, 1.668), codo=(0.332, 0.046, 1.206), mano=(0.492, -0.044, 0.768)); _p = {k: np.array(v, float) for k, v in _p.items()}
_H, _C, _M = _p['hombro'], _p['codo'], _p['mano']; LA = float(np.linalg.norm(_M - _C)); EA = (_M - _C) / LA
@njit(cache=True, fastmath=True)
def tronco(x, y, z):
    X = abs(x); d = huevo(X, y, z, 0, 0.016, 1.500, 0.130, 0.092, 0.180); d = une(d, huevo(X, y, z, 0, 0.012, 1.605, 0.142, 0.078, 0.095), 0.05); d = une(d, hueso(X, y, z, 0.03, 0.022, 1.690, _H[0], _H[1], _H[2] + 0.004, 0.040, 0.043), 0.045); d = une(d, huevo(X, y, z, 0, 0.014, 1.290, 0.108, 0.080, 0.150), 0.05)
    d = une(d, huevo(X, y, z, 0.060, -0.056, 1.515, 0.052, 0.044, 0.056), 0.045); d = une(d, hueso(X, y, z, 0.03, 0.044, 1.790, 0.135, 0.030, 1.705, 0.030, 0.024), 0.05); d = une(d, hueso(X, y, z, 0.017, -0.050, 1.692, 0.148, -0.008, 1.712, 0.0085, 0.0075), 0.012)
    return quita(d, huevo(X, y, z, 0.075, -0.052, 1.725, 0.045, 0.022, 0.018), 0.02)
@njit(cache=True, fastmath=True)
def brazo(x, y, z):   # el izquierdo; el otro es su espejo
    H, C, M = _H, _C, _M; d = huevo(x, y, z, H[0] + 0.004, H[1], H[2] - 0.016, 0.058, 0.060, 0.070); d = une(d, hueso(x, y, z, H[0], H[1], H[2] - 0.02, C[0], C[1], C[2], 0.049, 0.0385), 0.03); b = 0.64
    d = une(d, hueso(x, y, z, H[0] * 0.75 + C[0] * 0.25, H[1] - 0.013, H[2] * 0.75 + C[2] * 0.25, H[0] * (1 - b) + C[0] * b, C[1] * b + H[1] * (1 - b) - 0.013, H[2] * (1 - b) + C[2] * b, 0.041, 0.034), 0.03)
    d = une(d, bola(x, y, z, C[0], C[1], C[2], 0.0405), 0.03); d = une(d, bola(x, y, z, C[0] + 0.004, C[1] + 0.029, C[2] + 0.004, 0.0185), 0.022); d = une(d, hueso(x, y, z, C[0], C[1], C[2], M[0], M[1], M[2], 0.0405, 0.0255), 0.025)
    d = une(d, hueso(x, y, z, C[0] * 0.92 + M[0] * 0.08 + 0.010, C[1] * 0.92 + M[1] * 0.08, C[2] * 0.92 + M[2] * 0.08, C[0] * 0.55 + M[0] * 0.45 + 0.006, C[1] * 0.55 + M[1] * 0.45, C[2] * 0.55 + M[2] * 0.45, 0.038, 0.030), 0.03)
    return une(d, bola(x, y, z, M[0] + 0.012, M[1] + 0.012, M[2] + 0.016, 0.0165), 0.012)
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
KM = 1.50; DEDOS = ['pulgar', 'indice', 'medio', 'anular', 'menique']; LARGO = {'indice': (0.054, 0.036, 0.030), 'medio': (0.060, 0.040, 0.032), 'anular': (0.056, 0.037, 0.030), 'menique': (0.045, 0.029, 0.026)}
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
KG = 1.36; GR = _C + EA * LA * 0.845; MG = base(EA, (0.30, -1.0, 0.0))   # el grillete: dónde va y su marco (la oreja a +X)
PASO, NE = 0.0660, 17; OREJA = GR + MG @ (np.array([0.052 + 0.022 + 0.014, 0, -0.012 - 0.016]) * KG)   # de dónde cuelga la cadena larga
def cadena_brazo():
    L = []; M2 = base(EA, (1, 0, 0)); c0 = _C + EA * LA * 0.10
    for i in range(10):
        q = 2 * math.pi * i / 10; o = M2 @ [math.cos(q), math.sin(q), 0]; r = 0.0560; t = M2 @ [-math.sin(q), math.cos(q), 0.12 * math.sin(q)]; g = math.radians(35 if i % 2 else -50); b = np.cross(t, o); L.append(eslabon(c0 + o * r + EA * 0.010 * math.cos(q * 2), t, o * math.cos(g) + b * math.sin(g), 0.0470, 0.0310, 0.0060, 5, 10, i)[:3] + (i / 10,))
    a = c0 + M2 @ [0.060, -0.012, 0.0]; b = GR + M2 @ [0.052 * KG, 0.006, 0.050 * KG]; o = np.array([0.86, -0.30, 0.35]); u = np.linspace(0, 1, 60)[:, None]; P = a + (b - a) * u + o * 0.050 * np.sin(math.pi * u) + np.array([0, 0, -0.022]) * np.sin(math.pi * u) ** 2; C, T = por_curva(P, 0.0345)
    for i, (c, t) in enumerate(zip(C, T)): n = np.cross(t, [0, 1, 0]) if i % 2 else np.array([0, 1.0, 0]); L.append(eslabon(c, t, n + 0.25 * o, 0.0480, 0.0310, 0.0060, 5, 10, 30 + i)[:3] + (((i * 0.618) % 1),))
    return junta(L), len(L)
def cadena_larga():
    """En reposo cuelga derecha de la oreja; cada eslabón es un hueso (la física la dobla y la arrastra)."""
    L = [];
    for i in range(NE): L.append(eslabon(OREJA - [0, 0, PASO * (i + 0.5)], np.array([0, 0, -1.0]), np.array([1.0, 0, 0]) if i % 2 else np.array([0, 1.0, 0]), 0.0960, 0.0600, 0.0118, 6, 12, 60 + i)[:3] + (((i * 0.618) % 1),))
    return L

def huevo_l(V): X, F, Z = np.abs(V[:, 0]) * 100, -V[:, 1] * 100, V[:, 2] * 100; return (np.sqrt((X / 1.40) ** 2 + ((F - 2.55) / 2.60) ** 2 + ((Z + 8.40) / 1.06) ** 2) - 1) * 0.0106   # la lengua
@njit(cache=True, fastmath=True)
def cuero(x, y, z):
    """El casco de algas pegado al cráneo, peinado hacia abajo: lo que se ve entre las cintas y por dentro de la corona."""
    X, F, Z = x * 100, -y * 100, z * 100; an = math.atan2(X, F + 0.9); c = math.cos(an); zb = -9.5 + 15.8 * suave(0.20, 0.86, c); d = _bulto(abs(X), F, Z) - 0.62 - 0.17 * math.sin(an * 34 + 5 * ruido(X * 0.35, F * 0.35, Z * 0.18)) - 0.12 * ruido(X * 2.6, F * 2.6, Z * 0.4); return max(d, zb - Z) * 0.0085
# ------------------------------------------------------------------ todo junto y al juego
FINO = dict(cab=(0.0011, 52000), cor=(0.0015, 27000), camp=(156, 62), tron=(0.0045, 7000), bra=(0.0032, 7000), man=(0.0017, 6500), gri=(0.0018, 3800), per=170); BOCETO = dict(cab=(0.0014, 38000), cor=(0.0020, 22000), camp=(140, 54), tron=(0.0055, 5000), bra=(0.0040, 5000), man=(0.0020, 5200), gri=(0.0022, 3000), per=170)
def armar(prev=True):
    import campana_tela as kt; Q_ = BOCETO if prev else FINO; L = []; H = _p['cabeza']; Z0 = np.array([0, 0, ZL]); q = lambda n, V, N, T, m, **o: L.append(Pieza(n, V, N if N is not None else f.normales_malla(V, T), T, m, **{k: np.full(len(V), float(v)) if np.isscalar(v) else v for k, v in o.items()})) or L[-1]
    V, N, T = malla_sdf(cabeza, ((-0.095, -0.125, -0.225), (0.095, 0.115, 0.120)), *Q_['cab']); b = np.array([_boca(abs(p[0]) * 100, p[2] * 100) for p in V]); la = np.clip((b[:, 2] - b[:, 0]) / 0.30 + 0.5, 0, 1) * np.clip(-V[:, 1] * 100 - 4, 0, 1); de = np.array([_bulto(abs(p[0]) * 100, -p[1] * 100, p[2] * 100) for p in V]); ad = np.clip((-0.30 - de) / 0.45, 0, 1) * (np.abs(V[:, 0]) < 0.03) * (V[:, 2] < -0.040) * (V[:, 2] > -0.105) * (V[:, 1] < 0.006); q('cabeza', V * KC + H, N, T, 0, uv=np.stack([np.arctan2(V[:, 0], -V[:, 1]) * 0.09, V[:, 2]], 1), var=la, calor=ad)
    recortar(L[-1], ~((V[:, 2] > 0.068) | ((V[:, 2] > -0.02) & (V[:, 1] > 0.03))))   # lo que siempre tapan el casco de algas y la corona
    ax, az = np.meshgrid(np.linspace(-1.15, 1.15, 25), np.linspace(-0.85, 0.75, 17), indexing='ij'); dv = np.stack([np.sin(ax) * np.cos(az), -np.cos(ax) * np.cos(az), np.sin(az)], -1).reshape(-1, 3); ij = np.arange(25 * 17).reshape(25, 17); a_, b_, c_, d_ = ij[:-1, :-1].ravel(), ij[1:, :-1].ravel(), ij[1:, 1:].ravel(), ij[:-1, 1:].ravel(); To = np.concatenate([np.stack([a_, b_, c_], 1), np.stack([a_, c_, d_], 1)]).astype(np.int32); To = To if (np.cross(dv[To[:, 1]] - dv[To[:, 0]], dv[To[:, 2]] - dv[To[:, 0]]) * dv[To[:, 0]]).sum() > 0 else To[:, ::-1]   # el globo de cada ojo (lo que puede asomar)
    for l, sx in (('i', 1), ('d', -1)): Ve = (np.array([OJO[0] * sx, -OJO[1], OJO[2]]) + dv * OJO[3]) * 0.01; q('ojo_' + l, Ve * KC + H, dv, To, 19, uv=np.stack([Ve[:, 0] * 100 * sx, Ve[:, 2] * 100], 1))
    for n, fn, c, k in (('dientes_a', dientes_a, ((-0.032, -0.078, -0.065), (0.032, -0.036, -0.030)), 0.0), ('dientes_b', dientes_b, ((-0.03, -0.068, -0.112), (0.03, 0.002, -0.076)), 1.0)): V, N, T = malla_sdf(fn, c, 0.0009, 2400); q(n, V * KC + H, N, T, 12, uv=V[:, [0, 2]], calor=np.where((n[-1] == 'b') & (huevo_l(V) < 0.0012), 1.0, 0.0))
    V, N, T = una_pieza(*malla_sdf(corona, CAJA_CO, *Q_['cor'])); q('corona', V * KC + H, N, T, 1, uv=np.stack([np.arctan2(V[:, 0], -V[:, 1]), V[:, 2]], 1), calor=np.clip((V[:, 2] - 0.075) / 0.12, 0, 1)); V, N, T = malla_sdf(cuero, ((-0.095, -0.105, -0.105), (0.095, 0.120, 0.122)), 0.0030, 3600); q('cuero', V * KC + H, N, T, 18, uv=np.stack([np.arctan2(V[:, 0], -V[:, 1]) * 0.08, V[:, 2]], 1)); recortar(L[-1], (N * (V - [0, 0.01, 0.0])).sum(1) > 0)
    # la campana y lo que vive en ella
    (V, T, U, C), (W, T2, U2), (B, T3, U3) = campana(*Q_['camp']); q('campana', V + Z0, None, T, 2, uv=U, calor=C); q('campana_a', W + Z0, None, T2, 3, uv=U2); q('labio', B + Z0, None, T3, 2, uv=U3 + [0, -0.01], calor=0.25); V, T, U, B = percebes(Q_['per']); q('percebes', V + Z0, None, T, 11, uv=U, var=B); V, T, U, B = cadena_campana(); q('cad_campana', V + Z0, None, T, 4, uv=U, var=B, calor=1.0); V, N, T = malla_sdf(badajo, ((-0.115, -0.115, -0.175), (0.115, 0.115, 0.96)), 0.0045, 2200); q('badajo', V + Z0, N, T, 13); V, T, U, B = musgo(); q('musgo', V + Z0, None, T, 16, uv=U, var=B)
    for k in range(4): V, T, U, B, G, p, m = anemona(k); a = q(f'anem{k}', V + Z0, None, T, 10, uv=U, var=B, calor=U[:, 1]); a.sec = G; a.pie = p + Z0; a.nor = m
    # la carne y el hierro
    V, N, T = malla_sdf(piel_tronco, ((-0.24, -0.13, 1.30), (0.24, 0.13, 1.84)), *Q_['tron']); q('tronco', V, N, T, 0, uv=V[:, [0, 2]]); V, N, T = malla_sdf(piel_brazo, ((0.09, -0.11, 0.72), (0.58, 0.13, 1.76)), *Q_['bra']); p = q('brazo_i', V, N, T, 0, uv=V[:, [0, 2]]); L.append(p.espejo('brazo_d')); m, J = mano(Q_['man'][1], Q_['man'][0]); L.append(m); L.append(m.espejo('mano_d'))
    V, N, T = malla_sdf(grillete, ((-0.085, -0.085, -0.06), (0.11, 0.085, 0.06)), *Q_['gri']); p = q('grillete_i', V @ MG.T * KG + GR, N @ MG.T, T, 4, uv=V[:, [0, 2]], calor=0.0); L.append(p.espejo('grillete_d')); (V, T, U, B), _ = cadena_brazo(); p = q('cad_brazo_i', V, None, T, 4, uv=U, var=B, calor=1.0); L.append(p.espejo('cad_brazo_d'))
    ce = cadena_larga(); V, T, U, B = junta(ce); p = q('cad_larga_i', V, None, T, 4, uv=U, var=B, calor=1.0); p.esl = np.repeat(np.arange(len(ce)), [len(c[0]) for c in ce]); r = p.espejo('cad_larga_d'); r.esl = p.esl; L.append(r)
    # la ropa
    Z = np.load(f'{SAL}/tela.npz'); V, T, u = Z['pV'], kt.tri(Z['pQ']), Z['pu']; an = (u[:, 0] - 0.5) * 2 * math.pi; q('tunica', V, None, T, 5, uv=np.stack([u[:, 0] * 1.70, u[:, 1] * kt.largo(an)], 1), var=u[:, 1]); L[-1].g = u; tv = V; m_ = kt.sin_ruedo(V, T, u); recortar(L[-1], m_); L[-1].g = u[np.unique(T[m_[T].all(1)])]; V, T, u = kt.escote(tv); q('escote', V, None, T, 5, uv=np.stack([u[:, 0] * 0.42 + 2.3, u[:, 1] * 0.24], 1), var=0.12 + 0.62 * np.clip((u[:, 1] - 0.80) / 0.2, 0, 1), calor=1.0); tel = np.concatenate([tv, V])
    (VC, _, UC, _), _, _ = campana(120, 48); tel = np.concatenate([tel, VC + Z0])
    for l in 'di': V, T, U, P, la, B = kt.estola(l, tel); p = q('estola_' + l, V, None, T, 7, uv=U + [0, 0 if l == 'd' else 3.0], var=np.clip((U[:, 1] - la + 0.12) / 0.12, 0, 1)); p.s = U[:, 1]; p.P = P; p.la = la; p.B = B
    V, T, U, B = kt.cintura(tel); q('cintura', V, None, T, 14, uv=U, var=B)
    for i in range(len(kt.JIRON)): V, T, U, u, P, b = kt.jiron(i); p = q(f'jiron{i}', V, None, T, 15, uv=U, var=u); p.u = u; p.P = P; p.b = b
    for i in range(2, len(kt.GUIAS)): (V, T, U, B, u, N), (V2, T2, U2, B2, u2, N2), P, b, o = kt.mechon(i); p = q(f'pelo{i}', V, N, T, 8, uv=U, var=B); p.u = u; p.P = P; p.b = b; p = q(f'hebra{i}', V2, N2, T2, 9, uv=U2, var=B2); p.u = u2; p.P = P; p.b = b
    V, T, U, B = kt.pegadas(); q('pegadas', V * KC + H, None, T, 9, uv=U + [0, 0.30], var=B)
    for lado, l in ((-1, 'd'), (1, 'i')):
        for (V, T, U, B, u, N), n, m in zip(kt.cortinas(lado), ('cinta_', 'corti_'), (8, 9)): p = q(n + l, V, N, T, m, uv=U + [0, 0.10], var=B); p.por = kt.POR; p.u = u; p.P, p.b = kt.guia(0 if lado < 0 else 1)
    V, T, U, B = kt.coronilla(); q('coronilla', V, None, T, 9, uv=U + [0, 0.05], var=B)
    # el piso que alumbra: un disco para las cáusticas
    na, nr = 40, 9; r = np.linspace(0, 1, nr) ** 0.9 * 1.55; a = np.arange(na) * 2 * math.pi / na; V = np.stack([np.outer(np.cos(a), r).ravel(), np.outer(np.sin(a), r).ravel(), np.zeros(na * nr)], 1); T = _cose(na, nr)[:, ::-1]; q('piso', V, np.tile([[0, 0, 1.0]], (len(V), 1)), T, 17, uv=V[:, :2]); return L, J
def montar(L, J, ruta):
    import exportar as ex, campana_tela as kt; P = _p; Q = {p.nombre: p for p in L}; H = []; r3 = lambda a: [round(float(x), 5) for x in a]; mir = np.array([-1, 1, 1.0])
    def hu(n, p, a): H.append(dict(n=n, p=p, a=r3(a))); return len(H) - 1
    hu('raiz', -1, (0, 0, 0)); hu('campana', 0, P['pelvis']); hu('badajo', 1, (0, 0, ZL + 0.905)); hu('pelvis', 0, P['pelvis']); hu('lomo', 3, P['lomo']); hu('pecho', 4, P['pecho']); hu('cuello', 5, P['cuello']); hu('cabeza', 6, P['cabeza'] + [0, 0.022, -0.075]); hu('quijada', 7, P['cabeza'] + np.array([0, 0.3, -2.2]) * 0.01 * KC); ded = {}
    for l, s in (('i', 1.0), ('d', -1.0)):
        m = np.array([s, 1, 1]); b = hu('brazo_' + l, 5, P['hombro'] * m); e = hu('ante_' + l, b, P['codo'] * m); w = hu('mano_' + l, e, P['mano'] * m); ded[l] = [[hu(f'{DEDOS[i]}{k}_{l}', w if k == 0 else len(H) - 1, J[i, k] * m) for k in range(3)] for i in range(5)]
    anem = []
    for k in range(4):
        p = Q[f'anem{k}']; r0 = hu(f'anem{k}', 1, p.pie); sec = []
        for s in range(1, int(p.sec[:, 0].max()) + 1): m = p.sec[:, 0] == s; a = p.V[m & (p.sec[:, 1] < 0.05)].mean(0); c = p.V[m & (np.abs(p.sec[:, 1] - 0.5) < 0.05)].mean(0); b0 = hu(f'an{k}_{s}a', r0, a); sec.append([b0, hu(f'an{k}_{s}b', b0, c)])
        anem.append(dict(h=r0, p=r3(p.pie), n=r3(p.nor), sec=sec))
    ix = {h['n']: i for i, h in enumerate(H)}
    fijo = lambda p, i: (setattr(p, 'huesos', np.tile([[i, 0, 0, 0]], (len(p.V), 1))), setattr(p, 'pesos', np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))))
    def dos(p, a, b, w): p.huesos = np.stack([np.broadcast_to(a, len(p.V)), np.broadcast_to(b, len(p.V)), np.zeros(len(p.V), int), np.zeros(len(p.V), int)], 1); p.pesos = np.stack([w, 1 - w, w * 0, w * 0], 1)
    def tra(p, t, k): p.huesos, p.pesos = ex.pesos_tramos(p.V, t, k)
    sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    for n in ('campana', 'campana_a', 'labio', 'percebes', 'cad_campana', 'musgo'): fijo(Q[n], ix['campana'])
    fijo(Q['badajo'], ix['badajo']); fijo(Q['corona'], ix['cabeza']); fijo(Q['cuero'], ix['cabeza']); fijo(Q['dientes_a'], ix['cabeza']); fijo(Q['ojo_i'], ix['cabeza']); fijo(Q['ojo_d'], ix['cabeza']); fijo(Q['dientes_b'], ix['quijada'])
    # la cabeza: el cuello, el cráneo y la quijada, que gira en la oreja
    for p in (Q['cabeza'], Q['pegadas']):
        h = (p.V - P['cabeza']) / (0.01 * KC); F, Zc = -h[:, 1], h[:, 2]; an = np.degrees(np.arctan2(Zc + 2.2, F + 0.3)); wq = sm(-23, -42, an) * sm(-104, -72, an) * sm(1.5, 4.0, np.hypot(F + 0.3, Zc + 2.2)) * sm(4.5, 0.5, -9.5 - 0.62 * np.clip(F - 0.5, 0, 6.5) - Zc); wn = sm(-6.0, -17.0, Zc) * (1 - wq) * sm(4.2, 1.0, F - 0.25 * (Zc + 16)); wp = wn * sm(-15.0, -22.0, Zc); wn = wn - wp; wc = 1 - wq - wn - wp
        p.huesos = np.tile([[ix['cabeza'], ix['quijada'], ix['cuello'], ix['pecho']]], (len(p.V), 1)); p.pesos = np.clip(np.stack([wc, wq, wn, wp], 1), 0, 1)
    tor = [(ix['lomo'], P['lomo'] - [0, 0, 0.12], P['pecho'], 0.09), (ix['pecho'], P['pecho'], P['cuello'], 0.11)]; bra = {}; hom = {}
    for l, s in (('i', 1.0), ('d', -1.0)): m = np.array([s, 1, 1]); bra[l] = [(ix['brazo_' + l], P['hombro'] * m, P['codo'] * m, 0.036), (ix['ante_' + l], P['codo'] * m, P['mano'] * m, 0.027)]; hom[l] = (ix['pecho'], P['hombro'] * m * [0.35, 1, 1] + [0, 0, 0.03], P['hombro'] * m * [0.80, 1, 1] + [0, 0, 0.01], 0.045)
    tra(Q['tronco'], tor + bra['i'][:1] + bra['d'][:1], 0.055)
    for l, s in (('i', 1.0), ('d', -1.0)):
        m = np.array([s, 1, 1]); Jl = J * m; mn = [(ix['ante_' + l], P['codo'] * m, P['mano'] * m, 0.016)] + [(ix['mano_' + l], P['mano'] * m, Jl[i, 0], 0.012) for i in range(1, 5)]; de = [(ded[l][i][k], Jl[i, k], Jl[i, k + 1] + (Jl[i, k + 1] - Jl[i, k]) * (0.9 if k == 2 else 0), 0.008) for i in range(5) for k in range(3)]
        tra(Q['mano_' + l], mn + de, 0.0075); tra(Q['brazo_' + l], [hom[l]] + bra[l], 0.040); fijo(Q['grillete_' + l], ix['ante_' + l]); p = Q['cad_brazo_' + l]; fijo(p, ix['ante_' + l])
    for k in range(4):
        p = Q[f'anem{k}']; A = anem[k]; s = p.sec[:, 0].astype(int); u = p.sec[:, 1]; a = np.array([0] + [b[0] for b in A['sec']]); b = np.array([0] + [b[1] for b in A['sec']]); w1 = sm(0.0, 0.22, u) * (s > 0); w2 = sm(0.38, 0.62, u) * (s > 0); p.huesos = np.stack([np.full(len(u), A['h']), np.where(s > 0, a[s], A['h']), np.where(s > 0, b[s], A['h']), np.zeros(len(u), int)], 1); p.pesos = np.stack([1 - w1, w1 * (1 - w2), w1 * w2, u * 0], 1)
    # la túnica: una rejilla cerrada que sigue al pecho, a los brazos y a la cintura
    p = Q['tunica']; NU, NV = 16, 5; base = len(H); N, p.huesos, p.pesos = ex.rejilla(p.V, p.g, NU, NV, True, base); fi = np.tile(np.arange(NV), NU) / (NV - 1); la = sm(0.115, 0.205, np.abs(N[:, 0])); wb = la * sm(0.05, 0.45, fi) * 0.92; wl = (1 - la) * sm(1.46, 1.31, N[:, 2]); wp = 1 - wb - wl; bi = np.stack([np.full(len(N), ix['pecho']), np.where(N[:, 0] > 0, ix['brazo_i'], ix['brazo_d']), np.full(len(N), ix['lomo']), np.zeros(len(N), int)], 1); bw = np.stack([wp, wb, wl, wl * 0], 1)
    for k in range(len(N)): H.append(dict(n='tunica', p=-2, a=r3(N[k])))
    telas = [dict(n='tunica', base=base, nu=NU, nv=NV, ce=1, fi=1, b=[[int(x) for x in r] for r in bi], w=[[round(float(x), 3) for x in r] for r in bw])]; p.var = np.clip((p.g[:, 1] - 0.62) / 0.38, 0, 1); lx = sm(0.115, 0.190, np.abs(p.V[:, 0])) * sm(0.02, 0.35, p.g[:, 1]); wl = sm(1.46, 1.31, p.V[:, 2]); C6 = np.concatenate([p.huesos, np.tile([[ix['pecho'], ix['lomo']]], (len(p.V), 1))], 1); W6 = np.concatenate([p.pesos * lx[:, None], ((1 - lx) * (1 - wl))[:, None], ((1 - lx) * wl)[:, None]], 1); o = np.argsort(-W6, 1)[:, :4]; p.huesos = np.take_along_axis(C6, o, 1); p.pesos = np.take_along_axis(W6, o, 1); p.pesos /= p.pesos.sum(1, keepdims=True); p = Q['escote']; fijo(p, ix['pecho'])
    # los hilos: pelo, jirones y las puntas de la estola. Cada uno una fila de nodos
    hilos = []
    def hilo(ps, N, h, b, cl):
        """`ps`: [(pieza, avance 0 a 1 a lo largo de los nodos)]."""
        base = len(H); n = len(N)
        for k in range(n): H.append(dict(n=f'h{len(hilos)}', p=-2, a=r3(N[k])))
        for p, u in ps:   # tres nodos por punto (una parábola que pasa suave de uno a otro): así el mechón se dobla sin codos
            x = np.clip(u, 0, 1) * (n - 1); j = np.clip(np.round(x).astype(int), 0, n - 1); t = x - j; a, c = np.maximum(j - 1, 0), np.minimum(j + 1, n - 1); w0, w2 = 0.5 * (0.5 - t) ** 2, 0.5 * (0.5 + t) ** 2; p.huesos = np.stack([base + j, base + a, base + c, j * 0], 1); p.pesos = np.stack([1 - w0 - w2, w0, w2, w0 * 0], 1)
        hilos.append(dict(base=base, n=n, h=ix[h], b=r3(b), cl=cl)); return base
    for i in range(len(kt.GUIAS)):
        X = [Q[n + 'di'[i]] for n in ('cinta_', 'corti_')] if i < 2 else []; Y = X or [Q[f'pelo{i}'], Q[f'hebra{i}']]; ba = hilo([(c, c.u) for c in Y], Y[0].P, 'cabeza', Y[0].b, 0)
        for c in X: m = c.u < -0.5; c.huesos[m] = [ix['cabeza'], 0, 0, 0]; c.pesos[m] = [1.0, 0, 0, 0]
    fijo(Q['coronilla'], ix['cabeza'])
    for i in range(len(kt.JIRON)): a = Q[f'jiron{i}']; hilo([(a, a.u)], a.P, 'lomo', a.b, 1)
    for l, z0, n in (('d', 1.44, 8), ('i', 1.44, 7)):
        p = Q['estola_' + l]; m = len(p.P); s = np.linspace(0, p.la, m); k0 = [k for k in range(m) if p.P[k, 2] > z0 and p.P[k, 1] < 0][-1]; s0 = s[k0]; sn = np.linspace(s0, p.la, n); N = np.stack([np.interp(sn, s, p.P[:, i]) for i in range(3)], 1); base = hilo([(p, (p.s - s0) / (p.la - s0))], N, 'pecho', p.B[k0], 2); ar = p.s < s0; w = sm(s0 - 0.05, s0, p.s); p.huesos[ar] = [ix['pecho'], base, 0, 0]; p.pesos[ar] = np.stack([1 - w, w, w * 0, w * 0], 1)[ar]
    p = Q['cintura']; dos(p, ix['campana'], ix['lomo'], sm(1.285, 1.215, p.V[:, 2]) * 0.8)
    cad = {}
    for l, s in (('i', 1.0), ('d', -1.0)):
        base = len(H); m = np.array([s, 1, 1]); p = Q['cad_larga_' + l]; p.huesos = np.stack([p.esl + base, p.esl * 0, p.esl * 0, p.esl * 0], 1); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
        for k in range(NE): H.append(dict(n='cad_' + l, p=-2, a=r3((OREJA - [0, 0, PASO * (k + 0.5)]) * m)))
        cad[l] = dict(base=base, n=NE, paso=PASO, h=ix['ante_' + l], p=r3(OREJA * m))
    fijo(Q['piso'], hu('piso', -2, (0, 0, 0)))
    print(len(H), 'huesos'); SU = ('pelo', 'hebr', 'jiro', 'piso', 'cad_l', 'pega', 'cinta_', 'corti_', 'coronilla'); B = [p for p in L if not p.nombre.startswith(SU)]; f.hornear_oclusion(B, h=0.018, largo=0.50); an = [p.ao.copy() for p in B]; C = [p for p in B if p.nombre not in ('campana_a',)]; f.hornear_oclusion(C, h=0.0080, largo=0.085, rayos=80, extra=0.03); cer = {id(p): p.ao for p in C}
    for p, a in zip(B, an): p.ao = a * (0.25 + 0.75 * np.clip(cer.get(id(p), 1.0) * 1.15, 0, 1))
    for p in L:
        n = p.nombre
        if n.startswith(('cinta_', 'corti_')): p.ao = np.clip(np.where(p.u < -0.5, 0.30, 0.30 + 0.52 * np.clip(p.u, 0, 1) ** 0.7) - (0.12 if n[1] == 'i' else 0) + 0.30 * (p.var - 0.5), 0.06, 0.90)
        elif n == 'coronilla': p.ao = np.full(len(p.V), 0.30)
        elif n.startswith(('pelo', 'hebr')): p.ao = np.clip((0.16 if n[0] == 'p' else 0.24) + 0.56 * p.u ** 0.75 + 0.28 * (p.var - 0.5), 0.05, 0.90)
        elif n.startswith('jiro'): p.ao = 0.35 + 0.65 * p.u
        elif n == 'cuero': p.ao = p.ao * 0.35
        elif n.startswith(('piso', 'cad_l')): p.ao = np.ones(len(p.V))
        elif n == 'pegadas': p.ao = np.full(len(p.V), 0.75)
        elif n.startswith('ojo_'): p.ao = np.ones(len(p.V))
        f.curvatura(p)
    PO = dict(cabeza=0.24, pegadas=1.0, cinta_d=1.0, cinta_i=1.0, corti_d=0.5, corti_i=0.5, coronilla=1.0, dientes_a=0.4, dientes_b=0.4, corona=0.33, cuero=0.5, campana=0.36, campana_a=0.42, labio=0.5, percebes=0.27, cad_campana=0.36, badajo=0.35, musgo=0.8, tronco=0.25, brazo_i=0.34, brazo_d=0.34, mano_i=0.42, mano_d=0.42, grillete_i=0.42, grillete_d=0.42, cad_brazo_i=0.38, cad_brazo_d=0.38, cad_larga_i=0.5, cad_larga_d=0.5, tunica=0.38, escote=0.42, estola_d=0.7, estola_i=0.7, cintura=0.5, piso=1.0)
    nf = lambda n: {'cabeza': 'cab', 'corona': 'cor', 'tronco': 'tron', 'brazo_i': 'bra', 'brazo_d': 'bra', 'mano_i': 'man', 'mano_d': 'man', 'grillete_i': 'gri', 'grillete_d': 'gri'}.get(n); C_ = {p.nombre: len(p.T) for p in L}
    for n in list(PO):   # (la liviana pesa lo mismo salga de la malla fina o del boceto)
        if nf(n): PO[n] *= min(1.0, BOCETO[nf(n)][1] / max(1, C_[n]))
    for p in L: p.poca = PO.get(p.nombre, 1.0 if p.nombre[:4] == 'pelo' else 0.5 if p.nombre[:4] == 'hebr' else 0.7 if p.nombre[:4] == 'jiro' else 0.7)
    for p in L:
        if p.nombre[:4] in ('hebr', 'cort'): g = 40 if p.nombre[0] == 'h' else p.por; q = p.T.reshape(-1, g, 3); q = q[np.random.default_rng(4).permutation(len(q))]; q = q[:len(q) // 3 * 3]; p.T = q.reshape(-1, 3); p.sueltos = len(p.T) // 3
    W0 = P['pelvis']; arr = lambda a: np.asarray(a, float) * CRECE + W0 * (1 - CRECE); DE = ('campana', 'campana_a', 'labio', 'percebes', 'cad_campana', 'badajo', 'musgo', 'piso')
    for p in L:
        if p.nombre not in DE and p.nombre[:4] != 'anem': p.V = arr(p.V)
    for h in H:
        if not (h['n'] in ('raiz', 'campana', 'badajo', 'piso') or h['n'][:2] == 'an' and h['n'] not in ('ante_i', 'ante_d') and h['n'][:3] != 'anu'): h['a'] = r3(arr(h['a']))
    for l in 'id': cad[l]['p'] = r3(arr(cad[l]['p'])); cad[l]['paso'] = round(PASO * CRECE, 5)
    for p in L:   # un peso de 1/255 la tarjeta se lo salta (corta en 0,004) y el punto se corre hacia el origen: salían dientes en la mandíbula
        w = p.pesos / p.pesos.sum(1, keepdims=True); w[w < 0.0085] = 0; p.pesos = w / w.sum(1, keepdims=True)
    ex.escribir(ruta, L, H, poca=0.4, extra=dict(id='campana', telas=telas, hilos=hilos, cadenas=cad, anem=anem, dedos=ded, zl=ZL, hb=HB, perfil=[[round(float(a), 4), round(float(b), 4)] for a, b in _PB], boca=r3(arr(P['cabeza'] + np.array([0, -8.6, -7.0]) * 0.01 * KC)), cara=r3(arr(P['cabeza'] + np.array([0, -8.5, -2.0]) * 0.01 * KC)), cima=r3(arr(P['cabeza'] + [0, 0, 0.27])), ce=r3(arr(P['cabeza'])), kc=round(KC * CRECE * 0.01, 6)))
def una_pieza(V, N, T):
    """Se queda con la pieza más grande (las migas que el recorte deja flotando salen)."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; n = len(V); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]]]); _, c = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)), directed=False); g = np.bincount(c[T[:, 0]]).argmax(); T = T[c[T[:, 0]] == g]; u, i = np.unique(T, return_inverse=True); return V[u], N[u], i.reshape(-1, 3).astype(np.int32)
def recortar(p, vale):
    """Saca los triángulos con algún punto que no vale (lo que siempre queda tapado)."""
    T = p.T[vale[p.T].all(1)]; u = np.unique(T); ix = np.full(len(p.V), -1); ix[u] = np.arange(len(u)); p.T = ix[T].astype(np.int32)
    for k in ('V', 'N', 'mat', 'uv', 'calor', 'var', 'ao', 'curva'): setattr(p, k, getattr(p, k)[u])
    return p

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
        v, t, u, b = percebes(); L.append((v, f.normales_malla(v, t), t, (0.24, 0.23, 0.18), 0, 0.8)); v, t, u, b = cadena_campana(); L.append((v, f.normales_malla(v, t), t, (0.03, 0.03, 0.03), 0.6, 0.45)); v, n, t = malla_sdf(badajo, ((-0.115, -0.115, -0.175), (0.115, 0.115, 0.96)), 0.004, 5000); L.append((v, n, t, (0.06, 0.08, 0.06), 0.5, 0.5)); v, t, u, b = musgo(); L.append((v, f.normales_malla(v, t), t, (0.10, 0.16, 0.05), 0, 0.7))
        for k in range(4): v, t, u, b, *_ = anemona(k); c = np.array([[0.30, 0.10, 0.09]]) * (1 - u[:, 1:]) + np.array([[0.36, 0.50, 0.34]]) * u[:, 1:]; L.append((v, f.normales_malla(v, t), t, c, 0, 0.5))
        print([len(q[2]) for q in L]); mira(L, f'{SAL}/bronce.png', [((0.3, -2.6, -0.35), (0, 0, 0.42)), ((-1.2, -2.4, 1.9), (0, 0, 0.42)), ((1.5, 2.2, 1.2), (0, 0, 0.42))], tam=(600, 620), lente=70, muestras=16, luces=[((-1.4, -2.0, 2.6), (0.92, 1.0, 0.95), 110, 0.5), ((1.8, 1.4, 1.6), (0.4, 0.9, 0.8), 90, 0.5), ((0, 0, 0.30), (0.4, 1.0, 0.7), 14, 0.1)])
    if q == 'cuerpo':
        PI, HI = (0.34, 0.38, 0.35), (0.035, 0.032, 0.030); V, N, T = malla_sdf(piel_tronco, ((-0.24, -0.13, 1.18), (0.24, 0.13, 1.84)), 0.004, 30000); L = [(V, N, T, PI, 0, 0.45)]; V, N, T = malla_sdf(piel_brazo, ((0.09, -0.11, 0.72), (0.58, 0.13, 1.76)), 0.0030, 30000); L.append((V, N, T, PI, 0, 0.45)); L.append((V * [-1, 1, 1], None, T[:, ::-1], PI, 0, 0.45))
        m, J = mano(14000, 0.0016); L.append((m.V, m.N, m.T, PI, 0, 0.45)); V, N, T = malla_sdf(grillete, ((-0.085, -0.085, -0.06), (0.11, 0.085, 0.06)), 0.0018, 9000); L.append((V @ MG.T * KG + GR, N @ MG.T, T, HI, 0.8, 0.5)); (V, T, U, B), n = cadena_brazo(); L.append((V, f.normales_malla(V, T), T, HI, 0.8, 0.45)); V, T, U, B = junta(cadena_larga()); L.append((V, f.normales_malla(V, T), T, HI, 0.8, 0.45)); print(n, [len(q[2]) for q in L])
        v, n, t = malla_sdf(cabeza, ((-0.095, -0.125, -0.225), (0.095, 0.115, 0.120)), 0.0020, 40000); L.append((v * KC + _p['cabeza'], n, t, PI, 0, 0.45)); (V, T, U, C), _, _ = campana(100, 40); L.append((V + [0, 0, ZL], f.normales_malla(V, T), T, (0.05, 0.22, 0.17), 0, 0.6))
        mira(L, f'{SAL}/cuerpo.png', [((-0.3, -4.6, 1.2), (0, 0, 1.12)), ((1.35, -1.1, 1.35), (0.45, 0, 1.0)), ((1.05, -0.55, 0.75), (0.58, -0.05, 0.68))], tam=(560, 700), lente=62, muestras=14, luces=[((-1.4, -2.4, 3.0), (0.95, 1.0, 0.95), 150, 0.5), ((1.8, 1.4, 1.9), (0.4, 0.9, 0.8), 110, 0.5), ((2.2, -1.6, 1.0), (0.7, 0.9, 1.0), 40, 0.5)])
    if q in ('exportar', 'boceto'):
        L, J = armar(q == 'boceto'); print({p.nombre: len(p.T) for p in L if p.nombre[:4] not in ('pelo', 'hebr', 'jiro', 'anem')}, sum(len(p.T) for p in L)); montar(L, J, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/campana.fj'))
