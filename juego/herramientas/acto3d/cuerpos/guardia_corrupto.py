"""El guardia de la puerta (guardia_corrupto): cuidaba la entrada de la abadía cuando cayó la brasa, y la sigue cuidando. Sombrero de hierro de ala ancha sobre la cofia de malla, el tabardo verde agua con la brasa en un aro,
el acero rajado con la lumbre adentro, un pavés casi de su alto que planta delante, y la alabarda corta asomada al costado. De frente no hay por dónde: hay que rodearlo o tumbarle el pavés.

    $PY guardia_corrupto.py carne [pieza,pieza] | tela [ver] | cosas | armar | exportar [clip,clip] | retrato [variante] [clip:segundo] [rumbo] [salida]

El pavés es un hueso (escudo) que cuelga de la mano izquierda, con el origen en la manija: el pie de la tabla queda a AGA metros por debajo.
Grupos: 1 sombrero, 2 sombrero roto, 3 el sombrero a la espalda, 4 tabardo verde agua, 5 tabardo quemado, 6 pavés del sello, 7 pavés quemado, 8 la hoja del portón, 9 velas en el ala del sombrero, 15 la lumbre de las rajas y los ojos (se apaga al morir)."""
import sys, math, numpy as np
import acero as ac, esqueleto as es, caballero_muerto as cb
from acero import *
from comun_cuerpos import mirar
D = f'{C.TMP}/guardia_corrupto'; C.os.makedirs(D, exist_ok=True)
ESC = 1.03; KG = 1.40; KS = 1.12; ATRAS = 17; LARGO_ARMA = 1.16
SALE = C.os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/guardia_corrupto.c3d'
YAW = (8, -48); POLO = {'l': (.12, 0, 1), 'r': (-.46, 0, 1)}; PIES = {'l': (.130, .200), 'r': (-.215, -.250)}
PAL, PAN, AGA, FON = 1.45, .74, 1.02, .092                                                             # el pavés: alto, ancho, a qué altura se agarra y lo que va del puño a la tabla
PUNO_R, RUMBO_R = N_(-.375, 1.200, .070), N_(.05, .70, .72)
def paves_en(): y = u_(N_(.015, 1.0, -.135)); z = u_(N_(-.10, 0, 1.0)); z = u_(z - y * (z @ y)); return N_(.070, .004, .560), np.stack([np.cross(y, z), y, z], 1)
def corte_de(p): p = u_(np.asarray(p, float)); a = N_(-.30, -.50, .80); return u_(a - p * (a @ p))
def esqueleto():
    """La guardia: el hombro izquierdo metido detrás del pavés, las rodillas flojas, la derecha con la alabarda lista."""
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(clavicle_l=1.20, clavicle_r=1.20, upperarm_l=1.02, upperarm_r=1.02, thigh_l=.97, thigh_r=.97, calf_l=.98, calf_r=.98)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    q = g('pelvis', cu.X_, 7); q = g('pelvis', cu.Y_, -22)
    for b, x, z, y in (('spine_01', 4, 0, -3), ('spine_02', 6, 0, -4), ('spine_03', 8, 1, -4), ('neck_01', 9, 0, 13), ('Head', -23, 2, 19), ('clavicle_l', 0, -4, 0), ('clavicle_r', 0, 8, 0)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r); alto = .104 * ESC; r = N_(0, -.078, -.020)
    for s in 'lr': yaw = YAW[0 if s == 'l' else 1]; q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), N_(PIES[s][0], alto, PIES[s][1]), POLO[s], raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    q = A('upperarm_l', (.50, -.62, .60)); q = A('lowerarm_l', (-.25, .05, .95)); q = A('upperarm_r', (-.62, -.74, -.12)); q = A('lowerarm_r', (-.05, .20, .97)); B, RP = paves_en(); d = u_(RUMBO_R)
    for l, k, P, di, fi, po in (('l', 1, B + RP @ N_(0, AGA, -FON), RP[:, 1], RP[:, 2], (.9, -.75, -.05)), ('r', -1, PUNO_R, d, corte_de(d), (-.75, -.9, -.35))): Rq = cu.empuna(di, fi); q = cu.alcanza(e, q, (f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}'), P - qmat(Rq) @ (N_(k * .0285, .0740, 0) * KG * ESC), po, raiz=r); q = cu.orienta(e, q, f'hand_{l}', Rq, raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base

# ---------------------------------------------------------------- las chapas: (nombre, hueso, parte, grupo, triángulos, cómo se esculpe, cómo se pinta)
def sombrero_roto(c):
    """El mismo sombrero con un mordisco en el ala y la copa partida."""
    sombrero(c, KS, ATRAS); h, R, e = marco_sombrero(c, KS, ATRAS); P = [h((x, y, z)) for x, y, z in ((.140, .02, .150), (.200, .01, .110), (.235, -.01, .030), (.260, .0, .160))]; [c.huevo(p, N_(r, r * 1.6, r) * e, R, k=.004, op=QUITA, tag=4) for p, r in zip(P, (.052, .066, .044, .070))]; c.tubo([h(p) for p in ((.098, .064, .090), (.072, .100, .070), (.060, .128, .030), (.030, .152, .0))], N_(.0130, .0100, .0080, .0040) * e, k=.004, op=QUITA, tag=4)
def faldon(c):
    """La malla de abajo del guardia: la falda hasta medio muslo, con su ruedo, y lo demás del cuerpo."""
    R = c.giro_w('pelvis'); w, e = c.w, c.e; c.cap(w('pelvis', (0, 1.010, -.008)), w('pelvis', (0, .780, -.008)), .1520 * e, .1880 * e, k=.0, chata=(R[:, 2], 1.10)); c.caja(w('pelvis', (0, .560, -.008)), N_(.3, .1450, .3) * e, R, k=.004, op=QUITA); c.tubo([w('pelvis', (.1860 * math.sin(a), .712 + .006 * math.sin(5 * a), -.008 + .1720 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 37)], .0085 * e, k=.006, tag=1); malla_tronco(c, 1.03, .93)
def oscuro(c):
    """Lo que hay detrás de la rendija de la cofia: nadie que se vea. Y dos ojos."""
    h, R, e = marco_yelmo(c, KS); c.huevo(h((0, -.004, .046)), N_(.0720, .0420, .0480) * e, R, k=.0, tag=7)
def ojos(c): h, R, e = marco_yelmo(c, KS); [c.huevo(h((.0290, -.004, .0890), s), N_(.0135, .0088, .0080) * e, R, k=.0) for s in (1, -1)]
G1 = 1.06
PIEZAS = [('sombrero', 'Head', 1, 1, 560, lambda c: sombrero(c, KS, ATRAS), {}), ('sombrero_r', 'Head', 1, 2, 560, sombrero_roto, dict(oxido=.95)), ('oscuro', 'Head', 1, 0, 40, oscuro, {}), ('coraza', 'spine_03', 0, 0, 360, lambda c: coraza(c, 1.06, 1.02), {}), ('cinto', 'pelvis', 0, 0, 220, lambda c: cinto(c, 1.05), {})]
for s_, l_ in ((1, 'l'), (-1, 'r')):
    for n_, b_, p_, me_, fn_ in (('hombrera', 'clavicle', (0, 0), 260, lambda c, s: hombrera(c, s, 1.0)), ('codera', 'lowerarm', (3, 5), 180, lambda c, s: codera(c, s, 1.05)), ('avambrazo', 'lowerarm', (3, 5), 190, lambda c, s: avambrazo(c, s, 1.06)), ('guante', 'hand', (3, 5), 320, lambda c, s: guante(c, s, g=KG)),
        ('quijote', 'thigh', (6, 8), 170, lambda c, s: quijote(c, s, 1.04, escarcela=False)), ('rodillera', 'calf', (7, 9), 210, lambda c, s: rodillera(c, s, 1.06)), ('greba', 'calf', (7, 9), 190, lambda c, s: greba(c, s, 1.06)), ('escarpe', 'foot', (7, 9), 180, lambda c, s: escarpe(c, s, 1.08)), ('puntera', 'ball', (7, 9), 110, lambda c, s: puntera(c, s, 1.08))):
        PIEZAS.append((f'{n_}_{l_}', f'{b_}_{l_}', p_[0 if s_ > 0 else 1], 0, me_, (lambda fn, s: lambda c: fn(c, s))(fn_, s_), dict(barro=(.16, -.02)) if b_ in ('calf', 'foot', 'ball') else {}))
MALLAS = [('cofia', 2, lambda c: cofia(c, KS)), ('malla', None, faldon), ('malla_l', 1, lambda c: malla_brazo(c, 1, 1.06)), ('malla_r', -1, lambda c: malla_brazo(c, -1, 1.06))]
def carne(h=.0044, solo=None):
    esq, base = esqueleto(); O = dict(np.load(f'{D}/carne.npz')) if solo else {}
    for n, fn, k in [(p[0], p[5], .80 if p[0].startswith(('sombrero', 'guante', 'oscuro')) else 1) for p in PIEZAS] + [(m[0], m[2], .95 if m[0] == 'cofia' else 1.5) for m in MALLAS] + [('ojos', ojos, .6)]:
        if solo and n not in solo: continue
        c = C.Carne(esq, base, ESC); fn(c); V, N, T, tg = c.malla(h * k); O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'g{n}': tg})
    np.savez(f'{D}/carne.npz', **O); return O
def solido(sin=()):
    esq, base = esqueleto(); L = []
    for n, fn in [(p[0], p[5]) for p in PIEZAS] + [(m[0], m[2]) for m in MALLAS]:
        if n.split('_')[0] in ('coraza', 'hombrera', 'quijote', 'rodillera', 'greba', 'malla') and n not in sin: c = C.Carne(esq, base, ESC); fn(c); L.append(c)
    return L

# ---------------------------------------------------------------- las telas: el mismo tabardo del caballero, sobre este cuerpo
FAJA = dict(delante=.329, detras=.421); NT = cb.NT; cb.D, cb.ESC, cb.esqueleto, cb.solido, cb.FAJA = D, ESC, esqueleto, solido, FAJA; grilla, tela, largo_de = cb.grilla, cb.tela, cb.largo_de
def telas(quemado=False):
    O = {}
    for nom, s in (('delante', 241), ('detras', 251)):
        G0 = grilla(nom); G = C.afina(G0, 3); a, b, _ = G.shape; T = C.caras(a, b)[1]; P = G.reshape(-1, 5); u, v = P[:, 3], P[:, 4]; al = largo_de(G0); s += 40 * quemado; fin_ = (1 - .30 * (.5 + .5 * ondas(u, 3.4, s + 4)) - .10 * np.abs(ondas(u, 13, s + 5))) if quemado else (1 - .05 * (.5 + .5 * ondas(u, 4.6, s + 4)) - .035 * np.abs(ondas(u, 19, s + 5)))
        g = np.minimum(np.minimum(u - .010 - .010 * ondas(v, 17, s), .990 - .010 * ondas(v, 15, s + 2) - u) * .8, fin_ - v)
        for a_, v0, an in (((.24, .60, .026), (.55, .56, .030), (.80, .66, .026)) if quemado else (((.66, .74, .020),) if nom == 'delante' else ((.34, .70, .022), (.72, .82, .016)))): g = np.minimum(g, np.abs(u - a_ - .03 * ondas(v, 7, int(a_ * 90))) - an * np.clip((v - v0) / .16, -1, 1.3))
        if quemado:
            for a_, b_, ra, rb, s2 in ((.68, .60, .08, .045, 3), (.30, .70, .07, .05, 4), (.46, .24, .06, .035, 5)): q = np.sqrt(((u - a_) / ra) ** 2 + ((v - b_) / rb) ** 2) + .55 * rn(np.stack([u * 16, v * 26, u * 0 + s2], 1), 1, s2); g = np.minimum(g, (q - 1) * .04)
        v2, t2, at = C.recorta(P[:, :3], T, g, np.c_[P[:, 3:], g]); O[nom] = [(v2, t2, at[:, 0], at[:, 1], at[:, 2])]
        if not quemado: P2, T3, gs = sello_en(G0, 0, .300 if nom == 'delante' else .36, .40, al, .108 if nom == 'delante' else .125, .0150); gs = np.minimum(gs, np.minimum(P2[:, 3] - .03, .97 - P2[:, 3])); v3, t3, at3 = C.recorta(P2[:, :3], T3, gs, P2[:, 3:]); O[nom].append((v3, t3, at3[:, 0], at3[:, 1]))
    return O
AGUA, AGUA_C, AGUA_H = c3(.200, .350, .312), c3(.365, .520, .465), c3(.066, .124, .115); CARBON, CARBON_C = c3(.052, .046, .045), c3(.185, .172, .165); CREMA = c3(.700, .640, .490); FUEGO, FUEGO_C, FUEGO_H = c3(1.0, .30, .045), c3(1.0, .56, .14), c3(.55, .070, .018)

# ---------------------------------------------------------------- la lumbre: rajas finas que siguen la chapa
def rajas(campo, L, dado=5, paso=.042):
    """L: [(desde, hacia dónde, largo, ancho)]. Un zigzag pegado a la superficie con sus ramas; da las cintas (V, N, T, calor 0 a 1) y los puntos por donde pasa, para tiznar alrededor."""
    r = np.random.default_rng(dado); O, Q = [], []
    def una(p, d, largo, ancho, rama=True):
        n = max(3, int(largo / paso)); P = [np.asarray(p, float)]; d = u_(np.asarray(d, float)); lado = r.choice((-1, 1))
        for i in range(n): nn = campo(P[-1][None])[1][0]; lat = u_(np.cross(d, nn)); lado = -lado; q = P[-1] + u_(d + lat * lado * r.uniform(.35, .85)) * paso * r.uniform(.8, 1.2); P.append(C.pega(q[None], campo, .0040)[0])
        P = np.array(P); P[0] = C.pega(P[:1], campo, .0040)[0]; N = campo(P)[1]; t = np.linspace(0, 1, len(P)); an = ancho * (1 - .85 * t ** 1.3) / 2; tg = u_(np.gradient(P, axis=0)); la = u_(np.cross(tg, N)); V = np.stack([P - la * an[:, None], P + la * an[:, None]], 1).reshape(-1, 3); T = np.array([x for i in range(len(P) - 1) for x in ((2 * i, 2 * i + 1, 2 * i + 2), (2 * i + 1, 2 * i + 3, 2 * i + 2))], np.int32); n_ = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (n_ * np.repeat(N, 2, 0)[T[:, 0]]).sum() > 0 else T[:, ::-1]; O.append((V, np.repeat(N, 2, 0), T, np.repeat(1 - .85 * t, 2))); Q.append(P)
        if rama:
            for j in r.choice(np.arange(1, n), min(2, n - 1), False): una(P[j], u_(d + 1.0 * u_(np.cross(d, N[j])) * r.choice((-1, 1))), largo * .42, ancho * .62, False)
    for q in L: una(*q)
    V, N, T = junta([o[:3] for o in O]); return V, N, T, np.concatenate([o[3] for o in O]), np.concatenate(Q)
def lumbre(k): k = np.clip(k, 0, 1); return mez(mez(FUEGO_H, FUEGO, sm(0, .45, k)), FUEGO_C, sm(.5, 1, k)), np.stack([.5 + 0 * k, 0 * k, 0 * k, .34 + .36 * k], 1)

# ---------------------------------------------------------------- las cosas
def alabarda():
    """La alabarda corta: el asta con sus platinas, la hoja ancha con el canto pelado, el pico de atrás y la punta."""
    h0 = LARGO_ARMA - .36; y = np.linspace(-.560, h0 + .02, 8); V, N, T, uv = C.tubo_malla(np.stack([0 * y, y, 0 * y], 1), .0185, 6); O = [(V, T, mez(es.MADERA * .8, es.MADERA_C * .9, .5 + .5 * rn(V, (50, 6, 50), 4, 2)), (.8, 0, 0, 0), 60)]
    def hoja(P, grueso, filo): v, t = C.extruye(P, grueso); V = np.stack([v[:, 2], v[:, 1] + h0, v[:, 0]], 1); b = filo(v[:, 0], v[:, 1]); K = mez(mez(ACERO * .85, OXIDO * .9, sm(.0, .5, rn(V, 24, 31, 2)) * .5), ACERO_C * 1.05, b); O.append((V, t, K, np.stack([.42 - .12 * b, .7 + 0 * b, 0 * b, 0 * b], 1), 30))
    hoja([(.016, -.120), (.062, -.112), (.128, -.185), (.236, -.150), (.272, -.030), (.262, .090), (.190, .172), (.086, .098), (.016, .104)], .020, lambda x, y: sm(.17, .235, x)); hoja([(-.016, .066), (-.090, .080), (-.205, -.052), (-.118, .004), (-.016, -.044)], .020, lambda x, y: sm(-.13, -.19, x)); V, T = C.loft([[N_(a * r1, y_, b * r2) for a, b in ((0, 1), (1, 0), (0, -1), (-1, 0))] for y_, r1, r2 in ((h0 + .08, .018, .020), (h0 + .13, .011, .030), (h0 + .355, .002, .003))]); O.append((V, T, mez(ACERO, ACERO_C, sm(h0 + .08, h0 + .3, V[:, 1])), (.40, .7, 0, 0), 24)); V, N, T, _ = C.tubo_malla(np.array([[0, h0 + q, 0] for q in (-.205, -.13, .02, .115)]), [.0230, .0270, .0290, .0220], 6); O.append((V, T, ACERO * .7, (.5, .65, 0, 0), 50)); V, N, T, _ = C.tubo_malla(np.array([[0, q, 0] for q in (-.590, -.530, -.500)]), [.008, .0230, .0230], 6); O.append((V, T, ACERO * .7, (.5, .65, 0, 0), 50)); V, N, T, _ = C.tubo_malla(np.array([[0, q, 0] for q in np.linspace(-.10, .10, 4)]), .0225, 6); O.append((V, T, CUERO, (.8, 0, 0, 0), 60)); return O
def tabla(estilo):
    """El pavés en su propio sentido (Y arriba, Z hacia afuera, el origen en la manija). estilo: 'sello', 'quemado' o 'porton'. Da la madera (V, N, T, K, M) y, del quemado, por dónde lo cruza la lumbre."""
    po = estilo == 'porton'; qu = estilo == 'quemado'; a = PAN / 2; anc = lambda y: a * (.91 + .09 * np.clip(y / PAL, 0, 1)) if not po else a * 1.02 + 0 * y; top = (lambda q: 1.03 + .47 * np.sqrt(np.clip(1 - ((q + 1) / 2.04) ** 2, 0, 1)) ** 1.15) if po else (lambda q: PAL - .085 * q * q); bot = lambda q: .012 + .028 * np.clip((np.abs(q) - .72) / .28, 0, 1) ** 2 * (not po)
    z = (lambda x, y: 0 * x - .012 * (x / a) ** 2) if po else (lambda x, y: -.055 * (x / a) ** 2 + .050 * sm(.150, .082, np.abs(x)) * (1 - .30 * sm(.8, PAL, y))); qs = np.array([-1, -.635, -.607, -.593, -.565, -.235, -.207, -.193, -.165, .165, .193, .207, .235, .565, .593, .607, .635, 1]) if po else np.array([-1, -.84, -.66, -.50, -.38, -.21, 0, .21, .38, .50, .66, .84, 1]); nv = 13 if po else 22
    def grilla_(qs, nv, atras=0.0): u, v = np.meshgrid(qs, np.linspace(0, 1, nv), indexing='ij'); Y = bot(u) + (top(u) - bot(u)) * v; X = u * anc(Y); P = np.stack([X, Y, z(X, Y) - atras], -1).reshape(-1, 3); return P, C.caras(len(qs), nv)[1], u.ravel(), v.ravel()
    roto = (lambda P: .60 * (a - P[:, 0]) + .80 * (PAL - P[:, 1]) - .150 - .030 * np.abs(ondas(P[:, 0] - P[:, 1], 16, 61)) - .016 * ondas(P[:, 0], 40, 62)) if qu else (lambda P: np.ones(len(P))); O = []; mad = lambda V, s: mez(es.MADERA * .9, es.MADERA_C, .4 + .5 * rn(V, (30, 3, 30), s, 2))
    P, T, u, v = grilla_(qs, nv); P, T, at = C.recorta(P, T, roto(P), np.c_[u, v]) if qu else (P, T, np.c_[u, v]); u = at[:, 0]; N = C.normales_de(P, T); T, N = (T, N) if N[:, 2].mean() > 0 else (T[:, ::-1], -N); n1, n2, n3 = rn(P, 5, 71, 3), rn(P, 19, 72, 2), rn(P, (44, 5, 44), 73, 2); ab = sm(.30, .0, P[:, 1] + .08 * n1); lo = np.minimum(1 - np.abs(u), np.minimum(top(u) - P[:, 1], P[:, 1]) / a)
    if po: jun = np.min(np.abs(np.abs(u)[:, None] - [[.193, .207, .593, .607]]), 1) < .003; tab = np.round((u + .8) / .4); K = mad(P, 74) * (1.12 + .26 * np.sin(tab * 2.7 + 1))[:, None]; K = mez(K, AGUA * 1.05, sm(.0, .20, n1 * .6 + n2 * .5 + .07) * .80); P[:, 2] += .006 * np.sin(tab * 4.1); K = mez(K, c3(.028, .022, .019), jun * .95); P[jun, 2] -= .008
    elif qu: K = mez(CARBON, CARBON_C, sm(.05, .5, n2 * .6 + n1 * .5)); K = mez(K, AGUA_H, sm(.12, .45, n1) * .6)
    else: K = mez(mez(AGUA, AGUA_C, sm(-.2, .45, n1 + .3 * n2)), AGUA_H, sm(.05, .5, -n1) * .45); pe = sm(.10, .30, n2 * .55 + n1 * .45 + .40 * sm(.14, .0, lo) - .06); K = mez(K, mad(P, 74) * 1.05, pe); K = mez(K, CREMA * .92, (sm(.075, .085, lo) * sm(.170, .160, lo)) * (1 - pe) * .0)
    K = K * (1 + .10 * n3)[:, None]; K = mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, n2)), ab * .85); O.append((P, N, T, K, np.tile([.80, 0, .02, 0], (len(P), 1))))
    P, T, u, v = grilla_(np.linspace(-1, 1, 6), 7, .026); P, T, _ = C.recorta(P, T, roto(P), u) if qu else (P, T, u); N = C.normales_de(P, T); T, N = (T, N) if N[:, 2].mean() < 0 else (T[:, ::-1], -N); O.append((P, N, T, mad(P, 75) * (.45 if qu else .8), np.tile([.85, 0, .02, 0], (len(P), 1))))
    # el aro de hierro del borde, los travesaños y la manija
    B = [(1.0, t) for t in np.linspace(0, 1, 9)] + [(q, 1.0) for q in np.linspace(1, -1, 13)[1:-1]] + [(-1.0, t) for t in np.linspace(1, 0, 9)] + [(q, 0.0) for q in np.linspace(-1, 1, 5)[1:-1]]; bo = []
    for q, t in B: y = bot(q) + (top(q) - bot(q)) * t; x = q * anc(y); bo.append((x, y, z(x, y) - .012))
    bo = np.array(bo); si = roto(bo) > .004
    if qu: i0 = int(np.argmin(si)); bo = np.roll(bo, -i0, 0); si = np.roll(si, -i0); bo = bo[np.argmax(si):]; bo = bo[roto(bo) > .004]
    if not po: V, N, T, _ = C.tubo_malla(bo, .0175, 5, abierto=qu, punta=qu); K, M = pinta_acero(V, N, T, np.full(len(V), 1), 76, .0 if qu else .55, .95); O.append((V, N, T, K * (.55 if qu else .95), M))
    def cajita(x0, x1, y0, y1, z0, z1, K, M=(.8, 0, .02, 0)): p = np.array([(x, y, w) for x in (x0, x1) for y in (y0, y1) for w in (z0, z1)], float); t = np.array([(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1), (2, 3, 7), (2, 7, 6), (1, 5, 7), (1, 7, 3), (0, 2, 6), (0, 6, 4)], np.int32); V, N, T = C.cantos(p, t, 30)[:3]; O.append((V, N, T, np.tile(np.asarray(K, float), (len(V), 1)), np.tile(np.asarray(M, float), (len(V), 1))))
    for y in (.36, 1.26 if not po else .92): cajita(-.27, .27, y - .032, y + .032, z(.25, y) - .062, z(.25, y) - .030, es.MADERA * (.35 if qu else .65))
    V, N, T, _ = C.tubo_malla(np.array([(0, AGA - .150, -.020), (0, AGA - .125, -FON), (0, AGA - .05, -FON), (0, AGA + .05, -FON), (0, AGA + .125, -FON), (0, AGA + .150, -.020)]), .0140, 5); O.append((V, N, T, np.tile(CUERO * .9, (len(V), 1)), np.tile([.7, 0, 0, 0], (len(V), 1))))
    if po:                                                                                             # las bisagras largas, la aldaba y los clavos
        for y, l in ((.30, .60), (.86, .58)):
            P2 = [(.36, -.030), (.36, .030), (.36 - l * .72, .022), (.36 - l * .80, .060), (.36 - l * .90, .040), (.36 - l, .0), (.36 - l * .90, -.040), (.36 - l * .80, -.060), (.36 - l * .72, -.022)]; v, t = C.extruye(P2, .014); V, N, T = C.cantos(v + N_(0, y, .008), t, 30)[:3]; K, M = pinta_acero(V, N, T, np.full(len(V), 0), 77, .3, .9); O.append((V, N, T, K * .8, M))
        V, N, T, _ = C.tubo_malla(np.array([(-.185 + .070 * math.sin(t), 1.030 - .070 * math.cos(t) - .02, .030 + .006 * math.cos(t)) for t in np.linspace(0, 2 * math.pi, 15)[:-1]]), .0125, 5, abierto=False, punta=False); K, M = pinta_acero(V, N, T, np.full(len(V), 2), 78, .4, .3); O.append((V, N, T, K, M)); k = suelto(); k.huevo((-.185, 1.090, .010), (.040, .040, .030), k=.0); V, N, T, _ = k.malla(.008); V, T, _, _ = C.reduce(V, T, 60); N = C.normales_de(V, T); K, M = pinta_acero(V, N, T, np.full(len(V), 2), 79, .4, .3); O.append((V, N, T, K, M))
    else:                                                                                              # el sello grande, en relieve
        g = np.linspace(-.25, .25, 46); X, Y = (w.ravel() for w in np.meshgrid(g, g, indexing='ij')); y0 = .905; radio, gr = .205, .0270; r = np.hypot(X, Y); y_ = Y / radio; an = np.where(y_ < -.05, .42 * np.sqrt(np.maximum(0, 1 - ((y_ + .05) / .52) ** 2)), .42 * np.clip(1 - (y_ + .05) / .78, 0, 1) ** 1.25); w = np.maximum(gr / 2 - np.abs(r - radio), (an - np.abs(X / radio - .10 * np.clip(y_, 0, 1))) * radio); P = np.stack([X, Y + y0, z(X, Y + y0) + .0065], 1)
        tj = np.array([(-.24, 1.18, -.02, 1.05, .010), (.12, .62, .29, .47, .012), (-.30, .50, -.14, .60, .009), (.05, 1.33, .20, 1.22, .009), (-.10, .30, .04, .23, .010), (.22, 1.10, .31, .96, .009)]); cv_, ct_ = [], []
        for x0, y1, x1, y2, an_ in tj: d_ = u_(N_(x1 - x0, y2 - y1, 0)); m_ = N_((x0 + x1) / 2, (y1 + y2) / 2, 0); l_ = math.hypot(x1 - x0, y2 - y1) / 2; n_ = N_(-d_[1], d_[0], 0); q_ = np.array([m_ + d_ * t * l_ + n_ * w_ * an_ for t, w_ in ((-1, 0), (-.4, -1), (-.4, 1), (.3, -1), (.3, 1), (1, 0))]); q_[:, 2] = z(q_[:, 0], q_[:, 1]) + .0080; ct_.append(np.array([(0, 1, 2), (1, 3, 4), (1, 4, 2), (3, 5, 4)], np.int32) + 6 * len(cv_)); cv_.append(q_)
        cv_, ct_ = np.concatenate(cv_), np.concatenate(ct_); O.append((cv_, np.tile([0, 0, 1.0], (len(cv_), 1)), ct_ if np.cross(cv_[ct_[0][1]] - cv_[ct_[0][0]], cv_[ct_[0][2]] - cv_[ct_[0][0]])[2] > 0 else ct_[:, ::-1], np.tile(es.MADERA * .45 if not qu else c3(.020, .017, .016), (len(cv_), 1)), np.tile([.9, 0, 0, 0], (len(cv_), 1))))
        for x0, y1, dx, dy, l_ in (((.215, .560, .10, .30, .30), (.262, .700, -.05, .22, .17)) if not qu else ()):
            d_ = u_(N_(dx, dy, .85)); p_ = N_(x0, y1, z(x0, y1)); V, N, T, _ = C.tubo_malla(np.array([p_ - d_ * .02, p_ + d_ * l_]), .0085, 4); O.append((V, N, T, np.tile(es.MADERA_C * .8, (len(V), 1)), np.tile([.8, 0, 0, 0], (len(V), 1))))
            if l_ > .2:
                for g_ in (0, math.pi / 2): sd = u_(np.cross(d_, N_(math.cos(g_), math.sin(g_), .1))); q_ = np.array([p_ + d_ * (l_ - .11), p_ + d_ * (l_ - .09) + sd * .030, p_ + d_ * l_ + sd * .026, p_ + d_ * (l_ - .01), p_ + d_ * (l_ - .09) - sd * .030, p_ + d_ * l_ - sd * .026]); t_ = np.array([(0, 1, 2), (0, 2, 3), (0, 5, 4), (0, 3, 5)], np.int32); t_ = np.concatenate([t_, t_[:, ::-1]]); O.append((q_, np.tile(np.cross(sd, d_), (6, 1)), t_, np.tile(c3(.42, .40, .36), (6, 1)), np.tile([.85, 0, .2, 0], (6, 1))))
        if qu: w = np.minimum(np.minimum(w, roto(P)), .02 + .06 * rn(P, 12, 63, 2))
        v, t, _ = C.recorta(P, C.caras(46, 46)[1], w, X); v, t, _, _ = C.reduce(v, t, 300); N = C.normales_de(v, t); t, N = (t, N) if N[:, 2].mean() > 0 else (t[:, ::-1], -N); K = np.tile((CREMA if not qu else CARBON_C * 1.1), (len(v), 1)) * (1 + .20 * rn(v, 15, 64, 2))[:, None]; K = mez(K, LATON * 1.1, .30 if not qu else 0); O.append((v, N, t, K, np.tile([.62, .15, 0, 0], (len(v), 1))))
    Vs, Ns, Ts, Ks, Ms = [], [], [], [], []; N0 = 0
    for v, n, t, K, M in O: Vs.append(v - N_(0, AGA, -FON)); Ns.append(n); Ts.append(np.asarray(t) + N0); Ks.append(np.clip(K, 0, 1)); Ms.append(M); N0 += len(v)
    X = tuple(np.concatenate(x) for x in (Vs, Ns, Ts, Ks, Ms)); fz = lambda P: (np.asarray(P, float).reshape(-1, 3)[:, 2] - FON - z(np.asarray(P, float).reshape(-1, 3)[:, 0], np.asarray(P, float).reshape(-1, 3)[:, 1] + AGA), np.tile([0, 0, 1.0], (len(np.asarray(P, float).reshape(-1, 3)), 1))); fz.sello = 0 if po else len(O[-1][2]); return X, fz

# ---------------------------------------------------------------- los huesos y el armado
def huesos_completos():
    e, base = esqueleto(); c = C.Carne(e.copia(), base, ESC); g = lambda M: qnor(cu.qdem(M)); B, RP = paves_en(); e.agrega('escudo', 'hand_l', B + RP @ N_(0, AGA, -FON), g(RP)); o, A = lugar_puno(c, -1, KG); e.agrega('arma_r', 'hand_r', o, g(A))
    h, R, k = marco_yelmo(c, KS); e.agrega('luz_ojos', 'Head', h((0, -.004, .20)), None); hs, _, _ = marco_sombrero(c, KS, ATRAS); e.agrega('luz_velas', 'Head', hs((0, .16, .02)), None)
    for nom, col in (('delante', 'fg'), ('detras', 'hi')):
        G = grilla(nom)[..., :3]; FA = FAJA[nom]
        for k_, u in zip(col, (.27, .73)): e.cadena(f'tela_{k_}', 'pelvis', np.array([G[int(round(u * (NT[0] - 1))), int(round(v * (NT[1] - 1)))] for v in (FA + .04, FA + .22, FA + .40, .97)]))
    return e
RAJAS = {'sombrero': [((.55, .10, .85), (-.35, .55, -.65), .30, .024)], 'sombrero_r': [((.80, .35, .55), (-.45, .50, -.55), .32, .028)], 'hombrera_r': [((-.55, .45, .75), (-.10, -.75, -.30), .22, .024)], 'hombrera_l': [((.55, .75, .30), (.25, -.45, .75), .20, .022)], 'avambrazo_r': [((-.65, .60, .25), (.05, -.20, .95), .16, .017)],
    'codera_l': [((.80, .30, .30), (-.10, -.90, .20), .12, .016)], 'rodillera_l': [((.25, .35, .95), (.10, -.95, .15), .13, .018)], 'greba_l': [((.30, .55, .80), (-.05, -1.0, .10), .24, .020)], 'greba_r': [((-.35, .50, .75), (.15, -1.0, .10), .22, .019)]}
def armar(cuaja=True):
    from scipy.spatial import cKDTree
    Z = np.load(f'{D}/carne.npz'); esq = huesos_completos(); nb = len(esq.n); todos = np.arange(nb); post, base = esqueleto(); c = C.Carne(post, base, ESC); L = []; TT, QQ = esq.mundo(); Mm = lambda b: (TT[esq.i[b]], qmat(QQ[esq.i[b]])); TE = telas(); TQ = telas(True); cubre = cKDTree(np.concatenate([w[0][0][w[0][3] < .42] for w in TE.values()])); BR = []; FU = {p[0]: p for p in PIEZAS}
    def brasas(nom, V, N, hueso, parte, grupo, li, dado):
        """Las rajas de una chapa: la cinta que alumbra (grupo 15 y, si la pieza es de una variante, solo con ella) y cuánto se tizna alrededor."""
        cc = C.Carne(post, base, ESC); FU[nom][5](cc); ca = campo_de(cc); L2 = [(V[np.argmax((V - V.mean(0)) @ u_(N_(*u)))] if np.ndim(u) == 1 and abs(np.linalg.norm(u) - 1) < .35 else N_(*u), d, l, an) for u, d, l, an in li]; v, n, t, q, P = rajas(ca, L2, dado); K, M = lumbre(q); BR.append((nom, v, n, t, K, M, hueso, parte, grupo)); return np.exp(-(cKDTree(P).query(V)[0] / .026) ** 2)
    for i, (n, b, p, g, meta, _, pin) in enumerate(PIEZAS):
        V, N, T, tg = (Z[a + n] for a in 'VNTg')
        if n == 'oscuro': L.append(Masa(n, V, N, T, c3(.016, .012, .012), (.95, 0, 0, 0), C.uno(len(V), esq.i[b]), p, g, 1, meta, None, liviana=.5)); continue
        V = V + N * (.0012 * rn(V, 40, 900 + i, 2) * (tg == 0))[:, None]; N = f.normales_malla(V, T); K, M = pinta_acero(V, N, T, tg, 940 + 7 * i, **{**dict(verdin=.30, oxido=.80), **pin}); cui = np.where(tg == 0, .7, 1.1)
        if n in RAJAS: tz = brasas(n, V, N, b, p, g, RAJAS[n], 40 + i); K = mez(K, CARBON * .8, tz * .92); M = M * np.stack([1 + 0 * tz, 1 - tz, 1 + 0 * tz, 1 + 0 * tz], 1); cui = cui + .5 * tz
        if n == 'coraza': co = w_c = c.w('spine_03', (.080, 1.395, .175)); tz = brasas(n, V, N, b, p, g, [(co, d, l, .026) for d, l in (((.5, .8, .1), .13), ((-.9, .3, .1), .15), ((.2, -1, .1), .17))], 77); K = mez(K, CARBON * .7, np.clip(tz * 1.2, 0, 1)); d = cubre.query(V)[0]; V = V - N * (.014 * sm(.050, .024, d))[:, None]
        L.append(Masa(n, V, N, T, K, M, C.uno(len(V), esq.i[b]), p, g, 1, meta, cui, color=.012, liviana={'sombrero': .40, 'guante': .24}.get(n.split('_')[0], .28)))
        if n == 'sombrero':                                                                            # el mismo sombrero, colgado a la espalda del barboquejo
            h, R, e = marco_sombrero(c, KS, ATRAS); Rt = c.giro_w('spine_03'); y = u_(Rt @ N_(-.10, .34, -.94)); z = u_(Rt @ N_(.06, -.94, -.30)); z = u_(z - y * (z @ y)); A = np.stack([np.cross(y, z), y, z], 1); o = c.w('spine_03', (.015, 1.330, -.232)); V2 = (V - h((0, .020, 0))) @ R @ A.T + o; L.append(Masa('sombrero_e', V2, N @ R @ A.T, T, K, M, C.uno(len(V), esq.i['spine_03']), 0, 3, 1, meta, cui, color=.012, liviana=.34))
    for n, s, fn in MALLAS:
        V, N, T, tg = (Z[a + n] for a in 'VNTg'); cm = C.Carne(post, base, ESC); fn(cm); l = 'l' if s == 1 else 'r'; I, W = C.pesos_carne(V, cm, ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'thigh_l', 'calf_l', 'thigh_r', 'calf_r'] if s is None else ['Head', 'neck_01', 'spine_03', 'clavicle_l', 'clavicle_r'] if s == 2 else [f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}']); K, M = pinta_malla(V, N, T, 990 + len(n)); K = np.where((tg == 4)[:, None], K * .25, K) if s == 2 else K; L.append(Masa(n, V, N, T, K, M, (I, W), 1 if s == 2 else C.parte_de(T, I, W, esq), 0, 1, {None: 520, 2: 520}.get(s, 230), None, color=.02, liviana=.28))
    # el tabardo: el de siempre con su sello, y el quemado, que sigue ardiendo por la orilla
    for nom in ('delante', 'detras'):
        fuera_ = N_(0, 0, 1.0 if nom == 'delante' else -1.0); s0 = 960 if nom == 'delante' else 970
        for g, X in ((4, TE), (5, TQ)):
            v, t, u, x, bo = X[nom][0]; N = C.normales_de(v, t); N, t = (N, t) if (N @ fuera_).mean() > 0 else (-N, t[:, ::-1]); I = C.mejores(cb.pesos_tabardo(esq, v, nom, u, x), todos); rig = np.clip(1.15 - 1.1 * x, .15, 1); K, M = pinta_paño(v, N, t, x, AGUA, AGUA_C, AGUA_H, s0, .8 if g == 4 else .3)
            hu = np.exp(-(np.hypot((u - .655) * .40, (x - .155) * 1.05) / .062) ** 4) if nom == 'delante' else 0 * x; K = mez(K, CARBON, np.clip(hu * 1.6, 0, 1) * .9)
            if g == 5: q = sm(.115, .015, bo + .03 * rn(v, 16, s0 + 8, 2)); K = mez(K, CARBON, np.clip(q + .55 * sm(.45, .95, x), 0, 1) * .94); ar = np.exp(-(np.maximum(bo, 0) / .0055) ** 2) * sm(-.15, .25, rn(v, 13, s0 + 9, 2)) * sm(.40, .55, x); K = mez(K, FUEGO, ar); M[:, 3] = np.maximum(M[:, 3], .62 * ar)
            L.append(Masa(f'tabardo_{nom}_{g}', v, N, t, K, M, I, 10, g, rig, 500, None if g == 4 else 1 + 1.2 * ar, color=.006, borde=30.0, liviana=.26))
        v2, t2, u2, x2 = TE[nom][1]; N2 = C.normales_de(v2, t2); N2, t2 = (N2, t2) if (N2 @ fuera_).mean() > 0 else (-N2, t2[:, ::-1]); K = CREMA * (1 + .22 * rn(v2, 20, s0 + 3, 2))[:, None]; K = mez(K, AGUA_H, sm(.05, .5, rn(v2, 9, s0 + 4, 3)) * .45); L.append(Masa(f'sello_{nom}', v2 + N2 * .0055, N2, t2, np.clip(K, 0, 1), (.85, 0, .1, 0), C.mejores(cb.pesos_tabardo(esq, v2, nom, u2, x2), todos), 10, 4, np.clip(1.15 - 1.1 * x2, .15, 1), 190, None, color=.004, borde=90.0, liviana=.42))
    # la alabarda y los tres pavés
    o, A = Mm('arma_r'); V, N, T, K, M = C.junta_piezas(alabarda(), o, A); L.append(Masa('alabarda', V, N, T, K, M, C.uno(len(V), esq.i['arma_r']), 11, 0, 1, 9999, liviana=.46)); o, A = Mm('escudo')
    for est, g in (('sello', 6), ('quemado', 7), ('porton', 8)):
        (V, N, T, K, M), fz = tabla(est)
        if g == 7:
            v, n, t, q, P = rajas(fz, [(N_(.23, .285, 0), (-.55, -.80, 0), .62, .034), (N_(.02, -.06, 0), (-.85, .35, 0), .34, .026), (N_(.10, .06, 0), (.75, -.55, 0), .28, .024), (N_(-.12, -.42, 0), (.35, -.9, 0), .26, .022)], 21, .055); tz = np.exp(-(cKDTree(P).query(V)[0] / .040) ** 2); K = mez(K, c3(.024, .018, .017), tz * .9); K2, M2 = lumbre(q); BR.append(('paves', v @ A.T + o, n @ A.T, t, K2, M2, 'escudo', 11, 7))
        corte = len(T) - (0 if g == 8 else fz.sello)                                                    # el sello va aparte: si no, al aligerar se le mezcla con la tabla
        for nom, t_, li in ((f'paves_{est}', T[:corte], .50 if g != 8 else .55), (f'emblema_{est}', T[corte:], .50)):
            if len(t_): us = np.unique(t_); mp = np.full(len(V), -1); mp[us] = np.arange(len(us)); L.append(Masa(nom, V[us] @ A.T + o, N[us] @ A.T, mp[t_].astype(np.int32), K[us], M[us] if np.ndim(M) == 2 else M, C.uno(len(us), esq.i['escudo']), 11, g, 1, 9999, None, color=.07, borde=90.0, liviana=li))
    # los ojos y la lumbre: todo en el grupo 15, que se apaga al morir (las de una pieza que cambia van con la pieza)
    V, N, T = (Z[a + 'ojos'] for a in 'VNT'); L.append(Masa('ojos', V, N, T, FUEGO_C, (.4, 0, 0, 1.0), C.uno(len(V), esq.i['Head']), 1, 15, 1, 36, None, liviana=.7))
    for nom, v, n, t, K, M, hu, pa, g in BR: L.append(Masa(f'raja_{nom}', v, n, t, K, M, C.uno(len(v), esq.i[hu]), pa, g or 15, 1, 9999, liviana=1))
    # las velas del ala
    h, R, e = marco_sombrero(c, KS, ATRAS); cs = C.Carne(post, base, ESC); sombrero(cs, KS, ATRAS); campo = campo_de(cs); Fo = []
    for a, u, ra, n, la, cab in ((.62, .56, .044, 4, .09, [(0, .010, .074), (.034, -.016, .040)]), (1.75, .52, .040, 4, .10, [(0, 0, .052)]), (2.85, .56, .044, 4, .10, [(0, 0, .082), (-.030, .020, .046)]), (4.15, .54, .036, 3, .08, [(0, 0, .044)]), (5.45, .60, .040, 4, .10, [(0, 0, .064)])): r_, y_ = ala_de(a, u); Fo.append((h((r_ * 1.02 * math.sin(a), y_ + .012, -.006 + r_ * 1.10 * math.cos(a))), ra, n, la, cab))
    k = suelto(); F = cera_en(k, campo, Fo, 6, True); V, N, T, _ = k.malla(.0046); K, M = pinta_cera(V, N, T, 985); L.append(Masa('cera', V, N, T, K, M, C.uno(len(V), esq.i['Head']), 1, 9, 1, 560, None, color=.02, liviana=.30)); V, N, T, K = llamas(F, .92); L.append(Masa('llamas', V, N, T, K, (.5, 0, 0, 1.0), C.uno(len(V), esq.i['Head']), 1, 10, 1, 9999, liviana=.5))
    # los cortes
    for p, b, b2, ej, r in ((1, 'neck_01', 'spine_03', (0, 1, 0), .062), (2, 'upperarm_l', 'clavicle_l', None, .056), (3, 'lowerarm_l', 'upperarm_l', None, .048), (4, 'upperarm_r', 'clavicle_r', None, .056), (5, 'lowerarm_r', 'upperarm_r', None, .048), (6, 'thigh_l', 'pelvis', None, .076), (7, 'calf_l', 'thigh_l', None, .056), (8, 'thigh_r', 'pelvis', None, .076), (9, 'calf_r', 'thigh_r', None, .056)):
        x = qmat(QQ[esq.i[b]])[:, 1] if ej is None else N_(*ej); x = -x if ej is None else x
        for hu, sg in ((b2, -1), (b, 1)): V, N, T, co = C.tapa(TT[esq.i[b]], x * sg, r * ESC, .017, p + 20); L.append(Masa(f'tapa{p}', V, N, T, co, (.55, 0, .05, 0), C.uno(len(V), esq.i[hu]), 100 + p, 0, 1, 40, liviana=.6, color=.02))
    if cuaja:
        for m in L: m.cuaja()
        fuera = ('tapa', 'raja', 'ojos', 'llamas'); viste = lambda gs: [m for m in L if not m.nombre.startswith(fuera) and int(m.grupo[0]) in (0, *gs)]; C.oclusion_j(viste((1, 4, 6)))
        for gs, so in (((2, 5, 7), (2, 5, 7)), ((3, 4, 8), (3, 8)), ((1, 4, 6, 9), (9,))): C.oclusion_j(viste(gs), solo=[m.nombre for m in L if int(m.grupo[0]) in so and not m.nombre.startswith(fuera)])
        for m in L:
            if m.nombre.startswith(('raja', 'ojos', 'llamas')): j = list(m.j); j[6] = np.ones(len(j[0])); m.j = tuple(j)
    return L, esq
GRUPOS = {1: 'el sombrero de ala ancha', 2: 'el sombrero mordido', 3: 'el sombrero colgado a la espalda', 4: 'tabardo verde agua con el sello', 5: 'tabardo quemado', 6: 'pavés del sello', 7: 'pavés quemado y rajado', 8: 'la hoja del portón de la abadía', 9: 'cera y velas en el ala', 10: 'las llamas de las velas', 15: 'la lumbre de las rajas y los ojos'}
VARIANTES = [dict(n='portero', grupos=[1, 4, 6, 15], peso=4), dict(n='quemado', grupos=[2, 5, 7, 15], peso=3), dict(n='porton', grupos=[3, 4, 8, 15], peso=2), dict(n='cirios', grupos=[1, 4, 6, 9, 10, 15], peso=1, talla=1.05)]
CUELGAN = {f'tela_{a}': dict(rigidez=30, peso=1.2, viento=.35, freno=.45, fija=True) for a in 'fghi'}
CAD = {f'tela_{a}': dict(dureza=.10, freno=3.0, radio=.030, tope=-.02, arrastre=.6) for a in 'fghi'}
CAPS = [('thigh_l', 'calf_l', .100), ('calf_l', 'foot_l', .076), ('thigh_r', 'calf_r', .100), ('calf_r', 'foot_r', .076), ('pelvis', 'spine_01', .170)]
def paso_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)

ALTO, FICHA_ID = 2.0, 'guardia_corrupto'; ORDEN = ('quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'rodear_l', 'rodear_r', 'atacar_1', 'atacar_2', 'embestir', 'bloquear', 'guardia_rota', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2')
FICHA = dict(
    talla=1.0, alto=1.95, peso=1.7, grupos=GRUPOS, nota='El guardia de la puerta de la abadía. El pavés es un hueso (escudo) que cuelga de la mano izquierda y se planta delante: de frente no pasa nada. Mientras la lógica diga guardia rota, va guardia_rota en bucle.',
    variantes=VARIANTES, luces=dict(luz_ojos=dict(color=[1.5, .48, .10], alcance=4.0, tipo='brasa', grupo=15), luz_velas=dict(color=[3.4, 1.55, .45], alcance=8.5, tipo='vela', grupo=10, nota='solo el de los cirios')), apagaAlMorir=[10, 15],
    acciones=dict(quieto=paso_('quieto', .28), espera=paso_('quieto_2', .3, cada=[7, 16], nota='golpea dos veces el pavés con el asta y escucha si alguien contesta'), alerta=paso_('alerta', .10),
        atacar=[paso_('atacar_1', .10, prob=3, nota='se asoma y estoca por encima del pavés'), paso_('atacar_2', .10, prob=2, nota='empuja con el pavés')], embestir=paso_('embestir', .10, nota='carga detrás del pavés'), bloquear=paso_('bloquear', .04, nota='el golpe que para el pavés'), guardia_rota=paso_('guardia_rota', .08, nota='bucle: el pavés tumbado a un costado y el pecho abierto'),
        herido=dict(frente=paso_('herido_f', .05), espalda=paso_('herido_b', .05)), aturdido=paso_('aturdido', .2), morir=[paso_('morir_1', .1), paso_('morir_2', .1)]),
    marchas=[dict(clip='caminar', hasta=3.4), dict(clip='correr', desde=3.4)], mezclaMarchas=.20)

if __name__ == '__main__':
    import pickle; q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; ar = sys.argv[2:]
    if q == 'carne':
        solo = ar[0].split(',') if ar else None; Z = carne(solo=solo); X = [tuple(Z[a + p[0]] for a in 'VNTg') for p in PIEZAS if p[3] != 2] + [tuple(Z[a + m[0]] for a in 'VNTg') for m in MALLAS]; esq, base = esqueleto(); B, RP = paves_en(); (V, N, T, K, M), _ = tabla('sello'); X.append((V @ RP.T + B + RP @ N_(0, AGA, -FON), N @ RP.T, T, K)); o, A = lugar_puno(C.Carne(esq, base, ESC), -1, KG); V, N, T, K, M = C.junta_piezas(alabarda(), o, A); X.append((V, N, T, K)); C.crudo(X, f'{D}/carne.png', k=5)
    if q == 'cosas':
        X = [];
        for i, e_ in enumerate(('sello', 'quemado', 'porton')): (V, N, T, K, M), _ = tabla(e_); print(e_, len(T)); X.append((V + N_(.95 - .95 * i, AGA, 0), N, T, K))
        V, N, T, K, M = C.junta_piezas(alabarda()); print('alabarda', len(T)); X.append((V[:, [2, 1, 0]] * [-1, 1, 1] + N_(-1.55, .6, 0), N[:, [2, 1, 0]] * [-1, 1, 1], T, K)); C.crudo(X, f'{D}/cosas.png', k=5)
    if q == 'tela':
        if 'ver' not in ar: tela()
        X = telas('quemado' in ar); print({k: [len(w[1]) for w in v] for k, v in X.items()}); V, T = malla_junta(solido(), .007, 60000); C.crudo([(V, C.normales_de(V, T), T, (.55, .58, .62))] + [(w[0], C.normales_de(w[0], w[1]), w[1], co) for v in X.values() for w, co in zip(v, ((.30, .50, .44), (.8, .72, .5)))], f'{D}/tela.png', k=5, chico=False)
    if q == 'armar':
        L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L}); print(len(esq.n), 'huesos')
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(*X[:3], X[3], X[4], f'{D}/v_{v["n"]}.png', k=5, tam=(92, 116), pie=(46, 100))
    if q == 'exportar': import guardia_corrupto_clips as oc; mo = sys.modules['__main__']; oc.exporta(mo, oc.Guardia, ar[0].split(',') if ar else None)
    if q == 'retrato': L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); v = next(v for v in VARIANTES if v['n'] == (ar[0] if ar else 'portero')); m, t = (ar[1] if len(ar) > 1 else 'quieto:0.3').split(':'); X = lector()(SALE); k, r, qq = X.clips[m]; i = min(int(float(t) * k['fps']), k['cuadros'] - 1); C.retrato(L, esq, ar[3] if len(ar) > 3 else f'{D}/retrato.png', v['grupos'], qq[i], r[i], float(ar[2]) if len(ar) > 2 else 28, expo=float(C.os.environ.get('EXPO', .8)))
