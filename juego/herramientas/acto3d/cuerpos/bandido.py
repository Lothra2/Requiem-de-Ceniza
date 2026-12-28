"""El salteador del páramo (bandido): vivo, rápido y desconfiado. Capucha en punta y capa corta de lana carbón, remendada y con el ruedo embarrado, el pañuelo óxido hasta la nariz, jubón de cuero vino con correas y bolsas, y terciada la estola que
le robó a un monje (hueso con cruces rojas). Botas embarradas, el cáliz robado colgado del cinto y la hoja curva.

    $PY bandido.py carne | tela | armar | exportar [clip,clip] | retrato [variante] [clip:segundo] [rumbo] [salida]

Grupos: 1 antorcha, 2 escudo de tablas, 3 los dos cuchillos, 4 la hoja curva, 5 cuerpo del jubón, 6 cuerpo del flaco, 7 la capa."""
import sys, math, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, sm, mez, rn, cel, Masa, ondas, campo_de, cae, tira, junta, camino, u_rot, tapa, mirar, crudo
D = f'{C.TMP}/bandido'; C.os.makedirs(D, exist_ok=True)
ESC = 0.965; KC = 1.20; KM = 1.34                                                                      # talla del cuerpo, de la cabeza y de las manos
SALE = C.os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/bandido.c3d'
c3 = lambda *a: np.array(a, float)

# ---------------------------------------------------------------- el esqueleto y la guardia en que se esculpe: el hombro izquierdo adelante, las rodillas listas, la hoja afuera
def punto_mano(y, z): y = u_(y); z = u_(np.array(z, float) - y * (np.array(z, float) @ y)); return cu.qnor(cu.qdem(np.stack([np.cross(y, z), y, z], 1)))      # la mano: hacia dónde van los nudillos y hacia dónde el pulgar
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.0, lowerarm_l=1.0, upperarm_r=1.0, lowerarm_r=1.0)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    q = g('pelvis', cu.Y_, -26); q = g('pelvis', cu.X_, 7)
    for b, x, z, y in (('spine_01', 5, 1, 2), ('spine_02', 6, 2, 3), ('spine_03', 6, 1, 4), ('neck_01', 8, 0, 6), ('Head', -17, -3, 13), ('clavicle_l', 0, -5, -4), ('clavicle_r', 0, 2, 5)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = A('upperarm_r', (-0.62, -0.74, -0.20)); q = A('lowerarm_r', (-0.36, -0.12, 0.92), 40); q = cu.orienta(e, q, 'hand_r', cu.empuna((-0.60, 0.64, 0.48), (-0.62, -0.74, 0.21)))
    q = A('upperarm_l', (0.52, -0.72, 0.46)); q = A('lowerarm_l', (0.02, 0.34, 0.94), 8); q = A('hand_l', (-0.02, 0.36, 0.93))
    q = cu.orienta(e, q, 'hand_l', punto_mano((0.02, 0.10, 0.99), (-0.10, 0.96, 0.10)))                  # el puño izquierdo con el pulgar arriba: la antorcha, el escudo
    e.q = q; alto = 0.104 * ESC; r = np.array([0, -0.085, -0.015])
    for s, x, z, yaw, polo in (('l', 0.110, 0.175, 6, (0.18, 0, 1)), ('r', -0.175, -0.235, -58, (-0.62, 0, 0.8))):
        q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), np.array([x, alto, z]), polo, raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base

# ---------------------------------------------------------------- la cabeza: la capucha en punta, la cara al fondo y el pañuelo
KA = 0.90                                                                                              # la cara, metida adentro de la capucha
def marco_cabeza(c, k=1.0): R = c.giro_w('Head'); o = c.w('Head', (0, 1.700, 0.012)) + (R @ np.array([0, -.006, -.010]) * KC * c.e if k < 1 else 0); return (lambda p, s=1: o + (np.array(p, float) * np.array([s, 1, 1]) * KC * k * c.e) @ R.T), R
def cara(c):
    """Lo que asoma entre el pañuelo y la capucha: ceño, ojos y el puente de la nariz."""
    h, R = marco_cabeza(c, KA); e = KC * KA * c.e; H = lambda p, r, s=1, **k: c.huevo(h(p, s), np.array(r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.array(r) * e, **k)
    H((0, .026, -.010), (.0740, .0880, .0880), k=.03); H((0, .034, .038), (.0600, .0480, .0460), k=.04); H((0, -.030, .024), (.0560, .0520, .0580), k=.04)
    for s in (1, -1):
        T(((.0060, .0100, .0850), (.0210, .0125, .0860), (.0420, .0170, .0760), (.0600, .0110, .0480)), (.0088, .0108, .0100, .0060), s, k=.022)                                      # el ceño, bajo y junto
        T(((.0260, -.0260, .0740), (.0480, -.0220, .0650), (.0670, -.0110, .0340)), (.0110, .0130, .0100), s, k=.024)
        H((.0320, -.0050, .0880), (.0215, .0150, .0220), s, k=.008, op=QUITA, tag=9); H((.0320, -.0045, .0655), (.0150, .0150, .0150), s, k=.0, tag=3)
        T(((.0160, .0030, .0800), (.0320, .0085, .0810), (.0480, .0020, .0735)), (.0028, .0034, .0028), s, k=.004, tag=2)                                                            # el párpado
    T(((0, .0120, .0820), (0, -.0120, .0960), (0, -.0300, .1080)), (.0080, .0085, .0110), k=.014)
    c.cap(h((0, -.050, -.020)), c.w('neck_01', (0, 1.560, -0.020)), .050 * e, .056 * c.e, k=.04); return h
def panuelo(c):
    """El pañuelo óxido: tenso sobre la nariz, con sus pliegues, y la punta que cae al pecho."""
    h, R = marco_cabeza(c, KA); e = KC * KA * c.e; H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), np.array(r) * e, R if G is None else R @ G, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.array(r) * e, **k)
    H((0, -.050, .030), (.0670, .0480, .0640), k=.02); H((0, -.0440, .0560), (.0440, .0340, .0420), k=.030); H((0, -.0860, .0360), (.0500, .0300, .0500), k=.030); T(((0, -.0200, .0880), (0, -.0400, .0990)), (.0125, .0150), k=.022)
    for s in (1, -1):
        T(((.0680, -.0200, .0150), (.0520, -.0270, .0600), (.0200, -.0290, .0890)), (.0060, .0055, .0045), s, k=.010); T(((.0700, -.0400, .0050), (.0560, -.0620, .0500), (.0220, -.0700, .0820)), (.0060, .0065, .0050), s, k=.012); T(((.0640, -.0600, .0050), (.0500, -.0880, .0380), (.0180, -.1000, .0680)), (.0060, .0070, .0050), s, k=.012)
    G = f.rot((1, 0, 0), math.radians(6)); H((.002, -.1180, .0640), (.0520, .0480, .0100), G=G, k=.016); c.cap(h((.004, -.1300, .0660)), h((.012, -.2050, .0640)), .0300 * e, .0050 * e, k=.014, chata=(R @ np.array([0, .10, 1.0]), 2.6)); T(((.004, -.0950, .0760), (.008, -.1500, .0760), (.012, -.1950, .0690)), (.0050, .0050, .0030), k=.010)
    H((0, .014, -.020), (.0780, .0700, .0760), k=.004, op=QUITA)
def capucha(c):
    """La capucha: la punta vencida hacia atrás, el borde enrollado que le deja la cara en sombra y la gorguera de pliegues sobre los hombros."""
    h, R = marco_cabeza(c); e = KC * c.e; w = c.w; H = lambda p, r, s=1, **k: c.huevo(h(p, s), np.array(r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.array(r) * e, **k); R3 = c.giro_w('spine_03')
    H((0, .018, -.004), (.0930, .0980, .1040), k=.03); H((0, .046, .048), (.0800, .0640, .0720), k=.045); T(((0, .088, .040), (0, .096, -.020), (0, .076, -.080)), (.0200, .0230, .0250), k=.05)
    T(((0, .046, -.070), (0, .058, -.128), (.004, .036, -.176), (.010, -.002, -.202), (.014, -.040, -.208)), (.0700, .0470, .0300, .0180, .0070), k=.045)                                        # la punta, vencida
    c.cap(h((0, -.010, -.046)), w('spine_03', (0, 1.530, -.076)), .0900 * e, .1180 * c.e, k=.06); c.cap(h((0, -.030, -.026)), w('neck_01', (0, 1.560, -.046)), .0860 * e, .0900 * c.e, k=.05)
    c.cap(w('spine_03', (0, 1.555, -.050)), w('spine_03', (0, 1.480, -.040)), .100 * c.e, .150 * c.e, k=.05); c.huevo(w('spine_03', (0, 1.452, -.034)), np.array((.226, .066, .164)) * c.e, R3, k=.05)                                   # la gorguera sobre los hombros
    for s in (1, -1): c.huevo(w('clavicle', (.150, 1.462, -.036), s), np.array((.090, .062, .090)) * c.e, c.giro_w('clavicle', s), k=.045)
    for i, (y, z, a, r, k) in enumerate(((1.545, .066, .100, .0170, 1.7), (1.512, .096, .126, .0190, 1.5), (1.474, .118, .158, .0180, 1.25))):                                      # los pliegues del cuello: caen en U por delante
        c.tubo([w('spine_03', (a * math.sin(t) * (1 + .06 * math.sin(3 * t + i)), y + .045 * (1 - math.cos(t)) ** 1.2 * .8 + .008 * math.sin(3 * t + i * 2), -.045 + (z + .045) * math.cos(t))) for t in np.linspace(-k, k, 13)], np.array([.35, .7] + [1] * 9 + [.7, .35]) * r * c.e, k=.022)
    H((0, -.012, .130), (.0600, .0860, .0920), k=.012, op=QUITA, tag=4); H((0, .002, .016), (.0790, .0850, .0920), k=.012, op=QUITA, tag=4); c.cap(h((0, -.040, .014)), w('spine_03', (0, 1.50, -.006)), .0640 * e, .0640 * c.e, k=.010, op=QUITA, tag=4)
    t = np.linspace(0, 2 * math.pi, 25); c.tubo([h((.0650 * math.sin(a), -.010 + (.086 if math.cos(a) > 0 else .086) * math.cos(a), .0930 + .026 * math.cos(a) - .026 * abs(math.sin(a)) ** 1.4)) for a in t], .0105 * e, k=.010, tag=1)

# ---------------------------------------------------------------- el cuerpo del jubón
PUNO = ((5, 66, 92, 58), (1, 70, 94, 58), (-3, 74, 94, 56), (-7, 78, 92, 54), (0, 0, 0)); PULGAR_P = ((34, 36), (4, 44), (-46, 26))
def piernas(c, g=1.0):
    """Calzas de lana metidas en la bota y la bota vuelta, con su suela y su taco."""
    m, e = c.m, c.e
    for s in (1, -1):
        R, A = c.giro_m('thigh', s), c.giro_m('calf', s)
        c.huevo(m('thigh', (.018, .02, -.004), s), np.array([.072, .092, .078]) * e * g, R, k=.05, tag=8); c.cap(m('thigh', (.004, .04, 0), s), m('thigh', (0, 1, .002), s), .0750 * e * g, .0530 * e * g, k=.04, tag=8); c.huevo(m('thigh', (.008, .36, .012), s), np.array([.066, .16, .062]) * e * g, R, k=.05, tag=8)
        c.huevo(m('calf', (0, .02, .008), s), np.array([.0560, .0600, .0570]) * e * g, A, k=.04, tag=8); c.huevo(m('calf', (.004, .19, -.006), s), np.array([.0640, .0600, .0640]) * e * g, A, k=.035, tag=8)                          # la rodilla y la bolsa que hace la calza sobre la bota
        c.cap(m('calf', (0, .33, -.006), s), m('calf', (0, .45, -.006), s), .0730 * e, .0600 * e, k=.004, tag=2); c.cap(m('calf', (0, .42, -.006), s), m('calf', (0, .94, -.004), s), .0550 * e, .0410 * e, k=.008, tag=2); c.huevo(m('calf', (0, .56, -.020), s), np.array([.0490, .085, .0490]) * e, A, k=.03, tag=2)
        c.tubo([m('calf', (.0660 * math.cos(t), .325 + .02 * math.sin(2 * t), -.006 + .0660 * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 15)], .0100 * e, k=.006, tag=2)                                                  # la vuelta
        B = c.giro_w('foot', s); W = lambda x, y, z: c.w('foot', (.089 + x, y, z), s); Bo = lambda x, y, z: c.w('ball', (.089 + x, y, z), s)
        c.huevo(W(0, .050, -.060), np.array([.0350, .0430, .0390]) * e, B, k=.02, tag=2); c.cap(W(0, .090, -.034), W(.003, .050, .056), .0400 * e, .0310 * e, k=.03, tag=2); c.cap(W(.002, .042, .036), Bo(.006, .034, .108), .0350 * e, .0290 * e, k=.02, tag=2); c.huevo(Bo(.007, .031, .122), np.array([.0360, .0240, .0440]) * e, B, k=.02, tag=2)
        c.cap(W(0, .010, -.068), W(0, .010, -.040), .0360 * e, .0360 * e, k=.003, tag=6, chata=(B @ np.array([0, 1.0, 0]), 2.4)); c.cap(W(.002, .013, .020), Bo(.007, .011, .126), .0330 * e, .0390 * e, k=.003, tag=6, chata=(B @ np.array([0, 1.0, 0]), 3.6)); c.cap(W(0, .012, -.03), W(.002, .014, .03), .0290 * e, .0310 * e, k=.006, tag=6, chata=(B @ np.array([0, 1.0, 0]), 3.2))
        for y in (.72, .84): c.tubo([m('calf', (.0470 * math.cos(t), y + .012 * math.sin(t), -.005 + .0480 * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 13)], .0058 * e, k=.004, tag=7)                               # las correas del tobillo
def jubon(c, g=1.0):
    """El jubón de cuero acolchado: pecho, talle ceñido, los hombros con su vuelta y la camisa que sale en las mangas."""
    w, m, e = c.w, c.m, c.e; n = np.array; F = lambda b: (c.giro_w(b) @ n([0, 0, 1.0]), 1.40)
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .925, .150), ('spine_01', 1.075, .140), -.012), (('spine_01', 1.075, .140), ('spine_02', 1.200, .150), -.010), (('spine_02', 1.200, .150), ('spine_03', 1.360, .176), -.010), (('spine_03', 1.360, .176), ('spine_03', 1.440, .158), -.022)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e * g, r1 * e * g, k=.045, chata=F(b0))
    c.huevo(w('pelvis', (0, .900, -.010)), n([.120, .070, .095]) * e, c.giro_w('pelvis'), k=.05, tag=8)
    for s in (1, -1):
        c.huevo(w('spine_03', (.078, 1.372, .058), s), n([.078, .070, .056]) * e, c.giro_w('spine_03'), k=.05); c.huevo(w('clavicle', (.150, 1.455, -.034), s), n([.070, .052, .066]) * e, c.giro_w('clavicle', s), k=.045); c.huevo(w('pelvis', (.070, .940, -.070), s), n([.078, .080, .062]) * e, c.giro_w('pelvis'), k=.05)
        R, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s)
        c.huevo(m('upperarm', (.006, .03, 0), s), n([.068, .076, .068]) * e * g, R, k=.035); c.tubo([m('upperarm', (.0610 * math.cos(t), .23 + .03 * math.sin(t), .0610 * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 13)], .0100 * e, k=.010)         # la vuelta del hombro
        c.cap(m('upperarm', (0, .16, 0), s), m('upperarm', (0, 1, 0), s), .0560 * e * g, .0480 * e * g, k=.012, tag=1); c.huevo(m('upperarm', (.004, .70, -.006), s), n([.0580, .090, .0580]) * e * g, R, k=.03, tag=1); c.huevo(m('lowerarm', (.002, .02, -.008), s), n([.0540, .064, .0540]) * e * g, A, k=.03, tag=1); c.cap(m('lowerarm', (0, .02, 0), s), m('lowerarm', (0, .32, 0), s), .0480 * e * g, .0470 * e * g, k=.02, tag=1); c.huevo(m('lowerarm', (0, .26, 0), s), n([.0540, .040, .0540]) * e * g, A, k=.02, tag=1)
        c.cap(m('lowerarm', (0, .36, 0), s), m('lowerarm', (0, .92, 0), s), .0480 * e, .0390 * e, k=.004, tag=2)                                                                                 # el brazal
        for y, r in ((.37, .0500), (.62, .0450), (.90, .0405)): c.tubo([m('lowerarm', (r * math.cos(t), y, r * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 13)], .0060 * e, k=.003, tag=7)
def tramos_tela(c, cual='jubon'):
    """Dónde se arruga lo que lleva puesto (mangas, calzas, cuero del talle)."""
    m, L = c.m, []
    for s in (1, -1):
        if cual == 'jubon': L += [(m('upperarm', (0, .26, 0), s), m('upperarm', (0, 1, 0), s), .060, .0060, .030, .9), (m('lowerarm', (0, -.05, 0), s), m('lowerarm', (0, .34, 0), s), .058, .0060, .024, .7)]
        L += [(m('thigh', (0, .10, 0), s), m('thigh', (0, .95, 0), s), .080, .0050, .050, 1.0), (m('calf', (0, -.12, 0), s), m('calf', (0, .30, 0), s), .072, .0070, .028, .8), (m('calf', (0, .60, 0), s), m('calf', (0, 1.0, 0), s), .052, .0035, .022, .6)]
    if cual == 'jubon': L.append((c.w('pelvis', (0, .90, -.01)), c.w('spine_02', (0, 1.24, -.01)), .175, .0050, .042, .35))
    return L
def flaco(c):
    """El de los dos cuchillos: hambre pura, los brazos al aire con vendas y un chaleco abierto en hilachas."""
    C.tronco_seco(c, 1.04, 1.10, 7, k=1.2); n_ = c.giro_w('pelvis') @ np.array([0, 0, 1.0]); c.cap(c.w('pelvis', (0, .930, -.012)), c.w('spine_01', (0, 1.050, -.012)), .148 * c.e, .138 * c.e, k=.012, chata=(n_, 1.40), tag=8)
    for s in (1, -1): C.brazo_seco(c, s, 1.42, 1.40)
    m, e = c.m, c.e
    for s in (1, -1):
        for i in range(6): y = .40 + .09 * i; r = (.0440 - .0016 * i); c.tubo([m('lowerarm', (r * math.cos(t), y + .045 * (t / 6.3) - .010, r * math.sin(t)), s) for t in np.linspace(0, 6.3, 12)], .0088 * e, k=.004, tag=1)
def manos(c):
    for s in (1, -1): C.mano(c, s, PUNO, KM, .4, una=0, gordo=1.06, pulgar=PULGAR_P)
def cuerpo(cual='jubon'):
    esq, base = esqueleto(); c = C.Carne(esq, base, ESC); piernas(c)
    if cual == 'jubon': jubon(c)
    else: flaco(c)
    return c

# ---------------------------------------------------------------- la capa corta (un hombro tapado, el otro libre para la hoja) y los faldones del jubón
PISO = (np.array([[-3, 0, -3], [-3, 0, 3], [3, 0, 3], [3, 0, -3.0]]), np.array([[0, 1, 2], [0, 2, 3]]))
def filas_capa(c):
    S = lambda x, y, z: c.w('spine_03', (x, y, z)); K = lambda x, y, z, s: c.w('clavicle', (x, y, z), s); B = lambda q: c.m('upperarm', q, 1); W = lambda x, y, z: c.w('spine_02', (x, y, z)); L = lambda *a: np.array(a, float)
    return [[S(.060, 1.462, .090), K(.120, 1.510, .010, 1), S(.085, 1.505, -.100), S(0, 1.505, -.125), S(-.085, 1.505, -.100), K(.120, 1.510, .000, -1), S(-.065, 1.468, .088)],
        [S(.100, 1.370, .160), B((.086, .10, .030)), S(.125, 1.380, -.160), S(0, 1.360, -.170), S(-.125, 1.380, -.160), K(.235, 1.440, -.060, -1), K(.215, 1.490, .040, -1)],
        [B((.060, .56, .085)), B((.102, .62, -.010)), W(.160, 1.22, -.180), W(0, 1.20, -.195), W(-.155, 1.22, -.190), S(-.235, 1.300, -.160), S(-.275, 1.360, -.085)],
        [L(.375, 1.00, .215), L(.400, .95, .08), L(.25, .93, -.14), L(.04, .93, -.24), L(-.17, .97, -.26), L(-.29, 1.02, -.22), L(-.335, 1.07, -.140)],
        [L(.410, .79, .160), L(.440, .73, -.03), L(.29, .67, -.29), L(.05, .65, -.42), L(-.20, .69, -.44), L(-.345, .79, -.38), L(-.400, .87, -.290)]]
def tela(cuadros=42):
    """La capa y los faldones caen sobre el cuerpo ya esculpido, con el viento de frente."""
    esq, base = esqueleto(); c = cuerpo('jubon'); cc = cuerpo('jubon'); capucha(cc); manos(cc); V, N, T, _ = cc.malla(.008, 16000); campo = lambda P: C._puntos(P, .004, *cc.tabla())[:2]; cj = campo_de(c); q = {}
    nu, nv = 52, 44; P, fu, fv = C.lamina(filas_capa(c), nu, nv); A = P.reshape(-1, 3); Q, T1 = C.caras(nu, nv); u, v = (x.ravel() for x in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')); M = f.normales_malla(A, T1); M = M * np.sign(np.median(campo(A + M * .01)[0] - campo(A - M * .01)[0]))
    A = A + M * ((.004 + .026 * sm(.10, .9, v)) * np.sin(u * 2 * math.pi * 5.2 + 1.2 * np.sin(v * 3 + 1) + 1.4 * rn(np.stack([u * 1.6, v * 1.5, u * 0], 1), 1, 3)))[:, None]; A = C.aparta(A, campo, .012); fijo = np.where(v < 1.6 / (nv - 1), 1.0, 0); q['capa'] = dict(V=A, quads=Q, fijo=fijo, masa=.34, doblez=1.6, tension=20, corte=7, dist=.008, aire=1.3)
    n = 96; m = 26; P0, d0, t = C.cerco(c, cj, 'pelvis', 1.050, n, off=.010); P1 = np.array([c.w('pelvis', (math.sin(a) * .232, .665 + .02 * math.cos(2 * a), math.cos(a) * .212 - .020)) for a in t]); w = np.linspace(0, 1, m); G = P0[:, None] * (1 - w[None, :, None]) + P1[:, None] * w[None, :, None]; G = G + d0[:, None] * (.018 * np.sin(np.pi * w))[None, :, None]; B = G.reshape(-1, 3); Q2, _ = C.caras(n, m, cerrada=True); B = C.aparta(B, campo, .012); tt, ww = (x.ravel() for x in np.meshgrid(t, w, indexing='ij'))
    q['faldon'] = dict(V=B, quads=Q2, fijo=np.where(ww < .5 / (m - 1), 1.0, 0), masa=.55, doblez=9.0, tension=26, corte=12, dist=.008, aire=1.4)
    W = C.suelta(q, [(V, T), PISO], cuadros, [((.10, .05, -1), 2.6, .5)]); np.savez(f'{D}/tela.npz', capa=C.aparta(W['capa'], campo, .009), cu=u, cv=v, cn=(nu, nv), falda=C.aparta(W['faldon'], campo, .009), ft=tt, fw=ww, fn=(n, m))

# ---------------------------------------------------------------- las armas: se piensan paradas (Y hacia la punta, Z hacia el filo) y se ponen en el puño
def puno(c, s, tumba=16):
    """El lugar del mango en la mano cerrada: origen y ejes (de canto, hacia la punta, hacia el filo)."""
    i = c.esq.i['hand_l' if s > 0 else 'hand_r']; T, R = c.T[i], qmat(c.Q[i]) * np.array([s, 1, 1]); a = math.radians(tumba); y = u_(R[:, 2] * math.cos(a) + R[:, 1] * math.sin(a)); z = u_(R[:, 1] * math.cos(a) - R[:, 2] * math.sin(a)); return T + R @ (np.array([.0285, .0740, .000]) * KM * c.e), np.stack([np.cross(y, z), y, z], 1)
def pon(V, N, o, R): return V @ R.T + o, N @ R.T
def hoja_curva(largo=.60, ancho=1.0, dado=5, curva_=.085):
    """La hoja: angosta en el recazo, panzona cerca de la punta, mellada. Da V, T, color, materia (con los cantos vivos)."""
    r = np.random.default_rng(dado); A, col, mat = [], [], []; t = np.concatenate([np.linspace(0, .86, 13), [.93, 1.0]])
    for i, q in enumerate(t):
        z0 = -curva_ * q ** 1.8; lomo = z0 - .016 * ancho; filo = z0 + ancho * (.021 + .020 * math.sin(math.pi * min(1, q * .72)) ** 2) - (r.random() * .0045 if 0 < i < 12 else 0) - (.007 if i in (5, 9) else 0); g = .0046 * (1 - .45 * q)
        if q > .86: k = (q - .86) / .14; lomo, filo = lomo + (filo - lomo) * .62 * k, filo + (lomo - filo) * .30 * k; g *= 1 - .7 * k
        m = lomo + (filo - lomo) * .60; y = .070 + largo * q; A.append([(g * .8, y, lomo), (g * 1.25, y, m), (0, y, filo), (-g * 1.25, y, m), (-g * .8, y, lomo)])
    V, T = C.loft(A); n = len(t); f_ = np.tile([0, 1, 2, 1, 0], n); u = np.repeat(t, 5); her = sm(.1, .6, rn(V, 26, 7, 2)) * (1 - .6 * u); co = np.array([ACERO * .62, ACERO * .92, ACERO_C])[f_]; co = mez(co, OXIDO_H * .9, her * .55 * (f_ < 2)); co = mez(co, SANGRE_S, sm(.2, .7, rn(V, 17, 9, 2) + .25 * u) * .55); return [(V, T, co, np.stack([.30 + .30 * her, np.full(len(V), .85) - .5 * her, 0 * her, 0 * her], 1), 40)]
def mango(l0=-.066, l1=.062, r=.0138, pomo=.0185, guarda=.050, met=None):
    met = LATON if met is None else met; O = []; y = np.linspace(l0, l1, 9); V, N, T, uv = C.tubo_malla(np.stack([0 * y, y, 0 * y], 1), r * (1 + .10 * np.cos(np.arange(9) * 2.6)), 7); O.append((V, T, mez(CUERO_H, CUERO, .5 + .5 * np.sin(uv[:, 0] * 330)), (.75, 0, 0, 0), 60))
    k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.huevo((0, l0 - .012, 0), (pomo, pomo * .9, pomo), k=.004); V, N, T, _ = k.malla(.0035); V, T, _, _ = C.reduce(V, T, 40); O.append((V, T, met, (.40, .8, 0, 0), 50))
    if guarda: P = C.curva([(0, l1 + .012, -guarda), (0, l1 + .001, -guarda * .5), (0, l1, 0), (0, l1 + .001, guarda * .6), (0, l1 + .016, guarda * 1.08)], 9); V, N, T, _ = C.tubo_malla(P, [.0085, .0070, .0078, .0092, .0098, .0092, .0078, .0072, .0095], 6); O.append((V, T, met * .92, (.40, .8, 0, 0), 50))
    return O
def cuchillo(largo=.27, dado=3):
    r = np.random.default_rng(dado); A = []; t = [0, .15, .3, .45, .6, .75, .88, 1.0]
    for i, q in enumerate(t): a = .017 * (1 - .15 * q) * (1 if q < .7 else 1 - .82 * ((q - .7) / .3) ** 1.5); y = .056 + largo * q; g = .0042 * (1 - .5 * q); z = .012 * q * q; A.append([(g, y, z - a * .72), (g * 1.2, y, z + a * .1), (0, y, z + a - r.random() * .002), (-g * 1.2, y, z + a * .1), (-g, y, z - a * .72)])
    V, T = C.loft(A); f_ = np.tile([0, 1, 2, 1, 0], len(t)); co = np.array([ACERO * .60, ACERO * .90, ACERO_C])[f_]; co = mez(co, SANGRE_S, sm(.1, .6, rn(V, 24, 19, 2)) * .5); return [(V, T, co, (.32, .85, 0, 0), 40)] + mango(-.052, .050, .0125, .0150, .026)
def antorcha():
    """El palo torcido y la cabeza de trapo con brea, con las brasas arriba. La llama va en el hueso luz_antorcha (Y .47)."""
    P = C.curva([(0, -.190, .004), (.003, -.080, -.003), (0, .030, .001), (-.003, .150, .003), (0, .280, 0)], 13); V, N, T, uv = C.tubo_malla(P, np.linspace(.0125, .0175, 13) * (1 + .08 * np.sin(np.arange(13) * 2.2)), 7); O = [(V, T, mez(MADERA, MADERA * .55, sm(-.2, .5, rn(V, (60, 9, 60), 31, 2)) * .8 + .2 * sm(.10, .26, V[:, 1])), (.8, 0, 0, 0), 60)]
    k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.tubo([(0, .235, 0), (0, .285, .002), (.002, .350, .001), (0, .405, 0)], [.022, .034, .036, .025], k=.012, ru=(.0035, 60, 4))
    for i in range(5): y = .250 + .032 * i; r = np.interp(y, [.235, .285, .35, .405], [.024, .036, .038, .027]); k.tubo([(r * math.cos(a), y + .010 * math.sin(a + i) + .004 * a / 6.3, r * math.sin(a)) for a in np.linspace(0, 6.3, 13)], .0050, k=.005)
    for a, l in ((.4, .05), (2.6, .075), (4.4, .04)): k.tubo([(.030 * math.cos(a), .262, .030 * math.sin(a)), (.034 * math.cos(a), .262 - l * .5, .034 * math.sin(a)), (.030 * math.cos(a + .2), .262 - l, .030 * math.sin(a + .2))], [.0075, .0055, .0025], k=.006)
    V, N, T, _ = k.malla(.0036); b = sm(.330, .405, V[:, 1] + .030 * rn(V, 40, 33, 2)); br = b * sm(-.35, .15, rn(V, 55, 34, 2)); V, T, _, a = C.reduce(V, T, 210, np.stack([b, br], 1) * .02); b, br = a[:, 0] * 50, a[:, 1] * 50; co = mez(mez(CAMISA_H, c3(.075, .062, .055), sm(.24, .31, V[:, 1])), c3(1.0, .42, .10), br); O.append((V, T, co, np.stack([.75 - .2 * b, 0 * b, 0 * b, br * .62], 1), 80))
    return O
def escudo():
    """Tablas de una puerta (o de un cajón de muerto) clavadas a dos travesaños: la de arriba a la derecha está partida, le queda el aro de hierro de un lado, un aspa de cal y la flecha que no lo alcanzó. X a lo ancho, Y arriba, Z hacia afuera."""
    O = []; r = np.random.default_rng(8)
    for i, (x0, x1, y0, top) in enumerate(((-.235, -.122, -.255, ((0, .225), (.5, .250), (1, .270)), ), (-.118, -.004, -.300, ((0, .285), (.55, .300), (1, .290))), (.001, .116, -.290, ((0, .262), (.22, .205), (.38, .238), (.62, .130), (.80, .165), (1, .085))), (.121, .232, -.235, ((0, .050), (.25, .085), (.45, -.010), (.70, .028), (1, -.050))))):
        P = [(x0 + .012, y0 + .02 * (i in (0, 3))), (x1 - .006, y0 + .004)] + [(x0 + (x1 - x0) * a, y) for a, y in top[::-1]]; V, T = C.extruye(P, .020); V[:, 2] += .004 * (i % 2) - .30 * V[:, 0] ** 2 + r.normal(0, .001); w = rn(V, (40, 5, 40), 51 + i, 2); co = mez(MADERA, MADERA_C, .5 + .5 * w); co = co * (.80 + .12 * i % .3); rota = np.zeros(len(V)); rota[2:len(P)] = 1; rota[len(P) + 2:] = 1; co = mez(co, MADERA_C * 1.12, rota * (.75 if i > 1 else .2)); O.append((V, T, co, (.80, 0, 0, 0), 38))
    for y, a in ((.115, -.05), (-.165, .04)):
        V, T = C.extruye([(-.225, y - .021), (.16 if y > 0 else .215, y - .021 + a * .3), (.16 if y > 0 else .215, y + .021 + a * .3), (-.225, y + .021)], .016); V[:, 2] -= .019 + .30 * V[:, 0] ** 2; O.append((V, T, MADERA * .7, (.8, 0, 0, 0), 38))
    k = np.linspace(math.radians(118), math.radians(262), 11); P = np.stack([np.cos(k) * .252, np.sin(k) * .300, .010 - .30 * (np.cos(k) * .25) ** 2], 1); D = np.stack([np.cos(k), np.sin(k), 0 * k], 1); V, N, T = C.correa(P, D, (0, 0, 1.0), .036, .007, cerrada=False); O.append((V, T, mez(HIERRO, OXIDO_H, sm(-.1, .5, rn(V, 18, 60, 2)) * .7), (.5, .7, 0, 0), 45))
    V, N, T = C.torno([(.070, .004), (.066, .016), (.050, .034), (.026, .046), (0, .050)], 10); V = V[:, [0, 2, 1]] * [1, 1, 1]; T = T[:, ::-1]; V[:, 1] += .010; O.append((V, T, mez(HIERRO, ACERO, sm(.02, .05, V[:, 2])), (.42, .8, 0, 0), 30))
    for a, b in (((-.175, .205), (.085, -.215)), ((-.150, -.210), (.060, .125))):                                                                                             # el aspa de cal, a brochazos
        a, b = np.array(a), np.array(b); d = u_(b - a); q = np.array([-d[1], d[0]]); n = 7; L = []
        for i in range(n): p = a + (b - a) * i / (n - 1); w = .019 * (1 + .35 * math.sin(i * 2.1)) * (.55 if i in (0, n - 1) else 1); L += [(*(p - q * w),), (*(p + q * w),)]
        L = np.array(L); V = np.c_[L, .0175 - .30 * L[:, 0] ** 2]; ok = np.hypot(V[:, 0], V[:, 1] - .01) > .060; T = np.array([t for i in range(n - 1) for t in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2)) if ok[[2 * i, 2 * i + 3]].any()], np.int32); v = V[T[0]]; T = T if np.cross(v[1] - v[0], v[2] - v[0])[2] > 0 else T[:, ::-1]; O.append((V, T, ESTOLA * .95, (.9, 0, 0, 0), 60))
    P = np.array([(.055, -.090, .012), (.095, -.050, .185), (.135, -.010, .360)]); V, N, T, _ = C.tubo_malla(P, .0052, 5); O.append((V, T, MADERA_C, (.8, 0, 0, 0), 60)); d = u_(P[2] - P[0]); x = u_(np.cross(d, [0, 1.0, 0])); y = np.cross(d, x)
    for q in (x, y, -x): p0 = P[2] - d * .085; V = np.array([p0, p0 + d * .012 + q * .020, p0 + d * .080 + q * .022, p0 + d * .080]); O.append((V, np.array([[0, 1, 2], [0, 2, 3]]), ESTOLA * .9 if q is not y else CRUZ_R, (.85, 0, .3, 0), 60))
    return O
def junta_piezas(O, o=None, R=None):
    """Varias piezas (V, T, color, materia, canto) en una sola malla con los cantos vivos."""
    V, N, T, K, M, n = [], [], [], [], [], 0
    for v, t, co, ma, an in O: q = np.concatenate([np.broadcast_to(co, (len(v), 3)), np.broadcast_to(ma, (len(v), 4))], 1); v, m, t, q = C.cantos(v, t, an, q); V.append(v); N.append(m); T.append(t + n); K.append(q[:, :3]); M.append(q[:, 3:]); n += len(v)
    V, N, T, K, M = map(np.concatenate, (V, N, T, K, M)); V, N = pon(V, N, o, R) if o is not None else (V, N); return V, N, T, K, M

# ---------------------------------------------------------------- la pintura: lana pizarra, cuero vino, óxido en la cara y la faja de hueso con las cruces
PIZ, PIZ_C, PIZ_H = c3(.234, .218, .204), c3(.335, .308, .278), c3(.108, .099, .096); HILO = c3(.520, .455, .335); RETAZOS = (c3(.345, .248, .148), c3(.212, .232, .178), c3(.268, .108, .098), c3(.330, .240, .150))              # la lana de la capa, el hilo de coser y los retazos
VINO, VINO_C, VINO_H = c3(.395, .180, .175), c3(.560, .325, .275), c3(.185, .078, .084)
CUERO, CUERO_C, CUERO_H = c3(.330, .225, .140), c3(.500, .370, .240), c3(.150, .100, .068)
CALZA, CALZA_C, CALZA_H, CAMISA, CAMISA_H = c3(.330, .300, .255), c3(.450, .415, .355), c3(.170, .152, .135), c3(.520, .475, .400), c3(.290, .255, .215)
OXIDO, OXIDO_C, OXIDO_H, ESTOLA, ESTOLA_S, CRUZ_R = c3(.565, .200, .105), c3(.62, .32, .19), c3(.290, .090, .058), c3(.620, .575, .470), c3(.430, .370, .275), c3(.520, .055, .050)
PIEL, PIEL_C, PIEL_H, ACERO, ACERO_C, HIERRO, LATON, ORO = c3(.560, .405, .325), c3(.62, .485, .40), c3(.330, .205, .165), c3(.560, .580, .600), c3(.800, .820, .840), c3(.270, .275, .290), c3(.500, .390, .205), c3(.640, .470, .170)
MADERA, MADERA_C, BARRO, BARRO_S, SANGRE_S = c3(.300, .215, .140), c3(.500, .390, .270), c3(.150, .112, .080), c3(.400, .335, .255), c3(.230, .055, .045)
def manto(V, N, T, base, claro, hondo_, s0=300, it=6, gasto=.7, veta=.55):
    """Lo de siempre: manchas grandes, lo hondo oscuro y el canto gastado."""
    n1, n2 = rn(V, 8, s0, 3), rn(V, 27, s0 + 1, 2); cv = C.hondo(V, N, T, it); col = mez(base, claro, sm(-.05, .55, n1 + .3 * n2) * veta); col = mez(col, hondo_, sm(.02, .55, -n1 + .2 * n2) * .45); col = mez(col, hondo_, sm(.47, .30, cv) * .85); return mez(col, claro, sm(.55, .75, cv) * gasto), n1, n2, cv
def embarra(V, col, asp, y0=.44, y1=.10, s0=320, fuerza=.95): n = rn(V, 11, s0, 3) + .5 * rn(V, 30, s0 + 5, 2); b = sm(.35, .75, sm(y0, y1, V[:, 1]) + .55 * n) * fuerza; return mez(col, mez(BARRO, BARRO_S, sm(-.2, .45, rn(V, 21, s0 + 1, 3))), b), asp + .22 * b, b
def lana(V, N, T, s0):
    """Lana carbón de trama gruesa: apelmazada, con lo hondo casi negro y el canto raído."""
    K, n1, n2, cv = manto(V, N, T, PIZ, PIZ_C, PIZ_H, s0, 8, .55, .35); return K * (1 + .24 * rn(V, (44, 16, 44), s0 + 5, 2) + .20 * rn(V, (15, 50, 15), s0 + 6, 2))[:, None], n1, n2, cv
def pinta_cuerpo(V, N, T, tg, c, cual):
    u = len(V); col = np.zeros((u, 3)); mat = np.tile([.6, 0, 0, 0.0], (u, 1)); J = lambda *a: mez(*a); y = V[:, 1]
    cuero, n1, n2, cv = manto(V, N, T, VINO, VINO_C, VINO_H, 300, 6, .75, .30); camisa = manto(V, N, T, CAMISA, CAMISA * 1.12, CAMISA_H, 304, 5, .5)[0]; calza = manto(V, N, T, CALZA, CALZA_C, CALZA_H, 308, 6, .55)[0]; bota = manto(V, N, T, CUERO, CUERO_C, CUERO_H, 312, 4, .8, .35)[0]; col[:] = cuero; mat[:, 0] = .48 + .1 * n2
    if cual == 'jubon':                                                                                # el acolchado: rombos cosidos
        q = (V - c.w('spine_02', (0, 1.2, 0))) @ c.giro_w('spine_02'); a = np.arctan2(q[:, 0], q[:, 2]) * 2.55; r = np.minimum(np.abs((a + q[:, 1] * 9 + 50) % 1 - .5), np.abs((a - q[:, 1] * 9 + 50) % 1 - .5)); col = mez(col, VINO_H, sm(.10, .02, r) * (tg == 0) * .55)
        k = tg == 1; col[k] = camisa[k]; mat[k, 0] = .85; mat[k, 2] = .15
    else:
        from numpy import linalg as la; piel, m1, m2, cv2 = manto(V, N, T, PIEL, PIEL_C, PIEL_H, 330, 7, .6, .5); col[:] = mez(piel, PIEL_H * .8, sm(.45, .30, cv2) * .5); mat[:, 0] = .50; ve = camino(V, [c.m('lowerarm', (0, .33, 0), 1), c.m('lowerarm', (0, 1.02, 0), 1)])[1], camino(V, [c.m('lowerarm', (0, .33, 0), -1), c.m('lowerarm', (0, 1.02, 0), -1)])[1]; k = (tg == 1) & (np.minimum(*ve) < .07); col[k] = mez(ESTOLA_S * 1.05, SANGRE_S, sm(.15, .5, rn(V, 24, 333, 2)))[k]; mat[k, 0] = .85
        t = sm(.05, .4, rn(V, 15, 335, 3)); col = mez(col, BARRO, t * .45 * (~k)[:, None][:, 0])
    baj = (V - c.w('pelvis', (0, 1.050, 0))) @ c.giro_w('pelvis')[:, 1] < 0; k = (tg == 8) | (baj & ((tg == 0) | (tg == 1)) & (np.abs(V[:, 0]) < .30)); col[k] = calza[k]; mat[k, 0] = .88; k = tg == 2
    if cual == 'jubon': col[k] = bota[k]; mat[k, 0] = .50
    k = (tg == 7); col[k] = CUERO_H * 1.05; k = tg == 6; col[k] = CUERO_H * .7; mat[k, 0] = .8
    pier = y < c.w('pelvis', (0, .98, 0))[1]; k = pier & (tg == 2); col[k] = bota[k]; mat[k, 0] = .60; col2, asp, b = embarra(V, col, mat[:, 0]); col[pier] = col2[pier]; mat[pier, 0] = asp[pier]; return np.clip(col, 0, 1), np.clip(mat, 0, 1)
def metros(u, v): return np.stack([(u - .5) * (.60 + .55 * v), v * .86], 1)                          # por dónde va cada punto de la capa, en metros: a lo ancho y a lo largo
def plieg(u, v): return .5 + .5 * np.sin(u * 2 * math.pi * 6.5 + 1.3 * np.sin(v * 3.1 + 1) + 1.7 * rn(np.stack([u * 1.9, v * 1.3, u * 0], 1), 1, 11))                       # los pliegues: 1 en el lomo, 0 en lo hondo
def ruedo(u): return .972 - .062 * (.5 + .5 * ondas(u, 5.5, 63)) - .040 * np.abs(ondas(u, 19, 64)) - .022 * np.maximum(0, ondas(u, 47, 65))
TAJO = (((.685, .36), .002), ((.700, .47), .015), ((.738, .60), .003)); SIETE = (((.292, .745), .002), ((.300, .575), .023), ((.405, .600), .002))
def rotos(Q):
    """Lo que ya no está: el siete del clavo, el tajo, la quemadura y lo de la polilla. Negativo adentro del roto."""
    q = np.full(len(Q), 9.0); P3 = np.c_[Q, 0 * Q[:, 0]]; hi = lambda k, s_: rn(P3 * k + [0, 0, s_], 1, s_, 2)
    for L, s_ in ((TAJO, 3), (SIETE, 5)): t, d = camino(P3, [(*metros(np.array([a[0]]), np.array([a[1]]))[0], 0) for a, _ in L]); q = np.minimum(q, d - np.interp(t, np.arange(len(L)), [w for _, w in L]) * (1 + .55 * hi(58, s_)) - .0018 * hi(120, s_ + 1))
    for u_0, v_0, r, k in ((.552, .815, .030, .75), (.845, .52, .012, .4), (.876, .575, .009, .4), (.828, .625, .010, .4), (.165, .42, .010, .4)): q = np.minimum(q, np.linalg.norm(Q - metros(np.array([u_0]), np.array([v_0])), axis=1) - r * (1 + k * hi(38, int(u_0 * 100))))
    return q
def en_tela(Q, *atr):
    """Dónde cae un punto (en metros sobre la tela): el promedio de los tres de la malla densa más cercanos."""
    from scipy.spatial import cKDTree
    k = cKDTree(Q); return lambda p: (lambda d, j: [((1 / (d + 1e-5))[..., None] * a[j]).sum(1) / (1 / (d + 1e-5)).sum(1)[:, None] for a in atr])(*k.query(np.asarray(p, float), k=3))
def parche(V, N, T, Q, W, cx, cy, w, h, giro, dado, alza=.0060, paso=.031):
    """Un retazo cosido sobre una tela densa. Q (n x 2): por dónde va cada punto de la tela, en metros; W: sus pesos. Da el retazo y las puntadas (V, N, T, pesos) y su campo (positivo adentro)."""
    r = np.random.default_rng(dado); a_ = math.radians(giro); R = np.array([[math.cos(a_), math.sin(a_)], [-math.sin(a_), math.cos(a_)]]); d = (Q - [cx, cy]) @ R.T; k = r.uniform(-.16, .16, 4); a, b = d.T; lado = lambda a, b: np.stack([w / 2 * (1 + k[0] * b / h * 2) - a, w / 2 * (1 + k[1] * b / h * 2) + a, h / 2 * (1 + k[2] * a / w * 2) - b, h / 2 * (1 + k[3] * a / w * 2) + b], 1); g = lado(a, b).min(1) + .0016 * rn(np.c_[Q, 0 * a], 60, dado, 2)
    v, t, n, m = C.recorta(V, T, g, N, W); n = u_(n); v = v + n * alza; E = en_tela(Q, V, N, W); L = []
    es = [np.array([x * w / 2 * (1 + (k[0] if x > 0 else k[1]) * y), y * h / 2 * (1 + (k[2] if y > 0 else k[3]) * x)]) for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
    for i in range(4):
        p, q = es[i], es[(i + 1) % 4]; l = np.linalg.norm(q - p); e = (q - p) / l; f_ = np.array([e[1], -e[0]]); f_ = f_ * np.sign(((p + q) / 2) @ f_); z = max(2, int(l / paso))
        for j in range(z): o = p + e * l * (j + .5 + r.uniform(-.22, .22)) / z; x = e * math.cos(.35) + f_ * math.sin(.35) * r.choice([-1, 1]) * .5; y = f_ + x * r.uniform(-.35, .35); L += [o - y * .013 - x * .0036, o - y * .013 + x * .0036, o + y * .011 + x * .0036, o + y * .011 - x * .0036]
    P, Np, Wp = E(np.array(L) @ R + [cx, cy]); Np = u_(Np); z = len(L) // 4; P = P + Np * np.tile([alza + .0030, alza + .0030, .0045, .0045], z)[:, None]; tp = (np.arange(z)[:, None, None] * 4 + np.array([[0, 1, 2], [0, 2, 3]])[None]).reshape(-1, 3); x = P[tp]; tp = tp if (np.cross(x[:, 1] - x[:, 0], x[:, 2] - x[:, 0]) * Np[tp[:, 0]]).sum(1).mean() > 0 else tp[:, ::-1]; return (v, n, t, m), (P, Np, tp, Wp), g
def hebras(V, N, Q, W):
    """Los hilos sueltos: los que cruzan los rotos y los flecos del ruedo."""
    r = np.random.default_rng(17); E = en_tela(Q, V, N, W); M2 = lambda u, v: metros(np.array([u]), np.array([v]))[0]; A, B = [], []
    for L, ts in ((TAJO, (.55, .85, 1.15, 1.5)), (SIETE, (.62, .84, 1.20, 1.45))):
        P = np.array([M2(*a) for a, _ in L]); w = [x for _, x in L]
        for t in ts: i = min(int(t), len(P) - 2); e = u_(P[i + 1] - P[i]); f_ = np.array([-e[1], e[0]]); o = P[i] + (P[i + 1] - P[i]) * (t - i); k = np.interp(t, np.arange(len(P)), w) * 1.5 + .006; x = f_ + e * r.uniform(-.5, .5); A += [(o - x * k - e * .0026, o - x * k + e * .0026, o + x * k + e * .0026, o + x * k - e * .0026)]
    q = np.array(A).reshape(-1, 2); P, n, m = E(q); n = u_(n); P = P + n * .002; z = len(A); T = (np.arange(z)[:, None, None] * 4 + np.array([[0, 1, 2], [0, 2, 3]])[None]).reshape(-1, 3)
    us = np.sort(r.uniform(.03, .97, 26)); ve = ruedo(us) - .012; q = np.stack([metros(us + s_, ve) for s_ in (-.0045, .0045)], 1).reshape(-1, 2); P2, n2, m2 = E(q); q0 = metros(us, ve - .06); P0 = E(q0)[0]; mid = P2.reshape(-1, 2, 3).mean(1); d = u_(mid - P0) + [0, -.55, 0] + r.normal(0, .28, (len(us), 3)); pu = mid + u_(d) * r.uniform(.030, .085, len(us))[:, None]; pu[:, 1] = np.maximum(pu[:, 1], .02); z = len(us)
    Vf = np.concatenate([P2, pu]); Nf = u_(np.concatenate([n2, n2[::2]])); Wf = np.concatenate([m2, m2[::2]]); Tf = np.stack([np.arange(z) * 2, np.arange(z) * 2 + 1, 2 * z + np.arange(z)], 1); V_ = np.concatenate([P, Vf]); T_ = np.concatenate([T, Tf + len(P)]); N_ = np.concatenate([n, Nf]); x = V_[T_]; mal = (np.cross(x[:, 1] - x[:, 0], x[:, 2] - x[:, 0]) * N_[T_[:, 0]]).sum(1) < 0; T_[mal] = T_[mal][:, ::-1]; return V_, N_, T_.astype(np.int32), np.concatenate([m, Wf])
def telas():
    """La capa y los faldones finos, ya cortados."""
    X = np.load(f'{D}/tela.npz'); nu, nv = X['cn']; G = C.afina(np.concatenate([X['capa'], X['cu'][:, None], X['cv'][:, None]], 1).reshape(nu, nv, 5), 4); n, m, _ = G.shape; T = C.caras(n, m)[1]; G = G.reshape(-1, 5); fn, fm = X['fn']; F = np.concatenate([X['falda'], X['ft'][:, None], X['fw'][:, None]], 1).reshape(fn, fm, 5); F = np.concatenate([F, F[:1]], 0); F[-1, :, 3] = 2 * math.pi; F = C.afina(F, 3); a, b, _ = F.shape; Tf = C.caras(a, b)[1]; F = F.reshape(-1, 5)
    # los pliegues de la lana pesada (siempre hacia afuera) y la capa por fuera del faldón
    Nc = f.normales_malla(G[:, :3], T); Nc = Nc * np.sign(np.median((Nc * (G[:, :3] - C.Carne(*esqueleto(), ESC).w('spine_02', (0, 1.2, 0)))).sum(1))); gu, gv = G[:, 3], G[:, 4]; pl = plieg(gu, gv); G[:, :3] += Nc * (.019 * sm(.06, .40, gv) * pl ** 1.7 + .0045 * rn(G[:, :3], (20, 34, 20), 12, 2) * sm(0, .15, gv))[:, None]
    from scipy.spatial import cKDTree
    esq, base = esqueleto(); c = C.Carne(esq, base, ESC); eje = c.w('pelvis', (0, .9, -.015)); k = cKDTree(F[:, :3]); nf = F[:, :3] - eje; nf[:, 1] *= .25; nf = u_(nf)
    for _ in range(6): d, j = k.query(G[:, :3]); s = ((G[:, :3] - F[j, :3]) * nf[j]).sum(1); q = (d < .10) & (s < .014); G[q, :3] += nf[j][q] * np.minimum(.014 - s[q], .03)[:, None]
    cj = cuerpo('jubon'); Pc, dc, _ = C.cerco(cj, campo_de(cj), 'pelvis', 1.050, 60, off=.034, ladea=-.010); up = c.giro_w('pelvis')[:, 1]; Pc = np.concatenate([Pc + up * a for a in (-.030, -.012, .006, .024, .040)]); dc = np.tile(dc, (5, 1)); k = cKDTree(Pc)
    for _ in range(5): d, j = k.query(G[:, :3]); s = ((G[:, :3] - Pc[j]) * dc[j]).sum(1); q = (d < .07) & (s < .010); G[q, :3] += dc[j][q] * np.minimum(.010 - s[q], .03)[:, None]
    u, v = G[:, 3], G[:, 4]; g = np.minimum(u - .010 - .012 * ondas(v, 20, 61), .990 - .014 * ondas(v, 17, 62) - u) * .8; g = np.minimum(g, ruedo(u) - v)
    for a_, v0, an in ((.21, .72, .020), (.44, .80, .016), (.60, .66, .024), (.83, .76, .018)): g = np.minimum(g, np.abs(u - a_ - .02 * ondas(v, 8, int(a_ * 90))) - an * np.clip((v - v0) / .16, -1, 1.3))
    Q = metros(u, v); g = np.minimum(g, rotos(Q))
    t, w = F[:, 3], F[:, 4]; g_ = .972 - .03 * np.abs(ondas(t / 6.283, 24, 66)) - .035 * (.5 + .5 * ondas(t / 6.283, 7, 67)) - w
    for c_ in (0, 1.62, math.pi, 2 * math.pi - 1.62, 2 * math.pi): g_ = np.minimum(g_, (np.abs(t - c_ - .05 * ondas(w, 3, int(c_ * 10))) - .015 - .10 * sm(.05, 1, w)) * .5)
    v2, t2, a2 = C.recorta(F[:, :3], Tf, g_, F[:, 3:]); return (G[:, :3], T, u, v, Q, g), (v2, t2, a2[:, 0], a2[:, 1])
U_CAPA = (.05, .35, .66, .95); NH_CAPA = 4; T_FALDA = (.80, 2.38, 2 * math.pi - 2.38, 2 * math.pi - .80)
def huesos_completos():
    """La figura más la punta de la capucha, la capa, los faldones, los cabos de la estola, las armas y la luz de la antorcha."""
    e, base = esqueleto(); c = C.Carne(e.copia(), base, ESC); h, R = marco_cabeza(c); X = np.load(f'{D}/tela.npz'); nu, nv = X['cn']; G = X['capa'].reshape(nu, nv, 3); fn, fm = X['fn']; F = X['falda'].reshape(fn, fm, 3)
    e.cadena('tela_punta', 'Head', np.array([h((0, .058, -.118)), h((.006, .028, -.180)), h((.014, -.040, -.208))]))
    for i, u in enumerate(U_CAPA): e.cadena(f'tela_{"abcd"[i]}', 'spine_03', np.array([G[int(round(u * (nu - 1))), int(round(v * (nv - 1)))] for v in np.linspace(.16, .96, NH_CAPA + 1)]))
    for i, t in enumerate(T_FALDA): e.cadena(f'tela_{"fghi"[i]}', 'pelvis', np.array([F[int(round(t / (2 * math.pi) * fn)) % fn, int(round(v * (fm - 1)))] for v in (.06, .52, .96)]))
    p = cabos(c, campo_de(cuerpo('jubon')))[0]; e.cadena('tela_estola', 'pelvis', p[[0, len(p) // 2, -1]].mean(1))
    for s, l in ((1, 'l'), (-1, 'r')): o, A = puno(c, s); q = cu.qnor(cu.qdem(A)); e.agrega(f'arma_{l}', f'hand_{l}', o, q)
    o, A = puno(c, 1, 0); e.agrega('luz_antorcha', 'arma_l', o + A @ np.array([0, .455, 0]), None); return e
def camino_estola(c, atras=False):
    S = lambda x, y, z: c.w('spine_03', (x, y, z)); W = lambda x, y, z: c.w('spine_02', (x, y, z)); P = lambda x, y, z: c.w('pelvis', (x, y, z))
    if atras: return [S(.098, 1.440, -.130), S(.045, 1.340, -.150), W(-.015, 1.230, -.140), W(-.080, 1.130, -.120), c.w('spine_01', (-.125, 1.070, -.070)), P(-.150, 1.020, .000)]
    return [S(.098, 1.430, .085), S(.056, 1.345, .130), W(-.004, 1.235, .125), W(-.066, 1.135, .112), c.w('spine_01', (-.114, 1.075, .080)), P(-.150, 1.025, .030)]
def cabos(c, campo):
    """Los dos cabos de la estola que cuelgan del nudo, en la cadera derecha."""
    p = c.w('pelvis', (-.150, 1.000, .055)); O = []
    for x, z, l, lo in ((.004, .012, .36, .0), (-.030, -.012, .27, .3)): q = cae((p + [x, 0, z])[None], np.array([[-.5, -.5, .35]]), l, .015, campo, .040, .5)[0]; lado = u_(c.giro_w('pelvis') @ np.array([.75, 0, .65 - lo])); w = .040 + .006 * np.linspace(0, 1, len(q)); O.append(np.stack([q - lado * w[:, None], q + [0, 0, .004], q + lado * w[:, None]], 1))
    return O
def vueltas(c, cual):
    """Cinto con su hebilla, la correa que cruza, la estola con sus cruces, la bolsa y el cáliz robado. Da [(nombre, V, N, T, color, materia, hueso o None, meta, suelto)]."""
    campo = campo_de(cuerpo(cual)); L = []; Y = lambda b: c.giro_w(b) @ np.array([0, 1.0, 0]); of = .022 if cual == 'jubon' else .006
    P, d, t = C.cerco(c, campo, 'pelvis', 1.050, 40, off=of, ladea=-.010); V, N, T = C.correa(P, d, Y('pelvis'), .050, .010); L.append(('cinto', V, N, T, mez(CUERO, CUERO_C, (np.arange(len(V)) % 4 == 1) * .5 + .3 * sm(-.2, .5, rn(V, 20, 340, 2))), (.5, 0, 0, 0), 'pelvis', 400, 1))
    i = 38; o, dd = P[i] + d[i] * .012, d[i]; up = Y('pelvis'); x = u_(np.cross(up, dd)); O = []
    for a, b in (((-.026, -.030), (.026, -.030)), ((.026, -.030), (.026, .030)), ((.026, .030), (-.026, .030)), ((-.026, .030), (-.026, -.030)), ((-.026, 0), (.020, 0))): O.append(C.tubo_malla(np.array([o + x * a[0] + up * a[1], o + x * b[0] + up * b[1]]), .0058, 5)[:3])
    V, N, T = junta(O); L.append(('hebilla', V, N, T, LATON * 1.1, (.35, .85, 0, 0), 'pelvis', 400, 1)); P2 = pega_cinta(c, campo, x, up, o, dd); L.append(('lengua', *P2, CUERO * .9, (.55, 0, 0, 0), 'pelvis', 80, .8))
    S = lambda x, y, z: c.w('spine_03', (x, y, z)); W = lambda x, y, z: c.w('spine_02', (x, y, z)); Pp = lambda x, y, z: c.w('pelvis', (x, y, z))
    G, T = C.banda([S(-.100, 1.455, -.110), S(-.112, 1.490, -.030), S(-.098, 1.440, .075), S(-.052, 1.330, .128), W(.012, 1.220, .125), W(.078, 1.130, .108), c.w('spine_01', (.120, 1.070, .070)), Pp(.150, 1.010, .010)], campo, .036, .005, 3, 26); V = G.reshape(-1, 3); N = C.normales_de(V, T); L.append(('correa', V, N, T, mez(CUERO_H, CUERO_C, (np.arange(len(V)) % 3 == 1) * .6), (.5, 0, 0, 0), None, 110, 1))
    for lado, cr in ((False, (5, 14.5, 24, 33)),) + (((True, (8, 20)),) if cual == 'flaco' else ()):
        G, T = C.banda(camino_estola(c, lado), campo, np.interp(np.linspace(0, 1, 40), [0, .75, 1], [.098, .094, .060]), .011 if cual == 'jubon' else .034, 5, 40, .004); V = G.reshape(-1, 3); N = C.normales_de(V, T); co = mez(ESTOLA, ESTOLA_S, sm(-.1, .5, rn(V, 13, 350, 3)) * .7); co = mez(co, SANGRE_S, sm(.25, .6, rn(V, 9, 352, 2)) * .5); q = 'b' if lado else ''; L.append((f'estola{q}', V, N, T, co, (.80, 0, .2, 0), None, 230, 1))
        for i in cr: v, n, tt, al = C.cruz_en(G, i, .033); n = n * np.sign((n * campo(v)[1]).sum(1).mean()); L.append((f'cruz{q}{i}', v + n * .0065, n, tt if ((np.cross(v[tt[0, 1]] - v[tt[0, 0]], v[tt[0, 2]] - v[tt[0, 0]])) @ n[tt[0, 0]]) > 0 else tt[:, ::-1], CRUZ_R, (.8, 0, 0, 0), None, 60, 1))
    k = C.Carne(c.esq, c.base, ESC); q = Pp(-.150, 1.005, .050); q = C.pega(q[None], campo, .026)[0]
    for a in ((0, 0, 0), (.014, .016, .012), (-.012, -.012, .014)): k.huevo(q + a, (.024, .019, .021), k=.008)
    V, N, T, _ = k.malla(.004); L.append(('nudo', V, N, T, mez(ESTOLA, ESTOLA_S, sm(-.2, .4, rn(V, 40, 353, 2))), (.8, 0, .1, 0), 'pelvis', 70, 1))
    for j, g in enumerate(cabos(c, campo)):
        n = len(g); T = C.caras(n, 3)[1]; V = g.reshape(-1, 3); N = C.normales_de(V, T); 
        if (N @ d[int(len(d) * .88)]).mean() < 0: N, T = -N, T[:, ::-1]
        s = np.repeat(np.linspace(0, 1, n), 3); co = mez(ESTOLA, ESTOLA_S, sm(.1, .9, s + .3 * rn(V, 16, 354 + j, 2)) * .8); L.append((f'cabo{j}', V, N, T, co, (.8, 0, .25, 0), 'estola', 60, 1 - .75 * s)); v, nn, tt, al = C.cruz_en(g, n - 4.2, .026); sg = np.sign((nn @ d[int(len(d) * .88)]).mean()); nn = nn * sg; tt = tt if ((np.cross(v[tt[0, 1]] - v[tt[0, 0]], v[tt[0, 2]] - v[tt[0, 0]])) @ nn[tt[0, 0]]) > 0 else tt[:, ::-1]; L.append((f'cabocruz{j}', v + nn * .0045, nn, tt, CRUZ_R, (.8, 0, 0, 0), 'estola', 60, .35))
    # la bolsa a la izquierda y el cáliz colgado adelante
    i = 9; o, dd = P[i], d[i]; up = Y('pelvis'); x = u_(np.cross(up, dd)); R = np.stack([x, up, dd], 1); k = C.Carne(c.esq, c.base, ESC); q = o + dd * .030 - up * .066; k.caja(q, (.046, .046, .018), R, r=.014, k=.01); k.huevo(q - up * .018 + dd * .006, (.052, .044, .032), R, k=.015); k.caja(q + up * .034 + dd * .014, (.050, .022, .012), R, r=.008, k=.003, tag=1); k.huevo(q + up * .016 + dd * .034, (.008, .010, .006), R, k=.003, tag=2)
    V, N, T, tg = k.malla(.0042); co = manto(V, N, T, CUERO, CUERO_C, CUERO_H, 360, 4, .8)[0]; co = mez(co, CUERO_H, (tg == 1) * .35); co[tg == 2] = LATON; L.append(('bolsa', V, N, T, co, (.55, 0, 0, 0), 'pelvis', 170, 1))
    i = 4; o, dd = P[i], d[i]; x = u_(np.cross(up, dd)); R = np.stack([x, up, dd], 1) @ f.rot((0, 0, 1), .30) @ f.rot((1, 0, 0), math.pi - .25); V, N, T = C.torno([(0, 0), (.030, .000), (.029, .005), (.010, .012), (.0065, .030), (.012, .040), (.0065, .050), (.014, .060), (.030, .072), (.036, .092), (.037, .112), (.033, .111), (.028, .086), (0, .070)], 10); V, N = V @ R.T + o + dd * .042 - up * .028, N @ R.T; q = C.tubo_malla(np.array([o + dd * .012, o + dd * .030 - up * .020, V.mean(0) + up * .012]), .0045, 5)[:3]
    L.append(('caliz', V, N, T, mez(ORO, ORO * .55, sm(-.1, .5, rn(V, 40, 361, 2))), (.28, .9, 0, 0), 'pelvis', 400, 1)); L.append(('cordel', *q, CUERO_H, (.8, 0, 0, 0), 'pelvis', 60, 1)); return L
def pega_cinta(c, campo, x, up, o, dd):
    """La lengua que sobra del cinto, doblada hacia abajo."""
    q = C.curva([o - x * .030 + dd * .004, o - x * .052 - up * .012 + dd * .010, o - x * .058 - up * .075 + dd * .016, o - x * .050 - up * .150 + dd * .022], 8); return tira(q, x * .9 + dd * .25, np.interp(np.linspace(0, 1, 8), [0, .85, 1], [.040, .038, .012]), .06)
def chaleco(c):
    """Lo que le queda de ropa al flaco: un chaleco abierto, comido en el ruedo."""
    campo = campo_de(cuerpo('flaco')); n, m = 64, 18; ys = np.linspace(1.455, 1.075, m); F = []
    for y in ys: b = 'spine_03' if y > 1.29 else 'spine_02' if y > 1.15 else 'spine_01'; F.append(C.cerco(c, campo, b, y, n, off=.013 + .010 * (1.46 - y))[0])
    G = np.array(F).transpose(1, 0, 2); G = np.concatenate([G, G[:1]]); from scipy.ndimage import gaussian_filter as gf; G = np.stack([gf(G[:, :, k], (1.2, .8), mode=('wrap', 'nearest')) for k in range(3)], -1); t, w = np.meshgrid(np.linspace(0, 2 * math.pi, n + 1), np.linspace(0, 1, m), indexing='ij'); X = C.afina(np.concatenate([G, t[..., None], w[..., None]], -1), 3); a, b, _ = X.shape; T = C.caras(a, b)[1]; X = X.reshape(-1, 5); V, t, w = X[:, :3], X[:, 3], X[:, 4]; d, N = campo(V); V = V + N * np.maximum(.010 - d, 0)[:, None]
    r = np.minimum(t, 2 * math.pi - t); g = (r - .42 - .22 * w - .05 * ondas(w, 9, 71)) * .3; g = np.minimum(g, (.93 - .16 * (.5 + .5 * ondas(t / 6.283, 9, 72)) - .10 * np.abs(ondas(t / 6.283, 26, 73)) - w) * .4)
    for s in (1, -1): p = c.m('upperarm', (0, .05, 0), s); e_ = c.giro_m('upperarm', s)[:, 1]; q = V - p; q = q - (q @ e_)[:, None] * e_ * .6; g = np.minimum(g, np.linalg.norm(q, axis=1) - .074)
    V, T, w = C.recorta(V, T, g, w); N = C.normales_de(V, T); s = np.sign((N * campo(V)[1]).sum(1).mean()); return V, N * s, T if s > 0 else T[:, ::-1], w[:, 0]

# ---------------------------------------------------------------- armar
GRUPOS = {1: 'antorcha', 2: 'escudo de tablas', 3: 'los dos cuchillos', 4: 'hoja curva', 5: 'cuerpo del jubón', 6: 'cuerpo del flaco', 7: 'capa'}
VARIANTES = [dict(n='antorcha', grupos=[1, 4, 5, 7], peso=4), dict(n='escudo', grupos=[2, 4, 5, 7], peso=3), dict(n='flaco', grupos=[3, 6], peso=3)]
def armar(cuaja=True):
    Z = np.load(f'{D}/carne.npz'); esq = huesos_completos(); nb = len(esq.n); post, base = esqueleto(); L = []; todos = np.arange(nb); cj, cf = cuerpo('jubon'), cuerpo('flaco'); h, R = marco_cabeza(cj); NU = [n for n in cu.NUCLEO]; pieles = {}
    corte = cj.w('pelvis', (0, 1.050, 0)); eje = cj.giro_w('pelvis')[:, 1]
    for n, c, g in (('jubon', cj, 5), ('flaco', cf, 6)):
        V, N, T, tg = (Z[a + n] for a in ('V', 'N', 'T', 'tg')); I, W = C.pesos_carne(V, c, NU); K, M = pinta_cuerpo(V, N, T, tg, c, n); pieles[n] = (V[::5], I[::5], W[::5]); s = (V - corte) @ eje
        for nom, q, gr, meta in ((('piernas', -s + .006, 0, 1900),) if n == 'jubon' else ()) + ((n, s + .006, g, 1980 if n == 'jubon' else 2500),):
            v, t, a, i, w, k, m, e_ = C.recorta(V, T, q, N, I, W, K, M, tg); i = np.round(i).astype(int); M_ = np.zeros((len(v), nb)); 
            # los puntos nuevos del corte: su piel más cercana
            iw = C.mejores(C.copia_pesos(v, *pieles[n], k=4, nb=nb), todos); ok = np.abs(w.sum(1) - 1) < 1e-6; ok &= np.linalg.norm(a, axis=1) > .5; i[~ok], w[~ok] = iw[0][~ok], iw[1][~ok]; p = C.parte_de(t, i, w, esq); e_ = np.round(e_[:, 0]).astype(int); cui = np.where(np.isin(e_, (7,)), .5, 1.0) * np.where(np.isin(i[:, 0], [esq.i[x] for x in ('hand_l', 'hand_r')]), 1.6, 1); L.append(Masa(nom, v, u_(a), t, k, m, (i, w), p, gr, 1, meta, cui, color=.010))
    piel = pieles['jubon']
    # la cabeza: capucha, cara y pañuelo
    P0 = h((0, 0, 0)); loc = lambda V: (V - P0) @ R / (KC * ESC); I_ = lambda *n: [esq.i[x] for x in n]
    V, N, T, tg = (Z[a + 'capucha'] for a in ('V', 'N', 'T', 'tg')); p = loc(V); an = np.arctan2(p[:, 0], -p[:, 2] - .02); al = sm(.10, -.02, p[:, 1]) * sm(.10, .03, p[:, 2]) ; V = V + N * ((.0042 * np.sin(an * 8 + 2.2 * rn(p, 9, 370, 2)) * al + .0026 * rn(p, (22, 9, 22), 371, 3)) * (tg != 4))[:, None]; N = f.normales_malla(V, T); K, n1, n2, cv = lana(V, N, T, 372); K = mez(K, PIZ_C, sm(.05, .11, p[:, 1]) * .22); K[tg == 4] = PIZ_H * .42; K = mez(K, PIZ_C * 1.04, (tg == 1) * .45); M = np.stack([.86 - .1 * n1, 0 * n1, 0 * n1 + .1, 0 * n1], 1)
    wh = sm(-.150, -.055, p[:, 1]); X = np.zeros((len(V), nb)); X[:, esq.i['Head']] = wh; X[:, esq.i['neck_01']] = (1 - wh) * sm(-.24, -.12, p[:, 1]); X[:, esq.i['spine_03']] = (1 - wh) * (1 - sm(-.24, -.12, p[:, 1])); hom = C.copia_pesos(V, *piel, nb=nb); k = sm(-.17, -.24, p[:, 1])[:, None] * .75; X = X * (1 - k) + hom * k; tt, dd = camino(p, [(0, .046, -.070), (0, .058, -.118), (.004, .036, -.176), (.014, -.040, -.208)]); q = sm(.7, 1.6, tt) * sm(.075, .045, dd) * (p[:, 1] > -.07); b = sm(1.5, 2.4, tt); X = X * (1 - q)[:, None]; X[:, esq.i['tela_punta_1']] += q * (1 - b); X[:, esq.i['tela_punta_2']] += q * b
    q_ = (tg == 0) & (p[:, 2] < .045) & (p[:, 1] > -.13); t_ = T[q_[T].all(1)]; us, t_ = np.unique(t_, return_inverse=True); r_, p_, _ = parche(V[us], N[us], t_.reshape(-1, 3).astype(np.int32), np.c_[an[us] * .100, p[us, 1]] * KC * ESC, X[us], .074, .036, .094, .104, -9, 61, alza=.0045, paso=.027); i = 3; k1 = rn(r_[0], 20, 431, 2); L.append(Masa('retazo_c', *r_[:3], RETAZOS[i] * (1 + .24 * k1)[:, None], (.90, 0, .1, 0), C.mejores(r_[3], todos), 1, 0, 1, 70, color=.004, borde=60.0)); L.append(Masa('puntadas_c', *p_[:3], HILO, (.9, 0, .1, 0), C.mejores(p_[3], todos), 1, 0, 1, 9999, liviana=.05))
    IW = C.mejores(X, todos); L.append(Masa('capucha', V, N, T, K, M, IW, C.parte_de(T, *IW, esq, {'tela_punta_1': 1, 'tela_punta_2': 1}), 0, 1 - .6 * q, 1120, np.where(tg == 1, 2.0, np.where(tg == 4, .5, 1.0)), color=.010)); ca = (V[::4], IW[0][::4], IW[1][::4])
    V, N, T, tg = (Z[a + 'cara'] for a in ('V', 'N', 'T', 'tg')); p = loc(V); ve = p[:, 1] > -.062; vt = ve[T].all(1); us = np.unique(T[vt]); g_ = np.full(len(V), -1); g_[us] = np.arange(len(us)); T = g_[T[vt]]; V, N, tg, p = V[us], N[us], tg[us], p[us]; K, n1, n2, cv = manto(V, N, T, PIEL, PIEL_C, PIEL_H, 380, 5, .4); K = mez(K, PIEL_H * .55, sm(.030, .012, np.sqrt((np.abs(p[:, 0]) - .029) ** 2 + (p[:, 1] + .008) ** 2)) * .75); M = np.tile([.45, 0, .15, 0.0], (len(V), 1)); K[tg == 3] = c3(.80, .90, .82); M[tg == 3] = (.12, 0, 0, .15); q = (tg == 3) & (np.hypot(np.abs(p[:, 0]) - .0288, p[:, 1] + .0095) < .0046); K[q] = c3(.10, .13, .14); M[q, 3] = 0; L.append(Masa('cara', V, N, T, K, M, C.uno(len(V), esq.i['Head']), 1, 0, 1, 420, np.where(tg == 3, 2.5, np.where((p[:, 2] > .02) & (np.abs(p[:, 1]) < .04), 1.8, .5)), color=.012))
    V, N, T, tg = (Z[a + 'panuelo'] for a in ('V', 'N', 'T', 'tg')); p = loc(V); K, n1, n2, cv = manto(V, N, T, OXIDO, OXIDO_C, OXIDO_H, 384, 5, .7, .5); ww = sm(-.13, -.21, p[:, 1]) * .55; X = np.zeros((len(V), nb)); X[:, esq.i['Head']] = 1 - ww; X[:, esq.i['spine_03']] = ww; L.append(Masa('panuelo', V, N, T, K, (.82, 0, .15, 0), C.mejores(X, todos), 1, 0, 1, 420, np.where(p[:, 2] > .02, 1.4, .6)))
    # las manos
    V, N, T, tg = (Z[a + 'manos'] for a in ('V', 'N', 'T', 'tg')); iz = V[:, 0] > 0; I = np.zeros((len(V), 4), int); I[:, 0] = np.where(iz, esq.i['hand_l'], esq.i['hand_r']); W = np.zeros((len(V), 4)); W[:, 0] = 1; K, n1, n2, cv = manto(V, N, T, PIEL, PIEL_C, PIEL_H, 388, 5, .7, .6); K = mez(K, BARRO_S, sm(.1, .5, rn(V, 22, 389, 2)) * .45); L.append(Masa('manos', V, N, T, K, (.50, 0, .1, 0), (I, W), np.where(iz[T[:, 0]], 3, 5), 0, 1, 780, None, liviana=.30))
    # la capa y los faldones
    (V, T, u, v, Q, g), (V2, T2, t2, w2) = telas(); cap = C.Carne(post, base, ESC); jubon(cap); capucha(cap); campo = campo_de(cap); N = C.normales_de(V, T)
    if np.median(campo(V + N * .012)[0] - campo(V - N * .012)[0]) < 0: N, T = -N, T[:, ::-1]
    M_ = C.copia_pesos(V, np.concatenate([piel[0], ca[0]]), np.concatenate([piel[1], ca[1]]), np.concatenate([piel[2], ca[2]]), nb=nb)
    for b in ('lowerarm_l', 'hand_l', 'lowerarm_r', 'hand_r', 'Head', 'neck_01'): M_[:, esq.i[b]] *= .05
    for b in ('upperarm_l', 'upperarm_r'): M_[:, esq.i[b]] *= .55
    M_ /= M_.sum(1, keepdims=True); us = np.array(U_CAPA); i = np.clip(np.searchsorted(us, u) - 1, 0, 2); fu = np.clip((u - us[i]) / (us[i + 1] - us[i]), 0, 1); q = np.clip((v - .16) / .80 * NH_CAPA - .5, 0, NH_CAPA - 1); k = np.minimum(np.floor(q).astype(int), NH_CAPA - 2); fk = q - k; ID = np.array([[esq.i[f'tela_{a}_{j + 1}'] for j in range(NH_CAPA)] for a in 'abcd']); X = np.zeros((len(V), nb))
    for a, wa in ((0, 1 - fu), (1, fu)):
        for b, wb in ((0, 1 - fk), (1, fk)): np.add.at(X, (np.arange(len(V)), ID[i + a, k + b]), wa * wb)
    w = sm(.10, .30, v)[:, None]; Wc = np.c_[M_ * (1 - w) + X * w, np.clip(1 - .92 * sm(.15, .95, v), .05, 1)]; ret, pun = [], [hebras(V, N, Q, Wc)]                 # los pesos y, en la última columna, lo suelta que va
    for i, (u0, v0, an_, al_, gi_) in enumerate(((.385, .305, .165, .185, 7), (.655, .705, .150, .130, -14), (.175, .625, .105, .120, 11))): r_, p_, gp = parche(V, N, T, Q, Wc, *metros(np.array([u0]), np.array([v0]))[0], an_, al_, gi_, 40 + i); ret.append(r_); pun.append(p_); g = np.minimum(g, .014 - gp)
    V, T, N, u, v, Q, Wc = C.recorta(V, T, g, N, u, v, Q, Wc); N, u, v = u_(N), u[:, 0], v[:, 0]; K, n1, n2, cv = lana(V, N, T, 390); ro = rotos(Q); K = mez(K, PIZ_H * .8, sm(.40, .02, plieg(u, v)) * sm(.10, .35, v) * .55); K = mez(K, PIZ_C, sm(.22, .02, v + .05 * n1) * .35); K = mez(K, HILO * .62, sm(.007, .0005, ro) * .5); K = mez(K, c3(.045, .038, .036), sm(.070, .040, np.linalg.norm(Q - metros(np.array([.552]), np.array([.815])), axis=1) + .010 * n2) * .92)
    ba = sm(.76, .93, v + .085 * n1 + .055 * n2 + .05 * rn(V, 40, 397, 2)); K = mez(K, mez(BARRO * 1.1, BARRO_S * .88, sm(-.25, .35, n2 + .4 * rn(V, 30, 398, 2))), ba * .88); L.append(Masa('capa', V, N, T, K, np.stack([.92 - .12 * ba, 0 * v, 0 * v + .16, 0 * v], 1), C.mejores(Wc[:, :nb], todos), 10, 7, Wc[:, nb], 1560, 1 + 1.6 * sm(.022, .002, ro), color=.008, borde=45.0))
    for i, (v_, n_, t_, w_) in enumerate(ret): k1 = rn(v_, 13, 420 + i, 2); K = RETAZOS[i] * (1 + .24 * k1 + .20 * rn(v_, (44, 15, 44), 424 + i, 2))[:, None]; K = mez(K, BARRO_S * .8, sm(.1, .6, rn(v_, 9, 428 + i, 2)) * .35); L.append(Masa('retazo', v_, n_, t_, K, (.90, 0, .12, 0), C.mejores(w_[:, :nb], todos), 10, 7, w_[:, nb], 84, color=.004, borde=60.0))
    for i, (v_, n_, t_, w_) in enumerate(pun): L.append(Masa('hebras' if i == 0 else 'puntadas', v_, n_, t_, mez(np.broadcast_to(HILO * (.55 if i == 0 else 1), (len(v_), 3)), PIZ_H, .25 * (np.arange(len(v_)) // 4 % 3 == 0)), (.9, 0, .1, 0), C.mejores(w_[:, :nb], todos), 10, 7, w_[:, nb], 9999, liviana=.05))
    ej = cj.w('pelvis', (0, .9, -.015)); N = C.normales_de(V2, T2); r = V2 - ej; r[:, 1] = 0
    if (N * r).sum(1).mean() < 0: N, T2 = -N, T2[:, ::-1]
    K, n1, n2, cv = manto(V2, N, T2, VINO, VINO_C, VINO_H, 394, 7, .7, .35); K = mez(K, VINO_C * .95, sm(.93, .97, w2) * .5); K = mez(K, BARRO, sm(.65, 1.05, w2 + .2 * n1) * .5); a = np.argmin(np.abs(t2[:, None] - np.array(T_FALDA)[None]), 1); X = np.zeros((len(V2), nb)); wa = sm(.02, .16, w2); b = sm(.35, .70, w2); X[:, esq.i['pelvis']] = 1 - wa
    for j, l in enumerate('fghi'): q = a == j; X[q, esq.i[f'tela_{l}_1']] = (wa * (1 - b))[q]; X[q, esq.i[f'tela_{l}_2']] = (wa * b)[q]
    L.append(Masa('falda', V2, N, T2, K, (.52, 0, 0, 0), C.mejores(X, todos), 10, 5, np.clip(1 - .7 * w2, .2, 1), 800, None, color=.006, borde=25.0))
    # lo que cruza, cuelga y brilla
    for n, c, g in (('jubon', cj, 5), ('flaco', cf, 6)):
        for nom, V, N, T, K, M, hu, meta, rig in vueltas(c, n):
            if hu == 'estola': pa = cabos(c, campo_de(c))[0][:, 1]; y = np.clip((pa[0, 1] - V[:, 1]) / (pa[0, 1] - pa[-1, 1]), 0, 1); b = sm(.30, .75, y); I = np.zeros((len(V), 4), int); W = np.zeros((len(V), 4)); I[:, 0], I[:, 1] = esq.i['tela_estola_1'], esq.i['tela_estola_2']; W[:, 0], W[:, 1] = 1 - b, b; IW = I, W
            elif hu: IW = C.uno(len(V), esq.i[hu])
            else: IW = C.mejores(C.copia_pesos(V, *pieles[n], nb=nb), todos)
            if nom == 'cinto' and n == 'jubon': o_c = c.w('pelvis', (0, 1.03, -.015)); d_ = (V - o_c) @ c.giro_w('pelvis'); atr_ = sm(-.03, -.09, d_[:, 2]); d_[:, 1] = 0; V = V - (u_(d_) @ c.giro_w('pelvis').T) * (.013 * atr_)[:, None]          # por detrás va ceñido: que no asome por la capa
            L.append(Masa(f'{nom}_{n}', V, N, T, K, M, IW, 10, g, rig, meta, None, liviana=.45))
    V, N, T, w = chaleco(cf); K, n1, n2, cv = manto(V, N, T, VINO * .9, VINO_C, VINO_H, 400, 6, .6, .4); K = mez(K, BARRO, sm(.6, 1.1, w + .3 * n1) * .5); M_ = C.copia_pesos(V, *pieles['flaco'], nb=nb)
    for b in ('upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r'): M_[:, esq.i[b]] *= .1
    L.append(Masa('chaleco', V, N, T, K, (.6, 0, .1, 0), C.mejores(M_ / M_.sum(1, keepdims=True), todos), 10, 6, .8, 620, None, borde=25.0))
    # las armas
    od, Rd = puno(cj, -1); oi, Ri = puno(cj, 1); o0, R0 = puno(cj, 1, 0); dado_ = f.rot((1, 0, 0), math.pi)
    for nom, O, o, A, hu, g in (('hoja', hoja_curva() + mango(), od, Rd, 'arma_r', 4), ('antorcha', antorcha(), o0, R0, 'arma_l', 1), ('cuchillo_d', cuchillo(.30, 3), od, Rd, 'arma_r', 3), ('cuchillo_i', cuchillo(.26, 6), oi, Ri @ dado_, 'arma_l', 3), ('escudo', escudo(), o0 + R0 @ np.array([0, 0, .058]), R0, 'arma_l', 2)):
        V, N, T, K, M = junta_piezas(O, o, A); L.append(Masa(nom, V, N, T, K, M, C.uno(len(V), esq.i[hu]), 11, g, 1, 9999, liviana=.55))
    c = cj; J = lambda n: c.T[c.esq.i[n]]; E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); a, b = J('neck_01'), J('Head')
    for parte, p, ej_, r, rh, hu in ((1, a + (b - a) * .45, b - a, .058, .017, 'neck_01'), (2, J('upperarm_l') + E('upperarm_l') * .055, E('upperarm_l'), .058, .016, 'clavicle_l'), (3, J('lowerarm_l') + E('lowerarm_l') * .02, E('lowerarm_l'), .048, .015, 'upperarm_l'), (4, J('upperarm_r') + E('upperarm_r') * .055, E('upperarm_r'), .058, .016, 'clavicle_r'), (5, J('lowerarm_r') + E('lowerarm_r') * .02, E('lowerarm_r'), .048, .015, 'upperarm_r'), (6, J('thigh_l') + E('thigh_l') * .085, E('thigh_l'), .076, .020, 'pelvis'), (7, J('calf_l') + E('calf_l') * .03, E('calf_l'), .056, .018, 'thigh_l'), (8, J('thigh_r') + E('thigh_r') * .085, E('thigh_r'), .076, .020, 'pelvis'), (9, J('calf_r') + E('calf_r') * .03, E('calf_r'), .056, .018, 'thigh_r')):
        V, N, T, co = tapa(p, ej_, r * ESC, rh, parte + 20); L.append(Masa(f'tapa{parte}', V, N, T, co, (.30, 0, .1, 0), C.uno(len(V), esq.i[hu]), 100 + parte, 0, 1, 84, liviana=.45, color=.02))
    if cuaja:
        for m in L: m.cuaja()
        for m in L:
            if m.nombre in ('capa', 'capucha', 'retazo', 'retazo_c'): j = list(m.j); j[4] = np.clip(j[4] * (1 + np.random.default_rng(9).normal(0, .085, len(j[4])).clip(-.2, .2))[:, None], 0, 1); m.j = tuple(j)                      # la trama gruesa: cada punto con su hebra
        viste = lambda gs: [m for m in L if not m.nombre.startswith('tapa') and (int(m.grupo[0]) in (0, *gs))]; C.oclusion_j(viste((1, 4, 5, 7))); so = [m.nombre for m in L if int(m.grupo[0]) == 2]; C.oclusion_j(viste((2, 4, 5, 7)), solo=so); so = [m.nombre for m in L if int(m.grupo[0]) in (3, 6)]; C.oclusion_j(viste((3, 6)), solo=so)
    return L, esq

# ---------------------------------------------------------------- los movimientos: rápido y desconfiado. UAL pone la vida del cuerpo; la mano, el filo y los pies van por su cuenta
o_ = cu.onda
CAD = {'tela_punta': dict(n=2, dureza=.30, freno=3.0, radio=.02, punta=.05), **{f'tela_{a}': dict(n=4, dureza=.13, freno=4.0, radio=.022, punta=.10, tope=.02) for a in 'abcd'}, **{f'tela_{a}': dict(n=2, dureza=.50, freno=5.0, radio=.022, punta=.12, tope=-.04) for a in 'fghi'}, 'tela_estola': dict(n=2, dureza=.10, freno=2.6, radio=.030, punta=.12, tope=-.06)}
CADG = {k: {**x, **(dict(dureza=.13, freno=4.5, tope=-.05) if k in ('tela_a', 'tela_b', 'tela_c', 'tela_d') else dict(dureza=x['dureza'] * 1.8, freno=x['freno'] * 1.7))} for k, x in CAD.items()}                                                     # en los golpes, más tiesa: que acompañe sin taparle la cara
CAPS = [('thigh_l', 'calf_l', .092), ('calf_l', 'foot_l', .062), ('thigh_r', 'calf_r', .092), ('calf_r', 'foot_r', .062), ('pelvis', 'spine_02', .125), ('spine_02', 'neck_01', .135), ('upperarm_l', 'lowerarm_l', .060), ('upperarm_r', 'lowerarm_r', .060)]
PL, PR = (.1257, .3190, 6), (-.2978, -.1583, -58)                                                    # dónde pisa cada pie en guardia (la punta: x, z y hacia dónde mira)
TRONCO = ['spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r']
def clips(esq, base, solo=None):
    X, Y, Zz = cu.X_, cu.Y_, cu.Z_; O = {}; quiero = lambda *n: solo is None or any(x in solo for x in n); Q = lambda n: cu.quieto_en(esq, n); de = lambda n, **k: cu.de_ual(esq, n, **k); H = np.pi * 2; cj = C.Carne(esqueleto()[0], base, ESC); T0, Q0 = esq.mundo(); I = esq.i; at = lambda *a: np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in a]), -1)
    polo = {'l': (.16, 0, 1), 'r': (-.62, 0, .8)}; HR, HL = T0[I['hand_r']], T0[I['hand_l']]; QR, QL = Q0[I['hand_r']], Q0[I['hand_l']]; E = cu.empuna; CR, CL = (-1, -.55, -.35), (.9, -.75, -.1)
    def fin(m, n, bucle=False, l=None, r=None, vel=0.0, pisa_=True, cad=None, **ev):
        tob = lambda K: [(k[0], k[1] - .150 * ESC * math.sin(k[3] * cu.G), k[2] - .150 * ESC * math.cos(k[3] * cu.G), *k[3:]) for k in K]                                            # las claves dicen dónde va la punta del pie; `pies` pide el tobillo
        if pisa_: cu.pies(m, base, tob(l or [(0, *PL)]), tob(r or [(0, *PR)]), polo, esc=ESC)
        if bucle: m.cierra(4)
        cu.cuelga(m, cad or (CADG if n.startswith(('atacar', 'combo', 'herido', 'finta')) else CAD), CAPS[:6] if n.startswith(('atacar', 'combo', 'finta', 'huir')) else CAPS, bucle, vel=vel); O[n] = m.dato(n, bucle, **ev); return m                       # (en los golpes el brazo no levanta la capa: pasa por delante; y al huir, con el pecho abierto hacia atrás, se la llevaba al frente)
    def diestra(m, s, K, codo=CR, w=1.0, va=0.0): P, q = cu.traza(s, K); P = P + at(0 * m.t, 0, va); m.mano('r', P, codo, w); m.orienta('hand_r', q, w); return m
    def zurda(m, s, K, codo=CL, w=1.0): P, q = cu.traza(s, K); m.mano('l', P, codo, w); m.orienta('hand_l', q, w); return m
    tea = lambda arriba=(-.10, .96, .10), frente=(.02, .10, .99): punto_mano(frente, arriba); gR = lambda s: (s, HR, QR); gL = lambda s: (s, HL, QL); blanco = np.array([0, .06, 1.0])
    # las tres rutas del combo, para usarlas sueltas o encadenadas
    TAJO = [(.0, HR, QR), (.22, (-.50, 1.50, -.06), E((-.35, .80, -.50), (.2, .5, .8))), (.40, (-.43, 1.47, .36), E((-.62, .62, .48), (.7, -.2, .7))), (.55, (-.06, 1.17, .63), E((-.22, -.02, .98), (.86, -.50, .1))), (.70, (.33, .90, .36), E((.84, -.34, .42), (.2, -.6, -.75))), (.82, (.37, .93, .16), E((.80, -.05, -.60), (-.5, -.5, -.6)))]
    REVES = [(.0, (.37, .93, .16), E((.80, -.05, -.60), (-.5, -.5, -.6))), (.20, (.27, 1.20, .24), E((.72, .30, -.62), (-.4, .2, -.4))), (.40, (.12, 1.20, .54), E((.86, .10, .50), (-.5, .12, .85))), (.55, (-.24, 1.24, .62), E((-.04, .08, 1.0), (-.98, .18, .0))), (.72, (-.58, 1.36, .32), E((-.90, .30, .30), (-.3, .25, -.9))), (.84, (-.60, 1.42, .06), E((-.72, .52, -.46), (.3, .5, -.8)))]
    MAZO = [(.0, (-.60, 1.42, .06), E((-.72, .52, -.46), (.3, .5, -.8))), (.24, (-.27, 1.69, .02), E((.05, .20, -.98), (0, .97, .2))), (.42, (-.18, 1.62, .40), E((-.05, .84, .54), (0, -.54, .84))), (.56, (-.06, 1.10, .68), E((-.02, -.04, 1.0), (0, -1, -.04))), (.72, (.04, .70, .52), E((.12, -.62, .78), (.1, -.8, -.6))), (.82, (.05, .70, .44), E((.16, -.70, .70), (.1, -.7, -.7)))]
    vuelve = lambda K, s=1.0: K + [(s, HR, QR)]
    if quiero('quieto'):                                                                               # la guardia: respira corto, cambia el peso de pie y los ojos no paran quietos
        T = 2.8; m = Q(57); m.fps = 20.0; t = m.t; f1, f2 = np.sin(H * t / T), np.sin(H * 2 * t / T + .7); cu.suma(m, cu.bucle_n(de('Sword_Idle'), m.n, 2), .7, huesos=TRONCO[:5]); m.corre(.018 * f1, -.012 + .010 * f2, .010 * np.sin(H * t / T + 1.0)); m.gira('pelvis', Y, 2.5 * f1); m.gira('spine_02', X, 1.4 * f2); m.gira('spine_03', Zz, -1.6 * f1)
        dr = at(.018 * np.sin(H * t / T + .6), .016 * f2, .012 * np.sin(H * t / T - .5)); m.mano('r', HR + dr, CR); m.orienta('hand_r', cu.qmul(cu.qeje(X, 5 * cu.G * f2), cu.qmul(cu.qeje(Zz, 6 * cu.G * np.sin(H * t / T + 1.6)), np.broadcast_to(QR, (m.n, 4))))); m.mano('l', HL + at(.012 * np.sin(H * t / T - .8), .014 * np.sin(H * 2 * t / T - .4), .010 * f1), CL); m.orienta('hand_l', cu.qmul(cu.qeje(Zz, 4 * cu.G * f1), np.broadcast_to(QL, (m.n, 4))))
        oj = o_(t, (0, 0), (.55, 0), (.68, 1, 'a'), (1.25, 1), (1.38, -.8, 'a'), (2.0, -.8), (2.2, 0)); m.mira(at(.32 * oj, .05, 1), 1, ladea=4 * oj); fin(m, 'quieto', True)
    if quiero('quieto_2'):                                                                             # se cuida la espalda, y le da la vuelta a la hoja en la mano sin mirarla
        T = 3.4; m = Q(69); m.fps = 20.0; t = m.t; atr = o_(t, (.15, 0), (.50, 1, 'a'), (1.05, 1), (1.35, 0)); m.corre(-.02 * atr, .012 * atr, -.02 * atr); m.gira('pelvis', Y, -8 * atr); m.gira('spine_02', Y, -12 * atr); m.gira('spine_03', Y, -14 * atr); s = o_(t, (1.50, 0), (1.85, 1), (2.65, 1), (3.05, 0)); mo = o_(t, (1.78, 0, 'l'), (2.62, 1))
        T1, _ = m.mundo(); d = T1[:, I['spine_03']] - T0[I['spine_03']]; m.mano('r', HR + d + s[:, None] * [.02, .10, .08], CR); m.orienta('hand_r', cu.qmul(cu.qeje(Y, 14 * cu.G * s), np.broadcast_to(QR, (m.n, 4)))); m.mano('l', HL + d * .5 + atr[:, None] * [-.04, .03, -.05], CL); m.orienta('hand_l', QL); m.tuerce('arma_r', X, -720 * mo)
        m.mira(at(-1.5 * atr + .10 * s, .04 - .02 * atr, 1 - .95 * atr), 1, ladea=-5 * atr + 5 * s); fin(m, 'quieto_2', True); O['quieto_2']['bucle'] = False
    if quiero('alerta'):                                                                               # te vio: se agacha de golpe y te apunta con la hoja
        m = Q(28); t = m.t; a = o_(t, (.03, 0), (.16, 1, 'a'), (.60, .9), (.9, 0)); m.corre(.0 * a, -.060 * a, .05 * a); m.gira('spine_01', X, 5 * a); m.gira('spine_03', Y, 12 * a); w = o_(t, (.06, 0), (.24, 1, 'a'), (.62, 1), (.88, 0)); K = [gR(0), (.5, (-.36, 1.30, .38), E((-.35, .60, .72), (.2, -.7, .6))), (1, (-.17, 1.25, .60), E((-.06, .10, 1.0), (0, -1, .1)))]
        diestra(m, w, K); zurda(m, w, [gL(0), (1, HL + [.07, .03, -.20], tea((-.05, .98, -.15)))]); m.mira(at(.0 * t, .06 - .04 * a, 1), 1, ladea=-6 * a); fin(m, 'alerta')
    if quiero('caminar'):                                                                              # acecha: bajo, los pies casi sin ruido, la hoja atrás y la tea adelante
        T = .96; m = Q(33); m.fps = 32 / T; t = m.t; u = t / T; z_ = 1.32; v = z_ / T; cu.suma(m, cu.bucle_n(de('Walk_Loop'), m.n, 1), .55, huesos=TRONCO[:5]); P = dict(r=cu.vuelo(u, .0, .60, -.095, .40, 0, v, -16, .080, 30, T, 12), l=cu.vuelo(u, .5, .60, .085, .42, 0, v, 6, .080, 30, T, 12)); la = np.cos(H * (u - .28))
        m.corre(-.028 * la, -.020 + .020 * np.cos(H * (2 * u - .56)), .05 + .010 * np.cos(H * (2 * u - .1))); m.gira('pelvis', Y, 20 + 8 * np.cos(H * (u - .02))); m.gira('pelvis', Zz, 3.5 * la); m.gira('spine_02', X, 3); m.gira('spine_03', Y, -9 - 7 * np.cos(H * (u - .05))); T1, _ = m.mundo(); d = (T1[:, I['spine_03']] - T0[I['spine_03']]) * .8
        bal = np.cos(H * (u - .52)); m.mano('r', at(-.43 + .02 * la, .93 + .02 * np.cos(H * 2 * u), .02 + .10 * bal) + d, (-1, -.2, -.6)); m.orienta('hand_r', cu.qmul(cu.qeje(X, (5 * bal) * cu.G), np.broadcast_to(E((-.74, -.42, .50), (-.52, -.10, -.85)), (m.n, 4)))); m.mano('l', HL + at(.01 * la, .02 * np.cos(H * (2 * u - .3)), -.05 - .05 * bal) + d, CL); m.orienta('hand_l', cu.qmul(cu.qeje(Zz, 5 * cu.G * la), np.broadcast_to(QL, (m.n, 4))))
        m.mira(at(.10 * np.sin(H * u), .04, 1), 1); m.zancada = z_ * 2.19; cu.pisa(m, base, P, dict(l=(.16, 0, 1), r=(-.20, 0, 1)), esc=ESC); m.cierra(2); fin(m, 'caminar', True, vel=v, pisa_=False, pie_r=.01, pie_l=.5 * T)
    if quiero('correr'):                                                                               # corre echado adelante, la hoja barre atrás y la capa le vuela
        T = .62; m = Q(23); m.fps = 22 / T; t = m.t; u = t / T; z_ = 1.62; v = z_ / T; cu.suma(m, cu.bucle_n(de('Jog_Fwd_Loop'), m.n, 1), .5, huesos=TRONCO[:5]); P = dict(r=cu.vuelo(u, .0, .38, -.070, .36, 0, v, -6, .27, 40, T), l=cu.vuelo(u, .5, .38, .070, .36, 0, v, 4, .27, 40, T)); la = np.cos(H * (u - .18))
        P = {k: (q[0], q[1], q[2], q[3], q[4] + 34 * np.sin(np.pi * np.clip((((u - (0 if k == 'r' else .5)) % 1.0) - .38) / .62 * 1.25, 0, 1))) for k, q in P.items()}; m.corre(-.020 * la, -.040 + .040 * np.cos(H * (2 * u - .72)), .09); m.gira('pelvis', Y, 26 + 11 * np.cos(H * u)); m.gira('pelvis', X, 9); m.gira('spine_01', X, 5); m.gira('spine_02', X, 5); m.gira('spine_03', Y, -8 - 17 * np.cos(H * u)); T1, _ = m.mundo(); s3 = T1[:, I['spine_03']]; ba = np.cos(H * (u - .5))
        m.mano('r', s3 + at(-.38, -.22 + .05 * np.cos(H * 2 * u), -.20 + .13 * ba), (-.8, .3, -1)); m.orienta('hand_r', cu.qmul(cu.qeje(X, 14 * cu.G * ba), np.broadcast_to(E((-.72, .18, -.67), (-.66, -.20, .70)), (m.n, 4)))); m.mano('l', s3 + at(.30, -.02 - .03 * ba, .26 - .13 * ba), (1, -.6, -.2)); m.orienta('hand_l', cu.qmul(cu.qeje(X, (-14 - 6 * ba) * cu.G), np.broadcast_to(QL, (m.n, 4))))
        m.mira(at(.05 * np.sin(H * u), .06, 1), 1); m.zancada = z_ * 2.19; cu.pisa(m, base, P, dict(l=(.10, 0, 1), r=(-.12, 0, 1)), esc=ESC); m.cierra(2); fin(m, 'correr', True, vel=v, pisa_=False, cad={k: {**x, 'dureza': x['dureza'] * 1.5, 'freno': x['freno'] * 1.6} for k, x in CAD.items()}, pie_r=.008, pie_l=.5 * T)
    if quiero('huir'):                                                                                 # se le acabó el valor: corre erguido, mirando por encima del hombro
        T = .56; m = Q(21); m.fps = 20 / T; t = m.t; u = t / T; z_ = 1.72; v = z_ / T; cu.suma(m, cu.bucle_n(de('Sprint_Loop'), m.n, 1), .6, huesos=TRONCO[:5]); la = np.cos(H * (u - .18)); P = dict(r=cu.vuelo(u, .0, .34, -.075, .34, 0, v, -4, .30, 42, T), l=cu.vuelo(u, .5, .34, .075, .34, 0, v, 6, .30, 42, T)); P = {k: (q[0], q[1], q[2], q[3], q[4] + 40 * np.sin(np.pi * np.clip((((u - (0 if k == 'r' else .5)) % 1.0) - .34) / .66 * 1.2, 0, 1))) for k, q in P.items()}
        m.corre(-.018 * la, -.010 + .045 * np.cos(H * (2 * u - .72)), .05); m.gira('pelvis', Y, 26 + 14 * np.cos(H * u)); m.gira('spine_01', X, -4); m.gira('spine_02', X, -3); m.gira('spine_02', Y, 12); m.gira('spine_03', Y, 24 - 20 * np.cos(H * u)); T1, _ = m.mundo(); s3 = T1[:, I['spine_03']]; ba = np.cos(H * (u - .5)); m.mano('r', s3 + at(-.30, -.20 + .06 * ba, .02 + .24 * ba), (-.8, -.2, -1)); m.orienta('hand_r', cu.qmul(cu.qeje(X, -26 * cu.G * ba), np.broadcast_to(E((-.62, .46, .62), (-.60, -.76, .10)), (m.n, 4)))); m.mano('l', s3 + at(.30, -.14 - .06 * ba, .04 - .24 * ba), (.9, -.3, -1)); m.orienta('hand_l', cu.qmul(cu.qeje(X, (-20 + 22 * ba) * cu.G), np.broadcast_to(QL, (m.n, 4))))
        m.mira(at(1.0 + .1 * np.sin(H * u), .02, -.10), .85, cuello=.6); m.zancada = z_ * 2.19; cu.pisa(m, base, P, dict(l=(.10, 0, 1), r=(-.12, 0, 1)), esc=ESC); m.cierra(2); fin(m, 'huir', True, vel=v, pisa_=False, cad={k: {**x, 'dureza': x['dureza'] * 1.5, 'freno': x['freno'] * 1.6} for k, x in CAD.items()}, pie_r=.008, pie_l=.5 * T)
    for n, sg in (('rodear_l', 1), ('rodear_r', -1)):                                                  # da la vuelta alrededor tuyo sin bajar la guardia: cruza corto, nunca junta los pies
        if not quiero(n): continue
        T = .92; m = Q(29); m.fps = 28 / T; t = m.t; u = t / T; x_ = .78; v = sg * x_ / T; a0, b0 = (.0, .52) if sg > 0 else (.52, .0); P = dict(l=cu.vuelo(u, a0, .62, PL[0] + sg * .22, PL[1] - .02, v, 0, 14 * sg + 4, .060, 14, T), r=cu.vuelo(u, b0, .62, PR[0] + sg * .22 + .06, PR[1] + .02, v, 0, -40 + 10 * sg, .060, 14, T)); la = np.cos(H * (u - .1)); reb = np.cos(H * (2 * u - .5))
        m.corre(.030 * sg * np.sin(H * (2 * u)), -.030 + .016 * reb, 0); m.gira('pelvis', Zz, -4 * sg); m.gira('pelvis', Y, 5 * la); m.gira('spine_03', Zz, 4 * sg); m.gira('spine_03', Y, -4 * la); m.mano('r', HR + at(.02 * la, .020 * reb, .02 * la), CR); m.orienta('hand_r', cu.qmul(cu.qeje(X, 6 * cu.G * reb), np.broadcast_to(QR, (m.n, 4)))); m.mano('l', HL + at(-.01 * la, .018 * np.cos(H * (2 * u - .7)), .0), CL); m.orienta('hand_l', QL); m.mira(at(-.05 * sg, .05, 1), 1, ladea=-3 * sg)
        m.zancada = x_ * 2.19; cu.pisa(m, base, P, polo, esc=ESC); m.cierra(2); fin(m, n, True, pisa_=False, **{'pie_l': a0 * T + .01, 'pie_r': b0 * T + .01})
    if quiero('finta'):                                                                                # amaga el tajo, te ve reaccionar y se sale
        m = Q(26); t = m.t; a = o_(t, (.02, 0), (.20, 1, 'a'), (.30, 1), (.50, -.55), (.83, 0)); m.corre(0, -.040 * np.abs(a), .16 * np.maximum(a, 0) - .14 * np.maximum(-a, 0)); m.gira('pelvis', Y, 14 * np.maximum(a, 0)); m.gira('spine_02', X, 7 * a); s = o_(t, (0, 0), (.20, .30, 'a'), (.28, .33), (.48, .05), (.83, 0)); K = [gR(0), (.12, (-.47, 1.36, .16), E((-.45, .80, .15), (.3, -.1, .9))), (.33, (-.20, 1.30, .56), E((-.40, .45, .80), (.6, -.5, .6)))]; diestra(m, s, K)
        zurda(m, np.maximum(-a, 0), [gL(0), (.55, HL + [.05, .10, -.06], tea((-.05, .95, .20))), (1, HL + [.05, .10, -.06], tea((-.05, .95, .20)))]); m.mira(blanco, 1, ladea=6 * a); fin(m, 'finta', l=[(0, *PL), (.04, *PL), (.20, .13, .50, 4), (.30, .13, .50, 4), (.50, .13, .21, 6), (.62, .13, .21, 6), (.80, *PL)], r=[(0, *PR), (.34, *PR), (.54, -.30, -.29, -58), (.62, -.30, -.29, -58), (.83, *PR)], amaga=.20)
    def cuerpo_tajo(m, a, b):                                                                          # el cuerpo arma (a) y descarga (b): la cadera va primero y el hombro la sigue
        m.gira('pelvis', Y, -20 * a + 26 * b); m.gira('pelvis', X, -3 * a + 6 * b); m.gira('spine_01', Y, -6 * a + 7 * b); m.gira('spine_02', Y, -9 * a + 11 * b); m.gira('spine_03', Y, -11 * a + 15 * b); m.gira('spine_02', X, -5 * a + 9 * b); m.gira('spine_03', Zz, 7 * a - 8 * b); return m
    if quiero('atacar_1'):                                                                             # el tajo: arma atrás y arriba, se queda un instante y baja cruzado hasta el otro lado
        m = Q(28); t = m.t; a = o_(t, (0, 0), (.22, 1), (.29, 1), (.38, 0, 'g')); b = o_(t, (.24, 0), (.40, 1, 'g'), (.56, .9), (.88, 0)); m.corre(-.03 * a + .05 * b, .012 * a - .062 * b, -.08 * a + .20 * b); cuerpo_tajo(m, a, b); s = o_(t, (0, 0), (.22, .22), (.29, .25), (.36, .55, 'g'), (.45, .80, 'a'), (.58, .82), (.90, 1)); diestra(m, s, vuelve(TAJO), (-1, -.3, -.2))
        zurda(m, b, [gL(0), (1, HL + [.16, -.10, -.42], tea((.15, .95, -.25), (.35, .05, .93)))]); m.mira(blanco, 1, ladea=-5 * b); fin(m, 'atacar_1', l=[(0, *PL), (.20, *PL), (.35, .14, .60, 4), (.62, .14, .60, 4), (.84, *PL)], golpe=.36)
    if quiero('atacar_2'):                                                                             # el revés: junta la hoja en el hombro izquierdo y la abre de vuelta, con la cadera
        m = Q(29); t = m.t; a = o_(t, (0, 0), (.24, 1), (.30, 1), (.40, 0, 'g')); b = o_(t, (.26, 0), (.42, 1, 'g'), (.58, .9), (.92, 0)); m.corre(.03 * a - .04 * b, -.02 * a - .042 * b, -.05 * a + .18 * b); m.gira('pelvis', Y, 24 * a - 20 * b); m.gira('spine_01', Y, 7 * a - 6 * b); m.gira('spine_02', Y, 10 * a - 10 * b); m.gira('spine_03', Y, 13 * a - 14 * b); m.gira('spine_02', X, 8 * a + 1 * b); m.gira('spine_03', Zz, -6 * a + 6 * b)
        K = [gR(0), (.10, (-.12, 1.04, .46), E((.30, .55, .75), (.6, -.6, .4)))] + [(.10 + k[0] * .9 if k[0] else .16, k[1], k[2]) for k in REVES[1:]] + [(1, HR, QR)]; s = o_(t, (0, 0), (.24, .28), (.30, .31), (.38, .595, 'g'), (.48, .84, 'a'), (.60, .857), (.93, 1)); diestra(m, s, K, (-.9, -.6, -.1)); zurda(m, np.maximum(a, b), [gL(0), (1, HL + [.10, .06, -.26], tea((.10, .97, -.1), (.25, .1, .95)))]); m.mira(blanco, 1, ladea=5 * b)
        fin(m, 'atacar_2', l=[(0, *PL), (.22, *PL), (.36, .14, .55, 4), (.64, .14, .55, 4), (.86, *PL)], golpe=.38)
    if quiero('atacar_3'):                                                                             # te mete la zurda en la cara (la tea, la tabla o el cuchillo) y detrás viene el hachazo con un paso entero
        m = Q(37); t = m.t; j_ = o_(t, (.02, 0), (.12, -.35), (.21, 1, 'g'), (.30, .85), (.46, 0)); a = o_(t, (.20, 0), (.44, 1), (.50, 1), (.60, 0, 'g')); b = o_(t, (.46, 0), (.62, 1, 'g'), (.80, .92), (1.18, 0)); m.corre(.03 * j_, -.02 * np.abs(j_) + .035 * a - .13 * b, .10 * np.maximum(j_, 0) + .02 * a + .26 * b); m.gira('pelvis', Y, -16 * np.maximum(j_, 0) - 6 * a + 34 * b); m.gira('pelvis', X, -5 * a + 12 * b); m.gira('spine_02', X, -9 * a + 15 * b); m.gira('spine_03', X, -7 * a + 11 * b); m.gira('spine_03', Y, -16 * np.maximum(j_, 0) + 12 * b)
        zurda(m, o_(t, (0, .3), (.12, 0), (.21, 1, 'g'), (.30, .95), (.52, .30), (.62, .0), (.90, 0), (1.18, .3)), [(0, HL + [.03, -.02, -.24], tea((.05, .97, -.2))), (.3, HL, QL), (1, (.13, 1.30, .80), tea((-.12, .80, .58), (-.05, -.35, .93)))]); K = [gR(0)] + [(.06 + k[0] * .94 if k[0] else .08, k[1], k[2]) for k in MAZO[1:]] + [(1, HR, QR)]; s = o_(t, (.08, 0), (.44, .285), (.50, .31), (.59, .586, 'g'), (.68, .815, 'a'), (.82, .83), (1.20, 1)); diestra(m, s, K, (-.9, .1, .1))
        m.mira(at(0, .06 - .05 * b, 1), 1); fin(m, 'atacar_3', r=[(0, *PR), (.36, *PR), (.58, -.06, .70, -10), (.84, -.06, .70, -10), (1.14, *PR)], golpe=.59, zurda=.21)
    if quiero('combo'):                                                                                # los tres seguidos, sin volver a la guardia: cada uno nace de donde terminó el otro
        m = Q(69); t = m.t; a1 = o_(t, (0, 0), (.24, 1), (.30, 1), (.40, 0, 'g')); b1 = o_(t, (.26, 0), (.42, 1, 'g'), (.60, .85), (.74, 0)); a2 = o_(t, (.52, 0), (.72, .8), (.80, 0, 'g')); b2 = o_(t, (.70, 0), (.84, 1, 'g'), (1.02, .8), (1.20, 0)); a3 = o_(t, (.98, 0), (1.28, 1), (1.36, 1), (1.47, 0, 'g')); b3 = o_(t, (1.32, 0), (1.49, 1, 'g'), (1.72, .92), (2.24, 0))
        m.corre(-.03 * a1 + .04 * b1 - .03 * b2, .012 * a1 - .045 * b1 - .035 * b2 + .04 * a3 - .13 * b3, -.08 * a1 + .13 * b1 + .10 * b2 + .06 * a3 + .27 * b3); cuerpo_tajo(m, a1, b1); m.gira('pelvis', Y, 14 * a2 - 22 * b2 - 8 * a3 + 30 * b3); m.gira('spine_02', Y, 8 * a2 - 12 * b2); m.gira('spine_03', Y, 8 * a2 - 15 * b2 + 10 * b3); m.gira('pelvis', X, -5 * a3 + 12 * b3); m.gira('spine_02', X, 5 * a2 - 9 * a3 + 15 * b3); m.gira('spine_03', X, -7 * a3 + 11 * b3)
        K = TAJO + [(.82 + k[0], k[1], k[2]) for k in REVES[1:]] + [(1.66 + k[0], k[1], k[2]) for k in MAZO[1:]] + [(2.72, HR, QR)]; s = o_(t, (0, 0), (.24, .22), (.30, .25), (.37, .55, 'g'), (.47, .80, 'a'), (.60, .86), (.72, 1.05), (.80, 1.37, 'g'), (.90, 1.62, 'a'), (1.02, 1.68), (1.28, 1.90), (1.36, 1.94), (1.46, 2.22, 'g'), (1.56, 2.46, 'a'), (1.76, 2.48), (2.26, 2.72)); diestra(m, s, K, (-.95, -.2, -.1), va=.10 * b1 + .10 * b2 + .06 * a3 + .24 * b3)
        zurda(m, np.maximum(np.maximum(b1, .7 * np.maximum(a2, b2)), .9 * b3), [gL(0), (1, HL + [.14, -.04, -.36], tea((.15, .95, -.25), (.35, .05, .93)))]); m.mira(at(0, .06 - .05 * b3, 1), 1); fin(m, 'combo', l=[(0, *PL), (.20, *PL), (.36, .14, .58, 4), (.62, .14, .58, 4), (.78, .14, .70, 4), (1.90, .14, .70, 4), (2.16, *PL)], r=[(0, *PR), (.40, *PR), (.62, -.29, .02, -50), (1.18, -.29, .02, -50), (1.44, -.05, 1.04, -8), (1.80, -.05, 1.04, -8), (2.04, -.24, .10, -40), (2.26, *PR)], golpe=.37, golpe_2=.79, golpe_3=1.455)
    for n, sg in (('herido_f', -1), ('herido_b', 1)):                                                 # el golpe entra, se dobla y ya está volviendo a la guardia
        if not quiero(n): continue
        m = Q(12); m.fps = 11 / .36; t = m.t; a = o_(t, (0, 0), (.07, 1, 'a'), (.16, .5), (.36, 0)); b = o_(t, (.02, 0), (.12, 1, 'a'), (.22, .4), (.36, 0)); m.corre(.02 * a, -.035 * a, .10 * sg * a); m.gira('pelvis', X, 6 * sg * a); m.gira('spine_02', X, 15 * sg * a); m.gira('spine_03', X, 11 * sg * a); m.gira('spine_03', Y, 16 * a); m.gira('Head', X, 18 * sg * b); m.gira('Head', Zz, 9 * b); m.gira('upperarm_l', X, -26 * b); m.gira('upperarm_l', Zz, 20 * b); m.gira('lowerarm_l', X, -18 * b); m.gira('upperarm_r', Zz, -22 * b); m.gira('upperarm_r', X, -16 * sg * b); m.gira('hand_r', X, 22 * b)
        fin(m, n, r=[(0, *PR), (.36, *PR)] if sg > 0 else [(0, *PR), (.02, *PR), (.15, -.30, -.25, -58), (.22, -.30, -.25, -58), (.36, *PR)], l=[(0, *PL), (.02, *PL), (.14, .13, .41, 6), (.22, .13, .41, 6), (.36, *PL)] if sg > 0 else None)
    if quiero('aturdido'):                                                                             # no sabe dónde está: la hoja le cuelga y la cabeza le da vueltas
        T = 1.7; m = Q(52); t = m.t; u = t / T; c_, s_ = np.cos(H * u), np.sin(H * u); m.corre(.045 * c_, -.045 + .010 * np.cos(2 * H * u), .038 * s_ - .02); m.gira('pelvis', Zz, -5 * c_); m.gira('spine_01', X, 5 + 4 * s_); m.gira('spine_02', Zz, 6 * np.cos(H * (u - .08))); m.gira('spine_03', X, 9 + 5 * np.sin(H * (u - .1))); m.gira('neck_01', X, 12); m.gira('Head', Zz, 15 * np.cos(H * (u - .16))); m.gira('Head', X, 12 + 10 * np.sin(H * (u - .16))); T1, _ = m.mundo(); d = T1[:, I['spine_03']] - T0[I['spine_03']]
        m.mano('r', at(-.40, .84, .10) + d * 1.2 + at(.03 * np.cos(H * (u - .2)), 0, .03 * np.sin(H * (u - .2))), (-1, -.2, -.6)); m.orienta('hand_r', E((-.30, -.72, .62), (0, -.6, -.8))); m.mano('l', at(.17, 1.25, .36) + d + at(.02 * c_, .02 * s_, 0), (.9, -.8, 0)); m.orienta('hand_l', tea((-.30, .90, .30), (-.5, .35, .7))); fin(m, 'aturdido', True)
    if quiero('morir_1'):                                                                              # de frente: se le va la hoja de la guardia, da un paso ciego atrás y cae de espaldas
        m = Q(29); t = m.t; a = o_(t, (0, 0), (.09, 1, 'a'), (.30, .8), (.60, .9)); c_ = o_(t, (.28, 0), (.90, 1, 'g')); m.corre(-.02 * a, -.05 * a - .62 * c_, -.12 * a - .42 * c_); m.gira('pelvis', X, -7 * a - 62 * c_); m.gira('spine_01', X, -5 * a + 8 * c_); m.gira('spine_02', X, -14 * a + 14 * c_); m.gira('spine_03', X, -12 * a + 4 * c_); m.gira('spine_03', Y, 18 * a); m.gira('Head', X, -24 * a + 34 * c_); m.gira('upperarm_l', Zz, 42 * a); m.gira('upperarm_l', X, -44 * a); m.gira('lowerarm_l', X, -20 * a); m.gira('upperarm_r', Zz, -44 * a); m.gira('upperarm_r', X, -52 * a - 20 * c_); m.gira('hand_r', X, 40 * a)
        fin(m, 'morir_1', r=[(0, *PR), (.06, *PR), (.26, -.28, -.42, -50), (.9, -.28, -.42, -50)], l=[(0, *PL), (.40, *PL), (.92, .15, .34, 14, .10, -50)], cae=.86)
    if quiero('morir_2'):                                                                              # se mira la herida, se le doblan las rodillas y se va de cara
        m = Q(31); t = m.t; a = o_(t, (0, 0), (.14, 1, 'a'), (.9, 1)); k = o_(t, (.16, 0), (.44, 1, 'g'), (.56, .94), (1, 1)); c_ = o_(t, (.50, 0), (.98, 1, 'g')); m.corre(.0 * a, -.05 * a - .40 * k - .20 * c_, .04 * a + .05 * k + .28 * c_); m.gira('pelvis', X, 6 * a + 10 * k + 52 * c_); m.gira('spine_02', X, 12 * a - 6 * c_); m.gira('spine_03', X, 11 * a); m.gira('Head', X, 26 * a - 14 * c_); m.gira('spine_03', Zz, -9 * c_); T1, _ = m.mundo(); s3 = T1[:, I['spine_02']]; m.mano('l', s3 + [.03, .0, .20], (1, -.5, .2), a * .9); m.gira('upperarm_r', X, 26 * a); m.gira('lowerarm_r', X, 40 * a); m.gira('hand_r', X, 50 * k)
        fin(m, 'morir_2', l=[(0, *PL), (.16, *PL), (.50, .16, .12, 10, 0, 52), (1, .16, .06, 10, 0, 70)], r=[(0, *PR), (.10, *PR), (.46, -.20, -.10, -20, 0, 58), (1, -.20, -.16, -20, 0, 72)], rodillas=.44, cae=.95)
    # lo suyo antes de verte: junto a la fogata (el centro le queda a un metro), charlando o durmiendo
    PC = dict(l=[(0, .175, .300, 22, 0, 24)], r=[(0, -.180, .255, -24, 0, 27)]); polo_c = {'l': (.62, .5, .5), 'r': (-.62, .5, .5)}; tob = lambda K: [(k[0], k[1] - .150 * ESC * math.sin(k[3] * cu.G), k[2] - .150 * ESC * math.cos(k[3] * cu.G), *k[3:]) for k in K]; pega = lambda m: (lambda T1: T1[:, I['spine_03']] - T0[I['spine_03']])(m.mundo()[0])
    def agacha(m):                                                                                     # en cuclillas, los codos en las rodillas
        m.gira('pelvis', Y, 25); m.gira('pelvis', X, 9); m.gira('spine_01', X, 8); m.gira('spine_02', X, 8); m.gira('spine_03', X, 6); m.corre(.004, -.452, -.055); return m
    if quiero('cuclillas', 'cuclillas_sale', 'dormir_sale'):                                           # se frota las manos, las pone al fuego, y mira de reojo para atrás
        T = 3.0; m = Q(49); m.fps = 16.0; t = m.t; f2 = np.sin(H * 2 * t / T); fr = o_(t, (0, .6), (.12, 1), (1.20, 1), (1.42, 0), (2.70, 0), (3.0, .6)); ca = o_(t, (1.25, 0), (1.55, 1), (2.55, 1), (2.85, 0)); la = o_(t, (1.72, 0), (1.90, 1, 'a'), (2.42, 1), (2.62, 0)); ro = np.sin(H * 3.0 * t) * fr
        agacha(m); m.corre(.012 * np.sin(H * t / T), .006 * f2, .008 * ca); m.gira('spine_03', X, 1.6 * f2 - 3 * la); m.gira('spine_03', Y, 9 * la); m.gira('spine_02', Zz, 2 * ro); cu.pies(m, base, tob(PC['l']), tob(PC['r']), polo_c, esc=ESC); d = pega(m)
        for s_, k in (('l', 1), ('r', -1)): m.mano(s_, d + at(k * (.040 + .070 * ca), 1.000 + .012 * k * ro - .035 * ca + .012 * f2 * ca, .420 + .050 * k * ro + .075 * ca), (k * .9, -.8, -.2)); m.orienta(f'hand_{s_}', cu.qslerp(np.tile(punto_mano((-k * .62, .22, .75), (k * .15, .96, -.2)), (m.n, 1)), np.tile(punto_mano((-k * .10, .28, .95), (-k * .80, .55, .0)), (m.n, 1)), ca))
        m.mira(at(-1.15 * la, -.42 + .34 * la, 1.0 - .30 * la), 1, ladea=4 * la); fin(m, 'cuclillas', True, pisa_=False)
    if quiero('cuclillas_sale') and 'cuclillas' in O:                                                  # las manos van al piso a los lados, agarran lo suyo y se para en guardia
        m = cu.entre(esq, cu.postura(O['cuclillas']), (esq.q, np.zeros(3)), o_(np.arange(16) / 30, (.09, 0), (.46, 1))); t = m.t; a = o_(t, (0, 0), (.10, 1, 'a'), (.16, 1), (.34, 0)); b = o_(t, (.05, 0), (.22, 1, 'a'), (.5, 0)); m.gira('spine_02', X, 5 * a - 5 * b); d = pega(m)
        m.mano('r', at(-.34 - .04 * a, .10 + 0 * a, .16 + 0 * a), (-1, .2, -.5), a); m.orienta('hand_r', E((-.70, .10, .70), (-.5, -.8, -.3)), a); m.mano('l', at(.34 + .02 * a, .13 + 0 * a, .22 + 0 * a), (1, .1, -.4), a); m.orienta('hand_l', QL, np.maximum(a, o_(t, (.16, 0), (.4, 1)))); m.mira(at(.10 * a, .08 + 0 * a, 1), np.maximum(a, b)); cu.pies(m, base, tob([(0, *PC['l'][0][1:]), (.20, *PC['l'][0][1:]), (.42, *PL)]), tob([(0, *PC['r'][0][1:]), (.10, *PC['r'][0][1:]), (.34, *PR)]), polo, esc=ESC); fin(m, 'cuclillas_sale', pisa_=False)
    if quiero('charlar'):                                                                              # de pie, la hoja al hombro: cuenta algo con la zurda, señala para allá y se ríe
        T = 4.6; m = Q(70); m.fps = 15.0; t = m.t; w = t / T; f1, f2 = np.sin(H * w), np.sin(H * 3 * w + .6); g1 = o_(t, (.25, 0), (.55, 1, 'a'), (1.45, 1), (1.75, .2), (2.4, 0)); be = np.maximum(0, np.sin(H * 2.5 * (t - .62))) * o_(t, (.55, 0), (.65, 1), (1.38, 1), (1.5, 0)); se = o_(t, (1.62, 0), (1.92, 1, 'a'), (2.55, 1), (2.90, 0)); ri = o_(t, (2.86, 0), (3.10, 1, 'a'), (3.70, .9), (4.15, 0)); sac = np.abs(np.sin(H * 2.3 * (t - 2.9))) * ri; as_ = np.maximum(0, np.sin(H * 1.6 * (t - 4.1))) * o_(t, (4.1, 0), (4.2, 1), (4.45, 1), (4.6, 0))
        cu.suma(m, cu.bucle_n(de('Idle_Talking_Loop'), m.n, 1), .35, huesos=TRONCO[:5]); m.corre(-.026 + .020 * f1, .048 + .004 * f2 - .010 * sac, .010 - .020 * ri); m.gira('pelvis', Y, 19); m.gira('pelvis', X, -5); m.gira('pelvis', Zz, 3.5 - 1.5 * f1); m.gira('spine_01', X, -4); m.gira('spine_02', X, -5 - 5 * ri + 3 * sac); m.gira('spine_03', X, -3 - 5 * ri + 5 * sac); m.gira('spine_03', Zz, -3 + 1.5 * f1); m.gira('spine_03', Y, 10 * se - 4 * g1); m.gira('clavicle_l', Zz, 7 * sac); m.gira('clavicle_r', Zz, -7 * sac); d = pega(m)
        m.mano('r', d + at(-.255, 1.165 + .012 * sac, .205), (-.9, -.9, -.05)); m.orienta('hand_r', cu.qmul(cu.qeje(X, 2.5 * cu.G * f2), np.broadcast_to(E((-.10, .70, -.70), (.05, .70, .71)), (m.n, 4)))); P_ = at(.330 + .13 * se - .02 * g1, .985 + .165 * g1 + .20 * se - .055 * be + .03 * ri, .250 + .150 * g1 + .10 * se + .040 * be); m.mano('l', d + P_, (.9, -.8, -.25)); ql = cu.qslerp(np.tile(tea((.10, .985, .10), (.20, .05, .97)), (m.n, 1)), np.tile(tea((.42, .80, .42), (.55, -.10, .82)), (m.n, 1)), se); m.orienta('hand_l', cu.qmul(cu.qeje(X, (9 * be - 4 * g1) * cu.G), ql))
        m.mira(at(.10 * f1 + 1.05 * se, .03 - .10 * be + .42 * ri - .14 * sac - .14 * as_, 1.0 - .25 * se), 1, ladea=6 * g1 - 7 * ri); fin(m, 'charlar', True, l=[(0, .170, .165, 16)], r=[(0, -.150, .075, -26)])
    if quiero('dormir', 'dormir_sale'):                                                                # echado sobre el lado izquierdo, de cara al fuego, el brazo de almohada y la hoja a mano
        T = 3.4; q0 = esq.q.copy(); q0[:len(base.n)] = base.q; m = cu.Mov(esq, np.tile(q0, (35, 1, 1)), np.zeros((35, 3)), 10.0); t = m.t; pr = np.sin(H * t / T - .6); pf = np.sin(H * t / T - 1.3); m.r[:] = np.array([-.040, .152, -.030]) - esq.t[0]; m.r[:, 1] += .005 * pr; m.orienta('pelvis', cu.qmul(cu.qeje(Y, 7 * cu.G), cu.qmul(cu.qeje(Zz, -88 * cu.G), base.mundo()[1][0]))); ab = np.array([0, -1.0, 0])
        for h_, k in (('spine_01', 9), ('spine_02', 11), ('spine_03', 12), ('neck_01', 14), ('Head', 8)): m.gira(h_, ab, k)
        m.gira('spine_01', Zz, 2.5 + 1.2 * pr); m.gira('spine_02', Zz, 3 + 2.2 * pr); m.gira('spine_03', Zz, -7.5 * pr); m.gira('neck_01', Zz, 6 + 2.0 * pr); m.gira('Head', Zz, 9 + 2.0 * pf); m.gira('clavicle_r', ab, 16); m.gira('clavicle_r', Zz, 11.0 * pr); m.gira('clavicle_l', ab, -10)
        T1, _ = m.mundo(); hd = T1[:, I['Head']]; m.alcanza(('thigh_l', 'calf_l', 'foot_l'), at(-.520, .070, .005), (0, .05, 1)); m.alcanza(('thigh_r', 'calf_r', 'foot_r'), at(-.440, .085 + .003 * pr, .150), (.1, -.10, 1)); m.orienta('foot_l', cu.qmul(cu.qeje(Y, 30 * cu.G), cu.qmul(cu.qeje(Zz, -84 * cu.G), cu.pie_plano(base, 'l', 0, 34)))); m.orienta('foot_r', cu.qmul(cu.qeje(Y, 22 * cu.G), cu.qmul(cu.qeje(Zz, -78 * cu.G), cu.pie_plano(base, 'r', 0, 30))))
        m.mano('l', hd * [0, 0, 0] + at(hd[:, 0].mean() + .085, .040, hd[:, 2].mean() + .050), (.10, -.25, 1)); m.orienta('hand_l', punto_mano((.93, .0, -.36), (.30, .35, .88))); m.mano('r', at(.200, .062 + .006 * pr, .370), (-.35, .85, .30)); m.orienta('hand_r', E((-.62, .015, .78), (.78, .05, .62))); m.orienta('arma_l', cu.qnor(cu.qdem(np.stack([np.cross(u_([.8, .02, .6]), [0, 1.0, 0]), u_([.8, .02, .6]), [0, 1.0, 0]], 1)))); fin(m, 'dormir', True, pisa_=False)
    if quiero('dormir_sale') and 'dormir' in O and 'cuclillas' in O:                                   # abre los ojos de golpe, rueda sobre la mano y ya está de pie
        n = 30; t = np.arange(n) / 30; k = cu.postura(O['cuclillas'], 0); w1, w2 = o_(t, (.10, 0), (.44, 1)), o_(t, (.42, 0), (.90, 1)); a_ = cu.entre(esq, cu.postura(O['dormir']), k, w1); b_ = cu.entre(esq, k, (esq.q, np.zeros(3)), w2); m = cu.Mov(esq, np.where((t < .43)[:, None, None], a_.q, b_.q), np.where((t < .43)[:, None], a_.r, b_.r)); su = o_(t, (0, 0), (.08, 1, 'a'), (.22, .3), (.36, 0)); ap = o_(t, (.12, 0), (.26, 1), (.42, 1), (.60, 0)); tu = o_(t, (.44, 0), (.62, 1), (.95, 0)); m.corre(.03 * tu, .025 * su, .02 * tu); m.gira('spine_02', Zz, 9 * su); m.gira('spine_03', Zz, 12 * su); m.gira('Head', Zz, 18 * su); m.gira('spine_03', Y, -10 * tu); m.gira('spine_02', X, 6 * tu)
        m.mano('l', at(.37, .055, .235), (.9, .3, -.5), ap); m.orienta('hand_r', E((-.55, .25, .80), (-.4, -.8, -.3)), o_(t, (.10, 0), (.30, 1), (.55, 1), (.80, 0))); m.orienta('hand_l', QL, w2); m.mira(at(.55 * o_(t, (.40, 0), (.55, 1), (.72, -.8), (.95, 0)), .06 + 0 * t, 1), o_(t, (.24, 0), (.42, 1))); s = .43; K = lambda c_, d_, t0, t1: [(0, *c_[0][1:]), (t0, *c_[0][1:]), (t1, *d_)]; q = m.q.copy(); r_ = m.r.copy(); cu.pies(m, base, tob(K(PC['l'], PL, .62, .88)), tob(K(PC['r'], PR, .48, .74)), polo, esc=ESC); j = [I[x] for x in ('thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r')]; v = o_(t, (.26, 0), (.44, 1)); m.q[:, j] = cu.qslerp(q[:, j], m.q[:, j], np.repeat(v[:, None], len(j), 1)); fin(m, 'dormir_sale', pisa_=False, cad={k_: ({**x_, 'dureza': .16, 'freno': 7.0, 'tope': -.12, 'vmax': 4.0} if k_ in ('tela_a', 'tela_b', 'tela_c', 'tela_d') else x_) for k_, x_ in CAD.items()})
    orden = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'atacar_3', 'combo', 'rodear_l', 'rodear_r', 'finta', 'huir', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2', 'cuclillas', 'cuclillas_sale', 'charlar', 'dormir', 'dormir_sale']; return {n: O[n] for n in orden if n in O}
CUELGAN = {**{f'tela_{a}': dict(rigidez=22, peso=1.0, viento=.8, freno=.4, grupo=[7]) for a in 'abcd'}, **{f'tela_{a}': dict(rigidez=30, peso=1.2, viento=.3, freno=.45, grupo=[5]) for a in 'fghi'}, 'tela_estola': dict(rigidez=20, peso=.8, viento=.7, freno=.35), 'tela_punta': dict(rigidez=46, peso=.6, viento=.3, freno=.5)}
def paso_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)
FICHA = dict(
    talla=1.0, alto=1.70, peso=.85, apagaEn=dict(cuclillas=[1, 2, 3, 4], dormir=[1, 2]), vuelveEn=dict(cuclillas_sale=.20, dormir_sale=.30), notaApaga='en cuclillas las manos van libres (lo suyo está en el piso) y dormido la tea está apagada: vuelven en esa parte de la salida, cuando la mano ya las agarró', grupos=GRUPOS, nota='El salteador del páramo. Los tres cuerpos usan los mismos clips: la zurda pega con lo que lleve (la tea, la tabla o el cuchillo).',
    variantes=VARIANTES, luces=dict(luz_antorcha=dict(color=[5.2, 2.1, .52], alcance=10, tipo='antorcha', llama=.15, grupo=1, nota='solo con el grupo 1; el hueso está en medio de la llama (que la dibuja el juego)')),
    acciones=dict(quieto=paso_('quieto', .22), espera=paso_('quieto_2', .22, cada=[7, 16], nota='se cuida la espalda y le da la vuelta a la hoja'), alerta=paso_('alerta', .08),
        atacar=[paso_('atacar_1', .07, nota='tajo cruzado'), paso_('atacar_2', .07, nota='revés: si viene justo detrás del 1, encadena'), paso_('atacar_3', .08, nota='la zurda a la cara (evento zurda) y el hachazo con un paso entero')], combo=paso_('combo', .08, nota='los tres seguidos, 2,3 s: golpe, golpe_2 y golpe_3. Para un ataque largo'),
        rodear=dict(izquierda=paso_('rodear_l', .14), derecha=paso_('rodear_r', .14)), finta=paso_('finta', .06, nota='amaga (evento amaga) y se sale: entre ataque y ataque'), huir=paso_('huir', .14, nota='con poca vida'),
        cuclillas=paso_('cuclillas', .35, sale='cuclillas_sale', nota='frente a la fogata (a un metro): se frota las manos, las pone al fuego y mira de reojo'), charlar=paso_('charlar', .35, nota='cuenta algo con la zurda, señala y se ríe'), dormir=paso_('dormir', .35, sale='dormir_sale', nota='de lado, la cabeza hacia su izquierda, de cara al fuego'),
        herido=dict(frente=paso_('herido_f', .04), espalda=paso_('herido_b', .04)), aturdido=paso_('aturdido', .12), morir=[paso_('morir_1', .07, nota='de espaldas'), paso_('morir_2', .07, nota='de rodillas y de cara')]),
    marchas=[dict(clip='caminar', hasta=4.0, nota='acecha'), dict(clip='correr', desde=4.0), dict(clip='rodear_l', suelta=True, lado=1, nota='de costado: la zancada es hacia su izquierda'), dict(clip='rodear_r', suelta=True, lado=-1), dict(clip='huir', suelta=True)], mezclaMarchas=.16)

def carne(h=0.0036):
    esq, base = esqueleto(); O = {}
    for n in ('jubon', 'flaco'): c = cuerpo(n); V, N, T, tg = c.malla(h); V, N = C.pliega(V, N, T, tramos_tela(c, n)); O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'tg{n}': tg})
    for n, fn, k in (('capucha', capucha, .75), ('cara', cara, .55), ('panuelo', panuelo, .62), ('manos', manos, .62)): c = C.Carne(esq, base, ESC); fn(c); V, N, T, tg = c.malla(h * k); O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'tg{n}': tg})
    np.savez(f'{D}/carne.npz', **O)

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'carne'
    if q == 'carne':
        h = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0036; carne(h); Z = np.load(f'{D}/carne.npz')
        J = lambda *a: [(Z['V' + n], Z['N' + n], Z['T' + n], co) for n, co in a]; piel, vino, piz, ox = c3(.62, .48, .40), c3(.36, .18, .19), c3(.36, .40, .46), c3(.58, .24, .16)
        for cual in ('jubon', 'flaco'): crudo(J((cual, vino), ('capucha', piz), ('cara', piel), ('panuelo', ox), ('manos', piel)), f'{D}/carne_{cual}.png', k=5)
    if q == 'tela':
        tela(); Z, X = np.load(f'{D}/carne.npz'), np.load(f'{D}/tela.npz'); J = lambda *a: [(Z['V' + n], Z['N' + n], Z['T' + n], co) for n, co in a]; piel, vino, piz, ox = c3(.62, .48, .40), c3(.36, .18, .19), c3(.36, .40, .46), c3(.58, .24, .16)
        T1 = C.caras(*X['cn'])[1]; T2 = C.caras(*X['fn'], cerrada=True)[1]; crudo(J(('jubon', vino), ('capucha', piz), ('cara', piel), ('panuelo', ox), ('manos', piel)) + [(X['capa'], C.normales_de(X['capa'], T1), T1, piz * .9), (X['falda'], C.normales_de(X['falda'], T2), T2, vino * 1.2)], f'{D}/tela.png', k=5)
    if q == 'armar':
        import pickle; L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L})
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(X[0], X[1], X[2], X[3], X[4], f'{D}/v_{v["n"]}.png', k=6)
    if q == 'exportar':
        import pickle; L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); solo = sys.argv[2].split(',') if len(sys.argv) > 2 else None; K = clips(esq, cu.esqueleto_ual(), solo)
        if solo: import leer_c3d as lc; vie = lc.Cuerpo(SALE); K = {**{n: dict(n=n, q=q, r=r, dur=k['dur'], fps=k['fps'], bucle=k['bucle'], ev=k['ev'], **({'zancada': k['zancada']} if 'zancada' in k else {})) for n, (k, r, q) in vie.clips.items()}, **K}
        K = list(K.values()); C.escribe_c3d(SALE, 'bandido', L, esq, K, 1.70, dict(cadenas=C.ficha('bandido', esq, FICHA, CUELGAN, K)))
    if q == 'retrato':
        import pickle, leer_c3d as lc; L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); v = next(v for v in VARIANTES if v['n'] == (sys.argv[2] if len(sys.argv) > 2 else 'antorcha')); m, t = (sys.argv[3] if len(sys.argv) > 3 else 'quieto:0.3').split(':'); k, r, qq = lc.Cuerpo(SALE).clips[m]; i = min(int(float(t) * k['fps']), k['cuadros'] - 1); C.retrato(L, esq, sys.argv[5] if len(sys.argv) > 5 else f'{D}/retrato.png', v['grupos'], qq[i], r[i], float(sys.argv[4]) if len(sys.argv) > 4 else 28, expo=float(C.os.environ.get('EXPO', .8)))
