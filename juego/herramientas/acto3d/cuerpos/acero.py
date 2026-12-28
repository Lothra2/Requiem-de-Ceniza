"""El taller del acero (28 dic 2026): lo que comparten el caballero sin descanso y el guardia de la abadía. Cada chapa se esculpe aparte y va entera con su hueso (el acero no se dobla); lo que se dobla es la malla de abajo.

- Las chapas: `gran_yelmo`, `sombrero` (de ala ancha) y `cofia`, `gola`, `coraza`, `hombrera` y `laminas`, `brazal`, `codera`, `avambrazo`, `guante`, `faldar`, `quijote`, `rodillera`, `greba`, `escarpe`, `puntera`. Todas reciben la Carne y,
  si tienen lado, 1 (su izquierda) o -1.
- La malla: `malla_tronco`, `malla_brazo`.
- La pintura: `pinta_acero` (canto gastado, óxido en lo hondo, verdín que chorrea), `pinta_malla`, `pinta_cera`, `pinta_paño`.
- El tabardo: `filas_tabardo`, `sello_en` (la brasa en un aro, recortada de la misma tela).
- Las cosas: `escudo_curvo`, `cera_en`.

Etiquetas de las chapas: 0 chapa, 1 canto, 2 latón, 4 por dentro, 5 correa, 6 cera, 7 hueco."""
import math, numpy as np
import osario as os_
from osario import *
from esqueleto import pinta_paño, BARRO, BARRO_S
N_ = lambda *a: np.array(a, float)
ACERO, ACERO_C, ACERO_H = c3(.238, .250, .278), c3(.590, .615, .635), c3(.066, .070, .084); VERDIN, VERDIN_C = c3(.112, .300, .232), c3(.265, .530, .410); OXIDO, OXIDO_C = c3(.255, .122, .064), c3(.420, .220, .105)
LATON, LATON_C, LATON_H = c3(.345, .245, .105), c3(.620, .480, .230), c3(.130, .088, .042); CERA, CERA_S = c3(.680, .620, .465), c3(.430, .365, .250); MALLA, MALLA_C, MALLA_H = c3(.165, .172, .190), c3(.360, .375, .395), c3(.050, .053, .062); CUERO, CUERO_C, CUERO_H = c3(.205, .135, .086), c3(.350, .245, .160), c3(.085, .055, .040)
HUESO_P = c3(.690, .610, .440)                                                                         # el hueso con que está cosido el sello

# ---------------------------------------------------------------- la cabeza
def marco_yelmo(c, k=1.0, sube=0.0): R = c.giro_w('Head'); o = c.w('Head', (0, 1.700 + sube, .010)); return (lambda p, s=1: o + (N_(*p) * [s, 1, 1] * k * c.e) @ R.T), R, k * c.e
def _aro(h, y, rx, rz, a0, a1, n, z0=0.0, cae=0.0): return [h((rx * math.sin(a), y - cae * abs(math.sin(a)) ** 1.6, z0 + rz * math.cos(a))) for a in np.linspace(a0, a1, n)]
RANURA = (.0140, .102, .0165)                                                                          # la ranura del gran yelmo: a qué altura, media ancha, media alta
def gran_yelmo(c, k=1.18):
    """El balde de los caballeros viejos: la quilla al frente, la ranura larga, la cruz de latón remachada, los respiros de un lado y un golpe hundido."""
    h, R, e = marco_yelmo(c, k); y0, ax, ay = RANURA; X = R[:, 0]; B = lambda p, m, G=None, **q: c.caja(h(p), N_(*m) * e, R if G is None else R @ G, **q)
    c.cap(h((0, -.135, .004)), h((0, .056, .000)), .1460 * e, .1350 * e, k=.0, chata=(X, 1.18)); c.cap(h((0, .056, .000)), h((0, .120, -.006)), .1350 * e, .1040 * e, k=.004, chata=(X, 1.15)); c.cap(h((0, -.170, .1240)), h((0, .080, .1120)), .0300 * e, .0240 * e, k=.030)
    B((0, .2480, -.010), (.3, .1040, .3), k=.006, op=QUITA); B((0, -.2900, 0), (.3, .1040, .3), f.rot((1, 0, 0), math.radians(9)), k=.004, op=QUITA); c.huevo(h((0, .140, -.006)), N_(.0800, .0160, .0920) * e, R, k=.012)
    c.huevo(h((.1330, .092, .070)), N_(.0420, .0520, .0520) * e, R, k=.020, op=QUITA)                                                                                                                                                      # el golpe
    c.cap(h((0, -.30, .004)), h((0, .010, .000)), .1280 * e, .1180 * e, k=.003, op=QUITA, tag=4, chata=(X, 1.18)); B((0, y0, .110), (ax, ay, .070), k=.002, op=QUITA, tag=7)
    for dy, r in ((ay + .0110, .0082), (-ay - .0110, .0082)): c.tubo(_aro(h, y0 + dy, .1210, .1440, -1.02, 1.02, 17, .001), r * e, k=.006, tag=2)
    c.tubo([h((0, y, z)) for y, z in ((.140, .092), (.122, .118), (.080, .136), (y0 + ay + .010, .1470))], N_(.0105, .0120, .0125, .0125) * e, k=.006, tag=2); c.tubo([h((0, y, .1560)) for y in (y0 - ay - .010, -.060, -.120, -.160)], N_(.0125, .0125, .0130, .0110) * e, k=.006, tag=2)
    c.tubo(_aro(h, -.176, .1250, .1500, 0, 2 * math.pi, 31, .002, .0) if False else [h((.1235 * math.sin(a), -.178 - .024 * math.cos(a), .004 + .1500 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 31)], .0100 * e, k=.004, tag=1); c.tubo([h((.1130 * math.sin(a), .064, -.002 + .1310 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 27)], .0072 * e, k=.006, tag=1); c.tubo([h((.0850 * math.sin(a), .138, -.008 + .0980 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 23)], .0080 * e, k=.006, tag=1)
    for x, y in ((.040, -.062), (.066, -.066), (.090, -.074), (.046, -.092), (.072, -.098), (.052, -.122)): c.cap(h((-x, y, .06)), h((-x, y, .22)), .0082 * e, .0082 * e, k=.001, op=QUITA, tag=7)
    for a in (-.86, -.44, .44, .86): c.huevo(h((.1250 * math.sin(a), y0 + ay + .0125, .001 + .1490 * math.cos(a))), N_(.0095, .0095, .0095) * e, R, k=.002, tag=2)
def mirada(c, k=1.18):
    """Lo que mira desde adentro: una lengua de frío pegada a la ranura."""
    h, R, e = marco_yelmo(c, k); y0, ax, ay = RANURA; c.tubo(_aro(h, y0, .1020, .1225, -.80, .80, 11, .001), N_(.006, .0125, .0150, .0165, .0150, .0120, .0150, .0165, .0150, .0125, .006) * e, k=.004)
def marco_sombrero(c, k=1.0, atras=0.0):
    """El sentido del sombrero: el de la cabeza, echado hacia atrás esos grados (el ala de adelante sube y deja ver los ojos)."""
    h, R, e = marco_yelmo(c, k); G = f.rot((1, 0, 0), -math.radians(atras)); p0 = N_(0, .030, -.030); return (lambda p, s=1: h(p0 + G @ (N_(*p) * [s, 1, 1] - p0))), R @ G, e
def ala_de(a, u): return .1080 + .1040 * u, .034 - .024 * u - .034 * u * u + (.010 + .004 * u) * math.cos(2 * a + .5) - .024 * u * math.exp(-((a - 5.3) / .42) ** 2)   # el ala en el ángulo a (0 adelante) a la distancia u: (radio, altura)
def sombrero(c, k=1.0, atras=0.0):
    """El sombrero de hierro de ala ancha: el casco bajo, el ala que cae y vuelve, abollada de un lado, con su cinta y sus remaches."""
    h, R, e = marco_sombrero(c, k, atras); H = lambda p, r, s=1, G=None, **q: c.huevo(h(p, s), N_(*r) * e, R if G is None else R @ G, **q)
    H((0, .056, -.008), (.1080, .0980, .1240), k=.0); c.cap(h((0, .040, -.080)), h((0, .150, -.004)), .0200 * e, .0130 * e, k=.030); c.cap(h((0, .040, .086)), h((0, .150, -.004)), .0200 * e, .0130 * e, k=.030)
    for u in np.linspace(0, .94, 10): c.tubo([h((ala_de(a, u)[0] * 1.02 * math.sin(a), ala_de(a, u)[1], -.006 + ala_de(a, u)[0] * 1.10 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 33)], (.0150 - .0055 * u) * e, k=.012)
    c.tubo([h((ala_de(a, 1)[0] * 1.02 * math.sin(a), ala_de(a, 1)[1], -.006 + ala_de(a, 1)[0] * 1.10 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 37)], .0110 * e, k=.006, tag=1)
    H((0, -.030, -.006), (.0960, .0520, .1120), k=.006, op=QUITA, tag=4); c.tubo([h((.1130 * math.sin(a), .046, -.008 + .1290 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 27)], .0085 * e, k=.004, tag=2)
    for a in np.linspace(0, 2 * math.pi, 9)[:-1]: H((.1190 * math.sin(a + .39), .048, -.008 + .1350 * math.cos(a + .39)), (.0100, .0100, .0100), k=.002, tag=2)
def cofia(c, k=1.0):
    """La cofia de malla: tapa el cuello, los hombros y la boca; deja la franja de los ojos, que queda en lo oscuro."""
    h, R, e = marco_yelmo(c, k); w = c.w; H = lambda p, r, s=1, **q: c.huevo(h(p, s), N_(*r) * e, R, **q); H((0, .020, -.010), (.0920, .1100, .1080), k=.03); c.cap(h((0, -.040, -.006)), w('spine_03', (0, 1.500, -.030)), .0920 * e, .1350 * c.e, k=.05); c.huevo(w('spine_03', (0, 1.462, -.030)), N_(.235, .062, .175) * c.e, c.giro_w('spine_03'), k=.05)
    for s in (1, -1): c.huevo(w('clavicle', (.160, 1.474, -.044), s), N_(.090, .050, .092) * c.e, c.giro_w('clavicle', s), k=.04)
    H((0, -.006, .098), (.0640, .0270, .0500), k=.006, op=QUITA, tag=4); H((0, .002, .006), (.0800, .0820, .0920), k=.006, op=QUITA, tag=4); c.tubo([h((.0660 * math.sin(a), -.006 + .0290 * math.cos(a), .0960 - .030 * abs(math.sin(a)) ** 1.5)) for a in np.linspace(0, 2 * math.pi, 23)], .0075 * e, k=.006, tag=1)
    for i, (y, z, a, g) in enumerate(((1.545, .060, .118, .0130), (1.505, .098, .158, .0140))): c.tubo([w('spine_03', (a * math.sin(t), y + .030 * (1 - math.cos(t)) ** 1.2 * .8, -.040 + (z + .040) * math.cos(t))) for t in np.linspace(-1.5, 1.5, 11)], g * c.e, k=.022)
def gola(c, g=1.0, abierta=False):
    """El cuello de acero: dos vueltas y la pechera corta. `abierta`: sin nadie adentro."""
    w, e = c.w, c.e; A = lambda b, y, rx, rz, z0, cae, n=25: [w(b, (rx * math.sin(a), y - cae * math.cos(a), z0 + rz * math.cos(a))) for a in np.linspace(0, 2 * math.pi, n)]
    c.cap(w('spine_03', (0, 1.488, -.026)), w('spine_03', (0, 1.560, -.020)), .1180 * e * g, .0980 * e * g, k=.01, chata=(c.giro_w('spine_03')[:, 2], 1.06)); c.huevo(w('spine_03', (0, 1.470, .030)), N_(.150, .052, .120) * e * g, c.giro_w('spine_03'), k=.02); c.caja(w('spine_03', (0, 1.690, -.02)), N_(.25, .1080, .25) * e, c.giro_w('spine_03') @ f.rot((1, 0, 0), math.radians(8)), k=.003, op=QUITA)
    c.tubo(A('spine_03', 1.580, .0960 * g, .0980 * g, -.018, .012), .0095 * e, k=.004, tag=1); c.tubo(A('spine_03', 1.522, .1140 * g, .1160 * g, -.022, .012), .0082 * e, k=.004, tag=1)
    if abierta: c.cap(w('spine_03', (0, 1.50, -.018)), w('spine_03', (0, 1.70, -.018)), .0800 * e * g, .0860 * e * g, k=.003, op=QUITA, tag=4)

# ---------------------------------------------------------------- el tronco
def coraza(c, g=1.0, panza=1.0):
    """Peto y espaldar en una pieza: el pecho hinchado con su quilla, el talle y el reborde de la cintura."""
    w, e, R3, R2 = c.w, c.e * g, c.giro_w('spine_03'), c.giro_w('spine_02'); S = lambda *q: w('spine_03', q); U = lambda *q: w('spine_02', q); c.huevo(S(0, 1.365, .006), N_(.2060, .1560, .1720) * e, R3, k=.02); c.cap(S(0, 1.340, .000), U(0, 1.170, .004), .1800 * e, .1480 * e, k=.05, chata=(R3[:, 2], 1.10 / panza)); c.huevo(S(0, 1.330, .060), N_(.1650, .1500, .1300) * e * N_(1, 1, panza), R3, k=.04)
    c.cap(S(0, 1.455, .128), U(0, 1.150, .168 * panza), .0150 * e, .0170 * e, k=.030, tag=0)
    for s in (1, -1): c.huevo(w('spine_03', (.222, 1.440, -.010), s), N_(.0620, .0900, .1000) * e, R3, k=.012, op=QUITA); c.tubo([w('spine_03', (.1720 + .012 * math.cos(a), 1.436 + .092 * math.sin(a), .010 + .112 * math.cos(a)), s) for a in np.linspace(-1.3, 1.7, 11)], .0095 * e, k=.006, tag=1)
    c.tubo([U(.1600 * g * math.sin(a), 1.118, .002 + .1500 * g * panza ** .5 * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 29)], .0130 * c.e, k=.008, tag=1); c.tubo([S(.1180 * math.sin(a), 1.500 - .040 * math.cos(a), .0 + .1180 * math.cos(a)) for a in np.linspace(-1.5, 1.5, 13)], .0100 * e, k=.006, tag=1)
def faldar(c, g=1.0, n=3, bajo=.060):
    """Las láminas de la cintura, una debajo de otra, y el cinto ancho."""
    w, e, R = c.w, c.e, c.giro_w('pelvis')
    for i in range(n): y = 1.050 - bajo * i; q = .94 + .125 * i; c.cap(w('pelvis', (0, y + .012, -.008)), w('pelvis', (0, y - bajo * .55, -.008)), .1660 * e * g * q, .1780 * e * g * q, k=.001, chata=(R[:, 2], 1.13)) if False else c.huevo(w('pelvis', (0, y, -.008)), N_(.1840 * g * q, .0480, .1640 * g * q) * e, R, k=.002, tag=0); c.tubo([w('pelvis', (.1810 * g * q * math.sin(a), y - .0150, -.008 + .1610 * g * q * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 31)], .0078 * e, k=.003, tag=1)
    c.huevo(w('pelvis', (0, 1.0, -.008)), N_(.150, .100, .130) * e * g, R, k=.02)
def cinto(c, g=1.0, y=1.070, alto=.052):
    """El cinto de cuero sobre las láminas, con su hebilla de latón."""
    w, e, R = c.w, c.e, c.giro_w('pelvis'); [c.tubo([w('pelvis', (.1760 * g * math.sin(a), y + d, -.008 + .1600 * g * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 31)], .0135 * e, k=.008, tag=5) for d in (-alto * .32, 0, alto * .32)]
    c.caja(w('pelvis', (.030, y, .1620 * g)), N_(.0360, .0380, .0085) * e, R, .004 * e, k=.002, tag=2); c.caja(w('pelvis', (.030, y, .1700 * g)), N_(.0200, .0220, .0120) * e, R, .003 * e, k=.001, op=QUITA, tag=4); c.cap(w('pelvis', (.030, y + .022, .174 * g)), w('pelvis', (.030, y - .022, .174 * g)), .0052 * e, .0052 * e, k=.001, tag=2)

def campo_junto(L):
    """La distancia a varias Carnes a la vez, cada una con sus propios cortes (lo que una se quita no se lo quita a la otra)."""
    Fs = [campo_de(c) for c in L]
    def campo(P):
        P = np.asarray(P, float).reshape(-1, 3); d, N = Fs[0](P); d, N = d.copy(), N.copy()
        for F in Fs[1:]: d2, N2 = F(P); k = d2 < d; d[k] = d2[k]; N[k] = N2[k]
        return d, N
    return campo
def malla_junta(L, h=.0095, tris=15000): X = [c.malla(h) for c in L]; V, N, T = junta([(x[0], x[1], x[2]) for x in X]); V, T, _, _ = C.reduce(V, T, tris) if len(T) > tris else (V, T, 0, 0); return V, T

# ---------------------------------------------------------------- los brazos y las piernas
def hombrera(c, s, g=1.0, aleta=0.0, hundida=False):
    """La copa del hombro con su canto; `aleta`: la chapa alzada que cuida el cuello."""
    w, e, R = c.w, c.e, c.giro_w('clavicle', s); K = lambda *q: w('clavicle', q, s); G = R @ f.rot((0, 0, 1), math.radians(-16 * s)); c.huevo(K(.198, 1.484, -.044), N_(.1180, .0980, .1320) * e * g, G, k=.0); c.huevo(K(.246, 1.440, -.044), N_(.0960, .0980, .1240) * e * g, G, k=.02); c.caja(K(.215, 1.310, -.044), N_(.2, .0850, .2) * e * g, G, k=.004, op=QUITA); c.caja(K(.020, 1.440, -.044), N_(.0720, .2, .2) * e, R, k=.004, op=QUITA)
    c.tubo([K(.218, 1.404, -.044) + G @ (N_(math.cos(a) * .1240 * s, 0, math.sin(a) * .1340) * e * g) for a in np.linspace(-2.1, 2.1, 17)], .0100 * e, k=.004, tag=1); c.tubo([K(.198, 1.484, -.044) + G @ (N_(s * .118 * math.cos(b) * .0, .098 * math.cos(b), .132 * math.sin(b)) * e * g * 1.0) for b in np.linspace(-1.25, 1.25, 11)], .0095 * e, k=.010, tag=1)
    if aleta: ts = np.linspace(-1, 1, 9); fila = lambda u: [K(.128 - .036 * u ** 1.6 + .018 * abs(t), 1.520 + (.030 + aleta * (1 - .55 * t * t)) * u, -.044 + (.110 + .012 * u) * t * g) for t in ts]; [c.tubo(fila(u), .0125 * e, k=.012) for u in np.linspace(0, .92, 6)]; c.tubo(fila(1.0), .0110 * e, k=.004, tag=1)
    if hundida: c.huevo(K(.270, 1.530, .040), N_(.055, .050, .060) * e, R, k=.020, op=QUITA)
def laminas(c, s, g=1.0, n=2):
    """Las láminas que siguen de la copa por el brazo."""
    m, e, R = c.m, c.e, c.giro_m('upperarm', s)
    for i in range(n): y = .20 + .15 * i; r = (.0980 - .0090 * i) * g; c.huevo(m('upperarm', (.010, y, 0), s), N_(r, .0560, r * 1.08) * e, R, k=.002); c.tubo([m('upperarm', (.010 + r * .97 * math.cos(a), y + .085, r * 1.05 * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 19)], .0075 * e, k=.003, tag=1)
def brazal(c, s, g=1.0): m, e = c.m, c.e; c.cap(m('upperarm', (0, .30, 0), s), m('upperarm', (0, .80, 0), s), .0680 * e * g, .0620 * e * g, k=.0); c.tubo([m('upperarm', (.0630 * g * math.cos(a), .84, .0630 * g * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 15)], .0080 * e, k=.003, tag=1)
def codera(c, s, g=1.0):
    """La copa del codo y el abanico que la cuida por fuera."""
    m, e, R = c.m, c.e, c.giro_m('lowerarm', s); c.huevo(m('lowerarm', (.004, .00, -.010), s), N_(.0680, .0700, .0740) * e * g, R, k=.0); c.cap(m('lowerarm', (.0, -.01, -.046), s), m('lowerarm', (.0, -.03, -.108), s), .0360 * e * g, .0080 * e * g, k=.02); c.huevo(m('lowerarm', (.0560, .02, -.004), s), N_(.0160, .0900, .0960) * e * g, R, k=.006); c.tubo([m('lowerarm', (.0620, 0, 0), s) + R @ (N_(0, .0900 * math.cos(a), -.004 + .0960 * math.sin(a)) * e * g) + R @ (N_(0, .02 * c.largo('lowerarm', s), 0)) for a in np.linspace(0, 2 * math.pi, 17)], .0070 * e, k=.003, tag=1)
def avambrazo(c, s, g=1.0):
    m, e, R = c.m, c.e, c.giro_m('lowerarm', s); c.cap(m('lowerarm', (0, .22, 0), s), m('lowerarm', (0, .78, 0), s), .0660 * e * g, .0540 * e * g, k=.0); c.cap(m('lowerarm', (0, .80, 0), s), m('lowerarm', (0, 1.02, 0), s), .0540 * e * g, .0660 * e * g, k=.01); c.cap(m('lowerarm', (.055 * g, .24, 0), s), m('lowerarm', (.045 * g, .80, 0), s), .0130 * e, .0100 * e, k=.02); c.tubo([m('lowerarm', (.0660 * g * math.cos(a), 1.02, .0660 * g * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 17)], .0085 * e, k=.003, tag=1); c.tubo([m('lowerarm', (.0600 * g * math.cos(a), .74, .0600 * g * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 15)], .0080 * e, k=.004, tag=5)
def guante(c, s, dedos=C.PUNO, g=1.45, pulgar=C.PULGAR_P):
    """El guantelete: la mano gorda de malla con su chapa en el dorso y una por nudillo."""
    i = c.esq.i['hand_l' if s > 0 else 'hand_r']; T, R = c.T[i], qmat(c.Q[i]) * N_(s, 1, 1); q = g * c.e; p = lambda v: T + R @ (N_(*v) * q); os_.mano(c, s, dedos=dedos, g=g, pulgar=pulgar); c.huevo(p((.004, .045, .002)), N_(.0240, .0430, .0400) * q, R, k=.016); c.huevo(p((-.0170, .040, .002)), N_(.0150, .0480, .0440) * q, R, k=.004, tag=1); c.huevo(p((-.0130, .0880, .000)), N_(.0190, .0190, .0440) * q, R, k=.003, tag=1); c.cap(p((0, .008, 0)), p((0, -.030, 0)), .0340 * q, .0400 * q, k=.008)
def quijote(c, s, g=1.0, escarcela=True):
    """El muslo: la chapa de adelante con su lomo, y colgada del cinto la escarcela."""
    m, e, R = c.m, c.e, c.giro_m('thigh', s); c.cap(m('thigh', (.006, .26, .010), s), m('thigh', (.002, .82, .010), s), .0980 * e * g, .0760 * e * g, k=.0); c.cap(m('thigh', (.030, .24, .086), s), m('thigh', (.012, .84, .072), s), .0160 * e, .0130 * e, k=.03); c.tubo([m('thigh', (.0780 * g * math.cos(a), .86, .008 + .0790 * g * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 19)], .0090 * e, k=.004, tag=1); c.tubo([m('thigh', (.0920 * g * math.cos(a), .55, .008 + .0930 * g * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 19)], .0090 * e, k=.004, tag=5)
    if escarcela: c.huevo(m('thigh', (.066 * g, .16, .030), s), N_(.0520, .1100, .0860) * e * g, R @ f.rot((0, 1, 0), math.radians(24)), k=.004); c.tubo([m('thigh', (.066 * g, .16, .030), s) + R @ f.rot((0, 1, 0), math.radians(24)) @ (N_(.026, .0980 * math.cos(a) * 1.05, .0820 * math.sin(a)) * e * g) for a in np.linspace(0, 2 * math.pi, 17)], .0078 * e, k=.004, tag=1)
def rodillera(c, s, g=1.0):
    m, e, R = c.m, c.e, c.giro_m('calf', s); c.huevo(m('calf', (0, .0, .008), s), N_(.0720, .0760, .0780) * e * g, R, k=.0); c.cap(m('calf', (0, -.01, .052), s), m('calf', (0, -.05, .122), s), .0440 * e * g, .0090 * e * g, k=.022); c.huevo(m('calf', (.0620, .0, .0), s), N_(.0160, .0860, .0820) * e * g, R, k=.006); c.tubo([m('calf', (.0700 * g * math.cos(a), .15, .006 + .0720 * g * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 17)], .0080 * e, k=.003, tag=1); c.tubo([m('calf', (.0660, 0, 0), s) + R @ (N_(0, .0860 * math.cos(a), .0820 * math.sin(a)) * e * g) for a in np.linspace(0, 2 * math.pi, 15)], .0066 * e, k=.003, tag=1)
def greba(c, s, g=1.0):
    m, e, R = c.m, c.e, c.giro_m('calf', s); c.cap(m('calf', (0, .22, -.004), s), m('calf', (0, .88, .000), s), .0740 * e * g, .0540 * e * g, k=.0); c.huevo(m('calf', (0, .34, -.026), s), N_(.0660, .1050, .0640) * e * g, R, k=.03); c.cap(m('calf', (0, .20, .060), s), m('calf', (0, .92, .048), s), .0170 * e, .0130 * e, k=.030); c.tubo([m('calf', (.0600 * g * math.cos(a), .93, .0600 * g * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 17)], .0100 * e, k=.004, tag=1); c.tubo([m('calf', (.0700 * g * math.cos(a), .50, -.004 + .0720 * g * math.sin(a)), s) for a in np.linspace(0, 2 * math.pi, 17)], .0078 * e, k=.004, tag=5)
def escarpe(c, s, g=1.0):
    """El pie de acero: el talón, el empeine en láminas."""
    e, B = c.e, c.giro_w('foot', s); W = lambda x, y, z: c.w('foot', (.089 + x, y, z), s); c.huevo(W(0, .050, -.058), N_(.0480, .0500, .0480) * e * g, B, k=.02); c.cap(W(0, .092, -.030), W(.002, .048, .066), .0520 * e * g, .0440 * e * g, k=.03); c.cap(W(0, .018, -.060), W(.002, .018, .066), .0420 * e * g, .0460 * e * g, k=.012, chata=(B[:, 1], 2.4))
    for z, y, r in ((-.004, .078, .0520), (.030, .062, .0480), (.062, .050, .0450)): c.tubo([W(.002 + r * g * math.sin(a) * 1.04, y + r * .92 * g * math.cos(a) - .012, z) for a in np.linspace(-1.75, 1.75, 11)], .0082 * e, k=.004, tag=1)
def puntera(c, s, g=1.0):
    e, B = c.e, c.giro_w('foot', s); Bo = lambda x, y, z: c.w('ball', (.089 + x, y, z), s); c.cap(Bo(.003, .036, .072), Bo(.010, .024, .168), .0460 * e * g, .0260 * e * g, k=.0, chata=(B[:, 1], 1.35)); c.cap(Bo(.003, .016, .074), Bo(.009, .014, .160), .0440 * e * g, .0280 * e * g, k=.012, chata=(B[:, 1], 2.6)); c.tubo([Bo(.006 + .0430 * g * math.sin(a), .030 + .0330 * g * math.cos(a), .108) for a in np.linspace(-1.8, 1.8, 11)], .0072 * e, k=.004, tag=1)
def malla_tronco(c, g=1.0, falda=.80):
    """Lo de abajo: la malla del tronco, el ruedo que asoma y las calzas."""
    w, m, e = c.w, c.m, c.e * g; R = c.giro_w('pelvis')
    c.cap(w('pelvis', (0, .98, -.010)), w('spine_02', (0, 1.18, -.010)), .1450 * e, .1400 * e, k=.04); c.cap(w('spine_02', (0, 1.18, -.010)), w('spine_03', (0, 1.42, -.016)), .1400 * e, .1420 * e, k=.04); c.cap(w('spine_03', (0, 1.42, -.02)), w('spine_03', (0, 1.462, -.02)), .0820 * e, .0700 * e, k=.04); c.cap(w('pelvis', (0, .95, -.010)), w('pelvis', (0, falda + .05, -.010)), .1560 * e, .1660 * e, k=.05, chata=(R[:, 2], 1.12))
    for s in (1, -1): c.huevo(w('clavicle', (.165, 1.452, -.040), s), N_(.085, .062, .080) * e, c.giro_w('clavicle', s), k=.04); c.cap(m('thigh', (.004, .02, 0), s), m('thigh', (0, 1, 0), s), .0920 * e, .0660 * e, k=.05); c.cap(m('calf', (0, 0, 0), s), m('calf', (0, .30, -.004), s), .0620 * e, .0600 * e, k=.04); c.cap(m('calf', (0, .30, -.004), s), m('calf', (0, 1, 0), s), .0600 * e, .0440 * e, k=.03)
def malla_brazo(c, s, g=1.0): m, w, e = c.m, c.w, c.e * g; c.huevo(w('clavicle', (.178, 1.462, -.044), s), N_(.076, .066, .074) * e, c.giro_w('clavicle', s), k=.04); c.cap(m('upperarm', (0, 0, 0), s), m('upperarm', (0, 1, 0), s), .0660 * e, .0560 * e, k=.03); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, 1, 0), s), .0560 * e, .0400 * e, k=.03)

# ---------------------------------------------------------------- la pintura
def pinta_acero(V, N, T, tg, s0, verdin=.80, oxido=.70, barro=None, tono=None, claro=0.0):
    """Acero viejo: el canto pelado, lo hondo con óxido, el verdín que chorrea desde lo que mira arriba. `tono`: la chapa va pintada de ese color y pelada."""
    tg = np.asarray(tg); cv = C.hondo(V, N, T, 4); n1, n2 = rn(V, 7, s0, 3), rn(V, 26, s0 + 1, 2); ch = rn(V, (46, 4.5, 46), s0 + 2, 3); K = mez(ACERO * (.86 + .10 * claro), ACERO * 1.45, sm(-.25, .45, n1 + .3 * n2) * .7 + claro * .3); met = np.full(len(V), .64); asp = np.full(len(V), .46)
    if tono is not None: pe = sm(.16, .34, n2 * .7 + .55 * n1 + 1.1 * (cv - .5)); K = mez(tono * (1 + .22 * n1)[:, None], K, pe); met = met * pe; asp = mez(np.full((len(V), 1), .72), np.full((len(V), 1), .44), pe)[:, 0]
    her = sm(.02, .46, n2 * .55 + .40 * n1 - 1.5 * (cv - .5)) * oxido; K = mez(K, mez(OXIDO, OXIDO_C, sm(-.2, .4, ch)), her); ver = sm(.09, .40, ch * .75 + .24 * N[:, 1] + .40 * rn(V, 5, s0 + 3, 2) - .35 * (cv - .5)) * verdin; K = mez(K, mez(VERDIN, VERDIN_C, sm(-.1, .5, n2 + ch * .5)), ver)
    K = mez(K, ACERO_H, sm(.47, .30, cv) * .85); canto = sm(.57, .78, cv) * (1 - .6 * ver); K = mez(K, ACERO_C, canto * .85); met = met * (1 - .85 * ver) * (1 - .7 * her); asp = asp + .36 * ver + .28 * her - .10 * canto
    k = tg == 1; K = np.where(k[:, None], mez(K * 1.10, ACERO_C * .92, .42 * (1 - ver)), K)
    k = tg == 2; q = mez(mez(LATON, LATON_C, sm(.50, .74, cv) * .9 + .12), VERDIN_C * .9, sm(.0, .5, ch + .3 * n2) * .55 * verdin); K = np.where(k[:, None], mez(q, LATON_H, sm(.46, .30, cv) * .8), K); asp = np.where(k, .42 + .3 * ver, asp); met = np.where(k, .85 * (1 - .6 * ver), met)
    k = tg == 5; K = np.where(k[:, None], mez(mez(CUERO, CUERO_C, sm(.5, .72, cv)), CUERO_H, sm(.46, .30, cv)), K); met = np.where(k, 0, met); asp = np.where(k, .74, asp); K = np.where((tg == 4)[:, None], ACERO_H * .55, K); K = np.where((tg == 7)[:, None], c3(.012, .013, .016), K); met = np.where(np.isin(tg, (4, 7)), 0, met); asp = np.where(np.isin(tg, (4, 7)), .95, asp)
    if barro: y0, y1 = barro; b = sm(.35, .75, sm(y0, y1, V[:, 1]) + .55 * n1) * .9; K = mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, n2)), b); met, asp = met * (1 - b), asp + (.9 - asp) * b
    return np.clip(K, 0, 1), np.stack([np.clip(asp, .2, 1), met, 0 * met, 0 * met], 1)
def pinta_malla(V, N, T, s0, sucio=.5):
    """Malla de anillos: hileras de puntos claros sobre lo oscuro."""
    cv = C.hondo(V, N, T, 4); n1 = rn(V, 8, s0, 3); a = np.arctan2(V[:, 0], V[:, 2]); hil = np.sin(V[:, 1] * 2 * math.pi / .026) * np.sin((V[:, 0] + V[:, 2]) * 2 * math.pi / .024 + (np.floor(V[:, 1] / .026) % 2) * math.pi); K = mez(MALLA * .8, MALLA_C, sm(.0, .9, hil) * .55 + sm(.52, .72, cv) * .3); K = mez(K, OXIDO, sm(.05, .5, n1) * .55 * sucio); K = mez(K, MALLA_H, sm(.47, .30, cv) * .85); return np.clip(K, 0, 1), np.tile([.55, .55, 0, 0], (len(V), 1))
def pinta_cera(V, N, T, s0): cv = C.hondo(V, N, T, 3); n = rn(V, 18, s0, 3); K = mez(CERA, CERA_S, sm(-.1, .5, n) * .55); K = mez(K, CERA_S * .62, sm(.47, .30, cv) * .8); return np.clip(mez(K, CERA * 1.12, sm(.56, .76, cv) * .5), 0, 1), np.tile([.38, 0, .35, 0], (len(V), 1))

# ---------------------------------------------------------------- el tabardo y el sello
def filas_tabardo(c, detras=False, ancho=1.0, largo=.50, g=1.0):
    """Los puntos por donde pasa cada paño del tabardo, del cuello al ruedo (filas x 5)."""
    z = -1 if detras else 1; F = []
    for b, y, x, d, comba in (('spine_03', 1.492, .118, .100, .030), ('spine_03', 1.390, .176, .182, .050), ('spine_02', 1.230, .172, .186, .055), ('pelvis', 1.085, .172, .186, .060), ('pelvis', .985, .186, .200, .050), ('pelvis', .800, .202, .222, .040), ('pelvis', largo, .218, .250, .035)): F.append([c.w(b, (q * x * ancho * g, y, z * (d * g - comba * q * q) - (.030 if detras and b == 'spine_03' else 0))) for q in (-1, -.5, 0, .5, 1)])
    return F
def sello_en(G, x0, y0, ancho, alto, radio=.090, grueso=.0125, alza=.0045):
    """El sello de la abadía (la brasa en un aro) recortado de un paño: G es la grilla (n x m x k: lugar, u, v...) con u y v en los últimos dos. (x0, y0) en metros desde el medio de arriba; ancho y alto: lo que mide el paño."""
    n, m, k = G.shape; g = C.afina(G, 3); a, b, _ = g.shape; T = C.caras(a, b)[1]; P = g.reshape(-1, k); X, Y = (P[:, -2] - .5) * ancho - x0, y0 - P[:, -1] * alto; r = np.hypot(X, Y); aro = grueso - np.abs(r - radio); y_ = Y / radio; an = np.where(y_ < -.05, .42 * np.sqrt(np.maximum(0, 1 - ((y_ + .05) / .52) ** 2)), .42 * np.clip(1 - (y_ + .05) / .78, 0, 1) ** 1.25); brasa = (an - np.abs(X / radio - .10 * np.clip(y_, 0, 1))) * radio; return P, T, np.maximum(aro, brasa)

# ---------------------------------------------------------------- las cosas
def escudo_curvo(alto=1.06, ancho=.56, comba=.085, punta=True, grueso=.024, n=13):
    """Un escudo alto y combado (en su propio sentido: Y arriba, Z hacia afuera). Da V, T, y para cada punto si es el frente."""
    A = []; ys = np.linspace(-.5, .5, n) * alto; q = np.linspace(-1, 1, 7)
    for y in ys:
        t = (y / alto + .5); w = ancho / 2 * (min(1, (t / .62)) ** .62 if punta else 1) * (1 - .10 * max(0, (t - .86) / .14) ** 2); w = max(w, .012); x = q * w; z = -comba * (x / (ancho / 2)) ** 2 - .02 * (2 * t - 1) ** 2; A.append(np.concatenate([np.stack([x, np.full(7, y), z + grueso / 2], 1), np.stack([x[::-1], np.full(7, y), z[::-1] - grueso / 2], 1)]))
    V, T = C.loft(A); return V, T, np.tile([1] * 7 + [0] * 7, n), lambda x, y: -comba * (x / (ancho / 2)) ** 2 - .02 * (2 * (y / alto)) ** 2 + grueso / 2
def cera_en(k, campo, focos, dado=4, velas=True, e=1.0):
    """Cera de altar derramada: el charco, los chorros que bajan pegados a lo que haya y los cabos de vela. focos: [(lugar, radio, cuántos chorros, largo, [(corrimiento x, z, alto)])]. Da dónde va cada llama."""
    r = np.random.default_rng(dado); L = []
    for p, ra, n, la, cab in focos:
        p = C.pega(N_(*p)[None], campo, .006)[0]; nn = campo(p[None])[1][0]; k.huevo(p, N_(ra, ra * .42, ra) * e, C.u_rot(u_(nn + [0, .8, 0]), 0.0), k=.016)
        for i in range(n):
            a = 2 * math.pi * (i + .5 * r.random()) / n; q = p + N_(math.cos(a), .02, math.sin(a)) * ra * .75; P = [p, q]; l = la * (.45 + .75 * r.random()); paso = .030
            for j in range(int(l / paso)): q = C.pega((q + N_(math.cos(a) * .012, -paso, math.sin(a) * .012))[None], campo, .007)[0]; P.append(q)
            P = np.array(P); w = np.interp(np.linspace(0, 1, len(P)), [0, .2, .85, 1], [ra * .30, .0125, .0095, .0140]); k.tubo(list(P), list(w * e), k=.012)
        for x, z, h in cab if velas else ():
            b = p + N_(x, 0, z); k.cap(b, b + N_(.004, h, 0), .0230 * e, .0205 * e, k=.010); k.caja(b + N_(.004, h + .030, 0), N_(.04, .0150, .04) * e, k=.004, op=QUITA); [k.cap(b + N_(math.cos(a_) * .020, h * .9, math.sin(a_) * .020), b + N_(math.cos(a_) * .024, h * (.3 + .4 * r.random()), math.sin(a_) * .024), .0085 * e, .0060 * e, k=.010) for a_ in r.random(4) * 6.28]; L.append(b + N_(.004, h + .012, 0))
    return L
def llamas(L, e=1.0):
    """Las llamas de las velas, en una sola malla que alumbra."""
    O = [];
    for p in L: V, T = C.loft([[p + N_(math.cos(a) * r_, y, math.sin(a) * r_) * e for a in np.linspace(0, 2 * math.pi, 7)[:-1]] for y, r_ in ((-.010, .005), (.004, .0140), (.026, .0160), (.054, .0085), (.080, .0010))]); O.append((V, C.normales_de(V, T), T))
    V, N, T = junta(O); y = np.concatenate([(o[0][:, 1] - o[0][:, 1].min()) for o in O]); return V, N, T, mez(c3(1.0, .60, .20), c3(1.0, .90, .62), sm(.052, .012, y))
