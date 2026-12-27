"""El taller 3D de los jefes y las películas (27 dic 2026). Rick: «los boss no me convencen aún, aplica procedural geometry, PBR textures...».

Un jefe se esculpe por código: masas que se funden (campos de distancia, con numba), tela simulada de verdad (tela.py, con Blender) y mallas
densas con su oclusión, su curvatura y su esqueleto. El color, el brillo y las grietas no van en imágenes: los calcula la tarjeta en cada punto
(motor/forja, `materiales`), así aguantan de cerca en la película y de lejos en la pelea.

Todo en metros, Z para arriba, el cuerpo mira a -Y y su izquierda es +X.
    PY=<venv con bpy, numba, scikit-image, fast-simplification>; $PY abadesa.py
"""
import math, json, gzip, struct, sys, os, time
import numpy as np
from numba import njit, prange

F = np.float64
# ---------------------------------------------------------------- ruido
@njit(cache=True, fastmath=True)
def _h(x, y, z, s=0):
    h = (x * 374761393 + y * 668265263 + z * 2147483647 % 1274126177 + s * 1440662683) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    h = ((h ^ (h >> 16)) * 2246822519) & 0xFFFFFFFF
    return ((h ^ (h >> 15)) & 0xFFFFFF) / 16777216.0

@njit(cache=True, fastmath=True)
def ruido(x, y, z, s=0):
    """Ruido suave de -1 a 1."""
    ix, iy, iz = math.floor(x), math.floor(y), math.floor(z)
    fx, fy, fz = x - ix, y - iy, z - iz
    ux, uy, uz = fx * fx * fx * (fx * (fx * 6 - 15) + 10), fy * fy * fy * (fy * (fy * 6 - 15) + 10), fz * fz * fz * (fz * (fz * 6 - 15) + 10)
    ix, iy, iz = int(ix), int(iy), int(iz); r = 0.0
    for dz in range(2):
        wz = uz if dz else 1 - uz
        for dy in range(2):
            wy = uy if dy else 1 - uy
            for dx in range(2):
                wx = ux if dx else 1 - ux
                # gradiente al azar
                a = _h(ix + dx, iy + dy, iz + dz, s) * 6.2831853; b = _h(ix + dx, iy + dy, iz + dz, s + 77) * 2 - 1; c = math.sqrt(max(0.0, 1 - b * b))
                r += wx * wy * wz * (math.cos(a) * c * (fx - dx) + math.sin(a) * c * (fy - dy) + b * (fz - dz))
    return r * 1.6

@njit(cache=True, fastmath=True)
def fbm(x, y, z, n=4, s=0):
    a, r, t = 0.5, 0.0, 0.0
    for i in range(n):
        r += a * ruido(x, y, z, s + i * 13); t += a; a *= 0.5; x, y, z = x * 2.03 + 1.7, y * 2.03 + 9.2, z * 2.03 + 4.1
    return r / t

@njit(cache=True, fastmath=True)
def celdas(x, y, z, s=0):
    """Voronoi: distancia a la semilla más cercana, a la segunda y su azar."""
    ix, iy, iz = int(math.floor(x)), int(math.floor(y)), int(math.floor(z)); d1 = d2 = 9.0; q = 0.0
    for a in range(-1, 2):
        for b in range(-1, 2):
            for c in range(-1, 2):
                X, Y, Z = ix + a, iy + b, iz + c
                dx, dy, dz = X + _h(X, Y, Z, s) - x, Y + _h(X, Y, Z, s + 1) - y, Z + _h(X, Y, Z, s + 2) - z; d = math.sqrt(dx * dx + dy * dy + dz * dz)
                if d < d1: d2 = d1; d1 = d; q = _h(X, Y, Z, s + 3)
                elif d < d2: d2 = d
    return d1, d2, q

# ---------------------------------------------------------------- formas y uniones
@njit(cache=True, fastmath=True)
def une(a, b, k):
    if k <= 0: return min(a, b)
    h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * h * k / 6
@njit(cache=True, fastmath=True)
def quita(a, b, k):
    """a sin b."""
    return -une(-a, b, k)
@njit(cache=True, fastmath=True)
def cruza(a, b, k): return -une(-a, -b, k)
@njit(cache=True, fastmath=True)
def bola(x, y, z, cx, cy, cz, r): return math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r
@njit(cache=True, fastmath=True)
def huevo(x, y, z, cx, cy, cz, rx, ry, rz):
    a, b, c = (x - cx) / rx, (y - cy) / ry, (z - cz) / rz; k0 = math.sqrt(a * a + b * b + c * c)
    if k0 < 1e-6: return -min(rx, ry, rz)
    k1 = math.sqrt((a / rx) ** 2 + (b / ry) ** 2 + (c / rz) ** 2); return k0 * (k0 - 1) / k1
@njit(cache=True, fastmath=True)
def hueso(x, y, z, ax, ay, az, bx, by, bz, ra, rb):
    """Cápsula que va de ra a rb."""
    px, py, pz, dx, dy, dz = x - ax, y - ay, z - az, bx - ax, by - ay, bz - az; L = dx * dx + dy * dy + dz * dz
    t = 0.0 if L < 1e-12 else min(1.0, max(0.0, (px * dx + py * dy + pz * dz) / L))
    return math.sqrt((px - dx * t) ** 2 + (py - dy * t) ** 2 + (pz - dz * t) ** 2) - (ra + (rb - ra) * t)
@njit(cache=True, fastmath=True)
def caja(x, y, z, cx, cy, cz, hx, hy, hz, r):
    qx, qy, qz = abs(x - cx) - hx + r, abs(y - cy) - hy + r, abs(z - cz) - hz + r
    return math.sqrt(max(qx, 0.0) ** 2 + max(qy, 0.0) ** 2 + max(qz, 0.0) ** 2) + min(max(qx, qy, qz), 0.0) - r
@njit(cache=True, fastmath=True)
def suave(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
@njit(cache=True, fastmath=True)
def giro(a, b, ang):
    c, s = math.cos(ang), math.sin(ang); return a * c - b * s, a * s + b * c

# ---------------------------------------------------------------- del campo a la malla
def _campos(fn):
    @njit(parallel=True, fastmath=True)
    def grilla(x0, y0, z0, h, nx, ny, nz):
        o = np.empty((nx, ny, nz), np.float32)
        for i in prange(nx):
            for j in range(ny):
                for k in range(nz): o[i, j, k] = fn(x0 + i * h, y0 + j * h, z0 + k * h)
        return o
    @njit(parallel=True, fastmath=True)
    def fina(g, x0, y0, z0, h, m, tope):
        # solo cerca de la superficie: lo demás queda con el signo de la grilla gruesa
        nx, ny, nz = (g.shape[0] - 1) * m + 1, (g.shape[1] - 1) * m + 1, (g.shape[2] - 1) * m + 1; o = np.empty((nx, ny, nz), np.float32)
        for i in prange(nx):
            a = min(i // m, g.shape[0] - 2)
            for j in range(ny):
                b = min(j // m, g.shape[1] - 2)
                for k in range(nz):
                    c = min(k // m, g.shape[2] - 2); q = g[a, b, c]
                    if abs(q) > tope: o[i, j, k] = q
                    else: o[i, j, k] = fn(x0 + i * h, y0 + j * h, z0 + k * h)
        return o
    @njit(parallel=True, fastmath=True)
    def normales(P, e):
        N = np.empty_like(P)
        for i in prange(P.shape[0]):
            x, y, z = P[i, 0], P[i, 1], P[i, 2]; a = fn(x + e, y - e, z - e); b = fn(x - e, y - e, z + e); c = fn(x - e, y + e, z - e); d = fn(x + e, y + e, z + e)
            nx, ny, nz = a - b - c + d, -a - b + c + d, -a + b - c + d; l = math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-12; N[i, 0], N[i, 1], N[i, 2] = nx / l, ny / l, nz / l
        return N
    @njit(parallel=True, fastmath=True)
    def valores(P):
        o = np.empty(P.shape[0], np.float64)
        for i in prange(P.shape[0]): o[i] = fn(P[i, 0], P[i, 1], P[i, 2])
        return o
    return grilla, fina, normales, valores

CACHE = '/tmp/w/forja/cache'
def _firma(fn, h, visto):
    """La huella de un campo: su código y el de todo lo que usa (funciones, tablas y números), también lo que trae encerrado."""
    import inspect; f = getattr(fn, 'py_func', fn); k = id(f)
    if k in visto: return
    visto.add(k); h.update(inspect.getsource(f).encode()); L = [(n, f.__globals__.get(n)) for n in f.__code__.co_names] + [(n, c.cell_contents) for n, c in zip(f.__code__.co_freevars, f.__closure__ or ())]
    for n, v in L:
        if hasattr(v, 'py_func'): _firma(v, h, visto)
        elif isinstance(v, np.ndarray): h.update(v.tobytes())
        elif isinstance(v, (int, float, tuple)): h.update(repr((n, v)).encode())
def malla_sdf(fn, caja_, h, tris=None, m=4, e=None, L=1.35):
    """La malla del campo `fn` (njit x, y, z -> distancia) en la caja ((x0,y0,z0),(x1,y1,z1)) a paso h, con a lo sumo `tris` triángulos. `L` cuánto puede exagerar el campo.
    Lo ya hecho queda guardado en CACHE con la huella de su código: si no cambió, sale al instante."""
    import hashlib; q = hashlib.sha1(repr((caja_, h, tris, m, e, L)).encode())
    try: _firma(fn, q, set()); ruta = f'{CACHE}/{q.hexdigest()}.npz'
    except Exception: ruta = None
    if ruta and os.path.exists(ruta): Z = np.load(ruta); return Z['V'], Z['N'], Z['T']
    r = _malla_sdf(fn, caja_, h, tris, m, e, L)
    if ruta: os.makedirs(CACHE, exist_ok=True); np.savez(ruta, V=r[0], N=r[1], T=r[2])
    return r
def _malla_sdf(fn, caja_, h, tris=None, m=4, e=None, L=1.35):
    from skimage.measure import marching_cubes
    import fast_simplification
    g_, f_, n_, v_ = _campos(fn); (x0, y0, z0), (x1, y1, z1) = caja_; H = h * m; nx, ny, nz = (int(math.ceil((b - a) / H)) + 1 for a, b in ((x0, x1), (y0, y1), (z0, z1)))
    t = time.time(); g = g_(x0, y0, z0, H, nx, ny, nz); G = f_(g, x0, y0, z0, h, m, H * 1.733 * L); V, T, _, _ = marching_cubes(G, 0.0); V = V.astype(np.float64) * h + np.array([x0, y0, z0]); T = T[:, ::-1].astype(np.int32)
    n0 = len(T)
    if tris and n0 > tris: V, T = fast_simplification.simplify(V.astype(np.float32), T, 1 - tris / n0, agg=3); V = V.astype(np.float64); T = T.astype(np.int32)
    e = e or h * 0.6
    for _ in range(3): d = v_(V); N = n_(V, e); V = V - N * np.clip(d, -h, h)[:, None] * 0.8
    N = n_(V, e)
    # (que las caras miren hacia afuera)
    c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); s = (c * N[T[:, 0]]).sum(1); 
    if (s < 0).sum() > len(s) / 2: T = T[:, ::-1]
    print(f'  campo {G.shape} {n0} a {len(T)} triángulos, {time.time() - t:.1f} s'); return V, N, T

class Pieza:
    """Una parte: puntos, normales, triángulos y lo que la tarjeta necesita de cada punto."""
    def __init__(s, nombre, V, N, T, mat=0, uv=None, calor=None, hueso='raiz', huesos=None, pesos=None, var=None):
        n = len(V); s.nombre, s.V, s.N, s.T = nombre, np.asarray(V, F), np.asarray(N, F), np.asarray(T, np.int32); s.mat = np.full(n, mat, np.uint8) if np.isscalar(mat) else np.asarray(mat, np.uint8)
        s.uv = np.zeros((n, 2)) if uv is None else np.asarray(uv, F); s.calor = np.zeros(n) if calor is None else np.asarray(calor, F); s.var = np.zeros(n) if var is None else np.asarray(var, F); s.ao = np.ones(n); s.curva = np.full(n, 0.5)
        s.hueso, s.huesos, s.pesos = hueso, huesos, pesos
    def mover(s, R=None, t=None, k=1.0):
        if R is not None: R = np.asarray(R, F); s.V = s.V @ R.T; s.N = s.N @ R.T
        s.V = s.V * k
        if t is not None: s.V = s.V + np.asarray(t, F)
        return s
    def espejo(s, nombre=None):
        q = Pieza(nombre or s.nombre + '_r', s.V * [-1, 1, 1], s.N * [-1, 1, 1], s.T[:, ::-1], 0, s.uv.copy(), s.calor.copy(), s.hueso); q.mat = s.mat.copy(); q.var = s.var.copy(); return q

def rot(eje, ang):
    x, y, z = np.asarray(eje, F) / np.linalg.norm(eje); c, s = math.cos(ang), math.sin(ang); C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])

def normales_malla(V, T):
    c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for i in range(3): np.add.at(N, T[:, i], c)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)

# ---------------------------------------------------------------- oclusión y curvatura
@njit(parallel=True, fastmath=True, cache=True)
def _ao(P, N, G, o, h, dirs, largo):
    """Oclusión por rayos en la grilla de distancias (G) de todo el cuerpo."""
    n, m = P.shape[0], dirs.shape[0]; R = np.empty(n); nx, ny, nz = G.shape
    def lee(x, y, z):
        a, b, c = (x - o[0]) / h, (y - o[1]) / h, (z - o[2]) / h
        if a < 0 or b < 0 or c < 0 or a >= nx - 1 or b >= ny - 1 or c >= nz - 1: return 1.0
        i, j, k = int(a), int(b), int(c); u, v, w = a - i, b - j, c - k
        return (((G[i, j, k] * (1 - u) + G[i + 1, j, k] * u) * (1 - v) + (G[i, j + 1, k] * (1 - u) + G[i + 1, j + 1, k] * u) * v) * (1 - w) + ((G[i, j, k + 1] * (1 - u) + G[i + 1, j, k + 1] * u) * (1 - v) + (G[i, j + 1, k + 1] * (1 - u) + G[i + 1, j + 1, k + 1] * u) * v) * w)
    for i in prange(n):
        s = t = 0.0; x, y, z = P[i, 0] + N[i, 0] * h * 1.1, P[i, 1] + N[i, 1] * h * 1.1, P[i, 2] + N[i, 2] * h * 1.1
        for q in range(m):
            dx, dy, dz = dirs[q, 0], dirs[q, 1], dirs[q, 2]; c = dx * N[i, 0] + dy * N[i, 1] + dz * N[i, 2]
            if c <= 0.05: continue
            t += c; r = h * 0.6; libre = 1.0
            while r < largo:
                d = lee(x + dx * r, y + dy * r, z + dz * r)
                if d < h * 0.12: libre = min(1.0, r / largo) ** 0.7 * 0.85; break
                r += max(h * 0.5, d)
            s += c * libre
        R[i] = s / max(t, 1e-6)
    return R

def hornear_oclusion(piezas, h=0.022, largo=0.75, rayos=180, extra=0.25):
    """Oclusión de todas las piezas juntas (también la tela, que no es cerrada: cuenta como una lámina de un punto de grueso)."""
    from scipy import ndimage
    P = np.concatenate([p.V for p in piezas]); extra = min(extra, largo); a, b = P.min(0) - extra, P.max(0) + extra; n = np.ceil((b - a) / h).astype(int) + 1
    while n.prod() > 36e6: h *= 1.12; n = np.ceil((b - a) / h).astype(int) + 1              # (la grilla nunca pasa de unos 700 MB: con un paso muy fino se comía los 16 GB de la máquina)
    S = np.ones(n, bool)
    for p in piezas:
        A, B, C = p.V[p.T[:, 0]], p.V[p.T[:, 1]], p.V[p.T[:, 2]]; k = max(2, int(np.ceil(np.percentile(np.linalg.norm(B - A, axis=1), 95) / h * 1.5)))
        for i in range(k + 1):
            for j in range(k + 1 - i): q = np.floor((A + (B - A) * i / k + (C - A) * j / k - a) / h + 0.5).astype(int); S[q[:, 0], q[:, 1], q[:, 2]] = False
    G = (ndimage.distance_transform_edt(S) * h).astype(np.float64); g = (1 + 5 ** 0.5) / 2; i = np.arange(rayos) + 0.5; z = 1 - 2 * i / rayos; r = np.sqrt(1 - z * z); f = 2 * np.pi * i / g; D = np.stack([r * np.cos(f), r * np.sin(f), z], 1)
    for p in piezas: p.ao = _ao(p.V, p.N, G, a, h, D, largo)
    return G, a, h

def curvatura(p, it=2):
    """0 hondo, 0,5 plano, 1 canto: cuánto se aparta cada punto del plano de sus vecinos."""
    V, T, N = p.V, p.T, p.N; n = len(V); S = np.zeros_like(V); c = np.zeros(n)
    for i, j in ((0, 1), (1, 2), (2, 0)):
        np.add.at(S, T[:, i], V[T[:, j]]); np.add.at(S, T[:, j], V[T[:, i]]); np.add.at(c, T[:, i], 1); np.add.at(c, T[:, j], 1)
    m = S / np.maximum(c, 1)[:, None]; e = np.zeros(n); E = np.linalg.norm(V[T[:, 0]] - V[T[:, 1]], axis=1); np.add.at(e, T[:, 0], E); k = np.zeros(n); np.add.at(k, T[:, 0], 1); e = np.where(k > 0, e / np.maximum(k, 1), E.mean())
    q = ((V - m) * N).sum(1) / np.maximum(e, 1e-6)
    for _ in range(it):
        S = np.zeros(n)
        for i, j in ((0, 1), (1, 2), (2, 0)): np.add.at(S, T[:, i], q[T[:, j]]); np.add.at(S, T[:, j], q[T[:, i]])
        q = 0.5 * q + 0.5 * S / np.maximum(c, 1)
    p.curva = np.clip(0.5 + q * 2.6, 0, 1); return p
