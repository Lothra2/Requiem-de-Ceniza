"""La segunda mano de la Madre Ciénaga (2 ene 2027): la cara con su boca, el pelo de raíces finas, los brazos con hueso, las manos, el vientre cerrado y lo que le brota al morir. Lo usa madre_cienaga.py (`malla`); lo chiquito va en la lámina de madre_piel.py.
Lo que lleva lámina dice en qué lugar de ella cae con dos números que ya viajaban en cada punto: `mat.y`, de través, y `parte.z`, a lo largo. En las raíces, en metros (de través sobre 1,275 y a lo largo sobre 8), así la corteza mide lo mismo en un dedo que en la raíz más gorda. En el pelo y las hojas, de 0 a 1."""
import math, numpy as np
import comun_bestias as cb, comun_alimanas as al
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, UP, PI2
capa, tono = al.capa, al.tono
ANCHO, LARGO, LOSA = 1.275, 8.0, .55      # a qué corresponde el 1 de cada número, y cuánto mide de ancho la corteza antes de repetirse
M = None      # (madre_cienaga.py, puesto por ella misma)
def funda(C, U, W, R, gajos, v0=0.0, vueltas=1, anillos=None, cols=None):
    """Un tubo con costura, para que la corteza cierre: centros, sus dos costados y el radio de cada anillo en cada rumbo (o una función). Da V, N, T, T2, de través y a lo largo."""
    m = len(C); an = np.arange(gajos + 1) * PI2 / gajos; R = np.asarray(R, float); V = C[:, None] + (np.cos(an)[None, :, None] * U[:, None] + np.sin(an)[None, :, None] * W[:, None]) * R[:, np.r_[np.arange(gajos), 0], None]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; g = gajos + 1
    Vp = V.copy(); N = np.cross(np.gradient(Vp, axis=0), np.concatenate([Vp[:, 1:2] - Vp[:, -2:-1], Vp[:, 2:] - Vp[:, :-2], Vp[:, 1:2] - Vp[:, -2:-1]], 1)); N = uni(N.reshape(-1, 3)); V = V.reshape(-1, 3); fu = (N * (V - np.repeat(C, g, 0))).sum(1).mean(); N = N if fu > 0 else -N
    teje = lambda A, S_: np.array([q for a, b in zip(A[:-1], A[1:]) for e, f in zip(S_[:-1], S_[1:]) for q in ((a * g + e, a * g + f, b * g + f), (a * g + e, b * g + f, b * g + e))], np.int32); T = teje(list(range(m)), list(range(g))); T2 = teje(anillos or list(range(0, m - 1, 2)) + [m - 1], cols or list(range(0, g, 2))); k = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1); T, T2 = (T, T2) if (k > 0).mean() > .5 else (T[:, ::-1], T2[:, ::-1])
    return V, N, T, T2, np.tile(np.arange(g) / gajos * vueltas * LOSA / ANCHO, m), np.repeat(v0 + d / LARGO, g)
def marcos(C, ref):
    """De cada punto de una línea: sus dos costados, sin retorcerse."""
    t = uni(np.gradient(C, axis=0)); u = uni(np.asarray(ref, float) - t[0] * (t[0] @ np.asarray(ref, float))); U = []
    for i in range(len(C)): u = uni(u - t[i] * (u @ t[i])); U.append(u)
    U = np.array(U); return U, np.cross(t, U)
def tapa_radio(b, C, U, W, gajos, r1, mini):
    """A cuánto queda la piel de un barro, en cada rumbo, desde una línea que le va por dentro."""
    an = np.arange(gajos) * PI2 / gajos; D = np.cos(an)[None, :, None] * U[:, None] + np.sin(an)[None, :, None] * W[:, None]; r = np.broadcast_to(np.asarray(r1, float)[:, None], (len(C), gajos)).copy()
    for _ in range(40): d = b.d((C[:, None] + D * r[..., None]).reshape(-1, 3)).reshape(r.shape); r = np.maximum(r - d * .9, mini)
    return r
def mat_de(ve, asp=.80, tr=.04): z = 0 * ve; return np.stack([z + asp, np.clip(ve, 0, 1), z + tr, z], 1)
# ---------------------------------------------------------------- los brazos: hueso, y encima las raíces que lo hacen
def brazo_hueso(b):
    S_, E_, W_ = M.J['upperarm_l'], M.J['lowerarm_l'], M.J['hand_l']; AM, FM, PM = M.AM, M.FM, M.PM; d1, d2 = uni(E_ - S_), uni(W_ - E_); fu = uni(d1 - d2); la = uni(np.cross(d1, d2))      # fu: para dónde apunta el codo
    b.huevo(S_ + v3(.02, .03, 0), (.33, .30, .34), k=.07, n='hombro'); b.huevo(mez(S_, E_, .20), (.235, .30, .235), rz(.55), k=.06, n='barro'); b.hueso(S_, E_, .190, .098, k=.05, n='alma'); b.hueso(mez(S_, E_, .30) - fu * .075, mez(S_, E_, .66) - fu * .060, .105, .080, k=.05, n='biceps'); b.hueso(mez(S_, E_, .25) + fu * .07, mez(S_, E_, .70) + fu * .055, .095, .062, k=.045, n='triceps')
    b.huevo(E_ + fu * .105 - d2 * .01, (.088, .088, .088), k=.022, n='codo'); [b.huevo(E_ + la * s * .125 - fu * .005, (.080, .080, .080), k=.025, n='codo') for s in (1, -1)]; b.hueso(E_ - d1 * .02, E_ + d2 * .06, .105, .105, k=.03, n='codo')
    b.hueso(E_ + fu * .050 + la * .02 + d2 * .05, W_ + AM * -.072 - PM * .030, .080, .050, k=.018, n='cubito'); b.hueso(E_ - fu * .030 - la * .03 + d2 * .05, W_ + AM * .070 - PM * .010, .086, .056, k=.018, n='radio'); b.huevo(mez(E_, W_, .24) - fu * .045, (.118, .118, .118), k=.05, n='carne'); b.hueso(mez(E_, W_, .12) - fu * .05, mez(E_, W_, .52) - fu * .03, .100, .050, k=.04, n='carne')
    b.huevo(W_ - AM * .088 - PM * .038, (.062, .062, .062), k=.02, n='muneca'); b.huevo(W_ + AM * .086 - PM * .014, (.060, .060, .060), k=.02, n='muneca'); b.hueso(mez(E_, W_, .9), W_ + FM * .10, .070, .078, k=.03, n='muneca')
def brazo(E, O):
    b = Barro(); brazo_hueso(b); S_, E_, W_ = M.J['upperarm_l'], M.J['lowerarm_l'], M.J['hand_l']; d = np.random.default_rng(5); K = [S_ + v3(-.20, .06, .0), S_ + v3(-.02, .0, 0), mez(S_, E_, .33), mez(S_, E_, .68), E_, mez(E_, W_, .30), mez(E_, W_, .66), W_, W_ + M.FM * .10]; n = 23; C = cb.curva(np.array(K), n); U, W = marcos(C, M.AM); i = np.linspace(0, 1, n); R = tapa_radio(b, C, U, W, 14, np.interp(i, [0, .2, .5, 1], [.52, .46, .34, .24]), .045); V, N, T, T2, ve, la = funda(C, U, W, R, 14, 0, 2, [0, 2, 4, 6, 8, 10, 11, 12, 13, 15, 18, 20, 22], [0, 2, 4, 6, 8, 10, 12, 14]); cerca = lambda V: sua(.95, .10, np.linalg.norm(V - S_, axis=1))
    def pone(V, N, T, T2, ve, la, nombre, kb=None):
        k = (cerca(V) * .95 if kb is None else kb + 0 * ve); ho = 0 * ve - .25; c, _ = M.pinta_raiz(V, N, ho, k); c = capa(c, M.C['seca'], .85 * sua(.9, 2.6, np.linalg.norm(V - S_, axis=1))); z = 30 + np.floor(9 * np.clip(k, 0, 1)); m = mat_de(ve)
        for s, l in ((1, 'l'), (-1, 'r')): O.pon(V * [s, 1, 1], N * [s, 1, 1], T if s > 0 else T[:, ::-1].copy(), c, m, M.pesos_brazo(E, V * [s, 1, 1], l), z, T2 if s > 0 else T2[:, ::-1].copy(), nombre, tela=np.clip(la, 0, 1))
    pone(V, N, T, T2, ve, la, 'brazo')
    # las raíces: salen del barro del hombro, se tuercen, pasan el codo por los costados, se juntan en la muñeca y siguen como tendones por el dorso de la mano
    F = lambda s, a: (lambda c, u, w: c + (u * np.cos(a)[:, None] + w * np.sin(a)[:, None]) * np.interp(s, [0, .5, 1], [.30, .20, .12])[:, None])(cb.curva(C, 200)[np.round(s * 199).astype(int)], cb.curva(U, 200)[np.round(s * 199).astype(int)], cb.curva(W, 200)[np.round(s * 199).astype(int)])
    for k, (a0, tw, r, s0, s1) in enumerate(((.2, 2.3, .050, .06, .985), (1.25, 2.0, .036, .10, .97), (2.2, 2.6, .054, .03, .99), (3.1, 1.7, .032, .16, .80), (4.0, 2.4, .046, .05, .985), (4.9, 2.2, .038, .12, .99) , (.8, -1.9, .027, .22, .93), (3.6, -2.2, .030, .15, .90))):
        m = 13 if k in (0, 2, 4, 5) else 10; s = np.linspace(s0, s1, m); a = a0 + tw * (s - s0) * 1.9 + .28 * np.sin(s * 11 + k * 1.7); r_ = r * np.interp(np.linspace(0, 1, m), [0, .12, .5, .85, 1], [.45, 1.15, .95, .78, .50]) * (1 + .16 * np.sin(s * 31 + k * 2)); P = M.pegada(b, F(s, a), r_ * np.where(np.arange(m) % 5 == 3, -.15, .42), 9); V, N, T, T2, ve, la = raiz_malla(P, r_, 4 if k in (0, 2, 4, 5) else 3, list(range(0, m - 1, 3)) + [m - 1]); pone(V, N, T, T2, ve, la, 'raices')
    for p, q, l, r in ((E_ + v3(.05, -.06, -.06), v3(.35, -1, -.5), .34, .024), (mez(E_, W_, .34), v3(.35, -1, .0), .26, .017), (mez(S_, E_, .62) + v3(.05, -.05, 0), v3(.35, -1, -.25), .40, .022), (mez(S_, E_, .34) + v3(.08, -.08, .08), v3(.2, -1, .2), .30, .018)):
        q = uni(q); w = d.uniform(-.06, .06, 3); P = cb.curva(np.array([p - q * .05, p + q * l * .35 + w, p + q * l * .7 - w * .8, p + q * l]), 5); V, N, T, T2, ve, la = raiz_malla(P, r * np.array([1.2, 1, .75, .45, .10]), 3, [0, 2, 4]); pone(V, N, T, T2, ve, la, 'barbas', 0.0)
def raiz_malla(P, r, lados, anillos=None, v0=0.0):
    V, N, T, T2, _, _ = al.manga(P, np.asarray(r, float), lados, None, anillos, 1 if lados < 4 else 2, False); m = len(P); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; ve = np.tile(np.pi * np.mean(r) * (1 - np.abs(np.arange(lados) * 2 / lados - 1)) / ANCHO, m); la = np.repeat(v0 + d / LARGO, lados); f = len(V) - m * lados; return V, N, T, T2, np.r_[ve, np.full(f, .05)], np.r_[la, np.full(f, la[-1])]
# ---------------------------------------------------------------- las manos: son con lo que cuida y con lo que pega
def mano(E, O):
    fm = M.fm; d_ = np.random.default_rng(8); K = M.K_M; L = []
    # la palma, del puño a los nudillos: el dorso con sus cuatro huesos, y el montón del pulgar
    n = 7; s = np.linspace(-.10, .265 * K, n); gj = 14; an = np.arange(gj) * PI2 / gj; f = np.linspace(0, 1, n); A = np.interp(f, [0, .22, .5, .8, 1], [.092, .100, .128, .150, .138]) * K / 1.1; B = np.interp(f, [0, .22, .5, .8, 1], [.074, .070, .066, .058, .050]) * K / 1.1; C = np.array([fm((np.interp(q, [0, .5, 1], [0, .006, .004]), y, -.008)) for q, y in zip(f, s)]); U, W = np.tile(M.AM, (n, 1)), np.tile(M.PM, (n, 1)); c_, s_ = np.cos(an), np.sin(an); R = np.empty((n, gj))
    for i in range(n):
        p = 2.5; R[i] = (np.abs(c_ / A[i]) ** p + np.abs(s_ / B[i]) ** p) ** (-1 / p); R[i] += .034 * K * np.exp(-((an - .75) / .55) ** 2) * math.exp(-((f[i] - .42) / .26) ** 2) + .014 * K * np.exp(-((an - 2.5) / .5) ** 2) * math.exp(-((f[i] - .40) / .28) ** 2); x = c_ * R[i]; R[i] += (s_ < -.2) * f[i] * sum(.012 * K * np.exp(-((x - o[0][0]) / (.024 * K)) ** 2) for o in M.DEDOS.values())
    L.append((*funda(C, U, W, R, gj, .40, 1, [0, 2, 4, 6], [0, 2, 4, 7, 9, 11, 14]), 'palma', None))
    for i in range(1, 6):
        o, d, a, b, r = M.ded(i); pu = i == 5; e = v3(0, 0, 1); q = np.array([-.34, 0, .16, .5, .84, 1.0, 1.0 + .18 * b / a, 1 + .58 * b / a, 1 + .80 * b / a, 1 + b / a]) * a; g = np.array([1.05, 1.42, 1.14, 1.00, 1.08, 1.34, 1.06, 1.10, .92, .66]) * r * 1.16; P = np.array([o + d * t + e * (-.010 * (abs(t) < 1e-9) + .012 * np.interp(t, [0, a, a + b], [0, 0, 1]) - .010 * (abs(t - a) < 1e-9)) for t in q]); C = np.array([fm(p) for p in P]); D = uni(d @ M.RM); Ua = uni(np.cross(D, M.PM)); U, W = np.tile(Ua, (len(C), 1)), np.tile(np.cross(Ua, D) * np.sign(np.cross(Ua, D) @ M.PM), (len(C), 1)); gj = 8; an = np.arange(gj) * PI2 / gj; no = np.array([0, 1, .4, 0, .3, 1, .3, .7, .1, 0]); R = g[:, None] * (1 + .05 * np.cos(2 * an)[None]) * (1 + .26 * no[:, None] * np.maximum(0, -np.sin(an))[None] ** 2) * (1 - .10 * no[:, None] * np.maximum(0, np.sin(an))[None]) * (1 + .05 * d_.normal(0, 1, (len(C), gj)))
        L.append((*funda(C, U, W, R, gj, .44, 1, [0, 1, 3, 5, 7, 9], [0, 2, 4, 6, 8]), 'dedo', None))
        # la uña: una astilla larga, un poco encorvada, que sale del dorso
        f = o + d * (a + b); w = Ua; h = np.cross(Ua, D); h = h * -np.sign(h @ M.PM); l = (.145 if not pu else .12) * K; B0 = fm(f - d * .055 * K) + h * r * .34; Q = [B0, B0 + D * l * .45 + h * .012, B0 + D * l * .85 + h * .002, B0 + D * l * 1.18 - h * .022]; an_, al_ = np.array([.74, .70, .44, .04]) * r, np.array([.20, .22, .16, .02]) * r; V = np.concatenate([[q_ - w * x, q_ + h * y * 1.6, q_ + w * x, q_ - h * y] for q_, x, y in zip(Q, an_, al_)]); T = np.array([t for j in range(3) for k in range(4) for t in ((j * 4 + k, j * 4 + (k + 1) % 4, j * 4 + 4 + (k + 1) % 4), (j * 4 + k, j * 4 + 4 + (k + 1) % 4, j * 4 + 4 + k))], np.int32); N = uni(np.concatenate([[-w + h * .2, h, w + h * .2, -h] for _ in Q])); k = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1).mean(); T = T if k > 0 else T[:, ::-1]; T2 = np.array([(0, 1, 13), (1, 2, 13), (0, 13, 2)], np.int32); T2 = T2 if k > 0 else T2[:, ::-1]; L.append((V, N, T, T2, np.tile([0, .5, 1, .5], 4), np.repeat([0, .35, .75, 1.0], 4), 'una', 1))
        if not pu:      # el tendón, de la muñeca al nudillo
            P = np.array([fm((o[0] * .42, -.06, -.072 * K)), fm((o[0] * .60, .05 * K, -.076 * K)), fm((o[0] * .82, .14 * K, -.068 * K)), fm(o + v3(0, -.05, -.050 * K)), fm(o + v3(0, .0, -.060 * K)), fm(o + d * a * .30 + v3(0, 0, -.040 * K))]); L.append((*raiz_malla(P, np.array([.012, .019, .020, .019, .021, .008]) * K, 3, [0, 2, 4, 5], .38), 'tendon', None))
    for V, N, T, T2, ve, la, nom, una in L:
        for s, l in ((1, 'l'), (-1, 'r')):
            X = V * [s, 1, 1]; Nn = N * [s, 1, 1]; c = capa(M.pinta_raiz(V, N, 0 * ve - .15, .05 + 0 * ve)[0], M.C['seca'], .85) if una is None else capa(tono(len(V), M.C['raiz2'] * 1.25), M.C['raiz'], sua(.45, .0, la)); O.pon(X, Nn, T if s > 0 else T[:, ::-1].copy(), c, mat_de(ve, .62 if una else .76), M.pesos_mano(E, X, l), 31 if una is None else 95, T2 if s > 0 else T2[:, ::-1].copy(), nom, tela=np.clip(la, 0, 1))
# ---------------------------------------------------------------- la boca por dentro
def boca(E, O, q, CAB):
    """Lo que se ve cuando canta: el hueco, oscuro y húmedo, y la lengua. La mitad de abajo va con la quijada."""
    yb, bo = q['yb'], q['boca']['medio']; zf = float(q['Zx'](0.0, yb)[0]) + 3.4; X_ = lambda p: M.HC + np.asarray(p, float) * M.SK / 1000; fi, ga = 4, 10; an = np.arange(ga) * PI2 / ga; P = []
    for i in range(fi + 1): t = i / fi; k = math.cos(t * math.pi / 2) ** .6; P += [(math.cos(a) * bo * .98 * k, yb + 1.0 + math.sin(a) * 15 * k, zf - 7.5 - 36 * t) for a in an]
    P = np.array(P); T = np.array([t for i in range(fi) for j in range(ga) for t in ((i * ga + j, i * ga + (j + 1) % ga, (i + 1) * ga + (j + 1) % ga), (i * ga + j, (i + 1) * ga + (j + 1) % ga, (i + 1) * ga + j))], np.int32); N = uni(v3(0, yb, zf - 20) - P + v3(0, 0, 9)); ab = sua(yb + 5, yb - 5, P[:, 1]) * sua(zf - 48, zf - 22, P[:, 2]); D = {'quijada': ab, 'Head': 1 - ab}; k = (np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]) * N[T[:, 0]]).sum(1).mean(); T = T if k > 0 else T[:, ::-1]
    O.pon(X_(P), N, T, tono(len(P), v3(.16, .07, .055)), (.35, 0, .1, 0), M.cuatro(E, D), 140, T[:0], 'boca', tela=1.0)
    V, N, T = (np.asarray(a) for a in cb.esfera(5, 7)[:3]); P = v3(0, yb - 9.5, zf - 22) + V * v3(12.5, 5.0, 17) + np.stack([0 * V[:, 0], -2.5 * V[:, 2] ** 2 - 2.0 * (np.abs(V[:, 0]) < .25), 0 * V[:, 0]], 1); O.pon(X_(P), N, T, tono(len(P), v3(.42, .20, .155)), (.22, 0, .25, 0), cb.pegado(len(P), E['quijada']), 140, T[:0], 'lengua', tela=.5)
# ---------------------------------------------------------------- el pelo
class Cuero:
    """La forma del pelo pegado a la cabeza: `w`, de la frente (0) a la nuca (1); `c`, de la raya (0) a la nuca baja (1)."""
    G = {0.0: ((2, 65, 85), (24, 64, 79), (47, 53, 61), (65, 28, 30), (73, 6, 8), (74, -26, -8), (72, -60, -14)), .25: ((2, 84, 58), (30, 80, 50), (58, 62, 34), (77, 34, 10), (84, 4, -6), (84, -30, -16), (78, -64, -22)), .5: ((2, 95, 20), (36, 90, 14), (66, 68, 0), (83, 34, -16), (89, 0, -26), (87, -36, -32), (78, -72, -36)), .75: ((2, 97, -24), (36, 92, -32), (66, 68, -46), (82, 30, -60), (87, -8, -64), (82, -44, -64), (70, -80, -60)), 1.0: ((2, 84, -72), (26, 78, -82), (48, 54, -98), (58, 18, -108), (58, -20, -106), (52, -56, -96), (42, -90, -84))}
    def __init__(s, en): s.en = en; s.w = np.array(sorted(s.G)); s.P = np.array([s.G[k] for k in sorted(s.G)], float); s.c0 = v3(0, 8, -14)
    def __call__(s, w, c, sg=1, off=0.0):
        """En metros de ella. `off`: cuánto más afuera, en milímetros de cabeza."""
        w, c = np.broadcast_arrays(np.asarray(w, float), np.asarray(c, float)); w, c = w.ravel(), c.ravel(); x = np.clip(c, 0, 1) * 6; i = np.minimum(x.astype(int), 5); f = (x - i)[:, None]; y = np.clip(w, 0, 1) * 4; j = np.minimum(y.astype(int), 3); g = (y - j)[:, None]; A = s.P; Q = (A[j, i] * (1 - f) + A[j, i + 1] * f) * (1 - g) + (A[j + 1, i] * (1 - f) + A[j + 1, i + 1] * f) * g; d = uni(Q - s.c0); r = np.linalg.norm(Q - s.c0, axis=1); k = np.full(len(r), 170.0)
        for _ in range(26): k = k - s.en(s.c0 + d * k[:, None]) * .9
        q = s.c0 + d * (np.maximum(r * sua(-.05, .18, w) + (1 - sua(-.05, .18, w)) * k, k) + 1.2 + np.asarray(off, float))[:, None]; return M.HC + q * [sg, 1, 1] * M.SK / 1000
    def fuera(s, P, off):
        """Lo que quedó más cerca de la cabeza que `off` (milímetros), afuera."""
        q = (P - M.HC) * 1000 / M.SK
        for _ in range(5): e = np.maximum(0, off - s.en(q)); q = q + uni(q - s.c0) * (e * (np.linalg.norm(q - s.c0, axis=1) < 165))[:, None]
        return M.HC + q * M.SK / 1000
def tira(P, afuera, ancho, comba=.0, cols=2):
    """Una tira que cae: el ancho, de costado a lo de afuera. Da V, N, T y de cada punto su anillo y su lado."""
    m = len(P); t = uni(np.gradient(P, axis=0)); U = uni(np.cross(t, afuera)); F = np.cross(U, t); e = np.linspace(-1, 1, cols); V = P[:, None] + U[:, None] * (e[None, :, None] * ancho[:, None, None]) + F[:, None] * ((1 - e ** 2)[None, :, None] * (ancho * comba)[:, None, None]); N = uni(F[:, None] + U[:, None] * e[None, :, None] * .75); return V.reshape(-1, 3), N.reshape(-1, 3), F, U
def teje(A, S, g): return np.array([q for a, b in zip(A[:-1], A[1:]) for e, f in zip(S[:-1], S[1:]) for q in ((a * g + e, a * g + f, b * g + f), (a * g + e, b * g + f, b * g + e))], np.int32)
def pelo(E, O, b, en):
    """Del cráneo salen raíces finas: las de abajo tupidas y oscuras, las de encima con aire, algunas sueltas, y unas pocas gordas. Caen por las cadenas de siempre (PELO), se apoyan en los hombros, y las más largas se meten en el barro."""
    cu = Cuero(en); d = np.random.default_rng(21); L_ = lambda p: M.HC + v3(p) * M.SK / 1000
    for sg in (1, -1):      # el cuero, de raíces echadas: sin esquinas
        w, c = np.meshgrid(np.linspace(0, 1, 10), np.linspace(0, 1, 8), indexing='ij'); V = cu(w, c, sg, .8 + 2.6 * np.sin(np.pi * np.clip(c.ravel(), 0, 1)) * sua(0, .3, w.ravel())); T = teje(list(range(10)), list(range(8)), 8); N = cb.normales_malla(V, T); ce = M.HC + v3(0, 8, -14) * M.SK / 1000
        if (N * (V - ce)).sum(1).mean() < 0: T, N = T[:, ::-1], -N
        T2 = teje([0, 2, 4, 6, 9], [0, 2, 4, 7], 8); T2 = T2 if (np.cross(V[T2[:, 1]] - V[T2[:, 0]], V[T2[:, 2]] - V[T2[:, 0]]) * N[T2[:, 0]]).sum(1).mean() > 0 else T2[:, ::-1]; O.pon(V, N, T, tono(len(V), M.C['pelo']), np.stack([0 * w.ravel() + .4, w.ravel(), 0 * w.ravel() + .05, 0 * w.ravel()], 1), 'Head', 59, T2, 'casco', tela=c.ravel() * .30)
    def camino(k, s, w0, des, r0, corta, n, c0=.0, sube=0.0, cae=None):
        B = np.array(M.PELO[k], float); fin = {'f': .86, 'g': .92, 'b': .94}[k[0]]; cs = np.linspace(c0, fin, 6); alz = 4.5 + sube * np.minimum(1, cs * 4 + .15); X = cu(w0 + .05 * des[2] * cs, cs, s, alz) if cae is None else M.HC + np.array(cae, float) * [s, 1, 1] * M.SK / 1000; nb = 5 if corta >= 1 else max(2, int(2 + 3 * corta)); g = np.linspace(0, 1, 5)[:nb]; Dz = np.stack([des[0] * .17 * (.5 + g) + .035 * np.sin(g * 5 + des[2] * 3), 0 * g + .05 * des[2] * g, des[1] * .15 * (.5 + g) + .040 * np.cos(g * 6 + des[2] * 3)], 1)
        X = np.array(list(X) + list(B[1:nb] + Dz[1:])); D_ = cb.curva(X, 161); cz = 6; ih = int(np.linalg.norm(D_ - X[5], axis=1).argmin()); ix = np.round(np.r_[np.linspace(0, ih, cz + 1), np.linspace(ih, 160, n - cz)[1:]]).astype(int); P = D_[ix]; P[:cz + 2] = cu.fuera(P[:cz + 2], (5.6 if cae is None else 2.4) + sube * .8); P[1:cz + 1] = P[1:cz + 1] * .5 + (P[:cz] + P[2:cz + 2]) * .25; P[:cz + 2] = cu.fuera(P[:cz + 2], (5.0 if cae is None else 2.0) + sube * .8); q = P[cz:]; fu = b.d(q) < r0; q = np.where(fu[:, None], M.pegada(b, q, r0, 7), q); P[cz:] = q
        if corta >= 1 and k[0] == 'f': P[-1] = M.pegada(b, P[-1:], -.05, 5)[0]      # (la punta, metida en el barro)
        P[:, 1] = np.maximum(P[:, 1], .02); al_ = [int(np.linalg.norm(P - B[j], axis=1).argmin()) for j in range(1, nb)]; al_ = [max(a, cz + 1 + j) for j, a in enumerate(al_)]
        def hw(an):
            u = np.interp(an, [cz - 1] + al_, list(range(nb))); kk = sua(cz - 2.4, cz + .2, an); D = {'Head': 1 - kk}
            for j in range(4): D[f'pelo_{k}_{j + 1}'] = kk * np.clip(1 - np.abs(u - j), 0, 1) + (kk * np.clip(u - 3, 0, 1) if j == 3 else 0)
            return M.cuatro(E, D)
        i = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; i = i / i[-1]; co = M.HC + v3(0, 8, -14) * M.SK / 1000; af = uni(P - co); ab = uni(P * [1, 0, 1] + v3(0, 0, .25)); m = sua(cz - 1, cz + 2, np.arange(n))[:, None]; af = uni(af * (1 - m) + ab * m); return P, af, hw, i
    def mecha(k, s, w0, des, an, dis, corta=1.0, n=13, cols=2, c0=0.0, sube=0.0, lejos=True, cae=None):
        P, af, hw, i = camino(k, s, w0, des, .030 + .01 * sube, corta, n, c0, sube, cae); a = an * np.interp(i, [0, .10, .35, .75, 1], [.60, .95, 1.0, .92, .62]) * .5; V, N, _, _ = tira(P, af, a, .38 if cols > 2 else 0, cols); g = cols; T = teje(list(range(n)), list(range(cols)), g); an_ = np.repeat(np.arange(n), cols).astype(float); A = sorted({0, 2, 4, 6, 8, n - 1}); T2 = teje(A, [0, cols - 1], g) if lejos else T[:0]
        if (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum() < 0: T, T2 = T[:, ::-1], T2[:, ::-1]
        H = hw(an_); O.pon(V, N, T, tono(len(V), M.C['pelo']), np.stack([0 * an_ + .34, np.tile(np.linspace(.03, .97, cols), n), 0 * an_ + .08, 0 * an_], 1), H, 50 + dis, T2, 'pelo', tela=np.clip(i[np.round(an_).astype(int)], 0, 1)); return P, hw
    suel = []; u3 = lambda: (d.uniform(-1, 1), d.uniform(-1, 1), d.uniform(-1, 1))
    for s, l in ((1, 'l'), (-1, 'r')):
        for i in range(8): u = (i + .5) / 8; mecha('f' + l, s, .01 + .34 * u, (d.uniform(-.7, .7), 1.1 - 2.2 * u + d.uniform(-.3, .3), d.uniform(-1, 1)), d.uniform(.20, .26), i % 2, (1.0, .80, 1.0, .9)[i % 4], 13, 3 if i < 5 else 2)      # lo de abajo, tupido
        for i in range(10): u = (i + .5) / 10; mecha('f' + l, s, .0 + .35 * u, (d.uniform(-1.3, 1.3), 1.2 - 2.4 * u + d.uniform(-.5, .5), d.uniform(-1, 1)), d.uniform(.13, .21), (2, 3, 4)[i % 3], (1.0, .62, .85, 1.0, .5)[i % 5], 13, 2, d.uniform(0, .05), d.uniform(1.5, 4.5), i % 2 == 0)      # lo de encima, con aire
        for i in range(6): mecha('g' + l, s, .36 + .08 * i, u3(), d.uniform(.24, .32), i % 2, (1.0, .8)[i % 2], 12, 2, 0, .6)
        for i in range(4): mecha('g' + l, s, .34 + .12 * i, u3(), d.uniform(.14, .22), 2 + i % 3, (.8, 1.0, .6, 1.0)[i], 12, 2, .03, 4.0, False)
        for i in range(5): mecha('b1' if s > 0 else 'b3', s, .74 + .055 * i, u3(), d.uniform(.26, .34), i % 2, 1.0, 11, 2, 0, .6)
        for i in range(3): mecha(('f', 'g', 'f')[i] + l, s, (.10, .55, .30)[i], u3(), d.uniform(.12, .17), 4, (.5, .6, .62)[i], 12, 2, .0, (9.0, 10.0, 12.0)[i], False)      # las que se escapan
        for i, (co, dis) in enumerate(((.5, 4), (.62, 3)) if s > 0 else ((.62, 4),)): mecha('f' + l, s, .0, (d.uniform(-.6, .2), .9, d.uniform(-1, 1)), .12, dis, co, 13, 2, 0, .0, i == 0, [(3 + 5 * i, 69, 84), (15 + 4 * i, 57, 97), (31, 40, 98 - 3 * i), (47, 20, 88), (60, -4, 72), (69, -32, 52)])      # y una que le cruza la sien
        # las gordas: raíces de verdad, redondas, que se tuercen por encima y terminan en hilos
        for i, (k, w0, r, co) in enumerate((('f' + l, .05, .026, 1.0), ('f' + l, .17, .034, .8), ('f' + l, .29, .024, 1.0), ('g' + l, .46, .036, 1.0), ('g' + l, .62, .028, .7))):
            P, af, hw, t = camino(k, s, w0, (d.uniform(-1.2, 1.2), d.uniform(-1, 1), d.uniform(-1, 1)), .05, co, 14, .02, 5.0); P = P + np.cross(uni(np.gradient(P, axis=0)), af) * (.030 * np.sin(t * 17 + i * 2))[:, None] * sua(.1, .4, t)[:, None]; r_ = r * np.interp(t, [0, .15, .6, 1], [.55, 1.05, .9, .16]) * (1 + .15 * np.sin(t * 40 + i)); V, N, T, T2, ve, la = raiz_malla(P, r_, 3, [0, 3, 6, 9, 13]); an_ = np.minimum(np.arange(len(V)) // 3, 13).astype(float); O.pon(V, N, T, capa(tono(len(V), M.C['raiz']), M.C['pelo2'], .5), mat_de(ve, .5), hw(an_), 30, T2, 'gorda', tela=np.clip(la, 0, 1)); suel.append((P, hw))
    for i in range(3): mecha('b2', (-1) ** i, .97, u3(), d.uniform(.26, .34), i % 2, 1.0, 10, 2, 0, 1.0)
    # las gotas que le cuelgan de las puntas, y las hojas que se le quedaron
    for P, hw in suel:
        p = P[-1]; V, N, T = (np.asarray(a) for a in cb.esfera(3, 3)[:3]); r = d.uniform(.022, .032); H, W_ = hw(np.array([13.0])); O.pon(p + V * v3(1, 1.5, 1) * r - v3(0, r, 0), N, T, tono(len(V), v3(.30, .26, .20)), (.04, 0, .5, 0), (np.repeat(H, len(V), 0), np.repeat(W_, len(V), 0)), 99, T[:0], 'gota')
    for i in range(13):
        P, hw = suel[i % len(suel)]; j = int(d.uniform(2, 12)) if i < 9 else int(d.uniform(2, 5)); hoja(O, P[j] + v3(0, .01, .03) * d.uniform(0, 1), uni(v3(d.uniform(-1, 1), d.uniform(-1.1, .2), d.uniform(.0, 1))), d.uniform(.15, .25), 4 + i % 4, hw(np.array([float(j)])), M.C['hoja'] * d.uniform(.7, 1.1) if i % 3 else M.C['musgo'] * 1.1, d.uniform(-1, 1), i % 2 == 0)
def hoja(O, p, di, lar, dis, HW, col, gira=0.0, lejos=True, brote=False):
    """Una hoja (o un brote, que nace cerrado: la normal es para dónde crece y `mat.x` cuánto mide): una tira con la lámina de las hojas."""
    di = uni(v3(di)); a = np.cross(di, uni(v3(math.sin(gira * 3), .3, math.cos(gira * 3)))); a = uni(a); f = np.cross(a, di); an = lar * .5 * .5; V = np.array([p - a * an, p + a * an, p - a * an + di * lar * .55 + f * lar * .10, p + a * an + di * lar * .55 + f * lar * .10, p - a * an + di * lar + f * lar * .02, p + a * an + di * lar + f * lar * .02]); T = np.array([(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)], np.int32); T2 = np.array([(0, 1, 5), (0, 5, 4)], np.int32) if lejos else T[:0]; N = np.tile(di if brote else uni(f + v3(0, .4, .3)), (6, 1)); H, W = HW; H, W = np.repeat(np.atleast_2d(H)[:1], 6, 0), np.repeat(np.atleast_2d(W)[:1], 6, 0); O.pon(V, N, T, tono(6, col), np.stack([np.full(6, min(1, lar) if brote else .7), np.tile([.02, .98], 3), np.full(6, .45), np.zeros(6)], 1), (H, W), 100 + dis, T2, 'brote' if brote else 'hoja', tela=np.repeat([0, .55, 1.0], 2))
# ---------------------------------------------------------------- el vientre cerrado: la piel del pecho, que baja y lo cubre
def costra(E, O, b):
    """La misma piel de barro del pecho, tirante sobre el tambor: pedazos que encajan, con la raja justa para que salga la luz, y cuatro raíces que lo abrazan. Cada uno cae solo (`parte.z` dice cuál; `mat.y`, cuánto falta para su borde)."""
    D0, ND, RD, XD, UD = M.D0, M.ND, M.RD, M.XD, M.UD; d = np.random.default_rng(4); lej = lambda q: np.hypot(q[0] / 1.10, (q[1] - .16) / 1.16); P = [np.array((.14, .10))]
    while len(P) < 24: P.append(max((d.uniform(-1.2, 1.2, 2) + [0, .16] for _ in range(26)), key=lambda q: (min(np.hypot(*(q - p)) for p in P) * (1 + .5 * d.uniform()) if lej(q) < .97 else -1)))
    P = np.array(P); pe = d.uniform(-.060, .070, len(P)); ho = lambda X: .026 * np.sin(X[:, 0] * 7.5 + 1.8 * np.sin(X[:, 1] * 1.7 + .5)) * sua(.05, 1.0, X[:, 1]) + .016 * ru(np.c_[X * 1.5, 0 * X[:, 0]], 1.0, 2, 44)      # (los pliegues, que bajan del pecho y se pierden donde la panza tira)
    def sube(pl, extra):
        """De lo plano a la piel: por encima del aro y del cordaje, y en el borde, adentro del cuerpo."""
        ra = np.hypot(pl[:, 0], pl[:, 1]); le = np.hypot(pl[:, 0] / 1.10, (pl[:, 1] - .16) / 1.16); up_ = .078 + .062 * sua(.52, .76, ra) - .060 * sua(.84, 1.02, ra) - .125 * sua(.80, 1.04, le) + ho(pl) * sua(1.05, .8, le) + extra; X = D0 + XD * pl[:, :1] + UD * pl[:, 1:] + ND * .9
        for _ in range(26): X = X - ND * np.clip(np.minimum(b.d(X), ((X - D0) @ ND) - M.panza(pl[:, 0], pl[:, 1]))[:, None] - up_[:, None], -.2, .6) * .9
        return X
    def mira(pl): e = .07; A = [sube(pl + np.array(k) * e, 0.0) for k in ((1, 0), (-1, 0), (0, 1), (0, -1))]; n = np.cross(A[0] - A[1], A[2] - A[3]); n = uni(n); return np.where((n @ ND < 0)[:, None], -n, n)
    for i, c in enumerate(P):
        an = np.linspace(0, PI2, 49)[:-1]; rr = .99 + .035 * np.sin(an * 5 + 1) + .06 * np.maximum(0, -np.sin(an)) * np.sin(an * 13); G = [tuple(g) for g in np.stack([np.cos(an) * 1.10 * rr, np.sin(an) * 1.16 * rr + .16], 1)]
        for j, e in enumerate(P):
            if j == i: continue
            n_ = (e - c) / np.hypot(*(e - c)); k0 = ((c + e) / 2) @ n_ + .003 + pe[i] - pe[j]; S_ = []
            for g, h in zip(G, G[1:] + G[:1]):
                a, b_ = k0 - np.array(g) @ n_, k0 - np.array(h) @ n_
                if a >= 0: S_.append(g)
                if a * b_ < 0: t = a / (a - b_); S_.append(tuple(np.array(g) * (1 - t) + np.array(h) * t))
            G = S_
            if len(G) < 3: break
        if len(G) < 3: continue
        per = []
        for g, h in zip(np.array(G), np.roll(np.array(G), -1, 0)): k = max(1, int(round(np.hypot(*(h - g)) / .17))); per += [g + (h - g) * t for t in np.arange(k) / k]
        per = np.array(per); G = per + np.stack([ru(np.c_[per * 5, 0 * per[:, 0]], 1.0, 2, 41), ru(np.c_[per * 5, 0 * per[:, 0]], 1.0, 2, 42)], 1) * .055; kee = [0]; [kee.append(q) for q in range(1, len(G)) if np.hypot(*(G[q] - G[kee[-1]])) > .075]; G = G[kee]; m = len(G); ce = G.mean(0); pl = np.concatenate([[ce], ce + (G - ce) * .62, G, ce + (G - ce) * .96]); X = sube(pl, np.r_[.006, np.full(m, .006), np.zeros(m), np.full(m, -.085)])
        T = [(0, 1 + j, 1 + (j + 1) % m) for j in range(m)]; [T.extend(((1 + e * m + j, 1 + (e + 1) * m + j, 1 + (e + 1) * m + (j + 1) % m), (1 + e * m + j, 1 + (e + 1) * m + (j + 1) % m, 1 + e * m + (j + 1) % m))) for e in (0, 1) for j in range(m)]; T = np.array(T, np.int32); N = cb.normales_malla(X, T); T2 = np.array([(0, 1 + m + j, 1 + m + (j + 1) % m) for j in range(m)], np.int32); T, T2 = (T, T2) if (N[0] @ ND) > 0 else (T[:, ::-1], T2[:, ::-1]); N = cb.normales_malla(X, T); k1 = 1 + 2 * m; N[:k1] = uni(uni(X[:k1] - v3(0, 1.36, .30)) * .7 + mira(pl[:k1]) * .3); hon = np.r_[np.zeros(k1), np.full(m, -.9)]; c_, _ = M.pinta_barro(X, N, hon); ve = np.r_[0, np.full(m, .38), np.full(2 * m, 1.0)]
        O.pon(X, N, T, c_, np.stack([0 * ve + .9, ve, 0 * ve, 0 * ve], 1), 'vientre', 115, T2, 'costra', grupo=1, tela=i / 30)
    for i, (K, r0, r1) in enumerate((((( -.30, 1.30), (-.40, .88), (-.68, .42), (-.84, -.08), (-.80, -.60), (-.70, -1.10)), .095, .040), (((-.52, .66), (-.36, .28), (-.43, -.18), (-.27, -.60), (-.35, -1.12)), .062, .026), (((.07, 1.30), (.11, .96), (-.05, .62), (.05, .22), (-.05, -.12), (.03, -.30)), .066, .010), (((.42, 1.28), (.50, .86), (.39, .48), (.55, .04), (.45, -.42), (.56, -.84), (.50, -1.12)), .088, .034), (((.47, .80), (.78, .50), (.95, .04), (.91, -.46), (.98, -.95)), .060, .028), (((-.43, -.20), (-.14, -.36), (.18, -.30), (.46, -.42)), .030, .022))):      # las raíces que lo abrazan: bajan del pecho por encima de la piel, se abren, se buscan y llegan al piso, como las que se tragan un templo
        K = np.array(K, float); n = 8 if len(K) < 5 else 13; P2 = cb.curva(np.c_[K, 0 * K[:, 0]], n)[:, :2]; t = np.linspace(0, 1, n); P2 = P2 + np.c_[.026 * np.sin(t * 15 + i * 2), .010 * np.cos(t * 12 + i)]; r = (r0 + (r1 - r0) * t) * (1 + .16 * np.sin(t * 21 + i)) * np.interp(t, [0, .06, .94, 1], [.55, 1, 1, .5]); X = sube(P2, r * .42); V, N, T, T2, ve, la = raiz_malla(X, r, 4 if i in (0, 3) else 3, list(range(0, n - 1, 3)) + [n - 1]); O.pon(V, N, T, M.pinta_raiz(V, N, 0 * ve, .45 * sua(.5, 0, np.repeat(t, len(V) // n)) + .15)[0], mat_de(ve), 'vientre', 120 + 2, T2, 'abraza', grupo=1, tela=(26 + i) / 32)
# ---------------------------------------------------------------- lo que le brota al final
def brotes(E, L, O, n=46):
    """En las grietas, lo verde: nacen cerrados y se abren de abajo para arriba cuando el barro se aclara. Salen de donde ya hay cuerpo, hacia la luz."""
    d = np.random.default_rng(17); S = [p for p in L if p.nombre in ('cuerpo', 'brazo', 'raices', 'rebozo', 'casco', 'gorda', 'sosten', 'nido')]; V = np.concatenate([p.V for p in S]); N = np.concatenate([p.N for p in S]); H = np.concatenate([p.H for p in S]); W = np.concatenate([p.W for p in S]); ok = np.nonzero((N[:, 1] > -.05) & (V[:, 2] > -.95) & (V[:, 1] > .25) & (np.linalg.norm(V - M.D0, axis=1) > .95) & ~((np.abs(V[:, 0]) < .46) & (V[:, 1] > 3.25) & (V[:, 1] < 4.25) & (V[:, 2] > .05)))[0]; el = []
    for i in d.choice(ok, 9000):
        if all(np.linalg.norm(V[i] - V[j]) > .19 for j in el): el.append(i)
        if len(el) >= n: break
    for k, i in enumerate(el): hoja(O, V[i] - N[i] * .02, uni(N[i] * .6 + v3(0, .9, .25) + d.normal(0, .22, 3)), d.uniform(.24, .46), (0, 1, 0, 2, 3, 2)[k % 6], (H[i:i + 1], W[i:i + 1]), M.C['musgo2'], d.uniform(-1, 1), k % 2 == 0, True)
