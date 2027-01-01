"""El acero del templario (1 ene 2027): el yelmo de balde con su corona de remaches, las hombreras, los codales, los brazales, los guanteletes, las rodilleras, las grebas, los escarpes, la espada y el escudo. Lo usa heroe_templario.py.

Cada lámina es una pieza: una grilla que se curva, con su grueso, su canto vuelto y su ribete de latón viejo con remaches, montada sobre la siguiente como las tejas de un techo. Nada es una masa pintada de gris: lo que brilla es el canto y el lomo de cada golpe.
`hace(0)` es la de jugar y `hace(1)` la de cerca (la misma forma con más puntos, las abolladuras y todos sus remaches). Está mate, golpeado y con óxido en las juntas: treinta años de puesto."""
import math, numpy as np
import gente as G, gente_cara as CA, ropero as RO, heroe_alquimista as HA
from gente import C, cu, u_, qmat, qnor, sm, mez, rn, cel, campo_de, c3, dice
from heroe_alquimista import GR, pon
n3 = lambda *a: np.array(a, float); RA = math.radians; PUESTO = .40                                # (en `mat.pasa` de un metal: acero puesto. El juego le dibuja de cerca los golpes, los rayones y el óxido, cota_glsl.ts)
# ---------------------------------------------------------------- los colores: el acero claro (es el más claro de los cinco), el latón sucio, el cuero con grasa, la sangre de antes de ayer
ACERO = (c3(.600, .592, .580), c3(.940, .925, .895), c3(.235, .212, .195)); OXIDO = c3(.430, .262, .165); OXIDO_H = c3(.190, .105, .070)
LATON = (c3(.470, .372, .232), c3(.790, .660, .440), c3(.165, .120, .072)); CUERO = (c3(.262, .176, .132), c3(.440, .322, .248), c3(.088, .056, .044)); NEGRO = (c3(.215, .180, .160), c3(.420, .368, .330), c3(.068, .054, .048))
SANGRE, SANGRE_C = c3(.205, .078, .056), c3(.318, .136, .098); BARRO = c3(.330, .258, .190); BLANCO = (c3(.560, .526, .466), c3(.738, .702, .634), c3(.282, .244, .200)); ROJO = (c3(.335, .124, .110), c3(.458, .196, .168), c3(.180, .068, .062)); MADERA = (c3(.305, .215, .150), c3(.505, .388, .285), c3(.110, .074, .052))

# ================================================================ la mesa del herrero
def suelda(V, T, *A):
    """Junta los puntos que caen en el mismo lugar (el polo de una copa) y saca las caras sin tamaño."""
    _, i, inv = np.unique(np.round(np.asarray(V) * 2e5).astype(np.int64), axis=0, return_index=True, return_inverse=True); inv = np.ravel(inv); T = inv[T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; return (np.asarray(V)[i], T.astype(np.int32), *[np.asarray(a)[i] for a in A])
def normal_de(G_, cerrada=False, o=None):
    """Las normales de una grilla (n x m x 3), del lado de afuera de `o`."""
    n, m, _ = G_.shape; V = G_.reshape(-1, 3); T = C.caras(n, m, cerrada=cerrada)[1]; N = C.normales_de(V, T); o = V.mean(0) if o is None else np.asarray(o, float); s = np.sign(((V - o) * N).sum()); return (N * s).reshape(n, m, 3), s
def golpes(V, s0, k=1.0):
    """Las abolladuras: cuánto se hunde cada punto (m)."""
    V = np.asarray(V, float); c_ = cel(V, 13.0, s0); return k * (.0042 * sm(.46, .04, c_[:, 0]) * (c_[:, 2] > .30) + .0013 * rn(V, 9, s0 + 1, 2) + .0006 * rn(V, 34, s0 + 2, 2))
def lamina(G_, g, fi, cerrada=False, o=None, labio='jJiI', s0=0, abolla=1.0):
    """Una chapa: la cara de afuera (n x m x 3) golpeada y con su canto doblado hacia adentro `g` metros en los bordes que diga `labio` (j, J: la primera y la última fila; i, I: las columnas). Da V, T, lo lejos que está cada punto de su borde (m) y (a, b) por dónde va en la grilla."""
    G_ = np.asarray(G_, float); N, _ = normal_de(G_, cerrada, o); n, m, _ = G_.shape; G_ = G_ - N * golpes(G_.reshape(-1, 3), s0, abolla * (1 if fi else .8)).reshape(n, m, 1); dj = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G_, axis=1), axis=2).mean(0))]; di = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G_, axis=0), axis=2).mean(1))]
    a, b = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing='ij'); bo = np.full((n, m), 9.0)
    if 'j' in labio: bo = np.minimum(bo, dj[None])
    if 'J' in labio: bo = np.minimum(bo, (dj[-1] - dj)[None])
    if not cerrada and 'i' in labio: bo = np.minimum(bo, di[:, None])
    if not cerrada and 'I' in labio: bo = np.minimum(bo, (di[-1] - di)[:, None])
    A = np.concatenate([G_, bo[..., None], a[..., None], b[..., None]], 2); q = lambda X, Nn: np.concatenate([X[..., :3] - Nn * g, X[..., 3:] * 0 - 1, X[..., 4:5] * 0 + X[..., 4:5], X[..., 5:6]], 2) if False else np.concatenate([X[..., :3] - Nn * g, np.full(X.shape[:-1] + (1,), -1.0), X[..., 4:]], 2)
    if 'j' in labio: A, N = np.concatenate([q(A[:, :1], N[:, :1]), A], 1), np.concatenate([N[:, :1], N], 1)
    if 'J' in labio: A, N = np.concatenate([A, q(A[:, -1:], N[:, -1:])], 1), np.concatenate([N, N[:, -1:]], 1)
    if not cerrada and 'i' in labio: A, N = np.concatenate([q(A[:1], N[:1]), A]), np.concatenate([N[:1], N])
    if not cerrada and 'I' in labio: A, N = np.concatenate([A, q(A[-1:], N[-1:])]), np.concatenate([N, N[-1:]])
    n, m, _ = A.shape; T = C.caras(n, m, cerrada=cerrada)[1]; V = A.reshape(-1, 6); X = V[:, :3]; Nn = C.normales_de(X, T); T = T if (Nn * N.reshape(-1, 3)).sum() > 0 else T[:, ::-1]; X, T, r = suelda(X, T, V[:, 3:]); return X, T, r[:, 0], r[:, 1:]
def pinta_acero(V, bo, s0, tapa=0.0, tono=ACERO, oxido=.55, claro=1.0, canto=1.0, me=.62, asp=.38, barro=0.0, sangre=0.0):
    """El color del acero puesto: `bo` cuánto le falta a cada punto para el borde (negativo: el canto doblado), `tapa` de 0 a 1 lo que tapa la lámina de encima (sucio, con óxido). Da color y materia."""
    V = np.asarray(V, float); n1, n2, n4 = rn(V, 6.5, s0, 3), rn(V, 23, s0 + 1, 2), rn(V, 75, s0 + 2, 2); h = golpes(V, s0, 1.0) / .0042; base, luz, hond = (np.asarray(q, float) for q in tono); ray = 1 - np.abs(rn(V @ np.array([[.6, .1, .8], [-.5, .8, .3], [-.6, -.6, .5]]) * n3(9, 120, 9), 1, s0 + 3, 2)) * 5.5
    K = mez(base, luz, np.clip(.30 * sm(-.1, .6, n1) + .26 * sm(.05, .6, n2) + .30 * sm(.35, 1, ray) * sm(-.2, .5, n1), 0, 1)); K = mez(K, hond, np.clip(.24 * sm(.05, .6, -n1 + .3 * n2) + .26 * sm(.25, .9, h) + .12 * sm(.15, .6, -n4), 0, .8)); K = mez(K, luz, .55 * sm(.10, .34, h) * sm(.60, .34, h))
    ca = canto * sm(.0075, .0012, np.abs(bo)) * sm(-.9, .2, n2 + .5); K = mez(K, luz * 1.04, .85 * ca); ox = oxido * np.clip(sm(.10, .62, .7 * n2 + .6 * n1 + .15) * .85 + .75 * np.asarray(tapa) + .35 * (bo < -.5) + .30 * sm(.3, 1.0, h) - .7 * ca, 0, 1); K = mez(K, mez(OXIDO, OXIDO_H, sm(-.3, .5, n4)), .72 * ox); K = K * (1 - .45 * np.asarray(tapa))[..., None] if np.ndim(tapa) else K
    ba = barro * sm(-.35, .35, n1 + .5 * n2) if np.ndim(barro) else 0 * n1 + barro; K = mez(K, BARRO * (1 + .25 * n2)[:, None], np.clip(ba, 0, .9)); sg = np.asarray(sangre) * sm(.18, .50, rn(V, 15, s0 + 5, 3) + .25 * rn(V * [3, .5, 3], 30, s0 + 6, 2)) if np.ndim(sangre) or sangre else 0 * n1; K = mez(K, mez(SANGRE, SANGRE_C, sm(-.2, .5, n2)), np.clip(sg, 0, .92))
    su = np.clip(.75 * ox + ba + .8 * sg, 0, 1); return np.clip(K * claro, 0, 1), np.stack([np.clip(asp + .16 * n2 * 0 + .10 * n4 + .30 * su - .12 * ca, .22, .95), np.clip(me * (1 - .78 * su), 0, 1), 0 * n1 + PUESTO, 0 * n1], 1)
pinta_laton = lambda V, s0, claro=1.0, x=0.0: (lambda n1, n2: (np.clip(mez(mez(LATON[0], LATON[1], np.clip(.30 + .55 * n1 + .5 * np.asarray(x), 0, 1)), LATON[2], np.clip(.55 * sm(.0, .6, -n1 + .5 * n2) + .25 * sm(.1, .5, n2), 0, .85)) * claro, 0, 1), np.stack([.40 + .14 * np.abs(n2), .66 - .24 * sm(.1, .6, -n1 + .4 * n2), 0 * n1, 0 * n1], 1)))(rn(V, 14, s0, 3), rn(V, 48, s0 + 1, 2))
def ribete(P, D, L, ancho, alto, fi, s0, cerrada=False, tono='laton', claro=1.0):
    """Un galón de latón por el borde de una lámina: `P` el borde, `D` hacia afuera, `L` hacia adentro de la lámina. Da (V, T, color, materia, canto)."""
    P = np.asarray(P, float); D, L = (u_(np.broadcast_to(np.asarray(x, float), P.shape)) for x in (D, L)); pf = ((-.0016, -.0024), (-.0020, alto * .80), (ancho * .74, alto), (ancho, -.0004)) if fi else ((-.0018, -.0016), (ancho * .12, alto), (ancho, -.0002)); X = np.stack([P + L * a + D * b for a, b in pf], 1); n, m = X.shape[:2]; V = X.reshape(-1, 3); T = C.caras(n, m, cerrada=cerrada)[1]; N = C.normales_de(V, T); T = T if (N * np.repeat(D, m, 0)).sum() > 0 else T[:, ::-1]; x = np.tile([-.5, .45, .35, -.5] if fi else [-.4, .45, -.3], n)
    K, M = pinta_laton(V, s0, claro, x) if tono == 'laton' else pinta_acero(V, np.tile([-1, .002, .005, .02] if fi else [-1, .002, .02], n), s0, tono=tono, claro=claro); return V, T, K, M, 50
def clavos(P, D, r, h, fi, tono=LATON, claro=1.0):
    """Remaches: un botón redondo de cerca, una pirámide chica jugando. `P` dónde, `D` hacia dónde salen."""
    pf = [(0, h), (r * .72, h * .66), (r * 1.02, -.0012)] if fi else [(0, h * 1.15), (r * 1.15, -.0008)]; n = 5 if fi else 4; O = []
    for i, (q, d) in enumerate(zip(np.asarray(P, float), u_(np.asarray(D, float)))): v, _, t = C.torno(pf, n); k = np.interp(v[:, 1], [0, h], [.55, 1.35])[:, None] * np.asarray(tono[0]) * claro; O.append((v @ C.u_rot(d, i * 1.7).T + q, t, np.clip(k, 0, 1), (.34, .84, 0, 0), 180 if fi else 75))
    return O
def parejos(P, paso, cerrada=False, fase=.5, n=None):
    """Lugares a pasos iguales sobre una línea: dónde cae cada uno (índice con decimales)."""
    P = np.asarray(P, float); Q = np.concatenate([P, P[:1]]) if cerrada else P; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; n = n or max(2, int(round(l[-1] / paso))); x = (np.arange(n) + fase) / n * l[-1]; return np.interp(x, l, np.arange(len(Q)))
def en_linea(A, i, cerrada=False): A = np.asarray(A, float); A = np.concatenate([A, A[:1]]) if cerrada else A; a = np.floor(i).astype(int).clip(0, len(A) - 2); f_ = (i - a)[:, None]; return A[a] * (1 - f_) + A[a + 1] * f_
def cuerito(V, s0, tono=CUERO, x=0.0): n1, n2 = rn(V, 20, s0, 3), rn(V, 70, s0 + 1, 2); return np.clip(mez(mez(tono[0], tono[1], np.clip(.25 + .6 * n1 + .5 * np.asarray(x), 0, 1)), tono[2], np.clip(.5 * sm(0, .6, -n1 + .4 * n2), 0, .8)), 0, 1)
DE_CERCA = .44                                                                                          # cuánto queda de cada lámina grande en el cuerpo de cerca: lo liso sobra, la orilla y las abolladuras no
AFINO = []
def _afina(v, t, co, ma, w, q):
    """Una lámina de cerca con menos triángulos (la tarjeta le pone el martillado): se cuida la orilla, y cada punto que queda se lleva lo suyo."""
    from scipy.spatial import cKDTree
    n = len(v); co, ma = np.broadcast_to(np.asarray(co, float), (n, 3)).copy(), np.broadcast_to(np.asarray(ma, float), (n, 4)).copy(); ce = lambda V, T: (V[T].mean(1), u_(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) + 1e-12)); c0, n0 = ce(v, t); kd = cKDTree(c0)
    for q in (q, .56, .70, .84, 1.0):                                                                        # (una chapa tiene dos caras a cuatro milímetros: si al aligerarla la de adentro sale por la de afuera, se aligera menos)
        m = C.Masa('x', v, C.normales_de(v, t), t, co, ma, C.uno(n, 0), 0, 0, 1.0, int(len(t) * q), None, .012, 1.0, 60.0); m.cuaja(); j = m.j; c1, n1 = ce(j[0], j[2]); i = kd.query(c1, k=min(14, len(c0)))[1]; h = np.abs(((c1[:, None] - c0[i]) * n0[i]).sum(2)) + 1.0 * ((n1[:, None] * n0[i]).sum(2) < .35)
        if q == 1.0 or not (h.min(1) > .0019).any(): break
    i = cKDTree(v).query(j[0])[1]; AFINO.append((len(t), len(j[2]), q))
    return j[0], j[2], j[4], j[5], w if isinstance(w, str) or callable(w) else np.asarray(w, float)[i]
def acera(p, nombre, hace, grupo, parte=10, afina=DE_CERCA, **k):
    """Lo duro, cada pedazo atado a lo suyo: `hace(fi)` da [(V, T, color, materia, canto, hueso | tabla | función de los puntos)], 0 para jugar y 1 de cerca."""
    def arma(fi):
        A = [[] for _ in range(6)]; o = 0
        for v, t, co, ma, an, w in hace(fi):
            v = np.asarray(v, float); v, t, co, ma, w = _afina(v, t, co, ma, w, afina) if fi and afina and len(t) >= 140 else (v, t, co, ma, w); n = len(v); W = p.tabla(n, **{w: 1.0}) if isinstance(w, str) else np.asarray(w(v) if callable(w) else w, float); W = np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))); ce_ = v.mean(0); v, N, t, q = C.cantos(v, t, an, np.concatenate([np.broadcast_to(np.asarray(co, float), (n, 3)), np.broadcast_to(np.asarray(ma, float), (n, 4)), W], 1))
            z0 = np.linalg.norm(N, axis=1) < .5; N[z0] = u_(v[z0] - ce_ + 1e-6)
            for a, x in zip(A, (v, N, t + o, q[:, :3], q[:, 3:7], q[:, 7:])): a.append(x)
            o += len(v)
        V, N, T, K, M, W = (np.concatenate(a) for a in A); return V, N, T.astype(np.int32), np.clip(K, 0, 1), M, W
    p.cercas[nombre] = arma(1); V, N, T, K, M, W = arma(0); return p.mete(nombre, V, N, T, K, M, W, 9999, parte, GR[grupo], **{'piso': .52, 'liviana': .36, 'color': .02, **k})
def copa(O, B, radios, rim, n, m, cresta=None, sale=0.0, ts=None):
    """Una copa (hombrera, codal, rodillera): el polo mira a `B[:, 0]` y la orilla la manda `rim`: ([grados], [hasta cuántos grados del polo llega]), con 0 hacia `B[:, 1]` y 90 hacia `B[:, 2]`. `cresta(be, t)`: lo que se le suma (x3). Da la grilla (n x m x 3), cerrada a lo ancho."""
    be = np.linspace(0, 360, n + 1)[:-1]; x, y = np.asarray(rim[0], float), np.asarray(rim[1], float); from scipy.interpolate import CubicSpline; al = CubicSpline(np.r_[x, x[0] + 360], np.r_[y, y[0]], bc_type='periodic')((be - x[0]) % 360 + x[0]); ts = np.linspace(0, 1, m) if ts is None else np.asarray(ts, float); A = np.radians(al)[:, None] * ts[None]; b = np.radians(be)[:, None]; D = np.cos(A)[..., None] * B[:, 0] + np.sin(A)[..., None] * (np.cos(b)[..., None] * B[:, 1] + np.sin(b)[..., None] * B[:, 2]); E = np.asarray(radios[1], float); r = 1 / np.sqrt(((D @ E) ** 2 / np.asarray(radios[0], float) ** 2).sum(-1)); P = O + D * (r + sale * sm(.72, 1.0, ts)[None])[..., None]; return P + (cresta(be[:, None], ts[None], D) if cresta else 0), be
def orilla_de(G_, D_, j=-1, dentro=None):
    """El borde de una grilla: el lugar, hacia afuera y hacia adentro de la lámina."""
    P = G_[:, j]; Q = G_[:, j - 1 if j == -1 else j + 1] if dentro is None else dentro; L = u_(Q - P); D = D_[:, j]; return P, u_(D - L * (D * L).sum(1)[:, None]), L
def tejas(r_, b, l, campo, filas_, angs, n, fi, s0, hueso, ribetes=True, clavos_=True, quilla=None, claro=1.0, barro=None, ang0=0.0):
    """Láminas que siguen a un brazo o una pierna, cada una montada sobre la que sigue: `filas_` = [(t0, t1, alza de arriba, alza de abajo)], `angs` = (desde, hasta) en grados (0 afuera, 90 adelante). Da las piezas."""
    O = []; cer = abs(angs[1] - angs[0]) >= 359.9; c = r_.p.c; e = r_.e
    for k, (t0, t1, g0, g1) in enumerate(filas_):
        m = 3; ts = np.linspace(0, 1, m); a = np.radians(np.linspace(angs[0], angs[1], n + 1)[:-1] if cer else np.linspace(angs[0], angs[1], n)); R_ = c.giro_m(b, l); d = np.cos(a)[:, None] * R_[:, 0] + np.sin(a)[:, None] * R_[:, 2]; X = []
        for t in ts: o = c.m(b, (0, t0 + (t1 - t0) * t, 0), l); q = RO.alcanza(campo, o, d, 0, r1=.30); q = np.minimum(q, np.median(q) * 1.14); X.append(o + d * (q + (g0 + (g1 - g0) * t ** .8) * e + (quilla(np.degrees(a)) * e if quilla else 0))[:, None])
        G_ = np.stack(X, 1); o = c.m(b, (0, (t0 + t1) / 2, 0), l); V, T, bo, ab = lamina(G_, .0035 * e, fi, cer, o, 'J' if cer else 'JiI', s0 + 17 * k, .8); y = ab[:, 1]; ta = .9 * sm(.34, .02, y) * (k > 0); K, M = pinta_acero(V, bo, s0 + 17 * k, ta, claro=claro, barro=barro(V) if barro else 0.0); O.append((V, T, K, M, 46, hueso)); N = np.repeat(d[:, None], m, 1); P, D, L = orilla_de(G_, N)
        if ribetes: O.append((*ribete(P, D, L, .0125 * e, .0030 * e, fi, s0 + 17 * k + 5, cer), hueso))
        if clavos_: i = parejos(P, .050 if fi else .085, cer); O += [(*q, hueso) for q in clavos(en_linea(P + L * .0062 * e + D * .0028 * e, i, cer), en_linea(D, i, cer), .0042 * e * (1 if fi else 1.25), .0032 * e, fi)]
    return O

# ================================================================ los hombros y los brazos
def hombreras(p, M):
    """La hombrera entera: la copa grande con su cresta junto al cuello y las dos puntas, y debajo tres láminas que bajan por el brazo. La copa va a medias con la clavícula, las láminas siguen al brazo cada una un poco más."""
    e, c = p.e, p.c; R3 = c.giro_w('spine_03'); r_ = RO.Ropero(p, M); Fb = M.campo('b', .018, .03)
    for l, s in (('l', 1), ('r', -1)):
        J = p.J(f'upperarm_{l}'); ex, ey, ez = R3[:, 0] * s, R3[:, 1], R3[:, 2]; O = J + (ex * .000 - ey * .018 - ez * .006) * e; P0 = u_(ex * .60 + ey * .80 + ez * .03); T2 = ex * .80 - ey * .60; T2 = u_(T2 - P0 * (T2 @ P0)); T1 = np.cross(P0, T2); T1 = T1 if T1 @ ez > 0 else -T1; B = np.stack([P0, T2, T1], 1); E = np.stack([ex, ey, ez], 1)
        rim = ([0, 40, 68, 100, 136, 180, 224, 260, 292, 320], [77, 90, 111, 100, 79, 53, 79, 100, 109, 90]); W = p.tabla(1, **{f'clavicle_{l}': .58, f'upperarm_{l}': .42}); up, cl = p.esq.i[f'upperarm_{l}'], p.esq.i[f'clavicle_{l}']
        def cresta(be, t, D): q = np.exp(-((((be - 172 + 180) % 360) - 180) / 54.0) ** 2) * sm(.80, 1.0, t); return q[..., None] * (ey * .034 + ex * .004) * e + (.006 * sm(.55, 1, t) * np.cos(np.radians(be)) * (np.cos(np.radians(be)) > 0))[..., None] * ex * e
        def hace(fi):
            n, m = ((20, 6), (26, 7))[fi]; G_, be = copa(O, B, (n3(.134, .118, .144) * e, E), rim, n, m, cresta, .004 * e, ts=[0, .34, .62, .80, .90, 1.0] if not fi else None); V, T, bo, ab = lamina(G_, .0040 * e, fi, True, O, 'J', p.s0 + 10 + s); K, Mm = pinta_acero(V, bo, p.s0 + 10 + s, sangre=.35 * sm(.3, .9, ab[:, 1])); L_ = [(V, T, K, Mm, 46, np.repeat(W, len(V), 0))]; N, _ = normal_de(G_, True, O); P, D, L = orilla_de(G_, N); L_.append((*ribete(P, D, L, .0165 * e, .0036 * e, fi, p.s0 + 14 + s, True), lambda v: np.repeat(W, len(v), 0))); i = parejos(P, .054 if fi else .088, True); L_ += [(*q, lambda v: np.repeat(W, len(v), 0)) for q in clavos(en_linea(P + L * .0082 * e + D * .0034 * e, i, True), en_linea(D, i, True), .0046 * e * (1 if fi else 1.3), .0036 * e, fi)]
            q = [(.215, .345, .0235, .0300), (.325, .440, .0185, .0250), (.420, .530, .0140, .0205)]; Wl = [p.tabla(1, **{f'clavicle_{l}': a, f'upperarm_{l}': 1 - a}) for a in (.22, .08, 0)]
            for k, f_ in enumerate(q): L_ += [(*x[:5], (lambda Wk: (lambda v: np.repeat(Wk, len(v), 0)))(Wl[k])) for x in tejas(r_, 'upperarm', s, Fb, [f_], (-102, 102), (9, 15)[fi], fi, p.s0 + 30 + 7 * k + s, 'x', clavos_=bool(fi))]
            return L_
        acera(p, f'hombrera_{l}', hace, 'propio_torso', 0, afina=0, piso=.58, liviana=.34)                     # (la copa va entera: es lo que más se mira, y aligerada se le asomaba un pedazo de la cara de adentro)
def codales(p, M):
    """El codal: la copa puntuda en el codo con su ala, a medio camino entre el brazo y el antebrazo."""
    e, c = p.e, p.c
    for l, s in (('l', 1), ('r', -1)):
        J = p.J(f'lowerarm_{l}'); R_ = c.giro_m('lowerarm', s); ax = u_(R_[:, 1] + c.giro_m('upperarm', s)[:, 1]); P0 = R_[:, 0] * .74 - R_[:, 2] * .67; P0 = u_(P0 - ax * (P0 @ ax)); T1 = np.cross(P0, ax); B = np.stack([P0, ax, T1], 1); O = J + P0 * .004 * e; W = p.tabla(1, **{f'upperarm_{l}': .5, f'lowerarm_{l}': .5})
        def hace(fi):
            n, m = ((14, 5), (24, 8))[fi]; G_, be = copa(O, B, (n3(.070, .078, .066) * e, B), ([0, 45, 90, 135, 180, 225, 270, 315], [88, 82, 98, 82, 88, 82, 98, 82]), n, m, lambda be, t, D: (P0 * .014 * np.exp(-(t / .22) ** 2)[..., None] + D * (.010 * np.exp(-((((be % 180) - 90) / 24.0) ** 2)) * sm(.6, 1, t))[..., None]) * e, .004 * e); V, T, bo, ab = lamina(G_, .0035 * e, fi, True, J, 'J', p.s0 + 60 + s); K, Mm = pinta_acero(V, bo, p.s0 + 60 + s, claro=1.0); O_ = [(V, T, K, Mm, 46, np.repeat(W, len(V), 0))]; N, _ = normal_de(G_, True, J); P, D, L = orilla_de(G_, N); O_.append((*ribete(P, D, L, .0125 * e, .0030 * e, fi, p.s0 + 64 + s, True), lambda v: np.repeat(W, len(v), 0)))
            if fi: i = parejos(P, .042, True); O_ += [(*q, lambda v: np.repeat(W, len(v), 0)) for q in clavos(en_linea(P + L * .0062 * e + D * .0028 * e, i, True), en_linea(D, i, True), .0038 * e, .0030 * e, fi)]
            return O_
        acera(p, f'codal_{l}', hace, 'propio_torso', 0, piso=.56, liviana=.34)
def brazales(p, M):
    """El brazal cerrado con su lomo, el borde vuelto en el codo y en la muñeca, y la correa de cuero que lo ajusta."""
    e, c = p.e, p.c; r_ = RO.Ropero(p, M); F = M.campo('b', .0, .02)
    for l, s in (('l', 1), ('r', -1)):
        h = f'lowerarm_{l}'
        def hace(fi):
            n = (14, 22)[fi]; TS = (.17, .25, .46, .72, .90) if not fi else (.17, .21, .28, .40, .54, .68, .80, .90); al = lambda t: np.interp(t, [.17, .25, .46, .72, .86, .90], [.0420, .0340, .0295, .0255, .0235, .0250]) * e; X, Ds = [], []
            for t in TS: P, D, eje = RO.vuelta(r_, 'lowerarm', t, s, F, n); a = np.degrees(np.linspace(0, 2 * math.pi, n + 1)[:-1]); X.append(P + D * (al(t) + .0050 * e * np.exp(-((((a - 28 + 180) % 360) - 180) / 15.0) ** 2))[:, None]); Ds.append(D)
            G_ = np.stack(X, 1); N = np.stack(Ds, 1); V, T, bo, ab = lamina(G_, .0035 * e, fi, True, c.m('lowerarm', (0, .5, 0), s), 'jJ', p.s0 + 70 + s); K, Mm = pinta_acero(V, bo, p.s0 + 70 + s, sangre=.5 * sm(.3, .9, ab[:, 1]) * (s < 0)); O = [(V, T, K, Mm, 46, h)]
            for j, an in ((0, .0135), (-1, .0120)): P, D, L = orilla_de(G_, N, j); O.append((*ribete(P, D, L, an * e, .0032 * e, fi, p.s0 + 74 + s + j, True), h))
            P, D, L = orilla_de(G_, N, 0); i = parejos(P, .044 if fi else .09, True); O += [(*q, h) for q in clavos(en_linea(P + L * .0068 * e + D * .003 * e, i, True), en_linea(D, i, True), .0042 * e * (1 if fi else 1.25), .0032 * e, fi)]
            for t in (.36, .69): P, D, eje = RO.vuelta(r_, 'lowerarm', t, s, F, n); v, _, t_, x = RO.aro(P + D * (al(t) + .0030 * e)[..., None] if np.ndim(al(t)) else P + D * (al(t) + .0030 * e), D, eje, .0185 * e, .0022 * e, .0016 * e); O.append((v, t_, cuerito(v, p.s0 + 78 + s, CUERO, .3 * (1 - np.abs(x))), (.62, 0, .02, 0), 60, h))
            if fi:
                for t in (.36, .69): o = c.m('lowerarm', (0, t, 0), s); R_ = c.giro_m('lowerarm', s); d = u_(R_[:, 0] * .55 - R_[:, 2] * .8); q = o + d * (RO.alcanza(F, o, d[None], 0, r1=.3)[0] + al(t) + .0062 * e); y = R_[:, 1]; O += [(*x, h) for x in pon(HA.hebilla(.026 * e, .026 * e, .0028 * e, fi), q, np.stack([np.cross(y, d), y, d], 1))]
            return O
        acera(p, f'brazal_{l}', hace, 'propio_manos', 3 if l == 'l' else 5, piso=.56, liviana=.34)
def guanteletes(p, M):
    """El guante de cuero y encima, lámina por lámina, los dedos, los nudillos y el dorso. Debajo, las manos desnudas con su antebrazo (grupo 20), para cuando se ponga vendas."""
    import heroe_templario as HT, heroe_templario_cara as TC
    e = p.e
    for l, s in (('l', 1), ('r', -1)):
        H = p.post.i[f'hand_{l}']; Rm = qmat(p.Qp[H]) * n3(s, 1, 1); dor = -Rm[:, 0]; i = p.post.i[f'lowerarm_{l}']; a0 = p.Tp[i]; ax = u_(p.Tp[H] - a0); La = np.linalg.norm(p.Tp[H] - a0); t_ = lambda V: (V - a0) @ ax / La; pa = 3 if l == 'l' else 5
        m = p.mano(l, TC.PIEL * [.99, .97, .96], 420, brazo=lambda c, sd: HT.brazo(c, sd), manga=lambda V: (t_(V) + .10) * .2, ceniza=.10, seca=.75, piso=.55, gordo=1.06); m.grupo = np.full(len(m.T), GR['piel_manos']); m.fina = 2.2; m.liviana = .40
        V, N, T = m.V.copy(), m.N, m.T; W = np.zeros((len(V), p.nb)); np.put_along_axis(W, np.asarray(m.I, int), np.asarray(m.W), 1); O_ = p.manos[l]; n1 = rn(V, 16, p.s0 + 91, 3); cv = C.hondo(V, N, T, 3); V = V + N * (.0030 * e + .0006 * n1)[:, None]; K = mez(mez(NEGRO[0], NEGRO[1], np.clip(.2 + .5 * n1 + .6 * sm(.52, .7, cv), 0, 1)), NEGRO[2], .8 * sm(.48, .30, cv)); Mm = np.tile([.66, 0, .02, 0.0], (len(V), 1)); V, T, N, K, Mm, W = C.recorta(V, T, (t_(V) - .84) * .2, N, K, Mm, W); p.mete(f'guante_{l}', V, u_(N), T, K, Mm, W, 340, pa, GR['propio_manos'], None, .020, .34, piso=.50, fina=1.7)
        y_ = Rm[:, 1]; z_ = Rm[:, 2]; nu = np.array([O_[n][0] for n in range(4)], float); ang = lambda fi: np.radians(np.linspace(-92, 92, (5, 7)[fi])); rf = .0102 * p.km * e
        def hace(fi):
            L_ = []
            for n in range(5):
                Q = np.asarray(O_[n], float); seg = ((0, 1), (1, 2), (2, 3)) if n < 4 else ((0, 1), (1, 2), (2, 3))[1:]
                for k, (a, b) in enumerate(seg):
                    A, B_ = Q[a], Q[b]; y = u_(B_ - A); Lg = np.linalg.norm(B_ - A); d = dor if n < 4 else u_(dor * .55 + z_ * .83); d = u_(d - y * (d @ y)); x = np.cross(y, d); af = (1.0, .97, .90)[min(a, 2)] * (1.06 if n == 4 else (.98, 1.03, 1.0, .90)[n]); ul = b == 3; ts = np.linspace(-.10, 1.12 if ul else .90, (2, 3)[fi]); rr = (rf * af + .0040 * e) * (1 + .10 * sm(.5, .9, ts) * (not ul) - (.55 * sm(.55, 1.12, ts) if ul else 0)); th = ang(fi); G_ = np.stack([A + y * Lg * t + (d * np.cos(th)[:, None] + x * np.sin(th)[:, None]) * r for t, r in zip(ts, rr)], 1); v, t, bo, ab = lamina(G_, .0022 * e, fi, False, (A + B_) / 2, 'J' if fi else '', p.s0 + 100 + n * 5 + k, .35); K, Mm = pinta_acero(v, np.where(bo > 1, .02, bo), p.s0 + 100 + n * 5 + k, .7 * sm(.3, 0, ab[:, 1]), claro=.94, asp=.44); L_.append((v, t, K, Mm, 52, f'dedo_{l}_3' if n == 4 else f'dedo_{l}_{1 if a == 0 else 2}'))
            us = np.linspace(-.12, 1.12, (6, 11)[fi]); Ku = np.stack([np.interp(us * 3, np.arange(4), nu[:, k], left=None) + (np.minimum(us, 0) * 3 * (nu[1] - nu[0])[k] + np.maximum(us - 1, 0) * 3 * (nu[3] - nu[2])[k]) for k in range(3)], 1); H0 = p.Tp[H]; ce = H0 + y_ * .004 * e; comba = lambda f_: (.0170 - .0120 * np.abs(2 * us - 1) ** 2.4) * f_ * p.km * e
            for k, (v0, v1, g0, g1) in enumerate(((.70, 1.13, 1.0, 1.10), (.38, .78, 1.06, 1.16), (.02, .46, 1.12, 1.24))):
                Gs = []
                for v_ in np.linspace(v0, v1, (2, 4)[fi]): z = (Ku - H0) @ z_; a = (Ku - H0) @ y_; Gs.append(H0 + z_ * (z * (.74 + .26 * v_))[:, None] + y_ * (a * v_ + .004 * (1 - v_))[:, None] + dor * (((Ku - H0) @ dor) * v_ + comba(g0 + (g1 - g0) * (v_ - v0) / (v1 - v0)))[:, None])
                v, t, bo, ab = lamina(np.stack(Gs, 1), .0026 * e, fi, False, H0 - dor * .03, 'JiI' if fi else '', p.s0 + 130 + k, .5); K, Mm = pinta_acero(v, np.where(bo > 1, .02, bo), p.s0 + 130 + k, .7 * sm(.3, 0, ab[:, 1]) * (k < 2), asp=.42); L_.append((v, t, K, Mm, 52, f'hand_{l}'))
            if fi:                                                                                    # los nudillos, un botón de acero en cada uno, y los remaches del dorso
                L_ += [(*q, f'hand_{l}') for q in clavos(nu + dor * .0190 * p.km * e - y_ * .002, np.tile(dor, (4, 1)), .0072 * e, .0060 * e, 1, ACERO)]; L_ += [(*q, f'hand_{l}') for q in clavos(np.array([H0 + y_ * (.018 + .030 * a) * p.km * e + z_ * b * .026 * p.km * e + dor * .0158 * p.km * e for a in (0, 1) for b in (-1, 1)]), np.tile(dor, (4, 1)), .0034 * e, .0028 * e, 1)]
            return L_
        acera(p, f'guantelete_{l}', hace, 'propio_manos', pa, piso=.54, liviana=.34)

# ================================================================ las piernas y los pies
def piernas(p, M):
    """De la rodilla para abajo: la lámina del muslo, la rodillera con su ala, la greba cerrada con su lomo y sus correas."""
    e, c = p.e, p.c; r_ = RO.Ropero(p, M); F = M.campo('p', .0, .02)
    for l, s in (('l', 1), ('r', -1)):
        ba = lambda V: .55 * sm(.34, .05, V[:, 1]); J = p.J(f'calf_{l}'); R_ = c.giro_m('calf', s); ax = u_(R_[:, 1] + c.giro_m('thigh', s)[:, 1]); P0 = u_(R_[:, 2] - ax * (R_[:, 2] @ ax)); T1 = np.cross(P0, ax); T1 = T1 * np.sign(T1 @ R_[:, 0]); B = np.stack([P0, ax, T1], 1); W = p.tabla(1, **{f'thigh_{l}': .5, f'calf_{l}': .5}); O = J + P0 * .002 * e; k_ = M.r('calf', .0, s)
        def rodilla(fi):
            n, m = ((16, 5), (24, 7))[fi]; G_, be = copa(O, B, (n3(k_ / e + .038, .092, k_ / e + .034) * e, B), ([0, 45, 90, 135, 180, 225, 270, 315], [74, 84, 104, 84, 74, 80, 88, 80]), n, m, lambda be, t, D: (P0 * (.016 * np.exp(-(t / .30) ** 2))[..., None] + D * (.030 * np.exp(-((be - 90) / 26.0) ** 2) * sm(.55, 1, t))[..., None]) * e, .003 * e); V, T, bo, ab = lamina(G_, .0035 * e, fi, True, J, 'J', p.s0 + 150 + s); K, Mm = pinta_acero(V, bo, p.s0 + 150 + s, barro=ba(V) * .6); Wf = lambda v: np.repeat(W, len(v), 0); L_ = [(V, T, K, Mm, 46, Wf)]; N, _ = normal_de(G_, True, J); P, D, L = orilla_de(G_, N); L_.append((*ribete(P, D, L, .0125 * e, .0030 * e, fi, p.s0 + 154 + s, True), Wf))
            if fi: i = parejos(P, .046, True); L_ += [(*q, Wf) for q in clavos(en_linea(P + L * .0062 * e + D * .0028 * e, i, True), en_linea(D, i, True), .0040 * e, .0031 * e, fi)]
            L_ += tejas(r_, 'thigh', s, F, [(.66, .80, .0310, .0360), (.77, .925, .0265, .0320)], (-30, 210), (9, 15)[fi], fi, p.s0 + 160 + s, f'thigh_{l}', clavos_=bool(fi), quilla=lambda a: .004 * np.exp(-((a - 90) / 16.0) ** 2)); return L_
        acera(p, f'rodillera_{l}', rodilla, 'propio_piernas', 0, piso=.56, liviana=.34); h = f'calf_{l}'
        def greba(fi):
            n = (16, 24)[fi]; TS = (.095, .17, .34, .62, .86, .955) if not fi else (.095, .13, .20, .32, .46, .62, .76, .88, .955); al = lambda t: np.interp(t, [.095, .17, .34, .62, .86, .955], [.0360, .0285, .0240, .0235, .0250, .0320]) * e; X, Ds = [], []
            for t in TS: P, D, eje = RO.vuelta(r_, 'calf', t, s, F, n); a = np.degrees(np.linspace(0, 2 * math.pi, n + 1)[:-1]); fr = np.exp(-((a - 90) / 17.0) ** 2); X.append(P + D * (al(t) + .0085 * e * fr + (.016 * e * fr if t > .94 else 0))[:, None] + eje * (.022 * e * fr if t > .94 else 0 if t > .11 else .0)[:, None] * 1.0 if t > .94 else P + D * (al(t) + .0085 * e * fr)[:, None]); Ds.append(D)
            G_ = np.stack(X, 1); N = np.stack(Ds, 1); V, T, bo, ab = lamina(G_, .0035 * e, fi, True, c.m('calf', (0, .5, 0), s), 'jJ', p.s0 + 170 + s); K, Mm = pinta_acero(V, bo, p.s0 + 170 + s, barro=ba(V) * .8, claro=1.10); O = [(V, T, K, Mm, 46, h)]
            for j, an in ((0, .0125), (-1, .0130)): P, D, L = orilla_de(G_, N, j); O.append((*ribete(P, D, L, an * e, .0032 * e, fi, p.s0 + 174 + s + j, True, claro=.92), h))
            if fi: P, D, L = orilla_de(G_, N, 0); i = parejos(P, .048, True); O += [(*q, h) for q in clavos(en_linea(P + L * .0062 * e + D * .003 * e, i, True), en_linea(D, i, True), .0040 * e, .0031 * e, fi)]
            for t in (.30, .66):
                P, D, eje = RO.vuelta(r_, 'calf', t, s, F, n); a = np.degrees(np.linspace(0, 2 * math.pi, n + 1)[:-1]); v, _, t_, x = RO.aro(P + D * (al(t) + .0026 * e + .0085 * e * np.exp(-((a - 90) / 17.0) ** 2))[:, None], D, eje, .0190 * e, .0022 * e, .0016 * e); O.append((v, t_, cuerito(v, p.s0 + 178 + s, CUERO, .3 * (1 - np.abs(x))), (.62, 0, .02, 0), 60, h))
                if fi: o = c.m('calf', (0, t, 0), s); d = u_(R_[:, 0] * .98 + R_[:, 2] * .2); q = o + d * (RO.alcanza(F, o, d[None], 0, r1=.3)[0] + al(t) + .0062 * e); y = R_[:, 1]; O += [(*x_, h) for x_ in pon(HA.hebilla(.028 * e, .027 * e, .0028 * e, fi), q, np.stack([np.cross(y, d), y, d], 1))]
            return O
        acera(p, f'greba_{l}', greba, 'propio_pies', 0, piso=.54, liviana=.34)
PIE_Z = np.array([-.088, -.070, -.030, .020, .062, .102, .142, .176, .204, .226, .236]); PIE_W = np.array([.018, .034, .0435, .0445, .0500, .0530, .0495, .0405, .0285, .0140, .0020]); PIE_H = np.array([.050, .078, .1060, .1020, .0790, .0620, .0490, .0395, .0310, .0220, .0120])
def escarpes(p, M):
    """El escarpe: láminas que van del tobillo a la punta, cada una por encima de la que sigue, el talón de una pieza y la suela de cuero."""
    e = p.e
    for l, s in (('l', 1), ('r', -1)):
        Rf = p.c.giro_w('foot', s) @ np.diag([s, 1, 1.0]); o = p.w('foot', (.089, 0, 0), s); o[1] = 0; Rf[:, 1] = [0, 1, 0]; Rf[:, 2] = u_(Rf[:, 2] * [1, 0, 1]); Rf[:, 0] = np.cross(Rf[:, 1], Rf[:, 2]) * np.sign(np.cross(Rf[:, 1], Rf[:, 2]) @ Rf[:, 0]); ro = lambda z: .004 * sm(.06, .2, z)
        en = lambda x, y, z: o + (np.stack(np.broadcast_arrays(x, y, z), -1) * 1.06 * e) @ Rf.T; W_ = lambda V: (lambda z: (lambda k: p.tabla(len(V), **{f'foot_{l}': 1 - k, f'ball_{l}': k}))(sm(.070, .112, z)))((V - o) @ Rf[:, 2] / (1.06 * e))
        def arco(zs, f0, f1, n, a0=-96, a1=96, sube=0.0):
            th = np.radians(np.linspace(a0, a1, n)); G_ = []
            for z, f_ in zip(zs, np.linspace(f0, f1, len(zs))): w, h = np.interp(z, PIE_Z, PIE_W) * f_, np.interp(z, PIE_Z, PIE_H) * f_; k = np.abs(np.cos(th)) ** .82 * np.sign(np.cos(th)); G_.append(en(np.sin(th) * w * (1 - .10 * np.maximum(np.cos(th), 0)) + ro(z) * 1.0, np.maximum(k * h, -.000) + .0035 + .006 * np.exp(-(th / .28) ** 2) * sm(.0, .05, h) + sube, z + .010 * np.cos(th) ** 2 * (0 if z > .2 else 1)))
            return np.stack(G_, 1)
        def hace(fi):
            n = (9, 15)[fi]; L_ = []; q = [((.146, .236), 1.00, 1.00), ((.114, .158), 1.035, 1.055), ((.080, .126), 1.045, 1.065), ((.044, .092), 1.055, 1.075), ((-.002, .056), 1.065, 1.085)]
            for k, ((z0, z1), f0, f1) in enumerate(q):
                zs = np.linspace(z0, z1, (5 if k == 0 else 2, 7 if k == 0 else 3)[fi]); zs = PIE_Z[6] + (zs - PIE_Z[6]) if k else np.r_[.146, .176, .204, .226, .236] if not fi else zs; G_ = arco(zs, f0, f1, n); v, t, bo, ab = lamina(G_, .0032 * e, fi, False, en(0, .01, (z0 + z1) / 2), 'J' if k else '', p.s0 + 190 + k + s, .5); K, Mm = pinta_acero(v, np.where(bo > 1, .02, bo), p.s0 + 190 + k + s, .75 * sm(.30, 0, ab[:, 1]), barro=.75 * sm(.060, .008, v[:, 1]), claro=.97); L_.append((v, t, K, Mm, 50, W_))
                if k: N, _ = normal_de(G_, False, en(0, .01, (z0 + z1) / 2)); P, D, L = orilla_de(G_, N); L_.append((*ribete(P, D, L, .0085 * e, .0024 * e, fi, p.s0 + 196 + k, False, ACERO, 1.02), W_))
            th = np.radians(np.linspace(100, 260, (7, 15)[fi])); hs = np.linspace(0, 1, (3, 6)[fi]); G_ = np.stack([en(np.sin(th) * (.0480 - .004 * h), .004 + h * .088, -.028 + np.cos(th) * (.064 - .012 * h)) for h in hs], 1); v, t, bo, ab = lamina(G_, .0032 * e, fi, False, en(0, .04, -.02), 'JiI', p.s0 + 203 + s, .5); K, Mm = pinta_acero(v, bo, p.s0 + 203 + s, barro=.8 * sm(.065, .008, v[:, 1])); L_.append((v, t, K, Mm, 50, f'foot_{l}'))
            zz = np.linspace(-.092, .238, (9, 17)[fi]); w = np.interp(zz, PIE_Z, PIE_W) * 1.05 + .002; P2 = np.concatenate([np.stack([w + ro(zz), zz], 1), np.stack([-w + ro(zz), zz], 1)[::-1]]); v, t = C.extruye(P2, .0110); v = en(v[:, 0], v[:, 2] + .0055, v[:, 1]); L_.append((v, t, np.clip(mez(NEGRO[0], BARRO, sm(-.3, .4, rn(v, 22, p.s0 + 206, 2))), 0, 1), (.82, 0, .02, 0), 50, W_)); return L_
        acera(p, f'escarpe_{l}', hace, 'propio_pies', 0, piso=.56, liviana=.34)
        # lo que se ve entre la greba y el escarpe: el tobillo, de cuero
        def tob(c): m = c.m; c.cap(m('calf', (0, .78, 0), s), p.w('foot', (.089, .085, .0), s), M.r('calf', .8, s) + .008, .040 * e, k=.02); c.cap(p.w('foot', (.089, .085, -.005), s), p.w('foot', (.092, .050, .060), s), .038 * e, .032 * e, k=.03)
        HA.cose(p, f'tobillo_{l}', tob, 90, 'propio_pies', 210 + s, h=.0060, pinta=lambda V, N, T, tg, s0: (cuerito(V, s0, NEGRO), np.tile([.72, 0, .02, 0.0], (len(V), 1)), None, None), pesos=[f'calf_{l}', f'foot_{l}', f'ball_{l}'], piso=.45, liviana=.35, fina=1.0)

# ================================================================ el yelmo
def yelmo(p, M):
    """El balde: la banda de la frente con su corona de remaches, la tapa, la nuca que monta sobre las carrilleras, el marco de latón de la cara y la tira que sube por el medio. Abierto adelante: se le ven los ojos también desde la cámara del juego. Va en el grupo `pelo`: con otro casco se va."""
    hh, Rh, k, _ = CA.marco(p.c, p.kc); up, fw = Rh[:, 1], Rh[:, 2]; W = 'Head'; ce = hh((0, .02, -.01)); CEJA = .0262
    def ov(a, y, g=0.0):
        """La vuelta del balde a la altura `y` y el ángulo `a` (0 adelante): ancho, adelante y atrás cambian con la altura; el frente tiene su quilla."""
        X = np.interp(y, [-.085, -.03, .026, .075, .128], [.0950, .0930, .0915, .0898, .0878]) + g; Zf = np.interp(y, [-.03, .026, .075, .128], [.1050, .1035, .1000, .0960]) + g; Zb = np.interp(y, [-.085, -.03, .026, .075, .128], [.1400, .1265, .1225, .1190, .1150]) + g; s_, c_ = np.sin(a), np.cos(a); q = 2.35; r = (np.abs(s_) ** q + np.abs(c_) ** q) ** (-1 / q); qu = 1 + .030 * np.exp(-(np.arctan2(s_, c_) / .22) ** 2); return np.stack(np.broadcast_arrays(s_ * r * X, y, np.where(c_ > 0, c_ * r * Zf * qu, c_ * r * Zb)), -1)
    def hace(fi):
        O = []; n = (24, 38)[fi]; a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; E_ = lambda A, **q: np.stack([hh(x) for x in A.reshape(-1, 3)]).reshape(A.shape) if False else (hh((0, 0, 0)) + (A * k) @ Rh.T)
        ys = np.array([CEJA, .060, .100, .1285]) if not fi else np.array([CEJA, .040, .056, .074, .092, .110, .1285]); G_ = E_(np.stack([ov(a, y) for y in ys], 1)); v, t, bo, ab = lamina(G_, .0035 * k, fi, True, ce, 'j', p.s0 + 300, 1.15); K, Mm = pinta_acero(v, np.where(bo > 1, .03, bo), p.s0 + 300); O.append((v, t, K, Mm, 46, W))
        # la tapa, apenas abombada, con el canto que vuela
        rr = (1.0, .66, .30, 0) if not fi else (1.0, .86, .60, .32, 0); G_ = E_(np.stack([ov(a, .128) * [r, 0, r] + np.array([0, .1290 + .0105 * (1 - r * r), 0]) + n3(0, 0, -.011) * (1 - r) for r in rr], 1)); v, t, bo, ab = lamina(G_[:, ::-1], .003 * k, fi, True, hh((0, .03, -.01)), '', p.s0 + 305, 1.0); K, Mm = pinta_acero(v, np.full(len(v), .03), p.s0 + 305, claro=1.02); O.append((v, t, K, Mm, 46, W))
        P = E_(ov(a, .1275, .0012)); D = u_(E_(ov(a, .1275, .03)) - P); O.append((*ribete(P + up * .0030 * k, D, np.tile(-up, (n, 1)), .0125 * k, .0036 * k, fi, p.s0 + 310, True), W)); i = parejos(P, .0365 * k if fi else .0560 * k, True); O += [(*q, W) for q in clavos(en_linea(P - up * .0180 * k + D * .0006 * k, i, True), en_linea(D, i, True), .0050 * k * (1 if fi else 1.35), .0046 * k, fi)]
        # la nuca: una sola pieza por atrás que monta sobre las carrilleras, abierta abajo
        m = (13, 23)[fi]; an = np.radians(np.linspace(93, 267, m)); ys = np.array([.046, -.010, -.055, -.084]) if not fi else np.linspace(.046, -.084, 7); G_ = E_(np.stack([ov(an, y, .0036 + .0060 * sm(-.050, -.084, y)) for y in ys], 1)); v, t, bo, ab = lamina(G_, .0035 * k, fi, False, ce, 'jJiI', p.s0 + 320, 1.1); K, Mm = pinta_acero(v, bo, p.s0 + 320); O.append((v, t, K, Mm, 46, W)); N, _ = normal_de(G_, False, ce); P, D, L = orilla_de(G_, N); O.append((*ribete(P, D, L, .0145 * k, .0034 * k, fi, p.s0 + 325, False), W)); i = parejos(P, .027 * k if fi else .07 * k); O += [(*q, W) for q in clavos(en_linea(P + L * .0072 * k + D * .003 * k, i), en_linea(D, i), .0042 * k * (1 if fi else 1.3), .0034 * k, fi)]
        for j in (0, -1): P = G_[j]; Q = G_[1 if j == 0 else -2]; L = u_(Q - P); D = N[j]; O.append((*ribete(P, D, L, .0105 * k, .0032 * k, fi, p.s0 + 327 + j, False, ACERO, 1.04), W))
        if fi: P = G_[:, 0]; D = N[:, 0]; L = u_(G_[:, 1] - P); i = parejos(P, .030 * k); O += [(*q, W) for q in clavos(en_linea(P + L * .0075 * k, i), en_linea(D, i), .0036 * k, .0030 * k, fi, ACERO)]
        # las carrilleras: nacen debajo de la nuca, siguen la cara y terminan en punta al lado de la barba
        for s in (1, -1):
            yb = lambda w: np.interp(w, [0, .30, 1], [-.1330, -.1170, -.0820]); F_ = lambda y: np.stack([np.interp(y, [-.134, -.100, -.060, -.036, -.012, .010, .030], [.0640, .0635, .0640, .0690, .0770, .0800, .0815]), y, np.interp(y, [-.134, -.100, -.060, -.036, -.012, .010, .030], [.0520, .0500, .0470, .0430, .0430, .0480, .0560])], -1); w = np.linspace(0, 1, (5, 8)[fi]); vv = np.linspace(0, 1, (5, 9)[fi]); Gs = []
            for w_ in w: y = .0300 + (yb(w_) - .0300) * vv; A = F_(y); B = ov(np.full(len(y), RA(101)), y); Cn = np.stack([np.interp(y, [-.13, -.03, .03], [.0905, .0975, .0965]), y, np.interp(y, [-.13, -.03, .03], [.046, .050, .058])], -1); Gs.append(A * (1 - w_) ** 2 + Cn * 2 * w_ * (1 - w_) + B * w_ ** 2)
            G_ = E_(np.stack(Gs) * [s, 1, 1]); v, t, bo, ab = lamina(G_, .0035 * k, fi, False, ce, 'Ji', p.s0 + 330 + s, 1.0); K, Mm = pinta_acero(v, np.where(bo > 1, .03, bo), p.s0 + 330 + s, .8 * sm(.72, 1.0, ab[:, 0])); O.append((v, t, K, Mm, 46, W)); N, _ = normal_de(G_, False, ce); P = G_[0]; L = u_(G_[1] - P); O.append((*ribete(P, N[0], L, .0140 * k, .0040 * k, fi, p.s0 + 335 + s, False), W)); P, D, L = orilla_de(G_, N); O.append((*ribete(P, D, L, .0105 * k, .0034 * k, fi, p.s0 + 337 + s, False), W))
            if fi: P = G_[0]; L = u_(G_[1] - P); i = parejos(P, .030 * k); O += [(*q, W) for q in clavos(en_linea(P + L * .0070 * k + N[0] * .0038 * k, i), en_linea(N[0], i), .0030 * k, .0026 * k, fi)]
        # la banda de la ceja y la tira del medio, de latón
        m = (13, 23)[fi]; an = np.radians(np.linspace(-82, 82, m)); P = E_(ov(an, CEJA, .0008)); D = u_(E_(ov(an, CEJA, .03)) - P); O.append((*ribete(P, D, np.tile(up, (m, 1)), .0245 * k, .0046 * k, fi, p.s0 + 340, False, claro=1.06), W)); i = parejos(P, .0260 * k if fi else .0600 * k); O += [(*q, W) for q in clavos(en_linea(P + up * .0125 * k + D * .0044 * k, i), en_linea(D, i), .0040 * k * (1 if fi else 1.3), .0034 * k, fi, claro=1.1)]
        ys = np.linspace(.0490, .1290, (3, 9)[fi]); Q = [E_(ov(np.radians(x), ys, .0010)) for x in (-6.6, 0, 6.6)]; Dm = np.tile(fw, (len(ys), 1)); X = np.stack([Q[0] - Dm * .001, Q[0] * .985 + Q[1] * .015 + Dm * .0040 * k, Q[1] + Dm * .0052 * k, Q[2] * .985 + Q[1] * .015 + Dm * .0040 * k, Q[2] - Dm * .001], 1); v = X.reshape(-1, 3); t = C.caras(len(ys), 5)[1]; t = t if (C.normales_de(v, t) @ fw).sum() > 0 else t[:, ::-1]; K, Mm = pinta_laton(v, p.s0 + 345, 1.08, np.tile([-.4, .3, .5, .3, -.4], len(ys))); O.append((v, t, K, Mm, 50, W))
        if fi: O += [(*q, W) for q in clavos(E_(ov(np.zeros(4), np.linspace(.060, .118, 4), .0062)), np.tile(fw, (4, 1)), .0038 * k, .0034 * k, 1, claro=1.1)]; q = hh((-.0995, .018, -.006)); R_ = np.stack([fw, up, -Rh[:, 0]], 1); O += [(*x, W) for x in pon(HA.hebilla(.016 * k, .019 * k, .0026 * k, 1), q, R_)]
        # por dentro: el forro de cuero, oscuro, que hace la sombra de la cara
        m = (11, 21)[fi]; an = np.radians(np.linspace(-100, 100, m)); G_ = E_(np.stack([ov(an, y, -.0046) for y in (.0290, .058, .098)], 1)); v = G_.reshape(-1, 3); t = C.caras(m, 3)[1]; t = t if ((v - ce) * C.normales_de(v, t)).sum() < 0 else t[:, ::-1]; O.append((v, t, cuerito(v, p.s0 + 350, NEGRO) * .8, (.9, 0, 0, 0), 80, W)); return O
    acera(p, 'yelmo', hace, 'pelo', 2, piso=.56, liviana=.36)

# ================================================================ la espada y el escudo
HOJA, PUNO_A, POMO = .955, .088, -.235                                                                  # lo que mide la hoja, dónde está la guarda y dónde el pomo (m, desde el medio del puño; Y hacia la punta, Z hacia el filo)
def espada(fi):
    """Larga, derecha, de dos filos: la canal hasta la mitad con la sangre seca corrida, el filo mellado, la guarda recta y el pomo de disco."""
    O = []; y0 = PUNO_A + .006; anc = lambda y: np.interp(y, [0, .06, .50, .80, .94, 1.0], [.0345, .0355, .0300, .0240, .0140, .0006]); gr = lambda y: np.interp(y, [0, .5, .9, 1], [.0060, .0050, .0036, .0006]); mell = ((.19, 1, .0030), (.245, 1, .0022), (.37, -1, .0042), (.52, 1, .0036), (.555, 1, .0020), (.63, -1, .0026), (.74, 1, .0044), (.83, -1, .0030)); ys = sorted({0, .03, .35, .60, .80, .93, 1.0} if not fi else {*np.linspace(0, 1, 8), *[q + d for q, _, _ in mell for d in (-.008, 0, .008)]}); R_ = []; U = []
    for y in ys:
        w, g = anc(y), gr(y); ca = .0026 * sm(.72, .60, y); zi = {1: w, -1: w}
        for q, s, h in mell:
            if fi and abs(y - q) < .001: zi[s] = w - h
        L = [(0, zi[1]), (g * .92, w * .50), (g, w * .30), (g - ca, 0), (g, -w * .30), (g * .92, -w * .50), (0, -zi[-1]), (-g * .92, -w * .50), (-g, -w * .30), (ca - g, 0), (-g, w * .30), (-g * .92, w * .50)] if fi else [(0, w), (g, w * .36), (g - ca, 0), (g, -w * .36), (0, -w), (-g, -w * .36), (ca - g, 0), (-g, w * .36)]; R_.append([(x, y0 + y * HOJA, z) for x, z in L]); U += [(y, abs(z) / max(w, 1e-4)) for x, z in L]
    V, T = C.loft(np.array(R_), True); U = np.array(U); y, z = U.T; n1, n2 = rn(V, 30, 771, 3), rn(V * [1, .12, 1], 90, 772, 2); K = mez(ACERO[0] * 1.08, ACERO[1], np.clip(.30 + .5 * sm(.55, 1.0, z) + .3 * n2, 0, 1)); K = mez(K, ACERO[2] * 1.4, np.clip(.50 * sm(.22, .0, z) * sm(.74, .6, y) + .25 * sm(.1, .5, n1), 0, .8)); K = mez(K, OXIDO, .40 * sm(.15, .5, rn(V, 17, 773, 3)) * sm(1, .5, z)); sg = np.clip(sm(.30, .08, z) * sm(.16, .30, y + .12 * n1) + sm(.56, 1.02, y + .22 * rn(V, 11, 774, 3)) * sm(-.25, .25, n1 + .5 * n2), 0, 1) * .88; K = mez(K, mez(SANGRE, SANGRE_C, sm(-.2, .5, n2)), sg); M = np.stack([.32 + .28 * sg + .06 * np.abs(n2), .70 - .58 * sg, 0 * y + PUESTO, 0 * y], 1); O.append((V, T, K, M, 24))
    zs = np.array([-.130, -.118, -.060, -.016, .016, .060, .118, .130]) if not fi else np.array([-.131, -.126, -.118, -.106, -.080, -.050, -.022, -.016, 0, .016, .022, .050, .080, .106, .118, .126, .131]); R_ = [];                                                   # la guarda: recta, que se abre en las puntas
    for z in zs: az = abs(z); hx, hy = np.interp(az, [0, .016, .022, .08, .118, .131], [.0155, .0150, .0092, .0080, .0115, .0080]), np.interp(az, [0, .016, .022, .08, .118, .131], [.0150, .0145, .0095, .0082, .0160, .0120]); yc = PUNO_A + .004 * (az / .13) ** 2; R_.append([(hx, yc - hy, z), (hx, yc + hy, z), (-hx, yc + hy, z), (-hx, yc - hy, z)])
    V, T = C.loft(np.array(R_), True); K, M = pinta_acero(V, np.full(len(V), .004), 780, claro=.92, sangre=.5); O.append((V, T, K, M, 40)); m = (4, 18)[fi]; ys = np.linspace(POMO + .030, PUNO_A - .012, m); rr = np.interp(ys, [POMO + .03, -.07, .0, PUNO_A], [.0130, .0160, .0172, .0150]) * (1 + (.05 * np.sin(np.arange(m) * 2.1) if fi else 0)); V, _, T, _ = C.tubo_malla(np.stack([0 * ys, ys, 0 * ys], 1), rr, (6, 8)[fi]); V = V * [.82, 1, 1]; O.append((V, T, cuerito(V, 785, NEGRO, .4 * np.sin(V[:, 1] * 420) * fi) * [1.2, 1.02, .95], (.64, 0, .02, 0), 70))
    pf = [(0, .0190), (.0100, .0180), (.0125, .0125), (.0270, .0120), (.0330, .0075), (.0345, 0), (.0330, -.0075), (.0270, -.0120), (.0125, -.0125), (.0100, -.0180), (0, -.0190)] if fi else [(0, .0170), (.0240, .0115), (.0345, 0), (.0240, -.0115), (0, -.0170)]; V, _, T = C.torno(pf, (10, 20)[fi]); V = np.stack([V[:, 1], V[:, 0], V[:, 2]], 1) + [0, POMO, 0]; T = T[:, ::-1]; K, M = pinta_acero(V, np.where(np.abs(np.hypot(V[:, 1] - POMO, V[:, 2]) - .034) < .003, .002, .02), 790, claro=.98, oxido=.35); O.append((V, T, K, M, 42))
    V, _, T = C.torno([(.0140, -.008), (.0165, -.002), (.0165, .004), (.0140, .009)], (6, 14)[fi]); O.append((V + [0, POMO + .034, 0], T, *pinta_laton(V, 792), 60)); return O
ESC_W, ESC_A, ESC_P, ESC_T = .224, .146, .234, -.560                                                   # medio ancho, alto de las esquinas, del pico de arriba y de la punta (m)
def esc_ancho(y): return np.where(y > -.09, ESC_W, ESC_W * np.sqrt(np.clip(1 - np.clip((-.09 - y) / (-.09 - ESC_T), 0, 1) ** 2.15, 0, 1)) ** 1.10)
def esc_z(x, y): return -.062 * (np.abs(x) / ESC_W) ** 1.9 - .020 * (np.clip(-.07 - y, 0, 1) / .5) ** 2
def cruz_escudo(x, y, dado=801):
    """La cruz pintada a mano: positivo adentro (m). Los brazos se abren en las puntas y el de abajo es más largo."""
    y = y + .070; ax, ay = np.abs(x), np.abs(y); L = np.where(y > 0, .200, .330); ve = np.minimum(.0215 + .036 * (ay / L) ** 2.2 - ax, L - ay + .030 * (ax / .055) ** 2 * 0); ho = np.minimum(.0215 + .034 * (ax / .148) ** 2.2 - ay, .148 - ax); return np.maximum(ve, ho)
def pinta_tabla(x, y, V, s0, blanco=BLANCO):
    """Las tablas blancas del escudo: la veta, las rajas, la pintura que se cae y deja la madera, los golpes y la sangre."""
    n1, n2, v1 = rn(V, 7, s0, 3), rn(V, 30, s0 + 1, 2), rn(np.stack([x * 62, y * 5.5, 0 * x], 1), 1, s0 + 2, 3); K = mez(blanco[0], blanco[1], np.clip(.55 + .7 * n1 + .4 * v1, 0, 1)); K = mez(K, blanco[2], np.clip(.55 * sm(.15, .6, -v1 + .2 * n2) + .30 * sm(.1, .6, -n1), 0, .85)); ca = sm(.34, .56, rn(np.stack([x * 24, y * 9, 0 * x], 1), 1, s0 + 3, 3) + .35 * v1); K = mez(K, mez(MADERA[0], MADERA[1], sm(-.3, .5, v1)), .9 * ca); ra = sm(.0022, .0006, np.abs(x + .004 * np.sin(y * 31 + 1) - .092) ) * sm(-.02, -.18, y) + sm(.0020, .0006, np.abs(x + .0035 * np.sin(y * 27) + .118)) * sm(-.22, -.08, y); K = mez(K, MADERA[2] * .7, np.clip(ra, 0, 1)); K = mez(K, BARRO, .60 * sm(-.32, -.54, y + .10 * n1)); return K, ca
def _dado(a, b=0.0, c=0.0): return np.modf(np.abs(np.sin(a * 12.9898 + b * 78.233 + c * 3.731) * 43758.5453))[0]
def sangre_en(V, x, y, s0, fuerza=1.0, racimo=.50):
    """Sangre de hace días: dónde pegó, lo que corrió hacia abajo hasta secarse y, alrededor, lo que salpicó. Nada redondo: cada chorro nace ancho, baja hecho un hilo y termina en su gota, y la salpicadura es menuda y va de a montones. De 0 a 1."""
    w = .0042 * rn(V, 21, s0, 2) + .0016 * rn(V, 75, s0 + 3, 2); g = np.zeros(len(V)); mo = rn(V * [1, .62, 1], 4.6, s0 + 8, 2)
    for k, (an, al, hay, go) in enumerate(((13.0, 2.7, .46, 1.0), (23.0, 4.1, .40, .62), (41.0, 5.3, .26, .42))):
        a = (x + w * (1 + .3 * k)) * an + 3.7 * k + s0 % 7; co = np.floor(a); fx = np.abs(a - co - .5 - .22 * (_dado(co, 5, s0) - .5)) / an; b = y * al + 5 * _dado(co, 1, s0); ro = np.floor(b); h, h2 = _dado(co, ro + 2, s0 + k), _dado(co, ro + 9, s0 + k); d = (.95 - (b - ro)) / (.28 + .64 * h2); an_ = (.0150 * np.clip(1 - d * 2.1, 0, 1) ** 1.3 + .0030 + .0016 * np.exp(-((d - .95) / .05) ** 2)) * go * (.75 + .6 * h2) * sm(0, .07, d); g = np.maximum(g, sm(.0016, -.0014, fx - an_) * (d > 0) * (d < 1) * (h < hay * sm(-.45, .25, mo)))
    for k, (f_, r0, r1) in enumerate(((44, .10, .42), (83, .10, .38))): c_ = cel(np.stack([x + .6 * w, y * .58, 0 * x], 1), f_, s0 + 31 + k); g = np.maximum(g, sm(.05, -.05, c_[:, 0] + .10 * rn(V, 120, s0 + 33, 1) - (r0 + (r1 - r0) * c_[:, 2] ** 3)) * (c_[:, 2] > racimo - .42 * sm(-.05, .45, mo)) * sm(-.30, .05, mo))
    return fuerza * np.clip(g, 0, 1)
PARDA = (c3(.108, .056, .042), c3(.214, .120, .082))                                                    # la sangre de hace días: parda, y más oscura en la orilla, que es donde se secó al último
SECA = (170 / 255, 0, 7 / 255, 0)                                                                       # su materia es una marca: por ella el aura que lo cura sabe qué lavar (`uLimpia`, materia.ts). Nada más lleva esos dos números juntos
def golpes_en(V, x, y, s0, sitios):
    """La sangre que se ve jugando: dónde pegó y los chorros que bajaron hasta secarse, cada uno con su orilla de verdad (se recorta: pintada de punto en punto sobre una malla de jugar se corría y el lino quedaba rosado). `sitios`: (x, y, radio, (corrido, largo, ancho)...) en metros.
    Da cuántos metros para adentro de la mancha está cada punto (negativo, afuera)."""
    x = x + .0050 * rn(V, 21, s0, 2) + .0016 * rn(V, 70, s0 + 2, 2); y = y + .0040 * rn(V, 26, s0 + 1, 2); g = np.full(len(V), -1.0); r = np.random.default_rng(s0)
    for x0, y0, ra, *ch in sitios:
        a = np.arctan2(y - y0, x - x0); f_ = r.uniform(0, 6.28, 4); q = 1 + .20 * np.sin(a * 2 + f_[0]) + .17 * np.sin(a * 3 + f_[1]) + .11 * np.sin(a * 5 + f_[2]) + .07 * np.sin(a * 9 + f_[3]); g = np.maximum(g, ra * q - np.hypot(x - x0, (y - y0) * .80))
        for dx, la, an in ch: t = np.clip((y0 - y) / la, 0, 1); w = an * (1.25 - .75 * t ** .6 + .48 * np.exp(-((t - .95) / .060) ** 2)); g = np.maximum(g, w - np.hypot(x - x0 - dx - .007 * np.sin(t * 4.5 + dx * 130) * t, np.maximum(0, np.abs(y0 - la * .5 - y) - la * .5)))
        for _ in range(6): b, d = r.uniform(-.5, 3.7), ra * r.uniform(1.35, 2.5); g = np.maximum(g, r.uniform(.0035, .0085) * (1 + .3 * np.sin(a * 3)) - np.hypot(x - x0 - np.cos(b) * d, (y - y0 - np.sin(b) * d) * .7))
    return g
def parda(V, g, s0): return mez(PARDA[0], PARDA[1], sm(.0005, .0095, g + .0030 * rn(V, 60, s0, 2)) * (.72 + .28 * sm(-.3, .4, rn(V, 22, s0 + 1, 2))))
GOLPES_ESCUDO = ((-.118, .080, .034, (.004, .175, .0085), (.021, .085, .0065)), (.112, -.040, .031, (-.006, .150, .0085), (.014, .070, .006)), (.060, -.270, .025, (.002, .120, .0075)), (-.126, -.190, .022, (0, .085, .0065)), (.150, .140, .017, (0, .060, .006)))
def escudo(fi):
    """De cometa, blanco con su cruz, curvado, el canto de hierro viejo con sus remaches y mordido. La cara mira a +Z, arriba es +Y; el origen, donde pasa el antebrazo por detrás."""
    O = []; n, m = ((13, 13), (41, 57))[fi]; u = np.linspace(-1, 1, n); vv = np.linspace(0, 1, m) ** .96; X = np.zeros((n, m, 3)); tope = lambda x: ESC_P - (ESC_P - ESC_A) * np.abs(x)
    for j, v in enumerate(vv): yc = ESC_A + (ESC_T - ESC_A) * v; w = esc_ancho(np.array(yc)); x = u * w; y = tope(u) + (ESC_T - tope(u)) * v; X[:, j] = np.stack([x, y, esc_z(x, y)], 1)
    V = X.reshape(-1, 3); T = C.caras(n, m)[1]; T = T if C.normales_de(V, T)[:, 2].sum() > 0 else T[:, ::-1]; x, y = V[:, 0], V[:, 1]; K, ca = pinta_tabla(x, y, V, 800); g = cruz_escudo(x, y); K = mez(K, ROJO[0] * .8, sm(-.003, .003, g)); sg = sangre_en(V, x, y, 806) * fi; K = mez(K, mez(*PARDA, sm(-.3, .4, rn(V, 30, 809, 2))), .80 * sg); Vs, Ts, Ks = suelda(V, T, K); Vs, Ts, Ks = _menos(Vs, Ts, Ks, 900) if fi else (Vs, Ts, Ks); O.append((Vs, Ts, Ks, (.80, 0, .0, 0), 60))
    # la cruz: una capa de pintura encima, descascarada por donde más le pegaron
    nx, ny = ((31, 53), (75, 133))[fi]; a, b = np.meshgrid(np.linspace(-.150, .150, nx), np.linspace(-.405, .140, ny), indexing='ij'); x, y = a.ravel(), b.ravel(); V = np.stack([x, y, esc_z(x, y) + .0016], 1); T = C.caras(nx, ny)[1]; T = T if C.normales_de(V, T)[:, 2].sum() > 0 else T[:, ::-1]; g = cruz_escudo(x, y) + .0016 * rn(V, 60, 811, 2); v1 = rn(np.stack([x * 62, y * 5.5, 0 * x], 1), 1, 802, 3); ca = rn(np.stack([x * 24, y * 9, 0 * x], 1), 1, 803, 3) + .35 * v1; g = np.minimum(g, (.36 - ca) * .05) if fi else np.minimum(g, (.52 - ca) * .05); g = np.minimum(g, esc_ancho(y) - .012 - np.abs(x)); K = mez(ROJO[0], ROJO[1], np.clip(.25 + .6 * rn(V, 11, 812, 3) + .4 * v1, 0, 1)); K = mez(K, ROJO[2], .55 * sm(.1, .6, -v1)); K = mez(K, SANGRE, .6 * fi * sangre_en(V, x, y, 806)); V, T, K = C.recorta(V, T, g, K)
    O.append((*_menos(V, T, np.clip(K, 0, 1), (130, 420)[fi]), (.74, 0, 0, 0), 60))
    nx, ny = ((75, 125), (151, 251))[fi]; a, b = np.meshgrid(np.linspace(-.222, .222, nx), np.linspace(-.48, .21, ny), indexing='ij'); x, y = a.ravel(), b.ravel(); V = np.stack([x, y, esc_z(x, y) + .0030], 1); T = C.caras(nx, ny)[1]; T = T if C.normales_de(V, T)[:, 2].sum() > 0 else T[:, ::-1]; g = np.minimum(golpes_en(V, x, y, 841, GOLPES_ESCUDO), esc_ancho(y) - .014 - np.abs(x)); V, T, K = C.recorta(V, T, g, parda(V, g, 843))
    O.append((*_menos(V, T, np.clip(K, 0, 1), (240, 900)[fi]), SECA, 60))
    # el canto de hierro: toda la vuelta, con sus mordiscos
    k = (40, 52)[fi]; L = []
    for s in (-1, 1): q = np.linspace(0, 1, k // 2 + 1); yc = ESC_A + (ESC_T - ESC_A) * q ** .96; w = esc_ancho(yc); L.append(np.stack([s * w, yc], 1))
    arriba = np.stack([np.linspace(-1, 1, (5, 21)[fi]) * ESC_W, tope(np.linspace(-1, 1, (5, 21)[fi]))], 1); Q = np.concatenate([arriba[:-1], L[1][:-1], L[0][::-1][:-1]]); P = np.c_[Q, esc_z(Q[:, 0], Q[:, 1])]; ta = u_(np.roll(P, -1, 0) - np.roll(P, 1, 0)); de = np.tile([0, 0, 1.0], (len(P), 1)); de = u_(de - np.c_[2 * -.062 * 1.9 * np.sign(Q[:, 0]) * np.abs(Q[:, 0]) ** .9 / ESC_W ** 1.9 * 1.0, 0 * Q[:, 0], 0 * Q[:, 0]] * 1.0); ad = u_(np.cross(de, ta)); ad = ad * np.sign((ad * (n3(0, 0, 0) - P)).sum(1).mean()); co = (.0030 * np.maximum(0, rn(P, 30, 815, 2) - .25) * 4 if fi else 0 * P[:, 0])[:, None]
    pf = [(-.0030, -.0150), (-.0046, .0050), (.006, .0074), (.0210, .0064), (.0270, .0002)] if fi else [(-.0034, -.0140), (-.0046, .0050), (.0190, .0066), (.0268, .0004)]; X = np.stack([P + ad * (a + co) + de * b for a, b in pf], 1); V = X.reshape(-1, 3); T = C.caras(len(P), len(pf), cerrada=True)[1]; T = T if (C.normales_de(V, T) * np.repeat(de, len(pf), 0)).sum() > 0 else T[:, ::-1]; HI = (c3(.300, .272, .240), c3(.640, .590, .510), c3(.110, .092, .078)); K, M = pinta_acero(V, np.tile([.02, .002, .006, .008, .02] if fi else [.02, .003, .012, .01], len(P)), 820, tono=HI, oxido=.5); O.append((V, T, K, M, 50)); i = parejos(P, .070 if fi else .105, True); O += clavos(en_linea(P + ad * .0125 + de * .0070, i, True), en_linea(de, i, True), .0056 * (1 if fi else 1.3), .0046, fi, LATON, 1.05)
    # por detrás: las tablas, el cojín del brazo, las dos correas y la agarradera
    nb, mb = ((7, 7), (11, 11))[fi]; u = np.linspace(-1, 1, nb); X = np.zeros((nb, mb, 3))
    for j, v in enumerate(np.linspace(0, 1, mb)): yc = ESC_A + (ESC_T - ESC_A) * v; x = u * esc_ancho(np.array(yc)) * .985; y = tope(u) * .99 + (ESC_T - tope(u)) * v; X[:, j] = np.stack([x, y, esc_z(x, y) - .0135], 1)
    V = X.reshape(-1, 3); T = C.caras(nb, mb)[1]; T = T if C.normales_de(V, T)[:, 2].sum() < 0 else T[:, ::-1]; ve = rn(np.stack([V[:, 0] * 45, V[:, 1] * 4, 0 * V[:, 0]], 1), 1, 830, 3); K = mez(mez(MADERA[0], MADERA[1], sm(-.2, .6, ve)), MADERA[2], .8 * sm(.006, .001, np.abs(((V[:, 0] + .4) % .076) - .038))); V, T, K = suelda(V, T, K); O.append((V, T, K, (.84, 0, 0, 0), 60))
    for y, la in ((.100, .060), (-.105, .050)):
        q = np.linspace(-1, 1, (5, 15)[fi]); P = np.stack([q * .082, 0 * q + y, -.018 - .1180 * np.sqrt(np.clip(1 - q ** 2, 0, 1)) + esc_z(q * .082, y)], 1); D = u_(np.stack([q * .9, 0 * q, -np.sqrt(np.clip(1 - q ** 2, 0, 1)) - .15], 1)); V, _, T = C.correa(P, D, n3(0, 1, 0), la, .0042, False); O.append((V, T, cuerito(V, 835), (.62, 0, .02, 0), 50))
    V, T = C.extruye([(-.050, -.16), (.050, -.16), (.058, 0), (.050, .17), (-.050, .17), (-.058, 0)], .016); O.append((V + [0, 0, -.022], T, cuerito(V, 837, NEGRO), (.8, 0, .02, 0), 50)); return O
def _menos(V, T, K, meta):
    """Menos triángulos, cuidando la orilla y el color (para una capa de pintura, jugando)."""
    m = C.Masa('x', V, C.normales_de(V, T), T, K, (.7, 0, 0, 0), C.uno(len(V), 0), 0, 0, 1.0, meta, None, .02, 1.0, 60.0); m.cuaja(); j = m.j; return j[0], j[2], j[4]
def armas(p):
    """La espada en el puño derecho (hueso `arma`) y el escudo en el antebrazo izquierdo (hueso `escudo`: Z es la cara, Y es arriba)."""
    o, B = C.lugar_puno(p.c, -1, p.km); p.esq.agrega('arma', 'hand_r', o, qnor(cu.qdem(B))); acera(p, 'espada', lambda fi: [(*q, 'arma') for q in pon(espada(fi), o, B)], 'arma', 10, piso=.66, liviana=.42)
    R_ = p.c.giro_m('lowerarm', 1); z = u_(R_[:, 0] * n3(1, .2, 1) + n3(0, 0, .30)); y = u_(-R_[:, 1] - z * (-R_[:, 1] @ z)); E = np.stack([np.cross(y, z), y, z], 1); oe = p.c.m('lowerarm', (0, .52, 0), 1) + z * .100 * p.e; p.esq.agrega('escudo', 'lowerarm_l', oe, qnor(cu.qdem(E))); acera(p, 'escudo', lambda fi: [(*q, 'escudo') for q in pon(escudo(fi), oe, E)], 'escudo', 10, piso=.66, liviana=.42); return o, B, oe, E
