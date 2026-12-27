"""El cuerpo seco de Khamer-Ul y todo su lino: la postura, los campos del cuerpo, las vendas que lo envuelven (cada una es una tira que se apoya en la piel), los mechones de la cabeza,
el faldellín plisado a cuchillo y las cintas que flotan. Lo duro (oro, máscara, cetro, manos) está en khamer.py."""
import math, numpy as np, forja as f
from numba import njit, prange
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido
R = math.radians
# la postura del retrato: erguido, el pecho alto, el cetro plantado a su derecha y la otra mano suelta, abierta
P = dict(pelvis=(0, 0.020, 1.040), lomo=(0, 0.040, 1.165), pecho=(0, 0.022, 1.330), cuello=(0, 0.026, 1.548), cabeza=(0, -0.030, 1.822),
         hombro_i=(0.248, 0.024, 1.508), codo_i=(0.354, 0.080, 1.226), mano_i=(0.396, -0.112, 1.014), hombro_d=(-0.248, 0.024, 1.508), codo_d=(-0.392, 0.068, 1.234), mano_d=(-0.438, -0.200, 1.118),
         cadera_i=(0.080, 0.020, 0.985), rodilla_i=(0.098, -0.012, 0.535), tobillo_i=(0.106, 0.034, 0.088), cadera_d=(-0.080, 0.020, 0.985), rodilla_d=(-0.098, -0.012, 0.535), tobillo_d=(-0.106, 0.034, 0.088))
KC = 1.22   # la cabeza, más grande que la de verdad: en la pelea se ve desde arriba y la máscara manda
_p = {k: np.array(v, float) for k, v in P.items()}
_A = np.array([_p[k] for k in ('hombro_i', 'codo_i', 'mano_i', 'hombro_d', 'codo_d', 'mano_d')]); _G = np.array([_p[k] for k in ('cadera_i', 'rodilla_i', 'tobillo_i')])

# ------------------------------------------------------------------ los campos del cuerpo
@njit(cache=True, fastmath=True)
def pechera(x, y, z):   # solo el tronco: por acá pasan las vendas, que se meten bajo el hombro sin treparlo
    X = abs(x)
    d = huevo(x, y, z, 0, 0.034, 1.376, 0.160, 0.106, 0.172); d = une(d, huevo(X, y, z, 0.078, -0.027, 1.440, 0.076, 0.044, 0.050), 0.05); d = une(d, huevo(X, y, z, 0.118, 0.052, 1.405, 0.056, 0.044, 0.100), 0.05); d = une(d, huevo(x, y, z, 0, 0.050, 1.165, 0.080, 0.064, 0.120), 0.075); d = une(d, huevo(x, y, z, 0, 0.030, 1.018, 0.112, 0.084, 0.082), 0.06)
    d = quita(d, huevo(x, y, z, 0, -0.082, 1.190, 0.062, 0.052, 0.078), 0.05)                                                                  # el vientre hundido
    ri = math.sin((z + 0.30 * X + 0.16 * y) * 178.0); fr = suave(0.030, 0.052, X) * suave(1.515, 1.470, z) * suave(1.215, 1.250, z + 0.25 * X); d -= 0.0046 * ri * fr   # costillas
    d += 0.0060 * math.exp(-(x / 0.011) ** 2) * suave(1.23, 1.29, z) * suave(1.53, 1.49, z) * (1.0 if y < 0.03 else -1.0)                       # esternón hundido, espinazo salido
    if y > 0.03: d -= 0.0040 * math.exp(-(x / 0.010) ** 2) * (0.5 + 0.5 * math.cos(z * 180.0))
    return d
@njit(cache=True, fastmath=True)
def torso(x, y, z):
    X = abs(x); d = pechera(x, y, z); d = une(d, hueso(X, y, z, 0.018, -0.046, 1.522, 0.192, -0.002, 1.542, 0.0125, 0.0115), 0.022); d = une(d, hueso(X, y, z, 0.030, 0.044, 1.598, 0.204, 0.032, 1.536, 0.040, 0.043), 0.05); return une(d, bola(X, y, z, 0.248, 0.024, 1.508, 0.062), 0.05)
@njit(cache=True, fastmath=True)
def cuello(x, y, z):
    X = abs(x); d = hueso(x, y, z, 0, 0.036, 1.520, 0, 0.006, 1.735, 0.052, 0.049); d = une(d, hueso(X, y, z, 0.066, 0.012, 1.735, 0.016, -0.048, 1.535, 0.0125, 0.0080), 0.008); d = une(d, hueso(x, y, z, 0, -0.044, 1.690, 0, -0.042, 1.545, 0.0135, 0.0110), 0.012)
    d = une(d, hueso(X, y, z, 0.034, -0.024, 1.720, 0.034, -0.036, 1.540, 0.0058, 0.0055), 0.007); d = une(d, hueso(X, y, z, 0.048, -0.006, 1.720, 0.052, -0.016, 1.545, 0.0050, 0.0055), 0.007); return une(d, hueso(X, y, z, 0.036, 0.054, 1.740, 0.066, 0.052, 1.560, 0.0170, 0.0180), 0.02)
@njit(cache=True, fastmath=True)
def brazo1(x, y, z, k):
    a, b, c = _A[k], _A[k + 1], _A[k + 2]; d = hueso(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], 0.0560, 0.0385); m = a + (b - a) * 0.42; d = une(d, huevo(x, y, z, m[0], m[1] - 0.012, m[2], 0.0510, 0.0550, 0.088), 0.03); d = une(d, bola(x, y, z, a[0], a[1], a[2], 0.068), 0.04)
    d = une(d, bola(x, y, z, b[0], b[1] + 0.006, b[2], 0.0420), 0.022); g = b + (c - b) * 0.30; d = une(d, hueso(x, y, z, b[0], b[1], b[2], c[0], c[1], c[2], 0.0410, 0.0270), 0.02); return une(d, bola(x, y, z, g[0], g[1], g[2], 0.0510), 0.05)
@njit(cache=True, fastmath=True)
def brazo_i(x, y, z): return brazo1(x, y, z, 0)
@njit(cache=True, fastmath=True)
def brazo_d(x, y, z): return brazo1(x, y, z, 3)
@njit(cache=True, fastmath=True)
def pierna(x, y, z):   # la izquierda (la otra es su espejo): hueso y tendón, la rodilla más ancha que el muslo
    a, b, c = _G[0], _G[1], _G[2]; d = hueso(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], 0.0640, 0.0370); d = une(d, huevo(x, y, z, 0.090, -0.012, 0.780, 0.046, 0.046, 0.150), 0.04); d = une(d, huevo(x, y, z, b[0], b[1] - 0.006, b[2], 0.0440, 0.0430, 0.0480), 0.03); d = une(d, huevo(x, y, z, b[0], b[1] - 0.040, b[2] + 0.006, 0.0230, 0.0130, 0.0270), 0.012)
    d = une(d, hueso(x, y, z, b[0], b[1], b[2], c[0], c[1], c[2], 0.0330, 0.0240), 0.025); d = une(d, huevo(x, y, z, 0.103, 0.038, 0.385, 0.0350, 0.0380, 0.105), 0.03); d = une(d, hueso(x, y, z, 0.098, -0.034, 0.480, 0.104, -0.004, 0.120, 0.0110, 0.0090), 0.018)
    return une(d, hueso(x, y, z, 0.106, 0.070, 0.300, 0.106, 0.074, 0.070, 0.0070, 0.0095), 0.022)   # el tendón del talón
@njit(cache=True, fastmath=True)
def maniqui(x, y, z):   # el cuerpo liso, sin costillas: donde se apoya el collar
    X = abs(x); d = huevo(x, y, z, 0, 0.034, 1.376, 0.165, 0.110, 0.176); d = une(d, huevo(x, y, z, 0, -0.024, 1.440, 0.136, 0.048, 0.056), 0.06); d = une(d, hueso(X, y, z, 0.030, 0.034, 1.584, 0.218, 0.026, 1.542, 0.048, 0.048), 0.06); d = une(d, bola(X, y, z, 0.250, 0.024, 1.506, 0.076), 0.06)
    d = une(d, hueso(X, y, z, 0.250, 0.024, 1.506, 0.364, 0.070, 1.228, 0.066, 0.052), 0.04); return une(d, hueso(x, y, z, 0, 0.036, 1.52, 0, 0.006, 1.735, 0.058, 0.054), 0.05)
@njit(cache=True, fastmath=True)
def piel_torso(x, y, z): return une(torso(x, y, z), cuello(x, y, z), 0.028) + 0.0012 * ruido(x * 40, y * 40, z * 16) + 0.0008 * ruido(x * 110, y * 110, z * 40)
def _seca(fn, k=1.0):
    @njit(fastmath=True)
    def g(x, y, z): return fn(x, y, z) + k * (0.0015 * ruido(x * 46, y * 46, z * 17) + 0.0009 * ruido(x * 120, y * 120, z * 44))
    return g

# ------------------------------------------------------------------ las vendas: tiras que se apoyan en un campo
def marcha(fn):
    """Desde afuera hacia el eje hasta quedar a `off` de la piel. Devuelve los puntos."""
    @njit(parallel=True, fastmath=True)
    def m(C, D, off, r0):
        O = np.empty_like(C)
        for i in prange(C.shape[0]):
            r = r0
            for _ in range(70):
                d = fn(C[i, 0] + D[i, 0] * r, C[i, 1] + D[i, 1] * r, C[i, 2] + D[i, 2] * r) - off[i]; r -= d * 0.85
                if abs(d) < 2e-5 or r < 0.004: break
            r = max(r, 0.004); O[i, 0], O[i, 1], O[i, 2] = C[i, 0] + D[i, 0] * r, C[i, 1] + D[i, 1] * r, C[i, 2] + D[i, 2] * r
        return O
    return m
class Eje:
    """La línea de un miembro: lugar y marco (t, n, b) a tantos metros del comienzo."""
    def __init__(s, pts, n0, fino=80):
        from scipy.interpolate import CubicSpline; pts = np.asarray(pts, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); c = CubicSpline(L, pts); q = np.linspace(0, L[-1], fino); X = c(q); s.L = L[-1]; T = c(q, 1); T /= np.linalg.norm(T, axis=1, keepdims=True); n = np.asarray(n0, float); N = []
        for t in T: n = n - t * (n @ t); n = n / np.linalg.norm(n); N.append(n)
        s.q, s.X, s.T, s.N = q, X, T, np.array(N); s.B = np.cross(s.T, s.N)
    def en(s, a):
        g = lambda M: np.stack([np.interp(a, s.q, M[:, k]) for k in range(3)], -1); e = np.asarray(a); sob = np.where(e < 0, e, np.where(e > s.L, e - s.L, 0.0)); return g(s.X) + g(s.T) * sob[..., None], g(s.N), g(s.B)
def _rn(x, y, z, k=0): return np.vectorize(lambda a, b, c: ruido(a, b, c, k))(x, y, z)
def _T(nu, nv):
    i, j = np.meshgrid(np.arange(nu), np.arange(nv), indexing='ij'); m = nv + 1; a, b, c, d = i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1; return np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([a, c, d], -1).reshape(-1, 3)]).astype(np.int32)
def venda(mar, eje, s, fi, ancho, capa=0.0, alza=0.0045, sem=0, du=0.0085, nv=7, r0=0.19, rm=0.035, punta=(0.05, 0.05), suelto=0.0, arruga=0.0018, gr=0.0026):
    """Una tira. `s(u)` y `fi(u)`: a qué altura del eje (m) y en qué ángulo va su línea media (u de 0 a 1); `ancho` en metros; `suelto`: cuánto cuelga por abajo. Devuelve V, T, uv, var (0 medio, 1 filo)."""
    u = np.linspace(0, 1, 400); S, F = np.broadcast_to(s(u), u.shape) * 1.0, np.broadcast_to(fi(u), u.shape) * 1.0; L = np.sum(np.hypot(np.diff(S), rm * np.diff(F))); nu = max(6, int(L / du)); u = np.linspace(0, 1, nu + 1); S, F = s(u) * 1.0, fi(u) * 1.0; dS, dF = np.gradient(S), rm * np.gradient(F); l = np.hypot(dS, dF) + 1e-9; dS, dF = dS / l, dF / l
    v = np.linspace(-1, 1, nv + 1); U, W = np.meshgrid(u, v, indexing='ij'); lu = U * L; env = np.minimum(1, np.minimum((lu + 0.004) / max(punta[0], 1e-3), (L - lu + 0.004) / max(punta[1], 1e-3))) ** 0.6; w = ancho * 0.5 * env * (1 + 0.38 * _rn(lu * 9, U * 0 + sem * 3.1, U * 0) + 0.18 * _rn(lu * 31, np.sign(W) * 5.0 + sem, U * 0)); de = 0.14 * ancho * _rn(lu * 14, U * 0 + 7.7, U * 0 + sem); a = W * w + de
    s_ = S[:, None] + dF[:, None] * a; f_ = F[:, None] - dS[:, None] * a / rm; C, N, B = eje.en(s_.ravel()); c, q = np.cos(f_.ravel())[:, None], np.sin(f_.ravel())[:, None]; D = N * c + B * q
    of = 0.0032 + capa * gr + alza * np.abs(W) ** 2.2 * np.clip(0.55 + 1.1 * _rn(lu * 16, np.sign(W) * 4.0, U * 0 + sem * 1.7), 0, 2) + arruga * _rn(lu * 10, W * 3.4 + sem, U * 0 + 2.0) + arruga * 0.7 * _rn(lu * 26, W * 7.0, U * 0 + sem); of = of.ravel() + suelto * np.clip(-D[:, 2] - 0.15, 0, 1) ** 1.5 * (0.7 + 0.6 * np.sin(lu.ravel() * 9 + sem))
    V = mar(C, D, np.maximum(of, 0.0015), r0); fil = np.maximum(np.abs(W), 1 - np.minimum(1, np.minimum(lu, L - lu) / 0.030)); return V, _T(nu, nv), np.stack([lu.ravel() + sem * 0.37, a.ravel()], 1), fil.ravel()
def junta(L, tinte=None):
    """Varias tiras en una sola pieza: puntos, triángulos, uv, filo y tinte (0 a 1: qué tan sucia está cada una)."""
    V, T, U, W, C, o = [], [], [], [], [], 0
    for i, (v, t, u, w) in enumerate(L): V.append(v); T.append(t + o); U.append(u); W.append(w); C.append(np.full(len(v), tinte[i] if tinte is not None else (math.sin(i * 12.9898) * 43758.5453) % 1.0)); o += len(v)
    return np.concatenate(V), np.concatenate(T), np.concatenate(U), np.concatenate(W), np.concatenate(C)
def flecos(L, n, sem, largo=(0.020, 0.062), jiron=0.42, abajo=0.35):
    """Lo que se le descosió a las vendas: hilos sueltos y jirones cortos que cuelgan del filo de las tiras de `L` (se suman a la lista). Su tinte pasa de 1: así khamer.py los reconoce."""
    al = np.random.default_rng(sem); P, N, B = [], [], []
    for v, t, u, w in L: k = np.flatnonzero(w > 0.93); m = f.normales_malla(v, t); P.append(v[k]); N.append(m[k])
    P, N = np.concatenate(P), np.concatenate(N); k = np.flatnonzero(N[:, 2] < abajo); k = al.choice(k, min(n, len(k)), replace=False)
    for i in k:
        p, m = P[i], N[i] * [1, 1, 0.3]; m = m / (np.linalg.norm(m) + 1e-9); j = al.random() < jiron; la = al.uniform(*largo) * (1.25 if j else 1.0); an = al.uniform(0.008, 0.020) if j else al.uniform(0.0011, 0.0024); nu, nv = (7, 3) if j else (6, 1); b = np.cross(m, (0, 0, 1.0)); b /= np.linalg.norm(b) + 1e-9; fa = al.uniform(0, 6)
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(-1, 1, nv + 1), indexing='ij'); e = p + m * 0.0012 + m * (la * (0.34 * u - 0.20 * u * u + 0.05 * np.sin(u * 7 + fa) * u))[..., None] - np.array((0, 0, 1.0)) * (la * u ** 1.15)[..., None] + b * (la * 0.16 * np.sin(u * 4 + fa) * u + v * an * 0.5 * (1 - 0.55 * u))[..., None] + m * (0.0016 * np.sin(v * 2.4 + fa) * j)[..., None]
        B.append((e.reshape(-1, 3), _T(nu, nv), np.stack([u.ravel() * la + fa, (v * an * 0.5).ravel()], 1), (np.maximum(np.abs(v) * 0.9, np.clip(u * 1.5 - 0.5, 0, 1)) if j else 0.35 + 0.25 * u).ravel() * 1.0))
    return B
SUELTO = 1.5   # el tinte que marca a los flecos
def con_flecos(V, Q, tinte=None): az = [(math.sin(i * 12.9898) * 43758.5453) % 1.0 for i in range(len(V))] if tinte is None else list(tinte); return junta(V + Q, az + [SUELTO] * len(Q))
def vendas_brazo(l):
    """Las del brazo, con cuerpo: la gorra del hombro en tejas, el brazo con la piel a la vista entre vuelta y vuelta, y el antebrazo casi tapado, grueso, con vueltas flojas que cuelgan."""
    k = 1 if l == 'i' else -1; A, B, C = (_p[q + '_' + l] for q in ('hombro', 'codo', 'mano')); mar = marcha(brazo_i if l == 'i' else brazo_d); H = np.array([0.092 * k, 0.034, 1.574]); e = Eje([H, A + [0.014 * k, 0, 0.014], A + (B - A) * 0.5, B, B + (C - B) * 0.55, C + (C - B) * 0.10], (0, -1, 0)); LS = np.linalg.norm(A - H); LB = LS + np.linalg.norm(B - A); LT = e.L; q = 1 if l == 'd' else -1; V = []; T = 2 * math.pi
    def en(s0, s1, vu, f0, an, inc=0.0, **o): o = {**dict(gr=0.0044, alza=0.0068, rm=0.052), **o}; V.append(venda(mar, e, lambda u: s0 + (s1 - s0) * u + inc * np.sin(q * T * vu * u + f0), lambda u: f0 + q * T * vu * u, an, sem=len(V) + (0 if l == 'd' else 40), **o))
    en(LS - 0.070, LS + 0.020, 1.35, 0.4, 0.066, 0.012, capa=1.9); en(LS - 0.026, LS + 0.056, 1.30, 2.2, 0.060, 0.014, capa=0.9); en(LS + 0.034, LS + 0.088, 1.25, 4.0, 0.056, 0.012, capa=2.0, suelto=0.014)
    en(LS + 0.146, LS + 0.178, 1.40, 1.0, 0.062, 0.016, capa=1.2, suelto=0.014); en(LS + 0.186, LS + 0.212, 1.15, 3.4, 0.046, -0.012, capa=2.0, suelto=0.008)
    en(LS - 0.050, LS + 0.010, 1.2, 5.1, 0.036, 0.018, capa=2.9); en(LS + 0.006, LS + 0.060, 1.15, 0.9, 0.034, -0.014, capa=2.8, suelto=0.012); en(LS + 0.108, LS + 0.140, 1.2, 2.7, 0.030, 0.018, capa=0.3); en(LS + 0.214, LS + 0.240, 1.2, 5.5, 0.038, 0.012, capa=0.9, suelto=0.010)
    n = 14
    for i in range(n): t = i / (n - 1); s0 = LB - 0.034 + (LT - LB - 0.014) * t; en(s0, s0 + 0.026, 1.12 + 0.3 * ((i * 7) % 5) / 4, 0.6 + i * 2.1, (0.052, 0.032, 0.044, 0.028, 0.048)[i % 5] - 0.010 * t, 0.014 * (1 if i % 3 else -1), capa=0.2 + (i * 5 % 7) * 0.48 * (1 - 0.35 * t), suelto=(0.006, 0.024, 0.010, 0.034, 0.008, 0.018, 0.030)[i % 7] * (1 - 0.6 * t), rm=0.044 - 0.010 * t)
    return con_flecos(V, flecos(V, 84, 7 if l == 'i' else 8, abajo=0.10))
def vendas_torso():
    mar = marcha(pechera); e = Eje([(0, 0.040, 0.95), (0, 0.046, 1.12), (0, 0.040, 1.30), (0, 0.034, 1.56)], (0, -1, 0)); V = []; T = 2 * math.pi
    def en(z0, z1, vu, f0, an, inc, **o): V.append(venda(mar, e, lambda u: z0 - 0.95 + (z1 - z0) * u + inc * np.sin(T * vu * u + f0 + 0.35), lambda u: f0 + T * vu * u, an, sem=len(V) + 80, r0=0.30, rm=0.115, du=0.012, nv=7, gr=0.0032, alza=0.0060, **o))
    en(1.430, 1.400, 0.95, 2.5, 0.066, 0.092, capa=1.6); en(1.335, 1.310, 0.95, 2.3, 0.060, 0.090, capa=0.5); en(1.262, 1.240, 1.02, 2.8, 0.052, 0.070, capa=1.2); en(1.180, 1.165, 1.05, 2.4, 0.056, 0.046, capa=0.3); en(1.128, 1.112, 1.1, 3.1, 0.050, 0.030, capa=1.0); en(1.392, 1.360, 0.80, 2.9, 0.030, 0.090, capa=2.6); en(1.296, 1.280, 0.85, 2.0, 0.028, 0.076, capa=2.2); en(1.215, 1.196, 0.95, 3.0, 0.030, 0.050, capa=1.9); en(1.152, 1.140, 1.05, 1.6, 0.026, 0.024, capa=1.7)
    en(1.345, 1.230, 0.52, 5.0, 0.046, -0.080, capa=2.4); en(1.300, 1.205, 0.45, 5.3, 0.036, -0.070, capa=1.8)
    for i, (fa, an, z1) in enumerate([(-0.62, 0.050, 1.30), (-0.95, 0.040, 1.25), (0.70, 0.046, 1.28), (1.15, 0.040, 1.33), (2.5, 0.055, 1.27), (3.4, 0.060, 1.22), (3.9, 0.046, 1.30)]): V.append(venda(mar, e, (lambda u, z1=z1: 1.47 - 0.95 + (z1 - 1.47) * u), (lambda u, fa=fa, i=i: fa + 0.10 * np.sin(u * 5 + i)), an, sem=i + 100, r0=0.30, rm=0.13, du=0.010, nv=7, gr=0.0032, capa=2.6, alza=0.011, punta=(0.02, 0.07)))
    Q = flecos(V, 70, 9, (0.024, 0.075), 0.5)
    for i in range(5): en(1.084 + 0.0085 * i, 1.090 + 0.0085 * i, 1.15, i * 1.9, 0.034, 0.006 * (1 if i % 2 else -1), capa=(9.0 - i * 1.5 + (i % 2) * 1.2) * 0.625)
    return con_flecos(V, Q)
def vendas_pierna(l):
    e = Eje([(0.088, 0.002, 0.80), _p['rodilla_i'], (0.102, 0.012, 0.32), _p['tobillo_i'] + [0, 0, 0.012]], (0, -1, 0)); mar = marcha(pierna); V = []; T = 2 * math.pi; se = 0 if l == 'i' else 9
    for i in range(17):
        s0 = 0.045 + i * 0.0370 + 0.008 * math.sin(i * 5.1 + se)
        if (i + se) % 6 == 4: continue
        V.append(venda(mar, e, (lambda u, s0=s0, i=i: s0 + 0.030 * u + 0.013 * (1 if i % 2 else -1) * np.sin(T * 1.2 * u + i * 2.3 + se)), (lambda u, i=i: i * 2.3 + se + T * 1.2 * u), (0.052, 0.032, 0.044, 0.028)[i % 4], capa=(i * 5 % 7) * 0.45, sem=i + 120 + se * 3, rm=0.040, suelto=0.0, gr=0.0036, alza=0.0060))
    V, T_, U, W, C = con_flecos(V, flecos(V, 54, 12 + se, (0.016, 0.050), 0.4))
    if l == 'd': V = V * [-1, 1, 1]; T_ = T_[:, ::-1]
    return V, T_, U, W, C

# ------------------------------------------------------------------ la cabeza envuelta: un gorro oscuro y, encima, tiras de lino peinadas hacia atrás que caen a los lados como una peluca de rey
CR = np.array((0, -0.002, 1.868))
@njit(cache=True, fastmath=True)
def capucha(x, y, z):
    d = huevo(x, y, z, 0, -0.002, 1.868, 0.1110, 0.1300, 0.1320); u = min(1.0, max(0.0, (1.850 - z) / 0.340)); cy = 0.022 + 0.030 * u; rx = 0.106 + 0.062 * u ** 1.4; ry = 0.094 + 0.006 * u; k = (math.sqrt((x / rx) ** 2 + ((y - cy) / ry) ** 2) - 1) * min(rx, ry); return une(d, max(k, z - 1.87, 1.49 - z), 0.035)
def _polo(fi, ta):
    """De (ángulo desde el frente, altura 0 a 1) al centro y la dirección con que se baja sobre la capucha: media esfera hasta 0,5 y después el cuello."""
    E = np.where(ta < 0.5, (1 - 2 * ta) * math.pi / 2, 0.0); q = np.clip((ta - 0.5) * 2, 0, 1.2); C = np.stack([fi * 0, CR[1] + 0.036 * q, CR[2] - 0.36 * q], -1); D = np.stack([np.sin(fi) * np.cos(E), -np.cos(fi) * np.cos(E), np.sin(E)], -1); return C, D
def _coro(ps, th):
    """Lo mismo para las que cruzan la coronilla: `ps` cuánto se va al costado, `th` desde el frente (0) por arriba (90 grados) hasta la nuca (180) y para abajo."""
    q = np.clip((th - math.pi) / 1.6, 0, 1.2); t = np.minimum(th, math.pi); C = np.stack([ps * 0, CR[1] + 0.036 * q, CR[2] - 0.36 * q], -1); D = np.stack([np.sin(ps), -np.cos(t) * np.cos(ps), np.sin(t) * np.cos(ps)], -1); return C, D
def mechon(mar, fi, ta, ancho, capa=0.0, sem=0, nv=5, du=0.0125, alza=0.013, suelta=0.0, corona=None):
    u = np.linspace(0, 1, 300); F, T = fi(u), ta(u)
    if corona is not None: me, rc, marco = (lambda T: np.where(T < math.pi, 0.135, 0.36 / 1.6)), (lambda T: 0.130 + 0 * T), _coro
    else: me, rc, marco = (lambda T: np.where(T < 0.5, 0.122 * math.pi, 0.72)), (lambda T: 0.122 * np.cos(np.where(T < 0.5, (1 - 2 * T) * math.pi / 2, 0.0)) + 0.012), _polo
    L = np.sum(np.hypot(me(T[1:]) * np.diff(T), rc(T[1:]) * np.diff(F))); nu = max(8, int(L / du)); u = np.linspace(0, 1, nu + 1); F, T = fi(u), ta(u); a, b = me(T) * np.gradient(T), rc(T) * np.gradient(F); l = np.hypot(a, b) + 1e-9; a, b = a / l, b / l
    v = np.linspace(-1, 1, nv + 1); U, W = np.meshgrid(u, v, indexing='ij'); lu = U * L; env = np.minimum(1, np.minimum((lu + 0.020) / 0.045, (L - lu) / 0.10 + 0.14)) ** 0.7; w = ancho * 0.5 * env * (1 + 0.42 * _rn(lu * 13, U * 0 + sem * 2.7, U * 0) + 0.22 * _rn(lu * 34, np.sign(W) * 5.0 + sem, U * 0)); de = 0.26 * ancho * _rn(lu * 9, U * 0 + 1.3, U * 0 + sem); q = W * w + de
    f_ = F[:, None] + a[:, None] * q / rc(T)[:, None]; t_ = T[:, None] - b[:, None] * q / me(T)[:, None]; t_ = t_ if corona is not None else np.clip(t_, 0.02, 1.08); C, D = marco(f_.ravel(), t_.ravel()); D = D if corona is None else D @ corona.T; of = 0.0035 + capa * 0.0050 + alza * np.abs(W) ** 2 * np.clip(0.5 + 1.3 * _rn(lu * 15, np.sign(W) * 3.0, U * 0 + sem * 1.3), 0, 2) + 0.0036 * _rn(lu * 9, W * 2.6 + sem, U * 0) + 0.0022 * _rn(lu * 24, W * 6.0, U * 0 + sem) + suelta * U ** 1.6 * (0.6 + 0.5 * np.sin(lu * 17 + sem))
    V = mar(C, D, np.maximum(of.ravel(), 0.0015), 0.30); fil = np.maximum(np.abs(W), 1 - np.minimum(1, np.minimum(lu + 0.02, L - lu) / 0.050)); return V, _T(nu, nv), np.stack([lu.ravel() + sem * 0.41, q.ravel()], 1), fil.ravel()
CARA = lambda ta: np.interp(ta, [0.14, 0.19, 0.26, 0.34, 0.42, 0.50, 0.70, 1.1], [0, 20, 46, 68, 82, 92, 97, 92])   # de ahí para adelante está la máscara: ningún mechón la cruza
def mechones():
    """Tiras de lino rotas en tres pisos que se montan, de la raya del medio para los lados y para abajo, como el pelo de la pintura: cada una con su punta suelta y su suciedad."""
    mar = marcha(capucha); V = []; g = R(1); al = np.random.default_rng(11); U_ = al.uniform; TI = []
    def pon(ti, *a, **k): V.append(mechon(mar, *a, sem=len(V) + 200, **k)); TI.append(ti)
    def lado(ti, sg, fs, fe, ts, te, ancho, capa, suelta, am, fa, cae=1.6, ex=1.15, **o):
        ta = lambda u: ts + (te - ts) * u ** ex; pon(ti, (lambda u: sg * g * np.maximum(fs + (fe - fs) * np.clip(u * cae, 0, 1) ** 0.85 + am * np.sin(u * 7 + fa) * u, CARA(ta(u)) + 3 * np.sin(u * 9 + fa))), ta, ancho, capa=capa, suelta=suelta, **o)
    for sg in (1, -1):
        for i in range(12): t = i / 11; fs = 14 + 150 * t + U_(-5, 5); lado(U_(0.35, 0.8), sg, fs, 100 + 76 * t ** 1.1 + U_(-7, 7), np.interp(fs, [0, 40, 90, 170], [0.150, 0.170, 0.150, 0.100]) + U_(-0.02, 0.02), U_(0.72, 0.98), U_(0.034, 0.050), U_(0.0, 0.5), U_(0.0, 0.010), U_(-8, 8), U_(0, 6), 1.5, 1.1, du=0.018, nv=4)   # abajo de todo, oscuras: tapan el gorro de la sien a la nuca
        for i in range(11): t = i / 10; fs = 3 + 70 * t + U_(-3, 3); lado(U_(0.0, 0.42), sg, fs, 112 + 44 * (1 - t) + U_(-10, 10), np.interp(fs, [0, 20, 40, 60, 80], [0.120, 0.140, 0.190, 0.260, 0.340]) + U_(-0.03, 0.01), (U_(0.62, 0.78), U_(0.90, 1.06), U_(0.72, 0.88))[i % 3], U_(0.026, 0.050), 1.0 + (i * 5 % 7) * 0.45, U_(0.012, 0.046), U_(-17, 17), U_(0, 6))   # las que se ven: de la frente, por la sien, hasta la quijada
        for i in range(13): t = i / 12; fs = 6 + 104 * t + U_(-6, 6); ts = 0.085 + 0.0021 * fs + U_(-0.02, 0.05); lado(U_(0.0, 0.32), sg, fs, fs + U_(34, 74), ts, ts + U_(0.30, 0.70), U_(0.018, 0.038), 3.0 + (i * 5 % 13) * 0.24, U_(0.020, 0.074), U_(-24, 24), U_(0, 6), 1.2, 1.1)   # las de encima, claras y torcidas, con la punta levantada
    for i in range(17):       # la coronilla: vueltas flojas y claras del entrecejo a la nuca, cruzadas
        a = -60 + 120 * i / 16 + U_(-4, 4); de = (20 if i % 2 else -20) + U_(-9, 9); lo = np.interp(abs(a), [0, 30, 58], [58, 49, 34])
        pon(U_(0.0, 0.35), (lambda u, q=U_(-7, 7): g * q * np.sin(u * 5)), (lambda u, a=lo + U_(-3, 4), b=U_(140, 182): g * (a + (b - a) * u)), U_(0.022, 0.040), capa=1.4 + (i * 7 % 17) * 0.30, corona=f.rot((0, 0, 1), g * a) @ f.rot((0, 1, 0), g * de), suelta=U_(0.004, 0.018))
    return con_flecos(V, flecos(V, 90, 5, (0.018, 0.050), 0.35, 0.8), TI)

# ------------------------------------------------------------------ el faldellín: lino plisado abierto adelante, soltado sobre las caderas
@njit(cache=True, fastmath=True)
def caderas(x, y, z):
    X = abs(x); d = huevo(x, y, z, 0, 0.030, 1.018, 0.114, 0.087, 0.085); d = une(d, huevo(x, y, z, 0, 0.050, 1.140, 0.080, 0.066, 0.10), 0.06); return une(d, hueso(X, y, z, 0.080, 0.018, 0.985, 0.100, -0.006, 0.500, 0.072, 0.052), 0.03)
FZ0, FZ1, PLI = 1.062, 0.545, 46
def falda(nu=PLI * 5, nv=30):
    """Plisado a cuchillo: cada pliegue sube despacio y cae de golpe, ninguno igual al otro; por debajo, la tela hace ondas anchas y el borde de adelante sube en curva."""
    import tela as tl
    u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing='ij'); a = 0.13 + (2 * math.pi - 0.26) * u; x = u * PLI; k = np.minimum(np.floor(x), PLI - 1); h = x - k; az = np.sin(k * 12.9898) * 43758.5453 % 1.0; di = np.where(h < 0.76, h / 0.76, (1 - h) / 0.24) - 0.5; q = v ** 0.95; am = (0.0042 + 0.0165 * q) * (0.70 + 0.60 * az)
    on = 0.013 * q ** 1.4 * np.sin(a * 6 + 1.0 + 0.8 * np.sin(v * 3)) + 0.007 * q * np.sin(a * 11 + 2.0 + v * 1.5) + 0.004 * _rn(np.cos(a) * 5, np.sin(a) * 5, v * 3); rx, ry = 0.119 + 0.112 * q, 0.095 + 0.104 * q; bo = np.minimum(u, 1 - u) * 1.25; z1 = FZ1 + 0.150 * np.exp(-(bo / 0.060) ** 1.5) + 0.010 * (az - 0.5); r = di * am + on
    c, s_ = np.cos(a), np.sin(a); V = np.stack([s_ * (rx + r), 0.032 - c * (ry + r), FZ0 + (z1 - FZ0) * v - 0.012 * v * (di + 0.5)], -1).reshape(-1, 3); return V, _T(nu, nv), np.stack([u.ravel(), v.ravel()], 1), V
def delantal(nu=16, nv=74):
    """La lengua de oro y lapislázuli que cuelga del cinto (con su grueso): V, T, uv en metros."""
    u, v = np.meshgrid(np.linspace(-1, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing='ij'); w = 0.043 + 0.036 * v; z = 1.040 - 0.560 * v; y = -0.075 - 0.112 * np.sin(np.minimum(v * 1.25, 1) * math.pi / 2) ** 0.8 + 0.012 * u * u - 0.010 * np.maximum(v - 0.8, 0) * 5 * 0; z = z - 0.022 * (1 - np.abs(u) ** 1.5) * np.maximum(0, v - 0.96) / 0.04; F = np.stack([u * w, y, z], -1); B = F + [0, 0.0055, 0]; n = F.shape[0] * F.shape[1]; t = _T(nu, nv); ix = np.arange(n).reshape(nu + 1, nv + 1); Q = []
    for b in (ix[:, -1], ix[-1, ::-1], ix[::-1, 0], ix[0, :]): a_, c_ = b[:-1], b[1:]; Q += [np.stack([a_, c_, c_ + n], 1), np.stack([a_, c_ + n, a_ + n], 1)]
    uv = np.stack([(u * w).ravel(), v.ravel()], 1); return np.concatenate([F.reshape(-1, 3), B.reshape(-1, 3)]), np.concatenate([t, t[:, ::-1] + n] + Q).astype(np.int32), np.concatenate([uv, uv]), np.concatenate([v.ravel()] * 2)

# ------------------------------------------------------------------ las cintas que flotan (se guardan derechas; las mueve render/jefes3d/khamer.ts nodo por nodo)
def cinta(p0, d0, b0, L, ancho, sem, du=0.0115, nv=5, punta=0.16, doble=0.0, raja=0.0):
    """`doble`: cuánto se pliega a lo largo; `raja`: la punta rota en lenguas (cuántos metros suben las rajas)."""
    d = np.asarray(d0, float); d /= np.linalg.norm(d); b = np.asarray(b0, float); b = b - d * (b @ d); b /= np.linalg.norm(b); n = np.cross(d, b); nu = max(10, int(L / du)); u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(-1, 1, nv + 1), indexing='ij'); l = u * L; g_ = ancho / 0.050
    env = np.minimum(1, (L - l) / punta + 0.12) ** 0.7 * np.minimum(1, 0.55 + l / 0.10); w = ancho * 0.5 * env * (1 + 0.28 * _rn(l * 8, u * 0 + sem, u * 0)); de = 0.18 * ancho * _rn(l * 6, u * 0 + 3.0, u * 0 + sem); q = v * w + de; h = g_ * (0.0050 * _rn(l * 12 / g_, v * 1.6 + sem, u * 0) + 0.0032 * _rn(l * 22 / g_, v * 3.2, u * 0 + sem) + 0.0045 * v * v * _rn(l * 14 / g_, np.sign(v) * 2.0, u * 0 + sem))
    if doble: h = h * 0.6 + doble * np.sin(v * 4.6 + 1.7 * _rn(l * 2.2, u * 0 + sem, u * 0) * 3 + sem) * (0.6 + 0.4 * np.cos(l * 5 + sem)); q = q * (0.80 + 0.12 * np.cos(l * 4 + sem))
    V = np.asarray(p0, float) + d * l[..., None] + b * q[..., None] + n * h[..., None]; fal = L - l; fil = np.maximum(np.abs(v), 1 - np.minimum(1, fal / 0.10))
    if raja:
        az = lambda k: (math.sin(sem * 12.9898 + k * 78.233) * 43758.5453) % 1.0; ba = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
        for k, (v0, al) in enumerate(((-0.42 + 0.26 * az(1), 0.55 + 0.75 * az(2)), (0.24 + 0.26 * az(3), 0.45 + 0.85 * az(4)))): fil = np.maximum(fil, np.exp(-((v - v0 - 0.10 * np.sin(l * 26 + k)) / 0.15) ** 2) * ba(raja * al, raja * al * 0.45, fal))
        len_ = raja * 0.62 * np.clip(0.5 + 1.4 * _rn(v * 1.5 + sem, u * 0 + 9.0, u * 0), 0, 1); fil = np.maximum(fil, 1 - np.clip((fal - len_) / 0.055, 0, 1))
        for k in range(3): c0, v1 = L * (0.30 + 0.55 * az(10 + k)), (1 if az(20 + k) > 0.5 else -1); fil = np.maximum(fil, np.exp(-((l - c0) / 0.016) ** 2) * ba(0.15, 0.55, v * v1))          # tajos del costado
    return V.reshape(-1, 3), _T(nu, nv), np.stack([l.ravel() + sem * 0.29, q.ravel()], 1), fil.ravel(), u.ravel()
