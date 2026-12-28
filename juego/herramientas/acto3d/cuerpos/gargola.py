"""La que se bajó de la catedral. Caliza clara con la costra negra de cien lluvias, un ala rota, el caño de desagüe todavía en la boca y, en un pie, el pedazo de cornisa del que se arrancó. Por las grietas se le ve la brasa.
Es de piedra y se mueve como piedra que se decidió: pedazos duros que rozan en las coyunturas, saltos cortos, un aletazo para ayudarse. La postura con que está modelada es la de estatua.
    $PY gargola.py ver | cerca | clips <nombres|todos> [lado] [alto] | exportar | comprobar      ('misma' no la vuelve a esculpir)
Grupos: 1 cara de perro, 2 cara de monje, 3 cara de cabra, 4 el ala izquierda entera (la campeona), 5 el ala izquierda rota.
"""
import sys, math, pickle, os, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, andantes as an
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; o = ma.onda
ID = 'gargola'; ALTO = 1.62; CUB = .15      # (CUB: el alto del pedazo de cornisa que se le quedó en el pie izquierdo)
C = {k: hexa(v) for k, v in dict(caliza='#857b69', clara='#b3a78d', sombra='#575045', costra='#1c1a18', costra2='#36312b', liquen='#8a8048', musgo='#4c5230', plomo='#4d5154', plomo2='#767b7c', hierro='#4a3a32', oxido='#7d4524', brasa='#ff5312', brasa2='#ff9034', hondo='#1a1310').items()}

J = dict(pelvis=(0, .56, -.18), spine_01=(0, .64, -.17), spine_02=(0, .82, -.11), spine_03=(0, 1.02, -.03), neck_01=(0, 1.21, .13), Head=(0, 1.29, .27), clavicle_l=(.08, 1.12, .00), upperarm_l=(.31, 1.10, .04), lowerarm_l=(.50, .70, .06), hand_l=(.24, .235, .37), thigh_l=(.17, .55, -.14), calf_l=(.42, .74, .20), foot_l=(.37, .20, -.08), ball_l=(.42, .065, .14))
J = {k: v3(q) for k, q in J.items()}; [J.__setitem__(k[:-1] + 'r', q * [-1, 1, 1]) for k, q in list(J.items()) if k.endswith('_l')]
for k in ('calf_l', 'foot_l', 'ball_l'): J[k] = J[k] + v3(0, CUB * (.55 if k == 'calf_l' else 1), 0)
AL = [v3(-.13, 1.13, -.17), v3(-.36, 1.52, -.40), v3(-.33, 1.98, -.34)]; NAL = uni(v3(.34, .10, 1))      # el ala derecha: hombro, codo y muñeca; y hacia dónde mira su plano
DAL = [uni(v3(-.17, -1, -.34)), uni(v3(.05, -1, -.22)), uni(v3(.27, -1, -.08))]; LAL = (1.38, 1.20, .98)      # los tres dedos, plegados para abajo, y su largo
def esqueleto():
    E = cb.Esqueleto(); a = J; f = lambda n, p, *q, **k: E.pon(n, p, *q, **k); f('pelvis', None, a['pelvis']); [f(n, p, a[n]) for n, p in (('spine_01', 'pelvis'), ('spine_02', 'spine_01'), ('spine_03', 'spine_02'), ('neck_01', 'spine_03'), ('Head', 'neck_01'))]; f('quijada', 'Head', HC + v3(0, -.05, .02))
    for l in 'lr': [f(f'{n}_{l}', p if p in ('spine_03', 'pelvis') else f'{p}_{l}', a[f'{n}_{l}']) for n, p in (('clavicle', 'spine_03'), ('upperarm', 'clavicle'), ('lowerarm', 'upperarm'), ('hand', 'lowerarm'), ('thigh', 'pelvis'), ('calf', 'thigh'), ('foot', 'calf'), ('ball', 'foot'))]
    for l, m in (('r', v3), ('l', lambda q: v3(q) * [-1, 1, 1])): f(f'ala_{l}_1', 'spine_03', m(AL[0])); f(f'ala_{l}_2', f'ala_{l}_1', m(AL[1])); [f(f'ala_{l}_{3 + j}', f'ala_{l}_2', m(AL[2])) for j in range(3)]
    for n, p in BRASAS: f('br_' + n, p, a.get(p, E.pos(p)))
    for i, (h, q, r) in enumerate(CASCOTES): f(f'cas_{i}', h, q)
    return E.cerrar()
HC = v3(0, 1.36, .40)
CASCOTES = [('spine_03', (.10, 1.06, -.05), .085), ('spine_03', (-.11, 1.02, -.02), .070), ('spine_03', (.02, .99, -.08), .060), ('spine_02', (.03, .79, -.12), .075), ('pelvis', (.07, .57, -.20), .080), ('pelvis', (-.08, .56, -.16), .062), ('thigh_l', (.26, .63, .0), .055), ('Head', (0, 1.36, .36), .050)]      # los cascotes que van adentro y saltan cuando se parte
BRASAS = [('pie_l', 'foot_l'), ('pie_r', 'foot_r'), ('pierna_l', 'calf_l'), ('pierna_r', 'calf_r'), ('muslo_l', 'thigh_l'), ('muslo_r', 'thigh_r'), ('pelvis', 'pelvis'), ('vientre', 'spine_02'), ('pecho', 'spine_03'), ('brazo_l', 'upperarm_l'), ('brazo_r', 'upperarm_r'), ('mano_l', 'lowerarm_l'), ('mano_r', 'lowerarm_r'), ('cabeza', 'Head'), ('ala', 'ala_r_1')]

# ------------------------------------------------------------------ los pedazos (cada uno cerrado y duro: de piedra no se dobla nada)
esp = lambda p: v3(p) * [-1, 1, 1]
def p_pelvis(b): b.huevo((0, .57, -.18), (.215, .150, .185), k=.03); b.huevo((.10, .55, -.26), (.13, .13, .12), k=.04, par=True); b.hueso((0, .62, -.30), (0, .50, -.44), .055, .030, k=.03); b.caja((0, .47, -.10), (.09, .06, .10), .02, k=.03)      # (el muñón de la cola)
def p_vientre(b):
    b.huevo((0, .78, -.12), (.165, .175, .150), k=.03); b.hueso((0, .66, -.17), (0, .92, -.10), .115, .150, k=.05)
    for y in (.72, .80): b.tubo([(-.14, y, .00), (0, y - .02, .045), (.14, y, .00)], (0, 0), op='surco', am=.020, k=.022)
def p_pecho(b):
    b.huevo((0, 1.04, -.03), (.285, .215, .225), k=.03); b.huevo((.125, 1.07, .125), (.145, .115, .080), k=.03, par=True); b.huevo((.15, 1.10, -.17), (.15, .16, .10), k=.04, par=True); b.hueso((0, 1.13, .02), (0, 1.19, .08), .145, .120, k=.05)
    for j, y in enumerate((.985, .925, .870)): b.tubo([(.255 - .02 * j, y + .05, -.03), (.20 - .01 * j, y, .10), (.06, y - .015, .165 - .02 * j)], (.021, .024, .019), k=.022, par=True)      # costillas
    b.tubo([(0, 1.17, .16), (0, 1.03, .200), (0, .93, .17)], (0, 0), op='surco', am=.030, k=.024); b.huevo((.018, 1.055, .200), (.040, .052, .055), k=.012, op='-')      # el hueco por donde se le ve la brasa
    for y in (1.10, 1.02, .94): b.huevo((0, y, -.235), (.035, .030, .040), k=.02)
def p_cuello(b): b.hueso((0, 1.17, .08), (0, 1.31, .28), .120, .098, k=.03); [b.tubo([(-.11, y, z - .02), (0, y - .06, z + .09), (.11, y, z - .02)], (0, 0), op='surco', am=.016, k=.018) for y, z in ((1.25, .15), (1.30, .21))]
def p_brazo(b): b.huevo((.315, 1.105, .04), (.135, .125, .130), k=.03); b.hueso((.33, 1.06, .04), (.485, .735, .06), .105, .080, k=.04); b.huevo((.395, .93, .085), (.085, .12, .080), k=.04)
def p_antebrazo(b):
    a, w = J['lowerarm_l'], J['hand_l']; b.huevo(a, (.085, .082, .085), k=.02); b.hueso(a, w, .088, .060, k=.03); b.huevo(mez(a, w, .30) + v3(.02, .0, -.01), (.085, .11, .085), k=.03); b.hueso(a + v3(.02, .0, -.05), a + v3(.06, .04, -.14), .038, .014, k=.02)
    b.lonja(w + v3(0, .0, .0), w + v3(-.02, -.10, .06), .070, .085, (0, .4, 1), .60, k=.03)      # la mano: tres dedos y el espolón, enganchados en la cornisa que ya no está
    for x, dx in ((.055, .055), (.005, .0), (-.045, -.045)): k0 = w + v3(-.02 + x, -.10, .055); b.hueso(k0, k0 + v3(dx * .5, .012, .070), .036, .032, k=.014); b.hueso(k0 + v3(dx * .5, .012, .070), k0 + v3(dx * .9, -.055, .130), .031, .024, k=.010); b.hueso(k0 + v3(dx * .9, -.055, .130), k0 + v3(dx, -.120, .150), .022, .006, k=.006)
    k0 = w + v3(-.075, -.06, .02); b.hueso(k0, k0 + v3(-.05, -.05, .055), .032, .026, k=.014); b.hueso(k0 + v3(-.05, -.05, .055), k0 + v3(-.06, -.12, .085), .022, .006, k=.006)
def p_muslo(b): a, c = J['thigh_r'] * [-1, 1, 1], J['calf_r'] * [-1, 1, 1]; b.huevo(a + v3(.03, .02, .02), (.150, .150, .150), k=.03); b.hueso(a, c + v3(-.02, -.03, -.03), .150, .098, k=.04); b.huevo(mez(a, c, .45) + v3(.02, -.03, .0), (.125, .115, .14), k=.04)
def p_pierna(b): a, c = J['calf_r'] * [-1, 1, 1], J['foot_r'] * [-1, 1, 1]; b.huevo(a, (.100, .098, .105), k=.02); b.hueso(a, c, .092, .058, k=.03); b.huevo(mez(a, c, .35) + v3(.01, .0, -.045), (.080, .125, .075), k=.03); b.tubo([a + v3(.0, -.06, .09), mez(a, c, .5) + v3(0, 0, .075), c + v3(0, .03, .055)], (.022, .020, .016), k=.02)
def p_pie(b):
    a, c = J['foot_r'] * [-1, 1, 1], J['ball_r'] * [-1, 1, 1]; b.hueso(a, a + v3(0, -.06, -.03), .068, .060, k=.03); b.hueso(a + v3(0, -.05, 0), c, .070, .072, k=.03); b.hueso(a + v3(0, -.10, -.04), a + v3(.01, -.165, -.125), .034, .010, k=.02)
    for x, dx, l in ((.065, .06, .9), (.0, .005, 1.05), (-.065, -.05, .95)): k0 = c + v3(x, .0, .03); b.hueso(k0, k0 + v3(dx * .6, .015, .085 * l), .042, .038, k=.014); b.hueso(k0 + v3(dx * .6, .015, .085 * l), k0 + v3(dx, -.030, .150 * l), .036, .026, k=.010); b.hueso(k0 + v3(dx, -.030, .150 * l), k0 + v3(dx * 1.1, -.058, .215 * l), .023, .005, k=.006)
def cornisa(b):
    """El pedazo de cornisa: dos molduras, el trébol tallado y la rotura de atrás."""
    b.caja((.415, CUB * .5, .09), (.150, CUB * .5 - .004, .200), .008, k=.004); b.caja((.415, CUB - .022, .10), (.176, .024, .226), .008, k=.004); b.caja((.415, .024, .085), (.164, .022, .210), .006, k=.004); b.tubo([(.24, CUB - .056, -.10), (.24, CUB - .056, .30), (.59, CUB - .056, .30), (.59, CUB - .056, -.10)], (.014, .014), k=.004, pasos=1)
    for x, y in ((.375, .066), (.455, .066), (.415, .098)): b.huevo((x, y, .296), (.026, .026, .022), k=.006, op='-')
    for c, r in (((.30, .10, -.12), .085), ((.45, .04, -.14), .080), ((.56, .13, -.10), .070), ((.58, .02, .28), .045), ((.26, .15, .31), .040)): b.huevo(c, (r, r * .8, r), cb.eje(v3(c) - v3(.4, .1, .1), (0, 1, .2)), k=.004, op='-')

# --- las tres caras, en sus ejes (el hocico a +z)
def base_cara(b): b.huevo((0, .02, -.03), (.115, .115, .125), k=.03)
def c_perro(b):
    base_cara(b); b.hueso((0, .010, .05), (0, -.030, .215), .084, .056, k=.03); b.huevo((.040, -.040, .185), (.040, .046, .062), k=.018, par=True); b.huevo((0, .012, .268), (.036, .027, .026), k=.012); b.huevo((.018, .008, .290), (.010, .009, .012), k=.005, op='-', par=True); b.huevo((.085, -.030, .055), (.042, .062, .062), k=.03, par=True)
    b.hueso((.020, .092, .088), (.112, .098, .025), .036, .026, k=.014, par=True); b.huevo((.062, .046, .104), (.036, .024, .036), k=.010, op='-', par=True); b.tubo([(0, .11, .10), (.0, .06, .14), (.0, .03, .20)], (0, 0), op='surco', am=.014, k=.014); [b.tubo([(.022, .038 - .020 * j, .165 + .024 * j), (.066, .022 - .026 * j, .140 + .024 * j)], (0, 0), op='surco', am=.012, k=.011, par=True) for j in range(3)]
    b.lonja((.080, .10, -.03), (.150, .300, -.085), .058, .010, (.55, -.1, 1), .34, k=.018); b.lonja((-.080, .10, -.03), (-.122, .190, -.055), .058, .046, (-.55, -.1, 1), .34, k=.018); b.huevo((-.135, .225, -.06), (.05, .04, .05), k=.004, op='-')      # (una oreja rota)
    [b.hueso((0, .125 - .030 * j, -.035 - .050 * j), (0, .195 - .045 * j, -.090 - .058 * j), .034, .006, k=.016) for j in range(4)]; b.hueso((.040, -.070, .215), (.046, -.128, .228), .015, .004, k=.008, par=True)      # la cresta y los colmillos
def c_monje(b):
    b.huevo((0, .025, -.030), (.130, .150, .122), k=.02); b.hueso((0, .095, -.055), (0, .225, -.190), .108, .046, k=.04); b.hueso((0, .220, -.185), (0, .150, -.330), .046, .010, k=.03); b.tubo([(0, .185, .03), (0, .245, -.10), (0, .275, -.20)], (.016, .020, .014), k=.012); b.hueso((0, -.10, -.06), (0, -.235, -.09), .135, .215, k=.05); b.huevo((0, -.005, .110), (.092, .135, .110), k=.012, op='-')      # la capucha con el pico caído, el hueco y la esclavina
    b.tubo([(0, .172, .060), (.075, .140, .078), (.112, .045, .080), (.106, -.060, .072), (.066, -.140, .070), (0, -.165, .078)], (.022, .026, .027, .026, .024, .024), k=.012, par=True)      # el ruedo
    b.huevo((0, .000, .025), (.088, .116, .105), k=.012); b.hueso((0, .040, .120), (0, -.010, .148), .016, .023, k=.014); b.hueso((.020, .062, .110), (.072, .044, .098), .019, .015, k=.012, par=True); b.huevo((.038, .030, .125), (.028, .022, .028), k=.008, op='-', par=True); b.huevo((.054, -.034, .085), (.028, .044, .030), k=.014, op='hincha', am=-.014, par=True)
    b.huevo((0, -.075, .125), (.044, .052, .050), k=.010, op='-'); b.tubo([(-.056, -.055, .095), (-.05, -.115, .095), (0, -.130, .110), (.05, -.115, .095), (.056, -.055, .095)], (.013, .015, .017, .015, .013), k=.012)
    for y0, y1, z1 in ((.12, .10, -.20), (.05, .02, -.18), (-.03, -.08, -.17), (-.11, -.20, -.16)): b.tubo([(.112 - .02 * (y0 > .1), y0, .05), (.148 - .03 * (y0 > .1), (y0 + y1) / 2 + .01, -.06), (.10, y1, z1)], (0, 0), op='surco', am=.018, k=.016, par=True)
    for x in (0, .09, .17): b.tubo([(x, -.15, .02 - .3 * x), (x * 1.25, -.27, .06 - .4 * x)], (0, 0), op='surco', am=.016, k=.018, par=x > 0)
def c_cabra(b):
    base_cara(b); b.hueso((0, .030, .04), (0, -.050, .205), .080, .046, k=.03); b.huevo((0, -.045, .235), (.040, .034, .028), k=.014); b.huevo((.060, .050, .085), (.030, .020, .030), k=.010, op='-', par=True); b.hueso((.030, .092, .070), (.100, .070, .040), .028, .022, k=.014, par=True); b.tubo([(.012, .07, .11), (.016, .01, .175)], (0, 0), op='surco', am=.010, k=.012, par=True)
    b.lonja((.100, .045, -.02), (.215, -.005, -.04), .036, .014, (0, .3, 1), .45, k=.014, par=True); b.hueso((0, -.095, .115), (0, -.235, .125), .046, .010, k=.02); b.hueso((.02, -.09, .13), (.035, -.18, .15), .028, .008, k=.014, par=True)
    cu = [(.045, .115, .01), (.080, .215, -.05), (.115, .250, -.170), (.135, .190, -.275), (.140, .095, -.300)]; b.tubo(cu, (.044, .040, .033, .024, .010), k=.012); b.tubo([v3(q) * [-1, 1, 1] for q in cu[:3]], (.044, .040, .034), k=.012)      # (un cuerno entero y el otro partido)
    for j in range(5): q = cb.curva(np.array(cu), 21)[3 + 3 * j]; b.huevo(q, (.050 - .004 * j,) * 3, k=.004, op='hincha', am=.004)
KC = 1.32; RC = ry(0) @ rx(gr(6))
def cara_a(P): return HC + (RC @ (np.asarray(P, float) * KC).T).T

# ------------------------------------------------------------------ la pintura de la piedra
def pinta(V, N, hon, clave=1.0):
    """Lo que moja la lluvia queda claro; lo que no, junta costra negra. Y del canto de cada cosa bajan los churretes."""
    n1, n2, n3 = ru(V, 5, 3, 1), ru(V, 15, 2, 4), ru(V, 40, 2, 9); arr = sua(-.25, .75, N[:, 1]); c = capa(tono(len(V), C['caliza']), C['clara'], np.clip(.75 * arr + .45 * hon + .3 * n1, 0, 1)); c = capa(c, C['sombra'], .75 * sua(.05, -.7, N[:, 1])); c = capa(c, C['costra'], .85 * np.clip(-hon * 1.35 - .05, 0, 1)); c = capa(c, C['costra2'], .70 * sua(-.15, -.8, N[:, 1] + .3 * n1))
    c = capa(c, C['costra2'], .62 * sua(.10, .26, ru(V * [1, .7, 1], 4.6, 2, 77)) * sua(.75, .35, N[:, 1])); ch = ru(V * [1, .13, 1], 10.5, 2, 21); c = capa(c, C['costra'], .92 * sua(.06, .22, ch) * sua(.80, .25, N[:, 1]) * sua(-.75, -.1, N[:, 1]) * clave); c = capa(c, C['liquen'], .60 * sua(.22, .36, ru(V, 9, 2, 33)) * arr); c = capa(c, C['musgo'], .5 * sua(.25, .4, ru(V, 6, 2, 41)) * sua(.6, .2, V[:, 1])); return np.clip(c * (1 + .10 * n3 + .06 * n2)[:, None], 0, 1)
def pieza(E, L, f, hueso, n, n2, sep=.066, h=.0085, grupo=0, parte=0, espeja=False, cara=False, fino=None, nombre='piedra', ang=30, giro=.10, hh=5):
    """Esculpe, cincela, pinta y pega un pedazo a su hueso."""
    b = Barro(); f(b); V, N, T = b.cocer(h * (1 if not cara else .75)); hon = cb.hondura(V, N, T, hh); V, Nc, j = al.cincel(V, N, T, sep * (.62 if cara else 1), .85, 3 + n % 7, giro)
    if cara: V, N = cara_a(V), (RC @ N.T).T; Nc = (RC @ Nc.T).T
    if espeja: V, N, T = cb.espejar(V, N, T); Nc = Nc * [-1, 1, 1]
    t = np.random.default_rng(n).uniform(.80, 1.12, j.max() + 1)[j]; c = pinta(V, uni(N * .5 + Nc * .5), hon) * t[:, None]; c = capa(c * (.74 if grupo == 2 and cara else .92 if cara else 1), C['costra'], (.75 if grupo == 2 else .35) * cara * sua(-.10, .22, ru(V * [1, .35, 1], 8, 2, 5 + grupo)) * sua(.10, -.06, (V - HC)[:, 2])); fi = None if fino is None else fino(V); X, Nn, F, D = cb.pareja(V, Nc, T, n, fi, dict(c=cb.lineal(np.clip(c, 0, 1)))); V2, N2, F2, D2, ix = al.cantos(X, F, ang, D); p = cb.Trozo(V2, N2, F2, cb.srgb(D2['c']), (.92, 0, 0, 0), *cb.pegado(len(V2), E[hueso]), parte, grupo, T2=al.liviana_partida(X, Nn, F, V2, N2, ix, n2), nombre=nombre); p.hueso = hueso; L.append(p); _base[(hueso, grupo)] = (b, cara, espeja); return p
_base = {}

# ------------------------------------------------------------------ las grietas con brasa
def grieta(E, L, hueso, br, pts, ancho=.030, grupo=0, sale=.006, col=None, seg=.055, dado=1, rama=.5):
    """Una raja que zigzaguea por la piel de un pedazo: una tira que brilla, pegada a un hueso `br_` que la mete adentro de la piedra cuando está apagada."""
    b, cara, esj = _base[(hueso, grupo)]; d = np.random.default_rng(dado); P = np.array(pts, float); q = cb.curva(P, max(3, int(np.linalg.norm(np.diff(P, axis=0), axis=1).sum() / seg) + 1)); q[1:-1] += d.normal(0, ancho * .55, q[1:-1].shape)
    loc = (lambda X: (X - HC) @ RC / KC) if cara else (lambda X: X * [-1, 1, 1]) if esj else (lambda X: X); mun = (lambda X: cara_a(X)) if cara else (lambda X: X * [-1, 1, 1]) if esj else (lambda X: X)
    def piel(X):
        X = loc(X)
        for _ in range(8): X = X - b.n(X) * b.d(X)[:, None]
        n = b.n(X); return mun(X), (RC @ n.T).T if cara else n * [-1, 1, 1] if esj else n
    X, N = piel(q); t = uni(np.gradient(X, axis=0)); l = uni(np.cross(t, N)); m = len(X); w = ancho * (1 - .75 * np.abs(np.linspace(-1, 1, m)) ** 3) * d.uniform(.7, 1.25, m); V = np.stack([X - l * w[:, None] / 2, X + l * w[:, None] / 2], 1).reshape(-1, 3) + np.repeat(N, 2, 0) * sale; T = np.array([f for i in range(m - 1) for f in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32); NN = np.repeat(N, 2, 0)
    if (np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]]) @ NN[0]) < 0: T = T[:, ::-1].copy()
    I = sorted(set(list(range(0, m, 2)) + [m - 1])); T2 = np.array([f for a, b_ in zip(I[:-1], I[1:]) for f in ((2 * a, 2 * a + 1, 2 * b_ + 1), (2 * a, 2 * b_ + 1, 2 * b_))], np.int32); T2 = T2 if (np.cross(V[T2[0, 1]] - V[T2[0, 0]], V[T2[0, 2]] - V[T2[0, 0]]) @ NN[0]) > 0 else T2[:, ::-1].copy()
    k = d.uniform(0, 1, 2 * m); c = capa(tono(2 * m, C['brasa']), C['brasa2'], .6 * k); L.append(cb.Trozo(V, NN, T, c, al.brillo(.20 + .16 * k, .8), *cb.pegado(2 * m, E['br_' + br]), 0, grupo, T2=T2, nombre='grieta'))
    if rama and m > 4 and d.random() < rama: i = int(d.integers(1, m - 2)); e = uni(l[i] * d.choice([-1, 1]) + t[i] * .5); grieta(E, L, hueso, br, [X[i], X[i] + e * .09, X[i] + e * .17 + t[i] * .05], ancho * .75, grupo, sale, col, seg, dado + 50, 0)
def grietas(E, L):
    J_ = J; g = lambda *a, **k: grieta(E, L, *a, **k); m = lambda q, l: v3(q) if l == 'l' else v3(q) * [-1, 1, 1]
    for l in 'lr':
        y = CUB if l == 'l' else 0; g(f'foot_{l}', f'pie_{l}', [m((.35, .20 + y, .0), l), m((.40, .13 + y, .10), l), m((.43, .10 + y, .22), l)], .030, dado=3 + (l == 'l')); a, c = J_[f'calf_{l}'], J_[f'foot_{l}']; e = v3(0, 0, .10); g(f'calf_{l}', f'pierna_{l}', [mez(a, c, .92) + e * .6, mez(a, c, .6) + e + m((.03, 0, 0), l), mez(a, c, .32) + e + m((-.03, 0, 0), l), a + e + m((.02, 0, 0), l)], .034, dado=9 + (l == 'l')); g(f'calf_{l}', f'pierna_{l}', [mez(a, c, .75) + m((.09, 0, -.02), l), mez(a, c, .45) + m((.11, 0, 0), l), mez(a, c, .2) + m((.10, 0, .02), l)], .028, dado=13 + (l == 'l'))
        a, c = J_[f'thigh_{l}'], J_[f'calf_{l}']; g(f'thigh_{l}', f'muslo_{l}', [c + m((.05, .05, .0), l), mez(a, c, .6) + m((.09, .08, .0), l), mez(a, c, .25) + m((.10, .09, 0), l)], .034, dado=17 + (l == 'l')); g(f'thigh_{l}', f'muslo_{l}', [c + m((0, -.02, .10), l), mez(a, c, .55) + m((.05, -.02, .13), l), mez(a, c, .2) + m((.06, 0, .15), l)], .030, dado=23 + (l == 'l'))
        a, c, w = J_[f'upperarm_{l}'], J_[f'lowerarm_{l}'], J_[f'hand_{l}']; g(f'upperarm_{l}', f'brazo_{l}', [c + m((.02, .05, .08), l), mez(a, c, .5) + m((.02, 0, .10), l), a + m((.03, .06, .10), l)], .034, dado=31 + (l == 'l')); g(f'lowerarm_{l}', f'mano_{l}', [w + v3(0, .03, .07), mez(c, w, .55) + m((.03, .02, .09), l), mez(c, w, .15) + m((.02, 0, .09), l)], .032, dado=37 + (l == 'l'))
    g('pelvis', 'pelvis', [(-.16, .55, -.05), (-.05, .60, .0), (.08, .57, .0), (.18, .62, -.08)], .030, dado=41); g('spine_02', 'vientre', [(-.02, .66, .0), (.04, .74, .03), (-.03, .83, .03), (.02, .92, .03)], .036, dado=43); g('spine_02', 'vientre', [(.12, .70, -.05), (.14, .80, -.05), (.10, .90, -.02)], .028, dado=44)
    for i, q in enumerate(([(.02, 1.06, .20), (-.10, 1.10, .20), (-.20, 1.16, .12)], [(.02, 1.06, .20), (.12, 1.00, .20), (.24, 1.02, .10)], [(.02, 1.03, .20), (.0, .93, .18), (-.05, .86, .14)], [(.02, 1.08, .20), (.06, 1.15, .15), (.05, 1.22, .10)], [(-.12, 1.20, -.10), (-.04, 1.08, -.22), (.06, .98, -.22)], [(-.04, 1.08, -.22), (-.16, 1.02, -.20), (-.24, .96, -.12)])): g('spine_03', 'pecho', q, .036, dado=51 + i)
    g('ala_r_1', 'ala', [AL[0] + v3(.02, .06, .07), mez(AL[0], AL[1], .5) + v3(0, 0, .07), AL[1] + v3(.02, 0, .06)], .028, dado=81); g('ala_r_1', 'ala', [AL[0] + v3(-.05, .10, -.06), mez(AL[0], AL[1], .6) + v3(-.02, 0, -.07)], .026, dado=83, rama=0)
    b = v3(.018, 1.052, .172); V, N, T = cb.esfera(4, 7); L.append(cb.Trozo(b + V * [.040, .050, .030], N, T, capa(tono(len(V), C['brasa']), C['brasa2'], .7), al.brillo(np.full(len(V), .42), .8), *cb.pegado(len(V), E['br_pecho']), 0, 0, nombre='grieta'))      # el corazón
    for k in (1, 2, 3): g('Head', 'cabeza', [cara_a(q) for q in ((.03, -.10, .09), (.075, -.03, .10), (.085, .06, .07), (.06, .13, .02))], .026, k, dado=61 + k); g('Head', 'cabeza', [cara_a(q) for q in ((-.08, .10, .06), (-.10, .03, .04), (-.11, -.06, .0))], .026, k, dado=71 + k, rama=0)
    ojos = {1: (.062, .045, .106), 2: (.040, .032, .116), 3: (.062, .050, .086)}      # los ojos: dos huecos encendidos
    for k, q in ojos.items():
        for s in (1, -1): V, N, T = cb.esfera(3, 6); ta = v3(.027, .017, .012) * (1.1 if k != 2 else 1.0); X = cara_a(v3(q) * [s, 1, 1] + V * ta); L.append(cb.Trozo(X, (RC @ N.T).T, T, C['brasa2'], al.brillo(np.full(len(V), .50), .8), *cb.pegado(len(V), E['br_cabeza']), 1, k, nombre='ojo'))
def churretes(E, L):
    """Los chorreones negros: donde el agua rompe un canto y baja. Cada uno es una lengua oscura pegada a la piedra que cae a plomo por la piel del pedazo hasta que se queda sin pared."""
    d = np.random.default_rng(77); cu = {'spine_03': (9, .30), 'pelvis': (4, .18), 'neck_01': (2, .12), 'upperarm_l': (3, .30), 'upperarm_r': (3, .30), 'lowerarm_l': (3, .28), 'lowerarm_r': (3, .28), 'thigh_l': (4, .20), 'thigh_r': (4, .20), 'calf_l': (3, .32), 'calf_r': (3, .32), 'Head': (5, .22), 'ala_r_1': (2, .22), 'ala_r_2': (3, .30), 'ala_l_1': (2, .20), 'ala_l_2': (3, .30), 'spine_02': (2, .16)}
    for p in [q for q in L if q.nombre in ('piedra', 'ala_hueso')]:
        gr_ = int(p.grupo[0]); b, cara, esj = _base[(p.hueso, gr_)]; n, la = cu.get(p.hueso, (0, 0)); loc = (lambda X: (X - HC) @ RC / KC) if cara else (lambda X: X * [-1, 1, 1]) if esj else (lambda X: X); mun = (lambda X: cara_a(X)) if cara else (lambda X: X * [-1, 1, 1]) if esj else (lambda X: X)
        def piel(X):
            X = loc(X[None])
            for _ in range(6): X = X - b.n(X) * b.d(X)[:, None]
            q = b.n(X); return mun(X)[0], uni((RC @ q.T).T if cara else q * [-1, 1, 1] if esj else q)[0]
        k = np.where((p.N[:, 1] > .12) & (p.N[:, 1] < .72))[0]
        if not n or not len(k): continue
        k = d.permutation(k); puestos = []
        for i in k:
            if len(puestos) >= n: break
            if any(np.linalg.norm(p.V[i] - q) < .125 for q in puestos): continue
            X, N = piel(p.V[i]); Q, M = [X], [N]; largo = la * d.uniform(.9, 1.6); paso_ = .050
            for _ in range(int(largo / paso_)):
                t = -UP - N * (-UP @ N); m = np.linalg.norm(t)
                if m < .35 or N[1] < -.55: break
                X, N = piel(X + t / m * paso_ + uni(np.cross(N, UP)) * d.normal(0, .006)); Q.append(X); M.append(N)
            if len(Q) < 4: continue
            puestos.append(p.V[i]); Q, M = np.array(Q), np.array(M); m = len(Q); u = np.linspace(0, 1, m); w = d.uniform(.050, .088) * np.interp(u, [0, .12, .45, 1], [.50, 1, .70, .12]); l = uni(np.cross(np.gradient(Q, axis=0), M)); V = np.stack([Q - l * w[:, None] / 2, Q + l * w[:, None] / 2], 1).reshape(-1, 3) + np.repeat(M, 2, 0) * .011; T = np.array([f for i in range(m - 1) for f in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32); I = sorted(set(list(range(0, m, 2)) + [m - 1])); T2 = np.array([f for a, b_ in zip(I[:-1], I[1:]) for f in ((2 * a, 2 * a + 1, 2 * b_ + 1), (2 * a, 2 * b_ + 1, 2 * b_))], np.int32); NN = np.repeat(M, 2, 0)
            for R in (T, T2):
                mal = (np.cross(V[R[:, 1]] - V[R[:, 0]], V[R[:, 2]] - V[R[:, 0]]) * NN[R[:, 0]]).sum(1) < 0; R[mal] = R[mal][:, ::-1]
            L.append(cb.Trozo(V, NN, T, capa(tono(2 * m, C['costra']), C['costra2'], .35 * np.repeat(u, 2)), (.95, 0, 0, 0), *cb.pegado(2 * m, E[p.hueso]), 0, gr_, T2=T2, nombre='churrete')); L[-1].hueso = p.hueso
def tizna(L, r=.062):
    """El borde quemado de cada raja: la piedra se ennegrece a su alrededor (así la raja se lee como hueco y no como pintura)."""
    from scipy.spatial import cKDTree
    for p in L:
        if not hasattr(p, 'hueso') or p.nombre in ('ala', 'nervio', 'cano', 'grapa', 'churrete', 'cascote'): continue
        q = [x.V for x in L if x.nombre == 'grieta' and x.grupo[0] in (0, p.grupo[0])]; d = cKDTree(np.concatenate(q)).query(p.V)[0]; p.col = capa(p.col, C['costra'], .80 * np.clip(1 - d / r, 0, 1) ** .7)
def cascotes(E, L):
    for i, (h, q, r) in enumerate(CASCOTES): d = np.random.default_rng(90 + i); V, N, T = cb.esfera(3, 5); X = V * (r * d.uniform(.72, 1.12, (len(V), 1))) * d.uniform(.75, 1.15, 3); X[:, 1] *= .8; Xf = X[T].reshape(-1, 3); a = X[T[:, 1]] - X[T[:, 0]]; b = X[T[:, 2]] - X[T[:, 0]]; nn = uni(np.cross(a, b)); nn = nn * np.sign((nn * X[T].mean(1)).sum(1))[:, None]; F = np.arange(len(Xf), dtype=np.int32).reshape(-1, 3); mal = (np.cross(Xf[F[:, 1]] - Xf[F[:, 0]], Xf[F[:, 2]] - Xf[F[:, 0]]) * nn).sum(1) < 0; F[mal] = F[mal][:, ::-1]; c = capa(tono(len(T), C['clara']), C['caliza'], d.random(len(T))); c = capa(c, C['costra2'], .8 * (d.random(len(T)) < .25)); L.append(cb.Trozo(Xf + v3(q), np.repeat(nn, 3, 0), F, np.repeat(c, 3, 0), (.92, 0, 0, 0), *cb.pegado(len(Xf), E[f'cas_{i}']), 0, 0, nombre='cascote')); L[-1].hueso = f'cas_{i}'
def nucleos(E, L):
    """La brasa que se le ve en las coyunturas cuando se dobla."""
    for h, br, c, r in [('foot_' + l, 'pie_' + l, J['foot_' + l], .056) for l in 'lr'] + [('calf_' + l, 'pierna_' + l, J['calf_' + l], .088) for l in 'lr'] + [('thigh_' + l, 'muslo_' + l, J['thigh_' + l], .125) for l in 'lr'] + [('upperarm_' + l, 'brazo_' + l, J['upperarm_' + l] - v3(.03 if l == 'l' else -.03, 0, 0), .105) for l in 'lr'] + [('lowerarm_' + l, 'mano_' + l, J['lowerarm_' + l], .074) for l in 'lr'] + [('spine_02', 'vientre', v3(0, .68, -.15), .125), ('spine_02', 'vientre', v3(0, .92, -.07), .140), ('Head', 'cabeza', v3(0, 1.32, .30), .090)]:
        V, N, T = cb.esfera(4, 6); n1 = ru(V + c, 6, 2, 3); L.append(cb.Trozo(c + V * r, N, T, capa(tono(len(V), C['brasa'] * .7), C['brasa2'], sua(-.1, .4, n1)), al.brillo(.12 + .14 * sua(-.1, .4, n1), .9), *cb.pegado(len(V), E['br_' + br]), 0, 0, nombre='nucleo')); L[-1].T2 = cb.colapsa(V, N, T, 14)

# ------------------------------------------------------------------ las alas de losa
def losa(E, L, hueso, a, d, largo, ancho, m, grupo, j, dado=1):
    """Un dedo del ala con su membrana de piedra: el nervio claro y, colgando de él hacia el lomo, una losa ahuecada con la costra negra en el hueco y el canto mordido. m: espejo para la izquierda."""
    r = np.random.default_rng(dado); lado = uni(np.cross(NAL, d)); lado = lado if lado @ v3(1, 0, -.6) > 0 else -lado; ts = np.array([0, .10, .24, .40, .56, .72, .87, 1.0]); us = np.array([0, .30, .66, 1.0]); nr, nc = len(ts), len(us); W = ancho * np.array([.34, .82, 1.0, .96, .80, .54, .25, .02]); mord = np.ones(nr); mord[r.choice([2, 3, 4, 5], 2, False)] = r.uniform(.72, .86, 2)
    en = lambda t: a + d * largo * t + NAL * (-.10 * math.sin(math.pi * t) * largo * .35); hu = np.array([0, -.011, -.012, .004]); gr_ = np.array([.018, .012, .010, .012]); V, N, T, T2, c = [], [], [], [], []; tt, uu = [q.reshape(-1) for q in np.meshgrid(ts, us, indexing='ij')]
    red = lambda F, C, k: [k + i * nc + q for a0, a1 in zip(F[:-1], F[1:]) for b0, b1 in zip(C[:-1], C[1:]) for i, q in ((a0, b0), (a0, b1), (a1, b1), (a0, b0), (a1, b1), (a1, b0))]
    for s in (1, -1):
        k = nr * nc * (s < 0); P = np.array([en(t) + lado * W[i] * mord[i] ** (u > .9) * u + NAL * s * (gr_[q] + hu[q] * (t > .05)) - d * largo * .05 * math.sin(math.pi * u) * (t > .4) for i, t in enumerate(ts) for q, u in enumerate(us)]); I = np.array(red(range(nr), range(nc), 0), np.int32).reshape(-1, 3); I2 = np.array(red((0, 2, 4, 6, 7), (0, 2, 3), 0), np.int32).reshape(-1, 3); nn = cb.normales_malla(P, I)
        if (nn @ (NAL * s)).sum() < 0: I, I2, nn = I[:, ::-1].copy(), I2[:, ::-1].copy(), -nn
        n1, n2 = ru(P * [3, .5, 3], 5, 2, dado), ru(P, 13, 2, dado + 3); q = capa(tono(len(P), C['caliza']), C['clara'], np.clip(.55 * (uu < .1) + .60 * (uu > .9) + .5 * n1 + .35 * sua(.4, 1, tt), 0, 1)); hueco = np.exp(-((uu - .46) / .26) ** 2); q = capa(q, C['costra'], np.clip(hueco * (.85 + 1.6 * n1) * (1.05 - .45 * tt), 0, .95)); q = capa(q, C['costra2'], .75 * sua(.16, .0, tt)); q = capa(q, C['liquen'], .55 * sua(.12, .3, n2) * sua(.3, .8, tt)); V.append(P); N.append(nn); T.append(I + k); T2.append(I2 + k); c.append(q * (.86 if s < 0 else 1.0))
    k = nr * nc; F = lambda R: [f for a0, a1 in zip(R[:-1], R[1:]) for f in ((a0 * nc + nc - 1, k + a0 * nc + nc - 1, k + a1 * nc + nc - 1), (a0 * nc + nc - 1, k + a1 * nc + nc - 1, a1 * nc + nc - 1))]; V, N, c = np.concatenate(V), np.concatenate(N), np.clip(np.concatenate(c), 0, 1); can = np.array(F(range(nr)), np.int32); can2 = np.array(F((0, 2, 4, 6, 7)), np.int32)
    for t in (can, can2): mal = np.cross(V[t[:, 1]] - V[t[:, 0]], V[t[:, 2]] - V[t[:, 0]]) @ lado < 0; t[mal] = t[mal][:, ::-1]
    T, T2 = np.concatenate(T + [can]), np.concatenate(T2 + [can2]); f = (lambda X: X * [-1, 1, 1]) if m else (lambda X: X); g = (lambda X: X[:, ::-1].copy()) if m else (lambda X: X); L.append(cb.Trozo(f(V), f(N), g(T), c, (.92, 0, .06, 0), *cb.pegado(len(V), E[hueso]), 0, grupo, T2=g(T2), nombre='ala')); L[-1].hueso = hueso
    P = np.array([en(t) for t in np.linspace(-.02, .99, 6)]); Vn, Nn, Tn, T2n, ix, an_ = al.manga(P, np.interp(np.linspace(0, 1, 6), [0, .15, 1], [.044, .036, .012]), 6, NAL, [0, 2, 5], 2, 1.0); cn = capa(capa(tono(len(Vn), C['clara']), C['caliza'], sua(-.1, .4, ru(Vn, 12, 2, dado))), C['costra2'], .6 * (ix < .5)); L.append(cb.Trozo(f(Vn), f(Nn), g(Tn), cn, (.9, 0, 0, 0), *cb.pegado(len(Vn), E[hueso]), 0, grupo, T2=g(T2n), nombre='nervio')); L[-1].hueso = hueso
def alas(E, L):
    def hueso_ala(b, i, k=1.0): a, c = AL[i], AL[i + 1]; r = ((.075, .056), (.058, .046))[i]; b.huevo(a, (r[0] * 1.15,) * 3, k=.02); b.hueso(a, mez(a, c, k), *r, k=.02); b.huevo(mez(a, c, .3 * k), (r[0] * 1.15, r[0] * 1.6, r[0] * 1.15), k=.03)
    pieza(E, L, lambda b: hueso_ala(b, 0), 'ala_r_1', 90, 40, .055, .0085, nombre='ala_hueso'); pieza(E, L, lambda b: (hueso_ala(b, 1), b.hueso(AL[2], AL[2] + v3(.05, .10, .06), .040, .010, k=.02)), 'ala_r_2', 90, 40, .055, .0085, nombre='ala_hueso')
    for j in range(3): losa(E, L, f'ala_r_{3 + j}', AL[2] - NAL * .034 * j, DAL[j], LAL[j], (.34, .33, .30)[j], False, 0, j, dado=11 + j)
    # la izquierda entera (la campeona) y la rota: el hombro, medio antebrazo y un jirón de losa
    pieza(E, L, lambda b: hueso_ala(b, 0), 'ala_l_1', 90, 40, .055, .0085, 4, espeja=True, nombre='ala_hueso'); pieza(E, L, lambda b: (hueso_ala(b, 1), b.hueso(AL[2], AL[2] + v3(.05, .10, .06), .040, .010, k=.02)), 'ala_l_2', 90, 40, .055, .0085, 4, espeja=True, nombre='ala_hueso')
    for j in range(3): losa(E, L, f'ala_l_{3 + j}', AL[2] - NAL * .034 * j, DAL[j], LAL[j], (.34, .33, .30)[j], True, 4, j, dado=21 + j)
    def roto(b):
        hueso_ala(b, 0); a, c = AL[1], AL[2]; q = mez(a, c, .52); b.huevo(a, (.066,) * 3, k=.02); b.hueso(a, q, .058, .050, k=.02)
        for n, s in ((v3(.5, .8, .5), .0), (v3(-.8, .7, -.1), .025)): b.caja(q + uni(n) * (.060 + s), (.14, .14, .06), .004, cb.eje(uni(n)), k=.004, op='-')
    pieza(E, L, roto, 'ala_l_1', 150, 60, .050, .0085, 5, espeja=True, nombre='ala_hueso'); v = uni(UP - NAL * (NAL @ UP)); u = uni(np.cross(NAL, v)); u = u if u[0] < 0 else -u; en = lambda q: AL[1] + u * q[0] + v * q[1] - NAL * .02
    laja(E, L, 'ala_l_1', [en(q) for q in ((.02, .06), (.13, -.03), (.10, -.15), (.045, -.12), (.03, -.40), (-.045, -.27), (-.10, -.55), (-.165, -.36), (-.215, -.50), (-.30, -.34), (-.20, -.20))], .017, True, 5, 7)
def triangula(P):
    """Los triángulos de un polígono plano cualquiera (recorta orejas). P: n x 2."""
    I = list(range(len(P))); cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); I = I if sum(P[i][0] * P[i - 1][1] - P[i - 1][0] * P[i][1] for i in I) < 0 else I[::-1]; T = []
    while len(I) > 3:
        for k in range(len(I)):
            a, b, c = I[k - 1], I[k], I[(k + 1) % len(I)]
            if cr(P[a], P[b], P[c]) > 0 and not any(cr(P[a], P[b], P[q]) >= 0 and cr(P[b], P[c], P[q]) >= 0 and cr(P[c], P[a], P[q]) >= 0 for q in I if q not in (a, b, c)): T.append((a, b, c)); I.pop(k); break
        else: break
    return T + [tuple(I)]
def laja(E, L, hueso, Q, g, m, grupo, dado=1):
    """Un pedazo de losa roto: el contorno Q en su plano, dos caras y el canto de la rotura, más claro."""
    Q = np.array(Q); n = uni(np.cross(Q[3] - Q[0], Q[7] - Q[0])); n = n if n @ NAL > 0 else -n; ex = uni(Q[1] - Q[0]); ey = np.cross(n, ex); T = triangula([(q @ ex, q @ ey) for q in Q]); k = len(Q); V, N, F, c = [], [], [], []; ce = Q.mean(0)
    for s in (1, -1): X = Q + n * s * g; n1 = ru(X * [3, .5, 3], 5, 2, dado); q = capa(tono(k, C['caliza']), C['costra'], np.clip(.35 + 1.6 * n1 + .4 * sua(.30, .05, np.linalg.norm(Q - ce, axis=1)), 0, .9)); V.append(X); N.append(np.tile(n * s, (k, 1))); c.append(q); F += [[a + (k if s < 0 else 0) for a in t] for t in T]
    r = 2 * k
    for i in range(k): a, b = Q[i], Q[(i + 1) % k]; nn = uni(np.cross(b - a, n)); nn = nn if nn @ ((a + b) / 2 - ce) > 0 else -nn; V.append(np.array([a + n * g, b + n * g, b - n * g, a - n * g])); N.append(np.tile(nn, (4, 1))); c.append(tono(4, C['clara'] * (.92 + .1 * (i % 2)))); F += [[r, r + 1, r + 2], [r, r + 2, r + 3]]; r += 4
    V, N, c, F = np.concatenate(V), np.concatenate(N), np.concatenate(c), np.array(F, np.int32); f = (lambda X: X * [-1, 1, 1]) if m else (lambda X: X); V, N = f(V), f(N); mal = (np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]) * N[F[:, 0]]).sum(1) < 0; F[mal] = F[mal][:, ::-1]; L.append(cb.Trozo(V, N, F, c, (.92, 0, 0, 0), *cb.pegado(len(V), E[hueso]), 0, grupo, nombre='ala')); L[-1].hueso = hueso

# ------------------------------------------------------------------ todo junto
def malla():
    E = esqueleto(); L = []; m = lambda f: (lambda b: f(b)); P = lambda f, hu, n, n2, **k: pieza(E, L, f, hu, n, n2, **k)
    P(p_pelvis, 'pelvis', 220, 110); P(p_vientre, 'spine_02', 210, 90); P(p_pecho, 'spine_03', 540, 290, sep=.060); P(p_cuello, 'neck_01', 130, 54)
    for l, e in (('l', False), ('r', True)): P(p_brazo, f'upperarm_{l}', 174, 84, espeja=e); P(p_antebrazo, f'lowerarm_{l}', 300, 172, espeja=e, sep=.052, h=.0075); P(p_muslo, f'thigh_{l}', 176, 90, espeja=e)
    def sube(f, dy): return lambda b: (b.entra(np.eye(3), v3(0, dy, 0)), f(b), b.sale())
    P(p_pierna, 'calf_r', 170, 76, espeja=True); q = P(p_pie, 'foot_r', 270, 146, espeja=True, sep=.050, h=.0075); w = sua(J['ball_r'][2] - .030, J['ball_r'][2] + .030, q.V[:, 2]); q.H = np.tile([E['foot_r'], E['ball_r'], 0, 0], (len(w), 1)); q.W = np.stack([1 - w, w, 0 * w, 0 * w], 1); P(lambda b: _pierna_l(b), 'calf_l', 170, 76); P(sube(p_pie, CUB), 'foot_l', 270, 142, sep=.050, h=.0075)
    b = Barro(); cornisa(b); V, N, T = b.cocer(.0070); hon = cb.hondura(V, N, T); c = pinta(V, N, hon, .7); X, Nn, F, D = cb.pareja(V, N, T, 300, None, dict(c=cb.lineal(c))); V2, N2, F2, D2, ix = al.cantos(X, F, 32, D); L.append(cb.Trozo(V2, N2, F2, cb.srgb(D2['c']), (.92, 0, 0, 0), *cb.pegado(len(V2), E['foot_l']), 0, 0, T2=al.liviana_partida(X, Nn, F, V2, N2, ix, 84), nombre='cornisa')); L[-1].hueso = 'foot_l'
    for k, f in ((1, c_perro), (2, c_monje), (3, c_cabra)): P(f, 'Head', 560, 390, grupo=k, parte=1, cara=True, sep=.050, h=.0070, fino=lambda V: 1 + .5 * sua(.36, .50, V[:, 2]))
    # el caño de plomo, la grapa de hierro con que estaba agarrada al muro
    boca = {1: (0, -.078, .175), 2: (0, -.075, .090), 3: (0, -.085, .150)}
    for k, q in boca.items():
        a = cara_a(q); d = uni(RC @ v3(.04, -.16, 1)); n = 9; an_ = np.radians(np.linspace(-108, 108, n)); u = uni(np.cross(UP, d)); w = np.cross(d, u); lar = (.24, .22, .22)[k - 1]; V, N, T, c = [], [], [], []
        for s, r in ((1, .052), (-1, .040)):
            k0 = sum(len(x) for x in V)
            for t in (0, .5, 1.0): V.append(np.array([a + d * lar * t + (u * math.sin(x) - w * math.cos(x)) * (r + .010 * (t == 1.0) * (s > 0)) for x in an_])); N.append(np.array([(u * math.sin(x) - w * math.cos(x)) * s for x in an_])); c.append(np.tile(C['plomo2'] if (t == 1.0 and s > 0) else C['plomo'] * (1 if s > 0 else .45), (n, 1)))
            T += [f for j in range(2) for i in range(n - 1) for f in ((k0 + j * n + i, k0 + j * n + i + 1, k0 + (j + 1) * n + i + 1), (k0 + j * n + i, k0 + (j + 1) * n + i + 1, k0 + (j + 1) * n + i))]
        V, N, T, c = np.concatenate(V), np.concatenate(N), np.array(T, np.int32), np.concatenate(c); T = np.concatenate([T, np.array([f for i in range(n - 1) for f in ((2 * n + i, 2 * n + i + 1, 5 * n + i + 1), (2 * n + i, 5 * n + i + 1, 5 * n + i))], np.int32)]); g = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1) < 0; T[g] = T[g][:, ::-1]; L.append(cb.Trozo(V, N, T, c, (.45, .55, 0, 0), *cb.pegado(len(V), E['quijada']), 1, k, nombre='cano')); L[-1].T2 = cb.colapsa(V, N, T, 34); L[-1].hueso = 'Head'
        V = np.array([a + d * lar * .1 + w * -.036, a + d * lar * .1 + u * .034 - w * .012, a + d * lar * 1.02 + u * .030 - w * .010, a + d * lar * 1.06 - w * .030, a + d * lar * 1.02 - u * .030 - w * .010, a + d * lar * .1 - u * .034 - w * .012]); T = np.array([(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5)], np.int32); T = T if (np.cross(V[1] - V[0], V[2] - V[0]) @ w) > 0 else T[:, ::-1].copy(); L.append(cb.Trozo(V, tono(6, w), T, C['brasa'], al.brillo(np.array([.45, .24, .20, .34, .20, .24]), .8), *cb.pegado(6, E['br_cabeza']), 1, k, nombre='chorro'))      # la brasa que le chorrea por el caño
    Q = [v3(.03, 1.02, -.22), v3(.03, 1.02, -.34), v3(.05, .98, -.42), v3(.05, .88, -.46)]; V, N, T, T2, ix, an2 = al.manga(Q, [.030] * 4, 4, (1, 0, 0), [0, 2, 3], 1, False, gira=math.pi / 4); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['hierro']), C['oxido'], sua(-.2, .3, ru(V, 14, 2, 3))), (.7, .5, 0, 0), *cb.pegado(len(V), E['spine_03']), 0, 0, T2=T2, nombre='grapa')); L[-1].hueso = 'spine_03'
    alas(E, L); churretes(E, L); grietas(E, L); tizna(L); nucleos(E, L); cascotes(E, L); al.oclusion([p for p in L if p.nombre not in ('grieta', 'nucleo', 'ojo', 'chorro', 'churrete', 'cascote')], [[1, 5], [2, 5], [3, 5], [4]], .012, .26); return E, L
def _pierna_l(b): a, c = J['calf_l'], J['foot_l']; b.huevo(a, (.100, .098, .105), k=.02); b.hueso(a, c, .092, .058, k=.03); b.huevo(mez(a, c, .35) + v3(.01, .0, -.045), (.080, .115, .075), k=.03); b.tubo([a + v3(.0, -.06, .09), mez(a, c, .5) + v3(0, 0, .075), c + v3(0, .03, .055)], (.022, .020, .016), k=.02)
VARIANTES = {'perro': [1, 5], 'monje': [2, 5], 'cabra': [3, 5], 'entera': [3, 4]}

# ------------------------------------------------------------------ cómo se mueve
NALI = tuple(-NAL * [-1, 1, 1])
class Garg(an.Andante):
    """Un andante con garras que se plantan de plano (ml_pla, mr_pla de 0 a 1) y el pie izquierdo siempre parejo: lleva la cornisa pegada."""
    def posar(s, p):
        if p.get('pl_t') and not p.get('_suelto'): p = dict(p, pl_t=0.0)
        raiz, q = super().posar(p); E = s.E
        for l, sg in (('l', 1), ('r', -1)):
            w = float(p.get(f'm{l}_pla', 0))
            if w > 0: i = E[f'hand_{l}']; f = E.p[i]; s.R[i] = ma.slerp(s.R[i], ry(gr(p.get('guinada', 0) + sg * p.get(f'm{l}_ab', 0))), w); q[i] = s.R[f].T @ s.R[i]
        return raiz, q
def bicho(E):
    su = []
    for l, q, ej, y in (('r', 'ad', tuple(NAL), (0, 1, 0)), ('l', 'ai', NALI, (0, -1, 0))): su += [(f'ala_{l}_1', q + '_b', y), (f'ala_{l}_1', q + '_a', ej), (f'ala_{l}_2', q + '_e', ej)] + [(f'ala_{l}_{3 + j}', f'{q}_{1 + j}', ej) for j in range(3)]
    return Garg(E, sueltos=su, escalas=[(f'br_{n}', f'br_{n}') for n, _ in BRASAS])
def ala(a, b=0.0, q='ad'): return {q + '_a': 20 * a, q + '_b': b, q + '_e': 32 * a, q + '_1': -149 * a, q + '_2': -117 * a, q + '_3': -87 * a}      # a: cuánto abre (0 plegada, 1 entera); b: hacia adelante (+) o atrás
def alas_(a, b=0.0, a2=None, b2=None): return {**ala(a, b), **ala(a if a2 is None else a2, b if b2 is None else b2, 'ai')}
SUBE = ['pie_l', 'pie_r', 'pierna_l', 'pierna_r', 'muslo_l', 'muslo_r', 'pelvis', 'vientre', 'pecho', 'brazo_l', 'brazo_r', 'mano_l', 'mano_r', 'ala', 'cabeza']      # por dónde le sube la brasa
def brasa(p, e):
    """Cuánto asoma la brasa de cada parte (1 encendida; .02 metida entera adentro de la piedra: apagada)."""
    for n in SUBE:
        v = e(n) if callable(e) else e
        for x in 'xyz': p[f'br_{n}_e{x}'] = v
    return p
def ciclo(claves):
    """Claves de un bucle (fase, {numero: valor}): cada número va por su cuenta, da la vuelta y no se pasa."""
    from scipy.interpolate import PchipInterpolator as Pc
    q, F = {}, {}
    for t, d in claves: [q.setdefault(k, []).append((t, v)) for k, v in d.items()]
    for k, L in q.items(): t, v = np.array([a for a, _ in L]), np.array([b for _, b in L], float); F[k] = (lambda f, v=v: float(v[0])) if len(t) < 2 else Pc(np.r_[t - 1, t, t + 1], np.r_[v, v, v])
    return lambda f: {k: float(g(f % 1)) for k, g in F.items()}
def trancos(f, L, d=.030):
    """Se mueve como una piedra que roza: quieta, y de golpe a otro sitio. L: [(fase, valor)]."""
    v = L[-1][1]
    for a, b in L:
        if f >= a: w = min(1.0, (f - a) / d); v = v + (b - v) * w ** 1.7
    return v
REPOSO = dict(y=.16, z=.01, cabeceo=-9, lomo=-7, cab_p=5, boca=4, ml_x=.08, ml_y=-.05, ml_z=-.02, ml_c=6, mr_x=-.05, mr_y=.07, mr_z=.05, mr_c=6, hom_l=0, hom_r=3, pl_x=.02, pr_x=-.03, pl_z=.05, pr_z=-.06, pl_g=6, pr_g=12, pl_o=4, pr_o=6, **alas_(.10, 0, .12, 0))
CERO = dict(alabeo=0, guinada=0, gira=0, lado=0, cab_y=0, cab_r=0, x=0, pl_y=0, pr_y=0, pl_t=0, pr_t=0, ml_w=0, mr_w=0, ml_pla=0, mr_pla=0, ml_p=0, mr_p=0, ml_r=0, mr_r=0, mlw_x=.26, mlw_y=.235, mlw_z=.45, mrw_x=-.26, mrw_y=.235, mrw_z=.45, **{f'br_{n}_e{x}': 1.0 for n in SUBE for x in 'xyz'})
b0 = {**CERO, **REPOSO}
def quieto(f):
    """No respira. Mira, de a tirones, y el peso le pasa de un pie al otro como una piedra que se acomoda."""
    if f >= 1: f = 0.0
    t = lambda L, d=.030: trancos(f, L, d); w = t([(.44, 1), (.94, 0)], .05); p = dict(b0); p.update(x=.034 * w - .010, y=.16 - .014 * w - .010 * math.sin(math.pi * min(1, max(0, (f - .44) / .08))), alabeo=2.6 * w - 1, lado=2 * w, gira=t([(.14, -5), (.50, 6), (.95, 0)], .05), cab_y=t([(.13, -17), (.24, -27), (.50, 8), (.58, 22), (.80, 14), (.95, 0)]), cab_r=t([(.24, 7), (.50, -4), (.80, -8), (.95, 0)]), cab_p=t([(.13, 3), (.24, 9), (.58, 0), (.95, 5)]), hom_l=t([(.30, 4), (.64, 0)]), hom_r=t([(.46, 6), (.90, 3)]), mr_y=t([(.33, .10), (.70, .07)]), mr_p=t([(.33, 9), (.40, -4), (.70, 0)]), ml_y=t([(.47, -.075), (.94, -.05)]), boca=t([(.60, 9), (.72, 4)]), **alas_(t([(.31, .15), (.66, .10)]), 0, t([(.36, .20), (.42, .09), (.95, .12)]))); return p
class Brinco:
    """El andar: salta con los dos pies juntos, cae en las garras y se trae los pies. manos: (cuándo pisan, cuánto quedan, dónde es el medio, cuánto se alzan)."""
    def __init__(s, dur, largo, apoyo, alto, manos, cuerpo, rumbo=0.0, talon=40, fz=.05): s.dur, s.largo, s.apoyo, s.alto, s.manos, s.cuerpo, s.talon, s.fz, s.desde, s.fases = dur, largo, apoyo, alto, manos, cuerpo, talon, fz, 0.0, dict(l=.0, r=.045); s.d = (math.sin(gr(rumbo)), math.cos(gr(rumbo)))
    def __call__(s, f):
        p = {**b0, **s.cuerpo(f % 1)}
        for l, f0 in s.fases.items():
            z, y, u = ma.pisada(f - f0, s.apoyo, s.largo * s.apoyo, s.alto, .45, .42, .42); q = ((f - f0) % 1) / s.apoyo; k = 'p' + l; p[k + '_x'] = p.get(k + '_x', 0) + z * s.d[0]; p[k + '_z'] = s.fz + z * s.d[1]; p[k + '_y'] = y; p[k + '_t'] = (s.talon * S(.60, 1.0, q) if u < 0 else s.talon * (1 - S(.05, .55, u)) - 12 * S(.6, .95, u) * (1 - S(.95, 1, u))) * (l == 'r')
        if s.manos:
            m0, ap, ce, al_ = s.manos
            for l, sg, dl in (('l', 1, 0.0), ('r', -1, .03)): z, y, u = ma.pisada(f - m0 - dl, ap, s.largo * ap, al_, .40, .42, .45); k = 'm' + l; p[k + '_w'] = 1.0; p[k + 'w_x'] = sg * (.27 + .06 * (u > 0) * math.sin(math.pi * max(u, 0))); p[k + 'w_y'] = .235 + y; p[k + 'w_z'] = ce + z; p[k + '_pla'] = 1.0 if u < 0 else 1 - S(.04, .30, u) + S(.72, .95, u); p[k + '_c'] = 10
        return p
    def pisadas(s, dur): return {**{f'pie_{l}': f * dur for l, f in s.fases.items()}, **({} if not s.manos else dict(mano_l=(s.manos[0] % 1) * dur, mano_r=((s.manos[0] + .03) % 1) * dur))}
def paso():
    return Brinco(.90, 1.34, .40, .24, (.61, .34, .48, .42), ciclo([(0, dict(y=.05, z=-.05, cabeceo=2, lomo=2, cab_p=2, boca=6, **alas_(.16, -4))), (.11, dict(y=-.05, z=-.04, cabeceo=7, lomo=9, cab_p=6, boca=2, **alas_(.12, -8))), (.27, dict(y=.10, cabeceo=15, lomo=5, cab_p=-2, **alas_(.42, -34))), (.40, dict(y=.40, z=.10, cabeceo=23, lomo=-6, cab_p=-6, boca=10, **alas_(.72, -12))), (.50, dict(y=.46, z=.10, cabeceo=29, lomo=-3, cab_p=-8, **alas_(.74, 28))), (.61, dict(y=.31, z=.07, cabeceo=36, lomo=6, cab_p=-10, boca=12, **alas_(.52, 20))), (.72, dict(y=.12, cabeceo=33, lomo=13, cab_p=-4, boca=4, **alas_(.30, 2))), (.88, dict(y=.08, z=-.02, cabeceo=13, lomo=8, cab_p=0, **alas_(.20, 0)))]))
def carrera():
    return Brinco(.68, 1.96, .31, .30, (.60, .29, .55, .44), ciclo([(0, dict(y=.03, z=-.04, cabeceo=8, lomo=4, cab_p=0, boca=10, **alas_(.34, 6))), (.09, dict(y=-.04, z=-.02, cabeceo=13, lomo=9, cab_p=2, **alas_(.36, -20))), (.21, dict(y=.12, cabeceo=20, lomo=3, cab_p=-6, **alas_(.62, -40))), (.32, dict(y=.40, z=.14, cabeceo=30, lomo=-8, cab_p=-14, boca=16, **alas_(.92, -10))), (.44, dict(y=.50, z=.14, cabeceo=36, lomo=-6, cab_p=-18, **alas_(.95, 34))), (.60, dict(y=.31, z=.10, cabeceo=42, lomo=6, cab_p=-18, boca=18, **alas_(.70, 24))), (.72, dict(y=.11, cabeceo=37, lomo=14, cab_p=-10, boca=10, **alas_(.46, 4))), (.88, dict(y=.07, z=.0, cabeceo=18, lomo=8, cab_p=-4, **alas_(.36, 4)))]), talon=52, fz=.08)
def ladea(sg):      # sg: + a su izquierda
    return Brinco(.80, .98, .50, .16, None, ciclo([(0, dict(y=.08, x=-.03 * sg, alabeo=-3 * sg, lado=-4 * sg, cabeceo=-4, lomo=0, **alas_(.20, 0))), (.12, dict(y=.02, x=0, alabeo=0, lado=0, lomo=4, **alas_(.14, -8))), (.36, dict(y=.12, x=.06 * sg, alabeo=5 * sg, lado=5 * sg, lomo=-2, **alas_(.36, -22))), (.50, dict(y=.27, x=.08 * sg, alabeo=6 * sg, lado=2 * sg, cabeceo=-9, lomo=-7, **alas_(.56, -4))), (.70, dict(y=.30, x=.02 * sg, alabeo=0, lado=-3 * sg, **alas_(.52, 22))), (.90, dict(y=.17, x=-.03 * sg, alabeo=-4 * sg, **alas_(.30, 8)))]), rumbo=90 * sg, talon=24, fz=0)
MANOS0 = dict(mlw_x=.24, mlw_y=.235, mlw_z=.37, mrw_x=-.24, mrw_y=.235, mrw_z=.37)
def clips(B):
    L = []; H = lambda n, dur, f, bucle=False, fps=24, **k: L.append(al.hornear(B, n, dur, f, bucle, fps, **k)); PE = dict(cab_p=(5.0, .6), lomo=(4.2, .62))
    def g(dur, claves, pasos=(), extra=None, base=b0): return ma.Gesto(dur, claves, pasos, base, extra=extra)
    # la estatua: quieta de verdad, a oscuras. Y el despertar: la brasa sube desde los pies, se sacude el polvo y ya está mirando
    dura = brasa(dict(CERO), .02); H('estatua', 2.0, lambda f: dict(dura), True, 2)
    def despierta(p, t):
        for i, n in enumerate(SUBE): a = .02 + .33 * i / 14; e = .02 if t < a - .02 else .90 + .10 * S(a, a + .07, t); [p.__setitem__(f'br_{n}_e{x}', e) for x in 'xyz']
        k = S(.05, .30, t) * (1 - S(.60, .72, t)); q = S(.40, .46, t) * (1 - S(.58, .70, t)); p['x'] = p.get('x', 0) + .007 * k * math.sin(PI2 * 15 * t); p['cab_y'] = p.get('cab_y', 0) + 22 * q * math.sin(PI2 * 8.5 * (t - .40)); p['gira'] = p.get('gira', 0) + 9 * q * math.sin(PI2 * 8.5 * (t - .43)); p['hom_l'] = p.get('hom_l', 0) + 7 * q; p['hom_r'] = p.get('hom_r', 0) + 7 * q
    H('despertar', .80, g(.80, [(0, dict(CERO, **MANOS0, ml_w=1, mr_w=1, ml_pla=1, mr_pla=1)), (.30, dict(y=.0, lomo=0, cabeceo=0, cab_p=0, **alas_(0))), (.40, dict(y=-.03, lomo=5, cab_p=10, boca=2, ml_w=1, mr_w=1, ml_pla=1, mr_pla=1, **MANOS0, **alas_(.04, -6))), (.50, dict(y=.05, ml_w=.8, mr_w=.8, ml_pla=1, mr_pla=1, lomo=-4, cab_p=-4, boca=16, **alas_(.42, -14))), (.60, dict(y=.12, cabeceo=-6, boca=12, **alas_(.34, 16))), (.80, b0)], (), despierta, {**CERO, **{k: 0.0 for k in REPOSO}}), fps=30, ev=dict(enciende=.02, sacude=.42, listo=.78))
    H('quieto', 5.0, quieto, True, 15)
    # se busca el ala que le falta: la mira, la aletea dos veces, no hay nada
    H('quieto_2', 4.2, g(4.2, [(0, b0), (.34, dict(cab_y=0)), (.48, dict(cab_y=34, gira=6, cab_p=2)), (.80, dict(cab_y=36)), (.94, dict(cab_y=62, cab_r=-10, gira=14, cab_p=-4, hom_l=6)), (1.30, dict(cab_y=62, **ala(.12, 0, 'ai'))), (1.42, dict(hom_l=14, **ala(.34, -26, 'ai'))), (1.56, dict(hom_l=2, **ala(.30, 26, 'ai'))), (1.70, dict(**ala(.12, 0, 'ai'))), (1.95, dict(hom_l=6, **ala(.12, 0, 'ai'))), (2.07, dict(hom_l=15, **ala(.38, -30, 'ai'))), (2.20, dict(hom_l=2, **ala(.32, 30, 'ai'))), (2.36, dict(hom_l=4, **ala(.10, 0, 'ai'))), (2.70, dict(cab_y=61, cab_p=-4)), (2.86, dict(cab_p=14, cab_y=50, cab_r=-4)), (3.20, dict(cab_p=15, cab_y=48, gira=12)), (3.36, dict(cab_y=0, gira=-3, cab_p=8, cab_r=0)), (3.46, dict(cab_y=-9)), (3.56, dict(cab_y=8)), (3.70, dict(cab_y=0, boca=12)), (4.2, b0)]), fps=15, ev=dict(busca=1.40))
    # te vio: se alza, abre lo que le queda de alas y ruge la brasa por el caño
    ti = lambda a, b: (lambda p, t: p.update(cab_r=p.get('cab_r', 0) + 2.4 * S(a, a + .08, t) * (1 - S(b - .1, b, t)) * math.sin(PI2 * 17 * t), hom_l=p.get('hom_l', 0) + 2 * S(a, a + .08, t) * (1 - S(b - .1, b, t)) * math.sin(PI2 * 13 * t)))
    AFUERA = dict(ml_x=.34, ml_y=.22, ml_z=-.10, ml_c=18, mr_x=-.34, mr_y=.26, mr_z=-.10, mr_c=18)
    H('alerta', 1.35, g(1.35, [(0, b0), (.14, dict(y=.02, lomo=8, cabeceo=2, cab_p=16, boca=0, **alas_(.04, 10))), (.36, dict(y=.36, cabeceo=-17, lomo=-15, cab_p=-20, boca=12, hom_l=8, hom_r=8, **AFUERA, **alas_(.98, -26, .9, -26))), (.48, dict(y=.33, cabeceo=-6, lomo=-6, cab_p=4, boca=34, z=.07, **alas_(1.0, 12, .95, 12))), (.96, dict(y=.32, cabeceo=-5, lomo=-4, cab_p=6, boca=36, z=.08, **AFUERA, **alas_(.96, 16, .92, 16))), (1.35, b0)], (), ti(.44, 1.04)), peso=PE, ev=dict(ve=.10, ruge=.46))
    P1, P2 = paso(), carrera()
    for n, M in (('caminar', P1), ('correr', P2)): H(n, M.dur, M, True, 30, zancada=M.largo, ev=M.pisadas(round(M.dur * 30) / 30))
    for n, sg in (('rodear_l', 1), ('rodear_r', -1)): M = ladea(sg); H(n, M.dur, M, True, 24, zancada=M.largo, ev=M.pisadas(round(M.dur * 24) / 24))
    # el zarpazo: se alza sobre las patas y baja la derecha con todo el peso
    H('atacar_1', 1.05, g(1.05, [(0, b0), (.14, dict(y=.03, gira=-12, cabeceo=3, lomo=4, mr_x=-.12, mr_y=.06, mr_z=-.14)), (.34, dict(y=.34, z=-.03, cabeceo=-14, lomo=-9, gira=-34, guinada=-10, cab_y=30, cab_p=8, boca=20, mr_x=-.20, mr_y=1.52, mr_z=-.40, mr_c=16, mr_w=0, mr_pla=0, hom_r=18, ml_x=.10, ml_y=.16, ml_z=.22, **alas_(.74, -30))), (.42, dict(y=.36, gira=-36, mr_y=1.55, mr_z=-.46, mr_w=0, mr_pla=0, **alas_(.78, -32))), (.50, dict(y=.04, z=.16, cabeceo=24, lomo=15, gira=18, guinada=6, cab_y=-10, cab_p=-14, boca=10, mr_x=.10, mr_y=.40, mr_z=.40, mr_w=1, mrw_x=-.02, mrw_y=.33, mrw_z=.86, mr_c=4, mr_pla=.5, hom_r=0, ml_x=.16, ml_y=.22, ml_z=-.16, **alas_(.60, 30))), (.56, dict(y=.00, gira=30, guinada=9, mr_w=1, mrw_x=.16, mrw_y=.235, mrw_z=.74, mr_pla=1, **alas_(.44, 26))), (.72, dict(y=.01, z=.15, cabeceo=22, lomo=14, gira=28, mr_w=1, mrw_x=.17, mrw_y=.235, mrw_z=.72, mr_pla=1, **alas_(.24, 4))), (.86, dict(y=.10, cabeceo=6, gira=8, z=.07, cab_y=0, mr_w=.25, mr_pla=0)), (1.05, b0)], [('pr', .28, .47, -.03, .26, .10), ('pr', .82, .99, -.03, -.06, .07)]), peso=PE, ev=dict(golpe=.50))
    # el martillazo: salta con un aletazo y cae con las dos garras juntas
    PISO = dict(ml_w=1, mr_w=1, mlw_x=.17, mlw_y=.235, mlw_z=.76, mrw_x=-.17, mrw_y=.235, mrw_z=.76, ml_pla=1, mr_pla=1)
    H('atacar_2', 1.35, g(1.35, [(0, b0), (.20, dict(y=-.12, cabeceo=12, lomo=10, cab_p=-8, ml_w=1, mr_w=1, mlw_x=.26, mlw_y=.235, mlw_z=.46, mrw_x=-.26, mrw_y=.235, mrw_z=.46, ml_pla=1, mr_pla=1, **alas_(.52, -40))), (.36, dict(y=.52, z=.12, cabeceo=-6, lomo=-10, cab_p=0, boca=16, ml_x=.10, ml_y=1.10, ml_z=.02, mr_x=-.10, mr_y=1.10, mr_z=.02, ml_w=0, mr_w=0, ml_pla=0, mr_pla=0, pl_y=.10, pr_y=.10, **alas_(.95, 10))), (.48, dict(y=.92, z=.30, cabeceo=-12, lomo=-14, cab_p=10, boca=26, ml_x=-.04, ml_y=1.62, ml_z=-.36, mr_x=.04, mr_y=1.62, mr_z=-.36, ml_c=12, mr_c=12, hom_l=18, hom_r=18, pl_y=.62, pr_y=.60, pl_z=.10, pr_z=.05, ml_w=0, mr_w=0, ml_pla=0, mr_pla=0, **alas_(.98, 34))), (.555, dict(y=.60, z=.34, cabeceo=8, lomo=2, pl_y=.32, pr_y=.30, ml_y=1.30, mr_y=1.30, ml_z=.20, mr_z=.20, ml_w=.0, mr_w=.0, ml_pla=0, mr_pla=0, mlw_x=.17, mlw_z=.76, mrw_x=-.17, mrw_z=.76, **alas_(.95, 4))), (.62, dict(y=-.08, z=.30, cabeceo=30, lomo=22, cab_p=-26, boca=8, hom_l=0, hom_r=0, pl_y=0, pr_y=0, pl_z=.32, pr_z=.24, **PISO, **alas_(.86, -30))), (.70, dict(y=-.04, lomo=18, **alas_(.70, 6))), (.92, dict(y=-.05, z=.30, cabeceo=28, lomo=19, cab_p=-22, pl_z=.32, pr_z=.24, pl_y=0, pr_y=0, **PISO, **alas_(.40, 0))), (1.08, dict(y=.16, z=.16, cabeceo=8, lomo=2, cab_p=-4, pl_y=.13, pr_y=.10, ml_w=0, mr_w=0, ml_pla=0, mr_pla=0)), (1.20, dict(y=.12, z=.02, pl_y=0, pr_y=0, pl_z=.05, pr_z=-.06)), (1.35, b0)]), peso=PE, fps=30, ev=dict(salta=.30, golpe=.62))
    H('herido_f', .45, g(.45, [(0, b0), (.06, dict(lomo=-16, cabeceo=-15, z=-.10, gira=10, cab_p=-18, boca=20, ml_y=.10, ml_z=.10, mr_y=.16, **alas_(.36, 24))), (.17, dict(lomo=2, cabeceo=-6, z=-.11, y=.08, cab_p=14, **alas_(.24, -6))), (.45, b0)], [('pr', .03, .16, -.03, -.24, .07), ('pr', .27, .42, -.03, -.06, .05)]), ev=dict(astilla=.03)); H('herido_b', .45, g(.45, [(0, b0), (.06, dict(lomo=10, cabeceo=10, z=.12, gira=-9, cab_p=-22, boca=20, ml_y=.12, ml_z=.14, mr_y=.14, **alas_(.42, -26))), (.17, dict(lomo=2, cabeceo=4, z=.11, y=.07, cab_p=10, **alas_(.24, 8))), (.45, b0)], [('pl', .03, .16, .02, .30, .07), ('pl', .27, .42, .02, .05, .05)]), ev=dict(astilla=.03))
    def aturdido(f): q = PI2 * f; p = dict(b0); p.update(y=-.02 + .010 * math.cos(2 * q), x=.05 * math.sin(q), z=.03, cabeceo=7 + 2 * math.sin(q + 1), alabeo=4 * math.sin(q), lomo=9 + 4 * math.sin(q + 1.2), lado=7 * math.sin(q - .4), cab_p=22 + 6 * math.sin(q + 2), cab_r=18 * math.sin(q - 1.0), cab_y=10 * math.sin(q + .5), boca=14 + 5 * math.sin(2 * q), ml_w=1, mlw_x=.30, mlw_y=.235, mlw_z=.50, ml_pla=1, mr_w=1, mrw_x=-.28 + .03 * math.sin(q), mrw_y=.40 + .03 * math.cos(q), mrw_z=.44 + .05 * math.sin(q), mr_pla=.5, **alas_(.22 + .06 * math.sin(q - 1.4), 6 * math.sin(q - 1), .2, 6 * math.sin(q + 1))); return p
    H('aturdido', 2.0, aturdido, True, 12); muertes(B, L, PE); return L
PIEZAS = {}
def piezas(E, L):
    """Los puntos de cada pedazo (para que caigan de verdad). Con la cara y el ala de las que más salen."""
    P = [p for p in L if hasattr(p, 'hueso') and p.grupo[0] in (0, 1, 4, 5)]; PIEZAS['V'] = {n: np.concatenate([p.V for p in P if p.hueso == n]) for n in {p.hueso for p in P}}
def muertes(B, L, PE):
    """Se le para el golpe, la brasa se le sube a la cara y se parte por las grietas: primero la cabeza, después el pecho; los pies se quedan donde estaban."""
    E, V = B.E, PIEZAS['V']
    def apaga(p, t, t0):
        for i, n in enumerate(SUBE): a = t0 + .16 + .05 * i; e = 1.0 - .10 * S(a, a + .10, t) if t < a + .10 else .02; [p.__setitem__(f'br_{n}_e{x}', e) for x in 'xyz']
    def parte(n, dur, t0, claves, f, ev):
        G = ma.Gesto(dur, claves, (), b0, extra=lambda p, t: apaga(p, t, t0)); c = al.hornear(B, n, dur, G, False, 24, ev=ev, peso=PE); s = lambda q: q if q[0] else 0
        P = dict(pelvis=dict(h=['pelvis', 'spine_01'], v=(0, .2, -.2), w=(-.6, .3, .4)), vientre=dict(h=['spine_02'], v=(.2, .3, .3), w=(1, .5, -1)), pecho=dict(h=['spine_03', 'neck_01', 'clavicle_l', 'clavicle_r'], v=(-.1, .5, .3), w=(1.6, .3, .8)), cabeza=dict(h=['Head', 'quijada'], v=(.25, 1.1, .9), w=(5, 1.5, 1)),
            brazo_l=dict(h=['upperarm_l'], v=(.7, .5, .2), w=(1, 1, -3)), ante_l=dict(h=['lowerarm_l', 'hand_l'], v=(.55, .2, .5), w=(1.5, 1, -1)), brazo_r=dict(h=['upperarm_r'], v=(-.7, .6, .1), w=(1, -1, 3)), ante_r=dict(h=['lowerarm_r', 'hand_r'], v=(-.5, .3, .6), w=(2, -1, 1)), muslo_l=dict(h=['thigh_l'], v=(.25, .1, .1), w=(-.6, .4, -.8)), pierna_l=dict(h=['calf_l'], v=(.35, .1, -.15), w=(-1, .3, -1.2)), pie_l=dict(h=['foot_l', 'ball_l'], v=(0, 0, 0), w=(0, 0, 0)), muslo_r=dict(h=['thigh_r'], v=(-.25, .1, 0), w=(-.6, -.4, .8)), pierna_r=dict(h=['calf_r'], v=(-.3, .1, .2), w=(1.4, .3, 1)), pie_r=dict(h=['foot_r', 'ball_r'], v=(0, 0, 0), w=(0, 0, 0)),
            ala_1=dict(h=['ala_r_1'], v=(-.4, .4, -.5), w=(-1, 0, 2)), ala_2=dict(h=['ala_r_2', 'ala_r_3'], v=(-.6, .3, -.5), w=(-1.6, .4, .8)), ala_3=dict(h=['ala_r_4'], v=(-.2, .4, -.8), w=(-2, -.5, .3)), ala_4=dict(h=['ala_r_5'], v=(.0, .2, -.6), w=(-2.4, .8, -.4)), ali_1=dict(h=['ala_l_1'], v=(.4, .5, -.5), w=(-1, 0, -2)), ali_2=dict(h=['ala_l_2', 'ala_l_3'], v=(.6, .3, -.5), w=(-1.6, -.4, -.8)), ali_3=dict(h=['ala_l_4'], v=(.2, .4, -.8), w=(-2, .5, -.3)), ali_4=dict(h=['ala_l_5'], v=(.0, .2, -.6), w=(-2.4, -.8, .4)), **{f'cas_{i}': dict(h=[f'cas_{i}'], v=v3(1.5 * math.sin(2.4 * i + .5), 1.5 + .35 * (i % 3), 1.5 * math.cos(2.4 * i + .5)), w=v3(9 * math.cos(i), 5, -9 * math.sin(i))) for i in range(len(CASCOTES))}); f(P); L.append(al.desarma(E, c, t0, P, V, ev))
    parte('morir_1', 2.3, .50, [(0, b0), (.08, dict(lomo=-14, cabeceo=-12, z=-.08, cab_p=-22, boca=26, y=.20, ml_x=.12, ml_y=.24, ml_z=.12, mr_x=-.12, mr_y=.30, mr_z=.12, **alas_(.62, -20))), (.22, dict(lomo=-6, cabeceo=-6, cab_p=-26, boca=36, y=.22, **alas_(.70, -14))), (.50, dict(lomo=-9, cabeceo=-8, cab_p=-30, boca=38, y=.23, **alas_(.72, -10))), (2.3, dict(boca=38))], lambda P: None, dict(quiebra=.08, parte=.50, apaga=1.0))
    def otro(P):
        P['cabeza'].update(v=(-.4, 1.4, -1.0), w=(-6, 1, 1)); P['pecho'].update(v=(.1, .7, -1.3), w=(-2.6, .3, -.5)); P['vientre'].update(v=(0, .3, -.7), w=(-2, .2, .4)); P['pelvis'].update(v=(0, .1, -.5), w=(-1.2, 0, 0)); P['brazo_r'].update(v=(-.9, .9, -.9)); P['ante_r'].update(v=(-.9, .8, -.5)); P['brazo_l'].update(v=(.8, .7, -.8)); P['ante_l'].update(v=(.9, .4, -.3))
    parte('morir_2', 2.0, .25, [(0, b0), (.07, dict(lomo=-20, cabeceo=-20, z=-.16, cab_p=-30, boca=34, y=.22, ml_x=.24, ml_y=.40, ml_z=.12, mr_x=-.24, mr_y=.46, mr_z=.12, **alas_(.70, 24))), (.25, dict(lomo=-22, cabeceo=-24, z=-.20, y=.20)), (2.0, dict(boca=34))], otro, dict(quiebra=.04, parte=.25, apaga=.75))

# ------------------------------------------------------------------ la ficha
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); cara = dict(perro='cara de perro, sin el ala izquierda', monje='cara de monje, sin el ala izquierda', cabra='cara de cabra, sin el ala izquierda', entera='la campeona: cara de cabra y las dos alas enteras')
    return dict(id=ID, talla=1.0, alto=ALTO, peso=2.0, nota='La gárgola que se bajó de la catedral: caliza con costra negra, brasa en las grietas, el caño en la boca y un pedazo de cornisa en el pie izquierdo.', cortes=False, notaCortes='de piedra: al morir corre morir_1 entero, que ya la parte en pedazos (evento parte) y le apaga la brasa', variantes=[dict(n=n, grupos=g, peso=0 if n == 'entera' else 1, nota=cara[n], **(dict(talla=1.2) if n == 'entera' else {})) for n, g in VARIANTES.items()], cadenas=[], luces={}, mira=dict(huesos=dict(neck_01=.15, Head=.45), giroMax=60, alzaMax=25),
        acciones=dict(quieto=ac('quieto', .2), espera=[ac('quieto_2', .2, cada=[9, 20], nota='se busca el ala que le falta')], estatua=ac('estatua', 0, nota='mientras fm.estatua: quieta y a oscuras (también con los nombres dormida, dormir y cuclillas)'), despertar=ac('despertar', 0, nota='.8 s: la brasa le sube desde los pies (enciende), se sacude el polvo (sacude) y queda en guardia (listo)'), alerta=ac('alerta', .10, nota='ruge brasa por el caño (ruge)'), atacar=[ac('atacar_1', .08, nota='zarpazo (golpe)'), ac('atacar_2', .08, nota='salto corto con las dos garras (salta, golpe)')], herido=dict(frente=ac('herido_f', .04), espalda=ac('herido_b', .04)), aturdido=ac('aturdido', .15), morir=[ac('morir_1', .05, queda=True), ac('morir_2', .05, queda=True)]),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=2.1), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=2.1), dict(clip='rodear_l', zancada=z('rodear_l'), natural=v('rodear_l'), lado=1), dict(clip='rodear_r', zancada=z('rodear_r'), natural=v('rodear_r'), lado=-1)], mezclaMarchas=.14)
HUESOS = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'quijada', 'upperarm_l', 'lowerarm_r', 'hand_l', 'thigh_l', 'calf_r', 'foot_l', 'ball_r', 'ala_r_1', 'ala_r_3', 'ala_l_1', 'br_pecho', 'br_cabeza']
CLIPS = ['estatua', 'dormida', 'despertar', 'quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'rodear_l', 'rodear_r', 'atacar_1', 'atacar_2', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2']
def exportar(E, L):
    piezas(E, L); K = clips(bicho(E)); d = ficha(E, {k['n']: k for k in K}); al.guarda(f'{cb.SALIDA}/{ID}.c3d', ID, ALTO, cb.juntar(L), E, K, extra=dict(cadenas=[], peso=d['peso'], mira=d['mira']), alias=dict(dormida='estatua', dormir='estatua', cuclillas='estatua')); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, CLIPS)

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'cerca', 'exportar') and 'misma' not in sys.argv: E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
    elif q != 'comprobar': E, L = pickle.load(open(ruta, 'rb'))
    if q in ('ver', 'cerca'):
        P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', len(E), 'huesos'); [print(n, sum(v[0] for (g_, _), v in r.items() if g_ in [0] + g), sum(v[1] for (g_, _), v in r.items() if g_ in [0] + g)) for n, g in VARIANTES.items()]; print({k: tuple(v) for k, v in sorted(r.items(), key=lambda e: -e[1][0])})
        if 'lejos' in sys.argv: P.T = P.T2
        if q == 'ver': I = [cb.foto(P, az, el, 330, (620, 720), (0, .98, -.05), 2, 'taller', grupos=VARIANTES[g]) for g, az, el in (('perro', 25, 22), ('monje', 0, 10), ('cabra', -50, 20), ('entera', 160, 24))]; cb.guardar(cb.pegar(I, 4), cb.TMP + '/ga_ver.png')
        else: I = [cb.foto(P, az, el, 1000, (620, 560), HC + v3(0, 0, .02), 2, 'taller', grupos=VARIANTES[g]) for g, az, el in (('perro', 25, 12), ('monje', 20, 8), ('cabra', 30, 12))]; cb.guardar(cb.pegar(I, 3), cb.TMP + '/ga_cerca.png')
    if q == 'clips':
        P = cb.juntar(L); piezas(E, L); B = bicho(E); K = {k['n']: k for k in clips(B)}; cu = [n for n in sys.argv[2].split(',') if n in K] or list(K); az = float(sys.argv[3]) if len(sys.argv) > 3 else 35; el = float(sys.argv[4]) if len(sys.argv) > 4 else 20; nc = int(sys.argv[5]) if len(sys.argv) > 5 else 9; F = []; print('  no llega', {k: round(v, 3) for k, v in B.lejos.items()})
        for n in cu:
            k = K[n]; m = len(k['q']) - 1; h = al.mas_hondo(E, P, k, VARIANTES['perro'], 2)
            if h[0] < -.03: print('  se hunde', n, h)
            if n in ('caminar', 'correr'): print('  resbala', n, an.patina(B, k, dict(caminar=paso, correr=carrera)[n](), E))
            F.append(al.tira(P, E, k, [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)], az=az, el=el, ppm=92, tam=(290, 250), centro=(0, .95, .1), col=nc, grupos=VARIANTES['entera' if 'entera' in sys.argv else 'perro'], lejos='lejos' in sys.argv))
        cb.guardar(np.concatenate(F), cb.TMP + '/ga_clips.png'); print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS) else 1)
