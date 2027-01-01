"""La bruja del manglar y La que Llama (acto 3, 1 ene 2027). No es una vieja de cuento: alta, flaca, hermosa de lejos. Cuello de garza, un manto de plumas que de lejos parece un vestido, la cara serena de una muchacha y abajo una boca que no es suya,
de otro color, cosida torcida. De ahí le sale la lengua con que habla con la voz de los demás. Se para en una pata y no se mueve, no se mueve, y de golpe ya está encima.
    $PY bruja.py ver | clips <nombres|todos> | exportar | comprobar      ('misma' no la vuelve a esculpir)
Grupos: 1 la pluma ceniza, 2 la pluma parda, 3 la blanca de La que Llama, 4 lo de ella: la cresta larga y el collar de bocas de barro, una por cada uno que le robó a Jorun.
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, andantes as an, sahrim_bestias as sb, trol as TR
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa, capa, tono, UP, PI2, S, o, esp
ID = 'bruja'; ALTO = 2.34
C = {k: hexa(v) for k, v in dict(piel='#d8cbb4', piel2='#a8967c', piel3='#6b5b4a', pata='#4a5257', pata2='#262b2f', pata3='#8a8f86', una='#1d1c1c', negra='#0e0d0e', pelo='#1c1e22', pelo2='#4b545c', ojo='#bfa25c', parpado='#6d6460', ajena='#74503c', ajena2='#4b3024', labio='#865448', lengua='#6e4650', lengua2='#3f262e', hilo='#1a1614', barro='#a8794f', barro2='#6a452c', soga='#8f7c58').items()}
PLUMA = {k: [hexa(c) for c in d] for k, d in {1: ('#6f7b82', '#a9b3b3', '#d5d9d2', '#2f383e'), 2: ('#6d5a45', '#a08a6c', '#cdbb9a', '#33291f'), 3: ('#b9b6a4', '#e4e0cf', '#f4f1e4', '#8ba096')}.items()}      # la raíz, el paño, el raquis, la punta
J = dict(pelvis=(0, 1.22, -.01), spine_01=(0, 1.32, -.015), spine_02=(0, 1.45, -.01), spine_03=(0, 1.58, -.005), neck_01=(0, 1.72, .0), neck_02=(0, 1.86, .065), neck_03=(0, 2.00, .030), Head=(0, 2.12, .045), clavicle_l=(.035, 1.67, .0), upperarm_l=(.155, 1.655, -.01), lowerarm_l=(.275, 1.32, -.035), hand_l=(.355, .955, .05), thigh_l=(.080, 1.20, .0), calf_l=(.095, .690, .060), foot_l=(.100, .150, -.055), ball_l=(.105, .022, .040))
J = {k: v3(q) for k, q in J.items()}; [J.__setitem__(k[:-1] + 'r', esp(q)) for k, q in list(J.items()) if k.endswith('_l')]
KH = 1.14; KB = KH * .84; HC = v3(0, 2.195, .078); RH = rx(gr(4)); ca = lambda p: HC + (RH @ (np.asarray(p, float) * KH).T).T; loc = lambda V: (V - HC) @ RH / KH
_d = uni(J['hand_l'] - J['lowerarm_l']); _a = cb.eje(-_d, (0, 0, 1))[0]; _a = -_a if _a[0] < 0 else _a; RM = np.stack([_a, -_d, np.cross(_a, -_d)]); fm = lambda p: J['hand_l'] + np.asarray(p, float) @ RM
BOCA = v3(.004, -.066, .080); LEN = [ca(BOCA) + v3(0, -.004 * i, .165 * i) for i in range(6)]      # la lengua, estirada entera hacia adelante: los clips la guardan
CAPA = [(-118, .085), (-150, .10), (180, .105), (150, .10), (118, .085)]; FALDA = [(-35, .10), (-95, .115), (-150, .11), (150, .11), (95, .115), (35, .10)]
def esqueleto():
    E = cb.Esqueleto(); f = E.pon; a = J
    f('pelvis', None, a['pelvis'], forma=[(v3(-.05, 1.21, -.01), v3(.05, 1.21, -.01), .05)]); f('spine_01', 'pelvis', a['spine_01'], fin=a['spine_02']); f('spine_02', 'spine_01', a['spine_02'], fin=a['spine_03']); f('spine_03', 'spine_02', a['spine_03'], forma=[(a['spine_03'], v3(0, 1.69, .0), .06), (v3(-.08, 1.65, 0), v3(.08, 1.65, 0), .035)])
    f('neck_01', 'spine_03', a['neck_01'], fin=a['neck_02']); f('neck_02', 'neck_01', a['neck_02'], fin=a['neck_03']); f('neck_03', 'neck_02', a['neck_03'], fin=a['Head']); f('Head', 'neck_03', a['Head'], fin=ca((0, .05, 0))); f('quijada', 'Head', ca((0, -.045, .005)), fin=ca((0, -.10, .07)))
    for i in range(5): f(f'lengua_{i + 1}', 'Head' if i == 0 else f'lengua_{i}', LEN[i], fin=LEN[i + 1])
    for l in 'lr':
        m = v3 if l == 'l' else esp; f(f'clavicle_{l}', 'spine_03', a[f'clavicle_{l}'], forma=[(a[f'clavicle_{l}'] + m((.04, 0, 0)), a[f'upperarm_{l}'], .03)]); f(f'upperarm_{l}', f'clavicle_{l}', a[f'upperarm_{l}']); f(f'lowerarm_{l}', f'upperarm_{l}', a[f'lowerarm_{l}']); f(f'hand_{l}', f'lowerarm_{l}', a[f'hand_{l}'], fin=m(fm((0, -.08, 0)))); f(f'dedos_{l}', f'hand_{l}', m(fm((0, -.085, 0))), fin=m(fm((0, -.19, 0))))
        f(f'thigh_{l}', 'pelvis', a[f'thigh_{l}'], fin=a[f'calf_{l}']); f(f'calf_{l}', f'thigh_{l}', a[f'calf_{l}'], fin=a[f'foot_{l}']); f(f'foot_{l}', f'calf_{l}', a[f'foot_{l}'], fin=a[f'ball_{l}']); f(f'ball_{l}', f'foot_{l}', a[f'ball_{l}'], fin=a[f'ball_{l}'] + v3(0, 0, .12))
    for i, (g, r) in enumerate(CAPA): q = v3(math.sin(gr(g)), 0, math.cos(gr(g))); f(f'pelo_capa{i}_1', 'spine_03', v3(0, 1.60, -.01) + q * r, fin=v3(0, 1.30, -.01) + q * (r + .05)); f(f'pelo_capa{i}_2', f'pelo_capa{i}_1', v3(0, 1.30, -.01) + q * (r + .05), fin=v3(0, .90, -.01) + q * (r + .09))
    for i, (g, r) in enumerate(FALDA): q = v3(math.sin(gr(g)), 0, math.cos(gr(g))); f(f'pelo_falda{i}_1', 'pelvis', v3(0, 1.22, -.01) + q * r, fin=v3(0, .95, -.01) + q * (r + .05)); f(f'pelo_falda{i}_2', f'pelo_falda{i}_1', v3(0, .95, -.01) + q * (r + .05), fin=v3(0, .62, -.01) + q * (r + .09))
    f('pelo_mata_1', 'Head', ca((0, .01, -.08)), fin=ca((0, -.18, -.09))); f('pelo_mata_2', 'pelo_mata_1', ca((0, -.18, -.09)), fin=ca((0, -.42, -.09)))
    f('pelo_cresta_1', 'Head', ca((0, .055, -.085)), fin=ca((0, .03, -.23))); f('pelo_cresta_2', 'pelo_cresta_1', ca((0, .03, -.23)), fin=ca((0, -.05, -.42))); return E.cerrar()

# ------------------------------------------------------------------ el cuerpo: huesos de pájaro, un cuello que no termina
def cuerpo(b):
    h, H = b.hueso, b.huevo; H((0, 1.215, -.005), (.100, .080, .078), k=.04, n='cadera'); h((0, 1.24, -.01), (0, 1.44, -.01), .062, .070, k=.04, n='talle'); H((0, 1.555, .0), (.102, .125, .080), k=.04, n='pecho'); H((.038, 1.565, .062), (.040, .046, .030), k=.025, par=True, n='pecho'); h((-.11, 1.655, -.008), (.11, 1.655, -.008), .032, .032, k=.04, n='hombros')
    b.tubo([(0, 1.62, -.010), (0, 1.72, .002), (0, 1.80, .046), (0, 1.865, .068), (0, 1.93, .060), (0, 2.00, .030), (0, 2.07, .024), (0, 2.13, .045)], (.046, .040, .034, .031, .030, .030, .031, .036), k=.03, n='cuello')      # la ese del cuello
    h((.150, 1.650, -.01), (.270, 1.33, -.034), .029, .021, k=.02, par=True, n='brazo'); h((.275, 1.32, -.035), (.350, .975, .046), .022, .0165, k=.012, par=True, n='antebrazo'); h((.078, 1.19, .0), (.094, .70, .058), .050, .030, k=.03, par=True, n='muslo'); H((.095, .69, .062), (.033, .036, .034), k=.015, par=True, n='rodilla'); h((.095, .68, .056), (.100, .16, -.052), .024, .0155, k=.012, par=True, n='pierna'); H((.100, .150, -.056), (.022, .024, .024), k=.010, par=True, n='talon'); h((.100, .145, -.052), (.105, .026, .036), .0155, .018, k=.010, par=True, n='pie')
    for g, l in ((-26, .150), (4, .175), (34, .140), (176, .085)): q = v3(math.sin(gr(g)), 0, math.cos(gr(g))); h(v3(.105, .020, .038), v3(.105, .012, .038) + q * l, .0135, .0085, k=.008, par=True, n='dedo')
def rostro(b):
    b.entra(RH.T, HC, KH); h, H = b.hueso, b.huevo; H((0, .034, -.014), (.068, .086, .090), k=.02, n='craneo'); H((0, -.026, .026), (.053, .070, .056), k=.03, n='cara'); H((0, -.094, .052), (.021, .017, .020), k=.022, n='menton'); H((.040, -.022, .050), (.019, .016, .024), k=.018, par=True, n='pomulo'); h((.010, .030, .080), (.044, .033, .062), .0115, .009, k=.010, par=True, n='ceja')
    H((.029, .010, .082), (.021, .0125, .022), k=.007, op='-', par=True, n='cuenca'); H((.028, .008, .061), (.0165, .0165, .0165), k=.003, par=True, n='globo'); h((0, .024, .080), (0, -.022, .100), .0070, .0098, k=.008, n='nariz'); H((.0065, -.026, .096), (.0055, .0045, .007), k=.004, par=True, n='nariz'); h((.070, .010, -.006), (.073, -.018, .0), .010, .007, k=.005, par=True, n='oreja'); h((0, -.05, -.03), (0, -.10, -.045), .040, .034, k=.03, n='nuca')
def boca_ajena(b):
    """La que le cosió: más grande que su cara, de otro color, torcida."""
    b.entra((RH @ rz(gr(-8))).T, ca((.004, -.062, .066)), KB); h, H = b.hueso, b.huevo; H((0, .0, -.004), (.052, .036, .026), k=.01, n='parche'); b.tubo([(-.036, -.002, .012), (-.018, .013, .025), (0, .009, .029), (.018, .013, .025), (.036, -.002, .012)], (.006, .0095, .0085, .0095, .006), k=.006, n='labio'); b.tubo([(-.036, -.004, .012), (-.018, -.021, .024), (0, -.025, .028), (.018, -.021, .024), (.036, -.004, .012)], (.006, .0105, .0120, .0105, .006), k=.006, n='labio'); H((0, -.004, .026), (.024, .0095, .020), k=.004, op='-', n='hueco')
def mano(b):
    b.hueso(fm((0, .05, 0)), fm((0, -.01, 0)), .0165, .0165, k=.01, n='muneca'); b.lonja(fm((0, -.01, 0)), fm((0, -.075, 0)), .021, .029, RM[0], .50, k=.01, n='palma')
    for z, la, r in ((.024, .155, .0078), (.008, .175, .0080), (-.008, .165, .0078), (-.023, .135, .0070)): p = v3(0, -.080, z); d1, d2 = (uni(v3(-math.sin(gr(a)), -math.cos(gr(a)), z * 3)) for a in (8, 26)); q = p + d1 * la * .5; b.hueso(fm(p), fm(q), r * 1.15, r, k=.004, n='dedo'); b.huevo(fm(q), (r * 1.25,) * 3, k=.003, n='nudo'); b.hueso(fm(q), fm(q + d2 * la * .5), r, r * .62, k=.002, n='dedo'); PUNTAS.append((q + d2 * la * .5, d2))
    p = v3(-.006, -.026, .024); q = p + v3(-.012, -.045, .035); b.hueso(fm(p), fm(q), .0095, .008, k=.006, n='dedo'); d2 = uni(v3(-.2, -.9, .3)); b.hueso(fm(q), fm(q + d2 * .055), .0078, .0055, k=.002, n='dedo'); PUNTAS.append((q + d2 * .055, d2))
PUNTAS = []
def pinta(V, N, hon):
    """Piel de hueso; las patas, el talón y los antebrazos se le vuelven escama oscura."""
    n1, n2 = ru(V, 9, 3, 1), ru(V, 40, 2, 7); c = capa(tono(len(V), C['piel']), C['piel2'], .6 * sua(.05, .45, n1 - hon * .5)); c = capa(c, C['piel3'], .8 * np.clip(-hon * 1.3, 0, 1)); pa = np.maximum(sua(.98, .74, V[:, 1] + .10 * n1) * (np.abs(V[:, 0]) < .22), sua(1.20, 1.00, V[:, 1] + .12 * n1) * (np.abs(V[:, 0]) > .22)); q = capa(tono(len(V), C['pata']), C['pata2'], sua(-.1, .4, n1) * .8); q = capa(q, C['pata3'], .6 * sua(.25, .9, np.sin(V[:, 1] * 130 + 4 * n1)) * (V[:, 1] < .62)); c = capa(c, q, pa); return c * (1 + .05 * n2)[:, None], np.stack([mez(.62, .46, pa), 0 * n1, .16 * (1 - pa), 0 * n1], 1)
def pluma(J_, p, d, n, largo, ancho, pal, gr_, hueso, cad, rg, parte=10, punta=.5, filas=4, curva=.0, rigida=False):
    """Una pluma: el raquis claro levantado, el paño y la punta. p: de dónde nace, d: hacia dónde cae, n: su cara."""
    d, n = uni(v3(d)), uni(v3(n)); u = uni(np.cross(d, n)); T_ = np.linspace(0, 1, filas); W = np.interp(T_, [0, .25, .7, 1], [.42, .95, 1.0, .40]); E = J_.E; red = [[v3(p) + d * largo * t + n * (curva * largo * t * t + (.16 * ancho if q == 0 else 0)) + u * ancho * w * q for q in (-.5, 0, .5)] for t, w in zip(T_, W)]; V, N, T, T2, uv = al.jiron(red, [0, filas - 2, filas - 1], [0, 2]); s = 1 if (N @ n).sum() > 0 else -1; t = uv[:, 1]; me = np.abs(uv[:, 0] - .5) < .1; k = rg.uniform(.88, 1.10)
    c = capa(tono(len(V), pal[0]), pal[1], sua(.0, .45, t)); c = capa(c, pal[3], sua(1 - punta * .55, 1.0, t)); c = np.where(me[:, None], capa(c, pal[2], .75), c) * k
    if rigida: H, W_ = cb.pegado(len(V), E[hueso])
    else: f = t * 2.0; w1, w2 = np.clip(f, 0, 1) * np.clip(2 - f, 0, 1) + (f <= 1) * 0, np.clip(f - 1, 0, 1); w0 = np.clip(1 - f, 0, 1); H = np.tile([E[hueso], E[cad + '_1'], E[cad + '_2'], 0], (len(V), 1)); W_ = np.stack([w0, 1 - w0 - w2, w2, 0 * w0], 1)
    J_.pone(V, uni(N * s + n * .8), T if s > 0 else T[:, ::-1].copy(), c, (.74, 0, .30, 0), hueso, parte, gr_, T2, 'pluma', 1, (H, W_))
def malla():
    E = esqueleto(); J_ = sb.Junta(E); b = Barro(); cuerpo(b); campo = b.d; quien = [n for n in E.n if not n.startswith(('quijada', 'pelo', 'lengua', 'dedos', 'hand', 'Head'))]
    J_.blando(b, 1500, pinta, .0062, lambda V: 1 + .5 * (V[:, 1] > 1.6), lambda X, F: cb.pesos_por_dentro(E, campo, X, F, quien, h=.0095, blando=.6, base=.006), parte=sb.parte_humana, nombre='cuerpo')
    PUNTAS.clear(); q = Barro(); mano(q); hw = lambda l: (lambda X, F=None: (lambda u: (np.tile([E[f'hand_{l}'], E[f'lowerarm_{l}'], E[f'dedos_{l}'], 0], (len(X), 1)), np.stack([(1 - sua(.0, -.03, u)) * (1 - sua(.075, .11, u)), sua(.0, -.03, u), sua(.075, .11, u) * (1 - sua(.0, -.03, u)), 0 * u], 1)))(-((X - J['hand_l']) @ RM)[:, 1])); p = J_.blando(q, 200, lambda V, N, hon: pinta(V, N, hon), .0030, None, hw('l'), parte=3, nombre='mano'); J_.L.append(cb.Trozo(p.V * [-1, 1, 1], p.N * [-1, 1, 1], p.T[:, ::-1].copy(), p.col, p.mat, hw('r')(p.V)[0], p.W, 5, 0, nombre='mano'))
    for l, m in (('l', v3), ('r', esp)):
        for i, (c, d) in enumerate(PUNTAS): J_.cono(m(fm(c - d * .006)), m(fm(c + d * .052 + v3(-.010, 0, 0))), .0062, C['una'], f'dedos_{l}' if i < 4 else f'hand_{l}', 4, None, (.35, 0, 0, 0), parte=3 if l == 'l' else 5, nombre='una')
        for g, le in ((-26, .150), (4, .175), (34, .140), (176, .085)): q = v3(math.sin(gr(g)), 0, math.cos(gr(g))); J_.cono(m(v3(.105, .013, .038) + q * (le - .006)), m(v3(.105, .002, .038) + q * (le + .038)), .0078, C['una'], f'ball_{l}', 4, None, (.35, 0, 0, 0), parte=7 if l == 'l' else 9, nombre='una')
    # la cara
    h = Barro(); rostro(h)
    def cara(V, N, hon):
        q = loc(V); x, y, z = np.abs(q[:, 0]), q[:, 1], q[:, 2]; c, m = pinta(V, N, hon); c = capa(c, C['piel'] * 1.06, .6 * sua(.0, .07, z)); oj = sua(.034, .020, np.linalg.norm(np.stack([x - .029, (y - .010) * 1.5], 1), axis=1)) * (z > .03); c = capa(c, C['parpado'], .80 * oj); lin = sua(.0050, .0022, np.abs(y - (.016 + .006 * (x - .012) / .03))) * (x > .010) * (x < .062) * (z > .035); c = capa(c, C['negra'], .9 * lin); ce = sua(.0055, .0025, np.abs(y - .041 - .10 * (x - .012))) * (x > .012) * (x < .050) * (z > .03); c = capa(c, C['pelo'], .8 * ce); cu = sua(.034, .050, np.maximum(y - .2 * z, 0) + 1.0 * np.clip(-z, 0, 1) * .9); c = capa(c, C['pelo'], .95 * cu); return c, m
    J_.blando(h, 760, cara, .0040, lambda V: 1 + 1.5 * sua(.02, .07, loc(V)[:, 2]), lambda X, F: (lambda w: (np.tile([E['Head'], E['neck_03'], 0, 0], (len(X), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1)))(sua(ca((0, -.07, 0))[1], ca((0, -.13, 0))[1], X[:, 1]) * sua(.10, .05, X[:, 2])), parte=1, nombre='cabeza')
    Rb = RH @ rz(gr(-8)); cb0 = ca((.004, -.062, .066)); lo = lambda V: (V - cb0) @ Rb / KB; q = Barro(); boca_ajena(q)
    def pb(V, N, hon): y = lo(V); d = q.cual(V, ['parche', 'labio'])[0]; c = capa(tono(len(V), C['ajena']), C['ajena2'], .7 * sua(.1, .5, ru(V, 50, 2, 3) - hon * .4)); c = capa(c, C['labio'], .95 * (d == 1)); c = capa(c, C['negra'], .95 * sua(.026, .019, np.linalg.norm((y - v3(0, -.004, .020)) * [1, 2.1, .7], axis=1))); ori = np.linalg.norm(y[:, :2] / [.050, .034], axis=1); return capa(c, C['ajena2'] * .6, .8 * sua(.84, .98, ori)), (.52, 0, .12, 0)
    J_.blando(q, 330, pb, .0026, None, lambda X, F: (lambda w: (np.tile([E['Head'], E['quijada'], 0, 0], (len(X), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1)))(sua(.0, -.010, lo(X)[:, 1])), parte=1, nombre='boca')
    for i, a in enumerate(np.linspace(0, PI2, 13)[:-1] + .2): e = v3(math.cos(a) * .050, math.sin(a) * .034, 0); A, B_ = (cb0 + Rb @ (v3(e[0] * k, e[1] * k, z) * KB) for k, z in ((.84, .016), (1.16, .006))); hj = 'quijada' if e[1] < -.008 else 'Head'; V, N, T, T2, _, _ = al.manga([A, (A + B_) / 2 + Rb @ v3(0, 0, .009), B_], [.0017, .0021, .0016], 3, None, [0, 2], 1); J_.pone(V, N, T, C['hilo'], (.7, 0, 0, 0), hj, 1, 0, T2[:2], 'hilo')
    for s, m in ((1, v3), (-1, esp)): sb.ojo_puesto(J_, ca(m((.028, .008, .0635))), .0168 * KH, m((.08, -.06, 1)), '#bfa25c', .14, 'Head', '#1b1613', 1.35, filas=8, gajos=12, lej=(4, 6), pupila='#0a0808')
    for m in (v3, esp):      # los párpados a medio cerrar: la cara serena
        V, N, T = cb.esfera(6, 10); Q = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); ar = Q[:, 1] > -.12; T = T[ar[T].all(1)]; X = ca(v3(.028, .008, .0635) + Q * .0198 * v3(1.06, .96, 1.02)); X = X if m is v3 else X * [-1, 1, 1]; N = (RH @ Q.T).T * ([1, 1, 1] if m is v3 else [-1, 1, 1]); J_.pone(X, N, T if m is v3 else T[:, ::-1].copy(), capa(tono(len(V), C['piel']), C['parpado'], .9 * sua(.30, -.02, Q[:, 1])), (.55, 0, .1, 0), 'Head', 1, 0, T[:0], 'parpado')
    # el pelo: negro, partido al medio, mojado, que le baja por los dos lados de la cara y por la espalda
    V, N, T = cb.esfera(7, 14); Q = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); X = np.array([TR.raiz_de(h.d, ca((0, .020, -.014)), RH @ q, .25) for q in Q]) + (RH @ Q.T).T * (.0075 - .004 * np.exp(-(Q[:, 0] / .10) ** 2) * (Q[:, 1] > 0))[:, None]; cara_ = (Q[:, 2] > .30 + .9 * np.clip(Q[:, 1] - .35, 0, 1)) & (np.abs(Q[:, 0]) < .80) & (Q[:, 1] < .80); T = T[~cara_[T].any(1) & (Q[:, 1] > -.62)[T].all(1)]; J_.pone(X, (RH @ Q.T).T, T, lambda V, N: capa(tono(len(V), C['pelo']), C['pelo2'], .8 * sua(.05, .4, ru(V * [1, .3, 1], 34, 2, 3))), (.62, 0, .05, 0), 'Head', 1, 0, cb.colapsa(X, N, T, 40), 'pelo')
    dp = np.random.default_rng(21)
    for g0 in (-74, -92, -112, -134, -158, 180, 158, 134, 112, 92, 74):
        q = uni(RH @ v3(math.sin(gr(g0)), .10, math.cos(gr(g0)))); p = TR.raiz_de(h.d, ca((0, .020, -.014)), q, .25) + q * .006; la = (.42 if abs(g0) < 100 else .62) * dp.uniform(.85, 1.15); X = [p + v3(0, .03, 0), p + q * .016 + v3(0, -la * .22, 0), p + q * .010 + v3(dp.normal(0, .008), -la * .6, .0), p + q * .004 + v3(dp.normal(0, .012), -la, 0)]; u = uni(np.cross(q, UP)); V, N, T, T2, ix, _ = al.manga(X, [(.017, .007), (.019, .009), (.014, .007), (.003, .003)], 5, u, [0, 2, 3], 2); HH = np.array([(E['Head'], 0), (E['pelo_mata_1'], E['Head']), (E['pelo_mata_1'], E['pelo_mata_2']), (E['pelo_mata_2'], 0)])[ix]; WW = np.array([(1, 0), (.6, .4), (.5, .5), (1, 0)])[ix]; J_.pone(V, uni(N + q * .5), T, capa(tono(len(V), C['pelo']), C['pelo2'], .5 * sua(0, 3, ix)), (.62, 0, .05, 0), 'Head', 1, 0, T2, 'pelo', 1, (np.concatenate([HH, 0 * HH], 1), np.concatenate([WW, 0 * WW], 1)))
    X = np.array(LEN); P = cb.curva(X, 11); V, N, T, T2, ix, an_ = al.manga(P, [(.0150 * (1.25 - .75 * i / 10), .0075 * (1.2 - .6 * i / 10)) for i in range(11)], 6, v3(1, 0, 0), [0, 2, 4, 6, 8, 10], 2, 1.2); f = ix / 10 * 5; i0 = np.clip(np.floor(f - .5), 0, 4).astype(int); w = np.clip(f - .5 - i0, 0, 1); i1 = np.minimum(i0 + 1, 4); lb = np.array([E[f'lengua_{i + 1}'] for i in range(5)]); H = np.stack([lb[i0], lb[i1], 0 * i0, 0 * i0], 1); J_.pone(V, N, T, lambda V, N: capa(tono(len(V), C['lengua']), C['lengua2'], sua(.5, 1.0, ix / 10)), (.24, 0, .3, 0), 'lengua_1', 1, 0, T2, 'lengua', 0, (H, np.stack([1 - w, w, 0 * w, 0 * w], 1)))
    plumas(E, J_, b, h); return E, J_.L
def plumas(E, J_, b, h):
    campo = b.d; rd = TR.raiz_de
    for g in (1, 2, 3):
        d = np.random.default_rng(5); pal = PLUMA[g]; lar = 1.16 if g == 3 else 1.0
        for fila, (y0, la, an_, n) in enumerate(((1.44, .66, .104, 15), (1.52, .58, .100, 15), (1.60, .44, .092, 13), (1.668, .28, .080, 11))):      # el manto: tres hileras, la de abajo primero, abierto por delante
            for i in range(n): g0 = mez(-128, 128, i / (n - 1)); g0 = 180 + (g0 * 1.02) + d.normal(0, 3); q = v3(math.sin(gr(g0)), 0, math.cos(gr(g0))); p = rd(campo, (0, y0, -.01), q, .35) + q * .012; j = int(np.argmin([abs((g0 - a + 180) % 360 - 180) for a, _ in CAPA])); pluma(J_, p, v3(q[0] * .22, -1, q[2] * .22) + d.normal(0, .05, 3), q, la * lar * d.uniform(.85, 1.15), an_ * d.uniform(.85, 1.15), pal, g, 'spine_03', f'pelo_capa{j}', d, punta=.5 if fila < 3 else .25, curva=.05)
        for fila, (y0, la, an_, n) in enumerate(((1.16, .62, .102, 19), (1.215, .50, .096, 17), (1.28, .34, .086, 15))):
            for i in range(n): g0 = (i + .5 * fila) / n * 360 + d.normal(0, 3); q = v3(math.sin(gr(g0)), 0, math.cos(gr(g0))); p = rd(campo, (0, y0, -.005), q, .35) + q * .010; j = int(np.argmin([abs((g0 - a + 180) % 360 - 180) for a, _ in FALDA])); pluma(J_, p, v3(q[0] * .20, -1, q[2] * .20) + d.normal(0, .05, 3), q, la * lar * d.uniform(.80, 1.18), an_ * d.uniform(.85, 1.15), pal, g, 'pelvis', f'pelo_falda{j}', d, curva=.04)
        for i in range(7): x = (i - 3) * .020; p = rd(campo, (x, 1.60 - .012 * abs(i - 3), 0), (x * 2, .1, 1), .3) + v3(0, 0, .006); pluma(J_, p, v3(x * 1.4, -1, .24) + d.normal(0, .03, 3), (0, .2, 1), .34 * d.uniform(.7, 1.15), .026, [pal[1], pal[2], pal[2], pal[2]], g, 'spine_03', None, d, rigida=True)      # las del pecho: finas, de garza
        for l, m in (('l', v3), ('r', esp)):
            for i in range(7): t = .06 + i * .135; p = J['lowerarm_l'] + (J['hand_l'] - J['lowerarm_l']) * t; pluma(J_, m(p + v3(.004, -.008, -.014)), m((.10 + .05 * i * .4, -1, -.62 + .05 * i)), m((1, .1, .1)), (.40 - .032 * abs(i - 2)) * lar, .052, pal, g, f'lowerarm_{l}', None, d, 3 if l == 'l' else 5, rigida=True)
    # la cresta: negra, hacia atrás. La de La que Llama es más larga y se le abre
    d = np.random.default_rng(9); E_ = (0, 4)
    for g, L_ in ((0, ((-.020, .34), (.0, .42), (.020, .34))), (4, ((-.045, .52), (-.026, .62), (.010, .66), (.032, .60), (.050, .50), (.0, .30)))):
        for x, la in L_: pluma(J_, ca((x, .070, -.072)), v3(x * 5, -.16, -1), (0, 1, -.1), la, .026 if g == 0 else .030, [C['pelo'], C['pelo'], C['pelo2'], C['pelo2'] if g == 0 else PLUMA[3][2]], g, 'Head', 'pelo_cresta', d, 1, curva=.03)
    X = []
    for a in np.arange(17) * PI2 / 16: q = v3(math.sin(a), 0, math.cos(a)); X.append(rd(campo, (0, 1.715 - .050 * max(0, math.cos(a)), .0), q, .3) + q * .008)
    V, N, T, T2, _, _ = al.manga(X, [.0055] * 17, 4, None, list(range(0, 17, 2)), 2); J_.pone(V, N, T, C['soga'], (.9, 0, 0, 0), 'spine_03', 10, 4, T2, 'collar')
    for a, s in ((-62, .85), (-30, 1.0), (2, 1.15), (34, 1.0), (66, .85)):      # las bocas de barro, abiertas
        q = v3(math.sin(gr(a)), 0, math.cos(gr(a))); p = rd(campo, (0, 1.655 - .04 * max(0, math.cos(gr(a * 1.2))), 0), q, .3) + q * .020; F = cb.eje(q); V, N, T = cb.esfera(5, 9); W = V * [.034 * s, .030 * s, .016]; ho = np.linalg.norm(V[:, :2] * [1.5, 2.0], axis=1); W[:, 2] -= .016 * (V[:, 2] > 0) * sua(.9, .4, ho); c = capa(tono(len(V), C['barro']), C['barro2'], .6 * sua(.0, .4, ru(W + p, 40, 2, 3))); c = capa(c, C['negra'], .95 * (V[:, 2] > 0) * sua(.80, .55, ho)); X_ = p + W @ F; N = cb.normales_malla(X_, T); N = N * np.sign((N * (X_ - p)).sum() + 1e-9); J_.pone(X_, N, T, c, (.8, 0, 0, 0), 'spine_03', 10, 4, cb.colapsa(X_, N, T, 16), 'bocas')
VAR = {'ceniza': [1], 'parda': [2], 'llama': [3, 4]}
def aliviana(L):
    k = 0
    for p in L:
        if p.nombre == 'cuerpo': p.T2 = cb.liviana(p.V, p.N, p.T, 760)
        if p.nombre == 'cabeza': p.T2 = cb.liviana(p.V, p.N, p.T, 420, 1 + 1.4 * (loc(p.V)[:, 2] > .03))
        if p.nombre == 'boca': al.ligera(p, 150)
        if p.nombre == 'mano': al.ligera(p, 90)
    return L
if __name__ == '__main__':
    import bruja_clips as BC
    ruta = cb.TMP + f'/{ID}.pkl'
    if 'comprobar' in sys.argv: sys.exit(0 if BC.comprobar() else 1)
    if 'misma' in sys.argv: E, L, _ = sb.saca_pasta(ruta)
    else: E, L = malla(); al.oclusion(L, [[1], [2], [3, 4]], .013, .30); aliviana(L); sb.guarda_pasta(ruta, E, L, 0)
    P = cb.juntar(L); sb.cuenta(L, VAR); print(len(E), 'huesos')
    if 'ver' in sys.argv: BC.lamina(E, L)
    if 'clips' in sys.argv: BC.mira(E, L, sys.argv)
    if 'exportar' in sys.argv: sys.exit(0 if BC.exportar(E, L) else 1)
