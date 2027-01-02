"""Hjaldur, el Rey de Escarcha, el jefe del acto 4 (2 ene 2027). Un hombre bueno al que el hielo le creció encima como a una casa abandonada.

    $PY hjaldur.py armar [ver] | clips <nombres|todos> | exportar      (ver también hjaldur_cara.py, hjaldur_hielo.py, hjaldur_clips.py)

Se esculpe del tamaño de una persona (1,83) con el taller de la gente y se agranda `S` veces al escribirlo: así la lana tiene el punto de una lana de verdad y el que es grande es él.
Cada punto dice de qué es (`parte.w` = diez veces la clase más cuánto, de 0 a 9) y la materia la pone el juego (hjaldur_glsl.ts):
  1 lana  2 piel (9 la cara)  3 foca (`parte.z` lo lejos que está del borde)  4 hielo (`parte.z` lo gordo; el color es lo que tiene debajo)  5 pelo  6 la barba helada (`parte.z` de la raíz a la punta)  7 cuero y hierro  8 la camisa  9 los ojos  10 el hielo del hacha  11 el vidrio del pecho  12 lo de adentro  13 nieve  14 el carbón  15 una gota"""
import sys, os, math, pickle
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/hjaldur/taller')
from norte_espera import *
from comun_cuerpos import manto, hondo, camino, cerco, correa, campo_de, junta_piezas, cu, qmat, qmul, qinv, qrot, qeje, qnor, u_, sm, mez, rn, QUITA
import hjaldur_hielo as HI, hjaldur_cara as HC, hjaldur_mano as HM_
ID, S = 'hjaldur', 2.5
def persona():
    """Las proporciones de un hombre grande de verdad: piernas y brazos largos, la cabeza chica para ese cuerpo (con la cabeza grande y las piernas cortas era un enano con hacha)."""
    p = G.Persona(ID, alto=1.83, kc=1.06, km=1.34, hombros=1.20, semilla=211, baja=-.074, largos=dict(upperarm_l=1.07, upperarm_r=1.07, lowerarm_l=1.08, lowerarm_r=1.08, thigh_l=1.10, thigh_r=1.10, calf_l=1.11, calf_r=1.11), postura=dict(spine_01=(4, 0, 0), spine_02=(5, 0, 0), spine_03=(6, 0, 0), neck_01=(12, 0, 0), Head=(-22, 0, 0), clavicle_l=(0, 6, -5), clavicle_r=(0, -6, 5)),
        brazos=dict(l=((.50, -.86, .10), (.02, -.92, .46), (-.06, -.95, .32), (-.30, .12, .94)), r=((-.50, -.86, .10), (-.02, -.92, .46), (.06, -.95, .32), (.30, .12, .94))), pies=dict(l=(.140, .050, 14), r=(-.160, .040, -26))); p.DY = float(p.J('pelvis')[1] - .907); return p
def mm(q, P): return PE.al_mundo(q, P)
def espalda(p, a=math.radians(6.5), b=.075):
    """La espalda, para lo que se trajo del trono: un poco ladeado hacia el poste quebrado, y despegado del otro lado."""
    return lambda x, y, z: p.w('spine_03', (x * math.cos(a) - (y - 1.30) * math.sin(a), 1.30 + x * math.sin(a) + (y - 1.30) * math.cos(a), z - b * x))
def hueso(p, n, padre, o): p.esq.agrega(n, padre, np.asarray(o, float)); return n
# ---------------------------------------------------------------- el hombre: el sayo de lana, el cinto, las piernas, las manos
def talle(c, g=1.0, tag=0): R.talle(c, [('pelvis', .86, -.004, .178, 1.26), ('spine_01', 1.03, .010, .176, 1.24), ('spine_02', 1.17, .004, .192, 1.34), ('spine_03', 1.31, -.016, .212, 1.46), ('spine_03', 1.425, -.050, .172, 1.72)], gordo=g, tag=tag); R.hombros(c, .108 * g, x=.182, tag=tag); c.huevo(c.w('spine_03', (0, 1.440, -.078)), n3(.205, .078, .100) * c.e * g, c.giro_w('spine_03'), k=.06, tag=tag)
FALDA = [('pelvis', .96, .0, .200, 1.24), ('pelvis', .80, .010, .238, 1.28), ('pelvis', .64, .020, .272, 1.34), ('pelvis', .48, .026, .296, 1.38)]
def sayo(c, hueco=True):
    talle(c); R.manga(c, 1, (.090, .073, .069, .062), .92); R.manga(c, -1, (.090, .074, .074, .076), .34); R.talle(c, FALDA, k=.05)
    if hueco: R.talle(c, [(b, y - .03, z, r - .022, a) for b, y, z, r, a in FALDA[1:]] + [('pelvis', .38, .03, .29, 1.38)], k=.03, tag=4); [c.L.__setitem__(i, (c.L[i][0], QUITA, *c.L[i][2:])) for i in range(len(c.L) - 3, len(c.L))]
def brazo_desnudo(c, s):
    m, e = c.m, c.e; A = c.giro_m('lowerarm', s); c.cap(m('lowerarm', (0, -.02, 0), s), m('lowerarm', (.002, .42, 0), s), .060 * e, .062 * e, k=.03); c.huevo(m('lowerarm', (.012, .26, .010), s), n3(.050, .100, .056) * e, A, k=.035); c.huevo(m('lowerarm', (-.014, .24, -.012), s), n3(.044, .090, .046) * e, A, k=.035); c.cap(m('lowerarm', (.002, .42, 0), s), m('lowerarm', (0, .96, 0), s), .060 * e, .037 * e, k=.03); c.huevo(m('lowerarm', (-.006, .0, -.036), s), n3(.026, .030, .024) * e, A, k=.02)
def de_pie(p, h, V):
    """Un lugar de la postura en que se esculpe, dicho en la figura de pie (lo contrario de `p.w`)."""
    c = p.c; return (np.asarray(V, float) - c.T[c.esq.i[h]]) @ c.giro_w(h) / c.e + c.T0[c.base.i[h]]
# por donde se le abre el sayo: del cuello al vientre, corrido para el lado del corazón. Debajo está la camisa, y en la camisa el vidrio
ABRE = [(-.088, 1.560), (-.074, 1.400), (-.056, 1.300), (-.014, 1.200), (.034, 1.112), (.088, 1.138), (.164, 1.176), (.240, 1.222), (.266, 1.318), (.246, 1.404), (.156, 1.448), (.098, 1.560)]
VIDRIO, R_V = (.130, 1.308), .090
W_V = np.array([(.118, .010), (.098, .044), (.104, .078), (.052, .064), (.010, .082), (-.030, .052), (-.072, .058), (-.094, .018), (-.076, -.030), (-.050, -.052), (-.012, -.086), (.028, -.056), (.066, -.074), (.094, -.034)])      # la orilla: ancha y torcida, como se rompió (redonda parecía un medallón)
def canto_v(b):
    """A cuánto del medio está la orilla de la ventana, para cada rumbo."""
    b = np.atleast_1d(b); d = np.stack([np.cos(b), np.sin(b)], 1); e = np.roll(W_V, -1, 0) - W_V; r = np.full(len(b), .05)
    for a, q in zip(W_V, e): den = d[:, 0] * q[1] - d[:, 1] * q[0]; den = np.where(np.abs(den) < 1e-9, 1e-9, den); t = (a[0] * q[1] - a[1] * q[0]) / den; s = (a[0] * d[:, 1] - a[1] * d[:, 0]) / den; r = np.where((t > 0) & (s >= -1e-6) & (s <= 1 + 1e-6), np.maximum(r, t), r)
    return r
def abertura(p, V): Q = de_pie(p, 'spine_03', V); return np.where(Q[:, 2] > -.02, HI.sd_poli(Q[:, :2] + .010 * np.stack([rn(V, 26, 61, 3), rn(V, 26, 62, 3)], 1), ABRE), 9.0)
def pecho(p):
    """La camisa, rota donde le salió el hielo; la ventana, metida adentro; y el reborde, que nace de ahí y se le fue corriendo por la tela. Lo que hay adentro lo dibuja el juego (hjaldur_glsl.ts)."""
    c = p.masa(); talle(c, .968); cam = campo_de(c); V, N, T, _ = c.malla(.0052); V, N = C.pliega(V, N, T, [(p.w('spine_03', (.02, 1.46, .10)), p.w('spine_02', (.05, 1.13, .17)), .16, .0125, .040, 1.0)], 1.0, p.s0 + 57); g = abertura(p, V); V, T, N, g = C.recorta(V, T, .030 - g, N, g); N = u_(N)
    lejos = lambda V: (lambda q: np.where(q[:, 2] > 0, np.hypot(q[:, 0] - VIDRIO[0], q[:, 1] - VIDRIO[1]) / canto_v(np.arctan2(q[:, 1] - VIDRIO[1], q[:, 0] - VIDRIO[0])), 9.0))(de_pie(p, 'spine_03', V)); R_ = lejos(V) + .10 * rn(V, 34, 66, 2); V, T, N, R_ = C.recorta(V, T, R_ - .93, N, R_); N = u_(N); R_ = np.ravel(R_); V = V + N * (.0115 * np.exp(-((R_ - .95) / .20) ** 2) * (.55 + .9 * sm(-.4, .5, rn(V, 30, 67, 2))))[:, None]; N = C.normales_de(V, T)
    K, n1, _, cv = manto(V, N, T, *LINO, p.s0 + 58, 3, .6, .6); K = mez(K, c3(.46, .43, .35), .45 * sm(.0, .55, rn(V, 9, 63, 2))); K = mez(K, c3(.66, .74, .78), .9 * sm(1.70, 1.02, R_ + .35 * rn(V, 20, 64, 2))); m = p.mete('camisa', V, N, T, K, (.92, 0, .10, 0), p.torso_pesos(V, p._c_sayo), 620, 10, piso=.40); m.zona = 83
    O = p.w('spine_03', (*VIDRIO, .16)); nz = lambda P: cam(P)[0]; X, Y = p.c.giro_w('spine_03')[:, 0], p.c.giro_w('spine_03')[:, 1]; baja = -Y
    for _ in range(40): e = np.eye(3) * .002; G_ = u_(np.array([nz((O + e[i])[None])[0] - nz((O - e[i])[None])[0] for i in range(3)])); O = O - G_ * nz(O[None])[0] * .8
    Z = G_; X = u_(X - Z * (X @ Z)); Y = np.cross(Z, X)
    def sobre(b, r_, al): b = np.atleast_1d(np.asarray(b, float)); q = O + (X * np.cos(b)[:, None] + Y * np.sin(b)[:, None]) * (r_ * canto_v(b))[:, None]; return q - Z * (cam(q)[0] - al)[:, None]
    nr, na, AL_V = (0, .36, .66, .86, 1.04), 24, (-.0040, -.0040, -.0035, -.0020, .0020); th = 2 * math.pi * np.arange(na) / na; v = np.concatenate([O[None] - Z * (cam(O[None])[0] - AL_V[0])] + [sobre(th, a, al) for a, al in zip(nr[1:], AL_V[1:])]); kk = lambda j, i: 0 if j == 0 else 1 + (j - 1) * na + i % na
    t = np.array([q for j in range(1, len(nr)) for i in range(na) for q in ([(0, kk(1, i), kk(1, i + 1))] if j == 1 else [(kk(j - 1, i), kk(j, i), kk(j, i + 1)), (kk(j - 1, i), kk(j, i + 1), kk(j - 1, i + 1))])], np.int32); n = C.normales_de(v, t); n = np.where((n @ Z < 0)[:, None], -n, n); a_ = np.repeat([a / 1.12 for a in nr], [1] + [na] * (len(nr) - 1)); m = p.mete('vidrio', v, n, G.derecho(v, n, t), np.tile(c3(.10, .16, .16), (len(v), 1)), np.stack([.10 + 0 * a_, a_, .6 + 0 * a_, 0 * a_], 1), 'spine_03', 9999, 10, piso=.9, liviana=1.0); m.zona = 119; p.vidrio = dict(o=O, x=X, y=Y, r=R_V)
    g = np.random.default_rng(17); c = p.masa(); nb = 44; th = 2 * math.pi * np.arange(nb) / nb; gr = .0085 + .0085 * np.clip(.5 + .9 * rn(np.stack([np.cos(th), np.sin(th), 0 * th], 1), 2.6, 3, 2), 0, 1); Pb = sobre(th, 1.0 + .05 * g.normal(0, 1, nb), .0050); c.tubo(list(Pb) + [Pb[0]], list(gr) + [gr[0]], k=.014, ru=(.0035, 30, 5))
    for b in g.uniform(0, 2 * math.pi, 9): c.huevo(sobre(b, g.uniform(1.0, 1.12), .006)[0], n3(*g.uniform(.011, .021, 2), .012), k=.016, ru=(.003, 30, 3))
    for i in range(9): b = 2 * math.pi * (i + g.uniform(.1, .9)) / 9; l = g.uniform(.22, .62); d = g.normal(0, .16); c.tubo([sobre(b, 1.02, .0060)[0], sobre(b + d * .5, 1.02 + l * .5, .0050)[0], sobre(b + d, 1.02 + l, .0025)[0]], [.0088, .0052, .0012], k=.012, ru=(.002, 30, 3))
    for b in (-2.30, -1.84, -1.45, -1.02, -.62):
        q = sobre(b, 1.05, .0095)[0]; l = g.uniform(.035, .090); P_ = np.array([q + baja * l * f_ for f_ in (0, .45, .85, 1)]); P_ = P_ - Z * (cam(P_)[0] - np.array([.0095, .0100, .0095, .0090]))[:, None]; c.tubo(list(P_), [.0095, .0072, .0052, .0012], k=.010)
    V, N, T, _ = c.malla(.0046); puesto(p, 'vidrio_borde', V, N, T, 'spine_03', 430, 46, bajo=LINO[0] * .9, gordo=.62, liviana=.3, piso=.6)
def pesa_falda(p):
    """Del cinto para abajo cada lado va con su muslo; para arriba, con el tronco."""
    def f_(V):
        x, y, z = (V - [0, p.DY, 0]).T; i = p.esq.i; k = sm(.95, .70, y) * (.62 + .36 * sm(-.14, .05, z)); l = sm(-.075, .075, x + .02); X = np.zeros((len(V), p.nb)); X[:, i['pelvis']] = 1 - k; X[:, i['thigh_l']] = k * l; X[:, i['thigh_r']] = k * (1 - l); b = sm(.98, .88, y)[:, None]
        if b.min() > .999: return X                                                                    # (todo cae en la falda: allá abajo el tronco no tiene carne que preguntar)
        W = p.carne_pesos(V, p._c_sayo); return np.pad(W, ((0, 0), (0, max(0, p.nb - W.shape[1])))) * (1 - b) + X * b
    return f_
LANA_R = (c3(.300, .276, .252), c3(.430, .400, .368), c3(.135, .121, .110)); LINO = (c3(.600, .578, .530), c3(.765, .745, .700), c3(.330, .310, .275)); CAL_R = (c3(.205, .165, .135), c3(.300, .250, .210), c3(.085, .066, .054)); FOCA_R = (c3(.205, .197, .195), c3(.310, .300, .296), c3(.092, .088, .088)); HIERRO = c3(.315, .270, .240); OXIDO = c3(.430, .235, .120)
def camisa_afuera(p):
    """Lo que asoma de la camisa: la orilla, doblada por encima del sayo por donde se abre, y los puños. El de la derecha, roto donde se rompió la manga."""
    c = p.c; cs = campo_de(p._c_sayo); e = np.eye(3) * .002; gr = lambda P: u_(np.stack([cs(P + e[i])[0] - cs(P - e[i])[0] for i in range(3)], 1)); g = np.random.default_rng(31); L = np.array([(.112, 1.500), (.160, 1.454), (.248, 1.410), (.273, 1.322), (.246, 1.216), (.166, 1.170), (.092, 1.128), (.036, 1.096), (-.020, 1.190), (-.064, 1.296), (-.084, 1.400), (-.090, 1.470)]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; n = 40; u = np.linspace(0, s[-1], n); A = np.stack([np.interp(u, s, L[:, k]) for k in (0, 1)], 1); A = np.stack([np.convolve(np.pad(A[:, k], 2, 'edge'), np.ones(5) / 5, 'valid') for k in (0, 1)], 1); A = A + .0075 * np.stack([np.sin(u * 31 + 1), np.sin(u * 27 + 2.4)], 1); t = np.gradient(A, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); o = np.stack([t[:, 1], -t[:, 0]], 1); o *= np.sign((o * (A - [.07, 1.30])).sum(1))[:, None]; on = .7 + .5 * rn(np.stack([u, 0 * u, 0 * u], 1), 24, 3, 2); V = []
    for w, al in ((-.012, -.003), (.004, .0095), (.026, .0125), (.054, .0065)):
        q = A + o * (w * np.where(w > .01, on, 1))[:, None]; P = np.array([p.w('spine_03', (x, y, .16)) for x, y in q])
        for _ in range(30): P = P - gr(P) * cs(P)[0][:, None] * .8
        V.append(P + gr(P) * (al + .004 * np.sin(u * 90) * (w > .01))[:, None])
    V = np.concatenate(V); i = np.arange(n - 1); T = np.concatenate([np.concatenate([np.stack([i + a * n, i + 1 + a * n, i + n + a * n], 1), np.stack([i + 1 + a * n, i + 1 + n + a * n, i + n + a * n], 1)]) for a in range(3)]).astype(np.int32); N = C.normales_de(V, T); T = T[:, ::-1] if (N * gr(V)).sum(1).mean() < 0 else T; N = C.normales_de(V, T); K = lambda V, d: np.clip(mez(np.tile(LINO[0], (len(V), 1)), LINO[1], sm(-.3, .5, rn(V, 30, d, 2))), 0, 1); m = p.mete('camisa_orilla', V, N, T, K(V, 71), np.stack([np.full(len(V), .92), np.repeat([.004, .10, .45, 1.0], n), np.full(len(V), .10), np.zeros(len(V))], 1), p.torso_pesos(V, p._c_sayo), 9999, 10, piso=.55, liviana=.5); m.zona = 83
    for s_, nom, tt, rr, roto in ((1, 'puno_l', (.84, .90, .975, 1.045), (.056, .0665, .0655, .0600), .010), (-1, 'puno_r', (.24, .34, .43, .50), (.066, .0835, .0805, .0745), .060)):
        na = 16; V = []; tv = []
        for k, (t_, r_) in enumerate(zip(tt, rr)):
            for a in range(na): b = 2 * math.pi * a / na; q = t_ + (roto * (g.uniform(-1, 1) if a % 2 else .4) if k == 3 else 0); V.append(c.m('lowerarm', (r_ * c.e * math.cos(b) * (1 + .06 * math.sin(b * 3 + k)), q, r_ * c.e * math.sin(b) * (1 + .06 * math.cos(b * 2 + k))), s_)); tv.append(q)
        V, tv = np.array(V), np.array(tv); T = np.array([x for k in range(3) for a in range(na) for x in ((k * na + a, k * na + (a + 1) % na, (k + 1) * na + a), (k * na + (a + 1) % na, (k + 1) * na + (a + 1) % na, (k + 1) * na + a))], np.int32); N = C.normales_de(V, T); ce = np.repeat([V[k * na:(k + 1) * na].mean(0) for k in range(4)], na, 0); T = T[:, ::-1] if (N * (V - ce)).sum(1).mean() < 0 else T; N = C.normales_de(V, T); l = 'l' if s_ > 0 else 'r'; X = np.zeros((len(V), p.nb)); h = .55 * sm(.93, 1.04, tv) * (s_ > 0); X[:, p.esq.i['lowerarm_' + l]] = 1 - h; X[:, p.esq.i['hand_' + l]] = h; m = p.mete(nom, V, N, T, K(V, 72), (.92, 0, .10, 0), X, 9999, 10, piso=.55, liviana=.5); m.zona = 83
def viste_hombre(p):
    """El hombre: lo que queda cuando se le cae el hielo."""
    c = p.masa(); sayo(c); p._c_sayo = (lambda k: (talle(k), [R.manga(k, s, (.090, .073, .069, .062), .92, boca=False) for s in (1, -1)], k)[-1])(p.masa()); V, N, T, tg = c.malla(.0066); tg = tg[:, 0] if np.ndim(tg) > 1 else tg
    V, N = C.pliega(V, N, T, R.tramos_manga(c, .070, .0210, .050), 1.0, p.s0 + 50); a = np.arctan2(V[:, 0], V[:, 2] - .01); y_ = V[:, 1] - p.DY; fa = np.maximum(0, sm(.98, .60, y_)) * (y_ < 1.0); on = np.sin(a * 7 + 1.1 * np.sin(a * 2 + 1) + V[:, 1] * 2.0) * .55 + np.sin(a * 12 + 2.0 + V[:, 1] * 5) * .28 + rn(V, 11, 55, 2) * .5; out = u_(np.stack([np.sin(a), 0 * a, np.cos(a)], 1)); V = V + out * (.0220 * fa * on)[:, None]; tr = ~((y_ > .98 - p.DY) & (np.abs(V[:, 0]) > np.minimum(.296, .20 + .42 * (1.548 - V[:, 1])))); fr = np.sin(a * 11 + 1.3 * np.sin(a * 3 + .5)) * .6 + rn(V * [1, .3, 1], 16, 59, 2) * .5; V = V + out * (tr * (np.exp(-((y_ - 1.062) / .044) ** 2) * (.019 + .015 * fr) + .011 * fr * sm(1.34, 1.08, y_) * sm(1.0, 1.05, y_)))[:, None]; d_ = np.stack([np.abs(V[:, 0]) - .200, V[:, 1] - 1.395], 1); V = V + N * (.0125 * np.sin(np.arctan2(d_[:, 1], d_[:, 0]) * 8 + 1) * np.exp(-((np.linalg.norm(d_, axis=1) - .085) / .050) ** 2))[:, None]; N = C.normales_de(V, T)
    hem = p.DY + .490 + .030 * np.sin(a * 3 + .4) + .030 * rn(V * [1, .2, 1], 15, 56, 3) + .05 * sm(.35, .0, np.abs(a + .55)); V, T, N, tg, a = C.recorta(V, T, np.minimum(V[:, 1] - hem, abertura(p, V)), N, np.asarray(tg, float), a); N = u_(N); tg = np.round(np.ravel(tg)); K, n1, _, cv = manto(V, N, T, *LANA_R, p.s0 + 50, 4, .8, .5); K[tg == 4] = LANA_R[2] * .5; W = parejo_(p, V, T, tg); m = p.mete('sayo', V, N, T, K, (.94, 0, .08, 0), W, 2400, 10, piso=.34); m.zona = lambda v, n, k: np.where(v[:, 1] < p.J('pelvis')[1], 15, np.where((v[:, 1] > .98) & (np.abs(v[:, 0]) > np.minimum(.296, .20 + .42 * (1.548 - v[:, 1]))), np.where(v[:, 0] > 0, 13, 14), 11))
    kw = __import__('scipy.spatial', fromlist=['x']).cKDTree(V); Wm = W; parche_en(p, 'parche', (V, N, T), lambda X: Wm[kw.query(X)[1]], p.J('lowerarm_l') + u_(n3(.84, -.16, .38)) * .080, .098, .084, 14, tonos=(c3(.205, .300, .390), c3(.320, .430, .525), c3(.085, .135, .195)), hilo=c3(.700, .620, .440), alza=.0056, dado=3, meta=50, M_=(.92, 0, .08, 0)); [setattr(q, 'zona', 84) for q in p.L if q.nombre.startswith('parche')]
    parche_en(p, 'parche_f', (V, N, T), pesa_falda(p), p.w('pelvis', (.095, .705, .26)), .112, .090, -9, tonos=(c3(.330, .320, .270), c3(.450, .440, .385), c3(.150, .145, .120)), hilo=CRUDO[1], alza=.0050, dado=5, meta=80); [setattr(q, 'zona', 12) for q in p.L if q.nombre.startswith('parche_f')]
    P, d, th = cerco(c, campo_de(p._c_sayo), 'spine_01', 1.000, 48, off=.022); up = c.giro_w('spine_01') @ n3(0, 1, 0); v, n, t = correa(P, d, up, .078, .015); m = p.mete('cinto', v, n, t, mez(np.tile(c3(.150, .105, .078), (len(v), 1)), c3(.25, .185, .14), .5 + .5 * rn(v, 30, 61, 2)), (.60, 0, 0, 0), p.altura_pesos(v), 380, 10, piso=.42); m.zona = 73; placas_cinto(p, P, d, up)
    def botas(c):                                                                                      # el pie, que se lea: la punta larga y alta, el empeine y la suela que asoma
        for s in (1, -1): W_ = lambda x, y, z: c.w('foot', (.090 + x, y, z), s); B_ = lambda x, y, z: c.w('ball', (.090 + x, y, z), s); B = c.giro_w('foot', s); c.cap(W_(.002, .060, .050), B_(.008, .046, .150), .050, .042, k=.03, tag=2); c.huevo(B_(.010, .046, .182), n3(.049, .040, .046), B, k=.022, tag=2); c.huevo(B_(.010, .070, .206), n3(.026, .022, .020), B, k=.02, tag=2); c.cap(W_(0, .010, -.070), B_(.010, .010, .190), .051, .053, k=.003, tag=6, chata=(B @ n3(0, 1, 0), 4.2)); c.tubo([c.m('calf', (math.cos(t) * .066, .90, -.004 + math.sin(t) * .068), s) for t in np.linspace(0, 2 * math.pi, 15)], .0115, k=.008, tag=2)
    R.piernas(p, CAL_R, FOCA_R, 80, cana=.60, ancho=1.10, g=1.16, gb=1.36, extra=botas, meta=1100, arruga=.011, barro=NIEVE_C * .5, h=.0070, pinta=lambda K, V, N, tg, n1, cv: np.where((tg == 2)[:, None], foca(K, V, 81, .10, (.012, .034), .6), K)); p.L[-1].zona = 33
    pecho(p); camisa_afuera(p); HM_.mano_rey(p, 'l', HC.PIEL); HM_.mano_rey(p, 'r', HC.PIEL, brazo=brazo_desnudo)
def parejo_(p, V, T, tg):
    W = np.where((p.es_manga(V, tg) & (V[:, 1] - p.DY > .86))[:, None], p.carne_pesos(V, p._c_sayo), p.torso_pesos(V, p._c_sayo)); F_ = pesa_falda(p)(V); W = np.pad(W, ((0, 0), (0, max(0, F_.shape[1] - W.shape[1])))); man = p.es_manga(V, tg); b = (sm(.99, .90, V[:, 1] - p.DY) * ~man)[:, None]; W = W * (1 - b) + F_ * b; return G.parejo(W, T, 5)
def placas_cinto(p, P, d, up):
    """Chapas de hierro con óxido, la hebilla y los siete plomos de su casa colgando."""
    n = len(P); L = []
    for k in range(9):
        j = int((k + .35) * n / 9) % n; f_ = d[j]; x = u_(np.cross(up, f_)); w = .030 if k else .050; v, t = caja_(w, .036, .0075); R_ = np.stack([x, up, f_], 1); L.append((v @ R_.T + P[j] + f_ * .016, t, mez(HIERRO, OXIDO, .35 + .5 * abs(math.sin(k * 2.1))) * (1 + .1 * math.sin(k * 5)), (.50, .8, 0, 0), 30))
    V, N, T, K, M = C.junta_piezas(L); m = p.mete('chapas', V, N, T, K, M, p.altura_pesos(V), 9999, 10, piso=.5, liviana=.6); m.zona = 77
def caja_(a, b, g): v = np.array([(x * a * k, y * b * k, z) for z, k in ((0, 1), (g, .82)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], float); t = [(4, 5, 6), (4, 6, 7)] + [q for i in range(4) for q in ((i, (i + 1) % 4, 4 + (i + 1) % 4), (i, 4 + (i + 1) % 4, 4 + i))]; return v, np.array(t, np.int32)
# ---------------------------------------------------------------- la capa de foca: un manto entero, duro como una puerta, partido en placas
FILAS_M = [('pelvis', .30, -.100, .335, 1.50), ('pelvis', .60, -.085, .315, 1.52), ('pelvis', .90, -.065, .290, 1.52), ('spine_02', 1.15, -.056, .272, 1.55), ('spine_03', 1.33, -.052, .272, 1.60), ('spine_03', 1.455, -.066, .215, 1.86)]
def manto_(c, m=0.0, tag=0): R.talle(c, [(b, y, z, r + m, a) for b, y, z, r, a in FILAS_M], k=.07, tag=tag); R.hombros(c, .128 + m, x=.190, k=.06, tag=tag); [c.cap(c.m('upperarm', (0, .0, -.01), s), c.m('upperarm', (.006, .46, -.030), s), .112 + m, .100 + m, k=.07, tag=tag) for s in (1, -1)]
SEM_M = [(0, 1.27, -.20), (.235, 1.17, -.14), (-.235, 1.20, -.14), (.03, .83, -.23), (.27, .74, -.14), (-.24, .82, -.16), (.13, .44, -.24), (-.14, .47, -.25), (.33, .42, -.11), (-.33, .46, -.11)]
PADRE_M = ['spine_03', 'spine_03', 'spine_03', 'c_1', 'l_1', 'r_1', 'c_2', 'c2_2', 'l_2', 'r_2']      # de qué cadena cuelga cada placa (c, c2: el medio; l, r: los costados)
def orilla_m(q): y = q[:, 1]; return q[:, 2] - np.interp(y, [.3, .8, 1.12, 1.28, 1.42, 1.56], [-.02, -.045, -.050, .030, .062, .060]) + .020 * rn(q, 9, 77, 3)
def ruedo_m(q): a = np.arctan2(q[:, 0], -q[:, 2] - .05); return .345 + .055 * np.sin(a * 2.3 + .7) + .045 * rn(np.stack([a, a * 0, a * 0], 1), 6.0, 5, 3) + .030 * rn(q, 24, 78, 2) - q[:, 1]
def capa(p):
    cf, cd = p.masa(), p.masa(); manto_(cf); manto_(cd, -.019); ff, fd = campo_de(cf), campo_de(cd); L = HI.recuerda('capa', lambda: HI.casca(lambda q: ff(q)[0], lambda q: fd(q)[0], [(*p.w('spine_03' if y > 1.0 else 'pelvis', (x, y, z)),) for x, y, z in SEM_M], n3(-.50, .22 + p.DY, -.46), n3(.50, 1.68 + p.DY, .18), .0095, raja=.0042, borde=.006, tuerce=.034, estira=(1, .80, .8), corta=lambda q: np.maximum(orilla_m(q - [0, p.DY, 0]), ruedo_m(q - [0, p.DY, 0])), s0=31, rugoso=.004), HI.casca, manto_, orilla_m, ruedo_m, SEM_M, FILAS_M, persona, R.talle)
    for x, n in ((0, 'c'), (.235, 'l'), (-.235, 'r')): p.esq.cadena(f'capa_{n}', 'spine_03', np.array([(x, .985 + p.DY, -.20 + .10 * (x != 0)), (x * 1.12, .600 + p.DY, -.235 + .11 * (x != 0)), (x * 1.3, .33 + p.DY, -.26 + .13 * (x != 0))]))
    hueso(p, 'capa_c2_2', 'capa_c_1', (-.14, .600 + p.DY, -.235))
    for i, q in enumerate(L):
        if q is None: continue
        V, N, T = q; h = PADRE_M[i]; h = h if h == 'spine_03' else f'capa_{h}'; K, n1, _, cv = manto(V, N, T, *FOCA_R, p.s0 + 90 + i, 3, .7, .3); K = foca(K, V, 91, .11, (.016, .046), .7); m = p.mete(f'capa{i}', V, N, T, K, np.stack([.66 + 0 * n1, sm(.53, .70, cv), .05 + 0 * n1, 0 * n1], 1), h, 195, 10, piso=.42, liviana=.34); m.zona = 35
def cuello(p):
    """El rollo de piel del cuello, con la nieve de trescientos inviernos."""
    an = np.linspace(.92, 2 * math.pi - .92, 27); at_ = lambda a, m=0.0: p.w('spine_03', (math.sin(a) * (.196 + m), 1.478 - .030 * math.cos(a) - .075 * max(0, math.cos(a)) + m * .3, -.050 + math.cos(a) * ((.160 if math.cos(a) > 0 else .140) + m))); r = (.041 + .012 * np.abs(np.sin(np.linspace(0, 26, 27)))) * np.interp(np.arange(27), [0, 2, 24, 26], [.45, 1, 1, .45]); c = p.masa(); c.tubo([at_(a) for a in an], r, k=.02, ru=(.019, 27, 5)); V, N, T, _ = c.malla(.0066); K = manto(V, N, T, *FOCA_R, p.s0 + 70, 3, .6, .4)[0]; m = p.mete('cuello', V, N, T, K, (.90, 0, .05, 0), 'spine_03', 620, 10, piso=.40); m.zona = 36
    g = np.random.default_rng(12); v, t, kk, no = [], [], [], []
    for i in range(96):
        a = g.uniform(.46, 2 * math.pi - .46); b = g.uniform(-1.9, 1.5); o = at_(a); ou = u_(at_(a, .05) - o); up = n3(0, 1, 0); d = u_(ou * math.cos(b) + up * math.sin(b)); x = u_(np.cross(d, u_(at_(a + .05) - o))) ; la = u_(at_(a + .05) - o); P0 = o + d * .034; di = u_(d * .75 + up * -.55 + la * g.normal(0, .35)); l = g.uniform(.045, .085); w = g.uniform(.010, .019); k0 = len(v); v += [P0 - la * w, P0 + la * w, P0 + d * w * .8, P0 + di * l]; t += [(k0, k0 + 1, k0 + 3), (k0 + 1, k0 + 2, k0 + 3), (k0 + 2, k0, k0 + 3)]; e = g.random(); kk += [FOCA_R[2]] * 3 + [mez(FOCA_R[1], c3(.80, .84, .88), np.float64(.75 * (e > .35)))]; no += [d, d, d, di]
    0 and p.mete('pelos_cuello', np.array(v), np.array(no), np.array(t, np.int32), np.array(kk), (.92, 0, .15, 0), 'spine_03', 9999, 10, piso=.55, liviana=.4)          # (de cerca eran espinas blancas)
# ---------------------------------------------------------------- el hielo
def puesto(p, n, V, N, T, w, meta, zona, K=None, liviana=.36, M=None, piso=.5, bajo=FOCA_R[2], gordo=.7, **k):
    """Una pieza de hielo: su color es lo que tiene debajo (`bajo`), y en su materia van lo gordo que es ahí (`gordo`, de 0 a .85), el canto quebrado y cuánto deja pasar la luz."""
    if M is None: cv = hondo(V, N, T, 3); g = np.clip(gordo(V) if callable(gordo) else np.full(len(V), gordo), .02, .85); c0, c1 = np.quantile(cv, [.80, .975]); M = np.stack([g, sm(c0, max(c1, c0 + .02), cv), np.full(len(V), .45), 0 * g], 1); K = (bajo(V) if callable(bajo) else np.tile(np.asarray(bajo, float), (len(V), 1))) * (1 + .22 * rn(V, 24, 801, 2))[:, None] if K is None else K
    m = p.mete(n, V, N, T, np.clip(K, 0, 1), M, w, meta, 10, piso=piso, liviana=liviana, **k); m.zona = zona; return m
def trono_en_la_espalda(p):
    w = espalda(p); hueso(p, 'placa_silla', 'spine_03', w(.06, 1.74, HI.ZT))
    for n, h, mt, tb in (('baja', 'spine_03', 1300, (('arriba', 420), ('abajo', 300))), ('alta', 'placa_silla', 640, (('alto', 230),))):
        c = p.masa(); HI.marca(c, w, n); V, N, T, _ = c.malla(.0066); puesto(p, 'silla_' + n, V, N, T, h, mt, 45); [puesto(p, f'silla_{x}', *HI.recuerda('silla_' + x, lambda: HI.tablero(w, x), HI.tablero, espalda, persona, HI.TABLA_A, HI.TABLA_B, HI.RAJA_T, HI.CORONA, HI.ZT, HI.sd_linea), h, m_, 45) for x, m_ in tb]
def barba_entera(p, q, ropa):
    """El pelo de la cara y los chorros, en un solo bulto, con sus tres cadenas (pesan y suenan: no es pelo)."""
    def pecho(P, m_): return P + n3(0, 0, 1) * np.maximum(0, m_ - ropa(P))[:, None]
    L = HI.hilos_barba(q, lambda P: mm(q, P), pecho); y0 = mm(q, n3(0, q['yc'] + 6, 60))[1]; y1 = min(P[:, 1].min() for P, _, _ in L); H_ = {}
    for n, x in (('m', -.045), ('l', .045), ('r', -.140)): P = pecho(np.array([(x * k, y0 - (y0 - y1) * f_, .16) for f_, k in ((0, .5), (.30, 1), (.60, 1), (.92, 1))]), .025); p.esq.cadena(f'barba_{n}', 'quijada', P); H_[n] = [p.esq.i[f'barba_{n}_{i}'] for i in (1, 2, 3)]
    def cadenas(V, X, cuelga):
        u = np.clip((y0 - V[:, 1]) / (y0 - y1), 0, 1) * 1.0; x = V[:, 0]; s1 = sm(-.02, .04, x) * sm(.18, .40, u); s2 = sm(-.07, -.13, x) * sm(.18, .40, u); a, b, d = sm(.0, .14, u) * cuelga, sm(.28, .46, u), sm(.56, .74, u); X = X * (1 - a)[:, None]
        for n, w in (('m', 1 - s1 - s2), ('l', s1), ('r', s2)): h = H_[n]; X[:, h[0]] += w * a * (1 - b); X[:, h[1]] += w * a * b * (1 - d); X[:, h[2]] += w * a * b * d
        return X
    return HC.barba(p, q, lambda X: ropa(X) - .012, L, cadenas)
def pierna_helada(p):
    """La derecha: la costra de la rodilla para abajo, y en la suela el pedazo de piso que se arrancó al pararse."""
    c = p.masa(); m = lambda b, *a: c.m(b, a, -1); c.cap(m('thigh', 0, .30, .0), m('thigh', 0, 1.0, .01), .096, .082, k=.03); c.cap(m('calf', 0, 0, 0), m('calf', 0, .98, 0), .082, .070, k=.03); c.cap(m('calf', 0, .98, 0), c.w('ball', (.095, .035, .15), -1), .060, .052, k=.03); cam = campo_de(c)
    def gordo(q): y = q[:, 1]; yk = p.J('calf_r')[1]; return .016 + .022 * sm(-.2, .7, rn(q, 9, 41, 3)) + .022 * np.exp(-((y - yk - .02) / .08) ** 2) + .014 * sm(.30, .10, y) + .014 * sm(-.2, .5, rn(q * [1, .22, 1], 30, 44, 2))
    k, r_, t = p.J('calf_r'), p.J('foot_r'), p.J('thigh_r'); S_ = [(*(t * .40 + k * .60 + n3(-.02, 0, .04)), 0, .150), (*(k + n3(.0, -.015, .06)), 0, .125), (*(k * .62 + r_ * .38 + n3(-.03, 0, .03)), 0, .17), (*(k * .18 + r_ * .82 + n3(.0, 0, .05)), 0, .17)]
    L = HI.recuerda('pierna', lambda: HI.casca(lambda q: cam(q)[0] - gordo(q), lambda q: cam(q)[0] + .006, S_, n3(-.46, .05, -.24), n3(.02, .90, .42), .0078, raja=.0030, borde=.005, tuerce=.034, s0=61, rugoso=.004, caras=5), HI.casca, gordo, persona, np.round(np.array(S_), 5).tolist())
    for i, (q, h) in enumerate(zip(L, ('thigh_r', 'calf_r', 'calf_r', 'foot_r'))):
        if q: puesto(p, f'pierna_h{i}', *(HI.con_carambanos(q, (3, 3, 2, 0)[i], (.05, .14), .013, 70 + i, .5, (-.1, -.45, -.9) if i < 2 else (0, -1, 0)) if i < 3 else q), h, 280, 46, gordo=lambda v: cam(v)[0] / .062, bajo=CAL_R[1])
    g = np.random.default_rng(5); o = p.w('ball', (-.096, .02, .03)); an = np.sort(g.uniform(0, 2 * math.pi, 13) * .35 + np.linspace(0, 2 * math.pi, 14)[:-1] * .65 + .2); R0 = np.array([(math.cos(a), math.sin(a) * 1.35) for a in an]) * (g.uniform(.125, .205, 13))[:, None]; a_ = math.radians(-26); R0 = R0 @ np.array([[math.cos(a_), -math.sin(a_)], [math.sin(a_), math.cos(a_)]])
    lo, hi = n3(-.30, -.030, -.34), n3(.30, .085, .34); _, P = HI.rejilla(lo, hi, .0075); Q = P.reshape(-1, 3); d = HI.sd_poli(Q[:, [0, 2]] + .012 * np.stack([rn(Q, 14, 3, 2), rn(Q, 14, 4, 2)], 1), R0); al = .046 + .020 * rn(Q * [1, 0, 1], 9, 6, 3) - .10 * np.clip(d + .05, 0, 1); F = HI.smax(HI.smax(d, Q[:, 1] - al, .005), -Q[:, 1] - .004 + .006 * rn(Q, 12, 8, 2), .004); q = HI.saca(F.reshape(P.shape[:3]), lo, .0075); puesto(p, 'pierna_piso', q[0] + [o[0], 0, o[2]], q[1], q[2], 'foot_r', 300, 46, bajo=c3(.16, .17, .17))
# la costra: (nombre, hueso del que cuelga, cómo se dice el lugar, el lugar, cuánto más gorda, carámbanos). Encajan unas con otras como un plato roto. Las del pecho primero: son las que saltan
PLACAS = [('pecho_l', 'spine_03', 'w', (.125, 1.325, .140), .008, 2), ('pecho_r', 'spine_03', 'w', (-.120, 1.345, .130), .006, 0), ('panza_l', 'spine_02', 'w', (.105, 1.150, .150), .004, 4), ('panza_r', 'spine_02', 'w', (-.110, 1.165, .145), .004, 3), ('flanco', 'spine_02', 'w', (.215, 1.150, .0), .004, 3), ('hombro_l', 'clavicle_l', 'w', (.235, 1.500, -.040), .034, 5), ('hombro_r', 'clavicle_r', 'w', (-.220, 1.490, -.040), .014, 2),
    ('brazo_l', 'upperarm_l', 'm', (.050, .56, .010), .006, 4), ('ante_l', 'lowerarm_l', 'm', (.040, .46, .010), .010, 4), ('brazo_r', 'upperarm_r', 'm', (.045, .56, .030), .002, 2), ('ante_r', 'lowerarm_r', 'm', (.035, .28, .010), .004, 1), ('ante_r2', 'lowerarm_r', 'm', (.030, .72, .010), .002, 2),
    ('falda_l', 'thigh_l', 'f', (.100, .740, .230), .008, 5), ('falda_r', 'thigh_r', 'f', (-.110, .760, .215), .008, 4), ('falda_c', 'thigh_l', 'f', (.245, .700, .070), .004, 4), ('falda_d', 'thigh_r', 'f', (-.250, .760, .040), .004, 3)]
def placas(p):
    """La costra que lo cubre: cada placa un hueso, para que salte y se quede en el piso."""
    c = p.masa(); sayo(c, False); brazo_desnudo(c, -1); cam = campo_de(c); ct = p.masa(); talle(ct); solo_t = campo_de(ct); LU = []
    for n, h, modo, q, g, _ in PLACAS: LU.append(p.w(h, q) if modo == 'w' and not h.startswith('clav') else p.c.w('clavicle', (abs(q[0]), q[1], q[2]), 1 if q[0] > 0 else -1) if modo == 'w' else p.c.m(h[:-2], q, 1 if h.endswith('l') else -1) if modo == 'm' else p.w('pelvis', q))
    LU = np.array(LU); g_ = np.array([x[4] for x in PLACAS])
    def gordo(q): d = np.linalg.norm(q[:, None] - LU[None], axis=2); w = np.exp(-(d / .09) ** 2); return .0165 + .016 * sm(-.25, .7, rn(q, 10, 51, 3)) + (w * g_).sum(1) + .009 * sm(.0, .6, rn(q * [1, .20, 1], 34, 54, 2))
    y_c = p.w('spine_01', (0, 1.045, .15))[1]; br = lambda q, l: (q - p.J(f'lowerarm_{l}')) @ u_(p.J(f'hand_{l}') - p.J(f'lowerarm_{l}')) / .29
    def tronco_(q): x, y, z = q.T; n = .030 * rn(q, 8, 91, 3); return np.maximum(y_c - y + n * .5, np.maximum(np.maximum(-.085 - z + n * 1.4 - .05 * sm(1.35, 1.45, y - p.DY), y - p.DY - 1.60), solo_t(q)[0] - .058))
    def falda_(q): x, y, z = (q - [0, p.DY, 0]).T; n = .034 * rn(q, 8, 92, 3); return np.maximum(np.maximum(y - .905 + n * .3, .545 + .07 * np.sin(x * 14 + 1) - y + n), -.035 - z + n * 1.6)
    def brazo_(l): s = 1 if l == 'l' else -1; return lambda q: np.maximum(.030 * rn(q, 9, 93, 3) - .030 - (q - (p.J(f'upperarm_{l}') + p.J(f'lowerarm_{l}')) / 2) @ u_(n3(s, .1, .55)), q[:, 1] - p.J(f'upperarm_{l}')[1] + .055)
    def ante_(l): s = 1 if l == 'l' else -1; return lambda q: np.maximum(.026 * rn(q, 9, 94, 3) - .036 - (q - (p.J(f'hand_{l}') + p.J(f'lowerarm_{l}')) / 2) @ u_(n3(s * .8, .1, .6)), np.maximum(br(q, l) - .93, .03 - br(q, l)))
    for G_, co, m_ in (((0, 1, 2, 3, 4, 5, 6), tronco_, .17), ((7,), brazo_('l'), .17), ((8,), ante_('l'), .18), ((9,), brazo_('r'), .15), ((10, 11), ante_('r'), .15), ((12, 13, 14, 15), falda_, .21)):
        Q = LU[list(G_)]; L = HI.recuerda(f'placas_{G_[0]}', lambda: HI.casca(lambda q: cam(q)[0] - gordo(q), lambda q: cam(q)[0] + .003, Q, Q.min(0) - m_, Q.max(0) + m_, .0080, raja=.0055, borde=.0120, tuerce=.034, corta=co, s0=71 + G_[0], rugoso=.0045, caras=2, abre=.30, cuanto=(.86, .97)), HI.casca, gordo, co, sayo, talle, FALDA, brazo_desnudo, persona, [PLACAS[i][:5] for i in G_])
        for i, q in zip(G_, L):
            if q: n, h = PLACAS[i][:2]; q = HI.con_carambanos(q, PLACAS[i][5], (.035, .125) if n[:5] not in ('falda', 'hombr') else (.050, .185 if n[:5] == 'falda' else .21), .0130 if n[:5] not in ('falda', 'hombr') else .0185, 90 + i); hueso(p, f'placa_{n}', h, q[0].mean(0)); puesto(p, f'placa_{n}', *q, f'placa_{n}', 210 if n != 'hombro_l' else 330, 47, gordo=lambda v: cam(v)[0] / .062, bajo=LANA_R[0] * .92 if 'ante_r' not in n else HC.PIEL * .62)
def nieve(p):
    """La nieve que se le juntó mientras estuvo sentado: sigue la forma de lo que tiene debajo (sale de la misma pieza, de lo que mira para arriba), gorda en el medio y fina en la orilla."""
    def encima(n, de, h, alto, desde, meta, mas=lambda q: 0 * q[:, 0], s0=0):
        ms = [m for m in p.L if m.nombre in de]; V, N, T = [np.concatenate(x) for x in zip(*[(m.V, m.N, m.T * 0) for m in ms])]; TT, o = [], 0
        for m in ms: TT.append(m.T + o); o += len(m.V)
        T = np.concatenate(TT); a = rn(V, 11, 700 + s0, 3); b = rn(V, 30, 701 + s0, 2); q = N[:, 1] + .30 * a + .10 * b + mas(V); k = sm(desde, desde + .34, q); W_ = V + np.array([0, 1.0, 0]) * ((alto * k * (1 + .5 * a + .25 * b)) + .0015)[:, None] + N * (.004 * k)[:, None]; W_, T, N2, k = C.recorta(W_, T, q - desde, N, k); q_ = HI.suelto(W_, T, .05); N3 = C.normales_de(*q_); N3 = u_(N3 + [0, .5, 0]); from scipy.spatial import cKDTree; kk = np.ravel(k)[cKDTree(W_).query(q_[0])[1]]; puesto(p, n, q_[0], N3, q_[1], h, meta, 135, np.tile(NIEVE_C, (len(q_[0]), 1)), M=np.stack([.88 + 0 * kk, np.clip(kk, .008, 1), .34 + 0 * kk, 0 * kk], 1), piso=.7)
    for i, (n, de, h, alto, desde, meta) in enumerate((('nieve_h', ('placa_hombro_l',), 'placa_hombro_l', .034, .42, 190), ('nieve_r', ('placa_hombro_r',), 'placa_hombro_r', .018, .62, 90), ('nieve_c', ('cuello',), 'spine_03', .024, .30, 200), ('nieve_t', ('silla_alta',), 'placa_silla', .030, .50, 170), ('nieve_b', ('silla_baja',), 'spine_03', .022, .62, 120))): encima(n, de, h, alto, desde, meta, s0=i * 7, mas=(lambda q: np.where(q[:, 2] < p.w('spine_03', (0, 1.4, -.02))[2], .1, -.6)) if n == 'nieve_c' else (lambda q: 0 * q[:, 0]))
def hacha(p):
    rz = p.raiz(); o = n3(-.62, 0, .30); hueso(p, 'hacha', rz, o); V, N, T = HI.cabeza_h(); d = HI.sd_poli(V[:, :2] + .006 * rn(V, 20, 3, 2)[:, None], HI.HIERRO_H); hay = sm(.014, -.006, d); puesto(p, 'hacha_h', V + o + [0, HI.CAB_H, 0], N, T, 'hacha', 760, 105, K=mez(np.tile(c3(.20, .27, .27), (len(V), 1)), mez(HIERRO * .62, OXIDO * .72, sm(-.1, .5, rn(V, 26, 9, 3))), hay), M=np.stack([.80 - .72 * hay, sm(.53, .70, hondo(V, N, T, 3)), np.full(len(V), .45), 0 * d], 1))
    c = C.Carne(p.c.esq, p.c.base, 1.0); c.cap((0, .02, 0), (.006, .80, .004), .0205, .0225, k=.01, ru=(.0030, 16, 2)); c.cap((.006, .80, .004), (0, HI.LARGO_H, 0), .0225, .0210, k=.01, ru=(.0030, 16, 2)); [c.tubo([(math.cos(a) * .024, y + a * .0035, math.sin(a) * .024) for a in np.linspace(0, 6.283 * 3, 40)], .0048, k=.002, tag=3) for y in (.96, 1.05, 1.14)]; c.cap((0, .0, 0), (0, .075, 0), .030, .030, k=.003, tag=7); V, N, T, tg = c.malla(.0048); tg = np.ravel(tg); K = mez(np.tile(c3(.215, .155, .110), (len(V), 1)), c3(.36, .28, .21), np.clip(.4 + .8 * rn(V * [1, .12, 1], 60, 8, 2), 0, 1)); K[tg == 3] = c3(.27, .20, .15); K[tg == 7] = HIERRO; m = p.mete('palo', V + o, N, T, K, (.72, 0, 0, 0), 'hacha', 460, 11, piso=.55, liviana=.40); m.zona = 71
def lo_chico(p, ropa):
    """El carbón apagado que lleva en el puño, y la gota que le cae de la barba."""
    i = p.esq.i['hand_l']; T_, Q_ = p.esq.mundo(); R_ = qmat(Q_[i]); g = p.km * p.e; c = C.Carne(p.c.esq, p.c.base, 1.0); r = np.random.default_rng(4); o = n3(.0285, .0640, .001) * g
    for d, s in (((0, 0, 0), (.0150, .0172, .0140)), ((.003, .011, .004), (.0112, .0100, .0115)), ((-.002, -.010, -.005), (.0125, .0105, .0100)), ((.005, .001, -.009), (.0098, .0120, .0085))): c.caja(o + n3(*d) * g, n3(*s) * .74 * g, qmat(qnor(r.normal(0, 1, 4))), r=.0028, k=.0022, ru=(.0022, 52, 3))
    V, N, T, _ = c.malla(.0019); V, N = V @ R_.T + T_[i], N @ R_.T; p.palma = dict(o=R_ @ (n3(.0150, .0640, .001) * g) + T_[i], n=R_ @ n3(1, 0, 0)); hueso(p, 'carbon', 'hand_l', p.palma['o']); m = p.mete('carbon', V, N, T, np.tile(c3(.06, .058, .06), (len(V), 1)), (.9, 0, 0, 0), 'carbon', 120, 10, piso=.7, liviana=.5); m.zona = 149
    b = next(m for m in p.L if m.nombre == 'barba'); k = int(np.argmin(b.V[:, 1])); o = b.V[k] + n3(0, .020, 0); hueso(p, 'gota', 'barba_m_3', o); v, _, t = C.torno([(0, -.0125), (.0062, -.0095), (.0080, -.0030), (.0050, .0060), (.0018, .0150), (0, .0210)], 7); n = u_(v + 1e-9); m = p.mete('gota', v + o, n, t, np.tile(c3(.55, .66, .68), (len(v), 1)), (.05, 0, .5, 0), 'gota', 9999, 10, piso=1.0, liviana=1.0); m.zona = 150
META = {'barba': 2400, 'cara': 2330, 'sayo': 1620, 'silla_baja': 780, 'piernas': 870, 'mano_r': 540, 'mano_l': 440, 'hacha_h': 540, 'silla_alta': 480, 'cuello': 430, 'camisa': 430, 'palo': 250, 'silla_arriba': 280, 'silla_abajo': 230, 'silla_alto': 180, 'llanto': 260, 'placa_hombro_l': 260, 'pierna_piso': 220, 'pierna_h*': 205, 'cinto': 200, 'placa_*': 176, 'vidrio': 9999, 'nieve_c': 150, 'nieve_h': 150, 'nieve_t': 130, 'nieve_b': 90, 'nieve_r': 70, 'capa*': 118, 'mano_l_5': 140, 'mano_r_5': 140, 'mano_l_*': 120, 'mano_r_*': 120, 'carbon': 96, 'parche': 50, 'parche_f': 56}
def armar():
    p = persona(); p.cuelgan = {}; p.aprieta = True; c0 = p.masa(); talle(c0, 1.05); cdf = campo_de(c0); ropa = lambda X: cdf(X)[0]; q = HC.cara(p, lambda X: ropa(X) - .02); p._q = q; p.cara_en = dict(o=q['h'](n3(0, 0, 0)), R=q['R'], k=q['k']); viste_hombre(p); capa(p); cuello(p); G.dice('ropa'); trono_en_la_espalda(p); barba_entera(p, q, ropa); pierna_helada(p); placas(p); nieve(p); hacha(p); HC.pelo(p, q, lambda X: ropa(X) - .022); lo_chico(p, ropa)
    for m in p.L:                                                                                      # lo que gasta cada pieza (24 mil en total): manda lo que se mira, la cara y las manos
        for n_, t_ in META.items():
            if m.nombre == n_ or (n_.endswith('*') and m.nombre.startswith(n_[:-1]) and m.nombre not in META): m.meta = t_
    return p
# ---------------------------------------------------------------- el archivo y la ficha
CAD = {'guedeja_l': dict(rigidez=6, peso=1.5, viento=.03, freno=.6), 'guedeja_r': dict(rigidez=6, peso=1.5, viento=.03, freno=.6), 'barba_m': dict(rigidez=46, peso=1.4, viento=.03, freno=.5), 'barba_l': dict(rigidez=52, peso=1.3, viento=.03, freno=.5), 'barba_r': dict(rigidez=50, peso=1.3, viento=.03, freno=.5), 'capa_c': dict(rigidez=70, peso=1.6, viento=.03, freno=.6), 'capa_l': dict(rigidez=74, peso=1.6, viento=.03, freno=.6), 'capa_r': dict(rigidez=74, peso=1.6, viento=.03, freno=.6)}
def placas_de(p):
    """Hacia dónde mira cada placa, en su hueso: con eso sabe el motor cómo queda acostada cuando se le cae (hjaldur_vivo.ts)."""
    T_, Q_ = p.esq.mundo(); O = {}
    for m in p.L:
        h = {'silla_alta': 'placa_silla'}.get(m.nombre, m.nombre)
        if h not in p.esq.i or not h.startswith('placa_') or m.nombre == 'placa_silla': continue
        V, T = m.j[0], m.j[2]; n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); w, e = np.linalg.eigh((n[:, :, None] * n[:, None, :] / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None, None]).sum(0)); d = qmat(Q_[p.esq.i[h]]).T @ e[:, 2]; O[h[6:]] = dict(n=[round(float(x), 4) for x in d])
    return O
def ficha(K, p=None):
    hay = {k['n'] for k in K}; J = dict(talla=1.0, alto=round(1.76 * S, 2), peso=7.0, nota='Hjaldur, el Rey de Escarcha. Uno solo. La materia la pone hjaldur_glsl.ts (la clase de cada punto va en parte.w) y lo mueve hjaldur_vivo.ts con el reloj de cada ataque: las placas que se le caen son sus huesos placa_<x>, y el hacha es un hueso de root. `__hjaldurPrestado` vuelve al cuerpo prestado.', cortes=False, notaCortes='al morir corre la muerte entera, sentado', variantes=[dict(n='rey', grupos=[], peso=1, talla=1.0, unica=True)], luces={}, mira=dict(huesos={'spine_03': .08, 'neck_01': .22, 'Head': .46}, giroMax=52, alzaMax=26), acciones={}, marchas=[])
    for k, v in (('quieto', 'quieto'), ('alerta', 'alerta'), ('sentado', 'sentado'), ('levantarse', 'levantarse'), ('aturdido', 'rodillas')):
        if v in hay: J['acciones'][k] = dict(clip=v, mezcla=.3)
    if 'caminar' in hay: J['marchas'].append(dict(clip='caminar'))
    if p is not None:                                                                                  # dónde tiene la cara y el vidrio del pecho, en sus metros y en su reposo: los lee hjaldur_glsl.ts
        q = p.cara_en; J['cara'] = dict(o=[round(float(x) * S, 5) for x in q['o']], r=[round(float(x), 6) for x in np.ravel(q['R'].T)], k=round(float(q['k']) * S / 1000, 8)); v = p.vidrio; J['vidrio'] = dict(o=[round(float(x) * S, 5) for x in v['o']], x=[round(float(x), 6) for x in v['x']], y=[round(float(x), 6) for x in v['y']], r=round(v['r'] * S, 5)); J['guarda'] = round((p.DY + .640) * S, 4); J['placas'] = placas_de(p); J['palma'] = dict(o=[round(float(x) * S, 5) for x in p.palma['o']], n=[round(float(x), 5) for x in p.palma['n']])
    return J
def exportar(p, K, id_=ID):
    import c3d_corto
    q = G.Persona.__new__(G.Persona); q.__dict__.update(p.__dict__); q.id = id_; q.L = []; q.cuelgan = CAD
    for m in p.L:
        if m.nivel == 2: continue                                                                      # (los mechones de la charla: acá el nivel de jugar ya es el de cerca)
        x = G.Pieza.__new__(G.Pieza); x.__dict__.update(m.__dict__); j = list(m.j); j[0] = j[0] * S; x.j = tuple(j); x.jf = x.zjf = None; q.L.append(x)
    q.esq = p.esq.copia(); q.esq.t = q.esq.t * S; K = [{**c, 'r': c['r'] * S, **({'zancada': c['zancada'] * S} if c.get('zancada') else {}), **({'pistas': {h: np.asarray(t) * S for h, t in c['pistas'].items()}} if c.get('pistas') else {})} for c in K]
    G.escribe(q, K, ficha(K, p)); r = f'{C.RAIZ}/acto1/cuerpos/{id_}.c3d'; d = c3d_corto.aprieta(open(r, 'rb').read()); open(r, 'wb').write(d); G.dice(f'{len(d) / 1024:.0f} KB apretado')
# ---------------------------------------------------------------- mirar
def vuelve(): p = G.Persona.__new__(G.Persona); p.D = f'{C.TMP}/{ID}'; return p.vuelve()
def persona_c3d(id_):
    """Otro cuerpo del juego, para ponerlo al lado (sin lo que el lector de siempre no conoce)."""
    import leer_c3d as LC, c3d_corto, json, struct; d = c3d_corto.lee(f'{C.RAIZ}/acto1/cuerpos/{id_}.c3d'); n = struct.unpack('<I', d[4:8])[0]; J = json.loads(d[8:8 + n]); B = bytearray(d[8 + n:]); N = J['vertices']; q = J['atr']['position']
    if q['tipo'] == 'f32': V = np.frombuffer(bytes(B), '<f4', N * 3, q['off']).reshape(N, 3).astype(float); lo, hi = V.min(0), V.max(0); es = (hi - lo) / 65000 + 1e-9; z = np.zeros((N, 4), '<i2'); z[:, :3] = np.round((V - (lo + hi) / 2) / es); J['atr']['position'] = dict(off=len(B), tipo='i16', esc=es.tolist(), ori=((lo + hi) / 2).tolist()); B.extend(z.tobytes())
    J['atr'] = {k: v for k, v in J['atr'].items() if v['tipo'] != 'f32'}; j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); r = f'{C.TMP}/{id_}_simple.c3d'; open(r, 'wb').write(b'C3D1' + struct.pack('<I', len(j)) + j + bytes(B)); return LC.Cuerpo(r)
def con_trono_en(X, z=-.42):
    r = f'{C.TMP}/trono.pkl'
    if not os.path.exists(r): Y = con_trono(list(X), .30); n = len(X[0]); Y[0][n:, 2] += z * S; return Y
    Y = pickle.load(open(r, 'rb')); n = len(X[0]); return [np.concatenate([X[0], Y[0] + [0, 0, z * S]]), np.concatenate([X[1], Y[1]]), np.concatenate([X[2], Y[2] + n]), np.concatenate([X[3], Y[3]]), np.concatenate([X[4], Y[4]])]
def con_trono(X, k=.45):
    """Un trono de prueba, liso: el asiento a 0,47, los brazos a 0,76 y el respaldo entero detrás."""
    c = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); c.caja((0, .25, -.06), (.40, .25, .30), r=.02); [c.caja((s * .405, .65, -.04), (.055, .15, .30), r=.02) for s in (1, -1)]; c.caja((0, 1.02, -.400), (.37, 1.0, .060), r=.02); c.caja((0, .05, .10), (.55, .05, .62), r=.02); V, N, T, _ = c.malla(.012); n = len(X[0]); return [np.concatenate([X[0], V * S]), np.concatenate([X[1], N]), np.concatenate([X[2], T + n]), np.concatenate([X[3], np.tile([k, k, k, 1.0], (len(V), 1))]), np.concatenate([X[4], np.tile([.8, 0, 0, 0.0], (len(V), 1))])]
def junto(p, K=None, f=0, menos=(), nivel=0, gris=False):
    """Las piezas en una postura (un clip y su momento), a su tamaño de verdad."""
    q = [m for m in p.L if not any(x in m.nombre for x in menos)]; X = G.posa(p, q, K, f, nivel) if K else G.junta_nivel(q, nivel); X = list(X); X[0] = X[0] * S
    if gris: a = X[3][:, 3:]; l = (X[3][:, :3] @ n3(.3, .59, .11))[:, None]; X[3] = np.concatenate([np.repeat(.30 + .42 * l, 3, 1), a], 1); X[4] = np.tile([.75, 0, 0, 0.0], (len(X[0]), 1))
    return X
if __name__ == '__main__':
    a = sys.argv[1:] or ['armar']
    if 'armar' in a: p = armar(); p.cuaja(6400); [p.__dict__.pop(k, None) for k in ('_q', '_c_sayo')]; p.guarda()
    if 'cabeza' in a:                                                                                  # nada más la cabeza, de cerca, con la luz de la charla
        import mira_cabezas as MZ; from PIL import Image
        p = persona(); p.cuelgan = {}; c0 = p.masa(); talle(c0, 1.05); cdf = campo_de(c0); ropa = lambda X: cdf(X)[0]; q = HC.cara(p, lambda X: ropa(X) - .02); cuello(p); barba_entera(p, q, ropa); HC.pelo(p, q, lambda X: ropa(X) - .022); p.cuaja(6400); H = []
        for y, pi, ab, ci in ((0, 0, 0, 0), (34, 0, 0, 0), (-50, 0, 0, 0), (0, 22, 9, 0)): X = MZ.busto(p, q, 0, ab, ci); H.append(MZ.luz(*X, yaw=y, pit=pi, K=900, w=300, h=420, cy=.34, tono=0))
        Image.fromarray(np.concatenate(H, 1)).save(a[a.index('cabeza') + 1], quality=90)
    if 'gris' in a:                                                                                    # la silueta: las posturas de la lámina, en gris
        import hjaldur_clips as HM
        p = vuelve(); K = {k['n']: k for k in HM.clips(p, HM.POSES)}; k = 2; tam, pie = (196, 330), (104, 292); H = []
        for n, r, menos in [('pose_pie', 45, ()), ('pose_pie', -20, ()), ('pose_sienta', 45, ()), ('pose_sienta', 75, ()), ('pose_alza', 45, ()), ('pose_alza', 95, ())]: X = junto(p, K[n], 0, menos, gris=True); X = con_trono(X) if 'sienta' in n else X; H.append(C.pinta(X[0], X[1], X[3], X[4], X[2], r, k, tam, luz=C.DIA, pie=pie))
        C.hoja(H, 6, 1, a[a.index('gris') + 1])
    if 'lupa' in a:                                                                                    # un pedazo de cerca: lupa <salida> <clip:f:hueso:rumbo,...> [cuántos cm de ancho]
        import hjaldur_clips as HM
        i = a.index('lupa'); p = vuelve(); L = [q.split(':') for q in a[i + 2].split(',')]; an = float(a[i + 3]) if len(a) > i + 3 else 26; K = {k['n']: k for k in HM.clips(p, {q[0] for q in L})}; H = []
        for n, f_, h, ru in L:
            k = K[n]; x = int(round(float(f_) * (len(k['q']) - 1))); T_, _q = p.esq.mundo(k['q'][x], k['r'][x]); X = junto(p, k, float(f_)); o = T_[p.esq.i[h]] * S; z = 300 / (an / 100 * S * C.PXM); X[0] = X[0] - o; b = math.radians(float(ru)); H.append(C.pinta(X[0], X[1], X[3], X[4], X[2], float(ru), z, (300 / z, 300 / z), luz=C.DIA, pie=(150 / z, 165 / z), piso=False))
        C.hoja(H, min(4, len(H)), 1, a[i + 1])
    if 'tira' in a:                                                                                    # los movimientos: tira <salida> <clip:rumbo:n[:desde:hasta],...> [columnas] [puntos por punto]
        import hjaldur_clips as HM
        i = a.index('tira'); p = vuelve(); L = [q.split(':') for q in a[i + 2].split(',')]; K = {k['n']: k for k in HM.clips(p, {q[0] for q in L})}; col = int(a[i + 3]) if len(a) > i + 3 and a[i + 3].isdigit() else 8; kp = float(a[i + 4]) if len(a) > i + 4 and a[i + 4][0].isdigit() else .8; H = []; tro = {'sentado', 'levantarse', 'morir_1'}
        for n, ru, c_, *de in L:
            for x in np.linspace(float(de[0]) if de else 0, float(de[1]) if de else 1, int(c_)): X = junto(p, K[n], x, ('vello', 'bigote', 'pelos_cuello')); X = con_trono_en(X) if n in tro else X; H.append(C.pinta(X[0], X[1], X[3], X[4], X[2], float(ru), kp, (210, 330), luz=C.DIA, pie=(105, 280)))
        C.hoja(H, col, 1, a[i + 1]); print({n: (round(K[n]['dur'], 2), len(K[n]['q']), {a_: round(float(v), 2) for a_, v in K[n].get('ev', {}).items()}) for n in K})
    if 'hito' in a:
        import hjaldur_clips as HM, leer_c3d as LC
        p = vuelve(); K = {k['n']: k for k in HM.clips(p, HM.POSES)}; ar = persona_c3d('arcanista'); va, na = ar.cuadro('quieto', .4); gr = [0] + [g for g in range(1, 40)]; ta = ar.lods[0][ar.vale(0, [1, 2, 3])]; k_ = a[a.index('hito') + 1]; H = []
        def con(X, d): a_ = math.radians(-45); R_ = np.array([[math.cos(a_), 0, math.sin(a_)], [0, 1, 0], [-math.sin(a_), 0, math.cos(a_)]]); n = len(X[0]); l = (ar.C[:, :3] @ n3(.3, .59, .11))[:, None]; return [np.concatenate([X[0], va @ R_.T * 0 + va + n3(*d)]), np.concatenate([X[1], na]), np.concatenate([X[2], ta + n]), np.concatenate([X[3], np.concatenate([np.repeat(.34 + .42 * l, 3, 1), ar.C[:, 3:]], 1)]), np.concatenate([X[4], np.tile([.75, 0, 0, 0.0], (len(va), 1))])]
        for n in HM.POSES: X = junto(p, K[n], 0, (), gris=True); X = con_trono(X) if 'sienta' in n else X; X = con(X, (1.55, 0, .75)); H.append(C.pinta(X[0], X[1], X[3], X[4], X[2], 45, 2, (224, 352), luz=C.DIA, pie=(104, 318)))
        C.hoja(H, 3, 1, k_)
    if 'clips' in a or 'exportar' in a:
        import hjaldur_clips as HM
        p = vuelve(); i = a.index('clips') if 'clips' in a else -1; solo = a[i + 1].split(',') if i >= 0 and len(a) > i + 1 and a[i + 1] not in ('exportar', 'todos') else None; r = f'{p.D}/clips.pkl'; K = HM.clips(p, solo) if i >= 0 else pickle.load(open(r, 'rb'))
        if solo and os.path.exists(r): V = pickle.load(open(r, 'rb')); K = [next((k for k in K if k['n'] == v['n']), v) for v in V] + [k for k in K if k['n'] not in [v['n'] for v in V]]
        pickle.dump(K, open(r, 'wb')); 'exportar' in a and exportar(p, K)
