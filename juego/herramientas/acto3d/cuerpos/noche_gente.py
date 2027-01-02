"""Los de esa noche (2 ene 2027): los once que la ciudad hundida repite todas las noches, sin la Novia. Ninguno se esculpió de cero: cada uno sale de un cuerpo que ya estaba (la aguadora, el miliciano, el monje sin su ropa...),
con los colores de la ciudad, sin lo que no es suyo y con lo suyo encima: el atado, el tocado de garza, la pértiga. Lo que se reconoce en negro es lo que se hizo acá.

    PY noche_gente.py [quién,quién]        arma y escribe noche_<quién>.c3d con su ficha, y deja la fila en /tmp/w/acto3d/gente_noche/fila.png

No llevan movimientos: los gestos se calculan jugando (noche_gestos.ts), contra la puerta, el cuero o la mano de verdad. Por eso cada uno pesa la quinta parte de lo que pesaba el prestado. La ropa larga va con las piernas (`piernas`).
Lo que se lleva en la mano o se bambolea es un hueso suelto que el juego pone en su sitio (asta, atado, pluma, saco, eslabon, llaves, mazo_l, mazo_r)."""
import os, sys, math, json
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/gente_noche/taller'); os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.dirname(AQUI)]
import leer_c3d as lc, comun_cuerpos as C
from comun_cuerpos import cu, u_, qmat, qmul, qinv, qrot, sm, rn
n3 = lambda *a: np.array(a, float); rgb = lambda *a: np.array(a, float) / 255
NUC = 'pelvis spine_01 spine_02 spine_03 neck_01 Head clavicle_l upperarm_l lowerarm_l hand_l clavicle_r upperarm_r lowerarm_r hand_r thigh_l calf_l foot_l ball_l thigh_r calf_r foot_r ball_r'.split()
CAL, GRANA, AZUL, OCRE, JADE, NEGRO, PIEL, PAJA, MADERA, HIERRO, ORO, CUERO, GARZA = rgb(232, 220, 194), rgb(176, 44, 36), rgb(44, 92, 168), rgb(222, 156, 52), rgb(46, 146, 118), rgb(30, 26, 28), rgb(150, 98, 66), rgb(206, 174, 104), rgb(128, 90, 56), rgb(74, 72, 76), rgb(232, 178, 64), rgb(222, 192, 144), rgb(238, 240, 240)

# ---------------------------------------------------------------- lo que se toma de otro cuerpo
_D = {}
class Dona:
    """Un cuerpo ya hecho, en pedazos sueltos: cada uno con su caja, su color y el hueso que más lo lleva."""
    def __init__(s, id_, g):
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components as cc
        s.c = c = lc.Cuerpo(id_); T = c.lods[0][c.vale(0, g if g is not None else list(np.unique(c.P[:, 1])))]; n = len(c.V); k, l = cc(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(n, n)), directed=False); W = np.zeros((n, len(c.esq.n))); [np.add.at(W, (np.arange(n), c.I[:, a]), c.W[:, a]) for a in range(4)]; s.W = W; s.P = []; q = l[T[:, 0]]; od = np.argsort(q, kind='stable'); T = T[od]; q = q[od]
        for t in np.split(T, np.nonzero(np.diff(q))[0] + 1): us = np.unique(t); v = c.V[us]; s.P.append(dict(t=t, n=len(t), us=us, p=int(c.P[us[0], 0]), g=int(c.P[us[0], 1]), lo=v.min(0), hi=v.max(0), rgb=c.C[us, :3].mean(0) * 255, h=c.esq.n[int(W[us].sum(0).argmax())]))
def dona(id_, g=None): k = (id_, str(g)); _D[k] = _D.get(k) or Dona(id_, g); return _D[k]
def suben(h):
    """De quién es lo que iba en un hueso que acá no está."""
    if h in NUC or h.startswith('dedo_'): return h
    if h.startswith(('tela_fald', 'tela_faja', 'tela_f_')): return 'piernas'
    if h.startswith(('quijada', 'parpado', 'casco', 'pelo', 'tela_velo', 'tela_turb', 'tela_cap')): return 'Head'
    if h.startswith('cuelga'): return 'pelvis'
    return 'spine_03'

class Alguien:
    def __init__(s, id_, de, g=None, alto=1.7):
        s.id, s.alto, s.L, s.d = 'noche_' + id_, alto, [], dona(de, g); e = s.d.c.esq; k = [i for i, n in enumerate(e.n) if n in NUC or n.startswith('dedo_')]; m = {i: j for j, i in enumerate(k)}; s.esq = cu.Esq([e.n[i] for i in k], [m.get(e.p[i], -1) for i in k], e.t[k], e.q[k])
    def h(s, n): return s.esq.mundo()[0][s.esq.i[n]]
    def suelto(s, n, pos, padre='pelvis'): return s.esq.agrega(n, padre, pos)
    def piernas(s, V):
        """La falda va con las piernas: sentado cae por las rodillas, y corriendo se abre."""
        W = np.zeros((len(V), len(s.esq.n))); i = s.esq.i; y0, ro = s.h('pelvis')[1], s.h('calf_l')[1]; a = sm(y0 + .02, y0 - .30, V[:, 1]); b = sm(ro + .12, ro - .14, V[:, 1]); l = sm(-.12, .12, V[:, 0]); W[:, i['pelvis']] = 1 - a; W[:, i['thigh_l']], W[:, i['thigh_r']], W[:, i['calf_l']], W[:, i['calf_r']] = a * (1 - b) * l, a * (1 - b) * (1 - l), a * b * l, a * b * (1 - l); return W
    def toma(s, f, color=None, de=None, M=None, rig=1.0, k=1.0, engorda=0.0, nombre='ropa', parte=None, liviana=.42, mueve=None):
        """Los pedazos del donante que digan que sí en `f`, con sus pesos pasados a este esqueleto. `de`: de otro cuerpo, acomodado a los huesos de este."""
        d = de or s.d; c = d.c; L = [q for q in d.P if f(q)]; assert L, (s.id, nombre, 'no encontró nada'); t = np.concatenate([q['t'] for q in L]); us, inv = np.unique(t, return_inverse=True); T = inv.reshape(-1, 3); V, N, K, MM = c.V[us].copy(), c.N[us].copy(), c.C[us].copy(), c.M[us].copy(); W0 = d.W[us]; W = np.zeros((len(us), len(s.esq.n)))
        for j, h in enumerate(c.esq.n):
            w = W0[:, j]
            if not w.any(): continue
            q = suben(h); W += w[:, None] * s.piernas(V) if q == 'piernas' else 0
            if q != 'piernas': W[:, s.esq.i[q if q in s.esq.i else q.rsplit('_', 1)[0] + '_3']] += w
        if de is not None:
            A, Qa = d.c.esq.mundo(); B, Qb = s.esq.mundo(); V2, N2 = np.zeros_like(V), np.zeros_like(N)
            for n, j in s.esq.i.items():
                if n not in d.c.esq.i or not W[:, j].any(): continue
                i = d.c.esq.i[n]; R = qmat(qmul(Qb[j], qinv(Qa[i]))); V2 += W[:, j:j + 1] * ((V - A[i]) @ R.T + B[j]); N2 += W[:, j:j + 1] * (N @ R.T)
            V, N = V2, u_(N2)
        if callable(engorda) or engorda: V = V + N * (engorda(V) if callable(engorda) else np.full(len(V), engorda))[:, None]
        if mueve: V = mueve(V)
        if color is not None: K[:, :3] = color(V, N, K[:, :3], L) if callable(color) else tine(K[:, :3], color)
        return s.pon(nombre, V, N, T, K[:, :3], MM if M is None else M, W, parte if parte is not None else L[0]['p'], ao=K[:, 3], rig=rig, meta=max(8, int(len(T) * k)), liviana=liviana)
    def pon(s, nombre, V, N, T, K, M=(.8, 0, .05, 0), W='spine_03', parte=10, grupo=0, ao=None, rig=1.0, meta=None, liviana=.45):
        V = np.asarray(V, float); n = len(V); N = C.normales_de(V, T) if N is None else N
        if isinstance(W, str): w = np.zeros((n, len(s.esq.n))); w[:, s.esq.i[W]] = 1; W = w
        elif isinstance(W, dict): w = np.zeros((n, len(s.esq.n))); [w.__setitem__((slice(None), s.esq.i[h]), np.broadcast_to(x, n)) for h, x in W.items()]; W = w
        if W.shape[1] < 64: W = np.pad(W, ((0, 0), (0, 64 - W.shape[1])))
        W = W / np.maximum(W.sum(1, keepdims=True), 1e-9); m = C.Masa(nombre, V, N, T, np.clip(K, 0, 1), M, C.mejores(W, np.arange(64)), parte, grupo, rig, meta or len(T), liviana=liviana); m.ao = np.ones(n) if ao is None else np.asarray(ao, float); m.nuevo = ao is None; s.L.append(m); return m
    def escribe(s, que):
        for m in s.L: m.cuaja()
        nu = [m.nombre for m in s.L if m.nuevo]
        if nu: C.oclusion_j(s.L, nu, h=.018, rayos=60)
        n = len(s.esq.n); k = [dict(n='quieto', dur=1.0, fps=1, bucle=True, q=np.stack([s.esq.q, s.esq.q]), r=np.zeros((2, 3)))] if not hasattr(s, 'clips') else s.clips; J = C.escribe_c3d(f'{C.RAIZ}/acto1/cuerpos/{s.id}.c3d', s.id, s.L, s.esq, k, s.alto)
        json.dump(dict(id=s.id, alto=s.alto, peso=1, cortes=False, nota=que + ' Sale de noche_gente.py' + ('.' if hasattr(s, 'clips') else ' y lo mueve noche_gestos.ts: no trae movimientos.'), **({'marchas': [dict(clip=k_['n'], zancada=round(float(k_['zancada']), 3), natural=round(float(k_['zancada']) / k_['dur'], 2)) for k_ in k if k_.get('zancada')]} if hasattr(s, 'clips') else {})), open(f'{C.RAIZ}/src/mundo3d/cuerpos/{s.id}.json', 'w'), ensure_ascii=False, indent=1); return J
    def malla(s, nivel=0):
        V, N, T, K, M, o = [], [], [], [], [], 0
        for m in s.L:
            v, no, t, p, c, mm, ao = m.j[:7]; t = t if not nivel else C.liviana_de(v, t, p, max(4, int(len(t) * m.liviana)))[0] if m.liviana < 1 else t; V.append(v); N.append(no); T.append(t + o); K.append(np.concatenate([c, ao[:, None]], 1)); M.append(mm); o += len(v)
        return tuple(np.concatenate(x) for x in (V, N, K, M, T))

# ---------------------------------------------------------------- pintar y las piezas de siempre
LU = np.array([.3, .59, .11])
def tine(K, c, hondo=.34, alto=1.28):
    """El color de la ciudad sobre lo que ya estaba pintado: se queda con sus pliegues y su desgaste."""
    l = K @ LU; l = l / max(np.percentile(l, 82), 1e-3); return np.asarray(c) * np.clip(hondo + (1 - hondo) * l, .12, alto)[:, None]
def franjas(base, *L):
    """Bandas a lo ancho: (de qué altura a cuál, color)."""
    def f(V, N, K, P):
        o = tine(K, base)
        for a, b, c in L: w = sm(a - .008, a + .004, V[:, 1]) * sm(b + .008, b - .004, V[:, 1]); o = o * (1 - w[:, None]) + tine(K, c) * w[:, None]
        return o
    return f
def piel(V, N, K, P):
    l = K @ LU; r = K[:, 0] / np.maximum(K[:, 2], 1e-3); l = l / max(np.percentile(l, 75), 1e-3); return PIEL * np.clip(.30 + .74 * l, .16, 1.24)[:, None] * np.stack([np.ones(len(K)), 1 - .06 * sm(2.2, 3.4, r), 1 - .14 * sm(2.2, 3.4, r)], 1)
def ruido(V, K, s=1, a=.18, f=26): return np.asarray(K) * (1 + a * rn(np.asarray(V), f, s, 2))[:, None]
def tubo(P, r, lados=6, **k): v, _, t, _ = C.tubo_malla(np.asarray(P, float), r, lados, **k); return v, C.normales_de(v, t), t
def gira(V, eje, a): e = u_(n3(*eje)); return qrot(np.r_[e * math.sin(a / 2), math.cos(a / 2)], V)
def une(*L):
    V, N, T, K, o = [], [], [], [], 0
    for v, n, t, k in L: V.append(v); N.append(n); T.append(np.asarray(t) + o); K.append(np.broadcast_to(k, (len(v), 3))); o += len(v)
    return np.concatenate(V), np.concatenate(N), np.concatenate(T), np.concatenate(K)
def cinta(P, lado, ancho, comba=.0): v, n, t = C.tira(np.asarray(P, float), lado, ancho, comba); return v, n, t
def pluma(b, d, cara, largo, ancho, cae=.25, K=GARZA, punta=None, s=0):
    """Una pluma: el cañón, la barba que se abre y una mordida donde se le separó."""
    d, cara = u_(np.asarray(d, float)), np.asarray(cara, float); u = np.linspace(0, 1, 8); P = b + np.outer(u * largo, d) + np.outer(-cae * largo * u ** 2.2, u_(cara)) + np.outer(u ** 2 * largo * .05 * math.sin(s * 2.7), np.cross(d, cara)); a = ancho * (np.sin(np.clip(u * .93 + .07, 0, 1) * math.pi) ** .55) * (1 - .30 * np.exp(-((u - .55 - .2 * math.sin(s)) / .05) ** 2)); a[0] = ancho * .18
    v, n, t = cinta(P, np.cross(d, cara), a, .16); uu = np.repeat(u, 3); k = np.asarray(K)[None] * (.72 + .30 * uu)[:, None]; k[1::3] *= .80
    if punta is not None: w = sm(.70, .84, uu)[:, None]; k = k * (1 - w) + np.asarray(punta) * w
    return v, n, t, k
def bulto(c, r, s=0, arr=18, nu=30, nv=17, nudo=.16, flojo=.06, K=CAL, K2=None):
    """Un trapo lleno y amarrado arriba: los pliegues corren al nudo y abajo se le marca lo que lleva."""
    a = np.linspace(0, 2 * math.pi, nu + 1)[:-1]; f_ = np.linspace(0.0, math.pi * .965, nv); V = []
    for j, p in enumerate(f_):
        w = math.sin(p); al = -math.cos(p); q = sm(.35, 1.0, al); R = 1 + flojo * np.sin(a * 3 + s) * w + .05 * rn(np.stack([np.cos(a) * 1.7 + s, np.full(nu, al * 1.7), np.sin(a) * 1.7], 1), 1, 7 + s, 2) + q * .10 * np.sin(a * (arr // 2) + 2.4 * np.sin(a * 2 + s)); V.append(np.stack([np.sin(a) * w * r[0] * R * (1 - .30 * q), np.full(nu, al * r[1] * (1 + nudo * q)), np.cos(a) * w * r[2] * R * (1 - .30 * q)], 1))
    V = np.concatenate(V); i, k = np.meshgrid(np.arange(nv - 1), np.arange(nu), indexing='ij'); k2 = (k + 1) % nu; A, B, D, E = i * nu + k, i * nu + k2, (i + 1) * nu + k2, (i + 1) * nu + k; T = np.concatenate([np.stack([A, B, D], -1).reshape(-1, 3), np.stack([A, D, E], -1).reshape(-1, 3)]).astype(np.int32); N = C.normales_de(V, T)
    if (N * V).sum() < 0: T = T[:, ::-1]; N = -N
    al = V[:, 1] / r[1]; an = np.tile(a, nv); k = np.tile(np.asarray(K), (len(V), 1))
    if K2 is not None: w = (np.abs(((an + .35 * al) / (2 * math.pi) * 5) % 1 - .5) < .13)[:, None]; k = np.where(w, K2, k)
    return V + np.asarray(c), N, T, ruido(V, k, 40 + s, .22, 9) * (.70 + .34 * sm(-1, .6, al))[:, None]
def rueda(cen, eje, r, g, n=14, m=5, aplasta=1.0):
    a = np.linspace(0, 2 * math.pi, n + 1); e = u_(n3(*eje)); x = u_(np.cross(e, [.3, .5, .81])); y = np.cross(e, x); P = np.asarray(cen) + np.outer(np.cos(a) * r, x) + np.outer(np.sin(a) * r * aplasta, y); return tubo(P, g, m)
def melena(s, cen, r, n, largo, K, az0=-2.4, az1=2.4, frente=.0, seca=.3, sem=3, suelta=None):
    """El pelo en mechas que nacen de la cabeza y caen por fuera: (az 0 es atrás)."""
    rg = np.random.default_rng(sem); O = []; c = np.asarray(cen)
    for i in range(n):
        az = az0 + (az1 - az0) * (i + .5) / n + rg.normal() * .05; al = rg.uniform(.15, .95); d = n3(math.sin(az), 0, -math.cos(az)); l = (largo(az) if callable(largo) else largo) * rg.uniform(.8, 1.15); p0 = c + n3(d[0] * r[0] * .55, r[1] * (.72 + .25 * al), d[2] * r[2] * .55); p1 = c + n3(d[0] * r[0] * 1.06, r[1] * .18, d[2] * r[2] * 1.08); p2 = p1 + n3(d[0] * .035, -l * .55, d[2] * .035); p3 = p1 + n3(d[0] * .03 + rg.normal() * .02, -l, d[2] * .03 + rg.normal() * .02); u = np.linspace(0, 1, 7)[:, None]; Q = C.cu and (p0 * (1 - u) ** 3 + 3 * (p0 + (p1 - p0) * 1.5) * u * (1 - u) ** 2 + 3 * p2 * u ** 2 * (1 - u) + p3 * u ** 3); v, nn, t = cinta(Q, np.cross(d, [0, 1, 0]), .034 * (1 - .75 * u[:, 0] ** 2), .22); O.append((v, u_(nn * np.sign((nn @ d).mean()) * .4 + d * .8), t, np.asarray(K) * rg.uniform(.7, 1.25)))
    a = np.linspace(0, 2 * math.pi, 15)[:-1]; V, N, T = C.torno([(0, 1.0), (.55, .86), (.88, .52), (1.0, .10), (.97, -.25)], 14); w = ~((V[:, 2] > .35) & (V[:, 1] < .42)); ok = w[T].all(1); V = V * np.asarray(r) * 1.03 + c; O.append((V, u_(V - c), T[ok], np.asarray(K) * .7)); return une(*O)
def cadenita(P, tam=.034, g=.0062, K=HIERRO):
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(3, int(L[-1] / (tam * 1.5))); O = []; U = []
    for i in range(n): u = (i + .5) / n * L[-1]; c = n3(*[np.interp(u, L, P[:, k]) for k in range(3)]); d = u_(n3(*[np.interp(u + .01, L, P[:, k]) for k in range(3)]) - n3(*[np.interp(u - .01, L, P[:, k]) for k in range(3)])); x = u_(np.cross(d, [.2, .9, .3])); x = x if i % 2 else np.cross(d, x); a = np.linspace(0, 2 * math.pi, 9); Q = c + np.outer(np.cos(a) * tam, d) + np.outer(np.sin(a) * tam * .58, x); O.append((*tubo(Q, g, 4), K)); U.append(np.full(len(O[-1][0]), u / L[-1]))
    return une(*O) + (np.concatenate(U),)
def asta(s, largo, abajo, r=.016, K=MADERA, pos=(-.34, 1.0, .18), nudos=7, sem=0):
    """Un palo de verdad: no es un cilindro, tiene nudos y se tuerce un poco. Va en el hueso `asta`, con el puño en el origen."""
    p = n3(*pos); s.suelto('asta', p); y = np.linspace(-abajo, largo - abajo, 13); P = p + np.stack([np.sin(y * 3 + sem) * .006, y, np.cos(y * 2.3 + sem) * .006], 1); v, n, t = tubo(P, r * (1 + .16 * (np.arange(13) % 3 == 1)), 7); s.pon('asta', v, n, t, ruido(v, K, 60 + sem, .25, 40), (.72, 0, 0, 0), 'asta', 11, liviana=.6); return p
def taparrabo(s, K, K2, y=.98, largo=.46, a=.11, tras=True):
    for z, l in ((1, largo), (-1, largo * .9)) if tras else ((1, largo),): u = np.linspace(0, 1, 9); P = np.stack([.01 * np.sin(u * 4), y - u * l, z * (.125 + .03 * np.sin(u * 2.4))], 1); v, n, t = cinta(P, (1, 0, 0), a * (1 + .5 * u), .10 * z); k = np.where((np.repeat(u, 3) > .78)[:, None], K2, K); s.pon('faldon', v, n * np.sign((n[:, 2] * z).mean() or 1), t, ruido(v, k, 77, .2), (.9, 0, .1, 0), s.piernas(v), 10, liviana=.7)
def cinto(s, K, y, r, g=.022, n=22, K2=None):
    a = np.linspace(0, 2 * math.pi, n + 1); P = np.stack([np.sin(a) * r[0], y + .008 * np.sin(a * 5), np.cos(a) * r[1] + r[2]], 1); v, nn, t = tubo(P, g, 6); s.pon('cinto', v, nn, t, ruido(v, K if K2 is None else np.where((np.sin(np.arctan2(v[:, 0], v[:, 2]) * 9) > 0)[:, None], K, K2), 5, .2), (.85, 0, 0, 0), {'pelvis': .6, 'spine_01': .4}, 10, liviana=.6)
def base_monje(s, pelo=True, pantalon=CAL, gordo=0.0, panza=0.0, pies=True):
    """El cuerpo desnudo del monje: el torso, las manos y los pies, y el pantalón corto."""
    b = lambda V: gordo * sm(.9, 1.0, V[:, 1]) * sm(1.52, 1.40, V[:, 1]) + panza * np.exp(-((V[:, 0] / .13) ** 2 + ((V[:, 1] - 1.06) / .12) ** 2)) * (V[:, 2] > 0); s.toma(lambda q: q['g'] == 4, piel, nombre='torso', engorda=b, k=.45, parte=0); s.toma(lambda q: q['p'] == 0 and q['n'] > 1000, piel, de=dona('penitente', [0]), nombre='pecho', k=.42, parte=0, engorda=lambda V: .006 + gordo * 1.1 + panza * np.exp(-((V[:, 0] / .15) ** 2 + ((V[:, 1] - 1.07) / .12) ** 2)) * (V[:, 2] > -.02)); s.toma(lambda q: q['g'] == 20, piel, nombre='manos', k=.30, engorda=gordo * .4); s.toma(lambda q: q['g'] == 25, lambda V, N, K, P: np.where((V[:, 1] < .16)[:, None], piel(V, N, K, P), tine(K, MADERA)), nombre='pies', k=.32); s.toma(lambda q: q['g'] == 16, pantalon if callable(pantalon) else (lambda V, N, K, P: np.where((V[:, 1] < .345)[:, None], piel(V, N, K, P), tine(K, pantalon))), nombre='calzon', k=.36, parte=10); s.toma(lambda q: q['g'] in (0, 1, 2), piel, nombre='cara', k=.28, parte=1, liviana=.42)
CAB = n3(0, 1.63, .02)

# ---------------------------------------------------------------- quién es cada uno
def mujer():
    s = Alguien('mujer', 'al2_aguadora', alto=1.68); no = lambda q: q['p'] != 11 and 'velo' not in q['h']
    s.toma(lambda q: no(q) and q['p'] == 1 and q['rgb'][0] < 90 and q['rgb'][0] > 40, piel, nombre='cara', k=.6, parte=1); s.toma(lambda q: no(q) and q['p'] == 1 and q['rgb'][0] <= 40, NEGRO * 1.25, nombre='pelo', k=.7, parte=1); s.toma(lambda q: no(q) and q['p'] == 1 and q['rgb'][0] >= 90 and q['hi'][1] > 1.6 and q['n'] < 400, OCRE, nombre='rodete', parte=1)
    s.toma(lambda q: q['p'] in (3, 5), piel, nombre='manos', k=.7); s.toma(lambda q: q['p'] == 0 and q['n'] > 500, franjas(CAL, (.89, .93, AZUL), (1.345, 1.365, GRANA)), nombre='blusa', k=.9); s.toma(lambda q: q['p'] == 10 and q['n'] > 500, franjas(GRANA, (.10, .135, CAL), (.17, .235, AZUL), (.255, .275, OCRE)), nombre='falda', k=.95)
    s.toma(lambda q: q['n'] < 500 and q['p'] in (0, 10) and q['lo'][1] > .3 and q['rgb'][0] > 120, OCRE, nombre='faja', k=.8); s.toma(lambda q: q['p'] == 0 and q['hi'][1] < .3, piel, nombre='pies')
    y = 1.70; s.suelto('atado', (0, y, -.01), 'Head'); c = n3(.02, y + .215, -.03); L = [bulto(c, (.345, .205, .275), 2, K=CAL, K2=GRANA)]                   # todo lo que pudo salvar: el trapo de la cama con la ropa adentro
    for i, a in enumerate((.5, 2.2, 3.7, 5.2)): d = n3(math.sin(a), .9, math.cos(a)); q = c + n3(0, .205, 0); u = np.linspace(0, 1, 5)[:, None]; P = q + d * u * .17 + n3(0, -.10, 0) * u ** 2; L.append((*cinta(P, np.cross(d, [0, 1, 0]), .030 + .075 * np.sin(u[:, 0] * 2.5), .3), CAL * (.86 + .05 * i)))
    z = np.linspace(-.44, .44, 9); v, n, t = tubo(np.stack([z, np.full(9, c[1] + .125) + .012 * np.sin(z * 9), np.full(9, c[2] - .165)], 1), .066 * (1 + .05 * np.sin(z * 21)), 9); L.append((v, n, t, ruido(v, PAJA, 8, .3, 30) * np.where((np.abs(np.abs(v[:, :1]) - .22) < .022), .45, 1)))  # el petate enrollado
    v, n, t = C.torno([(0, 0), (.055, .004), (.088, .05), (.082, .10), (.045, .135), (.052, .165), (.042, .165), (.034, .13)], 12); v = gira(v, (0, 0, 1), .45) + c + n3(.19, .10, .17); L.append((v, gira(n, (0, 0, 1), .45), t, ruido(v, rgb(178, 96, 58), 9, .2) * np.where((np.abs(v[:, 1:2] - c[1] - .17) < .012), 1.5, 1)))      # y la olla, que se asoma
    s.pon('atado', *(lambda v, n, t, k: (v, n, t, k))(*une(*L)), (.9, 0, .05, 0), 'atado', 11, meta=1150, liviana=.38); s.escribe('La madre: el atado en la cabeza (hueso `atado`) y una mano libre para el niño.'); return s
def sin_cuernos(V):
    """Los mechones parados del niño, de cerca y a contraluz, eran cuernos: los que se salen de la cabeza se acuestan hasta quedar en remolinos."""
    c = np.median(V, 0); d = V - c; r = np.linalg.norm(d * [1, 1.05, 1], axis=1); R_ = np.percentile(r, 70); k = np.where(r > R_, (R_ + (r - R_) * .42) / np.maximum(r, 1e-6), 1); return c + d * k[:, None]
def nino():
    s = Alguien('nino', 'al1_nino', alto=1.2); s.toma(lambda q: q['p'] == 1 and q['rgb'][0] > 95 and q['n'] > 100, piel, nombre='cara', k=.62); s.toma(lambda q: q['p'] == 1 and not (q['rgb'][0] > 95 and q['n'] > 100), NEGRO * 1.2, nombre='pelo', k=.7, mueve=sin_cuernos, M=(.62, 0, .10, 0)); s.toma(lambda q: q['p'] in (3, 5), piel, nombre='manos', k=.7)
    s.toma(lambda q: q['p'] == 0 and q['n'] > 700, franjas(CAL, (.90, .93, GRANA)), nombre='camisa', k=.9); s.toma(lambda q: q['p'] == 10 and 'capa' not in q['h'] and q['n'] > 300 and q['rgb'][2] < 50 and q['lo'][1] > .4, franjas(CAL, (.46, .495, GRANA), (.51, .525, AZUL)), nombre='faldita', k=.9); s.toma(lambda q: q['p'] == 0 and q['hi'][1] < .6, lambda V, N, K, P: np.where((V[:, 1:2] < .07), tine(K, MADERA), piel(V, N, np.full_like(K, .3) * (.8 + .4 * sm(0, .5, V[:, 1]))[:, None], P)), nombre='piernas', k=.8); cinto(s, GRANA, .66, (.145, .125, .010), .016, 18)
    he = s.h('Head'); r_ = np.random.default_rng(5); c0 = he + n3(0, .090, .004); rem = n3(.02, .96, -.28); mec = []      # los mechones del remolino, uno por uno: de cerca la cabeza era un casco
    for i in range(96):
        a = i * 2.39996; u = .05 + .93 * (i + .5) / 96; d = n3(math.sin(a) * math.sin(u * 1.72), math.cos(u * 1.72), math.cos(a) * math.sin(u * 1.72)); d = u_(d + [0, 0, -.16])
        if d[2] > .58 and d[1] < .30 or d[1] < -.34: continue
        R_ = n3(.0905, .1000, .1010); t_ = u_(d - rem * 1.02 + r_.normal(0, .16, 3) + n3(.35 * math.sin(a), 0, .25 * math.cos(a * 2))); t_ = u_(t_ - d * (t_ @ d)); lg = r_.uniform(.040, .066); al = r_.uniform(.002, .0095); q = [c0 + d * R_ * .985, c0 + u_(d + t_ * lg * 5) * R_ * 1.035, c0 + u_(d + t_ * lg * 10.5) * R_ * 1.03 + d * al]; mec.append((*tubo(np.array(q), n3(.0098, .0082, .0012) * r_.uniform(.8, 1.15), 4), NEGRO * r_.uniform(.9, 1.9)))
    v, n, t, k = une(*mec); s.pon('mechones', v, n, t, k, (.62, 0, .10, 0), 'Head', 1, liviana=.34)
    h = s.h('hand_r') + n3(.02, .0, .10); L = []; B = rgb(196, 120, 74)                                                # su perro de barro, con ruedas: el que tira de la cuerda es el de verdad
    v, n, t = C.torno([(0, -.085), (.034, -.075), (.042, -.02), (.036, .04), (.044, .075), (0, .092)], 9); v = gira(v, (1, 0, 0), math.pi / 2); L.append((v, gira(n, (1, 0, 0), math.pi / 2), t, B)); v, n, t = C.torno([(0, -.045), (.030, -.03), (.033, .0), (.016, .05), (0, .06)], 8); L.append((gira(v, (1, 0, 0), 1.2) + n3(0, .055, .095), gira(n, (1, 0, 0), 1.2), t, B * 1.1)); L += [(*tubo([n3(.018 * k, .07, .08), n3(.026 * k, .125, .07)], n3(.014, .003), 4), B) for k in (1, -1)]; L.append((*tubo([n3(0, .02, -.085), n3(0, .06, -.115), n3(0, .085, -.10)], .008, 4), B))
    for z in (.055, -.055): L += [(*tubo([n3(x - .008, -.055, z), n3(x + .008, -.055, z)], .030, 9), rgb(60, 110, 160)) for x in (.045, -.045)]; L.append((*tubo([n3(-.045, -.055, z), n3(.045, -.055, z)], .006, 4), MADERA)); L += [(*tubo([n3(x, -.055, z), n3(x, -.02, z)], .010, 4), B) for x in (.026, -.026)]
    v, n, t, k = une(*L); s.pon('juguete', v * 1.25 + h, n, t, k, (.7, 0, 0, 0), 'hand_r', 11, meta=420, liviana=.5); s.escribe('El niño, con su perro de barro con ruedas en la derecha.'); return s
def tronco_miliciano(s, tunica, falda, panuelo, calzas, capucha=None, cara=True):
    if cara: s.toma(lambda q: q['p'] == 1 and q['h'] == 'Head' and q['n'] > 500, piel, nombre='cara', k=.6)
    s.toma(lambda q: q['p'] == 1 and q['h'] == 'Head' and q['n'] <= 110, NEGRO * 1.3, nombre='pelo', k=.7); s.toma(lambda q: q['p'] in (3, 5), piel, nombre='manos', k=.7); s.toma(lambda q: q['p'] == 0 and q['n'] > 1000, tunica, nombre='tunica', k=.72); s.toma(lambda q: q['p'] == 10 and q['n'] > 500, falda, nombre='falda', k=.9); s.toma(lambda q: q['p'] == 0 and 550 < q['n'] < 600, panuelo, nombre='panuelo', k=.7); s.toma(lambda q: q['p'] == 0 and q['hi'][1] < .9, calzas, nombre='calzas', k=.8)
def patas(alto=.10): return lambda V, N, K, P: np.where((V[:, 1:2] < alto), tine(K, MADERA * 1.2), piel(V, N, np.full_like(K, .3) * (.75 + .3 * sm(0, .7, V[:, 1]) + .12 * rn(V, 14, 4, 2))[:, None], P))
def mosaico(c, n=26, m=9):
    """El casco, de piedritas pegadas una por una: turquesa y azul en vueltas, una de cal con grana, y las juntas oscuras. Liso era una pelota."""
    r = np.random.default_rng(12); pr = np.array([(.012, .1345), (.045, .1295), (.078, .1120), (.104, .0790), (.118, .0400), (.1225, .0060)]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]; L /= L[-1]; en = lambda u: n3(np.interp(u, L, pr[:, 0]), np.interp(u, L, pr[:, 1]), 0)
    V, N, T, K = [], [], [], []
    for j in range(m):
        u0, u1 = j / m, (j + 1) / m; k_ = max(7, int(round(n * en((u0 + u1) / 2)[0] / .1225)))
        for i in range(k_):
            a0, a1 = (i + .5 * (j % 2)) / k_ * 6.2832, (i + 1 + .5 * (j % 2)) / k_ * 6.2832; gu, ga = .0080 / (m * (L[1] + .1)) * .9, (a1 - a0) * .07; q = []
            for u, a in ((u0 + gu, a0 + ga), (u1 - gu, a0 + ga), (u1 - gu, a1 - ga), (u0 + gu, a1 - ga)): p = en(u); d = u_(n3(math.sin(a) * p[0], p[1] * .55 + .01, math.cos(a) * p[0])); q.append(n3(math.sin(a) * p[0], p[1], math.cos(a) * p[0] * 1.18) + d * (.0036 + r.uniform(0, .0016)))
            q = np.array(q); nn = u_(np.cross(q[1] - q[0], q[2] - q[0])); nn = nn if nn @ (q.mean(0) - n3(0, .03, 0)) > 0 else -nn; col = (CAL * r.uniform(.82, 1) if i % 3 else GRANA * 1.05) if j == 6 else (JADE * r.uniform(.8, 1.25) if r.random() < (.62 if j % 3 == 1 else .22) else AZUL * r.uniform(.62, 1.22)); o = len(V) * 4; V.append(q + c); N.append(np.tile(nn, (4, 1))); t = [(o, o + 1, o + 2), (o, o + 2, o + 3)]; T += t if np.cross(q[1] - q[0], q[2] - q[0]) @ nn > 0 else [(a_, c_, b_) for a_, b_, c_ in t]; K.append(np.tile(col, (4, 1)))
    return np.concatenate(V), np.concatenate(N), np.array(T, np.int32), np.clip(np.concatenate(K), 0, 1)
def guardia():
    s = Alguien('guardia', 'al1_miliciano', alto=1.8); rombo = lambda V, N, K, P: tine(K, rgb(222, 196, 142)) * (1 - .42 * ((np.abs((np.abs(V[:, 0]) * 8.5 + V[:, 1] * 8.5) % 1 - .5) > .41) | (np.abs((np.abs(V[:, 0]) * 8.5 - V[:, 1] * 8.5) % 1 - .5) > .41)) * (np.abs(V[:, 0]) < .22))[:, None]; tronco_miliciano(s, rombo, franjas(GRANA, (.58, .625, CAL), (.645, .665, OCRE)), AZUL, patas())
    c = s.h('Head') + n3(0, .138, .050); V, N, T = C.torno([(0, .135), (.06, .125), (.108, .075), (.122, .01), (.130, -.03), (.120, -.035), (.112, .0)], 16); s.pon('casco', V * [1, 1, 1.18] + c, N, T, np.where((V[:, 1:2] < -.004), ORO, ruido(V, AZUL * .42, 3, .3, 30)), (.5, .1, 0, 0), 'Head', 1, liviana=.6)
    s.pon('mosaico', *mosaico(c), (.26, .05, .10, 0), 'Head', 1, liviana=.30)
    L = [pluma(c + n3(0, .125 * math.cos(a) - .004, .135 * math.sin(a)), n3(0, math.cos(a), math.sin(a) - .25), n3(1, 0, 0) * (1 if i % 2 else -1), (.34 + .05 * math.sin(i * 1.3 + .4)) * (1 - .25 * abs(a + .4) / 1.2), .078, .10, GRANA if i % 3 else OCRE, NEGRO, i) for i, a in enumerate(np.linspace(.75, -1.55, 12))]; s.suelto('pluma', c, 'Head'); v, n, t, k = une(*L); w = sm(.14, .44, np.linalg.norm(v - c, axis=1)); s.pon('cresta', v, n, t, k, (.9, 0, .2, 0), {'Head': 1 - w, 'pluma': w}, 1, liviana=.6)
    b = s.h('spine_03') + n3(.05, -.06, -.215); q = lambda X: gira(gira(X, (1, 0, 0), -math.pi / 2), (0, 1, 0), .14); V, N, T = C.torno([(0, .045), (.06, .04), (.20, .022), (.29, .0), (.298, -.012), (.27, -.018), (0, .0)], 22); r = np.hypot(V[:, 0], V[:, 2]); a = np.arctan2(V[:, 0], V[:, 2]); k = np.where((r < .075)[:, None], ORO, np.where((r > .24)[:, None], GRANA, np.where((np.sin(a * 4) > 0)[:, None], CAL, AZUL))); L = [(q(V) + b, q(N), T, k)]; L += [pluma(b + n3(math.sin(x) * .285, -math.cos(x) * .285, -.01), n3(math.sin(x) * .5, -1, 0), (0, 0, -1), .17 + .03 * math.sin(i * 2), .050, .1, JADE if i % 2 else CAL, None, i) for i, x in enumerate(np.linspace(-1.25, 1.25, 10))]; s.pon('escudo', *une(*L), (.7, 0, .05, 0), 'spine_03', 11, liviana=.5)
    p = asta(s, 2.18, .95, .025); v, n, t = C.torno([(0, 1.66), (.016, 1.62), (.060, 1.42), (.066, 1.32), (.030, 1.215), (.022, 1.17)], 8); v = v * [1, 1, .38]; s.pon('punta', v + p, None, t, ruido(v, rgb(70, 82, 84), 6, .4, 60), (.16, .1, .1, 0), 'asta', 11, liviana=.8); s.pon('borla', *une(*[pluma(p + n3(math.sin(x) * .012, 1.185, math.cos(x) * .012), n3(math.sin(x) * .55, -1, math.cos(x) * .55), (math.sin(x), .2, math.cos(x)), .19, .062, -.1, GRANA if i % 2 else CAL, None, i) for i, x in enumerate(np.linspace(0, 6.28, 8)[:-1])]), (.9, 0, .2, 0), 'asta', 11, liviana=.6)
    p = s.h('hand_l') + n3(0, -.10, .05); s.suelto('llaves', p); L = [(*rueda(p + n3(0, -.075, 0), (1, 0, 0), .075, .009, 16, 5), ORO)]                # las llaves: el aro se ve de lejos, y cuando se le cae la mano le queda vacía
    for i, a in enumerate((-.45, .05, .5)): d = n3(.25 * math.sin(i * 3), -math.cos(a), math.sin(a)); o = p + n3(0, -.075, 0) + n3(0, -math.cos(a), math.sin(a)) * .075; x = u_(np.cross(d, (1, 0, 0))); L += [(*rueda(o + d * .02, (1, 0, 0), .020, .006, 8, 4), ORO * .9), (*tubo([o + d * .035, o + d * .155], .0075, 5), ORO * .9), (*cinta([o + d * .115, o + d * .15], x, .045), ORO * .8)]
    s.pon('llaves', *une(*L), (.35, .7, 0, 0), 'llaves', 11, 1, liviana=.7); s.escribe('El guardia de la cárcel: la lanza (`asta`), la cresta, el escudo a la espalda y el aro de las llaves (grupo 1: se le cae en el tercer golpe).'); return s
def preso():
    s = Alguien('preso', 'monje', [0, 4, 16, 20, 25], alto=1.72); trapo = lambda V, N, K, P: np.where((V[:, 1:2] < .50 + .05 * np.sin(V[:, :1] * 40 + V[:, 2:] * 25)), piel(V, N, np.full_like(K, .3) * (.8 + .3 * sm(0, .5, V[:, 1]))[:, None], P), tine(K, rgb(150, 138, 116), .25)); base_monje(s, pantalon=trapo, gordo=-.006)
    s.pon('melena', *melena(s, CAB, (.094, .128, .112), 30, lambda a: .40 if abs(a) < 1.5 else .30, NEGRO * 1.5, sem=5), (.9, 0, .1, 0), 'Head', 1, liviana=.5); rg = np.random.default_rng(2); L = []
    for i in range(13): a = (i - 6) / 6 * 1.15; d = n3(math.sin(a), -.35, math.cos(a)); b = CAB + n3(.062 * math.sin(a), -.078 + .02 * abs(a), .03 + .088 * math.cos(a)); u = np.linspace(0, 1, 5)[:, None]; P = b + d * u * .05 + n3(0, -1, .12) * u ** 1.3 * (.17 - .06 * abs(a)) * rg.uniform(.85, 1.2); L.append((*cinta(P, (math.cos(a), 0, -math.sin(a)), .032 * (1 - .8 * u[:, 0] ** 2), .25), NEGRO * rg.uniform(1.2, 1.8)))
    s.pon('barba', *une(*L), (.9, 0, .1, 0), 'Head', 1, liviana=.6)
    A, B = s.h('foot_l') + n3(.0, .035, -.01), s.h('foot_r') + n3(.0, .035, -.01); m = (A + B) / 2; m[1] = .018; m[2] += .05; s.suelto('eslabon', m)   # los grilletes y su cadena: una curva entre los dos tobillos y el medio, que arrastra
    for q, h in ((A, 'foot_l'), (B, 'foot_r')): s.pon('grillete', *une((*rueda(q, (0, 1, 0), .070, .027, 14, 6), HIERRO * 1.1), (*rueda(q + n3(-.085 if h[-1] == 'l' else .085, -.01, .01), (0, 0, 1), .030, .011, 8, 4), HIERRO)), (.4, .7, 0, 0), {h: .5, 'calf_' + h[-1]: .5}, 11, liviana=.8)
    u = np.linspace(0, 1, 15)[:, None]; M_ = 2 * m - (A + B) / 2; A2, B2 = A + n3(-.06, 0, .01), B + n3(.06, 0, .01); P = A2 * (1 - u) ** 2 + 2 * M_ * u * (1 - u) + B2 * u ** 2; v, n, t, k, w = cadenita(P, .050, .0145, HIERRO * 1.1); s.pon('cadena', v, n, t, k, (.4, .7, 0, 0), {'foot_l': (1 - w) ** 2, 'eslabon': 2 * w * (1 - w), 'foot_r': w ** 2}, 11, liviana=.7)
    for l in 'lr': q = s.h('hand_' + l) * .82 + s.h('lowerarm_' + l) * .18; s.pon('muneca', *rueda(q, u_(s.h('hand_' + l) - s.h('lowerarm_' + l)), .046, .022, 12, 5), HIERRO * 1.1, (.4, .7, 0, 0), 'lowerarm_' + l, 11, liviana=.8)
    s.escribe('El preso: la melena, el torso al aire y los tobillos encadenados (hueso `eslabon`: el medio de la cadena, que arrastra).'); return s
def barquero():
    s = Alguien('barquero', 'monje', [0, 4, 16, 20, 25], alto=1.74); base_monje(s, pantalon=AZUL * .9); cinto(s, PAJA * .8, 1.0, (.155, .125, -.02), .016); c = CAB + n3(0, .055, .012)
    V, N, T = C.torno([(0, .265), (.018, .255), (.09, .165), (.20, .07), (.335, -.018), (.342, -.028), (.20, .05), (.09, .135), (0, .20)], 26); a = np.arctan2(V[:, 0], V[:, 2]); r = np.hypot(V[:, 0], V[:, 2]); V = V + np.stack([0 * a, .014 * np.sin(a * 3 + 1) * (r / .33) ** 2 + .008 * np.sin(a * 11) * (r / .33) ** 3, 0 * a], 1); s.pon('sombrero', gira(V, (1, 0, 0), .10) + c, None, T, ruido(V, PAJA, 4, .25, 60) * (.80 + .22 * (np.sin(r * 130) > -.2))[:, None] * np.where((np.abs(r - .13) < .016)[:, None], GRANA / PAJA * .9, 1), (.85, 0, .05, 0), 'Head', 1, liviana=.6)
    rg = np.random.default_rng(6); L = []; h = s.h('spine_03')                                                          # el capisayo: tres pisos de palma seca, que es como se tapan de la lluvia los del río
    for p, (y0, r0, y1, r1, n) in enumerate(((1.24, .235, .82, .335, 30), (1.38, .185, 1.02, .345, 28), (1.50, .085, 1.19, .30, 24))):
        for i in range(n): a = (i + .5 * (p % 2)) / n * 2 * math.pi + rg.normal() * .05; d = n3(math.sin(a), 0, math.cos(a) * .80); l = rg.uniform(.82, 1.14); u = np.linspace(0, 1, 4)[:, None]; P = n3(0, y0, -.01) + d * (r0 + (r1 - r0) * u ** .8 * l) + n3(0, 1, 0) * (y1 - y0) * u * l; v, nn, t = cinta(P, (math.cos(a), 0, -math.sin(a) * .8), .062 * (1.05 - .65 * u[:, 0]), .18); L.append((v, u_(nn * np.sign((nn @ d).mean() or 1) + d * .3), t, PAJA * rg.uniform(.62, 1.10) * np.repeat(1.0 - .25 * u[:, 0], 3)[:, None]))
    v, n, t, k = une(*L); wl, wr = .42 * sm(.14, .30, v[:, 0]), .42 * sm(-.14, -.30, v[:, 0]); s.pon('capisayo', v, n, t, k, (.95, 0, .15, 0), {'spine_03': 1 - wl - wr, 'upperarm_l': wl, 'upperarm_r': wr}, 10, liviana=.62); asta(s, 3.5, 1.65, .029, PAJA * .72, sem=2); s.escribe('El barquero: el sombrero de cono, el capisayo de palma y la pértiga de río (`asta`, tres metros y medio).'); return s
def rasgos(s, ceja=.1235, ojo=.1015, boca=.0465):
    """Los ojos, las cejas y la boca, puestos encima de una cara de pocos puntos: pintados en ella no se leían ni de tres cuartos. Medidos desde el hueso de la cabeza (m)."""
    m = next(q for q in s.L if q.nombre == 'cara'); he = s.h('Head'); V, T = m.V, m.T; A, B_, C_ = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; d = (B_[:, 0] - A[:, 0]) * (C_[:, 1] - A[:, 1]) - (C_[:, 0] - A[:, 0]) * (B_[:, 1] - A[:, 1]); d = np.where(np.abs(d) < 1e-12, 1e-12, d)
    def z(x, y):
        x, y = x + he[0], y + he[1]; v = ((x - A[:, 0]) * (C_[:, 1] - A[:, 1]) - (C_[:, 0] - A[:, 0]) * (y - A[:, 1])) / d; w = ((B_[:, 0] - A[:, 0]) * (y - A[:, 1]) - (x - A[:, 0]) * (B_[:, 1] - A[:, 1])) / d; q = (v > -.02) & (w > -.02) & (v + w < 1.02); return float((A[:, 2] + v * (B_[:, 2] - A[:, 2]) + w * (C_[:, 2] - A[:, 2]))[q].max()) if q.any() else he[2] + .070
    def hoja(P, K, sale):      # un pedazo plano pegado a la cara: el medio y su borde
        P = np.asarray(P, float); c = P.mean(0); Q = np.vstack([c, P]); v = np.array([[x + he[0], y + he[1], z(x, y) + sale] for x, y in Q]); n = len(P); t = np.array([(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]); e = np.cross(v[t[0][1]] - v[0], v[t[0][2]] - v[0]); t = t if e[2] > 0 else t[:, ::-1]; return v, C.normales_de(v, t), t, K
    L = []; a = np.linspace(0, 2 * math.pi, 15)[:-1]; u = np.linspace(0, 1, 7)
    for k in (1, -1):
        x0 = .0335 * k; L.append(hoja([(x0 + .0150 * math.cos(q), ojo + .0074 * math.sin(q) * (1 if math.sin(q) > 0 else .72)) for q in a], rgb(228, 218, 200), .0030)); L.append(hoja([(x0 + .0068 * math.cos(q), ojo + .0008 + .0068 * math.sin(q)) for q in a], rgb(30, 17, 12), .0042)); L.append(hoja([(x0 - .0022 + .0017 * math.cos(q), ojo + .0036 + .0017 * math.sin(q)) for q in a], rgb(255, 246, 230), .0052))
        L.append(hoja([(x0 + k * (-.0160 + .0330 * q), ojo + .0062 + .0042 * math.sin(math.pi * q) - .0030 * q) for q in u] + [(x0 + k * (-.0160 + .0330 * q), ojo + .0038 + .0036 * math.sin(math.pi * q) - .0030 * q) for q in u[::-1]], rgb(26, 15, 11), .0048)); L.append(hoja([(x0 + k * (-.0170 + .0350 * q), ceja + .0052 * math.sin(math.pi * (.25 + .6 * q))) for q in u] + [(x0 + k * (-.0170 + .0350 * q), ceja - .0034 * (1 - .6 * q) + .0052 * math.sin(math.pi * (.25 + .6 * q))) for q in u[::-1]], rgb(30, 18, 13), .0034))
    for y_, h_, K in ((boca + .0032, .0036, rgb(138, 50, 42)), (boca - .0040, .0046, rgb(166, 66, 54)), (boca, .0011, rgb(44, 12, 12))): L.append(hoja([(.0205 * math.cos(q), y_ + h_ * math.sin(q) + .0042 * abs(math.cos(q)) ** 2.2) for q in a], K, .0034 if h_ > .002 else .0048))
    s.pon('rasgos', *une(*L), (.42, 0, .10, 0), 'Head', 1, liviana=1)
def nina():
    s = Alguien('nina', 'al2_nina', alto=1.23); f = lambda q: q['p'] != 11 and q['g'] != 1; dic = lambda q: q['rgb'][0] > 1.7 * q['rgb'][2]
    s.toma(lambda q: f(q) and q['p'] == 1 and q['rgb'][0] < 62, NEGRO * 1.2, nombre='pelo', k=.62); s.toma(lambda q: f(q) and q['p'] == 1 and q['rgb'][0] >= 62 and q['n'] > 500, piel, nombre='cara', k=.6); s.toma(lambda q: f(q) and q['p'] == 1 and q['rgb'][0] >= 62 and q['n'] < 500, GRANA * 1.1, nombre='lazos'); rasgos(s); s.toma(lambda q: f(q) and q['p'] in (3, 5), piel, nombre='manos', k=.7)
    s.toma(lambda q: q['n'] == 250, CAL, nombre='pantaloncito', k=.6); s.toma(lambda q: f(q) and q['p'] in (0, 10) and q['hi'][1] > .5 and q['rgb'][0] > 130 and q['n'] != 250, lambda V, N, K, P: franjas(JADE, (.43, .475, CAL), (.495, .515, GRANA))(V, N, K, P), nombre='tunica', k=.8); s.toma(lambda q: f(q) and q['p'] in (0, 10) and q['hi'][1] > .5 and q['rgb'][0] <= 130, GRANA, nombre='faja', k=.8); s.toma(lambda q: f(q) and q['hi'][1] <= .5 and q['p'] not in (1, 3, 5), piel, nombre='pies', k=.7); z = s.h('spine_02'); tambor(s, n3(0, z[1] - .07, .250), .150, .235, .50, z); s.escribe('La niña del tambor: el tambor chico en el pecho, pintado igual que los palos de su padre.'); return s
def tambor(s, c, r, h, incl, hombro):
    q = lambda X: gira(X, (1, 0, 0), incl); V, N, T = C.torno([(0, h / 2), (r * .97, h / 2), (r * 1.06, h / 2 - .012), (r * 1.06, h / 2 - .030), (r * .98, h / 2 - .034), (r * .86, 0), (r * .98, -h / 2 + .034), (r * 1.06, -h / 2 + .03), (r * 1.06, -h / 2 + .012), (r * .97, -h / 2), (0, -h / 2)], 18); y = np.abs(V[:, 1:2]); k = np.where(y > h / 2 - .004, CUERO, np.where(y > h / 2 - .032, MADERA * .8, GRANA)); L = [(q(V) + c, q(N), T, ruido(V, k, 12, .14))]; a = np.linspace(0, 2 * math.pi, 23); Z = np.stack([np.sin(a) * r * 1.0, np.where(np.arange(23) % 2, 1, -1) * (h / 2 - .036), np.cos(a) * r * 1.0], 1); L.append((lambda v, n, t: (q(v) + c, q(n), t, CAL))(*tubo(Z, .0065, 4)))
    for x in (1, -1): P = [c + q(n3(x * r, h / 2 - .03, 0)), n3(x * r * .95, hombro[1] + .15, .10), n3(x * .055, hombro[1] + .245, .0), n3(0, hombro[1] + .20, -.10)]; L.append((*cinta(P, (1, 0, .3), .034), GRANA * .8))
    s.suelto('tambor', c, 'spine_02'); v, n, t, k = une(*L); w = sm(hombro[1] + .02, hombro[1] + .20, v[:, 1]); s.pon('tambor', v, n, t, k, (.7, 0, .05, 0), {'tambor': 1 - w, 'spine_03': w}, 11, liviana=.6)
def tamborilero():
    s = Alguien('tamborilero', 'monje', [0, 4, 16, 20, 25], alto=1.84); base_monje(s, pantalon=CAL, gordo=.016, panza=.055)
    for m in s.L[:3]:                                                                                                    # la pintura de los que tocan: dos rayas en los brazos y una en el pecho
        V = m.V; x = np.abs(V[:, 0]); w = ((np.abs(x - .30) < .016) | (np.abs(x - .345) < .012) | ((np.abs(V[:, 1] - 1.335 + .10 * x) < .022) & (x < .17) & (V[:, 2] > 0)))[:, None]; m.C = np.where(w, GRANA * (.5 + .9 * (m.C @ LU)[:, None] / .42), m.C)
    s.pon('pelo', *melena(s, CAB, (.095, .128, .112), 20, .10, NEGRO * 1.3, sem=8), (.9, 0, .1, 0), 'Head', 1, liviana=.5); cinto(s, GRANA, .985, (.185, .165, .005), .030, K2=CAL); taparrabo(s, AZUL, OCRE, .97, .42, .13)
    a = np.linspace(0, 2 * math.pi, 19); P = CAB + np.stack([np.sin(a) * .098, .055 + .012 * np.cos(a), np.cos(a) * .116], 1); L = [(*tubo(P, .017, 5), GRANA)]; q = CAB + n3(0, .05, -.125); L += [(*cinta([q, q + n3(x * .05, -.05, -.05), q + n3(x * .08, -.19, -.05)], (1, 0, 0), .045), GRANA * .9) for x in (1, -1)]; L += [pluma(q, n3(x, 1, -.35), (0, 0, -1), .30 - .05 * abs(x) * 3, .050, .12, JADE if x else GRANA, NEGRO, i) for i, x in enumerate((-.34, 0, .34))]; s.pon('vincha', *une(*L), (.9, 0, .1, 0), 'Head', 1, liviana=.7)
    for l, x in (('l', 1), ('r', -1)):
        A, B = s.h('upperarm_' + l), s.h('lowerarm_' + l); d = u_(B - A); q = A * .45 + B * .55; L = [(*rueda(q, d, .060, .014, 14, 5), ORO)]; e = u_(np.cross(d, [0, 0, 1])); L += [pluma(q + (e * math.cos(b) + np.cross(d, e) * math.sin(b)) * .058, d + .5 * (e * math.cos(b) + np.cross(d, e) * math.sin(b)), (0, 0, 1), .105, .038, .0, CAL if i % 2 else GRANA, None, i) for i, b in enumerate(np.linspace(0, 6.28, 9)[:-1])]; s.pon('brazalete', *une(*L), (.7, .1, .1, 0), 'upperarm_' + l, 10, liviana=.6)
        p = s.h('hand_' + l) + n3(0, 0, .06); s.suelto('mazo_' + l, p); y = np.linspace(-.13, .44, 7); v, n, t = tubo(p + np.stack([0 * y, y, .004 * np.sin(y * 9)], 1), .024, 6); V, N, T = C.torno([(0, .565), (.056, .550), (.086, .50), (.086, .455), (.060, .405), (0, .392)], 10); s.pon('mazo', *une((v, n, t, np.where((np.abs((v[:, 1:2] - p[1]) % .12 - .06) < .018), GRANA, CAL * .9)), (V + p, N, T, rgb(58, 42, 36))), (.7, 0, 0, 0), 'mazo_' + l, 11, liviana=.7)
    s.escribe('El que toca: panza, brazos con pluma y los dos mazos (huesos `mazo_l`, `mazo_r`), pintados como el tambor de la niña.'); return s
def sacerdote():
    s = Alguien('sacerdote', 'al2_camellero', alto=1.76); s.toma(lambda q: q['p'] == 1 and 'turb' not in q['h'] and q['n'] > 590 and q['rgb'][0] > 60 and q['hi'][1] < 1.7 and q['rgb'][0] < 120, piel, nombre='cara', k=.62); s.toma(lambda q: q['p'] == 1 and 690 < q['n'] < 720, rgb(222, 220, 214), nombre='barba', k=.7); s.toma(lambda q: q['p'] in (3, 5), piel, nombre='manos', k=.7)
    s.toma(lambda q: q['p'] == 10 and q['n'] > 900, franjas(GARZA * .95, (.09, .15, JADE), (.175, .195, NEGRO), (.215, .24, JADE)), nombre='tunica', k=.95); s.toma(lambda q: q['p'] == 0 and q['n'] > 900, lambda V, N, K, P: np.where((np.abs(V[:, :1]) > .335), tine(K, JADE), tine(K, GARZA * .95)), nombre='mangas', k=.9); s.toma(lambda q: q['p'] == 0 and q['n'] in range(330, 420) and q['hi'][1] < 1.2, JADE, nombre='faja', k=.7); s.toma(lambda q: q['p'] == 0 and q['hi'][1] < .3, piel, nombre='pies'); c = s.h('Head') + n3(0, .095, .045)
    h = s.h('spine_03'); V, N, T = C.torno([(.075, .17), (.13, .13), (.20, .075), (.255, .015), (.258, .0), (.20, .05), (.10, .12)], 26); r = np.hypot(V[:, 0], V[:, 2]); k = np.where((r > .225)[:, None], ORO, np.where(((r * 30) % 1 > .5)[:, None], JADE, JADE * .62 + .1)); s.pon('pectoral', V * [1.0, 1, .84] + n3(0, h[1] + .06, h[2] + .01), None, T, ruido(V, k, 14, .15), (.35, .1, 0, 0), {'spine_03': .8, 'clavicle_l': .1, 'clavicle_r': .1}, 10, liviana=.6)
    L = [(*rueda(c + n3(0, .015, 0), (0, 1, 0), .108, .024, 18, 6), ORO), (*rueda(c + n3(0, .055, 0), (0, 1, 0), .102, .018, 18, 5), JADE)]; V, N, T = C.torno([(0, .012), (.045, .010), (.052, 0), (0, -.004)], 14); L.append((gira(V, (1, 0, 0), math.pi / 2) + c + n3(0, .05, .118), gira(N, (1, 0, 0), math.pi / 2), T, ORO * 1.05))
    for i, a in enumerate(np.linspace(-1.42, 1.42, 15)): L.append(pluma(c + n3(math.sin(a) * .085, .05 + .035 * math.cos(a), .035), n3(math.sin(a), math.cos(a) * 1.05 + .10, -.22), (0, .1, -1), .50 - .10 * abs(a) ** 1.5 + .02 * math.sin(i * 2), .078, .20, GARZA, NEGRO if i % 2 == 0 else None, i))
    for i, a in enumerate(np.linspace(-1.2, 1.2, 10)): L.append(pluma(c + n3(math.sin(a) * .090, .06 + .02 * math.cos(a), .060), n3(math.sin(a), math.cos(a) + .15, -.10), (0, .1, -1), .23, .060, .12, JADE, None, i))
    for x in (1, -1): L.append(pluma(c + n3(x * .05, .05, -.08), n3(x * .5, .55, -1), (0, 1, .5), .62, .030, .62, GARZA, None, 3 + x))       # las dos largas que la garza tiene en la nuca
    s.suelto('pluma', c, 'Head'); v, n, t, k = une(*L); w = sm(.12, .52, np.linalg.norm(v - c, axis=1)) * .9; s.pon('tocado', v, n, t, k, (.9, 0, .25, 0), {'Head': 1 - w, 'pluma': w}, 1, liviana=.66); s.escribe('El sacerdote: el tocado de plumas de garza (las puntas van en el hueso `pluma`), el pectoral de jade y la túnica blanca.'); return s
def farolera():
    s = Alguien('farolera', 'al1_novicia', alto=1.66); s.toma(lambda q: q['p'] == 1 and q['h'] == 'Head' and q['hi'][1] < 1.605 and q['n'] > 100 and q['rgb'][0] > 80, piel, nombre='cara', k=.55); s.toma(lambda q: q['p'] in (3, 5), piel, nombre='manos', k=.7); s.toma(lambda q: q['p'] == 1 and q['n'] in (559, 520), lambda V, N, K, P: tine(K, AZUL * 1.05) * (1 - .0 * V[:, :1]), nombre='rebozo', k=.85)
    s.toma(lambda q: q['p'] == 10 and q['n'] in (900,), franjas(OCRE, (.04, .09, GRANA), (.12, .15, CAL), (.17, .185, GRANA)), nombre='falda', k=1); s.toma(lambda q: q['p'] == 0 and q['n'] > 700, franjas(CAL, (.86, .90, GRANA)), nombre='blusa', k=.9); s.toma(lambda q: q['p'] == 0 and q['n'] == 189, GRANA, nombre='pechera'); s.toma(lambda q: q['p'] in (0, 10) and q['n'] < 125 and q['hi'][1] < .3, piel, nombre='pies'); cinto(s, GRANA, .915, (.140, .128, .0), .026, 20)
    for i in range(7): a = -.9 - i * .09; q = n3(math.sin(a) * .155, .90, math.cos(a) * .14); s.pon('mecha', *tubo([q, q + n3(-.02 * (i % 3 - 1), -.13 - .02 * (i % 2), .015)], .0095, 5), CAL * .95, (.6, 0, .2, 0), 'pelvis', 11, liviana=.8)        # el atado de velas en la cintura
    p = asta(s, 2.75, .85, .021, MADERA * 1.05, sem=5); u = np.linspace(0, 1, 9)[:, None]; G = p + n3(0, 1.88, 0) + np.concatenate([0 * u, u * .09, .055 * np.sin(u * math.pi)], 1); s.pon('gancho', *tubo(G, .0095, 5), HIERRO * 1.1, (.45, .6, 0, 0), 'asta', 11, liviana=.8); f = G[-1]; s.suelto('lumbre', f, 'asta'); V, N, T = C.torno([(.018, 0), (.052, .014), (.062, .045), (.052, .047), (.0, .02)], 9); s.pon('cazoleta', V + f + n3(0, -.035, 0), N, T, rgb(190, 120, 60), (.5, .3, 0, 0), 'asta', 11, liviana=.8)
    V, N, T = C.torno([(0, 0), (.036, .028), (.043, .070), (.024, .135), (0, .205)], 7); s.pon('llama', V + f + n3(0, .0, 0), N, T, np.where((V[:, 1:2] < .08), rgb(255, 224, 150), rgb(255, 158, 56)), (.5, 0, 0, 1), 'lumbre', 11, 2, liviana=1); s.escribe('La farolera: el rebozo, las velas en la cintura y la pértiga de casi tres metros con su llamita (grupo 2).'); return s
def ladron():
    s = Alguien('ladron', 'al1_miliciano', alto=1.76); K = rgb(70, 74, 66); tronco_miliciano(s, lambda V, N, Q, P: tine(Q, K), franjas(K * .85, (.58, .61, K * .5)), GRANA * .62, patas(.12)); s.toma(lambda q: q['n'] == 900, lambda V, N, Q, P: tine(Q, K * .78), de=dona('merc_vela'), nombre='capucha', k=.8, parte=1, mueve=lambda V: V + [0, -.012, 0])
    c = s.h('spine_03') + n3(-.17, .05, -.33); s.suelto('saco', s.h('spine_03') + n3(-.13, .16, -.06)); L = [bulto(c, (.325, .385, .295), 9, flojo=.10, K=rgb(186, 156, 108))]; q = c + n3(.0, .36, .05); g = q + n3(.0, .11, .10); L += [(*tubo([q, g, g + n3(0, .03, .07)], n3(.060, .034, .060), 8), rgb(170, 140, 96)), (*rueda(g, (0, .6, .8), .038, .011, 10, 5), MADERA * .6)]   # el saco, más grande que él
    V, N, T = C.torno([(0, 0), (.05, .01), (.072, .06), (.045, .12), (.062, .17), (.050, .17), (.030, .12)], 12); R = lambda X: gira(gira(X, (1, 0, 0), -.5), (0, 0, 1), -.7); L.append((R(V) + c + n3(.17, .215, -.05), R(N), T, ORO)); V, N, T = C.torno([(0, .01), (.10, .006), (.125, -.008), (0, -.01)], 14); R2 = lambda X: gira(X, (1, 0, .6), 1.2); L.append((R2(V) + c + n3(-.20, .16, -.08), R2(N), T, ORO * .95))
    s.pon('saco', *une(*L), (.8, .05, 0, 0), 'saco', 11, meta=980, liviana=.4); s.escribe('El ladrón: la capucha y el saco más grande que él (hueso `saco`), con el oro asomado.'); return s
def perro():
    """El perro del niño: flaco, orejudo y de rabo largo, del color de su juguete de barro. Sale de Thor sin su cara ni su pelo, y trae sus marchas (un perro no se mueve con las manos y los pies que calcula noche_gestos.ts)."""
    d = dona('thor', [0]); c = d.c; e = c.esq; fuera = ('tela', 'cuelga', 'quijada_l', 'ojo', 'parpado', 'ceja', 'costilla'); k = [i for i, n in enumerate(e.n) if not n.startswith(fuera)]; mp = {i: j for j, i in enumerate(k)}; s = Alguien.__new__(Alguien); s.id, s.alto, s.L, s.d = 'noche_perro', .98, [], d; t = e.t.copy()
    for n in ('cola_2', 'cola_3', 'cola_4', 'cola_5'): t[e.i[n]] *= 6.2
    s.esq = cu.Esq([e.n[i] for i in k], [mp.get(e.p[i], -1) for i in k], t[k], e.q[k]); V0 = c.V; BARRO_ = rgb(196, 122, 74); CREMA = rgb(236, 214, 178)
    def pinta(V, N, K, P): l = K @ LU; l = l / max(np.percentile(l, 70), 1e-3); cl = np.maximum.reduce([sm(.30, .22, V[:, 1]) * .0 + sm(.13, .07, V[:, 1]), sm(-.25, -.75, N[:, 1]) * sm(.3, .45, V[:, 1]) * sm(.62, .5, V[:, 1]), sm(.16, .22, V[:, 2]) * sm(.60, .5, V[:, 1]) * sm(.08, .03, np.abs(V[:, 0]))]); o = BARRO_ * (1 - cl[:, None]) + CREMA * cl[:, None]; return o * np.clip(.55 + .45 * l, .3, 1.2)[:, None] * (1 - .7 * (sm(.44, .50, V[:, 2]) * sm(.60, .66, V[:, 1])))[:, None]
    def flaco(V): z = V[:, 2]; y = V[:, 1]; cin = np.exp(-((z + .13) / .10) ** 2); V = V.copy(); V[:, 0] *= 1 - .20 * cin * sm(.34, .46, y); V[:, 1] += .055 * cin * sm(.60, .42, y) * sm(.30, .42, y); cu_ = np.exp(-((z - .24) / .09) ** 2) * sm(.50, .60, y); V[:, 0] *= 1 - .16 * cu_; return V
    for q_ in d.P:                                                                                                       # (las orejas del otro no van: las de este son suyas)
        if q_['n'] > 400: w = d.W[q_['t']].sum(1); ore = [i for i, n in enumerate(e.n) if n.startswith('cuelga_oreja')]; q_['t'] = q_['t'][w[:, ore].sum(1) < 1.2]
    def W_(h):
        if h in s.esq.i: return h
        while h not in s.esq.i: h = e.n[e.p[e.i[h]]]
        return h
    for nom, f_, kk in (('cuerpo', lambda q: q['p'] != 1 and 'cola' not in q['h'], .34), ('cabeza', lambda q: q['p'] == 1 and q['n'] > 400, .085)):
        t_ = np.concatenate([q['t'] for q in d.P if f_(q)]); us, inv = np.unique(t_, return_inverse=True); W = np.zeros((len(us), len(s.esq.n)))
        for j, h in enumerate(e.n): W[:, s.esq.i[W_(h)]] += d.W[us][:, j]
        V = flaco(V0[us]); s.pon(nom, V, None, inv.reshape(-1, 3), pinta(V, c.N[us], c.C[us, :3], None), (.72, 0, .05, 0), W, 1 if nom == 'cabeza' else 0, ao=c.C[us, 3], meta=int(len(t_) * kk), liviana=.42)
    for x in (1, -1):                                                                                                    # las orejas: dos hojas paradas, más grandes que la cabeza
        u = np.linspace(0, 1, 7); P = n3(x * .052, .80, .335) + np.outer(u, n3(x * .065, .215, -.055)) + np.outer(np.sin(u * 3.14) * .012, n3(x, 0, 0)); v, n, t_ = cinta(P, (x * .35, 0, .94), .085 * np.sin(np.clip(u * .80 + .20, 0, 1) * math.pi) ** .7, .55 * x); g = f"cuelga_or_{'l' if x > 0 else 'r'}_1"; s.esq.agrega(g, 'cabeza', P[0]); s.pon('oreja', v, n, t_, np.where((np.arange(len(v))[:, None] % 3 == 1), BARRO_ * .55, BARRO_), (.8, 0, .2, 0), {g: sm(0, .3, np.repeat(u, 3)), 'cabeza': 1 - sm(0, .3, np.repeat(u, 3))}, 1, liviana=.8)
    T0, Q0 = s.esq.mundo(); J = np.array([T0[s.esq.i[f'cola_{i}']] for i in range(1, 6)]); J = np.concatenate([J, [J[-1] + (J[-1] - J[-2])]]); u = np.linspace(0, 5, 14); P = np.stack([np.interp(u, range(6), J[:, a]) for a in range(3)], 1) + np.stack([0 * u, .020 * (u / 5) ** 2 * u, .035 * (u / 5) ** 2 * u], 1); v, n, t_ = tubo(P, .030 * (1 - .68 * (u / 5) ** .8), 7); W = np.zeros((len(v), len(s.esq.n))); uu = np.repeat(u, 7)[:len(v)] if len(v) >= 14 * 7 else None; uu = np.array([u[np.argmin(np.linalg.norm(P - p_, axis=1))] for p_ in v]); i0 = np.clip(uu.astype(int), 0, 4); fr = np.clip(uu - i0, 0, 1)
    for a in range(len(v)): W[a, s.esq.i[f'cola_{i0[a] + 1}']] += 1 - fr[a] * .5; W[a, s.esq.i[f'cola_{max(1, i0[a])}']] += fr[a] * .0
    s.pon('rabo', v, n, t_, ruido(v, BARRO_, 21, .15), (.75, 0, .05, 0), W, 0, liviana=.6); q = (T0[s.esq.i['cuello_1']] + T0[s.esq.i['cuello_2']]) / 2 + n3(0, .0, .0); ax = u_(T0[s.esq.i['cabeza']] - T0[s.esq.i['cuello_1']]); s.pon('collar', *une((*rueda(q, ax, .108, .017, 18, 6, 1.0), PAJA * .9), (*tubo([q + n3(0, .03, -.10), q + n3(.02, .05, -.15), q + n3(.01, .02, -.19)], .014, 5), PAJA * .8)), (.9, 0, 0, 0), {'cuello_1': .5, 'cuello_2': .5}, 11, liviana=.8)
    def clip(n, como=None): m, r, q = c.clips[n]; q2 = np.zeros((len(q), len(s.esq.n), 4)); q2[:] = s.esq.q; q2[:, :len(k)] = q[:, k]; return dict(n=como or n, dur=m['dur'], fps=m['fps'], bucle=m.get('bucle'), q=q2, r=r, **({'zancada': m['zancada']} if m.get('zancada') else {}))
    def tira(T=3.2, fps=24):
        """Tira de la cuerda: se levanta de manos contra el collar, escarba el aire, la cuerda lo devuelve, ladra, y otra vez."""
        b = clip('quieto'); n = int(T * fps) + 1; E = s.esq; i = E.i; q0, r0 = b['q'][0], b['r'][0]; TT, QQ = E.mundo(q0, r0); O, R_ = [], []; on = lambda t, L: np.interp(t, [a for a, _ in L], [v for _, v in L]); eje = lambda a, e_: np.r_[u_(n3(*e_)) * math.sin(a / 2), math.cos(a / 2)]
        for f_ in range(n):
            t = f_ / fps; su = on(t, [(0, .15), (.18, .9), (.55, 1), (.62, .55), (.78, .30), (.95, 1.05), (1.45, 1.1), (1.53, .5), (1.8, .12), (2.5, .05), (2.9, .1), (T, .15)]); tr = math.sin(t * 38) * .012 * (su > .8); la = math.exp(-((t - 2.05) / .07) ** 2) + math.exp(-((t - 2.36) / .07) ** 2); sac = math.exp(-((t - .60) / .06) ** 2) + math.exp(-((t - 1.51) / .06) ** 2); al = math.radians(4 + 24 * su) + tr; r = r0 + n3(.008 * math.sin(t * 3), -.055 * su - .01 * la, .070 * su - .09 * sac + .03 * la); W = QQ.copy(); P = TT.copy()
            giro = {'pelvis': (-al, (1, 0, 0)), 'cuello_1': (al * .55 - .16 * la, (1, 0, 0)), 'cabeza': (al * .30 - .22 * la + .10 * math.sin(t * 9) * (su > .8), (1, .2, 0)), 'quijada': (.10 + .18 * su + .42 * la, (1, 0, 0)), 'lomo_3': (.10 * su + .05 * math.sin(t * 11) * su, (1, .6, 0))}
            for x, l in ((0, 'l'), (1, 'r')): fa = t * 15 + x * math.pi; giro[f'pata_d{l}_1'] = (-.25 * su - .55 * su * math.sin(fa) * (su > .5), (1, 0, 0)); giro[f'pata_d{l}_2'] = (-.18 * su - .35 * su * math.cos(fa) * (su > .5), (1, 0, 0)); giro[f'pata_d{l}_4'] = (.35 * su, (1, 0, 0))
            for j, h in enumerate(E.n):
                p_ = E.p[j]; W[j] = q0[j] if p_ < 0 else qmul(W[p_], q0[j]); P[j] = E.t[j] + r if p_ < 0 else P[p_] + qrot(W[p_], E.t[j])
                if h in giro: a, e_ = giro[h]; W[j] = qmul(eje(a, e_), W[j])
                if h.startswith('cola_'): W[j] = qmul(eje((.10 + .10 * su) * math.sin(t * 13 - int(h[-1]) * .5), (0, 1, 0)), W[j])
            for l in 'lr':                                                                                               # las de atrás, clavadas
                a, b_, c_, d_ = (i[f'pata_t{l}_{x}'] for x in (1, 2, 3, 4)); A, B0, C0 = P[a], TT[b_], TT[c_]; l1, l2 = np.linalg.norm(TT[b_] - TT[a]), np.linalg.norm(TT[c_] - TT[b_]); D = C0 - A; L = min(np.linalg.norm(D), (l1 + l2) * .999); u = u_(D); co = np.clip((l1 ** 2 + L ** 2 - l2 ** 2) / (2 * l1 * L), -1, 1); po = TT[b_] - TT[a]; po = u_(po - u * (po @ u)); B = A + u * l1 * co + po * l1 * math.sqrt(1 - co * co); W[a] = qmul(cu.qentre(TT[b_] - TT[a], B - A), QQ[a]); W[b_] = qmul(cu.qentre(TT[c_] - TT[b_], A + u * L - B), QQ[b_]); W[c_] = QQ[c_]; W[d_] = QQ[d_]
            O.append(np.stack([W[j] if E.p[j] < 0 else qmul(qinv(W[E.p[j]]), W[j]) for j in range(len(E.n))])); R_.append(r)
        return dict(n='tira', dur=T, fps=fps, bucle=True, q=np.stack(O), r=np.stack(R_), ev=dict(ladra=2.05))
    s.clips = [clip('quieto'), clip('sentado'), clip('caminar'), clip('correr'), tira()]; s.escribe('El perro que tira de la cuerda. `tira` es lo suyo; las marchas son las de Thor.'); return s
TODOS = dict(perro=perro, mujer=mujer, nino=nino, guardia=guardia, preso=preso, barquero=barquero, nina=nina, tamborilero=tamborilero, sacerdote=sacerdote, farolera=farolera, ladron=ladron)
def fila(L, sal, k=3, rumbos=(35,), tam=(88, 124), pie=(44, 108), col=10):
    """Todos en fila: grandes, y abajo en negro, que es como se aprueban."""
    from PIL import Image
    im = lambda X: Image.fromarray(X.astype('u1') if np.max(X) > 2 else (np.clip(X, 0, 1) * 255).astype('u1')); G = [im(np.asarray(C.pinta(*s.malla(), r, k, tam, pie, C.DIA))) for s in L for r in rumbos]; w, h = G[0].size; n = math.ceil(len(G) / col); O = Image.new('RGB', (w * min(col, len(G)), (h + h // 3) * n), (150, 150, 150))
    for i, g in enumerate(G):
        O.paste(g, ((i % col) * w, (i // col) * (h + h // 3))); V, N, K, M, T = L[i // len(rumbos)].malla(1); q = im(np.asarray(C.pinta(V, N, np.zeros_like(K), M * 0, T, rumbos[i % len(rumbos)], 1, tam, pie, C.DIA, piso=False))); O.paste(q, ((i % col) * w + w // 3, (i // col) * (h + h // 3) + h))
    O.save(sal)
if __name__ == '__main__':
    a = sys.argv[1].split(',') if len(sys.argv) > 1 else list(TODOS); L = [TODOS[q]() for q in a]; fila(L, '/tmp/w/acto3d/gente_noche/fila.png' if len(a) > 4 else f'/tmp/w/acto3d/gente_noche/fila_{"_".join(a)}.png', rumbos=(35,) if len(a) > 4 else (35, 125, 215, -55), col=10 if len(a) > 4 else 4)
