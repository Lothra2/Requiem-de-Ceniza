"""El necrófago: el que come en las fosas. Un hombre que se olvidó de andar parado: piel de cera sobre el hueso, el espinazo en sierra, brazos demasiado largos con manos de excavar,
el vientre hinchado que cuelga, la cara sin labios con la boca llena de tierra y la sangre hasta el pecho, las orejas comidas y los ojos chicos que devuelven la luz.
    $PY necrofago.py ver [cabeza|cuerpo] [taller|noche] [joven] | pinta | clips <nombres|todos> <luz> <lado> [nueva] | exportar
Está esculpido como anda, en cuatro patas, pero los huesos llevan los nombres del maniquí de los humanos. Grupos: 1 el adulto, 2 lo de la hembra (el pelo largo y el sudario roto), 3 el joven.
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa

# ------------------------------------------------------------------ las coyunturas (metros, lado izquierdo)
J = {k: np.array(v, float) for k, v in dict(
    pelvis=(0, .612, -.312), spine_01=(0, .690, -.225), spine_02=(0, .768, -.100), spine_03=(0, .795, .045), neck_01=(0, .765, .178), Head=(0, .712, .280),
    cla=(.030, .775, .120), hum=(.162, .700, .135), rad=(.350, .588, -.045), man=(.272, .112, .190), ded=(.268, .036, .278), pun=(.266, .012, .420),
    fem=(.092, .588, -.318), tib=(.212, .430, -.078), tob=(.170, .138, -.405), bol=(.176, .034, -.300), dpi=(.178, .014, -.200)).items()}
INCLINA = gr(12); KC = 1.22; Rc = rx(-INCLINA)
def en_cabeza(b): return b.entra(Rc, J['Head'], KC)
def cab(p): return J['Head'] + np.asarray(p, float) * KC @ Rc
def a_cab(V): return (np.asarray(V, float) - J['Head']) @ Rc.T / KC
OJO = v3(.0300, .0400, .1130); R_OJO = .0096; MIRA = uni(v3(.18, .10, 1)); MARCO_OJO = eje(MIRA)
LOMO = np.array([(.655, -.372), (.712, -.312), (.778, -.232), (.842, -.140), (.880, -.030), (.880, .070), (.850, .150), (.805, .215)], float)      # la línea del espinazo (y, z), de la rabadilla a la nuca
def lomo(u): q = cb.curva([(0, y, z) for y, z in LOMO], 60); return np.stack([np.interp(u, np.linspace(0, 1, 60), q[:, k]) for k in range(3)], -1)

# ------------------------------------------------------------------ el barro (j: 0 el adulto, 1 el joven: menos panza, más cabeza, más hueso)
def tronco(b, j=0.0):
    k = 1 - .14 * j
    b.huevo((0, .735, .050), (.150 * k, .118, .150), rx(gr(8)), k=.05, n='torax'); b.huevo((0, .780, -.045), (.122 * k, .085, .125), k=.05, n='torax'); b.huevo((0, .700, .150), (.118 * k, .084, .066), k=.045, n='torax')
    b.hueso((0, .765, -.115), (0, .645, -.290), .068, .074, k=.055, n='cintura'); b.huevo((0, .612, -.330), (.112 * k, .074, .074), rx(gr(-30)), k=.045, n='pelvis'); b.huevo((.068, .648, -.326), (.026, .052, .040), rx(gr(-30)), k=.030, par=True, n='cadera'); b.huevo((.054, .562, -.366), (.046, .052, .044), k=.034, par=True, n='nalga')
    # el vientre de los muertos: un saco que cuelga hacia adelante y a un lado, con la piel tirante desde la reja, los ijares hundidos y lo que se tragó empujando desde adentro
    pz, s = 1 - .40 * j, .050 * j; P = lambda x, y, z: (x * pz, y + s, z * pz - .060 * (1 - pz)); b.huevo(P(0, .604, -.120), (.114 * pz, .088 * pz, .150 * pz), rx(gr(-15)), k=.080, n='panza'); b.hueso(P(-.022, .566, -.150), P(.020, .528, -.030), .074 * pz, .088 * pz, k=.060, n='panza'); b.lonja(P(-.050, .490, -.100), P(.050, .480, -.004), .056 * pz, .050 * pz, (.15, 1, .1), .78, k=.045, n='panza')
    for x, y, z, r in ((-.050, .528, .008, .044), (.072, .556, -.072, .045), (.018, .468, -.086, .041), (-.048, .486, -.074, .039), (.046, .502, .028, .038)): b.huevo(P(x, y, z), (r * pz, r * pz, r * 1.1 * pz), k=.024, n='panza')      # (los bultos)
    b.huevo((.118 * (1 - .1 * j), .578 + .02 * j, -.215), (.036, .046, .052), k=.050, op='-', par=True, n='ijar'); b.huevo(P(.008, .470, .046), (.012, .011, .010), k=.016, n='ombligo')
    for q in ([(.036, .640, .004), (.060, .588, .030), (.052, .530, .056)], [(.070, .640, -.036), (.104, .584, -.026), (.104, .524, -.010)], [(.092, .636, -.090), (.122, .576, -.100), (.112, .512, -.090)]): b.tubo([P(*p) for p in q], (0, 0), op='surco', am=.0120 * pz, k=.0170, par=True, n='pliegue')
    b.tubo([P(*p) for p in ((-.112, .520, -.110), (-.092, .490, -.010), (-.030, .474, .052), (.040, .476, .056), (.098, .492, -.006), (.112, .520, -.100))], (0, 0), op='surco', am=.0110 * pz, k=.0150, n='pliegue')      # el delantal
    for q in ([(.060, .585, .030), (.092, .545, -.020), (.098, .520, -.075), (.078, .500, -.110)], [(.030, .500, .052), (.060, .468, .010), (.070, .462, -.040)]): b.tubo([P(*p) for p in q], (0, 0), op='surco', am=-.0034, k=.0062, par=True, n='vena')
    d = np.random.default_rng(6)
    for i, u in enumerate(np.linspace(.03, .965, 15)): p = lomo(u); q = uni(lomo(min(1, u + .02)) - lomo(max(0, u - .02))); no = uni(np.cross(q, (1, 0, 0))); no = no if no[1] > 0 else -no; al = (.012 + .021 * math.sin(math.pi * min(1, u * 1.05)) ** 1.2 + .004 * j) * d.uniform(.72, 1.2); b.hueso(p - no * .020, p + no * al - q * .012, .0200, .0060, k=.020, n='vertebra'); u < .72 and b.huevo(p + v3(.024, -.006, 0), (.0095, .0080, .0100), k=.014, par=True, n='vertebra')      # la sierra del espinazo, con la piel tirante encima
    b.huevo((0, .722, -.150), (.104 * k, .066, .120), rx(gr(-32)), k=.06, n='dorsal'); b.lonja((.010, .836, .160), (.112, .790, .080), .040, .036, uni(v3(.3, .9, .2)), .50, k=.030, par=True, n='trapecio'); b.lonja((.034, .672, .176), (.132, .706, .128), .034, .030, uni(v3(.1, -.5, .8)), .50, k=.026, par=True, n='pectoral')
    for i in range(6):   # las costillas: nacen del espinazo y bajan al pecho. Seis y gruesas: a tamaño de juego cada una son dos puntos
        z = -.070 + .041 * i; c = .150 * k * (1 - .10 * abs(i - 2.5) / 2.5); y0 = float(np.interp(z, [-.14, -.03, .07, .15], [.838, .872, .872, .842])); b.tubo([(.034, y0 - .018, z + .004), (c * .80, y0 - .064, z - .004), (c * 1.02, .735, z + .006), (c * .92, .674 - .004 * i, z + .032), (.048, .634 + .004 * i, z + .060)], (0, 0), op='surco', am=-(.0110 + .002 * j), k=.0135, par=True, n='costilla')
    b.tubo([(.030, .640, -.062), (.085 * k, .668, -.078), (.122 * k, .706, -.096), (.112 * k, .760, -.112)], (0, 0), op='surco', am=.0085, k=.020, par=True, n='costilla')      # donde se acaba la reja
    b.hueso((0, .640, .190), (0, .628, .060), 0, 0, k=.014, op='surco', am=.006, n='pecho')
    b.lonja((.064, .846, -.036), (.122, .782, .096), .052, .044, uni(v3(.55, .83, .05)), .40, k=.022, par=True, n='paletilla'); b.tubo([(.048, .870, -.064), (.088, .858, .006), (.142, .790, .108)], (.0125, .0125, .0140), k=.020, par=True, n='paletilla')      # las paletillas, como alas arrancadas
    b.tubo([(.018, .748, .200), (.080, .770, .178), (.140, .738, .150)], (.0110, .0105, .0120), k=.016, par=True, n='clavicula')
def cuello(b, j=0.0):
    b.hueso((0, .775, .130), cab((0, .005, .010)), .064, .050, k=.045, n='cuello'); b.tubo([(.040, .805, .140), (.044, .775, .215), cab((.044, .020, .010))], (.022, .019, .015), k=.022, par=True, n='cuello'); b.tubo([(.014, .690, .185), (.024, .688, .240), cab((.038, -.018, .020))], (.0140, .0130, .0110), k=.014, par=True, n='cuello'); b.hueso((0, .680, .200), cab((0, -.040, .040)), .020, .018, k=.016, n='garguero')
def cabeza(b, j=0.0):
    """Cráneo pelado con la piel pegada, cuencas hondas, la nariz podrida, y de la nariz para abajo, nada más que dientes."""
    en_cabeza(b); mo = MARCO_OJO; g = 1 + .10 * j
    b.huevo((0, .052, .040), (.070 * g, .068 * g, .090 * g), k=.02, n='craneo'); b.huevo((0, .056, .088), (.060, .044, .044), k=.03, n='craneo'); b.lonja((0, .042, .102), (0, -.006, .110), .052, .042, (0, 0, 1), .78, k=.026, n='cara')
    b.tubo([(.002, .0540, .1330), (.022, .0600, .1330), (.043, .0540, .1160), (.057, .0380, .0920)], (.0105, .0115, .0105, .0090), k=.012, par=True, n='ceja'); b.tubo([(.022, .0020, .1300), (.043, .0080, .1170), (.060, .0170, .0840), (.066, .0220, .0480)], (.0125, .0145, .0105, .0070), k=.022, par=True, n='pomulo')
    b.huevo((.069, .046, .058), (.012, .024, .030), k=.022, op='-', par=True, n='sien'); b.huevo((.056, -.024, .078), (.018, .020, .028), k=.022, op='-', par=True, n='mejilla')      # sienes y mejillas chupadas
    b.huevo(OJO + v3(0, 0, .006), (.0215, .0180, .0190), k=.010, op='-', par=True, n='orbita'); b.huevo((0, .0180, .1460), (.0080, .0120, .0140), k=.006, op='-', n='nariz'); b.huevo((.0065, .0100, .1440), (.0062, .0074, .0120), k=.004, op='-', par=True, n='nariz'); b.hueso((0, .0440, .1370), (0, .0270, .1440), .0070, .0050, k=.009, n='tabique')
    b.perfil([(-.0360, .1100, .0560, .0830, .0330, 2.4, 2.2), (-.0280, .1225, .0480, .0830, .0385, 2.4, 2.2), (-.0100, .1240, .0480, .0830, .0415, 2.3, 2.2), (.0100, .1220, .0500, .0830, .0420, 2.2, 2.2)], (0, 0, 0), np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]], float), k=.012, n='maxilar'); b.huevo((0, -.052, .074), (.0290, .0270, .0360), k=.006, op='-', n='boca')      # el arco de arriba, prognato
    for q in ([(.030, .100, .080), (.044, .078, .098), (.052, .050, .100)], [(-.010, .118, .050), (-.030, .108, .070), (-.046, .090, .080)]): b.tubo(q, (0, 0), op='surco', am=.004, k=.0045, n='grieta')
    b.huevo((.072, .022, .018), (.0080, .0180, .0130), rz(gr(-10)), k=.008, par=True, n='oreja'); b.huevo((.081, .032, .024), (.0100, .0120, .0090), k=.004, op='-', par=True, n='oreja'); b.sale()
QUIJ = v3(.050, -.004, .034); ABRE = gr(24)
def en_quijada(b): b.entra(rx(ABRE).T, v3(0, QUIJ[1], QUIJ[2])); o = v3(0, QUIJ[1], QUIJ[2]); return lambda *a: v3(*a) - o
def quijada(b, j=0.0):
    """La mandíbula pelada: la rama chata, el ángulo, el borde filoso, el mentón partido y la encía con el sitio de cada diente. No le queda labio."""
    en_cabeza(b); p = en_quijada(b); b.lonja(p(.0600, .0040, .0340), p(.0590, -.0460, .0440), .0165, .0195, (1, 0, .15), .42, k=.010, par=True, n='rama'); b.lonja(p(.0580, -.0500, .0500), p(.0360, -.0650, .1020), .0180, .0165, (.88, -.10, .48), .46, k=.010, par=True, n='cuerpo'); b.lonja(p(.0360, -.0650, .1020), p(.0040, -.0700, .1235), .0165, .0180, (.45, -.10, .90), .50, k=.010, par=True, n='cuerpo')
    b.tubo([p(.0620, -.0570, .0420), p(.0500, -.0780, .0860), p(.0160, -.0880, .1230)], (.0062, .0060, .0072), k=.011, par=True, n='filo'); b.huevo(p(.0115, -.0840, .1280), (.0110, .0090, .0085), k=.007, par=True, n='menton'); b.hueso(p(0, -.0960, .1310), p(0, -.0700, .1390), 0, 0, k=.0062, op='surco', am=.0040, n='menton')
    b.tubo([p(.0690, -.0340, .0500), p(.0490, -.0600, .1000), p(.0100, -.0660, .1370)], (0, 0), op='surco', am=.0032, k=.0058, par=True, n='encia')
    for a in np.linspace(-66, 66, 9): a = gr(a); b.huevo(p(.0352 * math.sin(a), -.0560, .0835 + .0408 * math.cos(a)), (.0062, .0072, .0062), k=.005, n='alveolo')
    b.lonja(p(0, -.066, .060), p(0, -.064, .108), .040, .026, (0, 1, 0), .30, k=.012, n='piso'); b.sale(); b.sale()
def brazo(b, j=0.0):
    c, h, r, m, d = (J[q] for q in ('cla', 'hum', 'rad', 'man', 'ded')); g = 1 - .14 * j; q = m - r; w = r - h
    b.huevo(h + v3(.010, .004, -.002), (.044 * g, .043 * g, .046 * g), k=.032, par=True, n='hombro'); b.lonja((.104, .788, .090), h + v3(.050, -.022, -.030), .040, .032 * g, uni(v3(.3, .9, .2)), .62, k=.032, par=True, n='hombro')
    b.hueso(h, r, .0350 * g, .0270, k=.028, par=True, n='brazo'); b.lonja(h + w * .20 + v3(0, .010, -.012), h + w * .72 + v3(0, .008, -.006), .0360 * g, .0230, uni(v3(.4, .8, .2)), .80, k=.018, par=True, n='brazo'); b.lonja(h + w * .22 + v3(0, -.014, .012), h + w * .74 + v3(0, -.010, .010), .0330 * g, .0220, uni(v3(.4, .8, .2)), .80, k=.018, par=True, n='brazo'); b.tubo([h + w * .1 + v3(0, .022, .022), h + w * .5 + v3(0, .014, .022), h + w * .85 + v3(0, .006, .016)], (0, 0), op='surco', am=.0050, k=.011, par=True, n='brazo')
    b.huevo(r, (.0295, .0295, .0290), k=.014, par=True, n='codo'); b.hueso(r + v3(.004, .006, -.006), r + v3(.014, .022, -.030), .0170, .0095, k=.014, par=True, n='codo')      # el codo en punta, por encima del lomo
    b.hueso(r, m, .0285, .0215, k=.020, par=True, n='antebrazo'); b.lonja(r + q * .08 + v3(.006, 0, -.012), r + q * .46 + v3(.002, 0, -.008), .0390 * g, .0240, uni(v3(1, 0, .2)), .76, k=.020, par=True, n='antebrazo'); b.lonja(r + q * .06 + v3(-.010, 0, .012), r + q * .52 + v3(-.004, 0, .012), .0330 * g, .0200, uni(v3(1, 0, .2)), .76, k=.018, par=True, n='antebrazo'); b.tubo([r + q * .12 + v3(-.016, 0, .020), r + q * .5 + v3(-.008, 0, .020), m + v3(-.004, .02, .016)], (.0110, .0090, .0085), k=.009, par=True, n='tendon')
    b.huevo(m, (.0275, .0235, .0250), k=.014, par=True, n='muneca'); b.lonja(m + v3(0, -.008, .010), d + v3(0, .012, .004), .0370, .0540, uni(np.cross(d - m, (1, 0, 0))), .44, k=.016, par=True, n='palma')
    for i, (x, z, l) in enumerate(DEDOS): k0 = d + v3(x, .012, z); k1 = k0 + v3(x * .30, .030 - .006 * (i in (0, 3)), l * .42); k2 = k0 + v3(x * .55, -.002, l * .86); b.hueso(k0 + v3(0, -.004, -.024), k1, .0150, .0152, k=.008, par=True, n='dedo'); b.hueso(k1, k2, .0146, .0112, k=.004, par=True, n='dedo'); b.huevo(k0 + v3(0, .010, .0), (.0140, .0125, .0150), k=.006, par=True, n='nudillo')
    t0 = m + v3(-.030, -.030, .030); b.hueso(t0, t0 + v3(-.046, -.022, .040), .0160, .0135, k=.012, par=True, n='dedo'); b.hueso(t0 + v3(-.046, -.022, .040), t0 + v3(-.060, -.040, .078), .0135, .0105, k=.005, par=True, n='dedo')
DEDOS = ((-.043, .000, .112), (-.015, .014, .134), (.016, .012, .130), (.046, -.006, .106))      # (a lo ancho, adelanto, largo)
def pierna(b, j=0.0):
    f, t, o_, p = (J[q] for q in ('fem', 'tib', 'tob', 'bol')); g = 1 - .14 * j; q = t - f; w = o_ - t
    b.hueso(f, t, .0540 * g, .0330, k=.036, par=True, n='muslo'); b.lonja(f + v3(.016, .014, .014), f + q * .64 + v3(.006, .014, 0), .0580 * g, .0380, uni(v3(1, 0, -.5)), .70, k=.030, par=True, n='muslo'); b.lonja(f + v3(.010, -.040, -.016), f + q * .74 + v3(0, -.026, -.012), .0440 * g, .0270, uni(v3(1, 0, -.5)), .68, k=.026, par=True, n='muslo'); b.tubo([f + v3(.054, -.006, .02), f + q * .5 + v3(.044, -.006, 0), t + v3(.024, .002, -.02)], (0, 0), op='surco', am=.0055, k=.013, par=True, n='muslo'); b.tubo([f + v3(.030, .050, .010), f + q * .5 + v3(.030, .044, 0), t + v3(.010, .030, -.01)], (0, 0), op='surco', am=.0040, k=.011, par=True, n='muslo')
    b.huevo(t + v3(0, .002, .008), (.0330, .0370, .0310), k=.016, par=True, n='rodilla'); b.hueso(t, o_, .0300, .0210, k=.022, par=True, n='pierna'); b.lonja(t + w * .10 + v3(.002, -.020, -.004), t + w * .48 + v3(0, -.016, .008), .0420 * g, .0240, uni(v3(1, 0, 0)), .76, k=.022, par=True, n='pierna'); b.tubo([t + w * .46 + v3(0, -.020, .010), t + w * .78 + v3(0, -.013, -.004), o_ + v3(0, .012, -.026)], (.0150, .0115, .0130), k=.011, par=True, n='tendon')
    b.huevo(o_ + v3(0, -.002, -.002), (.0250, .0255, .0265), k=.014, par=True, n='tobillo'); b.huevo(o_ + v3(-.001, .004, -.028), (.0195, .0215, .0190), k=.012, par=True, n='talon'); b.lonja(o_ + v3(0, -.010, .010), p + v3(0, .010, 0), .0300, .0400, uni(np.cross(p - o_, (1, 0, 0))), .56, k=.016, par=True, n='pie')
    for x, z, l, r in ((-.031, .004, .092, .0170), (-.010, .010, .084, .0130), (.008, .006, .077, .0125), (.024, -.002, .067, .0118), (.038, -.012, .055, .0108)): k0 = p + v3(x, .006, z); b.hueso(k0 + v3(0, 0, -.016), k0 + v3(x * .2, .010, l * .5), r, r, k=.008, par=True, n='dedo_pie'); b.hueso(k0 + v3(x * .2, .010, l * .5), k0 + v3(x * .35, -.010, l), r, r * .86, k=.004, par=True, n='dedo_pie')
CUERPO = (tronco, cuello, brazo, pierna, cabeza)
def barro(*fs, j=0.0):
    b = Barro(); [g(b, j) for g in fs]; return b


# ------------------------------------------------------------------ el esqueleto
def esqueleto():
    E = cb.Esqueleto(); q = J; esp = lambda p: v3(p) * [-1, 1, 1]
    E.pon('pelvis', None, q['pelvis'], forma=[((-.040, .612, -.335), (.040, .612, -.335), .034), ((0, .640, -.340), (0, .650, -.275), .034)]); E.pon('spine_01', 'pelvis', q['spine_01'], forma=[((0, .700, -.215), (0, .755, -.125), .038), ((0, .570, -.150), (0, .600, -.090), .040)])
    E.pon('spine_02', 'spine_01', q['spine_02'], forma=[((0, .790, -.080), (0, .810, .020), .040), ((0, .690, -.060), (0, .700, .010), .050)]); E.pon('spine_03', 'spine_02', q['spine_03'], forma=[((0, .800, .060), (0, .780, .140), .042), ((0, .700, .060), (0, .690, .140), .060)])
    E.pon('neck_01', 'spine_03', q['neck_01'], forma=[((0, .760, .195), (0, .735, .250), .030)]); E.pon('Head', 'neck_01', q['Head'], fin=cab((0, .06, .13)), forma=[(cab((0, .04, .02)), cab((0, .04, .09)), .040)]); E.pon('quijada', 'Head', cab((0, QUIJ[1], QUIJ[2])), fin=cab((0, -.10, .10)))
    E.pon('cuelga_panza_1', 'spine_01', (0, .590, -.085), fin=(0, .470, -.050), forma=[((.0, .505, -.070), (0, .500, -.020), .040)])
    for l, m in (('l', v3), ('r', esp)):
        E.pon('clavicle_' + l, 'spine_03', m(q['cla']), forma=[(m((.085, .800, .060)), m((.120, .765, .110)), .018)]); E.pon('upperarm_' + l, 'clavicle_' + l, m(q['hum']), forma=[(m(q['hum'] + v3(.022, -.012, -.018)), m(q['rad'] + v3(-.028, .016, .028)), .014)]); E.pon('lowerarm_' + l, 'upperarm_' + l, m(q['rad']), forma=[(m(q['rad'] + v3(-.004, -.030, .014)), m(q['man'] + v3(.004, .032, -.014)), .012)])
        E.pon('hand_' + l, 'lowerarm_' + l, m(q['man']), forma=[(m(q['man'] + v3(0, -.014, .012)), m(q['ded'] + v3(0, .014, -.010)), .016)]); d = q['ded']; E.pon(f'dedos_{l}_1', 'hand_' + l, m(d + v3(0, .010, .002)), forma=[(m(d + v3(x, .020, z + .014)), m(d + v3(x * 1.2, .034, z + g_ * .36)), .010) for x, z, g_ in DEDOS]); E.pon(f'dedos_{l}_2', f'dedos_{l}_1', m(d + v3(0, .036, .056)), fin=m(q['pun']), forma=[(m(d + v3(x * 1.36, .030, z + g_ * .56)), m(d + v3(x * 1.5, .012, z + g_ * .84)), .009) for x, z, g_ in DEDOS])
    for l, m in (('l', v3), ('r', esp)):
        E.pon('thigh_' + l, 'pelvis', m(q['fem']), forma=[(m(q['fem'] + v3(.020, -.024, .040)), m(q['tib'] + v3(-.018, .024, -.036)), .024)]); E.pon('calf_' + l, 'thigh_' + l, m(q['tib']), forma=[(m(q['tib'] + v3(-.004, -.032, -.034)), m(q['tob'] + v3(.004, .034, .036)), .014)]); E.pon('foot_' + l, 'calf_' + l, m(q['tob']), forma=[(m(q['tob'] + v3(0, -.010, -.010)), m(q['bol'] + v3(0, .016, -.016)), .014)]); E.pon('ball_' + l, 'foot_' + l, m(q['bol']), fin=m(q['dpi']), forma=[(m(q['bol'] + v3(x, .008, .020)), m(q['bol'] + v3(x * 1.2, .006, .060)), .010) for x in (-.030, -.010, .010, .030)])
    for n, a in (('l', (.062, .060, .020)), ('r', (-.062, .060, .020)), ('n', (0, .070, -.040))): a = cab(a); s = np.sign(a[0]); [E.pon(f'pelo_{n}_{i + 1}', 'Head' if i == 0 else f'pelo_{n}_{i}', a + v3(s * .018 * i, -.115 * i - (.0 if i else 0), -.010 * i), fin=a + v3(s * .04, -.36, -.03)) for i in range(3)]
    for n, a, d in (('l', (.112, .610, -.262), (.030, -.115, -.006)), ('r', (-.112, .610, -.262), (-.030, -.115, -.006)), ('t', (0, .640, -.392), (0, -.110, -.045)), ('b', (0, .545, -.215), (0, -.105, -.010))): [E.pon(f'tela_{n}_{i + 1}', 'pelvis' if i == 0 else f'tela_{n}_{i}', v3(a) + v3(d) * i, fin=v3(a) + v3(d) * (i + 1)) for i in range(2)]
    return E.cerrar()

# ------------------------------------------------------------------ la pintura
C = {k: hexa(v) for k, v in dict(cera='#636148', alto='#938f6c', verde='#303b26', hondo='#1a1712', morado='#33242c', tierra='#17120f', barro='#3a2f25', sangre='#36100d', seca='#1c0908', carne='#57211b', hueso='#cbc1a5', panza='#6a5443', venas='#2d273a', encia='#3f1716', diente='#b3a274', cuenca='#0d0a0a', ojo='#c6d47c', una='#0d0b0a', pelo='#0c0b0d', lino='#7f7863', lino2='#4d4232').items()}
C2 = dict(C, cera=hexa('#71644f'), alto=hexa('#9f9174'), panza=hexa('#775d4d'), verde=hexa('#463b34'))      # el joven, todavía rosado
def capa(c, d, k): k = np.clip(k, 0, 1)[:, None]; return c * (1 - k) + np.asarray(d) * k
def pintar(V, N, hon, joven=False, gor=None):
    """Cera pálida y tirante; negro de tierra en manos y pies; de la boca al pecho, un babero de sangre vieja. Lo claro y lo oscuro van en manchas grandes."""
    Q = C2 if joven else C; X = np.abs(V[:, 0]); y, z = V[:, 1], V[:, 2]; n1, n2, n3 = ru(V, 9, 3, 1), ru(V, 26, 2, 4), ru(V, 70, 2, 7); h = a_cab(V); hx = np.abs(h[:, 0]); hy, hz = h[:, 1], h[:, 2]; ec = sua(-.050, -.020, hz) * sua(-.075, -.050, hy) * (z > .19) * (X < .13); arr = sua(-.1, .8, N[:, 1])
    c = np.tile(Q['cera'], (len(V), 1)); c = capa(c, Q['alto'], .75 * arr * (.8 + .5 * n1)); c = capa(c, Q['verde'], .62 * sua(.0, -.65, N[:, 1]) * (.8 + .6 * n1)); c = capa(c, Q['morado'], .55 * sua(.10, .45, n1 + .4 * n2) * sua(.8, .1, N[:, 1])); gor = hon if gor is None else gor; c = capa(c, Q['hondo'], .62 * np.clip(-gor * 1.5, 0, 1)); c = capa(c, Q['alto'], .50 * np.clip(gor * 1.3, 0, 1)); c = capa(c, Q['hondo'], .70 * np.clip(-hon * 1.35, 0, 1)); c = capa(c, Q['alto'] * 1.10, .60 * np.clip(hon * 1.2, 0, 1))
    reja = sua(-.13, -.09, z) * sua(.20, .15, z) * sua(.62, .66, y) * sua(.858, .835, y) * sua(.040, .062, X) * (X < .19); c = capa(c, Q['hondo'] * .8, .92 * reja * np.clip(.15 - hon * 2.2, 0, 1)); c = capa(c, Q['alto'] * 1.15, .85 * reja * np.clip(hon * 2.0 - .1, 0, 1))      # entre costilla y costilla, sombra
    # el vientre: la misma cera, más fina; abajo se le juntó la sangre (morado de muerto), arriba verdea, y las venas se le marcan
    pa = np.sqrt((V[:, 0] / .150) ** 2 + ((y - .535) / .135) ** 2 + ((z + .065) / .180) ** 2) + .16 * n1 + .07 * n2; pz = sua(1.10, .70, pa) * sua(.66, .59, y) * (X < .17); ba_ = pz * sua(.585, .480, y + .030 * n1 + .012 * n2); c = capa(c, Q['panza'], .62 * pz); c = capa(c, Q['carne'] * .85, .42 * ba_); c = capa(c, Q['morado'] * .9, .72 * ba_ * sua(-.15, .40, n1 + .5 * n2)); c = capa(c, Q['alto'], .45 * pz * np.clip(hon * 1.6, 0, 1) * sua(.46, .56, y)); c = capa(c, Q['hondo'], .75 * pz * np.clip(-hon * 1.8, 0, 1))
    ve = np.minimum(np.abs(ru(V, 15, 3, 31)), np.abs(ru(V, 27, 2, 57)) * 1.7); c = capa(c, Q['venas'], .72 * pz * sua(.050, .012, ve))
    ma2 = ru(V, (6.5, 5, 5.5), 3, 77); c = capa(c, Q['morado'], .62 * sua(.05, .28, ma2) * sua(.40, .55, y)); c = capa(c, Q['barro'], .80 * sua(-.02, .24, ru(V, (7, 7, 9), 3, 91)) * sua(.62, .72, y) * sua(.05, .60, N[:, 1]) * (1 - .8 * ec)); c = capa(c, Q['verde'], .60 * sua(.06, .30, ru(V, 5.2, 2, 83)) * sua(.35, .5, y))
    # el espinazo: donde la vértebra aprieta la piel se abrió y asoma el hueso
    d = np.sqrt(((V[:, None] - lomo(np.linspace(0, 1, 40))[None]) ** 2).sum(-1)).min(1); ca = sua(.060, .018, X + .012 * n2) * sua(.075, .040, d) * (y > .66); c = capa(c, Q['seca'] * 1.5, .88 * ca); al = sua(.014, .026, d) * sua(.030, .014, X); c = capa(c, Q['carne'], .70 * al * sua(-.2, .3, n2)); c = capa(c, Q['hueso'] * 1.06, .97 * sua(.017, .027, d) * sua(.022, .010, X) * (y > .66))
    # manos y pies de tierra, hasta el codo y la canilla, en jirones
    br = sua(.150, .215, X) * (z > -.20); ma_ = br * sua(.50, .20, y + .12 * n1 + .05 * n2); pi = (z < -.02) * (X > .10) * sua(.34, .09, y + .10 * n1 + .05 * n2); su = np.clip(ma_ + pi, 0, 1); c = capa(c, Q['barro'], .85 * su); c = capa(c, Q['tierra'], np.clip(sua(.24, .07, y + .06 * n1) * (br + pi), 0, 1) * .95); c = capa(c, hexa('#5a4a3b'), .62 * sua(.12, .08, y) * (br + pi).clip(0, 1) * np.clip(hon * 1.5, 0, 1) * arr)
    # la cabeza: más pálida, cuencas negras, manchas de viejo; el babero de sangre
    c = capa(c, Q['alto'], .55 * ec * sua(.02, .08, hy)); c = capa(c, Q['morado'], .55 * ec * sua(.15, .5, n2 + n1)); do = np.linalg.norm((np.stack([hx, hy, hz], 1) - OJO) * [1, 1.15, .7], axis=1); c = capa(c, Q['cuenca'], .97 * ec * sua(.0275, .0165, do)); c = capa(c, Q['cuenca'], .95 * ec * sua(.017, .010, np.sqrt(h[:, 0] ** 2 + ((hy - .014) * .8) ** 2)) * (hz > .115))
    bo = ec * sua(.004, -.020, hy + .008 * n2) * sua(.03, .06, hz); ba = (1 - ec) * sua(.115, .070, X + .03 * n1) * sua(.02, .10, z + .06 * n1) * sua(.35, -.25, N[:, 1]) * (y > .55); go = np.max([sua(a_, a_ * .35, np.abs(V[:, 0] - x_ - .016 * ru(V * [0, 1, 0] + [x_, 0, 0], 13, 2, 5 + i_))) * sua(b_, b_ + .05, y + .02 * n2) for i_, (x_, a_, b_) in enumerate(((-.046, .015, .505), (-.012, .024, .445), (.026, .013, .530), (.058, .017, .480)))], 0) * sua(-.06, .015, z) * sua(.66, .60, y) * (X < .12) * sua(-.45, .05, N[:, 2]); ba = np.maximum(ba, go * .78); c = capa(c, Q['sangre'], .95 * np.clip(bo + ba, 0, 1)); c = capa(c, Q['seca'], .7 * np.clip(bo + ba, 0, 1) * sua(-.1, .35, n2)); c = c * (1 + .09 * n1 + .07 * n2 + .05 * n3)[:, None]
    asp = .50 + .10 * n1 + .10 * n2 + .28 * su - .20 * np.clip(bo + ba, 0, 1) + .06 * pz - .08 * ba_; return np.clip(c, 0, 1), np.stack([np.clip(asp, .22, .95), 0 * y, .16 + .10 * pz, 0 * y], 1)

# ------------------------------------------------------------------ todo junto
def partes_de(E, H, W):
    d = {}
    for i, n in enumerate(E.n): s = 0 if n.endswith('_l') or '_l_' in n else 2; d[i] = 1 if n in ('Head', 'quijada', 'neck_01') or n.startswith('pelo') else 2 + s if n.startswith('upperarm') else 3 + s if n.startswith(('lowerarm', 'hand', 'dedos')) else 6 + s if n.startswith('thigh') else 7 + s if n.startswith(('calf', 'foot', 'ball')) else 0
    m = np.array([d[i] for i in range(len(E))]); return m[H[np.arange(len(H)), W.argmax(1)]]
QUITA = {1: (0, -.35, 1), 2: (1, -.2, 0), 3: (.1, -1, .3), 4: (-1, -.2, 0), 5: (-.1, -1, .3), 6: (.5, -.6, .6), 7: (0, -.8, -.6), 8: (-.5, -.6, .6), 9: (0, -.8, -.6)}
def cuerpo_de(E, joven, grupo, h=.0036, puntos=3860):
    j = 1.0 if joven else 0.0; b = barro(*CUERPO, j=j); V, N, T = b.cocer(h); hon = cb.hondura(V, N, T); col, mat = pintar(V, N, hon, joven, cb.hondura(V, N, T, 45)); hc = a_cab(V); X_ = np.abs(V[:, 0]); mano = sua(.105, .075, V[:, 1]) * (V[:, 2] > .16); lom = sua(.055, .030, X_) * sua(.64, .68, V[:, 1]) * (N[:, 1] > .1)
    fino = 1 + .85 * sua(-.03, .03, hc[:, 2]) * (V[:, 2] > .24) * (X_ < .12) + 1.0 * mano + .55 * sua(.07, .045, V[:, 1]) * (V[:, 2] < 0) + .50 * lom + .60 * sua(.17, .13, X_) * sua(.40, .44, V[:, 1]) * sua(.65, .61, V[:, 1]) * sua(-.27, -.22, V[:, 2]) * sua(.11, .07, V[:, 2]) + .45 * sua(-.14, -.09, V[:, 2]) * sua(.21, .16, V[:, 2]) * sua(.61, .65, V[:, 1]) * (X_ < .19) + .6 * np.exp(-(np.linalg.norm(np.stack([X_, V[:, 1], V[:, 2]], 1) - J['rad'], axis=1) / .05) ** 2); X, Nn, F, D = cb.pareja(V, N, T, puntos, fino, dict(col=cb.lineal(col), mat=mat)); X = X.copy(); quien = [n for n in E.n if not n.startswith(('quijada', 'tela', 'pelo'))]; H, W = cb.pesos_por_dentro(E, b.d, X, F, quien, h=.0085, blando=.45, base=.004)
    cu = cb.Trozo(X, Nn, F, cb.srgb(D['col']), D['mat'], H, W, partes_de(E, H, W), grupo, nombre='cuerpo'); return cb.separa_partes(cu)
def malla():
    E = esqueleto(); P2 = {1: [cuerpo_de(E, False, 1)], 3: [cuerpo_de(E, True, 3)]}; com = []; p1 = lambda V, N, T, c, m, hu, n: com.append(cb.Trozo(V, N, T, c, m, *(cb.pegado(len(V), E[hu]) if isinstance(hu, str) else hu), parte=1, nombre=n))
    # los ojos: dos cuentas al fondo de la cuenca que devuelven la luz
    V, N, T = cb.esfera(5, 8); u_ = uni(V); ang = np.degrees(np.arccos(np.clip(u_[:, 2], -1, 1)))
    for s in (1, -1):
        c = capa(np.tile(C['ojo'], (len(V), 1)), hexa('#2a2c18'), sua(50, 80, ang)); em = .30 * sua(75, 40, ang); Q, NQ, TT = cab(OJO + V * R_OJO @ MARCO_OJO), (u_ @ MARCO_OJO) @ Rc, T
        if s < 0: Q, NQ, TT = cb.espejar(Q, NQ, T)
        p1(Q, NQ, TT, c, np.stack([.15 + 0 * em, 0 * em, 0 * em, em], 1), 'Head', 'ojo')
    o = v3(0, QUIJ[1], QUIJ[2]); aq = lambda p: cab(o + (v3(p) - o) @ rx(ABRE).T)
    V, N, T = barro(quijada).cocer(.0028); hq = a_cab(V); pj = o + (hq - o) @ rx(ABRE); n2, n4 = ru(V, 30, 2, 5), ru(V, 75, 2, 9); arb = N @ (Rc.T @ (rx(ABRE) @ v3(0, 1, 0))); yl = pj[:, 1] - np.interp(pj[:, 2], [.040, .124], [-.050, -.071]); hu = sua(-.0005, -.0095, yl + .004 * n2) * sua(.25, -.05, arb)
    c = np.tile(C['carne'] * .80, (len(V), 1)); c = capa(c, C['cera'] * .85, sua(.062, .040, pj[:, 2] + .010 * n2) * sua(-.050, -.030, pj[:, 1])); c = capa(c, C['sangre'], .75 * sua(-.2, .35, n2)); c = capa(c, C['hueso'] * .66, .92 * hu); c = capa(c, C['seca'], .80 * hu * sua(-.05, .30, n4 + .5 * n2)); en = sua(.35, .75, arb); c = capa(c, C['encia'], .95 * en); X, Nn, F, D = cb.pareja(V, N, T, 262, None, dict(c=cb.lineal(np.clip(c, 0, 1)), a=np.stack([.58 - .26 * en - .10 * hu, 0 * en], 1))); a_ = D['a'][:, 0]; p1(X, Nn, F, cb.srgb(D['c']), np.stack([a_, 0 * a_, .06 + 0 * a_, 0 * a_], 1), 'quijada', 'quijada')
    # dientes largos, parejos arriba, salteados abajo
    for i, a in enumerate(np.linspace(-76, 76, 11)): a = gr(a); x, z = .0370 * math.sin(a), .0810 + .0385 * math.cos(a); la = .0215 - .004 * abs(math.sin(a)) + (.006 if i in (3, 7) else 0); p1(*cb.cono(cab((x, -.0250, z)), cab((x * .98, -.0290 - la, z + .001)), .0072, 4, .3), C['diente'] * (.82 + .3 * ((i * 7) % 5) / 5), (.3, 0, .1, 0), 'Head', 'dientes')
    for i, a in enumerate(np.linspace(-66, 66, 9)):
        if i in (2, 5): continue
        a = gr(a); x, z = .0345 * math.sin(a), .0830 + .0400 * math.cos(a); p1(*cb.cono(aq((x, -.0590, z)), aq((x, -.0360 + .004 * ((i * 3) % 4) / 4, z + .002)), .0070, 4, .3), C['diente'] * (.74 + .3 * ((i * 5) % 4) / 4), (.3, 0, .1, 0), 'quijada', 'dientes')
    # las mejillas rasgadas: dos tiras por lado que se estiran cuando abre la boca
    for s in (1, -1):
        for (a, b, a2, b2) in (((.0600, .004, .060), (.0560, -.004, .088), (.0560, -.050, .056), (.0500, -.058, .078)), ((.0540, -.006, .096), (.0480, -.010, .108), (.0440, -.062, .094), (.0360, -.066, .106))):
            a, b, a2, b2 = [v3(q) * [s, 1, 1] for q in (a, b, a2, b2)]; A0, B0, A1, B1 = cab(a), cab(b), aq(a2), aq(b2); red = [[mez(A0, A1, w) + (B0 - A0) * .5 * (1 - g), mez(A0, A1, w) * .5 + mez(B0, B1, w) * .5, mez(B0, B1, w) - (B0 - A0) * .5 * (1 - g)] for w, g in ((0, 1), (.33, .55), (.66, .5), (1, 1))]; V, N, T, uv, la = cb.lamina(red, 2, 4, .0035, .6, (s, 0, 0)); w = uv[:, 1]; p1(V, N, T, capa(np.tile(C['cera'] * .8, (len(V), 1)), C['carne'], sua(.0, .5, w) * sua(1, .5, w) * 1.6), (.35, 0, .4, 0), (np.tile([[E['Head'], E['quijada'], 0, 0]], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1)), 'tira')
    # las uñas de excavar, negras y rotas, y las de los pies
    d = np.random.default_rng(12)
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0]); q = J['ded']
        for i, (x, z, g) in enumerate(DEDOS): k2 = q + v3(x + x * .55, .010, z + g * .86); la = .050 * d.uniform(.65, 1.15); com.append(cb.Trozo(*cb.cono((k2 + v3(0, .004, -.012)) * e, (k2 + v3(x * .16, -.006, la)) * e, .0112, 4, curva_=v3(0, .008, 0)), C['una'], (.32, 0, 0, 0), *cb.pegado(9, E[f'dedos_{l}_2']), parte=3 if s > 0 else 5, nombre='una'))
        t0 = J['man'] + v3(-.090, -.070, .108); com.append(cb.Trozo(*cb.cono((t0 + v3(.004, .006, -.012)) * e, (t0 + v3(-.012, -.016, .034)) * e, .0100, 4), C['una'], (.32, 0, 0, 0), *cb.pegado(9, E[f'hand_{l}']), parte=3 if s > 0 else 5, nombre='una'))
        for x, z, g in ((-.031, .004, .092), (-.010, .010, .084), (.008, .006, .077), (.024, -.002, .067), (.038, -.012, .055)): k0 = J['bol'] + v3(x * 1.35, .002, z + g); com.append(cb.Trozo(*cb.cono((k0 + v3(0, .004, -.010)) * e, (k0 + v3(0, -.004, .020)) * e, .0088, 3), C['una'], (.32, 0, 0, 0), *cb.pegado(7, E[f'ball_{l}']), parte=7 if s > 0 else 9, nombre='una'))
    he = hembra(E, P2[1][0])
    for g in P2:
        q = P2[g] + com
        for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q], .010, .26)): p.ao = ao if p not in com or g == 1 else p.ao
    q = he + P2[1]
    for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q], .010, .22)): p.ao = ao if p in he else p.ao
    ta = [t for g in P2 for pa, hacia in QUITA.items() for t in cb.tapa(P2[g][0], pa, hacia, grupo=g)]; return E, [p for g in P2 for p in P2[g]] + com + he + ta
def hembra(E, cu):
    """Lo de la hembra: el pelo largo y mojado que le cae por la cara y el sudario con que la enterraron, roto, en la cintura."""
    L = []; d = np.random.default_rng(21); ce = v3(0, .052, .040); ra_ = v3(.0745, .0725, .0930); V = []; NN = []; T = []; H = []; W = []; K = []; T1 = []; TI = []; nf = 7
    for i in range(46):
        a = (d.uniform(-1, 1) * 2.35 if i > 5 else (.5, -.42, .72, -.66, .33, -.80)[i] + math.pi); fr = abs(((a + math.pi) % (2 * math.pi)) - math.pi) > 2.4; n = 'n' if math.cos(a) > .25 else ('l' if math.sin(a) > 0 else 'r'); e0 = d.uniform(.45, 1.25); dr = v3(math.sin(a), 0, -math.cos(a)); lg = d.uniform(.20, .40) * (.62 if fr else 1)
        P = [ce + ra_ * (dr * math.cos(e) + v3(0, math.sin(e), 0)) * 1.02 for e in np.linspace(e0, .02, 3)]; P = [cab(q) for q in P]; ult = P[-1]; af = uni((dr * v3(1, 0, 1)) @ Rc) * v3(1, 0, 1); P += [ult + v3(0, -lg * u, 0) + af * (.014 * math.sin(u * 2.2) + .012 * u) + v3(d.normal(0, .008), 0, d.normal(0, .008)) * u for u in (.22, .5, .78, 1.0)]; P = np.array(P); an_ = .026 * d.uniform(.75, 1.35) * np.array([.7, 1, 1, .95, .8, .5, .04]); tg = uni(np.gradient(P, axis=0)); fu = uni(P - cab(ce + v3(0, -.02, 0)) + v3(0, .001, 0)); fu = uni(fu - tg * (fu * tg).sum(1, keepdims=True)); la = np.cross(fu, tg); o_ = len(V) and sum(len(q) for q in V)
        Vq = np.stack([P + la * (u * an_ * .5)[:, None] + fu * (.004 + .22 * an_ * (1 - abs(u)))[:, None] for u in (-1, 0, 1)], 1).reshape(-1, 3); Nq = np.stack([uni(fu + la * .5 * u) for u in (-1, 0, 1)], 1).reshape(-1, 3); Tq = np.array([q for r in range(nf - 1) for c_ in range(2) for q in ((r * 3 + c_, r * 3 + c_ + 1, r * 3 + c_ + 4), (r * 3 + c_, r * 3 + c_ + 4, r * 3 + c_ + 3))]); f = np.repeat(np.arange(nf), 3); cae = np.clip((ult[1] - Vq[:, 1]) / .115, 0, 2.999); w = np.stack([np.clip(1 - np.abs(cae - .5 - s_), 0, 1) for s_ in range(3)], 1); w[:, 2] = np.where(cae > 2.5, 1, w[:, 2]); w[:, 0] = np.where(cae < .5, 1, w[:, 0]); r_ = np.where(f < 3, 1.0, 0.0); w = w * (1 - r_)[:, None]; k = E[f'pelo_{n}_1']
        V.append(Vq); NN.append(Nq); T.append(Tq + o_); T1.append(np.array([(0, 2, 11), (0, 11, 9), (9, 11, 19)]) + o_); H.append(np.tile([k, k + 1, k + 2, E['Head']], (len(Vq), 1))); W.append(np.concatenate([w, r_[:, None]], 1)); K.append(np.tile(C['pelo'] * d.uniform(.8, 2.6), (len(Vq), 1))); TI.append(f / (nf - 1))
    V, NN, T, T1, H, W, K, TI = (np.concatenate(q) for q in (V, NN, T, T1, H, W, K, TI)); L.append(cb.Trozo(V, NN, T, np.clip(K, 0, 1), np.stack([.32 + 0 * TI, 0 * TI, .15 + .35 * TI, 0 * TI], 1), H, W, 1, 2, .3 * TI, T2=T1, nombre='pelo'))
    b = barro(tronco); campo = b.d; an = np.linspace(0, 2 * math.pi, 19)[:-1]; ax = uni(v3(0, .52, .62)); F = eje(ax, (0, 1, 0)); filas = []
    for s_, sal in ((.034, .008), (.012, .016), (-.012, .014), (-.036, .009)): ce = v3(0, .672, -.238) + ax * s_; D_ = np.cos(an)[:, None] * F[0] + np.sin(an)[:, None] * F[1]; r = cb.rayos(campo, np.tile(ce, (18, 1)), D_, .20); filas.append(ce + D_ * (np.minimum(r, .125) + sal + .005 * np.sin(an * 5 + s_ * 90))[:, None])
    V, Nn, T, K = cb.losa(np.array(filas), np.tile(C['lino'], (4, 18, 1)) * (1 + .18 * np.sin(np.arange(4) * 2.4))[:, None, None], .008, True); L.append(cb.Trozo(V, Nn, T, np.clip(K * (1 + .5 * ru(V, 20, 2, 9))[:, None], 0, 1), (.9, 0, .25, 0), *cb.pesos_de(V, cu.V, cu.H, cu.W), 10, 2, .1, nombre='faja'))
    for n, a, ancho, lg, ej in (('l', (.108, .625, -.262), .200, .330, (.22, 0, 1)), ('r', (-.108, .625, -.262), .185, .290, (-.22, 0, 1)), ('t', (0, .668, -.372), .190, .300, (1, 0, 0)), ('b', (0, .560, -.205), .130, .250, (1, 0, 0))):
        a = v3(a); ej = uni(v3(ej)); fu = v3(np.sign(a[0]) * .30, -1, -.42 if n == 't' else -.06); red = []; 
        for w in (0, .25, .5, .75, 1): red.append([a + fu * lg * w * (1 - (.34 * ((i * 5) % 3) / 2 if w == 1 else 0)) + ej * ancho * (i / 4 - .5) * (1 - .25 * w) + uni(np.cross(ej, fu)) * .016 * math.sin(i * 2.1 + w * 3) * (1 + w) for i in range(5)])
        V, Nn, T, uv, la = cb.lamina(red, 6, 6, .0035, .6, (np.sign(a[0]) + .01, 0, -1 if n == 't' else 0)); w = uv[:, 1]; c = capa(np.tile(C['lino'], (len(V), 1)) * (1 + .22 * ru(V, 24, 2, 11))[:, None], C['lino2'], sua(.35, 1, w + .3 * ru(V, 12, 2, 13))); c = capa(c, C['seca'], .7 * sua(.25, .5, ru(V, 9, 2, 17))); r0 = sua(.22, .02, w); w2 = sua(.45, .85, w) * (1 - r0); L.append(cb.Trozo(V, Nn, T, np.clip(c, 0, 1), (.9, 0, .38, 0), np.tile([[E['pelvis'], E[f'tela_{n}_1'], E[f'tela_{n}_2'], 0]], (len(V), 1)), np.stack([r0, 1 - r0 - w2, w2, 0 * w], 1), 10, 2, .6 * w, nombre='sudario'))
    return L
VARIANTES = dict(necrofago=[1], necrofaga=[1, 2], necrofago_joven=[3])

# ------------------------------------------------------------------ cómo se mueve
def bicho(E):
    P = []
    for l in 'lr':
        m = (lambda p: v3(p)) if l == 'l' else (lambda p: v3(p) * [-1, 1, 1]); P.append(ma.Pata(E, 'd' + l, [f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}', f'dedos_{l}_1'], True, m(J['pun']))); P.append(ma.Pata(E, 't' + l, [f'thigh_{l}', f'calf_{l}', f'foot_{l}', f'ball_{l}'], False, m(J['dpi'])))
    return ma.Bicho(E, P, ['pelvis', 'spine_01', 'spine_02', 'spine_03'], ['neck_01'], 'Head', 'quijada', boca0=24.0, sueltos=[(f'dedos_{l}_2', f'puno_{l}', 'x') for l in 'lr'] + [('cuelga_panza_1', 'panza', 'x'), ('cuelga_panza_1', 'panza_r', 'z')][:1], plomada=[(f'pelo_{n}_1', .85) for n in 'lrn'] + [('tela_l_1', .75), ('tela_r_1', .75), ('tela_t_1', .60), ('tela_b_1', .75)])
o = ma.onda; PI2 = 2 * math.pi
def jala(p, t, hz=.8, k=1.0):
    """Respira hondo y mojado: se le abre la reja y se le mueve el vientre."""
    a = math.sin(PI2 * hz * t); p['arco'] = p.get('arco', 0) + 2.2 * k * a; p['y'] = p.get('y', 0) + .0060 * k * a; p['panza'] = p.get('panza', 0) + 5 * k * math.sin(PI2 * hz * t - .6); p['boca'] = max(0, p.get('boca', 12) + 3 * k * math.sin(PI2 * hz * t + .4)); return p
def gateo(f):
    """Gatea como araña: cuatro tiempos, los hombros que suben de a uno y la cabeza que no se mueve de lo que mira."""
    return dict(x=.016 * o(f, .40), y=-.030 + .008 * o(f, .20, 2), cabeceo=1.6 * o(f, .32, 2), guinada=4.0 * o(f, .52), lado=10 * o(f, .12), alabeo=-5.5 * o(f, .33), tuerce=-9 * o(f, .20), arco=3 + 3 * o(f, .10, 2), cuello=-6 + 4 * o(f, .06, 2), cabeza_p=-2 - 2 * o(f, .10, 2), cabeza_y=-3 * o(f, .40), cabeza_r=6 * o(f, .30), estable=.86, boca=10 + 5 * o(f, .3, 2), panza=6 * o(f, .3, 2), puno_l=22 * max(0, math.sin(PI2 * (f - .90))), puno_r=22 * max(0, math.sin(PI2 * (f - .40))))
def brinco(f):
    """La carrera en cuatro: caen las manos, el lomo se dobla y los pies pasan por afuera a ponerse donde estaban las manos."""
    return dict(y=-.045 + .040 * o(f, .96) + .010 * o(f, .44, 2), z=.020 * o(f, .55), cabeceo=3 - 9.5 * o(f, .90), arco=8 + 19 * o(f, .50), alabeo=3.0 * o(f, .30), guinada=3.0 * o(f, .10), lado=5 * o(f, .05), cuello=2 + 12 * o(f, .92), cabeza_p=-4 - 6 * o(f, .92), estable=.84, boca=20 + 10 * o(f, .3), panza=16 * o(f, .15), puno_l=26 * max(0, math.sin(PI2 * (f - .45))), puno_r=26 * max(0, math.sin(PI2 * (f - .52))))
def carga(f):
    p = brinco(f); p.update(y=-.055 + .062 * o(f, .96) + .014 * o(f, .44, 2), cabeceo=3 - 13 * o(f, .90), arco=8 + 27 * o(f, .50), boca=30 + 10 * o(f, .3), panza=24 * o(f, .15), cuello=0 + 15 * o(f, .92)); return p
MARCHAS = dict(
    caminar=ma.Marcha(1.0, .92, dict(tl=0, dl=.25, tr=.5, dr=.75), dict(d=.64, t=.64), dict(d=.120, t=.085), dict(d=-.090, t=.030), dict(d=.034, t=.020), dict(d=(30, 30), t=(24, 34)), gateo, dict(d=(20, 10), t=(26, 16))),
    correr=ma.Marcha(.533, .98, dict(dl=0, dr=.07, tl=.52, tr=.59), dict(d=.34, t=.34), dict(d=.200, t=.150), dict(d=-.060, t=.060), dict(d=.050, t=-.020), dict(d=(46, 40), t=(34, 44)), brinco, dict(d=(28, 14), t=(34, 20))),
    galopar=ma.Marcha(.467, 1.62, dict(dl=0, dr=.07, tl=.52, tr=.59), dict(d=.25, t=.25), dict(d=.250, t=.190), dict(d=-.030, t=.080), dict(d=.056, t=-.024), dict(d=(54, 46), t=(40, 50)), carga, dict(d=(32, 16), t=(38, 24))))
PIE = dict(y=-.035, cuello=-2, cabeza_p=-2, estable=.82, boca=10, arco=4, dl_z=-.070, dr_z=-.140, tl_z=-.010, tr_z=.050, dl_x=-.010, dr_x=.030)
def quieto(f):
    """Agazapado: respira, tuerce la cabeza a tirones como un pájaro y tamborilea con las uñas."""
    t = f * 4.0; q = PI2 * f; esc = lambda *L: sum(v * (ma.suave(a, a + .025, f) - ma.suave(b, b + .035, f)) for a, b, v in L); p = dict(PIE); cy = esc((.10, .30, 24), (.30, .46, -10), (.58, .80, -28)); cr = esc((.12, .28, 20), (.60, .70, -16), (.70, .82, 24)); ta = lambda fa: 24 * max(0, math.sin(PI2 * 5 * t + fa)) * (ma.suave(.44, .47, f) - ma.suave(.58, .61, f))
    p.update(x=.010 * math.sin(q), alabeo=1.6 * math.sin(q), cuello_y=.4 * cy, cabeza_y=.6 * cy, cabeza_r=cr, cabeza_p=-2 - .16 * abs(cy), puno_l=8 + ta(0), puno_r=6 + 5 * math.sin(q), tuerce=2 * math.sin(q + 1)); return jala(p, t)
def escarba(t):
    """Escarba tres veces con la derecha, se lleva la tierra a la cara y la huele."""
    S = ma.suave; u = S(.10, .35, t) * (1 - S(1.45, 1.65, t)); fa = PI2 * (t - .30) / .38; z = (.5 + .5 * math.cos(fa)) if .30 < t < 1.44 else 1.0; al = max(0.0, -math.sin(fa)) if .30 < t < 1.44 else 0.0; h = S(1.50, 1.80, t) * (1 - S(2.35, 2.65, t)); p = dict(PIE); p.update(y=-.035 - .070 * u - .02 * h, cabeceo=7 * u, arco=4 + 6 * u, cuello=-2 - 24 * u + 4 * h, cabeza_p=-2 + 16 * u + 6 * h, cabeza_y=-10 * u - 14 * h, cuello_y=-5 * u - 9 * h, cabeza_r=-6 * u + 14 * h + 6 * math.sin(26 * t) * h, alabeo=-6 * u - 3 * h, boca=10 - 4 * u + 5 * h, puno_r=(36 * z + 10) * u + 50 * h, dl_x=.02 * u, tuerce=-5 * u + 4 * h)
    p['dr_z'] = mez(PIE['dr_z'], .06 - .26 * (1 - z), u) * (1 - h) + (.02) * h; p['dr_y'] = .10 * al * u + .42 * h; p['dr_x'] = PIE['dr_x'] + .06 * u * (1 - h) + .19 * h; p['dr_c'] = 26 * al * u + 38 * h; p['dr_t'] = 20 * al * u + 60 * h; p['dr_v'] = 1.0 if al * u > .02 or h > .02 else 0.0; return p
def come(f):
    """Come: hunde la cara, cierra, arranca sacudiendo la cabeza, mastica con el pedazo en la boca y vuelve. Las manos no sueltan lo suyo."""
    t = f * 2.4; S = ma.suave; g = lambda a, b, c, d: S(a, b, t) - S(c, d, t); mu = g(-.01, .0, .30, .45) + g(2.15, 2.40, 2.6, 2.7); ti = g(.42, .72, .95, 1.10); ma_ = g(1.05, 1.20, 2.05, 2.25); sh = math.sin(PI2 * 4.2 * (t - .45)) * g(.45, .60, .92, 1.08); q = PI2 * f; vu = 1 - mu
    p = dict(y=-.215 + .050 * ti + .030 * ma_, z=.105 - .070 * ti, cabeceo=17 - 7 * ti - 3 * ma_, arco=13 + 4 * ti, estable=.72, cuello=-52 + 26 * ti + 22 * ma_, cabeza_p=36 - 26 * ti - 20 * ma_, cabeza_r=24 * sh + 7 * math.sin(PI2 * 2.6 * t) * ma_, cabeza_y=14 * sh + 9 * math.sin(q) * ma_, cuello_y=8 * sh, alabeo=5 * sh, lado=5 * sh, boca=44 * g(2.0, 2.28, 2.6, 2.7) + 30 * g(-.01, 0, .10, .32) + (9 + 9 * math.sin(PI2 * 3.2 * t)) * ma_ + 3 * ti, panza=8 * ti + 4 * math.sin(PI2 * 1.6 * t))
    for k, s, fa in (('dl', 1, 0), ('dr', -1, 1.4)): p[k + '_x'] = -s * .135; p[k + '_z'] = -.035 + .030 * ti * (1 if s > 0 else -.6); p[k + '_y'] = .085; p['puno_' + k[1]] = 34 + 14 * ti + 6 * math.sin(PI2 * 2.6 * t + fa) * ma_
    for k, s in (('tl', 1), ('tr', -1)): p[k + '_x'] = s * .040; p[k + '_z'] = .050
    return p
def clips(B):
    S = ma.suave; H = lambda *a, **k: ma.hornear(B, *a, **k); L = []; q0 = quieto(0)
    L.append(H('quieto', 4.0, quieto, True, fps=20)); L.append(H('quieto_2', 2.8, escarba, fps=24, ev=dict(escarba=.42, huele=1.72))); L.append(H('comer', 2.4, come, True, ev=dict(arranca=.55, mastica=1.15)))
    c0 = dict(come(0), boca=10); ar = dict(q0, y=-.010, cabeceo=-9, arco=0, cuello=16, cabeza_p=-10, cabeza_y=0, cuello_y=0, cabeza_r=14, boca=22, puno_l=8, puno_r=6, panza=0, dl_y=0, dr_y=0)      # de comer a plantado en alerta: primero la cabeza
    L.append(H('comer_sale', .5, ma.Gesto(.5, [(0, c0), (.12, dict(cuello=14, cabeza_p=-14, boca=6, cabeza_r=0, cuello_y=0, cabeza_y=0)), (.17, dict(y=c0['y'] + .02, cabeceo=11, dl_y=c0['dl_y'], dr_y=c0['dr_y'])), (.35, dict(y=-.060, z=0, cabeceo=-5, arco=2, dl_y=0, dr_y=0)), (.5, ar)], [('dl', .16, .32, PIE['dl_x'], PIE['dl_z'], .04), ('dr', .22, .38, PIE['dr_x'], PIE['dr_z'], .04), ('tl', .20, .36, 0, PIE['tl_z'], .03), ('tr', .28, .44, 0, PIE['tr_z'], .03)], c0), ev=dict(alza=.10)))
    HIP = J['fem']
    def cadera(p, t):      # las poses erguidas se mandan por dónde queda la cadera (cy, cz) y cuánto manda eso (w)
        w, cy, cz = p.pop('w', 0), p.pop('cy', 0), p.pop('cz', 0)
        if w > 1e-3: r = B.pon(p, 'thigh_l', y=HIP[1] + cy, z=HIP[2] + cz); p['y'], p['z'] = p.get('y', 0) + (r['y'] - p.get('y', 0)) * min(1, w), p.get('z', 0) + (r['z'] - p.get('z', 0)) * min(1, w)
        for k in ('dl', 'dr'): p[k + '_v'] = 1.0 if p.get(k + '_y', 0) > .012 else 0.0
        return p
    man = lambda x, y, z, c=0, t=0, **k: {q + n: (v * (1 if q == 'dl' else -1) if n == '_x' else v) for q in ('dl', 'dr') for n, v in (('_x', x), ('_y', y), ('_z', z), ('_c', c), ('_t', t))} | k; b0 = dict(q0, w=0, cy=0, cz=0, dl_y=0, dr_y=0, dl_c=0, dr_c=0, dl_t=0, dr_t=0)
    # te oyó: levanta la cabeza de golpe, se para en los pies con las manos colgando y huele
    al = dict(w=1, cy=.150, cz=-.040, cabeceo=-44, arco=-5, cuello=22, cabeza_p=-8, boca=8, **man(-.055, .335, -.060, 46, 62), puno_l=34, puno_r=40)
    L.append(H('alerta', 1.2, ma.Gesto(1.2, [(0, b0), (.08, dict(cuello=16, cabeza_p=-10, cabeza_y=0, cabeza_r=0, cuello_y=0, boca=3)), (.22, dict(y=-.075, arco=10, w=0)), (.52, al), (.64, dict(cabeza_p=-18, cuello=27, boca=4)), (.74, dict(cabeza_p=-8, cuello=22)), (.86, dict(cabeza_p=-19, cuello=28, cabeza_y=14, cabeza_r=-10)), (1.0, dict(cabeza_p=-6, cabeza_y=-8, cabeza_r=16, boca=26)), (1.2, dict(al, cabeza_p=2, cabeza_y=0, cabeza_r=18, boca=34))], [], b0, extra=cadera)))
    # los dos zarpazos de arriba abajo
    L.append(H('atacar_1', .833, ma.Gesto(.833, [(0, b0), (.10, dict(y=-.120, arco=16, cuello=-10, cabeza_p=8, boca=8, cabeza_y=0, cabeza_r=0, cuello_y=0, w=0, puno_l=20, puno_r=20)), (.26, dict(w=1, cy=.170, cz=.020, cabeceo=-54, arco=-16, cuello=14, cabeza_p=-8, boca=46, **man(.030, .820, -.170, 10, 40), puno_l=-6, puno_r=-6)), (.32, dict(w=1, cy=.175, cz=.060, cabeceo=-46, arco=-18, **man(.030, .860, .020, 8, 26))), (.40, dict(w=1, cy=.030, cz=.150, cabeceo=-6, arco=14, cuello=-4, cabeza_p=6, boca=34, **man(-.070, .200, .230, -10, 0), puno_l=26, puno_r=26)), (.47, dict(w=1, cy=-.050, cz=.140, cabeceo=8, arco=17, cuello=-14, cabeza_p=10, **man(-.120, .010, .060, 0, 0), puno_l=46, puno_r=46)), (.58, dict(w=1, cy=-.040, cz=.110, cabeceo=8, boca=16, **man(-.090, .0, -.020))), (.833, dict(b0, w=0, dl_x=PIE['dl_x'], dr_x=PIE['dr_x'], dl_z=PIE['dl_z'], dr_z=PIE['dr_z'], cabeza_r=q0['cabeza_r']))], [('tl', .22, .38, .01, .110, .05), ('tr', .27, .42, -.01, .150, .05), ('tl', .60, .72, 0, PIE['tl_z'], .03), ('tr', .66, .80, 0, PIE['tr_z'], .03)], b0, extra=cadera), ev=dict(golpe=.40)))
    # se tira a morder agarrando
    L.append(H('atacar_2', .733, ma.Gesto(.733, [(0, b0), (.12, dict(y=-.125, z=-.100, arco=20, cuello=4, cabeza_p=2, boca=16, cabeza_y=0, cabeza_r=-14, cuello_y=0)), (.22, dict(y=.010, z=.140, cabeceo=-10, arco=-8, cuello=6, cabeza_p=-16, boca=62, cabeza_r=0, **man(-.010, .260, .230, 20, 30), puno_l=-4, puno_r=-4)), (.30, dict(y=-.030, z=.290, cabeceo=-2, arco=-12, cuello=-8, cabeza_p=2, boca=50, **man(-.090, .230, .330, 6, 8), puno_l=30, puno_r=30)), (.34, dict(z=.290, boca=3, cabeza_p=12, cabeza_r=0, cabeza_y=0)), (.41, dict(cabeza_r=-30, cabeza_y=16, cuello_y=8, z=.230, **man(-.110, .180, .240))), (.49, dict(cabeza_r=30, cabeza_y=-18, cuello_y=-9, z=.170, arco=8, y=-.070, puno_l=48, puno_r=48)), (.56, dict(cabeza_r=-10, cabeza_y=6, cuello_y=2, boca=14, **man(-.040, .040, .060))), (.733, dict(b0, dl_x=PIE['dl_x'], dr_x=PIE['dr_x'], dl_z=PIE['dl_z'], dr_z=PIE['dr_z'], cabeza_r=q0['cabeza_r']))], [('tl', .15, .28, 0, .190, .06), ('tr', .19, .33, 0, .160, .06), ('tl', .50, .62, 0, PIE['tl_z'], .03), ('tr', .56, .69, 0, PIE['tr_z'], .03)], b0, extra=cadera), ev=dict(golpe=.31)))
    # el salto: se encoge entero y se desarma en el aire con las uñas por delante
    def vuela(p, t):
        a = S(.27, .36, t) * (1 - S(.50, .57, t)); b = S(.32, .40, t) * (1 - S(.56, .66, t)); h = max(0.0, p.get('y', 0))
        for k in ('dl', 'dr'): p[k + '_y'] = p.get(k + '_y', 0) + a * (h + .46 - .20 * S(.42, .56, t)); p[k + '_z'] = p.get(k + '_z', 0) * (1 - a) + a * (.26 + .04 * (k == 'dr')); p[k + '_x'] = p.get(k + '_x', 0) + (1 if k == 'dl' else -1) * .05 * a; p[k + '_c'] = 26 * a; p[k + '_t'] = 34 * a * (1 - S(.42, .54, t)); p[k + '_v'] = 1.0 if a > .02 else 0.0
        for k in ('tl', 'tr'): p[k + '_y'] = p.get(k + '_y', 0) + b * (h + .16 + .06 * (k == 'tr')); p[k + '_z'] = p.get(k + '_z', 0) * (1 - b) + b * (-.40 + .56 * S(.44, .64, t)); p[k + '_t'] = 50 * b * (1 - S(.48, .62, t)); p[k + '_v'] = 1.0 if b > .02 else 0.0
        return p
    L.append(H('salto', 1.0, ma.Gesto(1.0, [(0, dict(q0)), (.15, dict(y=-.190, z=-.080, arco=26, cabeceo=4, cuello=8, cabeza_p=-4, boca=10, cabeza_y=0, cabeza_r=0, cuello_y=0)), (.26, dict(y=-.200, z=-.070, arco=28)), (.36, dict(y=.120, z=.050, cabeceo=-20, arco=-14, cuello=8, cabeza_p=-12, boca=46, puno_l=-8, puno_r=-8)), (.45, dict(y=.330, z=.100, cabeceo=-6, arco=-16, cuello=2, cabeza_p=-8, boca=60)), (.55, dict(y=.090, z=.130, cabeceo=14, arco=12, cuello=-8, cabeza_p=2, boca=48, puno_l=30, puno_r=30)), (.63, dict(y=-.170, z=.090, cabeceo=8, arco=28, cuello=-14, cabeza_p=12, boca=8, puno_l=44, puno_r=44)), (.75, dict(y=-.120, cabeza_r=16)), (1.0, dict(q0))], [('dl', .78, .90, PIE['dl_x'], PIE['dl_z'], .03), ('dr', .84, .96, PIE['dr_x'], PIE['dr_z'], .03)], q0, extra=vuela), ev=dict(salta=.28, golpe=.55)))
    L.append(H('herido_f', .35, ma.Gesto(.35, [(0, dict(q0)), (.055, dict(z=-.080, y=-.040, cabeceo=-13, arco=14, alabeo=10, cuello=22, cuello_y=-18, cabeza_y=-16, cabeza_p=-18, cabeza_r=-20, boca=40)), (.15, dict(z=-.095, y=-.090, cabeceo=2, alabeo=4, cuello=-6, cabeza_p=10, boca=22)), (.35, dict(q0))], [('dl', .03, .15, .01, -.150, .05), ('dr', .06, .19, -.01, -.180, .04), ('dl', .21, .33, PIE['dl_x'], PIE['dl_z'], .02), ('dr', .24, .345, PIE['dr_x'], PIE['dr_z'], .02)], q0)))
    L.append(H('herido_b', .35, ma.Gesto(.35, [(0, dict(q0)), (.055, dict(z=.075, y=-.060, cabeceo=8, arco=-24, alabeo=-9, cuello=30, cuello_y=22, cabeza_y=20, cabeza_p=-22, boca=46)), (.15, dict(z=.085, y=-.090, arco=10, cuello=2, cuello_y=26, cabeza_y=20, cabeza_p=4, boca=26)), (.35, dict(q0))], [('tl', .02, .15, .02, .090, .04), ('tr', .05, .18, -.02, .120, .04), ('tl', .21, .33, 0, PIE['tl_z'], .02), ('tr', .24, .345, 0, PIE['tr_z'], .02)], q0)))
    def aturdido(f):
        q = PI2 * f; p = dict(x=.040 * math.sin(q), z=.020 * math.cos(q), y=-.095 + .012 * math.cos(2 * q), alabeo=-9 * math.sin(q + .4), cabeceo=6 + 2 * math.cos(q), lado=12 * math.sin(q - .6), arco=12, cuello=-20 + 10 * math.cos(q - .5), cuello_y=16 * math.sin(q - .5), cabeza_y=10 * math.sin(q - 1.1), cabeza_p=16 + 8 * math.cos(q - 1.1), cabeza_r=28 * math.sin(q - 1.0), estable=.5, boca=26 + 5 * math.sin(2 * q), panza=8 * math.sin(q), puno_l=18, puno_r=26)
        for k, s in (('dl', 1), ('dr', -1)): p[k + '_x'] = s * .050; p[k + '_z'] = -.080
        for k, s in (('tl', 1), ('tr', -1)): p[k + '_x'] = s * .040
        return p
    L.append(H('aturdido', 1.6, aturdido, True, fps=20))
    c0 = dict(q0, dr_q=0, tr_q=0, dl_q=0, tl_q=0, dl_y=0, dr_y=0, dl_t=0, dr_t=0); [c0.setdefault(k + '_' + e, 0.0) for k in ('dl', 'dr', 'tl', 'tr') for e in 'xz']; quieta = dict(cabeza_r=0, cabeza_y=0, cuello_y=0)
    fin1 = dict(dl_x=.040, dl_z=-.160, dr_x=.600, dr_z=-.330, tl_x=.080, tl_z=-.090, tr_x=.500, tr_z=-.260); po1 = dict(dr_qx=.1, dr_qy=.18, dr_qz=1, tr_qx=.2, tr_qy=.35, tr_qz=1); c0.update(po1); alz = lambda p, t: (p.update({k + '_y': p.get(k + '_y', 0) + .030 for k in ('dl', 'dr', 'tl', 'tr') if t > .40}), p)[1]
    m1 = [(0, dict(c0)), (.09, dict(quieta, z=-.05, y=-.02, cuello=24, cabeza_p=-24, boca=52)), (.28, dict(y=-.240, x=-.04, z=.03, cabeceo=16, alabeo=12, arco=16, cuello=-26, cabeza_p=20, estable=.5, puno_l=40, puno_r=40, dr_x=.10, tr_x=.06)), (.46, dict(y=-.400, x=-.12, cabeceo=8, alabeo=44, estable=.25, cuello=-18, dr_q=.6, tr_q=.6, dr_x=.36, tr_x=.30)), (.62, dict(fin1, y=-.545, x=-.19, cabeceo=0, alabeo=86, arco=24, estable=0, cuello_y=6, dr_q=1, tr_q=1)), (.72, dict(y=-.520, alabeo=79, boca=30, dl_y=.10, tl_y=.05)), (.86, dict(y=-.545, alabeo=84, cuello_y=4, dl_y=0, tl_y=0)), (1.15, dict(arco=33, dl_z=-.20)), (1.6, dict(quieta, y=-.547, x=-.19, z=.03, cabeceo=0, alabeo=84, arco=36, cuello=-24, cuello_y=8, cabeza_p=18, boca=18, estable=0, puno_l=52, puno_r=46, panza=10))]
    L.append(H('morir_1', 1.6, ma.Gesto(1.6, m1, [], c0, extra=alz), fps=24))
    fin2 = dict(dl_x=-.360, dl_z=.200, dr_x=.700, dr_z=-.030, tl_x=-.400, tl_z=-.120, tr_x=.050, tr_z=.040); c1 = dict(c0, dl_qx=-.35, dl_qy=.16, dl_qz=.7, tl_qx=-.3, tl_qy=.35, tl_qz=1)
    m2 = [(0, dict(c1)), (.07, dict(quieta, z=-.08, y=.04, cabeceo=-26, cuello=30, cabeza_p=-30, boca=58, arco=-14, dl_y=.10, dr_y=.16)), (.20, dict(y=.050, z=-.18, x=.06, cabeceo=-34, alabeo=-28, arco=-18, estable=.4, cuello=18, dl_y=.40, dr_y=.62, dl_z=.10, dr_z=.06, tl_y=.06, tr_y=.10)), (.38, dict(y=-.300, x=.16, cabeceo=-10, alabeo=-80, arco=2, estable=.1, cuello=4, dl_q=.8, tl_q=.8, dl_y=.20, dr_y=.60, dl_x=-.20, dr_x=.40, tl_x=-.22, tr_y=.16)), (.48, dict(fin2, y=-.545, x=.20, cabeceo=0, alabeo=-104, estable=0, dl_q=1, tl_q=1, dl_y=0, dr_y=.10, tl_y=0, tr_y=.04)), (.58, dict(y=-.505, alabeo=-94, boca=36, dr_y=.16)), (.72, dict(y=-.545, alabeo=-102, dr_y=0, tr_y=0)), (1.4, dict(quieta, y=-.547, x=.20, z=-.18, cabeceo=0, alabeo=-102, arco=10, cuello=4, cuello_y=-8, cabeza_p=-8, boca=30, estable=0, puno_l=36, puno_r=30))]
    L.append(H('morir_2', 1.4, ma.Gesto(1.4, m2, [], c1, extra=alz), fps=24))
    for n, M in MARCHAS.items(): L.append(H(n, M.dur, M, True, zancada=M.largo, ev=M.pisadas(round(M.dur * 30) / 30)))
    return L
# ------------------------------------------------------------------ la ficha para el juego
ALTO = .95
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2)
    return dict(id='necrofago', talla=1.0, alto=round(ALTO, 3), peso=1.0, nota='Un hombre en cuatro patas. Los ojos devuelven la luz como los de un animal (emiten apenas).', cortes=True, notaCortes='cortar 2, 4, 6 u 8 (brazo o muslo) se lleva también 3, 5, 7 o 9',
        variantes=[dict(n='necrofago', grupos=[1], peso=5), dict(n='necrofaga', grupos=[1, 2], peso=3, talla=.96, nota='el pelo largo y el sudario roto'), dict(n='necrofago_joven', grupos=[3], peso=3, talla=.78, velocidad=1.2, nota='más chico y más rápido')], eligeVariante='al azar por peso',
        cadenas=[dict(huesos=['cuelga_panza_1'], rigidez=150, peso=1.2, viento=0, freno=.30, punta=[0, -.12, .035]), *[dict(huesos=[f'pelo_{n}_{i}' for i in (1, 2, 3)], rigidez=26, peso=.8, viento=.6, freno=.4, grupo=[2]) for n in 'lrn'], *[dict(huesos=[f'tela_{n}_{i}' for i in (1, 2)], rigidez=20, peso=.5, viento=.9, freno=.4, grupo=[2]) for n in 'lrtb']],
        luces=[], mira=dict(huesos=dict(neck_01=.35, Head=.65), giroMax=70, alzaMax=30),
        acciones=dict(quieto=ac('quieto', .20), espera=[ac('quieto_2', .20, cada=[7, 16], nota='escarba tres veces y se huele la mano (eventos escarba y huele)'), ac('alerta', .15, cada=[18, 40], nota='se para en los pies y huele')], comer_sale=ac('comer_sale', .08, nota='de comer a plantado en alerta: la cabeza primero (evento alza)'), comer=ac('comer', .22, sale='comer_sale', nota='bucle (eventos arranca y mastica), agachado sobre un cuerpo que quede a 0,45 m adelante de su centro'), alerta=ac('alerta', .10, nota='se para en los pies y huele; de ahí corre'), atacar=[ac('atacar_1', .07, nota='las dos garras de arriba abajo'), ac('atacar_2', .07, nota='agarra y muerde')], salto=ac('salto', .08, nota='despega en 0,28 s y cae en 0,55 s'), herido=dict(frente=ac('herido_f', .05), espalda=ac('herido_b', .05)), aturdido=ac('aturdido', .12), morir=[ac('morir_1', .08, queda=True), ac('morir_2', .08, queda=True)]),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=2.7), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=2.7, hasta=5.3, nota='a brincos, en cuatro'), dict(clip='galopar', zancada=z('galopar'), natural=v('galopar'), desde=5.3)], mezclaMarchas=.15)
def exportar():
    E, L = malla(); B = bicho(E); K = clips(B); d = ficha(E, {k['n']: k for k in K}); g_ = lambda p: int(p.grupo[0]); piel = [p for p in L if p.parte[0] < 100 and p.nombre != 'pelo']
    for g in (1, 3): cb.liviana_de([p for p in piel if g_(p) == g], 2650)
    cb.liviana_de([p for p in piel if g_(p) == 0], 330, dict(dientes=.25, una=.4)); cb.liviana_de([p for p in piel if g_(p) == 2], 260); P = cb.juntar(L); cb.escribir_c3d(cb.SALIDA + '/necrofago.c3d', 'necrofago', ALTO, P, E, K, extra=dict(cadenas=d['cadenas'], variantesDe=d['variantes'], peso=d['peso'])); cb.escribir_ficha('necrofago', d)
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; a = sys.argv[2] if len(sys.argv) > 2 else 'cuerpo'; luz = sys.argv[3] if len(sys.argv) > 3 else 'taller'
    if q == 'ver':
        jo = 1.0 if 'joven' in sys.argv else 0.0; L = []; GRIS = dict(cuerpo=(.60, .57, .50), quijada=(.55, .52, .46))
        for n, f in dict(cuerpo=CUERPO, quijada=(quijada,)).items():
            caja = ((-.16, .52, .16), (.16, .96, .60)) if a == 'cabeza' and n == 'cuerpo' else None; V, N, T = barro(*f, j=jo).cocer(.0025 if a == 'cabeza' else .005, caja); L.append(cb.Trozo(V, N, T, GRIS[n], (.6, 0, 0, 0), *cb.pegado(len(V), 0)))
        for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .006 if a == 'cabeza' else .012)): p.ao = ao
        P = cb.juntar(L)
        if a == 'cabeza': I = [cb.foto(P, az, el, 1900, (760, 620), (0, .73, .37), 2, luz, piso=False) for az, el in ((90, 2), (0, 4), (38, 14), (20, 38))]
        else: I = [cb.foto(P, az, el, 640, (860, 640), (0, .44, -.02), 2, luz) for az, el in ((90, 4), (0, 6), (40, 20), (215, 30))]
        cb.guardar(cb.pegar(I, 2), cb.TMP + f'/necro_{a}.png')
    if q == 'pinta':
        import pickle; E, L = malla(); pickle.dump((E, L), open(cb.TMP + '/necro_malla.pkl', 'wb')); P = cb.juntar(L); r = {}
        for p in L: k = (int(p.grupo[0]), p.nombre); r[k] = r.get(k, 0) + len(p.T)
        print(len(P.V), 'puntos', len(P.T), 'triángulos', len(E), 'huesos', r); I = []
        for g in VARIANTES.values(): I += [cb.foto(P, az, el, 620, (820, 640), (0, .44, -.02), 2, luz, grupos=g) for az, el in ((60, 14), (-40, 28))]
        cb.guardar(cb.pegar(I, 2), cb.TMP + '/necro_pinta.png'); n = cb.negro(P); cb.guardar(cb.pegar([cb.foto(n, az, el, 330, (420, 330), (0, .44, -.02), 1, 'silueta', piso=False, grupos=[1]) for az, el in ((90, 5), (90, 30), (45, 30), (0, 30), (180, 30), (225, 30))], 3), cb.TMP + '/necro_silueta.png')
        cb.guardar(cb.pegar([cb.foto(P, az, el, 1900, (760, 620), (0, .73, .37), 2, luz, piso=False, grupos=g) for az, el, g in ((60, 10, [1]), (0, 6, [1]), (30, 24, [1]), (40, 14, [1, 2]))], 2), cb.TMP + '/necro_cara.png')
    if q == 'exportar': exportar()
    if q == 'clips':
        import pickle; ruta = cb.TMP + '/necro_malla.pkl'
        if 'nueva' in sys.argv or not __import__('os').path.exists(ruta): E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
        E, L = pickle.load(open(ruta, 'rb')); P = cb.juntar(L); B = bicho(E); K = {k['n']: k for k in clips(B)}; cuales = [n for n in a.split(',') if n in K] or list(K); az = float(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4] != 'nueva' else 60; G = [1, 2] if 'hembra' in sys.argv else [1]
        for n in cuales:
            k = K[n]; M = MARCHAS.get(n); m = len(k['q']) - 1
            if M: R = ma.patinan(E, k, {p: (f'dedos_{p[1]}_1' if p[0] == 'd' else f'ball_{p[1]}', v3(B.P[p].p[0], 0, B.P[p].p[2])) for p in B.P}, {p: ((M.fases[p] - M.desde) % 1, M.apoyo[p[0]] * .72) for p in B.P}, M.largo); print(n, 'resbala (mm por cuadro)', {a_: round(float(b_), 1) for a_, b_ in R.items()})
            nc = 10 if k['bucle'] else 15; c = [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)]; cb.guardar(cb.tira(P, E, k, c, az=90 if M else az, el=6 if M else 16, ppm=190, tam=(300, 250), centro=(0, .50, .02), col=5, grupos=G), cb.TMP + f'/n_{n}.png')
        for n in cuales:
            m = min(ma.hondura_piso(E, P, K[n], 2, G))
            if m[0] < -.008: print('  se hunde', n, f'{m[0] * 1000:.0f} mm', m[1])
        print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
