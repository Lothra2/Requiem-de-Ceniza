"""La bruja del manglar y La que Llama (acto 3, segunda vuelta, 1 ene 2027: la primera era un cono de flecos y de lejos se leía escoba). De lejos es una mujer: la cabeza inclinada, el pelo negro mojado hasta la cintura que le tapa media cara,
los brazos caídos y un vestido de lino mojado que se junta en las rodillas y se abre sobre el agua como una flor. De cerca es una garza: el cuello que no termina (lo tapa el pelo hasta que se mueve), las plumas del chal, las que salen de las mangas
cuando abre los brazos, y abajo de la cara serena una boca que no es suya, de otro color, cosida torcida. De ahí le sale la lengua con que habla con la voz de los demás.
    $PY bruja.py ver [siluetas] | clips <nombres|todos> | exportar | comprobar      ('misma' no la vuelve a esculpir; SALE=<donde>.c3d escribe en otra parte)
Grupos: 1 la ceniza, 2 la parda (las que aprendieron de ella: el vestido podrido, más corto, y se les ven las patas), 5 lo que comparten esas dos, 3 la de La que Llama, 4 su pelo largo y el collar de bocas de barro, una por cada uno que le robó a Jorun.
La tela, el pelo y las mangas cuelgan de cadenas (`tela_`, `pelo_`): bruja_tela.py las acomoda en cada clip y el motor las mece con el resorte de siempre. El esqueleto y los movimientos (bruja_clips.py) son los de la primera vuelta.
"""
import sys, math, numpy as np
import comun_bestias as cb, comun_alimanas as al, sahrim_bestias as sb
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa, capa, tono, UP, PI2, esp
from scipy.interpolate import PchipInterpolator
ID = 'bruja'; ALTO = 2.34; VAR = {'ceniza': [1, 5], 'parda': [2, 5], 'llama': [3, 4]}
C = {k: hexa(v) for k, v in dict(piel='#cbc7bb', piel2='#9da091', piel3='#566053', pata='#3d4648', pata2='#1f2628', pata3='#77807b', una='#23211f', pelo='#15171b', pelo2='#3e4a52', brillo='#73828b', pelo3='#08090b', ajena='#a08a76', ajena2='#66503f', labio='#54332b', negra='#0b0808', lengua='#6e4650', lengua2='#3f262e', hilo='#1a1614', barro='#a8794f', barro2='#6a452c', soga='#8f7c58', iris='#39403d', ojo='#a7ada3', dentro='#26332d').items()}
# cada vestido: lo claro, lo medio, la sombra, lo hondo, el barro, el barro viejo, el agua que se le ve detrás. Y la pluma: el paño, la punta, el raquis, la raíz
LINO = {g: [hexa(c) for c in d] for g, d in {3: ('#ece4d6', '#bac1b2', '#748b80', '#374b43', '#574735', '#33291c', '#2c3d37'), 1: ('#727a70', '#566158', '#3b4842', '#212b27', '#3f3529', '#231e17', '#1f2724'), 2: ('#8b7558', '#6b5942', '#493f31', '#28231c', '#3c3024', '#241d15', '#22251f')}.items()}
PLUMA = {g: [hexa(c) for c in d] for g, d in {3: ('#f4f1e7', '#9db0a5', '#7c8b82', '#6f8579'), 1: ('#737d7c', '#3a4446', '#a5aaa3', '#2a3333'), 2: ('#8a7054', '#45382c', '#bda888', '#2f271f')}.items()}
J = dict(pelvis=(0, 1.22, -.01), spine_01=(0, 1.32, -.015), spine_02=(0, 1.45, -.01), spine_03=(0, 1.58, -.005), neck_01=(0, 1.72, .0), neck_02=(0, 1.86, .065), neck_03=(0, 2.00, .030), Head=(0, 2.12, .045), clavicle_l=(.035, 1.67, .0), upperarm_l=(.155, 1.655, -.01), lowerarm_l=(.275, 1.32, -.035), hand_l=(.355, .955, .05), thigh_l=(.080, 1.20, .0), calf_l=(.095, .690, .060), foot_l=(.100, .150, -.055), ball_l=(.105, .022, .040))
J = {k: v3(q) for k, q in J.items()}; [J.__setitem__(k[:-1] + 'r', esp(q)) for k, q in list(J.items()) if k.endswith('_l')]
KH = 1.14; HC = v3(0, 2.195, .078); RH = rx(gr(4)); ca = lambda p: HC + (RH @ (np.asarray(p, float) * KH).T).T      # el marco de la primera cabeza: de ahí cuelgan la quijada y la lengua, y no se mueven
_d = uni(J['hand_l'] - J['lowerarm_l']); _a = cb.eje(-_d, (0, 0, 1))[0]; _a = -_a if _a[0] < 0 else _a; RM = np.stack([_a, -_d, np.cross(_a, -_d)]); fm = lambda p: J['hand_l'] + np.asarray(p, float) @ RM
BOCA = v3(.004, -.066, .080); LEN = [ca(BOCA) + v3(0, -.004 * i, .165 * i) for i in range(6)]      # la lengua, estirada entera hacia adelante: los clips la guardan
# la cabeza de ahora, en milímetros (gente_rostro.py), inclinada sobre la boca: la coronilla cae hacia su izquierda y el pelo del otro lado le cruza la cara
HK = 1.32e-3; _piv = v3(0, 2.114, .10); _rz = rz(gr(-15)); RC = _rz @ rx(gr(-2)); HO = _piv + _rz @ (v3(0, 2.204, .068) - _piv); hc = lambda p: HO + (RC @ (np.asarray(p, float) * HK).T).T; hm = lambda V: (np.asarray(V, float) - HO) @ RC / HK

# ------------------------------------------------------------------ el vestido en números: a cada altura, el medio ancho, cuánto sale por delante y cuánto por detrás
_T = np.array([(1.775, .043, .043, .045), (1.735, .050, .048, .050), (1.695, .080, .055, .057), (1.655, .126, .066, .066), (1.610, .145, .082, .072), (1.555, .133, .092, .070), (1.495, .109, .084, .065), (1.435, .091, .072, .060), (1.375, .082, .066, .061), (1.315, .097, .075, .080), (1.245, .130, .093, .110), (1.165, .151, .107, .130), (1.075, .151, .113, .126), (.975, .143, .113, .113), (.875, .134, .111, .104), (.775, .128, .111, .101), (.690, .130, .117, .110),
               (.610, .140, .130, .128), (.520, .160, .153, .160), (.430, .194, .188, .208), (.345, .240, .234, .272), (.265, .298, .290, .352), (.195, .356, .344, .430), (.130, .412, .396, .508), (.080, .456, .436, .570), (.045, .490, .466, .618), (.022, .516, .490, .655)])[::-1]
_p = [PchipInterpolator(_T[:, 0], _T[:, k]) for k in (1, 2, 3)]; CZ = -.006
def radios(y): y = np.clip(y, .022, 1.775); return tuple(p(y) for p in _p)
RUMBO = [0, 45, 90, 135, 180, -135, -90, -45]; YA, YB, YC = 1.165, .660, .030
def en_ruedo(g, y): r, f, b = radios(y); s, c = math.sin(gr(g)), math.cos(gr(g)); return v3(float(r) * s, y, CZ + float(f if c > 0 else b) * c)
FALDA = [(en_ruedo(g, YA), en_ruedo(g, YB), en_ruedo(g, YC)) for g in RUMBO]
LA = float(np.linalg.norm(J['hand_l'] - J['lowerarm_l'])); DA = _d; BA = uni(v3(0, 0, -1) - DA * (-DA[2])); OA = uni(np.cross(BA, DA)); OA = OA if OA[0] > 0 else -OA      # el antebrazo: a lo largo, hacia atrás y hacia afuera
MANGA = [J['lowerarm_l'] + DA * q for q in (0, .42, .84)]; LU = float(np.linalg.norm(J['lowerarm_l'] - J['upperarm_l'])); DU = uni(J['lowerarm_l'] - J['upperarm_l']); en_brazo = lambda L, atras, afuera: (J['upperarm_l'] + DU * L if L < LU else J['lowerarm_l'] + DA * (L - LU)) + BA * atras + OA * afuera; AXILA = [en_brazo(q, 0, 0) for q in (0, .30, .60)]
PELO = dict(mata=('Head', [v3(.010, 2.170, -.078), v3(.006, 1.915, -.080), v3(0, 1.640, -.104), v3(0, 1.290, -.096)]), velo=('Head', [v3(-.070, 2.175, .152), v3(-.070, 1.900, .100), v3(-.090, 1.640, .112), v3(-.066, 1.310, .100)]), lado=('Head', [v3(.126, 2.130, .004), v3(.084, 1.890, .000), v3(.138, 1.640, -.072), v3(.100, 1.370, -.088)]))
CADENAS = [('tela', f'tela_falda{i}', 'pelvis', list(q)) for i, q in enumerate(FALDA)] + [('manga', f'tela_manga_{l}', f'lowerarm_{l}', [m(q) for q in MANGA]) for l, m in (('l', v3), ('r', esp))] + [('manga', f'tela_axila_{l}', f'upperarm_{l}', [m(q) for q in AXILA]) for l, m in (('l', v3), ('r', esp))] + [('pelo', f'pelo_{n}', p, q) for n, (p, q) in PELO.items()]
def esqueleto():
    E = cb.Esqueleto(); f = E.pon; a = J
    f('pelvis', None, a['pelvis'], forma=[(v3(-.05, 1.21, -.01), v3(.05, 1.21, -.01), .05)]); f('spine_01', 'pelvis', a['spine_01'], fin=a['spine_02']); f('spine_02', 'spine_01', a['spine_02'], fin=a['spine_03']); f('spine_03', 'spine_02', a['spine_03'], forma=[(a['spine_03'], v3(0, 1.69, .0), .06), (v3(-.08, 1.65, 0), v3(.08, 1.65, 0), .035)])
    f('neck_01', 'spine_03', a['neck_01'], fin=a['neck_02']); f('neck_02', 'neck_01', a['neck_02'], fin=a['neck_03']); f('neck_03', 'neck_02', a['neck_03'], fin=a['Head']); f('Head', 'neck_03', a['Head'], fin=ca((0, .05, 0))); f('quijada', 'Head', ca((0, -.045, .005)), fin=ca((0, -.10, .07)))
    for i in range(5): f(f'lengua_{i + 1}', 'Head' if i == 0 else f'lengua_{i}', LEN[i], fin=LEN[i + 1])
    for l in 'lr':
        m = v3 if l == 'l' else esp; f(f'clavicle_{l}', 'spine_03', a[f'clavicle_{l}'], forma=[(a[f'clavicle_{l}'] + m((.04, 0, 0)), a[f'upperarm_{l}'], .03)]); f(f'upperarm_{l}', f'clavicle_{l}', a[f'upperarm_{l}']); f(f'lowerarm_{l}', f'upperarm_{l}', a[f'lowerarm_{l}']); f(f'hand_{l}', f'lowerarm_{l}', a[f'hand_{l}'], fin=m(fm((0, -.08, 0)))); f(f'dedos_{l}', f'hand_{l}', m(fm((0, -.085, 0))), fin=m(fm((0, -.19, 0))))
        f(f'thigh_{l}', 'pelvis', a[f'thigh_{l}'], fin=a[f'calf_{l}']); f(f'calf_{l}', f'thigh_{l}', a[f'calf_{l}'], fin=a[f'foot_{l}']); f(f'foot_{l}', f'calf_{l}', a[f'foot_{l}'], fin=a[f'ball_{l}']); f(f'ball_{l}', f'foot_{l}', a[f'ball_{l}'], fin=a[f'ball_{l}'] + v3(0, 0, .12))
    for l, s in (('l', 1), ('r', -1)): f(f'parpado_{l}', 'Head', hc((32.5 * s, -4.0, 65.2)), fin=hc((32.5 * s, -4.0, 80)))
    for _, n, padre, P in CADENAS: [f(f'{n}_{i + 1}', padre if i == 0 else f'{n}_{i}', P[i], fin=P[i + 1]) for i in range(len(P) - 1)]
    return E.cerrar()

# ------------------------------------------------------------------ herramientas de la casa
def cuatro(W): i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); return i, w / (w.sum(1, keepdims=True) + 1e-12)
def lofta(C_, RR, U, lados=8, pellizca=None, anillos=None, paso=2, punta=True):
    """Un bulto por anillos con su ancho hacia donde se diga en cada uno. C_: centros, RR: (medio ancho, medio grueso), U: hacia dónde es el ancho. Da V, N, T, T2, anillo (con fracción), ángulo."""
    C_, RR, U = np.asarray(C_, float), np.asarray(RR, float), np.asarray(U, float); m = len(C_); t = uni(np.gradient(C_, axis=0)); U = np.broadcast_to(U, (m, 3)); U = uni(U - t * (U * t).sum(1, keepdims=True)); W = np.cross(t, U); an = np.arange(lados) * PI2 / lados; k = np.ones((m, lados)) if pellizca is None else pellizca(np.linspace(0, 1, m)[:, None], an[None])
    V = C_[:, None] + (np.cos(an)[None] * RR[:, :1] * k)[..., None] * U[:, None] + (np.sin(an)[None] * RR[:, 1:] * k)[..., None] * W[:, None]; V = V.reshape(-1, 3); ix = np.repeat(np.arange(m), lados); A = np.tile(an, m); ce = np.repeat(C_, lados, 0)
    if punta: V = np.concatenate([V, [C_[-1] + t[-1] * RR[-1].mean() * 1.6]]); ix = np.append(ix, m - 1); A = np.append(A, 0); ce = np.concatenate([ce, C_[-1:]])
    def teje(F, K):
        T = [q for a, b in zip(F[:-1], F[1:]) for i, s in enumerate(K) for e in [K[(i + 1) % len(K)]] for q in ((a * lados + s, a * lados + e, b * lados + e), (a * lados + s, b * lados + e, b * lados + s))]
        return np.array(T + ([((m - 1) * lados + s, (m - 1) * lados + K[(i + 1) % len(K)], m * lados) for i, s in enumerate(K)] if punta else []), np.int32)
    T = al._afuera(V, teje(range(m), range(lados)), ce); T2 = al._afuera(V, teje(sorted({0, m - 1} | set(anillos if anillos is not None else range(0, m, 2))), list(range(0, lados, paso))), ce); return V, cb.normales_malla(V, T), T, T2, ix, A
def hoja_(p, d, n, largo, ancho, curva=0.0, filas=(0, .52, 1.0), ala=(.62, 1.0, .74), redonda=.80):
    """El paño de una pluma: tres de ancho, el raquis en el medio un poco levantado y la punta redonda. Da V, N, T, T2, (lado, a lo largo)."""
    d, n = uni(v3(d)), uni(v3(n)); u = uni(np.cross(d, n)); n = np.cross(u, d); red = [[v3(p) + d * largo * (t * (redonda if q and t == filas[-1] else 1)) + n * (curva * largo * t * t + (.13 * ancho if q == 0 else 0)) + u * ancho * w * q for q in (-.5, 0, .5)] for t, w in zip(filas, ala)]; V, N, T, T2, uv = al.jiron(red, [0, len(filas) - 1], [0, 2]); s = 1 if (N @ n).sum() > 0 else -1
    return V, uni(N * s + n * .9), (T if s > 0 else T[:, ::-1].copy()), (T2 if s > 0 else T2[:, ::-1].copy()), uv
def tinta_pluma(pal, uv, rg, sombra=.75, punta=.8):
    t = uv[:, 1]; k = rg.uniform(.92, 1.06); c = capa(tono(len(t), pal[0]), pal[3], sombra * sua(.34, .0, t)); c = capa(c, pal[1], punta * sua(.60, 1.0, t)); return np.clip(np.where((np.abs(uv[:, 0] - .5) < .1)[:, None], capa(c, pal[2], .55), c) * k, 0, 1)

# ------------------------------------------------------------------ el vestido
NP = 13
def pliegues(semilla, n=NP):
    """Dónde cae cada pliegue: el lomo, el medio, lo hondo y el medio. Ninguno es igual a otro. Da los ángulos, lo que sale cada uno (1 el lomo, -1 lo hondo) y cuánto pesa."""
    d = np.random.default_rng(semilla); c = (np.arange(n) + .5 + d.uniform(-.26, .26, n)) / n * PI2 - math.pi; h = d.uniform(.72, 1.30, n); A, F, H = [], [], []
    for k in range(n): a, b = c[k], c[(k + 1) % n] + (PI2 if k == n - 1 else 0); m = d.uniform(.44, .58); A += [a, a + (b - a) * m * .52, a + (b - a) * m, a + (b - a) * (m + (1 - m) * .48)]; F += [1, .30, -1, .30]; H += [h[k], mez(h[k], h[(k + 1) % n], .25), mez(h[k], h[(k + 1) % n], .5), mez(h[k], h[(k + 1) % n], .75)]
    return np.array(A), np.array(F, float), np.array(H)
HONDO_Y = PchipInterpolator([.02, .08, .13, .195, .265, .345, .43, .52, .61, .69, .80, .95, 1.10, 1.25, 1.375, 1.45, 1.60, 1.78], [.040, .041, .042, .041, .037, .031, .0245, .0180, .0135, .0115, .0085, .006, .004, .0035, .0045, .002, .0005, 0])
def tela_en(y, th, f, h, corto=1.0):
    """Un punto del paño: a esa altura, en ese ángulo, en ese lugar del pliegue."""
    y, th, f, h = np.broadcast_arrays(np.asarray(y, float), th, f, h); rx_, rf, rb = radios(y); s, c = np.sin(th), np.cos(th); rz_ = np.where(c > 0, rf, rb); n = uni(np.stack([s / rx_, 0 * s, c / rz_], -1)); x, z = rx_ * s, CZ + rz_ * c; z = z + (c > 0) * .015 * np.exp(-((np.abs(x) - .056) / .036) ** 2 - ((y - 1.560) / .046) ** 2)      # el pecho
    z = z - (c > 0) * .015 * np.exp(-(x / .034) ** 2) * sua(.60, .78, y) * sua(1.14, 1.00, y) + (c < 0) * .010 * np.exp(-(x / .030) ** 2) * sua(.98, 1.05, y) * sua(1.20, 1.12, y)      # pegada, se le mete entre las piernas
    a = HONDO_Y(np.clip(y, .02, 1.78)) * h * corto; return np.stack([x + n[..., 0] * a * f, y + sua(.22, .03, y) * .020 * (f + .6) * h, z + n[..., 2] * a * f], -1)
def pinta_lino(pal, V, th, f, h, d=0, podrido=0.0):
    """Lino viejo mojado: hueso en el lomo de cada pliegue y verde en lo hondo, la raya de barro de años con lo que subió por la tela, y en la orilla se le ve el agua de atrás."""
    y = V[:, 1]; n1, n2 = ru(V, 11, 3, 3 + d), ru(V * [1, .22, 1], 38, 2, 9 + d); k = np.clip((1 - f) / 2, 0, 1); pe = np.interp(y, [.02, .10, .35, .62, .80, 1.05, 1.25, 1.38, 1.50, 1.70], [.46, .56, .68, .70, .62, .50, .52, .62, .44, .26]); k = np.clip(k * pe * (.7 + .3 * h) + .10 * n1 + .08 * n2, 0, 1); fr = np.cos(th) > 0; x = np.abs(V[:, 0])
    k = np.maximum(k, fr * .62 * np.exp(-(V[:, 0] / .026) ** 2) * sua(.60, .78, y) * sua(1.14, 1.02, y)); k = np.maximum(k, fr * .55 * np.exp(-((y - 1.497) / .022) ** 2) * sua(.11, .05, x)); k = np.maximum(k, .42 * np.abs(np.sin(th)) ** 4 * sua(.50, .70, y)); k = np.maximum(k, .60 * np.exp(-((y - 1.372) / .020) ** 2))      # entre las piernas, bajo el pecho, los costados, la cintura
    c = capa(tono(len(V), pal[0]), pal[1], sua(.10, .55, k)); c = capa(c, pal[2], sua(.42, .86, k)); c = capa(c, pal[3], .8 * sua(.84, 1.08, k)); mo = sua(.86, .58, y + .10 * n1 + .07 * n2); c = c * (1 - .07 * mo)[:, None]
    q = y + .060 * n1 + .070 * n2; ba = sua(.330, .215, q); c = capa(c, pal[4], .90 * ba * (1 - .30 * sua(.16, .05, y))); c = capa(c, pal[5], .78 * np.exp(-((q - .268) / .024) ** 2)); c = capa(c, pal[4], .50 * np.exp(-((q - .385) / .018) ** 2) + .34 * np.exp(-((q - .470) / .015) ** 2)); c = capa(c, pal[6], sua(.120, .030, y) * (.20 + .18 * (1 - f) / 2))
    es = sua(.18, .62, ru(np.stack([np.sin(th) * 1.0, y * .10, np.cos(th)], 1), 9.5, 2, 41 + d)) * sua(1.36, 1.15, y) * sua(.20, .42, y); c = capa(c, pal[2], .54 * es); c = capa(c, v3(.40, .42, .28), .34 * sua(.0, .55, ru(V, 8, 3, 57 + d)) * sua(.95, .55, y) * sua(.20, .40, y)); c = capa(c, pal[5], .40 * np.exp(-((q - .318) / .012) ** 2))
    if podrido: c = capa(c, pal[3], podrido * sua(.05, .6, ru(V * [1, .45, 1], 24, 3, 31))); c = capa(c, pal[2], .6 * podrido * sua(.9, .5, y))
    return np.clip(c * (1 + .05 * n2)[:, None], 0, 1), np.stack([mez(.74, .46, mo) + .08 * n1, 0 * y, mez(.22, .50, sua(.5, .05, y)), 0 * y], 1)
def pesos_vestido(E, V, th, dobla=1.0):
    """La espalda hasta la cadera, y de ahí para abajo las ocho cadenas: cada punto entre sus dos rumbos y entre el tramo de arriba y el de abajo."""
    n = len(V); y = V[:, 1]; x = np.abs(V[:, 0]); W = np.zeros((n, len(E))); q = [(1.26, 'pelvis'), (1.38, 'spine_01'), (1.49, 'spine_02'), (1.62, 'spine_03')]; X = [a for a, _ in q]
    for i, (_, b) in enumerate(q): W[:, E[b]] = np.interp(y, X, np.eye(4)[i])
    cl = .65 * sua(.070, .135, x) * sua(1.575, 1.640, y); W *= (1 - cl)[:, None]; W[np.arange(n), np.where(V[:, 0] > 0, E['clavicle_l'], E['clavicle_r'])] += cl; cu = .6 * sua(1.72, 1.775, y); W *= (1 - cu)[:, None]; W[:, E['neck_01']] += cu
    b1, b2 = sua(1.215, .990, y), sua(.765, .520, y) * dobla; W *= (1 - b1)[:, None]; g = (np.degrees(th) % 360) / 45; i0 = np.floor(g).astype(int) % 8; u = sua(0, 1, g - np.floor(g))
    for i, w in ((i0, 1 - u), ((i0 + 1) % 8, u)): W[np.arange(n), [E[f'tela_falda{k}_1'] for k in i]] += b1 * (1 - b2) * w; W[np.arange(n), [E[f'tela_falda{k}_2'] for k in i]] += b1 * b2 * w
    return cuatro(W)
def une(a, b):
    """Los triángulos entre dos filas que dan la vuelta (una puede tener el doble que la otra). a la de arriba."""
    m, n = len(a), len(b); T = []
    for i in range(m):
        j = (i + 1) % m
        if m == n: T += [(a[i], b[i], b[j]), (a[i], b[j], a[j])]
        else: T += [(a[i], b[2 * i], b[2 * i + 1]), (a[i], b[2 * i + 1], a[j]), (a[j], b[2 * i + 1], b[(2 * i + 2) % n])]
    return T
ARRIBA = [1.775, 1.735, 1.695, 1.655, 1.610, 1.555, 1.495, 1.435, 1.375, 1.315, 1.245, 1.165, 1.075, .975, .875, .780]; ABAJO = [.700, .615, .525, .435, .350, .270, .200, .140, .092, .055, .030]
def vestido(E, J_, g, semilla, corto=None):
    """corto: en las otras dos el paño se pudrió y termina en jirones a media pierna."""
    A, F, H = pliegues(semilla); pal = LINO[g]; d = np.random.default_rng(semilla + 50); R_, Y, TH, FF, HH, filas = [], [], [], [], [], []; ab = ABAJO if corto is None else [y for y in ABAJO if y > corto] + [corto]; k0 = 0
    for y in ARRIBA + ab:
        i = np.arange(0, len(A), 2) if y > .74 else np.arange(len(A)); yy = np.full(len(i), y); tu = .10 * sua(1.30, .55, y) * np.sin(3 * A[i] + 1.1) * (y > .3); fin = y == ab[-1]
        if fin and corto is None: yy = yy - 0 * yy
        elif fin: yy = yy + d.uniform(.0, .125, len(i)) * np.where(np.arange(len(i)) % 4 == 2, 1.25, .25) - .05 * (F[i] > .9)
        filas.append(np.arange(k0, k0 + len(i))); k0 += len(i); V = tela_en(np.maximum(yy, .022), A[i] + tu, F[i], H[i], 1.0 if corto is None else .72)
        if fin and corto is None: e = np.stack([np.sin(A[i]), 0 * i, np.cos(A[i])], 1); V = V + e * (.014 * F[i] + d.uniform(-.022, .020, len(i)))[:, None]; V[:, 1] = np.maximum(.010, V[:, 1] - .012)
        R_.append(V); Y.append(yy); TH.append(A[i] + tu); FF.append(F[i]); HH.append(H[i])
    V, th, f, h = np.concatenate(R_), np.concatenate(TH), np.concatenate(FF), np.concatenate(HH); T = np.array([t for a, b in zip(filas[:-1], filas[1:]) for t in une(a, b)], np.int32); N = cb.normales_malla(V, T); q = np.stack([np.sin(th), 0 * th, np.cos(th)], 1)
    if (N * q).sum() < 0: T = T[:, ::-1].copy(); N = -N
    na = len(ARRIBA); ra = [filas[i] for i in (0, 3, 5, 8, 10, 12, 15)]; rb_ = [filas[na + i][::2] for i in range(1, len(ab), 2)] + ([filas[-1][::2]] if len(ab) % 2 else []); T2 = [t for a, b in zip(ra[:-1], ra[1:]) for t in une(a, b)] + une(ra[-1], rb_[0]) + [t for a, b in zip(rb_[:-1], rb_[1:]) for t in une(a, b)]; T2 = np.array(T2, np.int32); nt = np.cross(V[T2[:, 1]] - V[T2[:, 0]], V[T2[:, 2]] - V[T2[:, 0]]); T2 = T2 if (nt * N[T2[:, 0]]).sum() > 0 else T2[:, ::-1].copy()
    c, m = pinta_lino(pal, V, th, f, h, semilla, 0 if corto is None else .46); J_.pone(V, N, T, c, m, 'pelvis', 10, g, T2, 'vestido', 1, pesos_vestido(E, V, th))
    # el forro: oscuro, un dedo por dentro de lo hondo de los pliegues, y cerrado a media pierna: se dé vuelta como se dé vuelta, adentro hay sombra y no un hueco
    i = np.arange(2, len(A), 4); ys = [y for y in (.055, .140, .270, .400) if y > (corto or 0) + .05]; ys = ([corto + .12] if corto else []) + ys; ys = sorted(set(ys)); W_ = np.concatenate([tela_en(np.full(len(i), y), A[i], F[i] * 1.18, H[i]) * [v_, 1, v_] + [0, .006, 0] for y in ys for v_ in [float(np.interp(y, [.05, .15, .40], [.95, .88, .78]))]]); n = len(i); W_ = np.concatenate([W_, [[0, ys[-1] + .06, -.01]]]); th_ = np.concatenate([np.tile(A[i], len(ys)), [0]]); T = [t for a in range(len(ys) - 1) for t in une(np.arange(n) + a * n, np.arange(n) + (a + 1) * n)] + [(len(W_) - 1, (len(ys) - 1) * n + k, (len(ys) - 1) * n + (k + 1) % n) for k in range(n)]; T = np.array(T, np.int32); ce = np.array([0, .9, 0]); nt = np.cross(W_[T[:, 1]] - W_[T[:, 0]], W_[T[:, 2]] - W_[T[:, 0]]); ma_ = (nt * (W_[T].mean(1) - ce)).sum(1) > 0; T[ma_] = T[ma_][:, ::-1]
    HW = pesos_vestido(E, W_, th_); HW[0][-1] = [E['tela_falda0_2'], E['tela_falda2_2'], E['tela_falda4_2'], E['tela_falda6_2']]; HW[1][-1] = .25; J_.pone(W_, cb.normales_malla(W_, T), T, capa(tono(len(W_), C['dentro']), pal[3], .25 * sua(.3, .05, W_[:, 1])), (.95, 0, .05, 0), 'pelvis', 10, g, T[-n:], 'forro', 1, HW)
    return A, F, H
def ruedo_plumas(E, J_, g, A, F, H):
    """El último palmo: plumas anchas que asoman por debajo de la orilla y otras, más cortas, encima de cada lomo."""
    d = np.random.default_rng(11); pal = PLUMA[g]
    for fila, (n, y0, y1, la, an_) in enumerate(((30, .078, .030, .118, .126), (17, .190, .110, .118, .096))):
        for j in range(n):
            a = (j + .5 * fila) / n * PI2 - math.pi + d.normal(0, .025); i = int(np.argmin(np.abs((A - a + math.pi) % PI2 - math.pi))); p, q = (tela_en(y, a, F[i] * .6, H[i]) for y in (y0, y1)); e = uni(v3(math.sin(a), 0, math.cos(a))); p = p + (v3(0, -.012, 0) if fila == 0 else v3(0, .007, 0) + e * .006); t = uni(q - p); nn = uni(np.cross(np.cross(t, e + UP * .3), t)); nn = nn if nn[1] > 0 else -nn; k = d.uniform(.90, 1.14); V, N, T, T2, uv = hoja_(p, t, nn, la * k, an_ * k, -.10, redonda=.74); V[:, 1] = np.maximum(V[:, 1], .007 + .004 * uv[:, 1]); J_.pone(V, N, T, capa(tinta_pluma(pal, uv, d, .45, .35), LINO[g][4] * 1.15, .66 - .10 * fila), (.62, 0, .45, 0), 'pelvis', 10, g, T2 if fila == 0 else T2[:0], 'pluma', 1, pesos_vestido(E, V, np.full(len(V), a)))
# ------------------------------------------------------------------ el chal de plumas, los brazos y las mangas
def manto(a, t):
    """La forma del chal: de la garganta al canto, por encima de los hombros."""
    s, c = math.sin(a), math.cos(a); P0 = v3(.056 * s, 1.752, -.002 + .054 * c); P1 = v3(.185 * s, 1.742 - .030 * abs(c), -.006 + (.098 if c > 0 else .086) * c); P2 = v3(.222 * s, 1.562 - .012 * max(0, c) - .050 * max(0, -c), -.012 + (.128 if c > 0 else .118) * c); return (1 - t) ** 2 * P0 + 2 * t * (1 - t) * P1 + t * t * P2
def chal(E, J_, g, suelto=0.0):
    """Cuatro vueltas de plumas cortas y anchas, montadas como tejas: de lejos son dos hombros redondos."""
    d = np.random.default_rng(17); pal = PLUMA[g]
    for fila, (t0, t1, n, la, an_, sal) in enumerate(((.66, 1.0, 17, .120, .086, .010), (.42, .74, 15, .118, .080, .016), (.19, .50, 12, .108, .070, .021), (.04, .28, 10, .080, .054, .024))):
        for i in range(n):
            a = (i + .5 * (fila % 2)) / n * PI2 + d.normal(0, .05); p, q = manto(a, t0), manto(a, t1); e = v3(math.sin(a), 0, math.cos(a)); t = uni(q - p + e * (.030 * suelto + d.normal(0, .010)) + d.normal(0, .010 + .03 * suelto, 3)); nn = uni(np.cross(np.cross(t, e + UP * .6), t)); nn = nn if nn @ (e + UP * .6) > 0 else -nn; k = d.uniform(.90, 1.14) * (1 + .22 * suelto); V, N, T, T2, uv = hoja_(p + nn * sal, t, nn, la * k, an_ * (1 - .22 * suelto), .03 + .10 * suelto); x = np.abs(V[:, 0]); W = np.zeros((len(V), len(E))); br = .55 * sua(.150, .225, x) * sua(1.72, 1.62, V[:, 1]); cl = .70 * sua(.060, .130, x); l = 'l' if p[0] > 0 else 'r'; W[:, E[f'upperarm_{l}']] = br; W[:, E[f'clavicle_{l}']] = (1 - br) * cl; W[:, E['spine_03']] = (1 - br) * (1 - cl)
            J_.pone(V, N, T, tinta_pluma(pal, uv, d, .85, .75), (.66, 0, .30, 0), 'spine_03', 10, g, T2, 'pluma', 1, cuatro(W))
    for i in range(11): a = (i + .25) / 11 * PI2 + d.normal(0, .05); e = v3(math.sin(a), 0, math.cos(a)); V, N, T, T2, uv = hoja_(v3(.050 * e[0], 1.728, -.002 + .050 * e[2]), e * .42 + UP + d.normal(0, .06, 3), e - UP * .3, .118 * d.uniform(.85, 1.15), .050, .10); J_.pone(V, N, T, tinta_pluma(pal, uv, d, .9, .5), (.66, 0, .30, 0), 'neck_01', 10, g, T2, 'pluma', 1, (np.tile([E['spine_03'], E['neck_01'], 0, 0], (len(V), 1)), np.tile([.6, .4, 0, 0], (len(V), 1))))      # el cuello del chal, parado: le tapa media garganta
def brazo(E, J_, g):
    """La manga ceñida: el hombro, el codo y la muñeca, flacos."""
    pal = LINO[g]; P = [(.088, 1.664, -.006), (.150, 1.652, -.010), (.188, 1.560, -.016), (.236, 1.430, -.026), (.272, 1.332, -.036), (.290, 1.255, -.022), (.322, 1.105, .012), (.350, .978, .044)]; R_ = [(.040, .040), (.043, .042), (.035, .037), (.0285, .030), (.0285, .031), (.0285, .0295), (.0245, .0235), (.0200, .0165)]; w = [(0, 1, 0, 0), (.35, .65, 0, 0), (1, 0, 0, 0), (1, 0, 0, 0), (.5, 0, .5, 0), (.08, 0, .92, 0), (0, 0, 1, 0), (0, 0, .75, .25)]
    for l, m in (('l', v3), ('r', esp)):
        V, N, T, T2, ix, an_ = lofta([m(p) for p in P], R_, m((1, 0, .1)), 8, None, [0, 2, 4, 7], 2, False); k = .30 + .30 * ru(V * [1, .5, 1], 30, 2, 5) + .45 * np.exp(-((V[:, 1] - 1.335) / .030) ** 2) * (N[:, 2] > 0) + .35 * sua(.3, -.6, N[:, 0] * (1 if l == 'l' else -1)); c = capa(tono(len(V), pal[0]), pal[1], sua(.15, .6, k)); c = capa(c, pal[2], .8 * sua(.5, 1.0, k)); H = np.array([[E[f'upperarm_{l}'], E[f'clavicle_{l}'], E[f'lowerarm_{l}'], E[f'hand_{l}']]]).repeat(len(V), 0); J_.pone(V, N, T, c, (.60, 0, .28, 0), f'upperarm_{l}', 2 if l == 'l' else 4, g, T2, 'brazo', 0, (H, np.array(w, float)[ix]))
def pesos_ala(E, l, alto, x, cae):
    """Un hilo que nace a `x` del codo (o del hombro, si es del brazo de arriba) y cuelga `cae`: con el brazo caído va todo a lo largo del brazo, plegado, y con el brazo en cruz cae derecho. Las dos cosas salen del mismo peso."""
    x, cae = np.asarray(x, float), np.asarray(cae, float); L = np.maximum(x + cae, 1e-4); w = np.clip(cae / L, 0, 1); b = sua(.22, .42, L) if alto else sua(.30, .58, L); n = 'axila' if alto else 'manga'; return np.tile([E[f'upperarm_{l}' if alto else f'lowerarm_{l}'], E[f'tela_{n}_{l}_1'], E[f'tela_{n}_{l}_2'], 0], (len(L), 1)), np.stack([1 - w, w * (1 - b), w * b, 0 * w], 1)
def manga(E, J_, g, largo=1.0, rota=0.0):
    """La manga ancha: un paño doblado que cuelga del brazo entero. Con el brazo caído es una manga que termina en punta debajo de la mano. Abierto es un ala: el paño hace de cobertera y de abajo le salen las plumas, las de la muñeca más largas y abiertas."""
    d = np.random.default_rng(23 + g); pal, pl = LINO[g], PLUMA[g]; piezas = []
    def pano(alto, X, ny, cae, nl):
        W_, xy, K_ = [], [], []; nx = len(X); ro = rota * d.uniform(0, .5, nx)
        for lado in (1, -1)[:nl]:
            for i in (range(nx) if lado > 0 else range(nx - 1, -1, -1)):
                x = X[i]; f = 0 if alto else 1 - x / LA
                for j in range(ny): t = j / (ny - 1); y = cae(x) * t * (1 - ro[i]); W_.append(en_brazo(x + y + (0 if alto else LU), .012 + .018 * sua(0, .3, t) + f * .080 * sua(0, .55, t) * (1 - .25 * t), lado * (.0225 * (1 - .35 * sua(0, .25, t)) + .008 * t + .006 * (-1) ** i * sua(.1, .5, t)) * (1 if nl > 1 else .3))); xy.append((x, y)); K_.append((1 if lado > 0 else 0, t, (-1) ** i))
        W_, xy, K_ = np.array(W_), np.array(xy), np.array(K_, float); nc = nl * nx; te = lambda a, b: np.array([q for i, k in zip(a[:-1], a[1:]) for j, u in zip(b[:-1], b[1:]) for q in ((i * ny + j, i * ny + u, k * ny + u), (i * ny + j, k * ny + u, k * ny + j))], np.int32); T = te(range(nc), range(ny)); T2 = te(sorted({0, nx // 2, nx - 1} | ({nx, nx + nx // 2, nc - 1} if nl > 1 else set())), [0, ny // 2, ny - 1]); q = np.repeat(np.r_[np.ones(nx * ny), -np.ones((nl - 1) * nx * ny)][:, None], 3, 1) * OA; N = cb.normales_malla(W_, T); s = 1 if (N * q).sum() > 0 else -1; k = .18 + .30 * (1 - K_[:, 2]) / 2 * sua(0, .4, K_[:, 1]) + .30 * (1 - K_[:, 0]) + .16 * ru(W_, 26, 2, 4); c = capa(tono(len(W_), pal[0]), pal[1], sua(.12, .55, k)); c = capa(c, pal[2], .85 * sua(.45, .95, k)); c = capa(c, pal[4], .25 * sua(.80, 1.0, K_[:, 1] + .06 * ru(W_, 30, 2, 6))); piezas.append(('manga', alto, W_, uni(N * s), T if s > 0 else T[:, ::-1].copy(), T2 if s > 0 else T2[:, ::-1].copy(), c, xy[:, 0], xy[:, 1]))
    pano(False, np.linspace(LA + .004, .012, 6), 6, lambda x: (.215 + .070 * sua(0, 1, x / LA)) * largo, 2); pano(True, np.linspace(LU + .004, .060, 5), 5, lambda x: mez(.120, .215, sua(0, 1, x / LU)) * largo, 1)
    for alto, n in ((False, 9), (True, 6)):      # las plumas: nacen debajo del paño
        for i in range(n):
            u = i / (n - 1); x = mez(.020, LA - .004, u) if not alto else mez(.085, LU - .010, u); la = (mez(.330, .440, u) if not alto else mez(.190, .320, u)) * d.uniform(.95, 1.06); an_ = .072 if not alto else .066; ab = gr(mez(1, 21, u ** 1.5) if not alto else mez(-6, 1, u)); f = 0 if alto else 1 - x / LA; ys = np.array([.06, .42, .78, 1.0]) * la; wi = np.array([.35, .85, 1.0, .58]) * an_; P, xx, yy = [], [], []
            for k, (y, w) in enumerate(zip(ys, wi)):
                for q in (-.5, 0, .5): y_ = y - (.030 if k == 3 and q else 0); a_ = x + y_ * math.sin(ab) + q * w * .92; c_ = y_ * math.cos(ab); P.append(en_brazo(a_ + c_ + (0 if alto else LU), .030 + f * .078 * sua(0, .55, y / la) * (1 - .25 * y / la) + q * w * .55, .0035 * ((i % 3) - 1) + (.004 if q == 0 else 0))); xx.append(a_); yy.append(c_)
            F_ = np.array([q for a in range(3) for b in range(2) for q in ((a * 3 + b, a * 3 + b + 1, a * 3 + b + 4), (a * 3 + b, a * 3 + b + 4, a * 3 + b + 3))], np.int32); piezas.append(('ala', alto, np.array(P), np.tile(OA, (12, 1)), F_, np.array([(0, 2, 11), (0, 11, 9)], np.int32), tinta_pluma(pl, np.stack([np.tile([0, .5, 1], 4), np.repeat(ys / la, 3)], 1), d, .9, .7), np.array(xx), np.array(yy)))
    for l, mm in (('l', np.ones(3)), ('r', np.array([-1, 1, 1.]))):
        for nm, alto, V, N, T, T2, c, x, y in piezas: J_.pone(V * mm, N * mm, T if l == 'l' else T[:, ::-1].copy(), c, (.62, 0, .42, 0), f'lowerarm_{l}', (2 if alto else 3) + (0 if l == 'l' else 2), g, T2 if l == 'l' else T2[:, ::-1].copy(), nm, 1, pesos_ala(E, l, alto, x, y))
# ------------------------------------------------------------------ lo de siempre: el cuello, las manos, las patas
def pinta_piel(V, N, d=0): n1, n2 = ru(V, 14, 3, 1 + d), ru(V, 46, 2, 7 + d); return np.clip(capa(tono(len(V), C['piel']), C['piel2'], .55 * sua(.0, .5, n1)) * (1 + .04 * n2)[:, None], 0, 1)
def cuello(E, J_):
    P = cb.curva(np.array([(0, 1.640, -.012), (0, 1.72, .002), (0, 1.80, .046), (0, 1.865, .066), (0, 1.93, .060), (0, 2.00, .034), (0, 2.07, .030), (.004, 2.135, .046)]), 14); y = P[:, 1]; r = np.interp(y, [1.64, 1.72, 1.80, 1.93, 2.05, 2.135], [.052, .044, .0385, .0350, .0365, .046]); V, N, T, T2, ix, an_ = lofta(P, np.stack([r, r * 1.04], 1), (1, 0, 0), 9, None, [0, 3, 6, 9, 13], 2, False); W = np.zeros((len(V), len(E))); X = [1.66, 1.79, 1.93, 2.06, 2.13]
    for i, b in enumerate(('spine_03', 'neck_01', 'neck_02', 'neck_03', 'Head')): W[:, E[b]] = np.interp(y[ix], X, np.eye(5)[i])
    c = pinta_piel(V, N); z = N[:, 2]; te = np.exp(-((np.abs(N[:, 0]) - .42) / .16) ** 2) * (z > 0); c = capa(c, C['piel3'], .30 + .30 * sua(1.98, 2.08, V[:, 1]) + .22 * sua(1.84, 1.74, V[:, 1]) + .25 * sua(.1, -.6, z)); c = capa(c, C['piel'], .30 * te) * .46; J_.pone(V, N, T, c, (.66, 0, .15, 0), 'neck_01', 0, 0, T2, 'cuello', 0, cuatro(W))      # al 40 % de la luz de la cara
def manos(E, J_):
    """Cinco dedos largos y juntos, el índice un poco adelante: una mano que llama, no un abanico."""
    hw = lambda l, X: (lambda u: (np.tile([E[f'hand_{l}'], E[f'lowerarm_{l}'], E[f'dedos_{l}'], 0], (len(X), 1)), np.stack([(1 - sua(.0, -.03, u)) * (1 - sua(.075, .11, u)), sua(.0, -.03, u), sua(.075, .11, u) * (1 - sua(.0, -.03, u)), 0 * u], 1)))(-((X - J['hand_l']) @ RM)[:, 1]); L = []
    V, N, T, T2, ix, _ = lofta([fm(p) for p in ((0, .060, 0), (0, .010, 0), (-.001, -.030, .002), (-.002, -.068, .001), (-.004, -.096, 0))], [(.0160, .0150), (.0165, .0135), (.0270, .0130), (.0305, .0125), (.0270, .0095)], RM[2], 8, None, [0, 2, 4], 2, True); L.append((V, N, T, T2, 0 * ix, None))
    for z, la, sep, cu in ((.0215, .136, .055, (5, 13, 20)), (.0072, .152, .012, (9, 21, 31)), (-.0072, .141, -.018, (12, 27, 40)), (-.0205, .110, -.070, (10, 24, 36))):
        p = v3(-.003, -.088, z); P = [p]; [P.append(P[-1] + uni(v3(-math.sin(gr(a)), -math.cos(gr(a)), sep)) * la * k) for a, k in zip(cu, (.44, .30, .26))]; P.append(P[-1] + uni(v3(-math.sin(gr(cu[2] + 6)), -math.cos(gr(cu[2] + 6)), sep)) * .030); V, N, T, T2, ix, _ = lofta([fm(q) for q in P], [(.0086,) * 2, (.0084,) * 2, (.0074,) * 2, (.0062,) * 2, (.0026,) * 2], RM[2], 4, None, [0, 2, 4], 2, True); L.append((V, N, T, T2, ix, None))
    P = [v3(-.004, -.026, .022), v3(-.012, -.060, .046), v3(-.020, -.096, .054), v3(-.026, -.122, .054), v3(-.032, -.146, .052)]; V, N, T, T2, ix, _ = lofta([fm(q) for q in P], [(.0105,) * 2, (.0092,) * 2, (.0076,) * 2, (.0060,) * 2, (.0026,) * 2], RM[0], 4, None, [0, 2, 4], 2, True); L.append((V, N, T, T2, ix, 1))
    for k, (V, N, T, T2, ix, pu) in enumerate(L):
        c = pinta_piel(V, N, 3); u = -((V - J['hand_l']) @ RM)[:, 1]; c = capa(c, C['piel3'], .30 * sua(.05, .0, u) + .28 * (k > 0) * (ix == 1)); c = np.where((k > 0) & (ix >= 4), 1, 0)[:, None] * C['una'] + np.where((k > 0) & (ix >= 4), 0, 1)[:, None] * c
        H, W = hw('l', V); (None if pu is None else H.__setitem__((slice(None), 2), E['hand_l'])); J_.pone(V, N, T, c, (.46, 0, .25, 0), 'hand_l', 3, 0, T2, 'mano', 0, (H, W)); H, W = hw('r', V); (None if pu is None else H.__setitem__((slice(None), 2), E['hand_r'])); J_.pone(V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy(), c, (.46, 0, .25, 0), 'hand_r', 5, 0, T2[:, ::-1].copy(), 'mano', 0, (H, W))
def patas(E, J_):
    """De la rodilla para abajo es de garza. A ella no se le ven: las tapa el ruedo. Cuando cae, sí."""
    P = [(.0980, .370, -.009), (.0988, .290, -.026), (.100, .180, -.049), (.101, .146, -.053), (.103, .085, -.012), (.105, .026, .036)]; r = [.0165, .0155, .0150, .0215, .0150, .0185]; W = np.array([(1, 0, 0), (1, 0, 0), (1, 0, 0), (.4, .6, 0), (0, 1, 0), (0, .5, .5)], float)
    for l, m in (('l', v3), ('r', esp)):
        V, N, T, T2, ix, _ = lofta([m(p) for p in P], [(q, q) for q in r], (1, 0, 0), 6, None, [0, 2, 3, 5], 2, True); esc = lambda V: capa(capa(tono(len(V), C['pata']), C['pata2'], .8 * sua(-.1, .4, ru(V, 22, 2, 3))), C['pata3'], .5 * sua(.3, .9, np.sin(V[:, 1] * 130))); H = np.array([[E[f'calf_{l}'], E[f'foot_{l}'], E[f'ball_{l}'], 0]]).repeat(len(V), 0); J_.pone(V, N, T, esc(V), (.44, 0, .05, 0), f'calf_{l}', 7 if l == 'l' else 9, 0, T2, 'pata', 0, (H, np.c_[W[ix], 0 * ix]))
        for g, le in ((-26, .150), (4, .180), (34, .140), (176, .090)): q = v3(math.sin(gr(g)), 0, math.cos(gr(g))); V, N, T, T2, ix, _ = lofta([m(v3(.105, h, .038) + q * le * k) for k, h in ((0, .024), (.45, .021), (.86, .012), (1.14, .004))], [(.0135,) * 2, (.0115,) * 2, (.0095,) * 2, (.0035,) * 2], UP, 5, None, [0, 2, 3], 2, True); J_.pone(V, N, T, capa(esc(V), C['una'], sua(1.5, 2.6, ix)), (.42, 0, .05, 0), f'ball_{l}', 7 if l == 'l' else 9, 0, T2, 'dedo', 0)
# ------------------------------------------------------------------ la cara: la de una muchacha, hecha como la de la gente que habla (gente_rostro.py), y la boca de otro
class Hecho:
    def __init__(s, V, N, T): s.q = V, N, T
    def cocer(s, h): return s.q
def rostro_q():
    import gente_rostro as RS
    from scipy.ndimage import map_coordinates
    q = RS.completa(dict(sexo=1.0, yn=-47.5, yb=-68, yc=-108.5, ancho=.915, quijada=.88, menton=.84, pomulo=3.2, hueco=2.0, cachete=-.6, frente=1.5, ceno=-1.0, hundido=1.6, arruga=.02, bolsa=.10, surco=.05, oreja=.80, asim=(.5, 0), ojos=dict(alto=4.4, bajo=4.4, sube=.8, baja=-2.8, pico=.3, pega=5.0, carga=.5, globo=14.8), nariz=dict(sale=19.5, puente=2.4, giba=.5, grueso=.72, punta=5.4, aleta=12.6, cae=.5), boca=dict(medio=13, arriba=.25, abajo=.25, baja=.4))); RS.arma(q)
    q['Zx'] = lambda x, y: map_coordinates(q['F'], [(np.atleast_1d(y) + 130.0) / RS.PASO, (np.atleast_1d(x) + 76.0) / RS.PASO], order=1, mode='nearest'); return RS, q
def cabeza(E, J_):
    from skimage.measure import marching_cubes
    from comun_cuerpos import hondo
    RS, q = rostro_q(); pa = 2.2; lo, hi = np.array([-84., -124, -112]), np.array([84., 124, 112]); G = [np.arange(a, b, pa) for a, b in zip(lo, hi)]; X = np.stack(np.meshgrid(*G, indexing='ij'), -1).reshape(-1, 3); F = np.concatenate([q['en'](X[i:i + 400000]) for i in range(0, len(X), 400000)]).reshape([len(g) for g in G]); V, T, _, _ = marching_cubes(F, 0.0); V = V * pa + lo; ee = np.eye(3) * .9; nor = lambda P: uni(np.stack([q['en'](P + ee[j]) - q['en'](P - ee[j]) for j in range(3)], 1))
    for _ in range(2): N = nor(V); V = V - N * np.clip(q['en'](V), -pa, pa)[:, None] * .85
    N = nor(V); t = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1].copy() if ((t * N[T[:, 0]]).sum(1) < 0).mean() > .5 else T; fuera = (V[:, 2] < -22) & (V[:, 1] > -70) | (V[:, 1] > 74); T = T[~fuera[T].all(1)]; us = np.unique(T); ix = np.full(len(V), -1); ix[us] = np.arange(len(us)); V, N, T = V[us], N[us], ix[T].astype(np.int32)
    hu = hondo(V, N, T, 3); x, y, z = V.T; ax = np.abs(x); au, ab, gl = RS.arcos(q, V); g = lambda cx, cy, rx_, ry_: np.exp(-((ax - cx) / rx_) ** 2 - ((y - cy) / ry_) ** 2)
    def cara(Vm, Nm, hon):
        K, M = RS.pinta(q, V, N, hu, C['piel'], 7, False, rubor=.18, rojo=v3(.52, .40, .40), ojera=1.3, kohl=.55, lagrima=0.0, cuello=.62, ceja=dict(col=C['pelo'], g=.62, alza=.5, arco=1.1, ceno=-.3, cae=.3)); K = np.clip(np.asarray(K, float), 0, 1); ra = np.exp(-(au / 2.1) ** 2) * (z > 55) * (ab < 3); K = capa(K, C['pelo'], .92 * ra); K = capa(K, C['piel3'], .62 * g(32, 1, 21, 13) * (z > 40) * (1 - ra)); K = capa(K, C['piel2'], .55 * g(44, -42, 16, 22) * (z > 10)); K = capa(K, C['piel3'], .50 * g(9.5, -14, 5, 22) * (z > 60)); K = capa(K, C['piel3'], .45 * sua(60, 74, ax)); K = capa(K, C['piel'] * 1.10, .60 * np.exp(-((ax - 34) / 15) ** 2 - ((y + 32) / 13) ** 2) * (z > 30)); u_, v_ = en_boca(V); dp = np.hypot(u_ / 45, v_ / 27) + .07 * ru(V, .09, 2, 8); pa_ = sua(1.05, .97, dp) * (z > 25); K = capa(K, mez(C['ajena'], C['ajena2'], np.clip(.25 + .5 * ru(V, .12, 2, 4), 0, .7)[:, None]), .92 * pa_); K = capa(K, C['ajena2'] * .55, .80 * np.exp(-((dp - 1.0) / .075) ** 2) * (z > 25)); K = capa(K, C['labio'] * .6, .75 * pa_ * sua(13, 4, np.abs(v_ - raja(u_))) * sua(42, 30, np.abs(u_))); K = capa(K, C['pelo'], .9 * sua(58, 70, y - .25 * np.maximum(0, 60 - z)) + .85 * sua(4, -18, z) * (y > -40)); return K, (.48, 0, .22, 0)
    fino = (.35 + (z > 30) * (1 + 3.4 * g(32.5, -4, 18.5, 10) + 1.8 * g(0, -38, 16, 20) + 2.2 * np.exp(-((x - MO[0]) / 46) ** 2 - ((y - MO[1]) / 26) ** 2) + .8 * g(34, 16, 26, 8)))
    def HW(X, F_=None):
        P = hm(X); x, y, z = P.T; a_, b_, gl_ = RS.arcos(q, P); W = np.zeros((len(X), len(E))); r = q['ojos']['globo']; dx = np.abs(x) - 32.5; w = sua(r + 4.8, r + 2.6, gl_) * sua(-1.1, -.1, a_) * sua(q['ojos']['pega'] + 4.5, q['ojos']['pega'] - 1.0, a_) * np.clip(1 - (np.abs(dx) / 17.5) ** 5, 0, 1) * (y > -9) * (z > 62); nu = sua(-70, -105, y) * sua(40, 10, z) * .5; u_, v_ = en_boca(P); qj = sua(1.0, -3.0, v_ - raja(np.clip(u_, -45, 45))) * sua(95, 60, np.abs(u_)) * sua(5, 40, z); nu = nu * (1 - qj); W[:, E['quijada']] = (1 - w) * (1 - nu) * qj; W[:, E['Head']] = (1 - w) * (1 - nu) * (1 - qj); W[:, E['neck_03']] = (1 - w) * nu; W[np.arange(len(X)), np.where(x > 0, E['parpado_l'], E['parpado_r'])] += w; return cuatro(W)
    p = J_.blando(Hecho(hc(V), (RC @ N.T).T, T), 500, cara, 0, lambda _: fino, HW, parte=1, nombre='cabeza'); al.ligera(p, 200, 1 + 1.4 * (hm(p.V)[:, 2] > 40))
    for s in (1, -1):      # los ojos: apagados, grandes, con una sola luz. Los cierra el párpado
        R_ = [(0, '#050606'), (3.6, '#070909'), (6.2, '#2c3331'), (7.2, '#151a19'), (12.8, '#9aa198')]; n = 8; r = q['ojos']['globo'] - .25; P, K = [], []
        for k, (a, c_) in enumerate(R_): [(P.append(v3(a * math.cos(b), a * math.sin(b) - .6 * (a < 8), math.sqrt(r * r - a * a))), K.append(hexa(c_))) for b in (np.arange(n if k else 1) * PI2 / max(1, n))]
        P = np.array(P); T = np.array([(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [t for k in range(3) for i in range(n) for a, b in [(1 + k * n + i, 1 + k * n + (i + 1) % n)] for t in ((a, a + n, b + n), (a, b + n, b))], np.int32); X = hc(P + [32.5 * s, -4.0, 65.2]); J_.pone(X, uni((RC @ P.T).T), T, np.array(K), (.10, 0, .1, 0), 'Head', 1, 0, T[:n], 'ojo'); b = r + .5; c0 = v3(-3.4, 4.2, 0); c0[2] = math.sqrt(b * b - 29); G_ = np.array([c0 + v3(a, e_, 0) for a, e_ in ((-1.5, -1.5), (1.5, -1.5), (1.5, 1.5), (-1.5, 1.5))]); J_.pone(hc(G_ + [32.5 * s, -4.0, 65.2]), np.tile(RC[:, 2], (4, 1)), np.array([(0, 1, 2), (0, 2, 3)], np.int32), hexa('#dfe6e0'), (.2, 0, 0, .22), 'Head', 1, 0, None, 'ojo')
    return q
LX = (.004, -.018); MO = v3(12, -74, 0); GM = gr(19)
def en_boca(P): d = np.asarray(P, float)[:, :2] - MO[:2]; c, s_ = math.cos(GM), math.sin(GM); return d[:, 0] * c + d[:, 1] * s_, -d[:, 0] * s_ + d[:, 1] * c
raja = lambda u: -2.0 + .0035 * np.asarray(u, float) ** 2 + 1.1 * np.sin(np.asarray(u, float) * .17 + .6)      # por dónde va la raya, a lo largo de la boca
def boca_ajena(E, J_, q):
    """La que le cosió: más grande que la suya, de otra piel, corrida y subida hacia un lado. De lejos es la raya oscura que no está donde tendría que estar."""
    def piel(u, v, sale):
        u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); c, s_ = math.cos(GM), math.sin(GM); x, y = MO[0] + u * c - v * s_, MO[1] + u * s_ + v * c; a, b = np.full(x.shape, 20.0), np.full(x.shape, 130.0)
        for _ in range(22): m = (a + b) / 2; ad = q['en'](np.stack([x, y, m], -1).reshape(-1, 3)).reshape(x.shape) < 0; a, b = np.where(ad, m, a), np.where(ad, b, m)
        P = np.stack([x, y, a], -1); e = .9; g = np.stack([q['en']((P + d).reshape(-1, 3)).reshape(x.shape) - q['en']((P - d).reshape(-1, 3)).reshape(x.shape) for d in np.eye(3) * e], -1); return P + uni(g) * np.broadcast_to(np.asarray(sale, float), x.shape)[..., None], uni(g)
    u = np.linspace(-38, 38, 9); pr = np.sqrt(np.maximum(0, 1 - (u / 39.5) ** 2)); vs = raja(u)
    for nm, filas, hueso, col in (('sube', [(vs + 9.6 * pr + .4, .3), (vs + 5.2 * pr + .2, 3.0), (vs + .7 * pr, 1.3)], 'Head', [.35, .9, .7]), ('baja', [(vs - .7 * pr, 1.3), (vs - 6.0 * pr - .2, 3.5), (vs - 11.6 * pr - .4, .3)], 'quijada', [.7, 1.0, .35])):
        Q_ = [piel(u, v, z * (.35 + .65 * pr)) for v, z in filas]; red = np.array([hc(p.reshape(-1, 3)) for p, _ in Q_]); V, N, T, T2, uv = al.jiron(red, [0, 2], [0, 4, 8]); n_ = (RC @ np.concatenate([g for _, g in Q_]).T).T; s_ = 1 if (N * n_).sum() > 0 else -1; c = tono(len(V), C['labio']) * np.repeat(col, 9)[:, None] * (1 + .22 * ru(V, 90, 2, 5))[:, None] + C['ajena'] * np.repeat([.45, 0, 0] if nm == 'sube' else [0, 0, .45], 9)[:, None]; J_.pone(V, uni(N * s_ + n_), T if s_ > 0 else T[:, ::-1].copy(), np.clip(c, 0, 1), (.42, 0, .12, 0), hueso, 1, 0, T2 if s_ > 0 else T2[:, ::-1].copy(), 'labio')
    for an_, sal, lejos in ((1.0, 1.9, False), (3.1, 4.6, True)): (pa, ga_), (pb_, gb) = piel(u, vs + (1.7 * pr + .5) * an_, sal), piel(u, vs - (1.9 * pr + .5) * an_, sal); red = np.array([hc(pa), hc(pb_)]); V, N, T, T2, uv = al.jiron(red, [0, 1], [0, 4, 8]); s_ = 1 if (N @ RC[:, 2]).sum() > 0 else -1; i = np.repeat([E['Head'], E['quijada']], 9); q_ = J_.pone(V, N * s_, T if s_ > 0 else T[:, ::-1].copy(), C['negra'], (.85, 0, 0, 0), 'Head', 1, 0, T[:0], 'raya', 0, (np.stack([i, 0 * i, 0 * i, 0 * i], 1), np.tile([1.0, 0, 0, 0], (18, 1)))); (al.solo_lejos(q_) if lejos else None)
    hilos = [((math.cos(a) * 45 * .86, math.sin(a) * 27 * .84), (math.cos(a) * 45 * 1.15, math.sin(a) * 27 * 1.20)) for a in np.linspace(0, PI2, 14)[:-1] + .2] + [((x_, float(raja(x_)) + 9), (x_ + 1.5, float(raja(x_)) - 10.5)) for x_ in (-24, 23)]
    for A, B_ in hilos: (P0, _), (P1, _), (P2, _) = (piel(np.array([mez(A[0], B_[0], k)]), np.array([mez(A[1], B_[1], k)]), z) for k, z in ((0, .2), (.5, 3.4), (1, .2))); V, N, T, T2, _, _ = al.manga(hc(np.concatenate([P0, P1, P2])), [.0012, .0015, .0012], 3, None, [0, 2], 1); w = (hc(P0)[0] - V) @ uni(hc(P0)[0] - hc(P2)[0]) / np.linalg.norm(hc(P0)[0] - hc(P2)[0]); cr = abs(A[0] - B_[0]) < 2; w = np.clip(w, 0, 1) if cr else np.full(len(V), 1.0 if (A[1] + B_[1]) / 2 < float(raja(A[0])) else 0.0); J_.pone(V, N, T, C['hilo'], (.7, 0, 0, 0), 'Head', 1, 0, T2[:0], 'hilo', 0, (np.tile([E['Head'], E['quijada'], 0, 0], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1)))
    P = cb.curva(np.array(LEN), 11) + v3(0, LX[0], LX[1]); V, N, T, T2, ix, _ = al.manga(P, [(.0150 * (1.25 - .75 * i / 10), .0075 * (1.2 - .6 * i / 10)) for i in range(11)], 6, v3(1, 0, 0), [0, 2, 4, 6, 8, 10], 2, 1.2); f = ix / 10 * 5; i0 = np.clip(np.floor(f - .5), 0, 4).astype(int); w = np.clip(f - .5 - i0, 0, 1); i1 = np.minimum(i0 + 1, 4); lb = np.array([E[f'lengua_{i + 1}'] for i in range(5)]); J_.pone(V, N, T, lambda V, N: capa(tono(len(V), C['lengua']), C['lengua2'], sua(.5, 1.0, ix / 10)), (.24, 0, .3, 0), 'lengua_1', 1, 0, T2, 'lengua', 0, (np.stack([lb[i0], lb[i1], 0 * i0, 0 * i0], 1), np.stack([1 - w, w, 0 * w, 0 * w], 1)))
# ------------------------------------------------------------------ el pelo: negro, mojado, pesado
def tinta_pelo(V, ix, A, d=0, n=5): k = np.cos(n * A + 1.3 * np.sin(ix * .7 + d)); m = ru(V * [1, .10, 1], 52, 2, 3 + d); c = capa(tono(len(V), C['pelo']), C['pelo2'], .80 * sua(.25, 1.1, .7 * k + .9 * m)); return capa(c, C['pelo3'], .9 * sua(.0, -.95, k + .4 * m))
def pesos_pelo(E, n, P, V, sube=.0):
    """A lo largo de su cadena: la raíz con la cabeza y de ahí cada tramo."""
    S_ = np.array(P); y = V[:, 1]; X = [S_[0][1] + .075 + sube, S_[0][1] - .045, (S_[1][1] + S_[2][1]) / 2, S_[2][1] - .12]; W = np.zeros((len(V), len(E)))
    for i, b in enumerate(('Head', f'pelo_{n}_1', f'pelo_{n}_2', f'pelo_{n}_3')): W[:, E[b]] = np.interp(-y, [-a for a in X], np.eye(4)[i])
    return cuatro(W)
CEN = v3(0, 22, -12)      # el medio del cráneo, en milímetros
def en_craneo(q, D, sube=9.0):
    """Dónde sale del cráneo cada rumbo, `sube` milímetros por encima."""
    D = uni(np.atleast_2d(np.asarray(D, float))); a, b = np.full(len(D), 20.0), np.full(len(D), 150.0)
    for _ in range(22): m = (a + b) / 2; ad = q['en'](CEN + D * m[:, None]) < 0; a, b = np.where(ad, m, a), np.where(ad, b, m)
    return CEN + D * (a + sube)[:, None]
RAYA = lambda z: uni(v3(11 - .10 * z, 96 - .0022 * (z + 5) ** 2, z) - CEN)      # por dónde va la raya: corrida a su izquierda
def casco(E, J_, q, grupo):
    """El pelo pegado al cráneo, debajo de las mechas: oscuro, sin nada que brille."""
    V, N, T = cb.esfera(10, 18); Q = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); X = en_craneo(q, Q, 5.5); x, y = X[:, 0], X[:, 1]; cara_ = np.where(x > -22, (Q[:, 2] > .28) & (y < 66 - .004 * x ** 2) & (x < 62) | (Q[:, 2] > .46) & (y < 40), (Q[:, 2] > .66) & (y < 46)) | (y < -74); T = T[~cara_[T].any(1)]; W_ = hc(X); N = (RC @ Q.T).T; J_.pone(W_, N, T, capa(tono(len(X), C['pelo3']), C['pelo'], .6), (.72, 0, .05, 0), 'Head', 1, grupo, cb.colapsa(W_, N, T, 44), 'pelo')
def melena(E, J_, q, g, largo=1.0, ralo=0.0):
    """La mata de la espalda, el velo que le cruza la cara y el lado que se le va detrás del hombro. Cada una es un alma oscura con sus mechas encima: nacen de la raya, siguen el cráneo, se montan y gotean en puntas distintas."""
    d = np.random.default_rng(31 + g); corta = lambda p: v3(p) if p[1] > 1.90 else v3(p[0], 1.90 - (1.90 - p[1]) * largo, p[2]); hh = lambda *p: hc(p); X1 = v3(1, 0, 0); fl = 1 - .30 * ralo
    AL = dict(mata=([hh(0, 74, -44), hh(0, 36, -72), hh(0, -18, -76), (.008, 2.060, -.078), (.005, 1.930, -.074), (.003, 1.800, -.082), (0, 1.680, -.100), (0, 1.560, -.114), (0, 1.450, -.112), (.004, 1.370, -.102), (.010, 1.305, -.094)], [(.040, .012), (.080, .022), (.094, .038), (.086, .048), (.074, .048), (.082, .045), (.098, .038), (.098, .031), (.078, .024), (.046, .015), (.014, .007)], [X1] * 11, 10, math.pi, PI2, 13, (-158, 158), (-72, -14), .036),
        velo=([hh(2, 88, 34), hh(-22, 74, 62), hh(-36, 44, 80), hh(-42, 4, 86), (-.066, 2.085, .140), (-.056, 1.965, .112), (-.054, 1.850, .098), (-.072, 1.735, .106), (-.090, 1.630, .124), (-.084, 1.530, .134), (-.076, 1.430, .114), (-.068, 1.345, .102)], [(.020, .006), (.036, .008), (.042, .010), (.043, .013), (.042, .018), (.042, .021), (.042, .021), (.041, .019), (.038, .016), (.032, .014), (.022, .010), (.008, .005)], [(.8, 0, .6), (.9, 0, .5), (.95, 0, .35), (.95, 0, .32), (.85, 0, .5), (.7, 0, .7), (.65, 0, .7), (.8, 0, .5), (.92, 0, .25), (1, 0, .1), (1, 0, .1), (1, 0, .1)], 7, .06 * math.pi, .94 * math.pi, 7, (-14, -74), (40, 24), .032),
        lado=([hh(18, 88, 14), hh(50, 70, 14), hh(72, 30, 2), hh(78, -18, -14), (.106, 2.050, .012), (.076, 1.935, .018), (.072, 1.835, .010), (.106, 1.735, -.036), (.132, 1.640, -.074), (.122, 1.540, -.104), (.106, 1.440, -.100), (.098, 1.370, -.088)], [(.020, .006), (.040, .008), (.050, .010), (.050, .013), (.046, .018), (.044, .021), (.044, .020), (.042, .017), (.038, .014), (.032, .013), (.020, .009), (.008, .005)], [(.4, 0, .9), (.2, 0, 1), (.08, 0, 1), (.05, 0, 1), (.05, 0, 1), (.1, 0, 1), (.3, 0, 1), (.65, 0, .75), (.95, 0, .3), (1, 0, 0), (1, 0, 0), (1, 0, 0)], 7, 1.06 * math.pi, 1.94 * math.pi, 7, (100, 38), (20, 44), .033))
    for n, (P, R_, U, lados, a0, a1, cuantas, az, ze, an_) in AL.items():
        P = np.array([corta(p) for p in P]); R_ = np.array(R_) * fl; U = np.array(U, float); m = len(P); t_ = uni(np.gradient(P, axis=0)); U_ = uni(U - t_ * (U * t_).sum(1, keepdims=True)); W = np.cross(t_, U_); V, N, T, T2, ix, A = lofta(P, R_, U, lados, None, range(0, m, 2), 2, True); J_.pone(V, N, T, capa(tono(len(V), C['pelo3']), C['pelo'], .5), (.70, 0, .05, 0), 'Head', 1, g, T2, 'pelo', 1, pesos_pelo(E, n, PELO[n][1], V)); k0 = 3 if n == 'mata' else 4; cuantas = cuantas if not ralo else max(3, cuantas - 4)
        for vuelta in range(2 if n == 'mata' and not ralo else 1):
            for j in range(cuantas - 5 * vuelta):
                u = (j + .5 + d.uniform(-.2, .2)) / (cuantas - 5 * vuelta); a = mez(a0, a1, u); ga = gr(mez(az[0], az[1], u) if n != 'mata' else 180 + mez(az[0], az[1], u)); e1 = v3(math.sin(ga), mez(-.16, .05, 1 - abs(2 * u - 1)) if n == 'mata' else -.20, math.cos(ga)); e0 = RAYA(mez(ze[0], ze[1], u if n != 'mata' else abs(2 * u - 1))); K_ = np.array([0, .30, .62, 1.0]); S_ = en_craneo(q, [uni(e0 * (1 - k) + uni(e1) * k) for k in K_], 9.5 + 4.5 * vuelta + 1.5 * (j % 2)); sk = hc(S_); nk = uni((RC @ (S_ - CEN).T).T); fin = (d.uniform(.84, 1.0) if n != 'mata' else 1.13 - .36 * abs(2 * u - 1) ** 1.3 + d.uniform(-.07, .05)) - .07 * vuelta; r_ = np.linspace(k0, (m - 1) * fin, 7); ab = a + .16 * np.sin(r_ * .9 + 5 * u) * (r_ > k0); I = lambda X: np.stack([np.interp(r_, np.arange(m), X[:, c]) for c in range(X.shape[1])], 1); c_, rr, uu, ww = I(P) + np.maximum(0, r_ - m + 1)[:, None] * (P[-1] - P[-2]), np.maximum(I(R_), [.050 if n == 'mata' else .008, .010]), uni(I(U_)), uni(I(W)); nn = uni(np.cos(ab)[:, None] * uu / np.maximum(rr[:, :1], .012) + np.sin(ab)[:, None] * ww / np.maximum(rr[:, 1:], .010)); su = c_ + np.cos(ab)[:, None] * rr[:, :1] * uu + np.sin(ab)[:, None] * rr[:, 1:] * ww + nn * (.0055 + .006 * vuelta + .002 * (j % 2))
                Q_ = np.concatenate([sk, su]); N_ = np.concatenate([nk, nn]); tg = uni(np.gradient(Q_, axis=0)); la = uni(np.cross(tg, N_)); w = an_ * d.uniform(.82, 1.2) * fl * np.concatenate([[.34, .80, 1.0, 1.0], np.interp(np.linspace(0, 1, 7), [0, .55, .85, 1], [1, .92, .58, .10])]); red = np.stack([Q_ - la * w[:, None] / 2 - N_ * .0035, Q_ + N_ * (w * .16)[:, None], Q_ + la * w[:, None] / 2 - N_ * .0035], 1); V, N, T, T2, uv = al.jiron(red, [0, 3, 6, 10], [0, 2]); s_ = 1 if (N * np.repeat(N_, 3, 0)).sum() > 0 else -1; to = d.uniform(.15, .70); mo = (j * 5 + 2 * vuelta) % 7 in (1, 4); me = np.tile([0, 1.0, 0], len(Q_)); y_ = np.repeat(np.linspace(0, 1, len(Q_)), 3); c = capa(tono(len(V), C['pelo']), C['brillo'] if mo else C['pelo2'], (.92 if mo else to) * (.20 + .80 * me) * sua(0, .10, y_) * (.62 + .38 * np.sin(8 * y_ + 7 * u))); c = capa(c, C['pelo3'], .85 * (1 - me))
                J_.pone(V, uni(np.repeat(N_, 3, 0) * .9 + N * s_ * .45), T if s_ > 0 else T[:, ::-1].copy(), c, (.30 if mo else .44 + .22 * to, 0, .05, 0), 'Head', 1, g, (T2 if s_ > 0 else T2[:, ::-1].copy()) if not vuelta else T2[:0], 'mecha', 1, pesos_pelo(E, n, PELO[n][1], V))
def collar(E, J_):
    """Una soga con cinco bocas de barro, abiertas: por ahí llaman los que ya no tienen la suya."""
    X = [manto(a, .20) + v3(math.sin(a), .5, math.cos(a)) * .034 for a in np.arange(15) * PI2 / 14]; V, N, T, T2, _, _ = al.manga(X, [.0060] * 15, 4, None, list(range(0, 15, 2)), 2); J_.pone(V, N, T, C['soga'], (.9, 0, 0, 0), 'spine_03', 10, 4, T2[:0], 'collar')
    for a, s in ((-62, .80), (-32, .95), (0, 1.12), (32, .95), (62, .80)):
        t = gr(a); q = v3(math.sin(t), 0, math.cos(t)); p = manto(t, .30) + q * .036 + UP * .012; F = cb.eje(uni(q + UP * .35)); V, N, T = cb.esfera(5, 8); W = V * [.034 * s, .030 * s, .016]; ho = np.linalg.norm(V[:, :2] * [1.5, 2.0], axis=1); W[:, 2] -= .016 * (V[:, 2] > 0) * sua(.9, .4, ho); c = capa(tono(len(V), C['barro']), C['barro2'], .6 * sua(.0, .4, ru(W + p, 40, 2, 3))); c = capa(c, C['negra'], .95 * (V[:, 2] > 0) * sua(.80, .55, ho)); X_ = p + W @ F; N = cb.normales_malla(X_, T); N = N * np.sign((N * (X_ - p)).sum() + 1e-9); J_.pone(X_, N, T, c, (.8, 0, 0, 0), 'spine_03', 10, 4, cb.colapsa(X_, N, T, 14), 'bocas')
def malla():
    E = esqueleto(); J_ = sb.Junta(E); cuello(E, J_); manos(E, J_); patas(E, J_); q = cabeza(E, J_); boca_ajena(E, J_, q); casco(E, J_, q, 0)
    for g, se in ((3, 4), (1, 9), (2, 14)):
        fle = vestido(E, J_, g, se, None if g == 3 else .335); brazo(E, J_, g); chal(E, J_, g, 0 if g == 3 else .8); manga(E, J_, g, 1.0 if g == 3 else .62, 0 if g == 3 else .7)
        if g == 3: ruedo_plumas(E, J_, g, *fle)
    melena(E, J_, q, 4); melena(E, J_, q, 5, .62, 1.0); collar(E, J_); return E, J_.L
if __name__ == '__main__':
    import bruja_clips as BC, bruja_tela as BT, os
    ruta = cb.TMP + f'/{ID}.pkl'
    if 'comprobar' in sys.argv: sys.exit(0 if BC.comprobar() else 1)
    if 'misma' in sys.argv: E, L, _ = sb.saca_pasta(ruta)
    else: E, L = malla(); al.oclusion(L, [[3, 4], [1, 5], [2, 5]], .013, .30); sb.guarda_pasta(ruta, E, L, 0)
    sb.cuenta(L, VAR); print(len(E), 'huesos')
    if 'siluetas' in sys.argv: BT.siluetas(E, L, sys.argv)
    if 'ver' in sys.argv: BT.lamina(E, L)
    if 'clips' in sys.argv: BC.mira(E, L, sys.argv)
    if 'exportar' in sys.argv: sys.exit(0 if BC.exportar(E, L) else 1)
