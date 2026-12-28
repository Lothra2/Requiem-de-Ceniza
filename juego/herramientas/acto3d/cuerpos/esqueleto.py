"""Los Olvidados (esqueleto): los monjes y los soldados de la cripta a los que les rasparon el nombre de la lápida. Hueso ocre con tierra, tendones secos en las juntas, jirones de mortaja, un pedazo de su lápida colgado del
cuello y, adentro de las costillas, la brasa pálida que los mantiene armados. Se mueven a tirones, como colgados de hilos, y cuando la brasa se apaga se desarman.

    $PY esqueleto.py carne [pieza,pieza] | tela | armar | caer | exportar [clip,clip] | retrato [variante] [clip:segundo] [rumbo] [salida]

Grupos: 1 espada corta, 2 tapa de ataúd de niño, 3 hoz, 4 cadena corta, 5 muleta de hueso, 6 pierna derecha entera, 7 el muñón, 8 casco de minero con su vela, 9 pico, 10 medio yelmo y hombrera, 11 capa rota, 12 espada larga, 13 manto de
mortaja, 14 capucha de mortaja, 15 el brillo de la brasa en las costillas (se apaga al morir), 16 la lápida."""
import sys, math, numpy as np
import osario as os_
from osario import *
from comun_cuerpos import mirar
D = f'{C.TMP}/esqueleto'; C.os.makedirs(D, exist_ok=True)
ESC = 0.955
SALE = C.os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/esqueleto.c3d'

# ---------------------------------------------------------------- la guardia: de marioneta. El codo derecho alzado y la mano que cuelga, la cadera quebrada, las rodillas para adentro, la calavera ladeada
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.04, lowerarm_l=1.06, upperarm_r=1.04, lowerarm_r=1.06, clavicle_l=1.12, clavicle_r=1.12)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    q = g('pelvis', cu.X_, 4); q = g('pelvis', cu.Z_, 6); q = g('pelvis', cu.Y_, -10)
    for b, x, z, y in (('spine_01', 2, -5, 2), ('spine_02', 4, -7, 3), ('spine_03', 6, -3, 6), ('neck_01', 14, 8, 0), ('Head', -46, 12, 2), ('clavicle_l', 0, -10, 0), ('clavicle_r', 0, -8, 0)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = A('upperarm_r', (-.84, -.42, -.06)); q = A('lowerarm_r', (-.06, -.82, .52), 30); q = cu.orienta(e, q, 'hand_r', cu.empuna((-.30, -.60, .74), (-.74, 0, -.30)))
    q = A('upperarm_l', (.76, -.60, .24)); q = A('lowerarm_l', (-.44, -.20, .87), 0); q = cu.orienta(e, q, 'hand_l', punto_mano((-.40, -.14, .90), (-.06, .98, .12)))
    e.q = q; alto = .104 * ESC; r = np.array([0, -.050, -.015])
    for s, x, z, yaw, polo in (('l', .120, .120, 20, (-.22, 0, 1)), ('r', -.135, -.120, -26, (.22, 0, 1))): q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), np.array([x, alto, z]), polo, raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base
# cada pieza: su nombre, su hueso y cómo se esculpe
PIEZAS = [('craneo', 'Head', lambda c: os_.craneo(c)), ('quijada', 'quijada', lambda c: os_.quijada(c)), ('cuello', 'neck_01', os_.cuello), ('torax', 'spine_03', os_.torax), ('falsas', 'costillas_l', os_.falsas), ('talle1', 'spine_01', lambda c: os_.talle(c, 'spine_01')), ('talle2', 'spine_02', lambda c: os_.talle(c, 'spine_02')), ('cadera', 'pelvis', os_.cadera)]
for s_, l_ in ((1, 'l'), (-1, 'r')):
    for n_, b_, g_ in (('hombro', 'clavicle', os_.hombro), ('humero', 'upperarm', os_.humero), ('antebrazo', 'lowerarm', os_.antebrazo), ('mano', 'hand', os_.mano), ('femur', 'thigh', os_.femur), ('canilla', 'calf', os_.canilla), ('pie', 'foot', os_.pie)): PIEZAS.append((f'{n_}_{l_}', f'{b_}_{l_}', (lambda g, s: lambda c: g(c, s))(g_, s_)))
PIEZAS.append(('munon', 'calf_r', lambda c: os_.canilla(c, -1, .34)))
def carne(h=.0034, solo=None):
    """Cada pieza en su malla densa, en la postura del cuerpo."""
    esq, base = esqueleto(); O = dict(np.load(f'{D}/carne.npz')) if solo else {}
    for n, b, g in PIEZAS:
        if solo and n not in solo: continue
        c = C.Carne(esq, base, ESC); g(c); V, N, T, tg = c.malla(h * (.72 if n in ('craneo', 'quijada') else .85 if n.startswith(('mano', 'pie')) else 1)); O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'g{n}': tg})
    np.savez(f'{D}/carne.npz', **O); return O
BRASA = (.010, 1.318, .006)                                                                            # dónde está la brasa (figura de pie)
def cuerpo_solido(brazos=True):
    """El cuerpo gordo y liso sobre el que cae la tela."""
    esq, base = esqueleto(); c = C.Carne(esq, base, ESC); w, m, e = c.w, c.m, c.e; c.huevo(w('pelvis', (0, .965, -.018)), np.array([.186, .125, .130]) * e, c.giro_w('pelvis'), k=.03); c.cap(w('spine_01', (0, 1.02, -.050)), w('spine_02', (0, 1.20, -.050)), .080 * e, .090 * e, k=.04); c.huevo(w('spine_03', (0, 1.320, -.008)), np.array([.200, .190, .165]) * e, c.giro_w('spine_03'), k=.04)
    c.cap(w('spine_03', (0, 1.46, -.03)), w('Head', (0, 1.60, 0)), .062 * e, .060 * e, k=.03); c.huevo(marco_cabeza(c)[0]((0, .005, -.010)), np.array([.078, .105, .095]) * KC * e, c.giro_w('Head'), k=.02)
    for s in (1, -1):
        c.cap(w('clavicle', (.03, 1.485, .02), s), w('clavicle', (.198, 1.478, -.052), s), .052 * e, .056 * e, k=.03); c.cap(w('clavicle', (.05, 1.44, -.150), s), w('clavicle', (.09, 1.30, -.170), s), .036 * e, .036 * e, k=.03); c.cap(m('thigh', (.02, 0, 0), s), m('thigh', (0, 1, 0), s), .062 * e, .052 * e, k=.03); c.cap(m('calf', (0, 0, 0), s), m('calf', (0, 1, 0), s), .054 * e, .044 * e, k=.03)
        if brazos: c.cap(m('upperarm', (0, 0, 0), s), m('upperarm', (0, 1, 0), s), .046 * e, .042 * e, k=.02); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, 1, 0), s), .042 * e, .040 * e, k=.02)
    return c

# ---------------------------------------------------------------- lo de la cabeza, en su lugar: el casco del minero, el medio yelmo, la capucha
def casco_minero(c):
    """El casco de cuero hervido con su ala, el pegote de barro y la vela."""
    h, R = marco_cabeza(c); e = KC * c.e; H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), np.array(r) * e, R if G is None else R @ G, **k)
    H((0, .040, -.016), (.0850, .0820, .1010), k=.01); H((0, .032, -.018), (.0745, .0730, .0905), k=.004, op=QUITA, tag=4); c.caja(h((0, -.060, -.010)), np.array([.2, .0800, .2]) * e, R @ f.rot((1, 0, 0), math.radians(-7)), k=.003, op=QUITA)
    t = np.linspace(0, 2 * math.pi, 27); al = lambda a: .0220 + .010 * math.cos(a); c.tubo([h((.0860 * math.sin(a), al(a), -.014 + .1040 * math.cos(a))) for a in t], np.array([.0125 + .0040 * max(0, math.cos(a)) for a in t]) * e, k=.006, tag=1)
    c.tubo([h((x, .1200 - .000 * abs(x), z)) for x, z in ((0, .070), (0, .010), (0, -.060))], np.array([.0085, .0105, .0085]) * e, k=.010, tag=1)
    H((0, .0760, .0860), (.0230, .0190, .0190), k=.010, tag=3, ru=(.003, 60, 3)); c.tubo([h((0, .080, .0890)), h((.001, .1220, .0930)), h((.000, .1420, .0940))], np.array([.0135, .0130, .0120]) * e, k=.004, tag=6); H((.0085, .118, .098), (.0050, .0170, .0050), k=.003, tag=6); return h((0, .1660, .0950))
def medio_yelmo(c):
    """Medio yelmo: el hierro que le quedó del lado derecho, con el nasal, la carrillera y el borde comido."""
    h, R = marco_cabeza(c); e = KC * c.e; H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), np.array(r) * e, R if G is None else R @ G, **k)
    H((0, .034, -.018), (.0830, .0830, .1000), k=.004); c.tubo([h((x, y, z)) for x, y, z in ((.004, .118, .010), (.002, .108, .060), (0, .070, .086), (0, .030, .092))], np.array([.0070, .0085, .0095, .0090]) * e, k=.010, tag=1); H((0, .030, -.018), (.0755, .0760, .0925), k=.003, op=QUITA, tag=4); c.caja(h((0, -.090, -.010)), np.array([.2, .0980, .2]) * e, R @ f.rot((1, 0, 0), math.radians(-6)), k=.003, op=QUITA)
    G = R @ f.rot((0, 0, 1), math.radians(17)); c.caja(h((.1180, .040, -.010)), np.array([.0980, .2, .2]) * e, G, k=.002, op=QUITA, ru=(.016, 34, 8))
    c.tubo([h((-.0840 * math.sin(a), .0110, -.018 + .1010 * math.cos(a))) for a in np.linspace(-.02, 2.9, 15)], .0105 * e, k=.004, tag=1); c.caja(h((-.002, -.0140, .0960)), np.array([.0085, .0340, .0060]) * e, R @ f.rot((1, 0, 0), math.radians(-8)), .003 * e, k=.006, tag=1); c.cap(h((-.0800, -.004, .0220)), h((-.0600, -.0800, .0440)), .0330 * e, .0200 * e, k=.006, chata=(R @ np.array([-1.0, 0, .30]), 4.0))
    c.cap(h((-.0800, .062, -.080)), h((-.112, .134, -.118)), .0110 * e, .0040 * e, k=.004, tag=1)
def hombrera(c):
    """Tres láminas de hierro sobre el hombro derecho, la de abajo rota."""
    e = c.e; R = c.giro_w('clavicle', -1); w = lambda p: c.w('clavicle', p, -1)
    for i, (y, x, r, a) in enumerate(((1.520, .196, .092, 0), (1.482, .226, .088, .35), (1.446, .250, .080, .62))): G = R @ f.rot((0, 0, 1), a); c.huevo(w((x, y - .02, -.046)), np.array([r, .050, r * 1.10]) * e, G, k=.002, tag=i); c.huevo(w((x - .004, y - .040, -.046)), np.array([r * .93, .050, r * 1.03]) * e, G, k=.002, op=QUITA, tag=4); c.tubo([w((x, y - .02, -.046)) + G @ (np.array([math.sin(t) * r, -.012, math.cos(t) * r * 1.10]) * e) for t in np.linspace(-2.6, .5, 11)], .0065 * e, k=.004, tag=1)
    c.huevo(w((.300, 1.400, .020)), np.array([.034, .050, .036]) * e, R, k=.003, op=QUITA, ru=(.010, 50, 3))
def capucha(c):
    """La mortaja echada sobre la calavera: la punta vencida atrás, el borde roto que le cuelga y los pliegues sobre los hombros."""
    h, R = marco_cabeza(c); e = KC * c.e; w = c.w; H = lambda p, r, s=1, **k: c.huevo(h(p, s), np.array(r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.array(r) * e, **k); R3 = c.giro_w('spine_03')
    H((0, .022, -.016), (.0820, .0830, .1010), k=.03); H((0, .034, .044), (.0745, .0610, .0600), k=.040); T(((0, .030, -.090), (0, .014, -.126), (.006, -.020, -.150), (.012, -.066, -.158)), (.0560, .0390, .0260, .0110), k=.040); c.cap(h((0, -.030, -.046)), w('spine_03', (0, 1.510, -.076)), .0800 * e, .1180 * c.e, k=.05)
    c.huevo(w('spine_03', (0, 1.462, -.036)), np.array((.225, .058, .165)) * c.e, R3, k=.05)
    for s in (1, -1): c.huevo(w('clavicle', (.165, 1.470, -.044), s), np.array((.092, .052, .090)) * c.e, c.giro_w('clavicle', s), k=.045)
    for i, (y, z, a, r, k) in enumerate(((1.552, .078, .112, .0180, 1.7), (1.510, .112, .146, .0200, 1.5), (1.468, .140, .184, .0190, 1.2))): c.tubo([w('spine_03', (a * math.sin(t) * (1 + .06 * math.sin(3 * t + i)), y + .036 * (1 - math.cos(t)) ** 1.2 * .8 + .009 * math.sin(3 * t + i * 2), -.045 + (z + .045) * math.cos(t))) for t in np.linspace(-k, k, 13)], np.array([.35, .7] + [1] * 9 + [.7, .35]) * r * c.e, k=.022)
    H((0, -.022, .112), (.0660, .0820, .0800), k=.010, op=QUITA, tag=4); H((0, -.004, .012), (.0750, .0790, .0880), k=.010, op=QUITA, tag=4); H((0, -.060, .030), (.0700, .0800, .0700), k=.010, op=QUITA, tag=4); c.cap(h((0, -.050, .010)), w('spine_03', (0, 1.49, -.006)), .0680 * e, .0760 * c.e, k=.010, op=QUITA, tag=4)
    t = np.linspace(0, 2 * math.pi, 31); c.tubo([h((.0690 * math.sin(a), -.018 + .080 * math.cos(a) + .006 * math.sin(5 * a) + .004 * math.sin(11 * a), .0820 + .026 * math.cos(a) - .030 * abs(math.sin(a)) ** 1.4)) for a in t], np.array([.0100 + .0030 * math.sin(7 * a) for a in t]) * e, k=.010, tag=1)
def brasa_(c):
    """La brasa: un carbón pálido que se deshace en lenguas."""
    e = c.e; o = c.w('spine_03', BRASA); c.huevo(o, .0520 * e, k=.01, ru=(.012, 38, 3)); r = np.random.default_rng(5)
    for i in range(7): a = i * 2.4; q = o + np.array([math.cos(a) * .022, .012, math.sin(a) * .022]) * e; d = np.array([math.cos(a) * .018, .050 + .034 * r.random(), math.sin(a) * .018]) * e; c.tubo([q, q + d * .55 + np.array([.006 * math.sin(i), 0, .006 * math.cos(i)]) * e, q + d], np.array([.0190, .0110, .0020]) * e, k=.012)
def sogas(c):
    """La soga de la lápida: la vuelta por la nuca (va con el pecho) y los dos cabos que bajan a los agujeros (van con la lápida)."""
    w = c.w; S = lambda *q: w('spine_03', q); campo = campo_de(cuerpo_solido(False)); A = C.curva([S(.070, 1.462, .098), S(.106, 1.506, .040), S(.074, 1.540, -.050), S(0, 1.545, -.098), S(-.074, 1.540, -.050), S(-.106, 1.506, .040), S(-.070, 1.462, .098)], 22); return A
def lapida_en(c):
    """Dónde cuelga la lápida: el nudo de arriba y su marco (X a su izquierda, Y arriba, Z hacia adelante)."""
    o = c.w('spine_03', (.012, 1.168, .168)); z = u_(np.array([-.10, .26, 1.0])); y = u_(np.array([.10, 1.0, 0]) - z * (np.array([.10, 1.0, 0]) @ z)); return o, np.stack([np.cross(y, z), y, z], 1)

# ---------------------------------------------------------------- las cosas, cada una en su propio sentido
def lapida():
    """Un pedazo de lápida: arriba redonda, abajo quebrada, con los renglones tallados y el nombre raspado a golpes."""
    k = suelto(); k.caja((0, -.150, 0), (.1130, .1500, .0190), r=.006, ru=(.0035, 26, 2)); r = np.random.default_rng(8)
    for s in (1, -1): corta_fuera(k, (.056, 0), (.113, -.050), **{}) if s > 0 else corta_fuera(k, (-.113, -.050), (-.056, 0))
    corta_fuera(k, (.120, -.215), (.020, -.285), ru=(.010, 40, 4)); corta_fuera(k, (.030, -.262), (-.060, -.250), ru=(.012, 40, 5)); corta_fuera(k, (-.055, -.262), (-.125, -.180), ru=(.010, 40, 6))
    for s in (1, -1): k.huevo((.052 * s, -.030, 0), (.0100, .0100, .05), k=.002, op=QUITA, tag=4)
    for y, a, b in ((-.128, -.078, .076), (-.160, -.070, .058), (-.192, -.052, .064)):
        x = a
        while x < b: l = .012 + .020 * r.random(); tubos(k, [(x, y - .004 * r.random(), .0205), (min(b, x + l), y + .004 * r.random(), .0205)], .0064, op=QUITA, k=.001, tag=4); x += l + .013
    for i in range(9): x = -.086 + .021 * i; tubos(k, [(x - .008, -.060 - .010 * r.random(), .0205), (x + .018, -.096 + .012 * r.random(), .0205)], .0070 + .003 * r.random(), op=QUITA, k=.001, tag=5)
    return k
def ataud():
    """La tapa del ataúd de un niño: tres tablas con forma, pintadas de blanco, con su cruz de bronce. Se le ve la madera por donde se peló."""
    k = suelto()
    for i, (x, y0, y1) in enumerate(((-.136, -.462, .455), (0, -.470, .470), (.136, -.440, .462))): k.caja((x, (y0 + y1) / 2, .003 * (i % 2)), (.0645, (y1 - y0) / 2, .0150), r=.004, k=.001, ru=(.0022, 22, i))
    for s in (1, -1):
        for a, b in (((.206, .170), (.118, -.480)), ((.128, .480), (.206, .170))): corta_fuera(k, a, b) if s > 0 else corta_fuera(k, (-b[0], b[1]), (-a[0], a[1]))
    corta_fuera(k, (.060, .49), (.140, .44), ru=(.012, 40, 2)); corta_fuera(k, (-.050, -.455), (-.140, -.400), ru=(.012, 40, 7))
    for p, q in (((.193, .165), (.108, -.450)), ((.193, .165), (.120, .452)), ((-.193, .165), (-.108, -.400)), ((-.193, .165), (-.120, .452))): p, q = np.array([*p, .016]), np.array([*q, .016]); k.cap(p, q, .0125, .0125, k=.002, chata=((0, 0, 1.0), 1.3), tag=1)
    k.caja((0, .060, .021), (.0190, .2700, .0090), r=.004, k=.001, tag=2); k.caja((0, .190, .021), (.0900, .0180, .0090), r=.004, k=.001, tag=2)
    for x, y in ((0, .325), (0, -.205), (.086, .190), (-.086, .190)): k.huevo((x, y, .025), (.0290, .0290, .0100), k=.004, tag=2)
    for y in (.300, -.260): k.caja((0, y, -.024), (.150 if y > 0 else .122, .0280, .0110), r=.004, k=.001, tag=3)
    return k
def hoja(largo, ancho, dado=3, punta=.12, y0=.075, rota=False, mellas=(4, 9), n=16):
    """Una hoja de dos filos, comida: da V, T, color, materia y el canto."""
    r = np.random.default_rng(dado); A = []; t = np.concatenate([np.linspace(0, 1 - punta, n), 1 - punta + punta * np.array([.5, 1.0])])
    for i, q in enumerate(t):
        a = ancho * (1 - .16 * q); g = .0072 * (1 - .35 * q)
        if q > 1 - punta: k = (q - 1 + punta) / punta; a *= 1 - (.62 if rota else .93) * k ** 1.4; g *= 1 - .5 * k
        zf, zl = a - r.random() * .0045 - (.0130 if i in mellas else 0), -a + r.random() * .0045 + (.0100 if i in (7,) else 0); y = y0 + largo * q; A.append([(0, y - (.020 * k if rota and q > 1 - punta else 0), zf), (g, y, 0), (0, y, zl), (-g, y, 0)])
    V, T = C.loft(A); f_ = np.tile([1, 0, 1, 0], len(t)); u = np.repeat(t, 4); her = sm(-.10, .45, rn(V, 24, 7 + dado, 2) + .15 * (1 - u)); co = mez(np.where(f_[:, None] == 1, ACERO_C, ACERO * .80), OXIDO, her * np.where(f_ == 1, .30, .82)); return [(V, T, co, np.stack([.50 + .34 * her, np.full(len(V), .55) - .40 * her, 0 * her, 0 * her], 1), 34)]
def puno_arma(l0, l1, r=.0165, pomo=.0250, guarda=.070, met=None):
    met = HIERRO if met is None else met; O = []; y = np.linspace(l0, l1, 9); V, N, T, uv = C.tubo_malla(np.stack([0 * y, y, 0 * y], 1), r * (1 + .12 * np.cos(np.arange(9) * 2.6)), 6); O.append((V, T, mez(CUERO_H, CUERO, .5 + .5 * np.sin(uv[:, 0] * 260)), (.8, 0, 0, 0), 60)); k = suelto(); k.huevo((0, l0 - .016, 0), (pomo * .8, pomo, pomo), k=.004); V, N, T, _ = k.malla(.005); V, T, _, _ = C.reduce(V, T, 36); O.append((V, T, met, (.5, .7, 0, 0), 50))
    if guarda: P = C.curva([(0, l1 + .004, -guarda), (0, l1 + .012, -guarda * .4), (0, l1 + .010, guarda * .4), (0, l1 - .004, guarda)], 6); V, N, T, _ = C.tubo_malla(P, [.0130, .0115, .0125, .0125, .0115, .0130], 5); O.append((V, T, met * .92, (.5, .7, 0, 0), 40))
    return O
def hoz():
    """La hoz del sepulturero: el mango corto y la media luna con el filo por dentro."""
    y = np.linspace(-.075, .120, 7); V, N, T, uv = C.tubo_malla(np.stack([.004 * np.sin(y * 20), y, 0 * y], 1), .0185 * (1 + .10 * np.cos(np.arange(7) * 2.2)), 6); O = [(V, T, mez(MADERA, MADERA_C, .5 + .5 * rn(V, (50, 8, 50), 3, 2)), (.8, 0, 0, 0), 60)]; V, N, T, _ = C.tubo_malla(np.array([(0, .108, 0), (0, .150, .004)]), [.0230, .0190], 6); O.append((V, T, HIERRO, (.5, .7, 0, 0), 40)); A = []; c0 = np.array([0, .150 + .150, .150]); n = 15                      # de la empuñadura sale hacia arriba y da la vuelta hacia el filo
    for i, a in enumerate(np.radians(np.linspace(222, -22, n))): q = i / (n - 1); R0 = .190 * (1 + .10 * q); w = .050 * (1 - q) ** .55 * min(1, .55 + q * 3) + .003; u = np.array([0, math.sin(a), math.cos(a)]) * [0, 1, 1]; g = .0072 * (1 - .5 * q); p = c0 + u * R0; A.append([p + [0, 0, 0], p - u * w * .45 + [g, 0, 0], p - u * w, p - u * w * .45 - [g, 0, 0]])
    V, T = C.loft(A); f_ = np.tile([0, 1, 2, 1], n); her = sm(-.05, .5, rn(V, 26, 17, 2)); co = mez(np.array([ACERO * .55, ACERO * .85, ACERO_C])[f_], OXIDO, her * np.array([.8, .7, .2])[f_]); return O + [(V, T, co, np.stack([.50 + .3 * her, .55 - .4 * her, 0 * her, 0 * her], 1), 34)]
def pico():
    """El pico corto de la mina: el asta con su cabeza de dos puntas."""
    P = C.curva([(0, -.130, 0), (.003, .10, -.002), (-.002, .34, .002), (0, .560, 0)], 9); V, N, T, uv = C.tubo_malla(P, np.linspace(.0185, .0215, 9), 6); O = [(V, T, mez(MADERA, MADERA_C, .5 + .5 * rn(V, (50, 6, 50), 4, 2)), (.8, 0, 0, 0), 60)]; k = suelto(); k.caja((0, .520, 0), (.0290, .0340, .0400), r=.006, k=.004); q = C.curva([(0, .470, -.235), (0, .512, -.120), (0, .528, 0), (0, .512, .120), (0, .462, .255)], 11); k.tubo(list(q), [.0060, .0150, .0200, .0235, .0250, .0265, .0250, .0235, .0205, .0150, .0050], k=.004); V, N, T, _ = k.malla(.006); V, T, _, _ = C.reduce(V, T, 150); her = sm(-.1, .5, rn(V, 20, 27, 2)); pu = sm(.13, .24, np.abs(V[:, 2])); O.append((V, T, mez(mez(HIERRO, OXIDO, her * .8), ACERO_C, pu * .8), (.5, .7, 0, 0), 34)); return O
def muleta():
    """La muleta: un fémur y una tibia atados con tendón, y de travesaño una clavícula. Y hacia el piso; la mano la agarra en el origen."""
    k = suelto(); L = 1.10
    k.tubo([(0, -.250, 0), (.008, -.10, .004), (.006, .16, .010), (0, .360, 0)], [.0370, .0285, .0275, .0370], k=.010); [k.huevo((.028 * s, -.262, 0), (.0310, .0350, .0360), k=.012, tag=2) for s in (1, -1)]; k.tubo([(-.120, -.318, .030), (-.050, -.296, .004), (.050, -.298, -.004), (.125, -.322, .024)], [.0260, .0200, .0205, .0280], k=.008, tag=2)
    k.tubo([(.030, .230, -.012), (.022, .44, -.004), (.004, .72, .004), (0, .98, 0), (0, L, 0)], [.0330, .0270, .0245, .0260, .0190], k=.006); k.huevo((0, L - .055, 0), (.0310, .0330, .0320), k=.010, tag=2)
    for y in (.215, .255, .295, .335): k.tubo([(.016 + .050 * math.cos(a), y + .008 * math.sin(a * 2 + y * 40), -.004 + .044 * math.sin(a)) for a in np.linspace(0, 6.283, 13)], .0105, k=.004, tag=7)
    for y in (-.292, -.262): k.tubo([(.040 * math.cos(a), y + .020 * math.sin(a), .040 * math.sin(a)) for a in np.linspace(0, 6.283, 11)], .0095, k=.004, tag=7)
    return k
MANGO_CAD = .070
def eslabones(P, paso=.060):
    """Eslabones de verdad, gordos, uno de canto y otro de plano. Da la malla y a qué altura va cada punto."""
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); en = lambda s: np.array([np.interp(s, L, P[:, k]) for k in range(3)]); O, S = [], []; n = int(L[-1] / paso); a = np.linspace(0, 2 * math.pi, 9)[:-1]
    for i in range(n): s = (i + .5) * paso; p = en(s); d = u_(en(min(L[-1], s + .01)) - en(max(0, s - .01))); x = u_(np.cross(d, [math.cos(i * 1.5708 + .4), .1, math.sin(i * 1.5708 + .4)])); V, N, T, _ = C.tubo_malla(p + d * (np.cos(a) * .0400)[:, None] + x * (np.sin(a) * .0245)[:, None], .0112, 4, abierto=False, punta=False); O.append((V, N, T)); S.append(np.full(len(V), s))
    V, N, T = junta(O); return V, N, T, np.concatenate(S) / L[-1]

# ---------------------------------------------------------------- las telas: los jirones de la cintura, el manto del hombro izquierdo y la capa rota
PISO = (np.array([[-3, 0, -3], [-3, 0, 3], [3, 0, 3], [3, 0, -3.0]]), np.array([[0, 1, 2], [0, 2, 3]]))
def tela(cuadros=46):
    c = cuerpo_solido(); V, N, T, _ = c.malla(.009, 14000); campo = campo_de(c); esq = c.esq; q = {}
    n, m = 92, 34; P0, d0, t = C.cerco(c, campo, 'pelvis', .985, n, off=.010, ladea=-.012, lado=.018); w = np.linspace(0, 1, m); largo = np.interp(np.abs(t - math.pi), [0, .9, 1.9, 2.5, math.pi], [.74, .62, .30, .44, .52]); P1 = P0 + d0 * (.050 + .06 * largo)[:, None]; P1[:, 1] = np.maximum(P0[:, 1] - largo, .05); G = P0[:, None] * (1 - w)[None, :, None] + P1[:, None] * w[None, :, None]; pl = (.003 + .016 * w)[None] * (1 + np.sin(t * 8 + 1.2 * np.sin(t * 2)))[:, None]; G = G + d0[:, None] * pl[..., None]; B = G.reshape(-1, 3); Q, _ = C.caras(n, m, cerrada=True); B = C.aparta(B, campo, .012); tt, ww = (x.ravel() for x in np.meshgrid(t, w, indexing='ij'))
    q['faldellin'] = dict(V=B, quads=Q, fijo=np.where(ww < .5 / (m - 1), 1.0, 0), masa=.45, doblez=7.0, tension=22, corte=8, dist=.008, aire=1.3)
    S = lambda x, y, z: c.w('spine_03', (x, y, z)); K = lambda x, y, z, s=1: c.w('clavicle', (x, y, z), s); L = lambda *a: np.array(a, float)
    F = [[K(.112, 1.478, .100), K(.205, 1.530, .020), K(.140, 1.545, -.090), S(.020, 1.530, -.150), S(-.075, 1.505, -.170)], [K(.170, 1.420, .150), K(.275, 1.440, .020), K(.200, 1.420, -.190), S(.050, 1.400, -.235), S(-.085, 1.400, -.230)], [L(.300, 1.18, .110), L(.360, 1.16, -.05), L(.255, 1.13, -.235), L(.075, 1.12, -.285), L(-.095, 1.14, -.265)], [L(.345, .92, .060), L(.385, .88, -.10), L(.275, .85, -.285), L(.080, .84, -.345), L(-.110, .88, -.315)], [L(.360, .66, .010), L(.395, .60, -.15), L(.280, .56, -.335), L(.080, .55, -.400), L(-.125, .62, -.360)]]
    for nom, FF, nu, nv, dz in (('manto', F, 34, 40, 2.0), ('capa', [[K(.150, 1.520, .040), K(.110, 1.545, -.070), S(0, 1.540, -.140), K(.110, 1.545, -.070, -1), K(.150, 1.520, .040, -1)], [K(.250, 1.430, -.040), S(.150, 1.400, -.215), S(0, 1.380, -.240), S(-.150, 1.400, -.215), K(.250, 1.430, -.040, -1)], [L(.330, 1.05, -.10), L(.190, 1.02, -.30), L(0, 1.00, -.335), L(-.190, 1.02, -.30), L(-.330, 1.05, -.10)], [L(.350, .66, -.16), L(.210, .62, -.38), L(0, .60, -.430), L(-.210, .62, -.38), L(-.350, .66, -.16)], [L(.360, .28, -.22), L(.220, .22, -.45), L(0, .20, -.520), L(-.220, .22, -.45), L(-.360, .28, -.22)]], 44, 46, 1.4)):
        P, fu, fv = C.lamina(FF, nu, nv); A = P.reshape(-1, 3); Q2, T2 = C.caras(nu, nv); u, v = (x.ravel() for x in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')); M = f.normales_malla(A, T2); M = M * np.sign(np.median(campo(A + M * .01)[0] - campo(A - M * .01)[0])); A = A + M * ((.003 + .024 * sm(.10, .9, v)) * np.sin(u * 2 * math.pi * 4.2 + 1.1 * np.sin(v * 3 + 1) + 1.2 * rn(np.stack([u * 1.6, v * 1.5, u * 0], 1), 1, 3)))[:, None]; A = C.aparta(A, campo, .012); q[nom] = dict(V=A, quads=Q2, fijo=np.where(v < 1.6 / (nv - 1), 1.0, 0), masa=.34, doblez=dz, tension=20, corte=7, dist=.008, aire=1.3)
    X = {}
    for nom in q: X.update(C.suelta({nom: q[nom]}, [(V, T), PISO], cuadros, [((.10, .05, -1), .3 if nom == 'faldellin' else 2.0, .3)]))
    np.savez(f'{D}/tela.npz', falda=C.aparta(X['faldellin'], campo, .008), ft=tt, fw=ww, fn=(n, m), manto=C.aparta(X['manto'], campo, .008), mn=(34, 40), capa=C.aparta(X['capa'], campo, .008), cn=(44, 46))
def ruedo(u, s, prof=.22, fleco=.07): return 1 - prof * (.5 + .5 * ondas(u, 4.6, s)) - fleco * np.abs(ondas(u, 17, s + 1))
def corte_falda(t, w):
    """El delantal roto de adelante, la cola de atrás y casi nada a los costados: que se vean las piernas."""
    a = np.abs(((t + math.pi) % (2 * math.pi)) - math.pi); u = t / (2 * math.pi); fin = np.interp(a, [0, .42, .70, 1.20, 1.85, 2.15, math.pi], [1.0, .95, .42, .34, .40, .92, 1.0]) - .20 * (.5 + .5 * ondas(u, 9, 31)) - .10 * np.abs(ondas(u, 31, 32)); g = fin - w
    for c0, w0, an in ((.10, .45, .035), (-.24, .62, .030), (2.62, .40, .050), (3.30, .52, .045), (3.85, .62, .035)): d = np.abs(((t - c0 - .10 * ondas(w, 3, int(abs(c0) * 10)) + math.pi) % (2 * math.pi)) - math.pi); g = np.minimum(g, (d - an * np.clip((w - w0) / .15, -1, 1.4)) * .5)
    return g
def corte_paño(u, v, s, prof, tajos, rotos):
    g = np.minimum(np.minimum(u - .012 - .020 * ondas(v, 15, s), .988 - .020 * ondas(v, 13, s + 2) - u) * .8, ruedo(u, s + 4, prof) - v)
    for a, v0, an in tajos: g = np.minimum(g, np.abs(u - a - .03 * ondas(v, 7, int(a * 90))) - an * np.clip((v - v0) / .16, -1, 1.3))
    for a, b, ra, rb, s2 in rotos: q = np.sqrt(((u - a) / ra) ** 2 + ((v - b) / rb) ** 2) + .55 * rn(np.stack([u * 16, v * 26, u * 0 + s2], 1), 1, s2); g = np.minimum(g, (q - 1) * .04)
    return g
def telas():
    X = np.load(f'{D}/tela.npz'); O = {}; fn, fm = X['fn']; F = np.concatenate([X['falda'], X['ft'][:, None], X['fw'][:, None]], 1).reshape(fn, fm, 5); F = np.concatenate([F, F[:1]], 0); F[-1, :, 3] = 2 * math.pi; F = C.afina(F, 3); a, b, _ = F.shape; T = C.caras(a, b)[1]; F = F.reshape(-1, 5); v, t, at = C.recorta(F[:, :3], T, corte_falda(F[:, 3], F[:, 4]), F[:, 3:]); O['falda'] = (v, t, at[:, 0], at[:, 1])
    for n, k, s, prof, taj, rot in (('manto', 'mn', 61, .34, ((.22, .62, .030), (.55, .50, .036), (.82, .66, .026)), ((.40, .52, .07, .05, 3), (.70, .34, .05, .035, 4), (.18, .36, .045, .03, 5))), ('capa', 'cn', 71, .30, ((.16, .60, .026), (.38, .44, .040), (.62, .56, .030), (.85, .50, .034)), ((.27, .50, .05, .045, 6), (.52, .36, .06, .04, 7), (.74, .60, .055, .05, 8), (.45, .72, .05, .04, 9)))):
        nu, nv = X[k]; u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); G = C.afina(np.concatenate([X[n].reshape(nu, nv, 3), u[..., None], v[..., None]], 2), 3); a, b, _ = G.shape; T = C.caras(a, b)[1]; G = G.reshape(-1, 5); v2, t2, at = C.recorta(G[:, :3], T, corte_paño(G[:, 3], G[:, 4], s, prof, taj, rot), G[:, 3:]); O[n] = (v2, t2, at[:, 0], at[:, 1])
    return O

# ---------------------------------------------------------------- los colores de lo demás
ACERO, ACERO_C, HIERRO, OXIDO, BRONCE = c3(.300, .305, .315), c3(.500, .505, .500), c3(.190, .180, .182), c3(.300, .140, .072), c3(.360, .265, .125); MADERA, MADERA_C, MADERA_H = c3(.225, .168, .120), c3(.375, .300, .215), c3(.110, .082, .062); CUERO, CUERO_C, CUERO_H = c3(.310, .205, .130), c3(.470, .345, .225), c3(.140, .092, .064)
LINO, LINO_C, LINO_H = c3(.430, .405, .330), c3(.590, .560, .465), c3(.185, .165, .130); PIEDRA, PIEDRA_C, PIEDRA_H = c3(.355, .375, .375), c3(.560, .585, .570), c3(.150, .160, .165); SOGA = c3(.420, .330, .210); CAL, CAL_S = c3(.640, .655, .620), c3(.450, .455, .410); BARRO, BARRO_S = c3(.150, .112, .080), c3(.360, .300, .225); VINO, VINO_C, VINO_H = c3(.285, .085, .080), c3(.430, .175, .140), c3(.115, .040, .046); CERA = c3(.800, .740, .580)
def pinta_paño(V, N, T, w, base, claro, honda, s0, barro=.75):
    """Tela podrida: lo hondo oscuro, el ruedo embarrado, manchas de humedad."""
    K, n1, n2, cv = C.manto(V, N, T, base, claro, honda, s0, 7, .6, .5); K = K * (1 + .16 * rn(V, (42, 14, 42), s0 + 5, 2))[:, None]; b = sm(.52, 1.0, w + .16 * n1 + .10 * n2) * barro; K = mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, n2)), b); K = mez(K, honda * 1.3, sm(.10, .5, rn(V, 6, s0 + 7, 3)) * .45); return np.clip(K, 0, 1), np.stack([.88 - .10 * b, 0 * b, .16 + 0 * b, 0 * b], 1)
def pinta_hierro(V, N, T, s0, oxido=.8, it=4):
    cv = C.hondo(V, N, T, it); n = rn(V, 14, s0, 3) + .5 * rn(V, 40, s0 + 1, 2); her = sm(-.35, .35, n - .6 * (cv - .5)) * oxido; K = mez(ACERO * .62, OXIDO * .85, her); K = mez(K, OXIDO * .35, sm(.46, .28, cv) * .85); K = mez(K, ACERO_C, sm(.58, .80, cv) * (1 - .5 * her) * .8); return np.clip(K, 0, 1), np.stack([.60 + .28 * her, .45 - .35 * her, 0 * her, 0 * her], 1)

# ---------------------------------------------------------------- armar: cada pieza con su hueso, su parte, su grupo y su cuenta de triángulos
TELAS = dict(falda=(('tela_f', 'tela_a', 'tela_b'), None), manto=(('tela_m', 'tela_n'), (.26, .72)), capa=(('tela_n', 'tela_m'), (.24, .76)))
def lugar_escudo(c):
    p = c.m('lowerarm', (0, .50, 0), 1); z = u_(np.array([.80, .10, .60])); y = u_(np.array([-.12, 1.0, .02]) - z * (np.array([-.10, 1.0, .06]) @ z)); return p + z * .072 + np.array([.02, -.090, 0]), np.stack([np.cross(y, z), y, z], 1)
def cadena_quieta(c):
    o, A = lugar_puno(c, 1, KM, 0); p = o - A @ np.array([0, .040, 0]); return np.array([p + [0.004 * i, -.120 * i, .006 * i] for i in range(5)])
def huesos_completos():
    """El esqueleto del juego: el de la postura más la quijada, las costillas sueltas, la brasa, las armas, el escudo, la lápida, la cadena y lo que cuelga."""
    e, base = esqueleto(); c = C.Carne(e.copia(), base, ESC); h, R = marco_cabeza(c); X = np.load(f'{D}/tela.npz'); Q = e.mundo()[1]; g = lambda M: qnor(cu.qdem(M))
    e.agrega('quijada', 'Head', h(BISAGRA), Q[e.i['Head']]); e.agrega('costillas_l', 'spine_03', c.w('spine_03', (.06, 1.34, -.06)), Q[e.i['spine_03']]); e.agrega('luz_pecho', 'spine_03', c.w('spine_03', BRASA), Q[e.i['spine_03']])
    o, A = lugar_puno(c, -1, KM); e.agrega('arma_r', 'hand_r', o, g(A)); pie = e.mundo()[0][e.i['foot_r']] * [1, 0, 1] + [-.03, 0, .10]; d = pie - o * [1, 0, 1]; pie = o * [1, 0, 1] + u_(d) * math.sqrt(1.135 ** 2 - o[1] ** 2); y = u_(pie - o); z = u_(np.array([0, 0, 1.0]) - y * y[2]); e.agrega('muleta', 'hand_r', o, g(np.stack([np.cross(y, z), y, z], 1)))
    o, A = lugar_escudo(c); e.agrega('escudo', 'lowerarm_l', o, g(A)); e.cadena('tela_cadena', 'hand_l', cadena_quieta(c)); o, A = lapida_en(c); e.cadena('tela_lapida', 'spine_03', np.array([c.w('spine_03', (0, 1.462, .110)), o, o - A[:, 1] * .28])); e.agrega('luz_vela', 'Head', h((0, .1660, .0950)), None)
    fn, fm = X['fn']; F = X['falda'].reshape(fn, fm, 3); at = lambda t, w: F[int(round(t / (2 * math.pi) * fn)) % fn, int(round(w * (fm - 1)))]
    e.cadena('tela_f', 'pelvis', np.array([at(0, w) for w in (.10, .52, .95)])); e.cadena('tela_a', 'pelvis', np.array([at(2.62, w) for w in (.08, .38, .68, .97)])); e.cadena('tela_b', 'pelvis', np.array([at(3.66, w) for w in (.08, .38, .68, .97)]))
    nu, nv = X['cn']; G = X['capa'].reshape(nu, nv, 3)
    for n, u in (('tela_n', .24), ('tela_m', .76)): e.cadena(n, 'spine_03', np.array([G[int(round(u * (nu - 1))), int(round(v * (nv - 1)))] for v in (.16, .37, .58, .78, .98)]))
    return e
METAS = dict(craneo=960, quijada=300, cuello=210, torax=1650, falsas=440, talle1=280, talle2=140, cadera=620, hombro=240, humero=180, antebrazo=250, mano=360, femur=200, canilla=290, pie=240, munon=170)
PARTE_H = {**C.DE_HUESO, 'quijada': 1}
def masas_hueso(esq, c):
    """Los huesos, cada uno entero con el suyo."""
    Z = np.load(f'{D}/carne.npz'); L = []; br = c.w('spine_03', BRASA); h, R = marco_cabeza(c)
    for i, (n, b, _) in enumerate(PIEZAS):
        V, N, T, tg = (Z[a + n] for a in 'VNTg'); k = n.split('_')[0]; liso = np.isin(tg, (6, 9)); V = V + N * ((.0016 * rn(V, 34, 600 + i, 3) + .0012 * rn(V, 95, 640 + i, 2)) * ~liso)[:, None]; N = f.normales_malla(V, T); K, M = pinta_hueso(V, N, T, tg, i, claro={'craneo': .40, 'quijada': .28, 'mano': .28, 'torax': .10, 'falsas': .12}.get(k, 0.0), barro=(.30, .02) if k in ('canilla', 'pie', 'munon') else None)
        cui = np.ones(len(V))
        if k == 'craneo': p = (V - h((0, 0, 0))) @ R / (KC * ESC); cui = np.where((p[:, 2] > .020) & (p[:, 1] < .035), 3.0, .55) * np.where(np.isin(tg, (6, 9)), 1.6, 1)
        if k == 'quijada': cui = np.where(tg == 6, 1.8, 1.0)
        g = {'canilla_r': 6, 'pie_r': 6, 'munon': 7}.get(n, 0); L.append(Masa(n, V, N, T, K, M, C.uno(len(V), esq.i[b]), PARTE_H.get(b, 0), g, 1, METAS[k], cui, color=.013, liviana={'craneo': .40, 'torax': .30, 'quijada': .33}.get(k, .26)))
    return L
def cosa(k, h, meta, pinta, o, A, nombre, hueso, grupo, esq, parte=11, rig=1, liviana=.27, **kw):
    """De una masa suelta (en su propio sentido) a una pieza puesta en su lugar."""
    V, N, T, tg = k.malla(h); K, M = pinta(V, N, T, tg); return Masa(nombre, V @ A.T + o, N @ A.T, T, K, M, C.uno(len(V), esq.i[hueso]), parte, grupo, rig, meta, liviana=liviana, **kw)
def pinta_lapida(V, N, T, tg):
    K, n1, n2, cv = C.manto(V, N, T, PIEDRA, PIEDRA_C, PIEDRA_H, 700, 4, .9, .6); K = mez(K, c3(.265, .320, .190), sm(.05, .45, rn(V, 12, 703, 3) + .5 * sm(-.05, -.02, V[:, 1]) + .4 * sm(-.20, -.27, V[:, 1])) * .75); K[tg == 4] = PIEDRA_H * .55; k = tg == 5; K[k] = PIEDRA_C * 1.22; K = mez(K, TIERRA, sm(.35, .7, rn(V, 20, 704, 2)) * .5); return np.clip(K, 0, 1), np.stack([.66 + 0 * n1, 0 * n1, 0 * n1, 0 * n1], 1)
def pinta_ataud(V, N, T, tg):
    w = rn(V, (34, 3.2, 34), 710, 2); mad = mez(MADERA, MADERA_C, .4 + .5 * w); n = rn(V, (9, 6, 9), 711, 3) + .55 * rn(V, (30, 14, 30), 712, 2); cv = C.hondo(V, N, T, 4); cal = mez(CAL, CAL_S, sm(-.1, .5, rn(V, 7, 713, 3)) * .8); pela = sm(.10, .24, n + .50 * sm(.60, .80, cv) + .45 * sm(-.34, -.48, V[:, 1]) - .06) ; K = mez(cal, mad, pela); K = np.where((V[:, 2] < -.004)[:, None], mad * .8, K); K = mez(K, MADERA_H * .6, sm(.44, .26, cv) * .9); K = mez(K, BARRO, sm(-.22, -.50, V[:, 1] + .10 * n) * .8); M = np.stack([.70 + .1 * pela, 0 * w, 0 * w, 0 * w], 1)
    k = tg == 2; ver = sm(-.1, .5, rn(V, 24, 714, 2)); K[k] = mez(mez(BRONCE, c3(.250, .360, .290), ver * .7), BRONCE * 1.5, sm(.55, .75, cv) * .8)[k] * .8; M[k] = np.stack([.45 + .2 * ver, .75 - .4 * ver, 0 * ver, 0 * ver], 1)[k]; k = tg == 3; K[k] = (MADERA_H * 1.2 * (1 + .3 * w)[:, None])[k]; return np.clip(K, 0, 1), M
def pinta_casco(V, N, T, tg):
    K, n1, n2, cv = C.manto(V, N, T, CUERO * .62, CUERO * 1.05, CUERO_H * .6, 720, 4, .8, .4); M = np.tile([.88, 0, 0, 0.0], (len(V), 1)); k = tg == 4; K[k] = CUERO_H * .5; k = tg == 3; K[k] = c3(.46, .36, .26); k = tg == 6; K[k] = CERA; M[k] = (.4, 0, .5, .05); K = mez(K, c3(.05, .045, .04), sm(.1, .5, rn(V, 14, 723, 3)) * .5 * (tg < 3)); return np.clip(K, 0, 1), M
def armar(cuaja=True):
    esq = huesos_completos(); nb = len(esq.n); todos = np.arange(nb); post, base = esqueleto(); c = C.Carne(post, base, ESC); h, R = marco_cabeza(c); L = masas_hueso(esq, c); I0 = np.eye(3); cero = np.zeros(3); w = c.w
    def en_sitio(g, hh, meta, pinta, nombre, hueso, grupo, parte, **kw): k = C.Carne(post, base, ESC); g(k); return cosa(k, hh, meta, pinta, cero, I0, nombre, hueso, grupo, esq, parte, **kw)
    # la brasa
    L.append(en_sitio(brasa_, .0030, 130, lambda V, N, T, tg: (mez(FRIA, c3(.96, 1.0, .97), sm(.055, .015, np.linalg.norm(V - w('spine_03', BRASA), axis=1))), np.tile([.5, 0, 0, 1.0], (len(V), 1))), 'brasa', 'luz_pecho', 0, 0))
    # la soga del cuello, los cabos y la lápida
    A = sogas(c); o, M_ = lapida_en(c); a = [C.tubo_malla(A, .0150, 6, .12, 120)[:3]]; V, N, T = a[0]; pint = lambda V: mez(SOGA, SOGA * .45, sm(-.1, .5, rn(V, 24, 50, 3)) * .8) * (.80 + .20 * np.sign(np.sin(V[:, 1] * 260 + V[:, 0] * 200)))[:, None]; L.append(Masa('soga', V, N, T, pint(V), (.85, 0, .1, 0), C.uno(len(V), esq.i['spine_03']), 0, 16, 1, 200, liviana=.3))
    P = [C.tubo_malla(C.curva([A[j], A[j] * .5 + (o + M_ @ np.array([.052 * s, -.030, .010])) * .5 + [0, -.006, .012], o + M_ @ np.array([.052 * s, -.026, .024])], 6), .0125, 5, .12, 120)[:3] for s, j in ((1, 0), (-1, -1))]; V, N, T = junta(P); L.append(Masa('cabos', V, N, T, pint(V), (.85, 0, .1, 0), C.uno(len(V), esq.i['tela_lapida_1']), 0, 16, .4, 110, liviana=.36)); L.append(cosa(lapida(), .0036, 330, pinta_lapida, o, M_, 'lapida', 'tela_lapida_2', 16, esq, 0, .4, color=.030))
    # las armas de la derecha
    o, A = lugar_puno(c, -1, KM)
    for nom, O, g in (('espada', hoja(.56, .0330, 3, .14, rota=True) + puno_arma(-.075, .070), 1), ('hoz', hoz(), 3), ('pico', pico(), 9), ('larga', hoja(.88, .0360, 5, .12, mellas=(6, 12), n=18) + puno_arma(-.110, .072, .0170, .0300, .105, BRONCE), 12)): V, N, T, K, M = C.junta_piezas(O, o, A); L.append(Masa(nom, V, N, T, K, M, C.uno(len(V), esq.i['arma_r']), 11, g, 1, 9999, liviana=.42))
    i = esq.i['muleta']; TT, QQ = esq.mundo(); L.append(cosa(muleta(), .0046, 420, lambda V, N, T, tg: pinta_hueso(V, N, T, tg, 77, .05, sucio=1.1), TT[i], qmat(QQ[i]), 'muleta', 'muleta', 5, esq, liviana=.46))
    # la izquierda: la tapa del ataúd o la cadena
    o, A = lugar_escudo(c); L.append(cosa(ataud(), .0050, 520, pinta_ataud, o, A, 'ataud', 'escudo', 2, esq, color=.034)); V, N, T = C.junta([C.tubo_malla(C.curva([o + A @ np.array(p) for p in ((-.050, .150, -.030), (-.020, .140, -.085), (.030, .140, -.085), (.060, .150, -.030))], 7), .0120, 5)[:3]]); L.append(Masa('correa', V, N, T, CUERO, (.6, 0, 0, 0), C.uno(len(V), esq.i['escudo']), 11, 2, 1, 90, liviana=.5))
    V, N, T, s = eslabones(cadena_quieta(c)); K, M = pinta_hierro(V, N, T, 740, .75); q = np.clip(s * 4, 0, 3.999).astype(int); I = np.zeros((len(V), 4), int); I[:, 0] = np.array([esq.i[f'tela_cadena_{j + 1}'] for j in range(4)])[q]; W = np.zeros((len(V), 4)); W[:, 0] = 1; L.append(Masa('cadena', V, N, T, K, M, (I, W), 11, 4, .3, 9999, liviana=.36))
    # la cabeza de los que llevan algo
    L.append(en_sitio(casco_minero, .0034, 520, pinta_casco, 'casco', 'Head', 8, 1, color=.012)); r = np.random.default_rng(2); fl = h((0, .1620, .0950)); V, T = C.loft([[fl + np.array([math.cos(a) * r_, y, math.sin(a) * r_]) for a in np.linspace(0, 2 * math.pi, 7)[:-1]] for y, r_ in ((-.016, .006), (-.002, .0150), (.018, .0165), (.044, .0085), (.066, .0010))]); L.append(Masa('llama', V, C.normales_de(V, T), T, mez(c3(1.0, .62, .22), c3(1.0, .90, .62), sm(.030, -.010, V[:, 1] - fl[1])), (.5, 0, 0, 1.0), C.uno(len(V), esq.i['Head']), 1, 8, 1, 80, liviana=.7))
    L.append(en_sitio(medio_yelmo, .0034, 520, lambda V, N, T, tg: (lambda K, M: (np.where((tg == 4)[:, None], OXIDO * .30, np.where((tg == 1)[:, None], K * 1.12, K)), M))(*pinta_hierro(V, N, T, 730, .85)), 'yelmo', 'Head', 10, 1)); L.append(en_sitio(hombrera, .0038, 380, lambda V, N, T, tg: (lambda K, M: (np.where((tg == 4)[:, None], OXIDO * .30, K), M))(*pinta_hierro(V, N, T, 735, .8)), 'hombrera', 'clavicle_r', 10, 0))
    k = C.Carne(post, base, ESC); capucha(k); V, N, T, tg = k.malla(.0040); p = (V - h((0, 0, 0))) @ R / (KC * ESC); an = np.arctan2(p[:, 0], -p[:, 2] - .02); V = V + N * ((.0046 * np.sin(an * 7 + 2.4 * rn(p, 9, 750, 2)) * sm(.10, -.02, p[:, 1]) + .0030 * rn(p, (20, 9, 20), 751, 3)) * (tg != 4))[:, None]; N = f.normales_malla(V, T); K, M = pinta_paño(V, N, T, sm(.02, -.22, p[:, 1]) * .55, LINO * .66, LINO * .98, LINO_H * .7, 752, .5); K[tg == 4] = LINO_H * .30; K = mez(K, LINO_C * .85, (tg == 1) * .6); wh = sm(-.170, -.080, p[:, 1]); X = np.zeros((len(V), nb)); X[:, esq.i['Head']] = wh; X[:, esq.i['neck_01']] = (1 - wh) * sm(-.24, -.15, p[:, 1]); X[:, esq.i['spine_03']] = (1 - wh) * (1 - sm(-.24, -.15, p[:, 1])); L.append(Masa('capucha', V, N, T, K, M, C.mejores(X, todos), 1, 14, .8, 680, np.where(tg == 1, 2.0, np.where(tg == 4, .5, 1.0)), color=.008))
    # las telas
    for n, (v, t, u, x) in telas().items():
        N = C.normales_de(v, t); cs = cuerpo_solido(); ej = cs.w('spine_02' if n != 'falda' else 'pelvis', (0, 1.1 if n != 'falda' else .95, -.03)); d = v - ej; d[:, 1] = 0
        if (N * d).sum(1).mean() < 0: N, t = -N, t[:, ::-1]
        M = np.zeros((len(v), nb)); cols, us = TELAS[n]
        if n == 'falda':
            M[:, esq.i['pelvis']] = 1; a = np.abs(((u + math.pi) % (2 * math.pi)) - math.pi); de = a < 1.3; X = np.where(de[:, None], a_cadenas(esq, v, M, ('tela_f',), (0,), u * 0, np.clip((x - .10) / .86, 0, 1), sm(.06, .20, x)), a_cadenas(esq, v, M, ('tela_a', 'tela_b'), (2.62, 3.66), u, np.clip((x - .08) / .90, 0, 1), sm(.05, .20, x) * sm(1.3, 2.0, a))); ba, cl, hn, pr = LINO * .92, LINO_C, LINO_H, .80
        else:
            cl_l = sm(.45, .1, u) if n == 'manto' else np.maximum(sm(.22, .02, u), 0); cl_r = sm(.78, .98, u) if n == 'capa' else 0 * u; M[:, esq.i['clavicle_l']] = cl_l; M[:, esq.i['clavicle_r']] = cl_r; M[:, esq.i['spine_03']] = np.clip(1 - cl_l - cl_r, 0, 1)
            if n == 'manto': xx = np.interp(x, [0, .22, 1], [0, .10, .70])
            else: xx = np.clip((x - .16) / .82, 0, 1)
            X = a_cadenas(esq, v, M, cols[::-1] if n == 'manto' else cols, us, u, xx, sm(.14, .34, x)); ba, cl, hn, pr = (LINO, LINO_C, LINO_H, .70) if n == 'manto' else (VINO, VINO_C, VINO_H, .75)
        K, MM = pinta_paño(v, N, t, x, ba, cl, hn, {'falda': 760, 'manto': 770, 'capa': 780}[n], pr); L.append(Masa(n, v, N, t, K, MM, C.mejores(X, todos), 10, {'falda': 0, 'manto': 13, 'capa': 11}[n], np.clip(1 - .75 * x, .15, 1), {'falda': 680, 'manto': 620, 'capa': 780}[n], None, color=.006, borde=30.0, liviana=.25))
    # las tapas de los cortes (no se corta: se desarma), una mota por parte para que el archivo cumpla su contrato
    for p, b in ((1, 'neck_01'), (2, 'clavicle_l'), (3, 'upperarm_l'), (4, 'clavicle_r'), (5, 'upperarm_r'), (6, 'pelvis'), (7, 'thigh_l'), (8, 'pelvis'), (9, 'thigh_r')): o = TT[esq.i[b]]; V = o + np.array([[0, .004, 0], [.004, -.002, 0], [-.004, -.002, 0], [0, 0, .004]]); T = np.array([[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 2, 1]], np.int32); L.append(Masa(f'tapa{p}', V, C.normales_de(V, T), T, HUESO_H, (.6, 0, 0, 0), C.uno(4, esq.i[b]), 100 + p, 0, 1, 9999, liviana=1))
    if cuaja:
        for m in L: m.cuaja()
        L.append(brillo_de([m for m in L if m.nombre in ('torax', 'falsas', 'cuello', 'hombro_l', 'hombro_r', 'talle2')], w('spine_03', BRASA), 15)); viste = lambda gs: [m for m in L if not m.nombre.startswith(('tapa', 'brillo', 'llama')) and int(m.grupo[0]) in (0, *gs)]
        base_ = viste((1, 2, 6, 16)); C.oclusion_j(base_)
        for gs, so in (((3, 4, 6, 14, 16), (3, 4, 14)), ((5, 7, 13, 16), (5, 7, 13)), ((8, 9, 6, 16), (8, 9)), ((10, 11, 12, 6, 16), (10, 11, 12))): C.oclusion_j(viste(gs), solo=[m.nombre for m in L if int(m.grupo[0]) in so and not m.nombre.startswith(('tapa', 'brillo', 'llama'))])
        for m in L:
            if m.nombre in ('brasa', 'llama', 'brillo'): j = list(m.j); j[6] = np.ones(len(j[0])); m.j = tuple(j)
    return L, esq
def brillo_de(masas, o, grupo, alcance=.27, alza=.0035):
    """La luz de la brasa pegada en lo que la mira: una piel finita por dentro de las costillas, en su propio grupo para poder apagarla."""
    A = [[] for _ in range(8)]; n = 0
    for m in masas:
        v, N, t, p, K, M, ao, I, W, r = m.j; g = v[t].mean(1); fn = u_(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])); d = g - o; l = np.linalg.norm(d, axis=1); k = (-(fn * d).sum(1) / l * sm(alcance, alcance * .22, l) > .20) & (l < alcance)
        if not k.any(): continue
        us, q = np.unique(t[k], return_inverse=True); P = v[us]; nn = N[us]; d = P - o; l = np.linalg.norm(d, axis=1); f_ = np.clip(-(nn * d).sum(1) / l, 0, 1) * sm(alcance, alcance * .22, l); A[0].append(P + nn * alza); A[1].append(nn); A[2].append(q.reshape(-1, 3) + n); A[3].append(np.repeat(FRIA[None] * c3(.80, .92, .86), len(us), 0)); A[4].append(np.stack([.6 + 0 * f_, 0 * f_, 0 * f_, np.clip(f_ * .95, 0, 1)], 1)); A[5].append(I[us]); A[6].append(W[us]); A[7].append(np.ones(len(us))); n += len(us)
    V, N, T, K, M, I, W, rr = (np.concatenate(a) for a in A); T = T.astype(np.int32); m = Masa('brillo', V, N, T, K, M, (I, W), 0, grupo, 1, 9999, liviana=.36); m.j = (V, N, T, m.parte * 1000 + m.grupo, K, M, np.ones(len(V)), I, W, rr); return m
GRUPOS = {1: 'espada corta', 2: 'tapa de ataúd de niño', 3: 'hoz', 4: 'cadena corta', 5: 'muleta de hueso', 6: 'pierna derecha', 7: 'muñón', 8: 'casco de minero con vela', 9: 'pico', 10: 'medio yelmo y hombrera', 11: 'capa rota', 12: 'espada larga', 13: 'manto de mortaja', 14: 'capucha de mortaja', 15: 'el brillo de la brasa', 16: 'la lápida'}
VARIANTES = [dict(n='olvidado', grupos=[1, 2, 6, 15, 16], peso=4), dict(n='sepulturero', grupos=[3, 4, 6, 14, 15], peso=3), dict(n='cojo', grupos=[5, 7, 13, 15, 16], peso=2), dict(n='soldado', grupos=[1, 6, 13, 15], peso=2), dict(n='segador', grupos=[3, 6, 15, 16], peso=2), dict(n='campeon', grupos=[6, 10, 11, 12, 15, 16], peso=0, talla=1.16), dict(n='minero', grupos=[6, 8, 9, 15], peso=0, donde='mina')]

CUELGAN = {**{f'tela_{a}': dict(rigidez=30, peso=1.0, viento=.4, freno=.45, fija=True) for a in 'fab'}, **{f'tela_{a}': dict(rigidez=26, peso=1.1, viento=.5, freno=.45, fija=True, grupo=[11, 13]) for a in 'mn'}, 'tela_cadena': dict(rigidez=20, peso=1.4, viento=.05, freno=.3, grupo=[4]), 'tela_lapida': dict(rigidez=40, peso=1.6, viento=.02, freno=.4, grupo=[16])}
def paso_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)
YAW = (20, -26); POLO = {'l': (-.22, 0, 1), 'r': (.22, 0, 1)}; ALTO, FICHA_ID = 1.72, 'esqueleto'; ORDEN = ('quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'rodear_l', 'rodear_r', 'finta', 'atacar_1', 'atacar_2', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2', 'surgir', 'huesos')
FICHA = dict(
    talla=1.0, alto=1.72, peso=.95, cortes=False, grupos=GRUPOS, nota='Los Olvidados. No se corta: al morir se desarma (morir_1, morir_2) y se queda en el montón. surgir arranca del mismo montón en que termina morir_1, y huesos es ese montón en bucle (el esqueleto que espera en el piso). El minero va solo en las minas: la variante se pide por su nombre.',
    variantes=VARIANTES, luces=dict(luz_pecho=dict(color=[.95, 2.10, 1.60], alcance=5.5, tipo='brasa fría', nota='la brasa que lo mantiene armado: en las muertes y en huesos queda bajo el piso'), luz_vela=dict(color=[3.2, 1.45, .42], alcance=7, tipo='vela', grupo=8, nota='solo el minero')), apagaAlMorir=[15],
    acciones=dict(quieto=paso_('quieto', .20), espera=paso_('quieto_2', .2, cada=[6, 15], nota='castañetea y la cabeza le da casi la vuelta'), alerta=paso_('alerta', .06), surgir=paso_('surgir', 0, nota='tiembla, la brasa sale del piso, los huesos acuden de los pies a la cabeza (arma: el pecho; craneo: el último) y el tirón que lo pone de pie'), huesos=paso_('huesos', 0, nota='el montón, quieto en el piso hasta que alguien pasa'),
        atacar=[paso_('atacar_1', .06, prob=3, nota='tajo de lado'), paso_('atacar_2', .06, prob=2, nota='lo alzan de un hilo y lo dejan caer')], herido=dict(frente=paso_('herido_f', .03), espalda=paso_('herido_b', .03)), aturdido=paso_('aturdido', .12), finta=paso_('finta', .08), morir=[paso_('morir_1', .06, nota='se cortan los hilos: todo a plomo'), paso_('morir_2', .06, nota='el golpe se lleva el pecho; las piernas quedan paradas un instante')]),
    marchas=[dict(clip='caminar', hasta=3.4), dict(clip='correr', desde=3.4)], mezclaMarchas=.14)

if __name__ == '__main__':
    import pickle; q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; ar = sys.argv[2:]
    if q == 'carne':
        solo = ar[0].split(',') if ar else None; Z = carne(solo=solo); C.crudo([(Z['V' + n], Z['N' + n], Z['T' + n], Z['g' + n]) for n, _, _ in PIEZAS if n != 'munon'], f'{D}/carne.png', k=6); c = C.Carne(*esqueleto(), ESC); h, R = marco_cabeza(c); L = []; V, N, T = junta([(Z['V' + n], Z['N' + n], Z['T' + n]) for n in ('craneo', 'quijada')]); g = np.concatenate([Z['g' + n] for n in ('craneo', 'quijada')]); A, M = pinta_hueso(V, N, T, g, claro=.35); A = np.concatenate([A, np.ones((len(V), 1))], 1); G = f.rot((1, 0, 0), math.radians(-14)); L += [C.pinta((V - h((0, 0, 0))) @ R @ G.T + [0, .16, 0], N @ R @ G.T, A, M, T, r, 16, (22, 26), luz=C.DIA, pie=(11, 20)) for r in (45, 5, -45, 90, 135, 200)]; C.hoja(L, 6, 1, f'{D}/cabeza.png')
    if q == 'tela':
        if 'ver' not in ar: tela()
        X = telas(); print({k: len(v[1]) for k, v in X.items()}); Z = np.load(f'{D}/carne.npz'); L = [(Z['V' + n], Z['N' + n], Z['T' + n], (.75, .68, .5)) for n, _, _ in PIEZAS if n != 'munon']; [C.crudo(L + [(X[n][0], C.normales_de(X[n][0], X[n][1]), X[n][1], (.5, .47, .4)) for n in ns], f'{D}/tela_{ns[-1]}.png', k=5, chico=False) for ns in (('falda', 'manto'), ('falda', 'capa'))]
    if q == 'cosas':                                                                                   # las cosas sueltas, de cerca
        L = []; A0, o0 = np.eye(3), np.zeros(3); esq = huesos_completos(); H = []
        for nom, k, p, hh in (('lapida', lapida(), pinta_lapida, .0036), ('ataud', ataud(), pinta_ataud, .0050), ('muleta', muleta(), lambda V, N, T, tg: pinta_hueso(V, N, T, tg, 77, .05), .0046)): m = cosa(k, hh, {'lapida': 330, 'ataud': 520, 'muleta': 420}[nom], p, o0, A0, nom, 'pelvis', 0, esq, color=.034); m.cuaja(); H.append((m, (0, .16 if nom == 'lapida' else 0, 0)))
        for nom, O in (('espada', hoja(.56, .0330, 3, .14, rota=True) + puno_arma(-.075, .070)), ('hoz', hoz()), ('pico', pico()), ('larga', hoja(.88, .0360, 5, .12, mellas=(6, 12), n=18) + puno_arma(-.110, .072, .0170, .0300, .105, BRONCE))): V, N, T, K, M = C.junta_piezas(O); m = Masa(nom, V, N, T, K, M, C.uno(len(V), 0), 11, 0, 1, 9999); m.cuaja(); H.append((m, (0, -.3 if nom != 'larga' else -.45, 0)))
        for m, d in H: v, n, t, p, K, M, ao = m.j[:7]; print(m.nombre, len(t)); X = np.concatenate([K, ao[:, None]], 1); L += [C.pinta(v + np.array(d) + [0, .5, 0], n, X, M, t, r, 6, (64, 64), luz=C.DIA, pie=(32, 58)) for r in (45, 100)]
        C.hoja(L, 7, 1, f'{D}/cosas.png')
    if q == 'armar':
        L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L}); print(len(esq.n), 'huesos')
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(*X[:3], X[3], X[4], f'{D}/v_{v["n"]}.png', k=6)
    if q == 'exportar': import osario_clips as oc; mo = sys.modules['__main__']; mo.ANIMA = oc.Esqueleto; oc.exporta(mo, ar[0].split(',') if ar else None)
    if q == 'retrato': L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); v = next(v for v in VARIANTES if v['n'] == (ar[0] if ar else 'olvidado')); m, t = (ar[1] if len(ar) > 1 else 'quieto:0.3').split(':'); X = lector()(SALE); k, r, qq = X.clips[m]; i = min(int(float(t) * k['fps']), k['cuadros'] - 1); C.retrato(L, esq, ar[3] if len(ar) > 3 else f'{D}/retrato.png', v['grupos'], qq[i], r[i], float(ar[2]) if len(ar) > 2 else 28, expo=float(C.os.environ.get('EXPO', .8)))
