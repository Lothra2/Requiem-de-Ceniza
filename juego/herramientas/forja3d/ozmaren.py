"""Ozmaren, la Sed que Arde (acto 5), como su retrato: un demonio de carbón partido con el horno a la vista entre las costillas, cuernos de carnero, un aro de fuego detrás de la
cabeza, alas quemadas hechas encaje, garras de hoz que arden por dentro y las cadenas rotas de los cinco sellos.

El cuerpo son masas que se funden (campos de distancia). Encima va la piel: el carbón se parte en placas con el MISMO ruido y las MISMAS celdas que calcula la tarjeta (`RU` y `placa` son
copia exacta de F_RUIDO y de o_placa en render/jefes3d/ozmaren.ts), así la raja que se hunde en la malla es la raja que arde en la materia.
    PY=<venv>; $PY ozmaren.py torso | cabeza | mano | pie | ala | cadena | todo | exportar
"""
import sys, os, math, numpy as np
from numba import njit, prange
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot
DIR = '/tmp/w/forja/ozmaren'; os.makedirs(DIR, exist_ok=True)
_v = lambda *a: np.array(a, float)
def _u(v): return np.asarray(v, float) / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def _s(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ------------------------------------------------------------------ el ruido de la tarjeta, igual hasta el último bit
@njit(cache=True)
def _H(x, y, z):
    M = np.uint32; x = M(M(x) * M(1664525) + M(1013904223)); y = M(M(y) * M(1664525) + M(1013904223)); z = M(M(z) * M(1664525) + M(1013904223))
    x = M(x + M(y * z)); y = M(y + M(z * x)); z = M(z + M(x * y)); x = M(x ^ (x >> M(16))); y = M(y ^ (y >> M(16))); z = M(z ^ (z >> M(16)))
    x = M(x + M(y * z)); y = M(y + M(z * x)); z = M(z + M(x * y)); return M(x ^ M(y << M(7)) ^ z)
@njit(cache=True)
def _per(x, y, z, P, s):
    x *= P; y *= P; z *= P; ix, iy, iz = math.floor(x), math.floor(y), math.floor(z); fx, fy, fz = x - ix, y - iy, z - iz; r = 0.0
    ux, uy, uz = fx * fx * fx * (fx * (fx * 6 - 15) + 10), fy * fy * fy * (fy * (fy * 6 - 15) + 10), fz * fz * fz * (fz * (fz * 6 - 15) + 10)
    for k in range(8):
        a, b, c = k & 1, (k >> 1) & 1, k >> 2; h = int(_H(int(ix + a) % P + s * 131, int(iy + b) % P + s * 17, int(iz + c) % P + s)); an = (h & 0xffff) / 65535.0 * 6.2831853; q = (h >> 16) / 65535.0 * 2 - 1; m = math.sqrt(max(0.0, 1 - q * q))
        r += (ux if a else 1 - ux) * (uy if b else 1 - uy) * (uz if c else 1 - uz) * (math.cos(an) * m * (fx - a) + math.sin(an) * m * (fy - b) + q * (fz - c))
    return r * 1.55
@njit(parallel=True)
def _volumen():
    o = np.empty((64, 64, 64, 4), np.float32)
    for i in prange(64):
        for j in range(64):
            for k in range(64):
                x, y, z = (i + 0.5) / 64, (j + 0.5) / 64, k / 64; a = _per(x, y, z, 8, 1) * 0.56 + _per(x, y, z, 16, 2) * 0.29 + _per(x, y, z, 32, 3) * 0.15; b = _per(x, y, z, 4, 5) * 0.55 + _per(x, y, z, 8, 6) * 0.3 + _per(x, y, z, 16, 7) * 0.15
                q0, q1, q2 = x * 8, y * 8, z * 8; c0, c1, c2 = int(math.floor(q0)), int(math.floor(q1)), int(math.floor(q2)); d1 = d2 = 9.0
                for u in range(-1, 2):
                    for v in range(-1, 2):
                        for w in range(-1, 2):
                            m0, m1, m2 = c0 + u, c1 + v, c2 + w; h = int(_H(m0 % 8 + 977, m1 % 8 + 977, m2 % 8 + 977)); s0, s1, s2 = m0 + (h & 1023) / 1023.0 - q0, m1 + ((h >> 10) & 1023) / 1023.0 - q1, m2 + ((h >> 20) & 1023) / 1023.0 - q2; d = math.sqrt(s0 * s0 + s1 * s1 + s2 * s2)
                            if d < d1: d2 = d1; d1 = d
                            elif d < d2: d2 = d
                for n, t in enumerate((0.5 + a, 0.5 + b, d1 / 1.1, (d2 - d1) * 1.6)): o[i, j, k, n] = round(min(1.0, max(0.0, t)) * 255) / 255
    return o
def _trae_ru():
    r = f'{DIR}/ru.npy'
    if os.path.exists(r): return np.load(r)
    v = _volumen(); np.save(r, v); return v
RU = _trae_ru()
@njit(fastmath=True)
def ru(G, x, y, z):
    """La textura 3D tal como la lee la tarjeta (se repite, con mezcla lineal)."""
    x, y, z = x * 64 - 0.5, y * 64 - 0.5, z * 64 - 0.5; ix, iy, iz = math.floor(x), math.floor(y), math.floor(z); u, v, w = x - ix, y - iy, z - iz; i, j, k = int(ix) & 63, int(iy) & 63, int(iz) & 63; I, J, K = (i + 1) & 63, (j + 1) & 63, (k + 1) & 63
    a000, a100, a010, a110, a001, a101, a011, a111 = (1 - u) * (1 - v) * (1 - w), u * (1 - v) * (1 - w), (1 - u) * v * (1 - w), u * v * (1 - w), (1 - u) * (1 - v) * w, u * (1 - v) * w, (1 - u) * v * w, u * v * w; r = [0.0, 0.0, 0.0, 0.0]
    for n in range(4): r[n] = G[i, j, k, n] * a000 + G[I, j, k, n] * a100 + G[i, J, k, n] * a010 + G[I, J, k, n] * a110 + G[i, j, K, n] * a001 + G[I, j, K, n] * a101 + G[i, J, K, n] * a011 + G[I, J, K, n] * a111
    return r[0], r[1], r[2], r[3]
JI, KS = 0.80, 20.0                                                                     # cuánto se corre cada semilla y cuánto se redondean las esquinas de las placas
@njit(fastmath=True)
def placa(x, y, z):
    """Celdas partidas: cuánto falta para la raja más cercana (en celdas, con las esquinas redondas), el azar de la placa y hacia dónde queda la raja."""
    bx, by, bz = int(math.floor(x - 0.5)), int(math.floor(y - 0.5)), int(math.floor(z - 0.5)); R = np.empty((8, 3)); q = 9.0; m = 0; hm = 0
    for k in range(8):
        cx, cy, cz = bx + (k & 1), by + ((k >> 1) & 1), bz + (k >> 2); h = int(_H(cx + 4096, cy + 4096, cz + 4096)); R[k, 0] = cx + 0.5 + ((h & 1023) / 1023.0 - 0.5) * JI - x; R[k, 1] = cy + 0.5 + (((h >> 10) & 1023) / 1023.0 - 0.5) * JI - y; R[k, 2] = cz + 0.5 + (((h >> 20) & 1023) / 1023.0 - 0.5) * JI - z
        d = R[k, 0] ** 2 + R[k, 1] ** 2 + R[k, 2] ** 2
        if d < q: q = d; m = k; hm = h
    s = gx = gy = gz = 0.0
    for k in range(8):
        if k == m: continue
        a, b, c = R[k, 0] - R[m, 0], R[k, 1] - R[m, 1], R[k, 2] - R[m, 2]; l = math.sqrt(a * a + b * b + c * c) + 1e-6; a /= l; b /= l; c /= l; t = math.exp(-KS * 0.5 * ((R[k, 0] + R[m, 0]) * a + (R[k, 1] + R[m, 1]) * b + (R[k, 2] + R[m, 2]) * c)); s += t; gx += a * t; gy += b * t; gz += c * t
    return -math.log(s) / KS, ((hm >> 7) & 0xffff) / 65535.0, gx / s, gy / s, gz / s, R[m, 0], R[m, 1], R[m, 2]
@njit(fastmath=True)
def corre(G, x, y, z):
    """Dónde cae un punto en la red de placas: el espacio torcido por el ruido, para que ninguna raja salga derecha."""
    a = ru(G, x * 0.9, y * 0.9, z * 0.9); c = ru(G, x * 0.9 + 0.37, y * 0.9 + 0.37, z * 0.9 + 0.37); d = ru(G, x * 0.9 + 0.71, y * 0.9 + 0.71, z * 0.9 + 0.71); b = ru(G, x * 3.3 + 0.2, y * 3.3 + 0.2, z * 3.3 + 0.2)
    return x + (a[1] - 0.5) * 0.09 + (b[0] - 0.5) * 0.020, y + (c[1] - 0.5) * 0.09 + (b[1] - 0.5) * 0.020, z + (d[1] - 0.5) * 0.09 + (b[0] - b[1]) * 0.016, c[1] * 0.55 + a[0] * 0.45
# ------------------------------------------------------------------ el esqueleto (metros, Z arriba, mira a -Y, su izquierda es +X)
P = {k: _v(*v) for k, v in dict(pelvis=(0, 0.105, 1.005), lomo=(0, 0.112, 1.200), pecho=(0, 0.075, 1.460), cuello=(0, 0.030, 1.755), cabeza=(0, -0.265, 1.990), hombro=(0.360, 0.050, 1.690), codo=(0.612, 0.180, 1.360), mano=(0.700, -0.105, 1.075),
     cadera=(0.150, 0.100, 0.985), rodilla=(0.262, -0.140, 0.690), corvejon=(0.250, 0.205, 0.365), bola=(0.262, 0.035, 0.070), ala=(0.130, 0.190, 1.640), alac=(0.470, 0.440, 1.985), alam=(0.800, 0.320, 2.480)).items()}
# ------------------------------------------------------------------ hacia dónde corren las placas: cada músculo con su eje (igual en o_zona de ozmaren.ts: `ozmaren.py glsl` lo escribe)
def _marco(eje):
    """Filas: dos lados y el eje, redondeadas como van al GLSL."""
    a = _u(_v(*eje)); r = _v(0, 1, 0) if abs(a[1]) < 0.8 else _v(1, 0, 0); b = _u(np.cross(r, a)); return np.round(np.stack([b, np.cross(a, b), a]), 5)
_ej = lambda a, b: P[b] - P[a]
ZONAS = [('tronco', (0, 0, 1), (15.0, 15.0, 6.0)), ('pecho', (0.97, 0.12, 0.12), (15.0, 15.0, 6.2)), ('cuello', (0, -0.765, 0.644), (20.0, 20.0, 8.0)), ('brazo', _ej('hombro', 'codo'), (17.0, 17.0, 6.6)), ('ante', _ej('codo', 'mano'), (18.5, 18.5, 7.2)), ('muslo', _ej('cadera', 'rodilla'), (15.5, 15.5, 6.0)),
         ('canilla', _ej('rodilla', 'corvejon'), (18.5, 18.5, 7.2)), ('cana', _ej('corvejon', 'bola'), (21.0, 21.0, 8.6)), ('ala', (0.59, 0.13, 0.73), (25.0, 25.0, 9.5)), ('dedo', (0.04, 0.16, -1.0), (31.0, 31.0, 10.5)), ('fino', (0, 0, 1), (21.0, 21.0, 18.0))]
FR = np.stack([_marco(e) for _, e, _ in ZONAS]); ME = np.array([m for _, _, m in ZONAS]); FR[10] = np.eye(3)
_corte = lambda a, b: np.round(_u(_u(_ej(*a)) + _u(_ej(*b))), 5)
N_CO, N_RO, N_CV = _corte(('hombro', 'codo'), ('codo', 'mano')), _corte(('cadera', 'rodilla'), ('rodilla', 'corvejon')), _corte(('rodilla', 'corvejon'), ('corvejon', 'bola')); P_CO, P_RO, P_CV = (np.round(P[k], 5) for k in ('codo', 'rodilla', 'corvejon'))
@njit(cache=True, fastmath=True)
def zona(m, x, y, z):
    """En qué músculo cae (con los miembros ya pasados al lado izquierdo) y cuánto falta para el borde: en la juntura de dos músculos siempre hay una raja."""
    if m == 0:
        kn = min((y - 0.02) * -0.765 + (z - 1.775) * 0.644, 0.13 - abs(x))
        if kn > 0: return 2, kn
        dz = z - (1.525 + 0.21 * suave(-0.03, 0.10, y)); return (1 if dz > 0 else 0), min(abs(dz), -kn)
    if m == 1:
        if x > 0.45 or z > 1.25: a = (x - P_CO[0]) * N_CO[0] + (y - P_CO[1]) * N_CO[1] + (z - P_CO[2]) * N_CO[2]; return (3 if a < 0 else 4), abs(a)
        a = (x - P_RO[0]) * N_RO[0] + (y - P_RO[1]) * N_RO[1] + (z - P_RO[2]) * N_RO[2]; b = (x - P_CV[0]) * N_CV[0] + (y - P_CV[1]) * N_CV[1] + (z - P_CV[2]) * N_CV[2]
        if a < 0: return 5, -a
        if b < 0: return 6, min(a, -b)
        return 7, b
    if m == 10: a = x - 0.775; return (8 if a < 0 else 9), abs(a)
    return 10, 9.0
@njit(fastmath=True)
def local(G, m, x, y, z):
    """El punto en la red de su músculo: el espacio torcido por el ruido, pasado al marco del músculo."""
    qx, qy, qz, k = corre(G, x, y, z); s = 1.0; of = 0.0
    if (m == 1 or m == 10) and qx < 0: s = -1.0; of = 5.3
    zo, se = zona(m, qx * s, qy, qz)
    if zo == 1 and qx < 0: s = -1.0
    a = qx * s; F = FR[zo]; return zo, se, s, of, F[0, 0] * a + F[0, 1] * qy + F[0, 2] * qz, F[1, 0] * a + F[1, 1] * qy + F[1, 2] * qz, F[2, 0] * a + F[2, 1] * qy + F[2, 2] * qz, k
@njit(fastmath=True)
def raja(G, m, x, y, z, nx, ny, nz):
    """La red de rajas en un punto de la piel (n: su normal): metros hasta la raja por la superficie, azar de la placa, cuánto arde esa raja (0 a 1: pocas van anchas y encendidas), el vector al medio de la placa y el lugar en el marco del músculo."""
    zo, se, s, of, a, b, c, k = local(G, m, x, y, z); F = FR[zo]; M = ME[zo]; e, q, gx, gy, gz, rx, ry, rz = placa(a * M[0] + of, b * M[1] + of, c * M[2] + of); gx *= M[0]; gy *= M[1]; gz *= M[2]; rx /= M[0]; ry /= M[1]; rz /= M[2]
    wx, wy, wz = (F[0, 0] * gx + F[1, 0] * gy + F[2, 0] * gz) * s, F[0, 1] * gx + F[1, 1] * gy + F[2, 1] * gz, F[0, 2] * gx + F[1, 2] * gy + F[2, 2] * gz; vx, vy, vz = (F[0, 0] * rx + F[1, 0] * ry + F[2, 0] * rz) * s, F[0, 1] * rx + F[1, 1] * ry + F[2, 1] * rz, F[0, 2] * rx + F[1, 2] * ry + F[2, 2] * rz
    l = math.sqrt(wx * wx + wy * wy + wz * wz) + 1e-6; p = wx * nx + wy * ny + wz * nz; t = math.sqrt((wx - nx * p) ** 2 + (wy - ny * p) ** 2 + (wz - nz * p) ** 2); H = ru(G, a * 0.80, b * 0.80, c * 0.32); return min(e / max(t, 0.35 * l, 0.25 * (M[0] + M[1] + M[2]) / 3), se), q, suave(0.17, 0.02, H[3]) * suave(0.44, 0.60, k), vx, vy, vz, a, b, c
@njit(cache=True, fastmath=True)
def mus(x, y, z, ax, ay, az, bx, by, bz, ra, rb, pa):
    """Un músculo: un huso de `ra` a `rb` con `pa` de panza."""
    px, py, pz, dx, dy, dz = x - ax, y - ay, z - az, bx - ax, by - ay, bz - az; t = min(1.0, max(0.0, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)))
    return math.sqrt((px - dx * t) ** 2 + (py - dy * t) ** 2 + (pz - dz * t) ** 2) - (ra + (rb - ra) * t + pa * math.sin(math.pi * t))
@njit(cache=True, fastmath=True)
def laja(x, y, z, ax, ay, az, bx, by, bz, nx, ny, nz, g0, g1, w0, w1):
    """Una laja de piedra tallada: de a hasta b, de canto filoso y con lomo. n: hacia dónde mira su cara, g: el grueso y w: el ancho en cada punta."""
    dx, dy, dz = bx - ax, by - ay, bz - az; L = dx * dx + dy * dy + dz * dz; l = math.sqrt(L); px, py, pz = x - ax, y - ay, z - az; t = min(1.0, max(0.0, (px * dx + py * dy + pz * dz) / L)); qx, qy, qz = px - dx * t, py - dy * t, pz - dz * t
    k = (nx * dx + ny * dy + nz * dz) / L; nx -= dx * k; ny -= dy * k; nz -= dz * k; k = 1 / math.sqrt(nx * nx + ny * ny + nz * nz); nx *= k; ny *= k; nz *= k; wx, wy, wz = (dy * nz - dz * ny) / l, (dz * nx - dx * nz) / l, (dx * ny - dy * nx) / l
    u = abs(qx * nx + qy * ny + qz * nz) / (g0 + (g1 - g0) * t); a = qx * wx + qy * wy + qz * wz; b = (qx * dx + qy * dy + qz * dz) / l; v = math.sqrt(a * a + b * b) / (w0 + (w1 - w0) * t); return ((u + v) * 0.6 + math.sqrt(u * u + v * v) * 0.4 - 1) * (g0 + (g1 - g0) * t) * 0.85
# ------------------------------------------------------------------ el tronco
RZ0, RPA = 1.205, 0.0670                                                                 # dónde cae la costilla de más abajo (al frente) y cuánto hay de una a otra
_AB = (1.52, 1.74, 1.80, 1.66, 1.38, 1.08)                                                # hasta qué ángulo se abre cada ventana
@njit(cache=True, fastmath=True)
def costilla(x, y, z):
    """Las costillas: salen del esternón, bajan por el costado y suben hacia la espalda. Da 0 en el medio de la costilla y 1 en el medio de la ventana, y en qué costilla cae."""
    a = abs(math.atan2(x, -(y - 0.080))); h = 0.072 * math.sin(min(a / 0.95, 1.0) * 1.5708) - 0.165 * suave(0.95, 2.7, a); q = (z + h - RZ0) / RPA + 0.07 * ruido(x * 6, y * 6, z * 4, 3); i = math.floor(q); return abs(q - i - 0.5) * 2, i, a
@njit(cache=True, fastmath=True)
def ventana(x, y, z):
    """Lo que se abre entre costilla y costilla (0 a 1): se cierra hacia el esternón, hacia la espalda y arriba, debajo del pecho."""
    if y > 0.17 or z < 1.09 or z > 1.70: return 0.0
    s, i, a = costilla(x, y, z)
    if i < 0 or i > 5: return 0.0
    n = ruido(x * 11 + 3, y * 11, z * 11, 9); b = _AB[int(i)]; t = (a - 0.27) / (b - 0.27)
    if t <= 0 or t >= 1: return 0.0
    r = 0.565 + 0.46 * (1 - math.sqrt(math.sin(math.pi * t ** 0.72))) - 0.05 * n; return suave(r, r + 0.15, s) * suave(0.0, 0.05, t) * suave(1.0, 0.94, t)
@njit(cache=True, fastmath=True)
def horno(x, y, z):
    """La boca del horno: la herida del esternón al ombligo (1 adentro). Un rombo desgarrado que se cierra en raja hacia el cuello y hacia abajo."""
    if y > 0.02: return 0.0
    X = abs(x + 0.010 * ruido(z * 9, 2.0, 5.0)); u = z - 1.375; w = 0.074 * math.exp(-(u / (0.150 if u > 0 else 0.165)) ** 2) + 0.0085 * suave(0.93, 0.99, z) * suave(1.80, 1.70, z); w *= 1.0 + 0.50 * ruido(x * 13, 1.3, z * 17) + 0.34 * ruido(x * 31, 7.0, z * 37)
    return suave(w + 0.012, w - 0.010, X)
@njit(cache=True, fastmath=True)
def torax(x, y, z):
    X = abs(x); d = huevo(x, y, z, 0, 0.072, 1.500, 0.234, 0.170, 0.285); d = une(d, huevo(x, y, z, 0, 0.092, 1.180, 0.099, 0.088, 0.175), 0.110)
    d = une(d, mus(X, y, z, 0.220, 0.120, 1.610, 0.085, 0.152, 1.150, 0.062, 0.032, 0.020), 0.06)                       # dorsal
    return une(d, huevo(x, y, z, 0, -0.035, 1.395, 0.122, 0.062, 0.185), 0.08)
@njit(cache=True, fastmath=True)
def pechos(x, y, z):
    """Los haces del pecho: salen del esternón y se juntan en el hombro. Da el campo y cuánto falta para la juntura entre dos haces."""
    X = abs(x); p = 9.0; a = b = 9.0
    for k in range(4):
        q = mus(X, y, z, 0.034 + 0.010 * k, (-0.066, -0.094, -0.112, -0.114)[k], (1.690, 1.638, 1.584, 1.533)[k], 0.345, (-0.018, -0.032, -0.036, -0.026)[k], (1.728, 1.698, 1.664, 1.632)[k], 0.030, 0.040, (0.016, 0.022, 0.022, 0.014)[k]); p = une(p, q, 0.014)
        if q < a: b = a; a = q
        elif q < b: b = q
    return p, b - a
@njit(cache=True, fastmath=True)
def torso(x, y, z):
    X = abs(x); d = torax(x, y, z)
    if 1.09 < z < 1.70 and y < 0.20:
        s, i, a = costilla(x, y, z)
        if 0 <= i <= 6: d -= 0.0235 * math.sqrt(max(0.0, 1 - (s / 0.76) ** 2)) * suave(0.14, 0.34, a) * suave(2.5, 1.7, a) - 0.0060 * suave(0.55, 0.95, s) * suave(0.2, 0.5, a) * suave(2.4, 1.6, a)
    ve = ventana(x, y, z); ho = horno(x, y, z); pe, ju = pechos(x, y, z); d = une(d, pe, 0.030)
    d = une(d, mus(X, y, z, 0.030, 0.085, 1.805, 0.345, 0.065, 1.760, 0.070, 0.066, 0.016), 0.040)                      # trapecio
    d = une(d, mus(X, y, z, 0.040, 0.160, 1.745, 0.260, 0.172, 1.630, 0.060, 0.052, 0.016), 0.050)                      # espalda alta
    d = une(d, mus(X, y, z, 0.045, 0.172, 1.640, 0.046, 0.186, 1.110, 0.040, 0.034, 0.008), 0.040)                      # a los lados del espinazo
    # el cuello: grueso, echado para adelante, con los tendones a la vista y los huecos entre ellos
    c = mus(x, y, z, 0, 0.070, 1.720, 0, -0.150, 1.905, 0.080, 0.064, 0.0); c = une(c, mus(X, y, z, 0.040, -0.062, 1.715, 0.064, -0.150, 1.915, 0.020, 0.024, 0.004), 0.014); c = une(c, mus(X, y, z, 0.108, 0.015, 1.745, 0.072, -0.095, 1.935, 0.027, 0.026, 0.004), 0.016); c = une(c, mus(x, y, z, 0, 0.115, 1.790, 0, -0.060, 1.975, 0.048, 0.046, 0.006), 0.020)
    d = une(d, c, 0.035)
    # vientre, ijares y pelvis
    for k in range(4): z0 = 1.250 - 0.066 * k; d = une(d, huevo(X, y, z, 0.050 - 0.003 * k, -0.030 + 0.016 * k, z0, 0.040, 0.030, 0.037), 0.018)
    d = une(d, mus(X, y, z, 0.162, 0.040, 1.270, 0.114, 0.026, 1.030, 0.035, 0.037, 0.010), 0.034)
    b = huevo(x, y, z, 0, 0.105, 1.000, 0.156, 0.108, 0.098); b = une(b, mus(X, y, z, 0.060, 0.020, 0.985, 0.190, 0.055, 1.070, 0.038, 0.030, 0.006), 0.035); b = une(b, huevo(X, y, z, 0.085, 0.175, 0.965, 0.090, 0.075, 0.085), 0.045); b = une(b, mus(x, y, z, 0, 0.000, 1.000, 0, 0.040, 0.880, 0.050, 0.034, 0.0), 0.040)
    d = une(d, b, 0.050)
    # se abre: las ventanas hondas y la herida
    d += 0.050 * ve * (0.25 + 0.75 * suave(-0.030, 0.006, pe)) + 0.028 * ho
    return d * 0.90 + 0.0040 * fbm(x * 13, y * 13, z * 13, 3)
# ------------------------------------------------------------------ brazos y piernas (se esculpen del lado izquierdo, +X, y el otro es otra piedra: mismo músculo, otro ruido)
_H0, _C0, _M0, _CA, _RO, _CO, _BO = (P[k] for k in ('hombro', 'codo', 'mano', 'cadera', 'rodilla', 'corvejon', 'bola'))
@njit(fastmath=True)
def brazo(x, y, z, sd):
    hx, hy, hz = _H0[0], _H0[1], _H0[2]; cx, cy, cz = _C0[0], _C0[1], _C0[2]; mx, my, mz = _M0[0], _M0[1], _M0[2]
    # el hombro: tres lajas de piedra que caen sobre el brazo
    d = mus(x, y, z, hx + 0.020, hy - 0.075, hz + 0.050, hx + 0.160, hy + 0.000, hz - 0.180, 0.062, 0.031, 0.032); d = une(d, mus(x, y, z, hx + 0.055, hy + 0.000, hz + 0.078, hx + 0.180, hy + 0.055, hz - 0.200, 0.064, 0.030, 0.036), 0.010)
    d = une(d, mus(x, y, z, hx + 0.015, hy + 0.080, hz + 0.050, hx + 0.158, hy + 0.110, hz - 0.180, 0.060, 0.030, 0.031), 0.010); d = une(d, huevo(x, y, z, hx + 0.020, hy + 0.005, hz - 0.005, 0.084, 0.088, 0.092), 0.026)
    # bíceps, tríceps y el haz de afuera
    b = mus(x, y, z, hx + 0.055, hy - 0.024, hz - 0.090, cx - 0.004, cy - 0.036, cz + 0.030, 0.046, 0.034, 0.030); b = une(b, mus(x, y, z, hx + 0.040, hy + 0.070, hz - 0.070, cx - 0.018, cy + 0.032, cz + 0.030, 0.046, 0.038, 0.028), 0.018); b = une(b, mus(x, y, z, hx + 0.115, hy + 0.045, hz - 0.150, cx + 0.020, cy - 0.006, cz + 0.010, 0.030, 0.034, 0.016), 0.014)
    d = une(d, b, 0.020)
    # el codo: un nudo que sale para atrás
    d = une(d, huevo(x, y, z, cx + 0.004, cy + 0.016, cz, 0.044, 0.044, 0.050), 0.020)
    # antebrazo: gordo arriba, dos huesos que se marcan hacia la muñeca
    a = mus(x, y, z, cx + 0.024, cy - 0.006, cz + 0.020, mx + 0.020, my + 0.026, mz + 0.030, 0.050, 0.034, 0.036); a = une(a, mus(x, y, z, cx - 0.024, cy - 0.020, cz - 0.010, mx - 0.020, my + 0.020, mz + 0.026, 0.045, 0.033, 0.030), 0.016); a = une(a, mus(x, y, z, cx + 0.002, cy + 0.024, cz - 0.030, mx, my + 0.046, mz + 0.020, 0.034, 0.022, 0.018), 0.014)
    d = une(d, a, 0.020); d = une(d, huevo(x, y, z, mx, my + 0.004, mz + 0.004, 0.052, 0.044, 0.046), 0.022)
    return d * 0.92 + 0.0040 * fbm(x * 14 + sd, y * 14, z * 14, 3)
@njit(fastmath=True)
def pierna(x, y, z, sd):
    ax, ay, az = _CA[0], _CA[1], _CA[2]; kx, ky, kz = _RO[0], _RO[1], _RO[2]; cx, cy, cz = _CO[0], _CO[1], _CO[2]; bx, by, bz = _BO[0], _BO[1], _BO[2]
    d = huevo(x, y, z, ax + 0.010, ay + 0.005, az - 0.010, 0.098, 0.100, 0.100)
    m = mus(x, y, z, ax + 0.018, ay - 0.066, az + 0.010, kx + 0.004, ky + 0.000, kz + 0.050, 0.064, 0.043, 0.038); m = une(m, mus(x, y, z, ax + 0.080, ay - 0.010, az - 0.010, kx + 0.032, ky + 0.034, kz + 0.030, 0.057, 0.036, 0.032), 0.013); m = une(m, mus(x, y, z, ax - 0.030, ay + 0.000, az - 0.040, kx - 0.032, ky + 0.030, kz + 0.020, 0.050, 0.031, 0.024), 0.013); m = une(m, mus(x, y, z, ax + 0.030, ay + 0.078, az - 0.020, kx - 0.004, ky + 0.078, kz - 0.004, 0.064, 0.036, 0.034), 0.016)
    d = une(d, m, 0.030); d = une(d, huevo(x, y, z, kx, ky - 0.004, kz, 0.062, 0.062, 0.072), 0.018)                       # rodilla
    s = mus(x, y, z, kx, ky + 0.010, kz - 0.020, cx, cy - 0.022, cz + 0.024, 0.060, 0.040, 0.015); s = une(s, mus(x, y, z, kx + 0.004, ky + 0.080, kz - 0.020, cx, cy + 0.012, cz + 0.040, 0.067, 0.032, 0.040), 0.020); s = une(s, mus(x, y, z, kx + 0.040, ky + 0.046, kz - 0.040, cx + 0.012, cy + 0.000, cz + 0.060, 0.036, 0.022, 0.018), 0.014); d = une(d, s, 0.022)
    d = une(d, huevo(x, y, z, cx, cy + 0.008, cz, 0.050, 0.060, 0.060), 0.018)                                             # corvejón
    t = mus(x, y, z, cx, cy - 0.004, cz - 0.010, bx, by + 0.016, bz + 0.034, 0.046, 0.052, 0.005); t = une(t, mus(x, y, z, cx + 0.032, cy - 0.012, cz - 0.030, bx + 0.044, by + 0.010, bz + 0.034, 0.022, 0.030, 0.005), 0.012); t = une(t, mus(x, y, z, cx - 0.032, cy - 0.012, cz - 0.030, bx - 0.044, by + 0.010, bz + 0.034, 0.022, 0.030, 0.005), 0.012); d = une(d, t, 0.016)
    return d * 0.92 + 0.0040 * fbm(x * 14 + sd, y * 14, z * 14, 3)
@njit(fastmath=True)
def brazo_i(x, y, z): return brazo(x, y, z, 0.0)
@njit(fastmath=True)
def brazo_d(x, y, z): return brazo(-x, y, z, 5.3)
@njit(fastmath=True)
def pierna_i(x, y, z): return pierna(x, y, z, 0.0)
@njit(fastmath=True)
def pierna_d(x, y, z): return pierna(-x, y, z, 7.1)

# ------------------------------------------------------------------ lo que sale de una curva: cuernos, garras, púas, huesos del ala
def curva(pts, n):
    """La curva suave que pasa por los puntos, repartida pareja: n + 1 lugares."""
    from scipy.interpolate import CubicSpline; p = np.asarray(pts, float)
    if len(p) == 2: return p[0] + (p[1] - p[0]) * np.linspace(0, 1, n + 1)[:, None]
    t = np.concatenate([[0], np.cumsum(np.sqrt(np.linalg.norm(np.diff(p, axis=0), axis=1)))]); c = CubicSpline(t, p, bc_type='natural'); q = c(np.linspace(0, t[-1], 400)); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); s = np.linspace(0, L[-1], n + 1); return np.stack([np.interp(s, L, q[:, k]) for k in range(3)], 1)
def marcos(C, ref):
    """El marco que acompaña a la curva sin torcerse: tangente, primer lado (el que mira a `ref` en la raíz) y segundo."""
    t = _u(np.gradient(C, axis=0)); a = np.zeros_like(C); v = np.asarray(ref, float); v = _u(v - t[0] * (v @ t[0])); a[0] = v
    for i in range(1, len(C)): v = a[i - 1] - t[i] * (a[i - 1] @ t[i]); a[i] = v / (np.linalg.norm(v) + 1e-12)
    return t, a, np.cross(t, a)
def tubo(pts, radio, lados=12, filas=40, ref=(0, 0, 1), sec=None, des=None, tapa=0.0):
    """Un tubo con punta a lo largo de `pts`. radio(s) en metros, sec(s, a) -> los dos lados (en radios), des(s, a) lo que sobresale (en radios). uv: x de 0 (el lado de `ref`) a 1 (el contrario), y de la raíz a la punta."""
    C = curva(pts, filas); t, n1, n2 = marcos(C, ref); S = np.linspace(0, 1, filas + 1); an = np.arange(lados) / lados * 2 * np.pi; SS, A = np.meshgrid(S, an, indexing='ij'); R = np.asarray(radio(S), float)[:, None] * np.ones_like(A); X, Y = (np.cos(A), np.sin(A)) if sec is None else sec(SS, A); k = R * (1 + (des(SS, A) if des is not None else 0)); V = C[:, None] + n1[:, None] * (X * k)[..., None] + n2[:, None] * (Y * k)[..., None]
    V = V.reshape(-1, 3); T = []; m = lados
    for i in range(filas):
        for j in range(m): a, b = i * m + j, i * m + (j + 1) % m; T += [(a, b, b + m), (a, b + m, a + m)]
    n = len(V); V = np.concatenate([V, C[-1:] + t[-1:] * float(radio(np.array([1.0]))[0]) * 1.2, C[:1] - t[:1] * tapa]); T += [((filas) * m + j, filas * m + (j + 1) % m, n) for j in range(m)] + [((j + 1) % m, j, n + 1) for j in range(m)]; T = np.array(T, np.int32); uv = np.concatenate([np.stack([0.5 - 0.5 * np.cos(A).ravel(), SS.ravel()], 1), [[0.5, 1.0], [0.5, 0.0]]]); return V, f.normales_malla(V, T), T, uv
def _r1(x): x = np.sin(np.asarray(x, float) * 127.1 + 311.7) * 43758.5453; return x - np.floor(x)
def _rs(x, k=0.0):
    """Ruido suave de una línea, 0 a 1."""
    i = np.floor(x); u = x - i; u = u * u * (3 - 2 * u); return _r1(i + k * 57.3) * (1 - u) + _r1(i + 1 + k * 57.3) * u
class Junta:
    """Muchas piezas chicas en una sola malla, cada una con su hueso, su calor y su azar."""
    def __init__(s): s.L = []; s.n = 0
    def suma(s, V, N, T, uv, calor=0.0, var=0.0, hueso=0, raiz=None, uvk=None):
        n = len(V); c = lambda q: np.full(n, float(q)) if np.isscalar(q) else np.asarray(q, float); s.L.append((V, N, T + s.n, uv, c(calor), c(var), np.full(n, hueso, int) if np.isscalar(hueso) else hueso, np.tile(np.asarray(V[-1] if raiz is None else raiz, float)[None], (n, 1)))); s.n += n; return s
    def pieza(s, nombre, mat, **k):
        q = [np.concatenate([l[i] for l in s.L]) for i in range(8)]; p = Pieza(nombre, q[0], q[1], q[2], mat, uv=q[3], calor=q[4], var=q[5], **k); p.cual = q[6]; p.raiz = q[7]; return p
def cuerno(pts, r0, r1=0.0025, anillos=18, filas=None, lados=14, ref=(0, 0, 1), dado=0.0, alto=0.26, liso=0.86, quilla=0.16, potencia=1.06, tuerce=2.3):
    """Un cuerno anillado y retorcido: cada anillo es un labio de piedra que monta sobre el que sigue, ninguno igual a otro, y se afila parejo hasta la punta."""
    def des(S, A):
        B = A - tuerce * S; q = (S + 0.050 * (_rs(S * 6, dado) - 0.5) + 0.020 * (_rs(S * 19, dado + 3) - 0.5)) * anillos * (1 + 0.45 * S) + 0.34 * np.cos(B + dado) + 0.17 * np.sin(2 * B + dado * 3); n = np.floor(q); e = q - n; la = e ** 1.7 * _s(1.0, 0.88, e) - 0.33; roto = 0.55 + 0.75 * _rs(B * 1.4 + n * 5.3 + 40, dado + 9)
        return alto * (0.15 + 1.25 * _r1(n + dado * 13) ** 1.3) * la * roto * _s(1.0, liso - 0.30, S) + quilla * np.maximum(np.cos(B), 0) ** 3 * (0.5 + 1.3 * np.maximum(la + 0.33, 0)) * (1 - 0.6 * S) + 0.085 * np.cos(2 * B + 0.7) + 0.05 * np.cos(3 * B + dado) + 0.05 * (_rs(S * 40 + A * 1.5, dado + 5) - 0.5)
    return tubo(pts, lambda S: r1 + (r0 - r1) * np.maximum(1 - S, 0) ** potencia, lados, filas or anillos * 7, ref, des=des)
def pua(p, d, largo, r, dado=0.0, dobla=0.18, hacia=(0, 0, 1), filas=9, lados=7):
    """Una espina de carbón: la raíz hundida, apenas doblada y con las caras rotas."""
    p, d = np.asarray(p, float), _u(d); h = np.asarray(hacia, float); h = h - d * (h @ d); h = h / (np.linalg.norm(h) + 1e-9); q = [p - d * r * 0.6, p + d * largo * 0.35 + h * largo * dobla * 0.20, p + d * largo * 0.72 + h * largo * dobla * 0.62, p + d * largo + h * largo * dobla * 1.25]
    return tubo(q, lambda S: r * (0.05 + 0.95 * np.maximum(1 - S, 0) ** 0.80) * (1 + 0.30 * np.exp(-(S / 0.10) ** 2)), lados, filas, h, des=lambda S, A: 0.22 * (_r1(np.round(A * lados / 6.2832) * 3.1 + dado * 7 + np.round(S * filas * 0.5)) - 0.5) * _s(1.0, 0.6, S))
def garra(p, d, dentro, largo, r, dobla=62, dado=0.0, filas=22, lados=12, ancho=0.50, hoja=1.55):
    """Una hoz: el lomo redondo afuera, el filo adentro (hacia `dentro`), y una panza que se afina hasta la punta."""
    p, d = np.asarray(p, float), _u(d); n = np.asarray(dentro, float); n = _u(n - d * (n @ d)); an = math.radians(dobla); R = largo / an; q = [p - d * r * 0.8] + [p + d * R * math.sin(a) + n * R * (1 - math.cos(a)) for a in np.linspace(0, an, 9)]
    def sec(S, A): c, s_ = np.cos(A), np.sin(A); return np.where(c > 0, c * hoja * (1 - 0.25 * S), c * 0.95), s_ * ancho * 2 * (1 - 0.72 * np.maximum(c, 0) ** 0.7)
    des = lambda S, A: 0.10 * (_rs(S * 11 + np.cos(A) * 1.1, dado) - 0.5) * _s(1.0, 0.7, S) - 0.10 * np.exp(-((np.cos(A) - 0.15) / 0.16) ** 2) * _s(0.98, 0.5, S) * _s(0.0, 0.12, S)
    return tubo(q, lambda S: r * (np.maximum(1 - S, 0) ** 0.62) * (0.86 + 0.34 * np.sin(np.pi * np.minimum(S * 1.6, 1))) + 0.0012, lados, filas, n, sec=sec, des=des)

# ------------------------------------------------------------------ la cabeza (origen en el centro, mira a -Y, se agranda KC). La boca se esculpe abierta: así es su cara
KC = 1.52
@njit(cache=True, fastmath=True)
def craneo(x, y, z):
    X = abs(x); d = huevo(x, y, z, 0, 0.034, 0.044, 0.064, 0.096, 0.066); d = une(d, huevo(x, y, z, 0, -0.032, 0.012, 0.050, 0.058, 0.062), 0.036)
    d = une(d, mus(x, y, z, 0, -0.050, 0.082, 0, 0.100, 0.096, 0.020, 0.026, 0.004), 0.026)                             # la cresta de atrás de la frente
    # la frente en lajas que se montan y se van para atrás, hacia los cuernos. La de más abajo es el ceño: su canto le tapa el ojo
    d = une(d, laja(X, y, z, 0.004, -0.078, 0.066, 0.050, 0.030, 0.124, 0.20, -0.40, 0.90, 0.010, 0.013, 0.017, 0.024), 0.005); d = une(d, laja(X, y, z, 0.003, -0.103, 0.038, 0.080, -0.004, 0.114, 0.30, -0.62, 0.72, 0.0110, 0.006, 0.019, 0.009), 0.004)
    d = une(d, laja(X, y, z, 0.0035, -0.1165, 0.0160, 0.104, -0.030, 0.090, 0.34, -0.80, 0.50, 0.0115, 0.005, 0.0160, 0.006), 0.004)
    # el pómulo: dos lajas que salen de la nariz y se van para atrás (de ahí sale el cuerno de la cara)
    d = une(d, laja(X, y, z, 0.018, -0.122, -0.0150, 0.097, -0.008, 0.0235, 0.60, -0.72, 0.30, 0.0085, 0.0185, 0.0120, 0.0215), 0.005); d = une(d, laja(X, y, z, 0.030, -0.110, -0.0350, 0.078, -0.020, -0.012, 0.76, -0.55, -0.25, 0.0080, 0.011, 0.0115, 0.015), 0.005)
    d = une(d, huevo(X, y, z, 0.053, -0.022, 0.088, 0.034, 0.036, 0.029), 0.012); d = une(d, huevo(X, y, z, 0.021, -0.048, 0.092, 0.018, 0.020, 0.018), 0.008)   # de donde nacen los cuernos
    # hocico: largo, echado para adelante. El hueso de los dientes de arriba va rayado a lo alto
    m = mus(X, y, z, 0.000, -0.1370, -0.0500, 0.038, -0.1040, -0.0560, 0.0185, 0.0180, 0.0); m = une(m, mus(X, y, z, 0.038, -0.1040, -0.0560, 0.062, -0.0440, -0.0500, 0.0180, 0.0150, 0.0), 0.010); m = une(m, mus(X, y, z, 0.000, -0.1240, -0.0240, 0.036, -0.0960, -0.0300, 0.0200, 0.0165, 0.002), 0.014); m += 0.0016 * math.sin(math.atan2(X, -(y + 0.03)) * 38 + 1.5 * ruido(x * 30, 1.0, 3.0)) * suave(-0.024, -0.044, z); d = une(d, m, 0.011)
    d = une(d, mus(x, y, z, 0, -0.1060, 0.0230, 0, -0.1450, -0.0150, 0.0075, 0.0085, 0.0), 0.010)                        # el caballete
    d = une(d, mus(X, y, z, 0.0062, -0.1420, -0.0110, 0.0205, -0.1300, -0.0350, 0.0052, 0.0056, 0.0), 0.006)              # el labio de hueso de la nariz
    # cuencas: dos tajos alzados hacia afuera, hondos
    ex, ez = giro(X - 0.0360, z - 0.0185, -0.44); d = quita(d, huevo(ex, y, ez, 0, -0.1080, 0, 0.0265, 0.0340, 0.0105), 0.0050)
    d = quita(d, huevo(X, y, z, 0.0098, -0.1470, -0.0250, 0.0076, 0.0250, 0.0150), 0.0030)                                # el hueco de la nariz, con su tabique
    d = quita(d, huevo(X, y, z, 0.076, -0.0300, -0.0370, 0.020, 0.040, 0.017), 0.014); d = quita(d, huevo(X, y, z, 0.084, 0.008, 0.050, 0.018, 0.040, 0.020), 0.018)
    d = quita(d, max(abs(x + 0.004 * ruido(z * 40, 1.0, 2.0)) - 0.0042 * suave(0.030, 0.060, z) * suave(0.135, 0.100, z), -(z - 0.030)), 0.0060) if z > 0.028 and y < 0.02 else d   # la frente rajada, de donde sale el fuego
    d = quita(d, huevo(x, y, z, 0, -0.0600, -0.0860, 0.0450, 0.0680, 0.0330), 0.0070)                                     # el paladar
    d = une(d, huevo(X, y, z, 0.0360, -0.0300, -0.0380, 0.0250, 0.0420, 0.0200), 0.008); d = une(d, huevo(x, y, z, 0, 0.0140, -0.0370, 0.0480, 0.0360, 0.0270), 0.010)                                           # el paladar baja a los lados y atrás a cerrar con la garganta (gritando de frente se veía el fuego de atrás por el hueco)
    return d + 0.0016 * fbm(x * 42, y * 42, z * 42, 3)
BIS = _v(0, 0.018, -0.030)                                                               # la bisagra de la mandíbula
@njit(cache=True, fastmath=True)
def quijada(x, y, z):
    """La mandíbula, abierta como en el retrato: dos ramas que bajan de la bisagra y se juntan en un mentón largo."""
    X = abs(x); d = mus(X, y, z, 0.068, 0.018, -0.034, 0.055, -0.010, -0.116, 0.0130, 0.0145, 0.004); d = une(d, mus(X, y, z, 0.055, -0.010, -0.116, 0.024, -0.086, -0.186, 0.0145, 0.0125, 0.004), 0.010); d = une(d, mus(X, y, z, 0.024, -0.086, -0.186, 0.000, -0.116, -0.210, 0.0125, 0.0150, 0.002), 0.010)
    d = une(d, mus(X, y, z, 0.050, 0.004, -0.126, 0.013, -0.092, -0.228, 0.0090, 0.0100, 0.003), 0.008)                    # el canto de abajo
    d = une(d, mus(x, y, z, 0, -0.112, -0.214, 0, -0.100, -0.290, 0.0140, 0.0030, 0.0), 0.012); d = une(d, mus(x, y, z, 0.017, -0.094, -0.210, 0.025, -0.076, -0.262, 0.0115, 0.0030, 0.0), 0.009); d = une(d, mus(x, y, z, -0.018, -0.090, -0.206, -0.025, -0.080, -0.248, 0.0110, 0.0030, 0.0), 0.009); d = une(d, mus(X, y, z, 0.040, -0.044, -0.166, 0.050, -0.018, -0.206, 0.0110, 0.0030, 0.0), 0.009)
    d = une(d, mus(X, y, z, 0.034, -0.068, -0.168, 0.054, -0.090, -0.180, 0.0090, 0.0028, 0.0), 0.007); d = une(d, mus(X, y, z, 0.050, -0.028, -0.134, 0.074, -0.042, -0.142, 0.0095, 0.0028, 0.0), 0.007)   # las espinas del borde
    d = une(d, laja(X, y, z, 0.070, 0.012, -0.062, 0.022, -0.094, -0.208, 0.84, -0.40, -0.20, 0.0085, 0.0085, 0.020, 0.012), 0.005)   # la laja del costado
    d = une(d, huevo(x, y, z, 0, -0.050, -0.172, 0.030, 0.048, 0.011), 0.012); return d + 0.0016 * fbm(x * 42 + 9, y * 42, z * 42, 3)
@njit(cache=True, fastmath=True)
def gola(x, y, z):
    """La garganta: brasa viva detrás de los dientes."""
    X = abs(x); d = huevo(x, y, z, 0, -0.018, -0.104, 0.0520, 0.0420, 0.0800); d = une(d, huevo(X, y, z, 0.040, -0.034, -0.104, 0.017, 0.040, 0.066), 0.012); d = quita(d, huevo(x, y, z, 0, -0.092, -0.110, 0.0330, 0.0790, 0.0560), 0.014); d = quita(d, huevo(x, y, z, 0.007, -0.030, -0.088, 0.0125, 0.0400, 0.0330), 0.012); d = quita(d, huevo(x, y, z, -0.013, -0.036, -0.124, 0.0100, 0.0380, 0.0190), 0.010)
    d = une(d, mus(x, y, z, 0.002, -0.030, -0.150, -0.004, -0.086, -0.160, 0.0170, 0.0100, 0.003), 0.010); return d + 0.0050 * ruido(x * 34, y * 34, z * 16) + 0.0020 * ruido(x * 80, y * 80, z * 40)
CORONA = [(0.0, -0.045, 0.094), (0.020, -0.020, 0.102), (-0.022, -0.014, 0.102), (0.004, 0.020, 0.106), (0.038, 0.034, 0.100), (-0.036, 0.040, 0.100), (0.0, 0.062, 0.100)] + [(s * x, y, z) for x, y, z in ((0.078, 0.050, 0.052), (0.092, 0.066, 0.020), (0.078, 0.060, -0.014)) for s in (1, -1)]   # de dónde le sale fuego a la cabeza: la frente rajada y detrás de los pómulos
CUERNO = [(0.026, -0.034, 0.070), (0.056, -0.024, 0.090), (0.106, 0.003, 0.108), (0.172, 0.040, 0.104), (0.230, 0.052, 0.124), (0.258, 0.036, 0.180), (0.241, 0.006, 0.243), (0.199, -0.016, 0.288), (0.192, -0.028, 0.324)]
CARA_C = [(0.074, -0.040, 0.0125), (0.092, -0.012, 0.0215), (0.114, 0.030, 0.034), (0.146, 0.080, 0.036), (0.176, 0.108, 0.052), (0.194, 0.108, 0.088), (0.192, 0.092, 0.124)]
FRENTE_C = [(0.017, -0.052, 0.076), (0.023, -0.048, 0.100), (0.037, -0.036, 0.142), (0.052, -0.026, 0.182), (0.050, -0.036, 0.228)]
def _arco(x):
    """La encía de arriba: dónde queda para cada x."""
    return -0.1500 + 25.0 * x * x, -0.0640 + 3.0 * x * x
_QU = np.array([(0.0, -0.1220, -0.1970), (0.0220, -0.0980, -0.1790), (0.0410, -0.0560, -0.1440), (0.0530, -0.0200, -0.1080)])
def dientes():
    """Los colmillos, uno por uno: (lado y lugar, largo, grueso, cuánto se abre, cuánto se dobla). Arriba van con el cráneo, abajo con la mandíbula."""
    J = Junta(); k = 0
    AR = ((-0.0075, 0.027, 0.0074, -0.05, 0.10), (-0.0215, 0.052, 0.0100, -0.12, 0.20), (-0.0345, 0.028, 0.0076, -0.22, 0.05), (-0.0440, 0.040, 0.0080, -0.16, 0.22), (-0.0515, 0.020, 0.0060, -0.25, 0.0), (-0.0575, 0.028, 0.0058, -0.10, 0.15), (-0.0610, 0.015, 0.0048, -0.20, 0.0),
          (0.0065, 0.033, 0.0078, 0.10, 0.05), (0.0190, 0.022, 0.0070, 0.02, 0.10), (0.0310, 0.057, 0.0104, 0.16, 0.22), (0.0430, 0.024, 0.0068, 0.28, 0.02), (0.0505, 0.036, 0.0072, 0.14, 0.18), (0.0565, 0.018, 0.0054, 0.22, 0.0), (0.0605, 0.022, 0.0050, 0.12, 0.10))
    AB = ((-0.12, 0.019, 0.0066, 0.02, 0.08), (-0.36, 0.028, 0.0072, -0.15, 0.10), (-0.64, 0.054, 0.0100, -0.20, 0.24), (-0.92, 0.020, 0.0064, -0.30, 0.05), (-1.16, 0.032, 0.0070, -0.16, 0.15), (-1.46, 0.016, 0.0056, -0.25, 0.0), (-1.78, 0.026, 0.0058, -0.14, 0.10), (-2.12, 0.013, 0.0048, -0.2, 0.0), (-2.46, 0.017, 0.0046, -0.1, 0.0),
          (0.16, 0.024, 0.0068, -0.04, 0.05), (0.42, 0.046, 0.0094, 0.20, 0.20), (0.68, 0.022, 0.0066, 0.05, 0.10), (0.94, 0.036, 0.0078, 0.26, 0.14), (1.22, 0.018, 0.0058, 0.10, 0.0), (1.50, 0.029, 0.0064, 0.22, 0.14), (1.84, 0.015, 0.0050, 0.15, 0.0), (2.22, 0.022, 0.0050, 0.10, 0.1))
    for u, L in ((0, AR), (1, AB)):
        for w, l, r, ab, do in L:
            q = _r1(k * 3.7 + 1); k += 1; sg = 1.0 if w > 0 else -1.0
            if u == 0: y, z = _arco(abs(w)); a = _v(w, y, z); d = _u(_v(ab, -0.16 + 0.20 * q, -1.0)); cu = _v(-0.4 * sg, 0.9, 0)
            else: a = np.array([np.interp(abs(w), np.arange(4), _QU[:, m]) for m in range(3)]) * [sg, 1, 1]; d = _u(_v(ab * 1.2, -0.42 + 0.24 * q, 1.0)); cu = _v(-0.3 * sg, 0.8, 0.2)
            V, N, T, uv = tubo([a - d * 0.010, a + d * l * 0.45 - _u(cu) * l * do * 0.35, a + d * l + _u(cu) * l * do], lambda S: r * (np.maximum(1 - S, 0) ** 0.80 * (1 + 0.18 * np.exp(-(S / 0.12) ** 2)) + 0.03), 8, 9, (0, -1, 0), sec=lambda S, A: (np.cos(A) * 1.12, np.sin(A) * 0.86), des=lambda S, A: 0.10 * (_rs(A * 2.2 + 9 + S * 2, k) - 0.5)); J.suma(V, N, T, uv, var=q, hueso=u)
    return J
def tendones():
    """Las hebras de la comisura: van del pómulo a la mandíbula y se estiran cuando abre."""
    J = Junta()
    for s in (1, -1):
        for i in range(9): t = i / 8; w = _r1(i * 5.3 + s); a = _v(s * (0.0560 + 0.0120 * t), -0.0720 + 0.0720 * t + 0.006 * (w - 0.5), -0.0560 - 0.002 * t); b = _v(s * (0.0350 + 0.0210 * t), -0.0720 + 0.0620 * t, -0.1640 + 0.0460 * t); m = (a + b) / 2 + _v(s * (0.0060 * w - 0.001), 0.010 * w, 0.010 * (w - 0.5)); V, N, T, uv = tubo([a, m, b], lambda S: 0.0022 + (0.0030 + 0.0030 * w) * np.abs(S * 2 - 1) ** 1.8 + 0.0016 * _rs(S * 9, i * 3 + s), 6, 12, (0, 1, 0)); J.suma(V, N, T, uv, var=uv[:, 1], hueso=2)
    # tres tirantes de carne quemada, de quijada a quijada: gruesos en las puntas, un hilo en el medio, ninguno derecho
    for i, (x0, y0, x1, y1, g) in enumerate(((-0.0330, -0.0800, -0.0220, -0.0700, 1.25), (0.0140, -0.0950, 0.0050, -0.0780, 0.85), (0.0400, -0.0700, 0.0300, -0.0560, 1.10))):
        a, b = _v(x0, y0, -0.0560), _v(x1, y1, -0.1720); q = [a, a + (b - a) * 0.34 + _v(0.0060 * (1 if i % 2 else -1), 0.006, 0), a + (b - a) * 0.68 + _v(0.0040 * (-1 if i % 2 else 1), 0.010, 0), b]; V, N, T, uv = tubo(q, lambda S: g * (0.0022 + 0.0085 * np.abs(S * 2 - 1) ** 2.4 + 0.0022 * _rs(S * 11, i * 5.1)), 8, 16, (0, 1, 0), sec=lambda S, A: (np.cos(A) * 0.75, np.sin(A) * 1.35), des=lambda S, A: 0.35 * (_rs(A * 1.9 + S * 7, i + 2.0) - 0.5)); J.suma(V, N, T, uv, var=uv[:, 1], hueso=2)
    return J
def al_mundo(V, N, cen, k=1.0, R=None):
    V = np.asarray(V) * k; return (V if R is None else V @ R.T) + cen, (N if R is None else N @ R.T)
CAB = math.radians(-7)                                                                    # la cara alzada: en la pelea se mira desde arriba
RCAB = rot((1, 0, 0), CAB)
def cabeza_partes(prev=False):
    h = 0.0019 if prev else 0.0012; L = []; ca = lambda n, fn, b, tr, m, c, hu: L.append((n, *malla_sdf(fn, b, h, tr), m, c, hu))
    ca('craneo', craneo, ((-0.130, -0.170, -0.092), (0.130, 0.150, 0.135)), 26000 if prev else 60000, 2, 0.0, 'cabeza'); ca('quijada', quijada, ((-0.104, -0.150, -0.302), (0.104, 0.045, 0.000)), 12000 if prev else 26000, 2, 0.0, 'mandibula'); ca('gola', gola, ((-0.078, -0.110, -0.200), (0.078, 0.036, 0.000)), 5000 if prev else 9000, 7, 1.0, 'cabeza'); return L

# ------------------------------------------------------------------ las manos: palma de piedra, tres dedos, un pulgar y garras de hoz (la derecha que cuelga: dedos a -Z, la palma a +Y, el pulgar a +X)
DEDOS = ['pulgar', 'indice', 'medio', 'anular']
BASE_D = [(0.036, 0.004, -0.040), (0.047, -0.004, -0.122), (0.002, -0.010, -0.130), (-0.043, -0.002, -0.116)]
LAR_D = [(0.058, 0.044, 0.215), (0.078, 0.060, 0.255), (0.084, 0.064, 0.290), (0.072, 0.054, 0.220)]
def marco_mano(f_, palma):
    """Columnas X (pulgar), Y (palma) y Z (hacia el codo) de una mano que apunta a f_ con la palma hacia `palma`."""
    z = -_u(f_); y = np.asarray(palma, float); y = _u(y - z * (y @ z)); return np.stack([np.cross(y, z), y, z], 1)
def dedos(dobla, abre):
    """Cuatro dedos x 4 puntos (base, nudillo, raíz de la garra y su punta) y hacia dónde se cierra cada uno."""
    J = np.zeros((4, 4, 3)); D = np.zeros((4, 3))
    for i in range(4):
        p = _v(*BASE_D[i]); J[i, 0] = p; q = math.radians(abre[i]); lado = _v(math.sin(q), 0, -math.cos(q)) if i else _u(_v(0.80, -0.30, -0.62)); ci = _v(0, 1, 0) if i else _u(_v(-0.35, 0.85, -0.55)); ci = _u(ci - lado * (ci @ lado)); an = 0.0
        for k in range(3): an += math.radians(dobla[i][k]); v = lado * math.cos(an) + ci * math.sin(an); p = p + v * LAR_D[i][k]; J[i, k + 1] = p
        D[i] = ci * math.cos(an) - lado * math.sin(an)
    return J, D
def campo_mano(J, A, sd):
    """`A`: hacia dónde queda el codo, visto desde la mano."""
    J = J.copy(); ax, ay, az = (float(q) * 0.10 for q in _u(A))
    @njit(fastmath=True)
    def mano(x, y, z):
        d = mus(x, y, z, ax, ay, az, 0.0, 0.004, -0.014, 0.036, 0.040, 0.004)
        for i in range(1, 4): b = J[i, 0]; d = une(d, mus(x, y, z, b[0] * 0.42, 0.004, -0.024, b[0], b[1] + 0.004, b[2], 0.030, 0.0235, 0.004), 0.016)
        d = une(d, mus(x, y, z, 0.018, 0.004, -0.018, J[0, 0, 0], J[0, 0, 1], J[0, 0, 2], 0.030, 0.026, 0.002), 0.016)
        for i in range(1, 4): b = J[i, 0]; d = une(d, mus(x, y, z, b[0] * 0.5, -0.026, -0.020, b[0], b[1] - 0.020, b[2] + 0.012, 0.007, 0.009, 0.0), 0.010)
        for i in range(4):
            g = (1.10, 1.0, 1.06, 0.94)[i]
            for k in range(2):
                a, b = J[i, k], J[i, k + 1]; e = mus(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], (0.0215, 0.0185)[k] * g, (0.0185, 0.0170)[k] * g, 0.0024); d = une(d, e, 0.010)
                d = une(d, huevo(x, y, z, a[0], a[1] - 0.006, a[2], (0.0275, 0.0225)[k] * g, (0.0255, 0.0215)[k] * g, (0.0255, 0.0215)[k] * g), 0.010)
            b = J[i, 2]; d = une(d, huevo(x, y, z, b[0], b[1] - 0.004, b[2], 0.0215 * g, 0.0205 * g, 0.0205 * g), 0.008)
        return d + 0.0022 * fbm(x * 30 + sd, y * 30, z * 30, 3)
    return mano
MANO = dict(f=(-0.14, -0.46, -0.88), palma=(0.55, 0.72, -0.40), dobla=[(8, 14, 16), (6, 26, 20), (4, 28, 20), (8, 28, 22)], abre=(0, 13, 0, -15))
KM = 1.24                                                                                # las garras son lo que se lee de lejos
def mano_partes(l, prev=False):
    """La mano de ese lado ya en su lugar: la malla de piedra, las garras y sus puntos (dedo x 4)."""
    s = 1 if l == 'i' else -1; w = P['mano'] * [-1, 1, 1]; e = P['codo'] * [-1, 1, 1]; R_ = marco_mano(MANO['f'], MANO['palma']); J, D = dedos(MANO['dobla'], MANO['abre']); A = R_.T @ (e - w); h = 0.0034 if prev else 0.0022; fn = campo_mano(J, A, 0.0 if s > 0 else 3.7); q = np.concatenate([J[:, :3].reshape(-1, 3), (_u(A) * 0.10)[None], np.zeros((1, 3))]); V, N, T = malla_sdf(fn, (q.min(0) - 0.055, q.max(0) + 0.055), h, 14000 if prev else 40000); G = Junta()
    for i in range(4):
        d = _u(J[i, 3] - J[i, 2]); vv = tubo_garra = garra(J[i, 2] - d * 0.012, d, D[i], LAR_D[i][2], (0.0230, 0.0240, 0.0262, 0.0218)[i], 62, dado=i * 1.7 + (0 if s > 0 else 5), filas=16 if prev else 26, lados=12); G.suma(*vv[:3], vv[3], calor=1.0, var=_r1(i * 3.3 + s), hueso=i, raiz=J[i, 2])
    m = np.array([-1.0 if s > 0 else 1.0, 1, 1]); pon = lambda X: (X * KM @ R_.T + w) * m; V, N = pon(V), (N @ R_.T) * m; T = T[:, ::-1] if s > 0 else T; g = G.pieza('garras_' + l, 3); g.V, g.N = pon(g.V), (g.N @ R_.T) * m; g.T = g.T[:, ::-1] if s > 0 else g.T; return (V, N, T), g, pon(J), (D @ R_.T) * m
# ------------------------------------------------------------------ los pies: tres dedos con garra y un espolón
DEDO_P = [(-0.46, 0.082, 0.105), (0.02, 0.094, 0.120), (0.50, 0.080, 0.100)]
KP = 1.22
def campo_pie(sd):
    b = P['bola']; c = P['corvejon']; Q = np.array([[b[0] + math.sin(a) * l, b[1] - 0.030 - math.cos(a) * l, 0.040] for a, l, g in DEDO_P]); b0, b1, b2 = (float(q) for q in b); c0, c1, c2 = (float(q) for q in c)
    @njit(fastmath=True)
    def pie(x, y, z):
        d = huevo(x, y, z, b0, b1 - 0.004, b2 - 0.012, 0.058, 0.060, 0.042); d = une(d, mus(x, y, z, c0 + (b0 - c0) * 0.55, c1 + (b1 - c1) * 0.55, c2 + (b2 - c2) * 0.55, b0, b1 + 0.010, b2 + 0.012, 0.034, 0.044, 0.004), 0.030)
        for i in range(3): q = Q[i]; d = une(d, mus(x, y, z, b0 + (q[0] - b0) * 0.3, b1 - 0.010, b2 - 0.010, q[0], q[1], q[2], 0.034, 0.024, 0.004), 0.016); d = une(d, huevo(x, y, z, q[0], q[1], q[2] + 0.004, 0.0270, 0.0270, 0.0260), 0.010); d = une(d, mus(x, y, z, b0 + (q[0] - b0) * 0.5, b1 - 0.022, b2 + 0.014, q[0], q[1] + 0.010, q[2] + 0.018, 0.010, 0.011, 0.0), 0.010)
        d = max(d, 0.004 - z); return d + 0.0024 * fbm(x * 26 + sd, y * 26, z * 26, 3)
    e = 1 / KP
    @njit(fastmath=True)
    def grande(x, y, z): return pie(b0 + (x - b0) * e, b1 + (y - b1) * e, z * e) * KP
    return grande, (Q - [b0, b1, 0]) * KP + [b0, b1, 0]
def pie_partes(l, prev=False):
    s = 1 if l == 'i' else -1; fn, Q = campo_pie(0.0 if s > 0 else 4.4); b = P['bola']; V, N, T = malla_sdf(fn, ((b[0] - 0.16, b[1] - 0.24, -0.02), (b[0] + 0.16, b[1] + 0.16, 0.32)), 0.0048 if prev else 0.0032, 7000 if prev else 18000); G = Junta()
    for i, (a, le, g) in enumerate(DEDO_P): vv = garra(Q[i] + [0, 0, 0.007], (math.sin(a) * 0.9, -math.cos(a) * 0.9, 0.16), (0, 0, -1), g * KP, 0.0195 * KP, 58, dado=i * 2.1 + s, filas=14, lados=10, hoja=1.3); G.suma(*vv[:3], vv[3], calor=0.55, var=_r1(i * 5.1 + s))
    vv = garra(b + [0, 0.066, 0.092], (0, 0.80, 0.35), (0, 0.2, -1), 0.110, 0.0205, 62, dado=9.0 + s, filas=12, lados=10, hoja=1.3); G.suma(*vv[:3], vv[3], calor=0.45, var=0.4); m = np.array([float(s), 1, 1]); g = G.pieza('unas_' + l, 3); g.V, g.N = g.V * m, g.N * m; g.T = g.T if s > 0 else g.T[:, ::-1]; return (V * m, N * m, T if s > 0 else T[:, ::-1]), g
# ------------------------------------------------------------------ las púas
def puas():
    """(raíz, hacia dónde, largo, radio, hueso). La espalda, los hombros, los codos, los antebrazos, la cadera, las rodillas y los corvejones."""
    L = []
    for s in (1, -1):
        l = 'i' if s > 0 else 'd'; k = 0.0 if s > 0 else 0.35
        for x, y, z, dx, dy, dz, la, r in ((0.085, 0.135, 1.815, 0.10, 0.35, 0.95, 0.105, 0.021), (0.160, 0.140, 1.800, 0.22, 0.42, 0.92, 0.150, 0.025), (0.245, 0.135, 1.785, 0.34, 0.45, 0.90, 0.175, 0.028), (0.325, 0.120, 1.775, 0.50, 0.42, 0.85, 0.135, 0.025)): L.append(((s * x, y, z), (s * dx, dy, dz), la * (1 + 0.25 * math.sin(x * 40 + k * 9)), r, 'pecho', (0, -0.4, 1)))
        h, c, m = (P[q] * [s, 1, 1] for q in ('hombro', 'codo', 'mano'))
        L += [(h + [s * 0.115, 0.045, 0.060], (s * 0.75, 0.30, 0.65), 0.110, 0.024, 'brazo_' + l, (0, 0, 1)), (h + [s * 0.140, 0.080, -0.020], (s * 0.85, 0.45, 0.30), 0.075, 0.020, 'brazo_' + l, (0, 0, 1))]
        L += [(c + [s * 0.012, 0.050, 0.004], (s * 0.25, 0.85, 0.50), 0.170, 0.026, 'ante_' + l, (0, 0, 1)), (c + [s * 0.030, 0.040, -0.045], (s * 0.45, 0.80, 0.10), 0.085, 0.019, 'ante_' + l, (0, 0, 1))]
        for t, la, r in ((0.34, 0.165, 0.021), (0.54, 0.115, 0.018), (0.74, 0.070, 0.014)): q = c + (m - c) * t; L.append((q + [s * 0.040, 0.020, 0.018], (s * 0.62, 0.62, 0.55), la, r, 'ante_' + l, (0, 0.2, 1)))
        L += [((s * 0.186, 0.050, 1.085), (s * 0.62, -0.10, 0.80), 0.120, 0.022, 'pelvis', (0, 0, 1)), ((s * 0.190, 0.105, 1.065), (s * 0.75, 0.30, 0.62), 0.085, 0.019, 'pelvis', (0, 0, 1)), ((s * 0.130, -0.005, 1.060), (s * 0.35, -0.60, 0.72), 0.070, 0.016, 'pelvis', (0, 0, 1))]
        r_, co = P['rodilla'] * [s, 1, 1], P['corvejon'] * [s, 1, 1]; L += [(r_ + [0, -0.040, 0.030], (s * 0.10, -0.75, 0.70), 0.120, 0.024, 'pierna_' + l, (0, 0, 1)), (r_ + [s * 0.045, -0.010, 0.060], (s * 0.75, -0.30, 0.60), 0.075, 0.018, 'muslo_' + l, (0, 0, 1)), (co + [0, 0.036, 0.016], (0, 0.80, 0.55), 0.125, 0.020, 'pierna_' + l, (0, 0, 1)), (P['cadera'] * [s, 1, 1] + [s * 0.105, 0.0, -0.060], (s * 0.85, 0.10, 0.50), 0.080, 0.019, 'muslo_' + l, (0, 0, 1))]
    for i in range(8): t = i / 7; L.append(((0.006 * math.sin(i * 2.3), 0.200 + 0.030 * math.sin(t * 3.1) - 0.010 * t, 1.800 - 0.680 * t), (0.10 * math.sin(i * 5.1), 0.88, 0.62 - 0.25 * t), 0.150 - 0.085 * t, 0.026 - 0.009 * t, 'pecho' if t < 0.62 else 'lomo', (0, 0, 1)))
    return L
# ------------------------------------------------------------------ las alas: huesos de carbón y una membrana quemada hecha encaje
ALA_D = [[(0.800, 0.320, 2.480), (1.090, 0.360, 2.390), (1.330, 0.420, 2.030), (1.420, 0.470, 1.500)], [(0.800, 0.320, 2.480), (0.970, 0.420, 2.150), (1.110, 0.500, 1.690), (1.130, 0.550, 1.140)], [(0.800, 0.320, 2.480), (0.860, 0.440, 2.080), (0.860, 0.545, 1.560), (0.790, 0.575, 0.960)]]   # los tres dedos, de afuera hacia adentro
ALA_B = [(0.470, 0.440, 1.985), (0.420, 0.440, 1.660), (0.345, 0.395, 1.330), (0.280, 0.330, 1.010)]     # el borde que cae pegado a la espalda, desde el codo
NC, NF = 7, 5                                                                            # nodos de la membrana: columnas (0 el borde de la espalda, 2, 4 y 6 los dedos) y filas
_CA_ = [curva(q, 60) for q in (ALA_B, ALA_D[2], ALA_D[1], ALA_D[0])]
def tela_ala(c, v):
    """Un punto de la membrana: c de 0 (la espalda) a 6 (el dedo de afuera), v de 0 (el brazo) a 1 (las puntas)."""
    c, v = np.asarray(c, float), np.asarray(v, float); j = np.clip(np.floor(c / 2).astype(int), 0, 2); u = c / 2 - j; X = np.stack(_CA_); t = v * 60; i = np.clip(np.floor(t).astype(int), 0, 59); w = (t - i)[..., None]; A = X[j, i] * (1 - w) + X[j, i + 1] * w; B = X[j + 1, i] * (1 - w) + X[j + 1, i + 1] * w; S = A * (1 - u[..., None]) + B * u[..., None]
    return S + (np.sin(np.pi * u) * np.sin(np.pi * np.clip(v, 0, 1) ** 0.8) * np.array([0.050, 0.075, 0.065])[j])[..., None] * _v(0.10, 0.95, -0.28)
def membrana(l, prev=False):
    s = 1 if l == 'i' else -1; nu, nv = (12, 26) if prev else (18, 40); Vs, Ts, Cs, Us, Va = [], [], [], [], []; n = 0
    for j in range(3):
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing='ij'); fe = 1 - (0.20, 0.24, 0.26)[j] * (4 * u * (1 - u)) ** 0.8; vv = v * fe; c = 2 * j + 2 * u; X = tela_ala(c, vv); w = 0.0055 * np.sin(u * 23 + v * 5 + j) * np.sin(np.pi * u) * np.sqrt(v); X = X + w[..., None] * _v(0.1, 0.95, -0.28); m = nv + 1; q = np.arange((nu + 1) * m).reshape(nu + 1, m); T = np.concatenate([np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3)])
        Vs.append(X.reshape(-1, 3)); Ts.append(T + n); n += (nu + 1) * m; Cs.append(np.stack([c.ravel(), vv.ravel()], 1)); Us.append(np.stack([c.ravel() * 0.17, vv.ravel() * 1.25], 1)); Va.append(np.maximum(v.ravel(), 0.0))
    V, T, C, U, W = np.concatenate(Vs), np.concatenate(Ts).astype(np.int32), np.concatenate(Cs), np.concatenate(Us), np.concatenate(Va); V = V * [s, 1, 1]; p = Pieza('membrana_' + l, V, f.normales_malla(V, T), T, 5, uv=U, var=W, calor=0.5 + 0.5 * np.abs(np.cos(np.pi * C[:, 0] / 2))); p.C = C; p.curva = np.abs(1 - np.mod(C[:, 0], 2)); return p
_AH = [curva([P['ala'], (0.285, 0.335, 1.800), P['alac']], 6), curva([P['alac'], (0.640, 0.420, 2.230), P['alam']], 6)] + [curva(q, 8) for q in ALA_D]
_AL = np.array([[*q[i], *q[i + 1], *(((0.052, 0.036), (0.038, 0.027), (0.0225, 0.0045), (0.0205, 0.0042), (0.0205, 0.0042))[k][0] + (((0.052, 0.036), (0.038, 0.027), (0.0225, 0.0045), (0.0205, 0.0042), (0.0205, 0.0042))[k][1] - ((0.052, 0.036), (0.038, 0.027), (0.0225, 0.0045), (0.0205, 0.0042), (0.0205, 0.0042))[k][0]) * (i + e) / (len(q) - 1) for e in (0, 1))] for k, q in enumerate(_AH) for i in range(len(q) - 1)])
@njit(fastmath=True)
def hueso_ala(x, y, z, sd):
    d = 9.0
    for i in range(_AL.shape[0]): q = _AL[i]; d = une(d, mus(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], 0.0), 0.012)
    for p in (_P1, _P2): d = une(d, huevo(x, y, z, p[0], p[1], p[2], p[3], p[3] * 0.95, p[3] * 1.1), 0.020)
    return d * 0.94 + 0.0040 * fbm(x * 19 + sd, y * 19, z * 19, 3)
_P1 = (float(P['alac'][0]), float(P['alac'][1]), float(P['alac'][2]), 0.046); _P2 = (float(P['alam'][0]), float(P['alam'][1]), float(P['alam'][2]), 0.040)
@njit(fastmath=True)
def ala_i(x, y, z): return hueso_ala(x, y, z, 0.0)
@njit(fastmath=True)
def ala_d(x, y, z): return hueso_ala(-x, y, z, 6.6)
def puas_ala():
    """Las espinas del ala (del lado izquierdo): (raíz, hacia, largo, radio, hueso, dobla hacia)."""
    w = P['alam']; e = P['alac']; L = [(w + [-0.010, -0.010, 0.020], (-0.35, -0.55, 0.80), 0.190, 0.022, 'mu', (0, -0.8, -0.8)), (w + [0.020, 0.010, 0.022], (0.10, 0.05, 1.0), 0.150, 0.018, 'mu', (0, 0, 1)), (w + [0.060, 0.010, 0.010], (0.45, 0.10, 0.90), 0.120, 0.016, 'mu', (0, 0, 1)), (e + [-0.010, 0.030, 0.010], (-0.20, 0.75, 0.65), 0.120, 0.021, 'an', (0, 0, 1))]
    for t, la in ((0.30, 0.090), (0.52, 0.110), (0.74, 0.130)): q = e + (w - e) * t; L.append((q + [-0.006, -0.012, 0.012], (-0.62, -0.10, 0.78), la, 0.015, 'an', (0, 0, 1)))
    for t, la in ((10, 0.080), (22, 0.065), (34, 0.050)): q = _CA_[3][t]; L.append((q, (0.60, 0.05, 0.80), la, 0.011, 'd1' if t < 20 else 'd1b', (0, 0, 1)))
    return L
# ------------------------------------------------------------------ las cadenas de los sellos
ESL_L, ESL_W, ESL_R = 0.122, 0.078, 0.0148; PASO_E = ESL_L - 2 * ESL_R - 0.004                 # largo, ancho y grueso del hierro de un eslabón, y cuánto avanza cada uno
def eslabon(dado=0.0, lados=8, vueltas=24):
    """Un eslabón a lo largo de Z, acostado en el plano XZ, golpeado a martillo."""
    r = ESL_W / 2 - ESL_R; h = ESL_L / 2 - ESL_R - r; per = 4 * h + 2 * math.pi * r; V, U = [], []
    for j in range(vueltas):
        s = (j / vueltas) * per
        if s < 2 * h: c, t = _v(r, 0, -h + s), _v(0, 0, 1); n = _v(1, 0, 0)
        elif s < 2 * h + math.pi * r: a = (s - 2 * h) / r; c, t, n = _v(r * math.cos(a), 0, h + r * math.sin(a)), _v(-math.sin(a), 0, math.cos(a)), _v(math.cos(a), 0, math.sin(a))
        elif s < 4 * h + math.pi * r: q = s - 2 * h - math.pi * r; c, t, n = _v(-r, 0, h - q), _v(0, 0, -1), _v(-1, 0, 0)
        else: a = math.pi + (s - 4 * h - math.pi * r) / r; c, t, n = _v(r * math.cos(a), 0, -h + r * math.sin(a)), _v(-math.sin(a), 0, math.cos(a)), _v(math.cos(a), 0, math.sin(a))
        g = ESL_R * (1 + 0.14 * (_r1(j * 1.7 + dado) - 0.5))
        for m in range(lados): e = 2 * math.pi * m / lados + 0.3; k = g * (1 + 0.10 * (_r1(j * 3.1 + m * 7.7 + dado) - 0.5)); V.append(c + n * math.cos(e) * k + _v(0, 1, 0) * math.sin(e) * k); U.append((0.5 + 0.5 * math.cos(e), j / vueltas))
    T = []
    for j in range(vueltas):
        for m in range(lados): a, b, c, d = j * lados + m, ((j + 1) % vueltas) * lados + m, ((j + 1) % vueltas) * lados + (m + 1) % lados, j * lados + (m + 1) % lados; T += [(a, c, b), (a, d, c)]
    V, T = np.array(V), np.array(T, np.int32); N = f.normales_malla(V, T)
    if (N * (V - V.mean(0))).sum() < 0: T = T[:, ::-1]; N = -N
    return V, N, T, np.array(U)
CADENAS = {'lazo': dict(n=10, a=_v(-0.175, -0.050, 1.055), b=_v(0.330, -0.100, 0.800)), 'cola': dict(n=11, a=_v(-0.200, 0.010, 1.050)), 'muneca_i': dict(n=13), 'muneca_d': dict(n=5)}
# ------------------------------------------------------------------ el aro de fuego
ARO_C, ARO_R = _v(0, -0.070, 2.190), 0.275
def aro():
    """La mecha del aro: un hilo que se engorda y se adelgaza y dos hebras rotas que se le enroscan. Lo que se ve es el fuego que nace de ahí (las lenguas, en ozmaren.ts). Donde se apaga, la mecha se corta."""
    n, m = 176, 6; V, U, W, T = [], [], [], []
    for h, (gr, an, vu, fa) in enumerate(((0.0062, 0.0, 0, 0.0), (0.0030, 0.0140, 7, 0.7), (0.0026, 0.0190, 11, 2.9))):
        b = len(V)
        for i in range(n + 1):
            a = 2 * math.pi * i / n; c, d = math.sin(a), math.cos(a); on = an * (0.55 + 0.45 * math.sin(a * 4 + fa) * math.sin(a * 3 + 1.3 * fa)); r = ARO_R * (1 + 0.010 * math.sin(a * 5 + 1) + 0.007 * math.sin(a * 13) + 0.004 * math.sin(a * 29 + 2)) + on * math.cos(vu * a + fa); y = on * math.sin(vu * a + fa) + 0.004 * math.sin(a * 6 + 0.4); g = gr * max(0.18, 0.62 + 0.52 * math.sin(a * 7 + 2 + fa) * math.sin(a * 3 + fa) + 0.30 * math.sin(a * 17 + fa * 3) * math.sin(a * 2 + 1))
            for k in range(m): e = 2 * math.pi * k / m; V.append(ARO_C + _v(c * (r + g * math.cos(e)), y + g * math.sin(e), d * (r + g * math.cos(e)))); U.append((i / n, k / m)); W.append(h / 2)
        for i in range(n):
            for k in range(m): a, q, c, d = i * m + k, (i + 1) * m + k, (i + 1) * m + (k + 1) % m, i * m + (k + 1) % m; T += [(b + a, b + q, b + c), (b + a, b + c, b + d)]
    V, T = np.array(V), np.array(T, np.int32); return Pieza('aro', V, f.normales_malla(V, T), T, 8, uv=np.array(U), calor=np.ones(len(V)), var=np.array(W))

# ------------------------------------------------------------------ la piel: las placas de carbón, con sus rajas hundidas donde la materia las enciende
@njit(parallel=True, fastmath=True)
def _piel(G, V, N, m, la, ho, al, it, pl, tal, inc):
    D = np.zeros(len(V)); E = np.zeros(len(V)); L = np.zeros(len(V))
    for i in prange(len(V)):
        d = ta = 0.0; e = li = 0.0
        for n in range(it):
            e, q, li, rx, ry, rz, a, b, c = raja(G, m, V[i, 0] + N[i, 0] * d, V[i, 1] + N[i, 1] * d, V[i, 2] + N[i, 2] * d, N[i, 0], N[i, 1], N[i, 2])
            if n == 0: u = ru(G, a * 1.5 + 0.31, b * 1.5 + 0.17, c * 0.60 + 0.43); v = ru(G, a * 3.3 + 0.63, b * 3.3 + 0.29, c * 1.25 + 0.11); ta = ((u[2] * u[2] - 0.22) * tal + (v[2] * v[2] - 0.22) * tal * 0.45) * (1 - la[i]) * pl[i]
            w = 0.0024 + 0.0070 * li; g = f.suave(w * 1.7, w * 0.25, e); k = (1 - la[i]) * pl[i]; t0, t1, t2 = q * 91.7, q * 37.3, q * 13.9; ti = rx * (t0 - math.floor(t0) - 0.5) + ry * (t1 - math.floor(t1) - 0.5) + rz * (t2 - math.floor(t2) - 0.5); d = ta + k * ((q - 0.5) * al + ti * inc - g * ho * (0.30 + 1.0 * li))
        h = ru(G, V[i, 0] * 9.0, V[i, 1] * 9.0, V[i, 2] * 9.0); D[i] = d + (h[0] - 0.5) * 0.0045 * (1 - la[i] * 0.6) * (0.3 + 0.7 * pl[i]); E[i] = e; L[i] = li
    return D, E, L
def piel(nombre, V, N, T, mat, tris, lava=None, calor=None, var=None, hondo=0.0085, alza=0.0060, placas=None, talla=0.030, inclina=0.20, **k):
    """De la masa lisa a la piedra partida: hunde las rajas, alza cada placa y simplifica. `lava(V)`: dónde está abierto (0 a 1), `var(V)`: cuán cerca del horno queda."""
    import fast_simplification as fs; la = np.zeros(len(V)) if lava is None else lava(V); D, E, L = _piel(RU, V, N, mat, la, hondo, alza, 3, np.ones(len(V)) if placas is None else placas(V), talla, inclina); W = V + N * D[:, None]; n0 = len(T)
    if tris and n0 > tris: W, T = fs.simplify(W.astype(np.float32), T.astype(np.int32), 1 - tris / n0, agg=3); W = W.astype(np.float64); T = T.astype(np.int32)
    u = np.unique(T); ix = np.full(len(W), -1); ix[u] = np.arange(len(u)); W = W[u]; T = ix[T].astype(np.int32); p = Pieza(nombre, W, f.normales_malla(W, T), T, mat, **k); p.calor = np.zeros(len(W)) if calor is None else np.clip(calor(W), 0, 1); p.var = np.full(len(W), 0.5) if var is None else np.clip(var(W), 0, 1); return p
@njit(parallel=True, fastmath=True)
def _cuales(G, V, m):
    E = np.empty(len(V)); I = np.empty(len(V), np.int64)
    for i in prange(len(V)):
        zo, se, s, of, a, b, c, _ = local(G, m, V[i, 0], V[i, 1], V[i, 2]); M = ME[zo]; X, Y, Z = a * M[0] + of, b * M[1] + of, c * M[2] + of; E[i] = min(placa(X, Y, Z)[0] * 3.0 / (M[0] + M[1] + M[2]), se)
        bx, by, bz = int(math.floor(X - 0.5)), int(math.floor(Y - 0.5)), int(math.floor(Z - 0.5)); q = 9.0
        for k in range(8):
            cx, cy, cz = bx + (k & 1), by + ((k >> 1) & 1), bz + (k >> 2); h = int(_H(cx + 4096, cy + 4096, cz + 4096)); d = (cx + 0.5 + ((h & 1023) / 1023.0 - 0.5) * JI - X) ** 2 + (cy + 0.5 + (((h >> 10) & 1023) / 1023.0 - 0.5) * JI - Y) ** 2 + (cz + 0.5 + (((h >> 20) & 1023) / 1023.0 - 0.5) * JI - Z) ** 2
            if d < q: q = d; I[i] = ((cx + 4096) << 26) + ((cy + 4096) << 13) + cz + 4096 + (zo << 40) + ((1 << 45) if s < 0 else 0)
    return E, I
def pesos_placa(p, tramos, k, m, duro=2.2, raja_=(0.0008, 0.0060)):
    """Cada placa se mueve entera (los pesos de su medio) y lo que se estira es la raja: así se ve la lava cuando dobla."""
    import exportar as ex; h0, w0 = ex.pesos_tramos(p.V, tramos, k); E, I = _cuales(RU, p.V, m); _, inv = np.unique(I, return_inverse=True); n = inv.max() + 1; c = np.zeros((n, 3)); np.add.at(c, inv, p.V); c /= np.bincount(inv, minlength=n)[:, None]
    # una celda puede tocar dos partes separadas del cuerpo: se parte por cercanía a su medio
    lejos = np.linalg.norm(p.V - c[inv], axis=1) > 0.130; h1, w1 = ex.pesos_tramos(c, tramos, k * 0.75); w1 = w1 ** duro; w1 /= w1.sum(1, keepdims=True); t = _s(raja_[0], raja_[1], E) * (~lejos); H = np.concatenate([h0, h1[inv]], 1); W = np.concatenate([w0 * (1 - t[:, None]), w1[inv] * t[:, None]], 1)
    # junta los que son del mismo hueso y se queda con los cuatro más fuertes
    nh = int(H.max()) + 1; M = np.zeros((len(H), nh)); np.add.at(M, (np.repeat(np.arange(len(H)), H.shape[1]), H.ravel()), W.ravel()); o = np.argsort(-M, 1)[:, :4]; w = np.take_along_axis(M, o, 1); w = np.where(w < 0.02, 0, w); return np.where(w > 0, o, 0), w / w.sum(1, keepdims=True)
# ------------------------------------------------------------------ todo junto
FUEGO = _v(0, -0.10, 1.385)
@njit(parallel=True, fastmath=True)
def _costado(V):
    o = np.empty(len(V))
    for i in prange(len(V)):
        x, y, z = V[i, 0], V[i, 1], V[i, 2]; o[i] = 0.0
        if 1.12 < z < 1.70 and y < 0.16: s, k, a = costilla(x, y, z); pe, ju = pechos(x, y, z); o[i] = f.suave(0.10, 0.30, a) * f.suave(2.2, 1.6, a) * f.suave(-0.030, 0.004, pe) if 0 <= k <= 6 else 0.0
    return o
def cerca_horno(V):
    """Cuánto se encienden las rajas del tronco: 0,5 parejo, menos en las costillas (van enteras y negras), más en el cuello y la raja del vientre."""
    d = np.linalg.norm((V - FUEGO) * [1.0, 0.8, 0.62], axis=1); vi = np.exp(-(V[:, 0] / 0.05) ** 2) * _s(0.02, -0.02, V[:, 1]) * _s(0.90, 1.0, V[:, 2]) * _s(1.28, 1.16, V[:, 2]); return np.clip(0.5 - 0.46 * _costado(V) + 0.22 * np.exp(-(d / 0.16) ** 2) + 0.40 * vi, 0, 1)
def armar(prev=True):
    L = []; h = 0.0068 if prev else 0.0042; K = 0.40 if prev else 0.74; nt = lambda n: int(n * K)
    V, N, T = malla_sdf(torso, ((-0.50, -0.30, 0.82), (0.50, 0.40, 2.05)), h); L.append(piel('torso', V, N, T, 0, nt(78000), lava_torso, lava_torso, cerca_horno, placas=lambda V: 1 - 0.96 * _costado(V), hueso='pecho'))
    for l, fb, fp, s in (('i', brazo_i, pierna_i, 1), ('d', brazo_d, pierna_d, -1)):
        V, N, T = malla_sdf(fb, ((min(s * 0.24, s * 0.86), -0.26, 0.98), (max(s * 0.24, s * 0.86), 0.38, 1.96)), h); L.append(piel('brazo_' + l, V, N, T, 1, nt(30000), hueso='brazo_' + l)); V, N, T = malla_sdf(fp, ((min(s * 0.0, s * 0.44), -0.30, 0.0), (max(s * 0.0, s * 0.44), 0.36, 1.14)), h); L.append(piel('pierna_' + l, V, N, T, 1, nt(30000), hueso='muslo_' + l))
        (V, N, T), g, J, D = mano_partes(l, prev); L += [piel('mano_' + l, V, N, T, 2, nt(22000), talla=0.007, inclina=0.10, hondo=0.0050, alza=0.0030, var=lambda V, J=J: 0.5 + 0.35 * np.exp(-(np.linalg.norm(V - (J[1, 0] + J[2, 0] + J[3, 0]) / 3, axis=1) / 0.075) ** 2), hueso='mano_' + l), g]; L[-2].J, L[-2].D = J, D
        (V, N, T), g = pie_partes(l, prev); L += [piel('pie_' + l, V, N, T, 2, nt(11000), talla=0.009, inclina=0.10, hondo=0.0050, alza=0.0030, hueso='pie_' + l), g]
        fa = ala_i if s > 0 else ala_d; V, N, T = malla_sdf(fa, ((min(s * 0.04, s * 1.50), 0.10, 0.90), (max(s * 0.04, s * 1.50), 0.66, 2.60)), 0.0062 if prev else 0.0046); L.append(piel('ala_' + l, V, N, T, 10, nt(17000), talla=0.010, inclina=0.10, hondo=0.0045, alza=0.0030, hueso='ala_' + l)); L.append(membrana(l, prev))
    for n, V, N, T, m, c, hu in cabeza_partes(prev):
        V, N = al_mundo(V, N, P['cabeza'], KC, RCAB)
        if m == 2: L.append(piel(n, V, N, T, 2, nt(34000 if n == 'craneo' else 15000), talla=0.005, inclina=0.08, hondo=0.0040, alza=0.0022, hueso=hu, var=lambda V: 0.24 + 0.30 * np.exp(-(np.linalg.norm((V - cz(0, -0.02, -0.10)) * [1, 1, 1], axis=1) / 0.085) ** 2)))
        else: L.append(Pieza(n, V, N, T, m, calor=np.ones(len(V)), hueso=hu))
    for J, n, m in ((dientes(), 'dientes', 4), (tendones(), 'tendones', 7)): p = J.pieza(n, m); p.V, p.N = al_mundo(p.V, p.N, P['cabeza'], KC, RCAB); L.append(p)
    J = Junta()
    for s in (1, -1):
        for pts, r, an, dd, ca in ((CUERNO, 0.0295, 22, 1.0, 0.35), (CARA_C, 0.0165, 11, 2.0, 0.40), (FRENTE_C, 0.0150, 8, 3.0, 0.40)): vv = cuerno([(s * x, y, z) for x, y, z in pts], r, 0.0010, an, filas=an * (5 if prev else 8), lados=10 if prev else 16, dado=dd + s * 0.7, ref=(0, 0, 1) if an > 9 else (0, 1, 0)); J.suma(*vv[:3], vv[3], calor=ca * (1 - vv[3][:, 1]) ** 1.5, var=_r1(dd + s))
    p = J.pieza('cuernos', 11, hueso='cabeza'); p.V, p.N = al_mundo(p.V, p.N, P['cabeza'], KC, RCAB); L.append(p); J = Junta(); QU = {}
    for k, (q, d, la, r, hu, ha) in enumerate(puas()): vv = pua(q, d, la, r, k * 1.3, hacia=ha, filas=6 if prev else 9); J.suma(*vv[:3], vv[3], calor=0.30 * (1 - vv[3][:, 1]) ** 2, var=_r1(k * 1.9), hueso=QU.setdefault(hu, len(QU)))
    p = J.pieza('puas', 3); p.de = {v: k for k, v in QU.items()}; L.append(p)
    for l, s in (('i', 1), ('d', -1)):
        J = Junta(); QA = {}
        for k, (q, d, la, r, hu, ha) in enumerate(puas_ala()): m = np.array([s, 1, 1]); vv = pua(q * m, np.array(d) * m, la, r, k * 2.3 + s, dobla=0.42 if k == 0 else 0.20, hacia=ha, filas=7 if prev else 11); J.suma(*vv[:3], vv[3], calor=0.25 * (1 - vv[3][:, 1]) ** 2, var=_r1(k * 2.9 + s), hueso=QA.setdefault(hu, len(QA)))
        p = J.pieza('puas_ala_' + l, 3); p.de = {v: k for k, v in QA.items()}; L.append(p)
    L.append(aro()); return L
def ojos():
    """Dos brasas en el fondo de las cuencas, alzadas hacia afuera."""
    J = Junta()
    for s in (1, -1):
        th, ph = np.meshgrid(np.linspace(0, math.pi, 11), np.arange(18) / 18 * 2 * math.pi, indexing='ij'); e = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], -1).reshape(-1, 3); q = np.arange(11 * 18).reshape(11, 18); r = np.roll(q, -1, 1); T = np.concatenate([np.stack([q[:-1], r[:-1], r[1:]], -1).reshape(-1, 3), np.stack([q[:-1], r[1:], q[1:]], -1).reshape(-1, 3)]); c, d = math.cos(0.42), math.sin(0.42); u, w = e[:, 0] * 0.0170, e[:, 2] * 0.0076; V = np.stack([s * (0.0360 + u * c - w * d), -0.0840 - e[:, 1] * 0.0070, 0.0185 + u * d + w * c], 1); J.suma(V, _u(V - V.mean(0)), T if s > 0 else T[:, ::-1], np.stack([e[:, 0], e[:, 2]], 1), calor=1.0)
    p = J.pieza('ojos', 9, hueso='cabeza'); p.V, p.N = al_mundo(p.V, p.N, P['cabeza'], KC, RCAB); return p
def cz(x, y, z): return RCAB @ (_v(x, y, z) * KC) + P['cabeza']
def grilletes():
    """El hierro que le quedó en cada muñeca, en la cadera derecha y en el muslo izquierdo."""
    J = Junta(); D = []
    def anillo(c, eje, rx, ry, g, al, ref, dado, hu):
        t = _u(eje); a = _u(np.asarray(ref, float) - t * (np.asarray(ref, float) @ t)); b = np.cross(t, a); n, V, U = 26, [], []; pe = [(-1, -1), (-1, 0.6), (-0.5, 1.15), (0.5, 1.15), (1, 0.6), (1, -1)]
        for i in range(n):
            an = 2 * math.pi * i / n
            for k, (u, v) in enumerate(pe): j = 1 + 0.10 * (_r1(i * 1.3 + k * 5 + dado) - 0.5); V.append(c + a * math.cos(an) * (rx + v * g * j) + b * math.sin(an) * (ry + v * g * j) + t * u * al * j); U.append((k / 5, i / n))
        m = len(pe); T = []
        for i in range(n):
            for k in range(m): q0, q1, q2, q3 = i * m + k, ((i + 1) % n) * m + k, ((i + 1) % n) * m + (k + 1) % m, i * m + (k + 1) % m; T += [(q0, q1, q2), (q0, q2, q3)]
        V, T = np.array(V), np.array(T, np.int32); N = f.normales_malla(V, T)
        if (N * (V - c)).sum() < 0: T = T[:, ::-1]; N = -N
        J.suma(V, N, T, np.array(U), calor=0.35, var=_r1(dado), hueso=len(D)); D.append(hu)
    for l, s in (('i', 1), ('d', -1)): m, c = P['mano'] * [s, 1, 1], P['codo'] * [s, 1, 1]; d = _u(m - c); anillo(m - d * 0.050 + [0, 0.004, 0], d, 0.046, 0.042, 0.0090, 0.024, (0, 0, 1), 3.0 + s, 'ante_' + l)
    p = J.pieza('grilletes', 6); p.de = D; return p
LD = _v(0, 0, 1)                                                                          # cada eslabón se esculpe a lo largo de Z y su plano mira a Y
def cadenas_quietas():
    """Dónde cuelga cada eslabón en reposo: (centro, hacia dónde, plano)."""
    R = {}
    def reparte(C, n): t = curva(C, n * 8); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(t, axis=0), axis=1))]); q = [np.array([np.interp((i + 0.5) / n * L[-1], L, t[:, k]) for k in range(3)]) for i in range(n)]; e = [_u(np.array([np.interp((i + 0.9) / n * L[-1], L, t[:, k]) - np.interp((i + 0.1) / n * L[-1], L, t[:, k]) for k in range(3)])) for i in range(n)]; return q, e
    a, b = CADENAS['lazo']['a'], CADENAS['lazo']['b']; R['lazo'] = (a, 'pelvis', b, 'muslo_i', *reparte([a, a + [0.030, -0.120, -0.190], (0.080, -0.235, 0.690), b + [-0.090, -0.070, -0.110], b], CADENAS['lazo']['n'])); n = CADENAS['cola']['n']; a = CADENAS['cola']['a']; R['cola'] = (a, 'pelvis', None, None, *reparte([a, a + [-0.050, 0.030, -0.300], a + [-0.060, 0.050, -PASO_E * n]], n))
    for l, s in (('i', 1), ('d', -1)): n = CADENAS['muneca_' + l]['n']; m, c = P['mano'] * [s, 1, 1], P['codo'] * [s, 1, 1]; q = m - _u(m - c) * 0.050 + [s * 0.020, 0.050, -0.030]; baja = min(PASO_E * n, q[2] - 0.03); C = [q, q + [s * 0.004, 0.010, -0.25], q + [s * 0.006, 0.012, -baja]]; C += [C[-1] + [s * 0.02, 0.30, 0.0]] if baja < PASO_E * n - 0.05 else []; R['muneca_' + l] = (q, 'ante_' + l, None, None, *reparte(C, n))
    return R
# ------------------------------------------------------------------ lo que se le junta en el puño: cascajo de carbón alrededor de una brasa (y lo mismo que se le cae cuando se deshace)
CASCOTES = 16
@njit(fastmath=True)
def brasa_puno(x, y, z): return bola(x, y, z, 0, 0, 0, 0.142) + 0.026 * ruido(x * 13, y * 13, z * 13)
def cascote(r, dado):
    """Una piedra partida: la cáscara de unos puntos al azar, con cada cara plana."""
    from scipy.spatial import ConvexHull; g = np.random.default_rng(int(dado * 97) + 5); q = g.normal(size=(15, 3)); q = _u(q) * r * (0.78 + 0.34 * g.random((15, 1))) * [1.0, 0.78, 0.88]; H = ConvexHull(q); T = H.simplices.copy(); c = np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]]); m = (c * q[T].mean(1)).sum(1) < 0; T[m] = T[m][:, ::-1]; V = q[T].reshape(-1, 3); n = np.repeat(_u(np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]])), 3, axis=0); return V, n, np.arange(len(V), dtype=np.int32).reshape(-1, 3)
def cascotes(cen):
    J = Junta(); C = []; i = np.arange(CASCOTES) + 0.5; z = 1 - 2 * i / CASCOTES; a = i * 2.399963; D = np.stack([np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z], 1)
    for k, d in enumerate(D): r = 0.070 + 0.042 * _r1(k * 3.3); V, N, T = cascote(r, k + 1.0); c = cen + d * (0.148 + 0.03 * _r1(k * 7.1)); J.suma(V + c, N, T, np.zeros((len(V), 2)), calor=_s(0.15, 0.95, -(N @ d)) * 0.9, var=0.75, hueso=k); C.append(c)
    return J.pieza('cascotes', 2), C
# ------------------------------------------------------------------ el esqueleto, los pesos y el archivo del juego
def montar(prev=False, ruta='ozmaren'):
    import exportar as ex; L = armar(prev); L += [ojos(), grilletes()]; Q = {p.nombre: p for p in L}; H = []; V3 = lambda a: [round(float(x), 5) for x in a]
    def hu(n, p, a): H.append(dict(n=n, p=p, a=V3(a))); return len(H) - 1
    hu('raiz', -1, (0, 0, 0)); hu('pelvis', 0, P['pelvis']); hu('lomo', 1, P['lomo']); hu('pecho', 2, P['pecho']); hu('cuello', 3, P['cuello']); hu('cabeza', 4, cz(0, 0.060, -0.030)); hu('mandibula', 5, cz(*BIS)); ded = {}; pu = {}
    for l, s in (('i', 1), ('d', -1)): m = [s, 1, 1]; a = hu('brazo_' + l, 3, P['hombro'] * m); a = hu('ante_' + l, a, P['codo'] * m); hu('mano_' + l, a, P['mano'] * m)
    for l, s in (('i', 1), ('d', -1)): m = [s, 1, 1]; a = hu('muslo_' + l, 1, P['cadera'] * m); a = hu('pierna_' + l, a, P['rodilla'] * m); a = hu('pie_' + l, a, P['corvejon'] * m); hu('punta_' + l, a, P['bola'] * m)
    ix = lambda n: next(i for i, h in enumerate(H) if h['n'] == n)
    for l in 'id': J = Q['mano_' + l].J; ded[l] = [[hu(f'{DEDOS[i]}{k}_{l}', ix('mano_' + l) if k == 0 else len(H) - 1, J[i, k]) for k in range(3)] for i in range(4)]; pu[l] = [V3(J[i, 3]) for i in range(4)]
    for l, s in (('i', 1), ('d', -1)):
        m = np.array([s, 1, 1]); a = hu('ala_' + l, 3, P['ala'] * m); a = hu('alaa_' + l, a, P['alac'] * m); a = hu('alam_' + l, a, P['alam'] * m)
        for k in range(3): b = hu(f'd{k + 1}_{l}', a, P['alam'] * m); hu(f'd{k + 1}b_{l}', b, _CA_[3 - k][30] * m)
    hu('aro', -1, ARO_C); hu('soplo', -1, (0, 0, 0)); hu('golpe', -1, (0, 0, 0)); hilos = [hu(f'hilo{k}', -1, (0, 0, 0)) for k in range(6)]
    # --- los nodos de cada membrana
    nodos = {}
    for l, s in (('i', 1), ('d', -1)):
        c, v = np.meshgrid(np.arange(NC), np.linspace(0, 1, NF), indexing='ij'); N = tela_ala(c.ravel().astype(float), v.ravel()) * [s, 1, 1]; nodos[l] = len(H)
        for q in N: hu('m_' + l, -1, q)
        p = Q['membrana_' + l]; C = p.C; j = np.clip(np.floor(C[:, 0]).astype(int), 0, NC - 2); w = C[:, 0] - j; t = C[:, 1] * (NF - 1); i = np.clip(np.floor(t).astype(int), 0, NF - 2); z = t - i; p.huesos = np.stack([j * NF + i, (j + 1) * NF + i, j * NF + i + 1, (j + 1) * NF + i + 1], 1) + nodos[l]; p.pesos = np.stack([(1 - w) * (1 - z), w * (1 - z), (1 - w) * z, w * z], 1)
    # --- los eslabones
    cad = {}; JE = Junta(); k = 0
    for n, (A_, ha, B_, hb, C, D) in cadenas_quietas().items():
        cad[n] = dict(b=len(H), n=len(C), d=[], s=[], a=V3(A_), ha=ix(ha), e=V3(B_) if hb else None, he=ix(hb) if hb else -1)
        lado = _v(1, 0, 0)
        for i, (c, d) in enumerate(zip(C, D)):
            lado = _u(lado - d * (lado @ d)); pl = lado if i % 2 == 0 else np.cross(d, lado); V, N, T, uv = eslabon(k * 1.7); R = np.stack([np.cross(pl, d), pl, d], 1); b = hu('eslabon', -1, c); JE.suma(V @ R.T + c, N @ R.T, T, uv, calor=1.0, var=_r1(k * 2.3), hueso=b); cad[n]['d'].append(V3(d)); cad[n]['s'].append(V3(lado)); k += 1
    p = JE.pieza('eslabones', 6); L.append(p); Q['eslabones'] = p
    # --- el cascajo del puño y su brasa
    fm = P['mano'] * [-1, 1, 1] + _u(_v(*MANO['f'])) * 0.115 * KM; p, C = cascotes(fm); casc = [hu('cascote', -1, c) for c in C]; L.append(p); Q['cascotes'] = p; V, N, T = malla_sdf(brasa_puno, ((-0.20,) * 3, (0.20,) * 3), 0.012, 1400); nuc = hu('nucleo', -1, fm); p = Pieza('nucleo', V + fm, N, T, 7, calor=np.ones(len(V))); L.append(p); Q['nucleo'] = p
    # --- los pesos
    def fijo(p, i): i = np.full(len(p.V), i) if np.isscalar(i) else np.asarray(i); p.huesos = np.stack([i, i * 0, i * 0, i * 0], 1); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    def dos(p, a, b, w): p.huesos = np.tile([[a, b, 0, 0]], (len(p.V), 1)); p.pesos = np.stack([w, 1 - w, w * 0, w * 0], 1)
    B = {h['n']: i for i, h in enumerate(H) if h['n'] not in ('eslabon', 'cascote') and not h['n'].startswith('m_')}; cab = np.array(H[B['cabeza']]['a'])
    p = Q['torso']; p.huesos, p.pesos = pesos_placa(p, [(1, (-0.09, 0.10, 0.98), (0.09, 0.10, 0.98), 0.10), (1, P['pelvis'], P['lomo'] - [0, 0, 0.03], 0.09), (2, P['lomo'], P['pecho'] - [0, 0, 0.10], 0.12), (3, P['pecho'] - [0, 0, 0.03], P['cuello'] - [0, 0, 0.03], 0.17), (3, (-0.30, 0.05, 1.67), (0.30, 0.05, 1.67), 0.09), (4, P['cuello'] + [0, -0.01, 0.03], cab - [0, -0.02, 0.05], 0.075), (5, cab, cab + [0, -0.02, 0.10], 0.06)], 0.060, 0)
    for l, s in (('i', 1), ('d', -1)):
        m = np.array([s, 1, 1]); S, C, M_ = P['hombro'] * m, P['codo'] * m, P['mano'] * m; A, R_, K_, Bo = (P[q] * m for q in ('cadera', 'rodilla', 'corvejon', 'bola')); J = Q['mano_' + l].J
        p = Q['brazo_' + l]; p.huesos, p.pesos = pesos_placa(p, [(3, S + m * [-0.10, 0, -0.02], S + m * [-0.03, 0, 0.03], 0.045), (B['brazo_' + l], S + (C - S) * 0.16, C, 0.062), (B['ante_' + l], C + (M_ - C) * 0.06, M_, 0.050)], 0.040, 1)
        p = Q['mano_' + l]; tr = [(B['ante_' + l], C, M_ + (C - M_) * 0.10, 0.034)] + [(B['mano_' + l], M_, J[i, 0], 0.028 * KM) for i in range(4)] + [(ded[l][i][k], J[i, k], J[i, k + 1] if k < 2 else J[i, 2] + (J[i, 3] - J[i, 2]) * 0.1, 0.018 * KM) for i in range(4) for k in range(3)]; p.huesos, p.pesos = pesos_placa(p, tr, 0.013, 2, raja_=(0.0004, 0.0036))
        p = Q['garras_' + l]; fijo(p, np.array([ded[l][i][2] for i in range(4)])[p.cual])
        p = Q['pierna_' + l]; p.huesos, p.pesos = pesos_placa(p, [(1, A + m * [-0.08, 0, 0.06], A + m * [0.02, 0.02, 0.06], 0.055), (B['muslo_' + l], A + (R_ - A) * 0.10, R_, 0.080), (B['pierna_' + l], R_, K_, 0.050), (B['pie_' + l], K_, Bo, 0.040)], 0.038, 1)
        p = Q['pie_' + l]; p.huesos, p.pesos = pesos_placa(p, [(B['pie_' + l], K_, Bo + [0, 0.03, 0.02], 0.045), (B['punta_' + l], Bo + [0, -0.03, -0.02], Bo + [0, -0.12, -0.03], 0.060)], 0.026, 2, raja_=(0.0004, 0.0036)); p = Q['unas_' + l]; fijo(p, np.where((p.raiz[:, 1] - Bo[1]) > 0.03, B['pie_' + l], B['punta_' + l]))
        tr = [(3, P['ala'] * m - [0, 0.10, 0.02], P['ala'] * m - [0, 0.03, 0], 0.035)] + [(B[n + '_' + l], a * m, b * m, r) for n, a, b, r in [('ala', P['ala'], P['alac'], 0.045), ('alaa', P['alac'], P['alam'], 0.032), ('alam', P['alam'], P['alam'] + [0.0, 0, 0.01], 0.034)]]
        for k in range(3): q = _CA_[3 - k]; tr += [(B[f'd{k + 1}_{l}'], q[i] * m, q[i + 6] * m, 0.016) for i in range(3, 30, 6)] + [(B[f'd{k + 1}b_{l}'], q[i] * m, q[i + 6] * m, 0.010) for i in range(33, 60, 6) if i + 6 <= 60]
        p = Q['ala_' + l]; p.huesos, p.pesos = pesos_placa(p, tr, 0.022, 10); p = Q['puas_ala_' + l]; no = {'mu': 'alam_' + l, 'an': 'alaa_' + l, 'd1': 'd1_' + l, 'd1b': 'd1b_' + l}; fijo(p, np.array([B[no[p.de[i]]] for i in range(len(p.de))])[p.cual])
    for n in ('craneo', 'cuernos', 'ojos'): fijo(Q[n], B['cabeza'])
    fijo(Q['quijada'], B['mandibula']); fijo(Q['dientes'], np.where(Q['dientes'].cual > 0, B['mandibula'], B['cabeza'])); w = 1 - Q['tendones'].uv[:, 1]; dos(Q['tendones'], B['cabeza'], B['mandibula'], w * w * (3 - 2 * w)); lo = ((Q['gola'].V - P['cabeza']) @ RCAB) / KC; dos(Q['gola'], B['cabeza'], B['mandibula'], _s(-0.155, -0.060, lo[:, 2]))
    p = Q['puas']; fijo(p, np.array([B[p.de[i]] for i in range(len(p.de))])[p.cual]); p = Q['grilletes']; fijo(p, np.array([B[n] for n in p.de])[p.cual]); fijo(Q['aro'], B['aro']); fijo(Q['eslabones'], Q['eslabones'].cual); fijo(Q['cascotes'], np.array(casc)[Q['cascotes'].cual]); fijo(Q['nucleo'], nuc)
    # --- oclusión (las membranas no le tapan la luz al cuerpo: se mueven) y curvatura
    solid = [p for p in L if not p.nombre.startswith('membrana') and p.nombre not in ('aro', 'eslabones', 'cascotes', 'nucleo')]; f.hornear_oclusion(solid, h=0.020 if prev else 0.0145, largo=0.55, rayos=110 if prev else 160, extra=0.12)
    for p in L:
        cu = p.curva; f.curvatura(p)
        if p.nombre.startswith('membrana'): p.curva = cu                                   # ahí va qué tan cerca queda el dedo
    for p in L: p.poca = {'craneo': 0.42, 'quijada': 0.42, 'dientes': 0.7, 'ojos': 1.0, 'aro': 0.5, 'garras_i': 0.7, 'garras_d': 0.7, 'membrana_i': 0.55, 'membrana_d': 0.55, 'cuernos': 0.30, 'eslabones': 0.36, 'puas': 0.6, 'tendones': 0.6}.get(p.nombre, 0.215 if not prev else 0.8)
    for p in L: print(f'{p.nombre:14s} {len(p.V):6d} {len(p.T):6d} {int(p.huesos.max()):4d}')
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../public_prueba/mov/forja/{ruta}.fj'), L, H, dict(id='ozmaren', telas=[], dedos=ded, puntas=pu, manof={l: V3(_v(*MANO['f']) * ([-1, 1, 1] if l == 'i' else [1, 1, 1])) for l in 'id'}, palma={l: V3(_v(*MANO['palma']) * ([-1, 1, 1] if l == 'i' else [1, 1, 1])) for l in 'id'}, cierra={l: [V3(q) for q in Q['mano_' + l].D] for l in 'id'}, nodos=nodos, nc=NC, nf=NF, cad=cad, paso=PASO_E, casc=casc, nuc=nuc, puno=V3(fm), hilos=hilos, boca=V3(cz(0, -0.112, -0.118)), fondo=V3(cz(0, -0.030, -0.104)), ojos=[V3(cz(s * 0.0360, -0.100, 0.0185)) for s in (1, -1)], horno=V3((0, -0.175, 1.385)), aro=dict(c=V3(ARO_C), r=ARO_R), lomo=[V3(cz(*q)) for q in CORONA]))

def glsl():
    """Lo mismo que zona(), escrito para la tarjeta (va en ZONA, en ozmaren.ts): de `m` y `p` (ya torcido y del lado izquierdo) saca el marco, la medida, lo que falta para la juntura y la zona."""
    n = lambda v: 'vec3(' + ', '.join(f'{x:.5f}' for x in v) + ')'; q = lambda k: f'M = mat3({n(FR[k][0])}, {n(FR[k][1])}, {n(FR[k][2])}); me = vec3({ME[k][0]:.1f}, {ME[k][1]:.1f}, {ME[k][2]:.1f}); zo = {k};'
    return f"""se = 9.0; zo = 10; M = mat3(1.0); me = vec3({ME[10][0]:.1f}, {ME[10][1]:.1f}, {ME[10][2]:.1f});
  if (m == 0) {{ float kn = min(dot(p - vec3(0.0, 0.02, 1.775), vec3(0.0, -0.765, 0.644)), 0.13 - abs(p.x)), dz = p.z - (1.525 + 0.21 * sm(-0.03, 0.10, p.y)); if (kn > 0.0) {{ {q(2)} se = kn; }} else if (dz > 0.0) {{ {q(1)} se = min(dz, -kn); }} else {{ {q(0)} se = min(-dz, -kn); }} }}
  else if (m == 1) {{ if (p.x > 0.45 || p.z > 1.25) {{ float a = dot(p - {n(P_CO)}, {n(N_CO)}); se = abs(a); if (a < 0.0) {{ {q(3)} }} else {{ {q(4)} }} }} else {{ float a = dot(p - {n(P_RO)}, {n(N_RO)}), b = dot(p - {n(P_CV)}, {n(N_CV)}); if (a < 0.0) {{ {q(5)} se = -a; }} else if (b < 0.0) {{ {q(6)} se = min(a, -b); }} else {{ {q(7)} se = b; }} }} }}
  else if (m == 10) {{ float a = p.x - 0.775; se = abs(a); if (a < 0.0) {{ {q(8)} }} else {{ {q(9)} }} }}"""
def ver_t(L, sal, vistas=None, tam=(520, 720), **k):
    """Una foto rápida (Cycles) de las piezas [(V, N, T, color por punto con su calor, metal, aspereza)]."""
    import ver; from PIL import Image; I = []; vistas = vistas or [((0.0, -4.2, 1.9), (0, 0, 1.2)), ((-2.6, -3.0, 2.3), (0, 0.0, 1.2))]
    for i, (oj, mi) in enumerate(vistas): ver.foto(L, f'{DIR}/_v{i}.png', ojo=oj, mira=mi, tam=tam, **{'lente': 62, 'muestras': 10, 'luces': LUCES, **k}); I.append(Image.open(f'{DIR}/_v{i}.png').convert('RGB'))
    O = Image.new('RGB', (sum(i.width for i in I), I[0].height)); x = 0
    for i in I: O.paste(i, (x, 0)); x += i.width
    O.save(sal)
LUCES = [((-1.8, -2.4, 3.6), (0.85, 0.92, 1.0), 200, 0.5), ((1.9, 2.2, 2.6), (1.0, 0.5, 0.2), 260, 0.4), ((2.4, -1.8, 1.6), (0.5, 0.6, 1.0), 40, 0.8)]
def gris(V, c=(0.20, 0.19, 0.19), calor=None): return np.concatenate([np.tile([c], (len(V), 1)), (np.zeros(len(V)) if calor is None else calor)[:, None]], 1)
@njit(parallel=True, fastmath=True)
def lava_torso(V):
    o = np.empty(len(V))
    for i in prange(len(V)): x, y, z = V[i, 0], V[i, 1], V[i, 2]; o[i] = max(ventana(x, y, z), horno(x, y, z))
    return o
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'torso'
    if q == 'torso':
        V, N, T = malla_sdf(torso, ((-0.50, -0.30, 0.82), (0.50, 0.40, 2.05)), 0.006, 90000); ver_t([(V, N, T, gris(V, calor=lava_torso(V)), 0, 0.6)], f'{DIR}/torso.png', [((0.0, -3.0, 1.75), (0, 0, 1.33)), ((-1.9, -2.2, 1.9), (0, 0.0, 1.33)), ((1.4, 2.6, 1.9), (0, 0.05, 1.33))])
    if q == 'masas':
        L = [malla_sdf(torso, ((-0.50, -0.30, 0.82), (0.50, 0.40, 2.05)), 0.008, 40000)]; cal = [lava_torso(L[0][0])]
        for fn, s in ((brazo_i, 1), (brazo_d, -1)): L.append(malla_sdf(fn, ((min(s * 0.24, s * 0.86), -0.26, 0.98), (max(s * 0.24, s * 0.86), 0.38, 1.96)), 0.008, 16000)); cal.append(None)
        for fn, s in ((pierna_i, 1), (pierna_d, -1)): L.append(malla_sdf(fn, ((min(s * 0.0, s * 0.44), -0.30, 0.0), (max(s * 0.0, s * 0.44), 0.36, 1.14)), 0.008, 16000)); cal.append(None)
        ver_t([(*m, gris(m[0], calor=c), 0, 0.6) for m, c in zip(L, cal)], f'{DIR}/masas.png', [((0.0, -5.2, 2.0), (0, 0, 1.0)), ((-3.6, -3.9, 3.0), (0, 0.0, 1.0)), ((-5.2, 0.1, 1.9), (0, 0.05, 1.0))])
    if q == 'cabeza':
        L = [(V, N, T, gris(V, (0.16, 0.155, 0.16), np.full(len(V), c)), 0, 0.55) for n, V, N, T, m, c, hu in cabeza_partes(True)]; J = dientes().pieza('d', 4); L.append((J.V, J.N, J.T, (0.45, 0.38, 0.28), 0, 0.4)); J = tendones().pieza('t', 7); L.append((J.V, J.N, J.T, gris(J.V, (0.10, 0.05, 0.04), 0.25 + 0 * J.V[:, 0]), 0, 0.5))
        for s in (1, -1):
            for pts, r, an, dd in ((CUERNO, 0.0385, 23, 1.0), (CARA_C, 0.0185, 11, 2.0), (FRENTE_C, 0.0160, 9, 3.0)): V, N, T, uv = cuerno([(s * x, y, z) for x, y, z in pts], r, 0.0012, an, dado=dd + s, ref=(0, 0, 1) if an > 9 else (0, 1, 0)); L.append((V, N, T, (0.10, 0.095, 0.095), 0, 0.5))
        ver_t(L, f'{DIR}/cabeza.png', [((0.0, -1.35, 0.35), (0, 0, 0.02)), ((-0.85, -1.05, 0.30), (0, 0.0, 0.02)), ((-1.3, 0.1, 0.1), (0, 0.0, 0.02))], tam=(520, 560), lente=70, luces=[((-0.7, -0.9, 0.9), (0.85, 0.92, 1), 9, 0.25), ((0.8, 0.7, 0.6), (1, 0.5, 0.2), 14, 0.2), ((0.9, -0.8, 0), (0.6, 0.7, 1), 1.6, 0.5)])
    if q == 'glsl': print(glsl())
    if q == 'exportar': montar(False)
    if q == 'rapido': montar(True)
