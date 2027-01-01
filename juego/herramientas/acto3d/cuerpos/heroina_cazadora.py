"""La cazadora (1 ene 2027): la cuarta heroína en 3D. Una rastreadora de treinta y tantos que aprendió la paciencia al sereno: la capucha honda, la trenza, la capa larga deshecha en tiras, el corpiño de cuero acolchado, el carcaj cruzado a la espalda y el arco, que es parte de ella.
El traje es el de su hoja de diseño (../../b3d/referencias/cazadora_hoja.jpg). Lo que se le sumó tiene para qué: el brazal izquierdo para de la cuerda y de las garras de su halcón, el guante de tres dedos es el de tirar, y al costado lleva el cuerno de
brasa, donde los cazadores cargan el fuego encendido de un campamento a otro: ahí prende las flechas, y es la luz que lleva encima.

    $PY heroina_cazadora.py armar | clips [clip,...] | escribe        (el contrato: notas/acto1_3d_heroes.md, sección «La cazadora»)

Sale del taller de la gente (gente.py) con las costuras de heroe_alquimista.py. La cabeza, en heroina_cazadora_cara.py; la capa y sus mantos, en heroina_cazadora_capa.py; los movimientos, en heroina_cazadora_clips.py. Con PRUEBA=1 el archivo se escribe en la carpeta temporal."""
import os, sys, math, json, pickle
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/cazadora2/taller'); os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, q) for q in (AQUI, os.path.dirname(AQUI), os.path.abspath(f'{AQUI}/../../forja3d')) if q not in sys.path]
import gente as G, gente_ropa as R, ropero as RO, heroe_alquimista as HA, heroina_cazadora_cara as QC, heroina_cazadora_capa as CP
from gente import C, cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qnor, sm, mez, rn, cel, ondas, campo_de, junta, curva, pega, cerco, hondo, CENIZA, c3, dice
from heroe_alquimista import GR, ZO, cose, duro, cinta, pinta_correa, cuero_viejo, lana, sin_islas, pon, lado, a_lo, LATON, LATON_C, BRONCE, HIERRO, HIERRO_C, METAL
n3 = lambda *a: np.array(a, float); ID = 'cazadora'
HA.CONJUNTOS = (({0, 1, 3, 4, 16, 19, 25, 28, 44, 51}, None), ({0, 2}, {2}), ({0, 1, 3, 4, 16, 20, 25, 28}, {20}))      # qué se ve junto (para la sombra de unas piezas en otras) y a quién se le calcula en cada uno
# ---------------------------------------------------------------- los colores (en luz, no en pantalla: .10 se ve como un gris de 89): bosque viejo y hondo arriba, cueros pardos tibios con el canto raspado. Lo que la deja leer de noche es el gasto (dobleces, dobladillos, vueltas de venda), la cara, las manos y el metal
LANA_V, FORRO, HILO, BARRO, SANGRE = QC.LANA_V, QC.FORRO, QC.HILO, QC.BARRO, QC.SANGRE_S
ACOLCHADO = (c3(.200, .168, .142), c3(.385, .328, .276), c3(.022, .018, .015)); CUERO = (c3(.150, .105, .080), c3(.315, .237, .183), c3(.039, .027, .022)); CORREA = (c3(.140, .091, .066), c3(.299, .213, .158), c3(.036, .025, .019)); TIRAS = (c3(.166, .121, .093), c3(.301, .233, .184), c3(.047, .035, .029))
MANGA = (c3(.138, .115, .100), c3(.302, .258, .225), c3(.035, .028, .025)); LINO = (c3(.216, .166, .127), c3(.404, .328, .258), c3(.057, .043, .033)); CALZON = (c3(.155, .129, .107), c3(.270, .232, .197), c3(.045, .035, .033)); BOTA = (c3(.174, .136, .106), c3(.329, .266, .212), c3(.049, .039, .030)); CUERDA = c3(.350, .272, .196); GUANTE = (c3(.110, .076, .058), c3(.260, .194, .148), c3(.032, .023, .019))
HUESO = (c3(.470, .395, .285), c3(.700, .610, .470), c3(.170, .130, .090)); MADERA = (c3(.115, .076, .057), c3(.324, .235, .178), c3(.031, .020, .016)); PLUMA = (c3(.270, .288, .298), c3(.480, .498, .500), c3(.092, .102, .114)); ROJO = c3(.210, .085, .072); LATON = c3(.370, .292, .188); LATON_C = c3(.720, .590, .385)

# ================================================================ el cuerpo: alta, de piernas y cuello largos, atlética, con su cintura y su cadera
def persona():
    p = HA.Heroe(ID, alto=1.69, kc=1.06, km=1.08, hombros=.885, semilla=41, baja=-.037, largos={'neck_01': 1.10, **{f'{h}_{l}': k for l in 'lr' for h, k in (('thigh', 1.06), ('calf', 1.06), ('upperarm', 1.03), ('lowerarm', 1.03))}}, postura=dict(spine_01=(0, 0, 0), spine_02=(1, 0, 0), spine_03=(4, 0, 0), neck_01=(11, 0, 0), Head=(-13, 0, 0), clavicle_l=(0, -4, 0), clavicle_r=(0, 4, 0)),
                 brazos=dict(l=((.30, -.95, .02), (.15, -.95, .26), (.06, -.98, .18), (-.22, .16, .95)), r=((-.30, -.95, .02), (-.15, -.95, .26), (-.06, -.98, .18), (.22, .16, .95))), pies=dict(l=(.100, .028, 12), r=(-.102, -.030, -15)))
    p.aprieta = True; p.cinto_mas = .007; p.cinto_abre = .009; p.ceñido = dict(brazo=[(.24, .34, .0035)], pierna=[(.03, .12, .0080), (.34, .42, .0045)])      # para el ropero (ropero.py): el brazal, las vendas y las botas son suyos y van siempre por fuera
    return p
def talle(c, g=1.0):
    R.talle(c, [('pelvis', .905, -.006, .134, 1.37), ('spine_01', 1.060, .000, .093, 1.22), ('spine_02', 1.17, .002, .097, 1.26), ('spine_03', 1.320, -.008, .117, 1.35), ('spine_03', 1.440, -.032, .092, 1.50)], gordo=g); R.hombros(c, .047 * g); e, w = c.e * g, c.w
    for s in (1, -1): c.huevo(w('spine_03', (.057, 1.300, .078), s), n3(.061, .064, .053) * e, c.giro_w('spine_03'), k=.035); c.huevo(w('pelvis', (.069, .922, -.064), s), n3(.078, .088, .068) * e, c.giro_w('pelvis'), k=.04); c.huevo(w('spine_03', (.085, 1.300, -.085), s), n3(.060, .110, .034) * e, c.giro_w('spine_03'), k=.04)
def brazo(c, s, g=.95):
    m, e = c.m, c.e * g; U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); c.huevo(m('upperarm', (.002, .10, 0), s), n3(.0455, .090, .0475) * e, U, k=.03); c.cap(m('upperarm', (0, .04, 0), s), m('upperarm', (0, 1, 0), s), .0385 * e, .0325 * e, k=.03); c.huevo(m('upperarm', (-.003, .55, .012), s), n3(.0310, .085, .0325) * e, U, k=.02); c.huevo(m('upperarm', (.004, .55, -.014), s), n3(.0290, .095, .0290) * e, U, k=.02); c.huevo(m('lowerarm', (0, 0, -.004), s), n3(.0335, .0350, .0335) * e, A, k=.02)
    c.huevo(m('lowerarm', (.009, .20, .008), s), n3(.0285, .088, .0310) * e, A, k=.02); c.huevo(m('lowerarm', (-.009, .22, -.006), s), n3(.0265, .084, .0290) * e, A, k=.02); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, 1, 0), s), .0320 * e, .0215 * e, k=.02)
def pierna(c, s, g=.955):
    m, e = c.m, c.e * g; T, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(m('thigh', (.014, .0, -.004), s), n3(.074, .092, .078) * e, T, k=.05); c.cap(m('thigh', (.002, .04, 0), s), m('thigh', (0, 1, .002), s), .0735 * e, .0455 * e, k=.04); c.huevo(m('thigh', (.004, .36, .014), s), n3(.060, .150, .058) * e, T, k=.05); c.huevo(m('calf', (0, .0, .006), s), n3(.0450, .0470, .0460) * e, A, k=.03); c.cap(m('calf', (0, .04, 0), s), m('calf', (0, .98, -.004), s), .0425 * e, .0315 * e, k=.03); c.huevo(m('calf', (.002, .26, -.018), s), n3(.0440, .098, .0455) * e, A, k=.03)
CUERPO = dict(talle=talle, brazo=brazo, pierna=pierna)

# ================================================================ el torso
def jubon(p, M):
    """Lo que va pegado al cuerpo: el jubón de cuero delgado con sus mangas, arrugado en el codo y en la sisa."""
    e, w = p.e, p.w
    def esculpe(c):
        M.masa('t', .0100, .05, 0, en=c); c.cap(w('spine_01', (0, .985, -.004)), w('spine_01', (0, 1.06, -.002)), .112 * e, .104 * e, k=.04, chata=(p.c.giro_w('spine_01')[:, 2], 1.24)); m = c.m
        for s in (1, -1): U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); c.huevo(m('upperarm', (.004, .03, 0), s), n3(.0580, .078, .0590) * e, U, k=.045, tag=1); c.cap(m('upperarm', (0, .06, 0), s), m('upperarm', (0, 1, 0), s), .0520 * e, .0450 * e, k=.03, tag=1); c.huevo(m('lowerarm', (0, .0, -.004), s), n3(.0445, .050, .0455) * e, A, k=.02, tag=1); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, .62, 0), s), .0430 * e, .0360 * e, k=.02, tag=1); c.tubo([m('upperarm', (math.cos(a) * .060, .02 + .10 * max(0, -math.cos(a)), math.sin(a) * .064), s) for a in np.linspace(0, 2 * math.pi, 25)], .0024 * e, k=.0030, op=QUITA)
        c.cap(w('spine_03', (0, 1.535, .020)), w('spine_03', (0, 1.405, .140)), .0640 * e, .0180 * e, k=.010, op=QUITA, tag=4)
    def corta(V, tg): t = a_lo(p, V, 'lowerarm', 'hand'); d = np.abs(V[:, 0] - p.J('spine_02')[0]) > .150 * e; return np.where(d & (t > .1), (.58 - t) * .25, np.minimum(.06, V[:, 1] - (M.yc - .016 * e)))
    def pinta(V, N, T, tg, s0): K, Mm, cv, n1 = lana(V, N, T, MANGA, s0, gasto=.75); K = mez(K, BARRO, .35 * sm(.1, .5, rn(V, 12, s0 + 5, 3))); K[tg == 4] = MANGA[2] * .6; return K, Mm, cv, n1
    return cose(p, 'jubon', esculpe, 840, 'propio_torso', 200, h=.0052, pinta=pinta, corta=corta, piso=.50, liviana=.34, fina=1.0, pliega=lambda c: [q for s in (1, -1) for q in ((c.m('upperarm', (0, .18, 0), s), c.m('upperarm', (0, 1.0, 0), s), .058, .0078, .034, 1.0), (c.m('lowerarm', (0, -.10, 0), s), c.m('lowerarm', (0, .60, 0), s), .052, .0070, .024, .8))])
def acolchado(p, M, V0, W0):
    """El coleto acolchado en rombos: la malla va por las costuras, cada rombo es una almohadita con su remache. De lejos se lee igual que de cerca."""
    e, w = p.e, p.w; cam = M.campo('t', .0100, .05); wf = R.cose_de(p, V0, W0); y0, y1 = 1.022, 1.425
    top = lambda a: np.interp(np.abs(a), [0, 18, 42, 70, 92, 125, 180], [1.392, 1.425, 1.418, 1.330, 1.300, 1.345, 1.392])          # hasta dónde sube (grados desde adelante)
    def lugar(a, y, off):
        h = np.where(y < 1.10, 0, np.where(y < 1.24, 1, 2)); o = np.zeros((len(a), 3)); D = np.zeros((len(a), 3))
        for k, b in enumerate(('spine_01', 'spine_02', 'spine_03')): q = h == k; o[q] = [p.w(b, (0, yy, -.008)) for yy in y[q]] if q.any() else o[q]; r_ = p.c.giro_w(b); D[q] = np.sin(a[q])[:, None] * r_[:, 0] + np.cos(a[q])[:, None] * r_[:, 2]
        return o + D * (RO.alcanza(cam, o, D, 0.0)[:, None] + np.asarray(off).reshape(-1, 1)), D
    def hace(fi, nu=15, nr=7):
        k = (1, 2)[fi]; V, T, B, A_, n = [], [], [], [], 0                                                                 # cada rombo: k x k casillas partidas por el medio
        for j in range(-1, 2 * nr + 1):
            for i in range(nu):
                a0 = 2 * math.pi * (i + .5 * (j % 2)) / nu; yc = j / (2 * nr); g = np.linspace(0, 1, k + 1) if fi else np.array([0, 1.0]); s_, t_ = np.meshgrid(g, g, indexing='ij'); s_, t_ = s_.ravel(), t_.ravel(); du, dv = (s_ - t_) * .5, (s_ + t_ - 1) * .5; al = a0 + du * 2 * math.pi / nu; yy = yc + dv / nr; bo = np.minimum(np.minimum(s_, 1 - s_), np.minimum(t_, 1 - t_)) * 2
                V.append(np.stack([al, yy, bo], 1)); m = k + 1; q = [(x * m + y, (x + 1) * m + y, (x + 1) * m + y + 1, x * m + y + 1) for x in range(k) for y in range(k)]
                if fi: T += [(n + a, n + b, n + c_) for a, b, c_, d in q] + [(n + a, n + c_, n + d) for a, b, c_, d in q]; n += m * m
                else: V[-1] = np.concatenate([V[-1], [[a0, yc, 1.0]]]); T += [(n + a, n + b, n + 4) for a, b in ((0, 1), (1, 3), (3, 2), (2, 0))]; n += 5
        V = np.concatenate(V); T = np.array(T, np.int32); gr = np.degrees((V[:, 0] + math.pi) % (2 * math.pi) - math.pi); yt = top(gr); y = y0 + np.clip(V[:, 1], -.02, 1.02) * (y1 - y0); k_ = (y[T] < yt[T] + .016).all(1) & (V[T][:, :, 1].min(1) > -.02) & (V[T][:, :, 1].max(1) < 1.02); T = T[k_]; u = np.unique(T); m_ = np.full(len(V), -1); m_[u] = np.arange(len(u)); T = m_[T].astype(np.int32); V, gr, y, yt = V[u], gr[u], np.minimum(y[u], yt[u]), yt[u]
        P, D = lugar(V[:, 0], y, (.0046 + .0140 * np.sqrt(np.clip(V[:, 2], 0, 1)) * (1 if fi else .86)) * e); P = np.where(True, P, P); _, I = np.unique(np.round(P * 4e3), axis=0, return_inverse=True); I = np.ravel(I); N0 = C.normales_de(P, T); S = np.zeros((I.max() + 1, 3)); np.add.at(S, I, N0); N = u_(S[I] * .45 + N0 * .55); N = N * np.sign((N * D).sum(1).mean()); b = V[:, 2]
        n1, n2, a = rn(P, 11, p.s0 + 260, 3), rn(P, 46, p.s0 + 261, 2), rn(P, 5, p.s0 + 262, 2); K = mez(ACOLCHADO[2], ACOLCHADO[0], sm(.08, .44, b)); K = mez(K, ACOLCHADO[1], .85 * sm(.46, 1.0, b) * sm(-.75, .25, n1 + .4 * n2 + .3)); K = mez(K, ACOLCHADO[2], .9 * sm(.16, .0, b)); K = mez(K, ACOLCHADO[0] * [.72, .66, .60], .55 * sm(.05, .5, a + .3 * n1)); K = mez(K, BARRO, .30 * sm(1.14, 1.02, y) * sm(-.2, .4, n1)); K = mez(K, SANGRE * 1.3, .55 * sm(.30, .55, rn(P, 9, p.s0 + 263, 3)) * (gr > 0)); O = [(P, N, T, K, np.tile([.62, 0, .03, 0.0], (len(P), 1)))]
        if fi:                                                                                                               # los remaches, donde se cruzan las costuras
            q = np.nonzero((b < .01) & (np.abs(gr) < 150) & (y < yt - .012) & (y > y0 + .01))[0]; _, z = np.unique(np.round(P[q] * 1.2e2), axis=0, return_index=True)
            for i in q[z][::2]: v = np.array([(0, .0046, 0), (.0060, 0, 0), (0, 0, .0060), (-.0060, 0, 0), (0, 0, -.0060)]); nn = u_(v + [0, .002, 0]); t = np.array([(0, 2, 1), (0, 3, 2), (0, 4, 3), (0, 1, 4)], np.int32); A = C.u_rot(D[i], .3); O.append((v * e @ A.T + P[i], nn @ A.T, t, np.tile(LATON_C * .92, (len(v), 1)), np.tile([.32, .88, 0, 0.0], (len(v), 1))))
        o = 0; Z = [[], [], [], [], []]
        for v, nn, t, kk, mm in O: Z[0].append(v); Z[1].append(nn); Z[2].append(np.asarray(t) + o); Z[3].append(np.clip(kk, 0, 1)); Z[4].append(mm); o += len(v)
        V, N, T, K, Mm = (np.concatenate(x) for x in Z); return V, N, G.derecho(V, N, T), K, Mm, wf(V)
    p.mete('acolchado', *hace(0), 9999, 0, GR['propio_torso'], piso=.64, liviana=1.0, nivel=0, color=.05); p.cercas['acolchado'] = hace(1); p.mete('acolchado_lejos', *hace(0, 9, 4), 9999, 0, GR['propio_torso'], piso=.56, liviana=1.0, nivel=1, color=.05)
def cuello(p, M, V0, W0):
    """El cuello del jubón: parado y abierto, con el forro de lino a la vista. Tapa el borde de la piel."""
    e = p.e; nk = lambda a, r, y, z: p.w('spine_03', (math.sin(a) * r * 1.04, y, z + math.cos(a) * r)); wf = R.cose_de(p, V0, W0)
    def hace(fi):
        n, m = (17, 31)[fi], (4, 7)[fi]; A = np.radians(np.linspace(-158, 158, n)); F = []
        for a_ in A:
            a = a_ + math.pi; g = abs(math.degrees(a_)) / 158; ab = sm(.72, 1.0, g); fil = [nk(a, .083 - .004 * ab, 1.452 - .050 * ab, -.030), nk(a, .078, 1.476 - .050 * ab, -.026), nk(a, .0745 + .012 * ab, 1.508 - .044 * ab, -.020), nk(a, .080 + .030 * ab, 1.524 - .050 * ab, -.018)]; F.append(C.curva(np.array(fil), m))
        F = np.array(F); V = F.reshape(-1, 3); T = C.caras(n, m)[1]; N = C.normales_de(V, T); ce = nk(0, 0, 1.48, -.026); N = N * np.sign((N * (V - ce)).sum(1).mean()); V = V + N * (.0016 * rn(V, 60, p.s0 + 271, 2))[:, None]; t = np.tile(np.linspace(0, 1, m), n); K, Mm, cv, n1 = cuero_viejo(V, N, T, CUERO, p.s0 + 270, 2, .8, .5, .5, .58); K = mez(K, CUERO[1] * 1.10, .8 * sm(.86, 1.0, t)); D = V - N * .0042 * e; K2 = mez(LINO[0], LINO[1], sm(-.2, .5, rn(V, 30, p.s0 + 272, 2))) * (.55 + .45 * t)[:, None]; T = G.derecho(V, N, T); ou = [V, N, T, K, Mm]
        V = np.concatenate([V, D]); N2 = np.concatenate([N, -N]); T2 = np.concatenate([T, T[:, ::-1] + len(D)]); return V, N2, T2, np.clip(np.concatenate([K, K2]), 0, 1), np.concatenate([Mm, np.tile([.92, 0, .08, 0.0], (len(D), 1))]), wf(V)
    p.mete('cuello', *hace(0), 9999, 0, GR['propio_torso'], piso=.42, liviana=.45); p.cercas['cuello'] = hace(1)
CRUZA_1 = [('spine_01', .146, 1.072, .010), ('spine_01', .122, 1.090, .075), ('spine_02', .070, 1.160, .118), ('spine_02', .010, 1.240, .134), ('spine_03', -.052, 1.318, .132), ('spine_03', -.096, 1.396, .100), ('spine_03', -.120, 1.462, .040), ('spine_03', -.120, 1.482, -.020), ('spine_03', -.098, 1.448, -.090), ('spine_03', -.050, 1.360, -.130), ('spine_02', .010, 1.250, -.130), ('spine_01', .070, 1.150, -.110), ('spine_01', .122, 1.090, -.075)]
CRUZA_2 = [(h, -x, y, z) for h, x, y, z in CRUZA_1]
def correaje(p, M, V0, W0):
    """Las dos correas cruzadas del pecho con su argolla: la del carcaj y la que carga el cuerno."""
    e = p.e; wf = R.cose_de(p, V0, W0); campo = M.campo('t', .0230, .05)
    def hace(fi):
        O = []
        for k, (P, off) in enumerate(((CRUZA_1, .0008), (CRUZA_2, .0046))):
            V, T, u, y, q, N, t = cinta(p, P, campo, .034 * e, off * e, (26, 42)[fi], (2, 3)[fi], .0012, True, grueso=.0045 * e); K = pinta_correa(V, u, y, p.s0 + 290 + k, fi, CORREA); K = mez(K, CORREA[1] * 1.15, .55 * (np.abs(y) > .9)) if fi else K; O.append((V, T, K, (.56, 0, .02, 0), 40)); i = int((.30 if k == 0 else .25) * len(q)); o, z, x = q[i], N[i], u_(np.cross(t[i], N[i])); O += pon(HA.hebilla(.044 * e, .040 * e, .0038 * e, fi), o + z * .0078 * e, np.stack([x, np.cross(z, x), z], 1))
            if fi:
                for j in range(2, len(q), 4): v, _, tt = C.torno([(0, .0028), (.0024, .0022), (.0040, 0)], 6); O.append((v * e @ C.u_rot(N[j], .2).T + q[j] + N[j] * .0062 * e, tt, LATON * 1.05, BRONCE, 40))
        if fi:                                                                                              # el cordón que lo cierra al medio, de la argolla al cinto
            ys = np.linspace(1.205, 1.058, 8); hb = lambda y_: 'spine_02' if y_ > 1.11 else 'spine_01'
            for a_, b_ in zip(ys, ys[1:]):
                for sg in (1, -1): O.append(tubo_(pega(np.array([p.w(hb(a_), (sg * .012, a_, .15)), p.w(hb(a_), (0, (a_ + b_) / 2, .15)), p.w(hb(a_), (-sg * .012, b_, .15))]), campo, .0006 * e, 20), .0024 * e, 4, CUERDA * 1.1, (.8, 0, .05, 0)))
        a = pega(np.array([p.w('spine_02', (0, 1.246, .15))]), campo, .0105 * e, 20)[0]; z = campo(a[None])[1][0]; an = np.linspace(0, 2 * math.pi, (9, 19)[fi]); x = u_(np.cross([0, 1.0, 0], z)); yy = np.cross(z, x); v, _, t, _ = C.tubo_malla(np.array([a + (x * math.cos(b) + yy * math.sin(b)) * .0190 * e for b in an]), .0042 * e, (4, 7)[fi]); O.append((v, t, LATON * 1.1, BRONCE, 60)); return O
    duro(p, 'correaje', hace, wf, 'propio_torso', piso=.62, liviana=.40, color=.03)

# ================================================================ el broche y las faldas (los mantos y la capa, en heroina_cazadora_capa.py)
def broche(p, M):
    """La correa que cierra la esclavina delante del cuello, con su hebilla de un lado y su botón del otro."""
    e = p.e; F = campo_de(M.masa('tb', .043, .07)); P = pega(C.curva(np.array([p.w('spine_03', q) for q in ((-.084, 1.424, .075), (-.045, 1.404, .110), (0, 1.396, .125), (.045, 1.404, .110), (.084, 1.424, .075))]), 21), F, .004, 20)
    def hace(fi):
        q = P if fi else P[::4]; D = F(q)[1]; t_ = u_(np.gradient(q, axis=0)); D = u_(D - t_ * (D * t_).sum(1)[:, None]); la = u_(np.cross(t_, D)); v, nn, t = C.correa(q, D, la, .026 * e, .0050 * e, False); O = [(v, t, mez(CORREA[0], CORREA[1], np.clip(.4 + .5 * rn(v, 44, 88, 2), 0, 1)), (.54, 0, .02, 0), 45)]; i = int(len(q) * .74); O += pon(HA.hebilla(.036 * e, .036 * e, .0036 * e, fi, HIERRO_C), q[i] + D[i] * .0080 * e, np.stack([t_[i], np.cross(D[i], t_[i]), D[i]], 1))
        for j in (1, len(q) - 2) if not fi else (3, len(q) - 4): w, _, x = C.torno([(0, .0075), (.0050, .0068), (.0085, .0030), (.0090, 0)] if fi else [(0, .0075), (.0090, 0)], (6, 12)[fi]); O.append((w * e @ C.u_rot(D[j], .2).T + q[j] + D[j] * .0045 * e, x, LATON, BRONCE, 40))
        return O
    duro(p, 'broche', hace, 'spine_03', 'propio_torso', piso=.66, liviana=.5)
def mate(V, K, M, s0, k=.42):
    """Cuero de año y medio a la intemperie: sin brillo, las manchas grandes apagadas (de lejos se leían como satén) y en su lugar el grano, los poros y los rayones, que son finos."""
    h = rn(V, 150, s0, 2); r = rn(V * [1, .16, 1], 95, s0 + 1, 2); K = mez(K, np.broadcast_to(K.mean(0), K.shape), k); K = K * (1 + .17 * h + .10 * rn(V, 62, s0 + 2, 2))[:, None]; K = mez(K, K * .58, .7 * sm(.30, .55, r)); K = mez(K, K * 1.45 + .012, .55 * sm(.42, .66, -r + .3 * h)); M = np.array(np.broadcast_to(M, (len(V), 4)), float); M[:, 0] = np.clip(.93 + .06 * h, .84, 1.0); M[:, 2] = 0; return np.clip(K, 0, 1), M
def faldas(p, M):
    """Dos capas: la falda de lana rota hasta arriba de la rodilla y, encima, las tiras de cuero que cuelgan del cinto, cada una con su largo y su punta."""
    e = p.e; r_ = RO.Ropero(p, M); q = r_.falda('lana', .575 * e, .100, 9, .022, g=.014, off=.010, nu=124, nv=36, dado=8, cadera=.004, alza=lambda th: .085 * e * sm(.35, 1, np.cos(th))); t = R.Tela(q, 2, arrugas=.0055, s0=p.s0 + 5); CP.pliegues(t, 12, .0120 * e, 43, .03, .20); V, u, v, h, s_ = t.V, t.u, t.v, t.h, t.s; a = np.where(u > .5, u - 1, u); la = s_.max(); rg = rn(np.stack([np.cos(u * 6.283) * 4, np.sin(u * 6.283) * 4, h * 9], 1), 1.3, 41, 2); g = h - R.filo(s_, 15, .060, .150, .16) - .010 * rg; g = np.minimum(g, (np.abs(a) - .030 - .085 * sm(.25, 1.0, v)) * 1.1 + .006 * rg)
    for x, al, an in ((.20, .20, .020), (.36, .26, .020), (.50, .30, .030), (.66, .22, .018), (.83, .18, .018)): g = np.minimum(g, (np.abs(u - x - .008 * np.sin(h * 24 + x * 40)) * la - an * np.clip(1 - h / al, 0, 1)) + np.where(h < al, 0, 1.0))
    K, Mm, cv, n1 = QC.lana_verde(V, t.N, t.T, p.s0 + 360, 4, mugre=.9); K = mez(K, K.mean(1, keepdims=True) * c3(1.30, .96, .68), .55); K = mez(K, LANA_V[1] * 1.15, .7 * sm(.014, .003, g)); K = mez(K, BARRO, .72 * sm(.20, .01, h + .07 * rg)); K = mez(K, SANGRE * 1.2, .55 * sm(.25, .5, rn(V, 7, p.s0 + 361, 3)) * sm(.3, .05, h)); Mm = np.broadcast_to(Mm, (len(V), 4)); V1, T1, N1, K1, M1, uv = C.recorta(V, t.T, g, t.N, K, Mm, RO.en_vuelta(np.stack([u, v], 1))); uv = RO.de_vuelta(uv); V1, T1, N1, K1, M1, uv = sin_islas(V1, T1, N1, K1, M1, uv); RO.cuelga(p, 'falda_lana', V1, u_(N1), T1, np.clip(K1, 0, 1), M1, 660, uv=uv, grupo=GR['propio_torso'], piso=.46, liviana=.36, color=.016, borde=36.0, fina=1.1)
    X0, N0 = t.V, t.N; q = r_.falda('tiras', .705 * e, .086, 10, .012, g=.024, off=.014, nu=132, nv=32, dado=4, liso=.35, sobre=.0060, cadera=.010, capas=[(X0, N0, .010)]); t = R.Tela(q, 2, arrugas=.0030, s0=p.s0 + 9); V, u, v, h, s_ = t.V, t.u, t.v, t.h, t.s; nt = 13; r = np.random.default_rng(6); an = np.r_[0, np.cumsum(r.uniform(.8, 1.25, nt))]; an = an / an[-1]; i = np.clip(np.searchsorted(an, u, 'right') - 1, 0, nt - 1); f_ = (u - an[i]) / (an[i + 1] - an[i]); wd = (an[i + 1] - an[i]) * la; co = r.uniform(.0, .095, nt); co[[0, nt - 1]] = (.02, .0); bo = np.minimum(f_, 1 - f_) * wd; rg = rn(np.stack([np.cos(u * 6.283) * 4, np.sin(u * 6.283) * 4, h * 9], 1), 1.6, 51, 2)
    g = np.minimum(h - co[i] - .030 * np.abs(f_ - .5) * 2 * (i % 3 != 1) - .006 * rg, bo - .0062 - .0135 * sm(.08, 1.0, v) + .0022 * rg); g = np.where(v < .10, np.maximum(g, np.minimum(.004, h)), g); K, Mm, _, _ = cuero_viejo(V, t.N, t.T, TIRAS, p.s0 + 370, 4, pelado=.55); K = K * (np.array([1.0, .86, 1.10, .93])[i % 4])[:, None]; K = mez(K, TIRAS[1] * 1.18, .95 * sm(.0135, .0045, np.minimum(bo - .0062 - .0135 * sm(.08, 1.0, v), h - co[i]))); K = mez(K, TIRAS[2] * .9, .55 * sm(.0022, .0008, np.abs(bo - .0062 - .0135 * sm(.08, 1.0, v) - .0135))); K = mez(K, BARRO, .5 * sm(.16, .02, h - co[i] + .05 * rg)); K = mez(K, SANGRE * 1.2, .5 * sm(.28, .5, rn(V, 8, p.s0 + 371, 3))); K, Mm = mate(V, K, Mm, p.s0 + 372)
    Mm = np.broadcast_to(Mm, (len(V), 4)); V1, T1, N1, K1, M1, uv = C.recorta(V, t.T, g, t.N, K, Mm, RO.en_vuelta(np.stack([u, v], 1))); uv = RO.de_vuelta(uv); V1, T1, N1, K1, M1, uv = sin_islas(V1, T1, N1, K1, M1, uv, minimo=.004); RO.cuelga(p, 'tiras', V1, u_(N1), T1, np.clip(K1, 0, 1), M1, 860, uv=uv, grupo=GR['propio_torso'], piso=.52, liviana=.38, color=.020, borde=44.0, fina=1.2)

# ================================================================ brazos y piernas
def vendas(p, M, b, s, ts, lados, g, alza, cols, dado=1, ladea=.10, nudo=0.0):
    """Vueltas de venda montadas una sobre otra, cada una apenas torcida: por vuelta, el canto de afuera (claro) y el que se mete debajo de la siguiente (hondo). Da V, N, T, color."""
    c = p.c; r = np.random.default_rng(dado); A = np.linspace(0, 2 * math.pi, lados + 1)[:-1]; F, K = [], []
    for i, (a, b_) in enumerate(zip(ts, ts[1:])):
        fi, la = r.uniform(0, 6.28), ladea * r.uniform(.5, 1.2) * (b_ - a) * 2.2; cl = np.float64(r.uniform(-.14, .14))
        for t, h, q in ((a, g + alza, 1.0), (b_, g, .0)):
            P = []
            for an in A: tt = t + la * math.cos(an - fi); R_ = c.giro_m(b, s); d = math.cos(an) * R_[:, 0] + math.sin(an) * R_[:, 2]; P.append(c.m(b, (0, tt, 0), s) + d * (M.r(b, float(np.clip(tt, .0, 1.0)), s, round(math.degrees(an) / 15) * 15) + h))
            F.append(P); k = mez(cols[0], cols[1], np.clip(.55 + cl + .5 * rn(np.array(P), 40, dado + i, 2), 0, 1)) if q else mez(cols[0] * .80, cols[2], np.clip(.35 + .5 * rn(np.array(P), 30, dado + 50 + i, 2), 0, 1)); K.append(k)
    F = np.array(F); V = F.reshape(-1, 3); T = C.caras(len(F), lados + 0, cerrada=False)[1]; n, m = len(F), lados; T = np.array([z for i in range(n - 1) for j in range(m) for z in ((i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m), (i * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m))], np.int32); N = C.normales_de(V, T); ej = np.repeat(F.mean(1), m, 0); si = np.sign(((V - ej) * N).sum(1).mean()); N = N * si; return V, N, G.derecho(V, N, T), np.concatenate(K)
def cordones(p, M, b, s, t0, t1, g, vueltas, fi, r=.0030, puntas=True, dado=3):
    """El cordón cruzado: dos hélices que se cruzan adelante y atrás, con su nudo arriba."""
    c = p.c; n = (15, 34)[fi]; O = []; R_ = c.giro_m(b, s)
    def punto(t, an, h): d = math.cos(an) * R_[:, 0] + math.sin(an) * R_[:, 2]; return c.m(b, (0, t, 0), s) + d * (M.r(b, float(np.clip(t, 0, 1)), s, round(math.degrees(an) / 15) * 15) + h), d
    for sg in (1, -1):
        q = [punto(t, sg * (x * vueltas * 2 * math.pi) + math.pi / 2, g + (.0012 if sg > 0 else .0)) for x, t in zip(np.linspace(0, 1, n), np.linspace(t0, t1, n))]; P, D = np.array([a for a, _ in q]), np.array([d for _, d in q])
        if fi: v, _, t, _ = C.tubo_malla(P, r * p.e, 4)
        else: t_ = u_(np.gradient(P, axis=0)); la = u_(np.cross(t_, D)) * r * 1.5 * p.e; v = np.stack([P - la, P + la], 1).reshape(-1, 3); v = v + np.repeat(D, 2, 0) * r * p.e; t = C.caras(n, 2)[1]; N_ = C.normales_de(v, t); t = t if (N_ * np.repeat(D, 2, 0)).sum() > 0 else t[:, ::-1]
        O.append((v, t, CUERDA * (1 + .25 * rn(v, 70, dado, 2))[:, None], (.82, 0, .05, 0), 70))
    return O
def sueltas(O):
    """Varias mallas (V, N, T, color, materia) en una."""
    Z = [[], [], [], [], []]; o = 0
    for v, n, t, k, m in O: Z[0].append(v); Z[1].append(n); Z[2].append(np.asarray(t) + o); Z[3].append(np.clip(np.broadcast_to(k, (len(v), 3)), 0, 1)); Z[4].append(np.broadcast_to(np.asarray(m, float), (len(v), 4))); o += len(v)
    return tuple(np.concatenate(x) for x in Z)
def brazos(p, M):
    """El lino vendado del codo a la muñeca, el cordón cruzado en el derecho y, en el izquierdo, el brazal de cuero duro: ahí pega la cuerda y ahí se posa el halcón (las rayas son de sus garras)."""
    e = p.e; cod = campo_de(M.masa('b', .012, .01))
    for l, s in (('l', 1), ('r', -1)):
        h = ['lowerarm_' + l, 'hand_' + l]; parte = 3 if l == 'l' else 5; at = lambda V: (lambda t: p.tabla(len(V), **{h[0]: 1 - sm(.97, 1.06, t), h[1]: sm(.97, 1.06, t)}))(p.a_lo_largo(V, h[0], h[1]))
        for fi in (1, 0): n = (8, 13)[fi]; V, N, T, K = vendas(p, M, 'lowerarm', s, np.linspace(1.035, .34, n), (9, 16)[fi], .0095 * e, .0052 * e, LINO, 21 + s); K = mez(K, BARRO * 1.2, .40 * sm(.1, .5, rn(V, 16, p.s0 + 401 + s, 3))); K = mez(K, SANGRE * 1.3, .70 * sm(.34, .52, rn(V, 13, p.s0 + 404 + s, 2)) * (s < 0)); X = (V, N, T, K, np.tile([.92, 0, .08, 0.0], (len(V), 1)), at(V)); (p.cercas.__setitem__(f'venda_{l}', X) if fi else p.mete(f'venda_{l}', *X, 9999, parte, GR['propio_manos'], piso=.44, liviana=.42))
        if s < 0: duro(p, 'cordon_brazo', lambda fi: cordones(p, M, 'lowerarm', s, 1.0, .36, .0150 * e, 1.5, fi, .0028), at, 'propio_manos', parte=parte, piso=.6, liviana=1.0, nivel=0); continue
        ts, aro = np.linspace(.985, .30, 9), lambda fi: (15, 25)[fi]                                      # ---- el brazal
        def hace(fi):
            m = aro(fi); n = (6, 12)[fi]; ab = np.radians(np.linspace(-128, 128, m)); R_ = p.c.giro_m('lowerarm', s); dentro = math.pi * .5; F = []; tt = np.linspace(.30, .965, n)
            for t in tt: F.append([p.c.m('lowerarm', (0, t + .022 * math.cos(a * 1.4) * (1 if t > .6 else -1), 0), s) + (math.cos(a + dentro) * R_[:, 0] + math.sin(a + dentro) * R_[:, 2]) * (M.r('lowerarm', float(np.clip(t, 0, 1)), s) + (.0190 + .0035 * sm(.5, .25, t)) * e) for a in ab])
            F = np.array(F); V = F.reshape(-1, 3); T = C.caras(n, m)[1]; N = C.normales_de(V, T); ce = np.repeat(np.array([p.c.m('lowerarm', (0, t, 0), s) for t in tt]), m, 0); si = np.sign(((V - ce) * N).sum(1).mean()); N = N * si; T = G.derecho(V, N, T); A_, B_ = np.tile(ab, n), np.repeat(tt, m); K, Mm, cv, n1 = cuero_viejo(V, N, T, CUERO, p.s0 + 410, 2, .8, .45, .5, .52); bo = np.minimum((1 - np.abs(A_) / ab[-1]) * .09, np.minimum(B_ - .30, .965 - B_) * .24); K = mez(K, CUERO[1] * 1.14, .85 * sm(.006, .0015, bo)); K = mez(K, CUERO[2] * .9, .7 * sm(.0030, .0010, np.abs(bo - .0125))) if fi else K
            for x0, t0, t1 in ((-.50, .44, .66), (-.30, .41, .70), (-.10, .45, .68)): d = np.abs(A_ - x0 - .5 * (B_ - .55)); K = mez(K, CUERO[1] * 1.25, .85 * sm((.16, .05)[fi], .0, d) * (B_ > t0) * (B_ < t1)); K = mez(K, CUERO[2] * .8, .9 * sm(.022, .0, np.abs(d - .03)) * (B_ > t0) * (B_ < t1)) if fi else K
            O = [(V, N, T, K, Mm), (V - N * .0045 * e, -N, T[:, ::-1], np.tile(FORRO[0], (len(V), 1)), np.tile([.9, 0, 0, 0.0], (len(V), 1)))]
            for t in (.38, .62, .86):                                                                      # las tres correas que lo cierran por dentro del brazo, con su hebilla
                a = np.radians(np.linspace(112, 248, (6, 14)[fi])); P = np.array([p.c.m('lowerarm', (0, t, 0), s) + (math.cos(q + dentro) * R_[:, 0] + math.sin(q + dentro) * R_[:, 2]) * (M.r('lowerarm', t, s) + .0205 * e) for q in a]); D = u_(P - p.c.m('lowerarm', (0, t, 0), s)); v, nn, tr = C.correa(P, D, R_[:, 1], .017 * e, .0035 * e, False); O.append((v, nn, G.derecho(v, nn, tr), CORREA[0] * (1 + .3 * rn(v, 50, 5, 2))[:, None], (.56, 0, .02, 0)))
                if fi: j = len(P) // 2; vv, N2, t2, k2, m2 = C.junta_piezas(pon(HA.hebilla(.020 * e, .022 * e, .0024 * e, 1), P[j] + D[j] * .0055 * e, np.stack([u_(np.cross(R_[:, 1], D[j])), R_[:, 1], D[j]], 1))); O.append((vv, N2, G.derecho(vv, N2, t2), k2, m2))
            V, N, T, K, Mm = sueltas(O); return V, N, T, K, Mm, at(V)
        p.mete('brazal', *hace(0), 9999, parte, GR['propio_manos'], piso=.5, liviana=.45); p.cercas['brazal'] = hace(1)
def manos(p, M):
    """Manos de tiradora: nudillos marcados, uñas cortas, callos. La izquierda lleva el cuero del puño en la palma; la derecha, el guante de tres dedos (índice, medio y anular) atado a la muñeca. Desnudas, con su antebrazo (grupo 20), para cuando se viste de otra cosa."""
    e, PI = p.e, QC.PIEL
    def antebrazo(c, sd): brazo(c, sd); [c.cap(c.m('lowerarm', (x, .52, z), sd), c.m('lowerarm', (x * .8, 1.0, z), sd), .0044 * e, .0034 * e, k=.007) for x, z in ((.004, .0140), (-.004, .0150))]
    for l, s in (('l', 1), ('r', -1)):
        H = p.post.i[f'hand_{l}']; Rm = qmat(p.Qp[H]) * n3(s, 1, 1); dor = -Rm[:, 0]
        def piel_(K, V, N, a, cv):
            O = p.manos[l]; tip = np.min([np.linalg.norm(V - np.asarray(O[n][3]), axis=1) for n in range(5)], 0); nu = np.min([np.linalg.norm(V - np.asarray(O[n][k]), axis=1) for n in range(5) for k in (1, 2)], 0); nk = np.min([np.linalg.norm(V - np.asarray(O[n][0]), axis=1) for n in range(4)], 0); K = mez(K, QC.RUBOR * [1.0, 1.12, 1.15], .42 * np.maximum(sm(.012, .005, nu), sm(.016, .006, nk) * ((N @ dor) > .2))); K = mez(K, BARRO * 1.1, .50 * sm(.1, .5, rn(V, 30, p.s0 + 421 + s, 3)) * sm(-.06, .03, a)); K = mez(K, c3(.330, .215, .165), .35 * sm(.012, .003, tip))
            for n in range(5): d = u_(np.asarray(O[n][3]) - np.asarray(O[n][2])); o = np.asarray(O[n][3]) + d * .001; v = V - o; al = v @ d; pr = v - al[:, None] * d; di = np.linalg.norm(pr, axis=1); k = (np.abs(al) < .0075) & ((u_(pr) @ dor) > .62) & (di < .013); K[k] = K[k] * .35 + c3(.690, .560, .470) * .65
            d, t = QC.linea((V - p.Tp[H]) @ Rm[:, 1:], [(.026, .020), (.040, .006), (.060, -.004)]); return mez(K, np.minimum(PI * [1.20, 1.10, 1.06], 1), .7 * sm(.0022, .0006, d) * ((N @ dor) > .3) * (s < 0))      # la cicatriz vieja del dorso
        i = p.post.i[f'lowerarm_{l}']; a0 = p.Tp[i]; ax = u_(p.Tp[H] - a0); L = np.linalg.norm(p.Tp[H] - a0); t_ = lambda V: (V - a0) @ ax / L; m = p.mano(l, PI * [.99, .97, .96], 440, brazo=antebrazo, manga=lambda V: (t_(V) + .10) * .2, pinta=piel_, ceniza=.12, seca=.55, piso=.55); m.grupo = np.full(len(m.T), GR['piel_manos']); m.fina = 2.6; m.liviana = .40
        V, N, T, K = m.V.copy(), m.N, m.T, m.C.copy(); W = np.zeros((len(V), p.nb)); np.put_along_axis(W, np.asarray(m.I, int), np.asarray(m.W), 1); O = p.manos[l]; D = np.stack([C.camino(V, O[n])[1] for n in range(5)], 1); n_ = D.argmin(1); tf = np.zeros(len(V))
        for k in range(5): q = n_ == k; tf[q] = C.camino(V[q], O[k])[0] if q.any() else 0
        a = (V - p.Tp[H]) @ Rm[:, 1]; z = (V - p.Tp[H]) @ Rm[:, 2]; r1 = rn(V, 90, p.s0 + 425, 2)
        gu = np.where(n_ < 3, 1.0, 0) * sm(.0, .12, tf + 9 * (a > .07)) if s < 0 else 0 * a; nud = np.mean([(np.asarray(O[k][0]) - p.Tp[H]) @ Rm[:, 1] for k in range(4)]); pal = (a < nud + .004) & (n_ < 4) | (a < .030)      # la palma entera, hasta los nudillos
        cu_ = (pal & (a > -.02) & ((N @ dor) < .55)) if s > 0 else ((n_ < 3) & (a > nud - .012)) | (pal & (np.abs(z - .004) < .011) & (a > -.01)) | (np.abs(a - .004) < .012)
        cu_ = cu_.astype(float); cu_ = G.parejo(cu_[:, None], T, 3)[:, 0]; ex = cu_ > .5; V = V + N * (.0019 * e * sm(.3, .7, cu_) + .0010 * e * np.exp(-((cu_ - .55) / .16) ** 2))[:, None]; Kc, Mc, cv, n1 = cuero_viejo(V, N, T, GUANTE, p.s0 + 430 + s, 3, .60, .45, .30, .54); Kc = mez(Kc, CUERO[2] * .9, .55 * sm(.020, .007, np.min([np.linalg.norm(V - np.asarray(O[n][3]), axis=1) for n in range(3)], 0)) * (s < 0)); K = np.where(ex[:, None], mez(Kc, GUANTE[1] * 1.35, .6 * np.exp(-((cu_ - .55) / .12) ** 2)), K); Mm = np.where(ex[:, None], Mc, [.54, 0, .22, 0.0]); V, T, N, K, Mm, W, cu_ = C.recorta(V, T, (t_(V) - .90) * .2, N, K, Mm, W, cu_[:, None])
        p.mete(f'mano_propia_{l}', V, u_(N), T, K, Mm, W, 560, 3 if l == 'l' else 5, GR['propio_manos'], None, .030, .36, piso=.52, fina=2.0)
def gancho(p):
    """Dónde queda la cuerda en los tres dedos doblados de la derecha (metros, en el marco de la mano) y los giros de esos dedos."""
    e = p.esq; q = e.q.copy(); Z = lambda g: qnor(np.array([0, 0, math.sin(math.radians(g) / 2), math.cos(math.radians(g) / 2)])); q[e.i['dedo_r_1']] = qmul(q[e.i['dedo_r_1']], Z(GANCHO[0])); q[e.i['dedo_r_2']] = qmul(q[e.i['dedo_r_2']], Z(GANCHO[1])); T, Q = e.mundo(q); T0, Q0 = e.mundo(); O = p.manos['r']; i, h = e.i['dedo_r_2'], e.i['hand_r']; P = np.mean([T[i] + qrot(qmul(Q[i], qinv(Q0[i])), np.asarray(O[n][2]) - T0[i]) for n in (0, 1)], 0); Rm = qmat(Q[h]) * n3(-1, 1, 1); return qrot(qinv(Q[h]), P + Rm @ n3(.0045, -.0060, 0) - T[h]), T0, Q0
GANCHO = (26.0, 66.0)
def a_la_rodilla(p, V, n): t = p.a_lo_largo(V, f'thigh_{n}', f'calf_{n}'); k = .5 * sm(.86, 1.04, t); return p.tabla(len(V), **{f'thigh_{n}': 1 - k, f'calf_{n}': k})
def piernas(p, M):
    """El calzón de cuero flaco, arrugado en la rodilla; las canillas vendadas; las botas de andar sin ruido, de suela blanda, con el cordón cruzado hasta la rodilla."""
    e = p.e; LEGS = ['pelvis'] + [f'{h}_{l}' for l in 'lr' for h in ('thigh', 'calf')]
    def esculpe(c):
        M.masa('p', .0075, .045, 0, en=c); c.huevo(p.w('pelvis', (0, .940, -.018)), n3(.138, .098, .112) * e, p.c.giro_w('pelvis'), k=.06); c.cap(p.w('pelvis', (0, .985, -.012)), p.w('spine_01', (0, 1.030, -.012)), .114 * e, .106 * e, k=.05, chata=(p.c.giro_w('pelvis')[:, 2], 1.24))
        for l in (1, -1): m = c.m; c.cap(m('thigh', (0, .52, -.004), l), m('thigh', (0, 1.0, 0), l), M.r('thigh', .5, l) + .011, M.r('thigh', .97, l) + .013, k=.05); c.cap(m('calf', (0, -.02, 0), l), m('calf', (0, .30, -.010), l), M.r('calf', .02, l) + .013, M.r('calf', .30, l) + .009, k=.05); c.huevo(m('calf', (0, -.02, .036), l), n3(.038, .062, .020) * e, c.giro_m('calf', l), k=.006, tag=3)
    def pinta(V, N, T, tg, s0): K, Mm, cv, n1 = cuero_viejo(V, N, T, CALZON, s0, 4, .7, .5, .5, .72); K, Mm = mate(V, K, Mm, s0 + 9, .30); K = mez(K, CUERO[1] * .92, .75 * (tg == 3)); K = mez(K, BARRO, .45 * sm(.60, .28, V[:, 1] + .07 * n1)); return K, Mm, cv, n1
    cose(p, 'calzon', esculpe, 580, 'propio_piernas', 440, h=.0058, pinta=pinta, pesos=LEGS, piso=.48, liviana=.34, fina=1.0, pliega=lambda c: [q for l in (1, -1) for q in ((c.m('thigh', (0, .14, 0), l), c.m('thigh', (0, .98, 0), l), .084, .0080, .036, 1.0), (c.m('calf', (0, -.14, 0), l), c.m('calf', (0, .50, 0), l), .068, .0080, .026, .8))], corta=lambda V, tg: np.minimum(p.w('spine_01', (0, 1.028, 0))[1] - V[:, 1], (.50 - a_lo(p, V, 'calf', 'foot')) * .4))
    r_ = RO.Ropero(p, M)
    for l, n in ((1, 'l'), (-1, 'r')):
        ca = f'calf_{n}'
        for fi in (1, 0): V, N, T, K = vendas(p, M, 'calf', l, np.linspace(.12, .60, (7, 11)[fi]), (10, 17)[fi], .0125 * e, .0055 * e, LINO, 31 + l, .07); K = mez(K, BARRO * 1.25, .34 * sm(.05, .5, rn(V, 14, p.s0 + 451 + l, 3))); X = (V, N, T, K * 1.04, np.tile([.92, 0, .08, 0.0], (len(V), 1)), p.tabla(len(V), **{ca: 1.0})); (p.cercas.__setitem__(f'canilla_{n}', X) if fi else p.mete(f'canilla_{n}', *X, 9999, 0, GR['propio_pies'], piso=.42, liviana=.42))
        for fi in (1, 0): V, N, T, K = vendas(p, M, 'thigh', l, np.linspace(.50, 1.02, (6, 10)[fi]), (9, 17)[fi], .0120 * e, .0050 * e, (CALZON[0] * 1.25, CALZON[1] * 1.15, CALZON[2]), 61 + l, .10); K = mez(K, BARRO * 1.2, .30 * sm(.05, .5, rn(V, 14, p.s0 + 461 + l, 3))); X = (V, N, T, K, np.tile([.80, 0, .05, 0.0], (len(V), 1)), a_la_rodilla(p, V, n)); (p.cercas.__setitem__(f'muslo_{n}', X) if fi else p.mete(f'muslo_{n}', *X, 9999, 0, GR['propio_piernas'], piso=.42, liviana=.42))
        def bota(c):
            m = c.m; B = c.giro_w('foot', l); R.zapato(c, l, 1.06, 0.0, 1.06, 2, 6); c.cap(m('calf', (0, .42, -.005), l), m('calf', (0, .70, -.006), l), M.r('calf', .42, l) + .0205, M.r('calf', .70, l) + .0165, k=.02, tag=2); c.cap(m('calf', (0, .68, -.006), l), m('calf', (0, .98, -.002), l), M.r('calf', .70, l) + .0165, M.r('calf', .92, l) + .0165, k=.02, tag=2)
            c.tubo([m('calf', (math.cos(a) * (M.r('calf', .44, l) + .0175), .44 + .018 * math.sin(a * 2 + 1) - .020 * math.sin(a), math.sin(a) * (M.r('calf', .44, l) + .0175)), l) for a in np.linspace(0, 2 * math.pi, 21)], .0068 * e, k=.005, tag=3); L = c.largo('calf', l); c.caja(m('calf', (0, .30, 0), l), n3(.2, .13 * L, .2), c.giro_m('calf', l), k=.003, op=QUITA, tag=4); c.cap(m('calf', (0, .34, -.003), l), m('calf', (0, .56, -.003), l), M.r('calf', .40, l) + .0150, M.r('calf', .56, l) + .0120, k=.002, op=QUITA, tag=4)
        def pinta(V, N, T, tg, s0): K, Mm, cv, n1 = cuero_viejo(V, N, T, BOTA, s0, 4, .85, .5, .5, .58); K = np.where((tg == 6)[:, None], BOTA[2] * 1.25 * (1 + .3 * n1)[:, None], K); K = mez(K, BOTA[1] * 1.08, .6 * (tg == 3)); K[tg == 4] = BOTA[2] * .6; return mez(K, BARRO * 1.15, .66 * sm(.120, .012, V[:, 1] + .045 * n1)), Mm, cv, n1
        cose(p, f'bota_{n}', bota, 440, 'propio_pies', 460 + l, h=.0046, pinta=pinta, pesos=[f'{h}_{n}' for h in ('calf', 'foot', 'ball')], piso=.50, liviana=.34, fina=1.7, pliega=lambda c: [(c.m('calf', (0, .46, 0), l), c.m('calf', (0, 1.03, 0), l), .060, .0070, .026, .8)])
        duro(p, f'cordon_{n}', lambda fi: cordones(p, M, 'calf', l, .94, .14, .0215 * e, 2.5, fi, .0031, dado=5 + l), lambda V: (lambda t: p.tabla(len(V), **{ca: 1.0}))(0), 'propio_pies', piso=.62, liviana=1.0, nivel=0)

# ================================================================ la cintura: dos cintos, el cuchillo de monte, el morral y el cuerno de brasa
def tubo_(P, r, lados, col, m, canto=70): v, _, t, _ = C.tubo_malla(np.asarray(P, float), r, lados); return (v, t, col, m, canto)
def torno_(perf, n, col, m, canto=40): v, _, t = C.torno(perf, n); return (v, t, col, m, canto)
def cuchillo(fi):
    """El cuchillo de monte en su vaina. Y hacia el pomo, el origen en la boca de la vaina, el canto ancho en x."""
    O = []; k = lambda x: np.asarray(x, float); S = [(-.265, .004, .004), (-.240, .012, .0065), (-.16, .0195, .0088), (-.06, .0225, .0100), (.0, .0235, .0110)] if fi else [(-.265, .004, .004), (-.18, .0190, .0085), (.0, .0235, .0110)]
    an = np.linspace(0, 2 * math.pi, (6, 12)[fi] + 1)[:-1]; L_ = np.array([[(math.copysign(abs(math.cos(a)) ** .7, math.cos(a)) * w + .010 * (y / -.265) ** 2, y, math.sin(a) * g) for a in an] for y, w, g in S]); v, t = C.loft(L_); kk = mez(CORREA[0], CORREA[1], np.clip(.35 + .6 * rn(v, 40, 71, 2) + .4 * sm(.014, .021, np.abs(v[:, 0])), 0, 1)); O.append((v, t, kk, (.52, 0, .02, 0), 40))
    for y, w, g in ((-.022, .0245, .0122), (-.215, .0165, .0085)): L_ = np.array([[(math.copysign(abs(math.cos(a)) ** .7, math.cos(a)) * w + .010 * (y / -.265) ** 2, y + d, math.sin(a) * g) for a in an] for d in (-.010, .010)]); v, t = C.loft(L_); O.append((v, t, LATON * .95, BRONCE, 30))
    g_ = [(-.040, .012, .0052), (0, .010, .0068), (.040, .012, .0052)]; L_ = np.array([[(x, y + math.cos(a) * r, math.sin(a) * r * 1.2) for a in np.linspace(0, 2 * math.pi, (4, 7)[fi] + 1)[:-1]] for x, y, r in g_]); v, t = C.loft(L_); O.append((v, t, HIERRO_C, METAL, 40))
    y = np.linspace(.018, .112, (4, 11)[fi]); O.append(tubo_(np.stack([0 * y, y, 0 * y], 1), np.interp(y, [.018, .05, .085, .112], [.0105, .0128, .0112, .0135]), (6, 10)[fi], HUESO[0], (.50, 0, .12, 0))); v, t, _, m, c_ = O[-1]; O[-1] = (v, t, mez(HUESO[0], mez(HUESO[1], HUESO[2], sm(.1, .6, rn(v * [1, .2, 1], 190, 72, 2))), np.clip(.5 + rn(v, 60, 73, 2), 0, 1)), m, c_); O.append(torno_([(0, .110), (.0140, .112), (.0160, .121), (.0120, .131), (0, .134)], (6, 10)[fi], LATON, BRONCE)); return O
def cuerno(fi):
    """El cuerno de brasa: un cuerno de buey con la tapa de latón calada. Adentro, yesca y un carbón que no se apaga: se lleva el fuego de un campamento al otro. Y arriba; el origen, donde cuelga."""
    O = []; n = (6, 15)[fi]; t = np.linspace(0, 1, n); P = np.stack([.0 + .030 * np.sin(t * 2.1) * t, -.050 - .150 * np.sin(t * 1.45) / math.sin(1.45), .085 * t ** 2.1], 1); r = np.interp(t, [0, .10, .45, .8, 1], [.0325, .0315, .0225, .0110, .0035]); v, tt, _, m, c = tubo_(P, r, (8, 14)[fi], HUESO[0], (.36, 0, .22, 0)); al = C.camino(v, P)[0] / (n - 1); K = mez(HUESO[1] * .95, c3(.235, .165, .115), sm(.25, 1.0, al + .18 * rn(v * [1, .4, 1], 70, 74, 2))); K = mez(K, HUESO[2], .5 * sm(.1, .5, rn(v * [1, .25, 1], 130, 75, 2))); ca = np.clip(1 - al / .62, 0, 1) ** 1.3; K = mez(K, c3(.90, .230, .030), .92 * ca); O.append((v, tt, K, np.stack([0 * ca + .36, 0 * ca, 0 * ca + .22, .34 * ca], 1), 80))      # (el asta deja pasar la luz: junto a la boca se ve el carbón por dentro)
    q = (8, 14)[fi]; O.append(torno_([(.0335, -.062), (.0352, -.056), (.0352, -.044), (.0320, -.036), (.0230, -.024), (.0110, -.016), (0, -.014)], q, LATON, BRONCE)); O.append(torno_([(.0240, -.118 + .010), (.0262, -.116 + .010), (.0262, -.106 + .010), (.0240, -.104 + .010)], q, LATON * .95, BRONCE)) if fi else None
    for s in (1, -1): O.append(tubo_([(s * .030, -.046, 0), (s * .020, -.020, 0), (0, .002, 0)], .0026, (3, 5)[fi], CUERDA * .9, (.8, 0, .05, 0)))
    return O
def brasa(fi):
    """Lo que se ve encendido por los calados de la tapa."""
    O = []; 
    for a in np.linspace(0, 2 * math.pi, 7)[:-1]: d = u_(n3(math.cos(a), .78, math.sin(a))); o = n3(math.cos(a) * .0272, -.0285, math.sin(a) * .0272) + d * .0012; x = u_(np.cross(d, [0, 1.0, 0])); y = np.cross(x, d); h = (4, 7)[fi]; w = np.linspace(0, 2 * math.pi, h + 1)[:-1]; v = np.array([o] + [o + (x * math.cos(b) * .0100 + y * math.sin(b) * .0118) for b in w]); O.append((v, np.array([(0, 1 + i, 1 + (i + 1) % h) for i in range(h)], np.int32), np.array([c3(1.0, .74, .30)] + [c3(.98, .42, .10)] * h), (.4, 0, .2, .85), 60))
    return O
def cinturon(p, M):
    e = p.e; up = p.c.giro_w('spine_01') @ n3(0, 1, 0); alto = lambda V: p.altura_pesos(V); pa = p.panos['falda']; campo = M.campo('tp', RO.CINTO_G, .03)
    def vuelta_(n, y, off, ladea=0.0, lado_=0.0): return cerco(p.c, campo, 'spine_01' if y > 1.02 else 'pelvis', y, n, off=off, ladea=ladea, lado=lado_)
    def banda(P, D, an, gr, fi, tono, s0):
        x = np.array([-1, -.82, 0, .82, 1.0]) if fi else np.array([-1, 0, 1.0]); al = (np.array([0, 1, .80, 1, 0]) if fi else np.array([0, 1, 0])) * gr; V = np.stack([P + up * a * an / 2 + D * h for a, h in zip(x, al)], 1).reshape(-1, 3); T = C.caras(len(P), len(x), cerrada=True)[1]; N = C.normales_de(V, T); T = T if (N * np.repeat(D, len(x), 0)).sum() > 0 else T[:, ::-1]; k = mez(tono[0], tono[1], np.clip(.25 + .5 * rn(V, 34, s0, 2) + .45 * (np.abs(np.tile(x, len(P))) > .8), 0, 1)); return (V, T, mez(k, tono[2], .55 * sm(.0, .45, rn(V, 14, s0 + 1, 3))), (.54, 0, .02, 0), 50)
    def hace(fi):
        n = (26, 42)[fi]; O = []; P, D, th = vuelta_(n, 1.044, .0015); O.append(banda(P, D, .062 * e, .0090 * e, fi, CORREA, p.s0 + 500)); f_ = D[0]; x_ = u_(np.cross(up, f_)); o = P[0] + f_ * .0112 * e + x_ * .012 * e; B = np.stack([x_, np.cross(f_, x_), f_], 1); O += pon(HA.hebilla(.064 * e, .070 * e, .0056 * e, fi, HIERRO_C * 1.05), o, B)
        q = np.array([o + x_ * (-.040 - .010 * t) * e + up * (.004 - .170 * t) * e + f_ * (.006 + .016 * math.sin(t * 2.4) + .024 * t) for t in np.linspace(0, 1, (4, 10)[fi])]); v, nn, t = C.correa(q, np.tile(f_, (len(q), 1)), x_, np.linspace(.036, .028, len(q)) * e, .0048 * e, False); O.append((v, t, CORREA[0] * .95, (.56, 0, 0, 0), 45))
        P2, D2, th2 = vuelta_(n, .992, .0030, 0.0, -.072); O.append(banda(P2, D2, .040 * e, .0078 * e, fi, (CUERO[0], CUERO[1], CUERO[2]), p.s0 + 510)); k = int(n * ((360 - 30) / 360)); f_, a = D2[k], P2[k]; x_ = u_(np.cross(up, f_)); O += pon(HA.hebilla(.046 * e, .050 * e, .0044 * e, fi), a + f_ * .0098 * e, np.stack([x_, np.cross(f_, x_), f_], 1))
        for g in (range(26) if fi else ()): j = int((g + .5) * n / 26) % n; v, _, t = C.torno([(0, .0030), (.0030, .0022), (.0044, 0)], 7); O.append((v * e @ np.stack([u_(np.cross(up, D[j])), D[j], up], 1).T + P[j] + D[j] * .0092 * e, t, LATON_C * .9, BRONCE, 40)) if abs(((g + .5) / 26 + .5) % 1 - .5) > .08 else None
        return O
    duro(p, 'cintos', hace, alto, 'propio_cinto', piso=.5, liviana=.42); uv = lambda q: RO._uv_falda(p, pa, np.asarray(q)[None])[0]; P, D, th = vuelta_(72, .984, .012, 0.0, -.072); en = lambda g: (lambda k: (P[k], u_(D[k] * [1, 0, 1])))(int(round((g % 360) / 360 * 72)) % 72)
    def cuelga_(nom, O_de, a, f_, giro, cae_, zona=0, k=1.0):
        x_ = u_(np.cross([0, 1.0, 0], f_)); g = math.radians(giro); ux = u_(x_ * math.cos(g) + n3(0, 1, 0) * math.sin(g)); uy = np.cross(f_, ux); B = np.stack([ux, uy, f_], 1); c_ = uv(a - uy * cae_ * e)
        for fi in (1, 0):
            V, N, T, K, Mm = C.junta_piezas(pon([(np.asarray(v) * e * k, *r) for v, *r in O_de(fi)], a, B)); u2 = np.tile(c_, (len(V), 1))
            if fi: p.cercas[nom] = (V, N, G.derecho(V, N, T), np.clip(K, 0, 1), Mm, u2, 'tela')
            else: RO.cuelga(p, nom, V, N, G.derecho(V, N, T), np.clip(K, 0, 1), Mm, 9999, uv=u2, grupo=GR['propio_cinto'], piso=.50, liviana=.42, color=.02)
    a, f_ = en(38); cuelga_('cuchillo', cuchillo, a + f_ * .016 * e + n3(0, .010, 0), f_, -20, .12, k=1.06)                                  # el cuchillo, adelante a su izquierda, con el mango al alcance de la derecha
    def morral(fi):
        w, h, g = .108, .122, .052; cu_ = lambda k: (k.caja((0, -h * .55, g * .40), (w * .43, h * .40, g * .30), None, .016, k=.02), k.huevo((0, -h * .68, g * .56), (w * .44, h * .30, g * .42), k=.03)); ta = lambda k: (k.caja((0, -h * .30, g * .76), (w * .485, h * .27, .0036), f.rot((1, 0, 0), -.10), .003, k=.012), k.cap((-w * .44, -h * .045, g * .40), (w * .44, -h * .045, g * .40), g * .40, k=.012, chata=((0, 1.0, 0), 2.2)), k.huevo((0, -h * .56, g * .92), (w * .30, h * .12, .0050), k=.02)); col = lambda t: (lambda V: mez(t[0], t[1], np.clip(.3 + .6 * rn(V, 24, 530, 2) + .5 * sm(-.2, .1, V[:, 1] / h + .1), 0, 1)))
        return [R.masita(cu_, (120, 300)[fi], col(BOTA), (.62, 0, .02, 0), h=.0045, dado=4), R.masita(ta, (70, 190)[fi], col(TIRAS), (.56, 0, .02, 0), h=.0036, dado=5)] + pon(HA.hebilla(.022, .024, .0026, fi), n3(0, -h * .58, g * 1.02))
    a, f_ = en(118); cuelga_('morral', morral, a, f_, 0, .06)
    a, f_ = en(-50); a = a + f_ * .024 * e - n3(0, .050 * e, 0); x_ = u_(np.cross([0, 1.0, 0], f_)); B = np.stack([x_, n3(0, 1, 0), f_], 1); ce = a + B @ n3(0, -.140, .014) * e; p.esq.cadena('cuelga_cuerno', 'pelvis', np.array([a, ce])); p.cuelgan['cuelga_cuerno'] = dict(rigidez=320, peso=2.0, viento=.03, freno=.42); p.esq.agrega('luz_cuerno', 'cuelga_cuerno_1', a + B @ n3(0, -.018, .012) * e, qnor(cu.qdem(B))); duro(p, 'cuerno', lambda fi: pon([(np.asarray(v) * e * 1.30, *r) for v, *r in cuerno(fi)], a, B), 'cuelga_cuerno_1', 'propio_cinto', piso=.6, liviana=.5); duro(p, 'brasa', lambda fi: pon([(np.asarray(v) * e * 1.30, *r) for v, *r in brasa(fi)], a, B), 'cuelga_cuerno_1', 'propio_cinto', piso=1.0, liviana=.9, prende=True)

# ================================================================ el carcaj, las flechas y el arco
FLECHA = .745                                                                                           # lo que mide una flecha del culatín a la punta (m)
def flecha_(fi, punta=True, culo=True, roja=0):
    """Una flecha: el origen en el culatín, Y hacia la punta. Tres plumas grises de halcón, una con su banda roja."""
    O = [tubo_([(0, 0, 0), (0, FLECHA * .5, 0), (0, FLECHA - .03, 0)] if punta else [(0, 0, 0), (0, .20, 0), (0, .46, 0)], .0044, (4, 7)[fi], c3(.235, .158, .098), (.58, 0, .04, 0))]
    for j in range(3):
        a = 2 * math.pi * j / 3 + .5; d = n3(math.cos(a), 0, math.sin(a)); P = [(.0045, .022), (.0185, .030), (.0200, .075), (.0045, .128)]; v = np.array([d * r + n3(0, y, 0) for r, y in P]); k = np.array([PLUMA[2] * 1.3, PLUMA[1], PLUMA[0] * 1.05, PLUMA[2] * 1.3]) if j != roja else np.array([ROJO * .6, ROJO, ROJO * .85, ROJO * .6]); t = np.array([(0, 1, 2), (0, 2, 3)], np.int32); z = np.cross(d, [0, 1.0, 0]) * .0006; O.append((np.concatenate([v + z, v - z]), np.concatenate([t, t[:, ::-1] + 4]), np.concatenate([k, k]), (.82, 0, .25, 0), 10))
    O.append(tubo_([(0, .134, 0), (0, .142, 0)], .0052, (4, 7)[fi], ROJO * .9, (.7, 0, 0, 0)))
    if punta: L_ = FLECHA; v = np.array([(0, L_ + .020, 0), (.0125, L_ - .024, 0), (0, L_ - .034, .0052), (-.0125, L_ - .024, 0), (0, L_ - .034, -.0052), (0, L_ - .045, 0)]); O.append((v, np.array([(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (1, 5, 2), (2, 5, 3), (3, 5, 4), (4, 5, 1)], np.int32), HIERRO_C * 1.15, (.34, .88, 0, 0), 20))
    return O
GR.update(flechas=52, venablo=53, trago=54, correa_a=55, correa_b=56, correa_c=57)                                                            # lo que solo lleva en algunos movimientos (`masMano` en su ficha): ropa3d.ts
def venablo_(fi):
    """El venablo: fresno de una vara y media, hoja de laurel de hierro viejo atada con tendón, y el hilo rojo de sus flechas. El origen en el puño, Y hacia la punta."""
    n = (5, 9)[fi]; a = (1, 2)[fi]; O = [tubo_([(0, -.560, 0), (.0015, -.20, 0), (0, .20, 0), (-.001, .600, 0)], np.array([.0078, .0112, .0112, .0085]), n, MADERA[0] * 1.15, (.66, 0, .03, 0)), tubo_([(0, -.090, 0), (0, .060, 0)], .0136, n, CORREA[1], (.82, 0, 0, 0)), tubo_([(0, .556, 0), (0, .612, 0)], .0118, n, CORREA[0] * 1.5, (.78, 0, 0, 0)), tubo_([(0, .530, 0), (0, .552, 0)], .0112, n, ROJO * .9, (.8, 0, 0, 0)), tubo_([(0, -.566, 0), (0, -.535, 0)], .0100, n, HUESO[1], (.5, 0, .1, 0))]
    y = np.array([.606, .640, .690, .745, .812]); w = np.array([.0070, .0235, .0270, .0180, .0006]); g = np.array([.0060, .0070, .0060, .0042, .0004]); v = np.concatenate([np.stack([s_ * w * (i == 0) , y, s_ * g * (i == 1)], 1) for s_ in (1, -1) for i in (0, 1)]); m = len(y); T = []
    for j, k in ((0, 1), (1, 2), (2, 3), (3, 0)): T += [q for i in range(m - 1) for q in ((j * m + i, k * m + i, k * m + i + 1), (j * m + i, k * m + i + 1, j * m + i + 1))]
    O.append((v, np.array(T, np.int32), np.tile(np.concatenate([HIERRO_C * k for k in (1.35, .95)]).reshape(2, 3).repeat(m, 0), (2, 1)), (.40, .85, 0, 0), 24)); return O
def trago_(fi):
    """El frasco de savia: un cuerno corto de cabra con tapón de corcho y una correa. Y hacia la boca."""
    n = (6, 11)[fi]; return [torno_([(.0, -.052), (.0125, -.046), (.0195, -.022), (.0205, .004), (.0155, .030), (.0105, .046), (.0105, .060), (.0, .060)], n, HUESO[1] * .92, (.42, 0, .22, 0)), tubo_([(0, .058, 0), (0, .074, 0)], .0088, n, c3(.34, .235, .150), (.9, 0, 0, 0)), tubo_([(0, .034, 0), (0, .042, 0)], .0162, n, CORREA[0] * 1.3, (.8, 0, 0, 0)), tubo_([(0, -.016, 0), (0, -.008, 0)], .0216, n, CORREA[1], (.8, 0, 0, 0))]
BOCA, FONDO = (-.128, 1.470), (.078, 1.030)                                                             # por dónde cruza la espalda (figura de pie): la boca, detrás del hombro derecho, y el fondo
def _marco(p, L):
    """El fondo del carcaj, sus ejes (Y hacia la boca, +z hacia la espalda) y su largo."""
    R3 = p.c.giro_w('spine_03'); at = R3 @ n3(0, 0, -1.0); a, b = p.w('spine_03', L[0]), p.w('spine_02', L[1]); y = u_(a - b); z = u_(at - y * (at @ y)); x = np.cross(y, z); return b, np.stack([x, y, z], 1), np.linalg.norm(a - b), at
def _tras(p, vale, xy):
    """Hasta dónde llega hacia atrás, en cada punto (x, y) de la figura de pie, lo que tenga puesto: las piezas que dice `vale(pieza, grupo)`."""
    xy = np.asarray(xy, float); O = np.full(len(xy), -9.0)
    for m in p.L:
        j = getattr(m, 'j', None) if getattr(m, 'ropero', False) else None; V, T = (j[0], j[2]) if j is not None else (m.V, m.T); g = int(j[3][0] % 1000) if j is not None else int(np.ravel(m.grupo)[0])
        if m.nivel == 1 or not vale(m, g): continue
        A, B, D = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; de = (B[:, 0] - A[:, 0]) * (D[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (D[:, 0] - A[:, 0]); k = np.abs(de) > 1e-10; A, B, D, de = A[k], B[k], D[k], de[k]
        for i, (x, y) in enumerate(xy):
            u = ((x - A[:, 0]) * (D[:, 1] - A[:, 1]) - (y - A[:, 1]) * (D[:, 0] - A[:, 0])) / de; v = ((B[:, 0] - A[:, 0]) * (y - A[:, 1]) - (B[:, 1] - A[:, 1]) * (x - A[:, 0])) / de; q = (u >= 0) & (v >= 0) & (u + v <= 1)
            if q.any(): O[i] = max(O[i], -(A[q, 2] + u[q] * (B[q, 2] - A[q, 2]) + v[q] * (D[q, 2] - A[q, 2])).min())
    return O
def apoya(p, vale, aire=.004, tumba=(-.03, .075)):
    """Dónde va el carcaj para descansar sobre eso sin meterse: lo más pegado que se puede, con el fondo a lo sumo `tumba` metros más afuera que la boca. Da la boca y el fondo (figura de pie)."""
    e = p.e; s = np.linspace(0, 1, 15); dx = np.linspace(-.92, .92, 7); r = np.interp(s, [0, 1], [.0400, .0530]) * e; A, B = p.w('spine_03', (*BOCA, 0)), p.w('spine_02', (*FONDO, 0)); X, Y = B[0] + (A[0] - B[0]) * s, B[1] + (A[1] - B[1]) * s
    G_ = _tras(p, vale, [(X[i] + d * r[i], Y[i]) for i in range(len(s)) for d in dx]).reshape(len(s), -1); pide = (G_ + (r[:, None] * np.sqrt(1 - dx ** 2)) + aire).max(1); mejor = None
    for t in np.linspace(*tumba, 22): l = t * (1 - s); z = (pide - l).max(); c = (z + l - pide).mean() + .12 * abs(t); mejor = (c, z, t) if mejor is None or c < mejor[0] else mejor
    _, z, t = mejor; return (*BOCA, -z - A[2]), (*FONDO, -(z + t) - B[2])
def descansa(p):
    """Dónde queda el carcaj sobre cada cosa que se ponga: el juego mira qué lleva y le mueve el hueso (`descansa` en la ficha, cuerpo.ts). De la más gorda a la más flaca: manda la primera que tenga puesta."""
    i = p.esq.i['carcaj']; T_, Q_ = p.esq.mundo(); pa = p.esq.p[i]; b0, B0, _, _ = _marco(p, p.lugar); D = []; fina = [GR[k] for k in 'camisa tela cuero tachas malla'.split()]; placa = fina + [GR['placas'], GR['hombreras']]; gorda = placa + [GR['tabardo'], GR['pieles'], GR['puas']]
    from scipy.spatial.transform import Rotation as Ro
    for nom, manda, lleva, aire in (('capa', ['capa'], gorda + [GR['capa']], .012), ('gorda', ['tabardo', 'pieles'], gorda, .004), ('placa', ['placas', 'hombreras'], placa, .003), ('fina', [], fina, .003)):
        L = apoya(p, lambda m, g: g in lleva, aire); b, B, _, _ = _marco(p, L); R_ = B @ B0.T; q = qmul(qinv(Q_[pa]), qmul(Ro.from_matrix(R_).as_quat(), Q_[i])); t = qmat(Q_[pa]).T @ (b + R_ @ (T_[i] - b0) - T_[pa]); D.append(dict(de=nom, **(dict(va=True) if nom == 'capa' else {}), con=[GR[k] for k in manda], t=[round(float(x), 5) for x in t], q=[round(float(x), 6) for x in q])); dice(f'el carcaj sobre {nom}: boca {-L[0][2] * 100:.1f} y fondo {-L[1][2] * 100:.1f} cm atrás')
    p.descansa = dict(hueso='carcaj', suyo=GR['propio_torso'], sobre=D)
def recuesta(p, K, tope=42.0):
    """El carcaj se recuesta en la capa: cuando la capa vuela (al correr, al girar, al caer) el fondo se aparta con ella y nunca queda adentro. Cuelga de la boca. Va en el clip, después de soltar la tela, y sirve para la suya y para la que se ponga."""
    e = p.esq; i = e.i['carcaj']; pa = e.i['spine_03']; T0, Q0 = e.mundo(); ca = next((s for s in (getattr(p, 'descansa', None) or dict(sobre=[]))['sobre'] if s['de'] == 'capa'), None); L = [(next(m for m in p.L if m.nombre == 'capa_fuera' and m.nivel in (None, 0)), None)]; otra = [m for m in p.L if m.nombre == 'capa_pano' and m.nivel in (None, 0)]; L += [(otra[0], ca)] if otra and ca else []; b0, B0, l, _ = _marco(p, p.lugar); w, h = 9, 18; r_ = np.interp((np.arange(h) + .5) / h, [0, 1], [.0400, .0530]) * p.e; xs = ((np.arange(w) + .5) / w * 2 - 1) * .056 * p.e; gor = np.sqrt(np.maximum(r_[:, None] ** 2 - xs[None] ** 2, 0)); ys = (np.arange(h) + .5) / h * l; yo = l - .07; cab = np.abs(xs)[None] < r_[:, None] * .95
    for c in K:
        q = np.array(c['q'], float); T, Q = e.mundo(q, c['r']); n = len(q); F = np.zeros(n)
        for la in ('bulto_l', 'bulto_r'):                                                               # (con el bulto del codo)
            if la in (c.get('pistas') or {}): T[:, e.i[la]] += qrot(Q[:, pa], np.asarray(c['pistas'][la], float))
        for m, s in L:
            b, B = b0, B0
            if s: Rc = qmat(qmul(Q0[pa], np.array(s['q']))) @ qmat(Q0[i]).T; B = Rc @ B0; b = qmat(Q0[pa]) @ np.array(s['t']) + T0[pa] + Rc @ (b0 - T0[i])
            V, t, I, W = np.asarray(m.j[0], float), np.asarray(m.j[2], np.int32), np.asarray(m.j[7], int), np.asarray(m.j[8], float); vale = np.ones(len(t), np.bool_)
            for k in range(n):
                R_ = qmat(qmul(Q[k], qinv(Q0))); tr = T[k] - np.einsum('bij,bj->bi', R_, T0); v = np.einsum('vk,vkij,vj->vi', W, R_[I], V) + np.einsum('vk,vki->vi', W, tr[I]); v = ((v - tr[pa]) @ R_[pa] - b) @ B; Z = np.full((h, w), 1e9); C._raster(np.stack([(v[:, 0] / (.056 * p.e) * .5 + .5) * w, v[:, 1] / l * h, -v[:, 2]], 1), t, w, h, Z, np.zeros((h, w), np.int32), np.zeros((h, w, 2)), vale)
                pide = np.where((Z < 1e8) & cab, -Z + gor + .006, -1.0); ok = ys < yo - .10; F[k] = max(F[k], float((pide[ok] / (yo - ys[ok])[:, None]).max()))
        from scipy.ndimage import maximum_filter1d as mx, gaussian_filter1d as gf
        bu = 'wrap' if c.get('bucle') else 'nearest'; F = np.degrees(np.arctan(np.maximum(F, 0))); F = tope * np.tanh(F / tope); F = gf(mx(F, 5, mode=bu), 1.6, mode=bu); x = qmat(Q0[i]).T @ B0[:, 0]; a = -np.radians(F) / 2; q[:, i] = np.concatenate([x[None] * np.sin(a)[:, None], np.cos(a)[:, None]], 1); c['q'] = C.cu.qseguido(C.qnor(q)); c['recuesta'] = float(F.max())
        if c.get('bucle'): c['q'][-1] = c['q'][0] * np.where((c['q'][-1] * c['q'][0]).sum(-1, keepdims=True) < 0, -1, 1)
    dice('el carcaj se aparta con la capa hasta (grados):', {c['n']: round(c['recuesta']) for c in sorted(K, key=lambda c: -c['recuesta'])[:10]}); return K
def correas(p, M):
    """La correa del carcaj cruzada en el pecho, cuando no lleva su traje: la misma que la suya, cortada sobre lo que tenga puesto (flaco, placas, o tabardo y pieles). Cada una en su grupo: ropa3d.ts prende la que toca."""
    e = p.e
    for nom, g in (('correa_a', .0335), ('correa_b', .0420), ('correa_c', .0560)):
        campo = M.campo('t', g, .06)
        def hace(fi):
            V, T, u, y, q, N, t = cinta(p, CRUZA_1, campo, .034 * e, .0008 * e, (24, 42)[fi], (2, 3)[fi], .0012, True, grueso=.0045 * e); K = pinta_correa(V, u, y, p.s0 + 290, fi, CORREA); K = mez(K, CORREA[1] * 1.15, .55 * (np.abs(y) > .9)) if fi else K; O = [(V, T, K, (.56, 0, .02, 0), 40)]; i = int(.30 * len(q)); o, z, x = q[i], N[i], u_(np.cross(t[i], N[i])); O += pon(HA.hebilla(.044 * e, .040 * e, .0038 * e, fi), o + z * .0078 * e, np.stack([x, np.cross(z, x), z], 1))
            if fi:
                for j in range(2, len(q), 4): v, _, tt = C.torno([(0, .0028), (.0024, .0022), (.0040, 0)], 6); O.append((v * e @ C.u_rot(N[j], .2).T + q[j] + N[j] * .0062 * e, tt, LATON * 1.05, BRONCE, 40))
            return O
        duro(p, nom, hace, lambda V: p.altura_pesos(V), nom, piso=.62, liviana=.40, color=.03)
def carcaj(p, M, grupo='propio_torso', suf='', suya=True):
    """El carcaj cruzado a la espalda, por encima de la capa, la boca detrás del hombro derecho, con siete flechas que bailan adentro (dos huesos con resorte: nunca van todas juntas). `suya`: con las correas de su traje. Va en su hueso (`carcaj`): el juego lo arrima a lo que lleve puesto (`descansa`)."""
    e = p.e; p.lugar = getattr(p, 'lugar', None) or apoya(p, lambda m, g: m.nombre.startswith(('manto_', 'capa_')), .010); b, B, L, at = _marco(p, p.lugar); x, y, z = B.T; r0, r1 = .0530 * e, .0400 * e
    if 'carcaj' not in p.esq.i: p.esq.agrega('carcaj', 'spine_03', b + y * (L - .07), p.Qp[p.post.i['spine_03']])
    def hace(fi):
        O = []; n = (10, 22)[fi]; P = [(0, .0), (r1 * .92, .004), (r1, .016), (r1 * 1.04, .060), ((r0 + r1) / 2 * .98, L * .5), (r0 * .97, L - .070), (r0, L - .010), (r0 * 1.05, L), (r0 * .90, L + .002), (r0 * .86, L - .030), (r0 * .80, L * .72), (0, L * .70)] if fi else [(0, .0), (r1, .012), ((r0 + r1) / 2, L * .5), (r0 * 1.03, L), (r0 * .88, L), (r0 * .82, L * .76), (0, L * .74)]
        v, _, t = C.torno(P, n); K, Mm, cv, n1 = cuero_viejo(v, C.normales_de(v, t), t, CUERO, p.s0 + 520, 2, .8, .6, .5, .54); q = np.hypot(v[:, 0], v[:, 2]); de = (q < r0 * .92) & (v[:, 1] > L * .66); K[de] = c3(.085, .060, .045); a_ = np.arctan2(v[:, 2], v[:, 0]); K = mez(K, CUERO[2] * .9, .85 * sm(.05, .02, np.abs(a_ + math.pi / 2)) * ~de) if fi else K; O.append((v, t, K, (.54, 0, .02, 0), 50))
        for h, g in ((.030, .0035), (L * .36, .0034), (L - .062, .0036), (L - .008, .0048)): rr = np.interp(h, [0, L], [r1, r0]); O.append(torno_([(rr * .98, h - .012), (rr + g, h - .011), (rr + g, h + .009), (rr * .98, h + .010)] if fi else [(rr + g, h - .012), (rr + g, h + .010)], n, CORREA[0] * 1.1, (.54, 0, .02, 0)))
        if fi:                                                                                          # las cuentas del rastro: una muesca por presa grande
            for j in range(9): h = L * .46 + j * .0115; rr = np.interp(h, [0, L], [r1, r0]) + .0006; g = np.radians(np.linspace(72, 108, 4)); v = np.array([(math.cos(w) * rr, h + s_ * .0014, math.sin(w) * rr) for w in g for s_ in (-1, 1)]); O.append((v, np.array([z_ for i in range(3) for z_ in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32)[:, ::-1], CUERO[1] * 1.2, (.6, 0, 0, 0), 60))
        return pon(O, b, B)
    duro(p, 'carcaj' + suf, hace, 'carcaj', grupo, piso=.52, liviana=.45); r = np.random.default_rng(8); S = [(.0, .0, .0), (.55, .5, .0), (.62, 1.6, .0), (.60, 2.9, .0), (.58, 3.9, .0), (.64, 5.0, .0), (.30, 5.9, .0)]
    for j, nom in enumerate(('cuelga_flechas_a', 'cuelga_flechas_b')):
        if nom + '_1' not in p.esq.i: c0 = b + B @ n3((-.006, .008)[j], .02, 0); p.esq.cadena(nom, 'carcaj', np.array([c0, c0 + y * (L + .10)])); p.cuelgan[nom] = dict(rigidez=(150, 105)[j], peso=.6, viento=.02, freno=(.5, .38)[j])
        def las(fi):
            O = []
            for i, (q, w, _) in enumerate(S):
                if i % 2 != j: continue
                base = n3(math.cos(w) * q * r1 * .5, .030, math.sin(w) * q * r1 * .5); boca = n3(math.cos(w) * q * r0 * .95, L + [.245, .205, .262, .222, .250, .212, .235][i], math.sin(w) * q * r0 * .95); d = u_(base - boca); k = u_(np.cross(d, n3(.3, 0, 1) if i % 3 else n3(1, 0, .2))); Q = np.stack([k, d, np.cross(k, d)], 1); O += pon(flecha_(fi, False, roja=i % 3), boca, Q)
            return pon(O, b, B)
        duro(p, f'flechas_{"ab"[j]}{suf}', las, nom + '_1', grupo, piso=.70, liviana=.5, color=.04)
    if not suya: return
    campo = M.campo('tb', .054, .06); wf = lambda V: p.altura_pesos(V); m1, m2 = b + y * (L - .070), b + y * .10       # ---- la correa: del hombro izquierdo a la boca y del fondo al costado, por encima de la capa
    def correa_(fi):
        O = []
        for k, (A, Z) in enumerate(((p.w('spine_03', (.118, 1.478, .020)), m1 + z * -.030), (p.w('spine_02', (.150, 1.090, -.020)), m2 + z * -.022), (p.w('spine_02', (-.150, 1.120, -.030)), m2 + z * -.022 + x * .0))):
            P = np.array([A + (Z - A) * t for t in np.linspace(0, 1, 12)]); P = pega(P, campo, .002, 18); P[-1] = Z; P = C.curva(P, (8, 20)[fi]); D = campo(P)[1]; D = u_(D); t_ = u_(np.gradient(P, axis=0)); D = u_(D - t_ * (D * t_).sum(1)[:, None]); v, nn, t = C.correa(P, D, u_(np.cross(t_, D)), .032 * e, .0046 * e, False); O.append((v, t, mez(CORREA[0], CORREA[1], np.clip(.3 + .5 * rn(v, 40, 81 + k, 2), 0, 1)), (.56, 0, .02, 0), 45))
            if k < 2: i = len(P) // 2; O += pon(HA.hebilla(.042 * e, .040 * e, .0038 * e, fi), P[i] + D[i] * .0078 * e, np.stack([u_(np.cross(t_[i], D[i])), np.cross(D[i], u_(np.cross(t_[i], D[i]))), D[i]], 1))
        return O
    duro(p, 'correa_carcaj' + suf, correa_, wf, grupo, piso=.6, liviana=.45)
# el perfil del arco armado (m, en su marco: Y hacia la pala de arriba, +z hacia el blanco, la cuerda en -z)
GRANDE = 1.11; ARCO_Y = np.array([0, .060, .14, .25, .36, .46, .55, .625, .675, .705, .722]) * GRANDE; ARCO_Z = np.array([0, .003, .014, .024, .010, -.026, -.080, -.136, -.156, -.138, -.100]) * GRANDE; MUESCA = n3(0, .664, -.160) * GRANDE; TRAS = MUESCA[2]; PIVOTE = n3(0, .10, .008)      # (`GRANDE`: cuánto más que el primero; lo que sigue se mide en el chico, `ay` y `yy`)
KX, KW, KG = [0, .045, .075, .11, .25, .50, .66, .722], [.0185, .0185, .0170, .0235, .0260, .0212, .0145, .0080], [.0220, .0220, .0190, .0178, .0160, .0134, .0112, .0075]      # lo ancho y lo gordo de la pala a cada alto
def arco(p):
    """El arco recurvo: madera de tejo, tendón y asta, el puño de cuero, las bandas de latón. Su hueso va en la mano izquierda (`arco`), las palas se doblan (`arco_alto`, `arco_bajo`), la cuerda se tensa desde su medio (`cuerda`)."""
    o, A = C.lugar_puno(p.c, 1, p.km, 4); B = A; e = p.esq; e.agrega('arco', 'hand_l', o, qnor(cu.qdem(B))); q = qnor(cu.qdem(B)); e.agrega('arco_alto', 'arco', o + B @ PIVOTE, q); e.agrega('arco_bajo', 'arco', o + B @ (PIVOTE * [1, -1, 1]), q); e.agrega('cuerda', 'arco', o + B @ n3(0, 0, TRAS), q); k = lambda V: (V - o) @ B
    def pesos(V): y = k(V)[:, 1]; w = sm(.05, .48, np.abs(y)); return p.tabla(len(V), arco=1 - w, arco_alto=w * (y > 0), arco_bajo=w * (y <= 0))
    def hace(fi):
        n, m = (12, 23, 8)[fi], (6, 10, 4)[fi]; y = np.linspace(0, 1, n) ** .9 * ARCO_Y[-1]; y = np.r_[-y[:0:-1], y]; z = np.interp(np.abs(y), ARCO_Y, ARCO_Z); from_ = CubicSpline_(ARCO_Y, ARCO_Z); z = from_(np.abs(y)); P = np.stack([0 * y, y, z], 1); t = u_(np.gradient(P, axis=0)); no = np.stack([0 * y, -t[:, 2], t[:, 1]], 1); ay = np.abs(y) / GRANDE; w = np.interp(ay, KX, KW); g = np.interp(ay, KX, KG); a = np.linspace(0, 2 * math.pi, m + 1)[:-1]; F = P[:, None] + n3(1, 0, 0) * (np.cos(a)[None, :, None] * w[:, None, None]) + no[:, None] * (np.sin(a)[None, :, None] * g[:, None, None]); v, tt = C.loft(F); yy = np.abs(v[:, 1]) / GRANDE; ve = rn(v * [3, .6, 3], 26, 91, 3); K = mez(MADERA[0], MADERA[1], sm(-.35, .55, ve + .25 * rn(v, 60, 92, 2))); K = mez(K, MADERA[2], .5 * sm(.1, .6, -ve)); es = (v[:, 2] > np.interp(yy * GRANDE, ARCO_Y, ARCO_Z) + .005)
        K = mez(K, c3(.290, .190, .112), .62 * es); K = np.where((yy < .060)[:, None], mez(CORREA[0], CORREA[1], sm(-.4, .5, np.sin(v[:, 1] * 420 + a[np.arange(len(v)) % m] * 1.0)))[:] * 1.0, K); K = mez(K, HUESO[1] * .95, sm(.592, .604, yy)); K = mez(K, HUESO[2] * .8, .7 * sm(.700, .722, yy)); Mm = np.tile([.44, 0, .05, 0.0], (len(v), 1)); Mm[yy < .060] = (.66, 0, .02, 0); Mm[yy > .598] = (.34, 0, .14, 0); O = [(v, tt, K, Mm, 62)]
        if fi < 0: return pon(O, o, B)
        for h, an, s_ in ((.066, .0062, 1), (.066, .0062, -1), (.104, .0050, 1), (.104, .0050, -1), (.592, .0060, 1), (.592, .0060, -1)):
            f_ = np.array([-1, 1]) * an + h; zz = from_(f_ * GRANDE); ww, gg = (np.interp(f_, KX, x) * 1.16 + .0008 for x in (KW, KG)); F = np.array([[(math.cos(b) * w_, s_ * y_ * GRANDE, z_ + math.sin(b) * g_) for b in a] for y_, z_, w_, g_ in zip(f_, zz, ww, gg)]); v, tt = C.loft(F); O.append((v, tt, LATON * .85, BRONCE, 30))
        for h in (.245, .400):                                                                          # las ataduras de tendón
            for s_ in (1, -1): f_ = np.array([-.024, .024]) + h; zz = from_(f_ * GRANDE); F = np.array([[(math.cos(b) * np.interp(y_, KX, KW) * 1.07, s_ * y_ * GRANDE, z_ + math.sin(b) * np.interp(y_, KX, KG) * 1.12) for b in a] for y_, z_ in zip(f_, zz)]); v, tt = C.loft(F); O.append((v, tt, CORREA[0] * 1.3, (.7, 0, .03, 0), 30))
        return pon(O, o, B)
    Vd = C.junta_piezas(hace(1)); kd = None
    def zona(v, n, c): q = k(np.asarray(v)); y = np.abs(q[:, 1]) / GRANDE; oro = np.min([np.abs(y - h) for h in (.066, .104, .592)], 0) < .0074; return np.where(y < .0595, 0, np.where(oro, ZO['arma'] + 2, np.where(y > .598, 0, ZO['arma'])))      # (las bandas son el metal del objeto; la madera, su mango)
    duro(p, 'arco', hace, pesos, 'arma', parte=11, piso=.66, liviana=1.0, nivel=0, zona=zona); V, N, T, K, Mm = C.junta_piezas(hace(-1)); p.mete('arco_lejos', V, N, G.derecho(V, N, T), np.clip(K * 1.06, 0, 1), Mm, pesos(V), 9999, 11, GR['arma'], piso=.8, liviana=1.0, nivel=1, zona=zona)
    for fi in (1, 0):                                                                                   # la cuerda: tres anillos y nada más, así queda derecha de la muesca a los dedos
        r, m = (.0021, .0028)[1 - fi], (3, 6)[fi]; a = np.linspace(0, 2 * math.pi, m + 1)[:-1]; ys = [MUESCA[1], .034, .0, -.034, -MUESCA[1]]; F = np.array([[(math.cos(b) * r * (1.35 if abs(y) < .1 else 1), y, TRAS + math.sin(b) * r * (1.35 if abs(y) < .1 else 1)) for b in a] for y in ys]); v, t = C.loft(F); N = u_(v - np.stack([0 * v[:, 0], v[:, 1], 0 * v[:, 2] + TRAS], 1)); y = v[:, 1]; W = p.tabla(len(v), cuerda=(np.abs(y) < .1) * 1.0, arco_alto=(y > .1) * 1.0, arco_bajo=(y < -.1) * 1.0); K = np.where((np.abs(y) < .1)[:, None], ROJO * .75, c3(.520, .455, .345)); Nw = N @ B.T; X = (o + v @ B.T, Nw, G.derecho(v, N, t), K, np.tile([.7, 0, .05, 0.0], (len(v), 1)), W)
        if fi: p.cercas['cuerda'] = X
        else: p.mete('cuerda', *X, 9999, 11, GR['arma'], piso=.9, liviana=1.0)
    nock, T0, Q0 = gancho(p); H = e.i['hand_r']; Rm = qmat(Q0[H]) * n3(-1, 1, 1); pt = T0[H] + qrot(Q0[H], nock); y = u_(Rm[:, 1]); x = u_(np.cross(y, Rm[:, 2])); e.agrega('flecha', 'hand_r', pt, qnor(cu.qdem(np.stack([x, y, np.cross(x, y)], 1)))); duro(p, 'flecha', lambda fi: pon(flecha_(fi), pt, np.stack([x, y, np.cross(x, y)], 1)), 'flecha', 'frasco', piso=.85, liviana=.7)
    o2, A2 = C.lugar_puno(p.c, -1, p.km); e.agrega('arma', 'hand_r', o2, qnor(cu.qdem(np.stack([-A2[:, 0], A2[:, 2], A2[:, 1]], 1)))); Bm = np.stack([-A2[:, 0], A2[:, 2], A2[:, 1]], 1); Bf = np.stack([x, y, np.cross(x, y)], 1)
    def mas(fi):
        """Las dos flechas de más del abanico, abiertas a los lados de la que va en la cuerda."""
        O = []
        for g in (-8.5, 8.5): a = math.radians(g); Rg = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1.0]]); O += pon(flecha_(fi, roja=2), np.zeros(3), Rg)
        return pon(O, pt, Bf)
    duro(p, 'flechas_mas', mas, 'flecha', 'flechas', piso=.85, liviana=.7); duro(p, 'venablo', lambda fi: pon(venablo_(fi), o2, Bm), 'arma', 'venablo', piso=.8, liviana=.7); duro(p, 'trago', lambda fi: pon(trago_(fi), o2, Bm), 'arma', 'trago', piso=.8, liviana=.8); return o, B
def CubicSpline_(x, y): from scipy.interpolate import CubicSpline; return CubicSpline(x, y)

# ================================================================ las trenzas: una a la espalda y la otra por delante del hombro izquierdo, cada una con sus huesos
def trenzas(p, M):
    """La de atrás sale por debajo de la capucha y cae sobre la esclavina; la de adelante le cruza el cuello y descansa en el pecho, atada con cuero, con una pluma de su halcón y una cuenta de hueso. Cuelgan de dos huesos cada una, con resorte."""
    e = p.e; en, Rh, k, de = QC.marco(p); F = M.campo('tb', .054, .06); w = lambda *q: p.w('spine_03', q); CO, CL, CH = QC.CABELLO
    L = (('pelo_cola', [en((3, -112, -116)), en((5, -160, -136)), en((9, -212, -146)), w(.022, 1.385, -.190), w(.034, 1.305, -.196), w(.044, 1.215, -.196), w(.050, 1.120, -.188)], 1, 20, None), ('pelo_trenza', [en((56, -84, 6)), en((60, -118, 46)), en((63, -156, 82)), en((68, -194, 99)), w(.084, 1.372, .130), w(.088, 1.300, .150), w(.086, 1.215, .150), w(.082, 1.160, .142)], 3, 25, 'pluma'))
    for nom, Q, raiz, anillos, adorno in L:
        P = C.curva(np.array(Q), 60); 
        for _ in range(8): d, n = F(P); y = np.arange(60) / 59; P = P + n * (np.maximum(.012 * e - d, 0) * sm(.18, .34, y))[:, None]
        P = C.curva(P[::4], 60); d, D = F(P); af = np.stack([en((0, -60, -16 if nom == 'pelo_cola' else 0))] * 60); D = u_(mez(u_(P - af), D, sm(.15, .5, np.arange(60) / 59))); t = u_(np.gradient(P, axis=0)); D = u_(D - t * (D * t).sum(1)[:, None]); X = np.cross(t, D); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; tt = s_ / s_[-1]; an, fo = np.interp(tt, [0, .2, .8, 1], [.0165, .0195, .0165, .0125]) * e, np.interp(tt, [0, .2, 1], [.0120, .0140, .0100]) * e
        i0 = int(np.argmin(np.linalg.norm(P - Q[raiz + 1], axis=1))); nod = np.array([i0, i0 + (59 - i0) * .46, 59]).astype(int); cola = P[-1] + t[-1] * .060 * e; p.esq.cadena(nom, 'spine_03', np.array([P[nod[0]], P[nod[1]], cola])); p.cuelgan[nom] = dict(rigidez=(180 if nom == 'pelo_cola' else 230), peso=1.1, viento=.10, freno=.46); s_n = s_[nod]
        def pesos(V):
            j = np.argmin(np.linalg.norm(V[:, None] - P[None], axis=2), 1); a = s_[j] + np.maximum(0, (V - P[-1]) @ t[-1]) * (j == 59); ba = p.cabeza_pesos(V); ba = np.pad(ba, ((0, 0), (0, p.nb - ba.shape[1]))); g = .030 * e; c = [sm(s_n[q] - g, s_n[q] + g, a) for q in range(2)]; ba = ba * (1 - c[0])[:, None]
            for q in range(2): ba[:, p.esq.i[f'{nom}_{q + 1}']] = c[q] - (c[q + 1] if q < 1 else 0)
            return ba
        def punta(fi):
            """La atadura de cuero, el mechón del final y, en la de adelante, la cuenta y la pluma."""
            O = []; c = P[-1]; d, x, z = t[-1], X[-1], D[-1]; q = np.stack([x, -d, z], 1); r = np.random.default_rng(3)
            for h in ((-.004, .004) if not fi else (-.009, -.002, .005)): a = np.linspace(0, 2 * math.pi, (6, 12)[fi] + 1); O.append(tubo_([c + d * h * e + (x * math.cos(b) * .0128 + z * math.sin(b) * .0105) * e for b in a], .0036 * e, (3, 6)[fi], CORREA[1] * .9, (.6, 0, 0, 0)))
            for g in range((4, 11)[fi]):
                b = 2 * math.pi * g / (4, 11)[fi] + .4; u = x * math.cos(b) + z * math.sin(b); l = r.uniform(.046, .070) * e; B_ = np.array([c + u * .004 * e, c + d * l * .45 + u * .0150 * e, c + d * l + u * r.uniform(.002, .008) * e]); la = u_(np.cross(d, u)) * (.0105, .0058)[fi] * e; v = np.array([B_[0] - la * .7, B_[0] + la * .7, B_[1] - la, B_[1] + la, B_[2]]); O.append((v, np.array([(0, 1, 3), (0, 3, 2), (2, 3, 4)], np.int32), np.array([CO * .7, CO * .7, CO, CL * .95, CL]), (.55, 0, .15, 0), 85))
            if adorno:
                o = c + x * .012 * e + z * .010 * e; O.append(tubo_([o + d * .002 * e, o + d * .016 * e], np.array([.0068, .0068]) * e, (5, 9)[fi], HUESO[1], (.35, 0, .1, 0))); y0 = o + d * .018 * e; n = (4, 9)[fi]; q_ = np.linspace(0, 1, n); gx = u_(x * .9 + z * .1); cu = np.stack([y0 + d * (.118 * b) * e + z * (.010 * math.sin(b * 2.2)) * e + x * (.012 * b * b) * e for b in q_]); an_ = np.interp(q_, [0, .14, .55, .86, 1], [.0012, .0100, .0130, .0095, .0008]) * e; v = np.concatenate([cu - gx * an_[:, None], cu, cu + gx * an_[:, None] * .8]); T = []
                for a_ in (0, n): T += [z_ for i in range(n - 1) for z_ in ((a_ + i, a_ + n + i, a_ + n + i + 1), (a_ + i, a_ + n + i + 1, a_ + i + 1))]
                ba = np.tile(.5 + .5 * np.sin(q_ * 22), 3); kk = mez(c3(.520, .385, .265), c3(.255, .170, .115), sm(.45, .75, ba) * .8); kk = mez(kk, PLUMA[1], np.tile(sm(.30, .0, q_), 3) * .7); kk[n:2 * n] = PLUMA[1] * .9; O.append((v, np.array(T, np.int32), kk, (.72, 0, .25, 0), 85))
            return O
        for fi in (1, 0):
            V, N, T, K, tv = QC.trenza(P, X, D, an, fo, .060 * e, (4, 6)[fi], (anillos, int(anillos * 1.4))[fi], 5 + raiz); v2, n2, t2, k2, m2 = C.junta_piezas(punta(fi)); Z = sueltas([(V, N, T, K * np.interp(tv, [0, .12], [.6, 1])[:, None], (.50, 0, .18, 0)), (v2, n2, t2, k2, m2)]); X_ = (Z[0], Z[1], G.derecho(Z[0], Z[1], Z[2]), Z[3], Z[4], pesos(Z[0]))
            for gr, su in (('pelo', ''), ('pelo_bajo', '_bajo')):
                if fi: p.cercas[nom + su] = X_
                else: p.mete(nom + su, *X_, 9999, 1, GR[gr], piso=.60, liviana=1.0, nivel=0); lv = C.tubo_malla(P[::7], np.interp(tt[::7], [0, .3, 1], [.0165, .0185, .0110]) * e, 5, trenza=.16, vueltas=60, cabos=2); kv = mez(CO * .75, CL, np.clip(.45 + .5 * np.sin(lv[3][:, 0] * 105 / e), 0, 1)); p.mete(nom + su + '_lejos', lv[0], lv[1], G.derecho(lv[0], lv[1], lv[2]), kv, (.5, 0, .15, 0), pesos(lv[0]), 9999, 1, GR[gr], piso=.65, liviana=1.0, nivel=1)

# ================================================================ armarlo todo
LUZ = .190
def filo_de_luz(p):
    """Un resto de luz propia en la tela, el cuero y la piel (no en el metal): es oscura de color y vive de noche. Con esto su silueta brilla lo que la de la arcanista y el verde sigue siendo hondo. Medido con `cazadora.cjs claridad`."""
    def q(V, M): M = np.broadcast_to(np.asarray(M, float), (len(V), 4)).copy(); M[:, 3] = np.where(M[:, 1] < .5, np.maximum(M[:, 3], LUZ), M[:, 3]); return M
    for m in p.L: m.M = q(m.V, m.M)
    for k, X in p.cercas.items(): p.cercas[k] = (*X[:4], q(X[0], X[4]), *X[5:])
def armar(ropa=None):
    """Todo el cuerpo con su traje. `ropa`: qué prendas del ropero se le cosen (None ninguna, 'todas' o una lista)."""
    p = persona(); M = RO.Medida(p, {**CUERPO, 'cabeza': None}); QC.pon_cara(p); QC.pon_ojos(p); QC.pon_cejas(p); QC.pon_pelo(p, GR); QC.pon_nuca(p, GR); QC.pon_capucha(p, GR); dice('la cabeza')
    V0, W0, c = jubon(p, M); acolchado(p, M, V0, W0); cuello(p, M, V0, W0); correaje(p, M, V0, W0); dice('el torso'); CP.mantos(p, M); broche(p, M); RO.molde(p, M); faldas(p, M); CP.capa(p, M); dice('lo que cuelga'); manos(p, M); brazos(p, M); piernas(p, M); dice('brazos y piernas')
    cinturon(p, M); carcaj(p, M); carcaj(p, M, 'arma_3', '_50', False); correas(p, M); arco(p); trenzas(p, M); filo_de_luz(p); dice('lo que lleva')
    if ropa is not None: RO.viste(p, {**CUERPO, 'cabeza': cabeza(p)}, None if ropa == 'todas' else ropa); dice('el ropero:', [k for k in RO.GR if k in p.ropero], 'no entran:', [k for k in RO.PRENDAS if k not in p.ropero]); descansa(p)
    return p
def cabeza(p):
    """Para el ropero: lo que ocupa su cabeza con la capucha puesta (la corona y la máscara se cortan por encima)."""
    def fn(c):
        hh, Rh, ke, _ = G.CA.marco(p.c, p.kc); H = lambda q, r, **k: c.huevo(hh(q), n3(*r) * ke, Rh, **k); H((0, .034, -.022), (.094, .097, .117), k=.02); c.cap(hh((0, .053, .032)), hh((0, .049, .090)), .050 * ke, .026 * ke, k=.02); c.cap(hh((0, .073, -.094)), hh((0, .056, -.150)), .049 * ke, .011 * ke, k=.02)
    return fn
CORREAS = ['correa_a', 'correa_b', 'correa_c']
PROPIOS = 'pelo pelo_bajo propio_torso piel_torso propio_piernas propio_manos piel_manos propio_pies propio_cinto arma arma_3 frasco'.split()
def medidas_arco(p):
    """Lo que necesita quien la mueva o dispare con ella: todo en metros y en el marco del hueso que se dice."""
    r = lambda v: [round(float(x), 4) for x in v]; return dict(hueso='arco', mano='hand_l', palas=['arco_alto', 'arco_bajo'], cuerda='cuerda', flecha='flecha', tira='hand_r', muesca=r(MUESCA), descanso=[.024, .052, .010], largo_flecha=FLECHA, abre=.44, dobla=DOBLA, dedos=['dedo_r_1', 'dedo_r_2'], gancho=list(GANCHO))
DOBLA = 16.5
def ficha(p, K):
    hay = {k['n'] for k in K}; import heroina_cazadora_clips as KC
    return dict(nota='La cazadora. La escriben herramientas/acto3d/cuerpos/heroina_cazadora.py y heroina_cazadora_clips.py: no tocar a mano.', heroe=True, talla=1.0, alto=1.74, cortes=False, ropa=dict(grupos=[*(RO.ropa_de(p, PROPIOS)['grupos'] if getattr(p, 'ropero', None) else PROPIOS), *CORREAS]), **(dict(descansa=p.descansa) if getattr(p, 'descansa', None) else {}), poderes=KC.PODERES, acciones=dict(espera=[dict(clip=c, cada=[6, 13], veces=[1, 1], mezcla=.25) for c in ('quieto_2', 'quieto_3', 'quieto_4', 'quieto_5') if c in hay]), luces={'luz_cuerno': dict(color=[4.6, 2.10, .76], alcance=8)}, vara=dict(hueso='arco', mano='hand_l', largo=.80, punta=[0, .05, .06], pie=[0, -.80, 0], luz='luz_cuerno'), arco=medidas_arco(p), enMano={'guardia': [0, 9], **{k['n']: k['en_mano'] for k in K if k.get('en_mano')}}, masMano={k['n']: k['mas_mano'] for k in K if k.get('mas_mano')}, marchas=[dict(clip=c) for c in ('caminar', 'correr') if c in hay])
def escribe(p, K, prueba=False):
    """El archivo y su ficha, en su sitio o (de prueba) en la carpeta temporal."""
    for m in p.L:                                                                                      # los pesos simulados, también en el nivel de cerca
        if getattr(m, 'tela', None) and getattr(m, 'jf', None) is not None and getattr(m, 'uvf', None) is not None: j = list(m.jf); j[7], j[8] = C.mejores(p.panos[m.tela[0]].pesos(m.uvf[:, 0], m.uvf[:, 1], p), np.arange(p.nb)); m.jf = tuple(j)
    CP.abulta(p, K); CP.bate(p, K); CP.ata(p); recuesta(p, K); [p.cuelgan.setdefault(f'tela_{n}_{q}', dict(rigidez=60, peso=1.0, viento=.2, freno=.5, fija=True)) for n, pa in p.panos.items() for q in pa.J]; rz = C.RAIZ
    try:
        if prueba: C.RAIZ = f'{C.TMP}/raiz'
        return G.escribe(p, K, ficha(p, K), f'{C.RAIZ}/acto1/cuerpos/{ID}.c3d')
    finally: C.RAIZ = rz
def vuelve(): p = HA.Heroe.__new__(HA.Heroe); p.D = f'{C.TMP}/{ID}'; p.vuelve(); return p
def principal(a):
    prueba = os.environ.get('PRUEBA') == '1'
    if 'armar' in a: p = armar({'': None}.get(os.environ.get('ROPA', ''), 'todas' if os.environ.get('ROPA') == 'todas' else [x for x in os.environ.get('ROPA', '').split(',') if x])); p.cuaja(); p.cercas = {}; p.guarda(); HA.limpia_memo(160e6)
    if 'clips' in a:
        import heroina_cazadora_clips as KC
        i = a.index('clips'); solo = a[i + 1].split(',') if len(a) > i + 1 and a[i + 1] != 'escribe' else None; p = vuelve(); K = KC.clips(p, solo); dice('clips:', {k['n']: len(k['q']) for k in K}); ru = f'{p.D}/clips.pkl'
        if solo and os.path.exists(ru): V = pickle.load(open(ru, 'rb')); K = [next((k for k in K if k['n'] == v['n']), v) for v in V] + [k for k in K if k['n'] not in [v['n'] for v in V]]
        pickle.dump(K, open(ru, 'wb'))
    if 'escribe' in a: p = vuelve(); K = pickle.load(open(f'{p.D}/clips.pkl', 'rb')); K = R.mueve(p, K); dice('la ropa, movida'); escribe(p, K, prueba); prueba or G.revisa(ID)
if __name__ == '__main__': principal(sys.argv[1:] or ['armar', 'clips', 'escribe'])
