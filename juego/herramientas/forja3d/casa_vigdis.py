"""La casa de Vigdis en la nieve y su túmulo (películas del acto 4: ui/escenas3d/a4_vigdis.ts). Todo en un mismo suelo: la casa en (0, 0) con la puerta hacia -y, el poste del farol en P y el túmulo en T.
    $PY casa_vigdis.py <casa|puerta|patio|pino|tumulo|poste>[,...] [foto]"""
import sys, math, numpy as np
from numba import njit
import forja as f, escenarios as e
from forja import une, quita, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza
from escenarios import h1, tubo, junta
P, T_ = (-1.95, -6.05), (-3.75, -6.55)
# ------------------------------------------------------------------ la casa: troncos cruzados en las esquinas, el frente es el hastial (y = -2,8), el techo empinado con sus tablas cruzadas arriba
AX, AY, AL, CU = 2.2, 2.8, 2.05, 4.45
@njit(cache=True, fastmath=True)
def _fila(p, q, z, lar, of, sem):   # troncos apilados: q es lo que se aparta del plano del muro, p a lo largo
    d = 9.0; k0 = math.floor((z - of) / 0.255)
    for j in range(-1, 2):
        k = k0 + j
        if k < 0 or k > 7: continue
        i = sem + k * 7; r = 0.140 + 0.016 * (h1(i) - 0.5) + 0.010 * ruido(p * 0.9, i * 3.7, 0.0); cz = of + 0.1275 + 0.255 * k + 0.012 * ruido(p * 0.5, i * 1.9, 4.0); c = 0.012 * ruido(p * 0.6, i * 2.3, 9.0); L = lar + 0.22 + 0.14 * h1(i + 3); a = math.sqrt((q - c) ** 2 + (z - cz) ** 2) - r; b = abs(p) - L; s = max(a, b) if a < 0 or b < 0 else math.sqrt(a * a + b * b); d = min(d, s)
    return d
@njit(cache=True, fastmath=True)
def _techo(x, z): return (abs(x) * 0.7295 + (z - CU) * 0.684)   # distancia al plano del techo (sube 1,066 por metro)
@njit(cache=True, fastmath=True)
def casa_madera(x, y, z):
    d = min(_fila(x, y - AY, z, AX, 0.0, 11), _fila(x, y + AY, z, AX, 0.0, 311)); d = min(d, _fila(y, x - AX, z, AY, 0.1275, 611), _fila(y, x + AX, z, AY, 0.1275, 911))
    # el hastial de tablas paradas, adelante y atrás
    for s in (-1.0, 1.0):
        q = y - s * AY; tb = abs(((x / 0.215) % 1.0) - 0.5) * 0.215; g = max(abs(q) - 0.045 - 0.012 * h1(math.floor(x / 0.215) + 40), _techo(x, z) + 0.05, 2.02 - z); g = quita(g, max(0.1075 - tb - 0.004 if False else (tb - 0.1040) * -1.0, abs(q) - 0.2), 0.004) if tb > 0.100 else g; d = min(d, g)
    d = min(d, max(abs(z - 2.06) - 0.10, abs(abs(y) - AY - 0.06) - 0.085, abs(x) - AX - 0.05))                                        # la viga de donde nace el hastial
    # la puerta y la ventana (adelante): el hueco, el marco y su dintel tallado
    if y < -2.0:
        d = max(d, -max(abs(x) - 0.52, z - 1.92, y + 2.0)); d = max(d, -max(abs(x - 1.42) - 0.30, abs(z - 1.30) - 0.30, y + 2.0)); q = y + AY
        d = min(d, max(max(abs(abs(x) - 0.585) - 0.075, abs(q + 0.05) - 0.17), z - 2.05)); d = min(d, max(abs(x) - 0.80, abs(z - 2.03) - 0.105 - 0.03 * math.cos(x * 2.4), abs(q + 0.07) - 0.19) + 0.010 * suave(0.03, 0.0, abs(math.sqrt((abs(x) - 0.36) ** 2 + (z - 2.03) ** 2) - 0.05)))
        d = min(d, max(max(abs(x - 1.42), abs(z - 1.30)) - 0.375, 0.295 - max(abs(x - 1.42), abs(z - 1.30)), abs(q + 0.04) - 0.16)); d = min(d, max(min(abs(x - 1.42), abs(z - 1.30)) - 0.018, max(abs(x - 1.42), abs(z - 1.30)) - 0.30, abs(q - 0.02) - 0.025)); d = min(d, caja(x, y, z, 1.42, -AY - 0.16, 0.90, 0.46, 0.12, 0.030, 0.01))
        d = min(d, caja(x, y, z, 0.0, -AY - 0.42, 0.04, 0.78, 0.36, 0.055, 0.02) + 0.006 * ruido(x * 3, y * 30, 0.0))                 # el escalón
    # el techo: tablas, cabios que asoman por el alero y las dos tablas del hastial que se cruzan arriba
    t = _techo(x, z); d = min(d, max(abs(t - 0.03) - 0.040, abs(y) - AY - 0.62, 1.62 - z)); u = abs(((y + 0.45) / 0.9) % 1.0 - 0.5) * 0.9; d = min(d, max(abs(t + 0.075) - 0.065, u - 0.055, 1.52 - z, abs(y) - AY - 0.5))
    for s in (-1.0, 1.0):
        for m in (-1.0, 1.0): t2 = m * x * 0.7295 + (z - CU) * 0.684; la = -m * x * 0.684 + (z - CU) * 0.7295; d = min(d, max(abs(t2 - 0.03) - 0.115 - 0.05 * suave(0.35, 0.75, la), abs(y - s * (AY + 0.64)) - 0.034, la - 0.78, -la - 3.95))     # (pasan de la cumbrera y terminan en punta)
    d = min(d, caja(x, y, z, 0.0, 0.0, 0.0, AX - 0.06, AY - 0.04, 0.05, 0.005) + 0.012 * suave(0.012, 0.0, abs(((x / 0.24) % 1.0) - 0.5) * -0.24 + 0.12))      # el piso de tablas
    ve = 0.0045 * ruido(x * 3.0, y * 3.0, z * 34) + 0.010 * fbm(x * 1.7, y * 1.7, z * 1.7, 3); return d + ve
@njit(cache=True, fastmath=True)
def casa_nieve(x, y, z):
    t = _techo(x, z) - 0.07; gr = 0.36 + 0.10 * fbm(x * 0.8 + 3, y * 0.8, 0.0, 3) - 0.06 * suave(2.4, 3.1, abs(x)); cu = math.sqrt(x * x + 0.10) - 0.316; t2 = cu * 0.7295 + (z - CU) * 0.684 - 0.07                                   # la cumbre va redonda
    d = max(-t, t2 - gr); b1 = abs(y) - AY - 0.60 - 0.09 * ruido(x * 1.3, 2.0, 0.0); b2 = 1.56 - 0.12 * ruido(y * 1.1, 5.0, abs(x)) - z; h = max(d, b1, b2); r = 0.20; a, b, c = max(d + r, 0.0), max(b1 + r, 0.0), max(b2 + r, 0.0); h = max(h, math.sqrt(a * a + b * b + c * c) - r) if d < 0.4 else h
    # la chimenea y la ventana con su copete
    h = une(h, huevo(x, y, z, -0.95, 1.25, 5.30, 0.42, 0.42, 0.15), 0.05); h = une(h, huevo(x, y, z, 1.42, -AY - 0.17, 0.96, 0.44, 0.13, 0.075), 0.02); h = une(h, huevo(x, y, z, 0.0, -AY - 0.12, 2.17, 0.74, 0.17, 0.075), 0.02)
    return h + 0.010 * fbm(x * 5, y * 5, z * 5, 3)
@njit(cache=True, fastmath=True)
def chimenea(x, y, z):
    X, Y = x + 0.95, y - 1.25; d = max(max(abs(X), abs(Y)) - 0.36 - 0.05 * suave(5.0, 5.16, z), 2.6 - z, z - 5.25); c1, c2, q = celdas(X * 3.4, Y * 3.4, z * 4.6, 5); return d + 0.045 * suave(0.10, 0.0, c2 - c1) - 0.02 + 0.02 * fbm(x * 7, y * 7, z * 7, 3)
@njit(cache=True, fastmath=True)
def puerta(x, y, z):   # la bisagra en x = 0; va de 0 a 1,0
    k = math.floor(x / 0.202); u = abs(x / 0.202 - k - 0.5) * 0.202; d = max(abs(y) - 0.032 - 0.004 * h1(k + 5), abs(x - 0.505) - 0.500, abs(z - 0.965) - 0.945); d += 0.012 * suave(0.007, 0.0, 0.101 - u)
    for q in (0.38, 1.58): d = min(d, max(abs(z - q) - 0.055, abs(x - 0.5) - 0.44, abs(y - 0.052) - 0.024))
    return d + 0.004 * ruido(x * 30, y * 30, z * 2.6)
@njit(cache=True, fastmath=True)
def herraje(x, y, z):
    d = 9.0
    for q in (0.42, 1.54):
        w = 0.030 * (1 - 0.6 * suave(0.45, 0.80, x)); d = min(d, max(abs(y + 0.040) - 0.007, abs(z - q) - w, x - 0.80, -x)); d = min(d, max(abs(y + 0.040) - 0.007, math.sqrt((x - 0.82) ** 2 + (z - q) ** 2) - 0.040, 0.0))
        for i in range(4): d = min(d, bola(x, y, z, 0.10 + 0.19 * i, -0.048, q, 0.012))
    R = math.sqrt((x - 0.88) ** 2 + (z - 0.98) ** 2); return min(d, math.sqrt((R - 0.062) ** 2 + (y + 0.056) ** 2) - 0.0095, max(math.sqrt((x - 0.88) ** 2 + (z - 1.045) ** 2) - 0.026, abs(y + 0.042) - 0.012))
# ------------------------------------------------------------------ el patio: nieve soplada por el viento, amontonada contra la casa, y la senda de la puerta al farol con sus huellas
@njit(cache=True, fastmath=True)
def _senda(x, y):
    m = 9.0; mt = 0.0
    for i in range(24):
        t = i / 23.0; a = 1 - t; px = a * a * 0.02 + 2 * a * t * 0.35 + t * t * (P0 + 0.62); py = a * a * -3.15 + 2 * a * t * -5.1 + t * t * (P1 + 0.30); q = (x - px) ** 2 + (y - py) ** 2
        if q < m: m, mt = q, t
    return math.sqrt(m), mt
P0, P1, T0, T1 = P[0], P[1], T_[0], T_[1]
_t = np.linspace(0, 1, 400); _px = (1 - _t) ** 2 * 0.02 + 2 * (1 - _t) * _t * 0.35 + _t ** 2 * (P[0] + 0.62); _py = (1 - _t) ** 2 * -3.15 + 2 * (1 - _t) * _t * -5.1 + _t ** 2 * (P[1] + 0.30); _l = np.concatenate([[0], np.cumsum(np.hypot(np.diff(_px), np.diff(_py)))])
_H = []
for _v, _of in ((0, 0.0), (1, 0.33)):                                                                                              # (de ida y de vuelta)
    for _k in range(int(_l[-1] / 0.31)):
        _s = 0.12 + _k * 0.31 + _of * 0.5; _i = min(398, int(np.searchsorted(_l, _s))); _dx, _dy = _px[_i + 1] - _px[_i], _py[_i + 1] - _py[_i]; _n = math.hypot(_dx, _dy) + 1e-9; _la = (0.10 if _k % 2 else -0.10) + (0.20 if _v else 0.0) + 0.03 * h1(_k + _v * 50); _H.append((_px[_i] - _dy / _n * _la, _py[_i] + _dx / _n * _la, math.atan2(_dy, _dx) + 0.25 * (h1(_k + 9 + _v * 31) - 0.5) + (math.pi if _v else 0.0), 0.055 + 0.03 * h1(_k + 77)))
HU = np.array(_H)
@njit(cache=True, fastmath=True)
def alto(x, y):
    h = 0.10 * fbm(x * 0.22, y * 0.22, 1.0, 3) + 0.030 * math.sin((x * 0.75 + y * 0.42) * 2.1 + 2.2 * ruido(x * 0.35, y * 0.35, 3.0)) * suave(-0.2, 0.5, ruido(x * 0.3 + 5, y * 0.3, 7.0)) + 0.016 * fbm(x * 2.1, y * 2.1, 2.0, 3)
    dx, dy = max(abs(x) - AX - 0.15, 0.0), max(abs(y) - AY - 0.15, 0.0); q = math.sqrt(dx * dx + dy * dy); den = 1.0 if dx <= 0 and dy <= 0 else 0.0; pu = suave(1.35, 0.55, abs(x)) * suave(-2.0, -2.6, y); h += (0.40 + 0.25 * ruido(x * 0.8, y * 0.8, 11.0)) * math.exp(-q * 1.5) * (1 - 0.96 * pu); h -= den * 0.55
    d, t = _senda(x, y); h -= 0.085 * suave(0.55, 0.18, d + 0.10 * ruido(x * 2.6, y * 2.6, 5.0)); h += 0.030 * suave(0.80, 0.55, d) * suave(0.35, 0.55, d) * (0.5 + ruido(x * 5, y * 5, 6.0))
    for i in range(HU.shape[0]):
        w = HU[i]; u, v = x - w[0], y - w[1]
        if u * u + v * v > 0.09: continue
        c, s = math.cos(w[2]), math.sin(w[2]); a, b = (u * c + v * s) / 0.150, (v * c - u * s) / 0.062; b *= 1 + 0.25 * suave(0.3, -0.6, a); r = math.sqrt(a * a + b * b); h += -w[3] * suave(1.10, 0.62, r) + 0.016 * suave(0.95, 1.18, r) * suave(1.75, 1.25, r)
    r = math.sqrt((x - P0) ** 2 + (y - P1) ** 2); h += 0.11 * math.exp(-(r / 0.30) ** 2) - 0.03 * math.exp(-((r - 0.5) / 0.2) ** 2); r = math.sqrt(((x - T0) * 0.72) ** 2 + ((y - T1) * 1.15) ** 2); h += 0.16 * math.exp(-(r / 0.95) ** 2)
    R = math.sqrt((x + 1) ** 2 + (y + 3) ** 2); return h + 1.6 * suave(13, 30, R) * (0.4 + 0.9 * (ruido(x * 0.12, y * 0.12, 1.0) + 0.5))
@njit(cache=True)
def _malla_alto(X, Y, baja):
    Z = np.empty_like(X)
    for i in range(X.shape[0]):
        for j in range(X.shape[1]): Z[i, j] = alto(X[i, j], Y[i, j]) - baja
    return Z
def campo(cx, cy, fino, lejos, n, baja=0.0, extra=None):
    """Un suelo por alturas: la grilla va apretada en el medio y se abre hacia afuera."""
    s = np.linspace(-1, 1, n); w = fino * n * 0.5 * s + (lejos - fino * n * 0.5) * np.sign(s) * np.abs(s) ** 3.2; X, Y = np.meshgrid(cx + w, cy + w, indexing='ij'); Z = _malla_alto(X, Y, baja)
    if extra is not None: Z = extra(X, Y, Z)
    V = np.stack([X, Y, Z], 2).reshape(-1, 3); gx, gy = np.gradient(Z, axis=0) / np.gradient(X, axis=0), np.gradient(Z, axis=1) / np.gradient(Y, axis=1); N = np.stack([-gx, -gy, np.ones_like(Z)], 2).reshape(-1, 3); N /= np.linalg.norm(N, axis=1, keepdims=True)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(n - 1), indexing='ij'); a = (i * n + j).ravel(); T = np.concatenate([np.stack([a, a + n, a + n + 1], 1), np.stack([a, a + n + 1, a + 1], 1)]).astype(np.int32); return V, N, T
# ------------------------------------------------------------------ el pino cargado: ramas que caen, agujas y la nieve encima
def pino(sem=4, H=7.6):
    r = np.random.default_rng(sem); tr = [tubo([[0.05 * math.sin(t * 5), 0.04 * math.cos(t * 4), -0.3 + t * (H + 0.2)] for t in np.linspace(0, 1, 16)], np.linspace(0.17, 0.012, 16), 8)]; V, N, F, U, NI = [], [], [], [], []
    z = 0.95; k = 0
    while z < H - 0.25:
        q = (z - 0.95) / (H - 1.2); L0 = (1.95 * (1 - q) ** 0.82 + 0.14); m = 7 if q < 0.6 else 5
        for i in range(m):
            a = (i + 0.5 * (k % 2)) / m * 6.283 + r.normal(0, 0.16); L = L0 * r.uniform(0.78, 1.12); d = np.array([math.cos(a), math.sin(a), 0.0]); lado = np.array([-d[1], d[0], 0.0]); cae = 0.30 + 0.32 * (1 - q); z0 = z + r.uniform(-0.09, 0.09)
            c = lambda t: d * (L * t) + np.array([0.0, 0.0, z0 - L * (0.12 * t + cae * t * t * 0.72) + L * 0.10 * t ** 4]); tr.append(tubo([c(t) for t in np.linspace(0, 1, 6)], np.linspace(0.028, 0.006, 6) * (0.6 + 0.6 * (1 - q)), 5))
            n = max(4, int(L / 0.115))
            for j in range(n):
                t = (j + 0.8) / n; p = c(t); an = L * 0.34 * (1 - t * 0.72) + 0.05
                for s in (-1.0, 1.0):
                    e_ = d * 0.62 + lado * s * 0.80 + np.array([0, 0, -0.34 - 0.2 * t]); e_ /= np.linalg.norm(e_)                    # la ramita: agujas a los dos lados
                    for g in range(4):
                        o = p + e_ * an * (g + 0.4) / 4.2 + r.normal(0, 0.012, 3); u = e_ + r.normal(0, 0.30, 3) + d * 0.25; u /= np.linalg.norm(u); w = np.cross(u, [0.2, 0.3, 1.0]); w /= np.linalg.norm(w); nn = np.cross(w, u); la = 0.145 * r.uniform(0.7, 1.25); aw = 0.021; b = len(V)
                        for v_, uu in ((o, (0, 0.5)), (o + u * la * 0.4 + w * aw, (0.4, 1)), (o + u * la, (1, 0.5)), (o + u * la * 0.4 - w * aw, (0.4, 0))): V.append(v_); N.append(nn if nn[2] > 0 else -nn); U.append(uu)
                        F += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
            for t in (0.30, 0.58, 0.84):
                if r.uniform() < 0.86: p = c(t); s = L * (0.20 - 0.07 * t) * r.uniform(0.8, 1.25); NI.append((p[0], p[1], p[2] + 0.030, s * 0.98, s * 0.62, 0.050 + 0.10 * s, a))
        z += 0.34 * (1.05 - 0.45 * q); k += 1
    NI.append((0, 0, H - 0.12, 0.05, 0.05, 0.16, 0)); return tr, (np.array(V), np.array(N), np.array(F, np.int32), np.array(U)), np.array(NI)
@njit(cache=True, fastmath=True)
def _copos(x, y, z, NI):
    d = 9.0
    for i in range(NI.shape[0]):
        n = NI[i]; u, v, w = x - n[0], y - n[1], z - n[2]
        if u * u + v * v + w * w > (n[3] + d + 0.12) ** 2: continue
        c, s = math.cos(n[6]), math.sin(n[6]); a, b = u * c + v * s, v * c - u * s; w += a * 0.42 / max(n[3], 0.05) * n[3] * 0.9; d = une(d, huevo(a, b, w, 0, 0, 0, n[3], n[4], n[5]), 0.05)
    return d + 0.012 * fbm(x * 7, y * 7, z * 7, 2)
# ------------------------------------------------------------------ el túmulo: piedra sobre piedra, la tabla con su nombre y la nieve que lo tapa
@njit(cache=True, fastmath=True)
def _loma(x, y, z): return huevo(x, y, z, 0, 0, -0.08, 1.24, 0.66, 0.62)
@njit(cache=True, fastmath=True)
def tumulo(x, y, z):
    d = _loma(x, y, z) + 0.10; c1, c2, q = celdas(x * 3.1, y * 3.1, z * 3.6 + 3, 8); g = suave(0.0, 0.46, c2 - c1); d -= 0.118 * g * (0.80 + 0.4 * h1(q % 97)); d += 0.014 * fbm(x * 6, y * 6, z * 6, 4); return max(d, -z - 0.25)
@njit(cache=True, fastmath=True)
def lapida(x, y, z):                                                                                                               # la tabla, clavada en la cabecera
    X, Y = x + 1.28, y; d = max(abs(X + 0.05 * (z - 0.4)) - 0.034, abs(Y) - 0.155 - 0.02 * math.sin(z * 3), z - 1.02 - 0.10 * math.cos(Y * 11) - 0.03 * ruido(Y * 9, 1, 1), -z - 0.3); ru = 9.0
    for i in range(5):                                                                                                             # sus runas: palo y rama
        zz = 0.86 - i * 0.115; ru = min(ru, max(abs(Y - 0.012 * (i % 2)) - 0.007, abs(z - zz) - 0.044)); s = 1.0 if h1(i + 2) > 0.45 else -1.0; ru = min(ru, max(abs((z - zz - 0.012) - s * Y * 0.8) - 0.008, abs(Y - s * 0.030) - 0.030))
    return quita(d, max(ru, 0.020 - X), 0.004) + 0.004 * ruido(x * 22, y * 26, z * 3)
@njit(cache=True, fastmath=True)
def tumulo_nieve(x, y, z): return max(_loma(x, y, z) - 0.110 - 0.05 * fbm(x * 1.6, y * 1.6, 4.0, 3), -z - 0.05, -(_loma(x, y, z) + 0.06)) + 0.007 * fbm(x * 6, y * 6, z * 6, 3)
@njit(cache=True, fastmath=True)
def poste(x, y, z):                                                                                                                # el poste del farol: clavado algo torcido, con su brazo y su tornapunta
    X = x - 0.03 * (z - 1.0) * 0.6; d = max(max(abs(X), abs(y)) - 0.062 + 0.012 * suave(0.05, 0.062, min(abs(X), abs(y))), z - 2.42, -z - 0.5); d = min(d, caja(x, y, z, 0.27, 0, 2.27, 0.36, 0.040, 0.042, 0.008)); d = une(d, hueso(x, y, z, 0.05, 0, 1.86, 0.42, 0, 2.24, 0.032, 0.030), 0.01); d = min(d, max(max(abs(X), abs(y)) - 0.085, abs(z - 2.44) - 0.028)); return d + 0.005 * ruido(x * 26, y * 26, z * 2.4) + 0.006 * fbm(x * 4, y * 4, z * 4, 2)
@njit(cache=True, fastmath=True)
def poste_nieve(x, y, z): return min(huevo(x, y, z, 0.05, 0, 2.50, 0.125, 0.115, 0.070), huevo(x, y, z, 0.36, 0, 2.325, 0.27, 0.055, 0.042)) + 0.007 * ruido(x * 12, y * 12, z * 12)

def entera(V, N, F, minimo=400):
    """Saca los pedacitos que quedaron flotando."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    m = len(V); k, l = connected_components(coo_matrix((np.ones(len(F) * 3), (F.ravel(), np.roll(F, 1, 1).ravel())), shape=(m, m)), directed=False); c = np.bincount(l, minlength=k); ok = c[l] >= minimo; ix = np.cumsum(ok) - 1; return V[ok], N[ok], ix[F[ok[F[:, 0]]]].astype(np.int32)
def hacer(n):
    if n == 'casa':
        V, N, F = malla_sdf(casa_madera, ((-3.05, -3.58, -0.05), (3.05, 3.58, 5.25)), 0.0225, 150000, L=1.4); fr = np.abs(N[:, 1]) > np.abs(N[:, 0]); alt = V[:, 2] > 2.02; te = np.abs(np.abs(V[:, 0]) * 0.7295 + (V[:, 2] - CU) * 0.684) < 0.16
        uv = np.where(alt[:, None] & fr[:, None], V[:, [2, 0]], np.where(fr[:, None], V[:, [0, 2]], V[:, [1, 2]])); uv = np.where(te[:, None], np.stack([V[:, 2] * 1.4, V[:, 1]], 1), uv); A, B, C = malla_sdf(casa_nieve, ((-3.25, -3.75, 0.80), (3.25, 3.75, 5.55)), 0.034, 46000); D, E, G = malla_sdf(chimenea, ((-1.5, 0.7, 2.6), (-0.4, 1.8, 5.35)), 0.020, 15000)
        r = np.random.default_rng(9); S = []
        for s in (-1, 1):                                                                                                            # los carámbanos del alero, por manojos
            y = -3.3
            while y < 3.3:
                y += r.uniform(0.05, 0.16) + (0.45 if r.uniform() < 0.09 else 0); L = 0.10 + 0.55 * r.uniform() ** 2.2; x = s * (2.70 + r.uniform(-0.03, 0.03)); S.append(tubo([[x + 0.006 * math.sin(t * 9 + y), y, 1.62 - L * t] for t in np.linspace(0, 1, 7)], 0.020 * (0.6 + L) * np.linspace(1, 0.08, 7) ** 0.8, 6))
        a, b, c, u = junta(S); w = 0.29; vi = np.array([[1.42 - w, -AY + 0.03, 1.30 - w], [1.42 + w, -AY + 0.03, 1.30 - w], [1.42 + w, -AY + 0.03, 1.30 + w], [1.42 - w, -AY + 0.03, 1.30 + w]]); den = np.array([[-1.25, -1.05, 0.0], [1.25, -1.05, 0.0], [1.25, -1.05, 2.3], [-1.25, -1.05, 2.3]])
        luz = Pieza('lumbre', np.concatenate([vi, den]), np.tile([[0.0, -1.0, 0.0]], (8, 1)), np.array([[0, 1, 2], [0, 2, 3], [4, 5, 6], [4, 6, 7]], np.int32), 15, uv=np.array([[0, 0], [1, 0], [1, 1], [0, 1], [2, 0], [3, 0], [3, 1], [2, 1]], float), calor=np.ones(8))
        return [Pieza('madera', V, N, F, 1, uv=uv), Pieza('nieve', A, B, C, 4, uv=A[:, :2]), Pieza('chimenea', D, E, G, 0, uv=D[:, [0, 2]]), Pieza('hielo', a, b, c, 5, uv=u), luz]
    if n == 'puerta': V, N, F = malla_sdf(puerta, ((-0.03, -0.06, -0.02), (1.04, 0.10, 1.95)), 0.0095, 16000); A, B, C = malla_sdf(herraje, ((-0.03, -0.08, 0.30), (0.98, -0.02, 1.66)), 0.0060, 9000); return [Pieza('tablas', V, N, F, 1, uv=V[:, [2, 0]]), Pieza('hierro', A, B, C, 3, uv=A[:, [0, 2]])]
    if n == 'patio':
        V, N, F = campo(-1.1, -5.6, 0.043, 34.0, 250)
        def hoyo(X, Y, Z): return Z - 0.075 - 0.03 * np.vectorize(lambda a, b: fbm(a * 3, b * 3, 5.0, 3))(X, Y)
        A, B, C = campo(T_[0], T_[1], 0.040, 2.9, 110, 0.0, hoyo); return [Pieza('nieve', V, N, F, 4, uv=V[:, :2]), Pieza('tierra', A, B, C, 16, uv=A[:, :2])]
    if n == 'pino':
        tr, ag, ni = pino(); a, b, c, u = junta(tr); H = Pieza('agujas', *ag[:3], 11, uv=ag[3]); H.sueltos = 2; A, B, C = malla_sdf(lambda *_: 0, ((0, 0, 0), (1, 1, 1)), 1) if False else malla_ni(ni); return [Pieza('ramas', a, b, c, 8, uv=u), H, Pieza('nieve', A, B, C, 4, uv=A[:, :2])]
    if n == 'tumulo':
        V, N, F = entera(*malla_sdf(tumulo, ((-1.5, -0.95, -0.2), (1.5, 0.95, 0.72)), 0.0125, 52000)); A, B, C = malla_sdf(lapida, ((-1.42, -0.22, -0.2), (-1.12, 0.22, 1.18)), 0.0070, 11000); D, E, G = entera(*malla_sdf(tumulo_nieve, ((-1.6, -1.0, -0.06), (1.6, 1.0, 0.80)), 0.016, 30000)); return [Pieza('piedras', V, N, F, 0, uv=V[:, :2]), Pieza('tabla', A, B, C, 1, uv=A[:, [2, 1]]), Pieza('nieve', D, E, G, 4, uv=D[:, :2])]
    if n == 'poste': V, N, F = malla_sdf(poste, ((-0.16, -0.14, -0.4), (0.70, 0.14, 2.56)), 0.0095, 15000); A, B, C = malla_sdf(poste_nieve, ((-0.12, -0.14, 2.24), (0.70, 0.14, 2.62)), 0.0085, 6000); return [Pieza('palo', V, N, F, 1, uv=np.where((V[:, 0:1] > 0.12) & (V[:, 2:3] > 2.2), np.stack([V[:, 0], V[:, 2] + V[:, 1]], 1), np.stack([V[:, 2], V[:, 0] + V[:, 1]], 1))), Pieza('nieve', A, B, C, 4, uv=A[:, :2])]
    if n == 'pajuela': a, b, c, u = tubo([[t * 0.46, 0.010 * math.sin(t * 5), 0.012 * math.sin(t * 3)] for t in np.linspace(0, 1, 14)], np.linspace(0.0085, 0.0060, 14), 7); return [Pieza('pajuela', a, b, c, 1, uv=u)]
    raise SystemExit('no conozco ' + n)
_NI = np.zeros((1, 7))
def malla_ni(NI):
    """La nieve de las ramas: el campo necesita la lista de copos, que numba toma como dato global."""
    global _NI; _NI = NI
    src = njit(cache=False, fastmath=True)(_hace_campo(NI)); return malla_sdf(src, ((-2.6, -2.6, 0.0), (2.6, 2.6, 7.95)), 0.040, 15000)
def _hace_campo(NI):
    D = NI.copy()
    def campo_(x, y, z): return _copos(x, y, z, D)
    return campo_
e_hacer = e.hacer
e.hacer = lambda n: hacer(n[3:]) if n.startswith('v4_') else e_hacer(n)
VISTAS = {'casa': ((3.6, -10.5, 2.2), (0, 0, 2.2)), 'puerta': ((0.9, -2.6, 1.3), (0.5, 0, 0.95)), 'patio': ((3.0, -12.5, 3.4), (-1.6, -4.5, 0.0)), 'pino': ((0.8, -11.5, 2.6), (0, 0, 3.6)), 'tumulo': ((1.4, -3.4, 1.6), (0, 0, 0.3)), 'poste': ((1.2, -4.2, 1.8), (0.1, 0, 1.4)), 'pajuela': ((0.2, -0.8, 0.2), (0.2, 0, 0))}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = e.guardar('v4_' + n); print(n, sum(len(p.V) for p in L), flush=True)
        if len(sys.argv) > 2: e.foto(L, 'v4_' + n, *VISTAS[n])
