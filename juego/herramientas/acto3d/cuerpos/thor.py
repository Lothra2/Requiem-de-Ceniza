"""Thor, el bóxer del héroe: el mismo perro de siempre (leonado, máscara negra, la lista blanca de la frente, pecho y medias blancas, orejas caídas, la cola corta y el collar azul con su placa de oro) y vivo.
    $PY thor.py ver [cabeza|cuerpo] [taller|noche]   mira la escultura
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa

# ------------------------------------------------------------------ las coyunturas (metros, lado izquierdo)
J = {k: np.array(v, float) for k, v in dict(
    raiz=(0, .600, -.225), lomo_1=(0, .605, -.135), lomo_2=(0, .604, -.040), lomo_3=(0, .600, .055), lomo_4=(0, .592, .145), cuello_1=(0, .598, .212), cuello_2=(0, .688, .278), cabeza=(0, .768, .335),
    esc=(.052, .632, .128), hum=(.090, .462, .246), rad=(.094, .352, .098), man=(.092, .132, .108), ded=(.092, .040, .130), pun=(.093, .016, .184),
    fem=(.072, .545, -.262), tib=(.098, .362, -.165), met=(.090, .168, -.335), dtr=(.090, .040, -.318), ptr=(.091, .016, -.262),
    cola=(0, .624, -.334), cola5=(0, .694, -.402)).items()}
INCLINA = gr(6); KC = 1.14   # la nariz un poco hacia abajo, y la cabeza algo más grande que la de verdad: a 50 puntos de largo se tiene que leer
Rc = rx(-INCLINA)        # filas: los ejes de la cabeza (z hacia la trufa) en el cuerpo
def en_cabeza(b): return b.entra(Rc, J['cabeza'], KC)
def cab(p): return J['cabeza'] + np.asarray(p, float) * KC @ Rc      # de la cabeza al cuerpo
def a_cab(V): return (np.asarray(V, float) - J['cabeza']) @ Rc.T / KC   # y del cuerpo a la cabeza
OJO = v3(.0400, .0365, .1445); R_OJO = .0158; MIRA = uni(v3(.26, .16, 1))      # los ojos miran al frente, un poco afuera y arriba: se ven desde la cámara
MARCO_OJO = eje(MIRA)

# ------------------------------------------------------------------ el barro
def tronco(b):
    """Pecho hondo hasta el codo, lomo corto que baja apenas, cintura recogida, grupa redonda."""
    b.perfil([  # z, arriba, abajo, alto del ancho mayor, medio ancho, cuadrada arriba, cuadrada abajo
        (-.356, .604, .556, .580, .016, 2.0, 2.0), (-.342, .626, .512, .570, .046, 2.0, 2.0), (-.308, .648, .470, .560, .076, 2.1, 2.0), (-.255, .659, .456, .556, .086, 2.2, 2.0), (-.200, .661, .452, .560, .076, 2.3, 2.0),
        (-.150, .660, .436, .556, .073, 2.4, 2.0), (-.100, .657, .408, .545, .086, 2.3, 2.0), (-.040, .655, .374, .526, .104, 2.2, 1.95), (.020, .658, .350, .512, .114, 2.1, 1.9), (.080, .668, .334, .504, .114, 2.0, 1.85),
        (.130, .679, .332, .500, .106, 1.9, 1.85), (.180, .674, .344, .500, .094, 1.9, 1.9), (.230, .645, .368, .500, .080, 2.0, 2.0), (.275, .595, .410, .500, .056, 2.0, 2.0), (.303, .545, .455, .500, .020, 2.0, 2.0)], k=.03, n='tronco')
    b.hueso((0, .650, -.30), (0, .652, .02), 0, 0, k=.012, op='surco', am=.0035, n='lomo')                                     # la canal del lomo entre los dos músculos largos
    for z, y in ((-.060, .010), (-.020, .004), (.020, 0)):                                                                      # las últimas costillas, apenas
        b.tubo([(.080, .600 + y, z + .010), (.108, .530 + y, z - .010), (.098, .450 + y, z + .012), (.060, .392 + y, z + .040)], (0, 0), op='surco', am=-.0026, k=.0090, par=True, n='costilla')
    b.tubo([(.060, .470, -.200), (.082, .440, -.150), (.086, .404, -.090), (.070, .372, -.020)], (0, 0), op='surco', am=.0045, k=.0130, par=True, n='costilla')   # el borde de abajo de las costillas
    b.huevo((.050, .646, -.212), (.018, .012, .022), k=.022, par=True, n='cadera')                                             # la punta de la cadera
    b.huevo((0, .676, .112), (.030, .014, .050), k=.03, n='cruz')
def cuello(b):
    b.lineas((.200, .600), (.62, .78), [(.03, .636), (.080, .668), (.115, .692), (.155, .719), (.198, .755), (.240, .794), (.280, .823), (.330, .828)], [(.235, .380), (.300, .440), (.334, .510), (.352, .578), (.374, .640), (.400, .688), (.434, .716)],
             [(0, .092, .45, 2.0, 2.0), (.25, .103, .45, 2.0, 2.0), (.5, .093, .5, 2.0, 2.1), (.75, .084, .52, 2.0, 2.2), (1, .072, .5, 2.0, 2.2)], k=.045, n='cuello')
    b.lonja((.070, .768, .305), (.094, .645, .274), .038, .044, (1, 0, 0), .42, k=.030, par=True, n='cuello'); b.lonja((.094, .645, .274), (.102, .515, .252), .044, .034, (1, 0, 0), .42, k=.030, par=True, n='cuello')     # del cráneo al hombro
    b.tubo([(.052, .730, .366), (.050, .655, .350), (.036, .565, .328), (.018, .480, .308)], (.018, .022, .024, .024), k=.024, par=True, n='cuello')              # el que baja por la garganta al esternón
    b.tubo([(.064, .738, .362), (.066, .650, .338), (.054, .555, .314)], (0, 0), op='surco', am=.0036, k=.0120, par=True, n='yugular')
    b.huevo((0, .470, .287), (.048, .056, .038), k=.03, n='pecho'); b.huevo((.048, .428, .260), (.050, .060, .046), k=.024, par=True, n='pecho')                   # la proa del pecho y los pectorales
    b.hueso((0, .500, .340), (0, .380, .255), 0, 0, k=.0110, op='surco', am=.0060, n='pecho')
def cabeza(b):
    """La cabeza del bóxer: cráneo fuerte, frente con arrugas, el escalón marcado, hocico corto y cuadrado, belfos gruesos."""
    en_cabeza(b); mo = MARCO_OJO
    b.lineas((.060, .015), (1, 0), [(-.045, .040), (-.030, .066), (.000, .084), (.040, .093), (.080, .093), (.112, .087), (.134, .075), (.149, .056), (.156, .036)], [(-.045, -.010), (-.030, -.045), (.000, -.066), (.040, -.072), (.080, -.070), (.112, -.060), (.134, -.040), (.149, -.012), (.156, .010)],
             [(0, .030, .55, 2.0, 2.0), (.10, .054, .55, 2.1, 2.0), (.30, .070, .55, 2.3, 2.1), (.52, .0745, .52, 2.5, 2.2), (.72, .0715, .54, 2.6, 2.2), (.88, .060, .58, 2.5, 2.1), (1, .036, .6, 2.2, 2.0)], k=.02, n='craneo')
    b.huevo((.046, -.022, .076), (.031, .046, .056), k=.026, par=True, n='cachete')                                                                         # el cachete (masetero)
    b.huevo((.040, .010, .130), (.034, .026, .034), k=.022, par=True, n='pomulo')
    b.lineas((.200, -.010), (1, 0), [(.118, .022), (.152, .0185), (.180, .0185), (.208, .0220), (.232, .0270), (.246, .0240), (.252, .014)], [(.118, -.034), (.152, -.044), (.180, -.050), (.208, -.053), (.232, -.052), (.246, -.043), (.252, -.026)],
             [(0, .048, .5, 2.6, 2.4), (.35, .0520, .5, 3.0, 2.6), (.75, .0520, .45, 3.0, 2.6), (.94, .0460, .42, 2.8, 2.6), (1, .036, .4, 2.4, 2.4)], k=.018, n='hocico')
    b.huevo((.0275, -.029, .2230), (.0310, .0335, .0310), k=.014, par=True, n='belfo')                                                                      # las almohadillas de los bigotes
    b.lonja((.0420, -.032, .208), (.0490, -.045, .158), .036, .028, (1, 0, .15), .42, k=.016, par=True, n='belfo')                                         # el belfo que cuelga
    b.lonja((.0490, -.043, .160), (.0560, -.036, .108), .026, .022, (1, 0, .10), .45, k=.018, par=True, n='belfo')                                         # y la comisura que se mete en el cachete
    b.huevo((.0310, .0585, .1330), (.0250, .0125, .0170), rz(gr(-8)), k=.022, par=True, n='ceja')
    # el ojo: una cáscara sobre el globo y la abertura de almendra cavada en ella (los párpados salen solos)
    b.huevo(OJO, (R_OJO + .0036,) * 3, k=.010, par=True, n='parpado')
    b.huevo(OJO + MIRA * .017 + mo[1] * .0010, (.0142, .0092, .0150), mo, k=.0022, op='-', par=True, n='abertura'); b.huevo(OJO + MIRA * .014 - mo[0] * .0085 - mo[1] * .0022, (.0085, .0050, .0120), mo, k=.003, op='-', par=True, n='abertura')
    b.tubo([OJO + MIRA * .0125 + mo[0] * x + mo[1] * y for x, y in ((-.020, .006), (-.010, .0165), (.004, .0190), (.017, .0125), (.022, .002))], (0, 0), op='surco', am=.0044, k=.0036, par=True, n='arruga')   # el pliegue de arriba del párpado
    # surcos y arrugas
    b.hueso((0, .060, .152), (0, .099, .078), 0, 0, k=.0080, op='surco', am=.0050, n='surco')                                                               # la canal del medio de la frente
    b.hueso((0, .006, .254), (0, -.060, .246), 0, 0, k=.0040, op='surco', am=.0080, n='surco')                                                              # de la trufa al labio
    for y0, y1, z0, z1, a in ((.074, .088, .143, .118, .0042), (.088, .097, .126, .096, .0036)): b.tubo([(.004, y0, z0), (.020, y0 + .010, z0 - .006), (.040, y1 - .006, z1)], (0, 0), op='surco', am=a * 1.7, k=.0052, par=True, n='arruga')
    b.tubo([(.016, .022, .158), (.034, .010, .171), (.049, -.012, .170), (.057, -.036, .150)], (0, 0), op='surco', am=.0085, k=.0062, par=True, n='arruga')    # la que baja del escalón por el costado del hocico
    b.tubo([(.050, .000, .150), (.062, -.016, .138), (.066, -.036, .122)], (0, 0), op='surco', am=.0046, k=.0060, par=True, n='arruga')
    # la boca por dentro (la quijada va aparte)
    b.lonja((0, -.064, .080), (0, -.062, .210), .034, .037, (0, 1, 0), .60, k=.008, op='-', n='boca')
    b.sale()
def trufa(b):
    en_cabeza(b); b.caja((0, .0135, .2420), (.0245, .0165, .0135), .0120, k=.006, n='trufa'); b.huevo((.0130, .0115, .2480), (.0125, .0135, .0115), k=.006, par=True, n='trufa'); b.huevo((0, .0225, .2380), (.0210, .0110, .0150), k=.008, n='trufa')
    b.huevo((.0112, .0110, .2605), (.0060, .0050, .0060), k=.003, op='-', par=True, n='nariz'); b.hueso((.0160, .0080, .2570), (.0245, .0045, .2460), .0026, .0018, k=.003, op='-', par=True, n='nariz'); b.hueso((0, .020, .258), (0, -.005, .256), 0, 0, k=.0028, op='surco', am=.0030, n='nariz'); b.sale()
def ojos(b): en_cabeza(b); b.huevo(OJO, (R_OJO,) * 3, k=0, par=True, n='ojo'); b.sale()
QUIJ = v3(.052, -.012, .046); ABRE = gr(16)     # la quijada se esculpe abierta (así no se pega al belfo) y los movimientos la cierran
def en_quijada(b): b.entra(rx(ABRE).T, v3(0, QUIJ[1], QUIJ[2])); o = v3(0, QUIJ[1], QUIJ[2]); return lambda *a: v3(*a) - o
def quijada(b):
    en_cabeza(b); p = en_quijada(b)
    b.hueso(p(.040, -.042, .072), p(.0330, -.068, .195), .0135, .0185, k=.018, par=True, n='mandibula'); b.lonja(p(0, -.056, .085), p(0, -.070, .210), .030, .037, (0, 1, 0), .50, k=.018, n='mandibula')
    b.caja(p(0, -.0660, .2300), (.0400, .0205, .0250), .0195, k=.014, n='menton'); b.huevo(p(.0200, -.0590, .2400), (.0200, .0150, .0160), k=.016, par=True, n='menton')
    b.lonja(p(0, -.041, .100), p(0, -.044, .220), .024, .027, (0, 1, 0), .34, k=.006, op='-', n='cuna'); b.sale(); b.sale()
def red_oreja():
    """Del nacimiento al pliegue y a la punta (filas), del canto de adelante al de atrás (columnas)."""
    return np.array([[(.040, .080, .092), (.053, .079, .062), (.058, .064, .034), (.056, .046, .014)], [(.050, .094, .094), (.064, .096, .064), (.071, .082, .034), (.068, .060, .012)], [(.064, .098, .100), (.079, .095, .072), (.085, .080, .044), (.081, .056, .022)],
        [(.076, .082, .112), (.088, .072, .090), (.093, .056, .064), (.090, .038, .042)], [(.081, .050, .124), (.090, .040, .108), (.093, .026, .088), (.090, .012, .068)], [(.083, .018, .128), (.087, .010, .118), (.088, .002, .106), (.087, -.004, .094)], [(.0835, .001, .122), (.0845, -.004, .117), (.0850, -.008, .111), (.0850, -.010, .106)]], float)
def orejas(nu=22, nv=34):
    V, N, T, uv, lado = cb.lamina(red_oreja(), nu, nv, .0052, .40, (1, .2, 0)); V = cab(V); N = N @ Rc; Q = [(V, N, T)]; Q.append(cb.espejar(V, N, T)); return Q, uv, lado
def pata_del(b):
    e, h, r, m, d, p = (J[k] for k in ('esc', 'hum', 'rad', 'man', 'ded', 'pun'))
    b.lonja((.058, .628, .134), (.094, .482, .246), .040, .036, (1, 0, -.15), .50, k=.034, par=True, n='hombro')                                                     # supraespinoso (delante de la espina)
    b.lonja((.060, .618, .088), (.098, .478, .200), .046, .034, (1, 0, -.15), .50, k=.026, par=True, n='hombro')                                                    # infraespinoso (detrás)
    b.tubo([(.080, .615, .128), (.094, .560, .168), (.106, .500, .212)], (0, 0), op='surco', am=-.0032, k=.0075, par=True, n='hombro')                                # la espina de la escápula
    b.huevo((.096, .468, .250), (.030, .040, .034), k=.018, par=True, n='hombro')                                                                                     # la punta del hombro
    b.lonja((.088, .560, .072), (.104, .392, .080), .056, .036, (1, 0, 0), .56, k=.020, par=True, n='triceps'); b.lonja((.098, .500, .150), (.106, .400, .100), .044, .030, (1, 0, 0), .60, k=.016, par=True, n='triceps')   # tríceps: cabeza larga y lateral
    b.tubo([(.098, .490, .196), (.114, .440, .150), (.116, .390, .110)], (0, 0), op='surco', am=.0040, k=.0080, par=True, n='triceps')
    b.hueso(h + v3(0, 0, -.004), r + v3(0, .012, .010), .040, .034, k=.022, par=True, n='brazo'); b.hueso(h + v3(-.012, -.02, .006), r + v3(-.006, .01, .024), .028, .022, k=.018, par=True, n='brazo')
    b.hueso(r + v3(.002, .030, -.034), r + v3(0, -.006, -.010), .0165, .026, k=.014, par=True, n='codo')
    b.hueso(r, m, .038, .0232, k=.018, par=True, n='antebrazo'); b.lonja(r + v3(.011, -.010, .018), r + v3(.004, -.130, .013), .032, .018, (0, 0, 1), .8, k=.014, par=True, n='antebrazo'); b.lonja(r + v3(-.002, -.010, -.016), r + v3(0, -.120, -.010), .028, .013, (1, 0, 0), .8, k=.012, par=True, n='antebrazo')
    pass
    b.huevo(m + v3(0, .002, .004), (.0268, .026, .0255), k=.012, par=True, n='carpo'); b.huevo(m + v3(.002, -.014, -.020), (.0095, .0120, .0090), k=.008, par=True, n='carpo')
    b.hueso(m, d + v3(0, .006, 0), .0218, .0235, k=.012, par=True, n='mano'); pie(b, d, .0350)
def pie(b, d, an):
    """Pata de gato: cuatro dedos arqueados, con su nudillo y su yema."""
    b.huevo((d[0], .030, d[2] + .010), (an * .88, .024, .034), k=.012, par=True, n='pie'); b.huevo((d[0], .012, d[2] + .010), (an * .70, .012, .024), k=.008, par=True, n='yema')
    for x, z, r in ((-.0245, .026, .0128), (-.0090, .044, .0142), (.0090, .044, .0142), (.0245, .026, .0128)):
        b.hueso((d[0] + x * .82, .036, d[2] + z - .020), (d[0] + x, .0310, d[2] + z - .002), r * .80, r * .95, k=.005, par=True, n='pie'); b.hueso((d[0] + x, .0310, d[2] + z - .002), (d[0] + x * 1.02, .0135, d[2] + z + .009), r * .95, r * .88, k=.004, par=True, n='pie')
def pata_tra(b):
    f, t, m, d, p = (J[k] for k in ('fem', 'tib', 'met', 'dtr', 'ptr'))
    b.lonja((.060, .596, -.262), (.088, .470, -.235), .070, .078, (1, 0, 0), .50, k=.030, par=True, n='muslo')                                                       # glúteos y bíceps femoral
    b.lonja((.088, .490, -.228), (.102, .385, -.190), .074, .044, (1, 0, 0), .50, k=.022, par=True, n='muslo')
    b.lonja((.066, .575, -.200), (.096, .390, -.160), .046, .034, (1, 0, 0), .62, k=.022, par=True, n='muslo')                                                       # cuádriceps y tensor
    b.lonja((.058, .572, -.326), (.082, .372, -.250), .038, .030, (1, 0, 0), .74, k=.018, par=True, n='muslo')                                                       # semitendinoso (el borde de atrás)
    b.tubo([(.082, .585, -.300), (.104, .480, -.282), (.106, .400, -.250)], (0, 0), op='surco', am=.0034, k=.0140, par=True, n='muslo')
    b.tubo([(.070, .620, -.215), (.098, .510, -.188), (.110, .420, -.176)], (0, 0), op='surco', am=.0026, k=.0130, par=True, n='muslo')
    b.lonja((.066, .452, -.140), (.092, .392, -.150), .024, .026, (1, 0, 0), .40, k=.026, par=True, n='ijar')                                                         # el pliegue del ijar a la rodilla
    b.huevo(t + v3(0, .006, .010), (.031, .036, .030), k=.016, par=True, n='rodilla'); b.huevo(t + v3(.002, -.028, .008), (.018, .022, .016), k=.014, par=True, n='rodilla')
    b.hueso(t + v3(-.002, -.018, -.012), m + v3(0, .026, .012), .038, .0215, k=.020, par=True, n='pierna'); b.lonja(t + v3(.002, -.010, -.050), t + v3(-.004, -.105, -.118), .036, .015, (1, 0, 0), .72, k=.016, par=True, n='pierna')     # tibial y gemelos
    b.tubo([t + v3(-.004, -.085, -.112), t + v3(-.006, -.122, -.152), m + v3(0, .046, -.030)], (.0170, .0110, .0110), k=.010, par=True, n='tendon'); b.lonja(t + v3(-.006, -.095, -.095), m + v3(0, .040, -.012), .022, .014, (1, 0, 0), .42, k=.010, par=True, n='tendon')                       # el tendón de Aquiles, suelto del hueso
    b.hueso(m + v3(0, .042, -.026), m + v3(0, .000, -.008), .0145, .0195, k=.012, par=True, n='corvejon'); b.huevo(m + v3(0, .004, 0), (.0225, .028, .0250), k=.012, par=True, n='corvejon')
    b.hueso(m, d + v3(0, .004, 0), .0212, .0218, k=.010, par=True, n='caña'); pie(b, d, .0325)
def cola(b): b.tubo([J['cola'] + v3(0, -.012, .024), J['cola'] + v3(0, .014, -.020), J['cola'] + v3(0, .046, -.048), J['cola5']], (.034, .0255, .0205, .0150), k=.024, n='cola')
def barro(*f):
    b = Barro(); [g(b) for g in f]; return b
CUERPO = (tronco, cuello, pata_del, pata_tra, cola, cabeza)

# ------------------------------------------------------------------ el esqueleto
def esqueleto():
    E = cb.Esqueleto(); q = J; esp = lambda p: v3(p) * [-1, 1, 1]
    E.pon('raiz', None, q['raiz'], forma=[((-.045, .60, -.29), (.045, .60, -.29), .030), ((0, .58, -.32), (0, .58, -.22), .038)])
    E.pon('lomo_1', 'raiz', q['lomo_1'], forma=[((0, .60, -.165), (0, .60, -.095), .034), ((0, .52, -.17), (0, .49, -.095), .042)])
    E.pon('lomo_2', 'lomo_1', q['lomo_2'], forma=[((0, .59, -.060), (0, .59, .010), .034), ((0, .48, -.055), (0, .47, .010), .070)])
    E.pon('lomo_3', 'lomo_2', q['lomo_3'], forma=[((0, .59, .045), (0, .59, .105), .036), ((0, .47, .050), (0, .46, .105), .078), ((0, .40, .05), (0, .385, .11), .040)])
    E.pon('lomo_4', 'lomo_3', q['lomo_4'], forma=[((0, .60, .140), (0, .59, .195), .034), ((0, .48, .145), (0, .48, .215), .066), ((0, .40, .15), (0, .42, .25), .036)])
    E.pon('cuello_1', 'lomo_4', q['cuello_1'], forma=[((0, .625, .235), (0, .690, .275), .034)]); E.pon('cuello_2', 'cuello_1', q['cuello_2'], forma=[((0, .725, .300), (0, .775, .330), .034)])
    E.pon('cabeza', 'cuello_2', q['cabeza'], fin=cab((0, .02, .23)), forma=[(cab((0, .02, .03)), cab((0, .0, .20)), .034)]); E.pon('quijada', 'cabeza', cab((0, QUIJ[1], QUIJ[2])), fin=cab((0, -.12, .22)))
    a, c = cab((0, -.058, .110)), cab((0, -.103, .222)); E.pon('quijada_lengua_1', 'quijada', a); E.pon('quijada_lengua_2', 'quijada_lengua_1', a + (c - a) * .55); E.pon('quijada_lengua_3', 'quijada_lengua_2', a + (c - a) * .97, fin=a + (c - a) * 1.27 + v3(0, -.05, 0))
    for l, m in (('l', v3), ('r', esp)): R = red_oreja(); E.pon(f'cuelga_oreja_{l}_1', 'cabeza', m(cab(R[0, 1])), fin=m(cab(R[2, 1]))); E.pon(f'cuelga_oreja_{l}_2', f'cuelga_oreja_{l}_1', m(cab(R[2, 1] * .7 + R[2, 0] * .3)), fin=m(cab(R[6, 1])))
    for l, m in (('l', v3), ('r', esp)): E.pon(f'cuelga_belfo_{l}_1', 'cabeza', m(cab((.046, -.018, .170))), fin=m(cab((.047, -.070, .180))), forma=[(m(cab((.047, -.058, .165))), m(cab((.043, -.062, .205))), .006)])
    c0, c1 = q['cola'], q['cola5']; P = cb.curva([c0 + v3(0, 0, 0), c0 + v3(0, .022, -.024), c0 + v3(0, .046, -.048), c1], 6)
    for i in range(5): E.pon(f'cola_{i + 1}', 'raiz' if i == 0 else f'cola_{i}', P[i], fin=P[i + 1])
    for l, m in (('l', v3), ('r', esp)):
        n = f'pata_d{l}_'; E.pon(n + '1', 'lomo_4', m(q['esc']), forma=[(m((.070, .630, .115)), m((.092, .490, .225)), .016)]); E.pon(n + '2', n + '1', m(q['hum']), forma=[(m(q['hum'] + v3(.004, -.012, -.014)), m(q['rad'] + v3(.004, .030, .012)), .016)]); E.pon(n + '3', n + '2', m(q['rad']), forma=[(m(q['rad'] + v3(0, -.020, .002)), m(q['man'] + v3(0, .022, 0)), .012)]); E.pon(n + '4', n + '3', m(q['man']), forma=[(m(q['man'] + v3(0, -.014, .003)), m(q['ded'] + v3(0, .016, -.003)), .010)]); E.pon(f'dedos_d{l}', n + '4', m(q['ded']), fin=m(q['pun']), forma=[(m(q['ded'] + v3(-.014, -.010, .016)), m(q['ded'] + v3(-.014, -.014, .040)), .009), (m(q['ded'] + v3(.014, -.010, .016)), m(q['ded'] + v3(.014, -.014, .040)), .009)])
    for l, m in (('l', v3), ('r', esp)):
        n = f'pata_t{l}_'; E.pon(n + '1', 'raiz', m(q['fem']), forma=[(m(q['fem'] + v3(.008, -.030, .004)), m(q['tib'] + v3(-.004, .035, -.022)), .026)]); E.pon(n + '2', n + '1', m(q['tib']), forma=[(m(q['tib'] + v3(-.002, -.030, -.022)), m(q['met'] + v3(0, .040, .024)), .014)]); E.pon(n + '3', n + '2', m(q['met']), forma=[(m(q['met'] + v3(0, .030, -.022)), m(q['met'] + v3(0, .006, -.004)), .010), (m(q['met']), m(q['dtr'] + v3(0, .018, 0)), .010)]); E.pon(n + '4', n + '3', m(q['dtr']), fin=m(q['ptr']), forma=[(m(q['dtr'] + v3(-.013, -.010, .016)), m(q['dtr'] + v3(-.013, -.014, .040)), .009), (m(q['dtr'] + v3(.013, -.010, .016)), m(q['dtr'] + v3(.013, -.014, .040)), .009)])
    P0 = v3(0, .488, .338); E.pon('cuelga_placa_1', 'cuello_1', P0, fin=P0 + v3(0, -.05, .01)); E.pon('tela_panuelo_1', 'lomo_4', (0, .545, .330)); E.pon('tela_panuelo_2', 'tela_panuelo_1', (0, .475, .350), fin=(0, .410, .345))
    for nm, x in (('r', -.110), ('m', 0), ('l', .110)):
        for i, (z, y) in enumerate(((-.155, .665), (-.290, .650), (-.385, .615))): y_ = y - (.115 if x else 0); E.pon(f'tela_capa_{nm}_{i + 1}', 'lomo_1' if i == 0 else f'tela_capa_{nm}_{i}', (x, y_, z), fin=(x, y_ - .05, z - .07) if i == 2 else None)
    return E.cerrar()

# ------------------------------------------------------------------ la pintura
C = {k: hexa(v) for k, v in dict(leon='#94704f', claro='#bf9f7b', palido='#dbcaad', hondo='#4a3426', lomo='#281b14', blanco='#ece6da', sucio='#b9ab95', mascara='#17110e', trufa='#120e0e', oreja='#4b3426', oreja2='#1f1511', rosa='#c0646a', boca='#3b1719', barro='#5a4532', iris='#3a2012', diente='#e6dcc4').items()}
def capa(c, d, k): k = np.clip(k, 0, 1)[:, None]; return c * (1 - k) + np.asarray(d) * k
def pintar(V, N, hon):
    """Color (sRGB) y materia de la piel de Thor en cada punto. Manchas grandes primero: a 50 puntos de largo eso es lo que se ve."""
    X = np.abs(V[:, 0]); y, z = V[:, 1], V[:, 2]; n1, n2, n3 = ru(V, 9, 3, 1), ru(V, 26, 2, 4), ru(V, (150, 60, 45), 2, 7); h = a_cab(V); hx = np.abs(h[:, 0]); hy, hz = h[:, 1], h[:, 2]; es_cab = sua(-.030, .010, hz) * sua(-.085, -.070, hy)
    c = np.tile(C['leon'], (len(V), 1)); arriba = sua(.10, .95, N[:, 1])
    silla = np.clip(sua(.02, .60, N[:, 1]) * sua(.535, .600, y) * 1.05 + .42 * sua(.48, .62, y) * sua(-.35, .25, N[:, 1]), 0, 1) * sua(-.375, -.300, z)                  # la silla oscura del lomo: es lo que se ve desde arriba
    c = capa(c, C['lomo'], .90 * silla * (.86 + .5 * n1 + .3 * n2)); c = capa(c, C['claro'], .85 * sua(.15, -.55, N[:, 1]) * sua(.30, .42, y)); c = capa(c, C['claro'], .60 * sua(.47, .39, y) * sua(.31, .345, y) * sua(.125, .100, X) * sua(.45, .05, N[:, 1]) * sua(-.17, -.12, z)); c = capa(c, C['claro'], .55 * sua(-.27, -.345, z) * sua(.34, .44, y) * sua(.640, .615, y)); c = capa(c, C['lomo'], .7 * sua(-.335, -.365, z) * sua(.625, .650, y)); c = capa(c, C['claro'], .45 * np.exp(-((z + .02) / .13) ** 2) * sua(.56, .44, y) * sua(.30, .38, y)); c = capa(c, C['palido'], .92 * sua(.090, .040, X) * sua(-.1, -.7, N[:, 1]) * sua(.30, .36, y))
    c = capa(c, C['hondo'], .78 * sua(.375, .235, y + .02 * n1) * (.85 + .4 * n1)); c = capa(c, C['hondo'], .45 * sua(.080, .105, X) * sua(.50, .42, y) * sua(.34, .40, y) * sua(-.30, -.20, z) * sua(-.12, -.20, z)); c = c * (1 + .10 * n1 + .07 * n2 + .13 * n3 + .30 * np.minimum(hon, 0) + .12 * np.maximum(hon, 0))[:, None]
    # medias, pecho y garganta blancos, con el borde irregular
    b = .012 * n1 + .010 * n2; media_d = sua(.192, .172, y + b * 1.6 + .10 * (z - .11)) * sua(-.02, .02, z); media_t = sua(.150, .132, y + b * 1.4) * sua(.02, -.02, z)
    pecho = sua(.066, .050, X + b * 1.2 - .10 * (.47 - y).clip(0, .06)) * sua(.30, .37, y) * sua(.20, .245, z - .55 * (.40 - y).clip(0, 1)) * (es_cab < .5) * sua(-.25, .10, N[:, 2] - .5 * (y > .62)); garganta = sua(.030, .018, X + b) * sua(.52, .56, y) * sua(.05, .35, N[:, 2]) * sua(.25, .30, z) * (1 - es_cab); panza = sua(.040, .022, X + b) * sua(-.75, -.92, N[:, 1]) * sua(.32, .335, y) * .8
    w = np.clip(np.maximum.reduce([media_d, media_t, pecho, garganta, panza]), 0, 1); c = capa(c, C['blanco'] * (1 + .05 * n3)[:, None], w)
    # la cara: máscara negra, antifaz, la lista blanca y el mentón
    bh = .006 * n2 + .004 * ru(V, 60, 2, 3); hocico = sua(.142, .158, hz + bh - .10 * (hy + .01).clip(-.05, .02)) * es_cab; labio = sua(-.030, -.046, hy + bh) * sua(.090, .125, hz) * es_cab
    do = np.linalg.norm((np.stack([hx, hy, hz], 1) - OJO) * [1, 1.15, .9], axis=1); antifaz = sua(.034, .0215, do + bh) * es_cab; m = np.maximum.reduce([hocico, labio, antifaz * .92]); c = capa(c, C['mascara'] * (1 + .25 * n2 + .2 * n3)[:, None], m * .96)
    lista = sua(.0148, .0112, hx + .35 * bh - .0035 * sua(.10, .20, hz)) * sua(.070, .100, hz + .4 * bh) * sua(.004, .016, hy) * es_cab; c = capa(c, C['blanco'], lista * .97); c = capa(c, C['hondo'], .62 * es_cab * sua(.050, .088, hy) * (1 - lista) * (1 - m) * (.85 + .5 * n1))
    c = capa(c, C['boca'], sua(-.55, -.8, h @ np.array([0, 0, 0]) + N @ (Rc.T @ v3(0, 1, 0))) * sua(.050, .038, hx) * sua(.07, .10, hz) * sua(-.066, -.060, hy) * es_cab)
    # el barro del Páramo en las patas
    ba = sua(.075, .012, y + .030 * n1 + .012 * n2); c = capa(c, C['barro'], ba * .62); asp = .56 + .10 * n1 + .05 * n2 - .10 * arriba; asp = np.where(m > .5, asp - .06, asp) + .15 * ba
    return np.clip(c, 0, 1), np.stack([np.clip(asp, .3, .95), 0 * y, .06 + 0 * y, 0 * y], 1)

# ------------------------------------------------------------------ todo junto
def partes_de(E, H, W):
    """La parte del cuerpo de cada punto, por el hueso que más manda (la pata de adelante es el brazo, la de atrás el muslo)."""
    d = {}
    for i, n in enumerate(E.n): d[i] = 0 if n.startswith(('raiz', 'lomo', 'cola', 'tela', 'cuelga_placa')) else 1 if n.startswith(('cuello_2', 'cabeza', 'quijada', 'cuelga')) else 0 if n.startswith('cuello') else (2 if 'l' in n[6:8] else 4) + (0 if n[-1] in '12' else 1) if n.startswith('pata_d') else (6 if 'l' in n[6:8] else 8) + (0 if n[-1] == '1' else 1) if n.startswith('pata_t') else (3 if n.endswith('l') else 5)
    m = np.array([d[i] for i in range(len(E))]); return m[H[np.arange(len(H)), W.argmax(1)]]
def malla(h=.0035, puntos=4300, con_equipo=True):
    E = esqueleto(); L = []; b = barro(*CUERPO); V, N, T = b.cocer(h); col, mat = pintar(V, N, cb.hondura(V, N, T)); hc = a_cab(V); fino = 1 + 1.15 * sua(-.02, .04, hc[:, 2]) * sua(-.10, -.07, hc[:, 1]) + .45 * sua(.09, .05, V[:, 1]) + .25 * sua(.34, .28, V[:, 1]) + .75 * np.exp(-(np.linalg.norm(np.stack([np.abs(V[:, 0]), V[:, 1], V[:, 2]], 1) - (J['met'] + v3(0, .02, -.01)), axis=1) / .050) ** 2)
    X, Nn, F, D = cb.pareja(V, N, T, puntos, fino, dict(col=cb.lineal(col), mat=mat)); X = X.copy(); quien = [n for n in E.n if not n.startswith(('quijada', 'cuelga_oreja', 'cuelga_placa', 'tela'))]; H, W = cb.pesos_por_dentro(E, b.d, X, F, quien, h=.009, blando=.50, base=.004)
    L.append(cb.Trozo(X, Nn, F, cb.srgb(D['col']), D['mat'], H, W, partes_de(E, H, W), nombre='cuerpo'))
    V, N, T = barro(trufa).cocer(.002); X, Nn, F, _ = cb.pareja(V, N, T, 90); L.append(cb.Trozo(X, Nn, F, C['trufa'], (.24, 0, 0, 0), *cb.pegado(len(X), E['cabeza']), parte=1, nombre='trufa'))
    # ojos: iris pardo más claro abajo, pupila, el borde negro y un puntito de luz del mismo lado en los dos (es lo que los hace vivos)
    V, N, T = cb.esfera(8, 14); V = V * R_OJO; Mo = MARCO_OJO; ang = np.degrees(np.arccos(np.clip(uni(V)[:, 2], -1, 1))); u_ = uni(V)
    for s in (1, -1):
        c = capa(np.tile(C['iris'], (len(V), 1)), hexa('#6e4020'), sua(.10, -.55, u_[:, 1]) * .9); c = capa(c, hexa('#070404'), sua(33, 25, ang)); c = capa(c, hexa('#0c0706'), sua(56, 66, ang)); Q = cab(OJO + V @ Mo); NQ = (u_ @ Mo) @ Rc; TT = T
        if s < 0: Q, NQ, TT = cb.espejar(Q, NQ, T)
        L.append(cb.Trozo(Q, NQ, TT, c, (.06, 0, 0, 0), *cb.pegado(len(Q), E['cabeza']), parte=1, nombre='ojo'))
        d_ = uni(v3(-.36 * s, .40, .84)); F_ = eje(d_); an = np.linspace(0, 2 * math.pi, 7)[:-1]; pl = np.concatenate([[d_ * 1.045], [d_ * 1.02 + (F_[0] * math.cos(a_) + F_[1] * math.sin(a_)) * .24 for a_ in an]]) * R_OJO; Tl = np.array([(0, 1 + k, 1 + (k + 1) % 6) for k in range(6)], np.int32); Q = cab(OJO + pl @ Mo); NQ = np.tile((d_ @ Mo) @ Rc, (7, 1))
        if s < 0: Q, NQ, Tl = cb.espejar(Q, NQ, Tl)
        L.append(cb.Trozo(Q, NQ, Tl, (1.0, .97, .90), (.3, 0, 0, .30), *cb.pegado(7, E['cabeza']), parte=1, nombre='brillo'))
    # quijada, lengua y dientes
    V, N, T = barro(quijada).cocer(.003); hq = a_cab(V); n2 = ru(V, 30, 2, 5); c = np.tile(C['mascara'], (len(V), 1)); arr = N @ (Rc.T @ (rx(ABRE).T.T @ v3(0, 1, 0))); c = capa(c, C['blanco'] * .93, sua(.175, .190, hq[:, 2] + .006 * n2) * sua(.034, .028, np.abs(hq[:, 0]))); c = capa(c, C['boca'], sua(.35, .7, arr) * sua(.034, .028, np.abs(hq[:, 0])) * sua(.205, .195, hq[:, 2])); X, Nn, F, D = cb.pareja(V, N, T, 260, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), (.5, 0, .05, 0), *cb.pegado(len(X), E['quijada']), parte=1, nombre='quijada'))
    a, c2 = E.pos('quijada_lengua_1'), cab((0, -.103, .222)); red = []; ab = cab((0, -1, 0)) - J['cabeza']; ab = ab / np.linalg.norm(ab)
    for u, w, al, cae in ((0, .020, .002, 0), (.30, .026, .006, 0), (.62, .028, .007, 0), (.88, .027, .006, .004), (1.06, .025, .002, .018), (1.20, .020, -.002, .040), (1.27, .010, -.003, .054)): p = a + (c2 - a) * u + ab * cae; red.append([p + v3(-w, al + .003, 0), p + v3(0, al, 0), p + v3(w, al + .003, 0)])
    V, N, T, uv, la = cb.lamina(red, 4, 9, .009, .5, (0, 1, 0)); u = ((V - a) @ (c2 - a)) / ((c2 - a) @ (c2 - a)); w1, w3 = 1 - sua(.42, .68, u), sua(.90, 1.04, u); L.append(cb.Trozo(V, N, T, capa(np.tile(C['rosa'], (len(V), 1)), C['rosa'] * .55, sua(.35, 0, u)), (.30, 0, .35, 0), np.tile([[E['quijada_lengua_1'], E['quijada_lengua_2'], E['quijada_lengua_3'], 0]], (len(V), 1)), np.stack([w1, 1 - w1 - w3, w3, w1 * 0], 1), parte=1, nombre='lengua'))
    # dientes: los colmillos de los dos lados y la fila de abajo, que en esta raza asoma
    D = []; Rq = rx(ABRE) @ np.eye(3); oq = v3(0, QUIJ[1], QUIJ[2]); aq = lambda p: cab(oq + (v3(p) - oq) @ rx(ABRE).T)
    for sg in (1, -1):
        D.append((cb.cono(cab((sg * .0330, -.046, .222)), cab((sg * .0340, -.073, .226)), .0058, 5), 'cabeza')); D.append((cb.cono(aq((sg * .0290, -.054, .234)), aq((sg * .0300, -.029, .236)), .0056, 5), 'quijada'))
        for i in range(3): D.append((cb.cono(cab((sg * (.0385 + .0020 * i), -.050, .200 - .020 * i)), cab((sg * (.0385 + .0020 * i), -.064, .200 - .020 * i)), .0062, 4), 'cabeza'))
    for x in (-.017, -.0057, .0057, .017): D.append((cb.cono(aq((x, -.055, .241)), aq((x, -.041, .243)), .0050, 4), 'quijada'))
    for (V, N, T), hu in D: L.append(cb.Trozo(V, N, T, C['diente'], (.32, 0, .1, 0), *cb.pegado(len(V), E[hu]), parte=1, nombre='dientes'))
    # orejas
    Q, uv, la = orejas(5, 9); v = uv[:, 1]; bor = np.minimum(uv[:, 0], 1 - uv[:, 0]) * 2; co = capa(np.tile(C['oreja'], (len(uv), 1)), C['oreja2'], np.maximum(sua(.55, 1.0, v), sua(.35, 0, bor) * .8)); co = np.where(la[:, None] > .5, co, co * .5 + hexa('#6d4038') * .5)
    for (V, N, T), l in zip(Q, 'lr'): w = sua(.62, .30, v); L.append(cb.Trozo(V, N, T, co, (.6, 0, .30, 0), np.tile([[E[f'cuelga_oreja_{l}_1'], E[f'cuelga_oreja_{l}_2'], E['cabeza'], 0]], (len(V), 1)), np.stack([w * sua(.02, .22, v), 1 - w, w * (1 - sua(.02, .22, v)), w * 0], 1), parte=1, nombre='oreja'))
    base = list(L); eq = equipo(E, L[0]) if con_equipo else []; L += eq
    for p, ao in zip(base, cb.oclusion([(p.V, p.N, p.T) for p in base], .010, .30)): p.ao = ao
    for g in range(1, 7):
        q = [p for p in eq if p.grupo[0] == g]
        for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q + base], .010, .22) if q else []): p.ao = ao
    return E, L
# ------------------------------------------------------------------ lo que lleva puesto (grupos: 1 collar azul, 2 pañuelo, 3 cuero, 4 malla, 5 placas, 6 la barda de la Casa GG)
A = {k: hexa(v) for k, v in dict(azul='#274f9c', azul2='#1b376f', oro='#c8963a', oro2='#8a6224', rojo='#8a2c22', rojo2='#5e1c17', cuero='#3d2718', cuero2='#a88254', cuero3='#6d4a2c', bronce='#c08d49', malla='#777f88', acero='#949da7', acero2='#6b737d', forro='#27324c', esmalte='#24458a', esmalte2='#16305f', lana='#7d8a86').items()}
EJE_CUELLO = uni(v3(0, .78, .62))
def molde():
    """El cuerpo sin patas y alisado: sobre él se cortan las armaduras."""
    b = Barro(); tronco(b); cuello(b); b.A = [f for f in b.A if f[1] < 3]; b.nom = {}
    b.lonja((.060, .612, .100), (.096, .478, .226), .056, .044, (1, 0, -.15), .50, k=.040, par=True); b.lonja((.088, .560, .080), (.102, .420, .092), .054, .044, (1, 0, 0), .56, k=.040, par=True); b.huevo((.092, .470, .246), (.034, .046, .040), k=.03, par=True); b.lonja((.060, .600, -.255), (.088, .500, -.235), .070, .072, (1, 0, 0), .52, k=.04, par=True); return b
def une_s(a, b, k): h = np.clip(k - np.abs(a - b), 0, None) / k; return np.minimum(a, b) - h ** 3 * k / 6
def corta(a, b, k=.004): return -une_s(-a, -b, k)
def lona(off, gr_): return lambda d: np.abs(d - off) - gr_ / 2
def al_tronco(E, H, W):
    """Lo que va sobre el lomo no sigue a las patas: lo de la paletilla pasa al pecho y lo del muslo a la grupa."""
    m = np.arange(len(E)); 
    for i, n in enumerate(E.n):
        if n.startswith(('pata_d', 'dedos_d')): m[i] = E['lomo_4']
        elif n.startswith(('pata_t', 'cola')): m[i] = E['raiz']
        elif n.startswith(('cabeza', 'cuello_2')): m[i] = E['cuello_2']
    Q = np.zeros((len(H), len(E))); [np.add.at(Q, (np.arange(len(H)), m[H[:, k]]), W[:, k]) for k in range(4)]; return cb.cuatro(Q, np.arange(len(E)))
def equipo(E, cuerpo):
    """Todas las piezas puestas, cada una con su grupo."""
    L = []; b = molde(); campo = b.d; Hb, Wb = al_tronco(E, cuerpo.H, cuerpo.W); de = lambda V: cb.pesos_de(V, cuerpo.V, Hb, Wb)
    def pon(V, N, T, col, mat, H, W, g, tela=0, nombre='', parte=10): L.append(cb.Trozo(V, N, T, np.clip(col, 0, 1), mat, H, W, parte, g, tela, nombre=nombre))
    def pieza(f, caja, n, col, mat, g, H=None, fino=None, h=.005, adentro=.004, nombre='', pinta=None, tela=0):
        V, N, T = cb.cascara(campo, f, caja, h, adentro); c = np.tile(col, (len(V), 1)) if pinta is None else pinta(V, N); m = np.tile(mat, (len(V), 1)) if not callable(mat) else mat(V, N); X, Nn, F, D = cb.pareja(V, N, T, n, fino(V, N) if fino else None, dict(c=cb.lineal(np.clip(c, 0, 1)), m=m)); HW = de(X) if H is None else cb.pegado(len(X), E[H]) if isinstance(H, str) else H(X); pon(X, Nn, F, cb.srgb(D['c']), D['m'], *HW, g, tela, nombre)
    # --- el collar: correa ancha, hebilla y la placa de oro que cuelga (se mueve sola)
    def rayo(f, c, u):
        s = np.linspace(.03, .20, 86); d = f(c + u * s[:, None]); i = int(np.argmax(d > 0)); return s[i] if d[i] > 0 else .20
    def cuello_en(t):
        """El contorno del cuello a la altura t: centro, marco, ángulos y radios."""
        c = mez(v3(0, .575, .222), v3(0, .742, .336), t); F = eje(EJE_CUELLO, (0, 1, 0)); an = np.linspace(0, 2 * math.pi, 33)[:-1]; return c, F, an, np.array([rayo(campo, c, F[0] * math.cos(a) + F[1] * math.sin(a)) for a in an])
    def correa(t, ancho, grueso, col, mat, g, n=22, suelto=.003, hueso='cuello_1'):
        c, F, an, r = cuello_en(t); R = lambda a: np.interp(a % (2 * math.pi), np.r_[an, 2 * math.pi], np.r_[r, r[0]]) + suelto; V, N, T = cb.anillo(c, EJE_CUELLO, 1, 1, ancho, grueso, n, (0, 1, 0), lambda a: (R(a), R(a))); pon(V, N, T, col, mat, *cb.pegado(len(V), E[hueso]), g, nombre='correa'); u = F[1] * -1; return c + u * (R(1.5 * math.pi) + grueso), F
    def medalla(p, r, col, canto, g, brillo=.0):
        F = eje(uni(v3(0, .30, 1)), (0, 1, 0)); c = p + v3(0, -r - .008, .006); an = np.linspace(0, 2 * math.pi, 11)[:-1]; V = [c + F[2] * .005] + [c + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r * .78 + F[2] * .004 for a in an] + [c + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r + F[2] * .0025 for a in an] + [c + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r - F[2] * .003 for a in an]; T = []; m = 10
        for i in range(m): j = (i + 1) % m; T += [(0, 1 + i, 1 + j), (1 + i, 1 + m + i, 1 + m + j), (1 + i, 1 + m + j, 1 + j), (1 + m + i, 1 + 2 * m + i, 1 + 2 * m + j), (1 + m + i, 1 + 2 * m + j, 1 + m + j)]
        V = np.array(V); T = np.array(T, np.int32); k = np.tile(col, (len(V), 1)); k[1 + m:] = canto; pon(V, cb.normales_malla(V, T), T, k, np.array([[.28, .9, 0, brillo]]), *cb.pegado(len(V), E['cuelga_placa_1']), g, nombre='placa')
    p, F = correa(.44, .036, .0065, A['azul'], (.55, 0, .02, 0), 1, 28); medalla(p, .0200, A['oro'], A['oro2'], 1); hb = cuello_en(.44); V, N, T = cb.anillo(hb[0] + hb[1][1] * (np.interp(math.pi / 2, hb[2], hb[3]) + .011) , hb[1][1], .016, .018, .008, .004, 8, EJE_CUELLO); pon(V, N, T, A['acero'], (.35, .9, 0, 0), *cb.pegado(len(V), E['cuello_1']), 1, nombre='hebilla')
    # --- el pañuelo rojo: el rollo y el pico sobre el pecho
    correa(.30, .036, .015, A['rojo'], (.85, 0, .15, 0), 2, 20, .001); red = []
    for v, w, cae in ((0, 1.0, 0), (.25, .90, .045), (.5, .68, .092), (.75, .38, .136), (1, .05, .176)):
        fila = []
        for u in (-1, -.5, 0, .5, 1): x = .108 * w * u; y = .566 - cae + .018 * abs(u) * (1 - v); z = float(cb.rayos(campo, [(x, y, .15)], [(0, 0, 1)])[0]) + .15; fila.append(v3(x, y, max(z, .20) + .011 + .008 * v))
        red.append(fila)
    V, N, T, uv, la = cb.lamina(red, 8, 9, .004, .6, (0, 0, 1)); v = uv[:, 1]; w2 = sua(.35, .85, v); cc = np.where((np.minimum(np.minimum(uv[:, 0], 1 - uv[:, 0]) * 2 * (1 - v), 1 - v) < .10)[:, None], hexa('#b79a72'), A['rojo'] * (1 - .25 * sua(0, .3, .3 - v))[:, None]); pon(V, N, T, cc, (.88, 0, .25, 0), np.tile([[E['lomo_4'], E['tela_panuelo_1'], E['tela_panuelo_2'], 0]], (len(V), 1)), np.stack([1 - sua(0, .35, v), sua(0, .35, v) * (1 - w2), w2 * sua(0, .35, v), v * 0], 1), 2, .5, 'panuelo')
    # --- planchas trazadas con rayos sobre el cuerpo: cantos limpios y ribete nítido
    def lomera(z1, z0, am, col, mat, g, of=(.012, .012), nu=9, rib=None, ancho_rib=.013, yc=.545, filas=2, hueso=None, nombre='', manchas=None, tela=0, borde_lat=None):
        """Una franja que cruza el lomo de z1 (adelante) a z0, hasta el ángulo `am` (número o f(z)) a cada lado. of: cuánto se despega adelante y atrás. rib: color del ribete de atrás."""
        largo = abs(z1 - z0); vs = list(np.linspace(0, 1, filas + 1)); us = np.linspace(-1, 1, nu)
        if rib is not None: e = ancho_rib / largo; vs = [q for q in vs if q < 1 - e * 1.5] + [1 - e * 1.12, 1 - e, 1]
        if borde_lat is not None: us = np.r_[-1, -.90, -.88, np.linspace(-.7, .7, nu - 4), .88, .90, 1]
        vs = np.array(vs); Z = z1 + (z0 - z1) * vs; am_ = np.array([am(z) if callable(am) else am for z in Z]); an = us[None] * am_[:, None]; C_ = np.stack([an * 0, an * 0 + (yc if not callable(yc) else 0), np.repeat(Z[:, None], len(us), 1)], -1); D_ = np.stack([np.sin(an), np.cos(an), an * 0], -1); r = cb.rayos(campo, C_, D_).reshape(an.shape); r = np.maximum(r, .05); P_ = C_ + D_ * (r + (of[0] + (of[1] - of[0]) * vs)[:, None])[..., None]; co = np.tile(np.asarray(col, float), P_.shape[:2] + (1,))
        if manchas is not None: co = co * manchas(P_.reshape(-1, 3)).reshape(P_.shape[:2] + (1,))
        if rib is not None: co[vs >= 1 - e * 1.01] = rib
        if borde_lat is not None: co[:, np.abs(us) >= .899] = borde_lat
        V, N, T, K = cb.losa(P_, co, hacia=D_); pon(V, N, T, K, mat, *(de(V) if hueso is None else cb.pegado(len(V), E[hueso])), g, tela, nombre)
    def frontal(us, vs, pt, col, mat, g, of, borde=None, ne=1, nombre='', hueso=None, dirz=(0, 0, 1), base=.12, manchas=None, extra=None, sg=1):
        """Una plancha mirada de frente o de costado: pt(u, v) da el punto de partida del rayo; los `ne` cantos de afuera llevan el ribete."""
        P0_ = np.array([[pt(u, v) for u in us] for v in vs], float); D_ = np.tile(uni(v3(dirz)), P0_.shape[:2] + (1,)); r = cb.rayos(campo, P0_, D_).reshape(P0_.shape[:2]); P_ = P0_ + D_ * (r + of)[..., None]
        if extra is not None: P_ = P_ + D_ * extra(np.asarray(us)[None], np.asarray(vs)[:, None])[..., None]
        co = np.tile(np.asarray(col, float), P_.shape[:2] + (1,)); 
        if manchas is not None: co = co * manchas(P_.reshape(-1, 3)).reshape(P_.shape[:2] + (1,))
        if borde is not None: co[:ne] = borde; co[-ne:] = borde; co[:, :ne] = borde; co[:, -ne:] = borde
        V, N, T, K = cb.losa(P_, co, hacia=D_); pon(V, N, T, K, mat, *(de(V) if hueso is None else cb.pegado(len(V), E[hueso])), g, nombre=nombre)
    con_borde = lambda n, e: np.r_[0, e, e * 1.18, np.linspace(0, 1, n)[1:-1], 1 - e * 1.18, 1 - e, 1]
    pel = lambda k, f_, s_: lambda P: 1 + k * ru(P, f_, 3, s_)
    # el peto de cuero del explorador: manta, pechera, cinchas, dos alforjas y la cobija enrollada
    CU = (.62, 0, .04, 0); am_c = lambda z: 1.42 - .62 * math.exp(-((z - .125) / .055) ** 2)
    lomera(.160, -.130, am_c, A['cuero'], CU, 3, (.010, .012), 13, A['cuero2'], .014, filas=6, nombre='manta', manchas=pel(.30, 14, 21), borde_lat=A['cuero2'])
    frontal(con_borde(5, .10), con_borde(5, .08), lambda u, v: ((u - .5) * (.150 + .040 * (1 - v)), .588 - .190 * v, .12), A['cuero'], CU, 3, .010, A['cuero2'], 2, 'pechera', manchas=pel(.28, 16, 22))
    def cincha(z, col, mat, g, ancho, of, n=20, nombre='cincha', yc=.52):
        an = np.arange(n) * 2 * math.pi / n; C_ = np.tile(v3(0, yc, z), (n, 1)); D_ = np.stack([np.sin(an), np.cos(an), an * 0], 1); r = cb.rayos(campo, C_, D_); P_ = np.stack([C_ + D_ * (r + of)[:, None] + v3(0, 0, w) for w in (ancho / 2, -ancho / 2)]); V, N, T, K = cb.losa(P_, np.tile(col, (2, n, 1)), .006, True, np.stack([D_, D_])); pon(V, N, T, K, mat, *de(V), g, nombre=nombre)
    cincha(.030, A['cuero2'], CU, 3, .024, .016); cincha(-.092, A['cuero2'], CU, 3, .020, .016)
    for sg in (1, -1):
        s_ = Barro(); s_.caja((sg * .1360, .508, -.034), (.0270, .0540, .0620), .017, rz(sg * gr(-5)), k=.01); s_.caja((sg * .1480, .546, -.034), (.0190, .0240, .0660), .010, rz(sg * gr(-9)), k=.004); V, N, T = s_.cocer(.0045); c = capa(np.tile(A['cuero3'], (len(V), 1)) * (1 + .25 * ru(V, 18, 3, 23))[:, None], A['cuero2'], np.maximum(sua(.529, .524, V[:, 1]) * sua(.518, .523, V[:, 1]), sua(.012, .009, np.abs(V[:, 2] + .034)) * sua(.498, .508, V[:, 1]))); X, Nn, F, D = cb.pareja(V, N, T, 125, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); pon(X, Nn, F, cb.srgb(D['c']), (.62, 0, .03, 0), *cb.pegado(len(X), E['lomo_2']), 3, nombre='alforja'); V, N, T = cb.cono(v3(sg * .156, .518, -.034), v3(sg * .177, .517, -.034), .0090, 6, .8); pon(V, N, T, A['bronce'], (.35, .9, 0, 0), *cb.pegado(len(V), E['lomo_2']), 3, nombre='hebilla')
    s_ = Barro(); s_.hueso((-.100, .690, -.130), (.100, .690, -.130), .035, .035, k=.01); [s_.hueso((x_, .690, -.130), (x_ + .010, .690, -.130), .0385, .0385, k=.003) for x_ in (-.062, .052)]; V, N, T = s_.cocer(.0045); X_ = np.abs(V[:, 0]); c = np.tile(A['lana'], (len(V), 1)) * (1 + .18 * np.sin(np.arctan2(V[:, 1] - .690, V[:, 2] + .130) * 3 + X_ * 30) + .2 * ru(V, 25, 2, 24))[:, None]; c = capa(c, A['cuero2'], sua(.009, .006, np.abs(X_ - .057))); X, Nn, F, D = cb.pareja(V, N, T, 120, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); X[:, 1] -= .006; pon(X, Nn, F, cb.srgb(D['c']), (.9, 0, .06, 0), *cb.pegado(len(X), E['lomo_1']), 3, nombre='cobija')
    # la malla del guardián: cota con el ruedo en picos sobre su forro azul, gola y hombreras de acero
    dado = np.random.default_rng(8); chispa = lambda P: 1 + .34 * (dado.random(len(P)) - .45) + .18 * ru(P, 9, 2, 32); MA = (.42, .50, .02, 0); am_m = lambda z: 1.78 - .86 * math.exp(-((z - .118) / .050) ** 2) - .25 * sua(-.10, -.21, z)
    zs = np.linspace(.200, -.215, 19); pico = lambda z: am_m(z) + .085 * (1 if int(round((.200 - z) / (.415 / 18))) % 2 else -1)
    lomera(.196, -.208, lambda z: am_m(z) + .10, A['forro'], (.88, 0, .12, 0), 4, (.007, .008), 11, filas=9, nombre='forro', tela=.2); us = np.linspace(-1, 1, 17); an = np.array([[u * pico(z) for u in us] for z in zs]); C_ = np.stack([an * 0, an * 0 + .545, np.repeat(zs[:, None], 17, 1)], -1); D_ = np.stack([np.sin(an), np.cos(an), an * 0], -1); r = cb.rayos(campo, C_, D_).reshape(an.shape); P_ = C_ + D_ * (r + .015)[..., None]; V, N, T, K = cb.losa(P_, np.tile(A['malla'], an.shape + (1,)) * chispa(P_.reshape(-1, 3)).reshape(an.shape + (1,)), hacia=D_); pon(V, N, T, K, MA, *de(V), 4, .1, 'cota')
    frontal(np.linspace(0, 1, 8), np.linspace(0, 1, 9), lambda u, v: ((u - .5) * (.190 + .030 * math.sin(math.pi * v)), .612 - .215 * v - (.014 if (int(round(u * 7)) % 2 and v > .95) else 0), .10), A['malla'], MA, 4, .0145, None, 0, 'gola', manchas=chispa); correa(.20, .060, .010, A['malla'], MA, 4, 22, .004); correa(.305, .014, .0135, A['bronce'], (.35, .9, 0, 0), 4, 22, .004)
    cincha(.022, A['cuero'], CU, 4, .030, .0215)
    def hombrera(sg, col, canto, mat, g):
        """Tres láminas que se montan sobre el hombro y siguen a la paletilla."""
        for k, (y0, y1, a0, a1) in enumerate(((.596, .528, .064, .084), (.540, .476, .080, .088), (.488, .430, .080, .062))):
            us = np.linspace(-1, 1, 7); vs = np.array([0, .74, .80, 1]); F_ = eje(v3(sg, .10, .18), (0, 1, 0)); P_ = np.zeros((4, 7, 3)); D_ = np.zeros((4, 7, 3)); co = np.tile(np.asarray(col, float) * (1 - .06 * k), (4, 7, 1)); co[2:] = canto
            for j, v in enumerate(vs):
                y = mez(y0, y1, v); a = mez(a0, a1, v)
                for i_, u in enumerate(us): zc = .160 + (.60 - y) * .42; P_[j, i_] = (sg * .03, y - .020 * u * u * (1 if k == 2 else .35), zc + u * a); D_[j, i_] = (sg, 0, 0)
            r = cb.rayos(campo, P_, D_).reshape(4, 7); r = np.maximum(r, r.max() * .60); P_ = P_ + D_ * (r + .017 + .0075 * vs[:, None] - .004 * k + .014 * (1 - us[None] ** 2))[..., None]; V, N, T, K = cb.losa(P_, co, .010, hacia=D_); pon(V, N, T, K, mat, *cb.pegado(len(V), E[f"pata_d{'l' if sg > 0 else 'r'}_1"]), g, nombre='hombrera')
    for sg in (1, -1): hombrera(sg, A['acero'], A['bronce'], (.32, .60, 0, 0), 4)
    # la barda de placas, y la misma en azul y oro con capa
    bc = barro(cuello, cabeza); campo_c = bc.d
    def barda(g, col, canto, mat, casa=False):
        br = pel(.14, 14, 41)
        c4, F4 = v3(0, .575, .222), eje(EJE_CUELLO, (0, 1, 0))
        for k in range(4):   # la nuca
            us = np.linspace(-1, 1, 9); vs = np.array([0, .66, .72, 1]); P_ = np.zeros((4, 9, 3)); D_ = np.zeros((4, 9, 3)); co = np.tile(np.asarray(col, float) * (1 - .05 * (k % 2)), (4, 9, 1)); co[2:] = canto
            for j, v in enumerate(vs):
                t_ = mez(.80 - .22 * k, .80 - .22 * k - .25, v); P_[j] = mez(v3(0, .575, .222), v3(0, .742, .336), t_); a = math.pi / 2 + us * (1.62 + .10 * k); D_[j] = np.cos(a)[:, None] * F4[0] + np.sin(a)[:, None] * F4[1]
            r = cb.rayos(campo, P_, D_).reshape(4, 9); P_ = P_ + D_ * (r + .009 + .011 * vs[:, None])[..., None]; V, N, T, K = cb.losa(P_, co, .010, hacia=D_); pon(V, N, T, K, mat, *de(V), g, nombre='nuca')
        frontal(con_borde(7, .075), con_borde(7, .06), lambda u, v: ((u - .5) * (.205 - .055 * v ** 2), .600 - .222 * v, .10), col, mat, g, .013, canto, 2, 'petral', extra=lambda u, v: .017 * np.exp(-((u - .5) / .10) ** 2) * np.sin(np.pi * np.clip(v, .06, .94)), manchas=br)
        if not casa:
            for k in range(4): z1 = .152 - .070 * k; lomera(z1, z1 - .082, 1.02 + .05 * k, np.asarray(col) * (1 - .05 * (k % 2)), mat, g, (.0085, .0205), 9, canto, .014, nombre='lomera')
        for k in range(3): z1 = -.126 - .066 * k; casa or lomera(z1, z1 - .078, 1.36 - .10 * k, np.asarray(col) * (1 - .05 * (k % 2)), mat, g, (.0095, .0220), 9, canto, .014, nombre='grupera')
        for sg in (1, -1): frontal(con_borde(5, .075), con_borde(5, .085), lambda u, v: (sg * .02, .612 - (.170 + .012 * math.sin(math.pi * u)) * v, .050 - .165 * u + .012 * (v - .5)), col, mat, g, .0125, canto, 2, 'flanco', dirz=(sg, 0, 0), manchas=br)
        cincha(.036 if casa else -.112, A['cuero2'], CU, g, .020, .0215)
        # el casco abierto: calota entre las orejas con su nasal, y dos carrilleras
        zz = np.r_[-.034, -.022, -.018, .010, .045, .080, .108, .128, .140, .144, .156]; an_ = lambda z: np.interp(z, [-.034, -.010, .018, .085, .112, .140, .156], [.058, .060, .034, .036, .058, .062, .050]); us = np.r_[-1, -.80, -.76, -.38, -.10, 0, .10, .38, .76, .80, 1]; P_ = np.array([[cab((u * an_(z), .20, z)) for u in us] for z in zz]); D_ = np.tile(cab((0, -1, 0)) - J['cabeza'], (len(zz), len(us), 1)); r_ = _baja(campo_c, P_, D_); dn = uni(D_); P_ = P_ + dn * (r_ - .0105 - .0075 * np.exp(-(us[None] / .16) ** 2))[..., None]; co = np.tile(np.asarray(col, float), P_.shape[:2] + (1,)); co[:2] = canto; co[-2:] = canto; co[:, :2] = canto; co[:, -2:] = canto; co[:, 4:7] = canto; V, N, T, K = cb.losa(P_, co, .010, hacia=-D_); pon(V, N, T, K, mat, *cb.pegado(len(V), E['cabeza']), g, nombre='casco')
        zz = np.r_[.150, .165, .185, .205, .212]; us = np.r_[-1, 0, 1]; P_ = np.array([[cab((u * np.interp(z, [.150, .212], [.0165, .0105]), .20, z)) for u in us] for z in zz]); D_ = np.tile(cab((0, -1, 0)) - J['cabeza'], (len(zz), 3, 1)); r_ = _baja(campo_c, P_, D_); P_ = P_ + uni(D_) * (r_ - .0085 - .0050 * (us[None] == 0))[..., None]; V, N, T, K = cb.losa(P_, np.tile(canto, P_.shape[:2] + (1,)), .008, hacia=-D_); pon(V, N, T, K, mat, *cb.pegado(len(V), E['cabeza']), g, nombre='nasal')
        for sg in (1, -1):
            us = np.r_[-1, -.72, 0, .72, 1]; P_ = np.array([[cab((sg * .16, -.018 - .040 * v, .066 + .038 * u * math.sqrt(max(.05, 1 - .75 * v * v)))) for u in us] for v in (-1, -.7, 0, .7, 1)]); D_ = np.tile(cab((-sg, 0, 0)) - J['cabeza'], (5, 5, 1)); r_ = _baja(campo_c, P_, D_); P_ = P_ + uni(D_) * (r_ - .0105)[..., None]; co = np.tile(canto, (5, 5, 1)); co[1:4, 1:4] = col; V, N, T, K = cb.losa(P_, co, .008, hacia=-D_); pon(V, N, T, K, mat, *cb.pegado(len(V), E['cabeza']), g, nombre='carrillera')
        for sg in (1, -1): hombrera(sg, col, canto, mat, g)
        if not casa: return
        # la casa: cresta, emblema con su brasa y la capa
        s_ = Barro(); en_cabeza(s_)
        for i_, z_ in enumerate((-.018, .008, .034, .060, .086, .110)): s_.lonja((0, .094, z_ + .010), (0, .140 - .0040 * abs(i_ - 2), z_ - .014), .0135, .0070, (1, 0, 0), .46, k=.004)
        s_.sale(); V, N, T = s_.cocer(.0035); X, Nn, F, D = cb.pareja(V, N, T, 110); pon(X, Nn, F, A['oro'], (.30, .95, 0, 0), *cb.pegado(len(X), E['cabeza']), g, nombre='cresta')
        z_ = float(cb.rayos(campo, [(0, .486, .12)], [(0, 0, 1)])[0]) + .12; F_ = eje(v3(0, -.05, 1)); c0 = v3(0, .486, z_ + .036); an = np.linspace(0, 2 * math.pi, 13)[:-1]; ra = np.where(np.arange(12) % 2 == 0, .038, .022); V = np.concatenate([[c0 + F_[2] * .010], [c0 + F_[2] * .004 + (F_[0] * math.cos(a) + F_[1] * math.sin(a)) * .012 for a in an], [c0 + (F_[0] * math.cos(a) + F_[1] * math.sin(a)) * q_ for a, q_ in zip(an, ra)]]); T = []
        for i_ in range(12): j_ = (i_ + 1) % 12; T += [(0, 1 + i_, 1 + j_), (1 + i_, 13 + i_, 13 + j_), (1 + i_, 13 + j_, 1 + j_)]
        T = np.array(T, np.int32); bz = np.r_[np.ones(1), np.full(12, .55), np.zeros(12)]; pon(V, cb.normales_malla(V, T), T, capa(np.tile(A['oro'], (25, 1)), hexa('#ffb45a'), bz), np.stack([.35 + 0 * bz, .9 * (1 - bz), 0 * bz, .16 * bz], 1), *cb.pegado(25, E['lomo_4']), g, nombre='emblema')
        capa_larga(g)
    def _baja(f, P_, D_):
        """La primera vez que el rayo toca el cuerpo, viniendo de afuera."""
        C_, U = P_.reshape(-1, 3), uni(D_).reshape(-1, 3); s = np.linspace(0, .30, 161); d = f((C_[:, None] + U[:, None] * s[None, :, None]).reshape(-1, 3)).reshape(len(C_), -1); a = d < 0; i_ = np.where(a.any(1), a.argmax(1), 160); return s[i_].reshape(P_.shape[:2])
    def capa_larga(g):
        """La capa: nace en la cruz, cae por los flancos y pasa de la grupa; los picos de atrás vuelan solos."""
        nu, nv = 14, 14; an = np.linspace(-1, 1, nu + 1); v = np.linspace(0, 1, nv + 1); z = mez(.150, -.465, v); zc = np.maximum(z, -.318); am_ = mez(1.30, 1.72, sua(0, .6, v)); a = an[None] * am_[:, None]; C_ = np.stack([a * 0, a * 0 + .560, np.repeat(zc[:, None], nu + 1, 1)], -1); D_ = np.stack([np.sin(a), np.cos(a), a * 0], -1); r = cb.rayos(campo, C_, D_).reshape(a.shape); r = np.maximum(r, .085); from scipy.ndimage import gaussian_filter; r = np.maximum(r, gaussian_filter(r, (1.0, 1.0))) + .034
        # al galope la rodilla de atrás se mete por debajo del faldón: se mira todo el ciclo y la tela se abre lo que haga falta, y de ahí para abajo cae derecha
        B = bicho(E); pt = np.array([n.startswith('pata_t') for n in E.n]); ro = pt[cuerpo.H[np.arange(len(cuerpo.H)), cuerpo.W.argmax(1)]]; ex = np.zeros_like(r)
        for f_ in np.arange(0, 1, 1 / 20):
            O_, R_ = cb.armar(E, *B.posar(MARCHAS['galopar'](f_))); W_v, _ = cb.deformar(E, cuerpo.V[ro], cuerpo.N[ro], cuerpo.H[ro], cuerpo.W[ro], O_, R_)
            for n in ('raiz', 'lomo_1', 'lomo_2', 'lomo_3'):
                j = E[n]; q = (W_v - O_[j]) @ R_[j] + E.a[j]; q = q[np.abs(q[:, 2] - E.a[j][2]) < .06]; iv = (.150 - q[:, 2]) / .615 * nv; an_ = np.arctan2(q[:, 0], q[:, 1] - .560) / np.interp(iv, np.arange(nv + 1), am_); ok = (iv > 0) & (iv < nv) & (np.abs(an_) < 1.12); rr = np.hypot(q[:, 0], q[:, 1] - .560)[ok]; i0, u0 = iv[ok].astype(int), np.clip(((an_[ok] + 1) / 2 * nu), 0, nu - 1e-6).astype(int)
                for di in (0, 1):
                    for du in (0, 1): np.maximum.at(ex, (i0 + di, u0 + du), rr + .016)
        me_ = nu // 2; ex[:, me_:] = np.maximum.accumulate(ex[:, me_:], 1); ex[:, :me_ + 1] = np.maximum.accumulate(ex[:, :me_ + 1][:, ::-1], 1)[:, ::-1]; ex = np.maximum(ex, ex[:, ::-1]); m_ = np.maximum(r, ex); r = np.maximum(m_, gaussian_filter(m_, (1.6, .8), mode='nearest'))
        P_ = C_ + D_ * (r + .004 * v[:, None])[..., None]; cae = np.clip(np.abs(a) - 1.15, 0, None) * .110; P_[..., 1] -= cae + sua(-.31, -.465, z)[:, None] * .085 * (1 - .3 * np.abs(an[None])); P_[..., 0] += np.sign(an)[None] * cae * .20 + .012 * np.sin(an[None] * 13 + v[:, None] * 3) * sua(.45, 1, np.abs(an))[None]; P_[..., 2] = z[:, None] + .014 * np.sin(an[None] * 9) * v[:, None]
        V, N, T, uv, la = cb.lamina(P_, nu, nv, .005, .7, (0, 1, 0)); u, v = uv[:, 0], uv[:, 1]; bo = np.minimum(np.minimum(u, 1 - u) * 2.2, np.minimum(1 - v, v + .06) * 1.6); q = ru(V, 10, 3, 51); c = np.tile(A['azul2'], (len(V), 1)) * (1 + .25 * q)[:, None]; c = np.where(la[:, None] > .5, c, c * .55); c = capa(c, A['oro'] * .9, sua(.135, .100, bo)); Hc, Wc = de(V); n_ = len(V); Q = np.zeros((n_, len(E))); [np.add.at(Q, (np.arange(n_), Hc[:, k]), Wc[:, k]) for k in range(4)]; lib = sua(.55, .82, v) * .92
        col_ = np.clip(u * 2, 0, 2); w3 = np.stack([np.clip(1 - np.abs(col_ - k), 0, 1) for k in range(3)], 1); f1, f2 = sua(.62, .80, v), sua(.84, .98, v); Q *= (1 - lib)[:, None]
        for k, nm in enumerate('rml'): Q[:, E[f'tela_capa_{nm}_1']] += lib * w3[:, k] * (1 - f1); Q[:, E[f'tela_capa_{nm}_2']] += lib * w3[:, k] * f1 * (1 - f2); Q[:, E[f'tela_capa_{nm}_3']] += lib * w3[:, k] * f1 * f2
        H_, W_ = cb.cuatro(Q, np.arange(len(E))); pon(V, N, T, c, (.82, .1, .18, 0), H_, W_, g, .35, 'capa')
    barda(5, A['acero'], A['bronce'], (.32, .60, 0, 0))
    barda(6, A['esmalte'], A['oro'], (.26, .50, 0, 0), True); p, F = correa(.44, .038, .0070, A['oro'], (.30, .95, 0, 0), 6); medalla(p, .0205, A['esmalte'], A['oro'], 6)
    return L
# ------------------------------------------------------------------ cómo se mueve
VARIANTES = dict(thor_0=[1], thor_1=[1, 2], thor_2=[1, 3], thor_3=[1, 4], thor_4=[1, 5], thor_5=[6])      # lo que lleva puesto según su barda (aspectoThor en el juego)
def bicho(E):
    P = []
    for l in 'lr':
        m = (lambda p: v3(p)) if l == 'l' else (lambda p: v3(p) * [-1, 1, 1]); P.append(ma.Pata(E, 'd' + l, [f'pata_d{l}_{i}' for i in (1, 2, 3, 4)] + [f'dedos_d{l}'], True, m(J['pun']))); P.append(ma.Pata(E, 't' + l, [f'pata_t{l}_{i}' for i in (1, 2, 3, 4)], False, m(J['ptr'])))
    return ma.Bicho(E, P, ['raiz', 'lomo_1', 'lomo_2', 'lomo_3', 'lomo_4'], ['cuello_1', 'cuello_2'], 'cabeza', 'quijada', [f'cola_{i}' for i in range(1, 6)], dict(l=('cuelga_oreja_l_1', 'cuelga_oreja_l_2'), r=('cuelga_oreja_r_1', 'cuelga_oreja_r_2')), dict(l='cuelga_belfo_l_1', r='cuelga_belfo_r_1'), ('quijada_lengua_1', 'quijada_lengua_2', 'quijada_lengua_3'), None, 16.0)
o = ma.onda
def jadeo(p, t, hz=2.5, k=1.0):
    """El jadeo de la raza: la boca, la lengua y las costillas a la vez."""
    a = math.sin(2 * math.pi * hz * t); p['boca'] = p.get('boca', 12) + 3.2 * k * a; p['lengua'] = 1.0; p['lengua_b'] = p.get('lengua_b', 0) + 9 * k * math.sin(2 * math.pi * hz * t - 1.1); p['aire'] = .5 + .5 * k * math.sin(2 * math.pi * hz * t + .6); p['y'] = p.get('y', 0) + .0022 * k * a; p['cabeza_p'] = p.get('cabeza_p', 0) - 1.1 * k * a; p['belfos'] = p.get('belfos', 0) + 2.5 * k * a; return p
def paso(f):
    """El paso, cuatro tiempos: atrás izquierda, adelante izquierda, atrás derecha, adelante derecha."""
    return dict(x=.007 * o(f, .40), y=-.004 + .003 * o(f, .20, 2), cabeceo=1.3 * o(f, .32, 2), guinada=2.0 * o(f, .52), lado=5.5 * o(f, .12), alabeo=-1.6 * o(f, .33), tuerce=-3.2 * o(f, .20), arco=1.5 + 1.2 * o(f, .10, 2),
        cuello=-11 + 3.4 * o(f, .06, 2), cabeza_p=5 - 2.0 * o(f, .10, 2), cabeza_y=1.5 * o(f, .30), estable=.85, boca=11 + 2.5 * o(f, .2, 2), lengua=1, lengua_b=5 * o(f, .3, 2), oreja=4 + 5 * o(f, .34, 2), belfos=2 + 3 * o(f, .30, 2), cola=16, cola_y=26 * o(f, .15, 2), aire=.5 + .5 * o(f, .1, 2))
def trote(f):
    """El trote: dos tiempos en diagonal, con el cuerpo en el aire entre uno y otro."""
    return dict(y=-.008 - .019 * o(f, .20, 2), cabeceo=1.0 * o(f, .32, 2), guinada=1.6 * o(f, .55), lado=4.5 * o(f, .05), alabeo=1.2 * o(f, .22), tuerce=2.4 * o(f, .05), arco=2 + 2.8 * o(f, .02, 2),
        cuello=-15 - 2.6 * o(f, .16, 2), cabeza_p=6 + 1.8 * o(f, .20, 2), estable=.9, boca=17 + 3 * o(f, .3, 2), lengua=1, lengua_b=16 * o(f, .42, 2), oreja=9 + 15 * o(f, .33, 2), oreja_v=5 * o(f, .33, 2), belfos=4 + 7 * o(f, .30, 2), cola=22 + 6 * o(f, .3, 2), cola_y=16 * o(f, .15), aire=.5 + .5 * o(f, 0, 2))
def galope(f):
    """El galope girado del perro: las dos de atrás, vuelo estirado, las dos de adelante, vuelo recogido. El lomo es un resorte."""
    return dict(y=-.014 + .026 * o(f, .92) + .012 * o(f, .42, 2), z=.016 * o(f, .50), cabeceo=1.0 - 7.0 * o(f, .22), arco=2 + 25 * o(f, .905) + 3.0 * o(f, .90, 2), alabeo=2.4 * o(f, .30), guinada=2.0 * o(f, .10), lado=3.5 * o(f, .05),
        cuello=-33 + 11 * o(f, .28), cabeza_p=13 - 6 * o(f, .28), estable=.84, boca=20 + 5 * o(f, .4), lengua=1, lengua_b=22 * o(f, .75), oreja=-34 + 20 * o(f, .62), oreja_v=9 * o(f, .10, 2), belfos=8 + 10 * o(f, .10), cola=10 + 22 * o(f, .30), cola_y=6 * o(f, .1), aire=.5 + .5 * o(f, .45))
def rastreo(f):
    """Camina con la nariz pegada al piso, barriendo de lado a lado."""
    p = paso(f); q = 2 * math.pi * f; p.update(y=-.058 + .003 * o(f, .20, 2), cabeceo=14 + 1.0 * o(f, .32, 2), arco=8, cuello=-124 + 3 * math.sin(2 * q), cuello_y=17 * math.sin(q), cabeza_y=9 * math.sin(q + .5), cabeza_p=50 + 3 * math.sin(6 * q), cabeza_r=-6 * math.sin(q), estable=.55, boca=2, lengua=0, lengua_b=0, oreja=12 + 4 * math.sin(2 * q), oreja_x=-10, belfos=3 + 2 * math.sin(6 * q), cola=34, cola_y=30 * math.sin(2 * q + .8), aire=.5 + .5 * math.sin(6 * q)); return p
MARCHAS = dict(
    caminar=ma.Marcha(.867, .82, dict(tl=0, dl=.24, tr=.5, dr=.74), dict(d=.63, t=.64), dict(d=.062, t=.052), dict(d=-.012, t=.020), dict(d=.018, t=.012), dict(d=(62, 48), t=(40, 44)), paso),
    correr=ma.Marcha(.533, 1.10, dict(dl=0, tr=.0, dr=.5, tl=.5), dict(d=.42, t=.43), dict(d=.110, t=.090), dict(d=-.008, t=.030), dict(d=.032, t=.026), dict(d=(92, 62), t=(56, 52)), trote, None, .63),
    galopar=ma.Marcha(.467, 1.86, dict(tl=0, tr=.085, dr=.46, dl=.56), dict(d=.215, t=.225), dict(d=.150, t=.130), dict(d=.035, t=.070), dict(d=.045, t=.030), dict(d=(104, 72), t=(70, 60)), galope, dict(d=(30, 22), t=(36, 26)), .40),
    olfatear=ma.Marcha(1.20, .60, dict(tl=0, dl=.24, tr=.5, dr=.74), dict(d=.68, t=.68), dict(d=.045, t=.040), dict(d=.010, t=.020), dict(d=.012, t=.010), dict(d=(50, 40), t=(34, 36)), rastreo))

# ---- quieto y sus gestos
PIE = dict(cuello=0, estable=.8, boca=11, lengua=1, oreja=2, cola=14)                      # de pie, tranquilo, con la boca abierta
def quieto(f):
    t = f * 4.0; S = ma.suave; mira = S(.42, .50, f) - S(.70, .78, f); izq = S(.08, .15, f) - S(.30, .36, f); p = dict(PIE); q = 2 * math.pi * f
    p.update(x=.006 * math.sin(q), alabeo=.8 * math.sin(q), y=-.003 - .003 * math.cos(2 * q), cuello=4 + 5 * izq - 3 * mira, cuello_y=10 * izq - 16 * mira, cabeza_y=9 * izq - 14 * mira, cabeza_p=-7 * izq + 3 * mira, cabeza_r=9 * izq * (1 - mira) - 4 * mira, cola_y=22 * math.sin(2 * math.pi * 2 * t) * (.35 + .65 * izq), oreja=2 + 14 * izq + 9 * mira, oreja_l=16 * math.exp(-((t - 2.35) / .07) ** 2), lado=2.5 * izq - 3 * mira)
    return jadeo(p, t)
def sacudida(t):
    """Se sacude el agua: la ola nace en la cabeza, baja por el lomo y sale por la cola."""
    S = ma.suave; e = S(.28, .52, t) * (1 - S(1.42, 1.80, t)); w = 2 * math.pi * 5.2; baja = S(0, .30, t) * (1 - S(1.70, 2.15, t)); c = lambda d: math.sin(w * (t - d)) * S(.28 + d, .52 + d, t) * (1 - S(1.38 + d, 1.76 + d, t)); fin = S(1.85, 2.05, t) * (1 - S(2.25, 2.4, t)); p = dict(PIE)
    p.update(y=-.026 * baja, z=.006 * baja, cuello=-38 * baja + 9 * fin, cabeza_p=18 * baja - 10 * fin, estable=.35, cabeza_r=52 * c(0), cuello_r=34 * c(.035), alabeo=13 * c(.10), tuerce=-30 * c(.075), lado=8 * c(.12), x=.010 * c(.09), guinada=3 * c(.10), cola_y=58 * c(.17), cola=14 + 10 * e, cola_r=30 * c(.15), oreja=40 * abs(c(.03)) + 6 * fin, oreja_l=50 * c(.045), oreja_r=-50 * c(.045), oreja_v=22 * c(.06), boca=11 * (1 - baja) + 6 * e, boca_y=7 * c(.05), lengua=1 - S(.05, .20, t) + S(2.1, 2.3, t), belfos=16 * e, belfo_l=28 * c(.05), belfo_r=-28 * c(.05), aire=.3 + .4 * e)
    for k, sg in (('dl', 1), ('dr', -1)): p[k + '_x'] = sg * .022 * baja
    for k, sg in (('tl', 1), ('tr', -1)): p[k + '_x'] = sg * .026 * baja; p[k + '_z'] = -.012 * baja
    return p
def pose_sentado(B):
    p = dict(cabeceo=-46, arco=20, estable=.92, cuello=-6, cabeza_p=2, boca=11, lengua=1, oreja=3, cola=-24, tl_z=.235, tr_z=.235, tl_x=.030, tr_x=-.030, tl_l=-68, tr_l=-68, tl_lw=1, tr_lw=1, tl_p=40, tr_p=40, tl_o=16, tr_o=16, tl_g=10, tr_g=-10, dl_z=-.012, dr_z=-.012); return B.pon(p, 'pata_tl_1', y=.128, z=-.205)
def pose_echado(B):
    p = dict(cabeceo=-13, arco=10, estable=.95, cuello=0, cabeza_p=2, boca=9, lengua=1, oreja=2, cola=-24, tl_z=.225, tr_z=.225, tl_x=.040, tr_x=-.040, tl_l=-74, tr_l=-74, tl_lw=1, tr_lw=1, tl_p=22, tr_p=22, tl_o=26, tr_o=26, tl_g=14, tr_g=-14, dl_z=.262, dr_z=.262, dl_x=.010, dr_x=-.010, dl_l=-72, dr_l=-72, dl_lw=1, dr_lw=1, dl_p=-62, dr_p=-62); return B.pon(p, 'pata_tl_1', y=.142, z=-.215)
def mezcla(a, b, t):
    d = {k: a.get(k, 0.0) + (b.get(k, 0.0) - a.get(k, 0.0)) * t for k in set(a) | set(b)}
    for k in d:
        if k.endswith('_l') and k[:2] in ('dl', 'dr', 'tl', 'tr'): d[k] = b[k] if k in b else a[k]      # (la caña a mano no se promedia con nada: lo que entra de a poco es cuánto manda)
    return d
def clips(B):
    """Todo lo que sabe hacer Thor."""
    S = ma.suave; H = lambda *a, **k: ma.hornear(B, *a, **k); L = []; q0 = quieto(0); sen, ech = pose_sentado(B), pose_echado(B); PI2 = 2 * math.pi
    L.append(H('quieto', 4.0, quieto, True, fps=15)); L.append(H('quieto_2', 2.4, sacudida, ev=dict(sacude=.42)))
    # sentarse: baja la grupa, las patas de atrás se acomodan de a una
    def sent(t): u = S(.06, .72, t); p = mezcla(dict(q0), sen, u); p['cabeza_p'] = p.get('cabeza_p', 0) + 9 * math.sin(math.pi * u) ; p['y'] = p['y'] - .012 * math.sin(math.pi * S(.55, .90, t)); [p.__setitem__(k + '_y', .020 * math.sin(math.pi * S(a, b, t))) for k, a, b in (('tl', .10, .42), ('tr', .28, .64))]; return p
    lev = lambda t: (lambda u: dict(mezcla(sen, q0, u), **{'tl_y': .018 * math.sin(math.pi * S(.12, .42, t)), 'tr_y': .018 * math.sin(math.pi * S(.24, .56, t)), 'z': mezcla(sen, q0, u)['z'] + .02 * math.sin(math.pi * u)}))(S(.05, .62, t)); L.append(H('sentarse', .9, sent)); L.append(H('levantarse', .7, lev))
    def sentado(f):
        t = f * 4.0; p = dict(sen); a = S(.10, .18, f) - S(.40, .48, f); b = S(.55, .62, f) - S(.84, .92, f); q = PI2 * f; p.update(cuello=sen['cuello'] + 4 * a, cuello_y=-14 * a + 10 * b, cabeza_y=-16 * a + 12 * b, cabeza_p=2 - 6 * a - 2 * b, cabeza_r=-7 * a + 15 * b, oreja=3 + 10 * a + 14 * b, cola_y=30 * math.sin(PI2 * 2 * t) * (.25 + .75 * b), alabeo=.8 * math.sin(q)); return jadeo(p, t)
    L.append(H('sentado', 4.0, sentado, True, fps=15))
    # ladrar: se planta, junta aire y suelta dos ladridos con todo el cuerpo
    ba = dict(cuello=2, cabeza_p=2, estable=.6, boca=6, lengua=0, oreja=14, cola=40, y=-.008); lad = [(0, dict(q0)), (.10, dict(z=-.035, y=-.026, cabeceo=2, cuello=-10, cabeza_p=14, boca=3, lengua=0, oreja=16, cola=34, aire=1, arco=6)), (.19, dict(z=.040, y=.012, cabeceo=-7, cuello=12, cabeza_p=-17, boca=44, oreja=34, cola=52, aire=0, arco=-6, belfos=12)), (.27, dict(z=.030, y=-.006, cabeceo=-3, cuello=6, cabeza_p=-9, boca=26, oreja=22, aire=.2)), (.40, dict(z=-.018, y=-.020, cabeceo=1, cuello=-7, cabeza_p=11, boca=4, oreja=14, aire=1, arco=5, belfos=0)),
        (.50, dict(z=.050, y=.016, cabeceo=-8, cuello=14, cabeza_p=-19, boca=47, oreja=36, cola=54, aire=0, arco=-7, belfos=14)), (.60, dict(z=.034, y=-.006, cabeceo=-3, cuello=6, cabeza_p=-8, boca=24, oreja=20)), (.78, dict(z=.008, y=-.008, cabeceo=0, cuello=2, cabeza_p=3, boca=8, oreja=14, cola=40, aire=.6, arco=0, belfos=2)), (1.0, dict(q0))]
    L.append(H('ladrar', 1.0, ma.Gesto(1.0, lad, [('dl', .12, .22, 0, .030, .030), ('dr', .13, .23, 0, .030, .034), ('dl', .43, .53, 0, .055, .034), ('dr', .42, .52, 0, .055, .030), ('dl', .72, .88, 0, 0, .020), ('dr', .80, .96, 0, 0, .020)], q0), ev=dict(golpe=.19, golpe_2=.50), peso=dict(oreja=(6, .4), belfos=(7, .35), cola=(6, .5))))
    # contento: el baile del riñón, con las manos que zapatean
    def contento(f):
        q = PI2 * f; s1, c1 = math.sin(q), math.cos(q); p = dict(PIE); p.update(lado=30 * s1, guinada=-7 * s1, alabeo=4 * c1, x=.018 * s1, y=-.026 + .012 * math.cos(2 * q), cabeceo=3, arco=6, cuello=-20, cuello_y=8 * s1, cabeza_y=8 * s1, cabeza_r=15 * math.sin(q - .5), cabeza_p=-2, estable=.35, oreja=-22 + 10 * math.cos(2 * q), oreja_v=8 * math.cos(2 * q + 1), cola=26, cola_y=62 * math.sin(q + .45), boca=20 + 5 * math.cos(2 * q), lengua=1, lengua_b=18 * math.sin(2 * q), belfos=6 + 5 * math.cos(2 * q), aire=.5 + .5 * math.sin(2 * q))
        for k, sg, f0 in (('dl', 1, .02), ('dr', -1, .52)): u = max(0.0, math.sin(PI2 * (f - f0))); p[k + '_y'] = .055 * u ** 1.4; p[k + '_t'] = 42 * u; p[k + '_c'] = 46 * u; p[k + '_v'] = 1.0 if u > 0 else 0.0; p[k + '_x'] = sg * .014
        for k, sg, f0 in (('tl', 1, .60), ('tr', -1, .10)): u = max(0.0, math.sin(PI2 * (f - f0))); p[k + '_y'] = .018 * u ** 1.4; p[k + '_t'] = 14 * u; p[k + '_x'] = sg * .016 + .014 * s1; p[k + '_v'] = 1.0 if u > 0 else 0.0
        return p
    L.append(H('contento', .533, contento, True))
    def grunir(f):
        t = f * 2.0; q = PI2 * f; tem = .55 * math.sin(PI2 * 11 * t) + .3 * math.sin(PI2 * 17 * t); p = dict(z=-.030 + .008 * math.sin(q), y=-.050 + .004 * math.sin(q), cabeceo=4, arco=9, cuello=-36 + 2 * math.sin(q), cuello_y=5 * math.sin(q), cabeza_y=4 * math.sin(q + .6), cabeza_p=8 + .7 * tem, cabeza_r=2 * math.sin(q + 1) + .8 * tem, estable=.7, boca=9 + 1.6 * tem + 2 * math.sin(2 * q), lengua=0, belfos=13 + 3 * tem + 3 * math.sin(2 * q), oreja=-44, cola=44, cola_y=3 * math.sin(4 * q), alabeo=.25 * tem, aire=.55 + .35 * math.sin(2 * q))
        for k, sg in (('dl', 1), ('dr', -1)): p[k + '_x'] = sg * .028; p[k + '_z'] = .035
        for k, sg in (('tl', 1), ('tr', -1)): p[k + '_x'] = sg * .018; p[k + '_z'] = -.020
        return p
    L.append(H('gruñir', 2.0, grunir, True))
    # alerta: algo vio. Se clava, orejas arriba, una mano en el aire
    al = dict(y=.010, z=.018, cabeceo=-2, cuello=13, cabeza_p=2, boca=0, lengua=0, oreja=40, oreja_x=-14, cola=48, estable=.9, dl_y=.105, dl_z=.030, dl_t=40, dl_c=58, dl_v=1, aire=.8)
    L.append(H('alerta', .8, ma.Gesto(.8, [(0, dict(q0)), (.07, dict(y=-.012, cuello=-3, cabeza_p=4, boca=6, oreja=8)), (.24, al), (.34, dict(cuello=15, y=.012, oreja=44)), (.8, dict(al, cuello=14, cabeza_y=3, dl_y=.100))], base=q0), peso=dict(oreja=(7, .35), cuello=(4.5, .6), cola=(6, .4), dl_y=(5, .6))))
    # morder: se carga atrás, sale de un tirón, cierra la boca y sacude la presa
    mor = [(0, dict(q0)), (.10, dict(z=-.075, y=-.060, cabeceo=1, arco=11, cuello=8, cabeza_p=9, boca=14, lengua=0, oreja=-30, cola=36, estable=.6)), (.19, dict(z=.100, y=.012, cabeceo=-3, arco=-7, cuello=-22, cabeza_p=-10, boca=43, oreja=-46, cola=24)), (.25, dict(z=.215, y=-.018, cabeceo=3, arco=-9, cuello=-31, cabeza_p=5, boca=30, belfos=16)), (.28, dict(z=.220, y=-.026, boca=4, cabeza_p=13, cabeza_y=0, cabeza_r=0)), (.34, dict(cabeza_y=22, cabeza_r=-16, cuello_y=8, z=.185)), (.41, dict(cabeza_y=-24, cabeza_r=16, cuello_y=-9, z=.150, y=-.040, arco=6)), (.48, dict(cabeza_y=12, cabeza_r=-8, cuello_y=4, z=.105, boca=6)), (.667, dict(q0, cabeza_y=0, cabeza_r=0, cuello_y=0))]
    L.append(H('atacar_1', .667, ma.Gesto(.667, mor, [('dl', .11, .22, 0, .170, .045), ('dr', .12, .24, 0, .150, .050), ('dl', .40, .52, 0, .05, .030), ('dr', .46, .58, 0, 0, .030), ('dl', .56, .65, 0, 0, .020)], q0), ev=dict(golpe=.25), peso=dict(oreja=(6, .45), cola=(5, .45), belfos=(7, .4))))
    # embestir: se para en dos patas y pega con las manos, que es lo que hace la raza y de ahí su nombre
    emb = [(0, dict(q0, cy=0, cz=0, w=0)), (.15, dict(cabeceo=2, arco=14, cuello=-6, cabeza_p=10, boca=6, lengua=0, oreja=-25, cy=-.120, cz=-.050, w=1, dl_y=0, dl_z=0, dr_y=0, dr_z=0, dl_c=0, dr_c=0, dl_t=0, dr_t=0)), (.30, dict(cabeceo=-46, arco=-4, cuello=-10, cabeza_p=2, boca=30, oreja=12, cy=-.030, cz=.030, dl_y=.44, dl_z=.03, dr_y=.38, dr_z=.00, dl_c=70, dr_c=70, dl_t=62, dr_t=62)), (.40, dict(cabeceo=-50, arco=-10, cuello=-22, cabeza_p=-6, boca=40, cy=.020, cz=.110, dl_y=.53, dl_z=.18, dr_y=.55, dr_z=.10, dl_c=40, dr_c=62, dl_t=30, dr_t=50)),
        (.47, dict(cabeceo=-37, arco=-6, cuello=-30, cabeza_p=6, boca=20, cy=.000, cz=.165, dl_y=.34, dl_z=.40, dr_y=.42, dr_z=.36, dl_c=4, dr_c=4, dl_t=6, dr_t=6)), (.56, dict(cabeceo=-14, cy=-.030, cz=.130, dl_y=.09, dl_z=.29, dr_y=.13, dr_z=.33, dl_c=0, dr_c=0, dl_t=0, dr_t=0, oreja=26)), (.63, dict(cabeceo=6, arco=9, cuello=-20, cabeza_p=8, boca=12, cy=-.030, cz=.085, dl_y=0, dl_z=.24, dr_y=0, dr_z=.26)), (.70, dict(cabeceo=7, oreja=-12, w=1)), (.967, dict(q0, cy=0, cz=0, w=0, dl_z=.24, dr_z=.26))]
    def en_cadera(p, t):
        w, cy, cz = p.pop('w', 0), p.pop('cy', 0), p.pop('cz', 0); u = min(1.0, w * 1.0); r = B.pon(p, 'pata_tl_1', y=J['fem'][1] + cy, z=J['fem'][2] + cz); p['y'], p['z'] = p['y'] + (r['y'] - p['y']) * u, p.get('z', 0) + (r['z'] - p.get('z', 0)) * u
        a, b = S(.72, .84, t), S(.82, .95, t); p['dl_z'] = p.get('dl_z', 0) * (1 - a); p['dr_z'] = p.get('dr_z', 0) * (1 - b); p['dl_y'] = p.get('dl_y', 0) + .03 * math.sin(math.pi * a); p['dr_y'] = p.get('dr_y', 0) + .03 * math.sin(math.pi * b); m = 1.0 if .20 < t < .60 else 0.0; p['dl_v'] = p['dr_v'] = m; return p
    L.append(H('atacar_2', .967, ma.Gesto(.967, emb, [], q0, extra=en_cadera), ev=dict(golpe=.45), peso=dict(oreja=(6, .45), cola=(5, .45))))
    hf = [(0, dict(q0)), (.055, dict(z=-.055, y=-.030, cabeceo=-5, arco=9, alabeo=6, cuello=15, cuello_y=-12, cabeza_y=-14, cabeza_p=-15, cabeza_r=-12, boca=26, lengua=.4, oreja=-40, cola=-10)), (.14, dict(z=-.070, y=-.048, cabeceo=1, alabeo=3, cuello=-6, cabeza_p=8, boca=12, oreja=-34)), (.35, dict(q0, cuello_y=0, cabeza_y=0, cabeza_r=0))]
    L.append(H('herido_f', .35, ma.Gesto(.35, hf, [('dl', .03, .13, .01, -.045, .02), ('dr', .06, .17, -.01, -.030, .02), ('dl', .20, .31, 0, 0, .012), ('dr', .23, .34, 0, 0, .012)], q0)))
    hb = [(0, dict(q0)), (.055, dict(z=.045, y=-.040, cabeceo=-7, arco=-14, alabeo=-5, cuello=16, cuello_y=16, cabeza_y=18, cabeza_p=-12, boca=28, lengua=.4, oreja=-36, cola=-46)), (.14, dict(z=.055, y=-.050, cabeceo=-6, arco=8, cuello=2, cuello_y=26, cabeza_y=24, cabeza_p=4, boca=14, cola=-34)), (.35, dict(q0, cuello_y=0, cabeza_y=0))]
    L.append(H('herido_b', .35, ma.Gesto(.35, hb, [('tl', .02, .13, .01, .060, .025), ('tr', .05, .17, -.01, .040, .025), ('tl', .20, .31, 0, 0, .012), ('tr', .23, .34, 0, 0, .012)], q0)))
    def aturdido(f):
        q = PI2 * f; p = dict(x=.026 * math.sin(q), z=.012 * math.cos(q), y=-.040 + .006 * math.cos(2 * q), alabeo=-5 * math.sin(q + .4), cabeceo=3 + 1.5 * math.cos(q), lado=8 * math.sin(q - .6), arco=8, cuello=-36 + 9 * math.cos(q - .5), cuello_y=17 * math.sin(q - .5), cabeza_y=8 * math.sin(q - 1.1), cabeza_p=16 + 5 * math.cos(q - 1.1), cabeza_r=17 * math.sin(q - 1.0), estable=.5, boca=15 + 2 * math.sin(2 * q), lengua=1, lengua_y=14 * math.sin(q - 1.6), oreja=-10 + 8 * math.sin(2 * q), oreja_v=6 * math.sin(q), belfos=5, cola=-22, cola_y=8 * math.sin(q), aire=.5 + .5 * math.sin(3 * q))
        for k, sg in (('dl', 1), ('dr', -1)): p[k + '_x'] = sg * .036; p[k + '_z'] = .018
        for k, sg in (('tl', 1), ('tr', -1)): p[k + '_x'] = sg * .032; p[k + '_z'] = -.012
        return p
    L.append(H('aturdido', 1.6, aturdido, True, fps=20))
    # echarse, y el rato echado junto al fuego
    med = dict(ech, tl_lw=.5, tr_lw=.5, dl_lw=.6, dr_lw=.6, tl_p=6, tr_p=6); med = B.pon(dict(med, cabeceo=12, arco=14, dl_z=.19, dr_z=.19, dl_p=-40, dr_p=-40), 'pata_tl_1', y=.345, z=-.245)
    def echarse(t): a, b = S(.04, .50, t), S(.38, .98, t); p = mezcla(mezcla(q0, med, a), ech, b); p['dl_y'] = .035 * math.sin(math.pi * S(.06, .34, t)); p['dr_y'] = .035 * math.sin(math.pi * S(.20, .48, t)); p['tl_y'] = .015 * math.sin(math.pi * S(.45, .75, t)); p['tr_y'] = .015 * math.sin(math.pi * S(.55, .85, t)); p['cabeza_p'] = p.get('cabeza_p', 0) + 7 * math.sin(math.pi * b); return p
    L.append(H('echarse', 1.1, echarse))
    def echado(f): t = f * 4.0; a = S(.20, .30, f) - S(.62, .72, f); p = dict(ech); p.update(cuello=ech['cuello'] + 5 * a, cuello_y=20 * a, cabeza_y=18 * a, cabeza_r=7 * a, oreja=2 + 11 * a, oreja_r=14 * math.exp(-((t - 3.3) / .07) ** 2), cola_y=26 * math.sin(PI2 * 1.5 * t) * a); return jadeo(p, t, 2.0, .8)
    L.append(H('echado', 4.0, echado, True, fps=15))
    # caer: Thor no muere. Aguanta, se vence de adelante, se echa y apoya la cabeza en las manos
    can = dict(ech, cuello=-78, cabeza_p=6, estable=.92, boca=2, lengua=0, oreja=-6, alabeo=5, cola=-34, cabeza_r=-5); can = B.pon(can, 'pata_tl_1', y=.128, z=-.215)
    def caer(t):
        a, b, c = S(.16, .72, t), S(.55, 1.15, t), S(1.02, 1.62, t); p = mezcla(mezcla(mezcla(q0, med, a), ech, b), can, c); e = math.exp(-((t - .10) / .07) ** 2); p['z'] = p.get('z', 0) - .045 * e; p['cabeza_p'] = p.get('cabeza_p', 0) - 13 * e + 10 * math.sin(math.pi * a) * (1 - b); p['cuello'] = p.get('cuello', 0) + 9 * e - 16 * math.sin(math.pi * S(.2, .9, t)); p['alabeo'] = p.get('alabeo', 0) + 5 * math.sin(6.5 * t) * (1 - b) * S(0, .2, t); p['oreja'] = p.get('oreja', 0) - 26 * math.sin(math.pi * S(0, .9, t)); p['lengua'] = 0 if t > .1 else p.get('lengua', 0); p['aire'] = .5 + .5 * math.sin(7 * t)
        p['dl_y'] = .03 * math.sin(math.pi * S(.20, .50, t)); p['dr_y'] = .03 * math.sin(math.pi * S(.34, .64, t)); p['tl_y'] = .015 * math.sin(math.pi * S(.6, .9, t)); p['tr_y'] = .015 * math.sin(math.pi * S(.7, 1.0, t)); return p
    L.append(H('morir_1', 2.0, caer))
    fk = dict(dl_a=20, dl_b=-34, dl_gg=24, dl_dd=-8, dl_d=-13, dr_a=2, dr_b=-22, dr_gg=20, dr_dd=-8, dr_d=-10, tl_a=12, tl_b=-24, tl_gg=20, tl_dd=-8, tl_d=-13, tr_a=-6, tr_b=-14, tr_gg=14, tr_dd=-8, tr_d=-8); pies = lambda x: {k + '_x': x for k in ('dl', 'dr', 'tl', 'tr')}; suel = lambda v: {k + '_s': v for k in ('dl', 'dr', 'tl', 'tr')}
    lad2 = [(0, dict(q0, **{k: 0 for k in fk}, **suel(0), **pies(0))), (.08, dict(z=-.03, y=-.02, cuello=10, cabeza_p=-13, boca=20, oreja=-34, lengua=0)), (.24, dict(y=-.150, x=-.035, cabeceo=6, alabeo=11, arco=8, cuello=-24, cabeza_p=13, estable=.5, **pies(.02))), (.42, dict(y=-.330, x=-.110, cabeceo=2, alabeo=44, estable=.2, cuello=-18, cuello_y=6, **pies(.10), **suel(0))), (.56, dict(y=-.476, x=-.140, cabeceo=0, alabeo=88, estable=0, cuello_y=14, **pies(.13), **suel(1), dl_d=14, tl_d=10, dr_d=-13, tr_d=-11)), (.66, dict(y=-.455, alabeo=81, cuello=-14, cuello_y=-2, cabeza_y=3, dl_d=-2, tl_d=0, boca=14)), (.78, dict(y=-.474, alabeo=86, cuello_y=-6, cabeza_y=3, cabeza_p=2, dl_d=-16, tl_d=-16)), (.95, dict(cuello_y=-4, dl_d=-12, tl_d=-12, oreja=-4)), (1.4, dict(fk, y=-.474, x=-.140, alabeo=86, cuello=-14, cuello_y=-4, cabeza_y=3, cabeza_p=2, boca=7, cola=-20, aire=.2, oreja=-6))]
    L.append(H('morir_2', 1.4, ma.Gesto(1.4, lad2, [], q0), peso=dict(oreja=(5, .4), cola=(4, .4))))
    for n, M in MARCHAS.items(): L.append(H(n, M.dur, M, True, zancada=M.largo, ev=M.pisadas(round(M.dur * 30) / 30)))
    return L
# ------------------------------------------------------------------ la ficha para el juego
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2)
    return dict(id='thor', talla=1.0, alto=round(ALTO, 3), nota='Thor no se corta ni sangra: cuando cae se echa (morir_1) y apoya la cabeza en las manos.', cortes=False,
        variantes=[dict(n=n, grupos=g, peso=1 if n == 'thor_0' else 0, aspecto=int(n[-1])) for n, g in VARIANTES.items()], eligeVariante='aspectoThor (la barda que lleva puesta, 0 a 5): no es al azar',
        cadenas=[dict(huesos=[f'cola_{i}' for i in range(1, 6)], rigidez=120, peso=.5, viento=.05, freno=.5), *[dict(huesos=[f'cuelga_oreja_{l}_1', f'cuelga_oreja_{l}_2'], rigidez=62, peso=.8, viento=.35, freno=.45, punta=[round(float(x), 4) for x in E.fin[E[f'cuelga_oreja_{l}_2']] - E.pos(f'cuelga_oreja_{l}_2')]) for l in 'lr'], *[dict(huesos=[f'cuelga_belfo_{l}_1'], rigidez=95, peso=.7, viento=.05, freno=.5, punta=[0, -.045, .008]) for l in 'lr'], dict(huesos=['cuelga_placa_1'], rigidez=22, peso=1.0, viento=.10, freno=.25, punta=[0, -.045, .006], grupo=[1, 6]),
            dict(huesos=['tela_panuelo_1', 'tela_panuelo_2'], rigidez=16, peso=.6, viento=.9, freno=.4, grupo=[2]), *[dict(huesos=[f'tela_capa_{m}_{i}' for i in (1, 2, 3)], rigidez=20 if m != 'm' else 34, peso=.8, viento=1.0, freno=.4, grupo=[6]) for m in 'rml']],
        luces=[], mira=dict(huesos=dict(cuello_1=.22, cuello_2=.30, cabeza=.48), giroMax=78, alzaMax=34, nota='cuando está quieto o sentado, que mire al héroe'),
        acciones=dict(quieto=ac('quieto', .22), espera=[ac('quieto_2', .20, cada=[14, 30], nota='se sacude el agua (evento sacude: gotas de 0,4 a 1,7 s)'), ac('contento', .18, cada=[18, 40], veces=[2, 4], nota='mueve todo el cuerpo con la cola')], sentarse=ac('sentarse', .18, despues='sentado', sale='levantarse', nota='tras 6 a 10 s quieto junto al héroe'), sentado=ac('sentado', .15), levantarse=ac('levantarse', .10), echarse=ac('echarse', .18, despues='echado', nota='junto a una fogata o en el pueblo'), echado=ac('echado', .15), olfatear=ac('olfatear', .30, nota='camina despacio con la nariz al piso: explorando, cerca de un cofre o un muerto'), contento=ac('contento', .18, veces=[3, 6], nota='al llegar al héroe tras un rato lejos, al terminar una pelea, al recibir su barda'), gruñir=ac('gruñir', .18, nota='enemigo a la vista que todavía no pelea'), alerta=ac('alerta', .10, queda=True), ladrar=ac('ladrar', .08), atacar=[ac('atacar_1', .08, nota='muerde y sacude'), ac('atacar_2', .09, nota='se para en dos patas y pega con las manos')], herido=dict(frente=ac('herido_f', .05), espalda=ac('herido_b', .05)), aturdido=ac('aturdido', .12), morir=[ac('morir_1', .10, queda=True)], caido=ac('morir_2', .10, queda=True)),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=2.7), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=2.7, hasta=5.6, nota='trote'), dict(clip='galopar', zancada=z('galopar'), natural=v('galopar'), desde=5.6), dict(clip='olfatear', zancada=z('olfatear'), natural=v('olfatear'), suelta=True)], mezclaMarchas=.16)
ALTO = .885
def exportar():
    E, L = malla(); B = bicho(E); K = clips(B); d = ficha(E, {k['n']: k for k in K}); cb.liviana_de([p for p in L if p.grupo[0] == 0], 2900, dict(cuerpo=1.0, dientes=.2, lengua=.6)); [cb.liviana_de([p for p in L if p.grupo[0] == g], n) for g, n in ((1, 90), (2, 90), (3, 330), (4, 380), (5, 520), (6, 560))]
    P = cb.juntar(L); cb.escribir_c3d(cb.SALIDA + '/thor.c3d', 'thor', ALTO, P, E, K, extra=dict(cadenas=d['cadenas'], variantesDe=d['variantes'])); cb.escribir_ficha('thor', d)
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; a = sys.argv[2] if len(sys.argv) > 2 else 'cabeza'; luz = sys.argv[3] if len(sys.argv) > 3 else 'taller'
    if q == 'ver':
        GRIS = dict(cuerpo=(.62, .42, .27), trufa=(.10, .09, .09), ojos=(.08, .05, .04), quijada=(.45, .33, .25), oreja=(.42, .26, .17)); L = []
        for n, f in dict(cuerpo=CUERPO, trufa=(trufa,), ojos=(ojos,), quijada=(quijada,)).items():
            caja = ((-.15, .58, .19), (.15, .93, .68)) if a == 'cabeza' and n == 'cuerpo' else None; V, N, T = barro(*f).cocer(.0025 if a == 'cabeza' else .005, caja); L.append(cb.Trozo(V, N, T, GRIS[n], (.35 if n in ('trufa', 'ojos') else .7, 0, 0, 0), *cb.pegado(len(V), 0)))
        for V, N, T in orejas()[0]: L.append(cb.Trozo(V, N, T, GRIS['oreja'], (.7, 0, 0, 0), *cb.pegado(len(V), 0)))
        for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .006 if a == 'cabeza' else .012)): p.ao = ao
        P = cb.juntar(L)
        if a == 'cabeza': I = [cb.foto(P, az, el, 1900, (760, 620), (0, .79, .47), 2, luz, piso=False) for az, el in ((90, 2), (0, 4), (38, 14), (20, 38))]
        else: I = [cb.foto(P, az, el, 620, (760, 620), (0, .43, .10), 2, luz) for az, el in ((90, 4), (0, 6), (40, 20), (215, 30))]
        cb.guardar(cb.pegar(I, 2), cb.TMP + f'/thor_{a}.png')
    if q == 'pinta':
        E, L = malla(); P = cb.juntar(L); print(len(P.V), 'puntos', len(P.T), 'triángulos', len(E), 'huesos', {p.nombre: len(p.T) for p in L})
        I = [cb.foto(P, az, el, 640, (760, 620), (0, .43, .12), 2, luz) for az, el in ((60, 14), (0, 10), (-35, 30), (150, 30))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/thor_pinta.png'); cb.hoja_rumbos(P, cb.TMP + '/thor_rumbos.png')
        I = [cb.foto(P, az, el, 1900, (760, 620), (0, .77, .47), 2, luz, piso=False) for az, el in ((38, 14), (0, 25))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/thor_cara.png')
    if q == 'exportar': exportar()
    if q == 'viste':
        E, L = malla(); P = cb.juntar(L); print(len(P.V), 'puntos', len(P.T), 'triángulos', len(E), 'huesos'); import pickle; pickle.dump((E, L), open(cb.TMP + '/thor_malla.pkl', 'wb')); I = []
        for n, g in VARIANTES.items(): print(n, sum(len(p.T) for p in L if p.grupo[0] in [0] + g)); I += [cb.foto(P, az, el, 520, (640, 540), (0, .42, .10), 2, luz, grupos=g) for az, el in ((50, 22), (230, 30))]
        cb.guardar(cb.pegar(I, 4), cb.TMP + '/thor_viste.png'); cb.guardar(cb.pegar([cb.hoja_rumbos(P, grupos=g) for g in VARIANTES.values()], 1, 1), cb.TMP + '/thor_viste_chico.png', 3)
    if q == 'densa':   # la escultura pintada, sin pasar por la liviana
        b = barro(*CUERPO); V, N, T = b.cocer(.0028); hon = cb.hondura(V, N, T); col, mat = pintar(V, N, hon); P = cb.Trozo(V, N, T, col, mat, *cb.pegado(len(V), 0)); P.ao = cb.oclusion([(V, N, T)], .008, .25)[0]
        I = [cb.foto(P, az, el, 760, (900, 760), (0, .42, .12), 2, luz) for az, el in ((90, 12), (50, 30), (180, 35), (230, 30))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/thor_densa.png')
    if q in ('anda', 'clips'):
        import pickle; ruta = cb.TMP + '/thor_malla.pkl'
        if 'nueva' in sys.argv or not __import__('os').path.exists(ruta): E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
        E, L = pickle.load(open(ruta, 'rb')); P = cb.juntar(L); B = bicho(E); K = {k['n']: k for k in clips(B)}; cuales = [n for n in a.split(',') if n in K] or list(K); az = float(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4] != 'nueva' else 60
        for n in cuales:
            k = K[n]; M = MARCHAS.get(n); m = len(k['q']) - 1
            if M: R = ma.patinan(E, k, {p: (f'dedos_{p}' if p[0] == 'd' else f'pata_{p}_4', v3(B.P[p].p[0], 0, B.P[p].p[2])) for p in B.P}, {p: ((M.fases[p] - M.desde) % 1, M.apoyo[p[0]] * .72) for p in B.P}, M.largo); print(n, 'resbala (mm por cuadro)', {a_: round(float(b_), 1) for a_, b_ in R.items()})
            ligero = 'ligero' in sys.argv; nc = 10 if k['bucle'] else 15; c = [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)]; A = cb.tira(P, E, k, c, az=90 if M else az, el=6 if M else 16, ppm=230, tam=(300, 235), centro=(0, .40, .10), col=5, grupos=[1]); cb.guardar(A, cb.TMP + f'/c_{n}.png'); ligero or cb.guardar(cb.pegar([cb.tira(P, E, k, c, az=z, el=30, ppm=cb.PPM, tam=(76, 62), centro=(0, .36, .08), luz='noche', ss=1, grupos=[1]) for z in (90, 45, 0, 225)], 1, 1), cb.TMP + f'/c_{n}_chico.png', 3)
        for n in cuales:
            m = min(ma.hondura_piso(E, P, K[n], 2, [1]))
            if m[0] < -.008: print('  se hunde', n, f'{m[0] * 1000:.0f} mm', m[1])
        print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
