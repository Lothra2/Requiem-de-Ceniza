"""Thor, el bóxer del héroe, el de verdad (31 dic 2026): cabeza grande y cuadrada, hocico corto y hondo, belfos que cuelgan, orejas enteras echadas hacia los lados, caramelo, el pecho blanco y su cadena de acero. Y vivo.
El de antes quedó en `thor_viejo.c3d` (`__thorViejo` lo trae de vuelta, y su taller está en el commit 56aa14d). Las medidas de la cara salen de resolver en 3D los mismos puntos en siete vistas de él (`medidas`).
    $PY thor.py ver [cabeza|cuerpo]   mira la escultura        $PY thor.py medidas   sus proporciones en números
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa

# ------------------------------------------------------------------ las coyunturas (metros, lado izquierdo): macizo, ancho de pecho, las patas rectas y cortas para lo hondo que es
J = {k: np.array(v, float) for k, v in dict(
    raiz=(0, .572, -.228), lomo_1=(0, .578, -.138), lomo_2=(0, .578, -.042), lomo_3=(0, .575, .054), lomo_4=(0, .568, .146), cuello_1=(0, .578, .214), cuello_2=(0, .664, .274), cabeza=(0, .738, .322),
    esc=(.056, .606, .126), hum=(.104, .432, .240), rad=(.106, .326, .100), man=(.100, .124, .110), ded=(.101, .040, .130), pun=(.102, .016, .188),
    fem=(.080, .516, -.262), tib=(.110, .344, -.160), met=(.100, .160, -.332), dtr=(.100, .040, -.312), ptr=(.101, .016, -.254),
    cola=(0, .597, -.334), cola5=(0, .650, -.384)).items()}
INCLINA = gr(5); KC = 1.16   # la nariz un poco hacia abajo, y la cabeza algo más grande que la de verdad: a 50 puntos de largo se tiene que leer
Rc = rx(-INCLINA)        # filas: los ejes de la cabeza (z hacia la trufa) en el cuerpo
def en_cabeza(b): return b.entra(Rc, J['cabeza'], KC)
def cab(p): return J['cabeza'] + np.asarray(p, float) * KC @ Rc      # de la cabeza al cuerpo
def a_cab(V): return (np.asarray(V, float) - J['cabeza']) @ Rc.T / KC   # y del cuerpo a la cabeza
OJO = v3(.0398, .0350, .1185); R_OJO = .0150; MIRA = uni(v3(.17, .06, 1))      # los ojos miran al frente
MARCO_OJO = eje(MIRA)
def sobre(b, pts, fuera=0.0):
    """Puntos de la cabeza llevados a la piel que ya está puesta: los surcos y las arrugas nacen justo en la superficie."""
    G = cab(np.array(pts, float))
    for _ in range(4): G = G - (b.d(G) - fuera)[:, None] * b.n(G)
    return [a_cab(g) for g in G]
def piel(b, pts, fuera=0.0):
    G = np.array(pts, float)
    for _ in range(4): G = G - (b.d(G) - fuera)[:, None] * b.n(G)
    return [g for g in G]

# ------------------------------------------------------------------ el barro
def tronco(b):
    """Pecho hondo (pasa del codo) y ancho, costillas redondas, lomo corto y fuerte, cintura apenas recogida, grupa musculosa."""
    b.perfil([  # z, arriba, abajo, alto del ancho mayor, medio ancho, cuadrada arriba, cuadrada abajo
        (-.360, .575, .524, .548, .018, 2.0, 2.0), (-.345, .600, .478, .540, .054, 2.0, 2.0), (-.310, .621, .438, .530, .090, 2.1, 2.0), (-.255, .633, .424, .526, .101, 2.2, 2.0), (-.200, .635, .418, .526, .095, 2.3, 2.0),
        (-.150, .634, .402, .520, .094, 2.4, 2.0), (-.100, .631, .374, .508, .106, 2.3, 2.0), (-.040, .629, .338, .490, .122, 2.2, 1.95), (.020, .632, .312, .476, .132, 2.1, 1.9), (.080, .642, .296, .468, .133, 2.0, 1.85),
        (.130, .652, .292, .464, .126, 1.95, 1.85), (.180, .648, .300, .464, .114, 1.9, 1.9), (.230, .622, .322, .466, .100, 2.0, 2.0), (.276, .576, .364, .468, .074, 2.0, 2.0), (.306, .520, .420, .470, .028, 2.0, 2.0)], k=.03, n='tronco')
    b.hueso((0, .624, -.30), (0, .626, .02), 0, 0, k=.013, op='surco', am=.0030, n='lomo')                                     # la canal del lomo entre los dos músculos largos
    for z, y in ((-.060, .010), (-.020, .004), (.020, 0)):                                                                      # las últimas costillas, apenas
        b.tubo([(.092, .572 + y, z + .010), (.125, .500 + y, z - .010), (.114, .418 + y, z + .012), (.070, .358 + y, z + .040)], (0, 0), op='surco', am=-.0011, k=.0130, par=True, n='costilla')
    b.tubo([(.070, .438, -.200), (.095, .410, -.150), (.100, .374, -.090), (.082, .340, -.020)], (0, 0), op='surco', am=.0026, k=.0180, par=True, n='costilla')   # el borde de abajo de las costillas
    b.huevo((.054, .612, -.214), (.026, .014, .032), k=.036, par=True, n='cadera')                                             # la punta de la cadera
    b.huevo((0, .650, .112), (.040, .014, .058), k=.04, n='cruz')
def cuello(b):
    b.lineas((.200, .572), (.62, .78), [(.03, .606), (.080, .640), (.115, .667), (.155, .699), (.198, .737), (.240, .773), (.280, .798), (.326, .803)], [(.236, .340), (.300, .404), (.335, .476), (.352, .546), (.367, .604), (.392, .650), (.428, .684)],
             [(0, .110, .45, 2.0, 2.0), (.25, .113, .45, 2.0, 2.0), (.5, .099, .5, 2.0, 2.1), (.75, .086, .52, 2.0, 2.2), (1, .074, .5, 2.0, 2.2)], k=.045, n='cuello')
    b.lonja((.066, .738, .296), (.103, .612, .266), .040, .048, (1, 0, 0), .42, k=.030, par=True, n='cuello'); b.lonja((.103, .612, .266), (.117, .486, .246), .048, .040, (1, 0, 0), .42, k=.030, par=True, n='cuello')     # del cráneo al hombro
    b.tubo([(.058, .700, .366), (.056, .626, .352), (.042, .536, .330), (.022, .450, .312)], (.020, .024, .027, .026), k=.024, par=True, n='cuello')            # el que baja por la garganta al esternón
    b.tubo([(.072, .706, .362), (.075, .620, .338), (.062, .526, .316)], (0, 0), op='surco', am=.0026, k=.0170, par=True, n='yugular')
    b.huevo((0, .446, .272), (.064, .070, .044), k=.05, n='pecho'); b.huevo((.058, .398, .246), (.060, .070, .052), k=.044, par=True, n='pecho')                   # la proa del pecho y los pectorales, bien marcados
    b.hueso((0, .472, .342), (0, .346, .260), 0, 0, k=.0140, op='surco', am=.0060, n='pecho')
    # la papada: la piel suelta de la garganta hace dos pliegues que cruzan de lado a lado
    for y, z, a in ((.640, .402, .0060), (.606, .386, .0050)): b.tubo(piel(b, [(.086, y + .044, z - .092), (.066, y + .014, z - .040), (.034, y - .004, z - .008), (0, y - .010, z), (-.034, y - .004, z - .008), (-.066, y + .014, z - .040), (-.086, y + .044, z - .092)]), (0, 0), op='surco', am=a, k=.0088, n='papada')
def cabeza(b):
    """Lo que él mira. El cráneo ancho de frente apenas curva, el escalón marcado, el hocico corto, hondo y casi tan ancho como la cabeza, y los belfos que cuelgan más que la quijada."""
    en_cabeza(b); mo = MARCO_OJO
    b.lineas((.045, .012), (1, 0), [(-.052, .026), (-.038, .056), (-.014, .0740), (.022, .0815), (.058, .0815), (.088, .0765), (.109, .0670), (.123, .0540), (.1315, .0370), (.1365, .0165)], [(-.052, -.006), (-.038, -.038), (-.014, -.057), (.022, -.066), (.058, -.068), (.088, -.065), (.109, -.061), (.123, -.056), (.1315, -.048), (.1365, -.034)],
             [(0, .030, .55, 2.0, 2.0), (.10, .053, .55, 2.2, 2.0), (.28, .0685, .55, 2.5, 2.1), (.50, .0745, .52, 2.7, 2.2), (.68, .0745, .52, 2.8, 2.2), (.84, .0670, .55, 2.7, 2.2), (.94, .0540, .58, 2.5, 2.1), (1, .039, .6, 2.2, 2.0)], k=.02, n='craneo')
    b.huevo((.0490, -.0200, .0620), (.0310, .0440, .0520), k=.026, par=True, n='cachete')                                                                   # el cachete (masetero)
    b.huevo((.0450, .0080, .1010), (.0300, .0250, .0290), k=.022, par=True, n='pomulo')
    # el hocico: un bloque, más hondo que largo, que termina recto
    b.lineas((.155, -.022), (1, 0), [(.106, .0220), (.130, .0140), (.146, .0118), (.162, .0128), (.176, .0145), (.187, .0125), (.1935, .0035)], [(.106, -.052), (.130, -.060), (.146, -.0635), (.162, -.0640), (.176, -.0610), (.187, -.0530), (.1935, -.0400)],
             [(0, .0590, .40, 1.75, 2.3), (.30, .0605, .37, 1.70, 2.4), (.60, .0600, .35, 1.70, 2.4), (.82, .0560, .35, 1.80, 2.4), (.94, .0480, .38, 2.0, 2.4), (1, .037, .42, 2.1, 2.3)], k=.030, n='hocico')
    b.huevo((.0285, -.0335, .1735), (.0310, .0325, .0250), k=.020, par=True, n='belfo')                                                                     # las almohadillas de los bigotes
    # los belfos: por delante bajan en diagonal desde el surco (la boca hace una U al revés), por el costado cuelgan más que la quijada y atrás se meten en el cachete
    b.lonja((.0170, -.0330, .1850), (.0435, -.0705, .1705), .0195, .0230, (.45, 0, .9), .62, k=.012, par=True, n='belfo')
    b.lonja((.0445, -.0600, .1690), (.0530, -.0720, .1370), .0265, .0275, (1, 0, .15), .44, k=.022, par=True, n='belfo')
    b.lonja((.0525, -.0660, .1370), (.0575, -.0460, .1020), .0245, .0225, (1, 0, .10), .50, k=.030, par=True, n='belfo')
    b.huevo((.0290, .0560, .1140), (.0255, .0130, .0165), rz(gr(13)), k=.020, par=True, n='ceja')
    b.huevo((.0620, .0340, .0230), (.0140, .0190, .0170), k=.012, par=True, n='oreja_pie')
    # el ojo: una cáscara sobre el globo y la abertura cavada en ella (los párpados salen solos), un poco caída por fuera: la mirada mansa
    b.huevo(OJO, (R_OJO + .0036,) * 3, k=.010, par=True, n='parpado')
    b.huevo(OJO + MIRA * .0165 + mo[1] * .0006, (.0146, .0106, .0150), mo, k=.0022, op='-', par=True, n='abertura'); b.huevo(OJO + MIRA * .0135 - mo[0] * .0085 - mo[1] * .0006, (.0085, .0058, .0120), mo, k=.003, op='-', par=True, n='abertura'); b.huevo(OJO + MIRA * .0125 + mo[0] * .0092 - mo[1] * .0044, (.0072, .0056, .0110), mo, k=.003, op='-', par=True, n='abertura')
    b.tubo([OJO + MIRA * .0125 + mo[0] * x + mo[1] * y for x, y in ((-.020, .006), (-.010, .0165), (.004, .0188), (.017, .0120), (.0225, .000))], (0, 0), op='surco', am=.0044, k=.0036, par=True, n='arruga')   # el pliegue de arriba del párpado
    b.tubo([OJO + MIRA * .0110 + mo[0] * x + mo[1] * y for x, y in ((-.021, -.004), (-.010, -.0155), (.004, -.0175), (.017, -.0125))], (0, 0), op='surco', am=.0034, k=.0036, par=True, n='arruga')          # y la bolsa de abajo
    # surcos: el del medio de la frente, los dos cortos entre las cejas, y los pliegues que bajan del escalón por el costado del hocico
    b.tubo(sobre(b, [(0, .018, .142), (0, .044, .132), (0, .066, .108), (0, .082, .070)]), (0, 0), op='surco', am=.0062, k=.0078, n='surco')
    b.tubo(sobre(b, [(.0105, .030, .136), (.0120, .048, .128), (.0135, .064, .112), (.0150, .076, .092)]), (0, 0), op='surco', am=.0030, k=.0056, par=True, n='arruga')
    b.tubo(sobre(b, [(.0120, .0170, .1420), (.0280, .0140, .1420), (.0430, .0030, .1400), (.0550, -.0150, .1330), (.0610, -.0340, .1220), (.0620, -.0480, .1080)]), (0, 0), op='surco', am=.0056, k=.0076, par=True, n='arruga')
    b.tubo(sobre(b, [(.0340, .0150, .1360), (.0520, .0060, .1300), (.0640, -.0100, .1140), (.0700, -.0280, .0960)]), (0, 0), op='surco', am=.0040, k=.0070, par=True, n='arruga')
    b.tubo(sobre(b, [(.0190, .0130, .1580), (.0380, .0050, .1570), (.0520, -.0110, .1520), (.0590, -.0290, .1440)]), (0, 0), op='surco', am=.0046, k=.0056, par=True, n='arruga')
    b.tubo(sobre(b, [(.0740, .0180, .0380), (.0740, -.0100, .0300), (.0680, -.0420, .0240)]), (0, 0), op='surco', am=.0050, k=.0080, par=True, n='arruga'); b.tubo(sobre(b, [(.0720, .0060, .0100), (.0700, -.0220, .0020), (.0620, -.0520, -.0010)]), (0, 0), op='surco', am=.0050, k=.0085, par=True, n='arruga')   # los del cachete, donde empieza el cuello
    # la boca por dentro (la quijada va aparte): el techo en arco deja la U al revés
    b.hueso((0, -.0770, .0600), (0, -.0755, .2150), .0310, .0300, k=.0060, op='-', n='boca')
    b.hueso((0, -.0100, .2010), (0, -.0500, .1975), 0, 0, k=.0038, op='surco', am=.0085, n='surco')                                                        # de la trufa al labio
    for t in np.linspace(0, 1, 6): b.huevo((mez(.0500, .0565, t), mez(-.0960, -.0680, t ** 1.4), mez(.1480, .1080, t)), (.0040, .0046, .0036), k=.0036, par=True, n='pico')      # el borde de abajo, con sus picos
    b.sale()
def trufa(b):
    """Ancha, alta y apenas respingada, con los agujeros grandes en forma de coma."""
    en_cabeza(b); b.caja((0, -.0010, .1905), (.0232, .0155, .0110), .0100, k=.006, n='trufa'); b.huevo((0, .0100, .1850), (.0215, .0078, .0125), k=.008, n='trufa'); b.huevo((.0150, -.0030, .1955), (.0116, .0130, .0100), k=.006, par=True, n='trufa')
    b.huevo((0, -.0110, .1950), (.0090, .0070, .0080), k=.006, n='trufa')
    b.huevo((.0122, -.0028, .2065), (.0072, .0066, .0080), k=.003, op='-', par=True, n='nariz'); b.tubo([(.0145, -.0052, .2040), (.0212, -.0082, .2000), (.0258, -.0062, .1930)], (.0030, .0024, .0014), k=.003, op='-', par=True, n='nariz'); b.hueso((0, .0060, .2030), (0, -.0190, .2030), 0, 0, k=.0030, op='surco', am=.0052, n='nariz'); b.sale()
def ojos(b): en_cabeza(b); b.huevo(OJO, (R_OJO,) * 3, k=0, par=True, n='ojo'); b.sale()
QUIJ = v3(.050, -.018, .034); ABRE = gr(16)     # la quijada se esculpe abierta (así no se pega al belfo) y los movimientos la cierran
def en_quijada(b): b.entra(rx(ABRE).T, v3(0, QUIJ[1], QUIJ[2])); o = v3(0, QUIJ[1], QUIJ[2]); return lambda *a: v3(*a) - o
def quijada(b):
    en_cabeza(b); p = en_quijada(b)
    b.hueso(p(.0400, -.0460, .0600), p(.0300, -.0690, .1640), .0140, .0170, k=.018, par=True, n='mandibula'); b.lonja(p(0, -.0600, .0750), p(0, -.0730, .1740), .030, .034, (0, 1, 0), .50, k=.018, n='mandibula')
    b.caja(p(0, -.0640, .1770), (.0318, .0190, .0190), .0165, k=.014, n='menton'); b.huevo(p(.0150, -.0535, .1835), (.0180, .0130, .0120), k=.012, par=True, n='menton'); b.huevo(p(0, -.0535, .1840), (.0165, .0118, .0110), k=.010, n='menton'); b.hueso(p(0, -.045, .199), p(0, -.078, .196), 0, 0, k=.0050, op='surco', am=.0030, n='menton')
    b.lonja(p(0, -.0440, .0900), p(0, -.0470, .1760), .024, .026, (0, 1, 0), .34, k=.006, op='-', n='cuna'); b.sale(); b.sale()
def red_oreja():
    """Del nacimiento a la punta (filas), del canto de adelante al de atrás (columnas). Sale de la esquina del cráneo hacia el lado, abierta hacia adelante (se le ve lo rosado), y el último tercio se dobla y cae como una lengüeta ancha."""
    R = np.array([[(.0390, .0680, .0420), (.0500, .0610, .0200), (.0590, .0440, .0100), (.0660, .0240, .0150)], [(.0530, .0890, .0360), (.0610, .0770, .0080), (.0695, .0540, -.0020), (.0755, .0280, .0080)],
        [(.0710, .0965, .0250), (.0755, .0840, -.0060), (.0810, .0610, -.0125), (.0850, .0340, .0000)], [(.0880, .0945, .0170), (.0920, .0870, -.0070), (.0950, .0700, -.0175), (.0965, .0470, -.0150)],
        [(.1000, .0835, .0160), (.1060, .0790, -.0010), (.1085, .0650, -.0130), (.1070, .0450, -.0175)], [(.0995, .0635, .0190), (.1085, .0590, .0030), (.1140, .0480, -.0080), (.1120, .0310, -.0140)],
        [(.0985, .0405, .0180), (.1075, .0355, .0040), (.1140, .0260, -.0040), (.1125, .0130, -.0100)], [(.0995, .0185, .0130), (.1055, .0135, .0050), (.1105, .0070, .0000), (.1100, .0010, -.0050)],
        [(.1015, .0065, .0090), (.1045, .0035, .0050), (.1070, .0000, .0030), (.1075, -.0020, .0000)]], float); R[4:, :, 1] = .083 + (R[4:, :, 1] - .083) * .89; return R      # (lo que cae mide lo que en las fotos: 0,085 m de la cumbre a la punta)
def orejas(nu=22, nv=40):
    """`lado` 1 es lo de afuera (el pelo). El canto va grueso, como un rodete."""
    V, N, T, uv, lado = cb.lamina(red_oreja(), nu, nv, lambda U, W: .0062 + .0036 * sua(.30, .04, U) * sua(1.0, .7, W), .55, (0, .6, -1)); V = cab(V); N = N @ Rc; Q = [(V, N, T)]; Q.append(cb.espejar(V, N, T)); return Q, uv, lado
def pata_del(b):
    """Derecha y firme: hombro ancho, tríceps marcado, antebrazo grueso y mano grande."""
    e, h, r, m, d, p = (J[k] for k in ('esc', 'hum', 'rad', 'man', 'ded', 'pun'))
    b.lonja((.064, .602, .132), (.108, .452, .240), .044, .042, (1, 0, -.15), .50, k=.034, par=True, n='hombro')                                                     # supraespinoso (delante de la espina)
    b.lonja((.066, .592, .086), (.112, .448, .194), .052, .040, (1, 0, -.15), .50, k=.026, par=True, n='hombro')                                                    # infraespinoso (detrás)
    b.tubo([(.090, .589, .126), (.108, .532, .164), (.122, .470, .206)], (0, 0), op='surco', am=-.0018, k=.0110, par=True, n='hombro')                                # la espina de la escápula
    b.huevo((.108, .442, .236), (.034, .046, .040), k=.034, par=True, n='hombro')                                                                                     # la punta del hombro
    b.lonja((.100, .532, .070), (.118, .366, .080), .062, .042, (1, 0, 0), .56, k=.028, par=True, n='triceps'); b.lonja((.112, .470, .146), (.121, .372, .100), .050, .035, (1, 0, 0), .60, k=.026, par=True, n='triceps')   # tríceps: cabeza larga y lateral
    b.tubo([(.112, .460, .192), (.131, .410, .148), (.133, .362, .110)], (0, 0), op='surco', am=.0024, k=.0120, par=True, n='triceps')
    b.hueso(h + v3(0, 0, -.004), r + v3(0, .012, .010), .046, .040, k=.022, par=True, n='brazo'); b.hueso(h + v3(-.014, -.02, .006), r + v3(-.007, .01, .026), .032, .026, k=.018, par=True, n='brazo')
    b.hueso(r + v3(.002, .030, -.036), r + v3(0, -.006, -.010), .0190, .030, k=.014, par=True, n='codo')
    b.hueso(r, m, .0430, .0272, k=.018, par=True, n='antebrazo'); b.lonja(r + v3(.012, -.010, .020), r + v3(.004, -.125, .015), .037, .021, (0, 0, 1), .8, k=.014, par=True, n='antebrazo'); b.lonja(r + v3(-.002, -.010, -.018), r + v3(0, -.112, -.012), .032, .016, (0, 0, 1), .8, k=.014, par=True, n='antebrazo')
    b.tubo([r + v3(.040, -.020, .012), r + v3(.034, -.080, .012), r + v3(.024, -.140, .010)], (0, 0), op='surco', am=.0030, k=.0080, par=True, n='antebrazo')
    b.huevo(m + v3(0, .002, .004), (.0305, .029, .0290), k=.012, par=True, n='carpo'); b.huevo(m + v3(.002, -.014, -.022), (.0110, .0135, .0100), k=.008, par=True, n='carpo')
    b.hueso(m, d + v3(0, .008, 0), .0250, .0275, k=.012, par=True, n='mano'); pie(b, d, .0405)
DEDOS = ((-.0285, .027, .0148), (-.0105, .047, .0164), (.0105, .047, .0164), (.0285, .027, .0148))
def pie(b, d, an):
    """La mano del perro: cuatro dedos arqueados y separados, con su nudillo, su surco y su yema."""
    b.huevo((d[0], .032, d[2] + .010), (an * .88, .026, .037), k=.012, par=True, n='pie'); b.huevo((d[0], .012, d[2] + .010), (an * .70, .012, .026), k=.008, par=True, n='yema')
    for x, z, r in DEDOS:
        x, r = x * an / .0405, r * an / .0405; b.hueso((d[0] + x * .82, .038, d[2] + z - .021), (d[0] + x, .0335, d[2] + z - .002), r * .82, r * .98, k=.0046, par=True, n='pie'); b.hueso((d[0] + x, .0335, d[2] + z - .002), (d[0] + x * 1.03, .0145, d[2] + z + .010), r * .98, r * .88, k=.004, par=True, n='pie')
def unas():
    """Las uñas, claras: se le ven en las fotos. Devuelve (punto, punta, radio, hueso, z) por dedo."""
    U = []
    for k, d, an in (('d', J['ded'], .0405), ('t', J['dtr'], .0375)):
        for s, l in ((1, 'l'), (-1, 'r')):
            for x, z, r in DEDOS: x, r = x * an / .0405, r * an / .0405; a = v3(s * d[0] + s * x * 1.03, .0170, d[2] + z + .010 + r * .55); U.append((a, a + v3(0, -.0125, .0135), r * .36, f'dedos_d{l}' if k == 'd' else f'pata_t{l}_4'))
    return U
def pata_tra(b):
    f, t, m, d, p = (J[k] for k in ('fem', 'tib', 'met', 'dtr', 'ptr'))
    b.lonja((.066, .570, -.262), (.100, .446, -.234), .076, .086, (1, 0, 0), .50, k=.030, par=True, n='muslo')                                                       # glúteos y bíceps femoral
    b.lonja((.100, .466, -.226), (.115, .366, -.188), .080, .050, (1, 0, 0), .50, k=.032, par=True, n='muslo')
    b.lonja((.074, .548, -.200), (.108, .370, -.158), .052, .038, (1, 0, 0), .62, k=.022, par=True, n='muslo')                                                       # cuádriceps y tensor
    b.lonja((.066, .546, -.326), (.092, .352, -.248), .043, .034, (1, 0, 0), .74, k=.018, par=True, n='muslo')                                                       # semitendinoso (el borde de atrás)
    b.tubo([(.093, .558, -.300), (.119, .456, -.280), (.121, .380, -.248)], (0, 0), op='surco', am=.0024, k=.0180, par=True, n='muslo')
    b.tubo([(.080, .594, -.215), (.112, .486, -.186), (.125, .400, -.174)], (0, 0), op='surco', am=.0018, k=.0170, par=True, n='muslo')
    b.lonja((.076, .424, -.140), (.104, .372, -.150), .028, .029, (1, 0, 0), .40, k=.026, par=True, n='ijar')                                                         # el pliegue del ijar a la rodilla
    b.huevo(t + v3(0, .006, .010), (.036, .040, .034), k=.016, par=True, n='rodilla'); b.huevo(t + v3(.002, -.028, .008), (.021, .024, .018), k=.014, par=True, n='rodilla')
    b.hueso(t + v3(-.002, -.018, -.012), m + v3(0, .026, .012), .044, .0250, k=.020, par=True, n='pierna'); b.lonja(t + v3(.002, -.010, -.050), t + v3(-.005, -.100, -.118), .042, .018, (1, 0, 0), .72, k=.016, par=True, n='pierna')     # tibial y gemelos
    b.tubo([t + v3(-.005, -.080, -.112), t + v3(-.007, -.114, -.150), m + v3(0, .046, -.031)], (.0190, .0125, .0125), k=.010, par=True, n='tendon'); b.lonja(t + v3(-.007, -.088, -.095), m + v3(0, .040, -.012), .025, .016, (1, 0, 0), .42, k=.010, par=True, n='tendon')
    b.hueso(m + v3(0, .042, -.027), m + v3(0, .000, -.008), .0165, .0220, k=.012, par=True, n='corvejon'); b.huevo(m + v3(0, .004, 0), (.0255, .030, .0275), k=.012, par=True, n='corvejon')
    b.hueso(m, d + v3(0, .006, 0), .0240, .0252, k=.010, par=True, n='caña'); pie(b, d, .0375)
def cola(b): b.tubo([J['cola'] + v3(0, -.012, .024), J['cola'] + v3(0, .014, -.020), J['cola'] + v3(0, .040, -.042), J['cola5']], (.037, .0275, .0205, .0135), k=.024, n='cola')
def barro(*f):
    b = Barro(); [g(b) for g in f]; return b
CUERPO = (tronco, cuello, pata_del, pata_tra, cola, cabeza)

# ------------------------------------------------------------------ la pintura
C = {k: hexa(v) for k, v in dict(leon='#bf7f45', sol='#d79b5a', hondo='#955e33', oscuro='#6e4220', blanco='#efe9de', sucio='#cbbda6', mascara='#2a1f1b', negro='#16100e', antifaz='#3e2b20', trufa='#17110f', oreja='#553220', oreja2='#2c1a10', cana='#a59b8c', piel='#c08a72', rosa='#d4707a', boca='#260f10', labio='#130d0c',
    barro='#5a4532', iris='#2b1408', iris2='#5e3216', diente='#e6dcc4', uña='#cdbb9c', acero='#c2c6ca', acero2='#7a7f85').items()}
def capa(c, d, k): k = np.clip(k, 0, 1)[:, None]; return c * (1 - k) + np.asarray(d) * k
def al_trazo(P, pts):
    """Distancia a una línea quebrada con ancho propio en cada punto: menos que cero es adentro. pts: (x, y, medio ancho)."""
    q = np.array(pts, float); m = np.full(len(P), 9.0)
    for a, b in zip(q[:-1], q[1:]): d = b[:2] - a[:2]; u = np.clip(((P - a[:2]) @ d) / (d @ d + 1e-12), 0, 1); m = np.minimum(m, np.linalg.norm(P - a[:2] - u[:, None] * d, axis=1) - (a[2] + (b[2] - a[2]) * u))
    return m
def blanco_pecho(V, N, b):
    """Lo blanco del pecho, visto de frente: una raya fina baja del cuello y se abre como un pájaro. El ala de SU derecha es más ancha y cae hacia la axila; la otra es un arco fino. Y una mancha chica en la garganta."""
    P = V[:, :2]; f = sua(.02, .30, N[:, 2] + .25 * (V[:, 1] > .60)) * sua(.14, .19, V[:, 2])
    raya = al_trazo(P, [(.004, .556, .0030), (.002, .520, .0062), (.000, .486, .0085), (-.002, .468, .0120)])
    der = np.minimum(al_trazo(P, [(-.004, .468, .0110), (-.032, .464, .0190), (-.060, .448, .0230), (-.070, .422, .0150)]), al_trazo(P, [(-.062, .440, .0170), (-.066, .408, .0120), (-.058, .372, .0040)]))
    izq = al_trazo(P, [(0, .470, .0085), (.024, .480, .0060), (.048, .474, .0062), (.064, .452, .0058), (.066, .424, .0036)])
    m = np.minimum.reduce([raya, der, izq]) + b * .80; pecho = sua(.0040, -.0030, m) * f
    g = np.sqrt((V[:, 0] / .025) ** 2 + ((V[:, 1] - .600) / .026) ** 2) + b * 34; return np.maximum(pecho, sua(1.14, .70, g) * sua(.32, .37, V[:, 2]) * sua(.30, -.05, N[:, 1]))
def pintar(V, N, hon):
    """Color (sRGB), materia y cuánto pelo se le ve en cada punto. Un solo caramelo limpio, sin silla oscura: lo que lo dibuja es la luz sobre el músculo."""
    X = np.abs(V[:, 0]); y, z = V[:, 1], V[:, 2]; n1, n2, n3 = ru(V, 9, 3, 1), ru(V, 26, 2, 4), ru(V, (150, 60, 45), 2, 7); h = a_cab(V); hx = np.abs(h[:, 0]); hy, hz = h[:, 1], h[:, 2]; NH = N @ Rc.T; es_cab = sua(-.030, .010, hz) * sua(-.098, -.082, hy)
    c = np.tile(C['leon'], (len(V), 1)); arriba = sua(.10, .95, N[:, 1]); pat = sua(.36, .22, y); cue = (1 - es_cab)
    c = capa(c, C['hondo'], .34 * arriba * sua(.52, .60, y) * cue * (.7 + .6 * n1)); c = capa(c, C['sol'], .52 * sua(.25, -.45, N[:, 1]) * sua(.24, .36, y) * cue); c = capa(c, C['sol'], .34 * sua(.10, .32, z) * sua(.62, .46, y) * sua(.36, .42, y) * cue)      # más hondo por arriba, dorado por debajo y en el pecho
    c = capa(c, C['hondo'], .40 * pat * (.6 + .8 * n1)); c = capa(c, C['oscuro'], .40 * sua(.150, .060, y) * (.5 + n1)); c = capa(c, C['piel'], .55 * sua(.13, .07, X) * sua(-.12, -.18, z) * sua(-.31, -.26, z) * sua(.47, .42, y) * sua(.28, .34, y) * sua(.35, -.3, N[:, 1]))   # la ingle, con la piel a la vista
    b = .012 * n1 + .010 * n2; ded_d = J['ded'][2]; ded_t = J['dtr'][2]
    toes = np.maximum(sua(.040, .030, y + b * 1.1) * sua(ded_d + .031, ded_d + .043, z + b * 1.0) * (z > 0), sua(.056, .042, y + b * 1.3) * sua(ded_t + .010, ded_t + .024, z + b * 1.3) * (z < 0))
    w = np.clip(np.maximum(blanco_pecho(V, N, b), toes), 0, 1)
    # --- la cara. La máscara: negra en el hocico entero, sube por el lagrimal hasta el antifaz, y por arriba se corta justo detrás de la trufa
    bh = .0055 * n2 + .0040 * ru(V, 60, 2, 3) + .0030 * ru(V, (170, 90, 60), 2, 13); zb = np.interp(hy, [-.080, -.055, -.030, -.010, .006, .016], [.100, .098, .112, .128, .142, .160]); masc = sua(zb - .007, zb + .009, hz + bh) * es_cab
    do = np.sqrt(((hx - OJO[0] + .0015) / 1.10) ** 2 + ((hy - OJO[1] - .0010) / .92) ** 2 + ((hz - OJO[2]) * .75) ** 2); anti = sua(.0272, .0180, do + bh * .9) * es_cab
    ceja = sua(.0095, .0020, al_trazo(np.stack([hx, hy], 1), [(.0400, .0540, .0010), (.0300, .0600, .0030), (.0225, .0650, .0034)]) + bh * .7) * sua(.08, .10, hz) * es_cab * .66; lagr = sua(.0125, .0055, np.sqrt(((hx - .0270) / .9) ** 2 + ((hy - .0165) / 1.3) ** 2) + bh * .7) * sua(.118, .130, hz) * es_cab
    c = capa(c, C['oscuro'], .55 * es_cab * sua(.050, .010, np.abs(hz + bh - zb)) * (1 - masc)); c = capa(c, C['hondo'], .50 * es_cab * sua(.012, .040, hx) * sua(.075, .100, hz) * sua(.020, -.015, hy)); c = capa(c, C['hondo'], .30 * es_cab * sua(.02, .0, np.abs(hx)) * sua(.03, .07, hy)); c = capa(c, C['hondo'], .38 * es_cab * sua(.036, .060, hy) * sua(.02, .10, hz) * (.7 + .8 * n1))
    osc = np.maximum.reduce([masc, anti * .88, ceja * .74, lagr * .8]); c = capa(c, C['antifaz'], osc * .95); c = capa(c, C['mascara'], np.maximum(masc * .93, sua(.0225, .0165, do) * es_cab)); 
    # las canas: a los dos lados del surco, en el mentón y pocas en las cejas; sueltas, nunca una mancha
    pelos = ru(V, (330, 110, 130), 2, 21) * 1.2; can = np.maximum(sua(.0065, .0190, hx + bh * .5) * sua(.0560, .0340, hx) * sua(.006, -.020, hy) * sua(-.080, -.058, hy) * sua(.146, .176, hz), .35 * sua(.0200, .0120, np.abs(hx - .046)) * sua(-.030, -.050, hy) * sua(.12, .14, hz)) * es_cab
    c = capa(c, C['cana'], can * np.clip(.54 + .10 * pelos, 0, .70)); c = capa(c, C['cana'], .30 * es_cab * np.clip(.4 + pelos, 0, 1) * np.maximum(sua(.006, .002, np.abs(hy - .0150)) * sua(.022, .012, hx) * sua(.160, .168, hz), ceja * .7)); c = capa(c, hexa('#9a8064'), .40 * es_cab * sua(.016, .006, np.sqrt(hx ** 2 + (hz - .055) ** 2)) * sua(.06, .07, hy) * np.clip(.5 + pelos, 0, 1))
    lab = np.maximum(sua(.0060, .0022, np.abs(np.hypot(hx, hy + .0765) - .0315)) * sua(-.040, -.046, hy) * sua(.10, .13, hz), sua(-.0800, -.0880, hy + bh * .5) * sua(.095, .105, hz)) * es_cab; c = capa(c, C['labio'], lab)      # el borde del labio, negro y mojado
    dentro = sua(.040, .034, hx) * sua(.07, .10, hz) * sua(-.2, -.6, NH[:, 1]) * sua(.0335, .0300, np.hypot(hx, hy + .0765)) * es_cab; c = capa(c, C['boca'], dentro)
    c = c * (1 + .07 * n1 + .05 * n2 + .07 * n3)[:, None] * (1 - .30 * np.clip(hon, 0, 1))[:, None]; c = capa(c, C['blanco'] * (1 + .05 * n3)[:, None], w)
    ba = sua(.050, .006, y + .024 * n1 + .010 * n2) * .30; c = capa(c, C['barro'], ba)      # apenas el polvo del camino
    asp = .50 + .06 * n1 + .04 * n2; asp = mez(asp, .56, np.clip(osc, 0, 1)); asp = mez(asp, .24, np.clip(np.maximum(lab, dentro), 0, 1)) + .15 * ba; pelo = np.clip(.24 + .16 * w + .46 * can + .06 * osc - .9 * np.maximum(lab, dentro) - .9 * sua(.0205, .0180, do) * es_cab, 0, 1)
    return np.clip(c, 0, 1), np.stack([np.clip(asp, .2, .95), 0 * y, .05 + 0 * y, 0 * y], 1), pelo
# ------------------------------------------------------------------ el esqueleto
def esqueleto():
    E = cb.Esqueleto(); q = J; esp = lambda p: v3(p) * [-1, 1, 1]
    E.pon('raiz', None, q['raiz'], forma=[((-.050, .572, -.29), (.050, .572, -.29), .034), ((0, .552, -.32), (0, .552, -.22), .042)])
    E.pon('lomo_1', 'raiz', q['lomo_1'], forma=[((0, .572, -.165), (0, .572, -.095), .038), ((0, .492, -.17), (0, .462, -.095), .048)])
    E.pon('lomo_2', 'lomo_1', q['lomo_2'], forma=[((0, .562, -.060), (0, .562, .010), .038), ((0, .452, -.055), (0, .440, .010), .080)])
    E.pon('lomo_3', 'lomo_2', q['lomo_3'], forma=[((0, .562, .045), (0, .562, .105), .040), ((0, .440, .050), (0, .430, .105), .090), ((0, .365, .05), (0, .350, .11), .046)])
    E.pon('lomo_4', 'lomo_3', q['lomo_4'], forma=[((0, .572, .140), (0, .562, .195), .038), ((0, .450, .145), (0, .450, .215), .076), ((0, .365, .15), (0, .385, .25), .040)])
    E.pon('cuello_1', 'lomo_4', q['cuello_1'], forma=[((0, .600, .235), (0, .662, .272), .040)]); E.pon('cuello_2', 'cuello_1', q['cuello_2'], forma=[((0, .697, .296), (0, .742, .322), .040)])
    E.pon('cabeza', 'cuello_2', q['cabeza'], fin=cab((0, .02, .18)), forma=[(cab((0, .02, .03)), cab((0, -.005, .150)), .036)]); E.pon('quijada', 'cabeza', cab((0, QUIJ[1], QUIJ[2])), fin=cab((0, -.11, .170)))
    a, c = cab((0, -.0585, .095)), cab((0, -.0985, .150)); E.pon('quijada_lengua_1', 'quijada', a); E.pon('quijada_lengua_2', 'quijada_lengua_1', a + (c - a) * .55); E.pon('quijada_lengua_3', 'quijada_lengua_2', a + (c - a) * .97, fin=a + (c - a) * 1.6 + v3(0, -.05, 0))
    for l, m in (('l', v3), ('r', esp)): R = red_oreja(); E.pon(f'cuelga_oreja_{l}_1', 'cabeza', m(cab(R[0, 1])), fin=m(cab(R[3, 1]))); E.pon(f'cuelga_oreja_{l}_2', f'cuelga_oreja_{l}_1', m(cab(R[3, 1] * .6 + R[3, 2] * .4)), fin=m(cab(R[8, 1])))
    for l, m in (('l', v3), ('r', esp)): E.pon(f'cuelga_belfo_{l}_1', 'cabeza', m(cab((.046, -.026, .146))), fin=m(cab((.049, -.084, .152))), forma=[(m(cab((.052, -.074, .128))), m(cab((.043, -.080, .172))), .007)])
    # lo que lo hace mirar: los ojos giran, los párpados cierran, y las cejas suben por dentro (la cara de perrito)
    for l, m in (('l', v3), ('r', esp)): o_ = m(cab(OJO)); E.pon(f'ojo_{l}', 'cabeza', o_, fin=m(cab(OJO + MIRA * .02))); E.pon(f'parpado_{l}', 'cabeza', o_, fin=m(cab(OJO + v3(0, .02, 0)))); E.pon(f'parpado_{l}b', 'cabeza', o_, fin=m(cab(OJO - v3(0, .02, 0)))); E.pon(f'ceja_{l}', 'cabeza', m(cab((.026, .026, .052))), fin=m(cab((.026, .058, .120))))
    c0, c1 = q['cola'], q['cola5']; P = cb.curva([c0 + v3(0, 0, 0), c0 + v3(0, .020, -.022), c0 + v3(0, .040, -.040), c1], 6)
    for i in range(5): E.pon(f'cola_{i + 1}', 'raiz' if i == 0 else f'cola_{i}', P[i], fin=P[i + 1])
    for l, m in (('l', v3), ('r', esp)):
        n = f'pata_d{l}_'; E.pon(n + '1', 'lomo_4', m(q['esc']), forma=[(m((.078, .602, .115)), m((.106, .460, .222)), .019)]); E.pon(n + '2', n + '1', m(q['hum']), forma=[(m(q['hum'] + v3(.004, -.012, -.014)), m(q['rad'] + v3(.004, .030, .012)), .019)]); E.pon(n + '3', n + '2', m(q['rad']), forma=[(m(q['rad'] + v3(0, -.020, .002)), m(q['man'] + v3(0, .022, 0)), .014)])
        E.pon(n + '4', n + '3', m(q['man']), forma=[(m(q['man'] + v3(0, -.014, .003)), m(q['ded'] + v3(0, .016, -.003)), .011)]); E.pon(f'dedos_d{l}', n + '4', m(q['ded']), fin=m(q['pun']), forma=[(m(q['ded'] + v3(s * .016, -.010, .016)), m(q['ded'] + v3(s * .016, -.014, .042)), .010) for s in (-1, 1)])
    for l, m in (('l', v3), ('r', esp)):
        n = f'pata_t{l}_'; E.pon(n + '1', 'raiz', m(q['fem']), forma=[(m(q['fem'] + v3(.010, -.030, .004)), m(q['tib'] + v3(-.004, .035, -.022)), .030)]); E.pon(n + '2', n + '1', m(q['tib']), forma=[(m(q['tib'] + v3(-.002, -.030, -.022)), m(q['met'] + v3(0, .040, .024)), .016)])
        E.pon(n + '3', n + '2', m(q['met']), forma=[(m(q['met'] + v3(0, .030, -.022)), m(q['met'] + v3(0, .006, -.004)), .011), (m(q['met']), m(q['dtr'] + v3(0, .018, 0)), .011)]); E.pon(n + '4', n + '3', m(q['dtr']), fin=m(q['ptr']), forma=[(m(q['dtr'] + v3(s * .015, -.010, .016)), m(q['dtr'] + v3(s * .015, -.014, .040)), .010) for s in (-1, 1)])
    for l, m in (('l', v3), ('r', esp)): E.pon(f'costilla_{l}', 'lomo_3', m((.012, .600, .010)), fin=m((.13, .46, .02)))
    P0 = argolla(); E.pon('cuelga_placa_1', 'cuello_1', P0, fin=P0 + v3(0, -.05, .01)); E.pon('tela_panuelo_1', 'lomo_4', (0, .517, .330)); E.pon('tela_panuelo_2', 'tela_panuelo_1', (0, .447, .350), fin=(0, .382, .345))
    for nm, x in (('r', -.124), ('m', 0), ('l', .124)):
        for i, (z, y) in enumerate(((-.155, .638), (-.290, .622), (-.385, .588))): y_ = y - (.115 if x else 0); E.pon(f'tela_capa_{nm}_{i + 1}', 'lomo_1' if i == 0 else f'tela_capa_{nm}_{i}', (x, y_, z), fin=(x, y_ - .05, z - .07) if i == 2 else None)
    return E.cerrar()

# ------------------------------------------------------------------ todo junto
def partes_de(E, H, W):
    """La parte del cuerpo de cada punto, por el hueso que más manda (la pata de adelante es el brazo, la de atrás el muslo)."""
    d = {}
    for i, n in enumerate(E.n): d[i] = 0 if n.startswith(('raiz', 'lomo', 'cola', 'tela', 'cuelga_placa', 'costilla')) else 1 if n.startswith(('cuello_2', 'cabeza', 'quijada', 'cuelga', 'ojo', 'parpado', 'ceja')) else 0 if n.startswith('cuello') else (2 if 'l' in n[6:8] else 4) + (0 if n[-1] in '12' and n[5] == 'd' else 1 if n[5] == 'd' or n.startswith('dedos') else (4 if n[-1] == '1' else 5))
    m = np.array([d[i] for i in range(len(E))]); return m[H[np.arange(len(H)), W.argmax(1)]]
def cede(H, W, j, w):
    """Le da al hueso `j` la fracción `w` de cada punto (en el lugar del que menos manda)."""
    H, W = H.copy(), W * (1 - w[:, None]); i = np.arange(len(H)); k = W.argmin(1); u = w > .004; H[i[u], k[u]] = j; W[i[u], k[u]] = w[u]; return H, W / W.sum(1, keepdims=True)
def parpados(E):
    """Una visera por párpado entre el globo y la piel: abierta queda escondida bajo la ceja y al girar tapa el ojo."""
    L = []; m, k = 13, 7; r = R_OJO + .0012
    for s in (1, -1):
        for al, a0, a1, nm in (('', 41, 128, ''), ('b', -43, -110, 'b')):
            V = []; v_ = []
            for i in range(k):
                e = gr(mez(a0, a1, i / (k - 1)))
                for j in range(m): f = gr(mez(-86, 86, j / (m - 1))); V.append((math.sin(f), math.cos(f) * math.sin(e), math.cos(f) * math.cos(e))); v_.append(i / (k - 1))
            U = np.array(V); v_ = np.array(v_); T = np.array([t for i in range(k - 1) for j in range(m - 1) for t in ((i * m + j, i * m + j + 1, (i + 1) * m + j + 1), (i * m + j, (i + 1) * m + j + 1, (i + 1) * m + j))], np.int32)
            K = np.cross(U[T[:, 1]] - U[T[:, 0]], U[T[:, 2]] - U[T[:, 0]]); T = T if (K * U[T[:, 0]]).sum() > 0 else T[:, ::-1].copy(); Q, NQ = cab(OJO + U * (r + (.0003 if al else 0)) @ MARCO_OJO), (U @ MARCO_OJO) @ Rc
            if s < 0: Q, NQ, T = cb.espejar(Q, NQ, T)
            c = capa(np.tile(C['antifaz'], (len(U), 1)), C['negro'], sua(.16, .02, v_)); L.append(cb.Trozo(Q, NQ, T, c, (.42, 0, 0, 0), *cb.pegado(len(U), E[f"parpado_{'l' if s > 0 else 'r'}{al}"]), parte=1, nombre='parpado'))
    return L
def malla(h=.0029, puntos=9400, con_equipo=True):
    E = esqueleto(); L = []; b = barro(*CUERPO); V, N, T = b.cocer(h); col, mat, pelo = pintar(V, N, cb.hondura(V, N, T)); hc = a_cab(V); cara = sua(.02, .07, hc[:, 2]) * sua(-.12, -.09, hc[:, 1]); do = np.linalg.norm((np.stack([np.abs(hc[:, 0]), hc[:, 1], hc[:, 2]], 1) - OJO), axis=1)
    fino = 1 + 2.6 * sua(-.05, .0, hc[:, 2]) * sua(-.12, -.09, hc[:, 1]) + 3.6 * cara + 6.0 * sua(.034, .018, do) + 1.4 * sua(.090, .045, V[:, 1]) + .9 * sua(.10, .06, np.abs(V[:, 0])) * sua(.34, .38, V[:, 1]) * sua(.17, .22, V[:, 2]) * (hc[:, 1] < -.09)
    X, Nn, F, D = cb.pareja(V, N, T, puntos, fino, dict(col=cb.lineal(col), mat=mat, pelo=pelo[:, None])); X = X.copy(); quien = [n for n in E.n if not n.startswith(('quijada', 'cuelga_oreja', 'cuelga_placa', 'tela', 'ojo', 'parpado', 'ceja', 'costilla'))]; H, W = cb.pesos_por_dentro(E, b.d, X, F, quien, h=.009, blando=.50, base=.004)
    h_ = a_cab(X); xa = np.abs(h_[:, 0]); cab_ = sua(-.03, .02, h_[:, 2]) * sua(-.12, -.09, h_[:, 1])
    for l, sg in (('l', 1), ('r', -1)):
        lado = sua(-.006, .010, h_[:, 0] * sg); q = np.sqrt(((h_[:, 0] * sg - .024) / .022) ** 2 + ((h_[:, 1] - .058) / .017) ** 2 + ((h_[:, 2] - .118) / .034) ** 2); H, W = cede(H, W, E[f'ceja_{l}'], .85 * sua(1.35, .45, q) * lado)
        q = sua(-.040, -.070, h_[:, 1]) * sua(.026, .038, xa) * sua(.090, .120, h_[:, 2]) * cab_ * (h_[:, 0] * sg > 0); H, W = cede(H, W, E[f'cuelga_belfo_{l}_1'], np.clip(q * .95, 0, .95) * (W[np.arange(len(H)), W.argmax(1)] > 0))
        q = sua(.050, .105, X[:, 0] * sg) * sua(.60, .54, X[:, 1]) * sua(.34, .40, X[:, 1]) * sua(-.17, -.08, X[:, 2]) * sua(.14, .07, X[:, 2]); H, W = cede(H, W, E[f'costilla_{l}'], .9 * q)
    p = cb.Trozo(X, Nn, F, cb.srgb(D['col']), D['mat'], H, W, partes_de(E, H, W), nombre='cuerpo'); p.pelo = D['pelo'][:, 0]; p.fino2 = 1 + 2.2 * cab_ + 3.0 * sua(.034, .018, np.linalg.norm(np.stack([xa, h_[:, 1], h_[:, 2]], 1) - OJO, axis=1)); L.append(p)
    V, N, T = barro(trufa).cocer(.0015); X, Nn, F, _ = cb.pareja(V, N, T, 330); L.append(cb.Trozo(X, Nn, F, C['trufa'], (.26, 0, 0, 0), *cb.pegado(len(X), E['cabeza']), parte=1, nombre='trufa'))
    for p in ojo_piezas(): p.H, p.W = cb.pegado(len(p.V), E['cabeza'] if p.nombre == 'brillo' else E['ojo_l' if p.V[:, 0].mean() > 0 else 'ojo_r']); L.append(p)
    L += parpados(E)
    # quijada, lengua y dientes
    V, N, T = barro(quijada).cocer(.0024); q = cierra_q(V, N, T, None); X, Nn, F, D = cb.pareja(V, N, T, 760, 1 + 1.6 * sua(.14, .17, a_cab(V)[:, 2]), dict(col=cb.lineal(q.col), mat=q.mat)); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['col']), D['mat'], *cb.pegado(len(X), E['quijada']), parte=1, nombre='quijada')); L[-1].pelo = np.where(D['mat'][:, 0] > .4, .5, 0)
    a, c2 = E.pos('quijada_lengua_1'), cab((0, -.0985, .150)); red = []; ab = cab((0, -1, 0)) - J['cabeza']; ab = ab / np.linalg.norm(ab)
    for u, w, al, cae in ((0, .020, .000, 0), (.30, .0265, .003, 0), (.62, .0290, .004, 0), (.92, .0300, .003, .001), (1.16, .0325, .003, .004), (1.34, .0330, .002, .012), (1.50, .0305, .000, .026), (1.60, .0240, -.001, .040), (1.64, .0120, -.002, .047)): p_ = a + (c2 - a) * u + ab * cae; red.append([p_ + v3(-w, al + .002, 0), p_ + v3(-w * .5, al - .001, 0), p_ + v3(0, al - .0045, 0), p_ + v3(w * .5, al - .001, 0), p_ + v3(w, al + .002, 0)])
    V, N, T, uv, la = cb.lamina(red, 8, 14, .0105, .5, (0, 1, 0)); u = ((V - a) @ (c2 - a)) / ((c2 - a) @ (c2 - a)); w1, w3 = 1 - sua(.42, .68, u), sua(.90, 1.04, u); cl = capa(capa(np.tile(C['rosa'], (len(V), 1)), C['rosa'] * .55, sua(.35, 0, u)), C['rosa'] * .72, .8 * sua(.10, .02, np.abs(uv[:, 0] - .5))); L.append(cb.Trozo(V, N, T, cl, (.30, 0, .35, 0), np.tile([[E['quijada_lengua_1'], E['quijada_lengua_2'], E['quijada_lengua_3'], 0]], (len(V), 1)), np.stack([w1, 1 - w1 - w3, w3, w1 * 0], 1), parte=1, nombre='lengua'))
    D = []; oq = v3(0, QUIJ[1], QUIJ[2]); aq = lambda p: cab(oq + (v3(p) - oq) @ rx(ABRE).T)
    for sg in (1, -1):
        D.append((cb.cono(cab((sg * .0245, -.044, .176)), cab((sg * .0250, -.0640, .178)), .0052, 6), 'cabeza')); D.append((cb.cono(aq((sg * .0215, -.0600, .180)), aq((sg * .0220, -.0440, .180)), .0050, 6), 'quijada'))
        for i in range(4): D.append((cb.cono(cab((sg * (.0260 + .0020 * i), -.050, .160 - .016 * i)), cab((sg * (.0260 + .0020 * i), -.0590, .160 - .016 * i)), .0052, 4), 'cabeza')); D.append((cb.cono(aq((sg * (.0225 + .0020 * i), -.060, .162 - .016 * i)), aq((sg * (.0225 + .0020 * i), -.0500, .162 - .016 * i)), .0050, 4), 'quijada'))
    for x in (-.0130, -.0043, .0043, .0130): D.append((cb.cono(aq((x, -.0620, .183)), aq((x, -.0525, .183)), .0040, 4), 'quijada')); D.append((cb.cono(cab((x, -.0430, .182)), cab((x, -.0500, .1825)), .0038, 4), 'cabeza'))
    for (V, N, T), hu in D: L.append(cb.Trozo(V, N, T, C['diente'], (.32, 0, .1, 0), *cb.pegado(len(V), E[hu]), parte=1, nombre='dientes'))
    for a_, p_, r_, hu in unas(): V, N, T = cb.cono(a_, p_, r_, 5); L.append(cb.Trozo(V, N, T, C['uña'], (.38, 0, .1, 0), *cb.pegado(len(V), E[hu]), parte=0, nombre='uñas'))
    # orejas
    Q, uv, la = orejas(9, 18); v = uv[:, 1]; co = pinta_oreja(uv, la)
    for (V, N, T), l in zip(Q, 'lr'):
        w = sua(.56, .34, v); p = cb.Trozo(V, N, T, co, (.58, 0, .22, 0), np.tile([[E[f'cuelga_oreja_{l}_1'], E[f'cuelga_oreja_{l}_2'], E['cabeza'], 0]], (len(V), 1)), np.stack([w * sua(.0, .16, v), 1 - w, w * (1 - sua(.0, .16, v)), 0 * w], 1), parte=1, nombre='orejas'); p.pelo = np.where(la > .5, .32, .10); L.append(p)
    L += crin(E, L[0])
    base = list(L); eq = equipo(E, L[0]) if con_equipo else []; L += eq
    for p, ao in zip(base, cb.oclusion([(p.V, p.N, p.T) for p in base], .010, .30)): p.ao = ao
    for p in base:
        if p.nombre in ('brillo', 'globo'): p.ao = np.maximum(p.ao, .85)
        if p.nombre == 'crin': p.ao = np.maximum(p.ao, .75)
    for g in range(1, 7):
        q = [p for p in eq if p.grupo[0] == g and len(p.T)]
        for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q + base], .010, .22) if q else []): p.ao = ao
    return E, L
def crin(E, cu):
    """El pelo del lomo, de la nuca a la cola: acostado no se nota, y cuando gruñe se para (el motor lo corre por su normal, `tela` dice cuánto)."""
    d = np.random.default_rng(12); P = []
    for z in np.arange(.255, -.300, -.0135):
        for x in (-.017, -.006, .006, .017): P.append((x + d.uniform(-.003, .003), .54 if z < .19 else .54 + (z - .19) * 1.6, z + d.uniform(-.005, .005)))
    P = np.array(P); b = barro(tronco, cuello); r = cb.rayos(b.d, P, np.tile([[0, 1.0, 0]], (len(P), 1)), .30, 121); P = P + r[:, None] * np.array([0, 1.0, 0]); N = b.n(P); D = uni(np.stack([0 * r, -.25 + 0 * r, -1 + 0 * r], 1)); V, Nn, T, t, k, T1 = cb.mechones(P, N, D, .040 * d.uniform(.8, 1.2, len(P)), .0105, .07, 0, .2, hunde=.0066, semilla=4)[:6]
    col = capa(capa(np.tile(C['leon'] * .96, (len(V), 1)), C['hondo'], .40 + .2 * t), C['oscuro'], .35 * sua(.5, 1, t)); H, W = cb.pesos_de(V, cu.V, cu.H, cu.W); return [cb.Trozo(V, Nn, T, col, (.55, 0, .10, 0), H, W, parte=0, tela=.10 + .90 * t, nombre='crin')]
# ------------------------------------------------------------------ lo que lleva puesto (grupos: 1 la cadena de acero, 2 pañuelo, 3 cuero, 4 malla, 5 placas, 6 la barda de la Casa GG)
A = {k: hexa(v) for k, v in dict(azul='#274f9c', azul2='#1b376f', oro='#c8963a', oro2='#8a6224', rojo='#8a2c22', rojo2='#5e1c17', cuero='#3d2718', cuero2='#a88254', cuero3='#6d4a2c', bronce='#c08d49', malla='#777f88', acero='#949da7', acero2='#6b737d', forro='#27324c', esmalte='#24458a', esmalte2='#16305f', lana='#7d8a86').items()}
EJE_CUELLO = uni(v3(0, .78, .62)); CADENA_C, CADENA_E = v3(0, .590, .250), uni(v3(0, .74, .67))      # la cadena cuelga: la nuca arriba, la argolla abajo y adelante
def molde():
    """El cuerpo sin patas y sin surcos, con los hombros y los muslos de verdad puestos: sobre él se cortan las armaduras y ningún músculo les sale por delante."""
    b = Barro(); tronco(b); cuello(b); n = len(b.A); pata_del(b); pata_tra(b); va = {i for k in ('hombro', 'triceps', 'brazo', 'muslo') for i in b.nom.get(k, [])}; b.A = [f for i, f in enumerate(b.A) if f[1] < 3 and (i < n or i in va)]; b.nom = {}
    for f in b.A[-(len(b.A) - 40):]: f[2] = max(f[2], .034)
    return b
def vuelta_cadena():
    """Por dónde pasa la cadena: el contorno del cuello en su plano, apoyada en el pelo."""
    b = molde(); F = eje(CADENA_E, (0, 1, 0)); an = np.linspace(-math.pi / 2, 1.5 * math.pi, 97); D = np.cos(an)[:, None] * F[0] + np.sin(an)[:, None] * F[1]; r = cb.rayos(b.d, np.tile(CADENA_C, (97, 1)), D, .26, 131); r[-1] = r[0]; return CADENA_C + D * (r + .0040)[:, None], D
def argolla(): P, D = vuelta_cadena(); return P[0] + D[0] * .0040
def cadena(E, de):
    """Eslabones de acero de verdad, cada uno tumbado al revés del que sigue, y la argolla que cuelga. De lejos es una sola tira con sus brillos (no se ven eslabones)."""
    P, D = vuelta_cadena(); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(round(s[-1] / .0172 / 2)) * 2; en = lambda X, u: np.stack([np.interp(u % s[-1], s, X[:, k]) for k in range(3)], -1); VV, NN, TT, HH, WW = [], [], [], [], []; o = 0; m, l = 8, 3
    f = np.arange(m) * 2 * math.pi / m; g = np.arange(l) * 2 * math.pi / l + .5; T0 = np.array([t for i in range(m) for j in range(l) for t in ((i * l + j, ((i + 1) % m) * l + j, ((i + 1) % m) * l + (j + 1) % l), (i * l + j, ((i + 1) % m) * l + (j + 1) % l, i * l + (j + 1) % l))], np.int32)
    def aro(p, t, u, w, a, h, gr_, hw):
        nonlocal o; ce = p + np.outer(np.cos(f) * a, t) + np.outer(np.sign(np.sin(f)) * np.abs(np.sin(f)) ** .75 * h, u); ra = uni(np.outer(np.cos(f) / a, t) + np.outer(np.sin(f) / h, u)); N = (ra[:, None] * np.cos(g)[None, :, None] + w * np.sin(g)[None, :, None]).reshape(-1, 3); V = np.repeat(ce, l, 0) + N * gr_; T = T0 if (np.cross(V[T0[:, 1]] - V[T0[:, 0]], V[T0[:, 2]] - V[T0[:, 0]]) * N[T0[:, 0]]).sum() > 0 else T0[:, ::-1]
        VV.append(V); NN.append(N); TT.append(T + o); HH.append(np.repeat(hw[0], len(V), 0)); WW.append(np.repeat(hw[1], len(V), 0)); o += len(V)
    for i in range(n):
        u0 = (i + .5) * s[-1] / n; p = en(P, u0); t = uni(en(P, u0 + .004) - en(P, u0 - .004 + s[-1])); d = uni(en(D, u0)); d = uni(d - t * (d @ t)); q = np.cross(t, d); a_ = gr(24 if i % 2 else 112); u, w = d * math.sin(a_) + q * math.cos(a_), np.cross(t, d * math.sin(a_) + q * math.cos(a_)); aro(p, t, u, w, .0128, .0068, .0025, de(p[None]))
    pe = cb.pegado(1, E['cuelga_placa_1']); p = argolla(); aro(p + v3(0, -.0110, .0030), v3(0, 1, 0), v3(1, 0, 0), v3(0, 0, 1), .0150, .0135, .0030, pe); aro(p + v3(.0040, -.0040, .0060), uni(v3(.5, 1, 0)), uni(v3(1, -.5, .4)), uni(v3(.3, 0, 1)), .0120, .0110, .0027, pe)
    V, N, T, H, W = np.concatenate(VV), np.concatenate(NN), np.concatenate(TT), np.concatenate(HH), np.concatenate(WW); br = .5 + .5 * N[:, 1]; k = cb.Trozo(V, N, T, capa(np.tile(C['acero2'], (len(V), 1)), C['acero'], .35 + .65 * br), (.30, .80, 0, 0), H, W, 10, 1, 0, nombre='cadena'); k.T2 = np.zeros((0, 3), np.int32)
    nb = 44; u0 = np.arange(nb) * s[-1] / nb; p = en(P, u0); d = uni(en(D, u0)); t = uni(np.roll(p, -1, 0) - np.roll(p, 1, 0)); q = np.cross(t, d); V = np.concatenate([p - q * .0068 + d * .001, p + d * .0055, p + q * .0068 + d * .001]); N = uni(np.concatenate([d - q * .8, d, d + q * .8])); ix = np.arange(nb); jx = (ix + 1) % nb; T = np.concatenate([np.stack([ix + a * nb, jx + a * nb, jx + (a + 1) * nb], 1) for a in (0, 1)] + [np.stack([ix + a * nb, jx + (a + 1) * nb, ix + (a + 1) * nb], 1) for a in (0, 1)]); c_ = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (c_ * N[T[:, 0]]).sum() > 0 else T[:, ::-1]
    ti = cb.Trozo(V, N, T, np.where((np.tile(ix, 3) % 2 == 0)[:, None], C['acero'], C['acero2'] * .8), (.32, .85, 0, 0), *de(V), 10, 1, 0, nombre='tira'); ti.T2 = ti.T.copy(); ti.T = np.zeros((0, 3), np.int32); return [k, ti]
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
    # --- la correa (la de la Casa lleva una) y su medalla, que se mueve sola
    def rayo(f, c, u):
        s = np.linspace(.03, .20, 86); d = f(c + u * s[:, None]); i = int(np.argmax(d > 0)); return s[i] if d[i] > 0 else .20
    def cuello_en(t):
        """El contorno del cuello a la altura t: centro, marco, ángulos y radios."""
        c = mez(v3(0, .560, .222), v3(0, .714, .326), t); F = eje(EJE_CUELLO, (0, 1, 0)); an = np.linspace(0, 2 * math.pi, 33)[:-1]; return c, F, an, np.array([rayo(campo, c, F[0] * math.cos(a) + F[1] * math.sin(a)) for a in an])
    def correa(t, ancho, grueso, col, mat, g, n=22, suelto=.003, hueso='cuello_1'):
        c, F, an, r = cuello_en(t); R = lambda a: np.interp(a % (2 * math.pi), np.r_[an, 2 * math.pi], np.r_[r, r[0]]) + suelto; V, N, T = cb.anillo(c, EJE_CUELLO, 1, 1, ancho, grueso, n, (0, 1, 0), lambda a: (R(a), R(a))); pon(V, N, T, col, mat, *cb.pegado(len(V), E[hueso]), g, nombre='correa'); u = F[1] * -1; return c + u * (R(1.5 * math.pi) + grueso), F
    def medalla(p, r, col, canto, g, brillo=.0):
        F = eje(uni(v3(0, .30, 1)), (0, 1, 0)); c = p + v3(0, -r - .008, .006); an = np.linspace(0, 2 * math.pi, 11)[:-1]; V = [c + F[2] * .005] + [c + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r * .78 + F[2] * .004 for a in an] + [c + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r + F[2] * .0025 for a in an] + [c + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r - F[2] * .003 for a in an]; T = []; m = 10
        for i in range(m): j = (i + 1) % m; T += [(0, 1 + i, 1 + j), (1 + i, 1 + m + i, 1 + m + j), (1 + i, 1 + m + j, 1 + j), (1 + m + i, 1 + 2 * m + i, 1 + 2 * m + j), (1 + m + i, 1 + 2 * m + j, 1 + m + j)]
        V = np.array(V); T = np.array(T, np.int32); k = np.tile(col, (len(V), 1)); k[1 + m:] = canto; pon(V, cb.normales_malla(V, T), T, k, np.array([[.28, .9, 0, brillo]]), *cb.pegado(len(V), E['cuelga_placa_1']), g, nombre='placa')
    L += cadena(E, de)
    # --- el pañuelo rojo: el rollo y el pico sobre el pecho
    correa(.30, .036, .015, A['rojo'], (.85, 0, .15, 0), 2, 20, .001); red = []
    for v, w, cae in ((0, 1.0, 0), (.25, .90, .045), (.5, .68, .092), (.75, .38, .136), (1, .05, .176)):
        fila = []
        for u in (-1, -.5, 0, .5, 1): x = .120 * w * u; y = .540 - cae + .018 * abs(u) * (1 - v); z = float(cb.rayos(campo, [(x, y, .15)], [(0, 0, 1)])[0]) + .15; fila.append(v3(x, y, max(z, .20) + .011 + .008 * v))
        red.append(fila)
    V, N, T, uv, la = cb.lamina(red, 8, 9, .004, .6, (0, 0, 1)); v = uv[:, 1]; w2 = sua(.35, .85, v); cc = np.where((np.minimum(np.minimum(uv[:, 0], 1 - uv[:, 0]) * 2 * (1 - v), 1 - v) < .10)[:, None], hexa('#b79a72'), A['rojo'] * (1 - .25 * sua(0, .3, .3 - v))[:, None]); pon(V, N, T, cc, (.88, 0, .25, 0), np.tile([[E['lomo_4'], E['tela_panuelo_1'], E['tela_panuelo_2'], 0]], (len(V), 1)), np.stack([1 - sua(0, .35, v), sua(0, .35, v) * (1 - w2), w2 * sua(0, .35, v), v * 0], 1), 2, .5, 'panuelo')
    # --- planchas trazadas con rayos sobre el cuerpo: cantos limpios y ribete nítido
    def lomera(z1, z0, am, col, mat, g, of=(.012, .012), nu=9, rib=None, ancho_rib=.013, yc=.520, filas=2, hueso=None, nombre='', manchas=None, tela=0, borde_lat=None):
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
        P0_ = np.array([[pt(u, v) for u in us] for v in vs], float); D_ = np.tile(uni(v3(dirz)), P0_.shape[:2] + (1,)); r = cb.rayos(campo, P0_, D_).reshape(P0_.shape[:2]); P_ = P0_ + D_ * r[..., None]; P_ = P_ + b.n(P_.reshape(-1, 3), .008).reshape(P_.shape) * of * 1.30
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
    frontal(con_borde(5, .10), con_borde(5, .08), lambda u, v: ((u - .5) * (.170 + .046 * (1 - v)), .560 - .190 * v, .12), A['cuero'], CU, 3, .010, A['cuero2'], 2, 'pechera', manchas=pel(.28, 16, 22))
    def cincha(z, col, mat, g, ancho, of, n=20, nombre='cincha', yc=.495):
        an = np.arange(n) * 2 * math.pi / n; C_ = np.tile(v3(0, yc, z), (n, 1)); D_ = np.stack([np.sin(an), np.cos(an), an * 0], 1); r = cb.rayos(campo, C_, D_); P_ = np.stack([C_ + D_ * (r + of)[:, None] + v3(0, 0, w) for w in (ancho / 2, -ancho / 2)]); V, N, T, K = cb.losa(P_, np.tile(col, (2, n, 1)), .006, True, np.stack([D_, D_])); pon(V, N, T, K, mat, *de(V), g, nombre=nombre)
    cincha(.030, A['cuero2'], CU, 3, .024, .016); cincha(-.092, A['cuero2'], CU, 3, .020, .016)
    for sg in (1, -1):
        s_ = Barro(); s_.caja((sg * .1545, .480, -.034), (.0270, .0540, .0620), .017, rz(sg * gr(-5)), k=.01); s_.caja((sg * .1665, .518, -.034), (.0190, .0240, .0660), .010, rz(sg * gr(-9)), k=.004); V, N, T = s_.cocer(.0045); c = capa(np.tile(A['cuero3'], (len(V), 1)) * (1 + .25 * ru(V, 18, 3, 23))[:, None], A['cuero2'], np.maximum(sua(.529, .524, V[:, 1]) * sua(.518, .523, V[:, 1]), sua(.012, .009, np.abs(V[:, 2] + .034)) * sua(.498, .508, V[:, 1]))); X, Nn, F, D = cb.pareja(V, N, T, 125, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); pon(X, Nn, F, cb.srgb(D['c']), (.62, 0, .03, 0), *cb.pegado(len(X), E['lomo_2']), 3, nombre='alforja'); V, N, T = cb.cono(v3(sg * .156, .518, -.034), v3(sg * .177, .517, -.034), .0090, 6, .8); pon(V, N, T, A['bronce'], (.35, .9, 0, 0), *cb.pegado(len(V), E['lomo_2']), 3, nombre='hebilla')
    s_ = Barro(); s_.hueso((-.100, .664, -.130), (.100, .664, -.130), .035, .035, k=.01); [s_.hueso((x_, .664, -.130), (x_ + .010, .664, -.130), .0385, .0385, k=.003) for x_ in (-.062, .052)]; V, N, T = s_.cocer(.0045); X_ = np.abs(V[:, 0]); c = np.tile(A['lana'], (len(V), 1)) * (1 + .18 * np.sin(np.arctan2(V[:, 1] - .690, V[:, 2] + .130) * 3 + X_ * 30) + .2 * ru(V, 25, 2, 24))[:, None]; c = capa(c, A['cuero2'], sua(.009, .006, np.abs(X_ - .057))); X, Nn, F, D = cb.pareja(V, N, T, 120, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); X[:, 1] -= .006; pon(X, Nn, F, cb.srgb(D['c']), (.9, 0, .06, 0), *cb.pegado(len(X), E['lomo_1']), 3, nombre='cobija')
    # la malla del guardián: cota con el ruedo en picos sobre su forro azul, gola y hombreras de acero
    dado = np.random.default_rng(8); chispa = lambda P: 1 + .34 * (dado.random(len(P)) - .45) + .18 * ru(P, 9, 2, 32); MA = (.42, .50, .02, 0); am_m = lambda z: 1.78 - .86 * math.exp(-((z - .118) / .050) ** 2) - .25 * sua(-.10, -.21, z)
    zs = np.linspace(.200, -.215, 19); pico = lambda z: am_m(z) + .085 * (1 if int(round((.200 - z) / (.415 / 18))) % 2 else -1)
    lomera(.196, -.208, lambda z: am_m(z) + .10, A['forro'], (.88, 0, .12, 0), 4, (.007, .008), 11, filas=9, nombre='forro', tela=.2); us = np.linspace(-1, 1, 17); an = np.array([[u * pico(z) for u in us] for z in zs]); C_ = np.stack([an * 0, an * 0 + .520, np.repeat(zs[:, None], 17, 1)], -1); D_ = np.stack([np.sin(an), np.cos(an), an * 0], -1); r = cb.rayos(campo, C_, D_).reshape(an.shape); P_ = C_ + D_ * (r + .015)[..., None]; V, N, T, K = cb.losa(P_, np.tile(A['malla'], an.shape + (1,)) * chispa(P_.reshape(-1, 3)).reshape(an.shape + (1,)), hacia=D_); pon(V, N, T, K, MA, *de(V), 4, .1, 'cota')
    frontal(np.linspace(0, 1, 8), np.linspace(0, 1, 9), lambda u, v: ((u - .5) * (.214 + .034 * math.sin(math.pi * v)), .584 - .215 * v - (.014 if (int(round(u * 7)) % 2 and v > .95) else 0), .10), A['malla'], MA, 4, .0145, None, 0, 'gola', manchas=chispa); correa(.20, .060, .010, A['malla'], MA, 4, 22, .004); correa(.305, .014, .0135, A['bronce'], (.35, .9, 0, 0), 4, 22, .004)
    cincha(.022, A['cuero'], CU, 4, .030, .0215)
    def hombrera(sg, col, canto, mat, g):
        """Tres láminas que se montan sobre el hombro y siguen a la paletilla."""
        for k, (y0, y1, a0, a1) in enumerate(((.568, .500, .070, .094), (.512, .448, .088, .098), (.460, .402, .088, .070))):
            us = np.linspace(-1, 1, 7); vs = np.array([0, .74, .80, 1]); F_ = eje(v3(sg, .10, .18), (0, 1, 0)); P_ = np.zeros((4, 7, 3)); D_ = np.zeros((4, 7, 3)); co = np.tile(np.asarray(col, float) * (1 - .06 * k), (4, 7, 1)); co[2:] = canto
            for j, v in enumerate(vs):
                y = mez(y0, y1, v); a = mez(a0, a1, v)
                for i_, u in enumerate(us): zc = .156 + (.572 - y) * .42; P_[j, i_] = (sg * .03, y - .020 * u * u * (1 if k == 2 else .35), zc + u * a); D_[j, i_] = (sg, 0, 0)
            r = cb.rayos(campo, P_, D_).reshape(4, 7); r = np.maximum(r, r.max() * .60); P_ = P_ + D_ * (r + .017 + .0075 * vs[:, None] - .004 * k + .014 * (1 - us[None] ** 2))[..., None]; V, N, T, K = cb.losa(P_, co, .010, hacia=D_); pon(V, N, T, K, mat, *cb.pegado(len(V), E[f"pata_d{'l' if sg > 0 else 'r'}_1"]), g, nombre='hombrera')
    for sg in (1, -1): hombrera(sg, A['acero'], A['bronce'], (.32, .60, 0, 0), 4)
    # la barda de placas, y la misma en azul y oro con capa
    bc = barro(cuello, cabeza); campo_c = bc.d
    def barda(g, col, canto, mat, casa=False):
        br = pel(.14, 14, 41)
        c4, F4 = v3(0, .560, .222), eje(EJE_CUELLO, (0, 1, 0))
        for k in range(4):   # la nuca
            us = np.linspace(-1, 1, 9); vs = np.array([0, .66, .72, 1]); P_ = np.zeros((4, 9, 3)); D_ = np.zeros((4, 9, 3)); co = np.tile(np.asarray(col, float) * (1 - .05 * (k % 2)), (4, 9, 1)); co[2:] = canto
            for j, v in enumerate(vs):
                t_ = mez(.80 - .22 * k, .80 - .22 * k - .25, v); P_[j] = mez(v3(0, .560, .222), v3(0, .714, .326), t_); a = math.pi / 2 + us * (1.62 + .10 * k); D_[j] = np.cos(a)[:, None] * F4[0] + np.sin(a)[:, None] * F4[1]
            r = cb.rayos(campo, P_, D_).reshape(4, 9); P_ = P_ + D_ * (r + .009 + .011 * vs[:, None])[..., None]; V, N, T, K = cb.losa(P_, co, .010, hacia=D_); pon(V, N, T, K, mat, *de(V), g, nombre='nuca')
        frontal(con_borde(7, .075), con_borde(7, .06), lambda u, v: ((u - .5) * (.230 - .060 * v ** 2), .572 - .222 * v, .10), col, mat, g, .013, canto, 2, 'petral', extra=lambda u, v: .017 * np.exp(-((u - .5) / .10) ** 2) * np.sin(np.pi * np.clip(v, .06, .94)), manchas=br)
        if not casa:
            for k in range(4): z1 = .152 - .070 * k; lomera(z1, z1 - .082, 1.02 + .05 * k, np.asarray(col) * (1 - .05 * (k % 2)), mat, g, (.0085, .0205), 9, canto, .014, nombre='lomera')
        for k in range(3): z1 = -.126 - .066 * k; casa or lomera(z1, z1 - .078, 1.36 - .10 * k, np.asarray(col) * (1 - .05 * (k % 2)), mat, g, (.0095, .0220), 9, canto, .014, nombre='grupera')
        for sg in (1, -1): frontal(con_borde(5, .075), con_borde(5, .085), lambda u, v: (sg * .02, .584 - (.170 + .012 * math.sin(math.pi * u)) * v, .050 - .165 * u + .012 * (v - .5)), col, mat, g, .0125, canto, 2, 'flanco', dirz=(sg, 0, 0), manchas=br)
        cincha(.036 if casa else -.112, A['cuero2'], CU, g, .020, .0215)
        # el casco abierto: calota entre las orejas con su nasal, y dos carrilleras
        zz = np.r_[-.038, -.027, -.023, .000, .030, .062, .088, .106, .116, .120, .130]; an_ = lambda z: np.interp(z, [-.038, -.016, .002, .052, .078, .112, .130], [.054, .052, .033, .034, .057, .060, .048]); us = np.r_[-1, -.80, -.76, -.38, -.10, 0, .10, .38, .76, .80, 1]; P_ = np.array([[cab((u * an_(z), .20, z)) for u in us] for z in zz]); D_ = np.tile(cab((0, -1, 0)) - J['cabeza'], (len(zz), len(us), 1)); r_ = _baja(campo_c, P_, D_); dn = uni(D_); P_ = P_ + dn * (r_ - .0105 - .0075 * np.exp(-(us[None] / .16) ** 2))[..., None]; co = np.tile(np.asarray(col, float), P_.shape[:2] + (1,)); co[:2] = canto; co[-2:] = canto; co[:, :2] = canto; co[:, -2:] = canto; co[:, 4:7] = canto; V, N, T, K = cb.losa(P_, co, .010, hacia=-D_); pon(V, N, T, K, mat, *cb.pegado(len(V), E['cabeza']), g, nombre='casco')
        zz = np.r_[.126, .138, .152, .166, .174]; us = np.r_[-1, 0, 1]; P_ = np.array([[cab((u * np.interp(z, [.126, .174], [.0165, .0105]), .20, z)) for u in us] for z in zz]); D_ = np.tile(cab((0, -1, 0)) - J['cabeza'], (len(zz), 3, 1)); r_ = _baja(campo_c, P_, D_); P_ = P_ + uni(D_) * (r_ - .0085 - .0050 * (us[None] == 0))[..., None]; V, N, T, K = cb.losa(P_, np.tile(canto, P_.shape[:2] + (1,)), .008, hacia=-D_); pon(V, N, T, K, mat, *cb.pegado(len(V), E['cabeza']), g, nombre='nasal')
        for sg in (1, -1):
            us = np.r_[-1, -.72, 0, .72, 1]; P_ = np.array([[cab((sg * .16, -.016 - .038 * v, .060 + .036 * u * math.sqrt(max(.05, 1 - .75 * v * v)))) for u in us] for v in (-1, -.7, 0, .7, 1)]); D_ = np.tile(cab((-sg, 0, 0)) - J['cabeza'], (5, 5, 1)); r_ = _baja(campo_c, P_, D_); P_ = P_ + uni(D_) * (r_ - .0105)[..., None]; co = np.tile(canto, (5, 5, 1)); co[1:4, 1:4] = col; V, N, T, K = cb.losa(P_, co, .008, hacia=-D_); pon(V, N, T, K, mat, *cb.pegado(len(V), E['cabeza']), g, nombre='carrillera')
        for sg in (1, -1): hombrera(sg, col, canto, mat, g)
        if not casa: return
        # la casa: cresta, emblema con su brasa y la capa
        s_ = Barro(); en_cabeza(s_)
        for i_, z_ in enumerate((-.018, .008, .034, .060, .086, .110)): s_.lonja((0, .083, z_ + .010), (0, .129 - .0040 * abs(i_ - 2), z_ - .014), .0135, .0070, (1, 0, 0), .46, k=.004)
        s_.sale(); V, N, T = s_.cocer(.0035); X, Nn, F, D = cb.pareja(V, N, T, 110); pon(X, Nn, F, A['oro'], (.30, .95, 0, 0), *cb.pegado(len(X), E['cabeza']), g, nombre='cresta')
        z_ = float(cb.rayos(campo, [(0, .458, .12)], [(0, 0, 1)])[0]) + .12; F_ = eje(v3(0, -.05, 1)); c0 = v3(0, .458, z_ + .036); an = np.linspace(0, 2 * math.pi, 13)[:-1]; ra = np.where(np.arange(12) % 2 == 0, .038, .022); V = np.concatenate([[c0 + F_[2] * .010], [c0 + F_[2] * .004 + (F_[0] * math.cos(a) + F_[1] * math.sin(a)) * .012 for a in an], [c0 + (F_[0] * math.cos(a) + F_[1] * math.sin(a)) * q_ for a, q_ in zip(an, ra)]]); T = []
        for i_ in range(12): j_ = (i_ + 1) % 12; T += [(0, 1 + i_, 1 + j_), (1 + i_, 13 + i_, 13 + j_), (1 + i_, 13 + j_, 1 + j_)]
        T = np.array(T, np.int32); bz = np.r_[np.ones(1), np.full(12, .55), np.zeros(12)]; pon(V, cb.normales_malla(V, T), T, capa(np.tile(A['oro'], (25, 1)), hexa('#ffb45a'), bz), np.stack([.35 + 0 * bz, .9 * (1 - bz), 0 * bz, .16 * bz], 1), *cb.pegado(25, E['lomo_4']), g, nombre='emblema')
        capa_larga(g)
    def _baja(f, P_, D_):
        """La primera vez que el rayo toca el cuerpo, viniendo de afuera."""
        C_, U = P_.reshape(-1, 3), uni(D_).reshape(-1, 3); s = np.linspace(0, .30, 161); d = f((C_[:, None] + U[:, None] * s[None, :, None]).reshape(-1, 3)).reshape(len(C_), -1); a = d < 0; i_ = np.where(a.any(1), a.argmax(1), 160); return s[i_].reshape(P_.shape[:2])
    def capa_larga(g):
        """La capa: nace en la cruz, cae por los flancos y pasa de la grupa; los picos de atrás vuelan solos."""
        nu, nv = 14, 14; an = np.linspace(-1, 1, nu + 1); v = np.linspace(0, 1, nv + 1); z = mez(.150, -.465, v); zc = np.maximum(z, -.318); am_ = mez(1.30, 1.72, sua(0, .6, v)); a = an[None] * am_[:, None]; C_ = np.stack([a * 0, a * 0 + .534, np.repeat(zc[:, None], nu + 1, 1)], -1); D_ = np.stack([np.sin(a), np.cos(a), a * 0], -1); r = cb.rayos(campo, C_, D_).reshape(a.shape); r = np.maximum(r, .098); from scipy.ndimage import gaussian_filter; r = np.maximum(r, gaussian_filter(r, (1.0, 1.0))) + .034
        # al galope la rodilla de atrás se mete por debajo del faldón: se mira todo el ciclo y la tela se abre lo que haga falta, y de ahí para abajo cae derecha
        B = bicho(E); pt = np.array([n.startswith('pata_t') for n in E.n]); ro = pt[cuerpo.H[np.arange(len(cuerpo.H)), cuerpo.W.argmax(1)]]; ex = np.zeros_like(r)
        for f_ in np.arange(0, 1, 1 / 20):
            O_, R_ = cb.armar(E, *B.posar(MARCHAS['galopar'](f_))); W_v, _ = cb.deformar(E, cuerpo.V[ro], cuerpo.N[ro], cuerpo.H[ro], cuerpo.W[ro], O_, R_)
            for n in ('raiz', 'lomo_1', 'lomo_2', 'lomo_3'):
                j = E[n]; q = (W_v - O_[j]) @ R_[j] + E.a[j]; q = q[np.abs(q[:, 2] - E.a[j][2]) < .06]; iv = (.150 - q[:, 2]) / .615 * nv; an_ = np.arctan2(q[:, 0], q[:, 1] - .534) / np.interp(iv, np.arange(nv + 1), am_); ok = (iv > 0) & (iv < nv) & (np.abs(an_) < 1.12); rr = np.hypot(q[:, 0], q[:, 1] - .534)[ok]; i0, u0 = iv[ok].astype(int), np.clip(((an_[ok] + 1) / 2 * nu), 0, nu - 1e-6).astype(int)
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
    return ma.Bicho(E, P, ['raiz', 'lomo_1', 'lomo_2', 'lomo_3', 'lomo_4'], ['cuello_1', 'cuello_2'], 'cabeza', 'quijada', [f'cola_{i}' for i in range(1, 6)], dict(l=('cuelga_oreja_l_1', 'cuelga_oreja_l_2'), r=('cuelga_oreja_r_1', 'cuelga_oreja_r_2')), dict(l='cuelga_belfo_l_1', r='cuelga_belfo_r_1'), ('quijada_lengua_1', 'quijada_lengua_2', 'quijada_lengua_3'), dict(l='costilla_l', r='costilla_r'), 16.0)
o = ma.onda
def jadeo(p, t, hz=2.5, k=1.0):
    """El jadeo: la boca, la lengua, los belfos y las costillas a la vez. Solo después de correr o pelear (el motor lo pone encima de lo que esté haciendo: `thor_vivo.ts`)."""
    a = math.sin(2 * math.pi * hz * t); p['boca'] = p.get('boca', 14) + 3.4 * k * a; p['lengua'] = 1.0; p['lengua_b'] = p.get('lengua_b', 4) + 8 * k * math.sin(2 * math.pi * hz * t - 1.1); p['aire'] = .5 + .5 * k * math.sin(2 * math.pi * hz * t + .6); p['belfos'] = p.get('belfos', 0) + 2.5 * k * a; return p
def respira(p, t, hz=.4, k=1.0):
    """Tranquilo: las costillas se abren y el cuello sube un pelo. La boca cerrada, que es su cara de siempre."""
    a = math.sin(2 * math.pi * hz * t); p['aire'] = .5 + .5 * k * a; p['y'] = p.get('y', 0) + .0014 * k * a; p['cuello'] = p.get('cuello', 0) + .8 * k * a; p['cabeza_p'] = p.get('cabeza_p', 0) - .6 * k * a; return p
def paso(f):
    """El paso, cuatro tiempos: atrás izquierda, adelante izquierda, atrás derecha, adelante derecha."""
    return dict(x=.007 * o(f, .40), y=-.004 + .003 * o(f, .20, 2), cabeceo=1.3 * o(f, .32, 2), guinada=2.0 * o(f, .52), lado=5.5 * o(f, .12), alabeo=-1.6 * o(f, .33), tuerce=-3.2 * o(f, .20), arco=1.5 + 1.2 * o(f, .10, 2),
        cuello=-11 + 3.4 * o(f, .06, 2), cabeza_p=5 - 2.0 * o(f, .10, 2), cabeza_y=1.5 * o(f, .30), estable=.85, boca=0, lengua=0, lengua_b=0, oreja=4 + 5 * o(f, .34, 2), belfos=2 + 3 * o(f, .30, 2), cola=16, cola_y=26 * o(f, .15, 2), aire=.5 + .5 * o(f, .1, 2))
def trote(f):
    """El trote: dos tiempos en diagonal, con el cuerpo en el aire entre uno y otro."""
    return dict(y=-.008 - .019 * o(f, .20, 2), cabeceo=1.0 * o(f, .32, 2), guinada=1.6 * o(f, .55), lado=4.5 * o(f, .05), alabeo=1.2 * o(f, .22), tuerce=2.4 * o(f, .05), arco=2 + 2.8 * o(f, .02, 2),
        cuello=-15 - 2.6 * o(f, .16, 2), cabeza_p=6 + 1.8 * o(f, .20, 2), estable=.9, boca=3 + 2 * o(f, .3, 2), lengua=0, lengua_b=0, oreja=9 + 15 * o(f, .33, 2), oreja_v=5 * o(f, .33, 2), belfos=4 + 7 * o(f, .30, 2), cola=22 + 6 * o(f, .3, 2), cola_y=16 * o(f, .15), aire=.5 + .5 * o(f, 0, 2))
def galope(f):
    """El galope girado del perro: las dos de atrás, vuelo estirado, las dos de adelante, vuelo recogido. El lomo es un resorte."""
    return dict(y=-.014 + .026 * o(f, .92) + .012 * o(f, .42, 2), z=.016 * o(f, .50), cabeceo=1.0 - 7.0 * o(f, .22), arco=2 + 25 * o(f, .905) + 3.0 * o(f, .90, 2), alabeo=2.4 * o(f, .30), guinada=2.0 * o(f, .10), lado=3.5 * o(f, .05),
        cuello=-33 + 11 * o(f, .28), cabeza_p=13 - 6 * o(f, .28), estable=.84, boca=20 + 5 * o(f, .4), lengua=1, lengua_b=22 * o(f, .75), oreja=-34 + 20 * o(f, .62), oreja_v=9 * o(f, .10, 2), belfos=8 + 10 * o(f, .10), cola=10 + 22 * o(f, .30), cola_y=6 * o(f, .1), aire=.5 + .5 * o(f, .45))
def rastreo(f):
    """Camina con la nariz pegada al piso, barriendo de lado a lado: baja el pecho, los codos se doblan y el cuello va largo hacia adelante."""
    p = paso(f); q = 2 * math.pi * f; p.update(y=-.098 + .003 * o(f, .20, 2), z=-.012, cabeceo=19 + 1.0 * o(f, .32, 2), arco=15, cuello=-94 + 3 * math.sin(2 * q), cuello_y=15 * math.sin(q), cabeza_y=9 * math.sin(q + .5), cabeza_p=40 + 3 * math.sin(6 * q), cabeza_r=-6 * math.sin(q), estable=.35, boca=0, lengua=0, lengua_b=0, oreja=12 + 4 * math.sin(2 * q), oreja_x=-10, belfos=3 + 2 * math.sin(6 * q), cola=34, cola_y=30 * math.sin(2 * q + .8), aire=.5 + .5 * math.sin(6 * q)); return p
MARCHAS = dict(
    caminar=ma.Marcha(.900, .80, dict(tl=0, dl=.24, tr=.5, dr=.74), dict(d=.63, t=.64), dict(d=.056, t=.047), dict(d=-.012, t=.020), dict(d=.018, t=.012), dict(d=(62, 48), t=(40, 44)), paso),
    correr=ma.Marcha(.567, 1.08, dict(dl=0, tr=.0, dr=.5, tl=.5), dict(d=.42, t=.43), dict(d=.110, t=.090), dict(d=-.008, t=.030), dict(d=.032, t=.026), dict(d=(92, 62), t=(56, 52)), trote, None, .63),
    galopar=ma.Marcha(.500, 1.80, dict(tl=0, tr=.085, dr=.46, dl=.56), dict(d=.215, t=.225), dict(d=.150, t=.130), dict(d=.035, t=.070), dict(d=.045, t=.030), dict(d=(104, 72), t=(70, 60)), galope, dict(d=(30, 22), t=(36, 26)), .40),
    olfatear=ma.Marcha(1.20, .60, dict(tl=0, dl=.24, tr=.5, dr=.74), dict(d=.68, t=.68), dict(d=.045, t=.040), dict(d=.010, t=.020), dict(d=.012, t=.010), dict(d=(50, 40), t=(34, 36)), rastreo))

# ---- quieto y sus gestos
PIE = dict(cuello=0, estable=.8, boca=0, lengua=0, oreja=0, cola=12)                      # de pie, tranquilo, con la boca cerrada
def quieto(f):
    t = f * 4.0; S = ma.suave; mira = S(.44, .51, f) - S(.72, .80, f); izq = S(.08, .15, f) - S(.32, .39, f); hu = (S(.60, .62, f) - S(.70, .72, f)) * math.sin(2 * math.pi * 7 * t); p = dict(PIE); q = 2 * math.pi * f
    p.update(x=.007 * math.sin(q), alabeo=.9 * math.sin(q), y=-.003 - .003 * math.cos(2 * q), cuello=3 + 5 * izq - 3 * mira, cuello_y=9 * izq - 14 * mira, cabeza_y=8 * izq - 13 * mira, cabeza_p=-4 * izq + 3 * mira + 1.2 * hu, cabeza_r=7 * izq * (1 - mira) - 4 * mira, belfos=2 * hu, cola_y=14 * math.sin(2 * math.pi * 1.5 * t) * (.15 + .85 * izq), oreja=8 * izq + 6 * mira, oreja_l=15 * math.exp(-((t - 1.9) / .07) ** 2), lado=2.5 * izq - 3 * mira)
    return respira(p, t, .5)
def muerde(t):
    """Le muerde al viento: levanta el hocico, cierra los ojos (eso lo pone el motor), los belfos le tiemblan, tira tres mordiscos y después ladea la cabeza para un lado y para el otro, a ver qué fue eso."""
    S = ma.suave; arr = S(.05, .40, t) * (1 - S(1.50, 1.80, t)); tem = arr * math.sin(2 * math.pi * 13 * t); b = 0.0; em = 0.0; p = dict(PIE)
    for a, k in ((.62, 1.0), (.94, .92), (1.24, 1.0)): b += 38 * k * (S(a, a + .09, t) - S(a + .13, a + .19, t)); em += S(a + .04, a + .15, t) - S(a + .19, a + .33, t)
    l1, l2 = S(1.72, 1.90, t) - S(2.24, 2.42, t), S(2.36, 2.56, t) - S(2.92, 3.15, t); y_ = 13 * (S(.84, .94, t) - S(1.12, 1.22, t)) - 12 * (S(1.12, 1.22, t) - S(1.5, 1.7, t))
    p.update(z=.012 * arr + .022 * em, y=.006 * arr, cabeceo=-3 * arr, cuello=15 * arr + 5 * (l1 + l2), cabeza_p=-27 * arr + 11 * em - 5 * (l1 + l2), cuello_y=.5 * y_, cabeza_y=y_, cabeza_r=2.0 * tem + 24 * l1 - 22 * l2, estable=.85, boca=1.5 + b + 1.5 * max(0, tem), belfos=7 * arr + 9 * tem, oreja=-30 * arr + 26 * (l1 + l2), oreja_v=5 * tem, cola=12 + 16 * (l1 + l2), cola_y=26 * (l1 + l2) * math.sin(2 * math.pi * 3 * t)); return p
def sacudida(t):
    """Se sacude el agua: la ola nace en la cabeza, baja por el lomo y sale por la cola."""
    S = ma.suave; e = S(.28, .52, t) * (1 - S(1.42, 1.80, t)); w = 2 * math.pi * 5.2; baja = S(0, .30, t) * (1 - S(1.70, 2.15, t)); c = lambda d: math.sin(w * (t - d)) * S(.28 + d, .52 + d, t) * (1 - S(1.38 + d, 1.76 + d, t)); fin = S(1.85, 2.05, t) * (1 - S(2.25, 2.4, t)); p = dict(PIE)
    p.update(y=-.026 * baja, z=.006 * baja, cuello=-38 * baja + 9 * fin, cabeza_p=18 * baja - 10 * fin, estable=.35, cabeza_r=52 * c(0), cuello_r=34 * c(.035), alabeo=13 * c(.10), tuerce=-30 * c(.075), lado=8 * c(.12), x=.010 * c(.09), guinada=3 * c(.10), cola_y=58 * c(.17), cola=14 + 10 * e, cola_r=30 * c(.15), oreja=40 * abs(c(.03)) + 6 * fin, oreja_l=50 * c(.045), oreja_r=-50 * c(.045), oreja_v=22 * c(.06), boca=11 * (1 - baja) + 6 * e, boca_y=7 * c(.05), lengua=1 - S(.05, .20, t) + S(2.1, 2.3, t), belfos=16 * e, belfo_l=28 * c(.05), belfo_r=-28 * c(.05), aire=.3 + .4 * e)
    for k, sg in (('dl', 1), ('dr', -1)): p[k + '_x'] = sg * .022 * baja
    for k, sg in (('tl', 1), ('tr', -1)): p[k + '_x'] = sg * .026 * baja; p[k + '_z'] = -.012 * baja
    return p
def pose_sentado(B):
    p = dict(cabeceo=-46, arco=20, estable=.92, cuello=-6, cabeza_p=2, boca=0, lengua=0, oreja=2, cola=-24, dl_x=.020, dr_x=-.020, dl_g=10, dr_g=-10, tl_z=.235, tr_z=.235, tl_x=.036, tr_x=-.036, tl_l=-68, tr_l=-68, tl_lw=1, tr_lw=1, tl_p=40, tr_p=40, tl_o=16, tr_o=16, tl_g=10, tr_g=-10, dl_z=-.012, dr_z=-.012); return B.pon(p, 'pata_tl_1', y=.136, z=-.196)
def pose_echado(B):
    p = dict(cabeceo=-13, arco=10, estable=.95, cuello=0, cabeza_p=2, boca=0, lengua=0, oreja=2, cola=-24, tl_z=.225, tr_z=.225, tl_x=.040, tr_x=-.040, tl_l=-74, tr_l=-74, tl_lw=1, tr_lw=1, tl_p=22, tr_p=22, tl_o=26, tr_o=26, tl_g=14, tr_g=-14, dl_z=.262, dr_z=.262, dl_x=.010, dr_x=-.010, dl_l=-72, dr_l=-72, dl_lw=1, dr_lw=1, dl_p=-62, dr_p=-62); return B.pon(p, 'pata_tl_1', y=.150, z=-.215)
def apoya(B, p, alto):
    """Baja el cuello hasta que el mentón queda a esa altura."""
    lo, hi = -150.0, -30.0; m_ = a_cab_punto(B.E, (0, -.0860, .150))
    def y(q): r, Q = B.posar(dict(p, cuello=q)); O, R = cb.armar(B.E, r, Q); i = B.E['cabeza']; return (O[i] + R[i] @ m_)[1]
    for _ in range(26):
        md = (lo + hi) / 2
        if y(md) > alto: hi = md
        else: lo = md
    return dict(p, cuello=(lo + hi) / 2)
def a_cab_punto(E, q): return cab(q) - E.pos('cabeza')
def mezcla(a, b, t):
    d = {k: a.get(k, 0.0) + (b.get(k, 0.0) - a.get(k, 0.0)) * t for k in set(a) | set(b)}
    for k in d:
        if k.endswith('_l') and k[:2] in ('dl', 'dr', 'tl', 'tr'): d[k] = b[k] if k in b else a[k]      # (la caña a mano no se promedia con nada: lo que entra de a poco es cuánto manda)
    return d
def clips(B):
    """Todo lo que sabe hacer Thor."""
    S = ma.suave; H = lambda *a, **k: ma.hornear(B, *a, **k); L = []; q0 = quieto(0); sen, ech = pose_sentado(B), pose_echado(B); PI2 = 2 * math.pi
    L.append(H('quieto', 4.0, quieto, True, fps=15)); L.append(H('jadea', 1.2, lambda f: jadeo(dict(PIE), f * 1.2), True, fps=20)); L.append(H('morder_aire', 3.2, muerde, ev=dict(muerde=.79, muerde_2=1.10, muerde_3=1.41))); L.append(H('quieto_2', 2.4, sacudida, ev=dict(sacude=.42)))
    # sentarse: baja la grupa, las patas de atrás se acomodan de a una
    def sent(t): u = S(.06, .72, t); p = mezcla(dict(q0), sen, u); p['cabeza_p'] = p.get('cabeza_p', 0) + 9 * math.sin(math.pi * u) ; p['y'] = p['y'] - .012 * math.sin(math.pi * S(.55, .90, t)); [p.__setitem__(k + '_y', .020 * math.sin(math.pi * S(a, b, t))) for k, a, b in (('tl', .10, .42), ('tr', .28, .64))]; return p
    lev = lambda t: (lambda u: dict(mezcla(sen, q0, u), **{'tl_y': .018 * math.sin(math.pi * S(.12, .42, t)), 'tr_y': .018 * math.sin(math.pi * S(.24, .56, t)), 'z': mezcla(sen, q0, u)['z'] + .02 * math.sin(math.pi * u)}))(S(.05, .62, t)); L.append(H('sentarse', .9, sent)); L.append(H('levantarse', .7, lev))
    def sentado(f):
        t = f * 4.0; p = dict(sen); a = S(.10, .18, f) - S(.40, .48, f); b = S(.55, .62, f) - S(.84, .92, f); q = PI2 * f; p.update(cuello=sen['cuello'] + 4 * a, cuello_y=-14 * a + 10 * b, cabeza_y=-16 * a + 12 * b, cabeza_p=2 - 6 * a - 2 * b, cabeza_r=-7 * a + 15 * b, oreja=3 + 10 * a + 14 * b, cola_y=30 * math.sin(PI2 * 2 * t) * (.25 + .75 * b), alabeo=.8 * math.sin(q)); return respira(p, t, .5)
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
    def echado(f): t = f * 4.0; a = S(.20, .30, f) - S(.62, .72, f); p = dict(ech); p.update(cuello=ech['cuello'] + 5 * a, cuello_y=20 * a, cabeza_y=18 * a, cabeza_r=7 * a, oreja=2 + 11 * a, oreja_r=14 * math.exp(-((t - 3.3) / .07) ** 2), cola_y=26 * math.sin(PI2 * 1.5 * t) * a); return respira(p, t, .5)
    L.append(H('echado', 4.0, echado, True, fps=15))
    # caer: Thor no muere. Aguanta, se vence de adelante, se echa y apoya la cabeza en las manos
    can = dict(ech, cuello=-78, cabeza_p=4, estable=.92, boca=0, lengua=0, oreja=-6, alabeo=3, cola=-34, cabeza_r=-4, cabeceo=ech['cabeceo'] + 5, arco=ech.get('arco', 0) + 6); can = apoya(B, B.pon(can, 'pata_tl_1', y=.136, z=-.215), .072)
    def caer(t):
        a, b, c = S(.16, .72, t), S(.55, 1.15, t), S(1.02, 1.62, t); p = mezcla(mezcla(mezcla(q0, med, a), ech, b), can, c); e = math.exp(-((t - .10) / .07) ** 2); p['z'] = p.get('z', 0) - .045 * e; p['cabeza_p'] = p.get('cabeza_p', 0) - 13 * e + 10 * math.sin(math.pi * a) * (1 - b); p['cuello'] = p.get('cuello', 0) + 9 * e - 16 * math.sin(math.pi * S(.2, .9, t)); p['alabeo'] = p.get('alabeo', 0) + 5 * math.sin(6.5 * t) * (1 - b) * S(0, .2, t); p['oreja'] = p.get('oreja', 0) - 26 * math.sin(math.pi * S(0, .9, t)); p['lengua'] = 0 if t > .1 else p.get('lengua', 0); p['aire'] = .5 + .5 * math.sin(7 * t)
        p['dl_y'] = .03 * math.sin(math.pi * S(.20, .50, t)); p['dr_y'] = .03 * math.sin(math.pi * S(.34, .64, t)); p['tl_y'] = .015 * math.sin(math.pi * S(.6, .9, t)); p['tr_y'] = .015 * math.sin(math.pi * S(.7, 1.0, t)); return p
    L.append(H('morir_1', 2.0, caer))
    def dormido(f):
        """Dormido junto al fuego: la cabeza en las manos, las costillas lentas, y en lo hondo del sueño corre un poquito (una mano y una oreja)."""
        t = f * 4.0; p = dict(can); sue = math.exp(-((t - 2.7) / .22) ** 2) * math.sin(2 * math.pi * 6 * t); a = math.sin(PI2 * f); p.update(aire=.5 + .75 * a, y=can['y'] + .0016 * a, oreja_r=can.get('oreja', 0) + 9 * abs(sue), dl_t=5 * sue, belfos=1.5 * abs(sue) + 1.0 * max(0, a), oreja=-4); return p
    L.append(H('dormido', 4.0, dormido, True, fps=15))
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
        cadenas=[dict(huesos=[f'cola_{i}' for i in range(1, 6)], rigidez=120, peso=.5, viento=.05, freno=.5), *[dict(huesos=[f'cuelga_oreja_{l}_1', f'cuelga_oreja_{l}_2'], rigidez=330, peso=.8, viento=.35, freno=.45, punta=[round(float(x), 4) for x in E.fin[E[f'cuelga_oreja_{l}_2']] - E.pos(f'cuelga_oreja_{l}_2')]) for l in 'lr'], *[dict(huesos=[f'cuelga_belfo_{l}_1'], rigidez=240, peso=.7, viento=.05, freno=.5, punta=[0, -.045, .008]) for l in 'lr'], dict(huesos=['cuelga_placa_1'], rigidez=22, peso=1.0, viento=.10, freno=.25, punta=[0, -.045, .006], grupo=[1, 6]),
            dict(huesos=['tela_panuelo_1', 'tela_panuelo_2'], rigidez=16, peso=.6, viento=.9, freno=.4, grupo=[2]), *[dict(huesos=[f'tela_capa_{m}_{i}' for i in (1, 2, 3)], rigidez=20 if m != 'm' else 34, peso=.8, viento=1.0, freno=.4, grupo=[6]) for m in 'rml']],
        luces=[], mira=dict(huesos=dict(cuello_1=.22, cuello_2=.30, cabeza=.48), giroMax=78, alzaMax=34, nota='cuando está quieto o sentado, que mire al héroe'),
        acciones=dict(quieto=ac('quieto', .22), espera=[ac('quieto_2', .20, cada=[14, 30], nota='se sacude el agua (evento sacude: gotas de 0,4 a 1,7 s)'), ac('contento', .18, cada=[18, 40], veces=[2, 4], nota='mueve todo el cuerpo con la cola'), ac('morder_aire', .20, cada=[45, 110], nota='le muerde al viento (con la tormenta, las ráfagas o un portal al lado lo pide thor_vivo.ts)')], sentarse=ac('sentarse', .18, despues='sentado', sale='levantarse', nota='tras 6 a 10 s quieto junto al héroe'), sentado=ac('sentado', .15), levantarse=ac('levantarse', .10), echarse=ac('echarse', .18, despues='echado', nota='junto a una fogata o en el pueblo'), echado=ac('echado', .15), olfatear=ac('olfatear', .30, nota='camina despacio con la nariz al piso: explorando, cerca de un cofre o un muerto'), contento=ac('contento', .18, veces=[3, 6], nota='al llegar al héroe tras un rato lejos, al terminar una pelea, al recibir su barda'), gruñir=ac('gruñir', .18, nota='enemigo a la vista que todavía no pelea'), alerta=ac('alerta', .10, queda=True), ladrar=ac('ladrar', .08), atacar=[ac('atacar_1', .08, nota='muerde y sacude'), ac('atacar_2', .09, nota='se para en dos patas y pega con las manos')], herido=dict(frente=ac('herido_f', .05), espalda=ac('herido_b', .05)), aturdido=ac('aturdido', .12), morir=[ac('morir_1', .10, queda=True)], caido=ac('morir_2', .10, queda=True)),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=2.7), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=2.7, hasta=5.6, nota='trote'), dict(clip='galopar', zancada=z('galopar'), natural=v('galopar'), desde=5.6), dict(clip='olfatear', zancada=z('olfatear'), natural=v('olfatear'), suelta=True)], mezclaMarchas=.16)
ALTO = .845
def pelaje(ruta, L):
    """Cuánto pelo se le ve a cada punto (0 a 190) en el canal libre de `parte`: el sombreador peina el pelo corto con eso (0: trufa, labios, ojos y todo lo que lleva puesto)."""
    import json, struct
    b = bytearray(open(ruta, 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; k = json.loads(b[8:8 + n]); from scipy.spatial import cKDTree; de_ = lambda p: (lambda x: np.r_[x, x[cKDTree(p.V[:len(x)]).query(p.V[len(x):])[1]]] if len(p.V) > len(x) else x)(np.asarray(getattr(p, 'pelo', np.zeros(len(p.V))), float)); q = np.concatenate([np.clip(de_(p), 0, 1) for p in L]); assert len(q) == k['vertices']; o = 8 + n + k['atr']['parte']['off'] + 3; b[o:o + 4 * len(q):4] = np.round(q * 190).astype(np.uint8).tobytes(); open(ruta, 'wb').write(b)
def exportar():
    E, L = malla(); B = bicho(E); K = clips(B); d = ficha(E, {k['n']: k for k in K}); cb.liviana_de([p for p in L if p.grupo[0] == 0 and p.nombre not in ('brillo', 'globo', 'parpado', 'crin')], 4300, dict(cuerpo=1.0, dientes=.12, uñas=.2, lengua=.7, orejas=1.2)); [setattr(p, 'T2', p.T[::3].copy()) for p in L if p.nombre == 'crin']; [cb.liviana_de([p for p in L if p.grupo[0] == g], n) for g, n in ( (2, 90), (3, 330), (4, 380), (5, 520), (6, 560))]
    P = cb.juntar(L); ruta = cb.SALIDA + '/thor.c3d'; cb.escribir_c3d(ruta, 'thor', ALTO, P, E, K, extra=dict(cadenas=d['cadenas'], variantesDe=d['variantes'])); pelaje(ruta, L); cb.escribir_ficha('thor', d)
def medidas():
    """Las proporciones de la cara en el modelo, para comparar con las de las fotos (en distancias entre ojos y en razones)."""
    b = barro(*CUERPO); H = lambda P: b.d(cab(np.asarray(P, float))); e = 2 * OJO[0]
    def ancho(y, z): xs = np.linspace(0, .12, 481); d = H([(x, y, z) for x in xs]); i = np.where(d < 0)[0]; return 2 * xs[i[-1]] if len(i) else 0
    zt = .2045; techo = max(yy for yy in np.linspace(.02, .12, 401) if H([(.02, yy, .04)])[0] < 0); R = red_oreja(); fo = R[:, :, 0].max()
    M = dict(ojo_trufa=(zt - OJO[2]) / e, ojo_oreja=(OJO[2] - R[0, 0, 2]) / e, ojo_nuca=(OJO[2] + .050) / e, trufa_ancho=.0486 / e, trufa_bajo_ojo=(OJO[1] - .0175) / e, craneo_ancho=max(ancho(y, z) for y in (.0, .01, .02, .03) for z in (.05, .06, .07, .08)) / e, hocico_ancho=max(ancho(y, z) for y in (-.05, -.04, -.03) for z in (.14, .15, .16)) / e, frente_alto=(techo - OJO[1]) / e, orejas_ancho=2 * fo / e, punta_oreja=(R[-1, :, 1].mean() - OJO[1]) / e, labio=(OJO[1] + .046) / e)
    M['ojo_trufa/ojo_nuca'] = M['ojo_trufa'] / M['ojo_nuca']; M['hocico/craneo'] = M['hocico_ancho'] / M['craneo_ancho']; return {k: round(float(v), 3) for k, v in M.items()}
def ver(a, luz):
    """La escultura pintada, sin pasar por la liviana. Deja las vistas sueltas en TMP."""
    b = barro(*CUERPO); caja = ((-.16, .55, .16), (.16, .90, .62)) if a == 'cabeza' else None; hh = .0021 if a == 'cabeza' else .0042; V, N, T = b.cocer(hh, caja); col, mat, _ = pintar(V, N, cb.hondura(V, N, T)); z = lambda n: cb.pegado(n, 0); L = [cb.Trozo(V, N, T, col, mat, *z(len(V)))]
    V, N, T = barro(trufa).cocer(.0015); L.append(cb.Trozo(V, N, T, C['trufa'], (.24, 0, 0, 0), *z(len(V)))); V, N, T = barro(quijada).cocer(.0024); L.append(cierra_q(V, N, T))
    for p in ojo_piezas(): L.append(p)
    Q, uv, la = orejas(); co = pinta_oreja(uv, la)
    for V, N, T in Q: L.append(cb.Trozo(V, N, T, co, (.6, 0, .2, 0), *z(len(V))))
    for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .006 if a == 'cabeza' else .012)): p.ao = ao
    P = cb.juntar(L)
    if a == 'cabeza': I = [cb.foto(P, az, el, 1500, (520, 520), (0, .745, .44), 2, luz, piso=False) for az, el in ((90, 2), (0, 2), (32, 6), (40, 35))]
    else: I = [cb.foto(P, az, el, 560, (560, 520), (0, .42, .08), 2, luz) for az, el in ((90, 4), (0, 6), (40, 20), (215, 30))]
    [cb.guardar(i, cb.TMP + f'/ver_{a}_{k}.png') for k, i in enumerate(I)]
def cierra_q(V, N, T, boca=0.0):
    """La quijada cerrada (se esculpe abierta), con su pintura."""
    hq = a_cab(V); n2 = ru(V, 30, 2, 5); o = v3(0, QUIJ[1], QUIJ[2]); hc = (hq - o) @ rx(ABRE) + o; c = np.tile(C['mascara'], (len(V), 1)); pel = ru(V, (330, 120, 130), 2, 23) * 1.2; NH = N @ Rc.T @ rx(ABRE)
    can = sua(.034, .022, np.abs(hc[:, 0])) * sua(.150, .172, hc[:, 2]) * sua(-.049, -.057, hc[:, 1]); c = capa(c, C['cana'], can * np.clip(.56 + .10 * pel, 0, .72)); c = capa(c, C['leon'] * .9, sua(.118, .086, hc[:, 2] + .006 * n2) * sua(-.050, -.062, hc[:, 1])); c = capa(c, C['labio'], sua(-.0530, -.0475, hc[:, 1]) * sua(.05, .09, hc[:, 2])); c = capa(c, C['boca'], sua(.0265, .0225, np.abs(hc[:, 0])) * sua(.3, .7, NH[:, 1]) * sua(.188, .180, hc[:, 2]))
    r = 0.0 if boca is None else ABRE - gr(boca); hv = (hq - o) @ rx(r) + o; asp = np.where(sua(-.0530, -.0475, hc[:, 1]) > .3, .24, .56); return cb.Trozo(cab(hv), (N @ Rc.T @ rx(r)) @ Rc, T, np.clip(c, 0, 1), np.stack([asp, 0 * asp, .05 + 0 * asp, 0 * asp], 1), *cb.pegado(len(V), 0), parte=1, nombre='quijada')
def pinta_oreja(uv, la):
    u, v = uv[:, 0], uv[:, 1]; bor = np.minimum(u, 1 - u) * 2; f = capa(np.tile(C['oreja'], (len(uv), 1)), C['oreja2'], np.clip(np.maximum(sua(.55, 1.0, v) * .75, sua(.30, 0, bor) * .6), 0, 1)); f = capa(f, C['leon'], .55 * sua(.16, .0, v)); d = capa(np.tile(hexa('#ad7462'), (len(uv), 1)), hexa('#8a5442'), sua(.18, .42, v)); d = capa(d, hexa('#7c4a3a'), .8 * np.exp(-((u - .55 + .5 * v) / .06) ** 2) * sua(.03, .12, v)); d = capa(d, C['oreja'], np.maximum.reduce([sua(.20, .07, u), sua(.10, .03, 1 - u), sua(.36, .48, v)]) * .95); return np.where(la[:, None] > .5, f, d)
def ojo_piezas():
    L = []; an = np.r_[0, 9, 19, 24, 27, 36, 46, 52, 56, 70, 95, 130, 180]; m = 20; V = []; col = []
    for a in an:      # anillos desde el frente: pupila, iris con su borde, y lo blanco casi escondido
        for j in range(m): t = 2 * math.pi * j / m; V.append((math.sin(gr(a)) * math.cos(t), math.sin(gr(a)) * math.sin(t), math.cos(gr(a)))); low = sua(.2, -.9, math.sin(t)); c = hexa('#050303') if a <= 24 else mez(C['iris'], C['iris2'], low * (.9 if a < 46 else .35)) if a < 52 else hexa('#120a07') if a <= 56 else hexa('#8d7668') if a < 95 else hexa('#1a100c'); col.append(c)
    U = np.array(V); T = []
    for i in range(len(an) - 1):
        for j in range(m): a, b_, c_, d_ = i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j; T += [(a, d_, c_), (a, c_, b_)]
    T = np.array([t for t in T if len(set(t)) == 3], np.int32); col = np.array(col); K = np.cross(U[T[:, 1]] - U[T[:, 0]], U[T[:, 2]] - U[T[:, 0]]); T = T if (K * U[T[:, 0]]).sum() > 0 else T[:, ::-1]
    for s in (1, -1):
        Q, NQ, TT = cab(OJO + U * R_OJO @ MARCO_OJO), (U @ MARCO_OJO) @ Rc, T
        if s < 0: Q, NQ, TT = cb.espejar(Q, NQ, T)
        L.append(cb.Trozo(Q, NQ, TT, col, (.05, 0, 0, 0), *cb.pegado(len(Q), 0), parte=1, nombre='globo'))
        for dx, dy, r in ((-.34, .40, .25), (.30, -.28, .11)):      # la ventana de luz y su rebote, del mismo lado en los dos ojos
            d_ = uni(v3(dx * s, dy, .84)); F_ = eje(d_); aa = np.linspace(0, 2 * math.pi, 9)[:-1]; pl = np.concatenate([[d_ * 1.030], [d_ * 1.015 + (F_[0] * math.cos(a_) + F_[1] * math.sin(a_)) * r for a_ in aa]]) * R_OJO; Tl = np.array([(0, 1 + k, 1 + (k + 1) % 8) for k in range(8)], np.int32); Q, NQ = cab(OJO + pl @ MARCO_OJO), np.tile((d_ @ MARCO_OJO) @ Rc, (9, 1))
            if s < 0: Q, NQ, Tl = cb.espejar(Q, NQ, Tl)
            L.append(cb.Trozo(Q, NQ, Tl, (1.0, .97, .92), (.3, 0, 0, .22 if r > .2 else .10), *cb.pegado(9, 0), parte=1, nombre='brillo'))
    return L
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; a = sys.argv[2] if len(sys.argv) > 2 else 'cabeza'; luz = sys.argv[3] if len(sys.argv) > 3 else 'taller'
    if q == 'ver': ver(a, luz)
    if q == 'medidas': print(medidas())
    if q == 'pinta':
        E, L = malla(); P = cb.juntar(L); print(len(P.V), 'puntos', len(P.T), 'triángulos', len(E), 'huesos', {p.nombre: len(p.T) for p in L})
        I = [cb.foto(P, az, el, 640, (760, 620), (0, .43, .12), 2, luz) for az, el in ((60, 14), (0, 10), (-35, 30), (150, 30))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/thor_pinta.png'); cb.hoja_rumbos(P, cb.TMP + '/thor_rumbos.png')
        I = [cb.foto(P, az, el, 1900, (760, 620), (0, .77, .47), 2, luz, piso=False) for az, el in ((38, 14), (0, 25))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/thor_cara.png')
    if q == 'exportar': exportar()
    if q == 'viste':
        E, L = malla(); P = cb.juntar(L); print(len(P.V), 'puntos', len(P.T), 'triángulos', len(E), 'huesos'); import pickle; pickle.dump((E, L), open(cb.TMP + '/thor_malla.pkl', 'wb')); I = []
        for n, g in VARIANTES.items(): print(n, sum(len(p.T) for p in L if p.grupo[0] in [0] + g)); I += [cb.foto(P, az, el, 520, (640, 540), (0, .42, .10), 2, luz, grupos=g) for az, el in ((50, 22), (230, 30))]
        cb.guardar(cb.pegar(I, 4), cb.TMP + '/thor_viste.png'); cb.guardar(cb.pegar([cb.hoja_rumbos(P, grupos=g) for g in VARIANTES.values()], 1, 1), cb.TMP + '/thor_viste_chico.png', 3)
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
