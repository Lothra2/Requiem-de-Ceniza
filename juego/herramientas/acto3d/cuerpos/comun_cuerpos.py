"""Lo común de los enemigos humanoides del acto 1 en 3D (28 dic 2026): el taller de siempre (../../forja3d) más lo que pide un cuerpo del juego (.c3d, ver src/mundo3d/FORMATO.md).

Acá todo va en el sentido del archivo: metros, Y arriba, mira a +Z, su izquierda es +X. El taller y Blender trabajan con Z arriba: `a_bl` y `de_bl` traducen en la puerta.
"""
import os, sys, math, json, struct, time, heapq
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(f'{AQUI}/../../..')          # .../juego
TMP = os.environ.get('TMP3D', '/tmp/claude-0/-home-user/84e57615-231a-5153-a2c5-888b23959ce6/scratchpad/acto3d/enemigos')
os.makedirs(TMP, exist_ok=True); os.environ.setdefault('NUMBA_NUM_THREADS', '2'); os.environ.setdefault('NUMBA_CACHE_DIR', f'{TMP}/numba')
sys.path.insert(0, f'{RAIZ}/herramientas/forja3d'); sys.path.insert(0, AQUI)
import numpy as np
from numba import njit, prange
import forja as f
f.CACHE = f'{TMP}/cache'
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas
import clips_ual as cu
from clips_ual import qmul, qinv, qrot, qeje, qmat, qnor, qentre, qslerp

a_bl = lambda V: np.asarray(V, float)[..., [0, 2, 1]] * np.array([1, -1, 1.0])
de_bl = lambda V: np.asarray(V, float)[..., [0, 2, 1]] * np.array([1, 1, -1.0])
u_ = lambda v: np.asarray(v, float) / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)

def sm(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- mirar: la cámara del juego (ortográfica, 30° sobre el piso, mira a (-1, -0.8165, -1)) y un pintor chico con sombra
PXM = 22.627 * 2.19                                                                                    # puntos del dibujo por metro
_F = u_(np.array([-1, -0.8165, -1.0])); _R = u_(np.cross(_F, [0, 1.0, 0])); _U = np.cross(_R, _F)
def _luz(r, u, a): return u_(_R * r + np.array([0, 1.0, 0]) * u + np.array([_F[0], 0, _F[2]]) * a)       # r a la derecha de la pantalla, u arriba, a alejándose de la cámara
NOCHE = dict(clave=(_luz(-0.75, 0.95, -0.35), (0.95, 1.08, 1.35), 1.25), canto=(_luz(-0.55, 0.62, 1.0), (0.55, 0.78, 1.25), 1.9), heroe=((1.5, 1.35, 1.1), (1.35, 0.80, 0.40), 2.1), cielo=(0.150, 0.190, 0.265), piso=(0.050, 0.060, 0.058), fondo=(0.030, 0.038, 0.046))
DIA = dict(clave=(_luz(-0.75, 0.95, -0.45), (1.25, 1.18, 1.08), 1.9), canto=(_luz(0.7, 0.5, 1.0), (0.55, 0.70, 1.0), 1.1), heroe=((1.5, 1.35, 1.1), (1.2, 0.85, 0.55), 0.7), cielo=(0.42, 0.45, 0.50), piso=(0.16, 0.15, 0.13), fondo=(0.060, 0.065, 0.072))
@njit(fastmath=True, cache=True)
def _raster(P, T, w, h, Z, I, B, vale):
    for t in range(T.shape[0]):
        if not vale[t]: continue
        a, b, c = T[t, 0], T[t, 1], T[t, 2]; ax, ay, bx, by, cx, cy = P[a, 0], P[a, 1], P[b, 0], P[b, 1], P[c, 0], P[c, 1]; D = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
        if abs(D) < 1e-12: continue
        x0, x1 = max(0, int(math.floor(min(ax, bx, cx) - 0.5))), min(w - 1, int(math.ceil(max(ax, bx, cx)))); y0, y1 = max(0, int(math.floor(min(ay, by, cy) - 0.5))), min(h - 1, int(math.ceil(max(ay, by, cy))))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px, py = x + 0.5, y + 0.5; v = ((px - ax) * (cy - ay) - (py - ay) * (cx - ax)) / D; q = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / D; u = 1 - v - q
                if u < -1e-9 or v < -1e-9 or q < -1e-9: continue
                z = u * P[a, 2] + v * P[b, 2] + q * P[c, 2]
                if z < Z[y, x]: Z[y, x] = z; I[y, x] = t; B[y, x, 0] = v; B[y, x, 1] = q
@njit(cache=True)
def _entierra(V, T, I, B):
    for y in range(I.shape[0]):
        for x in range(I.shape[1]):
            t = I[y, x]
            if t >= 0 and (1 - B[y, x, 0] - B[y, x, 1]) * V[T[t, 0], 1] + B[y, x, 0] * V[T[t, 1], 1] + B[y, x, 1] * V[T[t, 2], 1] < -0.03: I[y, x] = -1
@njit(fastmath=True, cache=True)
def _alumbra(V, N, C, M, T, I, B, S, SP, esc, off, L, kc, K, kk, H, hc, cielo, piso, ojo, O, dos, plano):
    h, w = I.shape
    for y in range(h):
        for x in range(w):
            t = I[y, x]
            if t < 0: continue
            a, b, c = T[t, 0], T[t, 1], T[t, 2]; v, q = B[y, x, 0], B[y, x, 1]; u = 1 - v - q
            p0, p1, p2 = (u * V[a, 0] + v * V[b, 0] + q * V[c, 0]), (u * V[a, 1] + v * V[b, 1] + q * V[c, 1]), (u * V[a, 2] + v * V[b, 2] + q * V[c, 2])
            if plano:
                e0, e1, e2, g0, g1, g2 = V[b, 0] - V[a, 0], V[b, 1] - V[a, 1], V[b, 2] - V[a, 2], V[c, 0] - V[a, 0], V[c, 1] - V[a, 1], V[c, 2] - V[a, 2]; n0, n1, n2 = e1 * g2 - e2 * g1, e2 * g0 - e0 * g2, e0 * g1 - e1 * g0
            else: n0, n1, n2 = (u * N[a, 0] + v * N[b, 0] + q * N[c, 0]), (u * N[a, 1] + v * N[b, 1] + q * N[c, 1]), (u * N[a, 2] + v * N[b, 2] + q * N[c, 2])
            l = math.sqrt(n0 * n0 + n1 * n1 + n2 * n2) + 1e-9; n0, n1, n2 = n0 / l, n1 / l, n2 / l; nv = n0 * ojo[0] + n1 * ojo[1] + n2 * ojo[2]
            if nv < 0 and dos: n0, n1, n2, nv = -n0, -n1, -n2, -nv
            nv = max(nv, 0.03); ao = u * C[a, 3] + v * C[b, 3] + q * C[c, 3]; ru = max(0.08, u * M[a, 0] + v * M[b, 0] + q * M[c, 0]); me = u * M[a, 1] + v * M[b, 1] + q * M[c, 1]; tr = u * M[a, 2] + v * M[b, 2] + q * M[c, 2]; em = u * M[a, 3] + v * M[b, 3] + q * M[c, 3]
            # sombra de la clave
            sx, sy, sz = (SP[0, 0] * p0 + SP[0, 1] * p1 + SP[0, 2] * p2) * esc + off[0], (SP[1, 0] * p0 + SP[1, 1] * p1 + SP[1, 2] * p2) * esc + off[1], SP[2, 0] * p0 + SP[2, 1] * p1 + SP[2, 2] * p2; so = 0.0; nl = n0 * L[0] + n1 * L[1] + n2 * L[2]; sesgo = 0.018 + 0.03 * (1 - max(nl, 0.0))
            for j in range(-1, 2):
                for i in range(-1, 2):
                    X, Y = int(sx + i * 0.8), int(sy + j * 0.8)
                    if 0 <= X < S.shape[1] and 0 <= Y < S.shape[0] and S[Y, X] < sz - sesgo: so += 1.0 / 9
            so = 1 - so
            for k in range(3):
                al = (u * C[a, k] + v * C[b, k] + q * C[c, k]); al = al * al * (0.3 * al + 0.7); df = al * (1 - me); s0 = 0.04 * (1 - me) + al * me; hem = 0.5 + 0.5 * n1; r = df * (cielo[k] * hem + piso[k] * (1 - hem)) * ao * ao
                r += s0 * (cielo[k] * hem + piso[k] * (1 - hem)) * ao * (1.4 - ru) * 0.9
                for m in range(3):
                    if m == 0: lx, ly, lz, cc, at = L[0], L[1], L[2], kc[k], so * (0.55 + 0.45 * ao)
                    elif m == 1: lx, ly, lz, cc, at = K[0], K[1], K[2], kk[k], 0.35 + 0.65 * ao
                    else:
                        dx, dy, dz = H[0] - p0, H[1] - p1, H[2] - p2; dd = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6; lx, ly, lz, cc, at = dx / dd, dy / dd, dz / dd, hc[k], (0.45 + 0.55 * ao) / (1 + 0.30 * dd * dd)
                    d = n0 * lx + n1 * ly + n2 * lz; pasa = tr * max(0.0, -d * 0.6 + 0.25) * 0.8; di = max(d, 0.0); hx, hy, hz = lx + ojo[0], ly + ojo[1], lz + ojo[2]; hl = math.sqrt(hx * hx + hy * hy + hz * hz) + 1e-9; nh = max(0.0, (n0 * hx + n1 * hy + n2 * hz) / hl); vh = max(0.0, (ojo[0] * hx + ojo[1] * hy + ojo[2] * hz) / hl)
                    a2 = ru ** 4; g = a2 / (3.1416 * ((nh * nh * (a2 - 1) + 1) ** 2) + 1e-9); fr = s0 + (1 - s0) * (1 - vh) ** 5; r += cc * at * (df * (di + pasa) + min(4.0, g * fr * 0.25 / max(0.10, (di + 0.1) * (nv + 0.1) * 4) * di * 3.0))
                r += al * em * 6.0; O[y, x, k] = r
def pinta(V, N, C, M, T, rumbo=0.0, esc=1, tam=None, pie=None, luz=None, vale=None, dos=True, plano=False, piso=True, expo=1.0, ss=1, bruto=False):
    """El cuerpo como sale en el juego. V, N en metros; C (n x 4) y M (n x 4) de 0 a 1; `rumbo` en grados (0: mira a +Z); `esc` puntos por punto del dibujo; tam (ancho, alto) en puntos del dibujo; pie: dónde caen los pies."""
    luz = luz or NOCHE; tam = tam or (96, 112); e = esc * ss; w, h = int(tam[0] * e), int(tam[1] * e); pie = pie or (tam[0] / 2, tam[1] * 0.80); a = rumbo * math.pi / 180; R = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    V = V @ R.T; N = N @ R.T; P = np.stack([(V @ _R) * PXM * e + pie[0] * e, -(V @ _U) * PXM * e + pie[1] * e, V @ _F], 1); Z = np.full((h, w), 1e9); I = np.full((h, w), -1, np.int32); B = np.zeros((h, w, 2)); vale = np.ones(len(T), np.bool_) if vale is None else np.asarray(vale, np.bool_); T = np.asarray(T, np.int32); _raster(P, T, w, h, Z, I, B, vale); _entierra(V, T, I, B)
    L = luz['clave'][0]; ax = u_(np.cross(L, [0, 1.0, 0.01])); ay = np.cross(ax, L); SP = np.stack([ax, ay, -L]); q = V @ SP.T; se = 70.0 * min(4, max(1, e / 2)); lo = q[:, :2].min(0) - 0.05; sw = np.ceil((q[:, :2].max(0) + 0.05 - lo) * se).astype(int) + 2; Q = np.stack([(q[:, 0] - lo[0]) * se, (q[:, 1] - lo[1]) * se, q[:, 2]], 1); S = np.full((sw[1], sw[0]), 1e9); _raster(Q, T, sw[0], sw[1], S, np.zeros((sw[1], sw[0]), np.int32), np.zeros((sw[1], sw[0], 2)), vale); off = -lo * se
    O = np.empty((h, w, 3)); O[:] = luz['fondo']
    if piso:                                                                                           # la sombra en el piso, para ver dónde pisa
        yy, xx = np.mgrid[0:h, 0:w]; X = (xx + 0.5 - pie[0] * e) / (PXM * e); Y = -(yy + 0.5 - pie[1] * e) / (PXM * e); G0 = X[..., None] * _R + Y[..., None] * _U; k = -G0[..., 1] / _F[1]; G0 = G0 + k[..., None] * _F; g = G0 @ SP.T; sx = (g[..., 0] * se + off[0]).astype(int); sy = (g[..., 1] * se + off[1]).astype(int); ok = (sx >= 0) & (sy >= 0) & (sx < sw[0]) & (sy < sw[1]); som = np.zeros((h, w), bool); som[ok] = S[sy[ok], sx[ok]] < g[..., 2][ok] - 0.02; O[som] *= 0.42
    _alumbra(V, N, C, M, T, I, B, S, SP, se, off, L, np.array(luz['clave'][1]) * luz['clave'][2], luz['canto'][0], np.array(luz['canto'][1]) * luz['canto'][2], _R * luz['heroe'][0][0] + np.array([0, luz['heroe'][0][1], 0]) - np.array([_F[0], 0, _F[2]]) * luz['heroe'][0][2], np.array(luz['heroe'][1]) * luz['heroe'][2], np.array(luz['cielo']), np.array(luz['piso']), -_F, O, dos, plano)
    if ss > 1: O = O.reshape(h // ss, ss, w // ss, ss, 3).mean((1, 3)); I = I[ss // 2::ss, ss // 2::ss]
    x = O * expo * 1.15; O = np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1) ** (1 / 2.2); O = (O * 255 + 0.5).astype(np.uint8); return (O, I) if bruto else O
# la misma cuenta que hace el juego (src/mundo3d/luz.ts y materia.ts): luna de costado con sombra, cielo, filo de la noche en los cuerpos, lluvia que moja lo que mira arriba, contorno y pocos colores con trama
JUEGO = dict(luna=(u_([-0.72, 0.78, 0.18]), (0.62, 0.86, 1.18)), cielo=(0.105, 0.150, 0.200), suelo=(0.045, 0.045, 0.050), exp=1.25, moja=0.8, fuegos=(), fondo=(0.0135, 0.0190, 0.0185))
FUEGO = {**JUEGO, 'fuegos': (((2.2, 1.5, 0.9), (2.6, 1.25, 0.42), 3.6),)}                             # un fuego cerca: lugar en la pantalla (derecha, arriba, hacia la cámara, en metros), color y alcance en metros
_B4 = (np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5.0]) + 0.5) / 16
@njit(fastmath=True, cache=True)
def _juego(V, N, C, M, T, I, B, Z, S, SP, se, off, L, lc, cielo, suelo, moja, FP, FC, FR, ojo, O):
    h, w = I.shape; hl = np.array([L[0], L[1] + 0.4, L[2]]); hl /= math.sqrt((hl ** 2).sum())
    for y in range(h):
        for x in range(w):
            t = I[y, x]
            if t < 0: continue
            a, b, c = T[t, 0], T[t, 1], T[t, 2]; v, q = B[y, x, 0], B[y, x, 1]; u = 1 - v - q; p0, p1, p2 = (u * V[a, 0] + v * V[b, 0] + q * V[c, 0]), (u * V[a, 1] + v * V[b, 1] + q * V[c, 1]), (u * V[a, 2] + v * V[b, 2] + q * V[c, 2])
            n0, n1, n2 = (u * N[a, 0] + v * N[b, 0] + q * N[c, 0]), (u * N[a, 1] + v * N[b, 1] + q * N[c, 1]), (u * N[a, 2] + v * N[b, 2] + q * N[c, 2]); l = math.sqrt(n0 * n0 + n1 * n1 + n2 * n2) + 1e-9; n0, n1, n2 = n0 / l, n1 / l, n2 / l
            e0, e1, e2, g0, g1, g2 = V[b, 0] - V[a, 0], V[b, 1] - V[a, 1], V[b, 2] - V[a, 2], V[c, 0] - V[a, 0], V[c, 1] - V[a, 1], V[c, 2] - V[a, 2]; rev = ((e1 * g2 - e2 * g1) * ojo[0] + (e2 * g0 - e0 * g2) * ojo[1] + (e0 * g1 - e1 * g0) * ojo[2]) < 0
            if rev: n0, n1, n2 = -n0, -n1, -n2
            ao = u * C[a, 3] + v * C[b, 3] + q * C[c, 3]; asp = u * M[a, 0] + v * M[b, 0] + q * M[c, 0]; me = u * M[a, 1] + v * M[b, 1] + q * M[c, 1]; pasa = u * M[a, 2] + v * M[b, 2] + q * M[c, 2]; em = u * M[a, 3] + v * M[b, 3] + q * M[c, 3]; k0 = min(1.0, max(0.0, (n1 + 0.2) / 0.9)); mo = moja * (1 - me) * (0.45 + 0.55 * k0 * k0 * (3 - 2 * k0)); os = 1 - 0.3 * mo * asp; asp = asp + (asp * 0.42 + 0.05 - asp) * mo * 0.8; asp = min(1.0, max(0.06, asp)); al = max(asp * asp, 0.012)
            if rev: ao *= 0.6; os *= 0.5
            sx, sy, sz = (SP[0, 0] * p0 + SP[0, 1] * p1 + SP[0, 2] * p2) * se + off[0], (SP[1, 0] * p0 + SP[1, 1] * p1 + SP[1, 2] * p2) * se + off[1], SP[2, 0] * p0 + SP[2, 1] * p1 + SP[2, 2] * p2; nl = n0 * L[0] + n1 * L[1] + n2 * L[2]; so = 0.0; sesgo = 0.014 + 0.03 * (1 - max(nl, 0.0))
            for j in range(-1, 2):
                for i in range(-1, 2):
                    X, Y = int(sx + i * 0.7), int(sy + j * 0.7)
                    if 0 <= X < S.shape[1] and 0 <= Y < S.shape[0] and S[Y, X] < sz - sesgo: so += 1.0 / 9
            so = 1 - so; nv = max(0.0, n0 * ojo[0] + n1 * ojo[1] + n2 * ojo[2]); hem = n1 * 0.5 + 0.5; fi = (1 - nv) ** 2.6; q0 = min(1.0, max(0.0, (n0 * hl[0] + n1 * hl[1] + n2 * hl[2] + 0.35) / 0.85)); fi *= q0 * q0 * (3 - 2 * q0)
            for k in range(3):
                cc = (u * C[a, k] + v * C[b, k] + q * C[c, k]) * os; cc = cc * cc * (cc * 0.305306 + 0.682171) + cc * 0.012523; f0 = 0.035 + (cc - 0.035) * me; dif = cc * (1 - me); E = (suelo[k] + (cielo[k] - suelo[k]) * hem) * ao; Sp = 0.0
                for m in range(1 + len(FR)):
                    if m == 0: lx, ly, lz, lk, som, od = L[0], L[1], L[2], lc[k], so, 1 + (ao - 1) * 0.35
                    else:
                        dx, dy, dz = FP[m - 1, 0] - p0, FP[m - 1, 1] - p1, FP[m - 1, 2] - p2; dd = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6
                        if dd > FR[m - 1]: continue
                        lx, ly, lz = dx / dd, dy / dd, dz / dd; ca = 1 - dd / FR[m - 1]; som = ca * ca * (3 - 2 * ca) / (1 + dd * dd * 0.6); lk = FC[m - 1, k]; od = 0.4 + 0.6 * ao
                    nl = n0 * lx + n1 * ly + n2 * lz; E += lk * (max(nl, 0.0) + pasa * max(-nl * 0.5 + 0.15, 0.0)) * som * od
                    if nl > 0: hx, hy, hz = lx + ojo[0], ly + ojo[1], lz + ojo[2]; hh = math.sqrt(hx * hx + hy * hy + hz * hz) + 1e-9; nh = max(0.0, (n0 * hx + n1 * hy + n2 * hz) / hh); vh = max(0.0, (ojo[0] * hx + ojo[1] * hy + ojo[2] * hz) / hh); a2 = al * al; g = a2 / (3.14159 * (nh * nh * (a2 - 1) + 1) ** 2 + 1e-5); Sp += lk * som * nl * min(g * 0.25, 5.0) * (f0 + (1 - f0) * (1 - vh) ** 5)
                O[y, x, k] = dif * E + Sp * (1 + me) + cc * em * 7 + (lc[k] * 0.22 + cielo[k] * 0.5) * fi * (cc * 0.6 + 0.16)
def juega(V, N, C, M, T, rumbo=0.0, esc=1, tam=(96, 112), pie=None, luz=None, vale=None, trama=True, contorno=True, fina=1):
    """Como sale en el juego de verdad, punto por punto. `esc` > 1 lo pinta con puntos más chicos (para ver de cerca); `fina` junta muestras."""
    luz = luz or JUEGO; e = esc * fina; w, h = int(tam[0] * e), int(tam[1] * e); pie = pie or (tam[0] / 2, tam[1] * 0.80); a = rumbo * math.pi / 180; R = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]); V = V @ R.T; N = N @ R.T; T = np.asarray(T, np.int32); vale = np.ones(len(T), np.bool_) if vale is None else np.asarray(vale, np.bool_)
    P = np.stack([(V @ _R) * PXM * e + pie[0] * e, -(V @ _U) * PXM * e + pie[1] * e, V @ _F], 1); Z = np.full((h, w), 1e9); I = np.full((h, w), -1, np.int32); B = np.zeros((h, w, 2)); _raster(P, T, w, h, Z, I, B, vale); _entierra(V, T, I, B)
    L = luz['luna'][0]; ax = u_(np.cross(L, [0, 1.0, 0.01])); SP = np.stack([ax, np.cross(ax, L), -L]); q = V @ SP.T; se = 70.0 * min(4, max(1, e / 2)); us = np.unique(T[vale]); lo = q[us, :2].min(0) - 0.05; sw = np.ceil((q[us, :2].max(0) + 0.05 - lo) * se).astype(int) + 2; S = np.full((sw[1], sw[0]), 1e9); _raster(np.stack([(q[:, 0] - lo[0]) * se, (q[:, 1] - lo[1]) * se, q[:, 2]], 1), T, sw[0], sw[1], S, np.zeros((sw[1], sw[0]), np.int32), np.zeros((sw[1], sw[0], 2)), vale); off = -lo * se
    yy, xx = np.mgrid[0:h, 0:w]; G0 = ((xx + 0.5 - pie[0] * e) / (PXM * e))[..., None] * _R - ((yy + 0.5 - pie[1] * e) / (PXM * e))[..., None] * _U; k = -G0[..., 1] / _F[1]; G0 = G0 + k[..., None] * _F; zp = k; pi = np.array(luz['fondo']); O = np.empty((h, w, 3)); gr = 1 + 0.35 * np.sin(np.floor(G0[..., 0] * 9) * 12.9 + np.floor(G0[..., 2] * 9) * 78.2) * 0.5
    g = G0 @ SP.T; sx, sy = (g[..., 0] * se + off[0]).astype(int), (g[..., 1] * se + off[1]).astype(int); ok = (sx >= 0) & (sy >= 0) & (sx < sw[0]) & (sy < sw[1]); som = np.ones((h, w)); som[ok] = np.where(S[sy[ok], sx[ok]] < g[..., 2][ok] - 0.02, 0.0, 1.0); al = pi[None, None] * gr[..., None]; O[:] = al * (np.array(luz['cielo']) + np.array(luz['luna'][1]) * 0.72 * som[..., None])
    F = luz['fuegos']; FP = np.array([_R * p[0] + np.array([0, p[1], 0]) + np.array([0.7071, 0, 0.7071]) * p[2] for p, _, _ in F]).reshape(-1, 3); FC = np.array([c for _, c, _ in F], float).reshape(-1, 3); FR = np.array([r for _, _, r in F], float)
    for p, c, r in zip(FP, FC, FR): d = np.linalg.norm(G0 - p, axis=-1); ca = np.clip(1 - d / r, 0, 1); O += al * (c * ((ca * ca * (3 - 2 * ca)) / (1 + d * d * 0.6) * np.maximum(0, p[1] / np.maximum(d, 1e-3)))[..., None])
    _juego(V, N, C, M, T, I, B, Z, S, SP, se, off, L, np.array(luz['luna'][1]), np.array(luz['cielo']), np.array(luz['suelo']), luz['moja'], FP, FC, FR, -_F, O)
    if contorno:
        zz = np.where(I >= 0, Z, zp) * 2.19; q = np.pad(zz, 1, mode='edge'); d = np.maximum(np.maximum(q[1:-1, :-2], q[1:-1, 2:]), np.maximum(q[:-2, 1:-1], q[2:, 1:-1])) - zz; O *= (1 - 0.7 * sm(0.32, 0.576, d) * (I >= 0))[..., None]
    if fina > 1: O = O.reshape(h // fina, fina, w // fina, fina, 3).mean((1, 3)); h, w = O.shape[:2]
    x = O * luz['exp']; c = np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1) ** (1 / 2.2); l = (c * [0.299, 0.587, 0.114]).sum(-1, keepdims=True); c = l + (c - l) * 1.06; c = c + np.array([-0.004, 0.004, 0.014]) * (1 - sm(0, 0.45, l)) + np.array([0.018, 0.008, -0.012]) * sm(0.35, 0.95, l); c = c + (c * c * (3 - 2 * c) - c) * 0.35; c = np.maximum(c - 0.012, 0) / 0.988
    if trama: yy, xx = np.mgrid[0:h, 0:w]; t = (_B4[(yy & 3) * 4 + (xx & 3)] - 0.5)[..., None]; Lm = c.max(-1, keepdims=True); c = np.where(Lm > 0.001, c * (np.floor(Lm * 26 + t + 0.5) / 26) / np.maximum(Lm, 1e-6), 0); c = np.floor(c * 48 + t * 0.55 + 0.5) / 48
    return (np.clip(c, 0, 1) * 255 + 0.5).astype(np.uint8)
def hoja(L, col, k=3, sal=None, sep=2, titulos=None):
    """Junta cuadros iguales en una hoja, agrandados sin suavizar."""
    from PIL import Image, ImageDraw
    h, w = L[0].shape[:2]; fil = (len(L) + col - 1) // col; O = Image.new('RGB', (col * (w * k + sep) + sep, fil * (h * k + sep) + sep), (8, 9, 11)); d = ImageDraw.Draw(O)
    for i, q in enumerate(L):
        x, y = sep + (i % col) * (w * k + sep), sep + (i // col) * (h * k + sep); O.paste(Image.fromarray(q).resize((w * k, h * k), Image.NEAREST), (x, y))
        if titulos and i < len(titulos) and titulos[i]: d.text((x + 4, y + 2), str(titulos[i]), fill=(190, 190, 150))
    if sal: O.save(sal)
    return O

# ---------------------------------------------------------------- la carne: un cuerpo hecho de masas puestas sobre sus huesos (campo de distancia por tabla: se compila una sola vez)
CAP, HUEVO, CAJA, CHATA, JUNTA = 0, 1, 2, 3, 9
UNE, QUITA, CRUZA = 0, 1, 2
@njit(fastmath=True, cache=True)
def _prim(t, q, x, y, z):
    if t == 0: return hueso(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7])
    if t == 3:                                                                                         # cápsula chata: se aprieta por `f` a lo largo de su eje n
        px, py, pz = x - q[0], y - q[1], z - q[2]; s = (px * q[8] + py * q[9] + pz * q[10]) * (q[11] - 1); return hueso(x + q[8] * s, y + q[9] * s, z + q[10] * s, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]) / max(1.0, q[11] * 0.75)
    px, py, pz = x - q[0], y - q[1], z - q[2]; a, b, c = px * q[3] + py * q[4] + pz * q[5], px * q[6] + py * q[7] + pz * q[8], px * q[9] + py * q[10] + pz * q[11]
    if t == 1: return huevo(a, b, c, 0.0, 0.0, 0.0, q[12], q[13], q[14])
    return caja(a, b, c, 0.0, 0.0, 0.0, q[12], q[13], q[14], q[15])
@njit(fastmath=True, cache=True)
def _campo(x, y, z, t, op, ca, k, Q, E, R, tg, D):
    """Distancia y etiqueta. D: las capas (la mitad de adelante, distancias; la de atrás, etiquetas)."""
    n = D.shape[0] // 2
    for i in range(n): D[i] = 9.0; D[n + i] = 0.0
    for i in range(t.shape[0]):
        c = ca[i]; d = D[c]
        if t[i] == 9:                                                                                  # junta la capa q[0] con la c
            b = D[int(Q[i, 0])]
            if op[i] == 0 and b < d: D[n + c] = D[n + int(Q[i, 0])]
            if op[i] == 0: D[c] = une(d, b, k[i])
            elif op[i] == 1: D[c] = quita(d, b, k[i])
            else: D[c] = cruza(d, b, k[i])
            continue
        l = math.sqrt((x - E[i, 0]) ** 2 + (y - E[i, 1]) ** 2 + (z - E[i, 2]) ** 2) - E[i, 3]
        if op[i] == 0 and l > d + k[i]: continue
        if op[i] == 1 and -l < d - k[i]: continue
        b = _prim(t[i], Q[i], x, y, z)
        if R[i, 0] != 0: b += R[i, 0] * fbm(x * R[i, 1], y * R[i, 1], z * R[i, 1], 3, int(R[i, 2]))
        if op[i] == 0:
            if b < d: D[n + c] = tg[i]
            D[c] = une(d, b, k[i])
        elif op[i] == 1:
            if -b > d: D[n + c] = tg[i]
            D[c] = quita(d, b, k[i])
        else:
            if b > d: D[n + c] = tg[i]
            D[c] = cruza(d, b, k[i])
    return D[0], int(D[n])
@njit(parallel=True, fastmath=True, cache=True)
def _grueso(o, H, nx, ny, nz, nc, t, op, ca, k, Q, E, R, tg):
    G = np.empty((nx, ny, nz), np.float32)
    for i in prange(nx):
        D = np.empty(2 * nc)
        for j in range(ny):
            for l in range(nz): G[i, j, l] = _campo(o[0] + i * H, o[1] + j * H, o[2] + l * H, t, op, ca, k, Q, E, R, tg, D)[0]
    return G
@njit(parallel=True, fastmath=True, cache=True)
def _fino(G, o, h, m, tope, nc, t, op, ca, k, Q, E, R, tg):
    nx, ny, nz = (G.shape[0] - 1) * m + 1, (G.shape[1] - 1) * m + 1, (G.shape[2] - 1) * m + 1; O = np.empty((nx, ny, nz), np.float32)
    for i in prange(nx):
        a = min(i // m, G.shape[0] - 2); D = np.empty(2 * nc)
        for j in range(ny):
            b = min(j // m, G.shape[1] - 2)
            for l in range(nz):
                c = min(l // m, G.shape[2] - 2); q = G[a, b, c]
                if abs(q) > tope: O[i, j, l] = q
                else: O[i, j, l] = _campo(o[0] + i * h, o[1] + j * h, o[2] + l * h, t, op, ca, k, Q, E, R, tg, D)[0]
    return O
@njit(parallel=True, fastmath=True, cache=True)
def _puntos(P, e, nc, t, op, ca, k, Q, E, R, tg):
    N = np.empty_like(P); V = np.empty(len(P)); G = np.empty(len(P), np.int32)
    for i in prange(len(P)):
        D = np.empty(2 * nc); x, y, z = P[i]; V[i], G[i] = _campo(x, y, z, t, op, ca, k, Q, E, R, tg, D)
        if e > 0:
            a = _campo(x + e, y - e, z - e, t, op, ca, k, Q, E, R, tg, D)[0]; b = _campo(x - e, y - e, z + e, t, op, ca, k, Q, E, R, tg, D)[0]; c = _campo(x - e, y + e, z - e, t, op, ca, k, Q, E, R, tg, D)[0]; d = _campo(x + e, y + e, z + e, t, op, ca, k, Q, E, R, tg, D)[0]
            n0, n1, n2 = a - b - c + d, -a - b + c + d, -a + b - c + d; l = math.sqrt(n0 * n0 + n1 * n1 + n2 * n2) + 1e-12; N[i, 0], N[i, 1], N[i, 2] = n0 / l, n1 / l, n2 / l
    return V, N, G
class Carne:
    """Las masas de un cuerpo. `esq` es el esqueleto en la postura en que se esculpe, `base` el mismo de pie con los brazos en cruz (donde se piensan las medidas del tronco) y `e` cuánto se achica el tronco.
    Un lugar del tronco se dice en la figura de pie (`w`); uno de brazo o pierna, a lo largo de su hueso (`m`: hacia afuera, a lo largo de 0 a 1, hacia adelante). `lado`: 1 su izquierda, -1 su derecha."""
    def __init__(s, esq, base, e=1.0):
        s.esq, s.base, s.e = esq, base, e; s.T, s.Q = esq.mundo(); s.T0, s.Q0 = base.mundo(); s.L = []; s.nc = 1
    def _b(s, b, lado): return b if b in s.esq.i else f"{b}_{'l' if lado > 0 else 'r'}"
    def giro_w(s, b, lado=1): i, j = s.esq.i[s._b(b, lado)], s.base.i[s._b(b, lado)]; return qmat(qmul(s.Q[i], qinv(s.Q0[j])))
    def w(s, b, p, lado=1): i, j = s.esq.i[s._b(b, lado)], s.base.i[s._b(b, lado)]; return s.T[i] + s.giro_w(b, lado) @ ((np.array(p, float) * [lado, 1, 1] - s.T0[j]) * s.e)
    def largo(s, b, lado=1):
        i = s.esq.i[s._b(b, lado)]; h = [j for j in s.esq.hijos(i) if s.esq.n[j] in cu.NUCLEO]; return float(np.linalg.norm(s.esq.t[h[0]])) if h else 0.1
    def giro_m(s, b, lado=1):
        """Columnas: hacia afuera, a lo largo, hacia adelante."""
        R = qmat(s.Q[s.esq.i[s._b(b, lado)]]); pierna = b.split('_')[0] in ('thigh', 'calf'); x = R[:, 0] * (lado if pierna else -lado); z = R[:, 2] * (-1 if pierna else 1); return np.stack([x, R[:, 1], z], 1)
    def m(s, b, p, lado=1, metros=False): return s.T[s.esq.i[s._b(b, lado)]] + s.giro_m(b, lado) @ (np.array(p, float) * [1, 1 if metros else s.largo(b, lado), 1])
    def _pon(s, t, q, esf, k, op, capa, tag, ru): s.nc = max(s.nc, capa + 1); s.L.append((t, op, capa, k, list(q) + [0.0] * (16 - len(q)), list(esf), ru or (0.0, 1.0, 0.0), tag))
    def cap(s, a, b, ra, rb=None, k=0.02, op=UNE, capa=0, tag=0, ru=None, chata=None):
        a, b = np.asarray(a, float), np.asarray(b, float); rb = ra if rb is None else rb; R = max(ra, rb); esf = (*((a + b) / 2), np.linalg.norm(a - b) / 2 + R + (abs(ru[0]) if ru else 0))
        if chata is None: s._pon(CAP, (*a, *b, ra, rb), esf, k, op, capa, tag, ru)
        else: n, fa = chata; s._pon(CHATA, (*a, *b, ra, rb, *u_(n), fa), esf, k, op, capa, tag, ru)
    def tubo(s, P, r, k=0.004, **q):
        r = np.broadcast_to(np.asarray(r, float), (len(P),))
        for i in range(len(P) - 1): s.cap(P[i], P[i + 1], r[i], r[i + 1], k=k, **q)
    def huevo(s, c, r, R=None, k=0.02, op=UNE, capa=0, tag=0, ru=None):
        r = np.broadcast_to(np.asarray(r, float), (3,)); R = np.eye(3) if R is None else np.asarray(R, float); s._pon(HUEVO, (*np.asarray(c, float), *R[:, 0], *R[:, 1], *R[:, 2], *r), (*np.asarray(c, float), r.max() * 1.02 + (abs(ru[0]) if ru else 0)), k, op, capa, tag, ru)
    def caja(s, c, h, R=None, r=0.004, k=0.004, op=UNE, capa=0, tag=0, ru=None):
        h = np.asarray(h, float); R = np.eye(3) if R is None else np.asarray(R, float); s._pon(CAJA, (*np.asarray(c, float), *R[:, 0], *R[:, 1], *R[:, 2], *h, r), (*np.asarray(c, float), np.linalg.norm(h) + (abs(ru[0]) if ru else 0)), k, op, capa, tag, ru)
    def junta(s, de, a=0, k=0.0, op=UNE): s.nc = max(s.nc, de + 1, a + 1); s._pon(JUNTA, (float(de),), (0, 0, 0, 99), k, op, a, 0, None)
    def tabla(s): t, op, ca, k, Q, E, R, tg = zip(*s.L); return s.nc, np.array(t, np.int32), np.array(op, np.int32), np.array(ca, np.int32), np.array(k, float), np.array(Q, float), np.array(E, float), np.array(R, float), np.array(tg, np.int32)
    def malla(s, h=0.004, tris=None, limites=None, m=4, L=1.6):
        """La malla de todas las masas: puntos, normales, triángulos y la etiqueta de cada punto."""
        from skimage.measure import marching_cubes
        import fast_simplification as fs
        A = s.tabla(); E = A[6]; vale = (A[1] != 9) & (A[2] == 0); t0 = time.time()
        a, b = limites if limites else ((E[vale, :3] - E[vale, 3:]).min(0) - 3 * h, (E[vale, :3] + E[vale, 3:]).max(0) + 3 * h); a, b = np.asarray(a, float), np.asarray(b, float); H = h * m; n = np.ceil((b - a) / H).astype(int) + 1
        G = _grueso(a, H, n[0], n[1], n[2], *A); G = _fino(G, a, h, m, H * 1.733 * L, *A); V, T, _, _ = marching_cubes(G, 0.0); V = V.astype(float) * h + a; T = T[:, ::-1].astype(np.int32); n0 = len(T)
        if tris and n0 > tris: V, T = fs.simplify(V.astype(np.float32), T, 1 - tris / n0, agg=3); V, T = V.astype(float), T.astype(np.int32)
        for _ in range(3): d, N, tg = _puntos(V, h * 0.6, *A); V = V - N * np.clip(d, -h, h)[:, None] * 0.8
        d, N, tg = _puntos(V, h * 0.6, *A); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        if ((c * N[T[:, 0]]).sum(1) < 0).mean() > 0.5: T = T[:, ::-1]
        print(f'  carne: {len(s.L)} masas, {G.shape}, {n0} a {len(T)} triángulos, {time.time() - t0:.1f} s', flush=True); return V, N, T, tg
    def campo(s, P): return _puntos(np.asarray(P, float), 0.0, *s.tabla())[0]

# ---------------------------------------------------------------- anatomía de un cuerpo consumido (zombi y penitente): hueso bajo la piel
def tronco_seco(c, ancho=1.0, vientre=1.0, costillas=7, hueco=None, k=1.0):
    """El tronco: caja de costillas, omóplatos, clavículas, espinazo, vientre hundido y la cadera de hueso. Medidas en la figura de pie (1,83 m)."""
    w = c.w; e = c.e; Rp, R1, R3 = c.giro_w('pelvis'), c.giro_w('spine_01'), c.giro_w('spine_03')
    # cadera
    c.huevo(w('pelvis', (0, 0.965, -0.020)), np.array([0.118 * ancho, 0.080, 0.078]) * e, Rp, k=0.03); c.huevo(w('pelvis', (0, 0.905, 0.030)), np.array([0.060, 0.050, 0.045]) * e, Rp, k=0.04)
    for s in (1, -1):
        c.tubo([w('pelvis', q, s) for q in ((0.050, 0.985, 0.064), (0.094, 1.018, 0.050), (0.118, 1.036, 0.000), (0.104, 1.032, -0.056), (0.050, 1.005, -0.090))], np.array([0.012, 0.019, 0.022, 0.018, 0.013]) * e, k=0.075)            # cresta de la cadera
        c.huevo(w('pelvis', (0.066, 0.905, -0.066), s), np.array([0.062, 0.078, 0.052]) * e, Rp, k=0.03)                                                                                                                    # nalga vacía
    # vientre: se pega al espinazo
    c.cap(w('spine_01', (0, 1.00, -0.030)), w('spine_02', (0, 1.225, -0.030)), 0.078 * e, 0.086 * e, k=0.05); c.huevo(w('spine_01', (0, 1.090, -0.020)), np.array([0.098 * ancho, 0.120, 0.066 * vientre]) * e, R1, k=0.05)
    # caja de costillas: el huevo y encima cada costilla
    c.huevo(w('spine_03', (0, 1.350, -0.022)), np.array([0.126 * ancho, 0.170, 0.096]) * e, R3, k=0.05); c.huevo(w('spine_03', (0, 1.275, -0.006)), np.array([0.124 * ancho, 0.095, 0.094]) * e, R3, k=0.05)
    c.huevo(w('spine_02', (0, 1.130, 0.088)), np.array([0.092, 0.092, 0.052]) * e, c.giro_w('spine_02'), k=0.05, op=QUITA)                                                                                                 # el hueco bajo las costillas
    for s in (1, -1):
        for i in range(costillas): c.tubo([w('spine_03', q, s) for q in costilla(i, costillas, ancho, -0.0045)], np.interp(np.linspace(0, 1, 11), [0, .30, .55, 1], [.0070, .0085, .0115, .0112]) * e, k=0.022 * k, tag=1)
        # clavícula, hombro y omóplato (cuelgan de la clavícula: se mueven con el brazo)
        c.tubo([w('clavicle', q, s) for q in ((0.016, 1.470, 0.066), (0.070, 1.487, 0.062), (0.125, 1.490, 0.028), (0.178, 1.482, -0.040))], np.array([0.0140, 0.0115, 0.0110, 0.0140]) * e, k=0.016, tag=2)
        c.huevo(w('clavicle', (0.186, 1.480, -0.058), s), np.array([0.030, 0.018, 0.026]) * e, c.giro_w('clavicle', s), k=0.022)
        c.tubo([w('clavicle', q, s) for q in ((0.046, 1.432, -0.128), (0.110, 1.460, -0.140), (0.176, 1.484, -0.090))], np.array([0.013, 0.015, 0.014]) * e, k=0.018, tag=2); c.tubo([w('clavicle', q, s) for q in ((0.046, 1.440, -0.130), (0.052, 1.360, -0.142), (0.072, 1.292, -0.136), (0.120, 1.350, -0.118), (0.160, 1.425, -0.085))], np.array([0.012, 0.0125, 0.014, 0.012, 0.012]) * e, k=0.020, tag=2)
        c.huevo(w('clavicle', (0.092, 1.385, -0.118), s), np.array([0.052, 0.070, 0.020]) * e, c.giro_w('clavicle', s), k=0.02)
        c.cap(w('spine_03', (0.020, 1.545, -0.050), s), w('clavicle', (0.150, 1.480, -0.070), s), 0.027 * e, 0.022 * e, k=0.040)                                                                                         # trapecio
        c.huevo(w('spine_03', (0.076, 1.395, 0.050), s), np.array([0.064, 0.048, 0.026]) * e, R3, k=0.03); c.cap(w('spine_03', (0.085, 1.400, 0.045), s), w('clavicle', (0.175, 1.440, -0.030), s), 0.022 * e, 0.024 * e, k=0.030)   # pecho y su cuerda a la axila
        c.cap(w('spine_03', (0.095, 1.300, -0.085), s), w('clavicle', (0.170, 1.420, -0.085), s), 0.020 * e, 0.022 * e, k=0.030)                                                                                          # la cuerda de atrás de la axila
        c.huevo(w('clavicle', (0.088, 1.525, 0.012), s), np.array([0.044, 0.026, 0.030]) * e, c.giro_w('clavicle', s), k=0.02, op=QUITA)                                                                                   # el pozo sobre la clavícula
    c.tubo([w('spine_03', q) for q in ((0, 1.470, 0.062), (0, 1.400, 0.082), (0, 1.300, 0.092))], np.array([0.017, 0.015, 0.012]) * e, k=0.020, tag=1)
    # espinazo: una cuenta por vértebra
    for i in range(15):
        y = 1.000 + 0.0375 * i; b = 'pelvis' if y < 1.03 else 'spine_01' if y < 1.15 else 'spine_02' if y < 1.29 else 'spine_03'; z = np.interp(y, [1.0, 1.10, 1.20, 1.32, 1.42, 1.53], [-0.108, -0.106, -0.112, -0.128, -0.130, -0.098]); c.huevo(w(b, (0, y, z)), np.array([0.0125, 0.0150, 0.0165]) * e, c.giro_w(b), k=0.014, tag=2)
def cuello_seco(c):
    """Tendones, tráquea y nuca."""
    w, e = c.w, c.e
    c.cap(w('spine_03', (0, 1.475, -0.040)), w('neck_01', (0, 1.600, -0.010)), 0.043 * e, 0.040 * e, k=0.04); c.tubo([w('spine_03', (0, 1.476, 0.046)), w('neck_01', (0, 1.525, 0.040)), w('neck_01', (0, 1.590, 0.050))], np.array([0.013, 0.0175, 0.013]) * e, k=0.012)
    for s in (1, -1): c.tubo([w('spine_03', (0.013, 1.478, 0.062), s), w('neck_01', (0.034, 1.545, 0.030), s), w('Head', (0.058, 1.632, -0.012), s)], np.array([0.0085, 0.0110, 0.0120]) * e, k=0.012, tag=2); c.tubo([w('spine_03', (0.030, 1.500, -0.080), s), w('neck_01', (0.028, 1.570, -0.050), s), w('Head', (0.034, 1.650, -0.060), s)], np.array([0.020, 0.016, 0.018]) * e, k=0.018)
def costilla(i, n=7, ancho=1.0, sale=0.0):
    """Una costilla de atrás hacia adelante (en la figura de pie): baja por el costado y sube al esternón."""
    t = i / (n - 1); y0 = 1.478 - 0.232 * t; rx, rz = (0.090 + 0.044 * min(1.0, t * 1.9)) * ancho + sale, 0.078 + 0.024 * min(1, t * 1.7) + sale; ba = 0.040 + 0.052 * t; P = []
    for a in np.linspace(math.radians(172), math.radians(14 + 20 * max(0, t - 0.55)), 11):
        u = 1 - a / math.pi; y = y0 - ba * math.sin(min(1.0, u / 0.72) * math.pi / 2) ** 1.3 + (0.050 * t) * max(0.0, (u - 0.66) / 0.30) ** 1.5; P.append((math.sin(a) * rx, y, -0.022 + math.cos(a) * (rz - (0.006 if math.cos(a) < -0.3 else 0))))
    return P
def brazo_seco(c, s, g=1.0, ga=None, hasta=1.0):
    """Brazo y antebrazo. `hasta`: cuánto antebrazo hay (0 nada, 1 entero)."""
    m, e = c.m, c.e; ga = ga or g; R = c.giro_m('upperarm', s); A = c.giro_m('lowerarm', s); U = min(g, 1.0 + (g - 1) * 0.55)
    c.huevo(m('upperarm', (0.004, 0.00, 0), s), np.array([0.040, 0.044, 0.041]) * e * U, R, k=0.026); c.huevo(m('upperarm', (0.012, 0.17, 0.004), s), np.array([0.029, 0.070, 0.036]) * e * g, R, k=0.030)                                       # hombro y deltoides gastado
    c.cap(m('upperarm', (0, 0, 0), s), m('upperarm', (0, 1, 0), s), 0.0265 * e * g, 0.0225 * e * g, k=0.02); c.huevo(m('upperarm', (-0.004, 0.52, 0.0135), s), np.array([0.0215, 0.080, 0.0215]) * e * g, R, k=0.022); c.huevo(m('upperarm', (0.006, 0.46, -0.0160), s), np.array([0.0215, 0.085, 0.0195]) * e * g, R, k=0.022)
    if hasta <= 0: return
    c.huevo(m('lowerarm', (0, 0, 0), s), np.array([0.0330, 0.0300, 0.0285]) * e * ga, A, k=0.018, tag=2); c.huevo(m('lowerarm', (0.002, -0.02, -0.0225 * ga), s), np.array([0.0150, 0.0210, 0.0150]) * e * ga, A, k=0.014, tag=2)                       # codo: más ancho que el brazo
    f_ = min(0.97, hasta); c.cap(m('lowerarm', (0.0125 * ga, 0, -0.002), s), m('lowerarm', ((0.0125 - 0.004 * f_) * ga, f_, 0.010 * f_), s), 0.0180 * e * ga, (0.0180 - 0.0040 * f_) * e * ga, k=0.012); c.cap(m('lowerarm', (-0.0120 * ga, 0, -0.006), s), m('lowerarm', ((-0.0120 + 0.0035 * f_) * ga, f_, -0.009 * f_), s), 0.0175 * e * ga, (0.0175 - 0.0045 * f_) * e * ga, k=0.012)      # cúbito y radio
    c.huevo(m('lowerarm', (0.006, 0.26, 0.0060), s), np.array([0.0270, 0.074, 0.0245]) * e * ga, A, k=0.022); c.huevo(m('lowerarm', (-0.004, 0.30, -0.0060), s), np.array([0.0235, 0.070, 0.0190]) * e * ga, A, k=0.020)
    if hasta >= 1: c.huevo(m('lowerarm', (0.0125 * ga, 0.955, -0.0125 * ga), s), np.array([0.0110, 0.0120, 0.0110]) * e * ga, A, k=0.010, tag=2)                                                                                                    # el hueso de la muñeca
def pierna_seca(c, s, g=1.0):
    m, e = c.m, c.e; R = c.giro_m('thigh', s); A = c.giro_m('calf', s)
    c.huevo(m('thigh', (0.022, -0.01, 0.002), s), np.array([0.050, 0.060, 0.056]) * e * g, R, k=0.040); c.cap(m('thigh', (0.004, 0.02, 0), s), m('thigh', (0, 1, 0), s), 0.0540 * e * g, 0.0330 * e * g, k=0.030)
    c.huevo(m('thigh', (0.006, 0.42, 0.0200), s), np.array([0.0400, 0.150, 0.0340]) * e * g, R, k=0.030); c.huevo(m('thigh', (0.0, 0.46, -0.0200), s), np.array([0.0330, 0.145, 0.0290]) * e * g, R, k=0.030); c.cap(m('thigh', (-0.026, 0.06, 0.010), s), m('thigh', (-0.022, 0.92, -0.008), s), 0.018 * e * g, 0.012 * e * g, k=0.022)
    c.huevo(m('calf', (0, 0, 0.004), s), np.array([0.0430, 0.0420, 0.0400]) * e * g, A, k=0.022); c.huevo(m('calf', (0, -0.015, 0.0370), s), np.array([0.0250, 0.0290, 0.0150]) * e * g, A, k=0.012, tag=2)                                     # rodilla y rótula
    c.cap(m('calf', (-0.004, 0.06, 0.0180), s), m('calf', (0.000, 0.95, 0.0060), s), 0.0200 * e * g, 0.0165 * e * g, k=0.016, tag=2); c.cap(m('calf', (0.016, 0.06, -0.006), s), m('calf', (0.013, 0.95, -0.004), s), 0.0190 * e * g, 0.0140 * e * g, k=0.016)
    c.huevo(m('calf', (0.002, 0.29, -0.0240), s), np.array([0.0330, 0.092, 0.0290]) * e * g, A, k=0.028); c.cap(m('calf', (0, 0.50, -0.0260), s), m('calf', (0, 0.99, -0.0360), s), 0.0120 * e * g, 0.0090 * e * g, k=0.020)
    for q in (1, -1): c.huevo(m('calf', (0.027 * q, 0.985 + 0.015 * q, -0.002), s), np.array([0.0140, 0.0160, 0.0150]) * e * g, A, k=0.010, tag=2)
def pie_desnudo(c, s, g=1.0, dedos=True):
    """El pie, pensado apoyado en el piso de la figura de pie (el tobillo en 0.089, 0.104, -0.036)."""
    w, e = c.w, c.e; R = c.giro_w('foot', s); W = lambda p: w('foot', ((0.089 + p[0] * g), p[1], -0.036 + (p[2] + 0.036) * g), s); B = lambda p: w('ball', ((0.089 + p[0] * g), p[1], -0.036 + (p[2] + 0.036) * g), s)
    c.huevo(W((0, 0.036, -0.066)), np.array([0.0300, 0.0360, 0.0360]) * e * g, R, k=0.018); c.cap(W((0, 0.086, -0.040)), W((0.002, 0.040, 0.070)), 0.0300 * e * g, 0.0210 * e * g, k=0.026); c.cap(W((-0.012, 0.024, -0.03)), W((-0.018, 0.022, 0.098)), 0.0190 * e * g, 0.0215 * e * g, k=0.022); c.cap(W((0.016, 0.018, -0.04)), W((0.030, 0.017, 0.080)), 0.0175 * e * g, 0.0165 * e * g, k=0.022)
    for i, (x, z, l, r) in enumerate(((-0.024, 0.106, 0.062, 0.0145), (-0.003, 0.108, 0.056, 0.0108), (0.013, 0.102, 0.050, 0.0102), (0.027, 0.094, 0.042, 0.0098), (0.039, 0.082, 0.034, 0.0095))):
        a = B((x, 0.021, z)); b = B((x * 1.06, 0.024, z + l * 0.52)); d = B((x * 1.08, 0.012, z + l)); c.tubo([W((x * 0.5, 0.048, 0.02)), W((x * 0.92, 0.026, z - 0.004))], np.array([0.0075, 0.0085]) * e * g, k=0.010, tag=2)
        if dedos: c.tubo([a, b, d], np.array([r * 1.05, r * 1.02, r * 0.86]) * e * g, k=0.006, capa=2); c.huevo(B((x * 1.08, 0.0175, z + l + 0.004)), np.array([r * 0.62, r * 0.30, r * 0.62]) * e * g, R, k=0.002, capa=2, tag=5)
    if dedos: c.junta(2, 0, k=0.010)
GARRA = ((20, 4, 46, 34), (7, -4, 50, 36), (-6, 2, 54, 38), (-20, 8, 50, 40), (0, 0, 0))                          # índice, medio, anular y meñique: cuánto se abre y cuánto dobla cada nudillo; el pulgar
_MCP = ((0.0, 0.092, 0.0300), (0.0, 0.096, 0.0095), (0.0, 0.090, -0.0110), (0.0, 0.080, -0.0290)); _FAL = ((0.046, 0.029, 0.023), (0.051, 0.033, 0.024), (0.047, 0.031, 0.023), (0.037, 0.024, 0.020))
def mano(c, s, dedos=GARRA, g=1.2, seca=1.0, una=0.012, gordo=1.0, pulgar=((38, 18), (22, 34), (8, 44)), capa=3, tag=0):
    """La mano: palma con sus tendones, nudillos y dedos de tres falanges. Se piensa hacia la palma, a lo largo y hacia el pulgar. Da los lugares de los dedos."""
    i = c.esq.i[c._b('hand', s)]; T, R = c.T[i], qmat(c.Q[i]) * np.array([s, 1, 1]); g = g * c.e; p = lambda q: T + R @ (np.asarray(q, float) * g); r_ = g * gordo; O = {}
    c.huevo(p((0.000, 0.006, 0.000)), np.array([0.0165, 0.026, 0.0235]) * r_, R, k=0.014, tag=tag); c.huevo(p((0.003, 0.050, 0.004)), np.array([0.0125, 0.046, 0.0350]) * r_, R, k=0.016, tag=tag); c.huevo(p((0.0085, 0.036, 0.020)), np.array([0.0125, 0.030, 0.0130]) * r_, R, k=0.012, tag=tag)
    c.huevo(p((0.0140, 0.062, 0.002)), np.array([0.0080, 0.024, 0.0200]) * r_, R, k=0.012, op=QUITA, tag=tag)
    for n, ((ab, a1, a2, a3), M, F) in enumerate(zip(dedos[:4], _MCP, _FAL)):
        q = np.array(M); c.tubo([p((-0.0095, 0.014, M[2] * 0.42)), p((-0.0095, 0.060, M[2] * 0.86)), p((-0.0075, M[1] - 0.004, M[2]))], np.array([0.0040, 0.0052, 0.0072]) * r_, k=0.007, tag=tag); P = [p(q)]; a = 0.0; b = math.radians(ab)
        for k, l in enumerate(F): a += math.radians((a1, a2, a3)[k]); q = q + np.array([math.sin(a), math.cos(a) * math.cos(b), math.cos(a) * math.sin(b)]) * l; P.append(p(q))
        z = (1.05, 1.08, 1.0, 0.90)[n] * r_ * (0.86 + 0.14 * (1 - seca)); c.tubo(P, np.array([0.0092, 0.0084, 0.0078, 0.0062]) * z, k=0.004, capa=capa, tag=tag)
        for k, u in ((0, 0.0118), (1, 0.0108), (2, 0.0094)): c.huevo(P[k], u * z, k=0.005, capa=capa, tag=tag)
        if una: d = u_(P[3] - P[2]); c.cap(P[3] - d * 0.003 * g, P[3] + d * una * g + R[:, 0] * 0.003 * g, 0.0052 * z, 0.0020 * z, k=0.0015, capa=capa, tag=5)
        O[n] = P
    q = np.array([0.0110, 0.020, 0.0200]); P = [p(q)]
    for (az, pa), l in zip(pulgar, (0.044, 0.034, 0.026)): az, pa = math.radians(az), math.radians(pa); q = q + np.array([math.sin(pa), math.cos(pa) * math.cos(az), math.cos(pa) * math.sin(az)]) * l; P.append(p(q))
    c.tubo(P, np.array([0.0125, 0.0105, 0.0095, 0.0072]) * r_ * (0.88 + 0.12 * (1 - seca)), k=0.006, capa=capa, tag=tag); c.huevo(P[2], 0.0112 * r_ * 0.94, k=0.005, capa=capa, tag=tag)
    if una: d = u_(P[3] - P[2]); c.cap(P[3] - d * 0.003 * g, P[3] + d * una * g, 0.0060 * r_, 0.0024 * r_, k=0.0015, capa=capa, tag=5)
    O[4] = P; c.junta(capa, 0, k=0.008); return O

# ---------------------------------------------------------------- telas, tubos y tiras
def lamina(filas, nu, nv):
    """Una superficie suave que pasa por una red de puntos puestos a mano (filas x columnas x 3). Da puntos (nu x nv x 3) con u a lo ancho y v a lo largo de las filas, repartidos parejo por el largo."""
    from scipy.interpolate import RectBivariateSpline as S2
    A = np.asarray(filas, float); a = np.linalg.norm(np.diff(A, axis=0), axis=2).mean(1); fv = np.concatenate([[0], np.cumsum(a)]) / a.sum(); b = np.linalg.norm(np.diff(A, axis=1), axis=2).mean(0); fu = np.concatenate([[0], np.cumsum(b)]) / b.sum()
    v, u = np.linspace(0, 1, nv), np.linspace(0, 1, nu); P = np.stack([S2(fv, fu, A[:, :, k], kx=min(3, len(fv) - 1), ky=min(3, len(fu) - 1), s=0)(v, u) for k in range(3)], -1); return P.transpose(1, 0, 2), fu, fv
def caras(nu, nv, cerrada=False):
    """Las caras de una grilla nu x nv (de a cuatro) y sus triángulos."""
    i, j = np.meshgrid(np.arange(nu if cerrada else nu - 1), np.arange(nv - 1), indexing='ij'); k = (i + 1) % nu; Q = np.stack([i * nv + j, k * nv + j, k * nv + j + 1, i * nv + j + 1], -1).reshape(-1, 4).astype(np.int32); return Q, np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])
def aparta(V, campo, d, veces=12):
    """Saca los puntos de adentro de un cuerpo (una función que da distancia y normal) hasta quedar a `d`."""
    V = V.copy()
    for _ in range(veces):
        q, N = campo(V); k = q < d
        if not k.any(): break
        V[k] += N[k] * np.minimum(d - q[k], 0.02)[:, None]
    return V
def suelta(telas, solidos, cuadros=45, viento=None, **k):
    """`tela.simular` con las cosas en nuestro sentido (Y arriba)."""
    import tela as tl
    t = {n: {**q, 'V': a_bl(q['V']), **({'va': a_bl(q['va'])} if 'va' in q else {})} for n, q in telas.items()}; O = tl.simular(t, [(a_bl(V), T) for V, T in solidos], cuadros, [(tuple(a_bl(np.array(d, float))), g, r) for d, g, r in viento] if viento else None, **k); return {n: de_bl(V) for n, V in O.items()}
def afina(P, k=2):
    """Una grilla nu x nv x c con k veces más puntos (cúbica)."""
    from scipy.ndimage import map_coordinates
    nu, nv, c = P.shape; u, v = np.linspace(0, nu - 1, (nu - 1) * k + 1), np.linspace(0, nv - 1, (nv - 1) * k + 1); U, W = np.meshgrid(u, v, indexing='ij'); return np.stack([map_coordinates(P[:, :, i], [U, W], order=3, mode='nearest') for i in range(c)], -1)
def recorta(V, T, g, *atr):
    """Deja la parte de la malla donde g > 0, cortando los triángulos justo en el borde."""
    V, T, g = np.asarray(V, float), np.asarray(T), np.asarray(g, float); atr = [np.asarray(a, float).reshape(len(V), -1) for a in atr]; D = np.concatenate([V] + atr, 1); s = g > 0; n = s[T].sum(1); O = [T[n == 3]]; nuevo = {}; X = [D]; m = len(V); ex = []
    def corte(a, b):
        nonlocal m
        k = (min(a, b), max(a, b))
        if k not in nuevo: t = g[a] / (g[a] - g[b]); ex.append(D[a] + (D[b] - D[a]) * t); nuevo[k] = m; m += 1
        return nuevo[k]
    for a, b, c in T[(n == 1) | (n == 2)]:
        while (s[c] or not s[a]) if int(s[a]) + int(s[b]) + int(s[c]) == 2 else not s[a]: a, b, c = b, c, a
        if s[b]: p, q = corte(b, c), corte(a, c); O.append(np.array([[a, b, p], [a, p, q]]))
        else: p, q = corte(a, b), corte(a, c); O.append(np.array([[a, p, q]]))
    D = np.concatenate([D, np.array(ex).reshape(-1, D.shape[1])]); T = np.concatenate(O).astype(np.int32); us, inv = np.unique(T, return_inverse=True); D = D[us]; T = inv.reshape(-1, 3).astype(np.int32); r, o = [], 3
    for a in atr: r.append(D[:, o:o + a.shape[1]]); o += a.shape[1]
    return (D[:, :3], T, *r)
def tubo_malla(P, r, lados=8, trenza=0.0, vueltas=0.0, cabos=3, punta=True, abierto=True):
    """Un tubo por una línea: P (n x 3), r (uno o por punto). `trenza`: cuánto se marcan los cabos de una soga."""
    P = np.asarray(P, float); n = len(P); r = np.broadcast_to(np.asarray(r, float), (n,)); t = np.gradient(P, axis=0); t = u_(t) if abierto else u_(np.roll(P, -1, 0) - np.roll(P, 1, 0)); a = u_(np.cross(t[0], [0.31, 0.92, 0.23])); A = [a]
    for i in range(1, n): a = a - t[i] * (a @ t[i]); a = u_(qrot(qentre(t[i - 1], t[i]), A[-1])); A.append(u_(a - t[i] * (a @ t[i])))
    A = np.array(A); B = np.cross(t, A); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); th = np.linspace(0, 2 * math.pi, lados + 1)[:-1]; R = r[:, None] * (1 + trenza * np.cos(cabos * th[None] - L[:, None] * vueltas)); V = P[:, None] + (A[:, None] * np.cos(th)[None, :, None] + B[:, None] * np.sin(th)[None, :, None]) * R[..., None]
    V = V.reshape(-1, 3); i, j = np.meshgrid(np.arange(n - 1 if abierto else n), np.arange(lados), indexing='ij'); k = (j + 1) % lados; i2 = (i + 1) % n; a, b, c, d = i * lados + j, i * lados + k, i2 * lados + k, i2 * lados + j; T = np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([a, c, d], -1).reshape(-1, 3)]); uv = np.stack([np.repeat(L, lados), np.tile(th, n)], 1)
    if punta and abierto: m = len(V); V = np.concatenate([V, P[:1] - t[:1] * r[0] * 0.5, P[-1:] + t[-1:] * r[-1] * 0.5]); uv = np.concatenate([uv, [[0, 0], [L[-1], 0]]]); j = np.arange(lados); k = (j + 1) % lados; T = np.concatenate([T, np.stack([np.full(lados, m), k, j], 1), np.stack([np.full(lados, m + 1), (n - 1) * lados + j, (n - 1) * lados + k], 1)])
    T = T.astype(np.int32); return V, f.normales_malla(V, T), T, uv
def curva(P, n):
    """Una línea suave por unos puntos, con n lugares parejos."""
    from scipy.interpolate import CubicSpline
    P = np.asarray(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); s = CubicSpline(L, P); q = s(np.linspace(0, L[-1], n * 6)); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); return np.stack([np.interp(np.linspace(0, l[-1], n), l, q[:, k]) for k in range(3)], 1)
@njit(parallel=True, fastmath=True, cache=True)
def _rv(P, s, oc):
    O = np.empty(len(P))
    for i in prange(len(P)): O[i] = fbm(P[i, 0], P[i, 1], P[i, 2], oc, s) if oc > 1 else ruido(P[i, 0], P[i, 1], P[i, 2], s)
    return O
def rn(P, k=1.0, s=0, oc=1):
    """Ruido (de -1 a 1) en muchos puntos; k: escala (un número o tres)."""
    return _rv(np.asarray(P, float) * np.asarray(k, float), int(s), int(oc))
@njit(parallel=True, fastmath=True, cache=True)
def _cv(P, s):
    O = np.empty((len(P), 3))
    for i in prange(len(P)): O[i, 0], O[i, 1], O[i, 2] = celdas(P[i, 0], P[i, 1], P[i, 2], s)
    return O
def cel(P, k=1.0, s=0): return _cv(np.asarray(P, float) * np.asarray(k, float), int(s))
def mez(a, b, t): t = np.asarray(t, float); return np.asarray(a, float) * (1 - t[..., None]) + np.asarray(b, float) * t[..., None]

# ---------------------------------------------------------------- de lo esculpido a la malla del juego: junta puntos de a dos cuidando la forma, el color, los bordes y las costuras entre partes
@njit(fastmath=True, cache=True)
def _suma_q(Q, m, p, e1, e2, w):
    """Cuádrica (Garland y Heckbert, con color) del triángulo que pasa por p con ejes e1, e2 en m dimensiones."""
    k = 0; p1 = p2 = pp = 0.0
    for i in range(m): p1 += p[i] * e1[i]; p2 += p[i] * e2[i]; pp += p[i] * p[i]
    for i in range(m):
        for j in range(i, m): Q[k] += w * ((1.0 if i == j else 0.0) - e1[i] * e1[j] - e2[i] * e2[j]); k += 1
    for i in range(m): Q[k] += w * (p1 * e1[i] + p2 * e2[i] - p[i]); k += 1
    Q[k] += w * (pp - p1 * p1 - p2 * p2)
@njit(fastmath=True, cache=True)
def _suma_plano(Q, m, n, d, w):
    k = 0
    for i in range(m):
        for j in range(i, m): Q[k] += w * (n[i] * n[j] if i < 3 and j < 3 else 0.0); k += 1
    for i in range(m): Q[k] += w * (n[i] * d if i < 3 else 0.0); k += 1
    Q[k] += w * d * d
@njit(fastmath=True, cache=True)
def _costo(Qa, Qb, pa, pb, m, sal):
    """El mejor lugar sobre la arista y cuánto se equivoca."""
    k = 0; dAd = dAp = pAp = bd = bp = 0.0
    for i in range(m):
        for j in range(i, m):
            q = Qa[k] + Qb[k]; k += 1; f_ = q if i == j else 2 * q; di, dj = pb[i] - pa[i], pb[j] - pa[j]; dAd += f_ * di * dj; dAp += (q * di * pa[j] if i == j else q * (di * pa[j] + dj * pa[i])); pAp += f_ * pa[i] * pa[j]
    for i in range(m): q = Qa[k] + Qb[k]; k += 1; bd += q * (pb[i] - pa[i]); bp += q * pa[i]
    c = Qa[k] + Qb[k]; t = 0.5 if dAd < 1e-18 else min(1.0, max(0.0, -(dAp + bd) / dAd)); e = pAp + 2 * bp + c + 2 * t * (dAp + bd) + t * t * dAd
    for i in range(m): sal[i] = pa[i] + (pb[i] - pa[i]) * t
    return max(0.0, e)
@njit(cache=True)
def _reduce(P, T, E, W, meta, wb, m):

    n, nt = P.shape[0], T.shape[0]; nq = m * (m + 1) // 2 + m + 1; Q = np.zeros((n, nq)); viva = np.ones(nt, np.bool_); hay = np.ones(n, np.bool_); cab = np.full(n, -1, np.int32); sig = np.full(3 * nt, -1, np.int32); cola = np.full(n, -1, np.int32); sello = np.zeros(n, np.int32); e1, e2 = np.empty(m), np.empty(m); nn = np.zeros(m); s1, s2 = np.empty(m), np.empty(m)
    for t in range(nt):
        for k in range(3):
            v = T[t, k]; c = 3 * t + k
            if cab[v] < 0: cab[v] = c
            else: sig[cola[v]] = c
            cola[v] = c
    ar = np.empty(nt); NT = np.empty((nt, 3))
    for t in range(nt):
        a, b, c = T[t]; l = 0.0
        for i in range(m): e1[i] = P[b, i] - P[a, i]; l += e1[i] ** 2
        l = math.sqrt(l) + 1e-15; h = 0.0
        for i in range(m): e1[i] /= l
        for i in range(m): h += e1[i] * (P[c, i] - P[a, i])
        l2 = 0.0
        for i in range(m): e2[i] = P[c, i] - P[a, i] - h * e1[i]; l2 += e2[i] ** 2
        l2 = math.sqrt(l2) + 1e-15
        for i in range(m): e2[i] /= l2
        u0, u1, u2, v0, v1, v2 = P[b, 0] - P[a, 0], P[b, 1] - P[a, 1], P[b, 2] - P[a, 2], P[c, 0] - P[a, 0], P[c, 1] - P[a, 1], P[c, 2] - P[a, 2]; x, y, z = u1 * v2 - u2 * v1, u2 * v0 - u0 * v2, u0 * v1 - u1 * v0; q = math.sqrt(x * x + y * y + z * z) + 1e-18; ar[t] = q / 2; NT[t, 0], NT[t, 1], NT[t, 2] = x / q, y / q, z / q
        for k in range(3): v = T[t, k]; _suma_q(Q[v], m, P[a], e1, e2, ar[t] / 3 * W[v])
    # bordes y costuras: la arista que tiene un solo triángulo, o dos de partes distintas, no se deja mover de costado
    for t in range(nt):
        for k in range(3):
            a, b = T[t, k], T[t, (k + 1) % 3]; o = -1; c = cab[a]
            while c >= 0:
                r = c // 3
                if r != t and (T[r, 0] == b or T[r, 1] == b or T[r, 2] == b): o = r; break
                c = sig[c]
            if o < 0 or E[o] != E[t]:
                d0, d1, d2 = P[b, 0] - P[a, 0], P[b, 1] - P[a, 1], P[b, 2] - P[a, 2]; l = d0 * d0 + d1 * d1 + d2 * d2 + 1e-18; x, y, z = d1 * NT[t, 2] - d2 * NT[t, 1], d2 * NT[t, 0] - d0 * NT[t, 2], d0 * NT[t, 1] - d1 * NT[t, 0]; q = math.sqrt(x * x + y * y + z * z) + 1e-18; nn[0], nn[1], nn[2] = x / q, y / q, z / q; d = -(nn[0] * P[a, 0] + nn[1] * P[a, 1] + nn[2] * P[a, 2]); _suma_plano(Q[a], m, nn, d, l * wb); _suma_plano(Q[b], m, nn, d, l * wb)
    H = [(0.0, np.int64(0), np.int64(0), np.int64(0), np.int64(0))]; H.pop()
    for t in range(nt):
        for k in range(3):
            a, b = T[t, k], T[t, (k + 1) % 3]
            if a < b or True:
                if a > b:
                    c = cab[a]; otra = False
                    while c >= 0:
                        r = c // 3
                        if r != t and (T[r, 0] == b or T[r, 1] == b or T[r, 2] == b): otra = True; break
                        c = sig[c]
                    if otra: continue
                H.append((_costo(Q[a], Q[b], P[a], P[b], m, s1), np.int64(a), np.int64(b), np.int64(0), np.int64(0)))
    heapq.heapify(H); quedan = nt; marca = np.zeros(n, np.int32); pasada = 0
    while quedan > meta and len(H):
        co, a, b, sa, sb = heapq.heappop(H)
        if not hay[a] or not hay[b] or sello[a] != sa or sello[b] != sb: continue
        # vecinos en común: tienen que ser tantos como triángulos comparten la arista
        pasada += 1; com = 0; vec = 0; c = cab[a]
        while c >= 0:
            t = c // 3
            if viva[t]:
                tiene = T[t, 0] == b or T[t, 1] == b or T[t, 2] == b; com += tiene
                for k in range(3):
                    if T[t, k] != a: marca[T[t, k]] = pasada
            c = sig[c]
        c = cab[b]; visto = pasada
        pasada += 1
        while c >= 0:
            t = c // 3
            if viva[t]:
                for k in range(3):
                    v = T[t, k]
                    if v != b and v != a and marca[v] == visto: marca[v] = pasada; vec += 1
            c = sig[c]
        if vec > com: continue
        _costo(Q[a], Q[b], P[a], P[b], m, s2); mal = False
        for w_ in range(2):
            v = a if w_ == 0 else b; o = b if w_ == 0 else a; c = cab[v]
            while c >= 0 and not mal:
                t = c // 3
                if viva[t] and not (T[t, 0] == o or T[t, 1] == o or T[t, 2] == o):
                    k = c % 3; i, j = T[t, (k + 1) % 3], T[t, (k + 2) % 3]; u0, u1, u2, v0, v1, v2 = P[i, 0] - s2[0], P[i, 1] - s2[1], P[i, 2] - s2[2], P[j, 0] - s2[0], P[j, 1] - s2[1], P[j, 2] - s2[2]; x, y, z = u1 * v2 - u2 * v1, u2 * v0 - u0 * v2, u0 * v1 - u1 * v0; q = math.sqrt(x * x + y * y + z * z)
                    x0, x1, x2, y0, y1, y2 = P[i, 0] - P[v, 0], P[i, 1] - P[v, 1], P[i, 2] - P[v, 2], P[j, 0] - P[v, 0], P[j, 1] - P[v, 1], P[j, 2] - P[v, 2]; X, Y, Z = x1 * y2 - x2 * y1, x2 * y0 - x0 * y2, x0 * y1 - x1 * y0; g = math.sqrt(X * X + Y * Y + Z * Z)
                    if x * X + y * Y + z * Z < 0.15 * q * g: mal = True
                    la = max(u0 * u0 + u1 * u1 + u2 * u2, v0 * v0 + v1 * v1 + v2 * v2, (u0 - v0) ** 2 + (u1 - v1) ** 2 + (u2 - v2) ** 2)
                    if q < 0.05 * la and q < g * 0.7: mal = True
                c = sig[c]
        if mal: continue
        for i in range(m): P[a, i] = s2[i]
        for i in range(nq): Q[a, i] += Q[b, i]
        hay[b] = False; sello[a] += 1; c = cab[b]
        while c >= 0:
            t = c // 3
            if viva[t]:
                if T[t, 0] == a or T[t, 1] == a or T[t, 2] == a: viva[t] = False; quedan -= 1
                else: T[t, c % 3] = a
            c = sig[c]
        sig[cola[a]] = cab[b]; cola[a] = cola[b]
        # limpia la lista de a y vuelve a pesar sus aristas
        c = cab[a]; ant = -1; pasada += 1
        while c >= 0:
            t = c // 3; s_ = sig[c]
            if not viva[t]:
                if ant < 0: cab[a] = s_
                else: sig[ant] = s_
                if s_ < 0: cola[a] = ant
            else:
                ant = c
                for k in range(3):
                    v = T[t, k]
                    if v != a and marca[v] != pasada: marca[v] = pasada; heapq.heappush(H, (_costo(Q[a], Q[v], P[a], P[v], m, s1), np.int64(a), np.int64(v), np.int64(sello[a]), np.int64(sello[v])))
            c = s_
    return P, T, viva
def reduce(V, T, meta, atr=None, peso=None, parte=None, borde=60.0):
    """La malla con a lo sumo `meta` triángulos. atr (n x k): lo que además no se quiere perder, ya en metros (un cambio de color de 0 a 1 vale lo que se le ponga); peso: dónde cuidar más; parte: una etiqueta por triángulo (las costuras se respetan)."""
    V = np.asarray(V, float); T = np.asarray(T, np.int32); atr = np.zeros((len(V), 0)) if atr is None else np.asarray(atr, float).reshape(len(V), -1); W = np.ones(len(V)) if peso is None else np.asarray(peso, float); E = np.zeros(len(T), np.int32) if parte is None else np.asarray(parte, np.int32)
    P, T2, viva = _reduce(np.concatenate([V, atr], 1).copy(), T.copy(), E, W, int(meta), float(borde), 3 + atr.shape[1]); T2, E = T2[viva], E[viva]; us, inv = np.unique(T2, return_inverse=True); return P[us, :3], inv.reshape(-1, 3).astype(np.int32), E, P[us, 3:]

def arruga(V, N, T, c, fuerza=1.0, coyunturas=()):
    """Lo fino de la piel, sobre la malla densa: poros y pliegues, y las arrugas que se juntan en cada coyuntura. coyunturas: [(lugar, eje, radio)]."""
    a = rn(V, 34, 201, 3); b = 1 - np.abs(rn(V + .010 * a[:, None], 62, 202, 2)) * 2.2; d = .0011 * a + .0010 * np.clip(b, -1, 1) + .0005 * rn(V, 150, 203, 2)
    for p, e, r in coyunturas: q = V - np.asarray(p); s = q @ u_(e); l = np.linalg.norm(q, axis=1); w = np.exp(-(l / r) ** 2 * 1.6); d += w * .0019 * (np.abs(np.sin((s + .006 * rn(V, 40, 204, 2)) * 430)) - .65)
    V = V + N * (d * fuerza)[:, None]; return V, f.normales_malla(V, T)
def pliega(V, N, T, tramos, fuerza=1.0, s0=300):
    """Las arrugas de una tela o un cuero sobre la malla densa. tramos: [(a, b, radio, alto, cada, tuerce)]: a lo largo de a-b las arrugas van a lo ancho, corridas en diagonal por `tuerce`, y se cortan solas; `cada`: metros entre una y otra."""
    d = np.zeros(len(V))
    for i, (a, b, r, alto, cada, tu) in enumerate(tramos):
        a, b = np.asarray(a, float), np.asarray(b, float); e = b - a; l = np.linalg.norm(e); e = e / l; q = V - a; y = q @ e; p = q - y[:, None] * e; x = u_(np.cross(e, [.31, .22, .93])); z = np.cross(e, x); an = np.arctan2(p @ x, p @ z); w = sm(r * 1.5, r * .9, np.linalg.norm(p, axis=1)) * sm(-r * .4, r * .3, y) * sm(l + r * .4, l - r * .3, y)
        k = w > 1e-3
        if not k.any(): continue
        P = np.stack([np.cos(an[k]) * .55 + s0 + i * 7, np.sin(an[k]) * .55, (y[k] + tu * np.sin(an[k] * 1.0 + i) * r) / cada], 1); c_ = 1 - np.abs(rn(P, 1.0, s0 + i, 2)) * 2.4; g = sm(-.35, .30, rn(P * [1.4, 1.4, .35], 1.0, s0 + 40 + i, 2)); d[k] += w[k] * (np.clip(c_, -.6, 1) * g + .35 * rn(P, 2.1, s0 + 80 + i, 2)) * alto
    V = V + N * (d * fuerza)[:, None]; return V, f.normales_malla(V, T)
# ---------------------------------------------------------------- lo que cuelga, se cose o se mira igual en los tres
def ondas(u, k, s): f_ = np.shape(u); u = np.ravel(u); return rn(np.stack([u * k, u * 0 + s * 3.7, u * 0 + 1.3], 1), 1, s).reshape(f_)
def campo_de(c): t = c.tabla(); return lambda P: _puntos(np.asarray(P, float).reshape(-1, 3), 0.003, *t)[:2]
def cae(P0, V0, largo, paso, campo, off, sigue=0.55, piso=0.02):
    """Por dónde cae algo que nace en P0 y sale hacia V0: resbala por el cuerpo y después cuelga derecho. Da (hebras x pasos x 3)."""
    p, v = np.array(P0, float), u_(V0); n = int(largo / paso); O = [p.copy()]; g = np.array([0, -1.0, 0])
    for _ in range(n):
        d, N = campo(p); toca = np.clip(1.6 - d / np.maximum(off, 1e-4) * 0.8, 0, 1)[:, None]; t = g - N * np.minimum((N @ g)[:, None], 0) * toca; v = u_(v * sigue + u_(t + 1e-6) * (1 - sigue)); p = p + v * paso; d, N = campo(p); p = p + N * np.maximum(off - d, 0)[:, None]; p[:, 1] = np.maximum(p[:, 1], piso); O.append(p.copy())
    return np.stack(O, 1)
def tira(P, lado, ancho, comba=0.0):
    """Una cinta: el camino P (n x 3), hacia dónde va su ancho y cuánto mide (uno o por punto)."""
    P = np.asarray(P, float); n = len(P); a = np.broadcast_to(np.asarray(ancho, float), (n,)); L = np.broadcast_to(u_(lado), (n, 3)); t = u_(np.gradient(P, axis=0)); L = u_(L - t * (L * t).sum(1, keepdims=True)); m = np.cross(L, t); V = np.stack([P - L * a[:, None] / 2, P + m * comba * a[:, None], P + L * a[:, None] / 2], 1).reshape(-1, 3); T = []
    for i in range(n - 1):
        for k in range(2): q = i * 3 + k; T += [(q, q + 1, q + 4), (q, q + 4, q + 3)]
    T = np.array(T, np.int32); return V, normales_de(V, T), T
def junta(L):
    V, N, T, o = [], [], [], 0
    for v, n, t in L: V.append(v); N.append(n); T.append(t + o); o += len(v)
    return np.concatenate(V), np.concatenate(N), np.concatenate(T)
def cerco(c, campo, hueso, y, n=72, z0=-.015, off=.004, ladea=0.0, lado=0.0):
    """La vuelta que da una correa: por dónde queda la piel a la altura `y` (figura de pie) alrededor de un hueso del tronco. Da puntos (n x 3), hacia afuera y los ángulos (0 adelante, crece hacia su izquierda)."""
    t = np.linspace(0, 2 * math.pi, n + 1)[:-1]; R = c.giro_w(hueso); O = np.array([c.w(hueso, (0, y + ladea * math.cos(a) + lado * math.sin(a), z0)) for a in t]); d = np.stack([np.sin(t), 0 * t, np.cos(t)], 1) @ R.T; r = np.arange(.03, .34, .003); q = campo((O[:, None] + d[:, None] * r[None, :, None]).reshape(-1, 3))[0].reshape(n, -1)
    k = np.where((q > 0).any(1), (q > 0).argmax(1), len(r) - 1); from scipy.ndimage import gaussian_filter1d as gf; rr = gf(r[k], 1.2, mode='wrap') + off; return O + d * rr[:, None], d, t
def correa(P, D, arriba, ancho, grueso, cerrada=True):
    """Una correa plana a lo largo de P: hacia afuera D, `arriba` hacia dónde va el ancho. Cuatro cantos."""
    P, D = np.asarray(P, float), u_(D); n = len(P); A = np.broadcast_to(np.asarray(arriba, float), (n, 3)); t = u_(np.roll(P, -1, 0) - np.roll(P, 1, 0)) if cerrada else u_(np.gradient(P, axis=0)); L = u_(np.cross(t, D)); L = L * np.sign((L * A).sum(1))[:, None]; w = np.broadcast_to(np.asarray(ancho, float), (n,))[:, None] / 2
    V = np.stack([P - L * w, P - L * w + D * grueso, P + L * w + D * grueso, P + L * w], 1).reshape(-1, 3); T = []; m = n if cerrada else n - 1
    for i in range(m):
        a, b = i * 4, ((i + 1) % n) * 4
        for k in range(3): T += [(a + k, b + k, b + k + 1), (a + k, b + k + 1, a + k + 1)]
    if not cerrada: T += [(0, 1, 2), (0, 2, 3), (4 * n - 4, 4 * n - 2, 4 * n - 3), (4 * n - 4, 4 * n - 1, 4 * n - 2)]
    T = np.array(T, np.int32); N = normales_de(V, T)
    if ((N.reshape(n, 4, 3)[:, 1:3].mean(1)) * D).sum(1).mean() < 0: T, N = T[:, ::-1], -N
    return V, N, T
def pega(P, campo, off, veces=14):
    """Lleva unos puntos a quedar a `off` de la superficie de un cuerpo."""
    P = np.array(P, float)
    for _ in range(veces): d, N = campo(P); P = P - N * np.clip(d - off, -.02, .02)[:, None] * .8
    return P
def banda(P, campo, ancho, off=.006, nu=5, n=60, combado=0.0):
    """Una faja de tela que cruza el cuerpo por el camino P (puntos aproximados: se pegan solos). Da la grilla (n x nu x 3) y sus caras. El ancho sale hacia los lados del camino, pegado a la piel."""
    q = pega(curva(P, n), campo, off)
    from scipy.ndimage import gaussian_filter1d as gf
    q = pega(gf(q, 1.5, axis=0, mode='nearest'), campo, off, 4); N = gf(campo(q)[1], 2.0, axis=0, mode='nearest'); t = u_(np.gradient(q, axis=0)); L = u_(np.cross(t, N)); w = np.broadcast_to(np.asarray(ancho, float), (n,)); x = np.linspace(-.5, .5, nu)
    G = np.stack([pega(q + L * (w * a)[:, None], campo, off + combado * (1 - (2 * a) ** 2), 6) for a in x], 1); T = caras(n, nu)[1]; V = G.reshape(-1, 3); M = normales_de(V, T)
    if (M * np.repeat(N, nu, 0)).sum(1).mean() < 0: T = T[:, ::-1]
    return G, T
def orejas(P):
    """Un contorno plano (n x 2, en contra del reloj) en triángulos."""
    P = np.asarray(P, float); I = list(range(len(P))); T = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))) < 0: I = I[::-1]
    while len(I) > 3:
        for k in range(len(I)):
            a, b, c = I[k - 1], I[k], I[(k + 1) % len(I)]
            if cr(P[a], P[b], P[c]) <= 1e-12 or any(cr(P[a], P[b], P[j]) >= 0 and cr(P[b], P[c], P[j]) >= 0 and cr(P[c], P[a], P[j]) >= 0 for j in I if j not in (a, b, c)): continue
            T.append((a, b, c)); I.pop(k); break
        else: I.pop(0)
    return T + [tuple(I)]
def extruye(P, grueso, bisel=0.0):
    """Una tabla o una chapa: el contorno (x, y) con grueso en z (de -g/2 a g/2)."""
    P = np.asarray(P, float); n = len(P); T0 = orejas(P); g = grueso / 2; a = np.concatenate([np.c_[P, np.full(n, g)], np.c_[P, np.full(n, -g)]]); T = [(a_, b, c) for a_, b, c in T0] + [(c + n, b + n, a_ + n) for a_, b, c in T0]; s = 1 if sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)) > 0 else -1
    for i in range(n): j = (i + 1) % n; q = [(i, i + n, j + n), (i, j + n, j)]; T += q if s > 0 else [x[::-1] for x in q]
    return a, np.array(T, np.int32)
def loft(R, tapas=True):
    """Anillos iguales (m x k x 3) unidos uno con otro, cerrados en las puntas."""
    R = np.asarray(R, float); m, k, _ = R.shape; V = R.reshape(-1, 3); T = []
    for i in range(m - 1):
        for j in range(k): a, b = i * k + j, i * k + (j + 1) % k; T += [(a, b, b + k), (a, b + k, a + k)]
    if tapas:
        for j in range(1, k - 1): T += [(0, j + 1, j), ((m - 1) * k, (m - 1) * k + j, (m - 1) * k + j + 1)]
    T = np.array(T, np.int32); v = V[T]; T = T[np.linalg.norm(np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]), axis=1) > 1e-10]; v = V[T]; vol = (v[:, 0] * np.cross(v[:, 1], v[:, 2])).sum()
    return V, T if vol > 0 else T[:, ::-1]
def cantos(V, T, ang=38, *atr):
    """Parte los puntos donde la cara dobla: filos y tablas con el canto vivo. Da V, N, T y lo que se le pase por punto."""
    V, T = np.asarray(V, float), np.asarray(T); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ar = np.linalg.norm(n, axis=1); n = u_(n); co = math.cos(math.radians(ang)); de = [[] for _ in V]; NV, NN, Tn, orig = [], [], T.copy(), []
    for t in range(len(T)):
        for k in range(3): de[T[t, k]].append((t, k))
    for v, L in enumerate(de):
        gr = []
        for t, k in sorted(L, key=lambda q: -ar[q[0]]):
            for g in gr:
                if u_(g[0]) @ n[t] > co: g[0] = g[0] + n[t] * ar[t]; g[1].append((t, k)); break
            else: gr.append([n[t] * ar[t], [(t, k)]])
        for g in gr:
            i = len(NV); NV.append(V[v]); NN.append(u_(g[0])); orig.append(v)
            for t, k in g[1]: Tn[t, k] = i
    o = np.array(orig); return (np.array(NV), np.array(NN), Tn.astype(np.int32), *[np.asarray(a)[o] for a in atr])
CRUZ = [((-.30, -.30), (.30, -.30), (.30, .30), (-.30, .30)), ((-.30, .30), (.30, .30), (.52, 1.0), (-.52, 1.0)), ((.30, -.30), (-.30, -.30), (-.52, -1.0), (.52, -1.0)), ((.30, .30), (.30, -.30), (1.0, -.52), (1.0, .52)), ((-.30, -.30), (-.30, .30), (-1.0, .52), (-1.0, -.52))]
def cruz_en(G, i, tam, alza=.0022):
    """Una cruz paté cosida sobre una banda (grilla n x nu x 3), centrada en la fila i. `tam`: medio lado en metros."""
    from scipy.ndimage import map_coordinates as mc
    n, nu, _ = G.shape; pl = np.linalg.norm(G[min(n - 1, int(i) + 1)] - G[int(i)], axis=1).mean(); pw = np.linalg.norm(np.diff(G, axis=1), axis=2)[int(i)].mean(); V, T = [], []; V0 = G.reshape(-1, 3); T0 = caras(n, nu)[1]; N0 = normales_de(V0, T0).reshape(n, nu, 3)
    for q in CRUZ: a = len(V); V += [(i + y * tam / pl, (nu - 1) / 2 + x * tam / pw) for x, y in q]; T += [(a, a + 1, a + 2), (a, a + 2, a + 3)]
    V = np.array(V); at = lambda A: np.stack([mc(A[:, :, k], V.T, order=1, mode='nearest') for k in range(3)], 1); return at(G), u_(at(N0)), np.array(T, np.int32), alza
def torno(perfil, n=10):
    """Un perfil (r, y) girado: copas, pomos, frascos."""
    P = np.asarray(perfil, float); m = len(P); a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; V = np.stack([np.outer(P[:, 0], np.cos(a)), np.repeat(P[:, 1:2], n, 1), np.outer(P[:, 0], np.sin(a))], -1).reshape(-1, 3); i, k = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); k2 = (k + 1) % n; a, b, c_, d = i * n + k, i * n + k2, (i + 1) * n + k2, (i + 1) * n + k; T = np.concatenate([np.stack([a, c_, b], -1).reshape(-1, 3), np.stack([a, d, c_], -1).reshape(-1, 3)]).astype(np.int32)
    v = V[T]; ok = np.linalg.norm(np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]), axis=1) > 1e-10; T = T[ok]; return V, normales_de(V, T), T
PUNO = ((5, 66, 92, 58), (1, 70, 94, 58), (-3, 74, 94, 56), (-7, 78, 92, 54), (0, 0, 0)); PULGAR_P = ((34, 36), (4, 44), (-46, 26))                # la mano cerrada sobre un mango
def punto_mano(y, z): y = u_(y); z = u_(np.array(z, float) - y * (np.array(z, float) @ y)); return qnor(cu.qdem(np.stack([np.cross(y, z), y, z], 1)))      # la mano: hacia dónde van los nudillos y hacia dónde el pulgar
def lugar_puno(c, s, km, tumba=16):
    """El lugar del mango en la mano cerrada (`km`: el tamaño que se le dio a la mano): origen y ejes (de canto, hacia la punta, hacia el filo)."""
    i = c.esq.i['hand_l' if s > 0 else 'hand_r']; T, R = c.T[i], qmat(c.Q[i]) * np.array([s, 1, 1]); a = math.radians(tumba); y = u_(R[:, 2] * math.cos(a) + R[:, 1] * math.sin(a)); z = u_(R[:, 1] * math.cos(a) - R[:, 2] * math.sin(a)); return T + R @ (np.array([.0285, .0740, .000]) * km * c.e), np.stack([np.cross(y, z), y, z], 1)
def manto(V, N, T, base, claro, hondo_, s0=300, it=6, gasto=.7, veta=.55):
    """La pintura de siempre: manchas grandes, lo hondo oscuro y el canto gastado. Da el color, dos ruidos y la curvatura."""
    n1, n2 = rn(V, 8, s0, 3), rn(V, 27, s0 + 1, 2); cv = hondo(V, N, T, it); col = mez(base, claro, sm(-.05, .55, n1 + .3 * n2) * veta); col = mez(col, hondo_, sm(.02, .55, -n1 + .2 * n2) * .45); col = mez(col, hondo_, sm(.47, .30, cv) * .85); return mez(col, claro, sm(.55, .75, cv) * gasto), n1, n2, cv
def junta_piezas(O, o=None, R=None):
    """Varias piezas (V, T, color, materia, canto en grados) en una sola malla con los cantos vivos."""
    V, N, T, K, M, n = [], [], [], [], [], 0
    for v, t, co, ma, an in O: q = np.concatenate([np.broadcast_to(co, (len(v), 3)), np.broadcast_to(ma, (len(v), 4))], 1); v, m, t, q = cantos(v, t, an, q); V.append(v); N.append(m); T.append(t + n); K.append(q[:, :3]); M.append(q[:, 3:]); n += len(v)
    V, N, T, K, M = map(np.concatenate, (V, N, T, K, M)); return (V @ R.T + o, N @ R.T, T, K, M) if o is not None else (V, N, T, K, M)
def camino(V, P):
    """Por dónde va cada punto a lo largo de una línea quebrada (0, 1, 2... en cada quiebre) y a qué distancia le queda."""
    m = np.full(len(V), 9.0); t = np.zeros(len(V))
    for i in range(len(P) - 1): a, b = np.asarray(P[i]), np.asarray(P[i + 1]); d = b - a; q = np.clip((V - a) @ d / (d @ d), 0, 1); r = np.linalg.norm(V - a - q[:, None] * d, axis=1); k = r < m; m[k] = r[k]; t[k] = i + q[k]
    return t, m
def u_rot(n, a): n = u_(n); x = u_(np.cross(n, [0.3, 0.2, 0.9])); y = np.cross(n, x); return np.stack([x * math.cos(a) + y * math.sin(a), n, y * math.cos(a) - x * math.sin(a)], 1)
def tapa(p, eje, r, hueso_r, dado, lado=None):
    """Lo que se ve cuando esa parte se corta: carne hundida, el canto desgarrado y el hueso. Cerrada, se ve de los dos lados."""
    q = np.random.default_rng(dado); n = 11; R = u_rot(eje, 0.0); a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; j = 1 + q.normal(0, .07, n); A = []
    for f_, y in ((.0, -.012), (.62, -.016), (1.03, -.004), (1.06, .006), (.80, .010 + 0), (.46, .004)): A.append(np.stack([np.cos(a) * r * f_ * (j if f_ > .5 else 1), y + q.normal(0, .0035, n) * (f_ > .3), np.sin(a) * r * f_ * (j if f_ > .5 else 1)], 1))
    b = hueso_r; A += [np.stack([np.cos(a) * b, np.full(n, .004), np.sin(a) * b], 1), np.stack([np.cos(a) * b * .92, .020 + q.normal(0, .004, n), np.sin(a) * b * .92], 1), np.stack([np.cos(a) * b * .45, np.full(n, .014), np.sin(a) * b * .45], 1), np.zeros((n, 3)) + [0, .010, 0]]
    V = np.concatenate(A); m = len(A); T = caras(m, n)[1]; i, k = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); k2 = (k + 1) % n; T = np.concatenate([np.stack([i * n + k, (i + 1) * n + k, (i + 1) * n + k2], -1).reshape(-1, 3), np.stack([i * n + k, (i + 1) * n + k2, i * n + k2], -1).reshape(-1, 3)]).astype(np.int32); col = np.concatenate([np.tile(x, (n, 1)) for x in ((.24, .05, .05), (.34, .07, .065), (.40, .10, .09), (.46, .12, .10), (.36, .05, .05), (.22, .03, .035), (.70, .60, .46), (.86, .80, .66), (.34, .12, .10), (.20, .05, .05))])
    V = V @ R.T + p; N = normales_de(V, T); s = np.sign(((V - p) * N).sum(1).mean()); return V, N * s, T if s > 0 else T[:, ::-1], col
def mirar(V, N, T, A, M, sal, rumbos=(45, 0, -45, 135, 180, -90), k=6, tam=(74, 96), pie=(37, 84), luz=None, col=6, chico=True, vale=None):
    """Grande y a la medida del juego (los ocho lados, con la luna sola y con un fuego cerca), en una sola hoja."""
    from PIL import Image
    H = [hoja([pinta(V, N, A, M, T, r, k, tam, luz=luz or DIA, pie=pie, vale=vale) for r in rumbos], col, 1)] + ([hoja([juega(V, N, A, M, T, r * 45 + 45, 1, tam, pie, l, vale) for r in range(8)], 8, 3) for l in (JUEGO, FUEGO)] if chico else []); O = Image.new('RGB', (max(a.width for a in H), sum(a.height for a in H)), (8, 9, 11)); y = 0
    for a in H: O.paste(a, (0, y)); y += a.height
    O.save(sal)
ETI = np.array([[.62, .66, .68], [.64, .68, .69], [.66, .70, .70], [.9, .95, .85], [.10, .05, .05], [.12, .11, .10], [.85, .80, .66], [.20, .08, .10], [.88, .82, .68], [.42, .44, .48]])
def crudo(L, sal, **k):
    """Varias mallas (V, N, T, etiqueta o color) sin pintar todavía."""
    V, N, T, A, o = [], [], [], [], 0
    for v, n, t, g in L: V.append(v); N.append(n); T.append(t + o); o += len(v); A.append(ETI[np.minimum(g, 9)] if np.ndim(g) == 1 and np.asarray(g).dtype.kind == 'i' else np.broadcast_to(np.asarray(g, float), (len(v), 3)))
    V, N, T, A = map(np.concatenate, (V, N, T, A)); mirar(V, N, T, np.concatenate([A, np.ones((len(V), 1))], 1), np.tile([.6, 0, 0, 0], (len(V), 1)), sal, **k)
# ---------------------------------------------------------------- pesos: cuánto sigue cada punto a cada hueso, por el camino de adentro de la carne (un brazo pegado al costado no se lleva la panza)
def pesos_carne(P, c, huesos, h=0.018, fuerza=3.2, n=4, extra=None):
    """`c`: la Carne; `huesos`: nombres. `extra`: {hueso: (a, b)} tramos propios (la quijada). Da índices (n x 4) y pesos."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra; from scipy.spatial import cKDTree
    e = c.esq; T = c.T; A = c.tabla(); lo, hi = P.min(0) - 0.05, P.max(0) + 0.05; m = np.ceil((hi - lo) / h).astype(int) + 1; G = np.stack(np.meshgrid(*[np.arange(k) for k in m], indexing='ij'), -1).reshape(-1, 3); X = lo + G * h; d = _puntos(X, 0.0, *A)[0]; ok = d < h * 0.45; ix = np.full(len(X), -1); ix[ok] = np.arange(ok.sum()); X = X[ok]; G = G[ok]; ix = ix.reshape(m); nn = len(X); F, K, W = [], [], []
    for a in range(-1, 2):
        for b in range(-1, 2):
            for q in range(-1, 2):
                if (a, b, q) <= (0, 0, 0): continue
                g = G + [a, b, q]; v = ((g >= 0) & (g < m)).all(1); j = np.full(nn, -1); j[v] = ix[g[v, 0], g[v, 1], g[v, 2]]; k = j >= 0; F.append(np.arange(nn)[k]); K.append(j[k]); W.append(np.full(k.sum(), h * math.sqrt(a * a + b * b + q * q)))
    F, K, W = map(np.concatenate, (F, K, W)); M = coo_matrix((W, (F, K)), (nn, nn)).tocsr(); t = cKDTree(X); O = []
    for b in huesos:
        i = e.i[b]
        if extra and b in extra: p0, p1 = extra[b]
        else:
            hj = [j for j in e.hijos(i) if e.n[j] in huesos or e.n[j] in cu.NUCLEO]; p0 = T[i]; fin = {'Head': 0.16, 'hand': 0.10, 'ball': 0.05}.get(b.split('_')[0], 0.06); p1 = T[hj[0]] if hj and not b.startswith('Head') else T[i] + qrot(c.Q[i], [0, fin, 0])
            if b == 'pelvis': p1 = T[e.i['spine_01']]
            if b == 'spine_03': p1 = T[e.i['neck_01']]
        s = np.unique(t.query(p0 + (p1 - p0) * np.linspace(0.04, 0.96, 14)[:, None])[1]); O.append(dijkstra(M, directed=False, indices=s, min_only=True))
    D = np.stack(O, 1); D = np.where(np.isfinite(D), D, 5.0); q, j = t.query(P, k=6); w = 1 / (q + 1e-4) ** 2; w /= w.sum(1, keepdims=True); d = (D[j] * w[..., None]).sum(1) + 0.004; r = (d.min(1, keepdims=True) / d) ** fuerza; return mejores(r, np.array([e.i[b] for b in huesos]), n)
def mejores(W, ids, n=4, corte=0.03):
    """De una tabla de pesos (puntos x huesos) a los cuatro que más mandan, que suman 1."""
    n_ = min(n, W.shape[1]); o = np.argsort(-W, 1)[:, :n_]; w = np.take_along_axis(W, o, 1); w = np.where(w < corte * w[:, :1], 0, w); w = w / w.sum(1, keepdims=True); I = np.asarray(ids)[o]; I = np.where(w > 0, I, 0)
    if n_ < 4: I = np.pad(I, ((0, 0), (0, 4 - n_))); w = np.pad(w, ((0, 0), (0, 4 - n_)))
    return I, w
def copia_pesos(P, Q, I, W, k=8, nb=80):
    """Los pesos de una tela o un adorno apoyado: el promedio de la piel más cercana."""
    from scipy.spatial import cKDTree
    d, j = cKDTree(Q).query(P, k=k); w = 1 / (d + 0.004) ** 2; w /= w.sum(1, keepdims=True); M = np.zeros((len(P), nb))
    for a in range(k):
        for b in range(4): np.add.at(M, (np.arange(len(P)), I[j[:, a], b]), w[:, a] * W[j[:, a], b])
    return M
def uno(n, i): I = np.zeros((n, 4), int); I[:, 0] = i; W = np.zeros((n, 4)); W[:, 0] = 1; return I, W

# ---------------------------------------------------------------- una pieza del cuerpo: la escultura densa con su pintura, y lo que de ella va al juego
class Masa:
    """V, N, T densos; C (rgb de 0 a 1, sRGB), M (aspereza, metal, deja pasar, brilla), I/W los pesos, parte (por triángulo o uno), grupo, rig (1 duro, 0 suelto), meta de triángulos, cuida (dónde gastar más puntos)."""
    def __init__(s, nombre, V, N, T, C, M=(0.6, 0, 0, 0), pesos=None, parte=0, grupo=0, rig=1.0, meta=500, cuida=None, color=0.010, liviana=0.33, borde=60.0):
        n = len(V); s.nombre, s.V, s.N, s.T = nombre, np.asarray(V, float), np.asarray(N, float), np.asarray(T, np.int32); s.C = np.broadcast_to(np.asarray(C, float), (n, 3)).copy(); s.M = np.broadcast_to(np.asarray(M, float), (n, 4)).copy(); s.I, s.W = pesos if pesos is not None else uno(n, 0); s.parte = np.broadcast_to(np.asarray(parte), (len(T),)).copy(); s.grupo = np.broadcast_to(np.asarray(grupo), (len(T),)).copy()
        s.rig = np.broadcast_to(np.asarray(rig, float), (n,)).copy(); s.ao = np.ones(n); s.meta, s.cuida, s.color, s.liviana, s.borde = meta, cuida, color, liviana, borde
    def cuaja(s):
        """La malla del juego: menos triángulos donde es liso, y en cada punto el promedio de lo pintado a su alrededor."""
        from scipy.spatial import cKDTree
        import fast_simplification as fs
        V, T, P = s.V, s.T, s.parte * 1000 + s.grupo; W = np.ones(len(V)) if s.cuida is None else np.asarray(s.cuida, float)
        if len(T) <= s.meta: s.j = (V, s.N, T, P, s.C, s.M, s.ao, s.I, s.W, s.rig); return s
        A = np.concatenate([s.C * s.color, s.M[:, 3:4] * s.color * 2], 1); v, t, p, _ = reduce(V, T, s.meta, A, W, P, s.borde); k = cKDTree(np.concatenate([v, normales_de(v, t) * 0.02], 1)); d, j = k.query(np.concatenate([V, s.N * 0.02], 1), distance_upper_bound=0.09); ok = j < len(v); j, w = j[ok], (1 / (0.006 + d) ** 2)[ok] * area_de(V, T)[ok]; m = np.zeros(len(v)); np.add.at(m, j, w); vacio = m <= 0; m = np.maximum(m, 1e-12)
        cerca = cKDTree(V).query(v)[1]
        def med(x): o = np.zeros((len(v),) + x.shape[1:]); np.add.at(o, j, x[ok] * (w if x.ndim == 1 else w[:, None])); o = o / (m if x.ndim == 1 else m[:, None]); o[vacio] = x[cerca][vacio]; return o
        N = u_(med(s.N)); C = med(s.C); M = med(s.M); ao = med(s.ao); r = med(s.rig); nb = int(s.I.max()) + 1; X = np.zeros((len(v), nb))
        for a in range(4): np.add.at(X, (j, s.I[ok, a]), w * s.W[ok, a])
        X[vacio] = 0
        for a in range(4): np.add.at(X, (np.arange(len(v))[vacio], s.I[cerca[vacio], a]), s.W[cerca[vacio], a])
        I, W = mejores(X / np.maximum(X.sum(1, keepdims=True), 1e-9), np.arange(nb)); q = np.zeros(len(v)); np.add.at(q, j, w * ((V[ok] - v[j]) * N[j]).sum(1)); v = v + N * np.clip(q / m, -0.006, 0.006)[:, None] * 0.7; s.j = (v, N, t, p, C, M, ao, I, W, r); return s
def normales_de(V, T): return f.normales_malla(V, T)
def area_de(V, T): a = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); o = np.zeros(len(V)); [np.add.at(o, T[:, k], a) for k in range(3)]; return o + 1e-12
def oclusion_j(masas, solo=None, h=0.014, largo=0.42, rayos=150, fuerza=1.0):
    """Cuánto cielo ve cada punto de la malla del juego, con lo denso de todas las piezas que van juntas."""
    from scipy import ndimage
    P = np.concatenate([m.V for m in masas]); a, b = P.min(0) - 0.12, P.max(0) + 0.12; n = np.ceil((b - a) / h).astype(int) + 1; S = np.ones(n, bool)
    for m in masas:
        A, B, K = m.V[m.T[:, 0]], m.V[m.T[:, 1]], m.V[m.T[:, 2]]; k = max(2, int(np.ceil(np.percentile(np.linalg.norm(B - A, axis=1), 95) / h * 1.5)))
        for i in range(k + 1):
            for j in range(k + 1 - i): q = np.floor((A + (B - A) * i / k + (K - A) * j / k - a) / h + 0.5).astype(int); S[q[:, 0], q[:, 1], q[:, 2]] = False
    G = (ndimage.distance_transform_edt(S) * h).astype(np.float64); g = (1 + 5 ** 0.5) / 2; i = np.arange(rayos) + 0.5; z = 1 - 2 * i / rayos; r = np.sqrt(1 - z * z); fi = 2 * np.pi * i / g; Di = np.stack([r * np.cos(fi), r * np.sin(fi), z], 1)
    for m in masas:
        if solo and m.nombre not in solo: continue
        q = list(m.j); q[6] = np.clip(f._ao(q[0], q[1], G, a, h, Di, largo), 0, 1) ** fuerza; m.j = tuple(q)
def hondo(V, N, T, it=3):
    """Curvatura: 0 en lo hondo, 0,5 liso, 1 en el canto."""
    p = f.Pieza('x', V, N, T); f.curvatura(p, it); return p.curva

def juntos(masas, grupos=None, denso=False, partes=None):
    """Una variante lista para mirar: V, N, T, color con oclusión y materia."""
    V, N, T, C, M, o = [], [], [], [], [], 0
    for m in masas:
        v, n, t, p, c, mm, ao = (m.V, m.N, m.T, m.parte * 1000 + m.grupo, m.C, m.M, m.ao) if denso else m.j[:7]; g = p % 1000; k = (p // 1000 < 100) & ((g == 0) | np.isin(g, grupos if grupos is not None else np.unique(g)))
        if not k.any(): continue
        V.append(v); N.append(n); T.append(t[k] + o); C.append(np.concatenate([c, ao[:, None]], 1)); M.append(mm); o += len(v)
    return tuple(np.concatenate(x) for x in (V, N, T, C, M))
# ---------------------------------------------------------------- el archivo del juego
PARTES = {'torso': 0, 'cabeza': 1, 'brazo_l': 2, 'antebrazo_l': 3, 'brazo_r': 4, 'antebrazo_r': 5, 'muslo_l': 6, 'pierna_l': 7, 'muslo_r': 8, 'pierna_r': 9, 'ropa': 10, 'arma': 11}
DE_HUESO = {'Head': 1, 'upperarm_l': 2, 'lowerarm_l': 3, 'hand_l': 3, 'upperarm_r': 4, 'lowerarm_r': 5, 'hand_r': 5, 'thigh_l': 6, 'calf_l': 7, 'foot_l': 7, 'ball_l': 7, 'thigh_r': 8, 'calf_r': 9, 'foot_r': 9, 'ball_r': 9}
def parte_de(T, I, W, esq, mas=None):
    """La parte de cada triángulo, por el hueso que más manda."""
    d = {**DE_HUESO, **(mas or {})}; t = np.array([d.get(n, 0) for n in esq.n]); S = np.zeros((len(I), 12))
    for a in range(4): np.add.at(S, (np.arange(len(I)), t[I[:, a]]), W[:, a])
    return S[T].sum(1).argmax(1)
def liviana_de(V, T, p, meta):
    """Menos triángulos con los mismos puntos: junta y vuelve cada punto al más cercano de los que ya hay."""
    from scipy.spatial import cKDTree
    if len(T) <= meta: return T, p
    v, t, q, _ = reduce(V, T, meta, None, None, p, 30.0); o = np.empty_like(t); O, Q = [], []
    for k in np.unique(p):
        us = np.unique(T[p == k]); i = q == k
        if i.any(): o = us[cKDTree(V[us]).query(v[t[i]])[1]]; b = (o[:, 0] != o[:, 1]) & (o[:, 1] != o[:, 2]) & (o[:, 0] != o[:, 2]); O.append(o[b]); Q.append(q[i][b])
    return np.concatenate(O), np.concatenate(Q)
def escribe_c3d(ruta, id_, masas, esq, clips, alto, extra=None):
    """Todo junto en un .c3d. Los puntos de dos partes o dos grupos distintos nunca se comparten: un triángulo entero se prende o se apaga."""
    B = dict(p=[], n=[], c=[], m=[], i=[], w=[], q=[]); T0, T1, P0, P1 = [], [], [], []; o = 0
    for s in masas:
        v, N, t, p, C, M, ao, I, W, r = s.j; t1, p1 = liviana_de(v, t, p, max(4, int(len(t) * s.liviana))) if s.liviana < 1 else (t, p); cl = {}
        for a, b, A_ in ((t, p, 0), (t1, p1, 1)):
            for k in np.unique(b): cl.setdefault(int(k), [None, None])[A_] = a[b == k]
        for k, (x, y) in sorted(cl.items()):
            us = np.unique(np.concatenate([q.ravel() for q in (x, y) if q is not None])); g = np.full(len(v), -1); g[us] = np.arange(len(us)) + o; n = len(us); parte, grupo = k // 1000, k % 1000; B['p'].append(v[us]); B['n'].append(N[us]); B['c'].append(np.concatenate([C[us], ao[us, None]], 1)); B['m'].append(M[us]); B['i'].append(I[us]); B['w'].append(W[us]); B['q'].append(np.stack([np.full(n, parte), np.full(n, grupo), np.clip(np.round(r[us] * 235 + 20), 20, 255), np.zeros(n)], 1)); o += n
            if x is not None: T0.append(g[x]); P0 += [k] * len(x)
            if y is not None: T1.append(g[y]); P1 += [k] * len(y)
    V, N, C, M, I, W, Q = (np.concatenate(B[k]) for k in 'pncmiwq'); n = len(V); assert n < 65536
    b = bytearray(); at = {}
    def pon(x):
        while len(b) % 4: b.append(0)
        a = len(b); b.extend(x); return a
    lo, hi = V.min(0), V.max(0); esc = np.maximum((hi - lo) / 65000, 1e-7); ori = (lo + hi) / 2; q = np.zeros((n, 4), '<i2'); q[:, :3] = np.round((V - ori) / esc); at['position'] = dict(off=pon(q.tobytes()), tipo='i16', esc=[float(x) for x in esc], ori=[float(x) for x in ori])
    q = np.zeros((n, 4), 'i1'); q[:, :3] = np.round(u_(N) * 127); at['normal'] = dict(off=pon(q.tobytes()), tipo='i8'); u8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype('u1'); at['color'] = dict(off=pon(u8(C).tobytes()), tipo='u8'); at['mat'] = dict(off=pon(u8(M).tobytes()), tipo='u8')
    w = np.round(W / W.sum(1, keepdims=True) * 255).astype(int); w[np.arange(n), w.argmax(1)] += 255 - w.sum(1); at['skinIndex'] = dict(off=pon(np.where(w > 0, I, 0).astype('u1').tobytes()), tipo='u8'); at['skinWeight'] = dict(off=pon(w.astype('u1').tobytes()), tipo='u8'); at['parte'] = dict(off=pon(Q.astype('u1').tobytes()), tipo='u8'); lods = []
    for T, P in ((T0, P0), (T1, P1)):
        T = np.concatenate(T); P = np.array(P); k = np.argsort(P, kind='stable'); T, P = T[k], P[k]; off = pon(T.astype('<u2').tobytes()); r = []
        for z in np.unique(P): i = np.nonzero(P == z)[0]; r.append(dict(off=int(i[0] * 3), n=int(len(i) * 3), parte=int(z // 1000), grupo=int(z % 1000)))
        lods.append(dict(off=off, n=int(T.size), t='u16', rangos=r))
    TT, QQ = esq.mundo(); R = qmat(QQ); inv = np.zeros((len(esq.n), 4, 4)); inv[:, :3, :3] = R.transpose(0, 2, 1); inv[:, :3, 3] = -np.einsum('bji,bj->bi', R, TT); inv[:, 3, 3] = 1; oi = pon(inv.transpose(0, 2, 1).astype('<f4').tobytes()); L = []
    for c in clips:
        z = np.zeros(len(c['q']), dtype=[('r', '<f4', 3), ('q', '<i2', (len(esq.n), 4))]); z['r'] = c['r']; z['q'] = np.round(cu.qseguido(qnor(c['q'])) * 32767); L.append(dict(n=c['n'], dur=round(float(c['dur']), 5), fps=c['fps'], cuadros=len(c['q']), bucle=bool(c.get('bucle')), ev={k: round(float(v), 4) for k, v in c.get('ev', {}).items()}, **({'zancada': round(float(c['zancada']), 4)} if 'zancada' in c else {}), off=pon(z.tobytes())))
    J = dict(v=1, id=id_, alto=alto, vertices=n, atr=at, lods=lods, huesos=[dict(n=a, p=int(p), t=[round(float(x), 6) for x in t], q=[round(float(x), 7) for x in k]) for a, p, t, k in zip(esq.n, esq.p, esq.t, qnor(esq.q))], inv=oi, clips=L, partes={str(v): k for k, v in PARTES.items()}, **(extra or {})); j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4); os.makedirs(os.path.dirname(ruta), exist_ok=True)
    while len(b) % 4: b.append(0)
    open(ruta, 'wb').write(b'C3D1' + struct.pack('<I', len(j)) + j + bytes(b)); print(f'{ruta}: {n} puntos, {lods[0]["n"] // 3} triángulos ({lods[1]["n"] // 3} la liviana), {len(esq.n)} huesos, {len(L)} clips, {(len(j) + len(b) + 8) / 1024:.0f} KB', flush=True); return J

def ficha(id_, esq, datos, cad, clips):
    """La ficha que lee el juego (`src/mundo3d/cuerpos/<id>.json`). Las cadenas salen de los huesos (nombre_1, nombre_2...); las zancadas y lo que dura cada golpe, de los clips. `cad`: {nombre de la cadena: dict(rigidez, peso, viento, freno, grupo)}."""
    L = []
    for n, d in cad.items():
        h = [x for x in esq.n if x.startswith(n + '_') and x[len(n) + 1:].isdigit()]
        if h: L.append(dict(huesos=h, **d))
    K = {k['n']: k for k in clips}; J = dict(id=id_, **datos); J['cadenas'] = L
    for a in J.get('marchas', []): k = K[a['clip']]; a['zancada'] = round(float(k['zancada']), 3); a['natural'] = round(float(k['zancada']) / float(k['dur']), 2)
    falta = [x['clip'] for v in J.get('acciones', {}).values() for x in (v if isinstance(v, list) else [v] if 'clip' in v else list(v.values())) if x['clip'] not in K]; assert not falta, ('sin clip', falta)
    r = f'{RAIZ}/src/mundo3d/cuerpos/{id_}.json'; os.makedirs(os.path.dirname(r), exist_ok=True); open(r, 'w').write(json.dumps(J, ensure_ascii=False, indent=1) + '\n'); print(r, f'{len(L)} cadenas', flush=True); return L

# ---------------------------------------------------------------- el retrato grande (Cycles): la escultura densa con el esqueleto puesto, de noche y con lluvia
def posa(m, esq, q=None, r=None, denso=True):
    """Una Masa en una postura."""
    V, N, I, W = (m.V, m.N, m.I, m.W) if denso else (m.j[0], m.j[1], m.j[7], m.j[8]); T, Q = esq.mundo(q, r); T0, Q0 = esq.mundo(); R = qmat(qmul(Q, qinv(Q0))); t = T - np.einsum('bij,bj->bi', R, T0); Rv = np.einsum('vk,vkij->vij', W, R[I]); tv = np.einsum('vk,vki->vi', W, t[I]); return np.einsum('vij,vj->vi', Rv, V) + tv, u_(np.einsum('vij,vj->vi', Rv, N))
def retrato(masas, esq, sal, grupos, q=None, r=None, rumbo=30, ojo=(0.9, 1.15, 4.2), mira=(0.0, 0.86, 0.0), tam=(1000, 1250), lente=70, muestras=64, denso=True, luces=None, expo=0.0, extra=None, piso=True, brilla=2.2):
    """luces: [(lugar, color, fuerza, tamaño)] en nuestro sentido (Y arriba)."""
    import bpy; from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = muestras; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = tam; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = expo; sc.cycles.max_bounces = 4; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.010, 0.016, 0.024, 1); lin = lambda x: np.where(x <= .04045, x / 12.92, ((np.maximum(x, 0) + .055) / 1.055) ** 2.4); a = math.radians(rumbo); G = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    for k, m in enumerate(masas):
        g = m.grupo; ok = (m.parte < 100) & ((g == 0) | np.isin(g, grupos))
        if denso: T, C_, M_, ao = m.T[ok], m.C, m.M, np.ones(len(m.V))
        else: p = m.j[3]; T = m.j[2][(p // 1000 < 100) & ((p % 1000 == 0) | np.isin(p % 1000, grupos))]; C_, M_, ao = m.j[4], m.j[5], m.j[6]
        if not len(T): continue
        V, N = posa(m, esq, q, r, denso); V, N = a_bl(V @ G.T), a_bl(N @ G.T); me = bpy.data.meshes.new(f'm{k}'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(len(T) * 3); me.loops.foreach_set('vertex_index', T.astype(np.int32).ravel()); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(0, len(T) * 3, 3, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(T), bool))
        if not denso: me.normals_split_custom_set_from_vertices(N.astype(np.float32))
        o = bpy.data.objects.new(f'o{k}', me); sc.collection.objects.link(o)
        for n, X in (('c', np.concatenate([lin(C_), np.ones((len(V), 1))], 1)), ('m', np.stack([M_[:, 0], M_[:, 1], M_[:, 3], M_[:, 2]], 1))): at = me.color_attributes.new(n, 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', X.astype(np.float32).ravel())
        mt = bpy.data.materials.new(f'k{k}'); mt.use_nodes = True; nt = mt.node_tree; b = nt.nodes['Principled BSDF']; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'c'; vm = nt.nodes.new('ShaderNodeVertexColor'); vm.layer_name = 'm'; se = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(vm.outputs[0], se.inputs[0]); nt.links.new(vc.outputs[0], b.inputs['Base Color']); nt.links.new(se.outputs[0], b.inputs['Roughness']); nt.links.new(se.outputs[1], b.inputs['Metallic']); nt.links.new(vc.outputs[0], b.inputs['Emission Color']); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = brilla; nt.links.new(se.outputs[2], mu.inputs[0]); nt.links.new(mu.outputs[0], b.inputs['Emission Strength'])
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 190; no.inputs['Detail'].default_value = 3; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .16; bu.inputs['Distance'].default_value = .002; nt.links.new(no.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal']); me.materials.append(mt)
    if piso:
        bpy.ops.mesh.primitive_plane_add(size=14); o = bpy.context.object; mt = bpy.data.materials.new('piso'); mt.use_nodes = True; nt = mt.node_tree; b = nt.nodes['Principled BSDF']; no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 5; no.inputs['Detail'].default_value = 8; cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.004, .005, .004, 1); cr.color_ramp.elements[1].color = (.030, .027, .020, 1); nt.links.new(no.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .45; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .05; nt.links.new(no.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal']); o.data.materials.append(mt)
    for pos, col, pot, ta in (luces or [((-2.6, 3.4, -2.4), (.55, .74, 1.0), 520, .5), ((-2.4, 2.6, 2.2), (.60, .74, 1.0), 120, 1.0), ((2.3, 1.5, 2.0), (1.0, .56, .26), 95, .35)]):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = pot; l.color = col; l.size = ta; o = bpy.data.objects.new('l', l); p = a_bl(np.array(pos, float)); o.location = p; o.rotation_euler = (Vector(a_bl(np.array(mira, float))) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = a_bl(np.array(ojo, float)); o.rotation_euler = (Vector(a_bl(np.array(mira, float))) - Vector(o.location)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lente; sc.collection.objects.link(o); sc.camera = o; sc.render.filepath = sal; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
