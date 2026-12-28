"""El escarabajo grande de la cueva (acto 2 en 3D, 28 dic 2026): 27 cm, bronce verde que brilla, con el cuerno para arriba. Camina sobre los muertos, vuela cuando lo espantan, cae del techo de espaldas y patalea.
    $PY escarabajo.py ver | clips | exportar | comprobar
Grupos: 1 verde bronce, 2 cobrizo, 3 el cuerno largo del macho. Un solo nivel de malla (unos 900 triángulos).
"""
import sys, math, numpy as np
from scipy.interpolate import PchipInterpolator as Pc
import comun_bestias as cb, marchas as ma, comun_alimanas as al, fauna as fa
from comun_bestias import v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; o = ma.onda; esp = fa.esp
ID = 'escarabajo'; ALTO = .16; VARIANTES = {'verde': [1], 'cobre': [2], 'cornudo': [1, 3]}
C = {k: hexa(v) for k, v in dict(verde='#2f7440', verde2='#8cba4c', mar='#1f8a78', bronce='#a87a30', surco='#0c1a12', cobre='#8a3a1c', cobre2='#e08a3c', vino='#5a1a3a', negro='#14130f', pata='#1d211a', pata2='#5a4a24', panza='#3a2c18', carne='#b0602a', ala='#d9a860', ojo='#ffcf6a').items()}
PATAS = {1: ((.036, .040, .068), (.098, 0, .128)), 2: ((.044, .038, .010), (.130, 0, .010)), 3: ((.040, .038, -.046), (.106, 0, -.118))}; L1, L2 = .060, .074; POLO = v3(.45, 1, 0)
RODILLA = {i: ma.codo(v3(a), v3(c), L1, L2, uni(POLO))[0] for i, (a, c) in PATAS.items()}
B = np.array([0, .16, .36, .56, .76, .92, 1.0]); f_ = lambda *y: Pc(B, np.array(y, float)); Z, H, W, R = f_(.038, .018, -.014, -.048, -.084, -.114, -.128), f_(.083, .096, .1035, .1035, .096, .076, .056), f_(.052, .062, .0675, .0670, .058, .038, .012), f_(.044, .040, .038, .038, .040, .044, .048)
def cupula(b, fi, z, h, w, r, n=2.2): f = math.radians(fi); s_, c_ = math.sin(abs(f)) ** (2 / n), max(0, math.cos(f)) ** (2 / n); return v3(math.copysign(1, f) * w * s_ if fi else 0, r + (h - r) * c_, z)
def esqueleto():
    E = cb.Esqueleto(); E.pon('pelvis', None, (0, .055, -.015)); E.pon('lomo_2', 'pelvis', (0, .058, .036)); E.pon('cabeza', 'lomo_2', (0, .056, .094), fin=(0, .056, .125))
    for l, m in (('l', v3), ('r', esp)): E.pon('elitro_' + l, 'pelvis', m((.012, .080, .034)), fin=m((.03, .08, -.12))); E.pon('ala_' + l, 'pelvis', m((.022, .078, .020)), fin=m((.2, .08, 0)))
    for l, m in (('l', v3), ('r', esp)):
        for i, (a, c) in PATAS.items(): E.pon(f'pata_{l}{i}_1', 'lomo_2' if i == 1 else 'pelvis', m(a)); E.pon(f'pata_{l}{i}_2', f'pata_{l}{i}_1', m(RODILLA[i]), fin=m(c))
    return E.cerrar()
def malla():
    E = esqueleto(); L = []
    def red(P, col, mat, hueso, grupo=0, afuera=None, nombre='casco'):
        P = np.array(P); f, c = P.shape[:2]; V = P.reshape(-1, 3); T = np.array([t for a in range(f - 1) for b in range(c - 1) for t in ((a * c + b, a * c + b + 1, (a + 1) * c + b + 1), (a * c + b, (a + 1) * c + b + 1, (a + 1) * c + b))], np.int32); T = T[np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) > 1e-9]; N = cb.normales_malla(V, T); g = V - (v3(0, .05, -.02) if afuera is None else v3(afuera))
        if (N * g).sum() < 0: T = T[:, ::-1].copy(); N = -N
        L.append(cb.Trozo(V, N, T, np.clip(np.array(col).reshape(-1, 3), 0, 1), mat, *cb.pegado(len(V), E[hueso]), 0, grupo, T2=T, nombre=nombre))
    FI = [0, 9, 24, 40, 58, 76, 92]; M_ = (.20, .38, 0, .035)
    for gru, (a, b, m, bo) in ((1, (C['verde'], C['verde2'], C['mar'], C['bronce'])), (2, (C['cobre'], C['cobre2'], C['vino'], C['bronce']))):
        def tinte(fi, z, j): c = capa(capa(a[None], b, .85 * sua(46, 6, abs(fi)) * sua(-.12, .03, z)), m, .75 * sua(40, 74, abs(fi)))[0]; c = c * (.42 if j % 2 else 1.10); return capa(c[None], bo, .9 * (abs(fi) > 88))[0]
        for l, sg in (('l', 1), ('r', -1)):
            P, K = [], []
            for q in np.linspace(0, 1, 8): P.append([cupula(q, fi, float(Z(q)), float(H(q)) - .0012 * (j % 2), float(W(q)), float(R(q))) * [sg, 1, 1] + v3(.0012 * sg * (fi == 0), 0, 0) for j, fi in enumerate(FI)]); K.append([capa(tinte(fi, float(Z(q)), j)[None], bo, .8 * (q in (0.0, 1.0)))[0] for j, fi in enumerate(FI)])
            red(P, K, M_, 'elitro_' + l, gru, nombre='elitro')
        P, K = [], []
        for z, h, w, r in ((.034, .086, .056, .042), (.050, .094, .0615, .040), (.070, .090, .057, .040), (.086, .078, .044, .042), (.098, .064, .028, .046)): P.append([cupula(0, fi, z, h - .003 * math.exp(-(fi / 12) ** 2), w, r) for fi in (-92, -68, -44, -20, 0, 20, 44, 68, 92)]); K.append([capa(capa(a[None], b, .8 * sua(60, 10, abs(fi))), bo, .9 * (abs(fi) > 88 or z in (.034, .098)))[0] for fi in (-92, -68, -44, -20, 0, 20, 44, 68, 92)])
        red(P, K, M_, 'lomo_2', gru, nombre='peto')
        V, N, T, T2, ix, an = al.manga([(0, .054, .092), (0, .055, .108), (0, .050, .122), (0, .046, .132)], [(.026, .017), (.027, .015), (.022, .009), (.012, .004)], 7, (1, 0, 0), None, 1, .5); L.append(cb.Trozo(V, N, T, capa(tono(len(V), a), bo, .8 * (ix >= 2)), M_, *cb.pegado(len(V), E['cabeza']), 0, gru, T2=T, nombre='cabeza'))
        for g3, pts, rr in ((gru, [(0, .066, .112), (0, .082, .122), (0, .096, .122)], [.0075, .0050, .0025]), (3 if gru == 1 else 0, [(0, .062, .110), (0, .092, .134), (0, .128, .142), (0, .158, .122), (0, .166, .100)], [.0105, .0085, .0065, .0045, .0022])):
            if g3: fa.tubo(E, L, pts, rr, 'cabeza', lambda V, ix: capa(tono(len(V), a), bo, sua(0, 2.2, ix)), g3, 5, M_, .7, 'cuerno')
    P = [[cupula(0, fi, z, h, w, .044) for fi in (-90, -50, 0, 50, 90)] for z, h, w in ((.030, .074, .044), (-.010, .086, .054), (-.055, .086, .053), (-.095, .070, .038), (-.118, .054, .014))]; red(P, [[(C['carne'] if j % 2 else C['panza'])] * 5 for j in range(5)], (.5, 0, .2, .02), 'pelvis', nombre='lomo')      # (lo que se ve cuando abre)
    P = [[v3(x * w, .042 - .024 * (1 - x * x) * k, z) for x in (-1, -.5, 0, .5, 1)] for z, w, k in ((.100, .030, .5), (.060, .052, 1), (.010, .062, 1.1), (-.050, .060, 1.1), (-.095, .042, .9), (-.122, .014, .5))]; red(P, [[C['negro'] if j % 2 else C['panza']] * 5 for j in range(6)], (.45, .1, 0, 0), 'pelvis', afuera=(0, .09, -.02), nombre='panza')
    for l, m, sg in (('l', v3, 1), ('r', esp, -1)):
        fa.bola(E, L, m((.022, .060, .110)), .0065, 'cabeza', C['ojo'], mat=(.12, 0, 0, .28), filas=2, gajos=4, nombre='ojo', parte=1); fa.hoja(E, L, [m(q) for q in ((.016, .054, .124), (.030, .060, .140), (.036, .056, .134))], 'cabeza', tono(3, C['bronce']), nombre='antena')
        c = v3(.022, .078, .020); Q = [m(c + v3(q)) for q in ((0, 0, 0), (.060, .003, .032), (.150, .005, .030), (.215, .0, -.006), (.196, -.004, -.050), (.110, -.004, -.072), (.030, 0, -.046))]; k = np.array([.35, .6, .9, 1.1, 1.0, .85, .6]); fa.hoja(E, L, Q, 'ala_' + l, capa(tono(7, C['ala']), C['negro'], .55 * (1 - k.clip(0, 1))), mat=(.25, 0, .9, .06), nombre='ala')
        for i, (a, c) in PATAS.items():
            a, b, c = m(a), m(RODILLA[i]), m(c); g = .5 if i == 1 else 0; h1, h2 = E[f'pata_{l}{i}_1'], E[f'pata_{l}{i}_2']; fa.tubo(E, L, [a, mez(a, b, .5), b, mez(b, c, .45), mez(b, c, .80), c], [.0100, .0125, .0075, .0082 + .003 * g, .0050, .0020], f'pata_{l}{i}_1', lambda V, ix: capa(tono(len(V), C['pata']), C['pata2'], .8 * np.exp(-((ix - 2) / .7) ** 2) + .3 * (ix == 1)), lados=4, mat=(.35, .2, 0, 0), punta=.4, nombre='pata', pesos=lambda V, ix: (np.tile([h1, h2, 0, 0], (len(V), 1)), np.stack([1 - sua(1.5, 2.5, ix), sua(1.5, 2.5, ix), 0 * ix, 0 * ix], 1)))
            P = [mez(b, c, t) for t in ((.35, .60, .85) if i == 1 else (.45, .75))]; V, N, T, T2, cu, pu = al.puas(P, [uni(uni(c - b) + v3(sg * .9, .5, .6 if i == 1 else -.4)) for _ in P], .019 if i == 1 else .015, .009, None, 1); L.append(cb.Trozo(V, N, T[::2], tono(len(V), C['pata2']), (.4, .2, 0, 0), *cb.pegado(len(V), h2), 0, 0, T2=T[::2], nombre='espuela'))
    return E, L
# ------------------------------------------------------------------ cómo se mueve
AY, AZ = 58, 40
class Bichito(fa.Chico):
    """El de la fauna, con las coyunturas de las patas sueltas mandadas por el cuerpo (panza arriba, a medio camino entre el cuerpo y el piso se daban vuelta en un cuadro)."""
    def posar(s, p):
        E, g, r = s.E, lambda k, d=0.0: float(p.get(k, d)), math.radians; n = len(E); R, O = [None] * n, [None] * n; raiz = v3(g('x'), g('y'), g('z')); ex = {i: v3(g(q + '_x'), g(q + '_y'), g(q + '_z')) for i, q in s.pistas}; s.anotaE.append([(g(q + '_e', 1),) * 3 for _, q in s.escalas]); G = dict(x=rx, y=ry, z=rz); gu = ry(r(g('guinada')))
        for i in range(n):
            f = E.p[i]
            if f < 0: R[i], O[i] = gu @ rx(r(g('cabeceo'))) @ rz(r(g('alabeo'))), E.a[i] + raiz; continue
            if i in s.de and s.de[i][1] > 0: continue
            O[i] = O[f] + R[f] @ (E.a[i] - E.a[f] + ex.get(i, 0)); Q = R[f]
            if i in s.de:
                k, _ = s.de[i]; m = s.P[k]; H = m['c'] + v3(g(k + '_x'), g(k + '_y'), g(k + '_z')); A = O[i]; w = g(k + '_s')
                if w > 0: H = H + (A + Q @ rx(r(g(k + '_a'))) @ (m['c'] - m['a']) * g(k + '_l', 1) - H) * w
                H = H if p.get('hondo') else v3(H[0], max(H[1], .004), H[2]); e = uni(H - A); po = (Q @ m['polo']) * max(w, .5) + (gu @ m['polo']) * (1 - max(w, .5)); po = uni(po - e * (po @ e)); B, H2 = ma.codo(A, H, m['l1'], m['l2'], po); nn = uni(np.cross(B - A, H2 - B)); R[i], R[m['i'][1]], O[m['i'][1]] = ma.marco(B - A, nn) @ m['M1'], ma.marco(H2 - B, nn) @ m['M2'], B; continue
            for q, e in s.su.get(i, ()): Q = Q @ (G[e](r(g(q))) if isinstance(e, str) else al.en_eje(e, r(g(q))))
            R[i] = Q
        s.O, s.R = O, R; s.anota.append([ex[i] for i, _ in s.pistas]); return raiz, np.stack([R[i] if E.p[i] < 0 else R[E.p[i]].T @ R[i] for i in range(n)])
def bicho(E):
    su = [('lomo_2', 'lomo', 'x'), ('lomo_2', 'lomo_y', 'y'), ('cabeza', 'cab', 'x'), ('cabeza', 'cab_y', 'y'), ('cabeza', 'cab_r', 'z')]
    for l, sg in (('l', 1), ('r', -1)): h = v3(sg * math.sin(gr(AY)), 0, -math.cos(gr(AY))); su += [('elitro_' + l, f'e{l}_z', np.cross(h, UP)), ('elitro_' + l, f'e{l}_y', v3(0, -sg, 0)), ('ala_' + l, f'a{l}_z', v3(0, 0, sg)), ('ala_' + l, f'a{l}_y', v3(0, -sg, 0)), ('ala_' + l, f'a{l}_x', 'x')]
    return Bichito(E, {f'{l}{i}': ([f'pata_{l}{i}_1', f'pata_{l}{i}_2'], m(c), m(POLO)) for l, m in (('l', v3), ('r', esp)) for i, (a, c) in PATAS.items()}, su, escalas=[('ala_l', 'wl'), ('ala_r', 'wr')])
TODAS = [l + str(i) for l in 'lr' for i in (1, 2, 3)]
def alas(p, ab=0.0, bate=None, ala=None):
    """ab: los élitros (0 cerrados, 1 abiertos); ala: cuánto de afuera están las de volar; bate: la fase del aletazo."""
    w = ab if ala is None else ala
    for l in 'lr': p.update({f'e{l}_y': AY * ab, f'e{l}_z': AZ * ab, f'w{l}_e': .02 + .98 * w, f'a{l}_z': 14 + (0 if bate is None else 58 * math.sin(PI2 * bate)), f'a{l}_y': 74 * (1 - w) + (0 if bate is None else 10 * math.cos(PI2 * bate)), f'a{l}_x': 0 if bate is None else -20 * math.cos(PI2 * bate)})
    return p
def sueltas(p, w=1.0, a=0.0, l=.8, patea=None):
    for j, k in enumerate(TODAS): p[k + '_s'] = w; p[k + '_a'] = a * (1 if k[1] == '1' else -.4 if k[1] == '2' else -1) + (0 if patea is None else 34 * math.sin(PI2 * (patea * (1 + j % 2) + j * .37))); p[k + '_l'] = l
    return p
F = dict(l1=0.0, r2=.04, l3=.08, r1=.5, l2=.54, r3=.58)
def quieto(f):
    q = PI2 * f; t = (S(.30, .36, f) - S(.52, .58, f)); r = max(0, math.sin(PI2 * 9 * f)) * t; p = dict(y=.0012 * math.sin(2 * q), cab=5 * math.sin(2 * q) + 8 * t, cab_y=16 * (S(.10, .13, f) - S(.24, .27, f)) - 14 * (S(.66, .69, f) - S(.86, .89, f)), lomo=1.5 * math.sin(q)); p.update(l1_x=-.040 * t, l1_z=.004 * t, l1_y=.030 * t + .012 * r); return alas(p, .05 * max(0, math.sin(PI2 * 3 * f)) * (S(.70, .74, f) - S(.90, .94, f)), None, 0)
def anda(f): return fa.pisar(alas(dict(y=.0015 * o(f, .1, 2), alabeo=3 * o(f, .1), guinada=3 * o(f, .3), cab=3 * o(f, .2, 2), cab_y=-3 * o(f, .3)), 0, None, 0), f, F, .56, .090, .016)
def corre(f): return fa.pisar(alas(dict(y=-.004 + .003 * o(f, .1, 2), alabeo=5 * o(f, .1), guinada=5 * o(f, .3), cabeceo=-3, cab=2 * o(f, .2, 2)), .03, None, 0), f, F, .50, .135, .022)
def vuela(f): return sueltas(alas(dict(cabeceo=-26 + 2 * math.sin(PI2 * f), y=.003 * math.sin(PI2 * f - 1), cab=12, hondo=1), 1, f), 1, 20, .82)
def clips(B_):
    L = []; HN = lambda n, dur, f, bucle=False, fps=30, **k: L.append(al.hornear(B_, n, dur, f, bucle, fps, **k)); HN('quieto', 2.6, quieto, True, 20); HN('caminar', .36, anda, True, 30, zancada=.090); HN('correr', .2, corre, True, 40, zancada=.135); HN('volar', 1 / 7.5, vuela, True, 60)
    def despega(t): u = S(.02, .14, t); v = S(.16, .30, t); p = dict(cabeceo=-26 * v + 6 * math.sin(math.pi * min(1, t / .2)), y=-.010 * math.sin(math.pi * min(1, t / .18)), cab=12 * v, hondo=1); return sueltas(alas(p, u * (1 + .15 * math.sin(math.pi * u)), t * 7.5 if t > .12 else 0, S(.09, .17, t)), v, 20, .82)
    HN('despega', .4, despega, ev=dict(suelta=.20))
    def posa(t): v = 1 - S(.10, .24, t); w = 1 - S(.24, .34, t); p = dict(cabeceo=-34 * v, y=-.012 * math.exp(-((t - .27) / .04) ** 2), cab=12 * v, hondo=1); return sueltas(alas(p, 1 - S(.30, .42, t), t * 7.5 if t < .28 else 0, w), v, 20, .82)
    HN('aterriza', .45, posa, ev=dict(toca=.24))
    def cae(f): return sueltas(alas(dict(alabeo=360 * f + 60, cabeceo=24 * math.sin(PI2 * f), guinada=20 * math.sin(PI2 * f + 1), hondo=1), .12 + .10 * math.sin(PI2 * 2 * f), None, .25), 1, 10, .95, f * 2)
    HN('caer', .6, cae, True, 30)
    AB = -.0075
    def golpea(t): b = .055 * max(0, math.sin(math.pi * min(1, max(0, (t - .05) / .20)))) + .014 * max(0, math.sin(math.pi * min(1, max(0, (t - .25) / .12)))); return sueltas(alas(dict(alabeo=180 + 40 * math.exp(-t * 9) * math.sin(t * 22), cabeceo=12 * math.exp(-t * 8), y=AB + b, hondo=1), .30 * math.exp(-t * 9), None, 0), 1, 0, .92, t * 2.4)
    HN('golpea', .5, golpea, ev=dict(toca=.05))
    def volteado(f): q = PI2 * f; return sueltas(alas(dict(alabeo=180 + 13 * math.sin(q), guinada=6 * math.sin(q + 1), cabeceo=5 * math.sin(2 * q), y=AB + .002 * abs(math.sin(q)), cab=14 * math.sin(3 * q), hondo=1), .05 * max(0, math.sin(2 * q)), None, 0), 1, 0, .94, f * 3)
    HN('volteado', 1.2, volteado, True, 24)
    def endereza(t): a = S(.10, .16, t); u = S(.16, .42, t); w = 1 - S(.34, .48, t); return sueltas(alas(dict(alabeo=180 + 180 * u, y=AB * (1 - u) + .105 * math.sin(math.pi * u), cabeceo=-8 * math.sin(math.pi * u), hondo=1), .75 * a * (1 - S(.44, .56, t)), None, 0), w, 6, .92, t * 3 if t < .2 else None)
    HN('endereza', .65, endereza, ev=dict(salta=.16, toca=.42))
    def ataca(t): a = S(0, .14, t) * (1 - S(.16, .24, t)); b = S(.16, .24, t) * (1 - S(.30, .50, t)); return alas(dict(cabeceo=-16 * a + 10 * b, z=-.022 * a + .060 * b, y=.004 * a, lomo=-10 * a + 6 * b, cab=16 * a - 26 * b, hondo=1, l1_y=.030 * a, r1_y=.030 * a), .16 * a, None, 0)
    HN('atacar_1', .5, ataca, ev=dict(golpe=.23))
    def muere(t): u = S(.04, .28, t); k = S(.24, .60, t); p = alas(dict(alabeo=180 * u, y=.075 * math.sin(math.pi * u) + AB * u, cabeceo=10 * math.sin(math.pi * u), hondo=1), .20 * math.exp(-((t - .28) / .06) ** 2) + .05 * k, None, 0); sueltas(p, S(0, .10, t), 0, .92 - .34 * k); [p.__setitem__(q + '_a', 16 * math.exp(-max(0, t - .3) * 6) * math.sin(t * 60 + j)) for j, q in enumerate(TODAS)]; return p
    HN('morir_1', .85, muere, ev=dict(cae=.28)); return L
def ficha(E, K): z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); return dict(id=ID, talla=1.0, alto=ALTO, peso=.05, nota='Fauna: 27 cm (0,6 celdas). Un solo nivel. En volar y caer el cuerpo va centrado a 5,5 cm del origen.', cortes=False, variantes=[dict(n='verde', grupos=[1], peso=6), dict(n='cobre', grupos=[2], peso=3), dict(n='cornudo', grupos=[1, 3], peso=2, talla=1.18, nota='el macho, con el cuerno largo')], eligeVariante='al azar por peso', cadenas=[], luces={}, mira=dict(huesos=dict(cabeza=.5), giroMax=40, alzaMax=20),
    acciones=dict(quieto=ac('quieto', .12), atacar=[ac('atacar_1', .05)], despega=ac('despega', .05, nota='abre, saca las alas y salta (evento suelta, 0,20 s): sigue volar'), volar=ac('volar', .05), aterriza=ac('aterriza', .08, nota='evento toca (0,24 s)'), caer=ac('caer', 0, nota='bucle: el que lo tira lo baja; al tocar, golpea'), golpea=ac('golpea', .02, nota='pega de espaldas y rebota: sigue volteado'), volteado=ac('volteado', .06), endereza=ac('endereza', .05, nota='abre los élitros y se da vuelta (salta 0,16, toca 0,42)'), morir=[ac('morir_1', .04, queda=True)]), marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=1.0), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=1.0)], mezclaMarchas=.06)
HUESOS = ['pelvis', 'lomo_2', 'cabeza', 'elitro_l', 'ala_r', 'pata_l1_2', 'pata_r3_2']; CLIPS = ['quieto', 'caminar', 'correr', 'volar', 'despega', 'aterriza', 'caer', 'golpea', 'volteado', 'endereza', 'atacar_1', 'morir_1']
def exportar(E, L): K = clips(bicho(E)); d = ficha(E, {k['n']: k for k in K}); al.guarda(f'{cb.SALIDA}/{ID}.c3d', ID, ALTO, cb.juntar(L), E, K, extra=dict(cadenas=[], variantesDe=d['variantes'], peso=d['peso'], mira=d['mira']), alias=dict(huir='correr', comer='quieto')); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, CLIPS, .05, perdona=('no mira a +Z',))
def aire(L):
    for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L if p.nombre not in ('ala',)] + [(p.V, p.N, p.T) for p in L if p.nombre == 'ala'], .006, .10)): p.ao = np.clip(.45 + .55 * ao, 0, 1)
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, .05, perdona=('no mira a +Z',)) else 1)
    E, L = malla(); P = fa.ver(L, ID, None, variantes=VARIANTES); cb.LUCES.setdefault('desierto', dict(dir=[((-.62, .74, .30), (3.9, 3.35, 2.45)), ((.70, .45, .55), (.22, .30, .46))], pun=[], cielo=(.40, .50, .66), suelo=(.42, .32, .19), expo=.92, borde=.35, fondo=(.33, .24, .13)))
    if 'ver' in sys.argv: cb.guardar(cb.pegar([cb.foto(P, az, el, 1700, (560, 400), (0, .05, 0), 2, lu, grupos=VARIANTES[g]) for g, az, el, lu in (('cornudo', 45, 26, 'desierto'), ('cobre', 120, 34, 'taller'), ('verde', 0, 55, 'desierto'), ('cornudo', 90, 10, 'taller'))], 2), cb.TMP + '/esca_ver.png')
    if 'clips' in sys.argv:
        G = []
        for k in clips(bicho(E)): m = len(k['q']) - 1; n = 10; G.append(al.tira(P, E, k, [int(round(i * m / (n if k['bucle'] else n - 1))) for i in range(n)], az=50, el=24, ppm=520, tam=(200, 130), centro=(0, .07, 0), col=n, grupos=[1, 3], luz='desierto'))
        cb.guardar(np.concatenate(G), cb.TMP + '/esca_clips.png')
    if 'exportar' in sys.argv: aire(L); sys.exit(0 if exportar(E, L) else 1)
