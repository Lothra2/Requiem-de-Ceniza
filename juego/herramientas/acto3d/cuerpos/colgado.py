"""El colgado del Páramo: el muerto de los árboles y de las horcas. No es un enemigo: es un adorno que se mece. El juego lo cuelga por la punta de la soga, que está en el origen; el muerto queda hacia abajo.
Tres muertos con el mismo esqueleto: el ladrón (camisa, botas, las manos atadas atrás y la tabla de su culpa al cuello), la mujer (camisón rasgado, descalza, el pelo mojado en la cara) y el monje (hábito y capucha
caída, una bota sí y la otra no).

    $PY colgado.py carne | tela | armar | exportar | retrato [variante] [clip:segundo] [rumbo] [salida]

Grupos: 1 el ladrón, 2 la mujer, 3 el monje, 4 brazos sueltos, 5 pie derecho descalzo, 6 pie izquierdo descalzo, 7 la bota que le queda al monje."""
import sys, math, numpy as np
import comun_cuerpos as C, zombi as zb, bandido as bd, penitente as pe
from comun_cuerpos import cu, f, UNE, QUITA, u_, qmat, qmul, qinv, qrot, qeje, sm, mez, rn, Masa, ondas, campo_de, cae, tira, junta, camino, mirar, crudo, manto, junta_piezas
D = f'{C.TMP}/colgado'; C.os.makedirs(D, exist_ok=True)
ESC = 0.96; KM = 1.24; LARGO = 1.60                                                                    # talla, tamaño de las manos y la soga desde la nuca
SALE = f'{C.RAIZ}/acto1/cuerpos/colgado.c3d'
c3 = lambda *a: np.array(a, float)

# ---------------------------------------------------------------- la postura: el cuello largo y quebrado hacia un lado, los hombros vencidos, las puntas de los pies buscando el piso
def esqueleto(atado=False):
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC); e.t[e.i['Head']] = e.t[e.i['Head']] * 1.42; q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a); A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = g('pelvis', cu.X_, -6); q = g('pelvis', cu.Y_, 5)
    for b, x, z, y in (('spine_01', 4, -1, 1), ('spine_02', 6, -3, 2), ('spine_03', 7, -3, 3), ('neck_01', 13, 15, 0), ('Head', 19, 31, -16), ('clavicle_l', 4, -13, -4), ('clavicle_r', 3, 9, 5)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    q = A('upperarm_l', (.165, -.98, .03)); q = A('lowerarm_l', (.03, -.965, .26)); q = A('hand_l', (-.05, -.975, .20), 10); q = A('upperarm_r', (-.115, -.985, .07)); q = A('lowerarm_r', (.035, -.985, .16)); q = A('hand_r', (.06, -.985, .12), -10)
    q = A('thigh_l', (.045, -.99, .115)); q = A('calf_l', (-.030, -.985, -.165)); q = A('foot_l', (.030, -.885, .465)); q = A('thigh_r', (-.020, -.998, .035)); q = A('calf_r', (.020, -.990, -.120)); q = A('foot_r', (.045, -.920, .390))
    if atado:
        for s, x, y, z, p in (('l', .030, .985, -.158, (1, -.1, -.45)), ('r', -.034, .955, -.172, (-1, -.1, -.45))):
            c = C.Carne(e.copia(), base, ESC); c.esq.q = q; c.T, c.Q = c.esq.mundo(); q = cu.alcanza(e, q, (f'upperarm_{s}', f'lowerarm_{s}', f'hand_{s}'), c.w('pelvis', (x, y, z)), p); q = cu.orienta(e, q, f'hand_{s}', C.punto_mano((-.30 if s == 'l' else .34, -.92, -.10), (-.75 if s == 'l' else .75, .10, -.60)))
    e.q = q; return e, base
def cuello_p(c, t): a, b = c.T[c.esq.i['neck_01']], c.T[c.esq.i['Head']]; return a + (b - a) * t
def nudo_p(c): return cuello_p(c, .62) + np.array([.034, .030, -.058]) * ESC                             # de dónde sale la soga: atrás y a su izquierda, por eso la cabeza se le va para el otro lado
def punta_p(c): return nudo_p(c) + [0, LARGO, 0]
def huesos_completos():
    e, base = esqueleto(); c = C.Carne(e.copia(), base, ESC); a, b = nudo_p(c), punta_p(c); e.cadena('tela_soga', 'neck_01', np.linspace(a, b, 6)); X = np.load(f'{D}/tela.npz'); n, m = X['n']; M = X['mujer'].reshape(n, m, 3); H = X['monje'].reshape(n, m, 3)
    for i, t in enumerate(T_FALDA): k = int(round(t / (2 * math.pi) * n)) % n; e.cadena(f'tela_{"abcd"[i]}', 'pelvis', np.array([(M[k, int(v * (m - 1))] + H[k, int(v * (m - 1))]) / 2 for v in (.12, .55, .98)]))
    p = pelo_eje(c); e.cadena('pelo_a', 'Head', p); return e
T_FALDA = tuple(np.radians([40, 130, 220, 310]))

# ---------------------------------------------------------------- la carne y la ropa
FLOJA = ((10, 14, 26, 18), (3, 18, 30, 20), (-4, 24, 34, 22), (-11, 30, 34, 24), (0, 0, 0)); PULGAR_F = ((24, 20), (8, 30), (-20, 30))       # la mano muerta: los dedos apenas curvados
def cabeza(c):
    """La cara del muerto (la misma debajo del pelo y de la capucha), el cuello estirado y marcado por la soga."""
    zb.cabeza(c, True); a, b = c.T[c.esq.i['neck_01']], c.T[c.esq.i['Head']]; c.cap(a, cuello_p(c, .5), .047 * ESC, .040 * ESC, k=.03); c.cap(cuello_p(c, .5), b + (b - a) * .08, .040 * ESC, .046 * ESC, k=.03)
    P, d = lazo(c, .0445); c.tubo(np.concatenate([P, P[:1]]), .0125 * ESC, k=.010, op=QUITA)
def lazo(c, r=.052, n=18):
    """Por dónde aprieta la soga: baja adelante, debajo de la quijada, y sube atrás hasta el nudo."""
    a, b = c.T[c.esq.i['neck_01']], c.T[c.esq.i['Head']]; y = u_(b - a); x = u_(np.cross(y, [0, 0, 1.0])); z = np.cross(x, y); t = np.linspace(0, 2 * math.pi, n + 1)[:-1]; o = cuello_p(c, .60); d = np.cos(t)[:, None] * -z + np.sin(t)[:, None] * x; k = nudo_p(c) - o; sube = np.clip(d @ u_(k - y * (k @ y)), 0, 1) ** 2; return o + d * (r * ESC * (1 + .22 * sube))[:, None] + y * (.034 * sube - .012)[:, None], d
def camisa(c):
    """La camisa ancha, salida del pantalón."""
    w, e = c.w, c.e; n = np.array; F = lambda b: (c.giro_w(b) @ n([0, 0, 1.0]), 1.36)
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .850, .172), ('pelvis', .960, .152), -.012), (('pelvis', .960, .152), ('spine_01', 1.090, .140), -.012), (('spine_01', 1.090, .140), ('spine_03', 1.330, .164), -.012), (('spine_03', 1.330, .164), ('spine_03', 1.455, .138), -.022)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e, r1 * e, k=.040, chata=F(b0))
    for s in (1, -1): c.huevo(w('clavicle', (.140, 1.450, -.030), s), n([.074, .056, .068]) * e, c.giro_w('clavicle', s), k=.045)
    c.cap(w('pelvis', (0, .790, -.012)), w('pelvis', (0, .720, -.012)), .30 * e, .30 * e, k=.006, op=QUITA); c.cap(w('spine_03', (0, 1.470, .050)), w('spine_03', (0, 1.360, .130)), .046 * e, .012 * e, k=.012, op=QUITA, tag=9)                      # el ruedo cortado y el escote
def mangas(c, r=1.0, ancha=0.0):
    m, e = c.m, c.e
    for s in (1, -1):
        c.huevo(m('upperarm', (.002, .06, 0), s), np.array([.064, .078, .064]) * e * r, c.giro_m('upperarm', s), k=.03); c.cap(m('upperarm', (0, .06, 0), s), m('upperarm', (0, 1, 0), s), .0590 * e * r, .0530 * e * r, k=.03); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, .86, 0), s), .0530 * e * r, (.0480 + ancha) * e * r, k=.02)
        c.cap(m('lowerarm', (0, .84, 0), s), m('lowerarm', (0, 1.02, 0), s), (.034 + ancha * .9) * e, (.036 + ancha * .9) * e, k=.004, op=QUITA, tag=9)
def brazos_sueltos(c):
    for s in (1, -1): C.brazo_seco(c, s, 1.44, 1.42); C.mano(c, s, FLOJA, KM, .7, una=.004, gordo=1.04, pulgar=PULGAR_F)
def pies(c, lados):
    for s in lados: C.pierna_seca(c, s, 1.42); C.pie_desnudo(c, s, 1.18)
def bota(c, s):
    """La bota sola (el mismo corte que la del bandido, sin la calza)."""
    k = C.Carne(c.esq, c.base, ESC); m, e = k.m, k.e; A = k.giro_m('calf', s); k.cap(m('calf', (0, .40, -.006), s), m('calf', (0, .48, -.006), s), .0700 * e, .0600 * e, k=.004); k.cap(m('calf', (0, .46, -.006), s), m('calf', (0, .94, -.004), s), .0560 * e, .0430 * e, k=.010); k.huevo(m('calf', (0, .60, -.018), s), np.array([.0490, .085, .0490]) * e, A, k=.03); B = k.giro_w('foot', s); W = lambda x, y, z: k.w('foot', (.089 + x, y, z), s); Bo = lambda x, y, z: k.w('ball', (.089 + x, y, z), s)
    k.huevo(W(0, .050, -.060), np.array([.0360, .0430, .0400]) * e, B, k=.02); k.cap(W(0, .090, -.034), W(.003, .050, .056), .0410 * e, .0320 * e, k=.03); k.cap(W(.002, .042, .036), Bo(.006, .034, .108), .0360 * e, .0300 * e, k=.02); k.huevo(Bo(.007, .031, .122), np.array([.0370, .0250, .0440]) * e, B, k=.02); k.cap(W(0, .010, -.062), Bo(.006, .010, .126), .0340 * e, .0380 * e, k=.004, tag=6, chata=(B @ np.array([0, 1.0, 0]), 3.0)); k.cap(m('calf', (0, .30, -.006), s), m('calf', (0, .44, -.006), s), .0600 * e, .0520 * e, k=.004, op=QUITA, tag=9); return k
def talle(c, r=1.0):
    """El cuerpo del camisón o del hábito, de la cintura para arriba."""
    w, e = c.w, c.e; n = np.array; F = lambda b: (c.giro_w(b) @ n([0, 0, 1.0]), 1.36)
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .985, .138), ('spine_01', 1.075, .126), -.014), (('spine_01', 1.075, .126), ('spine_03', 1.330, .150), -.012), (('spine_03', 1.330, .150), ('spine_03', 1.450, .128), -.022)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e * r, r1 * e * r, k=.040, chata=F(b0))
    for s in (1, -1): c.huevo(w('clavicle', (.132, 1.452, -.030), s), n([.066, .050, .062]) * e * r, c.giro_w('clavicle', s), k=.040)
def capucha_caida(c):
    """La capucha del hábito, echada atrás: un rollo grueso alrededor del cuello y la bolsa en la espalda."""
    w, e = c.w, c.e
    for y, z, a, r in ((1.500, .070, .128, .030), (1.476, .098, .150, .026)): c.tubo([w('spine_03', (a * math.sin(t), y + .050 * (1 - math.cos(t)) * .5 + .006 * math.sin(3 * t), -.050 + (z + .050) * math.cos(t))) for t in np.linspace(-math.pi, math.pi, 17)], r * e, k=.022)
    c.huevo(w('spine_03', (0, 1.470, -.150)), np.array([.092, .080, .050]) * e, c.giro_w('spine_03'), k=.04); c.tubo([w('spine_03', q) for q in ((0, 1.440, -.180), (.010, 1.350, -.190), (.004, 1.270, -.172))], np.array([.060, .036, .010]) * e, k=.03)
def pelo_eje(c): h, R = zb.marco_cabeza(c); a = h((.004, -.020, .092)); return np.array([a, a + [.004, -.17, .012], a + [.004, -.35, .004]])
def pelo(c):
    """El pelo largo y mojado: con la cabeza caída le tapa la cara entera."""
    h, R = zb.marco_cabeza(c); campo = campo_de(c); r = np.random.default_rng(7); P, V, L = [], [], []
    for ra, y0, n_, l0, a0, a1 in ((.036, .104, 20, .58, 0, 360), (.066, .070, 22, .50, 30, 330), (.080, .022, 16, .44, 74, 286)):
        for i in range(n_): a = math.radians(a0 + (a1 - a0) * (i + .4 * r.random()) / n_); P.append(h((math.sin(a) * ra, y0 - .012 * r.random(), -.012 + math.cos(a) * ra * 1.25))); V.append(R @ np.array([math.sin(a), -.35, math.cos(a)])); L.append(l0 * (.80 + .34 * r.random()))
    n = len(P)
    X = cae(np.array(P), np.array(V), .72, .014, campo, .010 + .006 * r.random(n), .60, piso=-9); k = C.Carne(c.esq, c.base, ESC); e = zb.KC * ESC
    for x, l in zip(X, L): m = max(5, int(l / .014)); q = x[:m:3]; u = np.linspace(0, 1, len(q)); q = q + np.stack([rn(q, 13, 60 + j) for j in range(3)], 1) * .009 * u[:, None]; k.tubo(q, .0150 * (1 - .62 * u ** 2.0) * (.9 + .25 * r.random()), k=.006)
    k.huevo(h((0, .032, -.020)), np.array((.0775, .0880, .0960)) * e, R, k=.012); return k
def carne(h=0.0044):
    esq, base = esqueleto(); O = {}; N_ = lambda: C.Carne(esq, base, ESC)
    def guarda(n, c, paso, tramos=None):
        V, N, T, tg = c.malla(paso)
        if tramos: V, N = C.pliega(V, N, T, tramos)
        O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'g{n}': tg})
    c = N_(); cabeza(c); c.cap(c.w('spine_03', (0, 1.44, -.02)), c.T[esq.i['neck_01']], .070 * ESC, .046 * ESC, k=.05); guarda('cab', c, h * .7)
    c = N_(); bd.piernas(c); c.cap(c.w('pelvis', (0, .93, -.012)), c.w('spine_01', (0, 1.04, -.012)), .120 * ESC, .110 * ESC, k=.04, tag=8); guarda('lad', c, h, bd.tramos_tela(c, 'flaco')); c = N_(); camisa(c); guarda('cam', c, h, [(c.w('pelvis', (0, .80, -.01)), c.w('spine_03', (0, 1.42, -.02)), .20, .0090, .050, .9)])
    ea, _ = esqueleto(True); c = C.Carne(ea, base, ESC); mangas(c); m = c.m; guarda('mat', c, h * .9, [(m('upperarm', (0, .05, 0), s), m('upperarm', (0, 1, 0), s), .070, .0080, .034, .9) for s in (1, -1)] + [(m('lowerarm', (0, -.05, 0), s), m('lowerarm', (0, .95, 0), s), .062, .0070, .030, .8) for s in (1, -1)])
    c = C.Carne(ea, base, ESC); [C.mano(c, s, bd.PUNO if s > 0 else FLOJA, KM, .7, una=.003, gordo=1.04, pulgar=PULGAR_F) for s in (1, -1)]; [c.cap(c.m('lowerarm', (0, .80, 0), s), c.T[ea.i['hand_l' if s > 0 else 'hand_r']], .021 * ESC, .020 * ESC, k=.01) for s in (1, -1)]; guarda('mma', c, h * .7)
    c = N_(); brazos_sueltos(c); guarda('bra', c, h * .8); c = N_(); pies(c, (-1,)); guarda('pid', c, h * .8); c = N_(); pies(c, (1,)); guarda('pii', c, h * .8); guarda('bot', bota(N_(), 1), h * .9)
    c = N_(); talle(c); guarda('tam', c, h, [(c.w('pelvis', (0, .98, -.01)), c.w('spine_03', (0, 1.42, -.02)), .17, .0060, .040, .8)])
    c = N_(); talle(c, 1.10); mangas(c, 1.10, .030); capucha_caida(c); m = c.m; guarda('tao', c, h, [(c.w('pelvis', (0, .98, -.01)), c.w('spine_03', (0, 1.42, -.02)), .19, .0085, .050, .7)] + [(m('upperarm', (0, .05, 0), s), m('lowerarm', (0, .95, 0), s), .085, .0085, .045, .9) for s in (1, -1)])
    c = N_(); cabeza(c); c.cap(c.w('spine_03', (0, 1.44, -.02)), c.T[esq.i['neck_01']], .070 * ESC, .046 * ESC, k=.05); talle(c); guarda('pel', pelo(c), h * .8); np.savez(f'{D}/carne.npz', **O)

# ---------------------------------------------------------------- las faldas: el camisón hasta media canilla, el hábito hasta el tobillo; caen sin piso debajo
def tela(cuadros=54):
    esq, base = esqueleto(); q = {}; sol = {}; n, m = 72, 40
    for nom, r, y1, ab in (('mujer', 1.0, .330, .075), ('monje', 1.10, .115, .105)):
        c = C.Carne(esq, base, ESC); talle(c, r); pies(c, (1, -1)); ct = campo_de(c); P0, d0, t = C.cerco(c, ct, 'pelvis', 1.030, n, off=.010); pv = c.w('pelvis', (0, .95, -.012)); pf = (c.T[esq.i['foot_l']] + c.T[esq.i['foot_r']]) / 2 + [0, .06, .02]; ys = np.linspace(P0[:, 1].min() - .015, c.w('pelvis', (0, y1, 0))[1], m); G, _, d = pe.funda(ct, np.array([pv[0], 0, pv[2]]), np.array([pf[0], 0, pf[2]]), n, ys, off=.022, abre=ab); w = np.linspace(0, 1, m)
        k = np.clip(w * 6, 0, 1)[None, :, None]; G = P0[:, None] * (1 - k) + G * k; pl = (.002 + .024 * sm(.05, .9, w))[None] * (1 + np.sin(t * 8 + 1.2 * np.sin(t * 2 + r)))[:, None]; B = C.aparta((G + d[:, None] * pl[..., None]).reshape(-1, 3), ct, .012); tt, ww = (x.ravel() for x in np.meshgrid(t, w, indexing='ij')); V, N, T, _ = c.malla(.009, 14000); q[nom] = dict(V=B, quads=C.caras(n, m, cerrada=True)[0], fijo=np.where(ww < .5 / (m - 1), 1.0, 0), masa=.5, doblez=1.0, tension=22, corte=8, dist=.007, aire=1.1); sol[nom] = (V, T, ct)
    O = {}
    for nom in q: V, T, ct = sol[nom]; O[nom] = C.aparta(C.suelta({nom: q[nom]}, [(V, T)], cuadros, [((.55, .0, -.8), 1.7, .5)])[nom], ct, .007)
    np.savez(f'{D}/tela.npz', mujer=O['mujer'], monje=O['monje'], t=tt, w=ww, n=(n, m))
def faldas():
    X = np.load(f'{D}/tela.npz'); n, m = X['n']; O = {}
    for nom, s0 in (('mujer', 80), ('monje', 90)):
        F = np.concatenate([X[nom], X['t'][:, None], X['w'][:, None]], 1).reshape(n, m, 5); F = np.concatenate([F, F[:1]], 0); F[-1, :, 3] = 2 * math.pi; F = C.afina(F, 3); a, b, _ = F.shape; T = C.caras(a, b)[1]; F = F.reshape(-1, 5); t, w = F[:, 3], F[:, 4]; g = .985 - (.120 if nom == 'mujer' else .050) * (.5 + .5 * ondas(t / 6.283, 5, s0)) - .035 * np.abs(ondas(t / 6.283, 21, s0 + 1)) - w
        for c_, v0, an in (((.45, .42, .20), (1.35, .72, .11), (2.2, .60, .16), (3.3, .38, .17), (4.4, .66, .13), (5.45, .54, .19)) if nom == 'mujer' else ((1.1, .82, .06), (2.8, .74, .06), (4.2, .86, .05))): g = np.minimum(g, (np.abs(t - c_ - .14 * ondas(w, 5, int(c_ * 10) + s0)) - an * np.clip((w - v0) / .30, -1, 1.3)) * .3)
        for a_, b_, ra, rb, s in (((.95, .40, .11, .035, 7), (3.9, .62, .13, .04, 8)) if nom == 'mujer' else ((2.0, .55, .10, .03, 9),)): q = np.sqrt(((t - a_) / ra) ** 2 + ((w - b_) / rb) ** 2) + .5 * rn(np.stack([t * 6, w * 24, t * 0 + s], 1), 1, s); g = np.minimum(g, (q - 1) * .02)
        v, tr, at = C.recorta(F[:, :3], T, g, F[:, 3:]); O[nom] = (v, tr, at[:, 0], at[:, 1])
    return O

# ---------------------------------------------------------------- la pintura
PIEL, PIEL_C, PIEL_H, LIVOR = c3(.455, .455, .430), c3(.590, .580, .530), c3(.290, .280, .285), c3(.285, .218, .245); LINO, LINO_C, LINO_H = c3(.500, .470, .385), c3(.615, .590, .500), c3(.255, .225, .175); LANA, LANA_C, LANA_H = c3(.245, .195, .155), c3(.400, .330, .260), c3(.110, .085, .070); CAMISON, CAMISON_C, CAMISON_H = c3(.455, .450, .385), c3(.595, .585, .505), c3(.215, .205, .165)
CALZA, CALZA_C, CALZA_H, CUERO, CUERO_C, CUERO_H = c3(.270, .255, .200), c3(.395, .375, .300), c3(.125, .115, .092), c3(.265, .180, .120), c3(.430, .310, .215), c3(.115, .080, .058); SOGA, SOGA_C, SOGA_H, PELO, PELO_C, TABLA, TABLA_C, TINTA, SANGRE = c3(.440, .360, .235), c3(.600, .510, .355), c3(.190, .145, .095), c3(.085, .070, .068), c3(.215, .180, .165), c3(.335, .255, .180), c3(.530, .430, .315), c3(.085, .060, .055), c3(.240, .060, .050); BARRO = c3(.165, .125, .092)
def musgo(K, V, N, s0): return mez(K, c3(.30, .335, .225), sm(.12, .55, rn(V, 8, s0, 3) + .30 * N[:, 1]) * .38)
def piel(V, N, T, y0, y1, s0):
    """Piel de ahorcado: gris de cera arriba y morada abajo, donde se le juntó la sangre (de y0 para abajo hasta y1)."""
    K, n1, n2, cv = manto(V, N, T, PIEL, PIEL_C, PIEL_H, s0, 5, .5, .6); b = sm(y0, y1, V[:, 1] + .05 * n1); K = mez(K, LIVOR, b * .80); return mez(K, LIVOR * .62, sm(.75, 1.0, b) * sm(-.1, .4, n2) * .5), np.stack([.52 + .08 * n2, 0 * n1, .22 + 0 * n1, 0 * n1], 1)
VARIANTES = [dict(n='ladron', grupos=[1], peso=3), dict(n='mujer', grupos=[2, 4, 5, 6], peso=3), dict(n='monje', grupos=[3, 4, 5, 7], peso=3)]
GRUPOS = {1: 'el ladrón entero', 2: 'camisón y pelo', 3: 'el hábito', 4: 'los brazos sueltos', 5: 'el pie derecho descalzo', 6: 'el pie izquierdo descalzo', 7: 'la bota izquierda'}
def armar(cuaja=True):
    Z = np.load(f'{D}/carne.npz'); esq = huesos_completos(); nb = len(esq.n); post, base = esqueleto(); c = C.Carne(post, base, ESC); L = []; todos = np.arange(nb); J = lambda n: c.T[c.esq.i[n]]; ge = lambda n: (Z[f'{q}{n}'] for q in 'VNTg'); S = lambda x, y, z: c.w('spine_03', (x, y, z))
    def pesos(V, k): return C.pesos_carne(V, k, list(cu.NUCLEO), h=.020)
    # la cabeza
    V, N, T, tg = ge('cab'); k = C.Carne(post, base, ESC); cabeza(k); k.cap(S(0, 1.44, -.02), J('neck_01'), .070 * ESC, .046 * ESC, k=.05); h, R = zb.marco_cabeza(c); p = (V - h((0, 0, 0))) @ R / (zb.KC * ESC); X_ = np.abs(p[:, 0]); K, M = piel(V, N, T, -9, -10, 700); n2 = rn(V, 27, 701, 2)
    cu_ = np.sqrt(((X_ - .0335) / .0290) ** 2 + ((p[:, 1] + .004) / .0240) ** 2) + .10 * n2; ad = sm(.02, .05, p[:, 2]); K = mez(K, LIVOR * .8, sm(1.35, .7, cu_) * ad * .85); K = mez(K, c3(.09, .06, .07), sm(.84, .52, cu_) * ad * .9); K = mez(K, LIVOR, sm(.02, -.10, p[:, 1]) * .45); bo = np.sqrt((X_ / .040) ** 2 + ((p[:, 1] + .080) / .030) ** 2); K = mez(K, SANGRE * .8, sm(1.2, .6, bo + .15 * n2) * ad * .8); P, d = lazo(c); q = np.min(np.linalg.norm(V[:, None] - P[None], axis=2), 1); K = mez(K, c3(.33, .10, .14), sm(.040, .014, q) * .8); K = mez(K, PELO * 1.3, sm(.045, .070, p[:, 1] + .3 * (-.02 - p[:, 2]) * (p[:, 2] < -.02) + .010 * rn(V, 50, 702, 2)) * .92)
    K[tg == 4] = c3(.07, .035, .04); K[tg == 9] = K[tg == 9] * .4; e_ = tg == 3; K[e_] = c3(.62, .62, .52); M[e_] = (.15, 0, .1, 0); g = tg == 6; K[g] = c3(.60, .53, .38); g = tg == 7; K[g] = c3(.25, .09, .14); L.append(Masa('cabeza', V, N, T, K, M, pesos(V, k), 0, 0, 1, 760, np.where((p[:, 2] > 0) & (p[:, 1] < .06) & (p[:, 1] > -.12), 1.4, .8), color=.010))
    # la soga: el lazo que aprieta, el nudo con sus vueltas, y la que sube
    pint = lambda V: mez(mez(SOGA, SOGA_C, sm(-.2, .4, rn(V, 30, 710, 2))), SOGA_H, sm(.0, .5, rn(V, 14, 711, 2)) * .6); P, d = lazo(c, .0535, 14); G = [C.tubo_malla(P, .0150, 6, .12, 120, abierto=False)[:3]]; a, b = nudo_p(c), punta_p(c); q = np.linspace(-.035, .115, 13); V, N, T, uv = C.tubo_malla(a + np.array([0, 1.0, 0]) * q[:, None], .0250 + .0070 * np.abs(np.sin(np.arange(13) * math.pi / 2)) * (np.arange(13) > 0), 7); G.append((V, N, T)); G.append(C.tubo_malla(C.curva([a + [.016, -.010, 0], a + [.032, -.055, -.010], a + [.024, -.130, -.004]], 5), np.array([.0135, .0135, .0130, .0125, .0190]), 5)[:3]); V, N, T = junta(G); L.append(Masa('lazo', V, N, T, pint(V), (.85, 0, 0, 0), C.uno(len(V), esq.i['neck_01']), 0, 0, 1, 9999, liviana=.5))
    n = 21; V, N, T, uv = C.tubo_malla(np.linspace(a + [0, .08, 0], b, n), np.r_[np.full(n - 1, .0145), .0145], 6, .16, 95); x = np.clip((V[:, 1] - a[1]) / LARGO * 5 - .5, 0, 4); i = np.minimum(np.floor(x).astype(int), 3); fr = x - i; I = np.zeros((len(V), 4), int); W = np.zeros((len(V), 4)); ID = np.array([esq.i[f'tela_soga_{j + 1}'] for j in range(5)]); I[:, 0], I[:, 1] = ID[i], ID[i + 1]; W[:, 0], W[:, 1] = 1 - fr, fr; L.append(Masa('soga', V, N, T, pint(V), (.85, 0, 0, 0), (I, W), 0, 0, 1, 9999, liviana=.5))
    G = [C.tubo_malla(b + np.stack([np.cos(t) * .030, np.sin(t * 2) * .012 - .022, np.sin(t) * .026], 1), .0150, 5, abierto=False)[:3] for t in (np.linspace(0, 2 * math.pi, 9)[:-1],)] + [C.tubo_malla(C.curva([b + [.026, -.02, .01], b + [.052, -.05, .016], b + [.050, -.14, .010]], 5), np.array([.0130, .0130, .0125, .0120, .0060]), 5)[:3]]; V, N, T = junta(G); L.append(Masa('amarre', V, N, T, pint(V), (.85, 0, 0, 0), C.uno(len(V), ID[4]), 0, 0, 1, 9999, liviana=.6))
    # el ladrón: camisa, calzas y botas; las mangas y las manos atadas atrás van pegadas a la espalda
    k = C.Carne(post, base, ESC); bd.piernas(k); camisa(k); es = lambda n: C.uno(n, esq.i['spine_03']); V, N, T, tg = ge('lad'); bota_ = np.isin(tg, (2, 6, 7)); K2, n1, n2, cv = manto(V, N, T, CALZA, CALZA_C, CALZA_H, 725, 7, .7, .6); K3 = manto(V, N, T, CUERO, CUERO_C, CUERO_H, 730, 5, .8, .5)[0]; K = np.where(bota_[:, None], K3, mez(K2, c3(.17, .15, .085), sm(.13, .03, np.abs(V[:, 0] + .01) + .25 * np.maximum(V[:, 1] - J('thigh_l')[1], 0)) * sm(J('calf_l')[1] - .10, J('thigh_l')[1], V[:, 1]) * .6)); K = musgo(K, V, N, 735); Kp = C.Carne(post, base, ESC); bd.piernas(Kp); C.tronco_seco(Kp)
    L.append(Masa('calzas', V, N, T, K, np.stack([np.where(bota_, .45, .78), 0 * n1, 0 * n1, 0 * n1], 1), pesos(V, Kp), 0, 1, 1, 900, np.where(V[:, 1] > J('thigh_l')[1] - .02, .3, 1.1), color=.010))
    V, N, T, tg = ge('cam'); K, n1, n2, cv = manto(V, N, T, LINO, LINO_C, LINO_H, 720, 7, .7, .6); dc = np.linalg.norm(V - J('neck_01'), axis=1); K = mez(K, SANGRE * 1.15, sm(.30, .10, dc + .10 * n2) * sm(-.2, .3, N[:, 2]) * .75); K = mez(K, LINO_H, sm(.12, .0, V[:, 1] - c.w('pelvis', (0, .80, 0))[1] + .04 * n1) * .6); K = musgo(K, V, N, 736); K[tg == 9] = LINO_H * .5; kc = C.Carne(post, base, ESC); C.tronco_seco(kc, 1.15); camisa(kc); L.append(Masa('camisa', V, N, T, K, (.78, 0, .08, 0), pesos(V, kc), 0, 1, 1, 640, None, color=.010))
    V, N, T, tg = ge('mat'); K, n1, n2, cv = manto(V, N, T, LINO, LINO_C, LINO_H, 740, 7, .7, .6); K = musgo(K, V, N, 741); K[tg == 9] = LINO_H * .5; L.append(Masa('mangas_atadas', V, N, T, K, (.78, 0, .08, 0), es(len(V)), 0, 1, 1, 430, None, color=.010)); V, N, T, tg = ge('mma'); K, M = piel(V, N, T, J('pelvis')[1] + .25, J('pelvis')[1] + .06, 745); L.append(Masa('manos_atadas', V, N, T, K, M, es(len(V)), 0, 1, 1, 330, None)); ea, _ = esqueleto(True); c2 = C.Carne(ea, base, ESC); a_, b_ = c2.m('lowerarm', (0, .93, 0), 1), c2.m('lowerarm', (0, .93, 0), -1); o = (a_ + b_) / 2; ej = u_(c2.m('lowerarm', (0, 1, 0), 1) - c2.m('lowerarm', (0, 0, 0), 1) + c2.m('lowerarm', (0, 1, 0), -1) - c2.m('lowerarm', (0, 0, 0), -1)); x = u_((b_ - a_) - ej * ((b_ - a_) @ ej)); z = np.cross(x, ej); la = np.linalg.norm(b_ - a_) / 2 + .036; t = np.linspace(0, 2 * math.pi, 13)[:-1]; G = [C.tubo_malla(o + ej * y + np.cos(t)[:, None] * x * la + np.sin(t)[:, None] * z * .040, .0110, 5, abierto=False)[:3] for y in (-.014, .010)] + [C.tubo_malla(C.curva([o + z * .045 * s_, o + z * .058 * s_ + [.012, -.05, 0], o + z * .052 * s_ + [.018, -.15, 0]], 5), .0095, 5)[:3] for s_ in (np.sign(z @ [0, 0, -1.0]) or 1,)]; V, N, T = junta(G); L.append(Masa('ataduras', V, N, T, pint(V), (.85, 0, 0, 0), es(len(V)), 0, 1, 1, 9999, liviana=.4))
    # la tabla de su culpa
    cf = campo_de(k); o = C.pega(S(.012, 1.245, .150)[None], cf, .020)[0]; Rt = c.giro_w('spine_03') @ f.rot((0, 0, 1), math.radians(-7)) @ f.rot((1, 0, 0), math.radians(5)); O = []; V, T = C.extruye([(-.150, -.090), (.146, -.096), (.152, .088), (.030, .094), (-.148, .086)], .020); O.append((V, T, mez(TABLA, TABLA_C, .35 + .5 * rn(V, (24, 4, 24), 750, 2)), (.75, 0, 0, 0), 38))
    for fila, ls in ((.030, (.0, .30, .55, .78)), (-.042, (.08, .36, .62))):
        for j, x0 in enumerate(ls): x = -.118 + .236 * x0; a1 = (.4, -.3, .1, -.5, .2, .35, -.2)[(j + (3 if fila < 0 else 0)) % 7] * .012; q = [[(x, fila - .026), (x + .013, fila - .026), (x + .013 + a1, fila + .026), (x + a1, fila + .026)], [(x + .012, fila + .010 * (j % 3 - 1) - .005), (x + .036, fila + .010 * (j % 3 - 1) - .004 + a1), (x + .036, fila + .010 * (j % 3 - 1) + .008 + a1), (x + .012, fila + .010 * (j % 3 - 1) + .007)]]; O += [(np.array([(u, v, .0118) for u, v in s_]), np.array([[0, 1, 2], [0, 2, 3]], np.int32), TINTA, (.8, 0, 0, 0), 60) for s_ in q]
    V, N, T, K, M = junta_piezas(O, o, Rt); L.append(Masa('tabla', V, N, T, K, M, es(len(V)), 0, 1, 1, 9999, liviana=.6)); G = [C.tubo_malla(np.array([o + Rt @ np.array([s_ * .125, .080, .012]), S(s_ * .085, 1.400, .118), S(s_ * .088, 1.500, .020), S(s_ * .050, 1.515, -.075)]), .0080, 5)[:3] for s_ in (1, -1)]; V, N, T = junta(G); L.append(Masa('cordel', V, N, T, pint(V) * .8, (.85, 0, 0, 0), es(len(V)), 0, 1, 1, 9999, liviana=.5))
    # los brazos, los pies y la bota
    k = C.Carne(post, base, ESC); brazos_sueltos(k); C.tronco_seco(k); pies(k, (1, -1)); V, N, T, tg = ge('bra'); K, M = piel(V, N, T, J('lowerarm_l')[1] - .02, J('hand_l')[1] - .04, 760); L.append(Masa('brazos', V, N, T, K, M, pesos(V, k), 0, 4, 1, 800, None, color=.012))
    for n, g_ in (('pid', 5), ('pii', 6)): V, N, T, tg = ge(n); ok = V[T].mean(1)[:, 1] < J('calf_l')[1] + .02; us, inv = np.unique(T[ok], return_inverse=True); V, N, T = V[us], N[us], inv.reshape(-1, 3).astype(np.int32); K, M = piel(V, N, T, J('calf_l')[1] - .06, J('foot_l')[1] + .02, 765); K = mez(K, BARRO, sm(.35, .7, sm(J('foot_l')[1] + .06, J('ball_l')[1] - .04, V[:, 1]) + .4 * rn(V, 16, 766, 2)) * .55); L.append(Masa(n, V, N, T, K, M, pesos(V, k), 0, g_, 1, 330, None, color=.012))
    V, N, T, tg = ge('bot'); K, n1, n2, cv = manto(V, N, T, CUERO, CUERO_C, CUERO_H, 770, 5, .8, .5); K = mez(K, BARRO, sm(.2, .6, n1) * .5); K[tg == 9] = CUERO_H * .5; L.append(Masa('bota', V, N, T, K, (.45, 0, 0, 0), C.mejores(C.copia_pesos(V, L[-1].V[::3], L[-1].I[::3], L[-1].W[::3], nb=nb), todos), 0, 7, 1, 330))
    # el camisón y el hábito, con lo que cuelga de la cintura
    Fa = faldas(); cc = {'mujer': (CAMISON, CAMISON_C, CAMISON_H, 780, 2, 'tam', 470, 830), 'monje': (LANA, LANA_C, LANA_H, 790, 3, 'tao', 830, 800)}
    for nom, (b0, b1, b2, s0, g_, torso, m1, m2) in cc.items():
        V, N, T, tg = ge(torso); kt = C.Carne(post, base, ESC); talle(kt); C.pierna_seca(kt, 1); C.pierna_seca(kt, -1); C.brazo_seco(kt, 1, 1.3); C.brazo_seco(kt, -1, 1.3); IW = pesos(V, kt); K, n1, n2, cv = manto(V, N, T, b0, b1, b2, s0, 7, .7, .6); dc = np.linalg.norm(V - J('neck_01'), axis=1); K = mez(K, SANGRE, sm(.24, .08, dc + .08 * n2) * sm(-.2, .3, N[:, 2]) * (.6 if nom == 'mujer' else .3)); K = musgo(K, V, N, s0 + 3); K[tg == 9] = b2 * .5; L.append(Masa(f'talle_{nom}', V, N, T, K, (.80, 0, .10, 0), IW, 0, g_, 1, m1, None, color=.010))
        V, T, t, w = Fa[nom]; N = C.normales_de(V, T); ec = c.w('pelvis', (0, .8, 0)); d = V - ec; d[:, 1] = 0
        if (N * d).sum(1).mean() < 0: N, T = -N, T[:, ::-1]
        K, n1, n2, cv = manto(V, N, T, b0, b1, b2, s0 + 5, 8, .7, .6); K = mez(K, b2, sm(.45, 1.0, w + .22 * n1) * (.88 if nom == 'mujer' else .7)); K = mez(K, SANGRE * .9 if nom == 'mujer' else BARRO, sm(.25, .6, rn(V, (9, 4, 9), s0 + 8, 2)) * sm(.25, .5, w) * .5); K = musgo(K, V, N, s0 + 9); X = np.zeros((len(V), nb)); us = np.array(T_FALDA); x = (t - us[0]) % (2 * math.pi); r_ = np.concatenate([us - us[0], [2 * math.pi]]); i = np.clip(np.searchsorted(r_, x, 'right') - 1, 0, 3); fu = (x - r_[i]) / (r_[i + 1] - r_[i]); fk = sm(.36, .80, w)
        for a, wa in ((0, 1 - fu), (1, fu)):
            for j, wb in ((1, 1 - fk), (2, fk)): np.add.at(X, (np.arange(len(V)), np.array([esq.i[f'tela_{q}_{j}'] for q in 'abcd'])[(i + a) % 4]), wa * wb)
        q = sm(.03, .22, w)[:, None]; Xp = np.zeros_like(X); Xp[:, esq.i['pelvis']] = 1; X = X * q + Xp * (1 - q); L.append(Masa(f'falda_{nom}', V, N, T, K, (.80, 0, .12, 0), C.mejores(X, todos), 0, g_, np.clip(1 - .8 * sm(.2, 1, w), .1, 1), m2, None, color=.006, borde=25.0))
    V, N, T, tg = ge('pel'); n1 = rn(V, 26, 800, 2); K = mez(PELO, PELO_C, sm(-.1, .6, rn(V, (60, 7, 60), 801, 2)) * .75); K *= (.6 + .4 * sm(.30, .55, C.hondo(V, N, T, 4)))[:, None]; e0 = pelo_eje(c); X = np.zeros((len(V), nb)); y = np.clip((e0[0, 1] - V[:, 1]) / (e0[0, 1] - e0[-1, 1]), -1, 1.2); ade = sm(-.06, .02, (V - J('Head')) @ R[:, 2]); q = sm(.0, .35, y) * ade; s2 = sm(.35, .75, y); X[:, esq.i['Head']] = 1 - q; X[:, esq.i['pelo_a_1']] = q * (1 - s2); X[:, esq.i['pelo_a_2']] = q * s2; at = (1 - ade) * sm(.25, .7, y); X[:, esq.i['Head']] -= at * (1 - q); X[:, esq.i['spine_03']] = at * (1 - q); L.append(Masa('pelo', V, N, T, K, (.42, 0, .15, 0), C.mejores(X, todos), 0, 2, .5, 620, None, color=.006))
    tm = C.Carne(post, base, ESC); talle(tm, 1.10); G = [C.tubo_malla(C.cerco(tm, campo_de(tm), 'pelvis', y, 40, off=.012, lado=l)[0], .0115, 5, .10, 120, abierto=False)[:3] for y, l in ((1.020, .008), (1.044, -.005))]; pa = C.cerco(tm, campo_de(tm), 'pelvis', 1.03, 40)[0][5]; G.append(C.tubo_malla(C.curva([pa + [0, 0, .016], pa + [.004, -.12, .034], pa + [.0, -.36, .030]], 8), np.array([.018, .0105, .0105, .017, .0105, .0105, .017, .012]), 5)[:3]); V, N, T = junta(G); L.append(Masa('cordon', V, N, T, pint(V), (.85, 0, 0, 0), C.uno(len(V), esq.i['pelvis']), 0, 3, 1, 360))
    if cuaja:
        for m in L: m.cuaja()
        for v in VARIANTES: pr = [m for m in L if int(m.grupo[0]) in (0, *v['grupos'])]; C.oclusion_j(pr, solo=[m.nombre for m in pr if int(m.grupo[0]) or v['n'] == 'ladron'])
    return L, esq, punta_p(c)

# ---------------------------------------------------------------- se mece: el péndulo entero desde la punta de la soga, la torsión que va y vuelve, y lo flojo que llega tarde
CAD = {**{f'tela_{a}': dict(n=2, dureza=.10, freno=2.6, radio=.02, punta=.28, pesa=.25) for a in 'abcd'}, 'pelo_a': dict(n=2, dureza=.12, freno=2.4, radio=.02, punta=.18, pesa=.25)}
def clips(esq, base):
    X, Y, Zz = cu.X_, cu.Y_, cu.Z_; T = 5.0; m = cu.quieto_en(esq, 76, 15.0); t = m.t; I = esq.i; H = 2 * np.pi; s = lambda fase, k=1: np.sin(H * (k * t / T - fase)); T0, Q0 = esq.mundo(); a, b, y = 2.3 * s(0) + .35 * s(.1, 2), 1.5 * s(.22), 15 * s(.10) + 3.5 * s(.33, 2)
    sw = qmul(qeje(Zz, a * cu.G), qeje(X, b * cu.G)); up = qrot(sw, np.broadcast_to(Y, (m.n, 3)))                                                            # hacia dónde va la soga en cada cuadro
    m.gira('pelvis', Y, y); m.gira('pelvis', Zz, 1.25 * (2.3 * s(.05))); m.gira('pelvis', X, 1.3 * (1.5 * s(.28))); m.gira('spine_02', Y, -2.5 * s(.22)); m.gira('Head', Y, -5 * s(.24)); m.gira('Head', Zz, 1.8 * s(.20)); m.gira('Head', X, 1.6 * s(.42))
    for l, f_ in (('l', .0), ('r', .05)): m.gira(f'upperarm_{l}', X, 2.6 * s(.20 + f_)); m.gira(f'upperarm_{l}', Zz, 1.6 * s(.16 + f_)); m.gira(f'lowerarm_{l}', X, 2.4 * s(.30 + f_)); m.gira(f'thigh_{l}', X, 1.8 * s(.17 + f_)); m.gira(f'thigh_{l}', Zz, 1.2 * s(.12 + f_)); m.gira(f'calf_{l}', X, 2.0 * s(.27 + f_)); m.gira(f'foot_{l}', X, 2.0 * s(.36 + f_))
    n = I['tela_soga_1']; T1, _ = m.mundo(); m.r = m.r - up * LARGO - T1[:, n]; m.orienta('tela_soga_1', qmul(cu.qentre(np.broadcast_to(Y, (m.n, 3)), up), qmul(qeje(Y, y * .9 * cu.G), np.broadcast_to(Q0[n], (m.n, 4)))))
    for j in range(1, 6): m.tuerce(f'tela_soga_{j}', Y, -y * .9 / 5.5)                                 # la soga guarda la vuelta: abajo gira con él, arriba está quieta
    m.cierra(3); cu.cuelga(m, CAD, [('thigh_l', 'calf_l', .055), ('calf_l', 'foot_l', .045), ('thigh_r', 'calf_r', .055), ('calf_r', 'foot_r', .045)], True, piso=-99.0, vueltas=4); return {'mecer': m.dato('mecer', True)}
CUELGAN = {'tela_soga': dict(rigidez=220, peso=0, viento=0, freno=.8, fija=True), **{f'tela_{a}': dict(rigidez=18, peso=.8, viento=.9, freno=.35, grupo=[2, 3]) for a in 'abcd'}, 'pelo_a': dict(rigidez=20, peso=.6, viento=.8, freno=.35, grupo=[2])}
FICHA = dict(talla=1.0, alto=3.25, peso=1.0, adorno=True, grupos=GRUPOS, nota='Se cuelga por el origen (la punta de la soga) y queda hacia abajo: unos 3,25 m de la rama a la punta de los pies. Un solo clip en bucle de 5 s: empezarlo en otro momento en cada muerto. El balanceo es de 2 grados y la soga devuelve la vuelta; si algo lo golpea, se le puede sumar giro a todo el cuerpo alrededor del origen.', variantes=VARIANTES, acciones=dict(quieto=dict(clip='mecer', mezcla=.5)))

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; import pickle
    COL = dict(cab=PIEL, lad=CALZA, cam=LINO, mat=LINO, mma=PIEL, bra=PIEL, pid=PIEL, pii=PIEL, bot=CUERO, tam=CAMISON, tao=LANA, pel=PELO * 2)
    def hoja_c(Z, F=None):
        for n, ks in (('ladron', ('cab', 'lad', 'cam', 'mat', 'mma')), ('mujer', ('cab', 'tam', 'bra', 'pid', 'pii', 'pel')), ('monje', ('cab', 'tao', 'bra', 'pid', 'bot'))):
            B = [(Z['V' + k], Z['N' + k], Z['T' + k], COL[k]) for k in ks]; T1 = None if F is None else C.caras(*F['n'], cerrada=True)[1]
            if F is not None and n != 'ladron': B.append((F[n], C.normales_de(F[n], T1), T1, CAMISON if n == 'mujer' else LANA))
            crudo(B, f'{D}/c_{n}.png', k=5)
    if q == 'carne': carne(float(sys.argv[2]) if len(sys.argv) > 2 else 0.0044); hoja_c(np.load(f'{D}/carne.npz'))
    if q == 'tela': tela(); hoja_c(np.load(f'{D}/carne.npz'), np.load(f'{D}/tela.npz'))
    if q == 'armar':
        L, esq, P = armar(); pickle.dump((L, esq, P), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L}, len(esq.n), 'huesos')
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(X[0], X[1], X[2], X[3], X[4], f'{D}/v_{v["n"]}.png', k=5, tam=(80, 116), pie=(40, 104))
    if q in ('exportar', 'retrato'): L, esq, P = pickle.load(open(f'{D}/armado.pkl', 'rb'))
    if q == 'exportar':
        esq.t[0] = esq.t[0] - P
        for m in L: m.j = (m.j[0] - P, *m.j[1:])
        K = list(clips(esq, cu.esqueleto_ual()).values()); C.escribe_c3d(SALE, 'colgado', L, esq, K, 3.25, dict(adorno=True, cadenas=C.ficha('colgado', esq, FICHA, CUELGAN, K)))
    if q == 'retrato': v = next(v for v in VARIANTES if v['n'] == (sys.argv[2] if len(sys.argv) > 2 else 'mujer')); C.retrato(L, esq, sys.argv[5] if len(sys.argv) > 5 else f'{D}/retrato_{v["n"]}.png', v['grupos'], None, None, float(sys.argv[4]) if len(sys.argv) > 4 else 28, expo=float(C.os.environ.get('EXPO', .8)), piso=False)
