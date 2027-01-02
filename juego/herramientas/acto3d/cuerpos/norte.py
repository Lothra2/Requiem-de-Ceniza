"""El guardarropa del norte (2 ene 2027): lo que comparte la gente del Fortín de Vel (sigrun.py, vigdis.py, hakon.py, nino_nieve.py y los vecinos que vengan). Va encima de al2_ropa.py.

Ropa hecha para el frío y remendada mil veces: piel de foca con sus anillos, lana teñida con líquenes y raíces con guardas tejidas, cuero con el pelo para adentro (por fuera gamuza, y el vellón asoma en los bordes). El signo de esta gente es la trenza de
tres cabos con un plomo en la punta. Ningún rojo: el único del pueblo es el pecho del petirrojo.

    foca(K, P)                    los anillos de la foca sobre un color ya pintado (en `pinta=` de una capa, una prenda o unas botas)
    greca(p, nombre, t, h0, alto) una guarda tejida encima de un paño (`t`: la Tela que dan R.falda, R.capa, vestir), a `h0` metros del ruedo. `aro(...)`, lo mismo alrededor de una manga o una caña
    vellon(p, nombre, P, N, W)    el pelo de adentro que asoma en un borde. `vellon_tela(p, nombre, t, u, h)`, el que sigue a un paño que se mueve
    plomo(e) y trenza_plomo(...)  la trenza con su plomo, con sus huesos y su peso"""
from al2_ropa import *
import al2_cara as A2, gente_cabezas as CAB, gente_pelo as PE
from scipy.spatial import cKDTree
# ---------------------------------------------------------------- los colores: líquenes, raíces y lana sin teñir. **Ninguna tela del color de la piel**: a la luz de la vela (la charla) un ocre, un cuero claro o un crudo liso se leen como un cuerpo desnudo. Lo tejido lleva su punto (`punto` en la ficha, punto_glsl.ts: aspereza de 0,90 para arriba). Un punto más cálidos de lo que parecen: la hora azul del Fortín les saca el rojo (un ocre parejo sale verde y una foca gris, celeste)
CRUDO = (c3(.640, .600, .510), c3(.825, .790, .705), c3(.330, .290, .235)); AZUL_N = (c3(.190, .315, .440), c3(.345, .490, .615), c3(.072, .128, .200)); LIQUEN = (c3(.655, .425, .200), c3(.825, .600, .345), c3(.300, .172, .078)); LIQUEN_O = (c3(.395, .385, .190), c3(.560, .550, .320), c3(.170, .160, .078)); VERDE_N = (c3(.230, .335, .290), c3(.385, .505, .445), c3(.088, .140, .120)); GRIS_N = (c3(.445, .455, .455), c3(.640, .650, .645), c3(.205, .212, .218)); AZUL_G = (c3(.365, .400, .445), c3(.530, .568, .612), c3(.158, .178, .208)); PARDO_O = (c3(.250, .176, .128), c3(.405, .300, .225), c3(.098, .067, .048)); MUSGO = (c3(.375, .405, .325), c3(.535, .560, .465), c3(.150, .168, .130))
PARDO = (c3(.415, .330, .250), c3(.575, .480, .380), c3(.180, .136, .100)); MORA = (c3(.415, .255, .315), c3(.575, .400, .455), c3(.175, .098, .128)); GAMUZA = (c3(.600, .440, .325), c3(.765, .612, .485), c3(.290, .196, .138)); VELLON = (c3(.690, .645, .555), c3(.860, .825, .745), c3(.430, .385, .315))
FOCA = (c3(.320, .285, .268), c3(.500, .455, .430), c3(.130, .116, .112)); PELLEJO = (c3(.285, .190, .128), c3(.440, .315, .225), c3(.108, .070, .048)); AZUL_L = (c3(.328, .398, .476), c3(.490, .566, .650), c3(.138, .174, .218)); ANILLO_F = c3(.078, .078, .090); CUERO_N = (c3(.365, .245, .155), c3(.540, .395, .270), c3(.135, .084, .052)); NIEVE_C = c3(.860, .890, .930)
CENIZO, NIVEO = CAB.CENIZO, CAB.NIVEO; PLOMO_N, PLOMO_C = c3(.395, .420, .470), c3(.720, .750, .795); MPL, MFO, MLA, MGA, MCU = (.38, .60, 0, 0), (.33, 0, .0431, 0), (.92, 0, .12, 0), (.86, 0, .06, 0), (.70, 0, .0431, 0)   # materia: plomo, foca, lana, gamuza

def foca(K, P, s0=1, sep=.118, r=(.018, .052), fuerza=.86, lava=None):
    """Los anillos de la foca: cada uno de otro tamaño, torcidos, los chicos llenos y los grandes abiertos. `P`: los puntos en reposo; `lava(P)`: cuánto se borran (donde el roce la peló)."""
    g = np.random.default_rng(900 + s0); t = cKDTree(P); li = np.ones(len(P), bool); ce = []
    for i in g.permutation(len(P)):
        if li[i]: ce.append(i); li[t.query_ball_point(P[i], sep * g.uniform(.72, 1.35))] = False
    ce = np.array(ce); ra = g.uniform(*r, len(ce)); d, j = cKDTree(P[ce]).query(P); q = ra[j]; d = d + .009 * rn(P, 34, s0 + 3, 2) + .004 * rn(P, 80, s0 + 4, 1); an = np.exp(-((d - q * .86) / (q * .30 + .0035)) ** 2); lle = sm(q * 1.10, q * .55, d); k = np.where(q < r[0] + .30 * (r[1] - r[0]), lle, np.maximum(an, .26 * lle))
    if lava is not None: k = k * (1 - np.clip(lava(P), 0, 1))
    return mez(K, ANILLO_F * (1 + .18 * rn(P, 20, s0 + 5, 1))[:, None], fuerza * k)
# ---------------------------------------------------------------- las guardas tejidas
def _motivo(que, a):
    """Un dibujo de la guarda, en lo que mide una repetición: x de -.5 a .5, y de 0 a 1. `a`: lo ancha que es contra lo alta. Da [(puntos, triángulos)]."""
    O = []; ro = lambda x, y, w, h: O.append(([(x - w, y), (x, y - h), (x + w, y), (x, y + h)], [(0, 1, 2), (0, 2, 3)]))
    if que == 'copo':                                                                                  # la rosa de ocho puntas de los guantes del norte
        for i in range(8): th = i * math.pi / 4 + math.pi / 8; c_ = lambda r, d: (r * math.cos(th + d) / a, .5 + r * math.sin(th + d)); O.append(([c_(.03, 0), c_(.205, -.36), c_(.375, 0), c_(.205, .36)], [(0, 1, 2), (0, 2, 3)]))
        ro(.5, .5, .055 / a, .075)
    elif que == 'rombo': ro(0, .5, .30, .34); ro(.5, .5, .10, .13)
    elif que == 'diente': O.append(([(-.5, .06), (.5, .06), (0, .74)], [(0, 1, 2)])); ro(.5, .74, .12, .15)
    elif que == 'onda': O.append(([(-.5, .12), (0, .62), (.5, .12), (.5, .38), (0, .88), (-.5, .38)], [(0, 1, 4), (0, 4, 5), (1, 2, 3), (1, 3, 4)]))
    elif que == 'punto': ro(0, .5, .22, .24)
    return O
def teje(p, nombre, lugar, largo, alto, fondo, tinta, motivo, n, paso, filos, alza, mete_, dado, **k):
    """Lo que tienen en común: `lugar(x de 0 a 1, y en metros, cuánto sale)` da puntos, normales y lo que siga a la tela."""
    paso = paso or alto * 1.04; n = n or max(3, int(round(largo / paso))); m = max(2 * n, int(largo / .060)); O = []; g = np.random.default_rng(dado)
    def pon(x, y, T, col, sale):
        V, N, ex = lugar(np.asarray(x, float), np.asarray(y, float) * alto, sale); T = np.asarray(T, np.int32).reshape(-1, 3); f_ = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T].sum(1)).sum(1) < 0; T[f_] = T[f_][:, ::-1]; O.append((V, N, T, np.tile(np.asarray(col, float), (len(V), 1)) * (1 + .09 * rn(V, 46, 77 + dado, 2))[:, None], ex))
    def tira_(y0, y1, col, sale): x = np.linspace(0, 1, m + 1); pon(np.r_[x, x], np.r_[0 * x + y0, 0 * x + y1], [t for i in range(m) for t in ((i, i + 1, m + 2 + i), (i, m + 2 + i, m + 1 + i))], col, sale)
    tira_(0, 1, fondo, alza); [tira_(a, b, c_, alza + .0016) for a, b, c_ in filos]
    for i in range(n):
        to = 1 + .16 * g.uniform(-1, .6)                                                               # (cada motivo, con su desgaste)
        for Q, T in _motivo(motivo, paso / alto): Q = np.array(Q); pon((i + .5 + np.clip(Q[:, 0], -.499 if i else -.499, .499)) / n, .14 + .72 * Q[:, 1] if filos else Q[:, 1], T, np.asarray(tinta, float) * to, alza + .0022)
    V, N, T = junta([q[:3] for q in O]); K = np.clip(np.concatenate([q[3] for q in O]), 0, 1); return mete_(V, N, T, K, np.concatenate([q[4] for q in O]), **k)
def en_tela(t, u, h, sale=0.0):
    """Un lugar de un paño a `h` metros de su ruedo. Da el punto, hacia afuera y su (u, v)."""
    u, h = np.asarray(u, float), np.broadcast_to(np.asarray(h, float), np.shape(u)); g = t.h.reshape(t.n); vs = np.linspace(0, 1, t.n[1]); a = np.round((u % 1.0) * t.n[0]).astype(int) % t.n[0] if t.pa.cerrada else np.clip(np.round(u * (t.n[0] - 1)).astype(int), 0, t.n[0] - 1); v = np.array([np.interp(-x, -g[i], vs) for x, i in zip(h, a)]); P, N = R.lee(t, t.V, u, v), u_(R.lee(t, t.N, u, v)); return P + N * sale, N, np.stack([u % 1.0 if t.pa.cerrada else u, v], 1)
FILOS = lambda a, b: ((0.0, .10, a), (.90, 1.0, a), (.10, .15, b), (.85, .90, b))
def greca(p, nombre, t, h0, alto, fondo=CRUDO[1], tinta=AZUL_N[0], motivo='copo', n=None, paso=None, u0=0.0, u1=1.0, filos=None, alza=.0045, dado=1, liviana=.55, **k):
    """Una guarda tejida que le da la vuelta a un paño, a `h0` metros del ruedo. Los motivos son piezas, no pintura: se leen de cerca y de lejos."""
    W = np.linalg.norm(np.diff(t.V.reshape(*t.n, 3)[:, -max(2, int(t.n[1] * .1))], axis=0), axis=1).sum() * (u1 - u0); return teje(p, nombre, lambda x, y, s: en_tela(t, u0 + (u1 - u0) * x, h0 + y, s), W, alto, fondo, tinta, motivo, n, paso, FILOS(tinta, fondo)[:2] if filos is None else filos, alza, lambda V, N, T, K, uv, **q: R.pon_tela(p, nombre, t, (V, N, T, K, np.tile([.92, 0, .10, 0.0], (len(V), 1)), uv), 9999, **{'piso': .46, 'liviana': liviana, **q}), dado, **k)
def aro(p, nombre, hueso, lado, y0, y1, r, W, fondo=CRUDO[1], tinta=AZUL_N[0], motivo='rombo', n=7, filos=None, dado=1, corre=(0, 0), chato=1.0, liviana=.5, **k):
    """La misma guarda alrededor de un hueso (el puño de una manga, la caña de una bota): de `y0` a `y1` de su largo, a `r` metros (uno, o dos si se abre). `W(V)`: de quién copia los pesos."""
    r = np.broadcast_to(np.asarray(r, float), (2,)); e = p.e; A = p.c.m(hueso, (0, y0, 0), lado); B = p.c.m(hueso, (0, y1, 0), lado); al = float(np.linalg.norm(B - A)); G_ = p.c.giro_m(hueso, lado)
    def lugar(x, y, s): th = 2 * math.pi * x; f_ = y / al; q = (r[0] + (r[1] - r[0]) * f_) * e + s; d = np.cos(th)[:, None] * G_[:, 0] * chato + np.sin(th)[:, None] * G_[:, 2]; return A + (B - A) * f_[:, None] + G_[:, 0] * corre[0] * e + G_[:, 2] * corre[1] * e + d * q[:, None], u_(d), np.zeros((len(x), 1))
    return teje(p, nombre, lugar, 2 * math.pi * r.mean() * e, al, fondo, tinta, motivo, n, None, FILOS(tinta, fondo)[:2] if filos is None else filos, .0015, lambda V, N, T, K, _, **q: p.mete(nombre, V, N, T, K, (.92, 0, .10, 0), W(V), 9999, 0, **{'piso': .46, 'liviana': liviana, **q}), dado, **k)
# ---------------------------------------------------------------- el pelo para adentro
def hebras(P, N, largo, ancho, tonos, cada=3, cae_=.5, dado=1, des=.22, riza=.35, hondo_=.35):
    """Mechoncitos planos que salen de unos puntos (`cada` uno, o cuántos de cada punto) y caen: se abren para todos lados, ninguno del mismo largo. Da V, N, T, color y de qué punto es cada uno."""
    g = np.random.default_rng(dado); de = np.repeat(np.arange(len(P)), cada); P, N = np.asarray(P, float)[de], u_(N)[de]; m = len(P); X = u_(np.cross(N, [.02, 1.0, .03])); Y = np.cross(X, N); d = u_(N * (1 - cae_) + n3(0, -cae_, 0) + X * g.normal(0, des + riza * .5, m)[:, None] + Y * g.normal(0, des, m)[:, None]); l = (largo * g.uniform(.55, 1.25, m))[:, None]; w = (ancho * g.uniform(.7, 1.25, m))[:, None] * .5; R0 = P + X * (g.uniform(-1, 1, m) * ancho * .95)[:, None] - N * .004; lat = u_(np.cross(d, N) + X * .35); k = X * g.normal(0, riza * .22, m)[:, None] * l + n3(0, -.16, 0) * l
    A, B = R0 + N * .008, R0 + N * .010 + d * l * .55; E = B + d * l * .45 + k; V = np.stack([A - lat * w * .8, A + lat * w * .8, B - lat * w, B + lat * w, E], 1).reshape(-1, 3); T = (np.arange(m)[:, None, None] * 5 + np.array([(0, 1, 3), (0, 3, 2), (2, 3, 4)])[None]).reshape(-1, 3).astype(np.int32); Nn = np.repeat(u_(N + n3(0, .25, 0) + X * g.normal(0, .30, m)[:, None]), 5, 0); to = g.uniform(-.5, .5, m); K = np.stack([mez(np.asarray(tonos[2], float), np.asarray(tonos[0], float), np.clip(hondo_ + .4 * to, 0, 1))] * 2 + [mez(np.asarray(tonos[0], float), np.asarray(tonos[1], float), np.clip(.45 + to, 0, 1))] * 2 + [np.broadcast_to(np.asarray(tonos[1], float), (m, 3)) * (1 + .06 * to)[:, None]], 1).reshape(-1, 3)
    return V, Nn, derecho(V, Nn, T), np.clip(K, 0, 1), np.repeat(de, 5)
def _rollito(P, N, j0, r, cerrado, tonos, dado):
    """El borde de piel dado vuelta: un cordón gordo y desparejo por donde nacen las hebras (sin él, de lejos parecen dientes)."""
    j0 = np.asarray(j0)[::2] if cerrado or len(j0) % 2 else np.r_[np.asarray(j0)[::2], j0[-1]]; Q = P[j0] + u_(N)[j0] * r * .30; v, n, t, _ = C.tubo_malla(Q, r * (1 + .30 * rn(Q, 26, dado, 2)), 4, abierto=not cerrado); return v, u_(n), t, mez(np.asarray(tonos[0], float), np.asarray(tonos[1], float), np.clip(.30 + .8 * rn(v, 48, dado + 1, 2), 0, 1)), np.asarray(j0)[cKDTree(Q).query(v)[1]]
def _con_rollitos(P, N, O, rollos, tonos, dado):
    """`rollos`: [(de qué punto, a qué punto, grueso, si se cierra)]."""
    P, N = np.asarray(P, float), np.asarray(N, float); L = [O] + [_rollito(P, N, np.arange(a, b), r, ce, tonos, dado + i) for i, (a, b, r, ce) in enumerate(rollos)]; V, N_, T = junta([q[:3] for q in L]); return V, N_, T, np.clip(np.concatenate([q[3] for q in L]), 0, 1), np.concatenate([q[4] for q in L])
def bordes(V, T, paso=.034, minimo=.25):
    """Las orillas abiertas de una prenda ya cortada, en orden: [índices de sus puntos cada `paso` metros]."""
    _, a, g = np.unique(np.round(V * 4e3), axis=0, return_index=True, return_inverse=True); g = np.ravel(g)[T]; E = np.concatenate([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]); u, n = np.unique(np.sort(E, 1), axis=0, return_counts=True); ve = {}; [(ve.setdefault(int(x), []).append(int(y)), ve.setdefault(int(y), []).append(int(x))) for x, y in u[n == 1]]; L = []
    while ve:
        k = next(iter(ve)); c = [k]
        while True:
            q = [x for x in ve.get(c[-1], []) if x not in c[-2:]] ; sig = next((x for x in q if x in ve and (x != c[0] or len(c) > 3)), None); ant = c[-1]
            if sig is None or sig == c[0]: break
            ve[ant] = [x for x in ve[ant] if x != sig]; c.append(sig)
        [ve.pop(x, None) for x in c]; P = V[a[c]]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        if s[-1] > minimo: L.append(a[c][np.unique(np.searchsorted(s, np.arange(0, s[-1], paso)).clip(0, len(c) - 1))])
    return L
class Vellon(G.Pieza):
    """El vellón de un cuello: de lejos, pocos mechones anchos; de cerca (la charla), el triple y finos."""
    fino = None
    def de_cerca(s): q, s.fino = s.fino, None; return q
def vellon(p, nombre, P, N, W, largo=.042, ancho=.017, tonos=VELLON, cada=3, cae_=.45, dado=3, des=.24, parte=0, piso=.62, liviana=.40, rollos=(), cerca=0, **k):
    """Lo que asoma del pelo de adentro en un borde (cuello, puños, ruedo): mechoncitos planos y apretados, cada uno con su rumbo, sobre el borde dado vuelta (`rollos`)."""
    V, N_, T, K, j = _con_rollitos(P, N, hebras(P, N, largo, ancho, tonos, cada, cae_, dado, des), rollos, tonos, dado); Wf = W; W = W(V) if callable(W) else W; m = p.mete(nombre, V, N_, T, K, (.88, 0, .18, 0), W, 9999, parte, 0, None, .016, liviana, piso=piso, **k)
    if cerca and callable(Wf): V, N_, T, K, j = _con_rollitos(P, N, hebras(P, N, largo * .86, ancho * .30, tonos, np.where(u_(N)[:, 2] > -.10, cerca, 1), cae_, dado, des * 1.6, .9, .70), [(a_, b_, r_ * .88, c_) for a_, b_, r_, c_ in rollos], tonos, dado); X = Wf(V); X = np.pad(X, ((0, 0), (0, max(0, p.nb - X.shape[1])))); I, w = C.mejores(X / np.maximum(X.sum(1, keepdims=True), 1e-9), np.arange(X.shape[1])); m.__class__ = Vellon; m.fino = (V, u_(N_), derecho(V, N_, T), np.full(len(T), parte * 1000), K, np.tile([.88, 0, .18, 0.0], (len(V), 1)), np.ones(len(V)), I, w, np.ones(len(V)))
    return m
def vellon_tela(p, nombre, t, u, h, sale=.004, baja=.0, largo=.042, ancho=.017, tonos=VELLON, cada=3, cae_=.55, dado=3, des=.24, piso=.62, liviana=.40, rollos=(), **k):
    """El vellón del borde de un paño que se mueve: nace en (u, h) y va con la tela."""
    P, N, uv = en_tela(t, u, h, sale); P = P + n3(0, -baja, 0); V, N_, T, K, j = _con_rollitos(P, N, hebras(P, N, largo, ancho, tonos, cada, cae_, dado, des), rollos, tonos, dado); return R.pon_tela(p, nombre, t, (V, N_, T, K, np.tile([.88, 0, .18, 0.0], (len(V), 1)), uv[j]), 9999, **{'piso': piso, 'liviana': liviana, **k})
def anillos(p, nombre, t, K0, n=34, r=(.022, .062), dado=1, fuerza=.92, lados=8, u=(.03, .97), h=(.06, 9.0), sale=.0032, liviana=.55, **k):
    """Los anillos de la foca sobre una capa, hechos pieza por pieza (pintados se corren al bajar los triángulos): cada uno torcido, el borde se pierde en el color que tiene debajo. `K0`: los colores del paño fino (guardarlos en `pinta=`)."""
    g = np.random.default_rng(950 + dado); an = np.linalg.norm(np.diff(t.V.reshape(*t.n, 3), axis=0), axis=2).sum(0); al = t.baja.reshape(t.n)[:, -1]; O, ce = [], []; a = np.linspace(0, 2 * math.pi, lados + 1)[:-1]
    for _ in range(n * 60):
        if len(ce) >= n: break
        ab_ = g.random() < .30; q = g.uniform(r[0] + .45 * (r[1] - r[0]), r[1]) if ab_ else g.uniform(r[0] * .75, r[0] + .40 * (r[1] - r[0])); uu, vv = g.uniform(*u), g.uniform(.03, 1); i = int(uu * (t.n[0] - 1)); hh = (1 - vv) * al[i]
        if not h[0] < hh < h[1]: continue
        c = R.lee(t, t.V, np.array([uu]), np.array([vv]))[0]
        if any(np.linalg.norm(c - c2) < (q + q2) * 1.55 + .012 for c2, q2 in ce): continue
        ce.append((c, q)); w = an[min(t.n[1] - 1, int(vv * (t.n[1] - 1)))]; lle = not ab_; lados = 6 if lle else 9; a = np.linspace(0, 2 * math.pi, lados + 1)[:-1] + g.random(); to = q * (1 + .24 * np.sin(a * 2 + g.random() * 6) + .13 * np.sin(a * 3 + g.random() * 6)); ob = g.uniform(.62, 1.0); gi = g.random() * 3.1; L_ = ((.62, .95), (1.30, .0)) if lle else ((.40, .30), (.78, 1.0), (1.28, .0)); U, V_, Fk = [uu], [vv], [1.0 if lle else .16]
        for k_, f_ in L_: x, y = np.cos(a) * to * k_, np.sin(a) * to * k_ * ob; x, y = x * math.cos(gi) - y * math.sin(gi), x * math.sin(gi) + y * math.cos(gi); U += list(uu + x / w); V_ += list(vv - y / al[i]); Fk += [f_] * lados
        U, V_ = np.clip(np.array(U), .001, .999), np.clip(np.array(V_), 0, 1); P, N = R.lee(t, t.V, U, V_), u_(R.lee(t, t.N, U, V_)); Kb = R.lee(t, K0, U, V_); T = [(0, 1 + j, 1 + (j + 1) % lados) for j in range(lados)] + [z for c_ in range(len(L_) - 1) for j in range(lados) for z in ((1 + c_ * lados + j, 1 + (c_ + 1) * lados + j, 1 + (c_ + 1) * lados + (j + 1) % lados), (1 + c_ * lados + j, 1 + (c_ + 1) * lados + (j + 1) % lados, 1 + c_ * lados + (j + 1) % lados))]; V = P + N * sale; O.append((V, N, derecho(V, N, np.array(T, np.int32)), mez(Kb, ANILLO_F * g.uniform(.85, 1.25), fuerza * np.array(Fk) * g.uniform(.75, 1.0)), np.stack([U, V_], 1)))
    V, N, T = junta([q[:3] for q in O]); return R.pon_tela(p, nombre, t, (V, N, T, np.concatenate([q[3] for q in O]), np.tile(list(MFO), (len(V), 1)), np.concatenate([q[4] for q in O])), 9999, **{'piso': .50, 'liviana': liviana, **k})
def saya(p, y0, y1, r0, r1, z=-.012, ancho=.07):
    """Lo que ocupa una falda debajo de una capa, para que la tela de arriba pase por encima: [(hueso, un extremo, el otro, radio, radio)] para `mas=` de los bultos. Y `saya_en(c, ...)`, lo mismo en masas."""
    return [('pelvis', p.w('pelvis', (-ancho, y, z)), p.w('pelvis', (ancho, y, z)), r * p.e, r * p.e) for y, r in zip(np.linspace(y0, y1, 4), np.linspace(r0, r1, 4))]
def saya_en(c, y0, y1, r0, r1, z=-.012, ancho=.07): [c.cap(c.w('pelvis', (-ancho, y, z)), c.w('pelvis', (ancho, y, z)), r * c.e, r * c.e, k=.05) for y, r in zip(np.linspace(y0, y1, 4), np.linspace(r0, r1, 4))]
# ---------------------------------------------------------------- la trenza y su plomo
def plomo(e=1.0, col=PLOMO_N, claro=PLOMO_C):
    """Un plomo de gota, colgado del origen: el canto gastado de tanto contarlo."""
    v, _, t = C.torno([(0, .002), (.0060, -.002), (.0088, -.014), (.0130, -.034), (.0100, -.050), (0, -.055)], 6); return [(v * e, t, mez(np.asarray(col, float), np.asarray(claro, float), np.clip(.25 + .6 * sm(-.020, -.050, v[:, 1]) + .5 * rn(v, 90, 31, 2), 0, 1)), MPL, 32)]
def trenza_plomo(p, q, clave, L, r, col, vueltas=7.0, huesos=2, e=1.35, hilo=AZUL_N[0], muelle=None, liviana_p=.8, clip=None, **k):
    """La trenza de tres cabos con su plomo: cuelga de la cabeza, pesa en la punta (se mece despacio) y termina en un hilo de lana y su plomo. Da el final."""
    k = {**dict(punta=.018), **k}; fin, dd, hu = PE.cuelga_trenza(p, q, clave, L, r, col, vueltas, huesos, **k); anota(p, f'pelo_{clave}', muelle or dict(rigidez=46, peso=1.5, viento=.07, freno=.5), n=huesos, **{**dict(dureza=.34, freno=2.5, radio=.024, punta=.11), **(clip or {})}); y = -u_(dd); z = u_(n3(0, 0, 1) - y * y[2]) if abs(y[2]) < .9 else n3(1, 0, 0); z = u_(z - y * (z @ y)); R_ = np.stack([np.cross(y, z), y, z], 1); rr = float(np.atleast_1d(r)[-1]); a = np.linspace(0, 2 * math.pi, 7)[:-1]
    p.L = [m for m in p.L if not m.nombre.startswith(f'punta_{clave}')]                               # (la punta suelta queda adentro del plomo)
    O = [(*[C.tubo_malla(np.stack([np.cos(a) * rr * .84, 0 * a, np.sin(a) * rr * .84], 1), .0068, 3, abierto=False)[j] for j in (0, 2)], np.asarray(hilo, float), (.9, 0, .1, 0), 70)] + [(v + n3(0, -.010, 0), *z_) for v, *z_ in plomo(e)]; p.suma(f'plomo_{clave}', O, hu, fin, R_, parte=1, piso=.6, liviana=liviana_p); return fin
# ---------------------------------------------------------------- lo del cinto y lo de las manos
def frio(K, V, N, a, cv, piel, s0=7, fuerza=1.0):
    """Las manos del norte: coloradas en los nudillos y las yemas, la piel cuarteada en rayitas."""
    n = rn(V, 50, 6800 + s0, 2); K = mez(K, np.asarray(piel, float) * [1.10, .74, .70], fuerza * .45 * sm(.030, .060, a) * sm(-.25, .45, n + .3)); ra = np.abs(rn(V * n3(1, 1, 1), 95, 6810 + s0, 1)); return mez(K, np.asarray(piel, float) * [.62, .30, .27], fuerza * .60 * sm(.055, .015, ra) * sm(.035, .055, a) * sm(.115, .090, a) * sm(.0, .5, n + .4))
def puno_en(m, l, lugar, hacia, nudillos, codo=None, w=1.0, con='pelvis', cierra=.86, pulgar=.5):
    """La mano cerrada sobre algo que va con un hueso (un mango en el cinto): `lugar`, `hacia` y `nudillos` en la figura parada."""
    G_ = m.con_q(con, [0, 0, 0, 1.0]); q = lambda v: qrot(G_, np.broadcast_to(n3(*v), (m.n, 3))); m.empuna(l, m.con(con, n3(*lugar)), q(hacia), q(nudillos), codo, w); m.dedos(l, cierra * np.asarray(w), pulgar * np.asarray(w)); return m
def descalzo(p, piel, c, hasta=.0, gc=1.0, g=1.0, frio_=None, s0=85, meta=620, nombre='pies', fina=1.6, muslo=None, **k):
    """Las piernas desnudas con sus pies, desde `hasta` (0 la rodilla, 1 el tobillo). `muslo`: desde dónde del muslo, si se ve. `frio_(K, V, N, cv)`: lo suyo encima. Da los pesos."""
    e = c.e; m = c.m
    for s in (1, -1): C.pie_desnudo(c, s, g); c.cap(m('calf', (0, -.02, .004), s), m('calf', (0, .30, -.004), s), .0480 * e * gc, .0490 * e * gc, k=.03); c.cap(m('calf', (0, .30, -.006), s), m('calf', (0, 1.0, 0), s), .0480 * e * gc, .0300 * e * gc, k=.03); c.huevo(m('calf', (.0, .27, -.018), s), n3(.0440, .1000, .0460) * e * gc, c.giro_m('calf', s), k=.03); c.huevo(m('calf', (0, .0, .020), s), n3(.0370, .0420, .0300) * e * gc, c.giro_m('calf', s), k=.02); muslo is not None and c.cap(m('thigh', (.004, muslo, 0), s), m('thigh', (0, 1, .002), s), .0660 * e * gc, .0520 * e * gc, k=.03)
    V, N, T, tg = c.malla(.0042); tg = tg[:, 0] if np.ndim(tg) > 1 else tg; piel = np.asarray(piel, float); cv = hondo(V, N, T, 3); n1 = rn(V, 22, p.s0 + s0, 3); K = mez(piel * [.97, .95, .95], piel * [.52, .50, .58], .75 * sm(.48, .28, cv)); K = np.where((tg == 5)[:, None], piel * [1.10, 1.08, 1.10], K); K = frio_(K, V, N, cv) if frio_ else K; W = p.carne_pesos(V, c, R.PIERNAS); y = np.max([p.a_lo_largo(V, f'calf_{l}', f'foot_{l}') * ((V[:, 0] > 0) == (l == 'l')) - 9 * ((V[:, 0] > 0) != (l == 'l')) for l in 'lr'], 0)
    if muslo is None: V, T, N, K, W = C.recorta(V, T, y - hasta, N, K, W)
    return p.mete(nombre, V, u_(N), T, K, (.56, 0, .22, 0), W, meta, 0, k.pop('grupo', 0), None, .016, .40, piso=.46, fina=fina, **k)
def parche_en(p, nombre, pieza, cose, centro, w, h, giro=0.0, tonos=MUSGO, hilo=CRUDO[1], alza=.0035, dado=1, meta=44, cosido=True, M_=MLA, lejos=.5):
    """Un remiendo (o una tapeta, sin puntadas) sobre una prenda esculpida: el mismo pedazo de la prenda corrido hacia afuera, con el borde torcido. `pieza`: (V, N, T) densos; `cose(V)`: sus pesos."""
    V, N, T = (np.asarray(x) for x in pieza); g_ = np.random.default_rng(dado); kd = cKDTree(V); i = kd.query(np.asarray(centro, float))[1]; c, n = V[i], u_(N[i]); y = u_(n3(0, 1, 0) - n * n[1]); x = np.cross(y, n); a = math.radians(giro); X, Y = x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a); q = V - c; u, v = q @ X, q @ Y; to = .05 * min(w, h); g = np.minimum(w / 2 - np.abs(u) + to * np.sin(v * 9 / h + dado), h / 2 - np.abs(v) + to * np.sin(u * 8 / w + dado * 2)); g = np.where((N @ n > -.10) & (np.abs(q @ n) < .75 * max(w, h)), g, -1.0)
    V2, T2, N2 = C.recorta(V, T, g, N); N2 = u_(N2); V2 = V2 + N2 * alza; K = mez(np.asarray(tonos[0], float), np.asarray(tonos[1], float), np.clip(.35 + .7 * rn(V2, 38, 7700 + dado, 2), 0, 1)); p.mete(nombre, V2, N2, T2, K, M_, cose(V2), meta, 0, piso=.5, liviana=lejos)
    if not cosido: return
    O = []; per = [(s_ * w / 2, t_) for s_ in (1, -1) for t_ in np.arange(-h / 2 + .006, h / 2, .0165)] + [(t_, s_ * h / 2) for s_ in (1, -1) for t_ in np.arange(-w / 2 + .006, w / 2, .0165)]
    for k, (pu, pv) in enumerate(per): de = X * np.sign(pu) if abs(pu) > w / 2 - 1e-6 else Y * np.sign(pv); P = c + X * pu + Y * pv; A = P + de * .0052 * g_.uniform(.8, 1.3); B = P - de * .0060 * g_.uniform(.8, 1.2); j = kd.query(np.array([A, B]))[1]; Pn = V[j] + N[j] * (alza + .0028); d = u_(Pn[1] - Pn[0]); la = np.cross(N[j[0]], d) * .0019; Q = np.array([Pn[0] - la, Pn[0] + la, Pn[1] + la, Pn[1] - la]); O.append((Q, np.tile(u_(N[j[0]]), (4, 1)), np.array([(0, 1, 2), (0, 2, 3)], np.int32)))
    V3, N3, T3 = junta(O); p.mete(nombre + '_hilo', V3, N3, derecho(V3, N3, T3), np.tile(np.asarray(hilo, float), (len(V3), 1)), (.88, 0, .05, 0), cose(V3), 9999, 0, piso=.6, liviana=.3)
def costura_tela(p, nombre, t, L, col=CRUDO[1], largo=.020, ancho=.0048, alza=.0035, **k):
    """Puntadas gruesas a caballo de una costura de un paño: L = [(u, a cuántos metros del ruedo)], en orden. Lo que dice que un cuero liso es un abrigo."""
    P, N, uv = en_tela(t, [q[0] for q in L], [q[1] for q in L], alza); d = u_(np.gradient(P, axis=0)); O = []
    for i in range(len(P)): x = u_(np.cross(N[i], d[i])) + d[i] * (.35 if i % 2 else -.35); x = u_(x) * largo / 2; y = d[i] * ancho / 2; O.append((np.array([P[i] - x - y, P[i] + x - y, P[i] + x + y, P[i] - x + y]), np.tile(N[i], (4, 1)), np.array([(0, 1, 2), (0, 2, 3)], np.int32)))
    V, Nn, T = junta(O); return R.pon_tela(p, nombre, t, (V, Nn, derecho(V, Nn, T), np.tile(np.asarray(col, float), (len(V), 1)), np.tile([.88, 0, .05, 0.0], (len(V), 1)), np.repeat(uv, 4, 0)), 9999, **{'piso': .6, 'liviana': .5, **k})
def ralea(O, cuales=(('hablar', 12), ('hablar_2', 12), ('escuchar', 10), ('quieto', 10))):
    """Menos cuadros en lo que se mueve despacio (el motor llena lo de en medio): baja 60 KB a un cuerpo de sesenta huesos."""
    for c in O:
        fps = dict(cuales).get(c['n'])
        if not fps or len(c['q']) < 12: continue
        q, n = np.asarray(c['q'], float), len(c['q']); m = int(round(c['dur'] * fps)) + 1; i = np.linspace(0, n - 1, m); a = np.minimum(np.floor(i).astype(int), n - 2); t = (i - a)[:, None]; A, B = q[a], q[a + 1]; B = B * np.where((A * B).sum(-1, keepdims=True) < 0, -1, 1); L = lambda x: np.asarray(x)[a] * (1 - t) + np.asarray(x)[a + 1] * t; c['q'] = qnor(A * (1 - t[..., None]) + B * t[..., None]); c['r'] = L(c['r']); c['pistas'] = {h: L(d) for h, d in (c.get('pistas') or {}).items()}; c['fps'] = (m - 1) / c['dur']
    return O
