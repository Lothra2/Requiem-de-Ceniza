"""La momia insomne (acto 2, Sahrim): mil años acostada con los ojos abiertos. Un brazo se le quedó cruzado sobre el pecho, como la enterraron; el otro busca, y de él arrastra la venda que se le suelta. Debajo del lino hay carne
seca del color de la resina, las costillas afuera y la quijada vencida. A veces se le cae una mano: la mira, la recoge y se la vuelve a poner.

    TMP3D=/tmp/w/acto3d/gente2 $PY momia.py carne | armar | clips [clip,clip] | mira

Cuatro momias de un mismo cuerpo y una jefa: la envuelta entera (la boca abierta debajo de la venda y un ojo destapado), la de la máscara de yeso rota (medio deshecha, con la corona de placas), la de tela oscura atada con soga
(el ojo cerrado pintado en la cara), la cortesana (la campeona) y La Borradora: más alta, sin cara, las vendas escritas con nombres tachados, el cincel atado a la muñeca y las manos blancas de polvo de piedra."""
import sys, os, math, pickle, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, cel, campo_de, cae, tira, junta, camino, u_rot, tapa, curva, punto_mano, hondo
import vendas as VE, zombi as Z, gente as G
from gente import Pieza, derecho
from vendas import n3, gf
D = f'{C.TMP}/momia'; os.makedirs(D, exist_ok=True); ESC, KC = .95, 1.24; c3 = n3; SALE = f'{C.RAIZ}/acto1/cuerpos/momia.c3d'
PIES = {'l': (.120, -.030, 14), 'r': (-.118, .050, -17)}                                               # el tobillo (x, z) y hacia dónde mira el pie

# ---------------------------------------------------------------- el esqueleto y la postura en que se esculpe: encorvada, el hombro derecho vencido, los brazos un poco abiertos
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.03, lowerarm_l=1.06, upperarm_r=1.05, lowerarm_r=1.14)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a); q = g('pelvis', cu.X_, 4); q = g('pelvis', cu.Z_, 3)
    for b, x, z, y in (('spine_01', 5, 2, 0), ('spine_02', 10, 4, -3), ('spine_03', 13, 4, -5), ('neck_01', 20, -7, 4), ('Head', -40, -10, 6), ('clavicle_l', 3, 5, 0), ('clavicle_r', 4, 13, -6)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = A('upperarm_l', (.44, -.89, .06)); q = A('lowerarm_l', (.22, -.92, .32)); q = A('hand_l', (.10, -.94, .32)); q = A('upperarm_r', (-.46, -.88, .06)); q = A('lowerarm_r', (-.20, -.88, .43)); q = A('hand_r', (-.08, -.90, .43)); e.q = q; r = n3(0, -.030, -.010)
    for s, polo in (('l', (.24, 0, 1)), ('r', (-.26, 0, 1))): x, z, yaw = PIES[s]; q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), n3(x, .104 * ESC, z), polo, raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base
_E = None
def carne_():
    global _E
    if _E is None: _E = esqueleto()
    return C.Carne(_E[0].copia(), _E[1], ESC)
def J(c, n): return c.T[c.esq.i[n]]

# ---------------------------------------------------------------- lo seco: un cuerpo de cuero y hueso
VACIO = dict(c=(.052, 1.118, .070), r=(.092, .076, .080))                                              # la panza vaciada, a su izquierda: por ahí la abrieron
def cuerpo(hueco=True):
    c = carne_(); C.tronco_seco(c, 1.04, .72, k=.72); C.cuello_seco(c); w = c.w; R = c.giro_w('spine_02')
    if hueco:
        c.huevo(w('spine_01', VACIO['c']), n3(*VACIO['r']) * ESC, R @ f.rot((0, 0, 1), -.35), k=.008, op=QUITA, tag=4, ru=(.014, 34, 5)); c.huevo(w('spine_03', (.090, 1.262, .060)), n3(.052, .064, .062) * ESC, c.giro_w('spine_03'), k=.010, op=QUITA, tag=4, ru=(.008, 40, 6))
        for i, y in enumerate((1.300, 1.248)): P = [((.128 + .006 * i) * math.sin(a), y - .036 * math.sin(a), -.014 + .102 * math.cos(a)) for a in np.radians(np.linspace(125, 22 if i == 0 else 52, 9))]; c.tubo([w('spine_03', p) for p in P], np.linspace(.0140, .0115, 9) * ESC, k=.004, tag=8)      # dos costillas grandes cruzando lo vacío
    for s, g in ((1, (1.26, 1.24)), (-1, (1.30, 1.30))): C.brazo_seco(c, s, *g)
    for s in (1, -1): C.pierna_seca(c, s, 1.22); C.pie_desnudo(c, s, 1.18)
    return c
def mano(s, puno=False, g=1.62):
    """La mano aparte, con la muñeca cerrada: se le puede caer."""
    c = carne_()
    if puno: C.mano(c, s, C.PUNO, g=g * .97, gordo=1.18, pulgar=C.PULGAR_P, una=.010)
    else: C.mano(c, s, ((16, 14, 34, 24), (5, 6, 40, 28), (-7, 12, 42, 30), (-19, 18, 40, 32), 0), g=g, gordo=1.14, una=.020)
    c.cap(c.m('lowerarm', (0, .93, 0), s), c.m('lowerarm', (0, 1.0, 0), s), .0250 * ESC, .0260 * ESC, k=.014); return c
def bulto(que):
    """El cuerpo relleno sobre el que se enrollan las vendas (no se ve)."""
    c = carne_(); m, w, e = c.m, c.w, ESC
    if que.startswith('brazo'): s = 1 if que.endswith('l') else -1; c.huevo(m('upperarm', (0, .02, 0), s), n3(.058, .062, .058) * e, c.giro_m('upperarm', s), k=.02); c.cap(m('upperarm', (0, .04, 0), s), m('upperarm', (0, 1, 0), s), .0530 * e, .0445 * e, k=.03); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, 1.02, 0), s), .0470 * e, .0350 * e, k=.02); c.huevo(m('lowerarm', (0, .28, 0), s), n3(.050, .10, .047) * e, c.giro_m('lowerarm', s), k=.03)
    elif que.startswith('pierna'):
        s = 1 if que.endswith('l') else -1; c.cap(m('thigh', (.006, 0, 0), s), m('thigh', (0, 1, 0), s), .0860 * e, .0590 * e, k=.03); c.huevo(m('calf', (0, .01, .008), s), n3(.060, .060, .058) * e, c.giro_m('calf', s), k=.03); c.cap(m('calf', (0, .02, 0), s), m('calf', (0, 1.0, -.004), s), .0580 * e, .0430 * e, k=.02); c.huevo(m('calf', (0, .30, -.014), s), n3(.056, .11, .058) * e, c.giro_m('calf', s), k=.04)
        F = c.giro_w('foot', s); W = lambda b, x, y, z: w(b, (.089 + x, y, z), s); c.huevo(W('foot', 0, .046, -.062), n3(.042, .046, .044) * e, F, k=.02); c.cap(W('foot', 0, .092, -.036), W('foot', .002, .052, .060), .044 * e, .036 * e, k=.03); c.cap(W('foot', 0, .040, .040), W('ball', .004, .030, .118), .042 * e, .030 * e, k=.02, chata=(F @ n3(0, 1, 0), 1.35))
    else:
        c.huevo(w('pelvis', (0, .950, -.014)), n3(.158, .112, .126) * e, c.giro_w('pelvis'), k=.05); c.huevo(w('spine_01', (0, 1.075, -.010)), n3(.132, .110, .108) * e, c.giro_w('spine_01'), k=.05); c.huevo(w('spine_02', (0, 1.20, -.010)), n3(.144, .120, .116) * e, c.giro_w('spine_02'), k=.05); c.huevo(w('spine_03', (0, 1.340, -.016)), n3(.166, .150, .128) * e, c.giro_w('spine_03'), k=.05)
        for s in (1, -1): c.huevo(w('clavicle', (.146, 1.446, -.030), s), n3(.070, .058, .070) * e, c.giro_w('clavicle', s), k=.05); c.huevo(w('pelvis', (.080, .905, -.010), s), n3(.088, .100, .096) * e, c.giro_w('pelvis'), k=.04)
        c.cap(w('spine_03', (0, 1.44, -.030)), w('neck_01', (0, 1.600, -.004)), .064 * e, .056 * e, k=.05)
    return c

# ---------------------------------------------------------------- las cabezas (las medidas de `zombi.marco_cabeza`: el origen entre los ojos y las orejas)
def cabeza_seca():
    c = carne_(); Z.craneo(c); Z.quijada(c); h, R = Z.marco_cabeza(c); c.cap(h((0, -.060, -.030)), c.w('neck_01', (0, 1.560, -.020)), .040 * KC * ESC, .046 * ESC, k=.04); return c
def bulto_cabeza(lisa=False):
    """La cabeza ya amortajada: la forma sobre la que van las vendas."""
    c = carne_(); h, R = Z.marco_cabeza(c); e = KC * ESC; H = lambda p, r, s=1, **k: c.huevo(h(p, s), n3(*r) * e, R, **k); H((0, .022, -.014), (.0800, .0930, .1010), k=.03); H((0, -.040, .022), (.0660, .0620, .0700), k=.05); H((0, -.100, .040), (.0500, .0460, .0500), k=.05); c.tubo([h((-.045, .014, .078)), h((0, .016, .088)), h((.045, .014, .078))], n3(.012, .012, .012) * e, k=.03); H((0, -.020, .092), (.012, .024, .012), k=.03); return c
def lisa():
    """La cara de La Borradora: un óvalo de yeso pulido, con las marcas del cincel donde hubo ojos y boca."""
    c = carne_(); h, R = Z.marco_cabeza(c); e = KC * ESC; H = lambda p, r, s=1, G_=None, **k: c.huevo(h(p, s), n3(*r) * e, R if G_ is None else R @ G_, **k); H((0, .010, -.012), (.0790, .1080, .0960), k=.03); H((0, -.055, .020), (.0640, .0860, .0720), k=.05); H((0, .030, .034), (.0680, .0820, .0600), k=.05)
    for s in (1, -1): H((.034, .004, .1010), (.020, .0085, .012), s, f.rot((0, 0, 1), -.10 * s), k=.010, op=QUITA, tag=2, ru=(.004, 90, 3))
    H((0, -.066, .0960), (.021, .0060, .012), k=.008, op=QUITA, tag=2, ru=(.004, 90, 4)); c.tubo([h((.050, .080, .070)), h((.030, .050, .094)), h((.036, .010, .098)), h((.020, -.030, .098))], n3(.0050, .0046, .0040, .0016) * e, k=.002, op=QUITA, tag=3); c.cap(h((0, -.070, -.020)), c.w('neck_01', (0, 1.545, -.020)), .044 * e, .046 * ESC, k=.04); return c
def mascara(rota=True):
    """La máscara de yeso: los ojos cerrados, la boca que sonríe apenas. Le falta el lado derecho de abajo."""
    c = carne_(); h, R = Z.marco_cabeza(c); e = KC * ESC; H = lambda p, r, s=1, G_=None, **k: c.huevo(h(p, s), n3(*r) * e, R if G_ is None else R @ G_, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], n3(*r) * e, **k); H((0, .010, -.004), (.0940, .1120, .1120), k=.03); H((0, -.062, .026), (.0700, .0800, .0860), k=.05); T(((0, .030, .108), (0, -.012, .122), (0, -.030, .124)), (.0085, .0095, .0120), k=.012)
    for s in (1, -1): T(((.006, .034, .106), (.030, .042, .100), (.062, .028, .078)), (.0085, .0095, .0060), s, k=.012, tag=3); H((.034, .004, .088), (.0230, .0165, .0200), s, k=.008); T(((.012, -.002, .106), (.034, -.0110, .1070), (.058, .002, .086)), (.0036, .0046, .0036), s, k=.0015, tag=2)
    T(((-.024, -.066, .098), (0, -.070, .110), (.024, -.066, .098)), (.0055, .0085, .0055), k=.006, tag=4); T(((-.026, -.058, .100), (0, -.0600, .112), (.026, -.058, .100)), (.0022, .0030, .0022), k=.001, op=QUITA, tag=2)
    H((0, .010, -.012), (.0830, .1010, .1010), k=.002, op=QUITA, tag=5); H((0, -.050, .010), (.0600, .0760, .0840), k=.004, op=QUITA, tag=5); c.caja(h((0, 0, -.104)), n3(.2, .3, .092) * e, R, k=.002, op=QUITA)
    if rota: H((-.074, -.052, .080), (.062, .064, .080), k=.002, op=QUITA, tag=6, ru=(.016, 38, 9)); H((-.040, -.122, .070), (.050, .040, .090), k=.002, op=QUITA, tag=6, ru=(.014, 40, 11)); T(((-.020, .000, .130), (-.004, .040, .122), (-.016, .072, .106), (.004, .106, .070)), (.0045, .0040, .0036, .0020), k=.001, op=QUITA, tag=2)
    return c
def sudario():
    """La cabeza de la oscura: el paño apretado sobre la cara (el ceño, la nariz, la boca abierta) y suelto sobre los hombros."""
    c = carne_(); h, R = Z.marco_cabeza(c); e = KC * ESC; w = c.w; H = lambda p, r, s=1, **k: c.huevo(h(p, s), n3(*r) * e, R, **k); H((0, .024, -.016), (.0860, .0990, .1060), k=.03); H((0, -.030, .018), (.0760, .0860, .0840), k=.05); H((0, -.104, .040), (.0540, .0500, .0540), k=.05)
    c.cap(h((0, -.070, -.030)), w('neck_01', (0, 1.555, -.020)), .064 * e, .078 * ESC, k=.05); c.huevo(w('spine_03', (0, 1.488, -.026)), n3(.158, .060, .122) * ESC, c.giro_w('spine_03'), k=.05)
    for s in (1, -1): c.huevo(w('clavicle', (.150, 1.462, -.030), s), n3(.074, .046, .078) * ESC, c.giro_w('clavicle', s), k=.05)
    c.cap(w('spine_03', (0, 1.42, .120)), w('spine_03', (0, 1.36, .140)), .070 * ESC, .030 * ESC, k=.05, chata=(c.giro_w('spine_03') @ n3(0, 0, 1), 2.2)); c.cap(w('spine_03', (0, 1.42, -.140)), w('spine_03', (0, 1.30, -.160)), .080 * ESC, .034 * ESC, k=.05, chata=(c.giro_w('spine_03') @ n3(0, 0, 1), 2.2)); return c

# ---------------------------------------------------------------- los colores (sRGB): el lino tostado sobre lo negro de la resina, y tres acentos (el yeso, el azul de la tela, el ocre)
LINO, LINO_S, RESINA, POLVO = c3(.835, .745, .590), c3(.660, .545, .400), c3(.440, .275, .145), c3(.86, .79, .66)
CARNE, CARNE_C, CARNE_H, HUESO = c3(.270, .185, .135), c3(.500, .360, .250), c3(.100, .068, .056), c3(.760, .640, .460)
ANIL, ANIL_S, ANIL_C, OCRE, SOGA = c3(.265, .295, .440), c3(.150, .165, .265), c3(.470, .505, .650), c3(.860, .580, .180), c3(.720, .540, .280)
YESO, YESO_S, LAPIS, ORO, ORO_S = c3(.800, .750, .640), c3(.560, .500, .400), c3(.095, .200, .430), c3(.720, .510, .190), c3(.340, .215, .085)
TINTA, TACHA, CAL = c3(.105, .075, .070), c3(.430, .085, .060), c3(.800, .775, .715)
def pinta_seca(V, N, T, tg, s0=1, cabeza=False, hz=None):
    cv = hondo(V, N, T, 5); n1, n2, n3_ = rn(V, 8, s0, 3), rn(V, 24, s0 + 1, 3), rn(V, 60, s0 + 2, 2); K = mez(CARNE, CARNE_C, sm(-.25, .55, n1 + .4 * n2)); K = mez(K, CARNE_H, sm(.05, .5, -n1 + .3 * n3_) * .6); K = mez(K, CARNE_C * 1.12, sm(.52, .78, cv) * .85); K = mez(K, CARNE_H, sm(.47, .28, cv) * .9); K = mez(K, POLVO * .80, sm(.35, .95, N[:, 1]) * sm(-.2, .5, n2) * .40); k = np.isin(tg, (1, 2)); K = mez(K, HUESO * .92, k * sm(.44, .66, cv) * .75); M = np.tile([.62, 0, .04, 0.0], (len(V), 1)); M[:, 0] -= .16 * sm(.5, .8, cv)
    g = tg == 4; K[g] = (c3(.080, .048, .038) * (1 + .4 * n2)[:, None])[g]; g = tg == 8; K[g] = mez(HUESO, CARNE, sm(-.1, .5, n2) * .55)[g]; g = tg == 5; K[g] = c3(.115, .085, .065); g = tg == 6; K[g] = (HUESO * (.95 + .2 * n3_)[:, None])[g]; g = tg == 7; K[g] = c3(.13, .06, .055)
    if cabeza: g = tg == 9; K[g] = K[g] * .42; g = tg == 3; K[g] = c3(1.0, .88, .52); M[g] = (.15, 0, .2, .50)
    return np.clip(K, 0, 1), M

# ---------------------------------------------------------------- armar
class Lote:
    """Las piezas de la momia mientras se arman: el esqueleto con sus cadenas, la piel densa (de donde copian los pesos las vendas) y la lista."""
    def __init__(s, esq, c): s.esq, s.c, s.L, s.nb = esq, c, [], len(esq.n); s.todos = np.arange(s.nb)
    def mete(s, n, V, N, T, K, M, W, parte=0, grupo=0, meta=99999, nivel=None, liviana=1.0, cuida=None, color=.012, piso=.30, borde=60.0):
        if isinstance(W, str): W = C.uno(len(V), s.esq.i[W])
        elif not isinstance(W, tuple): W = C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), s.todos)
        p = Pieza(n, V, N, T, np.clip(K, 0, 1), M, W, C.parte_de(T, *W, s.esq, {'quijada': 1}) if parte is None else parte, grupo, 1.0, meta, cuida, color, liviana, borde); p.nivel, p.piso = nivel, piso; s.L.append(p); return p
    def tabla(s, I, W): X = np.zeros((len(I), s.nb)); [np.add.at(X, (np.arange(len(I)), I[:, a]), W[:, a]) for a in range(4)]; return X
def cue(c, esq, V, M, s0=.10, s1=1.05):
    """Los pesos del cuello: de la cabeza al pecho pasando por el cuello."""
    a, b = J(c, 'neck_01'), J(c, 'Head'); d = b - a; s = (V - a) @ d / (d @ d); r = np.linalg.norm(V - a - np.clip(s, -1, 1.3)[:, None] * d, axis=1); k = sm(.095, .070, r) * sm(-.35, .10, s); X = np.zeros_like(M); wh = sm(s0, s1, s); w3 = sm(.10, -.35, s); X[:, esq.i['Head']] = wh; X[:, esq.i['neck_01']] = (1 - wh) * (1 - w3); X[:, esq.i['spine_03']] = (1 - wh) * w3; return M * (1 - k[:, None]) + X * k[:, None], s, r
BRAZOS = [f'{b}_{l}' for b in ('upperarm', 'lowerarm', 'hand') for l in 'lr']
# las cadenas: nombre, de qué hueso cuelga, dónde nace (función del cuerpo), hacia dónde sale, cuánto mide y cuántos huesos
def anclas(c, h, R):
    m, w = c.m, c.w; return dict(a=('lowerarm_r', m('lowerarm', (.010, .80, -.020), -1), n3(-.35, -1, -.10), .82, 4), b=('lowerarm_l', m('lowerarm', (.030, .10, -.030), 1), n3(.4, -1, -.5), .46, 3), c=('pelvis', w('pelvis', (-.062, .925, -.150)), n3(-.10, -.8, -.6), 1.22, 5), d=('pelvis', w('pelvis', (.070, .955, .120)), n3(.12, -1, .35), .68, 4), e=('Head', h((.020, .015, -.112)), R @ n3(.15, -.6, -.8), .56, 4))
def lineas(c, cf, h, R):
    O = {}
    for n, (b, p, v, l, k) in anclas(c, h, R).items(): O[n] = VE.suelta_tira(cf, p, v, l, .07, 21, off=.016, sigue=.62, s0=30 + ord(n))[5]
    for n, s in (('pa', 1), ('pb', -1)): p = h((.070, .050, .030), s); O[n] = VE.suelta_tira(cf, p, R @ n3(.8 * s, -.4, .35), .74, .07, 21, off=.022, sigue=.45, s0=50 + s)[5]
    return O
def huesos():
    c = cuerpo(); e = c.esq.copia(); h, R = Z.marco_cabeza(c); e.agrega('quijada', 'Head', h(Z.BISAGRA), e.mundo()[1][e.i['Head']]); t = bulto('torso'); [setattr(t, 'L', t.L + bulto(q).L) for q in ('brazo_l', 'brazo_r', 'pierna_l', 'pierna_r')]; t.L += bulto_cabeza().L; cf = campo_de(t); O = lineas(c, cf, h, R); A = anclas(c, h, R)
    for n in 'abcde': e.cadena(f'tela_{n}', A[n][0], C.curva(O[n], A[n][4] + 1))
    for n in ('pa', 'pb'): e.cadena(f'pelo_{n[1]}', 'Head', C.curva(O[n], 5))
    return e, c, cf, O
def carne(h=.0040):
    O = {}
    for n, c, k in (('cuerpo', cuerpo(), 1), ('mano_l', mano(1), .62), ('mano_r', mano(-1), .62), ('puno_r', mano(-1, True), .62), ('seca', cabeza_seca(), .62), ('mascara', mascara(), .62), ('mascara_ok', mascara(False), .62), ('sudario', sudario(), .9), ('lisa', lisa(), .7)): O.update({f'{a}_{n}': x for a, x in zip('VNTg', c.malla(h * k))})
    np.savez(f'{D}/carne.npz', **O)
def armar(cuaja=True):
    Zc = np.load(f'{D}/carne.npz'); esq, c, cf, LI = huesos(); B = Lote(esq, c); h, R = Z.marco_cabeza(c); de = lambda n: tuple(Zc[f'{a}_{n}'] for a in 'VNTg'); i = esq.i; e = KC * ESC
    # ---- lo seco
    V, N, T, tg = de('cuerpo'); I, W = C.pesos_carne(V, c, cu.NUCLEO); M = B.tabla(I, W); M, s, r = cue(c, esq, V, M); q = np.minimum(.62 - s + 9 * np.maximum(r - .10, 0), 9)
    for l, sd in (('l', 1), ('r', -1)): a, b = J(c, f'lowerarm_{l}'), J(c, f'hand_{l}'); t = (V - a) @ (b - a) / ((b - a) @ (b - a)); d = np.linalg.norm(V - a - np.clip(t, 0, 2)[:, None] * (b - a), axis=1); q = np.where((d < .12) & (t > .3), np.minimum(q, (.985 - t) * .25), q)
    for x in ('hand_l', 'hand_r'): M[:, i['lower' + 'arm' + x[4:]]] += M[:, i[x]]; M[:, i[x]] = 0
    V, T, N, tg, M = C.recorta(V, T, q, N, tg, M); N, tg = u_(N), np.round(tg[:, 0]).astype(int); K, MM = pinta_seca(V, N, T, tg); IW = C.mejores(M, B.todos); j0 = IW[0][:, 0]; cui = np.where(np.isin(tg, (4, 8)), 2.6, 1.0) * np.where(np.isin(j0, [i[x] for x in ('spine_03', 'spine_02', 'lowerarm_l', 'lowerarm_r', 'foot_l', 'foot_r', 'ball_l', 'ball_r')]), 1.5, 1) * np.where(np.isin(j0, [i[x] for x in ('thigh_l', 'thigh_r', 'pelvis')]), .5, 1); B.mete('carne', V, N, T, K, MM, IW, None, 0, 3000, liviana=.34, cuida=cui); piel = (V[::4], IW[0][::4], IW[1][::4])
    munon = lambda l, sd: C.junta_piezas([(*C.loft([[c.m('lowerarm', (math.cos(a) * rr, y, math.sin(a) * rr), sd) for a in np.linspace(0, 2 * math.pi, 7)[:-1]] for y, rr in ((.95, .021), (1.00, .019), (1.012, .008))]), CARNE_H, (.7, 0, 0, 0), 60)])
    for l, sd, no in (('l', 1, 'mano_l'), ('r', -1, 'mano_r')):
        V, N, T, tg = de(no); K, MM = pinta_seca(V, N, T, tg, 40 + sd); y = (V - J(c, f'hand_{l}')) @ qmat(c.Q[c.esq.i[f'hand_{l}']])[:, 1]; K = mez(K, CARNE_H, sm(.10, .20, y) * .5); g = y > -.022; V, T, N, K, MM = C.recorta(V, T, y + .022, N, K, MM); B.mete(no, V, u_(N), T, K, MM, f'hand_{l}', 3 if sd > 0 else 5, 9, 330, liviana=.42, color=.016)
        v, n, t, k, mm = munon(l, sd); B.mete(f'munon_{l}', v, n, t, k, mm, f'lowerarm_{l}', 3 if sd > 0 else 5, 0)
    # las manos de La Borradora: blancas de polvo de piedra; la derecha, cerrada sobre el cincel atado
    for l, sd, no in (('l', 1, 'mano_l'), ('r', -1, 'puno_r')):
        V, N, T, tg = de(no); cv = hondo(V, N, T, 4); n1 = rn(V, 26, 81, 3); y = (V - J(c, f'hand_{l}')) @ qmat(c.Q[c.esq.i[f'hand_{l}']])[:, 1]; K = mez(CAL, CAL * .62, sm(.50, .30, cv)); K = mez(K, CARNE_C, sm(.0, -.05, y + .012 * n1)); K = mez(K, CAL * [.80, .76, .70], sm(-.1, .5, n1) * .5); g = tg == 5; K[g] = c3(.30, .27, .24); V, T, N, K = C.recorta(V, T, y + .022, N, K); B.mete('blanca_' + l, V, u_(N), T, K, (.85, 0, .05, 0), f'hand_{l}', 3 if sd > 0 else 5, 10, 330, liviana=.42, color=.016)
    pone_cincel(B, c)
    # ---- la cabeza seca (la llevan la envuelta y las de la máscara)
    V, N, T, tg = de('seca'); a, b = J(c, 'neck_01'), J(c, 'Head'); s = (V - a) @ (b - a) / ((b - a) @ (b - a)); r = np.linalg.norm(V - a - np.clip(s, -1, 1.3)[:, None] * (b - a), axis=1); V, T, N, tg = C.recorta(V, T, np.where(r < .085, s - .30, 1.0), N, tg); N, tg = u_(N), np.round(tg[:, 0]).astype(int); k1, k2 = carne_(), carne_(); Z.craneo(k1); Z.quijada(k2); wj = sm(-.005, .005, k1.campo(V) - k2.campo(V)); X = np.zeros((len(V), B.nb)); X[:, i['Head']] = 1 - wj; X[:, i['quijada']] = wj; Y, s, r = cue(c, esq, V, X); kk = (sm(1.35, .75, s) * (1 - wj))[:, None]; X = X * (1 - kk) + Y * kk; K, MM = pinta_seca(V, N, T, tg, 60, True); cui = np.where(np.isin(tg, (3, 4, 6, 9)), 3.0, 1.0); IW = C.mejores(X, B.todos); B.mete('seca', V, N, T, K, MM, IW, 1, 15, 780, liviana=.36, cuida=cui, color=.016); pielc = (V[::3], IW[0][::3], IW[1][::3])
    # ---- las vendas
    envuelve(B, c, h, R, piel, pielc, LI, cf); cabezas(B, c, h, R, pielc, de, cf)
    # ---- las tapas de los cortes: secas, sin sangre
    E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); j = lambda n: J(c, n); a, b = j('neck_01'), j('Head')
    for parte, p, eje, r, rh, hu in ((1, a + (b - a) * .5, b - a, .056, .017, 'neck_01'), (2, j('upperarm_l') + E('upperarm_l') * .055, E('upperarm_l'), .052, .016, 'clavicle_l'), (3, j('lowerarm_l') + E('lowerarm_l') * .02, E('lowerarm_l'), .046, .015, 'upperarm_l'), (4, j('upperarm_r') + E('upperarm_r') * .055, E('upperarm_r'), .052, .016, 'clavicle_r'), (5, j('lowerarm_r') + E('lowerarm_r') * .02, E('lowerarm_r'), .046, .015, 'upperarm_r'), (6, j('thigh_l') + E('thigh_l') * .085, E('thigh_l'), .080, .020, 'pelvis'), (7, j('calf_l') + E('calf_l') * .03, E('calf_l'), .056, .018, 'thigh_l'), (8, j('thigh_r') + E('thigh_r') * .085, E('thigh_r'), .080, .020, 'pelvis'), (9, j('calf_r') + E('calf_r') * .03, E('calf_r'), .056, .018, 'thigh_r')):
        V, N, T, co = tapa(p, eje, r * ESC, rh, parte); l = co.mean(1, keepdims=True); co = mez(CARNE_H, CARNE_C * 1.15, np.clip(l[:, 0] * 2.6, 0, 1)); co = np.where(l > .55, HUESO, co); B.mete(f'tapa{parte}', V, N, T, co, (.7, 0, 0, 0), hu, 100 + parte, 0, 84, liviana=.45, color=.02)
    if cuaja:
        for m in B.L: m.cuaja()
        for v in VARIANTES:
            g = set(v['grupos']) | {0}; P = [m for m in B.L if not m.nombre.startswith('tapa') and set(np.unique(m.grupo)) & g and m.nivel != 1]; hechas = getattr(armar, 'ya', set()); solo = [m.nombre for m in P if m.nombre not in hechas]
            if solo: C.oclusion_j(P, solo=solo); armar.ya = hechas | set(solo)
        for m in B.L:
            if m.nivel == 1: continue
            q = list(m.j); q[6] = m.piso + (1 - m.piso) * q[6] ** .9; m.j = tuple(q)
        cer = [m for m in B.L if m.nivel == 0]
        for m in B.L:                                                                                  # el liviano toma lo tapado de su gemela
            if m.nivel == 1:
                from scipy.spatial import cKDTree
                o = [x for x in cer if x.nombre == m.nombre.replace('_lejos', '')]; q = list(m.j); q[6] = o[0].j[6][cKDTree(o[0].j[0]).query(m.j[0])[1]] if o else np.full(len(m.j[0]), .85); m.j = tuple(q)
        armar.ya = set()
    return B, esq
def pone_cincel(B, c):
    """Un cincel de cantero: el vástago de ocho caras, la cabeza aplastada de los golpes, el filo; y las vueltas de venda que lo atan a la muñeca."""
    o, R = C.lugar_puno(c, -1, 1.62 * .97); R = R * n3(-1, -1, 1); O = []; r = .0185
    O.append((*C.torno([(.0, -.115), (.026, -.115), (.030, -.100), (.0200, -.088), (r, -.08), (r, .11), (.0150, .150)], 7)[::2], c3(.33, .315, .30), (.42, .85, 0, 0), 30)); g = C.extruye([(-.0165, .138), (.0165, .138), (.0290, .245), (-.0290, .245)], .012); O.append((g[0], g[1], c3(.70, .68, .64), (.28, .85, 0, 0), 20)); V, N, T, K, M = C.junta_piezas(O, o, R); B.mete('cincel', V, N, T, K, M, 'hand_r', 5, 10, 200, liviana=.6)
    k = mano(-1, True); k.cap(o - R[:, 1] * .09, o + R[:, 1] * .10, .020, k=.01); cp = campo_de(k); w = c.m('lowerarm', (0, .96, 0), -1)
    for j, P in enumerate(([w, (w + o) / 2 + R[:, 0] * .035, o - R[:, 1] * .070 + R[:, 0] * .01, (w + o) / 2 - R[:, 0] * .035, w - R[:, 0] * .01], )):
        V, N, T, u, fi, _ = VE.suelta_tira(cp, o - R[:, 1] * .085, n3(-.3, -1, .1), .26, .040, 9, off=.010, s0=90); B.mete('ata', V, N, T, np.repeat((LINO * .92)[None], len(V), 0) * np.array([.7, 1, 1.0])[fi][:, None], (.9, 0, .1, 0), 'hand_r', 5, 10)
    G_, T, d = VE.faja(cp, VE.Eje([o - R[:, 1] * .10, o, o + R[:, 1] * .02], R[:, 0]), .004, .075, .030, .032, 8, r1=.08); V = G_.reshape(-1, 3); N = C.normales_de(V, T); B.mete('ata2', V, N, T, VE.tinta(V, N, T, d, LINO, LINO_S, RESINA, 91), (.9, 0, .1, 0), 'hand_r', 5, 10)
GRUPOS = {1: 'el tronco envuelto', 2: 'el tronco deshecho', 3: 'la tela oscura con sus sogas', 4: 'la cara vendada', 5: 'la máscara rota', 6: 'el sudario con el ojo cerrado', 7: 'el tronco escrito', 8: 'la cara lisa', 9: 'las manos', 10: 'las manos blancas y el cincel', 11: 'vendas del brazo izquierdo', 12: 'vendas del brazo derecho', 13: 'vendas de la pierna izquierda', 14: 'vendas de la pierna derecha', 15: 'la cabeza seca', 16: 'las puntas que cuelgan', 17: 'la corona de placas', 18: 'la máscara entera', 19: 'los nombres tachados de brazos y piernas'}
VARIANTES = [dict(n='envuelta', grupos=[1, 4, 9, 11, 12, 13, 14, 15, 16], peso=5), dict(n='mascara', grupos=[2, 5, 9, 12, 13, 15, 16], peso=4), dict(n='oscura', grupos=[3, 6, 9], peso=3), dict(n='cortesana', grupos=[3, 9, 15, 17, 18], peso=0, talla=1.12), dict(n='borradora', grupos=[7, 8, 10, 11, 12, 13, 14, 19], peso=0, talla=1.2, donde='borradora')]
def envuelve(B, c, h, R, piel, pielc, LI, cf):
    m, w, esq = c.m, c.w, B.esq; i = esq.i; bu = {q: campo_de(bulto(q)) for q in ('brazo_l', 'brazo_r', 'pierna_l', 'pierna_r', 'torso')}; T3 = c.giro_w('spine_03')
    def pesa(V, brazo=False):
        M = C.copia_pesos(V, *piel, nb=B.nb)
        if not brazo:
            for b in BRAZOS: M[:, i[b]] *= .10
        return M + 1e-9
    def pon(n, G_, T, d, grupo, tinte, s0, brazo=False, nivel=0, parte=None, **k): V = G_.reshape(-1, 3); N = C.normales_de(V, T); B.mete(n, V, N, T, VE.tinta(V, N, T, d, *tinte, s0=s0, **k), (.90, 0, .10, 0), pesa(V, brazo), parte, grupo, nivel=nivel, piso=.42)
    claro = (LINO, LINO_S, RESINA); osc = (ANIL, ANIL_S, ANIL_S * .8); fo = (.55, .95, 1.55, .35)
    EJ = {**{f'brazo_{l}': VE.Eje([J(c, f'upperarm_{l}'), J(c, f'lowerarm_{l}'), J(c, f'hand_{l}')]) for l in 'lr'}, **{f'pierna_{l}': VE.Eje([J(c, f'thigh_{l}'), J(c, f'calf_{l}'), J(c, f'foot_{l}')]) for l in 'lr'}, 'torso': VE.Eje([w(b, (0, y, z)) for b, y, z in (('pelvis', .845, -.004), ('pelvis', .95, -.010), ('spine_01', 1.07, -.010), ('spine_02', 1.20, -.012), ('spine_03', 1.35, -.018), ('spine_03', 1.47, -.022))])}
    # brazos y piernas, en lino y en añil; de cerca con su labio, de lejos con tres hilos
    for q, (s0, s1, paso, an, seg, gr) in dict(brazo_l=(.050, -.004, .074, .073, 10, 11), brazo_r=(.050, -.004, .074, .073, 10, 12), pierna_l=(.040, -.012, .088, .087, 11, 13), pierna_r=(.040, -.012, .088, .087, 11, 14)).items():
        E = EJ[q]; s1 = E.largo + s1; br = q.startswith('brazo'); sd = 1 if q.endswith('l') else -1; k = dict(tumba=.016 if br else .030, fase=.8 * sd if br else -1.5 * sd, gira=sd, r1=.13, afloja=.010, dado=ord(q[0]) + sd, th0=2.2)
        for nv, (fi, sg) in enumerate(((VE.FILAS, seg), (VE.LIVIANAS, seg * .62))):
            suf = '_lejos' if nv else ''; G_, T, d = VE.faja(bu[q], E, s0, s1, paso, an, sg, filas=fi, **k); pon(q + suf, G_, T, d, gr, claro, 100 + ord(q[0]) + 3 * sd, br, nv, polvo=POLVO); G_, T, d = VE.faja(bu[q], E, s0, s1, paso * 1.18, an * 1.18, sg, filas=fi, **{**k, 'gira': -sd, 'dado': 9 + sd}); pon('osc_' + q + suf, G_, T, d, 3, osc, 140 + ord(q[0]) + 3 * sd, br, nv, filas_=fo, varia=.10, mancha=.4, polvo=POLVO * .7)
        if not br:                                                                                      # el pie: dos vueltas cruzadas y el talón
            l = q[-1]; F = c.giro_w('foot', sd); W = lambda b, x, y, z: w(b, (.089 + x, y, z), sd); EF = VE.Eje([W('foot', 0, .060, -.050), W('foot', 0, .046, .030), W('ball', .004, .036, .108)], F @ n3(0, 1, 0))
            for gg, ti, n0, kk in ((gr, claro, 'pie', {}), (3, osc, 'osc_pie', dict(filas_=fo))): G_, T, d = VE.faja(bu[q], EF, .015, .125, .055, .058, 9, th0=.5, tumba=.014, r1=.08, dado=5); pon(f'{n0}_{l}', G_, T, d, gg, ti, 170 + sd, False, None, polvo=POLVO, **kk)
    # el tronco: vueltas de la cadera al sobaco y la equis del pecho
    E = EJ['torso']; tor = bu['torso']; X = lambda s: [w('pelvis', (-.135 * s, .985, .070)), w('spine_01', (-.075 * s, 1.085, .110)), w('spine_03', (.010 * s, 1.270, .125)), w('spine_03', (.085 * s, 1.420, .085)), w('clavicle', (.112, 1.510, -.020), s), w('spine_03', (.080 * s, 1.425, -.140)), w('spine_03', (-.020 * s, 1.260, -.150)), w('spine_01', (-.100 * s, 1.080, -.120)), w('pelvis', (-.140 * s, .985, -.070))]
    for nv, (fi, sg, nx) in enumerate(((VE.FILAS, 19, 30), (VE.LIVIANAS, 12, 18))):
        suf = '_lejos' if nv else ''; k = dict(filas=fi, r1=.27, tumba=.020, fase=1.2, dado=3, afloja=.012); G_, T, d = VE.faja(tor, E, .060, E.largo - .125, .094, .094, sg, **k); pon('tronco' + suf, G_, T, d, 1, claro, 200, nivel=nv, polvo=POLVO)
        G_, T, d = VE.faja(tor, E, .060, E.largo - .125, .110, .110, sg, **{**k, 'gira': -1, 'dado': 6}); pon('osc_tronco' + suf, G_, T, d, 3, osc, 220, nivel=nv, filas_=fo, varia=.10, mancha=.4)
        G_, T, d = VE.faja(tor, E, .050, E.largo - .120, .100, .098, sg, **{**k, 'dado': 8, 'tumba': .010, 'afloja': 0}); pon('esc_tronco' + suf, G_, T, d, 7, (LINO * 1.06, LINO, LINO_S), 240, nivel=nv, polvo=POLVO, mancha=.25)
        G_, T, d = VE.faja(tor, E, .030, E.largo - .150, .096, .090, sg, **{**k, 'dado': 12, 'tumba': .034, 'afloja': .026}); T = VE.quita_tramos(T, d, lambda q, th: ((q > 1.55) & (np.sin(th - .55) > -.35)) | (q > 3.0) & (np.cos(th) > -.5)); pon('roto_tronco' + suf, G_, T, d, 2, claro, 260, nivel=nv, polvo=POLVO)      # el deshecho: la cadera envuelta, y del vientre para arriba solo por atrás
        for j, (sd, off) in enumerate(((1, .008), (-1, .017))):
            for gg, ti, n0, an, kk in ((1, claro, 'equis', .086, {}), (7, (LINO * 1.06, LINO, LINO_S), 'esc_equis', .092, dict(mancha=.2)), (3, osc, 'osc_equis', .100, dict(filas_=fo))): G_, T, d = VE.cruza(tor, X(sd), an, nx, fi, off); pon(f'{n0}{j}{suf}', G_, T, d, gg, ti, 280 + j + gg, nivel=nv, **kk)
        G_, T, d = VE.cruza(tor, X(-1)[:6], .080, nx * 2 // 3, fi, .014); pon('roto_equis' + suf, G_, T, d, 2, claro, 300, nivel=nv)
    # las sogas de la oscura: dos en equis, la de la cintura y las de las rodillas
    so = []; tub = lambda P, r=.0125, cer=False: C.tubo_malla(P, r, 5, .16, 95, abierto=not cer)[:3]
    for sd, off in ((1, .026), (-1, .036)): so.append(tub(C.pega(curva(X(sd), 34), tor, off, 10)))
    for y, off in ((.985, .030), (1.010, .030)): P, _, _ = C.cerco(c, tor, 'spine_01' if y > 1 else 'pelvis', y, 26, off=off, ladea=.012); so.append(tub(P, .0135, True))
    V, N, T = junta(so); K = mez(SOGA, SOGA * .55, sm(-.2, .4, rn(V, 30, 310, 2))) * (.80 + .28 * np.sign(np.sin(V[:, 1] * 260 + V[:, 0] * 210 + V[:, 2] * 180)))[:, None]; B.mete('sogas', V, N, T, K, (.85, 0, .05, 0), pesa(V), 0, 3, 1100, liviana=.30)
    for q, x in (('brazo_l', .27), ('brazo_r', .27), ('pierna_l', .415), ('pierna_r', .415)):
        E = EJ[q]; th = np.linspace(0, 2 * math.pi, 13)[:-1]; so = []
        for d_ in (0, .024): P, t, a, b = E.en(np.full(12, x + d_)); D_ = a * np.cos(th)[:, None] + b * np.sin(th)[:, None]; so.append(tub(P + D_ * VE.radio(bu[q], P, D_, .024)[:, None], .0115, True))
        V, N, T = junta(so); B.mete('soga_' + q, V, N, T, mez(SOGA, SOGA * .6, sm(-.2, .4, rn(V, 30, 311, 2))), (.85, 0, .05, 0), pesa(V, True), None, 3, 130, liviana=.4)
    # las puntas que cuelgan (el lino) y los paños de la oscura (en las mismas cadenas)
    A = anclas(c, h, R); co = lambda V, N, T, u, fi, s0, cl=LINO, os_=LINO_S: mez(np.clip(mez(cl, os_, sm(-.2, .5, rn(V, 12, s0, 3))) * np.array([.80, .98, 1.06])[fi][:, None], 0, 1), os_ * .7, sm(.7, 1, u) * .6)
    def punta(n, nom, grupo, an, p=None, v=None, l=None, s0=1, cl=LINO, os_=LINO_S, seg=15, tu=80, pu=.35, parte=None, corre=None):
        hu, p0, v0, l0, _ = A[n] if n in A else ('Head', LI[n][0], u_(LI[n][1] - LI[n][0]), .74, 4); V, N, T, u, fi, _ = VE.suelta_tira(cf, p0 if p is None else p, v0 if v is None else v, l or l0, an, seg, off=.018, s0=s0, tuerce=tu, punta=pu); V = V if corre is None else V + corre; ra = pesa(V, n in 'ab') if n in 'abcd' else C.copia_pesos(V, *pielc, nb=B.nb); W = VE.pesos_cadena(esq, f'tela_{n}' if n in A else f'pelo_{n[1]}', u * (l or l0) / l0, B.nb, ra, .06); B.mete(nom, V, N, T, co(V, N, T, u, fi, s0, cl, os_), (.90, 0, .22, 0), W, {'a': 5, 'b': 3, 'e': 1}.get(n, 1 if n[0] == 'p' else 10) if parte is None else parte, grupo, liviana=.5, meta=9999, piso=.40); return V, u, fi
    punta('a', 'punta_a', 16, .078, s0=320); punta('a', 'punta_a2', 16, .056, p=A['a'][1] + n3(.02, .06, .03), l=.44, s0=321, seg=10); punta('b', 'punta_b', 16, .074, s0=322, seg=11); punta('c', 'punta_c', 16, .088, s0=323, seg=20, tu=50); punta('c', 'punta_c2', 16, .066, p=A['c'][1] + n3(.10, .03, .0), l=.74, s0=324, seg=13); punta('d', 'punta_d', 16, .080, s0=325, seg=14); punta('e', 'punta_e', 4, .072, s0=326, seg=12); punta('e', 'punta_e2', 5, .066, s0=327, seg=12)
    punta('a', 'osc_a', 3, .080, l=.60, s0=330, cl=ANIL_C, os_=ANIL, seg=12)
    for n, an, l, p in (('d', .205, .66, w('pelvis', (.0, .985, .135))), ('c', .270, .86, w('pelvis', (.0, .985, -.150)))):      # los paños de adelante y de atrás, con su guarda de ocre
        P = cae(p[None], n3(0, -1, .25 if n == 'd' else -.25)[None], l, l / 44, cf, .030, .6)[0][::3]; m_ = len(P); u = np.linspace(0, 1, m_); lado = n3(1, 0, 0); x = np.array([-.5, -.40, -.2, 0, .2, .40, .5]); plie = .016 * np.cos(x * 15); an_ = an * (1 + .16 * u); ade = 1 if n == 'd' else -1; G_ = P[:, None] + lado * (x[None] * an_[:, None])[..., None] + n3(0, 0, ade) * ((plie[None] - .10 * x[None] ** 2) * (.4 + .9 * u[:, None]))[..., None]; G_[:, :, 1] = np.maximum(G_[:, :, 1], .012); V = G_.reshape(-1, 3); T = C.caras(m_, 7)[1]; N = C.normales_de(V, T)
        if (N @ n3(0, 0, ade)).mean() < 0: N, T = -N, T[:, ::-1]
        uu, xx = np.repeat(u, 7), np.tile(x, m_); K = mez(ANIL, ANIL_S, sm(-.2, .5, rn(V, 10, 340, 3))) * (1 + .5 * np.tile(np.cos(x * 15), m_) * .5)[:, None]; K = mez(K, OCRE, (np.abs(xx) > .45) * .9); K = mez(K, OCRE, ((uu > .80) & (uu < .88)) * 1.0); K = mez(K, ANIL_S, sm(.93, 1, uu)); W = VE.pesos_cadena(esq, f'tela_{n}', uu * l / A[n][3], B.nb, B.tabla(*C.uno(len(V), i['pelvis'])), .05); B.mete(f'pano_{n}', V, N, T, K, (.85, 0, .15, 0), W, 10, 3, 260, liviana=.4, piso=.35)
    escribe_nombres(B, c, h, R, EJ, bu, pesa, punta, A, LI)
def cabezas(B, c, h, R, pielc, de, cf):
    """Las cuatro caras: la vendada, la máscara rota (y la entera de la cortesana, con su corona), el sudario y la lisa."""
    esq = B.esq; i = esq.i; e = KC * ESC; loc = lambda V: (V - h((0, 0, 0))) @ R / e; pc = lambda V: C.copia_pesos(V, *pielc, nb=B.nb) + 1e-9; bc = campo_de(bulto_cabeza()); claro = (LINO * 1.03, LINO_S, RESINA)
    E = VE.Eje([h((0, -.150, .020)), h((0, -.08, .012)), h((0, 0, .0)), h((0, .08, -.008)), h((0, .118, -.010))], R @ n3(0, 0, 1))
    for nv, (fi, sg) in enumerate(((VE.FILAS, 15), (VE.LIVIANAS, 10))):
        suf = '_lejos' if nv else ''
        for j, (y0, y1, an, tu, fa, fuera) in enumerate(((.020, .020, .040, .010, .4, None), (.134, .134, .042, .010, 2.6, None), (.178, .178, .046, .008, .2, lambda q, th: np.abs((th + 3.14159 + .50) % 6.28318 - 3.14159) < .52), (.236, .236, .070, .018, -.4, None), (.284, .284, .058, .012, 2.0, None))):      # la barbilla, la nariz, los ojos (el derecho destapado), la frente y la coronilla
            G_, T, d = VE.faja(bc, E, y0 * .95, y0 * .95 + 1e-3, 1e-3, an, sg, th0=2.6 + j, tumba=tu, fase=fa, filas=fi, r1=.20, dado=20 + j, plancha=.8, ondas_=0)
            if fuera: T = VE.quita_tramos(T, d, fuera)
            V = G_.reshape(-1, 3); N = C.normales_de(V, T); K = VE.tinta(V, N, T, d, *claro, s0=400 + j * 3, polvo=POLVO, varia=.12); B.mete(f'cara{j}{suf}', V, N, T, K, (.90, 0, .10, 0), pc(V), 1, 4, nivel=nv, piso=.45)
        for j, P in enumerate(([(.0, .100, .066), (.0, .130, -.020), (0, .085, -.100)], [(-.074, .030, .020), (-.050, .118, .004), (.0, .136, -.010), (.050, .118, -.022), (.076, .030, -.030)], [(.078, .040, .010), (.074, -.050, .024), (.040, -.128, .050), (-.040, -.130, .050), (-.074, -.050, .024), (-.078, .040, .010)])):      # las que pasan por la coronilla y la que sostiene la quijada
            G_, T, d = VE.cruza(bc, [h(p) for p in P], .076 if j < 2 else .044, 11 if not nv else 7, fi, .010 if j < 2 else .012); V = G_.reshape(-1, 3); N = C.normales_de(V, T); B.mete(f'coronilla{j}{suf}', V, N, T, VE.tinta(V, N, T, d, *claro, s0=430 + j, polvo=POLVO), (.90, 0, .10, 0), pc(V), 1, 4, nivel=nv, piso=.45)
    # la boca abierta debajo de la venda: un hueco negro cruzado por dos hilos
    L = []; th = np.linspace(0, 2 * math.pi, 15)[:-1]; P = C.pega(np.stack([h((.004 + math.cos(a) * .0265, -.090 + math.sin(a) * .0370, .10)) for a in th]), bc, .010, 14); ce = C.pega(h((.004, -.090, .10))[None], bc, -.006, 14); V = np.concatenate([P, ce]); T = np.array([(k, (k + 1) % 14, 14) for k in range(14)]); N = C.normales_de(V, T); sg = np.sign((N @ (R @ n3(0, 0, 1))).mean()); B.mete('boca', V, N * sg, T if sg > 0 else T[:, ::-1], c3(.045, .024, .022), (.8, 0, 0, 0), pc(V), 1, 4, liviana=1.0, piso=.8)
    for x, x2 in ((-.044, .046), (.050, -.040)): P = C.pega(np.stack([h((x + (x2 - x) * q, -.056 - .070 * q, .10)) for q in np.linspace(0, 1, 7)]), bc, .015, 12); L.append(tira(P, u_(np.cross(np.gradient(P, axis=0), campo_de(bulto_cabeza())(P)[1])), .013))
    V, N, T = junta(L); N = N * np.sign((N @ (R @ n3(0, 0, 1))))[:, None]; B.mete('hilos', V, N, T, LINO * .95, (.9, 0, 0, 0), pc(V), 1, 4, liviana=1.0, piso=.7)
    # el ojo que no duerme (el derecho): un disco encendido en su cuenca negra, para que se vea desde arriba
    cse = campo_de(cabeza_seca())
    for gr, base_ in ((4, bc), (5, cse)):
        def disco(r_, sale, col, em, no):
            th = np.linspace(0, 2 * math.pi, 11)[:-1]; P = C.pega(np.stack([h((-.0345 + math.cos(a) * r_, -.001 + math.sin(a) * r_ * .82, .10)) for a in th] + [h((-.0345, -.001, .10))]), base_, sale, 14); z_ = (P - h((0, 0, 0))) @ (R @ n3(0, 0, 1)); P = P + (R @ n3(0, 0, 1)) * (np.maximum(z_.max() - .010 - z_, 0))[:, None]; T = np.array([(k, (k + 1) % 10, 10) for k in range(10)]); N = np.repeat((R @ n3(-.25, .25, 1))[None], 11, 0); v = P[T]; T = T if (np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]) @ N[0]).mean() > 0 else T[:, ::-1]; B.mete(f'{no}{gr}', P, u_(N), T, col, (.4, 0, 0, em), 'Head', 1, gr, liviana=1.0, piso=.95)
        disco(.030, .006, c3(.055, .032, .028), 0, 'cuenca'); disco(.0155, .010, c3(1.0, .86, .46), .55, 'ojo')
    # la máscara
    for no, gr in (('mascara', 5), ('mascara_ok', 18)):
        V, N, T, tg = de(no); q = loc(V); cv = hondo(V, N, T, 4); n1, n2 = rn(V, 14, 460, 3), rn(V, 60, 461, 2); K = mez(YESO, YESO_S, sm(.0, .6, n1) * .6); K = mez(K, YESO_S * .7, sm(.46, .30, cv) * .8); g = 1 - np.abs(rn(q, (16, 16, 16), 462, 2)) * 7; K = mez(K, YESO_S * .45, sm(.55, .95, g) * .75)
        K = mez(K, YESO_S * .5, np.isin(tg, (2,)) * .7); K = mez(K, LAPIS * 1.6, sm(1.15, .75, np.hypot((np.abs(q[:, 0]) - .035) / .030, (q[:, 1] - .006) / .017)) * sm(.02, .06, q[:, 2]) * .60); K = mez(K, ORO, sm(.074, .080, q[:, 1]) * .95); K = mez(K, LAPIS, ((q[:, 1] > .086) & (q[:, 1] < .094)) * .9)
        g = np.isin(tg, (5, 6)); K[g] = (YESO_S * .55 * (1 + .3 * n2)[:, None])[g]; M = np.tile([.72, 0, .05, 0.0], (len(V), 1)); me = sm(.074, .080, q[:, 1]) * ~g; M[:, 1] = me * .75; M[:, 0] -= .34 * me; B.mete(no, V, N, T, K, M, 'Head', 1, gr, 620, liviana=.42, color=.050, piso=.50, cuida=np.where(q[:, 2] > .05, 1.6, .7))
    for no, gr, lados in (('mascara', 5, (1,)), ('mascara_ok', 18, (1, -1))):
        cm = campo_de(mascara(gr == 5)); L = []; KK = []
        def trazo(pts, an, col):
            P = C.pega(np.array([h(q_) for q_ in pts]), cm, .0035, 16); nn = cm(P)[1]; t_ = tira(P, u_(np.cross(np.gradient(P, axis=0), nn)), an); L.append((t_[0], t_[1] * np.sign((t_[1] * np.repeat(nn, 3, 0)).sum(1))[:, None], t_[2])); KK.append(np.repeat(np.asarray(col)[None], len(t_[0]), 0))
        for s_ in lados: x_ = np.linspace(0, 1, 7); trazo([(s_ * (.012 + .050 * q_), .004 - .015 * math.sin(math.pi * q_), .12) for q_ in x_], np.interp(x_, [0, .5, 1], [.007, .011, .006]), LAPIS * .75); trazo([(s_ * (.008 + .060 * q_), .034 + .012 * math.sin(math.pi * (.25 + .6 * q_)) - .008 * q_, .12) for q_ in x_], np.interp(x_, [0, .5, 1], [.013, .014, .005]), OCRE * .95)
        if gr == 18: trazo([(-.024 + .048 * q_, -.063 + .004 * math.cos(2 * math.pi * q_), .13) for q_ in np.linspace(0, 1, 7)], np.interp(np.linspace(0, 1, 7), [0, .5, 1], [.004, .010, .004]), c3(.42, .13, .09))
        V, N, T = junta(L); B.mete(no + '_trazos', V, N, T, np.concatenate(KK), (.7, 0, 0, 0), 'Head', 1, gr, liviana=1.0, piso=.8)
    # la corona de placas: alta, de chapas atadas; a la rota le quedan dos y media
    def placas(L, gr, n):
        O = []
        for a, al, an, qu in L:
            P = [(-an / 2, 0), (an / 2, 0), (an * .60, al * .80), (0, al), (-an * .60, al * .80)] if not qu else [(-an / 2, 0), (an / 2, 0), (an * .54, al * .52), (an * .16, al * .74), (-an * .10, al * .56), (-an * .52, al * .92)]; V, T = C.extruye(P, .010); ang = math.radians(a); Rp = f.rot((0, 1, 0), ang) @ f.rot((1, 0, 0), math.radians(-13)); V = V @ Rp.T + n3(math.sin(ang) * .088, .078, -.006 + math.cos(ang) * .098); K = np.where((V[:, 1:2] > .078 + al * .62), ORO * 1.08, ORO); O.append((h_(h, R, V), T, K, (.36, .80, 0, 0), 25)); P2 = [(-an * .26, al * .14), (an * .26, al * .14), (an * .30, al * .62), (-an * .30, al * .62)]
            if not qu: V, T = C.extruye(P2, .015); V = V @ Rp.T + n3(math.sin(ang) * .088, .078, -.006 + math.cos(ang) * .098); O.append((h_(h, R, V), T, LAPIS, (.35, .1, 0, .0), 25))
        V, N, T, K, M = C.junta_piezas(O); B.mete(n, V, N, T, K, M, 'Head', 1, gr, liviana=1.0, piso=.45)
    placas([(0, .165, .062, False), (38, .140, .056, False), (-40, .125, .056, True)], 5, 'corona_rota'); placas([(0, .235, .064, False), (36, .205, .060, False), (-36, .205, .060, False), (72, .165, .056, False), (-72, .165, .056, False)], 17, 'corona')
    # el sudario oscuro y su ojo cerrado
    V, N, T, tg = de('sudario'); q = loc(V); an = np.arctan2(q[:, 0], q[:, 2] + .01); baja = sm(-.10, -.20, q[:, 1]); V = V + N * (.0075 * baja * np.cos(an * 9 + 1.2 * np.sin(an * 3)) + .0030 * np.cos(q[:, 1] * 120 + 3 * np.sin(an * 2)) * sm(-.06, -.12, q[:, 1]))[:, None]; N = C.normales_de(V, T); lim = np.minimum(1, 1) ; c0 = c.w('spine_03', (0, 1.36, 0)); y = (V - c0) @ c.giro_w('spine_03')[:, 1]; V, T, N, tg, q = C.recorta(V, T, y + .035 * rn(V, 9, 470, 2) - .01, N, tg, q); N, tg = u_(N), np.round(tg[:, 0]).astype(int); cv = hondo(V, N, T, 5); K = mez(ANIL, ANIL_S, sm(.0, .5, rn(V, 9, 471, 3)) * .8); K = mez(K, ANIL_C, sm(.52, .75, cv) * .9); K = mez(K, ANIL_S * .6, sm(.47, .30, cv) * .9); K = mez(K, POLVO * .55, sm(.45, 1, N[:, 1]) * .35); K[tg == 4] = ANIL_S * .45
    a, b = J(c, 'neck_01'), J(c, 'Head'); s = (V - a) @ (b - a) / ((b - a) @ (b - a)); X = np.zeros((len(V), B.nb)); wh, w3 = sm(.25, .95, s), sm(.35, -.35, s); X[:, i['Head']] = wh; X[:, i['neck_01']] = (1 - wh) * (1 - w3); lado = (V - c0) @ c.giro_w('spine_03')[:, 0]; wl, wr = sm(.07, .19, lado), sm(-.07, -.19, lado); X[:, i['spine_03']] = (1 - wh) * w3 * (1 - .6 * wl - .6 * wr); X[:, i['clavicle_l']] = (1 - wh) * w3 * .6 * wl; X[:, i['clavicle_r']] = (1 - wh) * w3 * .6 * wr; B.mete('sudario', V, N, T, K, (.82, 0, .10, 0), X, 1, 6, 980, liviana=.34, color=.016)
    # (la cortesana lleva el mismo sudario, abierto en la cara)
    qf = loc(V); ca = np.sqrt((qf[:, 0] / .084) ** 2 + ((qf[:, 1] + .012) / .118) ** 2); v2, t2, n2_, k2, x2 = C.recorta(V, T, np.where(qf[:, 2] > .0, ca - 1, 1.0) * .05, N, K, X); B.mete('sudario_abierto', v2, u_(n2_), t2, k2, (.82, 0, .10, 0), x2, 1, 17, 800, liviana=.34, color=.012)
    cs = campo_de(sudario()); L = []; arco = [h((x, .010 - .036 * (1 - (x / .064) ** 2), .12)) for x in np.linspace(-.064, .064, 11)]; P = C.pega(np.array(arco), cs, .0045, 16); nn = cs(P)[1]; L.append(tira(P, u_(np.cross(np.gradient(P, axis=0), nn)), np.interp(np.linspace(0, 1, 11), [0, .5, 1], [.012, .023, .012])))
    for x in (-.047, -.024, 0, .024, .047): y0 = .002 - .036 * (1 - (x / .064) ** 2); P = C.pega(np.array([h((x, y0, .12)), h((x * 1.10, y0 - .016, .12)), h((x * 1.22, y0 - .036, .12))]), cs, .0045, 16); nn = cs(P)[1]; L.append(tira(P, u_(np.cross(np.gradient(P, axis=0), nn)), n3(.015, .013, .007)))
    V, N, T = junta(L); B.mete('ojo_cerrado', V, N * np.sign((N @ (R @ n3(0, 0, 1))).mean()), T, OCRE * 1.10, (.6, 0, 0, .09), 'Head', 1, 6, liviana=1.0, piso=.8)
    Pn = []; th = np.linspace(0, 2 * math.pi, 17)[:-1]
    for y, z0, r_ in ((.056, -.006, .0125), (-.150, -.008, .0140)): O_ = np.stack([h((0, y - .012 * math.cos(a), z0)) for a in th]); D_ = np.stack([R @ n3(math.sin(a), 0, math.cos(a)) for a in th]); Pn.append(C.tubo_malla(O_ + D_ * (VE.radio(cs, O_, D_, .008, .22))[:, None], r_, 5, .16, 95, abierto=False)[:3])
    for k, (gr, L_) in enumerate(((6, Pn), (17, Pn[1:]))): V, N, T = junta(L_); B.mete(f'soga_cara{k}', V, N, T, mez(SOGA * 1.05, SOGA * .55, sm(-.2, .4, rn(V, 34, 480, 2))), (.85, 0, 0, 0), C.copia_pesos(V, *(lambda m_: (m_.V[::3], m_.I[::3], m_.W[::3]))(next(x for x in B.L if x.nombre == 'sudario')), nb=B.nb) + 1e-9, 1, gr, 170, liviana=.5)
    # la cara lisa
    V, N, T, tg = de('lisa'); a, b = J(c, 'neck_01'), J(c, 'Head'); s = (V - a) @ (b - a) / ((b - a) @ (b - a)); V, T, N, tg = C.recorta(V, T, s - .1, N, tg); N, tg = u_(N), np.round(tg[:, 0]).astype(int); q = loc(V); cv = hondo(V, N, T, 4); n1 = rn(V, 12, 490, 3); K = mez(CAL * 1.06, CAL * [.92, .90, .86], sm(-.1, .5, n1)); K = mez(K, CAL * .60, np.isin(tg, (2,)) * .8); K = mez(K, CAL * .40, (tg == 3) * .8); K = mez(K, CAL * .72, sm(-.10, -.16, q[:, 1])); X = np.zeros((len(V), B.nb)); X[:, i['Head']] = 1; X, _, _ = cue(c, esq, V, X, .2, .8); B.mete('lisa', V, N, T, K, (.42, 0, .10, .015), X, 1, 8, 560, liviana=.5, color=.030, piso=.62)
    cl = campo_de(lisa()); El = VE.Eje([h((0, -.150, .020)), h((0, 0, .0)), h((0, .118, -.014))], R @ n3(0, 0, 1))
    for nv, (fi, nn) in enumerate(((VE.FILAS, 26), (VE.LIVIANAS, 16))):
        suf = '_lejos' if nv else ''
        for j, (rx, ry, z0, z1, an) in enumerate(((.073, .112, .052, .036, .046), (.082, .118, .004, -.020, .062), (.074, .100, -.050, -.070, .066), (.050, .074, -.092, -.104, .060), (.018, .030, -.114, -.116, .052))): th = np.linspace(-2.75, 2.75, nn); P = np.stack([h((math.sin(a) * rx * 1.1, .010 + math.cos(a) * ry * 1.1, z0 + (z1 - z0) * (.5 - .5 * math.cos(a)))) for a in th]); G_, T, d = VE.cruza(cl, P, an, nn, fi, .008 + .003 * j); V = G_.reshape(-1, 3); N = C.normales_de(V, T); B.mete(f'cofia{j}{suf}', V, N, T, VE.tinta(V, N, T, d, LINO * 1.04, LINO_S, LINO_S, s0=500 + j, polvo=POLVO), (.90, 0, .10, 0), 'Head', 1, 8, nivel=nv, piso=.35)
def h_(h, R, V): o = h((0, 0, 0)); return o + (np.asarray(V) * KC * ESC) @ R.T
def letra(k, a=.030, g=.0085):
    """Un signo de Sahrim: dos a cuatro trazos rectos en un cuadro de `a` metros. Da cuadriláteros (x, y)."""
    r = np.random.default_rng(k * 7 + 3); O = []; b = lambda x0, y0, x1, y1: O.append((x0 * a, y0 * a, x1 * a, y1 * a)); q = r.integers(0, 6)
    if q == 0: b(-.5, -.5, -.22, .5); b(-.5, .24, .5, .5)
    elif q == 1: b(-.14, -.5, .14, .5); b(-.5, -.12, .5, .14)
    elif q == 2: b(-.5, .20, .5, .46); b(-.5, -.46, .5, -.20)
    elif q == 3: b(.22, -.5, .5, .5); b(-.5, -.5, .3, -.24); b(-.4, .10, -.12, .36)
    elif q == 4: b(-.5, -.5, -.24, .5); b(.24, -.5, .5, .5); b(-.3, -.12, .3, .12)
    else: b(-.5, .22, .5, .48); b(-.13, -.5, .13, .3)
    return O
def escribe_nombres(B, c, h, R, EJ, bu, pesa, punta, A, LI):
    """Los nombres de La Borradora: signos de tinta a lo largo de cada venda y la raya roja que los tacha. En el tronco, en los brazos y en las tiras que le cuelgan de la cabeza."""
    esq = B.esq; tinta_v, raya_v = [], []
    def linea(P, N_, L_, k0, a, tacha=True, cada=1.30):
        """P: por dónde va el renglón; N_: hacia afuera; L_: a lo ancho."""
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; at_ = lambda M, x: np.stack([np.interp(x, d, M[:, k]) for k in range(3)], -1); t = u_(np.gradient(P, axis=0)); n = int(d[-1] / (a * cada)); r = np.random.default_rng(k0)
        for j in range(n):
            if j % 5 == 4: continue
            x = (j + .6) * a * cada; o, tt, nn, ll = at_(P, x), u_(at_(t, x)), u_(at_(N_, x)), u_(at_(L_, x))
            for x0, y0, x1, y1 in letra(k0 * 31 + j, a): V = np.stack([o + tt * x_ + ll * y_ + nn * .0030 for x_, y_ in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]); tinta_v.append((V, np.repeat(nn[None], 4, 0)))
        if tacha:
            q = np.linspace(.3 * a, d[-1] - .3 * a, max(4, int(d[-1] / .06))); o, nn, ll = at_(P, q), u_(at_(N_, q)), u_(at_(L_, q)); y = .10 * a * np.sin(q * 30 + k0); V = np.stack([o + nn * .0045 + ll * (y - .0055)[:, None], o + nn * .0045 + ll * (y + .0055)[:, None]], 1); raya_v.append((V, nn))
    def saca(n, grupo, pes, parte, lej=1.0):
        nonlocal tinta_v, raya_v
        V = np.concatenate([v for v, _ in tinta_v]); N = np.concatenate([x for _, x in tinta_v]); k = np.arange(len(tinta_v)) * 4; T = np.concatenate([np.stack([k, k + 1, k + 2], 1), np.stack([k, k + 2, k + 3], 1)]); B.mete(n + '_tinta', V, N, T, TINTA, (.7, 0, 0, 0), pes(V), parte, grupo, liviana=lej, piso=.8); O, M, TT, o = [], [], [], 0
        for v, nn in raya_v: m = len(v); O.append(v.reshape(-1, 3)); M.append(np.repeat(nn, 2, 0)); j = np.arange(m - 1) * 2 + o; TT += [np.stack([j, j + 1, j + 3], 1), np.stack([j, j + 3, j + 2], 1)]; o += 2 * m
        if O: V, N, T = np.concatenate(O), np.concatenate(M), np.concatenate(TT); B.mete(n + '_raya', V, N, T, TACHA, (.6, 0, 0, .02), pes(V), parte, grupo, liviana=1.0, piso=.85)
        tinta_v, raya_v = [], []
    G_, T, d = VE.faja(bu['torso'], EJ['torso'], .050, EJ['torso'].largo - .120, .100, .098, 38, r1=.27, tumba=.010, fase=1.2, dado=8, filas=((-.1, .0145), (.1, .0145)))
    P = G_.mean(1); L_ = u_(G_[:, 1] - G_[:, 0]); N_ = u_(bu['torso'](P)[1]); q = d['q'].reshape(d['n'], 2)[:, 0]
    for v in range(int(q.max()) + 1): k = (q >= v) & (q < v + 1); k.sum() > 8 and linea(P[k], N_[k], -L_[k], 600 + v, .042)
    saca('nombres', 7, lambda V: pesa(V), 0)
    for l in 'lr':
        for q_, a0, a1, gr in ((f'brazo_{l}', .10, .06, 19), (f'pierna_{l}', .12, .06, 19)):
            E = EJ[q_]
            for j, th in enumerate((.15, 2.6, -2.2)):
                s = np.linspace(a0, E.largo - a1, 24); P, t, A_, B_ = E.en(s); D_ = A_ * math.cos(th) + B_ * math.sin(th); P = P + D_ * VE.radio(bu[q_], P, D_, .0150)[:, None]; linea(P, D_, u_(np.cross(D_, t)), 640 + ord(l) + j * 5, .036, tacha=j == 0)
            saca(f'nombres_{q_}', gr, lambda V: pesa(V, True), None)
    # las tiras largas: dos a cada lado de la cara, una por la nuca, una en cada brazo y tres que arrastra
    for n, nom, an, l, p, v, s0 in (('pa', 'pelo_1', .094, None, None, None, 520), ('pa', 'pelo_2', .080, .62, h((.082, .030, -.020)), R @ n3(.9, -.3, -.2), 521), ('pb', 'pelo_3', .094, None, None, None, 522), ('pb', 'pelo_4', .080, .66, h((-.082, .030, -.020)), R @ n3(-.9, -.3, -.2), 523), ('e', 'pelo_5', .110, None, None, None, 524), ('a', 'esc_a', .092, None, None, None, 525), ('b', 'esc_b', .090, None, None, None, 526), ('c', 'esc_c', .110, None, None, None, 527), ('c', 'esc_c2', .100, 1.05, A['c'][1] + n3(.125, .02, .0), None, 528), ('d', 'esc_d', .096, None, None, None, 529)):
        V, u, fi = punta(n, nom, 7 if n in 'cd' else 8 if n[0] == 'p' or n == 'e' else 10, an, p, v, l, s0, LINO * 1.05, LINO, 18, 34, .8); G2 = V.reshape(-1, 3, 3); m = len(G2); no = B.L[-1]; NN = no.N.reshape(-1, 3, 3)[:, 1]; L_ = u_(G2[:, 2] - G2[:, 0])
        for lado in (1, -1): linea(G2[:, 1] + NN * lado * .001, NN * lado, L_ * lado, 700 + s0, an * .46, tacha=lado > 0)
        from scipy.spatial import cKDTree; tt = B.tabla(no.I, no.W); kd = cKDTree(no.V); saca(nom, int(np.unique(no.grupo)[0]), lambda V, tt=tt, kd=kd: tt[kd.query(V)[1]], int(np.unique(no.parte)[0]))

# ---------------------------------------------------------------- la ficha
CUELGAN = {**{f'tela_{a}': dict(rigidez=16, peso=1.0, viento=.75, freno=.34, grupo=g) for a, g in (('a', [3, 10, 16]), ('b', [10, 16]), ('c', [3, 7, 16]), ('d', [3, 7, 16]), ('e', [4, 5, 8]))}, **{f'pelo_{a}': dict(rigidez=20, peso=1.0, viento=.6, freno=.4, grupo=[8]) for a in 'ab'}}
def p_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)
FICHA = dict(talla=1.0, alto=1.66, peso=1.5, grupos=GRUPOS, nota='La momia insomne. La izquierda cruzada sobre el pecho, la derecha buscando. `borradora` es la jefa de Los Nombres Borrados (se pide por su nombre, con variante3d); `cortesana`, la campeona. Las cadenas ya traen su movimiento: el resorte del juego suma viento y golpes.', variantes=VARIANTES, luces={},
    acciones=dict(quieto=p_('quieto', .3), espera=p_('quieto_2', .3, cada=[9, 24], nota='se le cae la mano derecha (cae_mano), la mira, la recoge y se la vuelve a encajar (encaja)'), surgir=p_('surgir', 0, nota='arranca en `dormir`: se alza rígida sobre los talones y da un paso al frente (baja: el pie toca adelante). `surgir_arena` sale del piso sin lecho'), alerta=p_('alerta', .1, nota='descruza el brazo de un tirón (polvo)'),
        atacar=[p_('atacar_1', .09, prob=3, nota='el brazo tieso, de arriba abajo'), p_('atacar_2', .1, prob=2, nota='cruza los dos brazos en el pecho y los abre para agarrar')], lanzarse=p_('lanzarse', .08, nota='se deja caer entera hacia adelante'), agarrar=p_('agarrar', .12, nota='bucle: colgada del héroe'), herido=dict(frente=p_('herido_f', .05), espalda=p_('herido_b', .05)), aturdido=p_('aturdido', .14),
        dormir=p_('dormir', .3, sale='surgir', nota='boca arriba, los talones a 0,8 celdas detrás de su origen y la cabeza a 4,4'), darse_vuelta=p_('darse_vuelta', 0, nota='empieza y termina en `dormir`'), grabar=p_('grabar', .3, nota='la Borradora frente al muro (a 1,2 celdas): pica'), borrar=p_('borrar', .1, nota='pasa la palma por el aire (suelta)'), morir=[p_('morir_1', .08), p_('morir_2', .08)]),
    marchas=[dict(clip='caminar', hasta=2.6), dict(clip='correr', desde=2.6), dict(clip='galopar', desde=6.0, nota='la embestida, con los brazos estirados')], mezclaMarchas=.24)

# ---------------------------------------------------------------- los movimientos
o_ = cu.onda; X, Y, Zz = cu.X_, cu.Y_, cu.Z_; H2 = 2 * math.pi; at = lambda *a: np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in a]), -1)
CAD = {'tela_a': dict(n=4, dureza=.05, freno=1.9, radio=.02, punta=.20), 'tela_b': dict(n=3, dureza=.05, freno=1.9, radio=.02, punta=.15), 'tela_c': dict(n=5, tope=.10, vmax=6.0, dureza=.07, freno=2.2, radio=.022, punta=.24), 'tela_d': dict(n=4, tope=.10, vmax=6.0, dureza=.07, freno=2.2, radio=.022, punta=.17), 'tela_e': dict(n=4, tope=.03, vmax=4.0, dureza=.06, freno=2.0, radio=.022, punta=.14), 'pelo_a': dict(n=4, tope=.03, vmax=4.0, dureza=.08, freno=2.2, radio=.024, punta=.18), 'pelo_b': dict(n=4, tope=.03, vmax=4.0, dureza=.08, freno=2.2, radio=.024, punta=.18)}
CAPS = [('thigh_l', 'calf_l', .092), ('calf_l', 'foot_l', .068), ('thigh_r', 'calf_r', .092), ('calf_r', 'foot_r', .068), ('foot_l', 'ball_l', .05), ('foot_r', 'ball_r', .05), ('pelvis', 'spine_02', .125), ('spine_02', 'neck_01', .130), ('upperarm_l', 'lowerarm_l', .060), ('upperarm_r', 'lowerarm_r', .060)]
TRONCO = Z.TRONCO; PL, PR = ((x + .150 * ESC * math.sin(y * cu.G), z + .150 * ESC * math.cos(y * cu.G), y) for x, z, y in (PIES['l'], PIES['r']))
CRUZ_L = ((.052, 1.345, .158), punto_mano((-.80, .60, .02), (.60, .80, .0))); CRUZ_R = ((-.052, 1.330, .172), punto_mano((.80, .60, .02), (-.60, .80, .0)))                 # las manos en el pecho, como la enterraron
def clips(esq, base, solo=None):
    O = {}; quiero = lambda *n: solo is None or any(x in solo for x in n); Q = lambda n, fps=30.0: cu.quieto_en(esq, n, fps); de = lambda n, **k: cu.de_ual(esq, n, **k); T0, Q0 = esq.mundo(); i = esq.i; polo = {'l': (.30, 0, 1), 'r': (-.32, 0, 1)}; c = carne_(); tob = Z.tobillo; w3 = lambda p: c.w('spine_03', p)
    def con(m, h, p): T, q = m.mundo(); return T[:, i[h]] + qrot(qmul(q[:, i[h]], qinv(Q0[i[h]])), np.asarray(p, float) - T0[i[h]])
    def con_q(m, h, g): _, q = m.mundo(); return qmul(qmul(q[:, i[h]], qinv(Q0[i[h]])), np.broadcast_to(g, (m.n, 4)))
    def cruza(m, l, k=1.0, fuera=0.0):
        """La mano sobre el pecho (k por cuadro)."""
        p, g = CRUZ_L if l == 'l' else CRUZ_R; g = qmul(c_q('spine_03'), g); s = 1 if l == 'l' else -1; m.mano(l, con(m, 'spine_03', w3(p)) + at(0, 0, fuera), qrot(con_q(m, 'spine_03', [0, 0, 0, 1.0]), n3(.85 * s, -.62, .10)), k); m.orienta(f'hand_{l}', con_q(m, 'spine_03', g), k)
    c_q = lambda h: qmul(Q0[i[h]], qinv(base.mundo()[1][base.i[h]]))                                      # cuánto está girado el pecho en la postura
    def busca(m, l='r', p=(-.16, -.20, .46), k=1.0, dedos=(.05, -.10, 1), pul=(.55, .80, .10)):
        """El brazo que busca: la mano adelante, a la altura del pecho, abierta."""
        ho = m.mundo()[0][:, i[f'upperarm_{l}']]; s = 1 if l == 'l' else -1; m.mano(l, ho + np.asarray(p, float), (.8 * s, -.55, -.35), k); m.orienta(f'hand_{l}', np.broadcast_to(punto_mano(dedos, pul), (m.n, 4)), k)
    boca = lambda m, g: m.tuerce('quijada', X, g)
    def fin(m, n, bucle=False, l=None, r=None, vel=0.0, pisa_=True, cad=None, piso=.012, antes=50, **ev):
        if pisa_: cu.pies(m, base, tob(l or [(0, *PL)]), tob(r or [(0, *PR)]), polo, esc=ESC)
        if bucle: m.cierra(4)
        cu.cuelga(m, cad or CAD, CAPS, bucle, vel=vel, piso=piso, antes=antes); O[n] = m.dato(n, bucle, **ev); return m
    if quiero('quieto'):                                                                               # apenas se mece, como si la sostuvieran; la mano del pecho se le resbala y la vuelve a su sitio
        T = 4.0; m = Q(81, 20); t = m.t; f1, f2 = np.sin(H2 * t / T), np.sin(H2 * 2 * t / T + .8); cu.suma(m, cu.bucle_a(cu.de_ual(esq, 'Zombie_Idle_Loop', fps=20), T, 2) if False else cu.bucle_n(de('Zombie_Idle_Loop'), 81, 2), .6, huesos=TRONCO[:5]); tic = o_(t, (2.3, 0), (2.38, 1, 'a'), (2.5, -.4, 'a'), (2.7, 0)); m.corre(.018 * f1, -.006 + .006 * f2, .008 * np.sin(H2 * t / T + 1.2)); m.gira('spine_01', Zz, -2.2 * f1); m.gira('spine_03', X, 1.8 * f2 + 4 * tic); m.mira(at(-.12 + .10 * np.sin(H2 * t / T + .5) + .2 * tic, .02 + .05 * f2, 1), 1, ladea=11 + 5 * f1 - 14 * tic); cruza(m, 'l', 1, .004 * f2); busca(m, 'r', (-.17, -.44, .24), .85, (-.05, -.70, .72)); m.gira('hand_r', X, 8 * f2 + 14 * tic); boca(m, -10 + 6 * f2 - 16 * np.abs(tic)); fin(m, 'quieto', True)
    if quiero('quieto_2'): se_le_cae(esq, Q, cruza, busca, boca, fin, con, con_q, O, i, T0, Q0)
    if quiero('alerta'):                                                                               # la cabeza se endereza de golpe, el brazo cruzado se suelta del pecho con un crujido y sale polvo
        m = Q(34); t = m.t; a = o_(t, (.08, 0), (.24, 1, 'a'), (.72, .85), (1.1, 0)); de_ = o_(t, (.20, 0), (.40, 1, 'a'), (.80, .9), (1.1, 0)); m.corre(0, .030 * a, -.04 * a); m.gira('spine_01', X, -7 * a); m.gira('spine_02', X, -10 * a); m.gira('spine_03', X, -8 * a); tem = np.sin(t * 60) * o_(t, (.24, 0), (.36, 1), (.8, 0)); m.mira(at(.02 * tem, .10 + .16 * a, 1), 1, ladea=11 * (1 - a) + 4 * tem); cruza(m, 'l', 1 - de_); busca(m, 'l', (.30, -.16, .34), de_, (.30, .30, .9), (-.5, .8, 0)); busca(m, 'r', (-.24, -.12, .44), .85 + .15 * a, (-.2, .25, .9)); boca(m, -10 + 34 * a); fin(m, 'alerta', polvo=.30)
    def paso_de(T, z_, u, dl, dr, xl, xr, al, ar, tl, tr, yl=12, yr=-16):
        def pie(ini, dura, z0, x, yaw, alza, tal, cae_):
            f_ = (u - ini) % 1.0; ap = f_ < dura; s = np.clip((f_ - dura) / (1 - dura), 0, 1); z1 = z0 - z_ * dura; z = np.where(ap, z0 - z_ * f_, z1 + (z0 - z1) * (s * s * (3 - 2 * s))); a = np.where(ap, 0, alza * np.sin(np.pi * s) ** .8); k = np.where(ap, tal * C.sm(dura * .72, dura, f_), tal * (1 - C.sm(.25, .95, s)) - cae_ * np.sin(np.pi * s) * (s > .6)); return (x, a, z, yaw, k)
        return dict(l=pie(.0, dl, z_ * dl * .52, xl, yl, al, tl, 6), r=pie(.52, dr, z_ * dr * .46, xr, yr, ar, tr, 0))
    if quiero('caminar'):                                                                              # las piernas tiesas, la cadera que las lleva de lado a lado y el pie derecho de arrastre
        T = 1.7; m = Q(52); t = m.t; u = t / t[-1]; T = t[-1]; z_ = .86; P = paso_de(T, z_, u, .60, .56, .135, -.150, .055, .012, 18, 30); la = np.cos(H2 * (u - .30)); m.corre(.046 * la, -.012 + .014 * la - .014 * np.cos(H2 * (2 * u - .1)), .012 * np.cos(H2 * (2 * u - .1))); m.gira('pelvis', Zz, -7 * la); m.gira('pelvis', Y, -11 * np.cos(H2 * (u - .02))); m.gira('spine_01', Zz, 4 * la); m.gira('spine_02', X, 3); m.gira('spine_03', Y, 8 * np.cos(H2 * (u - .05))); m.gira('spine_03', Zz, 5 * la)
        m.mira(at(-.06 + .08 * np.sin(H2 * u + .6), .05, 1), 1, ladea=12 - 7 * la); cruza(m, 'l'); busca(m, 'r', at(-.13 + .03 * la, -.17 + .03 * np.cos(H2 * (2 * u - .2)), .50 + .03 * np.cos(H2 * (u - .1))), 1, (.05, -.25, .95)); m.gira('hand_r', X, 10 * np.cos(H2 * (2 * u - .4))); boca(m, -10 + 8 * np.maximum(0, np.cos(H2 * (u - .55))) ** 4); m.zancada = z_ * 2.19; cu.pisa(m, base, Z.tobillo_p(P), polo, esc=ESC); m.cierra(3); fin(m, 'caminar', True, vel=z_ / T, pisa_=False, pie_l=.012, pie_r=round(.52 * T, 3))
    if quiero('correr'):                                                                               # se cae hacia adelante y las piernas la alcanzan: los dos brazos afuera
        m = Q(27); t = m.t; T = t[-1]; u = t / T; z_ = 1.42; P = paso_de(T, z_, u, .40, .38, .105, -.115, .13, .10, 30, 40, 8, -10); la = np.cos(H2 * (u - .18)); m.corre(.026 * la, -.045 + .030 * np.cos(H2 * (2 * u - .72)), .06); m.gira('pelvis', X, 9); m.gira('pelvis', Y, -13 * np.cos(H2 * u)); m.gira('pelvis', Zz, -5 * la); m.gira('spine_02', X, 6 + 3 * np.cos(H2 * 2 * u)); m.gira('spine_03', Y, 17 * np.cos(H2 * u)); m.mira(at(.08 * np.sin(H2 * u), .06, 1), 1, ladea=10 - 8 * la); busca(m, 'r', at(-.10, -.06 + .07 * np.cos(H2 * (u - .1)), .56), 1, (.1, .05, 1)); busca(m, 'l', at(.12, -.10 + .07 * np.cos(H2 * (u - .6)), .52), 1, (-.1, .0, 1), (-.55, .8, .1)); boca(m, 10 + 8 * np.cos(H2 * 2 * u)); m.zancada = z_ * 2.19; cu.pisa(m, base, Z.tobillo_p(P), polo, esc=ESC); m.cierra(2); fin(m, 'correr', True, vel=z_ / T, pisa_=False, pie_l=.010, pie_r=round(.52 * T, 3), cad={k: {**x, 'freno': 5.0} for k, x in CAD.items()})
    if quiero('galopar'):                                                                              # la embestida de los brutos (8,5 celdas por segundo): se te viene corriendo con los dos brazos estirados y la boca abierta. El motor la elige sola por lo rápido que va
        m = Q(17); t = m.t; T = t[-1]; u = t / T; z_ = 2.07; P = paso_de(T, z_, u, .32, .31, .095, -.105, .24, .20, 42, 48, 6, -8); la = np.cos(H2 * (u - .15)); m.corre(.018 * la, -.055 + .042 * np.cos(H2 * (2 * u - .64)), .09); m.gira('pelvis', X, 14); m.gira('pelvis', Y, -15 * np.cos(H2 * u)); m.gira('pelvis', Zz, -4 * la); m.gira('spine_02', X, 9 + 3 * np.cos(H2 * 2 * u)); m.gira('spine_03', Y, 18 * np.cos(H2 * u)); m.mira(at(.06 * np.sin(H2 * u), .10, 1), 1, ladea=8 - 7 * la); busca(m, 'r', at(-.06, .04 + .06 * np.cos(H2 * (u - .1)), .60), 1, (.12, .15, 1)); busca(m, 'l', at(.08, .00 + .06 * np.cos(H2 * (u - .6)), .57), 1, (-.12, .12, 1), (-.55, .8, .1)); boca(m, 30 + 8 * np.cos(H2 * 2 * u)); m.zancada = z_ * 2.19; cu.pisa(m, base, Z.tobillo_p(P), polo, esc=ESC); m.cierra(2); fin(m, 'galopar', True, vel=z_ / T, pisa_=False, pie_l=.010, pie_r=round(.52 * T, 3), cad={k: {**x, 'freno': 5.0} for k, x in CAD.items()})
    if quiero('atacar_1'):                                                                             # el brazo tieso da la vuelta por atrás y cae como un mazo; la venda viene detrás, como látigo
        m = Q(40); t = m.t; w = o_(t, (.02, 0), (.42, 1), (.52, 1), (.64, 0, 'g')); go = o_(t, (.50, 0), (.64, 1, 'g'), (.90, .85), (1.30, 0)); m.corre(0, .03 * w - .07 * go, -.07 * w + .10 * go); m.gira('pelvis', Y, -18 * w + 16 * go); m.gira('spine_02', X, -12 * w + 14 * go); m.gira('spine_03', Y, -20 * w + 20 * go); m.gira('spine_03', X, -6 * w + 10 * go); m.mira(at(0, .08 * w, 1), .9, ladea=11 * (1 - w)); cruza(m, 'l', 1 - .0 * w); s = o_(t, (0, 0), (.44, 1), (.52, 1.05), (.64, 2, 'g'), (.92, 2.15), (1.30, 3)); ho = m.mundo()[0][:, i['upperarm_r']]; K = [(0, n3(-.17, -.44, .24), punto_mano((-.05, -.70, .72), (.55, .80, .10))), (.55, n3(-.42, .10, -.06), punto_mano((-.7, .7, -.1), (.2, .5, .8))), (1, n3(-.12, .56, -.10), punto_mano((.1, .9, -.4), (.3, .3, .9))), (1.55, n3(-.04, .34, .46), punto_mano((.1, .3, .95), (.2, .9, -.3))), (2, n3(.06, -.30, .52), punto_mano((.15, -.65, .75), (.3, .75, .6))), (2.4, n3(.10, -.46, .36), punto_mano((.25, -.90, .35), (.3, .35, .9))), (3, n3(-.17, -.44, .24), punto_mano((-.05, -.70, .72), (.55, .80, .10)))]; P, g = cu.traza(s, K); m.mano('r', ho + P, (-1, .1, -.3), 1); m.orienta('hand_r', g, 1); boca(m, -10 + 30 * o_(t, (.2, 0), (.5, 1), (.7, .2), (1.1, 0))); fin(m, 'atacar_1', r=[(0, *PR), (.40, *PR), (.62, -.125, .400, -8), (.92, -.125, .400, -8), (1.26, *PR)], golpe=.64)
    if quiero('atacar_2'):                                                                             # cruza los dos brazos en el pecho, se encoge, y los abre para agarrarte
        m = Q(43); t = m.t; cr = o_(t, (.02, 0), (.38, 1), (.50, 1), (.58, 0, 'g')); ab = o_(t, (.48, 0), (.60, 1, 'a'), (.68, .0, 'g')); ci = o_(t, (.58, 0), (.70, 1, 'g'), (1.02, .9), (1.38, 0)); m.corre(0, -.05 * cr - .05 * ci, -.05 * cr + .15 * ci); m.gira('spine_01', X, 5 * cr + 6 * ci); m.gira('spine_02', X, 9 * cr - 9 * ab + 9 * ci); m.gira('spine_03', X, 9 * cr - 12 * ab + 5 * ci); m.mira(at(0, -.25 * cr + .16 * ab, 1), .9, ladea=11 * (1 - ci)); cruza(m, 'l', np.clip(1 - ab - ci, 0, 1)); busca(m, 'r', (-.17, -.44, .24), .85, (-.05, -.70, .72)); cruza(m, 'r', cr)
        busca(m, 'l', at(.44 - .36 * ci, .06 - .14 * ci, .18 + .44 * ci), np.clip(ab + ci, 0, 1), (.0, .1, 1), (-.6, .75, .0)); busca(m, 'r', at(-.44 + .36 * ci, .06 - .14 * ci, .18 + .44 * ci), np.clip(ab + ci, 0, 1), (.0, .1, 1), (.6, .75, .0)); boca(m, -14 * cr + 26 * np.maximum(ab, ci)); fin(m, 'atacar_2', l=[(0, *PL), (.48, *PL), (.68, .13, .36, 8), (1.02, .13, .36, 8), (1.38, *PL)], golpe=.70, polvo=.56)
    if quiero('lanzarse'):                                                                             # se deja ir como un poste, con los brazos por delante
        m = Q(40); t = m.t; ag = o_(t, (0, 0), (.34, 1), (.46, 1), (.58, 0)); vu = o_(t, (.42, 0), (.70, 1, 'g'), (.92, 1), (1.3, 0)); m.corre(0, .02 * ag - .05 * vu, -.10 * ag + .34 * vu); m.gira('pelvis', X, -8 * ag + 30 * vu); m.gira('spine_02', X, -6 * ag + 8 * vu); m.mira(at(0, .10, 1), 1, ladea=11 * (1 - vu)); cruza(m, 'l', 1 - vu); busca(m, 'r', (-.17, -.44, .24), .85, (-.05, -.70, .72)); busca(m, 'l', (.10, .06, .60), vu, (0, .1, 1), (-.6, .75, 0)); busca(m, 'r', (-.10, .08, .60), vu, (0, .1, 1), (.6, .75, 0)); boca(m, -10 + 34 * vu); fin(m, 'lanzarse', r=[(0, *PR), (.44, *PR), (.70, -.12, .56, -6), (.96, -.12, .56, -6), (1.3, *PR)], l=[(0, *PL), (.52, *PL), (.86, .15, .24, 12), (1.0, .15, .24, 12), (1.3, *PL)], golpe=.70)
    if quiero('agarrar'):                                                                              # te tiene de los hombros y se te cuelga
        T = 1.3; m = Q(40); t = m.t; u = t / t[-1]; ja = np.maximum(0, np.cos(H2 * (2 * u - .2))) ** 3; m.corre(.014 * np.sin(H2 * u), -.05 - .03 * ja, .10 - .05 * ja); m.gira('pelvis', X, 10 - 4 * ja); m.gira('spine_02', X, 7 - 6 * ja); m.gira('spine_03', Y, 8 * np.sin(H2 * u)); m.mira(at(.10 * np.sin(H2 * u), .04, 1), 1, ladea=-14 * np.cos(H2 * u)); busca(m, 'l', at(.07, .03 - .03 * ja, .54 - .07 * ja), 1, (-.15, .1, .95), (-.6, .75, 0)); busca(m, 'r', at(-.07, .03 - .03 * ja, .54 - .07 * ja), 1, (.15, .1, .95), (.6, .75, 0)); boca(m, 12 - 26 * np.maximum(0, np.sin(H2 * (2 * u - .1))) ** 2); fin(m, 'agarrar', True, l=[(0, .15, .02, 14)], r=[(0, -.14, .30, -10)])
    for n, s in (('herido_f', -1), ('herido_b', 1)):
        if not quiero(n): continue
        m = Q(12); t = m.t; a = o_(t, (0, 0), (.07, 1, 'a'), (.16, .55), (.366, 0)); b = o_(t, (.02, 0), (.12, 1, 'a'), (.22, .4), (.366, 0)); m.corre(-.02 * a, -.02 * a, .09 * s * a); m.gira('pelvis', X, 6 * s * a); m.gira('spine_02', X, 14 * s * a); m.gira('spine_03', Y, -14 * a); m.gira('spine_03', X, 9 * s * a); m.mira(at(-.2 * a, .05 + .5 * b, 1), 1, ladea=11 - 22 * b); cruza(m, 'l', 1 - .7 * a, .05 * a); busca(m, 'r', at(-.17 - .16 * b, -.44 + .24 * b, .24 - .2 * s * b), .85, (-.2, -.5, .8)); boca(m, 20 * b); fin(m, n, polvo=.03)
    if quiero('aturdido'):
        T = 2.0; m = Q(41, 20); t = m.t; u = t / T; cc, s = np.cos(H2 * u), np.sin(H2 * u); m.corre(.045 * cc, -.030 + .010 * np.cos(H2 * 2 * u), .040 * s); m.gira('spine_01', Zz, -7 * cc); m.gira('spine_02', X, 5 + 6 * s); m.gira('spine_03', Zz, -6 * np.cos(H2 * (u - .08))); m.mira(at(.5 * np.cos(H2 * (u - .12)), -.05 + .4 * np.sin(H2 * (u - .12)), 1), 1, ladea=24 * np.sin(H2 * (u - .05))); cruza(m, 'l', .9, .02 + .02 * s); busca(m, 'r', at(-.30, -.38 + .04 * s, .16 + .06 * cc), 1, (-.4, -.5, .7)); boca(m, 6 + 5 * s); fin(m, 'aturdido', True)
    if quiero('morir_1'): m = Q(30); t = m.t; b = de('Death01').tiempo(lambda x: o_(x, (0, .10, 'l'), (.22, .62, 'l'), (.55, .95, 'l'), (.97, 1.30, 'l')), 30); m.mezcla(b, o_(t, (0, 0), (.20, 1))); go = o_(t, (0, 0), (.07, 1, 'a'), (.3, 0)); m.gira('spine_02', X, -16 * go); m.gira('Head', X, -22 * go); boca(m, 20 * go); fin(m, 'morir_1', pisa_=False, cae=.80, polvo=.82)
    if quiero('morir_2'): m = Q(32); t = m.t; ro = o_(t, (.04, 0), (.40, 1, 'g'), (1.0, 1)); ca = o_(t, (.36, 0), (.94, 1, 'g')); go = o_(t, (0, 0), (.08, 1, 'a'), (.34, 0)); m.corre(-.02 * ro, -.40 * ro - .14 * ca, .02 * ro + .20 * ca); m.gira('pelvis', X, 6 * ro + 52 * ca - 12 * go); m.gira('spine_02', X, 14 * ro - 10 * ca); m.gira('Head', X, 34 * ro - 60 * ca); cruza(m, 'l', 1 - ca); m.gira('upperarm_r', X, 26 * ro - 44 * ca); boca(m, 12 * ro); P = dict(l=(PL[0], 0 * t, PL[1] - .16 * ro, PL[2], 62 * ro), r=(PR[0], 0 * t, PR[1] - .34 * ro, PR[2], 62 * ro)); cu.pisa(m, base, Z.tobillo_p(P), {'l': (.3, -.6, 1), 'r': (-.2, -.6, 1)}, esc=ESC); fin(m, 'morir_2', pisa_=False, rodillas=.40, cae=.92, polvo=.93)
    duerme(esq, base, Q, cruza, busca, boca, fin, con, con_q, O, i, T0, Q0, quiero, solo)
    suyos(esq, base, Q, cruza, busca, boca, fin, con, con_q, O, i, T0, Q0, quiero)
    return O
def local_de(m, h, P, G_, desde=None):
    """La pista y el giro de un hueso para que esté en P con giro G_ (en el mundo): lo que se separa del cuerpo."""
    e = m.e; T, q = m.mundo(); p = e.p[e.i[h]]; g = qinv(q[:, p]); pista = qrot(g, P - T[:, p]) - e.t[e.i[h]]; k = np.ones(m.n, bool) if desde is None else desde; m.q[:, e.i[h]] = np.where(k[:, None], qmul(g, G_), m.q[:, e.i[h]]); return np.where(k[:, None], pista, 0)
def se_le_cae(esq, Q, cruza, busca, boca, fin, con, con_q, O, i, T0, Q0):
    """La espera: se le quiebra la muñeca derecha, la mano cae al piso, la mira, se agacha, la recoge con la zurda y se la encaja a tirones."""
    m = Q(113, 20); t = m.t; f1 = np.sin(H2 * t / 5.6); ba = o_(t, (1.45, 0), (2.15, 1), (2.55, 1), (3.30, 0)); mi = o_(t, (.75, 0), (1.05, 1, 'a'), (3.2, 1), (3.5, .5), (4.4, .5), (4.9, 0)); su = o_(t, (1.35, 0), (1.95, 1), (4.45, 1), (5.2, 0)); en = o_(t, (3.05, 0), (3.40, 1), (4.35, 1), (4.7, 0)); ti = sum(o_(t, (a, 0), (a + .07, 1, 'a'), (a + .24, 0)) for a in (3.55, 3.85, 4.12))
    m.corre(-.02 * ba + .012 * f1, -.21 * ba, .02 * ba); m.gira('pelvis', X, 22 * ba); m.gira('spine_01', X, 14 * ba); m.gira('spine_02', X, 16 * ba); m.gira('spine_03', X, 9 * ba); m.gira('spine_03', Y, -14 * ba); m.mira(at(-.55 * mi - .10 * ba, -.95 * mi * (1 - .55 * en) - .3 * ba + .02, 1), 1, ladea=11 - 18 * mi + 8 * ti); busca(m, 'r', at(-.17 + .07 * en, -.44 + .20 * en, .24 + .12 * en), .85, (-.05, -.70 + .5 * 0, .72)); cruza(m, 'l', 1 - su)
    piso = n3(-.215, .034, .235); suelo_q = punto_mano((-.35, -.05, .94), (.25, .95, .10)); T, q = m.mundo(); mu, muq = T[:, i['hand_r']].copy(), q[:, i['hand_r']].copy(); kc = int(.80 * 20); ka = int(2.35 * 20); kb = int(3.42 * 20)
    # la zurda: baja a buscarla, la levanta y la pone en el muñón
    ag = o_(t, (1.6, 0), (2.30, 1), (2.45, 1), (3.35, 0)); codo = n3(.75, .35, .45); bajo = piso + n3(.055, .055, .02); fl = u_(T[:, i['hand_r']] - T[:, i['lowerarm_r']]); pone = mu + fl * .085 + at(.02, .045, .035); lz = np.where((t < 2.4)[:, None], bajo, bajo + (pone - bajo) * o_(t, (2.4, 0), (3.40, 1))[:, None]) + fl * (.020 * ti - .012 * ti)[:, None]; w = o_(t, (1.45, 0), (2.25, 1), (4.35, 1), (4.75, 0)); m.mano('l', lz, codo, w); m.orienta('hand_l', np.broadcast_to(punto_mano((-.78, -.55, .10), (.10, .20, .97)), (m.n, 4)), w)
    cruza(m, 'l', o_(t, (4.55, 0), (5.25, 1))); T, q = m.mundo(); hl, hlq = T[:, i['hand_l']], q[:, i['hand_l']]; P, Gm = mu.copy(), muq.copy()
    for k in range(m.n):                                                                               # por dónde anda la mano suelta
        if k < kc: P[k] = mu[k]; Gm[k] = qmul(muq[k], qeje(X, np.float64(1.0 * o_(t[k:k + 1], (.45, 0), (.62, 1, 'a'), (.80, 1.15))[0])))
        elif k < ka: a = min(1.0, (t[k] - t[kc]) / .30); P[k] = mu[kc] + (piso - mu[kc]) * n3(a, a * a, a) + n3(0, .055 * math.sin(math.pi * min(1, max(0, (t[k] - t[kc] - .30) / .18))), 0); Gm[k] = cu.qslerp(muq[kc], suelo_q, np.float64(a))
        elif k < kb: a = float(sm(0, 1, (k - ka) / 5)); r = qmul(qinv(hlq[ka]), suelo_q); d = qrot(qinv(hlq[ka]), piso - hl[ka]); v = float(sm(kb - 9, kb, k)); P[k] = (hl[k] + qrot(hlq[k], d)) * (1 - v) + mu[k] * v; Gm[k] = cu.qslerp(qmul(hlq[k], r), muq[k], np.float64(v))
        else: P[k] = mu[k] + fl[k] * .016 * (1 - float(o_(t[k:k + 1], (3.42, 0), (4.2, 1))[0])); Gm[k] = qmul(muq[k], qeje(Y, np.float64(.7 * float(ti[k]))))
    pista = local_de(m, 'hand_r', P, Gm); boca(m, -10 - 8 * mi + 10 * ti); fin(m, 'quieto_2', cae_mano=1.10, crac=.50, recoge=2.35, encaja=3.55, encaja_2=3.85, encaja_3=4.12); O['quieto_2']['pistas'] = {'hand_r': pista}
def duerme(esq, base, Q, cruza, busca, boca, fin, con, con_q, O, i, T0, Q0, quiero, solo):
    """Acostada: el cuerpo entero echado hacia atrás sobre los talones. `k`: cuánto (1 acostada, 0 parada)."""
    TAL = n3(0, .0, -.36)                                                                              # dónde tiene los talones mientras duerme (el origen del actor queda delante de los pies)
    recta = {'pelvis': 0, 'spine_01': 0, 'spine_02': 0, 'spine_03': 0}
    def tabla(m, k, enderezo, giro=0.0):
        """El cuerpo derecho como una tabla (`enderezo`) y girado hacia atrás sobre los talones (`k` por cuadro); `giro`: de costado, en grados."""
        n = m.n; e0 = np.broadcast_to(np.asarray(enderezo, float), (n,)); k = np.broadcast_to(np.asarray(k, float), (n,))
        for b, a in (('spine_01', -4), ('spine_02', -9), ('spine_03', -11), ('pelvis', -4)): m.gira(b, X, a * e0)
        m.gira('neck_01', X, -10 * e0); m.gira('Head', X, 24 * e0); m.gira('clavicle_r', Zz, -9 * e0); return e0, k
    def echa(m, k, e0, giro=0.0, alto=.118):
        """Con los pies juntos y las piernas derechas, gira todo sobre los talones."""
        n = m.n; pl, pr = n3(.078, .098, 0), n3(-.078, .098, 0); T, _ = m.mundo();
        hz = (T[:, i['thigh_l']] + T[:, i['thigh_r']]) / 2; L = .865 * ESC * 1.0; an = np.radians(-90 * k); g = qeje(X, an); r = m.r.copy()
        # parada junto a los talones: la cadera encima de ellos
        so = at(0, L + .02, .0); dd = hz - so; m.r = r - at(0, dd[:, 1], dd[:, 2]) * e0[:, None]; T, q = m.mundo(); pv = at(0, .05, -.03); pel = T[:, i['pelvis']]; gi = qmul(g, qeje(Y, np.radians(np.broadcast_to(np.asarray(giro, float), (n,)))))
        P = pv + qrot(gi, pel - pv); m.q[:, i['pelvis']] = qmul(gi, q[:, i['pelvis']]); m.r = m.r + P - pel; T, q = m.mundo()
        for l, p in (('l', pl), ('r', pr)):
            s = 1 if l == 'l' else -1; met = pv + qrot(gi, p - pv); pol = qrot(gi, n3(.10 * s, 0, 1)); q0 = m.q.copy(); m.alcanza((f'thigh_{l}', f'calf_{l}', f'foot_{l}'), met, pol); m.orienta(f'foot_{l}', qmul(gi, cu.pie_plano(base, l, 12 * s, 14 * k)))
        m.r = m.r + TAL * [1, 1, 1] * np.ones((n, 1)) + at(0, (alto - .118) * k, 0); return m
    def de_dormir(n, fin_=False):
        """Lo que cuelga sale de como estaba dormida (y, si vuelve, termina igual): el cambio no se nota."""
        if 'dormir' not in O: return
        d, o = O['dormir'], O[n]; t = np.arange(len(o['q'])) / o['fps']; w = sm(0, .35, t) if not fin_ else np.minimum(sm(0, .35, t), sm(t[-1], t[-1] - .40, t)); o['q'] = cu.qseguido(cu.qslerp(np.tile(d['q'][0], (len(t), 1, 1)), o['q'], np.repeat(w[:, None], o['q'].shape[1], 1))); o['r'] = d['r'][0] + (o['r'] - d['r'][0]) * w[:, None]
    CADD = {n: {**x, 'dureza': .02, 'freno': 4.0} for n, x in CAD.items()}
    def acuesta(m, k=1.0, e0=1.0, giro=0.0, resp=0.0): e_, k_ = tabla(m, k, e0, giro); m.gira('spine_03', X, -2.2 * resp); echa(m, k_, e_, giro); return m
    if quiero('dormir'):                                                                               # respira apenas: el pecho sube un dedo y los de la mano se le mueven
        T = 5.0; m = Q(41, 8); t = m.t; f1 = np.sin(H2 * t / T); acuesta(m, resp=f1); m.gira('Head', Y, 5 * np.sin(H2 * t / T + 1) + 6); cruza(m, 'l', 1, .004 * f1); cruza(m, 'r', 1, .004 * f1); boca(m, -16 + 3 * f1); fin(m, 'dormir', True, pisa_=False, cad=CADD)
    if quiero('darse_vuelta'):                                                                         # se inquieta: la cabeza primero, una mano se le va del pecho, gira medio cuerpo, tiembla y vuelve
        m = Q(55, 15); t = m.t; g = o_(t, (.7, 0), (1.35, 1), (2.15, .9), (3.0, 0)); ca = o_(t, (.15, 0), (.55, 1, 'a'), (.9, -.6), (1.5, 1), (2.3, .7), (2.9, -.3), (3.4, 0)); te = np.sin(t * 40) * o_(t, (1.4, 0), (1.6, 1), (2.0, .8), (2.2, 0)); acuesta(m, 1, 1, 26 * g + 1.5 * te); m.gira('spine_02', Y, 10 * g); m.gira('spine_03', Y, 12 * g); m.gira('Head', Y, 6 + 34 * ca + 3 * te); f0 = 0; cruza(m, 'l', 1, .0); cruza(m, 'r', 1 - .75 * g, .02 * g); m.gira('lowerarm_r', X, -14 * g + 3 * te); boca(m, -16 + 16 * np.maximum(ca, 0) + 4 * te); m.gira('thigh_r', X, -14 * g); m.gira('calf_r', X, 26 * g)
        if 'dormir' in O: d = O['dormir']; w = np.minimum(sm(0, .3, t), sm(t[-1], t[-1] - .4, t)); q0, r0 = d['q'][0], d['r'][0]; m.q = cu.qslerp(np.tile(q0, (m.n, 1, 1)), m.q, np.repeat(w[:, None], m.q.shape[1], 1)); m.r = r0 + (m.r - r0) * w[:, None]
        fin(m, 'darse_vuelta', pisa_=False, cad=CADD, antes=60, polvo=.75, quejido=1.55); de_dormir('darse_vuelta', True)
    if quiero('surgir'):                                                                               # abre la boca, se le tensa el cuerpo y se alza de una pieza, como si la jalaran de la nuca; recién parada se le cae la cabeza, suelta el brazo y da el paso
        m = Q(76); t = m.t; k = o_(t, (.28, 1), (1.10, 0.0, 'g'), (1.18, .035, 'a'), (1.30, 0)); ten = np.sin(t * 52) * o_(t, (.05, 0), (.25, 1), (.95, .5), (1.12, 0)); e0 = o_(t, (1.22, 1), (1.85, 0)); av = o_(t, (1.34, 0), (1.95, 1)); acuesta(m, k, e0); r0 = m.r.copy(); m.gira('Head', Y, 6 * k + 2.5 * ten); m.gira('Head', X, -14 * o_(t, (0, 0), (.25, 1), (1.0, 1), (1.3, -1.2, 'a'), (1.7, 0))); fr = o_(t, (1.24, 0), (2.0, 1)); m.gira('Head', Zz, 0)
        # del lecho a su sitio: los pies por el piso y la cadera adelante
        T, _ = m.mundo(); pe = {}
        for l, s, (x, z, y), t0, t1 in (('l', 1, PL, 1.30, 1.62), ('r', -1, PR, 1.66, 2.02)): kk = o_(t, (t0, 0), (t1, 1)); pe[l] = (.078 * s + (x - .078 * s) * kk, .12 * np.sin(np.pi * kk) * (kk < 1), TAL[2] + .150 * ESC * math.cos(12 * cu.G) + (z - TAL[2] - .150 * ESC * math.cos(12 * cu.G)) * kk, 12 * s + (y - 12 * s) * kk, 0 * t)
        m.r = m.r * (1 - av[:, None]) + (m.r - TAL) * av[:, None]; ap = sm(1.20, 1.32, t); q1 = m.q.copy(); cu.pisa(m, base, Z.tobillo_p(pe), {'l': (.2, 0, 1), 'r': (-.2, 0, 1)}, esc=ESC); W = np.repeat(ap[:, None], m.q.shape[1], 1); m.q = cu.qslerp(q1, m.q, W); fi = o_(t, (1.9, 0), (2.45, 1)); m.mira(at(0, .02, 1), fr * .95, ladea=11 * fr); cruza(m, 'l'); su = o_(t, (1.30, 0), (1.95, 1)); cruza(m, 'r', 1); busca(m, 'r', (-.17, -.44, .24), su * .85, (-.05, -.70, .72)); w = cu.quieto_en(esq, m.n)
        boca(m, -16 + 40 * o_(t, (.0, 0), (.30, 1), (1.05, .8), (1.4, .2), (2.2, .15))); m.r = m.r * (1 - fi[:, None]); fin(m, 'surgir', pisa_=False, cad={n: {**x, 'freno': 2.6} for n, x in CAD.items()}, antes=20, polvo=.34, alza=1.10, baja=1.62, pie=2.02)
        de_dormir('surgir')
    if quiero('surgir_arena'):                                                                         # de la arena: primero el brazo tieso, después la cabeza, y sale derecha, sin apoyarse
        m = Q(70); t = m.t; sub = o_(t, (0, -1.78), (.30, -1.42, 'a'), (.62, -1.38), (.95, -1.02, 'a'), (1.15, -.98), (1.75, -.05, 'g'), (1.90, 0)); sac = np.sin(t * 21) * o_(t, (0, 1), (1.2, .8), (1.8, 0)); m.corre(.012 * sac, sub, 0); m.gira('spine_02', Y, 7 * sac); m.gira('spine_03', Zz, 4 * sac); br = o_(t, (0, 1), (1.25, 1), (2.0, 0)); m.mira(at(.1 * sac, .55 * o_(t, (.5, 1), (1.4, .2), (2, 0)) + .02, 1), 1, ladea=11 - 10 * br + 5 * sac); cruza(m, 'l'); busca(m, 'r', (-.17, -.44, .24), .85, (-.05, -.70, .72)); busca(m, 'r', at(-.06 + .03 * sac, .60, .06), br, (0, 1, .1), (.8, 0, .6)); boca(m, 22 * o_(t, (.6, 0), (.95, 1), (1.8, .2), (2.3, -.4))); fin(m, 'surgir_arena', pisa_=False, piso=-9.0, rompe=.05, mano=.32, mano_2=.95, pie=1.78)
def suyos(esq, base, Q, cruza, busca, boca, fin, con, con_q, O, i, T0, Q0, quiero):
    """Los gestos de La Borradora."""
    if quiero('grabar'):                                                                               # frente al muro: la palma apoyada, la cara a un palmo de la piedra, el cincel que pica y raspa
        T = 3.6; m = Q(73, 20); t = m.t; pi = [.40, .78, 1.16, 1.54, 2.62, 3.00]; go = sum(o_(t, (a - .20, 0), (a - .07, 1), (a, 0, 'g')) for a in pi); re = sum(o_(t, (a, 0), (a + .03, 1, 'a'), (a + .16, 0)) for a in pi); ra = o_(t, (1.85, 0), (2.05, 1), (2.32, 0, 'l')); m.corre(0, -.02, .05 - .02 * go); m.gira('spine_02', X, 5); m.gira('spine_03', Y, 14 - 10 * go); m.mira(at(-.10 + .10 * np.sin(H2 * t / T), -.04, 1), 1, ladea=16 + 5 * np.sin(H2 * t / T)); mu = .525; m.mano('l', at(.17, 1.30, mu - .075), (.8, -.7, -.1), 1); m.orienta('hand_l', np.broadcast_to(punto_mano((.10, .97, .18), (-.95, .10, .10)), (m.n, 4)), 1)
        px = -.10 + .05 * np.sin(H2 * t / T) - .10 * ra; m.mano('r', at(px, 1.26 + .05 * np.cos(H2 * t / T) - .12 * ra + .02 * go, mu - .215 - .16 * go + .012 * re), (-.85, -.55, -.35), 1); m.orienta('hand_r', np.broadcast_to(cu.empuna(u_(n3(-.16, .22, -.96)), u_(n3(-.20, -.95, -.18))), (m.n, 4)), 1); fin(m, 'grabar', True, l=[(0, .16, .16, 10)], r=[(0, -.14, -.02, -20)], **{('pica' if k == 0 else f'pica_{k + 1}'): a for k, a in enumerate(pi)}, raspa=2.05)
    if quiero('borrar'):                                                                               # alza la palma abierta, la pasa por el aire de izquierda a derecha como quien limpia una pizarra, y sopla el polvo
        m = Q(46); t = m.t; a = o_(t, (0, 0), (.36, 1), (1.10, 1), (1.5, 0)); s = o_(t, (.40, 0), (.86, 1, 's'), (1.5, 1)); m.corre(0, .02 * a, .02 * a); m.gira('spine_03', Y, a * (26 - 46 * s)); m.gira('spine_02', X, -5 * a); m.mira(at((.35 - .7 * s) * a, .05, 1), 1, ladea=11 - 11 * a); cruza(m, 'l', 1 - a); busca(m, 'r', (-.17, -.44, .24), .85, (-.05, -.70, .72)); busca(m, 'l', at(.26 - .46 * s, .10 + .05 * np.sin(np.pi * s), .50), a, (.0, .95, .20), (-.95, .0, .10)); boca(m, 0 * t); fin(m, 'borrar', suelta=.62, polvo=.66)

# ---------------------------------------------------------------- los cientos que duermen: la pose 0 de `surgir` ya puesta, solo lo que se ve desde arriba, en unos mil triángulos
def dormidos(L, esq, K, meta=1000):
    P = Molde('momia', esq, L); L = [m for m in L if not m.nombre.startswith('tapa')]; O = []
    for g, v in enumerate(VARIANTES[:3], 1):
        V, N, T, Kc, M = G.posa(P, L, K['dormir'], 0, 1, v['grupos']); ve = np.zeros(len(T), bool); vi = u_(np.array([(0, 1, .05), (.7, .8, .7), (-.7, .8, .7), (.7, .8, -.7), (-.7, .8, -.7), (1, .5, 0), (-1, .5, 0), (0, .5, 1), (0, .6, -1.0)]))
        for d in vi: ax = u_(np.cross(d, [0, .1, 1.0])); ay = np.cross(d, ax); Q = np.stack([(V @ ax) * 180, (V @ ay) * 180, -(V @ d)], 1); lo = Q[:, :2].min(0) - 2; Q[:, :2] -= lo; w, h = (Q[:, :2].max(0) + 3).astype(int); I = np.full((h, w), -1, np.int32); C._raster(Q, T.astype(np.int32), w, h, np.full((h, w), 1e9), I, np.zeros((h, w, 2)), np.ones(len(T), np.bool_)); u, n = np.unique(I[I >= 0], return_counts=True); ve[u[n >= 6]] = True
        T = T[ve]; us, inv = np.unique(T, return_inverse=True); V, N, Kc, M, T = V[us], N[us], Kc[us], M[us], inv.reshape(-1, 3).astype(np.int32); m = Pieza(v['n'], V, N, T, Kc[:, :3], M, C.uno(len(V), 0), 0, g, 1.0, meta, None, .030, 1.0, 12.0); m.ao = Kc[:, 3].copy(); m.nivel, m.piso = None, 0; a = m.ao; m.cuaja(); O.append(m); print('dormido', v['n'], len(T), 'a', len(m.j[2]))
    e = cu.Esq(['pelvis'], [-1], [[0, 0, 0]], [[0, 0, 0, 1.0]]); q = Molde('dormido', e, O); q.cuelgan = {}; G.escribe(q, [dict(n='dormir', q=np.tile([[[0, 0, 0, 1.0]]], (2, 1, 1)), r=np.zeros((2, 3)), dur=1.0, fps=1.0, bucle=True, ev={})], dict(talla=1.0, alto=1.66, peso=9, cortes=False, grupos={g: v['n'] for g, v in enumerate(VARIANTES[:3], 1)}, nota='La momia acostada, quieta y liviana (la pose 0 de `surgir`), para sembrar cientos en la Galería de los Dormidos. Sin esqueleto: los puntos ya están en su sitio.', variantes=[dict(n=v['n'], grupos=[g], peso=v['peso']) for g, v in enumerate(VARIANTES[:3], 1)], luces={}, acciones=dict(quieto=p_('dormir', 0))), f'{C.RAIZ}/acto1/cuerpos/dormido.c3d'); return O
# ---------------------------------------------------------------- correr esto
class Molde:
    def __init__(s, id_, esq, L): s.id, s.esq, s.L, s.cuelgan = id_, esq, L, CUELGAN
def lam(L, sal, grupos, k=5): G.lamina(L, sal, k=k, grupos=grupos, tam=(74, 108), pie=(37, 92))
if __name__ == '__main__':
    a = sys.argv[1:]; q = a[0] if a else 'carne'
    if q == 'carne': carne(); O = np.load(f'{D}/carne.npz'); C.crudo([(O[f'V_{n}'], O[f'N_{n}'], O[f'T_{n}'], O[f'g_{n}']) for n in ('cuerpo', 'mano_l', 'mano_r', 'seca')], f'{D}/carne.png', k=5)
    if q == 'armar':
        B, esq = armar()
        for m in B.L:
            for x in ('V', 'N', 'T', 'C', 'M', 'I', 'W', 'rig', 'ao', 'parte', 'grupo', 'cuida'): setattr(m, x, None)
        pickle.dump((B.L, esq), open(f'{D}/armado.pkl', 'wb')); G.dice(len(B.L), 'piezas', len(esq.n), 'huesos')
        for v in VARIANTES: n = [sum(int(np.isin(m.j[3] % 1000, v['grupos'] + [0]).sum() * (1 if nv == 0 or m.nivel == 1 or m.liviana >= 1 else m.liviana)) for m in B.L if m.nivel in (None, nv) and not m.nombre.startswith('tapa')) for nv in (0, 1)]; print(v['n'], n); lam([m for m in B.L if not m.nombre.startswith('tapa')], f'{D}/v_{v["n"]}.png', v['grupos'])
    if q in ('clips', 'exportar'):
        L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); solo = a[1].split(',') if len(a) > 1 else None; f_ = f'{D}/clips.pkl'; vie = pickle.load(open(f_, 'rb')) if solo and os.path.exists(f_) else {}
        if solo and set(solo) & {'surgir', 'darse_vuelta'} and 'dormir' not in solo: solo.append('dormir')
        K = {**vie, **clips(esq, cu.esqueleto_ual(), solo)}; pickle.dump(K, open(f_, 'wb')); G.escribe(Molde('momia', esq, L), list(K.values()), FICHA, SALE); import leer_c3d as lc; c = lc.Cuerpo('momia'); print('MAL:', lc.revisa(c)); solo is None and dormidos(L, esq, K); print(round(sum(k['dur'] for k in K.values()), 1), 's de clips', os.path.getsize(SALE) // 1024, 'KB')
