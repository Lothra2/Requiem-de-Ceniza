"""El cuervo del Páramo: 46 cm de pico a cola, negro con el lomo azul petróleo, el pico como una cuña y la garganta erizada. Va de a catorce: 1.400 triángulos y una liviana de 400.
    $PY cuervo.py ver [taller|noche] | pinta | clips <nombres|todos> <luz> <lado> [alto] | exportar
Está modelado volando, con las alas abiertas y cada pluma en su hueso: plegarlas es doblar codo y muñeca como un pájaro de verdad (el codo atrás, la muñeca en el pecho, las remeras una sobre otra).
Origen entre los pies, mira a +Z. En `volar` y `planear` el cuerpo va acostado y centrado en el origen.
"""
import sys, math, time, numpy as np
import comun_bestias as cb
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa

# ------------------------------------------------------------------ las medidas (metros). El cuerpo va respecto de su centro P0, acostado
P0 = v3(0, .150, 0); L1, L2 = .052, .056      # (la canilla con plumas y el tarso)
S, D_, W, H = v3(.029, .021, .056), v3(.092, .028, .030), v3(.180, .032, .064), v3(.244, .030, .046)      # hombro, codo, muñeca y punta de la mano, con el ala abierta
CAD, TOB, PIE = v3(.022, -.026, -.016), v3(.026, -.070, -.040), v3(.030, -.142, -.006)      # cadera, tobillo y pie, colgando
C = {k: hexa(v) for k, v in dict(negro='#161514', lomo='#1f2628', petroleo='#2b4047', borde='#46595e', morado='#231f26', vientre='#151412', pico='#282828', pico2='#4d5157', pata='#1b1a1c', pata2='#45413f', ojo='#1d130c', boca='#4a2024').items()}      # (el negro va apenas tibio: la noche del Páramo ya es azul y un negro azulado salía marino)
def capa(c, d, k): k = np.clip(np.broadcast_to(np.asarray(k, float), (len(c),)), 0, 1)[:, None]; return c * (1 - k) + np.asarray(d) * k
def tono(q, n): return np.tile(np.asarray(q, float), (n, 1))

# ------------------------------------------------------------------ el cuerpo
def cuerpo(b):
    b.huevo((0, -.003, .022), (.054, .055, .074), rx(gr(-6)), k=.03, n='pecho'); b.huevo((0, .000, -.036), (.046, .042, .062), rx(gr(4)), k=.035, n='vientre'); b.huevo((0, .010, -.090), (.027, .020, .046), k=.030, n='rabadilla'); b.huevo((0, .013, -.128), (.017, .008, .030), k=.022, n='rabadilla'); b.huevo((0, .020, .040), (.042, .032, .056), rx(gr(-10)), k=.03, n='lomo')
    b.hueso((0, .014, .078), (0, .030, .128), .040, .0295, k=.030, n='cuello'); b.huevo((0, .0370, .1500), (.0255, .0250, .0330), rx(gr(4)), k=.014, n='cabeza'); b.huevo((0, .0470, .1560), (.0190, .0140, .0240), k=.012, n='frente'); b.huevo((0, .0060, .1260), (.0240, .0230, .0260), k=.020, n='garganta')
    b.huevo((.0215, .0420, .1660), (.0060, .0070, .0080), k=.006, op='-', par=True, n='cuenca'); b.tubo([(.012, .0525, .1760), (.0215, .0510, .1640), (.0235, .0460, .1500)], (.0030, .0040, .0030), k=.006, par=True, n='ceja')
def pico(arriba=True):
    """La cuña: gruesa en la base, el lomo arqueado y la punta que baja. Anillos de seis puntos."""
    V = []; z = np.array([.1700, .1840, .1990, .2150, .2300]) if arriba else np.array([.1690, .1850, .2020, .2190]); al = np.array([.0525, .0520, .0490, .0430, .0318]) if arriba else np.array([.0322, .0316, .0308, .0296]); ba = np.array([.0325, .0318, .0308, .0294, .0270]) if arriba else np.array([.0205, .0200, .0215, .0268]); an = np.array([.0135, .0116, .0090, .0056, .0012]) if arriba else np.array([.0105, .0088, .0060, .0012])
    for q, a, b_, w in zip(z, al, ba, an): h = a - b_; V += [(0, a, q), (w * .62, a - h * .28, q), (w, b_ + h * .22, q), (0, b_, q + (.001 if arriba else 0)), (-w, b_ + h * .22, q), (-w * .62, a - h * .28, q)] if arriba else [(w, a, q), (w * .7, b_ + h * .25, q), (0, b_, q), (-w * .7, b_ + h * .25, q), (-w, a, q), (0, a - h * .35, q)]
    V = np.array(V); m = len(z); T = np.array([t for i in range(m - 1) for k in range(6) for t in ((i * 6 + k, i * 6 + (k + 1) % 6, i * 6 + 6 + (k + 1) % 6), (i * 6 + k, i * 6 + 6 + (k + 1) % 6, i * 6 + 6 + k))], np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    if (g * (V[T].mean(1) - np.array([0, V[:, 1].mean(), 0]))[:, :] * [1, 1, 0]).sum() < 0: T = T[:, ::-1].copy()
    return V, cb.normales_malla(V, T), T
def pluma(b, d, n, lg, an, baja=.0, romo=.35, filas=(0, .42, .80), tuerce=0.0):
    """Una pluma: hoja de cinco triángulos que se comba y termina redonda. b: raíz, d: hacia dónde, n: la cara de afuera."""
    d = uni(v3(d)); n = uni(v3(n) - d * (v3(n) @ d)); l = np.cross(n, d); V = []; U = []
    for f in filas: w = an * (.62 + .38 * min(1, f / .35)) * (1 if f < .7 else 1 - .22 * (f - .7) / .3); c = v3(b) + d * lg * f - n * baja * lg * f * f; V += [c - l * w * .46 + n * tuerce * w, c + l * w * .54 - n * tuerce * w]; U += [f, f]
    V.append(v3(b) + d * lg - n * baja * lg + l * an * .10); U.append(1.0); m = len(V); T = [t for i in range(len(filas) - 1) for t in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))] + [(m - 3, m - 2, m - 1)]; V = np.array(V); T = np.array(T, np.int32); g = np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]])
    if g @ n < 0: T = T[:, ::-1].copy()
    s = np.tile([-1.0, 1.0], len(filas)); N = uni(n + l * .35 * np.r_[s, 0][:, None]); return V, N, T, np.array(U)
def losange(P, n, comba, cols=3):
    """Una placa de plumas chicas (cobertoras): grilla f x c de puntos con el filo de adelante redondo. P: filas a lo largo del hueso, cada una (adelante, atrás)."""
    n = uni(v3(n)); V = []; U = []
    for a, b, g in P:
        a, b = v3(a), v3(b)
        for k in range(cols + 1): u = k / cols; V.append(mez(a, b, u) + n * (g * math.sin(math.pi * min(1, u * .9 + .16)) ** .8 + comba * u * (1 - u))); U.append(u)
        V.append(a - n * g * .55 + (b - a) * .16); U.append(.0)      # el canto de abajo del filo
    m = cols + 2; f = len(P); T = []
    for i in range(f - 1):
        for k in range(cols): T += [(i * m + k, i * m + k + 1, (i + 1) * m + k + 1), (i * m + k, (i + 1) * m + k + 1, (i + 1) * m + k)]
        T += [(i * m + m - 1, i * m, (i + 1) * m), (i * m + m - 1, (i + 1) * m, (i + 1) * m + m - 1)]
    V = np.array(V); T = np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) @ n
    if g.sum() < 0: T = T[:, ::-1].copy()
    return V, cb.normales_malla(V, T), T, np.array(U)

# ------------------------------------------------------------------ los huesos
def esqueleto():
    E = cb.Esqueleto(); p = E.pon; q = lambda v: P0 + v3(v); p('root', None, (0, 0, 0)); p('pelvis', 'root', P0); p('cuello_1', 'pelvis', q((0, .012, .080))); p('cuello_2', 'cuello_1', q((0, .022, .106))); p('cabeza', 'cuello_2', q((0, .031, .132))); p('quijada', 'cabeza', q((0, .0290, .1640))); p('gola', 'cuello_2', q((0, .006, .122)))
    p('timon', 'pelvis', q((0, .014, -.098))); p('timon_l', 'timon', q((.006, .014, -.104))); p('timon_r', 'timon', q((-.006, .014, -.104)))
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0]); p(f'pata_{l}_1', 'pelvis', q(CAD * e)); p(f'pata_{l}_2', f'pata_{l}_1', q(TOB * e)); p(f'pata_{l}_3', f'pata_{l}_2', q(PIE * e))
        p(f'ala_{l}_1', 'pelvis', q(S * e)); p(f'ala_{l}_2', f'ala_{l}_1', q(D_ * e)); p(f'ala_{l}_3', f'ala_{l}_2', q(W * e))
        for i, u in enumerate((.06, .66)): p(f'sec_{l}_{i + 1}', f'ala_{l}_2', q(mez(D_, W, u) * e))
        for i, u in enumerate((.18, .55, .92)): p(f'prim_{l}_{i + 1}', f'ala_{l}_3', q(mez(W, H, u) * e))
    return E.cerrar()

# ------------------------------------------------------------------ las plumas y la malla
ANG = lambda i: gr(12 + 68 * (i / 9) ** .9); LARGO_P = (.124, .144, .166, .187, .206, .222, .230, .226, .206, .170)
def alas():
    """El ala izquierda abierta: [(V, N, T, u, hueso, clase, turno)]. Clases: remera (primaria), secundaria, cobertora, placa."""
    o = []; ar = v3(0, 1, 0)
    for i in range(10): a = ANG(i); d = v3(math.sin(a), -.02, -math.cos(a)); o.append((*pluma(mez(W, H, .02 + .098 * i) + v3(0, -.0010 * (9 - i), -.004), d, ar + v3(.05, 0, 0), LARGO_P[i], .0285 - .0009 * i, .05 + .012 * i, tuerce=-.10), 'prim', 1 if i < 4 else 2 if i < 7 else 3, 'remera', i))
    for j in range(8): u = (j + .5) / 8; a = gr(mez(1, 11, u)); o.append((*pluma(mez(D_, W, u) + v3(0, -.0012 * j - .001, -.004), v3(math.sin(a), -.03, -math.cos(a)), ar, .114 + .008 * u, .0330, .07, tuerce=-.08), 'sec', 1 if j < 3 else 2, 'secundaria', j))
    for j in range(3): o.append((*pluma(mez(S, D_, .30 + .32 * j) + v3(0, .001 + .001 * j, -.012), v3(-.06 + .04 * j, -.03, -1), ar, .094 + .010 * j, .0380, .10), 'sec', 1, 'secundaria', j + 8))
    for j in range(6): u = (j + .5) / 6; k = pluma(mez(D_, W, u) + v3(0, .0045, -.012), v3(.02 + .10 * u, -.05, -1), ar, .062, .0370, .05); o.append((*k, 'sec', 1 if j < 2 else 2, 'cobertora', j))
    for j in range(4): a = gr(20 + 17 * j); k = pluma(mez(W, H, .08 + .26 * j) + v3(0, .0045, -.008), v3(math.sin(a), -.04, -math.cos(a)), ar, .062 - .004 * j, .0290, .05); o.append((*k, 'prim', 1 if j < 2 else 2 if j < 3 else 3, 'cobertora', j + 6))
    o.append((*pluma(W + v3(.010, .006, .010), v3(.92, 0, -.30), ar, .046, .0150, .04), 'ala', 3, 'cobertora', 11))      # el alula
    f = lambda a, b, n, c0, c1, g0, g1, z0: [(mez(a, b, u) + v3(0, 0, z0), mez(a, b, u) + v3(0, -.004, z0 - mez(c0, c1, u)), mez(g0, g1, u)) for u in np.linspace(0, 1, n)]
    o.append((*losange(f(S + v3(-.010, 0, 0), D_ + v3(.008, 0, 0), 3, .080, .056, .011, .008, .010), ar, .006), 'ala', 1, 'placa', 0)); o.append((*losange(f(D_ + v3(-.008, 0, 0), W + v3(.004, 0, 0), 4, .044, .036, .008, .007, .009), ar, .004), 'ala', 2, 'placa', 1)); o.append((*losange(f(W + v3(-.006, 0, 0), H, 3, .044, .022, .008, .004, .010), ar, .004), 'ala', 3, 'placa', 2)); return o
def color(cl, tu, u, V, N):
    n1 = ru(V, 60, 2, 3); c = tono(C['negro'], len(V)); ro, k = np.full(len(V), .46), np.zeros(len(V))
    if cl == 'remera': k = .75 * sua(.0, .6, 1 - u); c = capa(c, C['lomo'], k); c = capa(c, C['borde'], .30 * (tu % 2) * sua(.2, .7, u))
    elif cl == 'secundaria': k = .90 * sua(1.15, .2, u); c = capa(c, C['petroleo'], k); c = capa(c, C['borde'], .30 * (tu % 2)); ro = ro * .92
    elif cl == 'cobertora': k = np.full(len(V), .95); c = capa(c, C['petroleo'], k); c = capa(c, C['borde'], .60 * sua(.6, 1, u)); ro = ro * .86
    else: k = .95 * sua(-.3, .5, n1 + .3) * sua(.0, .35, N[:, 1]); c = capa(c, C['petroleo'], k); c = capa(c, C['borde'], .30 * sua(.6, 1, u) * k)
    return np.clip(c * (1 + .18 * n1)[:, None], 0, 1), np.stack([ro, .55 + .37 * k, 0 * ro, 0 * ro], 1)      # (el brillo petróleo va en el metal: el color de abajo sigue negro)
def malla():
    E = esqueleto(); L = []; A0 = lambda V: P0 + np.asarray(V, float)
    def pon(V, N, T, c, m, hu, pa=0, n='', T2=None): L.append(cb.Trozo(A0(V), N, T, np.clip(c, 0, 1), m, *(cb.pegado(len(V), E[hu]) if isinstance(hu, str) else hu), parte=pa, nombre=n, T2=T2))
    b = Barro(); cuerpo(b); Vd, Nd, Td = b.cocer(.0022); x, y, z = Vd.T; ho = cb.hondura(Vd, Nd, Td, 10); n1, n2 = ru(Vd, 40, 2, 1), ru(Vd, 95, 2, 5); arr = sua(-.15, .65, Nd[:, 1]); ca = sua(.112, .135, z)
    c = tono(C['vientre'], len(Vd)); c = capa(c, C['negro'], sua(-.6, -.1, Nd[:, 1])); c = capa(c, C['petroleo'], .92 * arr * (.75 + .6 * n1)); c = capa(c, C['petroleo'] * 1.05, .60 * ca * sua(-.3, .4, Nd[:, 1])); c = capa(c, C['morado'], .85 * sua(.05, -.35, Nd[:, 1]) * sua(.080, .110, z)); c = capa(c, C['negro'], .8 * np.clip(-ho * 1.4, 0, 1)); c = capa(c, C['borde'], .45 * np.clip(ho * 1.3, 0, 1) * arr + .30 * sua(.15, .5, n2) * arr); c = capa(c, C['negro'] * .6, sua(.0105, .0070, np.sqrt((np.abs(x) - .0215) ** 2 + (y - .0420) ** 2 + (z - .1660) ** 2)))
    V, N, T, D = cb.pareja(Vd, Nd, Td, 262, .75 + 1.25 * sua(.095, .135, z) + .6 * sua(.008, .004, np.abs(np.sqrt((np.abs(x) - .0215) ** 2 + (y - .0420) ** 2 + (z - .1660) ** 2))), dict(c=cb.lineal(np.clip(c, 0, 1)), m=np.stack([.46 + .22 * sua(.2, -.4, Nd[:, 1]) - .07 * arr, .33 + .59 * sua(-.10, .35, Nd[:, 1])], 1)))
    q = V[:, 2] + .10 * (V[:, 1] - .02); j1, j2, j3 = sua(.064, .094, q), sua(.092, .120, q), sua(.120, .144, q); Wt = np.zeros((len(V), len(E))); Wt[:, E['pelvis']] = 1 - j1; Wt[:, E['cuello_1']] = j1 * (1 - j2); Wt[:, E['cuello_2']] = j2 * (1 - j3); Wt[:, E['cabeza']] = j3; N = uni(N + .22 * np.stack([ru(V, 75, 1, k) for k in (31, 32, 33)], 1) * (V[:, 2] < .135)[:, None]); pon(V, N, T, cb.srgb(D['c']), np.stack([D['m'][:, 0], D['m'][:, 1], 0 * q, 0 * q], 1), cb.cuatro(Wt, np.arange(len(E))), 0, 'cuerpo')
    for ar_, hu in ((True, 'cabeza'), (False, 'quijada')): V, N, T = pico(ar_); u = V[:, 2]; c = capa(tono(C['pico'], len(V)), C['pico2'], .7 * sua(.2, .9, N[:, 1]) * ar_); c = c if ar_ else capa(c, C['boca'], 1.0 * (np.arange(len(V)) % 6 == 5)); pon(V, N, T, c, (.26, .10, 0, 0), hu, 1, 'pico')
    for s in (1, -1):      # el ojo: una cuenta mojada que siempre tiene un punto de luz
        O = v3(.0215 * s, .0425, .1665); F = eje(uni(v3(s, .15, .35)), (0, 1, 0)); an = np.arange(6) * math.pi / 3; V = np.concatenate([[O + F[2] * .0036], O + (np.cos(an)[:, None] * F[0] + np.sin(an)[:, None] * F[1]) * .0046]); T = np.array([(0, 1 + k, 1 + (k + 1) % 6) for k in range(6)], np.int32); N = uni(V - O + F[2] * .001); T = T if np.cross(V[1] - V[0], V[2] - V[0]) @ F[2] > 0 else T[:, ::-1].copy(); c = tono(C['ojo'], 7); c[0] = hexa('#8f8068'); e = np.zeros(7); e[0] = .05; pon(V, N, T, c, np.stack([np.full(7, .08), 0 * e, 0 * e, e], 1), 'cabeza', 1, 'ojo')
    d = np.random.default_rng(7); G = []      # la garganta erizada: puntas de lanza, y las cerdas sobre el pico
    for i in range(17): a = gr(d.uniform(-105, 105)); z_ = d.uniform(.090, .142); R_ = .0245 + .22 * (.142 - z_); p = v3(math.sin(a) * R_, .012 - math.cos(a) * R_ * (1 if abs(a) < 1.6 else .6), z_); no = uni(v3(math.sin(a), -math.cos(a), 0)); G.append((pluma(p - no * .004, uni(no * .62 + v3(0, -.35, -.55)), uni(no + v3(0, 0, .4)), d.uniform(.026, .040), .0115, .25, filas=(0, .5)), i))
    for (V, N, T, u), i in G: c = capa(capa(tono(C['negro'], len(V)), C['morado'] * 1.2, .8), C['borde'] * .9, .5 * sua(.4, 1, u) * (i % 2)); pon(V, N, T, c, (.80, .10, 0, 0), 'gola', 1, 'gola')
    campo = b.d
    for i in range(18): x0 = (-.024, -.008, .008, .024, -.016, 0, .016)[i % 7] * (1 + .1 * (i % 3)); z_ = .088 - .0125 * (i * 7 / 18 // 1) - .010 * ((i % 7) > 3) - .0125 * (i // 7) * .6; t_ = float(cb.rayos(campo, [(x0, .0, z_)], [(0, 1.0, 0)], .09, 90)[0]); p = v3(x0, t_ - .002, z_); no = uni(v3(x0 * 9, 1, .10)); V, N, T, u = pluma(p, uni(v3(x0 * 1.5, -.10, -1)), no, .040, .0230, .22, filas=(0, .55)); cc, m = color('cobertora', i, u, V, N); pon(V, N, T, cc, m, 'pelvis' if z_ < .074 else 'cuello_1', 0, 'manto')
    for s in (1, -1): V, N, T, u = pluma(v3(.005 * s, .0500, .1690), v3(.10 * s, .10, 1), v3(.5 * s, 1, 0), .026, .0100, .10, filas=(0, .5)); pon(V, N, T, tono(C['negro'] * .9, len(V)), (.6, 0, 0, 0), 'cabeza', 1, 'cerda')
    for k in range(-4, 5): a = gr(5.2 * k); V, N, T, u = pluma(v3(.0032 * k, .0150 - .0008 * abs(k), -.096), v3(math.sin(a), -.02, -math.cos(a)), v3(0, 1, 0), .136 - .0036 * abs(k), .0270, .03, filas=(0, .50, .84)); c, m = color('secundaria', k + 4, u, V, N); pon(V, N, T, c, m, 'timon' if abs(k) < 2 else 'timon_l' if k > 0 else 'timon_r', 0, 'timonera')
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0])
        for V, N, T, u, hu, i, cl, tu in alas(): c, m = color(cl, tu, u, V, N); V, N, T = (V, N, T) if s > 0 else cb.espejar(V, N, T); pon(V, N, T, c, m, f'{hu}_{l}_{i}', 2 if s > 0 else 4, cl)
        V, N, T, U, A = cb.cordon([CAD * e + v3(0, .012, .004), CAD * e + v3(.002 * s, -.014, -.004), TOB * e + v3(0, .010, .003), TOB * e], [.0215, .0245, .0135, .0056], 6, 4); pon(V, N, T, capa(tono(C['vientre'], len(V)), C['lomo'], .4 * sua(.5, 0, U)), (.6, .1, 0, 0), f'pata_{l}_1', 6 if s > 0 else 8, 'muslo')
        V, N, T, U, A = cb.cordon([TOB * e + v3(0, .002, 0), mez(TOB, PIE, .5) * e, PIE * e], [.0052, .0042, .0050], 4); pon(V, N, T, capa(tono(C['pata'], len(V)), C['pata2'], .6 * sua(.2, 1, N[:, 2])), (.5, 0, 0, 0), f'pata_{l}_2', 6 if s > 0 else 8, 'tarso')
        for a, lg in ((-24 + 4 * s, .034), (2 * s, .040), (24 + 4 * s, .034), (180, .027)): a = gr(a); q = v3(math.sin(a), 0, math.cos(a)); P = PIE * e; V, N, T, U, A = cb.cordon([P + v3(0, .001, 0), P + q * lg * .55 + v3(0, -.0005, 0), P + q * lg + v3(0, -.0065, 0)], [.0044, .0036, .0010], 3); pon(V, N, T, capa(tono(C['pata'], len(V)), C['pico'], sua(.6, 1, U)), (.5, 0, 0, 0), f'pata_{l}_3', 7 if s > 0 else 9, 'dedo')
    for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .005, .10)): p.ao = np.clip(.35 + .65 * ao, 0, 1) if p.nombre in ('remera', 'secundaria', 'cobertora', 'timonera', 'placa', 'gola') else ao
    return E, L

# ------------------------------------------------------------------ las poses
def marco(d, n): d = uni(v3(d)); n = uni(v3(n) - d * (v3(n) @ d)); return np.stack([d, n, np.cross(d, n)], 1)
AB = {'ala_1': (D_ - S, (0, 1, 0)), 'ala_2': (W - D_, (0, 1, 0)), 'ala_3': (H - W, (0, 1, 0)), 'sec_1': ((.05, 0, -1), (0, 1, 0)), 'sec_2': ((.15, 0, -1), (0, 1, 0)), 'prim_1': ((.42, 0, -.9), (0, 1, 0)), 'prim_2': ((.78, 0, -.62), (0, 1, 0)), 'prim_3': ((.96, 0, -.28), (0, 1, 0))}
CE = {'ala_1': ((.30, .02, -.95), (.62, .78, 0)), 'ala_2': ((.02, -.20, .98), (.93, .36, 0)), 'ala_3': ((.03, .02, -1), (.95, .31, 0)), 'sec_1': ((-.10, -.10, -1), (.50, .86, 0)), 'sec_2': ((-.10, -.10, -1), (.86, .51, 0)), 'prim_1': ((-.14, -.03, -1), (.92, .39, 0)), 'prim_2': ((-.155, .00, -1), (.92, .39, 0)), 'prim_3': ((-.165, .02, -1), (.92, .39, 0))}
GI = {}
for k_ in AB: R_ = marco(*CE[k_]) @ marco(*AB[k_]).T; q_ = cb.q_de(R_); q_ = q_ if q_[3] >= 0 else -q_; an_ = 2 * math.acos(min(1, q_[3])); GI[k_] = (uni(q_[:3]), an_)
def rod(a, g): K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + math.sin(g) * K + (1 - math.cos(g)) * K @ K
PADRE = {'ala_1': None, 'ala_2': 'ala_1', 'ala_3': 'ala_2', 'sec_1': 'ala_2', 'sec_2': 'ala_2', 'prim_1': 'ala_3', 'prim_2': 'ala_3', 'prim_3': 'ala_3'}
def ala(f=1.0, el=0.0, el2=0.0, ba=0.0, sw=0.0, abre=0.0, punta=0.0, despega_=0.0, fm=None):
    """Un ala (la izquierda) respecto del cuerpo. f: 0 abierta, 1 plegada; el: cuánto se alza desde el hombro y el2 lo que se dobla de más la mano; ba: el filo de adelante para abajo; sw: hacia atrás; abre: las primarias en abanico; punta: las puntas para arriba; fm: el pliegue de la mano, si va aparte."""
    fm = f if fm is None else fm; W_ = {}
    for k, (a, g) in GI.items(): h = fm if k[:4] == 'prim' or k == 'ala_3' else f; R = rod(a, g * h); e = el + (el2 if k == 'ala_3' or k[:4] == 'prim' else 0) + (punta * int(k[-1]) if k[:4] == 'prim' else 0); G_ = ry(gr(abre * (int(k[-1]) - 2))) if k[:4] == 'prim' else np.eye(3); W_[k] = rz(gr(e)) @ ry(gr(sw)) @ rx(gr(ba)) @ rz(gr(despega_)) @ R @ G_
    return {k: (W_[k] if PADRE[k] is None else W_[PADRE[k]].T @ W_[k]) for k in W_}
ESP = np.diag([-1.0, 1, 1])
def pose(E, off=(0, 0, 0), cab=0, lad=0, mira=0, cue=(0, 0), cuy=0, cul=0, cabp=0, caby=0, cabl=0, pico=0, gola=0, wl=None, wr=None, w=None, cola=0, colay=0, abre=0, pies=(1, 1), F=None, muslo=70, tarso=-35, dedos=40, encoge=0):
    """Todo en grados. pies: 1 plantado en el piso, 0 recogido en vuelo (se mezclan)."""
    Rb = ry(gr(mira)) @ rz(gr(lad)) @ rx(gr(cab)); o = {'pelvis': Rb, 'cuello_1': rz(gr(cul * .3)) @ ry(gr(cuy * .5)) @ rx(gr(cue[0])), 'cuello_2': rz(gr(cul * .3)) @ ry(gr(cuy * .5)) @ rx(gr(cue[1])), 'cabeza': ry(gr(caby)) @ rz(gr(cabl)) @ rx(gr(cabp)), 'quijada': rx(gr(pico)), 'gola': rx(gr(-gola)), 'timon': ry(gr(colay)) @ rx(gr(cola)), 'timon_l': ry(gr(abre)), 'timon_r': ry(gr(-abre))}
    for l, q in (('l', wl or w or {}), ('r', wr or w or {})):
        for k, R in ala(**q).items(): o[f'{k[:-1]}{l}_{k[-1]}'.replace('__', '_')] = R if l == 'l' else ESP @ R @ ESP
    off = v3(off); Pc = P0 + off
    for (s, l), pi in zip(((1, 'l'), (-1, 'r')), pies):
        e = np.array([s, 1, 1.0]); h = Pc + Rb @ (CAD * e); ft = (P0 + PIE * e if F is None else v3(F[0 if s > 0 else 1])); a = L1n; b = L2n; Rv1 = Rb @ rx(gr(muslo)); Rv2 = Rb @ rx(gr(muslo + tarso)); R1, R2, R3 = Rv1, Rv2, Rb @ rx(gr(muslo + tarso + dedos))
        if pi > 0:
            d = ft - h; l_ = np.linalg.norm(d); lm = (a + b) * .998; d = d / l_; l_ = min(l_, lm); c = (a * a + l_ * l_ - b * b) / (2 * a * l_); c = min(1, max(-1, c)); n = Rb @ v3(0, 0, -1); n = uni(n - d * (n @ d)); t1 = h + (d * c + n * math.sqrt(1 - c * c)) * a; u1 = uni(t1 - h); u2 = uni(h + d * l_ - t1); X = uni(Rb @ v3(1, 0, 0)); fr = lambda u: np.stack([uni(X - u * (X @ u)), u, np.cross(uni(X - u * (X @ u)), u)], 1); b1, b2 = uni((TOB - CAD) * e), uni((PIE - TOB) * e); X0 = v3(1, 0, 0); fb = lambda u: np.stack([uni(X0 - u * (X0 @ u)), u, np.cross(uni(X0 - u * (X0 @ u)), u)], 1); Rp1, Rp2 = fr(u1) @ fb(b1).T, fr(u2) @ fb(b2).T; m = lambda A, B: B if pi >= 1 else A @ rodv(A.T @ B, pi); R1, R2, R3 = m(Rv1, Rp1), m(Rv2, Rp2), m(R3, ry(gr(mira)))
        o[f'pata_{l}_1'] = Rb.T @ R1; o[f'pata_{l}_2'] = R1.T @ R2; o[f'pata_{l}_3'] = R2.T @ R3
    return off, o
def rodv(R, k): q = cb.q_de(R); q = q if q[3] >= 0 else -q; g = 2 * math.acos(min(1, q[3])); return np.eye(3) if g < 1e-6 else rod(uni(q[:3]), g * k)
L1n, L2n = float(np.linalg.norm(TOB - CAD)), float(np.linalg.norm(PIE - TOB))
def _clip(E, n, dur, fps, bucle, f, ev=None):
    m = int(round(dur * fps)) + 1; Q = np.tile(np.eye(3), (m, len(E), 1, 1)); ra = np.zeros((m, 3))
    for i in range(m):
        ra[i], o = pose(E, **f(i / fps))
        for h, R in o.items(): Q[i, E[h]] = R
    return dict(n=n, dur=dur, fps=fps, bucle=bucle, ev=ev or {}, raiz=ra, q=cb.q_de(Q))
PARADO = dict(off=(0, -.020, .004), cab=-30, cue=(4, 12), cabp=16, w=dict(f=1), cola=9, abre=-3, pico=-2)
def K(*q):
    """Una curva suave por (segundo, valor), quieta en las puntas."""
    from scipy.interpolate import PchipInterpolator as Pc
    t, v = np.array([a for a, _ in q], float), np.array([b for _, b in q], float); f = Pc(np.r_[t[0] - 1, t, t[-1] + 1], np.r_[v[0], v, v[-1]]); return lambda x: float(f(x))
def saltos(t, L, d=.09): v = L[0][1]; [v := mez(v, b, float(sua(a, a + d, t))) for a, b in L[1:] if t > a]; return v      # (un pájaro no gira la cabeza: la salta)
def punta(E, k): of, o = pose(E, **k); Q = np.tile(np.eye(3), (len(E), 1, 1)); [Q.__setitem__(E[h], R) for h, R in o.items()]; O, R = cb.armar(E, of, Q); return O[E['cabeza']] + R[E['cabeza']] @ (P0 + v3(0, .0290, .2290) - E.A[E['cabeza']])
def aleteo(p, k=1.0):
    """Un aletazo (p de 0 a 1): baja entera y empujando, sube a medio plegar."""
    p = p % 1; b = p / .54 if p < .54 else 0; s = (p - .54) / .46 if p >= .54 else 0; el = mez(46, -31, .5 - .5 * math.cos(math.pi * b)) if p < .54 else mez(-31, 46, .5 - .5 * math.cos(math.pi * s)); j = math.sin(math.pi * b) if p < .54 else 0; h = math.sin(math.pi * s) if p >= .54 else 0
    return dict(f=.36 * h ** 1.2, fm=.46 * h ** 1.1, el=el * k, el2=(13 * j - 30 * h) * k, ba=(13 * j - 15 * h) * k, sw=-9 * math.sin(math.pi * b * .5) ** 2 * (p < .54) + (mez(-9, 0, s) + 13 * h) * (p >= .54), abre=6 * j - 7 * h, punta=(5 * j - 3 * h) * k)
def volando(t, T_=.42):
    p = t / T_; q = 2 * math.pi * p; return dict(off=-P0 + v3(0, .0095 * math.sin(q - 1.0), .002 * math.sin(q)), cab=-5 + 3.2 * math.sin(q + .5), cue=(1, 2), cabp=2 - 3.0 * math.sin(q + .5), w=aleteo(p), cola=-2 + 4.5 * math.sin(q - 1.9), abre=1.5 + 1.5 * math.sin(q), pies=(0, 0), **VUELO)
VUELO = dict(muslo=61, tarso=50, dedos=74)
def planeando(t, T_=1.6): q = 2 * math.pi * t / T_; a = dict(f=.02, el=8 + 1.6 * math.sin(q), el2=3 + 1.2 * math.sin(q - .8), punta=3.5 + 1.0 * math.sin(2 * q), abre=4); return dict(off=-P0 + v3(0, .004 * math.sin(q - .5), 0), cab=-4 + 1.2 * math.sin(q), lad=2.6 * math.sin(q), caby=0, cabl=-2.4 * math.sin(q), cabp=2 - 1.2 * math.sin(q), wl=dict(a, el=a['el'] + 1.8 * math.sin(q + 1), ba=2 * math.sin(q)), wr=dict(a, el=a['el'] - 1.8 * math.sin(q + 1), ba=-2 * math.sin(q)), cola=1 + 2 * math.sin(q + 1), colay=5 * math.sin(q + .7), abre=5 + 1.5 * math.sin(2 * q), pies=(0, 0), **VUELO)
def clips(E):
    def posado(t):
        q = 2 * math.pi * t / 4; k = dict(PARADO); y = saltos(t, [(0, 0), (.30, 36), (.95, 14), (1.22, -28), (1.95, -50), (2.42, -10), (3.45, 0)]); l = saltos(t, [(0, 0), (.32, -11), (.95, 2), (1.24, 15), (1.95, 7), (2.42, 0)]); pi_ = saltos(t, [(0, 0), (.95, 8), (1.22, -5), (2.42, 5), (3.45, 0)])
        ac_ = math.exp(-((t - 2.86) / .17) ** 2); ac2 = math.exp(-((t - 3.12) / .13) ** 2); f = 1 - .13 * ac_ - .07 * ac2; k.update(off=(0, -.020 + .0014 * math.sin(2 * q) + .004 * ac_, .004), cab=-30 + .8 * math.sin(2 * q) + 4 * ac_, lad=2.4 * math.sin((t - 2.6) * 21) * (ac_ + ac2), caby=y, cabl=l, cabp=16 + pi_ - 3 * ac_, cuy=y * .22, wl=dict(f=f, el=5 * ac_), wr=dict(f=1 - .13 * ac2 - .07 * ac_, el=5 * ac2), gola=5 * math.sin(2 * q) * .3 + 13 * ac_, cola=9 + 1.0 * math.sin(2 * q) + 6 * ac_, colay=saltos(t, [(0, 0), (2.95, 9), (3.08, -8), (3.22, 5), (3.36, 0)], .08), abre=-3 + 6 * ac_); return k
    B0 = dict(PARADO, off=(0, -.036, .016), cue=(14, 20), cabp=26, cola=2); a, b_ = -20.0, 60.0      # hasta dónde se agacha para que el pico toque el piso
    for _ in range(40): m = (a + b_) / 2; a, b_ = (a, m) if punta(E, dict(B0, cab=m))[1] < .002 else (m, b_)
    print('  pica con el cuerpo a', round(m, 1), 'y la punta en', np.round(punta(E, dict(B0, cab=m)), 3)); ba_ = m
    pk = K((0, 0), (.20, .55), (.34, 1), (.45, .62), (.59, 1), (.71, .66), (.85, 1), (.97, .97), (1.24, -.10), (1.42, .03), (1.6, 0)); tr = K((0, 0), (1.02, 0), (1.22, 1), (1.36, .9), (1.6, 0))
    def picotea(t):
        u = pk(t); x = tr(t); m_ = lambda p, q: mez(p, q, u); ti = math.exp(-((t - .92) / .05) ** 2); return dict(off=(0, m_(-.020, -.036), m_(.004, .016)), cab=m_(-30, ba_), cue=(m_(4, 14) - 6 * x, m_(12, 20) - 8 * x), cabp=m_(16, 26) - 26 * x, caby=9 * ti - 4 * math.exp(-((t - .20) / .07) ** 2), cabl=-20 * math.exp(-((t - .17) / .09) ** 2) + 10 * ti, pico=-2 + 13 * sum(math.exp(-((t - q) / .035) ** 2) for q in (.31, .56, .82)) + 9 * x * (.5 + .5 * math.sin(t * 40)), w=dict(f=1 - .05 * abs(u), el=2 * u), cola=m_(9, 2) - 4 * u, abre=-3 + 3 * u, gola=10 * x)
    g1 = K((0, 0), (.20, -.35), (.34, 1), (.62, .92), (.84, .12), (1.1, 0)); g2 = K((0, 0), (.24, 0), (.35, 1), (.58, .86), (.70, 0), (1.1, 0)); g3 = K((0, 0), (.22, .06), (.38, 1), (.66, .85), (.98, 0), (1.1, 0))
    def grazna(t): a, p, w = g1(t), g2(t), g3(t); v = math.sin(t * 88) * p; return dict(off=(0, -.020 + .006 * a, .004 + .016 * a), cab=-30 + 21 * a, cue=(4 - 16 * a, 12 - 17 * a), cabp=16 - 9 * a + 1.2 * v, pico=-2 + 31 * p, gola=30 * max(0, a) + 3 * v, w=dict(f=1 - .27 * w, el=15 * w, sw=-5 * w), cola=9 + 9 * w, abre=-3 + 13 * w)
    V0 = volando(0.0); mzk = lambda A, B, u: {k: (mez(np.asarray(A[k], float), np.asarray(B[k], float), u) if not isinstance(A[k], dict) else mzd(A[k], B[k], u)) for k in A}; mzd = lambda A, B, u: {k: mez(A.get(k, A.get('f', 0) if k == 'fm' else 0), B.get(k, B.get('f', 0) if k == 'fm' else 0), u) for k in set(A) | set(B)}
    base = lambda k: dict(dict(off=(0, 0, 0), cab=0, lad=0, cue=(0, 0), cuy=0, cabp=0, caby=0, cabl=0, pico=-2, gola=0, w={}, cola=0, colay=0, abre=0, pies=(1, 1), **VUELO), **k)
    dy = K((0, -.020), (.15, -.058), (.26, .012), (.7, .012)); dc = K((0, -30), (.15, -14), (.28, -40), (.46, -24), (.7, V0['cab'])); df = K((0, 1), (.13, .97), (.27, .04), (.46, 0), (.56, .34), (.70, 0)); de = K((0, 0), (.12, 4), (.28, 66), (.46, -36), (.70, 46)); de2 = K((0, 0), (.20, 0), (.30, -14), (.38, 14), (.46, 6), (.57, -30), (.70, 0)); db = K((0, 0), (.27, 0), (.36, 15), (.46, 4), (.57, -14), (.70, 0))
    def despega(t): u = float(sua(.24, .70, t)); v = base(V0); return dict(off=(0, mez(dy(t), v['off'][1], u), mez(.004 + .010 * float(sua(.1, .26, t)), v['off'][2], u)), cab=dc(t), cue=(mez(4, 1, u), mez(12, 2, u)), cabp=mez(16, v['cabp'], float(sua(.1, .7, t))) + 12 * math.exp(-((t - .27) / .09) ** 2), pico=-2, w=dict(f=df(t), fm=df(t) * 1.15 if t > .5 else df(t), el=de(t), el2=de2(t), ba=db(t), sw=-7 * math.exp(-((t - .44) / .06) ** 2), abre=6 * math.exp(-((t - .37) / .07) ** 2), punta=5 * math.exp(-((t - .37) / .07) ** 2)), cola=K((0, 9), (.15, 2), (.30, -14), (.46, 6), (.7, v['cola']))(t), abre=K((0, -3), (.20, 0), (.32, 13), (.7, v['abre']))(t), pies=(1 - float(sua(.24, .50, t)),) * 2, **VUELO)
    ap = K((0, 0), (.42, 1)); ac = K((0, -5), (.17, -50), (.36, -46), (.46, -22), (.6, -30)); ae = K((0, 12), (.10, 52), (.22, -14), (.33, 46), (.42, 22), (.6, 0)); af = K((0, .02), (.22, 0), (.28, .22), (.36, .05), (.42, .22), (.55, .98), (.6, 1)); ay = K((0, 0), (.42, -.004), (.48, -.052), (.60, -.020))
    def aterriza(t): u = float(sua(.02, .42, t)); return dict(off=(0, mez(-P0[1], ay(t), u), mez(0, .004, u)), cab=ac(t), cue=(mez(1, 4, u), mez(2, 12, u)), cabp=K((0, 2), (.17, 30), (.36, 28), (.46, 10), (.6, 16))(t), pico=-2, w=dict(f=af(t), el=ae(t), el2=K((0, 3), (.12, -16), (.18, 12), (.27, -20), (.36, 6), (.6, 0))(t), ba=K((0, 0), (.16, -20), (.36, -16), (.6, 0))(t), abre=K((0, 4), (.2, 9), (.36, 8), (.6, 0))(t), punta=K((0, 3), (.2, 7), (.36, 5), (.6, 0))(t)), cola=K((0, 1), (.18, 22), (.40, 16), (.6, 9))(t), abre=K((0, 5), (.18, 15), (.40, 12), (.6, -3))(t), pies=(float(sua(.08, .40, t)),) * 2, muslo=mez(VUELO['muslo'], -20, u), tarso=mez(VUELO['tarso'], 5, u), dedos=mez(VUELO['dedos'], 0, u))
    return [_clip(E, 'posado', 4.0, 15, True, posado), _clip(E, 'picotea', 1.6, 25, False, picotea, dict(pica=.34, pica_2=.59, pica_3=.85)), _clip(E, 'grazna', 1.1, 30, False, grazna, dict(grazna=.34)), _clip(E, 'despega', .7, 30, False, despega, dict(suelta=.24, aletea=.33)), _clip(E, 'volar', .42, 50, True, volando, dict(aletea=.10)), _clip(E, 'planear', 1.6, 15, True, planeando), _clip(E, 'aterriza', .6, 30, False, aterriza, dict(aletea=.15, toca=.42))]
def aliviana(L):
    """La liviana (400): el cuerpo, las placas y las patas se achican sin romperse; las plumas las reemplaza `velas`."""
    for p in L:
        if p.nombre in ('remera', 'secundaria', 'timonera', 'cobertora', 'manto', 'cerda', 'gola'): p.T2 = p.T[:0]
        elif p.nombre == 'ojo': p.T2 = p.T
        else: p.T2 = cb.colapsa(p.V, p.N, p.T, int(len(p.T) * dict(cuerpo=.31, pico=.34, placa=.42, muslo=.34, tarso=.45, dedo=.34)[p.nombre]))
    return L
def velas(L, P):
    """Las alas y la cola de la liviana: una tela tendida entre las mismas plumas (así abre y pliega igual que ellas), con las cinco puntas de afuera sueltas."""
    of = np.cumsum([0] + [len(p.V) for p in L]); de = lambda n: [k for k, p in enumerate(L) if p.nombre == n]; R, S_, Q = de('remera'), de('secundaria'), de('timonera'); T = []
    def tri(*q): a = np.cross(P.V[q[1]] - P.V[q[0]], P.V[q[2]] - P.V[q[0]]) @ P.N[list(q)].sum(0); T.append(q if a > 0 else q[::-1])
    def tela(F):      # F: (pieza, punto de la raíz, punto de la punta)
        for (k, b, t), (l, b2, t2) in zip(F[:-1], F[1:]): b, t, b2, t2 = of[k] + b, of[k] + t, of[l] + b2, of[l] + t2; tri(b, t, t2); tri(b, t2, b2)
    for s in (0, 1):
        r, q = R[s * 10:s * 10 + 10], S_[s * 11:s * 11 + 11]; tela([(q[i], 0, 6) for i in (8, 10, 1, 3, 5, 7)] + [(r[i], 0, 4 if i > 2 else 6) for i in (0, 2, 4, 5, 6, 7, 8, 9)])
        for i in (5, 6, 7, 8, 9): tri(of[r[i]] + 4, of[r[i]] + 5, of[r[i]] + 6)
    tela([(Q[i], 0, 6) for i in (0, 2, 4, 6, 8)]); P.T2 = np.concatenate([P.T2, np.array(T, np.int32)]); return P
def ficha(E, KL):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); vel = 7.5
    return dict(id='cuervo', talla=1.0, alto=.53, peso=.05, nota='46 cm de pico a cola y 86 de punta a punta de las alas. El origen es el piso, entre los pies; en volar y planear el cuerpo va acostado y centrado en el origen. `alto` no es lo que mide parado (21 cm): es para que la esfera de recorte abarque las alas abiertas.',
        variantes=[dict(n='cuervo', grupos=[], peso=5), dict(n='grande', grupos=[], talla=1.16, peso=2), dict(n='joven', grupos=[], talla=.88, peso=2)], eligeVariante='al azar por peso', cadenas=[], luces=[], mira=dict(huesos=dict(cuello_1=.2, cuello_2=.25, cabeza=.55), giroMax=100, alzaMax=40),
        acciones=dict(quieto=ac('posado', .15, nota='bucle de 4 s: empezarlo en otro momento en cada uno'), espera=[ac('picotea', .12, cada=[3, 11], nota='tres picotazos y traga (eventos pica, pica_2, pica_3); el pico toca el piso 0,18 m adelante del origen'), ac('grazna', .10, cada=[8, 30], nota='evento grazna')], despega=ac('despega', .06, nota='evento suelta (0,24 s): los pies dejan el piso y ahí el juego empieza a subirlo. De ahí al final el cuerpo se va centrando en el origen: para el final (0,70 s) hay que haberlo subido 0,15 m (0,33 celdas) o más; sigue con volar desde el segundo 0, que es la misma pose'), volar=ac('volar', .05, nota='un aletazo por ciclo (evento aletea). A unos 7,5 m/s; al subir o frenar, más rápido (1,2 a 1,4)'), planear=ac('planear', .25), aterriza=ac('aterriza', .10, nota='empieza centrado en el origen, como planear, y termina parado: el origen tiene que llegar al piso en el evento toca (0,42 s). Sigue con posado')),
        marchas=[dict(clip='volar', natural=round(vel * 2.19, 1)), dict(clip='planear', natural=round(vel * 2.19, 1))])
def exportar():
    E, L = malla(); aliviana(L); KL = clips(E); d = ficha(E, KL); P = velas(L, cb.juntar(L)); cb.escribir_c3d(cb.SALIDA + '/cuervo.c3d', 'cuervo', d['alto'], P, E, KL, extra=dict(cadenas=[], variantesDe=d['variantes'], peso=d['peso'])); cb.escribir_ficha('cuervo', d)
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; luz = sys.argv[2] if len(sys.argv) > 2 else 'taller'
    if q == 'exportar': exportar()
    if q == 'ver':
        import collections
        t = time.time(); E, L = malla(); P = cb.juntar(L); cu = collections.Counter(); [cu.update({p.nombre: len(p.T)}) for p in L]; print(sum(cu.values()), 'triángulos', dict(cu), len(E), 'huesos', f'{time.time() - t:.0f} s')
        def en(k): of, o = pose(E, **k); Q = np.tile(np.eye(3), (len(E), 1, 1)); [Q.__setitem__(E[h], R) for h, R in o.items()]; O, R = cb.armar(E, of, Q); return cb.deformar(E, P.V, P.N, P.H, P.W, O, R)
        I = []
        for k, vs, ce, pp in ((PARADO, ((90, 5), (35, 14), (150, 20), (0, 5)), (0, .13, 0), 1350), (planeando(0), ((0, 88), (60, 20), (0, 4), (180, 40)), (0, 0, 0), 640)):
            V, N = en(k); I += [cb.foto(P, a, e, pp, (620, 520), ce, 2, luz, V=V, N=N, piso=pp > 1000) for a, e in vs]
        cb.guardar(cb.pegar(I, 4), cb.TMP + f'/c_{luz}.png')
    if q == 'clips':
        E, L = malla(); P = cb.juntar(L); az, el = float(sys.argv[4]) if len(sys.argv) > 4 else 90, float(sys.argv[5]) if len(sys.argv) > 5 else 8; quien = sys.argv[2].split(','); luz = sys.argv[3] if len(sys.argv) > 3 else 'taller'; F = []
        for k in clips(E):
            if 'todos' not in quien and k['n'] not in quien: continue
            m = len(k['raiz']) - 1; n = 12; vu = k['n'] in ('volar', 'planear'); F.append(cb.tira(P, E, k, [int(round(i * m / (n if k['bucle'] else n - 1))) for i in range(n)], az=az, el=el, ppm=330 if k['n'] not in ('posado', 'picotea', 'grazna') else 520, tam=(300, 250), centro=(0, 0 if vu else .08 if k['n'] in ('despega', 'aterriza') else .13, 0), luz=luz, col=6))
        cb.guardar(cb.pegar(F, 1), cb.TMP + '/c_clips.png')
