"""Lo común de las bestias del acto 1 en 3D (28 dic 2026): el barro, la malla pareja, el esqueleto, los pesos, el archivo y el visor.

Una bestia se esculpe por código en metros, con los ejes del juego: Y arriba, mira a +Z, su izquierda es +X, las patas en y = 0.
  1. `Barro`: masas que se funden (huesos, huevos, lonjas y perfiles). Son DATOS que lee una sola función compilada: mover un músculo no recompila nada.
  2. `cocer`: del campo a la malla densa. `pareja`: la malla de jugar, con triángulos parejos y más finos donde se pide (la cara, las patas); el color, la
     normal y la oclusión de cada punto son el promedio de su pedacito de la densa, así nada titila cuando la bestia mide 50 puntos.
  3. `Esqueleto`: los huesos con reposo derecho (sin giro). `pesos_por_dentro`: cuánto manda cada hueso, midiendo la distancia por dentro de la carne (el codo no
     arrastra las costillas aunque las toque).
  4. `escribir_c3d`: el archivo de juego/src/mundo3d/FORMATO.md.
  5. `Visor`: pinta sin tarjeta, con la cámara del juego (30° desde arriba), sombra de verdad y luz de noche. `hoja_rumbos` da los 8 lados a tamaño de juego.
Correr con el Python del laboratorio (numba, scikit-image, scipy, Pillow). Los temporales van a $BESTIAS_TMP.
"""
import os, sys, math, json, struct, time, hashlib
os.environ.setdefault('NUMBA_NUM_THREADS', '2')
TMP = os.environ.get('BESTIAS_TMP', '/tmp/bestias'); os.makedirs(TMP, exist_ok=True); os.environ.setdefault('NUMBA_CACHE_DIR', TMP + '/numba')
import numpy as np
from numba import njit, prange

AQUI = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(AQUI + '/../../../..')
SALIDA = REPO + '/juego/acto1/cuerpos'; FICHAS = REPO + '/juego/src/mundo3d/cuerpos'
METRO = 2.19                       # celdas por metro
PPC = 22.627                       # puntos de pantalla por celda
PPM = METRO * PPC                  # puntos por metro (49,55)
VERSION = 3                        # (de lo guardado: subirla si cambia cómo se cuece)

# ================================================================== cuentas de siempre
def v3(*a): return np.array(a if len(a) == 3 else a[0], float)
def uni(v): v = np.asarray(v, float); return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def sua(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mez(a, b, t): return a + (b - a) * t
def rx(g): c, s = math.cos(g), math.sin(g); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], float)
def ry(g): c, s = math.cos(g), math.sin(g); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], float)
def rz(g): c, s = math.cos(g), math.sin(g); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], float)
def gr(g): return math.radians(g)
def eje(d, ref=(0, 1, 0)):
    """Marco (filas x, y, z) con z a lo largo de `d` y la y lo más cerca de `ref`."""
    z = uni(d); y = np.asarray(ref, float) - z * (np.asarray(ref, float) @ z)
    if np.linalg.norm(y) < 1e-6: y = np.array([0, 0, 1.0]) - z * z[2]
    y = uni(y); return np.stack([np.cross(y, z), y, z])

# ================================================================== ruido (el mismo de la forja)
@njit(cache=True, fastmath=True)
def _az(x, y, z, s):
    h = (x * 374761393 + y * 668265263 + z * 1274126177 + s * 1440662683) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF; h = ((h ^ (h >> 16)) * 2246822519) & 0xFFFFFFFF
    return ((h ^ (h >> 15)) & 0xFFFFFF) / 16777216.0
@njit(cache=True, fastmath=True)
def _ru1(x, y, z, s):
    ix, iy, iz = math.floor(x), math.floor(y), math.floor(z); fx, fy, fz = x - ix, y - iy, z - iz
    ux, uy, uz = fx * fx * fx * (fx * (fx * 6 - 15) + 10), fy * fy * fy * (fy * (fy * 6 - 15) + 10), fz * fz * fz * (fz * (fz * 6 - 15) + 10)
    ix, iy, iz = int(ix), int(iy), int(iz); r = 0.0
    for dz in range(2):
        wz = uz if dz else 1 - uz
        for dy in range(2):
            wy = uy if dy else 1 - uy
            for dx in range(2):
                wx = ux if dx else 1 - ux; a = _az(ix + dx, iy + dy, iz + dz, s) * 6.2831853; b = _az(ix + dx, iy + dy, iz + dz, s + 77) * 2 - 1; c = math.sqrt(max(0.0, 1 - b * b))
                r += wx * wy * wz * (math.cos(a) * c * (fx - dx) + math.sin(a) * c * (fy - dy) + b * (fz - dz))
    return r * 1.6
@njit(cache=True, fastmath=True, parallel=True)
def ruidos(P, k, oct_, s):
    """Ruido de -1 a 1 en cada punto (k: vueltas por metro en x, y, z)."""
    o = np.empty(P.shape[0])
    for i in prange(P.shape[0]):
        a, r, t = 0.5, 0.0, 0.0; x, y, z = P[i, 0] * k[0], P[i, 1] * k[1], P[i, 2] * k[2]
        for q in range(oct_): r += a * _ru1(x, y, z, s + q * 13); t += a; a *= 0.5; x, y, z = x * 2.03 + 1.7, y * 2.03 + 9.2, z * 2.03 + 4.1
        o[i] = r / t
    return o
def ru(P, k=8.0, oct_=3, s=0): return ruidos(np.ascontiguousarray(P, float), np.array([k] * 3 if np.isscalar(k) else k, float), oct_, s)

# ================================================================== el barro
@njit(cache=True, fastmath=True)
def _une(a, b, k):
    if k <= 0: return min(a, b)
    h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * h * k / 6
@njit(cache=True, fastmath=True)
def _masa(A, L, LH, i, x, y, z):
    """La distancia a una sola masa."""
    t = int(A[i, 0]); X, Y, Z = x - A[i, 4], y - A[i, 5], z - A[i, 6]
    if t == 0 or t == 4:   # hueso (cápsula de dos radios), y la misma aplastada
        dx, dy, dz = A[i, 7] - A[i, 4], A[i, 8] - A[i, 5], A[i, 9] - A[i, 6]; f = 1.0
        if t == 4: f = A[i, 21]; q = (X * A[i, 12] + Y * A[i, 13] + Z * A[i, 14]) * (1 / f - 1); X += q * A[i, 12]; Y += q * A[i, 13]; Z += q * A[i, 14]
        LL = dx * dx + dy * dy + dz * dz; u = 0.0 if LL < 1e-12 else min(1.0, max(0.0, (X * dx + Y * dy + Z * dz) / LL))
        r = math.sqrt((X - dx * u) ** 2 + (Y - dy * u) ** 2 + (Z - dz * u) ** 2) - (A[i, 10] + (A[i, 11] - A[i, 10]) * u)
        return r if t == 0 else r * (f + (1 - f) * 0.35)
    if t == 5:   # soga: una línea de puntos con su grueso, entera (sin nudos en las uniones)
        j = int(A[i, 21]); m = 1e9
        for k in range(int(LH[j, 0]) - 1):
            ax, ay, az = L[j, k, 0], L[j, k, 1], L[j, k, 2]; dx, dy, dz = L[j, k + 1, 0] - ax, L[j, k + 1, 1] - ay, L[j, k + 1, 2] - az; X, Y, Z = x - ax, y - ay, z - az; LL = dx * dx + dy * dy + dz * dz; u = 0.0 if LL < 1e-12 else min(1.0, max(0.0, (X * dx + Y * dy + Z * dz) / LL))
            q = math.sqrt((X - dx * u) ** 2 + (Y - dy * u) ** 2 + (Z - dz * u) ** 2) - (L[j, k, 3] + (L[j, k + 1, 3] - L[j, k, 3]) * u); m = min(m, q)
        return m
    a = X * A[i, 12] + Y * A[i, 13] + Z * A[i, 14]; b = X * A[i, 15] + Y * A[i, 16] + Z * A[i, 17]; c = X * A[i, 18] + Y * A[i, 19] + Z * A[i, 20]
    if t == 1:   # huevo
        rx_, ry_, rz_ = A[i, 7], A[i, 8], A[i, 9]; k0 = math.sqrt((a / rx_) ** 2 + (b / ry_) ** 2 + (c / rz_) ** 2)
        if k0 < 1e-6: return -min(rx_, ry_, rz_)
        k1 = math.sqrt((a / (rx_ * rx_)) ** 2 + (b / (ry_ * ry_)) ** 2 + (c / (rz_ * rz_)) ** 2); return k0 * (k0 - 1) / k1
    if t == 3:   # caja redonda
        r = A[i, 10]; qx, qy, qz = abs(a) - A[i, 7] + r, abs(b) - A[i, 8] + r, abs(c) - A[i, 9] + r
        return math.sqrt(max(qx, 0.0) ** 2 + max(qy, 0.0) ** 2 + max(qz, 0.0) ** 2) + min(max(qx, qy, qz), 0.0) - r
    # perfil: secciones a lo largo de z (alto arriba, alto abajo, medio ancho y qué tan cuadradas)
    j = int(A[i, 21]); z0, z1 = LH[j, 0], LH[j, 1]; M = L.shape[1]; u = (c - z0) / (z1 - z0) * (M - 1)
    fuera = max(z0 - c, c - z1); u = min(max(u, 0.0), M - 1.001)
    k = int(u); u -= k; e0 = L[j, k, 0] * (1 - u) + L[j, k + 1, 0] * u; hu = L[j, k, 1] * (1 - u) + L[j, k + 1, 1] * u; hd = L[j, k, 2] * (1 - u) + L[j, k + 1, 2] * u; w = L[j, k, 3] * (1 - u) + L[j, k + 1, 3] * u
    nu = L[j, k, 4] * (1 - u) + L[j, k + 1, 4] * u; nd = L[j, k, 5] * (1 - u) + L[j, k + 1, 5] * u
    dy = b - e0; h = hu if dy > 0 else hd; n = nu if dy > 0 else nd; ax, ay = abs(a) / w + 1e-9, abs(dy) / h + 1e-9; s = ax ** n + ay ** n; q = s ** (1 / n); g = s ** (1 / n - 1)
    gx, gy = g * ax ** (n - 1) / w, g * ay ** (n - 1) / h; d = (q - 1) / (math.sqrt(gx * gx + gy * gy) + 1e-9)
    return max(d, fuera) if fuera <= 0 else math.sqrt(max(d, 0.0) ** 2 + fuera * fuera)
@njit(cache=True, fastmath=True)
def _suma(d, op, k, a, q):
    if op == 0: return _une(d, q, k)
    if op == 1: return -_une(-d, q, k)
    if op == 2: return -_une(-d, -q, k)
    if op == 3: t = min(1.0, max(0.0, 1 - q / k)); return d - a * t * t * (3 - 2 * t)          # hincha (o hunde) suave alrededor de una masa
    return d + a * math.exp(-(q / k) ** 2)                                                      # surco (o cordón) a lo largo de una línea
@njit(cache=True, fastmath=True)
def _todo(A, L, LH, x, y, z):
    d = 9.0
    for i in range(A.shape[0]): d = _suma(d, int(A[i, 1]), A[i, 2], A[i, 3], _masa(A, L, LH, i, x, y, z))
    return d
@njit(cache=True, fastmath=True, parallel=True)
def _grilla(A, L, LH, x0, y0, z0, h, nx, ny, nz, m):
    """El campo en una grilla, por bloques: cada bloque solo mira las masas que lo tocan."""
    o = np.empty((nx, ny, nz), np.float32); bx, by, bz = (nx + m - 1) // m, (ny + m - 1) // m, (nz + m - 1) // m; n = A.shape[0]; R = h * m * 0.8661 + h; LI = 1.35
    for q in prange(bx * by * bz):
        a, r = q // (by * bz), q % (by * bz); b, c = r // bz, r % bz; cx, cy, cz = x0 + (a + 0.5) * m * h - h / 2, y0 + (b + 0.5) * m * h - h / 2, z0 + (c + 0.5) * m * h - h / 2
        D = np.empty(n); d = 9.0
        for i in range(n): D[i] = _masa(A, L, LH, i, cx, cy, cz); d = _suma(d, int(A[i, 1]), A[i, 2], A[i, 3], D[i])
        I = range(a * m, min(nx, (a + 1) * m)); J = range(b * m, min(ny, (b + 1) * m)); K = range(c * m, min(nz, (c + 1) * m))
        if abs(d) > R * 1.9 + 0.02:
            for i in I:
                for j in J:
                    for k in K: o[i, j, k] = d
            continue
        cand = np.empty(n, np.int64); nc = 0; tope = abs(d) + R * LI
        for i in range(n):
            op = int(A[i, 1]); lim = tope + A[i, 2] if op < 3 else A[i, 2] * 2.2
            if D[i] - R * (2.6 if A[i, 0] == 2 else LI) <= lim: cand[nc] = i; nc += 1
        for i in I:
            for j in J:
                for k in K:
                    x, y, z = x0 + i * h, y0 + j * h, z0 + k * h; e = 9.0
                    for w in range(nc): p = cand[w]; e = _suma(e, int(A[p, 1]), A[p, 2], A[p, 3], _masa(A, L, LH, p, x, y, z))
                    o[i, j, k] = e
    return o
@njit(cache=True, fastmath=True)
def _tocan(A, L, LH, cx, cy, cz, R, cand):
    """Qué masas pueden mandar adentro de una bola: las demás no cambian nada."""
    n = A.shape[0]; D = np.empty(n); d = 9.0; nc = 0
    for i in range(n): D[i] = _masa(A, L, LH, i, cx, cy, cz); d = _suma(d, int(A[i, 1]), A[i, 2], A[i, 3], D[i])
    tope = abs(d) + R * 1.35
    for i in range(n):
        lim = tope + A[i, 2] if int(A[i, 1]) < 3 else A[i, 2] * 2.2
        if D[i] - R * (2.6 if A[i, 0] == 2 else 1.35) <= lim: cand[nc] = i; nc += 1
    return nc
@njit(cache=True, fastmath=True)
def _algunas(A, L, LH, cand, nc, x, y, z):
    d = 9.0
    for w in range(nc): i = cand[w]; d = _suma(d, int(A[i, 1]), A[i, 2], A[i, 3], _masa(A, L, LH, i, x, y, z))
    return d
def _cubos(P, t):
    """Los puntos ordenados por cubos de lado t: orden, comienzo de cada cubo, centro y radio."""
    q = np.floor(P / t).astype(np.int64); q -= q.min(0); m = q.max(0) + 1; k = (q[:, 0] * m[1] + q[:, 1]) * m[2] + q[:, 2]; o = np.argsort(k, kind='stable'); ks = k[o]; a = np.concatenate([[0], np.where(np.diff(ks) > 0)[0] + 1, [len(P)]]); S = P[o]
    lo, hi = np.minimum.reduceat(S, a[:-1]), np.maximum.reduceat(S, a[:-1]); return o, a, (lo + hi) / 2, np.linalg.norm(hi - lo, axis=1) / 2
@njit(cache=True, fastmath=True, parallel=True)
def _valores_(A, L, LH, P, o, a, C, R):
    v = np.empty(P.shape[0])
    for b in prange(len(R)):
        cand = np.empty(A.shape[0], np.int64); nc = _tocan(A, L, LH, C[b, 0], C[b, 1], C[b, 2], R[b], cand)
        for q in range(a[b], a[b + 1]): i = o[q]; v[i] = _algunas(A, L, LH, cand, nc, P[i, 0], P[i, 1], P[i, 2])
    return v
@njit(cache=True, fastmath=True, parallel=True)
def _normales_(A, L, LH, P, e, o, a, C, R):
    N = np.empty_like(P)
    for b in prange(len(R)):
        cand = np.empty(A.shape[0], np.int64); nc = _tocan(A, L, LH, C[b, 0], C[b, 1], C[b, 2], R[b] + 2 * e, cand)
        for q in range(a[b], a[b + 1]):
            i = o[q]; x, y, z = P[i]; k1 = _algunas(A, L, LH, cand, nc, x + e, y - e, z - e); k2 = _algunas(A, L, LH, cand, nc, x - e, y - e, z + e); k3 = _algunas(A, L, LH, cand, nc, x - e, y + e, z - e); k4 = _algunas(A, L, LH, cand, nc, x + e, y + e, z + e)
            nx, ny, nz = k1 - k2 - k3 + k4, -k1 - k2 + k3 + k4, -k1 + k2 - k3 + k4; l = math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-12; N[i, 0], N[i, 1], N[i, 2] = nx / l, ny / l, nz / l
    return N
@njit(cache=True, fastmath=True, parallel=True)
def _asienta_(A, L, LH, P, e, tope, veces, o, a, C, R):
    """Lleva cada punto justo a la superficie (Newton con el gradiente de verdad: donde las masas se funden no mide 1)."""
    for b in prange(len(R)):
        cand = np.empty(A.shape[0], np.int64); nc = _tocan(A, L, LH, C[b, 0], C[b, 1], C[b, 2], R[b] + tope + 2 * e, cand)
        for w in range(a[b], a[b + 1]):
            i = o[w]; x0, y0, z0 = P[i, 0], P[i, 1], P[i, 2]; x, y, z = x0, y0, z0
            for v in range(veces):
                q = _algunas(A, L, LH, cand, nc, x, y, z); gx = (_algunas(A, L, LH, cand, nc, x + e, y, z) - _algunas(A, L, LH, cand, nc, x - e, y, z)) / (2 * e); gy = (_algunas(A, L, LH, cand, nc, x, y + e, z) - _algunas(A, L, LH, cand, nc, x, y - e, z)) / (2 * e); gz = (_algunas(A, L, LH, cand, nc, x, y, z + e) - _algunas(A, L, LH, cand, nc, x, y, z - e)) / (2 * e)
                g = gx * gx + gy * gy + gz * gz
                if g < 0.04: break
                k = q / g; x -= gx * k; y -= gy * k; z -= gz * k; dx, dy, dz = x - x0, y - y0, z - z0; l = math.sqrt(dx * dx + dy * dy + dz * dz)
                if l > tope: x, y, z = x0 + dx * tope / l, y0 + dy * tope / l, z0 + dz * tope / l
            P[i, 0], P[i, 1], P[i, 2] = x, y, z
def _valores(A, L, LH, P): P = np.ascontiguousarray(P, float); return _valores_(A, L, LH, P, *_cubos(P, .03))
def _normales(A, L, LH, P, e): P = np.ascontiguousarray(P, float); return _normales_(A, L, LH, P, e, *_cubos(P, .03))
def _asienta(A, L, LH, P, e, tope, veces): _asienta_(A, L, LH, P, e, tope, veces, *_cubos(P, .03))
@njit(cache=True, fastmath=True, parallel=True)
def _cercana(A, L, LH, quienes, P):
    """Cuál de las masas `quienes` está más cerca de cada punto (para pintar por zonas)."""
    o = np.empty(P.shape[0], np.int64); D = np.empty(P.shape[0])
    for i in prange(P.shape[0]):
        m, q = 1e9, 0
        for w in range(len(quienes)):
            d = _masa(A, L, LH, quienes[w], P[i, 0], P[i, 1], P[i, 2])
            if d < m: m = d; q = w
        o[i] = q; D[i] = m
    return o, D

class Barro:
    """Las masas de una pieza. Todo punto se da en metros; `par=True` pone también la del otro lado."""
    MUESTRAS = 128
    def __init__(s): s.A, s.L, s.LH, s.nom, s._M = [], [], [], {}, [(np.eye(3), np.zeros(3), 1.0)]
    # --- marco de trabajo (para esculpir la cabeza derecha y después inclinarla y agrandarla)
    def entra(s, R, o, k=1.0): Ra, oa, ka = s._M[-1]; R = np.asarray(R, float); s._M.append((R @ Ra, oa + Ra.T @ (np.asarray(o, float) * ka), ka * k)); return s   # R: filas = ejes locales en el marco de afuera
    def sale(s): s._M.pop(); return s
    def _p(s, p): R, o, k = s._M[-1]; return o + R.T @ (np.asarray(p, float) * k)
    def _d(s, d): return s._M[-1][0].T @ np.asarray(d, float)
    def _fila(s, f, op, k, a, par, nombre):
        ops = {'+': 0, '-': 1, '&': 2, 'hincha': 3, 'surco': 4}; e = s._M[-1][2]; t = int(f[0]); f[1], f[2], f[3] = ops[op], k * e, a * e
        if e != 1:   # (los radios van con el tamaño del marco; los puntos ya vienen puestos)
            if t in (0, 4): f[10:12] *= e
            elif t in (1, 3): f[7:11] *= e
            elif t == 2: s.L[-1][:, :4] *= e; s.LH[-1] = [q * e for q in s.LH[-1]]
        if nombre: s.nom.setdefault(nombre, []).append(len(s.A))
        s.A.append(f)
        if par:   # espejo en x: el punto y los ejes se dan vuelta (la fila x del marco dos veces: queda derecho)
            g = f.copy(); g[4] = -g[4]; t = int(f[0])
            if t in (0, 4): g[7] = -g[7]; g[12] = -g[12]
            else: g[12:21] = (f[12:21].reshape(3, 3) * np.array([-1, 1, 1.0])).ravel()
            if nombre: s.nom[nombre].append(len(s.A))
            s.A.append(g)
        return s
    def hueso(s, a, b, ra, rb, k=0.02, op='+', am=0.0, par=False, n=None): f = np.zeros(24); f[4:7], f[7:10], f[10], f[11] = s._p(a), s._p(b), ra, rb; return s._fila(f, op, k, am, par, n)
    def lonja(s, a, b, ra, rb, plano, chato=0.5, k=0.02, op='+', am=0.0, par=False, n=None):
        """Un hueso aplastado: `plano` es hacia dónde es angosto y `chato` cuánto."""
        f = np.zeros(24); f[0] = 4; f[4:7], f[7:10], f[10], f[11] = s._p(a), s._p(b), ra, rb; f[12:15] = uni(s._d(plano)); f[21] = chato; return s._fila(f, op, k, am, par, n)
    def huevo(s, c, r, R=None, k=0.02, op='+', am=0.0, par=False, n=None):
        f = np.zeros(24); f[0] = 1; f[4:7], f[7:10] = s._p(c), r; f[12:21] = ((np.eye(3) if R is None else np.asarray(R, float)) @ s._M[-1][0]).ravel(); return s._fila(f, op, k, am, par, n)
    def caja(s, c, h, r=0.004, R=None, k=0.01, op='+', am=0.0, par=False, n=None):
        f = np.zeros(24); f[0] = 3; f[4:7], f[7:10], f[10] = s._p(c), h, r; f[12:21] = ((np.eye(3) if R is None else np.asarray(R, float)) @ s._M[-1][0]).ravel(); return s._fila(f, op, k, am, par, n)
    def perfil(s, tabla, o=(0, 0, 0), R=None, k=0.02, op='+', am=0.0, par=False, n=None):
        """Una masa por secciones. tabla: filas (z, y de arriba, y de abajo, y del ancho mayor, medio ancho, cuadrada arriba, cuadrada abajo): el costado y la planta se dibujan directo."""
        from scipy.interpolate import PchipInterpolator as Pc
        q = np.array(tabla, float); q = q[np.argsort(q[:, 0])]; z = np.linspace(q[0, 0], q[-1, 0], s.MUESTRAS); I = Pc(q[:, 0], q[:, 1:], axis=0)(z); L = np.stack([I[:, 2], np.maximum(I[:, 0] - I[:, 2], 1e-3), np.maximum(I[:, 2] - I[:, 1], 1e-3), np.maximum(I[:, 3], 1e-3), I[:, 4], I[:, 5]], 1)
        f = np.zeros(24); f[0] = 2; f[4:7] = s._p(o); f[12:21] = ((np.eye(3) if R is None else np.asarray(R, float)) @ s._M[-1][0]).ravel(); f[21] = len(s.L); s.L.append(L); s.LH.append([z[0], z[-1]]); return s._fila(f, op, k, am, par, n)
    def lineas(s, o, d, arriba, abajo, anchos, k=0.02, **q):
        """Un perfil dibujado de costado: la línea de arriba y la de abajo son puntos (z, y) y `anchos` es (de 0 a 1 a lo largo, medio ancho, a qué altura del grueso va lo más ancho, cuadrada arriba, cuadrada abajo).
        `o` y `d` (z, y) son el eje por donde corren las secciones."""
        from scipy.interpolate import PchipInterpolator as Pc
        d = np.array(d, float) / np.hypot(*d); u = np.array([-d[1], d[0]])                       # a lo largo y hacia el lomo, en (z, y)
        def lado(L): p = np.array(L, float) - o; a, b_ = p @ d, p @ u; i = np.argsort(a); return a[i], Pc(a[i], b_[i], extrapolate=True)
        a0, f0 = lado(arriba); a1, f1 = lado(abajo); z = np.linspace(max(a0[0], a1[0]), min(a0[-1], a1[-1]), 25); an = np.array(anchos, float); t = np.linspace(0, 1, len(z)); W = Pc(an[:, 0], an[:, 1:], axis=0)(t); ar, ab = f0(z), f1(z)
        R = np.array([[1, 0, 0], [0, u[1], u[0]], [0, d[1], d[0]]]); return s.perfil(np.stack([z, ar, ab, ab + (ar - ab) * W[:, 1], W[:, 0], W[:, 2], W[:, 3]], 1), (0, o[1], o[0]), R, k=k, **q)
    def tubo(s, pts, radios, k=0.02, pasos=5, op='+', am=0.0, par=False, n=None):
        """Una soga suave por los puntos (tendones, venas, arrugas, colas), de una sola pieza."""
        m = (len(pts) - 1) * pasos + 1; P = np.array([s._p(p) for p in curva(pts, m)]); r = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(radios)), radios)
        for e in ((1, -1) if par else (1,)):
            q = np.zeros((s.MUESTRAS, 6)); q[:m, :3] = P * [e, 1, 1]; q[:m, 3] = r * s._M[-1][2]; f = np.zeros(24); f[0] = 5; f[4:7] = q[0, :3]; f[21] = len(s.L); s.L.append(q); s.LH.append([m, 0]); s._fila(f, op, k, am, False, n)
        return s
    # --- medir y cocer
    def datos(s): return np.array(s.A, float), (np.array(s.L, float) if s.L else np.zeros((1, 2, 6))), (np.array(s.LH, float) if s.LH else np.zeros((1, 2)))
    def d(s, P): return _valores(*s.datos(), np.ascontiguousarray(np.atleast_2d(P), float))
    def n(s, P, e=0.002): return _normales(*s.datos(), np.ascontiguousarray(np.atleast_2d(P), float), e)
    def cual(s, P, grupos):
        """Índice del grupo (lista de nombres de masas) más cercano a cada punto."""
        idx, de = [], []
        for j, g in enumerate(grupos):
            for nn in ([g] if isinstance(g, str) else g): idx += s.nom[nn]; de += [j] * len(s.nom[nn])
        q, D = _cercana(*s.datos(), np.array(idx), np.ascontiguousarray(P, float)); return np.array(de)[q], D
    def cocer(s, h, caja=None, m=6, margen=0.03, e=None):
        """La malla densa: puntos, normales y triángulos a paso h."""
        from skimage.measure import marching_cubes
        A, L, LH = s.datos(); t = time.time()
        if caja is None: caja = s.caja_total(margen)
        ruta = f"{TMP}/cache/{hashlib.sha1(A.tobytes() + L.tobytes() + LH.tobytes() + repr((h, np.round(np.array(caja), 5).tolist(), m, e, VERSION)).encode()).hexdigest()}.npz"
        if os.path.exists(ruta): Z = np.load(ruta); return Z['V'].astype(float), Z['N'].astype(float), Z['T']
        (x0, y0, z0), (x1, y1, z1) = caja; nx, ny, nz = (int(math.ceil((b - a) / h)) + 1 for a, b in ((x0, x1), (y0, y1), (z0, z1)))
        G = _grilla(A, L, LH, x0, y0, z0, h, nx, ny, nz, m); V, T, _, _ = marching_cubes(G, 0.0); V = V.astype(float) * h + np.array([x0, y0, z0]); T = T.astype(np.int32); e = e or h * 0.7
        V = np.ascontiguousarray(V); _asienta(A, L, LH, V, h * 0.25, h * 0.75, 3)
        N = _normales(A, L, LH, V, e); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        if ((c * N[T[:, 0]]).sum(1) < 0).mean() > 0.5: T = T[:, ::-1].copy()
        V, N, T = mayor_pedazo(V, N, T); os.makedirs(TMP + '/cache', exist_ok=True); np.savez(ruta, V=V.astype(np.float32), N=N.astype(np.float32), T=T); print(f'  barro {len(s.A)} masas, {G.shape}, {len(T)} triángulos, {time.time() - t:.1f} s'); return V, N, T
    def caja_total(s, margen=0.03):
        A = np.array(s.A); a, b = np.full(3, 9.0), np.full(3, -9.0)
        for f in A:
            if f[1] > 0: continue
            t = int(f[0])
            if t in (0, 4): r = max(f[10], f[11]); a = np.minimum(a, np.minimum(f[4:7], f[7:10]) - r); b = np.maximum(b, np.maximum(f[4:7], f[7:10]) + r)
            elif t == 5: q = s.L[int(f[21])][:int(s.LH[int(f[21])][0])]; a = np.minimum(a, (q[:, :3] - q[:, 3:4]).min(0)); b = np.maximum(b, (q[:, :3] + q[:, 3:4]).max(0))
            elif t in (1, 3): e = np.abs(f[12:21].reshape(3, 3).T) @ f[7:10] if t == 3 else np.sqrt((f[12:21].reshape(3, 3).T ** 2) @ f[7:10] ** 2); a = np.minimum(a, f[4:7] - e); b = np.maximum(b, f[4:7] + e)
            else:
                L = s.L[int(f[21])]; z = np.linspace(*s.LH[int(f[21])], len(L)); R = f[12:21].reshape(3, 3)
                for sx in (-1, 1):
                    for yy in (L[:, 0] + L[:, 1], L[:, 0] - L[:, 2], L[:, 0]): p = f[4:7] + np.stack([sx * L[:, 3], yy, z], 1) @ R; a = np.minimum(a, p.min(0)); b = np.maximum(b, p.max(0))
        return a - margen, b + margen

def lamina(red, nu, nv, grueso, borde=0.35, afuera=(1, 0, 0)):
    """Una lámina cerrada por una red de puntos (filas v del nacimiento a la punta, columnas u): orejas, belfos, trapos. `grueso` en metros (número o f(u, v)); en los bordes baja a `borde`.
    Devuelve V, N, T, uv y de qué lado está cada punto (1 afuera, 0 adentro)."""
    from scipy.interpolate import RectBivariateSpline as S2
    R = np.asarray(red, float); a = np.linalg.norm(np.diff(R, axis=0), axis=2).mean(1); fv = np.concatenate([[0], np.cumsum(a)]); fv /= fv[-1]; fu = np.linspace(0, 1, R.shape[1]); S = [S2(fv, fu, R[:, :, k], kx=min(3, R.shape[0] - 1), ky=min(3, R.shape[1] - 1), s=0) for k in range(3)]
    u, v = np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1); P = np.stack([q(v, u) for q in S], -1); dv = np.stack([q(v, u, dx=1) for q in S], -1); du = np.stack([q(v, u, dy=1) for q in S], -1); N = uni(np.cross(du, dv)); 
    if (N.mean((0, 1)) @ np.asarray(afuera, float)) < 0: N = -N
    U, W = np.meshgrid(u, v); g = grueso(U, W) if callable(grueso) else np.full(U.shape, float(grueso)); bo = np.minimum(np.minimum(U, 1 - U) * 2, (1 - W) * 1.6); g = g * (borde + (1 - borde) * sua(0, .35, bo)); A, B = P + N * g[..., None] / 2, P - N * g[..., None] / 2; n = (nu + 1) * (nv + 1); V = np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]); T = []
    ix = lambda j, i, l: l * n + j * (nu + 1) + i
    for j in range(nv):
        for i in range(nu): a, b, c, d = ix(j, i, 0), ix(j, i + 1, 0), ix(j + 1, i + 1, 0), ix(j + 1, i, 0); T += [(a, b, c), (a, c, d), (a + n, c + n, b + n), (a + n, d + n, c + n)]
    bor = [(j, 0) for j in range(nv + 1)] + [(nv, i) for i in range(1, nu + 1)] + [(j, nu) for j in range(nv - 1, -1, -1)]
    for (j, i), (k, l) in zip(bor[:-1], bor[1:]): a, b = ix(j, i, 0), ix(k, l, 0); T += [(a, b + n, a + n), (a, b, b + n)]
    T = np.array(T, np.int32); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m = np.concatenate([N.reshape(-1, 3), -N.reshape(-1, 3)])
    if (c[:nu * nv * 4] * m[T[:nu * nv * 4, 0]]).sum() < 0: T = T[:, ::-1].copy()
    return V, normales_malla(V, T), T, np.tile(np.stack([U.ravel(), W.ravel()], 1), (2, 1)), np.concatenate([np.ones(n), np.zeros(n)])
def esfera(filas=8, gajos=12):
    """Bolita de radio 1 con el polo hacia +Z."""
    V = [(0, 0, 1.0)]; T = []
    for i in range(1, filas): a = math.pi * i / filas; V += [(math.sin(a) * math.cos(2 * math.pi * j / gajos), math.sin(a) * math.sin(2 * math.pi * j / gajos), math.cos(a)) for j in range(gajos)]
    V.append((0, 0, -1.0)); u = len(V) - 1; k = lambda i, j: 1 + (i - 1) * gajos + j % gajos
    for j in range(gajos):
        T += [(0, k(1, j), k(1, j + 1)), (u, k(filas - 1, j + 1), k(filas - 1, j))]
        for i in range(1, filas - 1): T += [(k(i, j), k(i + 1, j), k(i + 1, j + 1)), (k(i, j), k(i + 1, j + 1), k(i, j + 1))]
    V = np.array(V); return V, V.copy(), np.array(T, np.int32)
def hondura(V, N, T, vueltas=6):
    """Qué tan hundido (negativo) o salido (positivo) está cada punto respecto de su vecindad, de -1 a 1: para pintar surcos y lomos."""
    from scipy.sparse import coo_matrix, diags
    e, _, _ = _vecinos(len(V), T); g = coo_matrix((np.ones(len(e) * 2), (np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]]))), (len(V), len(V))).tocsr(); g = diags(1 / np.maximum(np.asarray(g.sum(1)).ravel(), 1)) @ g; P = V.copy()
    for _ in range(vueltas): P = g @ P
    d = ((V - P) * N).sum(1); return np.clip(d / (np.percentile(np.abs(d), 92) + 1e-9), -1.5, 1.5) / 1.5
def cono(a, b, r, lados=5, punta=0.12, curva_=None):
    """Colmillo, uña o púa: de `a` (radio r) a `b`."""
    a, b = v3(a), v3(b); F = eje(b - a); an = np.arange(lados) * 2 * math.pi / lados; an2 = an + math.pi / lados; m = (a + b) / 2 + (v3(curva_) if curva_ is not None else 0); fila = lambda c, q, w: c + (np.cos(w)[:, None] * F[0] + np.sin(w)[:, None] * F[1]) * q; V = np.concatenate([fila(a, r, an), fila(m, r * .68, an), [b]]); T = []
    for i in range(lados): j = (i + 1) % lados; T += [(i, j, lados + j), (i, lados + j, lados + i), (lados + i, lados + j, 2 * lados)]
    T = np.array(T, np.int32); return V, normales_malla(V, T), T
def cordon(pts, r, lados=4, n=None, punta=False, chato=1.0, arriba=(0, 1, 0)):
    """Una soga, un hilo o una rama: tubo por una línea. Devuelve V, N, T, u (a lo largo) y el ángulo de cada punto."""
    P = np.asarray(pts, float) if n is None else curva(pts, n); m = len(P); R = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, np.size(r)), np.atleast_1d(r)); t = uni(np.gradient(P, axis=0)); a = v3(arriba); a = a if abs(t[0] @ uni(a)) < .95 else v3(1, 0, .1); u = uni(a - t[0] * (a @ t[0])); V = []; A = []
    for i in range(m): u = uni(u - t[i] * (u @ t[i])); w = np.cross(t[i], u); an = np.arange(lados) * 2 * math.pi / lados + (.4 if i % 2 else 0) * (lados < 5); V.append(P[i] + (np.cos(an)[:, None] * u * chato + np.sin(an)[:, None] * w) * R[i]); A.append(an)
    V = np.concatenate(V); T = [q for i in range(m - 1) for k in range(lados) for q in ((i * lados + k, i * lados + (k + 1) % lados, (i + 1) * lados + (k + 1) % lados), (i * lados + k, (i + 1) * lados + (k + 1) % lados, (i + 1) * lados + k))]; U = np.repeat(np.linspace(0, 1, m), lados); A = np.concatenate(A)
    if punta: V = np.concatenate([V, [P[-1] + t[-1] * R[-1] * .6]]); T += [((m - 1) * lados + k, (m - 1) * lados + (k + 1) % lados, m * lados) for k in range(lados)]; U = np.r_[U, 1]; A = np.r_[A, 0]
    T = np.array(T, np.int32); return V, normales_malla(V, T), T, U, A
def espejar(V, N, T): return V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy()
def curva(pts, n):
    """n puntos parejos por una curva suave que pasa por todos."""
    from scipy.interpolate import CubicSpline
    P = np.asarray(pts, float)
    if len(P) == 2: return P[0] + (P[1] - P[0]) * np.linspace(0, 1, n)[:, None]
    t = np.concatenate([[0], np.cumsum(np.maximum(np.linalg.norm(np.diff(P, axis=0), axis=1), 1e-6) ** 0.7)]); q = CubicSpline(t, P)(np.linspace(0, t[-1], 400)); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
    return np.stack([np.interp(np.linspace(0, s[-1], n), s, q[:, k]) for k in range(3)], 1)
def mayor_pedazo(V, N, T, minimo=0.02):
    """Saca las migas sueltas (menos del 2 % de los puntos)."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = len(V); g = coo_matrix((np.ones(len(T) * 2), (np.concatenate([T[:, 0], T[:, 1]]), np.concatenate([T[:, 1], T[:, 2]]))), (n, n)); k, c = connected_components(g, False)
    if k == 1: return V, N, T
    q = np.bincount(c); ok = (q >= n * minimo)[c]; ix = np.cumsum(ok) - 1; return V[ok], N[ok], ix[T[ok[T[:, 0]]]].astype(np.int32)
def normales_malla(V, T):
    c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for i in range(3): np.add.at(N, T[:, i], c)
    return uni(N)

# ================================================================== la malla pareja (grupos del mismo peso, Valette y Chassery)
@njit(cache=True, fastmath=True)
def _grupos(V, E, w, ini, n, vueltas):
    c = ini.copy(); S = np.zeros((n, 3)); W = np.zeros(n); m = np.zeros(n, np.int64)
    for i in range(V.shape[0]):
        for k in range(3): S[c[i], k] += w[i] * V[i, k]
        W[c[i]] += w[i]; m[c[i]] += 1
    for v in range(vueltas):
        cambios = 0
        for q in range(E.shape[0]):
            a, b = E[q, 0], E[q, 1]; A, B = c[a], c[b]
            if A == B: continue
            wa, wb = w[a], w[b]; sa = S[A, 0] ** 2 + S[A, 1] ** 2 + S[A, 2] ** 2; sb = S[B, 0] ** 2 + S[B, 1] ** 2 + S[B, 2] ** 2; e0 = sa / W[A] + sb / W[B]; e1 = e2 = -1e18
            if m[A] > 1:
                p = q0 = 0.0
                for k in range(3): p += (S[A, k] - wa * V[a, k]) ** 2; q0 += (S[B, k] + wa * V[a, k]) ** 2
                e1 = p / (W[A] - wa) + q0 / (W[B] + wa)
            if m[B] > 1:
                p = q0 = 0.0
                for k in range(3): p += (S[A, k] + wb * V[b, k]) ** 2; q0 += (S[B, k] - wb * V[b, k]) ** 2
                e2 = p / (W[A] + wb) + q0 / (W[B] - wb)
            if e1 > e0 + 1e-15 and e1 >= e2: c[a] = B; de, a_, i, wi = A, B, a, wa
            elif e2 > e0 + 1e-15: c[b] = A; de, a_, i, wi = B, A, b, wb
            else: continue
            for k in range(3): S[de, k] -= wi * V[i, k]; S[a_, k] += wi * V[i, k]
            W[de] -= wi; W[a_] += wi; m[de] -= 1; m[a_] += 1; cambios += 1
        if cambios * 2000 < V.shape[0]: break
    return c
@njit(cache=True)
def _riega(E0, E1, ini, semillas):
    """Cada punto se va con la semilla que le llega primero (a pasos por las aristas)."""
    n = len(ini); c = ini; cola = np.empty(n, np.int64); a = b = 0
    for i in range(len(semillas)): c[semillas[i]] = i; cola[b] = semillas[i]; b += 1
    while a < b:
        i = cola[a]; a += 1
        for q in range(E0[i], E0[i + 1]):
            j = E1[q]
            if c[j] < 0: c[j] = c[i]; cola[b] = j; b += 1
    return c
def _vecinos(n, T):
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); D = np.concatenate([E, E[:, ::-1]]); D = D[np.argsort(D[:, 0], kind='stable')]; return E, np.searchsorted(D[:, 0], np.arange(n + 1)), D[:, 1]
def areas(V, T): a = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) / 2; o = np.zeros(len(V)); [np.add.at(o, T[:, i], a / 3) for i in range(3)]; return o, a
def agrupar(V, T, n, fino=None, semilla=3, vueltas=220):
    """Reparte los puntos de la malla en n grupos parejos (`fino`: cuántas veces más chico es el triángulo en cada punto)."""
    ar, _ = areas(V, T); w = ar * (np.ones(len(V)) if fino is None else np.asarray(fino, float) ** 2) + 1e-12; E, E0, E1 = _vecinos(len(V), T); dado = np.random.default_rng(semilla)
    # semillas: por sorteo parejo sobre el peso acumulado (los puntos del marching cubes van en orden: salen repartidas)
    o = np.lexsort((V[:, 0], np.round(V[:, 1] / 0.03), np.round(V[:, 2] / 0.03))); ac = np.cumsum(w[o]); s = np.unique(o[np.searchsorted(ac, (np.arange(n) + dado.random(n)) / n * ac[-1]).clip(0, len(V) - 1)]); n = len(s); c = _riega(E0, E1, np.full(len(V), -1), s)
    E = E[dado.permutation(len(E))]
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    for r in range(4):
        c = _grupos(V, E, w, c, n, vueltas if r == 0 else 40); q = E[c[E[:, 0]] == c[E[:, 1]]]; k, p = connected_components(coo_matrix((np.ones(len(q)), (q[:, 0], q[:, 1])), (len(V), len(V))), False)   # pedazos sueltos de un grupo: se van con el vecino
        tam = np.bincount(p, weights=w); gr_ = np.zeros(k, int); gr_[p] = c; mejor = np.full(n, -1); 
        for i in np.argsort(tam): mejor[gr_[i]] = i
        malo = mejor[c] != p
        if not malo.any(): break
        c[malo] = -1
        for _ in range(60):
            m = np.where(c < 0)[0]
            if not len(m): break
            for i in m:
                v = c[E1[E0[i]:E0[i + 1]]]; v = v[v >= 0]
                if len(v): c[i] = np.bincount(v).argmax()
    u, c = np.unique(c, return_inverse=True); return c, len(u), w
def dual(c, T):
    """Un triángulo donde se tocan tres grupos."""
    q = c[T]; q = q[(q[:, 0] != q[:, 1]) & (q[:, 1] != q[:, 2]) & (q[:, 0] != q[:, 2])]; k = np.sort(q, 1); _, i = np.unique(k, axis=0, return_index=True); return q[np.sort(i)].astype(np.int32)
def pareja(V, N, T, n, fino=None, datos=None, semilla=3):
    """La malla de `n` puntos: cada uno se para donde mejor guarda la forma de su pedacito, y se lleva el promedio de lo que haya en `datos` (dict de n x k)."""
    t = time.time(); c, n, w = agrupar(V, T, n, fino, semilla); ar, at_ = areas(V, T); W = np.bincount(c, weights=ar, minlength=n); prom = lambda X: np.stack([np.bincount(c, weights=X[:, k] * ar, minlength=n) / W for k in range(X.shape[1])], 1)
    P = prom(V); nt = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); A = np.linalg.norm(nt, axis=1) / 2; nt = nt / (2 * A[:, None] + 1e-15); pt = V[T].mean(1); Q = np.zeros((n, 3, 3)); b = np.zeros((n, 3)); dt = (nt * pt).sum(1)
    for i in range(3): np.add.at(Q, c[T[:, i]], (A[:, None, None] * nt[:, :, None] * nt[:, None, :])); np.add.at(b, c[T[:, i]], (A * dt)[:, None] * nt)
    tr = np.trace(Q, axis1=1, axis2=2); lam = tr * 0.02 + 1e-12; X = np.linalg.solve(Q + lam[:, None, None] * np.eye(3), (b + lam[:, None] * P)[:, :, None])[:, :, 0]; lim = np.sqrt(W) * 0.55; d = X - P; l = np.linalg.norm(d, axis=1); X = P + d * np.minimum(1, lim / (l + 1e-12))[:, None]
    F = dual(c, T); Nn = uni(prom(N)); D = {k: prom(np.asarray(x, float).reshape(len(V), -1)) for k, x in (datos or {}).items()}
    usados = np.zeros(n, bool); usados[F.ravel()] = True; ix = np.cumsum(usados) - 1; F = ix[F].astype(np.int32); X, Nn = X[usados], Nn[usados]; D = {k: x[usados] for k, x in D.items()}
    k = np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]); mal = (k * Nn[F].sum(1)).sum(1) < 0
    if mal.mean() > 0.5: F = F[:, ::-1].copy()
    print(f'  pareja: {len(T)} a {len(F)} triángulos, {len(X)} puntos, {time.time() - t:.1f} s'); return X, Nn, F, D
def liviana(V, N, T, tris, fino=None):
    """Otra lista de triángulos con los MISMOS puntos: el más representativo de cada grupo."""
    if len(T) <= tris: return T
    c, n, w = agrupar(V, T, max(4, tris // 2), fino, 5, 120); W = np.bincount(c, weights=w, minlength=n); P = np.stack([np.bincount(c, weights=V[:, k] * w, minlength=n) / W for k in range(3)], 1); M = uni(np.stack([np.bincount(c, weights=N[:, k] * w, minlength=n) for k in range(3)], 1))
    d = V - P[c]; nd = (d * M[c]).sum(1); costo = np.linalg.norm(d - M[c] * nd[:, None], axis=1) - 0.6 * nd; o = np.argsort(costo)[::-1]; rep = np.zeros(n, int); rep[c[o]] = o; return rep[dual(c, T)].astype(np.int32)

def cascara(campo, f, caja, h=.005, adentro=None):
    """Una pieza puesta sobre el cuerpo: `campo(P)` es la distancia a la piel y `f(P, d)` la forma (negativa adentro). Se saca lo que mira hacia la piel (`adentro`: a menos de esa distancia), que nadie ve."""
    from skimage.measure import marching_cubes
    a, b = np.array(caja[0], float), np.array(caja[1], float); n = np.ceil((b - a) / h).astype(int) + 1; P = np.stack(np.meshgrid(*[a[k] + np.arange(n[k]) * h for k in range(3)], indexing='ij'), -1).reshape(-1, 3); d = campo(P); G = f(P, d).reshape(n).astype(np.float32); V, T, N, _ = marching_cubes(G, 0.0, gradient_direction='ascent'); V = V.astype(float) * h + a; T = T.astype(np.int32)
    e = h * .5; g = lambda X: f(X, campo(X))
    for _ in range(2): D = np.stack([(g(V + e * u) - g(V - e * u)) / (2 * e) for u in np.eye(3)], 1); m = (D ** 2).sum(1); V = V - D * np.clip(g(V) / np.maximum(m, .1), -h * .6, h * .6)[:, None]
    N = uni(np.stack([(g(V + e * u) - g(V - e * u)) / (2 * e) for u in np.eye(3)], 1)); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    if ((q * N[T[:, 0]]).sum(1) < 0).mean() > .5: T = T[:, ::-1].copy()
    if adentro is not None:
        B = np.stack([(campo(V + e * u) - campo(V - e * u)) / (2 * e) for u in np.eye(3)], 1); mal = ((uni(B) * N).sum(1) < -.55) & (campo(V) < adentro); T = T[~mal[T].all(1)]; u = np.zeros(len(V), bool); u[T.ravel()] = True; ix = np.cumsum(u) - 1; V, N, T = V[u], N[u], ix[T].astype(np.int32)
    return V, N, T
def rayos(campo, C, D, lejos=.24, n=97):
    """Desde cada punto C hacia D (n x 3), a qué distancia sale del cuerpo (la última vez que cruza la piel)."""
    C, D = np.asarray(C, float).reshape(-1, 3), uni(np.asarray(D, float).reshape(-1, 3)); s = np.linspace(.0, lejos, n); d = campo((C[:, None] + D[:, None] * s[None, :, None]).reshape(-1, 3)).reshape(len(C), n); a = d < 0; i = np.where(a.any(1), n - 1 - a[:, ::-1].argmax(1), 0); j = np.minimum(i + 1, n - 1); t = d[np.arange(len(C)), i] / (d[np.arange(len(C)), i] - d[np.arange(len(C)), j] - 1e-12); return np.where(a.any(1), s[i] + np.clip(t, 0, 1) * (s[1] - s[0]), 0.0)
def losa(P, col, falda=.007, cierra=False, hacia=None):
    """Una plancha por una grilla de puntos (filas x columnas): cara de afuera y el canto que baja hacia el cuerpo. col: por punto. Devuelve V, N, T, color."""
    P = np.asarray(P, float); f, m = P.shape[:2]; V = P.reshape(-1, 3); T = []; ix = lambda j, i: j * m + (i % m)
    for j in range(f - 1):
        for i in range(m if cierra else m - 1): T += [(ix(j, i), ix(j, i + 1), ix(j + 1, i + 1)), (ix(j, i), ix(j + 1, i + 1), ix(j + 1, i))]
    T = np.array(T, np.int32); N = normales_malla(V, T); h = N if hacia is None else np.asarray(hacia, float).reshape(-1, 3)
    if (N * h).sum() < 0 or (hacia is None and (N * (V - V.mean(0))).sum() < 0): T = T[:, ::-1].copy(); N = -N
    bor = [(0, i) for i in range(m + (1 if cierra else 0))], [(f - 1, i) for i in range(m + (1 if cierra else 0))]
    if not cierra: bor = bor + ([(j, 0) for j in range(f)], [(j, m - 1) for j in range(f)])
    q = {}; W = []; Nw = []; Cw = []; TT = [T]; co = np.asarray(col, float).reshape(-1, np.asarray(col).shape[-1])
    def abajo(k):
        if k not in q: q[k] = len(V) + len(W); W.append(V[k] - N[k] * falda); Nw.append(N[k]); Cw.append(co[k] * .55)
        return q[k]
    ex = []
    for B in bor:
        for a, b in zip(B[:-1], B[1:]):
            a, b = ix(*a), ix(*b); c, d = abajo(a), abajo(b); ex += [(a, b, d), (a, d, c)]
    V2 = np.concatenate([V, np.array(W)]); ex = np.array(ex, np.int32); ce = V2[ex].mean(1); g = np.cross(V2[ex[:, 1]] - V2[ex[:, 0]], V2[ex[:, 2]] - V2[ex[:, 0]]); cen = V.mean(0); mal = (g * (ce - cen)).sum(1) < 0; ex[mal] = ex[mal][:, ::-1]; return V2, np.concatenate([N, np.array(Nw)]), np.concatenate([T, ex]), np.concatenate([co, np.array(Cw)])
def anillo(centro, eje_, rx_, ry_, ancho, grueso, n=20, arriba=(0, 1, 0), forma=None):
    """Una correa alrededor de algo: n gajos, cuatro cantos. forma(angulo) -> (radio x, radio y) si no es una elipse."""
    F = eje(eje_, arriba); V = []; T = []
    for i in range(n):
        a = 2 * math.pi * i / n; r = forma(a) if forma else (rx_, ry_); u = F[0] * math.cos(a) * r[0] + F[1] * math.sin(a) * r[1]; o = uni(F[0] * math.cos(a) / r[0] + F[1] * math.sin(a) / r[1])
        for w, g in ((-.5, 0), (-.34, 1), (.34, 1), (.5, 0)): V.append(np.asarray(centro) + u + F[2] * w * ancho + o * g * grueso)
    for i in range(n):
        j = (i + 1) % n
        for k in range(3): a, b, c_, d = i * 4 + k, j * 4 + k, j * 4 + k + 1, i * 4 + k + 1; T += [(a, b, c_), (a, c_, d)]
    V = np.array(V); T = np.array(T, np.int32); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); 
    if ((V[T].mean(1) - centro) * q).sum() < 0: T = T[:, ::-1].copy()
    return V, normales_malla(V, T), T
# ================================================================== oclusión
def oclusion(L, h=0.012, largo=0.30, rayos=160):
    """Cuánto aire tiene cada punto (1 al aire). L: [(V, N, T)] de todo el cuerpo junto. Devuelve una lista."""
    sys.path.insert(0, REPO + '/juego/herramientas/forja3d'); import forja as fj
    class Q: pass
    ps = []
    for V, N, T in L: q = Q(); q.V, q.N, q.T = np.asarray(V, float), np.asarray(N, float), np.asarray(T); ps.append(q)
    fj.hornear_oclusion(ps, h=h, largo=largo, rayos=rayos, extra=0.1); return [q.ao for q in ps]

# ================================================================== huesos y pesos
class Esqueleto:
    """Huesos con el reposo derecho: el giro local de reposo es la identidad y `t` es de dónde cuelga cada uno de su padre."""
    def __init__(s): s.n, s.p, s.a, s.fin, s.forma = [], [], [], [], []
    def pon(s, nombre, padre, a, fin=None, forma=None): s.n.append(nombre); s.p.append(-1 if padre is None else s.n.index(padre)); s.a.append(v3(a)); s.fin.append(None if fin is None else v3(fin)); s.forma.append(forma or []); return s
    def __getitem__(s, n): return s.n.index(n)
    def __len__(s): return len(s.n)
    def pos(s, n): return s.a[s[n]]
    def cerrar(s):
        for i in range(len(s)):
            if s.fin[i] is None: h = [j for j in range(len(s)) if s.p[j] == i]; s.fin[i] = s.a[h[0]] if h else s.a[i] + np.array([0, 0, 0.02])
            if not s.forma[i]: s.forma[i] = [(s.a[i], s.fin[i], 0.004)]
        s.A = np.array(s.a); s.P = np.array(s.p); return s
@njit(cache=True)
def _dentro(S, ini, h):
    """Dijkstra por dentro de la carne desde los vóxeles `ini` (con 26 vecinos y una cola por baldes)."""
    nx, ny, nz = S.shape; D = np.full((nx, ny, nz), np.float32(1e6)); paso = h / 4; nb = int(4.0 / paso) + 8; cab = np.full(nb, -1, np.int64); tot = nx * ny * nz; cap = tot * 6 + len(ini); sig = np.empty(cap, np.int64); quien = np.empty(cap, np.int64); u = 0
    for q in range(len(ini)): D.ravel()[ini[q]] = 0; quien[u] = ini[q]; sig[u] = cab[0]; cab[0] = u; u += 1
    F = D.ravel(); G = S.ravel()
    for b in range(nb):
        while cab[b] >= 0:
            e = cab[b]; cab[b] = sig[e]; i = quien[e]; d = F[i]
            if int(d / paso) < b: continue
            x, r = i // (ny * nz), i % (ny * nz); y, z = r // nz, r % nz
            for a in range(-1, 2):
                X = x + a
                if X < 0 or X >= nx: continue
                for bb in range(-1, 2):
                    Y = y + bb
                    if Y < 0 or Y >= ny: continue
                    for c in range(-1, 2):
                        Z = z + c
                        if Z < 0 or Z >= nz or (a == 0 and bb == 0 and c == 0): continue
                        j = (X * ny + Y) * nz + Z
                        if not G[j]: continue
                        m = d + h * math.sqrt(a * a + bb * bb + c * c)
                        if m < F[j] - 1e-6 and u < cap: F[j] = m; k = min(nb - 1, int(m / paso)); quien[u] = j; sig[u] = cab[k]; cab[k] = u; u += 1
    return D
def pesos_por_dentro(E, campo, V, T, quienes=None, h=0.008, blando=0.55, base=0.004, vueltas=3, topes=None):
    """Cuatro huesos por punto. `campo(P)` da la distancia (negativa adentro). `blando`: qué tan ancha es la coyuntura respecto del grueso del miembro. `topes`: {hueso: ancho propio de su mezcla}."""
    from scipy.spatial import cKDTree
    from scipy.sparse import coo_matrix, diags
    t = time.time(); idx = [E[n] for n in (quienes or E.n)]; a, b = V.min(0) - 3 * h, V.max(0) + 3 * h; nn = np.ceil((b - a) / h).astype(int) + 1; X = np.stack(np.meshgrid(*[a[k] + np.arange(nn[k]) * h for k in range(3)], indexing='ij'), -1).reshape(-1, 3); S = (campo(X) < h * 0.35).reshape(nn); Pi = X[S.ravel()]; ii = np.where(S.ravel())[0]; K = cKDTree(Pi); dv, vq = K.query(V, k=4); D = np.empty((len(V), len(idx)))
    for j, e in enumerate(idx):
        sem = np.zeros(len(Pi), bool)
        for (p, q, r) in E.forma[e]:
            p, q = v3(p), v3(q); d = q - p; u = np.clip(((Pi - p) @ d) / max(d @ d, 1e-12), 0, 1); L = np.linalg.norm(Pi - p - u[:, None] * d, axis=1); m = L < max(r, h * 0.75)
            if not m.any(): m = L < L.min() + h * 0.6
            sem |= m
        G = _dentro(S, ii[sem], h).ravel()[ii]; D[:, j] = (G[vq] + dv * 0.5).min(1)
    m = D.min(1, keepdims=True); k = np.repeat(base + blando * m, len(idx), 1)
    for j, e in enumerate(idx):
        if topes and E.n[e] in topes: k[:, j] = topes[E.n[e]]
    W = np.exp(-((D - m) / k) ** 2); W /= W.sum(1, keepdims=True); e, _, _ = _vecinos(len(V), T); g = coo_matrix((np.ones(len(e) * 2), (np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]]))), (len(V), len(V))).tocsr(); g = diags(1 / np.maximum(np.asarray(g.sum(1)).ravel(), 1)) @ g
    for _ in range(vueltas): W = 0.5 * W + 0.5 * (g @ W)
    print(f'  pesos: {len(idx)} huesos, {S.sum()} vóxeles, {time.time() - t:.1f} s'); return cuatro(W, np.array(idx))
def cuatro(W, ids):
    o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w = np.where(w < 0.015, 0, w); w /= w.sum(1, keepdims=True); H = np.asarray(ids)[o]
    if H.shape[1] < 4: z = 4 - H.shape[1]; H, w = np.pad(H, ((0, 0), (0, z))), np.pad(w, ((0, 0), (0, z)))
    return np.where(w > 0, H, 0), w
def pegado(n, i): return np.tile([[i, 0, 0, 0]], (n, 1)), np.tile([[1.0, 0, 0, 0]], (n, 1))
def pesos_de(V, Vb, Hb, Wb, k=3):
    """Los pesos de la piel de abajo (para lo que va puesto encima: así no la cruza al moverse)."""
    from scipy.spatial import cKDTree
    d, i = cKDTree(Vb).query(V, k=k); w = 1 / (d + 1e-4) ** 2; w /= w.sum(1, keepdims=True); m = int(Hb.max()) + 1; W = np.zeros((len(V), m))
    for a in range(k):
        for b in range(4): np.add.at(W, (np.arange(len(V)), Hb[i[:, a], b]), w[:, a] * Wb[i[:, a], b])
    return cuatro(W, np.arange(m))

# ================================================================== giros
def q_de(R):
    """Matriz(es) a cuaternión (x, y, z, w)."""
    R = np.asarray(R, float); m = R.reshape(-1, 3, 3); o = np.empty((len(m), 4)); t = np.trace(m, axis1=1, axis2=2)
    c = np.stack([t, m[:, 0, 0], m[:, 1, 1], m[:, 2, 2]], 1).argmax(1)
    for k in range(4):
        i = c == k
        if not i.any(): continue
        q = m[i]
        if k == 0: s = np.sqrt(np.maximum(t[i] + 1, 1e-12)) * 2; o[i] = np.stack([(q[:, 2, 1] - q[:, 1, 2]) / s, (q[:, 0, 2] - q[:, 2, 0]) / s, (q[:, 1, 0] - q[:, 0, 1]) / s, s / 4], 1)
        else:
            a = k - 1; b, d = (a + 1) % 3, (a + 2) % 3; s = np.sqrt(np.maximum(1 + q[:, a, a] - q[:, b, b] - q[:, d, d], 1e-12)) * 2; e = np.empty((i.sum(), 4)); e[:, a] = s / 4; e[:, b] = (q[:, b, a] + q[:, a, b]) / s; e[:, d] = (q[:, d, a] + q[:, a, d]) / s; e[:, 3] = (q[:, d, b] - q[:, b, d]) / s; o[i] = e
    return o.reshape(R.shape[:-2] + (4,))
def m_de(q):
    q = np.asarray(q, float); x, y, z, w = np.moveaxis(q, -1, 0); return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1), np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1), np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)
def armar(E, raiz, Q):
    """Del corrimiento de la raíz y los giros locales (matrices B x 3 x 3) a la posición y el giro de cada hueso en el mundo."""
    n = len(E); R = np.empty((n, 3, 3)); O = np.empty((n, 3))
    for i in range(n):
        p = E.p[i]
        if p < 0: R[i] = Q[i]; O[i] = E.a[i] + raiz
        else: R[i] = R[p] @ Q[i]; O[i] = O[p] + R[p] @ (E.a[i] - E.a[p])
    return O, R
def deformar(E, V, N, H, W, O, R):
    """La malla con el esqueleto puesto (lo mismo que hace la tarjeta)."""
    M = np.einsum('nk,nkij->nij', W, R[H]); t = np.einsum('nk,nki->ni', W, (O - np.einsum('nij,nj->ni', R, E.A))[H]); return np.einsum('nij,nj->ni', M, V) + t, uni(np.einsum('nij,nj->ni', M, N))

# ================================================================== el archivo
PARTES = {'0': 'torso', '1': 'cabeza', '2': 'brazo_l', '3': 'antebrazo_l', '4': 'brazo_r', '5': 'antebrazo_r', '6': 'muslo_l', '7': 'pierna_l', '8': 'muslo_r', '9': 'pierna_r', '10': 'ropa', '11': 'arma'}   # (en una bestia el brazo es la pata de adelante y el muslo la de atrás)
class Trozo:
    """Una parte ya liviana. col: sRGB 0 a 1. mat: aspereza, metal, deja pasar la luz, emite. parte, grupo, tela: por punto o un número."""
    def __init__(s, V, N, T, col, mat, H, W, parte=0, grupo=0, tela=0, ao=None, T2=None, nombre=''):
        n = len(V); f = lambda x, k=None: np.broadcast_to(np.asarray(x, float), (n,) if k is None else (n, k)).copy(); s.V, s.N, s.T, s.col, s.mat, s.H, s.W = np.asarray(V, float), uni(N), np.asarray(T, np.int32), f(col, 3), f(mat, 4), np.asarray(H, int), np.asarray(W, float); s.parte, s.grupo, s.tela = f(parte), f(grupo), f(tela); s.ao = np.ones(n) if ao is None else np.asarray(ao, float); s.T2 = s.T if T2 is None else np.asarray(T2, np.int32); s.nombre = nombre
def juntar(L):
    o = np.cumsum([0] + [len(p.V) for p in L]); c = lambda k: np.concatenate([getattr(p, k) for p in L]); q = Trozo(c('V'), c('N'), np.concatenate([p.T + o[i] for i, p in enumerate(L)]), c('col'), c('mat'), c('H'), c('W'), c('parte'), c('grupo'), c('tela'), c('ao'), np.concatenate([p.T2 + o[i] for i, p in enumerate(L)])); return q
def _u8(x): return np.round(np.clip(x, 0, 1) * 255).astype(np.uint8)
def _ordenar(T, P):
    """Los triángulos agrupados por parte y variante, con sus rangos: el motor saca del dibujo lo que no se ve."""
    k = P.parte[T[:, 0]].astype(int) * 256 + P.grupo[T[:, 0]].astype(int); o = np.argsort(k, kind='stable'); T = T[o]; k = k[o]; c = np.r_[0, np.where(np.diff(k) != 0)[0] + 1, len(k)]; return T, [dict(off=int(a) * 3, n=int(b - a) * 3, parte=int(k[a]) // 256, grupo=int(k[a]) % 256) for a, b in zip(c[:-1], c[1:])]
def nombre_en_juego(n):
    """El motor suma el corrimiento del clip al hueso sin padre Y a `lomo_1`, y al morir no suelta `raiz`: con esos nombres el lomo se estiraba y la cadera quedaba clavada. La cadera de una bestia sale como `pelvis` y el lomo empieza en `lomo_2`."""
    return 'pelvis' if n == 'raiz' else f'lomo_{int(n[5:]) + 1}' if n.startswith('lomo_') else n
def escribir_c3d(ruta, ident, alto, P, E, clips, partes=PARTES, extra=None):
    """P: un Trozo con todo junto. clips: [dict(n, dur, fps, bucle, ev, zancada (celdas), raiz (f x 3), q (f x huesos x 4))]. extra: lo de la ficha que el motor lee del encabezado (variantes, cadenas, luces)."""
    n = len(P.V); assert n < 65536 and len(E) <= 80; B = bytearray(); cab = dict(v=1, id=ident, alto=round(float(alto), 4), vertices=n)
    def pon(a):
        while len(B) % 4: B.append(0)
        o = len(B); B.extend(np.ascontiguousarray(a).tobytes()); return o
    a, b = P.V.min(0), P.V.max(0); ori = (a + b) / 2; esc = np.maximum((b - a) / 2, 1e-5) / 32767; p = np.zeros((n, 4), '<i2'); p[:, :3] = np.round((P.V - ori) / esc); nn = np.zeros((n, 4), np.int8); nn[:, :3] = np.round(P.N * 127)
    W = np.round(P.W / P.W.sum(1, keepdims=True) * 255).astype(int); W[np.arange(n), W.argmax(1)] += 255 - W.sum(1); assert (W.sum(1) == 255).all() and W.min() >= 0 and P.H.max() < len(E)
    col = np.concatenate([_u8(P.col), _u8(P.ao)[:, None]], 1); par = np.stack([P.parte, P.grupo, np.clip(P.tela, 0, 1) * 255, P.parte * 0], 1).round().astype(np.uint8)
    cab['atr'] = dict(position=dict(off=pon(p), tipo='i16', esc=[float(x) for x in esc], ori=[float(x) for x in ori]), normal=dict(off=pon(nn), tipo='i8'), color=dict(off=pon(col), tipo='u8'), mat=dict(off=pon(_u8(P.mat)), tipo='u8'), skinIndex=dict(off=pon(P.H.astype(np.uint8)), tipo='u8'), skinWeight=dict(off=pon(W.astype(np.uint8)), tipo='u8'), parte=dict(off=pon(par), tipo='u8')); cab['lods'] = []
    for T in (P.T, P.T2): T, R = _ordenar(T, P); cab['lods'].append(dict(off=pon(T.astype('<u2')), n=int(T.size), t='u16', rangos=R))
    cab['huesos'] = [dict(n=nombre_en_juego(E.n[i]), p=E.p[i], t=[round(float(x), 6) for x in (E.a[i] - (E.a[E.p[i]] if E.p[i] >= 0 else 0))], q=[0, 0, 0, 1]) for i in range(len(E))]
    inv = np.tile(np.eye(4, dtype='<f4'), (len(E), 1, 1)); inv[:, 3, :3] = -E.A; cab['inv'] = pon(inv); cab['clips'] = []   # (en columnas, como three.js: la traslación va en los lugares 12, 13 y 14)
    for c in clips:
        f, q = len(c['raiz']), np.asarray(c['q'], float); assert q.shape == (f, len(E), 4), (c['n'], q.shape); q = q / np.linalg.norm(q, axis=-1, keepdims=True); q = q.copy(); ra = np.array(c['raiz'], float)
        for i in range(1, f): s = np.sign((q[i] * q[i - 1]).sum(-1)); q[i] *= np.where(s == 0, 1, s)[:, None]   # (el camino corto entre cuadros)
        if c.get('bucle'): q[-1], ra[-1] = q[0] * np.where((q[0] * q[-1]).sum(-1) < 0, -1, 1)[:, None], ra[0]
        paso = 12 + 8 * len(E); D = np.zeros((f, paso), np.uint8); D[:, :12] = np.ascontiguousarray(ra, '<f4').view(np.uint8).reshape(f, 12); D[:, 12:] = np.ascontiguousarray(np.round(q * 32767).astype('<i2').reshape(f, -1)).view(np.uint8).reshape(f, -1)
        k = dict(n=c['n'], dur=round(float(c['dur']), 5), fps=c['fps'], cuadros=f, bucle=bool(c.get('bucle')), ev={a: round(float(b), 4) for a, b in (c.get('ev') or {}).items()}, off=pon(D))
        if c.get('zancada'): k['zancada'] = round(float(c['zancada']), 4)
        cab['clips'].append(k)
    cab['partes'] = partes; cab.update(extra or {}); J = json.dumps(cab, separators=(',', ':'), ensure_ascii=False).encode(); J += b' ' * (-len(J) % 4); os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta + '.tmp', 'wb') as fo: fo.write(b'C3D1' + struct.pack('<I', len(J)) + J + bytes(B))
    os.replace(ruta + '.tmp', ruta); print(f'{ruta}: {n} puntos, {len(P.T)} triángulos ({len(P.T2)} la liviana), {len(E)} huesos, {len(clips)} clips, {(8 + len(J) + len(B)) / 1024:.0f} KB')
def colapsa(V, N, T, tris, borde=6.0, peso=None):
    """La liviana de lo flaco y de lo abierto (telas, palos, sogas, hojas): junta de a un punto con su vecino, primero donde menos se nota, sin abrir ni romper el filo. Con los MISMOS puntos. `peso`: cuánto importa cada punto (una cara chica pesa más que un manto)."""
    import heapq
    T = np.asarray(T); n = len(V)
    if len(T) <= tris: return T.astype(np.int32)
    F = [list(map(int, t)) for t in T]; vivo = [True] * len(F); de = [set() for _ in range(n)]; Q = np.zeros((n, 4, 4)); ed = {}
    for f, t in enumerate(F):
        for i in t: de[i].add(f)
        a = np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]]); A = np.linalg.norm(a) / 2; u = a / (2 * A + 1e-15); q = np.append(u, -u @ V[t[0]]); q = np.outer(q, q) * A * (1 if peso is None else peso[t].mean()); Q[t] += q
        for i, j in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): ed.setdefault((min(i, j), max(i, j)), []).append((f, u))
    bo = np.zeros(n, bool)
    for (i, j), L in ed.items():
        if len(L) == 1: e = V[j] - V[i]; l2 = e @ e; u = uni(np.cross(e, L[0][1])); q = np.append(u, -u @ V[i]); q = np.outer(q, q) * l2 * borde; Q[i] += q; Q[j] += q; bo[i] = bo[j] = True
    VH = np.c_[V, np.ones(n)]; ver = np.zeros(n, int); vec = lambda i: {k for f in de[i] for k in F[f]} - {i}; H = []
    def cuesta(u, v): d = V[u] - V[v]; return float(VH[v] @ (Q[u] + Q[v]) @ VH[v]) + 1e-7 * float(d @ d)
    def mete(u):
        for v in vec(u): heapq.heappush(H, (cuesta(u, v), u, v, ver[u], ver[v])); heapq.heappush(H, (cuesta(v, u), v, u, ver[v], ver[u]))
    for (i, j) in ed: heapq.heappush(H, (cuesta(i, j), i, j, 0, 0)); heapq.heappush(H, (cuesta(j, i), j, i, 0, 0))
    m = len(F)
    while m > tris and H:
        c, u, v, a, b = heapq.heappop(H)
        if ver[u] != a or ver[v] != b or not de[u] or not de[v]: continue
        com = de[u] & de[v]
        if not com or (bo[u] and len(com) != 1) or (bo[u] and not bo[v]) or len(vec(u) & vec(v)) != len(com): continue
        mal = False
        for f in de[u] - com:
            t = F[f]; q = [v if k == u else k for k in t]; n0 = np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]]); n1 = np.cross(V[q[1]] - V[q[0]], V[q[2]] - V[q[0]]); l0, l1 = np.linalg.norm(n0), np.linalg.norm(n1)
            if l1 < 1e-9 or (n0 @ n1) < .25 * l0 * l1: mal = True; break
        if mal: continue
        for f in com:
            vivo[f] = False; m -= 1
            for k in F[f]: de[k].discard(f)
        for f in list(de[u]): F[f] = [v if k == u else k for k in F[f]]; de[v].add(f)
        de[u] = set(); Q[v] += Q[u]; ver[u] += 1; ver[v] += 1; mete(v)
    return np.array([t for t, k in zip(F, vivo) if k], np.int32).reshape(-1, 3)
def liviana_soldada(p, tris):
    """La liviana de un cuerpo que ya se partió para los cortes: se suelda, se aliviana entero y cada triángulo vuelve a su parte (así no se abren las costuras)."""
    _, pri, inv = np.unique(np.round(p.V * 1e6).astype(np.int64), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); N = np.zeros((len(pri), 3)); np.add.at(N, inv, p.N); T = liviana(p.V[pri], uni(N), inv[p.T].astype(np.int32), tris, None if getattr(p, 'fino2', None) is None else p.fino2[pri]); par = p.parte.astype(int); de = {(int(w), int(q)): i for i, (w, q) in enumerate(zip(inv, par))}; ex = []; o = np.empty_like(T); q = par[pri][T]; g = np.sort(q, 1)[:, 1]
    for t in range(len(T)):
        for k in range(3):
            a = (int(T[t, k]), int(g[t]))
            if a not in de: de[a] = len(p.V) + len(ex); ex.append((int(pri[a[0]]), a[1]))
            o[t, k] = de[a]
    if ex:
        i = np.array([a for a, _ in ex])
        for n in ('V', 'N', 'col', 'mat', 'H', 'W', 'grupo', 'tela', 'ao'): setattr(p, n, np.concatenate([getattr(p, n), getattr(p, n)[i]]))
        p.parte = np.concatenate([p.parte, np.array([float(b) for _, b in ex])])
    p.T2 = o; return p
def liviana_de(L, total, pesa=None):
    """La lista liviana de cada trozo: reparte `total` triángulos según lo que mide y lo que importa cada uno, y con los mismos puntos."""
    a = np.array([areas(p.V, p.T)[0].sum() * (pesa or {}).get(p.nombre, 1.0) for p in L]); m = np.maximum(8, a / a.sum() * total)
    for p, k in zip(L, m):
        if len(np.unique(p.parte)) > 1: liviana_soldada(p, int(k))
        elif p.nombre == 'ojo' and np.max(np.asarray(p.mat)[..., 3]) > .05: p.T2 = p.T.copy()      # (un ojo encendido no se aliviana: en el teléfono es lo primero que se ve)
        else: p.T2 = liviana(p.V, p.N, p.T, int(k), getattr(p, 'fino2', None))
    return L
def escribir_ficha(ident, d):
    os.makedirs(FICHAS, exist_ok=True); r = f'{FICHAS}/{ident}.json'; t = json.dumps(d, ensure_ascii=False, indent=1); import re
    t = re.sub(r'\[\s+([^\[\]{}]*?)\s+\]', lambda m: '[' + re.sub(r'\s*\n\s*', ' ', m.group(1)) + ']', t); open(r, 'w').write(t + '\n'); print(r)

# ================================================================== el visor (sin tarjeta)
@njit(cache=True, fastmath=True)
def _raster(S, T, W, H, Z, I, B):
    for t in range(T.shape[0]):
        a, b, c = T[t, 0], T[t, 1], T[t, 2]; ax, ay, bx, by, cx, cy = S[a, 0], S[a, 1], S[b, 0], S[b, 1], S[c, 0], S[c, 1]; ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(ar) < 1e-12: continue
        x0, x1 = max(0, int(math.floor(min(ax, bx, cx) - 0.5))), min(W - 1, int(math.ceil(max(ax, bx, cx)))); y0, y1 = max(0, int(math.floor(min(ay, by, cy) - 0.5))), min(H - 1, int(math.ceil(max(ay, by, cy))))
        for y in range(y0, y1 + 1):
            py = y + 0.5
            for x in range(x0, x1 + 1):
                px = x + 0.5; u = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / ar; v = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / ar; w = 1 - u - v
                if u < -1e-9 or v < -1e-9 or w < -1e-9: continue
                z = u * S[a, 2] + v * S[b, 2] + w * S[c, 2]
                if z < Z[y, x]: Z[y, x] = z; I[y, x] = t; B[y, x, 0] = u; B[y, x, 1] = v
@njit(cache=True, fastmath=True)
def _tono(x): x = max(0.0, x); return min(1.0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14))
@njit(cache=True, fastmath=True, parallel=True)
def _pinta(I, B, Z, T, V, N, C, M, AO, ojo, orig, ex, ey, ppm, W, H, DL, DC, PL, PC, cielo, suelo, sombras, SB, piso, yp, expo, fondo, borde):
    """Luz física simple: direccionales con sombra, puntos, cielo y piso. Devuelve lineal."""
    o = np.empty((H, W, 3))
    for y in prange(H):
        for x in range(W):
            t = I[y, x]; em = 0.0; r = g = b = 0.0
            if t < 0:
                if not piso: o[y, x, 0], o[y, x, 1], o[y, x, 2] = fondo; continue
                sx, sy = (x + 0.5 - W / 2) / ppm, -(y + 0.5 - H / 2) / ppm; px, py, pz = orig[0] + ex[0] * sx + ey[0] * sy, orig[1] + ex[1] * sx + ey[1] * sy, orig[2] + ex[2] * sx + ey[2] * sy
                if ojo[1] < 0.02: o[y, x, 0], o[y, x, 1], o[y, x, 2] = fondo; continue
                k = (py - yp) / ojo[1]; px, py, pz = px - ojo[0] * k, yp, pz - ojo[2] * k; nx, ny, nz = 0.0, 1.0, 0.0
                q = 0.5 + 0.5 * _ru1(px * 9, 3.1, pz * 9, 5) * 0.8 + 0.25 * _ru1(px * 31, 1.7, pz * 31, 9); cr, cg, cb = 0.040 + 0.030 * q, 0.034 + 0.024 * q, 0.027 + 0.018 * q; ro, me, tr, ao = 0.9, 0.0, 0.0, 1.0
            else:
                u, v = B[y, x, 0], B[y, x, 1]; w = 1 - u - v; a_, b_, c_ = T[t, 0], T[t, 1], T[t, 2]
                px = u * V[a_, 0] + v * V[b_, 0] + w * V[c_, 0]; py = u * V[a_, 1] + v * V[b_, 1] + w * V[c_, 1]; pz = u * V[a_, 2] + v * V[b_, 2] + w * V[c_, 2]
                nx = u * N[a_, 0] + v * N[b_, 0] + w * N[c_, 0]; ny = u * N[a_, 1] + v * N[b_, 1] + w * N[c_, 1]; nz = u * N[a_, 2] + v * N[b_, 2] + w * N[c_, 2]; l = math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9; nx, ny, nz = nx / l, ny / l, nz / l
                if nx * ojo[0] + ny * ojo[1] + nz * ojo[2] < -0.15: nx, ny, nz = -nx, -ny, -nz
                cr = u * C[a_, 0] + v * C[b_, 0] + w * C[c_, 0]; cg = u * C[a_, 1] + v * C[b_, 1] + w * C[c_, 1]; cb = u * C[a_, 2] + v * C[b_, 2] + w * C[c_, 2]
                ro = u * M[a_, 0] + v * M[b_, 0] + w * M[c_, 0]; me = u * M[a_, 1] + v * M[b_, 1] + w * M[c_, 1]; tr = u * M[a_, 2] + v * M[b_, 2] + w * M[c_, 2]; em = u * M[a_, 3] + v * M[b_, 3] + w * M[c_, 3]; ao = u * AO[a_] + v * AO[b_] + w * AO[c_]
            nv = max(0.05, nx * ojo[0] + ny * ojo[1] + nz * ojo[2]); f0r, f0g, f0b = 0.04 + (cr - 0.04) * me, 0.04 + (cg - 0.04) * me, 0.04 + (cb - 0.04) * me; dr, dg, db = cr * (1 - me), cg * (1 - me), cb * (1 - me); al = max(0.03, ro * ro)
            for i in range(DL.shape[0] + PL.shape[0]):
                if i < DL.shape[0]:
                    lx, ly, lz = DL[i, 0], DL[i, 1], DL[i, 2]; f = 1.0; lr, lg, lb = DC[i, 0], DC[i, 1], DC[i, 2]
                    if i < sombras.shape[0]:
                        mm = SB[i]; X = (px * mm[0, 0] + py * mm[0, 1] + pz * mm[0, 2]) * mm[3, 0] + mm[3, 1]; Y = (px * mm[1, 0] + py * mm[1, 1] + pz * mm[1, 2]) * mm[3, 0] + mm[3, 2]; D = px * mm[2, 0] + py * mm[2, 1] + pz * mm[2, 2]; s = 0.0; ndl = nx * lx + ny * ly + nz * lz; bias = 0.0015 + (1.2 + 3.0 * (1 - max(0.0, ndl))) / mm[3, 0]
                        for dy in range(-1, 2):
                            for dx in range(-1, 2):
                                qx, qy = int(X) + dx, int(Y) + dy
                                if 0 <= qx < sombras.shape[2] and 0 <= qy < sombras.shape[1] and sombras[i, qy, qx] < D - bias: s += 1.0
                        f = 1 - s / 9
                else:
                    j = i - DL.shape[0]; lx, ly, lz = PL[j, 0] - px, PL[j, 1] - py, PL[j, 2] - pz; dd = math.sqrt(lx * lx + ly * ly + lz * lz) + 1e-6; lx, ly, lz = lx / dd, ly / dd, lz / dd; f = 1 / (0.15 + dd * dd) * max(0.0, 1 - (dd / PL[j, 3]) ** 4); lr, lg, lb = PC[j, 0], PC[j, 1], PC[j, 2]
                ndl = nx * lx + ny * ly + nz * lz
                if tr > 0.01: ww = 0.45 * tr; dif = max(0.0, (ndl + ww) / (1 + ww) ** 2); atras = max(0.0, -ndl) * tr * 0.35
                else: dif = max(0.0, ndl); atras = 0.0
                if f <= 0.0: continue
                r += dr * lr * f * (dif + atras) ; g += dg * lg * f * (dif + atras); b += db * lb * f * (dif + atras)
                if ndl > 0:
                    hx, hy, hz = lx + ojo[0], ly + ojo[1], lz + ojo[2]; l = math.sqrt(hx * hx + hy * hy + hz * hz) + 1e-9; nh = max(0.0, (nx * hx + ny * hy + nz * hz) / l); vh = max(0.0, (ojo[0] * hx + ojo[1] * hy + ojo[2] * hz) / l); a2 = al * al; de = nh * nh * (a2 - 1) + 1; D_ = a2 / (3.14159 * de * de); kk = (ro + 1) ** 2 / 8; G_ = 1 / ((nv * (1 - kk) + kk) * (ndl * (1 - kk) + kk) * 4); fr = (1 - vh) ** 5; q = min(6.0, D_ * G_) * ndl * f * 3.14159 * ao
                    r += lr * q * (f0r + (1 - f0r) * fr); g += lg * q * (f0g + (1 - f0g) * fr); b += lb * q * (f0b + (1 - f0b) * fr)
            h_ = 0.5 + 0.5 * ny; ar, ag, ab = suelo[0] + (cielo[0] - suelo[0]) * h_, suelo[1] + (cielo[1] - suelo[1]) * h_, suelo[2] + (cielo[2] - suelo[2]) * h_
            r += ar * ao * (dr + f0r * (1 - ro) * 0.8); g += ag * ao * (dg + f0g * (1 - ro) * 0.8); b += ab * ao * (db + f0b * (1 - ro) * 0.8)
            if t >= 0 and borde > 0: q = (1 - nv) ** 3 * borde * (0.4 + 0.6 * max(0.0, ny)) * ao; r += cielo[0] * q; g += cielo[1] * q; b += cielo[2] * q
            r += cr * em * 6; g += cg * em * 6; b += cb * em * 6; o[y, x, 0], o[y, x, 1], o[y, x, 2] = r * expo, g * expo, b * expo
    return o
def lineal(c): c = np.asarray(c, float); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def hexa(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
LUCES = {   # direccionales (hacia la luz, en ejes de la pantalla: derecha, arriba, hacia el ojo), color, y las dos primeras con sombra. Puntos: (lugar respecto del cuerpo en ejes de la pantalla)
    'taller': dict(dir=[((-.55, .75, .55), (2.3, 2.2, 2.05)), ((.9, .35, -.35), (.55, .65, .85))], pun=[], cielo=(.34, .37, .42), suelo=(.15, .13, .11), expo=1.0, borde=.5, fondo=(.030, .031, .036)),
    'noche': dict(dir=[((-.62, .72, .22), (1.05, 1.35, 1.95)), ((.85, .30, -.65), (.40, .55, .95))], pun=[((.75, .55, .85), (2.6, 1.45, .62), 4.0)], cielo=(.085, .125, .185), suelo=(.030, .032, .030), expo=1.05, borde=1.6, fondo=(.010, .014, .018)),
}
def camara(az, el):
    """az: por qué lado se mira (0 de frente, 90 por su izquierda), el: grados sobre el piso. Devuelve derecha, arriba y hacia el ojo."""
    a, e = gr(az), gr(el); o = np.array([math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)]); d = np.array([math.cos(a), 0, -math.sin(a)]); return d, np.cross(o, d), o
def foto(q, az=35, el=30, ppm=PPM, tam=(96, 80), centro=(0, .38, .1), ss=1, luz='noche', piso=True, yp=0.0, crudo=False, V=None, N=None, grupos=None, sin=()):
    """q: un Trozo (o algo con V N T col mat ao grupo). Devuelve la imagen (H x W x 3, uint8). ppm: puntos por metro."""
    V, N = q.V if V is None else V, q.N if N is None else N; T = q.T
    if grupos is not None: ok = np.isin(q.grupo.astype(int), [0] + list(grupos)); T = T[ok[T[:, 0]]]
    par = q.parte.astype(int); T = T[par[T[:, 0]] < 100]; L = LUCES[luz] if isinstance(luz, str) else luz; W, H = int(tam[0] * ss), int(tam[1] * ss); p = ppm * ss; d, u, o = camara(az, el); ce = np.asarray(centro, float); Vc = V - ce; S = np.stack([Vc @ d * p + W / 2, -(Vc @ u) * p + H / 2, -(Vc @ o)], 1)
    Z = np.full((H, W), 1e9); I = np.full((H, W), -1, np.int64); B = np.zeros((H, W, 2)); _raster(S, T.astype(np.int64), W, H, Z, I, B); aM = np.stack([d, u, o]); DL = np.array([uni(np.array(a) @ aM) for a, _ in L['dir']]); DC = np.array([c for _, c in L['dir']], float); ns = min(2, len(DL)); R = int(np.clip(1.6 * max(W, H), 420, 2600)); som = np.full((ns, R, R), 1e9); SB = np.zeros((ns, 4, 3))
    rad = np.linalg.norm(Vc, axis=1).max() * 1.05
    for i in range(ns):
        z = -DL[i]; x_ = uni(np.cross([0, 1, 0.01], z)); y_ = np.cross(z, x_); k = R / (2 * rad); SB[i, 0], SB[i, 1], SB[i, 2] = x_, y_, z; SB[i, 3] = (k, R / 2 - (ce @ x_) * k, R / 2 - (ce @ y_) * k); Q = np.stack([(V @ x_) * k + SB[i, 3, 1], (V @ y_) * k + SB[i, 3, 2], V @ z], 1); _raster(Q, T.astype(np.int64), R, R, som[i], np.full((R, R), -1, np.int64), np.zeros((R, R, 2)))
    PL = np.array([[*(ce + np.array(a) @ aM), r] for a, _, r in L['pun']], float).reshape(-1, 4); PC = np.array([c for _, c, _ in L['pun']], float).reshape(-1, 3); im = _pinta(I, B, Z, T.astype(np.int64), V, N, lineal(q.col), q.mat, q.ao, o, ce + o * 0, d, u, p, W, H, DL, DC, PL, PC, np.array(L['cielo']), np.array(L['suelo']), som, SB, piso, yp, L['expo'], np.array(L['fondo'], float), L['borde'])
    if ss > 1: im = im.reshape(H // ss, ss, W // ss, ss, 3).mean((1, 3))
    if crudo: return im
    im = np.clip((im * (2.51 * im + 0.03)) / (im * (2.43 * im + 0.59) + 0.14), 0, 1); return (srgb(im) * 255 + 0.5).astype(np.uint8)
def guardar(im, ruta, k=1):
    from PIL import Image
    q = Image.fromarray(im); 
    if k != 1: q = q.resize((q.width * k, q.height * k), 0)
    q.save(ruta); return ruta
def pegar(L, col, hueco=4, fondo=(16, 16, 20)):
    """Una hoja con las imágenes en filas de `col`."""
    h, w = max(i.shape[0] for i in L), max(i.shape[1] for i in L); f = -(-len(L) // col); O = np.empty((f * (h + hueco) + hueco, col * (w + hueco) + hueco, 3), np.uint8); O[:] = fondo
    for k, i in enumerate(L): y, x = hueco + (k // col) * (h + hueco), hueco + (k % col) * (w + hueco); O[y:y + i.shape[0], x:x + i.shape[1]] = i
    return O

RUMBOS = (0, 45, 90, 135, 180, 225, 270, 315)
def hoja_rumbos(P, ruta=None, luz='noche', k=5, tam=(76, 64), centro=(0, .36, .08), grupos=None, poses=None, fondo=(16, 16, 20)):
    """Los 8 lados a tamaño de juego (un punto por punto, sin suavizar), agrandados k veces. poses: [(V, N)] para una fila por pose."""
    L = []
    for q in (poses or [(None, None)]): L += [foto(P, az, 30, PPM, tam, centro, 1, luz, grupos=grupos, V=q[0], N=q[1]) for az in RUMBOS]
    im = pegar(L, 8, 1, fondo); return guardar(im, ruta, k) if ruta else im
def tira(P, E, clip, cuadros, ruta=None, az=90, el=8, ppm=150, tam=(200, 150), centro=(0, .36, .08), luz='taller', ss=2, col=None, corre=0.0, grupos=None):
    """Una fila de cuadros de un clip con el esqueleto puesto. corre: metros que avanza el cuerpo por cuadro (para ver los pies quietos contra las rayas del piso)."""
    L = []
    for i in cuadros: O, R = armar(E, clip['raiz'][i], m_de(clip['q'][i])); V, N = deformar(E, P.V, P.N, P.H, P.W, O, R); L.append(foto(P, az, el, ppm, tam, centro, ss, luz, V=V, N=N, grupos=grupos))
    im = pegar(L, col or len(L), 1); return guardar(im, ruta) if ruta else im
# ================================================================== el pelo: mechones de verdad, en capas, que cortan el contorno
def siembra(V, N, mascara, sep, tope, semilla=1):
    """Lugares para plantar mechones: puntos de la malla densa a no menos de `sep` (número o por punto) uno de otro, más probables donde `mascara` es alta."""
    d = np.random.default_rng(semilla); k = np.where(mascara > .02)[0]
    if not len(k): return np.zeros(0, int)
    s = np.broadcast_to(np.asarray(sep, float), (len(V),)); o = k[np.argsort(d.random(len(k)) ** (1 / np.maximum(mascara[k], 1e-3)))[::-1]]; ok = []; Q = np.empty((tope, 3)); S = np.empty(tope); m = 0
    for i in o[:60000]:
        if m and (((Q[:m] - V[i]) ** 2).sum(1) < (np.minimum(S[:m], s[i])) ** 2).any(): continue
        Q[m] = V[i]; S[m] = s[i]; ok.append(i); m += 1
        if m >= tope: break
    return np.array(ok, int)
def mechones(P, N, D, largo, ancho, alza, cae=0.0, tuerce=0.0, filas=(0, .42, .78), lomo=.30, hunde=.006, semilla=2):
    """Mechones: una hoja con quilla por cada punto. P y N: de dónde nace y la normal de la piel; D: hacia dónde va peinado; alza: cuánto se para (0 acostado, 1 derecho); cae: cuánto lo dobla su peso; tuerce: la punta para un lado.
    Devuelve V, N, T, t (0 la raíz, 1 la punta), cuál (el número de mechón), T1 (un solo triángulo por mechón, para la malla liviana)."""
    d = np.random.default_rng(semilla); n = len(P); f = lambda x: np.broadcast_to(np.asarray(x, float), (n,)).copy(); L, w, a, c, tu = f(largo), f(ancho), f(alza), f(cae), f(tuerce); D = uni(D - N * (D * N).sum(1, keepdims=True)); G = uni(D * (1 - a)[:, None] + N * a[:, None]); lado = uni(np.cross(G, N)); arr = uni(np.cross(lado, G)); tu = tu * d.uniform(-1, 1, n); ab = np.array([0, -1.0, 0]); V = []; NN = []; TT = []
    for t in filas:
        ce = P - N * hunde + G * (L * t)[:, None] + ab * (c * L * t * t)[:, None] + lado * (tu * L * t * t)[:, None]; q = w * .5 * (1 - t ** 1.7 * .92)
        for u in (-1, 0, 1): V.append(ce + lado * (u * q)[:, None] + arr * (lomo * q * 2 * (1 - abs(u)))[:, None]); NN.append(uni(N * .62 + arr * .45 + lado * (.42 * u))); TT.append(np.full(n, t))
    V.append(P - N * hunde + G * L[:, None] + ab * (c * L)[:, None] + lado * (tu * L)[:, None]); NN.append(uni(N * .55 + G * .3 + arr * .3)); TT.append(np.ones(n)); m = len(V); V, NN = np.stack(V, 1), np.stack(NN, 1); T = []; r = len(filas)
    for i in range(r - 1):
        for u in range(2): a_, b, e, g = i * 3 + u, i * 3 + u + 1, i * 3 + u + 4, i * 3 + u + 3; T += [(a_, b, e), (a_, e, g)]
    p = m - 1; k = (r - 1) * 3; T += [(k, k + 1, p), (k + 1, k + 2, p)]; T = np.array(T, np.int32); o = (np.arange(n) * m)[:, None, None]; Tt = (T[None] + o).reshape(-1, 3); T1 = (np.array([[(0, 2, p)]], np.int32) + o).reshape(-1, 3); V = V.reshape(-1, 3); q = np.cross(V[Tt[:, 1]] - V[Tt[:, 0]], V[Tt[:, 2]] - V[Tt[:, 0]]); NN = NN.reshape(-1, 3)
    if (q * NN[Tt[:, 0]]).sum() < 0: Tt = Tt[:, ::-1].copy(); T1 = T1[:, ::-1].copy()
    return V, NN, Tt, np.stack(TT, 1).ravel(), np.repeat(np.arange(n), m), T1

# ================================================================== los cortes
def separa_partes(p):
    """Que ningún triángulo quede entre dos partes: los puntos de la frontera van dos veces (el motor esconde partes enteras)."""
    q = p.parte[p.T].astype(int); mal = (q != q[:, :1]).any(1)
    if not mal.any(): return p
    gana = np.sort(q, 1)[:, 1]; nuevos = {}; ex = []; T = p.T.copy()      # (la que tiene dos de tres)
    def otro(i, k):
        if (i, k) not in nuevos: nuevos[(i, k)] = len(p.V) + len(ex); ex.append((i, k))
        return nuevos[(i, k)]
    for t in np.where(mal)[0]:
        for c in range(3):
            if q[t, c] != gana[t]: T[t, c] = otro(int(p.T[t, c]), int(gana[t]))
    i = np.array([a for a, _ in ex]); k = np.array([b for _, b in ex])
    for n in ('V', 'N', 'col', 'mat', 'H', 'W', 'grupo', 'tela', 'ao'): setattr(p, n, np.concatenate([getattr(p, n), getattr(p, n)[i]]))
    p.parte = np.concatenate([p.parte, k.astype(float)]); viejo = p.T2 is p.T; p.T = T
    if viejo: p.T2 = T
    return p
def orillas(p, parte):
    """Los bordes cerrados de una parte (listas de puntos en orden)."""
    T = p.T[p.parte[p.T[:, 0]].astype(int) == parte]; E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); S = set(map(tuple, E.tolist())); sig = {}
    for a, b in S:
        if (b, a) not in S: sig.setdefault(a, []).append(b)
    L = []
    while sig:
        a = next(iter(sig)); r = [a]; b = sig[a].pop()
        if not sig[a]: del sig[a]
        while b != a and b in sig:
            r.append(b); c = sig[b].pop()
            if not sig[b]: del sig[b]
            b = c
        if b == a and len(r) > 4: L.append(np.array(r))
    return L
PADRE = {1: 0, 2: 0, 3: 2, 4: 0, 5: 4, 6: 0, 7: 6, 8: 0, 9: 8}      # de qué parte cuelga cada una
def tapa(p, parte, hacia, col=dict(piel='#34120f', carne='#5a1612', hondo='#360b0a', hueso='#c4b48f'), hueso=.30, sale=.10, grupo=0, dado=5, gajos=11):
    """La carne que se ve cuando esa parte ya no está: piel rota, músculo mojado y el hueso con su tuétano. `hacia`: para qué lado estaba lo que falta."""
    from scipy.spatial import cKDTree
    C = {k: hexa(v) for k, v in col.items()}; h = uni(hacia); R = np.random.default_rng(dado); o = []; q = p.V[p.parte.astype(int) == PADRE[parte]]; K_ = cKDTree(q) if len(q) else None
    for r in orillas(p, parte):
        if K_ is None or (K_.query(p.V[r])[0] < 1e-6).mean() < .5: continue      # (la otra orilla, la del pedazo que sigue, no lleva tapa)
        A = p.V[r]; q = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[A, A[:1]], axis=0), axis=1))]; n = min(gajos, len(r)); u = np.linspace(0, q[-1], n + 1)[:-1]; i = np.searchsorted(q, u, side='right').clip(1, len(r)) - 1; A = np.stack([np.interp(u, q, np.r_[p.V[r][:, k], p.V[r][:1, k]]) for k in range(3)], 1); r = r[i]; ce = A.mean(0); rad = np.linalg.norm(A - ce, axis=1).mean()
        if rad < .008: continue
        d = A - ce; filas = [(1.02, 0, C['piel'], .5), (.80, sale, C['carne'], .24), (hueso * 1.3, sale * .6, C['hondo'], .25), (hueso, sale * 1.9, C['hueso'], .45)]; V = []; K = []; M = []
        for f, s, c, a in filas: j = R.uniform(-1, 1, n)[:, None]; V.append(ce + d * f * (1 + .07 * j * (0 < s)) + h * rad * (s + .12 * j * (0 < s < sale * 1.5))); K.append(np.clip(np.tile(c, (n, 1)) * (1 + .24 * j), 0, 1)); M.append(np.tile([a, 0, .1, 0], (n, 1)))
        V.append((ce + h * rad * sale * 1.3)[None]); K.append(C['hondo'][None]); M.append(np.array([[.3, 0, 0, 0]])); m = len(filas); V = np.concatenate(V); T = []
        for i in range(m - 1):
            for a in range(n): b = (a + 1) % n; T += [(i * n + a, i * n + b, i * n + n + b), (i * n + a, i * n + n + b, i * n + n + a)]
        for a in range(n): T.append(((m - 1) * n + a, (m - 1) * n + (a + 1) % n, m * n))
        T = np.array(T, np.int32); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        if (q @ h).sum() < 0: T = T[:, ::-1].copy()
        H, W = np.concatenate([np.tile(p.H[r], (m, 1)), p.H[r[:1]]]), np.concatenate([np.tile(p.W[r], (m, 1)), p.W[r[:1]]]); N = uni(normales_malla(V, T) * .7 + h * .5); q = Trozo(V, N, T, np.concatenate(K), np.concatenate(M), H, W, 100 + parte, grupo, nombre='tapa'); q.T2 = q.T[:0]; o.append(q)
    return o
def negro(P):
    """El mismo cuerpo, todo negro: para mirar la silueta."""
    q = Trozo(P.V, P.N, P.T, (0, 0, 0), (1, 0, 0, 0), P.H, P.W, P.parte, P.grupo); q.ao = P.ao * 0; return q
LUCES['silueta'] = dict(dir=[((0, 1, 0), (0, 0, 0)), ((0, 1, 0), (0, 0, 0))], pun=[], cielo=(0, 0, 0), suelo=(0, 0, 0), expo=1.0, borde=0, fondo=(.55, .57, .60))
def retrato(P, ruta, V=None, N=None, grupos=None, az=35, el=8, lejos=2.6, mira=(0, .42, .08), lente=70, tam=(1000, 1000), muestras=48, luces=None, fondo=(.006, .009, .014), expo=0.0, suelo=(.030, .026, .021), pule=1):
    """La imagen grande: el mismo cuerpo del juego en Cycles, con el color, la aspereza, el metal y lo que alumbra de cada punto. luces: [(lugar, color, vatios, tamaño)] con x a la derecha de la cámara, y arriba, z hacia ella."""
    import bpy; from mathutils import Vector
    V, N = P.V if V is None else V, P.N if N is None else N; T = P.T; ok = np.isin(P.grupo.astype(int), [0] + list(grupos or [])) & (P.parte < 100); T = T[ok[T[:, 0]]]; Z = lambda v: np.stack([np.asarray(v, float)[..., 0], -np.asarray(v, float)[..., 2], np.asarray(v, float)[..., 1]], -1)
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = muestras; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.render.resolution_x, sc.render.resolution_y = tam; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = expo; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*fondo, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    m = bpy.data.meshes.new('c'); m.vertices.add(len(V)); m.vertices.foreach_set('co', Z(V).astype(np.float32).ravel()); m.loops.add(len(T) * 3); m.loops.foreach_set('vertex_index', T.astype(np.int32).ravel()); m.polygons.add(len(T)); m.polygons.foreach_set('loop_start', np.arange(0, len(T) * 3, 3, dtype=np.int32)); m.update(calc_edges=True); m.normals_split_custom_set_from_vertices(Z(N).astype(np.float32))
    for n, q in (('col', np.concatenate([lineal(P.col), np.ones((len(V), 1))], 1)), ('mat', np.asarray(P.mat, float))): a = m.color_attributes.new(n, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', q.astype(np.float32).ravel())
    mt = bpy.data.materials.new('k'); mt.use_nodes = True; nt = mt.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'col'; vm = nt.nodes.new('ShaderNodeVertexColor'); vm.layer_name = 'mat'; se = nt.nodes.new('ShaderNodeSeparateColor'); L(vm.outputs[0], se.inputs[0]); L(vc.outputs[0], b.inputs['Base Color']); L(se.outputs[0], b.inputs['Roughness']); L(se.outputs[1], b.inputs['Metallic']); L(vc.outputs[0], b.inputs['Emission Color']); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 6; L(vm.outputs[1], mu.inputs[0]); L(mu.outputs[0], b.inputs['Emission Strength'])
    if 'Subsurface Weight' in b.inputs: L(se.outputs[2], b.inputs['Subsurface Weight']); b.inputs['Subsurface Radius'].default_value = (.012, .005, .003)
    m.materials.append(mt); o = bpy.data.objects.new('c', m); sc.collection.objects.link(o)
    if suelo is not None:
        n = 160; X = np.linspace(-3, 3, n); G = np.stack(np.meshgrid(X, X, indexing='ij'), -1).reshape(-1, 2); Q = np.stack([G[:, 0], 0 * G[:, 0], G[:, 1]], 1); h = .010 * ru(Q, 5, 4, 71) + .006 * ru(Q, 22, 3, 72); g = bpy.data.meshes.new('s'); k = np.arange(n * n).reshape(n, n); F = np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4); g.from_pydata(np.stack([G[:, 0], G[:, 1], np.minimum(h, .004) - .004], 1).tolist(), [], F.tolist()); [setattr(p, 'use_smooth', True) for p in g.polygons]; ms = bpy.data.materials.new('s'); ms.use_nodes = True; bs = ms.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (*suelo, 1); bs.inputs['Roughness'].default_value = .55; g.materials.append(ms); sc.collection.objects.link(bpy.data.objects.new('s', g))
    d, u, ojo = camara(az, el); ce = np.asarray(mira, float); aB = lambda p: Vector(Z(np.asarray(p, float)).tolist())
    for lu, co, wa, ta in (luces or [((-1.5, 2.0, 1.2), (1.0, .80, .58), 55, .5), ((1.8, 1.6, -1.6), (.42, .62, 1.0), 120, .6), ((-1.9, 1.0, -1.4), (.45, .62, 1.0), 60, .5), ((1.6, .5, 1.8), (.35, .48, .80), 9, 1.2)]):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = wa; l.color = co; l.size = ta; q = bpy.data.objects.new('l', l); p = ce + d * lu[0] + np.array([0, lu[1], 0]) + uni(ojo * [1, 0, 1]) * lu[2]; q.location = aB(p); q.rotation_euler = (aB(ce) - aB(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q)
    c = bpy.data.cameras.new('c'); c.lens = lente; q = bpy.data.objects.new('cam', c); p = ce + ojo * lejos; q.location = aB(p); q.rotation_euler = (aB(ce) - aB(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q); sc.camera = q; sc.render.filepath = ruta; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True); return ruta
