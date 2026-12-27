"""Hjaldur, el Rey de Escarcha (acto 4), como su retrato: gigante viejo de piel helada, corona de cristales que le nació del cráneo, barba blanca con tres trenzas que terminan en
anillos y cristal, manto de pieles con escarcha, el hielo que le revienta por el hombro, el pecho y el brazo, y su hacha: una media luna de hielo rajado sobre un palo grueso.

    $PY hjaldur_tela.py 1.0 50   (la ropa, una vez: medio minuto)   y después   $PY hjaldur.py   (15 s: escribe public_prueba/mov/forja/hjaldur.fj)"""
import sys, os, math, numpy as np
from numba import njit
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot
DIR = '/tmp/w/forja/hjaldur'; KC = 1.55   # la cabeza, más grande que la de una persona de esa altura: en la pelea se ve desde arriba

# ------------------------------------------------------------------ la cabeza (origen en su centro, mira a -Y, medidas de persona; después crece KC)
@njit(cache=True, fastmath=True)
def oreja(X, y, z):
    a, b = giro(X - 0.0830, y - 0.0220, 0.46); c = z + 0.004; b, c = giro(b, c, -0.16)
    d = huevo(a, b, c, 0, 0.001, 0.005, 0.0075, 0.0205, 0.0330); d = une(d, huevo(a, b, c, -0.0005, -0.0075, -0.0290, 0.0055, 0.0100, 0.0105), 0.008)
    r = math.sqrt((b / 0.0165) ** 2 + ((c - 0.006) / 0.0275) ** 2); d = quita(d, huevo(a, b, c, 0.0095, -0.0010, 0.0035, 0.0085, 0.0135, 0.0215), 0.0035)
    d = une(d, max(abs(r - 1.06) * 0.018 - 0.0020, abs(a - 0.0065) - 0.0028, -b - 0.012), 0.0035)
    d = une(d, hueso(a, b, c, 0.0035, 0.0070, 0.020, 0.0035, 0.0030, -0.014, 0.0022, 0.0026), 0.004)
    return une(d, huevo(a, b, c, 0.0030, -0.0150, -0.0040, 0.0045, 0.0040, 0.0070), 0.004)
@njit(cache=True, fastmath=True)
def _seg(x, y, z, a, b):
    ux, uy, uz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; t = min(1.0, max(0.0, ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz))); return (x - a[0] - ux * t) ** 2 + (y - a[1] - uy * t) ** 2 + (z - a[2] - uz * t) ** 2, t
@njit(cache=True, fastmath=True)
def filo(x, y, z, P):
    """Un relieve suave a lo largo de una línea: P filas x, y, z, alto, ancho."""
    m = 9.0; h = 0.0; w = 1.0
    for i in range(P.shape[0] - 1):
        q, t = _seg(x, y, z, P[i], P[i + 1])
        if q < m: m = q; h = P[i, 3] + (P[i + 1, 3] - P[i, 3]) * t; w = P[i, 4] + (P[i + 1, 4] - P[i, 4]) * t
    return h * math.exp(-m / (w * w))
@njit(cache=True, fastmath=True)
def tajo(x, y, z, P):
    """Una arruga a cuchillo por una línea: P filas x, y, z, hondo, medio ancho. El surco y el labio de carne que le sale a los lados."""
    m = 9.0; h = 0.0; w = 1.0
    for i in range(P.shape[0] - 1):
        q, t = _seg(x, y, z, P[i], P[i + 1])
        if q < m: m = q; h = P[i, 3] + (P[i + 1, 3] - P[i, 3]) * t; w = P[i, 4] + (P[i + 1, 4] - P[i, 4]) * t
    q = math.sqrt(m) / w; return h * (math.exp(-q * q) - .40 * math.exp(-((q - 2.2) / 1.25) ** 2))
@njit(cache=True, fastmath=True)
def _bu(x, y, z, cx, cy, cz, rx, ry, rz): return math.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2 - ((z - cz) / rz) ** 2)
_a = lambda *L: np.array(L, float)
CEJA = _a((.0050, -.1000, .0095, .0040, .0080), (.0190, -.1000, .0140, .0050, .0085), (.0360, -.0940, .0190, .0045, .0085), (.0540, -.0780, .0205, .0030, .0085), (.0690, -.0500, .0110, .0000, .0080))
PLIEGUE = _a((.0190, -.0860, .0050, .0010, .0012), (.0300, -.0860, .0088, .0026, .0014), (.0430, -.0790, .0082, .0026, .0014), (.0550, -.0660, .0000, .0010, .0011))
POMULO = _a((.0290, -.0790, -.0245, .0040, .0090), (.0500, -.0650, -.0205, .0125, .0105), (.0670, -.0330, -.0110, .0105, .0100), (.0790, .0020, -.0040, .0040, .0090))
MOFLETE = _a((.0200, -.0960, -.0300, .0030, .0070), (.0330, -.0870, -.0460, .0052, .0095), (.0410, -.0770, -.0660, .0030, .0090))
SURCO = _a((.0155, -.1000, -.0350, .0020, .0020), (.0225, -.0960, -.0470, .0042, .0024), (.0320, -.0880, -.0640, .0030, .0028))
ENTRE = _a((.0036, -.1050, .0040, .0018, .0012), (.0052, -.1040, .0130, .0052, .0017), (.0086, -.1000, .0290, .0036, .0015), (.0098, -.0950, .0440, .0006, .0012)); ENTRE2 = _a((.0130, -.1040, .0130, .0008, .0010), (.0160, -.1010, .0240, .0026, .0013), (.0170, -.0960, .0370, .0005, .0010))
PUENTE = _a((.0000, -.1000, .0062, .0030, .0014), (.0085, -.0970, .0048, .0024, .0012), (.0150, -.0920, .0010, .0005, .0010)); PUENTE2 = _a((.0000, -.1020, -.0010, .0016, .0011), (.0075, -.0970, -.0025, .0010, .0010))
BOLSA = _a((.0180, -.0890, -.0045, .0000, .0011), (.0230, -.0870, -.0105, .0018, .0013), (.0310, -.0840, -.0142, .0024, .0014), (.0410, -.0800, -.0140, .0022, .0014), (.0490, -.0730, -.0095, .0012, .0012), (.0550, -.0660, -.0030, .0000, .0011)); BOLSA2 = _a((.0185, -.0910, -.0120, .0000, .0011), (.0250, -.0880, -.0180, .0016, .0013), (.0350, -.0830, -.0212, .0022, .0015), (.0460, -.0750, -.0195, .0014, .0014), (.0550, -.0660, -.0140, .0000, .0012))
MEJILLA = _a((.0600, -.0560, -.0290, .0008, .0014), (.0570, -.0560, -.0430, .0030, .0019), (.0490, -.0620, -.0620, .0010, .0016))
GALLO = [_a((.0535, -.0690, -.0005 - .0020 * k, .0022, .0010), (.0640, -.0560, .0060 - .0062 * k, .0026, .0011), (.0750, -.0350, .0130 - .0125 * k, .0004, .0009)) for k in range(4)]
GALLO_ = np.stack(GALLO)
@njit(cache=True, fastmath=True)
def cara(x, y, z):
    x = x + .0011 * math.sin(z * 36 + .8) * suave(.09, .02, abs(x)); X = abs(x)
    d = huevo(x, y, z, 0, .013, .032, .0775, .0990, .1020); d = une(d, huevo(x, y, z, 0, -.036, .046, .0640, .0540, .0520), .045)                    # el cráneo y la frente
    d = une(d, huevo(x, y, z, 0, -.022, -.040, .0640, .0640, .0600), .036); d = une(d, huevo(x, y, z, 0, -.0590, -.0640, .0400, .0360, .0320), .030)     # la cara y los dientes
    d = une(d, hueso(X, y, z, .0570, .0060, -.0620, .0270, -.0640, -.1030, .0115, .0140), .034); d = une(d, huevo(x, y, z, 0, -.0780, -.1060, .0240, .0190, .0170), .026)   # quijada y mentón
    d = une(d, hueso(X, y, z, .0060, -.0960, .0098, .0260, -.0955, .0155, .0066, .0084), .012); d = une(d, hueso(X, y, z, .0260, -.0955, .0155, .0480, -.0835, .0212, .0084, .0078), .012); d = une(d, hueso(X, y, z, .0480, -.0835, .0212, .0660, -.0560, .0140, .0078, .0052), .014)   # el arco de las cejas, como una visera
    # la nariz, larga y recta
    d = une(d, hueso(x, y, z, 0, -.0850, .0120, 0, -.1060, -.0240, .0068, .0076), .012); d = une(d, hueso(X, y, z, .0045, -.0830, -.0020, .0085, -.0910, -.0360, .0085, .0088), .010); d = une(d, hueso(x, y, z, 0, -.1060, -.0240, 0, -.1160, -.0365, .0076, .0090), .006)
    d = une(d, huevo(x, y, z, 0, -.1175, -.0385, .0096, .0088, .0078), .005); d = une(d, huevo(X, y, z, .0122, -.1035, -.0405, .0060, .0112, .0070), .006); d = une(d, huevo(x, y, z, 0, -.1060, -.0465, .0046, .0100, .0038), .004)
    if y < .02:
        # los bultos y los hoyos de la carne
        s = filo(X, y, z, CEJA) + filo(X, y, z, POMULO) + filo(X, y, z, MOFLETE); s += .0030 * _bu(X, y, z, .0280, -.0850, .0560, .0200, .03, .0180) - .0070 * _bu(X, y, z, .0760, -.0420, .0300, .0150, .034, .0240) - .0105 * _bu(X, y, z, .0560, -.0560, -.0540, .0170, .040, .0180)
        s += -.0170 * _bu(X, y, z, .0345, -.0860, -.0035, .0185, .030, .0110) + .0020 * _bu(x, y, z, 0, -.1000, -.0775, .0170, .02, .0046) + .0008 * _bu(X, y, z, .0060, -.1000, -.0640, .0140, .02, .0040) - .0030 * _bu(x, y, z, 0, -.0980, -.0880, .0200, .02, .0050)
        d -= s
    d = quita(d, huevo(X, y, z, .0072, -.1080, -.0475, .0040, .0068, .0038), .002)
    # los ojos, hondos: la carne que envuelve el globo, el corte de almendra y el párpado de arriba, grueso, que tapa medio iris
    ex, ey, ez = X - .0345, y + .0668, z - .0002; q = math.sqrt(ex * ex + ey * ey + ez * ez); d = une(d, max(q - .0150, ey - .004), .0085)
    if y < -.03 and q < .035:
        al = math.sqrt(max(0.0, 1 - (ex / .0158) ** 2)); ri = ez - .05 * ex; arr = .0002 * al - .0004; aba = -.0052 * al ** 1.3; de = suave(.0175, .0140, abs(ex)); d += tajo(X, y, z, PLIEGUE) - de * (.0017 * math.exp(-((ri - arr - .0014) / .0013) ** 2) + .0009 * math.exp(-((ri - aba + .0014) / .0012) ** 2)); d = max(d, -max(q - .0230, ri - arr, aba - ri, ey, abs(ex) - .0158))
    if y < 0.0:
        d += tajo(X, y, z, SURCO) + tajo(X, y, z, ENTRE) + tajo(X, y, z, ENTRE2) + tajo(X, y, z, PUENTE) + tajo(X, y, z, PUENTE2) + tajo(X, y, z, BOLSA) + tajo(X, y, z, BOLSA2) + tajo(X, y, z, MEJILLA)
        for k in range(4): d += tajo(X, y, z, GALLO_[k])
        # la frente: tres arrugas largas que se quiebran sobre el entrecejo
        fr = suave(.066, .034, X) * suave(-.03, -.06, y)
        if fr > 0:
            for k in range(4): c = .0375 + .0095 * k + .0050 * math.cos(x * (56 - 5 * k)) + .0042 * ruido(x * 30, k * 5.0, 1.0) + .05 * x * (k % 2 - .5); q = (z - c) / (.0011 + .0004 * ruido(x * 20, k * 3.0, 7.0)); h = .0015 * fr * suave(-.35, .25, ruido(x * 38, k * 9.0, 3.0) + .25) ; d += h * (math.exp(-q * q) - .38 * math.exp(-((abs(q) - 2.4) / 1.4) ** 2))
        d += .0052 * math.exp(-((z + .0705 + 5.0 * x * x) / .0012) ** 2) * suave(.030, .018, X) * suave(-.07, -.085, y)   # la boca
    return une(d, oreja(X, y, z), .005) + .00035 * fbm(x * 60, y * 60, z * 60, 3)
@njit(cache=True, fastmath=True)
def globo(x, y, z): return bola(abs(x), y, z, 0.0345, -0.0668, 0.0002, 0.0134)

# ------------------------------------------------------------------ la barba, el bigote y el pelo: primero la masa (después van los mechones encima)
@njit(cache=True, fastmath=True)
def barba(x, y, z):
    X = abs(x); d = hueso(X, y, z, 0.0755, -0.0130, -0.0110, 0.0680, -0.0320, -0.0800, 0.0045, 0.0190); d = une(d, huevo(X, y, z, 0.0600, -0.0420, -0.0580, 0.0230, 0.0310, 0.0290), 0.020); d = une(d, huevo(X, y, z, 0.0470, -0.0730, -0.0660, 0.0270, 0.0240, 0.0240), 0.016)
    d = une(d, huevo(X, y, z, 0.0450, -0.0520, -0.0860, 0.0330, 0.0370, 0.0360), 0.030); d = une(d, huevo(x, y, z, 0, -0.0740, -0.1020, 0.0440, 0.0340, 0.0400), 0.030)
    u = min(1.0, max(0.0, (-0.100 - z) / 0.110)); r = 0.0490 - 0.0290 * u; k = math.sqrt(x * x + ((y + 0.0820 + 0.018 * u) * 1.35) ** 2) - r; d = une(d, max(k, z + 0.090, -0.212 - z), 0.030)
    d = quita(d, huevo(x, y, z, 0, -0.112, -0.0715, 0.0290, 0.0270, 0.0135), 0.006)   # la boca, a la vista
    an = math.atan2(x, -(y + 0.05)); return d + 0.0022 * math.sin(an * 21 + 5 * ruido(x * 14, y * 14, z * 9)) * suave(-0.04, -0.10, z)
# el bigote: un ala por lado (lugar y grueso, del medio a la punta), flaca: el volumen lo hacen las hebras
_ALA = np.array([(0.0000, -0.0990, -0.0535, 0.0062), (0.0120, -0.0990, -0.0550, 0.0078), (0.0260, -0.0955, -0.0610, 0.0088), (0.0400, -0.0885, -0.0730, 0.0086), (0.0520, -0.0810, -0.0890, 0.0070), (0.0600, -0.0760, -0.1060, 0.0035)])
@njit(cache=True, fastmath=True)
def bigote(x, y, z):
    X = abs(x); d = 9.0
    for i in range(_ALA.shape[0] - 1): a, b = _ALA[i], _ALA[i + 1]; d = une(d, hueso(X, y, z, a[0], a[1], a[2], b[0], b[1], b[2], a[3] * 0.92, b[3] * 0.92), 0.005)
    return d + 0.0008 * math.sin((z * 0.9 - X * 0.75) * 420 + 4 * ruido(x * 30, y * 30, z * 12))
@njit(cache=True, fastmath=True)
def pelo(x, y, z):
    """El pelo largo que sale de abajo de la corona y cae sobre el cuello de pieles."""
    d = huevo(x, y, z, 0, 0.026, 0.026, 0.0880, 0.1000, 0.1080); d = une(d, huevo(x, y, z, 0, 0.0700, -0.0700, 0.0780, 0.0600, 0.1000), 0.05); d = une(d, huevo(x, y, z, 0, 0.0900, -0.1700, 0.0900, 0.0480, 0.0800), 0.05)
    X = abs(x); d = quita(d, huevo(x, y, z, 0, -0.1120, -0.0100, 0.1250, 0.1060, 0.0950), 0.020); d = quita(d, huevo(X, y, z, 0.0980, 0.0020, -0.0100, 0.0320, 0.0440, 0.0420), 0.010)   # la cara y las orejas, libres
    an = math.atan2(x, y); return d + 0.0024 * math.sin(an * 26 + 4 * ruido(x * 12, y * 12, z * 7)) * suave(0.06, 0.0, z)

# ------------------------------------------------------------------ los mechones: tiras curvas que la tarjeta corta en hebras (falta)
def _u(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def regar(V, T, n, dado, vale=None, sep=1.0):
    """`n` puntos regados parejo sobre una malla (sin que dos queden pegados)."""
    c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); a = np.linalg.norm(c, axis=1); m = V[T].mean(1)
    if vale is not None: a = a * vale(m)
    k = int(n * 6); i = dado.choice(len(T), k, p=a / a.sum()); u, v = dado.random(k), dado.random(k); q = u + v > 1; u[q], v[q] = 1 - u[q], 1 - v[q]; P = V[T[i, 0]] * (1 - u - v)[:, None] + V[T[i, 1]] * u[:, None] + V[T[i, 2]] * v[:, None]
    from scipy.spatial import cKDTree; r = sep * math.sqrt(a.sum() / 2 / n) * 0.80; K = cKDTree(P); vivo = np.ones(k, bool); L = []
    for j in range(k):
        if not vivo[j]: continue
        L.append(j); vivo[K.query_ball_point(P[j], r)] = False
        if len(L) >= n: break
    return P[L]
@njit(parallel=False)
def _r3(P):
    o = np.empty(len(P))
    for i in range(len(P)): o[i] = ruido(P[i, 0], P[i, 1], P[i, 2])
    return o
def mechones(P, N, D, largo, ancho, alza, dado, baja=(0, 0, -1), cae=0.6, filas=4, afina=0.35, campo=None, aire=0.004, rueda=0.35, hunde=0.006, onda=0.0, junta=22.0, vuelo=0.0):
    """Una tira por raíz: P (n x 3), N la normal del cuero, D hacia dónde va. Devuelve V, N, T, T2 (para la pelea), uv (a lo ancho con su corrimiento, a lo largo en metros), a lo largo (0 a 1) y azar."""
    n = len(P); largo, ancho, alza = (np.broadcast_to(np.asarray(q, float), (n,)) for q in (largo, ancho, alza)); N = _u(N); D = _u(D - N * (D * N).sum(1, keepdims=True)); t = _u(D * np.cos(alza)[:, None] + N * np.sin(alza)[:, None]); p = P - N * hunde; m = filas - 1; baja = np.asarray(baja, float); az = dado.random(n); w0 = _u(np.cross(t, N)); gi = (dado.random(n) - 0.5) * 2 * rueda; w0 = _u(w0 * np.cos(gi)[:, None] + N * np.sin(gi)[:, None]); fa = _r3(P * junta) * 7.0 + dado.random(n) * 1.1; gi2 = _r3(P * junta * 0.8 + 5.0) * vuelo; D = D * np.cos(gi2)[:, None] + np.cross(N, D) * np.sin(gi2)[:, None]; t = _u(D * np.cos(alza)[:, None] + N * np.sin(alza)[:, None])
    C, W, M = [], [], []
    for k in range(filas):
        u = k / m; C.append(p.copy()); w = _u(w0 - t * (w0 * t).sum(1, keepdims=True)); W.append(w); M.append(_u(np.cross(w, t))); paso = largo / m
        if k == m: break
        t = _u(t + baja * (cae * (0.35 + u) / m) + w * (np.sin(fa + u * 4.0) * onda)[:, None]); p = p + t * paso[:, None]
        if campo is not None:
            d = campo[3](p); g = campo[2](p, 0.004); h = np.clip(aire + 0.35 * ancho * 0.3 - d, 0, None); p = p + g * h[:, None]
    V, NN, uv, al = [], [], [], []; off = dado.integers(0, 60, n) * 0.0517 + dado.random(n) * 0.03
    for k in range(filas):
        u = k / m; a = ancho * (1 - (1 - afina) * u ** 1.4) * (0.72 + 0.28 * min(1.0, u * 4)); mm = np.where((M[k] * N).sum(1, keepdims=True) < 0, -M[k], M[k]); b = _u(N * (1 - 0.45 * u) + mm * (0.35 + 0.35 * u))
        for s in (-1, 1): V.append(C[k] + W[k] * (s * a * 0.5)[:, None]); NN.append(_u(b + W[k] * s * 0.62)); uv.append(np.stack([off + s * a * 0.5, np.full(n, u) * largo], 1)); al.append(np.full(n, u))
    q = filas * 2; f_ = lambda L: np.stack(L, 1).reshape(n * q, *L[0].shape[1:]); B = np.arange(n)[:, None, None] * q; t1 = np.array([[2 * k, 2 * k + 1, 2 * k + 3] for k in range(m)] + [[2 * k, 2 * k + 3, 2 * k + 2] for k in range(m)]); h = 1 if filas == 3 else (filas - 1) // 2 + (filas > 4); t2 = np.array([[0, 1, 2 * h + 1], [0, 2 * h + 1, 2 * h], [2 * h, 2 * h + 1, 2 * m + 1], [2 * h, 2 * m + 1, 2 * m]])
    return dict(V=f_(V), N=f_(NN), T=(t1[None] + B).reshape(-1, 3).astype(np.int32), T2=(t2[None] + B).reshape(-1, 3).astype(np.int32), uv=f_(uv), al=f_(al), az=np.repeat(az, q), raiz=np.repeat(P, q, 0))

# ------------------------------------------------------------------ el hielo: cristales de verdad (caras planas, cantos vivos)
def _biseles(caras, V, canto=0.004, liso=0.0):
    """De caras planas (listas de puntos) a una malla con el canto marcado: el anillo de afuera lleva la normal del canto y curva 1, el de adentro la de su cara y curva 0,5."""
    C = V.mean(0); nn = []; por = {}
    for i, q in enumerate(caras):
        n = np.cross(V[q[1]] - V[q[0]], V[q[2]] - V[q[0]])
        for k in range(1, len(q) - 1): n = n + np.cross(V[q[k]] - V[q[0]], V[q[k + 1]] - V[q[0]])
        n = n / (np.linalg.norm(n) + 1e-12); c = V[q].mean(0)
        if (n * (c - C)).sum() < 0: caras[i] = q = q[::-1]; n = -n
        nn.append(n)
        for a in q: por.setdefault(a, []).append(n)
    Vo, No, To, cu = [], [], [], []; b = 0
    for q, n in zip(caras, nn):
        P = V[q]; c = P.mean(0); m = len(q); r = np.linalg.norm(P - c, axis=1); k = np.clip(canto / np.maximum(r, 1e-6), 0.02, 0.45)[:, None]; I = P + (c - P) * k; E = np.array([_u(np.sum(por[a], 0)) for a in q]); E = _u(E * 0.8 + n * 0.5)
        Vo += [P, I]; No += [E, np.tile(n, (m, 1))]; cu += [np.ones(m), np.full(m, 0.5)]
        for j in range(m): h = (j + 1) % m; To += [(b + j, b + h, b + m + h), (b + j, b + m + h, b + m + j)]
        for j in range(1, m - 1): To.append((b + m, b + m + j, b + m + j + 1))
        b += 2 * m
    return np.concatenate(Vo), np.concatenate(No), np.array(To, np.int32), np.concatenate(cu)
def cristal(largo, radio, dado, lados=6, chato=0.62, punta=0.42, tuerce=0.18, canto=0.0045, base=0.0, lascas=2, doble=0.0):
    """Un cristal que crece hacia +Z desde el origen: semiespacios al azar cortados entre sí. `chato`: cuánto se aplasta (hoja), `punta`: qué parte del largo es punta."""
    from scipy.spatial import HalfspaceIntersection, ConvexHull
    for _ in range(12):
        H = []; a0 = dado.random() * 6.28
        for i in range(lados): a = a0 + (i + 0.5 * (dado.random() - 0.5)) / lados * 6.283; t = 0.02 + 0.10 * dado.random(); n = np.array([math.cos(a), math.sin(a), t]); H.append([*n, -(radio * (0.72 + 0.42 * dado.random()))])
        ex = np.array([(dado.random() - 0.5) * tuerce, (dado.random() - 0.5) * tuerce]) * largo * 0.6
        for i in range(4):   # la punta: caras que bajan desde la cima, corrida hacia un lado
            a = a0 + (i + 0.6 * dado.random()) / 4 * 6.283; s = radio / (largo * punta) * (0.75 + 0.6 * dado.random()); n = np.array([math.cos(a), math.sin(a), s]); H.append([*n, -(n[0] * ex[0] + n[1] * ex[1] + n[2] * largo)])
        for i in range(lascas):   # lascas: muerden los costados, nunca la punta
            a = dado.random() * 6.283; zc = largo * (0.20 + 0.45 * dado.random()); nz = 0.25 * (dado.random() - 0.3) if lascas < 3 else radio / (largo * punta) * (0.95 * dado.random() - 0.15); n = np.array([math.cos(a), math.sin(a), nz]); H.append([*n, -(radio * (0.80 if lascas < 3 else 0.94 - 0.70 * zc / largo) + n[2] * zc)])
        for i in range(4 if doble else 0): a = a0 + (i + 0.7 * dado.random()) / 4 * 6.283; H.append([math.cos(a), math.sin(a), -radio / (largo * doble) * (0.7 + 0.7 * dado.random()), 0.0])
        H.append([0, 0, -1, -base]); H = np.array(H)
        try: P = HalfspaceIntersection(H, np.array([0, 0, largo * 0.15 + 1e-4])).intersections; h = ConvexHull(P)
        except Exception: continue
        P = P[h.vertices]; h = ConvexHull(P); g = {}
        for si, e in zip(h.simplices, h.equations): g.setdefault(tuple(np.round(e, 4)), set()).update(si)
        caras = []
        for e, vs in g.items():
            if e[2] < -0.98: continue
            vs = np.array(sorted(vs)); c = P[vs].mean(0); n = np.array(e[:3]); u = _u(P[vs[0]] - c); w = np.cross(n, u); o = np.argsort(np.arctan2((P[vs] - c) @ w, (P[vs] - c) @ u)); caras.append(vs[o])
        P = P * [1, chato, 1]; V, N, T, cu = _biseles(caras, P, canto); return V, N, T, cu, np.clip(V[:, 2] / largo, 0, 1)
    raise RuntimeError('cristal')
class Bolsa:
    """Junta muchas piezas chicas en una."""
    def __init__(s): s.L = []
    def pon(s, V, N, T, **k): s.L.append((V, N, T, k)); return s
    def pieza(s, nombre, mat, **kw):
        V = np.concatenate([q[0] for q in s.L]); N = np.concatenate([q[1] for q in s.L]); o = 0; T = []
        T2 = []
        for q in s.L: T.append(q[2] + o); T2 += [q[2] + o] if q[3].get('lejos', True) else []; o += len(q[0])
        g = lambda k, d: np.concatenate([np.broadcast_to(np.asarray(q[3].get(k, d), float), (len(q[0]),)) for q in s.L]); p = Pieza(nombre, V, N, np.concatenate(T), mat, uv=np.stack([g('lat', 0) + np.concatenate([np.full(len(q[0]), (i * 0.6180) % 1.0 * 3.0) for i, q in enumerate(s.L)]), g('pie', 0)], 1), calor=g('calor', 0), var=g('var', 0), **kw); p.T2 = np.concatenate(T2).astype(np.int32); p.curva0 = g('curva', 0.5); p.raiz = np.concatenate([np.tile(np.asarray(q[3].get('raiz', q[0].mean(0)), float), (len(q[0]), 1)) for q in s.L]); return p
def hacia(z, x=(1, 0, 0)):
    """Columnas de un marco que lleva +Z a `z` y deja +X lo más cerca de `x`."""
    z = _u(np.asarray(z, float)); x = np.asarray(x, float); x = x - z * (x @ z); x = _u(x) if np.linalg.norm(x) > 1e-6 else _u(np.cross(z, [0.3, 0.9, 0.1])); return np.stack([x, np.cross(z, x), z], 1)
def corona(dado):
    """La corona: diez púas grandes de base ancha y las chicas entre medio, sobre un aro de hielo roto que le baja en punta por la frente."""
    B = Bolsa(); G = [(10, .176, .0300), (-26, .146, .0270), (-58, .128, .0250), (-92, .112, .0235), (-126, .108, .0230), (-160, .118, .0235), (166, .104, .0225), (132, .106, .0230), (98, .108, .0235), (54, .138, .0265)]; ar = lambda q, k=1.0: np.array([math.sin(q) * 0.0800 * k, 0.012 - math.cos(q) * 0.0975 * k, 0.074 + 0.014 * math.cos(q)])
    def pon(p, d, L, R_, ref, ch=0.70, pu=1.15, canto=0.0022, var=0.75, ca=0.5, hu=0.018, tu=0.12, la=None, ls=2, lejos=True): V, N, T, cu, al = cristal(L + hu, R_, dado, lados=la or 5 + int(dado.random() * 2), chato=ch, punta=pu, tuerce=tu, canto=canto, lascas=ls); M = hacia(d, ref); B.pon(V @ M.T + p - _u(np.asarray(d, float)) * hu, N @ M.T, T, curva=cu, var=var, pie=V[:, 2], lat=V[:, 0] + 0.9 * V[:, 1], calor=al * ca, lejos=lejos)
    for i, (a, al, r) in enumerate(G):
        q = math.radians(a); c, s_ = math.sin(q), -math.cos(q); ref = (-s_, c, 0); pon(ar(q, 1.03), np.array([c * 0.36, s_ * 0.36, 1.0]) + (dado.random(3) - 0.5) * 0.08, al * 0.94, r * 1.05, ref, var=0.30, ls=5, hu=0.024)
        for j in range(5): q2 = q + (dado.random() - 0.5) * 0.40; pon(ar(q2, 1.02), np.array([math.sin(q2) * 0.34, -math.cos(q2) * 0.34, 1.0]) + (dado.random(3) - 0.5) * 0.30, al * (0.26 + 0.30 * dado.random()), r * (0.50 + 0.22 * dado.random()), ref, canto=0.0018, lejos=j < 2)
        g2 = G[(i + 1) % len(G)][0]; dq = ((g2 - a + 180) % 360) - 180; q3 = math.radians(a + dq * (0.5 + 0.12 * (dado.random() - 0.5))); pon(ar(q3), np.array([math.sin(q3) * 0.20, -math.cos(q3) * 0.20, 1.0]) + (dado.random(3) - 0.5) * 0.2, 0.046 + 0.034 * dado.random(), 0.0125 + 0.004 * dado.random(), ref, canto=0.0018)
    for i in range(78):   # el aro: pedazos anchos, encimados en dos hileras, con el borde de abajo roto
        q = i / 78 * 6.283 * 2 + 0.10 * dado.random(); f2 = i >= 39; c, s_ = math.sin(q), -math.cos(q); d = np.array([-s_ * (dado.random() - 0.5) * 2.2 + c * (0.45 + 0.5 * f2), c * (dado.random() - 0.5) * 2.2 + s_ * (0.45 + 0.5 * f2), 0.9 * (dado.random() - (0.75 if not f2 else 0.25))]); p = ar(q, 0.985 + 0.03 * f2) + [0, 0, (0.016 if f2 else -0.004) - 0.014 * dado.random()]; pon(p, d, 0.018 + 0.020 * dado.random(), 0.0110 + 0.0060 * dado.random(), (0, 0, 1), ch=0.72, pu=0.6, canto=0.0015, var=0.80, ca=0.10, hu=0.012, tu=0.4, la=5, lejos=i % 2 == 0)
    for i in range(34): q = i / 34 * 6.283 + 0.12 * dado.random(); c, s_ = math.sin(q), -math.cos(q); pon(ar(q, 1.03) - [0, 0, 0.004 + 0.006 * dado.random()], (c * 0.25 + 0.3 * (dado.random() - 0.5), s_ * 0.25 + 0.3 * (dado.random() - 0.5), -1), 0.010 + 0.022 * dado.random() ** 1.5, 0.0060 + 0.0030 * dado.random(), (-s_, c, 0), ch=0.7, pu=0.95, canto=0.0013, var=0.45, ca=0.2, hu=0.008, la=5, lejos=False)   # goteras
    for x_, z_, L, r in ((0.002, 0.084, 0.042, 0.0150), (-0.024, 0.084, 0.028, 0.0120), (0.028, 0.085, 0.031, 0.0120), (-0.050, 0.083, 0.024, 0.0100), (0.054, 0.083, 0.022, 0.0100)): y_ = -0.0985 + 7.0 * x_ * x_; pon(np.array([x_, y_, z_]), (x_ * 2.0, -0.03, -1), L, r, (1, 0, 0), ch=0.60, pu=1.0, canto=0.0016, var=0.0, ca=0.3, hu=0.012, tu=0.05, la=5)   # la punta que baja por la frente
    for i in range(40):   # adentro del aro: el cráneo que se le volvió hielo (de arriba se ve)
        q = i * 2.39996; k = math.sqrt((i + 0.5) / 40); x_, y_ = math.sin(q) * k * 0.068, 0.014 - math.cos(q) * k * 0.084; z_ = 0.030 + 0.104 * math.sqrt(max(0.0, 1 - (x_ / 0.080) ** 2 - ((y_ - 0.014) / 0.100) ** 2)); d = np.array([x_ * 5.0, (y_ - 0.014) * 4.0, 1.0]) + (dado.random(3) - 0.5) * 0.9; pon(np.array([x_, y_, z_]), d, (0.018 + 0.026 * dado.random()) * (1.3 - 0.5 * k), 0.0130 + 0.006 * dado.random(), (1, 0, 0), ch=0.85, pu=0.6, canto=0.0018, var=1.0, ca=0.05, hu=0.012, tu=0.18, la=5)
    return B
# ------------------------------------------------------------------ los mechones de la cabeza: ceja, bigote, patilla, barba y pelo
def _mez(a, b, t): return a * (1 - t)[:, None] + b * t[:, None]
def _suav(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def juntar(L, nombre, mat, escarcha=None, **k):
    """De varias tandas de mechones a una pieza: var es a lo largo, curva el azar de cada uno y calor la escarcha."""
    o = 0; T, T2 = [], []
    for q in L: T.append(q['T'] + o); T2.append(q['T2'] + o); o += len(q['V'])
    g = lambda c: np.concatenate([q[c] for q in L]); p = Pieza(nombre, g('V'), g('N'), np.concatenate(T), mat, uv=g('uv'), var=np.maximum(g('al'), 0.012), calor=np.concatenate([np.broadcast_to(q.get('esc', 0.0), (len(q['V']),)) for q in L]), **k); T, T2 = p.T, np.concatenate(T2); u = np.unique(np.concatenate([T.ravel(), T2.ravel()])); i = np.full(len(p.V), -1); i[u] = np.arange(len(u)); p.curva0 = g('az'); p.raiz = g('raiz')
    for c, v in list(vars(p).items()):   # (lo que se sacó no deja puntos sueltos)
        if isinstance(v, np.ndarray) and v.ndim and len(v) == len(i): setattr(p, c, v[u])
    p.T = i[T].astype(np.int32); p.T2 = i[T2].astype(np.int32); p.usa = u
    return p
def solo(q, lejos):
    """Esta tanda va nada más de cerca (o nada más en la pelea)."""
    q['T' if lejos else 'T2'] = np.zeros((0, 3), np.int32); return q
def camino(P, N, D, L, alza, cae, campo, aire, K=14):
    """Por dónde va cada mechón: sale de P, va hacia D, lo baja su peso y no se mete en la masa. Devuelve el recorrido y hacia afuera (n x K x 3)."""
    N = _u(N); D = _u(D - N * (D * N).sum(1, keepdims=True)); t = _u(D * np.cos(alza)[:, None] + N * np.sin(alza)[:, None]); p = P.copy(); G, M = [p], [N]
    for k in range(K - 1):
        t = _u(t + np.array([0, 0, -1.0]) * (np.broadcast_to(cae, len(p))[:, None] * (0.35 + k / (K - 1)) / (K - 1))); p = p + t * (L / (K - 1))[:, None]; g = campo[2](p, 0.004); p = p + g * np.clip(aire - campo[3](p), 0, None)[:, None]; G.append(p); M.append(_u(M[-1] * 0.6 + g * 0.4))
    return np.stack(G, 1), np.stack(M, 1)
def mechas(G, M, dado, m, radio, ancho, amp=(0.0050, 0.0100), ondas=(1.1, 1.9), punta=0.20, filas=8, esc=(0.1, 0.3), suelta=1.0, corta=0.36, flaco=1.0):
    """Mechones de verdad: `m` hebras comparten la curva del suyo (dos ondas suaves en S, cada mechón con su fase), se juntan hacia la punta y cada una termina en su largo."""
    from scipy.interpolate import CubicSpline
    for _ in range(6): G[:, 1:-1] = G[:, 1:-1] * 0.5 + (G[:, :-2] + G[:, 2:]) * 0.25; M[:, 1:-1] = M[:, 1:-1] * 0.5 + (M[:, :-2] + M[:, 2:]) * 0.25
    z = np.linspace(0, 1, G.shape[1]); v = np.linspace(0, 1, 48); G, M = CubicSpline(z, G, axis=1)(v), CubicSpline(z, M, axis=1)(v); n, K = G.shape[:2]; Tg = _u(np.gradient(G, axis=1)); M = _u(M - Tg * (M * Tg).sum(-1, keepdims=True)); W = np.cross(Tg, M); L = np.linalg.norm(np.diff(G, axis=1), axis=2).sum(1)
    flaco = np.broadcast_to(np.asarray(flaco, float), (n,)); A = (dado.uniform(*amp, n) * np.clip(L / 0.10, 0.4, 1.35) * flaco)[:, None] * _suav(0.0, 0.42, v)[None]; a = 6.283 * dado.uniform(*ondas, n)[:, None] * v[None] + dado.random(n)[:, None] * 6.283; G = G + W * (A * np.sin(a))[..., None] + M * (0.42 * A * (np.sin(a * 0.83 + 1.9) + 0.7))[..., None]
    N_ = n * m; i = np.repeat(np.arange(n), m); r = np.sqrt(dado.random(N_)); th = dado.random(N_) * 6.283; ox, oy = r * np.cos(th), r * np.sin(th) * 0.65 + 0.20; la = 1 - corta * dado.random(N_) ** 1.2; sl = dado.random(N_) ** 3 * suelta; ga = (dado.random(N_) - 0.5) * 1.3; az = np.clip(0.60 * np.repeat(dado.random(n), m) + 0.40 * dado.random(N_) + 0.14 * oy, 0, 1); an = ancho * (0.70 + 0.60 * dado.random(N_)); P, Mm = [], []
    for k in range(filas):
        u = k / (filas - 1); x = u * la * (K - 1); j = np.minimum(x.astype(int), K - 2); f_ = (x - j)[:, None]; g, w, q = (z[i, j] * (1 - f_) + z[i, j + 1] * f_ for z in (G, W, M)); c = radio * np.repeat(flaco, m) * (1 - (1 - punta) * u ** 1.15)
        P.append(g + w * (ox * c + 0.012 * sl * u * u * np.sin(th * 3 + 5 * u))[:, None] + q * (oy * c + 0.012 * sl * u * u - (0.0030 if k == 0 else 0.0))[:, None]); Mm.append(_u(q + w * (0.75 * ox)[:, None]))
    T_ = [_u(P[min(k + 1, filas - 1)] - P[max(k - 1, 0)]) for k in range(filas)]; lar = np.linalg.norm(np.diff(np.array(P), axis=0), axis=2).sum(0); off = dado.random(N_) * 3.1; V, NN, uv, al = [], [], [], []
    for k in range(filas):
        u = k / (filas - 1); b = _u(np.cross(T_[k], Mm[k])); b = _u(b * np.cos(ga)[:, None] + Mm[k] * np.sin(ga)[:, None]); a = an * (0.70 + 0.30 * min(1.0, u * 4)) * (1 - 0.82 * u ** 1.8)
        for q in (-1, 1): V.append(P[k] + b * (q * a * 0.5)[:, None]); NN.append(_u(Mm[k] + b * q * 0.62)); uv.append(np.stack([off + q * a * 0.5, u * lar], 1)); al.append(np.full(N_, u))
    q = filas * 2; h_ = lambda L: np.stack(L, 1).reshape(N_ * q, *L[0].shape[1:]); B = np.arange(N_)[:, None, None] * q; tira = lambda R: np.array([t for a, b in zip(R[:-1], R[1:]) for t in ((2 * a, 2 * a + 1, 2 * b + 1), (2 * a, 2 * b + 1, 2 * b))])
    return dict(V=h_(V), N=h_(NN), T=(tira(range(filas))[None] + B).reshape(-1, 3).astype(np.int32), T2=(tira([0, 3, 5, filas - 1])[None] + B).reshape(-1, 3).astype(np.int32), uv=h_(uv), al=h_(al), az=np.repeat(az, q), raiz=np.repeat(P[0], q, 0), esc=np.repeat(np.repeat(dado.uniform(*esc, n), m), q))
def limpios(G, M, big=None, sien=False):
    """El mechón que cruza la oreja, o que pasa por encima del bigote, no va."""
    d = ((np.abs(G[..., 0]) - 0.100) / 0.034) ** 2 + ((G[..., 1] - 0.004) / 0.036) ** 2 + ((G[..., 2] + 0.006) / 0.040) ** 2; ok = ~(d < 1).any(1) & (G[..., 2].max(1) < 0.080)   # (ni sube por encima del aro de la corona)
    if big is not None: ok &= (G[..., 2].max(1) < G[:, 0, 2] + 0.0030) & (np.linalg.norm(G[:, -1] - G[:, 0], axis=1) > 0.62 * np.linalg.norm(np.diff(G, axis=1), axis=2).sum(1))   # (la barba nunca sube ni se atasca en un rincón)
    if big is not None: ok &= _u(G[:, -1] - G[:, 0])[:, 2] < -0.52   # (ni sale parada de la cara)
    if sien: ok &= ~((np.abs(G[..., 0]) < 0.0640) & (G[..., 2] < 0.024) & (G[..., 1] < -0.040)).any(1)
    else: ok &= ~((np.abs(G[..., 0]) < 0.0705) & (G[..., 2] > -0.032 - 0.40 * np.clip(0.060 - np.abs(G[..., 0]), 0, None)) & (G[..., 1] < -0.030)).any(1)
    e = _u(np.diff(G[:, ::2], axis=1)); ok &= np.arccos(np.clip((e[:, 1:] * e[:, :-1]).sum(-1), -1, 1)).max(1) < 0.62   # (ni se dobla en seco)
    if big is not None: f_ = big[3](G.reshape(-1, 3)).reshape(G.shape[:2]); ok &= ~((f_ < 0.0065) & (G[..., 2] > -0.125)).any(1)
    return G[ok], M[ok]
def cejas(dado, k, an, C, esc=(0.45, 1.0)):
    """Mechoncitos cortos y dispares por el filo de la visera: en el entrecejo suben, en el medio van hacia afuera y en la punta se abren."""
    from scipy.interpolate import CubicSpline
    g = k // 4; cs = CubicSpline([0, 0.22, 0.48, 0.76, 1.0], [(0.0050, -0.1040, 0.0090), (0.0190, -0.1060, 0.0155), (0.0350, -0.1010, 0.0215), (0.0540, -0.0860, 0.0235), (0.0690, -0.0600, 0.0140)]); t = dado.random(g) ** 0.92; al = (dado.random(g) - 0.5) * 2; P = cs(t); P[:, 2] += al * (0.0062 - 0.0020 * t) - 0.0050 + 0.0022 * t
    a = np.radians(np.interp(t, [0, 0.12, 0.35, 0.70, 1.0], [80, 56, 32, 14, -16]) + 10 * al + 8 * dado.standard_normal(g)); D = np.stack([np.cos(a), 0.06 + 0.55 * t, np.sin(a)], 1); L = (0.0115 + 0.0125 * dado.random(g) ** 1.4) * (0.85 + 0.40 * t); r = np.repeat(np.arange(g), 4); m = len(r); o = (dado.random((m, 3)) - 0.5) * 0.0030; sg = np.where(r % 2, 1.0, -1.0)[:, None] * np.array([1.0, 0, 0]) + np.array([0, 1.0, 1.0])
    P = (P[r] + o) * sg; D = (_u(D[r]) - o * 95 + (dado.random((m, 3)) - 0.5) * 0.22) * sg
    for _ in range(4): P = P - C['cara'][2](P, 0.002) * C['cara'][3](P)[:, None]
    q = mechones(P, C['cara'][2](P, 0.002), D, L[r] * (0.72 + 0.5 * dado.random(m)), 0.0012 * an * (0.7 + 0.6 * dado.random(m)), 0.10 + 0.34 * dado.random(m) ** 1.6, dado, cae=0.30, filas=4, afina=0.10, hunde=0.0014, onda=0.12, rueda=0.8); q['esc'] = np.repeat(np.repeat(dado.uniform(*esc, g), 4), 8); q['al'] = 0.12 + 0.88 * q['al']; return q
@njit(cache=True, fastmath=True)
def cara_barba(x, y, z): return min(cara(x, y, z), barba(x, y, z))
def guias_bigote(dado, n, C, K=14):
    """El bigote en abanico: los mechones corren uno al lado del otro, los de adentro bordean la boca y los de afuera se van para el costado y se abren. Los del medio nacen cruzados (no hay raya)."""
    from scipy.interpolate import CubicSpline
    v = np.linspace(0, 1, 6); I = CubicSpline(v, [(0.0000, -0.0655), (0.0120, -0.0668), (0.0245, -0.0730), (0.0330, -0.0835), (0.0380, -0.0990), (0.0400, -0.1180)]); O = CubicSpline(v, [(0.0000, -0.0475), (0.0150, -0.0478), (0.0330, -0.0535), (0.0530, -0.0650), (0.0715, -0.0820), (0.0870, -0.1050)])
    sg = np.where(np.arange(n) % 2, 1.0, -1.0)[:, None] * np.array([1.0, 0, 0]) + np.array([0, 1.0, 1.0]); q = (np.arange(n) // 2 + dado.random(n)) / (n / 2); q = q[dado.permutation(n)]; h = dado.random(n); s0 = 0.46 * dado.random(n) ** 2.4; cru = dado.random(n) < 0.36; s0 = np.where(cru, -0.10 * dado.random(n), s0); la = np.where(s0 < 0.1, 0.44, 0.50) + 0.34 * dado.random(n); gi = (dado.random(n) - 0.5) * 0.16; G, M = [], []
    for k in range(K):
        u = k / (K - 1); t = s0 + la * u; w = np.clip(q + gi * u, 0, 1)[:, None]; p2 = I(np.clip(t, -0.1, 1.12)) * (1 - w) + O(np.clip(t, -0.1, 1.12)) * w; p = np.stack([p2[:, 0], -0.108 + 7.0 * p2[:, 0] ** 2, p2[:, 1]], 1); alto = (0.0016 + 0.0078 * h * _suav(-0.10, 0.22, t) * (1 - 0.45 * _suav(0.55, 1.0, t)) + 0.0030 * _suav(0.75, 1.1, t)) * (0.35 + 0.65 * min(1.0, u * 5))
        for _ in range(5): p = p + C['cb'][2](p, 0.002) * (alto - C['cb'][3](p))[:, None] * np.array([0.35, 1.0, 0.35])
        G.append(p * sg); M.append(C['cb'][2](p, 0.004) * sg)
    return np.stack(G, 1), np.stack(M, 1)
def guias_sien(dado, n, C):
    """El pelo que sale de abajo de la corona: por la sien hacia atrás, y por delante de la oreja hasta meterse en la barba."""
    q = np.radians(np.where(dado.random(n) < 0.66, 60 + 32 * dado.random(n), 18 + 44 * dado.random(n))); sg = np.where(np.arange(n) % 2, 1.0, -1.0)[:, None] * np.array([1.0, 0, 0]) + np.array([0, 1.0, 1.0]); P = np.stack([0.080 * np.sin(q), 0.012 - 0.0975 * np.cos(q), 0.060 + 0.006 * (dado.random(n) - 0.5) - 0.022 * _suav(1.0, 1.5, q) * dado.random(n)], 1)
    for _ in range(5): P = P - C['cara'][2](P, 0.002) * C['cara'][3](P)[:, None]
    a = _suav(0.50, 1.15, q); D = np.stack([0.10 + 0 * q, 0.95 - 0.80 * a, -0.42 - 0.65 * a], 1) + (dado.random((n, 3)) - 0.5) * 0.34; L = (0.050 + 0.052 * a) * (0.75 + 0.6 * dado.random(n)); G, M = camino(P, C['cara'][2](P, 0.002), D, L, 0.10 + 0.28 * dado.random(n), 0.35 + 0.35 * dado.random(n), C['cb'], 0.0022 + 0.0050 * dado.random(n)); return G * sg[:, None], M * sg[:, None]
def pelusa(n, V, T, C, dado):
    """El pelo corto del borde de la barba: por la mejilla, por la patilla y debajo del labio, tapando la masa."""
    def vale(m): N = C['barba'][2](m, 0.003); X = np.abs(m[:, 0]); return np.where(C['cara'][3](m) < -0.0035, 0.0, _suav(-0.45, 0.35, N[:, 2]) * _suav(-0.085, -0.060, m[:, 2]) * (m[:, 1] < 0.0) + 1.3 * ((X < 0.034) & (m[:, 1] < -0.090) & (m[:, 2] > -0.116) & (N[:, 1] < -0.2)))
    P = regar(V, T, n, dado, vale, sep=0.8); k = len(P); D = np.stack([np.sign(P[:, 0]) * 0.22, 0.10 + 0.42 * _suav(0.030, 0.060, np.abs(P[:, 0])), np.full(k, -0.9)], 1) + (dado.random((k, 3)) - 0.5) * 0.55; q = mechones(P, C['barba'][2](P, 0.003), D, (0.014 + 0.016 * dado.random(k)) * (1 + 0.5 * (P[:, 1] < -0.090)), 0.0021 * (0.7 + 0.7 * dado.random(k)), 0.16 + 0.36 * dado.random(k), dado, cae=0.55, filas=4, afina=0.12, hunde=0.0016, onda=0.30, rueda=0.7); q['esc'] = np.repeat(dado.uniform(0.15, 0.85, k), 8); q['al'] = 0.10 + 0.90 * q['al']; return q
def claro(q, k): q['al'] = k + (1 - k) * q['al']; return q
def pelos_cabeza(dado):
    L = {'barba': [], 'bigote': [], 'pelo': []}; M = {n: malla_sdf(fn, ca, 0.0022, 14000) for n, fn, ca in (('barba', barba, ((-0.11, -0.14, -0.25), (0.11, 0.03, 0.02))), ('bigote', bigote, ((-0.09, -0.13, -0.20), (0.09, -0.05, -0.03))), ('pelo', pelo, ((-0.11, -0.09, -0.26), (0.11, 0.16, 0.15))))}; C = {n: f._campos(fn) for n, fn in (('barba', barba), ('bigote', bigote), ('pelo', pelo), ('cara', cara), ('cb', cara_barba))}
    dado.bit_generator.advance(138702); dado = np.random.default_rng(404)   # (los dados que gastaba el pelo de antes se saltan: lo demás del cuerpo queda donde estaba)
    # la barba: cada mechón baja y se junta en las trenzas (la del medio y las dos de los lados); debajo del bigote no nace ninguno
    V, N, T = M['barba']; vis = lambda q: (lambda n: np.clip(0.22 - 0.95 * n[:, 1] + 0.55 * np.abs(n[:, 0]) - 0.25 * n[:, 2], 0.03, 1.2))(C['barba'][2](q, 0.003))   # donde se ve
    P = regar(V, T, 184, dado, lambda m: np.where((np.abs(m[:, 0]) < 0.050) & (m[:, 2] > -0.0845 - 0.45 * np.abs(m[:, 0])) & (m[:, 1] < -0.055), 1e-6, vis(m)) * np.where(m[:, 2] < -0.200, 0.35, 1.0), sep=0.92); k = len(P); X = np.abs(P[:, 0]); sg = np.sign(P[:, 0]); lado = _suav(0.030, 0.046, X) * _suav(-0.17, -0.12, P[:, 2]); alto = _suav(-0.20, -0.02, P[:, 2])
    m1 = np.stack([sg * 0.060, np.full(k, -0.088), np.full(k, -0.150)], 1); m0 = np.stack([X * 0, np.full(k, -0.108), np.minimum(-0.215, P[:, 2] - 0.05)], 1); D = _mez(_u(m0 - P), _u(m1 - P), lado) + (dado.random(P.shape) - 0.5) * 0.30 + np.array([0, 0, -0.9]) * _suav(-0.075, -0.030, P[:, 2])[:, None]
    G, Mg = limpios(*camino(P, C['barba'][2](P, 0.003), D, 0.096 + 0.066 * dado.random(k) - 0.010 * alto, 0.06 + 0.22 * dado.random(k), 0.66, C['barba'], 0.0030 + 0.0060 * dado.random(k)), C['bigote']); o = G[:, 0]; fl = (1 - 0.80 * _suav(-0.15, 0.50, Mg[:, 0, 2])) * (1 - 0.65 * _suav(0.036, 0.024, np.abs(o[:, 0])) * _suav(-0.108, -0.096, o[:, 2]))   # (en el borde de arriba y debajo del labio, mechones flacos)
    L['barba'].append(solo(mechas(G, Mg, dado, 8, 0.0112, 0.0058, ondas=(0.8, 1.45), filas=9, esc=(0.0, 0.34), flaco=fl), False)); L['barba'].append(solo(mechas(G, Mg, dado, 3, 0.0100, 0.0105, ondas=(0.8, 1.45), esc=(0.0, 0.34), suelta=0.4, flaco=fl), True))
    L['barba'].append(solo(pelusa(780, V, T, C, np.random.default_rng(77)), False))
    # el bigote y las cejas: lo más claro de la cara
    G, Mg = guias_bigote(dado, 84, C); L['bigote'].append(solo(claro(mechas(G, Mg, dado, 10, 0.0036, 0.0028, amp=(0.0006, 0.0022), ondas=(0.6, 1.2), punta=0.50, esc=(0.52, 1.0), suelta=0.55, corta=0.45), 0.16), False)); L['bigote'].append(solo(claro(mechas(G, Mg, dado, 3, 0.0036, 0.0075, amp=(0.0006, 0.0022), ondas=(0.6, 1.2), punta=0.50, esc=(0.70, 1.0), suelta=0.3, corta=0.38), 0.30), True))
    for lejos, cu, an in ((False, 820, 1.0), (True, 132, 3.2)): L['bigote'].append(solo(cejas(dado, cu, an, C), lejos))
    # el pelo: de abajo de la corona hacia atrás y abajo, por encima de la oreja y sobre las pieles
    V, N, T = M['pelo']; P = regar(V, T, 78, dado, lambda m: np.where(m[:, 2] > 0.080, 0.02, 1.0) * np.where(m[:, 2] < -0.150, 0.25, 1.0) * np.where((m[:, 1] < 0.045) & (m[:, 2] < 0.030), 0.0, 1.0)); k = len(P); sie = _suav(0.060, 0.030, P[:, 1]) * _suav(0.0, 0.03, P[:, 2]); ab = _suav(0.05, -0.16, P[:, 2]); D = np.stack([P[:, 0] * 2.0, 0.45 * _suav(0.10, -0.05, P[:, 2]) + 0.10 + 1.6 * sie, -1.0 + 1.02 * sie], 1) + (dado.random(P.shape) - 0.5) * (0.26 - 0.16 * sie[:, None])
    G, Mg = limpios(*camino(P, C['pelo'][2](P, 0.003), D, (0.112 + 0.090 * dado.random(k) + 0.030 * ab) * (1 - 0.20 * sie), 0.04 + 0.16 * dado.random(k), 0.62 - 0.40 * sie, C['pelo'], 0.0030 + 0.0050 * dado.random(k))); L['pelo'].append(solo(mechas(G, Mg, dado, 9, 0.0125, 0.0060, amp=(0.0050, 0.0110), ondas=(0.8, 1.45), filas=9, esc=(0.0, 0.26)), False)); L['pelo'].append(solo(mechas(G, Mg, dado, 4, 0.0115, 0.0120, amp=(0.0050, 0.0110), ondas=(0.8, 1.45), esc=(0.0, 0.30), suelta=0.4), True))
    G, Mg = limpios(*guias_sien(dado, 98, C), sien=True); L['pelo'].append(solo(mechas(G, Mg, dado, 7, 0.0070, 0.0026, amp=(0.0008, 0.0030), ondas=(0.6, 1.2), punta=0.34, esc=(0.05, 0.45), suelta=1.2, corta=0.45), False)); L['pelo'].append(solo(mechas(G, Mg, dado, 3, 0.0066, 0.0085, amp=(0.0008, 0.0030), ondas=(0.6, 1.2), esc=(0.10, 0.5), suelta=0.5), True))
    return [juntar(L['barba'], 'pelos_barba', 2), juntar(L['bigote'], 'pelos_bigote', 2), juntar(L['pelo'], 'pelos_pelo', 2)], M
def trenza(pts, ancho, grosor, dado, cruces=5, r=0.62, filas=46, lados=8, punta=0.72):
    """Una trenza de tres cabos a lo largo de una curva: cada cabo es un tubo aplastado que pasa por arriba y por abajo."""
    pts = np.asarray(pts, float); from scipy.interpolate import CubicSpline; S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); cu = CubicSpline(S, pts); L = S[-1]; V, N, T, uv, al = [], [], [], [], []; b = 0
    for c in range(3):
        fa = c * 2.0944; s = np.linspace(0, L, filas); u = s / L; k = 1 - (1 - punta) * u; an = u * cruces * 3.1416 + fa; t0 = _u(cu(s, 1)); lat = _u(np.cross(t0, np.array([0, -1.0, 0]))); fr = np.cross(lat, t0); P = cu(s) + lat * (np.sin(an) * ancho * k)[:, None] + fr * (np.sin(2 * an) * grosor * 0.55 * k)[:, None]; t = _u(np.gradient(P, axis=0)); w = _u(np.cross(t, fr)); h = np.cross(w, t)
        for i in range(filas):
            for j in range(lados): e = j / lados * 6.2832; q = w[i] * math.cos(e) * ancho * r * k[i] + h[i] * math.sin(e) * grosor * r * 1.05 * k[i]; V.append(P[i] + q); N.append(_u(w[i] * math.cos(e) / (ancho * r) + h[i] * math.sin(e) / (grosor * r))); uv.append((e / 6.2832 * ancho * r * 5.5 + c * 0.31, s[i])); al.append(u[i])
        for i in range(filas - 1):
            for j in range(lados): j2 = (j + 1) % lados; T += [(b + i * lados + j, b + i * lados + j2, b + (i + 1) * lados + j2), (b + i * lados + j, b + (i + 1) * lados + j2, b + (i + 1) * lados + j)]
        b += filas * lados
    V, N, T = np.array(V), np.array(N), np.array(T, np.int32); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (c * N[T[:, 0]]).sum() > 0 else T[:, ::-1]; return V, N, T, np.array(uv), np.array(al), cu(L), _u(cu(L, 1))
def campo_anillos(n, r, alto):
    @njit(fastmath=True)
    def anillos(x, y, z):
        d = math.sqrt(x * x + y * y) - r * 0.72; d = max(d, z - alto * 0.5, -alto * 0.5 - z); an = math.atan2(y, x); R = math.sqrt(x * x + y * y)
        for i in range(n): zz = -alto * 0.5 + alto * (i + 0.5) / n + 0.0016 * math.sin(an * 2 + i * 2.1); rr = r * (0.94 + 0.10 * math.sin(i * 2.3 + 1.0)); d = une(d, math.sqrt((R - rr * 0.80) ** 2 + ((z - zz) * 1.0) ** 2) - alto / n * 0.56, 0.0008)
        return d + 0.0006 * fbm(x * 160, y * 160, z * 160, 2)
    return anillos
TRENZAS = {'c': dict(p=[(0.0, -0.106, -0.165), (0.002, -0.116, -0.215), (0.001, -0.118, -0.275), (0.004, -0.114, -0.330)], a=0.0200, g=0.0160, cr=7, hielo=(0.100, 0.0215)), 'i': dict(p=[(0.060, -0.086, -0.125), (0.066, -0.094, -0.165), (0.067, -0.098, -0.205), (0.070, -0.098, -0.240)], a=0.0125, g=0.0105, cr=6, hielo=(0.072, 0.0145)), 'd': dict(p=[(-0.060, -0.086, -0.120), (-0.067, -0.095, -0.160), (-0.069, -0.100, -0.205), (-0.073, -0.100, -0.250)], a=0.0135, g=0.0112, cr=7, hielo=(0.082, 0.0155))}
def trenzas(dado):
    """Las tres trenzas con sus anillos y su cristal. Devuelve {lado: [piezas]} en medidas de la cabeza."""
    R_ = {}
    for l, q in TRENZAS.items():
        V, N, T, uv, al, fin, t = trenza(q['p'], q['a'], q['g'], dado, q['cr']); p = Pieza('trenza_' + l, V, N, T, 9, uv=uv, calor=0.15 + 0.35 * al, var=np.full(len(V), 0.0)); p.curva0 = np.full(len(V), 0.62); L = [p]; r = q['a'] * 1.02; al_ = r * 1.9; A, B, C = malla_sdf(campo_anillos(4, r, al_), ((-r * 1.3, -r * 1.3, -al_ * 0.7), (r * 1.3, r * 1.3, al_ * 0.7)), 0.0012, 3200); M = hacia(-t); c = fin + t * al_ * 0.42
        L.append(Pieza('anillos_' + l, A @ M.T + c, B @ M.T, C, 6, uv=A[:, [0, 2]])); h, hr = q['hielo']; B_ = Bolsa(); c2 = c + t * al_ * 0.40
        # la gota: un cristal ancho arriba que baja en punta, con dos más chicos pegados
        for j, (k1, k2, dx) in enumerate(((1.0, 1.0, 0.0), (0.62, 0.62, 0.55), (0.55, 0.60, -0.6))): X, Y, Z_, cu, a_ = cristal(h * k1, hr * k2, dado, lados=6, chato=0.85, punta=0.86, tuerce=0.05, canto=0.0018); M = hacia(t + np.array([dx * 0.35, 0.05, 0.0])); B_.pon(X @ M.T + c2 + np.array([dx * hr * 0.6, 0, 0]) - t * 0.004, Y @ M.T, Z_, curva=cu, var=0.5, pie=X[:, 2] * 1.5, calor=0.25 + 0.5 * a_)
        L.append(B_.pieza('gota_' + l, 3)); R_[l] = L
    return R_

# ------------------------------------------------------------------ el cuerpo, en la postura del retrato (metros, mira a -Y)
_v = lambda *a: np.array(a, float)
KH = 1.72                                                                             # las manos de un gigante
RM = 0.030                                                                            # el grueso del palo
HD = _u(_v(-0.90, -0.17, 0.38)); HB = _u(_v(0, 0, -1) + HD * HD[2]); HC = np.cross(HD, HB)   # el hacha: a lo largo del palo hacia la cabeza, hacia el filo y a lo ancho
GD = _v(-0.190, -0.400, 0.975); H0 = GD + HD * 0.335; GI = H0 - HD * 0.830                  # dónde agarra cada mano y el medio de la cabeza del hacha
P = {k: np.array(v, float) for k, v in dict(pelvis=(0, 0.055, 0.965), lomo=(0, 0.060, 1.110), pecho=(0, 0.050, 1.300), cuello=(0, 0.000, 1.520), cabeza=(0, -0.105, 1.700), hombro_i=(0.308, 0.040, 1.475), hombro_d=(-0.308, 0.040, 1.475), cadera_i=(0.132, 0.055, 0.930), rodilla_i=(0.178, 0.000, 0.520), tobillo_i=(0.196, 0.050, 0.120), cadera_d=(-0.132, 0.055, 0.930), rodilla_d=(-0.186, -0.010, 0.520), tobillo_d=(-0.206, 0.040, 0.120)).items()}
AGARRE = _v(0, 0.0300, -0.0885) * KH                                                  # el centro del palo visto desde la muñeca (la mano cuelga a -Z, la palma a +Y, el pulgar a +X)
def marco(x, z):
    """La mano: X hacia el pulgar, Z hacia el codo (Y, la palma, sale sola)."""
    x = _u(x); z = _u(z - x * (z @ x)); return np.stack([x, np.cross(z, x), z], 1)
def codo_de(A, C, l1, l2, polo): d = C - A; D = min(np.linalg.norm(d), (l1 + l2) * 0.995); e = _u(d); c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); h = _u(polo - e * (polo @ e)); return A + e * l1 * c + h * l1 * math.sqrt(max(0, 1 - c * c))
L1, L2 = 0.362, 0.336
def brazo_de(l):
    s = 1 if l == 'i' else -1; G = GI if l == 'i' else GD; A = P['hombro_' + l]; x = HD if l == 'i' else -HD; polo = _v(s * 0.9, 0.55, -0.45); z = _u(A - G)
    for _ in range(8):   # la muñeca depende de hacia dónde queda el codo, y el codo de la muñeca
        R = marco(x if l == 'd' else -x, z) if l == 'd' else marco(-x, z); g = AGARRE * [1, 1, 1]; W = G - R @ g; E = codo_de(A, W, L1, L2, polo); z = _u(E - W)
    P['codo_' + l], P['mano_' + l] = E, W; return R
MR = {l: brazo_de(l) for l in 'id'}
def dedos_puno():
    """La mano cerrada sobre el palo: 5 dedos x 4 puntos (medidas de persona)."""
    J = np.zeros((5, 4, 3)); cx, cy = 0.0300, -0.0885
    for i, x in enumerate((0.0335, 0.0112, -0.0115, -0.0330)):
        k = (1.0, 1.05, 1.0, 0.88)[i]; J[i + 1] = [(x, -0.0050, -0.0930 + 0.004 * (i == 3)), (x * 1.02, 0.0180 * k, -0.0930 - 0.0360 * k), (x * 0.99, 0.0520 * k, -0.0930 - 0.0225 * k), (x * 0.96, 0.0590 * k, -0.0930 + 0.0060 * k)]
    J[0] = [(0.0230, 0.0040, -0.0280), (0.0450, 0.0190, -0.0560), (0.0400, 0.0520, -0.0660), (0.0170, 0.0690, -0.0760)]; return J
JP = dedos_puno()
def campo_mano(J, A=(0.0, 0.0, 1.0), gordo=1.24):
    J = J.copy(); ax, ay, az = (float(q) * 0.16 for q in np.asarray(A) / np.linalg.norm(A)); G = gordo
    @njit(fastmath=True)
    def mano(x, y, z):
        d = hueso(x, y, z, ax, ay, az, 0.0, 0.0, 0.000, 0.0310, 0.0265); d = une(d, huevo(x, y, z, 0.002, 0.002, -0.0420, 0.0400, 0.0200, 0.0420), 0.018)     # muñeca y palma
        d = une(d, huevo(x, y, z, 0.0220, 0.0130, -0.0400, 0.0190, 0.0190, 0.0280), 0.014)                                                                   # el bulto del pulgar
        for i in range(1, 5): b = J[i, 0]; d = une(d, hueso(x, y, z, b[0] * 0.50, -0.0060, -0.0150, b[0], b[1] - 0.0035, b[2] + 0.002, 0.0100, 0.0115), 0.010)
        for i in range(1, 5): b = J[i, 0]; d = une(d, hueso(x, y, z, b[0] * 0.45, -0.0180, -0.0120, b[0], b[1] - 0.0125, b[2] + 0.004, 0.0012, 0.0016), 0.0060)    # tendones
        for i in range(5):
            f_ = (1.16 if i == 0 else (1.04, 1.08, 1.03, 0.92)[i - 1]) * G
            for k in range(3):
                a, b = J[i, k], J[i, k + 1]; r0 = (0.0122, 0.0112, 0.0104)[k] * f_; r1 = (0.0112, 0.0102, 0.0088)[k] * f_; e = hueso(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], r0, r1)
                if k < 2: e = une(e, bola(x, y, z, b[0], b[1] - 0.0010, b[2] - 0.0015, (0.0122, 0.0110)[k] * f_), 0.0050)
                d = une(d, e, 0.0042 if k else 0.0070)
            if i: d = une(d, bola(x, y, z, J[i, 0, 0], J[i, 0, 1] - 0.0055, J[i, 0, 2] - 0.0010, 0.0128 * f_), 0.0060)                                              # nudillo
            a, b = J[i, 2], J[i, 3]; vx, vy, vz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; l = math.sqrt(vx * vx + vy * vy + vz * vz); vx, vy, vz = vx / l, vy / l, vz / l
            d = une(d, hueso(x, y, z, b[0] - vx * 0.004, b[1] - vy * 0.004 + 0.004, b[2] - vz * 0.004, b[0] + vx * 0.010, b[1] + vy * 0.010 + 0.0045, b[2] + vz * 0.010, 0.0056 * f_, 0.0032 * f_), 0.0025)   # la uña
        for k in range(1, 4): d = une(d, hueso(x, y, z, 0.028 - 0.016 * k, -0.0205, -0.022, 0.022 - 0.012 * k, -0.0215, -0.070, 0.0010, 0.0008), 0.0040)              # venas
        return d + 0.0010 * fbm(x * 62, y * 62, z * 62, 3) + 0.0007 * ruido(x * 26, y * 26, z * 150) * suave(-0.09, -0.11, z)
    return mano
def mano(l, tris=16000, h=0.0016):
    s = 1 if l == 'd' else -1; R = MR[l]; A = R.T @ (P['codo_' + l] - P['mano_' + l]) * [s if l == 'd' else -1, 1, 1] * (1 if l == 'd' else 1); A = A * ([1, 1, 1] if l == 'd' else [1, 1, 1]); B = np.concatenate([JP.reshape(-1, 3), (_u(A) * 0.055)[None]]); a, b = B.min(0) - 0.034, B.max(0) + 0.034
    V, N, T = malla_sdf(campo_mano(JP, A), (a, b), h, tris); return V, N, T
@njit(cache=True, fastmath=True)
def torso(x, y, z):
    X = abs(x); d = huevo(x, y, z, 0, 0.045, 1.335, 0.275, 0.200, 0.215); d = une(d, huevo(x, y, z, 0, 0.010, 1.120, 0.248, 0.208, 0.190), 0.08); d = une(d, huevo(x, y, z, 0, 0.045, 0.955, 0.238, 0.190, 0.150), 0.08)
    d = une(d, hueso(X, y, z, 0.06, 0.045, 1.470, 0.298, 0.040, 1.465, 0.115, 0.118), 0.08); return une(d, hueso(x, y, z, 0, 0.040, 1.50, 0, -0.060, 1.620, 0.105, 0.092), 0.06)
@njit(cache=True, fastmath=True)
def casaca(x, y, z):
    """El abrigo: tiras de cuero en vueltas, montadas una sobre otra (en diagonal al frente), una correa cruzada y las arrugas que junta el cinto."""
    d = torso(x, y, z) - 0.006; an = math.atan2(x, -(y - 0.04)); fr = suave(1.75, 1.25, abs(an)); s = (((z - 1.2) * 0.66 + x * 0.75) * fr + (z - 1.2) * (1 - fr)) / 0.082 + 0.55 * ruido(x * 5.0, y * 5.0, z * 5.0) + 0.16 * ruido(x * 17, y * 17, z * 17)
    k = math.floor(s); q = s - k; q = q + 0.0; al = 0.0150 * (1 - q) * suave(0.0, 0.07, q) + 0.0150 * 0.0 * q; h = f._h(int(k) + 40, 3, 7, 5); d -= al * (0.75 + 0.5 * h)
    d += 0.0030 * math.sin((x * 0.66 - z * 0.75) * (70 + 30 * h) + 9 * h + 3.0 * ruido(x * 8, y * 8, z * 8)) * abs(ruido(x * 7, y * 7, z * 7 + 9 * h)) * 1.6
    c = suave(1.24, 1.08, z) * suave(0.93, 1.00, z); d += c * 0.0065 * math.sin(an * 19 + 3.5 * ruido(x * 7, y * 7, z * 4))
    if y < 0.10:   # la correa, del hombro izquierdo a la cadera derecha, con sus remaches
        l = (x - 0.055) * 0.80 - (z - 1.20) * 0.60; m = (x - 0.055) * 0.60 + (z - 1.20) * 0.80; b = max(abs(l) - 0.024, torso(x, y, z) - 0.030 - 0.0025 * suave(0.013, 0.019, abs(l))); d = une(d, b, 0.004); w = m / 0.066; w = (w - math.floor(w) - 0.5) * 0.066; t = torso(x, y, z) - 0.031; d = une(d, math.sqrt(l * l + w * w + t * t) - 0.0085, 0.002)
    return d + 0.0012 * fbm(x * 34, y * 34, z * 34, 3)
_BR = np.array([P[k + '_' + l] for l in 'di' for k in ('hombro', 'codo', 'mano')])
@njit(fastmath=True)
def mangas(x, y, z):
    """Las mangas: arriba el cuero grueso; del codo a la muñeca, tiras de cuero en vueltas."""
    d = 9.0
    for i in (0, 3):
        ax, ay, az, bx, by, bz, cx, cy, cz = _BR[i, 0], _BR[i, 1], _BR[i, 2], _BR[i + 1, 0], _BR[i + 1, 1], _BR[i + 1, 2], _BR[i + 2, 0], _BR[i + 2, 1], _BR[i + 2, 2]; e = hueso(x, y, z, ax, ay, az, bx, by, bz, 0.122, 0.094)
        ux, uy, uz = cx - bx, cy - by, cz - bz; l = math.sqrt(ux * ux + uy * uy + uz * uz); ux, uy, uz = ux / l, uy / l, uz / l; s = (x - bx) * ux + (y - by) * uy + (z - bz) * uz; px, py, pz = x - bx - ux * s, y - by - uy * s, z - bz - uz * s; r = math.sqrt(px * px + py * py + pz * pz); th = math.atan2(px * uy - py * ux + 0.3 * pz, pz + 0.001)
        t = s / l; w = s * 210 + th * 1.0 + 1.6 * ruido(px * 9 + i, py * 9, s * 12); q = w / 6.2832; q = q - math.floor(q); vu = 0.0062 * math.sqrt(max(0.0, 1.0 - (2 * q - 1) ** 2)); R = 0.086 - 0.025 * t + 0.006 * math.sin(t * 9); g = max(r - R - vu, s - l * 0.985, -0.02 - s); g = une(g, math.sqrt((r - 0.060) ** 2 + (s - l * 0.955) ** 2) - 0.0125, 0.006); g = une(g, math.sqrt((r - 0.081) ** 2 + (s - l * 0.10) ** 2) - 0.014, 0.008)
        e += 0.0060 * math.sin((x * ux + y * uy + z * uz) * 95 + 4 * ruido(x * 9, y * 9, z * 9)) * abs(ruido(x * 11, y * 11, z * 11)); d = min(d, une(e, g, 0.022))
    return d + 0.0012 * fbm(x * 46, y * 46, z * 46, 3)

# ------------------------------------------------------------------ el manto: la masa de abajo de las pieles
_CU = None
def _cuello():
    """El rollo de pieles alrededor del cuello: abierto adelante (donde cae la barba), alto atrás."""
    from scipy.interpolate import CubicSpline; a = np.radians([-170, -130, -90, -58, -32, -14]); q = [(0.045, 0.185, 1.655), (0.185, 0.155, 1.640), (0.290, 0.025, 1.590), (0.300, -0.095, 1.510), (0.280, -0.180, 1.420), (0.276, -0.212, 1.330)]; s = np.arange(6); c = CubicSpline(s, np.array(q)); r = CubicSpline(s, [0.098, 0.104, 0.108, 0.098, 0.080, 0.050]); t = np.linspace(0, 5, 18); return np.concatenate([c(t), r(t)[:, None]], 1)
_CU = _cuello()
@njit(fastmath=True)
def rollo(x, y, z):
    X = abs(x); d = 9.0
    for i in range(_CU.shape[0] - 1): d = min(d, hueso(X, y, z, _CU[i, 0], _CU[i, 1], _CU[i, 2], _CU[i + 1, 0], _CU[i + 1, 1], _CU[i + 1, 2], _CU[i, 3], _CU[i + 1, 3]))
    return d
@njit(fastmath=True)
def hombrera(x, y, z):
    """Las pieles que caen sobre los hombros y la espalda."""
    X = abs(x); d = huevo(X, y, z, 0.340, 0.030, 1.455, 0.225, 0.215, 0.158); d = une(d, huevo(X, y, z, 0.430, 0.008, 1.372, 0.150, 0.180, 0.130), 0.07); d = une(d, huevo(x, y, z, 0, 0.140, 1.440, 0.380, 0.155, 0.210), 0.08)
    lib = X - 0.200 - 0.55 * max(0.0, 1.47 - z); d = quita(d, max(lib, y - 0.02), 0.05); return max(d, 1.300 - z)
@njit(fastmath=True)
def manto(x, y, z): return une(rollo(x, y, z), hombrera(x, y, z), 0.025) + 0.010 * ruido(x * 11, y * 11, z * 11)

# ------------------------------------------------------------------ el hacha: un palo grueso y una media luna de bloques de hielo (a: a lo largo, hacia la cabeza; b: hacia el filo; c: a lo ancho)
@njit(cache=True, fastmath=True)
def palo(a, b, c):
    u = (a + 1.40) / 1.52; R = 0.0310 + 0.0120 * suave(0.55, 0.95, u) + 0.0080 * suave(0.10, 0.0, u) + 0.0024 * math.sin(a * 17 + 1.0); bx, cx = 0.008 * math.sin(a * 4.2), 0.006 * math.cos(a * 5.1); r = math.sqrt((b - bx) ** 2 + (c - cx) ** 2); th = math.atan2(c, b); en = suave(-1.30, -1.26, a) * suave(0.02, -0.04, a)
    q = (a * 165 + th + 2.2 * ruido(a * 7, b * 9, c * 9)) / 6.2832; q = q - math.floor(q); vu = 0.0052 * math.sqrt(max(0.0, 1.0 - (2 * q - 1) ** 2)) * en; d = r - R - vu + 0.0016 * (1 - en) * math.sin(th * 7 + 3 * ruido(a * 5, b * 20, c * 20)); d = max(d, a - 0.135 - 0.25 * b, -1.405 - a)
    for k in (-1.350, -1.040, -0.600, -0.075): d = une(d, max(abs(math.sqrt((r - R - 0.003) ** 2 + (a - k) ** 2)) - 0.0105, -9.0), 0.005)
    return d + 0.0010 * fbm(a * 40, b * 60, c * 60, 3)
def _luna():
    """El contorno de la hoja: el arco de afuera parejo (CL: su centro), dos cuernos en punta y los bordes de adentro mordidos, con espinas."""
    from scipy.interpolate import CubicSpline; g = np.random.default_rng(3)
    arco = np.array([(.040, .332), (-.042, .391), (-.129, .445), (-.230, .488), (-.326, .505), (-.421, .501), (-.515, .475), (-.593, .419), (-.660, .349), (-.707, .252), (-.731, .166)]); t = np.linspace(0, 10, 44); A = CubicSpline(np.arange(11), arco)(t); A[1:-1] += (g.random((42, 2)) - 0.5) * 0.0050
    der = [(-.700, .178), (-.655, .172), (-.612, .162), (-.570, .172), (-.566, .150), (-.548, .190), (-.505, .214), (-.450, .230), (-.412, .226), (-.378, .222), (-.366, .188), (-.345, .206), (-.312, .196), (-.280, .172), (-.258, .150), (-.236, .116), (-.216, .100), (-.206, .060), (-.214, .020), (-.180, .000)]
    cab = [(-.060, -.020), (.020, -.030), (.075, -.034), (.160, .008), (.112, .034), (.082, .050), (.052, .078), (.046, .158), (.018, .122), (-.004, .142), (-.022, .172), (-.044, .200), (-.060, .236), (-.052, .276), (-.018, .306), (.012, .320)]; return np.concatenate([A, np.array(der), np.array(cab)])
LUNA = _luna() * [1.10, 1.0]; CL = np.array([-0.350, 0.089])
def _al_borde(p, Q):
    """Distancia de cada punto (n x 2) al contorno Q."""
    A, B = Q, np.roll(Q, -1, 0); d = np.full(len(p), 9.0)
    for q, r in zip(A, B): e = r - q; t = np.clip(((p - q) @ e) / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(p - q - t[:, None] * e, axis=1))
    return d
def _adentro(p, Q):
    x, y = p[:, 0], p[:, 1]; r = np.zeros(len(p), bool); A, B = Q, np.roll(Q, -1, 0)
    for (x0, y0), (x1, y1) in zip(A, B): c = ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / ((y1 - y0) + 1e-12) + x0); r ^= c
    return r
def _corta(Q, n, k):
    """El polígono Q del lado n . p <= k."""
    R = []; m = len(Q)
    for i in range(m):
        a, b = Q[i], Q[(i + 1) % m]; da, db = a @ n - k, b @ n - k
        if da <= 0: R.append(a)
        if (da < 0 < db) or (db < 0 < da): R.append(a + (b - a) * (da / (da - db)))
    return R
def luna(dado):
    """La media luna: bloques de hielo que se tocan. Cada bloque es una celda del dibujo con su cara apenas girada; donde se juntan queda la raya blanca."""
    S = []; e_ = 0.078
    for i in range(-14, 6):   # las caras: una grilla corrida
        for j in range(-2, 10): S.append(np.array([(i + 0.5 * (j % 2)) * e_, j * e_ * 0.866]) + (dado.random(2) - 0.5) * e_ * 0.62)
    S = np.array(S); S = S[_adentro(S, LUNA) & (_al_borde(S, LUNA) > 0.012)]
    grueso = lambda p: 0.0024 + 0.038 * np.clip(_al_borde(p, LUNA) / 0.110, 0, 1) ** 0.60 + 0.020 * np.exp(-(np.linalg.norm(p - [-0.04, 0.04], axis=1) / 0.13) ** 2); V, N, T, cu, ca = [], [], [], [], []; b = 0
    for i, q in enumerate(S):
        Q = [a for a in LUNA]
        for j, r in enumerate(S):
            if j == i or np.linalg.norm(r - q) > 0.45: continue
            n = r - q; Q = _corta(Q, n, n @ (r + q) / 2)
            if len(Q) < 3: break
        if len(Q) < 3: continue
        Q = np.array(Q); vivo = np.linalg.norm(Q - np.roll(Q, 1, 0), axis=1) > 0.004; Q = Q[vivo]
        if len(Q) < 3: continue
        c = Q.mean(0); m = len(Q); ar = 0.5 * abs((Q[:, 0] * np.roll(Q[:, 1], -1) - np.roll(Q[:, 0], -1) * Q[:, 1]).sum())
        if ar < 1.5e-4: continue
        r = np.linalg.norm(Q - c, axis=1); I = Q + (c - Q) * np.clip(0.0050 / np.maximum(r, 1e-6), 0.02, 0.45)[:, None]; hb = grueso(Q); e = _al_borde((Q + np.roll(Q, -1, 0)) / 2, LUNA) < 2e-4
        for s_ in (1, -1):
            g = (dado.random(2) - 0.5) * 0.17; alza = 0.0015 + 0.0040 * dado.random(); hc = grueso(c[None])[0]; gi = np.stack([(grueso(c[None] + [0.01, 0]) - hc) / 0.01, (grueso(c[None] + [0, 0.01]) - hc) / 0.01], 1)[0] * 0.6 + g; hi = np.maximum(hc + (I - c) @ gi + alza, 0.004); n = _u(np.array([-gi[0], -gi[1], 1.0])); fu = _u(np.concatenate([(Q - c) / np.maximum(r, 1e-6)[:, None] * 0.55, np.ones((m, 1))], 1) + n * 0.5)
            V += [np.column_stack([Q, hb * s_]), np.column_stack([I, hi * s_])]; N += [fu * [1, 1, s_], np.tile(n * [1, 1, s_], (m, 1))]; cu += [np.where(_al_borde(Q, LUNA) < 1e-3, 1.0, 0.55), np.full(m, 0.5)]; t = []
            for j in range(m): h = (j + 1) % m; t += [(b + j, b + h, b + m + h), (b + j, b + m + h, b + m + j)]
            for j in range(1, m - 1): t.append((b + m, b + m + j, b + m + j + 1))
            sg = 1 if (Q[:, 0] * np.roll(Q[:, 1], -1) - np.roll(Q[:, 0], -1) * Q[:, 1]).sum() > 0 else -1; T += [k if sg * s_ > 0 else k[::-1] for k in t]; b += 2 * m
        for j in range(m):   # el canto de afuera
            if not e[j]: continue
            h = (j + 1) % m; d = Q[h] - Q[j]; n = _u(np.array([d[1], -d[0], 0.0])); n = n if (n[:2] @ ((Q[j] + Q[h]) / 2 - c)) > 0 else -n; V.append(np.array([[*Q[j], hb[j]], [*Q[h], hb[h]], [*Q[h], -hb[h]], [*Q[j], -hb[j]]])); N.append(np.tile(n, (4, 1))); cu.append(np.full(4, 0.80)); T += [(b, b + 1, b + 2), (b, b + 2, b + 3)]; b += 4
    V, N, T, cu = np.concatenate(V), np.concatenate(N), np.array(T, np.int32), np.concatenate(cu); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); mal = (c * N[T[:, 0]]).sum(1) < 0; T[mal] = T[mal][:, ::-1]; q = V[:, :2]
    calor = np.clip(0.10 + 1.0 * np.exp(-(np.linalg.norm((q - [-0.250, 0.415]) * [1, 1.2], axis=1) / 0.100) ** 2) + 0.30 * np.exp(-(np.linalg.norm(q - [-0.30, 0.38], axis=1) / 0.24) ** 2), 0, 1); B = Bolsa(); B.pon(V, N, T, curva=cu, calor=calor, var=np.exp(-_al_borde(q, LUNA) / 0.020))
    def al_filo(a, b_):
        p = np.array([a, b_]); A_, B_ = LUNA, np.roll(LUNA, -1, 0); e = B_ - A_; t = np.clip(((p - A_) * e).sum(1) / (e * e).sum(1), 0, 1); Z_ = A_ + e * t[:, None]; q = Z_[np.argmin(np.linalg.norm(Z_ - p, axis=1))]; c = LUNA.mean(0); return q
    def pua(a, b_, d, L, r, ch=0.75, ca_=0.25, c_=0.0, filo=False):
        if filo: a, b_ = al_filo(a, b_)
        X, Y, Z, cu_, al = cristal(L, r, dado, lados=5, chato=ch, punta=0.80, canto=0.0026); d = np.array([d[0], d[1], d[2] if len(d) > 2 else 0.0]); M = hacia(d, (0, 0, 1)); B.pon(X @ M.T + [a, b_, c_] - _u(d) * 0.02, Y @ M.T, Z, curva=cu_, calor=ca_ * al, var=0.0)
    for a, b_, d, L, r in ((0.075, -0.004, (1, 0.02), 0.135, 0.036), (0.045, 0.030, (0.9, 0.35), 0.090, 0.024), (0.020, 0.075, (0.40, 1), 0.095, 0.024), (-0.010, 0.120, (0.55, 1), 0.050, 0.015), (0.030, -0.030, (0.45, -1), 0.090, 0.024), (-0.050, -0.030, (0.1, -1), 0.060, 0.020), (-0.135, -0.005, (-0.5, -1), 0.050, 0.018), (-0.200, 0.080, (-1, 0.1), 0.050, 0.014), (-0.366, 0.205, (0.15, -1), 0.050, 0.013), (-0.566, 0.170, (0.10, -1), 0.045, 0.012), (-0.262, 0.150, (-0.4, -1), 0.035, 0.010), (-0.480, 0.222, (0.0, -1), 0.028, 0.009)): pua(a * (1.10 if a < -0.1 else 1.0), b_, d, L, r, filo=True)
    for a, b_, c_, d, L, r in ((0.085, -0.004, 0.0, (1, -0.10, 0.04), 0.185, 0.046), (0.070, -0.030, 0.012, (1, -0.75, 0.25), 0.105, 0.030), (0.070, 0.006, 0.034, (1, 0.05, 0.85), 0.095, 0.028), (0.065, 0.004, -0.034, (1, -0.05, -0.85), 0.100, 0.028), (0.040, -0.036, -0.014, (0.55, -1, -0.35), 0.080, 0.026), (0.020, -0.030, 0.024, (0.25, -1, 0.8), 0.060, 0.022), (0.075, 0.028, 0.004, (1, 0.62, 0.0), 0.090, 0.026)): pua(a, b_, d, L, r, 0.80, 0.25, c_)
    for i in range(18): t = 0.15 + 2.45 * (i + 0.7 * dado.random()) / 18; q = CL + 0.44 * np.array([math.cos(t), math.sin(t)]); pua(q[0], q[1], (0.10 * math.cos(t), 1.0), 0.032 + 0.080 * dado.random() ** 2, 0.0080 + 0.004 * dado.random(), 0.9, 0.5, filo=True)   # carámbanos
    for i in range(12): q = i / 12 * 6.283 + 0.3 * dado.random(); r_ = 0.040; pua(-0.03 + 0.12 * (dado.random() - 0.5), math.cos(q) * r_, (0.7 * (dado.random() - 0.35), math.cos(q), math.sin(q)), 0.040 + 0.045 * dado.random(), 0.017, 0.8, 0.2, math.sin(q) * r_)
    n_ = len(B.L[0][0]); m_ = np.full(sum(len(k[0]) for k in B.L), 3); m_[:n_] = 8; B.mat = m_; B.lat = np.concatenate([np.zeros(n_)] + [k[0][:, 2] * 0 + k[0] @ [0.7, 0.4, 1.0] for k in B.L[1:]])
    return B
def al_mundo_hacha(V, N): M = np.stack([HD, HB, HC], 1); return V @ M.T + H0, N @ M.T

# ------------------------------------------------------------------ los cristales que le revientan
def _en_piel(p):
    """Baja un punto a la superficie del manto (los cristales salen de adentro de las pieles)."""
    p = np.array(p, float); e = 0.004
    for _ in range(12): d = manto(*p); g = _u(np.array([manto(p[0] + e, p[1], p[2]) - manto(p[0] - e, p[1], p[2]), manto(p[0], p[1] + e, p[2]) - manto(p[0], p[1] - e, p[2]), manto(p[0], p[1], p[2] + e) - manto(p[0], p[1], p[2] - e)])); p = p - g * (d + 0.010) * 0.7
    return p
def racimo(B, dado, p, d, L, r, n=3, abre=0.55, ch=0.65, calor=0.35, canto=0.0045, var=0.55, ref=(1, 0, 0), piel=False, lejos=True):
    """Un cristal grande con otros más chicos al pie."""
    p = _en_piel(p) if piel else np.asarray(p, float); d = _u(np.asarray(d, float))
    for j in range(n + 1):
        k = 1.0 if j == 0 else 0.28 + 0.34 * dado.random(); q = d if j == 0 else _u(d + (dado.random(3) - 0.5) * 2 * abre); X, Y, Z, cu, al = cristal(L * k + 0.03, r * (1.0 if j == 0 else 0.45 + 0.3 * dado.random()), dado, lados=5 + int(dado.random() * 2), chato=ch, punta=0.62, tuerce=0.22, canto=canto * (1 if j == 0 else 0.6)); M = hacia(q, ref); o = p + (0 if j == 0 else 1) * (dado.random(3) - 0.5) * r * 1.6
        B.pon(X @ M.T + o - q * 0.03, Y @ M.T, Z, curva=cu, calor=calor * (0.25 + 0.75 * al), var=var, pie=np.maximum(X[:, 2] - 0.02, 0), lat=X[:, 0] + 0.9 * X[:, 1], raiz=p, lejos=lejos and j < 2)
def hielos(dado):
    """El hombro derecho, el pecho, el hombro izquierdo y el antebrazo. Devuelve {parte: Bolsa}."""
    R = {k: Bolsa() for k in ('hombro', 'pecho', 'izq', 'ante', 'espalda')}; B = R['hombro']
    for p, d, L, r in (((-0.335, 0.105, 1.590), (-0.60, 0.22, 0.78), 0.330, 0.062), ((-0.425, 0.060, 1.540), (-0.92, 0.10, 0.46), 0.270, 0.052), ((-0.270, 0.010, 1.625), (-0.36, -0.10, 0.93), 0.200, 0.044), ((-0.250, -0.080, 1.580), (-0.42, -0.35, 0.84), 0.170, 0.038), ((-0.240, -0.150, 1.515), (-0.34, -0.55, 0.76), 0.135, 0.032), ((-0.215, -0.205, 1.440), (-0.28, -0.72, 0.62), 0.110, 0.028), ((-0.190, -0.240, 1.365), (-0.20, -0.82, 0.45), 0.085, 0.024), ((-0.455, 0.150, 1.480), (-0.75, 0.50, 0.38), 0.170, 0.038), ((-0.480, -0.030, 1.440), (-0.95, -0.25, 0.25), 0.120, 0.030)): racimo(B, dado, p, d, L, r, piel=True)
    B = R['pecho']   # el rayo de hielo que le cruza el pecho: lajas echadas, una sobre otra
    for (x0, z0), (x1, z1), an in (((-0.175, 1.345), (-0.095, 1.235), 0.036), ((-0.120, 1.275), (-0.040, 1.165), 0.040), ((-0.065, 1.200), (0.010, 1.095), 0.037), ((-0.015, 1.130), (0.040, 0.990), 0.033), ((0.028, 1.050), (0.110, 1.190), 0.026), ((-0.170, 1.120), (-0.110, 1.205), 0.022), ((-0.135, 1.035), (-0.080, 1.110), 0.020), ((0.120, 1.075), (0.150, 1.200), 0.018)):
        y = lambda x, z: _sale(casaca, x, z); A = np.array([x0, y(x0, z0), z0]); C_ = np.array([x1, y(x1, z1), z1]); d = C_ - A; L = np.linalg.norm(d); X, Y, Z, cu, al = cristal(L * 1.45, an * 1.06, dado, lados=6, chato=0.42, punta=0.62, tuerce=0.25, canto=0.0040, lascas=4, doble=0.30); X = X - [0, 0, L * 0.12]; M = hacia(_u(d) + _v(0, -0.10, 0), (0, 0, 1)); n = _v(0, -1, 0.1); M = np.stack([_u(np.cross(n, _u(d))), n, _u(d)], 1); M[:, 1] = np.cross(M[:, 2], M[:, 0]); B.pon(X @ M.T + A + n * 0.012, Y @ M.T, Z, curva=cu, calor=0.30 + 0.25 * np.exp(-((X[:, 2] / L - 0.6) / 0.4) ** 2), var=0.5, pie=X[:, 2], raiz=(A + C_) / 2)
        for k in range(3): t = dado.random(); q = A + d * t + n * 0.012; racimo(B, dado, q, n + _u(d) * (dado.random() - 0.2) + (dado.random(3) - 0.5) * 0.9, 0.045 + 0.04 * dado.random(), 0.013, 0, canto=0.0028, var=0.2, lejos=False)
    B = R['izq']
    for p, d, L, r in (((0.330, 0.120, 1.595), (0.45, 0.35, 0.80), 0.150, 0.032), ((0.390, 0.060, 1.560), (0.72, 0.15, 0.66), 0.130, 0.030), ((0.430, -0.010, 1.510), (0.86, -0.12, 0.50), 0.115, 0.027), ((0.450, -0.080, 1.440), (0.88, -0.35, 0.34), 0.100, 0.024), ((0.270, 0.050, 1.640), (0.35, 0.10, 0.93), 0.100, 0.024), ((0.455, 0.100, 1.450), (0.85, 0.42, 0.28), 0.110, 0.026), ((0.240, 0.170, 1.650), (0.20, 0.55, 0.80), 0.085, 0.020)): racimo(B, dado, p, d, L, r, n=2, abre=0.6, piel=True)
    B = R['espalda']
    for p, d, L, r in (((-0.170, 0.250, 1.590), (-0.30, 0.75, 0.58), 0.170, 0.036), ((-0.060, 0.270, 1.560), (-0.05, 0.90, 0.42), 0.110, 0.026), ((-0.270, 0.235, 1.500), (-0.50, 0.80, 0.30), 0.140, 0.032), ((0.080, 0.265, 1.560), (0.15, 0.88, 0.45), 0.080, 0.022)): racimo(B, dado, p, d, L, r, piel=True)
    B = R['ante']; E, W = P['codo_d'], P['mano_d']; u = _u(W - E); af = _v(-0.55, -0.30, 0.80); af = _u(af - u * (af @ u))
    for k, (t, L, r) in enumerate(((0.00, 0.190, 0.042), (0.17, 0.120, 0.034), (0.34, 0.135, 0.032), (0.50, 0.085, 0.025), (0.64, 0.062, 0.020), (0.77, 0.042, 0.015))): p = E + (W - E) * t + af * (0.076 - 0.018 * t); racimo(B, dado, p, af + (dado.random(3) - 0.5) * 0.35 - u * 0.25, L, r, n=2, abre=0.5)
    return R
def _sale(fn, x, z, y0=-0.6):
    """A qué `y` está el frente de un campo en (x, z)."""
    y = y0
    for _ in range(90):
        d = fn(x, y, z)
        if d < 0.0008: break
        y += max(0.0012, d * 0.8)
    return y

# ------------------------------------------------------------------ las pieles, el cinto, las piernas y las botas
def pieles_manto(dado, K=1.0):
    C = f._campos(manto); V, N, T = malla_sdf(manto, ((-0.70, -0.40, 1.10), (0.70, 0.46, 1.88)), 0.010, 9000, L=1.8)
    def vale(m): r = np.hypot(m[:, 0] / 0.17, (m[:, 1] - 0.01) / 0.15); return np.where((r < 1.0) & (m[:, 2] > 1.42), 0.05, 1.0) * np.where(m[:, 2] < 1.310, 0.25, 1.0)
    Q = []
    for lejos, cu, an in ((False, 4500, 1.06), (True, 1900, 1.55)):
        P = regar(V, T, int(cu * K), dado, vale); k = len(P); n = C[2](P, 0.006); r = P * [1, 1, 0] - [0, 0.02, 0]; r = _u(r); en_rollo = np.array([rollo(*q) < 0.012 for q in P]); baja = np.clip((1.43 - P[:, 2]) / 0.12, 0, 1); D = r * (0.55 + 0.45 * en_rollo)[:, None] + _v(0, 0, -1.0) + (dado.random(P.shape) - 0.5) * 0.30
        gr = np.array([ruido(q[0] * 7, q[1] * 7, q[2] * 7) for q in P]); D = D + np.cross(n, D) * (gr * 0.65)[:, None]; L = np.where(en_rollo, 0.092, 0.108) * (0.72 + 0.60 * dado.random(k)) + 0.080 * baja * dado.random(k) ** 0.5; A = (0.0175 + 0.0105 * dado.random(k)) * (1 + 0.25 * baja) * an; al = np.where(en_rollo, 0.55, 0.40) * (0.5 + 0.95 * dado.random(k)) * (1 - 0.45 * baja)
        q = mechones(P, n, D, L, A, al, dado, cae=0.95, filas=4, afina=0.36, campo=C, aire=0.006, hunde=0.010, onda=0.42, junta=13.0, vuelo=0.75); q['esc'] = np.repeat(np.clip(0.06 + 0.50 * _suav(0.35, 0.98, n[:, 2]) + 0.35 * gr + 0.30 * baja * dado.random(k), 0, 1), 8); Q.append(solo(q, lejos))
    return (V, N, T), Q
@njit(cache=True, fastmath=True)
def cinto(x, y, z):
    d0 = torso(x, y, z); an = math.atan2(x, -(y - 0.03)); ca = math.cos(an); zc = 1.030 - 0.028 * ca; e = abs(d0 - 0.020) - 0.013; b = max(e, abs(z - zc) - 0.047); b += 0.0030 * suave(0.006, 0.0, abs(abs(z - zc) - 0.036)) - 0.0022 * abs(math.sin(an * 24)) * suave(0.028, 0.020, abs(z - zc)); d = b * 0.9
    zr = 0.962 - 0.040 * ca - 0.018 * math.cos(2 * an); q = d0 - 0.030; rr = math.sqrt(q * q + (z - zr) ** 2); th = math.atan2(z - zr, q); d = min(d, rr - 0.0155 - 0.0042 * math.sin(3 * th + an * 40)); zr = 0.948 - 0.058 * ca - 0.010 * math.sin(3 * an); q = d0 - 0.036; rr = math.sqrt(q * q + (z - zr) ** 2); th = math.atan2(z - zr, q); d = min(d, rr - 0.0130 - 0.0036 * math.sin(3 * th - an * 44))
    return d + 0.0010 * fbm(x * 50, y * 50, z * 50, 2)
def campo_hebilla():
    @njit(fastmath=True)
    def heb(x, y, z):
        R = math.sqrt(x * x + z * z); th = math.atan2(z, x); d = max(R - 0.070, abs(y) - 0.010); d = une(d, math.sqrt((R - 0.070) ** 2 + y * y) - 0.0125, 0.005); d = une(d, math.sqrt((R - 0.030) ** 2 + (y + 0.010) ** 2) - 0.0065, 0.004)
        for k in range(4): a = k * 1.5708 + 0.785; c, s_ = math.cos(a), math.sin(a); u = x * c + z * s_; w = -x * s_ + z * c; d = une(d, max(math.sqrt(w * w + (y + 0.010) ** 2) - 0.0062, abs(u - 0.049) - 0.022), 0.004); d = une(d, bola(x, y, z, c * 0.070, -0.008, s_ * 0.070, 0.0125), 0.004)
        return d + 0.0007 * fbm(x * 90, y * 90, z * 90, 3)
    return heb
_PI = np.array([[P[k + '_' + l] for k in ('cadera', 'rodilla', 'tobillo')] for l in 'id'])
@njit(fastmath=True)
def piernas(x, y, z):
    d = 9.0
    for i in range(2): a, b, c = _PI[i, 0], _PI[i, 1], _PI[i, 2]; e = une(hueso(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], 0.125, 0.092), hueso(x, y, z, b[0], b[1], b[2], c[0], c[1], c[2] + 0.10, 0.090, 0.078), 0.03); d = min(d, e)
    return d + 0.0050 * math.sin(z * 64 + 4 * ruido(x * 8, y * 8, z * 8)) * abs(ruido(x * 9, y * 9, z * 9))
@njit(fastmath=True)
def botas(x, y, z):
    d = 9.0
    for i in range(2):
        s = 1.0 if i == 0 else -1.0; t = _PI[i, 2]; X, Y = giro(x - t[0], y - t[1], -0.20 * s); e = hueso(X, Y, z, 0, -0.012, 0.400, 0, 0.004, 0.120, 0.104, 0.086); e = max(e, z - 0.415); q = hueso(X, Y, z, 0, 0.035, 0.072, 0, -0.150, 0.058, 0.074, 0.066); q = une(q, huevo(X, Y, z, 0, -0.205, 0.046, 0.068, 0.066, 0.052), 0.04); e = une(e, q, 0.05); e = une(e, caja(X, Y, z, 0, -0.085, 0.018, 0.070, 0.176, 0.016, 0.012), 0.010)
        b0 = e; an = math.atan2(X, Y); q = hueso(X, Y, z, 0, 0.040, 0.020, 0, -0.205, 0.020, 0.080, 0.070); e = une(e, max(q, abs(z - 0.016) - 0.016), 0.004)       # la suela
        for k in range(5): zz = 0.165 + 0.050 * k + 0.030 * math.sin(an + k * 3.14159); g = max(abs(b0 - 0.004) - 0.0055, abs(z - zz) - 0.0125); e = une(e, g, 0.003)         # correas en cruz por la caña
        for k in range(2): yy = -0.075 - 0.070 * k; g = max(abs(b0 - 0.003) - 0.0050, abs(Y - yy + 0.25 * (z - 0.05) * (1 if k else -1)) - 0.0140, 0.030 - z); e = une(e, g, 0.003)   # y dos sobre el empeine
        g = math.sqrt((b0 - 0.001) ** 2 + (Y + 0.190 - 0.6 * (z - 0.04)) ** 2) - 0.0045; e = une(e, max(g, 0.028 - z), 0.003); e += 0.0028 * math.sin(Y * 90 + 3 * ruido(X * 14, Y * 14, z * 14)) * abs(ruido(X * 9, Y * 9, z * 9)) * suave(0.03, 0.06, z)
        d = min(d, e)
    return max(d, -z) + 0.0016 * fbm(x * 38, y * 38, z * 38, 3)
def pieles_botas(dado, K=1.0):
    L = []; C = f._campos(botas)
    for lejos, cu, an in ((False, 320, 0.70), (True, 170, 1.0)):
        for l in 'id':
            t = P['tobillo_' + l]; n_ = int(cu * K); a = dado.random(n_) * 6.283; z = np.where(dado.random(n_) < 0.62, 0.300 + 0.115 * dado.random(n_), 0.165 + 0.070 * dado.random(n_)); q = np.stack([t[0] + 0.13 * np.sin(a), t[1] + 0.13 * np.cos(a), z], 1)
            for _ in range(6): q = q - C[2](q, 0.004) * C[3](q)[:, None]
            n = C[2](q, 0.006); D = _v(0, 0, -1) + n * 0.25 + (dado.random(q.shape) - 0.5) * 0.5; m = mechones(q, n, D, 0.075 + 0.055 * dado.random(n_), (0.030 + 0.012 * dado.random(n_)) * an, 0.36 + 0.30 * dado.random(n_), dado, cae=0.8, filas=4, afina=0.34, campo=C, aire=0.005, hunde=0.008, onda=0.30); m['esc'] = np.repeat(np.clip(0.75 - (q[:, 2] - 0.12) * 1.6 + 0.3 * (dado.random(n_) - 0.5), 0, 1), 8); L.append(solo(m, lejos))
    return L
def calada(p):
    """La corona calada: más abajo, y un poco más por la frente."""
    p.V[:, 2] += -0.0125 + 0.075 * (p.V[:, 1] - 0.012); return p
def armar(prev=True):
    """Todas las piezas menos la tela, en la postura del retrato."""
    dado = np.random.default_rng(7); L = []; K = 0.75 if prev else 1.0; cab = lambda p: p.mover(None, P['cabeza'], KC)
    V, N, T = malla_sdf(cara, ((-0.115, -0.140, -0.135), (0.115, 0.125, 0.145)), 0.00105, 34000); L.append(cab(Pieza('cara', V, N, T, 1, uv=V[:, [0, 2]], hueso='cabeza'))); V, N, T = malla_sdf(globo, ((-0.055, -0.09, -0.02), (0.055, -0.05, 0.02)), 0.0012, 1200); L.append(cab(Pieza('ojos', V, N, T, 7, uv=V[:, [0, 2]], hueso='cabeza'))); L.append(cab(calada(corona(dado).pieza('corona', 3, hueso='cabeza'))))
    PL, M = pelos_cabeza(dado); L += [cab(p) for p in PL]
    for n in M: V, N, T = malla_sdf({'barba': barba, 'bigote': bigote, 'pelo': pelo}[n], {'barba': ((-0.11, -0.14, -0.25), (0.11, 0.03, 0.02)), 'bigote': ((-0.09, -0.13, -0.20), (0.09, -0.05, -0.03)), 'pelo': ((-0.11, -0.09, -0.26), (0.11, 0.16, 0.15))}[n], 0.0022, 5000); L.append(cab(Pieza('masa_' + n, V, N, T, 2, uv=V[:, [0, 2]], calor=np.full(len(V), 1.0 if n == 'bigote' else 0.0), hueso='cabeza')))
    for l, q in trenzas(dado).items(): L += [cab(p) for p in q]
    for l in 'di':
        V, N, T = mano(l, int(10500 * K)); p = Pieza('mano_' + l, V, N, T, 1, uv=V[:, [0, 2]], hueso='mano_' + l)
        if l == 'i': p = p.espejo('mano_i')
        L.append(p.mover(MR[l], P['mano_' + l], 1.0) if False else p); p.V = p.V * KH; p.mover(MR[l], P['mano_' + l])
    V, N, T = malla_sdf(casaca, ((-0.42, -0.28, 0.80), (0.42, 0.30, 1.66)), 0.0055, int(12000 * K)); L.append(Pieza('casaca', V, N, T, 4, uv=V[:, [0, 2]], hueso='pecho')); V, N, T = malla_sdf(mangas, ((-0.56, -0.42, 0.86), (0.56, 0.20, 1.62)), 0.0050, int(20000 * K)); L.append(Pieza('mangas', V, N, T, 4, uv=V[:, [0, 2]], hueso='brazo'))
    V, N, T = malla_sdf(cinto, ((-0.34, -0.30, 0.86), (0.34, 0.32, 1.11)), 0.0042, int(14000 * K)); L.append(Pieza('cinto', V, N, T, 4, uv=V[:, [0, 2]], hueso='pelvis')); V, N, T = malla_sdf(campo_hebilla(), ((-0.095, -0.035, -0.095), (0.095, 0.025, 0.095)), 0.0022, int(5000 * K)); L.append(Pieza('hebilla', V, N, T, 6, uv=V[:, [0, 2]], hueso='pelvis').mover(None, (0, _sale(cinto, 0, 1.0) - 0.006, 1.000)))
    B = Bolsa(); racimo(B, dado, (0, _sale(cinto, 0, 1.0) - 0.010, 1.000), (0, -1, 0.05), 0.040, 0.022, 3, abre=0.7, calor=0.7, canto=0.003, var=0.0); L.append(B.pieza('gema', 3, hueso='pelvis'))
    V, N, T = malla_sdf(piernas, ((-0.36, -0.16, 0.20), (0.36, 0.24, 1.02)), 0.0080, int(6000 * K)); L.append(Pieza('piernas', V, N, T, 4, uv=V[:, [0, 2]], hueso='piernas')); V, N, T = malla_sdf(botas, ((-0.40, -0.32, -0.004), (0.40, 0.22, 0.45)), 0.0048, int(12000 * K)); L.append(Pieza('botas', V, N, T, 4, uv=V[:, [0, 2]], hueso='botas')); L.append(juntar(pieles_botas(dado), 'pelos_botas', 0, hueso='botas'))
    (V, N, T), q = pieles_manto(dado); t_ = q[0]['T'].reshape(-1, 6, 3); q[0]['T'] = t_[np.arange(len(t_)) % 7 != 0].reshape(-1, 3); L.append(Pieza('manto', V, N, T, 0, uv=V[:, [0, 2]], hueso='manto')); L.append(juntar(q, 'pelos_manto', 0, hueso='manto'))
    for n, B in hielos(dado).items(): L.append(B.pieza('hielo_' + n, 3, hueso=n))
    V, N, T = malla_sdf(palo, ((-1.44, -0.066, -0.066), (0.17, 0.066, 0.066)), 0.0032, int(17000 * K)); A, B_ = al_mundo_hacha(V, N); L.append(Pieza('palo', A, B_, T, 4, uv=V[:, [1, 0]], hueso='hacha')); B = luna(dado); p = B.pieza('luna', 3, hueso='hacha'); p.mat = B.mat.astype(p.mat.dtype); p.uv = np.where((B.mat == 8)[:, None], p.V[:, :2], np.stack([B.lat, 0.03 + 0 * B.lat], 1)); p.V, p.N = al_mundo_hacha(p.V, p.N); L.append(p)
    return L
def _exporta(L, H, ruta, **k):
    import exportar as ex; lv = ex.liviana; ex.liviana = lambda p, q: p.T2 if hasattr(p, 'T2') else lv(p, q); ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/' + ruta + '.fj'), L, H, dict(id=ruta, **k)); ex.liviana = lv
# ------------------------------------------------------------------ el esqueleto, los nodos de lo que cuelga y el archivo del juego
DEDOS = ['pulgar', 'indice', 'medio', 'anular', 'menique']
TELAS = {'falda': (13, 6), 'capa': (10, 7), 'delantal': (3, 5)}
PEDAZOS = 44
def pieles_cadera(dado, falda, K=1.0):
    """Las pieles atadas a la cadera: salen del faldón (se mueven con él) y dejan libre el delantal."""
    V, T, uv, fn = falda; L_ = []
    for lejos, cu, an in ((False, 1150, 0.68), (True, 560, 1.0)):
        n = int(cu * K); u = dado.random(n * 5); v = 0.02 + 0.30 * dado.random(n * 5) ** 0.9; ok = (np.minimum(u, 1 - u) > 0.045 + 0.04 * dado.random(n * 5)) & (np.minimum(u, 1 - u) < 0.30 + 0.05 * dado.random(n * 5)); u, v = u[ok][:n], v[ok][:n]; n = len(u); P0 = fn(u, v); e = 0.004; a, b = fn(np.clip(u + e, 0, 1), v) - fn(np.clip(u - e, 0, 1), v), fn(u, np.clip(v + e, 0, 1)) - fn(u, np.clip(v - e, 0, 1)); N = _u(np.cross(a, b)); N = np.where(((P0 - [0, 0.05, 0]) * [1, 1, 0] * N).sum(1, keepdims=True) < 0, -N, N); D = _u(b) + (dado.random(P0.shape) - 0.5) * 0.50
        L = 0.105 + 0.085 * dado.random(n) + 0.05 * (v > 0.22); q = mechones(P0 + N * 0.004, N, D, L, (0.032 + 0.016 * dado.random(n)) * an, 0.34 * (0.5 + 0.9 * dado.random(n)), dado, cae=0.55, filas=4, afina=0.34, hunde=0.004, onda=0.50); q['esc'] = np.repeat(np.clip(0.06 + 0.50 * (v / 0.32) ** 2 * dado.random(n) + 0.12 * dado.random(n), 0, 1), 8); al = q['al']; q['guv'] = np.stack([np.repeat(u, 8), np.clip(np.repeat(v, 8) + al * np.repeat(L, 8) / 0.92, 0, 1)], 1); L_.append(solo(q, lejos))
    return L_
def pieles_capa(dado, capa):
    """El ribete de piel de la capa: por los dos bordes, de arriba a abajo. Va con los nodos de la capa."""
    V, T, uv, fn = capa; L_ = []
    for lejos, n, an in ((False, 640, 0.72), (True, 300, 1.0)):
        la = np.where(dado.random(n) < 0.5, 0.0, 1.0); d = 0.034 * dado.random(n) ** 0.8; u = np.where(la > 0, 1 - d, d); v = 0.05 + 0.90 * dado.random(n); P0 = fn(u, v); e = 0.006; a, b = fn(np.clip(u + e, 0, 1), v) - fn(np.clip(u - e, 0, 1), v), fn(u, np.clip(v + e, 0, 1)) - fn(u, np.clip(v - e, 0, 1)); N = _u(np.cross(a, b)); af = np.where(dado.random(n) < 0.62, 1.0, -1.0)[:, None]; N = np.where(((P0 - [0, 0.05, 0]) * [1, 1, 0] * N).sum(1, keepdims=True) < 0, -N, N) * af
        D = _u(b) * 0.9 + _u(a) * np.where(la > 0, 1.0, -1.0)[:, None] * (0.35 + 0.8 * dado.random(n))[:, None] + (dado.random(P0.shape) - 0.5) * 0.35; L = 0.062 + 0.045 * dado.random(n); q = mechones(P0 + N * 0.003, N, D, L, (0.026 + 0.012 * dado.random(n)) * an, 0.45 * (0.5 + 0.9 * dado.random(n)), dado, cae=0.55, filas=4, afina=0.34, hunde=0.004, onda=0.40, junta=13.0, vuelo=0.5); q['esc'] = np.repeat(np.clip(0.10 + 0.75 * v ** 2 * dado.random(n) + 0.15 * dado.random(n), 0, 1), 8); q['guv'] = np.stack([np.repeat(u, 8), np.clip(np.repeat(v, 8) + q['al'] * np.repeat(L, 8) / 1.45, 0, 1)], 1); L_.append(solo(q, lejos))
    return L_
def roto(dado, es, menudo=False):
    """Un pedazo de hielo partido: un bloque (medio largo, ancho y alto en `es`) cortado por planos al azar. Cada cara lleva su punto del medio, para saber cuánto falta para el canto. Devuelve puntos, normales, triángulos y esa distancia."""
    from scipy.spatial import HalfspaceIntersection, ConvexHull; k = dado.integers(7, 11); D = _u(dado.normal(size=(k, 3))); D = np.concatenate([D, np.eye(3), -np.eye(3)]); d = np.concatenate([dado.uniform(0.55, 1.0, k), np.full(6, 1.25)])
    if menudo: D, d = np.concatenate([D[:3], np.array([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) / 3 ** 0.5]), np.r_[d[:3], dado.uniform(0.5, 0.8, 4)]   # (con pocas caras)
    X = HalfspaceIntersection(np.concatenate([D / es, -d[:, None]], 1), np.zeros(3)).intersections; X = X[~np.isnan(X).any(1)]; hu = ConvexHull(X); R = np.linalg.qr(dado.normal(size=(3, 3)))[0]; R = R * np.sign(np.linalg.det(R)); V, N, T, va, gr = [], [], [], [], {}
    for s, eq in zip(hu.simplices, hu.equations): gr.setdefault(tuple(np.round(eq, 3)), set()).update(s)
    for eq, s in gr.items():
        s = np.array(list(s)); n = np.array(eq[:3]); m = X[s].mean(0); a = _u(X[s[0]] - m); b = np.cross(n, a); s = s[np.argsort(np.arctan2((X[s] - m) @ b, (X[s] - m) @ a))]; o = len(V); q = X[s]; V.append(m); N.append(n); va.append(min(np.linalg.norm(np.cross(q[i] - m, _u(q[(i + 1) % len(q)] - q[i]))) for i in range(len(q))))
        for v in q: V.append(v); N.append(_u(n + _u(v) * 0.28)); va.append(0.0)
        T += [(o, o + 1 + i, o + 1 + (i + 1) % len(q)) for i in range(len(q))]
    V, N, T = np.array(V) @ R.T, np.array(N) @ R.T, np.array(T, np.int32); mal = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1) < 0; T[mal] = T[mal][:, ::-1]; return V, N, T, np.array(va)
def pedazos(dado, L):
    """Los trozos en que se parte al morir: hielo roto con algo de lo que era en ese lugar. Cada uno con su hueso, escondido hasta entonces."""
    C = []; sitios = [(0, -0.02, 1.76, .13), (0.03, -0.10, 1.62, .11), (-0.02, 0.05, 1.50, .16), (0.17, 0.02, 1.48, .15), (-0.17, 0.02, 1.48, .16), (0.34, 0.03, 1.44, .15), (-0.34, 0.03, 1.46, .17), (0.44, 0.0, 1.30, .12), (-0.45, 0.0, 1.30, .13), (0.09, -0.10, 1.34, .14), (-0.10, -0.10, 1.32, .15), (0.10, 0.12, 1.32, .15), (-0.09, 0.13, 1.30, .14), (0.15, -0.08, 1.14, .14), (-0.14, -0.08, 1.12, .15), (0.0, -0.12, 1.18, .12), (0.14, 0.13, 1.12, .14), (-0.13, 0.14, 1.10, .15), (0.13, -0.07, 0.94, .14), (-0.14, -0.06, 0.92, .15), (0.0, 0.10, 0.92, .16), (0.20, 0.08, 0.80, .13), (-0.21, 0.07, 0.78, .14), (0.16, -0.02, 0.64, .13), (-0.17, -0.02, 0.62, .14), (0.18, 0.02, 0.42, .12), (-0.19, 0.02, 0.40, .13), (0.19, 0.0, 0.18, .11), (-0.20, 0.0, 0.16, .12), (0.42, -0.08, 1.10, .10), (-0.38, -0.14, 1.10, .11), (0.22, 0.22, 0.95, .10), (-0.20, 0.23, 0.98, .10), (0.05, 0.24, 1.30, .11), (0.0, 0.26, 0.70, .11), (0.24, 0.20, 0.50, .10), (-0.24, 0.20, 0.48, .10), (0.03, 0.27, 0.36, .10), (-0.30, 0.10, 1.62, .12), (0.10, -0.18, 0.72, .09), (-0.05, -0.20, 1.02, .09), (0.05, 0.02, 1.90, .10), (-0.07, 0.0, 1.88, .09), (0.0, 0.22, 1.62, .11)]
    d2 = np.random.default_rng(58); PZ = []
    for x, y, z, r_ in sitios[:PEDAZOS]:
        cristal(r_ * 1.9, r_ * 0.78, dado, lados=5, chato=0.82, punta=0.40, tuerce=0.35, canto=0.0060, lascas=1); dado.normal(size=3); ca = 0.12 + 0.30 * dado.random(); dado.random(); c = np.array([x, y, z])   # (los dados de los bloques de antes, para que lo demás quede donde estaba)
        V, N, T, va = roto(d2, r_ * 0.92 * np.array([1.0, d2.uniform(0.62, 0.92), d2.uniform(0.46, 0.74)])); PZ.append((V + c, N, T + sum(len(q[0]) for q in PZ), np.full(len(V), ca), va, np.tile(c, (len(V), 1)))); C.append(c)
    V, N, T, ca, va, rz = (np.concatenate(q) for q in zip(*PZ)); p = Pieza('pedazos', V, N, T.astype(np.int32), 11, uv=V[:, [0, 2]], calor=ca, var=np.clip(va / 0.06, 0, 1)); p.curva0 = np.ones(len(V)); p.raiz = rz; return p, np.array(C)
def montar(ruta='hjaldur', prev=True):
    import exportar as ex, hjaldur_tela as ht; dado = np.random.default_rng(11); L = armar(prev); Q = {p.nombre: p for p in L}; PR = ht.prendas(0.85 if not prev else 0.7); H = []; V3 = lambda a: [round(float(x), 5) for x in a]
    def hu(n, p, a): H.append(dict(n=n, p=p, a=V3(a))); return len(H) - 1
    cz = lambda x, y, z: P['cabeza'] + np.array([x, y, z]) * KC
    hu('raiz', -1, (0, 0, 0)); hu('pelvis', 0, P['pelvis']); hu('lomo', 1, P['lomo']); hu('pecho', 2, P['pecho']); hu('cuello', 3, P['cuello']); hu('cabeza', 4, cz(0, 0.040, -0.062)); hu('mandibula', 5, cz(0, 0.004, -0.030)); hu('corona', 5, cz(0, 0.010, 0.085)); ded = {}
    for l in 'id': b = hu('brazo_' + l, 3, P['hombro_' + l]); e = hu('ante_' + l, b, P['codo_' + l]); hu('mano_' + l, e, P['mano_' + l])
    for l in 'id': a = hu('muslo_' + l, 1, P['cadera_' + l]); b = hu('pierna_' + l, a, P['rodilla_' + l]); c = hu('pie_' + l, b, P['tobillo_' + l]); g = -0.20 * (1 if l == 'i' else -1); hu('punta_' + l, c, P['tobillo_' + l] + [math.sin(-g) * 0.125 * (1 if l == 'i' else 1), -0.125, -0.085])
    ix = {h['n']: i for i, h in enumerate(H)}; JM = {l: (JP * ([1, 1, 1] if l == 'd' else [-1, 1, 1]) * KH) @ MR[l].T + P['mano_' + l] for l in 'id'}
    for l in 'id': ded[l] = [[hu(f'{DEDOS[i]}{k}_{l}', ix['mano_' + l] if k == 0 else len(H) - 1, JM[l][i, k]) for k in range(3)] for i in range(5)]
    hu('hacha', -1, GD); hu('soplo', -1, (0, 0, 0)); hu('golpe', -1, (0, 0, 0)); ix = {h['n']: i for i, h in enumerate(H)}
    # --- pesos
    def fijo(p, i): p.huesos = np.tile([[i, 0, 0, 0]], (len(p.V), 1)); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    def dos(p, a, b, w): p.huesos = np.tile([[a, b, 0, 0]], (len(p.V), 1)); p.pesos = np.stack([w, 1 - w, w * 0, w * 0], 1)
    tor = [(1, H[1]['a'], H[2]['a'], 0.20), (2, H[2]['a'], H[3]['a'], 0.20), (3, H[3]['a'], P['cuello'], 0.20)]; bra = {l: [(ix['brazo_' + l], P['hombro_' + l] + (P['codo_' + l] - P['hombro_' + l]) * 0.12, P['codo_' + l], 0.10), (ix['ante_' + l], P['codo_' + l], P['mano_' + l], 0.075)] for l in 'id'}
    fijo(Q['corona'], ix['corona'])
    for n in ('ojos', 'masa_bigote', 'pelos_bigote'): fijo(Q[n], ix['cabeza'])
    lo = lambda V: (V - P['cabeza']) / KC; c = Q['cara']; q = lo(c.V); an = 0.0015 + 0.020 * _suav(0.018, 0.034, np.abs(q[:, 0])); m = _suav(0, 1, (-0.0705 - 5.0 * np.minimum(q[:, 0] ** 2, 0.0009) - q[:, 2]) / an * 0.5 + 0.5) * _suav(0.030, -0.030, q[:, 1]); dos(c, ix['mandibula'], ix['cabeza'], m)
    recortar(c, ~((q[:, 2] > 0.082) | ((q[:, 1] > 0.055) & (q[:, 2] < 0.05)) | (q[:, 2] < -0.100)))
    c = Q['pelos_pelo']; q = lo(c.V); w = 1 - _suav(-0.045, -0.170, q[:, 2]) * 0.85; dos(c, ix['cabeza'], ix['pecho'], w); c = Q['masa_pelo']; q = lo(c.V); w = 1 - _suav(-0.045, -0.170, q[:, 2]) * 0.85; dos(c, ix['cabeza'], ix['pecho'], w)
    for l in 'id':
        J = JM[l]; tr = [(ix['ante_' + l], P['codo_' + l], P['mano_' + l], 0.045)] + [(ix['mano_' + l], P['mano_' + l], J[i, 0], 0.030) for i in range(1, 5)] + [(ded[l][i][k], J[i, k], J[i, k + 1], 0.016) for i in range(5) for k in range(3)]; p = Q['mano_' + l]; p.huesos, p.pesos = ex.pesos_tramos(p.V, tr, 0.012)
    p = Q['casaca']; p.huesos, p.pesos = ex.pesos_tramos(p.V, tor, 0.09); p = Q['mangas']; p.huesos, p.pesos = ex.pesos_tramos(p.V, [(3, (-0.15, 0.04, 1.47), (0.15, 0.04, 1.47), 0.10)] + bra['i'] + bra['d'], 0.045)
    for n in ('cinto', 'hebilla', 'gema'): fijo(Q[n], 1)
    pie = [t for l in 'id' for t in ((ix['muslo_' + l], P['cadera_' + l], P['rodilla_' + l], 0.11), (ix['pierna_' + l], P['rodilla_' + l], P['tobillo_' + l] + [0, 0, 0.06], 0.09))]; p = Q['piernas']; p.huesos, p.pesos = ex.pesos_tramos(p.V, [(1, (-0.10, 0.05, 0.99), (0.10, 0.05, 0.99), 0.12)] + pie, 0.05)
    bot = [t for l in 'id' for t in ((ix['pierna_' + l], P['rodilla_' + l], P['tobillo_' + l] + [0, 0, 0.09], 0.09), (ix['pie_' + l], P['tobillo_' + l] + [0, 0.03, -0.02], np.array(H[ix['punta_' + l]]['a']) + [0, 0.03, 0.02], 0.07), (ix['punta_' + l], np.array(H[ix['punta_' + l]]['a']) + [0, -0.04, 0.0], np.array(H[ix['punta_' + l]]['a']) + [0, -0.10, 0.0], 0.055))]
    for n in ('botas', 'pelos_botas'): p = Q[n]; p.huesos, p.pesos = ex.pesos_tramos(p.V if n == 'botas' else p.raiz, bot, 0.035)
    for n in ('palo', 'luna'): fijo(Q[n], ix['hacha'])
    fijo(Q['hielo_ante'], ix['ante_d']); man = [(3, (-0.13, 0.05, 1.40), (0.13, 0.05, 1.40), 0.17), (3, (0, 0.12, 1.55), (0, 0.10, 1.35), 0.17)] + [(ix['brazo_' + l], P['hombro_' + l] + (P['codo_' + l] - P['hombro_' + l]) * 0.10 + [0.05 * (1 if l == 'i' else -1), 0, 0.0], P['codo_' + l], 0.13) for l in 'id']
    pm = lambda V: ex.pesos_tramos(V, man, 0.115)
    for n in ('hielo_hombro', 'hielo_izq', 'hielo_espalda'): Q[n].huesos, Q[n].pesos = pm(Q[n].raiz)
    Q['hielo_pecho'].huesos, Q['hielo_pecho'].pesos = ex.pesos_tramos(Q['hielo_pecho'].raiz, tor, 0.09); telas = []
    def tela(n, N, nu, nv, ce, bi, bw, fi=1):
        base = len(H)
        for k in range(len(N)): H.append(dict(n=n, p=-2, a=[round(float(x), 4) for x in N[k]]))
        telas.append(dict(n=n, base=base, nu=nu, nv=nv, ce=int(ce), fi=fi, b=[[int(x) for x in r_] for r_ in bi], w=[[round(float(x), 3) for x in r_] for r_ in bw])); return base
    uno = lambda i, n: (np.tile([[i, 0, 0, 0]], (n, 1)), np.tile([[1.0, 0, 0, 0]], (n, 1)))
    for n, (V, T, uv, fn) in PR.items():
        p = Pieza(n, V, f.normales_malla(V, T), T, ht.MAT[n], uv=uv.copy(), hueso=n); L.append(p); Q[n] = p; nu, nv = TELAS[n]; N, p.huesos, p.pesos = ex.rejilla(V, uv, nu, nv, False, len(H)); fila = np.tile(np.arange(nv), nu) / (nv - 1); z = fila * 0
        if n == 'falda': i = N[:, 0] > 0; lat = 0.5 * _suav(0.02, 0.10, np.abs(N[:, 0])); bi = np.stack([z + 1, np.where(i, ix['muslo_i'], ix['muslo_d']), np.where(i, ix['pierna_i'], ix['pierna_d']), z], 1).astype(int); k2 = 0.55 * lat * 2 * _suav(0.0, 0.5, fila) * (1 - 0.7 * _suav(0.45, 0.8, fila)); k3 = 0.55 * lat * 2 * _suav(0.45, 0.8, fila); bw = np.stack([1 - k2 - k3, k2, k3, z], 1)
        elif n == 'capa': a = np.clip(1 - fila * 1.9, 0, 1) ** 1.2; bi, bw = np.tile([[3, 1, 0, 0]], (len(N), 1)), np.stack([a, (1 - a) * (1 - 0.35 * fila), (1 - a) * 0.35 * fila, z], 1)
        else: bi, bw = np.tile([[1, ix['muslo_i'], ix['muslo_d'], 0]], (len(N), 1)), np.stack([1 - 0.5 * fila, 0.25 * fila, 0.25 * fila, z], 1)
        tela(n, N, nu, nv, False, bi, bw, fi=2 if n == 'capa' else 1)
        if n == 'falda': base_f = telas[-1]['base']
        if n == 'capa': base_c = telas[-1]['base']
    # las pieles de la cadera van con el faldón
    q = pieles_cadera(dado, PR['falda'], 0.7 if prev else 1.0); p = juntar(q, 'pelos_cadera', 0, hueso='falda'); p.huesos, p.pesos = ex.pesos_rejilla(np.concatenate([a['guv'] for a in q])[p.usa], *TELAS['falda'], False, base_f); L.append(p)
    q = pieles_capa(dado, PR['capa']); p = juntar(q, 'pelos_capa', 0, hueso='capa'); p.huesos, p.pesos = ex.pesos_rejilla(np.concatenate([a['guv'] for a in q])[p.usa], *TELAS['capa'], False, base_c); L.append(p)
    # el ruedo del manto: un anillo de nodos con peso; lo de arriba va con el pecho y los brazos
    nu, nv = 14, 3; zs = (1.440, 1.310, 1.170); C = f._campos(manto); N = []
    for i in range(nu):
        a = i / nu * 2 * math.pi
        for z_ in zs:
            r_ = 0.75; o = np.array([0, 0.04, z_]); d = np.array([math.sin(a), -math.cos(a), 0])
            for _ in range(60):
                e = manto(*(o + d * r_ + [0, 0, max(0.0, 1.32 - z_)]))
                if e < 0.004: break
                r_ -= max(0.004, e * 0.6)
            N.append(o + d * max(r_, 0.20))
    N = np.array(N); base_m = tela('manto', N, nu, nv, True, *pm(N))
    def pesos_manto(V, Z):
        """Lo de arriba con los huesos; lo que cuelga, con los nodos."""
        h0, w0 = pm(V); a = np.arctan2(Z[:, 0], -(Z[:, 1] - 0.04)) / (2 * math.pi) % 1.0; v = np.clip((zs[0] - V[:, 2]) / (zs[0] - zs[2]), 0, 1); h1, w1 = ex.pesos_rejilla(np.stack([a, v], 1), nu, nv, True, base_m); t = _suav(0.02, 0.45, v)[:, None]; H_ = np.concatenate([h0, h1], 1); W_ = np.concatenate([w0 * (1 - t), w1 * t], 1); o = np.argsort(-W_, 1)[:, :4]; w = np.take_along_axis(W_, o, 1); return np.take_along_axis(H_, o, 1), w / w.sum(1, keepdims=True)
    for n in ('manto', 'pelos_manto'): p = Q[n]; p.huesos, p.pesos = pesos_manto(p.V, p.V if n == 'manto' else p.raiz)
    # las trenzas: cadenas con peso (la barba larga va con la del medio)
    ca = {'c': [(0, -0.100, -0.120), (0, -0.106, -0.180), (0.001, -0.111, -0.240), (0.002, -0.115, -0.290), (0.003, -0.114, -0.335), (0.004, -0.112, -0.385), (0.004, -0.110, -0.440)], 'i': [(0.060, -0.086, -0.115), (0.065, -0.093, -0.160), (0.067, -0.098, -0.205), (0.070, -0.099, -0.250), (0.073, -0.099, -0.320)], 'd': [(-0.060, -0.086, -0.110), (-0.066, -0.094, -0.155), (-0.069, -0.100, -0.205), (-0.073, -0.101, -0.260), (-0.078, -0.101, -0.340)]}; bt = {}
    for l, q in ca.items():
        N = np.array([cz(*a) for a in q]); k = np.arange(len(N)) / (len(N) - 1); bt[l] = tela('trenza_' + l, N, 1, len(N), True, np.tile([[ix['mandibula'], 3, 0, 0]], (len(N), 1)), np.stack([1 - 0.55 * k, 0.55 * k, k * 0, k * 0], 1), fi=1); zz = N[:, 2]
        def en(V): t = np.interp(-V[:, 2], -zz, np.arange(len(zz))); i = np.minimum(t.astype(int), len(zz) - 2); w = t - i; return np.stack([bt[l] + i, bt[l] + i + 1, i * 0, i * 0], 1), np.stack([1 - w, w, w * 0, w * 0], 1)
        for n in ('trenza_', 'anillos_', 'gota_'): Q[n + l].huesos, Q[n + l].pesos = en(Q[n + l].V)
        if l == 'c':
            for n in ('masa_barba', 'pelos_barba'): p = Q[n]; h, w = en(p.V); t = _suav(zz[0] + 0.03, zz[1], p.V[:, 2])[:, None]; m = 1 - (1 - t) * (1 - _suav(-0.045, -0.075, lo(p.V)[:, 2]))[:, None] * 0; p.huesos = np.concatenate([np.full((len(p.V), 1), ix['mandibula']), h[:, :2], np.zeros((len(p.V), 1), int)], 1); p.pesos = np.concatenate([1 - t, w[:, :2] * t, np.zeros((len(p.V), 1))], 1)
    f.hornear_oclusion(L, h=0.015, largo=0.55, rayos=150, extra=0.16)
    p, C = pedazos(dado, L); b0 = len(H)
    for k, c in enumerate(C): H.append(dict(n='pedazo' if k else 'pedazo0', p=-2, a=V3(c)))
    p.huesos = np.stack([b0 + np.argmin(np.linalg.norm(p.raiz[:, None] - C[None], axis=2), 1)] + [np.zeros(len(p.V), int)] * 3, 1); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1)); L.append(p); Q['pedazos'] = p
    for p in L:
        if p.nombre != 'pedazos': f.curvatura(p)
        if hasattr(p, 'curva0'): p.curva = p.curva0
    for n in ('pelos_bigote', 'masa_bigote'): Q[n].ao = 0.62 + 0.38 * Q[n].ao   # (debajo de la nariz quedaba una franja negra)
    Q['mano_i'].ao = 0.74 + 0.26 * Q['mano_i'].ao; Q['mano_i'].curva = np.maximum(Q['mano_i'].curva, 0.45)
    from scipy.spatial import cKDTree; k_ = cKDTree(np.concatenate([Q['hielo_pecho'].V, Q['hielo_hombro'].V])); Q['casaca'].calor = np.exp(-(k_.query(Q['casaca'].V)[0] / 0.050) ** 2); k_ = cKDTree(Q['hielo_ante'].V); Q['mangas'].calor = np.exp(-(k_.query(Q['mangas'].V)[0] / 0.045) ** 2); Q['botas'].ao = Q['botas'].ao * _suav(0.004, 0.050, Q['botas'].V[:, 2])
    # la tela en metros: x a lo ancho, y desde el ruedo hacia arriba; var cuánto se deshace el borde y calor de quién es
    for n, (w, h, de, cual) in {'falda': (2.30, 0.84, 0.86, 0.25), 'capa': (1.95, 1.44, 0.90, 0.75)}.items(): U = Q[n].uv.copy(); lad = np.minimum(U[:, 0], 1 - U[:, 0]) * w; Q[n].var = np.maximum(np.clip((U[:, 1] - de) / (1 - de), 0, 1) ** 1.2, 0.55 * np.clip(1 - lad / 0.05, 0, 1) * np.clip((U[:, 1] - 0.3) * 2, 0, 1)); Q[n].uv = np.stack([U[:, 0] * w, (1 - U[:, 1]) * h], 1); Q[n].calor = np.full(len(U), cual)
    U = Q['delantal'].uv.copy(); Q['delantal'].uv = np.stack([(U[:, 0] - 0.5) * 0.24, (1 - U[:, 1]) * 0.53], 1); Q['delantal'].var = np.clip((U[:, 1] - 0.75) * 2.2, 0, 1); Q['delantal'].calor = np.zeros(len(U))
    for n, k in dict(piernas=0.14, palo=0.20, cinto=0.20, masa_barba=0.18, masa_bigote=0.18, masa_pelo=0.18, casaca=0.24).items(): Q[n].poca = k   # lo que en la pelea va tapado
    for p in L: print(f'{p.nombre:14s} {len(p.V):6d} {len(p.T):6d} {int(p.huesos.max()):4d}')
    _exporta(L, H, ruta, telas=telas, dedos=ded, hacha=dict(H=V3(H0), d=V3(HD), b=V3(HB), c=V3(HC), gd=V3(GD), gi=V3(GI), ag=V3(AGARRE), md=[V3(r_) for r_ in MR['d']], mi=[V3(r_) for r_ in MR['i']]), pedazos=[b0, len(C)], de=[int(b) for b in ex.pesos_tramos(C, tor + bra['i'] + bra['d'] + pie + [(ix['cabeza'], cz(0, 0, -0.05), cz(0, 0, 0.12), 0.10), (ix['pie_i'], P['tobillo_i'], P['tobillo_i'] + [0, -0.1, -0.05], 0.05), (ix['pie_d'], P['tobillo_d'], P['tobillo_d'] + [0, -0.1, -0.05], 0.05)], 0.02)[0][:, 0]], boca=V3(cz(0, -0.104, -0.0705)), ojos=[V3(cz(s_ * 0.0345, -0.083, 0.0)) for s_ in (1, -1)])
def recortar(p, vale):
    """Saca los triángulos con algún punto que no vale (lo que siempre queda tapado)."""
    T = p.T[vale[p.T].all(1)]; u = np.unique(T); i = np.full(len(p.V), -1); i[u] = np.arange(len(u)); p.T = i[T].astype(np.int32)
    for k in ('V', 'N', 'mat', 'uv', 'calor', 'var', 'ao', 'curva', 'huesos', 'pesos'):
        if getattr(p, k) is not None: setattr(p, k, getattr(p, k)[u])
    return p

if __name__ == '__main__': montar()
