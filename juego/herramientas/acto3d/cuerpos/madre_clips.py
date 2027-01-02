"""Los movimientos de la Madre Ciénaga. Cada uno es una lista de momentos: lo que no se dice queda como venía. Las manos se dicen por dónde van (muñeca, hacia dónde los dedos, hacia dónde la palma), en metros desde el medio de ella, las dos del lado izquierdo (la derecha se espeja), y los brazos doblan solos.
El juego no usa el reloj de estos clips: los recorre con el de cada ataque (madre_viva.ts). Los segundos de acá son los de la pelea (jefe_madre.ts): el tambor pega en 1,3, 2,05 y 2,8, el barro sale de la boca en 0,36, los huevos en 1,0 y el abrazo de la nana se cierra en 3,2."""
import math, numpy as np
import comun_bestias as cb, comun_alimanas as al
from comun_bestias import v3, uni, rx, ry, rz, gr
from scipy.interpolate import PchipInterpolator
import madre_cienaga as M
FPS = 24; J = M.J
# ------------------------------------------------------------------ dónde van las manos: (muñeca, dedos, palma, cuánto cierra, hacia dónde el codo)
def mano(p, f, q, c=8.0, o=(.9, -.1, -.5)): f = uni(v3(f)); q = v3(q); return np.r_[v3(p), f, uni(q - f * (q @ f)), c, uni(v3(o))]
PISO = mano((1.74, .17, .92), (-.12, -.05, .99), (0, -1, -.05), 4); PISO_A = mano((1.66, .17, 1.12), (-.20, -.05, .97), (0, -1, -.05), 6); REPOSA = mano((.80, 2.30, .66), (-.74, -.30, .60), (-.12, -.90, -.42), 16, (1, .05, -.25)); ACUNA = mano((1.10, 1.20, .70), (-.55, -.20, .80), (-.84, .10, -.53), 22, (1, .0, -.5)); ALTA = mano((1.00, 2.92, 1.25), (-.30, .90, .30), (-.15, -.30, -.94), 10, (1, .25, .1)); ALTA2 = mano((1.06, 3.16, 1.10), (-.28, .92, .10), (-.15, -.20, -.96), 14, (1, .35, .0))
PEGA = mano((.47, 1.40, 1.40), (-.80, .58, -.14), (0, -.25, -.97), -6, (1, .1, .2)); REBOTA = mano((.86, 2.10, 1.62), (-.52, .80, .28), (-.10, -.25, -.96), 8, (1, .2, .1)); ABRE = mano((2.10, 1.62, 1.50), (.10, .12, .98), (-.55, .82, -.04), 12, (.8, -.5, -.3)); ABRE2 = mano((2.02, 1.90, 1.62), (-.12, .30, .94), (-.60, .76, -.18), 20, (.8, -.5, -.3)); ABRAZA = mano((.62, 1.28, 2.02), (-.98, -.05, .10), (.05, -.10, -.99), 34, (1, .1, .3)); ABRAZA2 = mano((.50, 1.05, 1.86), (-.98, -.12, -.12), (.05, -.10, -.99), 44, (1, .1, .3))
RASGA = mano((.26, 1.52, 1.56), (-.42, -.20, -.88), (.90, .0, -.43), 46, (1, .2, .2)); RASGA2 = mano((.92, 1.56, 1.44), (-.40, -.16, -.90), (.90, .0, -.43), 58, (1, .2, .0)); SUYA = mano((-.30, 2.26, .78), (-.74, .62, -.26), (-.12, -.25, -.96), 24, (1, -.5, .45)); SUYA2 = mano((-.12, 1.94, .98), (-.94, .25, -.22), (.0, -.15, -.99), 26, (1, -.4, .5)); AGARRA = mano((1.02, 1.62, .98), (-.52, .22, .82), (-.86, .0, -.52), 48, (1, .1, -.4)); PUNO = mano((1.60, .22, 1.06), (-.20, -.35, .92), (0, -.94, -.35), 62); CAIDA = mano((1.30, .17, 1.50), (-.45, -.06, .88), (0, -1, -.05), 14); CARA = mano((.62, 3.20, .92), (-.55, .80, -.15), (-.35, -.35, -.87), 18, (1, -.3, .2))
ABAJO = mano((.60, .66, 1.66), (-.93, .16, .32), (-.10, .62, -.78), 26, (1, -.35, .15)); ENCIMA = mano((-.70, 2.02, 1.40), (.60, -.30, .56), (.34, -.50, -.80), 20, (1, .05, .1)); ENCIMA2 = mano((-.58, 1.80, 1.56), (.72, -.34, .44), (.30, -.34, -.89), 18, (1, .0, .15)); CIERRA = mano((.66, 1.92, 1.42), (-.84, .30, .12), (-.10, -.22, -.97), 30, (1, .05, .1))
CERO = dict(px=0., py=0., pz=0., tx=0., ty=0., tz=0., vx=0., vy=0., vz=0., nx=0., ny=0., nz=0., q=0., p=.28, ce=0., ox=0., oy=0., hl=0., hr=0., pe=0., l=REPOSA, r=PISO)
BASE = dict(CERO, tx=1., tz=-2.5, nx=-9., nz=-8., ny=3., ce=2.5)
def eje(k, a): k = uni(v3(k)); a = gr(a); c, s = math.cos(a), math.sin(a); K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + s * K + (1 - c) * K @ K
def curva(K, n, dur, bucle=False, menea=None):
    """De los momentos a los cuadros."""
    est = dict(BASE); T, S = [], []
    for t, d in K: est = dict(est, **d); T.append(t); S.append(est)
    if bucle: assert T[0] == 0; T.append(dur); S.append(S[0])
    t = np.linspace(0, dur, n); O = {}
    for k in BASE:
        Y = np.array([np.atleast_1d(s[k]) for s in S], float)
        if len(T) == 1 or np.ptp(Y, axis=0).max() < 1e-9: O[k] = np.tile(Y[0], (n, 1)); continue
        if bucle and len(T) > 2: X_ = np.r_[np.array(T[:-1]) - dur, T, np.array(T[1:]) + dur]; Y_ = np.concatenate([Y[:-1], Y, Y[1:]])
        else: X_, Y_ = np.array(T, float), Y
        u, i = np.unique(X_, return_index=True); O[k] = PchipInterpolator(u, Y_[i], extrapolate=False)(np.clip(t, u[0], u[-1]))
    for k, f in (menea or {}).items(): O[k] = O[k] + np.asarray(f(t)).reshape(n, -1)
    return t, O
def marco(f, p): f = uni(f); p = uni(p - f * (p @ f)); return np.stack([f, p, np.cross(f, p)], 1)
def dos(E, S, W, L1, L2, o):
    """El codo: a qué distancia da, y para qué lado se sale."""
    d = W - S; l = min(np.linalg.norm(d), (L1 + L2) * .9992); u = d / max(np.linalg.norm(d), 1e-9); a = (L1 * L1 - L2 * L2 + l * l) / (2 * l); h = math.sqrt(max(0, L1 * L1 - a * a)); n = uni(o - u * (o @ u)); return S + u * a + n * h, S + u * l
def cuadro(E, o, i):
    """Los giros de un cuadro (matrices), armados desde arriba."""
    g = lambda k: float(o[k][i][0]); n = len(E); Q = np.tile(np.eye(3), (n, 1, 1)); ix = lambda h: E[h]; A = E.A; raiz = v3(g('px'), g('py'), g('pz')); T = [g('tx'), g('ty'), g('tz')]
    gira = lambda x, y, z: ry(gr(y)) @ rx(gr(x)) @ rz(gr(z))
    for h, k in (('pelvis', .16), ('spine_01', .24), ('spine_02', .30), ('spine_03', .30)): Q[ix(h)] = gira(T[0] * k, T[1] * k, T[2] * k)
    Q[ix('vientre')] = gira(g('vx'), g('vy'), g('vz')); Q[ix('neck_01')] = gira(g('nx') * .42, g('ny') * .42, g('nz') * .42); Q[ix('Head')] = gira(g('nx') * .58, g('ny') * .58, g('nz') * .58); Q[ix('quijada')] = rx(gr(g('q')))
    for l, s in (('l', 1), ('r', -1)): Q[ix(f'parpado_{l}')] = rx(gr(float(np.clip(g('p'), -.25, 1)) * 31)); Q[ix(f'ojo_{l}')] = ry(gr(g('ox'))) @ rx(gr(g('oy') + 6 * g('p'))); Q[ix(f'ceja_{l}')] = rx(gr(-g('ce'))) @ rz(gr(-s * g('ce') * .5)); Q[ix(f'clavicle_{l}')] = rz(gr(s * g('h' + l)))
    R, P = np.empty((n, 3, 3)), np.empty((n, 3)); pa = E.P
    def baja(j):
        if pa[j] < 0: R[j], P[j] = Q[j], A[j]
        else: R[j] = R[pa[j]] @ Q[j]; P[j] = P[pa[j]] + R[pa[j]] @ (A[j] - A[pa[j]] + (raiz if E.n[j] == 'pelvis' else 0))
    for j in range(n):
        nm = E.n[j]; l = nm[-1] if nm.startswith(('upperarm', 'lowerarm', 'hand')) else ''
        if nm.startswith('upperarm'):
            s = 1 if l == 'l' else -1; m = o[l][i]; E3 = np.array([s, 1, 1.]); W = m[:3] * E3; f = m[3:6] * E3; p = m[6:9] * E3; po = m[10:13] * E3; a, b, c = ix(f'upperarm_{l}'), ix(f'lowerarm_{l}'), ix(f'hand_{l}'); baja(a); L1, L2 = np.linalg.norm(A[b] - A[a]), np.linalg.norm(A[c] - A[b]); co, W = dos(E, P[a], W, L1, L2, uni(po)); d1, d2 = uni(A[b] - A[a]), uni(A[c] - A[b]); nr = uni(np.cross(d1, d2)); nn = uni(np.cross(co - P[a], W - co))
            Ra = np.stack([uni(co - P[a]), nn, np.cross(uni(co - P[a]), nn)], 1) @ np.stack([d1, nr, np.cross(d1, nr)], 1).T; Rb = np.stack([uni(W - co), nn, np.cross(uni(W - co), nn)], 1) @ np.stack([d2, nr, np.cross(d2, nr)], 1).T; Rc = marco(f, p) @ marco(M.FM * E3, M.PM * E3).T
            k = uni(np.cross(f, p)); Q[a] = R[pa[a]].T @ Ra; Q[b] = Ra.T @ Rb; Q[c] = Rb.T @ Rc; ej = uni(np.cross(M.FM * E3, M.PM * E3)); cu = m[9]
            for d in range(1, 6): z = cu * (1.0 if d < 5 else .45) * (1 + .10 * math.sin(d * 2.0)); Q[ix(f'dedo_{l}{d}_1')] = eje(ej, z * .8 + (2 if d < 5 else 0)); Q[ix(f'dedo_{l}{d}_2')] = eje(ej, z * 1.1 + 5)
        if nm.startswith('pelo') and nm.endswith('_1'):
            fr = nm[5] == 'f'; tx, tz = T[0], T[2]; gi = ry(gr(T[1] * .95)) @ rx(gr(tx * (.50 if tx > 0 else .92) if fr else tx * (.92 if tx > 0 else .10))) @ rz(gr(tz * .6 + g('pe') * (1 if fr else .6))); Q[j] = R[pa[j]].T @ gi
        elif nm.startswith('pelo'): Q[j] = rz(gr(g('pe') * .35)) @ rx(gr(1.5 * math.sin(i * .11 + hash(nm[5:7]) % 7)) * 0)
        baja(j)
    return raiz, Q, R, P
def hornea(E, nombre, K, dur, bucle=False, ev=None, menea=None):
    n = int(round(dur * FPS)) + 1; t, o = curva(K, n, dur, bucle, menea); ra, q = [], []
    for i in range(n): r, Q, _, _ = cuadro(E, o, i); ra.append(r); q.append(cb.q_de(Q))
    return dict(n=nombre, dur=dur, fps=FPS, bucle=bucle, ev=ev or {}, raiz=np.array(ra), q=np.array(q))
def clips(E):
    S = lambda a, f, d, fa=0.: (lambda t: a * np.sin(t * math.pi * 2 * f / d + fa)); M6 = lambda i, a, f, d, fa=0.: (lambda t: np.eye(13)[i][None] * (a * np.sin(t * math.pi * 2 * f / d + fa))[:, None]); L = []
    def y(*fs): return lambda t: sum(f(t) for f in fs)
    h = lambda *a, **k: L.append(hornea(E, *a, **k))
    # de siempre: respira entera. La derecha la sostiene, la izquierda descansa en el vientre y sube con él
    h('quieto', [(0, {})], 4.8, True, None, dict(tx=S(-1.5, 1, 4.8), hl=S(2.6, 1, 4.8, .3), hr=S(2.2, 1, 4.8, .1), nx=S(1.6, 1, 4.8, 2.0), nz=S(1.5, 1, 4.8, 1.0), tz=S(.7, 1, 4.8, .5), vx=S(1.2, 1, 4.8, .6), ce=S(.8, 1, 4.8), l=y(M6(1, .035, 1, 4.8, .3), M6(2, .03, 1, 4.8, .3)), pe=S(.9, 1, 4.8, 1.4)))
    h('quieto_2', [(0, {}), (1.5, dict(nx=24, ny=9, nz=-12, tx=6, p=.58, oy=8, r=PISO)), (2.6, dict(l=mano((.55, 1.98, 1.14), (-.80, -.22, .30), (-.05, -.55, -.83), 14, (1, .1, 0)))), (3.6, dict(l=mano((.78, 1.70, 1.20), (-.84, -.10, .18), (-.15, -.28, -.95), 16, (1, .1, 0)), nz=-5)), (4.6, dict(l=mano((.52, 2.04, 1.10), (-.80, -.22, .30), (-.05, -.55, -.83), 14, (1, .1, 0)), nz=-13)), (5.7, dict(nx=8, ny=4, nz=-7, tx=3, p=.34, oy=0, l=REPOSA)), (6.6, dict(BASE))], 6.8, False, None, dict(hl=S(2, 1, 3.4), hr=S(2, 1, 3.4)))
    h('dormida', [(0, dict(tx=11, nx=31, nz=-15, ny=6, p=1.0, l=REPOSA, r=mano((.98, 1.36, .84), (-.60, -.10, .78), (-.82, .10, -.56), 20, (1, .0, -.4)), ce=1.))], 6.0, True, None, dict(tx=S(-1.8, 1, 6), hl=S(3.2, 1, 6, .3), hr=S(3.0, 1, 6, .2), nx=S(2.2, 1, 6, 1.8), l=M6(1, .04, 1, 6, .3), r=M6(1, .02, 1, 6, .3), pe=S(.6, 1, 6, 1)))
    h('despertar', [(0, dict(tx=11, nx=31, nz=-15, ny=6, p=1.0, l=REPOSA, r=mano((.98, 1.36, .84), (-.60, -.10, .78), (-.82, .10, -.56), 20, (1, .0, -.4)), ce=1.)), (.7, dict(tx=14, hl=5, hr=5)), (1.5, dict(tx=-5, nx=2, nz=-4, ny=0, hl=8, hr=8, p=.9)), (2.0, dict(nx=-9, p=.12, ce=6, q=4)), (2.7, dict(tx=-2, nx=-4, hl=0, hr=0, r=PISO, q=2)), (3.3, dict(nx=8, nz=-10, p=.20, q=0)), (3.9, dict(BASE))], 4.0, False, dict(abre=1.9))
    h('alerta', [(0, {}), (.35, dict(tx=8, nx=-5, nz=3, p=.0, ce=6, q=3)), (.95, dict(tx=7, nx=-3, nz=9, p=.05, ce=5, q=1)), (1.5, dict(BASE))], 1.5)
    # el tambor: los hombros lo dicen. Suben las dos, se quedan arriba lo que dura el aire que toma, y caen justo
    al_ = [(0, {}), (.30, dict(l=mano((1.05, 2.45, 1.15), (-.5, .5, .6), (-.1, -.6, -.7), 10, (1, .2, 0)), r=mano((1.30, 2.10, 1.25), (-.4, .5, .7), (-.1, -.6, -.7), 10, (1, .1, 0)), hl=10, hr=10, tx=-3, nx=4, p=.15)), (.62, dict(l=ALTA, r=ALTA, hl=21, hr=21, tx=-8, nx=-4, nz=-3, p=.05, ce=5)), (1.08, dict(l=ALTA2, r=ALTA2, hl=27, hr=27, tx=-11, nx=-9, nz=0, p=.0, q=5)), (1.30, dict(l=PEGA, r=PEGA, hl=-4, hr=-4, tx=10, nx=15, vx=5, p=.5, q=0))]
    gol = lambda t, f: [(t + .10, dict(l=PEGA, r=PEGA, tx=11, vx=-3)), (t + .36, dict(l=REBOTA, r=REBOTA, hl=15, hr=15, tx=-4, nx=2, vx=1, p=.1)), (t + .52, dict(l=ALTA, r=ALTA, hl=22, hr=22, tx=-7, nx=-3)), (t + .75, dict(l=PEGA, r=PEGA, hl=-4, hr=-4, tx=10 + f, nx=15, vx=5, p=.5))]
    fin = lambda t: [(t + .12, dict(l=PEGA, r=PEGA, tx=12, vx=-3)), (t + .55, dict(l=mano((.72, 1.85, 1.22), (-.8, .1, .3), (-.1, -.5, -.85), 16, (1, .1, 0)), r=mano((1.25, .95, 1.35), (-.3, -.1, .95), (-.2, -.9, -.3), 14), hl=0, hr=0, tx=6, nx=12, vx=0, p=.4)), (t + 1.15, dict(BASE))]
    h('tambor_2', al_ + gol(1.30, 1) + fin(2.05), 3.2, False, dict(golpe=1.30, golpe2=2.05)); h('tambor_3', al_ + gol(1.30, 1) + gol(2.05, 2) + fin(2.80), 3.95, False, dict(golpe=1.30, golpe2=2.05, golpe3=2.80))
    h('escupir', [(0, {}), (.20, dict(tx=-9, nx=-14, nz=-2, hl=10, hr=10, p=.5, q=3, ce=5)), (.30, dict(tx=-8, nx=-15, q=6)), (.38, dict(tx=11, nx=-8, q=26, hl=-3, hr=-3, p=.1)), (.55, dict(tx=12, nx=-3, q=20)), (.85, dict(tx=7, nx=5, q=5)), (1.4, dict(BASE))], 1.4, False, dict(suelta=.36))
    # la puesta: se agarra el vientre, se dobla, aprieta la boca y después la abre
    h('puesta', [(0, {}), (.26, dict(l=AGARRA, r=AGARRA, tx=6, nx=6, hl=8, hr=8, p=.7, ce=8, q=0)), (.55, dict(tx=15, nx=-14, nz=-9, ny=-6, hl=14, hr=14, py=-.05, vx=8, p=1.0, ce=12, q=5)), (.90, dict(tx=18, nx=-21, nz=-12, hl=17, hr=17, py=-.08, vx=12, q=19)), (1.05, dict(tx=12, nx=-16, hl=6, hr=6, vx=-4, q=23, py=-.02)), (1.45, dict(tx=10, nx=17, nz=-10, ny=0, hl=0, hr=0, vx=0, py=0, q=6, p=.85, ce=7)), (2.1, dict(BASE, p=.5))], 2.1, False, dict(suelta=1.0))
    # la nana: abre los brazos, cierra los ojos y se mece. Al final los abre, y abraza
    me = lambda t: np.interp(t, [0, .6, 2.75, 3.05], [0, 1, 1, 0]); me6 = lambda i, a, fa=0.: (lambda t: np.eye(13)[i][None] * (a * me(t) * np.sin(t * math.pi * 2 / 1.55 + fa))[:, None]); ms = lambda a, fa=0., f=1.: (lambda t: a * me(t) * np.sin(t * math.pi * 2 * f / 1.55 + fa))
    h('nana', [(0, {}), (.55, dict(l=ABRE, r=ABRE, tx=-5, nx=-6, nz=0, ny=0, p=1.0, ce=5, hl=4, hr=4, q=6)), (2.70, dict(l=ABRE2, r=ABRE2, tx=-9, nx=-8, hl=8, hr=8, q=8)), (3.02, dict(l=mano((1.95, 2.0, 1.85), (-.55, .2, .8), (-.75, .25, -.6), 26, (1, -.1, -.2)), r=mano((1.95, 2.0, 1.85), (-.55, .2, .8), (-.75, .25, -.6), 26, (1, -.1, -.2)), tx=-7, nx=-10, p=-.2, ce=9, q=16)), (3.20, dict(l=ABRAZA, r=ABRAZA, tx=17, nx=-2, hl=-6, hr=-6, q=24)), (3.34, dict(l=ABRAZA2, r=ABRAZA2, tx=22, nx=7, q=4, p=.3)), (3.80, dict(tx=20, nx=14, q=2, p=.5, ce=3))], 3.9, False, dict(golpe=3.2), dict(tz=ms(7), nz=ms(5, -.5), tx=ms(1.5, 1, 2), pe=ms(5, -1.1), q=lambda t: me(t) * (-5 + 8 * np.maximum(0, np.sin(t * math.pi * 2 / 1.55 * 1.5 - .6)) ** .6 + 1.2 * np.sin(t * 11)), l=y(me6(1, .16), me6(0, .07, .6)), r=y(me6(1, -.16), me6(0, .07, .6)), vz=ms(4, -.6)))
    h('rendida', [(0, dict(l=CAIDA, r=CAIDA, tx=19, nx=25, nz=7, ny=-5, p=.72, ce=6, q=9, hl=-2, hr=-2))], 2.0, True, None, dict(tx=S(-2.6, 1, 2), hl=S(4, 1, 2, .3), hr=S(4, 1, 2, .2), nx=S(3.5, 1, 2, 1.7), q=S(3.5, 1, 2, .6), vx=S(2, 1, 2)))
    # las fases
    h('fase_2', [(0, {}), (.40, dict(l=ALTA, r=ALTA, hl=22, hr=22, tx=-9, nx=-8, p=.0, ce=7, q=6)), (.62, dict(l=ALTA2, r=ALTA2, tx=-11, q=10)), (.78, dict(l=PEGA, r=PEGA, hl=-5, hr=-5, tx=13, nx=12, q=2)), (1.05, dict(l=REBOTA, r=REBOTA, hl=16, hr=16, tx=-5, nx=-4)), (1.28, dict(l=PEGA, r=PEGA, hl=-5, hr=-5, tx=14, nx=10)), (1.62, dict(l=ABRE, r=ABRE, hl=8, hr=8, tx=-10, nx=-16, q=22, p=.1, ce=9)), (2.05, dict(tx=-8, nx=-12, q=14)), (2.7, dict(BASE))], 2.7, False, dict(golpe=.78, rompe=1.28))
    h('fase_3', [(0, {}), (.45, dict(l=RASGA, r=RASGA, tx=10, nx=20, nz=0, ny=0, p=.5, ce=6, hl=6, hr=6)), (.72, dict(tx=14, nx=14, hl=12, hr=12, q=4, p=.9, ce=12)), (1.35, dict(l=RASGA2, r=RASGA2, tx=-4, nx=-18, q=20, p=1.0, hl=10, hr=10)), (1.70, dict(l=ABRE, r=ABRE, tx=-11, nx=-20, q=27, p=.0, ce=10)), (2.15, dict(tx=-8, nx=-10, q=14)), (2.9, dict(BASE, q=4, p=.05, ce=5))], 2.9, False, dict(abre=.72, abierta=1.45))
    for n, s, x in (('herido_f', 1, -1), ('herido_b', -1, 1)): h(n, [(0, {}), (.10, dict(tx=9 * x, tz=5 * s, nx=-9, nz=9 * s, hl=9, hr=4, p=.85, ce=9, q=8)), (.24, dict(tx=5 * x, nx=2, q=3)), (.50, dict(BASE))], .50)
    h('aturdido', [(0, dict(l=CAIDA, r=PISO_A, tx=13, nx=16, nz=-16, ny=0, p=.66, ce=4, q=7)), (1.2, dict(nz=13, ny=8, nx=20, tz=4))], 2.4, True, None, dict(hl=S(3, 1, 2.4), hr=S(3, 1, 2.4, .5)))
    # el aguante: se encoge, cruza los brazos delante y aprieta. Se queda ahí mientras le dure (madre_viva.ts)
    h('cierra', [(0, {}), (.14, dict(tx=7, nx=8, hl=12, hr=12, p=.5, ce=7, l=mano((1.0, 2.0, 1.25), (-.8, .4, .3), (-.1, -.3, -.95), 22), r=mano((1.0, 2.0, 1.25), (-.8, .4, .3), (-.1, -.3, -.95), 22))), (.34, dict(tx=13, nx=14, nz=-6, hl=17, hr=17, vx=-3, p=.92, ce=12, q=2, l=CIERRA, r=CIERRA)), (.60, dict(tx=12, nx=13))], .6)
    # se recoge, como quien abraza a uno que se durmió: una mano lo sostiene de abajo, la otra lo tapa, la mejilla se le va para el costado y la cara queda a la vista. Lo acuna cada vez más despacio. La derecha se espeja, así que sus números van al revés
    ES = lambda m: m * np.r_[-1, 1, 1, -1, 1, 1, -1, 1, 1, 1, 1, 1, 1]; ss = lambda t: np.interp(t, [0, 3.1, 3.9, 6.6, 8.4], [0, 0, 1, .55, 0]); fa = lambda t: np.interp(t, [0, 3.1, 5.2, 7.6, 9], [0, 0, 6.28, 12.0, 13.6]); AR = ES(ENCIMA); AR2 = ES(ENCIMA2)
    h('morir_1', [(0, {}), (.26, dict(tx=-9, nx=-15, nz=4, q=19, p=.0, ce=11, hl=15, hr=15, l=mano((1.45, 2.1, 1.35), (-.1, .75, .65), (-.3, -.3, -.9), 24), r=mano((1.55, 1.7, 1.35), (-.1, .6, .8), (-.3, -.3, -.9), 24))), (.85, dict(tx=-4, nx=-7, nz=2, q=10, hl=9, hr=9, p=.05, ce=9, l=mano((1.30, 1.55, 1.75), (-.35, .30, .88), (-.55, .55, -.5), 18), r=mano((1.25, 1.80, 1.70), (-.35, .35, .85), (-.5, .2, -.75), 18))),
        (1.75, dict(tx=7, nx=14, ny=0, nz=-4, q=3, p=.42, ce=6, hl=5, hr=5, l=mano((.95, .95, 1.80), (-.80, .20, .50), (-.20, .55, -.78), 22), r=ES(mano((-.95, 2.05, 1.48), (.55, -.05, .70), (.40, -.35, -.85), 18)))), (2.7, dict(tx=12, nx=13, ny=4, nz=2, q=1, p=.55, ce=4, hl=3, hr=3, l=ABAJO, r=AR)), (3.8, dict(tx=13, nx=-5, ny=13, nz=17, q=0, p=.62, ce=3, r=AR2)), (5.4, dict(tx=14, nx=-8, ny=15, nz=20, p=.80, ce=1.5, r=AR)), (6.8, dict(tx=14.5, nx=-9, ny=16, nz=21, p=1.0, ce=.5, hl=1, hr=1, r=AR2)), (9.0, dict(tx=15, nx=-8, ny=16, nz=22, hl=-3, hr=-3, ce=0))], 9.0, False, dict(cae=2.7, quieta=8.4), dict(tz=lambda t: 3.0 * ss(t) * np.sin(fa(t)), nz=lambda t: 2.2 * ss(t) * np.sin(fa(t) - .5), pe=lambda t: 2.0 * ss(t) * np.sin(fa(t) - 1.0), q=lambda t: 1.5 * np.exp(-((t - 4.6) / .5) ** 2)))
    return L
def mira(E, L, args):
    """Una fila por clip. `n=6` cuadros, `az=20`, `pp=46` (los puntos por metro del juego son 49,5), `g=1,2` los grupos."""
    K = {k['n']: k for k in clips(E)}; v = lambda k, d: next((a[len(k) + 1:] for a in args if a.startswith(k + '=')), d); cu = [a for a in args if a in K] or [k for k in K if 'todos' in args]; P = cb.juntar(L); n, az, pp = int(v('n', 6)), float(v('az', 20)), float(v('pp', 46)); g = [int(x) for x in v('g', '2').split(',') if x]; F = []; C0 = {}
    for c in cu:
        k = K[c]; m = len(k['q']); ts = [float(x) for x in v('t', '').split(',') if x]; ii = [min(m - 1, int(round(t * FPS))) for t in ts] if ts else [int(round(i * (m - 1) / (n if k['bucle'] else n - 1))) for i in range(n)]
        for i in ii: Q = cb.m_de(k['q'][i]) if k['q'][i].ndim == 1 else np.array([cb.m_de(q) for q in k['q'][i]]); O, R = arma(E, k['raiz'][i], Q); V, N = cb.deformar(E, P.V, P.N, P.H, P.W, O, R); F.append(cb.foto(P, az, 30, pp, (int(pp * 5.1), int(pp * 5.0)), (0, 2.05, .2), 1, v('luz', 'cueva'), V=V, N=N, grupos=g))
    cb.guardar(cb.pegar(F, len(ii)), v('sal', f'{cb.TMP}/madre_clips.png')); print({c: (k['dur'], len(k['q'])) for c, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
def arma(E, raiz, Q):
    n = len(E); R = np.empty((n, 3, 3)); O = np.empty((n, 3))
    for i in range(n):
        p = E.p[i]
        if p < 0: R[i], O[i] = Q[i], E.A[i]
        else: R[i] = R[p] @ Q[i]; O[i] = O[p] + R[p] @ (E.A[i] - E.A[p] + (raiz if E.n[i] == 'pelvis' else 0))
    return O, R
def exportar(E, L, args):
    import tejedora_gente as TG
    K = clips(E); z = np.concatenate([p.zona for p in L]); cad = [dict(huesos=[f'pelo_{k}_{i}' for i in range(1, 5)], rigidez=r, peso=1.0, viento=.25, freno=.35) for k, r in (('fl', 20), ('fr', 20), ('gl', 17), ('gr', 17), ('b1', 15), ('b2', 15), ('b3', 15))]; lz = {}
    d = dict(id=M.ID, talla=1.0, alto=M.ALTO, peso=9.0, nota='La Madre Ciénaga, la del Vientre. Una sola. No camina: el juego la recorre con el reloj de cada ataque (madre_viva.ts), que también le planta las manos, le da materia (madre_glsl.ts) y le abre el vientre.', cortes=False, notaCortes='al morir corre morir_1 entero', variantes=[dict(n='madre', grupos=[1, 2], peso=1, talla=1.0, unica=True)], cadenas=cad, luces=lz, mira=dict(huesos={'neck_01': .0}, giroMax=1, alzaMax=1),
        acciones=dict(quieto=dict(clip='quieto', mezcla=.3), espera=[dict(clip='quieto_2', mezcla=.4, cada=[12, 24], veces=[1, 1])], alerta=dict(clip='alerta', mezcla=.15), atacar=[dict(clip='tambor_2', mezcla=.1), dict(clip='tambor_3', mezcla=.1)], lanzar=dict(clip='escupir', mezcla=.08), dormir=dict(clip='dormida', mezcla=0., sale='despertar'), despertar=dict(clip='despertar', mezcla=0.), herido=dict(frente=dict(clip='herido_f', mezcla=.05), espalda=dict(clip='herido_b', mezcla=.05)), aturdido=dict(clip='aturdido', mezcla=.2), morir=[dict(clip='morir_1', mezcla=.12, queda=True)]))
    ru = f'{cb.SALIDA}/{M.ID}.c3d'; al.guarda(ru, M.ID, M.ALTO, cb.juntar(L), E, K, extra=dict(cadenas=cad, peso=d['peso'], mira=d['mira'], luces=lz)); TG.zonas(ru, z); cb.escribir_ficha(M.ID, d)
