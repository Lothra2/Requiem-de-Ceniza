"""La cara de la gente de Sahrim (28 dic 2026): la del taller (gente_cara.py) con párpados de verdad, ojos redondos que miran, labios con su filo, orejas con borde y cejas pelo por pelo, porque a esta gente se le habla de cerca. Y con quijada y
párpados que se mueven: al hablar abren la boca y todos parpadean (`vive`).

Lugares de la cabeza en metros y en su propio sentido (x hacia su izquierda, y arriba, z adelante; el origen a la altura de los ojos, en el medio de las orejas), como en gente_cara.py."""
import math, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, f, UNE, QUITA, CRUZA, u_, qmat, qnor, sm, mez, rn, cel, campo_de, pega, hondo
from gente_cara import marco, linea, CENIZA, CARA
from clips_ual import X_, onda
c3 = n3 = lambda *a: np.array(a, float)
OJO = n3(.0325, -.0040, .0652); RP = .0177                                                              # el globo y el radio del párpado que lo abraza
FORMA = dict(CARA, alto_ojo=.0030, bajo_ojo=-.0074, sesgo=.0010, pliegue=1.0, surco=.5, filtro=1.0, ojera_h=0.0)
def cantos(q, arriba):
    """Los tres puntos del canto de un párpado (desde el medio del ojo) y hacia dónde queda su carne."""
    w = q['ojo'] ** .7; a, b = n3(-.0158 * w, -.0056, .0062), n3(.0160 * w, -.0030 + q['sesgo'] * 2, .0010); m = n3(0, q['alto_ojo'] if arriba else q['bajo_ojo'], math.sqrt(RP ** 2 - (q['alto_ojo'] if arriba else q['bajo_ojo']) ** 2 - 0)); n = u_(np.cross(b - a, m - a)); return a, b, m, n * np.sign(n[1]) * (1 if arriba else -1)
def en_parpado(p, q, arriba):
    """A qué distancia del canto queda cada punto de la cara (positivo: del lado del párpado)."""
    a, b, m, n = cantos(q, arriba); return (p * np.stack([np.where(p[:, 0] >= 0, 1.0, -1.0), 0 * p[:, 0] + 1, 0 * p[:, 0] + 1], 1) - OJO - m) @ n
def borde(q, arriba, n=9, r=RP + .0003):
    """Por dónde va el canto del párpado, de adentro hacia afuera (desde el medio del ojo)."""
    a, b, m, k = cantos(q, arriba); O = []
    for x in np.linspace(a[0] * .98, b[0] * .98, n):
        z = math.sqrt(max(1e-8, r * r - x * x)); y = 0.0
        for _ in range(12): y = m[1] - (k[0] * (x - m[0]) + k[2] * (z - m[2])) / k[1]; z = math.sqrt(max(1e-8, r * r - x * x - y * y))
        O.append((x, y, z))
    return np.array(O)
def rostro(c, kc, q, cuello=True):
    """La cabeza sin pelo. Etiquetas: 1 labios, 2 párpados, 3 ojos, 4 lo oscuro, 9 lo hondo."""
    q = {**FORMA, **q}; h, R, k, loc = marco(c, kc); r3 = lambda r: np.asarray(r, float) * k; H = lambda p, r, s=1, G=None, **o: c.huevo(h(p, s), r3(r), R if G is None else R @ G, **o); T = lambda P, r, s=1, **o: c.tubo([h(p, s) for p in P], np.broadcast_to(np.asarray(r, float), (len(P),)) * k, **o); Q = lambda P, n=13: C.curva(np.array(P, float), n)
    an, la, cr, na, sa, bo, qu, ca, ce, po, li = (q[x] for x in ('ancho', 'largo', 'craneo', 'nariz', 'nariz_sale', 'boca', 'quijada', 'craneo_alto', 'ceno', 'pomulo', 'labio')); cb = .0042 * q['ceno_baja']; sz = .0028 * (ce - 1); tz = .0058 * q['torcida']; wn = q['nariz_ancho']; ms = q['menton_sale']
    H((0, .030 * ca, -.014), (.0735 * cr, .0875 * ca, .0955), k=.03); H((0, .043 * ca, .030), (.0600 * cr, .0510 * ca, .0490 * q['frente']), k=.045); H((0, .014, -.066), (.0550 * cr, .0545, .0385), k=.04); H((0, -.036 * la, .020), (.0530 * an, .0560 * la, .0585), k=.04); H((0, -.0610 * la, .0490), (.0365 * an, .0310 * la, .0375), k=.026); H((0, -.0520 * la, .0650), (.0240, .0130, .0205), k=.016)
    for s in (1, -1):
        T(((.0070, .0125 - cb * 1.5, .0808 + sz), (.0210, .0170 - cb, .0828 + sz), (.0390, .0178 - cb * .3, .0738 + sz * .6), (.0575, .0090, .0475)), np.array((.0058, .0076, .0072, .0048)) * ce ** .6, s, k=.026)
        T(((.0250, -.0240, .0700 + .004 * (po - 1)), (.0455 * an, -.0200, .0632 + .005 * (po - 1)), (.0640 * an, -.0115, .0390), (.0715 * an, -.0040, .0060)), np.array((.0092, .0120, .0088, .0052)) * po ** .6, s, k=.038); H((.0865, .0300, .0320), (.0135, .0280, .0320), s, k=.038, op=QUITA)
        gc = .50 + .95 * q['cachete']; H((.0400 * an, -.0470 * la, .0470), np.array((.0190, .0270, .0245)) * gc ** .5, s, k=.034); H((.0505 * an, -.0450 * la, .0190), np.array((.0145, .0320, .0250)) * gc ** .3, s, k=.032)
        if q['hueco']: H((.0590 * an, -.0510 * la, .0530), np.array((.0120, .0240, .0230)) * (.60 + .40 * q['hueco']), s, k=.030, op=QUITA)
        T(((.0590 * qu, -.0185, -.0050), (.0580 * qu, -.0560 * la, .0010), (.0435 * qu, -.0880 * la, .0325), (.0190, -.1000 * la, .0600 + ms * .5)), np.array((.0110, .0132, .0128, .0128)) * qu ** 1.1, s, k=.027)
        # el ojo: la cuenca, el globo y los dos párpados (una cáscara alrededor del globo cortada por un plano)
        hu = q['hundido']; w = q['ojo'] ** .5; H((.0325, -.0022, .0900), (.0205 * w, .0145 * w, .0205 * hu ** .7), s, k=.012, op=QUITA, tag=9); H(OJO, .0150, s, k=.0, tag=3)
        for i, ar in enumerate((True, False)):
            a, b, m, nn = cantos(q, ar); H(OJO, RP if ar else RP - .0005, s, k=.0, capa=3 + i, tag=2); y = nn; x = u_(np.cross(y, [0, 0, 1.0])); z = np.cross(x, y); Bm = np.diag([s, 1, 1.0]) @ np.stack([x, y, z], 1); c.caja(h(OJO + m + nn * .030, s), n3(.040, .030, .040) * k, R @ Bm, r=.0, k=.0009 * k, op=CRUZA, capa=3 + i); c.junta(3 + i, 0, k=.0036 * k)
        pl = q['pliegue']; T(((.0165, .0050, .0785), (.0250, .0112, .0815), (.0345, .0124, .0788), (.0470, .0066, .0690), (.0520, .0002, .0625)), np.array((.0024, .0034, .0038, .0036, .0026)) * pl ** .7, s, k=.008)
        if q['bolsa'] + q['ojera_h']: T(((.0195, -.0165, .0772), (.0320, -.0212, .0782), (.0450, -.0170, .0705)), np.array((.0024, .0034, .0024)) * (.7 + .8 * q['bolsa']) ** .8, s, k=.010)
        # la nariz: aletas, narinas y el surco de al lado
        H((.0098 * wn + tz * s, -.0360 * na, .0928 + .010 * (sa - 1)), np.array((.0054, .0062, .0084)) * wn ** .5, s, k=.0065); H((.0060 * wn, -.0410 * na, .0975 + .013 * (sa - 1)), (.0029, .0030, .0054), s, k=.0018, op=QUITA, tag=4); T(((.0165 * wn, -.0290 * na, .0872), (.0168 * wn, -.0365 * na, .0872)), (.0013, .0015), s, k=.006, op=QUITA)
        if q['surco']: T(((.0185, -.0350, .0885), (.0290, -.0490 * la, .0812), (.0355, -.0625 * la, .0742), (.0352, -.0740 * la, .0675)), np.array((.0008, .0017, .0017, .0008)) * (.5 + q['surco']), s, k=.013, op=QUITA)
        o_ = q['oreja']; Go = f.rot((0, 1, 0), .24 * s) @ f.rot((1, 0, 0), -.16); xo = .0040 * (an - 1) * 9 - .0022; oy = lambda y: -.005 + (y + .005) * o_
        H((.0765 + xo, -.0050, -.0150), np.array((.0062, .0275, .0165)) * [1, o_, o_], s, Go, k=.007); H((.0843 + xo, -.0010, -.0110), np.array((.0058, .0170, .0095)) * [1, o_, o_], s, Go, k=.005, op=QUITA, tag=9)
        T(Q([(x + xo, oy(y), z) for x, y, z in ((.0740, .0090, -.0010), (.0790, .0200, -.0080), (.0845, .0225, -.0190), (.0865, .0110, -.0285), (.0855, -.0060, -.0280), (.0815, -.0200, -.0200), (.0780, -.0300, -.0110))]), np.interp(np.linspace(0, 1, 13), [0, .3, .7, 1], [.0026, .0034, .0032, .0034]), s, k=.0035); H((.0777 + xo, oy(-.0315), -.0105), np.array((.0044, .0078, .0064)) * o_, s, k=.007)
    # el caballete, la giba y la punta
    pz = .1040 + .034 * (sa - 1); gi = q['giba']; T(((0, .0130, .0800), (tz * .4, -.0010, .0880 + .0040 * gi + .006 * (sa - 1)), (tz * .9, -.0175 * na, .0945 + .0052 * gi + .020 * (sa - 1)), (tz, (-.0305 - .0060 * q['cae']) * na, pz)), np.array((.0060, .0064, .0068, .0082 * q['punta'])) * (.55 + .45 * wn), k=.0125); T(((0, .0060, .0785), (tz * .4, -.0165 * na, .0850 + .009 * (sa - 1)), (tz * .7, -.0310 * na, .0902 + .015 * (sa - 1))), np.array((.0080, .0102, .0112)) * (.5 + .5 * wn), k=.013); T(((tz, (-.0375 - .0060 * q['cae']) * na, pz - .0040), (0, -.0450 * na, .0905)), (.0036, .0038), k=.006)
    # la boca, el filtro y el mentón
    yb = -.0620 * la; co = -.0042 * q['comisura']; lg = li ** .8; T(((-.0270 * bo, yb - .0004 + co, .0718), (-.0140 * bo, yb + .0046, .0828), (-.0042, yb + .0061, .0860), (0, yb + .0049, .0864), (.0042, yb + .0061, .0860), (.0140 * bo, yb + .0046, .0828), (.0270 * bo, yb - .0004 + co, .0718)), np.array((.0018, .0033, .0037, .0037, .0037, .0033, .0018)) * lg, k=.0062, tag=1); T(((-.0245 * bo, yb - .0030 + co, .0718), (-.0120 * bo, yb - .0084, .0822), (0, yb - .0094, .0846), (.0120 * bo, yb - .0084, .0822), (.0245 * bo, yb - .0030 + co, .0718)), np.array((.0022, .0046, .0050, .0046, .0022)) * lg, k=.0062, tag=1)
    T(((-.0290 * bo, yb - .0010 + co * 1.4, .0750), (-.0145 * bo, yb - .0006, .0888), (-.0040, yb - .0002, .0922), (0, yb - .0014, .0926), (.0040, yb - .0002, .0922), (.0145 * bo, yb - .0006, .0888), (.0290 * bo, yb - .0010 + co * 1.4, .0750)), .0014, k=.0022, op=QUITA, tag=4); [T(((0, yb - .0010, .0880 - d), (.0190 * bo, yb - .0010, .0800 - d)), .0012, s, k=.0010, op=QUITA, tag=4) for d in (.003, .006, .009) for s in (1, -1)]
    fi = q['filtro']; [T(((.0033, -.0475 * na, .0866), (.0037, yb + .0085, .0856)), .0014 * fi, s, k=.005) for s in (1, -1)]; T(((0, -.0478 * na, .0888), (0, yb + .0095, .0878)), .0014 * fi, k=.004, op=QUITA); T(((-.0170, -.0790 * la, .0815), (0, -.0775 * la, .0868), (.0170, -.0790 * la, .0815)), (.0022, .0034, .0022), k=.013, op=QUITA)
    me = q['menton']; H((0, -.0975 * la, .0672 + ms), np.array((.0215, .0175, .0185)) * me, k=.024)
    if q['papada']: H((0, -.1010 * la, .0240), np.array((.0420, .0200, .0400)) * (.7 + .4 * q['papada']), k=.030)
    if not cuello: return h, R, k
    g = q['cuello']; e = c.e; c.cap(h((0, -.045, -.030)), c.w('neck_01', (0, 1.560, -.020)), .0485 * k * g, .0525 * e * g, k=.04); c.cap(c.w('neck_01', (0, 1.570, -.018)), c.w('spine_03', (0, 1.450, -.030)), .0515 * e * g, .0690 * e * g ** .5, k=.05)
    if q['nuez']: c.huevo(c.w('neck_01', (0, 1.558, .034)), n3(.0115, .0150, .0118) * e * q['nuez'] ** .5, c.giro_w('neck_01'), k=.013)
    if q['tendones']:
        for s in (1, -1): c.tubo([c.w('spine_03', (.014, 1.470, .036), s), c.w('neck_01', (.029, 1.545, .026), s), h((.050, -.052, -.013), s)], n3(.0074, .0092, .0104) * e * q['tendones'] ** .5, k=.025); c.tubo([c.w('spine_03', (.066, 1.462, -.066), s), c.w('neck_01', (.034, 1.560, -.045), s), h((.032, -.040, -.064), s)], n3(.0130, .0120, .0150) * e, k=.04)
    return h, R, k

def pinta(V, N, T, tg, p, q, tono, s0=100, lejos=False, rubor=1.0, ojera=1.0, arruga=0.0, barba=0.0, barba_c=(.20, .17, .16), pecas=0.0, manchas=0.0, labio_c=None, kohl=0.0, sudor=0.0, polvo=0.0, rapado=None, cicatriz=(), cuello=.60, blanco=c3(.70, .66, .60), extra=None, rojo=c3(.640, .250, .180), ceja=None):
    """El color. `lejos`: la del nivel liviano, con los ojos y la boca más grandes y oscuros."""
    q = {**FORMA, **q}; tono = np.asarray(tono, float); x, y, z = p.T; ax = np.abs(x); F2 = np.stack([ax, y], 1); la, bo, na, an = q['largo'], q['boca'], q['nariz'], q['ancho']; ad = sm(.010, .045, z); n1, n2, n3_ = rn(p, 26, s0, 3), rn(p, 75, s0 + 1, 2), rn(p, 11, s0 + 2, 3); cv = hondo(V, N, T, 3); no = tg != 3; os = lambda K, c, m: np.minimum(K, mez(K, c, m)); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)
    ROJO, SOMBRA = mez(tono, rojo, .50), tono * c3(.560, .430, .415); K = np.tile(tono, (len(p), 1)); K = mez(K, tono * [.90, .86, .82], .55 * sm(-.1, .5, n1)); K = mez(K, np.minimum(tono * [1.16, 1.13, 1.08], 1), .55 * sm(.0, .6, -n3_)); K = mez(K, np.minimum(tono * [1.13, 1.11, 1.06], 1), .40 * sm(.024, .060, y) * ad + .45 * np.exp(-(x / .008) ** 2) * sm(.080, .095, z) * (y > -.036 * na))
    K = mez(K, ROJO, rubor * ad * np.clip(.55 * g(.043, -.024, .017, .013) + .65 * np.exp(-(x / .012) ** 2 - ((y + .034 * na) / .011) ** 2) * sm(.085, .100, z), 0, 1)); K = mez(K, ROJO * .96, rubor * .50 * sm(.0700, .0770, ax) * sm(.012, -.004, z) * (np.abs(y + .004) < .042))
    K = os(K, SOMBRA, .50 * sm(1.35, .55, np.hypot((ax - .0325) / .0260, (y - .0010) / .0170)) * sm(.035, .060, z)); K = os(K, SOMBRA * [.92, .86, 1.04], np.clip(ojera, 0, 1.8) * .55 * np.exp(-((ax - .0295) / .0140) ** 2 - ((y + .0175) / .0055) ** 2) * ad); K = os(K, SOMBRA, .50 * g(.0165, -.0060, .0050, .0110) * ad)
    K = os(K, SOMBRA, (.25 + .45 * arruga) * sm(.0044, .0010, linea(F2, [(.0165 * q['nariz_ancho'], -.0350 * na), (.0280, -.0490 * la), (.0350, -.0625 * la), (.0350, -.0745 * la)])) * ad)
    if arruga:
        for y0, w in ((.0370, .033), (.0475, .038), (.0580, .032)): K = os(K, SOMBRA, .62 * arruga * sm(.0025, .0007, np.abs(y - y0 - .0022 * np.sin(x * 95 + y0 * 400) - .001 * n2)) * sm(w, w * .5, ax) * ad)
        for a, b in (((.0525, -.0008), (.0680, .0065)), ((.0530, -.0060), (.0700, -.0070)), ((.0520, -.0110), (.0665, -.0195)), ((.0500, -.0150), (.0600, -.0270))): K = os(K, SOMBRA, .62 * arruga * sm(.0024, .0007, linea(F2, [a, b])) * sm(0, .02, z))
        K = os(K, SOMBRA, .55 * arruga * sm(.0028, .0005, linea(np.stack([ax, y], 1), [(.0052, .0150), (.0046, .0290)])) * ad); K = os(K, SOMBRA, .50 * arruga * sm(.0030, .0008, linea(F2, [(.0200, -.0235), (.0320, -.0275), (.0440, -.0225)])) * ad); K = os(K, SOMBRA, .55 * arruga * sm(.0028, .0008, linea(F2, [(.0320 * bo, -.0660 * la), (.0345 * bo, -.0860 * la)])) * ad)
        for a in (.006, .013, .020): K = os(K, SOMBRA, .40 * max(0, arruga - .6) * 2 * sm(.0014, .0004, np.abs(ax - a)) * sm(-.0560 * la, -.0530 * la, y) * sm(-.0450 * la, -.0490 * la, y) * ad)
    K = os(K, SOMBRA, (.18 + .30 * q['hueco']) * g(.054 * an, -.046 * la, .013, .024) * sm(-.02, .03, z)); K = os(K, SOMBRA, .55 * sm(-.100, -.116, y / la) * sm(.0, .03, z)); K = os(K, SOMBRA, .40 * np.exp(-(x / .018) ** 2 - ((y + .0795 * la) / .0045) ** 2) * ad)
    if pecas: pe = cel(p, 205, s0 + 7); K = mez(K, tono * [.70, .50, .40], pecas * .95 * sm(.42, .20, pe[:, 0]) * (pe[:, 2] > -.1) * np.clip(1.15 * np.exp(-((ax - .026) / .026) ** 2 - ((y + .018) / .017) ** 2) + .45 * np.exp(-((y - .036) / .020) ** 2) + .15, 0, 1) * sm(.0, .03, z) * no)
    if manchas: pm = cel(p, 72, s0 + 8); K = mez(K, tono * [.62, .46, .38], manchas * .65 * sm(.34, .20, pm[:, 0]) * (pm[:, 2] > .25) * sm(.02, .045, np.maximum(y, ax * .8)) * no)
    if barba: hil = .55 + .45 * sm(-.3, .35, rn(p * [1, .32, 1], 230, s0 + 5, 2)); ba = sm(-.028, -.046, y + .30 * np.maximum(0, .030 - ax) * (ax > .012)) * sm(-.140, -.106, y) * sm(-.030, .005, z) + .9 * np.exp(-((y + .0500 * la) / .0060) ** 2) * sm(.034, .024, ax) * ad; K = mez(K, np.asarray(barba_c, float), np.clip(ba, 0, 1) * barba * hil * (tg != 1))
    if rapado is not None: thr = np.interp(z, [-.10, -.05, -.012, .030, .060, .080], [-.045, -.034, .010, .034, .062, .072]); K = mez(K, np.asarray(rapado[0], float), rapado[1] * sm(-.013, .012, y - thr + .005 * n2) * (.70 + .30 * sm(-.3, .4, rn(p, 170, s0 + 6, 2))))
    for P, w, m in cicatriz: d_ = linea(np.stack([x, y], 1), P); K = mez(K, mez(ROJO, np.minimum(tono * 1.35, 1), .55), m * sm(w * 1.5, w * .5, d_) * ad); K = os(K, SOMBRA, m * .5 * sm(w * 2.6, w * 1.6, d_) * sm(w * 1.2, w * 1.7, d_) * ad)
    yb = -.0620 * la; lab = mez(tono, rojo, .34) * [.80, .66, .64] if labio_c is None else np.asarray(labio_c, float); K[tg == 1] = mez(np.minimum(lab * 1.14, 1), lab * [.84, .78, .80], sm(yb - .005, yb + .003, y) + .22 * n2)[tg == 1]; K[tg == 4] = c3(.105, .042, .038); co4 = (tg == 4) & (y < -.050 * la); K[co4] = mez(K[co4], SOMBRA * .95, sm(.0165 * bo, .0225 * bo, ax[co4])); K[tg == 9] = K[tg == 9] * .86
    if ceja: X_c, Y_c, A_c = linea_ceja(**{k_: v_ for k_, v_ in ceja.items() if k_ in ('g', 'alza', 'ceno', 'arco', 'cae')}); K = mez(K, np.asarray(ceja['col'], float) * 1.15, ceja.get('densa', .80) * sm(1.30, .55, np.abs(y - np.interp(ax, X_c, Y_c)) / np.interp(ax, X_c, A_c)) * sm(.0058, .0085, ax) * sm(.0580, .0520, ax) * sm(.045, .060, z) * no * (.80 + .20 * sm(-.3, .3, rn(p * [.5, 1, 1], 260, s0 + 4, 2))))
    # los párpados: la carne, la raya de las pestañas y el borde húmedo
    d1, d2 = en_parpado(p, q, True), en_parpado(p, q, False); gl = np.linalg.norm(p * np.stack([np.where(x >= 0, 1.0, -1.0), 0 * x + 1, 0 * x + 1], 1) - OJO, axis=1); ce = (gl < RP + .0032) & (z > .064) & (ax > .0145) & (ax < .0515); K = np.where((ce & no & (d1 >= .0016) & (d1 < .0075))[:, None], os(K, SOMBRA, .38 + .35 * kohl), K)
    if kohl: K = os(K, c3(.060, .042, .045), kohl * no * ce * np.clip(.95 * sm(.0060, .0005, d1) * (d1 > -.002) + .55 * sm(.0042, .0005, d2) * (d2 > -.002), 0, .95)); K = os(K, c3(.060, .042, .045), kohl * .75 * sm(.0032, .0010, linea(F2, [(.0480, -.0060 + q['sesgo'] * 2), (.0580, -.0010 + q['sesgo'] * 3)])) * ad)
    K = np.where((ce & no & (d1 > -.0014) & (d1 < .0018))[:, None], c3(.085, .052, .045), K); K = np.where((ce & no & (d2 > -.0010) & (d2 < .0012))[:, None], mez(K, mez(tono, c3(.600, .300, .270), .6), .6), K); K[~no] = np.asarray(blanco, float) * .55
    if sudor: K = mez(K, np.minimum(tono * 1.32, 1), .35 * sudor * sm(.35, .15, cel(p, 95, s0 + 9)[:, 0]) * sm(.01, .04, y) * ad)
    if polvo: K = mez(K, c3(.620, .480, .320), .42 * polvo * sm(-.1, .55, n1 + .4 * N[:, 1]) * no * (tg != 4))
    if lejos: K = mez(K, SOMBRA * .38, .94 * sm(1.18, .78, np.hypot((ax - .0320) / .0190, (y + .0030) / .0115)) * sm(.045, .060, z)); K = mez(K, lab * .45, .92 * sm(1.18, .78, np.hypot(x / (.0265 * bo), (y - yb) / .0082)) * sm(.062, .076, z))
    K = extra(K, p, tg, N) if extra else K; k = sm(-.098, -.122, y - .10 * np.maximum(0, .02 - z)); K = K * mez(np.ones(3), cuello * c3(1.05, .98, .97), k); K = K * (1 - .42 * np.clip(.5 - cv, 0, .5) * 2)[:, None] * (1 + .16 * sm(.55, .80, cv))[:, None]
    M = np.tile([.56, 0, .24, 0.0], (len(p), 1)); M[:, 0] += .08 * n2 - (.06 + .16 * sudor) * np.exp(-(x / .014) ** 2 - ((y + .02) / .03) ** 2) * ad - .14 * sudor * sm(.02, .05, y); M[~no] = (.10, 0, .1, 0); M[tg == 1, 0] = .40; return np.clip(K, 0, 1), np.clip(M, 0, 1)

def linea_ceja(g=1.0, alza=0.0, ceno=0.0, arco=1.0, cae=0.0):
    """Por dónde va la ceja: lugares a lo ancho, a qué altura y medio alto."""
    return n3(.0070, .0155, .0270, .0410, .0560), n3(.0125, .0168, .0200, .0194, .0100) + .0030 * alza * n3(.5, 1, 1.2, 1.1, .4) + .0025 * (arco - 1) * n3(0, .6, 1, .6, 0) - .0052 * ceno * n3(1, .55, .15, 0, 0) - .003 * cae * n3(0, 0, .2, .6, 1), n3(.0022, .0031, .0030, .0023, .0007) * g
QUIJ = n3(0, -.0140, -.0040)                                                                            # el eje de la quijada: por delante de las orejas
def rig(p, q, V, W, pr):
    """Los pesos de la quijada y de los dos párpados de arriba (los huesos ya están puestos)."""
    q = {**FORMA, **q}; i = p.esq.i; W = np.pad(W, ((0, 0), (0, max(0, p.nb - W.shape[1])))); x, y, z = np.abs(pr[:, 0]), pr[:, 1], pr[:, 2]; g = lambda y_: np.degrees(np.arctan2(-(y_ - QUIJ[1]), z - QUIJ[2])); yb = -.0620 * q['largo'] - .0010 - .0042 * q['comisura'] * sm(.010, .028, x); an, am = g(y), g(yb); ab = .6 + 14 * sm(.0215 * q['boca'], .046, x); w = sm(am - ab, am + ab, an) * sm(118, 84, an) * sm(-.02, .015, z); W *= (1 - w)[:, None]; W[:, i['quijada']] += w
    d = en_parpado(pr, q, True); gl = np.linalg.norm(pr * np.stack([np.where(pr[:, 0] >= 0, 1.0, -1.0), 0 * x + 1, 0 * x + 1], 1) - OJO, axis=1); w = sm(RP + .0034, RP + .0010, gl) * sm(-.0022, -.0004, d) * sm(.0135, .0040, d) * (z > .060)
    for l, s in (('l', 1), ('r', -1)): k = w * (pr[:, 0] * s > 0); W *= (1 - k)[:, None]; W[:, i[f'parpado_{l}']] += k
    return W
def cara(p, tono, meta=(1500, 430), h=.0020, piso=.66, fina=2.7, mas=None, pesos=None, iris=c3(.30, .17, .08), blanco=c3(.72, .68, .62), mira=(.02, -.03), ceja=None, pestanas=0.0, ojos_=True, **q):
    """Esculpe y pinta la cabeza (la de jugar, la liviana y la de cerca), con sus ojos, su quijada y sus párpados. Los parámetros de la forma, los de `FORMA`; los demás, los de `pinta`. `ceja`: dict de `cejas`."""
    qf = {k: v for k, v in q.items() if k in FORMA}; qp = {k: v for k, v in q.items() if k not in FORMA}; c = p.masa(); hh, Rh, k, loc = marco(c, p.kc); rostro(c, p.kc, qf); mas and mas(c, hh); V, N, T, tg = c.malla(h); V, T, N, tg = C.recorta(V, T, V[:, 1] - p.w('spine_03', (0, 1.462, 0))[1], N, tg); N, tg = u_(N), np.round(tg[:, 0]).astype(int); pr = loc(V); p.piel = np.asarray(tono, float); p.rasgos = dict(qf); QH = qnor(cu.qdem(Rh))
    p.esq.agrega('quijada', 'Head', hh(QUIJ), QH); [p.esq.agrega(f'parpado_{l}', 'Head', hh(OJO, s), QH) for l, s in (('l', 1), ('r', -1))]; W = rig(p, qf, V, p.cabeza_pesos(V), pr); W = pesos(pr, W) if pesos else W; x, y, z = pr.T; ax = np.abs(x); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2); la = {**FORMA, **qf}['largo']
    cui = np.where(z > .030, 1.0, .40) * np.where((y > .045) & (z < .050), .40, 1) + (z > .045) * (3.6 * g(.0325, -.004, .018, .010) + 2.2 * g(0, -.0620 * la, .029, .012) + 1.5 * g(0, -.030, .016, .018) + 1.3 * g(.030, .0175, .030, .0070)) + 1.0 * (ax > .070) * (np.abs(y + .004) < .034) * (z < .010)
    for nv in (0, 1): K, M = pinta(V, N, T, tg, pr, qf, tono, p.s0 + 10, bool(nv), blanco=blanco, ceja=ceja, **qp); m = p.mete('cara' if not nv else 'cara_lejos', V, N, T, K, M, W, meta[nv], 1, 0, cui, .034, 1.0, nivel=nv, piso=piso); m.fina = fina if nv == 0 else 1.0
    ojos_ and ojos(p, iris, blanco, mira); ceja is not None and cejas(p, **ceja); pestanas and pestanas_de(p, pestanas); return hh, Rh, k, loc
def ojos(p, iris, blanco=c3(.72, .68, .62), mira=(.02, -.03), anillos=(0, 9.5, 12, 25, 29, 46, 66), n=10, r=.0158, ciego=False, brilla=.32):
    """Los globos detrás de los párpados: pupila, iris con su borde, el blanco enrojecido en los rincones y una luz."""
    hh, Rh, ke, _ = marco(p.c, p.kc); q = {**FORMA, **p.rasgos}; ir, bl = np.asarray(iris, float), np.asarray(blanco, float); O_ = []; mi = u_(n3(0, mira[1], 1)); T0 = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)] + [z for i in range(len(anillos) - 2) for j in range(n) for a0, b0 in ((1 + i * n, 1 + (i + 1) * n),) for z in ((a0 + j, b0 + j, b0 + (j + 1) % n), (a0 + j, b0 + (j + 1) % n, a0 + (j + 1) % n))]
    for s in (1, -1):
        mi = u_(n3(mira[0] * s, mira[1], 1)); x = u_(np.cross([0, 1.0, 0], mi)); y = np.cross(mi, x); v, k = [], []
        for a in anillos:
            for j in range(1 if a == 0 else n):
                b = 2 * math.pi * j / n; t = math.radians(a); d = mi * math.cos(t) + (x * math.cos(b) + y * math.sin(b)) * math.sin(t); P = OJO + d * r; v.append(hh(P, s)); som = float(sm(.0060, -.0008, -en_parpado((P * [1, 1, 1])[None], q, True)[0]))
                if ciego: c_ = mez(ir, bl, np.float64(np.interp(a, [0, 14, 26, 32], [.0, .10, .35, 1.0]))) * (.90 if 24 < a < 30 else 1.0)
                else: c_ = c3(.040, .034, .036) if a < 10.5 else ir * (1.0 - .42 * math.sin(b)) * np.interp(a, [10, 15, 25], [1.55, 1.25, .75]) if a < 26 else ir * .30 if a < 30 else mez(bl, c3(.640, .400, .350), np.float64(np.interp(a, [38, 66], [0, .9])))
                k.append(np.asarray(c_) * (1 - .52 * som))
        O_.append((np.array(v), np.array(T0, np.int32), np.array(k), (.07 if not ciego else .20, 0, .1, 0), 180)); P = OJO + u_(mi + x * .17 * s * 1 + y * .20) * (r + .0004); a_, b_ = x * .0017, y * .0017; O_.append((np.array([hh(P + z_, s) for z_ in (-a_ - b_, a_ - b_, a_ + b_, b_ - a_)]), np.array([(0, 1, 2), (0, 2, 3)], np.int32), c3(.95, .95, .92), (.2, 0, 0, brilla), 60))
    V, N, T, K, M = C.junta_piezas(O_); from gente import derecho
    ce = (V - hh((0, 0, 0))) @ Rh[:, 0] > 0; N = u_(V - np.where(ce[:, None], hh(OJO, 1), hh(OJO, -1))); return p.mete('ojos', V, N, derecho(V, N, T), K, M, 'Head', 9999, 1, piso=.75, liviana=1.0, nivel=0)
def pestanas_de(p, largo=1.0, col=c3(.050, .036, .038)):
    """Las pestañas de arriba: una tirita que sale del canto y se curva. Va con el párpado."""
    hh, Rh, ke, _ = marco(p.c, p.kc); q = {**FORMA, **p.rasgos}; B = borde(q, True, 9); n = len(B); O = []
    for s, l in ((1, 'l'), (-1, 'r')):
        u = np.linspace(0, 1, n); lg = .0030 * largo * np.interp(u, [0, .3, .75, 1], [.25, .7, 1.25, 1.0]); d = u_(B * [1, .5, 1] + [0, .004, 0]); P = np.concatenate([[hh(OJO + b, s) for b in B], [hh(OJO + b + e * g_ + n3(.25 * g_ * (2 * w - .6), .35 * g_, 0), s) for b, e, g_, w in zip(B, d, lg, u)]]); T = np.array([z for i in range(n - 1) for z in ((i, i + 1, n + i + 1), (i, n + i + 1, n + i))], np.int32); N = np.tile(Rh @ u_(n3(0, .5, 1)), (len(P), 1)); from gente import derecho; p.mete(f'pestanas_{l}', P, N, derecho(P, N, T), col, (.7, 0, 0, 0), f'parpado_{l}', 9999, 1, piso=.9, liviana=1.0, nivel=0)
def cejas(p, col, g=1.0, alza=0.0, ceno=0.0, largo=1.0, n=17, claro=None, arco=1.0, dado=11, sale=.0014, cae=0.0, densa=.8):
    """Pelo por pelo: mechoncitos chatos que siguen la ceja. `ceno`: lo de adentro baja; `largo`: las de viejo salen como aleros."""
    hh, Rh, ke, _ = marco(p.c, p.kc); c = p.masa(); rostro(c, p.kc, p.rasgos, False); cb = campo_de(c); X, Y, A = linea_ceja(g, alza, ceno, arco, cae); r = np.random.default_rng(dado); no = lambda P: u_(np.stack([cb(P + 2e-3 * z)[0] - cb(P - 2e-3 * z)[0] for z in np.eye(3)], 1)); en = lambda x, y, s, o: pega(np.array([hh((a, b, .092 - 9 * a * a), s) for a, b in zip(x, y)]), cb, o * ke, 24); V, T, K, m = [], [], [], 0; col = np.asarray(col, float); claro = col * 1.7 + .02 if claro is None else np.asarray(claro, float)
    for s in (1, -1):
        for fila in range(2):
            for i in range(n):
                x = np.interp((i + .5 * fila) / n, [0, 1], [.0072, .0540]) + r.normal(0, .0006); w = np.interp(x, X, A); y = np.interp(x, X, Y) + (-.45 if fila == 0 else .30) * w + r.normal(0, .12 * w); l = r.uniform(.0062, .0092) * largo; a = np.interp(x, [.006, .016, .035, .055], [1.15, .62, .16, -.45]) + r.normal(0, .12); q = en([x, x + math.cos(a) * l * .55, x + math.cos(a) * l], [y, y + math.sin(a) * l * .55, y + math.sin(a) * l * .92], s, sale * .4); nn = no(q); q = q + nn * (n3(.2, 1.0, 1.0 + 1.6 * (largo - 1)) * sale)[:, None] * ke; d = u_(q[2] - q[0]); la = u_(np.cross(nn[1], d)) * w * .30 * ke; V.append(np.array([q[0] - la * .8, q[0] + la * .8, q[1] - la, q[1] + la, q[2]])); T += [(m, m + 1, m + 3), (m, m + 3, m + 2), (m + 2, m + 3, m + 4)]; m += 5; K += [mez(col, claro, np.float64(.65 * r.random() ** 1.5))] * 5
    from gente import derecho
    V = np.concatenate(V); N = no(V); return p.mete('cejas', V, N, derecho(V, N, np.array(T, np.int32)), np.array(K), (.7, 0, .05, 0), 'Head', 9999, 1, piso=.8, liviana=1.0, nivel=0)

def vive(m, habla=None, cada=3.1, dado=1, duerme=0.0, abre=11.0, sonrie=0.0):
    """Parpadea (cada tantos segundos, nunca parejo) y, si habla, mueve la quijada a golpes de sílaba: `habla` es cuánto habla en cada cuadro (0 a 1) o True. En un bucle cierra justo."""
    t, D = m.t, m.D; r = np.random.default_rng(dado * 7 + m.n); b = np.zeros(m.n); x = .5 + r.random() * .8
    while x < D - .25:
        b = np.maximum(b, onda(t, (x - .075, 0), (x, 1), (x + .035, 1), (x + .15, 0))); r.random() < .16 and (b := np.maximum(b, onda(t, (x + .20, 0), (x + .26, 1), (x + .40, 0)))); x += cada * r.uniform(.55, 1.45)
    m.parpadea = b; [m.tuerce(f'parpado_{l}', X_, 37 * np.clip(b + duerme * (1 - b), 0, 1)) for l in 'lr']
    if habla is not None:
        w = np.ones(m.n) if habla is True else np.broadcast_to(np.asarray(habla, float), (m.n,)); T0 = 0.0; s = np.zeros(m.n); fin = D - .12
        while T0 < fin:
            l = r.uniform(.13, .24); a = r.uniform(.35, 1.0); r.random() < .16 and (l := l + r.uniform(.18, .42)) and (a := 0.0); s = np.maximum(s, a * onda(t, (T0, 0), (T0 + l * .45, 1), (T0 + l, .12), (T0 + l + .05, 0))); T0 += l
        m.boca = s * w; m.tuerce('quijada', X_, abre * m.boca)
    return m
