"""El taller de los huesos (28 dic 2026): lo que comparten el esqueleto y el arquero de hueso. Cada hueso se esculpe aparte y va entero con el suyo (nada se dobla), así el cuerpo se puede desarmar y volver a armar.

- Las piezas: `craneo`, `quijada`, `cuello`, `torax`, `falsas` (las costillas rotas de la izquierda), `hombro`, `humero`, `antebrazo`, `mano`, `talle`, `cadera`, `femur`, `canilla`, `pie` y `brasa`.
- La pintura: `pinta_hueso`.
- Lo que se suelta: `tira_al_piso` (cuerpos rígidos de Blender) y `pistas_de` (de lugares en el mundo a giros y corrimientos por hueso), `pon_pistas` (las suma al .c3d) y `CuerpoP` (lo lee con sus pistas).
- El movimiento: `marioneta` (la postura salta de una a otra de un tirón, como colgada de hilos)."""
import sys, math, json, struct, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, qnor, qslerp, qentre, sm, mez, rn, cel, Masa, ondas, campo_de, junta, camino, punto_mano, lugar_puno
c3 = lambda *a: np.array(a, float)
KC, KM = 1.42, 1.62                                                                                    # la cabeza y las manos, más grandes que las de una persona

# ---------------------------------------------------------------- los huesos: en la postura del cuerpo, con las medidas de una figura de pie (tronco) o a lo largo de su hueso (brazos y piernas)
def marco_cabeza(c, k=1.0): R = c.giro_w('Head'); o = c.w('Head', (0, 1.700, 0.014)); return (lambda p, s=1: o + (np.array(p, float) * np.array([s, 1, 1]) * KC * k * c.e) @ R.T), R
BISAGRA = (0, -0.018, -0.002)
def marco_quijada(c, abre=20, lado=5, corre=0.004, sale=.008):
    h, R = marco_cabeza(c); J = f.rot((0, 1, 0), math.radians(lado)) @ f.rot((0, 0, 1), math.radians(-lado * .7)) @ f.rot((1, 0, 0), math.radians(abre)); b = np.array(BISAGRA); return (lambda p, s=1: h((np.array(p, float) * np.array([s, 1, 1]) - b) @ J.T + b + np.array([corre, 0, sale]))), R @ J
def craneo(c, roto=True):
    """La calavera: la frente que baja derecha al ceño, las cuencas grandes y caídas hacia afuera, la nariz en pera, los pómulos con su puente hasta el oído y los dientes de arriba, largos."""
    h, R = marco_cabeza(c); e = KC * c.e; H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), np.array(r) * e, R if G is None else R @ G, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.array(r) * e, **k)
    H((0, .028, -.022), (.0720, .0720, .0880), k=.03); H((0, .038, .036), (.0620, .0520, .0500), k=.040); H((0, .010, -.066), (.0580, .0520, .0400), k=.040); H((0, -.030, .032), (.0540, .0500, .0480), k=.026); H((0, -.0620, .0500), (.0380, .0240, .0400), k=.020)
    for s in (1, -1):
        H((.0830, .0140, .0360), (.0130, .0300, .0260), s, k=.024, op=QUITA)                                                                                                                       # la sien
        T(((.0050, .0140, .0780), (.0230, .0210, .0810), (.0440, .0150, .0730), (.0600, -.0060, .0520), (.0580, -.0270, .0520)), (.0095, .0115, .0110, .0092, .0085), s, k=.018)                      # el ceño y el borde de afuera de la cuenca: baja hacia afuera
        H((.0510, -.0340, .0540), (.0200, .0135, .0200), s, k=.014); T(((.0600, -.0320, .0460), (.0745, -.0240, .0200), (.0770, -.0170, -.0080)), (.0098, .0082, .0085), s, k=.008)                       # el pómulo y su puente hasta el oído
        H((.0640, -.0640, .0280), (.0240, .0230, .0380), s, k=.014, op=QUITA)                                                                                                                      # lo hueco bajo el pómulo
        G = f.rot((0, 0, 1), -.30 * s); H((.0330, -.0085, .0860), (.0270, .0240, .0300), s, G, k=.004, op=QUITA, tag=9); H((.0320, -.0085, .0540), (.0205, .0185, .0220), s, G, k=.004, op=QUITA, tag=9)  # la cuenca
        H((.0700, -.0400, -.0220), (.0125, .0220, .0150), s, k=.012); H((.0070, -.0435, .0900), (.0092, .0165, .0240), s, k=.002, op=QUITA, tag=9)                                                   # el bulto detrás de la oreja, la nariz
    T(((0, .0080, .0790), (0, -.0140, .0915)), (.0085, .0068), k=.010); H((0, -.0290, .0960), (.0070, .0120, .0220), k=.002, op=QUITA, tag=9)
    H((0, -.0980, .0440), (.0290, .0260, .0350), k=.004, op=QUITA, tag=4); H((0, -.0800, -.0300), (.0560, .0280, .0600), k=.016, op=QUITA, tag=4)
    for i in range(8):                                                                                 # los dientes
        if i == 5: continue
        a = math.radians(-63 + 18 * i); l = (.0130, .0145, .0165, .0180, .0175, 0, .0155, .0130)[i]; q = np.array([math.sin(a) * .0325, -.0745, .0510 + math.cos(a) * .0370]); c.tubo([h(q), h(q + [0, -l * .6, 0]), h(q + [0, -l, -.001])], np.array([.0056, .0064, .0042]) * e, k=.0012, tag=6)
    H((0, -.0880, .0400), (.0235, .0230, .0330), k=.002, tag=9)                                          # lo oscuro de adentro de la boca
    if roto:                                                                                           # el golpe que lo mató la primera vez: un hueco en la bóveda y la raja que le baja a la frente
        H((-.0420, .0900, .0100), (.0230, .0260, .0290), k=.002, op=QUITA, tag=9, ru=(.010, 60, 5)); T(((-.032, .0880, .0360), (-.0230, .0760, .0640), (-.0290, .0580, .0800), (-.0190, .0400, .0880)), (.0058, .0050, .0042, .0026), k=.001, op=QUITA, tag=4)
        T(((-.054, .0790, -.0090), (-.0700, .0550, -.0250), (-.0720, .0370, -.0150)), (.0052, .0042, .0022), k=.001, op=QUITA, tag=4)
    return h
def quijada(c, **k):
    j, RJ = marco_quijada(c, **k); e = KC * c.e; q = lambda P, r, s=1, **a: c.tubo([j(p, s) for p in P], np.array(r) * e, **a)
    for s in (1, -1): q(((.0660, -.0200, -.0040), (.0645, -.0540, -.0060), (.0570, -.0860, .0080), (.0350, -.1060, .0480), (.0130, -.1130, .0780)), (.0105, .0150, .0158, .0135, .0150), s, k=.016); c.cap(j((.0645, -.0400, .0060), s), j((.0560, -.0800, .0140), s), .0150 * e, .0120 * e, k=.012, chata=(RJ[:, 0], 2.0))
    c.huevo(j((0, -.1130, .0800)), np.array((.0250, .0165, .0135)) * e, RJ, k=.014)
    for i in range(7):
        if i == 1: continue
        a = math.radians(-57 + 19 * i); p = np.array([math.sin(a) * .0300, -.0985, .0470 + math.cos(a) * .0355]); l = (.012, 0, .0155, .0145, .0160, .014, .012)[i]; c.tubo([j(p), j(p + [0, l * .6, 0]), j(p + [0, l, -.001])], np.array([.0054, .0058, .0038]) * e, k=.0012, tag=6)
    return j
def vertebra(c, b, y, z, r, alto=.018, ala=.0, espina=.04, k=.008):
    """Una cuenta del espinazo: el cuerpo, las alas de los costados y la espina de atrás."""
    w, e, R = c.w, c.e, c.giro_w(b); c.huevo(w(b, (0, y, z)), np.array([r, alto, r * .92]) * e, R, k=k, tag=2)
    if ala:
        for s in (1, -1): c.tubo([w(b, (r * .6, y, z - r * .5), s), w(b, (ala, y + .006, z - r * .9), s)], np.array([.0100, .0085]) * e, k=.006, tag=2)
    if espina: c.tubo([w(b, (0, y, z - r * .7)), w(b, (0, y - .010, z - r * .7 - espina))], np.array([.0115, .0090]) * e, k=.006, tag=2)
def cuello(c):
    for i, (y, z) in enumerate(((1.506, -.030), (1.566, -.020))): vertebra(c, 'neck_01', y, z, .0370, .0260, .0, .030, k=.003)
    w, e = c.w, c.e
    for s, P, r in ((1, ((.060, 1.476, .034), (.048, 1.545, .020), (.056, 1.630, -.004)), (.0120, .0085, .0120)), (-1, ((.040, 1.476, .056), (.034, 1.540, .034), (.050, 1.622, .010)), (.0110, .0080, .0115))): c.tubo([w('neck_01', p, s) for p in P], np.array(r) * e, k=.004, tag=7)
COSTILLAS = ((1.474, .124, .098, .052), (1.390, .170, .130, .074), (1.302, .189, .146, .088), (1.214, .178, .138, .090))      # cada una: dónde nace, cuánto sale al costado, cuánto adelante y cuánto cae
def linea_costilla(i, a0=172, a1=9, n=13, sale=0.0):
    y0, rx, rz, ba = COSTILLAS[i]; P = []
    for a in np.radians(np.linspace(a0, a1, n)): u = 1 - a / math.pi; P.append((math.sin(a) * (rx + sale), y0 - ba * math.sin(min(1.0, u / .74) * math.pi / 2) ** 1.25 + .022 * max(0.0, (u - .72) / .26) ** 1.6, -.024 + math.cos(a) * (rz + sale) * (1 if math.cos(a) > 0 else .90)))
    return P
def una_costilla(c, i, s, a1=9, r=.0265, chata=1.75, parte=False, cae=0.0, k=.008):
    """Una costilla ancha y chata. `parte`: termina en astilla; `cae`: cuánto se le vence la punta."""
    n = 13; P = linea_costilla(i, a1=a1, n=n); w, e, R = c.w, c.e, c.giro_w('spine_03'); q = np.linspace(0, 1, n); P = [(p[0], p[1] - cae * t ** 1.6, p[2]) for p, t in zip(P, q)]; W = [w('spine_03', p, s) for p in P]; ra = np.interp(q, [0, .12, .5, .92, 1], [.0200, r * .92, r, r * 1.04, r * (.55 if parte else 1.0)]) * e
    for j in range(n - 1): m = (np.array(P[j]) + np.array(P[j + 1])) / 2 - [0, P[j][1], -.024]; m[1] = 0; c.cap(W[j], W[j + 1], ra[j], ra[j + 1], k=k, tag=1, chata=(R @ (m * [s, 1, 1]), chata))
    if parte: d = u_(W[-1] - W[-3]); c.cap(W[-1], W[-1] + d * .046 * e + R @ np.array([0, .014, 0]) * e, ra[-1] * 1.1, .0030, k=.004, tag=8); c.cap(W[-1], W[-1] + d * .026 * e - R @ np.array([0, .016, 0]) * e, ra[-1], .0030, k=.004, tag=8)
def torax(c):
    """El espinazo de arriba, el esternón y las costillas de su derecha, enteras."""
    w, e = c.w, c.e; R = c.giro_w('spine_03')
    for i in range(5): y = 1.214 + .065 * i; vertebra(c, 'spine_03', y, np.interp(y, [1.2, 1.32, 1.48], [-.112, -.130, -.098]), .0370, .0270, .0, .046, k=.004)
    F = R @ np.array([0, .12, 1.0]); c.tubo([w('spine_03', p) for p in ((0, 1.476, .070), (0, 1.430, .092))], np.array([.0400, .0330]) * e, k=.010, chata=(F, 1.9), tag=1); c.tubo([w('spine_03', p) for p in ((0, 1.430, .092), (0, 1.350, .120), (0, 1.250, .134), (0, 1.180, .122))], np.array([.0240, .0275, .0285, .0150]) * e, k=.010, chata=(F, 1.6), tag=1)
    for i in range(4): una_costilla(c, i, -1, a1=(12, 9, 9, 16)[i])
def falsas(c):
    """Las de su izquierda: el golpe las partió. Queda la de arriba entera, y las demás en astilla: por ahí se ve la brasa."""
    una_costilla(c, 0, 1, a1=14); una_costilla(c, 1, 1, a1=74, parte=True); una_costilla(c, 2, 1, a1=116, parte=True); una_costilla(c, 3, 1, a1=48, cae=.040, parte=True)
def hombro(c, s):
    """La clavícula y la paleta con su espina."""
    w, e = c.w, c.e; p = lambda *q: w('clavicle', q, s); R = c.giro_w('clavicle', s)
    c.tubo([p(.026, 1.476, .086), p(.078, 1.504, .084), p(.138, 1.500, .040), p(.194, 1.488, -.034)], np.array([.0220, .0175, .0180, .0260]) * e, k=.010, tag=2); c.huevo(p(.202, 1.474, -.052), np.array([.031, .024, .034]) * e, R, k=.012, tag=2)
    A = (p(.054, 1.462, -.166), p(.086, 1.270, -.194), p(.196, 1.454, -.100)); g = u_(np.cross(A[1] - A[0], A[2] - A[0])); c.tubo([A[0], A[1]], np.array([.0170, .0195]) * e, k=.008); c.tubo([A[1], (A[1] + A[2]) / 2, A[2]], np.array([.0195, .0170, .0260]) * e, k=.008); c.tubo([A[0], A[2]], np.array([.0170, .0200]) * e, k=.008)
    m = (A[0] + A[1] + A[2]) / 3; c.cap(m * .5 + A[0] * .5, m * .4 + A[2] * .6, .032 * e, .022 * e, k=.014, chata=(g, 4.4)); c.cap(m, m * .45 + A[1] * .55, .036 * e, .018 * e, k=.014, chata=(g, 4.6)); c.tubo([p(.060, 1.430, -.182), p(.124, 1.468, -.170), p(.194, 1.492, -.088)], np.array([.0125, .0160, .0205]) * e, k=.006, tag=2)
    c.tubo([p(.180, 1.474, -.052), p(.214, 1.430, -.064)], np.array([.0150, .0090]) * e, k=.006, tag=7)
def humero(c, s):
    m, e = c.m, c.e; M = lambda *q: m('upperarm', q, s); R = c.giro_m('upperarm', s)
    c.huevo(M(-.006, .015, 0), np.array([.0420, .0410, .0420]) * e, R, k=.012, tag=2); c.huevo(M(.026, .055, .004), np.array([.0230, .0350, .0280]) * e, R, k=.014, tag=2); c.tubo([M(.005, .06, 0), M(.005, .28, .003), M(0, .55, -.003), M(0, .82, 0), M(0, .94, 0)], np.array([.0350, .0285, .0262, .0285, .0350]) * e, k=.010)
    c.cap(M(-.032, .985, 0), M(.030, .985, .002), .0290 * e, .0270 * e, k=.010, tag=2); c.huevo(M(-.040, .955, -.004), np.array([.0165, .0230, .0165]) * e, R, k=.008, tag=2)
    c.tubo([M(.026, .86, .016), M(.020, 1.05, .026)], np.array([.0120, .0075]) * e, k=.008, tag=7)
def antebrazo(c, s):
    """Cúbito y radio, separados: el hueco entre los dos se tiene que ver."""
    m, e = c.m, c.e; M = lambda *q: m('lowerarm', q, s); R = c.giro_m('lowerarm', s)
    c.huevo(M(-.004, -.030, -.024), np.array([.0260, .0340, .0250]) * e, R, k=.010, tag=2); c.tubo([M(-.014, .03, -.012), M(-.0265, .32, -.010), M(-.0270, .62, -.008), M(-.0190, .92, -.004)], np.array([.0265, .0190, .0165, .0175]) * e, k=.006)
    c.huevo(M(.0200, .045, .004), np.array([.0235, .0165, .0235]) * e, R, k=.006, tag=2); c.tubo([M(.0200, .06, .004), M(.0280, .34, .006), M(.0265, .66, .006), M(.0130, .93, .003)], np.array([.0180, .0185, .0195, .0275]) * e, k=.006)
    c.tubo([M(-.020, .80, -.006), M(.018, .85, .006)], np.array([.0100, .0110]) * e, k=.006, tag=7); c.tubo([M(.024, .08, .010), M(.0, .28, -.004)], np.array([.0110, .0075]) * e, k=.006, tag=7)
_MCP = ((0.0, 0.094, 0.0320), (0.0, 0.099, 0.0105), (0.0, 0.093, -0.0110), (0.0, 0.082, -0.0310)); _FAL = ((0.048, 0.031, 0.027), (0.053, 0.035, 0.028), (0.049, 0.033, 0.027), (0.039, 0.026, 0.024))
def mano(c, s, dedos=C.PUNO, g=KM, pulgar=C.PULGAR_P):
    """La mano pelada: el carpo, los cuatro largos de la palma con su hueco y los dedos con sus nudos."""
    i = c.esq.i['hand_l' if s > 0 else 'hand_r']; T, R = c.T[i], qmat(c.Q[i]) * np.array([s, 1, 1]); g = g * c.e; p = lambda q: T + R @ (np.asarray(q, float) * g)
    c.huevo(p((0, .008, .000)), np.array([.0190, .0210, .0290]) * g, R, k=.010, tag=2); c.huevo(p((0, .028, .004)), np.array([.0165, .0170, .0310]) * g, R, k=.010, tag=2)
    for n, ((ab, a1, a2, a3), M, F) in enumerate(zip(dedos[:4], _MCP, _FAL)):
        c.tubo([p((-.002, .030, M[2] * .66)), p((-.005, .062, M[2] * .90)), p(M)], np.array([.0092, .0076, .0112]) * g, k=.002, tag=0); q = np.array(M); P = [p(q)]; a = 0.0; b = math.radians(ab)
        for k, l in enumerate(F): a += math.radians((a1, a2, a3)[k]); q = q + np.array([math.sin(a), math.cos(a) * math.cos(b), math.cos(a) * math.sin(b)]) * l; P.append(p(q))
        z = (1.08, 1.12, 1.08, .98)[n] * g
        for k in range(3): x = (P[k] + P[k + 1]) / 2; c.tubo([P[k], x, P[k + 1]], np.array([.0104 - .0006 * k, .0080 - .0004 * k, (.0100, .0092, .0040)[k]]) * z, k=.003, tag=5 if k == 2 else 0)
    q = np.array([.0110, .022, .0230]); P = [p(q)]
    for (az, pa), l in zip(pulgar, (.044, .036, .030)): az, pa = math.radians(az), math.radians(pa); q = q + np.array([math.sin(pa), math.cos(pa) * math.cos(az), math.cos(pa) * math.sin(az)]) * l; P.append(p(q))
    for k in range(3): x = (P[k] + P[k + 1]) / 2; c.tubo([P[k], x, P[k + 1]], np.array([.0118, .0092, (.0108, .0098, .0046)[k]]) * g, k=.003, tag=5 if k == 2 else 0)
    c.tubo([p((-.012, -.020, .010)), p((-.014, .030, .008)), p((-.012, .080, .010))], np.array([.0070, .0056, .0044]) * g, k=.004, tag=7)
def talle(c, b):
    """Las vértebras de la cintura: cuentas gordas."""
    for y, z in {'spine_01': ((1.036, -.064), (1.100, -.062)), 'spine_02': ((1.164, -.074),)}[b]: vertebra(c, b, y, z, .0440, .0275, .068, .046, k=.004)
    if b == 'spine_01': c.tubo([c.w(b, p) for p in ((.040, 1.004, -.040), (.044, 1.076, -.026), (.034, 1.150, -.048))], np.array([.0120, .0085, .0105]) * c.e, k=.006, tag=7)
def cadera(c):
    """Las dos alas, el sacro, los arcos de adelante y los encajes del muslo."""
    w, e, R = c.w, c.e, c.giro_w('pelvis'); p = lambda *q: w('pelvis', q)
    for y, z, a, h in ((.985, -.080, .048, .030), (.940, -.098, .040, .030), (.895, -.098, .029, .026), (.858, -.082, .017, .020)): c.huevo(p(0, y, z), np.array([a, h, .027]) * e, R, k=.012, tag=2)
    for s in (1, -1):
        W = lambda *q: w('pelvis', q, s); B = [W(.044, 1.018, -.096), W(.092, 1.066, -.094), W(.146, 1.082, -.048), W(.174, 1.052, .022), W(.162, .998, .064)]; c.tubo(B, np.array([.0220, .0225, .0235, .0225, .0260]) * e, k=.012, tag=2)                       # la cresta
        for a, b, r0, r1 in ((B[1], W(.062, .955, -.064), .032, .032), (B[2], W(.094, .945, -.030), .042, .036), (B[3], W(.110, .940, .010), .038, .036)): c.cap(a * .72 + b * .28, b, r0 * e, r1 * e, k=.022, chata=(u_(np.cross(B[3] - B[1], a - b)), 2.8))                    # la hoja del ala
        c.huevo(W(.102, .925, .000), np.array([.044, .046, .046]) * e, R, k=.014, tag=2); c.tubo([W(.094, .925, .034), W(.052, .932, .070), W(.012, .902, .078)], np.array([.0235, .0190, .0250]) * e, k=.010, tag=2); c.tubo([W(.096, .890, -.022), W(.084, .826, -.018), W(.052, .822, .030), W(.018, .868, .070)], np.array([.0250, .0280, .0190, .0185]) * e, k=.010, tag=2)
def femur(c, s):
    m, e = c.m, c.e; M = lambda *q: m('thigh', q, s); R = c.giro_m('thigh', s)
    c.huevo(M(.004, 0, .002), np.array([.0370, .0370, .0370]) * e, R, k=.008, tag=2); c.tubo([M(.010, .01, 0), M(.048, .060, -.004)], np.array([.0270, .0300]) * e, k=.012); c.huevo(M(.058, .040, -.008), np.array([.0270, .0400, .0330]) * e, R, k=.012, tag=2)
    c.tubo([M(.050, .08, -.004), M(.040, .25, .010), M(.024, .52, .016), M(.008, .80, .004), M(.002, .92, .000)], np.array([.0360, .0315, .0292, .0325, .0410]) * e, k=.010)
    for q in (1, -1): c.huevo(M(.0290 * q, .985, -.007), np.array([.0310, .0370, .0380]) * e, R, k=.010, tag=2)
def canilla(c, s, hasta=1.0):
    """Tibia, peroné y rótula. `hasta` corta la pierna: 1 entera, menos es el muñón astillado."""
    m, e = c.m, c.e; M = lambda *q: m('calf', q, s); R = c.giro_m('calf', s)
    c.cap(M(-.028, .035, .000), M(.030, .035, .000), .0320 * e, .0300 * e, k=.010, tag=2); c.huevo(M(0, -.015, .056), np.array([.0290, .0320, .0180]) * e, R, k=.004, tag=2); c.tubo([M(0, .010, .046), M(0, .095, .034)], np.array([.0120, .0140]) * e, k=.006, tag=7)
    if hasta >= 1: c.tubo([M(-.004, .06, .006), M(-.008, .30, .012), M(-.008, .66, .008), M(-.008, .92, .000)], np.array([.0360, .0285, .0255, .0310]) * e, k=.010); c.tubo([M(.038, .07, -.014), M(.046, .40, -.012), M(.036, .92, -.004)], np.array([.0175, .0135, .0175]) * e, k=.004); c.huevo(M(-.024, .975, .000), np.array([.0215, .0280, .0250]) * e, R, k=.010, tag=2); c.huevo(M(.030, .985, -.004), np.array([.0200, .0280, .0225]) * e, R, k=.008, tag=2)
    else:
        c.tubo([M(-.004, .06, .006), M(-.006, hasta * .8, .012)], np.array([.0360, .0285]) * e, k=.008); c.tubo([M(-.006, hasta * .8, .012), M(-.018, hasta, .006)], np.array([.0285, .0050]) * e, k=.004, tag=8); c.tubo([M(-.002, hasta * .8, .014), M(.014, hasta * .92, .016)], np.array([.0240, .0040]) * e, k=.004, tag=8); c.tubo([M(.038, .07, -.014), M(.042, hasta * .62, -.012), M(.046, hasta * .80, -.014)], np.array([.0175, .0150, .0040]) * e, k=.005, tag=0)
def pie(c, s):
    w, e = c.w, c.e; R = c.giro_w('foot', s); W = lambda x, y, z: w('foot', (.089 + x * 1.25, y, -.036 + (z + .036) * 1.20), s); B = lambda x, y, z: w('ball', (.089 + x * 1.25, y, -.036 + (z + .036) * 1.20), s)
    c.huevo(W(0, .034, -.078), np.array([.0310, .0330, .0370]) * e, R, k=.012, tag=2); c.huevo(W(0, .080, -.036), np.array([.0360, .0300, .0380]) * e, R, k=.012, tag=2); c.cap(W(0, .052, -.050), W(.002, .060, .018), .0340 * e, .0310 * e, k=.014, tag=2)
    for i, (x, z, l, r) in enumerate(((-.030, .098, .060, .0165), (-.009, .104, .054, .0135), (.011, .099, .048, .0130), (.031, .086, .040, .0125))):
        a, b, d, g = W(x * .58, .056, .022), B(x, .024, z), B(x * 1.06, .026, z + l * .5), B(x * 1.08, .012, z + l); c.tubo([a, (a + b) / 2, b], np.array([r * .98, r * .84, r * 1.10]) * e, k=.003); c.tubo([b, d], np.array([r * 1.05, r * .90]) * e, k=.003); c.tubo([d, g], np.array([r * .95, r * .50]) * e, k=.003, tag=5)
    c.tubo([W(.004, .118, -.006), W(.004, .068, .036)], np.array([.0100, .0070]) * e, k=.006, tag=7)

# ---------------------------------------------------------------- la pintura del hueso
HUESO, HUESO_C, HUESO_H = c3(.560, .440, .280), c3(.790, .680, .470), c3(.215, .142, .084); TIERRA, TIERRA_S = c3(.185, .132, .088), c3(.340, .262, .180); MUSGO = c3(.270, .320, .170); TENDON, TENDON_C = c3(.300, .130, .092), c3(.520, .300, .205); MEDULA = c3(.420, .215, .130); DIENTE = c3(.760, .660, .440); FRIA = c3(.640, 1.0, .800)
def pinta_hueso(V, N, T, tg, s0=0, claro=0.0, barro=None, it=4, sucio=1.0, brillo=None):
    """Hueso viejo: ocre, con la tierra metida en lo hondo, el canto pulido y claro, verdín donde llueve y vetas a lo largo. claro: cuánto se aclara (la calavera y las manos); barro: (de qué altura, a cuál); brillo: (lugar, alcance, cuánto): la luz de la brasa en lo que la mira."""
    n1, n2, n3 = rn(V, 9, 500 + s0, 3), rn(V, 31, 501 + s0, 2), rn(V, 90, 502 + s0, 2); cv = C.hondo(V, N, T, it); col = mez(HUESO, HUESO_C, np.clip(sm(-.35, .55, n1 + .35 * n2) * .55 + claro, 0, 1)); col = mez(col, HUESO_H * 1.25, sm(.10, .60, -n1 + .30 * n3) * .55 * sucio); col = mez(col, HUESO_H * .75, sm(.46, .27, cv) * .92); col = mez(col, HUESO_C * 1.04, sm(.56, .78, cv) * .72)
    col = mez(col, TIERRA, sm(.16, .52, rn(V, 17, 503 + s0, 3) - .35 * (cv - .5)) * .62 * sucio); col = mez(col, MUSGO, sm(.30, .62, rn(V, 12, 504 + s0, 3) + .30 * (N[:, 1] - .4)) * .50 * sucio); asp = .58 + .10 * n2 - .10 * sm(.55, .8, cv); M = np.stack([asp, 0 * asp, .06 + 0 * asp, 0 * asp], 1)
    k = tg == 7; q = .5 + .5 * np.sin(rn(V, 26, 505 + s0, 2) * 9); col[k] = mez(TENDON, TENDON_C, q * .7)[k]; M[k, 0] = .42; k = tg == 6; col[k] = (DIENTE * (.80 + .20 * sm(-.3, .4, n2))[:, None])[k]; M[k, 0] = .35; k = tg == 8; col[k] = mez(MEDULA, HUESO_C, sm(-.1, .5, n2) * .45)[k]; k = tg == 5; col[k] = mez(col, HUESO_H, .55 + 0 * asp)[k]
    k = tg == 9; col[k] = c3(.040, .028, .026); M[k, 0] = .9; k = tg == 4; col[k] = c3(.075, .050, .042); M[k, 0] = .9
    if barro: b = sm(barro[0], barro[1], V[:, 1] + .10 * n1 + .05 * n2); col = mez(col, mez(TIERRA, TIERRA_S, sm(-.2, .5, n3 + n2)), b * .85); M[:, 0] += .15 * b
    if brillo: d = V - np.asarray(brillo[0]); l = np.linalg.norm(d, axis=1); q = np.clip(-(N * d).sum(1) / np.maximum(l, 1e-4), 0, 1) * sm(brillo[1], brillo[1] * .30, l) * brillo[2]; col = mez(col, FRIA * c3(.86, .95, .90), np.clip(q * 1.8, 0, .85)); M[:, 3] = np.clip(q * .34, 0, 1)
    return np.clip(col, 0, 1), np.clip(M, 0, 1)

# ---------------------------------------------------------------- lo que se suelta: cuerpos rígidos de verdad (Bullet, por Blender)
def casco(V, tope=60):
    """Los puntos de afuera de una pieza (su envoltura convexa), pocos."""
    from scipy.spatial import ConvexHull
    q = ConvexHull(V); P = V[q.vertices]
    if len(P) > tope: D = np.random.default_rng(1).normal(size=(tope * 3, 3)); P = P[np.unique((P @ u_(D).T).argmax(0))][:tope * 2]
    return P
def tira_al_piso(piezas, quieta, suelta, cuadros=70, fps=60, sub=12, roce=.75, rebote=.16, empuja=None, dado=0, gira=None, encoge=.94, solos=False, junta=0.0):
    """Suelta las piezas de un cuerpo. piezas: {nombre: puntos en su propio marco (metros, Y arriba)}; quieta(k): {nombre: (lugar, cuaternión)} que manda mientras la pieza no se soltó (k: cuadro de la simulación);
    suelta: {nombre: cuadro en que queda libre}; empuja: {nombre: (vx, vy, vz)} lo que le suma el golpe al soltarse; gira: {nombre: (wx, wy, wz)}; solos: solo chocan con el piso; junta: cuánto las llama el centro del montón (m/s²), para que caigan juntas y no regadas. Las que nacen encajadas una en la otra no chocan entre
    ellas (si no, salen disparadas). Da {nombre: (T cuadros x 3, Q cuadros x 4)}."""
    import bpy; from mathutils import Matrix, Vector; from scipy.spatial import ConvexHull
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = fps; bpy.ops.rigidbody.world_add(); rw = sc.rigidbody_world; col = bpy.data.collections.new('rb'); rw.collection = col; con = bpy.data.collections.new('co'); rw.constraints = con; rw.substeps_per_frame = sub; rw.solver_iterations = 40; rw.point_cache.frame_start = 1; rw.point_cache.frame_end = cuadros + 12
    G = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0.0]])                                                 # de nuestro sentido (Y arriba) al de Blender (Z arriba)
    def alta(n, P, tipo='ACTIVE', masa=1.0, capa=0):
        h = ConvexHull(P); me = bpy.data.meshes.new(n); me.from_pydata([tuple(p) for p in P], [], [tuple(int(i) for i in t) for t in h.simplices]); o = bpy.data.objects.new(n, me); col.objects.link(o); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o
        if o.rigid_body is None:
            with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]): bpy.ops.rigidbody.object_add(type=tipo)
        r = o.rigid_body; r.type = tipo; r.mass = masa; r.collision_shape = 'CONVEX_HULL'; r.friction = roce; r.restitution = rebote; r.use_margin = True; r.collision_margin = .002; r.linear_damping = .05; r.angular_damping = .42; o.rotation_mode = 'QUATERNION'; r.collision_collections = [tipo == 'PASSIVE' or i == capa for i in range(20)]; return o
    if junta:
        ce = bpy.data.objects.new('centro', None); sc.collection.objects.link(ce); ce.location = (0, -.05, .04); bpy.context.view_layer.objects.active = ce
        with bpy.context.temp_override(object=ce, active_object=ce, selected_objects=[ce]): bpy.ops.object.forcefield_toggle()
        ce.field.type = 'FORCE'; ce.field.strength = -junta; ce.field.falloff_power = 0; ce.field.flow = 0
    alta('piso', np.array([(a * 4, b, d * 4) for a in (-1, 1) for b in (-.5, 0) for d in (-1, 1)], float) @ G.T, 'PASSIVE'); O, H = {}, {}
    for i, (n, P) in enumerate(piezas.items()):
        P = np.asarray(P, float); P = P.mean(0) + (P - P.mean(0)) * encoge; vol = float(np.prod(P.max(0) - P.min(0)) ** (1 / 3)); o = alta(n, P @ G.T, masa=float(np.clip(vol * 6, .7, 1.5)), capa=i % 19 if solos else 0); O[n] = o; k0 = max(2, int(suelta.get(n, 2))); H[n] = (P, ConvexHull(P).equations, k0)
        for k in range(1, k0 + 1):
            T, Q = quieta(k)[n]; v = np.zeros(3)
            if k == k0 and empuja and n in empuja: v = np.asarray(empuja[n], float) / fps
            if k == k0 and gira and n in gira: w = np.asarray(gira[n], float); Q = qmul(qeje(w, np.linalg.norm(w) / fps), Q)
            Q = np.asarray(Q, float); M = G @ qmat(Q) @ G.T; o.location = Vector([float(x) for x in G @ (np.asarray(T, float) + v)]); o.rotation_quaternion = Matrix([[float(x) for x in r] for r in M]).to_quaternion(); o.keyframe_insert('location', frame=k); o.keyframe_insert('rotation_quaternion', frame=k)
        for fc in (o.animation_data.action.fcurves if hasattr(o.animation_data.action, 'fcurves') else [z for la in o.animation_data.action.layers for st in la.strips for cb in st.channelbags for z in cb.fcurves]):
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
        o.rigid_body.kinematic = True; o.rigid_body.keyframe_insert('kinematic', frame=1); o.rigid_body.keyframe_insert('kinematic', frame=k0); o.rigid_body.kinematic = False; o.rigid_body.keyframe_insert('kinematic', frame=k0 + 1)
    if not solos:
        L = list(H); W = {n: (lambda T, Q: H[n][0] @ qmat(Q).T + T)(*quieta(H[n][2])[n]) for n in L}
        for i, a in enumerate(L):
            for b in L[i + 1:]:
                toca = False
                for x, y in ((a, b), (b, a)):
                    T, Q = quieta(H[y][2])[y]; q = (np.concatenate([W[x], (W[x][:, None] * .5 + W[x][None] * .5).reshape(-1, 3)]) - T) @ qmat(np.asarray(Q, float)); toca = toca or bool((q @ H[y][1][:, :3].T + H[y][1][:, 3] < .012).all(1).any())
                if toca:
                    e = bpy.data.objects.new(f'c_{a}_{b}', None); sc.collection.objects.link(e); con.objects.link(e); bpy.context.view_layer.objects.active = e
                    if e.rigid_body_constraint is None:
                        with bpy.context.temp_override(object=e, active_object=e, selected_objects=[e]): bpy.ops.rigidbody.constraint_add(type='GENERIC')
                    c = e.rigid_body_constraint; c.type = 'GENERIC'; c.object1, c.object2 = O[a], O[b]; c.disable_collisions = True
    S = {n: ([], []) for n in piezas}
    for k in range(1, cuadros + 1):
        sc.frame_set(k); dg = bpy.context.evaluated_depsgraph_get()
        for n, o in O.items(): M = np.array(o.evaluated_get(dg).matrix_world); S[n][0].append(G.T @ M[:3, 3]); S[n][1].append(cu.qdem(G.T @ M[:3, :3] @ G))
    return {n: (np.array(a), cu.qseguido(np.array(b)[:, None])[:, 0]) for n, (a, b) in S.items()}

# ---------------------------------------------------------------- pistas: huesos que se separan del cuerpo
def pistas_de(esq, mundo, q0, r0):
    """De dónde está cada hueso en el mundo a lo que guarda un clip. mundo: {hueso: (T n x 3, Q n x 4)} (los que no están siguen a su padre con su giro de q0, n x huesos x 4). Da q (n x huesos x 4), r (n x 3) y {hueso: corrimiento n x 3 en el marco de su padre}."""
    n = len(q0); q = np.array(q0, float); r = np.array(r0, float); T = np.empty((n, len(esq.n), 3)); Q = np.empty((n, len(esq.n), 4)); P = {}
    for i, p in enumerate(esq.p):
        h = esq.n[i]
        if p < 0:
            if h in mundo: Tm, Qm = mundo[h]; r = Tm - esq.t[i]; q[:, i] = Qm
            T[:, i] = esq.t[i] + r; Q[:, i] = q[:, i]; continue
        if h in mundo: Tm, Qm = mundo[h]; q[:, i] = qmul(qinv(Q[:, p]), Qm); d = qrot(qinv(Q[:, p]), Tm - T[:, p]) - esq.t[i]; P[h] = d; T[:, i] = Tm; Q[:, i] = Qm
        else: T[:, i] = T[:, p] + qrot(Q[:, p], esq.t[i]); Q[:, i] = qmul(Q[:, p], q[:, i])
    return cu.qseguido(qnor(q)), r, {h: d for h, d in P.items() if np.abs(d).max() > 5e-4}
def mundo_p(esq, q, r, P=None):
    """Lugar y giro de cada hueso con sus pistas (q: n x huesos x 4)."""
    q = np.asarray(q, float); n = len(q); T = np.empty((n, len(esq.n), 3)); Q = np.empty((n, len(esq.n), 4))
    for i, p in enumerate(esq.p):
        t = esq.t[i] + (P[esq.n[i]] if P and esq.n[i] in P else 0)
        if p < 0: T[:, i] = t + r; Q[:, i] = q[:, i]
        else: T[:, i] = T[:, p] + qrot(Q[:, p], np.broadcast_to(t, (n, 3))); Q[:, i] = qmul(Q[:, p], q[:, i])
    return T, Q
def pon_pistas(ruta, pistas):
    """Suma al .c3d los corrimientos: {clip: {hueso: n x 3}}."""
    d = open(ruta, 'rb').read(); n = struct.unpack('<I', d[4:8])[0]; j = json.loads(d[8:8 + n]); b = bytearray(d[8 + n:])
    for c in j['clips']:
        L = []
        for h, x in pistas.get(c['n'], {}).items():
            assert len(x) == c['cuadros'], (c['n'], h, len(x), c['cuadros'])
            while len(b) % 4: b.append(0)
            L.append(dict(hueso=h, t=len(b))); b.extend(np.asarray(x, '<f4').tobytes())
        if L: c['pistas'] = L
    s = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); s += b' ' * (-len(s) % 4); open(ruta, 'wb').write(b'C3D1' + struct.pack('<I', len(s)) + s + bytes(b)); print(f'{ruta}: con pistas, {(len(s) + len(b) + 8) / 1024:.0f} KB', flush=True)
def lector():
    """El lector de siempre, que además entiende las pistas."""
    import leer_c3d as lc
    class CuerpoP(lc.Cuerpo):
        def __init__(s, ruta):
            super().__init__(ruta); s.pistas = {}
            for c in s.j['clips']: s.pistas[c['n']] = {p['hueso']: np.frombuffer(s.b, '<f4', c['cuadros'] * 3, p['t']).reshape(-1, 3).astype(float) for p in c.get('pistas', [])}
        def pose_p(s, q, r, P):
            T, Q = mundo_p(s.esq, q[None], r[None], P); T, Q = T[0], Q[0]; A = np.zeros((len(T), 4, 4)); A[:, :3, :3] = qmat(Q); A[:, :3, 3] = T; A[:, 3, 3] = 1; A = A @ s.inv; X = np.einsum('vkij,vk->vij', A[s.I], s.W); return np.einsum('vij,vj->vi', X[:, :3, :3], s.V) + X[:, :3, 3], C.u_(np.einsum('vij,vj->vi', X[:, :3, :3], s.N))
        def cuadro(s, clip, t):
            c, r, q = s.clips[clip]; x = min(max(t * c['fps'], 0), c['cuadros'] - 1); i = min(int(x), c['cuadros'] - 2); w = x - i; P = {h: (d[i] + (d[i + 1] - d[i]) * w)[None] for h, d in s.pistas[clip].items()}; return s.pose_p(qslerp(qnor(q[i]), qnor(q[i + 1]), np.full(len(q[i]), w)), r[i] + (r[i + 1] - r[i]) * w, P)
    return CuerpoP

# ---------------------------------------------------------------- como de marioneta: cada parte se queda quieta y salta a la postura que sigue, un poco pasada
def tiron(x, ventana=.42, pasa=1.5):
    """De 0 a 1 en la primera parte del paso, con su pasada; el resto, quieto."""
    p = np.clip(np.asarray(x, float) / ventana, 0, 1) - 1; return 1 + (pasa + 1) * p ** 3 + pasa * p ** 2
def marioneta(m, grupos, bucle=False, w=1.0, ventana=.42, pasa=1.5, raiz=None):
    """grupos: [(huesos, cada cuántos segundos salta, corrido)]. En un bucle, `cada` se ajusta para que entren justos. `w`: cuánto (uno o por cuadro). raiz: (cada, corrido) para el corrimiento de la cadera."""
    D = m.dur; t = m.t; q0, r0 = m.q.copy(), m.r.copy(); n = m.n
    def lee(A, x, giro):
        x = (np.mod(x, D) if bucle else np.clip(x, 0, D)) * m.fps; a = np.minimum(np.floor(x).astype(int), n - 2); u = x - a; return qslerp(A[a], A[a + 1], u) if giro else A[a] + (A[a + 1] - A[a]) * u[:, None]
    def paso(A, cada, corre, giro):
        cada = D / max(1, round(D / cada)) if bucle else cada; z = (t - corre) / cada; k = np.floor(z); e = tiron(z - k, ventana, pasa); a, b = lee(A, k * cada + corre, giro), lee(A, (k + 1) * cada + corre, giro); return qslerp(a, b, e) if giro else a + (b - a) * e[:, None]
    ww = np.broadcast_to(np.asarray(w, float), (n,))
    for hs, cada, corre in grupos:
        for h in hs: i = m.e.i[h]; m.q[:, i] = qslerp(q0[:, i], paso(q0[:, i], cada, corre, True), ww)
    if raiz: m.r = r0 + (paso(r0, raiz[0], raiz[1], False) - r0) * ww[:, None]
    if bucle: m.q[-1], m.r[-1] = m.q[0], m.r[0]
    return m

# ---------------------------------------------------------------- lo que llevan encima: herramientas para esculpir cosas sueltas (Y hacia la punta, Z hacia el filo o hacia afuera)
def suelto(): b = cu.esqueleto_ual(); return C.Carne(b, b, 1.0)
def corta_fuera(m_, p, q, z=.2, **o):
    """Saca todo lo que queda a la izquierda de la línea que va de p a q (en X, Y)."""
    p, q = np.array(p, float), np.array(q, float); d = u_(q - p); n = np.array([-d[1], d[0]]); m = (p + q) / 2 + n * .3; R = np.stack([[n[0], n[1], 0], [d[0], d[1], 0], [0, 0, -1.0]], 1); m_.caja((m[0], m[1], 0), (.3, np.linalg.norm(q - p) / 2 + .6, z), R, op=QUITA, **{'r': .002, 'k': .002, **o})
def tubos(m_, P, r, **o): m_.tubo([np.asarray(p, float) for p in P], r, **o)
def a_cadenas(esq, V, M, cols, us, u, x, w):
    """Los pesos de un paño: arriba los del cuerpo (M, puntos x huesos) y de ahí para abajo los de sus cadenas. cols: nombres; us: a qué altura del ancho cae cada una; u, x: el lugar de cada punto a lo ancho y a lo largo (0 a 1); w: cuánto manda la cadena."""
    n = len(V); nb = M.shape[1]; us = np.asarray(us, float); H = [[esq.i[f'{c}_{j + 1}'] for j in range(9) if f'{c}_{j + 1}' in esq.i] for c in cols]; X = np.zeros((n, nb)); i = np.clip(np.searchsorted(us, u) - 1, 0, max(0, len(us) - 2)); fu = np.clip((u - us[i]) / np.maximum(us[np.minimum(i + 1, len(us) - 1)] - us[i], 1e-6), 0, 1)
    for a in ((0, 1) if len(us) > 1 else (0,)):
        wa = (1 - fu if a == 0 else fu) if len(us) > 1 else np.ones(n)
        for c in range(len(us)):
            m = i + a == c
            if not m.any(): continue
            nh = len(H[c]); q = np.clip(x[m] * nh - .5, 0, nh - 1); k = np.minimum(np.floor(q).astype(int), max(0, nh - 2)); fk = q - k; ids = np.array(H[c]); z = np.nonzero(m)[0]; np.add.at(X, (z, ids[k]), wa[m] * (1 - fk)); np.add.at(X, (z, ids[np.minimum(k + 1, nh - 1)]), wa[m] * fk)
    return M * (1 - w)[:, None] + X * w[:, None]
