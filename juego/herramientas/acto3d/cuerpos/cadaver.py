"""Los muertos que ya estaban en el Páramo cuando uno llegó. No son enemigos: son adornos con cuatro posturas (un clip de dos cuadros cada una). El juego no les simula nada: la pollera de la pastora ya viene caída en cada una.
Cuatro muertos con el mismo esqueleto: el leñador (chaleco de borrego, el vientre abierto, un pie descalzo), la pastora (delantal claro, los ojos que le sacaron los cuervos y en el puño un trozo de hábito gris),
el soldado (cota de malla, tabardo partido en negro y hueso, el casco caído a un lado) y el bebido (piel pegada al hueso, el pelo sin color, media camisa y las calzas deshechas, la boca abierta, ni una gota de sangre).

    $PY cadaver.py carne [paso] [prefijos] | tela | caidas | armar | exportar | retrato [variante] [postura] [rumbo] [salida]

Grupos: 1 el leñador, 2 la pastora, 3 el soldado, 4 el bebido, 5 las flechas, 6 la soga al cuello, 7 el casco caído."""
import sys, math, numpy as np
import comun_cuerpos as C, zombi as zb, bandido as bd, penitente as pe, colgado as cg
from comun_cuerpos import cu, f, UNE, QUITA, u_, qmat, qmul, qinv, qrot, qeje, sm, mez, rn, Masa, ondas, campo_de, cae, tira, junta, camino, mirar, crudo, manto, junta_piezas
D = f'{C.TMP}/cadaver'; C.os.makedirs(D, exist_ok=True)
ESC = 0.96; KM = 1.26; KC = zb.KC                                                                      # talla, tamaño de las manos y de la cabeza
SALE = C.os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/cadaver.c3d'
c3 = lambda *a: np.array(a, float)

# ---------------------------------------------------------------- el reposo en que se esculpe: de pie y flojo, los brazos algo abiertos. Las cuatro posturas salen de acá
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a); A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    for b, x in (('spine_02', 2), ('neck_01', 4), ('Head', -5)): q = g(b, cu.X_, x)
    for s, k in (('l', 1), ('r', -1)):
        q = A(f'upperarm_{s}', (.60 * k, -.80, .02)); q = A(f'lowerarm_{s}', (.50 * k, -.82, .26)); q = A(f'hand_{s}', (.46 * k, -.86, .20)); q = A(f'thigh_{s}', (.125 * k, -.991, .035)); q = A(f'calf_{s}', (.105 * k, -.990, -.085)); q = A(f'foot_{s}', (.150 * k, -.760, .630))
    e.q = q; return e, base
NUD = 'ij'                                                                                             # los huesos del pelo, sin número al final: el juego no los simula
def huesos_completos():
    e, base = esqueleto()
    c = C.Carne(e.copia(), base, ESC)
    for a, P in zip('lra', pelo_ejes(c)):
        e.cadena('tela_p' + a, 'Head', P)
        for j in range(2): i = e.i.pop(f'tela_p{a}_{j + 1}'); e.n[i] = f'tela_p{a}_{NUD[j]}'; e.i[e.n[i]] = i
    T, Q = e.mundo(); o = T[e.i['spine_03']]; e.agrega('arma_palo', 'spine_03', o, None); e.agrega('arma_casco', 'arma_palo', o + [0, LEJOS, 0], None)
    o = T[e.i['pelvis']]
    for k in POSTURAS: e.agrega(f'arma_f{k}_palo', 'pelvis', o, None); e.agrega(f'arma_f{k}_tela', f'arma_f{k}_palo', o + [0, HONDO, 0], None)
    return e
# la pollera de la pastora: una por postura, ya vencida sobre las piernas y el piso (con los pesos de las piernas quedaba inflada, como una pantalla de lámpara). Cada una va colgada de un palo que en su postura
# apunta al cielo y la deja en su sitio, y en las otras apunta al suelo y la entierra: así no hay que decirle nada al juego
POSTURAS = {'t': 'tendido', 'b': 'boca_abajo', 'd': 'de_lado', 's': 'sentado'}; HONDO = 1.6
LEJOS = .66                                                                                            # a cuánto del pecho queda el casco

# ---------------------------------------------------------------- las caras
def rostro(c, boca=1.0, cuervos=False, ella=False, ancho=1.0, parpado=.0062):
    """Una cara de muerto fresco: carne en los cachetes, los párpados a medio caer y la mandíbula floja. boca: cuánto se abre."""
    h, R = zb.marco_cabeza(c); e = KC * c.e * (.95 if ella else 1); H = lambda p, r, s=1, **k: c.huevo(h(p, s), np.array(r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.array(r) * e, **k); b = .012 * boca
    H((0, .028, -.014), (.0740 * ancho, .0880, .0960), k=.03); H((0, .040, .036), (.0605 * ancho, .0530, .0480), k=.045); H((0, .018, -.064), (.0560, .0560, .0400), k=.04); H((0, -.036, .020), (.0560 * ancho, .0520, .0600), k=.04)
    for s in (1, -1):
        T(((.0060, .0115, .0835), (.0215, .0165, .0850), (.0405, .0180, .0750), (.0590, .0100, .0475)), (.0082, .0096, .0090, .0060) if not ella else (.0062, .0074, .0070, .0050), s, k=.026)              # el arco de la ceja
        T(((.0250, -.0245, .0745), (.0460, -.0215, .0665), (.0660, -.0115, .0365), (.0755, -.0030, -.0040)), (.0115, .0140, .0110, .0070), s, k=.028); H((.0410 * ancho, -.0480, .0520), (.0235, .0290, .0260), s, k=.034); H((.0520 * ancho, -.0500, .0270), (.0210, .0380, .0330), s, k=.036)
        H((.0325, -.0030, .0890), (.0210, .0150, .0215), s, k=.012, op=QUITA, tag=9)
        if cuervos: H((.0325, -.0040, .0740), (.0175, .0150, .0230), s, k=.004, op=QUITA, tag=4, ru=(.0030, 120, 5 + s))
        else: H((.0325, -.0040, .0655), (.0150, .0150, .0150), s, k=.0, tag=3); T(((.0160, .0030, .0795), (.0325, .0075, .0812), (.0485, .0015, .0735)), (.0035, parpado, .0035), s, k=.005, tag=2); T(((.0165, -.0085, .0790), (.0325, -.0130, .0798), (.0475, -.0090, .0725)), (.0030, .0040, .0030), s, k=.006, tag=2)
        H((.0790 * ancho, -.0060, -.0160), (.0068, .0270, .0160), s, k=.010); H((.0862 * ancho, -.0035, -.0120), (.0060, .0160, .0092), s, k=.005, op=QUITA, tag=9)
        H((.0850, .0330, .0300), (.0150, .0310, .0340), s, k=.034, op=QUITA)
        T(((.0620 * ancho, -.0180, -.0030), (.0600 * ancho, -.0580, .0030), (.0450 * ancho, -.0860 - b * .6, .0340), (.0180, -.0965 - b, .0620)), (.0135, .0165, .0165, .0160) if not ella else (.0125, .0140, .0140, .0140), s, k=.030)                                    # la quijada
        H((.0098, -.0345, .0955), (.0060, .0062, .0088), s, k=.008); H((.0062, -.0398, .0985), (.0032, .0030, .0052), s, k=.002, op=QUITA, tag=4)
    T(((0, .0125, .0815), (0, -.0105, .0945), (0, -.0285, .1050)), (.0076, .0080, .0102) if not ella else (.0062, .0062, .0080), k=.013); H((0, -.0980 - b, .0660), (.0240, .0180, .0190), k=.025)
    H((0, -.0600, .0560), (.0370, .0240, .0360), k=.024); H((0, -.0640 - b * .5, .0830), (.0215, .0055 + b * .95, .0260), k=.004, op=QUITA, tag=4)
    T(((-.0270, -.0600 - b * .3, .0760), (-.0130, -.0520, .0880), (0, -.0535, .0905), (.0130, -.0520, .0880), (.0270, -.0600 - b * .3, .0760)), (.0036, .0052, .0050, .0052, .0036), k=.006, tag=1); T(((-.0260, -.0625 - b * .4, .0755), (-.0110, -.0720 - b * 1.3, .0840), (.0110, -.0720 - b * 1.3, .0840), (.0260, -.0625 - b * .4, .0755)), (.0036, .0058, .0058, .0036), k=.006, tag=1)
    T([(math.sin(a) * .0230, -.0570 - b * .05, .0520 + math.cos(a) * .0310) for a in np.radians(np.linspace(-58, 58, 7))], .0042, k=.002, tag=6); T([(math.sin(a) * .0210, -.0690 - b * 1.05, .0500 + math.cos(a) * .0295) for a in np.radians(np.linspace(-50, 50, 6))], .0038, k=.002, tag=6); H((.003, -.0690 - b * .7, .0620), (.0135, .0060, .0200), k=.004, tag=7)
    c.cap(h((0, -.045, -.030)), c.w('neck_01', (0, 1.560, -.020)), .052 * e, .056 * c.e, k=.04); c.cap(c.w('neck_01', (0, 1.570, -.018)), c.w('spine_03', (0, 1.450, -.030)), .055 * c.e, .072 * c.e, k=.05); return h, R
def barba(c):
    """La barba y el pelo del leñador: gajos cortos, apelmazados."""
    h, R = zb.marco_cabeza(c); k = C.Carne(c.esq, c.base, ESC); e = KC * ESC; r = np.random.default_rng(3); H = lambda p, q, s=1, **z: k.huevo(h(p, s), np.array(q) * e, R, **z); T = lambda P, q, **z: k.tubo([h(p) for p in P], np.array(q) * e, **z)
    for a in np.radians(np.linspace(-82, 82, 17)): x, z = math.sin(a) * .062, -.004 + math.cos(a) * .070; l = .040 + .030 * math.cos(a) ** 2 + .012 * r.random(); y0 = -.052 - .040 * math.cos(a) ** 1.5; T(((x * .98, y0 + .020, z * .96), (x * 1.05, y0 - .010, z * 1.05 + .002), (x * .86 + r.normal(0, .004), y0 - l, z * 1.02 + .006)), (.0135, .0155, .0040), k=.007)
    for s in (1, -1): T(((.004 * s, -.0450, .0955), (.020 * s, -.0500, .0900), (.036 * s, -.0690, .0720)), (.0060, .0085, .0055), k=.006)
    H((0, .038, -.022), (.0800, .0905, .1010), k=.012, ru=(.0035, 42, 4))
    for a in np.radians(np.linspace(68, 292, 16)): x, z = math.sin(a) * .074, -.020 + math.cos(a) * .088; T(((x * .96, .030, z), (x * 1.06, -.018, z * 1.05), (x * 1.02 + r.normal(0, .006), -.050 - .022 * r.random(), z * 1.05)), (.0160, .0140, .0040), k=.008)
    for i in range(6): x = -.050 + .020 * i; T(((x, .094 - 3.2 * x * x, .030), (x * 1.1 + .006, .076 - 3.0 * x * x, .064), (x * 1.1 + .012, .052 - 3.0 * x * x + .010 * r.random(), .076)), (.0130, .0110, .0035), k=.007)
    H((0, -.0640, .0980), (.0185, .0120, .0300), k=.004, op=QUITA); H((0, -.006, .110), (.060, .040, .036), k=.006, op=QUITA); return k
def pelo_ejes(c):
    """Por dónde van las tres mechas grandes de la pastora: izquierda, derecha y atrás."""
    h, R = zb.marco_cabeza(c); L = []
    for a, d in ((h((.072, .000, -.020)), (.20, -1, -.10)), (h((-.072, .000, -.020)), (-.20, -1, -.10)), (h((0, .000, -.088)), (0, -1, -.28))): L.append(np.array([a, a + u_(d) * .20, a + u_(d) * .42]))
    return L
def pelo_suelto(c):
    """El pelo de la pastora: raya al medio, gajos largos en tres mechones que cada postura riega por el piso."""
    h, R = zb.marco_cabeza(c); k = C.Carne(c.esq, c.base, ESC); e = KC * ESC; r = np.random.default_rng(11); k.huevo(h((0, .034, -.015)), np.array((.0795, .0905, .0990)) * e, R, k=.012, ru=(.0030, 46, 8))
    for a0, a1, n, eje in ((40, 118, 10, 0), (242, 320, 10, 1), (118, 242, 13, 2)):
        P = pelo_ejes(c)[eje]
        for i in range(n):
            a = math.radians(a0 + (a1 - a0) * (i + .5) / n + r.normal(0, 2)); p0 = h((math.sin(a) * .040, .088 - .008 * r.random(), -.014 + math.cos(a) * .050)); p1 = h((math.sin(a) * .080, .020, -.016 + math.cos(a) * .100)); ab = (i + .5) / n - .5; la = u_(p1 - P[0]) if eje < 2 else R[:, 0]; q2 = P[1] + la * .070 * ab * (1 if eje == 2 else .8) + r.normal(0, .008, 3); q3 = P[2] + la * .110 * ab + r.normal(0, .014, 3); u = .72 + .34 * r.random(); L = C.curva([p0, p1, q2, q2 + (q3 - q2) * u], 9); L = L + np.stack([rn(L, 14, 70 + j) for j in range(3)], 1) * .009 * np.linspace(0, 1, 9)[:, None]; k.tubo(L, np.array([.0150, .0165, .0165, .0155, .0145, .0130, .0110, .0085, .0035]) * (.88 + .24 * r.random()), k=.006)
    k.huevo(h((0, -.034, .090)), np.array((.0570, .0860, .0560)) * e, R, k=.006, op=QUITA); return k

# ---------------------------------------------------------------- los cuerpos y la ropa pegada
FLOJA = ((9, 16, 28, 20), (3, 20, 32, 22), (-4, 26, 34, 24), (-10, 32, 36, 26), (0, 0, 0)); PULGAR_F = ((26, 20), (10, 28), (-14, 30)); ABIERTA = ((12, 6, 14, 10), (4, 8, 18, 12), (-5, 12, 22, 14), (-13, 18, 26, 18), (0, 0, 0))
def talle(c, r=1.0, y0=.985, z=0.0):
    """El tronco vestido, de la cintura al cuello."""
    w, e = c.w, c.e; F = lambda b: (c.giro_w(b) @ np.array([0, 0, 1.0]), 1.38)
    for (b0, ya, r0), (b1, yb, r1), z_ in ((('pelvis', y0, .152), ('spine_01', 1.085, .138), -.012), (('spine_01', 1.085, .138), ('spine_03', 1.335, .166), -.012), (('spine_03', 1.335, .166), ('spine_03', 1.450, .140), -.022)): c.cap(w(b0, (0, ya, z_ + z)), w(b1, (0, yb, z_ + z)), r0 * e * r, r1 * e * r, k=.040, chata=F(b0))
    for s in (1, -1): c.huevo(w('clavicle', (.138, 1.450, -.030), s), np.array([.072, .056, .066]) * e * r, c.giro_w('clavicle', s), k=.045)
def ruedo_corto(c, r=1.0, y=.80):
    """El faldón de la camisa o de la cota: de la cintura a medio muslo."""
    w, e = c.w, c.e; F = (c.giro_w('pelvis') @ np.array([0, 0, 1.0]), 1.34); c.cap(w('pelvis', (0, .985, -.012)), w('pelvis', (0, y, -.012)), .152 * e * r, .186 * e * r, k=.040, chata=F)                      # (el ruedo se corta después, con su borde roto)
    for s in (1, -1): c.cap(c.m('thigh', (.012, .02, 0), s), c.m('thigh', (.012, (.95 - y) / .43, 0), s), .100 * e * r, .108 * e * r, k=.05)
def mangas(c, r=1.0, hasta=.90, vuelta=False):
    m, e = c.m, c.e
    for s in (1, -1):
        c.huevo(m('upperarm', (.002, .05, 0), s), np.array([.066, .080, .066]) * e * r, c.giro_m('upperarm', s), k=.03); c.cap(m('upperarm', (0, .06, 0), s), m('upperarm', (0, 1, 0), s), .0600 * e * r, .0530 * e * r, k=.03); f_ = hasta if not vuelta else .18; c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, f_, 0), s), .0530 * e * r, (.0480 if not vuelta else .0540) * e * r, k=.02)
        if vuelta: [c.tubo([m('lowerarm', (.0540 * math.cos(t), y + .03 * math.sin(t + s), .0540 * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 13)], .0130 * e, k=.010) for y in (.09, .17)]
        c.cap(m('lowerarm', (0, f_ - .03, 0), s), m('lowerarm', (0, f_ + .12, 0), s), .038 * e * r, .044 * e * r, k=.004, op=QUITA, tag=9)
def piernas_lenador(c):
    """Calzas de lana, las canillas envueltas en tiras, un zapato y el otro pie descalzo."""
    m, e = c.m, c.e; g = 1.0
    c.huevo(c.w('pelvis', (0, .905, -.012)), np.array([.128, .080, .098]) * e, c.giro_w('pelvis'), k=.05)
    for s in (1, -1):
        R, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(m('thigh', (.018, .02, -.004), s), np.array([.074, .092, .080]) * e, R, k=.05); c.cap(m('thigh', (.004, .04, 0), s), m('thigh', (0, 1, .002), s), .0780 * e, .0550 * e, k=.04); c.huevo(m('thigh', (.008, .36, .012), s), np.array([.068, .16, .064]) * e, R, k=.05); c.huevo(m('calf', (0, .02, .008), s), np.array([.0580, .0620, .0590]) * e, A, k=.04)
        fin = .92 if s > 0 else .70; c.cap(m('calf', (0, .08, -.004), s), m('calf', (0, fin, -.004), s), .0540 * e, (.0400 if s > 0 else .0430) * e, k=.02, tag=1); c.huevo(m('calf', (.002, .34, -.018), s), np.array([.0500, .090, .0480]) * e, A, k=.03, tag=1)
        for i in range(7 if s > 0 else 5): y = .17 + .112 * i; rr = np.interp(y, [.1, .35, .9], [.0570, .0585, .0425]) * e; c.tubo([m('calf', (rr * math.cos(t), y + .055 * math.sin(t * .5 + (i % 2) * math.pi) - .02, -.006 + rr * math.sin(t)), s) for t in np.linspace(0, 2 * math.pi, 13)], .0105 * e, k=.006, tag=1)
    B = c.giro_w('foot', 1); W = lambda x, y, z: c.w('foot', (.089 + x, y, z), 1); Bo = lambda x, y, z: c.w('ball', (.089 + x, y, z), 1)
    c.huevo(W(0, .046, -.060), np.array([.0350, .0420, .0400]) * e, B, k=.02, tag=2); c.cap(W(0, .080, -.036), W(.003, .046, .056), .0390 * e, .0310 * e, k=.03, tag=2); c.cap(W(.002, .040, .036), Bo(.006, .032, .108), .0360 * e, .0300 * e, k=.02, tag=2); c.huevo(Bo(.006, .030, .124), np.array([.0350, .0250, .0400]) * e, B, k=.02, tag=2); c.cap(W(0, .010, -.062), Bo(.006, .010, .126), .0340 * e, .0370 * e, k=.004, tag=6, chata=(B @ np.array([0, 1.0, 0]), 3.0))
def carne_seca(c):
    """El bebido: nada más que piel y hueso. Un punto del juego son 2,3 cm, así que van pocas costillas y gordas, las vértebras como nudos y las coyunturas más anchas que el hueso: con las medidas de verdad, de lejos quedaba un maniquí liso."""
    w, m, e = c.w, c.m, c.e; Rp, R1, R2, R3 = (c.giro_w(b) for b in ('pelvis', 'spine_01', 'spine_02', 'spine_03'))
    c.huevo(w('pelvis', (0, .960, -.022)), np.array([.104, .072, .066]) * e, Rp, k=.03); c.cap(w('spine_01', (0, 1.00, -.042)), w('spine_02', (0, 1.235, -.044)), .064 * e, .074 * e, k=.04); c.huevo(w('spine_01', (0, 1.090, -.038)), np.array([.082, .120, .048]) * e, R1, k=.04)
    c.huevo(w('spine_03', (0, 1.345, -.024)), np.array([.111, .166, .078]) * e, R3, k=.04); c.huevo(w('spine_02', (0, 1.135, .086)), np.array([.100, .090, .064]) * e, R2, k=.03, op=QUITA)
    for s in (1, -1):
        G = c.giro_w('clavicle', s); c.tubo([w('pelvis', q, s) for q in ((.046, .978, .066), (.094, 1.016, .056), (.124, 1.040, .000), (.106, 1.034, -.060), (.048, 1.002, -.092))], np.array([.013, .019, .022, .019, .014]) * e, k=.036, tag=2); c.huevo(w('pelvis', (.066, .905, -.060), s), np.array([.054, .070, .044]) * e, Rp, k=.03)
        for i in range(5): c.tubo([w('spine_03', q, s) for q in C.costilla(i, 5, 1.0, -.001)], np.interp(np.linspace(0, 1, 11), [0, .30, .55, 1], [.0125, .0155, .0170, .0145]) * e, k=.007, tag=1)
        c.tubo([w('clavicle', q, s) for q in ((.016, 1.470, .064), (.070, 1.490, .064), (.125, 1.494, .030), (.180, 1.484, -.040))], np.array([.0165, .0145, .0145, .0170]) * e, k=.014, tag=2); c.huevo(w('clavicle', (.186, 1.478, -.052), s), np.array([.036, .029, .035]) * e, G, k=.016, tag=2)
        c.tubo([w('clavicle', q, s) for q in ((.044, 1.432, -.138), (.110, 1.462, -.156), (.178, 1.484, -.096))], np.array([.0170, .0195, .0175]) * e, k=.014, tag=2); c.tubo([w('clavicle', q, s) for q in ((.046, 1.436, -.140), (.050, 1.356, -.158), (.074, 1.282, -.150), (.126, 1.346, -.126), (.164, 1.425, -.088))], np.array([.0150, .0170, .0190, .0150, .0150]) * e, k=.014, tag=2); c.huevo(w('clavicle', (.092, 1.385, -.118), s), np.array([.050, .066, .016]) * e, G, k=.012)
        c.cap(w('spine_03', (.020, 1.545, -.050), s), w('clavicle', (.150, 1.480, -.070), s), .024 * e, .020 * e, k=.03); c.cap(w('spine_03', (.095, 1.300, -.080), s), w('clavicle', (.170, 1.420, -.080), s), .017 * e, .020 * e, k=.02); c.cap(w('spine_03', (.085, 1.400, .040), s), w('clavicle', (.175, 1.440, -.030), s), .018 * e, .020 * e, k=.02)
        # brazos y piernas: el hueso y sus tendones, con el surco entre uno y otro
        U, F_, H, K = ((lambda x, y, z, b=b: m(b, (x, y, z), s)) for b in ('upperarm', 'lowerarm', 'thigh', 'calf')); GU, GF, GH, GK = (c.giro_m(b, s) for b in ('upperarm', 'lowerarm', 'thigh', 'calf')); C.pie_desnudo(c, s, 1.02)
        c.huevo(U(.002, .01, 0), np.array([.0360, .0420, .0370]) * e, GU, k=.018); c.cap(U(0, 0, 0), U(0, 1, 0), .0200 * e, .0200 * e, k=.014)
        for x, z, r in ((.0150, .0125, .0130), (-.0130, .0150, .0140), (.0010, -.0200, .0140)): c.tubo([U(x * .6, .05, z * .6), U(x * 1.15, .45, z * 1.15), U(x * .7, .94, z * .7)], np.array([1.0, 1.15, .75]) * r * e, k=.007)
        c.huevo(F_(0, -.01, -.005), np.array([.0345, .0350, .0305]) * e, GF, k=.016, tag=2); c.cap(F_(.0155, 0, -.002), F_(.0115, .97, .009), .0140 * e, .0115 * e, k=.007); c.cap(F_(-.0155, 0, -.006), F_(-.0105, .97, -.008), .0140 * e, .0115 * e, k=.007); c.huevo(F_(.002, .24, .003), np.array([.0220, .070, .0200]) * e, GF, k=.014); c.huevo(F_(0, .965, 0), np.array([.0230, .0210, .0200]) * e, GF, k=.012, tag=2)
        c.huevo(H(.016, .01, 0), np.array([.0470, .0560, .0500]) * e, GH, k=.03); c.cap(H(0, .02, 0), H(0, 1, 0), .0310 * e, .0290 * e, k=.02)
        for x, z, r in ((.0270, .0140, .0160), (-.0110, .0290, .0165), (-.0270, -.0060, .0150), (.0080, -.0290, .0165)): c.tubo([H(x * .8 + .006, .06, z * .8), H(x * 1.10, .45, z * 1.10), H(x * .85, .95, z * .85)], np.array([1.10, 1.05, .78]) * r * e, k=.008)
        c.huevo(K(0, -.005, .006), np.array([.0440, .0500, .0420]) * e, GK, k=.020, tag=2); c.huevo(K(0, -.02, .040), np.array([.0270, .0300, .0170]) * e, GK, k=.010, tag=2); c.cap(K(-.004, .06, .020), K(0, .95, .008), .0205 * e, .0170 * e, k=.010, tag=2); c.cap(K(.018, .06, -.008), K(.014, .95, -.005), .0170 * e, .0135 * e, k=.009); c.huevo(K(.001, .27, -.024), np.array([.0290, .085, .0240]) * e, GK, k=.018); c.cap(K(0, .48, -.028), K(0, .99, -.037), .0120 * e, .0095 * e, k=.010)
        for q in (1, -1): c.huevo(K(.028 * q, .985 + .015 * q, -.002), np.array([.0165, .0180, .0170]) * e, GK, k=.010, tag=2)
    c.tubo([w('spine_03', q) for q in ((0, 1.470, .062), (0, 1.400, .084), (0, 1.300, .094))], np.array([.0190, .0170, .0140]) * e, k=.012, tag=1); C.cuello_seco(c)
    for i in range(10): y = 1.000 + .0555 * i; b = 'pelvis' if y < 1.03 else 'spine_01' if y < 1.15 else 'spine_02' if y < 1.29 else 'spine_03'; z = np.interp(y, [1.0, 1.10, 1.20, 1.32, 1.42, 1.53], [-.104, -.100, -.108, -.126, -.132, -.100]); c.huevo(w(b, (0, y, z)), np.array([.0190, .0200, .0240]) * e, c.giro_w(b), k=.009, tag=2)
def calzon_roto(c):
    """Lo que le quedó de las calzas: le bailan en la cadera y se deshacen en las rodillas."""
    m, e = c.m, c.e; c.huevo(c.w('pelvis', (0, .940, -.014)), np.array([.140, .098, .108]) * e, c.giro_w('pelvis'), k=.04)
    for s in (1, -1): c.huevo(m('thigh', (.014, .02, -.004), s), np.array([.080, .092, .084]) * e, c.giro_m('thigh', s), k=.05); c.cap(m('thigh', (.004, .04, 0), s), m('thigh', (0, 1, .002), s), .0780 * e, .0690 * e, k=.03); c.cap(m('calf', (0, 0, .004), s), m('calf', (0, .66, -.006), s), .0670 * e, .0660 * e, k=.03)
def camisa_rota(c):
    """Media camisa: le queda el lado izquierdo, con su manga."""
    m, e = c.m, c.e; talle(c, 1.09, 1.02, -.010); c.huevo(m('upperarm', (.002, .05, 0), 1), np.array([.066, .080, .066]) * e, c.giro_m('upperarm', 1), k=.03); c.cap(m('upperarm', (0, .06, 0), 1), m('upperarm', (0, 1, 0), 1), .0550 * e, .0500 * e, k=.03); c.cap(m('lowerarm', (0, 0, 0), 1), m('lowerarm', (0, .44, 0), 1), .0500 * e, .0530 * e, k=.02)
def pelo_ralo(c):
    """El pelo del bebido, ralo y sin color: lo que le queda pegado al cráneo y unos gajos finos que cada postura riega."""
    h, R = zb.marco_cabeza(c); k = C.Carne(c.esq, c.base, ESC); e = KC * ESC; r = np.random.default_rng(23); E = pelo_ejes(c); k.huevo(h((0, .030, -.022)), np.array((.0790, .0860, .0970)) * e, R, k=.008, ru=(.0050, 52, 8))
    for a0, a1, n, eje in ((44, 118, 9, 0), (242, 316, 9, 1), (120, 240, 14, 2)):
        P = E[eje]
        for i in range(n):
            a = math.radians(a0 + (a1 - a0) * (i + .5) / n + r.normal(0, 3)); p0 = h((math.sin(a) * .050, .078 - .012 * r.random(), -.016 + math.cos(a) * .060)); p1 = h((math.sin(a) * .0805, .010, -.018 + math.cos(a) * .0985)); ab = (i + .5) / n - .5; la = u_(p1 - P[0]) if eje < 2 else R[:, 0]; q2 = P[1] + la * .090 * ab + r.normal(0, .009, 3); q3 = P[2] + la * .150 * ab + r.normal(0, .015, 3); u = .05 + .80 * r.random(); L = C.curva([p0, p1, q2, q2 + (q3 - q2) * u], 9); L = L + np.stack([rn(L, 16, 90 + j) for j in range(3)], 1) * .012 * np.linspace(0, 1, 9)[:, None]; k.tubo(L, np.array([.0070, .0105, .0118, .0115, .0108, .0098, .0084, .0066, .0035]) * (.85 + .35 * r.random()), k=.0060)
    k.huevo(h((0, -.034, .092)), np.array((.0600, .0900, .0560)) * e, R, k=.006, op=QUITA); return k
def almofar(c):
    """La capucha de malla: cierra la cara y cae sobre los hombros."""
    h, R = zb.marco_cabeza(c); e = KC * c.e; H = lambda p, r, **k: c.huevo(h(p), np.array(r) * e, R, **k); w = c.w; H((0, .028, -.008), (.0880, .0980, .1080), k=.03); H((0, -.078, .016), (.0740, .0480, .0720), k=.04); c.cap(h((0, -.040, -.010)), w('neck_01', (0, 1.560, -.020)), .0850 * e, .0880 * c.e, k=.05); c.cap(w('neck_01', (0, 1.560, -.020)), w('spine_03', (0, 1.440, -.030)), .0880 * c.e, .1650 * c.e, k=.06)
    for s in (1, -1): c.huevo(w('clavicle', (.140, 1.452, -.030), s), np.array([.092, .064, .086]) * c.e, c.giro_w('clavicle', s), k=.05)
    H((0, -.022, .108), (.0560, .0690, .0780), k=.008, op=QUITA, tag=9); H((0, .000, .012), (.0765, .0870, .0940), k=.006, op=QUITA, tag=9)

def carne(h=0.0044, solo=None):
    esq, base = esqueleto(); O = dict(np.load(f'{D}/carne.npz')) if solo else {}; N_ = lambda: C.Carne(esq, base, ESC); c = N_(); m, w = c.m, c.w
    def guarda(n, c, paso, tramos=None):
        if solo and not n.startswith(tuple(solo)): return
        V, N, T, tg = c.malla(paso)
        if tramos: V, N = C.pliega(V, N, T, tramos)
        O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'g{n}': tg})
    tronco = [(w('pelvis', (0, .93, -.01)), w('spine_03', (0, 1.42, -.02)), .20, .0080, .050, .8)]; brazo = lambda y=1.0: [(m('upperarm', (0, .05, 0), s), m('upperarm', (0, 1, 0), s), .070, .0080, .034, .9) for s in (1, -1)] + [(m('lowerarm', (0, -.05, 0), s), m('lowerarm', (0, y, 0), s), .062, .0070, .030, .8) for s in (1, -1)]; pierna = [(m('thigh', (0, .10, 0), s), m('thigh', (0, .98, 0), s), .085, .0060, .050, 1.0) for s in (1, -1)]
    manos = lambda c, D_, s, **k: C.mano(c, s, D_, KM, .55, una=.004, gordo=1.08, pulgar=PULGAR_F, **k)
    # el leñador
    c = N_(); rostro(c, 1.1, ancho=1.06); guarda('l_cab', c, h * .62); guarda('l_pel', barba(N_()), h * .8); c = N_(); talle(c); ruedo_corto(c, 1.0, .800); mangas(c, 1.0, vuelta=True); guarda('l_cam', c, h, tronco + brazo(.3)); c = N_(); piernas_lenador(c); guarda('l_pie', c, h, pierna)
    c = N_(); [C.brazo_seco(c, s, 1.62, 1.66) for s in (1, -1)]; manos(c, ABIERTA, 1); manos(c, FLOJA, -1); C.pierna_seca(c, -1, 1.45); C.pie_desnudo(c, -1, 1.20); guarda('l_piel', c, h * .8)
    # la pastora
    c = N_(); rostro(c, 1.4, True, True, .97); guarda('p_cab', c, h * .62); guarda('p_pel', pelo_suelto(N_()), h * .85); c = N_(); talle(c, .93); mangas(c, .90, .62); [c.huevo(w('spine_03', (.066, 1.330, .092), s), np.array([.066, .064, .050]) * ESC, c.giro_w('spine_03'), k=.04) for s in (1, -1)]; guarda('p_tal', c, h, tronco + brazo(.7))
    c = N_(); [C.brazo_seco(c, s, 1.36, 1.38) for s in (1, -1)]; manos(c, FLOJA, 1); manos(c, bd.PUNO, -1); [C.pierna_seca(c, s, 1.38) for s in (1, -1)]; [C.pie_desnudo(c, s, 1.12) for s in (1, -1)]; guarda('p_piel', c, h * .8)
    # el soldado
    c = N_(); rostro(c, .8, ancho=1.0, parpado=.0085); guarda('s_cab', c, h * .62); c = N_(); almofar(c); guarda('s_alm', c, h * .85); c = N_(); talle(c, 1.05); ruedo_corto(c, 1.05, .700); mangas(c, 1.06, .56); guarda('s_cot', c, h, tronco + brazo(.6)); c = N_(); talle(c, 1.115); guarda('s_tab', c, h, tronco)
    c = N_(); bd.piernas(c); guarda('s_pie', c, h, pierna); c = N_(); mangas(c, .84, .90); manos(c, FLOJA, 1, tag=5); manos(c, ABIERTA, -1, tag=5); [c.cap(m('lowerarm', (0, .80, 0), s), m('lowerarm', (0, .99, 0), s), .0450 * ESC, .0400 * ESC, k=.01, tag=5) for s in (1, -1)]; guarda('s_man', c, h * .85, brazo(.8))
    # el bebido
    c = N_(); hb, _ = zb.cabeza(c); c.huevo(hb((.006, -.088, .026)), np.array((.0300, .0380, .0320)) * KC * ESC, zb.marco_cabeza(c)[1], k=.003, tag=4); guarda('b_cab', c, h * .62); guarda('b_pel', pelo_ralo(N_()), h * .85); c = N_(); calzon_roto(c); guarda('b_cal', c, h, pierna + [(m('calf', (0, .05, 0), s), m('calf', (0, .60, 0), s), .075, .0060, .045, .9) for s in (1, -1)]); c = N_(); camisa_rota(c); guarda('b_cam', c, h, tronco + brazo(.4)); c = N_(); carne_seca(c); [C.mano(c, s, C.GARRA if s > 0 else ABIERTA, KM, 1.5, una=.010, gordo=.88) for s in (1, -1)]; guarda('b_cue', c, h * .85); np.savez(f'{D}/carne.npz', **O)

# ---------------------------------------------------------------- lo que cae: la pollera de la pastora y el faldón del tabardo
def tela(cuadros=54):
    esq, base = esqueleto(); q, sol, O = {}, {}, {}; n, m = 80, 44
    for nom, y0, y1, ab, r in (('pastora', 1.035, .125, .040, .93), ('soldado', 1.010, .520, .012, 1.115)):
        c = C.Carne(esq, base, ESC)
        talle(c, r); ruedo_corto(c, r, .86 if nom == 'pastora' else .72); [C.pierna_seca(c, s, 1.45) for s in (1, -1)]; [C.pie_desnudo(c, s, 1.12) for s in (1, -1)]
        ct = campo_de(c); P0, d0, t = C.cerco(c, ct, 'pelvis', y0, n, off=.010); pv = c.w('pelvis', (0, .95, -.012)); pf = (c.T[esq.i['foot_l']] + c.T[esq.i['foot_r']]) / 2 + [0, .06, .02]; pf = pv + (pf - pv) * np.clip((.95 - y1) / .85, 0, 1); ys = np.linspace(P0[:, 1].min() - .015, c.w('pelvis', (0, y1, 0))[1], m); G, _, d = pe.funda(ct, np.array([pv[0], 0, pv[2]]), np.array([pf[0], 0, pf[2]]), n, ys, off=.014, abre=ab); w = np.linspace(0, 1, m)
        k = np.clip(w * 6, 0, 1)[None, :, None]; G = P0[:, None] * (1 - k) + G * k; pl = (.002 + .015 * sm(.05, .9, w))[None] * (1 + np.sin(t * 9 + 1.2 * np.sin(t * 2 + y1)))[:, None]; B = C.aparta((G + d[:, None] * pl[..., None]).reshape(-1, 3), ct, .012); tt, ww = (x.ravel() for x in np.meshgrid(t, w, indexing='ij')); V, N, T, _ = c.malla(.009, 14000)
        O[nom] = C.aparta(C.suelta({'f': dict(V=B, quads=C.caras(n, m, cerrada=True)[0], fijo=np.where(ww < .5 / (m - 1), 1.0, 0), masa=.55, doblez=1.2, tension=22, corte=8, dist=.007, aire=1.1)}, [(V, T)], cuadros, [((.4, .0, -.8), .8, .5)])['f'], ct, .008)
    np.savez(f'{D}/tela.npz', **O, t=tt, w=ww, n=(n, m))
def caidas(cuadros=90):
    """La pollera de la pastora en cada postura: arranca donde la dejan las piernas y se vence sobre el cuerpo y el piso (Blender, sin pantalla), con las medidas de la tela de pie."""
    import bpy, tela as tl
    esq = huesos_completos(); e0, base = esqueleto(); X = np.load(f'{D}/tela.npz'); n, m = X['n']; R, t, w = X['pastora'], X['t'], X['w']; W = pesos_falda(R, t, w * .86, esq, len(esq.n)); To, Qo = esq.mundo(); O = {}
    for nom, k in clips(esq, cu.esqueleto_ual()).items():
        q, r = k['q'][0], k['r'][0]; T1, Q1 = esq.mundo(q, r); V0 = sum(W[:, b, None] * (T1[b] + qrot(np.broadcast_to(Q1[b], (len(R), 4)), qrot(np.broadcast_to(qinv(Qo[b]), (len(R), 4)), R - To[b]))) for b in np.nonzero(W.any(0))[0])
        e2 = e0.copia(); e2.q = q[:len(e0.n)].copy(); e2.t[0] = e2.t[0] + r; c = C.Carne(e2, base, ESC); talle(c, .93); ruedo_corto(c, .90, .90); [C.pierna_seca(c, s, 1.45) for s in (1, -1)]; [C.pie_desnudo(c, s, 1.12) for s in (1, -1)]; ct = campo_de(c)
        G = V0.reshape(n, m, 3); G[..., 1] = np.maximum(G[..., 1], .006 + .012 * (G[..., 1] > np.roll(G, n // 2, 0)[..., 1])); V0 = C.aparta(G.reshape(-1, 3), ct, .013)
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.gravity = (0, 0, -9.81); sc.frame_start, sc.frame_end = 1, cuadros; V, N, T, _ = c.malla(.010, 12000); Vp = np.array([[x, y, z] for y in (-.4, 0) for x, z in ((-3, -3), (3, -3), (3, 3), (-3, 3))], float); Tp = np.array([[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 4, 5], [0, 5, 1], [1, 5, 6], [1, 6, 2], [2, 6, 7], [2, 7, 3], [3, 7, 4], [3, 4, 0]], np.int32)
        for i, (V_, T_, g_) in enumerate(((V, T, .006), (Vp, Tp, .003))): V_ = C.a_bl(V_); o = tl._obj(sc, f's{i}', V_, tl.afuera(V_, T_)); o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = g_; o.collision.thickness_inner = .08; o.collision.cloth_friction = 8
        o = tl._obj(sc, 'f', C.a_bl(V0), None, C.caras(n, m, cerrada=True)[0]); vg = o.vertex_groups.new(name='fijo'); [vg.add([int(i)], 1.0, 'REPLACE') for i in np.nonzero(w < .5 / (m - 1))[0]]; o.shape_key_add(name='base'); kr = o.shape_key_add(name='reposo'); kr.data.foreach_set('co', np.asarray(C.a_bl(R), np.float32).ravel()); kr.value = 0.0
        md = o.modifiers.new('t', 'CLOTH'); s = md.settings; s.quality = 8; s.mass = .40; s.air_damping = 1.6; s.tension_stiffness = s.compression_stiffness = 16; s.shear_stiffness = 5; s.bending_stiffness = .10; s.tension_damping = s.compression_damping = s.shear_damping = 6; s.bending_damping = .5; s.vertex_group_mass = 'fijo'; s.pin_stiffness = 1.0; s.rest_shape_key = kr
        cs = md.collision_settings; cs.use_collision = True; cs.distance_min = .006; cs.collision_quality = 4; cs.use_self_collision = True; cs.self_distance_min = .006; md.point_cache.frame_start, md.point_cache.frame_end = 1, cuadros
        for f_ in range(1, cuadros + 1): sc.frame_set(f_)
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', P); S = C.aparta(C.de_bl(P.reshape(-1, 3).astype(float)), ct, .007); S[:, 1] = np.maximum(S[:, 1], .003); O[nom] = S; d = np.linalg.norm(S - V0, axis=1); print(f'  {nom}: se movió {d.mean() * 100:.1f} cm de media y {d.max() * 100:.1f} el que más; alto medio {V0[:, 1].mean() * 100:.1f} a {S[:, 1].mean() * 100:.1f} cm', flush=True)
    np.savez(f'{D}/caidas.npz', **O)
def afinada(G): F = C.afina(np.concatenate([G[-3:], G, G[:4]], 0), 3)[9:9 + 3 * len(G) + 1].copy(); F[-1] = F[0]; return F.reshape(-1, 3)        # (la vuelta se cierra sola)
def suelda(V, T, *atr):
    """Une los puntos que caen en el mismo lugar (la vuelta de la tela se cierra ahí): si no, al bajarle los triángulos se abre una costura."""
    _, a, b = np.unique(np.round(V * 2e4).astype(np.int64), axis=0, return_index=True, return_inverse=True); T = b.reshape(-1)[T].reshape(-1, 3); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; return (V[a], T.astype(np.int32), *(q[a] for q in atr))
def faldas():
    """Las dos telas afinadas, con su borde roto. Da V, T, ángulo (0 adelante, crece hacia su izquierda) y cuánto baja (0 a 1)."""
    X = np.load(f'{D}/tela.npz'); n, m = X['n']; O = {}
    for nom, s0, fin, on, hi, cortes in (('pastora', 80, .985, .070, .030, ((2.3, .62, .10), (4.0, .52, .13), (5.3, .76, .08))), ('soldado', 90, .975, .110, .050, ((0.0, .30, .055), (math.pi / 2, .04, .10), (math.pi, .45, .05), (3 * math.pi / 2, .04, .10), (2 * math.pi, .30, .055), (.80, .62, .07), (3.8, .58, .09), (5.4, .70, .06)))):
        F = np.concatenate([X[nom], X['t'][:, None], X['w'][:, None]], 1).reshape(n, m, 5); F = np.concatenate([F, F[:1]], 0); F[-1, :, 3] = 2 * math.pi; F = C.afina(F, 3); a, b, _ = F.shape; T = C.caras(a, b)[1]; F = F.reshape(-1, 5); t, w = F[:, 3], F[:, 4]; g = fin - on * (.5 + .5 * ondas(t / 6.283, 5, s0)) - hi * np.abs(ondas(t / 6.283, 21, s0 + 1)) - .4 * hi * np.maximum(0, ondas(t / 6.283, 52, s0 + 2)) - w
        for c_, v0, an in cortes: g = np.minimum(g, (np.abs(t - c_ - .12 * ondas(w, 5, int(c_ * 10) + s0) * sm(v0, v0 + .3, w)) - an * np.clip((w - v0) / .30, -1, 1.3)) * .3)
        O[nom] = (F[:, :3], T, t, w, g)
    return O
def pesos_falda(V, t, d, esq, nb, rodilla=.50):
    """d: a cuántos metros de la cintura. La tela mojada se pega a las piernas: arriba va con la cadera, después cada lado con su muslo y su canilla, y el medio repartido entre las dos."""
    X = np.zeros((len(V), nb)); iz = sm(-.60, .60, np.sin(t)); p = 1 - sm(.02, .17, d); k = sm(rodilla - .11, rodilla + .11, d); X[:, esq.i['pelvis']] = p
    for s_, w_ in (('l', iz), ('r', 1 - iz)): X[:, esq.i[f'thigh_{s_}']] += (1 - p) * (1 - k) * w_; X[:, esq.i[f'calf_{s_}']] += (1 - p) * k * w_
    return X

# ---------------------------------------------------------------- la pintura
PIEL, PIEL_C, PIEL_H, LIVOR = c3(.500, .462, .405), c3(.600, .565, .500), c3(.330, .285, .262), c3(.330, .235, .270); SECA, SECA_C, SECA_H = c3(.360, .318, .255), c3(.545, .495, .408), c3(.112, .088, .070)
SANGRE, SANGRE_H, CARNE_, TRIPA = c3(.198, .050, .038), c3(.086, .027, .024), c3(.310, .072, .056), c3(.375, .205, .165); LINO, LINO_C, LINO_H = c3(.440, .405, .325), c3(.560, .525, .430), c3(.215, .188, .145)
BORREGO, BORREGO_C, BORREGO_H, CALZA, CALZA_C, CALZA_H = c3(.205, .150, .108), c3(.345, .270, .200), c3(.092, .066, .050), c3(.265, .240, .178), c3(.380, .350, .270), c3(.120, .105, .078); TIRA, TIRA_C, TIRA_H = c3(.385, .345, .260), c3(.500, .455, .350), c3(.185, .160, .118)
CUERO, CUERO_C, CUERO_H, PELO_L, PELO_LC, PELO_P, PELO_PC = c3(.240, .160, .105), c3(.400, .285, .190), c3(.105, .070, .048), c3(.140, .098, .072), c3(.290, .215, .155), c3(.225, .150, .085), c3(.415, .300, .170); ANIL, ANIL_C, ANIL_H, DELANTAL, DELANTAL_C, DELANTAL_H = c3(.180, .225, .285), c3(.285, .335, .395), c3(.080, .100, .135), c3(.490, .458, .380), c3(.600, .570, .480), c3(.255, .225, .175)
MALLA, MALLA_C, MALLA_H, OXIDO = c3(.300, .302, .312), c3(.500, .502, .510), c3(.110, .110, .118), c3(.310, .165, .095); NOCHE, NOCHE_C, NOCHE_H, HUESO_T, HUESO_TC, HUESO_TH = c3(.118, .122, .150), c3(.210, .215, .250), c3(.050, .050, .062), c3(.485, .445, .350), c3(.590, .550, .445), c3(.250, .215, .160); TRAPO, TRAPO_C, TRAPO_H, CARBON, CARBON_C, CARBON_H, CANO, CANA = c3(.140, .112, .092), c3(.250, .206, .168), c3(.055, .043, .036), c3(.142, .142, .154), c3(.272, .270, .282), c3(.055, .054, .061), c3(.185, .165, .150), c3(.500, .480, .445)
MADERA, HIERRO, HIERRO_C, PLUMA, SOGA, SOGA_C, SOGA_H, BARRO, BARRO_S = c3(.360, .265, .165), c3(.250, .252, .268), c3(.470, .475, .490), c3(.520, .490, .420), c3(.440, .360, .235), c3(.590, .500, .345), c3(.190, .145, .095), c3(.150, .112, .080), c3(.330, .270, .195); GRIS = c3(.300, .300, .305)
def sangra(K, V, o, r0, r1, s0, fuerza=1.0, estira=None):
    """Sangre seca: parda, casi negra donde se juntó y con el borde más oscuro que el medio, como queda de verdad. o: de dónde salió; r0, r1: hasta dónde llena y hasta dónde llega."""
    d = V - np.asarray(o, float); d = d * (np.ones(3) if estira is None else np.asarray(estira, float)); r = np.linalg.norm(d, axis=1) * (1 + .32 * rn(V, 9, s0, 3) + .14 * rn(V, 31, s0 + 1, 2)); b = sm(r1, r0, r); K = mez(K, SANGRE, b * .94 * fuerza); K = mez(K, SANGRE_H, sm(.10, .34, b) * sm(.80, .45, b) * .55 * fuerza); return mez(K, SANGRE_H, sm(r0 * .8, r0 * .2, r) * .7 * fuerza)
def ensucia(K, V, s0, k=.40, col=None): return mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, rn(V, 24, s0 + 1, 2))) if col is None else col, sm(.08, .55, rn(V, 7, s0, 3) + .30 * rn(V, 22, s0 + 2, 2)) * k)
def cuero_muerto(V, N, T, s0, it=5):
    """La piel de un muerto de ayer: cera, con manchas moradas donde apoyó y barro."""
    K, n1, n2, cv = manto(V, N, T, PIEL, PIEL_C, PIEL_H, s0, it, .45, .55); K = mez(K, LIVOR, sm(.05, .5, rn(V, 6, s0 + 3, 3)) * .38); return ensucia(K, V, s0 + 5, .32), np.stack([.52 + .08 * n2, 0 * n1, .16 + 0 * n1, 0 * n1], 1), n1, n2
def corta(Z, k, g, *atr): V, N, T, tg = (Z[q + k] for q in ('V', 'N', 'T', 'g')); v, t, n, e, *a = C.recorta(V, T, g(V, N) if callable(g) else g, N, tg, *atr); return v, u_(n), t, np.round(e[:, 0]).astype(int), *a

GRUPOS = {1: 'el leñador', 2: 'la pastora', 3: 'el soldado', 4: 'el bebido', 5: 'las flechas: dos en la espalda, una en el pecho y una en el muslo', 6: 'la soga al cuello', 7: 'el casco caído'}
VARIANTES = [dict(n='campesino', grupos=[1], peso=3), dict(n='campesina', grupos=[2], peso=3), dict(n='soldado', grupos=[3, 7], peso=3), dict(n='seco', grupos=[4], peso=0), dict(n='flechado', grupos=[3, 5, 6, 7], peso=0)]
def armar(cuaja=True):
    Z = np.load(f'{D}/carne.npz'); esq = huesos_completos(); nb = len(esq.n); post, base = esqueleto(); c = C.Carne(post, base, ESC); w, m = c.w, c.m; L = []; todos = np.arange(nb); J = lambda n: c.T[c.esq.i[n]]; NU = list(cu.NUCLEO); Rp, R3, R1 = c.giro_w('pelvis'), c.giro_w('spine_03'), c.giro_w('spine_01'); jit = np.random.default_rng(5)
    def vivo(que, r=1.0):                                                                              # un cuerpo entero para sacar los pesos: cada prenda sigue la carne que tiene debajo
        k = C.Carne(post, base, ESC)
        if que == 'seco': carne_seca(k); zb.cabeza(k)
        else: talle(k, r); ruedo_corto(k, r * .92, .88); [C.brazo_seco(k, s, 1.6, 1.6) for s in (1, -1)]; [C.pierna_seca(k, s, 1.45) for s in (1, -1)]; [C.pie_desnudo(k, s, 1.2, False) for s in (1, -1)]; rostro(k)
        [C.mano(k, s, FLOJA, KM, .55, una=0, pulgar=PULGAR_F) for s in (1, -1)]; return k
    kc = vivo('carne'); ext = np.stack([c.T.min(0) - .12, c.T.max(0) + .12]); pes = lambda V, k=kc: tuple(a[:len(V)] for a in C.pesos_carne(np.r_[V, ext], k, NU, h=.019)); mete = lambda n, V, N, T, K, M, IW, g, meta, cui=None, rig=1, **k: L.append(Masa(n, V, N, T, K, M, IW, 0, g, rig, meta, cui, **{**dict(color=.010), **k}))
    alt = lambda V, y, h_='pelvis': (V - w(h_, (0, y, 0))) @ c.giro_w(h_)[:, 1]; h, R = zb.marco_cabeza(c); loc = lambda V, e=1.0: (V - h((0, 0, 0))) @ R / (KC * ESC * e)
    def cara(k, g, s0, meta, tinte=None, cuervos=False):
        V, N, T, tg = (Z[q + k] for q in ('V', 'N', 'T', 'g')); p = loc(V); X_ = np.abs(p[:, 0]); K, M, n1, n2 = cuero_muerto(V, N, T, s0); ad = sm(.015, .05, p[:, 2]); cu_ = np.sqrt(((X_ - .0325) / .0290) ** 2 + ((p[:, 1] + .004) / .0230) ** 2) + .12 * n2; K = mez(K, LIVOR * .72, sm(1.45, .75, cu_) * ad * .85); K = mez(K, c3(.095, .055, .060), sm(.92, .60, cu_) * ad * .6); K = mez(K, PIEL_C, sm(.030, .0, X_) * sm(-.045, -.02, p[:, 1]) * sm(.03, .0, p[:, 1]) * ad * .5)
        K[tg == 1] = mez(LIVOR * .95, SANGRE, .45 + .5 * sm(-.2, .4, n2))[tg == 1]; K = mez(K, SANGRE, sm(1.25, .55, np.sqrt((X_ / .036) ** 2 + ((p[:, 1] + .074) / .026) ** 2) + .25 * n2) * ad * .7 * (tg != 6))
        K[tg == 4] = c3(.070, .028, .030); K[tg == 9] = K[tg == 9] * .55; e_ = tg == 3; K[e_] = c3(.60, .60, .52); M[e_] = (.18, 0, .1, 0); q_ = e_ & (np.hypot(X_ - .0325, p[:, 1] + .001) < .0058); K[q_] = c3(.33, .36, .35); K[tg == 6] = c3(.56, .50, .37); K[tg == 7] = c3(.28, .10, .12)
        if cuervos: K = sangra(K, V, h((.0325, -.004, .080)), .014, .036, s0 + 9, .95, (1, .62, 1)); K = sangra(K, V, h((-.0325, -.004, .080)), .014, .040, s0 + 10, .95, (1, .55, 1)); K[tg == 4] = c3(.060, .020, .022)
        return V, N, T, tg, K, M, p, n1, n2
    fr = lambda p: np.where((p[:, 2] > .01) & (p[:, 1] < .05) & (p[:, 1] > -.12), 1.7, .55)
    # ---- 1 el leñador
    vie = w('spine_01', (.012, 1.105, .118)); gar = w('neck_01', (.040, 1.545, .055))                    # el vientre abierto y la garganta mordida
    V, N, T, tg, K, M, p, n1, n2 = cara('l_cab', 1, 500, 520); K = sangra(K, V, gar, .045, .105, 505, .95); mete('l_cab', V, N, T, K, M, C.mejores(cabeza_pesos(V, c, esq, nb), todos), 1, 520, fr(p))
    V, N, T, tg = (Z[q + 'l_pel'] for q in ('V', 'N', 'T', 'g')); K = mez(PELO_L, PELO_LC, sm(-.1, .6, rn(V, (60, 9, 60), 511, 2)) * .8) * (.55 + .45 * sm(.30, .55, C.hondo(V, N, T, 4)))[:, None]; K = sangra(K, V, gar, .05, .12, 512, .8); mete('l_pel', V, N, T, K, (.72, 0, .1, 0), C.uno(len(V), esq.i['Head']), 1, 380, None, color=.006)
    rasga = lambda V: np.linalg.norm((V - vie) @ R1 / [1.06, .90, 1.3], axis=1) - .083 * (1 + .30 * rn(V, 16, 520, 2) + .16 * rn(V, 48, 521, 2)); V, N, T, tg = corta(Z, 'l_cam', lambda V, N: np.minimum(alt(V, .800) + .030 * rn(V, 9, 522, 2) + .012 * rn(V, 40, 523, 2), np.maximum(rasga(V), -((V - vie) @ R1[:, 2]) - .06))); K, n1, n2, cv = manto(V, N, T, LINO, LINO_C, LINO_H, 525, 7, .65, .55); K = ensucia(K, V, 526, .5); K = sangra(K, V, vie - R1[:, 1] * .02, .120, .235, 527); K = sangra(K, V, gar, .075, .150, 528, .9); K = mez(K, LINO_H * .8, sm(.02, .0, alt(V, .800)) * .6); K[tg == 9] = LINO_H * .5; mete('l_cam', V, N, T, K, (.86, 0, .10, 0), pes(V), 1, 760, borde=40.0)
    ch = C.Carne(post, base, ESC); talle(ch, 1.110); V, N, T, tg = ch.malla(.0046); q3 = (V - w('spine_03', (0, 1.30, -.02))) @ R3; ab_ = np.abs(q3[:, 0] + .012) - (.034 + .30 * np.maximum(0, w('spine_03', (0, 1.36, 0))[1] - V[:, 1])) - .012 * rn(V, 14, 530, 2); g = np.where(q3[:, 2] > 0, ab_, .5); g = np.minimum(g, alt(V, .985) + .014 * rn(V, 16, 531, 2))
    for s in (1, -1): g = np.minimum(g, np.linalg.norm((V - J(f'upperarm_{"l" if s > 0 else "r"}')) , axis=1) - .092 - .008 * rn(V, 22, 532, 2))
    g = np.minimum(g, .105 - np.maximum(0, alt(V, 1.42, 'spine_03')) * 1.0 - .035 + .0 * g); V, T, N = C.recorta(V, T, g, N); N = u_(N); lan = rn(V, 34, 533, 2) + .5 * rn(V, 80, 534, 2); V = V + N * (.0060 * lan)[:, None]; N = C.normales_de(V, T); K, n1, n2, cv = manto(V, N, T, BORREGO, BORREGO_C, BORREGO_H, 535, 4, .9, .5); K = K * (1 + .35 * lan)[:, None]; K = sangra(K, V, vie, .110, .190, 536, .9); mete('l_chaleco', V, N, T, K, (.95, 0, .05, 0), pes(V), 1, 400, borde=40.0)
    from scipy.spatial import cKDTree
    cam = next(q for q in L if q.nombre == 'l_cam'); kd = cKDTree(V); d, j = kd.query(cam.V); tapa_v = sm(.030, .018, d) * (((cam.V - V[j]) * N[j]).sum(1) < .004); cam.V = cam.V - cam.N * (.014 * tapa_v)[:, None]                      # (lo tapado, más adentro: que no asome)
    he = C.Carne(post, base, ESC); X = lambda x, y, z: vie + R1 @ np.array([x, y, z]); he.huevo(X(0, 0, -.052), (.106, .098, .050), R1, k=.01); he.huevo(X(0, .0, -.006), (.078, .070, .042), R1, k=.014, op=QUITA, tag=4, ru=(.006, 46, 4)); r = np.random.default_rng(8)
    for i, P in enumerate((((-.050, -.030, -.030), (-.020, -.046, -.006), (.022, -.036, -.002), (.050, -.012, -.014), (.030, .012, -.016), (-.010, .004, -.004), (-.042, .014, -.020)), ((.050, .030, -.034), (.018, .040, -.018), (-.022, .034, -.016), (-.050, .044, -.034)), ((.030, -.030, -.004), (.052, -.062, .012), (.044, -.098, .016), (.066, -.122, .010)))): he.tubo([X(*q) for q in C.curva(np.array(P), 13)], np.array([.0125] * 12 + [.0085]) * (1 + .12 * np.sin(np.arange(13) * 1.9)), k=.003, tag=7)
    for s in (1, -1): he.tubo([X(s * .030, .098, -.030), X(s * .060, .066, -.010), X(s * .078, .036, -.022)], [.0085, .0090, .0060], k=.004, tag=8)
    V, N, T, tg = he.malla(.0036); K = mez(CARNE_, SANGRE_H, sm(-.2, .5, rn(V, 22, 540, 2)) * .8); K[tg == 4] = mez(SANGRE_H, SANGRE, sm(.0, .6, rn(V, 30, 541, 2)))[tg == 4]; q = tg == 7; K[q] = mez(TRIPA, SANGRE, sm(-.2, .45, rn(V, 26, 542, 2)) * .75)[q]; q = tg == 8; K[q] = mez(c3(.60, .54, .42), SANGRE, sm(.0, .5, rn(V, 30, 543, 2)) * .6)[q]; mete('l_herida', V, N, T, K, np.stack([np.where(tg == 7, .34, .48), 0 * tg, .1 + 0 * tg, 0 * tg], 1), pes(V), 1, 330, np.where(np.isin(tg, (7, 8, 4)), 1.6, .3))
    V, N, T, tg = (Z[q + 'l_pie'] for q in ('V', 'N', 'T', 'g')); za, ti = np.isin(tg, (2, 6)), tg == 1; K, n1, n2, cv = manto(V, N, T, CALZA, CALZA_C, CALZA_H, 545, 6, .7, .5); K[ti] = manto(V, N, T, TIRA, TIRA_C, TIRA_H, 546, 4, .8, .5)[0][ti]; K[za] = manto(V, N, T, CUERO, CUERO_C, CUERO_H, 547, 5, .8, .5)[0][za]; K = ensucia(K, V, 548, .65); K = sangra(K, V, w('pelvis', (.03, .92, .08)), .09, .20, 549, .85); mete('l_pie', V, N, T, K, np.stack([np.where(za, .5, .88), 0 * n1, 0 * n1, 0 * n1], 1), pes(V), 1, 800, np.where(alt(V, .86) > 0, .25, 1.1))
    def piel_(k, g_, s0, meta, sac):                                                                   # manos, antebrazos y pies: solo lo que asoma de la ropa
        V, N, T, tg = corta(Z, k, sac); K, M, n1, n2 = cuero_muerto(V, N, T, s0); mano_ = np.minimum(np.linalg.norm(V - J('hand_l'), axis=1), np.linalg.norm(V - J('hand_r'), axis=1)); K = mez(K, PIEL_C, sm(.20, .10, mano_) * .35); K = mez(K, SANGRE, sm(.02, .40, rn(V, 13, s0 + 7, 3) + .12) * sm(.19, .11, mano_) * .72); pi_ = np.minimum(np.linalg.norm(V - J('ball_l'), axis=1), np.linalg.norm(V - J('ball_r'), axis=1)); K = mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, rn(V, 24, s0 + 8, 2))), sm(.26, .06, pi_) * (.30 + .45 * sm(.2, -.5, N[:, 1]) + .25 * sm(-.1, .4, rn(V, 16, s0 + 9, 2)))); K = mez(K, PIEL_H * .55, sm(.52, .34, C.hondo(V, N, T, 4)) * sm(.10, .06, pi_) * .8); K[tg == 5] = c3(.20, .165, .14); return V, N, T, K, M, pes(V), g_, meta, np.where(mano_ < .16, 1.5, .8)
    cod = lambda V, f0: np.maximum(*[(V - m('lowerarm', (0, f0, 0), s_)) @ c.giro_m('lowerarm', s_)[:, 1] - 3 * (camino(V, [m('upperarm', (0, .5, 0), s_), m('lowerarm', (0, 0, 0), s_), m('lowerarm', (0, 1, 0), s_), m('lowerarm', (0, 1.75, 0), s_)])[1] > .115) for s_ in (1, -1)]); pie = lambda V, f0, s_: (V - m('calf', (0, f0, 0), s_)) @ c.giro_m('calf', s_)[:, 1] - 3 * (V[:, 0] * s_ < 0) - 3 * (V[:, 1] > .60)
    a = piel_('l_piel', 1, 550, 860, lambda V, N: np.maximum(cod(V, .10), pie(V, .66, -1))); mete('l_piel', *a[:-1], a[-1])
    P, d, t = C.cerco(kc, campo_de(C_talle(post, base, 1.0)), 'pelvis', 1.030, 26, off=.010); V, N, T = junta([C.tubo_malla(P, .0110, 4, .12, 120, abierto=False)[:3]]); mete('l_cinto', V, N, T, mez(np.broadcast_to(SOGA * .8, (len(V), 3)), SANGRE, sm(.16, .10, np.linalg.norm(V - vie, axis=1)) * .8), (.85, 0, 0, 0), C.uno(len(V), esq.i['pelvis']), 1, 9999, liviana=.3)
    def pelo_pesos(V):                                                                                 # la raíz con la cabeza; de ahí para abajo, cada gajo con su mecha
        E = pelo_ejes(c); X = np.zeros((len(V), nb)); d = np.stack([np.min(np.linalg.norm(V[:, None] - C.curva(e_, 9)[None], axis=2), 1) for e_ in E], 1); wk = 1 / (d + .01) ** 4; wk /= wk.sum(1, keepdims=True)
        for j, e_ in enumerate(E): e0 = u_(e_[1] - e_[0]); y = (V - e_[0]) @ e0; q = sm(-.010, .07, y); q2 = sm(.14, .28, y); X[:, esq.i['Head']] += wk[:, j] * (1 - q); X[:, esq.i[f'tela_p{"lra"[j]}_i']] += wk[:, j] * q * (1 - q2); X[:, esq.i[f'tela_p{"lra"[j]}_j']] += wk[:, j] * q * q2
        return C.mejores(X, todos)
    # ---- 2 la pastora
    F = faldas(); pec = w('spine_03', (-.045, 1.385, .115)); V, N, T, tg, K, M, p, n1, n2 = cara('p_cab', 2, 560, 520, None, True); K = sangra(K, V, w('neck_01', (-.020, 1.530, .050)), .050, .100, 565, .95); mete('p_cab', V, N, T, K, M, C.mejores(cabeza_pesos(V, c, esq, nb), todos), 2, 520, fr(p))
    V, N, T, tg = (Z[q + 'p_pel'] for q in ('V', 'N', 'T', 'g')); K = mez(PELO_P, PELO_PC, sm(-.1, .55, rn(V, (60, 8, 60), 571, 2)) * .85) * (.50 + .50 * sm(.30, .55, C.hondo(V, N, T, 4)))[:, None]; K = ensucia(K, V, 572, .3); 
    mete('p_pel', V, N, T, K, (.55, 0, .12, 0), pelo_pesos(V), 2, 600, None, .6, color=.006)
    V, N, T, tg = corta(Z, 'p_tal', lambda V, N: np.minimum(alt(V, 1.000), .5)); K, n1, n2, cv = manto(V, N, T, ANIL, ANIL_C, ANIL_H, 575, 7, .65, .5); esc = sm(.030, .0, np.abs((V - w('spine_03', (0, 1.4, 0))) @ R3[:, 0]) - .018) * ((V - w('spine_03', (0, 1.4, 0))) @ R3[:, 2] > .05) * (alt(V, 1.13, 'spine_01') > 0); K = mez(K, DELANTAL, esc * .85); K = ensucia(K, V, 576, .45); K = sangra(K, V, pec, .100, .215, 577); K[tg == 9] = ANIL_H * .6; mete('p_tal', V, N, T, K, (.86, 0, .1, 0), pes(V), 2, 740)
    a = piel_('p_piel', 2, 580, 760, lambda V, N: np.maximum(np.maximum(cod(V, .52), pie(V, .45, 1)), pie(V, .45, -1))); mete('p_piel', *a[:-1], a[-1])
    def falda(nom, g_, s0, col, meta, liga, off=0.0, sac=None, sangre=(), cae=None, **k):
        V, T, t, w_, g = F[nom]; N = C.normales_de(V, T); ec = w('pelvis', (0, .8, 0)); d = V - ec; d[:, 1] = 0
        if (N * d).sum(1).mean() < 0: N, T = -N, T[:, ::-1]
        if sac is not None: g = np.minimum(g, sac(t, w_))
        if cae is not None: Vq, T, V, N, t, w_, g = suelda(cae[0], T, V, N, t, w_, g)
        W_ = pesos_falda(V, t, w_ * liga, esq, nb); Vc = V if cae is None else Vq + C.normales_de(Vq, T) * off; V, T, N, t, w_, W_, Vc = C.recorta(V + N * off, T, g, N, t, w_, W_, Vc); N = u_(N); t, w_ = t[:, 0], w_[:, 0]; K, n1, n2, cv = manto(V, N, T, *col[:3], s0, 8, .65, .5)
        if len(col) > 3: K2 = manto(V, N, T, *col[3:6], s0 + 1, 8, .65, .5)[0]; q = (t < math.pi) if nom == 'soldado' else np.zeros(len(t), bool); K[q] = K2[q]
        K = ensucia(K, V, s0 + 2, .5); K = mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, n2)), sm(.62, 1.0, w_ + .16 * n1) * .75)
        for o, r0, r1 in sangre: K = sangra(K, V, o, r0, r1, s0 + 5)
        if cae is not None: V = Vc; N = C.normales_de(V, T); cv = C.hondo(V, N, T, 6); K = mez(mez(K, col[2], sm(.46, .30, cv) * .7), col[1], sm(.56, .74, cv) * .35)
        mete(k.pop('n', f'{nom[0]}_falda'), V, N, T, K, (.88, 0, .12, 0), C.mejores(W_, todos) if cae is None else C.uno(len(V), esq.i[cae[1]]), g_, meta, None, .6, color=.006, borde=35.0, **k)
    dt = lambda t: np.minimum(t, 2 * math.pi - t); gd = lambda t, w_: np.minimum((.74 + .10 * w_ - dt(t) + .03 * ondas(w_, 9, 591)) * .3, .66 - .05 * np.abs(ondas(t, 6, 592)) - w_);
    Zc = np.load(f'{D}/caidas.npz'); n_, m_t = np.load(f'{D}/tela.npz')['n']; Kc = clips(esq, cu.esqueleto_ual()); T0_ = esq.mundo()[0][esq.i['pelvis']]
    for k_, q_ in POSTURAS.items():                                                                    # (guardada como queda de pie: el palo la lleva a su lugar)
        Vq = afinada(Zc[q_].reshape(n_, m_t, 3)) - esq.mundo(Kc[q_]['q'][0], Kc[q_]['r'][0])[0][esq.i['pelvis']] + T0_; cae_ = (Vq, f'arma_f{k_}_tela')
        falda('pastora', 2, 585, (ANIL, ANIL_C, ANIL_H), 780, .86, 0, lambda t, w_: .030 - gd(t, w_), cae=cae_, n=f'p_falda_{k_}'); falda('pastora', 2, 590, (DELANTAL, DELANTAL_C, DELANTAL_H), 260, .86, .0075, gd, ((w('pelvis', (-.05, .93, .16)), .080, .235),), cae=cae_, n=f'p_delantal_{k_}')
    P, d, t = C.cerco(kc, campo_de(C_talle(post, base, .95)), 'pelvis', 1.022, 28, off=.011); V, N, T = C.correa(P, d, Rp[:, 1], .050, .007); K = sangra(mez(np.broadcast_to(DELANTAL * .95, (len(V), 3)), DELANTAL_H, sm(.0, .5, rn(V, 18, 596, 2)) * .6), V, w('pelvis', (-.05, .97, .14)), .07, .15, 597); n28 = len(P); a_ = np.arange(n28); b_ = (a_ + 1) % n28; Vf = np.concatenate([P + Rp[:, 1] * .018, P - d * .052 + Rp[:, 1] * .006]); Tf = np.concatenate([np.stack([a_, a_ + n28, b_], 1), np.stack([b_, a_ + n28, b_ + n28], 1)]).astype(np.int32); Nf = C.normales_de(Vf, Tf); Tf, Nf = (Tf, Nf) if (Nf @ Rp[:, 1]).mean() > 0 else (Tf[:, ::-1], -Nf); V, N, T = junta([(V, N, T), (Vf, Nf, Tf)]); K = np.concatenate([K, np.tile(ANIL * .92, (len(Vf), 1))]); mete('p_pretina', V, N, T, K, (.88, 0, .08, 0), C.uno(len(V), esq.i['pelvis']), 2, 9999, liviana=.3)
    # el trozo de hábito gris en el puño
    o, A = C.lugar_puno(c, -1, KM); pt = [o + A @ np.array(q) for q in ((.0, -.045, .0), (.004, -.085, .006), (.012, -.150, .012), (.010, -.215, .004))]; V, N, T = tira(np.array(pt), A[:, 2], np.array([.030, .075, .110, .085]), .10); V2, N2, T2 = tira(np.array([o + A @ np.array(q) for q in ((0, .045, 0), (.004, .075, .006), (.006, .110, .004))]), A[:, 2], np.array([.030, .055, .030]), .1); V, N, T = junta([(V, N, T), (V2, N2, T2)]); mete('p_trapo', V, N, T, GRIS * (1 + .25 * rn(V, 30, 595, 2))[:, None], (.9, 0, .1, 0), C.uno(len(V), esq.i['hand_r']), 2, 9999, liviana=.5)
    # ---- 3 el soldado
    taj = [w('spine_03', (.120, 1.420, .100)), w('spine_03', (.020, 1.300, .150)), w('spine_01', (-.085, 1.120, .130))]; tj = lambda V: camino(V, taj); sien = h((.050, .050, .060))
    V, N, T, tg, K, M, p, n1, n2 = cara('s_cab', 3, 600, 380); K = sangra(K, V, sien, .030, .085, 605, .95, (1, .6, 1)); mete('s_cab', V, N, T, K, M, C.mejores(cabeza_pesos(V, c, esq, nb), todos), 3, 380, np.where(p[:, 2] > .02, 1.8, .12))
    def hierros(V, N, T, s0): K, n1, n2, cv = manto(V, N, T, MALLA, MALLA_C, MALLA_H, s0, 4, .8, .4); K = K * (1 + .30 * rn(V, (70, 46, 70), s0 + 3, 2))[:, None]; K = mez(K, OXIDO, sm(.12, .55, rn(V, 10, s0 + 4, 3)) * .55); return K, n1, n2
    V, N, T, tg = corta(Z, 's_alm', lambda V, N: np.minimum(alt(V, 1.415, 'spine_03') + .016 * rn(V, 11, 610, 2) + .45 * np.maximum(0, np.abs(V[:, 0]) - .13), 1)); K, n1, n2 = hierros(V, N, T, 611); K = sangra(K, V, sien, .035, .095, 614, .8); K[tg == 9] = MALLA_H * .6; mete('s_alm', V, N, T, K, (.52, .45, 0, 0), C.mejores(cabeza_pesos(V, c, esq, nb), todos), 3, 430)
    tapa_ = lambda V: np.abs((V - w('spine_03', (0, 1.3, 0))) @ R3[:, 0]); V, N, T, tg = corta(Z, 's_cot', lambda V, N: np.minimum(alt(V, .735) + .020 * rn(V, 10, 615, 2), np.maximum(tapa_(V) - .090, np.minimum(np.maximum(.980 - V[:, 1] / 1.0 * 1.0, tj(V)[1] * -1 + .075), 1)))); K, n1, n2 = hierros(V, N, T, 616); K = sangra(K, V, taj[1], .060, .130, 619, .95); K[tg == 9] = MALLA_H * .6; mete('s_cota', V, N, T, K, (.52, .45, 0, 0), pes(V, vivo('carne', 1.05)), 3, 720, borde=40.0)
    def partido(V, N, T, s0): K = manto(V, N, T, HUESO_T, HUESO_TC, HUESO_TH, s0, 7, .65, .5)[0]; K2, n1, n2, _ = manto(V, N, T, NOCHE, NOCHE_C, NOCHE_H, s0 + 1, 7, .65, .5); q = ((V - w('spine_03', (0, 1.3, 0))) @ R3[:, 0]) * np.where((V - w('spine_03', (0, 1.3, -.02))) @ R3[:, 2] > -9, 1, 1) > 0; K[q] = K2[q]; return K, n1, n2
    hue = lambda V: tj(V)[1] - np.interp(tj(V)[0], [0, .5, 1, 1.6, 2], [.002, .020, .030, .018, .002]) * (1 + .4 * rn(V, 40, 620, 2)); V, N, T, tg = corta(Z, 's_tab', lambda V, N: np.minimum(np.minimum(np.where(alt(V, 1.27, 'spine_03') > 0, .158 + .012 * rn(V, 14, 621, 2) - tapa_(V), 1), alt(V, 1.000)), np.minimum(hue(V), .108 - np.maximum(0, alt(V, 1.33, 'spine_03'))))); K, n1, n2 = partido(V, N, T, 622); K = ensucia(K, V, 624, .45); K = sangra(K, V, taj[1], .090, .190, 625); K = sangra(K, V, taj[2], .060, .150, 626, .9); mete('s_tab', V, N, T, K, (.88, 0, .08, 0), pes(V, vivo('carne', 1.05)), 3, 520, 1 + 1.2 * sm(.03, .0, np.abs(hue(V))), borde=45.0); falda('soldado', 3, 630, (HUESO_T, HUESO_TC, HUESO_TH, NOCHE, NOCHE_C, NOCHE_H), 540, .47, 0, None, ((w('pelvis', (-.08, .95, .15)), .09, .21),))
    V, N, T, tg = (Z[q + 's_pie'] for q in ('V', 'N', 'T', 'g')); bo = np.isin(tg, (2, 6, 7)); K, n1, n2, cv = manto(V, N, T, CALZA * .8, CALZA_C * .8, CALZA_H, 635, 6, .7, .5); K[bo] = manto(V, N, T, CUERO, CUERO_C, CUERO_H, 636, 5, .8, .5)[0][bo]; K = ensucia(K, V, 637, .6); mete('s_pie', V, N, T, K, np.stack([np.where(bo, .5, .88), 0 * n1, 0 * n1, 0 * n1], 1), pes(V), 3, 560, np.where(alt(V, .72) > 0, .12, 1.1))
    G = []
    for s in (1, -1):                                                                                  # las grebas: una plancha por canilla y la rodillera
        k = C.Carne(post, base, ESC); A = k.giro_m('calf', s); k.cap(k.m('calf', (0, .18, .004), s), k.m('calf', (0, .46, .004), s), .0780 * ESC, .0740 * ESC, k=.010); k.cap(k.m('calf', (0, .46, .004), s), k.m('calf', (0, .82, .004), s), .0740 * ESC, .0540 * ESC, k=.010); k.huevo(k.m('calf', (0, .02, .020), s), np.array([.066, .060, .066]) * ESC, A, k=.008); v, n_, t_, e_ = k.malla(.005); q = (v - k.m('calf', (0, .4, 0), s)) @ A; v, t_, n_ = C.recorta(v, t_, np.minimum(q[:, 2] - .004 + .010 * rn(v, 12, 640, 2), .5), n_); G.append((v, u_(n_), t_))
    V, N, T = junta(G); K, n1, n2, cv = manto(V, N, T, HIERRO, HIERRO_C, HIERRO * .4, 641, 4, .9, .4); K = mez(K, OXIDO, sm(.1, .5, n1) * .6); K = ensucia(K, V, 642, .4); mete('s_grebas', V, N, T, K, (.42, .75, 0, 0), pes(V), 3, 200, borde=40.0)
    V, N, T, tg = corta(Z, 's_man', lambda V, N: cod(V, .46)); gu = tg == 5; K, n1, n2, cv = manto(V, N, T, LINO * .8, LINO_C * .8, LINO_H, 645, 5, .7, .5); K[gu] = manto(V, N, T, CUERO * 1.15, CUERO_C * 1.1, CUERO_H, 646, 4, .9, .5)[0][gu]; K = ensucia(K, V, 647, .4); K = mez(K, SANGRE, sm(.1, .5, rn(V, 12, 648, 3)) * .6); mete('s_man', V, N, T, K, (.62, 0, .05, 0), pes(V), 3, 610, np.where(gu, 1.4, .4))
    P, d, t = C.cerco(kc, campo_de(C_talle(post, base, 1.115)), 'pelvis', 1.020, 30, off=.004); up = Rp[:, 1]; V, N, T = C.correa(P, d, up, .044, .010); O = [(V, N, T)]; i = 1; b_ = P[i] + d[i] * .012; x = u_(np.cross(up, d[i])); q = np.array([b_ + x * a * .030 + up * b * .030 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); q = np.concatenate([q, q + d[i] * .008]); O.append((q, C.normales_de(q, CUBO), CUBO)); V, N, T = junta(O); K = mez(CUERO * .8, CUERO_C, sm(.0, .5, rn(V, 20, 650, 2)) * .6); K[-8:] = c3(.42, .34, .19); M = np.tile([.6, 0, 0, 0.0], (len(V), 1)); M[-8:] = (.4, .8, 0, 0); mete('s_cinto', V, N, T, K, M, C.uno(len(V), esq.i['pelvis']), 3, 9999, liviana=.4)
    # ---- 7 el casco: un capacete de ala, abollado y con el barbijo suelto; parado en su hueso, con la boca hacia abajo
    o = esq.mundo()[0][esq.i['arma_casco']]; pf = [(.156, -.030), (.160, -.024), (.112, .010), (.104, .020), (.100, .058), (.082, .096), (.046, .122), (.0, .130)]; V, N, T = C.torno(pf, 15); a = np.arctan2(V[:, 0], V[:, 2]); ab = sm(.075, .0, np.linalg.norm(V - [.066, .078, .050], axis=1)); V = V - np.array([.066, .060, .050]) * .42 * ab[:, None]; V[:, 1] += .010 * np.sin(a * 2 + .6) * (np.hypot(V[:, 0], V[:, 2]) > .13); V[:, 2] *= 1.10
    N = C.normales_de(V, T); N = N if (N * (V - [0, .02, 0])).sum(1).mean() > 0 else -N; Vi = V * [.955, .955, .955] - [0, .004, 0]; V, N, T = junta([(V, N, T), (Vi, -N, T[:, ::-1])]); den = np.arange(len(V)) >= len(V) // 2; K, n1, n2 = hierros(V, N, T, 655); K = mez(K, HIERRO_C, (np.abs(V[:, 1] - .012) < .012) * .4); K = sangra(K, V, (.066, .078, .050), .035, .080, 658, .8); K[den] = CUERO_H * 1.1; Vb, Nb, Tb = tira(np.array([(.105, .0, .02), (.150, -.040, .060), (.205, -.052, .075), (.250, -.048, .040)]), (0, 0, 1.0), .018); k = len(V); V, N, T = junta([(V, N, T), (Vb, Nb, Tb)]); K = np.r_[K, np.tile(CUERO, (len(V) - k, 1))]; M = np.tile([.42, .8, 0, 0.0], (len(V), 1)); M[k:] = (.7, 0, 0, 0); M[:k][den] = (.8, 0, 0, 0); mete('casco', V + o, N, T, K, M, C.uno(len(V), esq.i['arma_casco']), 7, 9999, liviana=.45)
    # ---- 4 el bebido
    ks = vivo('seco'); q3 = lambda V: (V - w('spine_03', (0, 1.30, -.02))) @ R3; tapan = []
    def trapo(k, g, s0, col, meta, **z):                                                               # la tela rota, y dónde tapa la carne (lo tapado no se dibuja: ni asoma ni gasta)
        V, N, T, tg = (Z[a + k] for a in ('V', 'N', 'T', 'g')); g = g(V); V, T, N, g = C.recorta(V, T, g, N, g); N = u_(N); g = g[:, 0]; K, n1, n2, cv = manto(V, N, T, *col, s0, 7, .7, .5); K = mez(K, col[1] * 1.1, sm(.012, .0, g) * .5); K = ensucia(K, V, s0 + 1, .45); tapan.append((V, N, g)); mete(k, V, N, T, K, (.92, 0, .08, 0), pes(V, ks), 4, meta, None, .6, borde=30.0, **z)
    hoyo = lambda V, o, r, s0: np.linalg.norm((V - o) / np.asarray(r, float), axis=1) - 1 - .30 * rn(V, 20, s0, 2)
    def g_calzon(V):
        g = np.minimum(1.004 + .014 * rn(V, 12, 672, 2) - V[:, 1], .5)
        for s_, fin in ((1, .40), (-1, -.30)):                                                         # la izquierda llega a media canilla, la derecha se rompió en el muslo
            b, f0 = ('calf', fin) if fin > 0 else ('thigh', 1 + fin); p0 = m(b, (0, f0, 0), s_); y = (p0 - V) @ u_(m(b, (0, 1, 0), s_) - m(b, (0, 0, 0), s_)); a = np.arctan2(V[:, 0] - p0[0], V[:, 2] - p0[2]) / 6.283; g = np.where(V[:, 0] * s_ > 0, np.minimum(g, y + .050 * ondas(a, 5, 673 + s_) + .022 * np.abs(ondas(a, 19, 675 + s_))), g)
        for o, r, s0 in ((m('calf', (.0, -.04, .070), 1), (.045, .060, .060), 676), (m('thigh', (.05, .46, -.040), 1), (.030, .070, .050), 677), (m('thigh', (-.02, .30, .080), -1), (.030, .055, .040), 678), (w('pelvis', (-.080, .930, -.100)), (.036, .046, .050), 679)): g = np.minimum(g, hoyo(V, o, r, s0) * .035)
        return g
    def g_camisa(V):
        q = q3(V); g = q[:, 0] - (-.035 + (.185 - q[:, 1]) * .20) + .016 * rn(V, 13, 681, 2) + .010 * rn(V, 40, 682, 2); g = np.minimum(g, .062 - np.maximum(0, alt(V, 1.42, 'spine_03')) + .45 * np.maximum(0, np.abs(q[:, 0]) - .09)); g = np.minimum(g, q[:, 1] + .262 + .030 * rn(V, 9, 683, 2) + .016 * rn(V, 34, 684, 2)); y = (V - m('lowerarm', (0, .24, 0), 1)) @ u_(m('lowerarm', (0, 1, 0), 1) - m('lowerarm', (0, 0, 0), 1)); g = np.where(q[:, 0] > .17, np.minimum(g, -y + .030 * rn(V, 14, 685, 2)), g)
        for o, r, s0 in ((w('spine_03', (.085, 1.300, -.120)), (.040, .060, .060), 686), (w('spine_02', (.115, 1.200, .060)), (.040, .050, .060), 687), (w('spine_03', (.070, 1.390, .110)), (.028, .040, .050), 688), (m('upperarm', (.02, .62, -.04), 1), (.030, .050, .040), 689)): g = np.minimum(g, hoyo(V, o, r, s0) * .035)
        return g
    trapo('b_cal', g_calzon, 670, (TRAPO, TRAPO_C, TRAPO_H), 560); trapo('b_cam', g_camisa, 680, (CARBON, CARBON_C, CARBON_H), 560)
    for k, meta in (('b_cab', 660), ('b_cue', 2450)):
        V, N, T, tg = (Z[q + k] for q in ('V', 'N', 'T', 'g'))
        if k == 'b_cue':                                                                               # fuera lo que la tela tapa del todo; cerca del borde, un poco más adentro
            fuera = np.ones(len(V))
            for Vt, Nt, gt in tapan: d, j = cKDTree(Vt).query(V); bajo = (((V - Vt[j]) * Nt[j]).sum(1) < .006) & (d < .070); fuera = np.where(bajo & (gt[j] > .022), -1.0, fuera); V = V - N * (.010 * (bajo & (gt[j] > .004) & (d < .020)))[:, None]
            V, T, N, tg = C.recorta(V, T, fuera, N, tg); N = u_(N); tg = np.round(tg[:, 0]).astype(int)
        K, n1, n2, cv = manto(V, N, T, SECA, SECA_C, SECA_H, 660, 4, .85, .45); K = mez(K, SECA_H * .7, sm(.48, .28, cv) * .80); hu_ = np.isin(tg, (1, 2)); K = mez(K, SECA_C, hu_ * .80 * sm(.38, .58, cv)); q = q3(V); caja_ = sm(.17, .13, np.abs(q[:, 0])) * sm(-.21, -.15, q[:, 1]) * sm(.20, .15, q[:, 1]) * (k == 'b_cue'); K = mez(K, SECA_H * .45, (tg == 0) * caja_ * .92); vi_ = sm(.10, .05, np.abs(q[:, 0])) * sm(-.30, -.25, q[:, 1]) * sm(-.10, -.16, q[:, 1]) * (k == 'b_cue'); K = mez(K, SECA_H * .7, (tg == 0) * vi_ * .75)
        gr = 1 - np.abs(rn(V + .02 * np.stack([n2, n1, n2], 1), (15, 11, 15), 663, 2)) * 5; K = mez(K, SECA_H * .6, sm(.70, .98, gr) * .45); M = np.stack([.84 + .08 * n2, 0 * n1, .05 + 0 * n1, 0 * n1], 1); p = loc(V)
        if k == 'b_cab': K[np.isin(tg, (4, 3))] = c3(.034, .024, .020); K[tg == 9] = K[tg == 9] * .34; K[tg == 6] = c3(.60, .55, .42); K[tg == 7] = c3(.10, .060, .046); IW = C.mejores(cabeza_pesos(V, c, esq, nb), todos); cui = np.where((p[:, 2] > 0) & (p[:, 1] < .05), 1.7, .4)
        else: ma_ = np.minimum(np.linalg.norm(V - J('hand_l'), axis=1), np.linalg.norm(V - J('hand_r'), axis=1)); pi_ = np.minimum(np.linalg.norm(V - J('ball_l'), axis=1), np.linalg.norm(V - J('ball_r'), axis=1)); K = mez(K, SECA_H * 1.1, sm(.055, .150, ma_) * (ma_ < .24) * .60); K = mez(K, SECA_H * 1.2, sm(.09, .02, pi_) * .55); K[tg == 5] = SECA_H * .6; IW = pes(V, ks); cui = np.where(ma_ < .15, 1.25, np.where(pi_ < .075, 1.5, .80)) + 1.1 * caja_
        mete(k, V, N, T, K, M, IW, 4, meta, cui)
    V, N, T, tg = (Z[q + 'b_pel'] for q in ('V', 'N', 'T', 'g')); K = mez(CANO, CANA, sm(.05, .45, rn(V, (46, 5, 46), 691, 2)) * .85) * (.50 + .50 * sm(.30, .55, C.hondo(V, N, T, 4)))[:, None]; mete('b_pel', V, N, T, K, (.75, 0, .12, 0), pelo_pesos(V), 4, 470, None, .6, color=.006)
    # ---- 5 las flechas y 6 la soga
    O, H_ = [], []
    for i, (b, p0, di, hu) in enumerate((('spine_03', (.070, 1.375, -.110), (.16, .26, -.95), 'spine_03'), ('spine_02', (-.060, 1.190, -.100), (-.22, .10, -.97), 'spine_02'), ('spine_03', (-.065, 1.340, .110), (-.20, .22, .95), 'spine_03'))): O.append((c.giro_w(b) @ u_(di), w(b, p0), hu))
    O.append((c.giro_m('thigh', 1) @ u_((.55, -.10, .83)), m('thigh', (.012, .46, .040), 1), 'thigh_l')); r = np.random.default_rng(4)
    for d, a, hu in O:
        la = .50 + .06 * r.random(); x = u_(np.cross(d, [.3, .2, .9])); y = np.cross(d, x); b = a + d * la; V, N, T, _ = C.tubo_malla(np.array([a - d * .10, a + d * la * .5 + x * .004, b]), .0062, 4); G = [(V, N, T)]; K = [np.tile(MADERA, (len(V), 1))]
        for q in range(3): e_ = x * math.cos(q * 2.094 + r.random() * .3) + y * math.sin(q * 2.094); p0 = b - d * .125; v = np.array([p0, p0 + d * .022 + e_ * .028, p0 + d * .105 + e_ * .031, p0 + d * .118]); t_ = np.array([[0, 1, 2], [0, 2, 3]], np.int32); G.append((v, C.normales_de(v, t_), t_)); K.append(np.tile(PLUMA if q else c3(.36, .09, .07), (4, 1)))
        V, N, T = junta(G); K = np.concatenate(K); K = mez(K, SANGRE, sm(.10, .02, (V - a) @ d) * .8); mete('flecha', V, N, T, K, (.8, 0, .1, 0), C.uno(len(V), esq.i[hu]), 5, 9999, liviana=.6)
    a_, b_ = J('neck_01'), J('Head'); y = u_(b_ - a_); x = u_(np.cross(y, [0, 0, 1.0])); z = np.cross(x, y); t = np.linspace(0, 2 * math.pi, 15)[:-1]; o = a_ + (b_ - a_) * .40; P = o + np.cos(t)[:, None] * z * .098 + np.sin(t)[:, None] * x * .098 + y * (-.030 * np.cos(t))[:, None]; pint = lambda V: mez(mez(SOGA, SOGA_C, sm(-.2, .4, rn(V, 30, 710, 2))), SOGA_H, sm(.0, .5, rn(V, 14, 711, 2)) * .6); n0 = P[np.argmin(np.abs(t - 3.9))]; aq = u_(n0 - o); G = [C.tubo_malla(P, .0165, 6, .12, 120, abierto=False)[:3], C.tubo_malla(np.array([n0 + aq * q for q in (-.010, .025, .060, .095)]), np.array([.022, .031, .030, .020]), 6)[:3], C.tubo_malla(C.curva([n0 + aq * .09, n0 + aq * .15 - y * .06, n0 + aq * .17 - y * .16, n0 + aq * .24 - y * .22], 7), np.array([.0150] * 6 + [.0215]), 5)[:3]]; V, N, T = junta(G); mete('soga', V, N, T, pint(V), (.85, 0, 0, 0), C.uno(len(V), esq.i['spine_03']), 6, 9999, liviana=.5)
    if cuaja:
        for m_ in L: m_.cuaja()
        for m_ in L:
            if m_.nombre in ('s_cota', 's_alm', 's_falda', 's_tab', 'l_cam', 'p_tal', 'b_cal', 'b_cam', 'l_chaleco') or m_.nombre.startswith(('p_falda', 'p_delantal')): j = list(m_.j); j[4] = np.clip(j[4] * (1 + jit.normal(0, .26 if m_.nombre in ('s_cota', 's_alm') else .060, len(j[4])).clip(-.45, .50))[:, None], 0, 1); m_.j = tuple(j)
        suelta_ = lambda m_: m_.nombre.startswith(('p_falda', 'p_delantal'))
        for g in ((1,), (2,), (3, 5, 6), (4,)): pr = [m_ for m_ in L if int(m_.grupo[0]) in g[:1] and not suelta_(m_)]; C.oclusion_j(pr, solo=[m_.nombre for m_ in pr])
        for k_ in POSTURAS: pr = [m_ for m_ in L if suelta_(m_) and m_.nombre.endswith(k_)]; C.oclusion_j(pr, solo=[m_.nombre for m_ in pr], fuerza=.7)
    return L, esq
CUBO = np.array([[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]], np.int32)
def C_talle(post, base, r): k = C.Carne(post, base, ESC); talle(k, r); ruedo_corto(k, r, .80); return k
def cabeza_pesos(V, c, esq, nb):
    """La cabeza entera va con su hueso; del cuello para abajo se reparte con el cuello y el pecho."""
    a, b = c.T[c.esq.i['neck_01']], c.T[c.esq.i['Head']]; y = (V - a) @ (b - a) / ((b - a) @ (b - a)); f_ = (V - b) @ c.giro_w('Head')[:, 2]; y = y + sm(.02, .06, f_) * .9; X = np.zeros((len(V), nb)); h, k = sm(.62, 1.05, y), sm(-.25, .45, y); X[:, esq.i['Head']] = h; X[:, esq.i['neck_01']] = (1 - h) * k; X[:, esq.i['spine_03']] = (1 - h) * (1 - k); return X

# ---------------------------------------------------------------- las cuatro posturas: todo apoyado en el piso (y = 0), el cuerpo centrado en el origen
CAPS = [('thigh_l', 'calf_l', .078), ('calf_l', 'foot_l', .052), ('thigh_r', 'calf_r', .078), ('calf_r', 'foot_r', .052), ('pelvis', 'spine_02', .125), ('spine_02', 'neck_01', .130)]
def clips(esq, base):
    X, Y, Zz = cu.X_, cu.Y_, cu.Z_; I = esq.i; O = {}; T0, Q0 = esq.mundo(); base_q = Q0
    def arma(n, giros, sitio, casco, ali, caido=(0, 0, 0), piso=.012):
        """Recoge una postura: deja caer el pelo y pone el casco a su lado."""
        N = 90; m = giros; e2 = esq.copia()                                                            # la cadena se deja caer con sus nombres de siempre
        for a in 'lra':
            for j in range(2): e2.i[f'tela_p{a}_{j + 1}'] = I[f'tela_p{a}_{NUD[j]}']
        k = cu.Mov(e2, np.repeat(m.q, N, 0), np.repeat(m.r, N, 0), 30.0); cu.cuelga(k, {f'tela_p{a}': dict(n=2, dureza=.004, freno=5.0, radio=.022, punta=.16) for a in 'lra'}, CAPS + [('neck_01', 'Head', .085, None, (0, .10, .02))], False, piso=piso); m = cu.Mov(esq, k.q[-1:].copy(), m.r, 30.0)
        T, Q = m.mundo(); p = T[0, I['spine_03']]; d = np.array([casco[0], 0, casco[1]], float); d /= np.linalg.norm(d); y = (p[1] - casco[2]) / LEJOS; v = d * math.sqrt(1 - y * y) - np.array([0, y, 0]); m.apunta('arma_palo', v); m.orienta('arma_casco', cu.qmul(cu.qeje(Y, caido[2] * cu.G), cu.qmul(cu.qeje(X, caido[0] * cu.G), cu.qeje(Zz, caido[1] * cu.G))))
        for k_, q_ in POSTURAS.items(): m.orienta(f'arma_f{k_}_palo', cu.qeje(X, 0 if q_ == n else math.pi)); m.orienta(f'arma_f{k_}_tela', np.array([0, 0, 0, 1.0]))
        q = np.repeat(m.q, 2, 0); r = np.repeat(m.r, 2, 0); O[n] = dict(n=n, q=cu.qseguido(cu.qnor(q)), r=r, dur=1 / 30, fps=30.0, bucle=False, ev={})
    def nueva(sitio): return cu.Mov(esq, esq.q[None].copy(), np.array([np.array(sitio, float) - esq.t[0]]), 30.0)
    def pierna(m, s, ankle, polo, pie): m.alcanza((f'thigh_{s}', f'calf_{s}', f'foot_{s}'), np.array([ankle], float), np.array([polo], float)); m.apunta(f'foot_{s}', u_(pie)); return m
    def brazo(m, s, mano, codo, dedos, pulgar): m.mano(s, np.array([mano], float), np.array([codo], float)); m.orienta(f'hand_{s}', C.punto_mano(dedos, pulgar)); return m
    # de espaldas: un brazo tirado para arriba, el otro al costado, una pierna doblada para afuera y la cara vuelta
    m = nueva((0, .118, .110)); m.gira('pelvis', X, -90); m.gira('pelvis', Zz, 5); m.gira('spine_02', Zz, -6); m.gira('spine_03', Zz, -5); m.gira('spine_02', X, -3); m.gira('spine_03', X, -4); m.gira('neck_01', Zz, -14); m.gira('Head', Zz, -26); m.gira('neck_01', X, -4); m.gira('Head', X, -10); m.gira('Head', Y, 7); m.gira('clavicle_r', Y, -14)
    pierna(m, 'l', (.215, .078, .905), (.5, 1, 0), (.62, .46, .64)); pierna(m, 'r', (-.120, .068, .760), (-1, .10, .10), (-.30, .12, .95)); brazo(m, 'r', (-.545, .052, -.640), (-1, -.15, .55), (-.35, .10, -.93), (-.80, .35, .30)); brazo(m, 'l', (.560, .050, .030), (1, -.2, -.35), (.55, -.04, .83), (.62, .35, -.70)); arma('tendido', m, None, (-.35, -1, .035), None, (0, 0, 25))
    # boca abajo: se arrastraba; una mano estirada adelante, una rodilla abierta, la cara de lado contra la tierra
    m = nueva((0, .108, -.120)); m.gira('pelvis', X, 90); m.gira('pelvis', Zz, -6); m.gira('spine_02', Zz, 5); m.gira('spine_03', Zz, 6); m.gira('spine_02', X, -3); m.gira('neck_01', Zz, 26); m.gira('Head', Zz, 44); m.gira('neck_01', X, -8); m.gira('Head', X, -4); m.gira('clavicle_l', Y, -16)
    pierna(m, 'l', (.125, .090, -.930), (.35, -1, 0), (.40, -.42, -.81)); pierna(m, 'r', (-.330, .080, -.640), (-1, -.12, .35), (-.62, -.30, -.72)); brazo(m, 'l', (.270, .048, .860), (1, .05, -.1), (.05, -.10, .99), (-.96, .12, .06)); brazo(m, 'r', (-.440, .048, .520), (-1, .10, -.75), (.30, -.10, .95), (.90, .20, -.25)); arma('boca_abajo', m, None, (-.30, 1, .040), None, (8, -6, 80))
    # de lado, encogido sobre la izquierda, las manos contra el vientre
    ab = np.array([0, -1.0, 0]); m = nueva((-.120, .148, -.060)); m.orienta('pelvis', cu.qmul(cu.qeje(X, 14 * cu.G), cu.qmul(cu.qeje(Zz, -90 * cu.G), Q0[I['pelvis']])))
    for h_, k in (('spine_01', 9), ('spine_02', 11), ('spine_03', 10), ('neck_01', 14), ('Head', 6)): m.gira(h_, ab, k)
    m.gira('spine_03', Zz, -2); m.gira('neck_01', Zz, -10); m.gira('Head', Zz, -13); m.gira('Head', X, -10); m.gira('clavicle_r', ab, 18); m.gira('clavicle_l', ab, 14); pierna(m, 'l', (-.560, .066, .140), (.1, -.10, 1), (-.72, -.12, .68)); pierna(m, 'r', (-.430, .078, .330), (.35, .02, 1), (-.62, -.20, .75)); brazo(m, 'l', (.215, .046, .340), (.75, -.15, .7), (-.62, -.05, .78), (.60, .35, .70)); brazo(m, 'r', (.070, .070, .330), (.30, .55, .80), (-.55, -.35, .72), (.70, .20, .65)); arma('de_lado', m, None, (1, .55, .040), None, (0, 4, -40))
    # sentado contra algo que le queda a la espalda (a unos 25 cm del centro): la cabeza vencida, una rodilla a medio doblar
    m = nueva((0, .112, -.050)); m.gira('pelvis', X, -20); m.gira('pelvis', Zz, 3); m.gira('spine_01', X, 5); m.gira('spine_02', X, 8); m.gira('spine_03', X, 9); m.gira('spine_03', Zz, -7); m.gira('neck_01', X, 20); m.gira('neck_01', Zz, -10); m.gira('Head', X, 26); m.gira('Head', Zz, -16); m.gira('clavicle_l', Zz, -10); m.gira('clavicle_r', Zz, 9)
    pierna(m, 'l', (.200, .078, .790), (.5, 1, 0), (.55, .52, .65)); pierna(m, 'r', (-.250, .080, .600), (-.55, 1, .2), (-.42, -.10, .90)); brazo(m, 'r', (-.390, .048, .170), (-1, .1, -.7), (-.32, -.12, .94), (.35, .80, .35)); brazo(m, 'l', (.150, .215, .260), (1, -.1, -.6), (-.25, -.30, .92), (-.55, .80, .10)); arma('sentado', m, None, (-1, .75, .035), None, (0, 0, 60)); return O
CUELGAN = {}
FICHA = dict(talla=1.0, alto=1.70, peso=1.0, adorno=True, grupos=GRUPOS, flechas=5, soga=6, casco=7, nota='Los muertos del escenario. Cada clip es una postura quieta, ya apoyada en y = 0 y centrada en el origen: no hace falta soltarlos con el muñeco, alcanza con ladearlos con la pendiente. `sentado` se apoya contra algo que queda a 25 cm detrás de su centro. Las mechas ya van caídas en cada postura y la ropa va pegada al cuerpo (no hay cadenas del juego). La pollera de la campesina está simulada aparte para cada postura: la que toca queda en su sitio y las otras tres van enterradas a unos 3 m bajo el piso (huesos arma_f*), así que no se la mira desde abajo ni se la pone sobre un hueco. Son unos 3000 de sus 7000 triángulos.', variantes=VARIANTES, sinSangre=['seco'],
    acciones=dict(quieto=dict(clip='tendido', mezcla=0), tendido=dict(clip='tendido', mezcla=0), boca_abajo=dict(clip='boca_abajo', mezcla=0, nota='la mejor para el flechado: las dos flechas de la espalda quedan para arriba'), de_lado=dict(clip='de_lado', mezcla=0), sentado=dict(clip='sentado', mezcla=0)))

COL = dict(l_cab=c3(.5, .46, .41), l_pel=c3(.2, .15, .11), l_cam=c3(.45, .41, .33), l_pie=c3(.3, .28, .22), l_piel=c3(.5, .46, .41), p_cab=c3(.52, .48, .43), p_pel=c3(.25, .18, .11), p_tal=c3(.25, .30, .36), p_piel=c3(.52, .48, .43), s_cab=c3(.5, .46, .41), s_alm=c3(.3, .31, .33), s_cot=c3(.3, .31, .33), s_tab=c3(.45, .42, .35), s_pie=c3(.25, .18, .12), s_man=c3(.28, .2, .14), b_cab=c3(.48, .45, .39), b_cue=c3(.48, .45, .39), b_pel=c3(.58, .56, .52), b_cal=c3(.16, .13, .10), b_cam=c3(.15, .15, .16))
CUAL = dict(lenador=('l_cab', 'l_pel', 'l_cam', 'l_pie', 'l_piel'), pastora=('p_cab', 'p_pel', 'p_tal', 'p_piel'), soldado=('s_cab', 's_alm', 's_cot', 's_tab', 's_pie', 's_man'), bebido=('b_cab', 'b_pel', 'b_cue', 'b_cal', 'b_cam'))
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; import pickle
    def hoja_c(Z, F=None, solo=None):
        for n, ks in CUAL.items():
            if solo and not ks[0].startswith(tuple(solo)): continue
            B = [(Z['V' + k], Z['N' + k], Z['T' + k], COL[k]) for k in ks]
            if F is not None and n in F: T1 = C.caras(*F['n'], cerrada=True)[1]; B.append((F[n], C.normales_de(F[n], T1), T1, c3(.2, .25, .3)))
            crudo(B, f'{D}/c_{n}.png', k=5)
    if q == 'carne': carne(float(sys.argv[2]) if len(sys.argv) > 2 else 0.0044, sys.argv[3].split(',') if len(sys.argv) > 3 else None); hoja_c(np.load(f'{D}/carne.npz'), None, sys.argv[3].split(',') if len(sys.argv) > 3 else None)
    if q == 'tela': tela(); hoja_c(np.load(f'{D}/carne.npz'), np.load(f'{D}/tela.npz'))
    if q == 'caidas': caidas()
    if q == 'armar':
        L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L}, len(esq.n), 'huesos')
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(X[0], X[1], X[2], X[3], X[4], f'{D}/v_{v["n"]}.png', k=5, tam=(80, 100), pie=(40, 88))
    if q in ('exportar', 'retrato'): L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb'))
    if q == 'exportar': K = list(clips(esq, cu.esqueleto_ual()).values()); C.escribe_c3d(SALE, 'cadaver', L, esq, K, 1.70, dict(adorno=True, tope=560, cadenas=C.ficha('cadaver', esq, FICHA, CUELGAN, K)))
    if q == 'retrato': v = next(v for v in VARIANTES if v['n'] == (sys.argv[2] if len(sys.argv) > 2 else 'campesino')); k = clips(esq, cu.esqueleto_ual())[sys.argv[3] if len(sys.argv) > 3 else 'tendido']; C.retrato(L, esq, sys.argv[5] if len(sys.argv) > 5 else f'{D}/retrato_{v["n"]}.png', v['grupos'], k['q'][0], k['r'][0], float(sys.argv[4]) if len(sys.argv) > 4 else 28, expo=float(C.os.environ.get('EXPO', .8)))
