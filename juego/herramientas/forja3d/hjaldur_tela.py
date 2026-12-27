"""La ropa de Hjaldur: el faldón de lana, el delantal de cuero y la capa, soltados sobre su cuerpo. Guarda /tmp/w/forja/hjaldur/tela.npz (tarda: se hace una vez)."""
import sys, math, numpy as np, forja as f, tela as tl
from numba import njit
from forja import Pieza, ruido, une, malla_sdf, suave
import hjaldur as hj
DIR = hj.DIR
@njit(fastmath=True)
def solido(x, y, z):
    """El cuerpo que la tela no puede atravesar (sin las mangas del todo: la capa cae por detrás)."""
    d = une(hj.casaca(x, y, z) - 0.012, hj.piernas(x, y, z) - 0.014, 0.05); return min(d, hj.botas(x, y, z) - 0.022)
@njit(fastmath=True)
def espalda(x, y, z): return une(une(hj.casaca(x, y, z) - 0.02, hj.mangas(x, y, z) - 0.006, 0.04), hj.piernas(x, y, z) - 0.02, 0.06)
def grilla_falda(u, v):
    """Abierta adelante: la u va de un borde al otro dando la vuelta por atrás."""
    a = (0.050 + 0.90 * u) * 2 * math.pi; q = 1 + 0.115 * math.sin(a * 12 + 0.9 * math.sin(a * 3)) * min(1, v * 2.6 + 0.24); r = 1.0 + 0.86 * v ** 0.9; return math.sin(a) * 0.262 * r * q, 0.042 - math.cos(a) * 0.224 * r * q + 0.02 * v, 1.005 - 0.800 * v
def grilla_capa(u, v):
    k = (u - 0.5) * 2; an = k * (1.32 - 0.10 * v); q = 1 + (0.085 * math.sin(k * 21 + 1.3 * math.sin(k * 5) + 0.7) + 0.03 * math.sin(k * 9)) * min(1, v * 1.4 + 0.45); w = v ** 0.8; return math.sin(an) * (0.340 + 0.250 * w) * q, 0.050 + math.cos(an) * (0.215 + 0.300 * w) * q, 1.505 - 0.05 * abs(k) - 1.40 * v
def grilla_delantal(u, v):
    k = (u - 0.5) * 2; return k * (0.112 + 0.014 * v), -0.262 - 0.055 * v + 0.030 * k * k + 0.008 * math.sin(k * 7 + 1) * v, 0.985 - 0.520 * v
GR = {'falda': (grilla_falda, 132, 44), 'capa': (grilla_capa, 100, 72), 'delantal': (grilla_delantal, 16, 34)}
def _afuera(A, T): N = f.normales_malla(A, T); return N if ((A - A.mean(0)) * N).sum() > 0 else -N
def apartar(V, nu, nv, solidos, aire=0.020, vueltas=5):
    """La tela arranca por fuera de lo que ya está: empuja lo que quedó metido y lo reparte alrededor."""
    from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter; W = V.copy()
    for A, T in solidos:
        N = _afuera(A, T); k = cKDTree(A)
        for _ in range(vueltas): d, i = k.query(W, 6); n = N[i].mean(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; h = ((W - A[i].mean(1)) * n).sum(1); e = np.where((d[:, 0] < 0.16) & (h < aire), aire - h, 0.0); M = (n * e[:, None]).reshape(nu + 1, nv + 1, 3); W = W + np.stack([gaussian_filter(M[:, :, c], 1.4) * 1.15 for c in range(3)], 2).reshape(-1, 3)
    return W
def al_frente(V, nu, nv, solidos, aire=0.014):
    """El delantal, que es cuero duro: cuelga derecho y solo se corre hacia adelante lo que haga falta para pasar por fuera de lo que tiene detrás."""
    from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter, maximum_filter; A = np.concatenate([q[0] for q in solidos]); A = A[A[:, 1] < -0.02]; k = cKDTree(A[:, [0, 2]]); W = V.copy(); e = np.array([max(0.0, y - (A[i, 1].min() - aire)) if len(i := k.query_ball_point((x, z), 0.026)) else 0.0 for x, y, z in W]); M = gaussian_filter(maximum_filter(e.reshape(nu + 1, nv + 1), 3), 1.6); W[:, 1] -= M.reshape(-1); return W
def fina(V, nu, nv, k=1.0):
    """La misma tela con más puntos (curva suave entre los de la simulación)."""
    from scipy.interpolate import RectBivariateSpline as S2; M = V.reshape(nu + 1, nv + 1, 3); a, b = np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1); return [S2(a, b, M[:, :, c], kx=3, ky=3, s=0) for c in range(3)]
def hacer(nu=0.6, cuadros=45, solo=()):
    S = malla_sdf(solido, ((-0.45, -0.36, -0.01), (0.45, 0.34, 1.56)), 0.013, 11000); E = malla_sdf(espalda, ((-0.56, -0.42, 0.20), (0.56, 0.34, 1.60)), 0.013, 11000); n = lambda k: int(k * nu); G = {k: (*tl.malla_grilla(g, n(a), n(b)), n(a), n(b)) for k, (g, a, b) in GR.items()}; out = {}; ruta = f'{DIR}/tela.npz'
    if solo: Z = np.load(ruta); out = {k: Z[k + 'V'] for k in G if k not in solo and Z[k + 'V'].shape == G[k][0].shape}
    for k, so, q, viento in (('falda', lambda: [S], dict(masa=0.42, doblez=0.9, tension=18, dist=0.010), [((0.1, 1, -0.05), 5, 1.0)]), ('delantal', lambda: [S, (out['falda'], G['falda'][2])], None, None), ('capa', lambda: [E, (out['falda'], G['falda'][2])], dict(masa=0.40, doblez=1.0, tension=18, dist=0.012), [((0.25, 1, -0.05), 9, 1.2)])):
        if k in out: continue
        V, Q, T, uv, a, b = G[k]; so = so(); V = al_frente(V, a, b, so) if q is None else apartar(V, a, b, [(x[0], x[-1]) for x in so], 0.022); v = uv[:, 1]; fijo = np.where(v < 0.03, 1.0, np.where(v < 0.08, 0.35, 0.0))
        if q is None: out[k] = V; continue
        out.update(tl.simular({k: dict(V=V, quads=Q, fijo=fijo, **q)}, [(x[0], x[-1]) for x in so], cuadros, viento))
    np.savez(ruta, **{k + 'V': v for k, v in out.items()}, **{k + 'n': np.array(G[k][4:]) for k in G})
def prendas(k=1.0):
    """Las prendas ya caídas, con los puntos que van al archivo. {nombre: (V, T, uv, curva de la tela)}"""
    Z = np.load(f'{DIR}/tela.npz'); R = {}
    for n, (g, a, b) in GR.items():
        nu, nv = Z[n + 'n']; C = fina(Z[n + 'V'], nu, nv); A, B = int(a * k * 0.95), int(b * k * 0.95); fn = lambda u, v, C=C: np.stack([c(u, v, grid=False) for c in C], -1); V, Q, T, uv = tl.malla_grilla(lambda u, v: (0, 0, 0), A, B); V = fn(uv[:, 0], uv[:, 1]); N = f.normales_malla(V, T); c = (V - [0, 0.05, 0]) * [1, 1, 0]
        if (c * N).sum() < 0: T = T[:, ::-1]
        R[n] = (V, T, uv, fn)
    return R
MAT = {'falda': 5, 'capa': 5, 'delantal': 10}
def piezas(k=1.0):
    L = []
    for n, (V, T, uv, fn) in prendas(k).items(): p = Pieza(n, V, f.normales_malla(V, T), T, MAT[n], uv=uv, hueso=n); p.fn = fn; L.append(p)
    return L
if __name__ == '__main__': hacer(float(sys.argv[1]) if len(sys.argv) > 1 else 0.5, int(sys.argv[2]) if len(sys.argv) > 2 else 40, tuple(sys.argv[3].split(',')) if len(sys.argv) > 3 else ())
