"""El caballero sin descanso (caballero_muerto): los que pagaron por dormir cerca del altar y no los dejan dormir. Placas con verdín, el gran yelmo con la ranura encendida de frío, el tabardo en jirones con la brasa en un aro
(el sello de la abadía), cera de altar derramada en los hombros. Pesa el doble que cualquiera y arrastra el arma por el piso hasta que tiene que alzarla con todo el cuerpo.

    $PY caballero_muerto.py carne [pieza,pieza] | tela [ver] | cosas | armar | exportar [clip,clip] | retrato [variante] [clip:segundo] [rumbo] [salida]

Las variantes comparten los clips. Las de dos manos llevan el brazo izquierdo de siempre (grupo 2); la del escudo lleva otro brazo izquierdo (grupo 3, huesos upperarm_e, lowerarm_e, hand_e y escudo) que en cada clip hace lo suyo.
Grupos: 1 espadón, 2 brazo izquierdo, 3 brazo del escudo con su escudo, 4 maza, 5 el yelmo puesto, 6 el descabezado (el cuello abierto y el yelmo al cinto), 8 cera vieja, 9 velas encendidas, 11 tabardo vino, 12 mantel de altar,
15 el frío que sale del yelmo puesto, 14 el que sale del yelmo del cinto (los dos se apagan al morir)."""
import sys, math, numpy as np
import acero as ac, esqueleto as es
from acero import *
from comun_cuerpos import mirar
D = f'{C.TMP}/caballero_muerto'; C.os.makedirs(D, exist_ok=True)
ESC = 1.05; KG = 1.42; LARGO_ARMA = 1.36
SALE = C.os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/caballero_muerto.c3d'
YAW = (14, -40); POLO = {'l': (.16, 0, 1), 'r': (-.30, 0, 1)}; PIES = {'l': (.165, .205), 'r': (-.185, -.215)}
def corte_de(p): p = u_(np.asarray(p, float)); return u_(N_(-.10, -.75, .60) - p * (N_(-.10, -.75, .60) @ p))
def esqueleto():
    """La guardia: el hombro izquierdo adelante, el tronco vencido por el peso, la derecha atrás con el arma arrastrada."""
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(clavicle_l=1.24, clavicle_r=1.24, upperarm_l=1.02, upperarm_r=1.02, thigh_l=.97, thigh_r=.97, calf_l=.98, calf_r=.98)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    q = g('pelvis', cu.X_, 5); q = g('pelvis', cu.Z_, -2); q = g('pelvis', cu.Y_, -16)
    for b, x, z, y in (('spine_01', 4, 0, -4), ('spine_02', 6, 1, -5), ('spine_03', 9, 2, -7), ('neck_01', 10, 0, 12), ('Head', -24, 3, 16), ('clavicle_l', 0, -7, 0), ('clavicle_r', 0, 5, 0)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = A('upperarm_l', (.55, -.76, .30)); q = A('lowerarm_l', (-.20, -.42, .88), 0); q = cu.orienta(e, q, 'hand_l', cu.empuna((-.72, .52, .46), (-.10, -.55, .82)))
    q = A('upperarm_r', (-.52, -.82, -.14)); q = A('lowerarm_r', (-.12, -.97, .12), 0); alto = .104 * ESC; r = N_(0, -.062, -.004)
    for s in 'lr': yaw = YAW[0 if s == 'l' else 1]; q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), N_(PIES[s][0], alto, PIES[s][1]), POLO[s], raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    for _ in range(5): T, _q = e.mundo(q, r); y = (T[e.i['hand_r']][1] + (qmat(_q[e.i['hand_r']]) @ (N_(-.0285, .0740, 0) * KG * ESC))[1] - .045) / (LARGO_ARMA - .02); d = N_(-.20, 0, -.98); d = N_(d[0], 0, d[2]) / np.linalg.norm(d) * math.sqrt(1 - y * y); d[1] = -y; q = cu.orienta(e, q, 'hand_r', cu.empuna(d, corte_de(d)))
    e.q = q; e.t[0] = e.t[0] + r; return e, base

# ---------------------------------------------------------------- las chapas: (nombre, hueso, parte, grupo, triángulos, cómo se esculpe, cómo se pinta)
G1 = 1.10
def yelmo_abierto(c): gola(c, 1.06, abierta=True); [c.huevo(c.w('neck_01', (0, y, -.026)), N_(.030, .016, .030) * c.e, c.giro_w('neck_01'), k=.006, tag=3) for y in (1.500, 1.530, 1.562)]
PIEZAS = [('yelmo', 'Head', 1, 5, 700, gran_yelmo, {}), ('gola', 'spine_03', 0, 5, 240, lambda c: gola(c, 1.06), {}), ('cuello', 'spine_03', 0, 6, 380, yelmo_abierto, {}), ('coraza', 'spine_03', 0, 0, 500, lambda c: coraza(c, 1.10, 1.06), {}), ('faldar', 'pelvis', 0, 0, 340, lambda c: faldar(c, 1.12), {}), ('cinto', 'pelvis', 0, 0, 260, lambda c: cinto(c, 1.13), {}),
    ('hombrera_l', 'clavicle_l', 0, 0, 460, lambda c: hombrera(c, 1, 1.34, aleta=.120), {}), ('hombrera_r', 'clavicle_r', 0, 0, 380, lambda c: hombrera(c, -1, 1.10, hundida=True), {})]
for s_, l_, g_ in ((1, 'l', 2), (-1, 'r', 0)):
    for n_, b_, p_, me_, fn_ in (('laminas', 'upperarm', (2, 4), 260, lambda c, s: laminas(c, s, 1.14)), ('brazal', 'upperarm', (2, 4), 110, lambda c, s: brazal(c, s, 1.12)), ('codera', 'lowerarm', (3, 5), 230, lambda c, s: codera(c, s, 1.12)), ('avambrazo', 'lowerarm', (3, 5), 240, lambda c, s: avambrazo(c, s, 1.14)), ('guante', 'hand', (3, 5), 340, lambda c, s: guante(c, s, g=KG)),
        ('quijote', 'thigh', (6, 8), 280, lambda c, s: quijote(c, s, 1.10)), ('rodillera', 'calf', (7, 9), 250, lambda c, s: rodillera(c, s, 1.12)), ('greba', 'calf', (7, 9), 230, lambda c, s: greba(c, s, 1.12)), ('escarpe', 'foot', (7, 9), 220, lambda c, s: escarpe(c, s, 1.14)), ('puntera', 'ball', (7, 9), 130, lambda c, s: puntera(c, s, 1.14))):
        PIEZAS.append((f'{n_}_{l_}', f'{b_}_{l_}', p_[0 if s_ > 0 else 1], g_ if b_ in ('upperarm', 'lowerarm', 'hand') else 0, me_, (lambda fn, s: lambda c: fn(c, s))(fn_, s_), dict(barro=(.17, -.02)) if b_ in ('calf', 'foot', 'ball') else {}))
MALLAS = [('malla', None, lambda c: malla_tronco(c, 1.08, .80)), ('malla_l', 1, lambda c: malla_brazo(c, 1, 1.10)), ('malla_r', -1, lambda c: malla_brazo(c, -1, 1.10))]
def carne(h=.0042, solo=None):
    esq, base = esqueleto(); O = dict(np.load(f'{D}/carne.npz')) if solo else {}
    for n, fn, k in [(p[0], p[5], .80 if p[0].startswith(('yelmo', 'guante')) else 1) for p in PIEZAS] + [(m[0], m[2], 1.5) for m in MALLAS]:
        if solo and n not in solo: continue
        c = C.Carne(esq, base, ESC); fn(c); V, N, T, tg = c.malla(h * k); O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'g{n}': tg})
    np.savez(f'{D}/carne.npz', **O); return O
def solido(sin=()):
    """Todo el acero, cada chapa con sus cortes: sobre esto cae la tela y corre la cera."""
    esq, base = esqueleto(); L = []
    for p in PIEZAS + [('malla', '', 0, 0, 0, MALLAS[0][2])]:
        if p[3] in (0, 2, 5) and p[0].split('_')[0] in ('gola', 'coraza', 'faldar', 'hombrera', 'laminas', 'quijote', 'rodillera', 'greba', 'malla') and p[0] not in sin: c = C.Carne(esq, base, ESC); p[5](c); L.append(c)
    return L

# ---------------------------------------------------------------- las telas
PISO = es.PISO; NT = (26, 52); FAJA = dict(delante=.353, detras=.435)                                  # FAJA: a qué altura de cada paño queda el cinto
def tela(cuadros=50):
    S = solido(); c = S[0]; V, T = malla_junta(S); campo = campo_junto(S); q = {}; nu, nv = NT
    for nom, z in (('delante', 1), ('detras', -1)):
        F = filas_tabardo(c, z < 0, 1.0, .46 if z > 0 else .40, 1.12); P, fu, fv = C.lamina(F, nu, nv); A = P.reshape(-1, 3); Q2, T2 = C.caras(nu, nv); u, v = (x.ravel() for x in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[nu // 2], axis=0), axis=1))]); print(nom, 'largo', L[-1].round(3), 'cinto en', np.interp(1.085 * ESC - .06, P[nu // 2][::-1, 1], np.linspace(1, 0, nv)).round(3))
        M = f.normales_malla(A, T2); M = M * np.sign(np.median(campo(A + M * .01)[0] - campo(A - M * .01)[0])); FA = FAJA[nom]; on = sm(FA + .02, FA + .25, v); A = A + M * (on * (.004 + .020 * sm(.5, 1, v)) * np.sin(u * 2 * math.pi * 3.2 + (.6 if z > 0 else 2.0) + .8 * np.sin(v * 5)))[:, None]; A = C.aparta(A, campo, .014); fi = np.where((v < 1.6 / (nv - 1)) | (np.abs(v - FA) < .75 / (nv - 1)), 1.0, 0)
        q[nom] = dict(V=A, quads=Q2, fijo=fi, masa=.55, doblez=3.0, tension=26, corte=9, dist=.009, aire=1.2)
    X = C.suelta(q, [(V, T), PISO], cuadros, [((.10, .05, -1), .25, .3)]); np.savez(f'{D}/tela.npz', **{k: C.aparta(X[k], campo, .010) for k in q})
def grilla(nom):
    X = np.load(f'{D}/tela.npz')[nom].reshape(*NT, 3); u, v = np.meshgrid(np.linspace(0, 1, NT[0]), np.linspace(0, 1, NT[1]), indexing='ij'); return np.concatenate([X, u[..., None], v[..., None]], 2)
def largo_de(G): return float(np.linalg.norm(np.diff(G[NT[0] // 2, :, :3], axis=0), axis=1).sum())
def telas():
    O = {}
    for nom, s in (('delante', 141), ('detras', 151)):
        G0 = grilla(nom); G = C.afina(G0, 3); a, b, _ = G.shape; T = C.caras(a, b)[1]; P = G.reshape(-1, 5); u, v = P[:, 3], P[:, 4]; al = largo_de(G0); taj = ((.30, .62, .020), (.62, .70, .030), (.84, .60, .022)) if nom == 'delante' else ((.22, .64, .024), (.50, .58, .030), (.76, .68, .026)); rot = ((.70, .66, .055, .030, 3), (.20, .76, .06, .035, 4)) if nom == 'delante' else ((.36, .74, .06, .035, 5), (.66, .56, .05, .028, 6)); g = np.minimum(np.minimum(u - .010 - .012 * ondas(v, 17, s), .990 - .012 * ondas(v, 15, s + 2) - u) * .8, (1 - .20 * (.5 + .5 * ondas(u, 4.6, s + 4)) - .055 * np.abs(ondas(u, 17, s + 5)) - v))
        for a_, v0, an in taj: g = np.minimum(g, np.abs(u - a_ - .03 * ondas(v, 7, int(a_ * 90))) - an * np.clip((v - v0) / .16, -1, 1.3))
        for a_, b_, ra, rb, s2 in rot: q = np.sqrt(((u - a_) / ra) ** 2 + ((v - b_) / rb) ** 2) + .55 * rn(np.stack([u * 16, v * 26, u * 0 + s2], 1), 1, s2); g = np.minimum(g, (q - 1) * .04)
        v2, t2, at = C.recorta(P[:, :3], T, g, P[:, 3:]); P2, T3, gs = sello_en(G0, 0, .285 if nom == 'delante' else .33, .40, al, .098 if nom == 'delante' else .118, .0135); gs = np.minimum(gs, np.minimum(P2[:, 3] - .03, .97 - P2[:, 3])); v3, t3, at3 = C.recorta(P2[:, :3], T3, gs, P2[:, 3:]); O[nom] = ((v2, t2, at[:, 0], at[:, 1]), (v3, t3, at3[:, 0], at3[:, 1]))
    return O

# ---------------------------------------------------------------- las cosas
def espadon(): h = es.hoja(LARGO_ARMA - .150, .0500, 11, .10, y0=.150, rota=True, mellas=(3, 8, 12, 13), n=20); return [(v * [1.9, 1, 1], *r) for v, *r in h] + es.puno_arma(-.330, .098, .0200, .0360, .165, LATON * 1.05) + [(*C.loft([[(-.010, y, z) if i in (0, 3) else (.010, y, z) for i, z in enumerate((-.030, -.030, .030, .030))] for y in (.100, .165)]), ACERO * .8, (.5, .7, 0, 0), 34)]
def maza():
    """La maza: el asta larga y la cabeza de seis aletas, de bronce de campana."""
    y = np.linspace(-.330, LARGO_ARMA - .30, 9); V, N, T, uv = C.tubo_malla(np.stack([0 * y, y, 0 * y], 1), .0205 * (1 + .05 * np.cos(np.arange(9) * 2.3)), 6); O = [(V, T, mez(es.MADERA, es.MADERA_C, .5 + .5 * rn(V, (50, 6, 50), 4, 2)), (.8, 0, 0, 0), 60)]; h0 = LARGO_ARMA - .185
    V, T = C.loft([[N_(math.cos(a) * r, h0 + q, math.sin(a) * r) for a in np.linspace(0, 2 * math.pi, 9)[:-1]] for q, r in ((-.170, .0290), (-.130, .0330), (-.115, .0430), (-.095, .0340), (.0, .0480), (.095, .0340), (.120, .0420), (.140, .0250), (.178, .0060))]); br = c3(.300, .225, .110); O.append((V, T, mez(br, VERDIN_C * .8, sm(.0, .5, rn(V, 30, 91, 2))), (.45, .75, 0, 0), 36))
    for k in range(6):
        a = k * math.pi / 3; P = [(.028, -.108), (.070, -.088), (.126, -.030), (.140, .010), (.110, .052), (.062, .094), (.028, .104)]; v, t = C.extruye(P, .0150); d, n = N_(math.cos(a), 0, math.sin(a)), N_(-math.sin(a), 0, math.cos(a)); V = d * v[:, :1] + N_(0, 1, 0) * (v[:, 1:2] + h0) + n * v[:, 2:]; borde = sm(.09, .13, v[:, 0]); O.append((V, t, mez(mez(br * 1.05, VERDIN_C * .75, sm(-.05, .5, rn(V, 34, 92, 2))), c3(.66, .56, .34), borde * .8), (.42, .75, 0, 0), 30))
    for q in (-.30, -.10, .10): V, N, T, _ = C.tubo_malla(N_((0, q, 0), (0, q + .030, 0)) if False else np.array([[0, q, 0], [0, q + .030, 0]]), .0250, 6); O.append((V, T, CUERO, (.8, 0, 0, 0), 60))
    return O
SEPARA = .150                                                                                          # lo que va del antebrazo a la tabla del escudo
def escudo():
    """El escudo alto: tablas combadas, el sello en relieve de latón y la pintura que se le cae. Z hacia afuera, el brazo en el origen."""
    V, T, fr, z = escudo_curvo(1.12, .60, .100); V = V + N_(0, -.120, SEPARA); V, N, T, q = C.cantos(V, T, 34, fr[:, None]); fr = q[:, 0] > .5; n1, n2 = rn(V, 6, 71, 3), rn(V, 24, 72, 2); mad = mez(es.MADERA, es.MADERA_C, .4 + .5 * rn(V, (30, 3, 30), 73, 2)); pint = mez(VINO, VINO_C, sm(-.2, .4, n1) * .6); pela = sm(.02, .20, n2 * .5 + n1 * .6 + .5 * sm(.30, .52, np.abs(V[:, 1] + .12)) - .10); K = np.where(fr[:, None], mez(pint, mad, pela), mad * .75); K = mez(K, BARRO, sm(-.30, -.62, V[:, 1] + .06 * n1) * .8); O = [(V, N, T, K, np.tile([.78, 0, .02, 0], (len(V), 1)))]
    zz = lambda x, y: z(x, y) + SEPARA; t = np.linspace(-1, 1, 25); al, an = 1.12, .60; w = lambda y: max(.012, an / 2 * min(1, ((y / al + .5) / .62)) ** .62); ys = np.linspace(-.5, .5, 11) * al; B = [(w(y), y) for y in ys] + [(-w(y), y) for y in ys[::-1]]; P = np.array([(x, y - .12, zz(x, y)) for x, y in B]); v, n, t_, _ = C.tubo_malla(P, .0155, 5, abierto=False, punta=False); K, M = pinta_acero(v, n, t_, np.full(len(v), 1), 74, .8, .7); O.append((v, n, t_, K, M))
    y0 = .10; R = .135; a = np.linspace(0, 2 * math.pi, 27)[:-1]; P = np.array([(R * math.cos(q), y0 + R * math.sin(q) - .12, zz(R * math.cos(q), y0 + R * math.sin(q)) + .006) for q in a]); v, n, t_, _ = C.tubo_malla(P, .0165, 5, abierto=False, punta=False); K, M = pinta_acero(v, n, t_, np.full(len(v), 2), 75, .7, .4); O.append((v, n, t_, K, M)); k = suelto(); k.huevo((0, y0 - .020, 0), (.0520, .0520, .0300), k=.0); k.cap((0, y0 - .005, 0), (.014, y0 + .098, 0), .0380, .0030, k=.02, chata=((0, 0, 1.0), 1.5)); v, n, t_, _ = k.malla(.006); v, t_, _, _ = C.reduce(v, t_, 90); v = v + np.c_[0 * v[:, 0], 0 * v[:, 0] - .12, np.array([zz(x, y) for x, y in v[:, :2]])]; n = C.normales_de(v, t_); K, M = pinta_acero(v, n, t_, np.full(len(v), 2), 76, .5, .3); O.append((v, n, t_, K, M))
    N0 = 0; Vs, Ns, Ts, Ks, Ms = [], [], [], [], []
    for v, n, t_, K, M in O: Vs.append(v); Ns.append(n); Ts.append(t_ + N0); Ks.append(K); Ms.append(M); N0 += len(v)
    return tuple(np.concatenate(x) for x in (Vs, Ns, Ts, Ks, Ms))
VINO, VINO_C, VINO_H = c3(.200, .064, .060), c3(.325, .142, .112), c3(.076, .027, .030); MANTEL, MANTEL_C, MANTEL_H = c3(.560, .525, .430), c3(.760, .720, .610), c3(.230, .200, .150)
def focos_cera(c, todas):
    K = lambda s, *q: c.w('clavicle', q, s); A = [(K(1, .200, 1.600, -.040), .050, 6, .15, [(.000, .006, .085), (.036, -.020, .050), (-.030, -.026, .060)]), (K(1, .262, 1.548, .030), .030, 3, .10, [(.004, 0, .045)])]
    return A + ([(K(-1, .205, 1.580, -.050), .044, 5, .13, [(0, 0, .070), (-.030, .020, .045)])] if todas else [])
def lugar_cinto(c):
    """El yelmo colgado del cinto, sobre la cadera izquierda, mirando hacia adelante."""
    o = c.w('pelvis', (.250, 1.040, .100)); y = u_(N_(-.10, 1.0, .02)); z = u_(N_(.42, .10, .92)); z = u_(z - y * (z @ y)); return o, np.stack([np.cross(y, z), y, z], 1)

# ---------------------------------------------------------------- los huesos y el armado
def huesos_completos():
    e, base = esqueleto(); c = C.Carne(e.copia(), base, ESC); g = lambda M: qnor(cu.qdem(M)); T, Q = e.mundo()
    for b, p in (('upperarm', 'clavicle_l'), ('lowerarm', 'upperarm_e'), ('hand', 'lowerarm_e')): e.agrega(f'{b}_e', p, T[e.i[f'{b}_l']], Q[e.i[f'{b}_l']])
    o, A = lugar_puno(c, -1, KG); e.agrega('arma_r', 'hand_r', o, g(A)); R = c.giro_m('lowerarm', 1); z, y = R[:, 0], u_(R[:, 2]); e.agrega('escudo', 'lowerarm_e', c.m('lowerarm', (0, .55, 0), 1), g(np.stack([np.cross(y, z), y, z], 1)))
    h, Rh, _ = marco_yelmo(c, 1.18); e.agrega('luz_ojos', 'Head', h((0, .014, .19)), None); o, A = lugar_cinto(c); e.cadena('tela_yelmo', 'pelvis', np.array([o, o - A[:, 1] * .24])); e.agrega('luz_cinto', 'tela_yelmo_1', o + A @ N_(0, -.14, .19), None); e.agrega('luz_velas', 'spine_03', c.w('spine_03', (.02, 1.80, .02)), None)
    for nom, col in (('delante', 'fg'), ('detras', 'hi')):
        G = grilla(nom)[..., :3]; FA = FAJA[nom]
        for k, u in zip(col, (.27, .73)): e.cadena(f'tela_{k}', 'pelvis', np.array([G[int(round(u * (NT[0] - 1))), int(round(v * (NT[1] - 1)))] for v in (FA + .04, FA + .22, FA + .40, .97)]))
    return e
def pesos_tabardo(esq, V, nom, u, v):
    """Del cinto para arriba va con el cuerpo; para abajo, con sus dos hileras."""
    nb = len(esq.n); FA = FAJA[nom]; M = np.zeros((len(V), nb)); q = v / FA; a = sm(.62, .20, q); b = sm(.62, .98, q); M[:, esq.i['spine_03']] = a; M[:, esq.i['pelvis']] = b; M[:, esq.i['spine_02']] = np.clip(1 - a - b, 0, 1); M /= M.sum(1, keepdims=True); col = ('tela_f', 'tela_g') if nom == 'delante' else ('tela_h', 'tela_i'); x = np.clip((v - FA - .04) / (.97 - FA - .04), 0, 1); return a_cadenas(esq, V, M, col, (.27, .73), u, x, sm(FA + .02, FA + .14, v))
PARTE_M = {'upperarm_e': 2, 'lowerarm_e': 3, 'hand_e': 3}
def armar(cuaja=True):
    Z = np.load(f'{D}/carne.npz'); esq = huesos_completos(); nb = len(esq.n); todos = np.arange(nb); post, base = esqueleto(); c = C.Carne(post, base, ESC); L = []; TT, QQ = esq.mundo(); Mm = lambda b: (TT[esq.i[b]], qmat(QQ[esq.i[b]])); dob = {esq.i[f'{b}_l']: esq.i[f'{b}_e'] for b in ('upperarm', 'lowerarm', 'hand')}; from scipy.spatial import cKDTree; TE = telas(); cubre = cKDTree(np.concatenate([w[0][0][w[0][3] < .42] for w in TE.values()]))
    for i, (n, b, p, g, meta, _, pin) in enumerate(PIEZAS):
        V, N, T, tg = (Z[a + n] for a in 'VNTg'); V = V + N * (.0012 * rn(V, 40, 900 + i, 2) * (tg == 0))[:, None]; N = f.normales_malla(V, T); K, M = pinta_acero(V, N, T, tg, 910 + 7 * i, **pin); cui = np.where(tg == 0, .7, 1.1)
        if n == 'yelmo': cui = np.where(np.isin(tg, (2, 7)), 2.2, np.where(tg == 4, .3, .8))
        if n == 'cuello': k = tg == 3; K[k] = HUESO * .9; M[k] = (.6, 0, .1, 0)
        if n in ('coraza', 'faldar', 'gola'): d = cubre.query(V)[0]; V = V - N * (.016 * sm(.050, .024, d))[:, None]
        q = dict(color=.012, liviana={'yelmo': .40, 'guante': .24}.get(n.split('_')[0], .28)); L.append(Masa(n, V, N, T, K, M, C.uno(len(V), esq.i[b]), p, g, 1, meta, cui, **q))
        if g == 2: L.append(Masa(n + '_e', V, N, T, K, M, C.uno(len(V), dob[esq.i[b]]), p, 3, 1, meta, cui, **q))
    for n, s, fn in MALLAS:
        V, N, T, tg = (Z[a + n] for a in 'VNTg'); cm = C.Carne(post, base, ESC); fn(cm); l = 'l' if s == 1 else 'r'; I, W = C.pesos_carne(V, cm, ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'thigh_l', 'calf_l', 'thigh_r', 'calf_r'] if s is None else [f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}']); K, M = pinta_malla(V, N, T, 990 + len(n)); q = dict(color=.02, liviana=.28); L.append(Masa(n, V, N, T, K, M, (I, W), C.parte_de(T, I, W, esq), 2 if s == 1 else 0, 1, 620 if s is None else 300, None, **q))
        if s == 1: I2 = np.vectorize(lambda j: dob.get(j, j))(I); L.append(Masa(n + '_e', V, N, T, K, M, (I2, W), C.parte_de(T, I2, W, esq, PARTE_M), 3, 1, 300, None, **q))
    # el tabardo, con su sello cosido, en vino y en mantel de altar
    for nom, ((v, t, u, x), (v2, t2, u2, x2)) in TE.items():
        N = C.normales_de(v, t); out = N_(0, 0, 1.0 if nom == 'delante' else -1.0)
        if (N @ out).mean() < 0: N, t = -N, t[:, ::-1]
        N2 = C.normales_de(v2, t2)
        if (N2 @ out).mean() < 0: N2, t2 = -N2, t2[:, ::-1]
        I = C.mejores(pesos_tabardo(esq, v, nom, u, x), todos); I2 = C.mejores(pesos_tabardo(esq, v2, nom, u2, x2), todos); rig = np.clip(1.15 - 1.1 * x, .15, 1); s0 = 960 if nom == 'delante' else 970
        for g, ba, cl, ho, se in ((11, VINO, VINO_C, VINO_H, HUESO_P), (12, MANTEL, MANTEL_C, MANTEL_H, VINO * .9)):
            K, M = pinta_paño(v, N, t, x, ba, cl, ho, s0, .8); L.append(Masa(f'tabardo_{nom}_{g}', v, N, t, K, M, I, 10, g, rig, 580, None, color=.006, borde=30.0, liviana=.26)); K = se * (1 + .22 * rn(v2, 20, s0 + 3, 2))[:, None]; K = mez(K, ho, sm(.05, .5, rn(v2, 9, s0 + 4, 3)) * .5); L.append(Masa(f'sello_{nom}_{g}', v2 + N2 * .0055, N2, t2, np.clip(K, 0, 1), (.85, 0, .1, 0), I2, 10, g, np.clip(1.15 - 1.1 * x2, .15, 1), 230, None, color=.004, borde=90.0, liviana=.42))
    # las armas y el escudo
    o, A = Mm('arma_r')
    for nom, O, g in (('espadon', espadon(), 1), ('maza', maza(), 4)): V, N, T, K, M = C.junta_piezas(O, o, A); L.append(Masa(nom, V, N, T, K, M, C.uno(len(V), esq.i['arma_r']), 11, g, 1, 9999, liviana=.42))
    V, N, T, K, M = escudo(); o, A = Mm('escudo'); L.append(Masa('escudo', V @ A.T + o, N @ A.T, T, K, M, C.uno(len(V), esq.i['escudo']), 11, 3, 1, 580, None, color=.02, liviana=.34))
    # lo que mira desde adentro del yelmo; el yelmo del cinto; la correa
    def frio(V): return (mez(FRIO, FRIO_C, sm(.012, .0, np.abs(V[:, 1] - V[:, 1].mean()))), np.tile([.5, 0, 0, 1.0], (len(V), 1)))
    k = C.Carne(post, base, ESC); mirada(k); V, N, T, _ = k.malla(.0034); K, M = frio(V); L.append(Masa('mirada', V, N, T, K, M, C.uno(len(V), esq.i['Head']), 1, 15, 1, 110, None, liviana=.45)); h, Rh, eh = marco_yelmo(c, 1.18); o, A = lugar_cinto(c); a_cinto = lambda P, o=o, A=A: ((P - h((0, .155, -.005))) @ Rh) * .94 @ A.T + o; gi = lambda N, A=A: N @ Rh @ A.T
    ye = next(m for m in L if m.nombre == 'yelmo'); L.append(Masa('yelmo_c', a_cinto(ye.V), gi(ye.N), ye.T, ye.C, ye.M, C.uno(len(ye.V), esq.i['tela_yelmo_1']), 0, 6, .3, 560, None, color=.012, liviana=.36)); L.append(Masa('mirada_c', a_cinto(V), gi(N), T, K, M, C.uno(len(V), esq.i['tela_yelmo_1']), 0, 14, .3, 110, None, liviana=.45)); P = np.array([c.w('pelvis', (.150, 1.085, .165)), o + N_(-.02, .045, .02), o + N_(.0, .010, .0)]); v, n, t, _ = C.tubo_malla(C.curva(P, 6), .0130, 5); L.append(Masa('correa', v, n, t, CUERO, (.75, 0, 0, 0), C.uno(len(v), esq.i['tela_yelmo_1']), 0, 6, .3, 9999, liviana=.6))
    # la cera: la vieja, y la del que duerme bajo el altar, con sus velas encendidas
    campo = campo_junto(solido())
    for g, todas, meta in ((8, False, 320), (9, True, 560)):
        k = suelto(); F = cera_en(k, campo, focos_cera(c, todas), 4, True); V, N, T, _ = k.malla(.0046); K, M = pinta_cera(V, N, T, 985); iz = V[:, 0] > c.w('spine_03', (0, 1.5, 0))[0]; I = np.zeros((len(V), 4), int); I[:, 0] = np.where(iz, esq.i['clavicle_l'], esq.i['clavicle_r']); W = np.zeros((len(V), 4)); W[:, 0] = 1; L.append(Masa(f'cera_{g}', V, N, T, K, M, (I, W), 0, g, 1, meta, None, color=.02, liviana=.30))
        if todas: V, N, T, K = llamas(F); iz = V[:, 0] > c.w('spine_03', (0, 1.5, 0))[0]; I = np.zeros((len(V), 4), int); I[:, 0] = np.where(iz, esq.i['clavicle_l'], esq.i['clavicle_r']); W = np.zeros((len(V), 4)); W[:, 0] = 1; L.append(Masa('llamas', V, N, T, K, (.5, 0, 0, 1.0), (I, W), 0, g, 1, 9999, liviana=.6))
    # los cortes
    for p, b, b2, ej, r in ((1, 'neck_01', 'spine_03', (0, 1, 0), .062), (2, 'upperarm_l', 'clavicle_l', None, .058), (3, 'lowerarm_l', 'upperarm_l', None, .050), (4, 'upperarm_r', 'clavicle_r', None, .058), (5, 'lowerarm_r', 'upperarm_r', None, .050), (6, 'thigh_l', 'pelvis', None, .078), (7, 'calf_l', 'thigh_l', None, .058), (8, 'thigh_r', 'pelvis', None, .078), (9, 'calf_r', 'thigh_r', None, .058)):
        x = qmat(QQ[esq.i[b]])[:, 1] if ej is None else N_(*ej); x = -x if ej is None else x
        for hu, sg in ((b2, -1), (b, 1)): V, N, T, co = C.tapa(TT[esq.i[b]] - x * .0, x * sg, r * ESC, .017, p + 20); L.append(Masa(f'tapa{p}', V, N, T, mez(co * .5, HUESO_H, .35), (.6, 0, .05, 0), C.uno(len(V), esq.i[hu]), 100 + p, 0, 1, 60, liviana=.5, color=.02))
    ha = halo_de(c, esq); L.append(ha); L.append(Masa('halo_c', a_cinto(ha.V), gi(ha.N), ha.T, ha.C, ha.M, C.uno(len(ha.V), esq.i['tela_yelmo_1']), 0, 14, .3, 9999, liviana=.6)); k = suelto(); [k.tubo([N_(math.cos(a) * .020, 0, math.sin(a) * .020), N_(math.cos(a) * .030, .045 * g_, math.sin(a) * .026), N_(math.cos(a + .8) * .016, .110 * g_, math.sin(a + .8) * .016)], [.0200, .0140, .0020], k=.014) for a, g_ in ((.3, 1.0), (2.4, .75), (4.4, 1.25))]; k.huevo((0, -.006, 0), (.040, .022, .040), k=.02); V, N, T, _ = k.malla(.0050); V = V * ESC + c.w('spine_03', (0, 1.540, -.020)); q = (V[:, 1] - V[:, 1].min()) / np.ptp(V[:, 1]); L.append(Masa('aliento', V, N, T, mez(FRIO_C, FRIO * .8, sm(.1, .9, q)), np.stack([.5 + 0 * q, 0 * q, 0 * q, 1 - .55 * q], 1), C.uno(len(V), esq.i['spine_03']), 0, 14, 1, 130, None, liviana=.45))
    if cuaja:
        for m in L: m.cuaja()
        fuera = ('tapa', 'mirada', 'halo', 'llamas', 'aliento'); viste = lambda gs: [m for m in L if not m.nombre.startswith(fuera) and int(m.grupo[0]) in (0, *gs)]
        C.oclusion_j(viste((1, 2, 5, 11)))
        for gs, so in (((3, 4, 5, 11), (3, 4)), ((1, 2, 6, 11), (6,)), ((1, 2, 5, 12, 9), (12, 9)), ((1, 2, 5, 11, 8), (8,))): C.oclusion_j(viste(gs), solo=[m.nombre for m in L if int(m.grupo[0]) in so and not m.nombre.startswith(fuera)])
        for m in L:
            if m.nombre.startswith(('mirada', 'halo', 'llamas', 'aliento')): j = list(m.j); j[6] = np.ones(len(j[0])); m.j = tuple(j)
    return L, esq
FRIO, FRIO_C = c3(.380, .860, 1.0), c3(.860, .985, 1.0)
def halo_de(c, esq, grupo=15):
    """El frío que se derrama de la ranura sobre el yelmo: una piel finita que alumbra, en su grupo para poder apagarla."""
    h, R, e = marco_yelmo(c, 1.18); q = C.Carne(c.esq, c.base, ESC); gran_yelmo(q); campo = campo_de(q); y0, ax, ay = RANURA; ys = N_(-.074, -.046, -.026, -ay, ay, .026, .042, .060); an = np.linspace(-1.0, 1.0, 11); P = np.array([[h((.122 * math.sin(a), y0 + y, .148 * math.cos(a))) for y in ys] for a in an]); V = C.pega(P.reshape(-1, 3), campo, .0040, 20); T = C.caras(11, len(ys))[1]; hu = np.tile(np.arange(len(ys)), 11); T = T[~((np.isin(hu[T], (3, 4)).all(1)) & (np.ptp(hu[T], axis=1) == 1) & (np.abs(np.repeat(an, len(ys))[T]).max(1) < .80))]; d = np.maximum(0, np.abs(np.tile(ys, 11)) - ay); lat = sm(1.0, .62, np.abs(np.repeat(an, len(ys)))); w = np.exp(-d / .017) * lat; N = campo(V)[1]; n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (n * N[T[:, 0]]).sum() > 0 else T[:, ::-1]; keep = w[T].max(1) > .06; T = T[keep].astype(np.int32)
    return Masa('halo', V, N, T, FRIO * .55 * (.4 + .6 * w)[:, None], np.stack([.6 + 0 * w, 0 * w, 0 * w, np.clip(w * .85, 0, 1)], 1), C.uno(len(V), esq.i['Head']), 1, grupo, 1, 9999, liviana=.6)
GRUPOS = {1: 'espadón', 2: 'brazo izquierdo de siempre', 3: 'brazo del escudo y su escudo', 4: 'maza', 5: 'el yelmo puesto', 6: 'el descabezado: el cuello abierto y el yelmo al cinto', 8: 'cera vieja', 9: 'velas de altar encendidas', 11: 'tabardo vino', 12: 'mantel de altar', 14: 'el frío del yelmo del cinto', 15: 'el frío del yelmo puesto'}
VARIANTES = [dict(n='espadon', grupos=[1, 2, 5, 8, 11, 15], peso=4), dict(n='escudero', grupos=[3, 4, 5, 11, 15], peso=3), dict(n='descabezado', grupos=[1, 2, 6, 11, 14], peso=2), dict(n='altar', grupos=[2, 4, 5, 9, 12, 15], peso=0, talla=1.08)]
CUELGAN = {**{f'tela_{a}': dict(rigidez=30, peso=1.2, viento=.35, freno=.45, fija=True) for a in 'fghi'}, 'tela_yelmo': dict(rigidez=45, peso=2.2, viento=.0, freno=.4, grupo=[6])}
CAD = {**{f'tela_{a}': dict(dureza=.10, freno=3.0, radio=.030, tope=-.02, arrastre=.6) for a in 'fghi'}, 'tela_yelmo': dict(dureza=.03, freno=1.6, radio=.090, punta=.24, tope=.0)}
CAPS = [('thigh_l', 'calf_l', .108), ('calf_l', 'foot_l', .082), ('thigh_r', 'calf_r', .108), ('calf_r', 'foot_r', .082), ('pelvis', 'spine_01', .175)]
def paso_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)
ALTO, FICHA_ID = 2.05, 'caballero_muerto'; ORDEN = ('quieto', 'quieto_2', 'alerta', 'caminar', 'arrastrar', 'correr', 'rodear_l', 'rodear_r', 'atacar_1', 'atacar_2', 'embestir', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2')
FICHA = dict(
    talla=1.0, alto=2.05, peso=2.0, grupos=GRUPOS, nota='El caballero sin descanso. Arrastra el arma y la alza con todo el cuerpo. El que lleva escudo tiene otro brazo izquierdo (grupo 3) con sus propios huesos: los clips son los mismos para todos.',
    variantes=VARIANTES, luces=dict(luz_ojos=dict(color=[.42, 1.35, 1.75], alcance=4.5, tipo='frío', grupo=15), luz_cinto=dict(color=[.42, 1.35, 1.75], alcance=4.5, tipo='frío', grupo=14), luz_velas=dict(color=[3.0, 1.35, .40], alcance=7.5, tipo='vela', grupo=9, nota='solo el del altar')), apagaAlMorir=[14, 15],
    acciones=dict(quieto=paso_('quieto', .28), espera=paso_('quieto_2', .3, cada=[7, 16], nota='se queda dormido de pie y algo lo despierta'), alerta=paso_('alerta', .12), arrastrar=paso_('arrastrar', .3, nota='la marcha lenta, arrastrando el arma con las dos manos'),
        atacar=[paso_('atacar_1', .10, prob=3, nota='del piso para arriba, de derecha a izquierda'), paso_('atacar_2', .10, prob=2, nota='la alza sobre el hombro y la deja caer')], embestir=paso_('embestir', .10, nota='carga con el hombro izquierdo (o con el escudo)'), herido=dict(frente=paso_('herido_f', .05), espalda=paso_('herido_b', .05)), aturdido=paso_('aturdido', .25), morir=[paso_('morir_1', .1), paso_('morir_2', .1)]),
    marchas=[dict(clip='caminar', hasta=3.2), dict(clip='correr', desde=3.2)], mezclaMarchas=.22)

if __name__ == '__main__':
    import pickle; q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; ar = sys.argv[2:]
    if q == 'carne':
        solo = ar[0].split(',') if ar else None; Z = carne(solo=solo); X = []
        for p in PIEZAS:
            if p[3] != 6: V, N, T, tg = (Z[a + p[0]] for a in 'VNTg'); X.append((V, N, T, tg))
        C.crudo(X + [tuple(Z[a + m[0]] for a in 'VNTg') for m in MALLAS], f'{D}/carne.png', k=5)
    if q == 'tela':
        if 'ver' not in ar: tela()
        X = telas(); print({k: [len(w[1]) for w in v] for k, v in X.items()}); V, T = malla_junta(solido(), .007, 60000); C.crudo([(V, C.normales_de(V, T), T, (.55, .58, .62))] + [(w[0], C.normales_de(w[0], w[1]), w[1], co) for v in X.values() for w, co in zip(v, ((.45, .16, .15), (.8, .72, .5)))], f'{D}/tela.png', k=5, chico=False)
    if q == 'armar':
        L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L}); print(len(esq.n), 'huesos')
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(*X[:3], X[3], X[4], f'{D}/v_{v["n"]}.png', k=5, tam=(92, 116), pie=(50, 100))
    if q == 'exportar': import acero_clips as oc; mo = sys.modules['__main__']; oc.exporta(mo, oc.Caballero, ar[0].split(',') if ar else None)
    if q == 'retrato': L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); v = next(v for v in VARIANTES if v['n'] == (ar[0] if ar else 'espadon')); m, t = (ar[1] if len(ar) > 1 else 'quieto:0.3').split(':'); X = lector()(SALE); k, r, qq = X.clips[m]; i = min(int(float(t) * k['fps']), k['cuadros'] - 1); C.retrato(L, esq, ar[3] if len(ar) > 3 else f'{D}/retrato.png', v['grupos'], qq[i], r[i], float(ar[2]) if len(ar) > 2 else 28, expo=float(C.os.environ.get('EXPO', .8)))
