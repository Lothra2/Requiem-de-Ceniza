"""El saqueador de Sahrim (acto 2, 28 dic 2026): gente viva que se vendió por sed. Turbante, trapo en la cara y gafas de hueso para el sol: lo único claro y quieto que se les ve es esa tabla blanca con dos ranuras negras. La piel
cuarteada como el fondo del oasis, y encima de cada uno lo que sacó de una tumba.

    TMP3D=/tmp/w/acto3d/gente2 $PY saqueador.py carne | armar | clips [clip,clip]

Cuatro con los mismos huesos y los mismos clips (se mueven como el salteador del páramo: ver bandido.py): `hoja`, el hombre de la hoja curva y la adarga; `cuchillos`, la mujer de los dos cuchillos; `bulto`, el que carga a la
espalda todo lo robado, con un pico y un candil; y `capitan`, el que se puso encima el collar y la diadema de una reina (el campeón)."""
import sys, os, math, pickle, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, f, QUITA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, cel, campo_de, curva, hondo, tapa, punto_mano, manto
import vendas as VE, gente as G, bandido as B
from momia import Lote, local_de
from vendas import n3, gf
D = f'{C.TMP}/saqueador'; os.makedirs(D, exist_ok=True); B.KC = 1.32; ESC, KC, KM = B.ESC, B.KC, B.KM; SALE = f'{C.RAIZ}/acto1/cuerpos/saqueador.c3d'; c3 = n3; TAU = 2 * math.pi
_E = None
def base_():
    global _E
    if _E is None: _E = B.esqueleto()
    return _E
def carne_(): e, b = base_(); return C.Carne(e.copia(), b, ESC)
def marco(c): return B.marco_cabeza(c)
def anillo(c, b, y, r, g, s, k=.006, tag=0, tuerce=0.0, n=13, z=0.0): c.tubo([c.m(b, (r * math.cos(t), y + tuerce * math.sin(t + .6), z + r * math.sin(t)), s) for t in np.linspace(0, TAU, n)], g * c.e, k=k, tag=tag)

# ---------------------------------------------------------------- las masas
def piernas(c, g=1.0):
    """Zaragüelles anchos metidos en las vendas de la canilla, y sandalias."""
    m, w, e = c.m, c.w, c.e; c.huevo(w('pelvis', (0, .935, -.012)), n3(.150, .105, .118) * e * g, c.giro_w('pelvis'), k=.05, tag=8)
    for s in (1, -1):
        R, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(m('thigh', (.016, .02, -.004), s), n3(.080, .095, .086) * e * g, R, k=.05, tag=8); c.cap(m('thigh', (.004, .04, 0), s), m('thigh', (0, 1, .002), s), .083 * e * g, .073 * e * g, k=.04, tag=8); c.huevo(m('thigh', (.012, .64, -.006), s), n3(.084, .17, .084) * e * g, R, k=.05, tag=8); c.huevo(m('calf', (.004, .10, -.010), s), n3(.077, .100, .078) * e * g, A, k=.045, tag=8)
        c.cap(m('calf', (0, .22, -.008), s), m('calf', (0, .97, -.004), s), .053 * e, .036 * e, k=.006, tag=1)
        for i in range(6): anillo(c, 'calf', .33 + .110 * i, .0545 - .0036 * i, .0105, s, .005, 1, .030 * (1 if i % 2 else -1), 11, -.007)
        C.pie_desnudo(c, s, 1.10); B_ = c.giro_w('foot', s); W = lambda x, y, z: w('foot', (.089 + x, y, z), s); Bo = lambda x, y, z: w('ball', (.089 + x, y, z), s); up = B_ @ n3(0, 1, 0)
        c.cap(W(0, .006, -.072), W(.002, .007, .040), .037 * e, .040 * e, k=.003, tag=6, chata=(up, 3.2)); c.cap(W(.002, .007, .040), Bo(.008, .007, .150), .040 * e, .045 * e, k=.004, tag=6, chata=(up, 3.6))
        c.tubo([W(-.040, .016, .050), W(-.012, .062, .040), W(.022, .058, .036), W(.050, .016, .040)], .0085 * e, k=.003, tag=7); c.tubo([W(-.034, .020, -.030), W(-.026, .085, -.010), W(.004, .100, .004), W(.034, .078, -.014), W(.036, .020, -.034)], .0080 * e, k=.003, tag=7)
def cuello(c, r0=.066, r1=.054, tag=5): h, R = marco(c); c.cap(c.w('spine_03', (0, 1.455, -.034)), h((0, -.050, -.016)), r0 * c.e, r1 * c.e, k=.030, tag=tag)
def torso_a(c, g=1.0):
    """La túnica cruzada, con las mangas arremangadas."""
    w, m, e = c.w, c.m, c.e; F = lambda b: (c.giro_w(b) @ n3(0, 0, 1), 1.40)
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .905, .158), ('spine_01', 1.060, .148), -.012), (('spine_01', 1.060, .148), ('spine_02', 1.200, .156), -.010), (('spine_02', 1.200, .156), ('spine_03', 1.360, .182), -.010), (('spine_03', 1.360, .182), ('spine_03', 1.450, .150), -.022)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e * g, r1 * e * g, k=.045, chata=F(b0))
    for s in (1, -1):
        c.huevo(w('spine_03', (.078, 1.360, .058), s), n3(.082, .074, .056) * e, c.giro_w('spine_03'), k=.05); c.huevo(w('clavicle', (.150, 1.455, -.034), s), n3(.074, .054, .070) * e, c.giro_w('clavicle', s), k=.045); R, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s)
        c.huevo(m('upperarm', (.006, .06, 0), s), n3(.070, .090, .070) * e, R, k=.035); c.cap(m('upperarm', (0, .05, 0), s), m('upperarm', (0, 1, 0), s), .062 * e, .066 * e, k=.02); c.huevo(m('lowerarm', (0, .02, -.008), s), n3(.066, .070, .068) * e, A, k=.03); c.cap(m('lowerarm', (0, 0, -.004), s), m('lowerarm', (0, .24, -.006), s), .064 * e, .069 * e, k=.02); anillo(c, 'lowerarm', .265, .063, .0150, s, .010, 0, .02)
        antebrazo(c, s)
    cuello(c); c.tubo([w('spine_03', (.066, 1.500, -.030)), w('spine_03', (.050, 1.440, .066)), w('spine_03', (.006, 1.320, .124)), w('spine_02', (-.062, 1.200, .124)), w('spine_01', (-.120, 1.080, .070))], n3(.010, .0125, .0125, .0115, .010) * e, k=.010, tag=1); c.tubo([w('spine_03', (-.066, 1.500, -.030)), w('spine_03', (-.052, 1.440, .066)), w('spine_03', (-.012, 1.335, .118))], n3(.010, .012, .010) * e, k=.010, tag=1)
def antebrazo(c, s, g=1.0, tag=5): m, e = c.m, c.e; A = c.giro_m('lowerarm', s); c.cap(m('lowerarm', (0, .10, 0), s), m('lowerarm', (0, 1.02, 0), s), .042 * e * g, .0275 * e * g, k=.008, tag=tag); c.huevo(m('lowerarm', (.004, .36, .004), s), n3(.043, .095, .041) * e * g, A, k=.02, tag=tag)
def torso_b(c):
    """La mujer: el jubón corto sin mangas, los brazos al aire con vendas en las muñecas."""
    w, m, e = c.w, c.m, c.e; F = lambda b: (c.giro_w(b) @ n3(0, 0, 1), 1.32); R3 = c.giro_w('spine_03')
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .920, .146), ('spine_01', 1.060, .114), -.012), (('spine_01', 1.060, .114), ('spine_02', 1.200, .124), -.010), (('spine_02', 1.200, .124), ('spine_03', 1.350, .148), -.014), (('spine_03', 1.350, .148), ('spine_03', 1.440, .118), -.026)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e, r1 * e, k=.040, chata=F(b0))
    for s in (1, -1):
        c.huevo(w('pelvis', (.080, .930, -.034), s), n3(.084, .092, .098) * e, c.giro_w('pelvis'), k=.05); c.huevo(w('spine_03', (.060, 1.318, .080), s), n3(.057, .054, .054) * e, R3, k=.030); c.huevo(w('clavicle', (.146, 1.452, -.034), s), n3(.052, .042, .052) * e, c.giro_w('clavicle', s), k=.035); R = c.giro_m('upperarm', s)
        c.huevo(m('upperarm', (.004, .05, 0), s), n3(.046, .070, .047) * e, R, k=.022, tag=5); c.cap(m('upperarm', (0, .02, 0), s), m('upperarm', (0, 1, 0), s), .041 * e, .034 * e, k=.018, tag=5); c.huevo(m('upperarm', (0, .50, .010), s), n3(.037, .085, .036) * e, R, k=.02, tag=5); c.huevo(m('lowerarm', (0, 0, -.004), s), n3(.036, .038, .036) * e, c.giro_m('lowerarm', s), k=.016, tag=5); antebrazo(c, s, .88)
        for i in range(6): anillo(c, 'lowerarm', .44 + .090 * i, .0365 - .0022 * i, .0080, s, .004, 1, .022 * (1 if i % 2 else -1), 10)
    cuello(c, .056, .047)
def torso_c(c):
    """El que carga: el pecho al aire, ancho, la panza de agua y la piel cuarteada."""
    w, m, e = c.w, c.m, c.e; F = lambda b: (c.giro_w(b) @ n3(0, 0, 1), 1.38); R3 = c.giro_w('spine_03')
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .915, .164), ('spine_01', 1.070, .156), -.010), (('spine_01', 1.070, .156), ('spine_02', 1.210, .160), -.010), (('spine_02', 1.210, .160), ('spine_03', 1.360, .184), -.012), (('spine_03', 1.360, .184), ('spine_03', 1.450, .160), -.026)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e, r1 * e, k=.045, chata=F(b0), tag=5)
    c.huevo(w('spine_01', (0, 1.075, .060)), n3(.112, .098, .075) * e, c.giro_w('spine_01'), k=.05, tag=5)
    for s in (1, -1):
        c.huevo(w('spine_03', (.076, 1.350, .072), s), n3(.082, .052, .050) * e, R3, k=.026, tag=5); c.huevo(w('clavicle', (.150, 1.456, -.034), s), n3(.078, .056, .072) * e, c.giro_w('clavicle', s), k=.045, tag=5); c.cap(w('spine_03', (.110, 1.480, -.050), s), w('neck_01', (.030, 1.560, -.040), s), .046 * e, .042 * e, k=.04, tag=5); R = c.giro_m('upperarm', s)
        c.huevo(m('upperarm', (.010, .07, 0), s), n3(.066, .092, .064) * e, R, k=.030, tag=5); c.cap(m('upperarm', (0, .04, 0), s), m('upperarm', (0, 1, 0), s), .055 * e, .045 * e, k=.02, tag=5); c.huevo(m('upperarm', (0, .52, .016), s), n3(.050, .095, .046) * e, R, k=.02, tag=5); c.huevo(m('lowerarm', (0, 0, -.006), s), n3(.047, .046, .046) * e, c.giro_m('lowerarm', s), k=.018, tag=5); antebrazo(c, s, 1.22)
        for i in range(4): anillo(c, 'lowerarm', .66 + .075 * i, .0405 - .0020 * i, .0085, s, .004, 1, .018, 10)
    cuello(c, .076, .062)
def cabeza(c, barba=False):
    """La cara que casi no se ve: sienes, nariz y quijada. El que carga trae el trapo abajo: la barba y los labios partidos."""
    h, R = marco(c); e = KC * c.e; H = lambda p, r, s=1, **k: c.huevo(h(p, s), n3(*r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.asarray(r, float) * e, **k)
    H((0, .026, -.008), (.0760, .0900, .0900), k=.03, tag=5); H((0, -.048, .026), (.0560, .0560, .0560), k=.03, tag=5)
    if barba:
        T(((0, .006, .084), (0, -.018, .100), (0, -.032, .104)), (.010, .012, .014), k=.012, tag=5); [H((.020, -.044, .076), (.026, .022, .020), s, k=.016, tag=5) for s in (1, -1)]; T(((-.019, -.0655, .0800), (0, -.0690, .0880), (.019, -.0655, .0800)), .0062, k=.003, tag=3); T(((-.017, -.0560, .0830), (0, -.0555, .0900), (.017, -.0560, .0830)), .0052, k=.003, tag=2); T(((-.016, -.0740, .0790), (0, -.0790, .0850), (.016, -.0740, .0790)), .0058, k=.003, tag=2)
        r = np.random.default_rng(5)
        for i in range(11): a = -1.25 + 2.5 * i / 10; p = n3(math.sin(a) * .060, -.074 - .016 * math.cos(a), .012 + .060 * math.cos(a)); T((p + n3(0, .024, -.004), p + n3(0, -.014, .010), p + n3(-.012 * math.sin(a), -.056 - .034 * math.cos(a) + r.normal(0, .006), .022 * math.cos(a) + .004)), (.0150, .0150, .0040), k=.008, tag=9)
        T(((-.030, -.0500, .0720), (-.010, -.0450, .0920), (.010, -.0450, .0920), (.030, -.0500, .0720)), (.005, .0075, .0075, .005), k=.004, tag=9)
def turbante(c, cual='a'):
    """Vueltas y vueltas que se cruzan en la frente; echado para atrás, que de arriba se le vean las gafas."""
    h, R = marco(c); e = KC * c.e; R = R @ f.rot((1, 0, 0), math.radians(-17)); h0 = h((0, .046, -.020)); P = lambda q: h0 + R @ (np.asarray(q, float) * e); c.huevo(P((0, .010, 0)), n3(.100, .070, .108) * dict(a=1.0, b=.90, c=.92)[cual] * e, R, k=.02)
    V = dict(a=((-.014, .104, .108, .0190, .016, .010), (.006, .120, .120, .0235, -.022, .004), (.028, .124, .124, .0250, .024, -.004), (.050, .110, .112, .0240, -.020, .004), (.070, .084, .088, .0225, .012, .008), (.084, .052, .056, .0205, -.008, .000)), b=((-.014, .094, .100, .0155, .012, .012), (.006, .102, .110, .0175, -.018, .004), (.028, .102, .112, .0180, .018, -.004), (.050, .084, .096, .0175, -.014, .000)), c=((-.010, .096, .102, .0175, .012, .010), (.010, .102, .112, .0200, -.016, .002), (.032, .094, .104, .0195, .014, .000), (.050, .068, .078, .0185, -.008, .000)))[cual]
    for i, (y, rx, rz, gr, la, fr) in enumerate(V): c.tubo([P((math.sin(a) * rx, y + la * math.sin(a) + fr * math.cos(a), math.cos(a) * rz)) for a in np.linspace(0, TAU, 19)], gr * e, k=.005, tag=i % 2)
    if cual == 'a': c.tubo([P((.040, .044, .112)), P((.022, .082, .096)), P((-.006, .108, .050))], n3(.013, .019, .014) * e, k=.006, tag=1)                       # la punta metida por delante
    if cual == 'b': h_ = lambda p: h(p); c.huevo(h_((0, -.004, -.098)), n3(.054, .058, .048) * e, k=.03, R=R); c.tubo([h_((math.sin(a) * .050, -.006 + .046 * math.cos(a), -.108 - .02 * abs(math.cos(a)))) for a in np.linspace(0, TAU, 13)], .012 * e, k=.006, tag=1)      # el nudo de la nuca
def panuelo(c, cual='a'):
    """El trapo de la cara, tenso sobre la nariz y con la punta al pecho, y las vueltas flojas del cuello."""
    h, R = marco(c); e = KC * c.e; w = c.w; H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), n3(*r) * e, R if G is None else R @ G, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.asarray(r, float) * e, **k)
    if cual != 'c':
        H((0, -.046, .022), (.0740, .0540, .0720), k=.02); H((0, -.0420, .0560), (.0500, .0380, .0440), k=.030); H((0, -.0840, .0340), (.0540, .0320, .0540), k=.030); T(((0, -.0160, .0900), (0, -.0400, .1020)), (.0130, .0155), k=.022)
        for s in (1, -1): T(((.0740, -.0180, .0150), (.0560, -.0260, .0640), (.0200, -.0270, .0920)), (.0062, .0058, .0046), s, k=.010); T(((.0760, -.0400, .0050), (.0600, -.0620, .0530), (.0220, -.0700, .0850)), (.0064, .0068, .0052), s, k=.012); T(((.0690, -.0600, .0050), (.0530, -.0880, .0400), (.0180, -.1000, .0700)), (.0062, .0072, .0052), s, k=.012)
        if cual == 'a': H((.002, -.1180, .0640), (.0540, .0480, .0110), G=f.rot((1, 0, 0), math.radians(6)), k=.016); c.cap(h((.004, -.1300, .0660)), h((.012, -.2000, .0640)), .0310 * e, .0050 * e, k=.014, chata=(R @ n3(0, .10, 1.0), 2.6))
        H((0, .020, -.024), (.0800, .0660, .0780), k=.004, op=QUITA)
    e = c.e; L = dict(a=((1.520, .098, .020, 0), (1.488, .118, .022, .8)), b=((1.545, .080, .020, 0), (1.512, .096, .024, .7), (1.474, .124, .024, 1.6)), c=((1.522, .106, .022, 0), (1.486, .130, .026, .9), (1.500, .118, .024, 2.0)))[cual]
    for y, r, g, a0 in L: c.tubo([w('spine_03', (math.sin(a) * r, y - .040 * math.cos(a) + .010 * math.sin(2 * a + a0), -.030 + math.cos(a) * r * .98)) for a in np.linspace(0, TAU, 19)], g * e, k=.012, tag=1)
    if cual == 'c': c.tubo([w('spine_03', (-.050, 1.450, .098)), w('spine_03', (-.020, 1.395, .142)), w('spine_03', (.010, 1.330, .150))], n3(.034, .038, .010) * e, k=.02, tag=0)
def manos(c):
    for s in (1, -1): C.mano(c, s, B.PUNO, KM, .4, una=0, gordo=1.05, pulgar=B.PULGAR_P)
CARNES = dict(piernas=(piernas, 1), torso_a=(torso_a, 1), torso_b=(torso_b, 1), torso_c=(torso_c, 1), cara=(cabeza, .62), cara_c=(lambda c: cabeza(c, True), .55), turbante_a=(lambda c: turbante(c, 'a'), .75), turbante_b=(lambda c: turbante(c, 'b'), .75), turbante_c=(lambda c: turbante(c, 'c'), .75), panuelo_a=(lambda c: panuelo(c, 'a'), .75), panuelo_b=(lambda c: panuelo(c, 'b'), .75), panuelo_c=(lambda c: panuelo(c, 'c'), .8), manos=(manos, .62))
def tramos(c, n):
    m, L = c.m, []
    for s in (1, -1):
        if n == 'piernas': L += [(m('thigh', (0, .10, 0), s), m('thigh', (0, .98, 0), s), .086, .0075, .052, 1.0), (m('calf', (0, -.10, 0), s), m('calf', (0, .24, 0), s), .080, .0080, .030, .8)]
        if n == 'torso_a': L += [(m('upperarm', (0, .22, 0), s), m('upperarm', (0, 1, 0), s), .066, .0070, .034, .9), (m('lowerarm', (0, -.05, 0), s), m('lowerarm', (0, .24, 0), s), .066, .0070, .026, .7)]
    if n in ('torso_a', 'torso_b'): L.append((c.w('pelvis', (0, .92, -.01)), c.w('spine_02', (0, 1.26, -.01)), .16, .0055, .045, .5))
    return L
def carne(h=.0040):
    O = {}
    for n, (fn, k) in CARNES.items():
        c = carne_(); fn(c); V, N, T, tg = c.malla(h * k)
        if tramos(c, n): V, N = C.pliega(V, N, T, tramos(c, n), 1.0, 700)
        O.update({f'V_{n}': V, f'N_{n}': N, f'T_{n}': T, f'g_{n}': np.round(tg[:, 0] if np.ndim(tg) > 1 else tg).astype(int)})
    np.savez(f'{D}/carne.npz', **O)

# ---------------------------------------------------------------- las faldas: el vuelo de la túnica, el pareo de ella y el taparrabo del que carga. Tres largos, las mismas seis cadenas
ANGS = np.array([38, 88, 140, 220, 272, 322.0]); FAL = [f'tela_f{x}' for x in 'abcdef']; Y0F, Y1F = 1.010, .400
def molde(n):
    """Las piernas y el tronco sobre los que se apoya la tela."""
    c = carne_(); piernas(c); dict(a=torso_a, b=torso_b, c=torso_c)[n](c); return c
def falda(c, campo, y1=Y1F, y0=Y0F, vuelo=.085, frunces=9, hondo_=.017, a0=20, a1=340, nu=64, nv=13, s0=1, pica=.02, off=.014):
    """Cae de la cintura, se apoya en los muslos sin meterse entre las piernas y se abre en ondas. Da la grilla, los ángulos (grados, 0 adelante, crece a su izquierda) y qué tan abajo va cada punto (0 a 1 en el largo mayor)."""
    from scipy.spatial import ConvexHull
    th = np.linspace(a0, a1, nu); a = np.radians(th); Rp = c.giro_w('pelvis'); O = c.w('pelvis', (0, y0, -.012)); D0 = np.stack([np.sin(a), 0 * a, np.cos(a)], 1) @ Rp.T; r0 = gf(VE.radio(campo, np.repeat(O[None], nu, 0), D0, off, r1=.32, paso=.006), 1.5, mode='nearest'); W0 = O + D0 * r0[:, None]; piso = c.w('pelvis', (0, y0, 0))[1] - (y0 - y1) * c.e; G_ = [W0]; Df = u_(D0 * [1, 0, 1]); pie = (c.T[c.esq.i['calf_l']] + c.T[c.esq.i['calf_r']]) / 2; r_ = np.linalg.norm((W0 - O) * [1, 0, 1], axis=1); rs = np.arange(.0, .46, .010); tt = np.linspace(0, TAU, 73)[:-1]; T = np.stack([np.sin(tt), 0 * tt, np.cos(tt)], 1)
    for j in range(1, nv):
        v = j / (nv - 1); y = W0[:, 1].mean() * (1 - v) + piso * v; C0 = np.array([O[0] * (1 - .8 * v) + pie[0] * .8 * v, y, O[2] * (1 - .8 * v) + pie[2] * .8 * v]); d = campo((C0 + T[:, None] * rs[None, :, None]).reshape(-1, 3))[0].reshape(72, -1) < off; fu = np.where(d.any(1), rs[len(rs) - 1 - d[:, ::-1].argmax(1)], .02) + .006; P = (T * fu[:, None])[:, [0, 2]]; q = ConvexHull(P).equations; nd = Df[:, [0, 2]] @ q[:, :2].T; rh = np.where(nd > 1e-6, -q[:, 2] / np.maximum(nd, 1e-6), 9).min(1); r_ = np.maximum(np.maximum(rh + off * .4, r0 + vuelo * v ** 1.1), r_ * .992); r_ = gf(r_, 1.2, mode='nearest'); on = hondo_ * v ** .8 * (np.cos(np.radians(th) * frunces + 1.7 * ondas(th, .02, s0)) + .5 * ondas(th, .06, s0 + 3)); Y_ = y + v ** 3 * pica * ondas(th, .10, s0 + 5) + (W0[:, 1] - W0[:, 1].mean()) * (1 - v); G_.append(np.stack([C0[0] + Df[:, 0] * (r_ + on), Y_, C0[2] + Df[:, 2] * (r_ + on)], 1))
    G_ = np.stack(G_, 1); u = np.clip((W0[:, 1].mean() - G_[..., 1]) / ((Y0F - Y1F) * c.e), 0, 1.05); return G_, th, u
def ondas(x, k, s): return C.ondas(np.asarray(x, float), k, s)
AE, IE = np.r_[-38, ANGS, 398.0], np.array([5, 0, 1, 2, 3, 4, 5, 0])
def pesos_falda(esq, th, u, nb, raiz):
    """Entre las dos cadenas vecinas por el ángulo, y a lo largo de cada una por la altura."""
    X = np.stack([VE.pesos_cadena(esq, n, np.clip((u - .05) / .95, 0, 1), nb) for n in FAL]); j = np.clip(np.searchsorted(AE, th) - 1, 0, 6); f_ = sm(0, 1, np.clip((th - AE[j]) / (AE[j + 1] - AE[j]), 0, 1)); i = np.arange(len(th)); W = X[IE[j], i] * (1 - f_)[:, None] + X[IE[j + 1], i] * f_[:, None]; k = sm(.20, .03, u)[:, None]; return W * (1 - k) + raiz * k
FALDAS = dict(a=dict(s0=11), b=dict(y1=.600, y0=.985, vuelo=.060, frunces=8, hondo_=.013, a0=62, a1=382, s0=31, pica=.05, nu=56, nv=9), c=dict(y1=.520, y0=.990, vuelo=.050, frunces=7, hondo_=.012, a0=26, a1=334, s0=51, pica=.05, nu=56, nv=10))

# ---------------------------------------------------------------- el esqueleto entero: el del salteador más la cola del turbante, la falda, el cabo de la faja, lo que cuelga del bulto, el candil y el odre
def huesos():
    e0, base = base_(); c = molde('a'); cf = campo_de(c); e = e0.copia(); h, R = marco(c); w = c.w; k = carne_(); turbante(k); torso_a(k); ct = campo_de(k); Rp = c.giro_w('pelvis'); O = {}
    O['punta'] = VE.suelta_tira(ct, h((.020, .050, -.128)), R @ n3(.10, -.35, -1), .46, .07, 21, off=.018, sigue=.55, s0=3)[5]; e.cadena('tela_punta', 'Head', curva(O['punta'], 4)); G_, th, u = falda(c, cf, **FALDAS['a']); O['falda'] = (G_, th, u)
    for n, g in zip(FAL, ANGS): i = int(np.abs(th - g).argmin()); L = G_[max(i - 1, 0):i + 2].mean(0); y = np.linspace(.05, 1.0, 4); uu = u[i]; e.cadena(n, 'pelvis', np.stack([np.interp(y, uu, L[:, q]) for q in range(3)], 1))
    p = w('pelvis', (.118, 1.030, .098)); O['cabo'] = VE.suelta_tira(cf_mas(c, G_), p, Rp @ n3(.25, -1, .5), .50, .07, 21, off=.020, sigue=.5, s0=5)[5]; e.cadena('tela_cabo', 'pelvis', curva(O['cabo'], 4))
    for s, l in ((1, 'l'), (-1, 'r')): o, A = B.puno(c, s); e.agrega(f'arma_{l}', f'hand_{l}', o, qnor(cu.qdem(A)))
    o, A = B.puno(c, 1, 0); q = o + n3(0, -.030, 0); O['candil'] = q; e.cadena('cuelga_candil', 'arma_l', [q, q + n3(0, -.170, 0)]); e.agrega('luz_candil', 'cuelga_candil_1', q + n3(0, -.150, 0)); j = w('spine_03', (.400, 1.215, -.330)); O['jarro'] = j; e.cadena('cuelga_jarro', 'spine_03', [j, j + n3(.01, -.12, 0), j + n3(.012, -.26, 0)]); q = w('pelvis', (-.150, .985, -.075)); O['odre'] = q; e.agrega('odre', 'pelvis', q, qnor(cu.qdem(Rp))); return e, c, cf, O
def cf_mas(c, G_):
    """El campo del cuerpo con la falda puesta: lo que cuelga por delante no la atraviesa."""
    cf = campo_de(c); from scipy.spatial import cKDTree; V = G_.reshape(-1, 3); N = C.normales_de(V, C.caras(G_.shape[0], G_.shape[1])[1]); o = c.T[c.esq.i['pelvis']]; s = np.sign(((V - o * [1, 0, 1] - [0, 1, 0] * V) * N * [1, 0, 1]).sum(1).mean()); N = N * s; t = cKDTree(V)
    def en(P): P = np.asarray(P, float).reshape(-1, 3); d, n = cf(P); q, j = t.query(P); a = ((P - V[j]) * N[j]).sum(1); k = (q < .12) & (a < d); return np.where(k, a, d), np.where(k[:, None], N[j], n)
    return en

# ---------------------------------------------------------------- los colores: lo claro va arriba (turbante, gafas), lo oscuro al medio, y lo robado brilla
PIEL, PIEL_C, PIEL_H, GRIETA, SAL = c3(.545, .372, .255), c3(.735, .555, .405), c3(.270, .150, .100), c3(.150, .078, .055), c3(.800, .700, .560)
LINO, OCRE, NEGRO = (c3(.640, .505, .345), c3(.810, .680, .500), c3(.255, .170, .105)), (c3(.660, .450, .165), c3(.830, .630, .310), c3(.310, .180, .065)), (c3(.215, .172, .148), c3(.355, .295, .248), c3(.080, .060, .055))
LADRI, VERDE, MORA, GRANA = (c3(.560, .185, .110), c3(.735, .325, .205), c3(.215, .056, .042)), (c3(.115, .320, .325), c3(.250, .490, .470), c3(.035, .115, .130)), (c3(.250, .130, .195), c3(.400, .235, .310), c3(.092, .042, .075)), (c3(.470, .100, .085), c3(.650, .205, .150), c3(.170, .032, .034))
CALZA, VENDA, CUERO, SACO = (c3(.370, .290, .205), c3(.540, .445, .325), c3(.150, .108, .078)), (c3(.690, .585, .430), c3(.840, .750, .590), c3(.300, .225, .150)), (c3(.330, .200, .115), c3(.520, .345, .205), c3(.125, .070, .042)), (c3(.560, .455, .310), c3(.740, .630, .455), c3(.235, .175, .110))
ORO, ORO_C, ORO_H, LAPIS, HUESO, HUECO = c3(.850, .600, .170), c3(1.0, .840, .400), c3(.400, .230, .050), c3(.090, .180, .560), c3(.900, .860, .740), c3(.020, .016, .016)
def trapo(V, N, T, t, s0, it=5, gasto=.65): K, n1, n2, cv = manto(V, N, T, *t, s0, it, gasto, .45); return K * (1 + .10 * rn(V, (46, 14, 46), s0 + 5, 2))[:, None], n1, n2, cv
def piel(V, N, T, s0=1, fuerza=.75, celda=11.0):
    """Tostada y cuarteada: placas claras de sal y la raya honda entre una y otra."""
    K, n1, n2, cv = manto(V, N, T, PIEL, PIEL_C, PIEL_H, s0, 6, .6, .55); q = cel(V + .010 * np.stack([rn(V, 19, s0 + k) for k in range(3)], 1), celda, s0); d = q[:, 1] - q[:, 0]; K = mez(K, SAL, sm(.10, .42, d) * .42 * fuerza); return mez(K, GRIETA, sm(.135, .045, d) * fuerza), n1, n2, cv
def polvo_(V, K, s0, y0=.50, y1=.06, fuerza=.75): n = rn(V, 12, s0, 3) + .5 * rn(V, 31, s0 + 4, 2); return mez(K, c3(.760, .640, .430), np.clip(sm(.30, .90, sm(y0, y1, V[:, 1]) + .5 * n) * fuerza, 0, 1))

# ---------------------------------------------------------------- lo que llevan
def gafas(c):
    """La tabla de hueso para el sol: curvada, gruesa, con dos ranuras. A ellos no se les ve nada."""
    h, _ = marco(c); F = np.radians([-88, -74, -58, -36, -15, -7, 7, 15, 36, 58, 74, 88]); n = len(F); k = np.abs(np.degrees(F)); yt = .040 - .016 * (k / 88) ** 2; yb = np.where(k < 10, -.018, np.where(k < 20, -.044, -.048 + .026 * (k / 88) ** 2)); st, sb = .0125, -.0135; ran = np.array([(15 <= (k[i] + k[i + 1]) / 2 <= 58) and F[i] * F[i + 1] > 0 for i in range(n - 1)]); P = lambda i, y, d=0.0: h((math.sin(F[i]) * (.104 - d), y, .004 + math.cos(F[i]) * (.113 - d))); V, T, S, Q = [], [], [], []
    def cuad(V, T, a, b, c_, d): i = len(V); V += [a, b, c_, d]; T += [(i, i + 1, i + 2), (i, i + 2, i + 3)]
    for i in range(n - 1):
        j = i + 1; cuad(V, T, P(i, yb[i]), P(j, yb[j]), P(j, max(sb, yb[j])), P(i, max(sb, yb[i]))); cuad(V, T, P(i, st), P(j, st), P(j, yt[j]), P(i, yt[i])); cuad(V, T, P(i, yt[i]), P(j, yt[j]), P(j, yt[j] - .002, .016), P(i, yt[i] - .002, .016)); cuad(V, T, P(j, yb[j]), P(i, yb[i]), P(i, yb[i] + .002, .016), P(j, yb[j] + .002, .016))
        if ran[i]: cuad(S, Q, P(i, sb, .010), P(j, sb, .010), P(j, st, .010), P(i, st, .010)); cuad(V, T, P(i, sb), P(j, sb), P(j, sb, .010), P(i, sb, .010)); cuad(V, T, P(j, st), P(i, st), P(i, st, .010), P(j, st, .010))
        else: cuad(V, T, P(i, max(sb, yb[i])), P(j, max(sb, yb[j])), P(j, st), P(i, st))
    V, S = np.array(V), np.array(S); K = mez(HUESO, HUESO * [.80, .72, .58], sm(-.1, .5, rn(V, 30, 5, 2))); return [(V, np.array(T, np.int32), K, (.55, 0, .10, 0), 30), (S, np.array(Q, np.int32), HUECO, (.25, 0, 0, 0), 30)]
def adarga():
    """La rodela de cuero de res con su bollón de bronce. Z hacia afuera."""
    O = []; g = lambda q: (q[0][:, [0, 2, 1]], q[2][:, ::-1]); V, T = g(C.torno([(0, .054), (.050, .050), (.115, .038), (.175, .016), (.212, -.008)], 15)); K = mez(c3(.860, .770, .620), c3(.340, .180, .095), sm(-.02, .06, rn(V, 8.5, 905, 2) + .1 * rn(V, 30, 906))); O.append((V, T, K, (.72, 0, .06, 0), 70)); V, T = g(C.torno([(.212, -.008), (.110, .010), (0, .020)], 15)); O.append((V, T, CUERO_H_, (.9, 0, 0, 0), 60)); t = np.linspace(0, TAU, 16); V, _, T, _ = C.tubo_malla(np.stack([np.cos(t) * .212, np.sin(t) * .212, 0 * t - .006], 1), .0095, 5, punta=False); O.append((V, T, CUERO[0] * .8, (.6, 0, 0, 0), 70)); V, T = g(C.torno([(.056, .046), (.050, .062), (.028, .078), (0, .083)], 9)); O.append((V, T, ORO, (.30, .92, 0, 0), 40))
    for a in np.arange(5) * TAU / 5 + .3: V, T = g(C.torno([(.014, .0), (.009, .009), (0, .011)], 5)); O.append((V + n3(math.cos(a) * .135, math.sin(a) * .135, .032), T, ORO, (.3, .92, 0, 0), 40))
    return O
CUERO_H_ = CUERO[2] * 1.3
def pico():
    """El pico de abrir tumbas: el mango gastado y el hierro de dos puntas."""
    P = curva([(0, -.300, .004), (.004, -.05, -.004), (0, .20, .003), (0, .455, 0)], 10); V, _, T, _ = C.tubo_malla(P, np.linspace(.0155, .0185, 10), 6); O = [(V, T, mez(c3(.400, .275, .165), c3(.620, .470, .310), sm(-.2, .5, rn(V, (60, 8, 60), 911, 2))), (.75, 0, 0, 0), 60)]; A = []
    for z in np.linspace(-.255, .255, 11): k = abs(z) / .255; hy, hx = .031 * (1 - .82 * k ** 1.4), .021 * (1 - .70 * k); y = .405 - 1.45 * z * z; A.append([(hx, y + hy, z), (-hx, y + hy, z), (-hx, y - hy, z), (hx, y - hy, z)])
    V, T = C.loft(A); O.append((V, T, mez(c3(.300, .290, .290), c3(.760, .770, .780), sm(.13, .24, np.abs(V[:, 2]))), (.36, .85, 0, 0), 25)); V, _, T = C.torno([(.024, .355), (.034, .362), (.034, .448), (.024, .455)], 7); O.append((V, T, c3(.250, .235, .230), (.45, .8, 0, 0), 30)); return O
def candil(q):
    """El candil: hojalata y vidrio de alabastro, prendido."""
    H_ = c3(.250, .200, .150); O = []; o = q - n3(0, .052, 0); V, _, T, _ = C.tubo_malla([q + n3(0, .012, 0), q - n3(0, .028, 0), o], .0062, 4); O.append((V, T, H_, (.5, .7, 0, 0), 60))
    for pf, co, ma, an in (([(0, .008), (.020, .002), (.060, -.028), (.062, -.038), (.046, -.040)], ORO * .72, (.4, .85, 0, 0), 30), ([(.044, -.038), (.050, -.082), (.044, -.126)], c3(1.0, .640, .240), (.5, 0, .3, .95), 80), ([(.046, -.124), (.056, -.128), (.054, -.140), (.026, -.152), (0, -.152)], ORO * .62, (.4, .85, 0, 0), 30)): V, _, T = C.torno(pf, 6); O.append((V + o, T, co, ma, an))
    for a in np.arange(3) * TAU / 3: V, _, T, _ = C.tubo_malla([o + n3(math.cos(a) * r, y, math.sin(a) * r) for r, y in ((.047, -.036), (.054, -.082), (.047, -.128))], .0050, 3); O.append((V, T, H_, (.5, .7, 0, 0), 60))
    return O
def odre():
    """El odre vacío: cuero que ya no tiene con qué llenarse. Cuelga del origen, la boca arriba y adelante."""
    k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.huevo((0, -.120, -.004), (.058, .092, .030), k=.02); k.huevo((.012, -.062, .006), (.038, .050, .026), k=.03); k.tubo([(.006, -.040, .010), (.010, .000, .022), (.012, .030, .034)], [.020, .012, .0105], k=.012, tag=1); k.tubo([(.030, -.17, .0), (.052, -.215, .006)], [.016, .006], k=.016); k.tubo([(-.030, -.17, .0), (-.050, -.205, .004)], [.016, .006], k=.016); V, N, T, tg = k.malla(.0045); V, T, _, _ = C.reduce(V, T, 170); N = f.normales_malla(V, T); cv = hondo(V, N, T, 2); K = mez(CUERO[0] * 1.15, CUERO[1], sm(.45, .7, cv)); K = mez(K, CUERO[2], sm(.48, .30, cv) * .8); return [(V, T, K, (.60, 0, .05, 0), 80)]
def mascara_oro(w=.060, hh=.085):
    """Una cara de rey arrancada de su tapa: oro, los ojos huecos y las rayas azules del paño. Mira a +Z."""
    t = np.linspace(0, TAU, 13)[:-1]; O = []; R_ = lambda k, z: np.stack([np.sin(t) * w * k * (1 - .18 * (np.cos(t) < -.2)), np.cos(t) * hh * k, 0 * t + z], 1); V = np.concatenate([R_(1.0, .0), R_(.80, .020), R_(.42, .034), np.array([[0, -.005, .044]])]); T = [x for i in range(2) for j in range(12) for x in ((i * 12 + j, (i + 1) * 12 + j, (i + 1) * 12 + (j + 1) % 12), (i * 12 + j, (i + 1) * 12 + (j + 1) % 12, i * 12 + (j + 1) % 12))] + [(24 + j, 36, 24 + (j + 1) % 12) for j in range(12)]; T = np.array(T, np.int32); a = V[T]; T = T if np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0])[:, 2].mean() > 0 else T[:, ::-1]; O.append((V, T, mez(ORO, ORO_C, sm(.01, .04, V[:, 2])), (.26, .95, 0, .05), 50))
    for s in (1, -1): V, T = C.extruye([(s * .010, .010), (s * .024, .018), (s * .040, .010), (s * .024, .002)][::s], .008); O.append((V + n3(0, 0, .033), T, HUECO, (.3, 0, 0, 0), 30)); V, T = C.extruye([(s * w * .70, hh * .62), (s * w * 1.18, hh * .30), (s * w * 1.22, -hh * .95), (s * w * .72, -hh * .80)][::-s], .014); O.append((V, T, LAPIS * 1.25, (.4, .2, 0, 0), 30))
    V, T = C.extruye([(-.014, -.042), (.014, -.042), (0, -.050)], .008); O.append((V + n3(0, 0, .030), T, HUECO, (.3, 0, 0, 0), 30)); return O
def ushabti(): V, _, T = C.torno([(0, -.062), (.018, -.062), (.022, -.030), (.030, .012), (.020, .030), (.026, .046), (.018, .064), (0, .068)], 8); return [(V * [1, 1, .8], T, mez(c3(.120, .520, .560), ORO, ((V[:, 1] > .012) & (V[:, 1] < .034)).astype(float)), (.35, .1, 0, 0), 50)]
def bolsa(w=.070, hh=.090, g=.040, col=None): k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.huevo((0, -hh * .55, 0), (w * .56, hh * .48, g * .8), k=.02); k.huevo((0, -hh * .16, 0), (w * .34, hh * .26, g * .5), k=.02); k.tubo([(math.cos(a) * w * .26, -hh * .10, math.sin(a) * g * .46) for a in np.linspace(0, TAU, 9)], .008, k=.006); V, N, T, tg = k.malla(.0045); V, T, _, _ = C.reduce(V, T, 90); return [(V, T, CUERO[1] * .9 if col is None else col, (.7, 0, 0, 0), 80)]
def brazo_oro():
    """El brazo de una estatua de oro, la palma al cielo. Sale del origen hacia +Y."""
    k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.cap((0, 0, 0), (0, .250, .0), .042, .029, k=.01); k.tubo([(math.cos(a) * .036, .205, math.sin(a) * .036) for a in np.linspace(0, TAU, 11)], .0095, k=.004, tag=1); k.tubo([(math.cos(a) * .035, .175, math.sin(a) * .035) for a in np.linspace(0, TAU, 11)], .0080, k=.004, tag=1); k.huevo((0, .300, .004), (.036, .048, .017), k=.02)
    for i, x in enumerate((-.027, -.009, .009, .026)): l = (.066, .078, .074, .058)[i]; k.tubo([(x, .328, .004), (x * 1.18, .328 + l * .55, -.002), (x * 1.24, .328 + l, .014)], [.0110, .0102, .0085], k=.004)
    k.tubo([(.030, .285, .008), (.056, .310, .020), (.064, .340, .026)], [.0125, .0108, .0085], k=.006); V, N, T, tg = k.malla(.0045); q = (np.round(tg[:, 0] if np.ndim(tg) > 1 else tg) == 1).astype(float); V, T, _, a_ = C.reduce(V, T, 330, q[:, None] * .02); return [(V, T, mez(mez(ORO, ORO_C, sm(-.1, .5, rn(V, 24, 931, 2)) * .5), LAPIS * 1.3, np.clip(a_[:, 0] * 50, 0, 1)), (.26, .95, 0, .06), 70)]
def alfombra(a, b, r=.078, cae_=.030, dado=3):
    """La alfombra enrollada, con sus franjas y el caracol en las puntas."""
    a, b = np.asarray(a, float), np.asarray(b, float); d = u_(b - a); L = float(np.linalg.norm(b - a)); x = u_(np.cross(d, n3(0, 0, 1))); y = np.cross(d, x); fr = [(0, .035, LINO[1]), (.035, .075, LAPIS * 1.1), (.075, .20, GRANA[0]), (.20, .235, OCRE[1]), (.235, .30, NEGRO[0]), (.30, .335, OCRE[1]), (.335, .50, GRANA[1] * .85)]; fr = fr + [(1 - q1, 1 - q0, k) for q0, q1, k in fr[::-1]]; O = []; t = np.linspace(0, TAU, 11)[:-1]; aro = lambda q, k=1.0: a + d * (q * L) - n3(0, cae_ * 4 * (q - .5) ** 2, 0) + (x * np.cos(t)[:, None] + y * np.sin(t)[:, None]) * (r * k * (1 + .05 * math.sin(q * 40)))
    for q0, q1, k in fr: V, T = C.loft([aro(q0), aro(q1)], False); O.append((V, T, k * (1 + .12 * rn(V, 30, dado)[:, None]), (.92, 0, .08, 0), 60))
    for q, s in ((0, -1), (1, 1)):
        for k0, k1, co in ((1.0, .78, GRANA[0]), (.78, .56, NEGRO[2]), (.56, .34, GRANA[1]), (.34, .001, NEGRO[2])): V, T = C.loft([aro(q, k0), aro(q, k1) + d * s * .006 * (k0 < .8)], False); T = T if (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) @ d).mean() * s > 0 else T[:, ::-1]; O.append((V, T, co, (.92, 0, .05, 0), 60))
    return O
def cantaro(): V, _, T = C.torno([(0, -.125), (.044, -.125), (.086, -.060), (.094, .010), (.066, .072), (.034, .096), (.034, .120), (.050, .132), (.038, .134)], 10); y = V[:, 1]; return [(V, T, mez(mez(c3(.700, .400, .250), c3(.840, .600, .430), sm(-.2, .5, rn(V, 14, 941, 2))), LAPIS, (np.abs(y - .010) < .02).astype(float)), (.65, 0, 0, 0), 50)]
def lampara(): V, _, T = C.torno([(0, -.075), (.022, -.075), (.050, -.050), (.058, -.020), (.040, .010), (.014, .022), (.020, .034), (0, .040)], 8); return [(V, T, mez(ORO, ORO_C, sm(-.2, .5, rn(V, 30, 951))), (.28, .92, 0, .03), 45)]
def remata(B_, variantes):
    """Cuaja las piezas, les hornea lo tapado (cada variante con lo suyo puesto) y le pasa a la malla liviana lo de su gemela."""
    from scipy.spatial import cKDTree
    for m in B_.L: m.cuaja()
    ya = set()
    for v in variantes:
        g = set(v['grupos']) | {0}; P = [m for m in B_.L if not m.nombre.startswith('tapa') and set(np.unique(m.grupo)) & g and m.nivel != 1]; solo = [m.nombre for m in P if m.nombre not in ya]
        if solo: C.oclusion_j(P, solo=solo); ya |= set(solo)
    for m in B_.L:
        if m.nivel != 1: q = list(m.j); q[6] = m.piso + (1 - m.piso) * q[6] ** .9; m.j = tuple(q)
    for m in B_.L:
        if m.nivel == 1: o = [x for x in B_.L if x.nivel == 0 and x.nombre == m.nombre.replace('_lejos', '')]; q = list(m.j); q[6] = o[0].j[6][cKDTree(o[0].j[0]).query(m.j[0])[1]] if o else np.full(len(m.j[0]), .85); m.j = tuple(q)

# ---------------------------------------------------------------- armar
GRUPOS = {1: 'la hoja curva y la adarga', 2: 'los dos cuchillos', 3: 'el pico y el candil', 4: 'el cuerpo de la túnica', 5: 'el cuerpo de la mujer', 6: 'el cuerpo del que carga', 7: 'el turbante claro', 8: 'el pañuelo verde', 9: 'el turbante grana y la barba', 10: 'el bulto de lo robado', 11: 'el collar y la diadema de la reina', 12: 'el turbante grana del capitán', 13: 'la bandolera de la túnica'}
VARIANTES = [dict(n='hoja', grupos=[1, 4, 7, 13], peso=5), dict(n='cuchillos', grupos=[2, 5, 8], peso=4), dict(n='bulto', grupos=[3, 6, 9, 10], peso=3, talla=1.05), dict(n='capitan', grupos=[1, 4, 11, 12], peso=0, talla=1.12)]
BRAZ = [f'{b}_{l}' for b in ('upperarm', 'lowerarm', 'hand') for l in 'lr']; P_ = .44
def armar():
    Z = np.load(f'{D}/carne.npz'); esq, c, cf, LI = huesos(); S = Lote(esq, c); i = esq.i; w, m = c.w, c.m; h, R = marco(c); e = KC * ESC; R3, Rp = c.giro_w('spine_03'), c.giro_w('pelvis'); de = lambda n: tuple(Z[f'{a}_{n}'] for a in 'VNTg'); pon = lambda O, o, A: C.junta_piezas(O, np.asarray(o, float), np.asarray(A, float)); pi = {}
    def sinb(M):
        for b in BRAZ: M[:, i[b]] *= .06
        return M / M.sum(1, keepdims=True)
    # ---- las piernas (de todos) y los tres troncos
    V, N, T, g = de('piernas'); I, W = C.pesos_carne(V, c, cu.NUCLEO); K, n1, n2, cv = trapo(V, N, T, CALZA, 1); Kv = trapo(V, N, T, VENDA, 2, 3)[0]; Kp = piel(V, N, T, 3, .6)[0]; K = np.where((g == 1)[:, None], Kv, K); K = np.where(np.isin(g, (0, 2, 5))[:, None], Kp, K); K = np.where((g == 6)[:, None], CUERO[0] * .8, K); K = np.where((g == 7)[:, None], CUERO[2], K); K = polvo_(V, K, 4, .30, .02, .36); pi['p'] = (V[::4], I[::4], W[::4]); S.mete('piernas', V, N, T, K, (.85, 0, .05, 0), (I, W), None, 0, 2050, liviana=.32, cuida=np.where(np.isin(g, (0, 2, 5, 6, 7)), .8, 1.0), piso=P_)
    for n, gr, to, meta in (('torso_a', 4, NEGRO, 2050), ('torso_b', 5, NEGRO, 2000), ('torso_c', 6, None, 1900)):
        k = carne_(); piernas(k); CARNES[n][0](k); V, N, T, g = de(n); I, W = C.pesos_carne(V, k, cu.NUCLEO); M = S.tabla(I, W); M[:, i['lowerarm_l']] += M[:, i['hand_l']]; M[:, i['lowerarm_r']] += M[:, i['hand_r']]; M[:, i['hand_l']] = M[:, i['hand_r']] = 0; I, W = C.mejores(M, S.todos); Kp = piel(V, N, T, 20 + gr, 1.0 if n == 'torso_c' else .7, 10.0 if n == 'torso_c' else 13.0)[0]
        if to is None: K = Kp; al = w('spine_03', (0, 1.30, 0)); K = mez(K, PIEL_C, sm(.2, .8, N[:, 1]) * .35)
        else:
            K, n1, n2, cv = trapo(V, N, T, to, 30 + gr); q = (V - w('spine_02', (0, 1.2, 0))) @ c.giro_w('spine_02'); an = np.arctan2(q[:, 0], q[:, 2])
            if n == 'torso_a': K = mez(K, OCRE[0] * .92, sm(.10, .05, np.abs((an * 1.45 + 40.2) % 1 - .5)) * (np.abs(q[:, 0]) < .19) * .85); K = np.where((g == 1)[:, None], OCRE[0], K)
            if n == 'torso_b': K = mez(K, ORO * .9, sm(.012, .006, np.abs(np.abs(q[:, 0]) - .016 - .10 * np.maximum(0, q[:, 1] + .02))) * (q[:, 2] > 0) * (g == 0)); K = np.where((g == 1)[:, None], trapo(V, N, T, VENDA, 36, 3)[0], K)
            K = np.where((g == 5)[:, None], Kp, K)
        if to is None: K = np.where((g == 1)[:, None], trapo(V, N, T, VENDA, 37, 3)[0], K)
        pi[n] = (V[::4], I[::4], W[::4]); S.mete(n, V, N, T, K, np.where((g == 5)[:, None], n3(.48, 0, .12, 0), n3(.86, 0, .08, 0)), (I, W), None, gr, meta, liviana=.33, cuida=np.where(g == 5, 1.15, 1.0), piso=P_)
    junta_ = lambda n: tuple(np.concatenate([pi['p'][q], pi[n][q]]) for q in range(3)); pesa = lambda V, n, br=False: (lambda M: M if br else sinb(M))(C.copia_pesos(V, *junta_(n), nb=S.nb))
    # ---- la cabeza: la cara, las gafas, los turbantes y los trapos
    P0 = h((0, 0, 0)); loc = lambda V: (V - P0) @ R / e
    for n, gr, meta in (('cara', 0, 260), ('cara_c', 9, 560)):
        V, N, T, g = de(n); q = loc(V); K = piel(V, N, T, 50, .5, 16)[0]; K = np.where((g == 9)[:, None], mez(c3(.120, .090, .080), c3(.360, .290, .250), sm(-.1, .6, rn(V, (50, 9, 50), 53, 2))), K); K = np.where((g == 2)[:, None], c3(.52, .24, .20), K); K = np.where((g == 3)[:, None], c3(.09, .03, .03), K); S.mete(n, V, N, T, K, (.6, 0, .1, 0), 'Head', 1, gr, meta, liviana=.35, cuida=np.where((q[:, 2] > .02) & (q[:, 1] < .02), 1.8, .4), piso=P_ + .06)
    V, N, T, K, M = pon(gafas(c), (0, 0, 0), np.eye(3)); S.mete('gafas', V, N, T, K, M, 'Head', 1, 0, liviana=1.0, piso=.62)
    for n, gr, to, nom, meta in (('turbante_a', 7, LINO, 'turbante_a', 820), ('turbante_b', 8, VERDE, 'turbante_b', 700), ('turbante_c', 9, GRANA, 'turbante_c', 640), ('turbante_a', 12, GRANA, 'turbante_d', 820)):
        V, N, T, g = de(n); K, n1, n2, cv = trapo(V, N, T, to, 60 + gr, 4, .8); K = mez(K, to[2], sm(.47, .33, cv) * .9)
        if gr == 12: K = np.where((g == 1)[:, None], trapo(V, N, T, OCRE, 63, 4, .8)[0], K)
        S.mete(nom, V, N, T, K, (.90, 0, .12, 0), 'Head', 1, gr, meta, liviana=.36, piso=P_ + .04)
    for n, gr, to, nom, meta in (('panuelo_a', 7, LADRI, 'panuelo_a', 720), ('panuelo_b', 8, VERDE, 'panuelo_b', 760), ('panuelo_c', 9, LADRI, 'panuelo_c', 620), ('panuelo_a', 12, NEGRO, 'panuelo_d', 720)):
        V, N, T, g = de(n); q = loc(V); K = trapo(V, N, T, to, 70 + gr, 5)[0]; X = np.zeros((len(V), S.nb)); ww = np.where(g == 1, .72 + .28 * sm(-.12, -.22, q[:, 1]), sm(-.13, -.21, q[:, 1]) * .55); X[:, i['Head']] = np.where(g == 1, 0, 1 - ww); X[:, i['neck_01']] = np.where(g == 1, 1 - ww, 0); X[:, i['spine_03']] = ww; S.mete(nom, V, N, T, K, (.88, 0, .12, 0), X, 1 if n != 'panuelo_c' else 0, gr, meta, liviana=.36, cuida=np.where(q[:, 2] > .02, 1.4, .7), piso=P_)
    ct = campo_de((lambda k: (turbante(k), torso_a(k), k)[2])(carne_())); X0 = C.uno(1, i['Head']); cabeza_ = np.zeros((1, S.nb)); cabeza_[0, i['Head']] = 1
    for gr, to, an, la in ((7, LINO, .085, .46), (8, VERDE, .105, .47), (9, GRANA, .070, .40), (12, GRANA, .085, .46)): V, N, T, u, fi, _ = VE.suelta_tira(ct, h((.020, .050, -.128)), R @ n3(.10, -.35, -1), la, an, 15, off=.018, sigue=.55, s0=3); K = trapo(V, N, T, to, 80 + gr, 3)[0] * n3(.82, 1.05, .9)[fi][:, None]; K = mez(K, to[2], sm(.80, 1.0, u) * .5); S.mete(f'cola_{gr}', V, N, T, K, (.90, 0, .22, 0), VE.pesos_cadena(esq, 'tela_punta', u * la / .46, S.nb, np.repeat(cabeza_, len(V), 0)), 1, gr, piso=.55)
    # ---- las manos
    V, N, T, g = de('manos'); iz = V[:, 0] > 0; I = np.zeros((len(V), 4), int); I[:, 0] = np.where(iz, i['hand_l'], i['hand_r']); W = np.zeros((len(V), 4)); W[:, 0] = 1; S.mete('manos', V, N, T, piel(V, N, T, 90, .35, 20)[0], (.5, 0, .1, 0), (I, W), np.where(iz[T[:, 0]], 3, 5), 0, 760, liviana=.30, piso=P_)
    # ---- las faldas y las fajas
    for n, gr, to, to2 in (('a', 4, NEGRO, OCRE), ('b', 5, MORA, LADRI), ('c', 6, CALZA, NEGRO)):
        co = molde(n); G_, th, u = falda(co, campo_de(co), **FALDAS[n]); V = G_.reshape(-1, 3); nu, nv = G_.shape[:2]; T = C.caras(nu, nv)[1]; N = C.normales_de(V, T); o = w('pelvis', (0, .9, -.012)); s = ((V - o) * [1, 0, 1] * N).sum(1).mean()
        if s < 0: T = T[:, ::-1]; N = -N
        th_, u_r = np.repeat(th, nv), u.reshape(-1); vv = np.tile(np.arange(nv) / (nv - 1), nu); K, n1, n2, cv = trapo(V, N, T, to, 100 + gr, 3); K = mez(K, to[2], sm(.50, .36, cv) * .7)
        if n == 'a': K = mez(K, OCRE[0] * .92, sm(.16, .08, np.abs((np.repeat(th, nv) / 26.0) % 1 - .5)) * .85); K = np.where((vv > .985)[:, None], OCRE[1] * .9, K)
        if n == 'b': K = mez(K, ORO, ((vv > .82) & (vv < .92)).astype(float) * .9); K = mez(K, to[2], (vv > .97) * .5)
        if n == 'c': K = mez(K, OCRE[1], ((vv > .72) & (vv < .84)).astype(float) * .85)
        K = polvo_(V, K, 105, .62, .34, .5); ra = pesa(V, f'torso_{n}'); S.mete(f'falda_{n}', V, N, T, K, (.88, 0, .15, 0), pesos_falda(esq, th_, u_r, S.nb, ra), 10, gr, 1150 if n == 'a' else 720, liviana=.40, piso=P_, borde=45.0)
        k = carne_(); CARNES[f'torso_{n}'][0](k); ce = campo_de(k); ej = VE.Eje([w('pelvis', (0, .965, -.012)), w('pelvis', (0, 1.02, -.012)), w('spine_01', (0, 1.115, -.012))], Rp @ n3(0, 0, 1)); FA, TA, dA = VE.faja(ce, ej, .008, .135, .042, .056, 15, th0=.6, tumba=.012, r1=.34, dado=gr, filas=VE.LIVIANAS if n == 'c' else VE.FILAS, plancha=1.6); V = FA.reshape(-1, 3); N = C.normales_de(V, TA); S.mete(f'faja_{n}', V, N, TA, VE.tinta(V, N, TA, dA, to2[0] * 1.08, to2[2] * 1.4, to2[1], 110 + gr, mancha=.35), (.88, 0, .1, 0), pesa(V, f'torso_{n}'), 10, gr, 620, liviana=.42, piso=P_ + .04)
        if n != 'c': V, N, T, uu, fi, _ = VE.suelta_tira(cf_mas(c, LI['falda'][0]), w('pelvis', (.118, 1.030, .098)), Rp @ n3(.25, -1, .5), .50, .085, 14, off=.020, sigue=.5, s0=5); K = trapo(V, N, T, to2, 115 + gr, 3)[0] * n3(.80, 1.05, .9)[fi][:, None]; K = mez(K, to2[2], ((uu > .84) & (uu < .92)) * .8); pe = np.zeros((len(V), S.nb)); pe[:, i['pelvis']] = 1; S.mete(f'cabo_{n}', V, N, T, K, (.88, 0, .2, 0), VE.pesos_cadena(esq, 'tela_cabo', uu, S.nb, pe), 10, gr, piso=.55)
    lleva(S, c, esq, LI, pon, pesa, w, m, h, R, R3, Rp)
    # ---- las tapas de los cortes
    J = lambda n: c.T[c.esq.i[n]]; E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); a, b = J('neck_01'), J('Head')
    for parte, p, ej_, r, rh, hu in ((1, a + (b - a) * .45, b - a, .058, .017, 'neck_01'), (2, J('upperarm_l') + E('upperarm_l') * .055, E('upperarm_l'), .058, .016, 'clavicle_l'), (3, J('lowerarm_l') + E('lowerarm_l') * .02, E('lowerarm_l'), .048, .015, 'upperarm_l'), (4, J('upperarm_r') + E('upperarm_r') * .055, E('upperarm_r'), .058, .016, 'clavicle_r'), (5, J('lowerarm_r') + E('lowerarm_r') * .02, E('lowerarm_r'), .048, .015, 'upperarm_r'), (6, J('thigh_l') + E('thigh_l') * .085, E('thigh_l'), .080, .020, 'pelvis'), (7, J('calf_l') + E('calf_l') * .03, E('calf_l'), .058, .018, 'thigh_l'), (8, J('thigh_r') + E('thigh_r') * .085, E('thigh_r'), .080, .020, 'pelvis'), (9, J('calf_r') + E('calf_r') * .03, E('calf_r'), .058, .018, 'thigh_r')):
        V, N, T, co = tapa(p, ej_, r * ESC, rh, parte + 40); S.mete(f'tapa{parte}', V, N, T, co, (.30, 0, .1, 0), hu, 100 + parte, 0, 84, liviana=.45, color=.02)
    remata(S, VARIANTES); return S, esq
def lleva(S, c, esq, LI, pon, pesa, w, m, h, R, R3, Rp):
    """Las armas, la bandolera, el bulto, el odre y lo de la reina."""
    i = esq.i; X3 = np.eye(3)
    (od, Rd), (oi, Ri), (o0, R0) = B.puno(c, -1), B.puno(c, 1), B.puno(c, 1, 0); dado_ = f.rot((1, 0, 0), math.pi)
    for nom, O, o, A, hu, g in (('hoja', B.hoja_curva(.62, 1.42, 5, .150) + B.mango(met=ORO * .8), od, Rd, 'arma_r', 1), ('adarga', adarga(), o0 + R0 @ n3(0, -.005, .070), R0, 'arma_l', 1), ('cuchillo_d', B.cuchillo(.32, 3), od, Rd, 'arma_r', 2), ('cuchillo_i', B.cuchillo(.28, 6), oi, Ri @ dado_, 'arma_l', 2), ('pico', pico(), od, Rd, 'arma_r', 3)):
        V, N, T, K, M = pon(O, o, A); S.mete(nom, V, N, T, K, M, hu, 11, g, liviana=.6, piso=.5)
    V, N, T, K, M = pon(candil(LI['candil']), (0, 0, 0), X3); S.mete('candil', V, N, T, K, M, 'cuelga_candil_1', 11, 3, liviana=.6, piso=.6)
    q = LI['odre']; V, N, T, K, M = pon(odre(), (0, 0, 0), X3); A = Rp @ f.rot((0, 1, 0), math.radians(-118)); S.mete('odre', V @ A.T + q, N @ A.T, T, K, M, 'odre', 10, 0, liviana=.4, piso=P_)
    # la bandolera de la túnica con lo suyo: la cara de oro de un rey, dos figuritas azules y las bolsas
    k = carne_(); torso_a(k); ca = campo_de(k); cor = ((-.5, .003), (-.32, .014), (.32, .014), (.5, .003))
    P = [w('spine_03', (.112, 1.478, -.040)), w('spine_03', (.092, 1.42, .080)), w('spine_02', (.010, 1.24, .15)), w('spine_01', (-.095, 1.10, .11)), w('pelvis', (-.172, 1.035, -.005)), w('spine_01', (-.110, 1.10, -.12)), w('spine_02', (-.010, 1.23, -.17)), w('spine_03', (.080, 1.38, -.16)), w('spine_03', (.112, 1.478, -.050))]
    G_, T, d = VE.cruza(ca, P, .050, 44, cor); V = G_.reshape(-1, 3); N = C.normales_de(V, T); K = np.where(np.isin(d['fila'], (0, 3))[:, None], CUERO[2], CUERO[0] * 1.15); S.mete('bandolera', V, N, T, K, (.55, 0, 0, 0), pesa(V, 'torso_a'), 10, 13, 260, liviana=.45, piso=P_)
    def cuelga_en(nom, O, k_, g, hu, sube=0.0, gira=0.0, esc=1.0, alza=.02): p = G_[k_].mean(0); n = u_(ca(p[None])[1][0]); y = u_(n3(0, 1, 0) - n * n[1]); A = np.stack([np.cross(y, n), y, n], 1) @ f.rot((0, 0, 1), math.radians(gira)); V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete(nom, V * esc @ A.T + p + n * alza + y * sube, N @ A.T, T, K, M, hu, 10, g, liviana=.6, piso=.5)
    cuelga_en('cara_oro', mascara_oro(.054, .076), 17, 13, 'spine_01', -.055, 6, 1.0, .026); cuelga_en('figura_a', ushabti(), 11, 13, 'spine_02', -.02, 34, 1.0, .022); cuelga_en('figura_b', ushabti(), 8, 13, 'spine_03', -.02, 30, .9, .022); cuelga_en('bolsa_a', bolsa(.10, .115, .062), 22, 13, 'pelvis', .0, 0, 1.0, .030)
    # las monedas del pareo de ella y su collar
    k = carne_(); piernas(k); torso_b(k); cb = campo_de(k); O = []
    for a in np.radians(np.arange(0, 360, 21)): d_ = Rp @ n3(math.sin(a), 0, math.cos(a)); p = w('pelvis', (0, .968, -.012)); r = VE.radio(cb, p[None], d_[None], .034, r1=.34)[0]; V, _, T = C.torno([(0, .0), (.0185, .0), (.0165, .006), (0, .006)], 6); y = d_; x = u_(np.cross(y, n3(0, 1, 0))); A = np.stack([x, y, np.cross(x, y)], 1); O.append((V @ A.T + p + d_ * r - n3(0, .012 * (1 + math.sin(a * 5)), 0), T, ORO_C, (.24, .95, 0, .08), 40))
    V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('monedas', V, N, T, K, M, 'pelvis', 10, 5, liviana=.6, piso=.7)
    # el bulto: el saco amarrado, la alfombra, el brazo de oro, el cántaro y la lámpara que va colgando
    k = carne_(); ce = w('spine_03', (0, 1.375, -.330)); H = lambda p, r, **q_: k.huevo(w('spine_03', p), n3(*r) * ESC, R3, **q_); H((0, 1.350, -.300), (.225, .235, .165), k=.02); H((.090, 1.215, -.310), (.155, .130, .145), k=.06); H((-.105, 1.240, -.300), (.140, .140, .140), k=.06); H((-.070, 1.520, -.270), (.130, .115, .125), k=.06); H((.085, 1.530, -.300), (.120, .105, .115), k=.05); H((.010, 1.655, -.285), (.052, .060, .050), k=.04); V, N, T, _ = k.malla(.0062); V = V + N * (.006 * rn(V, (15, 30, 15), 960, 2))[:, None]; N = f.normales_malla(V, T); K, n1, n2, cv = trapo(V, N, T, SACO, 961, 5); S.mete('saco', V, N, T, K, (.90, 0, .05, 0), 'spine_03', 10, 10, 760, liviana=.36, piso=P_); cs = campo_de(k)
    def soga(P, r=.0115, n=26, cam=cs, off=.010, ce_=False): q = C.pega(curva(P, n), cam, off + r * .4); q = C.pega(gf(q, 1.0, axis=0, mode='nearest'), cam, off, 4); V, N, T, uv = C.tubo_malla(q, r, 5, .16, 95); return V, N, T, mez(c3(.780, .660, .450), c3(.400, .300, .180), .5 + .5 * np.sin(uv[:, 0] * 95 + uv[:, 1] * 3))
    P3 = lambda *p: w('spine_03', p)
    for j, P in enumerate(([P3(-.24, 1.33, -.20), P3(-.20, 1.30, -.42), P3(0, 1.30, -.50), P3(.20, 1.28, -.42), P3(.24, 1.32, -.20)], [P3(-.20, 1.49, -.20), P3(-.16, 1.50, -.38), P3(0, 1.48, -.46), P3(.17, 1.50, -.38), P3(.20, 1.50, -.20)], [P3(-.02, 1.64, -.32), P3(-.05, 1.52, -.44), P3(-.04, 1.34, -.48), P3(-.03, 1.18, -.44), P3(-.02, 1.09, -.32)])): V, N, T, K = soga(P); S.mete(f'soga_{j}', V, N, T, K, (.9, 0, 0, 0), 'spine_03', 10, 10, 200, liviana=.4, piso=P_)
    k = carne_(); torso_c(k); cc = campo_de(k)
    for s in (1, -1): V, N, T, K = soga([P3(.095 * s, 1.53, -.17), P3(.110 * s, 1.520, -.03), P3(.100 * s, 1.44, .10), P3(.120 * s, 1.31, .11), P3(.175 * s, 1.21, .01), P3(.150 * s, 1.17, -.15)], .0145, 24, cc, .012); S.mete(f'correa_{s}', V, N, T, K, (.9, 0, 0, 0), pesa(V, 'torso_c'), 10, 10, 240, liviana=.4, piso=P_)
    V, N, T, K = soga([P3(-.115, 1.40, .13), P3(0, 1.385, .16), P3(.115, 1.40, .13)], .0125, 9, cc, .012); S.mete('correa_p', V, N, T, K, (.9, 0, 0, 0), pesa(V, 'torso_c'), 10, 10, 90, liviana=.5, piso=P_)
    for nom, O, o, A in (('alfombra', alfombra(P3(.440, 1.225, -.340), P3(-.400, 1.740, -.330)), n3(0, 0, 0), X3), ('brazo_oro', brazo_oro(), P3(.120, 1.560, -.300), R3 @ f.rot((0, 0, 1), math.radians(-16)) @ f.rot((1, 0, 0), math.radians(-12)) @ f.rot((0, 1, 0), math.radians(60))), ('cantaro', cantaro(), P3(-.235, 1.260, -.350), R3 @ f.rot((0, 0, 1), math.radians(38)))): V, N, T, K, M = pon(O, o, A); S.mete(nom, V, N, T, K, M, 'spine_03', 10, 10, liviana=.6, piso=.5)
    j = LI['jarro']; V, N, T, K, M = pon([(*C.tubo_malla([j, j + n3(.01, -.12, 0), j + n3(.012, -.19, 0)], .0075, 4)[::2], c3(.70, .58, .38), (.9, 0, 0, 0), 60)] + [(v + j + n3(.012, -.228, 0), *o_) for v, *o_ in lampara()], (0, 0, 0), X3); S.mete('lampara', V, N, T, K, M, VE.pesos_cadena(esq, 'cuelga_jarro', np.clip((j[1] - V[:, 1]) / .26, 0, 1), S.nb), 10, 10, liviana=.6, piso=.6)
    # lo de la reina, puesto encima: el collar ancho, la diadema con su cobra y los brazaletes
    k = carne_(); torso_a(k); ca = campo_de(k); n, fi = 30, 7; q = []; t = np.linspace(0, TAU, n + 1)[:-1]
    for a in range(fi): r = .098 + .018 * a; P = np.array([w('spine_03', (math.sin(x) * r * 1.08, 1.500 - .012 * a - .040 * math.cos(x) - .030 * a * max(0, math.cos(x)) * .55, -.028 + math.cos(x) * r)) for x in t]); P = gf(C.pega(P, ca, .020, 22), 1.6, axis=0, mode='wrap'); q.append(C.pega(P, ca, .018 + .003 * (a % 2), 3))
    G2 = np.stack(q); V = G2.reshape(-1, 3); T = C.caras(fi, n, True)[1] if False else np.array([x for a in range(fi - 1) for b in range(n) for x in ((a * n + b, (a + 1) * n + b, (a + 1) * n + (b + 1) % n), (a * n + b, (a + 1) * n + (b + 1) % n, a * n + (b + 1) % n))], np.int32); N = C.normales_de(V, T)
    if (N * ca(V)[1]).sum(1).mean() < 0: T, N = T[:, ::-1], -N
    va = np.repeat(np.arange(fi), n); K = np.array([ORO, LAPIS * 1.3, ORO_C, GRANA[0], ORO, c3(.10, .50, .52), ORO_C])[va]; K = K * (.86 + .22 * (np.tile(np.arange(n), fi) % 2))[:, None]; S.mete('collar', V, N, T, K, (.30, .75, 0, .03), pesa(V, 'torso_a'), 10, 11, 400, liviana=.5, color=.05, piso=.55)
    O = []; Rt = R @ f.rot((1, 0, 0), math.radians(-17)); h0 = h((0, .046, -.020)); e = KC * ESC; t = np.linspace(0, TAU, 21); aro = np.stack([np.sin(t) * .1235, .004 + 0 * t, np.cos(t) * .128], 1); V, _, T, _ = C.tubo_malla(aro, .0135, 6, punta=False); O.append((V, T, ORO, (.26, .95, 0, .05), 60)); V, _, T, _ = C.tubo_malla(curva([(0, -.012, .134), (0, .030, .150), (0, .062, .132), (0, .092, .146), (0, .090, .176)], 11), [.012, .015, .022, .024, .023, .021, .019, .017, .015, .013, .006], 6); O.append((V, T, ORO_C, (.26, .95, 0, .08), 60)); V, _, T = C.torno([(0, 0), (.020, 0), (.016, .010), (0, .013)], 7); O.append((V[:, [0, 2, 1]] + n3(0, .004, .140), T[:, ::-1], GRANA[1], (.2, 0, .3, .25), 40)); V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('diadema', h0 + (V * e) @ Rt.T, N @ Rt.T, T, K, M, 'Head', 1, 11, liviana=.6, piso=.6)
    O = []
    for s, l in ((1, 'l'), (-1, 'r')):
        for y in (.62, .74, .86): r = .046 - .006 * (y - .6) / .26; V, _, T, _ = C.tubo_malla([m('lowerarm', (math.cos(x) * r, y, math.sin(x) * r), s) for x in np.linspace(0, TAU, 11)], .0125, 5, punta=False); N = C.normales_de(V, T); S.mete(f'aro_{l}{int(y * 100)}', V, N, T, ORO if y != .74 else LAPIS * 1.3, (.26, .92, 0, .04), f'lowerarm_{l}', 3 if s > 0 else 5, 11, liviana=.5, piso=.6)

# ---------------------------------------------------------------- los movimientos: los del salteador, y dos suyos (se hace sombra para mirar lejos y escupe; se bebe un odre que no tiene nada)
CAD = {'tela_punta': dict(n=3, dureza=.10, freno=2.4, radio=.03, punta=.15, tope=.04, vmax=6.0), **{n: dict(n=3, dureza=.24, freno=4.2, radio=.030, punta=.19, tope=.03, vmax=6.0) for n in FAL}, 'tela_cabo': dict(n=3, dureza=.08, freno=2.3, radio=.030, punta=.16, tope=.02, vmax=6.0), 'cuelga_candil': dict(n=1, dureza=.02, freno=1.5, radio=.045, punta=.17, tope=-.02, vmax=5.0), 'cuelga_jarro': dict(n=2, dureza=.02, freno=1.5, radio=.045, punta=.14, tope=-.02, vmax=5.0)}
B.CAD = CAD; B.CADG = {k: ({**x, 'dureza': x['dureza'] * 1.6, 'freno': x['freno'] * 1.5} if k.startswith('tela_') else x) for k, x in CAD.items()}
B.CAPS = [('thigh_l', 'calf_l', .098), ('calf_l', 'foot_l', .070), ('thigh_r', 'calf_r', .098), ('calf_r', 'foot_r', .070), ('pelvis', 'spine_02', .130), ('spine_02', 'neck_01', .135), ('upperarm_l', 'lowerarm_l', .060), ('upperarm_r', 'lowerarm_r', .060)]
o_ = cu.onda; X, Y, Zz = cu.X_, cu.Y_, cu.Z_; at = lambda *a: np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in a]), -1)
def clips(esq, base, solo=None):
    suyos = {'quieto_2', 'comer'}; O = B.clips(esq, base, None if solo is None else [x for x in solo if x not in suyos] + (['cuclillas'] if 'comer' in solo else []) or ['nada']); quiero = lambda n: solo is None or n in solo; T0, Q0 = esq.mundo(); I = esq.i; H2 = TAU
    tob = lambda K: [(k[0], k[1] - .150 * ESC * math.sin(k[3] * cu.G), k[2] - .150 * ESC * math.cos(k[3] * cu.G), *k[3:]) for k in K]; pega = lambda m: (lambda T1: T1[:, I['spine_03']] - T0[I['spine_03']])(m.mundo()[0])
    def fin(m, n, bucle, **ev):
        if bucle: m.cierra(4)
        cu.cuelga(m, CAD, B.CAPS, bucle); O[n] = m.dato(n, bucle, **ev); return m
    if quiero('quieto_2'):                                                                             # se hace sombra con lo que lleve en la zurda, barre el horizonte y escupe a un lado
        m = cu.quieto_en(esq, 93, 20.0); t = m.t; T = t[-1]; a = o_(t, (.15, 0), (.65, 1, 'a'), (2.75, 1), (3.15, 0)); ba = o_(t, (.75, 0), (1.15, -1), (1.45, -1), (2.35, 1), (2.65, 1), (3.0, 0)); es = o_(t, (3.15, 0), (3.40, 1), (3.52, 1), (3.60, 1.5, 'a'), (3.75, .8), (4.2, 0)); f1 = np.sin(H2 * t / T)
        m.corre(.014 * f1 + .02 * a, .030 * a - .012 * es, -.02 * a); m.gira('pelvis', Y, 14 * a + 5 * ba); m.gira('spine_01', X, -4 * a); m.gira('spine_02', X, -7 * a + 6 * es); m.gira('spine_03', X, -5 * a + 5 * es); m.gira('spine_03', Y, 9 * a + 13 * ba - 16 * es); T1, _ = m.mundo(); cz = T1[:, I['Head']]; d = pega(m)
        m.mira(at(.62 * ba - 1.0 * es, .10 * a - .55 * es, 1.0 - .2 * np.abs(ba)), 1, ladea=-4 * a + 7 * es); m.mano('l', cz + at(.155 + .05 * ba, .165, .215), (1, -.25, .15), a); m.orienta('hand_l', np.broadcast_to(punto_mano((-.93, .22, .25), (.10, .30, .95)), (m.n, 4)), a)
        m.mano('r', T0[I['hand_r']] + d * .7 + at(-.02 * a, -.17 * a, -.10 * a), (-1, -.3, -.4)); m.orienta('hand_r', cu.qslerp(np.broadcast_to(Q0[I['hand_r']], (m.n, 4)), np.broadcast_to(cu.empuna((-.42, -.62, .66), (-.4, -.5, -.75)), (m.n, 4)), .85 * a)); w = 1 - a; z = T0[I['hand_l']] + d * .6; m.mano('l', z, (.9, -.75, -.1), w * (a < .02)); cu.pies(m, base, tob([(0, *B.PL)]), tob([(0, *B.PR)]), {'l': (.16, 0, 1), 'r': (-.62, 0, .8)}, esc=ESC); fin(m, 'quieto_2', False, escupe=3.58)
    if quiero('comer'):                                                                                # en cuclillas: se saca el odre del cinto, se lo empina, no sale nada, lo sacude, mira por el hueco y lo vuelve a colgar
        m = cu.quieto_en(esq, 97, 18.0); t = m.t; T = t[-1]; m.gira('pelvis', Y, 25); m.gira('pelvis', X, 9); m.gira('spine_01', X, 8); m.gira('spine_02', X, 8); m.gira('spine_03', X, 6); m.corre(.004, -.452, -.055)
        baja = o_(t, (.25, 0), (.70, 1), (.90, 1), (1.30, 0)) + o_(t, (4.10, 0), (4.60, 1), (4.75, 1), (5.15, 0)); be = o_(t, (.95, 0), (1.45, 1), (2.55, 1), (2.85, 0)); sac = o_(t, (1.75, 0), (1.85, 1), (2.40, 1), (2.50, 0)) * np.sin(t * 27); ve = o_(t, (2.65, 0), (3.00, 1), (3.95, 1), (4.20, 0)); f1 = np.sin(H2 * t / T)
        m.corre(.008 * f1, .004 * np.sin(H2 * 2 * t / T), .0); m.gira('spine_02', X, -13 * be + 3 * ve); m.gira('spine_03', X, -9 * be); m.gira('spine_03', Y, -15 * baja); m.gira('spine_02', Zz, -5 * baja); cu.pies(m, base, tob([(0, .175, .300, 22, 0, 24)]), tob([(0, -.180, .255, -24, 0, 27)]), {'l': (.62, .5, .5), 'r': (-.62, .5, .5)}, esc=ESC)
        m.mira(at(-.55 * baja, -.30 - .35 * baja + 1.05 * be - .10 * ve, 1), 1, ladea=8 * ve - 3 * be); T1, Q1 = m.mundo(); cz, qz = T1[:, I['Head']], Q1[:, I['Head']]; boca = cz + qrot(qmul(qz, qinv(Q0[I['Head']])), (B.marco_cabeza(carne_())[0]((0, -.050, .118)) - T0[I['Head']])); odr = T1[:, I['odre']]; d = pega(m); PAL = n3(.0285, .0740, 0) * KM * ESC; ld = lambda y, z: np.broadcast_to(punto_mano(y, z), (m.n, 4))
        rep = d + at(-.050, 1.000, .420); w1 = baja; w2 = np.maximum(be, ve) * (1 - np.clip(baja, 0, 1)); ojo = boca + qrot(qmul(qz, qinv(Q0[I['Head']])), n3(.03, .085, .085)); meta = boca * (1 - ve[:, None]) + ojo * ve[:, None]; g_r = cu.qslerp(cu.qslerp(ld((.62, .22, .75), (-.15, .96, -.2)), ld((-.10, -.80, -.55), (.55, .30, -.75)), w1), ld((.55, .55, .60), (-.35, .85, -.10)), w2); m.orienta('hand_r', g_r); pal = qrot(g_r, PAL * [-1, 1, 1]); Pr = rep * (1 - np.clip(w1 + w2, 0, 1))[:, None] + (odr + n3(-.01, -.035, .0) - pal) * w1[:, None] + (meta + at(-.03, .035 + .012 * sac, .045 + .010 * sac) - pal) * w2[:, None]; m.mano('r', Pr, (-.9, -.8, -.2)); m.orienta('hand_r', g_r)
        m.mano('l', d + at(.045 + .03 * ve, 1.000 + .06 * be, .420 - .05 * be), (.9, -.8, -.2)); m.orienta('hand_l', ld((-.62, .22, .75), (.15, .96, -.2))); T1, Q1 = m.mundo(); hr = T1[:, I['hand_r']] + qrot(Q1[:, I['hand_r']], PAL * [-1, 1, 1]); ca, cb = int(.80 * 18), int(4.68 * 18); k = np.arange(m.n); j = (k >= ca) & (k < cb); q0 = qmul(Q1[:, I['pelvis']], qmul(qinv(Q0[I['pelvis']]), Q0[I['odre']])); col = np.broadcast_to(cu.qnor(cu.qdem(np.stack([n3(1, 0, 0), u_(n3(0, -.62, -.78)), u_(np.cross(n3(1, 0, 0), u_(n3(0, -.62, -.78))))], 1))), (m.n, 4)); mira_ = np.broadcast_to(cu.qnor(cu.qdem(np.stack([n3(1, 0, 0), u_(n3(0, .35, -.94)), u_(np.cross(n3(1, 0, 0), u_(n3(0, .35, -.94))))], 1))), (m.n, 4)); go = cu.qslerp(cu.qslerp(q0, col, be), mira_, ve); go = qmul(np.array([0, 0, 0, 1.0])[None].repeat(m.n, 0), go); P = np.where(j[:, None], hr + qrot(go, n3(0, .030, -.012)), T1[:, I['odre']]); dif = (P[ca] - T1[ca, I['odre']]); P = P - np.where(j[:, None], dif * (1 - sm(ca, ca + 6, k))[:, None], 0); pista = local_de(m, 'odre', P, np.where(j[:, None], go, q0)); pista[-1] = pista[0]
        fin(m, 'comer', True, bebe=1.50, bebe_2=2.10, bebe_3=4.62); O['comer']['pistas'] = {'odre': pista}
    return O
CUELGAN = {'tela_punta': dict(rigidez=20, peso=.8, viento=.9, freno=.36), **{n: dict(rigidez=27, peso=1.1, viento=.40, freno=.42) for n in FAL}, 'tela_cabo': dict(rigidez=17, peso=.9, viento=.7, freno=.36, grupo=[4, 5]), 'cuelga_candil': dict(rigidez=15, peso=1.4, viento=.12, freno=.30, grupo=[3]), 'cuelga_jarro': dict(rigidez=14, peso=1.3, viento=.12, freno=.30, grupo=[10])}
p_ = B.paso_; AF = B.FICHA['acciones']
FICHA = {**B.FICHA, 'talla': 1.0, 'alto': 1.76, 'peso': .85, 'apagaEn': dict(cuclillas=[1, 2, 3], comer=[1, 2, 3], dormir=[1, 2, 3]), 'vuelveEn': dict(cuclillas_sale=.20, dormir_sale=.30), 'notaApaga': 'en cuclillas las manos van libres (lo suyo está en el piso): vuelve en esa parte de la salida, cuando la mano ya lo agarró', 'grupos': GRUPOS, 'variantes': VARIANTES, 'nota': 'El saqueador de Sahrim. Se mueve como el salteador del páramo; la zurda pega con lo que lleve (la adarga, el cuchillo o el candil). `capitan` es el campeón. Hassur es otro cuerpo (hassur.py).',
    'luces': dict(luz_candil=dict(color=[4.2, 2.0, .58], alcance=7.5, tipo='vela', grupo=3, nota='el candil del que carga; el vidrio ya brilla en la malla')),
    'acciones': {**AF, 'espera': [p_('quieto_2', .28, cada=[8, 19], nota='se hace sombra, mira lejos y escupe (evento escupe)')], 'comer': p_('comer', .35, sale='cuclillas_sale', nota='en cuclillas: se empina el odre vacío, lo sacude y mira por el hueco'), 'atacar': [{**q, 'nota': q['nota'].replace('la tea, la tabla', 'la adarga, el candil')} if 'nota' in q else q for q in AF['atacar']]}}
class Molde:
    def __init__(s, id_, esq, L, cuelgan): s.id, s.esq, s.L, s.cuelgan = id_, esq, L, cuelgan
def cuenta(L, grupos): return [sum(int(np.isin(m.j[3] % 1000, list(grupos) + [0]).sum() * (1 if nv == 0 or m.nivel == 1 or m.liviana >= 1 else m.liviana)) for m in L if m.nivel in (None, nv) and not m.nombre.startswith('tapa')) for nv in (0, 1)]
def guarda(L, esq, D_):
    for m in L:
        for x in ('V', 'N', 'T', 'C', 'M', 'I', 'W', 'rig', 'ao', 'parte', 'grupo', 'cuida'): setattr(m, x, None)
    pickle.dump((L, esq), open(f'{D_}/armado.pkl', 'wb')); G.dice(len(L), 'piezas', len(esq.n), 'huesos')
if __name__ == '__main__':
    a = sys.argv[1:]; q = a[0] if a else 'carne'
    if q == 'carne': carne()
    if q == 'armar':
        S, esq = armar(); guarda(S.L, esq, D)
        for v in VARIANTES: print(v['n'], cuenta(S.L, v['grupos'])); G.lamina([m for m in S.L if not m.nombre.startswith('tapa')], f'{D}/v_{v["n"]}.png', k=5, grupos=v['grupos'], tam=(112, 116), pie=(56, 98))
    if q == 'clips':
        L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); solo = a[1].split(',') if len(a) > 1 else None; f_ = f'{D}/clips.pkl'; vie = pickle.load(open(f_, 'rb')) if solo and os.path.exists(f_) else {}; K = {**vie, **clips(esq, cu.esqueleto_ual(), solo)}; pickle.dump(K, open(f_, 'wb')); G.escribe(Molde('saqueador', esq, L, CUELGAN), list(K.values()), FICHA, SALE); import leer_c3d as lc; print('MAL:', lc.revisa(lc.Cuerpo('saqueador'))); print(round(sum(k['dur'] for k in K.values()), 1), 's de clips', os.path.getsize(SALE) // 1024, 'KB')
