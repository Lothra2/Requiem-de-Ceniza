"""El Halcón de la ceniza, el compañero de la cazadora (1 ene 2027). Un azor viejo de plumas grises: el lomo de pizarra, el pecho claro rayado, la ceja blanca sobre un ojo de brasa, las calzas hasta la garra, las pihuelas de
cuero con un cascabel en la pata izquierda. 0,70 m de pico a cola y 1,75 de punta a punta: más grande que uno de verdad, a la medida de ella.
Se arma con los huesos y la cuenta de poses del cuervo (mismos nombres de hueso: `ala_l_1`, `prim_l_3`...), con sus medidas, y suma los dedos que agarran (`garra_l_1` los tres de adelante, `_3` sus puntas, `_2` el de atrás), el párpado,
la cresta y las pihuelas que cuelgan. Lo fino de la pluma (el cañón, las barbas, las rayas, la punta que arde) lo pinta `plumaje_glsl.ts`: cada punto lleva cuánto va de la raíz a la punta (`parte.z`) y de un borde al otro (`parte.w`,
0 a 190), y `parte.x` dice qué clase de pluma es (12 remera, 13 secundaria, 14 cobertora, 15 timonera, 16 manto, 17 placa del ala).
    $PY halcon.py ver | clips [nombres] | exportar | comprobar
"""
import sys, math, json, struct, numpy as np
import cuervo as cu, comun_bestias as cb, comun_alimanas as al, marchas as ma, sahrim_bestias as sb
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono
K_ = 1.7; ID = 'halcon'; PI2 = 2 * math.pi
# ------------------------------------------------------------------ las medidas (a escala de cuervo, todo se agranda al final)
P0 = v3(0, .172, 0); S, D_, W, H = v3(.036, .022, .046), v3(.110, .030, .018), v3(.204, .034, .060), v3(.266, .031, .040); CAD, TOB, PIE = v3(.027, -.030, -.012), v3(.033, -.088, -.040), v3(.038, -.165, -.004)
for n_, v_ in dict(P0=P0, S=S, D_=D_, W=W, H=H, CAD=CAD, TOB=TOB, PIE=PIE, L1n=float(np.linalg.norm(TOB - CAD)), L2n=float(np.linalg.norm(PIE - TOB))).items(): setattr(cu, n_, v_)
cu.CE = {**cu.CE, 'ala_1': ((.06, .05, -.99), (.70, .71, 0)), 'ala_2': ((-.02, -.17, .98), (.90, .43, 0)), 'ala_3': ((-.09, .03, -1), (.90, .43, 0)), 'sec_1': ((-.15, -.07, -1), (.46, .89, 0)), 'sec_2': ((-.15, -.08, -1), (.78, .62, 0)), 'prim_1': ((-.17, -.01, -1), (.88, .47, 0)), 'prim_2': ((-.185, .01, -1), (.88, .47, 0)), 'prim_3': ((-.195, .03, -1), (.88, .47, 0))}      # (las alas cerradas de un azor se juntan sobre la cola)
cu.AB = {**cu.AB, 'ala_1': (D_ - S, (0, 1, 0)), 'ala_2': (W - D_, (0, 1, 0)), 'ala_3': (H - W, (0, 1, 0))}; cu.GI = {}
for k_ in cu.AB: R_ = cu.marco(*cu.CE[k_]) @ cu.marco(*cu.AB[k_]).T; q_ = cb.q_de(R_); q_ = q_ if q_[3] >= 0 else -q_; cu.GI[k_] = (uni(q_[:3]), 2 * math.acos(min(1, q_[3])))
C = {k: hexa(v) for k, v in dict(pizarra='#67676a', pizarra2='#47474a', humo='#8b877f', ceniza='#a19b90', hueso='#c9c1b1', raya='#4b4844', gorro='#2d3036', remera='#74716c', carbon='#151213', cera='#b09a55', pico='#3d434c', pico2='#111215', pata='#a5863f', pata2='#6b5629', garra='#131215', cuero='#5f3a22', cuero2='#341d11', hilo='#8c241c', bronce='#a8803c', iris='#e26a1a', pupila='#080506', boca='#8a3a34').items()}
OJO = v3(.0236, .0408, .1510); R_OJO = .0074
def esqueleto():
    E = cb.Esqueleto(); p = E.pon; q = lambda v: P0 + v3(v); p('root', None, (0, 0, 0)); p('pelvis', 'root', P0); p('cuello_1', 'pelvis', q((0, .012, .074))); p('cuello_2', 'cuello_1', q((0, .020, .097))); p('cabeza', 'cuello_2', q((0, .028, .119))); p('quijada', 'cabeza', q((0, .0245, .1490))); p('gola', 'cuello_2', q((0, .004, .108)))
    p('parpado', 'cabeza', q((0, OJO[1], OJO[2]))); p('cresta', 'cabeza', q((0, .0500, .1180)))
    p('timon', 'pelvis', q((0, .014, -.096))); p('timon_l', 'timon', q((.006, .014, -.102))); p('timon_r', 'timon', q((-.006, .014, -.102)))
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0]); p(f'pata_{l}_1', 'pelvis', q(CAD * e)); p(f'pata_{l}_2', f'pata_{l}_1', q(TOB * e)); p(f'pata_{l}_3', f'pata_{l}_2', q(PIE * e)); f = PIE * e
        p(f'garra_{l}_1', f'pata_{l}_3', q(f + v3(0, .002, .004))); p(f'garra_{l}_3', f'garra_{l}_1', q(f + v3(0, .0005, .0270))); p(f'garra_{l}_2', f'pata_{l}_3', q(f + v3(0, .002, -.004)))
        a = mez(TOB, PIE, .52) * e; p(f'cuelga_pihuela_{l}_1', f'pata_{l}_2', q(a + v3(0, 0, -.0085))); p(f'cuelga_pihuela_{l}_2', f'cuelga_pihuela_{l}_1', q(a + v3(0, -.026, -.0100)))
        p(f'ala_{l}_1', 'pelvis', q(S * e)); p(f'ala_{l}_2', f'ala_{l}_1', q(D_ * e)); p(f'ala_{l}_3', f'ala_{l}_2', q(W * e))
        for i, u in enumerate((.06, .66)): p(f'sec_{l}_{i + 1}', f'ala_{l}_2', q(mez(D_, W, u) * e))
        for i, u in enumerate((.18, .55, .92)): p(f'prim_{l}_{i + 1}', f'ala_{l}_3', q(mez(W, H, u) * e))
    return E.cerrar()
# ------------------------------------------------------------------ el cuerpo
def cuerpo(b):
    b.huevo((0, -.006, .030), (.057, .061, .070), rx(gr(-8)), k=.03); b.huevo((0, -.004, -.030), (.046, .045, .062), rx(gr(4)), k=.035); b.huevo((0, .010, -.082), (.029, .022, .044), k=.03); b.huevo((0, .012, -.120), (.018, .010, .030), k=.022); b.huevo((0, .020, .026), (.048, .034, .058), rx(gr(-10)), k=.03); b.huevo((.035, .012, .038), (.021, .028, .040), k=.03, par=True); b.huevo((.028, -.028, -.014), (.021, .030, .030), k=.022, par=True)
    b.hueso((0, .012, .066), (0, .025, .108), .044, .0335, k=.030); b.huevo((0, .034, .134), (.0292, .0268, .0345), rx(gr(4)), k=.012); b.huevo((0, .0478, .132), (.0220, .0112, .0275), k=.010); b.huevo((.0160, .0220, .1370), (.0128, .0138, .0185), k=.012, par=True); b.huevo((0, .0110, .1180), (.0225, .0200, .0250), k=.020)
    b.huevo((.0262, .0410, .1505), (.0068, .0074, .0092), k=.005, op='-', par=True); b.tubo([(.0095, .0530, .1610), (.0205, .0516, .1545), (.0280, .0468, .1400), (.0265, .0420, .1290)], (.0026, .0044, .0044, .0026), k=.0045, par=True)      # (el alero de la ceja: de ahí sale la cara de pocos amigos)
def anillos(z, a, b, w, arriba):
    V = []
    for q, h1, h0, an in zip(z, a, b, w): h = h1 - h0; V += [(0, h1, q), (an * .64, h1 - h * .24, q), (an, h0 + h * .26, q), (0, h0, q), (-an, h0 + h * .26, q), (-an * .64, h1 - h * .24, q)] if arriba else [(an, h1, q), (an * .7, h0 + h * .25, q), (0, h0, q), (-an * .7, h0 + h * .25, q), (-an, h1, q), (0, h1 - h * .35, q)]
    V = np.array(V); m = len(z); T = np.array([t for i in range(m - 1) for k in range(6) for t in ((i * 6 + k, i * 6 + (k + 1) % 6, i * 6 + 6 + (k + 1) % 6), (i * 6 + k, i * 6 + 6 + (k + 1) % 6, i * 6 + 6 + k))], np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ce = np.array([V[(t[0] // 6) * 6:(t[0] // 6) * 6 + 6].mean(0) for t in T])
    if (g * (V[T].mean(1) - ce)).sum() < 0: T = T[:, ::-1].copy()
    return V, cb.normales_malla(V, T), T
PICO = ((.1540, .1640, .1735, .1815, .1875, .1905, .1900), (.0455, .0462, .0442, .0398, .0320, .0225, .0145), (.0255, .0250, .0246, .0240, .0190, .0130, .0112), (.0158, .0142, .0116, .0086, .0054, .0028, .0006)), ((.1530, .1640, .1740, .1795), (.0258, .0250, .0245, .0246), (.0165, .0168, .0184, .0230), (.0130, .0106, .0072, .0018))
FORMA = dict(dedo=((0, .50), (.12, .82), (.34, 1.0), (.50, .80), (.62, .54), (.86, .46)), hoja=((0, .55), (.14, .90), (.45, 1.0), (.80, .94), (.93, .68)), cola=((0, .46), (.16, .74), (.50, .94), (.86, 1.0), (.955, .80)), chica=((0, .60), (.40, 1.0), (.78, .88)))
def pl(b, d, n, lg, an, baja=.05, forma='hoja', lomo=.10, lado=.5, corta=1.0):
    """Una pluma de verdad: tres puntos por fila (borde, cañón, borde). Devuelve V, N, T, u, v (-1 a 1), y la liviana de tres caras."""
    d = uni(v3(d)); n = uni(v3(n) - d * (v3(n) @ d)); l = np.cross(n, d); V, U, Q = [], [], []; F = FORMA[forma]
    for f, w in F: f *= corta; c = v3(b) + d * lg * f - n * baja * lg * f * f; w *= an; V += [c - l * w * lado - n * lomo * w, c, c + l * w * (1 - lado) - n * lomo * w]; U += [f] * 3; Q += [-1, 0, 1]
    V.append(v3(b) + d * lg * corta - n * baja * lg * corta ** 2 + l * an * .04); U.append(corta); Q.append(0); m = len(F); T = [t for i in range(m - 1) for k in (0, 1) for t in ((3 * i + k, 3 * i + k + 1, 3 * i + k + 4), (3 * i + k, 3 * i + k + 4, 3 * i + k + 3))] + [(3 * m - 3, 3 * m - 2, 3 * m), (3 * m - 2, 3 * m - 1, 3 * m)]; V, T, U, Q = np.array(V), np.array(T, np.int32), np.array(U), np.array(Q, float); a, z = 3 * (m - 2), 3 * m; T2 = np.array([(0, 2, a + 2), (0, a + 2, a), (a, a + 2, z)], np.int32)
    g = np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]])
    if g @ n < 0: T, T2 = T[:, ::-1].copy(), T2[:, ::-1].copy()
    return V, uni(n + l * .42 * Q[:, None]), T, U, Q, T2
LARGO_P = (.150, .158, .170, .186, .202, .214, .218, .210, .188, .152); FALTAN = {1: set(), -1: {('secundaria', 5)}}; CORTAS = {1: {('remera', 4): .82}, -1: {('remera', 2): .86, ('secundaria', 2): .80}}
def alas(s):
    """El ala abierta de un lado: [(V, N, T, u, v, T2, hueso, cual, clase, turno)]."""
    o = []; ar = v3(0, 1, 0); co = lambda c, i: CORTAS[s].get((c, i), 1.0)
    for i in range(10): a = gr(8 + 76 * (i / 9) ** .92); d = v3(math.sin(a), -.01, -math.cos(a)); b = mez(W, H, .02 + .098 * i) + v3(0, -.0009 * (9 - i), -.003); o.append((*pl(b, d, ar + v3(.05, 0, 0), LARGO_P[i], .0330 if i < 5 else .0315, .04 + .006 * i, 'dedo' if i > 3 else 'hoja', lado=.5 + .10 * (i / 9), corta=co('remera', i)), 'prim', 1 if i < 4 else 2 if i < 7 else 3, 'remera', i))
    for j in range(10):
        u = (j + .5) / 10; a = gr(mez(-2, 9, u))
        if ('secundaria', j) not in FALTAN[s]: o.append((*pl(mez(D_, W, u) + v3(0, -.0011 * j - .001, -.003), v3(math.sin(a), -.03, -math.cos(a)), ar, .128 + .014 * u, .0330, .06, corta=co('secundaria', j)), 'sec', 1 if j < 4 else 2, 'secundaria', j))
    for j in range(4): o.append((*pl(mez(S, D_, .24 + .25 * j) + v3(0, .001 + .001 * j, -.010), v3(-.05 + .03 * j, -.03, -1), ar, .104 + .008 * j, .0370, .09), 'sec', 1, 'secundaria', j + 10))
    for j in range(8): u = (j + .5) / 8; o.append((*pl(mez(D_, W, u) + v3(0, .0042, -.010), v3(.02 + .08 * u, -.05, -1), ar, .070, .0330, .05, 'chica'), 'sec', 1 if j < 3 else 2, 'cobertora', j))
    for j in range(6): a = gr(16 + 13 * j); o.append((*pl(mez(W, H, .04 + .17 * j) + v3(0, .0042, -.007), v3(math.sin(a), -.04, -math.cos(a)), ar, .068 - .004 * j, .0270, .05, 'chica'), 'prim', 1 if j < 2 else 2 if j < 4 else 3, 'cobertora', j + 8))
    o.append((*pl(W + v3(.010, .0055, .009), v3(.92, 0, -.30), ar, .050, .0160, .04, 'chica'), 'ala', 3, 'cobertora', 14)); f = lambda a, b, n, c0, c1, g0, g1, z0: [(mez(a, b, u) + v3(0, 0, z0), mez(a, b, u) + v3(0, -.004, z0 - mez(c0, c1, u)), mez(g0, g1, u)) for u in np.linspace(0, 1, n)]
    for q, h in ((f(S + v3(-.012, 0, 0), D_ + v3(.008, 0, 0), 4, .086, .062, .0130, .0100, .0115), 1), (f(D_ + v3(-.008, 0, 0), W + v3(.004, 0, 0), 5, .050, .041, .0100, .0088, .0105), 2), (f(W + v3(-.006, 0, 0), H, 4, .046, .023, .0088, .0050, .0105), 3)):
        V, N, T, u = cu.losange(q, ar, .005); o.append((V, N, T, u, np.zeros(len(V)), cb.colapsa(V, N, T, int(len(T) * .45)), 'ala', h, 'placa', h - 1))
    return o
CLASE = dict(remera=12, secundaria=13, cobertora=14, timonera=15, manto=16, placa=17)
def color(cl, tu, u, v, V):
    n1 = ru(V, 60, 2, 3); n2 = ru(V, 24, 2, 7)
    if cl in ('remera', 'secundaria'): c = capa(tono(len(V), C['remera']), C['humo'], .55 * sua(.55, 0, u)); c = capa(c, C['pizarra'], .5 * (v > 0))
    elif cl == 'timonera': c = capa(tono(len(V), C['humo']), C['remera'], .6 * sua(0, .7, u))
    elif cl == 'cobertora': c = capa(tono(len(V), C['pizarra']), C['humo'], .75 * sua(.45, 1, u))
    elif cl == 'manto': c = capa(tono(len(V), C['pizarra2']), C['pizarra'], .9 * sua(.1, .8, u)); c = capa(c, C['humo'], .5 * sua(.72, 1, u))
    else: c = capa(tono(len(V), C['pizarra']), C['pizarra2'], np.clip(.25 + .8 * n2, 0, .7)); c = capa(c, C['humo'], .5 * sua(.70, 1, u))
    return np.clip(c * (1 + .12 * n1)[:, None], 0, 1), np.stack([.80 + 0 * u, 0 * u, (.26 if cl in ('remera', 'timonera', 'secundaria') else .08) + 0 * u, 0 * u], 1)
def malla():
    E = esqueleto(); L = []; A0 = lambda V: P0 + np.asarray(V, float)
    def pon(V, N, T, c, m, hu, pa=0, n='', T2=None, u=None, v=None):
        t = cb.Trozo(A0(V), N, T, np.clip(c, 0, 1), m, *(cb.pegado(len(V), E[hu]) if isinstance(hu, str) else hu), parte=pa, nombre=n, T2=T2, tela=0 if u is None else u); t.v = np.zeros(len(V)) if v is None else np.asarray(v, float) * .5 + .5; L.append(t)
    b = Barro(); cuerpo(b); Vd, Nd, Td = b.cocer(.0021); x, y, z = Vd.T; ho = cb.hondura(Vd, Nd, Td, 8); n1, n2 = ru(Vd, 40, 2, 1), ru(Vd, 95, 2, 5); cab = sua(.094, .112, z + .25 * (y - .02)); vi = sua(.10, -.45, Nd[:, 1] - .25 * sua(-.06, .05, z) * 0 + .9 * (y + .002) / .06 * .35)
    c = capa(tono(len(Vd), C['pizarra']), C['pizarra2'], np.clip(.35 + .7 * n1, 0, .8)); c = capa(c, C['ceniza'], vi); c = capa(c, C['hueso'], .55 * vi * sua(-.2, .5, n2))      # el lomo de pizarra, el pecho claro
    gorro = cab * sua(.034, .045, y + .10 * (z - .134)); c = capa(c, C['gorro'], .95 * gorro); ce = cab * np.exp(-((y - (.0470 + .12 * (z - .150) * (z < .150))) / .0036) ** 2) * sua(.100, .116, z) * sua(.168, .150, z) * sua(.012, .018, np.abs(x)); c = capa(c, C['hueso'], np.clip(1.25 * ce, 0, 1)); ba_ = cab * np.exp(-((y - .0375) / .0050) ** 2) * sua(.145, .128, z) * sua(.014, .020, np.abs(x)); c = capa(c, C['gorro'], .8 * ba_)      # el gorro, la ceja blanca y la raya de atrás del ojo
    oj = np.linalg.norm(np.stack([np.abs(x) - OJO[0], y - OJO[1], z - OJO[2]], 1), axis=1); c = capa(c, C['carbon'], .95 * sua(.0145, .0095, oj)); c = capa(c, C['gorro'], .6 * cab * sua(.146, .156, z) * sua(.050, .040, y)); cer = sua(.1590, .1620, z) * sua(.020, .015, np.abs(x)); c = capa(c, C['cera'], .9 * cer); c *= (1 + .16 * np.clip(ho, -1, 1))[:, None]
    fino = .85 + 1.5 * cab + 1.8 * sua(.016, .007, oj); V, N, T, D = cb.pareja(Vd, Nd, Td, 950, fino, dict(c=cb.lineal(np.clip(c, 0, 1)), g=gorro[:, None])); q = V[:, 2]; j1, j2, j3 = sua(.056, .090, q + .3 * (V[:, 1] - .01)), sua(.082, .112, q + .3 * (V[:, 1] - .02)), sua(.100, .126, q + .2 * (V[:, 1] - .03)); Wt = np.zeros((len(V), len(E))); Wt[:, E['pelvis']] = 1 - j1; Wt[:, E['cuello_1']] = j1 * (1 - j2); Wt[:, E['cuello_2']] = j1 * j2 * (1 - j3); Wt[:, E['cabeza']] = j1 * j2 * j3; go = .5 * np.exp(-((V[:, 2] - .112) / .016) ** 2) * sua(.014, .002, V[:, 1]); Wt *= (1 - go)[:, None]; Wt[:, E['gola']] = go
    ti = sua(-.088, -.104, q) * .8; Wt *= (1 - ti)[:, None]; Wt[:, E['timon']] = ti; pon(V, N, T, cb.srgb(D['c']), np.stack([.84 + 0 * q, 0 * q, .06 + 0 * q, 0 * q], 1), cb.cuatro(Wt, np.arange(len(E))), 0, 'cuerpo', cb.liviana(V, N, T, 420), u=np.full(len(V), .5))
    for (z_, a, b_, w), ar_, hu in zip(PICO, (True, False), ('cabeza', 'quijada')): V, N, T = anillos(z_, a, b_, w, ar_); u = V[:, 2]; c = capa(tono(len(V), C['pico']), C['pico2'], sua(.170, .186, u)); c = capa(c, C['cera'], 1.0 * sua(.1660, .1630, u)); c = c if ar_ else capa(c, C['boca'], 1.0 * (np.arange(len(V)) % 6 == 5)); pon(V, N, T, c, (.30, .0, .06, 0), hu, 1, 'pico', T[::2])
    for s in (1, -1):      # el ojo: la pupila, el iris de brasa y el borde oscuro (el párpado lo baja el sombreador: `parte.z` dice qué tan arriba está cada punto)
        O = OJO * [s, 1, 1]; F = cu.eje(uni(v3(s, .10, .46)), (0, 1, 0)); V = [O + F[2] * R_OJO]; cc = [C['pupila']]; em = [0]
        for r, c_, e_ in ((.40, 'pupila', 0), (.46, 'iris', .30), (.80, 'iris', .20), (1.02, 'carbon', 0)): h = math.sqrt(max(0, 1 - min(1, r * .92) ** 2)); V += [O + F[2] * R_OJO * h + (math.cos(a) * F[0] + math.sin(a) * F[1]) * R_OJO * r * .92 for a in np.arange(8) * PI2 / 8]; cc += [C[c_]] * 8; em += [e_] * 8
        V = np.array(V); T = [(0, 1 + k, 1 + (k + 1) % 8) for k in range(8)] + [t for i in range(3) for k in range(8) for t in ((1 + i * 8 + k, 9 + i * 8 + k, 9 + i * 8 + (k + 1) % 8), (1 + i * 8 + k, 9 + i * 8 + (k + 1) % 8, 1 + i * 8 + (k + 1) % 8))]; T = np.array(T, np.int32); T = T if np.cross(V[2] - V[0], V[1] - V[0]) @ F[2] < 0 else T[:, ::-1].copy(); pon(V, uni(V - O), T, np.array(cc), np.stack([np.full(len(V), .10), 0 * np.array(em), .05 + 0 * np.array(em), np.array(em, float)], 1), 'cabeza', 18, 'ojo', T, u=np.clip((V[:, 1] - O[1]) / R_OJO * .5 + .5, 0, 1))
    campo = b.d
    for i in range(30):      # el manto: las plumas del lomo que tapan el hombro del ala
        k = i % 6; f = i // 6; x0 = (-.040, -.024, -.008, .008, .024, .040)[k] + (.008 if f % 2 else 0); z_ = .064 - .0215 * f; t_ = float(cb.rayos(campo, [(x0, .0, z_)], [(0, 1.0, 0)], .09, 90)[0]); no = uni(v3(x0 * 11, 1, .06)); V, N, T, u, v, T2 = pl(v3(x0, t_ - .0025, z_), uni(v3(x0 * 1.6, -.12, -1)), no, .050, .0250, .16, 'chica'); cc, m = color('manto', i, u, v, V); pon(V, N, T, cc, m, 'pelvis', 16, 'manto', T[:0], u, v)
    for i in range(7):      # la cresta: las plumas de la nuca, que se paran cuando algo no le gusta
        k = i - 3; V, N, T, u, v, T2 = pl(v3(.0052 * k, .0540 - .0011 * abs(k), .1210 - .0016 * abs(k)), uni(v3(.20 * k * .6, .16, -1)), uni(v3(.16 * k, 1, .2)), .0300 - .0016 * abs(k), .0110, .10, 'chica'); pon(V, N, T, capa(tono(len(V), C['gorro']), C['humo'], .7 * sua(.75, 1, u)), (.82, 0, .08, 0), 'cresta', 16, 'manto', T[:0], u, v)
    for k in range(-5, 7): k_ = k - .5; a = gr(4.6 * k_); V, N, T, u, v, T2 = pl(v3(.0030 * k_, .0160 - .0007 * abs(k_), -.094), v3(math.sin(a), -.02, -math.cos(a)), v3(0, 1, 0), .176 - .0026 * abs(k_), .0290, .03, 'cola'); c, m = color('timonera', k + 5, u, v, V); pon(V, N, T, c, m, 'timon' if abs(k_) < 2 else 'timon_l' if k_ > 0 else 'timon_r', 15, 'timonera', T2, u, v)
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0]); f = PIE * e
        for V, N, T, u, v, T2, hu, i, cl, tu in alas(s):
            c, m = color(cl, tu, u, v, V)
            if cl == 'cobertora': T2 = T[:0]
            if s < 0: V, N, T, T2 = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy(), T2[:, ::-1].copy()
            pon(V, N, T, c, m, f'{hu}_{l}_{i}', CLASE[cl], cl, T2, u, v)
        V, N, T, U, A = cb.cordon([CAD * e + v3(0, .012, .004), CAD * e + v3(.004 * s, -.014, -.001), mez(CAD, TOB, .55) * e + v3(.002 * s, 0, .002), mez(CAD, TOB, .92) * e, TOB * e + v3(0, -.014, .004), TOB * e + v3(0, -.030, .009)], [.0250, .0325, .0285, .0215, .0165, .0100], 9, 7); cc = capa(tono(len(V), C['ceniza']), C['hueso'], .5 * sua(.3, .9, U)); cc = capa(cc, C['raya'], .5 * (np.sin(U * 44 + 2 * np.sin(A * 2)) > .55)); pon(V, N, T, cc, (.86, 0, .05, 0), f'pata_{l}_1', 6 if s > 0 else 8, 'muslo', T[::3], u=np.full(len(V), .5))
        for j in range(7): a = j * PI2 / 7; no = v3(math.cos(a), 0, math.sin(a)); V, N, T, u, v, T2 = pl(TOB * e + v3(0, -.010, .003) + no * .0135, uni(v3(no[0] * .25, -1, no[2] * .25 + .12)), no, .036, .0150, .05, 'chica'); pon(V, N, T, capa(tono(len(V), C['ceniza']), C['raya'], .6 * (u > .6)), (.84, 0, .06, 0), f'pata_{l}_1', 16, 'manto', T[:0], u, v)      # (las calzas, sueltas abajo)
        V, N, T, U, A = cb.cordon([TOB * e + v3(0, .002, 0), mez(TOB, PIE, .35) * e, mez(TOB, PIE, .75) * e, f + v3(0, .004, 0)], [.0092, .0080, .0078, .0096], 6); pon(V, N, T, capa(tono(len(V), C['pata']), C['pata2'], .6 * sua(.2, 1, -N[:, 2]) + .35 * (np.sin(U * 60) > .3)), (.5, 0, 0, 0), f'pata_{l}_2', 6 if s > 0 else 8, 'tarso', T[::2])
        for a, lg, de in ((-27 + 4 * s, .040, 0), (2 * s, .047, 0), (27 + 4 * s, .040, 0), (180, .026, 1)):
            a = gr(a); q = v3(math.sin(a), 0, math.cos(a)); g1, g3, g2 = E[f'garra_{l}_1'], E[f'garra_{l}_3'], E[f'garra_{l}_2']; P = [f + v3(0, .003, 0), f + q * lg * .32 + v3(0, .0035, 0), f + q * lg * .62 + v3(0, .0018, 0), f + q * lg + v3(0, .0012, 0)]; V, N, T, U, A = cb.cordon(P, [.0088, .0066, .0070, .0054], 6); w = sua(.48, .70, U) if not de else 0 * U; Hh = np.zeros((len(V), 4), int); Ww = np.zeros((len(V), 4)); Hh[:, 0] = g2 if de else g1; Hh[:, 1] = g2 if de else g3; Ww[:, 0] = 1 - w; Ww[:, 1] = w; pon(V, N, T, capa(tono(len(V), C['pata']), C['pata2'], .55 * (np.sin(U * 50) > .2) + .3 * sua(0, -1, N[:, 1])), (.5, 0, 0, 0), (Hh, Ww), 7 if s > 0 else 9, 'dedo', T[::3])
            lu = .030 if de else .022; B = f + q * lg + v3(0, .0016, 0); V, N, T, U, A = cb.cordon([B - q * .004, B + q * lu * .34 + v3(0, .0030, 0), B + q * lu * .70 + v3(0, -.0008, 0), B + q * lu * .88 + v3(0, -.0100 if de else -.0074, 0)], [.0052, .0046, .0030, .0003], 5); pon(V, N, T, capa(tono(len(V), C['garra']), C['pico'], .35 * sua(.3, 0, U)), (.20, .05, 0, 0), f'garra_{l}_{2 if de else 3}', 7 if s > 0 else 9, 'uña', T[::2])
        a = mez(TOB, PIE, .52) * e; V, N, T, U, A = cb.cordon([a + v3(0, .0062, 0), a, a - v3(0, .0062, 0)], [.0098, .0104, .0098], 7); pon(V, N, T, capa(tono(len(V), C['cuero']), C['hilo'], 1.0 * (np.abs(U - .5) < .1)), (.55, 0, 0, 0), f'pata_{l}_2', 10, 'pihuela', T[::2])
        P = [a + v3(0, 0, -.0095), a + v3(.0015 * s, -.014, -.0115), a + v3(.002 * s, -.027, -.0108), a + v3(0, -.044, -.0125), a + v3(-.0015 * s, -.058, -.0115)]; V, U = [], []
        for i, p_ in enumerate(P): w = .0042 * (1 - .25 * (i == 4)); V += [p_ - v3(w, 0, 0), p_ + v3(w, 0, 0)]; U += [i / 4] * 2
        V = np.array(V); U = np.array(U); T = np.array([t for i in range(4) for t in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32); Hh = np.zeros((len(V), 4), int); Ww = np.zeros((len(V), 4)); Hh[:, 0], Hh[:, 1] = E[f'cuelga_pihuela_{l}_1'], E[f'cuelga_pihuela_{l}_2']; Ww[:, 1] = sua(.30, .62, U); Ww[:, 0] = 1 - Ww[:, 1]; pon(V, np.tile(v3(0, 0, -1), (len(V), 1)), T, capa(tono(len(V), C['cuero']), C['cuero2'], sua(.5, 1, U)), (.6, 0, .05, 0), (Hh, Ww), 10, 'pihuela', T[:0])
        if s > 0:      # el cascabel
            O = a + v3(.0125, -.0010, .003); th = np.linspace(.16, math.pi - .16, 5); V = np.array([O + .0074 * v3(math.sin(t) * math.cos(f_), math.cos(t), math.sin(t) * math.sin(f_)) for t in th for f_ in np.arange(8) * PI2 / 8]); T = np.array([t for i in range(4) for k in range(8) for t in ((i * 8 + k, i * 8 + (k + 1) % 8, i * 8 + 8 + (k + 1) % 8), (i * 8 + k, i * 8 + 8 + (k + 1) % 8, i * 8 + 8 + k))], np.int32); g = np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]]); T = T if g @ (V[T[0]].mean(0) - O) > 0 else T[:, ::-1].copy(); pon(V, uni(V - O), T, capa(tono(len(V), C['bronce']), C['carbon'], .85 * (np.repeat(np.arange(5), 8) == 2)), (.28, .8, 0, 0), f'pata_{l}_2', 10, 'cascabel', T[::4])
    for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .005, .10)): p.ao = np.clip(.42 + .58 * ao, 0, 1) if p.nombre in ('remera', 'secundaria', 'cobertora', 'timonera', 'placa', 'manto') else np.clip(.12 + .88 * ao, 0, 1)
    return E, L
# ------------------------------------------------------------------ cómo se mueve: posturas de números sueltos que se arman para la `pose` del cuervo, más los dedos, el párpado y la cresta
PAR = dict(y=-.012, z=-.004, cab=-55, lad=0, c1=17, c2=15, cy=0, cabp=23, caby=0, cabl=0, pico=-1, gola=0, f=1, fm=1, el=0, el2=0, ba=0, sw=0, ab=0, pu=0, da=0, dba=0, df=0, cola=7, colay=0, ac=-3, pies=1, mu=61, ta=50, de=74, g1=26, g3=30, g2=34, parp=0, cre=0)
VU = dict(PAR, y=-P0[1], z=0, cab=-4, c1=-4, c2=0, cabp=8, f=.02, fm=.02, el=6, el2=3, pu=5, ab=5, cola=1, ac=5, pies=0, g1=52, g3=46, g2=40)
def extras(p):
    o = {}; g = lambda k: p.get(k, 0.0)
    for l in 'lr': o[f'garra_{l}_1'] = rx(gr(g('g1'))); o[f'garra_{l}_3'] = rx(gr(g('g3'))); o[f'garra_{l}_2'] = rx(gr(-g('g2')))
    o['parpado'] = rx(gr(g('parp'))); o['cresta'] = rx(gr(g('cre'))); return o
def arma(p): g = lambda k: p.get(k, 0.0); w = lambda s: dict(f=g('f') + s * g('df'), fm=g('fm') + s * g('df'), el=g('el') + s * g('da'), el2=g('el2'), ba=g('ba') + s * g('dba'), sw=g('sw'), abre=g('ab'), punta=g('pu')); return dict(off=(0, g('y'), g('z')), cab=g('cab'), lad=g('lad'), mira=g('mira'), cue=(g('c1'), g('c2')), cuy=g('cy'), cabp=g('cabp'), caby=g('caby'), cabl=g('cabl'), pico=g('pico'), gola=g('gola'), wl=w(1), wr=w(-1), cola=g('cola'), colay=g('colay'), abre=g('ac'), pies=(g('pies'),) * 2, muslo=g('mu'), tarso=g('ta'), dedos=g('de'))
def _clip(E, n, dur, fps, bucle, f, ev=None):
    m = int(round(dur * fps)) + 1; Q = np.tile(np.eye(3), (m, len(E), 1, 1)); ra = np.zeros((m, 3))
    for i in range(m):
        p = f(i / fps); ra[i], o = cu.pose(E, **arma(p)); o.update(extras(p))
        for h, R in o.items(): Q[i, E[h]] = R
    return dict(n=n, dur=dur, fps=fps, bucle=bucle, ev=ev or {}, raiz=ra, q=cb.q_de(Q))
def saltos(t, L, d=.075): return cu.saltos(t, L, d)
def aletazo(p, k=1.0): a = cu.aleteo(p, k); return dict(f=a['f'], fm=a['fm'], el=a['el'], el2=a['el2'], ba=a['ba'], sw=a['sw'], ab=a['abre'] + 4, pu=a['punta'] + 2)
def clips(E):
    L = []; G = lambda dur, cl, base=PAR: ma.Gesto(dur, cl, [], base); cam = lambda t, c, a: math.exp(-((t - c) / a) ** 2)
    def H_(n, dur, fps, bucle, f, ev=None): dur = math.ceil(dur * fps - .01) / fps; L.append(_clip(E, n, dur, fps, bucle, f, ev))
    def posado(t):      # quieto de verdad, y la cabeza a saltos: mira, mide la distancia subiendo y bajando la cabeza con el cuerpo clavado, y vuelve a mirar
        q = PI2 * t / 6.0; w = cam(t, 2.75, .30); b_ = math.sin((t - 2.3) * 15) * w; a = cam(t, 4.75, .20); p = dict(PAR); p.update(y=-.012 + .0013 * math.sin(3 * q) + .004 * a, cab=-55 + .9 * math.sin(3 * q) + 4 * a, caby=saltos(t, [(0, 0), (.55, 42), (1.15, 30), (1.85, -14), (3.6, -58), (4.35, -40), (5.15, 0)]), cabl=saltos(t, [(0, 0), (.57, -9), (1.85, 7), (3.6, 15), (4.35, 4), (5.15, 0)]), cy=saltos(t, [(0, 0), (.6, 12), (1.9, -4), (3.65, -18), (5.2, 0)], .3), c1=17 - 20 * b_, c2=15 + 16 * b_, cabp=23 + 6 * b_ + saltos(t, [(0, 0), (1.15, 8), (1.85, -3), (4.35, 9), (5.15, 0)]), f=1 - .10 * a, fm=1 - .07 * a, el=4 * a, cola=7 + 6 * a, colay=saltos(t, [(0, 0), (4.72, 9), (4.84, -9), (4.96, 6), (5.08, 0)], .07), gola=2 * math.sin(3 * q), g1=26 + 10 * a, cre=10 * w); return p
    H_('posado', 6.0, 15, True, posado)
    ac_ = G(5.0, [(0, PAR), (.35, dict(cy=34, caby=52, cabp=46, c1=30, c2=24, cabl=-20, parp=34)), (.60, dict(pico=9)), (1.0, dict(cy=40, caby=64, cabp=60, c1=36)), (1.9, dict(cy=40, caby=64, cabp=52, pico=5)), (2.25, dict(cy=0, caby=0, cabp=20, c1=14, c2=12, parp=0, pico=-1, cabl=0)), (2.55, dict(cy=-36, caby=-66, cabp=34, c1=8, c2=18, cabl=24, parp=34, f=.80, fm=.90, el=12)), (3.3, dict(cy=-38, caby=-72, cabp=44, f=.76)), (3.6, dict(cy=0, caby=0, cabp=23, c1=17, c2=15, cabl=0, parp=0, f=.94, fm=.96, el=3)), (3.85, dict(cab=-46, y=-.004, f=.72, fm=.80, el=16, cola=16, ac=8, gola=26, cre=46, parp=20)), (4.45, dict(cab=-48, f=.74, el=15, cre=40)), (4.75, dict(PAR)), (5.0, PAR)])
    def acicala(t): p = ac_(t); n = float(sua(.5, .62, t) * sua(2.0, 1.85, t) + sua(2.6, 2.75, t) * sua(3.35, 3.2, t)); p['cabp'] += 3.5 * math.sin(t * 58) * n; p['pico'] += 5 * max(0, math.sin(t * 58 + 1)) * n; s = float(sua(3.82, 3.92, t) * sua(4.58, 4.38, t)); p['lad'] += 11 * math.sin(t * 72) * s; p['colay'] += 16 * math.sin(t * 72 - 1.2) * s; p['cabl'] -= 9 * math.sin(t * 72) * s; p['da'] = 7 * math.sin(t * 72 - .6) * s; return p
    H_('acicala', 5.0, 30, False, acicala, dict(pica=.7, sacude=3.88))
    de = G(3.2, [(0, PAR), (.16, dict(cabp=38, c1=24, cabl=0, cre=14)), (.55, dict(parp=42, cabp=42)), (1.35, dict(parp=46, cabp=42)), (1.45, dict(caby=0)), (1.56, dict(caby=-74, cabl=-12, cabp=-2, c1=4, c2=4, parp=70, cre=0)), (2.45, dict(caby=-74, cabp=-4, parp=70)), (2.60, dict(parp=0)), (2.85, dict(caby=-74)), (2.97, dict(PAR)), (3.2, PAR)]); H_('desprecio', 3.2, 30, False, de, dict(voltea=1.5))
    ch = G(1.3, [(0, PAR), (.18, dict(cab=-60, y=-.018, c1=26, c2=18, cabp=18)), (.34, dict(cab=-36, y=-.002, z=.006, c1=-2, c2=-4, cabp=20, pico=34, f=.58, fm=.66, el=20, gola=30, cola=18, ac=10, cre=52)), (.80, dict(cab=-35, pico=30, f=.60, el=18)), (.95, dict(pico=-1)), (1.3, PAR)])
    def chilla(t): p = ch(t); v = math.sin(t * 90) * float(sua(.30, .38, t) * sua(.90, .80, t)); p['cabp'] += 1.5 * v; p['gola'] += 5 * v; return p
    H_('chilla', 1.3, 30, False, chilla, dict(chilla=.34))
    def equilibra(t): q = PI2 * t / .9; p = dict(PAR); p.update(cab=-46 + 3 * math.sin(q + 1), y=-.016, f=.42 + .10 * math.sin(q), fm=.34 + .12 * math.sin(q - .4), el=26 + 16 * math.sin(q), el2=-8 + 12 * math.sin(q - .9), ba=-10 - 8 * math.sin(q + .6), da=9 * math.sin(q * 2 + .4), cola=16 + 8 * math.sin(q + 2), ac=9, cabp=17, g1=34, g3=38); return p
    H_('equilibra', .9, 30, True, equilibra, dict(aletea=.25))
    def volar(t): p = t / .50; q = PI2 * p; d = dict(VU); d.update(aletazo(p, 1.0)); d.update(y=-P0[1] + .0115 * math.sin(q - 1.0), z=.002 * math.sin(q), cab=-6 + 3.6 * math.sin(q + .5), cabp=10 - 3.6 * math.sin(q + .5), cola=-1 + 4.5 * math.sin(q - 1.9), ac=4 + 1.5 * math.sin(q)); return d
    H_('volar', .50, 50, True, volar, dict(aletea=.11))
    def planear(t): q = PI2 * t / 3.6; d = dict(VU); d.update(y=-P0[1] + .004 * math.sin(q - .5), cab=-3 + 1.2 * math.sin(q), lad=2.6 * math.sin(q), cabl=-2.6 * math.sin(q), caby=saltos(t, [(0, 10), (.9, -22), (1.9, 18), (2.9, 10)], .16), cabp=12 - 1.2 * math.sin(q), el=7 + 1.6 * math.sin(q), da=1.6 * math.sin(q + 1), dba=2.5 * math.sin(q), el2=3 + 1.4 * math.sin(q - .8), pu=5 + 1.6 * math.sin(2 * q), ab=6 + 1.2 * math.sin(3 * q), cola=1 + 2 * math.sin(q + 1), colay=7 * math.sin(q + .7), ac=6 + 2 * math.sin(2 * q)); return d
    H_('planear', 3.6, 20, True, planear); V0, FR = volar(0.0), planear(0.0)
    PI_ = dict(VU, cab=2, c1=-8, c2=-4, cabp=10, f=.93, fm=.95, el=3, el2=2, ba=2, sw=3, ab=-4, pu=0, cola=-3, ac=-4, g1=58, g3=50)
    def picada(t): q = PI2 * t / .6; d = dict(PI_); d.update(f=.93 + .012 * math.sin(3 * q), fm=.95 + .015 * math.sin(4 * q + 1), da=1.4 * math.sin(5 * q), lad=1.5 * math.sin(q), colay=2.5 * math.sin(4 * q)); return d
    H_('picada', .6, 30, True, picada)
    ga = G(.86, [(0, PI_), (.10, dict(cab=-26, f=.20, fm=.16, el=34, el2=-6, ba=-20, sw=12, ab=10, pu=6, cola=18, ac=14, mu=-18, ta=-10, de=-4, g1=-16, g3=-12, g2=-26, c1=6, c2=8, cabp=22, pico=10, cre=40)), (.20, dict(cab=-50, f=.06, fm=.05, el=60, el2=-16, ba=-30, sw=16, ab=13, cola=36, ac=18, mu=-64, ta=-14, de=10, g1=-24, g3=-18, g2=-36, c1=18, c2=18, cabp=24, pico=22)), (.28, dict(mu=-52, ta=0, g1=62, g3=56, g2=58, cab=-44, el=52)), (.42, dict(el=-28, el2=10, ba=8, f=.03, fm=.03, sw=-6, cab=-34, cola=14, mu=-20, pico=0, c1=6, c2=6)), (.58, dict(f=.36, fm=.44, el=14, el2=-26, ba=-12, mu=30, ta=36, de=50, cab=-16, ac=8)), (.86, {k: V0[k] for k in V0})], PI_)
    def garras(t): p = ga(t); p['y'] = -P0[1]; p['pies'] = 0; return p
    H_('garras', .86, 50, False, garras, dict(abre=.10, golpe=.20, aletea=.34, aletea_2=.80))
    des = G(.66, [(0, PAR), (.13, dict(y=-.046, cab=-34, c1=22, c2=20, cabp=8, f=.84, fm=.90, el=8)), (.24, dict(y=-.016, cab=-44, f=.08, fm=.05, el=66, el2=-14, g1=-6, g3=-4, g2=-10)), (.34, dict(y=.014, cab=-46, cabp=30, f=.02, fm=.02, el=10, el2=14, ba=15, ab=11, pu=8, cola=-12, ac=14)), (.42, dict(el=-34, el2=8, ba=6)), (.54, dict(f=.32, fm=.42, el=16, el2=-28, ba=-14, ab=0, pu=0)), (.66, {k: V0[k] for k in V0})])
    def despega(t): p = des(t); u = float(sua(.28, .66, t)); p['pies'] = 1 - float(sua(.24, .46, t)); p['y'] = mez(p['y'] if t < .34 else .014, V0['y'], u); return p
    H_('despega', .66, 40, False, despega, dict(suelta=.24, aletea=.28, aletea_2=.60))
    ate = G(.84, [(0, FR), (.14, dict(cab=-40, c1=6, c2=8, cabp=26, el=54, el2=-14, ba=-22, ab=11, cola=26, ac=16)), (.26, dict(cab=-58, el=-12, el2=14, ba=-14, f=.02, fm=.02, c1=16, c2=16)), (.37, dict(cab=-60, el=50, el2=-18, f=.16, fm=.20, g1=-20, g3=-14, g2=-28)), (.50, dict(cab=-58, el=8, el2=6, f=.06, fm=.06, ba=-6, g1=-20, g2=-28)), (.56, dict(g1=34, g3=36, g2=42)), (.64, dict(cab=-46, el=32, el2=-4, f=.40, fm=.46, ba=0, ab=2, cola=14, ac=4)), (.84, PAR)], FR)
    def aterriza(t): p = ate(t); u = float(sua(.03, .52, t)); p['pies'] = float(sua(.12, .48, t)); p['y'] = mez(-P0[1], 0, u) - .046 * cam(t, .62, .075) - .012 * float(sua(.70, .84, t)); p['mu'], p['ta'], p['de'] = mez(61, -24, u), mez(50, 5, u), mez(74, 0, u); return p
    H_('aterriza', .84, 40, False, aterriza, dict(aletea=.18, aletea_2=.42, toca=.52))
    def cae(t): q = PI2 * t / .8; d = dict(VU); d.update(cab=14, f=.30 + .06 * math.sin(2 * q), fm=.20 + .10 * math.sin(3 * q), el=54 + 9 * math.sin(2 * q), el2=16 + 12 * math.sin(3 * q + 1), da=12 * math.sin(q), ba=10, c1=30, c2=26, cabp=30, caby=20 * math.sin(q), parp=70, cola=18, colay=12 * math.sin(2 * q), mu=10, ta=30, de=40, g1=40); return d
    H_('cae', .8, 25, True, cae); return L
def agranda(E, L, Q):
    E.A = E.A * K_; E.a = [v3(q) * K_ for q in E.a]; E.fin = [None if q is None else v3(q) * K_ for q in E.fin]
    for p in L: p.V = p.V * K_
    for k in Q: k['raiz'] = k['raiz'] * K_
    return E, L, Q
def ficha(E, Q):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); return dict(id=ID, talla=1.0, alto=1.0, peso=.4, nota='0,70 m de pico a cola y 1,75 de punta a punta. El origen es donde apoya, entre los pies. En volar, planear, picada y garras el cuerpo va acostado y centrado en el origen. `alto` es para que la esfera de recorte abarque las alas. Lo lleva `halcon_vivo.ts`, no el actor de siempre.', cortes=False, variantes=[dict(n='ceniza', grupos=[], peso=1)],
        cadenas=[dict(huesos=[f'cuelga_pihuela_{l}_1', f'cuelga_pihuela_{l}_2'], rigidez=46, peso=1.3, viento=.22, freno=.22) for l in 'lr'], luces={}, mira=dict(huesos=dict(cuello_1=.2, cuello_2=.25, cabeza=.55), giroMax=120, alzaMax=60),
        acciones=dict(quieto=ac('posado', .15), espera=[ac('acicala', .2, nota='se acomoda las plumas y se sacude (evento sacude)'), ac('desprecio', .12, nota='mira para abajo, entrecierra el ojo y voltea la cara (evento voltea)'), ac('chilla', .1)], despega=ac('despega', .06, nota='suelta el apoyo en `suelta` (0,24 s)'), volar=ac('volar', .06), planear=ac('planear', .25), picada=ac('picada', .12), garras=ac('garras', .04, nota='las garras por delante; cierra en `golpe` (0,20 s) y sale aleteando'), aterriza=ac('aterriza', .1, nota='toca el apoyo en `toca` (0,52 s)'), equilibra=ac('equilibra', .12), cae=ac('cae', .15)), marchas=[])
HUESOS = ['pelvis', 'cabeza', 'quijada', 'parpado', 'cresta', 'ala_l_1', 'ala_r_3', 'prim_l_3', 'sec_r_2', 'timon', 'garra_l_1', 'garra_r_2', 'cuelga_pihuela_l_2']; CLIPS = ['posado', 'acicala', 'desprecio', 'chilla', 'equilibra', 'despega', 'volar', 'planear', 'picada', 'garras', 'aterriza', 'cae', 'quieto']
def bordes(ruta, L):
    """De un borde al otro de la pluma (0 a 190) en el canal libre de `parte`, como el pelo de Thor."""
    b = bytearray(open(ruta, 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; k = json.loads(b[8:8 + n]); q = np.concatenate([p.v for p in L]); assert len(q) == k['vertices']; o = 8 + n + k['atr']['parte']['off'] + 3; b[o:o + 4 * len(q):4] = np.round(np.clip(q, 0, 1) * 190).astype(np.uint8).tobytes(); open(ruta, 'wb').write(b)
if __name__ == '__main__':
    q = sys.argv[1:] or ['ver']; ruta = cb.TMP + f'/{ID}.pkl'
    if 'comprobar' in q: sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, .05, perdona=('patas no', 'no mira')) else 1)
    if 'misma' in q: E, L = sb.saca_pasta(ruta)
    else: E, L = malla(); sb.guarda_pasta(ruta, E, L)
    Q = clips(E); E, L, Q = agranda(E, L, Q); P = cb.juntar(L); KQ = {k['n']: k for k in Q}; n = {}; [n.__setitem__(p.nombre, n.get(p.nombre, 0) + len(p.T)) for p in L]; print(len(P.T), 'triángulos,', len(P.T2), 'la liviana,', len(P.V), 'puntos,', len(E), 'huesos', n)
    if 'ver' in q:
        I = []
        for c, i, vs, ce, pp in (('posado', 0, ((90, 8), (30, 18), (0, 10), (200, 30)), (0, .24, 0), 900), ('planear', 0, ((10, 80), (50, 28)), (0, 0, 0), 300), ('garras', 10, ((60, 14), (10, 10)), (0, 0, 0), 330), ('picada', 0, ((60, 30),), (0, 0, 0), 420), ('posado', 0, ((60, 6), (20, 6), (100, 30)), (0, .40, .10), 2100)):
            V, N = al.puesta(E, P, KQ[c], i); I += [cb.foto(P, a, e, pp, (340, 340), ce, 2, 'taller', V=V, N=N, piso=False) for a, e in vs]
        cb.guardar(cb.pegar(I, 4), cb.TMP + '/hal_ver.png')
    if 'clips' in q: sb.hojas(P, E, KQ, [k for k in KQ if k in q or not [z for z in q if z in KQ]], cb.TMP + '/hal_clips.png', None, 62, 16, 150, (150, 150), (0, .15, 0), 10, 'taller')
    if 'exportar' in q: ok = sb.entrega(ID, 1.0, E, L, Q, ficha(E, KQ), HUESOS, CLIPS, alias=dict(quieto='posado'), hundido=.05, perdona=('patas no', 'no mira')); bordes(cb.SALIDA + f'/{ID}.c3d', L); sys.exit(0 if ok else 1)
