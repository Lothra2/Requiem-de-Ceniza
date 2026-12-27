"""El hábito de la Abadesa: velo, capa, mangas y falda, soltados sobre su cuerpo. Guarda /tmp/w/forja/tela.npz (tarda: se hace una vez)."""
import sys, math, numpy as np, forja as f, tela as tl
from numba import njit
from forja import une, huevo, hueso, malla_sdf, bola, suave
R = math.radians
# la postura del retrato (mira a -Y): encorvada, la cabeza gacha, los brazos adelante
P = dict(pelvis=(0, 0.16, 0.98), cintura=(0, 0.15, 1.12), pecho=(0, 0.075, 1.30), cuello=(0, 0.02, 1.465), cabeza=(0, -0.125, 1.692), hombro_i=(0.175, 0.05, 1.415), codo_i=(0.385, -0.07, 1.235), mano_i=(0.435, -0.375, 1.265), hombro_d=(-0.175, 0.05, 1.415), codo_d=(-0.350, -0.10, 1.215), mano_d=(-0.265, -0.405, 1.190))
CAB = R(17); KC = 1.18   # la cabeza va un poco más grande que la de verdad: en la pelea se ve desde arriba y tiene que leerse
_p = {k: np.array(v) for k, v in P.items()}; _A = np.array([_p[k] for k in ('hombro_i', 'codo_i', 'mano_i', 'hombro_d', 'codo_d', 'mano_d')])
@njit(fastmath=True)
def torso(x, y, z):
    d = huevo(x, y, z, 0, 0.085, 1.300, 0.150, 0.115, 0.150); d = une(d, huevo(x, y, z, 0, 0.135, 1.120, 0.112, 0.098, 0.130), 0.09); d = une(d, huevo(x, y, z, 0, 0.158, 0.965, 0.135, 0.115, 0.110), 0.07)
    d = une(d, hueso(x, y, z, 0, 0.05, 1.40, 0, -0.03, 1.545, 0.062, 0.050), 0.06); X = abs(x); d = une(d, hueso(X, y, z, 0.03, 0.055, 1.425, 0.165, 0.05, 1.415, 0.056, 0.055), 0.06); return une(d, huevo(X, y, z, 0.058, -0.010, 1.285, 0.044, 0.036, 0.044), 0.05)
@njit(fastmath=True)
def brazos(x, y, z):
    d = 9.0
    for i in (0, 3): d = min(d, une(hueso(x, y, z, _A[i, 0], _A[i, 1], _A[i, 2], _A[i + 1, 0], _A[i + 1, 1], _A[i + 1, 2], 0.050, 0.036), hueso(x, y, z, _A[i + 1, 0], _A[i + 1, 1], _A[i + 1, 2], _A[i + 2, 0], _A[i + 2, 1], _A[i + 2, 2], 0.036, 0.024), 0.02))
    return d
@njit(fastmath=True)
def craneo(x, y, z):
    x, y0, z0 = x / 1.18, (y + 0.125) / 1.18, (z - 1.692) / 1.18; c, s = math.cos(-0.2967), math.sin(-0.2967); Y, Z = y0 * c - z0 * s, y0 * s + z0 * c; d = huevo(x, Y, Z, 0, 0.012, 0.022, 0.098, 0.116, 0.126); return une(d, huevo(x, Y, Z, 0, -0.022, -0.064, 0.074, 0.082, 0.082), 0.05) * 1.18
@njit(fastmath=True)
def solido(x, y, z): return une(une(torso(x, y, z), brazos(x, y, z), 0.03), craneo(x, y, z), 0.04)
@njit(fastmath=True)
def vestido(x, y, z): return une(torso(x, y, z), brazos(x, y, z), 0.03) + 0.0022 * math.sin(math.atan2(x, -(y - 0.1)) * 26 + 3 * f.ruido(x * 9, y * 9, z * 5)) * suave(1.33, 1.18, z)
@njit(fastmath=True)
def campana(x, y, z):   # lo que le da vuelo a la falda (no se ve): se abre abajo y se va para atrás
    u = min(1.0, max(0.0, (1.02 - z) / 1.04)); cy = 0.155 + 0.24 * u * u; rx = 0.115 + 0.23 * u + 0.10 * u * u * u; ry = 0.095 + 0.22 * u + 0.16 * u * u * u; k = math.sqrt((x / rx) ** 2 + ((y - cy) / ry) ** 2); return max((k - 1) * min(rx, ry) * 0.8, z - 1.04, -0.10 - z)
def _loc(x, y, z):   # de la cabeza al mundo
    c, q = math.cos(CAB), math.sin(CAB); x, y, z = x * KC, y * KC, z * KC; return (x, P['cabeza'][1] + y * c - z * q, P['cabeza'][2] + y * q + z * c)
def _red_velo():
    """El velo cortado a la medida: por filas, del filo que enmarca la cara a la punta de atrás; por columnas, del lomo de la cabeza a la punta que cuelga sobre el pecho."""
    h = _loc; w = lambda x, y, z: (x, y, z)
    F = [[h(0, -.108, .102), h(.054, -.102, .078), h(.093, -.074, .004), h(.095, -.056, -.085), w(.104, -.232, 1.435), w(.112, -.225, 1.285)],
         [h(0, -.048, .152), h(.064, -.046, .120), h(.105, -.030, .010), h(.108, -.016, -.090), w(.150, -.160, 1.440), w(.190, -.195, 1.275)],
         [h(0, .030, .163), h(.068, .030, .130), h(.110, .022, .010), h(.118, .026, -.095), w(.205, -.065, 1.445), w(.280, -.115, 1.255)],
         [h(0, .114, .112), h(.064, .098, .084), h(.102, .072, .000), h(.126, .066, -.105), w(.238, .030, 1.435), w(.340, -.020, 1.215)],
         [h(0, .146, .010), h(.060, .136, -.010), h(.098, .108, -.060), h(.132, .098, -.150), w(.230, .105, 1.365), w(.340, .085, 1.155)],
         [w(0, .185, 1.51), w(.066, .186, 1.49), w(.126, .178, 1.45), w(.182, .158, 1.38), w(.238, .165, 1.27), w(.305, .160, 1.10)],
         [w(0, .245, 1.29), w(.080, .245, 1.28), w(.152, .235, 1.24), w(.208, .222, 1.18), w(.250, .210, 1.10), w(.292, .200, 0.99)],
         [w(0, .285, 0.96), w(.086, .283, 0.95), w(.162, .268, 0.93), w(.220, .250, 0.90), w(.258, .234, 0.86), w(.294, .216, 0.80)]]
    return np.array([[(-x, y, z) for x, y, z in f_[:0:-1]] + list(f_) for f_ in F], float)
_RV = _red_velo()
def _tablas():
    from scipy.interpolate import RectBivariateSpline as S2; a = np.linalg.norm(np.diff(_RV[:, 5], axis=0), axis=1); fv = np.concatenate([[0], np.cumsum(a)]); fv /= fv[-1]; b = np.linalg.norm(np.diff(_RV[2], axis=0), axis=1); fu = np.concatenate([[0], np.cumsum(b)]); fu /= fu[-1]; return [S2(fv, fu, _RV[:, :, k], kx=3, ky=3, s=0) for k in range(3)]
_SV = _tablas()
def grilla_velo(u, v):
    x, y, z = (float(q(v, u)[0, 0]) for q in _SV); k = abs(u - 0.5) * 2; m = float(f.suave(0.42, 1.0, v)) * 0.030 + float(f.suave(0.55, 1.0, k)) * 0.016; a = math.atan2(x, 0.35 + y); o = m * math.sin(u * 2 * math.pi * 8 + 1.3 * math.sin(u * 9 + v * 4)); return x + math.sin(a) * o, y + math.cos(a) * o, z
def grilla_capa(u, v):
    a = u * 2 * math.pi; r = 0.142 + 0.50 * v; q = 1 + 0.030 * math.sin(a * 13 + 1) * v; c = math.cos(a); return math.sin(a) * r * 1.10 * q, 0.052 - c * r * q * (0.92 if c > 0 else 1.05), 1.462 - 0.045 * max(c, 0.0) * (1 - v) - 0.02 * v - 0.10 * v * v + 0.006 * math.sin(a * 11) * v
def grilla_falda(u, v):
    a = u * 2 * math.pi; q = 1 + 0.10 * math.sin(a * 17 + 0.6 * math.sin(a * 3)) * min(1, v * 3 + 0.35); r = 0.140 + 0.62 * v ** 0.85; return math.sin(a) * r * 1.04 * q, 0.150 - math.cos(a) * r * 0.92 * q + 0.34 * v * v, 1.115 - 1.02 * v
def grilla_sobre(u, v):  # la segunda capa: corta, abierta adelante y hecha jirones
    a = (0.055 + 0.89 * u) * 2 * math.pi; q = 1 + 0.12 * math.sin(a * 13 + 1.7 + 0.7 * math.sin(a * 2)) * min(1, v * 3 + 0.3); r = 0.158 + 0.60 * v ** 0.9; return math.sin(a) * r * 1.04 * q, 0.150 - math.cos(a) * r * 0.92 * q + 0.30 * v * v, 1.150 - 0.86 * v
def grilla_manga(lado):
    A, B, C = (_p[k + ('_i' if lado > 0 else '_d')] for k in ('hombro', 'codo', 'mano'))
    def g(u, v):
        s = v * 1.03; q = A + (B - A) * (s / 0.48) if s < 0.48 else B + (C - B) * ((s - 0.48) / 0.52); d = (B - A) if s < 0.44 else (C - B) if s > 0.52 else (C - A); d = d / np.linalg.norm(d); a = u * 2 * math.pi; up = np.array([0, 0, 1.0]); l = np.cross(d, up); l /= np.linalg.norm(l); up = np.cross(l, d)
        r = 0.064 + 0.150 * v ** 1.5; baja = 0.115 * v ** 1.6; p = q + l * math.sin(a) * r * (1 + 0.05 * math.sin(a * 9)) + up * math.cos(a) * r - np.array([0, 0, 1.0]) * baja; return p[0], p[1], p[2]
    return g
def _afuera(A, T):   # las normales, siempre hacia afuera del cuerpo
    N = f.normales_malla(A, T); return N if ((A - [0, 0.06, 1.3]) * N).sum(1).mean() > 0 else -N
def _metido(V, A, T):
    from scipy.spatial import cKDTree; N = _afuera(A, T); d, i = cKDTree(A).query(V); return int(((d < 0.1) & (((V - A[i]) * N[i]).sum(1) < 0.004)).sum())
def apartar(V, nu, nv, solidos, aire=0.022, vueltas=5):
    """La tela arranca por fuera de lo que ya está puesto: empuja lo que quedó metido y lo reparte alrededor (para que no nazca arrugada)."""
    from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter; W = V.copy()
    for (A, T) in solidos:
        N = _afuera(A, T); k = cKDTree(A)
        for _ in range(vueltas):
            d, i = k.query(W, 6); n = N[i].mean(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; h = ((W - A[i].mean(1)) * n).sum(1); e = np.where((d[:, 0] < 0.16) & (h < aire), aire - h, 0.0); M = (n * e[:, None]).reshape(nu + 1, nv + 1, 3); W += np.maximum(0, 1) * np.stack([gaussian_filter(M[:, :, c], 1.6) * 1.15 for c in range(3)], 2).reshape(-1, 3)
    return W
def hacer(nu=1.0, cuadros=64, solo=()):
    S = malla_sdf(solido, ((-0.55, -0.55, 0.80), (0.55, 0.40, 1.86)), 0.010, 12000); C = malla_sdf(campana, ((-0.60, -0.45, -0.14), (0.60, 0.95, 1.08)), 0.016, 4000); n = lambda k: int(k * nu); G = {}; out = {}
    NVX, NVY = n(92), n(66); G['velo'] = tl.malla_grilla(grilla_velo, NVX, NVY); G['capa'] = tl.malla_grilla(grilla_capa, n(132), n(44), True); G['falda'] = tl.malla_grilla(grilla_falda, n(170), n(84), True); G['sobre'] = tl.malla_grilla(grilla_sobre, n(150), n(66)); G['manga_i'] = tl.malla_grilla(grilla_manga(1), n(72), n(54), True); G['manga_d'] = tl.malla_grilla(grilla_manga(-1), n(72), n(54), True)
    uv = {k: q[3] for k, q in G.items()}; fijo = {}
    U = uv['velo']; fijo['velo'] = np.where((U[:, 1] < 0.36) & (abs(U[:, 0] - 0.5) < 0.17 - 0.12 * np.clip((U[:, 1] - 0.05) / 0.31, 0, 1)), 1.0, 0.0); fijo['capa'] = np.where(uv['capa'][:, 1] < 0.03, 1.0, 0.0); fijo['falda'] = np.where(uv['falda'][:, 1] < 0.02, 1.0, 0.0); fijo['sobre'] = np.where(uv['sobre'][:, 1] < 0.02, 1.0, 0.0)
    for m in ('manga_i', 'manga_d'): U = uv[m]; fijo[m] = np.where((U[:, 1] < 0.05) | ((U[:, 1] > 0.95) & (np.minimum(U[:, 0], 1 - U[:, 0]) < 0.05)), 1.0, 0.0)
    # primero la falda y las mangas; después la capa y el velo encima de todo
    if solo: Z0 = np.load('/tmp/w/forja/tela.npz'); out.update({k: Z0[k + 'V'] for k in G if k not in solo})
    if 'falda' in out: pass
    else: a = tl.simular({'falda': dict(V=G['falda'][0], quads=G['falda'][1], fijo=fijo['falda'], masa=0.22, doblez=0.22, tension=16)}, [S[0::2], C[0::2]], cuadros, [((0.05, 1, -0.12), 26, 1.2)]); out.update(a)
    if 'sobre' in out: pass
    else: a = tl.simular({'sobre': dict(V=G['sobre'][0], quads=G['sobre'][1], fijo=fijo['sobre'], masa=0.20, doblez=0.20, tension=15, dist=0.010)}, [S[0::2], (out['falda'], G['falda'][2])], cuadros, [((0.05, 1, -0.05), 22, 1.4)]); out.update(a)
    if 'manga_i' in out: pass
    else: a = tl.simular({m: dict(V=G[m][0], quads=G[m][1], fijo=fijo[m], masa=0.22, doblez=0.18, tension=14) for m in ('manga_i', 'manga_d')}, [S[0::2]], cuadros, [((0, 1, 0.0), 6, 1)]); out.update(a)
    B = [S[0::2]] + [(out[m], G[m][2]) for m in ('manga_i', 'manga_d')]
    if 'capa' in out: pass
    else: a = tl.simular({'capa': dict(V=G['capa'][0], quads=G['capa'][1], fijo=fijo['capa'], masa=0.24, doblez=0.25, tension=15, dist=0.010)}, B, cuadros); out.update(a)
    q = G['velo']; q = (apartar(q[0], NVX, NVY, [(out['capa'], G['capa'][2])]), *q[1:]); G['velo'] = q; print('  velo: metido queda', _metido(q[0], out['capa'], G['capa'][2]))
    a = tl.simular({'velo': dict(V=G['velo'][0], quads=G['velo'][1], fijo=fijo['velo'], masa=0.24, doblez=0.22, tension=15, dist=0.010)}, [S[0::2], (out['capa'], G['capa'][2])], cuadros + 6); out.update(a)
    S2 = malla_sdf(vestido, ((-0.55, -0.55, 0.80), (0.55, 0.40, 1.62)), 0.007, 14000); np.savez('/tmp/w/forja/tela.npz', cuerpoV=S2[0], cuerpoN=S2[1], cuerpoT=S2[2], **{k + 'V': v for k, v in out.items()}, **{k + 'T': G[k][2] for k in G}, **{k + 'uv': uv[k] for k in G}, **{k + 'V0': G[k][0] for k in G})
if __name__ == '__main__': hacer(float(sys.argv[1]) if len(sys.argv) > 1 else 0.6, int(sys.argv[2]) if len(sys.argv) > 2 else 45, tuple(sys.argv[3].split(',')) if len(sys.argv) > 3 else ())
