"""El guardarropa de los que esperan en el Fortín de Vel (2 ene 2027): Kari, Ulfar, Orm y el marinero de Oyá (kari.py, ulfar.py, orm.py, marinero.py). Va encima de norte_oficios.py y no le cambia nada.

    gorro_orejas(p, ...)             el gorro con orejeras de Kari, el color más claro del pueblo: se lo tejieron para que lo vean desde el camino
    gorro_hundido(p, ...)            el de Ulfar, hasta las cejas. gorro_perro(p, ...), el de Orm
    raqueta, silbato, manopla        lo que cuelga de Kari
    cascabel, arreo, vaso            lo de Orm (un arnés de perro con su cascabel) y lo de Ulfar
    nevado(p, ...)                   la nieve que se le juntó a alguien que no se mueve
    bordado(t, ...)                  unas puntadas que dibujan algo en un paño (el revés del emblema de la guardia)
    matafiones, relinga, ollaos      lo que dice que una capa fue una vela
    palitos, banda_en, pelusa        los botones de palito, una correa sobre cualquier prenda, y el pelo de perro que se pega a todo"""
from norte_oficios import *
import norte_oficios as _nf
# ---------------------------------------------------------------- los colores que faltaban. Cada uno tiene el suyo en la fila del pueblo: el musgo claro y el naranja de liquen son de Kari, el añil de Orm, el fieltro de Ulfar, y los de la selva del marinero
MUSGO_K = (c3(.345, .425, .285), c3(.520, .600, .415), c3(.140, .186, .118)); NARANJA = (c3(.730, .385, .095), c3(.905, .565, .205), c3(.345, .150, .035)); ANIL = (c3(.118, .160, .238), c3(.205, .258, .348), c3(.044, .060, .096)); LANA_V = (c3(.330, .245, .150), c3(.455, .350, .225), c3(.185, .130, .078))      # añil de verdad, apagado; y la lana vieja de un bordado que fue amarillo
FIELTRO = (c3(.385, .352, .322), c3(.560, .520, .478), c3(.172, .150, .138)); CARBON = (c3(.190, .186, .196), c3(.320, .312, .318), c3(.082, .080, .090)); LATON = (c3(.560, .400, .130), c3(.930, .760, .360), c3(.205, .130, .040))
TURQ = (c3(.040, .400, .410), c3(.150, .610, .590), c3(.012, .150, .165)); SOL = (c3(.800, .520, .085), c3(.960, .740, .240), c3(.360, .200, .030)); JACA = (c3(.400, .150, .430), c3(.590, .310, .600), c3(.160, .050, .180)); VELA = (c3(.560, .530, .460), c3(.760, .730, .650), c3(.285, .258, .215)); SOGA_V = c3(.520, .420, .270)
MLAT = (.26, .88, 0, .03); MNI = (.62, 0, .42, .02)                                                     # materia: latón, nieve
def ronda(f, n=16): return [f(a) for a in np.linspace(0, 2 * math.pi, n)]
def puno_vuelto(c, s, ys, r, g, hueco=(.84, 1.16), tag=1):
    """Un puño doblado tantas veces como aros tiene `ys`, hueco por dentro."""
    m, e = c.m, c.e; c.cap(m('lowerarm', (0, ys[0] - .02, 0), s), m('lowerarm', (0, ys[-1] + .02, 0), s), r * 1.00 * e, r * .98 * e, k=.004, tag=tag)
    for i, y in enumerate(ys): c.tubo(ronda(lambda a: m('lowerarm', (math.cos(a) * r, y + .010 * math.sin(a * 2 + s + i), math.sin(a) * r), s)), g * (1 - .10 * i) * e, k=.005, tag=tag)
    c.cap(m('lowerarm', (0, hueco[0], 0), s), m('lowerarm', (0, hueco[1], 0), s), (r - .020) * e, (r - .008) * e, k=.003, op=QUITA, tag=4)
def banda_en(p, nombre, Q, campo_, W, ancho=.044, grueso=.010, tonos=CUERO_N, n=40, off=.004, M_=MCU, liviana=.55, **k):
    """Una correa sobre cualquier prenda, por los puntos `Q`. Da la rejilla por donde pasa (n, 3, 3)."""
    Gb, Tb = C.banda(Q, campo_, ancho * p.e, grueso, 3, n, off); V = Gb.reshape(-1, 3); N = u_(campo_(V)[1]); bo = np.tile([1.0, 0, 1.0], n); K = mez(mez(tonos[0] * .86, tonos[1], np.clip(.30 + .8 * rn(V, 24, 8661, 2), 0, 1)), tonos[2], .55 * bo); p.mete(nombre, V, N, derecho(V, N, Tb), K, M_, W(V), 9999, 0, piso=.44, liviana=liviana, **k); return Gb
def palitos(p, campo_, W, L, cuero=CUERO_N[2], hueso=HUESO[1], sale=.017, nombre='palitos'):
    """Los botones de palito: `L` = [(hueso, x, y)]."""
    O = []
    for b, x, y in L: o = pega(p.w(b, (x, y, .24))[None], campo_, sale, 18)[0]; v, _, t, _ = C.tubo_malla([o + n3(-.030, .004, .002), o, o + n3(.030, -.004, .002)], [.0066, .0100, .0066], 5); O.append((v, t, hueso, (.45, 0, .15, 0), 50)); v, _, t, _ = C.tubo_malla([o + n3(-.046, 0, -.007), o + n3(-.014, 0, .007), o + n3(.014, 0, .007), o + n3(.046, 0, -.007)], .0044, 3); O.append((v, t, cuero, MCU, 60))
    V, N, T, K, M_ = C.junta_piezas(O); p.mete(nombre, V, N, T, K, M_, W(V), 9999, 0, piso=.55, liviana=.6)
def vellon_cana(p, r=.088, y=.395, largo=.034, ancho=.0190, gordo=.0165, tonos=VELLON, n=11, **k):
    """El pelo que asoma de la caña de las botas."""
    Pp, Np = [], []
    for s in (1, -1):
        for a in np.linspace(0, 2 * math.pi, n + 1)[:-1]: z_ = p.c.m('calf', (math.cos(a) * r, y, math.sin(a) * r - .005), s); Pp.append(z_); Np.append(u_(z_ - p.c.m('calf', (0, y, -.005), s)))
    vellon(p, 'vellon_botas', Pp, Np, lambda V: np.where(V[:, :1] > 0, p.tabla(len(V), calf_l=1.0), p.tabla(len(V), calf_r=1.0)), largo, ancho, tonos, cada=2, dado=4, cae_=.35, liviana=.25, rollos=((0, n, gordo, True), (n, 2 * n, gordo, True)), **k)
def anillo_vellon(p, nombre, P, hacia, W, largo=.036, ancho=.019, gordo=.016, tonos=VELLON, cada=2, cae_=.25, dado=6, des=.20, **k):
    """Un borde de piel cerrado por unos puntos (un cuello, una capucha)."""
    P = np.asarray(P, float); return vellon(p, nombre, P, u_(np.asarray(hacia, float)), W, largo, ancho, tonos, cada=cada, cae_=cae_, dado=dado, des=des, rollos=((0, len(P), gordo, True),), **k)
def pelusa(p, nombre, hueso, n, y=(.05, .95), r=(.085, .060), tonos=((c3(.47, .43, .385), c3(.66, .62, .56), c3(.30, .27, .24)), (c3(.255, .235, .225), c3(.38, .36, .35), c3(.14, .13, .125))), largo=.030, dado=1, campo_=None, W=None, **k):
    """Pelo de perro pegado: mechoncitos chatos, de dos colores, por donde se le recuestan."""
    g = np.random.default_rng(dado); P, N = [], []
    for s in (1, -1):
        for _ in range(n): u = g.uniform(*y); a = g.uniform(-.9, 2.3); ra = np.interp(u, [0, 1], r); z_ = p.c.m(hueso, (math.cos(a) * ra, u, math.sin(a) * ra), s); P.append(z_); N.append(u_(z_ - p.c.m(hueso, (0, u, 0), s)))
    P, N = np.array(P), np.array(N); P = pega(P, campo_, .001, 16) if campo_ else P
    for i, to in enumerate(tonos): V, N_, T, K, _ = hebras(P[i::len(tonos)], N[i::len(tonos)], largo, .0165, to, 2, .93, dado + i, .22, riza=.20); p.mete(f'{nombre}_{i}', V, N_, T, K, (.90, 0, .15, 0), W(V) if W else p.tabla(len(V), **{f'{hueso}_l': 1.0 * (V[:, 0] > 0), f'{hueso}_r': 1.0 * (V[:, 0] <= 0)}), 9999, 0, piso=.6, liviana=.3, **k)
def nevado(p, nombre, L, W, h=.0065, meta=150, dado=1, sobre=None, **k):
    """La nieve que se junta encima del que no se mueve. `L`: [(punto, medio ancho x, alto, medio ancho z)]: montoncitos que se funden."""
    c = p.masa(); g = np.random.default_rng(dado)
    for P, x, y, z in L:
        c.huevo(np.asarray(P) - n3(0, y * .55, 0), n3(x * .80, y, z * .80), np.eye(3), k=.020)
        for _ in range(7): q = g.uniform(-1, 1, 3); r_ = g.uniform(.16, .42); c.huevo(np.asarray(P) + n3(q[0] * x * 1.15, -y * (.55 + .8 * max(abs(q[0]), abs(q[2])) ** 2) + y * .25 * abs(q[1]), q[2] * z * 1.15), n3(x * r_, y * g.uniform(.45, .8), z * r_ * g.uniform(.7, 1.3)), np.eye(3), k=.010)
    V, N, T, tg = c.malla(h); n = rn(V, 40, 8671 + dado, 2); K = mez(c3(.560, .630, .755), c3(.900, .925, .965), np.clip(.30 + .62 * N[:, 1] + .35 * n, 0, 1)); K = K if sobre is None else mez(np.asarray(sobre[1], float), K, sm(.0015, .0100, sobre[0](V)[0] + .0045 * n)); return p.mete(nombre, V, u_(N + .12 * n[:, None]), T, K, MNI, W(V), meta, k.pop('parte', 0), piso=.74, liviana=.6, **k)
def bordado(p, nombre, t, L, col, largo=.020, ancho=.0060, salta=.030, dado=1, alza=.0045, **k):
    """Unas puntadas sueltas que dibujan algo en un paño: `L` = [[(x, y) en metros desde un lugar...]...], ya puestas en (u, a cuántos metros del ruedo). Vistas del revés: desparejas, con sus nudos."""
    g = np.random.default_rng(dado); O = []
    for li in L:
        q = np.array(li, float); P, N, uv = en_tela(t, q[:, 0], q[:, 1], alza); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(1, int(s[-1] / salta))
        for i in range(n):
            a = (i + .5) / n * s[-1] + g.normal(0, .002); I = lambda A, x: np.array([np.interp(x, s, A[:, j]) for j in range(A.shape[1])]); l = largo * g.uniform(.65, 1.25) / 2; A, B = I(P, a - l), I(P, a + l); Nn = u_(I(N, a)); d = u_(B - A) if np.linalg.norm(B - A) > 1e-5 else n3(0, 1, 0); la = np.cross(Nn, d) * ancho / 2; tu = g.normal(0, .0028); V = np.array([A - la + la * tu, B - la, B + la + la * tu * 60, A + la]) + Nn * .001; to = np.asarray(col, float) * (1 + g.uniform(-.16, .14)); O.append((V, np.tile(Nn, (4, 1)), np.array([(0, 1, 2), (0, 2, 3)], np.int32), np.tile(to, (4, 1)), np.tile(I(uv, a), (4, 1))))
    V, N, T = junta([q[:3] for q in O]); return R.pon_tela(p, nombre, t, (V, N, derecho(V, N, T), np.clip(np.concatenate([q[3] for q in O]), 0, 1), np.tile([.86, 0, .08, 0.0], (len(V), 1)), np.concatenate([q[4] for q in O])), 9999, **{'piso': .62, 'liviana': .7, **k})
def nevado_tela(p, nombre, t, cuanto=.026, desde=.42, alto=None, dado=1, meta=420, pano=None, **k):
    """La nieve que se juntó encima de un paño: el mismo paño, más gordo donde mira para arriba, que se acaba en un borde roto. No flota ni asoma: nace de la tela y va con ella."""
    V, N = t.V, t.N; a, b = t.n; n1, n2 = rn(V, 11, 8791 + dado, 3), rn(V, 38, 8792 + dado, 2); m = sm(desde, desde + .34, N[:, 1] + (.17 * n1 + .07 * n2) * (1 if pano is None else .42)); m = m if alto is None else m * sm(alto - .03, alto + .05, V[:, 1] + .03 * n1); h = cuanto * m * (1 + .35 * n1 + .22 * n2); P = V + n3(0, 1, 0) * np.maximum(h, 0)[:, None] + N * .0024; q = np.arange(a * b).reshape(a, b); A, B, C_, D = (x.ravel() for x in (q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:])); T = np.concatenate([np.stack([A, B, C_], 1), np.stack([A, C_, D], 1)]).astype(np.int32); T = T[(m[T] > .10).sum(1) >= 2]; us = np.unique(T); g = np.full(len(V), -1); g[us] = np.arange(len(us)); T = g[T]; P, m_, N_ = P[us], m[us], N[us]; T = derecho(P, N_, T); nn = C.normales(P, T) if hasattr(C, 'normales') else N_; nn = np.where(((nn * N_).sum(1) < 0)[:, None], -nn, nn); K = mez(c3(.585, .655, .775), c3(.905, .930, .968), np.clip(.20 + .55 * nn[:, 1] + .35 * m_ + .25 * n2[us], 0, 1)); K = K if pano is None else mez(np.asarray(pano, float), K, sm(.12, .88, m_ + .20 * n2[us] + .07 * n1[us])); return R.pon_tela(p, nombre, t, (P, u_(nn), T, K, np.tile(list(MNI), (len(P), 1)), np.stack([t.u[us], t.v[us]], 1)), meta, **{'piso': .74, 'liviana': .6, **k})
# ---------------------------------------------------------------- en la cabeza
LI = lambda z: np.interp(z, [-.115, -.070, -.030, .006, .040, .074], [-.060, -.040, -.012, .020, .046, .0600])      # por dónde va el borde de un gorro, de la nuca a la frente
def gorro_orejas(p, tonos, tonos2, s0=4600, motivo='diente', n=15, abre=.008):
    """Hondo, con sus dos orejeras que se abren como alas, un cordón en cada una y un pompón."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc)
    def esc(c, h, Rh, ke):
        c.huevo(h((0, .046, -.020)), n3(.0935, .0880, .1040) * ke, Rh, k=.02); c.huevo(h((0, .104, -.026)), n3(.056, .034, .060) * ke, Rh, k=.03)
        for s in (1, -1): c.cap(h((.084 * s, .012, -.024)), h((.088 * s, -.040, -.020)), .0390 * ke, .0370 * ke, k=.010, tag=5, chata=(Rh[:, 0], 3.3)); c.cap(h((.088 * s, -.040, -.020)), h(((.092 + abre) * s, -.088, -.010)), .0370 * ke, .0190 * ke, k=.008, tag=5, chata=(Rh[:, 0], 2.8))
    def rayas(K, V, N, tg, n1, cv): q = loc(V); r = np.hypot(q[:, 0], q[:, 2] + .022); K = np.where(((q[:, 1] > .060) & (np.sin(q[:, 1] * 190) > .55))[:, None], np.asarray(tonos2[0]) * (1 + .1 * n1)[:, None], K); return mez(K, np.asarray(tonos2[1]), .9 * (tg == 5) * sm(.0, -.6, N @ Rh[:, 0] * np.sign(q[:, 0])))
    V, W, c = en_cabeza(p, 'gorro', esc, tonos, s0, 620, corta=lambda q, tg: np.where(tg == 5, .01, q[:, 1] - LI(q[:, 2])), pinta=rayas, M=MLA, ceniza=0, piso=.52, fina=1.6); cp = campo_de(c)
    a = np.linspace(-1.50, 1.50, 34); G_ = np.array([[hh((math.sin(t) * .094, LI(-.018 + math.cos(t) * .100) + .004 + .032 * v, -.018 + math.cos(t) * .104)) for v in np.linspace(0, 1, 4)] for t in a]); guarda_en(p, 'vuelta_gorro', G_, cp, p_cabeza(p), tonos2[1], tonos[0], motivo, n, off=.0030, parte=1, dado=3)
    P = np.array([hh((math.sin(t) * .094, LI(-.018 + math.cos(t) * .100) + .001, -.018 + math.cos(t) * .104)) for t in np.linspace(-1.35, 1.35, 15)]); P = pega(P, cp, .002, 16); N = u_(cp(P)[1] + Rh @ n3(0, -.5, .2)); vellon(p, 'vellon_gorro', P, N, p_cabeza(p), .020, .015, VELLON, cada=2, cae_=.35, dado=8, des=.26, parte=1, rollos=((0, 15, .0085, False),), cerca=5, liviana=.5)
    g = np.random.default_rng(5); d = u_(g.normal(0, 1, (26, 3)) + n3(0, .5, 0)); o = hh((0, .150, -.028)); V, N, T, K, _ = hebras(np.repeat(o[None], 26, 0), d, .046, .0185, tonos2, 3, .18, 9, .35); p.mete('pompon', V, N, T, K, (.92, 0, .18, 0), 'Head', 9999, 1, piso=.6, liviana=.45)
    for l, s in (('l', 1), ('r', -1)):
        A = hh(((.093 + abre) * s, -.106, -.008)); B = A + n3(.006 * s, -.105, .004); H = p.esq.cadena(f'cuelga_cordon_{l}', 'Head', np.array([A, B])); v, _, t_, _ = C.tubo_malla([A, (A + B) / 2 + n3(.004 * s, 0, 0), B], .0046, 4); O = [(v, t_, tonos2[0], MLA, 60)]; V, N, T, K, M_ = C.junta_piezas(O); Vb, Nb, Tb, Kb, _ = hebras(np.repeat(B[None], 9, 0), u_(g.normal(0, 1, (9, 3)) + n3(0, -.8, 0)), .030, .0120, tonos2, 2, .4, 11 + s, .3); V2, N2, T2 = junta([(V, N, T), (Vb, Nb, Tb)]); p.mete(f'cordon_{l}', V2, N2, T2, np.concatenate([K, Kb]), MLA, f'cuelga_cordon_{l}_1', 9999, 1, piso=.55, liviana=.5); p.cuelgan[f'cuelga_cordon_{l}'] = dict(rigidez=46, peso=1.5, viento=.16, freno=.42)
    return cp
def gorro_hundido(p, tonos, s0=4620):
    """Un gorro de punto grueso bajado hasta las cejas, con la vuelta gorda y la copa vencida para atrás."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc)
    def esc(c, h, Rh, ke): c.huevo(h((0, .050, -.022)), n3(.0960, .0850, .1060) * ke, Rh, k=.02); c.huevo(h((0, .096, -.058)), n3(.066, .040, .058) * ke, Rh, k=.04); [c.tubo([h((math.sin(a) * .0955, LI(-.018 + math.cos(a) * .102) - .012 + d, -.019 + math.cos(a) * .1055)) for a in np.linspace(0, 2 * math.pi, 27)], g * ke, k=.010, tag=3) for d, g in ((.002, .0155), (.024, .0140))]
    def canale(K, V, N, tg, n1, cv): q = loc(V); a = np.arctan2(q[:, 0], q[:, 2] + .02); return mez(K, np.asarray(tonos[2], float), .55 * (np.sin(a * 30) > .30) * np.where(tg == 3, 1.0, .55) * sm(.125, .09, q[:, 1]))
    V, W, c = en_cabeza(p, 'gorro', esc, tonos, s0, 620, corta=lambda q, tg: np.where(tg == 3, .01, q[:, 1] - LI(q[:, 2])), pinta=canale, M=MLA, ceniza=0, piso=.5, fina=1.5); return campo_de(c)
def gorro_perro(p, s0=4640):
    """El de Orm: un gorro redondo y peludo, hecho con lo que sueltan sus siete perros. Gris, crudo y casi negro, todo mezclado. Lisa y oscura, una gorra de foca se leía como un casco."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); TP = ((c3(.400, .375, .345), c3(.585, .555, .515), c3(.205, .185, .168)), (c3(.620, .575, .500), c3(.800, .760, .690), c3(.370, .330, .275)), (c3(.190, .176, .170), c3(.310, .292, .280), c3(.088, .080, .078)))
    def esc(c, h, Rh, ke): c.huevo(h((0, .056, -.024)), n3(.0970, .0760, .1050) * ke, Rh, k=.02); c.huevo(h((0, .100, -.028)), n3(.0740, .0330, .0800) * ke, Rh, k=.03)
    V, W, c = en_cabeza(p, 'gorro', esc, TP[0], s0, 300, corta=lambda q, tg: q[:, 1] - LI(q[:, 2]) - .010, M=(.94, 0, .12, 0), ceniza=0, piso=.5, fina=1.5); cp = campo_de(c); z = p.L[-1]; q = loc(z.V); g = np.random.default_rng(12); t = cKDTree(z.V); li = np.ones(len(z.V), bool); ce = []
    for i in g.permutation(len(z.V)):
        if li[i]: ce.append(i); li[t.query_ball_point(z.V[i], .0215 * ke)] = False
    ce = np.array(ce); baja = sm(.030, .010, q[ce][:, 1] - LI(q[ce][:, 2]))
    for k in range(3): i = ce[k::3]; V, N, T, K, _ = hebras(z.V[i], u_(z.N[i] + Rh @ n3(0, -.35, 0)), .042, .0200, TP[k], 2, .62, 21 + k, .34, riza=.30); p.mete(f'pelo_gorro_{k}', V, N, T, K, (.92, 0, .16, 0), 'Head', 9999, 1, piso=.55, liviana=.45)
    guarda_en(p, 'vuelta_gorro', _nf._vuelta(p, (.0965, .1075), .016, -.020, alto=.034, sube=.008), cp, p_cabeza(p), ANIL[0], CRUDO[1] * [.95, .935, .90], 'diente', 15, cerrada=True, off=.0075, parte=1, dado=4, liviana=.6)      # (la vuelta tejida: sin ella, el gorro se leía como su propio pelo)
    return cp
# ---------------------------------------------------------------- lo de Kari
def cuello_alto(p, rs, tonos=CRUDO, nombre='cuello', s0=58, z=-.030, meta=230):
    """El cuello vuelto de un jersey: lo que hay entre la barba (o el mentón) y el abrigo nunca es piel. `rs` = [(y, radio, grueso)]."""
    def esc(c): [c.tubo(ronda(lambda a: c.w('neck_01', (math.sin(a) * r, y - .012 * math.cos(a), z + .24 * (y - 1.50) + math.cos(a) * r * 1.04)), 17), g * c.e, k=.006, tag=3) for y, r, g in rs]
    return p.prenda(nombre, esc, tonos, s0, h=.0042, meta=meta, pesos=lambda V: p.cabeza_pesos(V), ceniza=0, M=MLA, piso=.5, pinta=lambda K, V, N, tg, n1, cv: mez(K, np.asarray(tonos[2], float), .55 * sm(.50, .28, cv)))
def raqueta(l=.50, a=.205, madera=MADERA_C, claro=c3(.620, .470, .300), red=c3(.700, .610, .455)):
    """Una raqueta de nieve chica: el aro de una sola vara doblada, la cola, dos travesaños y la red de tripa. El medio en el origen, a lo largo de Y, la cara para Z."""
    u = np.linspace(-math.pi * .5 + .16, math.pi * 1.5 - .16, 17); P = np.stack([np.cos(u) * a * .5 * (1 - .10 * np.sin(u)), np.sin(u) * l * .40 + .05, .010 * np.sin(u) ** 2 * (np.sin(u) > 0)], 1); P = np.concatenate([[[.008, -l * .58, 0]], P, [[-.008, -l * .58, 0]]]); v, _, t, _ = C.tubo_malla(P, .0098, 4); O = [(v, t, mez(madera, claro, np.clip(.4 + .6 * rn(v, 30, 8681, 2), 0, 1)), (.60, 0, 0, 0), 50)]
    w = lambda y: a * .5 * math.sqrt(max(0, 1 - ((y - .05) / (l * .40)) ** 2)); bar = lambda y, r: O.append((*[C.tubo_malla([(-w(y), y, 0), (w(y), y, 0)], r, 4)[j] for j in (0, 2)], madera, (.6, 0, 0, 0), 50)); bar(.135, .0085); bar(-.060, .0085)
    for i, (x0, y0, x1, y1) in enumerate([(-.95, .125, .55, -.05), (-.95, .060, .05, -.06), (-.95, .0, -.45, -.055), (-.5, .135, .95, -.02), (.05, .135, .95, .045), (.95, .125, -.55, -.05), (.95, .060, -.05, -.06), (.95, .0, .45, -.055), (.5, .135, -.95, -.02), (-.05, .135, -.95, .045), (-.5, .135, .1, .235), (.5, .135, -.1, .235), (-.6, -.06, .2, -.135), (.6, -.06, -.2, -.135)]): A, B = n3(x0 * w(y0), y0, .003 * (i % 2)), n3(x1 * w(y1), y1, .003 * (i % 2)); d = u_(B - A); q = np.cross(d, [0, 0, 1]) * .0038; O.append((np.array([A - q, A + q, B + q, B - q, A - q, A + q, B + q, B - q]), np.array([(0, 1, 2), (0, 2, 3), (4, 6, 5), (4, 7, 6)], np.int32), red, (.5, 0, .25, 0), 60))
    return O
def silbato(l=.100, r=.0165):
    """El silbato a medio tallar: la boca ya lisa con su ventana, y la otra punta todavía es el hueso en bruto, cuadrado, con los cortes del cuchillo. Cuelga del origen."""
    a = np.linspace(0, 2 * math.pi, 7)[:-1]; ani = lambda y, q, cu: np.stack([np.cos(a) * r * q * (1 + cu * np.abs(np.cos(a * 2)) * .4), 0 * a - y, np.sin(a) * r * q * (1 + cu * np.abs(np.sin(a * 2)) * .4)], 1); v, t = C.loft([ani(0, .55, 0), ani(.006, .95, .2), ani(.030, 1.22, 1.0), ani(.050, 1.10, .7), ani(.056, .86, 0), ani(l - .010, .80, 0), ani(l, .58, 0)]); O = [(v, t, mez(HUESO[1] * 1.04, HUESO[0], sm(-.045, -.02, v[:, 1]) * .7), (.34, 0, .22, 0), 34)]
    q = lambda y, w, h: np.array([(-w, -y - h, r * .86), (w, -y - h, r * .86), (w, -y + h, r * .92), (-w, -y + h, r * .92)]); O.append((q(.070, .0055, .0062), np.array([(0, 1, 2), (0, 2, 3)], np.int32), HUESO[2] * .30, (.8, 0, 0, 0), 60)); return O
def manopla(s=1, tonos=NARANJA, tonos2=CRUDO, k=1.0):
    """Una manopla de punto colgada de su cordón (el origen en el puño)."""
    def esc(c): c.cap((0, -.006, 0), (0, -.044, 0), .0250 * k, .0265 * k, k=.006); c.huevo((0, -.082 * k, .002), n3(.0320, .0500, .0190) * k, np.eye(3), k=.016); c.cap((.022 * s * k, -.062 * k, .004), (.046 * s * k, -.082 * k, .010), .0125 * k, .0110 * k, k=.010)
    return [R.masita(esc, 130, tonos[0] * 1.05, MLA, .0042, 7), (lambda z: (z[0], z[2], tonos2[1], MLA, 50))(C.torno([(.0265 * k, -.002), (.0300 * k, -.008), (.0295 * k, -.024), (.0265 * k, -.030)], 8))]
# ---------------------------------------------------------------- lo de Orm y lo de Ulfar
def cascabel(r=.0165, tonos=LATON):
    """Un cascabel de latón: dos medias bolas con su canto, la raya oscura abajo y la argolla."""
    v, _, t = C.torno([(0, r), (r * .78, r * .62), (r * 1.08, 0), (r * .78, -r * .62), (0, -r)], 6); O = [(v, t, mez(tonos[0], tonos[1], np.clip(.5 + .5 * v[:, 1] / r, 0, 1)), MLAT, 46)]; x = r * .80; O.append((np.array([(-x, -r * .66, r * .16), (x, -r * .66, r * .16), (x, -r * .66, -r * .16), (-x, -r * .66, -r * .16)]) + n3(0, -r * .30, 0), np.array([(0, 2, 1), (0, 3, 2), (0, 1, 2), (0, 2, 3)], np.int32), tonos[2] * .5, (.8, .2, 0, 0), 50)); return [(v + n3(0, -r, 0), *q) for v, *q in O]
def arreo(i=0, largo=.46, ancho=.120, col=c3(.215, .235, .285), col2=c3(.560, .510, .430)):
    """El arnés de un perro, doblado para contarlo: una vuelta larga de lona y cuero que cuelga de la mano (el origen), con su travesaño y su cascabel. Cada uno gastado en otro lado."""
    g = np.random.default_rng(40 + i); w = ancho * g.uniform(.85, 1.15); l = largo * g.uniform(.90, 1.08); P = np.array([(0, .004, 0), (w * .34, -.050, .006), (w * .50, -l * .45, .010), (w * .30, -l * .88, .004), (0, -l, 0), (-w * .32, -l * .86, -.006), (-w * .48, -l * .42, -.010), (-w * .30, -.048, -.004)]); P = np.stack([np.interp(np.linspace(0, 8, 12)[:-1], range(9), np.r_[P[:, j], P[0, j]]) for j in range(3)], 1); d = u_(np.cross(np.roll(P, -1, 0) - np.roll(P, 1, 0), [0, 0, 1.0])); v, n, t = C.correa(P, d, n3(0, 0, 1), .0250, .0060); K = np.where((rn(v, 30, 8690 + i, 2) > .15)[:, None], col * (1 + .25 * (i % 3 - 1)), col2); O = [(v, t, K, MLO, 50)]
    y = -l * g.uniform(.45, .62); v, n, t = C.correa(np.array([(-w * .47, y, 0), (0, y - .012, .010), (w * .47, y + .004, 0)]), np.tile([0, 0, 1.0], (3, 1)), n3(0, 1, 0), .0220, .0060, False); O.append((v, t, CUERO_N[1] * .85, MCU, 50)); O += [(v + n3(0, -l - .002, 0), *q) for v, *q in cascabel(.0190)]; return O
def vaso(r=.036, h=.092):
    """Un vaso de hueso: un pedazo de cuerno de morsa, ovalado, con su anillo de plomo y lo oscuro adentro. El origen en la base."""
    v, _, t = C.torno([(0, 0), (r * .78, 0), (r * .84, .008), (r * .96, h * .55), (r * 1.06, h), (r * .95, h), (r * .80, h * .62), (0, h * .58)], 9); k = np.hypot(v[:, 0], v[:, 2]); aden = (v[:, 1] > h * .5) & (k < r * .93); O = [(v * [1.10, 1, .92], t, np.where(aden[:, None], c3(.110, .068, .040), mez(HUESO[1], HUESO[0], np.clip(.35 + .7 * rn(v, 60, 8701, 2), 0, 1))), (.36, 0, .22, 0), 40)]; a = np.linspace(0, 2 * math.pi, 11)[:-1]; v, _, t, _ = C.tubo_malla(np.stack([np.cos(a) * r * 1.02 * 1.10, 0 * a + h * .74, np.sin(a) * r * 1.02 * .92], 1), .0042, 3, abierto=False); O.append((v, t, PLOMO_C, MPL, 50)); return O
# ---------------------------------------------------------------- lo del marinero: una capa que fue una vela
def matafiones(p, nombre, t, filas, n=11, largo=.085, col=SOGA_V, dado=1, u=(.06, .94), **k):
    """Los cabitos con que se recoge una vela: filas enteras, cada uno colgando de su ojal. `filas`: a cuántos metros del ruedo."""
    g = np.random.default_rng(dado); O = []
    for h in filas:
        uu = np.linspace(*u, n) + g.normal(0, .004, n); P, N, uv = en_tela(t, uu, np.full(n, h), .006)
        for i in range(n):
            l = largo * g.uniform(.6, 1.15); X = u_(np.cross(N[i], [0, 1.0, 0])); a = np.linspace(0, 2 * math.pi, 6)[:-1]; A = P[i]; B = A + n3(0, -l * .5, 0) + N[i] * .010 + X * g.normal(0, .010); E = A + n3(0, -l, 0) + N[i] * .004 + X * g.normal(0, .020); v, nn, t_, _ = C.tubo_malla([A + N[i] * .003, B, E], [.0052, .0046, .0062], 3); O.append((v, nn, t_, np.tile(col * g.uniform(.82, 1.12), (len(v), 1)), np.tile(uv[i], (len(v), 1)))); v, nn, t_, _ = C.tubo_malla(A + X * (np.cos(a) * .0095)[:, None] + n3(0, 1, 0) * (np.sin(a) * .0095)[:, None], .0036, 3, abierto=False); O.append((v, nn, t_, np.tile(c3(.330, .300, .260), (len(v), 1)), np.tile(uv[i], (len(v), 1))))
    V, N, T = junta([q[:3] for q in O]); return R.pon_tela(p, nombre, t, (V, N, T, np.clip(np.concatenate([q[3] for q in O]), 0, 1), np.tile([.86, 0, .05, 0.0], (len(V), 1)), np.concatenate([q[4] for q in O])), 9999, **{'piso': .55, 'liviana': .45, **k})
def relinga(p, nombre, t, L, r=.0095, col=SOGA_V, **k):
    """El cabo cosido al borde de la vela: `L` = [(u, metros del ruedo)]."""
    P, N, uv = en_tela(t, [q[0] for q in L], [q[1] for q in L], r * .6); v, n, T, _ = C.tubo_malla(P, r, 4); j = cKDTree(P).query(v)[1]; to = .5 + .5 * np.sin(np.linspace(0, len(P) * 9.0, len(P)))[j]; return R.pon_tela(p, nombre, t, (v, u_(n), T, mez(col * .74, col * 1.16, np.clip(to + .3 * rn(v, 90, 8711, 1), 0, 1)), np.tile([.88, 0, .05, 0.0], (len(v), 1)), uv[j]), 9999, **{'piso': .5, 'liviana': .5, **k})
def trazo(p, nombre, t, L, ancho=.024, alza=.0042, M=MLO, dado=1, doblez=(.118, .138), falta=.13, **k):
    """Pintura vieja sobre un paño que se mueve: `L` = [(puntos (u, h), color, cuánto más ancho en el medio)]. Son escamas, no una raya: cuarteadas, desteñidas para el color de la lona, y saltadas del todo por donde la vela estuvo doblada (`doblez`: cada cuántos metros, a lo ancho y a lo alto)."""
    g = np.random.default_rng(dado); O = []; an = np.linalg.norm(np.diff(t.V.reshape(*t.n, 3)[:, t.n[1] // 2], axis=0), axis=1).sum()
    for q, col, gordo in L:
        q = np.array(q, float); P, N, uv = en_tela(t, q[:, 0], q[:, 1], alza); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(3, int(s[-1] / .0135)); I = lambda A, x: np.stack([np.interp(x, s, A[:, j]) for j in range(A.shape[1])], 1); d = u_(np.gradient(P, axis=0)); X = np.cross(N, d); m = max(2, int(round(ancho * gordo / .0125)))
        for i in range(n):
            a = (i + g.uniform(.0, .22)) / n * s[-1]; b = (i + 1 - g.uniform(.0, .22)) / n * s[-1]; w = ancho * (1 + (gordo - 1) * math.sin(math.pi * (i + .5) / n)) * (1 + .22 * math.sin(i * 2.3 + dado))
            for j in range(m):
                v0, v1 = (j + g.uniform(.02, .20)) / m - .5, (j + 1 - g.uniform(.02, .20)) / m - .5; x = np.array([a, a, b, b]) + g.normal(0, .0011, 4); y = np.array([v0, v1, v1, v0]) * w + g.normal(0, .0011, 4); c = I(P, x) + I(X, x) * y[:, None]; ce = c.mean(0); qu = I(uv, x).mean(0); du, dh = (qu[0] * an) % doblez[0], (ce[1] + .3 * doblez[1]) % doblez[1]; cerca = min(du, doblez[0] - du, dh, doblez[1] - dh); no = rn(ce[None], 9, 8722 + dado, 3)[0] * .5 + .5
                if g.random() < falta * (.45 + 1.1 * no) + .95 * sm(.0125, .0045, cerca) + .30 * (j in (0, m - 1)): continue
                de = np.clip(.0 + .36 * no + .34 * sm(.040, .010, cerca) + g.uniform(-.10, .10), .02, .80); K = mez(np.asarray(col, float), VELA[0] * [1.02, 1.03, 1.05], np.full(4, de)); O.append((c, I(N, x), np.array([(0, 1, 2), (0, 2, 3)], np.int32), K, I(uv, x)))
    V, N, T = junta([q[:3] for q in O]); return R.pon_tela(p, nombre, t, (V, N, derecho(V, N, T), np.clip(np.concatenate([q[3] for q in O]), 0, 1), np.tile(np.asarray(M, float), (len(V), 1)), np.concatenate([q[4] for q in O])), 9999, **{'piso': .44, 'liviana': .8, **k})
DOG_ = (c3(.255, .225, .200), c3(.520, .470, .410), c3(.800, .750, .680))
def capucha_perros(p, q, tonos=ANIL, s0=4640):
    """La capucha de Orm, puesta: la lana de su anorak, y alrededor de la cara un ruedo de pelo largo, hecho con lo que sueltan sus siete perros (el que guía, negro; los hermanos, pardos; el viejo, casi blanco). Es lo que se ve de él desde lejos. La cara queda al fondo, a reparo, como la de quien está acostumbrado a esperar afuera."""
    import norte_pelo as NP
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); z0 = lambda y: np.interp(y, [-.160, -.110, -.050, .040, .110, .160], [.026, .044, .044, .036, .028, .018])
    def esc(c, h, Rh, ke): c.huevo(h((0, .034, -.034)), n3(.1120, .1180, .1250) * ke, Rh, k=.03); c.huevo(h((0, -.066, -.036)), n3(.1120, .0960, .1080) * ke, Rh, k=.05); c.huevo(h((0, .010, -.128)), n3(.062, .088, .046) * ke, Rh, k=.05)
    def pli(K, V, N, tg, n1, cv): u = loc(V); return mez(K, np.asarray(tonos[2], float), .55 * sm(.15, .85, np.sin(u[:, 1] * 70 + 2.6 * n1 + 9 * u[:, 2])) * sm(.02, -.06, u[:, 2]))
    pe = lambda V: (lambda a: p.tabla(len(V), Head=1.0) * a[:, None] + p.tabla(len(V), neck_01=.45, spine_03=.55) * (1 - a)[:, None])(sm(-.120, -.040, loc(V)[:, 1]))
    V, W, c = en_cabeza(p, 'gorro', esc, tonos, s0, 520, corta=lambda u, tg: np.minimum(z0(u[:, 1]) - u[:, 2], u[:, 1] + .150), pinta=pli, M=MLA, ceniza=0, piso=.40, fina=1.6); z = p.L[-1]; z.I, z.W = C.mejores(pe(z.V), np.arange(p.nb)); cp = campo_de(c)
    P_ = z.V - z.N * .0060 * ke; p.mete('forro', P_, -z.N, z.T[:, ::-1], np.tile(DOG_[0] * .46, (len(P_), 1)), (.97, 0, .10, 0), pe(P_), 170, 1, piso=.04, liviana=.5); p.L[-1].luego = lambda m: [setattr(m, k, getattr(m, k)[:6] + (getattr(m, k)[6] * .10,) + getattr(m, k)[7:]) for k in ('j', 'jf') if getattr(m, k, None) is not None]      # (por dentro, piel: oscuro, que no agarre el filo frío de atrás)
    a = np.linspace(0, 2 * math.pi, 57)[:-1]; en = lambda r: np.array([hh((math.sin(t) * x, -.006 + math.cos(t) * x * 1.12, float(z0(-.006 + math.cos(t) * x * 1.12)) + .002)) for t, x in zip(a, r)]); lo, hi = np.full(len(a), .030), np.full(len(a), .190)
    for _ in range(18): me = (lo + hi) / 2; de = cp(en(me))[0] < 0; lo, hi = np.where(de, me, lo), np.where(de, hi, me)
    X = en((lo + hi) / 2); Pm = q['ma'](X); R_ = u_(np.stack([np.sin(a), np.cos(a), 0 * a], 1)); F = np.tile([0, 0, 1.0], (len(a), 1)); DOG = DOG_; v, _, t_, _ = C.tubo_malla([x for x in PE_al(q, Pm + R_ * 3.0 - F * 4.0)][::2], .0150, 5, abierto=False); n_ = rn(v, 60, 8790, 2); p.mete('ruedo_alma', v, u_(v - X[cKDTree(X).query(v)[1]] + 1e-6), t_, mez(DOG[0], DOG[1], np.clip(.25 + .5 * n_, 0, 1)), NP.M0, pe(v), 9999, NP.PELO, 0, piso=.55, liviana=.5, zona=31); ce_ = X.mean(0); fr_ = Rh @ n3(0, 0, 1); pl_ = lambda Y: (Y - ce_) - ((Y - ce_) @ fr_)[:, None] * fr_; tX = cKDTree(X)
    p.L[-1].luego = lambda m: [setattr(m, k, getattr(m, k)[:6] + (getattr(m, k)[6] * np.clip(.05 + .95 * sm(-.004 * ke, .010 * ke, np.linalg.norm(pl_(getattr(m, k)[0]), axis=1) - np.linalg.norm(pl_(X[tX.query(getattr(m, k)[0])[1]]), axis=1)), 0, 1),) + getattr(m, k)[7:]) for k in ('j', 'jf') if getattr(m, k, None) is not None]      # (el lado de adentro no agarra el filo frío: salía un aro celeste alrededor de la cara)
    NP.fleco_piel(p, q, 'ruedo', Pm, F, R_, lambda P: 40 + 9 * np.sin(P[:, 0] * .11 + 1.0) + np.interp(P[:, 1], [-120, 60, 130], [-6, 0, 8]), 7.4, DOG, pe, capas=3, paso=4.7, dado=12, canas=.30, abre=(.10, 1.45), poca=.26); return cp
def PE_al(q, P): import gente_pelo as PE; return PE.al_mundo(q, P)
def rebozo(p, cols, s0=4660):
    """Todo lo que encontró para la cabeza: trapos de cada color dados vuelta uno encima del otro, y uno más por debajo del mentón."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); n = len(cols)
    def esc(c, h, Rh, ke):
        c.huevo(h((0, .048, -.022)), n3(.0900, .0840, .1000) * ke, Rh, k=.02)
        for i in range(n - 1): y, r, la = -.002 + .0215 * i, .0960 - .0042 * i - .0022 * i * i, .012 * (1 if i % 2 else -1); c.tubo([h((math.sin(a) * r, LI(-.018 + math.cos(a) * .102) * (1 - .12 * i) + y + la * math.sin(a), -.020 + math.cos(a) * (r + .0095))) for a in np.linspace(0, 2 * math.pi, 25)], (.0150 - .0008 * i) * ke, k=.005, tag=11 + i)
        c.tubo([h(q) for q in ((.070, .070, -.030), (.092, .018, -.026), (.094, -.040, -.016), (.070, -.092, .010), (.030, -.122, .034), (0, -.128, .040), (-.030, -.122, .034), (-.070, -.092, .010), (-.094, -.040, -.016), (-.092, .018, -.026), (-.070, .070, -.030))], .0165 * ke, k=.006, tag=10 + n); c.tubo([h(q) for q in ((.088, .0, -.050), (.088, -.062, -.046), (.060, -.100, -.040), (0, -.108, -.052), (-.060, -.100, -.040), (-.088, -.062, -.046), (-.088, .0, -.050))], .0240 * ke, k=.012, tag=10 + n)
    def pin(K, V, N, tg, n1, cv): C_ = np.array([np.asarray(cols[0][0])] + [q[0] for q in cols]); D = np.array([np.asarray(cols[0][1])] + [q[1] for q in cols]); H_ = np.array([np.asarray(cols[0][2])] + [q[2] for q in cols]); i = np.clip(np.round(tg).astype(int) - 10, 0, n); K = mez(C_[i], D[i], np.clip(.35 + .6 * n1 + .3 * N[:, 1], 0, 1)); return mez(K, H_[i], .8 * sm(.48, .24, cv))
    V, W, c = en_cabeza(p, 'gorro', esc, cols[0], s0, 740, corta=lambda q, tg: np.where(tg >= 10, .01, q[:, 1] - LI(q[:, 2])), pinta=pin, M=MLA, ceniza=0, piso=.5, fina=1.5, h=.0038); return campo_de(c)
def provisional(p, solo=None):
    """Parado y respirando, para mirar la silueta antes de darle su oficio."""
    def manos(m, n):
        A2.vive(m, dado=3, cada=5.0)
        for l, s in (('l', 1), ('r', -1)): M.cuelga_brazo(m, l, 3.0, 0.0 if s > 0 else math.pi)
    return M.comunes(p, manos, dict(aire=1.0), ['quieto', 'caminar'], CU(p))
def punta_cinto(p, at, d, largo=.34, ancho=.060, tonos=CUERO_N, M_=MCU, clave='punta'):
    """Lo que le sobra a un cinto ajeno: la punta larga que cuelga y se mece, con sus agujeros de más."""
    P = np.array([(0, .006, 0), (.006, -largo * .30, .012), (.010, -largo * .65, .010), (.004, -largo * .94, .004), (.004, -largo, .003)]); v, n, t = C.correa(curva(P, 9), np.tile([0, 0, 1.0], (9, 1)), n3(1, 0, 0), ancho, .0085, False); O = [(v, t, mez(tonos[0] * 1.08, tonos[1] * 1.05, np.clip(.45 + .8 * rn(v, 30, 8781, 2), 0, 1)), M_, 40)]
    for y in np.linspace(-.05, -largo * .86, 6): a = np.linspace(0, 2 * math.pi, 6)[:-1]; c = n3(np.interp(-y, [0, largo], [0, .006]), y, .0185); O.append((np.concatenate([c[None], c + np.stack([np.cos(a) * .0052, np.sin(a) * .0052, 0 * a], 1)]), np.array([(0, 1 + i, 1 + (i + 1) % 5) for i in range(5)], np.int32), tonos[2] * .55, (.8, 0, 0, 0), 60))
    return R.colgado(p, clave, at, d, O, cae_=.006, sale=.012, padre='pelvis', piso=.46, liviana=.8, plomada=True, muelle=dict(rigidez=58, peso=1.9, viento=.10, freno=.42))
