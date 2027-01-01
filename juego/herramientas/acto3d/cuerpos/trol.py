"""El trol del pantano y Bocaferro, el de la Campana (acto 3, 1 ene 2027): barro y musgo encima de unos huesos enormes, encorvado como un bisonte, la cabeza adelante y baja, los brazos hasta el piso. Donde se le cayó el barro se le ven las
costillas, el cúbito y las espinas del lomo. Bocaferro es él mismo con cien años más en la cueva: le goteó cal encima hasta criarle piedras como las que cuelgan (es una más, que camina), alguien le remachó una quijada de hierro, y del cuello le
cuelga la campana de vísperas de Santa Oria con una cadena que ya le creció adentro.
    $PY trol.py [bocaferro] ver | clips <nombres|todos> | exportar | comprobar      ('misma' no lo vuelve a esculpir)
Grupos del trol: 1 el barro del río, 2 el barro del manglar, 3 el que durmió tanto que le nació un mangle, 4 el que arrastra una nasa y un remo, 5 los colmillos del campeón, 6 los de siempre. Bocaferro no tiene grupos: hay uno solo.
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, sahrim_bestias as sb
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa, capa, tono, UP, PI2, esp
ALTO = 2.62; TALLA = 1.5      # (Bocaferro se esculpe a la medida del trol y el juego lo agranda: la corona de la campana queda a 5,2 celdas del piso)
C = {k: hexa(v) for k, v in dict(musgo='#5d5b33', musgo2='#9a8f58', musgo3='#2a2a17', hueso='#e0d3ac', hueso2='#a08a5d', hueso3='#5f4c30', cal='#d8cdb2', cal2='#9a8d74', cal3='#6b6c44', hierro='#74777a', hierro2='#3b3a3a', gastado='#c0c2bd', oxido='#96552b', oxido2='#5e3018', bronce='#bd8f42', bronce2='#6a4a1e', verde='#74ab97', verde2='#4a7d6e', oro='#ecc672',
    ojo='#f2b84e', ciego='#e6e2cf', negra='#15110c', boca='#3a221a', lengua='#7d5148', una='#3a3024', colmillo='#efe4c6', colmillo2='#8f7650', tronco='#6b563d', tronco2='#3f3222', hoja='#4f7f35', hoja2='#86a84a', soga='#a8946a', nasa='#8a6f47', hongo='#c6d8a4', hongo2='#86935c').items()}
PIEL = {1: dict(b1='#93593a', b2='#633823', seco='#c89268', moja='#4a2919', hondo='#1d0f09', cara='#b07f5e'), 2: dict(b1='#7b6d63', b2='#514641', seco='#b5a695', moja='#3c332f', hondo='#1a1513', cara='#948474'), 7: dict(b1='#8a583c', b2='#5b3625', seco='#bf9069', moja='#462819', hondo='#1c0f09', cara='#a67c5d')}      # (el barro de Yhuantl es rojo: con la luz verde de la cueva es lo que lo separa del musgo)
PIEL = {k: {n: hexa(c) for n, c in d.items()} for k, d in PIEL.items()}

# ------------------------------------------------------------------ los huesos (todo en metros del trol, parado en su postura de siempre: agachado)
J = dict(pelvis=(0, 1.00, -.22), spine_01=(0, 1.18, -.25), spine_02=(0, 1.50, -.22), spine_03=(0, 1.82, -.10), neck_01=(0, 1.98, .20), Head=(0, 2.02, .48), clavicle_l=(.18, 2.00, -.02), upperarm_l=(.66, 1.98, .00), lowerarm_l=(1.00, 1.37, -.10), hand_l=(1.13, .72, .10), thigh_l=(.29, .98, -.20), calf_l=(.42, .56, -.02), foot_l=(.44, .15, -.17), ball_l=(.475, .05, .10))
J = {k: v3(q) for k, q in J.items()}; [J.__setitem__(k[:-1] + 'r', esp(q)) for k, q in list(J.items()) if k.endswith('_l')]
EJM = uni(J['hand_l'] - J['lowerarm_l']); _a = cb.eje(-EJM, (0, 0, 1))[0]; _a = -_a if _a[0] < 0 else _a; RM = np.stack([_a, -EJM, np.cross(_a, -EJM)])      # la mano izquierda: afuera, arriba por el antebrazo, adelante
def fm(p): return J['hand_l'] + np.asarray(p, float) @ RM
DED, DED2 = fm((0, -.215, .0)), fm((-.05, -.345, .0)); HC = v3(0, 2.05, .68); RH = rx(gr(9)); PIVQ = v3(0, -.055, -.03)
A_CAMP, K_CAMP = v3(0, 1.775, .735), v3(0, 1.60, .745)      # de dónde cuelga y dónde empieza la campana
def KH(v): return 1.48 if v else 1.38
def ca(p, v): return HC + (RH @ (np.asarray(p, float) * KH(v)).T).T
def esqueleto(v):
    E = cb.Esqueleto(); f = E.pon; a = J
    f('pelvis', None, a['pelvis'], forma=[(v3(-.18, .98, -.18), v3(.18, .98, -.18), .17)]); f('spine_01', 'pelvis', a['spine_01'], forma=[(a['spine_01'], a['spine_02'], .18)]); f('spine_02', 'spine_01', a['spine_02'], forma=[(a['spine_02'], a['spine_03'], .20)]); f('spine_03', 'spine_02', a['spine_03'], forma=[(a['spine_03'], v3(0, 2.12, -.16), .22), (v3(-.34, 1.98, -.06), v3(.34, 1.98, -.06), .14)])
    f('neck_01', 'spine_03', a['neck_01'], forma=[(a['neck_01'] + v3(0, 0, .06), a['Head'], .12)]); f('Head', 'neck_01', a['Head'], fin=ca((0, .05, .12), v)); f('quijada', 'Head', ca(PIVQ, v), fin=ca((0, -.14, .24), v))
    for l, m in (('l', v3), ('r', esp)): f(f'oreja_{l}', 'Head', m(ca((.155, .035, -.06), v)), fin=m(ca((.30, .06, -.15), v)))
    for l, m in (('l', v3), ('r', esp)):
        f(f'clavicle_{l}', 'spine_03', a[f'clavicle_{l}'], forma=[(a[f'clavicle_{l}'] + m((.18, 0, 0)), a[f'upperarm_{l}'], .13)]); f(f'upperarm_{l}', f'clavicle_{l}', a[f'upperarm_{l}']); f(f'lowerarm_{l}', f'upperarm_{l}', a[f'lowerarm_{l}']); f(f'hand_{l}', f'lowerarm_{l}', a[f'hand_{l}'], fin=m(fm((0, -.18, 0))))
        f(f'dedos_{l}', f'hand_{l}', m(DED), fin=m(DED2)); f(f'dedos_{l}2', f'dedos_{l}', m(DED2), fin=m(fm((-.13, -.45, 0)))); f(f'pelo_ante_{l}_1', f'lowerarm_{l}', m((1.10, .98, -.06)), fin=m((1.11, .80, -.08))); f(f'pelo_ante_{l}_2', f'pelo_ante_{l}_1', m((1.11, .80, -.08)), fin=m((1.11, .60, -.08)))
    for l in 'lr':
        m = v3 if l == 'l' else esp; f(f'thigh_{l}', 'pelvis', a[f'thigh_{l}'], fin=a[f'calf_{l}']); f(f'calf_{l}', f'thigh_{l}', a[f'calf_{l}'], fin=a[f'foot_{l}']); f(f'foot_{l}', f'calf_{l}', a[f'foot_{l}'], fin=a[f'ball_{l}']); f(f'ball_{l}', f'foot_{l}', a[f'ball_{l}'], fin=a[f'ball_{l}'] + v3(0, 0, .14))
    f('pelo_panza_1', 'pelvis', (0, .84, .22), fin=(0, .66, .24)); f('pelo_panza_2', 'pelo_panza_1', (0, .66, .24), fin=(0, .44, .24))
    f('pelo_lomo_1', 'spine_02', (0, 1.44, -.60), fin=(0, 1.20, -.62)); f('pelo_lomo_2', 'pelo_lomo_1', (0, 1.20, -.62), fin=(0, .92, -.62))
    if v: f('campana_1', 'neck_01', A_CAMP, fin=K_CAMP); f('campana_2', 'campana_1', K_CAMP, fin=K_CAMP - v3(0, .46, 0)); f('campana_3', 'campana_2', K_CAMP - v3(0, .07, 0), fin=K_CAMP - v3(0, .46, 0)); f('luz_hongo', 'spine_03', (.40, 2.34, -.50), fin=(.40, 2.44, -.50))
    else: f('pelo_barba_1', 'quijada', ca((0, -.20, .15), v), fin=ca((0, -.34, .15), v)); f('pelo_barba_2', 'pelo_barba_1', ca((0, -.34, .15), v), fin=ca((0, -.48, .15), v))
    return E.cerrar()

# ------------------------------------------------------------------ el barro, los huecos y los huesos
def lodo(b, v):
    h, H = b.hueso, b.huevo; H((0, 1.16, -.08), (.48, .41, .43), k=.10, n='panza'); H((.03, 1.02, .07), (.41, .29, .30), k=.10, n='panza'); H((-.02, .86, -.02), (.33, .20, .25), k=.12, n='panza'); H((0, 2.15, .16), (.36, .27, .36), k=.14, n='joroba'); H((0, 2.13, .42), (.24, .17, .20), k=.10, n='cuello'); H((0, 1.66, -.08), (.58, .46, .45), k=.14, n='pecho'); H((-.05, 2.15, -.28), (.56, .42, .40), k=.14, n='joroba'); H((.30, 2.23, -.22), (.33, .31, .33), k=.12, n='joroba'); H((.23, 1.80, .22), (.24, .19, .15), k=.08, par=True, n='pecho')
    H((.62, 2.00, -.03), (.29, .28, .29), k=.12, par=True, n='hombro'); H((.68, 2.15, -.06), (.25, .21, .27), k=.09, n='hombro'); h((0, 1.99, .0), (0, 2.01, .46), .285, .215, k=.10, n='cuello'); h((0, 1.84, .22), (0, 1.90, .50), .16, .15, k=.08, n='papada')
    h((.66, 1.94, .00), (.96, 1.42, -.08), .212, .155, k=.10, par=True, n='brazo'); H((.80, 1.72, -.12), (.15, .22, .14), k=.08, par=True, n='brazo'); h((1.00, 1.37, -.10), (1.105, .80, .07), .178, .135, k=.07, par=True, n='antebrazo'); H((1.06, 1.10, -.02), (.228, .30, .222), rx(gr(-14)), k=.08, par=True, n='antebrazo')
    H((.22, .98, -.22), (.30, .27, .31), k=.12, par=True, n='nalga'); h((.29, .98, -.19), (.41, .60, -.03), .290, .215, k=.10, par=True, n='muslo'); h((.42, .57, -.02), (.44, .17, -.15), .200, .176, k=.07, par=True, n='pierna'); H((.44, .34, -.08), (.190, .20, .185), k=.06, par=True, n='pierna')
    h((.44, .14, -.17), (.44, .11, -.20), .165, .150, k=.06, par=True, n='pie'); b.lonja((.445, .10, -.12), (.480, .070, .14), .150, .180, (0, 1, .15), .62, k=.05, par=True, n='pie')
    for x, z, r in ((.360, .255, .070), (.485, .315, .075), (.605, .245, .064)): h((.455 + (x - .475) * .5, .070, .09), (x, .052, z), r, r * .82, k=.020, par=True, n='dedo')
    # lo que escurre y se seca antes de caer: los codos, el vientre, los antebrazos
    for x, y, z, l, r in ((.97, .84, -.06, .13, .030), (1.15, .80, -.05, .10, .026), (.93, 1.30, -.24, .11, .030), (.16, .84, .24, .13, .034), (.34, .88, .14, .10, .030), (-.08, .80, .26, .17, .036), (-.27, .86, .20, .11, .030), (-.97, .86, -.07, .16, .032), (-1.12, .79, -.03, .09, .026), (.30, .70, .16, .12, .034), (-.36, .68, .10, .10, .030), (.05, .74, .18, .14, .034), (.52, .34, .02, .10, .030), (-.50, .36, .04, .12, .030), (.24, 1.90, .58, .12, .030), (-.20, 1.90, .56, .15, .032), (.60, 1.70, .18, .12, .034), (-.64, 1.68, .16, .10, .030)): h((x, y + .05, z), (x, y - l, z), r, r * .36, k=.035, n='gota')
    b.tubo([(-.50, 1.34, .16), (-.28, 1.27, .38), (.05, 1.25, .42), (.34, 1.30, .34), (.52, 1.38, .12)], (0, 0), op='surco', am=.045, k=.050, n='pliegue'); b.tubo([(-.30, 1.56, .36), (0, 1.52, .40), (.30, 1.57, .36)], (0, 0), op='surco', am=.030, k=.040, n='pliegue'); b.tubo([(-.55, 2.02, .22), (-.26, 1.96, .33), (-.10, 2.20, .20)], (0, 0), op='surco', am=.030, k=.045, n='pliegue'); b.tubo([(.55, 2.06, .22), (.26, 1.98, .33), (.10, 2.22, .20)], (0, 0), op='surco', am=.030, k=.045, n='pliegue')
    for y, z in ((1.44, -.50), (1.24, -.52)): b.tubo([(-.44, y + .06, -.30), (-.2, y, z), (.2, y - .01, z), (.44, y + .05, -.30)], (0, 0), op='surco', am=.034, k=.045, n='pliegue')
def huecos(b, v):
    """Donde el barro se le cayó y no volvió a pegar."""
    b.huevo((-.50, 1.66, -.02), (.25, .27, .47), k=.05, op='-', n='hueco'); b.hueso((1.19, 1.32, -.14), (1.27, .92, .04), .090, .078, k=.05, op='-', n='hueco'); b.huevo((-.44, .60, .18), (.12, .13, .08), k=.04, op='-', n='hueco'); b.hueso((.28, 2.42, -.62), (.66, 2.14, -.42), .11, .10, k=.05, op='-', n='hueco')
ESP = [(-30, .07), (-8, .10), (12, .14), (32, .18), (52, .20), (72, .18), (90, .12)]
def osamenta(b, v, campo):
    t, h = b.tubo, b.hueso
    for i, (a, l) in enumerate(ESP):
        d = uni(v3(.05 * math.sin(i * 2.1), math.sin(gr(a)), -math.cos(gr(a)))); c = v3(0, 1.70, -.15); p = c + d * cb.rayos(campo, [c], [d], 1.1, 200)[0]; q = uni(d + v3(.10 * math.sin(i * 1.7), .25, -.10)); h(p - q * .10, p + q * l * (1.12 if v else 1), .062, .018, k=.010, n='espina'); h(p + v3(-.05, -.02, 0), p + v3(.05, -.02, 0), .050, .050, k=.02, n='espina')
    for i in range(5): y = 1.84 - .112 * i; t([(-.10, y + .20, -.56), (-.36, y + .13, -.47), (-.545, y + .04, -.20), (-.580, y, .02), (-.520, y - .05, .22), (-.32, y - .10, .37)], (.030, .036, .038, .037, .034, .024), k=.008, n='costilla')
    t([(1.03, 1.44, -.18), (1.205, 1.20, -.08), (1.235, .96, .03), (1.165, .74, .10)], (.056, .043, .040, .054), k=.010, n='cubito'); t([(1.06, 1.40, -.04), (1.19, 1.16, .05), (1.20, .92, .12), (1.14, .76, .12)], (.040, .032, .032, .042), k=.010, n='cubito')
    b.huevo((-.44, .605, .150), (.080, .092, .050), k=.012, n='rotula'); h((1.00, 1.38, -.16), (1.00, 1.43, -.34), .064, .030, k=.02, par=True, n='codo'); b.lonja((.24, 2.40, -.60), (.66, 2.10, -.43), .115, .060, uni(v3(.35, .45, -.9)), .30, k=.012, n='paleta')
def grieta_vieja(V, k=2.9, s=11): r = np.abs(ru(V + .06 * ru(V, 4, 2, 77)[:, None], k, 2, s)); q = np.abs(ru(V + 5.1, k * 1.5, 2, s + 4)); return np.maximum(sua(.075, .018, r), .8 * sua(.060, .016, q)) * sua(.55, 1.15, V[:, 1] + .35 * ru(V, 2.2, 2, 9))
_PL = {}
def placas(V, sep=.15):
    """El barro que se secó: a qué placa pertenece cada punto (su tono, de -1 a 1) y qué tan cerca de la raja está (1 en la raja)."""
    from scipy.spatial import cKDTree
    if sep not in _PL:
        g = np.random.default_rng(23); P = g.uniform((-1.5, -.1, -1.0), (1.5, 2.8, 1.3), (int(3.0 * 2.9 * 2.3 / sep ** 3 * 1.15), 3)); _PL[sep] = (cKDTree(P), P, g.uniform(-1, 1, len(P)))
    K, P, to = _PL[sep]; W = V + .030 * np.stack([ru(V, 7, 2, 61), ru(V, 7, 2, 62), ru(V, 7, 2, 63)], 1); d, i = K.query(W, k=2); m = P[i[:, 1]] - P[i[:, 0]]; b = (d[:, 1] ** 2 - d[:, 0] ** 2) / (2 * np.linalg.norm(m, axis=1)); return to[i[:, 0]], sua(.026, .006, b), sua(.060, .024, b)
def seca(V): return sua(.50, 1.05, V[:, 1] + .40 * ru(V, 2.2, 2, 9))      # (de la cintura para arriba: abajo vive mojado)
def zona(V, c, r): return sua(1.15, .70, np.sqrt((((V - v3(c)) / v3(r)) ** 2).sum(1)))
def donde_musgo(V, N, v):
    """Una capa sobre el lomo y los hombros que le baja en lenguas por donde escurre el agua, la coronilla, y un parche en cada antebrazo. Lo demás es barro: a manchas parejas parecía pintado de camuflaje."""
    up = sua(-.25, .55, N[:, 1]); ch = ru(V * [1, .09, 1], 11, 2, 21); m = np.maximum.reduce([zona(V, (.05, 2.40, -.24), (.70, .36, .54)), zona(V, (.74, 2.24, -.05), (.34, .24, .34)), .95 * zona(V, (-.66, 2.22, -.05), (.30, .20, .30)), .9 * zona(V, HC + v3(.02, .22, -.18), (.24, .10, .22))]) * (.22 + .78 * up)
    m = np.maximum.reduce([m, .76 * zona(V, (.02, 2.04, -.28), (1.02, .66, .68)) * sua(.03, .17, ch), .78 * zona(V, (-1.14, 1.16, -.10), (.18, .30, .18)) * sua(-.12, .08, ch), .74 * zona(V, (1.02, 1.22, -.24), (.22, .28, .12)), .74 * zona(V, (0, 1.50, -.60), (.42, .40, .20)) * sua(-.10, .10, ch)]); return sua(.45, .55, m + .20 * ru(V, 5, 3, 8))
def donde_cal(V, N):
    """Lo que le goteó del techo: el lomo, los hombros y la coronilla, y los chorros que bajaron y se secaron."""
    ch = ru(V * [1, .12, 1], 9, 3, 63); top = np.maximum.reduce([1.1 * zona(V, (.06, 2.54, -.26), (.42, .24, .38)), 1.0 * zona(V, (.70, 2.38, -.08), (.24, .18, .24)), .7 * zona(V, (-.60, 2.32, -.06), (.18, .12, .18))]); baja = zona(V, (.05, 2.10, -.24), (.95, .72, .66)) * sua(.10, .26, ch)
    return sua(.38, .60, np.maximum(top * (.35 + .65 * sua(-.1, .6, N[:, 1])), .84 * baja) + .46 * ru(V, 5, 3, 51))
def relieve(v, huesos):
    def f(V, N): to, ra, bo = placas(V); se = seca(V) * (1 - huesos(V)); mo = donde_musgo(V, N, v) * (1 - huesos(V)); ca_ = donde_cal(V, N) * (1 - huesos(V)) if v else 0 * mo; lo = (1 - mo) * (1 - ca_) * (1 - huesos(V)); return .014 * lo * ru(V, 5, 3, 6) + .040 * lo * sua(.06, .36, ru(V, 3.4, 2, 91)) - .030 * lo * se * ra + .010 * lo * se * (bo - ra) + .008 * lo * se * to + .012 * lo * ru(V * [1, .16, 1], 10, 2, 12) + mo * (1 - ca_) * (.012 + .016 * ru(V, 21, 2, 9)) + ca_ * (.010 + .012 * ru(V * [1, .35, 1], 16, 2, 8))
    return f
def pinta(V, N, hon, pi, v, hu, tope=1.0, hueco=None):
    """El barro: seco y claro donde le da el aire, mojado donde escurre, rajado. Encima el musgo, la cal y el hueso. Devuelve color y materia."""
    Q = PIEL[pi]; n1, n2, n3 = ru(V, 3.0, 3, 1), ru(V, 9, 2, 4), ru(V, 30, 2, 7); arr = sua(-.3, .8, N[:, 1]); ch = ru(V * [1, .14, 1], 13, 3, 12); to, ra, bo = placas(V); se = seca(V); g = ra * se; mo = donde_musgo(V, N, v) * (1 - hu) * tope; cl = donde_cal(V, N) * (1 - hu) if v else 0 * mo; lo = sua(1.10, .35, V[:, 1] + .14 * n1)
    c = capa(tono(len(V), Q['b1']), Q['b2'], .85 * sua(-.05, .35, n1 + .35 * n2)); c = capa(c, Q['seco'], .85 * sua(.02, .50, hon * .9 + .40 * arr + .45 * n2 - .12) * (1 - .7 * lo)); c = capa(c, Q['moja'], .82 * sua(.03, .20, ch) * (1 - .6 * arr)); c = capa(c, Q['seco'], .6 * sua(.10, .40, ru(V, 3.4, 2, 91)) * (1 - .6 * lo)); c = capa(c, Q['moja'], .50 * lo); c = capa(c, Q['seco'], .45 * sua(.10, .30, -ch) * (1 - arr)); c = np.clip(c * (1 + .24 * to * se)[:, None], 0, 1); c = capa(c, Q['seco'], .55 * se * np.clip(bo - ra, 0, 1)); c = capa(c, Q['hondo'], .94 * g); c = capa(c, Q['hondo'], .95 * np.clip(-hon * 1.5, 0, 1)); c = c if hueco is None else capa(c, Q['hondo'] * .55, .96 * hueco(V)); mo = mo if hueco is None else mo * (1 - hueco(V))
    as_ = mez(.90, .58, np.clip(.9 * sua(.06, .26, ch) * (1 - .6 * arr) + .7 * lo, 0, 1)); k = capa(tono(len(V), C['hueso']), C['hueso2'], sua(-.1, .5, n2 + .4 * n1 - hon * .5)); k = capa(k, C['hueso3'], .9 * np.clip(-hon * 1.3, 0, 1)); k = capa(k, Q['b2'], .62 * sua(-.10, .30, n1 + .6 * n2)); k = capa(k, C['musgo3'], .35 * sua(.12, .4, -n1)); c = capa(c, k, hu); as_ = mez(as_, .52, hu)
    q = capa(tono(len(V), C['musgo3']), C['musgo'], sua(-.40, .22, hon + .55 * n3 + .2 * n2)); q = capa(q, C['musgo2'], .9 * sua(.18, .75, hon + .8 * n3 + .35 * arr)); c = capa(c, q, mo); as_ = mez(as_, .95, mo); pasa = .18 * mo + .05
    if v: q = capa(tono(len(V), C['cal']), C['cal2'], sua(.1, -.5, hon + .5 * n2)); q = capa(q, C['cal3'], .55 * sua(.10, .45, n1 + .3 * ch)); c = capa(c, q, cl); as_ = mez(as_, .42, cl); pasa = pasa + .12 * cl
    return np.clip(c * (1 + .07 * n3)[:, None], 0, 1), np.stack([np.clip(as_, .42, 1), 0 * as_, pasa, 0 * as_], 1)

# ------------------------------------------------------------------ las manos
def mano(b, cierra=16):
    w = J['hand_l']; b.hueso(fm((0, .10, -.01)), fm((.004, -.03, 0)), .125, .108, k=.03, n='muneca'); b.lonja(fm((.006, -.05, .008)), fm((0, -.190, .0)), .118, .138, RM[0], .58, k=.035, n='palma')
    for z, la, r in ((.096, .275, .0560), (-.004, .300, .0590), (-.100, .255, .0530)):
        p = v3(.004, -.200, z); d1, d2 = (uni(v3(-math.sin(gr(a)), -math.cos(gr(a)), z * 1.1)) for a in (cierra, cierra * 2.5)); q = p + d1 * la * .52; b.hueso(fm(p - d1 * .03), fm(q), r * 1.06, r, k=.014, n='falange'); b.huevo(fm(q + v3(.008, 0, 0)), (r * 1.10,) * 3, k=.010, n='nudo'); b.hueso(fm(q), fm(q + d2 * la * .46), r * .98, r * .74, k=.008, n='falange'); PUNTAS.append((q + d2 * la * .46, d2, r))
    p = v3(-.030, -.075, .105); q = p + v3(-.040, -.115, .085); b.hueso(fm(p), fm(q), .060, .054, k=.02, n='pulgar'); d2 = uni(v3(-.30, -.85, .22)); b.hueso(fm(q), fm(q + d2 * .100), .053, .040, k=.010, n='pulgar'); PUNTAS.append((q + d2 * .100, d2, .050))
PUNTAS = []

# ------------------------------------------------------------------ la cabeza: una calavera ancha y baja con barro encima
def craneo(b, v):
    b.entra(RH.T, HC, KH(v)); h, H = b.hueso, b.huevo; H((0, .050, -.055), (.168, .125, .185), k=.03, n='craneo'); H((0, -.030, .060), (.150, .100, .130), k=.05, n='cara'); h((.022, .082, .128), (.142, .052, .082), .047, .036, k=.018, par=True, n='ceja'); H((.078, .012, .156), (.050, .034, .054), k=.014, op='-', par=True, n='cuenca'); H((.128, -.030, .092), (.055, .038, .062), k=.028, par=True, n='pomulo')
    h((0, .028, .165), (0, -.030, .212), .027, .044, k=.02, n='hocico'); H((.021, -.026, .248), (.013, .020, .022), k=.006, op='-', par=True, n='poro'); b.tubo([(-.155, -.080, .07), (-.095, -.072, .170), (0, -.066, .212), (.095, -.072, .170), (.155, -.080, .07)], (.022, .029, .034, .029, .022), k=.02, n='labio'); h((0, .00, -.10), (0, -.05, -.30), .150, .185, k=.06, n='nuca')
    b.tubo([(.055, .125, .10), (.070, .155, -.02), (.050, .150, -.16)], (.018, .020, .014), k=.016, par=True, n='cresta'); b.tubo([(.045, -.005, .215), (.085, -.040, .190), (.125, -.068, .130)], (0, 0), op='surco', am=.012, k=.012, par=True, n='arruga'); b.tubo([(-.03, .112, .140), (0, .104, .156), (.03, .112, .140)], (0, 0), op='surco', am=.014, k=.014, n='ceno')
def quijada(b, v):
    b.entra(RH.T, HC, KH(v)); h, H = b.hueso, b.huevo; h((.140, -.070, -.01), (.122, -.140, .120), .042, .050, k=.03, par=True, n='rama'); h((.122, -.140, .120), (0, -.158, .250), .052, .068, k=.03, par=True, n='arco'); H((0, -.190, .215), (.095, .052, .075), k=.03, n='menton'); b.tubo([(-.13, -.098, .10), (-.075, -.100, .215), (0, -.102, .262), (.075, -.100, .215), (.13, -.098, .10)], (.016, .020, .022, .020, .016), k=.012, n='encia')
def oreja(J_, v, l, rota=False, pi=1, grupo=0):
    """Una hoja de cuero comida por los bordes. La rota es un muñón."""
    m = v3 if l == 'l' else esp; P = [(.150, .070, -.030), (.215, .115, -.070), (.290, .120, -.120), (.345, .070, -.160), (.300, .030, -.145), (.285, -.015, -.130), (.235, -.005, -.100), (.160, -.030, -.060), (.225, .052, -.060)] if not rota else [(.150, .070, -.030), (.190, .095, -.055), (.205, .070, -.075), (.225, .060, -.080), (.198, .035, -.075), (.190, .010, -.075), (.172, .000, -.070), (.160, -.030, -.060), (.180, .045, -.045)]
    V = np.array([m(ca(p, v)) for p in P]); T = np.array([(8, i, (i + 1) % 8) for i in range(8)], np.int32); T = T if l == 'l' else T[:, ::-1]; N = cb.normales_malla(V, T); Q = PIEL[pi]; k = tono(9, Q['cara']); k[2:6] = Q['b2']; k[8] = Q['hondo'] * 1.4; J_.pone(V, N, T, k, (.7, 0, .30, 0), f'oreja_{l}', 1, grupo, T, 'oreja')

# ------------------------------------------------------------------ piezas sueltas
def raiz_de(campo, c, d, lejos=1.1): return v3(c) + uni(v3(d)) * cb.rayos(campo, [v3(c)], [uni(v3(d))], lejos, 200)[0]
def tiras(J_, P, largo, ancho, hueso, cad, seed, lado=None, grupo=0, parte=10, seco=0.0):
    """Musgo que cuelga: tiras rotas, la raíz pegada al cuerpo y lo demás en su cadena."""
    d = np.random.default_rng(seed); E = J_.E; P = [v3(p) + d.normal(0, .018, 3) * [1, 1, .3] for p in P for _ in range(2)]
    for i, p in enumerate(P):
        la, w = largo * d.uniform(.45, 1.20), ancho * d.uniform(.35, .75); u = uni(v3(lado if lado is not None else (1, 0, .2)) + d.normal(0, .25, 3) * [1, .2, 1]); s = d.normal(0, .05, 2); red = [[v3(p) + u * w * q * k + v3(s[0] * t, .012 * (t == 0) - la * t * (1 - .10 * abs(q) * (t > .5)), s[1] * t) for q in (-.5, 0, .5)] for t, k in ((0, .8), (.33, 1.0), (.68, .80), (1.0, .16))]
        V, N, T, T2, uv = al.jiron(red, [0, 2, 3], [0, 2]); t = uv[:, 1]; c = capa(tono(len(V), C['musgo3']), C['musgo'] if (pardo := d.uniform()) > seco else C['tronco'] * 1.15, sua(.0, .5, t)); c = capa(c, C['musgo2'] if pardo > seco else C['soga'] * .8, d.uniform(.10, .6) * sua(.45, 1.0, t)); f = np.round(t * 3).astype(int); H = np.tile([E[hueso], E[cad + '_1'], E[cad + '_2'], 0], (len(V), 1)); W = np.array([(1, 0, 0, 0), (.25, .75, 0, 0), (0, .45, .55, 0), (0, 0, 1, 0)], float)[f]; J_.pone(V, N, T, c, (.95, 0, .35, 0), hueso, parte, grupo, T2, 'musgo', 1, (H, W))
def eslabon(c, t, u, la=.060, an=.040, r=.0150, n=8):
    """Un eslabón: t a lo largo de la cadena, u hacia dónde es ancho."""
    t = uni(v3(t)); u = uni(v3(u) - t * (v3(u) @ t)); w = np.cross(t, u); a = np.arange(n) * PI2 / n + PI2 / n / 2; P = v3(c) + np.outer(np.cos(a) * an, u) + np.outer(np.sin(a) * la, t); e = uni(np.outer(np.cos(a) / an, u) + np.outer(np.sin(a) / la, t)); V, N = [], []
    for k in range(4): q = e * math.cos(PI2 * k / 4 + .785) + w * math.sin(PI2 * k / 4 + .785); V.append(P + q * r); N.append(q)
    V, N = np.stack(V, 1).reshape(-1, 3), np.stack(N, 1).reshape(-1, 3); T, T2 = [], []
    for i in range(n):
        for k in range(4): a_, b_, c_, d_ = i * 4 + k, ((i + 1) % n) * 4 + k, ((i + 1) % n) * 4 + (k + 1) % 4, i * 4 + (k + 1) % 4; T += [(a_, b_, c_), (a_, c_, d_)]
    for i in range(0, n, 2):
        for k in (0, 2): a_, b_, c_, d_ = i * 4 + k, ((i + 2) % n) * 4 + k, ((i + 2) % n) * 4 + (k + 2) % 4, i * 4 + (k + 2) % 4; T2 += [(a_, b_, c_), (a_, c_, d_)]
    T = np.array(T, np.int32); m = ((np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1) < 0).mean() > .5; T = T[:, ::-1].copy() if m else T; return V, N, T, np.array(T2, np.int32)
def metal(V, N, luz, medio, oscuro, oxido=None, s=0): n1, n2 = ru(V, 11, 3, 3 + s), ru(V, 40, 2, 5 + s); c = capa(tono(len(V), medio), luz, .8 * sua(.0, .8, N[:, 1] * .7 + .5 * n2)); c = capa(c, oscuro, .7 * sua(-.1, -.8, N[:, 1] + .4 * n1)); return c if oxido is None else capa(c, oxido, .85 * sua(.02, .30, n1 + .3 * n2))
def torno(perfil, n, c0):
    """Un cuerpo de vuelta: perfil [(radio, alto)], de arriba abajo."""
    a = np.arange(n) * PI2 / n; V = np.array([(r * math.sin(x), y, r * math.cos(x)) for r, y in perfil for x in a]) + v3(c0); m = len(perfil); T = np.array([q for j in range(m - 1) for i in range(n) for q in ((j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n), (j * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n))], np.int32); return V, T
CAMPANA = [(.020, .004), (.085, .000), (.128, -.018), (.150, -.050), (.157, -.095), (.164, -.110), (.160, -.125), (.166, -.190), (.177, -.260), (.190, -.315), (.199, -.326), (.197, -.342), (.216, -.385), (.238, -.420), (.262, -.452), (.266, -.470), (.256, -.482), (.236, -.470), (.205, -.400), (.168, -.290), (.146, -.120), (.100, -.060), (.0, -.050)]
def campana(J_):
    """La de vísperas: bronce que fue dorado, verde donde le escurrió la cueva, el canto gastado de tanto sonar y un bocado que le falta."""
    n = 20; V, T = torno(CAMPANA, n, K_CAMP); q = V - K_CAMP; an = np.arctan2(q[:, 0], q[:, 2]); y = q[:, 1]; i = np.repeat(np.arange(len(CAMPANA)), n); mu = np.exp(-((an - 2.2) / .30) ** 2) * sua(-.40, -.47, y); V = V + np.stack([0 * mu, .060 * mu, 0 * mu], 1); N = cb.normales_malla(V, T); N = N if (N * (q * [1, 0, 1]))[i < 12].sum() > 0 else -N; dentro = i >= 17
    n1, n2 = ru(V * [1, .35, 1], 12, 3, 31), ru(V, 34, 2, 8); ve = sua(.0, .32, n1 + .25 * n2 + .22 * sua(-.05, -.02, y) - .30 * sua(-.40, -.45, y)); c = capa(tono(len(V), C['bronce']), C['bronce2'], .6 * sua(.1, .5, -n1)); c = capa(c, C['verde'], .88 * ve); c = capa(c, C['verde2'], .6 * ve * sua(.0, .4, n2)); ban = np.maximum.reduce([np.exp(-((y - a) / .011) ** 2) for a in (-.110, -.326)]); c = capa(c, C['oro'], .85 * np.maximum(ban, sua(-.435, -.462, y) * ~dentro)); c = capa(c, C['negra'], .82 * dentro); m = np.stack([mez(.34, .72, ve), mez(.85, .15, ve) * ~dentro, 0 * ve, 0 * ve], 1)
    ix = np.arange(len(V)).reshape(-1, n); fi, co = [1, 3, 9, 12, 15, 17], list(range(0, n, 2)); T2 = np.array([t for a, b in zip(fi[:-1], fi[1:]) for s, e in zip(co, co[1:] + co[:1]) for t in ((ix[a, s], ix[b, s], ix[b, e]), (ix[a, s], ix[b, e], ix[a, e]))] + [(ix[1, 0], ix[1, s], ix[1, e]) for s, e in zip(co[1:-1], co[2:])] + [(ix[17, 0], ix[17, e], ix[17, s]) for s, e in zip(co[1:-1], co[2:])], np.int32); J_.pone(V, N, T, c, m, 'campana_2', 11, 0, T2, 'campana')
    # la señal de la santa, en relieve (un sol partido por una cruz), y las asas de la corona
    def en(a, h_, sale=.007): r = np.interp(-h_, [-p[1] for p in CAMPANA[3:15]], [p[0] for p in CAMPANA[3:15]]) + sale; return K_CAMP + v3(r * math.sin(a), h_, r * math.cos(a))
    for g in (0.0, math.pi):
        for P, w in (([(g, -.145), (g, -.300)], .013), ([(g - .36, -.205), (g + .36, -.205)], .013)):
            X = [en(mez(P[0][0], P[1][0], t), mez(P[0][1], P[1][1], t)) for t in (0, .5, 1)]; e = UP if abs(P[0][1] - P[1][1]) < .01 else v3(math.cos(g), 0, -math.sin(g)); red = [[x - e * w, x + e * w] for x in X]; V, N, T, T2, _ = al.jiron(red, [0, 2], [0, 1]); ou = V - K_CAMP; s = 1 if (N * ou * [1, 0, 1]).sum() > 0 else -1; J_.pone(V, N * s, T if s > 0 else T[:, ::-1].copy(), C['oro'], (.28, .9, 0, .02), 'campana_2', 11, 0, T2, 'signo')
        X = [en(g + .30 * math.cos(a) * 1.0, -.205 + .050 * math.sin(a)) for a in np.linspace(0, PI2, 11)]; V, N, T, T2, _, _ = al.manga(X, [.0065] * 11, 4, None, [0, 3, 6, 10], 2); J_.pone(V, N, T, C['oro'], (.28, .9, 0, .02), 'campana_2', 11, 0, T2, 'signo')
    for g in (0, math.pi / 2): u = v3(math.cos(g), 0, math.sin(g)); V, N, T, T2, _, _ = al.manga([K_CAMP + u * .062 * math.cos(a) + UP * (.085 * math.sin(a) - .006) for a in np.linspace(0, math.pi, 7)], [.017] * 7, 5, np.cross(u, UP), [0, 3, 6], 2); J_.pone(V, N, T, metal(V, N, C['bronce'], C['bronce'] * .8, C['bronce2'], C['verde2']), (.5, .6, 0, 0), 'campana_2', 11, 0, T2, 'asa')
    V, N, T, T2, _, _ = al.manga([K_CAMP - v3(0, y_, 0) for y_ in (.055, .24, .375, .395, .420, .452, .478)], [.013, .015, .022, .046, .058, .046, .018], 7, None, [0, 2, 4, 6], 2); J_.pone(V, N, T, metal(V, N, C['gastado'], C['hierro'], C['hierro2'], C['oxido']), (.5, .7, 0, 0), 'campana_3', 11, 0, T2, 'badajo')
def cadena(J_, campo, nor):
    """Una gargantilla de eslabones que baja por los dos lados del cuello, y donde sube se le metió en la carne: cada eslabón más hondo que el anterior. Tres vuelven a salir por el lomo."""
    E = J_.E; me = [A_CAMP + v3(0, .010, 0), v3(.11, 1.815, .690), v3(.215, 1.900, .575), v3(.290, 2.030, .430), v3(.345, 2.170, .290), v3(.400, 2.290, .150)]; P = cb.curva(np.array([esp(p) for p in me[:0:-1]] + me), 21); m = len(P); R = []
    for i, p in enumerate(P):
        f = abs(i - m // 2) / (m // 2); q = p.copy(); off = mez(.030, -.034, sua(.45, 1.0, f))
        if f > .22:
            for _ in range(5): q = q - nor(q[None])[0] * (campo(q[None])[0] - off)
        R.append(q)
    R = np.array(R); t = np.gradient(R, axis=0); N_ = nor(R); H, W = cb.pegado(1, E['neck_01']); col = lambda V, N: metal(V, N, C['gastado'], C['hierro'], C['hierro2'], C['oxido'])
    for i, p in enumerate(R):
        u = np.cross(t[i], N_[i]) if i % 2 else N_[i]; V, N, T, T2 = eslabon(p, t[i], u, .058, .042, .0165); k = sua(.35, .95, abs(i - m // 2) / (m // 2)) * .55; Hh = np.tile([E['neck_01'], E['spine_03'], 0, 0], (len(V), 1)); J_.pone(V, N, T, col, (.45, .75, 0, 0), 'neck_01', 11, 0, T2, 'cadena', 0, (Hh, np.tile([1 - k, k, 0, 0], (len(V), 1))))
    for i, y in enumerate((.000, -.062, -.124)): V, N, T, T2 = eslabon(A_CAMP + v3(0, y - .018, .0), UP, (1, 0, 0) if i % 2 else (0, 0, 1), .050, .036, .0155); J_.pone(V, N, T, col, (.45, .75, 0, 0), 'campana_1', 11, 0, T2, 'cadena')
    for i, (x, z) in enumerate(((-.20, -.52), (-.145, -.565), (-.085, -.60))): p = raiz_de(campo, (x, 1.95, -.20), (x * .4, .62, z), 1.0); n = nor(p[None])[0]; V, N, T, T2 = eslabon(p + n * (.018 - .024 * (i != 1)), (1, -.45, -.30), n if i % 2 else np.cross(n, (1, -.45, -.3)), .058, .042, .0165); J_.pone(V, N, T, col, (.45, .75, 0, 0), 'spine_03', 11, 0, T2, 'cadena')
def hierro(J_, v):
    """La quijada que le pusieron: una batea de cuatro chapas dobladas a golpes, remachada, con un canto de dientes de hierro, los pernos de la bisagra y la faja que le pasa por encima de la cabeza."""
    k = KH(v); A = [v3(.190, -.070, -.030), v3(.206, -.128, .135), v3(.140, -.145, .305), v3(0, -.146, .356)]; b = Barro(); b.entra(RH.T, HC, k)
    for s in (1, -1):
        for j, (p, q) in enumerate(zip(A[:-1], A[1:])):
            p, q = p * [s, 1, 1], q * [s, 1, 1]; d = uni(q - p); al_ = (.050, .066, .074)[j]; n = uni(np.cross(d, UP)); u = np.cross(n, d); b.caja((p + q) / 2 + v3(0, -.012 * j, 0), (np.linalg.norm(q - p) / 2 + .008, al_, .0125), .004, np.stack([d, u, n]), k=.005, n='chapa')
    b.caja((0, -.214, .145), (.168, .012, .175), .005, rx(gr(6)), k=.006, n='piso'); b.caja((0, -.148, .370), (.040, .070, .010), .004, k=.003, n='refuerzo'); b.tubo([A[0] + v3(0, .050, 0), A[1] + v3(.004, .058, 0), A[2] + v3(0, .052, .004), A[3] + v3(0, .050, .006)], (.016, .018, .019, .020), k=.004, pasos=6, par=True, n='canto')
    def pi_(V, N, hon):
        q = (V - HC) @ RH / k; n1, n2 = ru(V, 12, 3, 3), ru(V, 36, 2, 5); c = capa(tono(len(V), C['hierro']), C['hierro2'], .75 * sua(.1, .6, -N[:, 1] + .5 * n1)); c = capa(c, C['oxido'], .85 * sua(.05, .30, n1 + .25 * n2 - .25 * hon)); c = capa(c, C['oxido2'], .8 * sua(.10, .40, ru(V * [1, .2, 1], 20, 2, 17)) * sua(-.10, -.19, q[:, 1])); c = capa(c, C['gastado'], .85 * sua(.12, .55, hon + .2 * n2)); den = (q[:, 1] > -.20) & (b.cual(V, ['chapa', 'piso', 'refuerzo', 'canto'])[0] < 2) & ((N * (V - ca((0, -.13, .10), v))).sum(1) < 0); c = capa(c, C['negra'], .80 * den); return c, np.stack([np.clip(.44 + .35 * sua(.05, .3, n1), .3, .9), .75 * (1 - .6 * sua(.05, .3, n1)), 0 * n1, 0 * n1], 1)
    J_.duro(b, 'quijada', 760, 330, pi_, h=.0068, ang=42, parte=1, nombre='hierro')
    d = np.random.default_rng(6); hi = lambda V, N: metal(V, N, C['gastado'], C['hierro'], C['hierro2'], C['oxido'])
    for a, l, r in ((-1.0, .165, .032), (-.74, .085, .026), (-.50, .120, .028), (-.25, .070, .024), (.02, .100, .026), (.28, .065, .024), (.76, .100, .026), (1.0, .200, .034)):      # (le falta uno)
        j = min(2.999, abs(a) * 2.35 + .0); i = 3 - j; f = i - int(i); B_ = [q + v3(0, .050, .004) for q in A]; i0 = min(2, int(i)); p = mez(B_[i0], B_[i0 + 1], i - i0) * [1 if a >= 0 else -1, 1, 1]; J_.cono(ca(p + v3(0, -.01, 0), v), ca(p + v3(d.normal(0, .010), l, .012 + .012 * abs(a)), v), r * k, C['gastado'] * .92, 'quijada', 4, None, (.38, .8, 0, 0), C['oxido2'], parte=1, nombre='diente')
    for s in (1, -1):      # los pernos y la faja
        for q, r, g in ((v3(.196, -.050, -.030), .050, .022), (v3(.214, -.050, -.030), .024, .020)): q = q * [s, 1, 1]; V, N, T, T2, _, _ = al.manga([ca(q, v), ca(q + v3(s * g, 0, 0), v)], [r * k, r * k * .92], 8, (0, 1, 0), [0, 1], 2, True); J_.pone(V, N, T, hi, (.45, .75, 0, 0), 'quijada', 1, 0, T2, 'perno')
        for q in ((.206, -.115, .055), (.200, -.155, .145), (.180, -.110, .210), (.146, -.175, .292), (.092, -.120, .336), (.030, -.190, .376), (.030, -.110, .384)): V, N, T = cb.esfera(3, 6); n = uni(v3(q) * [1, .0, .6]); J_.pone(ca((v3(q) + n * .006 + V * .0135) * [s, 1, 1], v), (RH @ (N * [s, 1, 1]).T).T, T if s > 0 else T[:, ::-1], C['gastado'] * .95, (.35, .8, 0, 0), 'quijada', 1, 0, T[:0], 'remache')
    X = [v3(x, y, z) for x, y, z in ((.205, -.050, -.030), (.196, .040, -.035), (.160, .120, -.045), (.085, .178, -.050), (0, .194, -.052))]; X = [ca(p, v) for p in X] + [ca(p * [-1, 1, 1], v) for p in X[-2::-1]]; V, N, T, T2, _, _ = al.manga(X, [(.036 * k, .010 * k)] * 9, 6, RH @ v3(0, 0, 1), [0, 2, 4, 6, 8], 2); J_.pone(V, N, T, hi, (.45, .75, 0, 0), 'Head', 1, 0, T2, 'faja')
    for q in ((.172, .098, -.030), (.040, .196, -.040), (-.120, .160, -.040)): V, N, T = cb.esfera(3, 6); J_.pone(ca(v3(q) * 1.02 + V * .015, v), (RH @ N.T).T, T, C['gastado'], (.35, .8, 0, 0), 'Head', 1, 0, T[:0], 'remache')
def cueva_encima(J_, campo):
    """Lo que la cueva le crió en el lomo: piedras de cal con sus anillos y una mata de hongos que alumbran."""
    d = np.random.default_rng(12)
    for x, z, l, r in ((.07, -.22, .44, .125), (-.19, -.32, .25, .100), (.30, -.30, .31, .105), (.70, -.06, .25, .092), (.47, -.10, .13, .070), (-.06, -.46, .13, .075), (-.62, -.06, .11, .062)):
        p = raiz_de(campo, (x, 1.95, z), (.0, 1, 0), .9); n = 7; i = np.linspace(0, 1, n); R = r * (1 - .66 * i ** .62) * (1 + .11 * np.cos(np.arange(n) * math.pi)); le = d.normal(0, .035, 2); X = [p + v3(le[0] * t * l / .3, -.035 + (l + .035) * t, le[1] * t * l / .3) for t in i]; V, N, T, T2, ix, _ = al.manga(X, R, 7, None, [0, 3, 6], 2, .8); u = ix / (n - 1); c = capa(tono(len(V), C['cal2']), C['cal'], sua(.0, .6, u + .3 * (ix % 2))); c = capa(c, C['cal3'], .7 * sua(.45, .0, u)); c = capa(c, C['musgo'], .6 * sua(.2, .5, ru(V, 9, 2, 3)) * sua(.8, .2, u)); J_.pone(V, N, T, c, (.38, 0, .25, 0), 'spine_03' if abs(x) < .55 else 'clavicle_l' if x > 0 else 'clavicle_r', 0, 0, T2, 'piedra')
    for x, y, z, s in ((.34, 2.20, -.55, 1.25), (.43, 2.24, -.50, 1.0), (.27, 2.30, -.57, .85), (.50, 2.16, -.44, .8), (.38, 2.34, -.50, .7), (-.30, 2.16, -.58, .9), (-.38, 2.22, -.50, .65), (.92, 2.10, -.20, .8), (.88, 2.02, -.26, .6)): hongo(J_, campo, (x, y, z), s, 'spine_03' if abs(x) < .6 else 'clavicle_l')
def hongo(J_, campo, c, s, hueso, grupo=0):
    d = uni(v3(c) - v3(c[0] * .55, 1.95, -.12)); p = raiz_de(campo, v3(c[0] * .55, 1.95, -.12), d, 1.2); q = uni(d + UP * .9); a = p + q * .075 * s; V, N, T, T2, _, _ = al.manga([p - q * .01, a], [.015 * s, .012 * s], 4); J_.pone(V, N, T, C['hongo2'], (.5, 0, .5, .05), hueso, 0, grupo, T2[:2], 'hongo'); G = cb.eje(q); an = np.arange(7) * PI2 / 7; V = np.concatenate([a + (np.cos(an)[:, None] * G[0] + np.sin(an)[:, None] * G[1]) * r * s + q * h * s for r, h in ((.022, -.004), (.068, .000), (.050, .030))] + [[a + q * .044 * s]]); T = np.array([t for j in range(2) for i in range(7) for t in ((j * 7 + i, j * 7 + (i + 1) % 7, (j + 1) * 7 + (i + 1) % 7), (j * 7 + i, (j + 1) * 7 + (i + 1) % 7, (j + 1) * 7 + i))] + [(14 + i, 14 + (i + 1) % 7, 21) for i in range(7)], np.int32); N = cb.normales_malla(V, T); N = N if N[21] @ q > 0 else -N; c_ = np.concatenate([tono(7, C['hongo'] * .95), tono(7, C['hongo']), tono(8, C['hongo2'])]); J_.pone(V, N, T, c_, np.stack([.4 + 0 * V[:, 0], 0 * V[:, 0], .6 + 0 * V[:, 0], np.r_[np.full(7, .34), np.full(7, .22), np.full(8, .09)]], 1), hueso, 0, grupo, T[14:][::2], 'hongo')
def mangle(J_, campo, g=3):
    """Durmió tanto que le nació un mangle: el tronco torcido, las raíces que lo abrazan y unas pocas hojas."""
    d = np.random.default_rng(4); p = raiz_de(campo, (.18, 1.95, -.25), (.10, 1, -.18), 1.0); q = [p - v3(0, .05, 0), p + v3(.03, .16, -.03), p + v3(-.03, .34, -.02), p + v3(.05, .52, .05), p + v3(.16, .66, .10)]; co = lambda V, N: capa(tono(len(V), C['tronco']), C['tronco2'], sua(.1, -.5, N[:, 1] + .5 * ru(V, 22, 2, 3))); ram = [(q, [.055, .044, .034, .024, .010]), ([q[2], q[2] + v3(-.10, .12, .02), q[2] + v3(-.22, .17, .09)], [.026, .018, .007]), ([q[3], q[3] + v3(-.02, .12, -.08), q[3] + v3(-.10, .20, -.17)], [.020, .014, .006]), ([q[1], q[1] + v3(.13, .06, .03), q[1] + v3(.22, .17, .0)], [.022, .015, .006])]
    for X, r in ram: V, N, T, T2, _, _ = al.manga(cb.curva(np.array(X), len(X) * 2 - 1), np.interp(np.linspace(0, 1, len(X) * 2 - 1), np.linspace(0, 1, len(X)), r), 5, None, None, 2); J_.pone(V, N, T, co, (.85, 0, 0, 0), 'spine_03', 10, g, T2, 'mangle')
    for a, l in ((.3, .50), (1.3, .42), (2.5, .46), (3.6, .55), (4.7, .44), (5.6, .52)):
        X = []; w = p + v3(0, .08, 0)
        for t in np.linspace(0, 1, 6): z = p + v3(math.cos(a) * l * t, .10 * (1 - t) - .10 * t, math.sin(a) * l * t * .8); f = campo(z[None])[0]; z = z + v3(0, -1, 0) * f * .7 if f > 0 else z - v3(0, -1, 0) * -f; X.append(z if t > 0 else w)
        V, N, T, T2, _, _ = al.manga(X, np.linspace(.026, .008, 6), 4, None, [0, 3, 5], 2); J_.pone(V, N, T, co, (.85, 0, 0, 0), 'spine_03', 10, g, T2, 'mangle')
    for X, _ in ram:
        for i in range(6): e = X[-1] + d.normal(0, .055, 3); u = uni(d.normal(0, 1, 3) * [1, .35, 1] + v3(0, .25, 0)); w = uni(np.cross(u, UP)); l = d.uniform(.10, .16); V = np.array([e, e + u * l * .5 + w * l * .24, e + u * l, e + u * l * .5 - w * l * .24]); J_.pone(V, tono(4, uni(np.cross(w, u) * np.sign(np.cross(w, u)[1] + 1e-9) + UP * .5)), np.array([(0, 1, 2), (0, 2, 3)], np.int32), capa(tono(4, C['hoja']), C['hoja2'], np.array([0, .4, 1, .4]) * d.uniform(.5, 1)), (.45, 0, .5, 0), 'spine_03', 10, g, np.array([(0, 1, 2)], np.int32) if i % 2 else None, 'mangle')
def nasa(J_, campo, g=4):
    """El que durmió donde pescan: la nasa de mimbre clavada en la joroba y el remo que se le quedó atravesado."""
    c = raiz_de(campo, (-.10, 1.95, -.30), (-.16, 1, -.42), 1.0) + v3(0, .09, -.03); e = uni(v3(.85, .25, -.35)); F = cb.eje(e); co = lambda V, N: capa(tono(len(V), C['nasa']), C['tronco2'], sua(.1, -.6, N[:, 1] + .5 * ru(V, 30, 2, 3))); R = lambda t: .170 * (1 - .45 * t ** 2)
    for t in (0, .33, .66, 1.0): an = np.linspace(0, PI2, 10); X = [c + e * (t - .5) * .46 + (F[0] * math.cos(a) + F[1] * math.sin(a)) * R(t) * (1 + .05 * math.sin(a * 3 + t * 9)) for a in an]; V, N, T, T2, _, _ = al.manga(X, [.0115] * 10, 4, None, [0, 3, 6, 9], 2); J_.pone(V, N, T, co, (.85, 0, .1, 0), 'spine_03', 10, g, T2, 'nasa')
    for a in np.arange(9) * PI2 / 9:
        X = [c + e * (t - .5) * .46 + (F[0] * math.cos(a) + F[1] * math.sin(a)) * R(t) for t in (0, .5, 1.0)]; V, N, T, T2, _, _ = al.manga(X, [.0085] * 3, 3, None, [0, 2], 1); J_.pone(V, N, T, co, (.85, 0, .1, 0), 'spine_03', 10, g, T2[:2], 'nasa')
    p = raiz_de(campo, (.35, 1.95, -.28), (.25, .8, -.45), 1.0); u = uni(v3(-.30, .88, -.36)); V, N, T, T2, _, _ = al.manga([p - u * .12, p + u * .30, p + u * .62], [.024, .021, .020], 5, None, [0, 2], 2); J_.pone(V, N, T, co, (.8, 0, 0, 0), 'spine_03', 10, g, T2, 'remo'); w = uni(np.cross(u, v3(.2, .1, 1))); V, N, T, T2, cu = al.bloque((.075, .17, .011), lambda P: p + u * .78 + P @ np.stack([w, u, np.cross(w, u)]), .006, 'z', np.random.default_rng(3), .012); J_.pone(V, N, T, lambda V, N: capa(tono(len(V), C['nasa'] * 1.15), C['tronco'], .6 * sua(.0, .4, ru(V, 20, 2, 9))), (.8, 0, 0, 0), 'spine_03', 10, g, T2, 'remo')

def raices(J_, campo, nor, cu, v):
    """Raíces que se le metieron a flor de barro: lo cruzan y vuelven a entrar."""
    for k, (X, r) in enumerate((([(.10, 1.30, .42), (.30, 1.52, .36), (.42, 1.80, .30), (.62, 2.02, .24), (.86, 1.90, .08)], .034), ([(.90, 1.80, -.20), (.60, 2.10, -.34), (.28, 2.10, -.58), (-.10, 1.86, -.60), (-.36, 1.52, -.52)], .038), ([(-.80, 1.90, .10), (-.94, 1.60, .08), (-1.05, 1.34, .08), (-1.22, 1.06, .02)], .030), ([(.20, 1.10, .36), (.34, .90, .22), (.50, .70, .16), (.60, .44, .08)], .030), ([(-.22, 1.20, .36), (-.06, 1.42, .40), (-.16, 1.62, .38), (-.02, 1.84, .34)], .026))):
        P = cb.curva(np.array(X), 11); n = len(P); i = np.arange(n) / (n - 1)
        for _ in range(6): P = P - nor(P) * (campo(P) - (.010 - .05 * (np.abs(i - .5) > .46)))[:, None] * .8
        V, N, T, T2, ix, _ = al.manga(P, r * (1.05 - .55 * i) * (1 + .12 * np.cos(np.arange(n) * 2.4)), 5, None, [0, 3, 6, 10], 2); u = ru(V, 16, 2, 3 + k); c_ = capa(tono(len(V), C['tronco']), C['tronco2'], sua(.15, -.5, N[:, 1] + .6 * u)); c_ = capa(c_, C['musgo'], .6 * sua(.10, .35, ru(V, 6, 2, 31 + k))); J_.pone(V, N, T, c_, (.82, 0, 0, 0), 'spine_03', 0, 0, T2, 'raiz', 0, cb.pesos_de(V, cu.V, cu.H, cu.W))

# ------------------------------------------------------------------ armar
def malla(v):
    E = esqueleto(v); J_ = sb.Junta(E); so = Barro(); lodo(so, v); liso = so.d; lo = Barro(); lodo(lo, v); huecos(lo, v); os_ = Barro(); osamenta(os_, v, liso); b = Barro(); lodo(b, v); huecos(b, v); osamenta(b, v, liso); campo = b.d; quien = [n for n in E.n if not n.startswith(('quijada', 'oreja', 'pelo', 'campana', 'luz', 'dedos', 'hand'))]; pes = {}
    hu = lambda V: sua(.008, -.004, os_.d(V) - np.maximum(lo.d(V), 0)) * sua(.02, .004, np.abs(os_.d(V)))
    def HW(X, F):
        if 'c' not in pes: pes['c'] = cb.pesos_por_dentro(E, campo, X, F, quien, h=.020, blando=.55, base=.010)
        return pes['c']
    fino = lambda V: 1 + .9 * hu(V) + .5 * (V[:, 1] < .2) + (.5 * donde_cal(V, cb.uni(V - v3(0, 1.9, -.2))) if v else 0); skins = (7,) if v else (1, 2); g = {7: 0, 1: 1, 2: 2}
    for pi in skins: p = J_.blando(b, 4950 if v else 2900, lambda V, N, hon, pi=pi: pinta(V, N, hon, pi, v, hu(V), 1.0, lambda X: sua(-.018, -.055, liso(X)) * (1 - hu(X))), .0145, fino, HW, parte=sb.parte_humana, grupo=g[pi], nombre='cuerpo', sale=relieve(v, hu))
    # las manos: la misma para los dos lados. La derecha de Bocaferro trae los nudillos pelados de caminar encima de ellos
    PUNTAS.clear(); q = Barro(); mano(q); nud = lambda V: .9 * sua(.060, .020, np.min([np.linalg.norm(V - fm(k), axis=1) for k in ((.050, -.215, .096), (.052, -.215, 0), (.048, -.215, -.100))], 0)) * sua(-.1, .3, (V - J['hand_l']) @ RM[0])
    for pi in skins:
        p = J_.blando(q, 330 if v else 215, lambda V, N, hon, pi=pi: pinta(V, N, hon, pi, v, nud(V), .0), .0095, None, lambda X, F: dedos_pesos(E, X), parte=3, grupo=g[pi], nombre='mano', sale=lambda V, N: .008 * nud(V) + .004 * ru(V, 14, 2, 3)); r = cb.Trozo(p.V * [-1, 1, 1], p.N * [-1, 1, 1], p.T[:, ::-1].copy(), p.col, p.mat, dedos_pesos(E, p.V, 'r')[0], p.W, 5, g[pi], nombre='mano'); J_.L.append(r)
    for l, m in (('l', v3), ('r', esp)):
        for i, (c, d, r) in enumerate(PUNTAS): J_.cono(m(fm(c + d * r * .35)), m(fm(c + d * (r * .6 + .095) + v3(-.018, 0, 0))), r * .66, C['una'] * 1.1, f'dedos_{l}2' if i < 3 else f'hand_{l}', 4, None, (.4, 0, 0, 0), C['hueso3'], parte=3 if l == 'l' else 5, nombre='una')
        for x, z, r in ((.360, .255, .070), (.485, .315, .075), (.605, .245, .064)): J_.cono(m((x, .050, z + r * .3)), m((x * 1.01, .018, z + r + .070)), r * .62, C['una'] * 1.1, f'ball_{l}', 4, None, (.4, 0, 0, 0), C['hueso3'], parte=7 if l == 'l' else 9, nombre='una')
    # la cabeza
    h = Barro(); craneo(h, v); k = KH(v); loc = lambda V: (V - HC) @ RH / k
    def cara(V, N, hon, pi):
        q = loc(V); x, y, z = q.T; x = np.abs(x); qn = ru(q, 9, 3, 2); hm = np.clip(sua(.02, .07, z) * (sua(.045, .020, np.abs(y - .062 + .10 * (x - .08))) * sua(.150, .135, x) + sua(.050, .025, np.linalg.norm(q * [1, 1, 1] - np.stack([np.sign(q[:, 0]) * .128, 0 * x - .025, 0 * x + .105], 1), axis=1))), 0, 1) * sua(.35, .05, qn); c, m = pinta(V, N, hon, pi, v, hm, sua(.10, -.02, z)); Q = PIEL[pi]; c = capa(c, Q['cara'] * 1.08, .55 * sua(-.02, .10, z) * sua(.6, .1, hm) * np.clip(1 + hon * 1.5, 0, 1)); cu = sua(.052, .030, np.linalg.norm((np.stack([x, y, z], 1) - v3(.078, .010, .140)) * [1, 1.35, .6], axis=1)); c = capa(c, C['negra'], .92 * cu); po = sua(.024, .012, np.linalg.norm(np.stack([x, y], 1) - [.021, -.026], axis=1)) * sua(.20, .22, z); c = capa(c, C['negra'], .8 * po); ab = sua(-.082, -.100, y) * sua(.0, .05, z); c = capa(c, C['boca'], .9 * ab); return c, m
    for pi in skins: J_.blando(h, 1150 if v else 760, lambda V, N, hon, pi=pi: cara(V, N, hon, pi), .0068, lambda V: 1 + 1.4 * sua(.02, .12, loc(V)[:, 2]), lambda X, F: cabeza_pesos(E, X), parte=1, grupo=g[pi], nombre='cabeza', sale=lambda V, N: .006 * ru(V, 9, 3, 5) + .010 * donde_musgo(V, N, v) * sua(.10, -.02, loc(V)[:, 2]) * (1 + ru(V, 22, 2, 9)))
    for l, m in (('l', v3), ('r', esp)):
        ci = v and l == 'r'; sb.ojo_puesto(J_, m(ca((.079, .010, .134), v)), .0315 * k, m((.30, -.12, .95)), '#e6e2cf' if ci else '#ffc862', .16 if ci else .42, 'Head', '#0b0907', 1.45, filas=4, gajos=8, lej=(4, 6), pupila=None if ci else '#1b0f05')
        for pi in skins: oreja(J_, v, l, v and l == 'l', pi, g[pi])
    for x, z, l, r in ((-.115, .135, .060, .018), (-.072, .180, .045, .016), (-.030, .205, .035, .014), (.040, .204, .050, .016), (.082, .172, .040, .016), (.122, .125, .065, .018)): J_.cono(ca((x, -.078, z), v), ca((x * 1.03, -.088 - l, z + .012), v), r * k, C['colmillo'], 'Head', 4, None, (.35, 0, .1, 0), C['colmillo2'], parte=1, nombre='diente')
    if v: hierro(J_, v); cadena(J_, campo, b.n); campana(J_); cueva_encima(J_, campo)
    else:
        q = Barro(); quijada(q, v)
        for pi in skins: J_.blando(q, 260, lambda V, N, hon, pi=pi: quij_color(V, N, hon, pi, v, loc), .0070, None, None, 'quijada', 1, g[pi], 'quijada')
        for s in (1, -1):
            for gr_, L_ in ((6, 1.0), (5, 1.55)): X = [(.098 * s, -.125, .205), (.120 * s, -.045, .245 + .01 * L_), (.138 * s, -.045 + .085 * L_, .238), ((.150 + .012 * L_) * s, -.045 + .155 * L_, .200)]; X = X[:3] + [X[3]] if not (s < 0 and gr_ == 6) else X[:3]; V, N, T, T2, ix, _ = al.manga([ca(p, v) for p in cb.curva(np.array(X), 6)], np.linspace(.034, .012 if len(X) > 3 else .024, 6) * k, 6, None, [0, 2, 5], 2, 1.6 if len(X) > 3 else .2); J_.pone(V, N, T, capa(tono(len(V), C['colmillo2']), C['colmillo'], sua(0, 2.5, ix)), (.3, 0, .08, 0), 'quijada', 1, gr_, T2, 'colmillo')
            for x, z, l in ((.050, .252, .040), (.018, .262, .032)): J_.cono(ca((x * s, -.105, z), v), ca((x * s, -.105 + l, z + .008), v), .015 * k, C['colmillo'], 'quijada', 4, None, (.35, 0, .1, 0), C['colmillo2'], parte=1, nombre='diente')
        V, N, T, T2, _, _ = al.manga([ca(p, v) for p in ((0, -.120, .05), (.006, -.108, .14), (.012, -.104, .205))], [(.070 * k, .020 * k), (.062 * k, .020 * k), (.040 * k, .014 * k)], 6, RH @ v3(1, 0, 0), [0, 2], 2, 1.0); J_.pone(V, N, T, C['lengua'], (.25, 0, .3, 0), 'quijada', 1, 0, T2, 'lengua')
        tiras(J_, [ca((x, -.205 - .03 * (1 - (x / .11) ** 2), z), v) for x, z in ((-.105, .16), (-.07, .22), (-.03, .245), (.015, .255), (.055, .235), (.095, .18), (-.02, .17), (.04, .16))], .40, .090, 'quijada', 'pelo_barba', 5); mangle(J_, campo); nasa(J_, campo)
    cu = next(p for p in J_.L if p.nombre == 'cuerpo'); raices(J_, campo, b.n, cu, v)
    # el musgo que cuelga: los antebrazos como flecos, y el lomo
    for l, m in (('l', v3), ('r', esp)): tiras(J_, [m(raiz_de(campo, (x, y, z), d, .4)) for x, y, z, d in ((1.02, 1.30, -.10, (.1, -.35, -1)), (1.05, 1.18, -.06, (.5, -.3, -1)), (1.06, 1.06, -.03, (-.2, -.3, -1)), (1.08, .98, .0, (.6, -.3, -1)), (1.09, .90, .03, (0, -.4, -1)), (1.06, 1.12, -.03, (1, -.3, -.4)), (1.08, .98, .0, (1, -.4, .0)))], .40 if v else .34, .115, f'lowerarm_{l}', f'pelo_ante_{l}', 7 if l == 'l' else 9, (0, 0, 1))
    tiras(J_, [raiz_de(campo, (x, y, .0), (x * .2, -.25, 1), .8) for x, y in ((-.30, 1.02), (-.18, .94), (-.06, .98), (.07, .92), (.20, .97), (.32, 1.03), (.0, 1.06))], .44, .105, 'pelvis', 'pelo_panza', 13, seco=.55)
    tiras(J_, [raiz_de(campo, (x, y, -.20), (x * .3, -.10, -1), .8) for x, y in ((-.34, 1.62), (-.20, 1.54), (-.07, 1.62), (.07, 1.52), (.20, 1.62), (.33, 1.55), (-.27, 1.36), (.0, 1.34), (.27, 1.38))], .56 if v else .46, .120, 'spine_02', 'pelo_lomo', 11, seco=.35); return E, J_.L, b
def quij_color(V, N, hon, pi, v, loc): q = loc(V); c, m = pinta(V, N, hon, pi, v, .8 * sua(-.145, -.115, q[:, 1]) * sua(.35, .0, ru(q, 9, 2, 3)) * sua(.02, .1, q[:, 2]), .0); c = capa(c, PIEL[pi]['cara'], .4 * np.clip(1 + hon, 0, 1)); c = capa(c, C['boca'], .9 * sua(.5, .85, N[:, 1]) * sua(.235, .205, q[:, 2] + .25 * np.abs(q[:, 0]))); return c, m
def dedos_pesos(E, X, l='l'):
    q = (np.asarray(X) - J['hand_l']) @ RM; u = -q[:, 1]; pu = (q[:, 2] > .085 + .0 * u) & (q[:, 0] < -.012) & (u < .36) & (q[:, 2] > .10 + .2 * (u - .2)); d1 = sua(.185, .245, u) * ~pu; d2 = sua(.320, .365, u) * ~pu; w0 = sua(-.005, -.09, u); H = np.tile([E[f'hand_{l}'], E[f'lowerarm_{l}'], E[f'dedos_{l}'], E[f'dedos_{l}2']], (len(X), 1)); return H, np.stack([(1 - w0) * (1 - d1), w0, d1 * (1 - d2), d1 * d2], 1)
def cabeza_pesos(E, X): w = sua(.52, .40, np.asarray(X)[:, 2]); return np.tile([E['Head'], E['neck_01'], 0, 0], (len(X), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1)
def aliviana(L, v):
    for p in L:
        if p.nombre == 'cuerpo': p.T2 = cb.liviana(p.V, p.N, p.T, 2500 if v else 1500, 1 + .8 * (p.V[:, 1] > 1.9))
        if p.nombre == 'cabeza': p.T2 = cb.liviana(p.V, p.N, p.T, 760 if v else 480, 1 + 1.3 * (p.V[:, 2] > .72))
        if p.nombre == 'mano': al.ligera(p, 150 if v else 110)
        if p.nombre == 'quijada': al.ligera(p, 130)
    return L
VAR = {'rio': [1, 6], 'manglar': [2, 6], 'mangle': [2, 3, 6], 'nasa': [1, 4, 6], 'colmillon': [2, 3, 5]}
if __name__ == '__main__':
    v = 'bocaferro' in sys.argv; ID = 'bocaferro' if v else 'trol_pantano'; ruta = cb.TMP + f'/{ID}.pkl'; var = {'bocaferro': []} if v else VAR
    import trol_clips as TC
    if 'comprobar' in sys.argv: sys.exit(0 if TC.comprobar(ID, v) else 1)
    if 'misma' in sys.argv: E, L, q = sb.saca_pasta(ruta); b = Barro(); b.A, b.L, b.LH, b.nom = q
    else: E, L, b = malla(v); al.oclusion(L, [[]] if v else [[1, 3, 4, 5, 6], [2]], .024, .50); aliviana(L, v); sb.guarda_pasta(ruta, E, L, (b.A, b.L, b.LH, b.nom))
    P = cb.juntar(L); sb.cuenta(L, var); print(len(E), 'huesos')
    if 'ver' in sys.argv:
        V_ = ['bocaferro'] * 8 if v else ['rio', 'mangle', 'nasa', 'manglar', 'nasa', 'colmillon', 'rio', 'mangle']; lz = 'desierto'
        I = [cb.foto(P, az, el, 105, (300, 330), (0, 1.36, .10), 1, l_, piso=l_ != 'silueta', grupos=var[g]) for g, az, el, l_ in zip(V_, (0, 40, 90, 150, -40, 20), (10, 24, 8, 26, 24, 30), (lz, lz, lz, lz, lz, 'silueta'))]; Q = cb.juntar(L); Q.T = Q.T2; k = cb.PPM * (TALLA if v else 1)
        I += [cb.foto(Q, az, 30, k, (300, 250), (0, 1.25, .10), 1, lz, grupos=var[g]) for g, az in zip(V_[3:], (0, 50, 140))]; I[:6] = [i[:330] for i in I[:6]]; cb.guardar(np.concatenate([cb.pegar(I[:6], 3), cb.pegar(I[6:], 3)]), f'{cb.TMP}/{ID}_ver.png')
    if 'clips' in sys.argv: TC.mira(E, L, b, v, sys.argv)
    if 'exportar' in sys.argv: sys.exit(0 if TC.exportar(E, L, b, v) else 1)
