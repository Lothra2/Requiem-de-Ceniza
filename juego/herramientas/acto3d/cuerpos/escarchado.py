"""El escarchado (2 ene 2027): el enemigo de todo el acto 4. Eran los pastores de la misma gente del Fortín, trescientos inviernos antes: la misma lana, la misma guarda, la trenza con su plomo. Se perdieron buscando a sus hijos y los siguen buscando.
No es un muerto azul: es una persona que se congeló haciendo algo, y lo sigue haciendo. Tres siluetas que no se parecen:
  1 el que llama    de pie, las dos manos haciendo bocina. La bufanda y el pelo quedaron volando para un lado; la escarcha le creció para el otro
  2 la que abraza   vencida hacia adelante debajo de una manta, los brazos cerrados alrededor de un hueco. Donde estuvo el niño no hay escarcha: cuando abre los brazos para agarrarte se le ve en el pecho, del tamaño de un niño, la lana con su color
  3 el que gatea    la mano adelante, tanteando
La costra de hielo y nieve va en sus propios huesos: al morir se le cae, y lo que queda es un hombre cansado que se sienta.

    $PY escarchado.py gris | armar | clips | tira clip:f:rumbo:grupo,...      (gris: las tres siluetas sin pintar, sobre la nieve)"""
import os, sys, math, pickle, traceback
import numpy as np
from helados import *
def persona():
    p = G.Persona('escarchado', alto=1.78, kc=1.17, km=1.28, hombros=1.04, semilla=81); p.cuelgan = {}; p.aprieta = True; huesos_costra(p); return p
# ---------------------------------------------------------------- las tres posturas: las mismas funciones las usa el taller (un cuadro) y los movimientos (escarchado_clips.py)
def fija(m, l, P, g, codo, con, w=1.0): return m.lleva(l, [(0, P, g), (99, P, g)], codo=codo, con=con, w=w)
def boca(p): return CA.marco(C.Carne(p.esq, p.base, p.e), p.kc)[0]((0, -.056, .084))
def bocina(m, w=1.0, abre=.016, baja=0.0, lados='lr'):
    """Las manos a los lados de la boca, los codos afuera. Van con la cabeza."""
    b = boca(m.p); e = m.p.e; va = None
    if np.ndim(abre): va = np.asarray(abre, float); bocina(m, w, .016, baja, lados); abre = max(float(va.max()), 1e-6); w = va / abre
    for l in lados: s = 1 if l == 'l' else -1; fija(m, l, b + n3(s * (.088 + abre), -.094 - baja, -.006) * e, ((-.20 * s, .36, .90), (.12 * s, .90, -.38)), (.80 * s, -.62, .16), 'Head', w)
    return m
def llama(m, w=1.0, pisa=True, x=0, y=0, z=0, cab=(0, 0, 0), abre=.016, manos=True):
    e = m.p.e; m.baja(.012 * e * w); m.dobla(1, x=-4 * w + x, y=7 * w + y, z=-3 * w + z); m.cabeza(-5 * w + cab[0], 13 * w + cab[1], 3 * w + cab[2])
    if pisa: m.pisa_en(l=[(0, .135 * e, .085 * e, 20)], r=[(0, -.130 * e, -.095 * e, -28)])
    return bocina(m, w, abre) if manos else m
def brazos_abraza(m, w=1.0, abre=0.0, lados='lr'):
    """Cerrados alrededor de un hueco del tamaño de un niño. `abre`: de a poco se sueltan."""
    e = m.p.e; a = np.broadcast_to(np.asarray(abre, float), (m.n,)).mean()
    for l, q, g, co in (('l', (-.030, 1.170, .325), ((-.88, .12, -.46), (.05, .96, .22)), (.92, -.42, .28)), ('r', (.055, 1.035, .345), ((.93, .16, -.33), (-.02, .96, .25)), (-.92, -.55, .30))):
        if l in lados: fija(m, l, n3(*q) * e, g, co, 'spine_03', w)
    return m
def abraza(m, w=1.0, pisa=True, x=0, y=0, z=0, cab=(0, 0, 0), manos=True):
    e = m.p.e; m.baja(.085 * e * w, .030 * e * w); m.gira('pelvis', X_, 8 * w); m.dobla(1, x=23 * w + x, y=-7 * w + y, z=5 * w + z); m.cabeza(13 * w + cab[0], -3 * w + cab[1], 17 * w + cab[2])
    if pisa: m.pisa_en(l=[(0, .120 * e, .075 * e, 6)], r=[(0, -.115 * e, -.070 * e, -12)])
    return brazos_abraza(m, w) if manos else m
GA = dict(y=.395, z=-.06, l=(.150, -.215), r=(-.135, -.735), ml=(.215, .815), mr=(-.215, .560))           # el que gatea, en metros de una persona de 1,83: la cadera, los pies que arrastra y las dos manos (x, z)
def patas(m, l=None, r=None, al=0.0, ar=0.0):
    """Los pies del que gatea: el empeine en la nieve, las rodillas abajo."""
    e = m.p.e; b = m.p.base
    for s, q, al_, po in (('l', l or GA['l'], al, (.25, -.35, 1)), ('r', r or GA['r'], ar, (-.18, -1, .30))): x, z = (np.broadcast_to(np.asarray(v, float), (m.n,)) for v in q); m.alcanza((f'thigh_{s}', f'calf_{s}', f'foot_{s}'), np.stack([x, .078 + np.asarray(al_) + 0 * x, z], 1) * e, po); m.orienta(f'foot_{s}', cu.pie_plano(b, s, -8 if s == 'l' else 14, 162))
    m.puestos = True
def palmas(m, l=None, r=None, al=0.0, ar=0.0, w=1.0):
    """Las palmas en la nieve."""
    e = m.p.e
    for s, q, a_, sd in (('l', l or GA['ml'], al, 1), ('r', r or GA['mr'], ar, -1)): x, z = (np.broadcast_to(np.asarray(v, float), (m.n,)) for v in q); a_ = np.broadcast_to(np.asarray(a_, float), (m.n,)); m.mano(s, np.stack([x, .060 + a_, z], 1) * e, (.75 * sd, .30, -.55), w); m.orienta(f'hand_{s}', punto_mano((-.10 * sd, -.20, .97), (-1.0 * sd, .10, -.05)), w)
def gatea(m, w=1.0, pisa=True, x=0, y=0, cab=(0, 0, 0), manos=True, sube=0.0, va=0.0, pe=74):
    e = m.p.e; h = m.T0[0][1] / e; m.corre(0, -(h - GA['y'] - np.asarray(sube)) * e, (GA['z'] + np.asarray(va)) * e); m.gira('pelvis', X_, pe); m.dobla(1, x=7 + x, y=6 + y); m.cabeza(10 + cab[0], 66 + cab[1], -7 + cab[2])
    if pisa: patas(m)
    if manos: palmas(m)
    return m
# ---------------------------------------------------------------- lo que comparten las tres ropas
TAL = [('pelvis', .88, -.002, .172, 1.16), ('spine_01', 1.05, .010, .166, 1.12), ('spine_02', 1.20, .008, .178, 1.18), ('spine_03', 1.335, -.012, .180, 1.40), ('spine_03', 1.440, -.046, .140, 1.62)]
def sayo(P, tonos, s0, g=1.0, r=(.082, .072, .066, .066), hasta=.95, meta=860, corta=None, bolsa=.0, **k):
    """El tronco y las dos mangas, cada uno por su lado: de una sola pieza, la manga cruzada sobre el pecho se le pega y al abrir los brazos se estira como un chicle."""
    tr = lambda c: (R.talle(c, TAL, gordo=g), R.hombros(c, .084 * g, x=.158)); ma = lambda c, s: R.manga(c, s, r, hasta=hasta, bolsa=bolsa, vuelta=.0125); f_ = lambda c: (tr(c), ma(c, 1), ma(c, -1))
    V, W, c = P.prenda('sayo', tr, tonos, s0, h=.0066, pliega=lambda c: [(P.w('pelvis', (0, .90, 0)), P.w('spine_03', (0, 1.36, 0)), .22, .0075, .070, .8)], meta=int(meta * .42), pesos=['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'clavicle_l', 'clavicle_r'], ceniza=0, M=MLA, corta=corta, piso=.38, **k); viste(P, 1, s0); Vs, Ws = [V], [W]
    for l, s in (('l', 1), ('r', -1)): v_, w_, _ = P.prenda(f'manga_{l}', lambda c, s=s: ma(c, s), tonos, s0 + 2, h=.0062, pliega=lambda c, s=s: [q for i, q in enumerate(R.tramos_manga(c, .070, .0075, .046)) if (i < 2) == (s == 1)], meta=int(meta * .29), pesos=['spine_03', f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}'], ceniza=0, M=MLA, parte=2 if l == 'l' else 4, piso=.42); viste(P, 1, s0 + 2); Vs.append(v_); Ws.append(w_)
    n = max(w.shape[1] for w in Ws); return np.concatenate(Vs), np.concatenate([np.pad(w, ((0, 0), (0, n - w.shape[1]))) for w in Ws]), f_
def pesa_falda(P, y0, y1, k=.34):
    """La falda tiesa: casi todo cadera, y abajo un poco de cada muslo."""
    def fn(V): q = k * sm(y0, y1, V[:, 1]); l = sm(-.06, .06, V[:, 0] - P.J('pelvis')[0]); return P.tabla(len(V), pelvis=1 - q, thigh_l=q * l, thigh_r=q * (1 - l))
    return fn
def manos(P, k_puntas=.9, **k):
    for l in 'lr': P.mano(l, CERA, meta=210, seca=.62, gordo=1.06, manga=-.060, ceniza=0, piso=.62, **k); m = P.L[-1]; m.fina = 1.5; i = P.esq.i[f'hand_{l}']; a = (m.V - P.Tp[i]) @ qmat(P.Qp[i])[:, 1]; m.C, m.M = piel_helada(m.V, m.N, m.C, P.s0 + 9, k_puntas * sm(.095, .180, a / P.km * 1.2))
def cabeza(P, s0=0, meta=(700, 270), **q):
    o = P.cara(CERA, meta=meta, **{**dict(iris=(.70, .79, .84), ojo=1.10, hundido=1.20, parpado=.06, pomulo=1.16, hueco=.30, ceniza=0, rubor=.5, ojera=1.5), **q}); loc = o[3]
    P.L[-2].fina = 1.5
    for m in P.L[-2:]: y = loc(m.V); ojo = np.exp(-(((np.abs(y[:, 0]) - .0325) / .020) ** 2 + ((y[:, 1] + .004) / .014) ** 2) ** 2); na = np.exp(-((y[:, 0] / .016) ** 2 + ((y[:, 1] + .026) / .016) ** 2)) * (y[:, 2] > .07); K, MM = piel_helada(m.V, m.N, m.C, P.s0 + s0, .75 * na); m.C = mez(K, m.C, ojo); m.M = MM * (1 - ojo[:, None]) + n3(.10, 0, .1, 0)[[0, 1, 2, 1]] * ojo[:, None] if False else MM
    return o
def cubre(P, nombre='sayo', base=None):
    m = next(q for q in P.L if q.nombre == nombre); return m
# ---------------------------------------------------------------- 1. el que llama
def uno(p):
    P = en_postura(p, llama); e = P.e; w = P.w; xc = P.J('spine_02')[0]; h, RH, kk, loc = cabeza(P, 1, abre=1.05, ceno=.8, barba=.5, barba_c=(.42, .38, .33), ceja=(.50, .46, .40), cuello=1.05)
    manos(P, .45); V0, W0, fs = sayo(P, VERDE_H, 30); R.piernas(P, tuple(x * .82 for x in GRIS_H), BOTA_H, 80, cana=.56, ancho=1.16, g=1.10, gb=1.16, meta=460, arruga=.0095, barro=BOTA_H[2], corta=lambda V, tg: .55 * P.e - V[:, 1]); viste(P, 1, 80, f=.6, nieve=.7, piso=.045)
    b = P.masa(); fs(b); [R.calza(b, q, 1.16, ancho=1.16) for q in (1, -1)]; cb = P.masa(); R.talle(cb, TAL); cdb = campo_de(cb); y0 = w('spine_01', (0, 1.045, 0))[1]; X, u, v, d = R.molde_falda(P, cdb, y0, .400 * e, .150, 9, .030, 84, 24, .012, dado=4)
    t = helada(P, 'falda', X, d, True, np.where(v < .04, 1.0, 0), b, VERDE_H, 34, pesa_falda(P, y0, .40 * e), viento=(12, 0, -2.5), off=.016, meta=640, rompe=(.12, .028), borde=30.0); greca(P, 'guarda', t, .050, .052, CRUDO[0], VERDE_H[2], 'rombo', n=15, liviana=.34); viste(P, 1, 36, f=.8)
    cf = P.masa(); fs(cf); faja(P, campo_de(cf), 1.035, .075, CRUDO, V0, W0, 90, vueltas=3, off=.012, meta=190, fina=1.0); viste(P, 1, 90, f=.5, nieve=.4)
    for l, q in (('l', 1), ('r', -1)): A = np.linspace(0, 2 * math.pi, 11)[:-1]; Pp = [P.c.m('lowerarm', (math.cos(a) * .070, .935, math.sin(a) * .070), q) for a in A]; ce = P.c.m('lowerarm', (0, .93, 0), q); vellon(P, f'puno_{l}', Pp, [u_(x - ce) for x in Pp], lambda V, l=l: P.tabla(len(V), **{f'lowerarm_{l}': 1.0}), .034, .0225, cada=2, dado=4 + q, cae_=.2, rollos=((0, 10, .0165, True),)); viste(P, 1, 92, f=.6)
    # la esclavina con la capucha echada para atrás, y la bufanda que se heló volando
    bb = P.masa(); fs(bb); X, u, v, d = R.molde_manto(P, w('neck_01', (0, 1.515, 0))[1], .080, ([0, 90, 180], [.20, .28, .40]), .72, 26, 30, 7, .012, 56, 18, campo=campo_de(bb), off=.018); cose = tieso(P, R.cose_de(P, V0, W0, 10), .8)
    helada(P, 'esclavina', X, d, False, np.where(v < .07, 1.0, 0), bb, GRIS_H, 50, cose, viento=(9, 0, -3), off=.018, meta=330, rompe=(.10, .022))
    c = P.masa(); c.huevo(w('spine_03', (.012, 1.480, -.135)), n3(.118, .082, .070) * e, c.giro_w('spine_03'), k=.04); c.huevo(w('spine_03', (.030, 1.405, -.165)), n3(.070, .070, .046) * e, c.giro_w('spine_03'), k=.05); c.tubo([w('neck_01', (math.sin(a) * .098, 1.500 + .030 * math.cos(a + .5), -.030 + math.cos(a) * .092)) for a in np.linspace(.55, 2 * math.pi - .55, 15)], .0270 * e, k=.02); V, N, T, tg = c.malla(.0070); K = manto(V, N, T, *GRIS_H, P.s0 + 52, 3, .6, .5)[0]; P.mete('capucha', V, N, T, K, MLA, P.carne_pesos(V, c, ['spine_03', 'neck_01']), 210, 0, piso=.40); viste(P, 1, 52)
    ny = w('neck_01', (0, 1.535, -.010)); c = P.masa(); c.tubo([ny + n3(math.sin(a) * .086, .008 * math.sin(3 * a), .012 + math.cos(a) * .088) * e for a in np.linspace(0, 2 * math.pi, 19)], .0300 * e, k=.01); V, N, T, tg = c.malla(.0066); K = manto(V, N, T, *OCRE_H, P.s0 + 54, 3, .6, .5)[0]; P.mete('bufanda', V, N, T, K, MLA, P.cabeza_pesos(V), 200, 0, piso=.42); viste(P, 1, 54)
    nu, nv = 27, 7; s_, q_ = R.rejilla(nu, nv); L = .66; cen = lambda s: np.stack([.066 + s * L * .95, -.026 + .062 * np.sin(s * 8.6 + .2) * sm(0, .35, s) - .060 * s ** 1.5, -.050 + .070 * np.sin(s * 7.0 + 1.5) * sm(0, .4, s) - .020 * s], 1); gi = lambda s: .35 + 1.15 * np.sin(s * 7.8 + .6); an = lambda s: np.stack([0 * s, np.cos(gi(s)), np.sin(gi(s))], 1); w_ = .062 * (1 - .18 * s_); cu___ = (q_ * 2 - 1); X = ny + (cen(s_) + an(s_) * (cu___ * w_)[:, None] + np.stack([0 * s_, -np.sin(gi(s_)), np.cos(gi(s_))], 1) * (.016 * (1 - cu___ ** 2) * np.sin(s_ * 11))[:, None]) * e
    T1 = C.caras(nu, nv)[1]; N1 = C.normales_de(X, T1); K1 = np.tile(OCRE_H[0] * .92, (len(X), 1)) * (1 + .10 * np.sin(s_ * 130) + .10 * rn(X, 30, 7003, 2))[:, None]; K1 = mez(K1, OCRE_H[2], .55 * (np.abs((s_ * 11) % 1 - .5) < .14) * (s_ > .55)); K1 = mez(K1, ESCAR, .70 * sm(.15, .75, np.abs(N1[:, 1]) + .35 * rn(X, 24, 7004, 2)) * sm(.1, .5, s_)); fr = s_ + .030 * np.sin(q_ * 44) + .02 * np.sin(q_ * 17); V, T, N, K = C.recorta(X, T1, .975 - fr, N1, K1); P.mete('bufanda_cola', V, u_(N), T, K, MLA, 'neck_01', 250, 0, piso=.50)
    g2 = np.random.default_rng(12); v_, t_, k_, n_ = [], [], [], []; X3 = X.reshape(nu, nv, 3)
    for a_, i in enumerate((4, 7, 10, 12, 15, 18, 20, 23, 25)): bo = X3[i][X3[i][:, 1].argmin()] + n3(0, .004, 0); L_ = (.028 + .085 * g2.random() ** 1.3) * (1.25 if a_ % 3 == 1 else .8); r_ = .0070 + .0035 * g2.random(); d = u_(n3(.18, -1, .02)); o = 8 * a_; pt = [bo + n3(math.cos(x) * r_, .004, math.sin(x) * r_) for x in (0, 2.1, 4.2)] + [bo + d * L_ * .45 + n3(math.cos(x + .4) * r_ * .62, 0, math.sin(x + .4) * r_ * .62) for x in (0, 2.1, 4.2)] + [bo + d * L_, bo]; v_ += pt; t_ += [q for j in range(3) for q in ((o + j, o + 3 + (j + 1) % 3, o + (j + 1) % 3), (o + j, o + 3 + j, o + 3 + (j + 1) % 3), (o + 3 + j, o + 6, o + 3 + (j + 1) % 3))]; k_ += [ESCAR] * 3 + [c3(.660, .795, .870)] * 3 + [c3(.760, .880, .940), ESCAR]; n_ += [u_((x - bo) * [1, 0, 1] + n3(0, .05, 0)) for x in pt]
    P.mete('caramba', np.array(v_), np.array(n_), np.array(t_, np.int32), np.array(k_), (.10, 0, .72, 0), 'neck_01', 9999, 0, liviana=.4, piso=.75)
    # el pelo y la barba, tiesos, para el lado de la bufanda
    g = np.random.default_rng(5); c = P.masa(); c.huevo(h((0, .046, -.022)), n3(.0785, .0695, .0965) * kk, RH, k=.02); c.huevo(h((0, .020, .100)), n3(.056, .070, .046) * kk, RH, k=.012, op=QUITA); MEC = []
    for pu, ra in (((.205, .150, -.010), ((-.040, .108, .030), (.006, .118, .004), (.030, .104, .040), (.044, .092, -.006))), ((.250, .096, -.050), ((-.020, .112, -.046), (.030, .104, -.050), (.058, .076, -.036), (.070, .050, -.004))), ((.215, .034, -.085), ((.020, .070, -.098), (.060, .046, -.070), (.076, .018, -.030))), ((.168, .078, .066), ((-.046, .084, .066), (-.008, .100, .070), (.034, .088, .066), (.060, .060, .046))), ((.150, -.040, -.090), ((-.010, .010, -.112), (.040, .000, -.092), (.070, -.022, -.046))), ((.125, .128, -.110), ((-.052, .070, -.070), (-.034, .092, -.030), (-.012, .078, -.100)))):
        pu = n3(*pu) + g.normal(0, .008, 3)
        for r0 in ra: r0 = n3(*r0); nr = u_(r0 - n3(0, .030, -.022)); m1 = r0 + nr * .020 + (pu - r0) * .30 + n3(0, .012, 0); m2 = r0 + (pu - r0) * .68 + n3(0, .020 + .010 * g.random(), .006 * g.normal()); q = curva(np.array([r0 - nr * .010, m1, m2, pu + g.normal(0, .004, 3)]), 7); rr = np.interp(np.linspace(0, 1, 7), [0, .18, .55, 1], [.0165, .0185, .0115, .0026]); MEC.append((np.array([h(x) for x in q]), rr)); c.tubo(MEC[-1][0], rr * kk, k=.009)
    for x, L in ((-.045, .078), (-.018, .104), (.010, .118), (.036, .100), (.056, .074)): q = curva(np.array([(x, -.090, .060), (x + .018, -.104 - L * .30, .078), (x + .060 + L * .25, -.100 - L * .62, .074), (x + .105 + L * .45, -.092 - L * .80, .060)]), 7); rr = np.interp(np.linspace(0, 1, 7), [0, .2, .6, 1], [.0150, .0165, .0100, .0024]); MEC.append((np.array([h(y_) for y_ in q]), rr)); c.tubo(MEC[-1][0], rr * kk, k=.009)
    V, N, T, tg = c.malla(.0046); D_ = np.stack([np.linalg.norm(V[:, None] - m_, axis=2).min(1) for m_, _ in MEC], 1); j_ = D_.argmin(1); u = np.array([np.linalg.norm(MEC[j][0] - v, axis=1).argmin() / 6 for j, v in zip(j_, V)]); u = np.where(D_.min(1) < .030, u, 0); pe = manto(V, N, T, c3(.318, .245, .182), c3(.500, .405, .310), c3(.120, .086, .062), P.s0 + 60, 3, .8, .9)[0]; pe = pe * (1 - .30 * sm(.3, -.5, np.sin(j_ * 2.1 + u * 3)))[:, None]; hi_ = sm(.52, .96, u + .07 * rn(V, 40, 7001, 2)); K = mez(pe, ESCAR * .95, .55 * sm(.28, .70, u) * sm(-.3, .5, rn(V, 30, 7002, 2))); K = mez(K, c3(.640, .780, .860), hi_); K = mez(K, ESCAR, .50 * sm(.35, .8, (N * VIENTO).sum(1)) * (1 - hi_)); P.mete('pelo', V, N, T, K, np.stack([.66 - .54 * hi_, 0 * hi_, .12 + .62 * hi_, 0 * hi_], 1), P.cabeza_pesos(V), 760, 1, piso=.36, fina=1.5)
    montes(P, 1, fs, h, kk, RH); S = next(m for m in P.L if m.nombre == 'sayo'); manda(P, 'costra_hom', S.V, S.N, sm(w('spine_03', (0, 1.20, 0))[1], w('spine_03', (0, 1.40, 0))[1], S.V[:, 1])); return P
def montes(P, n, fs, h, kk, RH, extra=None):
    """La nieve con espesor encima de cada uno, y la cencellada del lado del viento."""
    e, w = P.e, P.w; S = next(m for m in P.L if m.nombre == 'sayo')
    if n == 1:
        def pon(c): [c.huevo(w('clavicle', (x, y, z), s), n3(a, b, d) * e, k=.02) for s, x, y, z, a, b, d in ((-1, .130, 1.510, -.045, .088, .036, .072), (-1, .060, 1.530, -.070, .060, .034, .062), (1, .135, 1.505, -.055, .074, .028, .060))]; c.huevo(w('spine_03', (0, 1.520, -.150)), n3(.120, .040, .060) * e, k=.03)
        nevada(P, 'nieve_hom', 'costra_hom', pon, lambda c: (R.talle(c, TAL), R.hombros(c, .070, x=.158)), 90, meta=230); nevada(P, 'nieve_cab', 'costra_cab', lambda c: (c.huevo(h((-.056, .096, -.046)), n3(.040, .030, .048) * kk, RH, k=.02), c.huevo(h((-.080, .048, -.034)), n3(.026, .040, .040) * kk, RH, k=.02)), lambda c: c.huevo(h((0, .052, -.020)), n3(.0740, .0640, .0920) * kk, RH), 92, meta=110)
    plumas(P, 'cenc_hom', 'costra_hom', S.V, S.N, None, 20, (.050, .150), .017, 1, .050, sm(w('spine_03', (0, 1.24, 0))[1], w('spine_03', (0, 1.42, 0))[1], S.V[:, 1]) * (np.linalg.norm(S.V - P.J('lowerarm_r'), axis=1) > .20)); plumas(P, 'cenc_bd', 'costra_bd', S.V, S.N, None, 16, (.045, .140), .016, 2, .046, sm(.24, .14, np.linalg.norm(S.V - P.J('lowerarm_r'), axis=1)))
# ---------------------------------------------------------------- 2. la que abraza
def dos(p):
    P = en_postura(p, abraza); e = P.e; w = P.w; h, RH, kk, loc = cabeza(P, 2, ancho=.92, quijada=.84, menton=.86, nariz=.90, pomulo=1.08, ceno=.55, abre=.25, parpado=.14, labio=1.1, cuello=.92, ceja=(.36, .30, .25), ceja_g=.7); manos(P)
    Rt = P.c.giro_w('spine_02'); o_ = w('spine_02', (0, 1.20, 0))
    V0, W0, fs = sayo(P, AZUL_H, 130, r=(.076, .066, .062, .064), meta=980); m = next(q for q in P.L if q.nombre == 'sayo'); m.C = mez(m.C, ESCAR * 1.02, .78 * sm(.02, .09, ((m.V - o_) @ Rt / e)[:, 2]))
    # donde estuvo el niño no cayó escarcha. No es un dibujo: es la falta de algo. Toda la pechera es costra blanca, y ahí se hunde un pelo y se ve la lana del vestido; el borde se pierde de a poco, con unos cristales más gordos en la orilla (lo que se junta contra algo tibio)
    ct = P.masa(); R.talle(ct, TAL); R.hombros(ct, .084, x=.158); cam = campo_de(ct); nx, ny = 19, 23; gx, gy = np.meshgrid(np.linspace(-.172, .172, nx), np.linspace(.262, -.262, ny)); X = np.stack([gx.ravel(), gy.ravel(), np.full(nx * ny, .34)], 1); z = X[:, 2].copy()
    for _ in range(80): d = cam(o_ + (np.c_[X[:, :2], z] * e) @ Rt.T)[0]; z = np.where(d > .0060, z - np.clip(d / e, .0012, .03) * .8, z); z = np.maximum(z, .020)
    X[:, 2] = z; q1, q2, q3 = rn(X, 15, P.s0 + 9001, 2), rn(X, 42, P.s0 + 9002, 2), np.random.default_rng(9003).random(len(X)) - .5; ca_ = np.hypot((X[:, 0] + .020) / .076, (X[:, 1] - .140) / .080); cu__ = np.maximum(np.abs(X[:, 0] + .006) / (.108 + .016 * sm(.02, -.10, X[:, 1])), np.abs(X[:, 1] + .085) / .150); k = sm(1.34, .74, np.minimum(ca_, cu__) + .17 * q1 + .09 * q2); orilla = sm(1, .92, np.maximum(np.abs(gx.ravel()) / .172, np.abs(gy.ravel()) / .262))
    N0 = P.masa() and cam(o_ + (X * e) @ Rt.T)[1]; V = o_ + (X * e) @ Rt.T + N0 * (((.0105 + .0040 * q1) * (1 - k) - .0035 * k) * (.25 + .75 * orilla))[:, None]; T = C.caras(ny, nx)[1]; N = C.normales_de(V, T); N = N * np.sign((N @ Rt[:, 2]).mean()); lana = c3(.205, .232, .262); Kl = np.tile(lana, (len(V), 1)) * (1 + .10 * q2 + .10 * q3)[:, None]; Kl = mez(Kl, CRUDO[2] * 1.15, .55 * (np.abs(((X[:, 1] + .030) % .090) - .045) < .009)); Kh = mez(np.tile(c3(.835, .868, .905), (len(V), 1)), c3(.930, .945, .965), .7 * sm(-.3, .4, q1 + q3)); Kh = Kh * (1 + .05 * q3)[:, None]; kk_ = np.clip(k + .22 * q3 * (k > .02) * (k < .98), 0, 1); K = mez(Kh, Kl, kk_)
    P.mete('pechera', V, u_(N), T, K, np.stack([.80 + .13 * k, 0 * k, .30 * (1 - k) + .10 * k, 0 * k], 1), P.carne_pesos(V, ct, ['spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r']), 640, 0, liviana=.34, color=.008, borde=8.0, piso=.55)
    og = np.where((k > .16) & (k < .55) & (orilla > .6))[0]; rg = np.random.default_rng(9004); og = og[np.argsort(-(rg.random(len(og)) + .5 * (X[og, 0] < 0)))]; el = []
    for i in og:
        if len(el) < 15 and all(np.linalg.norm(X[i] - X[j]) > .030 for j in el): el.append(i)
    v_, t_, n_, k_ = [], [], [], []
    for a_, i in enumerate(el): L = .012 + .030 * rg.random() ** 1.6; w_ = .0075 + .006 * rg.random(); d = u_(N[i] + Rt @ n3(*rg.normal(0, .5, 2), .2)); s1 = u_(np.cross(d, n3(.3, .9, .2))); s2 = np.cross(d, s1); b0 = V[i] - d * .004; pt = [b0 + (s1 * math.cos(x) + s2 * math.sin(x)) * w_ for x in (0, 1.57, 3.14, 4.71)] + [b0 + d * L * .62 + (s1 * math.cos(x + .5) + s2 * math.sin(x + .5)) * w_ * .72 for x in (0, 1.57, 3.14, 4.71)] + [b0 + d * L]; o = 9 * a_; v_ += pt; t_ += [(o + j, o + (j + 1) % 4, o + 4 + (j + 1) % 4) for j in range(4)] + [(o + j, o + 4 + (j + 1) % 4, o + 4 + j) for j in range(4)] + [(o + 4 + j, o + 4 + (j + 1) % 4, o + 8) for j in range(4)]; n_ += [u_(x - b0 - d * .2 * L) for x in pt]; k_ += [ESCAR * .92] * 4 + [NEVADA * .98] * 4 + [NEVADA]
    v_ = np.array(v_); P.mete('cristales', v_, np.array(n_), np.array(t_, np.int32), np.array(k_), (.30, 0, .60, 0), P.carne_pesos(v_, ct, ['spine_01', 'spine_02', 'spine_03']), 9999, 0, liviana=.3, piso=.7)
    c = P.masa(); c.huevo(h((0, .050, -.018)), n3(.0800, .0700, .0960) * kk, RH, k=.01); c.huevo(h((0, .030, .096)), n3(.052, .070, .050) * kk, RH, k=.010, op=QUITA)
    for s_ in (1, -1): c.tubo([h((s_ * x, y_, z_)) for x, y_, z_ in ((.004, .112, .058), (.040, .092, .068), (.068, .046, .050), (.078, -.010, .030), (.070, -.070, .020))], np.array([.014, .018, .020, .018, .014]) * kk, k=.008)
    V, N, T, tg = c.malla(.0054); pe = (c3(.300, .225, .165), c3(.470, .370, .285), c3(.120, .084, .060)); P.mete('pelo', V, N, T, manto(V, N, T, *pe, P.s0 + 120, 3, .8, .9)[0], (.62, 0, .14, 0), P.cabeza_pesos(V), 220, 1, piso=.40); viste(P, 1, 120, f=.35, nieve=.2)
    for s_ in (1, -1): q0 = h((s_ * .068, -.072, .022)); q2 = w('spine_03', (s_ * .132, 1.315, .105)); q1 = (q0 + q2) / 2 + Rt[:, 2] * .035 * e; Pz = curva(np.array([q0, q1, q2, q2 + n3(.012, -.085, .010) * e]), 9); v, n_, t_, uv = C.tubo_malla(Pz, .0165 * e * np.linspace(1, .72, 9), 5, .22, 9); k_ = sm(.1, .5, uv[:, 0]) if uv.ndim > 1 else 0; W = P.cabeza_pesos(v); P.mete(f'trenza_{s_}', v, n_, t_, mez(pe[0], pe[1], .5 + .5 * np.sin(np.arange(len(v)) * 1.9)), (.66, 0, .1, 0), W, 9999, 1, liviana=.5, piso=.45); viste(P, 1, 121, f=.4, nieve=.0); P.suma(f'plomo_{s_}', plomo(1.25), P.cabeza_pesos, Pz[-1], liviana=.5) if False else None
    R.piernas(P, tuple(x * .82 for x in GRIS_H), BOTA_H, 180, cana=.52, ancho=1.1, g=1.04, gb=1.10, meta=300, arruga=.008, barro=BOTA_H[2], corta=lambda V, tg: .42 * P.e - V[:, 1]); viste(P, 1, 180, f=.6, nieve=.7, piso=.045)
    b = P.masa(); fs(b); [R.calza(b, q, 1.16, ancho=1.16) for q in (1, -1)]; cb = P.masa(); R.talle(cb, TAL); y0 = w('spine_01', (0, 1.040, 0))[1]; X, u, v, d = R.molde_falda(P, campo_de(cb), y0, .205 * e, .165, 10, .026, 84, 26, .012, dado=7)
    t = helada(P, 'falda', X, d, True, np.where(v < .04, 1.0, 0), b, AZUL_H, 134, pesa_falda(P, y0, .22 * e, .42), viento=(7.5, 0, -2), off=.016, meta=560, rompe=(.12, .030), piso=.30, borde=30.0)
    # la manta: desde la coronilla, por encima de los brazos, abierta adelante
    bb = P.masa(); fs(bb); bb.huevo(h((0, .030, -.014)), n3(.090, .110, .112) * kk, RH, k=.05); bb.cap(w('neck_01', (0, 1.50, -.03)), h((0, -.02, -.02)), .080 * e, .085 * e, k=.06); top = h((0, .150, -.030)); zc = top[2]; X, u, v, d = R.molde_manto(P, top[1] + .004, .018, ([0, 60, 110, 180], [.74, .84, .98, 1.02]), .56, 80, 84, 7, .014, 84, 34, z0=zc, x0=top[0], campo=campo_de(bb), off=.020, cae_=.0); cose = tieso(P, R.cose_de(P, V0, W0, 14), .10); hi = w('neck_01', (0, 1.545, 0))[1]
    def pesa(V): k = sm(hi - .045, hi + .030, V[:, 1])[:, None]; W = cose(V); W = np.pad(W, ((0, 0), (0, max(0, P.nb - W.shape[1])))); return P.tabla(len(V), Head=1.0) * k + W * (1 - k)
    t = helada(P, 'manta', X, d, False, np.where(v < .045, 1.0, 0), bb, MORA_H, 150, pesa, viento=(4.2, 0, -2.0), cuadros=46, off=.022, meta=980, rompe=(.13, .030), borde=30.0, arrugas=.0055); greca(P, 'guarda', t, .045, .060, CRUDO[0], MORA_H[2], 'diente', n=17, liviana=.34, u0=.03, u1=.97); viste(P, 1, 152, f=.8)
    S = next(q for q in P.L if q.nombre == 'manta'); ys = w('spine_03', (0, 1.36, 0))[1]
    def pon(c): [c.huevo(w('spine_03', (x, y, z)), n3(a, b, d) * e, P.c.giro_w('spine_02'), k=.03) for x, y, z, a, b, d in ((.0, 1.440, -.150, .190, .100, .052), (-.085, 1.340, -.170, .120, .120, .040), (.090, 1.300, -.172, .100, .100, .036), (-.150, 1.475, -.070, .088, .060, .060))]
    nevada(P, 'nieve_hom', 'costra_hom', pon, lambda c: (R.talle(c, TAL, gordo=1.06), R.hombros(c, .088, x=.158)), 190, meta=260); nevada(P, 'nieve_cab', 'costra_cab', lambda c: [c.huevo(h(q), np.asarray(r) * kk, RH, k=.03) for q, r in (((-.050, .112, -.070), (.052, .040, .058)), ((-.082, .060, -.050), (.034, .050, .046)), ((-.020, .128, -.100), (.044, .030, .040)))], lambda c: c.huevo(h((0, .030, -.014)), n3(.098, .118, .120) * kk, RH), 192, meta=100)
    plumas(P, 'cenc_hom', 'costra_hom', S.V, S.N, None, 26, (.050, .150), .017, 11, .052, sm(ys - .34, ys - .02, S.V[:, 1]) * (S.V[:, 1] < hi)); plumas(P, 'cenc_cab', 'costra_cab', S.V, S.N, None, 8, (.040, .090), .014, 12, .040, (S.V[:, 1] >= hi) * 1.0); manda(P, 'costra_hom', S.V, S.N, sm(ys - .40, ys - .02, S.V[:, 1])); return P
# ---------------------------------------------------------------- 3. el que gatea
def tres(p):
    P = en_postura(p, gatea); e = P.e; w = P.w; h, RH, kk, loc = cabeza(P, 3, abre=.55, ceno=1.1, barba=1.0, barba_c=(.58, .56, .53), ceja=(.60, .58, .54), arruga=.7, nariz=1.12); manos(P)
    V0, W0, fs = sayo(P, GRIS_H, 230, r=(.082, .072, .068, .066), meta=760); R.piernas(P, VERDE_H, BOTA_H, 280, cana=.56, ancho=1.16, g=1.08, gb=1.12, meta=540, arruga=.0095, barro=BOTA_H[2]); viste(P, 1, 280, f=.5, nieve=.5, piso=.030)
    # la capa echada encima: del cuello para atrás, cae a los dos lados y se arrastra dura
    bb = P.masa(); fs(bb); [R.calza(bb, q, 1.04) for q in (1, -1)]; bb.caja(n3(0, -.200, 0), n3(1.4, .196, 1.6), k=.001); nu, nv = 46, 52; s_, v = R.rejilla(nu, nv); a = P.J('neck_01'); largo = 1.16 * e; x = (s_ - .5) * (.50 + .52 * sm(0, .35, v)) * e; z = a[2] + .030 - v * largo; y = np.interp(z, [-.60 * e, -.06 * e, .25 * e, a[2]], [.50 * e, .66 * e, .70 * e, a[1] + .135]) - .20 * np.abs(x) ** 1.3; X = np.stack([x + P.J('spine_02')[0], y, z], 1)
    cose = tieso(P, R.cose_de(P, V0, W0, 14), .6)
    def pesa(V): k = sm(P.J('pelvis')[2] + .05, P.J('pelvis')[2] - .18, V[:, 2])[:, None]; W = cose(V); W = np.pad(W, ((0, 0), (0, max(0, P.nb - W.shape[1])))); return P.tabla(len(V), pelvis=1.0) * k + W * (1 - k)
    t = helada(P, 'capa', X, (nu, nv), False, np.where(v < .03, 1.0, 0), bb, PARDO_H, 250, pesa, viento=(4.0, 0, -1.0), cuadros=50, off=.020, meta=900, rompe=(.14, .040), arrugas=.0060, borde=30.0); greca(P, 'guarda', t, .050, .056, CRUDO[0], PARDO_H[2], 'rombo', n=13, liviana=.34, u0=.06, u1=.94); viste(P, 1, 252, f=.8)
    c = P.masa(); C_ = lambda p_, r, k=.03, **q: c.huevo(h(p_), np.asarray(r, float) * kk, RH, k=k, **q); C_((0, .034, -.022), (.098, .106, .118)); c.cap(h((0, -.010, -.060)), w('spine_03', (0, 1.455, -.070)), .100 * e, .120 * e, k=.07); c.huevo(h((0, -.010, .088)), n3(.066, .092, .090) * kk, RH, k=.012, op=QUITA, tag=4); c.huevo(h((0, .010, -.006)), n3(.084, .098, .108) * kk, RH, k=.004, op=QUITA, tag=4); V, N, T, tg = c.malla(.0066); K = manto(V, N, T, *PELLEJO, P.s0 + 260, 3, .8, .5)[0]; K[tg == 4] = PELLEJO[2] * .8; P.mete('capucha', V, N, T, K, (.80, 0, .05, 0), P.cabeza_pesos(V), 330, 1, piso=.36); viste(P, 1, 260)
    c = P.masa()
    for x, L in ((-.040, .070), (-.014, .095), (.014, .090), (.040, .066)): c.tubo([h((x, -.092, .066)), h((x + .010, -.092 - L * .55, .072)), h((x + .022, -.092 - L, .060))], np.array([.0165, .0125, .004]) * kk, k=.008)
    V, N, T, tg = c.malla(.0050); P.mete('barba', V, N, T, manto(V, N, T, c3(.500, .480, .450), c3(.720, .710, .690), c3(.240, .225, .210), P.s0 + 266, 3, .8, .9)[0], (.6, 0, .2, 0), P.cabeza_pesos(V), 120, 1, piso=.45); viste(P, 1, 266, f=1.2)
    S = next(q for q in P.L if q.nombre == 'capa'); zp = P.J('pelvis')[2]
    def pon(c):
        for z, x, a_, b_, d_ in ((.36, .0, .150, .050, .120), (.20, -.035, .165, .060, .130), (.03, .020, .150, .050, .110)): c.huevo(n3(x + P.J('spine_02')[0], np.interp(z, [0, .4], [.545, .560]), z) * [1, e, e], n3(a_, b_, d_) * e, k=.05)
    nevada(P, 'nieve_hom', 'costra_hom', pon, lambda c: (R.talle(c, TAL, gordo=1.10), R.hombros(c, .090, x=.158)), 290, meta=260); nevada(P, 'nieve_cab', 'costra_cab', lambda c: [c.huevo(h(q), np.asarray(r) * kk, RH, k=.03) for q, r in (((-.052, .100, -.070), (.050, .038, .056)), ((-.084, .050, -.060), (.032, .046, .044)), ((.006, .098, -.110), (.046, .030, .036)))], lambda c: c.huevo(h((0, .034, -.022)), n3(.096, .104, .116) * kk, RH), 292, meta=100)
    plumas(P, 'cenc_hom', 'costra_hom', S.V, S.N, None, 26, (.050, .150), .017, 21, .052, sm(zp - .10, zp + .16, S.V[:, 2])); manda(P, 'costra_hom', S.V, S.N, sm(zp - .20, zp + .16, S.V[:, 2])); return P
VAR = ((1, uno, 'el que llama', 'escarchado'), (2, dos, 'la que abraza', 'escarchado_abraza'), (3, tres, 'el que gatea', 'escarchado_gatea'))
def armar(solo=(1, 2, 3)):
    O = {}
    for g, f_, n, id_ in VAR:
        if g not in solo: continue
        try: p = persona(); p.L = []; P = f_(p); P.cuaja(1750)
        except Exception: traceback.print_exc(limit=-4); continue
        p.id = id_; VISTA[g] = vista(P); al_reposo(P, 0); dice(n, 'hecho'); O[g] = p
        pickle.dump({k: v for k, v in p.__dict__.items() if k not in ('c', 'L')} | {'L': [NS(**{k: getattr(m, k, None) for k in ('nombre', 'nivel', 'liviana', 'prende', 'j', 'jf', 'zj', 'zjf', 'costra')}) for m in p.L], 'vista': VISTA[g]}, open(f'{p.D}/{id_}.pkl', 'wb'))
    return O
def vuelve(id_):
    p = G.Persona.__new__(G.Persona); p.__dict__.update(pickle.load(open(f'{C.TMP}/escarchado/{id_}.pkl', 'rb'))); p.c = C.Carne(p.post.copia(), p.base, p.e); return p
VISTA = {}
def vista(P):
    """Las piezas ya cuajadas en su postura, los dos niveles: para mirar sin movimientos."""
    O = []
    for nv in (0, 1):
        V, N, T, K, MM, o = [], [], [], [], [], 0
        for m in P.L:
            if m.nivel not in (None, nv): continue
            v, n, t, pa, c, mm, ao = m.j[:7]
            if nv and m.nivel is None and m.liviana < 1: t, pa = C.liviana_de(v, t, pa, max(4, int(len(t) * m.liviana)))
            V.append(v); N.append(n); T.append(t + o); K.append(np.concatenate([c, ao[:, None]], 1)); MM.append(mm); o += len(v)
        O.append(tuple(np.concatenate(x) for x in (V, N, T, K, MM)))
    return O
def lamina(sal, gris=False, tam=(112, 104), pie=(56, 88)):
    """Las tres siluetas: a la medida del juego sobre la nieve (arriba), en grande (abajo) y el nivel liviano en la cueva."""
    from PIL import Image
    H = []; f_ = lambda X: (X[0], X[1], np.concatenate([np.tile([.34, .34, .36], (len(X[0]), 1)), X[3][:, 3:]], 1) if gris else X[3], X[4] * 0 + [.9, 0, 0, 0] if gris else X[4], X[2])
    for g in sorted(VISTA):
        A, B_ = VISTA[g]; a = f_(A); b = f_(B_); H.append(C.hoja([C.juega(*a, r, 1, tam, pie, NIEVE_L) for r in (45, 0, -45, -90, 135, 180)], 6, 2)); gr = C.hoja([C.pinta(*a, r, 4, tam, luz=C.DIA, pie=pie) for r in (40, -40, 150)], 3, 1); cu__ = C.hoja([C.juega(*b, r, 1, tam, pie, CUEVA_L) for r in (45, -45, 180)], 3, 2); H += [gr, cu__] if not gris else []
    O = Image.new('RGB', (max(x.width for x in H), sum(x.height for x in H))); y = 0
    for x in H: O.paste(x, (0, y)); y += x.height
    O.save(sal); return sal
if __name__ == '__main__':
    a = sys.argv[1:] or ['armar', 'clips']
    so = tuple(int(q) for q in a[1].split(',')) if len(a) > 1 and a[1][0].isdigit() else (1, 2, 3)
    if a[0] in ('gris', 'armar'): armar(so); print(lamina(f'{C.TMP}/escarchado/{"gris" if a[0] == "gris" else "lam"}.png', a[0] == 'gris'))
    if 'clips' in a or a[0] == 'tira': import escarchado_clips as EC; EC.corre(a, so)
