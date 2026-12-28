"""El ballestero (ballestero_oscuro): el mercenario al que la abadía le pagó por adelantado y se quedó. Vivo, callado y paciente. Capucha honda, la cara detrás de una máscara de cuero cosida con dos vidrios, el abrigo encerado hasta los tobillos,
abierto atrás, el brazalete con la brasa en un aro que nunca se quitó y una ballesta de guerra con estribo, que se arma pisándola y tirando con la espalda.

    $PY ballestero_oscuro.py carne [pieza,pieza] | tela [ver] | cabeza | armar | exportar [clip,clip] | retrato [variante] [clip:segundo] [rumbo] [salida]

La ballesta es arma_r (en la derecha; Y hacia donde tira, Z hacia arriba) con huesos propios: cuerda (se corre), pala_a y pala_b (ceden) y virote. En el reposo está armada y cargada.
Grupos: 1 abrigo negro, 2 abrigo oliva, 3 abrigo vino, 4 máscara de dos vidrios, 5 máscara del tuerto (un ojo cosido y el otro de latón, encendido), 6 el brazalete de la abadía, 7 las bolsas de lo que cobró, 15 el ojo que alumbra."""
import sys, math, numpy as np
import acero as ac, esqueleto as es
from acero import *
from comun_cuerpos import mirar
D = f'{C.TMP}/ballestero_oscuro'; C.os.makedirs(D, exist_ok=True)
ESC = 1.0; KG = 1.38; KC_ = 1.17
SALE = C.os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/ballestero_oscuro.c3d'
YAW = (10, -52); POLO = {'l': (.14, 0, 1), 'r': (-.52, 0, 1)}; PIES = {'l': (.110, .185), 'r': (-.170, -.215)}
PUNO_R, RUMBO, ARRIBA = N_(-.170, 1.080, .115), u_(N_(.26, -.16, .95)), N_(.10, 1.0, .12)              # la ballesta en guardia: dónde la empuña, hacia dónde apunta y hacia dónde le queda el lomo
GUARDA_L = N_(.0, .300, -.022)                                                                         # dónde la sostiene la izquierda, en el sentido de la ballesta
def marco_b(d, up): y = u_(np.asarray(d, float)); z = np.asarray(up, float); z = u_(z - y * (z @ y)); return np.stack([np.cross(y, z), y, z], 1)
GIRO_R, GIRO_L = math.radians(-128), math.radians(-150)                                                # cuánto rueda cada puño alrededor de la caja: hacia dónde quedan los nudillos
def puno_en(A, giro): return cu.empuna(A[:, 1], A[:, 2] * math.cos(giro) + A[:, 0] * math.sin(giro))
def esqueleto():
    """La guardia: de lado, el peso atrás, la ballesta cruzada a la altura del cinto y la cabeza baja mirando por debajo de la capucha."""
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(clavicle_l=1.06, clavicle_r=1.06)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    q = g('pelvis', cu.X_, 4); q = g('pelvis', cu.Y_, -26)
    for b, x, z, y in (('spine_01', 3, 0, 2), ('spine_02', 4, 0, 3), ('spine_03', 7, 0, 4), ('neck_01', 12, 0, 6), ('Head', -21, 2, 11), ('clavicle_l', 0, -3, 0), ('clavicle_r', 0, 3, 0)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r); alto = .104 * ESC; r = N_(0, -.052, -.012)
    for s in 'lr': yaw = YAW[0 if s == 'l' else 1]; q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), N_(PIES[s][0], alto, PIES[s][1]), POLO[s], raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    q = A('upperarm_l', (.50, -.74, .40)); q = A('lowerarm_l', (-.35, .02, .93)); q = A('upperarm_r', (-.58, -.80, -.10)); q = A('lowerarm_r', (.25, .05, .96)); M = marco_b(RUMBO, ARRIBA)
    for l, k, P, gi, po in (('l', 1, PUNO_R + M @ GUARDA_L, GIRO_L, (.75, -.85, -.10)), ('r', -1, PUNO_R, GIRO_R, (-.85, -.80, -.45))): Rq = puno_en(M, gi); q = cu.alcanza(e, q, (f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}'), P - qmat(Rq) @ (N_(k * .0285, .0740, 0) * KG * ESC), po, raiz=r); q = cu.orienta(e, q, f'hand_{l}', Rq, raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base

# ---------------------------------------------------------------- la carne
def marco_k(c, k=1.0): R = c.giro_w('Head'); o = c.w('Head', (0, 1.700, .008)); return (lambda p, s=1: o + (N_(*p) * [s, 1, 1] * KC_ * k * c.e) @ R.T), R, KC_ * k * c.e
def ropa(c):
    """Las mangas anchas del abrigo con sus dobleces y la vuelta del puño, el pantalón, las botas altas."""
    w, m, e = c.w, c.m, c.e; R = c.giro_w('spine_03'); c.huevo(w('spine_03', (0, 1.360, -.004)), N_(.176, .150, .128) * e, R, k=.0, tag=1); c.cap(w('spine_02', (0, 1.26, .0)), w('pelvis', (0, .96, -.006)), .140 * e, .150 * e, k=.05, tag=1)
    for s in (1, -1):
        U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); c.huevo(w('clavicle', (.150, 1.462, -.036), s), N_(.092, .068, .086) * e, c.giro_w('clavicle', s), k=.04, tag=1); c.huevo(m('upperarm', (.006, .08, 0), s), N_(.078, .098, .080) * e, U, k=.04, tag=1); c.cap(m('upperarm', (0, .08, 0), s), m('upperarm', (0, 1, 0), s), .0680 * e, .0640 * e, k=.03, tag=1); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, .70, 0), s), .0640 * e, .0620 * e, k=.03, tag=1)
        for y, r_, t0, a0, a1 in ((.34, .0690, .4, .3, 4.4), (.62, .0670, 2.1, 2.4, 6.4), (.86, .0660, 1.0, -.6, 3.4)): c.tubo([m('upperarm', (r_ * math.cos(t), y + .10 * math.sin(t + t0), r_ * math.sin(t)), s) for t in np.linspace(a0, a1, 13)], np.interp(np.linspace(0, 1, 13), [0, .3, .7, 1], [.004, .0095, .0095, .004]) * e, k=.024, tag=1)
        for y, r_, t0, a0, a1 in ((.16, .0660, 1.3, 1.0, 5.0), (.38, .0630, .2, -1.6, 2.4)): c.tubo([m('lowerarm', (r_ * math.cos(t), y + .10 * math.sin(t + t0), r_ * math.sin(t)), s) for t in np.linspace(a0, a1, 13)], np.interp(np.linspace(0, 1, 13), [0, .3, .7, 1], [.004, .0090, .0090, .004]) * e, k=.024, tag=1)
        c.cap(m('lowerarm', (0, .58, 0), s), m('lowerarm', (0, .88, 0), s), .0700 * e, .0820 * e, k=.004, tag=2); c.huevo(m('lowerarm', (0, 1.06, 0), s), N_(.0660, .0560, .0660) * e, A, k=.004, op=QUITA, tag=4); c.tubo([m('lowerarm', (.0790 * math.cos(t), .885, .0790 * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 19)], .0085 * e, k=.004, tag=2); c.tubo([m('lowerarm', (.0720 * math.cos(t), .60, .0720 * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 17)], .0070 * e, k=.004, tag=2)
        T_, K_ = c.giro_m('thigh', s), c.giro_m('calf', s); c.cap(m('thigh', (.004, .0, 0), s), m('thigh', (0, 1, 0), s), .0900 * e, .0660 * e, k=.05, tag=8); c.cap(m('calf', (0, 0, 0), s), m('calf', (0, .3, 0), s), .0640 * e, .0620 * e, k=.03, tag=8)
        c.cap(m('calf', (0, .16, -.004), s), m('calf', (0, .94, 0), s), .0740 * e, .0540 * e, k=.004, tag=9); c.cap(m('calf', (0, .10, -.004), s), m('calf', (0, .24, -.004), s), .0800 * e, .0760 * e, k=.006, tag=9); [c.tubo([m('calf', (r_ * math.cos(t), y, -.003 + r_ * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 15)], .0075 * e, k=.004, tag=5) for y, r_ in ((.46, .0690), (.74, .0600))]
        B = c.giro_w('foot', s); W = lambda x, y, z: w('foot', (.089 + x, y, z), s); Bo = lambda x, y, z: w('ball', (.089 + x, y, z), s); c.huevo(W(0, .050, -.060), N_(.044, .050, .046) * e, B, k=.02, tag=9); c.cap(W(0, .096, -.026), W(.003, .050, .066), .050 * e, .041 * e, k=.03, tag=9); c.cap(W(.002, .044, .040), Bo(.004, .036, .108), .043 * e, .038 * e, k=.02, tag=9); c.cap(Bo(.003, .032, .10), Bo(.008, .026, .160), .038 * e, .026 * e, k=.02, tag=9); c.cap(W(0, .010, -.066), Bo(.006, .010, .140), .040 * e, .036 * e, k=.004, chata=(B[:, 1], 3.0), tag=6)
def manos(c): [C.mano(c, s, dedos=C.PUNO, g=KG, seca=.5, una=0, gordo=1.16, pulgar=C.PULGAR_P) for s in (1, -1)]
def capucha(c):
    """La capucha honda y la esclavina corta: el borde de adelante cae como un alero y la boca queda en lo oscuro."""
    h, R, e = marco_k(c); w = c.w; H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), N_(*r) * e, R if G is None else R @ G, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], N_(*np.broadcast_to(r, len(P))) * e, **k); R3 = c.giro_w('spine_03')
    H((0, .022, -.014), (.0940, .1040, .1080), k=.0, tag=1); H((0, .040, .044), (.0820, .0800, .0760), k=.045, tag=1); T(((0, .100, .060), (0, .110, .0), (0, .094, -.066), (0, .046, -.116), (0, -.020, -.128)), (.0170, .0230, .0260, .0250, .0200), k=.045, tag=1); T(((0, .080, -.080), (.010, .070, -.140), (.020, .036, -.176)), (.0500, .0300, .0120), k=.05, tag=1)
    H((0, .036, .074), (.0790, .0760, .0560), k=.040, tag=1); H((0, -.040, .052), (.0720, .0640, .0480), k=.040, tag=1); bo = C.curva(np.array([(0, .096, .112), (.036, .086, .117), (.066, .046, .112), (.074, -.010, .101), (.062, -.066, .088), (.030, -.100, .080), (0, -.110, .078)], float), 15); T(bo, .0125, k=.016, tag=1); T(bo, .0125, -1, k=.016, tag=1)                                                                             # el borde
    c.cap(h((0, -.030, -.030)), w('spine_03', (0, 1.520, -.050)), .0920 * e, .1150 * c.e, k=.06, tag=1); c.cap(w('spine_03', (0, 1.560, -.040)), w('spine_03', (0, 1.360, -.020)), .1150 * c.e, .2150 * c.e, k=.05, chata=(R3[:, 2], 1.18), tag=1)
    for s in (1, -1): c.huevo(w('clavicle', (.150, 1.450, -.040), s), N_(.120, .100, .118) * c.e, c.giro_w('clavicle', s), k=.05, tag=1)
    for i, (y, a, b_, g) in enumerate(((1.555, .085, .085, .0150), (1.520, .118, .108, .0170), (1.478, .160, .134, .0170))): c.tubo([w('spine_03', (a * math.sin(t), y - .052 * (.5 + .5 * math.cos(t)) - .02 * i, -.036 + b_ * math.cos(t))) for t in np.linspace(-1.9, 1.9, 15)], g * c.e, k=.030, tag=1)            # los pliegues que caen en U
    for t in np.linspace(-2.7, 2.7, 10): c.tubo([w('spine_03', (a * math.sin(t), y, -.030 + b_ * math.cos(t))) for y, a, b_ in ((1.44, .180, .145), (1.37, .225, .180), (1.250, .258, .212))], N_(.008, .015, .024) * c.e, k=.040, tag=1)
    c.caja(w('spine_03', (0, 1.142, -.02)), N_(.42, .150, .36) * c.e, R3, k=.006, op=QUITA, tag=4); c.huevo(w('spine_03', (0, 1.270, -.026)), N_(.232, .060, .180) * c.e, R3, k=.012, op=QUITA, tag=4)
    H((0, -.008, .078), (.0560, .0760, .0720), k=.006, op=QUITA, tag=4); H((0, -.006, .020), (.0720, .0880, .0860), k=.006, op=QUITA, tag=4)
def mascara(c, tuerto=False):
    """La máscara: cuero hervido cosido por el medio, con la boca cosida también, y dos vidrios redondos. Etiquetas: 1 cuero, 2 latón, 3 hilo, 7 vidrio, 4 lo hondo."""
    h, R, e = marco_k(c); H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), N_(*r) * e, R if G is None else R @ G, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], N_(*np.broadcast_to(r, len(P))) * e, **k)
    H((0, .010, .010), (.0660, .0880, .0700), k=.0, tag=1); H((0, -.034, .032), (.0500, .0560, .0540), k=.03, tag=1); T(((0, .034, .074), (0, -.004, .086), (0, -.026, .0960), (0, -.040, .0900)), (.0095, .0105, .0115, .0100), k=.022, tag=1); T(((.012, .034, .078), (.034, .037, .074), (.054, .026, .054)), (.0090, .0100, .0070), k=.018, tag=1); T(((-.012, .034, .078), (-.034, .037, .074), (-.054, .026, .054)), (.0090, .0100, .0070), k=.018, tag=1)
    for s in (1, -1):
        gr = 1.35 if tuerto and s < 0 else 1.0; o = (.0290, .0060, .0780 + .010 * (gr > 1)); G = f.rot((0, 1, 0), math.radians(14 * s))
        if tuerto and s > 0: T(((.012, .018, .080), (.029, .006, .083), (.048, -.008, .070)), .0045, k=.004, op=QUITA, tag=4); [T(((x - .005, y + .010, z), (x + .005, y - .010, z)), .0028, k=.001, tag=3) for x, y, z in ((.018, .014, .086), (.029, .006, .087), (.041, -.003, .081))]; continue                     # el ojo que le falta: cosido
        H(o, (.0165 * gr, .0165 * gr, .0120), s, k=.003, op=QUITA, tag=4); H((o[0], o[1], o[2] - .006), (.0150 * gr, .0150 * gr, .0090), s, k=.0, tag=7); c.tubo([h(o, s) + R @ G @ (N_(.0170 * gr * math.cos(a), .0170 * gr * math.sin(a), .0010) * e) for a in np.linspace(0, 2 * math.pi, 19)], .0042 * gr * e, k=.001, tag=2)
    T(((0, .080, .052), (0, .050, .074), (0, .034, .0850)), .0030, k=.002, tag=3); T(((0, -.046, .1000), (0, -.066, .0880), (0, -.084, .0700)), .0030, k=.002, tag=3); [T(((-.008, y, z), (.008, y + .002, z)), .0028, k=.001, tag=3) for y, z in ((.072, .061), (.058, .070), (.044, .080), (-.054, .0970), (-.068, .0880))]
    T(((-.040, -.040, .066), (-.020, -.046, .086), (0, -.048, .0960), (.020, -.046, .086), (.040, -.040, .066)), .0038, k=.003, op=QUITA, tag=4); [T(((x, -.038, z), (x * 1.05, -.056, z - .002)), .0030, k=.001, tag=3) for x, z in ((-.034, .0760), (-.020, .0880), (.020, .0880), (.034, .0760))]
def campo_ropa(): esq, base = esqueleto(); c = C.Carne(esq, base, ESC); ropa(c); return c
MASAS = [('ropa', ropa, .0058), ('manos', manos, .0036), ('capucha', capucha, .0048), ('mascara', mascara, .0030), ('mascara_t', lambda c: mascara(c, True), .0030)]
def carne(solo=None):
    esq, base = esqueleto(); O = dict(np.load(f'{D}/carne.npz')) if solo else {}
    for n, fn, h in MASAS:
        if solo and n not in solo: continue
        c = C.Carne(esq, base, ESC); fn(c); V, N, T, tg = c.malla(h); O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'g{n}': tg})
    np.savez(f'{D}/carne.npz', **O); return O

# ---------------------------------------------------------------- el abrigo: un paño que da toda la vuelta, abierto adelante y con el tajo de atrás para montar
PISO = es.PISO; NT = (48, 46); FAJA = .262; TAJO = .52; COLS = (.05, .24, .435, .565, .76, .95)         # FAJA: a qué altura del paño queda el cinto; TAJO: desde dónde se abre atrás; COLS: las hileras de huesos
FILAS = (('spine_03', 1.425, .184, .152, -.006), ('spine_03', 1.330, .194, .164, -.002), ('spine_02', 1.200, .180, .158, -.002), ('pelvis', 1.072, .168, .152, -.006), ('pelvis', .960, .204, .184, -.010), ('pelvis', .760, .258, .244, -.018), ('pelvis', .460, .306, .304, -.022), ('pelvis', .095, .338, .344, -.024))
def tela(cuadros=70):
    c = campo_ropa(); V, T = malla_junta([c], .0100, 15000); campo = campo_junto([c]); nu, nv = NT; F = []
    for b, y, rx, rz, z0 in FILAS: F.append([c.w(b, (rx * math.sin(t), y, z0 + rz * math.cos(t))) for t in 2 * math.pi * (.010 + .980 * np.linspace(0, 1, 21))])
    P, _, _ = C.lamina(F, nu, nv); A = P.reshape(-1, 3); Q2, T2 = C.caras(nu, nv); u, v = (x.ravel() for x in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')); m_ = nu * 3 // 4; print('largo', np.linalg.norm(np.diff(P[m_], axis=0), axis=1).sum().round(3), 'cinto en', np.interp(c.w('pelvis', (-.17, 1.072, 0))[1], P[m_][::-1, 1], np.linspace(1, 0, nv)).round(3))
    M = f.normales_malla(A, T2); M = M * np.sign(np.median(campo(A + M * .01)[0] - campo(A - M * .01)[0])); on = sm(FAJA + .02, FAJA + .30, v); A = A + M * (on * (.006 + .026 * sm(.4, 1, v)) * np.sin(u * 2 * math.pi * 8.5 + .9 * np.sin(v * 5)))[:, None]; A = C.aparta(A, campo, .013); q = (u[Q2].mean(1) - .5) * (nu - 1); Q2 = Q2[~((np.abs(q) < .6) & (v[Q2].mean(1) > TAJO))]
    X = C.suelta(dict(abrigo=dict(V=A, quads=Q2, fijo=np.where((v < 1.6 / (nv - 1)) | (np.abs(v - FAJA) < .75 / (nv - 1)), 1.0, 0), masa=.95, doblez=9.0, tension=34, corte=13, dist=.010, aire=1.1)), [(V, T), PISO], cuadros, [((.16, .04, -1), .55, .35)]); np.savez(f'{D}/tela.npz', abrigo=C.aparta(X['abrigo'], campo, .011))
def grilla(): X = np.load(f'{D}/tela.npz')['abrigo'].reshape(*NT, 3); u, v = np.meshgrid(np.linspace(0, 1, NT[0]), np.linspace(0, 1, NT[1]), indexing='ij'); return np.concatenate([X, u[..., None], v[..., None]], 2)
def abrigo():
    """El paño cortado: el tajo de atrás, el ruedo gastado y dos esquinas mordidas adelante."""
    G = C.afina(grilla(), 2); a, b, _ = G.shape; T = C.caras(a, b)[1]; P = G.reshape(-1, 5); u, v = P[:, 3], P[:, 4]; g = np.minimum(np.minimum(u - .003, .997 - u), .988 - .022 * (.5 + .5 * ondas(u, 9, 341)) - .016 * np.abs(ondas(u, 37, 342)) - v); g = np.where(v > TAJO, np.minimum(g, np.abs(u - .5) - .0112 - .010 * sm(TAJO, 1, v)), g); g = np.minimum(g, (np.hypot(np.minimum(u, 1 - u) * 2.2, (1 - v) * 1.0) - .105 - .012 * ondas(u, 30, 343)) * .6)
    for a_, v0, an in ((.17, .80, .010), (.68, .72, .011)): g = np.minimum(g, np.abs(u - a_ - .012 * ondas(v, 7, int(a_ * 90))) - an * np.clip((v - v0) / .16, -1, 1.3))
    v1, t1, at = C.recorta(P[:, :3], T, g, P[:, 3:]); v1[:, 1] = np.where(v1[:, 1] < .030, .030 - (.030 - v1[:, 1]) * .22, v1[:, 1]); return v1, t1, at[:, 0], at[:, 1]

# ---------------------------------------------------------------- la ballesta, en su propio sentido: Y hacia donde tira, Z arriba, el origen en el puño derecho
NUEZ, LIBRE, PALA_Y, PALA_X, PUNTA_P = .150, .335, .430, .030, N_(.395, .318, .020)                    # la nuez (la cuerda armada), la cuerda suelta, dónde nacen las palas, y la punta de la pala con la ballesta armada
CED = 15.0                                                                                             # grados que se enderezan las palas al soltar
MADERA_B, MADERA_BC = c3(.150, .088, .052), c3(.330, .205, .120)
def pala(s, n=7):
    """Una pala de acero, de la caja a la punta, vencida hacia atrás por la cuerda."""
    q = np.linspace(0, 1, n); P = np.stack([s * (PALA_X + (PUNTA_P[0] - PALA_X) * q), PALA_Y + .012 - (PALA_Y + .012 - PUNTA_P[1]) * q ** 1.7, .020 + 0 * q], 1); t = u_(np.gradient(P, axis=0)); nn = np.stack([-t[:, 1], t[:, 0], 0 * q], 1); a, b = .0165 * (1 - .45 * q), .0270 * (1 - .50 * q); A = [[P[i] + nn[i] * a[i] * x + N_(0, 0, b[i]) * y for x, y in ((1, .5), (1, -.5), (.4, -1), (-.6, -1), (-1, -.5), (-1, .5), (-.6, 1), (.4, 1))] for i in range(n)]; A = np.array(A); A = A if s > 0 else A[:, ::-1]; V, T = C.loft(A); return V, T
def ballesta():
    """La caja, la nuez, el gatillo largo, las ataduras y el estribo. Aparte van las palas, la cuerda y el virote."""
    O = []; mad = lambda V, s=4: mez(MADERA_B, MADERA_BC, .35 + .6 * rn(V, (30, 6, 30), s, 2))
    A = [[(x * w, y, z0 + z * h) for x, z in ((-1, -.6), (-.6, -1), (.6, -1), (1, -.6), (1, .7), (.7, 1), (-.7, 1), (-1, .7))] for y, w, h, z0 in ((-.330, .018, .034, -.018), (-.300, .025, .044, -.016), (-.200, .022, .032, -.006), (-.060, .021, .026, .0), (.040, .023, .027, .0), (.130, .029, .031, .0), (.300, .027, .028, .0), (.430, .029, .028, .0), (.480, .025, .024, .0))]; V, T = C.loft(np.array(A)[:, ::-1]); O.append((V, T, mad(V), (.62, 0, .02, 0), 34))
    V, N, T, _ = C.tubo_malla(np.array([(-.030, NUEZ, .024), (.030, NUEZ, .024)]), .0165, 7); O.append((V, T, HUESO_P * .9, (.45, 0, .1, 0), 40)); V, N, T, _ = C.tubo_malla(np.array([(0, NUEZ - .02, -.026), (0, .02, -.044), (0, -.120, -.060), (0, -.245, -.078)]), N_(.0070, .0080, .0075, .0060), 5); O.append((V, T, ACERO * .8, (.42, .7, 0, 0), 60))
    for y in (PALA_Y - .026, PALA_Y + .004, PALA_Y + .034): V, N, T, _ = C.tubo_malla(np.array([(.034 * math.cos(a), y + .008 * math.sin(2 * a), .004 + .036 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 9)[:-1]]), .0105, 4, abierto=False, punta=False); O.append((V, T, c3(.36, .29, .19), (.85, 0, .02, 0), 60))
    V, N, T, _ = C.tubo_malla(np.array([(-.030, .462, .0), (-.066, .505, .0), (-.074, .560, .0), (-.050, .608, .0), (0, .624, .0), (.050, .608, .0), (.074, .560, .0), (.066, .505, .0), (.030, .462, .0)]), .0098, 5); O.append((V, T, ACERO, (.45, .7, 0, 0), 60)); V, N, T, _ = C.tubo_malla(np.array([(0, y, .034) for y in (.19, .47)]), .0045, 4); O.append((V, T, ACERO_C * .7, (.45, .5, 0, 0), 60)); return O
def virote():
    """El virote: asta corta y gorda, dos plumas de cuero y la punta cuadrada."""
    O = []; V, N, T, _ = C.tubo_malla(np.array([(0, y, .040) for y in (NUEZ + .012, .34, .525)]), .0085, 5); O.append((V, T, c3(.42, .30, .17), (.7, 0, 0, 0), 60)); V, T = C.loft([[(a * r, y, .040 + b * r) for a, b in ((1, 0), (0, 1), (-1, 0), (0, -1))] for y, r in ((.515, .0060), (.535, .0165), (.592, .0012))]); O.append((V, T, ACERO_C * .9, (.38, .75, 0, 0), 24))
    for s in (1, -1): V = np.array([(s * .006, NUEZ + .020, .042), (s * .034, NUEZ + .010, .048), (s * .034, NUEZ + .085, .048), (s * .006, NUEZ + .115, .042)], float); T = np.array([(0, 1, 2), (0, 2, 3), (2, 1, 0), (3, 2, 0)], np.int32); O.append((V, T, c3(.50, .13, .09), (.85, 0, .1, 0), 60))
    return O

# ---------------------------------------------------------------- los huesos y el armado
PALETA = {1: (c3(.128, .118, .100), c3(.330, .306, .258), c3(.040, .036, .031)), 2: (c3(.112, .114, .078), c3(.278, .278, .196), c3(.037, .038, .026)), 3: (c3(.104, .054, .049), c3(.242, .148, .130), c3(.036, .020, .018))}; PIEL_M, PIEL_MC, PIEL_MH = c3(.400, .352, .292), c3(.640, .580, .490), c3(.120, .098, .080); BOLSA, BOLSA_C = c3(.300, .200, .125), c3(.470, .340, .220); LONA_, LONA_C_, LONA_H_ = c3(.170, .155, .135), c3(.290, .268, .232), c3(.062, .056, .049); HILO = c3(.690, .620, .470)
def huesos_completos():
    e, base = esqueleto(); g = lambda M: qnor(cu.qdem(M)); A = marco_b(RUMBO, ARRIBA); e.agrega('arma_r', 'hand_r', PUNO_R, g(A)); e.agrega('cuerda', 'arma_r', PUNO_R + A @ N_(0, NUEZ, .030), g(A)); [e.agrega(n, 'arma_r', PUNO_R + A @ N_(s * PALA_X, PALA_Y + .012, .020), g(A)) for n, s in (('pala_a', 1), ('pala_b', -1))]; e.agrega('virote', 'arma_r', PUNO_R + A @ N_(0, NUEZ, .040), g(A))
    c = C.Carne(e.copia(), base, ESC); h, R, k = marco_k(c); e.agrega('luz_ojo', 'Head', h((-.029, .006, .14)), None); G = grilla()[..., :3]
    for n, u in zip('abcdef', COLS): e.cadena(f'tela_{n}', 'pelvis', np.array([G[int(round(u * (NT[0] - 1))), int(round(v * (NT[1] - 1)))] for v in (FAJA + .04, FAJA + .26, FAJA + .48, .985)]))
    o = c.w('pelvis', (-.175, 1.050, -.060)); e.cadena('tela_carcaj', 'pelvis', np.array([o, o + N_(-.05, -.40, -.05)])); return e
def pinta_encerado(V, N, T, base, claro, hondo, s0, barro=None, w=None):
    """Tela encerada: casi negra, con el doblez gastado más claro y el brillo de lo que está mojado."""
    K, n1, n2, cv = C.manto(V, N, T, base, claro, hondo, s0, 7, .55, .5); ro = sm(.50, .78, cv + .10 * n2); K = mez(K, claro * 1.10, ro * .55); K = mez(K, hondo * 1.2, sm(.05, .5, rn(V, (5, 2, 5), s0 + 6, 3)) * .5); asp = .40 + .20 * sm(-.2, .4, n1) + .12 * ro; b = 0 * n1
    if barro is not None: b = sm(.62, 1.02, barro + .14 * n1 + .10 * n2) * .85; K = mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, n2)), b)
    return np.clip(K, 0, 1), np.stack([asp + (.9 - asp) * b, 0 * b, .04 + 0 * b, 0 * b], 1)
def pinta_cuero(V, N, T, base, claro, hondo, s0): K, n1, n2, cv = C.manto(V, N, T, base, claro, hondo, s0, 9, .6, .6); K = mez(K, claro, sm(.54, .76, cv) * .5); return np.clip(K, 0, 1), np.stack([.56 + .16 * sm(-.2, .4, n1), 0 * n1, .03 + 0 * n1, 0 * n1], 1)
def pesos_abrigo(esq, V, u, v):
    """Arriba del cinto, lo que haga el cuerpo; abajo, seis hileras, tres de cada lado del tajo."""
    nb = len(esq.n); q = v / FAJA; p = np.zeros((len(V), nb)); a, b = sm(.45, .0, q), sm(.70, 1.0, q); p[:, esq.i['spine_03']] = a; p[:, esq.i['pelvis']] = b; p[:, esq.i['spine_02']] = np.clip(1 - a - b, 0, 1); X = p / np.maximum(p.sum(1, keepdims=True), 1e-9)
    u2 = np.where(u < .5, np.minimum(u, COLS[2]), np.maximum(u, COLS[3])); return a_cadenas(esq, V, X, tuple(f'tela_{n}' for n in 'abcdef'), COLS, u2, np.clip((v - FAJA - .04) / (.985 - FAJA - .04), 0, 1), sm(FAJA + .01, FAJA + .14, v))
def carcaj():
    """El carcaj de cuero con sus virotes (en su propio sentido: cuelga del origen hacia -Y)."""
    O = []; V, T = C.loft([[(x * w, y, z * d) for x, z in ((1, .5), (.6, 1), (-.6, 1), (-1, .5), (-1, -.5), (-.6, -1), (.6, -1), (1, -.5))] for y, w, d in ((.045, .078, .048), (.030, .084, .054), (.010, .078, .049), (-.200, .066, .042), (-.370, .056, .036), (-.385, .060, .040), (-.400, .040, .026))]); O.append((V, T, mez(mez(BOLSA * .8, BOLSA_C * .8, sm(-.1, .5, rn(V, 24, 21, 2))), PIEL_MH, sm(.0, -.3, V[:, 1]) * .4), (.55, 0, 0, 0), 40)); r = np.random.default_rng(5)
    for i in range(6): p = N_(-.048 + .019 * i, .03, .018 * (-1) ** i); d = u_(N_(r.normal(0, .06), 1, r.normal(0, .06))); V, N, T, _ = C.tubo_malla(np.array([p, p + d * (.085 + .02 * r.random())]), .0070, 4); O.append((V, T, c3(.42, .30, .17), (.7, 0, 0, 0), 60)); q = p + d * .070; sd = u_(np.cross(d, N_(math.cos(i * 1.3), 0, math.sin(i * 1.3)))); V = np.array([q - d * .045 + sd * .005, q - d * .035 + sd * .028, q + d * .030 + sd * .026, q + d * .040, q - d * .035 - sd * .028, q + d * .030 - sd * .026]); T = np.array([(0, 1, 2), (0, 2, 3), (0, 3, 5), (0, 5, 4)], np.int32); O.append((V, np.concatenate([T, T[:, ::-1]]), (c3(.50, .13, .09) if i % 3 else c3(.60, .56, .46)), (.85, 0, .1, 0), 60))
    return O
def bolsas(c, campo):
    """Lo que cobró por adelantado: tres bolsas de monedas al cinto, una descosida, y el papel lacrado que lo dice."""
    O = []
    for i, (a, y, r) in enumerate(((.62, .985, .050), (1.05, .960, .058), (-.55, .975, .054))):
        k = suelto(); k.huevo((0, -r * .9, 0), (r, r * 1.05, r * .86), k=.0); k.cap((0, -.012, 0), (0, .022, 0), r * .42, r * .30, k=.014); k.tubo([(r * .40 * math.cos(t), .002, r * .40 * math.sin(t)) for t in np.linspace(0, 6.283, 11)], .0060, k=.002, tag=3); V, N, T, tg = k.malla(.0060); V, T, _, tg = C.reduce(V, T, 90, tg[:, None].astype(float) * .02)[:4] if False else (V, T, 0, tg); o = C.pega(c.w('pelvis', (.21 * math.sin(a), y, .19 * math.cos(a)))[None], campo, .030)[0]; O.append((V + o, N, T, tg, i))
    return O
def armar(cuaja=True):
    Z = np.load(f'{D}/carne.npz'); esq = huesos_completos(); nb = len(esq.n); todos = np.arange(nb); post, base = esqueleto(); c = C.Carne(post, base, ESC); L = []; TT, QQ = esq.mundo(); Mm = lambda b: (TT[esq.i[b]], qmat(QQ[esq.i[b]])); cr = campo_ropa(); campo = campo_junto([cr])
    # la ropa: las mangas (con el color del abrigo) y las piernas
    V, N, T, tg = (Z[a + 'ropa'] for a in 'VNTg'); I, W = C.pesos_carne(V, cr, [b for b in cu.NUCLEO if not b.startswith(('hand', 'neck', 'Head'))]); ar = np.isin(tg[T], (1, 2, 4)).sum(1) >= 2; tor = np.isin(I[:, 0], [esq.i[b] for b in ('pelvis', 'spine_01', 'spine_02', 'spine_03')]) & (tg == 1)
    def parte(m_): us = np.unique(T[m_]); mp = np.full(len(V), -1); mp[us] = np.arange(len(us)); return us, mp[T[m_]].astype(np.int32)
    us, t = parte(ar)
    for g, (ba, cl, ho) in PALETA.items():
        K, M = pinta_encerado(V[us], N[us], t, ba, cl, ho, 1210); pu = (tg[us] == 2); K = np.where(pu[:, None], mez(K, cl, .35), K); K = np.where((tg[us] == 4)[:, None], ho * .5, K); L.append(Masa(f'mangas_{g}', V[us], N[us], t, K, M, (I[us], W[us]), C.parte_de(t, I[us], W[us], esq), g, 1, 1080, np.where(tor[us], .16, 1.1), color=.014, liviana=.28))
    us, t = parte(~ar); K, n1, n2, cv = C.manto(V[us], N[us], t, LONA_, LONA_C_, LONA_H_, 1220, 6, .6, .5); Kb, Mb = pinta_cuero(V[us], N[us], t, CUERO * .9, CUERO_C * .8, CUERO_H, 1222); q = tg[us]; K = np.where((q == 9)[:, None], Kb, K); K = np.where((q == 5)[:, None], Kb * .55, K); K = np.where((q == 6)[:, None], CUERO_H * .7, K); M = np.where(np.isin(q, (5, 6, 9))[:, None], Mb, np.tile([.85, 0, .05, 0], (len(us), 1))); b = sm(.35, .75, sm(.26, -.02, V[us][:, 1]) + .55 * n1) * .85; K = mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, n2)), b); L.append(Masa('piernas', V[us], N[us], t, K, M, (I[us], W[us]), C.parte_de(t, I[us], W[us], esq), 0, 1, 860, None, color=.02, liviana=.26))
    V, N, T, tg = (Z[a + 'manos'] for a in 'VNTg'); iz = V[:, 0] > PUNO_R[0] + .09; K, M = pinta_cuero(V, N, T, CUERO * 1.05, CUERO_C, CUERO_H, 1230); L.append(Masa('guantes', V, N, T, K, M, (np.stack([np.where(iz, esq.i['hand_l'], esq.i['hand_r'])] + [0 * iz] * 3, 1), np.tile([1.0, 0, 0, 0], (len(V), 1))), np.where(iz[T[:, 0]], 3, 5), 0, 1, 700, None, color=.014, liviana=.26))
    # la capucha y la máscara
    V, N, T, tg = (Z[a + 'capucha'] for a in 'VNTg'); cc = C.Carne(post, base, ESC); capucha(cc); I, W = C.pesos_carne(V, cc, ['Head', 'neck_01', 'spine_03', 'clavicle_l', 'clavicle_r'])
    for g, (ba, cl, ho) in PALETA.items(): K, M = pinta_encerado(V, N, T, ba, cl, ho, 1240); K = np.where((tg == 4)[:, None], ho * .28, K); M = np.where((tg == 4)[:, None], [.95, 0, 0, 0], M); L.append(Masa(f'capucha_{g}', V, N, T, K, M, (I, W), C.parte_de(T, I, W, esq), g, 1, 1040, np.where(tg == 4, .35, 1.0), color=.014, liviana=.30))
    for n, g in (('mascara', 4), ('mascara_t', 5)):
        V, N, T, tg = (Z[a + n] for a in 'VNTg'); k_ = 1.0 if g == 4 else .62; K, M = pinta_cuero(V, N, T, PIEL_M * k_, PIEL_MC * k_, PIEL_MH, 1250); Kl, Ml = pinta_acero(V, N, T, np.full(len(V), 2), 1252, .1, .2); K = np.where((tg == 2)[:, None], Kl * 1.25, K); M = np.where((tg == 2)[:, None], Ml, M); K = np.where((tg == 3)[:, None], HILO, K); K = np.where((tg == 4)[:, None], PIEL_MH * .35, K); gl = tg == 7; K = np.where(gl[:, None], c3(.44, .52, .52) if g == 4 else c3(1.0, .55, .16), K); M = np.where(gl[:, None], [.10, .85, 0, .035] if g == 4 else [.2, 0, 0, .72], M); L.append(Masa(n, V, N, T, K, M, C.uno(len(V), esq.i['Head']), 1, g, 1, 780, np.where(np.isin(tg, (2, 3, 7)), 2.2, np.where((V - V.mean(0)) @ c.giro_w('Head')[:, 2] < .0, .2, .9)), color=.012, liviana=.40))
    # el abrigo
    v, t, u, x = abrigo(); N = C.normales_de(v, t); N, t = (N, t) if np.median(campo(v + N * .01)[0] - campo(v - N * .01)[0]) > 0 else (-N, t[:, ::-1]); X = C.mejores(pesos_abrigo(esq, v, u, x), todos); rig = np.clip(1.12 - 1.0 * x, .2, 1)
    for g, (ba, cl, ho) in PALETA.items(): K, M = pinta_encerado(v, N, t, ba, cl, ho, 1260, barro=x); K = mez(K, ho, np.exp(-((np.minimum(u, 1 - u) - .020) / .006) ** 2) * .5); L.append(Masa(f'abrigo_{g}', v, N, t, K, M, X, 10, g, rig, 2050, None, color=.010, borde=30.0, liviana=.27))
    # el cinto con su gancho de tensar, la correa cruzada y las presillas del pecho
    Rp = c.giro_w('pelvis'); A = [c.w('pelvis', (.186 * math.sin(a), 1.066 + .006 * math.cos(a), -.006 + .170 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 27)[:-1]]; A = C.pega(np.array(A), campo, .022); v, n, t = C.correa(A, campo(A)[1], (0, 1, 0), .050, .012); Kc, Mc = pinta_cuero(v, n, t, CUERO * .85, CUERO_C * .9, CUERO_H, 1270); L.append(Masa('cinto', v, n, t, Kc, Mc, C.uno(len(v), esq.i['pelvis']), 0, 0, 1, 9999, liviana=.4)); k = suelto(); he = c.w('pelvis', (.012, 1.070, .182)); k.caja((0, 0, .004), (.036, .034, .007), k=.0); k.caja((0, 0, .010), (.020, .019, .012), k=.001, op=QUITA); k.cap((0, -.030, .006), (0, -.085, .014), .0085, .0075, k=.004); k.tubo([(0, -.085, .014), (0, -.106, .024), (0, -.104, .042), (0, -.086, .048)], .0075, k=.003); V, N, T, _ = k.malla(.0042); K, M = pinta_acero(V, N, T, np.full(len(V), 2), 1272, .1, .3); L.append(Masa('hebilla', V @ Rp.T + he, N @ Rp.T, T, K, M, C.uno(len(V), esq.i['pelvis']), 0, 0, 1, 170, None, liviana=.4))
    P = C.pega(C.curva(np.array([c.w('spine_03', q) for q in ((.120, 1.440, .110), (.060, 1.340, .180))] + [c.w('spine_02', (-.030, 1.200, .180)), c.w('pelvis', (-.140, 1.090, .110)), c.w('pelvis', (-.190, 1.060, -.010))]), 18), campo, .024); v, n, t = C.correa(P, campo(P)[1], (.6, .8, 0), .040, .010, cerrada=False); Kc, Mc = pinta_cuero(v, n, t, CUERO, CUERO_C, CUERO_H, 1274); L.append(Masa('correa', v, n, t, Kc, Mc, C.mejores(pesos_abrigo(esq, v, 0 * v[:, 0] + .2, np.interp(v[:, 1], [1.02, 1.40], [FAJA * .98, .02])), todos), 0, 0, 1, 9999, liviana=.4))
    k = suelto(); [k.cap(p + Rp @ N_(-.020, 0, 0), p + Rp @ N_(.020, 0, 0), .0075, .0060, k=.0) for p in (C.pega(np.array([c.w('spine_03' if y > 1.25 else 'spine_02', (.004, y, .19))]), campo, .024)[0] for y in (1.270, 1.205, 1.140))]; V, N, T, _ = k.malla(.0045); L.append(Masa('presillas', V, N, T, HUESO_P * .85, (.5, 0, .05, 0), C.uno(len(V), esq.i['spine_02']), 0, 0, 1, 72, None, liviana=.5))
    # el brazalete, el carcaj, las bolsas
    m = lambda y, r, a: c.m('upperarm', (r * math.cos(a), y, r * math.sin(a)), 1); an = np.linspace(0, 2 * math.pi, 15); B = np.array([[m(y, r, a) for a in an[:-1]] for y, r in ((.44, .0735), (.45, .0790), (.68, .0770), (.69, .0715))]); V, T = C.loft(B); N = C.normales_de(V, T); K = HUESO_P * (1 + .2 * rn(V, 30, 1280, 2))[:, None]; L.append(Masa('brazalete', V, N, T, np.clip(K, 0, 1), (.85, 0, .1, 0), C.uno(len(V), esq.i['upperarm_l']), 2, 6, 1, 9999, liviana=.5)); k = suelto(); o = m(.565, .0790, .12); U = c.giro_m('upperarm', 1); ej = u_(o - m(.565, 0, 0)); y_ = -u_(U[:, 1]); z_ = ej; x_ = np.cross(y_, z_); Q = np.stack([x_, y_, z_], 1); k.tubo([(.023 * math.cos(a), .023 * math.sin(a), 0) for a in np.linspace(0, 6.283, 17)], .0046, k=.0); k.cap((0, -.004, 0), (.002, .012, 0), .0072, .0020, k=.002); V, N, T, _ = k.malla(.0030); L.append(Masa('sello', V @ Q.T + o, N @ Q.T, T, VERDIN * .7, (.8, 0, 0, 0), C.uno(len(V), esq.i['upperarm_l']), 2, 6, 1, 110, None, liviana=.5))
    o, A = Mm('tela_carcaj_1'); y = -A[:, 1]; z = u_(np.cross(N_(0, 0, 1.0), y)); z = u_(N_(-1, 0, -.25) - y * (N_(-1, 0, -.25) @ y)); Q = np.stack([np.cross(y, z), y, z], 1); V, N, T, K, M = C.junta_piezas(carcaj(), o, Q); L.append(Masa('carcaj', V, N, T, K, M, C.uno(len(V), esq.i['tela_carcaj_1']), 0, 0, .3, 9999, liviana=.42))
    for V, N, T, tg, i in bolsas(c, campo): K, M = pinta_cuero(V, N, T, BOLSA, BOLSA_C, CUERO_H, 1290 + i); K = np.where((tg == 3)[:, None], LATON_C, K); L.append(Masa(f'bolsa{i}', V, N, T, K, M, C.uno(len(V), esq.i['pelvis']), 0, 7, 1, 96, None, liviana=.45))
    # la ballesta: la caja, las palas, la cuerda y el virote
    o, A = Mm('arma_r'); V, N, T, K, M = C.junta_piezas(ballesta(), o, A); L.append(Masa('ballesta', V, N, T, K, M, C.uno(len(V), esq.i['arma_r']), 11, 0, 1, 9999, liviana=.45))
    for s, b in ((1, 'pala_a'), (-1, 'pala_b')):
        V, T = pala(s); V, N, T, K, M = C.junta_piezas([(V, T, mez(ACERO * 1.1, ACERO_C, sm(.0, .5, rn(V, 20, 33, 2)) * .5), (.40, .75, 0, 0), 46)], o, A); L.append(Masa(b, V, N, T, K, M, C.uno(len(V), esq.i[b]), 11, 0, 1, 9999, liviana=.45)); q = np.linspace(0, 1, 5); p0, p1 = N_(s * PUNTA_P[0], PUNTA_P[1], .020), N_(0, NUEZ, .030); V, N, T, uv = C.tubo_malla(p0 + (p1 - p0) * q[:, None], .0068, 4); s_ = np.clip(uv[:, 0] / np.linalg.norm(p1 - p0), 0, 1); X = np.zeros((len(V), nb)); X[:, esq.i['cuerda']] = s_; X[:, esq.i[b]] = 1 - s_; L.append(Masa(f'cuerda_{b[-1]}', V @ A.T + o, N @ A.T, T, c3(.62, .55, .40), (.75, 0, .05, 0), C.mejores(X, todos), 11, 0, 1, 9999, liviana=.5))
    V, N, T, K, M = C.junta_piezas(virote(), o, A); L.append(Masa('virote', V, N, T, K, M, C.uno(len(V), esq.i['virote']), 12, 0, 1, 9999, liviana=.6))
    # los cortes
    for p, b, b2, ej, r in ((1, 'neck_01', 'spine_03', (0, 1, 0), .062), (2, 'upperarm_l', 'clavicle_l', None, .058), (3, 'lowerarm_l', 'upperarm_l', None, .050), (4, 'upperarm_r', 'clavicle_r', None, .058), (5, 'lowerarm_r', 'upperarm_r', None, .050), (6, 'thigh_l', 'pelvis', None, .078), (7, 'calf_l', 'thigh_l', None, .058), (8, 'thigh_r', 'pelvis', None, .078), (9, 'calf_r', 'thigh_r', None, .058)):
        x = qmat(QQ[esq.i[b]])[:, 1] if ej is None else N_(*ej); x = -x if ej is None else x
        for hu, sg in ((b2, -1), (b, 1)): V, N, T, co = C.tapa(TT[esq.i[b]], x * sg, r * ESC, .017, p + 20); L.append(Masa(f'tapa{p}', V, N, T, co, (.55, 0, .05, 0), C.uno(len(V), esq.i[hu]), 100 + p, 0, 1, 40, liviana=.6, color=.02))
    if cuaja:
        for m in L: m.cuaja()
        fuera = ('tapa', 'cuerda', 'virote'); viste = lambda gs: [m for m in L if not m.nombre.startswith(fuera) and int(np.max(m.grupo)) in (0, *gs)]; C.oclusion_j(viste((1, 4, 6)))
        for gs, so in (((2, 5, 6), (2, 5)), ((3, 4, 7), (3, 7))): C.oclusion_j(viste(gs), solo=[m.nombre for m in L if int(np.max(m.grupo)) in so and not m.nombre.startswith(fuera)])
    return L, esq
GRUPOS = {1: 'abrigo negro', 2: 'abrigo oliva', 3: 'abrigo vino', 4: 'máscara de dos vidrios', 5: 'máscara del tuerto', 6: 'el brazalete de la abadía', 7: 'las bolsas de lo que cobró'}
VARIANTES = [dict(n='mercenario', grupos=[1, 4, 6], peso=4), dict(n='tuerto', grupos=[2, 5, 6], peso=3), dict(n='cobrador', grupos=[3, 4, 7], peso=2)]
CUELGAN = {**{f'tela_{a}': dict(rigidez=34, peso=1.4, viento=.30, freno=.45, fija=True) for a in 'abcdef'}, 'tela_carcaj': dict(rigidez=40, peso=1.8, viento=0, freno=.35)}
CAD = {**{f'tela_{a}': dict(dureza=.10, freno=2.6, radio=.034, tope=-.02, arrastre=.7) for a in 'abcdef'}, 'tela_carcaj': dict(dureza=.06, freno=1.6, radio=.060, punta=.40, tope=.0)}
CAPS = [('thigh_l', 'calf_l', .096), ('calf_l', 'foot_l', .076), ('thigh_r', 'calf_r', .096), ('calf_r', 'foot_r', .076), ('pelvis', 'spine_01', .165)]
def paso_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)

ALTO, FICHA_ID = 1.9, 'ballestero_oscuro'; ORDEN = ('quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'rodear_l', 'rodear_r', 'retroceder', 'lanzar', 'atacar_1', 'atacar_2', 'recargar', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2')
FICHA = dict(
    talla=1.0, alto=1.82, peso=1.1, grupos=GRUPOS, nota='El ballestero que se quedó en la abadía. Los tiros (lanzar, atacar_1 de pie, atacar_2 rodilla en tierra) terminan con la ballesta armada y cargada. recargar empieza con la cuerda suelta: va después de un tiro solo si hay tiempo (2,8 s).',
    variantes=VARIANTES, luces=dict(luz_ojo=dict(color=[1.7, .72, .18], alcance=3.6, tipo='vidrio', grupo=5, nota='solo el tuerto')),
    acciones=dict(quieto=paso_('quieto', .28), espera=paso_('quieto_2', .3, cada=[8, 18], nota='se limpia los vidrios de la máscara'), alerta=paso_('alerta', .10), lanzar=paso_('lanzar', .08, nota='el tiro largo; el proyectil sale en suelta'),
        atacar=[paso_('atacar_1', .08, prob=3, nota='de pie'), paso_('atacar_2', .08, prob=2, nota='rodilla en tierra')], recargar=paso_('recargar', .12, nota='pisa el estribo y tira con la espalda'), retroceder=paso_('retroceder', .16, nota='hacia atrás sin dejar de apuntar: va hacia adelante en el tiempo, la zancada ya es la del retroceso'),
        herido=dict(frente=paso_('herido_f', .05), espalda=paso_('herido_b', .05)), aturdido=paso_('aturdido', .2), morir=[paso_('morir_1', .1), paso_('morir_2', .1)]),
    marchas=[dict(clip='caminar', hasta=3.8), dict(clip='correr', desde=3.8)], mezclaMarchas=.20)

if __name__ == '__main__':
    import pickle; q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; ar = sys.argv[2:]
    if q == 'carne':
        solo = ar[0].split(',') if ar else None; Z = carne(solo=solo); X = [tuple(Z[a + n] for a in 'VNTg') for n, _, _ in MASAS if n != 'mascara_t']; A = marco_b(RUMBO, ARRIBA); O = ballesta() + virote() + [(*pala(s), ACERO, (.4, .7, 0, 0), 40) for s in (1, -1)]
        V, N, T, K, M = C.junta_piezas(O, PUNO_R, A); X.append((V, N, T, K)); C.crudo(X, f'{D}/carne.png', k=5)
    if q == 'cabeza':
        Z = np.load(f'{D}/carne.npz'); esq, base = esqueleto(); c = C.Carne(esq, base, ESC); h, R, e = marco_k(c); o = h((0, 0, 0)); X = []
        for i, ms in enumerate((('capucha', 'mascara'), ('mascara',), ('mascara_t',))): X += [((Z['V' + n] - o) * 3.0 @ c.giro_w('Head') + N_(1.1 - 1.1 * i, .9, 0), Z['N' + n] @ c.giro_w('Head'), Z['T' + n], Z['g' + n]) for n in ms]
        C.crudo(X, f'{D}/cabeza.png', k=5)
    if q == 'tela':
        if 'ver' not in ar: tela()
        v, t, _, _ = abrigo(); print(len(t)); c = campo_ropa(); V, N, T, tg = c.malla(.008); N1 = C.normales_de(v, t); C.crudo([(V, N, T, tg), (v, N1, t, (.30, .28, .24)), (v - N1 * .002, -N1, t[:, ::-1], (.16, .15, .13))], f'{D}/tela.png', k=5, chico=False)
    if q == 'armar':
        L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L}); print(len(esq.n), 'huesos')
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(*X[:3], X[3], X[4], f'{D}/v_{v["n"]}.png', k=5, tam=(92, 116), pie=(46, 100))
    if q == 'exportar': import ballestero_oscuro_clips as oc; mo = sys.modules['__main__']; oc.exporta(mo, oc.Ballestero, ar[0].split(',') if ar else None)
    if q == 'retrato': L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); v = next(v for v in VARIANTES if v['n'] == (ar[0] if ar else 'mercenario')); m, t = (ar[1] if len(ar) > 1 else 'quieto:0.3').split(':'); X = lector()(SALE); k, r, qq = X.clips[m]; i = min(int(float(t) * k['fps']), k['cuadros'] - 1); C.retrato(L, esq, ar[3] if len(ar) > 3 else f'{D}/retrato.png', v['grupos'], qq[i], r[i], float(ar[2]) if len(ar) > 2 else 28, expo=float(C.os.environ.get('EXPO', .8)))
