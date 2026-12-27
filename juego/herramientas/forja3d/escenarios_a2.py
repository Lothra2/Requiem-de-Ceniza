"""La Cámara del Rey (películas del acto 2: ui/escenas3d/a2_camara.ts y a2_sombra.ts): el piso de rombos, la columna, el rey sentado, el brasero, la pared del fondo y lo que quedó de él.
    $PY escenarios_a2.py <nombre>[,<nombre>] [foto]      nombres: piso, columna, estatua, brasero, pared, monton, brasa. Salen a mov/forja/set_rey_<nombre>.fj
La materia (rombos con filete, signos grabados, pórfido, oro) la pinta la tarjeta: MAT_REY en ui/escenas3d/rey_sala.ts. 0 piso, 1 fuste con signos, 2 basalto, 3 pórfido, 4 oro viejo, 5 polvo de oro, 6 carbón, 7 la pared del fondo, 8 su lámina de oro."""
import sys, os, math, numpy as np
from numba import njit, prange
import forja as f, exportar as ex
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza
from khamer import mascara, cresta
SAL = '/tmp/w/forja/khamer'
@njit(cache=True, fastmath=True)
def h1(i): v = math.sin(i * 127.1 + 311.7) * 43758.5453; return v - math.floor(v)
# ------------------------------------------------------------------ el piso: rombos de 1,63 m (la misma cuenta la hace el pincel para el filete de oro)
LO = 1.626
@njit(cache=True, fastmath=True)
def piso_h(x, y):
    """El alto del piso: losas apenas hundidas o ladeadas, la junta, las esquinas comidas y las que se partieron."""
    p, q = (x + y) * 0.70710678, (x - y) * 0.70710678; i, j = math.floor(p / LO + 0.5), math.floor(q / LO + 0.5); fp, fq = p - i * LO, q - j * LO; e = 0.5 * LO - max(abs(fp), abs(fq)); s = i * 37 + j * 101 + 5000
    h = 0.020 * (h1(s) - 0.5) + 0.016 * (h1(s + 1) - 0.5) * fp / LO * 2 + 0.016 * (h1(s + 2) - 0.5) * fq / LO * 2 - (0.045 if h1(s + 7) > 0.93 else 0.0)
    e2 = e + 0.010 * ruido(x * 7, y * 7, 1.0); h -= 0.040 * suave(0.012, -0.004, e2) + 0.006 * suave(0.045, 0.010, e2); es = 0.5 * LO * 2 - abs(fp) - abs(fq)
    if h1(s + 4) > 0.55: h -= 0.035 * suave(0.16, 0.02, es + 0.10 * ruido(x * 5, y * 5, 4.0))                                   # la esquina comida
    if h1(s + 9) > 0.62: a, b, _ = celdas(x * 1.35, y * 1.35, 0.7, 5); h -= 0.030 * suave(0.030, 0.0, b - a) - 0.012 * (h1(int(a * 0) + s) - 0.5)   # partida
    return h + 0.0016 * fbm(x * 6, y * 6, 0.0, 3)
@njit(parallel=True, fastmath=True)
def _altos(X, Y):
    H = np.empty(X.shape)
    for i in prange(X.shape[0]):
        for j in range(X.shape[1]): H[i, j] = piso_h(X[i, j], Y[i, j])
    return H
def llano(fn_altos, a, b, h, tris):
    """Una malla de alturas simplificada (los puntos vuelven a su alto exacto)."""
    import fast_simplification as fs; x, y = np.arange(a[0], b[0] + h / 2, h), np.arange(a[1], b[1] + h / 2, h); X, Y = np.meshgrid(x, y, indexing='ij'); H = fn_altos(X, Y); n, m = X.shape; ix = np.arange(n * m).reshape(n, m); A, B, C, D = ix[:-1, :-1].ravel(), ix[1:, :-1].ravel(), ix[1:, 1:].ravel(), ix[:-1, 1:].ravel(); T = np.concatenate([np.stack([A, B, C], 1), np.stack([A, C, D], 1)]).astype(np.int32)
    v, t = fs.simplify(np.stack([X, Y, H], -1).reshape(-1, 3).astype(np.float32), T, max(0.0, 1 - tris / len(T)), agg=5); v = v.astype(float); v[:, 2] = fn_altos(v[:, 0:1], v[:, 1:2])[:, 0]; N = f.normales_malla(v, t); return v, N * np.sign(N[:, 2:3]), t
# ------------------------------------------------------------------ la columna: un haz de ocho papiros atado arriba, sobre su disco (10,2 m)
_CZ, _CR = np.array([0.38, 0.62, 1.05, 1.9, 4.5, 7.3, 7.9]), np.array([0.74, 0.86, 0.93, 0.92, 0.86, 0.75, 0.73])
@njit(cache=True, fastmath=True)
def columna(x, y, z):
    r = math.sqrt(x * x + y * y); th = math.atan2(y, x); lo = abs(math.cos(4 * th)) ** 0.55; R = np.interp(z, _CZ, _CR); d = max((r - R * (0.915 + 0.085 * lo)) * 0.85, 0.30 - z, z - 8.0)
    b = max(r - 1.20 + 0.025 * suave(0.05, 0.0, abs(z - 0.20)), z - 0.40, -z - 0.05); b = une(b, math.sqrt(max(r - 1.13, 0.0) ** 2 + (z - 0.32) ** 2) - 0.09 if r > 1.0 else 9.0, 0.02); d = une(d, b, 0.03)
    if 0.35 < z < 2.0:   # las hojas del pie
        a = th * 4 / math.pi; k = abs((a - math.floor(a)) * 2 - 1); k2 = abs((a + 0.5 - math.floor(a + 0.5)) * 2 - 1); g1, g2 = (z - 0.40 - 1.42 * (1 - k ** 1.45)) * 0.42, (z - 0.40 - 0.98 * (1 - k2 ** 1.45)) * 0.42; d -= 0.026 * suave(0.012, -0.012, g1) + 0.030 * suave(0.012, -0.012, g2) + 0.010 * cresta(g1, -0.030, 0.016) + 0.010 * cresta(g2, -0.030, 0.016) + 0.012 * suave(0.05, 0.0, k) * suave(0.0, -0.05, g1)
    for i in range(5): d = une(d, math.sqrt((r - 0.735) ** 2 + (z - 7.36 - 0.135 * i) ** 2) - 0.062, 0.010)
    if z > 7.7:
        u = min(1.0, max(0.0, (z - 7.95) / 1.60)); Rc = 0.735 + 0.30 * math.sin(math.pi * min(1.0, u * 1.12)) ** 0.85 * (1 - 0.35 * u); l2 = abs(math.cos(4 * th + 0.4)) ** 0.7; d = une(d, max((r - Rc * (0.93 + 0.07 * l2)) * 0.8, 7.9 - z, z - 9.55), 0.02); d = min(d, max(max(abs(x), abs(y)) - 0.80, z - 10.12, 9.52 - z))
    # lo que se comió el tiempo: un bocado arriba y la piel saltada
    m = 0.5 + 0.5 * ruido(x * 0.9 + 3, y * 0.9, z * 0.7); d += 0.050 * suave(0.80, 0.92, m) + 0.010 * suave(0.62, 0.70, 0.5 + 0.5 * ruido(x * 2.4, y * 2.4 + 5, z * 2.4)); return d + 0.004 * fbm(x * 5, y * 5, z * 5, 3)
# ------------------------------------------------------------------ un rey de los de antes, sentado (mira a -Y, 5,3 m): bloque, manos en las rodillas, la máscara de su casta
@njit(cache=True, fastmath=True)
def estatua(x, y, z):
    X = abs(x); d = caja(x, y, z, 0, 0.02, 0.26, 1.06, 1.50, 0.26, 0.03); d = min(d, caja(x, y, z, 0, 0.55, 1.16, 0.88, 0.90, 0.70, 0.03)); d = une(d, caja(x, y, z, 0, 1.24, 2.35, 0.70, 0.18, 1.95, 0.06), 0.05)
    c = hueso(X, y, z, 0.33, 0.40, 2.05, 0.35, -0.78, 2.02, 0.30, 0.255); c = une(c, hueso(X, y, z, 0.35, -0.80, 1.98, 0.35, -0.80, 0.78, 0.245, 0.200), 0.08); c = une(c, max(huevo(X, y, z, 0.35, -1.00, 0.60, 0.17, 0.46, 0.17), 0.50 - z), 0.06); c = une(c, caja(x, y, z, 0, -0.18, 1.98, 0.40, 0.72, 0.20, 0.08), 0.08); c = une(c, caja(x, y, z, 0, -0.30, 1.20, 0.30, 0.42, 0.72, 0.05), 0.05)
    c = une(c, huevo(x, y, z, 0, 0.42, 2.80, 0.52, 0.34, 0.86), 0.14); c = une(c, hueso(X, y, z, 0.20, 0.42, 3.42, 0.76, 0.42, 3.34, 0.25, 0.24), 0.12); c = une(c, huevo(X, y, z, 0.25, 0.235, 3.14, 0.27, 0.115, 0.19), 0.12)
    c = une(c, hueso(X, y, z, 0.86, 0.40, 3.28, 0.84, 0.18, 2.42, 0.195, 0.165), 0.06); c = une(c, hueso(X, y, z, 0.84, 0.18, 2.40, 0.46, -0.60, 2.30, 0.165, 0.120), 0.05); c = une(c, caja(X, y, z, 0.41, -0.78, 2.31, 0.115, 0.215, 0.050, 0.045), 0.04)
    c = une(c, hueso(x, y, z, 0, 0.40, 3.45, 0, 0.32, 3.90, 0.22, 0.20), 0.08)
    # el tocado: el paño a rayas que cae a los lados, el abanico de piedra detrás y la barba
    if z > 3.2:
        k = suave(4.35, 3.35, z); n = max((math.sqrt((X / (0.40 + 0.26 * k)) ** 2 + ((y - 0.42) / (0.34 - 0.06 * k)) ** 2) - 1) * 0.30, 3.38 - z, z - 4.40); n = une(n, huevo(x, y, z, 0, 0.40, 4.24, 0.41, 0.40, 0.36), 0.06); n = max(n, -(y - 0.16 + 0.5 * max(0.0, X - 0.30))) ; n += 0.010 * math.sin(z * 42.0) * suave(0.05, 0.0, abs(n)); c = une(c, n, 0.02)
        s = 3.15; c = une(c, mascara(x / s, (y - 0.16) / s, (z - 4.14) / s) * s, 0.02); c = une(c, hueso(x, y, z, 0, -0.10, 3.80, 0, -0.16, 3.42, 0.060, 0.085), 0.02)
        r = math.sqrt(X * X + (z - 4.20) ** 2); an = math.atan2(x, z - 4.20); q = an * 9.0; q = abs(q - math.floor(q) - 0.5); fa = max(r - 1.02, abs(y - 0.80 - 0.10 * r) - 0.055 - 0.030 * suave(0.36, 0.46, q), 3.85 - z); fa = une(fa, max(math.sqrt((r - 0.99) ** 2 + (y - 0.90) ** 2) - 0.060, 3.85 - z), 0.02); c = min(c, fa)
    d = une(d, c, 0.025)
    # rajas y faltantes
    a, b, i = celdas(x * 0.85 + 4, y * 0.85, z * 0.85, 9); d += 0.045 * suave(0.030, 0.0, b - a); m = 0.5 + 0.5 * ruido(x * 1.3, y * 1.3 + 9, z * 1.3); d += 0.16 * suave(0.84, 0.93, m); return d + 0.006 * fbm(x * 4, y * 4, z * 4, 4)
# ------------------------------------------------------------------ el brasero: un cuenco de bronce sobre tres patas de león (1,25 m)
@njit(cache=True, fastmath=True)
def brasero(x, y, z):
    r = math.sqrt(x * x + y * y); th = math.atan2(y, x); u = math.sqrt((r / 0.46) ** 2 + ((z - 1.16) / 0.30) ** 2); c = max((u - 1) * 0.28, z - 1.16); c = max(c, -((math.sqrt((r / 0.41) ** 2 + ((z - 1.18) / 0.24) ** 2) - 1) * 0.23)); c = une(c, math.sqrt((r - 0.450) ** 2 + (z - 1.16) ** 2) - 0.030, 0.012); c = une(c, math.sqrt((r - 0.405) ** 2 + (z - 1.02) ** 2) - 0.014, 0.008); c = une(c, hueso(x, y, z, 0, 0, 0.90, 0, 0, 0.70, 0.050, 0.030), 0.03); c = une(c, bola(x, y, z, 0, 0, 0.66, 0.050), 0.01)
    k = math.floor(th / 2.0943951 + 0.5) * 2.0943951; a, b = r * math.cos(th - k), r * math.sin(th - k); q = hueso(a, b, z, 0.30, 0, 0.98, 0.40, 0, 0.62, 0.032, 0.028); q = une(q, hueso(a, b, z, 0.40, 0, 0.62, 0.27, 0, 0.22, 0.028, 0.024), 0.03); q = une(q, hueso(a, b, z, 0.27, 0, 0.22, 0.37, 0, 0.045, 0.026, 0.036), 0.02); q = une(q, huevo(a, b, z, 0.41, 0, 0.032, 0.070, 0.048, 0.034), 0.015); q = une(q, hueso(a, b, z, 0.29, 0, 0.30, 0.02, 0, 0.42, 0.013, 0.013), 0.01); c = une(c, q, 0.012)
    return c + 0.0012 * fbm(x * 30, y * 30, z * 30, 3)
@njit(cache=True, fastmath=True)
def carbon(x, y, z):
    r = math.sqrt(x * x + y * y); a, b, i = celdas(x * 11, y * 11, z * 11, 3); return max(z - 1.135 - 0.050 * suave(0.40, 0.0, r) - 0.060 * (0.6 - a), r - 0.395, 1.02 - z) * 0.6
# ------------------------------------------------------------------ la pared del fondo: el rey sin sombra en relieve de oro, y al lado, el hueco liso donde los otros reyes tienen la suya
@njit(cache=True, fastmath=True)
def _seg(x, z, ax, az, bx, bz, ra, rb):
    dx, dz = bx - ax, bz - az; t = min(1.0, max(0.0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return math.sqrt((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2) - ra - (rb - ra) * t
@njit(cache=True, fastmath=True)
def rey2(x, z):   # su silueta de frente, en sus medidas (2,3 de alto); menos de 0 adentro
    X = abs(x); d = max(math.sqrt(x * x + (z - 1.93) ** 2) - 0.37, 1.76 - z - 0.35 * X); d = min(d, (math.sqrt((x / 0.088) ** 2 + ((z - 1.88) / 0.135) ** 2) - 1) * 0.088); d = min(d, max(X - 0.055, abs(z - 1.70) - 0.08)); d = min(d, max(X - 0.10 - 0.62 * max(0.0, 1.70 - z), abs(z - 1.60) - 0.10)); d = min(d, max(X - 0.095 - 0.42 * max(0.0, z - 1.24), abs(z - 1.42) - 0.24)); d = min(d, max(X - 0.12 - 0.16 * max(0.0, 1.20 - z), abs(z - 0.90) - 0.30)); d = min(d, _seg(X, z, 0.085, 0.64, 0.095, 0.05, 0.050, 0.030)); d = min(d, _seg(X, z, 0.095, 0.03, 0.150, 0.02, 0.030, 0.022))
    d = min(d, _seg(X, z, 0.24, 1.58, 0.34, 1.32, 0.050, 0.038)); d = min(d, _seg(x, z, 0.34, 1.32, 0.40, 1.08, 0.038, 0.026)); d = min(d, _seg(x, z, -0.34, 1.32, -0.44, 1.22, 0.038, 0.030)); d = min(d, _seg(x, z, -0.44, 0.0, -0.44, 1.40, 0.016, 0.016)); return min(d, max(math.sqrt((x + 0.44) ** 2 + (z - 1.52) ** 2) - 0.085, z - 1.54))
KP = 3.05
@njit(cache=True, fastmath=True)
def adorno2(x, z):   # lo que lleva grabado encima (0 a 1: cuánto se hunde), en sus medidas: varillas del abanico, máscara, collar, cinto y plisado
    X = abs(x); r = math.sqrt(x * x + (z - 1.93) ** 2); a = 0.0
    if r > 0.155 and z > 1.70 - 0.35 * X: q = math.atan2(x, z - 1.93) * 7.0; a = max(suave(0.10, 0.03, abs(q - math.floor(q) - 0.5)) * suave(0.335, 0.325, r), suave(0.007, 0.003, abs(r - 0.338)))
    m = (math.sqrt((x / 0.088) ** 2 + ((z - 1.88) / 0.135) ** 2) - 1) * 0.088; a = a if m > 0.004 else 0.0; a = max(a, suave(0.007, 0.002, abs(m - 0.006)) * (1.0 if z > 1.74 else 0.0))
    if m < 0: a = max(a, suave(0.004, -0.003, (math.sqrt(((X - 0.038) / 0.024) ** 2 + ((z - 1.905) / 0.012) ** 2) - 1) * 0.012), suave(0.004, 0.001, abs(X - 0.012)) * suave(0.004, -0.004, abs(z - 1.865) - 0.035), suave(0.004, 0.001, abs(z - 1.805)) * suave(0.004, -0.002, X - 0.030))
    c = math.sqrt(x * x + (z - 1.80) ** 2)
    if 0.10 < c < 0.315 and z < 1.71 and X < 0.20: q = c / 0.034; a = max(a, suave(0.14, 0.05, abs(q - math.floor(q) - 0.5)))
    a = max(a, suave(0.006, 0.002, abs(abs(z - 1.205) - 0.024)) * suave(0.13, 0.12, X))
    if 0.61 < z < 1.175: q = x / (0.030 + 0.030 * (1.20 - z)); a = max(a, suave(0.16, 0.06, abs(q - math.floor(q) - 0.5)) * 0.8)
    return a
@njit(cache=True, fastmath=True)
def pared(x, y, z):   # 9,2 x 9 m, mira a -Y (y de 0 a 0,6)
    fi = math.floor(z / 0.92); u = x / 1.84 + 0.5 * (fi % 2); a = min(abs(z / 0.92 - math.floor(z / 0.92 + 0.5)) * 0.92, abs(u - math.floor(u + 0.5)) * 1.84); h = 0.018 * (h1(fi * 13 + math.floor(u + 0.5) * 7) - 0.5) - 0.026 * suave(0.012, 0.0, a + 0.004 * ruido(x * 6, 0.0, z * 6))
    g = rey2((x + 1.55) / KP, (z - 0.95) / KP) * KP; h += (0.085 - 0.028 * adorno2((x + 1.55) / KP, (z - 0.95) / KP)) * suave(0.03, -0.02, g) - 0.030 * suave(0.06, 0.015, abs(g - 0.055))                      # él, en relieve
    s = rey2((x - 2.05) / KP, (z - 0.95) / KP) * KP; h -= 0.070 * suave(0.015, -0.02, s)                                                              # el hueco donde iría su sombra
    h += 0.10 * suave(0.06, 0.0, abs(z - 8.45) - 0.18) + 0.10 * suave(0.06, 0.0, abs(z - 0.42) - 0.30); m = 0.5 + 0.5 * ruido(x * 0.6, 1.0, z * 0.6); h -= 0.10 * suave(0.80, 0.92, m) + 0.006 * fbm(x * 3, 2.0, z * 3, 4)
    return max(-y - h, y - 0.5) * 0.7
# ------------------------------------------------------------------ lo que quedó de él: un montón de polvo de oro
@njit(cache=True, fastmath=True)
def monton_h(x, y):
    r = math.sqrt(x * x * 0.80 + y * y * 1.25); b = r + 0.16 * ruido(x * 1.6, y * 1.6, 3.0); return 0.40 * suave(1.05, 0.0, b) ** 1.35 + 0.07 * suave(1.9, 0.6, b) + 0.010 * fbm(x * 5, y * 5, 0.0, 4) * suave(2.0, 1.2, b) - 0.05 * suave(1.7, 2.3, b)
@njit(parallel=True, fastmath=True)
def _monton(X, Y):
    H = np.empty(X.shape)
    for i in prange(X.shape[0]):
        for j in range(X.shape[1]): H[i, j] = monton_h(X[i, j], Y[i, j])
    return H
@njit(cache=True, fastmath=True)
def brasa(x, y, z): a, b, i = celdas(x * 14, y * 14, z * 14, 3); return huevo(x, y, z, 0, 0, 0, 0.088, 0.070, 0.060) + 0.020 * a + 0.010 * ruido(x * 30, y * 30, z * 30)

def hacer(n):
    if n == 'piso':
        V, N, T = llano(_altos, (-8.6, -11.4976), (8.6, 11.4976), 0.034, 120000); return [Pieza('piso', V, N, T, 0, uv=V[:, :2])]
    if n == 'columna':
        V, N, T = malla_sdf(columna, ((-1.32, -1.32, -0.04), (1.32, 1.32, 10.16)), 0.034, 52000); m = np.where((V[:, 2] < 0.41) | (V[:, 2] > 9.50), 2, np.where((V[:, 2] > 7.27) & (V[:, 2] < 7.98), 4, 1)); return [Pieza('columna', V, N, T, m, uv=V[:, [0, 2]])]
    if n == 'estatua':
        V, N, T = malla_sdf(estatua, ((-1.15, -1.56, -0.02), (1.15, 1.50, 5.32)), 0.032, 64000); r = np.hypot(V[:, 0], V[:, 2] - 4.20); s = 3.15; ma = (np.abs(V[:, 0]) < 0.26) & (V[:, 1] < 0.12) & (V[:, 2] > 3.70) & (V[:, 2] < 4.47); fa = (V[:, 1] > 0.66) & (r > 0.92) & (V[:, 2] > 3.86); return [Pieza('estatua', V, N, T, np.where(ma, 4, np.where(V[:, 2] < 0.53, 3, 2)), uv=V[:, [0, 2]], calor=np.where(fa, 1.0, 0.0))]
    if n == 'brasero':
        V, N, T = malla_sdf(brasero, ((-0.52, -0.52, -0.01), (0.52, 0.52, 1.21)), 0.0090, 26000); A, B, C = malla_sdf(carbon, ((-0.42, -0.42, 1.0), (0.42, 0.42, 1.26)), 0.011, 7000); return [Pieza('brasero', V, N, T, 4, uv=V[:, [0, 2]]), Pieza('carbon', A, B, C, 6, uv=A[:, :2], calor=np.clip(1 - np.hypot(A[:, 0], A[:, 1]) / 0.40, 0, 1) ** 0.6)]
    if n == 'pared':
        V, N, T = malla_sdf(pared, ((-4.6, -0.30, -0.04), (4.6, 0.30, 9.0)), 0.026, 96000, L=1.2); g = np.array([rey2((x + 1.55) / KP, (z - 0.95) / KP) * KP for x, _, z in V]); s = np.array([rey2((x - 2.05) / KP, (z - 0.95) / KP) * KP for x, _, z in V]); return [Pieza('pared', V, N, T, np.where((g < 0.0) & (V[:, 1] < 0.2), 8, 7), uv=V[:, [0, 2]], var=np.where(s < 0.055, 1.0, 0.0), calor=np.clip(1 - np.minimum(np.abs(g), np.abs(s)) / 0.6, 0, 1))]
    if n == 'monton': V, N, T = llano(_monton, (-2.3, -2.0), (2.3, 2.0), 0.022, 26000); vale = V[T][:, :, 2].max(1) > -0.03; T = T[vale]; return [Pieza('monton', V, N, T, 5, uv=V[:, :2])]
    if n == 'brasa': V, N, T = malla_sdf(brasa, ((-0.11, -0.10, -0.09), (0.11, 0.10, 0.09)), 0.0035, 6000); return [Pieza('brasa', V, N, T, 0, uv=V[:, :2], calor=np.ones(len(V)))]
    raise SystemExit('no conozco ' + n)
def guardar(n):
    L = hacer(n); g = n in ('piso', 'columna', 'estatua', 'pared'); f.hornear_oclusion(L, h=0.06 if g else 0.02, largo=1.5 if g else 0.4, rayos=130)
    for p in L: f.curvatura(p); p.huesos = np.zeros((len(p.V), 4), int); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../public_prueba/mov/forja/set_rey_{n}.fj'), L, [dict(n='raiz', p=-1, a=[0, 0, 0])], dict(id='set_rey_' + n, telas=[]), poca=0.4); return L
def foto(L, n, ojo, mira, lente=40):
    import ver; ver.foto([(p.V, p.N, p.T, np.array([[0.20, 0.19, 0.18], [0.20, 0.17, 0.16], [0.13, 0.13, 0.14], [0.22, 0.06, 0.06], [0.75, 0.50, 0.18], [0.55, 0.40, 0.18], [0.03, 0.03, 0.03], [0.16, 0.16, 0.17], [0.75, 0.50, 0.18]])[p.mat], 0, 0.7) for p in L], f'{SAL}/set_{n}.png', ojo=ojo, mira=mira, tam=(560, 700), lente=lente, muestras=8, luces=[((-5, -6, 9), (1, 0.9, 0.8), 2600, 1.0), ((6, 4, 5), (0.4, 0.9, 0.6), 1400, 1.5)])
VISTAS = {'piso': ((0, -9.0, 4.0), (0, -2, 0), 32), 'columna': ((3.5, -12.0, 4.0), (0, 0, 5.0), 34), 'estatua': ((-4.2, -8.5, 3.4), (0, 0, 2.6), 46), 'brasero': ((0.6, -2.6, 2.0), (0, 0, 0.62), 50), 'pared': ((1.5, -12, 3.6), (0, 0, 4.4), 32), 'monton': ((0, -4.0, 1.6), (0, 0, 0.1), 40), 'brasa': ((0.2, -0.5, 0.2), (0, 0, 0), 70)}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = guardar(n)
        if len(sys.argv) > 2: foto(L, n, *VISTAS[n])
