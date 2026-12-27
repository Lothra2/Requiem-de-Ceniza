"""La Abadesa del pozo (acto 1), como su retrato: máscara de porcelana partida, toca blanca, hábito quemado que se deshace en brasa, manos de hueso
largas, corona de velas e incensario."""
import sys, os, math, numpy as np
from numba import njit
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot

# ------------------------------------------------------------------ la cara (origen en el centro de la cabeza, mira a -Y)
@njit(cache=True, fastmath=True)
def grieta(x, y, z):
    """Cuánto falta para el filo de la grieta que parte la cara (en x) y su ancho a esta altura."""
    c = 0.0035 + 0.150 * z + 0.0085 * ruido(z * 21 + 3, 0.3, 0.7) + 0.0040 * ruido(z * 70, 5.1, 2.0)
    w = 0.0013 + 0.0046 * suave(0.118, 0.045, z) * suave(-0.112, -0.05, z) * (0.55 + 0.6 * abs(ruido(z * 34, 1.7, 9.0)))
    return x - c, w
@njit(cache=True, fastmath=True)
def cara(x, y, z):
    """La máscara de su retrato: loza lisa y sin boca, una nariz apenas, dos cuencas vacías y la grieta que la parte. Lo roto va solo junto a la grieta (las rayas finas y las ramas encendidas, en la materia)."""
    X = abs(x)
    d = huevo(x, y, z, 0, 0.012, 0.026, 0.0755, 0.096, 0.108)
    d = une(d, huevo(x, y, z, 0, -0.028, -0.050, 0.0505, 0.061, 0.068), 0.070)                 # maxilar
    d = une(d, huevo(x, y, z, 0, -0.068, -0.099, 0.0165, 0.0165, 0.0150), 0.045)               # mentón, en punta
    d = une(d, huevo(X, y, z, 0.035, -0.062, -0.022, 0.020, 0.019, 0.017), 0.042)              # pómulo
    d = une(d, hueso(X, y, z, 0.006, -0.0815, 0.0320, 0.043, -0.0705, 0.0345, 0.0060, 0.0040), 0.026) # ceja
    d = quita(d, huevo(X, y, z, 0.053, -0.074, -0.056, 0.008, 0.009, 0.024), 0.045)            # la mejilla apenas hundida
    d = une(d, hueso(x, y, z, 0, -0.0825, 0.0260, 0, -0.0930, -0.0190, 0.0036, 0.0056), 0.024) # nariz: un filo que se pierde
    # cuencas: caen hacia afuera, hondas y vacías, con el canto redondo de la loza
    ex, ez = giro(X - 0.0318, z - 0.0085, 0.17); d = quita(d, huevo(ex, y, ez, 0, -0.088, 0, 0.0240, 0.030, 0.0136), 0.0052)
    if y < 0.0:
        g, w = grieta(x, y, z); a, b, q = celdas(x * 98 + 0.6 * ruido(x * 60, y * 60, z * 60), 0.4, z * 98 + 0.6 * ruido(x * 60, 3.0, z * 60), 5); cerca = suave(0.0165, 0.004, abs(g)) * suave(0.108, 0.085, z) * suave(-0.112, -0.09, z)
        if q < cerca * 0.62: d = d + 0.0030 * suave(0.0, 0.16, b - a) * suave(0.0165, 0.010, abs(g))   # los pedacitos que se cayeron del filo
        d -= 0.0009 * suave(w + 0.0045, w + 0.0006, abs(g)) * suave(0.0, 0.05, 0.11 - z)                # el labio de la loza, apenas levantado
        d = quita(d, max(abs(g) - w, -(d + 0.0100)), 0.0010)
    return d

# ------------------------------------------------------------------ la toca: ceñida a la frente, y el paño que baja al pecho
@njit(cache=True, fastmath=True)
def toca(x, y, z):
    d = huevo(x, y, z, 0, 0.014, 0.024, 0.0865, 0.106, 0.1175); d = une(d, huevo(x, y, z, 0, -0.022, -0.064, 0.0655, 0.0745, 0.0745), 0.05)
    u = min(1.0, max(0.0, (-0.060 - z) / 0.215)); cy = -0.012 + 0.135 * u; an = math.atan2(x, -(y - cy)); r = 0.060 + 0.010 * u + 0.098 * u * u * u
    # arrugas a lo ancho, que se juntan y se separan (el paño sobra en el cuello)
    pl = 0.0062 * math.sin(z * 165 + 6.5 * ruido(an * 1.5, z * 15, 1.0) + 2.6 * abs(an)) * (0.35 + 0.65 * abs(ruido(an * 1.7, z * 21, 4.0))) * suave(0.02, 0.25, u) + 0.004 * ruido(an * 4, z * 20, 8.0)
    cu = math.sqrt((x / 1.12) ** 2 + (y - cy) ** 2) - r - pl; cu = max(cu, z, -0.272 - z + 0.012 * ruido(an * 5, 0.0, 3.0), y - 0.075 - 0.10 * u); d = une(d, cu * 0.8, 0.045)
    d += 0.0011 * math.sin(x * 230 + 6 * ruido(x * 14, y * 14, z * 14)) * suave(0.05, 0.09, z)
    d = une(d, max(abs(z - 0.070 - 0.10 * (y + 0.09)) - 0.0026, d - 0.0036, y - 0.05), 0.004)       # la banda de la frente
    ab = huevo(x, y, z, 0, -0.130, -0.010, 0.0615, 0.112, 0.0975); d2 = quita(d, ab, 0.006); return une(d2, max(abs(ab) - 0.0040, d - 0.0026, y + 0.02), 0.011) + 0.0004 * ruido(x * 90, y * 90, z * 90)

# ------------------------------------------------------------------ las manos: hueso y piel, dedos que no terminan
LARGO = {'indice': (0.076, 0.050, 0.040), 'medio': (0.084, 0.056, 0.043), 'anular': (0.078, 0.052, 0.041), 'menique': (0.060, 0.039, 0.034)}
DEDOS = ['pulgar', 'indice', 'medio', 'anular', 'menique']
def mano_huesos(dobla, abre, pulgar=((0.052, -0.010, -0.066), (0.071, -0.013, -0.112), (0.078, -0.006, -0.152))):
    """La mano derecha que cuelga (hacia -Z, la palma a +Y, el pulgar a +X): 5 dedos x 4 puntos. `dobla`: grados de cada nudillo por dedo; `abre`: grados a los lados."""
    J = np.zeros((5, 4, 3)); J[0, 0] = (0.020, 0.0, -0.030); J[0, 1:] = pulgar
    for i, d in enumerate(DEDOS[1:]):
        J[i + 1, 0] = ((0.0315, 0.0095, -0.0125, -0.0335)[i], (-0.003, -0.0065, -0.004, 0.001)[i], (-0.100, -0.104, -0.100, -0.092)[i]); a = 0.0; p = J[i + 1, 0].copy()
        for k in range(3): a += math.radians(dobla[i][k]); q = math.radians(abre[i]); v = np.array([math.sin(q) * math.cos(a), math.sin(a), -math.cos(q) * math.cos(a)]); p = p + v / np.linalg.norm(v) * LARGO[d][k]; J[i + 1, k + 1] = p
    return J
def campo_mano(J, A=(0.0, 0.0, 1.0)):
    """`A`: hacia dónde queda el codo, visto desde la mano."""
    J = J.copy(); ax, ay, az = (float(q) * 0.24 for q in np.asarray(A) / np.linalg.norm(A))
    @njit(fastmath=True)
    def mano(x, y, z):
        d = hueso(x, y, z, ax - 0.0085, ay, az, -0.0085, 0.0, 0.004, 0.0195, 0.0125); d = une(d, hueso(x, y, z, ax + 0.0105, ay, az, 0.0090, 0.0, 0.004, 0.0195, 0.0130), 0.010)   # cúbito y radio
        d = une(d, bola(x, y, z, -0.0150, -0.0065, 0.006, 0.0085), 0.008)
        for i in range(1, 5):
            b = J[i, 0]; d = une(d, hueso(x, y, z, b[0] * 0.36, 0.0025, -0.012, b[0], b[1] + 0.001, b[2], 0.0128, 0.0092), 0.011)                 # palma
        for i in range(1, 5):
            b = J[i, 0]; d = une(d, hueso(x, y, z, b[0] * 0.45, -0.0125, -0.010, b[0], b[1] - 0.0085, b[2] + 0.004, 0.0024, 0.0030), 0.0045)       # tendones
        for i in range(5):
            f = 1.0 if i else 1.12
            for k in range(3):
                a, b = J[i, k], J[i, k + 1]; r0 = (0.0070, 0.0058, 0.0050)[k] * f; r1 = (0.0060, 0.0050, 0.0036)[k] * f; e = hueso(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], r0, r1)
                if k < 2: e = une(e, bola(x, y, z, b[0], b[1] - 0.0014, b[2], (0.0088, 0.0074)[k] * f), 0.0045)
                d = une(d, e, 0.0055 if k else 0.008)
            d = une(d, bola(x, y, z, J[i, 0, 0], J[i, 0, 1] - 0.0028, J[i, 0, 2], 0.0102 if i else 0.0085), 0.006)                                  # nudillo
            a, b = J[i, 2], J[i, 3]; vx, vy, vz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; l = math.sqrt(vx * vx + vy * vy + vz * vz); vx, vy, vz = vx / l, vy / l, vz / l
            d = une(d, hueso(x, y, z, b[0] - vx * 0.012, b[1] - vy * 0.012 - 0.0014, b[2] - vz * 0.012, b[0] + vx * 0.030, b[1] + vy * 0.030 + 0.0045, b[2] + vz * 0.030, 0.0034, 0.0006), 0.0022)   # la uña, larga
        w = 0.0009 * math.sin((z + 0.3 * x) * 900 + 5 * ruido(x * 60, y * 60, z * 60)) * abs(ruido(x * 38, y * 38, z * 38)); return d + w + 0.0010 * fbm(x * 70, y * 70, z * 70, 3)
    return mano
def mano(J, tris=15000, h=0.0016, A=(0.0, 0.0, 1.0)):
    A = np.asarray(A) / np.linalg.norm(A); P = np.concatenate([J.reshape(-1, 3), (A * 0.24)[None] - 0.0, np.zeros((1, 3))]); a, b = P.min(0) - 0.045, P.max(0) + 0.045; V, N, T = malla_sdf(campo_mano(J, A), (a, b), h, tris)
    pu = J[:, 3]; di = np.min(np.linalg.norm(V[:, None] - pu[None], axis=2), 1); calor = np.exp(-(di / 0.026) ** 2); return V, N, T, calor

# ------------------------------------------------------------------ la corona: un aro de hierro retorcido con sus velas chorreadas (eje Y, centro en el origen)
VELAS = [(-112, 0.055, 0.017), (-84, 0.085, 0.020), (-57, 0.070, 0.018), (-30, 0.100, 0.021), (-4, 0.082, 0.022), (24, 0.108, 0.021), (52, 0.072, 0.018), (80, 0.092, 0.020), (109, 0.060, 0.017)]; RC = 0.335
_ve = np.array([(math.radians(a), al, r) for a, al, r in VELAS])
@njit(cache=True, fastmath=True)
def corona(x, y, z):
    an = math.atan2(x, z); R = math.sqrt(x * x + z * z); t = an * 9.0
    d = 9.0
    for k in range(3): d = une(d, math.sqrt((R - RC - 0.0125 * math.cos(t + k * 2.094) - 0.006 * ruido(an * 4, k * 3.0, 0.0)) ** 2 + (y - 0.0125 * math.sin(t + k * 2.094)) ** 2) - 0.0088, 0.004)
    b = 0.0
    for i in range(46):                                                                                    # púas y chorreones
        a = (i + 0.7 * _h1(i)) / 46 * 6.28318; c, s = math.sin(a), math.cos(a); q = _h1(i + 50)
        if q < 0.42: d = une(d, hueso(x, y, z, c * RC, 0, s * RC, c * (RC + 0.030 + 0.030 * _h1(i + 9)), 0.010 * (q - 0.2), s * (RC + 0.030 + 0.030 * _h1(i + 9)), 0.0070, 0.0010), 0.006)
        else: L = 0.045 + 0.13 * _h1(i + 21) ** 2; X = c * (RC - 0.004); Z = s * (RC - 0.004); d = une(d, hueso(x, y, z, X, 0.004, Z, X + 0.002, 0.004, Z - L, 0.0060, 0.0014), 0.007)
    return d + 0.0016 * fbm(x * 60, y * 60, z * 60, 3)
@njit(cache=True, fastmath=True)
def _h1(i): v = math.sin(i * 127.1 + 311.7) * 43758.5453; return v - math.floor(v)
@njit(cache=True, fastmath=True)
def velas(x, y, z):
    d = 9.0
    for i in range(_ve.shape[0]):
        a, al, r = _ve[i, 0], _ve[i, 1], _ve[i, 2]; cx, cz = math.sin(a) * RC, math.cos(a) * RC + 0.006; dx, dy = x - cx, y; rr = math.sqrt(dx * dx + dy * dy); th = math.atan2(dy, dx); u = (z - cz) / al
        if abs(z - cz) > 0.24 or rr > 0.08: d = min(d, max(rr - 0.05, 0.02)); continue
        g = 0.0022 * ruido(th * 2.2 + i, u * 1.4, i * 3.1) + 0.0026 * max(0.0, math.sin(th * 5 + i * 2.0 + 1.2 * u)) * suave(1.05, 0.3, u)
        e = max(rr - r - g, z - cz - al - 0.0035 * math.sin(th * 2 + i) * suave(0.0, r, rr), cz - 0.012 - z); e = quita(e, huevo(dx, dy, z, 0, 0, cz + al + 0.004, r * 0.70, r * 0.70, 0.0095), 0.003)
        for k in range(7):                                                                                 # la cera que chorreó y quedó colgando
            b = (k + 0.6 * _h1(i * 7 + k)) / 7 * 6.28318; L = 0.02 + 0.125 * _h1(i * 11 + k + 3) ** 1.7; X, Y = math.cos(b) * (r + 0.001), math.sin(b) * (r + 0.001); q = 0.0046 + 0.002 * _h1(i + k * 5)
            e = une(e, hueso(dx, dy, z, X, Y, cz + al * (0.25 + 0.6 * _h1(i * 3 + k)), X * 1.12, Y * 1.12, cz - L, q, 0.0022), 0.006); e = une(e, bola(dx, dy, z, X * 1.12, Y * 1.12, cz - L, 0.0040), 0.004)
        d = min(d, e)
    return d

# ------------------------------------------------------------------ el incensario (el origen en el borde del cuenco; cuelga de tres cadenas)
@njit(cache=True, fastmath=True)
def incensario(x, y, z):
    R = math.sqrt(x * x + y * y); th = math.atan2(y, x); ga = 0.0036 * abs(math.sin(th * 9.0)) * suave(-0.012, -0.05, z)
    cu = huevo(x, y, z * 1.0, 0, 0, 0, 0.108 + ga, 0.108 + ga, 0.096); d = max(cu, -(cu + 0.0075), z); d = une(d, math.sqrt((R - 0.108) ** 2 + z * z) - 0.0072, 0.003)   # cuenco gallonado y su borde
    d = une(d, math.sqrt((R - 0.113) ** 2 + (z + 0.0135) ** 2) - 0.0030, 0.002)
    d = une(d, hueso(x, y, z, 0, 0, -0.088, 0, 0, -0.122, 0.030, 0.017), 0.012); d = une(d, math.sqrt((R - 0.017) ** 2 + (z + 0.122) ** 2) - 0.0070, 0.003)
    p = R - (0.020 + 0.042 * suave(-0.122, -0.150, z)); d = une(d, max(p, -0.158 - z, z + 0.122), 0.004); d = une(d, math.sqrt((R - 0.062) ** 2 + (z + 0.156) ** 2) - 0.0058, 0.003)     # el pie
    # la tapa, calada, en alto
    zt = z - 0.105; ta = huevo(x, y, zt, 0, 0, 0, 0.088, 0.088, 0.098); s = max(ta, -(ta + 0.0050), -zt)
    k = math.floor(th / 0.62832 + 0.5) * 0.62832; q = th - k; hu = huevo(q * R, 0.0, zt, 0, 0, 0.036, 0.0145, 1.0, 0.0215); s = quita(s, hu, 0.002)
    k = math.floor(th / 0.62832) * 0.62832 + 0.31416; q = th - k; hu = huevo(q * R, 0.0, zt, 0, 0, 0.068, 0.0085, 1.0, 0.0115); s = quita(s, hu, 0.002); d = min(d, s)
    d = une(d, math.sqrt((R - 0.090) ** 2 + (zt + 0.001) ** 2) - 0.0066, 0.002); d = une(d, math.sqrt((R - 0.0855) ** 2 + (zt - 0.013) ** 2) - 0.0026, 0.002)
    d = une(d, math.sqrt((R - 0.030) ** 2 + (zt - 0.092) ** 2) - 0.0050, 0.003); d = une(d, hueso(x, y, zt, 0, 0, 0.094, 0, 0, 0.128, 0.021, 0.0050), 0.006); d = une(d, bola(x, y, zt, 0, 0, 0.133, 0.0095), 0.004)
    d = une(d, math.sqrt((math.sqrt(x * x + (zt - 0.153) ** 2) - 0.0125) ** 2 + y * y) - 0.0030, 0.002)
    for i in range(3):                                                                                     # las tres orejas y las varillas que sostienen la tapa
        a = i * 2.0944 + 0.3; c, s2 = math.cos(a), math.sin(a); u, v = x * c + y * s2, -x * s2 + y * c
        d = une(d, math.sqrt((math.sqrt((u - 0.121) ** 2 + (z - 0.004) ** 2) - 0.0090) ** 2 + v * v) - 0.0030, 0.002)
    return d + 0.0005 * fbm(x * 90, y * 90, z * 90, 3)
@njit(cache=True, fastmath=True)
def carbones(x, y, z):
    d = huevo(x, y, z, 0, 0, -0.045, 0.092, 0.092, 0.052)
    for i in range(26): a = i * 2.39996; r = 0.080 * math.sqrt((i + 0.5) / 26); d = une(d, huevo(x, y, z, math.cos(a) * r, math.sin(a) * r, 0.006 + 0.020 * (1 - r / 0.08) + 0.008 * _h1(i), 0.013 + 0.008 * _h1(i + 3), 0.013 + 0.007 * _h1(i + 5), 0.011 + 0.007 * _h1(i + 8)), 0.004)
    a, b, q = celdas(x * 95, y * 95, z * 95, 2); return d + 0.0022 * suave(0.12, 0.0, b - a) + 0.0016 * fbm(x * 90, y * 90, z * 90, 3)

# ------------------------------------------------------------------ todo junto, en la postura del retrato
def marco_mano(f_, palma):
    """Columnas X (pulgar), Y (palma) y Z (hacia el codo) de una mano que apunta a f_ con la palma hacia `palma`."""
    z = -np.asarray(f_, float); z /= np.linalg.norm(z); y = np.asarray(palma, float); y = y - z * (y @ z); y /= np.linalg.norm(y); return np.stack([np.cross(y, z), y, z], 1)
def cadena(pts, paso=0.0205, r=0.0021, largo=0.0135, ancho=0.0078, lados=5, vueltas=10):
    """Eslabones a lo largo de una curva: cada uno girado un cuarto respecto del anterior. Devuelve la malla y, por punto, a qué altura de la cadena está (0 a 1)."""
    pts = np.asarray(pts, float); L = np.linalg.norm(np.diff(pts, axis=0), axis=1); S = np.concatenate([[0], np.cumsum(L)]); n = max(2, int(round(S[-1] / paso))); V, N, T, U = [], [], [], []; b = 0; ref = np.array([0.31, 0.77, 0.12])
    for i in range(n):
        s = (i + 0.5) / n * S[-1]; k = min(len(L) - 1, np.searchsorted(S, s, 'right') - 1); c = pts[k] + (pts[k + 1] - pts[k]) * ((s - S[k]) / max(L[k], 1e-9)); t = (pts[k + 1] - pts[k]) / max(L[k], 1e-9); u = np.cross(t, ref); u /= np.linalg.norm(u); w = np.cross(t, u)
        if i % 2: u, w = w, -u
        for j in range(vueltas):
            a = 2 * np.pi * j / vueltas; ca, sa = np.cos(a), np.sin(a); q = c + t * (sa * largo) + u * (ca * ancho); d = t * (sa * ancho) + u * (ca * largo); d /= np.linalg.norm(d)
            for m in range(lados): e = 2 * np.pi * m / lados; nn = d * np.cos(e) + w * np.sin(e); V.append(q + nn * r); N.append(nn); U.append(s / S[-1])
        for j in range(vueltas):
            for m in range(lados): p0, p1, p2, p3 = b + j * lados + m, b + ((j + 1) % vueltas) * lados + m, b + ((j + 1) % vueltas) * lados + (m + 1) % lados, b + j * lados + (m + 1) % lados; T += [(p0, p2, p1), (p0, p3, p2)]
        b += lados * vueltas
    return np.array(V), np.array(N), np.array(T, np.int32), np.array(U)
CC = np.array((0, 0.060, 1.775))   # el medio de la corona
MANO_D = dict(f=(0.04, -0.60, -0.80), palma=(0, 0.80, -0.60), dobla=[(6, 14, 14), (2, 10, 12), (4, 14, 14), (8, 20, 16)], abre=(13, 4, -5, -15))
MANO_I = dict(f=(0.16, -0.94, -0.28), palma=(0, 0.28, -0.94), dobla=[(-14, 26, 30), (-8, 24, 26), (-10, 30, 28), (-18, 32, 34)], abre=(17, 5, -7, -21))
def armar(prev=True):
    import abadesa_tela as at; K = 1.0 if not prev else 0.45; P = at._p; L = []; RX = rot((1, 0, 0), at.CAB)
    V, N, T = malla_sdf(cara, ((-0.10, -0.125, -0.135), (0.10, 0.12, 0.145)), 0.0013 if not prev else 0.0022, int(34000 * K)); g = np.array([grieta(*p) for p in V]); q = np.where(V[:, 1] < -0.02, np.exp(-(np.abs(g[:, 0]) / (g[:, 1] + 0.0022)) ** 2), 0)
    L.append(Pieza('cara', V * at.KC, N, T, 1, calor=q, uv=V[:, [0, 2]], hueso='cabeza').mover(RX, P['cabeza']))
    V, N, T = malla_sdf(toca, ((-0.20, -0.16, -0.29), (0.20, 0.27, 0.15)), 0.0022 if not prev else 0.0036, int(30000 * K)); L.append(Pieza('toca', V * at.KC, N, T, 2, uv=V[:, [0, 2]], hueso='cabeza').mover(RX, P['cabeza']))
    for lado, M in (('d', MANO_D), ('i', MANO_I)):
        s = 1 if lado == 'd' else -1; w = P['mano_' + lado] * [s, 1, 1]; e = P['codo_' + lado] * [s, 1, 1]; fd = np.array(M['f']) * [s * (1 if lado == 'd' else 1), 1, 1]; R_ = marco_mano(fd, M['palma']); J = mano_huesos(M['dobla'], M['abre']); V, N, T, c = mano(J, int(16000 * K), 0.0016 if not prev else 0.0024, A=R_.T @ (e - w)); p = Pieza('mano_' + lado, V, N, T, 3, calor=c, uv=V[:, [0, 2]], hueso='mano_' + lado).mover(R_, w)
        L.append(p if lado == 'd' else p.espejo('mano_i')); M['J'] = (J @ R_.T + w) * [s, 1, 1]
    cc = CC; RC_ = rot((1, 0, 0), math.radians(8)); V, N, T = malla_sdf(corona, ((-0.44, -0.06, -0.58), (0.44, 0.06, 0.44)), 0.0036, int(34000 * K)); L.append(Pieza('corona', V, N, T, 4, hueso='corona').mover(RC_, cc))
    V, N, T = malla_sdf(velas, ((-0.42, -0.06, -0.33), (0.42, 0.06, 0.50)), 0.0030, int(40000 * K)); lz = np.zeros(len(V))
    for a, al, r in _ve: cx, cz = math.sin(a) * RC, math.cos(a) * RC + 0.006; dd = np.hypot(V[:, 0] - cx, V[:, 1]); lz = np.maximum(lz, np.where(dd < 0.03, np.clip(1 - (cz + al - V[:, 2]) / 0.045, 0, 1), 0))
    L.append(Pieza('velas', V, N, T, 5, calor=lz, hueso='corona').mover(RC_, cc))
    pu = MANO_D['J'][2, 3]; oi = np.array((pu[0] + 0.012, pu[1] + 0.03, 0.455)); V, N, T = malla_sdf(incensario, ((-0.14, -0.14, -0.17), (0.14, 0.14, 0.28)), 0.0020 if not prev else 0.0030, int(36000 * K)); L.append(Pieza('incensario', V, N, T, 6, hueso='incensario').mover(None, oi))
    V, N, T = malla_sdf(carbones, ((-0.11, -0.11, -0.10), (0.11, 0.11, 0.06)), 0.0026, int(10000 * K)); L.append(Pieza('carbones', V, N, T, 7, calor=np.clip((V[:, 2] + 0.02) * 22, 0, 1), hueso='incensario').mover(None, oi))
    for k in range(3):
        a = k * 2.0944 + 0.3; ab = oi + np.array((math.cos(a) * 0.130, math.sin(a) * 0.130, 0.012)); ar = MANO_D['J'][(1, 2, 3)[k], 2] + [0, 0.004, -0.004]; md = np.array((math.cos(a) * 0.112, math.sin(a) * 0.112, 0.115)) + oi; V, N, T, U = cadena([ar, ar * 0.12 + md * 0.88 + [0, 0, 0.02], md, ab]); L.append(Pieza(f'cadena{k}', V, N, T, 6, uv=np.stack([U * 0, U], 1), hueso='cadena'))
    Z = np.load('/tmp/w/forja/tela.npz'); L.append(Pieza('cuerpo', Z['cuerpoV'], Z['cuerpoN'], Z['cuerpoT'], 0, uv=Z['cuerpoV'][:, [0, 2]], hueso='pecho'))
    for n in ('falda', 'sobre', 'manga_i', 'manga_d', 'capa', 'velo'): V, T = Z[n + 'V'], Z[n + 'T']; L.append(Pieza(n, V, f.normales_malla(V, T), T, 0, uv=Z[n + 'uv'], hueso=n))
    return L
# ------------------------------------------------------------------ el esqueleto, los nodos de la tela y el archivo del juego
TELAS = {'falda': (14, 6, True, (3.0, 1.12)), 'capa': (10, 3, True, (2.4, 0.52)), 'velo': (9, 7, False, (1.45, 1.35)), 'manga_i': (7, 4, True, (1.0, 0.68)), 'manga_d': (7, 4, True, (1.0, 0.68))}
def montar(L, ruta):
    import exportar as ex, abadesa_tela as at; P = at._p; Q = {p.nombre: p for p in L}; H = []
    def hu(n, p, a): H.append(dict(n=n, p=p, a=[round(float(x), 5) for x in a])); return len(H) - 1
    hu('raiz', -1, (0, 0, 0)); hu('pelvis', 0, (0, 0.158, 0.985)); hu('lomo', 1, (0, 0.140, 1.135)); hu('pecho', 2, (0, 0.075, 1.300)); hu('cuello', 3, (0, 0.0, 1.480)); hu('cabeza', 4, P['cabeza'] + [0, 0.062, -0.075]); hu('corona', 3, CC)
    for l in 'id': b = hu('brazo_' + l, 3, P['hombro_' + l]); e = hu('ante_' + l, b, P['codo_' + l]); hu('mano_' + l, e, P['mano_' + l])
    ix = {h['n']: i for i, h in enumerate(H)}; ded = {}
    for l, M in (('i', MANO_I), ('d', MANO_D)):
        ded[l] = [[hu(f'{DEDOS[i]}{k}_{l}', ix['mano_' + l] if k == 0 else len(H) - 1, M['J'][i, k]) for k in range(3)] for i in range(5)]
    pu = MANO_D['J'][2, 3]; oi = np.array((pu[0] + 0.012, pu[1] + 0.03, 0.455)); ii = hu('incensario', -1, oi + [0, 0, 0.258]); ic = [hu(f'cadena{k}', -1, MANO_D['J'][(1, 2, 3)[k], 2] + [0, 0.004, -0.004]) for k in range(3)]
    tor = [(1, H[1]['a'], H[2]['a'], 0.12), (2, H[2]['a'], H[3]['a'], 0.12), (3, H[3]['a'], H[4]['a'], 0.12)]; bra = {l: [(ix['brazo_' + l], P['hombro_' + l], P['codo_' + l], 0.045), (ix['ante_' + l], P['codo_' + l], P['mano_' + l], 0.03)] for l in 'id'}
    def fijo(p, i): p.huesos = np.tile([[i, 0, 0, 0]], (len(p.V), 1)); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    def dos(p, a, b, w): p.huesos = np.tile([[a, b, 0, 0]], (len(p.V), 1)); p.pesos = np.stack([w, 1 - w, w * 0, w * 0], 1)
    c = Q['toca']; lo = (c.V - P['cabeza']) @ rot((1, 0, 0), at.CAB) / at.KC; recortar(c, ~(((lo[:, 1] > -0.004) & (lo[:, 2] > -0.12)) | (lo[:, 1] > 0.055 + 0.0 * lo[:, 2]))); lo = (Q['cara'].V - P['cabeza']) @ rot((1, 0, 0), at.CAB) / at.KC; gg = np.array([grieta(*p_)[0] for p_ in lo]); Q['cara'].var = np.where(lo[:, 1] < -0.01, np.exp(-(np.abs(gg - 0.009) / 0.021) ** 2), 0) * np.clip((0.10 - lo[:, 2]) / 0.05, 0, 1)
    recortar(Q['cara'], lo[:, 1] < 0.012); fijo(Q['cara'], ix['cabeza']); c = Q['toca']; lo = (c.V - P['cabeza']) @ rot((1, 0, 0), at.CAB) / at.KC; w = np.clip((lo[:, 2] + 0.21) / 0.13, 0, 1); dos(c, ix['cabeza'], ix['pecho'], w * w * (3 - 2 * w)); fijo(Q['corona'], ix['corona']); fijo(Q['velas'], ix['corona']); fijo(Q['incensario'], ii); fijo(Q['carbones'], ii)
    for k in range(3): fijo(Q[f'cadena{k}'], ic[k])
    for l, M in (('i', MANO_I), ('d', MANO_D)):
        J = M['J']; tr = [(ix['ante_' + l], P['codo_' + l], P['mano_' + l], 0.018)] + [(ix['mano_' + l], P['mano_' + l], J[i, 0], 0.012) for i in range(1, 5)] + [(ded[l][i][k], J[i, k], J[i, k + 1] + (J[i, k + 1] - J[i, k]) * (0.8 if k == 2 else 0), 0.006) for i in range(5) for k in range(3)]; Q['mano_' + l].huesos, Q['mano_' + l].pesos = ex.pesos_tramos(Q['mano_' + l].V, tr, 0.0065)
    Q['cuerpo'].huesos, Q['cuerpo'].pesos = ex.pesos_tramos(Q['cuerpo'].V, tor + bra['i'] + bra['d'], 0.05); telas = []
    for n, (nu, nv, ce, me) in TELAS.items():
        p = Q[n]; base = len(H); N, p.huesos, p.pesos = ex.rejilla(p.V, p.uv, nu, nv, ce, base); fila = np.tile(np.arange(nv), nu) / (nv - 1)
        if n == 'falda': bi, bw = np.tile([[1, 0, 0, 0]], (len(N), 1)), np.stack([1 - 0.55 * fila, 0.55 * fila, fila * 0, fila * 0], 1)
        elif n == 'capa': bi, bw = ex.pesos_tramos(N, tor[2:] + [(b[0], b[1], b[2], 0.10) for b in (bra['i'][0], bra['d'][0])], 0.09)
        elif n == 'velo': w = np.clip((N[:, 2] - 1.47) / 0.15, 0, 1); bi, bw = np.tile([[ix['cabeza'], ix['pecho'], 0, 0]], (len(N), 1)), np.stack([w, 1 - w, w * 0, w * 0], 1)
        else: bi, bw = ex.pesos_tramos(N, [(3, H[3]['a'], H[3]['a'], 0.05)] + bra[n[-1]], 0.10)
        for k in range(len(N)): H.append(dict(n=n, p=-2, a=[round(float(x), 4) for x in N[k]]))
        telas.append(dict(n=n, base=base, nu=nu, nv=nv, ce=int(ce), fi={'velo': 3}.get(n, 1), b=[[int(x) for x in r] for r in bi], w=[[round(float(x), 3) for x in r] for r in bw]))
    # la segunda falda se mueve con la primera: cada punto toma el lugar del punto de la falda que tiene más cerca
    # (la falda va en pliegues hondos: el punto más cercano puede ser de otro pliegue, así que de ahí sale solo el corrimiento parejo; cada punto usa su propio lugar en la tela y los vecinos nunca se separan)
    from scipy.spatial import cKDTree; k = cKDTree(Q['falda'].V).query(Q['sobre'].V)[1]; uf, us = Q['falda'].uv[k], Q['sobre'].uv; co = np.angle(np.mean(np.exp(2j * np.pi * (uf[:, 0] - us[:, 0])))) / (2 * np.pi); a_, b_ = np.polyfit(us[:, 1], uf[:, 1], 1); print(f'  sobrefalda: corrida {co:.3f}, alto {a_:.3f} x + {b_:.3f}')
    Q['sobre'].huesos, Q['sobre'].pesos = ex.pesos_rejilla(np.stack([(us[:, 0] + co) % 1.0, np.clip(us[:, 1] * a_ + b_, 0, 1)], 1), 14, 6, True, telas[0]['base'])
    # cuánto se deshace cada borde (var) y cuánto arde (calor)
    r = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
    for n, (a, b, e, ca) in {'falda': (0.50, 1.0, 1.2, 1.0), 'sobre': (0.18, 1.0, 1.1, 1.0), 'capa': (0.50, 1.0, 1.3, 0.45), 'manga_i': (0.55, 1.0, 1.3, 0.55), 'manga_d': (0.55, 1.0, 1.3, 0.55)}.items(): v = Q[n].uv[:, 1]; Q[n].var = r(v, a, b) ** e; Q[n].calor = ca * r(v, a * 0.85, 1.0) ** 1.4
    U = Q['velo'].uv; lad = r(np.abs(U[:, 0] - 0.5) * 2, 0.80, 1.0); Q['velo'].var = np.maximum(r(U[:, 1], 0.62, 1.0) ** 1.3, lad ** 1.6 * 0.8); Q['velo'].calor = 0.35 * Q['velo'].var; Q['cuerpo'].calor = np.exp(-(np.linalg.norm((Q['cuerpo'].V - [0, -0.055, 1.300]) * [1, 0.8, 0.75], axis=1) / 0.060) ** 2)
    me = {**{n: t[3] for n, t in TELAS.items()}, 'sobre': (2.8, 0.95)}
    for n, m_ in me.items(): Q[n].uv = Q[n].uv * m_
    f.hornear_oclusion(L)
    for p in L: f.curvatura(p)
    RC_ = rot((1, 0, 0), math.radians(8)); ll = [[round(float(x), 4) for x in (np.array((math.sin(a) * RC, 0, math.cos(a) * RC + 0.006 + al + 0.002)) @ RC_.T + CC)] + [round(float(r_), 4)] for a, al, r_ in _ve]
    par = {p['n']: p for p in []}; ex.escribir(ruta, L, H, dict(id='abadesa', telas=telas, llamas=dict(h=ix['corona'], p=ll), oi=[round(float(x), 5) for x in oi], cad=[[round(float(x), 5) for x in (oi + [math.cos(k * 2.0944 + 0.3) * 0.130, math.sin(k * 2.0944 + 0.3) * 0.130, 0.012])] for k in range(3)], dedos=ded, puntas={l: [[round(float(x), 4) for x in M['J'][i, 3]] for i in range(5)] for l, M in (('i', MANO_I), ('d', MANO_D))}))
def recortar(p, vale):
    """Saca los triángulos con algún punto que no vale (lo que siempre queda tapado y se asomaría)."""
    T = p.T[vale[p.T].all(1)]; u = np.unique(T); ix = np.full(len(p.V), -1); ix[u] = np.arange(len(u)); p.T = ix[T].astype(np.int32)
    for k in ('V', 'N', 'mat', 'uv', 'calor', 'var', 'ao', 'curva'): setattr(p, k, getattr(p, k)[u])
    return p
COLOR = {0: ((0.030, 0.028, 0.030), 0, 0.85), 1: ((0.62, 0.58, 0.52), 0, 0.32), 2: ((0.40, 0.37, 0.33), 0, 0.9), 3: ((0.46, 0.41, 0.34), 0, 0.55), 4: ((0.035, 0.028, 0.024), 0.7, 0.5), 5: ((0.07, 0.05, 0.036), 0, 0.35), 6: ((0.26, 0.20, 0.13), 1.0, 0.4), 7: ((0.03, 0.02, 0.02), 0, 0.9)}
def para_ver(L): return [(p.V, p.N, p.T, np.concatenate([np.tile([COLOR[p.mat[0]][0]], (len(p.V), 1)), p.calor[:, None]], 1), *COLOR[p.mat[0]][1:]) for p in L]

def mira(L, sal, vistas, tam=(520, 620), **k):
    import ver, os; from PIL import Image; os.makedirs('/tmp/w/forja', exist_ok=True); I = []
    for i, (oj, mi) in enumerate(vistas): ver.foto(L, f'/tmp/w/forja/_v{i}.png', ojo=oj, mira=mi, tam=tam, **k); I.append(Image.open(f'/tmp/w/forja/_v{i}.png').convert('RGB'))
    O = Image.new('RGB', (sum(i.width for i in I), I[0].height)); x = 0
    for i in I: O.paste(i, (x, 0)); x += i.width
    O.save(sal)
CHICA = [((-0.7, -0.9, 0.8), (1, 0.9, 0.8), 8, 0.25), ((0.8, 0.7, 0.6), (1, 0.6, 0.3), 10, 0.2), ((0.9, -0.8, 0), (0.5, 0.6, 1), 1.0, 0.5)]
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'cara'
    if q == 'cara':
        V, N, T = malla_sdf(cara, ((-0.10, -0.125, -0.135), (0.10, 0.12, 0.145)), 0.0016, 24000); A, B, C = malla_sdf(toca, ((-0.20, -0.16, -0.29), (0.20, 0.27, 0.15)), 0.0026, 24000)
        mira([(V, N, T, (0.62, 0.58, 0.53), 0, 0.4), (A, B, C, (0.42, 0.39, 0.35), 0, 0.9)], '/tmp/w/forja/cara.png', [((0.0, -0.95, 0.0), (0, 0, -0.06)), ((-0.62, -0.74, 0.06), (0, 0.03, -0.06))], lente=62, muestras=12, luces=CHICA)
    if q == 'mano':
        J = mano_huesos([(8, 16, 14), (4, 14, 14), (6, 18, 16), (10, 22, 18)], (11, 3, -5, -14)); V, N, T, c = mano(J); col = np.concatenate([np.tile([[0.50, 0.44, 0.37]], (len(V), 1)), c[:, None] ** 2], 1)
        mira([(V, N, T, col, 0, 0.55)], '/tmp/w/forja/mano.png', [((0.0, -0.95, -0.02), (0, 0, -0.06)), ((0.75, -0.55, 0.0), (0, 0, -0.06))], tam=(420, 620), lente=62, muestras=12, luces=CHICA)
    if q == 'corona':
        V, N, T = malla_sdf(corona, ((-0.44, -0.06, -0.58), (0.44, 0.06, 0.44)), 0.0040, 40000); A, B, C = malla_sdf(velas, ((-0.42, -0.06, -0.33), (0.42, 0.06, 0.50)), 0.0034, 50000)
        mira([(V, N, T, (0.05, 0.04, 0.035), 0.6, 0.5), (A, B, C, (0.10, 0.075, 0.055), 0, 0.35)], '/tmp/w/forja/corona.png', [((0.0, -1.9, 0.1), (0, 0, 0.0)), ((-0.6, -0.9, 0.5), (-0.15, 0, 0.25))], tam=(620, 620), lente=55, muestras=12, luces=[((-0.9, -1.4, 1.2), (1, 0.85, 0.7), 40, 0.3), ((0.9, 1.0, 0.8), (1, 0.5, 0.2), 40, 0.2)])
    if q == 'incensario':
        V, N, T = malla_sdf(incensario, ((-0.14, -0.14, -0.17), (0.14, 0.14, 0.28)), 0.0020, 50000); A, B, C = malla_sdf(carbones, ((-0.11, -0.11, -0.10), (0.11, 0.11, 0.06)), 0.0024, 12000); col = np.concatenate([np.tile([[0.03, 0.02, 0.02]], (len(A), 1)), np.clip((A[:, 2:3] + 0.01) * 18, 0, 1)], 1)
        mira([(V, N, T, (0.30, 0.24, 0.17), 1.0, 0.38), (A, B, C, col, 0, 0.9)], '/tmp/w/forja/incensario.png', [((0.0, -1.05, 0.30), (0, 0, 0.045)), ((0.25, -0.5, 0.42), (0, 0, 0.09))], tam=(520, 620), lente=60, muestras=16, luces=CHICA)
    if q == 'todo':
        L = armar(True); print(sum(len(p.T) for p in L), 'triángulos'); mira(para_ver(L), '/tmp/w/forja/abadesa.png', [((-0.55, -4.6, 1.35), (0, 0.05, 1.02)), ((3.0, -3.0, 3.3), (0, 0.12, 0.95))], tam=(640, 900), lente=62, muestras=16, luces=[((-1.8, -2.4, 3.6), (1, 0.88, 0.74), 190, 0.5), ((1.8, 2.2, 2.9), (1.0, 0.5, 0.2), 260, 0.4), ((-2.4, 1.8, 2.0), (0.5, 0.6, 1.0), 60, 0.6)])
    if q == 'exportar': L = armar(False); montar(L, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/abadesa.fj'))
