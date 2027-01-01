"""El cazacabezas de Yhuantl (acto 3, 1 ene 2027): el pueblo al que le arrancaron el ojo del ídolo. Un cazador, no un monstruo: alto, flaco, embarrado de claro para que no lo huelan, con una máscara de un solo ojo (el que les queda) y el
otro ojo pintado en la espalda, para que nada se les acerque por detrás. Anda agachado entre las hojas, se queda quieto como un palo y, cuando te ve, se golpea el pecho: corto, corto, corto, largo. Es el toque de «un hombre».

    TMP3D=/tmp/w/acto3d/cuerpos3/tmp $PY cazacabezas.py carne | armar | clips [clip,clip]

`lanza` tira la que lleva y se saca otra de la espalda; `cerbatana` sopla por la boca de la máscara (sus clips de pegar son otros: `clips` en la variante); `ojo` es el que manda (el campeón)."""
import sys, os, math, pickle, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, f, QUITA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, cel, campo_de, curva, hondo, tapa, punto_mano, manto
import vendas as VE, gente as G, bandido as B
from momia import Lote, cue, J
from saqueador import remata, Molde, cuenta, guarda
from vendas import n3, gf
D = f'{C.TMP}/cazacabezas'; os.makedirs(D, exist_ok=True); ESC, KC, KM = 1.0, 1.25, 1.30; B.KC, B.ESC = KC, ESC; c3 = n3; SALE = f'{C.RAIZ}/acto1/cuerpos/cazacabezas.c3d'; TAU = 2 * math.pi; X, Y, Zz = cu.X_, cu.Y_, cu.Z_; GR = cu.G
at = lambda *a: np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in a]), -1)
# ---------------------------------------------------------------- el agarre: dónde cierra cada puño y hacia dónde va lo que lleva
def agarre(l, P, punta, corte, tumba=16.0):
    """La muñeca y el giro de una mano cerrada sobre un palo que pasa por `P` hacia `punta` (los nudillos hacia `corte`)."""
    Q = cu.empuna(punta, corte, tumba); s = 1 if l == 'l' else -1; M = qmat(Q) * n3(s, 1, 1); return np.asarray(P, float) - (M @ (n3(.0285, .0740, 0) * KM * ESC)), Q
PUNO0, DIR0, SEP0 = n3(-.250, .865, .010), u_(n3(.22, .17, .960)), .50; CORR, CORL = n3(.30, -.92, .10), n3(-.86, .50, 0); CR, CL = (-1, -.55, -.75), (.95, -.85, -.05)
PL, PR = (.130, .310, 6), (-.215, -.110, -44); POLO = {'l': (.34, 0, 1), 'r': (-.70, 0, .78)}
_E = None
def esqueleto():
    """La guardia: agachado, el pecho echado adelante y la cara alta, el palo a la altura de la cadera."""
    global _E
    if _E is not None: return _E[0].copia(), _E[1]
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.05, lowerarm_l=1.09, upperarm_r=1.05, lowerarm_r=1.09, thigh_l=1.06, thigh_r=1.06, calf_l=1.08, calf_r=1.08)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a); q = g('pelvis', Y, -30); q = g('pelvis', X, 20)
    for b, x, z, y in (('spine_01', 10, 1, 3), ('spine_02', 11, 1, 5), ('spine_03', 9, 0, 6), ('neck_01', 8, 0, 7), ('Head', -47, -2, 11), ('clavicle_l', 0, -4, -8), ('clavicle_r', 0, 3, 6)): q = g(b, X, x); q = g(b, Zz, z); q = g(b, Y, y)
    r = n3(0, -.150, -.060)
    for s, (x, z, yaw) in (('l', PL), ('r', PR)): a = math.radians(yaw); q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), n3(x - .150 * ESC * math.sin(a), .104 * ESC, z - .150 * ESC * math.cos(a)), POLO[s], raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r
    for l, P, co, polo in (('r', PUNO0, CORR, CR), ('l', PUNO0 + DIR0 * SEP0, CORL, CL)): w, Q = agarre(l, P, DIR0, co); q = cu.alcanza(e, q, (f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}'), w, polo); q = cu.orienta(e, q, f'hand_{l}', Q)
    e.q = q; _E = (e, base); return e.copia(), base
def carne_(): e, b = esqueleto(); return C.Carne(e, b, ESC)
def marco(c): return B.marco_cabeza(c)

# ---------------------------------------------------------------- las masas: seco y fuerte, de correr
def piernas(c):
    m, w, e = c.m, c.w, c.e; c.huevo(w('pelvis', (0, .930, -.018)), n3(.122, .092, .098) * e, c.giro_w('pelvis'), k=.05)
    for s in (1, -1):
        R, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(w('pelvis', (.066, .900, -.060), s), n3(.070, .078, .074) * e, c.giro_w('pelvis'), k=.045); C.pierna_seca(c, s, 1.20); c.huevo(m('thigh', (.010, .36, .026), s), n3(.050, .165, .044) * e, R, k=.03); c.huevo(m('thigh', (-.016, .30, -.022), s), n3(.046, .150, .044) * e, R, k=.03); c.huevo(m('calf', (.004, .26, -.034), s), n3(.040, .100, .037) * e, A, k=.028); C.pie_desnudo(c, s, 1.20)
def torso(c):
    w, m, e = c.w, c.m, c.e; F = lambda b, k=1.44: (c.giro_w(b) @ n3(0, 0, 1), k); R3 = c.giro_w('spine_03')
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .925, .122), ('spine_01', 1.060, .104), -.014), (('spine_01', 1.060, .104), ('spine_02', 1.195, .114), -.012), (('spine_02', 1.195, .114), ('spine_03', 1.345, .140), -.018), (('spine_03', 1.345, .140), ('spine_03', 1.440, .116), -.030)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e, r1 * e, k=.042, chata=F(b0))
    c.cap(w('spine_03', (0, 1.455, -.034)), marco(c)[0]((0, -.045, -.016)), .056 * e, .050 * e, k=.030); C.cuello_seco(c); c.tubo([w('spine_02', (0, 1.16, -.108)), w('spine_03', (0, 1.33, -.140)), w('spine_03', (0, 1.455, -.116))], .012 * e, k=.02, op=QUITA)
    for s in (1, -1):
        c.huevo(w('spine_03', (.068, 1.350, .070), s), n3(.070, .047, .036) * e, R3, k=.022); [c.huevo(w('spine_01', (.030, y, .086), s), n3(.025, .024, .017) * e, k=.014) for y in (1.030, 1.090, 1.152)]; c.huevo(w('spine_03', (.116, 1.300, -.036), s), n3(.040, .105, .058) * e, R3, k=.035); c.huevo(w('spine_03', (.078, 1.385, -.100), s), n3(.052, .068, .026) * e, R3, k=.022)
        for i in (3, 4, 5): P = C.costilla(i, 7, 1.10, .006)[3:9]; c.tubo([w('spine_03' if i < 5 else 'spine_02', p, s) for p in P], .0070 * e, k=.012)
        c.tubo([w('spine_03', (.016, 1.458, .046), s), w('clavicle', (.080, 1.474, .036), s), w('clavicle', (.150, 1.476, -.014), s)], .0105 * e, k=.012); c.cap(w('spine_03', (.110, 1.462, -.048), s), w('neck_01', (.032, 1.560, -.042), s), .030 * e, .034 * e, k=.035); c.huevo(w('clavicle', (.160, 1.462, -.030), s), n3(.052, .046, .052) * e, c.giro_w('clavicle', s), k=.032)
        C.brazo_seco(c, s, 1.38, 1.32); c.huevo(m('upperarm', (.010, .08, 0), s), n3(.051, .080, .051) * e, c.giro_m('upperarm', s), k=.028); c.huevo(m('lowerarm', (.006, .24, .002), s), n3(.040, .088, .036) * e, c.giro_m('lowerarm', s), k=.02)
def manos(c):
    for s in (1, -1): C.mano(c, s, B.PUNO, KM, .6, una=.006, gordo=1.06, pulgar=B.PULGAR_P)
OJO_A, OJO_B = n3(.0330, .0200, .1020), n3(0, .0480, .1040)
def aro(c, H, o, r, g, n=17, tag=0, k=.004, ry=None, z=0.0): c.tubo([H((o[0] + r * math.cos(t), o[1] + (ry or r) * math.sin(t), o[2] - 1.6 * (r * math.cos(t) + o[0]) ** 2 + 1.6 * o[0] ** 2 + z)) for t in np.linspace(0, TAU, n)], g * KC * c.e, k=k, tag=tag)
def nuca(c):
    """Lo que asoma detrás de la máscara: el cráneo, el pelo corto y las orejas."""
    h, R = marco(c); e = KC * c.e; c.huevo(h((0, .020, -.022)), n3(.073, .094, .086) * e, R, k=.02, tag=1); c.cap(h((0, -.045, -.030)), h((0, -.005, .020)), .052 * e, .058 * e, k=.02, tag=2)
    for s in (1, -1): c.huevo(h((.078, -.004, -.018), s), n3(.010, .026, .016) * e, R, k=.006, tag=2)
def mascara(c, cual='a'):
    """Una tabla honda con la forma de una hoja (`a`, clara) o un disco con el ojo en medio (`b`, colorada). Una sola cuenca abierta: la otra va cosida. La boca es un aro: por ahí soplan."""
    h, R = marco(c); e = KC * c.e; H = lambda p, s=1: h(n3(*p) * n3(s, 1, 1)); a = cual == 'a'
    if a: c.huevo(h((0, .030, .012)), n3(.088, .172, .112) * e, R, k=.01); c.huevo(h((0, -.085, .030)), n3(.056, .090, .088) * e, R, k=.045)
    else: c.huevo(h((0, .018, .010)), n3(.112, .132, .104) * e, R, k=.01); c.huevo(h((0, -.060, .026)), n3(.086, .078, .084) * e, R, k=.04)
    o = OJO_A if a else OJO_B; r = .0335 if a else .0420
    c.tubo([H((-.082, .068, .068)), H((-.040, .070, .112)), H((0, .052, .128)), H((.040, .078, .112)), H((.084, .080, .066))], n3(.010, .0165, .0155, .0165, .010) * e, k=.012, tag=4) if a else None
    c.tubo([H((0, .060, .122)), H((0, .005, .140)), H((0, -.034, .150))], n3(.0100, .0125, .0190) * e, k=.010, tag=4) if a else c.tubo([H((0, .004, .112)), H((0, -.036, .134))], n3(.014, .021) * e, k=.010, tag=4)
    aro(c, H, o, r, .0098, tag=3); aro(c, H, (0, -.088 if a else -.082, .114), .0225, .0092, 13, tag=5)
    c.huevo(h((0, .02, -.012)), n3(.078 if a else .100, .158 if a else .118, .100) * e, R, k=.004, op=QUITA, tag=6); c.caja(h((0, 0, -.120)), n3(.30, .40, .118) * e, R, k=.006, op=QUITA, tag=6)
    c.huevo(h(o + n3(0, 0, .012)), n3(r * .80, r * .80, .040) * e, R, k=.003, op=QUITA, tag=7); c.huevo(h((0, -.088 if a else -.082, .130)), n3(.0165, .0165, .040) * e, R, k=.003, op=QUITA, tag=7)
    if a:
        c.huevo(h((-.0380, .016, .118)), n3(.0270, .0200, .020) * e, R, k=.010, op=QUITA, tag=8)
        for i, x in enumerate((-.060, -.038, -.016)): c.tubo([H((x - .012, .044, .112 - 1.6 * x * x)), H((x + .012, -.012, .116 - 1.6 * x * x))], .0042 * e, k=.003, tag=9)
    for s in (1, -1):
        for i in range(3): y = -.030 - .019 * i; c.tubo([H((.030 + .004 * i, y, .122 - .006 * i), s), H((.062 if a else .082, y + .016, .082 if a else .070), s)], .0042 * e, k=.003, op=QUITA, tag=8)
        c.huevo(h((.086 if a else .110, .006, .012), s), n3(.013, .034, .016) * e, R, k=.008, tag=4)
CARNES = dict(piernas=(piernas, 1), torso=(torso, 1), nuca=(nuca, .9), masc_a=(lambda c: mascara(c, 'a'), .56), masc_b=(lambda c: mascara(c, 'b'), .58), manos=(manos, .62))
def carne(h=.0042):
    O = {}
    for n, (fn, k) in CARNES.items(): c = carne_(); fn(c); V, N, T, tg = c.malla(h * k); O.update({f'V_{n}': V, f'N_{n}': N, f'T_{n}': T, f'g_{n}': np.round(tg[:, 0] if np.ndim(tg) > 1 else tg).astype(int)})
    np.savez(f'{D}/carne.npz', **O)

# ---------------------------------------------------------------- los colores y lo que lleva
LODO = (c3(.705, .620, .490), c3(.870, .805, .680), c3(.345, .255, .175)); PIEL = (c3(.350, .215, .140), c3(.500, .330, .220), c3(.160, .095, .065)); ROJA = c3(.385, .165, .095); NEGRO = c3(.065, .055, .060); OCRE = c3(.600, .165, .075); MADERA = (c3(.340, .200, .110), c3(.600, .400, .235), c3(.115, .062, .040)); CAL = c3(.905, .870, .780)
PLUMA, PLUMA_B = c3(.058, .062, .078), c3(.110, .215, .255); JADE = c3(.240, .720, .520); RAFIA = c3(.760, .635, .385); HUESO, HUESO_H = c3(.915, .865, .735), c3(.480, .375, .265); SOGA = c3(.520, .395, .250); CORTEZA = (c3(.600, .440, .270), c3(.760, .600, .400), c3(.270, .175, .100)); CANA = (c3(.700, .560, .300), c3(.860, .740, .470), c3(.330, .225, .110))
GRUPOS = {1: 'la lanza y las dos de repuesto', 2: 'la cerbatana y el carcaj de dardos', 3: 'la máscara clara y el abanico de plumas', 4: 'la máscara colorada y la cola de plumas', 5: 'lo del que manda: el jade, las cabezas y las plumas largas'}
SOPLA = dict(atacar_1='soplar_1', atacar_2='soplar_2')
VARIANTES = [dict(n='lanza', grupos=[1, 3], peso=5), dict(n='cerbatana', grupos=[2, 4], peso=4, talla=.96, clips=SOPLA), dict(n='lanza_b', grupos=[1, 4], peso=2, talla=1.03), dict(n='ojo', grupos=[1, 3, 5], peso=0, talla=1.02)]
CAPS = [('thigh_l', 'calf_l', .078), ('calf_l', 'foot_l', .050), ('thigh_r', 'calf_r', .078), ('calf_r', 'foot_r', .050), ('pelvis', 'spine_02', .105), ('spine_02', 'neck_01', .120)]
def pluma(P, lado, ancho, punta=CAL, g=.0035, u0=.84, tono=1.0, forma=((0, .10, .60, .90, 1), (.12, .26, 1, .74, .14))):
    """Una pluma: cuatro puntos por anillo (se ve de los dos lados). Lo que vale `u` viaja en M[2] hasta que se pesa."""
    P = np.asarray(P, float); n = len(P); t = u_(np.gradient(P, axis=0)); u = np.linspace(0, 1, n); L = np.asarray(lado, float); L = u_(L - t * (t @ L)[:, None]); mm = np.cross(L, t); w = ancho * np.interp(u, *forma); A = [(P[i] - L[i] * w[i] / 2, P[i] + mm[i] * g, P[i] + L[i] * w[i] / 2, P[i] - mm[i] * g) for i in range(n)]
    V, T = C.loft(A); u4 = np.repeat(u, 4); f4 = np.tile([1, 0, 1, 0], n); K = mez(PLUMA, PLUMA_B, f4 * .75) * tono; K = mez(K, c3(.30, .27, .24), (f4 == 0) * (u4 < .7) * .5); K = K if punta is None else mez(K, punta, sm(u0 - .02, u0 + .02, u4)); return V, T, K, np.stack([.38 + 0 * u4, 0 * u4, u4, 0 * u4], 1), 75
def fleco(c, b, y, s, r, largo, n, seed, col=RAFIA, ancho=.018):
    """Una vuelta de paja que cae de una atadura."""
    q = np.random.default_rng(seed); O = []; A = c.giro_m(b, s)
    for i in range(n): a = i / n * TAU + q.normal(0, .12); d = A @ n3(math.sin(a), 0, math.cos(a)); p = c.m(b, (math.sin(a) * r, y, math.cos(a) * r), s); l = largo * (.8 + .4 * q.random()); ca = n3(0, -1, 0) * .75 + A[:, 1] * (.55 if b != 'lowerarm' else .2) * 1; P = [p, p + d * l * .28 + u_(ca) * l * .45, p + d * l * .30 + u_(ca) * l]; V, T, K, M, _ = pluma(P, np.cross(d, u_(ca)), ancho, None, .0025, forma=((0, .5, 1), (.9, 1, .25))); K = mez(col, col * .55, sm(.2, 1, M[:, 2]) * (.3 + .6 * q.random())); O.append((V, T, K, np.stack([.85 + 0 * M[:, 2], 0 * M[:, 2], M[:, 2], 0 * M[:, 2]], 1), 75))
    return O
def punta_hueso(y0, l=.235, w=.030):
    """La punta: un hueso afilado con sus barbas, amarrado."""
    af = [(.010, 0), (w * .62, .030), (w * .50, .060), (w * .78, .088), (w * .54, .110), (w * .66, .142), (w * .40, .168), (0, l)]; V, T = C.extruye(af + [(-x, y) for x, y in af[-2::-1]], .013); V = V + n3(0, y0, 0); K = mez(HUESO, CAL, sm(.35, 1, np.abs(V[:, 0]) / w)); K = mez(K, HUESO_H, sm(y0 + .06, y0, V[:, 1]) * .8); return V[:, [2, 1, 0]], T[:, ::-1], K, (.42, 0, .08, 0), 40
def vara(y0, y1, r, col, cada=.0, s0=1, lados=6, n=9):
    y = np.linspace(y0, y1, n); V, _, T, _ = C.tubo_malla(np.stack([.004 * np.sin(y * 5 + s0), y, .004 * np.cos(y * 4 + s0)], 1), r, lados); K = mez(col[0], col[1], sm(-.2, .5, rn(V, (40, 7, 40), s0, 2))); K = mez(K, col[2], sm(.25, .0, np.abs((V[:, 1] / cada) % 1 - .5)) * .0 + (np.abs(((V[:, 1] - y0) / cada) % 1 - .5) > .45) * .85 if cada else 0 * y.sum() * V[:, 0]); return V, T, K, (.55, 0, 0, 0), 60
def ata(y, r, g, col, k=3, paso=.016): return [(lambda t: (t[0], t[2], col * (1 - .12 * i), (.85, 0, 0, 0), 60))(C.tubo_malla([(r * math.cos(a), y + paso * i + .003 * math.sin(a), r * math.sin(a)) for a in np.linspace(0, TAU, 8)], g, 4, punta=False)) for i in range(k)]
def lanza(repuesto=False):
    O = [vara(-.56 if not repuesto else -.52, 1.00 if not repuesto else .78, .0125 if not repuesto else .0110, MADERA, 0, 3 + repuesto, 6, 7)]; y = 1.00 if not repuesto else .78; O += [punta_hueso(y - .02, .235 if not repuesto else .200, .032)] + ata(y - .045, .0160, .0060, OCRE * 1.05, 4)
    if not repuesto: O += ata(.36, .0150, .0055, CAL, 2) + ata(-.48, .0150, .0055, CAL, 2) + [pluma([(.012 * math.cos(a), y - .06, .012 * math.sin(a)), (.040 * math.cos(a), y - .135, .040 * math.sin(a)), (.046 * math.cos(a), y - .235, .046 * math.sin(a))], (-math.sin(a), 0, math.cos(a)), .034, CAL) for a in (.4, 2.5, 4.6)]
    return [(v, t, k, (lambda M: M * [1, 1, 0, 1])(np.broadcast_to(np.asarray(m, float), (len(v), 4))), a) for v, t, k, m, a in O]
def cerbatana():
    O = [vara(-.15, 1.24, .0165, CANA, .232, 11, 7, 13)] + ata(-.155, .0190, .0085, MADERA[2], 2) + ata(.55, .0200, .0060, OCRE, 5) + ata(1.10, .0200, .0060, NEGRO * 1.4, 3) + [pluma([(.018 * math.cos(a), 1.08, .018 * math.sin(a)), (.040 * math.cos(a), 1.01, .040 * math.sin(a)), (.040 * math.cos(a), .92, .040 * math.sin(a))], (-math.sin(a), 0, math.cos(a)), .030, CAL) for a in (1.2, 3.9)]
    return [(v, t, k, (lambda M: M * [1, 1, 0, 1])(np.broadcast_to(np.asarray(m, float), (len(v), 4))), a) for v, t, k, m, a in O]
def crestas(c):
    """Dónde nace y cómo se curva cada pluma. En la máscara clara, un abanico; en la colorada, una cola echada atrás; el que manda lleva encima tres largas."""
    h, R = marco(c); O = {}
    O['a'] = [([h((.066 * math.sin(a), .165 * math.cos(a) * .92 + .018, .040)), h((.155 * math.sin(a), .060 + .225 * math.cos(a), .012)), h((.235 * math.sin(a), .085 + .335 * math.cos(a) * (1 - .10 * abs(a)), -.050)), h((.290 * math.sin(a), .075 + .400 * math.cos(a) * (1 - .12 * abs(a)), -.125))], R @ n3(math.cos(a), -math.sin(a), 0), .062) for a in np.radians((-70, -47, -24, 0, 24, 47, 70))]
    O['b'] = [([h((x * .50, .122, .030 - i * .045)), h((x * .9, .215 - .012 * i, -.030 - i * .060)), h((x * 1.3, .225 - .035 * i, -.150 - i * .055)), h((x * 1.5, .150 - .050 * i, -.285 - .035 * i))], R @ n3(1, .25 * (1 if x > 0 else -1 if x < 0 else 0), 0), .058) for i, x in ((0, -.050), (0, .050), (1, 0), (1, .095), (1, -.095), (2, .045), (2, -.045))]
    O['g'] = [([h((.045 * math.sin(a) * 2, .190, .030)), h((.13 * math.sin(a) * 2, .36, .010)), h((.20 * math.sin(a) * 2, .50, -.075)), h((.24 * math.sin(a) * 2, .56, -.215))], R @ n3(math.cos(a), -math.sin(a), 0), .058) for a in np.radians((-34, 0, 34))]
    return O
def huesos():
    e0, base = esqueleto(); e = e0.copia(); c = carne_(); k = carne_(); piernas(k); torso(k); cf = campo_de(k); Rp = c.giro_w('pelvis'); O = {}; h, R = marco(c)
    for n, p, v, l in (('a', c.w('pelvis', (.0, .965, .104)), Rp @ n3(0, -1, .55), .47), ('b', c.w('pelvis', (0, .970, -.120)), Rp @ n3(0, -1, -.6), .44)): O[n] = VE.suelta_tira(cf, p, v, l, .10, 21, off=.018, sigue=.55, s0=620 + ord(n))[5]; e.cadena(f'tela_{n}', 'pelvis', curva(O[n], 4))
    e.cadena('pelo_c', 'Head', np.array([h((0, .130, .020)), h((0, .245, -.030)), h((0, .330, -.110))]))
    for l in 'lr': o, A = B.puno(c, 1 if l == 'l' else -1); e.agrega(f'arma_{l}', f'hand_{l}', o, qnor(cu.qdem(A)))
    return e, c, cf, O

def de_cerca(S, variantes, F):
    """El tercer nivel, el de las películas y el detalle al tope: las piezas de `F` con más triángulos, cada una con su propia sombra tapada."""
    for m in S.L:
        if m.nombre in F: x = m.__class__.__new__(m.__class__); x.__dict__.update({a: v for a, v in m.__dict__.items() if a != 'j'}); x.meta = int(m.meta * F[m.nombre]); x.cuaja(); m.jf = x.j
    for m in S.L:
        if getattr(m, 'jf', None) is None: continue
        g = next(set(v['grupos']) | {0} for v in variantes if set(np.unique(m.grupo)) & (set(v['grupos']) | {0})); j = m.j; m.j = m.jf; C.oclusion_j([q for q in S.L if not q.nombre.startswith('tapa') and q.nivel != 1 and set(np.unique(q.grupo)) & g], solo=[m.nombre]); m.jf, m.j = m.j, j; q = list(m.jf); q[6] = m.piso + (1 - m.piso) * q[6] ** .9; m.jf = tuple(q); m.zjf = np.zeros(len(q[0]), int)
# ---------------------------------------------------------------- armar
def tramo(V, a, b): d = b - a; t = (V - a) @ d / (d @ d); return t, np.linalg.norm(V - a - np.clip(t, 0, 1)[:, None] * d, axis=1)
def armar():
    Z = np.load(f'{D}/carne.npz'); esq, c, cf, LI = huesos(); S = Lote(esq, c); i = esq.i; w, m = c.w, c.m; h, R = marco(c); e = KC * ESC; R3, Rp = c.giro_w('spine_03'), c.giro_w('pelvis'); de = lambda n: tuple(Z[f'{a}_{n}'] for a in 'VNTg'); pon = lambda O, o, A: C.junta_piezas(O, np.asarray(o, float), np.asarray(A, float)); X3 = np.eye(3)
    def fijo(V, **q_): M = np.zeros((len(V), S.nb)); [M.__setitem__((slice(None), i[k_]), v) for k_, v in q_.items()]; return M
    def embarra_(V, N, T, s0):
        """El barro claro, seco y cuarteado; donde se gastó (codos, rodillas, nudillos) asoma la piel."""
        K, n1, n2, cv = manto(V, N, T, *LODO, s0, 6, .65, .6); q = cel(V, 17, s0); K = mez(K, LODO[2] * .8, sm(.07, .02, q[:, 1] - q[:, 0]) * .55); P = manto(V, N, T, *PIEL, s0 + 9, 5, .5, .5)[0]; return K, P, n1, n2, cv
    franja = lambda t, a, an: sm(an * .5 + .012, an * .5 - .008, np.abs(t - a))
    # ---- las piernas: barro hasta las rodillas, y de ahí para abajo la tierra roja de la selva
    k = carne_(); piernas(k); V, N, T, g = de('piernas'); M = S.tabla(*C.pesos_carne(V, k, ['pelvis'] + [f'{b}_{l}' for b in ('thigh', 'calf', 'foot', 'ball') for l in 'lr'])); K, P, n1, n2, cv = embarra_(V, N, T, 701); ve = np.zeros(len(V))
    for l in 'lr':
        a, b, d = J(c, f'thigh_{l}'), J(c, f'calf_{l}'), J(c, f'foot_{l}'); t, r = tramo(V, a, b); t2, r2 = tramo(V, b, d); q_ = sm(-.02, .155, (V - a) @ u_(b - a) - .35 * np.maximum(0, V[:, 1] - a[1])); x = M[:, i[f'thigh_{l}']].copy(); M[:, i['pelvis']] += x * (1 - q_); M[:, i[f'thigh_{l}']] = x * q_; on = .030 * rn(V, 14, 702, 2); ce = r < r2
        ve = np.maximum(ve, ce * np.maximum(franja(t + on, .42, .100), franja(t + on, .62, .085)) + (~ce) * np.maximum(sm(.10, .03, np.abs(t2 + on * .5)), 0))
    K = mez(K, P, ve * .92); ro = sm(.40, .13, V[:, 1] + .09 * rn(V, 12, 703, 3)); K = mez(K, ROJA * (1 + .25 * rn(V, 30, 704, 2))[:, None], ro * .90); K = mez(K, ROJA * .55, sm(.045, .010, V[:, 1]) * .7); K = np.where((g == 5)[:, None], HUESO_H * .8, K); S.mete('piernas', V, N, T, K, np.stack([.86 - .30 * ve, 0 * ve, .05 + 0 * ve, 0 * ve], 1), C.mejores(M, S.todos), None, 0, 2150, liviana=.27, color=.012, piso=.42); pp = (V[::4], S.L[-1].I[::4], S.L[-1].W[::4])
    # ---- el tronco y los brazos
    k = carne_(); torso(k); V, N, T, g = de('torso'); M = S.tabla(*C.pesos_carne(V, k, ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'] + [f'{b}_{l}' for b in ('clavicle', 'upperarm', 'lowerarm', 'hand') for l in 'lr']))
    for l in 'lr': M[:, i[f'lowerarm_{l}']] += M[:, i[f'hand_{l}']]; M[:, i[f'hand_{l}']] = 0
    M, s_, r_ = cue(c, esq, V, M); K, P, n1, n2, cv = embarra_(V, N, T, 711); q = (V - w('spine_03', (0, 1.335, 0))) @ R3; ve = np.zeros(len(V)); br = np.zeros(len(V), bool)
    for l in 'lr': a, b, d = J(c, f'upperarm_{l}'), J(c, f'lowerarm_{l}'), J(c, f'hand_{l}'); t, r = tramo(V, a, b); t2, r2 = tramo(V, b, d); on = .030 * rn(V, 15, 712, 2); es = np.minimum(r, r2) < .075; br |= es & (t > .12); ce = r < r2; ve = np.maximum(ve, es * (ce * np.maximum(franja(t + on, .38, .115), franja(t + on, .62, .090)) + (~ce) * np.maximum(sm(.09, .03, np.abs(t2 + on * .5)), np.maximum(franja(t2 + on, .50, .10), franja(t2 + on, .74, .07)))))
    K = mez(K, P, ve * .92); K = mez(K, P, sm(.15, .55, s_) * (r_ < .10) * .8)
    S.mete('torso', V, N, T, K, np.stack([.86 - .30 * ve, 0 * ve, .06 + 0 * ve, 0 * ve], 1), C.mejores(M, S.todos), None, 0, 2700, liviana=.27, color=.016, piso=.42, cuida=np.where(r_ < .10, .8, 1.0)); pt = (V[::4], S.L[-1].I[::4], S.L[-1].W[::4]); piel = tuple(np.concatenate([pp[a], pt[a]]) for a in range(3)); pesa = lambda V: (lambda M: M / M.sum(1, keepdims=True))(C.copia_pesos(V, *piel, nb=S.nb))
    # ---- la cabeza y las dos máscaras
    V, N, T, g = de('nuca'); K = np.where((g == 1)[:, None], NEGRO * (1.3 + .5 * rn(V, 60, 721, 2))[:, None], manto(V, N, T, *PIEL, 722, 4, .5, .5)[0]); S.mete('nuca', V, N, T, K, (.72, 0, .06, 0), 'Head', 1, 0, 300, liviana=.26, piso=.42)
    for n, gr, fondo, aro_, ceja in (('masc_a', 3, (CAL * .96, CAL * 1.04, MADERA[0]), NEGRO, OCRE), ('masc_b', 4, (OCRE * .92, c3(.760, .300, .150), c3(.200, .060, .035)), CAL, NEGRO)):
        V, N, T, g = de(n); K, n1, n2, cv = manto(V, N, T, *fondo, 731 + gr, 4, .9, .6); K = mez(K, MADERA[0] * (1 + .35 * rn(V, (70, 9, 70), 733, 2))[:, None], np.maximum(sm(.15, .60, rn(V, (26, 8, 26), 734 + gr, 3)) * .75, sm(.64, .80, cv) * .55)); K = np.where((g == 6)[:, None], MADERA[2], K); K = np.where((g == 7)[:, None], c3(.030, .022, .022), K); K = np.where((g == 8)[:, None], mez(fondo[2], NEGRO, .6), K); K = np.where((g == 3)[:, None], aro_, K); K = np.where((g == 4)[:, None], mez(ceja, MADERA[2], sm(.5, .30, cv) * .5), K); K = np.where((g == 9)[:, None], CAL * .9, K)
        p = (V - h((0, 0, 0))) @ R / e;
        if gr == 3: ci = sm(.0035, -.0035, p[:, 0] + .004 * rn(V, 40, 738, 2)) * (p[:, 2] > -.02) * ~np.isin(g, (5, 6, 7, 9)); K = mez(K, mez(MADERA[2], MADERA[0], sm(.45, .70, cv)) * .85, ci * .96); K = mez(K, OCRE, sm(.0105, .0070, np.abs(p[:, 0])) * (p[:, 1] > .05) * (p[:, 2] > .03))
        K = np.where((g == 5)[:, None], HUESO if gr == 3 else CAL, K); o = OJO_A if gr == 3 else OJO_B; rr = np.hypot(p[:, 0] - o[0], p[:, 1] - o[1]); K = mez(K, NEGRO if gr == 3 else CAL, sm(.056, .050, rr) * (1 - sm(.044, .040, rr)) * (p[:, 2] > .03) * (g != 4) * (.9 if gr == 4 else 0)); S.mete(n, V, N, T, K, (.55, 0, 0, 0), 'Head', 1, gr, 1450, liviana=.31, cuida=np.where(np.isin(g, (3, 7)), 2.2, np.where(np.isin(g, (5, 8, 9)), 1.5, np.where(g == 6, .5, 1.0))), color=.022, piso=.50)
        k_ = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k_.huevo((0, 0, 0), (.0185 if gr == 3 else .0240, .0185 if gr == 3 else .0240, .0110), k=.002); V, N, T, _ = k_.malla(.0032); V, T, _, _ = C.reduce(V, T, 60); rr = np.hypot(V[:, 0], V[:, 1]); K = mez(JADE, c3(.03, .05, .04), sm(.0095, .0070, rr)); V, N, T, K, M = pon([(V * e, T, K, np.stack([.18 + 0 * rr, 0 * rr, .1 + 0 * rr, .10 * (rr > .008)], 1), 60)], h(o - n3(0, 0, .006)), R); S.mete(f'ojo_{gr}', V, N, T, K, M, 'Head', 1, gr, liviana=1.0, piso=1.0)
    # ---- las plumas y la paja
    def chas(V, M, cad, raiz): return VE.pesos_cadena(esq, cad, M[:, 2] * .92, S.nb, fijo(V, **{raiz: 1}), .30)
    for n, gr, tono, pu in (('a', 3, 1.0, CAL), ('b', 4, 1.0, CAL), ('g', 5, 1.15, OCRE * 1.15)):
        O = [pluma(curva(np.array(P), 5), l, an * 1.12, pu, .0042, tono=tono) for P, l, an in crestas(c)[n]]; V, N, T, K, M = pon(O, (0, 0, 0), X3); W = chas(V, M, 'pelo_c', 'Head'); M = M * [1, 1, 0, 1] + [0, 0, .10, 0]; S.mete(f'cresta_{n}', V, N, T, K, M, W, 1, gr, liviana=.62, piso=.62)
    O = []; q = np.random.default_rng(5)
    for x in np.linspace(-1, 1, 9): p = h((.050 * x, -.150 + .030 * x * x, .078 - .020 * abs(x))); O.append(pluma([p, p + R @ n3(.010 * x, -.055, .014) * e, p + R @ n3(.022 * x, -.125 - .03 * q.random(), -.010) * e], R @ n3(1, 0, 0), .0200, None, .0028, forma=((0, .5, 1), (.9, 1, .3)))[:2] + (None,))
    V, N, T, K, M = pon([(v, t, mez(RAFIA, RAFIA * .5, sm(h((0, -.15, 0))[1], h((0, -.28, 0))[1], v[:, 1])), (.85, 0, .1, 0), 75) for v, t, _ in O], (0, 0, 0), X3); S.mete('barba', V, N, T, K, M, 'Head', 1, 4, liviana=.6, piso=.55)
    for s, l in ((1, 'l'), (-1, 'r')):
        O = fleco(c, 'calf', .17, s, .050, .135, 9, 40 + s); V, N, T, K, M = pon(O, (0, 0, 0), X3); u = M[:, 2].copy(); M[:, 2] = .1; Wf = fijo(V, **{f'calf_{l}': 1}); S.mete(f'paja_{l}', V, N, T, K, M, Wf, 10, 0, liviana=.42, piso=.5)
        V, N, T, K, M = pon([(v, t, k_, mm, a) for v, t, k_, mm, a in ata(0, .0505, .0085, SOGA * .7, 2, .014)], m('calf', (0, .15, -.006), s), np.stack([c.giro_m('calf', s)[:, 0] * s, c.giro_m('calf', s)[:, 1], c.giro_m('calf', s)[:, 2]], 1)); S.mete(f'ata_{l}', V, N, T, K, M, f'calf_{l}', 10, 0, liviana=.3)
    A = c.giro_m('upperarm', 1); a0 = m('upperarm', (.046, .30, -.008), 1); O = [pluma([a0, a0 + A @ n3(.050, .060, -.02 + dz), a0 + A @ n3(.060, .170 + .02 * abs(dz) * 10, -.04 + dz * 2.4)], A @ n3(0, .2, 1), .046, CAL, .0035) for dz in (-.03, 0, .03)] + [(v, t, k_, mm, a) for v, t, k_, mm, a in [(x[0] @ np.stack([A[:, 0], A[:, 1], A[:, 2]], 1).T + m('upperarm', (0, .285, 0), 1), *x[1:]) for x in ata(0, .0480, .0080, OCRE, 2, .014)]]; O = [(v, t, k_, np.broadcast_to(np.asarray(mm, float), (len(v), 4)) * [1, 1, 0, 1], a) for v, t, k_, mm, a in O]; V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('pluma_brazo', V, N, T, K, M, 'upperarm_l', 2, 0, liviana=.5, piso=.55)
    # ---- las manos y las armas
    V, N, T, g = de('manos'); iz = V[:, 0] > h((0, 0, 0))[0] - .9 if False else np.linalg.norm(V - J(c, 'hand_l'), axis=1) < np.linalg.norm(V - J(c, 'hand_r'), axis=1); I = np.zeros((len(V), 4), int); I[:, 0] = np.where(iz, i['hand_l'], i['hand_r']); W = np.zeros((len(V), 4)); W[:, 0] = 1; K, P, *_ = embarra_(V, N, T, 741); K = mez(K, P, .35); K = np.where((g == 5)[:, None], HUESO_H, K); S.mete('manos', V, N, T, K, (.7, 0, .1, 0), (I, W), np.where(iz[T[:, 0]], 3, 5), 0, 720, liviana=.25, piso=.42)
    od, Rd = B.puno(c, -1)
    for nom, O, g, hu, pa, liv in (('lanza', lanza(), 1, 'arma_r', 11, .42), ('cerbatana', cerbatana(), 2, 'arma_r', 11, .45)): V, N, T, K, M = pon(O, od, Rd); S.mete(nom, V, N, T, K, M, hu, pa, g, liviana=liv, piso=.55)
    for j, (a, b) in enumerate(((w('spine_02', (-.150, 1.060, -.165)), w('spine_03', (.085, 1.640, -.200))), (w('spine_02', (-.120, 1.050, -.190)), w('spine_03', (.150, 1.600, -.215))))): y = u_(b - a); x = u_(np.cross(y, R3 @ n3(0, 0, 1))); A = np.stack([x, y, np.cross(x, y)], 1); V, N, T, K, M = pon(lanza(True), a * .42 + b * .58, A); S.mete(f'repuesto_{j}', V, N, T, K, M, 'spine_03', 10, 1, liviana=.33, piso=.5)
    k = carne_(); piernas(k); torso(k); ct = campo_de(k)
    def calca(n, P2, T, z0, K):
        """Lo pintado con el dedo, pegado a la piel: (x, y) en el pecho (z0 > 0) o en la espalda."""
        P2 = np.asarray(P2, float); P = np.array([w('spine_03', (0, 1.335, 0)) + R3 @ n3(x, y, z0) for x, y in P2]); P = C.pega(P, ct, .0050, 30); S.mete(n, P, u_(ct(P)[1]), np.array(T, np.int32), np.broadcast_to(K, (len(P), 3)), (.75, 0, 0, 0), pesa(P), 0, 0, piso=.55)
    tiras = lambda n, cer=True: [t for i_ in range(n if cer else n - 1) for t in ((2 * i_, 2 * i_ + 1, 2 * ((i_ + 1) % n) + 1), (2 * i_, 2 * ((i_ + 1) % n) + 1, 2 * ((i_ + 1) % n)))]
    P2, T2 = [(.030 * math.cos(a) * (1 + .12 * math.cos(3 * a)) - .012, .033 * math.sin(a) - .010) for a in np.linspace(0, TAU, 13)[:-1]], [(0, j_, j_ + 1) for j_ in range(1, 11)]
    for dx, dy, l, an in ((-.040, .014, .050, -.60), (-.026, .026, .064, -.20), (-.008, .030, .068, .06), (.010, .024, .060, .36), (.018, -.016, .046, 1.20)): n_, o_ = n3(math.sin(an), math.cos(an), 0), len(P2); la_ = n3(math.cos(an), -math.sin(an), 0); P2 += [tuple((n3(dx, dy, 0) + n_ * l * u_k + la_ * s_k * .0088 * (1 if u_k < .9 else .7))[:2]) for u_k in (0, .5, 1) for s_k in (-1, 1)]; T2 += [(o_ + a_, o_ + b_, o_ + d_) for a_, b_, d_ in ((0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4))]
    calca('mano_negra', P2, T2, .14, NEGRO)
    al = [(x_, .070 * max(0, 1 - (x_ / .135) ** 2) ** .75) for x_ in np.linspace(-.135, .135, 15)]; bo = al + [(x_, -y_) for x_, y_ in al[-2:0:-1]]; calca('ojo_atras', [q for x_, y_ in bo for q in ((x_, y_ - .006), (x_ * .87, y_ * .80 - .006))], tiras(len(bo)), -.15, NEGRO); ri = [(math.cos(a), math.sin(a)) for a in np.linspace(0, TAU, 19)[:-1]]; calca('iris_atras', [q for x_, y_ in ri for q in ((x_ * .046, y_ * .046 - .006), (x_ * .021, y_ * .021 - .006))], tiras(len(ri)), -.15, NEGRO); calca('pupila_atras', [(x_ * .0165, y_ * .0165 - .006) for x_, y_ in ri[::2]], [(0, j_, j_ + 1) for j_ in range(1, 8)], -.15, OCRE)
    def vuelta(P, off, r, col, n, gr=0, tr=0, liv=.28, parte=10, **pe): L = C.pega(curva(np.array(P), 27), ct, off, 24); V, N, T, uv = C.tubo_malla(L, r, 5, tr, 70 if tr else 0, punta=False); S.mete(n, V, N, T, mez(col, col * .5, .5 + .5 * np.sin(uv[:, 0] * 90 + uv[:, 1] * 3)), (.85, 0, 0, 0), fijo(V, **pe) if pe else pesa(V), parte, gr, 300, liviana=liv, piso=.45); return L
    vuelta([w('spine_03', p) for p in ((.060, 1.500, -.060), (.085, 1.470, .030), (.030, 1.340, .130), (-.075, 1.200, .110), (-.130, 1.090, .010), (-.100, 1.120, -.120), (.000, 1.330, -.150), (.050, 1.470, -.110), (.060, 1.500, -.060))], .006, .0085, MADERA[0] * .9, 'correa')
    for y, r in ((.985, .0125), (1.008, .0105)): vuelta([w('pelvis', (math.sin(a) * .140, y + .008 * math.sin(3 * a), -.012 + math.cos(a) * .115)) for a in np.linspace(0, TAU, 25)], r * .8, r, SOGA, f'soga_{int(y * 1000)}', tr=.16, pelvis=.9, spine_01=.1)
    for n, an, l in (('a', .165, .47), ('b', .185, .44)):
        p, v = (w('pelvis', (.0, .965, .104)), Rp @ n3(0, -1, .55)) if n == 'a' else (w('pelvis', (0, .970, -.120)), Rp @ n3(0, -1, -.6)); V, N, T, u, fi, _ = VE.suelta_tira(cf, p, v, l, an, 13, off=.018, sigue=.55, s0=620 + ord(n), tuerce=10, punta=.80); K = manto(V, N, T, *CORTEZA, 751, 3, .5)[0] * n3(.80, .96, .86)[fi][:, None]; K = mez(K, OCRE, (u > .58) * .9); K = mez(K, CAL, ((u > .53) & (u < .60)) * .9 + ((u > .80) & (u < .87)) * .9); K = mez(K, NEGRO, (u > .93) * .8); pe = np.zeros((len(V), S.nb)); pe[:, i['pelvis']] = 1; S.mete(f'tela_{n}', V, N, T, K, (.85, 0, .10, 0), VE.pesos_cadena(esq, f'tela_{n}', u, S.nb, pe), 10, 0, piso=.52)
    a = np.linspace(-2.0, 2.0, 33); L = np.array([w('spine_03', (math.sin(x) * .112, 1.486 - .080 * max(0, math.cos(x)) ** .85, -.02 + .145 * math.cos(x))) for x in a]); L = gf(C.pega(L, ct, .010, 24), 1.0, axis=0, mode='nearest'); V, _, T, _ = C.tubo_malla(L, .0058, 4); O = [(V, T, SOGA * .5, (.8, 0, 0, 0), 60)]
    for x in np.linspace(-1.35, 1.35, 9): o = np.array([np.interp(x, a, L[:, q]) for q in range(3)]); z = u_(np.array([ct(o + 2e-3 * z_)[0][0] - ct(o - 2e-3 * z_)[0][0] for z_ in np.eye(3)])); y = u_(n3(.2 * math.sin(x * 7), -1, 0) - z * (z @ n3(.2 * math.sin(x * 7), -1, 0))); xx = np.cross(y, z); l = .046 * (.8 + .4 * abs(math.sin(x * 11))); b = .0120; Pj = np.array([o - xx * b + z * .004, o + xx * b + z * .004, o + xx * b * .8 + z * .016 + y * l * .4, o - xx * b * .8 + z * .016 + y * l * .4, o + y * l + z * .010]); O.append((Pj, np.array([(0, 1, 2), (0, 2, 3), (3, 2, 4), (1, 4, 2), (0, 3, 4)], np.int32), HUESO if abs(x) > .2 else JADE, (.40, 0, .1, 0), 60))
    V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('dientes', V, N, T, K, M, pesa(V), 10, 0, liviana=.28, piso=.6)
    # el carcaj de dardos del que sopla, y lo del que manda: dos cabezas de madera quemada con su pelo y la piedra del pecho
    o = w('pelvis', (-.165, .900, -.030)); A = Rp @ f.rot((0, 0, 1), -.16) @ f.rot((1, 0, 0), .20); V, _, T, _ = C.tubo_malla([(0, -.13, 0), (0, -.06, 0), (0, .04, 0), (0, .11, 0)], .030, 8); O = [(V, T, mez(CANA[0], CANA[2], sm(.0, .5, rn(V, 20, 761, 2))), (.6, 0, 0, 0), 60)] + ata(-.05, .0325, .007, OCRE, 2) + ata(.06, .0325, .007, NEGRO * 1.5, 2)
    for a in range(5): V, _, T, _ = C.tubo_malla([(.014 * math.cos(a * 1.25), .09, .014 * math.sin(a * 1.25)), (.020 * math.cos(a * 1.25), .175, .020 * math.sin(a * 1.25))], [.003, .0095], 4); O.append((V, T, CAL if a % 2 else c3(.86, .80, .62), (.9, 0, .1, 0), 75))
    V, N, T, K, M = pon(O, o, A); S.mete('carcaj', V, N, T, K, M, 'pelvis', 10, 2, liviana=.6, piso=.5)
    O = []
    for j, (x, y, z) in enumerate(((.150, .865, .050), (.120, .850, .100))):
        k_ = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k_.huevo((0, 0, 0), (.036, .046, .040), k=.01); k_.huevo((0, -.028, .016), (.022, .022, .022), k=.02); k_.huevo((0, -.010, .040), (.007, .014, .009), k=.008); [k_.huevo((.015 * s, .006, .038), (.010, .004, .010), k=.003, op=QUITA, tag=1) for s in (1, -1)]; k_.huevo((0, -.030, .038), (.012, .0035, .010), k=.003, op=QUITA, tag=1); V, N, T, tg = k_.malla(.0040); tg = np.round(tg[:, 0] if np.ndim(tg) > 1 else tg); K = np.where((tg == 1)[:, None], CAL * .8, c3(.215, .120, .085)); V, T, _, at_ = C.reduce(V, T, 150, K * .03); p0 = w('pelvis', (x, y, z)); A = Rp @ f.rot((0, 1, 0), .9 - .5 * j); O.append((V @ A.T + p0, T, at_ / .03, (.6, 0, 0, 0), 75)); O += [(lambda t: (t[0], t[1], NEGRO * 1.2, (.6, 0, .1, 0), 75))(pluma([p0 + A @ n3(.020 * math.cos(b), .036, .020 * math.sin(b)), p0 + A @ n3(.046 * math.cos(b), .010, .046 * math.sin(b)), p0 + A @ n3(.044 * math.cos(b), -.090, .044 * math.sin(b))], A @ n3(-math.sin(b), 0, math.cos(b)), .026, None)) for b in (2.2, 3.2, 4.2, 5.2)]
    V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('cabezas', V, N, T, K, M, 'pelvis', 10, 5, liviana=.5, piso=.5)
    # las tapas de los cortes
    E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); jj = lambda n: J(c, n); a, b = jj('neck_01'), jj('Head')
    for parte, p, ej_, r, rh, hu in ((1, a + (b - a) * .45, b - a, .054, .017, 'neck_01'), (2, jj('upperarm_l') + E('upperarm_l') * .055, E('upperarm_l'), .050, .015, 'clavicle_l'), (3, jj('lowerarm_l') + E('lowerarm_l') * .02, E('lowerarm_l'), .040, .013, 'upperarm_l'), (4, jj('upperarm_r') + E('upperarm_r') * .055, E('upperarm_r'), .050, .015, 'clavicle_r'), (5, jj('lowerarm_r') + E('lowerarm_r') * .02, E('lowerarm_r'), .040, .013, 'upperarm_r'), (6, jj('thigh_l') + E('thigh_l') * .085, E('thigh_l'), .072, .019, 'pelvis'), (7, jj('calf_l') + E('calf_l') * .03, E('calf_l'), .050, .017, 'thigh_l'), (8, jj('thigh_r') + E('thigh_r') * .085, E('thigh_r'), .072, .019, 'pelvis'), (9, jj('calf_r') + E('calf_r') * .03, E('calf_r'), .050, .017, 'thigh_r')): V, N, T, co = tapa(p, ej_, r * ESC, rh, parte + 80); S.mete(f'tapa{parte}', V, N, T, co, (.30, 0, .1, 0), hu, 100 + parte, 0, 84, liviana=.45, color=.02)
    remata(S, VARIANTES); de_cerca(S, VARIANTES, dict(masc_a=1.6, masc_b=1.6)); return S, esq
def mirar(L, sal, vs=None, k=2, tam=(112, 124), pie=(56, 104)):
    """Cada variante: cuatro vistas de cerca y los ocho rumbos como salen en el juego. Una sola hoja de menos de 900 puntos."""
    from PIL import Image
    F_ = []
    for v in vs or VARIANTES: A, B_ = G.junta_nivel(L, 0, v['grupos']), G.junta_nivel(L, 1, v['grupos']); F_.append(C.hoja([C.pinta(A[0], A[1], A[3], A[4], A[2], r, k, tam, luz=C.DIA, pie=pie) for r in (35, -35, 150, -90)], 4, 1)); F_.append(C.hoja([C.juega(q[0], q[1], q[3], q[4], q[2], r * 45 + 45, 1, tam, pie, C.FUEGO) for q, n in ((A, 5), (B_, 3)) for r in range(n)], 8, 1))
    O = Image.new('RGB', (max(a.width for a in F_), sum(a.height for a in F_)), (8, 9, 11)); y = 0
    for a in F_: O.paste(a, (0, y)); y += a.height
    O.save(sal); print(sal, O.size)
if __name__ == '__main__':
    a = sys.argv[1:]; q = a[0] if a else 'carne'
    if q == 'carne': carne()
    if q == 'armar':
        S, esq = armar(); guarda(S.L, esq, D); L = [m_ for m_ in S.L if not m_.nombre.startswith('tapa')]
        for v in VARIANTES: print(v['n'], cuenta(S.L, v['grupos']))
        mirar(L, f'{D}/hoja.png', [VARIANTES[0], VARIANTES[1], VARIANTES[3]])
    if q == 'clips':
        import cazacabezas_clips as CC
        L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); solo = a[1].split(',') if len(a) > 1 else None; f_ = f'{D}/clips.pkl'; vie = pickle.load(open(f_, 'rb')) if solo and os.path.exists(f_) else {}; K = {**vie, **CC.clips(esq, solo)}; pickle.dump(K, open(f_, 'wb')); G.escribe(Molde('cazacabezas', esq, L, CC.CUELGAN), list(K.values()), CC.FICHA, SALE); import leer_c3d as lc; print('MAL:', lc.revisa(lc.Cuerpo('cazacabezas'))); print(round(sum(k['dur'] for k in K.values()), 1), 's de clips', os.path.getsize(SALE) // 1024, 'KB')
