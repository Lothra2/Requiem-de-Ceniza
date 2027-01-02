"""Cómo se sienta cada uno (2 ene 2027). Lo común, en sentarse.py. Cada héroe da seis movimientos: `sentarse`, `sentado` (un bucle con su respiración y un gesto suyo) y `pararse` en un banco, y `trono_sube`, `trono` y `trono_baja` en el asiento de alguien dos veces y media más grande.

Se escribe primero estar sentado (`Quieta`: la cadera, los pies, el tronco, las manos y lo que lleva), y sentarse y pararse van de la postura de siempre (el primer cuadro de `quieto`) a esa y vuelta (`Va`): por eso empalman solos. En `Va` lo que lleva en la mano
manda: se dice por dónde va el arma y la mano viaja pegada a ella."""
import numpy as np
from sentarse import *
import actua as AC
from actua import pista, euler
from clips_ual import onda
H2 = 2 * np.pi
_1 = lambda x: np.asarray(x, float)[..., None]
lleva = lambda q, d: qrot(q, np.broadcast_to(np.asarray(d, float), q.shape[:-1] + (3,)))
def giro(y, z):
    """El marco de algo que apunta a `y` con el frente hacia `z`, uno por cuadro."""
    y, z = np.broadcast_arrays(np.atleast_2d(np.asarray(y, float)), np.atleast_2d(np.asarray(z, float))); y = u_(y); z = u_(z - y * _1((y * z).sum(1))); return cu.qseguido(qnor(cu.qdem(np.stack([np.cross(y, z), y, z], -1))))
def mez(a, b, w):
    """De un giro a otro por el camino corto."""
    a, b = np.broadcast_arrays(np.asarray(a, float), np.asarray(b, float)); b = np.where((a * b).sum(-1, keepdims=True) < 0, -b, b); d = np.clip((a * b).sum(-1, keepdims=True), -1, 1); th = np.arccos(d); s = np.sin(th); w = _1(w); k0 = np.where(s > 1e-4, np.sin((1 - w) * th) / np.maximum(s, 1e-9), 1 - w); k1 = np.where(s > 1e-4, np.sin(w * th) / np.maximum(s, 1e-9), w); return qnor(a * k0 + b * k1)
class Pose:
    """Un cuadro de un movimiento, entero: los giros, la raíz y dónde queda cada hueso en el mundo."""
    def __init__(s, p, c, k=0): s.q, s.r = c['q'][k].copy(), c['r'][k].copy(); T, Q = p.mundo(c, slice(k, k + 1) if k >= 0 else slice(k, None)); s.T, s.Q = T[0], Q[0]; s.P = {h: np.asarray(d)[k] for h, d in c.get('pistas', {}).items()}; s.i = p.esq.i
    def en(s, h): return s.T[s.i[h]], s.Q[s.i[h]]

PIES = dict(arcanista=((.095, .035, 6), (-.100, -.045, -16)), templario=((.205, .050, 17), (-.205, -.030, -22)), monje=((.130, .020, 14), (-.130, -.020, -14)), alquimista=((.120, .040, 14), (-.125, -.040, -18)), cazadora=((.100, .030, 10), (-.105, -.045, -18)), berserker=((.240, .035, 24), (-.245, -.030, -25)))
def parado(p):
    """La postura de siempre con los pies delante del banco: ahí lo dejan los pasitos con que se arrima (sentarse3d.ts), y ahí queda al pararse."""
    c = p.clip('quieto'); A = Pose(p, c); m = Cuerpo(p, .1); m.q[:] = A.q; m.r[:] = A.r + n3(-A.T[0][0], 0, -.012 - A.T[0][2] * .55); m.pistas = {h: np.tile(d, (m.n, 1)) for h, d in A.P.items()}; PL, PR = PIES[p.id]; T, _ = m.mundo(); i = p.esq.i; rod = {l: u_((T[0, i[f'calf_{l}']] - (T[0, i[f'thigh_{l}']] + T[0, i[f'foot_{l}']]) / 2) * n3(1, 0, 1) + n3(.06 if l == 'l' else -.06, 0, .25)) for l in 'lr'}
    m.pies_en(l=[(0, *PL, 0, tuple(rod['l']))], r=[(0, *PR, 0, tuple(rod['r']))]); return Pose(p, dict(q=m.q, r=m.r, pistas=m.pistas))
class Cuerpo(Acto):
    def hueso_q(s, h): T, Q = s.mundo(); i = s.e.i[h]; return T[:, i], Q[:, i]
    def pies_en(s, **K):
        """Los pies, en metros: l=[(segundo, x, z, hacia dónde mira[, talón[, rodilla]])]."""
        e = s.p.e; AC.patas(s, {l: [(k[0], k[1] / e, k[2] / e, *k[3:]) if not isinstance(k[1], str) else k for k in v] for l, v in K.items()}); return s
    def una(s, l, P, dedos, pulgar, codo=None, cierra=None, w=1.0, pu=None):
        """Una mano abierta: la muñeca en `P`, hacia dónde van los dedos y el pulgar."""
        sd = 1 if l == 'l' else -1; s.mano(l, np.broadcast_to(np.asarray(P, float), (s.n, 3)), np.broadcast_to(np.asarray((.85 * sd, -.75, -.25) if codo is None else codo, float), (s.n, 3)), w); y, z = np.broadcast_arrays(np.broadcast_to(np.asarray(dedos, float), (s.n, 3)), np.asarray(pulgar, float)); s.orienta(f'hand_{l}', giro(y, z), w)
        if cierra is not None: s.puno(l, cierra, pu)
        return s
    def puno(s, l, c, pu=None):
        """Los dedos. La arcanista tiene otros: dos falanges y el pulgar."""
        if f'dedo_{l}_1' in s.e.i: return s.dedos(l, c, pu)
        c = np.broadcast_to(np.asarray(c, float), (s.n,)); sd = 1 if l == 'l' else -1; pu = c if pu is None else np.broadcast_to(np.asarray(pu, float), (s.n,)); s.tuerce(f'middle_01_{l}', Z_, 60 * c); s.tuerce(f'middle_02_{l}', Z_, 62 * c); s.tuerce(f'thumb_01_{l}', Z_, 20 * pu); return s
    def muslo(s, l, f, sube=.0, fuera=.0):
        """Un lugar encima del muslo, a `f` de la cadera a la rodilla, y hacia dónde va la pierna."""
        T, Q = s.mundo(); i = s.e.i; a, b = T[:, i[f'thigh_{l}']], T[:, i[f'calf_{l}']]; d = u_(b - a); n = u_(Y_ - d * _1(d[:, 1])); r0, r1, _ = s.p.gorda; x = u_(np.cross(n, d)); return a + (b - a) * f + n * (r0 + (r1 - r0) * f + sube) + x * fuera * (1 if l == 'l' else -1), d, n
    def agarra(s, P, Q, g, w=1.0, codo=None, l='r', cierra=None):
        """La mano pegada a lo que lleva: `P`, `Q` dónde está eso y `g` (lugar, giro) la mano en su marco."""
        sd = 1 if l == 'l' else -1; P, Q = np.broadcast_to(np.asarray(P, float), (s.n, 3)), np.broadcast_to(np.asarray(Q, float), (s.n, 4)); gp, gq = np.broadcast_to(np.asarray(g[0], float), (s.n, 3)), np.broadcast_to(np.asarray(g[1], float), (s.n, 4)); s.mano(l, P + qrot(Q, gp), np.broadcast_to(np.asarray((.85 * sd, -.55, -.35) if codo is None else codo, float), (s.n, 3)), w); s.orienta(f'hand_{l}', qmul(Q, gq), w)
        if cierra is not None: s.puno(l, cierra)
        return s
    def listo(s, nombre, **k): s.puestos = True; return super().listo(nombre, **k)
def en_marco(P, Q, p, q):
    """Un lugar y un giro del mundo, dichos en el marco (P, Q)."""
    return qrot(qinv(Q), np.asarray(p, float) - np.asarray(P, float)), qmul(qinv(Q), np.asarray(q, float))
class Quieta(Cuerpo):
    """Estar sentado. `cad`: (a cuánto queda la cadera del asiento, z), en metros."""
    def __init__(s, p, dur, asi, sobre, z, x=0.0, g=(0, 0, 0), fps=15, sube=0.0):
        super().__init__(p, dur, fps, True); s.asi = asi; g = g if callable(g) else (lambda t, g=g: g); E = np.array([euler(*[float(np.broadcast_to(a, (s.n,))[k]) for a in g(s.t)]) for k in range(s.n)]); s.q[:, 0] = qmul(E, s.q[:, 0]); s.r = np.stack([np.broadcast_to(x, (s.n,)), asi.alto + sobre + np.broadcast_to(sube, (s.n,)), np.broadcast_to(z, (s.n,))], 1) - s.T0[0]; s.suelta_pelo()
    def suelta_pelo(s): pass
class Va(Cuerpo):
    """De una postura entera a otra. Cada parte del cuerpo va a su tiempo (`parte`), la cadera por donde se le diga, y encima lo que haga falta (`dobla`, `cabeza`)."""
    GRUPOS = dict(tronco=('spine_01', 'spine_02', 'spine_03'), cabeza=('neck_01', 'Head'), brazo_l=('clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l'), brazo_r=('clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r'), piernas=('thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'))
    def __init__(s, p, A, B, dur, fps=30):
        super().__init__(p, dur, fps); s.A, s.B = A, B; s.q[:] = A.q; s.r[:] = A.r; s.v = {}; s.w(('todo',), 0, s.D)
        for g in s.GRUPOS: s.w(s.GRUPOS[g], 0, s.D)
    def w(s, hs, a, b, curva=None):
        k = sm(a, b, s.t) if curva is None else pista(s.t, *curva)
        for h in ([h for h in s.e.n if h not in sum(s.GRUPOS.values(), ()) and h != 'pelvis'] if hs == ('todo',) else hs):
            if h in s.e.i: i = s.e.i[h]; s.q[:, i] = mez(s.A.q[i], s.B.q[i], k)
        return k
    def parte(s, **K):
        for g, v in K.items(): s.w(s.GRUPOS[g], *(v if len(v) == 2 else (0, 1)), curva=None if len(v) == 2 else v)
        return s
    def cadera(s, K, incl=None, gira=None, ladea=None, entre=None):
        """`K`: [(segundo, cuánto bajó (0 parado, 1 sentado), cuánto fue para atrás, [corrimiento en metros])]. `incl`: grados que se echa hacia adelante, encima de lo que traiga."""
        y, z = pista(s.t, *[(k[0], k[1]) for k in K]), pista(s.t, *[(k[0], k[2]) for k in K]); d = pista(s.t, *[(k[0], k[3] if len(k) > 3 else (0, 0, 0)) for k in K]); a, b = s.A.r, s.B.r; s.r = np.stack([a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * y, a[2] + (b[2] - a[2]) * z], 1) + d; q = mez(s.A.q[0], s.B.q[0], sm(*(entre or (0, s.D)), s.t))
        for eje, k in ((X_, incl), (Y_, gira), (Z_, ladea)):
            if k: q = qmul(qeje(eje, np.radians(pista(s.t, *k))), q)
        s.q[:, 0] = q; return s
    def pisa(s, **K):
        """Los pies: l=[(segundo, 'A' | 'B' | (x, z, hacia dónde mira, talón))]. Entre dos sitios distintos da un paso. El giro del tobillo es el de la postura de la que sale."""
        T, Q = s.mundo(); i = s.e.i
        for l, v in K.items():
            f = f'foot_{l}'; Pk, Qk = [], []
            for _, q in v:
                if isinstance(q, str): P, G_ = (s.A if q == 'A' else s.B).en(f)
                else: m = Cuerpo(s.p, .1); AC.patas(m, {l: [(0, q[0] / s.p.e, q[1] / s.p.e, *q[2:])]}); t_, q_ = m.mundo(); P, G_ = t_[0, i[f]], q_[0, i[f]]
                Pk.append(P); Qk.append(G_)
            tk = [k[0] for k in v]; P = np.empty((s.n, 3)); G_ = np.empty((s.n, 4)); P[:], G_[:] = Pk[0], Qk[0]
            for a in range(len(v) - 1):
                u = np.clip((s.t - tk[a]) / max(1e-3, tk[a + 1] - tk[a]), 0, 1); k = s.t >= tk[a]; w = u * u * (3 - 2 * u); d = float(np.hypot(*(Pk[a + 1] - Pk[a])[[0, 2]])); P[k] = (Pk[a] + (Pk[a + 1] - Pk[a]) * _1(w))[k]; P[k, 1] += (np.sin(np.pi * u) * min(.085, .02 + d * .22) * (d > .012))[k]; G_[k] = mez(Qk[a], Qk[a + 1], w)[k]
                if d > .012: G_[k] = qmul(qeje(np.cross(Y_, lleva(G_[k], (0, 1, 0))), np.radians(-9 * np.sin(np.pi * u[k]))), G_[k])
            th, ca = f'thigh_{l}', f'calf_{l}'; rod = T[:, i[ca]] - (T[:, i[th]] + T[:, i[f]]) / 2; s.alcanza((th, ca, f), P, u_(rod * n3(1, 0, 1) + n3(.10 if l == 'l' else -.10, .05, .25))); s.orienta(f, G_)
        s.puestos = True; return s
    def arma(s, h, K):
        """Por dónde va lo que lleva: [(segundo, 'A' | 'B' | (lugar, giro)[, 'g'])]. Lo deja puesto y devuelve el camino."""
        L = [((s.A if q[1] == 'A' else s.B).en(h) if isinstance(q[1], str) else q[1]) for q in K]; go = [k for k, q in enumerate(K) if q[-1] == 'g']; P = AC.por(s.t, [q[0] for q in K], np.stack([np.broadcast_to(a[0], (s.n, 3)) for a in L]), go); G_ = AC._signo(np.stack([np.broadcast_to(np.asarray(a[1], float).reshape(-1, 4), (s.n, 4)).copy() for a in L])); Q = qnor(AC.por(s.t, [q[0] for q in K], G_, go)); s.pon(h, P, Q); return P, Q
    def pegada(s, l, h, P, Q, w=1.0, entre=(0, 1), codo=None):
        """La mano `l` sigue a lo que lleva. En `entre` pasa de como lo agarra en la primera postura a como lo agarra en la segunda. `w` (por cuadro): cuánto manda."""
        a, b = (en_marco(*q.en(h), *q.en(f'hand_{l}')) for q in (s.A, s.B)); k = sm(*entre, s.t); g = (a[0] + (b[0] - a[0]) * _1(k), mez(a[1], b[1], k))
        if codo is None: T, _ = s.mundo(); i = s.e.i; u, c, m = (T[:, i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand')); codo = u_(c - (u + m) / 2 + n3(0, -.02, 0))
        return s.agarra(P, Q, g, np.broadcast_to(np.asarray(w, float), (s.n,)), codo, l)
    def hacia(s, l, K, codo=None):
        """La mano `l` por el mundo: [(segundo, cuánto manda, lugar de la muñeca, giro)] encima de lo que traiga."""
        w = pista(s.t, *[(k[0], k[1]) for k in K]); P = pista(s.t, *[(k[0], k[2]) for k in K]); G_ = qnor(AC.por(s.t, [k[0] for k in K], AC._signo(np.stack([np.broadcast_to(k[3], (s.n, 4)).copy() for k in K])))); T, _ = s.mundo(); i = s.e.i; u, c, m = (T[:, i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand')); s.mano(l, P, u_(c - (u + m) / 2 + n3(0, -.02, 0)) if codo is None else np.broadcast_to(np.asarray(codo, float), (s.n, 3)), w); s.orienta(f'hand_{l}', G_, w); return s

# ================================================================ la tela de los tres (o seis): sentarse la suelta, sentado la deja asentarse y pararse la levanta
def con_tela(p, K, asi):
    R = redes(p); D = {k['n'].replace('trono_sube', 'sentarse').replace('trono_baja', 'pararse').replace('trono', 'sentado'): k for k in K}; se, es, pa = (D.get(n) for n in ('sentarse', 'sentado', 'pararse')); q0 = p.clip('quieto')
    for r in R:
        mu = lambda c: p.esq.mundo(c['q'], c['r']); hu = [h for q in r.L for h in q[0]]; seg = lambda c: np.arange(len(c['q'])) / c['fps']
        if se is not None:
            T, Q = mu(se); ba = se['ev'].get('sienta', se['dur']); Y = r.corre(T, Q, se['fps'], asi, **(dict(sube=lambda t: sm(.02, ba * .55, t), sopla=lambda t: (0, 0, -9.0 * sm(.05, .3, t) * (1 - sm(ba * .8, ba * 1.1, t)))) if r.encima else dict(llega=lambda t: .30 * (1 - sm(0, .38, t))))); fin = Y[-1]
        else: T, Q = (x[:1].repeat(40, 0) for x in mu(es)); Y = r.corre(T, Q, 30, asi); fin = Y[-1]
        T, Q = mu(es); Ys = r.corre(T, Q, es['fps'], asi, bucle=True, parte=fin); es['q'] = r.encadena(es['q'], es['r'], Ys)
        if se is not None: q = r.encadena(se['q'], se['r'], Y, sm(0, .22, seg(se))); q[:, hu] = mez(q[:, hu], es['q'][:1, hu], sm(se['dur'] - .35, se['dur'], seg(se))[:, None]); se['q'] = q
        if pa is not None: T, Q = mu(pa); Yp = r.corre(T, Q, pa['fps'], asi, parte=Ys[0], forma=14.0); q = r.encadena(pa['q'], pa['r'], Yp); q[:, hu] = mez(q[:, hu], q0['q'][:1, hu], sm(pa['dur'] * .45, pa['dur'], seg(pa))[:, None]); pa['q'] = q
    for k in K: k['q'] = cu.qseguido(qnor(k['q']))
    return K

# ================================================================ el templario: tarda, la armadura no lo deja
def templario(p, asi):
    import heroe_templario_clips as TK
    Z = TK.Temple(p); e = p.e; A = parado(p); L0 = 1.049 * e; POMO = .235 * e
    # ---- sentado: la espada entre las rodillas, las dos manos en el pomo, la cabeza baja. A mitad la levanta, mira al frente, se acuerda de por qué, y se le vuelve a caer
    D = 8.6; m = Quieta(p, D, asi, .116, -.345, g=(0, -3, 0)); t, u = m.t, m.u; al = onda(t, (0, 0), (2.9, 0), (4.1, 1), (5.5, 1), (7.0, 0), (D, 0)); re = np.sin(H2 * 3 * u)
    m.respira(1.9, 3); m.dobla(1, x=23 - 7 * al + .8 * re, y=2.0 * np.sin(H2 * u)); m.cabeza(giro=-4 * al + 2.5 * np.sin(H2 * u + 1), alza=-21 + 31 * al - 1.2 * re); m.pies_en(l=[(0, .205, .085, 17)], r=[(0, -.205, .050, -22)])
    pu = n3(.0, .012, .565); d = u_(n3(0, -np.cos(np.radians(29)), np.sin(np.radians(29)))); S_ = pu - d * L0; d = np.broadcast_to(d, (m.n, 3)); S0 = S_ + np.stack([0 * t, .004 * re * 0, 0 * t], 1)
    Z.espada(m, S0 - d * .125 * e, d, (-.55, .0, .83), codo=(-.95, -.35, -.10)); m.pon('arma', S0, giro(d, (-1, 0, .15)))
    m.una('l', S0 - d * POMO + n3(.072, .050, -.018) * e, (-.86, -.30, .40), (-.30, .12, .95), codo=(.95, -.35, -.10), cierra=.34 + .16 * onda(t, (0, 0), (6.9, 0), (7.3, 1), (7.9, .2), (8.2, 0), (D, 0)))
    m.pon('escudo', n3(.405, .560 * .985 * e, .020), giro((-.17, .98, -.05), (.93, .18, .33))); Z.ojos(m, 0, -12 + 14 * al); Z.parpadea(m, 1.2, 3.1, 5.0, 6.4, entorna=.55 * (1 - al)); es = m.listo('sentado', cierra=8); B = Pose(p, es)
    # ---- sentarse: aparta el escudo, planta la espada, baja agarrado de ella, se traba a mitad de camino y cae el último palmo
    D = 1.6; m = Va(p, A, B, D); t = m.t; m.parte(tronco=(.45, 1.35), cabeza=(.95, 1.6), brazo_l=(.10, .95), brazo_r=(.05, .60)); m.cadera([(0, 0, 0), (.30, .03, -.06), (.70, .30, .46), (.92, .52, .74), (1.06, .56, .80), (1.24, 1.02, 1), (1.34, .985, 1), (D, 1, 1)], incl=[(0, 0), (.35, 3), (.85, 15), (1.10, 17), (1.26, 8), (1.40, 1), (D, 0)], gira=[(0, 0), (.30, 9), (.70, 5), (1.2, 0), (D, 0)])
    m.dobla(1, x=pista(t, (0, 0), (.35, 5), (.95, 6), (1.24, 11), (1.36, 5), (D, 0)), y=pista(t, (0, 0), (.28, 16), (.62, 7), (1.1, 0), (D, 0))); m.cabeza(giro=pista(t, (0, 0), (.24, 44), (.50, 38), (.85, 4), (D, 0)), alza=pista(t, (0, 0), (.24, -26), (.55, -22), (.95, 8), (1.24, 16), (D, 0))); m.pisa(l=[(0, 'A'), (.34, 'A'), (.58, 'B')], r=[(0, 'A'), (.06, 'A'), (.32, 'B')])
    def clavada(gr):
        """La espada con la punta clavada donde va a quedar, echada `gr` grados hacia él."""
        g = np.radians(np.asarray(gr, float)); d = np.stack([0 * g, -np.cos(g), np.sin(g)], -1); return pu - d * L0, d
    def camino(m, gr, K):
        """La espada suelta pasa por `K` (como en `arma`) y mientras está clavada solo se inclina."""
        t = m.t; S_, d = clavada(pista(t, *gr)); Qc = giro(d, (-1, 0, .15)); P, Q = m.arma('arma', K); w = pista(t, *camino.w); m.fijos.pop(); P = P * (1 - _1(w)) + S_ * _1(w); Q = mez(Q, Qc, w); m.pon('arma', P, Q); return P, Q
    c0, d0 = clavada([5.0]); c0 = (c0[0], giro(d0, (-1, 0, .15))[0]); camino.w = ((0, 0), (.38, 0), (.42, 1), (1.6, 1))
    P, Q = camino(m, ((0, 5), (.42, 5), (.92, 17), (1.24, 29), (D, 29)), [(0, 'A'), (.20, (A.en('arma')[0] + n3(.12, .06, .30), mez(A.en('arma')[1], c0[1], .6))), (.42, c0, 'g'), (D, c0)]); m.pegada('r', 'arma', P, Q, entre=(.42, .85), codo=(-.92, -.38, .10))
    Pe, Qe = m.arma('escudo', [(0, 'A'), (.22, (A.en('escudo')[0] + n3(.02, -.06, .15), mez(A.en('escudo')[1], B.en('escudo')[1], .5))), (.46, 'B', 'g'), (D, 'B')]); g = en_marco(*A.en('escudo'), *A.en('hand_l')); w = pista(t, (0, 1), (.46, 1), (.72, 0), (D, 0)); m.agarra(Pe, Qe, g, w, (.95, -.30, .0), 'l')
    w = pista(t, (0, 0), (.50, 0), (.92, 1), (D, 1)); gl = en_marco(*B.en('arma'), *B.en('hand_l')); m.agarra(P, Q, gl, w, (.95, -.25, .0), 'l'); Z.parpadea(m, .5, 1.27); Z.boca(m, 5 * onda(t, (1.15, 0), (1.27, 1), (1.55, 0))); se = m.listo('sentarse', clava=.42, escudo=.46, traba=.98, sienta=1.24)
    # ---- pararse: se sube por la espada. El escudo ya está en el brazo cuando endereza la espalda
    D = .5; m = Va(p, B, A, D); t = m.t; m.parte(tronco=(.06, .46), cabeza=(0, .30), brazo_l=(.24, .48), brazo_r=(.12, .48)); m.cadera([(0, 0, 0), (.10, .12, .10), (.34, .93, .80), (D, 1, 1)], incl=[(0, 0), (.12, 19), (.28, 13), (D, 0)]); m.pisa(l=[(0, 'A'), (.22, 'A'), (.44, 'B')], r=[(0, 'A'), (.02, 'A'), (.24, 'B')])
    camino.w = ((0, 1), (.24, 1), (.30, 0), (D, 0)); P, Q = camino(m, ((0, 29), (.26, 9), (D, 5)), [(0, c0), (.24, c0), (.37, (B.en('arma')[0] + n3(.06, .10, .20), mez(c0[1], B.en('arma')[1], .5))), (D, 'B')]); m.pegada('r', 'arma', P, Q, entre=(.05, .28), codo=(-.92, -.38, .10)); Pe, Qe = m.arma('escudo', [(0, 'A'), (.06, 'A'), (.30, 'B'), (D, 'B')]); m.agarra(Pe, Qe, g, pista(t, (0, 0), (.13, 1), (D, 1)), (.92, -.38, .05), 'l'); pa = m.listo('pararse', toma=.16)
    return [se, es, pa]

# ================================================================ la arcanista: se recoge la falda, la espalda derecha, la vara atravesada en las rodillas. Se mira los dedos
def vuelta_de(m, P, y, g, l='r', codo=None):
    """Una vara no tiene filo: de todos los giros sobre su largo, el que menos quiebra la muñeca."""
    mejor = None
    for a in np.radians(np.arange(0, 360, 10)):
        q0 = m.q.copy(); z = n3(np.cos(a), 0, np.sin(a)) if abs(y[1]) > .8 else n3(0, np.cos(a), np.sin(a)); Q = giro(y, z)[:1]; m.agarra(P, Q, g, 1.0, codo, l); T, W = m.mundo(); i = m.e.i; f = u_(T[0, i[f'hand_{l}']] - T[0, i[f'lowerarm_{l}']]); d = float(f @ lleva(W[:1, i[f'hand_{l}']], (0, 1, 0))[0]); m.q = q0
        if mejor is None or d > mejor[0]: mejor = (d, Q)
    return mejor[1]
def arcanista(p, asi):
    e = p.e; A = parado(p); g0 = en_marco(*A.en('arma'), *A.en('hand_r')); D = 8.0
    m = Quieta(p, D, asi, .088, -.330, g=(0, 1, 0)); t, u = m.t, m.u; mi = onda(t, (0, 0), (1.5, 0), (2.6, 1), (5.6, 1), (6.8, 0), (D, 0)); re = np.sin(H2 * 2 * u)
    m.respira(1.0, 2); m.dobla(1, x=5 + 4 * mi, y=-3 * mi + 1.2 * np.sin(H2 * u), z=-1.5 * mi); m.cabeza(giro=9 * mi + 3 * np.sin(H2 * u) * (1 - mi), alza=-5 - 17 * mi, ladea=4 * mi); m.pies_en(l=[(0, .075, .100, 8)], r=[(0, -.070, .035, -9, 14)])
    a, d, no = m.muslo('r', .62); P = n3(-.02, float(a[:, 1].max()) + .022, float(a[0, 2])); y = u_(n3(1, .09, .03)); Q = vuelta_de(m, P, y, g0, codo=(-.9, -.5, -.25)); m.agarra(P, Q, g0, 1.0, (-.9, -.5, -.25)); m.pon('arma', np.broadcast_to(P, (m.n, 3)), np.broadcast_to(Q, (m.n, 4)))
    R_ = P + y * .30 + n3(0, .030, -.045); M_ = n3(.085, 1.055, .060) * n3(1, 1, 1); w = _1(mi); lugar = R_ * (1 - w) + M_ * w + _1(np.sin(np.pi * np.clip(mi, 0, 1))) * n3(.03, .0, .05); tu = onda(t, (0, 0), (3.0, 0), (3.7, 1), (4.6, 1), (5.3, 0), (D, 0)); de = u_(n3(-.55, -.18, .80) * (1 - w) + n3(-.30, .93, .10) * w); pg = u_(n3(-.75, .15, -.55) * (1 - w) + (n3(.90, .30, .25) * (1 - _1(tu)) + n3(.15, .25, -.95) * _1(tu)) * w); m.una('l', lugar, de, pg, codo=(.85, -.65, -.15), cierra=.30 * (1 - mi) + mi * (.10 + .42 * onda(t, (0, 0), (3.9, 0), (4.3, 1), (4.8, 0), (D, 0))))
    es = m.listo('sentado', cierra=8); B = Pose(p, es)
    D = 1.35; m = Va(p, A, B, D); t = m.t; m.parte(tronco=(.35, 1.1), cabeza=(.55, 1.2), brazo_l=(.75, 1.30), brazo_r=(.55, 1.25)); m.cadera([(0, 0, 0), (.28, .02, -.04), (.60, .34, .44), (.95, 1.01, 1), (1.05, .99, 1), (D, 1, 1)], incl=[(0, 0), (.30, 3), (.68, 20), (.98, 6), (1.15, 0), (D, 0)], gira=[(0, 0), (.25, 10), (.60, 4), (1, 0), (D, 0)])
    m.dobla(1, x=pista(t, (0, 0), (.3, 5), (.65, 7), (1.0, 2), (D, 0)), y=pista(t, (0, 0), (.25, 9), (.65, 3), (1, 0), (D, 0)), z=pista(t, (0, 0), (.25, 6), (.6, 3), (1, 0), (D, 0))); m.cabeza(giro=pista(t, (0, 0), (.22, 30), (.45, 26), (.85, 3), (D, 0)), alza=pista(t, (0, 0), (.22, -22), (.50, -18), (.95, 2), (D, 0))); m.pisa(l=[(0, 'A'), (.28, 'A'), (.52, 'B')], r=[(0, 'A'), (.02, 'A'), (.28, 'B')])
    AP, AQ = A.en('arma'); P, Q = m.arma('arma', [(0, 'A'), (.45, (AP + n3(.02, .03, .02), AQ)), (.85, (n3(-.20, .86, .10), mez(AQ, B.en('arma')[1], .55))), (1.18, 'B'), (D, 'B')]); m.pegada('r', 'arma', P, Q, entre=(.5, 1.2))
    T, W = m.mundo(); pv = T[:, m.e.i['pelvis']]; fa = pista(t, (0, (.20, -.02, .02)), (.22, (.215, -.10, .02)), (.45, (.235, .09, -.06)), (.70, (.225, .13, -.10)), (.95, (.21, .22, .04)), (D, (.20, .20, .08))); w = pista(t, (0, 0), (.20, 1), (.78, 1), (1.08, 0), (D, 0)); m.una('l', pv + fa, (-.10, -.90, -.15), (-.25, .10, .95), codo=(.75, -.10, -.70), w=w, cierra=pista(t, (0, 0), (.20, .8), (.85, .8), (1.05, .1), (D, 0)))
    se = m.listo('sentarse', falda=.24, sienta=.95, vara=1.18)
    D = .5; m = Va(p, B, A, D); t = m.t; m.parte(tronco=(.05, .42), cabeza=(0, .28), brazo_l=(0, .40), brazo_r=(.05, .45)); m.cadera([(0, 0, 0), (.10, .10, .08), (.34, .94, .82), (D, 1, 1)], incl=[(0, 0), (.13, 15), (.30, 8), (D, 0)]); m.pisa(l=[(0, 'A'), (.24, 'A'), (.46, 'B')], r=[(0, 'A'), (.02, 'A'), (.26, 'B')]); P, Q = m.arma('arma', [(0, 'A'), (.20, (n3(-.18, .90, .10), mez(B.en('arma')[1], A.en('arma')[1], .5))), (.42, 'B'), (D, 'B')]); m.pegada('r', 'arma', P, Q, entre=(0, .4)); pa = m.listo('pararse')
    return [se, es, pa]
COMO = dict(templario=templario, arcanista=arcanista)
TRONO_ = {}
def todos(p, solo=None):
    O = []
    if solo is None or any(not x.startswith('trono') for x in solo): O += con_tela(p, COMO[p.id](p, BANCO), BANCO)
    if p.id in TRONO_ and (solo is None or any(x.startswith('trono') for x in solo)): O += con_tela(p, TRONO_[p.id](p, TRONO), TRONO)
    return O
