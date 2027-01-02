"""El guardarropa de los que trabajan en el Fortín de Vel (2 ene 2027): Halla, Una, Ketil y Asa (halla.py, una.py, ketil.py, asa.py). Va encima de norte.py y no le cambia nada.

    guarda_en(p, nombre, rejilla, campo, W, ...)   una guarda tejida que sigue cualquier superficie (un canesú redondo, la vincha, la vuelta de un gorro, una pañoleta)
    canesu(p, ...)                                 el jersey del norte: guardas en ronda del cuello a los hombros
    franjas(p, nombre, t, B, ...)                  una manta a franjas puesta encima de un paño que se mueve: cada franja es su tira (pintadas se corren al bajar los triángulos)
    panuelo(p, ...) y gorro_largo(p, ...)          lo de ella y lo de él, del mismo ovillo
    rodilleras, carambanos, medio_peine, escarcha  lo de Halla
    dedos_tenidos                                  lo de Asa: cada dedo de otro color hasta el nudillo
    y las herramientas: sierra, tenazas, raspador, vuelta (de tripa), plato, peine, huso, ovillo"""
from norte import *
from scipy.ndimage import map_coordinates
# ---------------------------------------------------------------- los colores que faltaban. El amarillo del liquen del lobo es un tinte de allá: no se parece a una piel con ninguna luz. El verde azul es el ovillo de Una
LOBO = (c3(.440, .335, .110), c3(.610, .485, .205), c3(.182, .124, .038)); MAR = (c3(.105, .300, .315), c3(.240, .470, .475), c3(.036, .118, .128)); BREZO = (c3(.285, .272, .368), c3(.435, .420, .520), c3(.114, .106, .156)); LONA = (c3(.560, .570, .545), c3(.735, .745, .715), c3(.290, .295, .285)); TEJO = (c3(.560, .300, .130), c3(.735, .460, .245), c3(.245, .120, .050))
GRIS_C = (c3(.560, .575, .580), c3(.740, .750, .750), c3(.290, .300, .308)); NOCHE_N = (c3(.130, .150, .200), c3(.240, .270, .335), c3(.048, .056, .080)); TRIGO = (c3(.640, .445, .215), c3(.960, .815, .545), c3(.190, .104, .042)); ACERO = c3(.520, .555, .610); ACERO_C = c3(.860, .900, .945); SANGRE_V = c3(.235, .105, .085)
MLO, MHI, MPLU = (.84, 0, .05, 0), (.14, .02, .30, .02), (.20, .72, 0, .05)                                                      # materia: lona (sin punto), hielo
TRIPA = (c3(.790, .600, .540), c3(.930, .860, .800), c3(.560, .345, .300)); MTR = (.16, 0, .42, 0)      # la tripa húmeda, que deja pasar la luz
class SoloCerca(G.Pieza):
    """Lo que solo existe en el nivel de cerca (la charla, la película): de lejos no pesa nada."""
    def de_cerca(s): x = G.Pieza.__new__(G.Pieza); x.__dict__.update({k: v for k, v in s.__dict__.items() if k != 'j'}); x.cuaja(); return x.j
def solo_cerca(m): m.__class__ = SoloCerca; m.nivel = 2; return m
# ---------------------------------------------------------------- guardas sobre cualquier superficie
def guarda_en(p, nombre, X, campo_, W, fondo=CRUDO[1], tinta=MAR[0], motivo='rombo', n=8, filos=None, off=.0060, cerrada=False, dado=1, liviana=.5, alza=.0, parte=0, pegada=True, **k):
    """`X`: una rejilla (a lo largo, a lo ancho de abajo hacia arriba, 3) de puntos aproximados: se pegan solos a la superficie del campo."""
    nu, nv = X.shape[:2]; P = X.reshape(-1, 3); P = pega(P, campo_, off, 18) if pegada else P; N = u_(campo_(P)[1]); G_, Gn = P.reshape(nu, nv, 3), N.reshape(nu, nv, 3); modo = 'grid-wrap' if cerrada else 'nearest'; largo = np.linalg.norm(np.diff(G_[:, nv // 2], axis=0), axis=1).sum() * (nu / (nu - 1) if cerrada else 1); alto = np.linalg.norm(np.diff(G_, axis=1), axis=2).sum(1).mean()
    def lugar(x, y, s):
        a = np.stack([np.asarray(x) * (nu if cerrada else nu - 1), np.clip(np.asarray(y) / alto, 0, 1) * (nv - 1)]); L = lambda Q: np.stack([map_coordinates(Q[..., j], a, order=1, mode=modo) for j in range(3)], 1); N_ = u_(L(Gn)); return L(G_) + N_ * s, N_, np.zeros((len(np.atleast_1d(x)), 1))
    return teje(p, nombre, lugar, largo, alto, fondo, tinta, motivo, n, None, FILOS(tinta, fondo)[:2] if filos is None else filos, alza, lambda V, N, T, K, _, **q: p.mete(nombre, V, N, T, K, (.92, 0, .10, 0), W(V) if callable(W) else W, 9999, parte, **{'piso': .50, 'liviana': liviana, **q}), dado, **k)
def canesu(p, nombre, campo_, W, aros, dado=1, r=((.092, .088), (.212, .134)), liviana=.55, z=-.026):
    """El jersey del norte: `aros` = [(t0, t1, fondo, tinta, motivo, cuántos)], t de 0 (el cuello) a 1 (la punta del hombro)."""
    for i, (t0, t1, fo, ti, mo, n) in enumerate(aros):
        th = np.linspace(0, 2 * math.pi, 73)[:-1]; X = np.array([[p.w('spine_03', (math.sin(a) * (r[0][0] + t * (r[1][0] - r[0][0])), 1.498 - t * (.030 + .098 * math.cos(a) ** 2), z + math.cos(a) * (r[0][1] + t * (r[1][1] - r[0][1])))) for t in np.linspace(t1, t0, 5)] for a in th]); guarda_en(p, f'{nombre}_{i}', X, campo_, W, fo, ti, mo, n, (((0, .09, ti),) if mo != 'punto' else ()), cerrada=True, dado=dado + i, liviana=liviana)
def ochos(p, nombre, camino_, campo_, W, tonos, r=.0135, vueltas=5.0, off=.004, cabos=3, n=44, liviana=.35, nivel=0):
    """La trenza tejida en relieve (el ocho del jersey): `camino_` es por dónde baja, en el mundo; se pega sola a la prenda."""
    P = pega(curva(np.asarray(camino_, float), n), campo_, off, 18); N = u_(campo_(P)[1]); d = u_(np.gradient(P, axis=0)); X = u_(np.cross(d, N)); s_ = np.linspace(0, 1, n); O = []
    for c in range(cabos): a = s_ * vueltas * 2 * math.pi + c * 2 * math.pi / cabos; v, n_, t, _ = C.tubo_malla(P + X * (np.sin(a) * r * .95)[:, None] + N * (np.cos(a * 2) * r * .28)[:, None], r * .62, 3 if nivel == 0 else 4); O.append((v, t, mez(np.asarray(tonos[0], float), np.asarray(tonos[1], float), np.clip(.40 + .35 * np.cos(np.repeat(a, len(v) // n)[:len(v)] * 2) if len(v) % n == 0 else np.full(len(v), .5), 0, 1)), MLA, 135))
    V, N_, T, K, M_ = C.junta_piezas(O); z_ = p.mete(nombre, V, N_, T, K, M_, W(V), 9999, 0, piso=.42, liviana=liviana); return z_ if nivel == 0 else solo_cerca(z_)
def franjas(p, nombre, t, B, top, ruedo, u0=0.0, u1=1.0, nu=28, alza=(.008, .022), fleco=0.0, dado=1, liviana=.5, M=MLA, revuelve=.10, paso=.075, piso=.44, motivos=(), cierra=None, **k):
    """Una manta a franjas encima de un paño `t`. `B`: [(color, ancho en metros)] del ruedo para arriba, que se repiten. `top`: a cuántos metros del ruedo de `t` empieza; `ruedo(u)`: hasta dónde baja (un número o una función). `motivos`: [(franja, motivo, tinta, cuántos)]: la franja que lleva dibujo."""
    u = np.linspace(u0, u1, nu + 1); bj = np.broadcast_to(np.asarray(ruedo(u) if callable(ruedo) else ruedo, float), u.shape); tp = np.broadcast_to(np.asarray(top(u) if callable(top) else top, float), u.shape); alto = (tp - bj).max(); O = []; s = 0.0; i = 0; salta = lambda h, a_=tp, b_=bj: alza[0] + (alza[1] - alza[0]) * np.clip((a_ - h) / np.maximum(a_ - b_, 1e-3), 0, 1); mo = {a: z for a, *z in motivos}
    while s < alto - 1e-4:
        col, w = B[i % len(B)]; a, b = s, min(alto, s + w); m = max(1, int(round((b - a) / paso)))
        for j in range(m):
            y0, y1 = a + (b - a) * j / m, a + (b - a) * (j + 1) / m; h0, h1 = np.minimum(bj + y0, tp), np.minimum(bj + y1, tp); ok = h1 - h0 > 1e-4
            if not ok.any(): continue
            P0, N0, q0 = en_tela(t, u, h0); P1, N1, q1 = en_tela(t, u, h1); V = np.concatenate([P0 + N0 * salta(h0)[:, None], P1 + N1 * salta(h1)[:, None]]); N = np.concatenate([N0, N1]); c = nu + 1; T = np.array([z for z_ in range(nu) if ok[z_] or ok[z_ + 1] for z in ((z_, z_ + 1, c + z_ + 1), (z_, c + z_ + 1, c + z_))], np.int32); O.append((V, N, derecho(V, N, T), np.asarray(col, float) * (1 + revuelve * rn(V, 30, 8100 + dado + i, 2) - .10 * (rn(V * n3(1, .3, 1), 60, 8200 + dado, 1) > .35))[:, None], np.concatenate([q0, q1])))
        if i in mo:
            q, ti, n = mo[i]; g = np.random.default_rng(dado * 31 + i)
            for j in range(n):
                for Q, T in _mot(q, (u1 - u0) * 2.0 / max(1, n) / max(.02, w)): Q = np.array(Q); uu = u0 + (u1 - u0) * (j + .5 + np.clip(Q[:, 0], -.49, .49)) / n; hh = np.interp(uu, u, bj) + a + (b - a) * (.10 + .80 * Q[:, 1]); P, N, uv = en_tela(t, uu, hh); O.append((P + N * (salta(hh, np.interp(uu, u, tp), np.interp(uu, u, bj)) + .0025)[:, None], N, derecho(P, N, np.array(T, np.int32)), np.tile(np.asarray(ti, float) * g.uniform(.88, 1.1), (len(P), 1)), uv))
        s = b; i += 1
    if fleco:
        g = np.random.default_rng(dado + 7); n = int((u1 - u0) * 2 * nu); uu = u0 + (u1 - u0) * (np.arange(n) + .5) / n; P, N, uv = en_tela(t, uu, np.interp(uu, u, bj) + .004); P = P + N * alza[1]; X = u_(np.cross(N, [0, 1.0, 0])); l = (fleco * g.uniform(.7, 1.2, n))[:, None]; c_ = np.array([B[int(z) % len(B)][0] for z in g.integers(0, 3, n)], float); V = np.stack([P - X * .0052, P + X * .0052, P - n3(0, 1, 0) * l + X * g.normal(0, .006, n)[:, None] + N * g.normal(0, .004, n)[:, None]], 1).reshape(-1, 3); Nn = np.repeat(N, 3, 0); O.append((V, Nn, derecho(V, Nn, np.arange(3 * n).reshape(-1, 3).astype(np.int32)), np.repeat(c_, 3, 0) * 1.05, np.repeat(uv, 3, 0)))
    V, N, T = junta([q[:3] for q in O]); K = np.clip(np.concatenate([q[3] for q in O]), 0, 1); return R.pon_tela(p, nombre, t, (V, u_(N), T, K, np.tile(np.asarray(M, float), (len(V), 1)), np.concatenate([q[4] for q in O])), 9999, **{'piso': piso, 'liviana': liviana, **k})
import norte as _no
_mot = _no._motivo
def saca(p, *nombres): p.L = [m for m in p.L if m.nombre not in nombres]                               # lo que solo sirvió de horma
# ---------------------------------------------------------------- en la cabeza
def _vuelta(p, r, y, z=-.020, abre=(0, 360), nu=64, nv=4, alto=.030, sube=.0, cae_=.0, ladea=.0):
    """Una rejilla alrededor de la cabeza (lugares de la cara, en metros). `sube`: cuánto más alta adelante que atrás."""
    hh = CA.marco(p.c, p.kc)[0]; a = np.radians(np.linspace(*abre, nu + 1)); a = a[:-1] if abre[1] - abre[0] >= 360 else a; return np.array([[hh((math.sin(t) * (r[0] - cae_ * v), y + sube * math.cos(t) + ladea * math.sin(t) + v * alto, z + math.cos(t) * (r[1] - cae_ * v))) for v in np.linspace(0, 1, nv)] for t in a])
def gorro_largo(p, tonos, tonos2, cola=((.0, .116, -.030, .0600), (.040, .149, -.050, .0455), (.096, .133, -.062, .0345), (.126, .074, -.060, .0265), (.135, .004, -.048, .0205), (.133, -.066, -.034, .0145)), s0=4500, motivo='rombo', n=11, e_cola=1.0, liso=False, borla=None, alto=.036, ladea=.0, franja=None, tb=None):
    """El gorro de punto largo de los que salen al hielo: la vuelta con su guarda, y la punta que se le cae para un lado y pesa."""
    def esc(c, h, Rh, ke): c.huevo(h((0, .046, -.020)), n3(.0905, .0850, .1010) * ke, Rh, k=.02); c.cap(h((0, .088, -.026)), h(cola[0][:3]), .074 * ke, cola[0][3] * ke, k=.03); c.cap(h(cola[0][:3]), h(cola[1][:3]), cola[0][3] * ke, cola[1][3] * ke, k=.03); [c.tubo([h((math.sin(a) * .0905, y + .006 * math.cos(a) + ladea * math.sin(a), -.018 + math.cos(a) * .1020)) for a in np.linspace(0, 2 * math.pi, 27)], .0110 * ke, k=.010, tag=3) for y in (.032, .047, .062)]; liso and (c.huevo(h((cola[1][0] * .62, .090, -.088)), n3(.066, .050, .050) * ke, Rh, k=.022), c.huevo(h((cola[1][0] * .25, .139, -.046)), n3(.082, .0150, .0135) * ke, Rh, k=.012, op=QUITA, tag=4))      # (la copa se vence para atrás y para el costado, con su pliegue: entera y redonda, desde arriba era un yelmo)
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); c1 = loc(hh(cola[1][:3])[None])[0]
    def rayas(K, V, N, tg, n1, cv): q = loc(V); return mez(K * (.82 + .30 * (.5 + .5 * rn(V, 24, s0 + 7, 2)))[:, None], np.asarray(tonos[2], float), .42 * sm(.25, .9, np.sin(np.arctan2(q[:, 0], q[:, 2] + .02) * 21 + 1.4 * n1)) * sm(.02, .05, q[:, 1]) + .5 * (tg == 4)) if liso else np.where((np.sin((q[:, 1] - .070) * 205) > .45)[:, None] & (q[:, 1] > .076)[:, None], np.asarray(tonos2[0]) * (1 + .1 * n1)[:, None], K)
    V, W, c = en_cabeza(p, 'gorro', esc, tonos, s0, 430, corta=lambda q, tg: np.where(tg == 3, .01, np.minimum(q[:, 1] - .030 - ladea * q[:, 0] / .09, .030 - (q - c1) @ u_(n3(.72 * (-1 if cola[1][0] < 0 else 1), -.30, -.1)))), pinta=rayas, M=MLA, ceniza=0, piso=.5, fina=1.6); cp = campo_de(c); guarda_en(p, 'vuelta_gorro', _vuelta(p, (.094, .106), .030, -.018, alto=alto, sube=.006, ladea=ladea), cp, p_cabeza(p), *(franja or (tonos2[1], tonos[0])), motivo, n, cerrada=True, off=.0035 if not liso else .0110, parte=1)
    L = np.array([hh(q[:3]) for q in cola]); r = np.array([q[3] for q in cola]) * ke; m = 15; Q = curva(L, m); rr = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(r)), r); V, N, T, _ = C.tubo_malla(Q[3:], rr[3:] * 1.02, 9); N = u_(N); u = np.clip(camino(V, Q)[0] / (m - 1), 0, 1); K = mez(np.asarray(tonos[0]), np.asarray(tonos[1]), np.clip(.35 + .7 * rn(V, 30, 8301, 2), 0, 1)); ry = (np.sin(u * 46) > .25) & (not liso); K = np.where(ry[:, None], np.asarray(tonos2[0]) * (1 + .12 * rn(V, 34, 8302, 2))[:, None], K); K = mez(K, np.asarray(tonos[2]), .5 * sm(.2, -.8, N[:, 1])); iv = [int(round(x)) for x in np.linspace(4, m - 1, 4)]; H = p.esq.cadena('tela_gorro', 'Head', Q[iv]); g = np.clip((u * (m - 1) - 4) / (m - 5) * 3 - .5, 0, 2); w = sm(3.2 / (m - 1), 6.0 / (m - 1), u); W = p.tabla(len(V), Head=1 - w)
    for i, hb in enumerate(H): W[:, hb] = np.clip(1 - np.abs(g - i), 0, 1) * w
    p.mete('cola_gorro', V, N, T, K, MLA, W, 9999, 1, piso=.48, liviana=.5); anota(p, 'tela_gorro', dict(rigidez=26, peso=1.35, viento=.20, freno=.42), n=3, dureza=.22, freno=2.1, radio=.030, punta=.075)
    tb = tb or tonos2
    if borla:                                                                                          # (una bola de lana cruda del tamaño de una manzana: lo que se bambolea cuando camina)
        g_ = np.random.default_rng(15); d = u_(Q[-1] - Q[-3]); ce = Q[-1] + d * borla * .55; n_ = u_(g_.normal(0, 1, (64, 3))); v, _, t_ = C.torno([(0, -borla * .78), (borla * .56, -borla * .54), (borla * .80, 0), (borla * .56, borla * .54), (0, borla * .78)], 8); X = p.tabla(len(v)); X[:, H[-1]] = 1; p.mete('borla_gorro', v + ce, C.normales_de(v, t_) if hasattr(C, 'normales_de') else u_(v), G.derecho(v, u_(v), t_), np.tile(np.asarray(tb[0]) * .86, (len(v), 1)), (.95, 0, .12, 0), X, 9999, 1, piso=.6, liviana=1.0)
        V, N, T, K, _ = hebras(ce + n_ * borla * .52, n_, borla * .62, borla * .36, (tb[0], tb[1], tb[2]), 3, .40, 9, .30); X = p.tabla(len(V)); X[:, H[-1]] = 1; p.mete('borla_pelo', V, N, T, K, (.9, 0, .12, 0), X, 9999, 1, piso=.6, liviana=.4); return cp
    P = np.repeat(Q[-1][None], 9, 0) + np.random.default_rng(5).normal(0, .004, (9, 3)); d = u_(Q[-1] - Q[-3]); Nn = u_(np.random.default_rng(6).normal(0, 1, (9, 3)) * .7 + d); V, N, T, K, _ = hebras(P, Nn, .060, .0125, (tonos2[0], tonos2[1], tonos2[2]), 3, .55, 9, .30); X = p.tabla(len(V)); X[:, H[-1]] = 1; p.mete('borla_gorro', V, N, T, K, (.9, 0, .15, 0), X, 9999, 1, piso=.55, liviana=.4); return cp
def p_cabeza(p): return lambda V: p.tabla(len(V), Head=1.0)
def cuello_ancho(p, rs, tonos, nombre='bufanda', s0=66, z=-.030, meta=230):
    """Una bufanda de punto grueso, en vueltas: lo que separa la cara del abrigo."""
    def esc(c): [c.tubo([c.w('neck_01', (math.sin(a) * r, y - .014 * math.cos(a) + .005 * math.sin(a * 2 + i), z + .24 * (y - 1.50) + math.cos(a) * r * 1.06)) for a in np.linspace(0, 2 * math.pi, 19)], g * c.e, k=.008, tag=3) for i, (y, r, g) in enumerate(rs)]
    return p.prenda(nombre, esc, tonos, s0, h=.0046, meta=meta, pesos=lambda V: p.tabla(len(V), neck_01=.55, spine_03=.45), parte=1, ceniza=0, M=MLA, piso=.5, fina=1.5)
def panuelo(p, tonos, tonos2, s0=4550, motivo='punto', n=17, alza=0.0):
    """El pañuelo atado atrás: ceñido en la frente, tirante hacia el nudo de la nuca, con sus dos puntas y el pico que le tapa el cuello."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); li = lambda z: np.interp(z, [-.115, -.070, -.030, .006, .040, .074], [-.074, -.050, -.022, .012, .046 + .6 * alza, .0655 + alza]); ori = [hh((math.sin(a) * .0845, li(-.012 + math.cos(a) * .096) + .004, -.012 + math.cos(a) * .0965)) for a in np.linspace(-2.15, 2.15, 25)]
    def esc(c, h, Rh, ke): c.huevo(h((0, .034, -.020)), n3(.0885, .0915, .0985) * ke, Rh, k=.02); c.huevo(h((0, -.030, -.080)), n3(.046, .034, .034) * ke, Rh, k=.03); c.tubo(ori, .0088 * ke, k=.008, tag=3); [c.huevo(h((.014 * s, -.056, -.116)), n3(.019, .013, .014) * ke, Rh, k=.006, tag=5) for s in (1, -1)]
    def pli(K, V, N, tg, n1, cv): q = loc(V); d = q - n3(0, -.055, -.112); a = np.arctan2(d[:, 0], d[:, 1] + .4 * d[:, 2]); return mez(K, np.asarray(tonos[2], float), .42 * sm(.35, .95, np.sin(a * 17 + 2 * n1)) * sm(.020, -.050, q[:, 2]))
    V, W, c = en_cabeza(p, 'panuelo', esc, tonos, s0, 470, corta=lambda q, tg: np.where((tg == 3) | (tg == 5), .01, q[:, 1] - li(q[:, 2])), pinta=pli, M=MLO, ceniza=0, piso=.5, fina=1.7); cp = campo_de(c); a = np.linspace(-1.95, 1.95, 40); G_ = np.array([[hh((math.sin(t) * (.0885 - .006 * v), li(-.012 + math.cos(t) * .096) + .012 + .019 * v, -.012 + math.cos(t) * (.0985 - .008 * v))) for v in np.linspace(0, 1, 4)] for t in a]); guarda_en(p, 'guarda_panuelo', G_, cp, p_cabeza(p), tonos2[1], tonos[0], motivo, n, ((0, .12, tonos[0]), (.88, 1, tonos[0])), off=.0028, parte=1, dado=3)
    fr = lambda x, y, z, o: hh((x, y, z)); [punta(p, f'pan_{"ab"[i]}', [hh((.008 * s, -.058, -.122)), hh((.040 * s, -.082, -.140)), hh((.052 * s, -.120, -.146)), hh((.050 * s, -.158, -.142))], .050, tonos, meta=90, nudos=2, n=9, nu=5, dado=3 + i, hondo_=.006, M_=MLO, franjas=[(.020, .0045, tonos2[1])], rot=.006, clip=dict(dureza=.34)) for i, s in enumerate((1, -1))]; punta(p, 'pico', [hh((0, -.050, -.108)), hh((0, -.088, -.124)), hh((0, -.128, -.132)), hh((0, -.160, -.134))], .112, tonos, meta=120, nudos=1, n=8, nu=7, dado=7, hondo_=.004, M_=MLO, talle_=(1.0, .78, .42, .10), rot=.004, clip=dict(dureza=.5)); return cp
# ---------------------------------------------------------------- lo de Halla
def antebrazo(p, g=1.0):
    """Un brazo que rema: el antebrazo ancho arriba, el músculo en cuerdas, la muñeca gorda."""
    def f_(c, s): m, e = c.m, p.e * g; A = c.giro_m('lowerarm', s); c.cap(m('upperarm', (0, .55, 0), s), m('upperarm', (0, 1, 0), s), .049 * e, .043 * e, k=.03); c.huevo(m('lowerarm', (0, -.01, -.010), s), n3(.036, .036, .032) * e, A, k=.012); c.huevo(m('lowerarm', (.016, .22, .012), s), n3(.035, .104, .042) * e, A, k=.016); c.huevo(m('lowerarm', (-.014, .28, -.008), s), n3(.033, .104, .038) * e, A, k=.016); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, 1, 0), s), .039 * e, .0295 * e, k=.024)
    return f_
def rodilleras(p, g=1.0, s0=86, tonos=FOCA, correa=CUERO_N, meta=230):
    """Dos almohadas de foca atadas con dos correas: las de quien vive hincada en el hielo."""
    e = p.e; z_ = lambda c, s: c.giro_m('calf', s)
    def esc(c):
        for s in (1, -1): c.huevo(c.m('calf', (.0, .035, .020), s), n3(.0760, .1020, .0620) * e * g, z_(c, s), k=.02, tag=1); c.huevo(c.m('calf', (.0, .200, .026), s), n3(.0640, .0700, .0500) * e * g, z_(c, s), k=.03, tag=1)
    def pin(K, V, N, tg, n1, cv): K = foca(K, V, s0, .062, (.010, .026), .85); return mez(K, NIEVE_C * .80, .55 * sm(.1, .7, n1 + .8 * N[:, 2] - .55))
    def co(V, tg): d = np.min([np.abs(V - p.c.m('calf', (0, .08, .0), s)).sum(1) for s in (1, -1)], 0); zs = np.where(V[:, 0] > 0, 1, -1); a = np.array([p.c.m('calf', (0, .08, -.002), s) for s in (1, -1)]); f_ = np.stack([z_(p.c, s)[:, 2] for s in (1, -1)]); i = np.where(V[:, 0] > 0, 0, 1); return ((V - a[i]) * f_[i]).sum(1) + .004
    V, W, c = p.prenda('rodilleras', esc, tonos, s0, h=.0052, meta=meta, corta=co, pesos=R.PIERNAS, M=MFO, ceniza=0, pinta=pin, piso=.44); O = []; X = []
    for s in (1, -1):
        for y, r, hz in ((-.105, .0850, 'thigh'), (.175, .0700, 'calf')):
            if y < 0: q = [c.m('thigh', (math.cos(a) * r * g, .865, math.sin(a) * r * g), s) for a in np.linspace(0, 2 * math.pi, 12)[:-1]]
            else: q = [c.m('calf', (math.cos(a) * r * g, y, math.sin(a) * r * g - .004), s) for a in np.linspace(0, 2 * math.pi, 12)[:-1]]
            v, _, t, _ = C.tubo_malla(q, .0095, 3, abierto=False); O.append((v, t, correa[0], MCU, 135)); X.append(p.tabla(len(v), **{f'{hz}_{"l" if s > 0 else "r"}': 1.0}))
    V, N, T, K, M_ = C.junta_piezas(O); W_ = np.concatenate(X); kd = cKDTree(np.concatenate([o[0] for o in O])); p.mete('correas_r', V, N, T, K, M_, W_[kd.query(V)[1]], 9999, 0, piso=.45, liviana=.5)
def carambanos(p, nombre, t, n=13, largo=(.018, .060), dado=3, u=(.06, .94), col=(c3(.640, .740, .820), c3(.900, .945, .985))):
    """El hielo que se le junta al ruedo de un cuero: una costra y sus puntas."""
    g = np.random.default_rng(dado); O = []; uu = np.sort(g.uniform(*u, n)); P, N, uv = en_tela(t, uu, np.full(n, .028))
    for i in range(n): l = g.uniform(*largo); a = np.linspace(0, 2 * math.pi, 5)[:-1] + g.random(); X = u_(np.cross(N[i], [0, 1.0, 0])); r = .0058 + .05 * l; q = P[i] + N[i] * .006; A = q + (X[None] * np.cos(a)[:, None] + N[i][None] * np.sin(a)[:, None]) * r; V = np.concatenate([A, (q - n3(0, l + .02, 0))[None], (q + n3(0, .020, 0) + N[i] * .002)[None]]); T = np.array([z for j in range(4) for z in ((j, (j + 1) % 4, 4), ((j + 1) % 4, j, 5))], np.int32); Nn = u_(np.concatenate([A - q, [[0, -1, 0]], [N[i]]])); O.append((V, Nn, derecho(V, Nn, T), mez(col[0], col[1], np.r_[np.full(4, .35 + .5 * g.random()), 1.0, .7]), np.tile(uv[i], (6, 1))))
    V, N, T = junta([q[:3] for q in O]); return R.pon_tela(p, nombre, t, (V, N, T, np.concatenate([q[3] for q in O]), np.tile(list(MHI), (len(V), 1)), np.concatenate([q[4] for q in O])), 9999, piso=.7, liviana=.6)
def medio_peine(largo=.064, alto=.030, dientes=6, grueso=.0044):
    """Medio peine de hueso, partido: el lomo curvo con sus anillos, los dientes para abajo (-Y), y a la izquierda (-X) el corte, con un diente a la mitad."""
    O = []; x = np.linspace(-largo * .5, largo * .5, 7); y1 = alto * (.62 + .38 * np.cos((x / largo - .5) * 1.45)); y0 = 0 * x; x0 = x.copy(); x0[0] += .006; A = np.stack([np.r_[x0, x[::-1]], np.r_[y0, y1[::-1]], 0 * np.r_[x, x]], 1); n = len(A); V = np.concatenate([A + [0, 0, grueso], A - [0, 0, grueso]]); m = len(x); T = [z for i in range(m - 1) for z in ((i, i + 1, 2 * m - 2 - i), (i, 2 * m - 2 - i, 2 * m - 1 - i))]; T = T + [(a + n, c_ + n, b + n) for a, b, c_ in T] + [z for i in range(n) for z in ((i, n + i, (i + 1) % n), ((i + 1) % n, n + i, n + (i + 1) % n))]; T = np.array(T, np.int32); K = mez(HUESO[0], HUESO[1], np.clip(.55 + .6 * rn(V, 70, 8401, 2), 0, 1)); O.append((V, T, K, (.42, 0, .18, 0), 40))
    for i in range(dientes): X = -largo * .42 + i * largo * .84 / (dientes - 1); l = .030 * (1 if i else .42); v, _, t, _ = C.tubo_malla([(X, .003, 0), (X, -l * .6, 0), (X + .001, -l, 0)], [.0036, .0030, .0010], 4); O.append((v, t, HUESO[1], (.42, 0, .18, 0), 50))
    for X in (-.014, .016): a = np.linspace(0, 2 * math.pi, 9)[:-1]; v, _, t, _ = C.tubo_malla(np.stack([X + np.cos(a) * .0062, .014 + np.sin(a) * .0062, 0 * a + grueso + .0004], 1), .0013, 3, abierto=False); O.append((v, t, HUESO[2] * .55, (.6, 0, 0, 0), 60))
    return O
def escarcha(p, hasta=.8, cejas_=.45):
    """La escarcha en las pestañas y en las puntas de las cejas."""
    for m in p.L:
        if m.nombre.startswith('pestanas'): m.C = mez(m.C, np.tile(c3(.90, .94, .99), (len(m.V), 1)), np.full(len(m.V), hasta))
        if m.nombre.startswith('cejas'): m.C = mez(m.C, np.tile(c3(.88, .92, .97), (len(m.V), 1)), cejas_ * sm(-.1, .5, rn(m.V, 120, 8450, 1)))
def sierra():
    """La sierra de cortar hielo: el palo atravesado de donde la agarran las dos manos (a lo largo de Y, la derecha en 0 y la izquierda en .24), y la hoja que baja (hacia +Z), con sus dientes hacia +X."""
    O = [palo([(0, -.075, 0), (0, .05, .001), (0, .20, 0), (0, .318, 0)], [.0165, .0150, .0150, .0165], MADERA_C, c3(.620, .470, .320), 91, 6, 6)]; b = lambda z, x0, x1, g: np.array([(x0, .12 - g, z), (x1, .12 - g * .5, z), (x1, .12 + g * .5, z), (x0, .12 + g, z)]); v, t = C.loft([b(-.012, -.018, .018, .016), b(.050, -.020, .020, .012), b(.100, -.030, .042, .0045), b(.55, -.030, .052, .0040), b(1.06, -.026, .046, .0035), b(1.20, -.022, .006, .0030)]); O.append((v, t, mez(ACERO * .62, ACERO_C, np.clip(sm(.015, .050, v[:, 0]) + .35 * sm(.3, 1.1, v[:, 2]), 0, 1)), (.24, .82, 0, .02), 25))
    for i in range(11): z = .17 + i * .088; O.append((np.array([(.044, .1165, z), (.044, .1235, z), (.044, .120, z + .070), (.079, .120, z + .052)]), np.array([(0, 1, 3), (1, 2, 3), (2, 0, 3)], np.int32), ACERO_C, (.20, .85, 0, .03), 20))
    a = np.linspace(0, 2 * math.pi, 7)[:-1]
    for y in (-.030, .012, .215, .262): v, _, t, _ = C.tubo_malla(np.stack([np.cos(a) * .0165, 0 * a + y, np.sin(a) * .0165], 1), .0070, 3, abierto=False); O.append((v, t, CUERO_N[0], MCU, 60))
    return O
def tenazas(e=1.0):
    """Las tenazas de bloque, cerradas, colgadas de sus aros: las dos garras curvas abajo."""
    O = []
    for s in (1, -1): v, _, t, _ = C.tubo_malla(np.array([(-s * .030, -.005, 0), (-s * .024, -.060, .003 * s), (0, -.120, .004 * s), (s * .062, -.190, .003 * s), (s * .070, -.265, 0), (s * .016, -.312, 0)]) * e, np.array([.0060, .0066, .0084, .0078, .0066, .0026]) * e, 5); O.append((v, t, mez(HIERRO * 1.5, ACERO_C, .6 * sm(-.24, -.31, v[:, 1] / e)), METAL, 40)); a = np.linspace(0, 2 * math.pi, 8)[:-1]; v, _, t, _ = C.tubo_malla(np.stack([-s * .034 + np.cos(a) * .022, .016 + np.sin(a) * .022, 0 * a], 1) * e, .0058 * e, 4, abierto=False); O.append((v, t, HIERRO * 1.5, METAL, 40))
    v, _, t = C.torno([(0, -.010), (.013, -.008), (.013, .008), (0, .010)], 6); O.append((v[:, [0, 2, 1]] * e + n3(0, -.120, 0) * e, t[:, ::-1], PLOMO_C, MPL, 30)); return O
def hebras_trenza(p, q, pieza, L, r, tonos, vueltas, cruza, abre, m=8, dado=1):
    """Las hebras de una trenza gorda, una por una: las de cerca son tubitos encima de cada cabo, y el cabo de abajo toma el color de la que tiene al lado. Sin esto una trenza de cinco dedos de ancho parece pan."""
    P = C.curva(np.asarray(L, float), 46); u = np.linspace(0, 1, 46); d = u_(np.gradient(P, axis=0)); f_ = q['R'][:, 2]; X = u_(np.cross(d, np.broadcast_to(f_, d.shape))); Z = np.cross(X, d); r = np.interp(u, np.linspace(0, 1, len(r)), r); g = np.random.default_rng(dado); b = next(x for x in p.L if x.nombre == pieza); os_, ba, cl = tonos[2], tonos[0], tonos[1]; U = np.linspace(0, 1, 34); O, PP, KK = [], [], []
    for c in range(3):
        a = u * vueltas * 2 * math.pi / 1.5 + c * 2 * math.pi / 3; E = P + X * (r * cruza * np.sin(a))[:, None] + Z * (r * .40 * np.sin(2 * a))[:, None]; e = u_(np.gradient(E, axis=0)); B = u_(Z - e * (Z * e).sum(1, keepdims=True)); A = np.cross(B, e); w = r * abre
        for j in range(m):
            th = 2 * math.pi * (j + g.uniform(-.2, .2)) / m + .5 * np.sin(u * 9 + j); Q = E + (A * (np.cos(th) * 1.05)[:, None] + B * (np.sin(th) * .84)[:, None]) * (w * g.uniform(.97, 1.06))[:, None]; Q = np.stack([np.interp(U, u, Q[:, k]) for k in range(3)], 1); R_ = np.interp(U, u, w) * g.uniform(.17, .25); to = g.uniform(0, 1); col = mez(np.asarray(ba), np.asarray(cl), np.array(np.clip(-.15 + 1.1 * to, 0, 1))) if to > .22 else mez(np.asarray(os_), np.asarray(ba), np.array(.45)); v, _, t, _ = C.tubo_malla(Q, R_, 3); O.append((v, t, col * (1 + .10 * rn(v, 50, dado + j, 1))[:, None], (.50, 0, .16, 0), 135)); PP.append(Q); KK.append(np.tile(col, (len(Q), 1)))
    kd = cKDTree(np.concatenate(PP)); di, i = kd.query(b.V); b.C = np.clip(np.concatenate(KK)[i] * .84, 0, 1); V, N, T, K, M_ = C.junta_piezas(O); k2 = cKDTree(b.V); i = k2.query(V)[1]; W = np.zeros((len(V), p.nb)); [np.add.at(W, (np.arange(len(V)), b.I[i][:, a_]), b.W[i][:, a_]) for a_ in range(b.I.shape[1])]; return solo_cerca(p.mete(pieza + '_hebras', V, N, T, K, M_, W, 9999, 1, 0, piso=.66, liviana=1.0))
# ---------------------------------------------------------------- lo de Una y Ketil
def vuelta(n=3, largo=.50, ancho=.135, r=.0265, dado=1):
    """Un manojo de tripa mojada que cuelga de la mano (el origen, donde se agarra). Pesa: arriba sale chata y apretada, baja derecha, y abajo se le junta el agua y se hincha. De pálida a rosada y parda donde está llena, con sus venas."""
    O = []; g = np.random.default_rng(dado)
    for i in range(n):
        w = ancho * g.uniform(.55, 1.0); l = largo * (1.06 - .22 * i) * g.uniform(.94, 1.06); z = (i - (n - 1) / 2) * r * 1.75; a = np.linspace(-math.pi, math.pi, 15)[:-1]; ab = .5 * (1 - np.cos(a)); ab = np.roll(ab, 0); s = .5 - .5 * np.cos(a); y = -l * (1 - s) ** 1.0; x = np.sin(a) * w * .5 * (.22 + .78 * (1 - s) ** .55) + .018 * (i - 1); X = np.stack([x, y + .012, z + .014 * np.sin(a * 2 + i)], 1); gr = np.interp(1 - s, [0, .10, .30, .75, 1], [.42, .62, .84, 1.14, 1.42]) * (1 + .10 * np.sin(a * 5 + i * 2))
        v, _, t, _ = C.tubo_malla(X, r * gr, 7, abierto=False); ba = np.clip(-v[:, 1] / l, 0, 1); ve = np.abs(rn(v, 26, 8510 + i, 2)) < .10; K = mez(TRIPA[1], TRIPA[0], sm(.30, .95, ba + .25 * rn(v, 18, 8500 + dado + i, 2))); K = mez(K, TRIPA[2], .42 * sm(.72, 1.0, ba)); K = np.where(ve[:, None], mez(K, c3(.560, .250, .235), .55), K); O.append((v, t, K, MTR, 70))
    return O
def raspador():
    """El raspador de costilla: un hueso curvo de dos manos (a lo largo de Y), con el filo gastado hacia +Z."""
    a = np.linspace(-1, 1, 11); v, _, t, _ = C.tubo_malla(np.stack([0 * a, .10 + a * .165, .030 * (1 - a * a)], 1), [.0120, .0135, .0125, .0110, .0100, .0098, .0100, .0110, .0125, .0135, .0120], 5); O = [(v, t, mez(HUESO[0], HUESO[1], np.clip(.4 + .8 * rn(v, 60, 8520, 2), 0, 1)), (.40, 0, .16, 0), 50)]; b = lambda y, z, g: np.array([(-g, y, z), (g, y, z), (0, y, z + .018)]); v, t = C.loft([b(.10 + x * .165, .030 * (1 - x * x) + .004, .0040) for x in (-.55, -.25, 0, .25, .55)]); O.append((v, t, HUESO[1] * 1.08, (.30, .05, .16, 0), 20)); return O
def plato_barro(e=1.0, col=(c3(.560, .390, .270), c3(.740, .570, .420))): v, _, t = C.torno([(0, .004), (.050, .0), (.094, .020), (.099, .028), (.090, .027), (.058, .012), (0, .012)], 11); return [(v * e, t, mez(col[0], col[1], np.clip(.25 + .6 * sm(.05, .1, np.hypot(v[:, 0], v[:, 2])) + .4 * rn(v, 30, 8530, 2), 0, 1)), (.66, 0, .05, 0), 40)]
# ---------------------------------------------------------------- lo de Asa
def dedos_tenidos(p, cols, nudillo=.35):
    """Para `pinta=` de una mano: cada dedo de un color hasta el nudillo, y la mancha vieja en los cantos de la palma. `cols`: diez, primero los de la izquierda (índice, mayor, anular, meñique, pulgar)."""
    def de(l):
        def f_(K, V, N, a, cv):
            O = p.manos[l]; D, Tt = zip(*[camino(V, np.asarray(O[n], float))[::-1] for n in range(5)])
            D, Tt = np.array(D), np.array(Tt); j = D.argmin(0); t = Tt[j, np.arange(len(V))]; n = rn(V, 60, 8600, 2); k = sm(.02, .34, t + .16 * n - .30 * (j == 4)) * sm(.034, .022, D.min(0)); C_ = np.array([cols[(0 if l == 'l' else 5) + i] for i in range(5)], float)[j]; K = mez(K, C_ * (1 + .25 * n)[:, None] * np.where(cv < .42, .6, 1.0)[:, None], .93 * k); return mez(K, c3(.130, .150, .190), .40 * sm(.0, .5, rn(V, 24, 8610, 2)) * sm(.02, .07, a) * (1 - k))
        return f_
    return de
def huso():
    """El huso con su hilo a medio llenar: el palo por Y, la tortera abajo."""
    O = [palo([(0, -.110, 0), (0, .02, .001), (0, .150, 0)], [.0060, .0068, .0036], MADERA_C, c3(.600, .450, .300), 95, 5, 5)]; v, _, t = C.torno([(.004, -.085), (.030, -.082), (.032, -.074), (.026, -.066), (.004, -.064)], 9); O.append((v, t, PLOMO_N, MPL, 40)); v, _, t = C.torno([(.006, -.062), (.026, -.050), (.029, -.020), (.018, .030), (.007, .062)], 9); O.append((v, t, mez(LOBO[0], LOBO[1], np.clip(.5 + .7 * np.sin(v[:, 1] * 620 + np.arctan2(v[:, 0], v[:, 2])), 0, 1)), MLA, 60)); return O
def ovillo(r, tonos, dado=1): v, _, t = C.torno([(0, -r), (r * .70, -r * .72), (r, 0), (r * .70, r * .72), (0, r)], 8); return [(v @ f.rot((1, .4 * dado, 0), dado * 1.3).T, t, mez(tonos[0], tonos[1], np.clip(.5 + .6 * np.sin(v[:, 0] * 190 + v[:, 1] * 110), 0, 1)), MLA, 70)]
def peine_telar():
    """El peine pesado de apretar la trama: el mango por Y, los dientes hacia +Z."""
    O = [palo([(0, -.055, 0), (0, .03, 0), (0, .100, 0)], [.0130, .0120, .0150], MADERA_C, c3(.600, .440, .290), 96, 6, 5)]; b = lambda x, h: np.array([(x, .092, -.008), (x, .092, .014), (x, .092 + h, .014), (x, .092 + h, -.008)]); v, t = C.loft([b(-.062, .030), b(-.030, .040), b(.030, .040), b(.062, .030)]); O.append((v, t, MADERA_C, (.55, 0, 0, 0), 30))
    for i in range(9): x = -.054 + i * .0135; O.append((np.array([(x - .0036, .098, .012), (x + .0036, .098, .012), (x, .108, .012), (x, .103, .062)]), np.array([(0, 1, 3), (1, 2, 3), (2, 0, 3)], np.int32), HUESO[1], (.45, 0, .1, 0), 60))
    return O
