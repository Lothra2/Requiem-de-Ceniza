"""El guardarropa de Sahrim (28 dic 2026): lo que comparten Qadir, Nahla, Barzin, el cartógrafo, Yusra y los vecinos del Oasis (al2_*). Va encima de gente.py y vecinos.py.

Telas en capas contra el sol: turbantes de vueltas plegadas, puntas que el viento se lleva, fajas anchas, bombachos, borlas, cuentas de lapislázuli y cornalina, bronce gastado, sandalias. Los signos son los de Sahrim: el ojo cerrado,
el sol que mira hacia abajo. Todo lo suelto es una cadena que el motor mueve con el viento (`p.cuelgan`) y que ya viene acompañada en los clips (`p.al_clip`, ver `CU`)."""
from vecinos import *
from gente_cara import CARA
cel = C.cel; derecho = G.derecho
OCRE = c3(.560, .420, .255)                                                                             # la arena que se queda en los ruedos
INDIGO = (c3(.074, .096, .205), c3(.170, .212, .372), c3(.026, .033, .082)); LAPIS = (c3(.090, .205, .440), c3(.225, .385, .640), c3(.032, .074, .185)); GRANATE = (c3(.330, .052, .070), c3(.520, .140, .140), c3(.115, .018, .032)); AZAFRAN = (c3(.690, .345, .060), c3(.860, .540, .190), c3(.310, .125, .026))
TEJA = (c3(.520, .172, .085), c3(.700, .330, .185), c3(.215, .062, .036)); AGUA = (c3(.105, .310, .295), c3(.245, .465, .430), c3(.036, .125, .128)); HUESO = (c3(.630, .585, .490), c3(.810, .775, .690), c3(.310, .265, .210)); NEGRO = (c3(.066, .058, .074), c3(.165, .148, .175), c3(.020, .016, .025)); CIRUELA = (c3(.255, .095, .250), c3(.420, .215, .400), c3(.090, .030, .095))
CUERO = (c3(.270, .160, .090), c3(.450, .300, .180), c3(.090, .050, .030)); CUERO_O = (c3(.135, .085, .058), c3(.265, .180, .125), c3(.045, .028, .022)); BRONCE, BRONCE_C, BRONCE_H = c3(.440, .290, .110), c3(.800, .590, .290), c3(.140, .085, .038); ORO, ORO_C = c3(.600, .415, .110), c3(.930, .740, .330); LAZULI, CORNALINA, MARFIL = c3(.070, .170, .520), c3(.640, .130, .050), c3(.780, .720, .580)
MB, MO, MT, MC = (.30, .90, 0, .02), (.24, .92, 0, .03), (.90, 0, .10, 0), (.55, 0, 0, 0)              # materia: bronce, oro, tela, cuero

def CU(p, mas=None, caps=None, solo=None):
    """Lo que cuelga, para `cu.cuelga` en los clips: {cadena: cómo}. `caps`: los bultos que empuja."""
    d = {**{k: v for k, v in getattr(p, 'al_clip', {}).items() if solo is None or k in solo}, **(mas or {})}; return d, caps or [('pelvis', 'spine_01', .14 * p.e), ('spine_02', 'spine_03', .13 * p.e), ('thigh_l', 'calf_l', .10 * p.e), ('thigh_r', 'calf_r', .10 * p.e)]
def anota(p, clave, muelle, **clip):
    """Deja dicho cómo cuelga una cadena, en el motor y en los clips."""
    p.__dict__.setdefault('al_clip', {}); p.cuelgan[clave] = muelle; p.al_clip[clave] = clip

# ================================================================ en la cabeza
def turbante(p, tonos, n=6, y0=.044, y1=.112, radio=.0960, hebras=3, g=.0098, ladea=.021, copa=(.070, .050, .076), corona=.122, meta=960, s0=4600, borde=None, cual=(0,), ceniza=.2, fina=2.2, piso=.46, M_=(.86, 0, .06, 0), nombre='turbante', mas=None, dado=1, abre=0.0, peso_copa=5, extra=None):
    """Un turbante bien envuelto: `n` vueltas de `hebras` pliegues que se cruzan en la frente (`y0`) y suben hasta `y1`; arriba, la tela que pasa de adelante hacia atrás. `borde`: el color del filo (hilo de oro) y `cual` hebra lo lleva; `mas(k, h, e)`: nudos, bultos o lo que cuelgue."""
    k = CA.Pelo(p.c); h, Rh, e, _ = CA.marco(p.c, p.kc); r = np.random.default_rng(dado); oro = []; k.k.huevo(h((0, .050, -.020)), n3(.0880 + abre * .3, .0930, .0985 + abre * .3) * e, Rh, k=.02, tag=5); k.k.huevo(h((0, corona, -.034)), n3(*copa) * e, Rh, k=.03, tag=5)
    for i in range(n):
        q = i / max(1, n - 1); s = 1 if i % 2 else -1; la = ladea * s * (1 - .35 * q); R0 = radio + abre * math.sin(math.pi * min(1, q * 1.15)) - .013 * q ** 2.2; yc = y0 + (y1 - y0) * q; f0 = .35 * s + .25 * r.normal()
        for j in range(hebras):
            d = j - (hebras - 1) / 2; a = np.linspace(-math.pi, math.pi, 30); w = .72 + .28 * np.cos(a * 1 + f0) ** 2; rr = R0 + .0036 * (1 - abs(d)) + .0016 * np.sin(a * 3 + i * 1.7 + j)
            k.mechon([h((math.sin(t) * R_ * .955, yc + la * math.sin(t) + .019 * math.cos(t) + d * g * 1.18 * w_ + .0022 * math.sin(2 * t + i), -.016 + math.cos(t) * R_ * 1.055)) for t, R_, w_ in zip(a, rr, w)], g * (1.02 - .10 * abs(d)) * np.ones(5), funde=.0026, n=30); (j in cual) and oro.append(len(k.G) - 1)
    for i in range(peso_copa): x = (i - (peso_copa - 1) / 2) * .0200; k.mechon([h((x * 1.10, y1 - .012, .066 - 6 * x * x)), h((x * 1.18 + .003, corona + copa[1] * .72, .022)), h((x * 1.12 + .004, corona + copa[1] * .86 - 9 * x * x, -.040)), h((x * .92, y1 - .004, -.104))], np.array([.0100, .0128, .0128, .0105]), funde=.0034, n=12)
    mas and mas(k, h, e); V, N, T, tg, tt = k.malla(.0032); K, _ = CA.pinta_pelo(V, N, T, tg, tt, *tonos, p.s0 + s0, ceniza=ceniza)
    if borde is not None: m = np.isin(tg - 10, oro); K = np.where(m[:, None], mez(K, np.asarray(borde, float) * (1 + .25 * rn(V, 60, s0))[:, None], .86), K)
    if extra: K = extra(K, V, N, tg - 10)
    M = np.tile(np.asarray(M_, float), (len(V), 1)); return p.mete(nombre, V, N, T, K, M, 'Head', meta, 1, 0, None, .016, .34, piso=piso, fina=fina)
def ojo_cerrado(p, o, R_, tam=.030, hueso='Head', nombre='broche', piedra=LAZULI, **k):
    """El signo de Sahrim: un ojo cerrado de oro, con sus pestañas para abajo y una piedra encima. `o`: dónde; `R_`: x a lo ancho, y arriba, z afuera."""
    O = []; a = np.linspace(-1, 1, 9); v, _, t, _ = C.tubo_malla(np.stack([a * tam, -.30 * tam * np.cos(a * 1.57), .10 * tam * (1 - a ** 2)], 1), tam * .105, 5); O.append((v, t, ORO_C, MO, 50)); v, _, t, _ = C.tubo_malla(np.stack([a * tam * .92, .34 * tam * np.cos(a * 1.57) + .02 * tam, .08 * tam * (1 - a ** 2)], 1), tam * .075, 4); O.append((v, t, ORO, MO, 50))
    for x in (-.62, -.22, .22, .62): v, _, t, _ = C.tubo_malla(np.array([(x * tam, -.30 * tam * math.cos(x * 1.57) - .02 * tam, .06 * tam), (x * tam * 1.25, -.66 * tam, .02 * tam)]), [tam * .075, tam * .03], 4); O.append((v, t, ORO_C, MO, 50))
    v, _, t = C.torno([(0, 0), (tam * .20, .02 * tam), (tam * .16, .16 * tam), (0, .22 * tam)], 7); O.append((v @ f.rot((1, 0, 0), math.pi / 2).T + [0, .10 * tam, .03 * tam], t, piedra, (.08, 0, .4, .10), 40)); return p.suma(nombre, O, hueso, o, R_, parte=1, piso=.7, liviana=.6, **k)
def punta(p, clave, P, ancho, tonos, padre='Head', lado=None, meta=170, s0=4800, pl=2.5, hondo_=.0080, n=18, nu=9, talle_=(.38, .92, 1.0, .86), nudos=3, M_=(.88, 0, .16, 0), parte=1, piso=.50, rot=.015, muelle=None, clip=None, franjas=None, fleco=None, dado=1, dobla=.0, grupo=0, liviana=.42, color=.02):
    """Una punta de tela que cuelga y vuela (de un turbante, de una faja, del cuello): baja por P (lugares del mundo), fruncida donde nace y abierta abajo, con el borde roto (`rot`) o con `fleco` (largo). `franjas`: [(a qué altura desde abajo, en metros; medio ancho; color)]. Da los nudos."""
    q = curva(np.asarray(P, float), n); t = u_(np.gradient(q, axis=0)); L = np.linalg.norm(np.diff(q, axis=0), axis=1).sum(); lado = np.cross(t.mean(0), [0, 0, 1.0]) if lado is None else np.asarray(lado, float); X = np.broadcast_to(lado, (n, 3)) if lado.ndim == 1 else lado; X = u_(X - t * (X * t).sum(1, keepdims=True)); Z = np.cross(X, t); s = np.linspace(0, 1, n); w = np.interp(s, np.linspace(0, 1, len(talle_)), talle_) * ancho; x = np.linspace(-.5, .5, nu); r = np.random.default_rng(dado); f0 = r.random() * 6
    on = hondo_ * (1.15 - .45 * s)[:, None] * np.cos(2 * math.pi * pl * x[None] + f0 + .8 * np.sin(s * 5)[:, None]) + dobla * (np.abs(x[None]) * 2) ** 2; V = q[:, None] + X[:, None] * (x[None] * w[:, None])[..., None] + Z[:, None] * on[..., None]; cae_ = np.zeros(nu); cae_[:] = r.uniform(-1, 1, nu) * rot; V[-1] += t[-1] * cae_[:, None]; V = V.transpose(1, 0, 2).reshape(-1, 3); T = C.caras(nu, n)[1]; N = C.normales_de(V, T); sv = np.tile(s, nu); xv = np.repeat(x, n); hu = (1 - sv) * L; va = on.T.ravel() / max(hondo_, 1e-5)
    K = mez(np.asarray(tonos[0], float), np.asarray(tonos[1], float), np.clip(.30 + .42 * va + .5 * rn(V, 24, p.s0 + s0, 2), 0, 1)); K = mez(K, np.asarray(tonos[2], float), np.clip(-.75 * va - .1, 0, .85))
    for h0, m, col in franjas or (): K = np.where((np.abs(hu - h0) < m)[:, None], mez(K, np.asarray(col, float), .9), K)
    O = [(V, N, T, K)]
    if fleco:
        F = V.reshape(nu, n, 3)[:, -1]; m = 2 * nu - 1; g = np.interp(np.linspace(0, nu - 1, m), np.arange(nu), np.arange(nu)); base = np.stack([np.interp(g, np.arange(nu), F[:, k]) for k in range(3)], 1); d = t[-1]
        for i in range(m): l = fleco * r.uniform(.75, 1.2); a, b = base[i] - X[-1] * .0030, base[i] + X[-1] * .0030; c_ = base[i] + d * l + X[-1] * r.normal(0, .004) + Z[-1] * r.normal(0, .005); v = np.array([a, b, c_]); O.append((v, np.tile(Z[-1], (3, 1)), np.array([(0, 1, 2)], np.int32), np.tile(np.asarray(tonos[1] if i % 2 else tonos[0], float), (3, 1))))
    V, N, T = junta([z[:3] for z in O]); K = np.concatenate([z[3] for z in O]); iv = np.linspace(0, n - 1, nudos + 1).round().astype(int); H = p.esq.cadena(f'tela_{clave}', padre, q[iv]); u = np.clip(camino(V, q)[0] / (n - 1), 0, 1); W = p.tabla(len(V), **{padre: sm(.13, .0, u)}); g = np.clip(u * nudos - .5, 0, nudos - 1)
    for i, hb in enumerate(H): W[:, hb] = np.clip(1 - np.abs(g - i), 0, 1) * sm(.0, .13, u)
    p.mete(f'punta_{clave}', V, N, T, K, M_, W, meta if len(T) > meta else 9999, parte, grupo, None, color, liviana, piso=piso); anota(p, f'tela_{clave}', muelle or dict(rigidez=24, peso=.75, viento=.34, freno=.42), n=nudos, **{'dureza': .20, 'freno': 2.2, 'radio': .022, 'punta': L / nudos, **(clip or {})}); return q[iv]
camino = C.camino
def alma_cuello(k, p, r=.070, y0=1.440, y1=1.555, g=1.0):
    """Lo de adentro de unas vueltas de tela al cuello, para que entre vuelta y vuelta no se vea el otro lado."""
    e = p.e; k.k.cap(p.w('spine_03', (0, y0, -.034)), p.w('neck_01', (0, y1, -.022)), (r + .022) * e * g, r * e * g, k=.02, tag=5); [k.k.cap(p.w('spine_03', (.02 * s, y0 + .012, -.034)), p.w('spine_03', (.085 * s, y0 - .004, -.036)), .058 * e * g, .046 * e * g, k=.03, tag=5) for s in (1, -1)]
def nitido(p, nombres, c=.05):
    """Las prendas con dibujo: al bajarles los triángulos se cuidan los bordes de color (si no, una guarda termina en degradé)."""
    for m in p.L:
        if m.nombre in nombres: m.color = c
def tapa_craneo(p, con, margen=.018): p.esconde(('cara', 'cara_lejos'), con, hondo=.06, margen=margen, hunde=.004)
def pelo_suelto(p, clave, P, r, tonos, padre='Head', cuantos=5, abre=.018, meta=200, nudos=3, s0=5200, dado=1, ceniza=.1, muelle=None, fina=2.0, parte=1, rizo=.0035, vueltas=2.4):
    """Un mechón largo que cuelga con sus hebras (una melena de viejo, un rizo que se escapa): cada hebra ondea por su lado y termina a su altura. `rizo`: cuánto ondea."""
    q = curva(np.asarray(P, float), 14); rg = np.random.default_rng(dado); k = CA.Pelo(p.c); t = u_(q[-1] - q[0]); X = u_(np.cross(t, [0.2, .1, 1.0])); Y = np.cross(t, X); L_ = np.linalg.norm(np.diff(q, axis=0), axis=1).sum()
    for i in range(cuantos): a = 2 * math.pi * i / cuantos + rg.random(); d = X * math.cos(a) + Y * math.sin(a); s = np.linspace(0, rg.uniform(.80, 1.0) if i else 1.0, 9); z = np.stack([np.interp(s, np.linspace(0, 1, 14), q[:, j]) for j in range(3)], 1); f0 = rg.random() * 6; on = rizo * sm(.05, .35, s); k.mechon(z + d[None] * (abre * (.30 + .70 * np.sin(np.minimum(1.57, s * 2.2) + .3 * a)))[:, None] * (1 if i else .2) + (X[None] * np.cos(s * vueltas * 6.28 + f0)[:, None] + Y[None] * np.sin(s * vueltas * 6.28 + f0)[:, None]) * on[:, None], np.array([r * .55, r, r * .95, r * .70, r * .18]) * rg.uniform(.80, 1.15), funde=.0040, n=max(12, int(vueltas * 7)))
    V, N, T, tg, tt = k.malla(.0036); K, Mb = CA.pinta_pelo(V, N, T, tg, tt, *tonos, p.s0 + s0, ceniza=ceniza); iv = np.linspace(0, 13, nudos + 1).round().astype(int); H = p.esq.cadena(f'pelo_{clave}', padre, q[iv]); u = np.clip(camino(V, q)[0] / 13, 0, 1); W = p.tabla(len(V), **{padre: sm(.15, .0, u)}); g = np.clip(u * nudos - .5, 0, nudos - 1)
    for i, hb in enumerate(H): W[:, hb] = np.clip(1 - np.abs(g - i), 0, 1) * sm(.0, .15, u)
    p.mete(f'pelo_{clave}', V, N, T, K, Mb, W, meta, parte, 0, None, .016, .36, piso=.44, fina=fina); anota(p, f'pelo_{clave}', muelle or dict(rigidez=34, peso=.9, viento=.22, freno=.45), n=nudos, dureza=.26, freno=2.3, radio=.018, punta=np.linalg.norm(q[-1] - q[0]) / nudos); return q[iv]
def ojos_ciegos(p, tono=c3(.735, .755, .760), velo_=c3(.640, .680, .705)):
    """Los ojos de nube del cartógrafo: se les quita la niña y queda el iris apenas más gris."""
    m = CA.ojos(p, iris=velo_, blanco=tono, raya=(.170, .110, .090), alto=1.05, entorna=.10); K = m.C; osc = K.max(1) < .12; K[osc] = velo_ * .93; return m

# ================================================================ en la cintura
def tronco(p, V0, W0):
    """De una prenda con mangas, solo el tronco: así lo que va en la cintura no se pega del brazo que cuelga al lado."""
    ia = [i for i, n in enumerate(p.esq.n) if n.startswith(('upperarm', 'lowerarm', 'hand', 'dedo')) and i < W0.shape[1]]; ok = W0[:, ia].sum(1) < .03; return V0[ok], W0[ok]
def faja(p, cb, y, alto, tonos, V0, W0, s0=90, vueltas=4, hueso='spine_01', off=.012, g=None, ladea=.010, meta=420, borde=None, nombre='faja', fina=1.5, piso=.38, M_=(.86, 0, .06, 0), ceniza=.15, gordo=.004):
    """Una faja ancha de varias vueltas plegadas. Da por dónde pasa (puntos, hacia afuera, ángulos): de ahí se cuelgan cosas."""
    k = CA.Pelo(p.c); g = g or alto / vueltas * .60; oro = []; m0 = None
    for i in range(vueltas):
        q = (i + .5) / vueltas - .5; P, d, th = cerco(p.c, cb, hueso, y + alto * q, 26, off=off + gordo * math.cos(q * 3.1) + .0025 * (i % 2), ladea=ladea * .5 * (1 if i % 2 else -1), lado=ladea * (1 if i % 2 else -1)); z = np.concatenate([P, P[:2]]); k.mechon(z, g * np.ones(4), funde=.0040, n=40); (i == vueltas - 1) and oro.append(len(k.G) - 1)
        if m0 is None or abs(q) < abs(m0[3]): m0 = (P, d, th, q)
    V, N, T, tg, tt = k.malla(.0042); K, _ = CA.pinta_pelo(V, N, T, tg, tt, *tonos, p.s0 + s0, ceniza=ceniza)
    if borde is not None: K = np.where(np.isin(tg - 10, oro)[:, None], mez(K, np.asarray(borde, float), .8), K)
    c = p.c.w(hueso, (0, y, -.015)); ok = ((V - c) @ np.ones(3) * 0 + ((V - c) * N).sum(1)) > -.004; V, T, N, K = C.recorta(V, T, np.where(ok, 1.0, -1.0), N, K); W = R.cose_de(p, *tronco(p, V0, W0))(V); p.mete(nombre, V, u_(N), T, K, M_, W, meta, 0, 0, None, .016, .40, piso=piso, fina=fina); return m0[:3]
def en_cinto(P, grados): return int(round((grados % 360) / 360 * len(P))) % len(P)
def borla(l=.070, r=.0115, col=GRANATE[0], cuenta=ORO_C, n=7, dado=1, claro=None):
    """Una borla con su cuenta, colgada del origen."""
    rg = np.random.default_rng(dado); col = np.asarray(col, float); claro = np.minimum(col * 1.55 + .03, 1) if claro is None else np.asarray(claro, float); v, _, t = C.torno([(0, .004), (r * .66, -.001), (r * .74, -.009), (r * .40, -.016)], 6); O = [(v, t, cuenta, MO, 50)]; v, _, t = C.torno([(r * .42, -.013), (r * .92, -.022), (r * .74, -.032), (r * 1.02, -l * .62), (r * 1.18, -l), (0, -l * .94)], n); an = np.arctan2(v[:, 2], v[:, 0]); v = v + np.stack([0 * an, rg.uniform(-.004, .004, len(v)) * (v[:, 1] < -l * .8), 0 * an], 1); K = mez(col, claro, np.clip(.5 + .5 * np.cos(an * 3.5), 0, 1)); O.append((v, t, K, (.90, 0, .12, 0), 70)); return O
def cordon(p, clave, at, d, largo=.09, O=None, col=CUERO_O[0], sale=.016, padre='pelvis', muelle=None, grueso=.0040, **k):
    """Algo que cuelga de un cordón y se bambolea (con su cadena en los clips)."""
    o = R.colgado(p, clave, at, d, O or borla(), cae_=largo, sale=sale, cuerda=col, grueso=grueso, padre=padre, muelle=muelle or dict(rigidez=46, peso=1.3, viento=.10, freno=.40), **{'plomada': False, 'piso': .5, 'liviana': .5, **k}); p.__dict__.setdefault('al_clip', {})[f'cuelga_{clave}'] = dict(n=1, dureza=.30, freno=2.2, radio=.020, punta=.09, tope=-.02); return o
def cuentas(P, r, cols, lados=5, M_=(.22, 0, .25, .02), metal=()):
    """Cuentas ensartadas en los puntos P. `cols` da la vuelta; las de `metal` (índice) son de oro."""
    O = []; r = np.broadcast_to(np.asarray(r, float), (len(P),))
    for i, (q, a) in enumerate(zip(P, r)): j = i % len(cols); v, _, t = C.torno([(0, -a * .95), (a * .92, -a * .30), (a * .92, a * .30), (0, a * .95)], lados); O.append((v + q, t, cols[j], MO if j in metal else M_, 100))
    return O
def collar(p, campo, y, caida, ancho, n, r, cols, V0, W0, nombre='collar', off=.010, metal=(), pieza=None, hilo=CUERO_O[2], z=-.010, y_n=1.474, x_n=.070, liviana=.4, de=None):
    """Un collar que cae del cuello sobre lo puesto: `y` el punto más bajo (figura de pie). `pieza`: lo que cuelga en el medio (piezas en su sentido, el origen arriba)."""
    fr = lambda x, yy, o_: pega(p.w('spine_03', (x, yy, .24))[None], campo, o_, 22)[0]; a = np.linspace(-1.42, 1.42, 13); q = [p.w('spine_03', (-x_n, y_n, z)), *[fr(ancho * math.sin(b), y + (y_n - .02 - y) * (1 - math.cos(b)) ** (1.0 / (1 + caida)), off) for b in a], p.w('spine_03', (x_n, y_n, z))]; Q = curva(np.array(q), n + 2)[1:-1]; O = cuentas(Q, r, cols, metal=metal); v, _, t, _ = C.tubo_malla(curva(np.array(q), 14), .0022, 3); O.append((v, t, hilo, (.9, 0, 0, 0), 60))
    if pieza is not None: o = fr(0, y - .004, off + .004); O += [(v + o, *z_) for v, *z_ in pieza]
    V, N, T, K, M = C.junta_piezas(O); return p.mete(nombre, V, N, T, K, M, R.cose_de(p, V0, W0)(V) if de is None else de, 9999, 10, piso=.55, liviana=liviana)
def monedas(Q, D, r=.0120, dado=1, lados=6):
    """Discos de oro contra la tela en los puntos Q, mirando hacia D."""
    rg = np.random.default_rng(dado); O = []
    for q, d in zip(Q, D): d = u_(d + rg.normal(0, .15, 3)); x = u_(np.cross([0, 1.0, 0], d)); y = np.cross(d, x); an = np.linspace(0, 2 * math.pi, lados + 1)[:-1]; v = np.concatenate([q + (np.cos(an)[:, None] * x + np.sin(an)[:, None] * y) * r, [q + d * .003]]); O.append((v, np.array([(k, (k + 1) % lados, lados) for k in range(lados)], np.int32), mez(ORO, ORO_C, np.array(rg.random())), MO, 90))
    return O

# ================================================================ en las piernas y los pies
def frunce(V, a, b, n, alto, s0=0, desde=0.0, hasta=1.0):
    """Pliegues a lo largo (los de un bombacho, los de una manga ancha) alrededor del tramo a-b: cuánto sale cada punto."""
    a, b = np.asarray(a, float), np.asarray(b, float); e = b - a; l = np.linalg.norm(e); e = e / l; q = V - a; y = q @ e; p_ = q - y[:, None] * e; x = u_(np.cross(e, [.31, .22, .93])); z = np.cross(e, x); an = np.arctan2(p_ @ x, p_ @ z); t = y / l; w = sm(desde - .10, desde + .12, t) * sm(hasta + .10, hasta - .10, t) * sm(.26, .20, np.linalg.norm(p_, axis=1)); return alto * w * (np.cos(an * n + 1.6 * np.sin(t * 3 + s0) + s0) + .45 * np.cos(an * (n // 2 + 1) + 2.1 * t + s0 * 1.7))
def bombacho(p, tonos, s0=80, hasta=.60, g=1.0, meta=1000, alto=.0085, sucio=OCRE, h=.0058, nombre='piernas', cinta=None, piso=.32, tiro=.86, **k):
    """Los bombachos de Sahrim: anchos del muslo a la rodilla y agarrados en la canilla (`hasta`), con los pliegues a lo largo."""
    c = p.masa(); m, e = c.m, c.e * g
    for s in (1, -1):
        Rt, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(m('thigh', (.016, .06, -.004), s), n3(.098, .120, .104) * e, Rt, k=.05, tag=8); c.cap(m('thigh', (.010, .08, 0), s), m('thigh', (.012, .92, .004), s), .0960 * e, .1020 * e, k=.05, tag=8); c.huevo(m('thigh', (.018, .70, -.006), s), n3(.108, .150, .112) * e, Rt, k=.06, tag=8); c.cap(m('calf', (.008, -.04, 0), s), m('calf', (.004, hasta * .56, -.004), s), .1020 * e, .0920 * e, k=.05, tag=8); c.cap(m('calf', (.004, hasta * .56, -.004), s), m('calf', (0, hasta, -.002), s), .0900 * e, .0530 * e, k=.04, tag=8)
        c.tubo([m('calf', (math.cos(t) * .0510 * g, hasta + .012, math.sin(t) * .0530 * g - .002), s) for t in np.linspace(0, 2 * math.pi, 15)], .0095 * e, k=.006, tag=3)
    c.huevo(p.w('pelvis', (0, .930, -.012)), n3(.158, .110, .124) * p.e * g, c.giro_w('pelvis'), k=.06, tag=8); c.huevo(p.w('pelvis', (0, tiro, -.006)), n3(.085, .085, .095) * p.e * g, c.giro_w('pelvis'), k=.07, tag=8); V, N, T, tg = c.malla(h); tg = tg[:, 0] if np.ndim(tg) > 1 else tg; d = np.zeros(len(V))
    for s, l in ((1, 'l'), (-1, 'r')): w = sm(-.012, .012, (V[:, 0] - p.J('pelvis')[0]) * s); d += w * (frunce(V, m('thigh', (0, 0, 0), s), m('thigh', (0, 1, 0), s), 9, alto * .8, s0 + s, .20, 1.1) + frunce(V, m('calf', (0, -.1, 0), s), m('calf', (0, hasta, 0), s), 9, alto, s0 + s, .0, .95))
    V = V + N * d[:, None]; N = C.normales_de(V, T); V, N = C.pliega(V, N, T, [q for s in (1, -1) for q in ((m('thigh', (0, .30, 0), s), m('calf', (0, .20, 0), s), .110, .0045, .060, .9),)], 1.0, p.s0 + s0); K, n1, _, cv = C.manto(V, N, T, *tonos, p.s0 + s0, 5, .75, .55); K = np.where((tg == 3)[:, None], np.asarray(cinta if cinta is not None else tonos[2], float), K); K = mez(K, np.asarray(sucio, float), .50 * sm(.42, .16, V[:, 1] + .06 * n1)); W = p.carne_pesos(V, c, R.PIERNAS); p.mete(nombre, V, N, T, K, (.90, 0, .10, 0), W, meta, 0, piso=piso, **k); return V, W, c
def sandalias(p, piel, cuero=CUERO, s0=85, g=1.0, meta=460, vendas=None, sube=.66, alto_v=.42, gc=1.0, nombre='pies', polvo=.55, anillo=None, **k):
    """Los pies en sandalias: el pie desnudo con sus dedos, la suela, las tiras cruzadas y (con `vendas`) la canilla vendada desde `sube`. Con polvo de la calle."""
    c = p.masa(); e = c.e
    for s in (1, -1):
        C.pie_desnudo(c, s, g); B = c.giro_w('foot', s); up = B @ n3(0, 1, 0); W = lambda x, y, z: c.w('foot', (.089 + x * g, y, -.036 + (z + .036) * g), s); Bo = lambda x, y, z: c.w('ball', (.089 + x * g, y, -.036 + (z + .036) * g), s); m = c.m; c.cap(m('calf', (0, sube - .12, -.004), s), m('calf', (0, 1.0, 0), s), .0455 * e * gc, .0315 * e * gc, k=.02); c.huevo(m('calf', (.0, .30, -.018), s), n3(.044, .095, .046) * e * gc, c.giro_m('calf', s), k=.03)
        c.cap(W(0, .004, -.072), Bo(.006, .004, .148), .0360 * e * g, .0420 * e * g, k=.002, tag=6, chata=(up, 4.6))
        for q in (((-.034, .010, .090), (-.012, .052, .072), (.020, .050, .050), (.040, .012, .040)), ((-.030, .012, .030), (-.010, .066, .040), (.022, .056, .052), (.042, .014, .076)), ((-.026, .030, -.060), (-.036, .072, -.024), (0, .094, .006), (.036, .072, -.024), (.028, .030, -.060))): c.tubo(curva(np.array([W(*z) if z[2] < .06 else Bo(*z) for z in q]), 9), .0062 * e * g, k=.002, tag=3)
        if vendas: c.cap(m('calf', (0, alto_v, -.004), s), m('calf', (0, .93, -.002), s), .0490 * e * gc, .0400 * e * gc, k=.01, tag=4); [c.tubo([m('calf', (math.cos(t) * (.0510 - .010 * q) * gc, alto_v + .02 + .50 * q + .030 * math.sin(t + q * 3), math.sin(t) * (.0520 - .010 * q) * gc - .003), s) for t in np.linspace(0, 2 * math.pi, 13)], .0078 * e, k=.005, tag=4) for q in np.linspace(0, .95, 6)]
    V, N, T, tg = c.malla(.0046); tg = tg[:, 0] if np.ndim(tg) > 1 else tg; y = np.max([p.a_lo_largo(V, 'calf_l', 'foot_l') * (V[:, 0] > 0) - 9 * (V[:, 0] <= 0), p.a_lo_largo(V, 'calf_r', 'foot_r') * (V[:, 0] <= 0) - 9 * (V[:, 0] > 0)], 0); piel = np.asarray(piel, float); cv = hondo(V, N, T, 3); n1 = rn(V, 22, p.s0 + s0, 3); K = mez(piel * [.95, .90, .86], piel * .55, .8 * sm(.48, .28, cv)); K = np.where((tg == 5)[:, None], piel * [1.15, 1.02, .95], K); Lc = mez(np.asarray(cuero[0]), np.asarray(cuero[1]), np.clip(.4 + .6 * n1, 0, 1)); K = np.where(((tg == 3) | (tg == 6))[:, None], Lc, K); K[tg == 6] = np.asarray(cuero[2]) * 1.2
    if vendas: K = np.where((tg == 4)[:, None], mez(np.asarray(vendas[0]), np.asarray(vendas[2]), np.clip(.9 * sm(.50, .30, cv) + .2 * n1, 0, .9)), K)
    K = mez(K, OCRE, polvo * sm(.24, .02, V[:, 1] + .05 * n1) * (tg != 5)); M = np.where(((tg == 3) | (tg == 6))[:, None], n3(.6, 0, 0, 0), n3(.62, 0, .14, 0)); Wt = p.carne_pesos(V, c, R.PIERNAS); V, T, N, K, M, Wt = C.recorta(V, T, y - sube, N, K, M, Wt); p.mete(nombre, V, u_(N), T, K, M, Wt, meta, 0, piso=.42, **k)
    if anillo is not None: O = [z for s, l in ((1, 'l'), (-1, 'r')) for z in R.anillo_en(c.m('calf', (0, .90, -.002), s), .0400 * e * gc, .0056, anillo, p.J(f'foot_{l}') - p.J(f'calf_{l}'), 9)]; V, N, T, K, M = C.junta_piezas(O); p.mete('tobilleras', V, N, T, K, M, np.where((V[:, :1] > 0), p.tabla(len(V), calf_l=1.0), p.tabla(len(V), calf_r=1.0)), 9999, 0, piso=.5, liviana=.4)

# ================================================================ en los brazos y las manos
def alhena(K, V, N, a, cv, col=c3(.300, .095, .050), hasta=.10, puntas=.075, s0=77):
    """Las manos teñidas: las yemas enteras y el dibujo que sube hasta la muñeca."""
    n = rn(V, 60, s0, 1); K = mez(K, col, .85 * sm(puntas + .012, puntas + .034, a)); an = np.abs(np.sin(a * 210)); return mez(K, col, .40 * sm(.70, .92, an + .10 * n) * sm(-.045, -.015, a) * sm(puntas + .01, puntas - .02, a))
def brazalete(p, l, t0, t1, r0, r1, col=BRONCE, claro=BRONCE_C, n=12, aros=3, hueso='lowerarm', hijo='hand', nombre=None, piedra=None, M_=MB, gordo=.0040, liviana=.45, **k):
    """Un brazal de metal en el antebrazo, con sus rebordes y (si se pide) una piedra afuera. t: por dónde del hueso; r: radios (m)."""
    s = 1 if l == 'l' else -1; m = p.c.m; e = p.e; pt = lambda t, r, y: m(hueso, (math.cos(t) * r, y, math.sin(t) * r), s); a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; L = [(t0, r0 + gordo * 1.9), (t0 + .012, r0 + gordo * 2.4), (t0 + .035, r0 + gordo)]
    for i in range(1, aros): q = i / aros; tq, rq = t0 + (t1 - t0) * q, r0 + (r1 - r0) * q; L += [(tq - .020, rq + gordo), (tq, rq + gordo * 2.1), (tq + .020, rq + gordo)]
    L += [(t1 - .035, r1 + gordo), (t1 - .012, r1 + gordo * 2.4), (t1, r1 + gordo * 1.9)]; V, T = C.loft([np.array([pt(b, r * e, y) for b in a]) for y, r in L], tapas=False); q = np.repeat([r - np.interp(y, [t0, t1], [r0, r1]) for y, r in L], n) / gordo; K = mez(np.asarray(col) * .72, np.asarray(claro), sm(.9, 2.2, q)); O = [(V, T, K, M_, 40)]
    if piedra is not None: c_ = m(hueso, (0, (t0 + t1) / 2, 0), s); d = p.c.giro_m(hueso, s)[:, 0]; ax = p.c.giro_m(hueso, s)[:, 1]; v, _, t = C.torno([(0, 0), (.0150, 0), (.0120, .0065), (0, .0095)], 7); O.append((v @ np.stack([ax, d, np.cross(ax, d)], 1).T * 1.0 + c_ + d * ((r0 + r1) / 2 * e + gordo * 1.3), t, piedra, (.10, 0, .4, .08), 40))
    return p.suma(nombre or f'brazal_{l}', O, f'{hueso}_{l}', piso=.45, liviana=liviana, **k)
def bronce(O, col=BRONCE, claro=BRONCE_C, hondo_=BRONCE_H, y0=0, y1=1, s0=0): return [(v, t, mez(mez(col, claro, sm(y0, y1, v[:, 1])), hondo_, .5 * sm(.1, .5, rn(v, 30, 5 + s0, 2))), MB, an) for v, t, an in O]
def cuenco(r=.074, h=.046, n=12, agua=.70):
    """Un cuenco de bronce batido, parado en el origen, con su agua. Da las piezas."""
    V, _, T = C.torno([(0, .0), (r * .42, .0), (r * .46, h * .10), (r * .84, h * .48), (r, h * .94), (r * 1.04, h), (r * .97, h * .985), (r * .80, h * .50), (r * .40, h * .16), (0, h * .13)], n); rr = np.hypot(V[:, 0], V[:, 2]); O = [(V, T, mez(mez(BRONCE, BRONCE_C, sm(h * .55, h, V[:, 1])), BRONCE_H, .4 * sm(.1, .5, rn(V, 60, 31, 2))), MB, 40)]
    if agua: v, _, t = C.torno([(0, h * agua), (r * .60, h * agua), (r * (.60 + .36 * agua), h * agua)], n); O.append((v, t, mez(c3(.36, .55, .58), c3(.10, .27, .33), sm(0, r * .8, np.hypot(v[:, 0], v[:, 2]))), (.05, 0, .3, .03), 80))
    return O

def habla_2(p, manos, car, cuelga, cuelga_g=None, asienta=None, solo=None, ritmo=((.6, 1.0), (1.4, .5), (2.4, 1.0), (3.1, .8), (4.3, .6)), largo=1.08):
    """La segunda manera de hablar: otra cadencia y otras manos (`manos(m, 'hablar_2')`), para que no repita siempre la misma."""
    if solo is not None and 'hablar_2' not in solo: return []
    O = M.comunes(p, lambda m, n: manos(m, 'hablar_2'), {**(car or {}), 'ritmo': ritmo, 'largo': largo * (car or {}).get('largo', 1.0), 'habla_y': -(car or {}).get('habla_y', 4.0) * 1.3}, ['hablar'], cuelga, cuelga_g, asienta); O[0]['n'] = 'hablar_2'; return O
def ficha2(nota, alto, peso, oficio, nota_oficio='', mas=None, pelea=False, **k):
    """La ficha de alguien de Sahrim: como la de vecinos.py, con las dos maneras de hablar."""
    d = ficha(nota, alto, peso, oficio, nota_oficio, mas=mas, **k); d['acciones']['hablar'] = [dict(clip='hablar', mezcla=.35), dict(clip='hablar_2', mezcla=.35)]; return d

# ================================================================ la barba larga y lo que va en la palma
def frente_de(m, p, y, x=0.0, ancho=.012):
    """Hasta dónde llega hacia adelante una pieza de la cabeza a la altura `y` (en metros de la cabeza): para apoyar un broche sin que flote."""
    h, Rh, e, loc = CA.marco(p.c, p.kc); q = loc(m.V); k = (np.abs(q[:, 0] - x) < ancho) & (np.abs(q[:, 1] - y) < .010); return float(q[k, 2].max()) if k.any() else .100
def barba_larga(p, campo, tonos, largo=.20, fin=.42, canas=None, bigote=1.0, meta=1000, capas=3, dado=5, fina=2.2, s0=700, ancho=1.0, sale=.014, grueso=1.0, ceniza=.12, muelle=None, patilla=1.34, nudos=2, sube=1.0):
    """Una barba de verdad: nace pegada a la cara (patillas, carrillo, quijada y bajo el labio) y baja en capas de mechones que se juntan. `largo`: lo que cuelga bajo el mentón (m, en la cabeza sin agrandar); `fin`: qué tan ancha termina; `canas`: (color, dónde de -1 a 1 a lo ancho, medio ancho); `sube`: hasta dónde trepa por el carrillo."""
    import al2_cara as A2
    k = CA.Pelo(p.c); h, Rh, e, loc = CA.marco(p.c, p.kc); r = np.random.default_rng(dado); la = {**CARA, **p.rasgos}['largo']; an = {**CARA, **p.rasgos}['ancho']; blancos = []; cq = p.masa(); A2.rostro(cq, p.kc, p.rasgos, False); piel = campo_de(cq); ee = e / 1.15
    def fuera(P, o):
        P = np.array(P); b = P[:, 1] < h((0, -.100 * la, .05))[1]
        if b.any(): d, N = campo(P[b]); P[b] = P[b] + N * np.maximum(o - d, 0)[:, None] * [1, .2, 1]
        return P
    def cerca(P, o): return pega(np.atleast_2d(np.array(P, float)), piel, np.broadcast_to(np.asarray(o, float), (len(np.atleast_2d(P)),)) if np.ndim(o) else o, 18)
    for c_ in range(capas):
        n = 13 - 2 * c_
        for i in range(n):
            a = -1 + 2 * i / (n - 1); t = a * patilla * (1 - .16 * c_); co = math.cos(t); si = math.sin(t); y0 = (-.050 - .040 * co + .013 * c_ * sube * (1 - .55 * co ** 3)) * la; o = n3(si * .0600 * an, y0, .004 + co * .068 + .006 * c_); L = largo * (.36 + .64 * max(0, co) ** 1.5) * (1 + .04 * c_) * r.uniform(.90, 1.08); xf = si * .060 * fin * ancho; z1 = .074 + .010 * c_ + sale * .5
            a0 = cerca([h(o)], -.0030 * e)[0]; b0 = cerca([h(o + [.002 * si, -.016 * la, .002])], (.0050 + .0036 * c_) * e)[0]; P = [a0, b0, h((o[0] * .80 * ancho + xf * .35, o[1] - .016 - L * .40, .55 * o[2] + .45 * z1 + sale * .8)), h((o[0] * .28 + xf * .85, o[1] - L * .76, z1 + sale)), h((xf, o[1] - L, z1 + sale * .6))]; P = fuera(P, (.012 + .008 * c_) * e); g = np.array([.0030, .0112, .0140, .0112, .0030]) * grueso * ee * (1 - .08 * c_)
            k.mechon(P, g, funde=.0045, n=13)
            if canas is not None and abs(abs(a) - canas[1]) < canas[2]: blancos.append(len(k.G) - 1)
    for s in (1, -1):                                                                                   # las patillas: bajan de la sien, por delante de la oreja, hasta la quijada
        for q in range(2): P = cerca([h((x * an, y, z + .011 * q), s) for x, y, z in ((.0720, .0220 - .008 * q, .0040), (.0705, -.0060, .0070), (.0670, -.0320, .0100), (.0600, -.0600 * la, .0150))], n3(.0004, .0016, .0034, .0052) * e); k.mechon(P, np.array([.0022, .0052, .0082, .0100]) * ee * grueso, funde=.0055, n=10)
        for q in range(2):
            P = cerca([h(z, s) for z in ((.0030, (-.0470 - .003 * q) * la, .0920), (.0190, (-.0495 - .004 * q) * la, .0880), (.0345, (-.0610 - .005 * q) * la, .0780))], (.0052 + .0010 * q) * e); P = np.concatenate([P, [h(z, s) for z in ((.0430 + .004 * bigote, (-.0820 - .012 * bigote) * la, .0800), (.0440 + .010 * bigote, (-.0990 - .030 * bigote) * la, .0830))]]); k.mechon(P, np.array([.0062, .0098, .0098, .0076, .0026]) * ee * (1 - .15 * q) * min(1.3, .75 + .25 * bigote), n=11)
    V, N, T, tg, tt = k.malla(.0034); K, Mb = CA.pinta_pelo(V, N, T, tg, tt, *tonos, p.s0 + s0, ceniza=ceniza)
    if canas is not None: m = np.isin(tg - 10, blancos); g = np.clip(.55 + .45 * rn(V, (60, 14, 60), p.s0 + s0 + 7, 2), 0, 1); K = np.where(m[:, None], mez(K, np.asarray(canas[0], float), .85 * g), K)
    A = h((0, -.100 * la, .070)); B = h((0, (-.090 - largo) * la, .080)); A2_, B2 = fuera([A, B], .02); H = p.esq.cadena('pelo_barba', 'Head', np.array([A + (B2 - A) * q for q in np.linspace(0, 1, nudos + 1)])); u = np.clip((V - A) @ (B2 - A) / ((B2 - A) @ (B2 - A)), 0, 1.2); q = loc(V); qj = sm(.0, .030, q[:, 2]) * sm(-.050 * la, -.075 * la, q[:, 1]) * sm(.02, .10, 1 - u); W = p.tabla(len(V), Head=sm(.30, .02, u)); g = np.clip(u * nudos - .45, 0, nudos - 1)
    for i, hb in enumerate(H): W[:, hb] = np.clip(1 - np.abs(g - i), 0, 1) * sm(.02, .30, u)
    if 'quijada' in p.esq.i: W *= (1 - .75 * qj)[:, None]; W[:, p.esq.i['quijada']] += .75 * qj
    cui = np.where(q[:, 1] > -.10, 1.4, 1.0); p.mete('barba', V, N, T, K, Mb, W, meta, 1, 0, cui, .016, .34, piso=.44, fina=fina); anota(p, 'pelo_barba', muelle or dict(rigidez=52, peso=1.0, viento=.14, freno=.5), n=nudos, dureza=.50, freno=2.6, radio=.020, punta=.10); return A, B2
def pelo_bajo(p, tonos, n=18, largo=(.10, .16), y0=.046, desde=62, r=.0066, meta=460, s0=5400, dado=2, ceniza=0, fina=2.0, campo=None):
    """El pelo del calvo: nace debajo de la cinta, de sien a sien por atrás, y cae pegado a la nuca. Quieto con la cabeza (lo que vuela va aparte)."""
    import al2_cara as A2
    k = CA.Pelo(p.c); h, Rh, e, loc = CA.marco(p.c, p.kc); rg = np.random.default_rng(dado); cq = p.masa(); A2.rostro(cq, p.kc, p.rasgos); piel = campo_de(cq)
    for f_ in range(2):
        for i in range(n):
            a = math.radians(desde + (360 - 2 * desde) * (i + .5 * f_ + .25 * rg.random()) / n); si, co = math.sin(a), math.cos(a); L = np.interp(abs(math.degrees(a) - 180), [0, 180 - desde], largo[::-1]) * rg.uniform(.80, 1.15); x, z = si * .082, -.014 + co * .098; P = [h((x * .94, y0, z * .95))]
            for j in range(1, 6): q = j / 5; P.append(pega(h((x * (1.0 + .02 * j), y0 - L * q, z * (1 - .10 * q) - .012 * q))[None], piel, (.0040 + .0035 * f_ + .006 * q) * e, 14)[0] + np.array([math.cos(q * 9 + i), 0, math.sin(q * 9 + i)]) * .0022 * e)
            k.mechon(P, np.array([.0030, r, r, r * .8, r * .22]) * e / 1.15 * rg.uniform(.85, 1.15), funde=.0040, n=12)
    V, N, T, tg, tt = k.malla(.0036); K, Mb = CA.pinta_pelo(V, N, T, tg, tt, *tonos, p.s0 + s0, ceniza=ceniza); return p.mete('pelo', V, N, T, K, Mb, 'Head', meta, 1, 0, None, .016, .34, piso=.44, fina=fina)
PALMA = (.014, .080, .004)
def apoya_rodilla(m, l, w=1.0, mas=(0, 0, 0)):
    """La mano se queda en la rodilla aunque el cuerpo se incline: va encima de lo que ya hacía el brazo, con peso `w` por cuadro."""
    s = 1 if l == 'l' else -1; T, _ = m.mundo(); P = T[:, m.e.i[f'calf_{l}']] + (n3(-.035 * s, .088, -.075) + n3(mas[0] * s, *mas[1:])) * m.p.e; w = np.broadcast_to(np.asarray(w, float), (m.n,)); m.mano(l, P, np.broadcast_to(n3(.95 * s, -.55, -.35), (m.n, 3)), w); m.orienta(f'hand_{l}', np.broadcast_to(punto_mano((.10 * s, -.42, .90), (-.95 * s, .10, -.20)), (m.n, 4)), w); return m
def desde_pecho(m, P, d, g, cierra=.15, pulgar=.1, f_=0):
    """Un lugar del mundo (metros) dicho como los de `M.LUGAR` (desde el pecho, en la figura parada), para el que está sentado: la mano en la rodilla. Se toma en el cuadro `f_`."""
    T, Q = m.mundo(); i = m.e.i['spine_03']; gi = qinv(qmul(Q[f_, i], qinv(m.Q0[i]))); w0 = m.p.w('spine_03', (0, 0, 0)); A = np.stack([m.p.w('spine_03', v) - w0 for v in np.eye(3)], 1); x = np.linalg.solve(A, m.T0[i] + qrot(gi, np.asarray(P, float) - T[f_, i]) - w0); return tuple(x), tuple(qrot(gi, n3(*d))), tuple(qrot(gi, n3(*g))), cierra, pulgar
def en_rodilla(m, l='l', mas=(0, 0, 0)):
    """La mano apoyada en su rodilla (sentado)."""
    s = 1 if l == 'l' else -1; T, _ = m.mundo(); k = T[0, m.e.i[f'calf_{l}']]; x, d, g, a, b = desde_pecho(m, k + (n3(-.035 * s, .088, -.075) + n3(mas[0] * s, *mas[1:])) * m.p.e, (.10 * s, -.42, .90), (-.95 * s, .10, -.20), .22, .1); return (x[0] * s, *x[1:]), (d[0] * s, *d[1:]), (g[0] * s, *g[1:]), a, b
def en_palma(p, l='l', palma=PALMA):
    """Dónde queda (y con qué ejes: x hacia los dedos, y para arriba) lo que va apoyado en la palma, en la postura en que se esculpe."""
    i = p.post.i[f'hand_{l}']; s = 1 if l == 'l' else -1; Rm = qmat(p.Qp[i]); y = Rm[:, 0] * s; x = Rm[:, 1]; return p.Tp[i] + Rm @ (n3(palma[0] * s, *palma[1:]) * p.km * p.e), np.stack([x, y, np.cross(x, y)], 1)
def sostiene(m, l, K, con='spine_03', codo=None, palma=PALMA, cierra=.12, w=1.0):
    """La palma para arriba con algo encima, por un camino: K = [(segundo, lugar de lo que lleva, (hacia dónde los dedos, hacia dónde el pulgar), cuánto se lo inclina hacia la cara en grados)]. Lugares y rumbos en la figura parada; viajan con `con`."""
    s = 1 if l == 'l' else -1; K = list(K)
    if len(K) == 1 or (m.bucle and K[-1][0] < m.D - 1e-6): K.append((m.D, *K[0][1:]))
    P, g = M.traza(m.t, [(k[0], k[1], punto_mano(*k[2])) for k in K]); th = onda(m.t, *[(k[0], k[3] if len(k) > 3 else 0.0) for k in K]); g = qmul(qeje(X_, np.radians(-th)), g); codo = n3(.60 * s, -1.0, -.40) if codo is None else np.asarray(codo, float)
    if con: T, Q = m.mundo(); i = m.e.i[con]; G_ = qmul(Q[:, i], qinv(m.Q0[i])); P = T[:, i] + qrot(G_, P - m.T0[i]); g = qmul(G_, g); codo = qrot(G_, np.broadcast_to(codo, (m.n, 3)))
    m.mano(l, P - np.einsum('fij,j->fi', qmat(g) * n3(s, 1, 1), n3(*palma) * m.p.km * m.p.e), np.broadcast_to(codo, (m.n, 3)), w); m.orienta(f'hand_{l}', g, w); m.dedos(l, cierra, .05); return P, g
LLANA = {'l': ((-.80, .02, .60), (.60, -.06, .80)), 'r': ((.80, .02, .60), (-.60, -.06, .80))}          # la palma que ofrece, los dedos hacia el medio
def cara(p, tono, fina=2.4, **q):
    """La cabeza, con su nivel de cerca."""
    o = p.cara(tono, **q); [setattr(m, 'fina', fina) for m in p.L if m.nombre == 'cara']; return o
def mano(p, l, fina=1.9, **q): m = p.mano(l, **q); m.fina = fina; return m
