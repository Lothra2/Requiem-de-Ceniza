#!/usr/bin/env python3
"""El fuego con volumen (27 dic 2026). Los estallidos, las bolas en vuelo, las columnas y las ondas salían de `fluido.cpp`: burbujas claras con la grieta oscura, o sea palomitas de maíz.
Un estallido de verdad es al revés: la panza que asoma se enfría primero y se vuelve hollín, y la grieta, que queda más cerca del centro, sigue ardiendo. Acá cada cuadro es un campo de
densidad y de calor hecho de ruido (panzas a cuatro tamaños, chorros que salen disparados, humo que se deshace por dentro) que se recorre rayo por rayo, con su luz de arriba, su sombra y el
humo que el fuego alumbra. Lo que se guarda son tres planos en gris, uno debajo del otro (calor, luz del humo y cuánto tapa), y el juego los pinta del color de cada elemento
(render/llamas.ts, `planos`). `den` es cuántos puntos de hoja hay por punto del juego.
  python3 juego/hornear/fuego3d/volumen.py [solo,estas] [carpeta de salida]      (NUMBA_NUM_THREADS=2; las 26, unos 15 min)"""
import os, sys, json, math, time
import numpy as np
from numba import njit, prange
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); SAL = os.path.join(RAIZ, 'public_prueba', 'mov', 'fx')
GR = np.array([[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1], [1, 1, 0], [-1, 1, 0], [0, -1, 1], [0, -1, -1]], np.float32)
PE = np.random.default_rng(4).permutation(256).astype(np.int32); PE = np.concatenate([PE, PE, PE])

@njit(fastmath=True, inline='always')
def gn(x, y, z):
    """Ruido de gradiente, de -1 a 1."""
    xi = math.floor(x); yi = math.floor(y); zi = math.floor(z); x -= xi; y -= yi; z -= zi; X = int(xi) & 255; Y = int(yi) & 255; Z = int(zi) & 255
    u = x * x * x * (x * (x * 6 - 15) + 10); v = y * y * y * (y * (y * 6 - 15) + 10); w = z * z * z * (z * (z * 6 - 15) + 10)
    A = PE[X] + Y; B = PE[X + 1] + Y; AA = PE[A] + Z; AB = PE[A + 1] + Z; BA = PE[B] + Z; BB = PE[B + 1] + Z
    def_ = 0.0
    g = GR[PE[AA] & 15]; a0 = g[0] * x + g[1] * y + g[2] * z; g = GR[PE[BA] & 15]; a1 = g[0] * (x - 1) + g[1] * y + g[2] * z
    g = GR[PE[AB] & 15]; b0 = g[0] * x + g[1] * (y - 1) + g[2] * z; g = GR[PE[BB] & 15]; b1 = g[0] * (x - 1) + g[1] * (y - 1) + g[2] * z
    g = GR[PE[AA + 1] & 15]; c0 = g[0] * x + g[1] * y + g[2] * (z - 1); g = GR[PE[BA + 1] & 15]; c1 = g[0] * (x - 1) + g[1] * y + g[2] * (z - 1)
    g = GR[PE[AB + 1] & 15]; d0 = g[0] * x + g[1] * (y - 1) + g[2] * (z - 1); g = GR[PE[BB + 1] & 15]; d1 = g[0] * (x - 1) + g[1] * (y - 1) + g[2] * (z - 1)
    p = (a0 + u * (a1 - a0)); q = (b0 + u * (b1 - b0)); r = (c0 + u * (c1 - c0)); s = (d0 + u * (d1 - d0)); p += v * (q - p); r += v * (s - r); return p + w * (r - p) + def_
@njit(fastmath=True, inline='always')
def sua(a, b, x): t = min(1.0, max(0.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# ------------------------------------------------------------------ el estallido
@njit(fastmath=True)
def c_estallido(px, py, pz, R, zc, tau, T0, kd, ero, soft, jets, s, fino):
    """(densidad, calor) en un punto, con el pie del estallido en el origen y z hacia arriba."""
    if pz < 0: return 0.0, 0.0
    vx = px; vy = py; vz = pz - zc; r = math.sqrt(vx * vx + vy * vy + vz * vz) + 1e-6; k = 1.0 / R; qx = vx * k; qy = vy * k; qz = vz * k; rr = r * k
    if rr > 2.3: return 0.0, 0.0
    J = 0.0
    for i in range(jets.shape[0]):
        c = (vx * jets[i, 0] + vy * jets[i, 1] + vz * jets[i, 2]) / r
        if c > 0.2: J += jets[i, 3] * math.exp(jets[i, 4] * (c - 1))
    if rr > 1.36 + J: return 0.0, 0.0
    b = tau * 0.9; wx = qx + 0.30 * gn(qx * 1.3 + s, qy * 1.3, qz * 1.3 - b); wy = qy + 0.30 * gn(qx * 1.3, qy * 1.3 + s, qz * 1.3 + 7.1 - b); wz = qz + 0.30 * gn(qx * 1.3 + 3.7, qy * 1.3, qz * 1.3 + s - b)
    d1 = abs(gn(wx * 1.75 + s, wy * 1.75, wz * 1.75 - b * 0.8)); d2 = abs(gn(wx * 3.9, wy * 3.9 + s, wz * 3.9 - b * 1.3)); D = 0.95 * d1 + 0.46 * d2
    if fino: D += 0.24 * abs(gn(wx * 8.3 + 1.7, wy * 8.3, wz * 8.3 + s - b * 2.0)) + 0.12 * abs(gn(wx * 17.0, wy * 17.0 + 5.0, wz * 17.0 + s))
    else: D += 0.09
    Rs = 0.52 + D * (0.98 + 0.5 * J) + J; d = Rs - rr
    if d <= 0: return 0.0, 0.0
    rho = min(1.0, d / soft)
    if ero > 0: # (el humo se deshace: agujeros que crecen de adentro hacia afuera)
        m = 0.5 + 0.62 * gn(wx * 1.6 + 9.0, wy * 1.6 + s, wz * 1.6 - b) + 0.34 * gn(wx * 3.7, wy * 3.7 + 2.0, wz * 3.7 + s) + (0.18 * gn(wx * 8.0 + 4.0, wy * 8.0, wz * 8.0 + s) if fino else 0.0); rho *= sua(ero - 0.42, ero + 0.02, m)
    T = T0 + kd * (1.45 * (0.80 - (Rs - 0.8 * J)) + 0.55 * (0.80 - rr / (1 + 0.9 * J)) + 1.10 * d) + 0.26 * (0.22 - d2); return rho, T # (la grieta: su piel está más cerca del centro)

@njit(parallel=True, fastmath=True)
def pinta_estallido(W, H, ax, ay, den, R, zc, tau, T0, kd, ero, soft, sig, jets, s):
    """(3, H, W): calor, luz del humo, cuánto tapa."""
    o = np.zeros((3, H, W), np.float32); lx, ly, lz = -0.52, -0.42, 0.744; paso = 0.040 * R; n = int(3.9 * R / paso)
    for iy in prange(H):
        for ix in range(W):
            sx = (ix + 0.5 - ax) / den; sy = (ay - iy - 0.5) / den; x0 = sx; y0 = 0.5 * sy; z0 = 0.8660254 * sy
            # la cámara baja 30 grados: hacia adentro es (0, 0,866, -0,5)
            tc = (0 - y0) * 0.8660254 - (zc - z0) * 0.5; dx = x0; dy = y0 + 0.8660254 * tc; dz = z0 - 0.5 * tc - zc; b2 = dx * dx + dy * dy + dz * dz; L = 2.25 * R
            if b2 > L * L: continue
            h = math.sqrt(L * L - b2); m = min(n * 2, int(2 * h / paso) + 1); jit = math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453; jit -= math.floor(jit); t = tc - h + jit * paso; Tr = 1.0; ho = 0.0; lu = 0.0
            for _ in range(m):
                p, q, w = x0, y0 + 0.8660254 * t, z0 - 0.5 * t; ro, T = c_estallido(p, q, w, R, zc, tau, T0, kd, ero, soft, jets, s, True); t += paso
                if ro < 0.004:
                    continue
                a = 1 - math.exp(-ro * sig * paso / R); e = 0.13 * R; r1, _t = c_estallido(p + lx * e, q + ly * e, w + lz * e, R, zc, tau, T0, kd, ero, soft, jets, s, False); e = 0.36 * R; r2, _t = c_estallido(p + lx * e, q + ly * e, w + lz * e, R, zc, tau, T0, kd, ero, soft, jets, s, False)
                luz = 0.10 + 0.90 * math.exp(-1.5 * r1 - 1.1 * r2); cal = max(T, 0.24 * min(1.0, max(0.0, T + 0.62)))
                ho += Tr * a * min(1.35, max(0.0, cal)); lu += Tr * a * luz; Tr *= 1 - a
                if Tr < 0.015: break
            al = 1 - Tr
            if al > 0.01: o[0, iy, ix] = ho / al; o[1, iy, ix] = lu / al; o[2, iy, ix] = al
    return o

def chorros(r, n):
    J = np.zeros((n, 5), np.float32)
    for i in range(n):
        a = r.random() * 6.2832; e = r.uniform(-0.15, 1.1); J[i, :3] = math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e); J[i, 3] = r.uniform(0.25, 0.62); J[i, 4] = r.uniform(12, 34)
    return J

def raya(o, x0, y0, x1, y1, g, cal, al):
    """Una chispa corrida por la velocidad, sobre los planos (puntos de hoja)."""
    H, W = o.shape[1:]; l = max(1e-3, math.hypot(x1 - x0, y1 - y0)); xa, xb = int(max(0, min(x0, x1) - g - 1)), int(min(W, max(x0, x1) + g + 2)); ya, yb = int(max(0, min(y0, y1) - g - 1)), int(min(H, max(y0, y1) + g + 2))
    if xa >= xb or ya >= yb: return
    ys, xs = np.mgrid[ya:yb, xa:xb].astype(np.float32) + 0.5; u = np.clip(((xs - x0) * (x1 - x0) + (ys - y0) * (y1 - y0)) / (l * l), 0, 1); d = np.hypot(xs - x0 - u * (x1 - x0), ys - y0 - u * (y1 - y0)); a = np.clip(g * (0.35 + 0.65 * u) - d + 0.5, 0, 1) * (0.25 + 0.75 * u) * al
    A = o[2, ya:yb, xa:xb]; na = a + A * (1 - a); m = na > 1e-4; o[0, ya:yb, xa:xb][m] = ((cal * a + o[0, ya:yb, xa:xb] * A * (1 - a)) / np.maximum(na, 1e-4))[m]; A[m] = na[m]

def estallido(sem, z, den, n=36, fps=24):
    r = np.random.default_rng(sem * 101 + 7); J0 = chorros(r, 8); s = r.random() * 90 + 11; an, ar, ab = 2.05 * z, 3.05 * z, 0.75 * z; W, H = int(2 * an * den), int((ar + ab) * den); ax, ay = W // 2, int(ar * den); out = []
    chis = [(r.random() * 6.2832, r.uniform(0.05, 1.25), r.uniform(5.0, 11.5), r.uniform(0.30, 0.95), r.uniform(0.45, 1.0)) for _ in range(int(11 + z * 0.24))]
    for k in range(n):
        t = (k + 0.55) / fps; R = z * (0.20 + 0.64 * (1 - math.exp(-t / 0.085)) + 0.17 * t); zc = z * (0.10 + 0.50 * (1 - math.exp(-t / 0.09)) + 0.46 * t + 0.42 * t * t); T0 = 1.80 * math.exp(-t / 0.33) - 0.04 - 0.46 * t; kd = 1.12 * (1 - 0.72 * float(sua(0.30, 1.05, t))); ero = 1.34 * float(sua(0.40, 1.46, t)); soft = 0.05 + 0.36 * t; sig = 15.0 * math.exp(-t * 1.25)
        J = J0.copy(); J[:, 3] *= 1.25 * math.exp(-t / 0.20) + 0.10; J[:, 4] *= 1 + 0.4 * math.exp(-t / 0.1)
        o = pinta_estallido(W, H, ax, ay, den, R, zc, t, T0, kd, ero, soft, sig, J.astype(np.float32), s)
        for a, e, v, vida, g in chis: # (las chispas: salen antes que la bola y caen)
            if t > vida: continue
            f = lambda q: (math.cos(a) * math.cos(e) * v * q / (1 + 3.0 * q), math.sin(a) * math.cos(e) * v * q / (1 + 3.0 * q), 0.45 + math.sin(e) * v * q / (1 + 3.0 * q) - 1.7 * q * q); p = lambda q: (ax + f(q)[0] * z * den, ay - (0.5 * f(q)[1] + 0.866 * max(0, f(q)[2])) * z * den); q0 = p(max(0, t - 0.050)); q1 = p(t); raya(o, *q0, *q1, max(0.55, (0.55 + 0.012 * z) * g * den * 0.62), 1.30 * (1 - 0.62 * t / vida), min(1.0, 3 * (1 - t / vida)))
        out.append((o, ax, ay))
    return [out], {}

# ------------------------------------------------------------------ lo que se repite: ruido que cierra en z cada K
@njit(fastmath=True, inline='always')
def gnp(x, y, z, K):
    xi = math.floor(x); yi = math.floor(y); zi = math.floor(z); x -= xi; y -= yi; z -= zi; X = int(xi) & 255; Y = int(yi) & 255; Z = int(zi) % K; Z1 = (Z + 1) % K
    u = x * x * x * (x * (x * 6 - 15) + 10); v = y * y * y * (y * (y * 6 - 15) + 10); w = z * z * z * (z * (z * 6 - 15) + 10)
    A = PE[X] + Y; B = PE[X + 1] + Y; AA = PE[A]; AB = PE[A + 1]; BA = PE[B]; BB = PE[B + 1]
    g = GR[PE[AA + Z] & 15]; a0 = g[0] * x + g[1] * y + g[2] * z; g = GR[PE[BA + Z] & 15]; a1 = g[0] * (x - 1) + g[1] * y + g[2] * z
    g = GR[PE[AB + Z] & 15]; b0 = g[0] * x + g[1] * (y - 1) + g[2] * z; g = GR[PE[BB + Z] & 15]; b1 = g[0] * (x - 1) + g[1] * (y - 1) + g[2] * z
    g = GR[PE[AA + Z1] & 15]; c0 = g[0] * x + g[1] * y + g[2] * (z - 1); g = GR[PE[BA + Z1] & 15]; c1 = g[0] * (x - 1) + g[1] * y + g[2] * (z - 1)
    g = GR[PE[AB + Z1] & 15]; d0 = g[0] * x + g[1] * (y - 1) + g[2] * (z - 1); g = GR[PE[BB + Z1] & 15]; d1 = g[0] * (x - 1) + g[1] * (y - 1) + g[2] * (z - 1)
    p = (a0 + u * (a1 - a0)); q = (b0 + u * (b1 - b0)); r = (c0 + u * (c1 - c0)); t = (d0 + u * (d1 - d0)); p += v * (q - p); r += v * (t - r); return p + w * (r - p)

# ------------------------------------------------------------------ la bola en vuelo
LARGO = 5.2 # (radios de cola)
@njit(fastmath=True)
def c_bola(e1, e2, s, f, sem):
    """`s` radios hacia atrás desde el centro, (e1, e2) de través, `f` de 0 a 1 en el bucle."""
    if s < -1.25 or s > LARGO: return 0.0, 0.0
    ro = math.sqrt(e1 * e1 + e2 * e2); w = math.sqrt(max(0.0, 1 - s * s)) if s < 0 else (1 - s / LARGO) ** 0.60 * (1 + 0.16 * s * math.exp(-s * 0.9))
    if ro > w * 1.35 + 0.35: return 0.0, 0.0
    # (la cola corre hacia atrás: dos radios y medio por vuelta del bucle, lo mismo en todos los tamaños de ruido)
    z1 = s * 0.8 - 2 * f; z2 = s * 1.6 - 4 * f; z3 = s * 3.2 - 8 * f; q = 0.20 * min(1.0, max(0.0, s)); x = e1 + q * gnp(e1 * 0.9 + sem, e2 * 0.9, z1, 2 * 8); y = e2 + q * gnp(e1 * 0.9, e2 * 0.9 + sem + 5.0, z1, 2 * 8)
    n1 = abs(gnp(x * 1.5 + sem, y * 1.5, z1, 16)); n2 = abs(gnp(x * 2.7, y * 2.7 + sem, z2, 32)); n3 = abs(gnp(x * 5.1 + 3.0, y * 5.1 + sem, z3, 64))
    col = min(1.0, max(0.0, s * 0.42)); D = 0.95 * n1 + 0.50 * n2 + 0.26 * n3; d = w * (0.74 + D * (0.50 + 0.55 * col)) - ro - col * 0.42 * (1 - 1.5 * D)
    if d <= 0: return 0.0, 0.0
    return min(1.0, d / (0.10 + 0.16 * col)) * (1 - 0.72 * col), 1.16 - 0.200 * max(0.0, s) + 0.62 * min(0.4, d) - 0.95 * n2 - 0.62 * n1 - 0.30 * n3
@njit(parallel=True, fastmath=True)
def pinta_bola(W, H, ax, ay, den, R, ux, uy, uz, f, sem):
    o = np.zeros((3, H, W), np.float32); paso = 0.055; ax1, ay1, az1 = (0.0, 0.0, 1.0) if abs(uz) < 0.9 else (1.0, 0.0, 0.0)
    ex = uy * az1 - uz * ay1; ey = uz * ax1 - ux * az1; ez = ux * ay1 - uy * ax1; k = 1 / math.sqrt(ex * ex + ey * ey + ez * ez); ex *= k; ey *= k; ez *= k; gx = uy * ez - uz * ey; gy = uz * ex - ux * ez; gz = ux * ey - uy * ex; T0 = -(LARGO + 1.6)
    for iy in prange(H):
        for ix in range(W):
            sx = (ix + 0.5 - ax) / den / R; sy = (ay - iy - 0.5) / den / R; x0 = sx; y0 = 0.5 * sy; z0 = 0.8660254 * sy; jit = math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453; jit -= math.floor(jit); t = T0 + jit * paso; Tr = 1.0; ho = 0.0
            while t < -T0:
                px = x0; py = y0 + 0.8660254 * t; pz = z0 - 0.5 * t; s = -(px * ux + py * uy + pz * uz); r2 = px * px + py * py + pz * pz - s * s
                if r2 > 2.9 or s > LARGO + 0.1 or s < -1.3: t += max(paso, 0.35 * (math.sqrt(max(0.0, r2)) - 1.75)) if r2 > 3.1 else paso; continue
                ro, T = c_bola(px * ex + py * ey + pz * ez, px * gx + py * gy + pz * gz, s, f, sem); t += paso
                if ro < 0.004: continue
                a = 1 - math.exp(-ro * 9.0 * paso); ho += Tr * a * min(1.3, max(0.05, T)); Tr *= 1 - a
                if Tr < 0.015: break
            al = 1 - Tr
            if al > 0.01: o[0, iy, ix] = ho / al; o[1, iy, ix] = 0.25; o[2, iy, ix] = al
    return o
def bola(sem, z, den, n=16):
    """16 rumbos en el piso (0 va hacia la izquierda de la pantalla, girando como `rumboBola`) y uno más, el 16: la que cae derecho."""
    g = []; m = (LARGO + 0.6) * z
    for i in range(17):
        a = math.pi - i * math.pi / 8; u = (math.cos(a), -math.sin(a), 0.0) if i < 16 else (0.0, 0.0, -1.0); fx = -u[0]; fy = -(0.5 * u[1] + 0.866 * u[2]); iz = z * 1.6 + max(0, -fx) * m; de = z * 1.6 + max(0, fx) * m; ar = z * 1.6 + max(0, fy) * m; ab = z * 1.6 + max(0, -fy) * m
        W, H = int((iz + de) * den), int((ar + ab) * den); ax, ay = int(iz * den), int(ar * den); g.append([(pinta_bola(W, H, ax, ay, den, z, *u, k / n, sem * 7.3), ax, ay) for k in range(n)])
    return g, dict(lazo=1, rumbos=16)

# ------------------------------------------------------------------ la columna que revienta del piso
@njit(fastmath=True)
def c_columna(px, py, pz, t, T0, kd, alto, base, ero, soft, s, fino):
    """Todo en anchos de la columna (z = 1)."""
    if pz < max(0.0, base - 0.5) or pz > alto + 1.1: return 0.0, 0.0
    ro = math.sqrt(px * px + py * py); zn = min(1.0, max(0.0, (pz - base) / (alto - base + 1e-3))); cab = math.exp(-((pz - alto + 0.62) / 0.75) ** 2); w = 0.40 + 0.20 * zn + 0.42 * cab + 0.42 * math.exp(-pz * 3.2) * math.exp(-t * 4.0)
    if ro > w * 2.0 + 0.4: return 0.0, 0.0
    b = pz * 0.95 - 5.2 * t; x = px + 0.22 * gn(px * 1.1 + s, py * 1.1, b * 0.8); y = py + 0.22 * gn(px * 1.1, py * 1.1 + s, b * 0.8 + 4.0); d1 = abs(gn(x * 1.9 + s, y * 1.9, b * 1.35)); d2 = abs(gn(x * 4.0, y * 4.0 + s, b * 2.6)); D = 0.95 * d1 + 0.48 * d2
    if fino: D += 0.25 * abs(gn(x * 8.2 + 1.0, y * 8.2, b * 5.0)) + 0.12 * abs(gn(x * 16.5, y * 16.5, b * 9.7 + s))
    else: D += 0.09
    punta = max(0.0, (pz - alto) / 0.55) + max(0.0, (base - pz) / 0.5); d = w * (0.44 + 1.45 * D) - ro - punta * 0.8
    if d <= 0: return 0.0, 0.0
    rho = min(1.0, d / soft)
    if ero > 0: rho *= sua(ero - 0.42, ero + 0.02, 0.5 + 0.62 * gn(x * 1.5 + 9.0, y * 1.5, b * 0.9) + 0.34 * gn(x * 3.6, y * 3.6 + 2.0, b * 2.1) + (0.18 * gn(x * 8.0, y * 8.0, b * 4.4) if fino else 0.0))
    return rho, T0 - 0.44 * zn * zn + kd * (1.55 * (0.46 - D) + 0.9 * d) + 0.24 * (0.22 - d2)
@njit(parallel=True, fastmath=True)
def pinta_columna(W, H, ax, ay, den, R, t0, T0, kd, alto, base, ero, soft, sig, s):
    o = np.zeros((3, H, W), np.float32); lx, ly, lz = -0.52, -0.42, 0.744; paso = 0.045; L = 1.75
    for iy in prange(H):
        for ix in range(W):
            sx = (ix + 0.5 - ax) / den / R; sy = (ay - iy - 0.5) / den / R; x0 = sx; y0 = 0.5 * sy; z0 = 0.8660254 * sy
            if abs(x0) > L: continue
            tc = -y0 / 0.8660254; h = math.sqrt(L * L - x0 * x0) / 0.8660254; jit = math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453; jit -= math.floor(jit); t = tc - h + jit * paso; Tr = 1.0; ho = 0.0; lu = 0.0
            while t < tc + h:
                p, q, w = x0, y0 + 0.8660254 * t, z0 - 0.5 * t; ro, T = c_columna(p, q, w, t0, T0, kd, alto, base, ero, soft, s, True); t += paso
                if ro < 0.004: continue
                a = 1 - math.exp(-ro * sig * paso); r1, _t = c_columna(p + lx * 0.12, q + ly * 0.12, w + lz * 0.12, t0, T0, kd, alto, base, ero, soft, s, False); r2, _t = c_columna(p + lx * 0.33, q + ly * 0.33, w + lz * 0.33, t0, T0, kd, alto, base, ero, soft, s, False)
                ho += Tr * a * min(1.35, max(0.0, max(T, 0.24 * min(1.0, max(0.0, T + 0.62))))); lu += Tr * a * (0.10 + 0.90 * math.exp(-1.5 * r1 - 1.1 * r2)); Tr *= 1 - a
                if Tr < 0.015: break
            al = 1 - Tr
            if al > 0.01: o[0, iy, ix] = ho / al; o[1, iy, ix] = lu / al; o[2, iy, ix] = al
    return o
def columna(sem, z, den, n=36, fps=30):
    r = np.random.default_rng(sem * 71 + 3); s = r.random() * 70 + 9; an, ar, ab = 1.9 * z, 7.4 * z, 0.75 * z; W, H = int(2 * an * den), int((ar + ab) * den); ax, ay = W // 2, int(ar * den); out = []
    chis = [(r.random() * 6.2832, r.uniform(1.6, 4.2), r.uniform(6, 15), r.uniform(0.35, 1.0), r.uniform(0.5, 1.0), r.uniform(0, 0.25)) for _ in range(int(12 + z * 0.4))]
    for k in range(n):
        t = (k + 0.5) / fps; alto = 0.45 + 5.1 * (1 - math.exp(-t / 0.20)) + 1.2 * t; base = 5.4 * max(0.0, t - 0.50) ** 1.35; T0 = 1.42 * math.exp(-t / 0.62) - 0.10 - 0.62 * max(0.0, t - 0.30); kd = 1.10 * (1 - 0.66 * float(sua(0.40, 1.05, t))); ero = 1.34 * float(sua(0.44, 1.20, t))
        o = pinta_columna(W, H, ax, ay, den, z, t, T0, kd, alto, base, ero, 0.06 + 0.30 * t, 13.0 * math.exp(-t * 1.1), s)
        for a, e, v, vida, g, ini in chis:
            q1 = t - ini
            if q1 < 0 or q1 > vida: continue
            f = lambda q: (math.cos(a) * e * q / (1 + 1.2 * q), math.sin(a) * e * q / (1 + 1.2 * q), 0.2 + v * q / (1 + 1.5 * q) - 2.6 * q * q); p = lambda q: (ax + f(q)[0] * z * den, ay - (0.5 * f(q)[1] + 0.866 * max(0, f(q)[2])) * z * den); raya(o, *p(max(0, q1 - 0.045)), *p(q1), max(0.55, (0.55 + 0.014 * z) * g * den * 0.6), 1.28 * (1 - 0.6 * q1 / vida), min(1.0, 3 * (1 - q1 / vida)))
        out.append((o, ax, ay))
    return [out], {}

# ------------------------------------------------------------------ la onda: un muro de llamas que corre por el piso
@njit(fastmath=True)
def c_onda(px, py, pz, R, a, T0, ero, s, tau, fino):
    """R el radio de ahora y `a` el grueso, en las mismas unidades que el punto (z = 1 el radio final)."""
    if pz < 0: return 0.0, 0.0
    ro = math.sqrt(px * px + py * py) + 1e-6; e = (ro - R) / a; h = pz / a
    if e < -5.0 or e > 2.9 or h > 5.2: return 0.0, 0.0
    ux = px / ro; uy = py / ro; b = tau * 3.2; g = 0.055 / a # (el ruido va pegado a la onda: angosto a lo largo del anillo y estirado hacia donde corre)
    f = 7.5 * (0.35 + 0.65 * R); lar = e * 0.30; d1 = abs(gn(ux * f + s, uy * f, lar - b + pz / a * 0.45)); d2 = abs(gn(ux * f * 2.1, uy * f * 2.1 + s, lar * 2.0 - b * 1.7 + pz / a * 0.9)); D = 0.95 * d1 + 0.48 * d2
    if fino: D += 0.25 * abs(gn(ux * f * 4.3 + 2.0, uy * f * 4.3, lar * 3.6 - b * 2.6 + pz / a * 1.7)) + 0.12 * abs(gn(ux * f * 8.8, uy * f * 8.8 + s, lar * 6.5 - b * 3.8 + pz / a * 3.0))
    else: D += 0.09
    # (la cresta va adelante, alta y echada hacia afuera; atrás queda la cola baja que se apaga)
    ee = e - 0.24 * h - 1.5 * (D - 0.40); cre = math.exp(-(ee / (0.62 if ee > 0 else 1.15)) ** 2); top = (3.5 * cre + 0.62 * math.exp(min(0.0, ee) * 0.62) * (1.0 if ee < 0.6 else 0.0)) * (0.22 + 1.75 * D); d = top - h
    if d <= 0: return 0.0, 0.0
    rho = min(1.0, d / 0.42) * (1.0 if ee > -1.2 else math.exp((ee + 1.2) * 0.7))
    if ero > 0: rho *= sua(ero - 0.42, ero + 0.02, 0.5 + 0.62 * gn(ux * f * 0.8 + 9.0, uy * f * 0.8, lar - b * 0.7) + 0.40 * gn(ux * f * 2.4, uy * f * 2.4 + 2.0, lar * 2.0 - b + pz / a))
    return rho, T0 + 0.34 * cre - 0.150 * h + 0.09 * min(0.0, ee) + 0.85 * (0.44 - D) + 0.20 * min(1.0, d)
@njit(parallel=True, fastmath=True)
def pinta_onda(W, H, ax, ay, den, Z, R, a, T0, ero, sig, s, tau):
    """(2, 3, H, W): la mitad de atrás y la de adelante."""
    o = np.zeros((2, 3, H, W), np.float32); lx, ly, lz = -0.52, -0.42, 0.744; paso = 0.22 * a; tope = 5.3 * a; RM = R + 2.9 * a; Rm = max(0.0, R - 5.0 * a)
    for iy in prange(H):
        for ix in range(W):
            sx = (ix + 0.5 - ax) / den / Z; sy = (ay - iy - 0.5) / den / Z; x0 = sx; y0 = 0.5 * sy; z0 = 0.8660254 * sy; jit = math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453; jit -= math.floor(jit)
            t = (z0 - tope) / 0.5 + jit * paso; fin = z0 / 0.5; Tr = 1.0; ho = 0.0; lu = 0.0; cara = -1 # (de z = tope a z = 0)
            while t < fin:
                p, q, w = x0, y0 + 0.8660254 * t, z0 - 0.5 * t; r2 = p * p + q * q
                if r2 > RM * RM or r2 < Rm * Rm: t += paso; continue
                ro, T = c_onda(p, q, w, R, a, T0, ero, s, tau, True); t += paso
                if ro < 0.004: continue
                nc = 0 if q > 0 else 1
                if cara >= 0 and nc != cara: # (el rayo pasa de una mitad a la otra: se guarda lo de esta)
                    al = 1 - Tr
                    if al > 0.01: o[cara, 0, iy, ix] = ho / al; o[cara, 1, iy, ix] = lu / al; o[cara, 2, iy, ix] = al
                    Tr = 1.0; ho = 0.0; lu = 0.0
                cara = nc; A = 1 - math.exp(-ro * sig * paso / a); r1, _t = c_onda(p + lx * 0.45 * a, q + ly * 0.45 * a, w + lz * 0.45 * a, R, a, T0, ero, s, tau, False); r2_, _t = c_onda(p + lx * 1.2 * a, q + ly * 1.2 * a, w + lz * 1.2 * a, R, a, T0, ero, s, tau, False)
                ho += Tr * A * min(1.35, max(0.0, max(T, 0.24 * min(1.0, max(0.0, T + 0.62))))); lu += Tr * A * (0.10 + 0.90 * math.exp(-1.4 * r1 - 1.0 * r2_)); Tr *= 1 - A
            al = 1 - Tr
            if al > 0.01 and cara >= 0: o[cara, 0, iy, ix] = ho / al; o[cara, 1, iy, ix] = lu / al; o[cara, 2, iy, ix] = al
    return o
def onda(sem, z, den, n=24, fps=24):
    r = np.random.default_rng(sem * 31 + 5); s = r.random() * 60 + 13; W, H = int(2.6 * z * den), int((0.72 + 1.02) * z * den); ax, ay = W // 2, int(1.02 * z * den); g = [[], []]
    for k in range(n):
        t = (k + 0.6) / fps; R = 0.98 * (1 - math.exp(-t / 0.155)) + 0.05 * t; a = 0.085 * (0.55 + 0.75 * float(sua(0.0, 0.16, t))) * (1 - 0.35 * float(sua(0.45, 1.0, t))) * (60 / z) ** 0.22; T0 = 1.16 * math.exp(-t / 0.46) - 0.08; o = pinta_onda(W, H, ax, ay, den, z, R, a, T0, 1.36 * float(sua(0.24, 0.98, t)), 2.6 * math.exp(-t * 0.8), s, t)
        for q in (0, 1): g[q].append((o[q], ax, ay))
    return g, dict(capas=2)

# ------------------------------------------------------------------ la llama de pie, en bucle
# Una llama no es un bulto que tiembla: son lenguas sueltas. Cada una nace abajo, se estira, se afina, se suelta de la raíz y se apaga en el aire, y mientras tanto otra ya nació al lado.
@njit(fastmath=True)
def c_hoguera(px, py, pz, f, s, LE, n, zt):
    """Todo en anchos de la llama. LE: las lenguas vivas en este cuadro (x, y, raíz, punta, ancho, vaivén, fase, giro, brillo). `f` de 0 a 1 en el bucle: el ruido sube un número entero de vueltas, así cierra sin costura."""
    if pz < -0.02 or pz > zt: return 0.0, 0.0
    a = 0.05 + 0.15 * min(1.0, pz / 1.3); wx = gnp(px * 1.5 + s, py * 1.5, pz * 1.0 - 4 * f, 4); wy = gnp(px * 1.5, py * 1.5 + s + 3.0, pz * 1.0 - 4 * f, 4); w2 = gnp(px * 3.6 + 9.0, py * 3.6 + s, pz * 2.2 - 8 * f, 8)
    x = px + a * (1.35 * wx + 0.55 * w2); y = py + a * (1.35 * wy - 0.55 * w2); z = pz + 0.10 * a * w2
    n2 = abs(gnp(x * 4.6, y * 4.6 + s, pz * 1.3 - 8 * f, 8)); n3 = abs(gnp(x * 9.5 + 2.0, y * 9.5 + s, pz * 2.8 - 16 * f, 16)); D = 0.62 * n2 + 0.32 * n3
    q = 0.0; qt = 0.0; qb = 0.0
    for i in range(n):
        z0 = LE[i, 2]; z1 = LE[i, 3]
        if z < z0 or z > z1: continue
        t = (z - z0) / (z1 - z0); k = z / 1.6; conv = 1 - 0.62 * min(1.0, k) ** 0.9; cx = LE[i, 0] * conv + LE[i, 5] * t * t * math.sin(6.2831853 * (0.55 * z - LE[i, 8] * f) + LE[i, 6]); cy = LE[i, 1] * conv
        ca = math.cos(LE[i, 7]); sa = math.sin(LE[i, 7]); u = (x - cx) * ca + (y - cy) * sa; v = (y - cy) * ca - (x - cx) * sa; so = min(1.0, z0 * 5)
        r = LE[i, 4] * (1.30 + 0.77 * so) * (t + 0.02 * (1 - so)) ** (0.16 + 0.76 * so) * (1 - t) ** 0.95 # (`so`: ya se soltó, y la cola también se afina)
        d = r * (0.60 + 0.95 * D) - math.sqrt(u * u + 2.6 * v * v)
        if d > -0.30: g = math.exp(30.0 * d); q += g; qt += g * (0.74 * t ** 1.25 + 0.14 * so); qb += g * LE[i, 9]
    if q <= 1.0: return 0.0, 0.0 # (las lenguas se funden donde se tocan: con el máximo a secas quedaban gajos, como dientes de ajo)
    md = math.log(q) / 30.0; T = 1.38 - (qt - qb) / q - 0.36 * (1 - min(1.0, md / 0.12)) ** 2 + 0.7 * min(0.16, md) - 0.80 * n2 - 0.38 * n3 - 0.46 * (1 - min(1.0, md / 0.045)) ** 1.6; pi_ = sua(0.0, 0.20, pz); T -= 0.30 * (1 - pi_) # (el filo va rojo: con calor alto y poca tinta quedaba gris)
    return min(1.0, md / 0.035) * sua(0.10, 0.34, T) * (0.10 + 0.90 * pi_), T # (pegada al combustible la llama casi no se ve)
@njit(parallel=True, fastmath=True)
def pinta_hoguera(W, H, ax, ay, den, R, f, s, LE, n, zt):
    o = np.zeros((3, H, W), np.float32); paso = 0.026; L = 1.05
    for iy in prange(H):
        for ix in range(W):
            sx = (ix + 0.5 - ax) / den / R; sy = (ay - iy - 0.5) / den / R; x0 = sx; y0 = 0.5 * sy; z0 = 0.8660254 * sy
            if abs(x0) > L: continue
            tc = -y0 / 0.8660254; h = math.sqrt(L * L - x0 * x0) / 0.8660254; jit = math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453; jit -= math.floor(jit); t = tc - h + jit * paso; Tr = 1.0; ho = 0.0
            while t < tc + h:
                ro, T = c_hoguera(x0, y0 + 0.8660254 * t, z0 - 0.5 * t, f, s, LE, n, zt); t += paso
                if ro < 0.004: continue
                a = 1 - math.exp(-ro * 13.0 * paso); ho += Tr * a * min(1.3, max(0.05, T)); Tr *= 1 - a
                if Tr < 0.015: break
            al = 1 - Tr
            if al > 0.01: o[0, iy, ix] = ho / al; o[1, iy, ix] = 0.2; o[2, iy, ix] = al
    return o
def hoguera(sem, z, den, n=32):
    r = np.random.default_rng(sem * 17 + 2); s = r.random() * 40 + 3; an, ar, ab = 1.15 * z, 2.75 * z, 0.42 * z; W, H = int(2 * an * den), int((ar + ab) * den); ax, ay = W // 2, int(ar * den); out = []
    N = int(round(4 + 2.1 * math.sqrt(max(0, z - 8)))); vu = lambda i: (2 if z > 24 else 3) if i % 3 else (1 if z > 34 else 2); L = [] # (N lenguas; `vu`: cuántas veces nace cada una en el bucle)
    for i in range(N):
        a = i * 2.39996 + r.random() * 0.7; q = math.sqrt((i + 0.35) / N) * 0.40; L.append((math.cos(a) * q, math.sin(a) * q, r.random(), vu(i), (2.55 - 2.3 * q) * r.uniform(0.80, 1.10), r.uniform(0.15, 0.22) * (1.10 - q) * (1.0 + 1.3 / math.sqrt(N)), r.uniform(0.05, 0.17), r.random() * 6.28, r.random() * 3.14, r.integers(1, 3), r.uniform(-0.08, 0.06)))
    C = [] # (la cama: lenguas cortas que suben y bajan sin soltarse, donde nacen las otras)
    NC = int(N * 1.1) + 4
    for i in range(NC): a = i * 2.39996 + 1.1; q = math.sqrt((i + 0.5) / NC) * 0.42; C.append((math.cos(a) * q, math.sin(a) * q, r.random(), vu(i) + 1, r.uniform(0.62, 1.20) * (1.15 - 0.9 * q), r.uniform(0.11, 0.17) * (1.0 + 0.8 / math.sqrt(N)), r.uniform(0.02, 0.06), r.random() * 6.28, r.random() * 3.14, 1, r.uniform(-0.12, 0.02)))
    chis = [(r.random() * 6.2832, r.uniform(0.05, 0.4), r.uniform(1.9, 2.9), r.random(), r.uniform(0.5, 1.0), r.uniform(0.35, 0.7)) for _ in range(int(3 + z * 0.14))]
    for k in range(n):
        f = k / n; LE = np.zeros((N + len(C), 10), np.float32); m = 0; zt = 0.62
        for bx, by, ph, v, al, an_, vai, fa, gi, sub, br in C: pun = al * (0.42 + 0.58 * math.sin(math.pi * ((f * v + ph) % 1.0)) ** 0.8); LE[m] = (bx, by, 0, pun, an_, vai, fa, gi, sub, br); m += 1; zt = max(zt, pun)
        for bx, by, ph, v, al, an_, vai, fa, gi, sub, br in L:
            u = (f * v + ph) % 1.0; pun = al * (1 - (1 - min(1.0, u / 0.72)) ** 1.8) * (1 + 0.16 * max(0.0, u - 0.72) / 0.28); rai = 0.0 if u < 0.42 else al * 0.86 * ((u - 0.42) / 0.58) ** 1.7
            if pun - rai < 0.05: continue
            LE[m] = (bx, by, rai, pun, an_ * (0.55 + 0.45 * min(1.0, u / 0.25)) * (1 - 0.62 * max(0.0, u - 0.42) / 0.58), vai, fa, gi, sub, br - 0.30 * max(0.0, u - 0.5)); m += 1; zt = max(zt, pun)
        o = pinta_hoguera(W, H, ax, ay, den, z, f, s, LE, m, zt)
        for a, d, v, ph, g, vida in chis:
            q = (f + ph) % 1.0
            if q > vida: continue
            u = lambda t: (math.cos(a) * d * (1 + 2.0 * t) + 0.10 * math.sin(9 * t + a * 3), math.sin(a) * d, 0.55 + v * t / vida * (1.0 - 0.18 * t / vida)); p = lambda t: (ax + u(t)[0] * z * den, ay - (0.5 * u(t)[1] + 0.866 * u(t)[2]) * z * den); raya(o, *p(max(0, q - 0.03)), *p(q), max(0.5, (0.45 + 0.012 * z) * g * den * 0.55), 1.15 * (1 - 0.6 * q / vida), min(1.0, 3 * (1 - q / vida), q * 14))
        out.append((o, ax, ay))
    return [out], dict(lazo=1)

def paleta(o, fondo=None):
    """Para mirar: los tres planos con los tonos del fuego."""
    q = lambda s: np.array([[int(x[i:i + 2], 16) for i in (0, 2, 4)] for x in s.split()], np.float32)
    F = q('140405 3a0806 6e1208 a8240a dc480e f87818 ffa62a ffd04a fff08c fffce4'); Hu = q('0c090b 171214 241c1e 352a2b 4a3c3b 62524e 7c6a63')
    def ra(P, v): v = np.clip(v, 0, 1) * (len(P) - 1); i = np.minimum(v.astype(int), len(P) - 2); f = (v - i)[..., None]; return P[i] * (1 - f) + P[i + 1] * f
    c = ra(F, o[0] / 1.15); h = ra(Hu, o[1]); m = np.clip((o[0] - 0.06) / 0.26, 0, 1)[..., None]; m = m * m * (3 - 2 * m); return h * (1 - m) + c * m
def ver(que, sem, z, den, sal, zo, cada):
    t0 = time.time(); g, meta = globals()[que](sem, z, den); print('cuadros', len(g[0]), 'tarda', round(time.time() - t0, 1), 's'); im = lambda o: Image.fromarray(np.dstack([paleta(o), np.clip(o[2], 0, 1) * 255]).astype(np.uint8), 'RGBA')
    L = [[q[3]] for q in g] if meta.get('rumbos') else [[q[k] for q in g] for k in range(0, len(g[0]), cada)]; T = [[im(o).resize((max(1, int(o.shape[2] * zo)), max(1, int(o.shape[1] * zo))), Image.NEAREST if zo >= 1 else Image.LANCZOS) for o, _, _ in c] for c in L]; tw = max(i.width for c in T for i in c); th = max(i.height for c in T for i in c); col = max(1, min(len(T), 1900 // tw)); fil = (len(T) + col - 1) // col; S = Image.new('RGB', (col * tw, fil * th), (58, 52, 48))
    for k, c in enumerate(T):
        for i in c: S.paste(i, ((k % col) * tw, (k // col) * th), i)
    S.save(sal, quality=92)
if __name__ == '__main__' and sys.argv[1:2] == ['ver']: _, _, que, sem, z, den, sal, zo, cada = sys.argv; ver(que, int(sem), float(z), float(den), sal, float(zo), int(cada))
# ------------------------------------------------------------------ las hojas del juego: (escena, semilla, tamaño en puntos, puntos de hoja por punto)
H = {
    'estallido_c1': ('estallido', 1, 15, 2), 'estallido_c2': ('estallido', 2, 15, 2), 'estallido_c3': ('estallido', 5, 17, 2), 'estallido_s1': ('estallido', 8, 21, 2), 'estallido_s2': ('estallido', 11, 22, 2),
    'estallido_m1': ('estallido', 3, 28, 2), 'estallido_m2': ('estallido', 4, 30, 2), 'estallido_l1': ('estallido', 9, 38, 1.5), 'estallido_g1': ('estallido', 12, 48, 1.5), 'estallido_g2': ('estallido', 7, 52, 1.5), 'estallido_x': ('estallido', 6, 86, 1),
    'hoguera_p1': ('hoguera', 1, 9, 2), 'hoguera_p2': ('hoguera', 2, 11, 2), 'hoguera_c1': ('hoguera', 3, 16, 2), 'hoguera_c2': ('hoguera', 4, 18, 2), 'hoguera_m': ('hoguera', 5, 27, 2), 'hoguera_g': ('hoguera', 6, 42, 1.5),
    'bola_c': ('bola', 1, 5, 2), 'bola_m': ('bola', 2, 8, 2), 'bola_g': ('bola', 3, 13, 1.5), 'columna_c': ('columna', 1, 16, 2), 'columna_g': ('columna', 2, 32, 1.5),
    'onda_c': ('onda', 1, 42, 2), 'onda_s': ('onda', 5, 58, 1.5), 'onda_m': ('onda', 2, 76, 1.5), 'onda_l': ('onda', 6, 99, 1), 'onda_g': ('onda', 3, 124, 1), 'onda_x': ('onda', 4, 164, 1),
}
FPS = dict(estallido=24, bola=24, columna=30, onda=24, hoguera=20); TOPE_CALOR = 1.3
TEL = os.environ.get('TEL') == '1' # (TEL=1: el juego de hojas del teléfono, donde el lienzo va a un punto por punto del juego: volumen1.json. Lo que ya va a uno usa la misma hoja)
def empaca(nom, sal):
    es, sem, z, den = H[nom]; den = 1 if TEL else den; g, meta = globals()[es](sem, z, den); paso = 3 if den == 1.5 else int(den); dv = 2 if den == 1.5 else 1; cu = []; pone = []; X = Y = alto = 0; ANCHO = 1020
    if not meta.get('lazo'): # (hasta el último cuadro que todavía dice algo)
        n = [sum(float(q[k][0][2].sum()) for q in g) for k in range(len(g[0]))]; m = max(n); f = len(n)
        while f > 1 and n[f - 1] < m * 0.012: f -= 1
        g = [q[:f] for q in g]
    for q in g:
        fila = []
        for o, ax, ay in q:
            ys, xs = np.nonzero(o[2] > 0.02)
            if not len(ys): fila.append([0, 0, 0, 0, 0, 0]); continue
            # (el recorte cae en puntos enteros del juego contados desde el ancla)
            x0 = ax - math.ceil((ax - xs.min()) / paso) * paso; y0 = ay - math.ceil((ay - ys.min()) / paso) * paso; w = math.ceil((xs.max() + 1 - x0) / paso) * paso; h = math.ceil((ys.max() + 1 - y0) / paso) * paso
            P = np.zeros((3, h, w), np.float32); a0, b0, a1, b1 = max(0, x0), max(0, y0), min(o.shape[2], x0 + w), min(o.shape[1], y0 + h); P[:, b0 - y0:b1 - y0, a0 - x0:a1 - x0] = o[:, b0:b1, a0:a1]
            # (afuera del dibujo el calor y la luz siguen lo de al lado: comprimido, un borde contra cero ensucia el canto)
            lejos = P[2] <= 0.02
            if lejos.any():
                from scipy.ndimage import distance_transform_edt as dt
                i = dt(lejos, return_distances=False, return_indices=True); P[0] = P[0][tuple(i)]; P[1] = P[1][tuple(i)]
            if X + w > ANCHO: X = 0; Y += alto + 2; alto = 0
            pone.append((P, X, Y)); k = paso // dv if den == 1.5 else paso; esc = lambda v: int(round(v / den)); fila.append([X, Y, esc(w), esc(h), esc(ax - x0), esc(ay - y0)]); X += w + 2; alto = max(alto, h)
        cu.append(fila)
    W = max(x + p.shape[2] for p, x, _ in pone); T = Y + alto; im = np.zeros((3 * T, W), np.uint8)
    for P, x, y in pone:
        for i, m in ((0, 255 / TOPE_CALOR), (1, 255), (2, 255)): im[i * T + y:i * T + y + P.shape[1], x:x + P.shape[2]] = np.clip(P[i] * m + 0.5, 0, 255).astype(np.uint8)
    pre = 'v1_' if TEL else 'v_'; f = pre + nom + '.webp'; Image.fromarray(im, 'L').convert('RGB').save(os.path.join(sal, f), quality=84 if TEL else 80, method=6); return dict(w=W, h=T, f=pre + nom, planos=1, den=den, fps=FPS[es], cu=cu, **meta), os.path.getsize(os.path.join(sal, f))
if __name__ == '__main__' and sys.argv[1:2] != ['ver']:
    solo = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] else list(H); sal = sys.argv[2] if len(sys.argv) > 2 else SAL; os.makedirs(sal, exist_ok=True); J = os.path.join(sal, 'volumen1.json' if TEL else 'volumen.json'); M = json.load(open(J)) if os.path.exists(J) else {}
    for nom in [h for h in H if any(h.startswith(s) for s in solo)]:
        if TEL and H[nom][3] == 1: M[nom] = json.load(open(os.path.join(sal, 'volumen.json')))[nom]; json.dump(M, open(J, 'w'), separators=(',', ':')); continue
        t0 = time.time(); m, b = empaca(nom, sal); M = json.load(open(J)) if os.path.exists(J) else {}; M[nom] = m; json.dump(M, open(J, 'w'), separators=(',', ':')); print(nom, m['w'], 'x', m['h'], 'cuadros', sum(len(q) for q in m['cu']), b // 1024, 'KB', round(time.time() - t0, 1), 's', flush=True)
    print('LISTO')
