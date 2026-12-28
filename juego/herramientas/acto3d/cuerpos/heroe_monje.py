"""Rick el monje, el héroe que pelea con el cuerpo (28 dic 2026): rapado, moreno, seco y duro; la túnica naranja quemado de un solo hombro, la faja morada parda, el collar largo de cuentas, los antebrazos y los puños
vendados con sangre vieja, el pantalón carbón recogido bajo la rodilla, las espinillas vendadas y los pies descalzos. La hoja de diseño: ../../b3d/referencias/monje_hoja.jpg. Los movimientos, en heroe_monje_clips.py.

    PY=<venv con bpy, numba, scikit-image, fast-simplification>; TMP3D=/tmp/w/acto3d/rick $PY heroe_monje.py armar | clips [clip,clip] | tira clip:f:rumbo,...   (ver gente.py)

`persona()`, `talle(c)`, `brazo(c, s)`, `pierna(c, s)` y `pie(c, s)` son su cuerpo desnudo en masas: de ahí corta el ropero sus prendas."""
import os, sys, math
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/rick')
import numpy as np
import gente as G, gente_cara as CA, gente_ropa as R, gente_gestos as M, heroe_monje_cara as HC
from gente import C, cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, cel, ondas, campo_de, junta, curva, pega, cerco, hondo, manto, CENIZA, c3, dice
n3 = lambda *a: np.array(a, float)
HOMBROS = 1.10

def persona():
    s = lambda v, k: (v[0] * k, v[1], v[2]); br = ((.64, -.76, .08), (.46, -.78, .42), (.42, -.80, .42), (-.34, .28, .90))
    p = G.Persona('monje', alto=1.80, kc=1.08, km=1.28, hombros=HOMBROS, semilla=31, baja=.030, postura=dict(spine_01=(1, 0, 0), spine_02=(2, 0, 0), spine_03=(3, 0, 0), neck_01=(7, 0, 0), Head=(-12, 0, 0), clavicle_l=(0, -5, 0), clavicle_r=(0, 5, 0)),
                  brazos=dict(l=br, r=tuple(s(v, -1) for v in br)), pies=dict(l=(.130, 0, 14), r=(-.130, 0, -14))); p.fina = 2.4; p.cuelgan = {}; return p

# ================================================================ el cuerpo desnudo, en masas
def talle(c, g=1.0):
    """El tronco, del cuello a la cadera: pecho en placas, dorsales en V, el vientre marcado, la espalda con su surco."""
    w, e = c.w, c.e; gw = c.giro_w; sh = lambda x: .019 + (x - .019) * HOMBROS
    def H(b, p, r, s=1, a=(0, 0, 0), **k): r_ = gw(b, s) @ f.rot((0, 0, 1), math.radians(a[2]) * s) @ f.rot((0, 1, 0), math.radians(a[1]) * s) @ f.rot((1, 0, 0), math.radians(a[0])); c.huevo(w(b, p, s), n3(*r) * e * g, r_, **k)
    def T(b, P, r, s=1, **k): c.tubo([w(b, q, s) for q in P], np.broadcast_to(np.asarray(r, float), (len(P),)) * e * g, **k)
    # cadera
    H('pelvis', (0, .965, -.020), (.138, .090, .096), k=.04)
    # vientre y costillas
    c.cap(w('spine_01', (0, 1.010, -.016)), w('spine_02', (0, 1.225, -.016)), .122 * e * g, .132 * e * g, k=.05, chata=(gw('spine_01') @ n3(0, 0, 1), 1.38)); H('spine_03', (0, 1.345, -.024), (.150, .166, .110), k=.045); H('spine_03', (0, 1.262, -.014), (.140, .100, .102), k=.05); H('spine_03', (0, 1.422, -.004), (.118, .056, .070), k=.04)
    c.cap(w('spine_03', (0, 1.430, -.034)), w('neck_01', (0, 1.540, -.020)), .072 * e * g, .056 * e * g, k=.05)
    for s in (1, -1):
        H('pelvis', (.082, .912, -.010), (.070, .084, .084), s, k=.045); H('pelvis', (.060, .905, -.072), (.068, .080, .058), s, k=.035)                                  # el costado de la cadera y la nalga
        c.cap(w('clavicle', (.055, 1.430, -.050), s), w('clavicle', (sh(.172), 1.432, -.062), s), .058 * e * g, .050 * e * g, k=.045)                                  # el puente del hombro
        # pecho: la placa, su canto de abajo y la cuerda que se mete en la axila
        H('spine_03', (.070, 1.384, .056), (.080, .058, .036), s, (-6, 20, 8), k=.022); H('spine_03', (.082, 1.352, .062), (.064, .030, .027), s, (0, 18, -10), k=.020); c.cap(w('spine_03', (.098, 1.394, .050), s), w('clavicle', (sh(.178), 1.420, -.018), s), .037 * e * g, .032 * e * g, k=.036)
        # clavícula y el pozo de encima
        T('clavicle', ((.014, 1.464, .062), (.062, 1.475, .046), (.118, 1.481, .006), (sh(.170), 1.479, -.046)), (.0125, .0105, .0105, .0130), s, k=.020)
        # dorsal: la aleta que baja de la axila a la cintura
        H('spine_03', (.112, 1.318, -.058), (.062, .108, .046), s, (6, -28, 14), k=.034); c.cap(w('spine_03', (.128, 1.345, -.062), s), w('clavicle', (sh(.166), 1.415, -.088), s), .040 * e * g, .032 * e * g, k=.035); c.cap(w('spine_03', (.110, 1.270, -.052), s), w('spine_01', (.078, 1.075, -.050), s), .046 * e * g, .036 * e * g, k=.045)
        # serrato: tres dedos entre el dorsal y el oblicuo
        for i in range(3): T('spine_03', ((.128 - .003 * i, 1.300 - .034 * i, -.006), (.121 - .004 * i, 1.286 - .034 * i, .030), (.102 - .004 * i, 1.268 - .034 * i, .056)), (.012, .0150, .008), s, k=.018)
        # recto: tres pares y el plano de abajo; oblicuo y el surco de la cadera
        for i, (y, z, a, b) in enumerate(((1.236, .0700, .033, .0250), (1.180, .0680, .033, .0265), (1.121, .0655, .032, .0285))): H('spine_02' if y > 1.13 else 'spine_01', (.0315, y, z), (a, b, .0170), s, (0, 14, 0), k=.010)
        H('spine_01', (.030, 1.035, .055), (.035, .062, .022), s, (6, 12, 0), k=.022); H('spine_01', (.088, 1.098, .008), (.044, .084, .070), s, (0, 0, -6), k=.036); T('pelvis', ((.120, 1.024, .010), (.104, .992, .046), (.064, .945, .070)), (.019, .017, .011), s, k=.034)
        # espalda: trapecio, omóplato, romboides y el erector
        c.cap(w('neck_01', (.022, 1.560, -.045), s), w('clavicle', (sh(.140), 1.466, -.064), s), .036 * e * g, .030 * e * g, k=.045); c.cap(w('spine_03', (.024, 1.470, -.092), s), w('clavicle', (sh(.150), 1.462, -.082), s), .036 * e * g, .026 * e * g, k=.040)
        H('clavicle', (.092, 1.380, -.110), (.056, .070, .027), s, (4, -14, 8), k=.026); T('clavicle', ((.052, 1.432, -.122), (.112, 1.452, -.122), (sh(.170), 1.462, -.086)), (.012, .0145, .014), s, k=.022); H('spine_03', (.040, 1.385, -.114), (.032, .080, .022), s, (0, -10, -10), k=.022)
        T('spine_02', ((.026, .985, -.080), (.032, 1.060, -.084), (.034, 1.150, -.092), (.034, 1.240, -.104), (.030, 1.330, -.110)), (.020, .028, .030, .026, .018), s, k=.034)
    # los surcos: esternón, línea del vientre, ombligo, espinazo
    c.tubo([w('spine_03', q) for q in ((0, 1.440, .092), (0, 1.395, .108), (0, 1.335, .110))], n3(.0065, .0075, .0065) * e, k=.018, op=QUITA); c.tubo([w('spine_02', q) for q in ((0, 1.290, .100), (0, 1.200, .0935), (0, 1.110, .0885))], n3(.0050, .0050, .0045) * e, k=.010, op=QUITA); c.huevo(w('spine_01', (0, 1.080, .0815)), n3(.0055, .0085, .0110) * e, gw('spine_01'), k=.008, op=QUITA)
    c.tubo([w('spine_02', q) for q in ((0, 1.000, -.118), (0, 1.140, -.133), (0, 1.260, -.146), (0, 1.400, -.156))], n3(.0100, .0120, .0120, .0100) * e, k=.026, op=QUITA)
    for s in (1, -1): c.huevo(w('clavicle', (.076, 1.512, .020), s), n3(.040, .024, .026) * e, gw('clavicle', s), k=.022, op=QUITA)
def brazo(c, s, g=1.0):
    """Del hombro a la muñeca: deltoides de tres cabezas, bíceps y tríceps cortos y marcados, antebrazo grueso de peleador. `m`: hacia afuera, a lo largo, hacia adelante."""
    m, e = c.m, c.e * g; U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); B = lambda b, p, r, G=None, **k: c.huevo(m(b, p, s), n3(*r) * e, (U if b == 'upperarm' else A) if G is None else (U if b == 'upperarm' else A) @ G, **k); K = lambda b, p, q, ra, rb, **k: c.cap(m(b, p, s), m(b, q, s), ra * e, rb * e, **k); rz = lambda a: f.rot((0, 0, 1), math.radians(a)); rx = lambda a: f.rot((1, 0, 0), math.radians(a))
    B('upperarm', (.008, .02, .000), (.056, .058, .056), k=.034); B('upperarm', (.022, .150, .000), (.042, .086, .046), k=.022); B('upperarm', (.004, .130, .032), (.034, .078, .030), rx(6), k=.018); B('upperarm', (.004, .130, -.034), (.034, .078, .030), rx(-6), k=.018); K('upperarm', (.014, .30, 0), (.006, .50, .002), .030, .020, k=.018)                      # deltoides
    K('upperarm', (0, .05, 0), (0, 1, 0), .042, .034, k=.03); B('upperarm', (-.008, .60, .026), (.031, .078, .030), k=.016); B('upperarm', (-.006, .74, .024), (.024, .052, .024), k=.018)                                                                                                                                                      # bíceps
    B('upperarm', (.014, .50, -.026), (.028, .086, .026), rz(5), k=.016); B('upperarm', (-.014, .56, -.026), (.026, .080, .025), rz(-5), k=.016); K('upperarm', (0, .78, -.026), (0, .98, -.030), .020, .016, k=.018); B('upperarm', (.018, .70, .004), (.020, .060, .024), k=.018)                                                      # tríceps y braquial
    B('lowerarm', (0, 0, -.002), (.0375, .036, .036), k=.024); B('lowerarm', (.001, -.02, -.030), (.0150, .022, .0145), k=.012)                                                                                                                                                                                                          # codo
    B('lowerarm', (.022, .17, .014), (.026, .082, .028), rz(-4), k=.018); B('lowerarm', (-.018, .20, .006), (.027, .084, .031), rz(4), k=.018); B('lowerarm', (.004, .24, -.016), (.026, .084, .022), k=.018); K('lowerarm', (.004, .05, 0), (.003, .97, .002), .0330, .0230, k=.024, chata=(A[:, 0], .90)); B('lowerarm', (.014, .955, -.013), (.0115, .0125, .0115), k=.012)      # antebrazo y la muñeca
def pierna(c, s, g=1.0):
    """De la cadera al tobillo: cuádriceps, corva, gemelos altos y la canilla al frente."""
    m, e = c.m, c.e * g; U, A = c.giro_m('thigh', s), c.giro_m('calf', s); B = lambda b, p, r, a=0, **k: c.huevo(m(b, p, s), n3(*r) * e, (U if b == 'thigh' else A) @ f.rot((0, 0, 1), math.radians(a)), **k); K = lambda b, p, q, ra, rb, **k: c.cap(m(b, p, s), m(b, q, s), ra * e, rb * e, **k)
    B('thigh', (.008, .00, .004), (.069, .086, .080), k=.045); K('thigh', (.004, .02, 0), (0, 1, .002), .072, .044, k=.03); B('thigh', (.030, .40, .022), (.044, .148, .046), -3, k=.024); B('thigh', (.004, .42, .038), (.036, .150, .036), k=.022); B('thigh', (-.024, .66, .026), (.032, .078, .034), 5, k=.020); B('thigh', (.036, .74, .016), (.024, .070, .028), k=.020)
    B('thigh', (-.034, .26, -.006), (.036, .130, .048), k=.03); B('thigh', (.012, .50, -.034), (.038, .150, .036), k=.026); B('thigh', (-.018, .52, -.034), (.034, .145, .034), k=.026)
    B('calf', (0, 0, .002), (.044, .046, .042), k=.028); B('calf', (0, -.015, .036), (.0250, .030, .0160), k=.018); K('calf', (0, .08, .022), (0, .15, .030), .018, .012, k=.016)
    K('calf', (0, .06, .002), (0, .97, -.002), .040, .0265, k=.026); B('calf', (-.020, .27, -.026), (.033, .094, .036), 3, k=.018); B('calf', (.020, .25, -.024), (.031, .086, .033), -3, k=.018); B('calf', (.024, .34, .004), (.020, .100, .024), k=.018); K('calf', (-.006, .10, .026), (-.002, .92, .014), .0165, .0125, k=.014); K('calf', (0, .56, -.030), (0, 1.0, -.042), .0165, .0110, k=.020)
    for q in (1, -1): B('calf', (.030 * q, .985 + .016 * q, -.002), (.0140, .0165, .0155), k=.012)
DEDO_PIE = ((-.0255, .106, .066, .0150), (-.0040, .111, .058, .0112), (.0125, .105, .051, .0104), (.0270, .096, .043, .0099), (.0405, .083, .034, .0098))      # dónde nace cada dedo (de lado, adelante), cuánto mide y qué tan gordo
def pie(c, s, g=1.06):
    """El pie descalzo del que entrena sobre piedra: talón ancho, arco, tendones, dedos abiertos y agarrados al piso. En la figura de pie (el tobillo en 0.089, 0.104, -0.036)."""
    w, e = c.w, c.e; Rf = c.giro_w('foot', s); W = lambda x, y, z: w('foot', (.089 + x * g, y, -.036 + (z + .036) * g), s); B = lambda x, y, z: w('ball', (.089 + x * g, y, -.036 + (z + .036) * g), s); r = lambda *a: n3(*a) * e * g; ry = lambda a: Rf @ f.rot((0, 1, 0), math.radians(a) * s)
    c.huevo(W(0, .036, -.062), r(.0320, .0355, .0370), Rf, k=.020); c.cap(W(0, .118, -.036), W(0, .070, -.040), .0290 * e * g, .0300 * e * g, k=.022); c.cap(W(.001, .150, -.066), W(0, .052, -.084), .0115 * e * g, .0150 * e * g, k=.020)                                          # talón, tobillo y tendón de Aquiles
    c.cap(W(-.001, .086, -.022), W(-.006, .046, .062), .0320 * e * g, .0250 * e * g, k=.026); c.cap(W(-.012, .046, .040), B(-.012, .027, .098), .0260 * e * g, .0200 * e * g, k=.024); c.cap(W(.020, .019, -.045), B(.034, .0165, .072), .0190 * e * g, .0165 * e * g, k=.022); c.cap(W(.012, .034, .030), B(.022, .021, .084), .0210 * e * g, .0170 * e * g, k=.022)      # empeine y borde de afuera
    c.huevo(B(-.026, .0230, .096), r(.0190, .0200, .0260), ry(-6), k=.014); c.huevo(B(.030, .0170, .076), r(.0170, .0150, .0230), ry(16), k=.014); c.cap(W(.004, .042, -.010), B(.006, .030, .066), .0270 * e * g, .0205 * e * g, k=.022); c.huevo(W(-.034, .004, .018), r(.0170, .0150, .0400), Rf, k=.014, op=QUITA)                                               # los dos cojines y el arco
    c.huevo(W(-.0300, .1060, -.0290), r(.0125, .0150, .0140), Rf, k=.012); c.huevo(W(.0300, .0930, -.0390), r(.0120, .0155, .0130), Rf, k=.012)                                                                                                                                        # los maléolos
    for i, (x, z, l, t) in enumerate(DEDO_PIE):
        a, b, d = B(x, .0225, z), B(x * 1.07, .0270 - .0015 * i, z + l * .46), B(x * 1.10, .0125, z + l * .93); c.tubo([W(x * .42, .064 - .004 * i, .020), W(x * .86, .0400 - .0035 * i, z - .018), B(x, .0330 - .0030 * i, z + .004)], n3(.0052, .0050, .0040) * e * g, k=.009, tag=2)
        c.tubo([a, b, d], n3(t * 1.02, t * .96, t * .90) * e * g, k=.005, capa=2); c.huevo(B(x * 1.10, .0110, z + l * .92), r(t * 1.02, t * .80, t * 1.0), Rf, k=.004, capa=2); c.huevo(b, t * 1.02 * e * g, k=.004, capa=2); c.huevo(B(x * 1.11, .0125 + t * .66, z + l * .95), r(t * .68, t * .24, t * .64), Rf @ f.rot((1, 0, 0), .40), k=.0012, capa=2, tag=5)
    c.junta(2, 0, k=.010)
DEDOS = ((8, 34, 46, 26), (2, 38, 48, 28), (-4, 42, 50, 30), (-10, 46, 50, 30), (0, 0, 0)); PULGAR = ((36, 22), (28, 30), (18, 40))      # la mano se esculpe a medio cerrar: a igual distancia del puño y de la palma
def mano(c, s, km=1.28, gordo=1.0):
    """La mano de quien pega: palma ancha con sus dos cojines, nudillos gruesos y parejos, dedos llenos. Se piensa hacia la palma, a lo largo y hacia el pulgar. Da los lugares de los dedos (cuatro por dedo)."""
    i = c.esq.i['hand_l' if s > 0 else 'hand_r']; T, R_ = c.T[i], qmat(c.Q[i]) * n3(s, 1, 1); g = km * c.e; q = lambda x, y, z: T + R_ @ (n3(x, y, z) * g); h = lambda p_, r, **k: c.huevo(q(*p_), n3(*r) * g * gordo, R_, **k); O = {}
    h((0, .004, .000), (.0195, .030, .0265), k=.016); h((.0010, .050, .002), (.0150, .050, .0385), k=.016); h((.0100, .034, .0220), (.0150, .034, .0165), k=.014); h((.0085, .036, -.0200), (.0135, .036, .0145), k=.014); h((.0190, .054, .001), (.0070, .026, .0160), k=.012, op=QUITA)
    for n, ((ab, a1, a2, a3), Mc, F) in enumerate(zip(DEDOS[:4], C._MCP, C._FAL)):
        p0 = n3(*Mc); c.tubo([q(-.0120, .018, Mc[2] * .46), q(-.0125, .058, Mc[2] * .84), q(-.0090, Mc[1] - .004, Mc[2])], n3(.0035, .0045, .0070) * g * gordo, k=.009); P = [q(*p0)]; a = 0.0; b = math.radians(ab)
        for k_, l in enumerate(F): a += math.radians((a1, a2, a3)[k_]); p0 = p0 + n3(math.sin(a), math.cos(a) * math.cos(b), math.cos(a) * math.sin(b)) * l; P.append(q(*p0))
        z = (1.04, 1.07, 1.02, .90)[n] * g * gordo; h((Mc[0] - .0040, Mc[1] - .001, Mc[2]), (.0128, .0130, .0125), k=.009); d1, d2 = P[1] - P[0], P[2] - P[1]; c.tubo([P[0], P[0] + d1 * .5, P[1], P[1] + d2 * .5, P[2], P[3]], n3(.0112, .0100, .0102, .0094, .0094, .0082) * z, k=.004, capa=3); c.huevo(P[1] - R_[:, 0] * .0012 * z, .0109 * z, k=.006, capa=3)
        d = u_(P[3] - P[2]); x = u_(R_[:, 0] - d * (R_[:, 0] @ d)); y = u_(np.cross(d, R_[:, 2])); y = y * np.sign(y @ (P[1] - P[0])) if n < 9 else x; nd = -u_(np.cross(np.cross(d, P[2] - P[1]), d)); Rn = np.stack([np.cross(d, nd), d, nd], 1); c.huevo(P[3] - nd * .0016 * z, n3(.0076, .0086, .0070) * z, Rn, k=.004, capa=3); c.huevo(P[3] + nd * .0058 * z + d * .0004 * z, n3(.0056, .0068, .0020) * z, Rn, k=.0010, capa=3, tag=5); O[n] = P
    p0 = n3(.0105, .018, .0215); P = [q(*p0)]
    for (az, pa), l in zip(PULGAR, (.044, .034, .027)): az, pa = math.radians(az), math.radians(pa); p0 = p0 + n3(math.sin(pa), math.cos(pa) * math.cos(az), math.cos(pa) * math.sin(az)) * l; P.append(q(*p0))
    z = g * gordo; c.tubo([P[0], P[1], (P[1] + P[2]) / 2, P[2], P[3]], n3(.0150, .0122, .0108, .0112, .0094) * z, k=.005, capa=3); d = u_(P[3] - P[2]); lado = u_(R_[:, 0] * .72 - R_[:, 2] * .70); nd = -u_(lado - d * (lado @ d)); Rn = np.stack([np.cross(d, nd), d, nd], 1); c.huevo(P[3] - nd * .0016 * z, n3(.0094, .0098, .0078) * z, Rn, k=.004, capa=3); c.huevo(P[3] + nd * .0068 * z, n3(.0070, .0082, .0022) * z, Rn, k=.0010, capa=3, tag=5); O[4] = P; c.junta(3, 0, k=.009); return O

# ================================================================ los colores (medidos en la hoja; más claros que ahí, que la luz del juego los baja)
PIEL = c3(.398, .252, .170); NARANJA = (c3(.322, .134, .052), c3(.485, .240, .106), c3(.108, .041, .023)); MORADA = (c3(.225, .108, .135), c3(.395, .225, .258), c3(.056, .027, .038)); CARBON = (c3(.188, .170, .158), c3(.340, .312, .284), c3(.050, .044, .042)); VENDA = (c3(.415, .350, .270), c3(.640, .568, .462), c3(.126, .094, .070)); VENDA_P = (c3(.360, .282, .200), c3(.575, .472, .350), c3(.100, .074, .052))
SANGRE = c3(.200, .052, .038); CUENTA = (c3(.250, .142, .085), c3(.560, .370, .235), c3(.065, .034, .022)); TINTA = c3(.050, .058, .070); MUGRE = c3(.135, .092, .066); BRONCE = (c3(.500, .330, .150), c3(.830, .620, .330), c3(.130, .080, .042)); CUERO = (c3(.210, .130, .082), c3(.390, .265, .175), c3(.066, .040, .028)); SOMBRA = PIEL * c3(.500, .385, .355); ROJIZO = PIEL * c3(1.02, .70, .62)
GR = dict(cabeza=0, propio_torso=3, piel_torso=4, propio_piernas=16, propio_manos=19, piel_manos=20, propio_pies=25, propio_cinto=28, arma_2=49)

et = lambda tg: np.round(tg[:, 0] if np.ndim(tg) > 1 else tg).astype(int)                                # la etiqueta de cada punto
class Monje(G.Persona):
    """Lo suyo encima de Persona: una pieza puede traer hecha a mano la de cerca (`cerca`) y lo que nunca va puesto junto con lo demás (`aparte`) no le hace sombra a nadie."""
    def _de_cerca(s, m):
        x = getattr(m, 'cerca', None)
        if x is None: return super()._de_cerca(m)
        m.cerca = None; x.cuaja(); return x.j
    def cuaja(s, liviana=5400):
        ap = [m for m in s.L if getattr(m, 'aparte', None)]; base = [m for m in s.L if not getattr(m, 'aparte', None)]; s.L = base; super().cuaja(liviana); base = s.L
        for q in sorted({m.aparte for m in ap}): s.L = [m for m in ap if m.aparte == q]; super().cuaja(10 ** 9); base = base + s.L
        s.L = base
def con_cerca(p, m0, m2): p.L.remove(m2); m0.cerca = m2; return m0

# ================================================================ la piel
def piel(V, N, T, it=3, seca=.45, cv=None, vena=0.0):
    """El color de la piel, por lugar en el mundo: así dos pedazos que se tocan no dejan costura. Morena, curtida, con lo que sobresale lustroso y mugre en lo hondo."""
    cv = hondo(V, N, T, it) if cv is None else cv; n1, n2, n3_ = rn(V, 13, 31010, 3), rn(V, 58, 31011, 2), rn(V, 5, 31012, 2); K = np.tile(PIEL, (len(V), 1)); K = mez(K, PIEL * [.88, .83, .80], .55 * sm(-.15, .55, n1)); K = mez(K, PIEL * [1.06, .92, .86], .40 * sm(.05, .55, -n3_)); K = mez(K, np.minimum(PIEL * [1.26, 1.24, 1.22], 1), .85 * sm(.52, .72, cv)); K = mez(K, SOMBRA, .95 * sm(.475, .27, cv)); K = mez(K, MUGRE, seca * .60 * sm(.18, .62, n1 + .45 * n2 + .5 * (.5 - cv)))
    M = np.tile([.46, 0, .22, 0.0], (len(V), 1)); M[:, 0] += .10 * n2 + .12 * sm(.2, .6, n1) - .10 * sm(.50, .70, cv); return np.clip(K, 0, 1), np.clip(M, 0, 1), cv
def desnudo(p):
    """Todo el cuerpo de la cintura para arriba en una sola masa: la piel de la cabeza, la del torso y la de las manos empalman sin escalón."""
    c = p.masa(); hh, Rh, k, _ = CA.marco(c, p.kc); talle(c); HC.cuello(c, hh); [brazo(c, s) for s in (1, -1)]; return c, hh, Rh, k
ARRIBA = ['spine_01', 'spine_02', 'spine_03', 'neck_01'] + [f'{h}_{l}' for h in ('clavicle', 'upperarm', 'lowerarm') for l in 'lr']
def pesos_piel(p, V, c):
    """Los de la carne, y cerca del cuello los de la cabeza (iguales en los dos pedazos)."""
    H = p.cabeza_pesos(V); a_, b_ = p.Tp[p.post.i['neck_01']], p.Tp[p.post.i['Head']]; t = np.clip((V - a_) @ (b_ - a_) / ((b_ - a_) @ (b_ - a_)), -.6, 1.4); r = np.linalg.norm(V - a_ - t[:, None] * (b_ - a_), axis=1); w = np.maximum(sm(.108, .070, r) * sm(-.45, -.05, t), sm(.55, .85, t)); k = w < .999; W = H.copy()      # (el trapecio sigue a la clavícula, como la ropa que lleva encima)
    if k.any(): W[k] = p.carne_pesos(np.concatenate([V[k], [[-.60, .80, -.28], [.60, 1.62, .28]]]), c, ARRIBA)[:-2] * (1 - w[k])[:, None] + H[k] * w[k][:, None]      # (los dos puntos de más: que la cuenta mire siempre el mismo cuerpo entero)
    return W

# ================================================================ la cabeza
Y_BOCA = lambda ax: HC.BOCA - 1.1 - .0016 * ax * ax
def pesos_cara(p, q, W):
    """La quijada (gira en las orejas: en los labios de golpe, en los cachetes de a poco) y el párpado de arriba. `q`: milímetros de la hoja."""
    i, j = p.esq.i['quijada'], p.esq.i['parpados']; W = np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))); ax, y, z = np.abs(q[:, 0]), q[:, 1], q[:, 2]; an, am = np.degrees(np.arctan2(-(y + 22), z - 4)), np.degrees(np.arctan2(-(Y_BOCA(np.minimum(ax, 32)) + 22), 104.0)); en_labio = sm(30, 24, ax) * sm(84, 96, z)
    am = np.where(en_labio > .5, np.degrees(np.arctan2(-(Y_BOCA(ax) + 22), z - 4)), am); an_ = .35 + 13.0 * (1 - en_labio); w = sm(am - an_, am + an_, an) * sm(122, 84, an) * sm(-16, 22, z); d = np.hypot(np.hypot(ax - HC.OJO[0], y - HC.OJO[1]), z - HC.OJO[2]); x = ax - HC.OJO[0]; v = sm(8.6, 4.4, y + .010 * (x + 1.8) ** 2) * sm(19.5, 14.0, np.abs(x)) * (y > -1.6 - .012 * x * x) * (d < 19) * (z > 84)
    W *= (1 - np.maximum(w, v))[:, None]; W[:, i] += w; W[:, j] += v; return W
CEJA = ((8.6, 13.4), (15.5, 17.6), (26.0, 21.2), (37.0, 22.4), (47.0, 19.0), (55.0, 12.0)); CEJA_G = (2.2, 3.4, 3.5, 3.0, 2.2, .9)
def pinta_cabeza(V, N, T, q, como):
    """`como`: 0 la de jugar (la cara mide diez puntos: cuencas, cejas y boca con más contraste), 1 la liviana (más todavía), 2 la de cerca."""
    x, y, z = q.T; ax = np.abs(x); fr = sm(40, 70, z); K, M, cv = piel(V, N, T, 3 if como == 2 else 5, .20); n1, n2, n3_ = rn(q, .060, 41, 3), rn(q, .20, 42, 2), rn(q, .75, 43, 2); g = lambda a, b, c_, sa, sb, sc=99.0: np.exp(-((ax - a) / sa) ** 2 - ((y - b) / sb) ** 2 - ((z - c_) / sc) ** 2)
    K = mez(K, ROJIZO, (.55 * g(0, -36, 124, 12, 9, 16) + .45 * g(46, -20, 78, 15, 11, 24) + .40 * g(33, -13, 96, 13, 4.5, 14)) * fr); K = mez(K, ROJIZO * [1.02, .92, .90], .60 * sm(69, 74, ax) * (np.abs(y + 6) < 44)); K = mez(K, np.minimum(PIEL * [1.22, 1.20, 1.16], 1), .45 * (g(0, 48, 108, 34, 16) + g(0, -14, 114, 5.5, 18)) * fr)
    # el pelo que quiere volver y la sombra de la barba
    lin = np.interp(z, [-90, -62, -30, -8, 14, 26, 44, 70, 92, 110], [-70, -66, -42, -14, 8, 36, 52, 57, 62, 64]) + 11 * np.exp(-((ax - 42) / 12) ** 2) * fr; pe = sm(*((-9, 13), (-8, 11), (-13, 24))[como], y - lin + 4.5 * n2 + 3.5 * n3_); K = mez(K, c3(.205, .165, .145), pe * ((.62, .66, .50)[como] + .14 * sm(-.3, .4, n3_))); M[:, 0] = np.where(pe > .5, .40, M[:, 0])
    ba = sm(-40, -58, y + .45 * np.maximum(0, 26 - ax) * (ax > 11)) * sm(-138, -112, y) * sm(-6, 24, z) + .8 * g(0, -56, 114, 22, 5.0) * fr; ba = np.clip(ba, 0, 1) * (1 - .8 * g(0, -73, 112, 24, 8)); K = mez(K, c3(.180, .134, .112), ba * ((.50, .54, .38)[como] + .16 * sm(-.3, .4, n3_)))
    # cuencas, lo de al lado de la nariz, bajo el labio y bajo la quijada
    c0 = (1.30, 1.45, .66)[como]; K = mez(K, SOMBRA, np.clip(c0 * .80 * sm(1.35, .50, np.hypot((ax - 32) / 23, (y - 3.5) / 13.5)) * fr, 0, .95)); K = mez(K, SOMBRA * .85, np.clip(c0 * .70 * g(16.0, 2, 104, 5.0, 9.0) * fr, 0, .9)); K = mez(K, SOMBRA, np.clip(c0 * (.42 * g(55, -50, 78, 13, 24) + .50 * g(0, -91, 112, 16, 4.0) + .42 * g(23.5, -40, 108, 3.0, 9)) * fr, 0, .8)); K = mez(K, SOMBRA, .50 * sm(-112, -124, y) * sm(4, 44, z))
    # la boca
    yb = Y_BOCA(ax); la = PIEL * c3(.70, .520, .480); ar = sm(9.4, 6.4, (y - yb) * (1 + .010 * ax * np.maximum(0, ax - 12) / 12)) * (y >= yb); ab = sm(12.8, 9.6, yb - y) * (y < yb); K = mez(K, np.where((y >= yb)[:, None], la * .80, la * 1.04), .85 * (ar + ab) * sm(31, 25, ax) * sm(96, 101, z + .020 * ax * ax)); M[:, 0] = np.where((ar + ab) * (ax < 27) * (z > 98) > .5, .36, M[:, 0]); bo = sm((2.7, 3.4, 1.45)[como], (1.3, 1.8, .8)[como], np.abs(y - yb)) * sm(33, 28, ax) * sm(88, 93, z); K = mez(K, c3(.085, .036, .032), bo); K = mez(K, SOMBRA * .7, .7 * g(31.5, -73.6, 103, 3.2, 2.6) * fr)
    K = mez(K, c3(.080, .040, .034), sm(4.8, 3.2, np.sqrt((ax - 9.6) ** 2 + (y + 47.0) ** 2 * 1.3 + ((z - 117) * .6) ** 2)))                                                  # los hoyos de la nariz
    # el borde del párpado, el lagrimal y la raya de las pestañas
    X, Y = ax - HC.OJO[0], y; a = np.hypot(X + 1.8, Y + 38.2) - 41.3; b = np.hypot(X - .4, Y - 28.6) - 32.8; al = np.maximum(a, b); cer = (z > 80) * (np.abs(X) < 21); K = mez(K, c3(.090, .048, .038), cer * (Y > -1.2) * sm((2.4, 3.4, 1.7)[como], .5, np.abs(al - .3)) * .92); K = mez(K, PIEL * c3(.92, .56, .48), cer * (Y <= -1.2) * sm(2.0, .5, np.abs(al)) * .75); K = mez(K, SOMBRA * [1.05, .80, .84], cer * .45 * sm(6.5, 2.0, np.abs(Y + 13.5 + .012 * X * X)))
    if como: K = mez(K, SOMBRA * .30, (0, .92, 0)[como] * sm(1.15, .80, np.hypot(X / 15, (Y + .6) / 6.4)) * fr)                                                             # (la liviana no lleva ojos)
    # dos cicatrices viejas: la que le parte la ceja izquierda y la del pómulo
    for P_, w in ((((43, 30), (40, 21), (38.5, 12)), 1.3), (((-52, -14), (-42, -23), (-34, -27)), 1.1)): K = mez(K, PIEL * c3(1.20, 1.06, 1.02), .75 * sm(w * (2.4 if como == 2 else 3.4), w * .8, CA.linea(np.stack([x, y], 1), P_)) * fr)
    K = mez(K, c3(.090, .062, .050), (.92, .95, .50)[como] * sm((4.8, 5.4, 3.8)[como], 1.8, CA.linea(np.stack([ax, y], 1), CEJA)) * sm(8, 13, ax) * fr)
    M[:, 0] = np.clip(M[:, 0], .30, .9); return np.clip(K, 0, 1), M
def al_frente(P, off=0.0):
    """Lleva puntos (mm) a la cara, tirando derecho hacia atrás."""
    P = np.array(P, float); P[:, 2] = 150.0
    for _ in range(40): d = HC.cara_en(P); P[:, 2] -= np.clip(d - off, -2, 6) * .85
    return P
def cabeza(p):
    c, hh, Rh, k = desnudo(p); T, Q = p.esq.mundo(); mm = lambda P: np.array([hh(HC.a_marco(x)) for x in np.atleast_2d(P)]); q0 = qnor(cu.qdem(Rh)); p.esq.agrega('quijada', 'Head', mm((0, -22, 4))[0], q0); p.esq.agrega('parpados', 'Head', mm((0, 0, HC.OJO[2]))[0], q0)
    V, N, T, q = HC.malla(c, hh, Rh, k, .0017, limite=p.w('spine_03', (0, 1.450, -.03))[1] / p.e); o_ = p.w('spine_03', (0, 1.462, -.026)); r_ = np.hypot(V[:, 0] - o_[0], V[:, 2] - o_[2]); ba_ = sm(o_[1] + .055, o_[1] + .030, V[:, 1]); V = V - N * (.0035 * sm(.080, .104, r_) * ba_)[:, None]; V, T, N, q = C.recorta(V, T, np.where(ba_ > 0, .118 - r_, 1), N, q); N = u_(N); W = pesos_cara(p, q, pesos_piel(p, V, c)); ax, y, z = np.abs(q[:, 0]), q[:, 1], q[:, 2]; fr = sm(60, 84, z); cui = 1 + 9 * sm(1.5, .8, np.hypot((ax - 33) / 17, (y - 1) / 10)) * fr + 7 * sm(1.4, .7, np.hypot(ax / 28, (y + 73) / 11)) * fr + 4 * sm(1.4, .7, np.hypot(ax / 18, (y + 40) / 15)) * fr + 1.6 * sm(66, 71, ax) * (np.abs(y + 8) < 46) + .8 * fr + 1.2 * sm(-125, -150, y); p.rasgos = {}; p.piel = PIEL
    P = {}
    for como, meta in ((0, 3100), (1, 760), (2, 8400)): K, M = pinta_cabeza(V, N, T, q, como); P[como] = p.mete(('cabeza', 'cabeza_lejos', 'cabeza_cerca')[como], V, N, T, K, M, W, meta, 1, 0, cui if como != 1 else 1 + 2.5 * fr, (.030, .040, .030)[como], 1.0, nivel=(0, 1, None)[como], piso=.62, fina=1.0)
    con_cerca(p, P[0], P[2])
    # los ojos
    for como, (n, R_) in ((0, (10, (0, 2.5, 5.9, 9.4, 12.5))), (2, (18, (0, 1.1, 1.9, 2.45, 3.6, 5.0, 5.75, 6.5, 8.4, 10.2, 11.7, 12.5)))):
        L = []
        for s in (1, -1):
            v, t, rr = HC.globo(n, R_); W3 = mm(v * [s, 1, 1] + [HC.OJO[0] * s, HC.OJO[1], HC.OJO[2]]); o = mm((HC.OJO[0] * s, HC.OJO[1], HC.OJO[2]))[0]; nn = u_(W3 - o); al_ = v[:, 1] / 12.5; bl = c3(.600, .540, .480) * (1 - .30 * sm(-.1, .55, al_) - .22 * sm(7, 12, rr))[:, None]; bl = mez(bl, c3(.52, .26, .20), .55 * sm(8.5, 12, rr)); ir = mez(c3(.235, .125, .058), c3(.120, .060, .032), sm(4.6, 6.0, rr) + .8 * sm(-.05, .3, al_)); ir = ir * (1 + .25 * np.sin(np.arctan2(v[:, 1], v[:, 0]) * 9))[:, None]; K = np.where((rr < 6.2)[:, None], ir, bl); K = np.where((rr < 2.47)[:, None], c3(.016, .013, .014), K); L.append((W3, nn, t if s > 0 else t[:, ::-1], K))
            b = mm(np.array([(2.1 - .7, 1.7), (2.1 + .75, 1.7), (2.1 + .75, 3.1), (2.1 - .7, 3.1)]) @ np.array([[1, 0, 0], [0, 1, 0.0]]) + [HC.OJO[0] * s, HC.OJO[1], HC.OJO[2] + 12.95]); L.append((b, np.tile(Rh[:, 2], (4, 1)), np.array([(0, 1, 2), (0, 2, 3)], np.int32), np.tile(c3(.95, .92, .88), (4, 1))))
        V_, N_, T_ = junta([l[:3] for l in L]); K_ = np.concatenate([l[3] for l in L]); M_ = np.tile([.10, 0, 0, 0.0], (len(V_), 1)); M_[(K_ > .85).all(1), 3] = .30; P[como] = p.mete('ojos' if como == 0 else 'ojos_cerca', V_, N_, T_, K_, M_, 'Head', 9999, 1, piso=.72, liviana=1.0, nivel=0 if como == 0 else None, fina=1.0)
    con_cerca(p, P[0], P[2])
    # las cejas de cerca: pelos echados hacia afuera, en tres hileras sobre el arco
    r = np.random.default_rng(8); L = []; c_ = C.curva(np.array([(*a, 0) for a in CEJA]), 60)[:, :2]; g = np.interp(np.linspace(0, 1, 60), np.linspace(0, 1, 6), CEJA_G)
    for s in (1, -1):
        for i in range(96):
            f_ = r.random(); j = int(f_ * 59); a = c_[j] + [0, (r.random() - .5) * 2 * g[j]]; d = u_(n3(1, .75 - 1.5 * f_ + .5 * r.normal() * .4, 0))[:2]; l = 6.6 * (1 - .35 * f_) * r.uniform(.8, 1.2)
            if s > 0 and abs(a[0] - 40) < 1.7: continue                                                # por ahí pasa la cicatriz
            la = n3(-d[1], d[0], 0) * .62; P0 = np.array([(*a, 0), (*(a + d * l * .55), 0), (*(a + d * l), 0)]); X = al_frente(np.concatenate([P0[:2] - la, P0[:2] + la, P0[2:]]), .0) + [0, 0, .55]; X[4, 2] += .7; X = X * [s, 1, 1]; v = mm(X); t = np.array([(0, 1, 3), (0, 3, 2), (1, 4, 3)], np.int32); L.append((v, np.tile(Rh[:, 2], (5, 1)), t if s > 0 else t[:, ::-1]))
    V_, N_, T_ = junta(L); e0 = p.mete('cejas', V_[:3], N_[:3], np.array([[0, 1, 2]], np.int32), PIEL, (.6, 0, 0, 0), 'Head', 9999, 1, piso=.8, nivel=0, liviana=1.0, fina=1.0); e2 = p.mete('cejas_cerca', V_, N_, T_, np.tile(c3(.190, .128, .096), (len(V_), 1)), (.8, 0, 0, 0), 'Head', 9999, 1, piso=.8, fina=1.0); con_cerca(p, e0, e2); return hh, Rh, k, mm

# ================================================================ el tronco desnudo, las venas y la tinta
def infla(c, g, funde=0.0, tag=None):
    """Las masas que hay en `c`, `g` metros más gordas y fundidas al menos `funde`: la tela pasa por encima de los huecos."""
    L = []
    for t, op, ca, k, q, esf, ru, tg in c.L:
        q, esf = list(q), list(esf); s = -g if op == QUITA else g
        if t == C.CAP: q[6] += s; q[7] += s; mi = min(q[6], q[7])
        elif t == C.CHATA: r, fa = (q[6] + q[7]) / 2, q[11]; q[6] += s; q[7] += s; q[11] = (r + s) / max(r / fa + s, .004); mi = min(q[6], q[7])
        elif t == C.HUEVO: q[12] += s; q[13] += s; q[14] += s; mi = min(q[12:15])
        else: mi = 1
        if mi > .002: esf[3] += s; L.append((t, op, ca, k if op == QUITA else max(k, funde), q, esf, ru, tg if tag is None else tag))
    c.L = L; return c
def arruga_en(c, cb, P, r, k=.012, off=.0, n=9, tag=0, op=UNE):
    """Un pliegue: una cuerda acostada sobre la superficie `cb` por unos puntos."""
    q = pega(curva(np.asarray(P, float), n), cb, off, 10); c.tubo(list(q), np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), np.asarray(r, float)) * c.e, k=k, tag=tag, op=op)
def venas(c, V, N, T, cb=None):
    """Las de quien pega todos los días: bajan por el bíceps, cruzan el codo y se abren en el antebrazo."""
    cb = cb or campo_de(c); m = c.m; d = np.zeros(len(V)); az = np.zeros(len(V))
    for s in (1, -1):
        for P, a in (((('upperarm', (.026, .30, .040)), ('upperarm', (.012, .48, .050)), ('upperarm', (-.004, .72, .046)), ('lowerarm', (-.012, .02, .040)), ('lowerarm', (.004, .20, .040)), ('lowerarm', (.016, .46, .032)), ('lowerarm', (.012, .84, .024))), 1.0), ((('lowerarm', (-.010, .04, .040)), ('lowerarm', (-.026, .22, .034)), ('lowerarm', (-.022, .50, .030)), ('lowerarm', (-.010, .90, .022))), .8), ((('lowerarm', (.030, .12, .020)), ('lowerarm', (.034, .34, .004)), ('lowerarm', (.026, .62, -.010)), ('lowerarm', (.012, .92, -.016))), .7)):
            q = pega(curva([m(b, x, s) for b, x in P], 34), cb, .0); q = q + .0016 * np.stack([ondas(np.arange(34) / 3.1, 1, 71 + i + s) for i in range(3)], 1); k = ((V > q.min(0) - .02) & (V < q.max(0) + .02)).all(1); t, r = C.camino(V[k], q); w = a * sm(0, 2, t) * sm(33, 30, t); d[k] = np.maximum(d[k], .0017 * w * np.exp(-(r / .0030) ** 2)); az[k] = np.maximum(az[k], w * np.exp(-(r / .0042) ** 2))
    V = V + N * d[:, None]; return V, C.normales_de(V, T), az
def torso(p, c):
    """La piel del pecho, la espalda y los brazos hasta la muñeca (las manos vendadas le van por encima)."""
    V, N, T, tg = c.malla(.0040); V, N, az = venas(c, V, N, T); W = pesos_piel(p, V, c); K, M, cv = piel(V, N, T, 3); K = mez(K, PIEL * c3(.74, .74, .78), .45 * az); o = p.w('spine_03', (0, 1.4640, -.026)); r = np.hypot(V[:, 0] - o[0], V[:, 2] - o[2])
    for s in (1, -1):                                                                                  # las tetillas y las cicatrices del que recibió
        q = pega(np.array([p.w('spine_03', (.098, 1.352, .120), s)]), campo_de(c), 0)[0]; K = mez(K, PIEL * c3(.60, .40, .36), .85 * sm(.0125, .0085, np.linalg.norm(V - q, axis=1)))
    for P, w in (((('spine_03', (-.020, 1.392, .12)), ('spine_03', (-.066, 1.366, .13)), ('spine_03', (-.112, 1.372, .11))), .0024), ((('spine_02', (-.090, 1.245, .10)), ('spine_02', (-.052, 1.205, .11)))  , .0020)): q = pega(curva([p.w(b, x) for b, x in P], 14), campo_de(c), 0); K = mez(K, PIEL * c3(1.24, 1.05, 1.00), .8 * sm(w * 1.6, w * .7, C.camino(V, q)[1]))
    g = np.maximum(o[1] - V[:, 1], r - .106); g = np.minimum(g, V[:, 1] - p.w('spine_01', (0, 1.000, 0))[1])
    for l in 'lr': a = p.a_lo_largo(V, f'lowerarm_{l}', f'hand_{l}'); cer = np.linalg.norm(V - p.J(f'hand_{l}'), axis=1) < .16; g = np.where(cer, np.minimum(g, (.985 - a) * .25), g); V = V - N * (.0042 * sm(.15, .23, a) * (np.abs(V[:, 0]) > .30))[:, None]      # (bajo la venda, un pelo más flaco: nunca asoma)
    V, T, N, K, W, M = C.recorta(V, T, g, N, K, W, M); return p.mete('piel_torso', V, u_(N), T, K, M, W, 2900, 0, 4, None, .016, .30, piso=.42, fina=2.3)
def radios(cb, O, D, r1=.17, n=26):
    """Hasta dónde llega la piel desde un eje `O` hacia `D` (cerrando desde afuera)."""
    r = np.full(len(O), float(r1))
    for _ in range(n): r = np.maximum(r - cb(O + D * r[:, None])[0] * .90, .004)
    return r
class Miembro:
    """Un brazo o una pierna desenrollados: un lugar por lo largo (0 a 1 de un hueso) y la vuelta (grados: 0 afuera, 90 adelante)."""
    def __init__(s, c, cb, hueso, l, nt=44, na=40, t0=-.12, t1=1.08):
        s.c, s.h, s.l = c, hueso, l; s.t, s.a = np.linspace(t0, t1, nt), np.linspace(0, 360, na + 1); A, T_ = np.meshgrid(np.radians(s.a), s.t); A, T_ = A.ravel(), T_.ravel(); O, D = s.eje(T_), s.hacia(A); s.r = radios(cb, O, D).reshape(nt, na + 1); s.largo = np.linalg.norm(s.eje(1.0) - s.eje(0.0))
    def eje(s, t): t = np.asarray(t, float); a, b = s.c.m(s.h, (0, 0, 0), s.l), s.c.m(s.h, (0, 1, 0), s.l); return a + (b - a) * t[..., None]
    def hacia(s, a): G_ = s.c.giro_m(s.h, s.l); return np.cos(a)[..., None] * G_[:, 0] + np.sin(a)[..., None] * G_[:, 2]
    def radio(s, t, g):
        from scipy.ndimage import map_coordinates as mc
        t, g = np.broadcast_arrays(np.asarray(t, float), np.asarray(g, float)); return mc(s.r, [np.interp(t.ravel(), s.t, np.arange(len(s.t))), (g.ravel() % 360) / 360 * (len(s.a) - 1)], order=1, mode='nearest').reshape(t.shape)
    def en(s, t, g, off=0.0): t, g = np.broadcast_arrays(np.asarray(t, float), np.asarray(g, float)); return s.eje(t) + s.hacia(np.radians(g)) * (s.radio(t, g) + off)[..., None]
    def normal(s, t, g): e = .012; d1 = s.en(np.asarray(t) + e, g) - s.en(np.asarray(t) - e, g); d2 = s.en(t, np.asarray(g) + 5) - s.en(t, np.asarray(g) - 5); n = u_(np.cross(d1, d2)); return n * np.sign((n * s.hacia(np.radians(np.asarray(g, float)))).sum(-1, keepdims=True))
# las letras de su orden: inventadas, de trazo de pincel (cada trazo: de dónde a dónde en un cuadro de 1 x 1, y si engancha)
LETRAS = (((.1, .9, .9, .9), (.5, 1, .5, .1), (.5, .5, .85, .35)), ((.15, .95, .15, .1), (.15, .1, .85, .1), (.5, .8, .85, .55)), ((.5, 1, .5, 0), (.1, .7, .9, .7), (.2, .3, .8, .3)), ((.1, .85, .85, .95), (.8, .95, .25, .05), (.45, .45, .9, .2)), ((.2, 1, .2, .45), (.2, .45, .85, .45), (.85, .45, .85, 0), (.55, .95, .55, .7)), ((.1, .2, .9, .2), (.3, .9, .3, .2), (.7, .75, .7, .2)), ((.5, .95, .1, .5), (.1, .5, .5, .05), (.5, .05, .9, .5)), ((.1, .95, .9, .8), (.5, .85, .3, .1), (.55, .5, .95, .05)))
def tinta(p, c, cb):
    """La escritura que lleva en los brazos y en el hombro desnudo: trazos cosidos a la piel (así se leen de cerca y de lejos son una mancha oscura con filo)."""
    V, N, T, W, o = [], [], [], [], 0; r = np.random.default_rng(12)
    for l, Z in ((1, (('upperarm', .47, .80, (28, 58, 88), 4, .0165), ('lowerarm', .015, .135, (52, 82), 2, .0125))), (-1, (('upperarm', .20, .80, (20, 48), 7, .0170), ('upperarm', .47, .80, (76,), 4, .0165), ('lowerarm', .015, .135, (40, 70), 2, .0125)))):
        for h, t0, t1, GG, n, al in Z:
            q = Miembro(c, cb, h, l); ra = q.radio((t0 + t1) / 2, 60).item(); paso = (t1 - t0) / n
            for g0 in GG:
                for i in range(n):
                    for x0, y0, x1, y1 in LETRAS[r.integers(len(LETRAS))]:
                        f_ = np.linspace(0, 1, 4); x, y = x0 + (x1 - x0) * f_, y0 + (y1 - y0) * f_; d = u_(n3(x1 - x0, y1 - y0, 0)); w = al * .115 * np.array([1.0, .85, .8, .35]) * r.uniform(.85, 1.2); x = x + .05 * r.normal(); y = y + .04 * r.normal(); X = np.concatenate([x * al - d[1] * w, x * al + d[1] * w]); Y = np.concatenate([y * al + d[0] * w, y * al - d[0] * w]); t = t0 + paso * (i + .92) - Y / q.largo; g = g0 + np.degrees(X / ra); v = q.en(t, g, .0011); V.append(v); N.append(q.normal(t, g)); T.append(np.array([z for k in range(3) for z in ((k, k + 1, k + 5), (k, k + 5, k + 4))], np.int32) + o); o += 8
    V, N, T = np.concatenate(V), np.concatenate(N), np.concatenate(T); T = G.derecho(V, N, T); n1 = rn(V, 120, 55, 2); K = mez(TINTA, PIEL * .55, .45 * sm(.0, .6, n1)); m = p.mete('tinta', V, N, T, K, (.62, 0, .05, 0), pesos_piel(p, V, c), 9999, 0, 4, piso=.55, nivel=0, liviana=1.0, fina=1.0); return m

# ================================================================ la túnica de un solo hombro, el faldón y las cuentas
def escote(p, V):
    """Por dónde va el borde: del cuello a su izquierda, cruza el esternón y pasa por debajo del pecho derecho. Positivo: hay túnica."""
    a, b = p.w('spine_03', (.084, 1.530, 0)), p.w('spine_03', (-.160, 1.296, 0)); d = u_((a - b) * [1, 1, 0]); n = n3(-d[1], d[0], 0); s = (V - b) @ d / np.linalg.norm((a - b)[:2]); return -((V - b) @ n) - .012 * np.sin(np.clip(s, 0, 1) * math.pi) * sm(-.02, .06, V[:, 2]) + .10 * np.maximum(0, -V[:, 2] - .02)
def pliegues_tunica(p, V, man):
    """Los pliegues de la túnica, pocos y anchos: nacen fruncidos en el hombro izquierdo, se abren en abanico hacia el costado derecho y mueren a distinta altura; sobre la faja, otros cortos que suben de ella. Da cuánto sale la tela (m) y qué tan metida está (0 el lomo, 1 el fondo)."""
    e = p.e; S = p.w('spine_03', (.102, 1.512, -.02)); dx, dy = S[0] - V[:, 0], S[1] - V[:, 1]; r = np.hypot(dx, dy) / e; fi = np.arctan2(dx, dy); per = .215; x = fi / per + .42 * rn(V, 5.5, p.s0 + 51, 2) + .30 * sm(.10, .40, r); am = np.clip(.62 + .36 * np.sin(2.05 * x + .9) + .16 * np.sin(4.7 * x + .3), .16, 1.0); mu = .36 + .13 * np.sin(2.7 * x + .4)
    c1 = .5 + .5 * np.cos(2 * math.pi * x); a1 = np.minimum(.0310 * r, .0118) * am * sm(mu + .10, mu - .10, r) * sm(.035, .085, r) * sm(-.55, -.30, fi) * sm(1.30, 1.02, fi)
    ax = p.w('spine_01', (0, 1.06, -.012)); y = (V[:, 1] - ax[1]) / e + 1.06; th = np.arctan2(V[:, 0] - ax[0], V[:, 2] - ax[2]); x2 = th / (2 * math.pi) * 13 + .55 * rn(V * [1, .35, 1], 6, p.s0 + 52, 2); am2 = np.clip(.60 + .38 * np.sin(1.7 * x2 + 2.2) + .15 * np.sin(3.9 * x2), .15, 1); c2 = .5 + .5 * np.cos(2 * math.pi * x2); al = sm(1.170, 1.235, y + .035 * np.sin(1.3 * x2)); a2 = .0112 * am2 * (1 - al)
    bo = .0125 * np.exp(-((y - 1.122) / .030) ** 2) * (.75 + .5 * rn(V * [1, .3, 1], 7, p.s0 + 53, 2)); q1, q2 = c1 ** .62, c2 ** .62; d = a1 * (2 * q1 - 1.05) * al ** .5 + a2 * (2 * q2 - 1.05) + bo; f_ = np.maximum((1 - c1) * np.minimum(a1 / .0060, 1) * al, (1 - c2) * np.minimum(a2 / .0070, 1))
    G_ = p.c.giro_m('upperarm', 1); t = p.a_lo_largo(V, 'upperarm_l', 'lowerarm_l'); q = V - p.J('upperarm_l'); an = np.arctan2(q @ G_[:, 2], q @ G_[:, 0]); x3 = an / (2 * math.pi) * 7 + .45 * rn(V, 9, p.s0 + 54, 2) + .5 * np.clip(t, 0, 1); c3_ = .5 + .5 * np.cos(2 * math.pi * x3); a3 = (.0026 + .0082 * np.clip(t, 0, 1)) * np.clip(.65 + .4 * np.sin(2.3 * x3), .2, 1); k = sm(.02, .22, t) * man; return d * (1 - k) + a3 * (2 * c3_ ** .62 - 1.05) * k, f_ * (1 - k) + (1 - c3_) * np.minimum(a3 / .006, 1) * k
def tunica(p):
    """El talle: tela pesada recogida en el hombro izquierdo, que baja en pliegues al costado derecho y se embolsa sobre la faja. La manga corta, arrancada."""
    w, m, e = p.w, p.c.m, p.e; c = p.masa(); talle(c); cin = p.masa(); talle(cin); infla(c, .0100, .050)
    # el hombro y la manga: ancha, de caída, más larga por debajo
    c.cap(w('clavicle', (.066, 1.468, -.040)), w('clavicle', (.176, 1.462, -.050)), .062 * e, .068 * e, k=.05); c.cap(m('upperarm', (.004, .02, 0)), m('upperarm', (.004, .34, .004)), .0720 * e, .0770 * e, k=.035, tag=1); c.cap(m('upperarm', (.002, .34, .004)), m('upperarm', (-.012, .92, .000)), .0770 * e, .0980 * e, k=.02, tag=1)
    c.cap(m('upperarm', (-.001, .30, .002)), m('upperarm', (-.012, 1.02, .0)), .0590 * e, .0880 * e, k=.006, op=QUITA, tag=4)
    V, N, T, tg = c.malla(.0046); tg = et(tg); ma_ = (tg == 1) | (tg == 4); d_, fo = pliegues_tunica(p, V, ma_); V = V + N * d_[:, None]; N = C.normales_de(V, T); V, N = C.pliega(V, N, T, [(w('spine_01', (.02, 1.10, 0)), w('spine_03', (.10, 1.50, -.02)), .19, .0011, .052, 1.3), (m('upperarm', (0, .05, 0)), m('upperarm', (0, .95, 0)), .10, .0016, .050, .9)], 1.0, p.s0 + 31)
    ci = sm(1.137, 1.112, (V[:, 1] - w('spine_01', (0, 1.062, 0))[1]) / e + 1.062); d_, n_ = campo_de(cin)(V); V = V - n_ * (np.maximum(d_ - .0075, 0) * ci)[:, None]; N = C.normales_de(V, T)      # ceñida bajo la faja
    # el borde: la tela doblada sobre sí misma, más gorda justo al lado del corte
    g = escote(p, V); man = (tg == 1) | (tg == 4); V = V + N * (.0060 * np.exp(-((g - .012) / .010) ** 2) * (~man))[:, None]; N = C.normales_de(V, T)
    # el color: paños grandes que cambian de a poco; lo oscuro, solo donde la tela se mete de verdad
    cv = hondo(V, N, T, 16); n1, n2 = rn(V, 6, p.s0 + 32, 3), rn(V, 21, p.s0 + 33, 2); K = mez(NARANJA[0], NARANJA[1], .42 * sm(-.15, .55, n1 + .25 * n2)); K = mez(K, NARANJA[0] * [.66, .60, .58], .40 * sm(.0, .6, -n1)); so = mez(NARANJA[0] * .52, NARANJA[2], .45); K = mez(K, so, .74 * fo ** 2.0); K = mez(K, so, .46 * sm(.45, .24, cv)); K = mez(K, NARANJA[1], .34 * sm(.55, .82, cv)); K = mez(K, MUGRE * .8, .42 * sm(.16, .62, n1 + .45 * n2 - .1)); K = mez(K, MUGRE * .75, .40 * sm(1.20, 1.09, V[:, 1])); K = mez(K, NARANJA[2] * .9, .80 * sm(.010, .0, g) * (~man)); K = mez(K, SANGRE, .70 * sm(.32, .55, rn(V, 13, p.s0 + 35, 2)) * sm(1.28, 1.20, V[:, 1])); K[tg == 4] = NARANJA[2] * .75
    # el corte: el escote, la boca de la manga (más larga por debajo, en picos) y lo que tapa la faja
    a = p.a_lo_largo(V, 'upperarm_l', 'lowerarm_l'); G_ = p.c.giro_m('upperarm', 1); q = V - p.J('upperarm_l'); an = np.arctan2(q @ G_[:, 2], q @ G_[:, 0]); la = np.linalg.norm(p.J('lowerarm_l') - p.J('upperarm_l')); boca = .60 - .16 * np.cos(an - .3); s_ = (an + math.pi) * .092; g = np.where(man | ((a > .30) & (V[:, 0] > p.J('upperarm_l')[0])), (boca - a) * la - R.filo(s_, 77, .052, .050), g); g = np.where((V[:, 0] < .10) | ~man, np.minimum(g, V[:, 1] - w('spine_01', (0, 1.062, 0))[1]), g)
    y_ = p.J('upperarm_l')[1]; al_ = sm(y_ - .16, y_ - .04, V[:, 1])[:, None]; W_ = np.where(man[:, None], p.carne_pesos(V, c), p.torso_pesos(V, c) * (1 - al_) + pesos_piel(p, V, p.torso_carne) * al_); W_ = G.parejo(W_, T, 8); o_ = w('spine_03', (0, 1.462, -.026)); ce_ = (sm(.175, .135, np.hypot(V[:, 0] - o_[0], V[:, 2] - o_[2])) * sm(o_[1] - .075, o_[1] - .035, V[:, 1]))[:, None]; W_ = W_ * (1 - ce_) + pesos_piel(p, V, p.torso_carne) * ce_; M = np.tile([.90, 0, .10, 0.0], (len(V), 1)); V1, T1, N1, K1, W1, M1 = C.recorta(V, T, g, N, K, W_, M); p.mete('tunica', V1, u_(N1), T1, K1, M1, W1, 2250, 0, 3, None, .020, .26, borde=40.0, piso=.50, fina=2.2); return V, W_, c
def faldon(p, pant):
    """De la faja para abajo: el paño en picos, largo al medio y corto a los lados, cortado y soltado una vez; lo mueve el molde del ropero."""
    import ropero as RO
    b = p.masa(); pant(b); cb = p.masa(); talle(cb); infla(cb, .012, .04); y0 = p.w('spine_01', (0, 1.062, 0))[1]; X, u, v, m = R.molde_falda(p, campo_de(cb), y0, .455, vuelo=.105, frunces=9, hondo_=.024, nu=132, nv=44, off=.004, dado=7); X = R.suelta(X, m, True, np.where(v < .030, 1.0, 0), b.tabla(), .010, cuadros=44, viento=(0, 0, -.1)); d_, n_ = campo_de(cb)(X.reshape(-1, 3)); q_ = y0 - X.reshape(-1, 3)[:, 1]; X = (X.reshape(-1, 3) - n_ * (np.maximum(d_ - (.0045 + .020 * sm(.050, .100, q_)), 0) * sm(.110, .058, q_))[:, None]).reshape(X.shape); t = R.Tela(RO.Caida('faldon', X, m, True), 3, .0052, p.s0 + 40)
    n1 = rn(t.V, 7, p.s0 + 42, 3); n2 = rn(t.V, 24, p.s0 + 43, 2); K = t.pinta(*NARANJA, p.s0 + 41, .30, (2.4, .8)); K = mez(mez(NARANJA[0], NARANJA[1], .35 * sm(-.1, .6, n1)), K, .62); K = mez(K, NARANJA[0] * [.66, .60, .58], .38 * sm(.0, .6, -n1)); K = mez(K, SANGRE, .70 * sm(.34, .56, rn(t.V, 11, p.s0 + 44, 2)))
    # hasta dónde llega: el pico de adelante casi a la rodilla, corrido a su izquierda; el de atrás un poco más corto; los costados, a media cadera
    th = (t.u * 2 * math.pi + math.pi) % (2 * math.pi) - math.pi; lar = np.interp(np.degrees(th), [-180, -150, -110, -80, -45, -12, 8, 30, 60, 95, 130, 165, 180], [.500, .420, .300, .275, .330, .490, .560, .470, .330, .290, .350, .520, .500]) * p.e; g = lar - t.baja - R.filo(t.s, 41, .105, .070, .10) - R.filo(t.s, 42, .030, .020, .2) - .012 * np.abs(n1)
    K = mez(K, MUGRE * .95, .66 * sm(.120, .010, g + .075 * n1 + .035 * n2)); K = mez(K, MUGRE * .55, .60 * sm(.030, .0, g + .018 * n2))      # el ruedo: barro seco que sube, hollín en el filo
    V, N, T, K, M, uv = t.corta(g, K, (.92, 0, .14, 0)); RO.cuelga(p, 'faldon', V, N, T, K, M, 1250, grupo=3, borde=30.0, color=.020, liviana=.24, piso=.46, fina=1.9); return t
def bola_(per, la, r):
    """Una cuenta: anillos de `la` puntos (radio, alto, en radios) cerrados con una punta en cada lado."""
    g = np.arange(la) / la * 2 * math.pi; V = [np.stack([np.cos(g) * a * r, np.full(la, b * r), np.sin(g) * a * r], 1) for a, b in per] + [np.array([[0, -r, 0], [0, r, 0]])]; m = len(per); i = np.arange(la); j = (i + 1) % la; T = [np.stack([np.full(la, m * la), i, j], 1), np.stack([np.full(la, m * la + 1), (m - 1) * la + j, (m - 1) * la + i], 1)]
    for k in range(m - 1): a, b = k * la, (k + 1) * la; T += [np.stack([a + i, b + i, b + j], 1), np.stack([a + i, b + j, a + j], 1)]
    return np.concatenate(V), np.concatenate(T).astype(np.int32)
def cuentas(p, campo):
    """El collar largo: cincuenta y pico de cuentas de madera gastada, la mayor con su brasa adentro y la borla. Cuelga de su propia cadena."""
    from scipy.ndimage import gaussian_filter1d as gf
    w = p.w; r = .0102 * p.e; A = [w('spine_03' if y > 1.27 else 'spine_02', (x, y, z)) for x, y, z in ((0, 1.236, .14), (.026, 1.252, .14), (.050, 1.300, .14), (.064, 1.362, .13), (.072, 1.424, .10), (.076, 1.474, .06), (.074, 1.512, .000), (.060, 1.534, -.060), (.030, 1.540, -.100), (0, 1.542, -.110))]; P = np.array(A + [q * [-1, 1, 1] for q in A[-2:0:-1]]); P = np.concatenate([P, P[:1]]); q = pega(curva(P, 160), campo, r * .86, 16); q = pega(gf(q[:-1], 2.2, axis=0, mode='wrap'), campo, r * .92, 5); q = np.concatenate([q, q[:1]]); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; ini, fin = .023, l[-1] - .023; n = int((fin - ini) / (2 * r * 1.03)); B = np.stack([np.interp(np.linspace(ini, fin, n), l, q[:, k]) for k in range(3)], 1); D = u_(np.gradient(B, axis=0)); dice(n, 'cuentas')
    f0 = p.c.giro_w('spine_02')[:, 2]; ma = q[0] + n3(0, -.006, 0) + f0 * .004; a0 = w('spine_03', (0, 1.462, .072)); hs = p.esq.cadena('cuelga_cuentas', 'spine_03', np.array([a0, a0 + (ma - a0) * .52, ma, ma + n3(0, -.075, .002)]))
    yy = lambda V: np.clip((a0[1] - V[:, 1]) / (a0[1] - ma[1]), -1, 3); z0 = w('spine_03', (0, 1.462, 0))[2]
    def pesos(V, C_):
        """Cada cuenta va entera (`C_`: su centro): arriba con el cuerpo, adelante con la cadena."""
        t = yy(C_); d = sm(-.02, .06, C_[:, 2] - z0); k = sm(.04, .34, t) * d; k2 = sm(.44, .66, t) * d; k3 = sm(.985, 1.10, t) * d; H = p.carne_pesos(C_, p.torso_carne, ['spine_03', 'neck_01', 'clavicle_l', 'clavicle_r']); X = np.zeros((len(V), p.nb)); X[:, :H.shape[1]] += H * (1 - k)[:, None]; X[:, hs[0]] = k - np.minimum(k, k2); X[:, hs[1]] = np.minimum(k, k2) - k3; X[:, hs[2]] = k3; return X
    par = {}
    for como, (la, per) in ((0, (5, ((1.0, 0),))), (2, (7, ((.40, -.88), (.94, -.36), (.94, .36), (.40, .88))))):
        V, N, T, K, Ce, o = [], [], [], [], [], 0
        v0, t0 = bola_(per, la, r)
        n0 = u_(v0 * [1, .8, 1]); r2 = np.random.default_rng(3)
        for b, d in zip(B, D):
            x = u_(np.cross(d, [.3, .2, .9])); R_ = np.stack([x, d, np.cross(x, d)], 1); es = r2.uniform(.90, 1.07); to = r2.uniform(.72, 1.25); v = v0 * es @ R_.T + b; V.append(v); nn = n0 @ R_.T; N.append(nn); T.append(t0 + o); o += len(v); al = np.abs(v0[:, 1]) / r; K.append(np.clip(mez(mez(CUENTA[0] * to, CUENTA[1] * to, .55 * sm(.2, .9, nn[:, 1] * .6 + nn[:, 2] * .5)), CUENTA[2], .85 * sm(.70, .97, al)), 0, 1)); Ce.append(np.tile(b, (len(v), 1)))
        V, N, T, K, Ce = (np.concatenate(z) for z in (V, N, T, K, Ce)); T = G.derecho(V, N, T); par[como] = p.mete('cuentas' + ('_cerca' if como else ''), V, N, T, K, (.34, 0, .06, 0), pesos(V, Ce), 9999, 10, 3, piso=.42, nivel=None, liviana=.30, fina=1.0)
    con_cerca(p, par[0], par[2])
    # la cuenta mayor: una brasa engastada en bronce. Es lo que enciende (y lo que lo alumbra)
    y = n3(0, 1, 0); z = u_(f0 * [1, 0, 1]); R_ = np.stack([np.cross(y, z), y, z], 1); s = r / .0102; W1 = lambda n: p.tabla(n, **{p.esq.n[hs[1]]: 1.0})
    v, _, t = C.torno([(0, .021), (.0060, .019), (.0095, .013), (.0070, .009), (.0070, -.009), (.0098, -.013), (.0090, -.019), (.0050, -.023), (0, -.023)], 9); V, N, T, K, M = C.junta_piezas([(v * s, t, BRONCE[0], (.36, .88, 0, 0), 40)], ma, R_); p.mete('cuenta_mayor', V, N, T, K, M, W1(len(V)), 9999, 10, 3, piso=.5, liviana=.6, fina=1.0)
    v, _, t = C.torno([(0, .0125), (.0085, .0095), (.0126, .0), (.0085, -.0095), (0, -.0125)], 9); g = np.hypot(v[:, 0], v[:, 1]) / .0126; V = v * s @ R_.T + ma; N = u_(v) @ R_.T; p.mete('brasa', V, N, G.derecho(V, N, t), mez(c3(1.0, .60, .20), c3(.80, .20, .04), sm(.2, 1.0, g)), np.stack([.4 + 0 * g, 0 * g, .2 + 0 * g, .80 - .25 * g], 1), W1(len(V)), 9999, 10, 3, piso=.9, liviana=.7, fina=1.0)
    # la borla
    k = p.masa(); a = ma + n3(0, -.024, 0) * s; k.huevo(a + n3(0, -.006, 0), n3(.0095, .0115, .0095) * s, k=.004); rb = np.random.default_rng(9)
    for i_ in range(15): an = i_ * 2.399; q0 = n3(math.cos(an), 0, math.sin(an)); ra = .0070 * math.sqrt((i_ + .5) / 15); k.tubo([a + q0 * ra + n3(0, -.012, 0), a + q0 * (ra * 1.7 + .002) + n3(0, -.042, 0), a + q0 * (ra * 1.9 + .0035) + n3(0, -.070 - .012 * rb.random(), 0)], n3(.0036, .0042, .0022) * s, k=.0022)
    V, N, T, _ = k.malla(.0022); cv = hondo(V, N, T, 3); K = mez(mez(CUENTA[0] * [1.5, 1.25, 1.1], CUENTA[1], sm(.48, .75, cv)), CUENTA[2], .9 * sm(.48, .25, cv)); K = mez(K, MORADA[0] * 1.3, .9 * np.exp(-((V[:, 1] - (a[1] - .015)) / .0035) ** 2)); W = np.zeros((len(V), p.nb)); u = sm(a[1] - .008, a[1] - .030, V[:, 1]); W[:, hs[1]] = 1 - u; W[:, hs[2]] = u; p.mete('borla', V, N, T, K, (.86, 0, .10, 0), W, 190, 10, 3, None, .014, .28, piso=.42, fina=2.6)
    p.cuelgan['cuelga_cuentas'] = dict(rigidez=26, peso=1.0, viento=.10, freno=.34); return ma, f0

# ================================================================ el pantalón ancho y la faja
def bombacho(c):
    """El pantalón en masas: holgado en el muslo, un globo sobre la rodilla y la boca fruncida a media canilla."""
    w, m, e = c.w, c.m, c.e; gm = c.giro_m
    c.huevo(w('pelvis', (0, .955, -.022)), n3(.150, .098, .112) * e, c.giro_w('pelvis'), k=.05); c.cap(w('pelvis', (0, .985, -.014)), w('spine_01', (0, 1.085, -.012)), .108 * e, .112 * e, k=.05, chata=(c.giro_w('spine_01') @ n3(0, 0, 1), 1.34))
    for s in (1, -1):
        c.huevo(w('pelvis', (.070, .900, -.064), s), n3(.076, .086, .062) * e, k=.04); c.cap(m('thigh', (.012, .05, .002), s), m('thigh', (.016, .60, .004), s), .094 * e, .102 * e, k=.05); c.huevo(m('thigh', (.014, .90, .004), s), n3(.110, .135, .110) * e, gm('thigh', s), k=.05); c.huevo(m('calf', (.008, .120, -.002), s), n3(.106, .080, .102) * e, gm('calf', s), k=.045)
        c.cap(m('calf', (.002, .19, -.006), s), m('calf', (0, .300, -.010), s), .082 * e, .0500 * e, k=.026); c.cap(m('calf', (0, .300, -.010), s), m('calf', (0, .350, -.012), s), .0500 * e, .0590 * e, k=.010); c.huevo(m('calf', (0, .285, -.022), s), n3(.0600, .060, .0500) * e, gm('calf', s), k=.016)
def pantalon(p):
    c = p.masa(); bombacho(c); m, w, e = c.m, c.w, p.e; r = np.random.default_rng(14); cb = campo_de(c)
    for s in (1, -1):
        gy = lambda g, a: (math.cos(math.radians(g)) * a, math.sin(math.radians(g)) * a)
        for i in range(15):                                                                            # lo fruncido: de la boca hacia arriba, abriéndose sobre el globo
            g = i * 24 + 9 * r.normal(); q = []
            for (b, t, a), dg in zip((('calf', .345, .058), ('calf', .295, .050), ('calf', .20, .090), ('calf', .06, .112), ('thigh', .86 - .10 * r.random(), .115)), (0, 0, 5, 9, 14)): x, z = gy(g + dg * (1 if i % 2 else -1), a); q.append(m(b, (x + .006, t, z - (.010 if b == 'calf' else 0)), s))
            arruga_en(c, cb, q, (.0065, .0060, .0100, .0120 * r.uniform(.7, 1.3), .0040), k=.011, off=.0015, n=8)
        for t0, g0, t1, g1, ra in ((.02, 60, .62, 130, .0105), (.10, 25, .74, 100, .0095), (.16, -10, .80, 55, .0100), (.06, 200, .60, 250, .0100), (.18, 235, .78, 300, .0090), (.30, 150, .82, 205, .0085), (.34, 80, .84, 30, .0075)):      # los tirones del muslo
            q = [m('thigh', (*[v for v in (gy(g0 + (g1 - g0) * f_, .11)[0],)], t0 + (t1 - t0) * f_, gy(g0 + (g1 - g0) * f_, .11)[1]), s) for f_ in (0, .33, .66, 1)]; arruga_en(c, cb, q, (ra * .3, ra, ra * 1.1, ra * .4), k=.013, off=.001, n=8)
    V, N, T, tg = c.malla(.0052); V, N = C.pliega(V, N, T, [(m('thigh', (0, .06, 0), s), m('thigh', (0, 1.0, 0), s), .125, .0050, .042, 1.1) for s in (1, -1)] + [(m('calf', (0, -.06, 0), s), m('calf', (0, .30, 0), s), .115, .0062, .034, .8) for s in (1, -1)], 1.0, p.s0 + 60)
    K, n1, n2, cv = manto(V, N, T, *CARBON, p.s0 + 61, 5, .80, .50); y = V[:, 1]; K = mez(K, c3(.300, .235, .175), .55 * sm(.62, .36, y + .06 * n1) * sm(-.3, .5, n1 + .4 * n2)); K = mez(K, c3(.250, .190, .150), .5 * sm(.32, .60, rn(V, 6, p.s0 + 62, 2)))
    lados = np.where(V[:, 0] > 0, 1, -1); at = np.zeros(len(V)); tl = np.zeros(len(V))
    for l, s in (('l', 1), ('r', -1)): a = p.a_lo_largo(V, f'calf_{l}', f'foot_{l}'); tl = np.where(lados == s, a, tl)
    at = np.exp(-((tl - .302) / .014) ** 2); K = mez(K, CARBON[2] * .8, .85 * at)                       # la jareta: lo más hondo del fruncido
    for b, q, s, h, a_, g_ in (('thigh', (.052, .80, .100), 1, .046, .036, .2), ('thigh', (.090, .64, .060), -1, .040, .044, -.3)):      # dos remiendos
        o = pega(np.array([m(b, q, s)]), campo_de(c), 0)[0]; d = V - o; k = np.linalg.norm(d, axis=1) < .09; ex = u_(np.cross(n3(0, 1, 0), N[np.argmin(np.linalg.norm(d, axis=1))])); ey = n3(0, 1, 0); x, y_ = d @ ex, d @ ey; x, y_ = x * math.cos(g_) + y_ * math.sin(g_), -x * math.sin(g_) + y_ * math.cos(g_); q_ = np.maximum(np.abs(x) / h, np.abs(y_) / a_); K = mez(K, c3(.300, .240, .220) * (1 + .3 * n2)[:, None], .85 * k * sm(1.02, .96, q_)); K = mez(K, c3(.055, .046, .042), .9 * k * np.exp(-((q_ - 1.0) / .05) ** 2)); V = V + N * (.0022 * k * sm(1.04, .96, q_))[:, None]
    W = p.carne_pesos(V, c, ['spine_01', 'pelvis', 'thigh_l', 'calf_l', 'foot_l', 'thigh_r', 'calf_r', 'foot_r']); g = np.minimum(w('spine_01', (0, 1.078, 0))[1] - V[:, 1], (.352 - tl) * .43 - .010 * np.abs(ondas(np.arctan2(V[:, 2], V[:, 0] - lados * .13), 5, 6)) * sm(.30, .35, tl)); N = C.normales_de(V, T)
    V, T, N, K, W = C.recorta(V, T, g, N, K, W); p.mete('pantalon', V, u_(N), T, K, (.94, 0, .04, 0), W, 1950, 6, 16, None, .014, .26, borde=40.0, piso=.28, fina=2.2)
    # la pantorrilla, barata: solo se ve con unas botas cortas
    k = p.masa(); [pierna(k, s) for s in (1, -1)]; cbp = campo_de(k); L = []
    for l, s in (('l', 1), ('r', -1)):
        q = Miembro(k, cbp, 'calf', s, 20, 24); g_ = np.arange(9) * 45.0; t = np.linspace(.24, .97, 6); A, B = np.meshgrid(g_[:-1], t); v = q.en(B.ravel(), A.ravel(), -.0025); n = q.normal(B.ravel(), A.ravel()); i, j = np.meshgrid(np.arange(5), np.arange(8), indexing='ij'); a, b, c_, d = i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j; t_ = np.concatenate([np.stack([a, b, c_], -1).reshape(-1, 3), np.stack([a, c_, d], -1).reshape(-1, 3)]).astype(np.int32); L.append((v, n, G.derecho(v, n, t_), l))
    for v, n, t_, l in L: p.mete(f'pantorrilla_{l}', v, n, t_, piel(v, n, t_, 1)[0] * .9, (.5, 0, .2, 0), f'calf_{l}', 9999, 6, 16, piso=.35, liviana=.6, fina=1.0)
    return c
def anillo_faja(p, cb, y, n, off, ladea, lado): P, D, a = cerco(p.c, cb, 'spine_01', y, n, -.012, 0.0, ladea, lado); return P + D * np.asarray(off)[..., None], D, a
def faja(p, Vt, Wt, ct):
    """La faja morada: cinco vueltas de tela larga, cada una con su lomo y su doblez; el nudo adelante hacia su izquierda y las puntas que cuelgan sobre el muslo."""
    cb0 = p.masa(); talle(cb0); infla(cb0, .0125, .045); cb = campo_de(cb0); r = np.random.default_rng(21); cose = R.cose_de(p, Vt, Wt, 5); par = {}; VU = [(1.011 + .0225 * i + .003 * r.normal(), .0285 * r.uniform(.9, 1.15), .010 * r.normal(), .010 * r.normal(), r.uniform(.8, 1.2), r.uniform(.78, 1.2)) for i in range(5)]
    for como, (n, per) in ((0, (24, ((0, .001), (.32, .0135), (.86, .0120), (1.0, .003)))), (2, (50, ((0, .000), (.12, .0095), (.36, .0145), (.64, .0138), (.88, .0110), (1.0, .002))))):
        V, T, K, o = [], [], [], 0
        for j, (y, al, la, li, go, to) in enumerate(VU):
            R_ = []
            for f_, of in per:
                th = np.linspace(0, 2 * math.pi, n + 1)[:-1]; arr = ondas(th / (2 * math.pi) * 9 + j * 5.3 + f_ * 3, 1, 90 + j) + (.6 * ondas(th / (2 * math.pi) * 26 + f_ * 7, 1, 130 + j) if como else 0); P, D, a = anillo_faja(p, cb, y + al * f_, n, of * go * (1 + .34 * arr) + .0018 * (j % 2) + .006 * float(sm(1.045, 1.005, y + al * f_)), la, li); R_.append(P); q = np.clip(.42 + .55 * (of / .0145) + .28 * arr - .30 * (f_ < .02) - .45 * (f_ > .97), 0, 1); K.append(mez(MORADA[2], mez(MORADA[0] * to, MORADA[1] * to, sm(.75, 1.15, q)), sm(.0, .72, q)))
            v = np.concatenate(R_); m = len(per); i, k = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); a, b, c_, d = i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k; T.append(np.concatenate([np.stack([a, b, c_], -1).reshape(-1, 3), np.stack([a, c_, d], -1).reshape(-1, 3)]) + o); V.append(v); o += len(v)
        V, T, K = np.concatenate(V), np.concatenate(T).astype(np.int32), np.concatenate(K); ax = p.w('spine_01', (0, 1.06, -.012)); Nr = u_((V - ax) * [1, 0, 1]); T = G.derecho(V, Nr, T); N = C.normales_de(V, T); n1 = rn(V * [30, 160, 30], 1, p.s0 + 82, 2); K = mez(K, K * .62, .5 * sm(.0, .6, n1)); K = mez(K, MUGRE, .35 * sm(.2, .6, rn(V, 16, p.s0 + 83, 2))); par[como] = p.mete('faja' + ('_cerca' if como else ''), V, N, T, K, (.90, 0, .10, 0), cose(V), 9999, 10, 28, piso=.34, liviana=.26, fina=1.0)
    con_cerca(p, par[0], par[2])
    # el nudo
    g0 = math.radians(25); w = p.w; cen = lambda dy, da=0.0, off=.0: (lambda P, D, a: P[np.argmin(np.abs(a - (g0 + da)))] + D[np.argmin(np.abs(a - (g0 + da)))] * off)(*cerco(p.c, cb, 'spine_01', 1.058 + dy, 180, -.012, 0.0)); o = cen(0, 0, .024); fr = u_((o - p.w('spine_01', (0, 1.058, -.012))) * [1, 0, 1]); la = np.cross(n3(0, 1, 0), fr); R_ = np.stack([la, n3(0, 1, 0), fr], 1); q = lambda x, y, z: o + R_ @ (n3(x, y, z) * p.e); k = p.masa(); E = lambda P, ra, ro=0.0, **z: k.huevo(q(*P), n3(*ra) * p.e, R_ @ f.rot((0, 0, 1), ro), **z)
    E((0, .000, .006), (.0270, .0300, .0195), .35, k=.008); E((.020, .012, .000), (.0300, .0190, .0140), -.5, k=.007); E((-.020, -.010, .000), (.0290, .0180, .0140), -.6, k=.007); E((.012, -.026, .004), (.0190, .0260, .0125), .25, k=.007); E((-.012, -.028, .002), (.0170, .0260, .0120), -.2, k=.007)
    for i in range(7): a = -.9 + .3 * i; k.tubo([q(.030 * math.sin(a) - .010, .030, .016), q(.026 * math.sin(a), .0, .0265 - .006 * abs(a)), q(.030 * math.sin(a) + .008, -.030, .014)], n3(.0025, .0042, .0025) * p.e, k=.004)
    V, N, T, _ = k.malla(.0025); K, n1, n2, cv = manto(V, N, T, *MORADA, p.s0 + 85, 4, .85, .5); p.mete('nudo', V, N, T, K, (.90, 0, .10, 0), cose(V), 250, 10, 28, None, .014, .26, piso=.36, fina=2.6)
    # las puntas
    b = p.masa(); bombacho(b); infla(b, .030); cbp = campo_de(b); par = {0: [], 2: []}; to_ = [1.0, .82, 1.12]
    for j, (x0, dx, lar, an, cad) in enumerate(((.012, .020, .400, .060, 'a'), (-.014, -.034, .470, .050, 'b'), (.002, -.008, .300, .044, 'a'))):
        a = q(x0, -.030, .008 - .006 * (j == 2)); P = [a, a + R_ @ n3(dx * .3, -.050, .010 - .006 * (j == 2))]
        for f_ in (.35, .62, .85, 1.0): z = a + R_ @ n3(dx * (f_ + .3 * math.sin(f_ * 5 + j)), -lar * f_, .02); z = pega(np.array([z]), cbp, .004 + .006 * (j != 2), 8)[0]; z[1] = a[1] - lar * f_; P.append(z)
        if cad not in par: hs = p.esq.cadena(f'cuelga_faja_{cad}', 'pelvis', curva(np.array(P), 41)[[0, 13, 26, 40] if cad == 'a' else [0, 10, 20, 30, 40]]); par[cad] = (hs, lar); p.cuelgan[f'cuelga_faja_{cad}'] = dict(rigidez=11, peso=1.0, viento=.30, freno=.26)
        hs, l0 = par[cad]
        for como, (nu, ns) in ((0, (4, 11)), (2, (9, 19))):
            c_ = curva(np.array(P), ns); g = np.linspace(0, 1, ns); d = u_(np.gradient(c_, axis=0)); l_ = u_(np.cross(d, np.broadcast_to(fr, d.shape))); n_ = np.cross(l_, d); x = np.linspace(-.5, .5, nu); G_, X_ = np.meshgrid(g, x, indexing='ij'); an_ = an * (.55 + .55 * sm(0, .35, G_) - .10 * G_); on = .0095 * np.cos(X_ * 2 * math.pi * 1.5 + 1.3 * j + 1.6 * G_) + .0045 * np.cos(X_ * 2 * math.pi * 3.2 + 2.0 * j - 3 * G_) * (como == 2); V = c_[:, None] - l_[:, None] * (an_ * X_)[..., None] + n_[:, None] * (on * sm(0, .15, G_))[..., None]; rr = np.random.default_rng(40 + j); pi = np.interp(x, np.linspace(-.5, .5, 9), rr.uniform(-.045, .030, 9)); V[-1] += d[-1] * pi[:, None]; V[-2] += d[-1] * (pi * .4)[:, None]
            V = V.reshape(-1, 3); i, k_ = np.meshgrid(np.arange(ns - 1), np.arange(nu - 1), indexing='ij'); a_ = i * nu + k_; T = np.concatenate([np.stack([a_, a_ + 1, a_ + nu + 1], -1).reshape(-1, 3), np.stack([a_, a_ + nu + 1, a_ + nu], -1).reshape(-1, 3)]).astype(np.int32); T = G.derecho(V, np.tile(fr, (len(V), 1)), T); N = C.normales_de(V, T); u = np.clip(.5 + on.ravel() / .020, 0, 1); K = mez(MORADA[2], mez(MORADA[0] * to_[j], MORADA[1] * to_[j], sm(.6, 1.0, u)), sm(-.1, .6, u)); K = mez(K, MUGRE, .5 * sm(.55, 1.0, G_.ravel() + .3 * rn(V, 20, 7, 2))); K = mez(K, K * .68, .5 * sm(.0, .6, rn(V * [90, 9, 90], 1, 8 + j, 2))); W = np.zeros((len(V), p.nb)); k0 = sm(.10, .0, G_.ravel()); ge = G_.ravel() * lar / l0; S_ = [np.ones(len(V))] + [sm(q_ / len(hs) - .075, q_ / len(hs) + .075, ge) for q_ in range(1, len(hs))] + [np.zeros(len(V))]
            for q_ in range(len(hs)): W[:, hs[q_]] = np.maximum(S_[q_] - S_[q_ + 1], 0) * ((1 - k0) if q_ == 0 else 1)
            W[:, :Wt.shape[1]] += cose(np.tile(a, (len(V), 1)))[:, :Wt.shape[1]] * k0[:, None]; par[como].append((V, N, T, K, W))
    P_ = {}
    for como in (0, 2): V, N, T = junta([z[:3] for z in par[como]]); K = np.concatenate([z[3] for z in par[como]]); W = np.concatenate([np.pad(z[4], ((0, 0), (0, p.nb - z[4].shape[1]))) for z in par[como]]); P_[como] = p.mete('puntas' + ('_cerca' if como else ''), V, N, T, K, (.90, 0, .16, 0), W, 9999, 10, 28, piso=.42, liviana=.45, fina=1.0)
    con_cerca(p, P_[0], P_[2])

# ================================================================ las vendas, las manos y los pies
def pon_dedos(p, l, O):
    """Cinco huesos por mano: `dedo_l_1`, `_2` el índice y el medio (nudillo y segunda coyuntura), `dedo_l_3` el pulgar, `dedo_l_4`, `_5` el anular y el meñique. Z es el eje de doblar: positivo cierra."""
    esq = p.esq; T, Q = esq.mundo(); i = esq.i[f'hand_{l}']; R_ = qmat(Q[i]) * n3(1 if l == 'l' else -1, 1, 1); palma = R_[:, 0]
    def pon(n, padre, a, b, eje): y = u_(b - a); z = u_(eje - y * (eje @ y)); esq.agrega(n, padre, a, qnor(cu.qdem(np.stack([np.cross(y, z), y, z], 1))))
    M_ = lambda k, d: np.mean([O[n][k] for n in d], 0)
    for a, b, d in (('1', '2', (0, 1)), ('4', '5', (2, 3))): eje = np.cross(u_(M_(1, d) - M_(0, d)), palma); pon(f'dedo_{l}_{a}', f'hand_{l}', M_(0, d), M_(1, d), eje); pon(f'dedo_{l}_{b}', f'dedo_{l}_{a}', M_(1, d), M_(2, d), eje)      # (las dos coyunturas doblan alrededor del mismo eje)
    pon(f'dedo_{l}_3', f'hand_{l}', O[4][0], O[4][2], np.cross(u_(O[4][2] - O[4][0]), palma * .75 - R_[:, 2] * .65)); p.manos[l] = O
def dedo_de(V, O): d = np.stack([C.camino(V, O[n])[1] for n in range(5)], 1); n = d.argmin(1); t = np.zeros(len(V)); [t.__setitem__(n == k, C.camino(V[n == k], O[k])[0]) for k in range(5) if (n == k).any()]; return n, t
def pesa_mano(p, V, l):
    """Cuánto sigue cada punto a la muñeca, a la palma y a los dedos de esta mano. También para los guantes del ropero (`p.pesa_mano(V, l)`)."""
    i = p.esq.i; O = p.manos[l]; X = np.zeros((len(V), p.nb)); n, t = dedo_de(V, O); h = p.post.i[f'hand_{l}']; y = qmat(p.Qp[h])[:, 1]; a = (V - p.Tp[h]) @ y; nu = np.array([(O[k][0] - p.Tp[h]) @ y for k in range(4)] + [9.0])[n]; w1 = sm(nu - .011, nu + .011, a) * (n < 4); w2 = w1 * sm(.76, 1.22, np.where(n < 4, t, 0)); pu = (n == 4) * sm(.30, .95, t); X[:, i[f'hand_{l}']] = 1 - np.maximum(w1, pu); g = n < 2
    for a_, b_, k in (('1', '2', g), ('4', '5', ~g)): X[:, i[f'dedo_{l}_{a_}']] = (w1 - w2) * k; X[:, i[f'dedo_{l}_{b_}']] = w2 * k
    X[:, i[f'dedo_{l}_3']] = pu; b = sm(-.026, .010, a)[:, None]; Y = np.zeros_like(X); Y[:, i[f'lowerarm_{l}']] = 1; return X * b + Y * (1 - b)
def pesos_brazo(p, V, l):
    """El codo por la carne, la muñeca y los dedos por la mano."""
    a = p.a_lo_largo(V, f'lowerarm_{l}', f'hand_{l}'); k = sm(.42, .62, a)[:, None]; X = pesa_mano(p, V, l) * k; q = k[:, 0] < 1
    if q.any(): W = p.carne_pesos(V[q], p.torso_carne, [f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}']); X[q, :W.shape[1]] += W * (1 - k[q])
    return X
def vendaje(q, t0, t1, n, seg, dado, alza=.0042, base=.0012, inclina=.20, sub=1, al_reves=False):
    """Una venda enrollada en un brazo o en una pierna (`q`: Miembro): `n` vueltas, cada una montada sobre la anterior, con su canto levantado, su ancho y su inclinación. Da V, T, por dónde va de la vuelta (0 el canto, 1 lo tapado), cuál vuelta, el grado y lo que está de lado (la paredcita del canto)."""
    r = np.random.default_rng(dado); g = np.arange(seg) / seg * 360; e = t0 + (t1 - t0) * (np.arange(n + 1) + np.r_[0, .20 * r.normal(size=n - 1), 0]) / n; ph = np.cumsum(r.uniform(90, 230, n + 1)); am = inclina * r.uniform(.5, 1.25, n + 1) * (t1 - t0) / n * 1.9; am[0] *= .5; am[-1] *= .4; bo = lambda i: e[i] + am[i] * np.cos(np.radians(g - ph[i])); go = alza * r.uniform(.72, 1.28, n); V, F, Q_, G_, P_, T = [], [], [], [], [], []; o = 0
    def anillo(t, of, f_, j, pa): nonlocal o; V.append(q.en(t, g, of)); F.append(np.full(seg, f_)); Q_.append(np.full(seg, j)); G_.append(g); P_.append(np.full(seg, pa)); o += seg; return o - seg
    def une_(a, b): i = np.arange(seg); k = (i + 1) % seg; T.append(np.stack([a + i, a + k, b + k], 1)); T.append(np.stack([a + i, b + k, b + i], 1))
    orden = range(n) if not al_reves else range(n - 1, -1, -1)
    for j in range(n):
        A, B = (bo(j), bo(j + 1)) if not al_reves else (bo(j + 1), bo(j)); de = np.where(True, 1.0, 0) * .16; w0 = anillo(A, base * .2 - (.004 if j == (0 if not al_reves else n - 1) else 0), .05, j, 1); w1 = anillo(A, go[j] * (1 + .22 * ondas(g / 60, 1, dado + j)), 0, j, 1); une_(w0, w1); an = anillo(A, go[j] * (1 + .22 * ondas(g / 60, 1, dado + j)), 0, j, 0)
        for s in range(1, sub + 1): f_ = s / sub; t = A + (B - A) * (f_ * 1.10); ar = .0011 * ondas(g / 24 + f_ * 6, 1, dado + 50 + j) * (sub > 1) * (1 - f_); b = anillo(t, go[j] + (base - go[j]) * f_ + ar, f_, j, 0); une_(an, b); an = b
    V, T = np.concatenate(V), np.concatenate(T).astype(np.int32); return V, T, np.concatenate(F), np.concatenate(Q_), np.concatenate(G_), np.concatenate(P_)
def enciende(n, k):
    """La materia de las vendas que prenden: la luz va en lo hondo, entre vuelta y vuelta. Apagadas casi no se ven (lo hondo es oscuro); con el combo cargado toman el color del elemento (`uPrendeC`)."""
    return np.stack([np.full(n, .93), np.zeros(n), np.full(n, .08), .17 * np.broadcast_to(np.asarray(k, float), (n,))], 1)
def color_venda(V, F, J, P, tonos, dado, sangre=None, mugre=.5):
    """Cada vuelta con su tono; el canto claro y deshilachado, lo que se mete debajo de la otra bien oscuro."""
    r = np.random.default_rng(dado); to = r.uniform(.80, 1.14, int(J.max()) + 1)[J.astype(int)][:, None]; n1, n2 = rn(V, 30, dado + 1, 2), rn(V * [150, 60, 150], 1, dado + 2, 2); K = mez(tonos[1] * to, tonos[0] * to, sm(.0, .45, F + .25 * n2)); K = mez(K, tonos[2], .80 * sm(.50, 1.0, F)); K = mez(K, tonos[2] * .7, .85 * (P > .5)); K = mez(K, tonos[0] * .62, .5 * sm(.1, .6, n2)); K = mez(K, MUGRE * 1.1, mugre * sm(.12, .6, n1))
    if sangre is not None: K = mez(K, mez(SANGRE * 1.25, SANGRE * .62, sm(.0, .6, n1)), np.clip(sangre * (.62 + .30 * sm(-.3, .4, n2) - .22 * sm(.6, 1.0, 1 - F)), 0, .90))
    return np.clip(K, 0, 1)
def miton(c, s, O, km=1.28):
    """La venda de la mano en masas: la palma, los nudillos y el arranque de los dedos y del pulgar, todo una pieza gruesa."""
    i = c.esq.i['hand_l' if s > 0 else 'hand_r']; T, R_ = c.T[i], qmat(c.Q[i]) * n3(s, 1, 1); g = km * c.e; h = lambda p_, r, **k: c.huevo(T + R_ @ (n3(*p_) * g), n3(*r) * g, R_, **k)
    h((0, -.006, .000), (.0225, .036, .0285), k=.014); h((.0000, .046, .002), (.0195, .052, .0420), k=.014); h((.0095, .034, .0200), (.0175, .036, .0190), k=.012); h((-.0075, .074, .000), (.0135, .020, .0420), k=.012)
    for n in range(4): a, b = O[n][0], O[n][1]; c.cap(a, a + (b - a) * .50, .0150 * g * (1.0, 1.02, .98, .90)[n], .0128 * g * (1.0, 1.02, .98, .90)[n], k=.0045); c.huevo(a - R_[:, 0] * .0030 * g, .0158 * g, k=.007)
    a, b = O[4][0], O[4][1]; c.cap(a, a + (b - a) * .80, .0175 * g, .0145 * g, k=.010); return T, R_, g
def manos(p):
    """Las dos manos: vendadas (con los dedos afuera, los nudillos manchados) y desnudas."""
    for l, s in (('l', 1), ('r', -1)):
        c = p.masa(); brazo(c, s); O = mano(c, s); pon_dedos(p, l, O); h = p.post.i[f'hand_{l}']; ey = qmat(p.Qp[h])[:, 1]; V, N, T, tg = c.malla(.0023); tg = et(tg); al = p.a_lo_largo(V, f'lowerarm_{l}', f'hand_{l}'); V, T, N, tg, al = C.recorta(V, T, al - .02, N, tg, al); N, tg, al = u_(N), np.round(tg[:, 0]).astype(int), al[:, 0]; V, N, az = venas(p.torso_carne, V, N, T, p.torso_campo)
        K, M, cv = piel(V, N, T, 3, .60); n, t = dedo_de(V, O); en = (al > 1.0); K = mez(K, PIEL * c3(.74, .74, .78), .4 * az); K = mez(K, ROJIZO * [.92, .86, .84], .55 * en * np.exp(-((np.abs(t - np.round(t))) / .16) ** 2) * sm(.50, .62, cv)); K = mez(K, SOMBRA, .7 * en * sm(.46, .30, cv)); K = mez(K, MUGRE, .45 * en * sm(-.2, .5, rn(V, 40, p.s0 + 91, 2)) * sm(1.2, 2.9, t)); u = tg == 5; K[u] = mez(PIEL * [1.28, 1.24, 1.16], c3(.20, .15, .11), .55 * sm(2.92, 3.0, t))[u]; M[u, 0] = .30; X = pesos_brazo(p, V, l); cui = 1 + 1.6 * sm(1.0, 1.04, al) + 1.5 * (tg == 5)
        for nom, ap in ((f'mano_{l}', 20),): m = p.mete(nom, V, N, T, K, M, X, 900, 3 if l == 'l' else 5, 20, cui, .018, .28, piso=.52, fina=2.4); m.aparte = ap
        # los dedos que asoman de la venda
        g = np.where(n < 4, (t - .43) * .040, (t - .76) * .044); g = np.where(al > .97, g, -.01); v, t_, nn, k_, x_, m_, c_ = C.recorta(V, T, g, N, K, X, M, cui); p.mete(f'dedos_{l}', v, u_(nn), t_, k_, m_, x_, 430, 3 if l == 'l' else 5, 19, c_[:, 0], .018, .30, piso=.50, fina=2.5)
        # la venda de la mano: dos familias de vueltas que se cruzan en el dorso
        k = p.masa(); T_, R_, g_ = miton(k, s, O); cbm = campo_de(k); v, nn, t_, _ = k.malla(.0021); q = (v - T_) @ R_ / g_; d1, d2 = (q[:, 1] * .94 + q[:, 2] * .34 + .0035 * rn(v, 24, 5, 2)) / .0135, (q[:, 1] * .86 - q[:, 2] * .52 + .0035 * rn(v, 24, 6, 2)) / .0145; sel = rn(np.stack([np.floor(d1) * 1.7, np.floor(d2) * 1.3, 0 * d1 + 3], 1), 1.0, 7, 1) > (.12 - .5 * (q[:, 1] > .056)); d = np.where(sel, d1, d2 + 40); fr = d - np.floor(d); J = (np.floor(d) - np.floor(d).min()).astype(int); alz = sm(.0, .10, fr) * (1 - .78 * fr); v = v + nn * (.0034 * alz - .0006)[:, None]; nn = C.normales_de(v, t_); n1 = rn(v, 34, p.s0 + 93, 3); nud = np.min([np.linalg.norm(v - O[k2][0] + R_[:, 0] * .010, axis=1) for k2 in range(4)], 0); sa = .95 * sm(.034, .012, nud + .012 * n1) * sm(.004, -.010, q[:, 0]) + .75 * sm(.22, .50, rn(v, 19, p.s0 + 94, 2)); kk = color_venda(v, np.where(fr < .06, 0, fr), J, (fr < .05) * 1.0, VENDA, 300 + (l == 'r'), sa, .45); a_ = p.a_lo_largo(v, f'lowerarm_{l}', f'hand_{l}'); v, t_, nn, kk, me = C.recorta(v, t_, (a_ - .930), nn, kk, enciende(len(v), np.maximum(sm(.12, .0, fr), sm(.86, 1.0, fr)))); p.mete(f'vendas_mano_{l}', v, u_(nn), t_, kk, me, pesa_mano(p, v, l), 480, 3 if l == 'l' else 5, 19, None, .022, .28, piso=.40, fina=2.4, prende=True)
        # la del antebrazo
        qm = Miembro(p.torso_carne, p.torso_campo, 'lowerarm', s, 40, 40); par = {}
        for como, (seg, sub) in ((0, (11, 1)), (2, (18, 2))): v, t_, F, J, G_, P = vendaje(qm, .155, 1.005, 11, seg, 61 + (l == 'r') * 9, .0046, .0016, .22, sub); ej = u_(v - qm.eje(p.a_lo_largo(v, f'lowerarm_{l}', f'hand_{l}'))); t_ = G.derecho(v, ej, t_); nn = C.normales_de(v, t_); a_ = p.a_lo_largo(v, f'lowerarm_{l}', f'hand_{l}'); sa = .92 * sm(.10, .42, rn(v, 12, p.s0 + 97 + (l == 'r'), 2) + .25 * rn(v, 50, 9, 2)); par[como] = p.mete(f'vendas_brazo_{l}' + ('_cerca' if como else ''), v, nn, t_, color_venda(v, F, J, P, VENDA, 320 + (l == 'r'), sa, .45), enciende(len(v), sm(.55, 1.0, F)), pesos_brazo(p, v, l), 9999, 3 if l == 'l' else 5, 19, piso=.40, liviana=.24, fina=1.0, prende=True)
        con_cerca(p, par[0], par[2])
        # las puntas sueltas de la venda, en el codo y en la muñeca
        L = []; rr = np.random.default_rng(71 + (l == 'r'))
        for t0, g0, lar, an in ((.165, 205, .050, .012), (.175, 232, .034, .010), (.93, 250, .028, .009)):
            o = qm.en(t0, g0, .0040); d0 = qm.normal(t0, g0); ab = u_(n3(0, -1, 0) + d0 * .45); P = curva(np.array([o - ab * .004, o + d0 * .010 + ab * lar * .3, o + d0 * .016 + ab * lar * .7, o + d0 * .012 + ab * lar]), 6); tt = u_(np.gradient(P, axis=0)); la = u_(np.cross(tt, d0)); w_ = an * np.array([1, 1, .95, .9, .8, .35])[:, None] / 2; v = np.stack([P - la * w_, P + la * w_], 1).reshape(-1, 3); v[-1] += ab * .010 * rr.random(); t_ = np.array([z for i in range(5) for z in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32); nn = np.repeat(np.cross(la, tt), 2, 0); L.append((v, nn, t_))
        v, nn, t_ = junta(L); n1 = rn(v, 60, 5, 2); p.mete(f'hilachas_{l}', v, nn, t_, mez(VENDA[0], VENDA[2] * 1.4, sm(-.2, .5, n1)), (.93, 0, .15, 0), pesos_brazo(p, v, l), 9999, 3 if l == 'l' else 5, 19, piso=.5, liviana=.5, fina=1.0)
def pies(p):
    """Descalzo: los pies de quien entrena en la piedra, y las canillas vendadas con las vueltas cruzadas."""
    k = p.masa(); [(pierna(k, s), pie(k, s)) for s in (1, -1)]; cb = campo_de(k)
    for l, s in (('l', 1), ('r', -1)):
        c = p.masa(); pierna(c, s); pie(c, s); V, N, T, tg = c.malla(.0025); tg = et(tg); al = p.a_lo_largo(V, f'calf_{l}', f'foot_{l}'); lado = (V[:, 0] * s > 0); V, T, N, tg = C.recorta(V, T, np.where(lado, (al - .915) * .4, -1), N, tg); N, tg = u_(N), np.round(tg[:, 0]).astype(int); K, M, cv = piel(V, N, T, 3, .70); n1 = rn(V, 26, p.s0 + 101, 3); y = V[:, 1]; K = mez(K, ROJIZO * .95, .35 * sm(.50, .66, cv)); K = mez(K, MUGRE * [1.15, 1.05, .95], np.clip(.58 * sm(.030, .003, y + .008 * n1) + .34 * sm(.0, .55, n1) * sm(.11, .03, y), 0, .64)); u = tg == 5; K[u] = PIEL * c3(1.12, 1.06, .98); M[u, 0] = .34
        W = p.carne_pesos(V, c, [f'calf_{l}', f'foot_{l}', f'ball_{l}']); zb = p.J(f'ball_{l}'); fd = u_((zb - p.J(f'foot_{l}')) * [1, 0, 1]); b = sm(-.012, .020, (V - zb) @ fd); i = p.esq.i; q = W[:, i[f'ball_{l}']] + W[:, i[f'foot_{l}']]; W[:, i[f'ball_{l}']] = q * b; W[:, i[f'foot_{l}']] = q * (1 - b); p.mete(f'pie_{l}', V, N, T, K, M, W, 560, 7 if l == 'l' else 9, 25, 1 + 1.2 * sm(-.01, .03, (V - zb) @ fd), .016, .26, piso=.56, fina=2.5)
        qm = Miembro(k, cb, 'calf', s, 44, 40); par = {}
        for como, (seg, sub) in ((0, (10, 1)), (2, (16, 2))):
            v, t_, F, J, G_, P = vendaje(qm, .235, .955, 9, seg, 81 + (l == 'r') * 7, .0040, .0014, .26, sub); R0 = [(v, t_, F, J, P)]; r = np.random.default_rng(90 + (l == 'r'))
            for j in range(4):                                                                         # las que cruzan al revés, por encima
                g = np.arange(seg) / seg * 360; t0 = .33 + .155 * j; am = .072 * r.uniform(.8, 1.2); ph = 95 + 14 * r.normal(); w = .030 * r.uniform(.85, 1.15); t = t0 + am * np.cos(np.radians(g - ph)) * (1 if j % 2 else -1); pf = ((-.5, .0030), (-.46, .0074), (.46, .0074), (.5, .0030)); vv = np.concatenate([qm.en(t + a_ * w, g, of) for a_, of in pf]); a, kk = np.meshgrid(np.arange(3), np.arange(seg), indexing='ij'); a0, b0, c0, d0 = a * seg + kk, a * seg + (kk + 1) % seg, (a + 1) * seg + (kk + 1) % seg, (a + 1) * seg + kk; R0.append((vv, np.concatenate([np.stack([a0, b0, c0], -1).reshape(-1, 3), np.stack([a0, c0, d0], -1).reshape(-1, 3)]).astype(np.int32), np.repeat([.7, .0, .12, .7], seg), np.full(4 * seg, 9 + j), np.repeat([1, 0, 0, 1], seg)))
            o = 0; V, T, F, J, P = [], [], [], [], []
            for v, t_, f_, j_, p_ in R0: V.append(v); T.append(t_ + o); F.append(f_); J.append(j_); P.append(p_); o += len(v)
            V, T, F, J, P = (np.concatenate(z) for z in (V, T, F, J, P)); ej = u_(V - qm.eje(p.a_lo_largo(V, f'calf_{l}', f'foot_{l}'))); T = G.derecho(V, ej, T.astype(np.int32)); N = C.normales_de(V, T); W = p.carne_pesos(V, k, [f'thigh_{l}', f'calf_{l}', f'foot_{l}']); par[como] = p.mete(f'vendas_pierna_{l}' + ('_cerca' if como else ''), V, N, T, color_venda(V, F, J, P, VENDA_P, 340 + (l == 'r'), .8 * sm(.34, .55, rn(V, 13, p.s0 + 103, 2)), .7), (.94, 0, .06, 0), W, 9999, 7 if l == 'l' else 9, 25, piso=.38, liviana=.22, fina=1.0)
        con_cerca(p, par[0], par[2])
def nudillos(p):
    """Los de pelear en serio, atados sobre las vendas: una correa por la palma, otra en la muñeca, dos tiras por el dorso y cuatro placas de bronce abolladas sobre los nudillos."""
    for l, s in (('l', 1), ('r', -1)):
        k = p.masa(); O = p.manos[l]; T_, R_, g_ = miton(k, s, O); k.cap(p.c.m('lowerarm', (0, .80, 0), s), p.c.m('lowerarm', (0, 1.0, 0), s), .0330 * p.e, .0300 * p.e, k=.010); cb = campo_de(k); L = []; qh = lambda x, y, z: T_ + R_ @ (n3(x, y, z) * g_); r = np.random.default_rng(33)
        for y0, an, gr in ((.050, .0200, .0042), (-.024, .0230, .0042)):
            a = np.linspace(0, 2 * math.pi, 15)[:-1]; o = np.array([qh(.002, y0 + .004 * math.sin(b), .002) for b in a]); D = np.array([R_ @ n3(math.cos(b), 0, math.sin(b)) for b in a]); P = o + D * (radios(cb, o, D, .09) + .0036)[:, None]; v, n, t = C.correa(P, D, R_[:, 1], an * p.e, gr); L.append((v, t, mez(CUERO[0], CUERO[1], np.clip(.4 + .8 * rn(v, 60, 4, 2), 0, 1)), (.55, 0, 0, 0), 40))
        for z in (.016, -.014):
            P = pega(curva(np.array([qh(-.030, y, z * f_) for y, f_ in ((-.024, .7), (.010, .85), (.040, 1.0), (.066, 1.1))]), 6), cb, .0042); D = np.tile(-R_[:, 0], (6, 1)); v, n, t = C.correa(P, D, R_[:, 2], .0120 * p.e, .0036, False); L.append((v, t, mez(CUERO[0], CUERO[1], np.clip(.35 + .8 * rn(v, 60, 6, 2), 0, 1)), (.55, 0, 0, 0), 40))
        for n in range(4):
            a, b = O[n][0], O[n][1]; o = a - R_[:, 0] * .012 * g_; o = pega(o[None], cb, .0050)[0]; z = u_(-R_[:, 0] * .88 + u_(b - a) * .34); y = u_(u_(b - a) - z * (u_(b - a) @ z)); x = np.cross(y, z); w, h = (.0104, .0112, .0104, .0092)[n] * g_, .0125 * g_; pr = [(-w, -h * .55), (-w * .55, -h), (w * .55, -h), (w, -h * .55), (w, h * .55), (w * .55, h), (-w * .55, h), (-w, h * .55)]; v0 = np.array([(X * q, Y * q, Z) for q, Z in ((1.0, -.004), (1.0, .0010), (.72, .0046)) for X, Y in pr] + [(0, 0, .0056)]); t = [z_ for i in range(2) for j in range(8) for z_ in ((i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8), (i * 8 + j, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j))] + [(16 + j, 16 + (j + 1) % 8, 24) for j in range(8)]; v0 = v0 + r.normal(0, .0004, v0.shape); v = o + v0 @ np.stack([x, y, z], 1).T; cl = np.r_[np.zeros(8), np.full(8, .35), np.full(8, .9), .6]; L.append((v, np.array(t, np.int32), mez(mez(BRONCE[2], BRONCE[0], sm(0, .4, cl)), BRONCE[1], .8 * sm(.4, 1, cl)), (.36, .88, 0, 0), 34))
        V, N, T, K, M = C.junta_piezas(L); m = p.mete(f'nudillos_{l}', V, N, T, K, M, pesos_brazo(p, V, l), 9999, 11, 49, piso=.55, liviana=.40, fina=1.0); m.aparte = 49

# ================================================================ armarlo
ROPA = not os.environ.get('SIN_ROPA')
def armar(solo=None):
    import ropero as RO
    p = persona(); p.__class__ = Monje; quiere = lambda q: solo is None or q in solo; hh, Rh, k, mm = cabeza(p) if quiere('cabeza') else (None,) * 4; c, *_ = desnudo(p); p.torso_carne, p.torso_campo = c, campo_de(c); dice('la cabeza')
    if quiere('torso'): torso(p, c); tinta(p, c, p.torso_campo); dice('la piel y la tinta')
    if quiere('manos') or quiere('nudillos'): manos(p); p.pesa_mano = lambda V, l: pesa_mano(p, V, l); dice('las manos')
    if quiere('nudillos'): nudillos(p)
    if quiere('pies'): pies(p); dice('los pies')
    if quiere('pantalon'): pantalon(p); dice('el pantalón')
    if quiere('tunica'):
        Vt, Wt, ct = tunica(p); dice('la túnica'); b = p.masa(); talle(b); HC.cuello(b, CA.marco(b, p.kc)[0]); b.L += ct.L; b.nc = max(b.nc, ct.nc); ma, f0 = cuentas(p, campo_de(b)); p.esq.agrega('luz_brasa', 'cuelga_cuentas_2', ma + f0 * .12); dice('las cuentas'); faja(p, Vt, Wt, ct); dice('la faja')
    p.esq.agrega('arma', 'hand_r', p.Tp[p.post.i['hand_r']], p.Qp[p.post.i['hand_r']])
    RO.viste(p, dict(talle=talle, brazo=brazo, pierna=pierna), solo=None if ROPA else ())
    if quiere('tunica'): faldon(p, bombacho); dice('el faldón')
    if quiere('torso') and quiere('tunica'): p.esconde('piel_torso', ['tunica'], .050, .040, .003)
    for q in ('torso_carne', 'torso_campo', 'pesa_mano'): p.__dict__.pop(q, None)
    return p, c
PODERES = dict(puno_rayo=['puno_a', 'puno_b', 'puno_remate'], rafaga_golpes='rafaga', codo_piedra='codo', palma_dragon='palma', puno_eco='puno_eco', rodilla_volcan='rodilla', patada_voladora='patada_voladora', puno_dios='puno_dios', puno_vendaval='puno_vendaval', paso_viento='paso_viento', ola_escarcha='ola_escarcha', cortina_viento='cortina_viento', ciclon='ciclon', navaja_viento='navaja_viento', mil_palmas='mil_palmas', ojo_tifon='ojo_tifon', palma_serena='palma_serena', mantra_piedra='mantra_piedra', grulla='grulla', lanza_espiritu='lanza_espiritu', campana_interior='campana_interior', loto_dorado='loto_dorado', ascenso_espiritu='ascenso_espiritu')
FICHA = dict(heroe=True, nota='Rick el monje: pelea con el cuerpo. Lo escriben herramientas/acto3d/cuerpos/heroe_monje.py y heroe_monje_clips.py: no tocar a mano.', talla=1.0, alto=1.80, cortes=False, ropa=dict(grupos=['pelo', 'pelo_bajo'] + [k for k in GR if k != 'cabeza']), acciones=dict(espera=[dict(clip=q, cada=[6, 13], veces=[1, 1], mezcla=.25) for q in ('quieto_2', 'quieto_3', 'quieto_4', 'quieto_5', 'quieto_6')]), luces=dict(luz_brasa=dict(color=[2.6, 1.05, .28], alcance=7), luz_orbe=dict(color=[1.3, .8, 3.2], alcance=4.5, grupo=47)), marchas=[dict(clip='caminar', hasta=4.4), dict(clip='correr', desde=4.4)], poderes=PODERES)
if __name__ == '__main__' and not any(q in sys.argv for q in ('barro', 'barro_m')):
    import heroe_monje_clips as K_
    def clips(p, solo):
        import ropero as RO; FICHA['ropa'] = RO.ropa_de(p, ['pelo', 'pelo_bajo', 'arma'] + [k for k in GR if k != 'cabeza']); L = K_.clips(p, solo); hay = {q[0] for q in K_.LISTA}; FICHA['poderes'] = {k: v if set([v] if isinstance(v, str) else v) <= hay else 'atacar_1' for k, v in PODERES.items()}; return L      # (el poder que todavía no tiene su clip pega con el primero)
    armar.id = 'monje'; G.taller(armar, clips, FICHA)

if __name__ == '__main__' and 'barro' in sys.argv:
    p = persona(); c = p.masa(); talle(c); [(brazo(c, s), pierna(c, s)) for s in (1, -1)]; V, N, T, tg = c.malla(.0042); G.barro([(V, N, T, c3(.62, .45, .35))], f'{p.D}/barro.png', k=4, tam=(80, 104), pie=(40, 90)); G.barro([(V, N, T, c3(.62, .45, .35))], f'{p.D}/barro_t.png', y=1.25, k=9, ancho=48, alto=44, rumbos=(45, 5, -45, 225, 180))
if __name__ == '__main__' and 'barro_m' in sys.argv:
    p = persona(); c = p.masa(); pierna(c, 1); pie(c, 1); V, N, T, tg = c.malla(.0022); q = p.J('ball_l'); G.barro([(V, N, T, np.where((tg == 5)[:, None], c3(.80, .66, .55), c3(.62, .45, .35)))], f'{p.D}/barro_p.png', y=.05, k=22, ancho=20, alto=16, rumbos=(45, 0, -45, 135, 225), cen=(q[0], q[2] - .05))
    c = p.masa(); brazo(c, 1); O = mano(c, 1); V, N, T, tg = c.malla(.0022); q = p.J('hand_l'); G.barro([(V, N, T, np.where((tg == 5)[:, None], c3(.80, .66, .55), c3(.62, .45, .35)))], f'{p.D}/barro_h.png', y=q[1] - .08, k=22, ancho=20, alto=20, rumbos=(45, -30, -90, 135, 225), cen=(q[0] + .03, q[2] + .03))
