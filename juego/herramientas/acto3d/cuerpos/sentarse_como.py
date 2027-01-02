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
        k = _1(sm(0, s.D, s.t)); s.pistas = {h: (A.P.get(h, n3(0, 0, 0)) * (1 - k) + B.P.get(h, n3(0, 0, 0)) * k) for h in {*A.P, *B.P}}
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
            T, Q = mu(se); ba = se['ev'].get('sienta', se['dur']); Y = r.corre(T, Q, se['fps'], asi, **(dict(sube=(lambda t: sm(ba * .35, ba, t)) if asi.trono else (lambda t: sm(.02, ba * .55, t)), sopla=lambda t: (0, 0, -9.0 * sm(.05, .3, t) * (1 - sm(ba * .8, ba * 1.1, t)))) if r.encima else dict(llega=lambda t: .30 * (1 - sm(0, .38, t))))); fin = Y[-1]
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
    camino.w = ((0, 1), (.24, 1), (.30, 0), (D, 0)); P, Q = camino(m, ((0, 29), (.26, 9), (D, 5)), [(0, c0), (.24, c0), (.37, (B.en('arma')[0] + n3(.06, .10, .20), mez(c0[1], B.en('arma')[1], .5))), (D, 'B')]); m.pegada('r', 'arma', P, Q, entre=(.05, .28), codo=(-.92, -.38, .10)); Pe, Qe = m.arma('escudo', [(0, 'A'), (.10, 'A'), (.40, 'B'), (D, 'B')]); m.agarra(Pe, Qe, g, pista(t, (0, 0), (.24, 1), (D, 1)), (.92, -.38, .05), 'l'); pa = m.listo('pararse', toma=.16)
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
# ================================================================ el monje: al borde, derecho, las manos abiertas en los muslos. Cierra los ojos y respira en cuatro: dos segundos entra, dos espera, dos sale, dos espera. Las manos suben con el aire y bajan con él
def monje(p, asi):
    import heroe_monje_clips as MK
    e = p.e; A = parado(p); D = 8.0; m = Quieta(p, D, asi, .092, -.262, g=(0, 1, 0)); t, u = m.t, m.u; ai = onda(t, (0, 0), (2.0, 1), (4.0, 1), (6.0, 0), (D, 0)); va = onda(t, (0, 0), (.25, 0), (2.2, 1), (3.9, 1), (6.1, 0), (D, 0))
    for h, k in (('spine_02', -2.6), ('spine_03', -4.2), ('neck_01', 2.6), ('Head', 2.2)): m.gira(h, X_, k * ai)
    for l, q in (('l', 1), ('r', -1)): m.gira(f'clavicle_{l}', Z_, q * 4.0 * ai)
    m.corre(0, .007 * ai); m.dobla(1, x=3 + 1.5 * (1 - ai)); m.cabeza(alza=-7 + 4 * ai); m.pies_en(l=[(0, .165, .070, 13)], r=[(0, -.165, .070, -13)])
    for l, sd in (('l', 1), ('r', -1)):
        a, d, no = m.muslo(l, .70, .030); w = _1(va); P = a + no * .012 + w * n3(-.035 * sd, .175, .050) + n3(.015 * sd, 0, -.02); de = u_(n3(-.22 * sd, .10, .97) * (1 - w) + n3(-.42 * sd, .20, .88) * w); pg = u_(n3(.96 * sd, .18, .20) * (1 - w) + n3(.90 * sd, .35, .30) * w); m.una(l, P, de, pg, codo=(.72 * sd, -.68, -.30), cierra=-.06 + .10 * (1 - va))
    m.tuerce('parpados', X_, MK.PARPADO * 1.0); m.pon('arma', n3(-.47, .80, -.07), giro((.05, .99, -.10), (0, .1, 1))); es = m.listo('sentado', cierra=6, sube=1.0, baja=4.0); B = Pose(p, es)
    D = 1.2; m = Va(p, A, B, D); t = m.t; m.parte(tronco=(.05, .95), cabeza=(.1, 1.0), brazo_l=(.05, 1.0), brazo_r=(.05, 1.0)); m.cadera([(0, 0, 0), (.20, .05, .0), (.50, .42, .44), (.86, 1.0, 1), (D, 1, 1)], incl=[(0, 0), (.45, 13), (.85, 3), (D, 0)]); m.cabeza(alza=pista(t, (0, 0), (.45, -6), (.9, 0), (D, 0))); m.pisa(l=[(0, 'A'), (.02, 'A'), (.26, 'B')], r=[(0, 'A'), (.22, 'A'), (.46, 'B')])
    P, Q = m.arma('arma', [(0, 'A'), (.20, (A.en('arma')[0] + n3(-.16, -.10, -.02), mez(A.en('arma')[1], B.en('arma')[1], .6))), (.48, 'B'), (D, 'B')]); m.pegada('r', 'arma', P, Q, w=pista(t, (0, 1), (.36, 1), (.56, 0), (D, 0)), entre=(9, 10)) if False else None; se = m.listo('sentarse', sienta=.86)
    D = .5; m = Va(p, B, A, D); t = m.t; m.parte(tronco=(0, .40), cabeza=(0, .25), brazo_l=(.04, .44), brazo_r=(.04, .44)); m.cadera([(0, 0, 0), (.09, .10, .12), (.33, .94, .86), (D, 1, 1)], incl=[(0, 0), (.12, 15), (.30, 7), (D, 0)]); m.pisa(l=[(0, 'A'), (.24, 'A'), (.46, 'B')], r=[(0, 'A'), (.02, 'A'), (.25, 'B')]); m.arma('arma', [(0, 'A'), (.08, 'A'), (.32, 'B'), (D, 'B')]); return [se, es, m.listo('pararse')]

# ================================================================ el alquimista: se deja caer, resopla, busca en el bolso un frasco y lo sostiene entre las manos para calentárselas
def alquimista(p, asi):
    import heroe_alquimista_clips as LK
    e = p.e; A = parado(p); D = 7.6; m = Quieta(p, D, asi, .088, -.372, g=(0, -6, 0)); Z = LK.Lavit.__new__(LK.Lavit); Z.p, Z.e = p, e; t, u = m.t, m.u; re = np.sin(H2 * 3 * u); mi = onda(t, (0, 0), (2.9, 0), (3.7, 1), (5.0, 1), (5.9, 0), (D, 0)); so = onda(t, (0, 0), (.5, 0), (1.0, 1), (1.9, 1), (2.4, 0), (D, 0)); ba = np.where(mi > .5, np.sin(H2 * 3.2 * t), 0) * np.clip((mi - .6) / .4, 0, 1)
    m.respira(1.3, 3); m.dobla(1, x=27 - 15 * mi + 4 * so, y=5 * mi, z=-4 * mi); m.cabeza(giro=-7 * mi + 2 * np.sin(H2 * u), alza=-20 + 24 * mi - 5 * so, ladea=11 * mi); m.pies_en(l=[(0, .255, .120, 25)], r=[(0, -.250, .085, -29)])
    w = _1(mi); F = n3(.010, .885, .165) * (1 - w) + n3(.075, 1.205, .175) * w + _1(so) * n3(0, .035, -.015) + _1(ba) * n3(.018, .012, 0) + _1(re) * n3(0, .003, 0); y = u_(n3(.10, .97, .22) * (1 - w) + (n3(.42, .84, -.10) + _1(ba) * n3(.30, 0, 0)) * w); Z.toma(m, F, y, u_(n3(-.20, .05, .97) * (1 - w) + n3(.10, .30, .95) * w), codo=(.86, -.60, -.05), cierra=.74)
    Rq = F + n3(-.058, -.034, -.062) * (1 - w) + w * n3(-.34, -.37, -.11); m.una('r', Rq, u_(n3(.42, .30, .86) * (1 - w) + n3(.25, -.15, .95) * w), u_(n3(-.42, .88, -.10) * (1 - w) + n3(.90, .30, -.25) * w), codo=(-.86, -.60, -.05), cierra=.34 * (1 - mi) + .16 * mi)
    m.pon('arma', n3(-.43, .495, -.085), giro((.02, -.985, .16), (.05, .16, .98))); Fq = m.hueso_q('luz_frasco'); es = m.listo('sentado', cierra=8, sopla=1.3, agita=3.9); es['mas'] = dict(enMano=[0, 99], grande={'luz_frasco': 1.5}); B = Pose(p, es)
    D = 1.5; m = Va(p, A, B, D); t = m.t; cae = lambda t0, t1: np.where(t < t0, 0, np.clip((t - t0) / (t1 - t0), 0, 1) ** 2); m.parte(tronco=(.55, 1.35), cabeza=(.70, 1.40), brazo_l=(.15, .55), brazo_r=(.10, .60)); b0 = A.r; b1 = B.r; h = np.clip(.16 * sm(0, .24, t) + .84 * cae(.22, .55) - .050 * np.exp(-np.maximum(t - .55, 0) * 9) * np.sin(np.maximum(t - .55, 0) * 19) * (t > .55), 0, 1.06)
    zz = np.clip(.08 * sm(0, .24, t) + .92 * sm(.16, .56, t), 0, 1); m.r = np.stack([b0[0] + (b1[0] - b0[0]) * zz, b0[1] + (b1[1] - b0[1]) * h, b0[2] + (b1[2] - b0[2]) * zz], 1); m.q[:, 0] = qmul(qeje(X_, np.radians(pista(t, (0, 0), (.22, 10), (.52, 6), (.66, -13), (.95, 4), (D, 0)))), mez(A.q[0], B.q[0], sm(.1, .7, t)))
    m.dobla(1, x=pista(t, (0, 0), (.25, 10), (.55, 14), (.70, -8), (1.0, 9), (D, 0))); m.cabeza(giro=pista(t, (0, 0), (.9, 0), (1.05, 22), (1.25, 14), (D, 0)), alza=pista(t, (0, 0), (.55, -10), (.70, 16), (.88, 10), (1.05, -12), (D, 0))); m.pisa(l=[(0, 'A'), (.50, 'A'), (.78, 'B')], r=[(0, 'A'), (.54, 'A'), (.84, 'B')])
    P, Q = m.arma('arma', [(0, 'A'), (.50, (A.en('arma')[0] + n3(.0, -.34, -.10), A.en('arma')[1])), (.78, (B.en('arma')[0] + n3(-.03, .12, .10), mez(A.en('arma')[1], B.en('arma')[1], .7))), (.96, 'B', 'g'), (D, 'B')]); ga = en_marco(*A.en('arma'), *A.en('hand_r')); m.agarra(P, Q, ga, pista(t, (0, 1), (.96, 1), (1.16, 0), (D, 0)), (-.90, -.35, -.25)); m.w(('hand_r',), .9, 1.3)
    T, W = m.mundo(); pe = T[:, m.e.i['pelvis']]; bo = pe + n3(.205, .060, .055); w = pista(t, (0, 0), (.62, 0), (.92, 1), (1.14, 1), (1.42, 0), (D, 0)); m.hacia('r', [(0, 0, B.en('hand_r')[0], B.en('hand_r')[1]), (1.12, 0, B.en('hand_r')[0], B.en('hand_r')[1]), (1.44, 1, B.en('hand_r')[0], B.en('hand_r')[1]), (D, 1, B.en('hand_r')[0], B.en('hand_r')[1])], codo=(-.86, -.60, -.05)); w2 = pista(t, (0, 0), (1.12, 0), (1.44, 1), (D, 1)); m.mano('l', bo * (1 - _1(w2)) + B.en('hand_l')[0] * _1(w2) + _1(np.sin(np.pi * w2)) * n3(.06, .05, .06), u_(n3(.86, -.45, -.45)), np.maximum(w, w2)); gq = giro((-.20, -.93, -.10), (-.30, .10, .95)); m.orienta('hand_l', mez(np.broadcast_to(gq, (m.n, 4)), B.en('hand_l')[1], w2), np.maximum(w, w2)); m.puno('l', .4 * onda(t, (0, 0), (.8, 0), (1.1, 1), (1.3, 0), (D, 0)))
    se = m.listo('sentarse', sienta=.55, resopla=.86, apoya=.96, frasco=1.12); se['mas'] = dict(enMano=[1.10, 99], grande={'luz_frasco': 1.5})
    D = .5; m = Va(p, B, A, D); t = m.t; m.parte(tronco=(.02, .42), cabeza=(0, .28), brazo_l=(.02, .42), brazo_r=(.20, .48)); m.cadera([(0, 0, 0), (.10, .10, .10), (.34, .94, .84), (D, 1, 1)], incl=[(0, 0), (.12, 17), (.30, 8), (D, 0)]); m.pisa(l=[(0, 'A'), (.22, 'A'), (.44, 'B')], r=[(0, 'A'), (.02, 'A'), (.25, 'B')]); P, Q = m.arma('arma', [(0, 'A'), (.13, 'A'), (.44, 'B'), (D, 'B')]); m.agarra(P, Q, ga, pista(t, (0, 0), (.25, 1), (D, 1)), (-.90, -.35, -.25)); pa = m.listo('pararse', toma=.13); pa['mas'] = dict(enMano=[0, .20], grande={'luz_frasco': 1.5}); return [se, es, pa]

# ================================================================ la cazadora: un pie en el banco, la barbilla en la rodilla, el arco a mano. Nunca deja de mirar alrededor
def cazadora(p, asi):
    import heroina_cazadora_clips as CK
    Z = CK.Caza.__new__(CK.Caza); Z.p, Z.e = p, p.e; e = p.e; A = parado(p); D = 8.4; gi = lambda t: pista(t, (0, 0), (.45, 30), (1.9, 32), (2.5, -4), (3.1, -38), (4.6, -36), (5.0, -36), (5.5, 12), (6.6, 14), (7.4, 0), (D, 0)); PIE = (-.245, asi.alto + .100 * e, -.262)
    def arma_(D, fps, x, mira=True):
        """Sentada de medio lado, con el pie derecho encima del banco. `x`: cuánto se dobla para llegar a la rodilla."""
        m = Quieta(p, D, asi, .084, -.385, x=.045, g=(-20, -7, 0), fps=fps); t = m.t; al = onda(t, (0, 0), (4.75, 0), (5.25, 1), (6.5, 1), (7.3, 0), (D, 0)) if mira else 0 * t; g_ = gi(t) if mira else 0 * t
        if mira: m.respira(.9, 3)
        m.dobla(1, x=x[0] - 9 * al, y=x[1] + .12 * g_, z=x[2]); m.cabeza(giro=x[3] + .62 * g_, alza=x[4] + 7 * al, ladea=x[5] * (1 - al)); m.pies_en(l=[(0, .150, .070, 10)], r=[(0, 'w', tuple(np.array(PIE) / e), (-34, 0, 0), (-.42, 1, .42))]); return m, al
    def falta(x):
        """A cuánto queda la barbilla de la rodilla."""
        m, _ = arma_(.1, 10, x, False); T, W = m.mundo(); i = m.e.i; me = T[0, i['Head']] + lleva(qmul(W[:1, i['Head']], qinv(p.Qp[i['Head']][None])), n3(0, -.062, .088) * e)[0]; ro = T[0, i['calf_r']] + n3(.01, .078, .01); return float(((me - ro) ** 2).sum() * 1e4 + .004 * ((x - x0) ** 2 / n3(1, 1, 1, 2, 1, 1)).sum())
    x0 = np.array([24.0, -14, -6, -4, -4, 3]); x, r = x0.copy(), np.random.default_rng(3); mej = falta(x)
    for k in range(420): y = x + r.normal(0, 1, 6) * 7 * (1 - k / 440); y = np.clip(y, (4, -34, -18, -25, -13, -14), (46, 12, 16, 25, 20, 16)); q = falta(y); x, mej = (y, q) if q < mej else (x, mej)
    dice(f'la barbilla en la rodilla: {np.sqrt(max(0, mej)):.1f} cm', np.round(x, 1)); m, al = arma_(D, 15, x); t, u = m.t, m.u; oj = pista(t, (0, 0), (.20, 16), (.60, 4), (1.75, 2), (2.05, -18), (2.9, -14), (3.3, -4), (4.9, 0), (5.1, 16), (5.7, 3), (7.0, -4), (D, 0))
    T, W = m.mundo(); i = m.e.i; ro, to = T[:, i['calf_r']], T[:, i['foot_r']]; es_ = ro * .42 + to * .58 + n3(.02, 0, .085); m.una('r', es_, (.82, -.42, .38), (.25, .88, .35), codo=(-.86, -.30, .15), cierra=.42)
    Ba = n3(.345, .745, .050); ar = u_(n3(.16, .985, -.06)); Z.arco(m, np.broadcast_to(Ba, (m.n, 3)) + _1(al) * n3(0, .012, .01), ar, u_(n3(.45, -.05, .89)), codo=(.90, -.45, -.20)); m.pon('flecha', *A.en('flecha')) if False else None
    Z.ojos(m, oj, 4 * al - 2); Z.parpadea(m, .30, 2.15, 4.0, 5.05, 7.5); es = m.listo('sentado', cierra=8, oye=4.9); B = Pose(p, es)
    D = 1.3; m = Va(p, A, B, D); t = m.t; m.parte(tronco=(.25, 1.25), cabeza=(.55, 1.28), brazo_l=(.1, .9), brazo_r=(.45, 1.25)); m.cadera([(0, 0, 0), (.22, .05, -.02), (.50, .42, .48), (.78, 1.01, 1), (.90, .99, 1), (D, 1, 1)], incl=[(0, 0), (.45, 16), (.78, 5), (D, 0)]); m.cabeza(giro=pista(t, (0, 0), (.20, -34), (.45, -20), (.80, 24), (1.05, 12), (D, 0)), alza=pista(t, (0, 0), (.25, 2), (.8, 6), (D, 0))); m.pisa(l=[(0, 'A'), (.04, 'A'), (.30, 'B')], r=[(0, 'A'), (.74, 'A'), (.90, (-.18, .04, -20, 24)), (1.20, 'B')])
    P, Q = m.arma('arco', [(0, 'A'), (.45, (A.en('arco')[0] + n3(.03, -.10, -.04), mez(A.en('arco')[1], B.en('arco')[1], .6))), (.85, 'B'), (D, 'B')]); m.pegada('l', 'arco', P, Q, entre=(.3, .8)); se = m.listo('sentarse', sienta=.78, pie=1.20)
    D = .5; m = Va(p, B, A, D); t = m.t; m.parte(tronco=(0, .36), cabeza=(0, .25), brazo_l=(.05, .45), brazo_r=(0, .36)); m.cadera([(0, 0, 0), (.13, .10, .12), (.35, .94, .86), (D, 1, 1)], incl=[(0, 0), (.14, 12), (.30, 7), (D, 0)]); m.pisa(l=[(0, 'A'), (.26, 'A'), (.47, 'B')], r=[(0, 'A'), (.20, 'B')]); P, Q = m.arma('arco', [(0, 'A'), (.15, 'A'), (.42, 'B'), (D, 'B')]); m.pegada('l', 'arco', P, Q, entre=(.05, .4)); return [se, es, m.listo('pararse')]

# ================================================================ el berserker: hace crujir el banco. Los codos en las rodillas, el hacha apoyada al lado. Le abre las manos a un fuego que no está, y cuando se acuerda las junta
def berserker(p, asi):
    import heroe_berserker_clips as BK
    Z = BK.Oso(p); e = p.e; A = parado(p); D = 9.0; m = Quieta(p, D, asi, .118, -.375, g=(0, 3, 0)); t, u = m.t, m.u; re = np.sin(H2 * 3 * u - .6); ab = onda(t, (0, 0), (2.2, 0), (3.1, 1), (5.2, 1), (6.0, 0), (D, 0)); fr = onda(t, (0, 0), (5.5, 0), (6.1, 1), (7.3, 1), (7.9, 0), (D, 0)); su = onda(t, (0, 0), (7.2, 0), (7.7, 1), (8.5, 0), (D, 0))
    m.respira(2.2, 3); m.dobla(1, x=39 - 7 * ab + 4 * fr + 1.2 * re, y=1.5 * np.sin(H2 * u)); m.cabeza(giro=3 * np.sin(H2 * u + .8), alza=15 + 9 * ab - 20 * fr - 6 * su, ladea=-3 * fr); m.pies_en(l=[(0, .305, .120, 24)], r=[(0, -.310, .095, -26)])
    ro = np.sin(H2 * 2.6 * t) * fr
    for l, sd in (('l', 1), ('r', -1)):
        a, d, no = m.muslo(l, .92, .045); w = _1(ab); k = _1(fr); ba = n3(.088 * sd, .505, .205); ca = n3(.215 * sd, .890, .385); ju = n3(.052 * sd, .600, .250) + _1(ro * sd) * n3(0, .012, .030); P = ba * (1 - w) * (1 - k) + ca * w * (1 - k) + ju * k; de = u_(n3(-.18 * sd, -.94, .28) * (1 - w) * (1 - k) + n3(-.10 * sd, .80, .58) * w * (1 - k) + n3(-.30 * sd, -.20, .93) * k); pg = u_(n3(-.35 * sd, .25, .90) * (1 - w) * (1 - k) + n3(-.95 * sd, -.05, .10) * w * (1 - k) + n3(-.10 * sd, .97, .20) * k); m.una(l, P, de, pg, codo=(.80 * sd, -.30, -.05), cierra=.34 * (1 - ab) + .02 * ab)
    m.pon('arma', n3(-.560, .795 * 1.0 + .012, -.070), giro((.03, -.992, .12), (-.55, .08, .83))); Z.ojos(m, 0, -9 + 3 * ab - 8 * fr) if hasattr(Z, 'ojos') else None; es = m.listo('sentado', cierra=8, abre=2.9, frota=6.1, suelta=7.6); B = Pose(p, es)
    D = 1.45; m = Va(p, A, B, D); t = m.t; m.parte(tronco=(.30, 1.35), cabeza=(.55, 1.40), brazo_l=(.45, 1.30), brazo_r=(.55, 1.38)); m.cadera([(0, 0, 0), (.25, .04, -.03), (.62, .38, .50), (.95, 1.03, 1), (1.06, .985, 1), (1.2, 1, 1), (D, 1, 1)], incl=[(0, 0), (.30, 5), (.72, 23), (.97, 9), (1.12, 2), (D, 0)], gira=[(0, 0), (.28, -9), (.7, -3), (1, 0), (D, 0)])
    m.dobla(1, x=pista(t, (0, 0), (.30, 7), (.95, 9), (1.1, 3), (D, 0)), y=pista(t, (0, 0), (.28, -12), (.7, -4), (1, 0), (D, 0))); m.cabeza(giro=pista(t, (0, 0), (.25, -30), (.50, -22), (.85, 0), (D, 0)), alza=pista(t, (0, 0), (.25, -14), (.55, -6), (.97, -10), (1.15, 3), (D, 0))); m.pisa(l=[(0, 'A'), (.30, 'A'), (.58, 'B')], r=[(0, 'A'), (.02, 'A'), (.30, 'B')])
    P, Q = m.arma('arma', [(0, 'A'), (.22, (A.en('arma')[0] + n3(-.02, .05, .05), mez(A.en('arma')[1], B.en('arma')[1], .5))), (.44, 'B', 'g'), (D, 'B')]); ga = en_marco(*A.en('arma'), *A.en('hand_r')); m.agarra(P, Q, ga, pista(t, (0, 1), (.50, 1), (.78, 0), (D, 0)), (-.90, -.30, -.25)); se = m.listo('sentarse', apoya=.44, cruje=.80, sienta=.95)
    D = .5; m = Va(p, B, A, D); t = m.t; m.parte(tronco=(.03, .44), cabeza=(0, .30), brazo_l=(0, .42), brazo_r=(.16, .46)); m.cadera([(0, 0, 0), (.11, .09, .10), (.35, .93, .84), (D, 1, 1)], incl=[(0, 0), (.13, 20), (.30, 11), (D, 0)]); m.pisa(l=[(0, 'A'), (.24, 'A'), (.46, 'B')], r=[(0, 'A'), (.02, 'A'), (.26, 'B')]); P, Q = m.arma('arma', [(0, 'A'), (.16, 'A'), (.46, 'B'), (D, 'B')]); m.agarra(P, Q, ga, pista(t, (0, 0), (.27, 1), (D, 1)), (-.90, -.30, -.25)); return [se, es, m.listo('pararse', cruje=.06)]
COMO = dict(templario=templario, arcanista=arcanista, monje=monje, alquimista=alquimista, cazadora=cazadora, berserker=berserker)

# ================================================================ el trono: el asiento es de alguien dos veces y media más grande. Hay que subirse de un brinco, con las manos atrás, y los pies no llegan al piso
def sube(p, asi, B, arma=None, echa=None, D=1.55, pie_l=.42, pie_r=.42):
    """De espaldas al asiento: las manos en el borde, el brinco, y para atrás en dos empujones. `arma`: (hueso, mano, lugar, giro), lo que antes deja en el asiento y después vuelve a tomar."""
    e = p.e; A = parado(p); m = Va(p, A, B, D); t = m.t; P0, PB = A.T[0], B.T[0]; y = PB[1]; X = lambda *k: pista(t, *k); m.parte(tronco=(.85, 1.45), cabeza=(.80, 1.45), brazo_l=(1.02, 1.48), brazo_r=(1.02, 1.48))
    m.r = X((0, P0), (.27, (P0[0], P0[1] - .165 * e, -.105)), (.43, (0, P0[1] + .03, -.150)), (.62, (0, y, -.345)), (.73, (0, y + .040, -.40)), (.84, (0, y, (-.345 + PB[2]) / 2)), (.95, (0, y + .034, (-.345 + PB[2] * 2) / 3)), (1.08, (PB[0], y, PB[2])), (D, PB)) - m.T0[0]; m.q[:, 0] = qmul(qeje(X_, np.radians(X((0, 0), (.27, 30), (.46, 17), (.62, 15), (.84, 12), (1.1, 3), (D, 0)))), mez(A.q[0], B.q[0], sm(.5, 1.2, t)))
    m.dobla(1, x=X((0, 0), (.27, 11), (.62, 9), (1.1, 2), (D, 0))); m.cabeza(giro=X((0, 0), (.20, 34), (.42, 10), (.62, 0), (D, 0)), alza=X((0, 0), (.20, -16), (.45, 8), (.62, -6), (.9, -12), (1.3, 0), (D, 0))); m.pisa(l=[(0, 'A'), (pie_l, 'A'), (pie_l + .30, 'B')], r=[(0, 'A'), (pie_r, 'A'), (pie_r + .30, 'B')])
    z = X((0, -.215), (.62, -.215), (.72, -.33), (.86, -.33), (.95, -.44), (D, -.44)); al = np.where(((t > .63) & (t < .74)) | ((t > .86) & (t < .97)), .03, 0)
    for l, sd in (('l', 1), ('r', -1)):
        if echa and l in echa: continue
        w = X((0, 0), (.06, 0), (.25, 1), (1.06, 1), (1.30, 0), (D, 0)); m.una(l, np.stack([.335 * sd + 0 * t, asi.alto + .040 + al, z], 1), (.30 * sd, -.42, .86), (-.95 * sd, .10, .30), codo=(.72 * sd, .15, -.68), w=w, cierra=.10 * w)
    if arma:
        h, l, P1, Q1 = arma; P, Q = m.arma(h, [(0, 'A'), (.10, (A.en(h)[0] + n3(0, .05, 0), A.en(h)[1])), (.27, (P1, Q1)), (1.05, (P1, Q1)), (1.42, 'B'), (D, 'B')]); g = en_marco(*A.en(h), *A.en(f'hand_{l}')); w = X((0, 1), (.20, 1), (.27, 0), (D, 0)); m.agarra(P, Q, g, w, ((.8 if l == 'l' else -.8), -.2, -.5), l)
        if np.linalg.norm(B.en(h)[0] - P1) > .02: gb = en_marco(*B.en(h), *B.en(f'hand_{l}')); m.agarra(P, Q, gb, X((0, 0), (1.06, 0), (1.22, 1), (D, 1)), ((.85 if l == 'l' else -.85), -.45, -.15), l)
    return m
def baja(p, asi, A, arma=None, D=.5):
    """Se deja resbalar, cae con las rodillas y ya está parado."""
    e = p.e; B = parado(p); m = Va(p, A, B, D); t = m.t; P0, PB = A.T[0], B.T[0]; X = lambda *k: pista(t, *k); m.parte(tronco=(.05, .44), cabeza=(0, .28), brazo_l=(.05, .46), brazo_r=(.05, .46)); m.r = X((0, P0), (.10, (P0[0] * .5, P0[1] + .012, -.40)), (.20, (0, P0[1] - .17, -.16)), (.325, (0, PB[1] - .185 * e, -.045)), (D, PB)) - m.T0[0]
    m.q[:, 0] = qmul(qeje(X_, np.radians(X((0, 0), (.14, 9), (.33, 25), (D, 0)))), m.q[:, 0]); m.pisa(l=[(0, 'A'), (.10, 'A'), (.30, 'B')], r=[(0, 'A'), (.12, 'A'), (.32, 'B')])
    if arma: h, l = arma; P, Q = m.arma(h, [(0, 'A'), (.06, 'A'), (.34, 'B'), (D, 'B')]); m.agarra(P, Q, en_marco(*B.en(h), *B.en(f'hand_{l}')), X((0, 0), (.16, 1), (D, 1)), ((.85 if l == 'l' else -.85), -.45, -.15), l)
    return m
def cuelgan(m, asi, x=(.125, -.125), z=-.075, mece=(0, 0), abre=.10, largo=.425, punta=(22, 22), yaw=(8, -8)):
    """Las piernas colgando del borde, sin llegar al piso. `mece`: cuánto va cada pie para adelante, por cuadro (m)."""
    e = m.p.e; O = {}
    for k, l in enumerate('lr'): zz = np.broadcast_to(np.asarray(mece[k], float), (m.n,)); O[l] = (np.stack([x[k] + 0 * zz, asi.alto + .035 - largo * e + np.abs(zz) ** 2 * 1.1, z + zz], 1), zz, x[k])
    T, _ = m.mundo(); q0 = m.p.base.mundo()[1]
    for k, l in enumerate('lr'): P, zz, xk = O[l]; m.alcanza((f'thigh_{l}', f'calf_{l}', f'foot_{l}'), P, u_(n3((abre if l == 'l' else -abre), .35, 1))); m.orienta(f'foot_{l}', qmul(qeje(Y_, np.radians(yaw[k])), qmul(qeje(X_, np.radians(punta[k] - zz * 160)), np.broadcast_to(q0[m.p.base.i[f'foot_{l}']], (m.n, 4)))))
    m.puestos = True; return m
def t_templario(p, asi):
    """Tieso. La espada de plano en los muslos, el escudo a su lado. Se mira los pies, que cuelgan, y levanta la cabeza."""
    import heroe_templario_clips as TK
    Z = TK.Temple(p); e = p.e; D = 8.4; m = Quieta(p, D, asi, .116, -.585); t, u = m.t, m.u; mi = onda(t, (0, 0), (2.4, 0), (3.2, 1), (4.9, 1), (5.9, 0), (D, 0)); re = np.sin(H2 * 3 * u); pi = onda(t, (0, 0), (3.5, 0), (4.0, 1), (4.5, 0), (D, 0)); m.respira(1.7, 3); m.dobla(1, x=5 + 9 * mi); m.cabeza(alza=2 - 33 * mi, giro=2 * np.sin(H2 * u) * (1 - mi)); cuelgan(m, asi, (.175, -.175), mece=(.015 * re, .050 * pi), abre=.25)
    a, _, _ = m.muslo('r', .84); b, _, _ = m.muslo('l', .84); y = float(max(a[:, 1].max(), b[:, 1].max())) + .030; S0 = n3(-.300, y, float(a[0, 2]) + .03); d = u_(n3(1, .02, .04)); Z.espada(m, S0, d, (0, .15, .98), codo=(-.97, -.24, .06)); m.pon('arma', S0, giro(d, (0, .05, 1))); m.una('l', S0 + d * .60 + n3(0, .034, -.055), (-.42, -.16, .88), (-.86, .10, -.42), codo=(.96, -.28, .06), cierra=.12); m.pon('escudo', n3(.445, asi.alto + .085, -.66), giro((.10, 0, -1), (0, 1, .02))); Z.ojos(m, 0, -12 * mi); Z.parpadea(m, 1.3, 3.0, 5.4, 7.3, entorna=.35 * mi)
    es = m.listo('trono', cierra=8); B = Pose(p, es); P1, Q1 = n3(-.30, asi.alto + .03, -.52), giro(u_(n3(.9, 0, -.45)), (0, 0, 1)); m = sube(p, asi, B, ('arma', 'r', P1, Q1)); Pe, Qe = m.arma('escudo', [(0, 'A'), (.10, 'A'), (.30, 'B'), (m.D, 'B')]); m.agarra(Pe, Qe, en_marco(*m.A.en('escudo'), *m.A.en('hand_l')), pista(m.t, (0, 1), (.18, 1), (.30, 0), (m.D, 0)), (.95, -.3, 0), 'l'); se = m.listo('trono_sube', escudo=.28, sienta=.62); m = baja(p, asi, B, ('arma', 'r')); Pe, Qe = m.arma('escudo', [(0, 'A'), (.05, 'A'), (.32, 'B'), (m.D, 'B')]); m.agarra(Pe, Qe, en_marco(*m.B.en('escudo'), *m.B.en('hand_l')), pista(m.t, (0, 0), (.16, 1), (m.D, 1)), (.92, -.38, .05), 'l'); return [se, es, m.listo('trono_baja', cae=.32)]
def t_arcanista(p, asi):
    """La vara en las rodillas. Mece los pies sin darse cuenta, como cuando era chica. Se da cuenta, y los deja quietos."""
    e = p.e; A = parado(p); g0 = en_marco(*A.en('arma'), *A.en('hand_r')); D = 8.0; m = Quieta(p, D, asi, .088, -.590); t, u = m.t, m.u; me = onda(t, (0, .25), (1.0, 1), (4.1, 1), (4.5, .15), (6.4, 0), (D, .25)); mi = onda(t, (0, 0), (3.3, 0), (4.1, 1), (5.9, 1), (6.9, 0), (D, 0)); fa = H2 * 7 * u
    m.respira(1.0, 2); m.dobla(1, x=5 + 8 * mi); m.cabeza(giro=-6 * (1 - mi) * np.sin(H2 * u), alza=-3 - 27 * mi); cuelgan(m, asi, (.045, -.030), mece=(.085 * me * np.sin(fa), -.085 * me * np.sin(fa)), abre=.06); a, _, _ = m.muslo('r', .62); P = n3(-.02, float(a[:, 1].max()) + .024, float(a[0, 2])); y = u_(n3(1, .09, .03)); Q = vuelta_de(m, P, y, g0, codo=(-.9, -.5, -.25)); m.agarra(P, Q, g0, 1.0, (-.9, -.5, -.25)); m.pon('arma', np.broadcast_to(P, (m.n, 3)), np.broadcast_to(Q, (m.n, 4))); m.una('l', P + y * .30 + n3(0, .030, -.045), (-.55, -.18, .80), (-.75, .15, -.55), codo=(.85, -.65, -.15), cierra=.30)
    es = m.listo('trono', cierra=8); B = Pose(p, es); m = sube(p, asi, B, ('arma', 'r', n3(-.30, asi.alto + .02, -.62), giro(u_(n3(1, 0, -.20)), (0, 0, 1)))); se = m.listo('trono_sube', falda=.10, sienta=.62); return [se, es, baja(p, asi, B, ('arma', 'r')).listo('trono_baja', cae=.32)]
def t_monje(p, asi):
    """Él no deja los pies colgando: cruza las piernas. Las manos en las rodillas, para arriba. Respira en cuatro."""
    import heroe_monje_clips as MK
    e = p.e; D = 8.0; m = Quieta(p, D, asi, .100, -.545); t, u = m.t, m.u; ai = onda(t, (0, 0), (2.0, 1), (4.0, 1), (6.0, 0), (D, 0))
    for h, k in (('spine_02', -2.6), ('spine_03', -4.2), ('neck_01', 2.6), ('Head', 2.2)): m.gira(h, X_, k * ai)
    for l, q in (('l', 1), ('r', -1)): m.gira(f'clavicle_{l}', Z_, q * 4.0 * ai)
    m.corre(0, .007 * ai); m.dobla(1, x=2); m.cabeza(alza=-6 + 4 * ai); q0 = p.base.mundo()[1]
    for l, sd, z, y in (('l', 1, -.300, .070), ('r', -1, -.215, .060)): m.alcanza((f'thigh_{l}', f'calf_{l}', f'foot_{l}'), n3(-.155 * sd, asi.alto + y, z), u_(n3(1.0 * sd, .10, .42))); m.orienta(f'foot_{l}', np.broadcast_to(qmul(euler(-72 * sd, 38, 52 * sd), q0[p.base.i[f'foot_{l}']]), (m.n, 4)))
    m.puestos = True; T, _ = m.mundo()
    for l, sd in (('l', 1), ('r', -1)): k = T[:, m.e.i[f'calf_{l}']]; m.una(l, k + n3(-.055 * sd, .088, -.045) + _1(ai) * n3(0, .004, 0), (.30 * sd, .06, .95), (.94 * sd, .22, -.20), codo=(.70 * sd, -.62, -.45), cierra=.06)
    m.tuerce('parpados', X_, MK.PARPADO); m.pon('arma', n3(-.50, asi.alto + .035, -.60), giro((.05, .0, -1), (0, 1, 0))); es = m.listo('trono', cierra=6, sube=1.0, baja=4.0); B = Pose(p, es); m = sube(p, asi, B, pie_l=.52, pie_r=.44); m.arma('arma', [(0, 'A'), (.08, 'A'), (.27, 'B'), (m.D, 'B')]); se = m.listo('trono_sube', sienta=.62); m = baja(p, asi, B); m.arma('arma', [(0, 'A'), (.05, 'A'), (.32, 'B'), (m.D, 'B')]); return [se, es, m.listo('trono_baja', cae=.32)]
def t_alquimista(p, asi):
    """Echado para atrás en las dos manos, mirando el techo. Le pega con los talones a la piedra, primero uno y después el otro, hasta que se oye solo."""
    e = p.e; A = parado(p); D = 7.8; m = Quieta(p, D, asi, .088, -.560, g=(0, -13, 0)); t, u = m.t, m.u; me = onda(t, (0, 1), (3.9, 1), (4.3, 0), (6.7, 0), (7.3, 1), (D, 1)); mi = onda(t, (0, 0), (3.8, 0), (4.2, 1), (5.6, 1), (6.5, 0), (D, 0)); fa = H2 * 9 * u; m.respira(1.2, 2); m.dobla(1, x=-9 + 24 * mi); m.cabeza(giro=14 * np.sin(H2 * u) * (1 - mi) + 24 * np.sin(H2 * 2 * u) * mi, alza=17 - 23 * mi)
    cuelgan(m, asi, (.185, -.180), mece=(.10 * me * np.maximum(0, np.sin(fa)), .10 * me * np.maximum(0, -np.sin(fa))), abre=.30, yaw=(18, -18))
    for l, sd in (('l', 1), ('r', -1)): m.una(l, n3(.300 * sd, asi.alto + .035, -.835) + _1(mi) * n3(.02 * sd, 0, .33), (.50 * sd, -.12, -.85 + 0 * sd) if l == 'x' else u_(n3(.55 * sd, -.10, -.80) * (1 - _1(mi)) + n3(.35 * sd, -.35, .86) * _1(mi)), u_(n3(.80 * sd, .10, .58) * (1 - _1(mi)) + n3(-.92 * sd, .12, .30) * _1(mi)), codo=(.62 * sd, -.10, -.78), cierra=.02)
    m.pon('arma', n3(-.46, asi.alto + .05, -.42), giro((.10, 0, -.99), (0, 1, 0))); es = m.listo('trono', cierra=8, talon=.43, talon_2=.87); B = Pose(p, es); m = sube(p, asi, B, ('arma', 'r', *B.en('arma'))); se = m.listo('trono_sube', sienta=.62, resopla=.80); return [se, es, baja(p, asi, B, ('arma', 'r')).listo('trono_baja', cae=.32)]
def t_cazadora(p, asi):
    """No se sienta: se posa. En cuclillas en el borde, el arco a mano, como el halcón en el brazal."""
    import heroina_cazadora_clips as CK
    Z = CK.Caza.__new__(CK.Caza); Z.p, Z.e = p, p.e; e = p.e; D = 8.2; m = Quieta(p, D, asi, .225, -.455, g=(-4, 14, 0)); t, u = m.t, m.u; gi = pista(t, (0, 0), (.45, -32), (1.9, -34), (2.5, 2), (3.1, 36), (4.7, 35), (5.3, -8), (6.9, -10), (7.5, 0), (D, 0)); oj = pista(t, (0, 0), (.20, -16), (.60, -4), (1.75, -2), (2.05, 18), (2.9, 14), (3.3, 4), (4.9, -14), (5.4, -3), (7.0, 4), (D, 0)); q0 = p.base.mundo()[1]; m.respira(.9, 3); m.dobla(1, x=17, y=.14 * gi); m.cabeza(giro=.66 * gi, alza=9)
    for l, sd in (('l', 1), ('r', -1)): m.alcanza((f'thigh_{l}', f'calf_{l}', f'foot_{l}'), n3(.145 * sd, asi.alto + .128 * e, -.325), u_(n3(.42 * sd, .55, 1))); m.orienta(f'foot_{l}', np.broadcast_to(cu.pie_plano(p.base, l, 18 * sd, 15), (m.n, 4)))
    m.puestos = True; T, _ = m.mundo(); kr = T[:, m.e.i['calf_r']]; kl = T[:, m.e.i['calf_l']]; m.una('r', kr + n3(.055, .010, .120), (.34, -.80, .48), (.80, .42, .30), codo=(-.80, -.10, -.35), cierra=.22); Z.arco(m, kl + n3(.060, .045, .150), u_(n3(.72, .66, .12)), u_(n3(.10, -.30, .95)), codo=(.85, -.15, -.35)); Z.ojos(m, oj, -3); Z.parpadea(m, .30, 2.15, 4.9, 7.4); es = m.listo('trono', cierra=8); B = Pose(p, es)
    m = sube(p, asi, B, echa='l', pie_l=.50, pie_r=.44); P, Q = m.arma('arco', [(0, 'A'), (.50, (m.A.en('arco')[0] + n3(.06, .25, .10), m.A.en('arco')[1])), (1.10, 'B'), (m.D, 'B')]); m.pegada('l', 'arco', P, Q, entre=(.3, 1.0)); se = m.listo('trono_sube', sienta=.66); m = baja(p, asi, B); P, Q = m.arma('arco', [(0, 'A'), (.10, 'A'), (.42, 'B'), (m.D, 'B')]); m.pegada('l', 'arco', P, Q, entre=(.05, .4)); return [se, es, m.listo('trono_baja', cae=.32)]
def t_berserker(p, asi):
    """Nunca algo le quedó grande. Se mira los pies, resopla una risa corta por la nariz, y se queda callado con las manos abiertas en las rodillas."""
    import heroe_berserker_clips as BK
    Z = BK.Oso(p); e = p.e; D = 9.0; m = Quieta(p, D, asi, .118, -.575, g=(0, -3, 0)); t, u = m.t, m.u; re = np.sin(H2 * 3 * u - .6); mi = onda(t, (0, 0), (1.2, 0), (2.0, 1), (4.4, 1), (5.6, 0), (D, 0)); ri = onda(t, (0, 0), (2.7, 0), (2.9, 1), (3.5, .5), (3.8, 0), (D, 0)) * np.sin(H2 * 5.2 * t); pi = onda(t, (0, 0), (2.1, 0), (2.5, 1), (2.9, 0), (D, 0)); m.respira(2.2, 3); m.dobla(1, x=15 + 10 * mi + 1.2 * re + 2.4 * ri); m.cabeza(giro=4 * np.sin(H2 * u) * (1 - mi), alza=3 - 30 * mi - 3 * ri, ladea=-5 * mi); cuelgan(m, asi, (.245, -.245), mece=(.10 * pi, .0), abre=.35, yaw=(20, -22))
    for l, sd in (('l', 1), ('r', -1)): a, d, no = m.muslo(l, .78, .040); m.una(l, a + n3(.030 * sd, .006, -.03), u_(d + n3(-.25 * sd, -.05, 0)), (-.90 * sd, .25, .25), codo=(.85 * sd, -.10, -.35), cierra=.10)
    m.pon('arma', n3(-.50, asi.alto + .035, -.285), giro((.04, .0, -.999), (1, .1, 0))); es = m.listo('trono', cierra=8, rie=2.85); B = Pose(p, es); m = sube(p, asi, B, ('arma', 'r', *B.en('arma'))); se = m.listo('trono_sube', cruje=.60, sienta=.62); return [se, es, baja(p, asi, B, ('arma', 'r')).listo('trono_baja', cae=.32)]
TRONO_ = dict(templario=t_templario, arcanista=t_arcanista, monje=t_monje, alquimista=t_alquimista, cazadora=t_cazadora, berserker=t_berserker)
def todos(p, solo=None):
    O = []
    if solo is None or any(not x.startswith('trono') for x in solo): O += con_tela(p, COMO[p.id](p, BANCO), BANCO)
    if p.id in TRONO_ and (solo is None or any(x.startswith('trono') for x in solo)): O += con_tela(p, TRONO_[p.id](p, TRONO), TRONO)
    return O
