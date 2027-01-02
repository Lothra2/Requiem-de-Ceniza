"""Los muertos de hueso de las otras tierras (2 ene 2027): los mismos huesos, los mismos movimientos y la misma pelea que el esqueleto y el arquero de la cripta (se copian de sus .c3d), vestidos con lo de su pueblo.
    templo    Yhuantl (acto 3): los que bajaron contando y se equivocaron. No los sostiene nada vivo: las raíces del Templo les pasan por las costillas, les atan las rodillas y a uno le hicieron la pierna. Chaleco de algodón acolchado podrido, vincha
              con los cañones pelados, cuentas de piedra verde, garrote con dientes de piedra negra, y la cuerda de nudos con que llevaban la cuenta. El barro los tiñó hasta donde llegó el agua.
    arena     Sahrim (acto 2): los de las caravanas y la guardia del sol. Huesos blanqueados, pulidos del lado del que les dio el viento. Tiras de lino, un collar ancho al que le falta la mitad de las cuentas, rodela larga de cuero reseco y hoz de bronce;
              el arquero, arco corto de dos curvas y carcaj de junco. A estos sí los arma la brasa fría, como a los de la cripta.
    $PY osario_tierras.py <templo|arena> <esqueleto|arquero> armar | hoja [salida] | exportar      (antes, una vez: esqueleto.py carne, tela; esqueleto_arquero.py carne, tela)
"""
import sys, math, pickle, numpy as np
ARQ = len(sys.argv) > 2 and sys.argv[2] == 'arquero'
if ARQ: import esqueleto_arquero as mod; from esqueleto_arquero import *
else: import esqueleto as mod; from esqueleto import *
import esqueleto as es
D0 = mod.D; BASE = 'esqueleto_arquero' if ARQ else 'esqueleto'; PI2 = 2 * math.pi
h3 = lambda q: np.array([int(q[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def esfera_(r, filas=3, gajos=6, eje=None):
    """Una cuenta: pocos triángulos, sin polos sueltos."""
    a = np.linspace(0, math.pi, filas + 1)[1:-1]; b = np.arange(gajos) * PI2 / gajos; V = [(0, 1, 0)] + [(math.sin(p) * math.sin(q), math.cos(p), math.sin(p) * math.cos(q)) for p in a for q in b] + [(0, -1, 0)]; n = len(V); T = [(0, 1 + j, 1 + (j + 1) % gajos) for j in range(gajos)]
    for i in range(len(a) - 1): o = 1 + i * gajos; T += [t for j in range(gajos) for t in ((o + j, o + gajos + j, o + gajos + (j + 1) % gajos), (o + j, o + gajos + (j + 1) % gajos, o + (j + 1) % gajos))]
    o = 1 + (len(a) - 1) * gajos; T += [(n - 1, o + (j + 1) % gajos, o + j) for j in range(gajos)]; V = np.array(V, float); N = u_(V); return V * r, N, np.array(T, np.int32)
class Cosas:
    """Lo que se le pone encima, pieza por pieza: cada una va entera con un hueso (al desarmarse cada una cae con el suyo)."""
    def __init__(s, L, esq, c): s.L, s.esq, s.c, s.i = L, esq, c, esq.i; s.T, s.Q = esq.mundo(); s.h, s.R = marco_cabeza(c); s.e = KC * c.e
    def marco(s, b): return s.T[s.i[b]], qmat(s.Q[s.i[b]])
    def pon(s, nom, V, N, T, K, M, hueso, grupo=0, parte=0, meta=9999, liviana=.42, pesos=None, rig=1, **k): T = np.asarray(T, np.int32); m = Masa(nom, V, N, T, np.clip(K, 0, 1), M, pesos if pesos is not None else C.uno(len(V), s.i[hueso]), parte, grupo, rig, meta, liviana=liviana, **k); s.L.append(m); return m
    def tira(s, nom, P, r, color, hueso, grupo=0, lados=5, mat=(.86, 0, 0, 0), n=None, punta=False, **k):
        P = np.asarray(P, float); P = P if n is None else C.curva(P, n); V, N, T, uv = C.tubo_malla(P, np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)), lados, punta=punta); return s.pon(nom, V, N, T, color(V, N, uv) if callable(color) else np.tile(color, (len(V), 1)), mat, hueso, grupo, **k)
    def junta(s, nombres, nom):
        """Varias piezas del mismo nombre, hueso y grupo, en una sola (menos pedazos en el archivo)."""
        return s
def suma(L, nom):
    """Junta en una las piezas que se llaman igual y son del mismo grupo."""
    G = {}; O = []
    for m in L:
        k = (m.nombre, int(m.grupo[0]), int(m.parte[0]), m.liviana) if m.nombre in nom else None
        if k is None: O.append(m); continue
        G.setdefault(k, []).append(m)
    for (n, g, p, l), X in G.items():
        o = np.cumsum([0] + [len(m.V) for m in X]); m = Masa(n, np.concatenate([q.V for q in X]), np.concatenate([q.N for q in X]), np.concatenate([q.T + o[i] for i, q in enumerate(X)]), np.concatenate([q.C for q in X]), np.concatenate([q.M for q in X]), (np.concatenate([q.I for q in X]), np.concatenate([q.W for q in X])), p, g, 1, 99999, liviana=l); m.rig = np.concatenate([q.rig for q in X]); O.append(m)
    return O

# ================================================================== Yhuantl: los que bajaron contando
RAIZ, RAIZ_C, RAIZ_H = h3('#2f2219'), h3('#6a5136'), h3('#140e0a'); ALGO, ALGO_C, ALGO_H = h3('#b5a47e'), h3('#e2d5b0'), h3('#4b3d2a'); GRANA, NEGRO, CALT = h3('#85281c'), h3('#231d1a'), h3('#d5c8a8'); JADE, JADE_C = h3('#2a7352'), h3('#66b58b'); OBSI = h3('#14171a'); LODO, LODO_C, LODO_H = h3('#8a5a3a'), h3('#c6945f'), h3('#41281a'); PALO, PALO_C = h3('#3d2818'), h3('#6e4b2c'); CANA, CANA_C = h3('#a8874f'), h3('#d8bd80'); MUSG = h3('#5c6b34')
def c_raiz(V, N, uv=None): n = rn(V, (26, 9, 26), 31, 2); K = mez(RAIZ, RAIZ_C, sm(-.1, .75, N[:, 1] * .6 + n)); K = mez(K, RAIZ_H, sm(-.1, -.7, N[:, 1] + .3 * n) * .7); return mez(K, MUSG, sm(.22, .5, rn(V, 7, 32, 2) + .15 * N[:, 1]) * .6)
def hueso_lodo(m, c, h, R):
    """El barro colorado los tiñó por entero, de los pies a la nariz; de la raya del agua para arriba el cráneo quedó limpio."""
    V, N = m.V, m.N; K = m.C.copy(); lum = K @ c3(.3, .6, .1); n1, n2 = rn(V, 11, 71, 3), rn(V, 38, 72, 2); osc = (lum < .13)[:, None]; L_ = mez(LODO, LODO_C, sm(.28, .74, lum + .10 * n1)); L_ = mez(L_, LODO_H, sm(.34, .20, lum) * .85); asoma = sm(.50, .70, lum + .16 * n2 + .10 * n1); L_ = mez(L_, HUESO_C * 1.02, asoma * .72)
    if m.nombre in ('craneo', 'quijada'):
        p = (V - h((0, 0, 0))) @ R / (KC * es.ESC); y = p[:, 1] + .007 * np.sin(p[:, 0] * 70) + .005 * n1; li = HUESO_C * c3(1.08, 1.08, 1.06) * (.80 + .34 * sm(.25, .8, lum))[:, None]; li = mez(li, LODO * .9, sm(.18, .5, n1) * .30); k = sm(-.002, .005, y); L_ = mez(L_, li, k); L_ = mez(L_, LODO_H * 1.1, np.exp(-((y - .0005) / .0042) ** 2) * .8); L_ = mez(L_, LODO * .8, np.exp(-((y - .026) / .003) ** 2) * .35)
    if m.nombre in ('craneo', 'quijada'): L_ = np.where((k < .5)[:, None], mez(L_, LODO * 1.05, .42), L_)      # (en la cara el barro se nota: la raya del agua le parte el cráneo en dos)
    m.C = np.clip(np.where(osc, K, L_), 0, 1)
def raices(X, arq):
    """Las que lo arman: por adentro de las costillas, enroscadas en el espinazo, en los muslos y en los brazos, anudadas en las rodillas, y una que le sale por la cuenca."""
    c, e, w = X.c, X.c.e, X.c.w; S = lambda *q: w('spine_03', q); q = dict(lados=4, liviana=.30); nom = 'raiz'
    def hel(b, s, t0, t1, v, r, g, fase=0, hueso=None, k=1.0, n=None): t = np.linspace(0, 1, n or int(5 * abs(v)) + 3); a = fase + v * PI2 * t; X.tira(nom, [c.m(b, (math.cos(x) * r * (1 + .12 * math.sin(3 * x)), t0 + (t1 - t0) * u, math.sin(x) * r), s) for x, u in zip(a, t)], g, c_raiz, hueso or f"{b}_{'l' if s > 0 else 'r'}", **q)
    X.tira(nom, [S(.02, 1.17, -.10), S(.10, 1.19, .03), S(.155, 1.245, .125), S(.205, 1.32, .055), S(.150, 1.395, -.03), S(.060, 1.455, .03), S(-.02, 1.50, .085), S(-.075, 1.535, .060)], [.019, .021, .020, .018, .016, .013, .009], c_raiz, 'spine_03', n=15, **q)
    X.tira(nom, [S(-.03, 1.18, -.05), S(-.13, 1.215, .060), S(-.165, 1.28, .135), S(-.06, 1.325, .165), S(.055, 1.36, .145), S(.150, 1.42, .075), S(.190, 1.50, -.01), S(.150, 1.575, -.065), S(.175, 1.655, -.085)], [.017, .019, .019, .018, .017, .015, .011, .005], c_raiz, 'spine_03', n=17, **q)
    X.tira(nom, [S(.0, 1.16, .02), S(-.02, 1.24, .05), S(.03, 1.32, .02), S(-.02, 1.40, -.01), S(.0, 1.47, -.02)], [.030, .027, .024, .021, .017], c_raiz, 'spine_03', n=8, **q)
    for b, y0, y1 in (('spine_01', .985, 1.13), ('spine_02', 1.12, 1.21)): t = np.linspace(0, 1, 9); X.tira(nom, [w(b, (.062 * math.sin(5.2 * u + y0 * 9), y0 + (y1 - y0) * u, -.062 + .060 * math.cos(5.2 * u + y0 * 9))) for u in t], [.019, .017, .018], c_raiz, b, **q)
    X.tira(nom, [w('pelvis', p) for p in ((.150, 1.045, .035), (.075, .985, .085), (-.02, .955, .075), (-.10, .925, .055), (-.130, .860, .01))], [.014, .019, .020, .017, .012], c_raiz, 'pelvis', n=8, **q)
    for s, t0, v, f0 in ((1, .10, 1.9, .4), (-1, .16, 1.5, 2.2)):
        hel('thigh', s, t0, .95, v, .050, [.012, .016, .018], f0); M = lambda *p: c.m('calf', p, s); b = f"calf_{'l' if s > 0 else 'r'}"; lp = np.linspace(0, PI2, 9)
        for y, r, gi in ((-.045, .066, .30), (.045, .062, -.35)): X.tira(nom, [M(math.cos(a) * r, y + gi * .09 * math.sin(a), math.sin(a) * r + .010) for a in lp], [.018, .021, .018], c_raiz, b, **q)      # el nudo de la rodilla
        X.tira(nom, [M(.020, .01, .070), M(.050, .030, .105), M(.085, -.015, .125), M(.120, -.01, .115)], [.020, .014, .009, .003], c_raiz, b, **q)
    for s, g in ((1, 0), (-1, 6)) if not arq else ((1, 0), (-1, 0)):
        t = np.linspace(0, 1, 8); b = f"calf_{'l' if s > 0 else 'r'}"; X.tira(nom, [c.m('calf', (math.cos(1 + 7 * u) * .048, .10 + .84 * u, math.sin(1 + 7 * u) * .044), s) for u in t], [.018, .014, .011], c_raiz, b, grupo=g, **q); f_ = f"foot_{'l' if s > 0 else 'r'}"; W = lambda *p: c.w('foot', (.089 + p[0], p[1], p[2]), s)
        for P in (((-.03, .075, .00), (-.055, .030, .05), (-.085, .008, .10), (-.110, .010, .135)), ((.03, .070, -.02), (.065, .025, .03), (.085, .007, .09), (.125, .010, .115)), ((.0, .060, -.06), (.02, .020, -.10), (.0, .008, -.150), (.02, .010, -.185))): X.tira(nom, [W(*p) for p in P], [.013, .010, .007, .003], c_raiz, f_, grupo=g, lados=3, liviana=.4)
    hel('upperarm', 1, .08, .96, 1.6, .042, [.012, .014, .012], 1.1); hel('lowerarm', -1, .05, .80, 1.7, .046, [.014, .012, .008], 0.3); hel('lowerarm', 1, .55, .98, .9, .044, [.008, .011, .012], 2.0)
    t = np.linspace(0, 1, 9); X.tira(nom, [w('neck_01', (.040 * math.sin(6 * u), 1.475 + .135 * u, -.026 + .046 * math.cos(6 * u))) for u in t], [.014, .012, .010], c_raiz, 'neck_01', **q)
    h = X.h; X.tira(nom, [h(p) for p in ((.030, -.014, .050), (.036, -.006, .092), (.058, .018, .098), (.074, .052, .070), (.078, .082, .030), (.064, .112, .004), (.072, .140, -.004))], np.array([.0125, .0120, .0105, .0090, .0070, .0045, .002]) * 1.15, c_raiz, 'Head', parte=1, **q)      # la que le sale por la cuenca izquierda y le sube a la frente
    X.tira(nom, [h(p) for p in ((-.030, -.085, -.060), (-.062, -.030, -.074), (-.050, .030, -.098), (-.012, .066, -.100))], [.013, .011, .008, .003], c_raiz, 'Head', parte=1, **q)
    d = np.random.default_rng(5); O = []      # las raicillas: pelos cortos que le cortan el contorno
    for b, P, r in (('spine_03', (0, 1.30, -.02), (.20, .17, .16)), ('pelvis', (0, .96, -.02), (.16, .07, .12))):
        for _ in range(11 if b == 'spine_03' else 7): u = u_(d.normal(size=3) * [1, .5, 1]); p = w(b, np.array(P) + u * r * .92); q_ = w(b, np.array(P) + u * (np.array(r) + d.uniform(.05, .11)) + [0, -d.uniform(.01, .06), 0]); X.tira('pelitos', [p, (p + q_) / 2 + d.normal(0, .010, 3), q_], [.0055, .0040, .0012], RAIZ_C * .85, b, lados=3, liviana=.5)
def espalda(X, g):
    """Dos raíces largas que todavía le cuelgan de la espalda: de ahí lo tenía agarrado el Templo."""
    i = X.i
    for cad, s in (('tela_n', 1), ('tela_m', -1)) if 'tela_n_1' in i else (('tela_m', 1),):
        J = np.array([X.T[i[f'{cad}_{j}']] for j in range(1, 5) if f'{cad}_{j}' in i]); u = u_(J[-1] - J[-2]); P = np.concatenate([[X.c.w('spine_03', (.045 * s, 1.40, -.115)) + [0, .02, -.01]], J, [J[-1] + u * .16]]); Q = C.curva(P, 17); V, N, T, uv = C.tubo_malla(Q, np.interp(np.linspace(0, 1, 17), [0, .3, .7, 1], [.022, .024, .016, .004]), 5); s_ = np.linspace(0, len(P) - 1, 17); at = np.repeat(s_, 5); at = np.r_[at, 0, len(P) - 1]; nb = len(i); X_ = np.zeros((len(V), nb)); k = np.clip(at - 1, -1, len(J) - 1); H = [i['spine_03']] + [i[f'{cad}_{j + 1}'] for j in range(len(J))]
        a = np.clip(np.floor(k).astype(int) + 1, 0, len(J)); fr = np.clip(k - np.floor(k), 0, 1); X_[np.arange(len(V)), np.array(H)[a]] += 1 - fr; X_[np.arange(len(V)), np.array(H)[np.minimum(a + 1, len(J))]] += fr; X.pon('cuelgan', V, N, T, c_raiz(V, N), (.86, 0, 0, 0), None, g, 10, pesos=C.mejores(X_, np.arange(nb)), rig=.4)
        d = np.random.default_rng(9 + s)
        for j in range(7): t = d.uniform(3, 15); q = np.array([np.interp(t, np.arange(17), Q[:, m]) for m in range(3)]); v = u_(d.normal(0, 1, 3) * [1, .2, 1] + [0, -.8, 0]); b = H[int(np.clip(round(t / 16 * (len(P) - 1)), 0, len(J)))]; V, N, T, _ = C.tubo_malla(np.array([q, q + v * .05 + d.normal(0, .008, 3), q + v * d.uniform(.08, .14)]), [.008, .005, .0015], 3, punta=False); X.pon('pelitos', V, N, T, np.tile(RAIZ_C * .85, (len(V), 1)), (.86, 0, 0, 0), None, g, 10, pesos=C.uno(len(V), b), rig=.4, liviana=.5)
def chaleco(X, g):
    """El acolchado: algodón cosido en canales, podrido, con una faja grana pintada, abierto de un lado: por ahí se ven las costillas y las raíces."""
    c = X.c; campo = campo_de(cuerpo_solido(False)); NC = 14; n = NC * 3; Y = np.linspace(.965, 1.470, 14 if not ARQ else 12); G = []
    for y in Y: P, d, t = C.cerco(c, campo, 'spine_03', y, n, off=.016 + .018 * sm(1.16, .98, y), lado=.010); G.append(np.concatenate([P, d], 1))
    G = np.array(G); P, d = G[:, :, :3], G[:, :, 3:]; from scipy.ndimage import gaussian_filter1d as gf; P = gf(P, 1.0, axis=0, mode='nearest'); v, tt = np.meshgrid(Y, t, indexing='ij'); k_ = np.arange(n) % 3; cos = np.broadcast_to(np.where(k_ == 0, 0.0, 1.0), v.shape); fil = np.broadcast_to((np.arange(len(Y)) % 4 == 2)[:, None], v.shape).astype(float)
    P = P + d * (.021 * cos * (1 - .55 * fil) - .002)[..., None]; cie = lambda q: np.concatenate([q, q[:, :1]], 1); P = cie(P); tt = np.concatenate([tt, tt[:, :1] + PI2], 1); v, cos, fil = cie(v), cie(cos), cie(fil); a, b = v.shape; V = P.reshape(-1, 3); T = C.caras(a, b)[1]; at = np.stack([tt.ravel(), v.ravel(), cos.ravel(), fil.ravel()], 1); an = ((at[:, 0] + math.pi) % PI2) - math.pi; y = at[:, 1]; u = at[:, 0] / PI2
    L_ = lambda s: np.linalg.norm((V - c.w('clavicle', (.222, 1.405, -.045), s)) * [1, .80, 1], axis=1)      # los brazos
    gg = np.minimum(np.minimum(L_(1), L_(-1)) - .128 * c.e, (1.475 - y)); gg = np.minimum(gg, y - .968 - .040 * (.5 + .5 * ondas(u, 7, 41)) - .030 * np.abs(ondas(u, 29, 42)) - .06 * np.exp(-((an + 1.9) / .25) ** 2)); gg = np.minimum(gg, np.hypot(an / .42, (y - 1.475) / .125) * .05 - .05)
    for a0, y0, ra, rb, s in ((.62, 1.235, .42, .110, 3), (-2.5, 1.19, .36, .090, 4), (2.55, 1.35, .22, .05, 6)): q = np.sqrt((((an - a0 + math.pi) % PI2 - math.pi) / ra) ** 2 + ((y - y0) / rb) ** 2) + .55 * rn(np.stack([u * 40, y * 26, 0 * u + s], 1), 1, s); gg = np.minimum(gg, (q - 1) * .05)
    v2, t2, A = C.recorta(V, T, gg, at); N = C.normales_de(v2, t2); ce = c.w('spine_02', (0, 1.2, -.03)); dd = (v2 - ce) * [1, 0, 1]
    if (N * dd).sum(1).mean() < 0: N, t2 = -N, t2[:, ::-1]
    n1, n2 = rn(v2, 8, 51, 3), rn(v2, 34, 52, 2); y, cos, fil = A[:, 1], A[:, 2], A[:, 3]; K = mez(ALGO, ALGO_C, sm(-.35, .35, n1 + .4 * n2)); hp = sm(1.280, 1.290, y) * sm(1.385, 1.375, y); K = mez(K, GRANA * 1.15, hp * sm(.40, .10, n2 + .6 * n1) * .92); K = mez(K, ALGO_H * .50, np.maximum(1 - cos, fil * .55) * .86); K = mez(K, LODO * .8, sm(1.12, .98, y + .07 * n1) * .75); K = mez(K, MUSG * .85, sm(.18, .42, rn(v2, 6, 53, 3)) * .55); K = mez(K, h3('#3a2c20'), sm(.22, .45, rn(v2, 9, 54, 3)) * .55)
    X.pon('chaleco', v2, N, t2, K, np.stack([.92 + 0 * y, 0 * y, .06 + 0 * y, 0 * y], 1), 'spine_03', g, 0, liviana=.26)
def banda(X, y0=.030, g=3, color=GRANA, alto=.0155):
    """La vincha: dos vueltas de algodón torcido, con su dibujo."""
    h, e = X.h, X.e; t = np.linspace(0, PI2, 16)
    for k, (dy, co) in enumerate(((0, color), (.0190, CALT), (-.0175, NEGRO))): P = [h(((.0805 - .0015 * k) * math.sin(a), y0 + dy + .010 * math.cos(a) - .004, -.0150 + (.0995 - .0015 * k) * math.cos(a))) for a in t]; X.tira('vincha', P, [(.0125, .0078, .0078)[k] * e], lambda V, N, uv, co=co: mez(co, co * .45, sm(.1, .5, rn(V, 26, 60, 2)) * .9), 'Head', grupo=g, parte=1, lados=4, liviana=.5)
def canones(X, g, lista, largo=1.0):
    """Los cañones de las plumas: pelados, unos quebrados, y a alguno le queda un pedazo."""
    h, e = X.h, X.e; d = np.random.default_rng(3 + g)
    for k, (a, l, q, pl) in enumerate(lista):
        a = math.radians(a); z = -.050 - .045 * math.cos(a) * .6; o = np.array([.064 * math.sin(a), .050 + .030 * math.cos(a), z]); v = u_(np.array([math.sin(a) * .95, math.cos(a) * 1.0 + .18, -.42])); l = l * largo; P = [o, o + v * l * .5 + [0, 0, -.006], o + v * l + np.array([0, -.010, -.030 * l / .2])]
        if q: P = [o, o + v * l * .55, o + v * l * .58 + np.array([.050 * math.sin(a + 1.3), -.028, -.030])]
        P = [h(p) for p in P]; X.tira('canon', C.curva(P, 5) if not q else P, np.array([.0062, .0048, .0026]) * e, lambda V, N, uv: mez(h3('#d9cba4'), h3('#8c7348'), sm(.0, .5, rn(V, 40, 61, 2))), 'Head', grupo=g, parte=1, lados=4, mat=(.42, 0, .15, 0), liviana=.5)
        if pl:      # el pedazo de pluma que aguantó
            co, t0, t1, an = pl; Q = C.curva(P, 9); at = lambda u: np.array([np.interp(u * 8, np.arange(9), Q[:, m]) for m in range(3)]); lat = u_(np.cross(Q[-1] - Q[0], X.R @ c3(0, 0, 1))); nz = X.R @ c3(0, 0, 1); V, K = [], []
            for u in np.linspace(t0, t1, 4): r_ = an * (.55 + .45 * math.sin(math.pi * min(1, (u - t0) / (t1 - t0) * .8 + .15))) * e * (1 + .25 * d.normal()); p = at(u); V += [p - lat * r_ + [0, r_ * .5, 0], p + nz * .004, p + lat * r_ * .9 + [0, r_ * .5, 0]]; K += [h3(co) * .8, h3(co) * .45, h3(co)]
            T = np.array([t for i in range(3) for t in ((3 * i, 3 * i + 1, 3 * i + 4), (3 * i, 3 * i + 4, 3 * i + 3), (3 * i + 1, 3 * i + 2, 3 * i + 5), (3 * i + 1, 3 * i + 5, 3 * i + 4))], np.int32); V = np.array(V); X.pon('canon', V, np.tile(u_(nz + [0, .2, 0]), (len(V), 1)), T, np.array(K), (.7, 0, .25, 0), 'Head', g, 1, liviana=.6)
def cuentas(X, g):
    """Cuentas de piedra verde, grandes y desparejas, y la que le cuelga al pecho."""
    c = X.c; A = C.curva(sogas(c), 34); L_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))]); s, k = .012, 0; r_ = np.random.default_rng(4)
    while s < L_[-1]:
        r = .0165 + .0075 * r_.random() + .006 * (abs(s / L_[-1] - .5) > .38); p = np.array([np.interp(s + r * .6, L_, A[:, m]) for m in range(3)]); V, N, T = esfera_(r, 3, 5); V = V * [1, .86, 1]; n = rn(V + p, 40, 62, 2); K = mez(JADE, JADE_C, sm(-.3, .6, N[:, 1] * .7 + n)); K = K if k % 5 else np.tile(h3('#b8432c'), (len(V), 1)); X.pon('cuentas', V + p, N, T, K, (.28, 0, .18, 0), 'spine_03', g, 0, liviana=.45); s += r * 1.75; k += 1
    o, M_ = lapida_en(c)      # la placa: un rostro chico de piedra verde, colgado de dos hilos
    for sg, j in ((1, 0), (-1, -1)): X.tira('cuentas', [A[j], A[j] * .5 + (o + M_ @ np.array([.030 * sg, -.01, .010])) * .5, o + M_ @ np.array([.026 * sg, -.030, .012])], [.006], SOGA, 'tela_lapida_1', grupo=g, lados=4, liviana=.5)
    k = suelto(); k.caja((0, -.086, 0), (.046, .060, .012), r=.018, k=.003); k.huevo((0, -.088, .012), (.012, .024, .011), k=.004); [k.caja((.021 * s, -.070, .014), (.013, .0075, .006), r=.004, k=.001, op=QUITA, tag=4) for s in (1, -1)]; k.caja((0, -.122, .014), (.022, .0070, .006), r=.004, k=.001, op=QUITA, tag=4); k.caja((0, -.038, .004), (.052, .012, .012), r=.006, k=.002, tag=2); [k.huevo((.054 * s, -.088, 0), (.013, .016, .011), k=.002, tag=2) for s in (1, -1)]
    X.L.append(cosa(k, .0036, 190, lambda V, N, T, tg: (np.where((tg == 4)[:, None], JADE * .18, mez(JADE * (.8 + .5 * (tg == 2))[:, None], JADE_C, sm(0, .7, rn(V, 30, 63, 2) + .3 * N[:, 1]))), np.tile([.30, 0, .14, 0.0], (len(V), 1))), o, M_, 'placa', 'tela_lapida_2', g, X.esq, 0, .4, color=.05))
def garrote(X, g, largo=.56, dientes=6, ancho=.040):
    """El garrote de madera con dientes de piedra negra a los dos lados: Y hacia la punta, Z hacia el filo."""
    O = []; y = np.linspace(-.135, .110, 6); V, N, T, _ = C.tubo_malla(np.stack([0 * y, y, 0 * y], 1), [.0230, .0175, .0165, .0170, .0180, .0210], 6); O.append((V, T, mez(h3('#8a6a44'), h3('#4b3520'), .5 + .5 * np.sin(V[:, 1] * 190)), (.85, 0, 0, 0), 60)); R = []
    for q in np.linspace(0, 1, 7): a = ancho * (.72 + .28 * sm(0, .25, q)) * (1 - .30 * sm(.90, 1, q)); gr_ = .0155 * (1 - .25 * q); yy = .095 + largo * q; R.append([(gr_, yy, a * .55), (0, yy, a), (-gr_, yy, a * .55), (-gr_, yy, -a * .55), (0, yy, -a), (gr_, yy, -a * .55)])
    V, T = C.loft(R); n = rn(V, (40, 6, 40), 64, 2); K = mez(PALO, PALO_C, .45 + .6 * n); fr = (np.abs(((V[:, 1] - .13) / largo * 3) % 1 - .5) < .14) & (V[:, 1] > .12); K = np.where(fr[:, None], GRANA, K); O.append((V, T, mez(K, LODO_H, sm(.2, .5, rn(V, 12, 65, 2)) * .5), (.72, 0, 0, 0), 40)); d = np.random.default_rng(11)
    for s in (1, -1):
        for k in range(dientes):
            if (k, s) in ((3, -1),): continue      # (uno se le cayó)
            y0 = .135 + (largo - .075) * k / (dientes - 1) * .985; l = .036 + .005 * d.random(); q = .040 + .012 * d.random(); z0 = s * (ancho * .80); z1 = s * (ancho + q); V = np.array([(.0065, y0 - l, z0), (.0065, y0 + l, z0), (-.0065, y0 - l, z0), (-.0065, y0 + l, z0), (0, y0 - l * .62, z1 - s * .006 * d.random()), (0, y0 + l * (.35 + .3 * d.random()), z1)]); T = np.array([(0, 1, 5), (0, 5, 4), (2, 4, 5), (2, 5, 3), (0, 4, 2), (1, 3, 5)], np.int32); T = T if s > 0 else T[:, ::-1]; O.append((V, T, np.array([OBSI, OBSI, OBSI, OBSI, h3('#3f4a50'), h3('#1d2429')]), (.12, .10, .05, 0), 20))
    o, A = lugar_puno(X.c, -1, KM); V, N, T, K, M = C.junta_piezas(O, o, A); X.pon('garrote', V, N, T, K, M, 'arma_r', g, 11, liviana=.50)
def rodela(X, g):
    """La rodela de caña: las varas atadas, el aro que se le soltó y los hilachos de las plumas de abajo."""
    o, A = lugar_escudo(X.c); O = []; n = 9; r0 = .225
    for k in range(n):
        x = (k - (n - 1) / 2) * .049; l = math.sqrt(max(0, r0 ** 2 - x ** 2)); y0, y1 = -l * (1 if k != 6 else .55), l * (1 if k != 2 else .62); y = np.array([y0, (y0 + y1) / 2, y1]); V, N, T, _ = C.tubo_malla(np.stack([0 * y + x, y + .02, .006 * np.sin(y * 9 + k) + .012 * (1 - (x / r0) ** 2)], 1), [.0235, .0245, .0235], 5, punta=True); O.append((V, T, mez(CANA, CANA_C, .5 + .5 * rn(V, (30, 5, 30), 70 + k, 2)) * (.82 + .05 * (k % 4)), (.72, 0, 0, 0), 100))
    for rr, co, g_ in ((.212, GRANA, .0150), (.105, NEGRO, .0125)): a = np.linspace(.35, PI2 * (.93 if rr > .2 else 1) + .35, 14); V, N, T, _ = C.tubo_malla(np.stack([np.sin(a) * rr, np.cos(a) * rr + .02, .028 + .008 * (1 - (np.sin(a) * rr / r0) ** 2) + .020 * sm(5.6, 6.3, a) * (rr > .2)], 1), g_, 4); O.append((V, T, mez(co, co * .5, sm(0, .5, rn(V, 20, 77, 2))), (.85, 0, 0, 0), 100))
    for k in range(7): x = -.155 + .052 * k; l = .10 + .05 * math.sin(k * 2.1) ** 2; y = -math.sqrt(r0 ** 2 - x * x) + .03; an = .018; V = np.array([(x - an, y, .012), (x + an, y, .012), (x + an * .8, y - l * .6, .020), (x - an * .7, y - l * .55, .020), (x + an * .2, y - l, .016)]); T = np.array([(0, 1, 2), (0, 2, 3), (3, 2, 4)], np.int32)[:, ::-1]; co = h3(('#2f7f5c', '#85281c', '#c9bb94')[k % 3]); O.append((V, T, np.array([co * .6, co * .6, co, co * .9, co * .7]), (.8, 0, .2, 0), 80))
    V, N, T, K, M = C.junta_piezas(O, o, A); X.pon('rodela', V, N, T, mez(K, LODO, sm(.1, .5, rn(V, 7, 78, 2)) * .5), M, 'escudo', g, 11, liviana=.45)
def cuerda_cuenta(X, g):
    """La cuerda con que llevaban la cuenta: un nudo por escalón, una cuenta por cada diez. El último nudo quedó a medio hacer."""
    P = cadena_quieta(X.c); Q = C.curva(P, 13); V, N, T, uv = C.tubo_malla(Q, .0085, 4, .1, 110); L_ = uv[:, 0] / uv[:, 0].max(); I = lambda s: C.uno(len(s), 0)
    def pesos(s): q = np.clip(s * 4, 0, 3.999).astype(int); a = C.uno(len(s), 0); a[0][:, 0] = np.array([X.i[f'tela_cadena_{j + 1}'] for j in range(4)])[q]; return a
    X.pon('cuerda', V, N, T, mez(SOGA * 1.3, SOGA * .6, .5 + .5 * np.sin(uv[:, 0] * 260)), (.9, 0, .1, 0), None, g, 11, pesos=pesos(L_), rig=.3, liviana=.5)
    for k in range(11):
        s = .06 + .088 * k; p = np.array([np.interp(s * 12, np.arange(13), Q[:, m]) for m in range(3)]); big = k % 4 == 3; V, N, T = esfera_(.0235 if big else .0165, 3, 5); X.pon('cuerda', V * [1, .8, 1] + p, N, T, np.tile(JADE_C * .8 if big else SOGA * (1.5 if k % 2 else 1.1), (len(V), 1)), (.35 if big else .9, 0, .1, 0), None, g, 11, pesos=pesos(np.full(len(V), s)), rig=.3, liviana=.5)
    for k in (2, 5, 8): s = .06 + .088 * k; p = np.array([np.interp(s * 12, np.arange(13), Q[:, m]) for m in range(3)]); a = k * 2.0; V, N, T, _ = C.tubo_malla(np.array([p, p + [.022 * math.cos(a), -.05, .022 * math.sin(a)], p + [.018 * math.cos(a), -.11, .018 * math.sin(a)]]), [.0065, .006, .004], 3); X.pon('cuerda', V, N, T, np.tile(GRANA * 1.2 if k != 5 else CALT, (len(V), 1)), (.9, 0, .1, 0), None, g, 11, pesos=pesos(np.full(len(V), s)), rig=.3, liviana=.6)
def pierna_raiz(X, g):
    """Al que le faltaba una pierna, el Templo le hizo otra: tres raíces trenzadas de la rodilla al piso, abiertas en dedos."""
    c = X.c; M = lambda *p: c.m('calf', p, -1); W = lambda *p: c.w('foot', (.089 + p[0], p[1], p[2]), -1)
    for k in range(3): t = np.linspace(0, 1, 11); X.tira('pierna', [M(.036 * math.cos(k * 2.094 + 8.5 * u) * (1 + .5 * math.exp(-u * 9)), -.03 + 1.04 * u, .036 * math.sin(k * 2.094 + 8.5 * u) * (1 + .5 * math.exp(-u * 9)) + .004) for u in t], [.029, .025, .024, .026], c_raiz, 'calf_r', grupo=g, parte=9, lados=5, liviana=.45)
    for P in (((-.01, .10, .0), (-.045, .045, .05), (-.075, .012, .115), (-.085, .010, .175)), ((.01, .10, .01), (.005, .050, .07), (.0, .014, .140), (.015, .010, .205)), ((.02, .10, .0), (.055, .045, .045), (.085, .012, .095), (.115, .010, .140)), ((.0, .10, -.02), (.01, .040, -.07), (.0, .010, -.125), (-.02, .010, -.17)), ((-.01, .09, -.01), (-.05, .035, -.02), (-.095, .010, -.03), (-.13, .010, -.01))): X.tira('pierna', [W(*p) for p in P], [.027, .021, .014, .004], c_raiz, 'foot_r', grupo=g, parte=9, n=6, lados=5, liviana=.5)
def taparrabo(X):
    """Lo que les quedó en la cintura: algodón crudo con su orilla grana, comido y colorado de barro."""
    v, t, u, x = telas()['falda']; nb = len(X.esq.n); esq = X.esq; N = C.normales_de(v, t); ej = cuerpo_solido().w('pelvis', (0, .95, -.03)); d = v - ej; d[:, 1] = 0
    if (N * d).sum(1).mean() < 0: N, t = -N, t[:, ::-1]
    M = np.zeros((len(v), nb)); M[:, esq.i['pelvis']] = 1; a = np.abs(((u + math.pi) % PI2) - math.pi); W = np.where((a < 1.3)[:, None], a_cadenas(esq, v, M, ('tela_f',), (0,), u * 0, np.clip((x - .10) / .86, 0, 1), sm(.06, .20, x)), a_cadenas(esq, v, M, ('tela_a', 'tela_b'), (2.62, 3.66), u, np.clip((x - .08) / .90, 0, 1), sm(.05, .20, x) * sm(1.3, 2.0, a))); return v, N, t, u, x, a, C.mejores(W, np.arange(nb))
def arco_(X, P, radios, color, ALTA, BAJA, toca=None, mat=(.55, 0, .02, 0), chata=1.0, meta=420):
    """Un arco en el puño izquierdo: Y hacia la pala de arriba, Z hacia el blanco. Se dobla con las dos palas (arco_a, arco_b) y la cuerda va de punta a punta con el medio suelto."""
    i, nb = X.i, len(X.i); o, A = X.marco('arco'); k = suelto(); Q = C.curva(P, 30); k.tubo(list(Q), list(np.interp(np.linspace(0, 1, 30), np.linspace(0, 1, len(radios)), radios)), k=.003, ru=(.0012, 24, 3)); toca and toca(k, Q); V, N, T, tg = k.malla(.0042); K = color(V, N, tg); y = V[:, 1]; a_, b_ = sm(.10, .36, y), sm(-.08, -.32, y); M = np.zeros((len(V), nb)); M[:, i['arco_a']] = a_; M[:, i['arco_b']] = b_; M[:, i['arco']] = 1 - a_ - b_
    X.L.append(Masa('arco', V @ A.T + o, N @ A.T, T, K, np.tile(mat, (len(V), 1)), C.mejores(M, np.arange(nb)), 12, 0, 1, meta, color=.03, liviana=.42)); nk = np.array([0, .030, -.204])
    for pt, b in ((ALTA, 'arco_a'), (BAJA, 'arco_b')): pt = np.array(pt, float); q = np.linspace(0, 1, 7); V, N, T, uv = C.tubo_malla(pt + (nk - pt) * q[:, None], .0078, 4); s_ = np.clip(uv[:, 0] / np.linalg.norm(nk - pt), 0, 1); M = np.zeros((len(V), nb)); M[:, i['cuerda']] = s_; M[:, i[b]] = 1 - s_; X.L.append(Masa(f'cuerda_{b[-1]}', V @ A.T + o, N @ A.T, T, np.tile(h3('#d8cba6'), (len(V), 1)), (.6, 0, .2, 0), C.mejores(M, np.arange(nb)), 12, 0, 1, 9999, liviana=.5))
def flecha_t(larga, asta, nudos, plumas, punta, emplumada=True):
    """Una flecha: Y del culatín a la punta."""
    y = np.linspace(0, larga - .05, 5); V, N, T, _ = C.tubo_malla(np.stack([0 * y, y, 0 * y], 1), .0100, 4); O = [(V, T, np.where((np.abs(np.round(V[:, 1] / (larga - .05) * 4) - V[:, 1] / (larga - .05) * 4) < .06)[:, None], nudos, asta), (.6, 0, .05, 0), 100)]; V, T = C.loft([[np.array([math.cos(a) * r, h, math.sin(a) * r * .45]) for a in np.linspace(0, PI2, 5)[:-1]] for h, r in ((larga - .07, .010), (larga - .045, .026), (larga + .045, .0015))]); O.append((V, T, punta, (.15, .1, .05, 0), 40))
    if emplumada:
        for j, a in enumerate((.5, 2.6, 4.7)): d = np.array([math.cos(a), 0, math.sin(a)]); q = [d * .006 + [0, .012, 0], d * .044 + [0, -.006, 0], d * .046 + [0, .105, 0], d * .006 + [0, .185, 0]]; n = np.cross(d, [0, 1, 0]) * .0025; V = np.array([p + n for p in q] + [p - n for p in q]); T = np.array([[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [1, 5, 6], [1, 6, 2]], np.int32); co = plumas[j % len(plumas)]; O.append((V, T, np.array([co * .6, co, co * 1.1, co * .7] * 2), (.7, 0, .15, 0), 80))
    return O
def flechas_(X, hace):
    """Las del carcaj (todas menos una) y la que va a tomar, en su propio hueso."""
    o, A = X.marco('aljaba'); O = []
    for i in range(1, len(FLECHAS)): p, y, l = eje_flecha(i); G = marco_en(-y, (math.sin(i * 2), 0, math.cos(i * 2))); O += [(v @ G.T + p + y * l, t, co, ma, an) for v, t, co, ma, an in (lambda f_: f_[:1] + f_[2:])(hace(l + .10, i))]
    V, N, T, K, M = C.junta_piezas(O, o, A); X.pon('flechas', V, N, T, K, M, 'aljaba', liviana=.55); o, A = X.marco('flecha'); V, N, T, K, M = C.junta_piezas(hace(.76, 0), o, A); X.pon('flecha', V, N, T, K, M, 'flecha', 0, 12, liviana=.7)
def arquero_rio(X):
    """Arco largo de palma negra, con sus vueltas de algodón, y una calabaza de cuello con las flechas de caña."""
    c = X.c; P = ((0, -.735, -.300), (0, -.600, -.165), (0, -.420, -.062), (0, -.210, -.010), (0, 0, 0), (0, .230, -.012), (0, .470, -.066), (0, .690, -.170), (0, .850, -.300)); d = np.random.default_rng(2)
    def toca(k, Q):
        for y0, n, r0, g in ((-.060, 8, .0270, .0085), (.400, 3, .0235, .0075), (-.380, 3, .0235, .0075), (.735, 3, .0190, .0065), (-.655, 3, .0190, .0065)):
            for j in range(n): y = y0 + .0150 * j; q = np.array([0, y, np.interp(y, Q[:, 1], Q[:, 2])]); k.tubo([q + [math.cos(a) * r0 * .90, .004 * math.sin(a + j), math.sin(a) * r0] for a in np.linspace(0, 6.283, 11)], g, k=.003, tag=7)
    def color(V, N, tg): n = rn(V, (30, 5, 30), 90, 2); K = mez(h3('#2c1d14'), h3('#6b4729'), .40 + .55 * n); z = np.abs(V[:, 1]); K = np.where((tg == 7)[:, None], np.where((z < .10)[:, None], GRANA, CALT * .9), K); return mez(K, LODO, sm(.25, .5, rn(V, 9, 91, 2)) * .5)
    arco_(X, P, [.0060, .0135, .0190, .0215, .0225, .0210, .0180, .0125, .0055], color, (0, .815, -.262), (0, -.700, -.262), toca, meta=340)
    o, A = X.marco('aljaba'); k = suelto(); k.huevo((0, -.145, .004), (.108, .112, .108), k=.02); k.cap((0, -.10, .0), (.004, -.005, 0), .066, .054, k=.045); k.tubo([(0, -.02, 0), (.002, .045, 0), (0, .070, 0)], [.050, .056, .064], k=.02); k.cap((0, -.06, 0), (0, .12, 0), .044, .050, k=.004, op=QUITA, tag=9); k.huevo((.02, -.262, .01), (.014, .022, .014), k=.012)
    for j in range(3): k.tubo([(.057 * math.cos(a), .012 + .011 * j + .003 * math.sin(a * 2), .057 * math.sin(a)) for a in np.linspace(0, 6.283, 13)], .0070, k=.003, tag=7)
    def pc(V, N, T, tg):
        n = rn(V, 12, 92, 3); K = mez(h3('#9a5a22'), h3('#d79a48'), sm(-.35, .5, n + .4 * N[:, 1])); a = np.arctan2(V[:, 0], V[:, 2]); y = V[:, 1]; zig = np.abs(((a / PI2 * 9) % 1) - .5) * 2; q = (y > -.190) & (y < -.105); K = np.where((q & (y < -.190 + .085 * zig))[:, None], h3('#35200f'), K); K = np.where((np.abs(y + .200) < .007)[:, None] | (np.abs(y + .095) < .007)[:, None], h3('#35200f'), K); K = np.where((tg == 7)[:, None], GRANA, np.where((tg == 9)[:, None], h3('#1a110b'), K)); K = mez(K, LODO * .8, sm(.15, .45, rn(V, 7, 93, 2)) * .55); return K, np.tile([.50, 0, .04, 0.0], (len(V), 1))
    X.L.append(cosa(k, .0046, 300, pc, o, A, 'aljaba', 'aljaba', 0, X.esq, 0, color=.03, liviana=.36)); V, N, T = correas_(c)[:3]; X.pon('cruz', V, N, T, mez(SOGA * .5, GRANA * .9, sm(-.1, .1, np.sin(V[:, 1] * 120))), (.85, 0, .05, 0), 'spine_03', liviana=.4)
    PL = (h3('#a8331f'), h3('#e0d5b8'), h3('#26201e')); flechas_(X, lambda l, i: flecha_t(l, CANA_C, h3('#6e5226'), PL if i % 2 == 0 else PL[1:] + PL[:1], OBSI))
def viste_templo(X, arq):
    c, L = X.c, X.L; h, R = X.h, X.R
    for m in L: hueso_lodo(m, c, h, R)
    raices(X, arq); espalda(X, 12); chaleco(X, 1); banda(X); canones(X, 3, [(-78, .155, 0, None), (-52, .215, 0, None), (-27, .175, 1, None), (-6, .250, 0, ('#a8331f', .50, .96, .020)), (17, .205, 0, None), (40, .235, 0, None), (66, .165, 1, None), (88, .130, 0, None)]); cuentas(X, 16)
    banda(X, .030, 8, h3('#2f7f5c')); canones(X, 8, [(-98, .20, 0, None), (-80, .27, 0, ('#2f8a62', .42, .98, .024)), (-62, .33, 0, None), (-44, .38, 0, ('#2f8a62', .36, .98, .027)), (-26, .42, 0, ('#a8331f', .45, .97, .026)), (-9, .46, 0, ('#2f8a62', .30, .98, .030)), (9, .40, 1, None), (26, .43, 0, ('#a8331f', .40, .97, .027)), (44, .37, 0, ('#2f8a62', .50, .98, .026)), (62, .32, 1, None), (80, .27, 0, ('#d5c8a8', .40, .97, .023)), (98, .21, 0, None)], 1.0)
    v, N, t, u, x, a, W = taparrabo(X); K, MM = pinta_paño(v, N, t, x, ALGO * .95, ALGO_C, ALGO_H, 760, .55); n = rn(v, 12, 66, 2); K = mez(K, GRANA, sm(.60, .62, x) * sm(.76, .74, x) * sm(.42, .1, n) * .92); K = mez(K, LODO * .75, sm(.30, .95, x + .16 * n) * .72); K = mez(K, h3('#3a2c20'), sm(.12, .42, rn(v, 7, 67, 3)) * .5); X.pon('falda', v, N, t, K, MM, None, 0, 10, meta=520 if not ARQ else 420, pesos=W, rig=np.clip(1 - .75 * x, .15, 1), liviana=.26, color=.006, borde=30.0)
    if arq: arquero_rio(X); return
    garrote(X, 5); garrote(X, 10, .74, 8, .050); rodela(X, 4); cuerda_cuenta(X, 9); pierna_raiz(X, 7)
# ================================================================== Sahrim: los de las caravanas y la guardia del sol
BLANCO, BLANCO_C, BLANCO_H = h3('#c9b68f'), h3('#f4ead0'), h3('#6a5235'); ARENA_, ARENA_C = h3('#b98f55'), h3('#dcbb82'); LINO_, LINO_CL, LINO_HO = h3('#bba67c'), h3('#eadfc0'), h3('#5b4930'); LAPIS, TURQ, CORNA, ORO_ = h3('#2a4c80'), h3('#3f9c90'), h3('#a83a20'), h3('#d3a03c'); BRON, BRON_C, VERDIN = h3('#a8702c'), h3('#eeb95f'), h3('#5f8d70'); ANIL_, ANIL_CL, ANIL_HO = h3('#2b456e'), h3('#6c8fbd'), h3('#131c2e'); RES, RES_C, RES_H = h3('#8a5c36'), h3('#d9c19a'), h3('#3c2414')
VIENTO = u_(np.array([.85, .25, .30]))
def hueso_arena(m):
    """Blancos de sol. Del lado de donde venía el viento, lisos y claros como un canto de río; del otro, la arena se quedó en cada hueco."""
    V, N = m.V, m.N; K = m.C.copy(); lum = K @ c3(.3, .6, .1); osc = (lum < .13)[:, None]; n1, n2 = rn(V, 10, 81, 3), rn(V, 36, 82, 2); L_ = mez(BLANCO, BLANCO_C, sm(.26, .62, lum + .10 * n1)); L_ = mez(L_, BLANCO_H, sm(.34, .20, lum) * .80); vi = sm(-.15, .55, N @ VIENTO); L_ = mez(L_, BLANCO_C * 1.02, vi * .75); L_ = mez(L_, mez(ARENA_, ARENA_C, sm(-.2, .5, n2)), (1 - vi) * sm(-.10, .40, n1 + .35 * N[:, 1]) * .72); L_ = mez(L_, h3('#a4906a'), sm(.25, .5, rn(V, (40, 7, 40), 83, 2)) * (1 - vi) * .4); m.C = np.clip(np.where(osc, K * .9, L_), 0, 1); m.M[:, 0] = np.where(osc[:, 0], m.M[:, 0], .74 - .42 * vi)
def brasa_fria(X):
    k = C.Carne(X.c.esq, X.c.base, es.ESC); brasa_(k); o = X.c.w('spine_03', es.BRASA); X.L.append(cosa(k, .0030, 110, lambda V, N, T, tg: (mez(FRIA, c3(.96, 1.0, .97), sm(.055, .015, np.linalg.norm(V - o, axis=1))), np.tile([.5, 0, 0, 1.0], (len(V), 1))), np.zeros(3), np.eye(3), 'brasa', 'luz_pecho', 0, X.esq, 0))
def c_lino(V, N, uv=None): K = mez(LINO_, LINO_CL, sm(-.3, .5, rn(V, 24, 84, 2) + .3 * N[:, 1])); return mez(K, LINO_HO, sm(.2, .55, rn(V, 9, 85, 2)) * .45)
def c_anil(V, N, uv=None): K = mez(ANIL_, ANIL_CL, sm(-.25, .5, rn(V, 24, 84, 2) + .4 * N[:, 1])); return mez(mez(K, ANIL_HO, sm(.2, .55, rn(V, 9, 85, 2)) * .5), ARENA_C, sm(.22, .5, rn(V, 13, 86, 2) + .2 * N[:, 1]) * .5)
def tira_lino(X, nom, P, ancho, hueso, grupo=0, parte=0, n=None, tu=0.0, color=c_lino, **q):
    """Una tira de lino: tres puntos de ancho, el lomo levantado, el cabo deshilachado."""
    P = C.curva(P, n) if n else np.asarray(P, float); m = len(P); t = u_(np.gradient(P, axis=0)); ce = X.c.w('spine_03', (0, 1.2, -.02)); l0 = u_(np.cross(t, np.broadcast_to(u_(P.mean(0) - ce) if hueso not in ('Head',) else X.R @ c3(0, 0, -1), t.shape))); u = np.linspace(0, 1, m); w = ancho * (1 + .14 * np.sin(u * 13 + ancho * 90)) * np.interp(u, [0, .86, 1], [1, 1, .4]); d = np.cross(t, l0); l_ = l0 * np.cos(tu * u)[:, None] + d * np.sin(tu * u)[:, None]; V = np.stack([P - l_ * w[:, None] / 2, P + d * (.12 * ancho), P + l_ * w[:, None] / 2], 1).reshape(-1, 3); T = C.caras(m, 3)[1]; N = C.normales_de(V, T); K = color(V, N) * np.where(np.arange(len(V)) % 3 == 1, 1.0, .74)[:, None]; X.pon(nom, V, N, T, K, (.92, 0, .10, 0), hueso, grupo, parte, liviana=.34, **q)
def vendajes(X, arq):
    """Las tiras con que se ataban los huesos: el antebrazo, la canilla, el hombro, y los cabos que se les soltaron."""
    c = X.c
    def vuelta_(b, s, t0, t1, v, r, an, f0=0, g=0, hueso=None): t = np.linspace(0, 1, int(6 * v) + 2); a = f0 + PI2 * v * t; P = np.array([c.m(b, (math.cos(x) * r, t0 + (t1 - t0) * u, math.sin(x) * r), s) for x, u in zip(a, t)]); ej = np.array([c.m(b, (0, t0 + (t1 - t0) * u, 0), s) for u in t]); d = u_(P - ej); tt = u_(ej[-1] - ej[0]); w = an * (1 + .15 * np.sin(t * 17)); V = np.stack([P - tt * w[:, None] / 2 - d * .004, P + d * .007, P + tt * w[:, None] / 2 - d * .002], 1).reshape(-1, 3); T = C.caras(len(t), 3)[1]; N = C.normales_de(V, T); N, T = (N, T) if (N * np.repeat(d, 3, 0)).sum(1).mean() > 0 else (-N, T[:, ::-1]); X.pon('lino', V, N, T, c_lino(V, N) * np.array([.62, 1.0, .9])[np.arange(len(V)) % 3][:, None], (.92, 0, .10, 0), hueso or f"{b}_{'l' if s > 0 else 'r'}", g, liviana=.34); return P[-1]
    e1 = vuelta_('lowerarm', -1, .10, .86, 4.2, .046, .046, .4); e2 = vuelta_('calf', 1, .14, .78, 3.6, .052, .052, 1.0); e3 = vuelta_('thigh', -1, .55, .92, 2.0, .052, .050, .2); vuelta_('upperarm', 1, .25, .70, 2.2, .044, .044, 2.0)
    for p, b, l, s in ((e1, 'lowerarm_r', .20, 1), (e2, 'calf_l', .17, -1), (e3, 'thigh_r', .22, 1)): tira_lino(X, 'lino', [p, p + [.02 * s, -.05, .03], p + [.05 * s, -l * .7, .03], p + [.04 * s, -l, .05]], .036, b, n=5, tu=1.2)
    S = lambda *q: c.w('spine_03', q); tira_lino(X, 'lino', [S(.135, 1.52, -.05), S(.10, 1.50, .085), S(.0, 1.36, .165), S(-.13, 1.24, .145), S(-.20, 1.18, .02), S(-.13, 1.20, -.13), S(.03, 1.36, -.185), S(.12, 1.48, -.13), S(.135, 1.53, -.05)], .062, 'spine_03', n=22)      # la que le cruza el pecho
def faldon(X):
    """El faldón de lino hecho tiras, con su guarda azul."""
    v, N, t, u, x, a, W = taparrabo(X); I, w4 = W; at = np.concatenate([u[:, None], x[:, None], a[:, None], I, w4], 1); fr = np.abs(((u / PI2 * 15 + .25 * np.sin(x * 6 + u * 3)) % 1) - .5); g = fr - .40 * sm(.28, .75, x) * (.45 + .55 * (np.sin(np.floor(u / PI2 * 15 + .5) * 2.3) * .5 + .5)) - .02; M0 = np.zeros((len(v), len(X.i))); [np.add.at(M0, (np.arange(len(v)), I[:, k]), w4[:, k]) for k in range(4)]; v2, t2, A = C.recorta(v, t, np.where(x < .24, 1.0, (.5 - fr) - (.34 * sm(.28, .85, x) * (.35 + .65 * (.5 + .5 * np.sin(np.floor(u / PI2 * 15) * 2.3))))), np.concatenate([u[:, None], x[:, None], M0], 1)); N2 = C.normales_de(v2, t2); ej = cuerpo_solido().w('pelvis', (0, .95, -.03)); d = (v2 - ej) * [1, 0, 1]
    if (N2 * d).sum(1).mean() < 0: N2, t2 = -N2, t2[:, ::-1]
    u, x, M0 = A[:, 0], A[:, 1], A[:, 2:]; K, MM = pinta_paño(v2, N2, t2, x, LINO_, LINO_CL, LINO_HO, 960, .25); n = rn(v2, 12, 86, 2); K = mez(K, LAPIS, sm(.60, .62, x) * sm(.72, .70, x) * sm(.45, .1, n) * .92); K = mez(K, CORNA, sm(.73, .745, x) * sm(.79, .775, x) * sm(.45, .1, n) * .85); K = mez(K, ARENA_C * .9, sm(.5, 1.0, x + .2 * n) * .55); X.pon('falda', v2, N2, t2, K, MM, None, 0, 10, meta=560 if not ARQ else 440, pesos=C.mejores(M0, np.arange(len(X.i))), rig=np.clip(1 - .75 * x, .15, 1), liviana=.26, color=.006, borde=30.0)
def collar_ancho(X, g):
    """El collar de la guardia: cuatro hileras de cuentas largas. De su izquierda para allá se cortó el hilo."""
    c = X.c; campo = campo_de(cuerpo_solido(False)); o = c.w('spine_03', (0, 1.475, -.015)); R = c.giro_w('spine_03'); r_ = np.random.default_rng(6); COL = (TURQ, LAPIS, CORNA, ORO_)
    for f_, (r, y, l) in enumerate(((.118, -.018, .034), (.150, -.046, .036), (.184, -.078, .038), (.218, -.112, .040))):
        n = int(4.5 * r / .0235)
        for k in range(n):
            a = -2.2 + 4.4 * (k + .5) / n; roto = a > .35 + .25 * math.sin(f_ * 2.1); cuelga = roto and a < .85 and f_ >= 1
            if roto and not cuelga or r_.random() < .06: continue
            d = R @ np.array([math.sin(a), 0, math.cos(a) * .86]); p = o + d * r + R @ np.array([0, y * (1 - .15 * abs(math.sin(a))), 0]); q, m = campo(p[None]); p = p + m[0] * max(0, .020 - float(q[0])); y_ = u_(R @ np.array([math.sin(a) * .45, -1, math.cos(a) * .45])) if not cuelga else np.array([.06, -1, .04]); p = p if not cuelga else p + [0, -.05 * (a - .3) / .5 - .02 * f_, .012]; x_ = u_(np.cross(y_, d)); z_ = np.cross(x_, y_); w = .0108; V = np.array([p + x_ * sx * w * (1 if h_ else .72) + z_ * sz * w + y_ * (h_ - .5) * l for h_ in (0, 1) for sx, sz in ((-1, -.3), (0, .9), (1, -.3))]); T = np.array([(0, 1, 4), (0, 4, 3), (1, 2, 5), (1, 5, 4), (3, 4, 5), (0, 2, 1)], np.int32); ce = V.mean(0)
            if (np.cross(V[1] - V[0], V[4] - V[0]) @ (V[[0, 1, 4]].mean(0) - ce)) < 0: T = T[:, ::-1]
            co = COL[(k + f_) % 4] if f_ != 3 else (ORO_ if k % 2 else TURQ); X.pon('collar', V, u_(V - ce), T, np.tile(co * (.85 + .3 * r_.random()), (6, 1)), (.30, .55 if co is ORO_ else 0, .08, 0), 'spine_03', g, 0, liviana=.55)
    for r, y in ((.104, -.004), (.236, -.136)): P = []; [P.append((lambda p: p + campo(p[None])[1][0] * max(0, .016 - float(campo(p[None])[0][0])))(o + R @ np.array([math.sin(a) * r, y * (1 - .15 * abs(math.sin(a))), math.cos(a) * r * .86]))) for a in np.linspace(-2.25, .45 if r > .2 else 2.2, 12)]; X.tira('collar', P, [.0085], BRON_C * .9, 'spine_03', grupo=g, lados=4, mat=(.38, .16, 0, .006), liviana=.4)
def turbante(X, g, color=c_lino):
    """Cuatro vueltas flojas y la cola que le cae a la espalda."""
    h, e = X.h, X.e
    for k, (y0, ti, r, gr_) in enumerate(((.024, .016, .088, .022), (.052, -.020, .087, .024), (.080, .022, .076, .023), (.104, -.010, .052, .024))): a = np.linspace(0, PI2, 15); P = [h((r * math.sin(x), y0 + ti * math.sin(x + k) + .004 * math.sin(5 * x + k), -.016 + (r + .018) * math.cos(x))) for x in a]; X.tira('turbante', P, [gr_ * e], lambda V, N, uv: color(V, N) * (.70 + .30 * np.cos(uv[:, 1] * 1 + .6))[:, None], 'Head', grupo=g, parte=1, lados=5, mat=(.92, 0, .08, 0), liviana=.34)
    V, N, T = esfera_(.060 * e, 4, 8); X.pon('turbante', (V * [1, .55, 1.1]) @ X.R.T + h((0, .112, -.016)), N @ X.R.T, T, color(V + 3, N) * .9, (.92, 0, .08, 0), 'Head', g, 1, liviana=.5)
    tira_lino(X, 'turbante', [h(p) for p in ((.030, .030, -.110), (.046, -.030, -.150), (.050, -.110, -.165), (.040, -.190, -.150), (.056, -.260, -.160))], .070 * e, 'Head', g, 1, n=8, tu=.5, color=color)
def diadema(X, g, grande=False):
    """La de la guardia: el aro de bronce con su disco en la frente. El campeón lleva el sol entero detrás de la cabeza."""
    h, e = X.h, X.e; a = np.linspace(0, PI2, 17); pb = lambda V, N, uv=None: mez(mez(BRON, BRON_C, sm(-.1, .7, N[:, 1] + rn(V, 30, 87, 2))), VERDIN, sm(.15, .45, rn(V, 14, 88, 2)) * .7); X.tira('diadema', [h((.0810 * math.sin(x), .034 + .008 * math.cos(x), -.015 + .1000 * math.cos(x))) for x in a], [.0125 * e], pb, 'Head', grupo=g, parte=1, lados=5, mat=(.36, .16, 0, .008), liviana=.45)
    def disco(o, ej, r, gr_, n, rayos=0):
        x = u_(np.cross([0, 1.0, .01], ej)); y = np.cross(ej, x); b = np.arange(n) * PI2 / n; V = np.concatenate([[o + ej * gr_], o + (np.cos(b)[:, None] * x + np.sin(b)[:, None] * y) * r, o - ej * gr_ * .6 + (np.cos(b)[:, None] * x + np.sin(b)[:, None] * y) * r, [o - ej * gr_ * .6]]); T = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)] + [t for j in range(n) for t in ((1 + j, 1 + n + j, 1 + n + (j + 1) % n), (1 + j, 1 + n + (j + 1) % n, 1 + (j + 1) % n))] + [(2 * n + 1, 1 + n + (j + 1) % n, 1 + n + j) for j in range(n)]; T = np.array(T, np.int32); N = np.concatenate([[ej], u_(ej + .5 * (V[1:n + 1] - o) / r), -np.tile(ej, (n + 1, 1))]); X.pon('diadema', V, N, T, np.concatenate([[ORO_ * 1.1], np.tile(BRON_C, (n, 1)), np.tile(BRON * .8, (n + 1, 1))]), (.32, .16, 0, .012), 'Head', g, 1, liviana=.6)
        for j in range(rayos): w = PI2 * (j + .5) / rayos; d = math.cos(w) * x + math.sin(w) * y; s_ = np.cross(ej, d); l = .052 * e * (1 if j % 2 else .72); V = np.array([o + d * r * .98 - s_ * .014 * e, o + d * r * .98 + s_ * .014 * e, o + d * (r + l), o + d * r * .98 - ej * gr_]); X.pon('diadema', V, np.tile(u_(ej + d * .3), (4, 1)), np.array([(0, 1, 2), (1, 3, 2), (3, 0, 2)], np.int32), np.array([BRON, BRON, BRON_C * 1.1, BRON * .6]), (.32, .16, 0, .010), 'Head', g, 1, liviana=.7)
    if not grande: disco(h((0, .062, .090)), X.R @ u_(c3(0, .30, 1)), .030 * e, .008, 9)
    else: disco(h((0, .175, -.040)), X.R @ u_(c3(0, .10, 1)), .066 * e, .010, 12, 12); [X.tira('diadema', [h((.066 * s, .050, -.03)), h((.082 * s, .120, -.045)), h((.062 * s, .165, -.042))], [.012 * e, .009 * e, .006 * e], pb, 'Head', grupo=g, parte=1, lados=4, mat=(.36, .16, 0, .008), liviana=.5) for s in (1, -1)]
def rodela_cuero(X, g, sol=False):
    """El escudo largo de cuero: el pelo manchado de la vaca que fue, el borde cosido con tiento, seco y levantado de una punta."""
    o, A = lugar_escudo(X.c); nu, nv = 9, 13; O = []; uu, vv = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(-1, 1, nv), indexing='ij'); w = .215 * np.sqrt(np.clip(1 - np.abs(vv) ** 2.6, .03, 1)) * (1 - .10 * vv); x = uu * w; y = vv * .345 + .02; z = .045 * (1 - uu ** 2) + .020 * (1 - vv ** 2) + .012 * np.sin(x * 30 + y * 12) * np.abs(uu) + .045 * np.clip(vv * -1 - .55, 0, 1) * (uu > 0) * uu; V = np.stack([x, y, z], -1).reshape(-1, 3); T = C.caras(nu, nv)[1]; va = ~((V[T][:, :, 1].mean(1) < -.20) & (V[T][:, :, 0].mean(1) < -.05)); T = T[va]; N = C.normales_de(V, T); T = T if N[:, 2].mean() > 0 else T[:, ::-1]; n = rn(V, (9, 6, 9), 89, 2); K = mez(RES_C, RES, sm(.02, .10, n)); K = mez(K, RES_H, sm(.26, .34, n)); bo = np.maximum(np.abs(uu), np.abs(vv)).ravel(); K = mez(K, RES_H * .9, sm(.80, 1.0, bo) * .75); K = mez(K, ARENA_, sm(.15, .5, rn(V, 13, 90, 2)) * .4); O.append((V, T, K, (.80, 0, .04, 0), 120)); O.append((V - [0, 0, .010], T[:, ::-1].copy(), np.tile(RES * .55, (len(V), 1)), (.9, 0, 0, 0), 120))
    b = np.linspace(-2.6, 2.7, 22); P = np.stack([np.sin(b) * .215 * (1 - .10 * np.cos(b)), np.cos(b) * .345 + .02, .016 + .012 * np.sin(b * 5)], 1); V, N, T, _ = C.tubo_malla(P, .0125, 4); O.append((V, T, mez(RES, RES_H, .5 + .5 * np.sin(np.arange(len(V)) // 4 * 2.2)), (.8, 0, 0, 0), 120))
    for s in (1, -1): V, N, T, _ = C.tubo_malla(np.array([(.10 * s, -.24, -.012), (.085 * s, .02, -.018), (.06 * s, .30, -.012)]), .0105, 4); O.append((V, T, PALO_C, (.85, 0, 0, 0), 120))
    if sol: n = 10; b = np.arange(n) * PI2 / n; c_ = np.array([0, .03, .074]); V = np.concatenate([[c_ + [0, 0, .016]], c_ + np.stack([np.cos(b) * .070, np.sin(b) * .070, 0 * b], 1)]); T = np.array([(0, 1 + j, 1 + (j + 1) % n) for j in range(n)], np.int32); O.append((V, T, np.concatenate([[ORO_ * 1.1], np.tile(BRON_C, (n, 1))]), (.32, .16, 0, .012), 120))
    V, N, T, K, M = C.junta_piezas(O, o, A); X.pon('rodela', V, N, T, K, M, 'escudo', g, 11, liviana=.36)
def hoz_bronce(X, g, k=1.0):
    """La hoz de bronce de la guardia: recta del puño hasta la mitad, y de ahí se abre en media luna con el filo por fuera."""
    O = []; y = np.linspace(-.095, .085, 6); V, N, T, _ = C.tubo_malla(np.stack([0 * y, y, 0 * y], 1), [.0225, .0165, .0160, .0165, .0170, .0190], 6); O.append((V, T, mez(h3('#6b4a2a'), LINO_, sm(-.2, .2, np.sin(V[:, 1] * 170))), (.85, 0, 0, 0), 60)); pts = C.curva([(0, .08, 0), (0, .19, .002), (0, .26, -.034), (0, .35, -.074), (0, .46, -.070), (0, .555, -.008), (0, .600, .085)], 15) * np.array([1, k, k]); q = np.linspace(0, 1, 15); w = np.interp(q, [0, .22, .32, .55, .84, 1], [.018, .020, .036, .056, .044, .005]) * k; t = u_(np.gradient(pts, axis=0)); fu = np.cross(t, [1.0, 0, 0]); fu = fu * np.sign(-(fu @ np.array([0, -.2, 1.0])))[:, None]; fu = -fu if fu[7] @ np.array([0, 0, -1.0]) < 0 else fu; A_ = [[p - f_ * a * .75, p + np.array([.0085 * (1 - .5 * q_), 0, 0]), p + f_ * a * 1.05, p - np.array([.0085 * (1 - .5 * q_), 0, 0])] for p, f_, a, q_ in zip(pts, fu, w, q)]; V, T = C.loft(A_); f4 = np.tile([0, 1, 2, 1], 15); qq = np.repeat(q, 4); ver = sm(-.05, .40, rn(V, 20, 91, 2)) * np.where(f4 == 2, .25, .85); K = mez(np.array([BRON, BRON_C * .95, BRON_C * 1.25])[f4], VERDIN, ver * .75); K = np.where((qq < .28)[:, None], mez(BRON, VERDIN, ver * .5), K); O.append((V, T, K, np.stack([.30 + .4 * ver, .20 - .15 * ver, 0 * ver, .010 * (1 - ver)], 1), 34)); O.append((lambda b: (b[0] + [0, .088, 0], b[2], BRON_C, (.36, .16, 0, .006), 80))(esfera_(.024, 3, 6))); o, A = lugar_puno(X.c, -1, KM); V, N, T, K, M = C.junta_piezas(O, o, A); X.pon('hoz', V, N, T, K, M, 'arma_r', g, 11, liviana=.45)
def arquero_arena(X):
    """Arco corto de dos curvas, de cuerno y tendón, y un carcaj de junco atado con lino."""
    P = ((0, -.525, -.085), (0, -.470, -.150), (0, -.360, -.140), (0, -.190, -.040), (0, 0, .012), (0, .210, -.040), (0, .395, -.140), (0, .515, -.155), (0, .580, -.085)); d = np.random.default_rng(3)
    def toca(k, Q):
        for y0, n, r0, g in ((-.052, 7, .0275, .0085), (.335, 3, .0240, .0070), (-.325, 3, .0240, .0070)):
            for j in range(n): y = y0 + .0150 * j; q = np.array([0, y, np.interp(y, Q[:, 1], Q[:, 2])]); k.tubo([q + [math.cos(a) * r0 * .9, .004 * math.sin(a + j), math.sin(a) * r0] for a in np.linspace(0, 6.283, 11)], g, k=.003, tag=7)
    def color(V, N, tg): n = rn(V, (30, 6, 30), 92, 2); K = mez(h3('#4a2f1a'), h3('#9a6c3a'), .45 + .55 * n); K = np.where((np.abs(V[:, 1]) > .44)[:, None], h3('#d9c9a0') * (.85 + .2 * n)[:, None], K); return np.where((tg == 7)[:, None], np.where((np.abs(V[:, 1]) < .09)[:, None], LAPIS, LINO_), K)
    arco_(X, P, [.0060, .0120, .0185, .0235, .0225, .0235, .0185, .0120, .0060], color, (0, .530, -.168), (0, -.480, -.165), toca, meta=340)
    o, A = X.marco('aljaba'); k = suelto(); n = 9
    for j in range(n): a = PI2 * j / n; k.tubo([(.046 * math.cos(a), -.285 + .012 * math.sin(j * 2), .046 * math.sin(a)), (.050 * math.cos(a), -.10, .050 * math.sin(a)), (.054 * math.cos(a), .062 + .014 * math.sin(j * 2.6), .054 * math.sin(a))], [.0195, .0200, .0190], k=.005)
    k.cap((0, -.27, 0), (0, -.02, 0), .040, .040, k=.006, tag=9); [k.tubo([(.070 * math.cos(a), y + .004 * math.sin(a * 2), .070 * math.sin(a)) for a in np.linspace(0, 6.283, 15)], .0095, k=.004, tag=7) for y in (-.235, -.215, -.055, -.035, .030)]
    def pj(V, N, T, tg): n = rn(V, (34, 5, 34), 93, 2); K = mez(h3('#8f7238'), h3('#d9bd78'), sm(-.4, .5, n)); K = np.where((tg == 7)[:, None], np.where((V[:, 1] > -.10)[:, None], CORNA * .9, LINO_CL * .85), np.where((tg == 9)[:, None], h3('#2a1e10'), K)); return mez(K, ARENA_, sm(.2, .5, rn(V, 8, 94, 2)) * .4), np.tile([.85, 0, .05, 0.0], (len(V), 1))
    X.L.append(cosa(k, .0046, 330, pj, o, A, 'aljaba', 'aljaba', 0, X.esq, 0, color=.03, liviana=.36)); V, N, T = correas_(X.c)[:3]; X.pon('cruz', V, N, T, mez(RES * .8, RES_H, sm(-.2, .5, rn(V, 22, 58, 3))), (.75, 0, .03, 0), 'spine_03', liviana=.4)
    PL = (h3('#efe6d2'), h3('#8d8478'), h3('#3b3430')); flechas_(X, lambda l, i: flecha_t(l, h3('#c9ad72'), h3('#7a5f34'), PL if i % 2 == 0 else PL[1:] + PL[:1], BRON_C))
def capa_lino(X, g):
    """El manto del capitán: lino blanco hasta las corvas, con su orilla azul, hecho jirones por la arena."""
    v, t, u, x = telas()['capa']; esq = X.esq; nb = len(esq.n); N = C.normales_de(v, t); ej = cuerpo_solido().w('spine_02', (0, 1.1, -.03)); d = (v - ej) * [1, 0, 1]
    if (N * d).sum(1).mean() < 0: N, t = -N, t[:, ::-1]
    M = np.zeros((len(v), nb)); cl_l, cl_r = np.maximum(sm(.22, .02, u), 0), sm(.78, .98, u); M[:, esq.i['clavicle_l']] = cl_l; M[:, esq.i['clavicle_r']] = cl_r; M[:, esq.i['spine_03']] = np.clip(1 - cl_l - cl_r, 0, 1); cols, us = TELAS['capa']; W = a_cadenas(esq, v, M, cols, us, u, np.clip((x - .16) / .82, 0, 1), sm(.14, .34, x)); K, MM = pinta_paño(v, N, t, x, LINO_, LINO_CL * 1.03, LINO_HO, 980, .2); n = rn(v, 11, 95, 2); K = mez(K, LAPIS, np.maximum(sm(.70, .72, x) * sm(.80, .78, x), sm(.05, .03, np.abs(u - .5))) * sm(.45, .1, n) * .9); X.pon('capa', v, N, t, K, MM, None, g, 10, meta=620, pesos=C.mejores(W, np.arange(nb)), rig=np.clip(1 - .75 * x, .15, 1), liviana=.25, color=.006, borde=30.0)
def viste_arena(X, arq):
    for m in X.L: hueso_arena(m)
    brasa_fria(X); vendajes(X, arq); faldon(X); collar_ancho(X, 16); turbante(X, 3, c_anil); diadema(X, 4); diadema(X, 8, True)
    if arq: arquero_arena(X); return
    hoz_bronce(X, 5); hoz_bronce(X, 10, 1.28); rodela_cuero(X, 2); rodela_cuero(X, 9, True); capa_lino(X, 11)
if ARQ: es.METAS.update(craneo=760, torax=1150, falsas=320, cadera=460, mano=280, hombro=210, pie=210, canilla=250)
else: es.METAS.update(torax=1500, falsas=400, cadera=560)
TIERRA_DE = dict(
    templo=dict(
        esqueleto=dict(id='esqueleto_templo', viste=viste_templo, huesos=('espada', 'hoz'), fuera=('munon',), luz=False, grupos={1: 'chaleco acolchado', 3: 'vincha con los cañones pelados', 4: 'rodela de caña', 5: 'garrote con dientes de piedra negra', 6: 'pierna derecha', 7: 'la pierna que le hizo el Templo', 8: 'el penacho (campeón)', 9: 'la cuerda de la cuenta', 10: 'garrote grande', 12: 'las raíces de la espalda', 16: 'cuentas de piedra verde'},
            variantes=[dict(n='contador', grupos=[1, 3, 5, 6, 9, 16], peso=4), dict(n='escudero', grupos=[3, 4, 5, 6, 12, 16], peso=3), dict(n='raigon', grupos=[1, 5, 7, 12], peso=3), dict(n='primero', grupos=[3, 5, 6, 9, 12], peso=2), dict(n='campeon', grupos=[1, 6, 8, 10, 12, 16], peso=0, talla=1.16)],
            nota='Yhuantl: los que bajaron contando y se equivocaron. Los sostienen las raíces del Templo (no llevan brasa). Mismos huesos y movimientos que esqueleto.'),
        arquero=dict(id='arquero_templo', viste=viste_templo, fuera=(), luz=False, grupos={1: 'chaleco acolchado', 3: 'vincha con los cañones pelados', 8: 'el penacho (campeón)', 12: 'las raíces de la espalda', 16: 'cuentas de piedra verde'},
            variantes=[dict(n='arquero', grupos=[3, 16], peso=4), dict(n='acolchado', grupos=[1, 3], peso=3), dict(n='raigon', grupos=[1, 12, 16], peso=3), dict(n='penacho', grupos=[1, 8, 12, 16], peso=0, talla=1.12)],
            nota='Yhuantl: el arquero del río, con arco largo de palma y las flechas de caña en una calabaza. Lo sostienen las raíces del Templo (no lleva brasa). Mismos huesos y movimientos que esqueleto_arquero.')),
    arena=dict(
        esqueleto=dict(id='esqueleto_arena', viste=viste_arena, fuera=('munon',), luz=True, grupos={2: 'escudo largo de cuero', 3: 'turbante', 4: 'diadema de la guardia', 5: 'hoz de bronce', 6: 'pierna derecha', 8: 'el sol de bronce (campeón)', 9: 'escudo con su sol', 10: 'hoz grande', 11: 'manto de lino', 15: 'el brillo de la brasa', 16: 'collar ancho, roto'},
            variantes=[dict(n='caravanero', grupos=[3, 5, 6, 15], peso=4), dict(n='guardia', grupos=[2, 4, 5, 6, 15, 16], peso=4), dict(n='escudero', grupos=[2, 3, 5, 6, 15], peso=2), dict(n='raso', grupos=[5, 6, 15, 16], peso=2), dict(n='capitan', grupos=[6, 8, 9, 10, 11, 15, 16], peso=0, talla=1.16)],
            nota='Sahrim: los de las caravanas y la guardia del sol. Mismos huesos, movimientos y brasa que esqueleto.'),
        arquero=dict(id='arquero_arena', viste=viste_arena, fuera=(), luz=True, grupos={3: 'turbante', 4: 'diadema de la guardia', 8: 'el sol de bronce (campeón)', 15: 'el brillo de la brasa', 16: 'collar ancho, roto'},
            variantes=[dict(n='arquero', grupos=[3, 15], peso=4), dict(n='guardia', grupos=[4, 15, 16], peso=4), dict(n='raso', grupos=[15, 16], peso=2), dict(n='capitan', grupos=[8, 15, 16], peso=0, talla=1.12)],
            nota='Sahrim: el arquero de la guardia del sol, con arco corto de dos curvas y carcaj de junco. Mismos huesos, movimientos y brasa que esqueleto_arquero.')))

# ================================================================== armar, mirar y escribir
def junto(tierra):
    Q = TIERRA_DE[tierra]['arquero' if ARQ else 'esqueleto']; v = lector()(f'{C.RAIZ}/acto1/cuerpos/{BASE}.c3d'); esq = v.esq; post, base = mod.esqueleto(); c = C.Carne(post, base, es.ESC); L = es.masas_hueso(esq, c); L = [m for m in L if m.nombre not in Q['fuera']]
    if ARQ:
        for m in L: m.grupo[:] = 0
    X = Cosas(L, esq, c); Q['viste'](X, ARQ); L = suma(X.L, ('raiz', 'pelitos', 'cuelgan', 'vincha', 'canon', 'cuentas', 'cuerda', 'pierna', 'lino', 'collar', 'turbante', 'diadema'))
    for p, b in ((1, 'neck_01'), (2, 'clavicle_l'), (3, 'upperarm_l'), (4, 'clavicle_r'), (5, 'upperarm_r'), (6, 'pelvis'), (7, 'thigh_l'), (8, 'pelvis'), (9, 'thigh_r')): o = X.T[esq.i[b]]; V = o + np.array([[0, .004, 0], [.004, -.002, 0], [-.004, -.002, 0], [0, 0, .004]]); T = np.array([[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 2, 1]], np.int32); L.append(Masa(f'tapa{p}', V, C.normales_de(V, T), T, HUESO_H, (.6, 0, 0, 0), C.uno(4, esq.i[b]), 100 + p, 0, 1, 9999, liviana=1))
    for m in L: m.cuaja()
    if Q['luz']: L.append(brillo_de([m for m in L if m.nombre in ('torax', 'falsas', 'cuello', 'hombro_l', 'hombro_r', 'talle2')], c.w('spine_03', es.BRASA), 15))
    no = ('tapa', 'brillo', 'llama', 'pelitos', 'canon', 'flecha', 'cuerda'); viste_ = lambda gs: [m for m in L if not m.nombre.startswith(no) and int(m.grupo[0]) in (0, *gs)]; ya = set()
    for q in Q['variantes']:
        nu = [m.nombre for m in viste_(q['grupos']) if (m.nombre, int(m.grupo[0])) not in ya]; A = {id(m): m.j[6] for m in L}; C.oclusion_j(viste_(q['grupos']), solo=nu)
        for m in viste_(q['grupos']):
            k = (m.nombre, int(m.grupo[0]))
            if k in ya: j = list(m.j); j[6] = A[id(m)]; m.j = tuple(j)
            ya.add(k)
    for m in L:
        if m.nombre in ('brasa', 'brillo'): j = list(m.j); j[6] = np.ones(len(j[0])); m.j = tuple(j)
    return Q, L, esq, v
def exporta_(Q, L, esq, v):
    import json, os
    F = json.loads(json.dumps(mod.FICHA)); F.update(variantes=Q['variantes'], grupos={str(k): n for k, n in Q['grupos'].items()}, nota=Q['nota'])
    if not Q['luz']: F.pop('luces', None); F.pop('apagaAlMorir', None)
    K = [dict(n=n, q=q, r=r, dur=k['dur'], fps=k['fps'], bucle=k['bucle'], ev=k['ev'], **({'zancada': k['zancada']} if 'zancada' in k else {})) for n, (k, r, q) in v.clips.items()]; cad = {k: {a: b for a, b in q.items() if a != 'grupo'} for k, q in mod.CUELGAN.items()}; ruta = (os.environ.get('SALE_EN') or f'{C.RAIZ}/acto1/cuerpos') + f"/{Q['id']}.c3d"
    C.escribe_c3d(ruta, Q['id'], L, esq, K, mod.ALTO, dict(cadenas=C.ficha(Q['id'], esq, F, cad, K), mira=F.get('mira'))); pon_pistas(ruta, v.pistas)
def hoja_(Q, L, sal, k=4, rumbos=(30, 75, 205)):
    """Cada variante de frente, de lado y de espaldas, grande, y a la medida del juego."""
    from PIL import Image
    F = []
    for q in Q['variantes']: X = C.juntos(L, q['grupos']); V, N, T, A, M = X; print(q['n'], len(T)); a = C.hoja([C.pinta(V, N, A, M, T, r, k, (78, 100), luz=C.DIA, pie=(39, 88)) for r in rumbos], len(rumbos), 1); b = C.hoja([C.juega(V, N, A, M, T, r, 1, (78, 100), (39, 88), l) for r, l in ((45, C.JUEGO), (225, C.FUEGO))], 1, 2); F.append((a, b))
    w = max(a.width + b.width for a, b in F); O = Image.new('RGB', (w, sum(max(a.height, b.height) for a, b in F)), (8, 9, 11)); y = 0
    for a, b in F: O.paste(a, (0, y)); O.paste(b, (a.width, y)); y += max(a.height, b.height)
    O.save(sal); print(O.size)
if __name__ == '__main__':
    tierra, que = sys.argv[1], sys.argv[3] if len(sys.argv) > 3 else 'armar'; ruta = f"{D0}/{tierra}.pkl"
    if que == 'armar' or 'de_nuevo' in sys.argv: Q, L, esq, v = junto(tierra); pickle.dump((L, esq), open(ruta, 'wb')); print(sorted(((m.nombre, int(m.grupo[0]), len(m.j[2]), len(m.j[0])) for m in L), key=lambda e: -e[2])[:40]); print('puntos', sum(len(m.j[0]) for m in L), 'triángulos', sum(len(m.j[2]) for m in L))
    else: Q = TIERRA_DE[tierra]['arquero' if ARQ else 'esqueleto']; L, esq = pickle.load(open(ruta, 'rb')); v = lector()(f'{C.RAIZ}/acto1/cuerpos/{BASE}.c3d')
    if que in ('armar', 'hoja'): hoja_(Q, L, f"{D0}/{Q['id']}.png")
    if que == 'exportar': exporta_(Q, L, esq, v)
