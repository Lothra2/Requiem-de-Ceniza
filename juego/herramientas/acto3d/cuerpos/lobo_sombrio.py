"""El lobo sombrío: enorme, famélico y a medio comer por la sombra. Cruz alta con las paletillas asomando, melena erizada que termina en jirones negros, hocico largo con cicatrices y los dientes
a la vista, un ojo ciego y el otro encendido en ámbar frío, patas largas y huesudas, la cola rota.
    $PY lobo_sombrio.py ver [cabeza|cuerpo] [taller|noche] [flaco]    la escultura
    $PY lobo_sombrio.py pinta | clips <nombres|todos> <luz> <lado> [nueva] [ligero] | exportar
Grupos: 1 el cuerpo gris con su melena, 2 el blanco flaquísimo con el pelo ralo, 3 lo del alfa (la cresta más larga, las cicatrices y la lanza rota en el lomo).
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa

# ------------------------------------------------------------------ las coyunturas (metros, lado izquierdo)
J = {k: np.array(v, float) for k, v in dict(
    raiz=(0, .712, -.290), lomo_1=(0, .730, -.180), lomo_2=(0, .738, -.060), lomo_3=(0, .742, .055), lomo_4=(0, .738, .160), cuello_1=(0, .716, .245), cuello_2=(0, .752, .352), cabeza=(0, .790, .455),
    esc=(.056, .738, .168), hum=(.086, .572, .275), rad=(.088, .452, .120), man=(.080, .182, .142), ded=(.081, .050, .168), pun=(.082, .020, .240),
    fem=(.068, .655, -.335), tib=(.094, .468, -.218), met=(.084, .236, -.424), dtr=(.086, .050, -.402), ptr=(.087, .020, -.330)).items()}
COLA = np.array([(0, .728, -.405), (0, .700, -.480), (0, .625, -.538), (.012, .535, -.566), (.074, .492, -.590), (.098, .392, -.572)], float)      # cinco vértebras: a la mitad está partida y cuelga para un lado
INCLINA = gr(7); KC = 1.30; Rc = rx(-INCLINA)
def en_cabeza(b): return b.entra(Rc, J['cabeza'], KC)
def cab(p): return J['cabeza'] + np.asarray(p, float) * KC @ Rc
def a_cab(V): return (np.asarray(V, float) - J['cabeza']) @ Rc.T / KC
OJO = v3(.0390, .0330, .1010); R_OJO = .0135; MIRA = uni(v3(.62, .24, 1)); MARCO_OJO = eje(MIRA)

# ------------------------------------------------------------------ el barro (f: qué tan flaco, 0 el gris y 1 el blanco)
def tronco(b, f=0.0):
    """Costillar hondo y angosto, el espinazo asomado, la cintura chupada, las puntas de la cadera."""
    c = 1 - .10 * f; t = 1 - .26 * f; s = .018 * f
    b.perfil([  # z, arriba, abajo, alto del ancho mayor, medio ancho, cuadrada arriba, cuadrada abajo
        (-.445, .700, .640, .670, .014, 2.0, 2.0), (-.425, .726, .605, .670, .040 * c, 1.9, 2.0), (-.385, .750, .590, .672, .066 * c, 1.8, 2.0), (-.330, .766, .588, .675, .074 * c, 1.8, 2.0), (-.275, .776, .594, .684, .064 * t, 1.8, 2.0),
        (-.215, .784, .592 + s, .690, .055 * t, 1.8, 2.0), (-.155, .786, .566 + s, .684, .062 * t, 1.8, 2.0), (-.090, .782, .516 + s, .664, .083 * c, 1.8, 1.95), (-.020, .777, .470 + s * .5, .640, .097 * c, 1.8, 1.9), (.050, .778, .444, .626, .100 * c, 1.8, 1.85),
        (.115, .790, .434, .620, .094 * c, 1.75, 1.8), (.170, .798, .440, .620, .084 * c, 1.75, 1.8), (.225, .784, .456, .616, .072 * c, 1.9, 1.9), (.280, .740, .484, .610, .054 * c, 2.0, 2.0), (.318, .690, .520, .604, .024, 2.0, 2.0)], k=.03, n='tronco')
    for i, z in enumerate(np.linspace(-.395, .120, 15)): y = float(np.interp(z, [-.40, -.33, -.21, -.09, .05, .12], [.744, .765, .784, .782, .778, .790])); b.huevo((0, y + .003 + .004 * f, z), (.0105, .0115 + .003 * f, .0135), k=.012, n='vertebra')      # las vértebras: cortan la silueta
    for i in range(9):   # las costillas, una por una
        z = -.125 + .033 * i; h = 1 - abs(i - 4.4) / 9; b.tubo([(.030, .762, z + .030), (.074 * c, .716, z + .010), (.099 * c, .640, z - .010), (.092 * c, .550 - .030 * h, z - .006), (.050, .474 - .026 * h + .010 * abs(i - 5) * .3, z + .030)], (0, 0), op='surco', am=-(.0050 + .0030 * f), k=.0092, par=True, n='costilla')
    b.tubo([(.052, .600, -.205), (.070, .556, -.150), (.086, .510, -.085), (.074, .462, -.015)], (0, 0), op='surco', am=.0060, k=.0150, par=True, n='costilla')      # el borde de abajo de la reja
    b.huevo((.056, .748, -.312), (.017, .017, .030), k=.020, par=True, n='cadera'); b.huevo((.036, .708, -.432), (.014, .016, .018), k=.018, par=True, n='cadera')
HOYO = v3(-.100, .640, -.004), (.050, .074, .108)      # el costado derecho del gris: la sombra le dejó la reja al aire
def hueco(b, f=0.0):
    if f < .5: b.huevo(*HOYO, k=.012, op='-', n='hueco')
def costilla(i):
    z = -.110 + .036 * i; return cb.curva([(-.066, .728, z + .016), (-.094, .690, z + .003), (-.104, .636, z - .009), (-.096, .582, z - .008), (-.074, .538, z + .010)], 7)
def cuello(b, f=0.0):
    """Largo y echado adelante: la cabeza va a la altura del lomo."""
    b.lineas((.200, .650), (.86, .34), [(.050, .775), (.120, .800), (.180, .806), (.250, .808), (.320, .820), (.390, .842), (.450, .858), (.500, .858)], [(.300, .470), (.340, .530), (.378, .590), (.412, .646), (.446, .694), (.490, .725)],
             [(0, .078, .50, 1.9, 2.0), (.30, .080, .50, 1.9, 2.0), (.60, .066, .52, 1.9, 2.0), (1, .058, .54, 2.0, 2.0)], k=.045, n='cuello')
    b.lonja((.054, .810, .440), (.076, .690, .330), .030, .038, (1, 0, 0), .45, k=.030, par=True, n='cuello'); b.lonja((.076, .690, .330), (.088, .580, .285), .038, .030, (1, 0, 0), .45, k=.030, par=True, n='cuello')
    b.tubo([(.034, .742, .478), (.034, .670, .420), (.026, .585, .366), (.014, .510, .324)], (.016, .019, .021, .020), k=.022, par=True, n='cuello'); b.tubo([(.052, .756, .470), (.054, .680, .400), (.046, .590, .350)], (0, 0), op='surco', am=.0050, k=.0120, par=True, n='yugular')
    b.huevo((0, .520, .318), (.036, .050, .030), k=.03, n='pecho'); b.huevo((.040, .490, .268), (.034, .046, .036), k=.024, par=True, n='pecho')
def cabeza(b, f=0.0):
    """Larga y seca: la cresta del cráneo, las sienes hundidas, el arco del pómulo, el hocico arrugado con el labio levantado."""
    en_cabeza(b); mo = MARCO_OJO
    b.lineas((.050, .010), (1, 0), [(-.060, .030), (-.046, .056), (-.015, .073), (.030, .080), (.070, .076), (.100, .063), (.125, .051), (.150, .045)], [(-.060, -.005), (-.046, -.034), (-.015, -.052), (.030, -.058), (.070, -.052), (.100, -.040), (.125, -.026), (.150, -.014)],
             [(0, .024, .55, 1.9, 2.0), (.12, .044, .55, 1.8, 2.0), (.38, .058, .50, 1.7, 2.0), (.58, .058, .52, 1.8, 2.0), (.78, .046, .55, 1.9, 2.0), (1, .032, .55, 2.0, 2.0)], k=.02, n='craneo')
    b.huevo((0, .074, .020), (.008, .010, .036), k=.016, n='cresta')
    b.tubo([(.056, -.010, .010), (.063, .004, .046), (.056, .008, .080), (.042, .008, .106)], (.0095, .0110, .0100, .0080), k=.014, par=True, n='pomulo'); b.huevo((.046, -.030, .040), (.021, .030, .034), k=.020, par=True, n='cachete')
    b.huevo((.052, .044, .030), (.018, .022, .034), k=.014, op='-', par=True, n='sien'); b.huevo((.040, -.004, .118), (.012, .010, .020), k=.012, op='-', par=True, n='sien')
    b.lineas((.200, .012), (1, 0), [(.100, .062), (.130, .0500), (.165, .0425), (.205, .0385), (.240, .0355), (.264, .0300), (.274, .018)], [(.100, -.030), (.130, -.0230), (.165, -.0190), (.205, -.0170), (.240, -.0165), (.264, -.0120), (.274, .000)],
             [(0, .036, .55, 2.2, 2.4), (.25, .0310, .50, 2.5, 2.6), (.60, .0265, .45, 2.7, 2.6), (.90, .0240, .42, 2.6, 2.4), (1, .017, .4, 2.2, 2.2)], k=.016, n='hocico')
    b.huevo((.0165, -.0060, .2480), (.0165, .0150, .0200), k=.010, par=True, n='belfo'); b.lonja((.0225, -.0110, .232), (.0320, -.0080, .160), .0140, .0120, (1, 0, .1), .55, k=.010, par=True, n='belfo'); b.lonja((.0320, -.0080, .160), (.0420, -.0200, .108), .0120, .0120, (1, 0, .1), .6, k=.012, par=True, n='belfo')      # el labio de arriba, corto: deja ver los dientes
    b.huevo((.0290, .0520, .0980), (.0200, .0080, .0200), rz(gr(-20)), k=.014, par=True, n='ceja')
    b.huevo(OJO, (R_OJO + .0032,) * 3, k=.009, par=True, n='parpado'); b.huevo(OJO + MIRA * .0150 - mo[1] * .0008, (.0122, .0066, .0130), mo @ np.eye(3), k=.002, op='-', par=True, n='abertura')
    b.tubo([OJO + MIRA * .0100 + mo[0] * x + mo[1] * y for x, y in ((-.020, -.001), (-.008, .0128), (.006, .0140), (.018, .0060))], (0, 0), op='surco', am=-.0040, k=.0042, par=True, n='ceja')
    for y0, z0, a in ((.034, .150, .0042), (.030, .172, .0042), (.026, .194, .0036)): b.tubo([(.004, y0 + .010, z0 - .004), (.017, y0 + .002, z0), (.027, y0 - .018, z0 + .010)], (0, 0), op='surco', am=a, k=.0046, par=True, n='arruga')      # el hocico fruncido
    b.hueso((0, .058, .118), (0, .040, .250), 0, 0, k=.0060, op='surco', am=.0030, n='surco'); b.hueso((0, .082, .085), (0, .078, .030), 0, 0, k=.0060, op='surco', am=.0025, n='surco')
    for q in ([(.050, .070, .070), (.040, .036, .116), (.024, .014, .158)], [(.058, .058, .078), (.046, .022, .112), (.030, .000, .146)], [(.012, .052, .150), (.022, .034, .186), (.024, .012, .214)]): b.tubo(q, (0, 0), op='surco', am=.0042, k=.0034, n='cicatriz')      # la garra que le cerró el ojo izquierdo
    b.lonja((0, -.032, .080), (0, -.028, .236), .020, .0185, (0, 1, 0), .60, k=.006, op='-', n='boca'); b.sale()
def trufa(b, f=0.0): en_cabeza(b); b.caja((0, .0240, .2680), (.0150, .0115, .0100), .0085, k=.004, n='trufa'); b.huevo((.0080, .0220, .2730), (.0080, .0090, .0080), k=.004, par=True, n='trufa'); b.huevo((.0075, .0215, .2815), (.0040, .0034, .0044), k=.002, op='-', par=True, n='nariz'); b.sale()
QUIJ = v3(.042, -.014, .030); ABRE = gr(18)
def en_quijada(b): b.entra(rx(ABRE).T, v3(0, QUIJ[1], QUIJ[2])); o = v3(0, QUIJ[1], QUIJ[2]); return lambda *a: v3(*a) - o
def quijada(b, f=0.0):
    en_cabeza(b); p = en_quijada(b); b.hueso(p(.036, -.036, .044), p(.0180, -.043, .212), .0150, .0130, k=.014, par=True, n='mandibula'); b.lonja(p(0, -.045, .080), p(0, -.045, .218), .026, .0200, (0, 1, 0), .56, k=.014, n='mandibula'); b.huevo(p(0, -.0390, .2380), (.0190, .0155, .0190), k=.014, n='menton')
    b.lonja(p(0, -.024, .090), p(0, -.024, .226), .0190, .0135, (0, 1, 0), .42, k=.005, op='-', n='cuna'); b.sale(); b.sale()
def pata_del(b, f=0.0):
    e, h, r, m, d = (J[k] for k in ('esc', 'hum', 'rad', 'man', 'ded')); g = 1 - .12 * f
    b.lonja((.048, .792, .122), (.086, .600, .258), .034 * g, .036, (1, 0, -.15), .42, k=.040, par=True, n='hombro'); b.lonja((.050, .780, .082), (.090, .600, .210), .048 * g, .036, (1, 0, -.15), .42, k=.036, par=True, n='hombro')      # la paletilla sale por encima del espinazo
    b.huevo((.040, .806, .106), (.0135, .0165, .0400), rx(gr(-12)), k=.016, par=True, n='paletilla'); b.tubo([(.062, .795, .118), (.080, .715, .175), (.092, .622, .240)], (0, 0), op='surco', am=-.0055, k=.0080, par=True, n='hombro')
    b.huevo((.090, .578, .278), (.024, .032, .028), k=.016, par=True, n='hombro'); b.lonja((.078, .670, .092), (.095, .490, .104), .056 * g, .034, (1, 0, 0), .52, k=.036, par=True, n='triceps'); b.lonja((.088, .610, .170), (.097, .500, .120), .042 * g, .030, (1, 0, 0), .56, k=.026, par=True, n='triceps')
    b.hueso(h + v3(0, 0, -.004), r + v3(0, .012, .010), .036 * g, .034, k=.028, par=True, n='brazo'); b.hueso(r + v3(.001, .036, -.040), r + v3(0, -.004, -.010), .0125, .020, k=.012, par=True, n='codo')      # el codo en punta
    b.hueso(r, m, .0350 * g, .0235, k=.020, par=True, n='antebrazo'); b.lonja(r + v3(.008, -.010, .014), r + v3(.003, -.150, .012), .0290 * g, .0170, (0, 0, 1), .8, k=.016, par=True, n='antebrazo'); b.tubo([r + v3(.004, -.03, -.022), r + v3(.002, -.13, -.020), m + v3(.001, .02, -.022)], (.0130, .0085, .0075), k=.010, par=True, n='tendon')
    b.huevo(m + v3(0, .002, .005), (.0270, .0270, .0260), k=.012, par=True, n='carpo'); b.huevo(m + v3(.002, -.012, -.024), (.0095, .0120, .0090), k=.008, par=True, n='carpo'); b.hueso(m, d + v3(0, .006, 0), .0215, .0245, k=.012, par=True, n='mano'); pie(b, d, .043)
def pie(b, d, an):
    """Pie grande de lobo: dedos largos y arqueados."""
    b.huevo((d[0], .032, d[2] + .010), (an * .84, .025, .040), k=.012, par=True, n='pie'); b.huevo((d[0], .013, d[2] + .012), (an * .66, .013, .030), k=.008, par=True, n='yema'); e = an / .034
    for x, z, r in ((-.0250 * e, .028, .0146), (-.0092 * e, .051, .0160), (.0092 * e, .051, .0160), (.0250 * e, .028, .0146)): b.hueso((d[0] + x * .78, .040, d[2] + z - .026), (d[0] + x, .0345, d[2] + z - .002), r * .74, r * .92, k=.004, par=True, n='pie'); b.hueso((d[0] + x, .0345, d[2] + z - .002), (d[0] + x * 1.03, .0130, d[2] + z + .012), r * .92, r * .84, k=.003, par=True, n='pie')
def pata_tra(b, f=0.0):
    q, t, m, d = (J[k] for k in ('fem', 'tib', 'met', 'dtr')); g = 1 - .14 * f
    b.lonja((.050, .700, -.345), (.080, .570, -.300), .072 * g, .066 * g, (1, 0, 0), .46, k=.042, par=True, n='muslo'); b.lonja((.076, .600, -.290), (.094, .486, -.240), .062 * g, .040, (1, 0, 0), .48, k=.030, par=True, n='muslo'); b.lonja((.058, .690, -.275), (.090, .500, -.212), .042 * g, .032, (1, 0, 0), .58, k=.032, par=True, n='muslo')
    b.lonja((.046, .690, -.408), (.084, .470, -.288), .036 * g, .028, (1, 0, 0), .66, k=.032, par=True, n='muslo'); b.tubo([(.074, .700, -.385), (.094, .590, -.355), (.096, .505, -.300)], (0, 0), op='surco', am=.0055, k=.0130, par=True, n='muslo'); b.tubo([(.066, .730, -.300), (.090, .620, -.262), (.102, .520, -.232)], (0, 0), op='surco', am=.0042, k=.0110, par=True, n='muslo')
    b.lonja((.054, .604, -.196), (.086, .500, -.200), .020, .020, (1, 0, 0), .36, k=.024, par=True, n='ijar'); b.huevo(t + v3(0, .004, .010), (.0245, .0300, .0240), k=.014, par=True, n='rodilla')
    b.hueso(t + v3(-.002, -.018, -.012), m + v3(0, .026, .012), .0370 * g, .0205, k=.024, par=True, n='pierna'); b.lonja(t + v3(.001, -.012, -.046), t + v3(-.004, -.115, -.122), .0360 * g, .0170, (1, 0, 0), .68, k=.020, par=True, n='pierna'); b.tubo([t + v3(-.004, -.090, -.110), t + v3(-.006, -.150, -.170), m + v3(0, .040, -.026)], (.0150, .0115, .0120), k=.014, par=True, n='tendon')
    b.hueso(m + v3(0, .034, -.024), m + v3(0, .000, -.008), .0145, .0200, k=.012, par=True, n='corvejon'); b.huevo(m + v3(0, .002, 0), (.0225, .0280, .0240), k=.012, par=True, n='corvejon'); b.hueso(m, d + v3(0, .004, 0), .0210, .0225, k=.010, par=True, n='caña'); pie(b, d, .040)
def cola(b, f=0.0):
    b.tubo(COLA, (.026, .021, .0180, .0165, .0155, .0120), k=.018, pasos=6, n='cola'); b.huevo(COLA[3] + v3(.016, -.004, -.006), (.0170, .0150, .0150), k=.010, n='cola')      # el nudo de la quebradura
CUERPO = (tronco, cuello, pata_del, pata_tra, cola, cabeza, hueco)
def barro(*fs, f=0.0):
    b = Barro(); [g(b, f) for g in fs]; return b
def red_oreja(rota=False):
    """Oreja parada y angosta (filas del nacimiento a la punta); la derecha tiene un pedazo arrancado."""
    R = np.array([[(.014, .068, .040), (.034, .070, .052), (.054, .054, .038), (.056, .034, .004)], [(.020, .094, .036), (.040, .092, .050), (.062, .076, .034), (.063, .054, -.002)], [(.030, .116, .026), (.047, .112, .036), (.064, .098, .024), (.065, .080, -.006)], [(.042, .134, .012), (.052, .131, .018), (.063, .122, .012), (.064, .110, -.008)], [(.054, .148, -.004), (.056, .147, -.003), (.058, .145, -.004), (.058, .141, -.007)]], float)
    if rota: R[3, 2:] += [(-.006, -.018, -.004), (-.010, -.030, -.004)]; R[4] = R[4] * .5 + R[3, :1] * .5 + v3(0, -.004, 0)
    return R
def orejas(nu=5, nv=6):
    Q = []
    for s in (1, -1):
        V, N, T, uv, la = cb.lamina(red_oreja(s < 0), nu, nv, .0050, .45, (.4, 0, -1)); V = cab(V); N = N @ Rc
        if s < 0: V, N, T = cb.espejar(V, N, T)
        Q.append((V, N, T, uv, la))
    return Q


# ------------------------------------------------------------------ el esqueleto
def esqueleto():
    E = cb.Esqueleto(); q = J; esp = lambda p: v3(p) * [-1, 1, 1]
    E.pon('raiz', None, q['raiz'], forma=[((-.030, .705, -.350), (.030, .705, -.350), .030), ((0, .690, -.385), (0, .690, -.270), .036)])
    E.pon('lomo_1', 'raiz', q['lomo_1'], forma=[((0, .730, -.200), (0, .735, -.110), .030), ((0, .650, -.205), (0, .620, -.115), .036)])
    E.pon('lomo_2', 'lomo_1', q['lomo_2'], forma=[((0, .735, -.075), (0, .735, .010), .032), ((0, .620, -.070), (0, .600, .010), .060)])
    E.pon('lomo_3', 'lomo_2', q['lomo_3'], forma=[((0, .740, .035), (0, .740, .105), .034), ((0, .600, .040), (0, .590, .110), .066), ((0, .500, .04), (0, .490, .12), .036)])
    E.pon('lomo_4', 'lomo_3', q['lomo_4'], forma=[((0, .740, .140), (0, .725, .205), .030), ((0, .600, .145), (0, .590, .225), .056), ((0, .500, .16), (0, .530, .27), .034)])
    E.pon('cuello_1', 'lomo_4', q['cuello_1'], forma=[((0, .730, .270), (0, .745, .335), .032), ((0, .640, .300), (0, .680, .350), .030)]); E.pon('cuello_2', 'cuello_1', q['cuello_2'], forma=[((0, .765, .375), (0, .785, .430), .030)])
    E.pon('cabeza', 'cuello_2', q['cabeza'], fin=cab((0, .01, .26)), forma=[(cab((0, .02, .00)), cab((0, .02, .22)), .028)]); E.pon('quijada', 'cabeza', cab((0, QUIJ[1], QUIJ[2])), fin=cab((0, -.10, .22)))
    aq = lambda p: cab(v3(0, QUIJ[1], QUIJ[2]) + (v3(p) - v3(0, QUIJ[1], QUIJ[2])) @ rx(ABRE).T); a, c = aq((0, -.026, .090)), aq((0, -.022, .225)); E.pon('quijada_lengua_1', 'quijada', a); E.pon('quijada_lengua_2', 'quijada_lengua_1', a + (c - a) * .62, fin=c)
    for l, m in (('l', v3), ('r', esp)): R = red_oreja(); E.pon(f'oreja_{l}_1', 'cabeza', m(cab(R[0, 1]))); E.pon(f'oreja_{l}_2', f'oreja_{l}_1', m(cab(R[2, 1])), fin=m(cab(R[4, 1])))
    for n, pa, a, b, c in (('cruz', 'lomo_4', (0, .800, .150), (0, .865, .085), (0, .905, .010)), ('lomo', 'lomo_2', (0, .775, -.030), (0, .815, -.085), (0, .835, -.140)), ('nuca', 'cuello_2', (0, .830, .390), (0, .895, .345), (0, .930, .280)), ('ml', 'cuello_1', (.070, .730, .310), (.105, .695, .245), (.125, .645, .180)), ('mr', 'cuello_1', (-.070, .730, .310), (-.105, .695, .245), (-.125, .645, .180)), ('pecho', 'lomo_4', (0, .560, .330), (0, .490, .345), (0, .420, .325))): E.pon(f'pelo_{n}_1', pa, a); E.pon(f'pelo_{n}_2', f'pelo_{n}_1', b, fin=c)
    for i in range(5): E.pon(f'cola_{i + 1}', 'raiz' if i == 0 else f'cola_{i}', COLA[i], fin=COLA[i + 1])
    for l, m in (('l', v3), ('r', esp)):
        n = f'pata_d{l}_'; E.pon(n + '1', 'lomo_4', m(q['esc']), forma=[(m((.054, .775, .115)), m((.084, .610, .245)), .015)]); E.pon(n + '2', n + '1', m(q['hum']), forma=[(m(q['hum'] + v3(.004, -.012, -.020)), m(q['rad'] + v3(.004, .034, .014)), .016)]); E.pon(n + '3', n + '2', m(q['rad']), forma=[(m(q['rad'] + v3(0, -.022, .002)), m(q['man'] + v3(0, .024, 0)), .012)]); E.pon(n + '4', n + '3', m(q['man']), forma=[(m(q['man'] + v3(0, -.016, .003)), m(q['ded'] + v3(0, .018, -.003)), .010)]); E.pon(f'dedos_d{l}', n + '4', m(q['ded']), fin=m(q['pun']), forma=[(m(q['ded'] + v3(-.016, -.012, .018)), m(q['ded'] + v3(-.016, -.016, .050)), .009), (m(q['ded'] + v3(.016, -.012, .018)), m(q['ded'] + v3(.016, -.016, .050)), .009)])
    for l, m in (('l', v3), ('r', esp)):
        n = f'pata_t{l}_'; E.pon(n + '1', 'raiz', m(q['fem']), forma=[(m(q['fem'] + v3(.008, -.034, .006)), m(q['tib'] + v3(-.004, .036, -.024)), .024)]); E.pon(n + '2', n + '1', m(q['tib']), forma=[(m(q['tib'] + v3(-.002, -.030, -.024)), m(q['met'] + v3(0, .046, .028)), .013)]); E.pon(n + '3', n + '2', m(q['met']), forma=[(m(q['met'] + v3(0, .026, -.020)), m(q['met'] + v3(0, .006, -.004)), .010), (m(q['met']), m(q['dtr'] + v3(0, .022, 0)), .010)]); E.pon(n + '4', n + '3', m(q['dtr']), fin=m(q['ptr']), forma=[(m(q['dtr'] + v3(-.015, -.012, .018)), m(q['dtr'] + v3(-.015, -.016, .048)), .009), (m(q['dtr'] + v3(.015, -.012, .018)), m(q['dtr'] + v3(.015, -.016, .048)), .009)])
    P0, D0 = LANZA; E.pon('tela_lanza_1', 'lomo_3', P0 + D0 * .30, fin=None); E.pon('tela_lanza_2', 'tela_lanza_1', P0 + D0 * .30 + v3(.01, -.055, -.015), fin=P0 + D0 * .30 + v3(.015, -.125, -.03))
    return E.cerrar()
LANZA = v3(-.040, .755, .010), uni(v3(-.42, 1.0, -.62))      # dónde entra la lanza rota del alfa y hacia dónde sale

# ------------------------------------------------------------------ la pintura
PAL = dict(gris={k: hexa(v) for k, v in dict(base='#4c494a', lomo='#18181c', claro='#989184', pata='#69645d', hondo='#262528', hueso='#bfb59d', piel='#6a5550').items()}, blanco={k: hexa(v) for k, v in dict(base='#8f897e', lomo='#5a5650', claro='#b9b2a3', pata='#857b70', hondo='#4b433e', hueso='#c4b99f', piel='#7d6058').items()})
C = {k: hexa(v) for k, v in dict(sombra='#060608', sangre='#3b0d0c', seca='#230a09', cicatriz='#8d625c', encia='#6a2a2c', boca='#2a0e10', labio='#141113', trufa='#0b0a0b', diente='#d9cca8', ciego='#c3c8c4', ambar='#e08c22', barro='#4c4036', oreja='#6e4c48').items()}
def capa(c, d, k): k = np.clip(k, 0, 1)[:, None]; return c * (1 - k) + np.asarray(d) * k
def comida(V, tipo):
    """Cuánto se comió la sombra: baja en dedos desde la cruz, y en el costado derecho dejó el costillar a la vista."""
    n1, n2 = ru(V, 7, 3, 61), ru(V, (22, 9, 30), 2, 62); y, z = V[:, 1], V[:, 2]; k = .45 if tipo == 'blanco' else 1.0
    dedos = sua(-.035, .045, y - (.700 + .10 * (1 - k)) + .085 * n2 + .055 * n1 - .20 * np.clip(np.abs(z - .13) - .10, 0, .5)); hoyo = sua(1.16, 1.02, np.sqrt((((V - HOYO[0]) / HOYO[1]) ** 2).sum(1)) + .10 * n1) * (V[:, 0] < -.02); return np.clip(dedos * k, 0, 1), hoyo * (.0 if tipo == 'blanco' else 1.0)
def pintar(V, N, hon, tipo='gris'):
    Q = PAL[tipo]; X = np.abs(V[:, 0]); y, z = V[:, 1], V[:, 2]; n1, n2, n3 = ru(V, 9, 3, 1), ru(V, 26, 2, 4), ru(V, (160, 60, 45), 2, 7); h = a_cab(V); hx = np.abs(h[:, 0]); hy, hz = h[:, 1], h[:, 2]; ec = sua(-.035, .000, hz) * sua(-.075, -.060, hy) * (z > .40); bl = tipo == 'blanco'
    c = np.tile(Q['base'], (len(V), 1)); arr = sua(-.05, .75, N[:, 1]); tronco_ = (1 - ec) * sua(.44, .50, y)
    c = capa(c, Q['lomo'], (.90 if not bl else .55) * tronco_ * np.clip(sua(.62, .76, y + .03 * n1) * (.35 + .75 * arr), 0, 1)); c = capa(c, Q['claro'], .88 * tronco_ * sua(.15, -.55, N[:, 1]) * sua(.70, .60, y)); c = capa(c, Q['claro'], .60 * (1 - ec) * sua(.30, .38, z) * sua(.70, .60, y) * sua(.2, .7, N[:, 2]))
    pat = sua(.52, .42, y); c = capa(c, Q['pata'], .9 * pat); c = capa(c, Q['claro'], .65 * pat * sua(.02, -.05, np.sign(V[:, 0]) * N[:, 0])); c = capa(c, Q['hondo'], .75 * sua(.20, .10, y + .02 * n1)); c = capa(c, Q['hondo'], .45 * sua(-.36, -.44, z) * sua(.45, .60, y))
    # el hambre: entre costilla y costilla se hunde y se oscurece, y el hueso asoma claro
    reja = sua(-.17, -.10, z) * sua(.24, .16, z) * sua(.47, .52, y) * sua(.785, .750, y) * sua(.035, .055, X); c = capa(c, Q['hondo'], reja * np.clip(-hon * 1.6, 0, 1) * .85); c = capa(c, Q['hueso'], reja * np.clip(hon * 1.3, 0, 1) * (.50 if not bl else .75)); c = capa(c, Q['piel'], (.45 if bl else .18) * reja * sua(-.1, .4, n1))
    c = c * (1 + .10 * n1 + .07 * n2 + .16 * n3 + .34 * np.minimum(hon, 0) + .16 * np.maximum(hon, 0))[:, None]
    de, ho = comida(V, tipo); de = de * (1 - ec) * tronco_; c = capa(c, C['sombra'], de * .97); c = capa(c, C['seca'] * .8 + C['sombra'] * .2, ho); cos = 0 * ho; bor = ho * (1 - ho) * 4; c = capa(c, C['sangre'], .85 * bor)
    # la cara: lomo del hocico oscuro, mejillas claras, labio negro, sangre vieja, y las garras que le cerraron el ojo
    c = capa(c, Q['base'] * .92, ec); c = capa(c, Q['lomo'], .75 * ec * sua(.025, .012, hx) * sua(.005, .035, hy)); c = capa(c, Q['lomo'], .65 * ec * sua(.045, .075, hy) * sua(.10, .04, hz)); c = capa(c, Q['claro'], .92 * ec * sua(.016, .030, hx) * sua(.040, .012, hy) * sua(-.040, .02, hz)); c = capa(c, Q['claro'], .7 * ec * sua(.022, .030, hx) * sua(.052, .060, hy) * sua(.07, .09, hz) * sua(.125, .11, hz))
    lab = ec * sua(-.012, -.022, hy + .004 * n2) * sua(.07, .10, hz); c = capa(c, C['labio'], lab); do = np.linalg.norm((np.stack([hx, hy, hz], 1) - OJO) * [1, 1.2, .8], axis=1); c = capa(c, C['labio'], .92 * ec * sua(.026, .017, do)); sa = ec * sua(.17, .24, hz + .03 * n2) * sua(.030, .005, hy + .015 * n1); c = capa(c, C['sangre'], .85 * sa); c = capa(c, C['seca'], .6 * (1 - ec) * sua(.36, .44, z) * sua(.76, .70, y) * sua(.0, .5, N[:, 2] - N[:, 1]) * sua(-.2, .3, n1))
    if True:   # las tres rayas del zarpazo, sobre el ojo izquierdo
        def raya(q): P_ = cb.curva(np.array(q), 14); return np.sqrt(((h[:, None] - P_[None]) ** 2).sum(-1)).min(1)
        ci = np.minimum(raya([(.050, .070, .070), (.040, .036, .116), (.024, .014, .158)]), np.minimum(raya([(.058, .058, .078), (.046, .022, .112), (.030, .000, .146)]), raya([(.012, .052, .150), (.022, .034, .186), (.024, .012, .214)]))); c = capa(c, C['cicatriz'], .9 * ec * sua(.0075, .0040, ci))
    c = capa(c, C['barro'], .55 * sua(.10, .02, y + .03 * n1)); as_ = .66 + .08 * n1 - .06 * arr; as_ = as_ - .22 * np.clip(sa + lab, 0, 1) + .25 * de - .15 * cos; ba = .05 + .0 * y; return np.clip(c, 0, 1), np.stack([np.clip(as_, .25, .95), 0 * y, ba, 0 * y], 1)

# ------------------------------------------------------------------ el pelo
CADENA = ('cruz', 'lomo', 'nuca', 'ml', 'mr', 'pecho')
def pelaje(E, V, N, col, tr, tipo='gris', semilla=11):
    """Los mechones, en capas: melena erizada, la cresta del espinazo, la pechera, mejillas, barriga, codos, muslos y la cola. V, N, col: la malla densa pintada. tr: la malla de jugar (de ahí salen los huesos)."""
    dado = np.random.default_rng(semilla); X = np.abs(V[:, 0]); sg = np.sign(V[:, 0]) + (V[:, 0] == 0); y, z = V[:, 1], V[:, 2]; h = a_cab(V); hz = h[:, 2]; cuerpo_ = sua(-.015, -.030, hz) + (z < .42); cuerpo_ = np.clip(cuerpo_, 0, 1); bl = tipo == 'blanco'; ralo = 1.45 if bl else 1.0; L = []; de, ho = comida(V, tipo); Ny, Nz = N[:, 1], N[:, 2]; una = np.ones(len(V))
    dcola = np.sqrt(((V[:, None] - cb.curva(COLA, 26)[None]) ** 2).sum(-1)); kc = dcola.argmin(1); en_cola = (dcola.min(1) < .034) & (z < -.42) & (V[:, 2] < -.400); tc = np.gradient(cb.curva(COLA, 26), axis=0)[kc]; tc = uni(tc)
    def pon(nombre, m, sep, tope, D, largo, ancho, alza, cae, cadena=None, humo=0.0, punta=1.0, tuerce=.25, oscuro=1.0):
        i = cb.siembra(V, N, m * (~en_cola if nombre != 'cola' else en_cola) * (1 - .9 * (ho > .5)), np.asarray(sep) * ralo, tope, semilla + len(L)); 
        if not len(i): return
        g = lambda q: (np.broadcast_to(np.asarray(q, float), (len(V),))[i]); f = dado.uniform(.72, 1.22, len(i)); Vm, Nm, T, t, cual, T1 = cb.mechones(V[i], N[i], np.asarray(D, float)[i] + dado.normal(0, .16, (len(i), 3)), g(largo) * f, g(ancho) * dado.uniform(.8, 1.2, len(i)), np.clip(g(alza) + dado.uniform(-.13, .13, len(i)), .04, .97), g(cae), tuerce, semilla=semilla + len(L))
        w = dado.uniform(.80, 1.24, len(i))[cual]; c = col[i][cual] * oscuro; hu = np.clip(g(humo) * dado.uniform(.6, 1.35, len(i)), 0, 1)[cual]; c = c * (w * (.62 + .50 * sua(0, .45, t) + (punta - 1) * sua(.5, 1, t)))[:, None]; c = capa(c, C['sombra'], hu * sua(.30, .72, t)); mat = np.stack([.72 + .1 * t, 0 * t, .10 + .10 * t + .72 * hu * sua(.35, .85, t), 0 * t], 1)
        Hb, Wb = cb.pesos_de(V[i], tr.V, tr.H, tr.W, 3); H, W = Hb[cual], Wb[cual]; pr = tr.parte[_cerca(tr.V, V[i])][cual]
        if cadena is not None:
            q = np.array([E[f'pelo_{n}_1'] for n in CADENA])[cadena[i]][cual]; s = .85 * sua(.08, 1, t); u = sua(.45, 1, t); W2 = W[:, :2] / W[:, :2].sum(1, keepdims=True); H = np.stack([H[:, 0], H[:, 1], q, q + 1], 1); W = np.stack([W2[:, 0] * (1 - s), W2[:, 1] * (1 - s), s * (1 - u), s * u], 1); H = np.where(W > 0, H, 0)
        L.append(cb.Trozo(Vm, Nm, T, np.clip(c, 0, 1), mat, H, W, pr, 0, .15 * t, T2=T1, nombre='pelo'))
    v = lambda a, b, c: np.stack([np.broadcast_to(np.asarray(q, float), (len(V),)) for q in (a, b, c)], 1); arriba = sua(.10, .75, Ny); lado_ = np.where(V[:, 0] > 0, 3, 4); s = 1.0
    mel = cuerpo_ * sua(.075, .13, z) * sua(.585, .640, y) * (hz < -.018); cad = np.where(arriba > .55, np.where(z > .30, 2, 0), lado_); largo = .118 + .050 * np.exp(-((z - .17) / .085) ** 2); largo = largo * (.78 + .32 * arriba)
    pon('melena', mel * (1 - .8 * (X < .016)), .033, 125, v(sg * .20, mez(-.62, .10, arriba), -1), largo * (1.0 if not bl else .72), .036, .34 + .30 * arriba, .10, cad, .95 * np.clip(.35 + .9 * arriba + .5 * sua(.30, .12, z), 0, 1) * (1 if not bl else .55), .9)
    cre = cuerpo_ * sua(.026, .010, X) * sua(-.40, -.34, z) * sua(.45, .40, z) * (Ny > .3); lc = np.interp(z, [-.40, -.20, .0, .10, .17, .30, .42], [.055, .070, .105, .150, .185, .150, .105]); pon('cresta', cre, .027, 34, v(0 * z, .55, -1), lc * (1.0 if not bl else .62), .030, np.interp(z, [-.40, 0, .17, .42], [.40, .58, .74, .62]), .04, np.where(z > .30, 2, np.where(z > .06, 0, 1)), 1.0 if not bl else .5, .9)
    pon('pechera', cuerpo_ * sua(.245, .285, z) * sua(.690, .650, y) * sua(.45, .49, y) * sua(-.05, .35, Nz), .037, 34, v(sg * .10, -1, -.22), .110 * (1 if not bl else .7), .034, .30, .22, np.full(len(V), 5), .25, 1.05)
    pon('hombro', cuerpo_ * sua(.050, .070, X) * sua(.02, .06, z) * sua(.31, .28, z) * sua(.52, .56, y) * sua(.66, .62, y), .046, 34, v(sg * .1, -.80, -.62), .066, .032, .20, .10, None, .15 + .5 * de, 1.1)
    pon('flanco', cuerpo_ * sua(.05, .02, z) * sua(-.36, -.30, z) * sua(.60, .64, y) * sua(.80, .77, y) * sua(.03, .05, X) * (1 - sua(-.13, -.09, z) * sua(.765, .745, y)), .052, 22, v(sg * .05, -.32, -1), .056, .030, .16, .06, None, .25 + .6 * de, 1.1)
    pon('barriga', cuerpo_ * sua(-.21, -.17, z) * sua(.24, .20, z) * sua(-.25, -.6, Ny) * (y < .66) * (y > .43) * (X < .062), .044, 24, v(0 * z, -.55, -.85), .070, .030, .48, .20, None, 0, 1.12)
    dr = np.linalg.norm(np.stack([X, y, z], 1) - (J['rad'] + v3(.004, .02, -.04)), axis=1); pon('codo', sua(.055, .030, dr) * sua(-.2, -.6, Nz), .026, 12, v(sg * .1, -.65, -.75), .068, .028, .30, .15, None, .2, 1.1)
    pon('nalga', cuerpo_ * sua(-.33, -.37, z) * sua(.46, .50, y) * sua(.72, .69, y) * sua(-.05, -.5, Nz), .036, 30, v(sg * .18, -1, -.55), .088, .034, .30, .16, None, .25, 1.12)
    pon('muslo', cuerpo_ * sua(-.20, -.24, z) * sua(.50, .54, y) * sua(.70, .66, y) * sua(.055, .075, X), .050, 18, v(sg * .08, -.85, -.55), .058, .030, .17, .08, None, .1, 1.1)
    pon('mejilla', (z > .40) * sua(-.050, -.030, hz) * sua(.045, .025, hz) * sua(.040, .025, h[:, 1]) * sua(.034, .044, np.abs(h[:, 0])) * (y > .69), .024, 26, v(sg * .75, -.40, -.80), .078 * (1 if not bl else .75), .028, .44, .10, None, .15, 1.15)
    pon('cola', una * (z < -.41), .030, 46, tc + N * .15, .084 * np.interp(kc, [0, 8, 20, 25], [.7, 1.1, 1.05, .75]) * (1 if not bl else .6), .030, .26, .10, None, np.interp(kc, [0, 14, 25], [.15, .35, .95]), 1.0)
    return L
def _cerca(A, B): from scipy.spatial import cKDTree; return cKDTree(A).query(B)[1]

# ------------------------------------------------------------------ todo junto
def partes_de(E, H, W):
    d = {}
    for i, n in enumerate(E.n): d[i] = 1 if n.startswith(('cuello_2', 'cabeza', 'quijada', 'oreja', 'pelo_nuca')) else (0 if n[-1] == '1' else (2 if 'l' in n[6:8] else 4) + (0 if n[-1] == '2' else 1)) if n.startswith('pata_d') else (6 if 'l' in n[6:8] else 8) + (0 if n[-1] == '1' else 1) if n.startswith('pata_t') else (3 if n.endswith('l') else 5) if n.startswith('dedos') else 0
    m = np.array([d[i] for i in range(len(E))]); return m[H[np.arange(len(H)), W.argmax(1)]]
QUITA = {1: (0, .55, 1), 2: (.4, -1, .2), 3: (0, -1, 0), 4: (-.4, -1, .2), 5: (0, -1, 0), 6: (.4, -1, .1), 7: (0, -1, -.5), 8: (-.4, -1, .1), 9: (0, -1, -.5)}      # hacia dónde estaba lo que falta
def cuerpo_de(E, tipo, grupo, h=.0038, puntos=2650):
    fl = 1.0 if tipo == 'blanco' else 0.0; b = barro(*CUERPO, f=fl); V, N, T = b.cocer(h); hon = cb.hondura(V, N, T); col, mat = pintar(V, N, hon, tipo); hc = a_cab(V); reja = sua(-.17, -.10, V[:, 2]) * sua(.24, .16, V[:, 2]) * sua(.47, .52, V[:, 1]) * sua(.785, .750, V[:, 1])
    fino = 1 + 1.0 * sua(-.03, .03, hc[:, 2]) * sua(-.10, -.07, hc[:, 1]) * (V[:, 2] > .42) + .40 * sua(.10, .05, V[:, 1]) + .22 * sua(.42, .34, V[:, 1]) + .30 * reja; X, Nn, F, D = cb.pareja(V, N, T, puntos, fino, dict(col=cb.lineal(col), mat=mat)); X = X.copy(); quien = [n for n in E.n if not n.startswith(('quijada', 'oreja', 'tela', 'pelo'))]; H, W = cb.pesos_por_dentro(E, b.d, X, F, quien, h=.009, blando=.50, base=.004)
    cu = cb.Trozo(X, Nn, F, cb.srgb(D['col']), D['mat'], H, W, partes_de(E, H, W), grupo, nombre='cuerpo'); pe = cb.juntar(pelaje(E, V, N, col, cu, tipo)); pe.grupo[:] = grupo; pe.nombre = 'pelo'; cb.separa_partes(cu); return cu, pe
def ojo_vivo(E, n=12):
    """El ojo que le queda: una almendra encendida que baja hacia el hocico, con la pupila y los párpados negros en relieve (en pantalla es un punto y medio de ámbar)."""
    w = np.arange(n) * 2 * math.pi / n; co, se = np.cos(w), np.sin(w); borde = np.stack([.0225 * co, np.where(se > 0, .0056, .0152) * np.sign(se) * np.abs(se) ** np.where(se > 0, .9, 1.3)], 1); G = gr(21); giro = np.array([[math.cos(G), math.sin(G)], [-math.sin(G), math.cos(G)]])
    fondo = lambda q, z=0.0: np.concatenate([q @ giro, (.0207 + z - .5 * (q[:, :1] ** 2 / .028 + q[:, 1:] ** 2 / .020))], 1); ar = se[:, None] > 0; pu = np.stack([.0044 * co - .0015, np.minimum(.0058 * se - .0012, .0050)], 1); lid = borde * np.where(ar, [[1.18, 1]], [[1.18, 1.30]]) + np.where(ar, [[0, .0062]], 0) * np.abs(se)[:, None] ** .5; fin = borde * np.where(ar, [[1.42, 1]], [[1.42, 1.70]]) + np.where(ar, [[0, .0170]], 0) * np.abs(se)[:, None] ** .5
    A = [np.array([[0, 0, .0207]]), fondo(pu), fondo(pu), fondo(borde), fondo(borde, .0002), fondo(lid, np.where(ar, .0066, .0026)), fondo(fin, -.0085)]; V = np.concatenate(A); o = np.cumsum([0] + [len(q) for q in A]); T = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)]
    for a_, b_ in ((2, 3), (4, 5), (5, 6)): T += [t for k in range(n) for t in ((o[a_] + k, o[b_] + k, o[b_] + (k + 1) % n), (o[a_] + k, o[b_] + (k + 1) % n, o[a_] + (k + 1) % n))]
    T = np.array(T, np.int32); neg, am, bo = hexa('#120a06'), hexa('#ffb23c'), hexa('#b45a14'); c = np.concatenate([np.tile(q, (m, 1)) for q, m in ((neg, 1 + n), (am, n), (bo, n), (C['labio'] * .7, n), (C['labio'] * 1.1, n), (C['labio'], n))]); em = np.concatenate([np.full(m, float(q)) for q, m in ((0, 1 + n), (.86, n), (.62, n), (0, 3 * n))]); asp = np.where(np.arange(len(V)) < o[4], .12, .45)
    Q = cab(OJO + V @ MARCO_OJO); Nn = cb.normales_malla(Q, T); Q, Nn, T = cb.espejar(Q, Nn, T); return cb.Trozo(Q, Nn, T, c, np.stack([asp, 0 * em, 0 * em, em], 1), *cb.pegado(len(Q), E['cabeza']), parte=1, nombre='ojo')
def malla(tipos=('gris', 'blanco'), alfa=True):
    E = esqueleto(); L = []; P2 = {}
    for g, tp in enumerate(tipos, 1): cu, pe = cuerpo_de(E, tp, g); P2[g] = [cu, pe]
    com = []; V, N, T = barro(trufa).cocer(.002); X, Nn, F, _ = cb.pareja(V, N, T, 60); com.append(cb.Trozo(X, Nn, F, C['trufa'], (.24, 0, 0, 0), *cb.pegado(len(X), E['cabeza']), parte=1, nombre='trufa'))
    # el ojo vivo y el ciego: el vivo es más grande de lo que debería, porque en pantalla es un punto y medio
    V, N, T = cb.esfera(6, 10); u_ = uni(V); ang = np.degrees(np.arccos(np.clip(u_[:, 2], -1, 1))); c = capa(np.tile(C['ciego'], (len(V), 1)), hexa('#7f8a8c'), sua(28, 10, ang) * .8)
    com.append(cb.Trozo(cab(OJO + V * R_OJO @ MARCO_OJO), (u_ @ MARCO_OJO) @ Rc, T, c, (.12, 0, 0, 0), *cb.pegado(len(V), E['cabeza']), parte=1, nombre='ojo')); com.append(ojo_vivo(E))
    # quijada, encías, lengua y dientes
    V, N, T = barro(quijada).cocer(.003); hq = a_cab(V); arr = N @ (Rc.T @ (rx(ABRE) @ v3(0, 1, 0))); c = np.tile(PAL['gris']['claro'] * .62, (len(V), 1)); c = capa(c, C['labio'], sua(.0, .5, arr)); c = capa(c, C['encia'], sua(.55, .85, arr)); c = capa(c, C['sangre'], .75 * sua(.17, .24, hq[:, 2]) * sua(-.2, .3, arr)); X, Nn, F, D = cb.pareja(V, N, T, 170, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); com.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), (.42, 0, .05, 0), *cb.pegado(len(X), E['quijada']), parte=1, nombre='quijada'))
    o = v3(0, QUIJ[1], QUIJ[2]); aq = lambda p: cab(o + (v3(p) - o) @ rx(ABRE).T); red = [[aq((-w, al + .003, z)), aq((0, al, z)), aq((w, al + .003, z))] for w, al, z in ((.012, -.028, .085), (.0150, -.022, .120), (.0150, -.018, .160), (.0140, -.016, .200), (.0110, -.018, .228), (.0050, -.021, .242))]; V, N, T, uv, la = cb.lamina(red, 2, 6, .006, .5, (0, 1, 0)); w = sua(.45, .8, uv[:, 1]); com.append(cb.Trozo(V, N, T, hexa('#8c4247'), (.28, 0, .3, 0), np.tile([[E['quijada_lengua_1'], E['quijada_lengua_2'], 0, 0]], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1), parte=1, nombre='lengua'))
    D = []
    for sg in (1, -1):
        D += [(cb.cono(cab((sg * .0180, -.0125, .2400)), cab((sg * .0200, -.0440, .2440), ), .0070, 4), 'cabeza'), (cb.cono(aq((sg * .0140, -.0270, .2360)), aq((sg * .0165, .0030, .2420)), .0062, 4), 'quijada')]
        for i, (zz, lar) in enumerate(((.208, .011), (.186, .013), (.162, .017), (.136, .014))): D.append((cb.cono(cab((sg * (.0215 + .0024 * i), -.0140, zz)), cab((sg * (.0225 + .0024 * i), -.0150 - lar, zz - .002)), .0066, 3), 'cabeza')); D.append((cb.cono(aq((sg * (.0160 + .0036 * i), -.0300, zz + .004)), aq((sg * (.0170 + .0036 * i), -.0300 + lar * .9, zz + .002)), .0062, 3), 'quijada'))
    for x in (-.0085, 0, .0085): D.append((cb.cono(cab((x, -.0110, .2600)), cab((x, -.0230, .2620)), .0050, 3), 'cabeza')); D.append((cb.cono(aq((x, -.0290, .2520)), aq((x, -.0180, .2540)), .0046, 3), 'quijada'))
    for (V, N, T), hu in D: com.append(cb.Trozo(V, N, T, C['diente'], (.32, 0, .1, .012), *cb.pegado(len(V), E[hu]), parte=1, nombre='dientes'))
    for g, tp in enumerate(tipos, 1):
        for (V, N, T, uv, la), l in zip(orejas(4, 5), 'lr'): v_ = uv[:, 1]; bo = np.minimum(uv[:, 0], 1 - uv[:, 0]) * 2; c = capa(np.tile(PAL[tp]['base'] * (.62 if tp == 'gris' else .85), (len(V), 1)), C['sombra'], sua(.45, 1, v_) * (1 if tp == 'gris' else .55)); c = np.where(la[:, None] > .5, C['oreja'] * (.55 + .5 * bo)[:, None], c); w = sua(.35, .75, v_); P2[g].append(cb.Trozo(V, N, T, c, (.7, 0, .28, 0), np.tile([[E[f'oreja_{l}_1'], E[f'oreja_{l}_2'], 0, 0]], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1), parte=1, grupo=g, nombre='oreja'))
    b0 = P2[1][0]
    for i in range(7):      # la reja del costado comido
        c_ = costilla(i); r_ = np.interp(np.linspace(0, 1, 7), [0, .5, 1], [.0085, .0080, .0060]); V = []; T = []
        for j in range(7): F_ = eje(c_[min(j + 1, 6)] - c_[max(j - 1, 0)], (-1, 0, 0)); V += [c_[j] + (F_[0] * math.cos(a) * 1.15 + F_[1] * math.sin(a) * .8) * r_[j] for a in np.arange(4) * math.pi / 2]
        for j in range(6): T += [q_ for a in range(4) for q_ in ((j * 4 + a, j * 4 + (a + 1) % 4, j * 4 + 4 + (a + 1) % 4), (j * 4 + a, j * 4 + 4 + (a + 1) % 4, j * 4 + 4 + a))]
        V = np.array(V); T = np.array(T, np.int32); q_ = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (q_ * (V[T].mean(1) - np.repeat((c_[:-1] + c_[1:]) / 2, 8, 0))).sum() > 0 else T[:, ::-1].copy(); u_ = np.repeat(np.linspace(0, 1, 7), 4); P2[1].append(cb.Trozo(V, cb.normales_malla(V, T), T, capa(np.tile(PAL['gris']['hueso'], (len(V), 1)), C['sangre'], np.maximum(sua(.25, 0, u_), sua(.75, 1, u_)) * .8), (.5, 0, .05, 0), *cb.pesos_de(V, b0.V, b0.H, b0.W), 0, 1, nombre='costilla'))
    ex = lanza(E) + cresta_alfa(E, *P2[1][:2]) if alfa else []
    for g in P2:
        q = P2[g] + com
        for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q], .010, .26)): p.ao = ao if p not in com or g == 1 else p.ao
    if ex:
        q = ex + P2[1]
        for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q], .010, .22)): p.ao = ao if p in ex else p.ao
    ta = []
    for g in P2:
        for pa, hacia in QUITA.items(): ta += cb.tapa(P2[g][0], pa, hacia, grupo=g)
    for p in P2: P2[p][1].ao = np.clip(P2[p][1].ao * 1.15, 0, 1)
    return E, [p for g in P2 for p in P2[g]] + com + ex + ta
def lanza(E):
    """La lanza rota que el alfa lleva clavada: asta de fresno astillada, la virola, un trapo que fue bandera y la herida alrededor."""
    P0, D0 = LANZA; F = eje(D0); L = []; fr = hexa('#6b5138'); an = np.arange(6) * math.pi / 3; filas = [(-.05, .0125), (.10, .0120), (.24, .0122), (.38, .0118), (.455, .0112)]; V = []; K = []
    for i, (t, r) in enumerate(filas): V += [P0 + D0 * (t + (.035 * ((j * 7) % 5) / 4 if i == 4 else 0)) + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r + v3(0, 0, .010 * math.sin(t * 9)) for j, a in enumerate(an)]; K += [fr * (.75 + .1 * ((j + i) % 3)) if i < 4 else hexa('#b79a70') for j in range(6)]
    V.append(P0 + D0 * .425); K.append(hexa('#c6ab80')); T = []
    for i in range(4):
        for j in range(6): a, b = i * 6 + j, i * 6 + (j + 1) % 6; T += [(a, b, b + 6), (a, b + 6, a + 6)]
    T += [(24 + j, 24 + (j + 1) % 6, 30) for j in range(6)]; V = np.array(V); T = np.array(T, np.int32); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    if (q[:48] * (V[T[:48]].mean(1) - P0 - D0 * ((V[T[:48]].mean(1) - P0) @ D0)[:, None])).sum() < 0: T = T[:, ::-1].copy()
    L.append(cb.Trozo(V, cb.normales_malla(V, T), T, np.clip(np.array(K), 0, 1), (.7, 0, .05, 0), *cb.pegado(len(V), E['lomo_3']), parte=11, grupo=3, nombre='lanza'))
    for t, r, c, m in ((.265, .0165, '#6d5a3a', (.45, .7, 0, 0)), (.300, .0160, '#5e1a17', (.85, 0, .1, 0)), (.012, .0250, '#3a0d0c', (.25, 0, .1, 0))): V, N, T = cb.anillo(P0 + D0 * t, D0, r * .8, r * .8, .022 if t > .1 else .030, r * .28, 6); L.append(cb.Trozo(V, N, T, hexa(c), m, *cb.pegado(len(V), E['lomo_3']), parte=11, grupo=3, nombre='virola'))
    a = P0 + D0 * .30; red = [[a + v3(-.020 + .02 * u, 0, .012 - .03 * u) * (1 - .2 * w) + v3(.012 * math.sin(w * 5 + u * 3), -.13 * w * (1 - .28 * ((u * 7) % 2) * (w > .9)), -.030 * w) for u in (0, .5, 1, 1.5, 2)] for w in (0, .33, .66, 1)]; V, N, T, uv, la = cb.lamina(red, 5, 5, .003, .6, (1, 0, 0)); w = uv[:, 1]; L.append(cb.Trozo(V, N, T, hexa('#6b1f1a') * (1 - .35 * w)[:, None], (.9, 0, .3, 0), np.tile([[E['lomo_3'], E['tela_lanza_1'], E['tela_lanza_2'], 0]], (len(V), 1)), np.stack([1 - sua(0, .3, w), sua(0, .3, w) * (1 - sua(.4, .9, w)), sua(0, .3, w) * sua(.4, .9, w), 0 * w], 1), 11, 3, .6, nombre='trapo')); return L
def cresta_alfa(E, cu, pe):
    """El alfa: la cresta más alta y más negra, del cráneo a la grupa."""
    zz = np.linspace(.40, -.34, 30); y = np.interp(zz, [-.40, -.33, -.21, -.09, .05, .17, .25, .32, .40], [.742, .764, .784, .782, .778, .800, .808, .820, .846]); d = np.random.default_rng(4); P = np.stack([d.uniform(-.014, .014, 30), y, zz], 1); N = np.tile([0, 1.0, 0], (30, 1)); lar = np.interp(zz, [-.34, 0, .16, .40], [.09, .17, .27, .16]) * d.uniform(.8, 1.2, 30); V, Nm, T, t, cual, T1 = cb.mechones(P, N, np.tile([0, .3, -1.0], (30, 1)) + d.normal(0, .12, (30, 3)), lar, .038, np.interp(zz, [-.34, .16, .40], [.45, .76, .60]), .02, .3, semilla=9); c = capa(np.tile(PAL['gris']['lomo'], (len(V), 1)), C['sombra'], sua(.15, .6, t)); H, W = cb.pesos_de(P, cu.V, cu.H, cu.W); q = np.where(zz > .30, E['pelo_nuca_1'], np.where(zz > .06, E['pelo_cruz_1'], E['pelo_lomo_1']))[cual]; s = .85 * sua(.08, 1, t); u = sua(.45, 1, t); H, W = H[cual], W[cual]; W2 = W[:, :2] / W[:, :2].sum(1, keepdims=True); return [cb.Trozo(V, Nm, T, c, np.stack([.75 + 0 * t, 0 * t, .15 + .65 * sua(.3, .9, t), 0 * t], 1), np.stack([H[:, 0], H[:, 1], q, q + 1], 1), np.stack([W2[:, 0] * (1 - s), W2[:, 1] * (1 - s), s * (1 - u), s * u], 1), np.where(zz > .36, 1, 0)[cual], 3, .15 * t, T2=T1, nombre='pelo')]
VARIANTES = dict(lobo_gris=[1], lobo_blanco=[2], lobo_alfa=[1, 3])

# ------------------------------------------------------------------ cómo se mueve
def bicho(E):
    P = []
    for l in 'lr':
        m = (lambda p: v3(p)) if l == 'l' else (lambda p: v3(p) * [-1, 1, 1]); P.append(ma.Pata(E, 'd' + l, [f'pata_d{l}_{i}' for i in (1, 2, 3, 4)] + [f'dedos_d{l}'], True, m(J['pun']))); P.append(ma.Pata(E, 't' + l, [f'pata_t{l}_{i}' for i in (1, 2, 3, 4)], False, m(J['ptr'])))
    return ma.Bicho(E, P, ['raiz', 'lomo_1', 'lomo_2', 'lomo_3', 'lomo_4'], ['cuello_1', 'cuello_2'], 'cabeza', 'quijada', [f'cola_{i}' for i in range(1, 6)], dict(l=('oreja_l_1', 'oreja_l_2'), r=('oreja_r_1', 'oreja_r_2')), None, ('quijada_lengua_1', 'quijada_lengua_2'), None, 18.0, paradas=True)
o = ma.onda; PI2 = 2 * math.pi
def resuella(p, t, hz=1.6, k=1.0):
    """Respira por la boca, corto y ronco: el costillar se abre y la quijada tiembla."""
    a = math.sin(PI2 * hz * t); p['boca'] = max(0, p.get('boca', 6) + 2.0 * k * a); p['lengua'] = 1.0; p['lengua_b'] = p.get('lengua_b', 4) + 4 * k * math.sin(PI2 * hz * t - 1); p['y'] = p.get('y', 0) + .0030 * k * a; p['cabeza_p'] = p.get('cabeza_p', 0) - 1.2 * k * a; p['arco'] = p.get('arco', 0) + .8 * k * a; return p
def paso(f):
    """El paso de lobo: cuatro tiempos, la cabeza baja y las paletillas subiendo de a una."""
    return dict(x=.010 * o(f, .40), y=-.024 + .004 * o(f, .20, 2), cabeceo=1.4 * o(f, .32, 2), guinada=2.6 * o(f, .52), lado=7.5 * o(f, .12), alabeo=-2.6 * o(f, .33), tuerce=-5 * o(f, .20), arco=3 + 1.5 * o(f, .10, 2),
        cuello=-25 + 4 * o(f, .06, 2), cabeza_p=11 - 2.4 * o(f, .10, 2), cabeza_y=3 * o(f, .30), cabeza_r=2 * o(f, .30), estable=.85, boca=6 + 2 * o(f, .2, 2), lengua=1, lengua_b=5 + 4 * o(f, .3, 2), oreja=-14 + 4 * o(f, .34, 2), cola=-6 + 2 * o(f, .3, 2), cola_y=8 * o(f, .28))
def trote(f):
    return dict(y=-.030 - .020 * o(f, .20, 2), cabeceo=1.0 * o(f, .32, 2), guinada=1.8 * o(f, .55), lado=5 * o(f, .05), alabeo=1.4 * o(f, .22), tuerce=2.8 * o(f, .05), arco=3 + 3 * o(f, .02, 2), cuello=-27 - 2.6 * o(f, .16, 2), cabeza_p=10 + 2 * o(f, .20, 2), estable=.9, boca=9 + 3 * o(f, .3, 2), lengua=1, lengua_b=8 + 9 * o(f, .42, 2), oreja=-20 + 5 * o(f, .33, 2), cola=2 + 6 * o(f, .3, 2), cola_y=9 * o(f, .15))
def medio_galope(f):
    """El medio galope con que persigue: tres tiempos y un vuelo corto. Se hamaca: sube de adelante cuando empuja atrás, y baja cuando lo recibe la mano que manda."""
    return dict(y=-.038 + .026 * o(f, .93) + .008 * o(f, .45, 2), z=.014 * o(f, .50), cabeceo=1.0 - 6.4 * o(f, .10), arco=4 + 13 * o(f, .93) + 2 * o(f, .4, 2), alabeo=2.2 * o(f, .32), guinada=3.0 * o(f, .10), lado=4.5 * o(f, .05), tuerce=2.5 * o(f, .2),
        cuello=-28 + 8 * o(f, .16), cabeza_p=11 - 5 * o(f, .16), estable=.86, boca=13 + 4 * o(f, .4), lengua=1, lengua_b=8 + 10 * o(f, .75), oreja=-34 + 7 * o(f, .62), cola=8 + 13 * o(f, .30), cola_y=6 * o(f, .1), cola_r=5 * o(f, .3))
def galope(f):
    """El galope tendido: el lomo se dobla y se suelta como un arco, con las cuatro patas en el aire dos veces."""
    return dict(y=-.046 + .034 * o(f, .92) + .014 * o(f, .42, 2), z=.022 * o(f, .50), cabeceo=1.0 - 7.6 * o(f, .22), arco=4 + 31 * o(f, .905) + 4 * o(f, .90, 2), alabeo=2.6 * o(f, .30), guinada=2.4 * o(f, .10), lado=4 * o(f, .05),
        cuello=-36 + 12 * o(f, .28), cabeza_p=15 - 7 * o(f, .28), estable=.84, boca=18 + 6 * o(f, .4), lengua=1, lengua_b=10 + 14 * o(f, .75), oreja=-46 + 7 * o(f, .62), cola=14 + 22 * o(f, .30), cola_y=6 * o(f, .1))
def acecho(f):
    """Al acecho: la barriga casi al pasto, la cabeza por debajo del lomo, cada pie se posa sin ruido."""
    p = paso(f); p.update(y=-.158 + .005 * o(f, .20, 2), cabeceo=4 + .8 * o(f, .32, 2), arco=8, lado=9 * o(f, .12), tuerce=-7 * o(f, .20), alabeo=-3.4 * o(f, .33), cuello=-47 + 2.4 * o(f, .06, 2), cabeza_p=15 - 1.2 * o(f, .10, 2), cabeza_y=2 * o(f, .30), estable=.92, boca=3 + 1.4 * o(f, .3, 3), oreja=-38 + 3 * o(f, .3, 2), cola=-20, cola_y=5 * o(f, .28)); return p
MARCHAS = dict(
    caminar=ma.Marcha(.967, .98, dict(tl=0, dl=.24, tr=.5, dr=.74), dict(d=.63, t=.64), dict(d=.085, t=.066), dict(d=-.004, t=.016), dict(d=.030, t=.022), dict(d=(64, 50), t=(42, 44)), paso),
    trotar=ma.Marcha(.567, 1.10, dict(dl=0, tr=.0, dr=.5, tl=.5), dict(d=.42, t=.43), dict(d=.125, t=.100), dict(d=.0, t=.026), dict(d=.046, t=.036), dict(d=(92, 62), t=(56, 52)), trote, None, .63),
    correr=ma.Marcha(.533, 1.20, dict(tr=0, tl=.17, dr=.24, dl=.47), dict(d=.36, t=.36), dict(d=.150, t=.120), dict(d=.020, t=.050), dict(d=.050, t=.036), dict(d=(96, 66), t=(62, 54)), medio_galope, dict(d=(28, 20), t=(34, 24)), .45),
    galopar=ma.Marcha(.467, 1.98, dict(tl=0, tr=.085, dr=.46, dl=.56), dict(d=.215, t=.225), dict(d=.180, t=.150), dict(d=.045, t=.070), dict(d=.056, t=.040), dict(d=(104, 72), t=(70, 60)), galope, dict(d=(30, 22), t=(36, 26)), .40),
    acechar=ma.Marcha(1.40, .58, dict(tl=0, dl=.24, tr=.5, dr=.74), dict(d=.70, t=.70), dict(d=.090, t=.060), dict(d=.045, t=.045), dict(d=.022, t=.014), dict(d=(66, 50), t=(36, 40)), acecho))
PIE = dict(y=-.022, cuello=-16, cabeza_p=9, estable=.82, boca=5, lengua=1, lengua_b=4, oreja=-8, cola=-6, arco=2, dl_z=.030, dr_z=-.022, tl_z=-.030, tr_z=.026)      # plantado, con el peso repartido
def quieto(f):
    t = f * 4.0; S = ma.suave; a = S(.10, .18, f) - S(.34, .44, f); b = S(.52, .60, f) - S(.80, .90, f); q = PI2 * f; p = dict(PIE); p.update(x=.010 * math.sin(q), alabeo=1.4 * math.sin(q), tuerce=1.6 * math.sin(q + .6), cuello=-16 - 7 * a + 8 * b, cuello_y=15 * a - 14 * b, cabeza_y=11 * a - 12 * b, cabeza_p=9 + 5 * a - 5 * b, cabeza_r=-5 * a + 4 * b, oreja=-8 + 10 * b - 9 * a, oreja_l=-20 * math.exp(-((t - 1.55) / .06) ** 2), oreja_r=-24 * math.exp(-((t - 3.1) / .06) ** 2), cola_y=6 * math.sin(q + 1), lado=3 * a - 3 * b, boca=5 + 5 * a); return resuella(p, t)
def husmea(t):
    """Levanta la nariz, corta el aire en tres sorbos, pela los dientes y chasquea la quijada."""
    S = ma.suave; a = S(.05, .55, t) * (1 - S(1.55, 2.0, t)); b = S(1.70, 1.92, t) * (1 - S(2.2, 2.6, t)); so = sum(math.exp(-((t - c) / .07) ** 2) for c in (.62, .86, 1.10)); ch = math.exp(-((t - 2.02) / .05) ** 2); p = dict(PIE); p.update(y=-.022 + .014 * a - .018 * b, cabeceo=-3 * a + 2 * b, cuello=-16 + 34 * a - 13 * b, cabeza_p=9 - 24 * a - 5 * so * a + 6 * b, cuello_y=10 * math.sin(2.6 * t) * a, cabeza_y=8 * math.sin(2.6 * t + .5) * a, oreja=-8 + 18 * a - 30 * b, boca=5 * (1 - a) + 1 + 24 * b * (1 - ch) , lengua_b=4, cola=-6 + 5 * a, arco=2 + 5 * b, estable=.7); return p
def desgarra(f):
    """Sobre el muerto (1 celda adelante): agachado de adelante y con una mano encima para que no se le vaya. Cierra, tironea a sacudones, arranca, mastica y levanta la cabeza a mirar a los dos lados antes de volver."""
    t = f * 2.4; S = ma.suave; g = lambda a, b, c, d: S(a, b, t) - S(c, d, t); ti, al, mi, ma_ = g(.14, .40, .92, 1.04), g(1.00, 1.24, 2.02, 2.34), g(1.34, 1.60, 1.98, 2.20), g(1.08, 1.16, 1.52, 1.66); ra = math.exp(-((t - 1.00) / .075) ** 2); sa = math.sin(PI2 * 3.3 * (t - .22)) * g(.24, .38, .88, .98); ab = 1 - S(.02, .13, t) + S(2.14, 2.36, t); lo = S(1.34, 1.58, t) - 2 * S(1.72, 1.88, t) + S(1.98, 2.18, t)
    return dict(x=.012 * sa, y=-.150 - .022 * ti + .045 * al, z=-.105 - .060 * ti + .030 * al, cabeceo=13 - 4 * ti - 6 * al, arco=9 + 5 * ti - 5 * al, guinada=2.5 * sa, alabeo=3 * sa, lado=6 * sa, tuerce=-4 * sa, estable=.80, cuello=-70 + 20 * ti + 10 * ra + 40 * al + 14 * mi, cuello_y=9 * sa + 20 * lo, cabeza_p=38 - 15 * ti - 10 * ra - 20 * al - 10 * mi, cabeza_y=15 * sa + 16 * lo, cabeza_r=-20 * sa + 9 * ra - 6 * lo,
        boca=2 + 32 * ab + (7 + 7 * math.sin(PI2 * 3.1 * t)) * ma_, lengua=0, lengua_b=0, oreja=-38 + 62 * mi, oreja_l=-16 * math.exp(-((t - 1.80) / .05) ** 2), cola=-16 + 6 * ti, cola_y=8 * math.sin(PI2 * 2 * f), dl_x=.010, dl_y=.125, dl_z=.120, dl_c=-6, dr_x=-.035, dr_z=-.015, tl_x=.030, tl_z=.055, tr_x=-.030, tr_z=-.045)
def pose_echado(B):
    """Echado en el pasto con la cabeza encima de las manos."""
    p = dict(cabeceo=-7, arco=12, estable=.95, cuello=-80, cabeza_p=-4, boca=0, lengua=0, oreja=-6, cola=86, cola_y=74, tl_z=.235, tr_z=.235, tl_x=.050, tr_x=-.050, tl_l=-74, tr_l=-74, tl_lw=1, tr_lw=1, tl_p=22, tr_p=22, tl_o=26, tr_o=26, tl_g=14, tr_g=-14, dl_z=.30, dr_z=.27, dl_l=-72, dr_l=-72, dl_lw=1, dr_lw=1, dl_p=-62, dr_p=-62); return B.pon(p, 'pata_tl_1', y=.172, z=-.27)
def clips(B):
    S = ma.suave; H = lambda *a, **k: ma.hornear(B, *a, **k); L = []; q0 = quieto(0); BLANDO = dict(oreja=(6, .45), cola=(4.5, .45), cola_y=(3.5, .4))
    L.append(H('quieto', 4.0, quieto, True, fps=12)); L.append(H('quieto_2', 2.6, husmea, fps=20, ev=dict(huele=.60, chasquea=2.02)))
    al = dict(y=-.075, z=-.020, cabeceo=3, arco=9, cuello=-34, cabeza_p=13, boca=11, oreja=-46, cola=8, cuello_y=0, cabeza_y=0, estable=.9)      # te vio: se clava, después baja la cabeza y pela los dientes
    L.append(H('alerta', .8, ma.Gesto(.8, [(0, dict(q0)), (.09, dict(y=.010, cuello=14, cabeza_p=-4, boca=2, oreja=26, cola=12, arco=0)), (.30, dict(y=.006, cuello=10, cabeza_p=0, oreja=24, boca=2)), (.56, al), (.8, dict(al, boca=13, cuello=-36))], [('dl', .36, .52, .02, .055, .03), ('dr', .42, .58, -.02, .030, .03)], q0), peso=BLANDO))
    def aullar(t):
        a = S(.05, .60, t) * (1 - S(2.05, 2.6, t)); c = S(.42, .68, t) * (1 - S(1.90, 2.15, t)); p = dict(PIE); v = math.sin(PI2 * 5.2 * t) * c; p.update(y=-.022 - .012 * a, cabeceo=-9 * a, arco=2 - 6 * a, cuello=-16 + 62 * a + .8 * v, cabeza_p=9 - 66 * a + 1.2 * v, estable=.6, boca=5 * (1 - c) + 17 * c + 1.5 * v, lengua_b=4 - 10 * c, oreja=-8 - 34 * a, cola=-6 - 4 * a, z=-.018 * a, cabeza_r=2 * math.sin(2.1 * t) * a, cuello_y=5 * math.sin(1.7 * t) * c); return p
    L.append(H('aullar', 2.6, aullar, fps=18, ev=dict(aullido=.55)))
    # morder: se encoge, sale de un tirón con el cuello estirado, cierra y arranca
    mor = [(0, dict(q0)), (.12, dict(z=-.095, y=-.115, cabeceo=2, arco=15, cuello=-6, cabeza_p=12, boca=12, oreja=-40, cola=10, estable=.6, cuello_y=0, cabeza_y=0)), (.21, dict(z=.120, y=.000, cabeceo=-3, arco=-6, cuello=-16, cabeza_p=-14, boca=44, oreja=-52, cola=20)), (.28, dict(z=.265, y=-.040, cabeceo=4, arco=-10, cuello=-28, cabeza_p=4, boca=34)), (.31, dict(z=.270, y=-.050, boca=2, cabeza_p=14, cabeza_y=0, cabeza_r=0)), (.38, dict(cabeza_y=24, cabeza_r=-22, cuello_y=10, z=.225)), (.46, dict(cabeza_y=-28, cabeza_r=22, cuello_y=-13, z=.165, y=-.075, arco=8, cuello=-36)), (.54, dict(cabeza_y=14, cabeza_r=-10, cuello_y=5, z=.105, boca=7)), (.733, dict(q0, cabeza_r=0))]
    L.append(H('atacar_1', .733, ma.Gesto(.733, mor, [('dl', .13, .25, .01, .215, .055), ('dr', .14, .27, -.01, .185, .060), ('tl', .24, .36, 0, .06, .03), ('dl', .44, .56, 0, .06, .035), ('dr', .50, .63, 0, PIE['dr_z'], .035), ('tl', .52, .64, 0, PIE['tl_z'], .02), ('dl', .60, .72, 0, PIE['dl_z'], .02)], q0), ev=dict(golpe=.28), peso=dict(oreja=(6, .45), cola=(4.5, .45))))
    # zarpazo girando: se carga sobre la grupa, el cuerpo entero da el latigazo y la mano cruza
    zar = [(0, dict(q0, sx=0, sy=0, sz=0, w=0)), (.18, dict(y=-.060, z=-.050, cabeceo=-7, arco=8, guinada=-17, lado=-16, alabeo=-8, tuerce=10, cuello=-4, cuello_y=26, cabeza_y=12, cabeza_p=4, boca=14, oreja=-38, w=1, sx=-.10, sy=.24, sz=-.02, dr_t=40, dr_c=62)), (.31, dict(y=-.020, z=.030, cabeceo=-17, guinada=-10, lado=-10, alabeo=-10, tuerce=12, cuello=-10, boca=30, sx=-.17, sy=.44, sz=.14, dr_t=30, dr_c=46, cuello_y=16)), (.42, dict(y=-.030, z=.135, cabeceo=-6, arco=-4, guinada=17, lado=17, alabeo=9, tuerce=-13, cuello=-24, cuello_y=-6, cabeza_y=-6, boca=36, sx=.07, sy=.25, sz=.35, dr_t=6, dr_c=6)), (.52, dict(y=-.075, z=.110, cabeceo=5, guinada=31, lado=22, alabeo=7, tuerce=-9, cuello=-34, cuello_y=-20, cabeza_y=-12, boca=16, sx=.17, sy=.06, sz=.24, dr_t=0, dr_c=0, arco=8)), (.62, dict(y=-.070, guinada=26, lado=16, sx=.13, sy=.0, sz=.17, w=1, oreja=-34)), (.933, dict(q0, guinada=0, lado=q0['lado'], alabeo=q0['alabeo'], tuerce=q0['tuerce'], sx=0, sy=0, sz=0, w=0, dr_t=0, dr_c=0))]
    def cruza(p, t):
        w = p.pop('w', 0); x, y, z = p.pop('sx', 0), p.pop('sy', 0), p.pop('sz', 0); a = S(.70, .88, t); p['dr_x'] = x * (1 - a) + p.get('dr_x', 0) * a; p['dr_y'] = y + .045 * math.sin(math.pi * a); p['dr_z'] = p.get('dr_z', 0) * (1 - w) + z * w if t < .70 else z * (1 - a) + PIE['dr_z'] * a; p['dr_v'] = 1.0 if .05 < t < .58 or .70 < t < .88 else 0.0; return p
    L.append(H('atacar_2', .933, ma.Gesto(.933, zar, [('dl', .24, .36, .03, .115, .04), ('tr', .30, .46, -.03, .075, .035), ('dl', .66, .80, 0, PIE['dl_z'], .03), ('tr', .74, .90, 0, PIE['tr_z'], .025)], q0, extra=cruza), ev=dict(golpe=.42), peso=dict(oreja=(6, .45), cola=(4.5, .45))))
    # el salto: se agazapa, sale disparado con las cuatro en el aire, cae con las manos y el hocico por delante
    sal = [(0, dict(q0)), (.16, dict(y=-.190, z=-.090, cabeceo=6, arco=20, cuello=-14, cabeza_p=8, boca=8, oreja=-46, cola=16, cuello_y=0, cabeza_y=0)), (.26, dict(y=-.200, z=-.085, cabeceo=2, arco=22)), (.36, dict(y=.080, z=.040, cabeceo=-21, arco=-9, cuello=-20, cabeza_p=-6, boca=26, oreja=-56, cola=26)), (.47, dict(y=.300, z=.090, cabeceo=-6, arco=-12, cuello=-28, cabeza_p=-4, boca=40)), (.58, dict(y=.105, z=.120, cabeceo=15, arco=10, cuello=-34, cabeza_p=8, boca=36, cola=34)), (.66, dict(y=-.150, z=.070, cabeceo=8, arco=24, cuello=-26, cabeza_p=16, boca=4, cola=4)), (.76, dict(y=-.120, cabeza_y=18, cabeza_r=-14)), (.84, dict(y=-.080, cabeza_y=-16, cabeza_r=12, arco=8, cabeceo=2)), (1.067, dict(q0, cabeza_r=0))]
    def vuela(p, t):
        a = S(.27, .37, t) * (1 - S(.52, .60, t)); b = S(.33, .42, t) * (1 - S(.58, .68, t))      # las manos salen antes y caen antes
        for k in ('dl', 'dr'): e = .02 if k == 'dl' else -.02; u = max(0.0, p.get('y', 0)); p[k + '_y'] = p.get(k + '_y', 0) + a * (u + .33 - .10 * S(.44, .58, t) + .03 * (k == 'dr')); p[k + '_z'] = p.get(k + '_z', 0) * (1 - a) + a * (.40 - .08 * S(.46, .58, t) + e); p[k + '_c'] = 44 * a * (1 - S(.36, .47, t)); p[k + '_t'] = 40 * a * (1 - S(.40, .52, t)); p[k + '_v'] = 1.0 if a > .02 else 0.0
        for k in ('tl', 'tr'): u = max(0.0, p.get('y', 0)); p[k + '_y'] = p.get(k + '_y', 0) + b * (u + .19 + .05 * (k == 'tr')); p[k + '_z'] = p.get(k + '_z', 0) * (1 - b) + b * (-.38 + .58 * S(.46, .64, t)); p[k + '_t'] = 62 * b * (1 - S(.50, .63, t)); p[k + '_v'] = 1.0 if b > .02 else 0.0
        return p
    L.append(H('salto', 1.067, ma.Gesto(1.067, sal, [('dl', .80, .92, 0, PIE['dl_z'], .02), ('dr', .86, .98, 0, PIE['dr_z'], .02)], q0, extra=vuela), ev=dict(salta=.27, golpe=.58), peso=dict(oreja=(6, .45), cola=(5, .4))))
    hf = [(0, dict(q0)), (.055, dict(z=-.075, y=-.050, cabeceo=-6, arco=13, alabeo=8, cuello=6, cuello_y=-16, cabeza_y=-18, cabeza_p=-16, cabeza_r=-16, boca=30, oreja=-50, cola=-14)), (.15, dict(z=-.090, y=-.075, cabeceo=2, alabeo=4, cuello=-22, cabeza_p=12, boca=18, oreja=-44)), (.35, dict(q0, cuello_y=q0['cuello_y'], cabeza_y=q0['cabeza_y'], cabeza_r=0))]
    L.append(H('herido_f', .35, ma.Gesto(.35, hf, [('dl', .03, .14, .01, -.050, .03), ('dr', .06, .18, -.01, -.070, .03), ('dl', .21, .32, 0, PIE['dl_z'], .015), ('dr', .24, .345, 0, PIE['dr_z'], .015)], q0)))
    hb = [(0, dict(q0)), (.055, dict(z=.060, y=-.070, cabeceo=-9, arco=-17, alabeo=-7, cuello=8, cuello_y=20, cabeza_y=22, cabeza_p=-14, boca=34, oreja=-50, cola=-40)), (.15, dict(z=.075, y=-.070, cabeceo=-6, arco=10, cuello=-12, cuello_y=30, cabeza_y=26, cabeza_p=6, boca=20, cola=-30)), (.35, dict(q0, cuello_y=q0['cuello_y'], cabeza_y=q0['cabeza_y']))]
    L.append(H('herido_b', .35, ma.Gesto(.35, hb, [('tl', .02, .14, .01, .070, .03), ('tr', .05, .18, -.01, .090, .03), ('tl', .21, .32, 0, PIE['tl_z'], .015), ('tr', .24, .345, 0, PIE['tr_z'], .015)], q0)))
    def aturdido(f):
        q = PI2 * f; p = dict(x=.034 * math.sin(q), z=.016 * math.cos(q), y=-.075 + .008 * math.cos(2 * q), alabeo=-6.5 * math.sin(q + .4), cabeceo=4 + 1.8 * math.cos(q), lado=10 * math.sin(q - .6), arco=10, cuello=-44 + 10 * math.cos(q - .5), cuello_y=19 * math.sin(q - .5), cabeza_y=9 * math.sin(q - 1.1), cabeza_p=20 + 6 * math.cos(q - 1.1), cabeza_r=20 * math.sin(q - 1.0), estable=.5, boca=14 + 3 * math.sin(2 * q), lengua=1, lengua_b=16, oreja=-24 + 8 * math.sin(2 * q), oreja_v=6 * math.sin(q), cola=-20, cola_y=9 * math.sin(q))
        for k, sg in (('dl', 1), ('dr', -1)): p[k + '_x'] = sg * .046; p[k + '_z'] = .022
        for k, sg in (('tl', 1), ('tr', -1)): p[k + '_x'] = sg * .040; p[k + '_z'] = -.014
        return p
    L.append(H('aturdido', 1.6, aturdido, True, fps=20))
    pies = lambda x: {k + '_x': x for k in ('dl', 'dr', 'tl', 'tr')}; suel = lambda v: {k + '_s': v for k in ('dl', 'dr', 'tl', 'tr')}
    fk = dict(dl_a=18, dl_b=-38, dl_gg=30, dl_dd=-8, dl_d=-7, dr_a=0, dr_b=-26, dr_gg=24, dr_dd=-8, dr_d=-8, tl_a=14, tl_b=-30, tl_gg=24, tl_dd=-8, tl_d=-7, tr_a=-8, tr_b=-16, tr_gg=16, tr_dd=-8, tr_d=-6); cae0 = dict(q0, **{k: 0 for k in fk}, **suel(0), **pies(0))
    m1 = [(0, dict(cae0)), (.10, dict(z=-.04, y=-.03, cuello=12, cabeza_p=-20, boca=30, oreja=-46)), (.28, dict(y=-.230, z=.03, x=-.03, cabeceo=13, alabeo=9, arco=10, cuello=-30, cabeza_p=18, estable=.5, **pies(.02))), (.48, dict(y=-.430, z=.07, x=-.110, cabeceo=8, alabeo=38, estable=.25, cuello=-22, cuello_y=8, **pies(.10), **suel(0))), (.64, dict(y=-.612, x=-.150, cabeceo=0, alabeo=88, estable=0, cuello_y=10, **pies(.13), **suel(1), dl_d=14, tl_d=10, dr_d=-10, tr_d=-8)), (.75, dict(y=-.590, alabeo=81, cuello_y=0, dl_d=-2, tl_d=0, boca=22)), (.88, dict(y=-.612, alabeo=86, cuello_y=5, cabeza_y=6, dl_d=-9, tl_d=-9)), (1.15, dict(cuello_y=6, dl_a=26, tl_a=22, boca=16)), (1.6, dict(fk, y=-.614, x=-.150, z=.07, alabeo=86, cuello=-18, cuello_y=6, cabeza_y=6, cabeza_p=4, boca=12, cola=-10, cola_y=-10, oreja=-20, arco=6))]
    L.append(H('morir_1', 1.6, ma.Gesto(1.6, m1, [], cae0), fps=16, peso=dict(oreja=(5, .4), cola=(4, .4))))
    fk2 = {(k[:2].replace('l', 'L').replace('r', 'l').replace('L', 'r') + k[2:]): v for k, v in fk.items()}; cae1 = dict(q0, **{k: 0 for k in fk2}, **suel(0), **pies(0))      # la otra: lo levantan del golpe y cae del lado contrario
    m2 = [(0, dict(cae1)), (.07, dict(z=-.05, y=.03, cabeceo=-14, cuello=20, cabeza_p=-26, cuello_y=-18, boca=38, oreja=-52, arco=-8)), (.20, dict(y=.040, z=-.12, x=.05, cabeceo=-20, alabeo=-26, arco=-10, estable=.4, cuello=6, **pies(-.03), **suel(.3))), (.38, dict(y=-.350, x=.13, cabeceo=-6, alabeo=-72, arco=8, estable=.1, cuello=-10, cuello_y=-6, **suel(1), dr_d=16, tr_d=14, dl_d=-6, tl_d=-6)), (.48, dict(y=-.610, x=.16, cabeceo=0, alabeo=-90, estable=0, cuello_y=8)), (.58, dict(y=-.570, alabeo=-78, cuello_y=0, dr_d=4, tr_d=2, boca=24)), (.72, dict(y=-.612, alabeo=-86, cuello_y=-3, cabeza_y=-5, cola_y=30, dr_d=-9, tr_d=-9)), (.95, dict(dr_a=26, tr_a=20)), (1.4, dict(fk2, y=-.614, x=.16, z=-.12, alabeo=-86, cuello=-16, cuello_y=-3, cabeza_y=-5, cabeza_p=2, boca=14, cola=-8, cola_y=34, oreja=-22, arco=5))]
    L.append(H('morir_2', 1.4, ma.Gesto(1.4, m2, [], cae1), fps=16, peso=dict(oreja=(5, .4), cola=(4, .4))))
    for n, M in MARCHAS.items(): L.append(H(n, M.dur, M, True, zancada=M.largo, ev=M.pisadas(round(M.dur * 30) / 30)))
    # lo que hace cuando nadie lo mira: come del muerto y se echa. Y cómo sale de cada cosa: siempre la cabeza primero
    L.append(H('desgarrar', 2.4, desgarra, True, fps=24, ev=dict(muerde=.12, arranca=1.0, mastica=1.16, mira=1.5))); d0 = dict(desgarra(0), boca=6); le = dict(q0, y=-.012, cabeceo=-3, cuello=10, cabeza_p=0, estable=.85, boca=4, lengua=0, oreja=26, cola=6, cuello_y=0, cabeza_y=0, cabeza_r=0, arco=0, dl_y=0, dl_c=0)
    L.append(H('desgarrar_sale', .45, ma.Gesto(.45, [(0, d0), (.11, dict(cuello=-6, cabeza_p=-6, boca=2, oreja=30, cuello_y=0, cabeza_y=0)), (.15, dict(dl_y=d0['dl_y'])), (.30, dict(y=-.030, z=-.01, cabeceo=-4, cuello=14, arco=-2, dl_y=0)), (.45, le)], [('dl', .15, .31, 0, PIE['dl_z'], .05), ('dr', .24, .38, 0, PIE['dr_z'], .03), ('tl', .18, .34, 0, PIE['tl_z'], .03), ('tr', .28, .42, 0, PIE['tr_z'], .03)], d0), peso=dict(oreja=(7, .5)), ev=dict(alza=.10)))
    ech = pose_echado(B)
    def echado(f):
        t = f * 4.0; q = PI2 * f; a = S(.42, .47, f) - S(.72, .80, f); tic = lambda c: math.exp(-((t - c) / .055) ** 2); p = dict(ech); p.update(y=ech['y'] + .0045 * math.sin(2 * q), arco=ech['arco'] + 1.6 * math.sin(2 * q), oreja=-6 + 26 * a, oreja_l=-26 * tic(.72) - 20 * tic(.90), oreja_r=-26 * tic(2.95) + 8 * a, oreja_v=9 * a, cabeza_y=ech.get('cabeza_y', 0) + 2.5 * a, cola_y=ech['cola_y'] + 9 * math.exp(-((t - 3.45) / .16) ** 2)); return p
    L.append(H('echado', 4.0, echado, True, fps=12))
    def alza(t):
        w = dict(d=S(.05, .32, t), t=S(.14, .54, t), c=S(0, .20, t), o=S(.06, .52, t)); d = {}
        for k in set(ech) | set(q0):
            u = w['d'] if k[:3] in ('dl_', 'dr_') else w['t'] if k[:3] in ('tl_', 'tr_') else w['c'] if k in ('cuello', 'cabeza_p', 'cabeza_y', 'cuello_y', 'oreja', 'boca') else w['o']; d[k] = ech[k] if k in ech and k[2:] == '_l' else ech.get(k, 0.0) + (q0.get(k, 0.0) - ech.get(k, 0.0)) * u
        m = math.sin(math.pi * w['o']); d['cabeceo'] -= 13 * m; d['cuello'] += 12 * math.sin(math.pi * S(.05, .55, t)); d['oreja'] = d.get('oreja', 0) + 22 * math.sin(math.pi * S(0, .5, t))
        for k, a_, b_ in (('dl', .05, .22), ('dr', .12, .32), ('tl', .16, .40), ('tr', .28, .54)): d[k + '_y'] = d.get(k + '_y', 0) + .030 * math.sin(math.pi * S(a_, b_, t))
        return d
    L.append(H('levantarse', .6, alza))
    return L
# ------------------------------------------------------------------ la ficha para el juego
ALTO = 1.02
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2)
    return dict(id='lobo_sombrio', talla=1.0, alto=round(ALTO, 3), peso=1.1, nota='Un lobo que la sombra se está comiendo. Un ojo ciego (el izquierdo) y el otro encendido.', cortes=True, notaCortes='cortar 2, 4, 6 u 8 (la pata de arriba) se lleva también 3, 5, 7 o 9',
        variantes=[dict(n='lobo_gris', grupos=[1], peso=6), dict(n='lobo_blanco', grupos=[2], peso=3, talla=.97, nota='casi blanco, flaquísimo'), dict(n='lobo_alfa', grupos=[1, 3], peso=0, talla=1.18, nota='el alfa: para campeones y únicos')], eligeVariante='al azar por peso; el alfa solo si es campeón o único',
        cadenas=[dict(huesos=[f'cola_{i}' for i in range(1, 6)], rigidez=70, peso=.7, viento=.10, freno=.45), *[dict(huesos=[f'pelo_{n}_1', f'pelo_{n}_2'], rigidez=r, peso=.5, viento=w, freno=.4) for n, r, w in (('cruz', 190, .5), ('lomo', 260, .35), ('nuca', 180, .5), ('ml', 110, .4), ('mr', 110, .4), ('pecho', 75, .5))], dict(huesos=['tela_lanza_1', 'tela_lanza_2'], rigidez=12, peso=.5, viento=1.0, freno=.35, grupo=[3])],
        luces=[], ojo=dict(hueso='cabeza', lugar=[round(float(x), 4) for x in cab(OJO * [-1, 1, 1] + MIRA * [-1, 1, 1] * R_OJO) - J['cabeza']], color=[1.0, .55, .14], alcance=.5, nota='el ojo vivo: si sobra, una luz chica o un destello'), humo=dict(huesos=['pelo_cruz_2', 'pelo_nuca_2', 'pelo_lomo_2', 'cola_5'], color=[.02, .02, .03], nota='de las puntas negras de la melena sale humo negro que se queda atrás al correr'),
        acciones=dict(quieto=ac('quieto', .22), espera=[ac('quieto_2', .20, cada=[8, 18], nota='corta el aire en tres sorbos, pela los dientes y chasquea la quijada (eventos huele y chasquea)'), ac('alerta', .12, cada=[14, 30], nota='para las orejas y clava la vista')], desgarrar=ac('desgarrar', .25, sale='desgarrar_sale', nota='bucle de 2,4 s sobre un muerto a 1 celda delante de su centro, con la mano izquierda encima (eventos muerde, arranca, mastica y mira)'), desgarrar_sale=ac('desgarrar_sale', .08), echado=ac('echado', .30, sale='levantarse', nota='bucle de 4 s, la cabeza sobre las manos'), levantarse=ac('levantarse', .10), alerta=ac('alerta', .08), aullar=ac('aullar', .18, nota='al verte de lejos o cuando cae el alfa: aullido en 0,55 s'), acechar=ac('acechar', .25, nota='rodea al héroe mientras espera su turno'), atacar=[ac('atacar_1', .07, nota='muerde y arranca'), ac('atacar_2', .08, nota='zarpazo girando')], salto=ac('salto', .08, nota='embestida: despega en 0,27 s y cae en 0,58 s'), herido=dict(frente=ac('herido_f', .05), espalda=ac('herido_b', .05)), aturdido=ac('aturdido', .12), morir=[ac('morir_1', .08, queda=True), ac('morir_2', .08, queda=True)]),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=3.0), dict(clip='trotar', zancada=z('trotar'), natural=v('trotar'), suelta=True), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=3.0, hasta=6.6, nota='medio galope: es el de perseguir'), dict(clip='galopar', zancada=z('galopar'), natural=v('galopar'), desde=6.6), dict(clip='acechar', zancada=z('acechar'), natural=v('acechar'), suelta=True)], mezclaMarchas=.16)
def exportar():
    E, L = malla(); B = bicho(E); K = clips(B); d = ficha(E, {k['n']: k for k in K}); g_ = lambda p: int(p.grupo[0]); piel = [p for p in L if p.nombre != 'pelo' and p.parte[0] < 100]
    for g in (1, 2): cb.liviana_de([p for p in piel if g_(p) == g and p.nombre in ('cuerpo', 'oreja', 'costilla')], 2250, dict(oreja=1.6, costilla=.5))
    cb.liviana_de([p for p in piel if g_(p) == 0], 330, dict(dientes=.25, lengua=.5)); cb.liviana_de([p for p in piel if g_(p) == 3], 90); P = cb.juntar(L); cb.escribir_c3d(cb.SALIDA + '/lobo_sombrio.c3d', 'lobo_sombrio', ALTO, P, E, K, extra=dict(cadenas=d['cadenas'], variantesDe=d['variantes'], peso=d['peso'])); cb.escribir_ficha('lobo_sombrio', d)
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; a = sys.argv[2] if len(sys.argv) > 2 else 'cuerpo'; luz = sys.argv[3] if len(sys.argv) > 3 else 'taller'
    if q == 'ver':
        fl = 1.0 if 'flaco' in sys.argv else 0.0; L = []; GRIS = dict(cuerpo=(.42, .42, .44), trufa=(.08, .08, .09), quijada=(.36, .35, .36))
        for n, f in dict(cuerpo=CUERPO, trufa=(trufa,), quijada=(quijada,)).items():
            caja = ((-.16, .62, .34), (.16, 1.06, .84)) if a == 'cabeza' and n == 'cuerpo' else None; V, N, T = barro(*f, f=fl).cocer(.0025 if a == 'cabeza' else .005, caja); L.append(cb.Trozo(V, N, T, GRIS[n], (.35 if n == 'trufa' else .75, 0, 0, 0), *cb.pegado(len(V), 0)))
        for V, N, T, _, _ in orejas(16, 24): L.append(cb.Trozo(V, N, T, (.36, .35, .36), (.7, 0, 0, 0), *cb.pegado(len(V), 0)))
        for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .006 if a == 'cabeza' else .012)): p.ao = ao
        P = cb.juntar(L)
        if a == 'cabeza': I = [cb.foto(P, az, el, 1600, (760, 560), (0, .82, .60), 2, luz, piso=False) for az, el in ((90, 2), (0, 4), (38, 14), (20, 38))]
        else: I = [cb.foto(P, az, el, 480, (860, 600), (0, .48, .02), 2, luz) for az, el in ((90, 4), (0, 6), (40, 20), (215, 30))]
        cb.guardar(cb.pegar(I, 2), cb.TMP + f'/lobo_{a}.png')
    if q == 'pinta':
        import pickle; E, L = malla(); pickle.dump((E, L), open(cb.TMP + '/lobo_malla.pkl', 'wb')); P = cb.juntar(L); r = {}
        for p in L: k = (int(p.grupo[0]), p.nombre); r[k] = r.get(k, 0) + len(p.T)
        print(len(P.V), 'puntos', len(P.T), 'triángulos', len(E), 'huesos', r); I = []
        for g in ([1], [2], [1, 3]): I += [cb.foto(P, az, el, 480, (820, 580), (0, .50, .02), 2, luz, grupos=g) for az, el in ((60, 14), (-60, 24))]
        cb.guardar(cb.pegar(I, 2), cb.TMP + '/lobo_pinta.png'); n = cb.negro(P); cb.guardar(cb.pegar([cb.foto(n, az, el, 260, (420, 300), (0, .50, .02), 1, 'silueta', piso=False, grupos=[1]) for az, el in ((90, 5), (90, 30), (45, 30), (0, 30), (180, 30), (225, 30))], 3), cb.TMP + '/lobo_silueta.png')
        cb.guardar(cb.pegar([cb.foto(P, az, el, 1500, (760, 560), (0, .80, .60), 2, luz, piso=False, grupos=[1]) for az, el in ((60, 10), (-50, 16), (0, 10), (20, 38))], 2), cb.TMP + '/lobo_cara.png')
    if q == 'exportar': exportar()
    if q == 'clips':
        import pickle; ruta = cb.TMP + '/lobo_malla.pkl'
        if 'nueva' in sys.argv or not __import__('os').path.exists(ruta): E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
        E, L = pickle.load(open(ruta, 'rb')); P = cb.juntar(L); B = bicho(E); K = {k['n']: k for k in clips(B)}; cuales = [n for n in a.split(',') if n in K] or list(K); az = float(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4] != 'nueva' else 60; G = [1]
        for n in cuales:
            k = K[n]; M = MARCHAS.get(n); m = len(k['q']) - 1
            if M: R = ma.patinan(E, k, {p: (f'dedos_{p}' if p[0] == 'd' else f'pata_{p}_4', v3(B.P[p].p[0], 0, B.P[p].p[2])) for p in B.P}, {p: ((M.fases[p] - M.desde) % 1, M.apoyo[p[0]] * .72) for p in B.P}, M.largo); print(n, 'resbala (mm por cuadro)', {a_: round(float(b_), 1) for a_, b_ in R.items()})
            nc = 10 if k['bucle'] else 15; c = [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)]; cb.guardar(cb.tira(P, E, k, c, az=90 if M else az, el=6 if M else 16, ppm=190, tam=(300, 235), centro=(0, .46, .02), col=5, grupos=G), cb.TMP + f'/l_{n}.png')
        for n in cuales:
            m = min(ma.hondura_piso(E, P, K[n], 2, G))
            if m[0] < -.008: print('  se hunde', n, f'{m[0] * 1000:.0f} mm', m[1])
        print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
