"""La cara, el pelo y las manos de la gente del acto 1 (taller de gente.py). Todo por parámetros: con los mismos huesos de la cara salen un viejo de nariz ganchuda, un niño de cachetes redondos o un santo de cera.

Lugares de la cabeza en metros y en su propio sentido (x hacia su izquierda, y arriba, z adelante; el origen a la altura de los ojos, en el medio de las orejas), antes de agrandarla `kc` veces. Los números son los de la
cabeza de los muertos del páramo (cadaver.py), afinados para gente viva."""
import math, numpy as np
import comun_cuerpos as C
from comun_cuerpos import f, UNE, QUITA, CRUZA, u_, qmat, sm, mez, rn, camino
c3 = lambda *a: np.array(a, float)

# ---------------------------------------------------------------- la cara
CARA = dict(ancho=1.0, largo=1.0, craneo=1.0, craneo_alto=.93, frente=1.0, ceno=1.0, ceno_baja=0.0, ojos_x=.0325, ojo=1.0, hundido=1.0, parpado=.35, bolsa=0.0, nariz=1.0, nariz_sale=1.0, nariz_ancho=1.0, giba=0.0, punta=1.0, cae=0.0, pomulo=1.0, cachete=.5, hueco=0.0,
            boca=1.0, labio=1.0, comisura=0.0, abre=0.0, quijada=1.0, menton=1.0, menton_sale=0.0, oreja=1.0, cuello=1.0, papada=0.0, nuez=0.0, tendones=0.0, torcida=0.0)
def marco(c, kc):
    """La cabeza en su sitio: una función que lleva un lugar de la cara al mundo (`s` -1: su espejo), y sus ejes."""
    o, R, k = c.w('Head', (0, 1.700, .012)), c.giro_w('Head'), kc * c.e; h = lambda p, s=1: o + (np.asarray(p, float) * np.array([s, 1, 1]) * k) @ R.T; return h, R, k, (lambda V: (V - o) @ R / k)
def rostro(c, kc, q, cuello=True):
    """La cabeza entera sin pelo. Etiquetas: 1 labios, 2 párpados, 3 ojos, 4 lo oscuro (boca, nariz), 9 lo hondo."""
    q = {**CARA, **q}; h, R, e, _ = marco(c, kc); H = lambda p, r, s=1, G=None, **k: c.huevo(h(p, s), np.asarray(r, float) * e, R if G is None else R @ G, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.broadcast_to(np.asarray(r, float), (len(P),)) * e, **k)
    an, la, cr, ox, oj, na, sa, bo, qu = (q[k] for k in ('ancho', 'largo', 'craneo', 'ojos_x', 'ojo', 'nariz', 'nariz_sale', 'boca', 'quijada')); b = .014 * q['abre']; ce = q['ceno']; cb = .0045 * q['ceno_baja']; sz = .0030 * (ce - 1); pa = q['parpado']; tz = .0060 * q['torcida']
    ca_ = q['craneo_alto']; H((0, .028 * ca_, -.014), (.0740 * cr, .0880 * ca_, .0960), k=.03); H((0, .038 * ca_, .036), (.0605 * cr, .0530 * ca_, .0480 * q['frente']), k=.045); H((0, .018, -.064), (.0560 * cr, .0560, .0400), k=.04); H((0, -.036 * la, .020), (.0560 * an, .0520 * la, .0600), k=.04)
    for s in (1, -1):
        T(((.0060, .0115 - cb * 1.6, .0835 + sz), (.0215, .0165 - cb, .0850 + sz), (.0405, .0180 - cb * .3, .0750 + sz * .6), (.0590, .0100, .0475)), np.array((.0082, .0096, .0090, .0060)) * ce ** .55, s, k=.026)                                       # el arco de la ceja
        po = q['pomulo']; T(((.0250, -.0245, .0735 + .004 * (po - 1)), (.0460 * an, -.0215, .0660 + .005 * (po - 1)), (.0660 * an, -.0115, .0365), (.0755 * an, -.0030, -.0040)), np.array((.0115, .0140, .0110, .0070)) * po ** .5, s, k=.028)                       # el pómulo
        ca = .55 + .9 * q['cachete']; H((.0410 * an, -.0480 * la, .0510), np.array((.0235, .0290, .0260)) * ca ** .6, s, k=.034); H((.0520 * an, -.0500 * la, .0270), np.array((.0210, .0380, .0330)) * ca ** .35, s, k=.036)
        if q['hueco']: H((.0600 * an, -.0510 * la, .0580), np.array((.0180, .0290, .0330)) * (.55 + .5 * q['hueco']), s, k=.026, op=QUITA)                                                                                                                      # el cachete hundido
        hu = q['hundido']; H((ox, -.0030, .0890), (.0210 * oj ** .5, .0150 * oj ** .5, .0215 * hu), s, k=.012, op=QUITA, tag=9); H((ox, -.0040, .0655 - .0022 * (hu - 1)), .0150 * oj, s, k=.0, tag=3); zl = -.0022 * (hu - 1)
        yp = .0092 - .0120 * pa; T(((ox - .0165, .0028 - .003 * pa, .0795 + zl), (ox, yp, .0813 + zl), (ox + .0160, .0010 - .003 * pa, .0735 + zl)), (.0035, .0046 + .0022 * pa, .0036), s, k=.005, tag=2)                                                             # los párpados
        T(((ox - .0160, -.0085, .0790 + zl), (ox, -.0132, .0798 + zl), (ox + .0150, -.0090, .0725 + zl)), (.0030, .0040, .0030), s, k=.006, tag=2)
        if q['bolsa']: T(((ox - .0140, -.0170, .0782), (ox + .0010, -.0218, .0792), (ox + .0150, -.0175, .0715)), .0062 * q['bolsa'] ** .5, s, k=.0065)
        o_ = q['oreja']; G = f.rot((0, 1, 0), .32 * s) @ f.rot((1, 0, 0), -.16); H((.0785 * an, -.0060, -.0150), np.array((.0064, .0275, .0165)) * o_, s, G, k=.008); H((.0850 * an, -.0010, -.0100), np.array((.0062, .0165, .0092)) * o_, s, G, k=.005, op=QUITA, tag=9); H((.0790 * an, -.0300 * o_, -.0080), np.array((.0052, .0080, .0070)) * o_, s, k=.008)
        H((.0850, .0330, .0300), (.0150, .0310, .0340), s, k=.034, op=QUITA)                                                                                                                                                                                   # la sien
        T(((.0620 * qu, -.0180, -.0030), (.0600 * qu, -.0580 * la, .0030), (.0450 * qu, -.0860 * la - b * .6, .0340), (.0180, -.0965 * la - b, .0620 + q['menton_sale'] * .5)), np.array((.0135, .0170, .0170, .0160)) * qu ** 1.2, s, k=.026)                          # la quijada
        wn = q['nariz_ancho']; H((.0098 * wn + tz * s * 0, -.0345 * na, .0955 + .010 * (sa - 1)), np.array((.0060, .0062, .0088)) * wn ** .5, s, k=.008); H((.0062 * wn, -.0398 * na, .0985 + .010 * (sa - 1)), (.0032, .0030, .0052), s, k=.002, op=QUITA, tag=4)
    pz = .1050 + .034 * (sa - 1); T(((0, .0125, .0815), (tz * .5, -.0060 * na, .0905 + .0075 * q['giba'] + .012 * (sa - 1)), (tz, -.0185 * na, .0985 + .0050 * q['giba'] + .024 * (sa - 1)), (tz * .8, (-.0285 - .0065 * q['cae']) * na, pz)), np.array((.0072, .0078, .0084, .0102 * q['punta'])) * (.5 + .5 * wn), k=.013); T(((0, .0060, .0800), (tz * .4, -.0165 * na, .0865 + .010 * (sa - 1)), (tz * .7, -.0300 * na, .0915 + .016 * (sa - 1))), np.array((.0085, .0105, .0118)) * (.55 + .45 * wn), k=.012)
    if q['cae'] > 0: H((tz * .8, (-.0330 - .0080 * q['cae']) * na, pz - .0010), np.array((.0072, .0068, .0074)) * q['punta'], k=.008)
    me = q['menton']; ms = q['menton_sale']; H((0, -.0980 * la - b, .0660 + ms), np.array((.0240, .0180, .0190)) * me, k=.025)
    yb = -.0600 * la; co = -.0042 * q['comisura']; li = q['labio']; H((0, yb, .0560), (.0370 * bo, .0240, .0360), k=.024)
    if b > 0: H((0, yb - .004 - b * .5, .0830), (.0205 * bo, .0040 + b * .85, .0260), k=.004, op=QUITA, tag=4)
    T(((-.0270 * bo, yb + co - b * .3, .0755), (-.0130 * bo, yb + .0066, .0868), (0, yb + .0054, .0885), (.0130 * bo, yb + .0066, .0868), (.0270 * bo, yb + co - b * .3, .0755)), np.array((.0030, .0042, .0041, .0042, .0030)) * li ** .7, k=.006, tag=1)
    T(((-.0255 * bo, yb - .0028 + co - b * .4, .0752), (-.0110 * bo, yb - .0082 - b * 1.3, .0840), (.0110 * bo, yb - .0082 - b * 1.3, .0840), (.0255 * bo, yb - .0028 + co - b * .4, .0752)), np.array((.0030, .0050, .0050, .0030)) * li ** .7, k=.006, tag=1)
    if b <= 0: T(((-.0290 * bo, yb - .0010 + co * 1.3, .0790), (-.0120 * bo, yb - .0012, .0935), (0, yb - .0022, .0955), (.0120 * bo, yb - .0012, .0935), (.0290 * bo, yb - .0010 + co * 1.3, .0790)), .0017, k=.0025, op=QUITA, tag=4)                               # la línea de los labios
    if q['papada']: H((0, -.1020 * la, .0230), np.array((.0420, .0200, .0400)) * (.7 + .4 * q['papada']), k=.030)
    if not cuello: return h, R, e
    k = q['cuello']; c.cap(h((0, -.045, -.030)), c.w('neck_01', (0, 1.560, -.020)), .052 * e * k, .056 * c.e * k, k=.04); c.cap(c.w('neck_01', (0, 1.570, -.018)), c.w('spine_03', (0, 1.450, -.030)), .055 * c.e * k, .072 * c.e * k ** .5, k=.05)
    if q['nuez']: c.huevo(c.w('neck_01', (0, 1.560, .034)), np.array((.0130, .0160, .0120)) * c.e * q['nuez'] ** .5, c.giro_w('neck_01'), k=.012)
    if q['tendones']:
        for s in (1, -1): c.tubo([c.w('neck_01', (.018, 1.505, .032), s), c.w('neck_01', (.030, 1.560, .030), s), h((.048, -.060, -.012), s)], np.array([.0080, .0100, .0110]) * c.e * q['tendones'] ** .5, k=.022)
    return h, R, e

# ---------------------------------------------------------------- la piel
CENIZA = c3(.470, .455, .435)
def linea(p, P):
    """Distancia (mirando la cara de frente) a una línea quebrada."""
    d = np.full(len(p), 9.0)
    for a, b in zip(P, P[1:]): a, b = np.array(a, float), np.array(b, float); t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a) + 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(p - a - t[:, None] * (b - a), axis=1))
    return d
def pinta_piel(V, N, T, tg, p, q, tono, s0=100, lejos=False, iris=(.30, .34, .30), labio_c=None, rubor=1.0, ojera=1.0, arruga=0.0, barba=0.0, barba_c=(.34, .32, .32), ceja=None, ceja_g=1.0, ceja_alza=0.0, ceniza=.5, pecas=0.0, cicatriz=(), escote=.42, escote_y=0.0, rapado=None, tizne=0.0, quema=(), extra=None):
    """El color de la cara. `p`: los puntos en el sentido de la cabeza. `lejos`: la del nivel liviano, que se ve a un punto cada 2 cm: la cuenca y la boca más grandes y oscuras, que si no la cara es un manchón."""
    q = {**CARA, **q}; tono = np.asarray(tono, float); x, y, z = p.T; ax = np.abs(x); F2 = np.stack([ax, y], 1); la, ox, bo, na, an = q['largo'], q['ojos_x'], q['boca'], q['nariz'], q['ancho']; ad = sm(.012, .050, z); n1, n2, n3 = rn(p, 26, s0, 3), rn(p, 70, s0 + 1, 2), rn(p, 11, s0 + 2, 3); cv = C.hondo(V, N, T, 3)
    ROJO, SOMBRA = mez(tono, c3(.700, .330, .270), .50), tono * c3(.600, .475, .455); labio = ROJO * [.88, .72, .72] if labio_c is None else np.asarray(labio_c, float); K = np.tile(tono, (len(p), 1)); K = mez(K, tono * [.90, .87, .86], sm(-.1, .5, n1) * .5); K = mez(K, np.minimum(tono * [1.09, 1.07, 1.04], 1), sm(.05, .6, -n3) * .45)
    K = mez(K, ROJO, rubor * (.50 * np.exp(-((ax - .043) / .014) ** 2 - ((y + .024) / .011) ** 2) + .55 * np.exp(-(x / .012) ** 2 - ((y + .031 * na) / .010) ** 2) * sm(.085, .098, z)) * ad); K = mez(K, ROJO * .95, rubor * .55 * sm(.070, .078, ax) * sm(.012, -.004, z) * (np.abs(y + .004) < .036))
    K = mez(K, SOMBRA, np.clip(ojera, 0, 1.6) * .50 * sm(1.35, .55, np.hypot((ax - ox) / .0270, (y + .0010) / .0190)) * sm(.03, .06, z)); K = mez(K, SOMBRA * [.95, .92, 1.02], np.clip(ojera, 0, 1.6) * .42 * np.exp(-((ax - ox + .002) / .0150) ** 2 - ((y + .0170) / .0055) ** 2) * ad); K = mez(K, SOMBRA, .45 * np.exp(-((ax - .0165) / .0055) ** 2 - ((y - .001) / .010) ** 2) * ad)       # la cuenca, la ojera y el rincón de la nariz
    K = mez(K, SOMBRA, (.20 + .55 * q['hueco']) * np.exp(-((ax - .054 * an) / .013) ** 2 - ((y + .046 * la) / .024) ** 2) * sm(-.02, .03, z)); K = mez(K, SOMBRA, .55 * sm(-.088, -.104, y / la) * sm(.0, .03, z)); K = mez(K, SOMBRA, .50 * np.exp(-(x / .020) ** 2 - ((y + .0800 * la) / .0050) ** 2) * ad)                                                                                     # el cachete, bajo la quijada y bajo el labio
    sur = linea(F2, [(.0135 * q['nariz_ancho'], -.0330 * na), (.0245, -.0480 * la), (.0320 * bo, -.0660 * la)]); K = mez(K, SOMBRA * .92, (.28 + .62 * arruga) * sm(.0048, .0012, sur) * ad)                                                                                                  # el surco de la nariz a la boca
    if arruga:
        for y0, w in ((.0400, .036), (.0510, .040), (.0615, .034)): K = mez(K, SOMBRA, arruga * .55 * sm(.0026, .0008, np.abs(y - y0 - .0022 * np.sin(x * 95 + y0 * 400) - .001 * n2)) * sm(w, w * .6, ax) * ad)
        for a, b in (((.0530, .0030), (.0690, .0110)), ((.0540, -.0030), (.0710, -.0030)), ((.0530, -.0090), (.0680, -.0170))): K = mez(K, SOMBRA, arruga * .60 * sm(.0026, .0008, linea(F2, [a, b])) * sm(0, .02, z))
        K = mez(K, SOMBRA, arruga * .55 * sm(.0026, .0008, linea(F2, [(.0060, .0180), (.0050, .0320)])) * ad); K = mez(K, SOMBRA, arruga * .60 * sm(.0030, .0010, linea(F2, [(.0310 * bo, -.0660 * la), (.0350 * bo, -.0860 * la)])) * ad); K = mez(K, SOMBRA, arruga * .5 * sm(.52, .36, cv))
    if barba: ba = sm(-.028, -.046, y + .30 * np.maximum(0, .030 - ax) * (ax > .012)) * sm(-.132, -.100, y) * sm(-.030, .005, z) + .9 * np.exp(-((y + .0480 * la) / .0060) ** 2) * sm(.034, .024, ax) * ad; K = mez(K, np.asarray(barba_c, float), np.clip(ba, 0, 1) * barba * (.62 + .38 * sm(-.3, .4, rn(p, 160, s0 + 5, 2))))
    if rapado is not None: thr = np.interp(z, [-.10, -.05, -.012, .030, .060, .080], [-.045, -.034, .010, .030, .060, .070]); K = mez(K, np.asarray(rapado[0], float), rapado[1] * sm(-.013, .015, y - thr + .005 * n2) * (.70 + .30 * sm(-.3, .4, rn(p, 170, s0 + 6, 2))))                   # la cabeza rapada: la sombra del pelo que quiere volver
    if tizne: K = mez(K, c3(.120, .105, .100), np.clip(tizne * (.85 * sm(.12, .55, n3 + .35 * n1) * sm(-.02, .04, z) + .35 * sm(.0, .5, n1)), 0, .85))
    for (cx, cy, cz), r_, m_ in quema: K = mez(K, mez(ROJO, tono * [1.02, .80, .74], .45) * (1 - .35 * sm(.0, .6, n2))[:, None], m_ * sm(1.15, .75, np.linalg.norm((p - np.array([cx, cy, cz])) / r_, axis=1) + .25 * n1))
    if pecas: K = mez(K, tono * [.78, .60, .50], pecas * .7 * sm(.28, .50, rn(p, 190, s0 + 7, 1)) * np.exp(-((ax - .024) / .026) ** 2 - ((y + .018) / .016) ** 2) * ad)
    for P, w, m in cicatriz: K = mez(K, mez(ROJO, tono * 1.12, .35), m * sm(w * 1.5, w * .6, linea(np.stack([x, y], 1), P)) * ad)
    yb = -.0600 * la; K[tg == 1] = mez(labio * 1.12, labio, sm(yb - .004, yb + .003, y))[tg == 1]; K[tg == 4] = c3(.105, .048, .046); K[tg == 9] = K[tg == 9] * .82
    if ceja is not None:
        d = linea(F2, [(.0075, .0150 + .0010 * ceja_alza), (.0200, .0205 + .0030 * ceja_alza), (.0350, .0225 + .0035 * ceja_alza), (.0525, .0140 + .0010 * ceja_alza)]); g = .0042 * ceja_g * np.interp(ax, [.006, .016, .036, .053], [.75, 1.0, .85, .35]); K = mez(K, np.asarray(ceja, float) * (.9 + .25 * rn(p, (190, 60, 60), s0 + 9))[:, None], sm(g * 1.35, g * .7, d) * sm(.030, .050, z) * .95)
    pe = sm(.0045, .0012, linea(F2, [(ox - .0165, .0010 - .003 * q['parpado']), (ox, .0052 - .0120 * q['parpado']), (ox + .0170, -.0015 - .003 * q['parpado'])])) * sm(.055, .068, z); K = mez(K, c3(.110, .070, .062), pe * .85)                                                         # la pestaña de arriba: lo que dibuja el ojo
    e_ = tg == 3; r = np.hypot(ax - ox, y + .0030); co = np.where((r < .0030)[:, None], c3(.040, .036, .040), np.where((r < .0072)[:, None], np.asarray(iris, float), c3(.640, .600, .555))); K[e_] = (co * (1 - .40 * sm(-.004, .004, y))[:, None])[e_]
    if lejos: K = mez(K, SOMBRA * .42, .94 * sm(1.18, .78, np.hypot((ax - ox + .001) / .0190, (y - .0010) / .0118)) * sm(.045, .060, z)); K = mez(K, labio * .50, .92 * sm(1.18, .78, np.hypot(x / (.0265 * bo), (y - yb) / .0085)) * sm(.062, .076, z))
    ce = ceniza * np.clip(.75 * sm(.10, .60, n1 + .35 * n2 + .20 * N[:, 1]) + .30 * sm(.02, .07, y) * sm(-.1, .5, n2), 0, 1) * (tg != 3); K = mez(K, CENIZA, ce * .55)
    k = sm(-.092, -.112, y - escote_y - .10 * np.maximum(0, .02 - z)); K = K * mez(np.ones(3), np.asarray(escote, float) * c3(1.06, .98, .97), k)                                                                                                   # el cuello, a menos de la mitad: si no, de lejos se lee como barba
    K = extra(K, p, tg, N) if extra else K; K = K * (1 - .34 * np.clip(.5 - cv, 0, .5) * 2)[:, None]; M = np.tile([.50, 0, .26, 0.0], (len(p), 1)); M[:, 0] += .10 * n2 + .22 * ce; M[tg == 3] = (.10, 0, .1, 0); M[tg == 1, 0] = .40; return np.clip(K, 0, 1), np.clip(M, 0, 1)
def cuida_cara(p, tg):
    """Dónde gastar triángulos: los ojos, la nariz y la boca."""
    x, y, z = p.T; ax = np.abs(x); return np.where(z > .035, 1.0, .45) + 2.6 * np.exp(-((ax - .032) / .020) ** 2 - ((y - .002) / .016) ** 2) * (z > .04) + 1.8 * np.exp(-(ax / .030) ** 2 - ((y + .060) / .014) ** 2) * (z > .05) + 1.4 * np.exp(-(ax / .016) ** 2 - ((y + .022) / .020) ** 2) * (z > .07)

# ---------------------------------------------------------------- los ojos y las cejas de verdad: para el que se va a mirar de cerca
def ojos(p, iris=(.30, .34, .30), blanco=(.640, .610, .570), raya=(.060, .042, .050), alto=1.0, ancho=1.0, y0=-.0042, sube=.0010, entorna=0.0, mira=(0.0, 0.0), brilla=0.0, sale=.0195, grueso=.0024, ala=.0012):
    """Dos ojos con su blanco, su iris, su pupila, una luz y la raya de las pestañas, encima de los pintados (32 triángulos cada uno). `entorna`: cuánto baja el párpado de arriba (0 a 1); `mira`: hacia dónde (x a su izquierda, y arriba)."""
    h, R, e, _ = marco(p.c, p.kc); q = {**CARA, **p.rasgos}; ox = q['ojos_x']; O = []; w, u1, u0 = .0142 * ancho, .0060 * alto * (1 - .75 * entorna), .0046 * alto; blanco, iris, raya = (np.asarray(c, float) for c in (blanco, iris, raya))
    for s in (1, -1):
        P = lambda x, y, d=0.0: h((x, y, .0655 + math.sqrt(max(1e-6, sale ** 2 - .55 * (x - ox) ** 2 - .8 * (y + .0040) ** 2)) + d), s); sesgo = lambda u: y0 + sube * u; U = np.linspace(-1, 1, 7); ar, ab = [(ox + w * u, sesgo(u) + u1 * (1 - abs(u) ** 2.2) ** .85) for u in U], [(ox + w * u, sesgo(u) - u0 * (1 - abs(u) ** 2.0) ** .9) for u in U]; ix, iy = ox + mira[0] * s, y0 + mira[1] + .0004; cl = lambda x, y: (x, min(max(y, np.interp(x, [q_[0] for q_ in ab], [q_[1] for q_ in ab])), np.interp(x, [q_[0] for q_ in ar], [q_[1] for q_ in ar])))
        v = [P(*q_) for q_ in ar + ab]; t = [z for i in range(6) for z in ((i, 7 + i, 8 + i), (i, 8 + i, 1 + i))]; c = [mez(blanco * .62, blanco, np.array(1 - abs(u) ** 2)) * (.72 if k == 0 else 1.0) for k in (0, 1) for u in U]; O.append((np.array(v), np.array(t, np.int32), np.array(c), 0.0))
        a = np.arange(8) * math.pi / 4 + .39; v = [P(ix, iy, .0006)] + [P(*cl(ix + .0058 * math.cos(b), iy + .0058 * math.sin(b)), .0006) for b in a]; O.append((np.array(v), np.array([(0, 1 + i, 1 + (i + 1) % 8) for i in range(8)], np.int32), np.array([iris * .9] + [iris * (.62 if math.sin(b) > 0 else 1.25) for b in a]), brilla))
        v = [P(*cl(ix + a_, iy + b_), .0012) for a_, b_ in ((-.0021, -.0024), (.0021, -.0024), (.0023, .0026), (-.0023, .0026))]; O.append((np.array(v), np.array([(0, 1, 2), (0, 2, 3)], np.int32), np.tile(raya * .4, (4, 1)), 0.0)); v = [P(*cl(ix + .0030 * s - .0008 + a_, iy + .0024 + b_), .0018) for a_, b_ in ((0, 0), (.0018, 0), (.0018, .0018), (0, .0018))]; O.append((np.array(v), np.array([(0, 1, 2), (0, 2, 3)], np.int32), np.tile(c3(.95, .93, .95), (4, 1)), .35))
        g = grueso * np.array([.35, .8, 1.0, 1.0, 1.0, 1.15, .5]); v = [P(x + (ala if i == 6 else 0), y - .0004 + (ala * .45 if i == 6 else 0), .0016) for i, (x, y) in enumerate(ar)] + [P(x + (ala * 1.5 if i == 6 else 0), y + g[i] + (ala * .6 if i == 6 else 0), .0014) for i, (x, y) in enumerate(ar)]; O.append((np.array(v), np.array([z for i in range(6) for z in ((i, 1 + i, 8 + i), (i, 8 + i, 7 + i))], np.int32), np.tile(raya, (14, 1)), 0.0))
    V, T, K, B, n = [], [], [], [], 0
    for v, t, c, b in O: V.append(v); T.append(t + n); K.append(c); B.append(np.full(len(v), b)); n += len(v)
    V, T, K, B = np.concatenate(V), np.concatenate(T), np.concatenate(K), np.concatenate(B); N = np.tile(R @ np.array([0, 0, 1.0]), (n, 1)); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = (g * N[T[:, 0]]).sum(1) < 0; T[k] = T[k][:, ::-1]; M = np.tile([.22, 0, 0, 0.0], (n, 1)); M[:, 3] = B; return p.mete('ojos', V, N, T, K, M, 'Head', 9999, 1, piso=.85, liviana=1.0, nivel=0)
def cejas(p, color, g=1.0, alza=0.0, arco=1.0, ceno=0.0, sale=.0028):
    """Las cejas como dos trazos finos pegados a la frente. `alza`: qué tan arriba; `ceno`: cuánto baja lo de adentro."""
    h, R, e, _ = marco(p.c, p.kc); c = p.masa(); rostro(c, p.kc, p.rasgos, False); cb = C.campo_de(c); V, T, n = [], [], 0; x = np.array([.0070, .0170, .0290, .0410, .0540]); y = np.array([.0135, .0190, .0225, .0215, .0125]) * [1, 1, 1, 1, 1] + .0030 * alza * np.array([.5, 1, 1.2, 1.1, .4]) + .0025 * (arco - 1) * np.array([0, .6, 1, .6, 0]) - .0050 * ceno * np.array([1, .6, .2, 0, 0]); w = .0021 * g * np.array([.8, 1.1, 1.0, .75, .15])
    for s in (1, -1): L = np.array([h((a, b + d * k, .092 - 9 * a * a), s) for d in (1, -1) for a, b, k in zip(x, y, w)]); V.append(C.pega(L, cb, sale * e, 24)); T += [z for i in range(4) for z in ((n + i, n + 5 + i, n + 6 + i), (n + i, n + 6 + i, n + 1 + i))]; n += 10
    V = np.concatenate(V); T = np.array(T, np.int32); N = u_(np.stack([cb(V + 2e-3 * z)[0] - cb(V - 2e-3 * z)[0] for z in np.eye(3)], 1)); q = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1) < 0; T[q] = T[q][:, ::-1]; return p.mete('cejas', V, N, T, np.asarray(color, float), (.7, 0, 0, 0), 'Head', 9999, 1, piso=.8, liviana=1.0, nivel=0)

# ---------------------------------------------------------------- el pelo y la barba: mechones con cuerpo
class Pelo:
    """Mechones que se funden apenas: `k.mechon(línea, gruesos)`. Cada uno guarda su línea para pintarlo a lo largo."""
    def __init__(s, c): s.k = C.Carne(c.esq, c.base, c.e); s.G = []; s.w = c.w; s.e = c.e
    def mechon(s, P, r, funde=.0045, chata=None, n=None, **q):
        P = np.asarray(P, float); P = C.curva(P, n or max(5, len(P) * 2)) if len(P) > 2 else P; r = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)); s.k.tubo(P, r, k=funde, tag=10 + len(s.G), **({} if chata is None else dict(chata=chata)), **q); s.G.append((P, r)); return P
    def trenza(s, P, r, nudos=9, abre=.42, frente=None):
        """Una trenza de verdad: tres cabos que se cruzan. `P`: por dónde baja, `r`: gruesos."""
        P = C.curva(np.asarray(P, float), 40); q = np.linspace(0, 1, len(P)); d = u_(np.gradient(P, axis=0)); f_ = np.array([0, 0, 1.0]) if frente is None else np.asarray(frente, float); x = u_(np.cross(d, np.broadcast_to(f_, d.shape))); z = np.cross(x, d); L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); r = np.interp(q, np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r))
        for c in range(3): f0 = c * 2 * math.pi / 3; a = q * nudos * math.pi / 1.5 + f0; Q = P + x * (r * abre * 1.25 * np.sin(a))[:, None] + z * (r * abre * .60 * np.sin(2 * a))[:, None]; s.k.tubo(Q[::2], (r * .60)[::2], k=.0022, tag=10 + len(s.G)); s.G.append((Q, r * .6))
        return P
    def casco(s, c_, r, R, **q): s.k.huevo(c_, r, R, tag=5, **q)
    def malla(s, h=.0030, tris=None): V, N, T, tg = s.k.malla(h, tris); return V, N, T, tg, s.largo(V, tg)
    def largo(s, V, tg):
        """Por dónde va cada punto de su mechón (0 la raíz, 1 la punta)."""
        t = np.zeros(len(V))
        for i, (P, _) in enumerate(s.G):
            k = tg == 10 + i
            if k.any(): t[k] = camino(V[k], P)[0] / (len(P) - 1)
        return t
def melena(p, largo=(.06, .08, .09), filas=((1.25, 7), (.85, 12), (.45, 15), (.08, 13)), grueso=.0125, revuelto=.35, dado=1, sigue=.55, off=.007, remolino=(0.0, 0.0), rala=0.0, punta=.25, frente=None, k=None, casco=1.0, debajo=None, barre=0.0, chata=None):
    """El pelo corto o a los hombros: mechones que salen del remolino y caen por la cabeza de verdad. `largo`: adelante, a los lados y atrás (m, en la cabeza sin agrandar). `filas`: (qué tan arriba nace, en radianes; cuántos). `frente`: desde qué ángulo no hay (entradas). `debajo(c)`: lo que hay que esquivar además de la cabeza y los hombros. `barre`: hacia qué lado se peina lo de adelante."""
    k = k or Pelo(p.c); h, R, e, _ = marco(p.c, p.kc); r = np.random.default_rng(dado); c = p.masa(); rostro(c, p.kc, p.rasgos); c.cap(p.w('clavicle', (.03, 1.46, -.034)), p.w('clavicle', (.19, 1.44, -.034)), .07 * p.e, k=.03); c.cap(p.w('clavicle', (.03, 1.46, -.034), -1), p.w('clavicle', (.19, 1.44, -.034), -1), .07 * p.e, k=.03); c.cap(p.w('spine_03', (0, 1.30, -.03)), p.w('spine_03', (0, 1.42, -.03)), .12 * p.e, k=.03); debajo and debajo(c); campo = C.campo_de(c); P0, V0, L = [], [], []
    if casco: k.casco(h((0, .026, -.020)), np.array([.0775, .0850, .0930]) * e * casco, R, k=.02)
    for E, n in filas:
        for i in range(n):
            th = 2 * math.pi * (i + .5 * r.random() + .25 * (E > .6)) / n - math.pi; ade = math.cos(th)
            if rala and r.random() < rala: continue
            if frente is not None and ade > math.cos(frente) and E < 1.0: continue
            cE, sE = math.cos(E), math.sin(E); P0.append(h((math.sin(th) * cE * .074 + remolino[0] * sE, .028 + sE * .084, -.014 + ade * cE * .094 + remolino[1] * sE))); v = np.array([math.sin(th) * sE, -cE, ade * sE]) + r.normal(0, revuelto, 3) * [1, .5, 1] + np.array([barre * max(0, ade), .25 * abs(barre) * max(0, ade), 0]); V0.append(R @ v); L.append((largo[0] * max(0, ade) + largo[2] * max(0, -ade) + largo[1] * (1 - abs(ade))) * r.uniform(.75, 1.2) * e * (1 + .5 * sE))
    m = max(L); q = .0065 * e; B = C.cae(np.array(P0), np.array(V0), m, q, campo, off * e, sigue)
    for b, l in zip(B, L): j = max(4, int(l / q)); g = grueso * r.uniform(.8, 1.15) * e; k.mechon(b[:j][::max(1, j // 6)], np.array([g * .75, g, g * .9, g * punta]), funde=.0045 * e, n=max(6, min(11, j)), chata=chata)
    return k
def pinta_pelo(V, N, T, tg, t, base, claro, hondo, s0=200, puntas=None, raya=1.0, ceniza=.35):
    """Cada mechón con su tono, lo hondo entre mechón y mechón bien oscuro (es lo que se lee de lejos) y una raya de luz a lo largo."""
    base, claro, hondo = (np.asarray(x, float) for x in (base, claro, hondo)); R = np.random.default_rng(s0).uniform(-1, 1, 512); to = R[tg % 512]; cv = C.hondo(V, N, T, 4); h = rn(V, (90, 26, 90), s0, 2); K = mez(base, claro, np.clip(.30 + .30 * to + .30 * h + .55 * sm(.50, .70, cv), 0, 1)); K = mez(K, hondo, np.clip(.95 * sm(.47, .30, cv) * raya + .30 * sm(.12, .0, t) * (tg >= 10), 0, .95))
    if puntas is not None: K = mez(K, np.asarray(puntas, float), sm(.55, 1.0, t) * .8)
    K = mez(K, CENIZA, ceniza * sm(.25, .85, N[:, 1]) * sm(-.2, .4, h) * .6); return np.clip(K, 0, 1), np.tile([.62, 0, .16, 0.0], (len(V), 1))

# ---------------------------------------------------------------- las manos: la de siempre (comun_cuerpos.mano) con dos huesos para los dedos y uno para el pulgar
SUELTA = ((9, 16, 24, 16), (2, 20, 27, 18), (-4, 24, 29, 20), (-10, 28, 31, 22), (0, 0, 0)); PULGAR_S = ((34, 20), (26, 26), (20, 32))      # la mano que cuelga: los dedos apenas doblados
def mano(c, l, km, gordo=1.0, seca=.5, dedos=SUELTA, pulgar=PULGAR_S):
    """La mano abierta y floja, en la postura en que se esculpe. Da los lugares de los dedos: con ellos salen sus huesos."""
    s = 1 if l == 'l' else -1; return C.mano(c, s, dedos, km, seca, una=0, gordo=gordo, pulgar=pulgar)
def huesos_mano(esq, l, O):
    """Suma `dedo_<l>_1` (en los nudillos), `dedo_<l>_2` (en la segunda coyuntura) y `dedo_<l>_3` (el pulgar). El eje Z de cada uno es el de doblar: positivo cierra."""
    T, Q = esq.mundo(); i = esq.i[f'hand_{l}']; R = qmat(Q[i]) * np.array([1 if l == 'l' else -1, 1, 1]); palma = R[:, 0]; M = lambda k: np.mean([O[n][k] for n in range(4)], 0)
    def pon(n, padre, a, b, dobla): y = u_(b - a); z = u_(np.cross(y, dobla)); x = np.cross(y, z); esq.agrega(n, padre, a, C.qnor(C.cu.qdem(np.stack([x, y, z], 1))))
    pon(f'dedo_{l}_1', f'hand_{l}', M(0), M(1), palma); pon(f'dedo_{l}_2', f'dedo_{l}_1', M(1), M(2), palma); pon(f'dedo_{l}_3', f'hand_{l}', O[4][0], O[4][2], palma * .75 - R[:, 2] * .65)
def pesos_mano(V, esq, l, O, nb):
    """Cuánto sigue cada punto de la mano a la palma, a los dedos y al pulgar. Da la tabla (puntos x huesos)."""
    i = esq.i; X = np.zeros((len(V), nb)); d = np.stack([camino(V, O[n])[1] for n in range(5)], 1); n = d.argmin(1); t = np.zeros(len(V))
    for k in range(5): m = n == k; t[m] = camino(V[m], O[k])[0] if m.any() else 0
    T, Q = esq.mundo(); h = i[f'hand_{l}']; y = qmat(Q[h])[:, 1]; a = (V - T[h]) @ y; nu = np.mean([(O[k][0] - T[h]) @ y for k in range(4)]); w1 = sm(nu - .010, nu + .010, a) * (n < 4); w2 = w1 * sm(.75, 1.20, np.where(n < 4, t, 0)); p = (n == 4) * sm(.30, .95, t)
    X[:, h] = 1 - np.maximum(w1, p); X[:, i[f'dedo_{l}_1']] = w1 - w2; X[:, i[f'dedo_{l}_2']] = w2; X[:, i[f'dedo_{l}_3']] = p; b = sm(-.030, .004, a)[:, None]; Y = np.zeros_like(X); Y[:, i[f'lowerarm_{l}']] = 1; return X * b + Y * (1 - b)
