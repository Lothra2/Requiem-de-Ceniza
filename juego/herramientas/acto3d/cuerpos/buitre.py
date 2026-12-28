"""El buitre de Sahrim (acto 2 en 3D, 28 dic 2026): pardo por arriba y casi negro en las plumas de volar, el cuello pelado que sale de un collar claro y roto, las alas anchas con las puntas como dedos y varias plumas de menos. 1,02 m de largo y 2,4 de punta a punta.
Se arma con las plumas y los huesos del cuervo (mismos nombres de hueso y de clip), con sus medidas: el que sepa mover un cuervo sabe mover un buitre.
    $PY buitre.py ver | clips [nombres] | exportar | comprobar
"""
import sys, math, numpy as np
import cuervo as cu, comun_bestias as cb, comun_alimanas as al, marchas as ma, sahrim_bestias as sb
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono
K_ = 2.25; ID = 'buitre'; PI2 = 2 * math.pi; pluma = cu.pluma
# ------------------------------------------------------------------ las medidas (a escala de cuervo: todo se agranda al final) y se las ponemos al esqueleto del cuervo
P0 = v3(0, .186, 0); S, D_, W, H = v3(.032, .024, .054), v3(.118, .030, .024), v3(.238, .034, .060), v3(.302, .031, .038); CAD, TOB, PIE = v3(.027, -.030, -.014), v3(.032, -.092, -.046), v3(.038, -.178, -.004)
for n_, v_ in dict(P0=P0, S=S, D_=D_, W=W, H=H, CAD=CAD, TOB=TOB, PIE=PIE, L1n=float(np.linalg.norm(TOB - CAD)), L2n=float(np.linalg.norm(PIE - TOB))).items(): setattr(cu, n_, v_)
cu.AB = {**cu.AB, 'ala_1': (D_ - S, (0, 1, 0)), 'ala_2': (W - D_, (0, 1, 0)), 'ala_3': (H - W, (0, 1, 0))}; cu.GI = {}
for k_ in cu.AB: R_ = cu.marco(*cu.CE[k_]) @ cu.marco(*cu.AB[k_]).T; q_ = cb.q_de(R_); q_ = q_ if q_[3] >= 0 else -q_; cu.GI[k_] = (uni(q_[:3]), 2 * math.acos(min(1, q_[3])))
C = {k: hexa(v) for k, v in dict(oscuro='#17110e', oscuro2='#2c2019', pardo='#644a32', pardo2='#3d2b1d', claro='#a98c66', crema='#d8c7a4', cuello='#94685a', cuello2='#c39a88', rojo='#86301f', gris='#7d6a62', pico='#8d8878', pico2='#24211f', pata='#6d6259', pata2='#3c342e', ojo='#120b07', boca='#7a2a26').items()}
PUNTA_PICO = v3(0, .0225, .2660)
def esqueleto():
    E = cb.Esqueleto(); p = E.pon; q = lambda v: P0 + v3(v); p('root', None, (0, 0, 0)); p('pelvis', 'root', P0); p('cuello_1', 'pelvis', q((0, .014, .082))); p('cuello_2', 'cuello_1', q((0, .022, .136))); p('cabeza', 'cuello_2', q((0, .029, .188))); p('quijada', 'cabeza', q((0, .0270, .2140))); p('gola', 'pelvis', q((0, .010, .078)))
    p('timon', 'pelvis', q((0, .014, -.098))); p('timon_l', 'timon', q((.006, .014, -.104))); p('timon_r', 'timon', q((-.006, .014, -.104)))
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0]); p(f'pata_{l}_1', 'pelvis', q(CAD * e)); p(f'pata_{l}_2', f'pata_{l}_1', q(TOB * e)); p(f'pata_{l}_3', f'pata_{l}_2', q(PIE * e)); p(f'ala_{l}_1', 'pelvis', q(S * e)); p(f'ala_{l}_2', f'ala_{l}_1', q(D_ * e)); p(f'ala_{l}_3', f'ala_{l}_2', q(W * e))
        for i, u in enumerate((.06, .66)): p(f'sec_{l}_{i + 1}', f'ala_{l}_2', q(mez(D_, W, u) * e))
        for i, u in enumerate((.18, .55, .92)): p(f'prim_{l}_{i + 1}', f'ala_{l}_3', q(mez(W, H, u) * e))
    return E.cerrar()
# ------------------------------------------------------------------ el cuerpo
def cuerpo(b):
    b.huevo((0, -.004, .018), (.060, .058, .082), rx(gr(-6)), k=.03); b.huevo((0, -.002, -.042), (.050, .046, .066), rx(gr(4)), k=.035); b.huevo((0, .010, -.096), (.031, .023, .046), k=.030); b.huevo((0, .024, .034), (.050, .036, .062), rx(gr(-10)), k=.03); b.huevo((.034, .010, .034), (.026, .030, .046), k=.03, par=True)
    b.hueso((0, .010, .070), (0, .016, .100), .040, .0245, k=.030); b.tubo([(0, .015, .090), (0, .021, .126), (0, .026, .160), (0, .030, .190)], (.0225, .0165, .0150, .0158), k=.012)
    b.huevo((0, .0345, .2060), (.0185, .0190, .0280), rx(gr(4)), k=.010); b.huevo((0, .0440, .2040), (.0140, .0100, .0210), k=.008); b.huevo((.0165, .0385, .2160), (.0052, .0055, .0065), k=.005, op='-', par=True); b.tubo([(.0090, .0480, .2230), (.0165, .0465, .2140), (.0185, .0420, .2020)], (.0026, .0034, .0026), k=.005, par=True); b.tubo([(.0135, .0200, .2060), (.0150, .0180, .1900), (.0120, .0160, .1700)], (0, 0), op='surco', am=.0030, k=.003, par=True)
def pico(arriba=True):
    """El gancho: alto y chato de los lados, el lomo que se derrumba al final y la punta que baja más que el de abajo."""
    z = np.array([.2210, .2330, .2450, .2550, .2625, .2660]) if arriba else np.array([.2200, .2340, .2460, .2530]); a = np.array([.0470, .0468, .0450, .0405, .0320, .0225]) if arriba else np.array([.0270, .0262, .0258, .0262]); b = np.array([.0265, .0262, .0262, .0250, .0190, .0185]) if arriba else np.array([.0175, .0172, .0190, .0240]); w = np.array([.0125, .0112, .0092, .0070, .0042, .0010]) if arriba else np.array([.0098, .0085, .0060, .0012]); V = []
    for q, h1, h0, an in zip(z, a, b, w): h = h1 - h0; V += [(0, h1, q), (an * .62, h1 - h * .28, q), (an, h0 + h * .24, q), (0, h0, q), (-an, h0 + h * .24, q), (-an * .62, h1 - h * .28, q)] if arriba else [(an, h1, q), (an * .7, h0 + h * .25, q), (0, h0, q), (-an * .7, h0 + h * .25, q), (-an, h1, q), (0, h1 - h * .35, q)]
    V = np.array(V); m = len(z); T = np.array([t for i in range(m - 1) for k in range(6) for t in ((i * 6 + k, i * 6 + (k + 1) % 6, i * 6 + 6 + (k + 1) % 6), (i * 6 + k, i * 6 + 6 + (k + 1) % 6, i * 6 + 6 + k))], np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ce = np.array([np.r_[V[(t[0] // 6) * 6:(t[0] // 6) * 6 + 6].mean(0)] for t in T])
    if (g * (V[T].mean(1) - ce)).sum() < 0: T = T[:, ::-1].copy()
    return V, cb.normales_malla(V, T), T
def dedo(b, d, n, lg, an, baja, corta=1.0):
    """Una pluma de la punta: ancha hasta la mitad y después angosta como un dedo."""
    d = uni(v3(d)); n = uni(v3(n) - d * (v3(n) @ d)); l = np.cross(n, d); V, U = [], []
    for f, w in ((0, .60), (.34, 1.0), (.50, .62), (.86, .50)): f = f * corta; c = v3(b) + d * lg * f + n * baja * lg * f * f; V += [c - l * w * an * .42, c + l * w * an * .58]; U += [f, f]
    V.append(v3(b) + d * lg * corta + n * baja * lg * corta ** 2 + l * an * .06); U.append(1.0); T = np.array([t for i in range(3) for t in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))] + [(6, 7, 8)], np.int32); V = np.array(V); g = np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]])
    if g @ n < 0: T = T[:, ::-1].copy()
    return V, uni(n + l * .35 * np.r_[np.tile([-1.0, 1.0], 4), 0][:, None]), T, np.array(U)
LARGO_P = (.158, .172, .192, .214, .236, .252, .262, .260, .240, .200); FALTAN = {1: {('remera', 3), ('secundaria', 5)}, -1: {('secundaria', 2), ('secundaria', 7), ('remera', 6)}}; CORTAS = {1: {('remera', 7): .72, ('secundaria', 1): .74, ('secundaria', 8): .80}, -1: {('remera', 4): .66, ('remera', 9): .80, ('secundaria', 4): .70}}
def alas(s):
    """El ala abierta de un lado (con lo que le falta a ese lado): [(V, N, T, u, hueso, clase, turno)]."""
    o = []; ar = v3(0, 1, 0); co = lambda c, i: CORTAS[s].get((c, i), 1.0); va = lambda c, i: (c, i) not in FALTAN[s]
    for i in range(10):
        a = gr(10 + 81 * (i / 9) ** .9); d = v3(math.sin(a), -.01, -math.cos(a)); b = mez(W, H, .02 + .098 * i) + v3(0, -.0010 * (9 - i), -.004); hu = ('prim', 1 if i < 4 else 2 if i < 7 else 3, 'remera', i)
        if va('remera', i): o.append((*(dedo(b, d, ar + v3(.05, 0, 0), LARGO_P[i], .0350, .05 + .010 * i, co('remera', i)) if i > 3 else pluma(b, d, ar, LARGO_P[i] * co('remera', i), .0340, .04, tuerce=-.10)), *hu))
    for j in range(10):
        u = (j + .5) / 10; a = gr(mez(0, 10, u))
        if va('secundaria', j): o.append((*pluma(mez(D_, W, u) + v3(0, -.0012 * j - .001, -.004), v3(math.sin(a), -.03, -math.cos(a)), ar, (.148 + .008 * u) * co('secundaria', j), .0370, .06, tuerce=-.08), 'sec', 1 if j < 4 else 2, 'secundaria', j))
    for j in range(4): o.append((*pluma(mez(S, D_, .22 + .25 * j) + v3(0, .001 + .001 * j, -.012), v3(-.06 + .03 * j, -.03, -1), ar, .118 + .010 * j, .0420, .10), 'sec', 1, 'secundaria', j + 10))
    for j in range(7): u = (j + .5) / 7; o.append((*pluma(mez(D_, W, u) + v3(0, .0045, -.012), v3(.02 + .10 * u, -.05, -1), ar, .080, .0440, .05), 'sec', 1 if j < 3 else 2, 'cobertora', j))
    for j in range(4): a = gr(20 + 18 * j); o.append((*pluma(mez(W, H, .08 + .26 * j) + v3(0, .0045, -.008), v3(math.sin(a), -.04, -math.cos(a)), ar, .078 - .005 * j, .0330, .05), 'prim', 1 if j < 2 else 2 if j < 3 else 3, 'cobertora', j + 7))
    o.append((*pluma(W + v3(.010, .006, .010), v3(.92, 0, -.30), ar, .054, .0170, .04), 'ala', 3, 'cobertora', 12)); f = lambda a, b, n, c0, c1, g0, g1, z0: [(mez(a, b, u) + v3(0, 0, z0), mez(a, b, u) + v3(0, -.004, z0 - mez(c0, c1, u)), mez(g0, g1, u)) for u in np.linspace(0, 1, n)]
    for q, h in ((f(S + v3(-.012, 0, 0), D_ + v3(.008, 0, 0), 3, .100, .070, .013, .010, .012), 1), (f(D_ + v3(-.008, 0, 0), W + v3(.004, 0, 0), 4, .056, .046, .010, .009, .011), 2), (f(W + v3(-.006, 0, 0), H, 3, .052, .026, .009, .005, .011), 3)): o.append((*cu.losange(q, ar, .005), 'ala', h, 'placa', h - 1))
    return o
def color(cl, tu, u, V, N):
    n1 = ru(V, 60, 2, 3); n2 = ru(V, 24, 2, 7); c = tono(len(V), C['oscuro'])
    if cl in ('remera', 'secundaria', 'timonera'): c = capa(c, C['oscuro2'], .85 * sua(.55, .05, u) + .35 * (tu % 2)); c = capa(c, C['pardo'], .45 * (cl == 'secundaria') * sua(.4, .0, u))
    elif cl == 'cobertora': c = capa(tono(len(V), C['pardo2']), C['pardo'], .9 * sua(0, .6, u) * (1 - .35 * (tu % 2))); c = capa(c, C['claro'], .80 * sua(.62, 1.0, u))
    else: c = capa(tono(len(V), C['pardo']), C['pardo2'], np.clip(.35 + .9 * n2, 0, .8)); c = capa(c, C['claro'], .65 * sua(.72, 1, u) + .45 * sua(.15, .45, n1))
    return np.clip(c * (1 + .20 * n1)[:, None], 0, 1), np.stack([.78 + 0 * u, 0 * u, (.22 if cl in ('remera', 'timonera') else .08) + 0 * u, 0 * u], 1)
def malla():
    E = esqueleto(); L = []; A0 = lambda V: P0 + np.asarray(V, float)
    def pon(V, N, T, c, m, hu, pa=0, n='', T2=None): L.append(cb.Trozo(A0(V), N, T, np.clip(c, 0, 1), m, *(cb.pegado(len(V), E[hu]) if isinstance(hu, str) else hu), parte=pa, nombre=n, T2=T2))
    b = Barro(); cuerpo(b); Vd, Nd, Td = b.cocer(.0024); x, y, z = Vd.T; ho = cb.hondura(Vd, Nd, Td, 10); n1, n2 = ru(Vd, 40, 2, 1), ru(Vd, 95, 2, 5); pel = sua(.094, .104, z + .3 * (y - .015)); cz = sua(.180, .200, z)
    c = capa(tono(len(Vd), C['pardo']), C['pardo2'], np.clip(.45 + .8 * n1, 0, .9)); c = capa(c, C['claro'], .75 * sua(-.1, -.7, Nd[:, 1]) * (.6 + .6 * n2) + .35 * sua(.2, .6, n2)); pi_ = capa(tono(len(Vd), C['cuello']), C['cuello2'], np.clip(.45 + .9 * n1 + .3 * Nd[:, 1], 0, 1)); pi_ = capa(pi_, C['gris'], .5 * sua(.1, .5, ru(Vd * [1, 1, 3.2], 60, 2, 9))); pi_ = capa(pi_, C['rojo'], .70 * cz * sua(.3, -.3, Nd[:, 1]) + .5 * cz * sua(.215, .224, z)); c = capa(c, pi_, pel); c = capa(c, C['rojo'] * .45, .8 * np.clip(-ho * 1.4, 0, 1) * pel); c = capa(c, C['oscuro'], .7 * np.clip(-ho * 1.4, 0, 1) * (1 - pel)); ojo = np.sqrt((np.abs(x) - .0165) ** 2 + (y - .0385) ** 2 + (z - .2160) ** 2); c = capa(c, C['oscuro'], sua(.0100, .0062, ojo))
    V, N, T, D = cb.pareja(Vd, Nd, Td, 420, .75 + 1.0 * pel + .7 * sua(.190, .200, z) + .5 * sua(.008, .004, np.abs(ojo)), dict(c=cb.lineal(np.clip(c, 0, 1)), m=(.80 - .30 * pel)[:, None])); q = V[:, 2]; j1, j2, j3 = sua(.070, .098, q), sua(.118, .150, q), sua(.176, .198, q); Wt = np.zeros((len(V), len(E))); Wt[:, E['pelvis']] = 1 - j1; Wt[:, E['cuello_1']] = j1 * (1 - j2); Wt[:, E['cuello_2']] = j2 * (1 - j3); Wt[:, E['cabeza']] = j3
    pon(V, N, T, cb.srgb(D['c']), np.stack([D['m'][:, 0], 0 * q, .12 * sua(.09, .11, q), 0 * q], 1), cb.cuatro(Wt, np.arange(len(E))), 0, 'cuerpo', cb.liviana(V, N, T, 150))
    for ar_, hu in ((True, 'cabeza'), (False, 'quijada')): V, N, T = pico(ar_); u = V[:, 2]; c = capa(tono(len(V), C['pico']), C['pico2'], sua(.236, .256, u)); c = capa(c, C['rojo'], .55 * sua(.2260, .2215, u) * ar_); c = c if ar_ else capa(c, C['boca'], 1.0 * (np.arange(len(V)) % 6 == 5)); pon(V, N, T, c, (.32, .0, .05, 0), hu, 1, 'pico', T[::2])
    for s in (1, -1):
        O = v3(.0168 * s, .0388, .2162); F = cu.eje(uni(v3(s, .15, .40)), (0, 1, 0)); an = np.arange(6) * math.pi / 3; V = np.concatenate([[O + F[2] * .0034], O + (np.cos(an)[:, None] * F[0] + np.sin(an)[:, None] * F[1]) * .0046]); T = np.array([(0, 1 + k, 1 + (k + 1) % 6) for k in range(6)], np.int32); T = T if np.cross(V[1] - V[0], V[2] - V[0]) @ F[2] > 0 else T[:, ::-1].copy(); c = tono(7, C['ojo']); c[0] = hexa('#f0b860'); e = np.zeros(7); e[0] = .16; pon(V, uni(V - O + F[2] * .001), T, c, np.stack([np.full(7, .08), 0 * e, 0 * e, e], 1), 'cabeza', 1, 'ojo', T)
    d = np.random.default_rng(11)      # el collar: tres vueltas de plumas claras, desparejas y sucias
    for v, (z_, R_, n, lg, ab) in enumerate(((.080, .040, 15, .058, .95), (.089, .032, 13, .046, .60), (.097, .026, 11, .036, .30))):
        for i in range(n):
            a = PI2 * (i + .5 * (v % 2) + d.uniform(-.25, .25)) / n; no = v3(math.sin(a), math.cos(a), 0); p = v3(0, .013, z_) + no * R_ * v3(1, .92, 0); V, N, T, u = pluma(p - no * .006, uni(no * ab + v3(0, 0, -.50 + .55 * v)), uni(no * .6 + v3(0, 0, .8)), lg * d.uniform(.7, 1.25), .0190, .20, filas=(0, .5)); c = capa(capa(tono(len(V), C['crema']), C['claro'], .8 * sua(.6, 0, u)), C['pardo2'], .75 * (d.uniform() < .22) + .5 * sua(.35, 0, u)); pon(V, N, T, c, (.9, 0, .2, 0), 'gola', 0, 'gola', T[:1] if i % 2 else T[:0])
    campo = b.d
    for i in range(24):      # el manto: plumas del lomo con el borde claro
        x0 = (-.030, -.012, .012, .030, -.021, 0, .021)[i % 7] * (1 + .1 * (i % 3)); z_ = .066 - .0155 * (i // 7) * 1.55 - .012 * ((i % 7) > 3); t_ = float(cb.rayos(campo, [(x0, .0, z_)], [(0, 1.0, 0)], .09, 90)[0]); no = uni(v3(x0 * 9, 1, .10)); V, N, T, u = pluma(v3(x0, t_ - .002, z_), uni(v3(x0 * 1.5, -.10, -1)), no, .052, .0300, .22, filas=(0, .55)); cc, m = color('cobertora', i, u, V, N); pon(V, N, T, cc, m, 'pelvis', 0, 'manto', T[:0])
    for k in range(-4, 5): a = gr(6.4 * k); V, N, T, u = pluma(v3(.0034 * k, .0150 - .0008 * abs(k), -.096), v3(math.sin(a), -.02, -math.cos(a)), v3(0, 1, 0), (.104 - .0014 * abs(k)) * (.72 if k in (-2, 3) else 1), .0290, .03, filas=(0, .50, .84)); c, m = color('timonera', k + 4, u, V, N); pon(V, N, T, c, m, 'timon' if abs(k) < 2 else 'timon_l' if k > 0 else 'timon_r', 0, 'timonera', np.array([T[0], T[-1]]))
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0])
        for V, N, T, u, hu, i, cl, tu in alas(s):
            c, m = color(cl, tu, u, V, N); n = len(V); T2 = cb.colapsa(V, N, T, int(len(T) * .42)) if cl == 'placa' else T[:0] if cl == 'cobertora' else np.array([(0, 1, n - 2), (0, n - 2, n - 3), (n - 3, n - 2, n - 1)], np.int32)
            if len(T2) == 3 and cl != 'placa' and np.cross(V[T2[0, 1]] - V[T2[0, 0]], V[T2[0, 2]] - V[T2[0, 0]]) @ N[0] < 0: T2 = T2[:, ::-1].copy()
            if s < 0: V, N, T2 = V * [-1, 1, 1], N * [-1, 1, 1], T2[:, ::-1].copy(); T = T[:, ::-1].copy()
            pon(V, N, T, c, m, f'{hu}_{l}_{i}', 2 if s > 0 else 4, cl, T2)
        V, N, T, U, A = cb.cordon([CAD * e + v3(0, .014, .004), CAD * e + v3(.003 * s, -.016, -.002), mez(CAD, TOB, .62) * e, TOB * e + v3(0, .006, .002)], [.0260, .0310, .0220, .0085], 7, 5); pon(V, N, T, capa(tono(len(V), C['pardo']), C['claro'], .7 * sua(.35, .9, U)), (.85, 0, 0, 0), f'pata_{l}_1', 6 if s > 0 else 8, 'muslo', T[::3])
        V, N, T, U, A = cb.cordon([TOB * e + v3(0, .002, 0), mez(TOB, PIE, .5) * e, PIE * e], [.0072, .0062, .0074], 4); pon(V, N, T, capa(tono(len(V), C['pata']), C['pata2'], .7 * sua(.2, 1, N[:, 2])), (.6, 0, 0, 0), f'pata_{l}_2', 6 if s > 0 else 8, 'tarso', T[::2])
        for a, lg in ((-24 + 4 * s, .040), (2 * s, .048), (24 + 4 * s, .040), (180, .028)): a = gr(a); q = v3(math.sin(a), 0, math.cos(a)); P = PIE * e; V, N, T, U, A = cb.cordon([P + v3(0, .001, 0), P + q * lg * .55 + v3(0, -.0005, 0), P + q * lg + v3(0, -.0065, 0)], [.0058, .0046, .0012], 3); pon(V, N, T, capa(tono(len(V), C['pata']), C['pico2'], sua(.6, 1, U)), (.55, 0, 0, 0), f'pata_{l}_3', 7 if s > 0 else 9, 'dedo', T[::3])
    for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .005, .10)): p.ao = np.clip(.35 + .65 * ao, 0, 1) if p.nombre in ('remera', 'secundaria', 'cobertora', 'timonera', 'placa', 'gola', 'manto') else ao
    return E, L
# ------------------------------------------------------------------ cómo se mueve: posturas de números sueltos (sin grupos) que se arman para la `pose` del cuervo
PAR = dict(y=-.018, z=0, cab=-40, lad=0, c1=44, c2=-14, cy=0, cabp=14, caby=0, cabl=0, pico=-2, gola=0, f=1, fm=1, el=0, el2=0, ba=0, sw=0, ab=0, pu=0, da=0, cola=14, colay=0, ac=-2, pies=1, mu=61, ta=50, de=74)
VU = dict(PAR, y=-P0[1], cab=-4, c1=-36, c2=62, cabp=-20, f=.02, fm=.02, el=6, el2=3, pu=6, ab=7, cola=1, ac=6, pies=0)
def arma(p): g = lambda k: p.get(k, 0.0); w = lambda s: dict(f=g('f'), fm=g('fm'), el=g('el') + s * g('da'), el2=g('el2'), ba=g('ba') + s * g('dba'), sw=g('sw'), abre=g('ab'), punta=g('pu')); return dict(off=(0, g('y'), g('z')), cab=g('cab'), lad=g('lad'), mira=g('mira'), cue=(g('c1'), g('c2')), cuy=g('cy'), cabp=g('cabp'), caby=g('caby'), cabl=g('cabl'), pico=g('pico'), gola=g('gola'), wl=w(1), wr=w(-1), cola=g('cola'), colay=g('colay'), abre=g('ac'), pies=(g('pies'),) * 2, muslo=g('mu'), tarso=g('ta'), dedos=g('de'))
def punta(E, p): of, o = cu.pose(E, **arma(p)); Q = np.tile(np.eye(3), (len(E), 1, 1)); [Q.__setitem__(E[h], R) for h, R in o.items()]; O, R = cb.armar(E, of, Q); return O[E['cabeza']] + R[E['cabeza']] @ (P0 + PUNTA_PICO - E.A[E['cabeza']])
def saltos(t, L, d=.16): return cu.saltos(t, L, d)
def aletazo(p, k=1.0): a = cu.aleteo(p, k); return dict(f=a['f'], fm=a['fm'], el=a['el'], el2=a['el2'], ba=a['ba'], sw=a['sw'], ab=a['abre'] + 5, pu=a['punta'] + 3)
def clips(E):
    L = []; G = lambda dur, cl, base=PAR: ma.Gesto(dur, cl, [], base)
    def H_(n, dur, fps, bucle, f, ev=None): dur = math.ceil(dur * fps - .01) / fps; L.append(cu._clip(E, n, dur, fps, bucle, lambda t: arma(f(t)), ev))
    def posado(t):
        q = PI2 * t / 5.2; a = math.exp(-((t - 3.7) / .20) ** 2) + .7 * math.exp(-((t - 4.02) / .16) ** 2); p = dict(PAR); p.update(y=-.018 + .0016 * math.sin(2 * q) + .006 * a, cab=-40 + 1.2 * math.sin(2 * q) + 5 * a, cy=saltos(t, [(0, 0), (.5, 26), (1.9, -30), (3.1, 0)], .5), caby=saltos(t, [(0, 0), (.45, 30), (1.2, 12), (1.85, -34), (2.6, -12), (3.1, 0)]), cabl=saltos(t, [(0, 0), (.5, -12), (1.85, 14), (3.1, 0)]), cabp=14 + saltos(t, [(0, 0), (1.2, 12), (1.85, -6), (2.6, 9), (3.1, 0)]), c1=44 + 3 * math.sin(q), f=1 - .16 * a, fm=1 - .12 * a, el=6 * a, gola=16 * a + 3 * math.sin(2 * q), cola=14 + 7 * a, colay=9 * math.sin(26 * t) * (.4 if a > .3 else 0)); return p
    H_('posado', 5.2, 15, True, posado)
    a, b_ = -40.0, 70.0; COME = dict(PAR, y=-.030, z=.012, c1=34, c2=22, cabp=8, cola=4, f=.90, fm=.92, el=5, gola=10)
    for _ in range(40): m = (a + b_) / 2; a, b_ = (a, m) if punta(E, dict(COME, cab=m))[1] < .030 else (m, b_)
    print('  come con el cuerpo a', round(m, 1), 'y el pico en', np.round(punta(E, dict(COME, cab=m)) * K_, 3)); CO = dict(COME, cab=m)
    come = G(3.4, [(0, CO), (.22, dict(cab=m + 5, cabp=2, pico=16)), (.34, dict(cab=m + 6, pico=-2, caby=14)), (.62, dict(cab=m - 16, z=-.006, c1=22, c2=8, cabp=26, caby=-10, f=.62, fm=.70, el=20, sw=-8, gola=22)), (.78, dict(cab=m - 9, caby=8)), (1.02, dict(cab=m - 24, z=-.014, c1=14, c2=0, cabp=30, caby=-14, f=.50, fm=.58, el=28)), (1.20, dict(cab=m - 44, c1=2, c2=-24, cabp=-16, caby=0, f=.72, fm=.80, el=12)), (1.42, dict(cab=m - 48, c1=-6, c2=-30, cabp=-30, pico=14)), (1.60, dict(cabp=-22, pico=-2)), (1.82, dict(cab=m - 46, cabp=4, caby=34, f=.92, fm=.94, el=4, gola=6)), (2.35, dict(caby=-26, cabp=6)), (2.95, dict(CO, cab=m - 6, caby=0)), (3.4, CO)], CO); H_('comer', 3.4, 20, True, come, dict(arranca=.62, arranca_2=1.02))
    rine = G(1.7, [(0, PAR), (.22, dict(cab=-30, y=-.030, f=.86, fm=.90, el=6)), (.48, dict(cab=-2, z=.014, y=-.012, c1=20, c2=-6, cabp=0, pico=26, f=.30, fm=.34, el=34, el2=-8, sw=-10, ba=-14, ab=12, gola=36, cola=-6, ac=12)), (.95, dict(cab=2, z=.022, pico=22, cabp=-4, el=30)), (1.25, dict(pico=-2, f=.5, fm=.55, el=20)), (1.7, PAR)]); vib = lambda t: math.sin(t * 70) * float(sua(.40, .52, t)) * float(sua(1.2, 1.0, t))
    def grazna(t): p = rine(t); p['cabp'] += 1.6 * vib(t); p['gola'] += 4 * vib(t); return p
    H_('grazna', 1.7, 24, False, grazna, dict(grazna=.48))
    SE = dict(PAR, cab=-50, y=-.006, c1=26, c2=-20, cabp=26, f=.10, fm=.06, el=10, el2=-6, ba=-26, sw=4, ab=9, pu=2, gola=14, cola=20, ac=9)
    def seca(t): q = PI2 * t / 4.6; p = dict(SE); p.update(el=10 + 3 * math.sin(q), el2=-6 + 3 * math.sin(q - .8), da=2.5 * math.sin(q + 1.5), pu=2 + 3 * math.sin(2 * q), caby=saltos(t, [(0, 24), (1.3, -28), (3.0, 24)], .4), cabl=saltos(t, [(0, -8), (1.3, 10), (3.0, -8)], .4), cab=-50 + 1.5 * math.sin(q)); return p
    H_('seca', 4.6, 15, True, seca)
    def volar(t): p = t / .65; q = PI2 * p; d = dict(VU); d.update(aletazo(p, .92)); d.update(y=-P0[1] + .0125 * math.sin(q - 1.0), z=.002 * math.sin(q), cab=-6 + 4.0 * math.sin(q + .5), cabp=-18 - 4.0 * math.sin(q + .5), cola=-2 + 4.5 * math.sin(q - 1.9), ac=5 + 1.5 * math.sin(q)); return d
    H_('volar', .65, 40, True, volar, dict(aletea=.15))
    def planear(t): q = PI2 * t / 4.0; d = dict(VU); d.update(y=-P0[1] + .004 * math.sin(q - .5), cab=-3 + 1.2 * math.sin(q), lad=3.0 * math.sin(q), cabl=-3.0 * math.sin(q), caby=saltos(t, [(0, 14), (1.2, -18), (2.6, 14)], .5), cabp=-14 - 1.2 * math.sin(q), el=6 + 1.6 * math.sin(q), da=1.6 * math.sin(q + 1), dba=2.5 * math.sin(q), el2=3 + 1.4 * math.sin(q - .8), pu=6 + 1.6 * math.sin(2 * q), ab=7 + 1.2 * math.sin(3 * q), cola=1 + 2 * math.sin(q + 1), colay=8 * math.sin(q + .7), ac=6 + 2 * math.sin(2 * q)); return d
    H_('planear', 4.0, 15, True, planear); V0 = volar(0.0)
    des = G(1.15, [(0, PAR), (.22, dict(y=-.058, cab=-16, c1=30, c2=10, cabp=2, f=.80, fm=.86, el=10)), (.40, dict(y=-.040, cab=-26, f=.10, fm=.06, el=62, el2=-12)), (.54, dict(y=.010, cab=-42, cabp=16, f=.02, fm=.02, el=6, el2=12, ba=14, ab=12, pu=9, cola=-12, ac=14)), (.62, dict(el=-30, el2=8, ba=6)), (.80, dict(f=.30, fm=.40, el=18, el2=-26, ba=-14, ab=0, pu=0)), (1.15, V0)])
    def despega(t): p = des(t); u = float(sua(.50, 1.15, t)); p['pies'] = 1 - float(sua(.46, .80, t)); p['y'] = mez(p['y'] if t < .54 else .010, V0['y'], u); return p
    H_('despega', 1.15, 30, False, despega, dict(aletea=.44, suelta=.52, aletea_2=1.0)); FR = planear(0.0)
    ate = G(1.05, [(0, FR), (.20, dict(cab=-34, c1=-20, c2=30, cabp=20, el=48, el2=-14, ba=-18, ab=10, cola=22, ac=15)), (.36, dict(cab=-52, el=-10, el2=12, ba=-14, f=.02, fm=.02)), (.50, dict(cab=-50, el=44, el2=-18, f=.20, fm=.26, cabp=26)), (.66, dict(cab=-36, el=6, el2=6, f=.05, fm=.05, ba=-6)), (.80, dict(cab=-22, c1=40, c2=-6, cabp=4, el=26, el2=-4, f=.45, fm=.50, ba=0, ab=2, cola=8, ac=2)), (1.05, PAR)], FR)
    def aterriza(t): p = ate(t); u = float(sua(.04, .66, t)); p['pies'] = float(sua(.16, .62, t)); p['y'] = mez(-P0[1], 0, u) - .062 * math.exp(-((t - .78) / .11) ** 2) - .018 * float(sua(.85, 1.05, t)); p['mu'], p['ta'], p['de'] = mez(61, -20, u), mez(50, 5, u), mez(74, 0, u); return p
    H_('aterriza', 1.05, 30, False, aterriza, dict(aletea=.26, aletea_2=.56, toca=.66)); return L
def agranda(E, L, Q):
    """De escala de cuervo a metros de verdad."""
    E.A = E.A * K_; E.a = [v3(q) * K_ for q in E.a]
    E.fin = [None if q is None else v3(q) * K_ for q in E.fin]
    for p in L: p.V = p.V * K_
    for k in Q: k['raiz'] = k['raiz'] * K_
    return E, L, Q
def ficha(E, Q):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); vel = 9.0
    return dict(id=ID, talla=1.0, alto=1.25, peso=.6, nota='1,02 m de pico a cola y 2,4 de punta a punta. El origen es el piso, entre los pies. En volar y planear el cuerpo va acostado y centrado en el origen. `alto` es para que la esfera de recorte abarque las alas abiertas: parado mide 0,72.', cortes=False,
        variantes=[dict(n='pardo', grupos=[], peso=5), dict(n='grande', grupos=[], talla=1.14, peso=2), dict(n='joven', grupos=[], talla=.86, peso=2)], eligeVariante='al azar por peso', cadenas=[], luces={}, mira=dict(huesos=dict(cuello_1=.25, cuello_2=.25, cabeza=.45), giroMax=80, alzaMax=35),
        acciones=dict(quieto=ac('posado', .3), espera=[ac('grazna', .15, cada=[9, 30], nota='abre las alas y riñe (evento grazna)'), ac('seca', .5, cada=[20, 60], nota='las alas abiertas al sol, bucle')], comer=ac('comer', .35, nota='tironea dos veces y traga (eventos arranca, arranca_2). El pico toca 0,55 m adelante'), despega=ac('despega', .1, nota='los pies sueltan el piso en `suelta` (0,52 s). Al final hay que haberlo subido 0,42 m; sigue con volar desde 0'), volar=ac('volar', .1, nota='un aletazo por ciclo, a unos 9 m/s'), planear=ac('planear', .5, nota='bucle de 4 s para dar vueltas alto'), aterriza=ac('aterriza', .15, nota='empieza centrado en el origen como planear; el origen llega al piso en `toca` (0,66 s)')),
        marchas=[dict(clip='volar', natural=round(vel * 2.19, 1)), dict(clip='planear', natural=round(vel * 2.19, 1))])
HUESOS = ['pelvis', 'cabeza', 'quijada', 'gola', 'ala_l_1', 'ala_r_3', 'prim_l_3', 'sec_r_2', 'timon', 'pata_l_3']; CLIPS = ['posado', 'comer', 'grazna', 'seca', 'despega', 'volar', 'planear', 'aterriza', 'quieto', 'picotea']
if __name__ == '__main__':
    q = sys.argv[1:] or ['ver']; ruta = cb.TMP + f'/{ID}.pkl'
    if 'comprobar' in q: sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, .05, perdona=('patas no', 'no mira')) else 1)
    if 'misma' in q: E, L = sb.saca_pasta(ruta)
    else: E, L = malla(); sb.guarda_pasta(ruta, E, L)
    Q = clips(E); E, L, Q = agranda(E, L, Q); P = cb.juntar(L); KQ = {k['n']: k for k in Q}; n = {}; [n.__setitem__(p.nombre, n.get(p.nombre, 0) + len(p.T)) for p in L]; print(len(P.T), 'triángulos,', len(P.T2), 'la liviana,', len(P.V), 'puntos,', len(E), 'huesos', n)
    if 'ver' in q:
        I = []
        for c, i, vs, ce, pp in (('posado', 0, ((90, 8), (30, 18), (150, 30)), (0, .38, .05), 560), ('planear', 0, ((10, 80), (50, 28), (200, 40)), (0, 0, 0), 250), ('comer', 20, ((70, 14), (120, 30)), (0, .30, .15), 460), ('seca', 0, ((20, 24),), (0, .4, 0), 250)):
            V, N = al.puesta(E, P, KQ[c], i); I += [cb.foto(P, a, e, pp, (480, 380), ce, 1, 'desierto', V=V, N=N, piso=c != 'planear') for a, e in vs]
        cb.guardar(cb.pegar(I, 3), cb.TMP + '/bui_ver.png')
    if 'clips' in q: sb.hojas(P, E, KQ, [k for k in KQ], cb.TMP + '/bui_clips.png', None, 65, 22, 92, (220, 170), (0, .32, .05), 9)
    if 'exportar' in q: sys.exit(0 if sb.entrega(ID, 1.25, E, L, Q, ficha(E, KQ), HUESOS, CLIPS, alias=dict(quieto='posado', picotea='comer'), hundido=.05, perdona=('patas no', 'no mira')) else 1)
