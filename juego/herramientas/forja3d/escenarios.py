"""Las piezas de los escenarios de las películas (ui/escenas3d): pisos, arcadas, escombros, velas... Cada una sale a mov/forja/set_<nombre>.fj con un solo hueso.
    $PY escenarios.py <nombre>[,<nombre>] [foto]"""
import sys, os, math, numpy as np
from numba import njit
import forja as f, exportar as ex
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot

@njit(cache=True, fastmath=True)
def h1(i): v = math.sin(i * 127.1 + 311.7) * 43758.5453; return v - math.floor(v)
# ------------------------------------------------------------------ el pozo de la brasa (acto 1): losas en anillos, partidas desde el medio, y la boca que arde
_AN = np.array([1.15, 2.05, 3.05, 4.25, 5.7, 7.4, 9.4, 11.8, 14.6])
@njit(cache=True, fastmath=True)
def raja(x, y):
    """Las grietas que salen de la boca: distancia al filo de la más cercana y su ancho."""
    r = math.sqrt(x * x + y * y) + 1e-6; a = math.atan2(y, x); m = 9.0; w = 0.0
    for i in range(9):
        b = i * 0.6981 + 0.45 * (h1(i) - 0.5) + 0.16 * ruido(r * 0.9, i * 3.1, 0.4) + 0.07 * ruido(r * 2.7, i * 7.7, 2.0); L = 3.2 + 6.5 * h1(i + 20); d = a - b; d -= 6.28318 * math.floor(d / 6.28318 + 0.5); q = abs(d) * r; k = max(0.0, 1 - r / L); e = (0.016 + 0.085 * k * k) * (0.55 + 0.9 * abs(ruido(r * 3.1, i * 1.7, 5.0)))
        if r < L and q - e < m - w: m, w = q, e
    return m, w
@njit(cache=True, fastmath=True)
def pozo_piso(x, y, z):
    r = math.sqrt(x * x + y * y); a = math.atan2(y, x); k = 0
    while k < _AN.shape[0] - 1 and r > _AN[k]: k += 1
    r0 = _AN[k - 1] if k > 0 else 0.0; r1 = _AN[k]; n = max(5, int(round(6.28318 * (r0 + r1) * 0.5 / (1.05 + 0.10 * k)))); of = h1(k + 3) * 6.28; t = (a + of) / 6.28318 * n; i = math.floor(t); u = t - i; s = int(i % n) + k * 97
    lado = min(u, 1 - u) / n * 6.28318 * r; bo = min(r - r0, r1 - r); cx = min(lado, bo) - 0.012 - 0.010 * h1(s + 5); al = -0.02 + 0.055 * (h1(s) - 0.5) + 0.030 * (h1(s + 1) - 0.5) * (u - 0.5) * 2 + 0.030 * (h1(s + 2) - 0.5) * ((r - r0) / (r1 - r0) - 0.5) * 2
    hu = al - 0.055 * suave(0.045, 0.0, cx + 0.018 * ruido(x * 5, y * 5, 1.0)) - 0.10 * suave(0.006, -0.01, cx)                        # canto gastado y junta
    hu -= 0.055 * suave(0.20, 0.0, cx + 0.10 * (ruido(x * 2.2, y * 2.2, 7.0) + 0.1)) * (1.0 if h1(s + 7) > 0.62 else 0.0)                                       # esquinas rotas
    c1, c2, q = celdas(x * 1.7, y * 1.7, 0.3, 3); hu -= 0.028 * suave(0.045, 0.0, c2 - c1) * (1.0 if h1(s + 9) > 0.45 else 0.0)                                  # losas quebradas
    hu += 0.010 * fbm(x * 3, y * 3, 0.0, 4) + 0.0035 * fbm(x * 14, y * 14, 2.0, 3); d, w = raja(x, y); hu -= 0.42 * suave(w + 0.05, w * 0.4, d); hu -= 3.0 * suave(1.18, 0.80, r + 0.16 * ruido(x * 3, y * 3, 3.0)); hu += 0.07 * suave(w + 0.30, w + 0.03, d) * suave(6, 1.5, r)
    return (z - hu) * 0.55
# ------------------------------------------------------------------ una bahía de arcada gótica: dos pilares de haz, el arco apuntado con sus molduras y la tracería partida (x a lo ancho, 3,2 m; y el fondo)
@njit(cache=True, fastmath=True)
def _arco(x, z, R, c, z0):   # distancia al arco apuntado de radio R con centros en ±c, desde z0
    X = abs(x); return math.sqrt((X + c) ** 2 + max(z - z0, 0.0) ** 2) - R if z > z0 else X - (R - c)
@njit(cache=True, fastmath=True)
def pilar(x, y, z, r):   # haz de columnillas
    a = math.atan2(y, x); R = math.sqrt(x * x + y * y); k = math.floor(a / 0.7854 + 0.5) * 0.7854; q = a - k; u, v = R * math.cos(q) - r, R * math.sin(q); return une(R - r * 0.92, math.sqrt(u * u + v * v) - r * 0.30, 0.012)
@njit(cache=True, fastmath=True)
def arcada(x, y, z):
    X = 1.6 - abs(x); zc = 3.35; d = pilar(X, y, z, 0.27); d = max(d, -z - 0.1, z - 3.6)
    R = math.sqrt(X * X + y * y); b = max(max(abs(X), abs(y)) - 0.44, z - 0.34, -z - 0.1); b = une(b, max(R - 0.42, z - 0.46, 0.30 - z), 0.02); b = une(b, math.sqrt((R - 0.35) ** 2 + (z - 0.50) ** 2) - 0.045, 0.015); d = une(d, b, 0.02)
    ca = max(R - 0.30 - 0.22 * suave(3.10, 3.46, z), z - 3.50, 3.06 - z) - 0.030 * max(0.0, math.sin(math.atan2(y, X) * 9)) * suave(3.12, 3.3, z) * suave(3.46, 3.36, z); d = une(d, ca, 0.02); d = une(d, max(max(abs(X), abs(y)) - 0.46, z - 3.62, 3.48 - z), 0.012); d = une(d, math.sqrt((R - 0.33) ** 2 + (z - 3.05) ** 2) - 0.035, 0.01)
    # el muro de arriba, con el vano apuntado y tres molduras
    g = _arco(x, z, 2.05, 0.86, 3.58); m = max(abs(y) - 0.40, z - 6.7, 3.58 - z, -g); m = max(m, abs(x) - 1.601)
    for i in range(3): e = 0.07 + 0.11 * i; m = une(m, max(math.sqrt((g + e - 0.02) ** 2 + (abs(y) - 0.40 + 0.03 * i) ** 2) - 0.050, 3.56 - z, abs(x) - 1.601), 0.012)
    hi = math.floor(z / 0.42); u = x / 0.78 + 0.5 * (hi % 2); m += 0.010 * suave(0.014, 0.0, min(abs(z / 0.42 - hi - 0.5) * -0.42 + 0.21, abs(u - math.floor(u) - 0.5) * -0.78 + 0.39)); d = min(d, m)
    # la tracería: un mainel, dos arquitos y un ojo, rotos
    t = max(abs(y) - 0.075, g + 0.02 - 0.0); ma = max(math.sqrt(x * x + y * y * 0.6) - 0.062, z - 3.75); ar = max(abs(_arco(abs(x) - 0.59, z, 0.98, 0.44, 3.0)) - 0.050, 2.7 - z, z - 4.05); oj = abs(math.sqrt(x * x + (z - 4.45) ** 2) - 0.42) - 0.055; lo = max(abs(math.sqrt((abs(x) - 0.20) ** 2 + (abs(z - 4.45) - 0.20) ** 2) - 0.20) - 0.028, oj - 0.02)
    tr = max(min(min(ma, ar), min(oj, lo)), abs(y) - 0.075); li = 0.52 + 0.55 * ruido(x * 1.5 + 2, 2.0, z * 1.3) + 0.10 * ruido(x * 7, 1.0, z * 7); tr = max(tr, g, -g - li); tr = max(tr, -max(-g - li, z - 9.0)) if False else tr; d = une(d, tr, 0.012)   # lo que quedó, siempre agarrado del arco
    return d + 0.010 * fbm(x * 2.2, y * 2.2, z * 2.2, 4) + 0.0045 * fbm(x * 12, y * 12, z * 12, 3) + 0.05 * max(0.0, ruido(x * 1.9 + 4, y * 1.9, z * 1.9) - 0.42)
# ------------------------------------------------------------------ escombros: sillares partidos y cascajo
_ES = np.random.default_rng(7)
def _bloques(n, ancho, r):
    B = []
    for i in range(n): a = r.uniform(0, 6.283); q = ancho * r.uniform(0, 1) ** 0.7; s = 0.34 * r.uniform(0.35, 1) * (1.15 - 0.6 * q / ancho); B.append((math.cos(a) * q, math.sin(a) * q, s * 0.45 + 0.42 * max(0, 1 - q / ancho * 1.25) * r.uniform(0, 1), s, s * r.uniform(0.5, 0.95), s * r.uniform(0.4, 0.7), *r.uniform(-0.7, 0.7, 2), r.uniform(0, 3.14)))
    return np.array(B)
_BL = _bloques(46, 1.35, _ES)
@njit(cache=True, fastmath=True)
def escombro(x, y, z):
    d = z + 0.02 - 0.34 * suave(1.25, 0.1, math.sqrt(x * x + y * y)) * (0.8 + 0.5 * ruido(x * 3, y * 3, 0.0)) - 0.03 * fbm(x * 9, y * 9, 0.0, 3); d = max(d, math.sqrt(x * x + y * y) - 1.42 - 0.22 * ruido(x * 2.1, y * 2.1, 5.0) - 0.05 * ruido(x * 9, y * 9, 1.0))
    for i in range(_BL.shape[0]):
        b = _BL[i]; dx, dy, dz = x - b[0], y - b[1], z - b[2]
        if dx * dx + dy * dy + dz * dz > (b[3] * 1.8 + 0.1) ** 2: d = min(d, math.sqrt(dx * dx + dy * dy + dz * dz) - b[3] * 1.55); continue
        dx, dy = giro(dx, dy, b[8]); dy, dz = giro(dy, dz, b[6]); dx, dz = giro(dx, dz, b[7]); q = caja(dx, dy, dz, 0, 0, 0, b[3], b[4], b[5], 0.018); q = max(q, (dx * (h1(i) - 0.5) + dy * (h1(i + 1) - 0.5) + dz * (h1(i + 2) - 0.3)) * 1.6 - b[3] * 0.34 + 0.05 * ruido(dx * 9, dy * 9, dz * 9)); d = min(d, q)
    return d + 0.008 * fbm(x * 8, y * 8, z * 8, 4)
# ------------------------------------------------------------------ velas de cera en el piso, con su charco
_VE = np.array([(0.0, 0.0, 0.34, 0.040), (0.13, 0.05, 0.22, 0.036), (-0.11, 0.08, 0.17, 0.042), (0.05, -0.14, 0.12, 0.038), (-0.09, -0.10, 0.25, 0.034), (0.21, -0.07, 0.08, 0.040), (-0.22, -0.02, 0.10, 0.036)])
@njit(cache=True, fastmath=True)
def velones(x, y, z):
    R = math.sqrt(x * x + y * y); d = z - 0.016 * suave(0.36, 0.18, R + 0.05 * ruido(x * 9, y * 9, 0)) - 0.004 * ruido(x * 20, y * 20, 1.0); d = max(d, -z - 0.01, R - 0.27 - 0.09 * ruido(math.cos(math.atan2(y, x)) * 1.6, math.sin(math.atan2(y, x)) * 1.6, 3.0))
    for i in range(_VE.shape[0]):
        cx, cy, al, r = _VE[i]; dx, dy = x - cx, y - cy; q = math.sqrt(dx * dx + dy * dy); th = math.atan2(dy, dx); g = 0.006 * max(0.0, math.sin(th * 5 + i * 2 + z * 12)) * suave(al, 0.02, z) + 0.004 * ruido(th * 2, z * 14, i * 3.0) + 0.020 * suave(0.06, 0.0, z); e = max(q - r - g, z - al - 0.004 * math.sin(th * 2 + i), -z); e = quita(e, huevo(dx, dy, z, 0, 0, al + 0.004, r * 0.72, r * 0.72, 0.013), 0.004)
        for k in range(5): b = (k + 0.6 * h1(i * 7 + k)) * 1.2566; L = al * (0.25 + 0.7 * h1(i * 11 + k)); e = une(e, hueso(dx, dy, z, math.cos(b) * r, math.sin(b) * r, al * 0.96, math.cos(b) * r * 1.12, math.sin(b) * r * 1.12, L * 0.3, 0.0065, 0.0050), 0.006)
        d = une(d, e, 0.010)
    return d

# ================================================================== el muelle de Oyá (acto 2): tablas, barca, mangles, juncos, farol y Thor
def tubo(pts, r, lados=6, cierra=True):
    """Un tubo por una curva (sogas, ramas finas, juncos). r: número o uno por punto."""
    P = np.asarray(pts, float); n = len(P); R = np.full(n, r) if np.isscalar(r) else np.asarray(r, float); T_ = np.gradient(P, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True) + 1e-9; u = np.cross(T_[0], [0.31, 0.77, 0.55]); u /= np.linalg.norm(u); V, N, U = [], [], []; largo = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    for i in range(n):
        u = u - T_[i] * (u @ T_[i]); u /= np.linalg.norm(u) + 1e-9; w = np.cross(T_[i], u)
        for k in range(lados): a = k / lados * 2 * math.pi; d = u * math.cos(a) + w * math.sin(a); V.append(P[i] + d * R[i]); N.append(d); U.append((largo[i], a * R[i]))
    F = []
    for i in range(n - 1):
        for k in range(lados): a, b = i * lados + k, i * lados + (k + 1) % lados; F += [(a, b, b + lados), (a, b + lados, a + lados)]
    return np.array(V), np.array(N), np.array(F, np.int32), np.array(U)
def junta(L):
    V, N, T, U = [], [], [], []; b = 0
    for v, n, t, u in L: V.append(v); N.append(n); T.append(t + b); U.append(u); b += len(v)
    return np.concatenate(V), np.concatenate(N), np.concatenate(T).astype(np.int32), np.concatenate(U)
@njit(cache=True, fastmath=True)
def _casco(x):
    t = min(1.0, abs(x) / 3.6); B = 0.98 * (1 - t ** 2.7) + 0.02; S = 0.60 + 0.60 * t ** 3.0 + (0.34 * (x / 3.6) ** 4 if x > 0 else 0.10 * t ** 4); K = -0.34 * (1 - t ** 4) + 0.42 * t ** 9; return B, S, K
@njit(cache=True, fastmath=True)
def barca(x, y, z):
    B, S, K = _casco(x); h = min(1.0, max(0.0, (z - K) / (S - K))); w = B * math.sqrt(max(0.0, 1 - (1 - h) ** 2.7)); q = (z - K) / 0.150; fr = q - math.floor(q); pl = 0.024 * (1 - fr) - 0.006 * suave(0.05, 0.0, fr); Y = abs(y)
    d = max((Y - w - pl) * 0.75, z - S, K - 0.03 - z, abs(x) - 3.62); c = abs(x / 0.47 - math.floor(x / 0.47) - 0.5) * 0.47; e = 0.105 if c < 0.032 else 0.045
    ho = max(Y - max(0.0, w - e), (-0.10 + 0.5 * max(0.0, abs(x) / 3.6 - 0.75)) - z, abs(x) - 3.45); d = max(d, -ho)
    d = une(d, max(math.sqrt((Y - B * 1.01) ** 2 + (z - S) ** 2) - 0.048, abs(x) - 3.55), 0.015)                                     # la borda
    d = une(d, max(abs(y) - 0.035 - 0.02 * suave(0.3, 0.0, z), K - 0.11 - z, z - K - 0.02, abs(x) - 3.4), 0.02)                    # la quilla
    for X0, a in ((-2.45, 0.13), (-1.15, 0.12), (1.45, 0.12), (2.55, 0.10)):
        b0 = _casco(X0)[0]; d = min(d, caja(x, y, z, X0, 0, 0.335 + 0.02 * ruido(x * 3, y * 3, X0), a, b0 * 0.93, 0.020, 0.008))
    d = une(d, hueso(x, y, z, 3.42, 0, 0.75, 3.86, 0, 1.62, 0.075, 0.050), 0.03); d = une(d, hueso(x, y, z, 3.86, 0, 1.62, 3.78, 0, 1.98, 0.050, 0.040), 0.02); d = une(d, bola(x, y, z, 3.70, 0, 2.03, 0.070), 0.03); d = quita(d, bola(x, Y, z, 3.70, 0.075, 2.03, 0.032), 0.012)     # la roda, que termina en voluta
    d = une(d, hueso(x, y, z, -3.45, 0, 0.55, -3.66, 0, 1.36, 0.065, 0.048), 0.03)
    return d + 0.004 * fbm(x * 2.0, y * 9, z * 14, 3)
@njit(cache=True, fastmath=True)
def palo(x, y, z):                                                                                                                 # mástil, carlinga y la verga en diagonal
    d = hueso(x, y, z, 0.55, 0, -0.2, 0.42, 0, 4.75, 0.078, 0.046); d = une(d, bola(x, y, z, 0.42, 0, 4.80, 0.060), 0.02); d = min(d, caja(x, y, z, 0.55, 0, 0.0, 0.16, 0.14, 0.09, 0.02)); return min(d, hueso(x, y, z, -2.05, 0.11, 2.15, 2.45, 0.11, 5.25, 0.036, 0.024)) + 0.003 * fbm(x * 9, y * 9, z * 2, 3)
@njit(cache=True, fastmath=True)
def vela(x, y, z):                                                                                                                 # la vela, enrollada a la verga y amarrada
    ax, ay, az, bx, by, bz = -1.90, 0.10, 2.22, 2.25, 0.10, 5.08; dx, dy, dz = bx - ax, by - ay, bz - az; L2 = dx * dx + dy * dy + dz * dz; u = min(1.0, max(0.0, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / L2)); L = math.sqrt(L2); s = u * L; px, py, pz = x - ax - dx * u, y - ay - dy * u, z - az - dz * u + 0.045 * math.sin(s * 8.4) * 0.3; a = math.atan2(py, pz); r = 0.115 * (0.45 + 0.55 * math.sin(min(1.0, u * 1.12) * 3.05) ** 0.45); fr = s / 0.52 - math.floor(s / 0.52); r *= 1 - 0.42 * math.exp(-((fr - 0.5) / 0.09) ** 2); r += 0.020 * ruido(s * 5.0, math.cos(a) * 1.4, math.sin(a) * 1.4) + 0.010 * math.sin(a * 5 + s * 9 + 3 * ruido(s * 3, a, 1.0))
    return (math.sqrt(px * px + py * py + pz * pz) - r - 0.03 * max(0.0, -math.cos(a)) * abs(math.sin(s * 6.0))) * 0.7
@njit(cache=True, fastmath=True)
def muelle(x, y, z):                                                                                                               # va por x, de 0 a 6,4; las tablas atravesadas
    i = math.floor(x / 0.232); d = 9.0
    for k in (i - 1, i, i + 1):
        if k < 0 or k > 27: continue
        if h1(k * 3 + 1) > 0.93: continue
        g = 0.05 * (h1(k) - 0.5); X, Y = giro(x - (k + 0.5) * 0.232, y - 0.10 * (h1(k + 40) - 0.5), g); Z = z - 0.78 - 0.018 * (h1(k + 80) - 0.5) - 0.02 * (h1(k + 60) - 0.5) * Y; Z -= 0.012 * (Y * Y - 0.4) * (h1(k + 90) - 0.3); q = caja(X, Y, Z, 0, 0, 0, 0.102 - 0.012 * h1(k + 9), 0.98 + 0.07 * (h1(k + 20) - 0.5), 0.020, 0.006); q = max(q, abs(Y) - 0.96 - 0.05 * ruido(X * 14, k * 1.7, 0.0)); d = min(d, q)
    for s in (-1, 1): d = min(d, caja(x, y, z, 3.15, s * 0.70, 0.685, 3.25, 0.055, 0.070, 0.01))
    j = math.floor(x / 1.55 + 0.5)
    for k in (j - 1, j, j + 1):
        if k < 0 or k > 4: continue
        for s in (-1, 1):
            t = k * 7 + s; al = 0.98 + 0.36 * h1(t + 11) + (0.35 if k == 4 else 0.0); r = 0.098 + 0.012 * h1(t); q = hueso(x, y, z, k * 1.55 + 0.05, s * 0.955 + 0.03 * (h1(t + 2) - 0.5), -1.7, k * 1.55 + 0.05 + 0.05 * (h1(t + 3) - 0.5), s * 0.955, al, r, r * 0.93); q = max(q, z - al + 0.03 * ruido(x * 12, y * 12, t * 1.0))
            zz = z - (al - 0.24); q = une(q, max(math.sqrt((math.sqrt((x - k * 1.55 - 0.05) ** 2 + (y - s * 0.955) ** 2) - r) ** 2 + ((zz / 0.034 - math.floor(zz / 0.034 + 0.5)) * 0.034) ** 2) - 0.016, abs(zz) - 0.085), 0.003) if k in (2, 4) else q; d = min(d, q)
        d = min(d, caja(x, y, z, k * 1.55 + 0.05, 0, 0.59, 0.045, 0.98, 0.055, 0.01))
    # el palo del farol
    d = min(d, hueso(x, y, z, 5.85, -0.92, 0.2, 5.78, -0.90, 2.95, 0.060, 0.045)); d = une(d, hueso(x, y, z, 5.78, -0.90, 2.80, 5.80, -0.40, 2.92, 0.032, 0.026), 0.02); d = une(d, hueso(x, y, z, 5.79, -0.88, 2.45, 5.80, -0.58, 2.86, 0.020, 0.018), 0.015)
    return d + 0.0035 * fbm(x * 11, y * 2.2, z * 11, 3)
@njit(cache=True, fastmath=True)
def bultos(x, y, z):                                                                                                               # barril, cajones y la soga en rollo, encima del muelle
    d = 9.0
    for X0, Y0, Z0, e in ((1.55, 0.55, 0.80, 0.0), (2.18, 0.62, 0.80, 0.4)):
        X, Y, Z = x - X0, y - Y0, z - Z0; R = math.sqrt(X * X + Y * Y); a = math.atan2(Y, X); r = 0.225 + 0.050 * (1 - ((Z - 0.36) / 0.36) ** 2); k = a / 0.3927 + e; r -= 0.007 * suave(0.05, 0.0, abs(k - math.floor(k + 0.5))); q = max(R - r, Z - 0.72, -Z); q = max(q, -max(R - r + 0.035, 0.70 - Z)); 
        for h in (0.10, 0.24, 0.48, 0.62): q = min(q, max(abs(R - 0.232 - 0.050 * (1 - ((Z - 0.36) / 0.36) ** 2)) - 0.006, abs(Z - h) - 0.020))
        d = min(d, q)
    X, Y = giro(x - 0.72, y - 0.52, 0.22); Z = z - 1.06; q = caja(X, Y, Z, 0, 0, 0, 0.30, 0.27, 0.26, 0.008); q = max(q, -(max(caja(X, Y, Z, 0, 0, 0, 0.225, 0.40, 0.185, 0.0), 0.255 - abs(Y)))); q = max(q, -(max(caja(X, Y, Z, 0, 0, 0, 0.40, 0.195, 0.185, 0.0), 0.285 - abs(X)))); d = min(d, q)
    X, Y, Z = x - 3.35, y + 0.52, z - 0.80; R = math.sqrt(X * X + Y * Y); 
    for i in range(4): d = min(d, math.sqrt((R - 0.17 - 0.012 * i + 0.010 * ruido(math.atan2(Y, X) * 1.2, i * 3.0, 0.0)) ** 2 + (Z - 0.028 - 0.045 * i) ** 2) - 0.027)
    return d + 0.003 * fbm(x * 10, y * 10, z * 3, 3)
@njit(cache=True, fastmath=True)
def farol(x, y, z):                                                                                                                # colgado de su argolla en (0, 0, 0): hierro
    R = math.sqrt(x * x + y * y); a = math.atan2(y, x); k = math.floor(a / 1.0472 + 0.5) * 1.0472; q = a - k; u, v = R * math.cos(q), R * math.sin(q); Z = z + 0.30; d = max(abs(u - 0.0) - 0.105, abs(v) - 0.07, abs(Z + 0.13) - 0.010); d = min(d, max(u - 0.105, abs(Z - 0.115) - 0.010)); d = min(d, max(u - 0.105, abs(Z + 0.13) - 0.014))
    a2 = a - 0.5236; k2 = math.floor(a2 / 1.0472 + 0.5) * 1.0472; q2 = a2 - k2; u2, v2 = R * math.cos(q2) - 0.112, R * math.sin(q2); d = min(d, max(math.sqrt(u2 * u2 + v2 * v2) - 0.009, abs(Z) - 0.13)); d = min(d, max(u - 0.105 + 0.62 * (Z - 0.12), 0.12 - Z, -(u - 0.085 + 0.62 * (Z - 0.12))) if Z > 0.11 else 9.0); d = min(d, bola(x, y, Z, 0, 0, 0.292, 0.022))
    d = min(d, math.sqrt((math.sqrt(x * x + (Z - 0.335) ** 2) - 0.030) ** 2 + y * y) - 0.006); return min(d, max(R - 0.030, abs(Z + 0.095) - 0.030))
def _mangle(sem=5):
    """Tronco, raíces en zancos y ramas; las hojas, aparte."""
    r = np.random.default_rng(sem); C = []; P = [np.array([0, 0, 1.35])]; tr = [np.array([0, 0, 1.25]), np.array([0.10, -0.05, 2.2]), np.array([0.02, 0.10, 3.1]), np.array([0.22, 0.16, 4.0])]
    for a, b, ra, rb in zip(tr[:-1], tr[1:], (0.20, 0.165, 0.13), (0.165, 0.13, 0.09)): C.append((*a, *b, ra, rb))
    for i in range(15):
        an = i * 0.4189 * 1.0 + r.uniform(-0.2, 0.2); al = r.uniform(1.0, 2.1); d = np.array([math.cos(an), math.sin(an)]); L = r.uniform(0.7, 1.75) * (0.7 + al * 0.35); p0 = np.array([d[0] * 0.08, d[1] * 0.08, al]); n = 7; ant = p0
        for k in range(1, n + 1): t = k / n; q = np.array([d[0] * L * t ** 0.8, d[1] * L * t ** 0.8, al + 0.16 * math.sin(t * 2.2) - (al + 0.9) * t ** 2.3]) + r.uniform(-0.03, 0.03, 3); C.append((*ant, *q, 0.062 * (1 - 0.45 * (k - 1) / n), 0.062 * (1 - 0.45 * k / n))); ant = q
    puntas = []
    def rama(p, d, L, g, niv):
        n = 4; ant = p
        for k in range(1, n + 1): d = d + r.normal(0, 0.16, 3) + [0, 0, 0.05]; d /= np.linalg.norm(d); q = ant + d * L / n; C.append((*ant, *q, g * (1 - 0.5 * (k - 1) / n), g * (1 - 0.5 * k / n))); ant = q; (puntas.append((q, d)) if niv >= 2 or k > 2 else None)
        if niv < 3:
            for _ in range(3 if niv < 2 else 2): e = d + r.normal(0, 0.62, 3); e[2] = abs(e[2]) * 0.7 + 0.05; e /= np.linalg.norm(e); rama(ant, e, L * r.uniform(0.55, 0.8), g * 0.5, niv + 1)
    for i in range(7): an = i * 0.9 + r.uniform(-0.3, 0.3); q = tr[1 + i % 3]; e = np.array([math.cos(an), math.sin(an), r.uniform(0.25, 0.8)]); e /= np.linalg.norm(e); rama(q, e, r.uniform(0.9, 1.5), 0.070, 1)
    return np.array(C), puntas, r
_MC, _MP, _MR = _mangle()
@njit(cache=True, fastmath=True)
def mangle(x, y, z):
    d = 9.0
    for i in range(_MC.shape[0]):
        c = _MC[i]; mx, my, mz = (c[0] + c[3]) * 0.5, (c[1] + c[4]) * 0.5, (c[2] + c[5]) * 0.5; R = (x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2; h = 0.5 * math.sqrt((c[3] - c[0]) ** 2 + (c[4] - c[1]) ** 2 + (c[5] - c[2]) ** 2) + c[6]
        if R > (h + d + 0.05) ** 2: continue
        d = une(d, hueso(x, y, z, c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]), 0.035)
    return d + 0.010 * ruido(x * 9, y * 9, z * 3)
def hojas(puntas, r, por=27, largo=0.16):
    V, N, T, U = [], [], [], []
    for p, d in puntas:
        for _ in range(por):
            q = p + r.normal(0, 0.21, 3); e = r.normal(0, 1, 3) + [0, 0, -0.25]; e /= np.linalg.norm(e); n = np.cross(e, r.normal(0, 1, 3)); n /= np.linalg.norm(n); s = np.cross(n, e); L = largo * r.uniform(0.6, 1.25); w = L * 0.24; b = len(V); m = n * L * 0.10
            for a, u in ((q, (0, 0.5)), (q + e * L * 0.45 + s * w - m, (0.45, 1)), (q + e * L, (1, 0.5)), (q + e * L * 0.45 - s * w - m, (0.45, 0)), (q + e * L * 0.45 + m * 0.3, (0.45, 0.5))): V.append(a); N.append(n); U.append(u)
            T += [(b, b + 1, b + 4), (b + 1, b + 2, b + 4), (b + 2, b + 3, b + 4), (b + 3, b, b + 4)]
    return np.array(V), np.array(N), np.array(T, np.int32), np.array(U)
def juncos(n=130, radio=0.75, sem=3):
    r = np.random.default_rng(sem); V, N, T, U = [], [], [], []
    for i in range(n):
        a = r.uniform(0, 6.283); q = radio * math.sqrt(r.uniform(0, 1)); p = np.array([math.cos(a) * q, math.sin(a) * q, -0.35]); L = r.uniform(0.9, 2.15) * (1.15 - 0.4 * q / radio); d = np.array([math.cos(a) * 0.20 + r.normal(0, 0.13), math.sin(a) * 0.20 + r.normal(0, 0.13), 1.0]); cae = np.array([math.cos(a + r.normal(0, 0.8)), math.sin(a + r.normal(0, 0.8)), 0]) * r.uniform(0.05, 0.55); g = r.uniform(0, 3.14); s = np.array([math.cos(g), math.sin(g), 0]); w = r.uniform(0.008, 0.017); b = len(V)
        for k in range(8): t = k / 7; c = p + d * L * t + cae * L * t ** 2.6 - [0, 0, 0.30 * np.linalg.norm(cae) * L * t ** 3]; ww = w * (1 - t ** 2.2) + 0.0006; nn = np.cross(s, d); nn /= np.linalg.norm(nn); V += [c - s * ww, c + s * ww]; N += [nn, nn]; U += [(t * L, 0), (t * L, 1)]
        for k in range(7): e = b + k * 2; T += [(e, e + 1, e + 3), (e, e + 3, e + 2)]
    return np.array(V), np.array(N), np.array(T, np.int32), np.array(U)
@njit(cache=True, fastmath=True)
def remo(x, y, z): return une(hueso(x, y, z, 0, 0, 0, 3.15, 0, 0, 0.024, 0.021), max(huevo(x, y, z, 3.52, 0, 0, 0.50, 0.095, 0.30), abs(z) - 0.011, x - 3.95), 0.03) + 0.0015 * ruido(x * 5, y * 40, z * 40)
# Thor: un bóxer sentado, mirando a +x
@njit(cache=True, fastmath=True)
def thor(x, y, z):
    Y = abs(y); d = huevo(x, y, z, -0.10, 0, 0.235, 0.190, 0.150, 0.190); d = une(d, hueso(x, y, z, -0.06, 0, 0.29, 0.115, 0, 0.475, 0.140, 0.128), 0.09); d = une(d, huevo(x, y, z, 0.135, 0, 0.415, 0.105, 0.118, 0.155), 0.05)              # grupa, lomo y pecho hondo
    d = une(d, hueso(x, y, z, 0.085, 0, 0.53, 0.165, 0, 0.700, 0.100, 0.074), 0.06)                                                                                                                                                  # cuello
    d = une(d, huevo(x, y, z, 0.195, 0, 0.778, 0.094, 0.090, 0.082), 0.035); d = une(d, huevo(x, Y, z, 0.215, 0.050, 0.745, 0.055, 0.036, 0.045), 0.03)                                                                                    # cráneo ancho y cachetes
    d = une(d, caja(x, y, z, 0.288, 0, 0.748, 0.030, 0.034, 0.026, 0.024), 0.018); d = une(d, huevo(x, Y, z, 0.300, 0.034, 0.722, 0.042, 0.028, 0.046), 0.012); d = une(d, huevo(x, y, z, 0.302, 0, 0.688, 0.036, 0.034, 0.018), 0.012); d = une(d, huevo(x, y, z, 0.338, 0, 0.778, 0.018, 0.024, 0.017), 0.008)   # hocico corto y cuadrado, belfos, mandíbula y nariz
    d = une(d, huevo(x, Y, z, 0.252, 0.044, 0.822, 0.026, 0.024, 0.013), 0.016); d = quita(d, bola(x, Y, z, 0.283, 0.047, 0.797, 0.0135), 0.006); d = une(d, bola(x, Y, z, 0.272, 0.046, 0.797, 0.0135), 0.002); d = quita(d, max(abs(z - 0.704 + 0.10 * (x - 0.30)) - 0.0024, 0.262 - x), 0.004); d = quita(d, max(abs(y) - 0.0016, 0.322 - x, 0.765 - z - 0.0, z - 0.80), 0.003)
    yo = Y - 0.080 - 0.42 * max(0.0, 0.842 - z) + 1.6 * max(0.0, 0.842 - z) ** 2; d = une(d, huevo(x - 0.30 * (0.80 - z), yo, z, 0.178, 0, 0.796, 0.037, 0.0085, 0.056), 0.012)                                        # orejas caídas, dobladas
    d = une(d, huevo(x, Y, z, -0.055, 0.125, 0.165, 0.155, 0.070, 0.135), 0.045); d = une(d, hueso(x, Y, z, 0.045, 0.150, 0.075, -0.075, 0.155, 0.035, 0.050, 0.036), 0.03); d = une(d, hueso(x, Y, z, -0.075, 0.155, 0.035, 0.110, 0.150, 0.028, 0.030, 0.034), 0.02)     # muslos, corvejones y patas de atrás
    d = une(d, hueso(x, Y, z, 0.145, 0.092, 0.360, 0.165, 0.088, 0.190, 0.054, 0.038), 0.035); d = une(d, hueso(x, Y, z, 0.165, 0.088, 0.190, 0.175, 0.088, 0.045, 0.036, 0.030), 0.02); d = une(d, huevo(x, Y, z, 0.200, 0.088, 0.026, 0.052, 0.036, 0.026), 0.018)
    d = une(d, hueso(x, y, z, -0.275, 0, 0.215, -0.335, 0, 0.262, 0.026, 0.016), 0.02)                                                                                                                                               # el rabito
    m = 0.006 * fbm(x * 14, y * 14, z * 14, 3) + 0.0016 * ruido(x * 60, y * 60, z * 38); return d + m
@njit(cache=True, fastmath=True)
def correa(x, y, z):                                                                                                               # el collar de cuero
    ux, uz = 0.08, 0.17; L = math.sqrt(ux * ux + uz * uz); ux /= L; uz /= L; px, pz = x - 0.135, z - 0.625; h = px * ux + pz * uz; r = math.sqrt((px - ux * h) ** 2 + (pz - uz * h) ** 2 + y * y); d = max(abs(r - 0.100) - 0.006, abs(h) - 0.017); return min(d, math.sqrt((x - 0.232) ** 2 + y * y + (z - 0.578) ** 2) - 0.016)

def hacer(n):
    if n == 'pozo':
        V, N, T = malla_sdf(pozo_piso, ((-7.2, -7.2, -1.7), (7.2, 7.2, 0.16)), 0.026, 170000, L=1.9); q = np.array([raja(*v[:2]) for v in V]); r = np.hypot(V[:, 0], V[:, 1]); c = np.clip(1 - (q[:, 0] - q[:, 1]) / 0.10, 0, 1) * np.clip((-V[:, 2] - 0.05) / 0.22, 0, 1); c = np.maximum(c, np.clip((-V[:, 2] - 0.25) / 0.9, 0, 1)); return [Pieza('piso', V, N, T, 0, uv=V[:, :2], calor=c)]
    if n == 'arcada': V, N, T = malla_sdf(arcada, ((-1.62, -0.62, -0.08), (1.62, 0.62, 6.72)), 0.020, 110000); return [Pieza('arcada', V, N, T, 0, uv=V[:, [0, 2]])]
    if n == 'escombro': V, N, T = malla_sdf(escombro, ((-1.75, -1.75, -0.05), (1.75, 1.75, 1.0)), 0.016, 52000); return [Pieza('escombro', V, N, T, 0, uv=V[:, :2])]
    if n == 'velones':
        V, N, T = malla_sdf(velones, ((-0.45, -0.45, -0.02), (0.45, 0.45, 0.40)), 0.0055, 26000); lz = np.zeros(len(V))
        for cx, cy, al, r in _VE: dd = np.hypot(V[:, 0] - cx, V[:, 1] - cy); lz = np.maximum(lz, np.where(dd < r * 1.6, np.clip(1 - (al - V[:, 2]) / 0.085, 0, 1), 0))
        return [Pieza('velas', V, N, T, 2, calor=lz)]
    if n == 'muelle':
        V, N, T = malla_sdf(muelle, ((-0.10, -1.16, -1.72), (6.70, 1.16, 3.05)), 0.0125, 90000); C, D, F = malla_sdf(bultos, ((0.30, -0.80, 0.70), (3.70, 1.02, 1.62)), 0.0095, 42000); return [Pieza('tablas', V, N, T, 1, uv=np.where((np.abs(N[:, 0]) < 0.99)[:, None] & (V[:, 2:3] > 0.70), V[:, [1, 0]], V[:, [2, 0]])), Pieza('bultos', C, D, F, 1, uv=C[:, [2, 0]])]
    if n == 'barca':
        V, N, T = malla_sdf(barca, ((-3.85, -1.12, -0.50), (4.05, 1.12, 2.18)), 0.0135, 110000); A, B, C = malla_sdf(palo, ((-2.2, -0.24, -0.25), (2.6, 0.24, 5.35)), 0.016, 14000); D, E_, F = malla_sdf(vela, ((-2.2, -0.22, 1.95), (2.5, 0.42, 5.35)), 0.016, 26000); S = []
        cu = lambda a, b, ca=0.0, m=14: [np.array(a) * (1 - t) + np.array(b) * t - [0, 0, ca * 4 * t * (1 - t)] for t in np.linspace(0, 1, m)]
        for q in (((0.42, 0, 4.62), (-0.55, 0.96, 0.66)), ((0.42, 0, 4.62), (-0.55, -0.96, 0.66)), ((0.42, 0, 4.62), (1.35, 0.90, 0.68)), ((0.42, 0, 4.62), (1.35, -0.90, 0.68)), ((0.42, 0, 4.70), (3.78, 0, 1.90)), ((0.42, 0, 4.70), (-3.64, 0, 1.32))): S.append(tubo(cu(*q, 0.05), 0.011, 5))
        for i in range(8): u = (i + 0.5) / 8; c = np.array([-1.90, 0.10, 2.22]) * (1 - u) + np.array([2.25, 0.10, 5.08]) * u; e = np.array([4.15, 0, 2.86]); e /= np.linalg.norm(e); w = np.cross(e, [0, 1, 0]); S.append(tubo([c + (np.array([0, 1, 0]) * math.cos(a) + w * math.sin(a)) * 0.088 for a in np.linspace(0, 6.6, 18)], 0.012, 5))
        S.append(tubo([[2.3 + 0.02 * math.sin(t * 9), 0.11, 5.1 - t * 1.6] for t in np.linspace(0, 1, 10)], 0.010, 5)); a, b, c, u = junta(S); return [Pieza('casco', V, N, T, 1, uv=V[:, [0, 2]]), Pieza('palo', A, B, C, 1, uv=np.stack([A[:, 2] * 1.2 + A[:, 0], A[:, 1]], 1)), Pieza('vela', D, E_, F, 10, uv=np.stack([(D[:, 0] * 0.82 + D[:, 2] * 0.57), D[:, 1] * 3], 1)), Pieza('sogas', a, b, c, 10, uv=u)]
    if n == 'farol':
        V, N, T = malla_sdf(farol, ((-0.14, -0.14, -0.46), (0.14, 0.14, 0.09)), 0.0040, 16000); return [Pieza('farol', V, N, T, 3, uv=V[:, [0, 2]])]
    if n == 'mangle':
        lo, hi = _MC[:, [0, 1, 2]].min(0), _MC[:, [3, 4, 5]].max(0); V, N, T = malla_sdf(mangle, (tuple(np.minimum(lo, _MC[:, [3, 4, 5]].min(0)) - 0.15), tuple(np.maximum(hi, _MC[:, [0, 1, 2]].max(0)) + 0.15)), 0.030, 46000); A, B, C, U = hojas(_MP, _MR); H = Pieza('hojas', A, B, C, 11, uv=U); H.sueltos = 4; return [Pieza('tronco', V, N, T, 8, uv=V[:, [2, 0]]), H]
    if n == 'remo': V, N, T = malla_sdf(remo, ((-0.05, -0.14, -0.06), (4.05, 0.14, 0.06)), 0.0085, 7000); return [Pieza('remo', V, N, T, 1, uv=V[:, [0, 1]])]
    if n == 'juncos': V, N, T, U = juncos(); J = Pieza('juncos', V, N, T, 11, uv=U); J.sueltos = 14; return [J]
    if n == 'thor':
        V, N, T = malla_sdf(thor, ((-0.42, -0.26, -0.02), (0.42, 0.26, 0.92)), 0.0062, 42000); A, B, C = malla_sdf(correa, ((0.0, -0.13, 0.50), (0.28, 0.13, 0.74)), 0.0040, 5000); bl = np.clip((0.12 - V[:, 2]) / 0.06, 0, 1) * (np.abs(V[:, 0] - 0.10) < 0.2) + np.exp(-(((V - [0.30, 0, 0.71]) / [0.05, 0.030, 0.045]) ** 2).sum(1)) * 0.0 + np.clip(1 - np.abs(V[:, 1]) / 0.045, 0, 1) * np.clip((V[:, 0] - 0.16) / 0.05, 0, 1) * np.clip((0.55 - V[:, 2]) / 0.08, 0, 1); ne = np.exp(-(((V - [0.330, 0, 0.735]) / [0.060, 0.070, 0.060]) ** 4).sum(1)) + np.exp(-(((np.abs(V) - [0.280, 0.047, 0.797]) / [0.022, 0.020, 0.018]) ** 2).sum(1)); return [Pieza('thor', V, N, T, 12, uv=V[:, [0, 2]], calor=np.clip(bl, 0, 1), var=np.clip(ne * 1.3, 0, 1)), Pieza('correa', A, B, C, 13, uv=A[:, [1, 2]])]
    raise SystemExit('no conozco ' + n)
def guardar(n):
    L = hacer(n); f.hornear_oclusion(L, h=0.05 if n in ('pozo', 'arcada', 'mangle') else 0.02, largo=1.6 if n in ('pozo', 'arcada', 'mangle') else 0.5, rayos=140)
    for p in L: f.curvatura(p); p.huesos = np.zeros((len(p.V), 4), int); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../public_prueba/mov/forja/set_{n}.fj'), L, [dict(n='raiz', p=-1, a=[0, 0, 0])], dict(id='set_' + n, telas=[], puntos=[list(map(float, q)) for q in _VE] if n == 'velones' else []), poca=0.4); return L
def foto(L, n, ojo, mira, lente=40):
    import ver; ver.foto([(p.V, p.N, p.T, np.concatenate([np.tile([[0.22, 0.20, 0.18]], (len(p.V), 1)), p.calor[:, None]], 1), 0, 0.8) for p in L], f'/tmp/w/forja/set_{n}.png', ojo=ojo, mira=mira, tam=(900, 560), lente=lente, muestras=10, luces=[((-3, -3, 5), (1, 0.9, 0.8), 900, 0.6), ((4, 3, 3), (0.5, 0.6, 1), 500, 1.0)])
VISTAS = {'pozo': ((0, -7.0, 3.4), (0, 0, -0.2)), 'arcada': ((-2.6, -8.5, 2.6), (0, 0, 3.2)), 'escombro': ((-1.5, -3.4, 2.0), (0, 0, 0.3)), 'velones': ((-0.4, -1.1, 0.6), (0, 0, 0.12)), 'muelle': ((8.2, -5.6, 3.2), (3.2, 0, 0.7)), 'barca': ((5.8, -7.6, 3.4), (0, 0, 1.6)), 'farol': ((0.5, -0.9, 0.05), (0, 0, -0.18)), 'mangle': ((4.0, -8.5, 2.2), (0, 0, 2.3)), 'juncos': ((0.5, -4.0, 1.2), (0, 0, 0.6)), 'thor': ((1.5, -1.6, 0.8), (0, 0, 0.42)), 'remo': ((2, -4.5, 1.5), (2, 0, 0))}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = guardar(n)
        if len(sys.argv) > 2: foto(L, n, *VISTAS[n])
