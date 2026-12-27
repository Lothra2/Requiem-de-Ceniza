"""El Vientre de Yhuantl (película del acto 3: ui/escenas3d/a3_vientre.ts): el templo que se volvió vientre. El piso de losas que se tragó la carne, la columna labrada con la carne trepada, el paño de
costillas del fondo, la nidada y los cordones que cuelgan de la bóveda.
    $PY escenarios_a3.py <nombre>[,<nombre>] [foto]      nombres: piso, columna, costilla, nido, cordon, tajo. Salen a mov/forja/set_a3_<nombre>.fj
La materia la pinta la tarjeta: MAT_VIENTRE en ui/escenas3d/a3_vientre.ts. 0 carne, 1 piedra labrada, 2 raíz y cordón, 3 huevo, 4 costilla. `var`: a qué distancia queda de ella (por ahí corre el latido),
de 0 a 16 metros."""
import sys, os, math, numpy as np
from numba import njit, prange
import forja as f, exportar as ex
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza
from escenarios import tubo, junta
SAL = '/tmp/w/forja/madre'
@njit(cache=True, fastmath=True)
def h1(i): v = math.sin(i * 127.1 + 311.7) * 43758.5453; return v - math.floor(v)
# ------------------------------------------------------------------ los signos del templo (en su celda de -1 a 1): cuánto se hunde, de 0 a 1
@njit(cache=True, fastmath=True)
def _linea(d, w): return suave(w, w * 0.35, abs(d))
@njit(cache=True, fastmath=True)
def signo(u, v, k):
    """Greca en gancho, ojo que alumbra, barra y puntos, cara de sapo o serpiente: el oficio de Yhuantl."""
    c = max(abs(u), abs(v)); a = _linea(c - 0.90, 0.075); r = math.sqrt(u * u + v * v)
    if k < 0.24:   # la greca: una espiral cuadrada
        q = max(abs(u + 0.05), abs(v)); s = _linea(q - 0.62, 0.085) * (0.0 if (u > 0.35 and v < 0.10 and v > -0.52) else 1.0); s = max(s, _linea(max(abs(u - 0.02), abs(v + 0.05)) - 0.30, 0.085) * (0.0 if (u < -0.12 and v > -0.02) else 1.0)); return max(a, s, suave(0.10, 0.05, max(abs(u - 0.02), abs(v + 0.05))))
    if k < 0.46: return max(a, _linea(r - 0.62, 0.075), _linea(r - 0.36, 0.060), suave(0.20, 0.13, r), _linea(v, 0.05) * suave(0.60, 0.66, abs(u)))
    if k < 0.66: return max(a, suave(0.10, 0.05, abs(v + 0.42)) * suave(0.72, 0.66, abs(u)), suave(0.10, 0.05, abs(v + 0.12)) * suave(0.72, 0.66, abs(u)), suave(0.17, 0.10, math.sqrt((abs(u) - 0.44) ** 2 + (v - 0.38) ** 2)), suave(0.17, 0.10, math.sqrt(u * u + (v - 0.38) ** 2)))
    if k < 0.84: X = abs(u); e = math.sqrt((X - 0.40) ** 2 + (v - 0.30) ** 2); b = v + 0.34 + 0.42 * X * X; return max(a, _linea(e - 0.24, 0.070), suave(0.11, 0.05, e), _linea(b, 0.080) * suave(0.76, 0.68, X), _linea(b + 0.22, 0.045) * suave(0.60, 0.50, X), suave(0.06, 0.02, math.sqrt((X - 0.09) ** 2 + (v - 0.02) ** 2)))
    w = v - 0.40 * math.sin(u * 4.2); return max(a, _linea(w, 0.12) * suave(0.80, 0.72, abs(u)), suave(0.12, 0.06, math.sqrt((u - 0.62) ** 2 + (v - 0.55) ** 2)), _linea(w - 0.26, 0.04) * suave(0.70, 0.60, abs(u)))
# ------------------------------------------------------------------ el piso: la carne se tragó las losas. Ella se sienta en el medio (el agua queda a la altura 0)
LO = 1.18
@njit(cache=True, fastmath=True)
def _losa(x, y):
    p, q = giro(x, y, 0.21); i, j = math.floor(p / LO + 0.5), math.floor(q / LO + 0.5); u, v = p - i * LO, q - j * LO; s = i * 37 + j * 101 + 9000; e = 0.5 * LO - max(abs(u), abs(v)); al = 0.055 * (h1(s) - 0.35) + 0.050 * (h1(s + 1) - 0.5) * u + 0.050 * (h1(s + 2) - 0.5) * v
    if h1(s + 5) > 0.86: al -= 0.30
    h = 0.030 + al - 0.090 * suave(0.022, -0.004, e + 0.014 * ruido(x * 6, y * 6, 1.0)) - 0.012 * suave(0.070, 0.015, e); h -= 0.026 * signo(u / (0.5 * LO - 0.07), v / (0.5 * LO - 0.07), h1(s + 3)) * suave(0.04, 0.09, e)
    if h1(s + 7) > 0.55: a, b, _ = celdas(x * 1.5, y * 1.5, 0.7, 5); h -= 0.040 * suave(0.035, 0.0, b - a)
    return h + 0.006 * fbm(x * 5, y * 5, 0.0, 4)
@njit(cache=True, fastmath=True)
def _carne(x, y):
    r = math.sqrt(x * x + y * y); w1, w2 = ruido(x * 0.55, y * 0.55, 1.0), ruido(x * 0.55 + 7, y * 0.55, 1.0); h = -0.035 + 0.30 * fbm(x * 0.24 + 2, y * 0.24, 4.0, 2) + 0.16 * suave(5.0, 10.0, r)
    fa = r * 3.1 + 3.4 * w1 + 1.3 * ruido(x * 1.3, y * 1.3, 2.0); p = 0.5 + 0.5 * math.sin(fa); h += 0.115 * p ** 1.7 * (0.35 + 0.65 * suave(-0.3, 0.3, w2)); fb = math.atan2(y, x) * 5.0 + 2.6 * w2 + r * 0.5; h += 0.050 * (0.5 + 0.5 * math.sin(fb * 2.0)) ** 2 * suave(1.0, 3.0, r)
    a, b, _ = celdas(x * 0.72 + 0.6 * w1, y * 0.72 + 0.6 * w2, 0.5, 3); d = (b - a) * 0.62; ra = 0.052 + 0.034 * ruido(x * 0.8, y * 0.8, 6.0); h += math.sqrt(max(0.0, ra * ra - d * d)) * 1.25                       # venas gordas
    a, b, _ = celdas(x * 1.9 + 0.5 * w2, y * 1.9 + 0.5 * w1, 3.5, 7); d = (b - a) * 0.24; h += math.sqrt(max(0.0, 0.020 ** 2 - d * d)) * 1.2
    return h - 0.20 * suave(3.0, 1.7, r) + 0.010 * fbm(x * 4, y * 4, 1.0, 3)
@njit(cache=True, fastmath=True)
def _cubre(x, y):
    """Cuánto tapa la carne (0 losa a la vista, 1 carne): deja un camino de losas hacia +x, por donde llegó el héroe."""
    ca = abs(y - 0.35 - 0.40 * math.sin(x * 0.55)) - 1.35 + 0.85 * ruido(x * 0.7, y * 0.7, 3.0) - 1.2 * suave(2.2, 3.4, x) + 1.2; hu = 0.95 - 2.2 * suave(0.16, 0.42, ruido(x * 0.33 + 9, y * 0.33, 8.0)); return suave(-0.16, 0.22, min(ca, hu))
@njit(cache=True, fastmath=True)
def piso_h(x, y): k = _cubre(x, y); a, b = _losa(x, y), _carne(x, y) * k - 0.50 * (1 - k); return -une(-a, -b, 0.05)
@njit(parallel=True, fastmath=True)
def _altos(X, Y):
    H = np.empty(X.shape)
    for i in prange(X.shape[0]):
        for j in range(X.shape[1]): H[i, j] = piso_h(X[i, j], Y[i, j])
    return H
@njit(parallel=True, fastmath=True)
def _que(V):
    o = np.empty(len(V))
    for i in prange(len(V)): x, y = V[i, 0], V[i, 1]; k = _cubre(x, y); o[i] = 0.0 if _carne(x, y) * k - 0.50 * (1 - k) > _losa(x, y) - 0.006 else 1.0
    return o
def llano(fn_altos, a, b, h, tris):
    """Una malla de alturas simplificada (los puntos vuelven a su alto exacto)."""
    import fast_simplification as fs; x, y = np.arange(a[0], b[0] + h / 2, h), np.arange(a[1], b[1] + h / 2, h); X, Y = np.meshgrid(x, y, indexing='ij'); H = fn_altos(X, Y); n, m = X.shape; ix = np.arange(n * m).reshape(n, m); A, B, C, D = ix[:-1, :-1].ravel(), ix[1:, :-1].ravel(), ix[1:, 1:].ravel(), ix[:-1, 1:].ravel(); T = np.concatenate([np.stack([A, B, C], 1), np.stack([A, C, D], 1)]).astype(np.int32)
    v, t = fs.simplify(np.stack([X, Y, H], -1).reshape(-1, 3).astype(np.float32), T, max(0.0, 1 - tris / len(T)), agg=5); v = v.astype(float); v[:, 2] = fn_altos(v[:, 0:1], v[:, 1:2])[:, 0]; N = f.normales_malla(v, t); return v, N * np.sign(N[:, 2:3]), t
# ------------------------------------------------------------------ la columna: sillares cuadrados con signos, corridos por el tiempo, y la carne y las raíces que la treparon (8 m)
HB = 0.74
@njit(cache=True, fastmath=True)
def _fuste(x, y, z):
    i = math.floor(z / HB); d = 9.0
    for k in (i - 1, i, i + 1):
        if k < 0 or k > 10: continue
        X, Y = giro(x - 0.05 * (h1(k * 3 + 1) - 0.5), y - 0.05 * (h1(k * 3 + 2) - 0.5), 0.09 * (h1(k * 3) - 0.5)); Z = z - (k + 0.5) * HB; an = 0.58 if k % 4 != 3 else 0.66; q = caja(X, Y, Z, 0, 0, 0, an, an, HB * 0.5 - 0.008, 0.022)
        # los signos en las cuatro caras: dos por cara en los sillares comunes, una greca corrida en los que sobresalen
        if abs(X) > abs(Y): u, l = Y * (1 if X > 0 else -1), 0 if X > 0 else 2
        else: u, l = X * (-1 if Y > 0 else 1), 1 if Y > 0 else 3
        w = 2 if k % 4 != 3 else 3; c = u / (2 * an) * w; ce = math.floor(c); uu = (c - ce - 0.5) * 2; vv = Z / (HB * 0.5 - 0.03)
        if abs(max(abs(X), abs(Y)) - an) < 0.08: q += 0.034 * signo(uu, vv, h1(k * 31 + l * 7 + ce * 3 + 50) if k % 4 != 3 else 0.1) * suave(1.02, 0.96, abs(vv))
        ro = suave(0.30, 0.55, ruido(x * 1.6 + k, y * 1.6, z * 1.6)); q += 0.12 * ro * suave(0.62, 0.85, max(abs(X), abs(Y)) / an * 0.5 + min(abs(X), abs(Y)) / an * 0.5); d = min(d, q)
    return d + 0.012 * fbm(x * 3, y * 3, z * 3, 4) + 0.004 * fbm(x * 13, y * 13, z * 13, 3)
@njit(cache=True, fastmath=True)
def _trepa(x, y, z):
    """La carne que la sube y las raíces enroscadas."""
    r = math.sqrt(x * x + y * y); th = math.atan2(y, x); to = 2.5 + 1.5 * ruido(math.cos(th) * 1.3, math.sin(th) * 1.3, 2.0) + 0.5 * ruido(math.cos(th) * 4, math.sin(th) * 4, 5.0); R = 1.10 - 0.36 * suave(0.0, to, z) + 0.40 * suave(0.55, 0.0, z) + 0.06 * math.sin(z * 7.0 + 3 * ruido(math.cos(th) * 2, math.sin(th) * 2, z) + th * 2); d = max((r - R) * 0.7, (z - to) * 0.5)
    for i in range(5):
        a = i * 1.2566 + 0.5 * h1(i + 3); g = 0.62 * (1 if i % 2 else -1) * (0.7 + 0.6 * h1(i + 8)); al = 4.2 + 3.4 * h1(i + 20); an = a + g * z + 0.35 * ruido(z * 0.9, i * 3.0, 0.0); q = th - an; q -= 6.28318 * math.floor(q / 6.28318 + 0.5); Rc = 0.70 + 0.07 * abs(math.cos(2 * th)) + 0.03 * ruido(z * 2, i * 5.0, 1.0); gr = (0.075 + 0.045 * h1(i + 30)) * (1 - 0.75 * z / al); d = une(d, max(math.sqrt((r - Rc) ** 2 + (q * Rc) ** 2) * 0.85 - gr - 0.012 * ruido(x * 7, y * 7, z * 3), z - al), 0.05)
    return d
@njit(cache=True, fastmath=True)
def columna(x, y, z): return une(_fuste(x, y, z), _trepa(x, y, z), 0.035)
# ------------------------------------------------------------------ el paño del fondo: una costilla en el medio y la carne tendida entre una y otra (x a lo ancho, 3,6 m, ella queda hacia -y, 9,5 m de alto)
@njit(cache=True, fastmath=True)
def _panza(z): return 0.95 * math.sin(min(z, 9.5) * 0.36) - 4.3 * suave(4.2, 10.6, z) ** 1.25                       # hacia dónde se va la pared con la altura: se abre y después se cierra en bóveda
@njit(cache=True, fastmath=True)
def _hueso(x, y, z):
    ys = _panza(z) - 0.34; wx = 0.10 * math.sin(z * 0.9 + 0.6); r = 0.27 - 0.012 * z + 0.05 * suave(0.8, 0.0, z); q = math.sqrt(((x - wx) * 0.92) ** 2 + ((y - ys) * 0.80) ** 2) - r; return q * 0.75 + 0.012 * math.sin(z * 9 + 5 * ruido(x * 2, y * 2, z * 1.2)) * 0.6 + 0.010 * fbm(x * 5, y * 5, z * 1.6, 3)
@njit(cache=True, fastmath=True)
def _pano(x, y, z):
    ys = _panza(z); w = ruido(x * 0.8, 1.0, z * 0.8); s = abs(x) / 1.8; co = 0.42 * (1 - (1 - s) ** 2)                                                                   # colgada entre costilla y costilla: se hunde al medio de cada vano
    fo = 0.13 * (0.5 + 0.5 * math.sin(z * 4.4 + 2.6 * w + 1.6 * math.cos(x * 1.7))) ** 1.8 + 0.05 * math.sin(x * 5 + 3 * ruido(x, 2.0, z * 0.7)); a, b, _ = celdas(x * 0.9 + 0.5 * w, 0.3, z * 0.75, 11); d = (b - a) * 0.52; ve = math.sqrt(max(0.0, 0.055 ** 2 - d * d)) * 1.3; a, b, _ = celdas(x * 2.2 + 0.5 * w, 5.3, z * 1.9, 13); d = (b - a) * 0.21; ve += math.sqrt(max(0.0, 0.020 ** 2 - d * d)) * 1.2
    return max(ys + co - fo - ve - y, y - ys - co - 0.42) * 0.6 + 0.012 * fbm(x * 3, y * 3, z * 3, 3)
@njit(cache=True, fastmath=True)
def _sillares(x, y, z):
    """Lo que asoma del templo: hiladas labradas al pie, comidas por la carne."""
    d = 9.0
    for k in range(3):
        for j in range(4):
            s = k * 11 + j * 5
            if h1(s + 2) > 0.72: continue
            cx = -1.35 + j * 0.90 + (0.45 if k % 2 else 0.0); cz = 0.36 + k * 0.74; X, Z = giro(x - cx, z - cz, 0.10 * (h1(s) - 0.5)); Y = y - _panza(cz) - 0.18 + 0.10 * h1(s + 4); q = caja(X, Y, Z, 0, 0, 0, 0.43, 0.34, 0.35, 0.02)
            if Y < -0.26: q += 0.035 * signo(X / 0.40, Z / 0.33, h1(s + 9))
            d = min(d, q)
    return max(d, abs(x) - 1.80) + 0.010 * fbm(x * 4, y * 4, z * 4, 4)
@njit(cache=True, fastmath=True)
def costilla(x, y, z): return max(une(une(_pano(x, y, z), _hueso(x, y, z), 0.13), _sillares(x, y, z), 0.05), abs(x) - 1.86)
# ------------------------------------------------------------------ la nidada: huevos entre telas de carne
_NI = np.array([(0.0, 0.0, 0.30, 0.215, 0.30), (0.36, 0.10, 0.22, 0.165, 0.23), (-0.33, 0.16, 0.24, 0.175, 0.25), (0.10, -0.36, 0.19, 0.150, 0.20), (-0.24, -0.28, 0.17, 0.130, 0.18), (0.42, -0.24, 0.14, 0.110, 0.15), (-0.52, -0.08, 0.13, 0.105, 0.14), (0.14, 0.40, 0.20, 0.150, 0.21), (-0.18, 0.02, 0.62, 0.130, 0.17)])
@njit(cache=True, fastmath=True)
def nido(x, y, z):
    r = math.sqrt(x * x + y * y); d = (z - 0.20 * suave(0.90, 0.15, r + 0.16 * ruido(x * 2.5, y * 2.5, 1.0)) - 0.03 * ruido(x * 6, y * 6, 2.0) + 0.20 * suave(0.62, 1.0, r + 0.12 * ruido(x * 3, y * 3, 6.0))) * 0.6; d = max(d, r - 1.04)
    for i in range(len(_NI)):
        c = _NI[i]; q = huevo(x, y, z, c[0], c[1], c[2], c[3] * 1.10, c[3] * 1.10, c[4] * 1.10); q = max(q, z - c[2] - c[4] * (0.05 + 0.55 * ruido(math.atan2(y - c[1], x - c[0]) * 1.3, i * 2.0, 0.0))); d = une(d, q, 0.05)                      # la tela que los agarra por abajo
        d = une(d, hueso(x, y, z, c[0], c[1], c[2] * 0.5, c[0] * 1.9 + 0.1, c[1] * 1.9, 0.02, 0.040, 0.018), 0.05)
    for i in range(len(_NI)): c = _NI[i]; d = quita(d, huevo(x, y, z, c[0], c[1], c[2], c[3] * 0.985, c[3] * 0.985, c[4] * 0.985), 0.012)
    return d + 0.006 * fbm(x * 9, y * 9, z * 9, 3)
def huevos(ani=14, lados=20):
    V, N, T, U, W, C, b = [], [], [], [], [], [], 0
    for i, (cx, cy, cz, rx, rz) in enumerate(_NI):
        t = np.arange(ani + 1) / ani * math.pi; q = np.arange(lados) / lados * 2 * math.pi; tt, qq = np.meshgrid(t, q, indexing='ij'); n = np.stack([np.sin(tt) * np.cos(qq), np.sin(tt) * np.sin(qq), np.cos(tt)], -1).reshape(-1, 3); V.append(n * [rx, rx, rz] * (1 + 0.03 * np.sin(n[:, 2:3] * 5 + i)) + [cx, cy, cz]); m = n / [rx, rx, rz]; N.append(m / np.linalg.norm(m, axis=1, keepdims=True)); U.append(np.stack([qq.reshape(-1) / 6.28318, tt.reshape(-1) / math.pi], 1)); W.append(np.full(len(n), (i * 0.381966) % 1.0)); C.append(np.full(len(n), 0.55 + 0.45 * ((i * 0.618) % 1)))
        for j in range(ani):
            for k in range(lados): p, r = b + j * lados + k, b + j * lados + (k + 1) % lados; T += [(p, p + lados, r + lados), (p, r + lados, r)]
        b += len(n)
    return np.concatenate(V), np.concatenate(N), np.array(T, np.int32), np.concatenate(U), np.concatenate(W), np.concatenate(C)
# ------------------------------------------------------------------ la luz del tajo: una media luna finita que solo alumbra (no tiene cuerpo). u.x: a lo largo, de 0 a 1. u.y: a lo ancho, de -1 a 1
def tajo(n=72, m=6):
    a = np.linspace(-1.22, 1.22, n + 1); k = a / 1.22; w = 0.032 * np.clip(1 - k * k, 0, 1) ** 0.9 + 0.0004; v = np.linspace(-1, 1, m + 1); aa, vv = np.meshgrid(a, v, indexing='ij'); r = 1.0 + (vv - 0.35) * w[:, None]; V = np.stack([r * np.sin(aa), r * np.cos(aa) - 1.0, 0 * r], -1).reshape(-1, 3); N = np.tile([0.0, 0.0, 1.0], (len(V), 1)); T = []
    for i in range(n):
        for j in range(m): p = i * (m + 1) + j; T += [(p, p + m + 1, p + m + 2), (p, p + m + 2, p + 1)]
    return V, N, np.array(T, np.int32), np.stack([(aa / 2.44 + 0.5).reshape(-1), vv.reshape(-1)], 1)
# ------------------------------------------------------------------ los cordones: cuelgan de la bóveda (z 0 arriba) y terminan en un nudo que gotea
def cordon(sem=4):
    r = np.random.default_rng(sem); L = []
    for i in range(7):
        a = r.uniform(0, 6.283); p = np.array([math.cos(a), math.sin(a), 0]) * r.uniform(0.05, 0.75); la = r.uniform(1.8, 5.2); s = np.linspace(0, 1, 34); on = r.uniform(0.04, 0.16); f0, f1 = r.uniform(0, 6.28, 2); P = np.stack([p[0] + on * np.sin(s * 5 + f0) * s, p[1] + on * np.sin(s * 4 + f1) * s, -s * la], 1); R = r.uniform(0.022, 0.060) * (1 - 0.55 * s) * (1 + 0.22 * np.sin(s * 60 + f0) * np.exp(-((s - 0.5) / 0.4) ** 2)) + 0.050 * np.exp(-((s - 0.975) / 0.022) ** 2) * r.uniform(0.6, 1.3) + 0.003; R[-1] = 0.004; L.append(tubo(P, R, 9))
    for i in range(16):   # y los hilos de baba
        a = r.uniform(0, 6.283); p = np.array([math.cos(a), math.sin(a), 0]) * r.uniform(0.1, 1.0); la = r.uniform(1.0, 4.4); s = np.linspace(0, 1, 16); P = np.stack([p[0] + 0.03 * np.sin(s * 7 + i), p[1] + 0.03 * np.cos(s * 6 + i), -s * la], 1); L.append(tubo(P, 0.0045 + 0.010 * np.exp(-((s - 0.96) / 0.03) ** 2) + 0.010 * np.exp(-(s / 0.05) ** 2), 5))
    return junta(L)

def hacer(n):
    if n == 'piso':
        V, N, T = llano(_altos, (-11.0, -11.0), (11.0, 11.0), 0.036, 150000); return [Pieza('piso', V, N, T, _que(V).astype(int), uv=V[:, :2], var=np.clip(np.hypot(V[:, 0], V[:, 1]) / 16, 0, 1))]
    if n == 'columna':
        V, N, T = malla_sdf(columna, ((-1.62, -1.62, -0.10), (1.62, 1.62, 8.20)), 0.034, 78000); c = f._campos(_trepa)[3](V) < f._campos(_fuste)[3](V); r = np.hypot(V[:, 0], V[:, 1]); to = _tope(V); return [Pieza('columna', V, N, T, np.where(c, np.where((V[:, 2] > to) | (r < 0.86), 2, 0), 1), uv=np.stack([np.arctan2(V[:, 1], V[:, 0]) * 0.8, V[:, 2]], 1), var=np.clip((7 + V[:, 2]) / 16, 0, 1))]
    if n == 'costilla':
        V, N, T = malla_sdf(costilla, ((-1.88, -4.60, -0.12), (1.88, 1.70, 9.60)), 0.040, 84000); a, b, s = f._campos(_pano)[3](V), f._campos(_hueso)[3](V), f._campos(_sillares)[3](V); return [Pieza('costilla', V, N, T, np.where(s < np.minimum(a, b), 1, np.where(b < a - 0.02, 4, 0)), uv=np.stack([V[:, 0], V[:, 2]], 1), var=np.clip((7 + V[:, 2]) / 16, 0, 1))]
    if n == 'nido':
        V, N, T = malla_sdf(nido, ((-1.06, -1.06, -0.24), (1.06, 1.06, 0.90)), 0.0115, 34000); A, B, C, U, w, br = huevos(); H = Pieza('huevos', A, B, C, 3, uv=U, var=w, calor=br); return [Pieza('tela', V, N, T, 0, uv=V[:, :2], var=np.full(len(V), 0.35)), H]
    if n == 'cordon': V, N, T, U = cordon(); return [Pieza('cordon', V, N, T, 2, uv=U, var=np.clip((16 + V[:, 2]) / 16, 0, 1))]
    if n == 'tajo': V, N, T, U = tajo(); return [Pieza('tajo', V, N, T, 0, uv=U)]
    raise SystemExit('no conozco ' + n)
def _tope(V): th = np.arctan2(V[:, 1], V[:, 0]); c, s = np.cos(th), np.sin(th); return np.array([2.5 + 1.5 * ruido(a * 1.3, b * 1.3, 2.0) + 0.5 * ruido(a * 4, b * 4, 5.0) for a, b in zip(c, s)]) - 0.08
def guardar(n):
    L = hacer(n); g = n in ('piso', 'columna', 'costilla')
    if n != 'tajo': f.hornear_oclusion(L, h=0.06 if g else 0.03, largo=1.6 if g else 0.5, rayos=130)
    for p in L:
        if n != 'tajo': f.curvatura(p)
        p.huesos = np.zeros((len(p.V), 4), int); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../public_prueba/mov/forja/set_a3_{n}.fj'), L, [dict(n='raiz', p=-1, a=[0, 0, 0])], dict(id='set_a3_' + n, telas=[], huevos=[[float(q) for q in c] for c in _NI] if n == 'nido' else []), poca=0.4); return L
def foto(L, n, ojo, mira, lente=40):
    import ver; K = np.array([[0.20, 0.050, 0.042], [0.20, 0.19, 0.17], [0.06, 0.035, 0.028], [0.25, 0.50, 0.18], [0.32, 0.26, 0.20]]); ver.foto([(p.V, p.N, p.T, np.concatenate([K[p.mat], np.zeros((len(p.V), 1))], 1), 0, 0.45) for p in L], f'{SAL}/set_{n}.png', ojo=ojo, mira=mira, tam=(760, 760), lente=lente, muestras=8, luces=[((-5, -8, 9), (1, 0.95, 0.85), 2400, 1.0), ((6, -4, 4), (0.35, 0.9, 0.45), 900, 1.0)])
VISTAS = {'piso': ((9.5, -7.0, 5.2), (0, 0, 0), 30), 'columna': ((3.0, -10.5, 3.4), (0, 0, 3.8), 36), 'costilla': ((2.5, -14.5, 3.4), (0, -0.8, 4.6), 36), 'nido': ((1.4, -2.3, 1.5), (0, 0, 0.25), 48), 'cordon': ((0, -8, -2.5), (0, 0, -2.5), 45)}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = guardar(n)
        if len(sys.argv) > 2: foto(L, n, *VISTAS[n])
