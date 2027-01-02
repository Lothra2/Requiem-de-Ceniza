"""Orm, el de los perros (2 ene 2027), del Fortín de Vel. Cincuenta, la barba corta entrecana, ancho y bajo de pies. El anorak de lana añil con su canesú blanco y la capucha puesta, con el ruedo de pelo de sus perros, y los pantalones de foca llenos de pelo de perro: claro, oscuro, de los siete. Cruzada al pecho, la
correa con los cascabeles, siete y un ojal vacío. Cuenta los arneses pasándolos de una mano a la otra: siete. Y le queda uno.

    $PY orm.py armar | clips | tira   (ver gente.py, norte.py y norte_espera.py)"""
from norte_espera import *
PIEL = c3(.615, .440, .345); N_ARREOS = 8
def persona(): return G.Persona('orm', alto=1.80, kc=1.16, km=1.28, hombros=1.05, semilla=88, postura=dict(spine_01=(2, 0, 0), spine_02=(5, 0, 0), spine_03=(8, 0, 0), neck_01=(6, 0, 0), Head=(-13, 0, 0)), brazos=dict(l=((.42, -.90, .04), (.28, -.93, .22), (.12, -.97, .18), (-.20, .16, .96)), r=((-.42, -.90, .04), (-.28, -.93, .22), (-.12, -.97, .18), (.20, .16, .96))), pies=dict(l=(.128, .036, 22), r=(-.126, -.030, -26)))
def talle(c, g=1.0): R.talle(c, [('pelvis', .90, .002, .158, 1.20), ('spine_01', 1.050, .022, .160, 1.14), ('spine_02', 1.20, .012, .158, 1.24), ('spine_03', 1.335, -.006, .164, 1.44), ('spine_03', 1.440, -.036, .132, 1.64)], gordo=g); R.hombros(c, .072 * g, x=.156)
def faldita(c, g=1.0): c.cap(c.w('pelvis', (0, .835, -.002)), c.w('spine_01', (0, 1.02, .012)), .212 * c.e * g, .186 * c.e * g, k=.04, chata=(c.giro_w('pelvis') @ n3(0, 0, 1), 1.16))
def armar():
    p = persona(); p.cuelgan = {}; p.aprieta = True; e = p.e; c0 = p.masa(); talle(c0, 1.10); cdf = campo_de(c0); q_ = CAB.orm(p, lambda X: cdf(X)[0] - .014 * e); hh = q_['h']; xc = p.J('spine_02')[0]; ys = lambda y: p.w('spine_03', (0, y, 0))[1]; yb = p.w('pelvis', (0, .842, 0))[1]
    for l in 'lr': mano(p, l, meta=440, gordo=1.12, seca=.62, manga=-.055, ceniza=0, fina=1.5, piso=.62, pinta=lambda K, V, N, a, cv: frio(K, V, N, a, cv, PIEL, 9, 1.1))
    # ---- el anorak: de una pieza, se pone por la cabeza. La capucha, puesta, es aparte (`capucha_perros`)
    def anorak(c):
        talle(c, 1.05); faldita(c)
        for s in (1, -1): R.manga(c, s, (.090, .080, .072, .068), .93, 0, vuelta=.0150)
        c.tubo(ronda(lambda a: c.w('spine_03', (math.sin(a) * .098, 1.486 - .034 * math.cos(a), -.026 + math.cos(a) * .096)), 19), .0210 * e, k=.012, tag=3)
    GAS = c3(.395, .420, .445); codo = np.array([p.c.m('lowerarm', (0, .02, -.060), s) for s in (1, -1)]); hom = np.array([p.w('clavicle', (.165, 1.500, -.040), s) for s in (1, -1)])
    def punto_(K, V, N, tg, n1, cv): K = mez(K, ANIL[2], .42 * sm(.0, .55, rn(V, 13, 8752, 3)) + .34 * sm(.50, .30, cv)); K = mez(K, ANIL[0] * .72, .8 * (tg == 4)); n = .030 * rn(V, 22, 8753, 2); dc = np.min([np.linalg.norm(V - q, axis=1) for q in codo], 0) + n; dh = np.min([np.linalg.norm(V - q, axis=1) for q in hom], 0) + n; K = mez(K, GAS, .78 * sm(.100, .030, dc) * (tg != 4) + .46 * sm(.125, .040, dh) * (tg != 4)); K = mez(K, GAS * .92, .30 * sm(.35, .75, rn(V, 17, 8754, 2)) * (N[:, 2] > 0)); return mez(K, NIEVE_C * .97, .45 * sm(.62, 1.0, N[:, 1] + .35 * n1) * (tg != 4))
    V0, W0, cc = p.prenda('anorak', anorak, ANIL, 30, h=.0060, pliega=lambda c: R.tramos_manga(c, .086, .0085, .038) + [(p.w('pelvis', (0, .86, 0)), p.w('spine_03', (0, 1.30, 0)), .23, .0085, .056, .85)], meta=1060, pesos='mangas', pinta=punto_, corta=lambda V, tg: np.maximum(V[:, 1] - yb, np.where((tg == 1) | p.es_manga(V, tg), .02, -1)), ceniza=0, M=MLA, piso=.42); cj = campo_de(cc); W_ = R.cose_de(p, V0, W0)
    cy = p.masa(); talle(cy, 1.05); faldita(cy); [R.manga(cy, s, (.090, .080, .072, .068), .93, 0, boca=False) for s in (1, -1)]; cyf = campo_de(cy); CL = CRUDO[1] * [.95, .935, .90]
    canesu(p, 'canesu', cyf, W_, [(.10, .25, ANIL[2], CL, 'punto', 20), (.26, .62, CL, ANIL[0] * .8, 'copo', 13), (.63, .80, ANIL[2], CL, 'rombo', 22), (.81, 1.0, CL, ANIL[0] * .8, 'diente', 28)], dado=4, r=((.096, .092), (.240, .160)))
    X = np.array([[p.w('pelvis', (math.sin(a) * .215, y, math.cos(a) * .185)) for y in np.linspace(.856, .936, 4)] for a in np.linspace(0, 2 * math.pi, 61)[:-1]]); guarda_en(p, 'guarda', X, cyf, W_, CL, ANIL[0] * .8, 'rombo', 13, cerrada=True, off=.0035, dado=6)
    for i, (n_, tp) in enumerate(((16, ((c3(.43, .405, .375), c3(.58, .55, .50), c3(.30, .27, .24)),)), (11, ((c3(.20, .19, .19), c3(.32, .30, .30), c3(.12, .11, .11)),)))): g_ = np.random.default_rng(61 + i); Q = np.array([p.w('spine_02' if y > 1.1 else 'pelvis', (x, y, .24)) for x, y in zip(g_.uniform(-.15, .15, n_), g_.uniform(.88, 1.24, n_))] + [p.c.m('lowerarm', (g_.uniform(-.05, .05), g_.uniform(.1, .8), .07), s) for s in (1, -1) for _ in range(n_ // 4)]); Q = pega(Q, cyf, .004, 16); V, N, T, K, _ = hebras(Q, u_(cyf(Q)[1]), .050, .0140, tp[0], 2, .92, 31 + i, .30, riza=.20); p.mete(f'pelo_anorak_{i}', V, N, T, K, (.90, 0, .15, 0), W_(V), 9999, 0, piso=.55, liviana=.35)
    # ---- los pantalones de foca, con el pelo de los siete pegado, y las botas amarradas
    def foca_(K, V, N, tg, n1, cv): return np.where((tg == 8)[:, None], foca(K, V, 84, .092, (.014, .036), .85), mez(K, CUERO_N[2], .3 * sm(.1, .6, n1)))
    Vp, Wp, cp_ = R.piernas(p, FOCA, tuple(x * .80 for x in CUERO_N), 80, cana=.50, ancho=1.24, g=1.14, gb=1.16, meta=640, arruga=.0095, barro=NIEVE_C * .42, pinta=foca_, M_b=MCU); z_ = p.L[-1]; z_.M = np.where((z_.M[:, :1] > .88), np.asarray(MFO, float), z_.M); cl = campo_de(cp_); pelusa(p, 'pelo_perro', 'thigh', 22, (.25, .98), (.090, .072), dado=3, campo_=cl, largo=.052); pelusa(p, 'pelo_perro_b', 'calf', 13, (.02, .46), (.072, .070), dado=5, campo_=cl, largo=.046); O, Xp = [], []
    for s in (1, -1):
        for y, r in ((.535, .0800), (.700, .0640)): v, _, t_, _ = C.tubo_malla([p.c.m('calf', (math.cos(a) * r * 1.10, y + .012 * math.sin(a), math.sin(a) * r * 1.10 - .005), s) for a in np.linspace(0, 2 * math.pi, 10)[:-1]], .0090, 3, abierto=False); O.append((v, t_, CRUDO[0], MLA, 60)); Xp.append(p.tabla(len(v), **{f'calf_{"l" if s > 0 else "r"}': 1.0}))
    V, N, T, K, M_ = C.junta_piezas(O); kd = cKDTree(np.concatenate([o[0] for o in O])); p.mete('correas_b', V, N, T, K, M_, np.concatenate(Xp)[kd.query(V)[1]], 9999, 0, piso=.45, liviana=.5)
    ct = p.masa(); talle(ct, 1.06); faldita(ct, 1.0); P, d, th_ = R.cinto(p, ct, 1.035, CUERO_N, V0, W0, 91, ancho=.052, grueso=.010, off=.020, hebilla=(.066, .062, .0080, PLOMO_C), cola=.18, meta=140, metal=MPL, M=MCU)
    # ---- la correa de los cascabeles: del hombro derecho a la cadera izquierda. Siete, y un ojal vacío
    Gb = banda_en(p, 'bandolera', [p.w(h_, v) for h_, v in (('spine_03', (-.128, 1.505, -.030)), ('spine_03', (-.120, 1.435, .140)), ('spine_03', (-.060, 1.325, .215)), ('spine_02', (.030, 1.190, .215)), ('spine_01', (.130, 1.050, .165)), ('pelvis', (.205, .965, .000)), ('spine_01', (.150, 1.040, -.170)), ('spine_02', (.030, 1.190, -.195)), ('spine_03', (-.070, 1.340, -.205)), ('spine_03', (-.124, 1.450, -.150)), ('spine_03', (-.128, 1.505, -.030)))], cyf, W_, .056, .012, n=44, off=.008); O = []
    for k, i in enumerate((3, 5, 7, 9, 11, 13, 15)):
        c_, n_ = Gb[i, 1], u_(cyf(Gb[i, 1][None])[1][0]); O += [(v + c_ + n_ * .020 + n3(0, .006, 0), *q) for v, *q in cascabel(.0200 * (1 - .05 * (k % 3)))]
    c_ = Gb[17, 1]; n_ = u_(cyf(c_[None])[1][0]); a = np.linspace(0, 2 * math.pi, 9)[:-1]; x = u_(np.cross([0, 1, 0], n_)); v, _, t_, _ = C.tubo_malla(c_ + n_ * .012 + x * (np.cos(a) * .012)[:, None] + n3(0, 1, 0) * (np.sin(a) * .012)[:, None], .0032, 4, abierto=False); O.append((v, t_, LATON[0], MLAT, 50)); V, N, T, K, M_ = C.junta_piezas(O); p.mete('cascabeles', V, N, T, K, M_, W_(V), 9999, 0, piso=.7, liviana=.7)
    capucha_perros(p, q_); cuello_alto(p, [(1.470, .084, .0190), (1.498, .0800, .0180), (1.526, .0775, .0175), (1.550, .0770, .0170)], (c3(.300, .355, .300), c3(.440, .500, .425), c3(.125, .155, .125))); i = en_cinto(P, -70); cordon(p, 'bolsa', P[i] + d[i] * .012, d[i], .012, R.bolsa(.120, .135, .070, CUERO_N[0] * .9, 90, 5), CUERO_N[0], sale=.030)
    # ---- los arneses que cuenta: cada uno con su hueso (grupo 1)
    rz = p.raiz()
    for k in range(N_ARREOS): o = n3(.10 + .02 * k, 1.1, .3); p.esq.agrega(f'arreo_{k}', rz, o); p.suma(f'arreo_{k}', arreo(k), f'arreo_{k}', o, np.eye(3), parte=11, grupo=1, liviana=.6, piso=.6)
    o = p.c.m('hand', (.030, .085, .0), -1); p.esq.agrega('plato', 'hand_r', o); p.suma('plato', plato_barro(), 'plato', o, np.eye(3), parte=11, grupo=2, liviana=.7, piso=.6)
    p.esconde('piernas', ('anorak',), margen=.08); p.esconde('pelo', ('gorro',), hondo=.05, margen=.012, hunde=.003); tapa_craneo(p, 'gorro', .012); return p, None
# ---------------------------------------------------------------- los movimientos
PASA, CADA = .55, .86                                                                                  # cuándo agarra el primero y cada cuánto pasa uno
def clips(p, solo=None):
    e = p.e; cu_ = CU(p, caps=[('pelvis', 'spine_01', .18 * e), ('spine_02', 'spine_03', .17 * e), ('thigh_l', 'calf_l', .11 * e), ('thigh_r', 'calf_r', .11 * e)]); mm = M.mueve_mano; cl, cr = (.80, -1.0, -.30), (-.80, -1.0, -.30); W = lambda x, y, z: p.w('spine_03', (x, y, z)); GI, GD = ((-.86, .10, .50), (.28, .18, .94)), ((.86, .10, .50), (-.28, .18, .94))      # por dónde va el puño que los lleva: el pulgar hacia el medio, los nudillos adelante
    BJ = lambda k=0.0: ((.262, 1.010, .040 + k), (.10, -.98, .14), (-.30, .10, .95), .22, .15); CI = ((.210, 1.050, .150), (-.62, -.50, .60), (-.10, .80, .58), .62, .5); I0, IB = W(.155, 1.140, .300), W(.205, 1.010, .215)
    def puno(m, l, K): G_ = GI if l == 'l' else GD; return M.empuna_en(m, l, [(k[0], k[1], *G_, *k[2:]) for k in K], cl if l == 'l' else cr, 'spine_03')
    def cuelga_(m, P, k, lado=1.0, giro=0.0):
        """Un arnés que cuelga de un puño y se atrasa con lo que la mano hace."""
        dt = m.D / max(1, m.n - 1); v = np.gradient(P, axis=0) / dt; v = gaussian_(v, 3.0, m.bucle); t = m.t; x, z = np.clip(-v[:, 0] * 26, -24, 24) + 2.0 * np.sin(H2 * t / m.D * (2 + k % 3) + k * 1.7), np.clip(v[:, 2] * 26, -24, 24) + 1.6 * np.sin(H2 * t / m.D * (1 + k % 2) + k * 2.3); ya = np.radians((k * 37) % 50 - 25 + giro); return qmul(qmul(qeje(Z_, np.radians(x)), qeje(X_, np.radians(-z))), qeje(Y_, np.broadcast_to(ya, x.shape)))
    def todos(m, P, y):
        for k in range(N_ARREOS): m.pon(f'arreo_{k}', P + y * ((k - 3.5) * .0125 * e), cuelga_(m, P, k))
    def manos(m, n):
        t, T = m.t, m.D; A2.vive(m, True if n in ('hablar', 'hablar_2') else None, dado=len(n) + 21, cada=4.2, abre=10.0); de = lambda *K: mm(m, 'r', list(K), codo=cr); J0 = IB if n == 'caminar' else I0; P, y, _ = puno(m, 'l', [(0, J0), (T * .5, J0 + n3(0, .010, .006))]); todos(m, P, y)
        if n in ('quieto', 'escuchar'): de((0, CI), (T * .5, CI, (.0, .008, .0)))
        if n == 'hablar': de((0, CI), (.9, 'ofrece', (.02, -.08, .0)), (1.9, 'ofrece', (.05, -.06, .02)), (2.8, 'corta', (.02, -.02, .0)), (3.3, 'corta', (.02, -.09, .0)), (4.6, CI))
        if n == 'hablar_2': de((0, CI), (1.1, 'pecho', (.02, -.05, .05)), (2.6, 'pecho', (.02, -.06, .05)), (3.5, 'abre', (.0, -.08, .0)), (4.3, 'abre', (.02, -.10, .0)), (5.2, CI))
        if n == 'saludar': de((0, CI), (.5, 'alto', (.02, -.16, .0)), (1.1, 'alto', (.02, -.15, .0)), (T, CI))
        if n == 'asustarse': de((0, CI), (.35, 'delante', (.05, .06, .05)), (1.3, 'delante', (.04, .05, .05)), (T, CI))
        if n == 'caminar': de((0, BJ(-.15)), (T / 2, BJ(.14)))
    CAR = dict(aire=1.1, resp=2, vaiven=.24, lado=.10, dobla=.8, mira=.9, atiende=5, oreja=7, asiente=2, habla_y=4, largo=1.0, fondo_w=.25, susto=dict(dur=2.0, baja_=.08, dobla=14), anda=dict(T=1.12, paso=1.22, abre=1.18, alza=.066, talon=22, bamboleo=1.5, baja=.026, brazos=.4, yaw=8)); quiero = lambda n: solo is None or n in solo; O = M.comunes(p, manos, CAR, solo, cu_) + habla_2(p, manos, CAR, cu_, solo=solo)
    if quiero('contar'):                                                                               # siete, uno por uno, de una mano a la otra. Y le queda uno
        T = 11.0; m = M.Acto(p, T, 15, True); t = m.t; ti = [PASA + CADA * k for k in range(7)]; fin = ti[6] + .62; mi = onda(t, (fin, 0), (fin + .55, 1), (fin + 2.35, 1), (fin + 3.0, 0)); le = onda(t, (fin + 1.0, 0), (fin + 1.6, 1), (fin + 2.3, 1), (fin + 2.9, 0)); dev = fin + 3.05; cu__ = np.sum([onda(t, (x - .12, 0), (x + .04, 1, 'g'), (x + .40, 0)) for x in ti], 0)
        m.fondo('Idle_Loop', .2, vueltas=2); m.respira(1.0, 4); m.peso(.10 + .18 * mi, .024); m.dobla(1, x=5 * (1 - mi) + 1.6 * cu__ + 3 * mi * (1 - le)); m.cabeza(9 - 15 * onda(t, (0, 0), (ti[0], 1), (ti[6], .15), (fin, 0)) + 5 * cu__ + 34 * le, -21 * (1 - le) - 3 * cu__ + 6 * le, 5 * mi * (1 - le)); A2.vive(m, onda(t, (ti[0] - .2, 0), (ti[0], .55), (ti[6] + .3, .55), (fin, 0)), dado=23, cada=3.4, abre=6.0); m.pisa_en()
        PI, yi, _ = puno(m, 'l', [(0, I0), (fin, I0), (fin + .6, W(.095, 1.335, .330)), (fin + 2.3, W(.095, 1.325, .330)), (fin + 3.0, I0), (T, I0)]); R0 = W(-.165, 1.120, .290); K = [(0, R0)]
        for x in ti: K += [(x - .06, W(.045, 1.170, .345)), (x + .04, W(.040, 1.185, .345), 'l'), (x + .40, R0)]
        K += [(fin + .5, W(-.225, .990, .170)), (fin + 2.4, W(-.225, .990, .170)), (dev, W(.045, 1.165, .340)), (dev + .14, W(.045, 1.165, .340)), (dev + .75, R0), (T, R0)]; PD, yd, _ = puno(m, 'r', K)
        for k in range(N_ARREOS):
            if k == 7: w = 0 * t
            else: w = onda(t, (ti[k] - .05, 0), (ti[k] + .05, 1), (dev + .02 * k, 1), (dev + .02 * k + .12, 0))
            A, B = PI + yi * ((k - 3.5) * .0125 * e * (1 - .8 * (k == 7) * mi)[:, None]), PD - yd * ((k - 3.0) * .0125 * e); P = A * (1 - w)[:, None] + B * w[:, None]; m.pon(f'arreo_{k}', P, cuelga_(m, P, k))
        O.append(m.listo('contar', cuelga=cu_, **{f'pasa_{k + 1}': round(x, 3) for k, x in enumerate(ti)}, queda=round(fin + .5, 3), vuelve=round(dev, 3)))
    if quiero('quieto_2'):                                                                             # lo hace sonar dos veces, como para llamar a alguien. Espera. No viene
        T = 5.6; m = M.Acto(p, T, 16); t = m.t; a = onda(t, (.2, 0), (.8, 1), (1.9, 1), (2.5, 0)); b = onda(t, (1.9, 0), (2.5, 1), (4.2, 1), (5.0, 0)); sa = np.sin(H2 * 6.5 * t) * (onda(t, (.95, 0), (1.0, 1), (1.22, 1), (1.3, 0)) + onda(t, (1.5, 0), (1.55, 1), (1.77, 1), (1.85, 0))); m.respira(.9 * (1 - b), 2); m.peso(.2 * b, .026); m.dobla(1, x=4 * a + 5 * onda(t, (4.2, 0), (4.8, 1), (5.5, 0))); m.cabeza(-10 * a + 38 * b, 3 * a + 2 * b - 14 * onda(t, (4.2, 0), (4.8, 1), (5.5, 0)), 9 * b); A2.vive(m, dado=25, cada=3.0); m.pisa_en(); AL = W(.120, 1.330, .380)
        P, y, _ = puno(m, 'l', [(0, I0), (.8, AL), (1.9, AL), (2.6, I0), (T, I0)]); P = P + n3(1, 0, 0) * (sa * .022 * e)[:, None] * 0; todos(m, P, y); m.gira('hand_l', X_, 9 * sa); mm(m, 'r', [(0, CI), (2.0, CI), (2.7, 'oido', (.06, -.05, .05)), (4.1, 'oido', (.06, -.055, .05)), (5.0, CI), (T, CI)], codo=(-.95, -.35, -.10)); O.append(m.listo('quieto_2', cuelga=cu_, suena=.98, suena_2=1.52))
    return ralea(O, (('hablar', 12), ('hablar_2', 12), ('escuchar', 10), ('quieto', 10), ('contar', 13)))
def gaussian_(v, s, bucle): from scipy.ndimage import gaussian_filter1d as g; return g(v, s, axis=0, mode='wrap' if bucle else 'nearest')
FICHA = ficha2('Orm, el de los perros. `contar` (11 s): pasa siete arneses de la mano izquierda a la derecha (`pasa_1` a `pasa_7`, cada 0,86 s), le queda uno (`queda`), lo mira, mira el camino, y los vuelve a juntar (`vuelve`). `quieto_2`: los hace sonar y espera. Grupo 1, los arneses; grupo 2, el plato.', 1.84, 1.05, 'contar', 'pasa_1 a pasa_7', espera=(11, 19), mira=(.30, .46), variantes=[dict(nombre='contando', grupos=[1]), dict(nombre='sirviendo', grupos=[2]), dict(nombre='sin nada', grupos=[])])
FICHA['punto'] = True
if __name__ == '__main__': G.taller(armar, clips, FICHA)
