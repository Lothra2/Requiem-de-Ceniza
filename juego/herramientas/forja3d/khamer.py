"""Khamer-Ul, el Rey sin Sombra (acto 2), como su retrato: máscara de oro bruñido con la llama verde en los ojos, abanico de láminas de oro y lapislázuli, collar ancho con el
escarabajo alado, piel de momia entre vendas de lino, cintas que flotan solas y el cetro que es una lámpara. Lo de abajo (faldellín, delantal, ajorcas, tiras que arrastran) es de la misma mano."""
import sys, os, math, numpy as np
from numba import njit, prange
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot
SAL = '/tmp/w/forja/khamer'
ORO = (0.80, 0.53, 0.20)

# ------------------------------------------------------------------ la máscara (origen en el centro de la cabeza, mira a -Y)
RS = 0.088   # el radio con que se desenrolla la cara: s = ángulo desde el frente x RS
@njit(cache=True, fastmath=True)
def desen(x, y): return math.atan2(abs(x), -(y - 0.005)) * RS
@njit(cache=True, fastmath=True)
def almendra(s, z):
    """El ojo: menos de 0 adentro. Grande, alzado hacia afuera, con las dos puntas filosas."""
    ex, ez = giro(s - 0.0495, z - 0.0262, -0.10); return max(math.sqrt(ex * ex + (ez + 0.0118) ** 2) - 0.0425, math.sqrt(ex * ex + (ez - 0.0250) ** 2) - 0.0475)
@njit(cache=True, fastmath=True)
def quijada(s, z):
    """El paño hundido de la quijada (menos de 0 adentro), con su esquina redonda."""
    a = 0.0370 + 0.10 * (z + 0.10) - s; b = (z + 0.0290 - 0.42 * (s - 0.040)) * 0.92; r = 0.016; a += r; b += r
    return math.sqrt(max(a, 0.0) ** 2 + max(b, 0.0) ** 2) + min(max(a, b), 0.0) - r
@njit(cache=True, fastmath=True)
def ranuras(s, z, y):
    """Las ranuras de lapislázuli de la quijada: 1 adentro."""
    q = quijada(s, z); k = (s - 0.0535) / 0.0112; i = math.floor(k); f_ = k - i
    if i < 0 or i > 4: return 0.0
    ba = z + 0.1010 - 0.62 * (y + 0.09); return suave(0.13, 0.22, f_) * suave(0.87, 0.78, f_) * suave(-0.0085, -0.0115, q) * suave(0.0010, 0.0040, ba)
@njit(cache=True, fastmath=True)
def cresta(d, a, w):   # un cordón: 1 en el medio, 0 a `w`
    t = abs(d - a) / w; return 0.0 if t >= 1 else math.sqrt(1 - t * t)
@njit(cache=True, fastmath=True)
def mascara(x, y, z):
    X = abs(x); s = desen(x, y)
    d = huevo(x, y, z, 0, 0.012, 0.030, 0.0800, 0.0975, 0.1000); d = une(d, huevo(X, y, z, 0.044, -0.036, -0.008, 0.032, 0.040, 0.030), 0.03)
    # de los pómulos para abajo la cara es de planos: el frente de la boca y el mentón, los lados y la línea de la quijada
    F = 0.0915 + 0.060 * max(0.0, -z - 0.055) - 0.30 * max(0.0, z + 0.030); a = -y - F; b = X * 0.850 - y * 0.527 - (0.0700 + 0.225 * (z + 0.115)); c = (-z - 0.1240 + 0.56 * (y + 0.088)) * 0.872
    L = cruza(cruza(a * 0.98, b * 0.97, 0.0050), c, 0.0070); L = cruza(L, (math.sqrt((X / 0.0800) ** 2 + ((y + 0.012) / 0.150) ** 2) - 1) * 0.078, 0.010); d = une(d, max(L, z - 0.012, y - 0.02), 0.024)
    # ceja: el arco grueso sobre el ojo; el ojo va hundido con su cordón
    e = almendra(s, z); fr = 1.0 if y < 0.03 else 0.0
    if y < 0.03:
        arr = suave(-0.012, 0.004, z - 0.0262 + 0.10 * (s - 0.0495)); d -= 0.0050 * suave(0.026, 0.008, e) * arr * suave(-0.002, 0.002, e)
        d += 0.0120 * suave(0.0005, -0.0060, e); d -= 0.0036 * cresta(e, 0.0026, 0.0036)
        d += 0.0024 * cresta(e, 0.0172, 0.0021) * suave(0.030, 0.040, z + 0.12 * s) - 0.0016 * suave(0.0165, 0.0185, e) * suave(0.030, 0.042, z + 0.12 * s) * suave(0.115, 0.10, z)
        # los párpados: dos hilos de oro adentro
        ex, ez = giro(s - 0.0495, z - 0.0262, -0.10)
        if e < -0.002: up = math.sqrt(ex * ex + (ez + 0.0238) ** 2) - 0.0425; lo = math.sqrt(ex * ex + (ez - 0.0366) ** 2) - 0.0470; d -= 0.0026 * cresta(up, 0.0, 0.0017) + 0.0026 * cresta(lo, 0.0, 0.0017)
    # nariz: una cuña de planos
    D = 0.0900 + (0.046 - z) * 0.455; n1 = (-y - D) * 0.91; n2 = (X - 0.0056 - 0.060 * (0.046 - z) - 0.40 * (D + y)) * 0.925; n3 = (-z - 0.0290 - 0.34 * (-y - 0.112)) * 0.945; n = cruza(cruza(n1, n2, 0.0022), n3, 0.0028); d = une(d, max(n, z - 0.050), 0.0060)
    d = une(d, huevo(X, y, z, 0.0125, -0.0990, -0.0235, 0.0060, 0.0105, 0.0068), 0.0040); d = quita(d, huevo(X, y, z, 0.0078, -0.1070, -0.0318, 0.0040, 0.0078, 0.0040), 0.0020)
    # boca: el labio de arriba con su filo, el de abajo lleno, las comisuras hacia abajo
    if y < -0.05 and X < 0.036 and z < -0.03:
        w = X / 0.0290; zc = -0.0672 - 0.0052 * w * w - 0.0014 * math.exp(-(X / 0.0040) ** 2); d = une(d, hueso(X, y, z, 0.0050, -F - 0.0016, -0.0628, 0.0290, -F + 0.0050, -0.0722, 0.0054, 0.0014), 0.0030); d = une(d, huevo(x, y, z, 0, -F - 0.0004, -0.0744, 0.0215, 0.0078, 0.0064), 0.0040)
        d = quita(d, huevo(x, y, z, 0, -F - 0.0088, -0.0525, 0.0040, 0.0044, 0.0058), 0.0050); d += 0.0040 * math.exp(-((z - zc) / 0.0014) ** 2) * suave(0.0325, 0.0250, X); d = quita(d, huevo(x, y, z, 0, -F - 0.0070, -0.0905, 0.0190, 0.0085, 0.0060), 0.0070)
    # la palmeta de la frente: hojas que se abren desde el entrecejo
    if y < 0 and z > 0.040 and X < 0.05:
        zz = z - 0.0465; r = math.sqrt(X * X + zz * zz); an = math.atan2(X, zz)
        if zz > -0.004 and r < 0.075:
            g = an + 1.6 * max(0.0, r - 0.012) * 0.0; m = 0.0
            for i in range(5):
                a0 = i * 0.235; la = 0.0640 - 0.0060 * i; cu = a0 * (0.42 + 0.58 * suave(0.0, 0.045, r)); q = (an - cu) * r; wi = 0.0033 * suave(0.0, 0.026, r) * suave(la, la - 0.016, r) + 0.0004; t = abs(q) / wi
                if t < 1 and r < la: m = max(m, math.sqrt(1 - t * t))
            d -= 0.0034 * m
    # la quijada: el paño hundido con su filete, y las ranuras
    if y < 0.05 and z < 0.03:
        q = quijada(s, z); d += 0.0030 * suave(0.0, -0.0030, q); d -= 0.0030 * cresta(q, 0.0010, 0.0030) * suave(0.104, 0.090, s); d += 0.0070 * ranuras(s, z, y); ba = z + 0.1010 - 0.62 * (y + 0.09); d -= 0.0024 * cresta(ba, 0.0, 0.0028) * suave(-0.004, -0.010, q)
    return d * 0.86 + 0.00035 * fbm(x * 60, y * 60, z * 60, 3)

# ------------------------------------------------------------------ el abanico: láminas de lapislázuli entre varillas de oro, abierto detrás de la cabeza (centro en el origen, mira a -Y)
import khamer_tela as kt
LAM, ABRE, RA = 25, math.radians(119), 0.364
def abanico(nr=30):
    """Una grilla por lámina: las columnas siguen a la varilla (banda con dos cordones), así el relieve sale filoso con pocos puntos. Da V, T, uv (lámina x 0,02 y radio), tinte (1: lámina de lapislázuli) por delante y por detrás."""
    da = 2 * ABRE / LAM; cols = [(0.0, 0.0042), (0.50, 0.0042), (0.66, 0.0088), (0.94, 0.0088), (1.12, 0.0)]; r = 0.075 + (RA - 0.075) * np.linspace(0, 1, nr + 1) ** 0.92; ri = r.copy(); ri[-3:] = [RA - 0.0165, RA - 0.0125, RA]; ri[:-3] = np.linspace(0.075, RA - 0.0205, nr - 2); r = ri
    X, H, U, G = [], [], [], []
    for i in range(LAM + 1):
        a0 = -ABRE + i * da; lados = ((-1, 1) if 0 < i < LAM else (1,) if i == 0 else (-1,))
        for sg in lados:
            for k, (o, h) in (list(enumerate(cols))[::-1] if sg < 0 else list(enumerate(cols))):
                if sg > 0 and k == 0 and i > 0: continue
                b = (0.0034 + 0.0068 * r / RA); X.append(a0 + sg * o * b / r); H.append(np.full(len(r), h)); U.append(i + sg * o * b / r / da); G.append(np.zeros(len(r)))
        if i < LAM:
            b = (0.0034 + 0.0068 * r / RA) * 1.12 / r
            for q in (0.22, 0.5, 0.78): X.append(a0 + b + (da - 2 * b) * q); H.append(-0.0016 * np.ones(len(r)) * (1 - abs(q - 0.5) * 1.6)); U.append(i + (b + (da - 2 * b) * q) / da); G.append(np.ones(len(r)))
    A = np.array(X); H = np.array(H); U = np.array(U); G = np.array(G); na, m = A.shape; var = np.abs((U + 0.5) % 1 - 0.5) < 0.06; rr = np.tile(r, (na, 1)); fr = np.abs((U % 1) - 0.5) * 2
    rr[:, -1] += np.where(var[:, -1], 0.0075, 0.0030 * (1 - fr[:, -1] ** 2)); rr[:, -2] += 0.6 * (rr[:, -1] - RA); H[:, -1] = 0.0060; H[:, -2] = np.maximum(H[:, -2], 0.0092); H[:, -3] = np.maximum(H[:, -3], 0.0092); H[:, -4] = np.where(var[:, -4], H[:, -4], 0.0008); G[:, -3:] = 0
    H += 0.0011 * kt._rn(A * rr * 40, rr * 40, A * 0 + 1.0) + 0.0007 * kt._rn(A * rr * 110, rr * 110, A * 0 + 5.0); com = lambda h, s: np.stack([np.sin(A) * rr, -0.17 * rr ** 2 - h * s, np.cos(A) * rr], -1); F = com(H, 1.0); D = com(H * 0.55 + 0.0052, -1.0); t = kt._T(na - 1, m - 1); V = np.concatenate([F.reshape(-1, 3), D.reshape(-1, 3)]); n = na * m
    ix = np.arange(n).reshape(na, m); bor = [ix[:, -1], ix[-1, ::-1], ix[::-1, 0], ix[0, :]]; Q = []
    for b in bor: a_, c_ = b[:-1], b[1:]; Q += [np.stack([a_, c_, c_ + n], 1), np.stack([a_, c_ + n, a_ + n], 1)]
    T = np.concatenate([t, t[:, ::-1] + n] + Q).astype(np.int32); uv = np.stack([U.ravel() * 0.02, rr.ravel()], 1); return V, T, np.concatenate([uv, uv]), np.concatenate([G.ravel(), G.ravel()])

# ------------------------------------------------------------------ el collar: hileras de cuentas que bajan por el cuerpo
@njit(parallel=True, fastmath=True)
def _baja(A, L, off, pasos):
    """Camina por la piel (kt.maniqui) desde el cuello hacia afuera, en el plano de cada ángulo. L: cuánto camina."""
    O = np.empty((len(A), pasos + 1, 3)); e = 0.003
    for i in prange(len(A)):
        c, s = math.sin(A[i]), -math.cos(A[i]); r = 0.055; z = 1.588 + 0.058 * abs(c) ** 1.4 + 0.022 * max(0.0, s)   # nace pegado al cuello: más alto a los lados y atrás
        for _ in range(60):   # el borde de adentro, al ras del cuello
            d = kt.maniqui(c * r, 0.018 + s * r, z) - off; r -= d * 0.8
        ds = L[i] / pasos
        for k in range(pasos + 1):
            O[i, k, 0], O[i, k, 1], O[i, k, 2] = c * r, 0.018 + s * r, z
            for _ in range(4):
                gr = (kt.maniqui(c * (r + e), 0.018 + s * (r + e), z) - kt.maniqui(c * (r - e), 0.018 + s * (r - e), z)); gz = (kt.maniqui(c * r, 0.018 + s * r, z + e) - kt.maniqui(c * r, 0.018 + s * r, z - e)); l = math.sqrt(gr * gr + gz * gz) + 1e-9; r += gz / l * ds * 0.25; z -= gr / l * ds * 0.25
                d = kt.maniqui(c * r, 0.018 + s * r, z) - off; r -= gr / l * d; z -= gz / l * d
    return O
HIL = 7
def collar(na=420, nr=50):
    A = np.linspace(0, 2 * math.pi, na + 1)[:-1]; c = np.cos(A); la = 0.152 + 0.054 * np.clip(c, 0, 1) ** 1.5 + 0.082 * np.abs(np.sin(A)) ** 3; P = _baja(A, la, 0.0145, nr); v = np.linspace(0, 1, nr + 1); q = v * HIL; hilo = np.abs((q + 0.5) % 1 - 0.5) / HIL; r_ = 0.09 + v[None] * la[:, None]
    from scipy.ndimage import gaussian_filter; P = np.stack([gaussian_filter(P[:, :, k], (1.6, 1.0), mode=('wrap', 'nearest')) for k in range(3)], -1); V0 = P.reshape(-1, 3); T = _tc(na, nr); N = f.normales_malla(V0, T).reshape(na, nr + 1, 3); N = N if (N[:, :, 2].mean() > 0) else -N
    NC = 42 + 7 * np.arange(HIL); fila = np.minimum(np.floor(q).astype(int), HIL - 1); col = A[:, None] / (2 * math.pi) * NC[fila][None]; sep = np.abs((col + 0.5) % 1 - 0.5); hm = np.where(hilo[None] < 0.012, 0.0052, 0.0022 * np.minimum(1, np.minimum(sep * 9, hilo[None] * 60)) + 0.0008 * kt._rn(np.floor(col) * 3.7, fila[None] * 5.1 + 0 * col, col * 0)); hm[:, [0, -1]] = 0.0062; hm[:, [1, -2]] = 0.0050
    hm = hm - 0.0085 * (v[None] > 0.999); V = P + N * hm[:, :, None]; return V.reshape(-1, 3), T, np.stack([np.broadcast_to(A[:, None] / (2 * math.pi), (na, nr + 1)).ravel(), np.broadcast_to(v[None], (na, nr + 1)).ravel()], 1)
def _tc(nu, nv):   # cerrada a lo ancho
    i, j = np.meshgrid(np.arange(nu), np.arange(nv), indexing='ij'); m = nv + 1; k = (i + 1) % nu; a, b, c, d = i * m + j, k * m + j, k * m + j + 1, i * m + j + 1; return np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([a, c, d], -1).reshape(-1, 3)]).astype(np.int32)

# ------------------------------------------------------------------ el escarabajo alado (origen en el medio de la gema; z arriba, sale hacia -Y)
def _bez(p, n): t = np.linspace(0, 1, n)[:, None]; p = np.asarray(p, float); return (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t * t * p[2]
_PI, _PO = _bez([(0.088, 0.112), (0.054, 0.082), (0.041, 0.012)], 12), _bez([(0.093, 0.120), (0.124, 0.042), (0.052, -0.034)], 12); _PM = (_PI + _PO) / 2 + np.stack([np.linspace(0.004, -0.001, 12), np.linspace(-0.016, -0.012, 12)], 1)
_CU = np.array([(0.022, 0.074), (0.037, 0.088), (0.044, 0.106), (0.038, 0.124), (0.022, 0.137), (0.003, 0.146)])
@njit(cache=True, fastmath=True)
def _tubo(P, x, y, z, y0, ra, rb):
    d = 9.0; n = P.shape[0] - 1
    for i in range(n): d = min(d, hueso(x, y, z, P[i, 0], y0, P[i, 1], P[i + 1, 0], y0, P[i + 1, 1], ra + (rb - ra) * i / n, ra + (rb - ra) * (i + 1) / n))
    return d
@njit(cache=True, fastmath=True)
def broche(x, y, z):
    X = abs(x); S = math.sqrt((X + 0.0697) ** 2 + (z + 0.045) ** 2) - 0.1277; S = max(S, z - 0.030)          # el escudo que baja en punta
    h = 0.0050 + 0.0046 * cresta(S, -0.0036, 0.0036); g = math.sqrt((X + 0.0697) ** 2 + (z + 0.045 - 0.018) ** 2) - 0.1100
    if z < -0.040: h += 0.0040 * cresta(g, 0.0, 0.0030) + 0.0014 * math.cos((z * 0.80 + X * 1.10) * 760.0) * suave(-0.004, -0.010, S)
    d = max(S, y - 0.004, -y - h) * 0.9
    e = (math.sqrt((x / 0.0385) ** 2 + (z / 0.0565) ** 2) - 1) * 0.0440; d = min(d, max(abs(e - 0.0030) - 0.0046, y, -y - 0.0125) if False else math.sqrt(max(0.0, abs(e - 0.0030)) ** 2 + (y + 0.0085) ** 2) - 0.0052); d = une(d, max(e - 0.004, y - 0.002, -y - 0.008), 0.003)   # el engaste de la gema
    e = (math.sqrt((x / 0.0275) ** 2 + ((z - 0.0705) / 0.0140) ** 2) - 1) * 0.0190; d = une(d, math.sqrt(max(0.0, abs(e - 0.0020)) ** 2 + (y + 0.0080) ** 2) - 0.0040, 0.002); d = min(d, max(e - 0.003, y - 0.002, -y - 0.007))
    d = une(d, _tubo(_CU, X, y, z, -0.0075, 0.0058, 0.0036), 0.003)                                                                            # los brazos que se juntan arriba
    if X > 0.026 and z > -0.050:                                                                                                       # las alas: dos órdenes de plumas que se montan como tejas
        al = 9.0
        for i in range(12):
            a0, a1, m0, m1, b0, b1 = _PI[i, 0], _PI[i, 1], _PM[i, 0], _PM[i, 1], _PO[i, 0], _PO[i, 1]; y1 = -0.0080 - 0.0011 * (i % 2); w = min(hueso(X, (y - y1) * 2.3, z, a0, 0, a1, m0, 0, m1, 0.0056, 0.0078), hueso(X, (y - y1) * 2.3, z, m0, 0, m1, b0, 0, b1, 0.0078, 0.0074)) * 0.62; al = min(al, w)
            al = min(al, min(hueso(X, y - y1 + 0.0036, z, a0, 0, a1, m0, 0, m1, 0.0017, 0.0017), hueso(X, y - y1 + 0.0036, z, m0, 0, m1, b0, 0, b1, 0.0017, 0.0011)))
            al = min(al, hueso(X, (y + 0.0125) * 1.8, z, a0, 0, a1, a0 + (m0 - a0) * 0.62, 0, a1 + (m1 - a1) * 0.62, 0.0052, 0.0050) * 0.7)
        d = min(d, une(al, _tubo(_PI, X, y, z, -0.0110, 0.0040, 0.0058), 0.002))
    d = une(d, hueso(x, y, z, 0, -0.004, -0.150, 0, -0.004, -0.166, 0.0052, 0.0022), 0.003); return d
@njit(cache=True, fastmath=True)
def gema(x, y, z): return min(huevo(x, y + 0.0030, z, 0, 0, 0, 0.0368, 0.0225, 0.0545), huevo(x, y + 0.0030, z - 0.0705, 0, 0, 0, 0.0262, 0.0150, 0.0128))

# ------------------------------------------------------------------ el cetro: una lámpara (z = 0 en el borde del cuenco, la punta abajo)
LC = 1.400
_PZ = np.array([-1.400, -1.372, -1.350, -1.335, -0.262, -0.235, -0.215, -0.182, -0.160, -0.148, -0.126, -0.104, -0.082, -0.066, -0.055, -0.040, -0.025, -0.010, 0.004]); _PR = np.array([0.003, 0.0120, 0.0165, 0.0190, 0.0195, 0.0205, 0.0232, 0.0268, 0.0300, 0.0312, 0.0300, 0.0252, 0.0190, 0.0180, 0.0230, 0.0370, 0.0530, 0.0632, 0.0668])
_AN = np.array([(-1.338, 0.0225, 0.0055), (-1.318, 0.0212, 0.0038), (-0.252, 0.0205, 0.0062), (-0.236, 0.0212, 0.0036), (-0.166, 0.0305, 0.0058), (-0.143, 0.0350, 0.0078), (-0.071, 0.0195, 0.0062), (0.000, 0.0655, 0.0052)])
def _cr(P, n=6):   # curva suave que pasa por los puntos
    from scipy.interpolate import CubicSpline; P = np.asarray(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return CubicSpline(L, P)(np.linspace(0, L[-1], (len(P) - 1) * n + 1))
_VO = _cr([(0.026, -0.122), (0.058, -0.108), (0.092, -0.074), (0.106, -0.030), (0.098, 0.012), (0.076, 0.030), (0.058, 0.018), (0.064, 0.004)], 4); _VC = _cr([(0.050, -0.112), (0.078, -0.122), (0.094, -0.142), (0.086, -0.160), (0.072, -0.153)], 4)
@njit(cache=True, fastmath=True)
def cetro(x, y, z):
    r = math.sqrt(x * x + y * y); th = math.atan2(y, x); R0 = np.interp(z, _PZ, _PR); fl = 0.0017 * math.cos(th * 14) * (suave(-0.140, -0.128, z) * suave(-0.078, -0.092, z) + suave(-0.232, -0.215, z) * suave(-0.168, -0.182, z)) + 0.0016 * math.cos(th * 18) * suave(-0.056, -0.044, z) * suave(-0.010, -0.022, z)
    d = max((r - R0 - fl) * 0.80, z - 0.004, -LC - z); d = quita(d, huevo(x, y, z, 0, 0, 0.012, 0.0600, 0.0600, 0.0440), 0.003)
    for i in range(_AN.shape[0]):
        if abs(z - _AN[i, 0]) < 0.05: d = une(d, math.sqrt((r - _AN[i, 1]) ** 2 + (z - _AN[i, 0]) ** 2) - _AN[i, 2], 0.0022)
    if z > -0.20:
        X = abs(x); q = 9.0; n = _VO.shape[0] - 1
        for i in range(n): t = i / n; q = min(q, hueso(X, y * 0.78, z, _VO[i, 0], 0, _VO[i, 1], _VO[i + 1, 0], 0, _VO[i + 1, 1], 0.0086 - 0.0012 * math.sin(3.14159 * t) + 0.0022 * t * t, 0.0086 - 0.0012 * math.sin(3.14159 * (t + 1 / n)) + 0.0022 * t * t))
        n = _VC.shape[0] - 1
        for i in range(n): q = min(q, hueso(X, y * 0.85, z, _VC[i, 0], 0, _VC[i, 1], _VC[i + 1, 0], 0, _VC[i + 1, 1], 0.0062, 0.0066))
        q = min(q, bola(X, y, z, _VO[-1, 0], 0, _VO[-1, 1], 0.0115)); q = min(q, bola(X, y, z, _VC[-1, 0], 0, _VC[-1, 1], 0.0090)); q -= 0.0011 * math.cos(y * 520.0) * (1 if abs(y) < 0.012 else 0); d = une(d, q, 0.005)
    s = suave(-1.30, -1.27, z) * suave(-0.28, -0.31, z); return d + s * (0.0007 * math.sin(th * 3 + z * 95.0)) + 0.0010 * fbm(x * 55, y * 55, z * 34, 3) + 0.0005 * ruido(x * 170, y * 170, z * 120)

# ------------------------------------------------------------------ las manos: secas, los dedos envueltos uno por uno; la derecha cierra sobre el cetro
KM = 1.24; DEDOS = ['pulgar', 'indice', 'medio', 'anular', 'menique']; LARGO = {'indice': (0.052, 0.034, 0.026), 'medio': (0.057, 0.037, 0.028), 'anular': (0.053, 0.034, 0.027), 'menique': (0.043, 0.027, 0.023)}
def mano_huesos(dobla, abre, pulgar):
    """La mano derecha que cuelga (hacia -Z, la palma a +Y, el pulgar a +X): 5 dedos x 4 puntos."""
    J = np.zeros((5, 4, 3)); J[0] = pulgar
    for i, d in enumerate(DEDOS[1:]):
        J[i + 1, 0] = ((0.0300, 0.0100, -0.0105, -0.0300)[i], (-0.002, -0.0055, -0.0035, 0.001)[i], (-0.088, -0.092, -0.088, -0.080)[i]); a = 0.0; p = J[i + 1, 0].copy(); q = math.radians(abre[i])
        for k in range(3): a += math.radians(dobla[i][k]); v = np.array([math.sin(q) * math.cos(a), math.sin(a), -math.cos(q) * math.cos(a)]); p = p + v / np.linalg.norm(v) * LARGO[d][k]; J[i + 1, k + 1] = p
    return J
PUNO = dict(f=(0.10, -0.995, 0.0), palma=(0.995, 0.10, 0), dobla=[(66, 90, 54), (70, 90, 55), (72, 92, 56), (75, 94, 58)], abre=(1, 0, 0, -1), pulgar=((0.021, 0.004, -0.024), (0.047, 0.016, -0.046), (0.047, 0.044, -0.066), (0.037, 0.063, -0.086)))
SUELTA = dict(f=(0.10, -0.66, -0.74), palma=(-0.45, 0.55, -0.70), dobla=[(4, 16, 12), (10, 20, 14), (16, 26, 16), (22, 30, 18)], abre=(12, 3, -6, -15), pulgar=((0.021, 0.004, -0.024), (0.048, 0.008, -0.056), (0.062, 0.012, -0.090), (0.066, 0.018, -0.118)))
EJE_CETRO = np.array((0.0, 0.0300, -0.0735))   # por dónde pasa el cetro en el puño (a lo largo de X)
@njit(cache=True, fastmath=True)
def _dedo(x, y, z, ax, ay, az, bx, by, bz, ra, rb, fa):
    """Una falange con sus vueltas de lino: escalones que se montan uno sobre otro."""
    dx, dy, dz = bx - ax, by - ay, bz - az; L = dx * dx + dy * dy + dz * dz; t = min(1.0, max(0.0, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / L)); l = math.sqrt(L); k = t * l / 0.0085 + fa + 0.5 * ruido(x * 60, y * 60, z * 60); return math.sqrt((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 + (z - az - dz * t) ** 2) - (ra + (rb - ra) * t) - 0.0011 * (k - math.floor(k))
def campo_mano(J, A):
    J = J.copy(); ax, ay, az = (float(q) * 0.20 for q in np.asarray(A) / np.linalg.norm(A))
    @njit(fastmath=True)
    def mano(x, y, z):
        d = hueso(x, y, z, ax, ay, az, 0.0, 0.0, 0.0, 0.0200, 0.0165); d = une(d, bola(x, y, z, -0.0140, -0.0060, 0.004, 0.0090), 0.008)
        for i in range(1, 5): b = J[i, 0]; d = une(d, hueso(x, y, z, b[0] * 0.42, 0.0020, -0.010, b[0], b[1] + 0.0020, b[2], 0.0128, 0.0092), 0.010); d = une(d, hueso(x, y, z, b[0] * 0.45, -0.0122, -0.010, b[0], b[1] - 0.0084, b[2] + 0.004, 0.0030, 0.0036), 0.004)
        d = une(d, hueso(x, y, z, 0.010, 0.006, -0.016, J[0, 1, 0], J[0, 1, 1], J[0, 1, 2], 0.0135, 0.0105), 0.014)
        for i in range(5):
            g = 1.0 if i else 1.10
            for k in range(3):
                a, b = J[i, k], J[i, k + 1]; r0 = (0.0082, 0.0074, 0.0067)[k] * g; r1 = (0.0075, 0.0067, 0.0052)[k] * g; e = _dedo(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], r0, r1, i * 0.37 + k * 0.2)
                if k < 2: e = une(e, bola(x, y, z, b[0], b[1], b[2], (0.0097, 0.0085)[k] * g), 0.005)
                d = une(d, e, 0.0045 if k else 0.007)
            d = une(d, bola(x, y, z, J[i, 0, 0], J[i, 0, 1] - 0.0020, J[i, 0, 2], 0.0112 if i else 0.0095), 0.006)
        return d + 0.0009 * fbm(x * 80, y * 80, z * 80, 3)
    return mano
def marco_mano(f_, palma):
    z = -np.asarray(f_, float); z /= np.linalg.norm(z); y = np.asarray(palma, float); y = y - z * (y @ z); y /= np.linalg.norm(y); return np.stack([np.cross(y, z), y, z], 1)
def mano(l, M, tris, h):
    """La mano puesta en su lugar: piel, vueltas de lino en la muñeca y la palma, y (en la izquierda) los dedales de oro de los reyes. M['J'] queda con las coyunturas en el mundo."""
    s = 1 if l == 'd' else -1; w = kt._p['mano_' + l] * [s, 1, 1]; e = kt._p['codo_' + l] * [s, 1, 1]; Rm = marco_mano(np.array(M['f']) * [s, 1, 1], np.array(M['palma']) * [s, 1, 1]); J = mano_huesos(M['dobla'], M['abre'], M['pulgar']); A = Rm.T @ (e - w); A = A / np.linalg.norm(A); fn = campo_mano(J, A); P = np.concatenate([J.reshape(-1, 3), (A * 0.085)[None]]); V, N, T = malla_sdf(fn, (P.min(0) - 0.030, P.max(0) + 0.030), h, tris)
    pone = lambda p: p.mover(Rm, w, 1.0) if s > 0 else p.mover(Rm, w, 1.0).espejo(p.nombre); L = []; q = Pieza('mano_' + l, V * KM, N, T, 2, uv=V[:, [0, 2]]); L.append(pone(q)); mar = kt.marcha(fn); ej = kt.Eje([A * 0.070, (0, 0, 0), (0, 0.004, -0.050), (0, 0.010, -0.105)], (0, -1, 0)); TT = 2 * math.pi; W = []
    for i, (a, b, vu, f0, an, inc, ca) in enumerate([(0.012, 0.030, 1.3, 0.3, 0.030, 0.006, 0.3), (0.038, 0.060, 1.35, 1.7, 0.028, 0.008, 1.0), (0.066, 0.082, 1.25, 0.2, 0.026, -0.008, 0.2), (0.088, 0.108, 1.2, 2.6, 0.026, 0.008, 1.1), (0.110, 0.124, 1.1, 1.0, 0.024, -0.006, 0.6)]): W.append(kt.venda(mar, ej, (lambda u, a=a, b=b, inc=inc, vu=vu, f0=f0: a + (b - a) * u + inc * np.sin(TT * vu * u + f0)), (lambda u, f0=f0, vu=vu: f0 + TT * vu * u), an, capa=ca, sem=i + (300 if s > 0 else 320), du=0.0065, nv=6, r0=0.075, rm=0.026, alza=0.003))
    for i, (a, b, f0, f1, an, ca) in enumerate([(0.128, 0.150, -2.0, 1.9, 0.024, 1.0), (0.160, 0.138, -1.7, 2.1, 0.018, 2.0)]): W.append(kt.venda(mar, ej, (lambda u, a=a, b=b: a + (b - a) * u + 0.004 * np.sin(u * 7)), (lambda u, f0=f0, f1=f1: f0 + (f1 - f0) * u), an, capa=ca, sem=i + (340 if s > 0 else 350), du=0.0055, nv=5, r0=0.075, rm=0.032, alza=0.004, punta=(0.016, 0.020)))   # las que cruzan los nudillos
    V, T, U, B, C = kt.junta(W); q = Pieza('vmano_' + l, V * KM, f.normales_malla(V, T), T, 0, uv=U * KM, calor=tin(C), var=B); L.append(pone(q)); M['J'] = (J * KM @ Rm.T + w) * [s, 1, 1]
    if l == 'i':
        JJ = J.copy()
        @njit(fastmath=True)
        def ded(x, y, z):
            d = 9.0
            for i in range(5):
                a, b = JJ[i, 2], JJ[i, 3]; vx, vy, vz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; l_ = math.sqrt(vx * vx + vy * vy + vz * vz); vx, vy, vz = vx / l_, vy / l_, vz / l_; o = 0.006; e = l_ + 0.030; q = hueso(x, y, z, a[0] + vx * o, a[1] + vy * o, a[2] + vz * o, a[0] + vx * e, a[1] + vy * e + 0.004, a[2] + vz * e, 0.0112, 0.0012); t = (x - a[0]) * vx + (y - a[1]) * vy + (z - a[2]) * vz; q = max(q, o - t)
                for k in range(2): c = o + 0.0015 + k * 0.0065; r = math.sqrt(max(0.0, (x - a[0]) ** 2 + (y - a[1]) ** 2 + (z - a[2]) ** 2 - t * t)); q = une(q, math.sqrt((r - 0.0102) ** 2 + (t - c) ** 2) - 0.0023, 0.0015)
                d = min(d, q)
            return d
        P = J[:, 2:].reshape(-1, 3); V, N, T = malla_sdf(ded, (P.min(0) - 0.045, P.max(0) + 0.045), h * 0.8, int(tris * 0.45)); L.append(pone(Pieza('dedales', V * KM, N, T, 1, uv=V[:, [0, 2]])))
    return L

# ------------------------------------------------------------------ los pies (el izquierdo, el origen en el tobillo) y lo de oro que llevan
@njit(cache=True, fastmath=True)
def pie(x, y, z):
    z0 = z + 0.088; d = huevo(x, y, z0, 0, 0.038, 0.029, 0.0265, 0.036, 0.031); d = une(d, hueso(x, y, z0, 0, 0.040, 0.036, 0, 0.034, 0.128, 0.0215, 0.0150), 0.030); d = une(d, huevo(x, y, z0, 0, 0.002, 0.088, 0.0265, 0.0330, 0.044), 0.03); d = une(d, bola(abs(x), y, z0, 0.0215, 0.006, 0.080, 0.0115), 0.010); d = une(d, hueso(x, y, z0, 0, -0.004, 0.066, 0.003, -0.108, 0.028, 0.0270, 0.0185), 0.02); d = une(d, huevo(x, y, z0, 0.003, -0.098, 0.018, 0.0385, 0.046, 0.0180), 0.02)
    for i in range(5):
        a = i * 0.0165 - 0.0270; r = (0.0128, 0.0098, 0.0094, 0.0088, 0.0082)[i]; y1 = (-0.166, -0.172, -0.163, -0.152, -0.138)[i]; d = une(d, _dedo(x, y, z0, a * 0.85, -0.112 + 0.004 * i, 0.017, a, y1, r + 0.002, r, r * 0.92, i * 0.3), 0.005)
    d = quita(d, huevo(x, y, z0, -0.034, -0.030, 0.004, 0.022, 0.050, 0.020), 0.012); s = math.sin((y * 0.8 + z0 * 0.7) * 300 + 2 * ruido(x * 30, y * 30, z * 30)); return max(d + 0.0006 * s + 0.0010 * fbm(x * 70, y * 70, z * 70, 3), 0.0012 - z0)
@njit(cache=True, fastmath=True)
def dedal_pie(x, y, z):
    z0 = z + 0.088; d = 9.0
    for i in range(5): a = i * 0.0165 - 0.0270; r = (0.0128, 0.0098, 0.0094, 0.0088, 0.0082)[i] + 0.0022; y1 = (-0.166, -0.172, -0.163, -0.152, -0.138)[i]; d = min(d, max(hueso(x, y, z0, a, y1 + 0.016, r + 0.001, a, y1 - 0.004, r - 0.001, r, r * 0.86), y - y1 - 0.016))
    s = max(caja(x, y, z0, 0.002, -0.058, 0.0022, 0.043, 0.128, 0.0042, 0.004), math.sqrt((x / 0.044) ** 2 + ((y + 0.050) / 0.135) ** 2) * 0.05 - 0.05); return max(min(d, s), -z0 - 0.001)   # y la suela de la sandalia
@njit(cache=True, fastmath=True)
def ajorca(x, y, z):   # en el mundo, tobillo izquierdo
    zz = z - 0.152 - 0.10 * (y - 0.034); d = (math.sqrt(((x - 0.106) / 0.0400) ** 2 + ((y - 0.040) / 0.0460) ** 2) - 1) * 0.042; return max(abs(d) - 0.0045 - 0.0034 * cresta(abs(zz), 0.0175, 0.0050), abs(zz) - 0.0215) * 0.9
@njit(cache=True, fastmath=True)
def pulsera(x, y, z):   # en la muñeca izquierda
    a, b = kt._A[1], kt._A[2]; t = b - a; l = math.sqrt(t[0] ** 2 + t[1] ** 2 + t[2] ** 2); t = t / l; s = (x - a[0]) * t[0] + (y - a[1]) * t[1] + (z - a[2]) * t[2] - l * 0.80; d = kt.brazo_i(x, y, z); return max(abs(d - 0.0175) - 0.0050 - 0.0030 * cresta(abs(s), 0.0210, 0.0050), abs(s) - 0.0250) * 0.9
@njit(cache=True, fastmath=True)
def cinto(x, y, z):
    zz = z - 1.050 - 0.16 * (y - 0.030); d = max(abs(kt.caderas(x, y, z) - 0.0140) - 0.0060 - 0.0034 * cresta(abs(zz), 0.0245, 0.0052), abs(zz) - 0.0295) * 0.9
    # la hebilla: un cartucho con el nombre raspado
    if y < 0:
        qx, qz = x / 0.046, (z - 1.028) / 0.034; e = (math.sqrt(math.sqrt(qx ** 4 + qz ** 4)) - 1) * 0.034; h = 0.0095 + 0.0042 * cresta(e, -0.0044, 0.0044); y0 = -0.082 - 0.0; b = max(e, y - y0 - 0.02, y0 - h - y); r = min(abs(((x * 0.9 + z * 0.35) * 90) % 1.0 - 0.5), abs(((x * 0.2 - z * 0.9 + 0.3) * 70) % 1.0 - 0.5)); d = min(d, b + 0.0022 * suave(0.14, 0.04, r) * suave(-0.008, -0.012, e))
    return d

# ------------------------------------------------------------------ todo junto, en la postura del retrato
AB0, JO = np.array((0, 0.105, 1.850)), np.array((0, -0.102, 1.402)); AT = rot((1, 0, 0), math.radians(-8))   # el medio del abanico (apenas echado hacia atrás) y el de la gema
# se esculpe a medida de hombre y al final la figura se estira a rey: las piernas un 12 % más largas (todo lo de arriba sube), la cabeza con su abanico un 8 % más chica
LP, LH, ZT, ZP, CUE = 1.12, 0.92, 0.088, 0.985, np.array((0.0, 0.0, 1.700)); SUBE = (ZP - ZT) * (LP - 1)
def crece(V, q='cuerpo'):
    V = np.array(V, float); z = V[..., 2].copy()
    if q == 'cabeza': return CUE + (V - CUE) * LH + [0, 0, SUBE]
    if q == 'pierna': V[..., 2] = np.where(z > ZP, z + SUBE, np.where(z > ZT, ZT + (z - ZT) * LP, z)); return V
    if q == 'cetro': V[..., 2] = z + SUBE * np.clip((z - 0.10) / 0.92, 0, 1); return V
    return V + [0, 0, SUBE]
def tramo(n):
    """Con qué parte del cuerpo se estira cada pieza o hueso."""
    if n in ('mascara', 'mechones', 'gorro', 'abanico', 'cabeza'): return 'cabeza'
    if n[:4] in ('fald', 'dela', 'pier', 'vpie', 'ajor', 'pie_', 'deda', 'musl', 'punt', 'raiz') and n != 'dedales': return 'pierna'
    return 'cetro' if n == 'cetro' else 'cuerpo'
# las cintas: (de qué hueso, dónde nace, hacia dónde, el ancho mira a, largo, ancho, nodos, clase). Clase 0 flota sola, 1 cuelga del brazo, 2 cae de la cintura y arrastra, 3 cae de la nuca y los hombros
CINTAS = [('cabeza', (0.098, 0.050, 1.812), (0.95, 0.30, 0.10), (0, 0, 1), 0.86, 0.056, 11, 0), ('cabeza', (0.094, 0.066, 1.740), (0.92, 0.38, -0.08), (0, 0, 1), 0.98, 0.050, 12, 0), ('cabeza', (0.080, 0.088, 1.668), (0.80, 0.60, -0.10), (0, 0, 1), 0.70, 0.038, 9, 0),
          ('cabeza', (-0.098, 0.050, 1.800), (-0.95, 0.30, 0.06), (0, 0, 1), 0.92, 0.058, 11, 0), ('cabeza', (-0.094, 0.066, 1.730), (-0.92, 0.38, -0.08), (0, 0, 1), 0.80, 0.042, 10, 0), ('cabeza', (-0.080, 0.088, 1.660), (-0.80, 0.60, -0.10), (0, 0, 1), 1.02, 0.050, 12, 0),
          ('ante_d', (-0.412, -0.044, 1.132), (0.0, 0.10, -1), (0, 1, 0), 0.36, 0.034, 6, 1), ('ante_d', (-0.400, 0.030, 1.188), (-0.2, 0.25, -1), (0, 1, 0), 0.50, 0.040, 8, 1), ('ante_i', (0.382, -0.022, 1.074), (0.1, 0.25, -1), (0, 1, 0), 0.44, 0.036, 7, 1), ('ante_i', (0.364, 0.052, 1.160), (0.2, 0.35, -1), (0, 1, 0), 0.58, 0.042, 9, 1), ('brazo_i', (0.316, 0.096, 1.340), (0.35, 0.55, -0.8), (0, 1, 0), 0.62, 0.040, 9, 1), ('brazo_d', (-0.328, 0.094, 1.340), (-0.35, 0.55, -0.8), (0, 1, 0), 0.56, 0.038, 8, 1),
          ('pecho', (0.044, 0.112, 1.640), (0.06, 0.34, -1), (1, 0, 0.1), 1.42, 0.080, 14, 3), ('pecho', (-0.052, 0.110, 1.612), (-0.08, 0.34, -1), (1, 0, -0.1), 1.16, 0.046, 12, 3), ('pecho', (0.190, 0.106, 1.478), (0.14, 0.30, -1), (0.8, 0.5, 0), 1.24, 0.060, 12, 3), ('pecho', (-0.182, 0.110, 1.472), (-0.12, 0.30, -1), (0.8, -0.5, 0), 1.46, 0.096, 14, 3),
          ('pelvis', (0.130, 0.014, 1.030), (0.17, 0.06, -1), (0, 1, 0), 0.96, 0.056, 10, 2), ('pelvis', (0.080, 0.104, 1.034), (0.10, 0.22, -1), (0.9, 0.4, 0), 1.28, 0.094, 13, 2), ('pelvis', (-0.030, 0.124, 1.030), (-0.04, 0.24, -1), (1, -0.1, 0), 1.10, 0.050, 11, 2), ('pelvis', (-0.112, 0.068, 1.034), (-0.16, 0.16, -1), (0.4, -0.9, 0), 1.34, 0.076, 13, 2)]
tin = lambda C: np.where(C > 1.2, SUELTA_T, C * 0.8); SUELTA_T = 0.205   # el tinte de los flecos: el mismo en todos, para reconocerlos al hornear
def armar(prev=True):
    K = 0.45 if prev else 0.47; h_ = (lambda a, b: b if prev else a); L = []; P = kt._p; H = P['cabeza']; q = lambda n, V, N, T, m, **o: L.append(Pieza(n, V, N if N is not None else f.normales_malla(V, T), T, m, **o)) or L[-1]
    V, N, T = malla_sdf(mascara, ((-0.095, -0.135, -0.140), (0.095, 0.03, 0.140)), h_(0.0012, 0.0018), h_(33000, 20700)); s = np.array([desen(*p[:2]) for p in V]) * np.sign(V[:, 0]); r = np.array([ranuras(abs(a), p[2], p[1]) for a, p in zip(s, V)]); q('mascara', V * kt.KC + H, N, T, 8, uv=np.stack([s, V[:, 2]], 1), var=r)
    V, T, U, G = abanico(18 if not prev else 16); q('abanico', V @ AT.T + AB0, None, T, 4, uv=U, var=G)
    V, T, U = collar(*((250, 43) if not prev else (230, 43))); q('collar', V, None, T, 3, uv=U)
    V, N, T = malla_sdf(broche, ((-0.13, -0.022, -0.175), (0.13, 0.010, 0.160)), h_(0.0015, 0.0020), h_(20000, 15300)); S_ = np.hypot(np.abs(V[:, 0]) + 0.0697, V[:, 2] + 0.045) - 0.1277; G_ = np.hypot(np.abs(V[:, 0]) + 0.0697, V[:, 2] + 0.027) - 0.1100; q('broche', V + JO, N, T, 1, var=np.where((S_ < -0.0072) & (V[:, 2] < -0.050) & (np.abs(G_) > 0.0030) & (N[:, 1] < -0.3), 1.0, 0.0)); V, N, T = malla_sdf(gema, ((-0.045, -0.032, -0.062), (0.045, 0.024, 0.090)), 0.0018, int(5000 * K)); q('gema', V + JO, N, T, 5, uv=V[:, [0, 2]])
    for l, M in (('d', PUNO), ('i', SUELTA)): L.extend(mano(l, M, h_(10500, 6750), h_(0.0016, 0.0022)))
    ce = P['mano_d'] + marco_mano(PUNO['f'], PUNO['palma']) @ (EJE_CETRO * KM); V, N, T = malla_sdf(cetro, ((-0.125, -0.080, -1.41), (0.125, 0.080, 0.050)), h_(0.0022, 0.0034), int(40000 * K)); rr = np.hypot(V[:, 0], V[:, 1]); q('cetro', V + [ce[0], ce[1], LC], N, T, 9, calor=np.where((rr < 0.062) & (V[:, 2] < 0.002) & (V[:, 2] > -0.036) & (N[:, 2] > 0.1), 1.0, 0.0))
    V, N, T = malla_sdf(kt.piel_torso, ((-0.34, -0.12, 0.99), (0.34, 0.19, 1.76)), h_(0.0036, 0.006), int(26000 * K)); q('torso', V, N, T, 2, uv=np.stack([np.arctan2(V[:, 0], -V[:, 1]) * 0.1, V[:, 2]], 1))
    for l, fn, c in (('i', kt.brazo_i, ((0.14, -0.18, 0.93), (0.48, 0.18, 1.62))), ('d', kt.brazo_d, ((-0.52, -0.27, 1.05), (-0.14, 0.17, 1.62)))): V, N, T = malla_sdf(kt._seca(fn), c, h_(0.0030, 0.0045), int(10000 * K)); q('brazo_' + l, V, N, T, 2, uv=V[:, [0, 2]]); V, T, U, B, C = kt.vendas_brazo(l); q('vbrazo_' + l, V, None, T, 0, uv=U, calor=tin(C), var=B)
    V, T, U, B, C = kt.vendas_torso(); q('vtorso', V, None, T, 0, uv=U, calor=tin(C), var=B); V, N, T = malla_sdf(kt._seca(kt.pierna), ((0.0, -0.09, 0.05), (0.20, 0.13, 0.80)), h_(0.0036, 0.005), int(12000 * K)); p = q('pierna_i', V, N, T, 2, uv=V[:, [0, 2]]); L.append(p.espejo('pierna_d'))
    for l in 'id': V, T, U, B, C = kt.vendas_pierna(l); q('vpierna_' + l, V, None, T, 0, uv=U, calor=tin(C), var=B)
    for n, fn, c, h, t, m in (('pie', pie, ((-0.06, -0.20, -0.09), (0.06, 0.09, 0.06)), 0.0020, 9000, 2), ('dedalpie', dedal_pie, ((-0.06, -0.20, -0.095), (0.06, 0.09, 0.0)), 0.0018, 6000, 1)): V, N, T = malla_sdf(fn, c, h, int(t * K)); p = q(n + '_i', V + P['tobillo_i'], N, T, m if n == 'pie' else np.where(V[:, 2] < -0.0795, 2, 1), uv=V[:, [0, 2]], var=None if n == 'pie' else np.where(V[:, 2] < -0.0795, 1.0, 0.0)); L.append(p.espejo(n + '_d'))
    V, N, T = malla_sdf(ajorca, ((0.04, -0.04, 0.10), (0.17, 0.12, 0.20)), 0.0020, int(5000 * K)); p = q('ajorca_i', V, N, T, 7, uv=np.stack([np.arctan2(V[:, 0] - 0.106, V[:, 1] - 0.04) * 0.042, (V[:, 2] - 0.152 - 0.10 * (V[:, 1] - 0.034)) + 9.0], 1)); L.append(p.espejo('ajorca_d')); V, N, T = malla_sdf(pulsera, ((0.30, -0.17, 0.965), (0.48, 0.02, 1.155)), 0.0020, int(6000 * K)); q('pulsera', V, N, T, 1); V, N, T = malla_sdf(cinto, ((-0.18, -0.13, 0.975), (0.18, 0.18, 1.125)), 0.0022, int(16000 * K)); q('cinto', V, N, T, 1)
    V, T, U, B, C = kt.mechones(); q('mechones', V, None, T, 11, uv=U, calor=tin(C), var=B); V, N, T = malla_sdf(kt.capucha, ((-0.16, -0.15, 1.50), (0.16, 0.18, 2.01)), 0.005, int(9000 * K)); a = np.degrees(np.abs(np.arctan2(V[:, 0], -(V[:, 1] - kt.CR[1])))); el = np.degrees(np.arctan2(V[:, 2] - kt.CR[2], np.hypot(V[:, 0], V[:, 1] - kt.CR[1]))); vale = np.where(V[:, 2] > 1.866, el > np.interp(a, [0, 35, 60, 80, 95], [66, 58, 46, 28, -20]), a > np.interp(V[:, 2], [1.50, 1.70, 1.866], [118, 112, 97])); q('gorro', V, N, T, 10, uv=V[:, [0, 2]]); recortar(L[-1], vale)
    from scipy.spatial import cKDTree; Q = {p.nombre: p for p in L}; c = Q['collar']; kd = cKDTree(c.V); vc = c.uv[:, 1]
    for n in ('torso', 'vtorso', 'brazo_i', 'brazo_d', 'vbrazo_i', 'vbrazo_d'): p = Q[n]; d, i = kd.query(p.V); hu = 0.10 if n == 'torso' else 0.0; recortar(p, ~((d < 0.045) & (vc[i] > hu) & (vc[i] < (0.90 if n[0] != 'v' else 0.94))))
    p = Q['cinto']; ce_ = p.V - [0, 0.030, 0]; recortar(p, ~(((p.N[:, :2] * ce_[:, :2]).sum(1) < -0.02) & (np.abs(p.N[:, 2]) < 0.75)))
    V, T, U, _ = kt.falda(); q('falda', V, None, T, 6, uv=U); V, T, U, C = kt.delantal(); q('delantal', V, None, T, 7, uv=U, var=C * 0)
    for i, (_, p0, d0, b0, la, an, n, cl) in enumerate(CINTAS): V, T, U, B, u = kt.cinta(p0, d0, b0, la, an, i + 400, nv=5 if cl < 2 else 9, doble=0.0 if cl < 2 else 0.10 * an, raja=0.0 if cl < 1 else 0.10 if cl < 2 else 0.30); p = q(f'cinta{i}', V, None, T, 0, uv=U, var=B, calor=np.full(len(V), 0.10 + 0.70 * ((i * 0.618) % 1))); p.u = u
    return L
# ------------------------------------------------------------------ el esqueleto, los nodos de la tela y el archivo del juego
def montar(L, ruta):
    import exportar as ex; P = kt._p; Q = {p.nombre: p for p in L}; H = []; r3 = lambda a: [round(float(x), 5) for x in a]
    def hu(n, p, a): H.append(dict(n=n, p=p, a=r3(a))); return len(H) - 1
    hu('raiz', -1, (0, 0, 0)); hu('pelvis', 0, P['pelvis']); hu('lomo', 1, P['lomo']); hu('pecho', 2, P['pecho']); hu('cuello', 3, P['cuello']); hu('cabeza', 4, P['cabeza'] + [0, 0.045, -0.105]); hu('abanico', 5, AB0 + [0, 0, -0.05]); ded = {}
    for l, M in (('i', SUELTA), ('d', PUNO)):
        b = hu('brazo_' + l, 3, P['hombro_' + l]); e = hu('ante_' + l, b, P['codo_' + l]); m = hu('mano_' + l, e, P['mano_' + l]); ded[l] = [[hu(f'{DEDOS[i]}{k}_{l}', m if k == 0 else len(H) - 1, M['J'][i, k]) for k in range(3)] for i in range(5)]
    for l in 'id': b = hu('muslo_' + l, 1, P['cadera_' + l]); e = hu('pierna_' + l, b, P['rodilla_' + l]); t = hu('pie_' + l, e, P['tobillo_' + l]); hu('punta_' + l, t, P['tobillo_' + l] + [0, -0.112, -0.074])
    ce = P['mano_d'] + marco_mano(PUNO['f'], PUNO['palma']) @ (EJE_CETRO * KM); hu('cetro', -1, (ce[0], ce[1], ce[2])); ix = {h['n']: i for i, h in enumerate(H)}
    fijo = lambda p, i: (setattr(p, 'huesos', np.tile([[i, 0, 0, 0]], (len(p.V), 1))), setattr(p, 'pesos', np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))))
    def dos(p, a, b, w): p.huesos = np.stack([np.broadcast_to(a, len(p.V)), np.broadcast_to(b, len(p.V)), np.zeros(len(p.V), int), np.zeros(len(p.V), int)], 1); p.pesos = np.stack([w, 1 - w, w * 0, w * 0], 1)
    def tra(p, t, k): p.huesos, p.pesos = ex.pesos_tramos(p.V, t, k)
    tor = [(ix['pelvis'], P['pelvis'] - [0, 0, 0.06], P['lomo'], 0.09), (ix['lomo'], P['lomo'], P['pecho'], 0.09), (ix['pecho'], P['pecho'], P['cuello'], 0.11), (ix['cuello'], P['cuello'], P['cuello'] + [0, -0.014, 0.10], 0.045), (ix['cabeza'], P['cuello'] + [0, -0.018, 0.155], P['cuello'] + [0, -0.02, 0.25], 0.045)]
    bra = {l: [(ix['brazo_' + l], P['hombro_' + l], P['codo_' + l], 0.032), (ix['ante_' + l], P['codo_' + l], P['mano_' + l], 0.024)] for l in 'id'}; hom = {l: (ix['pecho'], P['hombro_' + l] * [0.35, 1, 1] + [0, 0, 0.03], P['hombro_' + l] * [0.80, 1, 1] + [0, 0, 0.02], 0.045) for l in 'id'}
    for n in ('mascara',): fijo(Q[n], ix['cabeza'])
    fijo(Q['abanico'], ix['abanico']); fijo(Q['broche'], ix['pecho']); fijo(Q['gema'], ix['pecho']); fijo(Q['cinto'], ix['pelvis']); fijo(Q['cetro'], ix['cetro']); fijo(Q['pulsera'], ix['ante_i']); c = Q['collar']; w = 1 - 0.50 * np.clip((np.abs(c.V[:, 0]) - 0.15) / 0.15, 0, 1) ** 1.5; dos(c, ix['pecho'], np.where(c.V[:, 0] > 0, ix['brazo_i'], ix['brazo_d']), w)
    for n in ('torso', 'vtorso'): tra(Q[n], tor + bra['i'][:1] + bra['d'][:1], 0.066)
    for l, M in (('i', SUELTA), ('d', PUNO)):
        J = M['J']; mn = [(ix['ante_' + l], P['codo_' + l], P['mano_' + l], 0.018)] + [(ix['mano_' + l], P['mano_' + l], J[i, 0], 0.012) for i in range(1, 5)]; de = [(ded[l][i][k], J[i, k], J[i, k + 1] + (J[i, k + 1] - J[i, k]) * (0.9 if k == 2 else 0), 0.008) for i in range(5) for k in range(3)]
        tra(Q['mano_' + l], mn + de, 0.0070); tra(Q['vmano_' + l], mn, 0.0090)   # las vueltas de la palma no siguen a los dedos
        for n in ('brazo_', 'vbrazo_'): tra(Q[n + l], [hom[l]] + bra[l], 0.040)
        if l == 'i': tra(Q['dedales'], [d for i, d in enumerate(de) if i % 3 == 2], 0.004)
        pi = [(ix['muslo_' + l], P['cadera_' + l], P['rodilla_' + l], 0.045), (ix['pierna_' + l], P['rodilla_' + l], P['tobillo_' + l] + [0, 0, 0.02], 0.030)]
        for n in ('pierna_', 'vpierna_'): tra(Q[n + l], pi + [(ix['pie_' + l], P['tobillo_' + l] - [0, 0, 0.02], P['tobillo_' + l] - [0, 0, 0.05], 0.03)], 0.030)
        fijo(Q['ajorca_' + l], ix['pierna_' + l]); y = P['tobillo_' + l][1]
        for n in ('pie_', 'dedalpie_'): p = Q[n + l]; w = np.clip((p.V[:, 1] - (y - 0.130)) / 0.034, 0, 1); z = np.clip((p.V[:, 2] - 0.135) / 0.03, 0, 1); dos(p, ix['pie_' + l], ix['punta_' + l], w * w * (3 - 2 * w))
    for n in ('mechones', 'gorro'): p = Q[n]; w = np.clip((p.V[:, 2] - 1.555) / 0.185, 0, 1); dos(p, ix['cabeza'], ix['pecho'], w * w * (3 - 2 * w))
    # la tela: el faldellín y la lengua que cuelga del cinto
    telas = []; p = Q['falda']; NU, NV = 15, 5; base = len(H); N, p.huesos, p.pesos = ex.rejilla(p.V, p.uv, NU, NV, False, base); fi = np.tile(np.arange(NV), NU) / (NV - 1); la = np.clip(N[:, 0] / 0.10, -1, 1) * 0.5 + 0.5; W = 0.55 * fi; bi, bw = np.tile([[ix['pelvis'], ix['muslo_i'], ix['muslo_d'], 0]], (len(N), 1)), np.stack([1 - W, W * la, W * (1 - la), W * 0], 1)
    def suma(n, N, nu, nv, bi, bw, fi=1):
        base = len(H)
        for k in range(len(N)): H.append(dict(n=n, p=-2, a=[round(float(x), 4) for x in N[k]]))
        telas.append(dict(n=n, base=base, nu=nu, nv=nv, ce=0, fi=fi, b=[[int(x) for x in r] for r in bi], w=[[round(float(x), 3) for x in r] for r in bw]))
    suma('falda', N, NU, NV, bi, bw); p = Q['delantal']; v = p.uv[:, 1]; g = np.stack([(p.uv[:, 0] / (0.043 + 0.036 * v)) * 0.5 + 0.5, v], 1); NU, NV = 3, 7; N, p.huesos, p.pesos = ex.rejilla(p.V, g, NU, NV, False, len(H)); fi = np.tile(np.arange(NV), NU) / (NV - 1); W = 0.50 * fi; suma('delantal', N, NU, NV, np.tile([[ix['pelvis'], ix['muslo_i'], ix['muslo_d'], 0]], (len(N), 1)), np.stack([1 - W, W * 0.5, W * 0.5, W * 0], 1))
    cin = []
    for i, (h, p0, d0, b0, la, an, n, cl) in enumerate(CINTAS):
        p = Q[f'cinta{i}']; d = np.array(d0, float); d /= np.linalg.norm(d); b = np.array(b0, float); b -= d * (b @ d); b /= np.linalg.norm(b); base = len(H); x = p.u * (n - 1); j = np.minimum(np.floor(x).astype(int), n - 2); f_ = x - j; w = 1 - f_ * f_ * (3 - 2 * f_); dos(p, base + j, base + j + 1, w); cin.append(dict(base=base, n=n, L=round(la / (n - 1), 5), h=ix[h], p=r3(p0), d=r3(d), b=r3(b), cl=cl))
        for k in range(n): H.append(dict(n=f'cinta{i}', p=-2, a=r3(np.array(p0) + d * la * k / (n - 1))))
    # cuánto se deshilacha el ruedo del faldellín y las medidas de cada tela en metros
    p = Q['falda']; v = p.uv[:, 1]; p.var = np.clip((v - 0.80) / 0.20, 0, 1) ** 1.6; p.calor = v.copy(); p.uv = p.uv * [1.15, 0.50]
    print(len(H), 'huesos'); f.hornear_oclusion(L, h=0.018, largo=0.60); an = [p.ao.copy() for p in L]
    # y otra vuelta de cerca, solo el cuerpo: lo que tapa una venda a la de abajo, el fondo de cada pliegue
    B = [p for p in L if p.nombre[:5] != 'cinta']; f.hornear_oclusion(B, h=0.0065 if len(Q['mascara'].V) > 15000 else 0.010, largo=0.085, rayos=90, extra=0.03)
    for p, a in zip(L, an): p.ao = a * (0.25 + 0.75 * np.clip(p.ao * 1.15, 0, 1)) if p.nombre[:5] != 'cinta' else a
    for p in L:
        if p.nombre[0] == 'v' or p.nombre == 'mechones': fl = np.abs(p.calor - SUELTA_T) < 1e-6; p.ao = np.where(fl, np.maximum(p.ao, 0.72), p.ao)   # un hilo suelto no vive a la sombra de su venda
        f.curvatura(p)
    for n in ('mascara', 'gema'): Q[n].poca = 0.5
    for n in ('abanico', 'collar'): Q[n].poca = 0.42
    for p in L:
        t = 'cabeza' if p.nombre[:5] == 'cinta' and CINTAS[int(p.nombre[5:])][0] == 'cabeza' else tramo(p.nombre)
        if t == 'pierna': p.N = p.N / np.where(p.V[:, 2:] < ZP, [1, 1, LP], 1.0); p.N /= np.linalg.norm(p.N, axis=1, keepdims=True) + 1e-9
        p.V = crece(p.V, t)
    for h in H: n = h['n']; h['a'] = r3(crece(h['a'], 'cabeza' if n[:5] == 'cinta' and CINTAS[int(n[5:])][0] == 'cabeza' else 'cuerpo' if n == 'cetro' else tramo(n)))
    for c, q in zip(cin, CINTAS):
        c['p'] = r3(crece(c['p'], 'cabeza' if q[0] == 'cabeza' else 'cuerpo'))
        if q[0] == 'cabeza': c['L'] = round(c['L'] * LH, 5)
    ex.escribir(ruta, L, H, poca=0.27, extra=dict(id='khamer', telas=telas, cintas=cin, dedos=ded, puntas={l: [r3(crece(M['J'][i, 3])) for i in range(5)] for l, M in (('i', SUELTA), ('d', PUNO))}, cetro=dict(p=r3(crece(ce)), alto=round(LC + SUBE, 5)), gema=r3(crece(JO + [0, -0.03, 0])), ojos=[r3(crece(np.array((sg * 0.0465, -0.076, 0.0245)) * kt.KC + P['cabeza'], 'cabeza')) for sg in (1, -1)], abanico=dict(p=r3(crece(AB0, 'cabeza')), r=round(RA * LH, 5)), sube=round(SUBE, 5)))

def recortar(p, vale):
    """Saca los triángulos con algún punto que no vale (lo que siempre queda tapado y se asomaría)."""
    T = p.T[vale[p.T].all(1)]; u = np.unique(T); ix = np.full(len(p.V), -1); ix[u] = np.arange(len(u)); p.T = ix[T].astype(np.int32)
    for k in ('V', 'N', 'mat', 'uv', 'calor', 'var', 'ao', 'curva'): setattr(p, k, getattr(p, k)[u])
    return p
COLOR = {0: ((0.42, 0.37, 0.29), 0, 0.9), 1: (ORO, 1, 0.33), 2: ((0.095, 0.058, 0.040), 0, 0.6), 3: ((0.03, 0.10, 0.12), 0.3, 0.35), 4: (ORO, 0.9, 0.4), 5: ((0.01, 0.25, 0.10), 0, 0.1), 6: ((0.46, 0.41, 0.33), 0, 0.9), 7: ((0.30, 0.24, 0.14), 0.8, 0.4), 8: (ORO, 1, 0.32), 9: (ORO, 1, 0.32), 10: ((0.06, 0.05, 0.04), 0, 0.9), 11: ((0.42, 0.37, 0.29), 0, 0.9)}
def para_ver(L): return [(p.V, p.N, p.T, *COLOR[int(p.mat[0])]) for p in L]

# ------------------------------------------------------------------ para mirar
def mira(L, sal, vistas, tam=(520, 620), **k):
    import ver; from PIL import Image; I = []
    for i, (oj, mi) in enumerate(vistas): ver.foto(L, f'{SAL}/_v{i}.png', ojo=oj, mira=mi, tam=tam, **k); I.append(Image.open(f'{SAL}/_v{i}.png').convert('RGB'))
    O = Image.new('RGB', (sum(i.width for i in I), I[0].height)); x = 0
    for i in I: O.paste(i, (x, 0)); x += i.width
    O.save(sal)
CHICA = [((-0.8, -1.0, 0.7), (1, 0.93, 0.8), 9, 0.25), ((0.9, 0.5, 0.5), (0.5, 1.0, 0.7), 8, 0.3), ((0.9, -0.9, -0.2), (0.6, 0.7, 1), 1.6, 0.5)]
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'mascara'
    if q == 'mascara':
        V, N, T = malla_sdf(mascara, ((-0.095, -0.135, -0.140), (0.095, 0.03, 0.140)), 0.0010, 90000)
        s = np.array([desen(*p[:2]) for p in V]); e = np.array([almendra(a, b) for a, b in zip(s, V[:, 2])]); r = np.array([ranuras(a, p[2], p[1]) for a, p in zip(s, V)]); az = np.maximum((e < -0.0012) * 1.0, (r > 0.6) * 1.0)[:, None]
        col = np.array([ORO]) * (1 - az) + np.array([[0.010, 0.022, 0.055]]) * az; gl = np.exp(-(((s - 0.0485) / 0.006) ** 2 + ((V[:, 2] - 0.0265) / 0.008) ** 2)); col = np.concatenate([col, gl[:, None] * 0], 1)
        mira([(V, N, T, col, 0.9, 0.34)], f'{SAL}/mascara.png', [((0.0, -0.95, 0.0), (0, 0, 0.0)), ((-0.62, -0.74, 0.04), (0, 0, 0.0))], lente=108, muestras=16, luces=CHICA)
    if q == 'joyas':
        L = []; V, T, U, G = abanico(); az = G[:, None] * ((U[:, 1] > 0.10) * 1.0)[:, None]; L.append((V + [0, 0.10, 1.845], None, T, np.array([ORO]) * (1 - az) + np.array([[0.02, 0.05, 0.12]]) * az, 0.8, 0.4))
        V, T, U = collar(); q_ = (U[:, 1] * HIL + 0.5) % 1; az = (np.abs(q_ - 0.5) > 0.09)[:, None] * 1.0; L.append((V, f.normales_malla(V, T), T, np.array([ORO]) * (1 - az) + np.array([[0.02, 0.09, 0.11]]) * az, 0.7, 0.4)); o = np.array([0, -0.098, 1.405])
        V, N, T = malla_sdf(broche, ((-0.13, -0.022, -0.175), (0.13, 0.010, 0.160)), 0.0016, 50000); L.append((V + o, N, T, ORO, 1, 0.3)); V, N, T = malla_sdf(gema, ((-0.045, -0.032, -0.062), (0.045, 0.024, 0.090)), 0.0016, 8000); L.append((V + o, N, T, (0.01, 0.25, 0.10), 0, 0.12))
        V, N, T = malla_sdf(cetro, ((-0.125, -0.080, -1.41), (0.125, 0.080, 0.050)), 0.0026, 60000); L.append((V + [-0.37, -0.30, 1.40], N, T, ORO, 1, 0.32))
        V, N, T = malla_sdf(mascara, ((-0.095, -0.135, -0.140), (0.095, 0.03, 0.140)), 0.0018, 30000); L.append((V * kt.KC + kt._p['cabeza'], N, T, ORO, 0.9, 0.34)); V, N, T = malla_sdf(kt.piel_torso, ((-0.27, -0.11, 0.93), (0.27, 0.18, 1.76)), 0.0055, 20000); L.append((V, N, T, (0.09, 0.05, 0.035), 0, 0.6))
        print(sum(len(p[0]) for p in L), 'puntos'); mira(L, f'{SAL}/joyas.png', [((-0.15, -3.0, 1.95), (-0.08, 0, 1.62)), ((-1.5, -2.2, 2.0), (-0.08, 0, 1.62)), ((-0.52, -1.7, 1.72), (-0.30, -0.2, 1.36))], tam=(620, 700), lente=95, muestras=12, luces=[((-1.8, -2.4, 3.4), (1, 0.9, 0.76), 150, 0.5), ((1.8, 2.2, 2.6), (0.5, 1.0, 0.7), 150, 0.4), ((2.4, -1.8, 1.6), (0.5, 0.65, 1.0), 40, 0.6)])
    if q == 'manos':
        PI = (0.10, 0.06, 0.04); LI = (0.42, 0.37, 0.30); co = {2: PI, 0: LI, 1: ORO}; A = mano('d', PUNO, 18000, 0.0015); B = mano('i', SUELTA, 18000, 0.0015); ce = kt._p['mano_d'] + marco_mano(PUNO['f'], PUNO['palma']) @ (EJE_CETRO * KM); print('cetro en', ce); V, N, T = malla_sdf(cetro, ((-0.125, -0.080, -1.41), (0.125, 0.080, 0.050)), 0.0026, 60000)
        L = [(p.V, p.N, p.T, co[p.mat[0]], 1.0 if p.mat[0] == 1 else 0, 0.35 if p.mat[0] == 1 else 0.7) for p in A + B] + [(V + [ce[0], ce[1], LC], N, T, ORO, 1, 0.32)]
        V, N, T = malla_sdf(pie, ((-0.06, -0.20, -0.09), (0.06, 0.09, 0.06)), 0.0018, 16000); L.append((V + kt._p['tobillo_i'], N, T, PI, 0, 0.7)); V, N, T = malla_sdf(dedal_pie, ((-0.06, -0.20, -0.095), (0.06, 0.09, 0.0)), 0.0016, 9000); L.append((V + kt._p['tobillo_i'], N, T, ORO, 1, 0.35)); V, N, T = malla_sdf(ajorca, ((0.04, -0.04, 0.11), (0.17, 0.11, 0.19)), 0.0020, 8000); L.append((V, N, T, ORO, 1, 0.35)); a = kt._p['mano_d']; b = kt._p['mano_i']; c = kt._p['tobillo_i']
        mira(L, f'{SAL}/manos.png', [(a + [-0.75, -0.75, 0.25], a + [0.02, -0.05, 0]), (b + [0.55, -0.85, 0.35], b + [0.01, -0.07, -0.05]), (c + [0.45, -0.75, 0.45], c + [0, -0.03, 0])], tam=(520, 620), lente=78, muestras=12, luces=[(a + [-0.6, -0.9, 1.2], (1, 0.9, 0.76), 14, 0.4), (a + [0.9, 0.7, 0.5], (0.5, 1.0, 0.7), 14, 0.4), (b + [0.4, -0.8, 1.0], (1, 0.9, 0.8), 12, 0.4), (c + [0.5, -0.6, 0.9], (1, 0.9, 0.8), 10, 0.4)])
    if q == 'todo':
        L = armar(True); print(sum(len(p.T) for p in L), 'triángulos', sum(len(p.V) for p in L), 'puntos'); mira(para_ver(L), f'{SAL}/todo.png', [((-0.55, -5.0, 1.45), (0, 0.0, 1.12)), ((3.2, -3.4, 3.6), (0, 0.05, 1.02)), ((-1.6, 4.6, 2.2), (0, 0.05, 1.10))], tam=(620, 900), lente=62, muestras=12, luces=[((-1.8, -2.4, 3.6), (1, 0.88, 0.74), 190, 0.5), ((1.8, 2.2, 2.9), (0.5, 1.0, 0.7), 200, 0.4), ((2.4, -1.8, 2.0), (0.5, 0.65, 1.0), 60, 0.6)])
    if q in ('exportar', 'boceto'): L = armar(q == 'boceto'); montar(L, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/khamer.fj'))
