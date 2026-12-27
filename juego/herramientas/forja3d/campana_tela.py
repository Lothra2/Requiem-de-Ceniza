"""La ropa empapada de la Campana que Ahoga: la túnica (un paño con agujero que cae sobre los hombros y los brazos y se ciñe en la cintura), el escote que cuelga en pliegues, la estola de
obispo, las sogas de alga de la cintura y los jirones sobre el bronce. Cae de verdad (tela.py).   $PY campana_tela.py [cuadros] [finura] | ver <nombre>"""
import sys, os, math, numpy as np
from numba import njit
import forja as f, campana as cp
from forja import suave, ruido, fbm, malla_sdf
SAL = '/tmp/w/forja/campana'
def _uv(nu, nv, cerrada):
    U, W = np.meshgrid(np.linspace(0, 1, nu + 1)[:nu if cerrada else nu + 1], np.linspace(0, 1, nv + 1), indexing='ij'); return U.ravel(), W.ravel()
def _caras(nu, nv, cerrada):
    n, m = (nu if cerrada else nu + 1), nv + 1; i, k = np.meshgrid(np.arange(nu), np.arange(nv), indexing='ij'); i, k = i.ravel(), k.ravel(); j = (i + 1) % n; return np.stack([i * m + k, j * m + k, j * m + k + 1, i * m + k + 1], 1).astype(np.int32)
def largo(an):
    """Cuánto baja el paño a cada giro (0 adelante): hasta pasar la cintura adelante y atrás, hasta casi el codo a los lados; el borde, roto."""
    c = np.cos(an); lado = 1 - c * c; r = np.vectorize(lambda a: ruido(math.sin(a) * 2.2, math.cos(a) * 2.2, 3.0) + 0.6 * ruido(math.sin(a) * 6, math.cos(a) * 6, 8.0))(an); aa = np.abs(np.arctan2(np.sin(an), np.cos(an))); g = lambda m, w: np.exp(-((aa - math.radians(m)) / math.radians(w)) ** 2); return 0.625 - 0.115 * lado + 0.032 * r + np.where(c < 0, 0.04 * c * c, 0) + 0.10 * g(63, 13) + 0.12 * g(116, 14)
def poncho(nu, nv):
    U, W = _uv(nu, nv, True); an = (U - 0.5) * 2 * math.pi; r0 = 0.092 + 0.020 * np.clip(np.cos(an), 0, 1); s = largo(an) * W; q = math.radians(28); r = r0 + s * math.cos(q); V = np.stack([np.sin(an) * r * 1.0, -np.cos(an) * r + 0.012, 1.800 - s * math.sin(q) + 0.004 * np.sin(an * 9) * W], 1)
    # adelante y atrás se ciñe: una fila que camina hasta la cintura
    va = V.copy(); fi = np.zeros(len(V)); ff = np.abs(np.arctan2(np.sin(an), np.cos(an))); fr = ff < math.radians(50); at = ff > math.radians(128); fila = np.where(fr, 0.505, 0.555); k = np.round(fila / largo(an) * nv).astype(int); j = np.round(W * nv).astype(int); m = (fr | at) & (j == k); fi[m] = 1
    e = np.where(fr, ff / math.radians(50), (math.pi - ff) / math.radians(52)); t = np.where(fr, e * math.radians(82), math.pi - e * math.radians(82)) * np.sign(np.sin(an) + 1e-9); va[m] = np.stack([np.sin(t) * 0.122, -np.cos(t) * 0.098 + 0.014, 1.285 + 0.006 * np.sin(t * 7)], 1)[m]
    # y el cuello no se cae
    m2 = j == 0; fi[m2] = 1; va[m2] = np.stack([np.sin(an) * 0.090, -np.cos(an) * (0.082 + 0.020 * np.clip(np.cos(an), 0, 1)) + 0.016, 1.752 - 0.045 * np.clip(np.cos(an), 0, 1) ** 2 - 0.012 * np.sin(an) ** 2 + 0.010 * np.clip(-np.cos(an), 0, 1)], 1)[m2]
    return dict(V=V, quads=_caras(nu, nv, True), fijo=fi, va=va, cuando=(4, 40), masa=0.55, tension=18, corte=5, doblez=0.055, aire=1.0, dist=0.007), np.stack([U, W], 1)
def simula(cuadros=88, k=1.05):
    import tela; V, N, T = malla_sdf(cp.maniqui, ((-0.60, -0.14, 0.78), (0.60, 0.14, 1.84)), 0.010, 9000); (B, TB, _, _), _, _ = cp.campana(64, 26); P, up = poncho(int(116 * k), int(40 * k)); r = tela.simular({'poncho': P}, [(V, T), (B + [0, 0, cp.ZL], TB)], cuadros); np.savez(f'{SAL}/tela.npz', pV=r['poncho'], pQ=P['quads'], pu=up)
tri = lambda Q: np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]).astype(np.int32)
# ------------------------------------------------------------------ lo que va encima de la ropa ya caída
def _dens(P, n): s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); q = np.linspace(0, s[-1], n); return np.stack([np.interp(q, s, P[:, i]) for i in range(3)], 1), s[-1]
def _cr(P, n=8):   # curva suave que pasa por los puntos
    P = np.asarray(P, float); Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); R = []
    for i in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = Q[i - 1:i + 3]; R.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(R + [P[-1]])
ESTOLA = {'d': [(-0.052, 0.078, 1.752), (-0.098, 0.030, 1.752), (-0.108, -0.040, 1.712), (-0.094, -0.092, 1.620), (-0.066, -0.118, 1.510), (-0.036, -0.130, 1.400), (-0.006, -0.150, 1.290), (0.018, -0.205, 1.215), (0.034, -0.262, 1.145), (0.046, -0.306, 1.035), (0.054, -0.330, 0.880)],
          'i': [(0.052, 0.078, 1.752), (0.100, 0.030, 1.750), (0.118, -0.036, 1.705), (0.124, -0.080, 1.610), (0.128, -0.100, 1.500), (0.134, -0.108, 1.390), (0.144, -0.126, 1.290), (0.160, -0.172, 1.212), (0.182, -0.216, 1.140), (0.198, -0.246, 1.030)]}
AE = 0.082   # el ancho de la estola
def estola(l, tel, nv=8):
    """La banda, apoyada sobre lo que haya debajo (la túnica, el escote y el bronce). uv en metros (a lo ancho desde el medio, a lo largo)."""
    from scipy.spatial import cKDTree; P, L = _dens(_cr(ESTOLA[l], 12), 72); n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); ej = np.array([0, 0.014, 0]); O = P - ej; O[:, 2] = 0; O /= np.linalg.norm(O, axis=1, keepdims=True); O[:12] += np.array([0, 0, 1.0]) * np.linspace(1.6, 0, 12)[:, None]; B = np.cross(T, O); B /= np.linalg.norm(B, axis=1, keepdims=True); N = np.cross(B, T)
    kd = cKDTree(tel); x = np.linspace(-0.5, 0.5, nv + 1); V = np.empty((n, nv + 1, 3)); H = np.empty((n, nv + 1))
    for i in range(n):
        for j, a in enumerate(x):
            q = P[i] + B[i] * a * AE; ix = kd.query_ball_point(q, 0.075); d = tel[ix] - q if ix else np.zeros((0, 3)); al = d @ N[i]; la = np.linalg.norm(d - al[:, None] * N[i], axis=1) if ix else al; m = la < 0.016; H[i, j] = al[m].max() if m.any() else -0.02
    from scipy.ndimage import gaussian_filter; H = np.maximum(gaussian_filter(H, (2.2, 1.6), mode='nearest'), gaussian_filter(H, (5, 3), mode='nearest')) + 0.0080
    for j, a in enumerate(x): V[:, j] = P + B * (a * AE) + N * (H[:, j] + 0.0022 * np.sin(np.linspace(0, 30, n) + a * 5) - 0.006 * (2 * a) ** 2 * 0.6)[:, None]
    s = np.linspace(0, L, n); U = np.stack([np.tile(x * AE, n), np.repeat(s, nv + 1)], 1); T_ = cp._cose(nv + 1, n, False); V = V.transpose(1, 0, 2).reshape(-1, 3); U = np.stack([np.repeat(x * AE, n), np.tile(s, nv + 1)], 1); return V, T_, U, P + N * H.mean(1)[:, None], L, B
@njit(cache=True)
def _pega(P, t, n):
    """Lleva cada punto a la distancia `t` del cuerpo liso, y da hacia dónde mira ahí."""
    N = np.empty_like(P); e = 0.004
    for i in range(P.shape[0]):
        x, y, z = P[i]
        for k in range(n):
            d = cp.maniqui(x, y, z); gx, gy, gz = cp.maniqui(x + e, y, z) - cp.maniqui(x - e, y, z), cp.maniqui(x, y + e, z) - cp.maniqui(x, y - e, z), cp.maniqui(x, y, z + e) - cp.maniqui(x, y, z - e); g = math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; gx, gy, gz = gx / g, gy / g, gz / g; q = (d - t) * 0.8; x -= gx * q; y -= gy * q; z -= gz * q * 0.35
        P[i, 0], P[i, 1], P[i, 2] = x, y, z; N[i, 0], N[i, 1], N[i, 2] = gx, gy, gz
    return N
def escote(tel, nu=58, nv=60, nf=4.9):
    """La tela que sobra entre hombro y hombro y cuelga sobre el pecho en pliegues que montan uno sobre otro."""
    from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter; U, W = np.meshgrid(np.linspace(-1, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing='ij'); a = np.abs(U); ru = np.vectorize(lambda x, y, k: ruido(x, y, k)); w = W * nf + 0.80 * ru(U * 1.5, W * 2.2, 3.0) + 0.22 * ru(U * 4.5, W * 6.0, 7.0) + 0.45 * U; f_ = w - np.floor(w); pr = np.where(f_ < 0.66, np.sin(np.pi * 0.5 * np.clip(f_ / 0.66, 0, 1)) ** 1.3, np.cos(np.pi * 0.5 * np.clip((f_ - 0.66) / 0.34, 0, 1)) ** 1.1); az = 0.70 + 0.75 * ru(np.floor(w) * 1.7, U * 1.3, 5.0)
    am = 0.46 * (0.036 + 0.15 * (1 - a ** 2.1)) / nf * az * np.clip((1 - W) / 0.10, 0, 1) ** 0.5 * np.clip(W / 0.05, 0.35, 1); xw = 0.062 + 0.100 * W; za = 1.772 - 0.036 * W; de = 0.066 + 0.150 * W ** 0.9; ca = 1 - a ** 2.1; P = np.stack([U * xw * (1 - 0.10 * W * ca), -0.125 * ca - 0.004, za - de * ca - 0.0080 * pr * ca], -1).reshape(-1, 3); N = _pega(P, 0.012, 14); kd = cKDTree(tel); H = np.zeros(len(P))
    for i, ix in enumerate(kd.query_ball_point(P, 0.045)):
        if ix: d = tel[ix] - P[i]; al = d @ N[i]; la = np.linalg.norm(d - al[:, None] * N[i], axis=1); m = la < 0.015; H[i] = al[m].max() if m.any() else 0.0
    H = gaussian_filter(H.reshape(U.shape), (3.0, 3.5), mode='nearest').ravel() + 0.0050; V = P + N * (H + (am * pr).ravel())[:, None]; return V, cp._cose(nu + 1, nv + 1, False), np.stack([(U.ravel() + 1) / 2, W.ravel()], 1)
def cintura(tel, n=21):
    """Las sogas de alga: vueltas apretadas sobre la ropa, cada una con su inclinación, que montan unas sobre otras hasta el bronce."""
    R = np.random.default_rng(31); L = []; q = tel - [0, 0.014, 0]; q = q[(q[:, 2] > 1.18) & (q[:, 2] < 1.40) & (np.hypot(q[:, 0], q[:, 1]) < 0.20)]; qa, qr, qz = np.arctan2(q[:, 0], -q[:, 1]), np.hypot(q[:, 0], q[:, 1]), q[:, 2]; m = 44; a = np.arange(m) * 2 * math.pi / m
    for i in range(n):
        z0 = 1.200 + 0.128 * (i + 0.5) / n + R.uniform(-0.005, 0.005); inc = R.uniform(-0.012, 0.014); f0 = R.uniform(0, 6.28); r = R.uniform(0.0046, 0.0092); z = z0 + inc * np.sin(a + f0) + 0.0035 * np.sin(a * 5 + f0 * 3); ra = np.empty(m)
        for k in range(m): c = (np.abs(np.angle(np.exp(1j * (qa - a[k])))) < 0.16) & (np.abs(qz - z[k]) < 0.012); el = 1 / math.sqrt((math.sin(a[k]) / 0.118) ** 2 + (math.cos(a[k]) / 0.094) ** 2); ra[k] = max(np.interp(z[k], [1.195, 1.215, 1.24], [0.175, 0.145, 0.0]), el, min(np.quantile(qr[c], 0.85), 0.168) if c.any() else 0)
        ra = np.real(np.fft.ifft(np.fft.fft(ra) * np.exp(-(np.fft.fftfreq(m, 1 / m) / 6.0) ** 2))) + 0.002 + R.uniform(0, 0.006) + 0.0022 * np.sin(a * 7 + f0); P = np.stack([np.sin(a) * ra, -np.cos(a) * ra + 0.014, z], 1); V = []
        for k in range(m): t = P[(k + 1) % m] - P[k - 1]; t /= np.linalg.norm(t); o = np.array([math.sin(a[k]), -math.cos(a[k]), 0]); b = np.cross(t, o); V += [P[k] + (o * math.cos(q_) + b * math.sin(q_)) * r * (1 + 0.16 * math.sin(k * 1.9 + i)) for q_ in np.arange(4) * math.pi / 2 + 0.6]
        i_, j_ = np.meshgrid(np.arange(m), np.arange(4), indexing='ij'); i_, j_ = i_.ravel(), j_.ravel(); i1, j1 = (i_ + 1) % m, (j_ + 1) % 4; A, B_, C, D = i_ * 4 + j_, i1 * 4 + j_, i1 * 4 + j1, i_ * 4 + j1; T = np.concatenate([np.stack([A, C, B_], 1), np.stack([A, D, C], 1)]).astype(np.int32); L.append((np.array(V), T, np.stack([i_ / m * 0.9, j_ / 4], 1), R.uniform()))
    return cp.junta(L)
def sin_ruedo(V, T, u):
    """Lo que sobra de la túnica bajo las sogas, adelante y atrás, no se ve: se corta."""
    an = (u[:, 0] - 0.5) * 2 * math.pi; ff = np.abs(np.arctan2(np.sin(an), np.cos(an))); m = np.where(ff < math.radians(56), 0.505, np.where(ff > math.radians(122), 0.555, 9.0)) + 0.030; return u[:, 1] * largo(an) < m
# los jirones que salen de la cintura y caen sobre el bronce: (giro desde el frente en grados, largo, ancho)
JIRON = [(-62, 0.56, 0.085), (-98, 0.74, 0.120), (-134, 0.88, 0.130), (-166, 0.80, 0.110), (164, 0.92, 0.125), (128, 0.78, 0.125), (92, 0.66, 0.100), (58, 0.42, 0.070)]; NJ = 6
def jiron(i):
    """Uno, modelado derecho (la física lo dobla sobre la campana). Devuelve la malla, cuánto va del nacimiento a la punta y los nodos."""
    g, la, an = JIRON[i]; g = math.radians(g); o = np.array([math.sin(g), -math.cos(g), 0]); b = np.array([math.cos(g), math.sin(g), 0]); p = np.array([0, 0.014, 1.262]) + o * [0.128, 0.105, 0]; d = o * 0.42 + [0, 0, -0.91]; d /= np.linalg.norm(d); n = np.cross(b, d); nu, ns = 7, 26; R = np.random.default_rng(70 + i); f1, f2 = R.uniform(0, 6.28, 2); V, U = [], []
    for a in range(nu + 1):
        x = a / nu - 0.5
        for k in range(ns + 1): u = k / ns; w = an * (0.62 + 0.55 * u ** 0.7); V.append(p + d * la * u + b * x * w * (1 - 0.18 * abs(math.sin(u * 5 + f1))) + n * (0.014 * math.sin(x * 11 + f1 + u * 2) + 0.007 * math.sin(x * 23 + f2 - u * 3)) * (0.5 + 0.8 * u)); U.append((x * w + i * 0.37, u * la))
    return np.array(V), cp._cose(nu + 1, ns + 1, False), np.array(U), np.tile(np.linspace(0, 1, ns + 1), nu + 1), np.array([p + d * la * k / (NJ - 1) for k in range(NJ)]), b
# ------------------------------------------------------------------ el pelo de algas: guías que nacen bajo la corona (giro en grados, largo, cuánto se abre el mechón), modeladas derechas
GUIAS = [(-71, 0.66, 0.030), (71, 0.70, 0.030), (-84, 1.00, 0.042), (84, 0.98, 0.042), (-103, 1.12, 0.050), (103, 1.10, 0.050), (-122, 1.18, 0.055), (122, 1.16, 0.055), (-142, 1.10, 0.058), (142, 1.12, 0.058), (-164, 1.16, 0.058), (164, 1.14, 0.058)]; NG = 9
_SU = {}
def _sup(th, z):
    """A qué distancia del eje (en cm) está la piel de la cabeza, a ese giro (grados) y ese alto."""
    if not _SU:
        A, Z_ = np.arange(-180, 181, 6), np.arange(-13.0, 10.01, 0.5); T = np.zeros((len(A), len(Z_)))
        for i, g in enumerate(A):
            a = math.radians(g)
            for k, h in enumerate(Z_):
                r = 13.0
                while r > 0.5 and cp.cabeza(math.sin(a) * r * 0.01, -(math.cos(a) * r - 1.0) * 0.01, h * 0.01) > 0.0002: r -= 0.08
                T[i, k] = r
        _SU['t'] = T
    x, y = np.clip((np.asarray(th, float) + 180) / 6, 0, 59.999), np.clip((np.asarray(z, float) + 13.0) / 0.5, 0, 45.999); i, k = x.astype(int), y.astype(int); f_, g_ = x - i, y - k; T = _SU['t']; return (T[i, k] * (1 - f_) + T[i + 1, k] * f_) * (1 - g_) + (T[i, k + 1] * (1 - f_) + T[i + 1, k + 1] * f_) * g_
def _cab(th, z, alza):
    """Un punto sobre la cabeza, `alza` centímetros por encima de la piel, en metros del cuerpo."""
    a = np.radians(th); r = _sup(th, z) + alza; return np.stack([np.sin(a) * r, -(np.cos(a) * r - 1.0), np.asarray(z, float) + 0 * r], -1) * 0.01 * cp.KC + cp._p['cabeza']
def raiz_guia(g):
    if abs(g) < 75: return _cab(np.array(float(g)), np.array(-3.4), 0.55)
    a = math.radians(g); c = math.cos(a); zc = 6.1 - 2.0 * (1 - c) * 0.5; X = 7.25 * math.sin(a); F = -0.95 + 8.65 * c; return cp._p['cabeza'] + np.array([X, -F, zc]) * 0.01 * cp.KC
def _tira(C, O, an, uv0=0.0):
    """Una cinta a lo largo de `C`, chata contra `O` (hacia afuera), de medio ancho `an` en cada punto."""
    T_ = np.gradient(C, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True) + 1e-12; e = np.cross(T_, O); e /= np.linalg.norm(e, axis=1, keepdims=True) + 1e-12; n = len(C); V = np.stack([C - e * an[:, None], C + e * an[:, None]], 1).reshape(-1, 3); T = []
    for i in range(n - 1): q = i * 2; T += [(q, q + 1, q + 3), (q, q + 3, q + 2)]
    return V, np.array(T, np.int32)
POR = 2 * (20 + 26)   # triángulos de cada hebra suelta de las cortinas
def cortinas(lado):
    """El pelo de adelante, con raya al medio: sale del cráneo por debajo de la corona, cruza la sien, tapa la oreja y el borde de la mejilla y sigue en el mechón que cuelga (la guía 0 a su derecha, la 1 a su izquierda). Algunas hebras pasan por
    encima del aro. Devuelve cintas y hebras: (V, T, uv, azar, avance en la guía o -1 si va pegada a la cabeza, N)."""
    k_ = 0 if lado < 0 else 1; g, la, ab = GUIAS[k_]; a = math.radians(g); o = np.array([math.sin(a), -math.cos(a), 0]); b = np.array([math.cos(a), math.sin(a), 0]) * lado; p = raiz_guia(g); R = np.random.default_rng(310 + k_); A, B, ua, ub, na, nb = [], [], [], [], [], []
    def hebra(r, ancha):
        t0 = 2.0 + 46 * r + R.normal(0, 1.5); sobre = (not ancha) and R.uniform() < 0.055; j = lambda q: R.normal(0, q); cape = R.uniform(0.10, 0.75) if not ancha else R.uniform(0.02, 0.30)
        K = [(t0, 7.2 + j(0.1), cape), (t0 * 0.55 + 29 + j(1.5), 5.3 + 0.7 * r + j(0.15), cape), (47 + 22 * r + j(1.8), 2.9 + 0.6 * r + j(0.2), cape + 0.10), (55 + 37 * r + j(2.4), -0.3 + j(0.3), cape + 0.20), (57 + 47 * r + j(2.6), -3.2 + j(0.3), cape + 0.30)]
        if sobre: K = [(t0, 8.4, 0.3), (t0 + 5, 9.5 + j(0.2), 8.9 - _sup((t0 + 5) * lado, 9.5)), (t0 + 10, 7.2, 10.9 - _sup((t0 + 10) * lado, 7.2)), (t0 + 20, 3.4, 1.7), K[4]]   # sale de adentro de la corona, pasa por encima del aro y cae
        else: r3 = _sup(K[3][0] * lado, K[3][1]) + K[3][2]; r4 = _sup(K[4][0] * lado, K[4][1]) + K[4][2]; K[4] = (K[4][0], K[4][1], K[4][2] + max(0.0, r3 - 0.15 - r4))
        K = _cr(np.array(K), 5); C = _cab(K[:, 0] * lado, K[:, 1], K[:, 2] + 0.10 * np.sin(np.arange(len(K)) * 0.9 + j(2))); c0 = C[-1] - p; x0, y0 = c0 @ b, c0 @ o; l = la * R.uniform(0.55, 1.0); ns = 22 if ancha else 26; lo = R.uniform(0.17, 0.36); W = 6.283 / lo; f1, f2 = R.uniform(0, 6.28, 2); am, gr, ex = lo * R.uniform(0.032, 0.062), lo * R.uniform(0.020, 0.060), R.normal(0, 0.8) * ab; z = np.linspace(0, l, ns + 1)[1:]; u = z / l; w = np.minimum(1, z / 0.12) * (am + gr * u)
        Q = p + np.array([0, 0, -1.0]) * (z - c0[2])[:, None] + b * (x0 + ex * u ** 1.4 + w * np.sin(W * z + f1))[:, None] + o * (y0 + w * 0.8 * np.sin(W * z + f2))[:, None]; m = len(C); P = np.concatenate([C, Q]); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); O = np.concatenate([C - (cp._p['cabeza'] + [0, 0.012, 0]), np.tile(o, (ns, 1))]); O[:, 2] *= 0.3; O /= np.linalg.norm(O, axis=1, keepdims=True); q = s / s[-1]
        an = (R.uniform(0.012, 0.019) if ancha else R.uniform(0.00055, 0.00125)) * (1 - 0.5 * q ** 2) * (np.minimum(1, 0.35 + s / 0.05) if ancha else 1); V, T = _tira(P, O, np.broadcast_to(an, len(P)).copy()); av = np.concatenate([np.full(m, -1.0), (z - c0[2]) / la]); return V, T, s, np.repeat(av, 2), np.repeat(O * 0.85 + np.array([0, 0, 0.15]), 2, 0), an
    for k in range(8): V, T, s, av, O, an = hebra((k + 0.5) / 8, True); A.append((V, T, np.stack([np.tile([-1.0, 1.0], len(s)) * np.repeat(an, 2) + k * 0.29 + k_ * 3.1, np.repeat(s, 2)], 1), np.repeat(s / s[-1], 2))); ua.append(av); na.append(O)
    for k in range(190):
        V, T, s, av, O, an = hebra(R.uniform() ** 1.10, False); B.append((V, T, np.stack([np.tile([-1.0, 1.0], len(s)), np.repeat(s, 2)], 1), R.uniform())); ub.append(av); nb.append(O)
    nn = lambda q: (lambda Q: Q / np.linalg.norm(Q, axis=1, keepdims=True))(np.concatenate(q)); return (*cp.junta(A), np.concatenate(ua), nn(na)), (*cp.junta(B), np.concatenate(ub), nn(nb))
def coronilla():
    """Lo que se ve por adentro de la corona: pelo peinado desde la raya hacia los lados, pegado al cráneo."""
    R = np.random.default_rng(77); L = []
    for k in range(120):
        lado = 1 if k % 2 else -1; f0 = R.uniform(-7.5, 6.0); n = 9; t = np.linspace(0, 1, n); x = lado * (0.1 + 7.4 * t ** 0.85); y = f0 - 1.6 * t + 0.25 * np.sin(t * 6 + k); z = np.empty(n)
        for i in range(n):
            h = 11.5
            while h > 0 and cp.cuero(x[i] * 0.01, -y[i] * 0.01, h * 0.01) > 0.0: h -= 0.08
            z[i] = h
        m = z > 1.0
        if m.sum() < 4: continue
        C = np.stack([x, -y, z + 0.10], 1)[m] * 0.01 * cp.KC + cp._p['cabeza']; O = C - (cp._p['cabeza'] - [0, 0, 0.01]); O /= np.linalg.norm(O, axis=1, keepdims=True); V, T = _tira(C, O, np.full(len(C), R.uniform(0.0014, 0.0032))); L.append((V, T, np.stack([np.tile([-1.0, 1.0], len(C)), np.repeat(np.linspace(0, 0.2, len(C)), 2)], 1), R.uniform(0.1, 0.75)))
    return cp.junta(L)
def guia(i): g, la, _ = GUIAS[i]; a = math.radians(g); p = raiz_guia(g); return np.array([p + np.array([0, 0, -1.0]) * la * k / (NG - 1) for k in range(NG)]), np.array([math.cos(a), math.sin(a), 0])
def mechon(i, cintas=6, manojos=14):
    """Un mechón: pocas cintas anchas y oscuras que hacen bulto (la materia las corta en hilos) y, encima, manojos de hebras chatas que se rizan juntas en S. La normal de cada punto es la del mechón entero, no la de su hebra:
    así la luz la toma el bulto. Devuelve las dos mallas (V, T, uv, azar, avance, N), los nodos, el ancho y hacia afuera."""
    g, la, ab = GUIAS[i]; a = math.radians(g); o = np.array([math.sin(a), -math.cos(a), 0]); p = raiz_guia(g); d = np.array([0, 0, -1.0]); b = np.array([math.cos(a), math.sin(a), 0]); R = np.random.default_rng(120 + i); A, B = [], []; ua, ub = [], []; ade = (0.012 if g > 0 else -0.012) if abs(g) < 75 else 0.0   # las de adelante no tapan la cara: el mechón se abre hacia atrás
    if abs(g) < 75: cintas, manojos = 3, 7
    for k in range(cintas):
        x0 = ((k + 0.5) / cintas - 0.5) * 0.074 + R.normal(0, 0.004) + ade; y0 = R.uniform(-0.010, 0.000); l = la * R.uniform(0.62, 0.92); an = R.uniform(0.034, 0.052); f1, f2, w1 = R.uniform(0, 6.28), R.uniform(0, 6.28), R.uniform(2.0, 4.2); xx, yy = R.normal(0, 0.8) * ab, R.normal(0, 0.5) * ab; tw = R.uniform(-1.0, 1.0); ns = 20; V, U, S = [], [], []
        for s in range(ns + 1): u = s / ns; c = p + d * l * u + b * (x0 * (1 + 0.6 * u) + xx * u ** 1.3 + 0.036 * u ** 0.7 * math.sin(w1 * u * 2 + f1)) + o * (y0 + yy * u ** 1.3 + 0.030 * u ** 0.7 * math.sin(w1 * u * 1.7 + f2)); q = tw * u; e = b * math.cos(q) + o * math.sin(q); w = an * (0.70 + 0.5 * math.sin(math.pi * min(1, u * 1.15 + 0.1))) * (1 - 0.72 * u ** 3); V += [c - e * w / 2, c + e * w / 2]; U += [(-w / 2 + k * 0.31 + i * 0.7, l * u), (w / 2 + k * 0.31 + i * 0.7, l * u)]; S += [l * u / la] * 2
        T = [];
        for s in range(ns): q = s * 2; T += [(q, q + 1, q + 3), (q, q + 3, q + 2)]
        A.append((np.array(V), np.array(T, np.int32), np.array(U), np.repeat(np.linspace(0, 1, ns + 1), 2))); ua += S
    for m in range(manojos):
        # cada manojo hace su S: todas sus hebras comparten la onda (de 22 a 44 cm) y se apartan apenas
        q0 = 6.283 * (m + R.uniform(0, 0.8)) / manojos; r0 = R.uniform(0.35, 1.0); mx, my = math.cos(q0) * 0.040 * r0 + ade, 0.004 + math.sin(q0) * 0.013 * r0; lm = la * R.uniform(0.66, 1.05); F1, F2 = R.uniform(0, 6.28, 2); l1, l2 = R.uniform(0.20, 0.42, 2); W1, W2 = 6.283 / l1, 6.283 / l2; lm_ = min(l1, l2); xx, yy = R.normal(0, 1.0) * ab + (0.05 if g > 0 else -0.05) * (55 < abs(g) < 110), R.normal(0.15, 0.7) * ab; am, gr = lm_ * R.uniform(0.020, 0.050), lm_ * R.uniform(0.025, 0.060); br = R.uniform()
        for k in range(int(R.integers(5, 11))):
            x0, y0 = mx + R.normal(0, 0.0072), my + R.normal(0, 0.003) - 0.008 * R.uniform(); l = lm * R.uniform(0.80, 1.04); f1, f2 = F1 + R.normal(0, 0.30), F2 + R.normal(0, 0.30); a1 = R.uniform(0.7, 1.35); ex, ey = xx + R.normal(0, 0.016), yy + R.normal(0, 0.012); an = R.uniform(0.00055, 0.00125); tw, t0 = R.uniform(-1.8, 1.8), R.uniform(-0.6, 0.6); ns = 20; V, U = [], []
            for s in range(ns + 1): u = s / ns; z = l * u; w = min(1.0, z / 0.10) * (am + gr * u) * a1; c = p + d * z + b * (x0 + ex * u ** 1.4 + w * math.sin(W1 * z + f1)) + o * (y0 + ey * u ** 1.4 + w * 0.8 * math.sin(W2 * z + f2)); q = t0 + tw * u; e = b * math.cos(q) + o * math.sin(q); h = an * (1 - 0.55 * u ** 2); V += [c - e * h, c + e * h]; U += [(-1.0, z), (1.0, z)]
            T = [];
            for s in range(ns): q = s * 2; T += [(q, q + 1, q + 3), (q, q + 3, q + 2)]
            B.append((np.array(V), np.array(T, np.int32), np.array(U), np.clip(0.55 * br + 0.45 * R.uniform(), 0, 1))); ub += list(np.repeat(np.linspace(0, l / la, ns + 1), 2))
    def nor(V, u): c = (V - p) @ b - ade * (1 - u); r = 0.050 + ab * u; N = o[None] * 0.80 + b[None] * np.clip(c / r, -1.3, 1.3)[:, None]; return N / np.linalg.norm(N, axis=1, keepdims=True)
    A, B = cp.junta(A), cp.junta(B); ua, ub = np.array(ua), np.array(ub); return (*A, ua, nor(A[0], ua)), (*B, ub, nor(B[0], ub)), np.array([p + d * la * k / (NG - 1) for k in range(NG)]), b, o
# las hebras mojadas que se le pegaron a la frente y a las mejillas: (giro en grados, alto en cm) sobre la cabeza
PEGADAS = [[(-40, 6.9), (-31, 4.7), (-35, 2.9), (-49, 0.9), (-55, -2.2), (-48, -5.9), (-53, -9.4), (-64, -12.6)], [(-47, 6.6), (-44, 4.3), (-52, 1.9), (-63, -0.9), (-59, -4.4), (-66, -8.4)], [(13, 7.0), (8, 5.3), (13, 3.9), (8, 2.9)], [(38, 6.8), (32, 4.6), (42, 2.4), (58, -0.4), (54, -4.8), (60, -8.8), (55, -11.8)], [(49, 6.4), (46, 3.9), (58, 1.1), (69, -2.6), (64, -7.2)], [(-17, 7.0), (-23, 5.4), (-18, 4.1), (-25, 3.0)], [(-61, 5.7), (-58, 2.6), (-69, -0.6), (-73, -5.2)], [(61, 5.7), (58, 2.5), (71, -1.0), (73, -6.2)],
    # y tres sueltas que le cruzan la cara
    [(-46, 6.8), (-37, 4.2), (-41, 1.6), (-36, -1.8), (-27, -4.6), (-31, -7.4), (-24, -10.0), (-33, -12.6)], [(24, 7.0), (13, 5.2), (2, 3.4), (-9, 2.4), (-19, 0.9), (-26, -2.2), (-39, -4.8), (-47, -8.0), (-45, -11.6)], [(44, 6.4), (37, 3.4), (41, 0.6), (33, -2.4), (36, -5.8), (29, -9.2), (34, -12.2)]]
def pegadas():
    R = np.random.default_rng(91); L = []
    for ip, P in enumerate(PEGADAS):
        for k in range(int(R.integers(2, 4)) if ip < 8 else 1 + (ip == 8)):
            Q = np.array(P, float) + R.normal(0, 1, (len(P), 2)) * [1.7, 0.16]; Q = _cr(Q[: len(Q) - (k == 2)], 7); n = len(Q); C = np.empty((n, 3)); an = R.uniform(0.022, 0.044)
            ra = np.empty(n)
            for i, (g, z) in enumerate(Q):
                a = math.radians(g); r = 13.0
                while r > 3 and cp.cabeza(math.sin(a) * r * 0.01, -(math.cos(a) * r - 1.0) * 0.01, z * 0.01) > 0.0002: r -= 0.05
                ra[i] = r
            if ip >= 8: rm = np.array([ra[max(0, i - 4):i + 5].max() for i in range(n)]); rm = np.convolve(np.pad(rm, 3, mode='edge'), np.ones(7) / 7, 'valid'); ra = np.maximum(ra, 0.72 * rm + 0.28 * ra)   # las que cruzan no se meten en los huecos: van tensas de bulto a bulto
            aq = np.radians(Q[:, 0]); C = np.stack([np.sin(aq) * (ra + 0.05), -(np.cos(aq) * (ra + 0.05) - 1.0), Q[:, 1]], 1)
            T_ = np.gradient(C, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); o = np.stack([C[:, 0], C[:, 1] - 1.0, C[:, 2] * 0], 1); o /= np.linalg.norm(o, axis=1, keepdims=True); e = np.cross(T_, o); e /= np.linalg.norm(e, axis=1, keepdims=True); u = np.linspace(0, 1, n); w = (an * (1 - 0.6 * u ** 2))[:, None]; V = np.stack([C - e * w, C + o * 0.03, C + e * w], 1).reshape(-1, 3) * 0.01; T = []
            for i in range(n - 1):
                for c in range(2): q = i * 3 + c; T += [(q, q + 1, q + 4), (q, q + 4, q + 3)]
            L.append((V, np.array(T, np.int32), np.stack([np.tile([-1.0, 0, 1.0], n), np.repeat(u * 0.25, 3)], 1), R.uniform(0.35, 0.95)))
    return cp.junta(L)
if __name__ == '__main__':
    import ver; from PIL import Image; q = sys.argv[1:]; os.makedirs(SAL, exist_ok=True)
    if not q or q[0] != 'ver': simula(*(float(a) if '.' in a else int(a) for a in q))
    Z = np.load(f'{SAL}/tela.npz'); L = []; PI, TE = (0.34, 0.38, 0.35), (0.22, 0.24, 0.22)
    V, T = Z['pV'], tri(Z['pQ']); tel = V; m = sin_ruedo(V, T, Z['pu']); T = T[m[T].all(1)]; L.append((V, f.normales_malla(V, T), T, TE, 0, 0.5)); V, T, u = escote(tel); L.append((V, f.normales_malla(V, T), T, (0.27, 0.28, 0.26), 0, 0.5)); tel = np.concatenate([tel, V]); (VC, _, _, _), _, _ = cp.campana(120, 48); tel = np.concatenate([tel, VC + [0, 0, cp.ZL]])
    for l in 'di': V, T, *_ = estola(l, tel); L.append((V, f.normales_malla(V, T), T, (0.10, 0.09, 0.06), 0, 0.5))
    V, T, *_ = cintura(tel); L.append((V, f.normales_malla(V, T), T, (0.10, 0.09, 0.05), 0, 0.6))
    V, N, T = malla_sdf(cp.maniqui, ((-0.60, -0.14, 0.78), (0.60, 0.14, 1.84)), 0.010, 9000); L.append((V, N, T, PI, 0, 0.5)); (V, T, U, C), _, _ = cp.campana(100, 40); L.append((V + [0, 0, cp.ZL], f.normales_malla(V, T), T, (0.05, 0.22, 0.17), 0, 0.6))
    I = []
    for i, (o, m) in enumerate([((-0.6, -3.4, 1.55), (0, 0, 1.45)), ((2.0, -2.6, 2.6), (0, 0, 1.45)), ((-1.2, 3.0, 2.0), (0, 0, 1.45))]): ver.foto(L, f'{SAL}/_t{i}.png', ojo=o, mira=m, tam=(560, 560), lente=100, muestras=12, luces=[((-1.6, -2.4, 3.0), (0.95, 1.0, 0.95), 150, 0.4), ((1.8, 1.4, 1.9), (0.4, 0.9, 0.8), 110, 0.5), ((2.2, -1.6, 1.0), (0.7, 0.9, 1.0), 30, 0.5)]); I.append(Image.open(f'{SAL}/_t{i}.png').convert('RGB'))
    O = Image.new('RGB', (560 * 3, 560)); [O.paste(a, (560 * i, 0)) for i, a in enumerate(I)]; O.save(f'{SAL}/tela_{sys.argv[-1]}.png')
