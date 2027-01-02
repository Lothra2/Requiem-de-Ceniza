"""Los perros de trineo del norte (2 ene 2027): la base de todos, y la Vieja, la que guiaba. Los huesos se llaman como los de Thor y las marchas salen de las suyas; la forma no: más altos de patas, el hocico largo, las orejas paradas, el pelo doble y la cola enroscada sobre el lomo.
**No ladran nunca** (no hay clip): se paran y te miran la boca.

    perro('vieja', flaco=.9, pelaje='vieja', orejas='una_caida', arnes='cortado')     arma, mueve y escribe uno. Ver PERROS abajo: un renglón por perro
      tam       la talla (1 es la Vieja: 0,70 m a la cruz)          flaco     0 a 1: cuánto se le ven las costillas, el espinazo y la cadera
      pelaje    un renglón de PELAJES                                orejas    'paradas' | 'una_caida' | 'mordida'
      cola      'rosca' | 'baja'                                     arnes     None | 'entero' | 'cortado' (con la tira rota colgando)
      pelo      cuánto pelo doble (0,7 un cachorro, 1,2 el más lanudo)
    Clips, los mismos para todos: quieto, mira (a la boca), senala (la pata en el aire), caminar, correr, galopar, olfatear, alerta, sentarse, sentado, apoya (la cabeza en una rodilla), echarse (da la vuelta entera y se hace rosca), echado, levantarse, sacudirse

    $PY perro_trineo.py vieja | ver vieja [clip:f ...]"""
import os, sys, math, numpy as np
import comun_bestias as cb, marchas as ma, thor as TH
from comun_bestias import v3, uni, gr, rx, ry, rz, eje, hexa, mez, Barro
sua = cb.sua; S = ma.suave; PI2 = 2 * math.pi
J = {k: np.array(v, float) for k, v in dict(
    raiz=(0, .632, -.245), lomo_1=(0, .640, -.148), lomo_2=(0, .640, -.045), lomo_3=(0, .638, .058), lomo_4=(0, .630, .155), cuello_1=(0, .642, .226), cuello_2=(0, .728, .296), cabeza=(0, .800, .354),
    esc=(.050, .664, .134), hum=(.086, .486, .248), rad=(.088, .386, .114), man=(.080, .152, .120), ded=(.081, .038, .140), pun=(.082, .016, .198),
    fem=(.068, .574, -.282), tib=(.090, .398, -.172), met=(.080, .198, -.358), dtr=(.080, .038, -.336), ptr=(.081, .016, -.278),
    cola=(0, .668, -.354), cola5=(.050, .770, -.236)).items()}
TH.J.clear(); TH.J.update(J); KC = TH.KC = 1.36; Rc = TH.Rc = rx(-gr(9)); cab = TH.cab; a_cab = TH.a_cab
OJO = v3(.0300, .0225, .0850); R_OJO = .0118; MIRA = uni(v3(.30, .03, 1)); MO = eje(MIRA)
H = lambda h: hexa(h)
PELAJES = dict(   # lomo, costado, patas y panza, la cara (de la trufa hacia atrás), las cejas, orejas, ojos (izq, der), cuánto baja lo oscuro
    vieja=dict(lomo='#7d766c', costado='#aba294', claro='#cfc5b2', cara='#f2eee6', careta='#8b8276', oreja='#615a52', ojos=('#5a4630', '#a9b9c4'), manto=.62, canas=.30),
    negro=dict(lomo='#2e2c2d', costado='#4b4745', claro='#cfc6b6', cara='#d8d0c2', careta='#332f2e', oreja='#262324', ojos=('#6a4c2a', '#6a4c2a'), manto=.30, canas=0),
    gris=dict(lomo='#60646a', costado='#9a9c9c', claro='#dcd8cd', cara='#e2ddd2', careta='#5c5f64', oreja='#4c4f54', ojos=('#8fb4cc', '#8fb4cc'), manto=.46, canas=.1),
    canela=dict(lomo='#8a5f3c', costado='#b98d62', claro='#e4d8c2', cara='#e6dac6', careta='#8a5f3c', oreja='#6a4629', ojos=('#6e4f2c', '#6e4f2c'), manto=.44, canas=0),
    crudo=dict(lomo='#c9bda6', costado='#d9cfbb', claro='#ebe4d6', cara='#ece6d9', careta='#cabfa9', oreja='#b3a58c', ojos=('#5b452e', '#5b452e'), manto=.50, canas=.2),
    pinto=dict(lomo='#3d3733', costado='#d8d0c1', claro='#e4ddcf', cara='#e6dfd2', careta='#3a3532', oreja='#332e2b', ojos=('#8fb4cc', '#6a4c2a'), manto=.40, canas=0))
def capa(c, d, k): return TH.capa(c, d, k)
# ---------------------------------------------------------------- la forma
def tronco(flaco):
    def f(b):
        g = 1 - .10 * flaco; c = .018 * flaco
        b.perfil([(-.384, .640, .594, .618, .016, 2.0, 2.0), (-.366, .668, .552, .610, .044 * g, 2.0, 2.0), (-.326, .692, .522 + c, .600, .074 * g, 2.1, 2.0), (-.270, .702, .506 + c, .596, .084 * g, 2.2, 2.0), (-.210, .701, .506 + 1.6 * c, .596, .076 * g, 2.3, 2.0), (-.155, .698, .492 + 2.2 * c, .590, .074 * g, 2.3, 2.0),
            (-.100, .696, .452 + 1.8 * c, .574, .086 * g, 2.2, 2.0), (-.040, .696, .408 + c, .554, .102, 2.1, 1.95), (.022, .700, .380, .538, .110, 2.0, 1.9), (.084, .711, .364, .528, .110, 1.9, 1.85), (.138, .722, .362, .524, .104, 1.85, 1.85), (.190, .722, .374, .524, .094, 1.9, 1.9), (.242, .698, .398, .526, .082, 2.0, 2.0), (.290, .650, .440, .528, .060, 2.0, 2.0), (.324, .590, .492, .530, .024, 2.0, 2.0)], k=.03, n='tronco')
        for i, z in enumerate((-.090, -.048, -.006, .036, .078)): b.tubo([(.080, .640, z + .024), (.108, .560, z + .002), (.106, .470, z + .006), (.070, .408, z + .034)], (0, 0), op='surco', am=-.0042 * flaco, k=.0110, par=True, n='costilla')
        b.huevo((.046, .690, -.236), (.022, .012 + .010 * flaco, .030), k=.026, par=True, n='cadera')
        for i in range(8): z = -.300 + i * .062; b.huevo((0, np.interp(z, [-.3, -.1, .14], [.700, .697, .722]), z), (.010, .008 + .006 * flaco, .014), k=.018, n='espinazo')
        b.huevo((0, .728, .120), (.036, .014, .052), k=.04, n='cruz')
    return f
def cuello(b):
    b.tubo([(0, .612, .176), (0, .680, .252), (0, .746, .310), (0, .796, .348)], (.112, .101, .090, .080), k=.05, n='cuello'); b.huevo((0, .500, .292), (.056, .074, .044), k=.05, n='pecho'); b.huevo((.046, .450, .262), (.048, .064, .046), k=.044, par=True, n='pecho'); b.lonja((.048, .786, .330), (.084, .640, .262), .036, .042, (1, 0, 0), .42, k=.030, par=True, n='cuello')
def cabeza(b):
    b.entra(Rc, J['cabeza'], KC); b.huevo((0, .020, .018), (.0620, .0510, .0640), k=.02, n='craneo'); b.huevo((0, .034, .030), (.0500, .0330, .0520), k=.03, n='craneo'); b.huevo((.0380, -.0130, .0360), (.0310, .0390, .0430), k=.026, par=True, n='cachete'); b.huevo((.0190, .0340, .0830), (.0165, .0090, .0140), k=.016, par=True, n='ceja')
    b.hueso((0, .0010, .0840), (0, -.0060, .1660), .0365, .0235, k=.032, n='hocico'); b.huevo((0, .0070, .1300), (.0190, .0150, .0500), k=.016, n='hocico'); b.huevo((.0130, -.0150, .1600), (.0190, .0175, .0220), k=.012, par=True, n='belfo'); b.hueso((0, -.0310, .0720), (0, -.0295, .1560), .0265, .0165, k=.012, n='quijada')
    b.huevo(OJO, (R_OJO + .0032,) * 3, k=.009, par=True, n='parpado'); b.huevo(OJO + MIRA * .0130 + MO[1] * .0002, (.0118, .0068, .0125), MO, k=.002, op='-', par=True, n='abertura')
    b.tubo([(.0110, -.0200, .1760), (.0240, -.0220, .1560), (.0310, -.0205, .1240), (.0380, -.0120, .0900)], (0, 0), op='surco', am=.0052, k=.0046, par=True, n='boca'); b.tubo([(0, .046, .100), (0, .058, .060)], (0, 0), op='surco', am=.0030, k=.010, n='surco'); b.sale()
def pata_del(b):
    h, r, m, d = (J[k] for k in ('hum', 'rad', 'man', 'ded')); b.lonja((.054, .662, .142), (.090, .506, .250), .042, .038, (1, 0, -.15), .48, k=.034, par=True, n='hombro'); b.lonja((.080, .592, .080), (.094, .424, .096), .050, .033, (1, 0, 0), .52, k=.030, par=True, n='triceps'); b.huevo((.092, .496, .246), (.028, .040, .034), k=.032, par=True, n='hombro'); b.hueso(h, r + v3(0, .012, .008), .036, .031, k=.022, par=True, n='brazo'); b.hueso(r + v3(.001, .026, -.030), r + v3(0, -.006, -.008), .0150, .024, k=.014, par=True, n='codo')
    b.hueso(r, m, .0365, .0245, k=.018, par=True, n='antebrazo'); b.huevo(m + v3(0, .002, .003), (.0265, .0270, .0265), k=.012, par=True, n='carpo'); b.hueso(m, d + v3(0, .010, 0), .0240, .0265, k=.012, par=True, n='mano'); TH.pie(b, d, .0430)
def pata_tra(b):
    t, m, d = (J[k] for k in ('tib', 'met', 'dtr')); b.lonja((.054, .630, -.284), (.080, .502, -.254), .064, .070, (1, 0, 0), .46, k=.030, par=True, n='muslo'); b.lonja((.080, .528, -.244), (.092, .420, -.200), .066, .042, (1, 0, 0), .46, k=.032, par=True, n='muslo'); b.lonja((.060, .600, -.214), (.086, .424, -.172), .042, .030, (1, 0, 0), .58, k=.024, par=True, n='muslo'); b.huevo(t + v3(0, .006, .008), (.028, .032, .028), k=.016, par=True, n='rodilla')
    b.hueso(t + v3(-.002, -.018, -.010), m + v3(0, .028, .012), .0400, .0225, k=.020, par=True, n='pierna'); b.tubo([t + v3(-.004, -.080, -.100), t + v3(-.006, -.130, -.150), m + v3(0, .050, -.026)], (.0140, .0095, .0100), k=.010, par=True, n='tendon'); b.hueso(m + v3(0, .040, -.022), m, .0130, .0175, k=.012, par=True, n='corvejon'); b.hueso(m, d + v3(0, .008, 0), .0220, .0245, k=.010, par=True, n='caña'); TH.pie(b, d, .0405)
COLA = dict(rosca=[(0, .668, -.354), (.004, .738, -.402), (.016, .806, -.374), (.030, .820, -.300), (.044, .782, -.238), (.050, .735, -.232)], baja=[(0, .668, -.354), (.004, .660, -.424), (.010, .600, -.470), (.020, .530, -.486), (.032, .470, -.470), (.040, .436, -.432)])
def esqueleto(cola):
    E = cb.Esqueleto(); q = J; esp = lambda p: v3(p) * [-1, 1, 1]; E.pon('raiz', None, q['raiz'], forma=[((-.040, .632, -.30), (.040, .632, -.30), .034), ((0, .600, -.33), (0, .600, -.24), .044)]); L = ['lomo_1', 'lomo_2', 'lomo_3', 'lomo_4', 'cuello_1']; pa = 'raiz'
    for i, n in enumerate(L[:-1]): a, c = q[n], q[L[i + 1]]; E.pon(n, pa, a, forma=[(a + v3(0, -.008, .01), c + v3(0, -.008, -.01), .038), (a + v3(0, -.110 - .020 * i, .01), c + v3(0, -.110 - .020 * i, -.01), .060 + .006 * i)] + ([(a + v3(0, -.21, 0), c + v3(0, -.19, 0), .040)] if i > 1 else [])); pa = n
    E.pon('cuello_1', 'lomo_4', q['cuello_1'], forma=[(q['cuello_1'] + v3(0, .012, .015), q['cuello_2'] + v3(0, -.008, -.006), .044)]); E.pon('cuello_2', 'cuello_1', q['cuello_2'], forma=[(q['cuello_2'] + v3(0, .01, .01), q['cabeza'] + v3(0, -.008, -.006), .042)]); E.pon('cabeza', 'cuello_2', q['cabeza'], fin=cab((0, .0, .18)), forma=[(cab((0, .02, .02)), cab((0, -.005, .160)), .034)])
    for l, s in (('l', 1), ('r', -1)): E.pon(f'cuelga_oreja_{l}_1', 'cabeza', cab((s * .030, .056, .016)), fin=cab((s * .036, .088, .012))); E.pon(f'cuelga_oreja_{l}_2', f'cuelga_oreja_{l}_1', cab((s * .036, .088, .012)), fin=cab((s * .042, .124, .008)))
    P = np.array(COLA[cola], float)
    for i in range(5): E.pon(f'cola_{i + 1}', 'raiz' if i == 0 else f'cola_{i}', P[i], fin=P[i + 1])
    for l, m in (('l', v3), ('r', esp)):
        n = f'pata_d{l}_'; E.pon(n + '1', 'lomo_4', m(q['esc']), forma=[(m((.066, .656, .124)), m((.090, .512, .232)), .019)]); E.pon(n + '2', n + '1', m(q['hum']), forma=[(m(q['hum'] + v3(.003, -.012, -.014)), m(q['rad'] + v3(.003, .030, .012)), .018)]); E.pon(n + '3', n + '2', m(q['rad']), forma=[(m(q['rad'] + v3(0, -.020, .002)), m(q['man'] + v3(0, .022, 0)), .013)])
        E.pon(n + '4', n + '3', m(q['man']), forma=[(m(q['man'] + v3(0, -.014, .003)), m(q['ded'] + v3(0, .016, -.003)), .010)]); E.pon(f'dedos_d{l}', n + '4', m(q['ded']), fin=m(q['pun']), forma=[(m(q['ded'] + v3(s * .014, -.010, .016)), m(q['ded'] + v3(s * .014, -.014, .038)), .010) for s in (-1, 1)])
        n = f'pata_t{l}_'; E.pon(n + '1', 'raiz', m(q['fem']), forma=[(m(q['fem'] + v3(.008, -.030, .004)), m(q['tib'] + v3(-.004, .035, -.022)), .030)]); E.pon(n + '2', n + '1', m(q['tib']), forma=[(m(q['tib'] + v3(-.002, -.030, -.022)), m(q['met'] + v3(0, .040, .024)), .015)]); E.pon(n + '3', n + '2', m(q['met']), forma=[(m(q['met'] + v3(0, .030, -.018)), m(q['met']), .010), (m(q['met']), m(q['dtr'] + v3(0, .018, 0)), .010)]); E.pon(n + '4', n + '3', m(q['dtr']), fin=m(q['ptr']), forma=[(m(q['dtr'] + v3(s * .013, -.010, .016)), m(q['dtr'] + v3(s * .013, -.014, .038)), .010) for s in (-1, 1)])
    E.pon('cuelga_tira_1', 'lomo_2', (.060, .700, -.060)); E.pon('cuelga_tira_2', 'cuelga_tira_1', (.110, .600, -.110), fin=(.118, .470, -.130)); return E.cerrar()
# ---------------------------------------------------------------- el pelaje
def pintar(P, V, N, hon):
    c = {k: H(v) for k, v in P.items() if isinstance(v, str)}; h = a_cab(V); xa = np.abs(h[:, 0]); r1, r2, r3 = cb.ru(V, 7, 3, 1), cb.ru(V, 22, 2, 2), cb.ru(V * [1, 1, .35], 60, 2, 3); en = sua(-.045, .0, h[:, 2]) * sua(-.10, -.06, h[:, 1]); K = np.tile(c['costado'], (len(V), 1))
    alto = V[:, 1] + .03 * r1 + .02 * r2; k = sua(.560, .680, alto + .10 * (P['manto'] - .5)); K = capa(K, c['lomo'], .95 * k * (1 - en)); K = capa(K, c['claro'], (1 - en) * np.clip(sua(.470, .380, alto) + sua(.60, .78, -N[:, 1]) + .85 * sua(.255, .315, V[:, 2] + .02 * r2) * sua(.66, .60, V[:, 1]), 0, 1) * .92); K = capa(K, c['lomo'], .45 * (1 - en) * sua(.10, .55, r2) * sua(.45, .58, alto)); K = capa(K, K * .74, .55 * sua(.05, .6, r3) * (1 - en))
    f = np.tile(c['careta'], (len(V), 1)); f = capa(f, c['cara'], np.clip(sua(.070, .098, h[:, 2] + .006 * r2) + sua(.004, -.020, h[:, 1]) + np.exp(-((xa - .019) / .0095) ** 2 - ((h[:, 1] - .0385) / .0085) ** 2) * (h[:, 2] > .05) + .9 * sua(.006, .002, xa) * sua(.10, .05, h[:, 2]), 0, 1)); f = capa(f, c['cara'], P['canas'] * sua(-.15, .55, r2 + .9 * sua(.02, .08, h[:, 2])))      # las canas: la careta que se va borrando
    f = capa(f, H('#2b2422'), .9 * np.exp(-((np.linalg.norm(np.stack([xa, h[:, 1], h[:, 2]], 1) - OJO, axis=1) - .0135) / .0022) ** 2)); f = capa(f, H('#3a302d'), .85 * sua(.0030, .0005, np.abs(h[:, 1] + .0205)) * sua(.09, .12, h[:, 2]) * (xa > .004)); K = K * (1 - en[:, None]) + f * en[:, None]; K = capa(K, K * .55, .50 * sua(.50, .30, hon)); K = capa(K, c['claro'] * .62, .55 * sua(.060, .020, V[:, 1]))
    pelo = np.clip(.30 + .55 * sua(.20, .45, V[:, 1]) * (1 - en) + .10 * en, 0, .75) * (1 - sua(.170, .184, h[:, 2]) * en); return K, np.tile([.86, 0, .10, 0.0], (len(V), 1)), pelo
def mechon(E, cu, b, P, D, largo, ancho, alza, cae, sem, tinte, tu=.15, filas=(0, .42, .78), lomo=.24):
    """Un tramo de pelo doble: nace del cuerpo, con su color."""
    d = np.random.default_rng(sem); n = len(P); N = b.n(P); V, Nn, T, t, k, T1 = cb.mechones(P, N, D, largo * d.uniform(.72, 1.25, n), ancho * d.uniform(.8, 1.2, n), alza, cae, d.normal(0, tu, n), filas=filas, lomo=lomo, hunde=.010, semilla=sem)[:6]; HH, W = cb.pesos_de(V, cu.V, cu.H, cu.W); from scipy.spatial import cKDTree; K = cu.col[cKDTree(cu.V).query(P)[1]][k] * (.90 + .18 * t + .045 * d.normal(0, 1, n)[k])[:, None]; K = tinte(K, t, k) if tinte else K
    z = cb.Trozo(V, Nn, T, np.clip(K, 0, 1), (.88, 0, .16, 0), HH, W, parte=0, nombre='mechon'); z.T2 = T1; z.pelo = np.full(len(V), .2); return z
def en_piel(b, pts): """Puntos llevados a la piel por la normal."""; P = np.asarray(pts, float).copy(); [P.__isub__(b.n(P) * b.d(P)[:, None]) for _ in range(12)]; return P
def lanudo(E, cu, b, g, sem=5):
    """El pelo doble: la gorguera, el pecho, los calzones, la panza, los codos y el canto del lomo."""
    d = np.random.default_rng(sem); L = []; m = lambda f, n: np.array([f(d) for _ in range(n)])
    P = en_piel(b, m(lambda d: (lambda a, u: v3(math.sin(a) * .13, mez(.655, .745, u) + math.cos(a) * .10, mez(.215, .300, u) + .05 * math.cos(a + 2.6)))(d.uniform(0, PI2), d.random()), 130)); L.append(mechon(E, cu, b, P, np.tile(uni(v3(0, -.62, -.78)), (len(P), 1)), .092 * g, .042, .20, .25, 1, None))                          # la gorguera
    P = en_piel(b, m(lambda d: v3(d.uniform(-.055, .055), d.uniform(.44, .60), .34), 26)); L.append(mechon(E, cu, b, P, np.tile(uni(v3(0, -1, .10)), (len(P), 1)), .070 * g, .034, .22, .2, 2, None))                                                                                                                                       # el pecho
    P = en_piel(b, m(lambda d: v3(d.choice([-1, 1]) * d.uniform(.03, .09), d.uniform(.43, .64), -.38), 60)); L.append(mechon(E, cu, b, P, np.tile(uni(v3(0, -.80, -.60)), (len(P), 1)), .084 * g, .038, .22, .2, 3, lambda K, t, k: capa(K, H('#e0d9ca'), .35 * t)))                                                                     # los calzones
    P = en_piel(b, m(lambda d: v3(d.uniform(-.045, .045), .33, d.uniform(-.14, .20)), 30)); L.append(mechon(E, cu, b, P, np.tile(uni(v3(0, -.5, -.86)), (len(P), 1)), .060 * g, .034, .30, .3, 4, None))                                                                                                                                      # la panza
    P = en_piel(b, m(lambda d: v3(d.choice([-1, 1]) * .14, d.uniform(.46, .70), d.uniform(-.30, .20)), 88)); L.append(mechon(E, cu, b, P, np.tile(uni(v3(0, -.42, -.90)), (len(P), 1)), .052 * g, .036, .12, .2, 5, None))                                                                                                                 # el costado: la capa de afuera, acostada
    P = en_piel(b, np.array([v3(d.uniform(-.022, .022), .78, z) for z in np.arange(.20, -.34, -.0125)])); L.append(mechon(E, cu, b, P, np.tile(uni(v3(0, .0, -1)), (len(P), 1)), .052 * g, .026, .07, .1, 6, None)); return L
def cola_(E, c, cual, g):
    P = cb.curva(np.array(COLA[cual], float), 16); u = np.linspace(0, 1, 16); r = np.interp(u, [0, .2, .55, .85, 1], [.024, .034, .042, .036, .010]) * (.75 + .25 * g); V, N, T = cb.cordon(P, r, 7)[:3]; d = np.random.default_rng(8); from scipy.spatial import cKDTree; i = cKDTree(P).query(V)[1]
    def pesa(i_): x = np.clip(u[i_] * 5 - .5, 0, 3.999); a = np.floor(x).astype(int); w = x - a; I = np.array([E[f'cola_{k + 1}'] for k in range(5)]); return np.stack([I[a], I[a + 1], 0 * a, 0 * a], 1), np.stack([1 - w, w, 0 * w, 0 * w], 1)
    K0 = lambda uu, ny: capa(capa(np.tile(H(c['lomo']), (len(uu), 1)), H(c['costado']), sua(.2, .7, uu)), H(c['claro']), np.clip(sua(.62, .95, uu) + .7 * sua(.0, -.6, ny), 0, 1)); z = cb.Trozo(V, N, T, K0(u[i], N[:, 1]), (.88, 0, .14, 0), *pesa(i), parte=0, nombre='cola'); z.pelo = np.full(len(V), .2); L = [z]
    n = 84; j = d.integers(1, 15, n); a = d.uniform(0, PI2, n); ta = np.gradient(P, axis=0); ta = uni(ta); A = uni(np.cross(ta, [1, .1, .2])); B_ = np.cross(ta, A); NN = A[j] * np.cos(a)[:, None] + B_[j] * np.sin(a)[:, None]; Q = P[j] + NN * r[j][:, None] * .86; V, Nn, T, t, k, T1 = cb.mechones(Q, NN, ta[j] + NN * .35, .088 * g * d.uniform(.7, 1.2, n), .038, .24, .05, d.normal(0, .2, n), lomo=.24, hunde=.008, semilla=9)[:6]; z = cb.Trozo(V, Nn, T, np.clip(K0(u[j][k], NN[k][:, 1]) * (.82 + .28 * t)[:, None], 0, 1), (.88, 0, .16, 0), *pesa(j[k]), parte=0, nombre='mechon'); z.T2 = T1; z.pelo = np.full(len(V), .2); L.append(z); return L
def orejas(E, c, cuales):
    L = []
    for l, s in (('l', 1), ('r', -1)):
        V, K, W, TT = [], [], [], []; nu, nv = 5, 6; caida = cuales == 'una_caida' and s < 0; mord = cuales == 'mordida' and s > 0
        for cara in (0, 1):
            for v in np.linspace(0, 1, nv):
                w = .0345 * (1 - v ** 1.6) * (1 + .25 * v) + .0014; y = .050 + .084 * v; z0 = .010 - .004 * v; x0 = .037 + .010 * v
                if caida and v > .5: q = (v - .5) / .5; y = .050 + .042 + .018 * math.sin(q * 2.2); z0 = .008 + .040 * q; x0 = .042 + .014 * q; y -= .012 * q
                for u in np.linspace(-1, 1, nu): ca = .016 * (1 - u * u) * (1 - .5 * v); k = .72 if mord and v > .55 and u > .1 else 1.0; V.append(cab((s * (x0 + u * w * .92 * k), y * (1 if k == 1 else .97), z0 - ca + (.0026 if cara else 0) + .010 * abs(u) * (1 - v)))); K.append(mez(H('#b58f84'), H('#7c5d55'), 1 - v) * (.75 + .25 * abs(u)) if cara else mez(H(c['oreja']), H(c['lomo']), .4 * (1 - v))); W.append(v)
        V = np.array(V); g = nu * nv
        for cara in (0, 1):
            for i in range(nv - 1):
                for j in range(nu - 1): a = cara * g + i * nu + j; q = [(a, a + 1, a + nu + 1), (a, a + nu + 1, a + nu)]; TT += [t[::-1] for t in q] if (cara == 0) == (s > 0) else q
        T = np.array(TT, np.int32); N = cb.normales_malla(V, T); W = np.array(W); w2 = sua(.25, .75, W); w0 = sua(.18, .0, W) * .8; z = cb.Trozo(V, N, T, np.array(K), (.8, 0, .25, 0), np.tile([[E[f'cuelga_oreja_{l}_1'], E[f'cuelga_oreja_{l}_2'], E['cabeza'], 0]], (len(V), 1)), np.stack([(1 - w2) * (1 - w0), w2 * (1 - w0), w0, 0 * w0], 1), parte=1, nombre='orejas'); z.pelo = np.full(len(V), .15); z.T2 = z.T; L.append(z)
    return L
def ojos(E, c):
    L = []
    for s, l in ((1, 0), (-1, 1)):
        V, T = (lambda q: (q[0], np.asarray(q[-1], int)))(cb.esfera(7, 10)); V = np.asarray(V, float); V = V / np.linalg.norm(V, axis=1, keepdims=True); m = MIRA * [s, 1, 1]; a = V @ uni(m); Q = cab(OJO * [s, 1, 1] + V * R_OJO); K = np.tile(H('#1d1715'), (len(V), 1)); K = capa(K, H(c['ojos'][l]), sua(.55, .68, a)); K = capa(K, H('#120e0d'), sua(.93, .965, a) * (1 if H(c['ojos'][l]).mean() < .55 or c['canas'] < .5 else .25)); L.append(cb.Trozo(Q, V @ Rc, T, K, (.06, 0, 0, .0), *cb.pegado(len(V), E['cabeza']), parte=1, nombre='ojo')); L[-1].T2 = L[-1].T
    return L
# ---------------------------------------------------------------- el arnés: una cincha de lona y cuero, cosida mil veces
def cincha(E, cu, b, z0, y0, inclina, w, col, col2, n=22, off=.006, ab=(0, PI2)):
    """Una vuelta alrededor del cuerpo por (y0, z0), inclinada `inclina` grados."""
    a = np.linspace(*ab, n + (0 if ab[1] - ab[0] >= PI2 - .01 else 1), endpoint=not (ab[1] - ab[0] >= PI2 - .01)); ejez = rx(gr(inclina)).T @ v3(0, 0, 1); up = rx(gr(inclina)).T @ v3(0, 1, 0); D = np.sin(a)[:, None] * v3(1, 0, 0) + np.cos(a)[:, None] * up; o = np.tile(v3(0, y0, z0), (len(a), 1)); r = np.full(len(a), .02)
    for _ in range(60): d = b.d(o + D * r[:, None]); r = np.where(d < off, r + np.clip(off - d, .0005, .02), r)
    ce = len(a) == n; V = np.concatenate([o + D * (r + h)[:, None] + ejez * k * w for k, h in ((-.5, -.004), (-.5, .004), (.5, .004), (.5, -.004))]); m = len(a); T = [t for j in range(3) for i in range(m if ce else m - 1) for t in ((j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m), (j * m + i, (j + 1) * m + (i + 1) % m, (j + 1) * m + i))]; T = np.array(T, np.int32); N = cb.normales_malla(V, T); N = N * np.sign((N * np.tile(D, (4, 1))).sum()); G = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (G * N[T[:, 0]]).sum() > 0 else T[:, ::-1].copy()
    K = np.where((np.arange(len(V)) // m % 3 == 0)[:, None], H(col2), H(col)) * (1 + .12 * cb.ru(V, 40, 2, 6))[:, None]; HH, W = cb.pesos_de(V, cu.V, cu.H, cu.W); z = cb.Trozo(V, N, T, np.clip(K, 0, 1), (.82, 0, 0, 0), HH, W, parte=0, nombre='arnes'); z.T2 = z.T; z.pelo = np.zeros(len(V)); return z, o + D * r[:, None]
def arnes(E, cu, b, cual):
    c1, c2 = '#565a63', '#8a7f6c'; L = []; z, _ = cincha(E, cu, b, .250, .610, 42, .036, c1, c2); L.append(z); z, R_ = cincha(E, cu, b, -.010, .560, 0, .034, c1, c2); L.append(z); ru = lambda a, e: [a + (e - a) * t for t in np.linspace(0, 1, 7)]
    for s in (1, -1):
        for A, B_ in ((v3(s * .070, .700, .205), v3(s * .085, .660, -.010)), (v3(s * .075, .520, .290), v3(s * .108, .500, -.010))): P = en_piel(b, np.array(ru(A, B_))) ; P = P + b.n(P) * .008; V, N, T = cb.cordon(P, .0105, 4, chato=.42)[:3]; z = cb.Trozo(V, N, T, np.tile(H(c1), (len(V), 1)) * (.92 + .1 * cb.ru(V, 40, 2, 7))[:, None], (.82, 0, 0, 0), *cb.pesos_de(V, cu.V, cu.H, cu.W), parte=0, nombre='arnes'); z.pelo = np.zeros(len(V)); z.T2 = z.T; L.append(z)
    for s, q in ((1, .705), (-1, .705)): P = en_piel(b, np.array([v3(s * .060, q, -.006)])) + v3(0, .010, 0); V, T = (lambda q: (q[0], np.asarray(q[-1], int)))(cb.esfera(5, 7)); V = np.asarray(V, float) * [.011, .011, .017] + P[0]; z = cb.Trozo(V, uni(V - P[0]), T, H('#8f98a4'), (.40, .55, 0, 0), *cb.pesos_de(V, cu.V, cu.H, cu.W), parte=0, nombre='plomo'); z.pelo = np.zeros(len(V)); z.T2 = z.T; L.append(z)      # los plomos, como en las trenzas de la gente
    P = np.array([(.060, .712, -.060), (.100, .660, -.092), (.114, .596, -.110), (.118, .530, -.122), (.120, .478, -.130)] if cual == 'cortado' else [(0, .735, -.020), (0, .742, -.140), (0, .738, -.260), (0, .720, -.380)], float); P = cb.curva(P, 9); V, N, T = cb.cordon(P, .0095, 4, chato=.45)[:3]; u = np.clip((P[0, 1] - V[:, 1]) / max(P[0, 1] - P[-1, 1], 1e-3), 0, 1); I1, I2 = E['cuelga_tira_1'], E['cuelga_tira_2']; w2 = sua(.35, .6, u)
    z = cb.Trozo(V, N, T, capa(np.tile(H(c1), (len(V), 1)), H('#cfc6b4'), sua(.86, 1, u)), (.82, 0, 0, 0), *( (np.tile([[I1, I2, 0, 0]], (len(V), 1)), np.stack([1 - w2, w2, 0 * w2, 0 * w2], 1)) if cual == 'cortado' else cb.pesos_de(V, cu.V, cu.H, cu.W)), parte=0, nombre='tira'); z.pelo = np.zeros(len(V)); z.T2 = z.T; L.append(z)
    if cual == 'cortado':      # las hilachas de donde la cortaron
        d = np.random.default_rng(3); e = P[-1]; Q = np.tile(e, (7, 1)) + d.normal(0, .004, (7, 3)); V, Nn, T, t, k, T1 = cb.mechones(Q, np.tile(v3(1, 0, 0), (7, 1)), np.stack([d.normal(0, .4, 7), -np.ones(7), d.normal(0, .5, 7)], 1), .040 * d.uniform(.6, 1.3, 7), .0075, .1, 0, 0, filas=(0, .6), hunde=.002, semilla=3)[:6]; z = cb.Trozo(V, Nn, T, H('#cfc6b4'), (.9, 0, .1, 0), *cb.pegado(len(V), I2), parte=0, nombre='hilachas'); z.pelo = np.zeros(len(V)); z.T2 = T1; L.append(z)
    return L
# ---------------------------------------------------------------- lo que sabe hacer
PIE = dict(cuello=0, estable=.8, oreja=6, cola=0)
def rosca(B, u=0.0):
    """Hecha un ovillo: el lomo en arco de costado, la nariz debajo de la cola. Las patas van recogidas con su cadera y con su hombro."""
    p = dict(cabeceo=0, arco=10, lado=168, alabeo=6, tuerce=8, estable=.04, cuello=-52, cuello_y=58, cabeza_y=40, cabeza_p=6, cabeza_r=14, oreja=-14, cola=-46, cola_y=150); p = B.pon(p, 'lomo_2', y=.178 + .004 * u, z=-.06); r, Q = B.posar(p); O, R = cb.armar(B.E, r, Q)
    ce = (O[B.E['raiz']] + O[B.E['lomo_4']] + O[B.E['lomo_2']] + O[B.E['cabeza']]) / 4
    for k, P in B.P.items(): i = B.E['lomo_4' if P.del_ else 'raiz']; sg = 1 if P.suelo[0] > 0 else -1; v = (ce - O[i]) * [1, 0, 1]; la = ry(math.pi / 2) @ uni(v); q = O[i] * [1, 0, 1] + v * (.62 if P.del_ else .86) + la * sg * .035; d = q - v3(P.suelo) * [1, 0, 1]; p[k + '_x'], p[k + '_z'], p[k + '_y'] = float(d[0]), float(d[2]), .030; p[k + '_g'] = math.degrees(math.atan2(v[0], v[2])); p[k + '_l'] = -74; p[k + '_lw'] = 1; p[k + '_p'] = -40 if P.del_ else 20; p[k + '_o'] = 4
    return p
def clips(B, v=1.0):
    """`v`: cuánto pesan los años (0 un perro joven, 1 la Vieja): la cabeza más baja, el paso más corto."""
    HO = lambda *a, **k: ma.hornear(B, *a, **k); L = []; mz = TH.mezcla; q0 = dict(PIE, cuello=-9 * v, cabeza_p=5 * v)
    def quieto(f): q = PI2 * f; a = S(.30, .38, f) - S(.62, .70, f); p = dict(q0); p.update(x=.006 * math.sin(q), y=-.002 + .002 * math.cos(3 * q), arco=.8 * math.cos(3 * q), cuello=q0['cuello'] + 5 * a, cuello_y=-16 * a, cabeza_y=-14 * a, oreja=6 + 20 * a, oreja_r=-12 * (S(.80, .83, f) - S(.86, .90, f)), cola_y=3 * math.sin(q)); return p
    L.append(HO('quieto', 4.4, quieto, True, fps=12))
    def mira(f): q = PI2 * f; l = S(.25, .32, f) - S(.72, .80, f); return dict(q0, cuello=20, cabeza_p=-4, cabeza_r=13 * l, cuello_r=3 * l, oreja=40, y=.002 * math.cos(3 * q), arco=.6 * math.cos(3 * q), z=.010, cola=-4, estable=.9)      # no mueve la cola: te mira la boca
    L.append(HO('mira', 4.0, mira, True, fps=12))
    def senala(f): q = PI2 * f; te = .35 * math.sin(PI2 * 9 * f * 3.0); return dict(q0, y=-.030, z=.030, cabeceo=5, arco=5, cuello=-62 + .6 * math.cos(2 * q), cabeza_p=30 + te, oreja=46, oreja_x=0, estable=.55, cola=10, dl_y=.150, dl_z=.035, dl_t=62, dl_c=66 + te, dl_v=1, tl_z=-.030, tr_z=.020, aire=0)      # la cabeza baja y una mano en el aire
    L.append(HO('senala', 3.0, senala, True, fps=12))
    L.append(HO('alerta', .8, ma.Gesto(.8, [(0, dict(q0)), (.10, dict(q0, y=-.010, cuello=-4)), (.26, dict(q0, cuello=18, cabeza_p=0, oreja=46, z=.014, y=.006, estable=.9)), (.8, dict(q0, cuello=16, cabeza_p=0, oreja=44, z=.012, y=.004, estable=.9))], base=q0)))
    pa = lambda f: {**TH.paso(f), **dict(cuello=TH.paso(f)['cuello'] - 16 * v, cabeza_p=TH.paso(f)['cabeza_p'] + 11 * v, oreja=4 + 5 * TH.o(f, .3, 2), cola=6 * TH.o(f, .2, 2), cola_y=10 * TH.o(f, .15, 2))}; tr = lambda f: {**TH.trote(f), **dict(cuello=TH.trote(f)['cuello'] - 6 * v, oreja=10 + 8 * TH.o(f, .33, 2), cola=8 * TH.o(f, .3, 2), cola_y=8 * TH.o(f, .15))}; ga = lambda f: {**TH.galope(f), **dict(oreja=-30 + 16 * TH.o(f, .62), cola=-14 + 16 * TH.o(f, .3), cola_y=0)}; ras = lambda f: {**TH.rastreo(f), **dict(y=-.120, oreja=10, cola=4, cola_y=8 * math.sin(4 * math.pi * f))}
    M_ = dict(caminar=(TH.MARCHAS['caminar'], .94 - .10 * v, pa), correr=(TH.MARCHAS['correr'], 1.22, tr), galopar=(TH.MARCHAS['galopar'], 2.0, ga), olfatear=(TH.MARCHAS['olfatear'], .64, ras))
    for n, (q, la, cu) in M_.items():
        z = ma.Marcha(q.dur * 1.06, la, q.fases, q.apoyo, q.alto, q.centro, q.junta, q.dobla, cu, q.empuja, q.desde); L.append(HO(n, z.dur, z, True, fps=24 if n != 'olfatear' else 18, ev=z.pisadas(z.dur), zancada=la))
    sen = B.pon(dict(cabeceo=-44, arco=22, estable=.92, cuello=-4 - 4 * v, cabeza_p=4, oreja=8, cola=-10, dl_x=.014, dr_x=-.014, dl_g=8, dr_g=-8, tl_z=.255, tr_z=.255, tl_x=.034, tr_x=-.034, tl_l=-68, tr_l=-68, tl_lw=1, tr_lw=1, tl_p=40, tr_p=40, tl_o=16, tr_o=16, tl_g=10, tr_g=-10, dl_z=-.006, dr_z=-.006), 'raiz', y=.235, z=-.205)
    def sent(t): u = S(.08, .86, t); p = mz(dict(q0), sen, u); p['cabeza_p'] += 9 * math.sin(math.pi * u); p['tl_y'] = .020 * math.sin(math.pi * S(.14, .5, t)); p['tr_y'] = .020 * math.sin(math.pi * S(.34, .74, t)); return p
    L.append(HO('sentarse', .95, sent, fps=18))
    def sentado(f): q = PI2 * f; a = S(.18, .26, f) - S(.50, .58, f); return dict(sen, cuello=sen['cuello'] + 5 * a, cuello_y=14 * a, cabeza_y=18 * a, oreja=8 + 22 * a, oreja_l=-10 * (S(.70, .73, f) - S(.76, .80, f)), arco=sen['arco'] + .8 * math.cos(3 * q))
    L.append(HO('sentado', 4.6, sentado, True, fps=12))
    def apoya(f): q = PI2 * f; return dict(sen, cabeceo=-36, z=sen['z'] + .030, y=sen['y'] - .008 + .002 * math.cos(3 * q), cuello=-34, cabeza_p=13, estable=.5, oreja=-16, cuello_r=4, cabeza_r=5, arco=sen['arco'] + .8 * math.cos(3 * q))      # la cabeza en una rodilla
    L.append(HO('apoya', 4.0, apoya, True, fps=10))
    L.append(HO('sacudirse', 2.3, lambda t: {**TH.sacudida(t), **dict(cola=10 * math.sin(t * 30) * S(.4, .7, t) * (1 - S(1.5, 1.9, t)), oreja=-22 * math.sin(PI2 * 5.2 * t) * S(.3, .6, t) * (1 - S(1.5, 1.9, t)))}, ev=dict(sacude=.50, sacude_2=.95, sacude_3=1.40)))
    def en_circulo(t, T0, vueltas, p):
        """Da la vuelta en el sitio: cada pata da sus pasos y el cuerpo gira parejo."""
        u = np.clip(t / T0, 0, 1); th = 360 * vueltas * (u * u * (3 - 2 * u) * .25 + u * .75); p = dict(p); p['guinada'] = th; p['lado'] = p.get('lado', 0) + 34 * math.sin(math.pi * u); p['cuello_y'] = p.get('cuello_y', 0) + 26 * math.sin(math.pi * u); n = 7 * vueltas
        for i, k in enumerate(('dl', 'tr', 'dr', 'tl')):
            L_ = B.P[k].suelo; x = th / 360 * n + i * .25; e = math.floor(x); w = x - e; a = (e + S(.55, 1.0, w) - i * .25) * 360 / n if th < 360 * vueltas - .1 else 360 * vueltas; a = max(0.0, min(360.0 * vueltas, a)); q = ry(gr(a)) @ v3(L_) - v3(L_); p[k + '_x'] = float(q[0]); p[k + '_z'] = float(q[2]); p[k + '_g'] = a; p[k + '_y'] = .045 * math.sin(math.pi * np.clip((w - .55) / .45, 0, 1)) if 0 < th < 360 * vueltas - 1 else 0; p[k + '_t'] = 20 * math.sin(math.pi * np.clip((w - .55) / .45, 0, 1)) if 0 < th < 360 * vueltas - 1 else 0
        return p
    ro = rosca(B); ro['guinada'] = 0
    def echarse(t):
        if t < 2.3: return en_circulo(t, 2.3, 1, dict(q0, cuello=-40 * S(0, .4, t), cabeza_p=20 * S(0, .4, t), y=-.030 * S(0, .5, t)))
        u = S(2.3, 3.5, t); return mz(dict(q0, cuello=-40, cabeza_p=20, y=-.030, guinada=0), ro, u)
    L.append(HO('echarse', 3.7, echarse, fps=18, ev=dict(baja=3.1))); L.append(HO('echado', 4.8, lambda f: rosca(B, math.cos(PI2 * f)), True, fps=8)); L.append(HO('levantarse', 1.5, lambda t: mz(ro, dict(q0), S(.10, 1.25, t)), fps=18)); return L
def ficha(ident, K, E, nota, pelo=True):
    z = lambda n: round(K[n]['zancada'], 3); w = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); p = lambda n: [round(float(x), 4) for x in E.fin[E[n]] - E.pos(n)]
    return dict(id=ident, talla=1.0, alto=.93, peso=.7, cortes=False, pelaje=pelo, nota=nota + ' No ladra nunca: `mira` es cuando se para y te mira la boca, `senala` cuando hay alguien abajo.', variantes=[dict(n='unica', grupos=[], peso=1)], cadenas=[*[dict(huesos=[f'cuelga_oreja_{l}_1', f'cuelga_oreja_{l}_2'], rigidez=420, peso=.5, viento=.20, freno=.5, punta=p(f'cuelga_oreja_{l}_2')) for l in 'lr'], dict(huesos=[f'cola_{i}' for i in range(1, 6)], rigidez=260, peso=.4, viento=.08, freno=.5), dict(huesos=['cuelga_tira_1', 'cuelga_tira_2'], rigidez=10, peso=.7, viento=.7, freno=.35, punta=p('cuelga_tira_2'))],
        luces=[], mira=dict(huesos=dict(cuello_1=.22, cuello_2=.30, cabeza=.48), giroMax=70, alzaMax=30), acciones=dict(quieto=ac('quieto', .25), espera=[ac('sacudirse', .2, cada=[16, 40]), ac('mira', .3, cada=[9, 20])], alerta=ac('alerta', .12), sentarse=ac('sentarse', .2), sentado=ac('sentado', .2), echarse=ac('echarse', .2), echado=ac('echado', .25), levantarse=ac('levantarse', .15)),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=w('caminar'), hasta=2.9), dict(clip='correr', zancada=z('correr'), natural=w('correr'), desde=2.9, hasta=6.2, nota='trote'), dict(clip='galopar', zancada=z('galopar'), natural=w('galopar'), desde=6.2), dict(clip='olfatear', zancada=z('olfatear'), natural=w('olfatear'), suelta=True)], mezclaMarchas=.16)
def malla(flaco=.5, pelaje='gris', orejas_='paradas', cola='rosca', arnes_='entero', pelo=1.0, puntos=3000):
    c = PELAJES[pelaje]; E = esqueleto(cola); b = Barro(); [g(b) for g in (tronco(flaco), cuello, pata_del, pata_tra, cabeza)]; V, N, T = b.cocer(.0036); col, mat, pe = pintar(c, V, N, cb.hondura(V, N, T)); hc = a_cab(V); ca = sua(-.02, .04, hc[:, 2]) * sua(-.10, -.07, hc[:, 1]); do = np.linalg.norm(np.stack([np.abs(hc[:, 0]), hc[:, 1], hc[:, 2]], 1) - OJO, axis=1); fino = 1 + 2.2 * ca + 4.5 * sua(.030, .016, do) + .9 * sua(.09, .045, V[:, 1])
    X, Nn, F, D = cb.pareja(V, N, T, puntos, fino, dict(col=cb.lineal(col), mat=mat, pelo=pe[:, None])); quien = [n for n in E.n if not n.startswith(('cuelga', 'cola'))]; HH, W = cb.pesos_por_dentro(E, b.d, X.copy(), F, quien, h=.009, blando=.50, base=.004); p = cb.Trozo(X.copy(), Nn, F, cb.srgb(D['col']), D['mat'], HH, W, TH.partes_de(E, HH, W), nombre='cuerpo'); p.pelo = D['pelo'][:, 0]; h_ = a_cab(X); p.fino2 = 1 + 2.4 * sua(-.02, .04, h_[:, 2]) * sua(-.10, -.07, h_[:, 1]); L = [p]
    t = Barro(); t.entra(Rc, J['cabeza'], KC); t.huevo((0, .0000, .1870), (.0155, .0125, .0110), k=.004); t.huevo((.0080, -.0045, .1930), (.0030, .0024, .0060), k=.002, op='-', par=True); t.sale(); V, N, T = t.cocer(.0018); X2, N2, F2, _ = cb.pareja(V, N, T, 90); L.append(cb.Trozo(X2, N2, F2, H('#1b1514'), (.24, 0, 0, 0), *cb.pegado(len(X2), E['cabeza']), parte=1, nombre='trufa')); L += ojos(E, c) + orejas(E, c, orejas_) + cola_(E, c, cola, pelo) + lanudo(E, p, b, pelo)
    if arnes_: L += arnes(E, p, b, arnes_)
    for q, ao in zip(L, cb.oclusion([(q.V, q.N, q.T) for q in L], .012, .30)): q.ao = np.maximum(ao, .8) if q.nombre == 'ojo' else np.maximum(ao, .55) if q.nombre == 'mechon' else ao
    for q in L:
        if not hasattr(q, 'pelo'): q.pelo = np.zeros(len(q.V))
    return E, L
def bicho(E):
    P = []
    for l, m in (('l', v3), ('r', lambda p: v3(p) * [-1, 1, 1])): P.append(ma.Pata(E, 'd' + l, [f'pata_d{l}_{i}' for i in (1, 2, 3, 4)] + [f'dedos_d{l}'], True, m(J['pun']))); P.append(ma.Pata(E, 't' + l, [f'pata_t{l}_{i}' for i in (1, 2, 3, 4)], False, m(J['ptr'])))
    return ma.Bicho(E, P, ['raiz', 'lomo_1', 'lomo_2', 'lomo_3', 'lomo_4'], ['cuello_1', 'cuello_2'], 'cabeza', None, [f'cola_{i}' for i in range(1, 6)], dict(l=('cuelga_oreja_l_1', 'cuelga_oreja_l_2'), r=('cuelga_oreja_r_1', 'cuelga_oreja_r_2')), paradas=True)
def perro(ident, nota='', tam=1.0, flaco=.5, pelaje='gris', orejas='paradas', cola='rosca', arnes='entero', pelo=1.0, anos=.0):
    E, L = malla(flaco, pelaje, orejas, cola, arnes, pelo); B = bicho(E); K = clips(B, anos); d = ficha(ident, {k['n']: k for k in K}, E, nota); d['talla'] = tam; cb.liviana_de([p for p in L if p.nombre == 'cuerpo'], 1300); cb.liviana_de([p for p in L if p.nombre in ('trufa', 'cola')], 130); P = cb.juntar(L); ru = f'{cb.SALIDA}/{ident}.c3d'; cb.escribir_c3d(ru, ident, d['alto'], P, E, K, extra=dict(cadenas=d['cadenas'])); TH.pelaje(ru, L); cb.escribir_ficha(ident, d)
    print(ident, sum(len(p.T) for p in L), 'triángulos,', sum(len(p.T2) for p in L), 'el liviano,', len(E.n), 'huesos,', len(K), 'clips,', os.path.getsize(ru) // 1024, 'KB', {p.nombre: 0 for p in L}.keys()); return E, L, K
# ---------------------------------------------------------------- los perros. El que viene después suma su renglón
PERROS = dict(vieja=dict(nota='La Vieja, la perra que guiaba el trineo: blanca del hocico, flaca, un ojo nublado, el arnés puesto y la tira cortada.', flaco=1.0, pelaje='vieja', orejas='una_caida', cola='rosca', arnes='cortado', pelo=.92, anos=1.0, tam=1.1))
def ver(ident, L_, sal):
    q = {k: v for k, v in PERROS[ident].items() if k != 'nota'}; an = q.pop('anos', 0); q.pop('tam', 0); E, L = malla(q['flaco'], q['pelaje'], q['orejas'], q['cola'], q['arnes'], q['pelo']); P = cb.juntar(L); O = [cb.foto(P, az=az, el=el, ppm=300, tam=(300, 290), centro=(0, .45, 0), luz='taller') for az, el in ((35, 12), (90, 6), (-35, 30), (180, 20))]
    if L_:
        K = {k['n']: k for k in clips(bicho(E), an)}
        for s in L_: n, f, az = (s.split(':') + ['45'])[:3]; k = K[n]; i = int(round(float(f) * (len(k['q']) - 1))); O.append(cb.tira(P, E, k, [i], az=float(az), el=30, ppm=300, tam=(300, 290), centro=(0, .40, 0)))
    from PIL import Image
    im = [Image.fromarray(np.asarray(x)[..., :3].astype(np.uint8)) if not isinstance(x, Image.Image) else x for x in O]; W = max(x.width for x in im); HH = max(x.height for x in im); o = Image.new('RGB', (W * 4, HH * ((len(im) + 3) // 4))); [o.paste(x, ((i % 4) * W, (i // 4) * HH)) for i, x in enumerate(im)]; o.resize((900, int(o.height * 900 / o.width))).save(sal); print(sal, o.size)
if __name__ == '__main__':
    a = sys.argv[1:] or ['vieja']
    if a[0] == 'ver': ver(a[1], a[2:], f'{os.environ.get("TMP3D", "/tmp")}/{a[1]}.png')
    else: [perro(k, **PERROS[k]) for k in a]
