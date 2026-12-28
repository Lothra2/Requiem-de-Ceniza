"""El arquero de hueso (esqueleto_arquero): los Olvidados que en vida guardaron las murallas de la abadía. Los mismos huesos y la misma brasa pálida que el esqueleto; el arco es una costilla enorme con su tendón, y las flechas
las lleva clavadas en la coronilla de otra calavera, colgada a la espalda: cuando te da la espalda, la que te mira es ella.

    $PY esqueleto_arquero.py carne [pieza,pieza] | tela | cosas | armar | exportar [clip,clip] | retrato [variante] [clip:segundo] [rumbo] [salida]

Usa las piezas de esqueleto.py (que a su vez salen de osario.py) con otra postura. Grupos: 7 la venda de los ojos, 4 la calavera de ciervo con sus astas, 13 el manto del hombro izquierdo, 14 la capucha de mortaja, 15 el brillo
de la brasa (se apaga al morir), 16 la lápida."""
import sys, math, numpy as np
import osario as os_, esqueleto as es
from esqueleto import *
D = f'{C.TMP}/esqueleto_arquero'; C.os.makedirs(D, exist_ok=True)
SALE = C.os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/esqueleto_arquero.c3d'
FINOS = dict(upperarm_l=1.08, lowerarm_l=1.12, upperarm_r=1.08, lowerarm_r=1.12, clavicle_l=1.12, clavicle_r=1.12, thigh_l=1.03, thigh_r=1.03, calf_l=1.04, calf_r=1.04)       # más largo de brazos y de piernas que el otro
ARRIBA, FRENTE = u_(np.array([.16, .84, .52])), np.array([.66, -.44, .60])                              # el arco en guardia: hacia dónde va la pala de arriba y hacia dónde la panza
GANCHO = ((14, 34, 62, 40), (5, 38, 66, 42), (-6, 44, 66, 44), (-15, 52, 64, 44), (0, 0, 0))            # la mano que jala: los dedos en gancho

# ---------------------------------------------------------------- la guardia: de lado, el arco bajo y adelante, el codo derecho atrás, la mano en gancho junto al vientre
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, FINOS); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    q = g('pelvis', cu.X_, 3); q = g('pelvis', cu.Z_, -4); q = g('pelvis', cu.Y_, -22)
    for b, x, z, y in (('spine_01', 3, 4, -3), ('spine_02', 5, 5, -5), ('spine_03', 9, 2, -7), ('neck_01', 14, -6, 15), ('Head', -42, -10, 20), ('clavicle_l', 0, -8, 0), ('clavicle_r', 0, -6, 0)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = A('upperarm_l', (.50, -.72, .46)); q = A('lowerarm_l', (.05, -.56, .82), 0); q = cu.orienta(e, q, 'hand_l', cu.empuna(ARRIBA, FRENTE))
    q = A('upperarm_r', (-.74, -.56, -.36)); q = A('lowerarm_r', (.30, -.62, .72), 20); q = cu.orienta(e, q, 'hand_r', punto_mano((.34, -.62, .70), (.30, .74, .52)))
    e.q = q; alto = .104 * ESC; r = np.array([0, -.052, -.010])
    for s, x, z, yaw, polo in (('l', .115, .165, 10, (-.12, 0, 1)), ('r', -.130, -.165, -52, (.10, 0, 1))): q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), np.array([x, alto, z]), polo, raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base
es.D, es.esqueleto = D, esqueleto                                                                      # el taller del esqueleto, con esta postura y en esta carpeta
PIEZAS = es.PIEZAS = [(n, b, (lambda c: os_.mano(c, -1, dedos=GANCHO, pulgar=((40, 30), (18, 26), (0, 30)))) if n == 'mano_r' else g) for n, b, g in es.PIEZAS if n != 'munon']

# ---------------------------------------------------------------- las cosas: el arco, la flecha, la calavera de la espalda, la cruz de correas, la venda y el ciervo
P_ARCO = ((0, -.615, -.215), (0, -.460, -.092), (0, -.250, -.014), (0, 0, 0), (0, .270, -.016), (0, .520, -.098), (0, .700, -.222), (0, .765, -.290)); NOCK = np.array([0, .030, -.204]); ALTA, BAJA = np.array([0, .668, -.204]), np.array([0, -.580, -.190]); PIVA, PIVB = np.array([0, .200, -.008]), np.array([0, -.180, -.006])
def arco():
    """El arco: la costilla de algo mucho más grande que un hombre, abierta por donde se la parte, con el nudo del hueso arriba y la punta astillada abajo. Y a lo largo (hacia la pala de arriba), Z hacia el blanco."""
    k = suelto(); P = C.curva(P_ARCO, 26); u = np.linspace(0, 1, 26); r = np.interp(u, [0, .08, .28, .46, .66, .86, .94, 1], [.0080, .0165, .0225, .0250, .0225, .0185, .0215, .0300]); k.tubo(list(P), list(r), k=.004, ru=(.0025, 24, 3)); k.tubo([p + [0, 0, .016 * min(1, 8 * a * (1 - a))] for p, a in zip(P, u)], list(r * .80), k=.008)          # de canto es ancha, como toda costilla
    k.huevo(P[-1] + [.012, .012, -.006], (.0270, .0250, .0290), k=.012, tag=2); k.huevo(P[-1] + [-.016, .004, .012], (.0210, .0220, .0230), k=.012, tag=2); k.tubo([P[-4] + [0, .004, .020], P[-3] + [0, .006, .030], P[-2] + [0, .014, .030]], [.0060, .0150, .0060], k=.010, tag=2)
    for y0, n, r0, g in ((-.066, 9, .0345, .0105), (.655, 4, .0290, .0090), (-.592, 4, .0215, .0088)):                                                                                          # el puño y las muescas, forrados de tendón
        for i in range(n): y = y0 + .0165 * i; q = np.array([0, y, np.interp(y, P[:, 1], P[:, 2]) + .006]); k.tubo([q + [math.cos(a) * r0 * .86, .006 * math.sin(a + i), math.sin(a) * r0 * 1.12] for a in np.linspace(0, 6.283, 13)], g, k=.004, tag=7)
    return k
def flecha_(larga=.76, emplumada=True, desde=0.0):
    """Una flecha: Y del culatín a la punta. Asta gorda, pluma de cuervo y un colmillo de punta."""
    y = np.linspace(desde, larga - .05, 5); V, N, T, _ = C.tubo_malla(np.stack([0 * y, y, 0 * y], 1), .0115, 5); O = [(V, T, mez(MADERA_C, HUESO, .4), (.75, 0, .05, 0), 80)]; V, T = C.loft([[np.array([math.cos(a) * r, h, math.sin(a) * r]) for a in np.linspace(0, 2 * math.pi, 6)[:-1]] for h, r in ((larga - .075, .0130), (larga - .050, .0215), (larga - .010, .0140), (larga + .045, .0020))]); O.append((V, T, HUESO_C * 1.06, (.45, 0, .1, 0), 50))
    if emplumada:
        for a in (.5, 2.6, 4.7):
            d = np.array([math.cos(a), 0, math.sin(a)]); q = [d * .008 + [0, .012, 0], d * .046 + [0, .000, 0], d * .050 + [0, .118, 0], d * .008 + [0, .168, 0]]; n = np.cross(d, [0, 1, 0]) * .0030; V = np.array([p + n for p in q] + [p - n for p in q]); T = np.array([[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 4, 5], [0, 5, 1], [1, 5, 6], [1, 6, 2], [2, 6, 7], [2, 7, 3]], np.int32); O.append((V, T, np.array([PLUMA, PLUMA_C, PLUMA_C, PLUMA] * 2), (.7, 0, .15, 0), 80))
    return O
PLUMA, PLUMA_C = c3(.215, .200, .225), c3(.430, .410, .420); MUSGO, MUSGO_C, MUSGO_H = c3(.180, .182, .128), c3(.318, .312, .222), c3(.078, .082, .060)
def lugar_aljaba(c):
    """La calavera de la espalda: detrás del hombro derecho, mirando para atrás, con la coronilla hacia la mano que busca."""
    y = u_(np.array([-.40, .90, -.06])); R = c.giro_w('spine_03'); z = np.array([-.10, .06, -1.0]); z = u_(z - y * (z @ y)); return c.w('spine_03', (-.105, 1.385, -.262)), R @ np.stack([np.cross(y, z), y, z], 1)
FLECHAS = [((.004, .052, .030), (.10, .05), .55), ((.034, .050, -.012), (.24, -.12), .48), ((-.034, .056, -.004), (-.22, .02), .52), ((.010, .050, -.044), (.02, -.26), .44), ((-.022, .050, .038), (-.10, .24), .41)]      # dónde entra cada una en la coronilla (en medidas de cabeza), hacia dónde se vence y cuánto le asoma
def eje_flecha(i):
    p, (a, b), l = FLECHAS[i]; s = KC * ESC * .97; y = u_(np.array([a, 1.0, b])); return np.array(p) * s, y, l
def marco_en(y, z): y = u_(y); z = np.asarray(z, float); z = u_(z - y * (z @ y)); return np.stack([np.cross(y, z), y, z], 1)
def venda(c):
    """La venda: tres vueltas de mortaja sobre las cuencas y el nudo atrás."""
    h, R = marco_cabeza(c); e = KC * c.e; t = np.linspace(0, 2 * math.pi, 33)
    for i, (y, a) in enumerate(((.012, .10), (-.006, -.04), (-.024, .06))): c.tubo([h(((.0755 + .003 * (i % 2)) * math.sin(q), y - .012 * math.cos(q) + a * .10 * math.sin(q), -.0130 + (.0985 - .001 * i) * math.cos(q))) for q in t], np.array([.0125] * 33) * e, k=.004, tag=i)
    c.huevo(h((.006, -.004, -.118)), np.array([.0230, .0210, .0180]) * e, R, k=.006, tag=3)
def ciervo(c):
    """La calavera de un ciervo puesta de yelmo: el hocico le hace de visera y las astas suben más que el arco."""
    h, R = marco_cabeza(c); e = KC * c.e; H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), np.array(r) * e, R if G is None else R @ G, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.array(r) * e, **k); G = f.rot((1, 0, 0), math.radians(18))
    H((0, .066, -.030), (.0800, .0620, .0940), k=.02); H((0, .078, .034), (.0640, .0480, .0560), k=.03); T(((0, .080, .070), (0, .056, .124), (0, .026, .172), (0, .010, .196)), (.0430, .0340, .0250, .0190), k=.030); H((0, .040, -.030), (.0740, .0560, .0860), k=.006, op=QUITA, tag=4); c.caja(h((0, -.040, -.030)), np.array([.2, .0760, .13]) * e, R, k=.006, op=QUITA)
    for s in (1, -1):
        H((.0560, .066, .070), (.0240, .0200, .0260), s, k=.004, op=QUITA, tag=9); T(((.040, .078, .046), (.062, .086, .066), (.056, .066, .098)), (.0110, .0130, .0090), s, k=.010, tag=1); H((.0120, .036, .190), (.0075, .0085, .0200), s, k=.002, op=QUITA, tag=9); T(((.030, .034, .110), (.022, .010, .160)), (.0120, .0100), s, k=.010); T(((.060, .040, .030), (.070, .010, .010), (.072, -.020, -.010)), (.0140, .0120, .0060), s, k=.010)
        V = lambda *P, r: T(P, r, s, k=.006, tag=3)                                                    # las astas
        V((.034, .112, .000), (.070, .176, -.030), (.128, .252, -.050), (.164, .338, -.036), (.160, .420, .010), (.128, .478, .056), r=(.0215, .0200, .0180, .0160, .0130, .0050)); V((.060, .160, -.020), (.082, .176, .040), (.086, .216, .086), r=(.0165, .0130, .0045)); V((.128, .252, -.050), (.172, .290, -.006), (.196, .350, .030), r=(.0150, .0120, .0045)); V((.164, .338, -.036), (.206, .394, -.060), (.222, .462, -.060), r=(.0140, .0110, .0045)); V((.158, .424, .012), (.190, .478, .024), r=(.0110, .0040)); H((.034, .110, .000), (.0290, .0150, .0290), s, k=.008, tag=3)
def correas_(c):
    """La cruz: una correa del hombro derecho a la cadera izquierda, que es de donde cuelga la calavera."""
    S = lambda *q: c.w('spine_03', q); campo = campo_de(cuerpo_solido(False)); P = C.curva([S(-.105, 1.470, -.150), S(-.115, 1.530, -.060), S(-.095, 1.505, .070), S(-.030, 1.410, .165), S(.070, 1.290, .165), S(.165, 1.185, .070), S(.170, 1.170, -.060), S(.060, 1.250, -.170), S(-.060, 1.330, -.190)], 34); P = C.aparta(P, campo, .012); Q = np.gradient(P, axis=0); d = campo(P)[1]; return C.correa(P, d, (.7, .7, 0), .046, .012, cerrada=False)

# ---------------------------------------------------------------- las telas: los jirones de la cintura, el manto corto del hombro del arco y las puntas de la venda
def tela(cuadros=46):
    c = cuerpo_solido(); V, N, T, _ = c.malla(.009, 14000); campo = campo_de(c); q = {}
    n, m = 92, 34; P0, d0, t = C.cerco(c, campo, 'pelvis', .985, n, off=.010, ladea=-.012, lado=-.018); w = np.linspace(0, 1, m); largo = np.interp(np.abs(t - math.pi), [0, .9, 1.9, 2.5, math.pi], [.78, .66, .34, .48, .56]); P1 = P0 + d0 * (.050 + .06 * largo)[:, None]; P1[:, 1] = np.maximum(P0[:, 1] - largo, .05); G = P0[:, None] * (1 - w)[None, :, None] + P1[:, None] * w[None, :, None]; pl = (.003 + .016 * w)[None] * (1 + np.sin(t * 8 + 1.2 * np.sin(t * 2)))[:, None]; G = G + d0[:, None] * pl[..., None]; B = G.reshape(-1, 3); Q, _ = C.caras(n, m, cerrada=True); B = C.aparta(B, campo, .012); tt, ww = (x.ravel() for x in np.meshgrid(t, w, indexing='ij'))
    q['faldellin'] = dict(V=B, quads=Q, fijo=np.where(ww < .5 / (m - 1), 1.0, 0), masa=.45, doblez=7.0, tension=22, corte=8, dist=.008, aire=1.3)
    S = lambda x, y, z: c.w('spine_03', (x, y, z)); K = lambda x, y, z, s=1: c.w('clavicle', (x, y, z), s); b = lambda *a: c.w('spine_03', (0, 0, 0)) * 0 + np.array(a, float)
    F = [[K(.095, 1.480, .098), K(.190, 1.530, .030), K(.150, 1.545, -.080), S(.060, 1.535, -.130)], [K(.160, 1.420, .150), K(.270, 1.440, .030), K(.215, 1.420, -.170), S(.070, 1.410, -.215)], [K(.190, 1.250, .150), K(.330, 1.250, .010), K(.260, 1.220, -.220), S(.075, 1.200, -.255)], [K(.200, 1.020, .130), K(.360, 1.000, -.020), K(.280, .960, -.260), S(.080, .960, -.300)], [K(.200, .800, .100), K(.370, .770, -.050), K(.290, .720, -.300), S(.085, .740, -.340)]]
    nu, nv = 30, 38; P, fu, fv = C.lamina(F, nu, nv); A = P.reshape(-1, 3); Q2, T2 = C.caras(nu, nv); u, v = (x.ravel() for x in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')); M = f.normales_malla(A, T2); M = M * np.sign(np.median(campo(A + M * .01)[0] - campo(A - M * .01)[0])); A = A + M * ((.003 + .024 * sm(.10, .9, v)) * np.sin(u * 2 * math.pi * 3.4 + 1.1 * np.sin(v * 3 + 1) + 1.2 * rn(np.stack([u * 1.6, v * 1.5, u * 0], 1), 1, 3)))[:, None]; A = C.aparta(A, campo, .012); q['manto'] = dict(V=A, quads=Q2, fijo=np.where(v < 1.6 / (nv - 1), 1.0, 0), masa=.34, doblez=2.0, tension=20, corte=7, dist=.008, aire=1.3)
    X = {}
    for nom in q: X.update(C.suelta({nom: q[nom]}, [(V, T), PISO], cuadros, [((.10, .05, -1), .3 if nom == 'faldellin' else 1.6, .3)]))
    np.savez(f'{D}/tela.npz', falda=C.aparta(X['faldellin'], campo, .008), ft=tt, fw=ww, fn=(n, m), manto=C.aparta(X['manto'], campo, .008), mn=(nu, nv))
def telas():
    X = np.load(f'{D}/tela.npz'); O = {}; fn, fm = X['fn']; F = np.concatenate([X['falda'], X['ft'][:, None], X['fw'][:, None]], 1).reshape(fn, fm, 5); F = np.concatenate([F, F[:1]], 0); F[-1, :, 3] = 2 * math.pi; F = C.afina(F, 3); a, b, _ = F.shape; T = C.caras(a, b)[1]; F = F.reshape(-1, 5); v, t, at = C.recorta(F[:, :3], T, corte_falda(F[:, 3], F[:, 4]), F[:, 3:]); O['falda'] = (v, t, at[:, 0], at[:, 1])
    nu, nv = X['mn']; u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); G = C.afina(np.concatenate([X['manto'].reshape(nu, nv, 3), u[..., None], v[..., None]], 2), 3); a, b, _ = G.shape; T = C.caras(a, b)[1]; G = G.reshape(-1, 5); v2, t2, at = C.recorta(G[:, :3], T, corte_paño(G[:, 3], G[:, 4], 161, .36, ((.24, .60, .034), (.58, .48, .040), (.84, .62, .030)), ((.42, .54, .07, .05, 3), (.70, .36, .05, .035, 4))), G[:, 3:]); O['manto'] = (v2, t2, at[:, 0], at[:, 1]); return O
def punta_venda(c):
    """Por dónde cuelgan las dos puntas de la venda, del nudo para abajo."""
    h, _ = marco_cabeza(c); o = h((.006, -.004, -.128)); b = c.w('spine_03', (0, 0, 0)) - c.w('spine_03', (0, 0, 1.0)); b = u_(b * [1, 0, 1]); return np.array([o, o + b * .035 + [0, -.130, 0], o + b * .055 + [0, -.270, 0], o + b * .070 + [0, -.420, 0]])

# ---------------------------------------------------------------- los huesos y el armado
def huesos_completos():
    e, base = esqueleto(); c = C.Carne(e.copia(), base, ESC); h, R = marco_cabeza(c); X = np.load(f'{D}/tela.npz'); Q = e.mundo()[1]; g = lambda M: qnor(cu.qdem(M))
    e.agrega('quijada', 'Head', h(BISAGRA), Q[e.i['Head']]); e.agrega('costillas_l', 'spine_03', c.w('spine_03', (.06, 1.34, -.06)), Q[e.i['spine_03']]); e.agrega('luz_pecho', 'spine_03', c.w('spine_03', BRASA), Q[e.i['spine_03']])
    o, A = lugar_puno(c, 1, KM); e.agrega('arco', 'hand_l', o, g(A)); e.agrega('arco_a', 'arco', o + A @ PIVA, g(A)); e.agrega('arco_b', 'arco', o + A @ PIVB, g(A)); e.agrega('cuerda', 'arco', o + A @ NOCK, g(A))
    o, A = lugar_aljaba(c); e.agrega('aljaba', 'spine_03', o, g(A)); p, y, l = eje_flecha(0); e.agrega('flecha', 'aljaba', o + A @ (p + y * l), g(A @ marco_en(-y, (1, 0, 0))))                          # la flecha que va a tomar, metida de punta en la coronilla
    o, A = lapida_en(c); e.cadena('tela_lapida', 'spine_03', np.array([c.w('spine_03', (0, 1.462, .110)), o, o - A[:, 1] * .28])); e.cadena('tela_v', 'Head', punta_venda(c))
    fn, fm = X['fn']; F = X['falda'].reshape(fn, fm, 3); at = lambda t, w: F[int(round(t / (2 * math.pi) * fn)) % fn, int(round(w * (fm - 1)))]
    e.cadena('tela_f', 'pelvis', np.array([at(0, w) for w in (.10, .52, .95)])); e.cadena('tela_a', 'pelvis', np.array([at(2.62, w) for w in (.08, .38, .68, .97)])); e.cadena('tela_b', 'pelvis', np.array([at(3.66, w) for w in (.08, .38, .68, .97)]))
    nu, nv = X['mn']; G = X['manto'].reshape(nu, nv, 3); e.cadena('tela_m', 'spine_03', np.array([G[int(round(.72 * (nu - 1))), int(round(v * (nv - 1)))] for v in (.18, .42, .68, .97)])); return e
es.METAS.update(craneo=820, torax=1420, falsas=380, cadera=540, mano=310, quijada=260)
def armar(cuaja=True):
    esq = huesos_completos(); nb = len(esq.n); todos = np.arange(nb); post, base = esqueleto(); c = C.Carne(post, base, ESC); h, R = marco_cabeza(c); L = masas_hueso(esq, c); I0 = np.eye(3); cero = np.zeros(3); w = c.w; TT, QQ = esq.mundo(); Mm = lambda b: (TT[esq.i[b]], qmat(QQ[esq.i[b]]))
    for m in L: m.grupo[:] = 0                                                                         # aquí la pierna derecha va entera en todos
    def en_sitio(g, hh, meta, pinta, nombre, hueso, grupo, parte, **kw): k = C.Carne(post, base, ESC); g(k); return cosa(k, hh, meta, pinta, cero, I0, nombre, hueso, grupo, esq, parte, **kw)
    L.append(en_sitio(brasa_, .0030, 130, lambda V, N, T, tg: (mez(FRIA, c3(.96, 1.0, .97), sm(.055, .015, np.linalg.norm(V - w('spine_03', BRASA), axis=1))), np.tile([.5, 0, 0, 1.0], (len(V), 1))), 'brasa', 'luz_pecho', 0, 0))
    # la lápida, como la del otro
    A = sogas(c); o, M_ = lapida_en(c); V, N, T = C.tubo_malla(A, .0150, 6, .12, 120)[:3]; pint = lambda V: mez(SOGA, SOGA * .45, sm(-.1, .5, rn(V, 24, 50, 3)) * .8) * (.80 + .20 * np.sign(np.sin(V[:, 1] * 260 + V[:, 0] * 200)))[:, None]; L.append(Masa('soga', V, N, T, pint(V), (.85, 0, .1, 0), C.uno(len(V), esq.i['spine_03']), 0, 16, 1, 200, liviana=.3))
    P = [C.tubo_malla(C.curva([A[j], A[j] * .5 + (o + M_ @ np.array([.052 * s, -.030, .010])) * .5 + [0, -.006, .012], o + M_ @ np.array([.052 * s, -.026, .024])], 6), .0125, 5, .12, 120)[:3] for s, j in ((1, 0), (-1, -1))]; V, N, T = junta(P); L.append(Masa('cabos', V, N, T, pint(V), (.85, 0, .1, 0), C.uno(len(V), esq.i['tela_lapida_1']), 0, 16, .4, 110, liviana=.36)); L.append(cosa(lapida(), .0036, 330, pinta_lapida, o, M_, 'lapida', 'tela_lapida_2', 16, esq, 0, .4, color=.030))
    # el arco: se dobla por las dos palas y el tendón va de punta a punta con el medio suelto
    o, A = Mm('arco'); k = arco(); V, N, T, tg = k.malla(.0040); K, M = pinta_hueso(V, N, T, tg, 90, .30, sucio=.75); y = V[:, 1]; a_, b_ = sm(.10, .36, y), sm(-.08, -.32, y); X = np.zeros((len(V), nb)); X[:, esq.i['arco_a']] = a_; X[:, esq.i['arco_b']] = b_; X[:, esq.i['arco']] = 1 - a_ - b_; L.append(Masa('arco', V @ A.T + o, N @ A.T, T, K, M, C.mejores(X, todos), 12, 0, 1, 520, color=.02, liviana=.42))
    O = []
    for pt, b, n_ in ((ALTA, 'arco_a', 7), (BAJA, 'arco_b', 7)): q = np.linspace(0, 1, n_); V, N, T, uv = C.tubo_malla(pt + (NOCK - pt) * q[:, None], .0088, 4); s_ = np.clip(uv[:, 0] / np.linalg.norm(NOCK - pt), 0, 1); X = np.zeros((len(V), nb)); X[:, esq.i['cuerda']] = s_; X[:, esq.i[b]] = 1 - s_; L.append(Masa(f'cuerda_{b[-1]}', V @ A.T + o, N @ A.T, T, mez(TENDON * 1.5, HUESO_C, .55), (.5, 0, .2, 0), C.mejores(X, todos), 12, 0, 1, 9999, liviana=.5))
    # la calavera de la espalda, con sus flechas y la que va a tomar
    o, A = Mm('aljaba'); Z = np.load(f'{D}/carne.npz'); p = (Z['Vcraneo'] - h((0, 0, 0))) @ R * .97; n0 = Z['Ncraneo'] @ R; r_ = np.random.default_rng(3); K, M = pinta_hueso(p, n0, Z['Tcraneo'], Z['gcraneo'], 95, .22, sucio=1.2); cv = p / (KC * ESC * .97); cui = np.where((cv[:, 2] > .020) & (cv[:, 1] < .035), 2.6, .5); O = []
    k = suelto(); e_ = KC * ESC * .97; [k.tubo([np.array((.066 * math.sin(a), .046 + .006 * i + .010 * math.sin(2 * a + i), -.012 + .078 * math.cos(a))) * e_ for a in np.linspace(0, 6.283, 25)], .0110, k=.004, tag=7) for i in range(3)]; V2, N2, T2, t2 = k.malla(.0050); K2 = mez(SOGA, SOGA * .5, sm(-.1, .5, rn(V2, 30, 51, 3)))
    V, N, T = junta([(p, n0, Z['Tcraneo']), (V2, N2, T2)]); L.append(Masa('aljaba', V @ A.T + o, N @ A.T, T, np.concatenate([K, K2]), np.concatenate([M, np.tile([.85, 0, .1, 0], (len(V2), 1))]), C.uno(len(V), esq.i['aljaba']), 0, 0, 1, 520, np.concatenate([cui, np.full(len(V2), .8)]), color=.016, liviana=.33)); O = []
    for i in range(1, len(FLECHAS)): p, y, l = eje_flecha(i); G = marco_en(-y, (math.sin(i * 2), 0, math.cos(i * 2))); O += [(v @ G.T + p + y * l, t, co, ma, an) for v, t, co, ma, an in flecha_(l + .03)[:1] + flecha_(l + .03)[2:]]
    V, N, T, K, M = C.junta_piezas(O, o, A); L.append(Masa('flechas', V, N, T, K, M, C.uno(len(V), esq.i['aljaba']), 0, 0, 1, 9999, liviana=.55)); o, A = Mm('flecha'); V, N, T, K, M = C.junta_piezas(flecha_(), o, A); L.append(Masa('flecha', V, N, T, K, M, C.uno(len(V), esq.i['flecha']), 12, 0, 1, 9999, liviana=.7))
    V, N, T = correas_(c)[:3]; L.append(Masa('cruz', V, N, T, mez(CUERO_H, CUERO, sm(-.2, .5, rn(V, 22, 58, 3))) * .9, (.7, 0, .05, 0), C.uno(len(V), esq.i['spine_03']), 0, 0, 1, 9999, liviana=.4))
    # la cabeza: la venda, el ciervo, la capucha
    def pv(V, N, T, tg): p = (V - h((0, 0, 0))) @ R / (KC * ESC); K, M = pinta_paño(V, N, T, .2 + 0 * V[:, 0], LINO * 1.12, LINO_C * 1.08, LINO_H, 830, .3); hu = np.exp(-(((np.abs(p[:, 0]) - .033) / .017) ** 2 + ((p[:, 1] + .012) / .018) ** 2)) * (p[:, 2] > .03); return mez(K, c3(.120, .050, .040), np.clip(hu * 1.6, 0, 1) * .97), M
    L.append(en_sitio(venda, .0036, 360, pv, 'venda', 'Head', 7, 1, liviana=.33)); P = punta_venda(c); lat = u_(np.cross(P[1] - P[0], P[3] - P[0] + [0, 0, -.3])); lat = u_(np.array([1.0, 0, 0]) - u_(P[3] - P[0]) * (u_(P[3] - P[0]) @ np.array([1.0, 0, 0]))); O = []
    for s_, l_ in ((1, 1.0), (-1, .74)): q = np.linspace(0, l_, 9); B = np.stack([np.interp(q * 3, [0, 1, 2, 3], P[:, k]) for k in range(3)], 1) + lat * (s_ * (.010 + .034 * q))[:, None]; an = .030 * (1 - .15 * q) + .004 * np.sin(q * 9 + s_); n_ = u_(np.cross(lat, P[3] - P[0])); V = np.stack([B - lat * an[:, None], B + n_ * .006 + 0 * lat, B + lat * an[:, None], B - n_ * .003], 1); V[-1, 0] += [0, .03, 0]; V, T = C.loft(V); O.append((V, C.normales_de(V, T), T))
    V, N, T = junta(O); s_ = np.clip((P[0][1] - V[:, 1]) / .42, 0, .999); K, M = pinta_paño(V, N, T, s_ * .8, LINO * 1.12, LINO_C * 1.08, LINO_H, 833, .6); q = s_ * 3; X = np.zeros((len(V), nb)); i0 = np.floor(q).astype(int); fr = sm(.25, .95, q - i0); X[np.arange(len(V)), np.array([esq.i[f'tela_v_{j + 1}'] for j in range(3)])[i0]] = 1 - fr; X[np.arange(len(V)), np.array([esq.i[f'tela_v_{min(j + 2, 3)}'] for j in range(3)])[i0]] += fr; L.append(Masa('puntas', V, N, T, K, M, C.mejores(X, todos), 1, 7, .4, 9999, liviana=.5))
    L.append(en_sitio(ciervo, .0036, 780, lambda V, N, T, tg: (lambda K, M: (np.where((tg == 3)[:, None], mez(K * .62, HUESO_C, sm(.20, .48, (V - h((0, 0, 0)))[:, 1]) * .7), K), M))(*pinta_hueso(V, N, T, np.where(tg == 3, 0, tg), 840, .45, sucio=.8)), 'ciervo', 'Head', 4, 1, color=.016, liviana=.36))
    k = C.Carne(post, base, ESC); capucha(k); V, N, T, tg = k.malla(.0040); p = (V - h((0, 0, 0))) @ R / (KC * ESC); an = np.arctan2(p[:, 0], -p[:, 2] - .02); V = V + N * ((.0046 * np.sin(an * 7 + 2.4 * rn(p, 9, 750, 2)) * sm(.10, -.02, p[:, 1]) + .0030 * rn(p, (20, 9, 20), 751, 3)) * (tg != 4))[:, None]; N = f.normales_malla(V, T); K, M = pinta_paño(V, N, T, sm(.02, -.22, p[:, 1]) * .55, MUSGO, MUSGO_C, MUSGO_H, 752, .5); K[tg == 4] = MUSGO_H * .6; K = mez(K, MUSGO_C * 1.05, (tg == 1) * .6); wh = sm(-.170, -.080, p[:, 1]); X = np.zeros((len(V), nb)); X[:, esq.i['Head']] = wh; X[:, esq.i['neck_01']] = (1 - wh) * sm(-.24, -.15, p[:, 1]); X[:, esq.i['spine_03']] = (1 - wh) * (1 - sm(-.24, -.15, p[:, 1])); L.append(Masa('capucha', V, N, T, K, M, C.mejores(X, todos), 1, 14, .8, 680, np.where(tg == 1, 2.0, np.where(tg == 4, .5, 1.0)), color=.008, liviana=.27))
    # las telas
    for n, (v, t, u, x) in telas().items():
        N = C.normales_de(v, t); cs = cuerpo_solido(); ej = cs.w('spine_02' if n != 'falda' else 'pelvis', (0, 1.1 if n != 'falda' else .95, -.03)); d = v - ej; d[:, 1] = 0
        if (N * d).sum(1).mean() < 0: N, t = -N, t[:, ::-1]
        M = np.zeros((len(v), nb))
        if n == 'falda': M[:, esq.i['pelvis']] = 1; a = np.abs(((u + math.pi) % (2 * math.pi)) - math.pi); de = a < 1.3; X = np.where(de[:, None], a_cadenas(esq, v, M, ('tela_f',), (0,), u * 0, np.clip((x - .10) / .86, 0, 1), sm(.06, .20, x)), a_cadenas(esq, v, M, ('tela_a', 'tela_b'), (2.62, 3.66), u, np.clip((x - .08) / .90, 0, 1), sm(.05, .20, x) * sm(1.3, 2.0, a))); ba, cl, hn, pr = LINO * .92, LINO_C, LINO_H, .80
        else: cl_l = sm(.95, .55, u); M[:, esq.i['clavicle_l']] = cl_l; M[:, esq.i['spine_03']] = 1 - cl_l; X = a_cadenas(esq, v, M, ('tela_m',), (.72,), u * 0 + .72, np.clip((x - .18) / .80, 0, 1), sm(.16, .40, x) * (.45 + .55 * sm(.10, .55, u))); ba, cl, hn, pr = MUSGO, MUSGO_C, MUSGO_H, .65
        K, MM = pinta_paño(v, N, t, x, ba, cl, hn, {'falda': 860, 'manto': 870}[n], pr); L.append(Masa(n, v, N, t, K, MM, C.mejores(X, todos), 10, {'falda': 0, 'manto': 13}[n], np.clip(1 - .75 * x, .15, 1), {'falda': 580, 'manto': 500}[n], None, color=.006, borde=30.0, liviana=.25))
    for p, b in ((1, 'neck_01'), (2, 'clavicle_l'), (3, 'upperarm_l'), (4, 'clavicle_r'), (5, 'upperarm_r'), (6, 'pelvis'), (7, 'thigh_l'), (8, 'pelvis'), (9, 'thigh_r')): o = TT[esq.i[b]]; V = o + np.array([[0, .004, 0], [.004, -.002, 0], [-.004, -.002, 0], [0, 0, .004]]); T = np.array([[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 2, 1]], np.int32); L.append(Masa(f'tapa{p}', V, C.normales_de(V, T), T, HUESO_H, (.6, 0, 0, 0), C.uno(4, esq.i[b]), 100 + p, 0, 1, 9999, liviana=1))
    if cuaja:
        for m in L: m.cuaja()
        L.append(brillo_de([m for m in L if m.nombre in ('torax', 'falsas', 'cuello', 'hombro_l', 'hombro_r', 'talle2')], w('spine_03', BRASA), 15)); fuera = ('tapa', 'brillo', 'flechas', 'flecha', 'cuerda'); viste = lambda gs: [m for m in L if not m.nombre.startswith(fuera) and int(m.grupo[0]) in (0, *gs)]
        C.oclusion_j(viste((7, 16)))
        for gs, so in (((14,), (14,)), ((4, 13), (4, 13))): C.oclusion_j(viste(gs), solo=[m.nombre for m in L if int(m.grupo[0]) in so and not m.nombre.startswith(fuera)])
        for m in L:
            if m.nombre in ('brasa', 'brillo'): j = list(m.j); j[6] = np.ones(len(j[0])); m.j = tuple(j)
    return L, esq
GRUPOS = {4: 'calavera de ciervo', 7: 'la venda de los ojos', 13: 'manto del hombro del arco', 14: 'capucha de mortaja', 15: 'el brillo de la brasa', 16: 'la lápida'}
VARIANTES = [dict(n='arquero', grupos=[15, 16], peso=4), dict(n='encapuchado', grupos=[14, 15], peso=3), dict(n='ciego', grupos=[7, 13, 15], peso=3), dict(n='guardabosque', grupos=[13, 14, 15], peso=2), dict(n='cornudo', grupos=[4, 13, 15, 16], peso=0, talla=1.12)]
CUELGAN = {**{f'tela_{a}': dict(rigidez=30, peso=1.0, viento=.4, freno=.45, fija=True) for a in 'fab'}, 'tela_m': dict(rigidez=26, peso=1.1, viento=.5, freno=.45, fija=True, grupo=[13]), 'tela_v': dict(rigidez=14, peso=.8, viento=1.0, freno=.35, grupo=[7]), 'tela_lapida': dict(rigidez=40, peso=1.6, viento=.02, freno=.4, grupo=[16])}
YAW = (10, -52); POLO = {'l': (-.12, 0, 1), 'r': (.10, 0, 1)}; ALTO, FICHA_ID = 1.75, 'esqueleto_arquero'; ORDEN = ('quieto', 'quieto_2', 'quieto_3', 'alerta', 'caminar', 'correr', 'rodear_l', 'rodear_r', 'lanzar', 'atacar_1', 'atacar_2', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2', 'surgir', 'huesos')
FICHA = dict(
    talla=1.0, alto=1.75, peso=.9, cortes=False, grupos=GRUPOS, nota='El arquero de los Olvidados. No se corta: se desarma, igual que el esqueleto (surgir arranca del montón de morir_1 y huesos es ese montón en bucle). La flecha en la mano es del cuerpo: aparece al tomarla y se va en el momento de la suelta.',
    variantes=VARIANTES, luces=dict(luz_pecho=dict(color=[.95, 2.10, 1.60], alcance=5.5, tipo='brasa fría', nota='la brasa que lo mantiene armado: en las muertes y en huesos queda bajo el piso')), apagaAlMorir=[15],
    acciones=dict(quieto=paso_('quieto', .20), espera=[paso_('quieto_2', .2, cada=[7, 16], prob=1, nota='castañetea y la cabeza le da casi la vuelta'), paso_('quieto_3', .2, cada=[7, 16], prob=1, nota='prueba el tendón')], alerta=paso_('alerta', .06), surgir=paso_('surgir', 0), huesos=paso_('huesos', 0),
        lanzar=paso_('lanzar', .06, nota='el tiro entero: busca la flecha en la calavera, la monta, tensa en tres tirones, apunta y suelta'), atacar=[paso_('atacar_1', .06, prob=3, nota='de pie'), paso_('atacar_2', .06, prob=2, nota='agachado, con el arco cruzado')], herido=dict(frente=paso_('herido_f', .03), espalda=paso_('herido_b', .03)), aturdido=paso_('aturdido', .12), morir=[paso_('morir_1', .06), paso_('morir_2', .06)]),
    marchas=[dict(clip='caminar', hasta=3.4), dict(clip='correr', desde=3.4)], mezclaMarchas=.14)

if __name__ == '__main__':
    import pickle; q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; ar = sys.argv[2:]
    if q == 'carne': solo = ar[0].split(',') if ar else None; Z = carne(solo=solo); C.crudo([(Z['V' + n], Z['N' + n], Z['T' + n], Z['g' + n]) for n, _, _ in PIEZAS], f'{D}/carne.png', k=6)
    if q == 'tela':
        if 'ver' not in ar: tela()
        X = telas(); print({k: len(v[1]) for k, v in X.items()}); Z = np.load(f'{D}/carne.npz'); L = [(Z['V' + n], Z['N' + n], Z['T' + n], (.75, .68, .5)) for n, _, _ in PIEZAS]; C.crudo(L + [(X[n][0], C.normales_de(X[n][0], X[n][1]), X[n][1], (.5, .47, .4)) for n in X], f'{D}/tela.png', k=5, chico=False)
    if q == 'cosas':
        L = []; k = arco(); V, N, T, tg = k.malla(.0045); K, M = pinta_hueso(V, N, T, tg, 90, .30, sucio=.75); A = np.concatenate([K, np.ones((len(K), 1))], 1); L += [C.pinta(V + [0, .75, 0], N, A, M, T, r, 5, (60, 84), luz=C.DIA, pie=(30, 78)) for r in (90, 45, 0)]; c = C.Carne(*esqueleto(), ESC); h, R = marco_cabeza(c); ciervo(c); V, N, T, tg = c.malla(.0036); K, M = pinta_hueso(V, N, T, np.where(tg == 3, 0, tg), 840, .45, sucio=.8); A = np.concatenate([K, np.ones((len(K), 1))], 1); L += [C.pinta((V - h((0, 0, 0))) @ R + [0, .30, 0], N @ R, A, M, T, r, 9, (60, 84), luz=C.DIA, pie=(30, 78)) for r in (45, 0, 135)]; C.hoja(L, 6, 1, f'{D}/cosas.png')
    if q == 'armar':
        L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L}); print(len(esq.n), 'huesos')
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(*X[:3], X[3], X[4], f'{D}/v_{v["n"]}.png', k=6)
    if q == 'exportar': import osario_clips as oc; mo = sys.modules['__main__']; mo.ANIMA = oc.Arquero; oc.exporta(mo, ar[0].split(',') if ar else None)
    if q == 'retrato': L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); v = next(v for v in VARIANTES if v['n'] == (ar[0] if ar else 'arquero')); m, t = (ar[1] if len(ar) > 1 else 'quieto:0.3').split(':'); X = lector()(SALE); k, r, qq = X.clips[m]; i = min(int(float(t) * k['fps']), k['cuadros'] - 1); C.retrato(L, esq, ar[3] if len(ar) > 3 else f'{D}/retrato.png', v['grupos'], qq[i], r[i], float(ar[2]) if len(ar) > 2 else 28, expo=float(C.os.environ.get('EXPO', .8)))
