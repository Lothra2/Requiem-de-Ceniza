"""El pelo de la arcanista, mecha por mecha, como en su hoja: raya al medio, peinado hacia atrás por encima de la oreja hasta la cola amarrada en la nuca, y las mechas sueltas que le caen a los lados de la
cara hasta la clavícula. Milímetros de la cabeza (ver heroina_cara.py)."""
import math, numpy as np
from scipy.interpolate import CubicSpline
import forja as f
import heroina_cara as K
u_ = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
_gr, _fi, NORM, VAL = f._campos(K.cara)
LAZO = np.array([0.0, -39.0, -93.0])                                                                   # dónde la amarra
# por dónde pasa el peinado (su lado izquierdo): de la raya al lazo, de la frente (0) a la coronilla (1)
_Q = {0.0: [(1.5, 64, 105), (27, 58, 100), (51, 35, 78), (67, 24, 24), (64, 4, -36), (24, -30, -84)], 0.33: [(1.5, 88, 86), (36, 84, 74), (64, 54, 42), (74, 32, -10), (60, 2, -58), (18, -28, -90)],
      0.66: [(1.5, 105, 48), (38, 99, 34), (66, 66, 0), (67, 32, -44), (45, 0, -78), (13, -26, -96)], 1.0: [(1.5, 111, 4), (28, 107, -26), (44, 80, -62), (39, 38, -86), (23, 2, -97), (8, -24, -100)], 1.32: [(1.0, 97, -50), (5, 86, -71), (7, 62, -88), (6, 32, -97), (4, 2, -102), (1.5, -22, -103)]}
_q = np.array(sorted(_Q)); _P = np.array([_Q[k] for k in _q], float)
def guia(q): return np.stack([np.interp(q, _q, _P[:, i, j]) for i in range(6) for j in range(3)]).reshape(6, 3)
def curva(P, n, t=None):
    P = np.asarray(P, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return CubicSpline(s / s[-1], P)(np.linspace(0, 1, n) if t is None else t)
def apoya(P, alto, veces=6):
    """Lleva una línea a `alto` milímetros del cráneo (solo lo que está más cerca que eso)."""
    P = P.copy()
    for _ in range(veces): d = VAL(P); N = NORM(P, 0.8); P += N * np.clip(alto - d, 0, 6)[:, None]
    return P
def pega(P, alto, veces=6):
    P = P.copy()
    for _ in range(veces): d = VAL(P); N = NORM(P, 0.8); P += N * np.clip(alto - d, -6, 6)[:, None]
    return P
def cinta(P, lado, ancho, comba, nc=3, gira=None):
    """Una mecha: la línea P con su ancho y su comba, `nc` puntos de lado a lado. Da V (n x nc), N y el lugar a lo ancho (-1 a 1) y a lo largo."""
    n = len(P); t = u_(np.gradient(P, axis=0)); s = u_(lado - t * (lado * t).sum(1, keepdims=True)); a = u_(np.cross(s, t)); w = np.linspace(-1, 1, nc); ancho = np.broadcast_to(ancho, (n,)); comba = np.broadcast_to(comba, (n,))
    V = P[:, None] + s[:, None] * (w[None, :, None] * ancho[:, None, None] / 2) + a[:, None] * ((1 - w[None, :, None] ** 2) * comba[:, None, None]); N = u_(a[:, None] + s[:, None] * (w[None, :, None] * np.clip(2.4 * comba / np.maximum(ancho, 1e-3), 0, 1.2)[:, None, None])); return V, N, np.broadcast_to(w, (n, nc)), np.broadcast_to(np.linspace(0, 1, n)[:, None], (n, nc))
def caras(n, m, o=0): i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); a = (i * m + j).ravel() + o; return np.concatenate([np.stack([a, a + m, a + m + 1], 1), np.stack([a, a + m + 1, a + 1], 1)]).astype(np.int32)
class Pelo:
    def __init__(s): s.V, s.N, s.T, s.w, s.t, s.k, s.z, s.n = [], [], [], [], [], [], [], 0
    def mete(s, P, lado, ancho, comba, nc, k, zona):
        V, N, w, t = cinta(P, lado, ancho, comba, nc); s.T.append(caras(len(P), nc, s.n)); s.n += V.size // 3; s.V.append(V.reshape(-1, 3)); s.N.append(N.reshape(-1, 3)); s.w.append(w.ravel()); s.t.append(t.ravel()); s.k.append(np.full(w.size, k, float)); s.z.append(np.full(w.size, zona))
    def todo(s): return tuple(np.concatenate(x) for x in (s.V, s.N, s.T, s.w, s.t, s.k, s.z))
def peinado(fino=2, semilla=5, cola=None):
    """`fino`: 2 el de cerca, 1 el de jugar, 0 el de lejos. `cola`: por dónde cae la cola (mm de la cabeza). Zonas: 0 el casco, 1 las mechas finas del casco, 2 las sueltas de la cara, 3 la cola."""
    R = np.random.default_rng(semilla); H = Pelo(); nL, nT, sT, sC = [(11, 0, 0, 7), (15, 9, 7, 10), (19, 24, 9, 12)][fino]
    for lado in (1, -1):
        m = np.array([lado, 1, 1.0])
        for i in range(nL):
            q = ((i + 0.35) / nL + R.uniform(-.012, .012)) * 1.33; P = curva(guia(q), sC); t = np.linspace(0, 1, sC); al = (5.5 + 5.0 * np.sin(np.pi * np.clip(t * 1.15, 0, 1)) + (i % 2) * 2.0 + R.uniform(-.6, .6)) * (1 - .25 * t) * np.interp(t, [0, .14], [.12, 1]); P = pega(P, al); D = curva(guia(min(1.32, q + .05)), sC) - curva(guia(max(0, q - .05)), sC)
            an = np.interp(t, [0, .12, .45, .8, 1], [9, 15, 19, 14, 7]) * R.uniform(.92, 1.1) * 21 / nL * (1 - .25 * max(0, q - .9)); P[-1] = LAZO + [9 - 7 * q, 7 - 3 * q, 8 - 7 * q]; H.mete(P * m, D * m * lado, an, np.interp(t, [0, .2, .7, 1], [.6, 4.2, 4.0, 2.5]), 3 if fino < 2 else 5, i * 2 + (lado < 0), 0)
        for i in range(nT):
            q = R.uniform(0.03, 1.28); a, b = sorted(R.uniform(0, 1, 2)); b = min(1, max(b, a + .45)); a = min(a, b - .45); P = curva(guia(q), sT, np.linspace(a, b, sT)); q2 = np.clip(q + R.uniform(-.07, .07), 0.02, 1.32); k = np.linspace(0, 1, sT)[:, None]; P = P * (1 - k) + curva(guia(q2), sT, np.linspace(a, b, sT)) * k; t = np.linspace(0, 1, sT); D = curva(guia(min(1.32, q + .05)), sT) - curva(guia(max(0, q - .05)), sT); P = pega(P, (7.5 + 7.5 * np.sin(np.pi * t) ** .6 + R.uniform(-1, 1.4)) * np.interp(np.linspace(a, b, sT), [0, .14], [.2, 1]))
            H.mete(P * m, D * m * lado, np.interp(t, [0, .3, .7, 1], [.4, 5.4, 4.6, .3]) * R.uniform(.7, 1.25), 1.4, 2 if fino < 2 else 3, 40 + i, 1)
        # las sueltas: nacen cerca de la raya, bajan por la sien y cuelgan delante de la oreja hasta la clavícula
        nS = [4, 8, 15][fino]; sS = [6, 8, 11][fino]; gordas = [2, 3, 5][fino]
        for i in range(nS):
            g = (i + .5) / gordas if i < gordas else (i - gordas + .5) / (nS - gordas); q = R.uniform(.0, .16) if i % 3 else R.uniform(.16, .4); base = guia(q); x = 49 + 23 * g + R.uniform(-3, 3); z = 80 - 52 * g + R.uniform(-5, 5); largo = R.uniform(120, 205) * (1 - .25 * g); y0 = -8 - 14 * g
            pts = [base[0], base[1] * .55 + base[2] * .45 + [0, 2, 3], (x * .93, 26 - 6 * g, z + 7), (x, y0, z + 1), (x + 3 * R.uniform(-1, 1.6), y0 - largo * .45, z - 6 + R.uniform(-5, 5)), (x + 2 + 7 * R.uniform(-1, 1), y0 - largo * .78, z - 7 + R.uniform(-7, 7)), (x + 10 * R.uniform(-1, 1), y0 - largo, z - 6 + R.uniform(-10, 10))]
            P = curva(pts, sS); t = np.linspace(0, 1, sS); P[:, 0] += 1.8 * np.sin(t * 9 + i) * t; P[:, 2] += 1.8 * np.cos(t * 7 + i * 2) * t; P = apoya(P, 7 + 5 * (i % 3) * .5); D = np.stack([np.full(sS, .55), np.zeros(sS), np.full(sS, -1.0)], 1) + R.uniform(-.35, .35, (1, 3)); an = np.interp(t, [0, .2, .55, .9, 1], [2, 8.5, 7.5, 3.6, .6]) * (R.uniform(1.5, 1.9) if i < gordas else R.uniform(.45, 1.0)) * [1.3, 1.15, .95][fino]; P[:, 0] -= 2.5 * (i < gordas)
            H.mete(P * m, D * m * lado, an, 1.6, [2, 2, 3][fino], 80 + i, 2)
    # la cola: del lazo hacia atrás y abajo, un manojo que se abre y termina en puntas desparejas
    if cola is not None:
        C = np.asarray(cola, float); nK = [6, 13, 23][fino]; sK = [6, 9, 12][fino]; eje = CubicSpline(np.linspace(0, 1, len(C)), C); q = [(0, 0.0)] + [(1, 2 * math.pi * i / (nK * .36)) for i in range(int(nK * .36))]; resto = nK - len(q); q += [(2, 2 * math.pi * (i + .5) / resto) for i in range(resto)]
        for i, (cap, an) in enumerate(q):
            L = R.uniform(.74, 1.0) if cap else 1.0; t = np.linspace(0, 1, sK); P = eje(t * L); ra = np.interp(t, [0, .06, .25, .6, 1], [8, 13, 23, 25, 13]) * [0, .52, 1][cap] * R.uniform(.86, 1.08); gi = an + .7 * t * R.uniform(-1, 1); d = eje(t * L, 1); d = u_(d); e1 = np.tile([1.0, 0, 0], (sK, 1)); e1 = u_(e1 - d * (e1 * d).sum(1, keepdims=True)); e2 = np.cross(d, e1); fu = e1 * np.cos(gi)[:, None] + e2 * np.sin(gi)[:, None] * .72; P = P + fu * ra[:, None]; P[:, 0] += 2.5 * np.sin(t * 8 + i * 1.7) * t; la = np.cross(d, fu)
            H.mete(P, la, np.interp(t, [0, .1, .4, .85, 1], [6, 11, 16.5, 9, 1]) * R.uniform(.8, 1.15) * [1.5, 1.2, .82][fino], np.interp(t, [0, .5, 1], [2.5, 3.6, .8]), [2, 3, 3][fino], 120 + i, 3)
    return H.todo()
