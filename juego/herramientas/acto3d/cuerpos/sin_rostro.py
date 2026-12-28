"""El sin rostro: el que le dio la cara al dios. Un óvalo liso de cera blanca con una raja roja de arriba abajo, metido en una capucha altísima que se le vence en la punta; el hábito ceniza violáceo que abajo ya es cera
derretida, los dedos larguísimos y las caras de los otros colgadas del cinto. No tiene pies: flota apenas. Quieto da más miedo que pegando. La raja se le abre como dos puertas cuando grita, y cuando muere se derrite.

    $PY sin_rostro.py carne | armar | exportar [clip,clip] | ver

Grupos: 1 la capucha en punta, 2 la capucha vencida, 3 las caras del cinto, 4 la cara que lleva en la mano, 5 el collar de caras."""
import sys, math, numpy as np
import habitos as h_
from habitos import *
D = f'{C.TMP}/sin_rostro'; os.makedirs(D, exist_ok=True)
ESC, KC, KM = 1.02, 1.25, 1.46
SALE = os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/sin_rostro.c3d'

# ---------------------------------------------------------------- la postura: derecho, los brazos caídos a los lados, como colgado de una percha
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.04, lowerarm_l=1.08, upperarm_r=1.04, lowerarm_r=1.08)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    for b, x, z in (('spine_02', 2, 0), ('spine_03', 4, 0), ('neck_01', 5, 0), ('Head', -8, 0), ('clavicle_l', 4, -9), ('clavicle_r', 4, 9)): q = g(b, X_, x); q = g(b, Z_, z)
    for s, p, Q, co in (('r', (-.300, .905, .175), C.punto_mano((.03, -.96, .26), (.42, .25, .87)), (-1, -.2, -.8)), ('l', (.300, .905, .175), C.punto_mano((-.03, -.96, .26), (-.42, .25, .87)), (1, -.2, -.8))): q = cu.alcanza(e, q, (f'upperarm_{s}', f'lowerarm_{s}', f'hand_{s}'), np.array(p), co); q = cu.orienta(e, q, f'hand_{s}', Q)
    e.q = q; return e, base
def nueva(): return C.Carne(*esqueleto(), ESC)
LARGA = ((13, 2, 12, 10), (4, 4, 14, 10), (-5, 6, 16, 12), (-15, 9, 18, 13), (0, 0, 0))
def manos(c):
    fal = C._FAL
    try: C._FAL = tuple(tuple(x * k for x, k in zip(q, (2.05, 2.15, 2.1))) for q in fal); [C.mano(c, s, LARGA, KM, .5, una=.014, gordo=.94, pulgar=((44, 16), (30, 18), (20, 20))) for s in (1, -1)]; [c.cap(c.m('lowerarm', (0, .28, 0), s), c.m('hand', (0, .06, 0), s), .0235 * c.e, .0250 * c.e, k=.014) for s in (1, -1)]
    finally: C._FAL = fal
def cuerpo(c): talle(c, .98, .94, .92, .92, True, 0)
def brazos(c):
    for s in (1, -1): c.cap(c.m('upperarm', (0, .02, 0), s), c.m('upperarm', (0, .93, 0), s), .0535 * c.e, .0490 * c.e, k=.02)
ALTA = (((0, .104, -.018), .080), ((0, .190, -.030), .058), ((.004, .280, -.046), .038), ((.012, .352, -.082), .021), ((.022, .384, -.128), .010)); VENCIDA = (((0, .092, -.048), .078), ((0, .124, -.124), .056), ((.010, .088, -.196), .040), ((.018, -.030, -.232), .030), ((.018, -.170, -.224), .022), ((.010, -.300, -.196), .012))
BOCA = (.0680, .1100, -.018)
def ovalo(c): h, R, e, H, T = herr(c, KC); H((0, -.018, .040), (.0735, .1190, .0600), k=.01); H((0, .034, .044), (.0600, .0610, .0540), k=.02)
BISAGRA = (.0600, -.018, .036)
CARAS = ((-8, .012, 1.0, 0), (16, .006, .72, 1), (0, .017, 1.25, 2), (-20, .008, .9, 3), (9, .014, .8, 4), (4, .009, 1.1, 5))        # cómo le cayeron las cejas, lo abierto de los ojos, lo largo de la boca y su dado
def ajena(k):
    """La cara de otro: un cascarón delgado, con los agujeros donde veía y donde gritaba. Mirando a +Z, del tamaño de una cara."""
    ce, oj, bo, d = CARAS[k]; c = C.Carne(*esqueleto(), 1.0); H = lambda p, r, s=1, G=None, **q: c.huevo(np.array(p) * [s, 1, 1], r, np.eye(3) if G is None else G, **q); T = lambda P, r, s=1, **q: c.tubo([np.array(p) * [s, 1, 1] for p in P], r, **q); g = lambda a: f.rot((0, 0, 1), math.radians(a)); c.L = []
    H((0, .008, 0), (.066, .080, .036), k=.01); H((0, -.050, .002), (.046, .046, .032), k=.03); T(((0, .022, .034), (0, -.010, .050), (0, -.022, .050)), [.0070, .0085, .0110], k=.012)
    for s in (1, -1): T(((.008, .030, .036), (.030, .032 + ce * .0006, .034), (.052, .022 + ce * .0004, .022)), [.0065, .0080, .0055], s, k=.012); H((.027, .010, .040), (.0150, oj, .035), s, g(ce * s), k=.003, op=QUITA, tag=4)
    H((0, -.050, .036), (.0150 + .004 * (bo < 1), .0170 * bo, .035), k=.004, op=QUITA, tag=4); H((0, .0, -.034), (.062, .078, .046), k=.003, op=QUITA); return c
def carne(h=.0040):
    O = {}
    def guarda_(n, fn, paso, pl=None, c=None):
        c = c or nueva(); fn(c); V, N, T, tg = c.malla(paso)
        if pl: V, N = C.pliega(V, N, T, pl(c))
        O.update({f'V_{n}': V, f'N_{n}': N, f'T_{n}': T, f'g_{n}': tg})
    tr = lambda c: [(c.w('Head', (0, 2.05, -.05)), c.w('spine_03', (0, 1.40, 0)), .20, .0085, .034, .8)]; guarda_('talle', cuerpo, h, tramos_talle); guarda_('brazos', brazos, h, lambda c: [(c.m('upperarm', (0, .02, 0), s), c.m('upperarm', (0, .92, 0), s), .075, .0070, .036, .9) for s in (1, -1)]); guarda_('manos', manos, h * .7); guarda_('alta', lambda c: capucha(c, KC, ALTA, BOCA, .94), h, tr); guarda_('vencida', lambda c: capucha(c, KC, VENCIDA, BOCA, .94), h, tr); guarda_('ovalo', ovalo, h * .5)
    for k in range(6): guarda_(f'ajena{k}', lambda c: None, h * .8, c=ajena(k))
    np.savez(f'{D}/carne.npz', **O)

# ---------------------------------------------------------------- los paños
def bultos(c, esq, campana=True):
    w, T, i = c.w, c.T, c.esq.i; P = lambda b, a, z, r, r2=None: (b, w(b, a), w(b, z), r * ESC, (r2 or r) * ESC); L = [P('spine_01', (-.030, 1.07, -.014), (.030, 1.07, -.014), .108), P('spine_02', (-.04, 1.20, -.014), (.04, 1.20, -.014), .108), P('spine_03', (-.06, 1.34, -.02), (.06, 1.34, -.02), .114)]
    if campana: L += [P('pelvis', (0, .930, -.012), (0, .040, -.020), .134, .190)]
    for l in 'lr': S, E, W = (T[i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand')); L += [(f'upperarm_{l}', S, E, .050, .042), (f'lowerarm_{l}', E, W, .040, .030)]
    return Bulto(esq, L)
def panos():
    c = nueva(); cuerpo(c); campo = campo_de(c); L = [falda_pano(c, campo, 'tela', 1.040, piso=.030, vuelo=.085, cola=.05, largo=.03, n=40, nv=24, cad=6, tablas=7, hondo=.015, forma=2.4)] + [manga_ancha(c, s, .50, .80, .082, .17, radio=.056, nu=24, nv=18) for s in (1, -1)]; return c, campo, asentados(f'{D}/caida.npz', os.path.getmtime(f'{D}/carne.npz'), c, campo_de((lambda k: (cuerpo(k), brazos(k), k)[2])(nueva())), L, bultos(c, c.esq), c.esq, 1.2)
CINTO = ((-24, .97, 0, 1.0), (30, .97, 1, .94), (82, .97, 2, 1.0), (-84, .97, 3, .96), (176, .97, 4, 1.0))        # las caras del cinto: a qué ángulo (0 adelante), a qué altura de la soga, cuál, y su talla
def colgadas(c, campo):
    """De dónde cuelga cada cara y hacia dónde mira."""
    P, d, t = C.cerco(c, campo, 'pelvis', .985, 72, off=.020); O = []
    for a, _, k, ta in CINTO: j = int(round((math.radians(a) % VUELTA) / VUELTA * 72)) % 72; n = u_(d[j] * [1, 0, 1]); O.append((P[j], n, k, ta))
    return O

# ---------------------------------------------------------------- los colores: ceniza violeta, cera y una sola raya roja
HAB, HAB_C, HAB_H = c3(.176, .162, .184), c3(.350, .332, .366), c3(.062, .054, .068); CERA, CERA_C, CERA_H = c3(.570, .528, .455), c3(.745, .712, .640), c3(.330, .275, .240); ROJO, ROJO_H = c3(.560, .020, .035), c3(.190, .008, .020); SOGA, SOGA_H = c3(.420, .350, .250), c3(.160, .125, .095); TONOS = (c3(.560, .440, .360), c3(.480, .400, .380), c3(.600, .500, .400), c3(.430, .350, .360), c3(.620, .540, .450), c3(.500, .380, .320))
def cerea(V, N, T, s0): K, n1, n2, cv = C.manto(V, N, T, CERA, CERA_C, CERA_H, s0, 4, .5, .6); return K, n1

CHORROS = ((-80, .075, .0085), (-52, .165, .0105), (-24, .080, .0095), (-3, .250, .0125), (24, .125, .0100), (50, .205, .0110), (82, .065, .0085))        # la cera que le bajó de la cara: por dónde nace (0 abajo), cuánto corrió y su grueso
def chorreones(c, campo):
    """La cera que le junta la cara con la capucha y por dónde corre cada chorro: [(puntos, gruesos)]."""
    h, R = marco(c, KC); e = KC * c.e; b = np.radians(np.linspace(-112, 112, 15)); O = [(np.array([h((BOCA[0] * 1.03 * math.sin(a), BOCA[2] - BOCA[1] * 1.06 * math.cos(a), .050 + .006 * math.cos(a))) for a in b]), e * (.0065 + .0105 * np.cos(b * .78) + .0016 * np.sin(b * 9)))]
    for i, (g, la, r) in enumerate(CHORROS):
        a = math.radians(g); p = C.pega(h((BOCA[0] * 1.10 * math.sin(a), BOCA[2] - BOCA[1] * 1.13 * math.cos(a), .105))[None], campo, 0, 24)[0]; P = [p]; n = max(5, int(la / .021))
        for k in range(n): p = C.pega((p + [math.sin(a) * .0035 + .0026 * math.sin(k * 1.3 + i * 2), -la / n, .006])[None], campo, .10 * r * e, 12)[0]; P.append(p)
        x = np.linspace(0, 1, n + 1); O.append((np.array(P), r * e * (np.interp(x, [0, .2, .5, .78, .92, 1], [1.35, .95, .72, .70, 1.18, .95]))))
    return O
def charco():
    """La cera derretida: solo se ve cuando nace y cuando muere (el hueso `charco_1` la guarda en nada)."""
    a = np.arange(26) / 26 * VUELTA; R = .56 * (1 + .15 * np.sin(2 * a + .6) + .13 * np.sin(3 * a + 2.1) + .09 * np.sin(5 * a + .4) + .06 * np.sin(9 * a + 1)); ro = np.array([.34, .66, .90, 1.0]); al = np.array([.036, .030, .020, 0]); V = np.concatenate([[[0, .038, 0]], np.stack([np.sin(a)[:, None] * R[:, None] * ro, 0 * a[:, None] + al, np.cos(a)[:, None] * R[:, None] * ro], -1).reshape(-1, 3)]); i, j = np.meshgrid(np.arange(26), np.arange(3), indexing='ij'); k = (i + 1) % 26; q = lambda i, j: 1 + i * 4 + j; T = np.concatenate([np.stack([q(i, j), q(i, j + 1), q(k, j + 1)], -1).reshape(-1, 3), np.stack([q(i, j), q(k, j + 1), q(k, j)], -1).reshape(-1, 3), np.stack([0 * i[:, 0], q(i[:, 0], 0), q(k[:, 0], 0)], -1)]); ro_ = np.r_[0, np.tile(ro, 26)]; G = [(V, T, ro_)]
    for g, d, r in ((25, .74, .055), (98, .66, .040), (155, .80, .060), (214, .70, .045), (290, .82, .050), (335, .70, .035)): b = np.arange(7) / 7 * VUELTA; o = np.array([math.sin(math.radians(g)), 0, math.cos(math.radians(g))]) * d; G.append((np.concatenate([[o + [0, .018, 0]], o + np.stack([np.sin(b) * r, 0 * b, np.cos(b) * r], 1)]), np.stack([0 * b, 1 + np.arange(7), 1 + (np.arange(7) + 1) % 7], 1).astype(int), np.r_[.8, np.ones(7)]))
    V, N, T = C.junta([(v, C.normales_de(v, t), t) for v, t, _ in G]); return V, u_(N * np.sign(N[:, 1:2] + 1e-9) + [0, .6, 0]), T, np.concatenate([r for _, _, r in G])

# ---------------------------------------------------------------- armar
def huesos(c, campo, P):
    esq = esqueleto()[0]; [p.huesos(esq) for p in P]; h = marco(c, KC)[0]; qh = esq.mundo()[1][esq.i['Head']]; [esq.agrega(f'cara_{l}', 'Head', h(BISAGRA, s), qh) for l, s in (('l', 1), ('r', -1))]
    for i, (p, n, k, ta) in enumerate(colgadas(c, campo)): esq.cadena(f'rostro{i}', 'pelvis', np.array([p, p + [0, -.215 * ta, 0]]))
    esq.agrega('capucha_1', 'Head', h((0, .200, -.034)), qh); esq.agrega('charco_1', 'pelvis', [0, 0, 0], [0, 0, 0, 1.0]); return esq
def armar(cuaja=True):
    Z = np.load(f'{D}/carne.npz'); c, campo, P = panos(); fa, ml, mr = P; esq = huesos(c, campo, P); nb = len(esq.n); todos = np.arange(nb); L = []; ge = lambda n: tuple(Z[f'{a}_{n}'] for a in 'VNTg'); loc = lambda V: local(V, c, KC); h, R = marco(c, KC); J = lambda n: c.T[c.esq.i[n]]; E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); cur = lambda fn: (lambda k: (fn(k), k)[1])(nueva()); e = KC * ESC
    def pone(n, V, N, T, K, M, M_, parte=10, grupo=0, rig=1.0, meta=500, **k): L.append(Masa(n, V, N, T, np.clip(K, 0, 1), M, C.mejores(M_, todos) if not isinstance(M_, tuple) else M_, parte, grupo, rig, meta, **k)); return L[-1]
    solo_ = lambda n, h: (lambda M: (M.__setitem__((slice(None), esq.i[h]), 1), M)[1])(np.zeros((n, nb))); tela = lambda V, N, T, B, B_C, B_H, s0, gasto=.6, veta=.55, it=8: C.manto(V, N, T, B, B_C, B_H, s0, it, gasto, veta)
    # el hábito de arriba y las manos de cera
    V, N, T, tg = ge('talle'); IW = C.pesos_carne(V, cur(cuerpo), ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'clavicle_l', 'upperarm_l', 'clavicle_r', 'upperarm_r']); K, n1, n2, cv = tela(V, N, T, HAB, HAB_C, HAB_H, 1500, .7); K[tg == 9] = HAB_H * .5; q = (V - c.w('spine_02', (0, 1.2, 0))) @ c.giro_w('spine_02'); go = sm(.020, .006, np.abs(q[:, 0] + .010 * np.sin(q[:, 1] * 24))) * (q[:, 2] > 0) * sm(-.02, .10, q[:, 1]); K = mez(K, ROJO * .75, go * .9); pone('talle', V, N, T, K, np.stack([.80 - .45 * go, 0 * go, .10 + 0 * go, 0 * go], 1), IW, 0, meta=950, color=.012); piel = (V[::4], IW[0][::4], IW[1][::4])
    V, N, T, tg = ge('brazos'); IW = C.pesos_carne(V, cur(brazos), ['clavicle_l', 'upperarm_l', 'lowerarm_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r']); pone('brazos', V, N, T, tela(V, N, T, HAB, HAB_C, HAB_H, 1503, .7)[0], (.80, 0, .10, 0), IW, np.where(V[T].mean(1)[:, 0] > 0, 2, 4), meta=420, color=.012)
    V, N, T, tg = ge('manos');  K, n1 = cerea(V, N, T, 1505); K = K * .90; K[tg == 5] = CERA_H * .8; pu = np.min([np.where((V[:, 0] > 0) == (l == 'l'), (V - J(f'hand_{l}')) @ E(f'hand_{l}'), 9) for l in 'lr'], 0); K = mez(K, CERA_H, sm(.20, .40, np.where(pu < 5, pu, 0)) * .55); M_ = np.zeros((len(V), nb)); wm = sm(-.045, .012, pu)
    for l, k in (('l', V[:, 0] > 0), ('r', V[:, 0] <= 0)): M_[k, esq.i[f'hand_{l}']] = wm[k]; M_[k, esq.i[f'lowerarm_{l}']] = 1 - wm[k]
    pone('manos', V, N, T, K, (.30, 0, .55, .030), M_, np.where(V[T[:, 0], 0] > 0, 3, 5), meta=1500, color=.012, liviana=.40)
    # las dos capuchas, y la cera que le corre de la cara
    cg = campo_de(cur(lambda k: (cuerpo(k), capucha(k, KC, ALTA, BOCA, .94)))); CH = chorreones(c, cg); raya = np.concatenate([p for p, _ in CH]); from scipy.spatial import cKDTree; raya = cKDTree(raya)
    for n, gr in (('alta', 1), ('vencida', 2)):
        V, N, T, tg = ge(n); p = loc(V); K, n1, n2, cv = tela(V, N, T, HAB, HAB_C, HAB_H, 1510 + gr, .75, .5, 7); K = mez(K, HAB_H * .5, (tg == 4) * 1.0); an = np.arctan2(p[:, 0], p[:, 2] + .06); y = p[:, 1]; rr = np.hypot(p[:, 0] / BOCA[0], (y - BOCA[2]) / BOCA[1]); go = np.maximum(sm(1.24, 1.12, rr), sm(.024, .014, raya.query(V)[0])) * np.where(tg == 4, sm(.74, .82, rr), 1) * (p[:, 2] > .01); K = mez(K, cerea(V, N, T, 1517)[0], go * .95); wh = sm(-.205, -.105, y); wn = (1 - wh) * sm(-.300, -.190, y); cp = C.copia_pesos(V, *piel, nb=nb); cp /= cp.sum(1, keepdims=True); M_ = cp * (1 - wh - wn)[:, None]; pt = sm(.150, .260, y) if gr == 1 else sm(-.130, -.200, p[:, 2]); M_[:, esq.i['Head']] += wh * (1 - pt); M_[:, esq.i['capucha_1']] += wh * pt; M_[:, esq.i['neck_01']] += wn; velas = velas if n == 'vencida' else (V[::3], *(lambda q: (q[0][::3], q[1][::3]))(C.mejores(M_, todos))); pone('capucha_' + n, V, N, T, K, np.stack([.80 - .40 * go, 0 * go, .12 + .3 * go, 0 * go], 1), M_, 1, gr, 1, 1250, color=.011, cuida=np.where(tg == 4, .5, 1.0))
    G = [C.tubo_malla(q, r, 6 if i == 0 else 5)[:3] for i, (q, r) in enumerate(CH)]; V, N, T = C.junta(G); pone('chorros', V, N, T, mez(CERA * .84, CERA_H * .9, sm(.1, .6, rn(V, (30, 8, 30), 1518, 2)) * .5), (.24, 0, .5, .045), C.copia_pesos(V, *velas, nb=nb), 1, 0, 1, 9999, liviana=.22)
    # el óvalo, partido en dos hojas, y lo rojo de adentro
    V, N, T, tg = ge('ovalo'); p = loc(V); K, n1 = cerea(V, N, T, 1520); K = mez(CERA_C, K, .45); ab = np.abs(p[:, 0] + .0022 * np.sin(p[:, 1] * 70)); mi = .0040 + .0090 * np.cos(np.clip((p[:, 1] + .010) / .112, -1, 1) * math.pi / 2) ** .8; raja = sm(mi, mi * .55, ab) * sm(.122, .104, np.abs(p[:, 1] + .010)); go = sm(.0068, .0026, np.minimum(np.abs(p[:, 0] - .011), np.abs(p[:, 0] + .008 - .003 * np.sin(p[:, 1] * 50)))) * sm(-.018, -.034, p[:, 1]) * .85; K = mez(K, ROJO, np.maximum(raja, go)); K = mez(K, ROJO_H, sm(.0034, .0014, ab) * raja); K = mez(K, CERA_H, sm(.054, .071, np.abs(p[:, 0])) * .6); w = sm(.0640, .0370, np.abs(p[:, 0]))
    for l, s in (('l', 1), ('r', -1)): v, t, nn, k_, w_, r_ = C.recorta(V, T, np.minimum(p[:, 0] * s + .0004, (p[:, 2] - .020)), N, K, w, raja); M_ = np.zeros((len(v), nb)); M_[:, esq.i[f'cara_{l}']] = w_[:, 0]; M_[:, esq.i['Head']] = 1 - w_[:, 0]; pone('hoja_' + l, v, u_(nn), t, k_, np.stack([.22 + 0 * r_[:, 0], 0 * r_[:, 0], .5 + 0 * r_[:, 0], np.where(r_[:, 0] > .5, .18, .050)], 1), M_, 1, 0, 1, 330, color=.045)
    G, S = [], []
    for s, l in ((1, 'l'), (-1, 'r')):
        for i in range(9): y = .066 - .0215 * i; r_ = 1 - (abs(y + .018) / .122) ** 2; a_ = h((.0015 * s, y, .040 + .050 * math.sqrt(max(.05, r_)))); b_ = h((.0150 * s, y - .004, .018 + .050 * math.sqrt(max(.05, r_)))); V, N, T, _ = C.tubo_malla(np.stack([a_, (a_ + b_) / 2, b_]), np.array([.0062, .0045, .0008]) * e, 4); G.append((V, N, T)); S.append(solo_(len(V), f'cara_{l}'))
    V, N, T = C.junta(G); pone('dientes', V, N, T, c3(.86, .80, .64), (.3, 0, .1, .03), np.concatenate(S), 1, 0, 1, 9999, liviana=.2); bo = np.array([h((.0600 * math.sin(x), -.018 + .1000 * math.cos(x), .034)) for x in np.linspace(0, VUELTA, 19)[:-1]]); V, N, T, w = cuenco(bo, .033 * e, R[:, 2], 3); pone('adentro', V, N, T, mez(c3(.80, .06, .04), c3(.05, .004, .008), sm(.45, 1.0, w)), np.stack([.35 + 0 * w, 0 * w, 0 * w, .30 * sm(.95, .3, w)], 1), solo_(len(V), 'Head'), 1, 0, 1, 9999, liviana=.6)
    # la falda que se derrite y las mangas
    F, U, Wv, _, _ = fina(fa, 3); go = np.abs(np.sin(U * VUELTA * 8.5 + 1.5 * np.sin(U * VUELTA * 3))) ** .6; g = .905 + .085 * go - Wv; V, T, A = corta(F, g, np.stack([U, Wv, go], -1)); N, T = afuera(V, T, campo); K, n1, n2, cv = tela(V, N, T, HAB, HAB_C, HAB_H, 1530, .7, .55, 9); ce = sm(.78, .93, A[:, 1] + .15 * A[:, 2] - .08 + .05 * n1); K = mez(K, mez(cerea(V, N, T, 1533)[0] * .74, HAB_H, sm(.0, .5, rn(V, (9, 3, 9), 1535, 2)) * .5), ce * .92); pone('falda', V, N, T, K, np.stack([.82 - .50 * ce, 0 * ce, .10 + .4 * ce, .022 * ce], 1), fa.pesos(A[:, 0], A[:, 1], esq), 10, 0, np.clip(1 - .75 * A[:, 1], .2, 1), 1750, color=.010, borde=30.0)
    for p in (ml, mr): F, U, Wv, _, _ = fina(p, 3); go = np.abs(np.sin(U * VUELTA * 4.5 + 1)) ** .6; V, T, A = corta(F, .89 + .09 * go - Wv, np.stack([U, Wv, go], -1)); s = 1 if p.nombre[-1] == 'l' else -1; N, T = afuera(V, T, campo_de(cur(lambda k: C.brazo_seco(k, s, 1.0)))); K, n1, n2, cv = tela(V, N, T, HAB, HAB_C, HAB_H, 1540, .7, .5, 7); ce = sm(.76, .92, A[:, 1] + .10 * A[:, 2] - .05); K = mez(K, cerea(V, N, T, 1543)[0], ce * .95); pone(p.nombre, V, N, T, K, np.stack([.82 - .5 * ce, 0 * ce, .10 + .4 * ce, .02 * ce], 1), p.pesos(A[:, 0], A[:, 1], esq), 10, 0, np.clip(1 - .7 * A[:, 1], .2, 1), 430, color=.010, borde=30.0); bo = en_pano(p, np.linspace(0, 1, 15)[:-1], np.full(14, .86)); l = p.nombre[-1]; V, N, T, w = cuenco(bo, .12, u_(J(f'hand_{l}') - J(f'lowerarm_{l}')), 2); pone('hondo_' + l, V, N, T, HAB_H * .35, (.95, 0, 0, 0), p.pesos(np.tile(np.linspace(0, 1, 15)[:-1], 3), .86 - .35 * w, esq), 10, 0, .8, 9999, liviana=.5)
    # las caras de los otros
    def pon_cara(n, k, o, Rk, ta, M_, gr, meta=150, sube=0): V, N, T, tg = ge(f'ajena{k}'); K = C.manto(V, N, T, TONOS[k], TONOS[k] * 1.32, TONOS[k] * .45, 1550 + 4 * k, 4, .7, .6)[0]; K[tg == 4] = c3(.03, .015, .02); da = np.min([np.hypot((np.abs(V[:, 0]) - .027) / .020, (V[:, 1] - .010) / .017), np.hypot(V[:, 0] / .022, (V[:, 1] + .050) / .026)], 0); K = mez(K, TONOS[k] * .30, sm(1.45, .95, da) * .85); K = mez(K, ROJO_H, sm(.060, .085, np.hypot(V[:, 0], V[:, 1] * .82)) * .75); return pone(n, V @ Rk.T * ta + o, N @ Rk.T, T, K, (.45, 0, .3, .006), M_(len(V)), 10, gr, 1, meta, color=.03, liviana=.33)
    G = [C.tubo_malla(C.cerco(c, campo, 'pelvis', .990, 48, off=.018)[0], .0135, 6, .12, 110, abierto=False)[:3]]; S = [solo_(len(G[0][0]), 'pelvis') * .6 + solo_(len(G[0][0]), 'spine_01') * .4]
    for i, (o, n, k, ta) in enumerate(colgadas(c, campo)):
        n2 = u_(n + [0, .30, 0]); x = u_(np.cross([0, 1.0, 0], n2)); Rk = np.stack([x, np.cross(n2, x), n2], 1); ta = ta * 1.06; pon_cara(f'rostro{i}', k, o + n * .022 + [0, -.140, 0], Rk, ta, lambda m, i=i: solo_(m, f'rostro{i}_1'), 3)
        for s in (1, -1): q = np.stack([o + n * .006 + [0, .004, 0], o + n * .020 + [0, -.030, 0] + x * .022 * s, o + n * .026 + [0, -.078, 0] + x * .050 * s]); V, N, T, _ = C.tubo_malla(q, .0062, 4); G.append((V, N, T)); S.append(solo_(len(V), f'rostro{i}_1'))
    n0 = len(G[0][0]); V, N, T = C.junta(G[:1]); pone('soga', V, N, T, mez(SOGA, SOGA_H, sm(-.1, .5, rn(V, 24, 1570, 2)) * .8), (.85, 0, 0, 0), S[0], 10, 0, 1, 260); V, N, T = C.junta(G[1:]); pone('cordeles', V, N, T, SOGA * .8, (.85, 0, 0, 0), np.concatenate(S[1:]), 10, 3, 1, 9999, liviana=.25)
    for i, (a_, y_, k, ta) in enumerate(((-38, 1.418, 5, .80), (0, 1.392, 2, .88), (38, 1.418, 0, .80), (88, 1.440, 3, .80), (-88, 1.440, 1, .80), (150, 1.420, 4, .80), (-150, 1.420, 0, .80))):
        d_ = c.giro_w('spine_03') @ np.array([math.sin(math.radians(a_)), 0, math.cos(math.radians(a_))]); o = c.w('spine_03', (0, y_, -.01)) + d_ * .30; o = C.pega(o[None], cg, .006, 40)[0]; n = cg(o[None])[1][0]; n = u_(n * [1, .55, 1]); x = u_(np.cross([0, 1.0, 0], n)); Rk = np.stack([x, np.cross(n, x), n], 1); w_ = C.copia_pesos((o - n * .02)[None], *piel, nb=nb)[0]; pon_cara(f'collar{i}', k, o - np.cross(n, x) * .030, Rk, ta, lambda m, w_=w_: np.tile(w_, (m, 1)), 5, 135)
    i = c.esq.i['hand_l']; de = qmat(c.Q[i]) @ np.array([0, 1.0, 0]); o = c.T[i] + de * .235; n = u_([.10, .10, 1.0]); x = u_(np.cross([0, 1.0, 0], n)); Rk = np.stack([x, np.cross(n, x), n], 1); pon_cara('en_mano', 4, o + n * .042, Rk, 1.22, lambda m: solo_(m, 'hand_l'), 4, 220)
    V, N, T, w = charco(); K, n1 = cerea(V, N, T, 1580); K = mez(K, HAB * .9, sm(.62, .20, w + .12 * n1) * .75); K = mez(K, ROJO * .8, sm(.18, .30, rn(V, 7, 1583, 2)) * sm(.9, .5, w) * .6); K = mez(K, CERA_H, sm(.86, 1.0, w) * .6); pone('charco', V, N, T, K * .82, (.20, 0, .3, .02), solo_(len(V), 'charco_1'), 10, 0, 1, 9999, liviana=.6)
    if cuaja:
        for m in L: m.cuaja()
        no = lambda m: m.nombre in ('adentro', 'charco'); viste = lambda gs: [m for m in L if not no(m) and int(m.grupo[0]) in (0, *gs)]; de = lambda *g: [m.nombre for m in L if int(m.grupo[0]) in g and not no(m)]; C.oclusion_j(viste((1, 3))); C.oclusion_j(viste((2, 5)), solo=de(2, 5)); C.oclusion_j(viste((1, 4)), solo=de(4))
    return L, esq, P
GRUPOS = {1: 'la capucha en punta', 2: 'la capucha vencida', 3: 'las caras del cinto', 4: 'la cara que lleva en la mano', 5: 'el collar de caras'}
VARIANTES = [dict(n='caras', grupos=[1, 3], peso=4), dict(n='collar', grupos=[2, 5], peso=3), dict(n='probador', grupos=[1, 3, 4], peso=3)]


# ---------------------------------------------------------------- los movimientos: casi no se mueve. Flota derecho, como si lo llevaran colgado, y de golpe hace una sola cosa
CR, CL = (-1, -.2, -.8), (1, -.2, -.8)
def clips(esq, base, solo=None):
    c, campo, P = panos(); A = Actua(esq, base, ESC, P, bultos(c, esq)); vacio = bultos(c, esq, False); quiero = lambda *n: solo is None or any(x in solo for x in n); H = VUELTA; o_, g_ = onda, golpes; PM = C.punto_mano; HR, HL, QR, QL = A.HR, A.HL, A.QR, A.QL; S1, S2, S3 = 'spine_01', 'spine_02', 'spine_03'; O = A.O; T0, Q0 = esq.mundo(); alto = T0[esq.i['pelvis'], 1]; ro_ = {f'rostro{i}': dict(n=1, dureza=.004, freno=1.0, radio=.030, punta=.215 * CINTO[i][3], pesa=1.0, vmax=5.0) for i in range(5)}
    cono = [(esq.n[b], esq.n[b], .150, A.bulto.a[k], A.bulto.b[k]) for k, b in enumerate(A.bulto.h) if esq.n[b] == 'pelvis']
    def fin(m, n, bucle=False, vel=(0, 0, 0), pistas=None, cera=None, sale=False, **q):
        """`cera`: cuánto se ve el charco (nada en casi todos los clips). `sale`: viene de abajo del piso, que no le empuje la ropa."""
        pis = dict(pistas or {}); ce = np.zeros(m.n) if cera is None else np.asarray(cera, float) + 0 * m.t
        if cera is not None: lleva_a(m, pis, 'charco_1', [0, 0, 0])
        pis.setdefault('charco_1', {})['e'] = np.stack([ce, np.clip(ce * 3, 0, 1), ce], 1)
        if sale: q['piso'] = -9.0
        cu.cuelga(m, ro_, cono, bucle, vel=float(np.linalg.norm(vel)) * .3, **(dict(piso=-9.0) if sale else {})); return A.viste(m, n, bucle, vel=vel, arrastra=.35, pistas=pis, **q)
    der = lambda m, K, t, w=1.0, codo=CR: A.mano(m, 'r', t, K, codo, w); izq = lambda m, K, t, w=1.0, codo=CL: A.mano(m, 'l', t, K, codo, w)
    def mueve(m, l, d, g=0.0, eje=X_): T, q = m.mundo(); i = esq.i[f'hand_{l}']; m.mano(l, T[:, i] + np.stack(np.broadcast_arrays(*[np.asarray(x, float) + 0 * m.t for x in d]), -1), CL if l == 'l' else CR); return m.orienta(f'hand_{l}', qmul(qeje(eje, np.asarray(g, float) * GRADO + 0 * m.t), q[:, i]))
    def abre(m, a): m.tuerce('cara_l', Y_, 62 * np.asarray(a)); return m.tuerce('cara_r', Y_, -62 * np.asarray(a))                                   # las dos hojas de la cara
    def ladea(m, z, x=0.0, y=0.0):
        z, x = np.broadcast_to(np.asarray(z, float), (m.n,)), np.broadcast_to(np.asarray(x, float), (m.n,)); m.gira('pelvis', Y_, y); m.gira('pelvis', Z_, z); m.gira('pelvis', X_, x); return m.corre(-np.sin(z * GRADO) * alto, (np.cos(z * GRADO) * np.cos(x * GRADO) - 1) * alto, np.sin(x * GRADO) * alto)
    if quiero('quieto'):                                                                               # inmóvil. Solo ladea la cabeza, muy despacio, como quien trata de entenderte
        T = 6.0; m = A.mov(T, 12); t = m.t; a = o_(t, (.5, 0), (2.0, 1), (3.1, 1), (4.6, -.55), (5.2, -.55), (5.95, 0)); m.corre(0, .010 * np.sin(H * t / T), 0); m.gira('Head', Z_, 21 * a); m.gira('neck_01', Z_, 5 * a); m.gira('Head', Y_, 5 * a); m.gira('capucha_1', Z_, -8 * o_(t, (.9, 0), (2.5, 1), (3.5, 1), (5.0, -.5), (5.95, 0))); mueve(m, 'r', (0, .006 * np.sin(H * t / T), 0), 7 * o_(t, (3.2, 0), (3.5, 1), (3.8, 0))); fin(m, 'quieto', True)
    if quiero('quieto_2'):                                                                             # se prueba la cara de otro: se la pone encima del óvalo, ladea la cabeza a un lado y al otro, y la baja. No era esa
        T = 4.6; m = A.mov(T, 14); t = m.t; a = o_(t, (.15, 0), (1.20, 1), (2.95, 1), (4.15, 0)); m.gira('Head', Z_, 17 * o_(t, (1.35, 0), (1.75, 1), (2.15, 1), (2.60, -.85), (3.05, -.85), (4.0, 0))); m.gira('Head', X_, 6 * a); h = marco(c, KC)[0]; dm = A.lugar(m, 'Head', h((0, -.022, .100)) + [.004, .222, -.052]); m.mano('l', dm, (1, .05, .25), a); m.orienta('hand_l', A.giro(m, 'Head', QL), a); izq(m, [(0, HL, QL), (1, HL, QL)], 0 * t, 0.0); fin(m, 'quieto_2', ev=dict(prueba=1.20))
    if quiero('rezar', 'rezar_sale'):                                                                  # no se hinca: se encoge y se tapa el óvalo con los dedos, como quien juega a no estar. Al salir los abre como una cortina
        T = 4.8; m = A.mov(T, 12); t = m.t; T = m.dur; f1, f2 = np.sin(H * t / T), np.sin(H * 2 * t / T); ladea(m, 2.5 * f1, 3 + 1.0 * f2); A.dobla(m, 1, (S2, X_, 7), (S3, X_, 9 + 1.5 * f2), ('neck_01', X_, 7), ('Head', X_, 11 + 3 * f2)); m.gira('Head', Z_, 7 * np.sin(H * t / T - .7)); h = marco(c, KC)[0]
        for l, s in (('l', 1), ('r', -1)): m.mano(l, A.lugar(m, 'Head', h((.040 * s, -.215, .150))), (s, -.8, .1)); m.orienta(f'hand_{l}', A.giro(m, 'Head', PM((-.10 * s, .985, -.10), (-.25 * s, .05, -.97))))
        fin(m, 'rezar', True)
    if quiero('rezar_sale') and 'rezar' in O:
        m = cu.quieto_en(esq, 30, 24.0); t = m.t; w = o_(t, (.42, 0), (1.10, 1)); m = cu.entre(esq, cu.postura(O['rezar']), (esq.q, np.zeros(3)), w, 24.0); a = o_(t, (0, 0), (.22, 1, 'a'), (.62, 1), (1.12, 0)); m.gira('Head', X_, -20 * o_(t, (.10, 0), (.24, 1, 'a'), (.60, .7), (1.1, 0))); m.gira('Head', Z_, g_(t, (0, 0), (.30, 20), (.80, 0), d=.10)); abre(m, .35 * a); T1, q1 = m.mundo()
        for l, s in (('l', 1), ('r', -1)): i = esq.i[f'hand_{l}']; m.mano(l, T1[:, i] + np.outer(a, [.15 * s, -.02, .05]), (s, -.6, 0)); m.orienta(f'hand_{l}', qmul(qeje(Z_, -48 * s * a * GRADO), q1[:, i]))
        fin(m, 'rezar_sale', previa=.4, quieta=.4)
    if quiero('alerta'):                                                                               # la cabeza se le quiebra de lado, crece un palmo, y la raja se asoma
        m = A.mov(1.10, 24); t = m.t; k = g_(t, (0, 0), (.04, 26), (.20, 44), (.72, 0), d=.11); a = o_(t, (.20, 0), (.46, 1, 'a'), (.80, .9), (1.10, 0)); m.gira('Head', Z_, k); m.gira('neck_01', Z_, .25 * k); m.corre(0, .085 * a, -.02 * a); A.dobla(m, a, (S2, X_, -4), (S3, X_, -5)); abre(m, .22 * a); mueve(m, 'r', (-.05 * a, .12 * a, .06 * a), -16 * a); mueve(m, 'l', (.05 * a, .12 * a, .06 * a), -16 * a); fin(m, 'alerta', ev=dict(grito=.24))
    for n, T, zc, fps, lat, inc in (('caminar', 2.4, 5.2, 14, 0, 3), ('correr', 1.4, 5.8, 20, 0, 14), ('rodear_l', 2.0, 3.8, 14, 1, 0), ('rodear_r', 2.0, 3.8, 14, -1, 0)):      # flota: ni un paso. Los dedos y las caras se le quedan atrás
        if not quiero(n): continue
        m = A.mov(T, fps); T = m.dur; t = m.t; u = t / T; v = zc / 2.19 / T; f1, f2 = np.sin(H * u), np.sin(H * 2 * u); ladea(m, 1.6 * f1 - 5 * lat, inc + .8 * f2, 0); m.corre(0, .016 * f1 + .006 * f2, 0); A.dobla(m, 1, (S3, X_, .25 * inc), ('neck_01', X_, -.30 * inc), ('Head', X_, -.55 * inc), ('Head', Z_, 4 * np.sin(H * u - .8) + 3 * lat)); m.gira('capucha_1', X_, -.8 * inc + 3 * np.sin(H * u - 1)); m.gira('capucha_1', Z_, 5 * lat); k = inc / 14; mueve(m, 'r', (.03 * lat * -1, .05 * k + .010 * f2, -.16 * k - .05 * (lat == 0) * (1 - k) + .012 * f1), 34 * k + 12 * (lat == 0) * (1 - k) + 4 * np.sin(H * u - .6)); mueve(m, 'l', (.03 * lat * -1, .05 * k + .010 * f2, -.16 * k - .05 * (lat == 0) * (1 - k) + .012 * f1), 34 * k + 12 * (lat == 0) * (1 - k) + 4 * np.sin(H * u - 1.2)); abre(m, .10 * k); m.zancada = zc; fin(m, n, True, vel=(v * lat, 0, v * (lat == 0)))
    if quiero('atacar_1'):                                                                             # el brazo sube solo, sin que el cuerpo se entere, y baja como un látigo de cinco puntas
        m = A.mov(1.15, 30); t = m.t; a = o_(t, (0, 0), (.36, 1), (.42, 1.03), (.54, 0, 'g')); b = o_(t, (.40, 0), (.55, 1, 'g'), (.78, .92), (1.15, 0)); ladea(m, 3 * a - 3 * b, -2 * a + 6 * b, -8 * a + 20 * b); A.dobla(m, a, (S3, Y_, -10), ('Head', Y_, 14), ('Head', Z_, -14)); A.dobla(m, b, (S2, X_, 6), (S3, X_, 7), (S3, Y_, 14), ('Head', Y_, -22), ('Head', X_, -10)); abre(m, .30 * b); der(m, [(0, HR, QR), (.5, (-.520, 1.250, .140), PM((-.30, .20, .93), (.70, .70, .10))), (1, (-.340, 1.740, .020), PM((-.16, .97, -.16), (.80, .20, .55))), (1.5, (-.220, 1.560, .420), PM((.06, .55, .83), (.92, .20, -.20))), (2, (.020, 1.120, .500), PM((.34, -.42, .84), (.90, .20, -.30))), (2.5, (.180, .880, .320), PM((.52, -.84, .15), (.72, .35, -.55))), (3.5, HR, QR)], o_(t, (0, 0), (.34, 1), (.42, 1.04), (.55, 2, 'g'), (.70, 2.5, 'a'), (1.15, 3.5)), codo=(-1, .2, -.4)); mueve(m, 'l', (.04 * b, .03 * a, -.10 * b), 10 * b); fin(m, 'atacar_1', ev=dict(golpe=.53))
    if quiero('atacar_2'):                                                                             # las dos manos te buscan la cara: se cierran despacio, y tiran
        m = A.mov(1.30, 30); t = m.t; a = o_(t, (0, 0), (.38, 1), (.46, 1), (.58, 0, 'g')); b = o_(t, (.44, 0), (.59, 1, 'g'), (.74, 1), (1.30, 0)); ti = o_(t, (.70, 0), (.80, 1, 'a'), (.96, .8), (1.28, 0)); ladea(m, 0, -3 * a + 9 * b - 11 * ti); A.dobla(m, a, (S3, X_, -4), ('Head', X_, 5)); A.dobla(m, b, (S2, X_, 5), (S3, X_, 5), ('neck_01', X_, 5), ('Head', X_, -16)); A.dobla(m, ti, (S2, X_, -6), (S3, X_, -7), ('Head', X_, 8), ('Head', Z_, 13)); abre(m, .10 * a + .55 * b); s_ = o_(t, (0, 0), (.38, 1), (.46, 1.05), (.59, 2, 'g'), (.72, 2.05), (.82, 2.6, 'a'), (1.30, 3.6))
        for fn, s, h0, q0 in ((izq, 1, HL, QL), (der, -1, HR, QR)): fn(m, [(0, h0, q0), (1, (.560 * s, 1.420, .280), PM((.22 * s, .50, .84), (-.40 * s, .82, -.40))), (1.5, (.360 * s, 1.480, .440), PM((-.10 * s, .42, .90), (-.30 * s, .86, -.40))), (2, (.125 * s, 1.440, .470), PM((-.34 * s, .36, .87), (-.20 * s, .90, -.36))), (2.6, (.100 * s, 1.400, .300), PM((-.45 * s, .50, .74), (-.20 * s, .84, -.48))), (3.6, h0, q0)], s_, codo=(s, -.1, -.3))
        fin(m, 'atacar_2', ev=dict(golpe=.58, tira=.76))
    def grita(m, t):
        r = o_(t, (0, 0), (.16, 1), (.24, 0)); a = o_(t, (.14, 0), (.34, 1, 'a'), (.94, 1), (1.12, 0)); te = np.sin(H * 13 * t) * o_(t, (.24, 0), (.36, 1), (.90, .9), (1.02, 0)); ladea(m, 0, 3 * r - 4 * a); m.corre(0, -.03 * r + .07 * a, 0); A.dobla(m, r, ('Head', X_, 14)); A.dobla(m, a, (S2, X_, -4), (S3, X_, -5), ('neck_01', X_, 6), ('Head', X_, -14)); m.gira('Head', Y_, 1.8 * te); m.gira('Head', Z_, 1.4 * te); m.gira('capucha_1', X_, -14 * a + 3 * te); abre(m, a * (1 + .06 * te))
        for fn, s, h0, q0 in ((izq, 1, HL, QL), (der, -1, HR, QR)): fn(m, [(0, h0, q0), (1, h0 + [.20 * s, .12, .06], PM((.42 * s, -.62, .66), (-.55 * s, .50, .66)))], a, codo=(s, -.2, -.6)); 
        mueve(m, 'l', (.006 * te, 0, 0), 5 * te); mueve(m, 'r', (.006 * te, 0, 0), 5 * te)
    for n in ('gritar', 'lanzar'):                                                                     # la raja se le abre de arriba abajo, como dos puertas, y de adentro sale el grito
        if quiero(n): m = A.mov(1.15, 26); grita(m, m.t); fin(m, n, ev=dict(abre=.30, calla=.96, suelta=1.09))
    for n, sg in (('herido_f', -1), ('herido_b', 1)):                                                  # se mece entero, como algo que cuelga
        if not quiero(n): continue
        m = A.mov(.48, 28); t = m.t; a = o_(t, (0, 0), (.09, 1, 'a'), (.22, .3), (.32, -.25), (.48, 0)); b = o_(t, (.03, 0), (.15, 1, 'a'), (.30, .2), (.48, 0)); ladea(m, 0, 8 * sg * a); A.dobla(m, sg, (S2, X_, 6 * a), (S3, X_, 6 * b), ('Head', X_, 12 * b)); m.gira('Head', Z_, 15 * b); m.gira('capucha_1', X_, -16 * sg * b); abre(m, .25 * b); mueve(m, 'l', (.05 * b, .05 * b, -.12 * sg * b), 14 * sg * b); mueve(m, 'r', (-.05 * b, .05 * b, -.12 * sg * b), 14 * sg * b); fin(m, n)
    if quiero('aturdido'):
        T = 2.4; m = A.mov(T, 14); t = m.t; T = m.dur; u = t / T; c_, s_ = np.cos(H * u), np.sin(H * u); ladea(m, 6 * c_, 5 * s_, 10 * s_); A.dobla(m, 1, ('neck_01', Z_, 6 * np.cos(H * (u - .15))), ('Head', Z_, 22 * np.cos(H * (u - .22))), ('Head', X_, 8 + 12 * np.sin(H * (u - .22)))); m.gira('capucha_1', Z_, 14 * np.cos(H * (u - .32))); abre(m, .12 + .08 * s_); mueve(m, 'l', (.04 * np.cos(H * (u - .3)), 0, .04 * s_), 10 * s_); mueve(m, 'r', (.04 * np.cos(H * (u - .3)), 0, .04 * s_), 10 * s_); fin(m, 'aturdido', True)
    def derrite(m, w):
        """La cera que cede: lo de abajo primero. `w`: cuánto se derritió (por cuadro)."""
        E = np.ones((m.n, len(esq.n), 3)); w = np.asarray(w, float)
        for n, k, an in (('pelvis', .22, 1.35), (S1, .18, 1.30), (S2, .20, 1.20), (S3, .30, 1.12), ('neck_01', .40, 1.0)): i = esq.i[n]; ej = np.abs(qmat(Q0[i]).T @ np.array([0, 1.0, 0])); E[:, i] = 1 + w[:, None] * ((k - 1) * (ej > .7) + (an - 1) * (ej <= .7))
        return pistas_de(esq, E)
    if quiero('surgir'):                                                                               # la cera brota, y del charco lo sacan por la nuca, a tirones, colgando como un trapo. Ya arriba, la cabeza se le endereza de un golpe
        T = 2.0; m = A.mov(T, 24); t = m.t; su = o_(t, (.20, 0), (.62, .50), (.74, .47), (1.10, .93), (1.20, .91), (1.44, 1.03), (1.62, 1), (T, 1)); fl = 1 - o_(t, (1.46, 0), (1.62, 1, 'a'), (T, 1)); me = np.sin(H * 1.15 * (t - .2)) * o_(t, (.2, 0), (.6, 1), (1.3, .7), (1.7, 0)); nu = 1.62 - alto; z, x = 7 * me, 5 * np.cos(H * 1.15 * (t - .2)) * np.abs(me); m.gira('pelvis', Z_, z); m.gira('pelvis', X_, x); m.corre(np.sin(z * GRADO) * nu, -1.86 * (1 - su) + (1 - np.cos(z * GRADO) * np.cos(x * GRADO)) * nu, -np.sin(x * GRADO) * nu)
        A.dobla(m, fl, (S1, X_, 4), (S2, X_, 10), (S3, X_, 13), ('neck_01', X_, 24), ('Head', X_, 34), ('Head', Z_, 14)); m.gira('Head', Z_, -9 * me); m.gira('Head', X_, -13 * o_(t, (1.56, 0), (1.64, 1, 'a'), (1.96, 0))); m.gira('capucha_1', X_, 26 * fl + 10 * me * fl); abre(m, .30 * o_(t, (1.58, 0), (1.68, 1), (1.95, 0)))
        for l, s in (('l', 1), ('r', -1)): m.apunta(f'upperarm_{l}', u_([.10 * s, -1, .12]), fl); m.apunta(f'lowerarm_{l}', u_([.02 * s, -1, .05]), fl); m.apunta(f'hand_{l}', u_([0, -1, .04]), fl)
        fin(m, 'surgir', sale=True, previa=.05, quieta=0, sub=240, cera=o_(t, (0, 0), (.24, .78, 'a'), (1.30, .84), (1.90, 0), (T, 0)), ev=dict(rompe=.24, arriba=1.44, mira=1.62))
    for n, T, gi in (('morir_1', 1.90, 24.0), ('morir_2', 1.70, -30.0)):                               # se derrite: se hunde derecho en su propio charco con los brazos en alto, y lo último que queda arriba es la cara, abierta
        if not quiero(n): continue
        m = A.mov(T, 22); t = m.t; r = o_(t, (0, 0), (.12, 1, 'a'), (.40, 0)); w = o_(t, (.18, 0), (1.25, 1, 'g'), (T, 1)); fl = o_(t, (1.0, 0), (1.45, 1), (T, 1)); br = o_(t, (.10, 0), (.55, 1), (T, 1)); m.corre(.02 * r, .03 * r - (alto - .085) * w, -.07 * r - .10 * w); m.gira('pelvis', Y_, gi * w); A.dobla(m, r, (S2, X_, -8), (S3, X_, -8), ('Head', X_, -12)); A.dobla(m, w, ('neck_01', X_, -18), ('Head', X_, -30)); m.gira('Head', Z_, (14 if n == 'morir_1' else -20) * w); m.gira('capucha_1', X_, 34 * fl); abre(m, .35 * r + .85 * o_(t, (.5, 0), (1.3, 1), (T, 1)))
        for l, s in (('l', 1), ('r', -1)):
            m.apunta(f'upperarm_{l}', u_([.42 * s, .90, .12]), br * (1 - fl)); m.apunta(f'lowerarm_{l}', u_([.10 * s, .98, .16]), br * (1 - fl)); m.apunta(f'hand_{l}', u_([-.05 * s, .98, .18]), br * (1 - fl)); m.apunta(f'upperarm_{l}', u_([.90 * s, .02, .42]), fl); m.apunta(f'lowerarm_{l}', u_([.72 * s, -.04, .69]), fl); m.apunta(f'hand_{l}', u_([.50 * s, -.05, .86]), fl)
        A.bulto = vacio; fin(m, n, previa=.03, quieta=0, sub=260, tela=dict(tela=dict(forma=0, peso=1.0, dn=2.4)), pistas=derrite(m, w), cera=o_(t, (.22, 0), (.70, .55), (1.45, 1), (T, 1)), ev=dict(cae=1.22)); A.bulto = bultos(c, esq)
    return O
CUELGAN = {**{f'tela_{a}': dict(rigidez=30, peso=.7, viento=.20, freno=.5, fija=True) for a in 'abcdef'}, **{f'tela_m{a}': dict(rigidez=30, peso=.7, viento=.20, freno=.5, fija=True) for a in 'lr'}, **{f'rostro{i}': dict(rigidez=20, peso=1.0, viento=.10, freno=.4, fija=True, grupo=[3]) for i in range(5)}}
def paso_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)
FICHA = dict(talla=1.0, alto=2.05, peso=1.3, flota=.08, cortes=False, grupos=GRUPOS, nota='El sin rostro. Flota apenas y no se le corta nada: es de cera y en morir_1 se derrite hasta quedar en un charco con la cara arriba. `lanzar` y `gritar` son el mismo grito (la lógica lo pide como lanzar).', variantes=VARIANTES, luces={},
    acciones=dict(quieto=paso_('quieto', .40, nota='inmóvil, solo ladea la cabeza'), espera=[paso_('quieto_2', .45, cada=[10, 22], nota='se lleva la zurda a la cara: en la variante probador, se prueba la cara de otro')], alerta=paso_('alerta', .05), surgir=paso_('surgir', 0, nota='brota la cera (rompe), lo sacan por la nuca a tirones (arriba) y endereza la cabeza (mira)'), rezar=paso_('rezar', .40, sale='rezar_sale', nota='se tapa el óvalo con los dedos; al salir los abre como una cortina'), atacar=[paso_('atacar_1', .08, prob=3, nota='los dedos como látigo'), paso_('atacar_2', .08, prob=2, nota='te agarra la cara y tira (tira)')], lanzar=paso_('lanzar', .08, nota='el grito: abre, calla; suelta va al final, que es cuando corta las mejoras'), gritar=paso_('gritar', .08),
        herido=dict(frente=paso_('herido_f', .04), espalda=paso_('herido_b', .04)), aturdido=paso_('aturdido', .18), morir=[paso_('morir_1', .06), paso_('morir_2', .06)]),
    marchas=[dict(clip='caminar', hasta=3.4, nota='flota'), dict(clip='correr', desde=3.4), dict(clip='rodear_l'), dict(clip='rodear_r')], mezclaMarchas=.30)
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'carne'
    if q == 'carne': carne(); panos()
    if q == 'armar':
        L, esq, P = armar(); h_.guarda(L, esq, D); print(len(esq.n), 'huesos', {m.nombre: len(m.j[2]) for m in L}); I = []
        from PIL import Image
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); C.mirar(X[0], X[1], X[2], X[3], X[4], f'{D}/v_{v["n"]}.png', k=5, tam=(66, 104), pie=(33, 92), rumbos=(45, 0, -45, 135, 180), col=5, chico=False); I.append(Image.open(f'{D}/v_{v["n"]}.png'))
        O = Image.new('RGB', (I[0].width, sum(i.height for i in I))); y = 0
        for i in I: O.paste(i, (0, y)); y += i.height
        O.save(f'{D}/v.png'); print(O.size)
    if q == 'exportar':
        import pickle; L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); solo = sys.argv[2].split(',') if len(sys.argv) > 2 else None; K = clips(esq, cu.esqueleto_ual(), solo)
        if solo and os.path.exists(SALE): K = {**h_.viejos(SALE), **K}
        K = list(K.values()); h_.escribe(SALE, 'sin_rostro', L, esq, K, FICHA['alto'], dict(cadenas=C.ficha('sin_rostro', esq, FICHA, CUELGAN, K))); h_.revisa('sin_rostro')
    if q == 'ver': h_.revisa('sin_rostro')
