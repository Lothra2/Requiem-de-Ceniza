"""El hielo de Hjaldur (2 ene 2027): lo que le creció encima en trescientos inviernos sentado. Lo arma hjaldur.py.

    casca(...)        una cáscara partida en pedazos que encajan: la costra que lo cubre y la capa de foca, dura como una puerta
    marca(...)        el molde del respaldo del trono, que se llevó en la espalda cuando se paró
    barba_hielo(...)  la barba: el agua que le corría por la cara, helada cayendo
    pierna(...)       la rodilla que no dobla
    hacha(...)        la suya de hombre, chica y de hierro, adentro del hielo que le creció

Medidas en metros de la figura de 1,83 (el juego la agranda 2,5 veces al escribirla). Mira a +Z y su izquierda es +X."""
import math, numpy as np
import comun_cuerpos as C
from comun_cuerpos import u_, sm, mez, rn, campo_de, qmat, UNE, QUITA, CRUZA
n3 = lambda *a: np.array(a, float)
def recuerda(nombre, fn, *con):
    """Lo que tarda en esculpirse se guarda en el taller: se vuelve a hacer nada más si cambió alguna de las funciones o medidas de `con`."""
    import hashlib, inspect, os, pickle; k = hashlib.md5('|'.join([inspect.getsource(fn)] + [inspect.getsource(x) if callable(x) else repr(x) for x in con]).encode()).hexdigest(); r = f'{C.TMP}/mallas/{nombre}.pkl'; os.makedirs(os.path.dirname(r), exist_ok=True)
    if os.path.exists(r):
        q, v = pickle.load(open(r, 'rb'))
        if q == k: return v
    v = fn(); pickle.dump((k, v), open(r, 'wb')); return v
def smax(a, b, k): h = np.clip(.5 - .5 * (b - a) / k, 0, 1); return b + (a - b) * h + k * h * (1 - h)
def smin(a, b, k): return -smax(-a, -b, k)
def rejilla(lo, hi, h): X = [np.arange(a, b + h, h) for a, b in zip(lo, hi)]; return X, np.stack(np.meshgrid(*X, indexing='ij'), -1)
def saca(F, lo, h):
    """La malla de un campo en rejilla, con cada cara para afuera."""
    from skimage.measure import marching_cubes
    if not (F.min() < 0 < F.max()): return None
    V, T, _, _ = marching_cubes(F.astype(np.float32), 0.0); V = V * h + lo; T = T[:, ::-1].astype(np.int32); N = C.normales_de(V, T); return V, N, T
def suelto(V, T, minimo=.08):
    """Nada más los pedazos grandes (las migas que deja un corte sobran)."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = len(V); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]]]); _, l = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (n, n)), False); c = np.bincount(l[T[:, 0]], minlength=l.max() + 1); ok = c[l[T[:, 0]]] >= minimo * c.max(); T = T[ok]; us = np.unique(T); g = np.full(n, -1); g[us] = np.arange(len(us)); return V[us], g[T].astype(np.int32)
def casca(fuera, adentro, S, lo, hi, h=.0085, raja=.0035, borde=.007, tuerce=.030, estira=(1, 1, 1), corta=None, s0=0, rugoso=.0035, caras=0, cuanto=(.62, .90), abre=.45):
    """Lo que queda entre dos campos, partido en un pedazo por cada semilla de `S` (m x 3, y si trae cuatro, la cuarta la agranda). Los bordes encajan y van quebrados. `caras`: en cuántos planos se rompió por fuera (sin eso es una almohada). Da una malla por semilla (o None)."""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float); _, P = rejilla(lo, hi, h); sh = P.shape[:3]; Q = P.reshape(-1, 3); a = adentro(Q); ok = np.abs(a) < .16; f = np.full(len(Q), 9.0); q = Q[ok]; f[ok] = np.maximum(fuera(q) + rugoso * rn(q, 21, s0, 3), -a[ok])
    if corta is not None: f[ok] = smax(f[ok], corta(q), borde)
    S = np.asarray(S, float); es = np.asarray(estira, float); w = np.stack([rn(q, 9, s0 + 1 + i, 2) + .45 * rn(q, 27, s0 + 5 + i, 2) for i in range(3)], 1) * tuerce; D = np.stack([np.linalg.norm((q + w - s[:3]) * es, axis=1) - (s[3] if len(s) > 3 else 0) for s in S], 1); L = []; D0 = D + np.array([s[3] if len(s) > 3 else 0 for s in S])
    for i in range(len(S)):
        o = np.delete(D, i, 1).min(1) if len(S) > 1 else np.full(len(q), 9.0); g = (D[:, i] - o) * .5 + raja; g = np.maximum(g, D0[:, i] - S[i][4]) if S.shape[1] > 4 else g; ff = smax(f[ok], g, borde); F = np.full(len(Q), 9.0)
        if caras:
            r = np.random.default_rng(s0 * 7 + i); de = g < 0; A, B = q[de & (np.abs(f[ok]) < h)], q[de & (np.abs(a[ok]) < h * .7)]
            if len(A) > 60 and len(B) > 30:
                c0 = A.mean(0); n0 = u_(c0 - B.mean(0) + 1e-9)
                for j in range(caras): nk = u_(n0 + r.normal(0, abre, 3)); z = (A - c0) @ nk; ff = smax(ff, np.minimum((q - c0) @ nk - np.quantile(z, r.uniform(*cuanto)) + .0022 * rn(q, 26, s0 + 40 + j, 2), a[ok] - .0085), .0022)          # (se quiebra por fuera, pero nunca hasta el otro lado)
        F[ok] = ff; m = saca(F.reshape(sh), lo, h)
        if m is None: L.append(None); continue
        V, T = suelto(m[0], m[2]); L.append((V, C.normales_de(V, T), T) if len(T) > 40 else None)
    return L
def con_carambanos(m, n, largo, r, dado=1, borde=.25, d=(0, -1, 0)):
    """A un pedazo le cuelgan carámbanos del canto de abajo. Da la malla sumada."""
    V, N, T = m; g = np.random.default_rng(dado); d = u_(np.asarray(d, float)); y = V @ d; x = V - y[:, None] * d; L = [m]; el = []; ab = np.nonzero(y > np.quantile(y, 1 - borde))[0]
    for i in g.permutation(ab):
        if len(el) >= n: break
        if all(np.linalg.norm(x[i] - x[j]) > r * 2.0 for j in el): el.append(i); k = g.random() ** 1.6; L.append(carambano(V[i] - d * .016, (largo[0] + (largo[1] - largo[0]) * k), r * (.62 + .5 * k), 5, d + g.normal(0, .05, 3), dado=dado + i))
    o, VV, NN, TT = 0, [], [], []
    for v, n_, t in L: VV.append(v); NN.append(n_); TT.append(t + o); o += len(v)
    return np.concatenate(VV), np.concatenate(NN), np.concatenate(TT).astype(np.int32)
def carambano(a, L, r, lados=5, d=(0, -1, 0), dobla=.06, dado=1):
    """Un carámbano: gordo arriba, con dos nudos, y la punta de agua."""
    g = np.random.default_rng(dado); d = u_(d); x = u_(np.cross(d, n3(.3, .1, 1))); t = np.array([0, .25, .55, .82, 1.0]); P = np.array([np.asarray(a, float) + d * L * k + x * dobla * L * math.sin(k * 2.2) for k in t]); R_ = r * np.array([1.0, .74 + .12 * g.random(), .50 + .10 * g.random(), .24, .05]); v, n, tt, _ = C.tubo_malla(P, R_, lados); return v, n, tt
# ---------------------------------------------------------------- el molde del respaldo: dos postes tallados como trenzas, con su plomo, el tablero con la corona y el travesaño. Se los llevó cuando se paró, menos un pedazo
POSTE, ZT, PASO_T = .300, -.226, .215                                                                  # a cuánto del medio va cada poste, qué tan atrás, y cada cuánto da la vuelta la trenza
ALTO_T, BAJO_T, ROTO_T = 1.930, .960, 1.640                                                            # hasta dónde llega el poste entero, desde dónde, y dónde se quebró el derecho
def trenza3(c, w, x, y0, y1, r=.0275, a=.0300, b=.0165, k=.011, fa=0.0, ru=(.005, 19, 3)):
    """Un poste tallado como la trenza de su gente: tres cabos que se cruzan."""
    n = max(4, int((y1 - y0) / PASO_T * 9)); y = np.linspace(y0, y1, n)
    for i in range(3): t = 2 * np.pi * (y / PASO_T + i / 3) + fa; c.tubo([w(x + a * math.sin(u), q, ZT + b * math.sin(2 * u)) for u, q in zip(t, y)], r, k=k, ru=ru)
CORONA = [[(-.150, -.105), (.150, -.105)], [(-.146, -.050), (.146, -.050)], [(-.150, -.105), (-.168, .110), (-.088, .020), (.0, .150), (.088, .020), (.168, .110), (.150, -.105)], [(-.100, -.078), (-.099, -.077)], [(.0, -.078), (.001, -.077)], [(.100, -.078), (.101, -.077)]]      # la de su casa, tallada en el respaldo: en la espalda le quedó el molde
def corta_en(c, w, x, y, d, l=.11, k=.006): q = w(x, y, ZT); D = u_(w(x + d[0] * .1, y + d[1] * .1, ZT + d[2] * .1) - q); R = np.stack([u_(np.cross(D, n3(.2, .1, 1))), D, np.zeros(3)], 1); R[:, 2] = np.cross(R[:, 0], R[:, 1]); c.caja(q + D * l, (l * 1.3, l, l * 1.3), R, r=.004, k=k, op=QUITA)
# el tablero, arrancado: su contorno (abajo, la mitad que no suelta nunca; arriba, la que se le quiebra) y la raja que lo cruza por el medio de la corona
TABLA_B = [(-.196, 1.120), (-.168, 1.062), (-.112, 1.085), (-.070, 1.030), (-.018, 1.072), (.040, 1.018), (.086, 1.052), (.150, 1.000), (.204, 1.048), (.212, 1.300), (.206, 1.590), (.060, 1.600), (-.120, 1.584), (-.206, 1.560), (-.214, 1.330)]
TABLA_A = [(.128, 1.575), (.262, 1.590), (.268, 1.740), (.262, 1.886), (.150, 1.880), (.112, 1.826), (.142, 1.768), (.090, 1.706), (.124, 1.640)]          # (pegado al poste que quedó entero y roto hacia el medio: centrado detrás de la cabeza, de frente, se leía como un sombrero)
RAJA_T = [(-.260, 1.505), (-.150, 1.424), (-.092, 1.432), (-.010, 1.322), (.052, 1.300), (.118, 1.196), (.160, 1.190), (.260, 1.092)]
def sd_linea(P, L):
    """A cuánto queda cada punto (m x 2) de una línea quebrada, y de qué lado (positivo arriba)."""
    d = np.full(len(P), 1e9); L = np.asarray(L, float)
    for a, b in zip(L[:-1], L[1:]): e = b - a; w = P - a; t = np.clip((w @ e) / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(w - t[:, None] * e, axis=1))
    return d * np.where(P[:, 1] > np.interp(P[:, 0], L[:, 0], L[:, 1]), 1, -1)
def tablero(w, parte, h=.0062, s0=23):
    """Un pedazo del tablero ('arriba' y 'abajo' de la raja, o 'alto', el que se le quiebra en la segunda fase), con la corona en relieve y el borde comido. Da (V, N, T)."""
    Q_ = TABLA_A if parte == 'alto' else TABLA_B; lo, hi = n3(-.27, .96, -.06), n3(.27, 1.92, .05); _, P = rejilla(lo, hi, h); sh = P.shape[:3]; X = P.reshape(-1, 3); q = X[:, :2] + .012 * np.stack([rn(X * [1, 1, .3], 17, s0, 3), rn(X * [1, 1, .3], 17, s0 + 1, 3)], 1); d = sd_poli(q, Q_); g = .019 + .010 * rn(X, 12, s0 + 2, 3) - .010 * sm(-.05, .0, d); F = smax(d, np.abs(X[:, 2] - .004) - g, .010)
    if parte != 'alto':
        r = np.full(len(X), 9.0); ok = (np.abs(X[:, 1] - 1.30) < .22) & (X[:, 2] < .01); c_ = np.full(ok.sum(), 9.0)
        for L in CORONA: L = [(-a, 1.300 + b) for a, b in L]; c_ = np.minimum(c_, np.abs(sd_linea(X[ok][:, :2], L)) if len(L) == 2 else np.min([np.linalg.norm((X[ok][:, :2] - a) - np.clip(((X[ok][:, :2] - a) @ (np.subtract(b, a))) / (np.subtract(b, a) @ np.subtract(b, a)), 0, 1)[:, None] * np.subtract(b, a), axis=1) for a, b in zip(L[:-1], L[1:])], 0))
        r[ok] = np.hypot(c_, X[ok][:, 2] + .020) - .0165; F = smin(F, np.maximum(r, d + .008), .006); u = sd_linea(q, RAJA_T); F = smax(F, (u if parte == 'abajo' else -u) + .0045, .003)
    V, N, T = saca(F.reshape(sh), lo, h); V, T = suelto(V, T, .05)
    if parte == 'abajo': a = math.radians(-5.5); o = n3(.20, 1.05, 0); R = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]); V = (V - o) @ R.T + o + [-.004, -.016, -.016 - .0]; V[:, 2] -= .10 * np.maximum(0, 1.25 - V[:, 1])          # (el de abajo cedió: cuelga un poco más bajo y se abre para afuera)
    O = w(0, 0, ZT); M = np.stack([w(1, 0, ZT) - O, w(0, 1, ZT) - O, w(0, 0, ZT + 1) - O], 1); V = O + V @ M.T; return V, C.normales_de(V, T), T
def marca(c, w, parte='baja', dado=4):
    """Lo que se trajo del respaldo, arrancado: los postes, los travesaños partidos y los gotones con que el hielo lo agarra de la espalda. `w(x, y, z)`: un lugar de la figura de pie, llevado a la espalda (ya ladeado). `parte`: 'baja' (lo que no suelta nunca) o 'alta' (lo que se le quiebra en la segunda fase)."""
    ru, k = (.007, 15, 3), .014; YM = 1.60; g = np.random.default_rng(dado)
    if parte == 'baja':
        trenza3(c, w, POSTE, BAJO_T - .02, YM + .01); trenza3(c, w, -POSTE, BAJO_T + .09, ROTO_T, fa=1.1); corta_en(c, w, -POSTE, ROTO_T, (.55, 1, .25)); corta_en(c, w, POSTE, BAJO_T + .02, (-.5, -1, .3)); corta_en(c, w, -POSTE, BAJO_T + .12, (.6, -1, -.2))
        c.cap(w(-POSTE, 1.512, ZT), w(POSTE, 1.540, ZT), .036, .038, k=k, ru=ru)          # el del medio, entero
        c.cap(w(POSTE - .01, 1.060, ZT), w(.120, .985, ZT - .022), .036, .034, k=k, ru=ru); c.cap(w(.120, .985, ZT - .022), w(-.010, .872, ZT - .046), .034, .026, k=k, ru=ru); c.cap(w(-.010, .872, ZT - .046), w(-.026, .782, ZT - .050), .018, .003, k=.02, ru=ru)      # el de abajo, partido: una mitad le cuelga
        c.cap(w(-POSTE, 1.085, ZT), w(-.165, 1.098, ZT), .035, .030, k=k, ru=ru); corta_en(c, w, -.185, 1.096, (1, .3, .2), .05)
        # los gotones: el hielo que corrió por el canto y lo soldó a la capa. Ninguno del mismo largo
        for i in range(30):
            a = (i + g.uniform(.1, .9)) / 30; x, y = (np.interp(a, [0, .28, .72, 1], [-.290, -.215, .215, .290]), np.interp(a, [0, .10, .28, .72, .90, 1], [1.56, 1.30, 1.06, 1.04, 1.30, 1.56])); l = g.uniform(.035, .085) + .13 * g.random() ** 2.2; z0 = ZT + g.uniform(.006, .040); r = g.uniform(.016, .030); c.tubo([w(x, y + .03, z0), w(x + g.normal(0, .008), y - l * .45, z0 + .012), w(x + g.normal(0, .012), y - l, z0 + .016)], [r, r * .86, r * .34], k=.020, ru=(.004, 22, 5))
        for x in (-.235, -.262, .240, .264): c.tubo([w(x, 1.50, ZT + .02), w(x * 1.02, 1.30, ZT + .050), w(x * 1.01, 1.16 + g.uniform(-.05, .05), ZT + .055)], [.030, .026, .012], k=.025, ru=ru)
    else:
        trenza3(c, w, POSTE, YM - .005, ALTO_T - .02); c.huevo(w(POSTE, ALTO_T - .010, ZT), n3(.070, .018, .070), k=.008); c.huevo(w(POSTE, ALTO_T + .050, ZT), n3(.050, .060, .050), k=.012); c.cap(w(POSTE, ALTO_T + .06, ZT), w(POSTE, ALTO_T + .135, ZT), .040, .016, k=.02, ru=ru)      # el plomo, con la punta para arriba
        c.cap(w(POSTE, ALTO_T - .060, ZT), w(.130, ALTO_T - .056, ZT), .036, .040, k=k, ru=ru); c.cap(w(.130, ALTO_T - .056, ZT), w(.010, ALTO_T - .104, ZT - .012), .040, .032, k=k, ru=ru); corta_en(c, w, .004, ALTO_T - .104, (-1, .15, .3))
        for x in (.235, .15, .09, .045): l = g.uniform(.05, .13); c.tubo([w(x, ALTO_T - .08, ZT), w(x, ALTO_T - .08 - l, ZT)], [.014, .003], k=.014)
    return c
# ---------------------------------------------------------------- la barba
def hilos_barba(q, al_mundo, pecho, dado=5, n=27):
    """Por dónde cae cada chorro: nace adentro del pelo de la quijada, se abre sobre el pecho y se corre a su derecha (se heló con la cabeza vencida para ese lado, y así deja ver el lado del corazón). `pecho(P, m)`: lo saca de la ropa hasta `m`. Da [(camino, grueso, u)]."""
    g = np.random.default_rng(dado); L = []; yc = q['yc']
    for i in range(n):
        u = float(np.clip((i + .5) / n * 2 - 1 + g.normal(0, .02), -1, 1)); co = i % 3; an = u * 1.10; a = al_mundo(n3(50 * math.sin(an), yc + 8 + 34 * u * u, 74 * math.cos(an) + 2 - 10 * u * u)); xc = .152 * u - .052; lar = (.47 - .20 * abs(u + .22) ** 1.6) * (.66 + .50 * g.random()) * (1.0, .80, .58)[co]; m = 12; t = np.linspace(0, 1, m); yy = a[1] - lar * t
        x = a[0] + (xc - a[0]) * sm(.0, .30 / max(lar, .2), t) + .011 * np.sin(t * 7 + i * 1.7); z = a[2] + .016 * np.sin(np.clip(t * 2.2, 0, 1) * np.pi / 2) + (.0, .010, .020)[co] * sm(0, .3, t); P = pecho(np.stack([x, yy, z], 1), .010 + .013 * co); s = P[:, 2].copy(); s[1:-1] = (s[:-2] + s[1:-1] * 2 + s[2:]) / 4; P[:, 2] = s
        r0 = (.0205 - .004 * abs(u)) * (.70 + .62 * g.random()); L.append((P, r0 * (np.interp(t, [0, .07, .22, .55, .80, .94, 1], [.30, .50, .95, 1.0, .72, .36, .12]) + .10 * np.sin(t * 21 + i * 2) * sm(0, .2, t)), u))
    return L
# ---------------------------------------------------------------- el hacha: el palo por +Y desde su punta de abajo (el origen), el filo por +X
LARGO_H, CAB_H = 1.58, 1.335                                                                            # el palo entero, y a qué alto va el medio de la cabeza
FILO_H = [(-.030, .070), (.050, .078), (.125, .120), (.190, .205), (.232, .305), (.300, .215), (.338, .095), (.345, -.030), (.322, -.160), (.268, -.275), (.190, -.350), (.168, -.240), (.128, -.150), (.060, -.092), (-.030, -.074), (-.105, -.050), (-.128, .006), (-.100, .052)]
HIERRO_H = [(-.020, .034), (.055, .040), (.118, .086), (.150, .112), (.172, .040), (.172, -.045), (.146, -.120), (.100, -.072), (.050, -.036), (-.020, -.034)]      # la de él, de hombre, adentro del hielo
def sd_poli(P, Q):
    """Distancia con signo de puntos (m x 2) a un polígono (negativa adentro)."""
    Q = np.asarray(Q, float); A, B = Q, np.roll(Q, -1, 0); d = np.full(len(P), 1e9); s = np.ones(len(P))
    for a, b in zip(A, B):
        e = b - a; w = P - a; t = np.clip((w @ e) / (e @ e), 0, 1); q = w - t[:, None] * e; d = np.minimum(d, (q ** 2).sum(1)); c1, c2, c3_ = P[:, 1] >= a[1], P[:, 1] < b[1], e[0] * w[:, 1] > e[1] * w[:, 0]; s = np.where((c1 & c2 & c3_) | (~c1 & ~c2 & ~c3_), -s, s)
    return s * np.sqrt(d)
def cabeza_h(h=.0060, s0=5):
    """La cabeza de hielo: gorda en el medio, el filo mordido. Da (V, N, T)."""
    lo, hi = n3(-.17, -.40, -.085), n3(.39, .36, .085); _, P = rejilla(lo, hi, h); sh = P.shape[:3]; Q = P.reshape(-1, 3); q2 = Q[:, :2] + .012 * np.stack([rn(Q * [1, 1, .4], 13, s0, 3), rn(Q * [1, 1, .4], 13, s0 + 1, 3)], 1); d = sd_poli(q2, FILO_H); g = .056 * np.clip(-d / .105, 0, 1) ** .62 + .010 * rn(Q, 15, s0 + 2, 3) * sm(.0, -.05, d); F = smax(d, (np.abs(Q[:, 2]) - g) * .8, .006); m = saca(F.reshape(sh), lo, h); V, T = suelto(m[0], m[2]); return V, C.normales_de(V, T), T
