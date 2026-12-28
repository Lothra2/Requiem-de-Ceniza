"""Las calaveras del Páramo: hueso sucio de verdad donde había bolas grises. Un cráneo esculpido (cuencas, pómulos, nariz, dientes, quijada) y con él cinco piezas quietas:
`monton`, `dispersos`, `estacas`, `estaca` y `vela`. Van más grandes que la vida (1,42) para que se lean a doce puntos de ancho.
    $PY calaveras.py craneo [luz] | ver <variante> [luz] | juego | exportar
Escenografía: un solo hueso `root` y un clip `quieto` de un cuadro; el juego las injerta en el libro de piezas. Todo se hunde de 5 a 10 cm bajo el piso.
"""
import sys, math, time, numpy as np
import comun_bestias as cb
from comun_bestias import Barro, Trozo, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa

cm = .01
# ------------------------------------------------------------------ el cráneo, en centímetros: el oído en el origen, mira a +Z (las medidas son las de un cráneo de verdad)
def craneo(roto=None):
    b = Barro(); c = lambda *p: v3(*p) * cm; r = lambda *p: v3(*p) * cm
    # la bóveda: la frente parada, las parietales anchas, el occipital que sale atrás
    b.huevo(c(0, 5.1, -1.2), r(6.8, 6.6, 8.5), k=.02, n='boveda'); b.huevo(c(0, 6.0, 3.5), r(5.3, 5.2, 4.9), k=.040, n='boveda'); b.huevo(c(2.7, 5.9, -3.1), r(4.2, 4.6, 5.0), k=.03, par=True, n='boveda'); b.huevo(c(0, 8.0, -1.6), r(4.9, 4.0, 6.6), k=.040, n='boveda'); b.huevo(c(0, 2.2, -6.2), r(4.8, 3.8, 3.6), k=.03, n='boveda'); b.huevo(c(0, .4, -2.4), r(4.9, 3.0, 5.0), k=.03, n='boveda')
    b.huevo(c(6.6, 2.6, 3.9), r(.8, 2.2, 2.0), k=.026, op='hincha', am=-.0075, par=True)                                                                                            # la sien hundida
    # la cara
    b.huevo(c(0, -1.6, 5.4), r(3.3, 3.4, 3.2), k=.018, n='cara'); b.caja(c(0, 1.6, 5.2), r(3.0, 2.6, 2.4), .012, k=.016, n='cara')
    b.tubo([c(5.0, -.6, 5.7), c(5.25, 1.6, 5.7), c(4.9, 3.5, 6.0)], [.0062, .0052, .0062], k=.008, par=True, n='orbita'); b.tubo([c(4.9, 3.6, 6.0), c(3.1, 4.25, 7.5), c(1.3, 3.95, 8.2), c(0, 3.8, 8.3)], [.0066, .0070, .0072, .0066], k=.020, par=True, n='ceja')
    b.huevo(c(4.5, -.9, 6.1), r(1.75, 1.35, 1.35), ry(gr(35)), k=.012, par=True, n='pomulo'); b.tubo([c(3.0, -.9, 7.3), c(4.4, -.7, 6.9), c(5.4, -.5, 5.4), c(6.35, -.35, 3.4), c(6.65, -.15, 1.6), c(6.3, .1, -.2)], [.0070, .0078, .0072, .0046, .0044, .0058], k=.008, par=True, n='arco')
    b.tubo([c(0, 3.9, 8.0), c(0, 2.5, 8.6), c(0, 1.35, 9.15)], [.0066, .0052, .0046], k=.010, n='nariz'); b.tubo([c(.9, 2.6, 7.9), c(1.35, .6, 8.1), c(1.55, -1.2, 8.1), c(1.1, -2.7, 8.3)], [.0050, .0046, .0050, .0050], k=.010, par=True, n='nariz')
    b.tubo([c(3.25, -4.1, 3.9), c(3.05, -4.1, 6.0), c(2.15, -4.1, 7.9), c(0, -4.1, 8.9), c(-2.15, -4.1, 7.9), c(-3.05, -4.1, 6.0), c(-3.25, -4.1, 3.9)], [.0070, .0074, .0076, .0074, .0076, .0074, .0070], k=.012, n='encia')
    for x, z in ((.45, 9.35), (1.25, 9.15), (2.0, 8.65), (2.62, 7.85), (2.98, 6.95)): b.tubo([c(x, -4.6, z - .1), c(x * .93, -2.6, z - .65)], [.0036, .0020], k=.007, par=True, n='raices')
    b.huevo(c(3.15, 1.62, 7.9), r(2.02, 1.72, 4.1), ry(gr(13)) @ rz(gr(-7)), k=.004, op='-', par=True, n='cuenca'); b.huevo(c(2.1, 1.5, 5.0), r(1.4, 1.3, 2.0), k=.006, op='-', par=True, n='cuenca')
    b.huevo(c(0, -1.45, 9.0), r(1.18, 1.38, 3.2), k=.003, op='-', n='fosa'); b.huevo(c(0, .1, 9.0), r(.62, 1.35, 2.6), k=.003, op='-', n='fosa')
    b.caja(c(0, -5.2, 3.2), r(2.2, 1.6, 4.2), .010, k=.006, op='-', n='paladar'); b.huevo(c(5.2, -1.4, 2.9), r(1.0, 2.6, 2.2), k=.006, op='-', par=True, n='hueco')                  # el paladar y el hueco detrás del pómulo
    b.hueso(c(5.5, -.3, -1.3), c(5.0, -2.6, -.9), .0125, .0055, k=.018, par=True, n='mastoides')
    # las suturas y una rajadura vieja
    b.tubo([c(-5.6, 8.0, 1.4), c(-3.0, 10.9, 1.9), c(0, 11.9, 2.3), c(3.0, 10.9, 1.9), c(5.6, 8.0, 1.4)], [.0006], k=.0016, op='surco', am=.0012); b.tubo([c(0, 11.9, 2.3), c(.2, 12.1, -1.5), c(-.2, 10.9, -6.0), c(0, 8.0, -9.0)], [.0006], k=.0016, op='surco', am=.0012)
    return b
def quijada():
    b = Barro(); c = lambda *p: v3(*p) * cm; r = lambda *p: v3(*p) * cm; U = lambda y, a: [c(4.75, y - .1, 2.4), c(4.2, y, 4.6), c(3.0, y - .1, 6.7), c(1.5, y - .15, 7.9), c(0, y - .2, 8.3), c(-1.5, y - .15, 7.9), c(-3.0, y - .1, 6.7), c(-4.2, y, 4.6), c(-4.75, y - .1, 2.4)]
    b.tubo(U(-6.6, 0), [.0056, .0058, .0062, .0066, .0068, .0066, .0062, .0058, .0056], k=.010, n='cuerpo'); b.tubo(U(-7.9, 0), [.0062, .0060, .0060, .0064, .0070, .0064, .0060, .0060, .0062], k=.016, n='cuerpo'); b.huevo(c(0, -8.4, 8.2), r(1.7, .85, .95), k=.012, n='menton'); b.huevo(c(1.1, -8.7, 7.9), r(.8, .6, .7), k=.010, par=True, n='menton')
    b.lonja(c(4.95, -7.3, 2.2), c(5.45, -1.4, 1.6), .0165, .0125, v3(1, .1, 0), .36, k=.010, par=True, n='rama'); b.huevo(c(5.6, -.55, .9), r(1.1, .55, .6), k=.008, par=True, n='condilo'); b.hueso(c(5.3, -2.0, 2.9), c(5.0, -.1, 3.3), .0055, .0025, k=.010, par=True, n='coronoides'); b.huevo(c(5.4, -.9, 2.2), r(1.2, .75, .62), k=.005, op='-', par=True)
    for x, z in ((.4, 8.75), (1.15, 8.55), (1.9, 8.0), (2.6, 7.2), (3.15, 6.4)): b.tubo([c(x, -6.0, z), c(x, -7.4, z - .1)], [.0033, .0016], k=.006, par=True, n='raices')
    return b
# ------------------------------------------------------------------ la malla económica: los puntos se ponen a mano donde manda la cara (el borde de la cuenca, el pómulo, la encía) y se cosen por su dirección desde el centro
CENTRO = v3(0, 2.4, 1.2)
# B: la bóveda (el punto sale del centro hasta la piel), C: la cara (va a lo más cerca del hueso fino), X: tal cual
MEDIO = [(0, 7.2, 8.2, 'B'), (0, 10.2, 5.6, 'B'), (0, 11.9, .6, 'B'), (0, 11.2, -5.0, 'B'), (0, 7.6, -9.2, 'B'), (0, 2.8, -9.8, 'B'), (0, -1.0, -7.0, 'B'), (0, -2.4, -2.2, 'X'), (0, -2.0, 2.2, 'X'), (0, -4.6, 9.2, 'C'), (0, -3.0, 8.9, 'C'), (0, 3.2, 8.4, 'C'), (0, 4.4, 8.6, 'C')]
LADO = [(3.6, 6.9, 6.9, 'B'), (5.3, 4.2, 4.2, 'B'), (5.8, 1.9, 2.4, 'B'), (6.5, 6.0, 1.4, 'B'), (4.1, 9.7, 3.6, 'B'), (6.2, 8.8, -1.8, 'B'), (3.8, 11.0, -2.0, 'B'), (6.9, 4.4, -2.6, 'B'), (5.0, 8.4, -6.4, 'B'), (5.4, 4.2, -7.2, 'B'), (3.6, 1.0, -8.2, 'B'), (5.8, 1.2, -3.8, 'B'), (3.4, -1.4, -4.6, 'B'),
        (1.6, -4.7, 8.9, 'C'), (2.85, -4.7, 7.4, 'C'), (3.35, -4.6, 5.0, 'C'), (2.2, -2.6, 8.3, 'C'), (3.1, -2.9, 7.2, 'C'), (3.2, -3.0, 5.0, 'C'),                      # la encía y el maxilar
        (3.7, -1.6, 7.3, 'C'), (5.35, 3.9, 6.1, 'C'), (2.9, 4.9, 7.9, 'C'),                                                                                     # bajo la cuenca y la ceja
        (5.2, -2.0, 6.0, 'X'), (6.0, -.5, 5.6, 'X'), (6.9, -.35, 3.4, 'X'), (6.95, .1, 1.0, 'X'), (4.9, -1.5, 3.0, 'X'), (6.1, -.7, -.9, 'X'), (5.0, -3.0, -.8, 'X'), (2.8, -2.3, .4, 'X')]      # el pómulo, el arco y el oído
CUENCA = [(5.05, 1.5, 6.2), (4.55, 2.95, 6.9), (3.2, 3.5, 7.8), (1.75, 2.95, 8.2), (1.2, 1.7, 8.1), (1.75, .3, 8.2), (3.15, -.25, 7.8), (4.55, .25, 6.9)]; HOYO = (2.7, 1.5, 3.4)
CUENCA = [tuple(v3(3.12, 1.6, 0) * [1, 1, 0] + (v3(q) - [3.12, 1.6, 0]) * [1.10, 1.15, 1]) for q in CUENCA]      # (un poco más grandes que las de verdad: a doce puntos de ancho la calavera es sus cuencas)
FOSA = [(0, 1.45, 9.2), (.85, .3, 8.7), (1.42, -1.45, 8.3), (.95, -2.75, 8.5)]; HOYO_N = (0, -1.0, 5.6)      # (la de la nariz se cierra abajo con la espina: el segundo punto de MEDIO)
DENSO = {}
def denso(n):
    """El cráneo y la quijada en fino, con lo hundido de cada punto: de ahí salen la normal, los surcos y el color."""
    if n not in DENSO:
        from scipy.spatial import cKDTree
        b = craneo() if n == 'craneo' else quijada(); V, N, T = b.cocer(.0013); DENSO[n] = (b, V, N, T, cb.hondura(V, N, T, 14), cKDTree(V))
    return DENSO[n]
def boveda():
    if 'boveda' not in DENSO: b = craneo(); q = Barro(); n = b.nom['boveda']; q.A = [b.A[i] for i in n]; DENSO['boveda'] = q
    return DENSO['boveda']
def asienta(P, C):
    """Cada punto puesto a mano, a la piel del hueso: (lugar, normal, hondura)."""
    b, V, N, T, ho, K = denso('craneo'); P = np.asarray(P, float) * cm; Q = P.copy(); M = np.zeros_like(Q); h = np.zeros(len(P)); k = C == 'C'
    if k.any(): i = K.query(P[k])[1]; Q[k] = V[i]; h[k] = ho[i]; M[k] = uni(b.n(Q[k], .0035) + .35 * uni(Q[k] - CENTRO * cm))
    k = C == 'B'
    if k.any(): q = boveda(); O = np.tile(CENTRO * cm, (k.sum(), 1)); d = uni(P[k] - O); Q[k] = O + d * cb.rayos(q.d, O, d, .16, 120)[:, None]; M[k] = q.n(Q[k], .003)
    return Q, M, h
def cose(D):
    """Los triángulos entre puntos repartidos alrededor del centro: el casco convexo de sus direcciones."""
    from scipy.spatial import ConvexHull
    H = ConvexHull(uni(D)); T = H.simplices.astype(np.int32); g = np.cross(D[T[:, 1]] - D[T[:, 0]], D[T[:, 2]] - D[T[:, 0]]); m = (np.einsum('ij,ij->i', np.cross(uni(D)[T[:, 1]] - uni(D)[T[:, 0]], uni(D)[T[:, 2]] - uni(D)[T[:, 0]]), uni(D)[T].mean(1)) < 0); T[m] = T[m][:, ::-1]; return T
def bajo_craneo(fino=0):
    """(V, N, T, hondura, clase) del cráneo de pocos triángulos. clase: 0 hueso, 2 adentro de un hueco. fino: el largo (cm) desde el que un lado de la bóveda se parte."""
    e = np.array([-1, 1, 1.0]); f = lambda L: (np.array([q[:3] for q in L], float), np.array([q[3] if len(q) > 3 else 'C' for q in L])); G = [f(MEDIO), f(LADO), f(LADO), f(CUENCA), f(CUENCA), f(FOSA), f(FOSA[1:])]; G = [(P * (e if i in (2, 4, 6) else 1), C) for i, (P, C) in enumerate(G)]; n = np.cumsum([0] + [len(g[0]) for g in G]); P = np.concatenate([g[0] for g in G]); C = np.concatenate([g[1] for g in G]); m = n[-1]; Q, N, ho = asienta(P, C); P = np.concatenate([P, [HOYO, v3(HOYO) * e, HOYO_N]]); Q = np.concatenate([Q, P[m:] * cm]); N = np.concatenate([N, np.zeros((3, 3))]); ho = np.r_[ho, 0, 0, 0]; C = np.r_[C, ['H'] * 3]; K = np.zeros(len(P)); K[n[3]:m] = 1; K[m:] = 2; D = P - CENTRO; D[m] = D[n[3]:n[4]].mean(0); D[m + 1] = D[m] * e; D[m + 2] = v3(0, -1.0, 8.8) - CENTRO; T = cose(D)
    for _ in range(3 if fino else 0):      # se parte lo largo de la bóveda y lo nuevo va a la piel
        E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); E = E[(C[E] == 'B').all(1)]; E = E[np.linalg.norm(Q[E[:, 0]] - Q[E[:, 1]], axis=1) > fino * cm]
        if not len(E): break
        X, M, h = asienta(CENTRO + (uni(D[E[:, 0]]) + uni(D[E[:, 1]])) * 5, np.full(len(E), 'B')); Q = np.concatenate([Q, X]); N = np.concatenate([N, M]); ho = np.r_[ho, h]; C = np.r_[C, ['B'] * len(X)]; K = np.r_[K, np.zeros(len(X))]; D = np.concatenate([D, X / cm - CENTRO]); T = cose(D)
    M = cb.normales_malla(Q, T); x = np.linalg.norm(N, axis=1) < .5; N[x] = M[x]
    # el borde del hueco va dos veces: hueso afuera, negro adentro
    h = (K[T] == 2).any(1); u = np.unique(T[h]); u = u[K[u] == 1]; de = {int(a): len(Q) + i for i, a in enumerate(u)}; T = T.copy(); T[h] = np.vectorize(lambda a: de.get(int(a), int(a)))(T[h]); Q = np.concatenate([Q, Q[u] - uni(Q[u] - CENTRO * cm) * .0006]); N = np.concatenate([N, N[u]]); ho = np.r_[ho, ho[u]]; K = np.r_[K, np.full(len(u), 2)]; K[K == 1] = 0; return Q, N, T, ho, K
def dientes(arriba=True, faltan=(), n=5, dado=1):
    """Los dientes sueltos: una paleta por diente, con su luz entre uno y otro. (V, N, T)"""
    R = np.random.default_rng(dado); V = []; N = []; T = []; A = np.array([(0, 9.35), (.85, 9.28), (1.65, 8.95), (2.35, 8.35), (2.85, 7.5), (3.15, 6.5), (3.3, 5.4)]) if arriba else np.array([(0, 8.8), (.75, 8.72), (1.5, 8.4), (2.2, 7.85), (2.8, 7.1), (3.3, 6.2), (3.7, 5.2)])
    for s in (1, -1):
        for i in range(n):
            if (i * s if s > 0 else -i - 1) in faltan: continue
            a, b = A[i], A[i + 1]; a = a + (b - a) * .07; b = b - (b - a) * .07; o = uni(v3(-(b - a)[1], 0, (b - a)[0])); o = o if o[2] > 0 or o[0] > 0 else -o; l = (1.05, .95, 1.12, .85, .80)[min(i, 4)] + R.uniform(-.12, .08); y0, y1 = (-4.35, -4.35 - l) if arriba else (-6.15, -6.15 + l * .85); k = len(V); q = [(a[0], y0, a[1]), (b[0], y0, b[1]), (mez(b[0], a[0], .12), y1, mez(b[1], a[1], .12) - .12), (mez(a[0], b[0], .12), y1 + (.05 if arriba else -.05), mez(a[1], b[1], .12) - .12)]; V += [v3(*p) * [s, 1, 1] * cm for p in q]; N += [uni(o * [s, 1, 1] + v3(*w) * [s, 1, 1]) for w in ((-.35, 0, 0), (.35, 0, 0), (.35, -.2, 0), (-.35, -.2, 0))]; T += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
    V, N, T = np.array(V), np.array(N), np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m = (g * N[T[:, 0]]).sum(1) < 0; T[m] = T[m][:, ::-1]; return V, N, T
# ------------------------------------------------------------------ los demás huesos (en centímetros, sueltos y derechos)
def largo(L=44.0, cabeza=True, lados=5):
    """Un hueso largo por anillos: la caña fina apenas curva, los dos bultos de la rodilla y, si es un fémur, el cuello con su bola. (V, N, T, hondura), a lo largo de +Y desde el origen."""
    f = [(0, 1.5, 1.5, 0), (.018, 3.3, 2.7, 0), (.065, 3.6, 2.9, 0), (.13, 2.2, 1.9, .1), (.26, 1.5, 1.5, .5), (.50, 1.38, 1.42, 1.0), (.74, 1.5, 1.5, .7), (.88, 2.1, 1.9, .2), (.955, 3.0, 2.3, 0), (1.0, 1.7, 1.5, 0)]; an = np.arange(lados) * 2 * math.pi / lados + .3; V = np.concatenate([np.stack([(np.cos(an) * a * (1 + .16 * np.cos(2 * an) * (a > 2.4))) + (.9 * u if cabeza and u > .9 else 0), np.full(lados, u * L), np.sin(an) * b + c], 1) for u, a, b, c in f]); m = len(f)
    T = [q for i in range(m - 1) for k in range(lados) for q in ((i * lados + k, (i + 1) * lados + k, (i + 1) * lados + (k + 1) % lados), (i * lados + k, (i + 1) * lados + (k + 1) % lados, i * lados + (k + 1) % lados))] + [(0, k, k + 1) for k in range(1, lados - 1)] + [((m - 1) * lados, (m - 1) * lados + k + 1, (m - 1) * lados + k) for k in range(1, lados - 1)]; ho = np.repeat([.2, .5, .5, -.3, -.1, .0, -.1, -.3, .4, .2], lados)
    if cabeza:
        n = len(V); e = eje((-.72, .69, .06)); c0 = v3(.2, .925 * L, 0); an = np.arange(5) * 2 * math.pi / 5; R = [(0, 1.7), (2.6, 1.35), (3.7, 2.35), (5.3, 2.5), (6.7, 1.3)]; V = np.concatenate([V] + [c0 + e[2] * z + (np.cos(an)[:, None] * e[0] + np.sin(an)[:, None] * e[1]) * r for z, r in R]); T += [q for i in range(4) for k in range(5) for q in ((n + i * 5 + k, n + i * 5 + (k + 1) % 5, n + i * 5 + 5 + (k + 1) % 5), (n + i * 5 + k, n + i * 5 + 5 + (k + 1) % 5, n + i * 5 + 5 + k))] + [(n + 20, n + 20 + k, n + 21 + k) for k in range(1, 4)]; ho = np.r_[ho, np.repeat([0, -.5, .1, .5, .5], 5)]
    V = V * cm; T = np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ce = V[T].mean(1); r = ce - np.stack([np.where(ce[:, 0] < -.012, ce[:, 0] * .7, 0), ce[:, 1], 0 * ce[:, 0]], 1); return V, cb.normales_malla(V, T) if (g * r).sum() > 0 else -cb.normales_malla(V, T), T if (g * r).sum() > 0 else T[:, ::-1].copy(), ho
def vertebra():
    """El carrete con sus dos aletas y la espina: (V, N, T, hondura), en metros, el eje a lo largo de Y."""
    an = np.arange(6) * math.pi / 3 + .26; f = [(-1.25, 2.05), (0, 1.62), (1.25, 2.0)]; V = np.concatenate([np.stack([np.cos(an) * r * 1.12, np.full(6, y), np.sin(an) * r * .92], 1) for y, r in f]); T = [q for i in range(2) for k in range(6) for q in ((i * 6 + k, i * 6 + 6 + k, i * 6 + 6 + (k + 1) % 6), (i * 6 + k, i * 6 + 6 + (k + 1) % 6, i * 6 + (k + 1) % 6))] + [(0, k, k + 1) for k in range(1, 5)] + [(12, 13 + k, 12 + k) for k in range(1, 5)]; ho = np.repeat([.6, -.5, .6], 6)
    for a, b, r in (((.8, .2, -1.2), (4.7, .9, -2.3), .75), ((-.8, .2, -1.2), (-4.7, .9, -2.3), .75), ((0, .2, -1.0), (0, -1.4, -5.6), .85)): W, M, F = cb.cono(v3(*a), v3(*b), r, 3, curva_=(0, .25, -.2)); T += (F + len(V)).tolist(); V = np.concatenate([V, W]); ho = np.r_[ho, np.full(len(W), .3)]
    V = V * cm; T = np.array(T, np.int32); return V, cb.normales_malla(V, T), T, ho
def pelvis():
    """La cadera entera, que tirada de espaldas se lee por sus dos alas abiertas y los dos ojos de abajo."""
    b = Barro(); c = lambda *p: v3(*p) * cm; q = dict(par=True); b.lonja(c(0, 6.5, -4.6), c(0, -2.0, -6.2), .044, .020, v3(0, .1, 1), .42, k=.014); b.lonja(c(6.2, 1.0, .2), c(9.6, 9.0, -1.4), .030, .058, v3(-.72, .22, .66), .15, k=.018, **q); b.tubo([c(12.0, 4.6, 5.0), c(13.4, 8.6, 2.6), c(12.2, 12.6, -1.0), c(8.6, 13.2, -4.2), c(4.6, 9.2, -6.2)], [.0085, .0100, .0105, .0095, .0090], k=.014, **q); b.hueso(c(4.4, 7.6, -5.4), c(6.6, 2.0, -1.0), .016, .018, k=.02, **q)
    b.huevo(c(7.4, -1.2, .8), v3(3.4, 3.4, 3.2) * cm, k=.016, **q); b.hueso(c(6.4, -1.8, 2.4), c(.7, -4.4, 5.0), .0125, .0125, k=.012, **q); b.huevo(c(0, -5.0, 5.0), v3(1.6, 2.2, 1.1) * cm, k=.010); b.hueso(c(7.0, -3.0, -.4), c(5.2, -9.4, -.6), .0175, .0165, k=.014, **q); b.hueso(c(5.2, -9.4, -.4), c(1.0, -6.4, 4.6), .0095, .0090, k=.012, **q); b.huevo(c(10.0, -1.4, 1.6), v3(2.7, 2.7, 2.7) * cm, k=.004, op='-', **q); return b
HUESO = {}
def hueso(n, puntos, h=.0022):
    """Un hueso suelto con pocos puntos: (V, N, T, hondura)."""
    k = (n, puntos)
    if k not in HUESO:
        if n == 'quijada': b, V, N, T, ho, _ = denso('quijada')
        else: b = pelvis(); V, N, T = b.cocer(h); ho = cb.hondura(V, N, T, 10)
        X, M, F, D = cb.pareja(V, N, T, puntos, None, dict(h=ho)); HUESO[k] = (X, M, F, D['h'].ravel())
    return HUESO[k]
def costilla(largo=.24, cierra=1.0, ancho=.0125, n=6, rota=0.0):
    """Un arco chato que sale de la columna (0, 0, 0), se abre hacia +X y vuelve adelante y abajo. rota: cuánto le falta en la punta."""
    t = np.linspace(0, 1 - rota, n); a = mez(-.35, 2.45 * cierra, t); r = largo * .42; P = np.stack([r * (np.sin(a) + .34) * 1.05, -.30 * largo * t ** 1.4, r * (.94 - np.cos(a))], 1); V, N, T, U, A = cb.cordon(P, [ancho * .85, ancho, ancho * 1.05, ancho * (.95 if rota else .7)], 4, chato=.62, arriba=(1, .1, 0), punta=True); return V, N, T, U

# ------------------------------------------------------------------ la pintura: hueso viejo que lleva años en el barro
C = {k: hexa(v) for k, v in dict(hueso='#756848', claro='#8d7f5b', pardo='#463522', hondo='#251b12', barro='#2a2119', verdin='#41432e', negro='#080605', diente='#93845f', sarro='#5a472e', madera='#40372b', madera2='#231d16', corte='#6b5b42', soga='#57482f', trapo='#3b2c27', trapo2='#2c2b28', cuero='#38281d', cuero2='#54402f', pelo='#15110e', sebo='#857652', sebo2='#5f5136').items()}
def capa(c, d, k): k = np.clip(np.broadcast_to(np.asarray(k, float), (len(c),)), 0, 1)[:, None]; return c * (1 - k) + np.asarray(d) * k
def tono(q, n): return np.tile(np.asarray(q, float), (n, 1))
def pinta(V, N, ho, dado=0, sucio=.5, suelo=.10):
    """Marfil sucio arriba, pardo donde estuvo contra la tierra, negro en lo hundido. Se pinta ya puesto: la mancha sabe dónde queda el piso. Cada hueso con su tono: unos más lavados, otros más quemados por el barro."""
    r = np.random.default_rng(100 + dado); t = r.uniform(-1, 1); n1, n2, n3 = ru(V + dado * 3.7, 15, 3, 11), ru(V + dado * 1.9, 42, 2, 12), ru(V + dado * 5.1, 8, 2, 13); c = tono(C['hueso'] * (1 + .12 * t) * [1, 1 - .02 * t, 1 - .07 * t], len(V)); c = capa(c, C['claro'] * (1 + .08 * t), .80 * sua(.0, .8, N[:, 1] + .45 * n1)); c = capa(c, C['pardo'], (.40 + .5 * sucio) * sua(.30, -.45, N[:, 1] + .4 * n1)); c = capa(c, C['pardo'], (.45 + .6 * sucio) * sua(.02, .40, n1)); c = capa(c, C['hondo'], (.25 + .6 * sucio) * sua(.22, .55, n3)); c = capa(c, C['verdin'], .75 * sucio * sua(.10, .5, n2 - .3 * n1) * sua(-.3, .5, N[:, 1])); c = capa(c, C['hondo'], .85 * np.clip(-ho * 1.5, 0, 1)); c = capa(c, C['claro'] * 1.06, .30 * np.clip(ho, 0, 1)); c = capa(c, C['barro'], .85 * sua(suelo, -.01, V[:, 1] + .03 * n1)); return np.clip(c * (1 + .12 * n2)[:, None], 0, 1)
class Pieza:
    """Lo que lleva una variante: trozos puestos en su lugar, con su grupo."""
    def __init__(s, grupo): s.g, s.L = grupo, []
    def pon(s, V, N, T, col, mat=(.72, 0, 0, 0), n='hueso'):
        ok = ~(V[T][:, :, 1] < -.095).all(1); T = np.asarray(T)[ok]      # (lo que queda del todo enterrado no se guarda)
        u = np.zeros(len(V), bool); u[T.ravel()] = True; ix = np.cumsum(u) - 1; V, N, T = V[u], N[u], ix[T].astype(np.int32); f = lambda x: np.asarray(x, float)[u] if np.ndim(x) == 2 else x; g = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * uni(N)[T].sum(1)).sum(1) < 0; T[g] = T[g][:, ::-1]      # (el sentido del triángulo dice lo mismo que su normal, o el motor la da vuelta)
        s.L.append(Trozo(V, N, T, np.clip(f(col), 0, 1), f(mat), *cb.pegado(len(V), 0), grupo=s.g, nombre=n)); return s
    def hueso(s, q, R, o, k=1.25, dado=0, sucio=.5, n='hueso'): V, N, T, ho = q; V, N = V * k @ np.asarray(R).T + v3(o), N @ np.asarray(R).T; return s.pon(V, N, T, pinta(V, N, ho, dado, sucio), n=n)
    def calavera(s, o, giro=0, cabeceo=0, ladeo=0, fino=0, k=1.42, boca=None, faltan=(), hoyo=None, dado=0, sucio=.5, quijada=52, R=None, dn=5):
        """`o`: dónde va el oído. giro, cabeceo (la barbilla abajo) y ladeo en grados. boca: cuánto cuelga la quijada (None: no tiene). hoyo: una dirección (cm) por donde la rompieron."""
        R = ry(gr(giro)) @ rx(gr(cabeceo)) @ rz(gr(ladeo)) if R is None else R; o = v3(o); V, N, T, ho, K = bajo_craneo(fino); va = lambda V, N: (V * k @ R.T + o, N @ R.T)
        if hoyo is not None:      # el golpe: un punto de la bóveda se hunde y su alrededor va negro por dentro
            i = int(np.argmax(uni(V / cm - CENTRO) @ uni(v3(hoyo) - CENTRO) - 9 * (K == 2))); t = (T == i).any(1); u = np.unique(T[t]); u = u[u != i]; de = {int(a): len(V) + j for j, a in enumerate(u)}; T = T.copy(); T[t] = np.vectorize(lambda a: de.get(int(a), int(a)))(T[t]); V = np.concatenate([V, V[u] - uni(V[u] - CENTRO * cm) * .003]); V[i] = mez(V[i], CENTRO * cm, .45); N = np.concatenate([N, N[u]]); ho = np.r_[ho, ho[u]]; K = np.r_[K, np.full(len(u), 2)]; K[i] = 2; ho[u] = .6
        p = V / cm; x = np.abs(p[:, 0]); W, M = va(V, N); c = pinta(W, M, ho, dado, sucio); c = capa(c, C['hondo'], .62 * sua(2.6, 1.0, np.hypot((p[:, 1] - 1.6) * .8, (p[:, 2] - 2.9) * .75)) * sua(4.2, 5.2, x) * (p[:, 2] < 5.0)); c = capa(c, C['negro'], .90 * ((x > 4.2) & (np.abs(p[:, 1] + 1.6) < .4) & (np.abs(p[:, 2] - 3.0) < .5))); c = capa(c, C['hondo'], .8 * sua(-1.2, -2.2, p[:, 1]) * (p[:, 2] < 3.6)); c = capa(c, C['negro'], K == 2); m = np.tile([.70, 0, 0, 0], (len(V), 1)); m[K == 2, 0] = .95; s.pon(W, M, T, c, m, 'craneo')
        Vd, Nd, Td = dientes(True, faltan, dn, dado); W, M = va(Vd, Nd); a = (Vd[:, 1] / cm + 4.35) / -1.05; s.pon(W, M, Td, capa(capa(tono(C['diente'], len(W)), C['sarro'], .9 * sua(.5, 0, a)), C['pardo'], .5 * (ru(W, 60, 2, dado) > .1)), (.42, 0, 0, 0), 'dientes')
        if boca is not None: s.quijada_suelta(None, (R, o, k, boca), dado, sucio, quijada, faltan)
        return s
    def quijada_suelta(s, o, puesta=None, dado=0, sucio=.5, puntos=52, faltan=(), R=None, k=1.42):
        """La quijada en su sitio (abierta `boca` grados) o tirada por ahí."""
        V, N, T, ho = hueso('quijada', puntos); Vd, Nd, Td = dientes(False, faltan, 5, dado + 9)
        if puesta: Rc, oc, k, boca = puesta; B = rx(gr(boca)); e = v3(0, -.6, 1.0) * cm; f = lambda V, N: (((V - e) @ B.T + e) * k @ Rc.T + oc, N @ B.T @ Rc.T)
        else: f = lambda V, N: (V * k @ R.T + v3(o), N @ R.T)
        W, M = f(V, N); s.pon(W, M, T, pinta(W, M, ho, dado + 3, sucio), n='quijada'); W, M = f(Vd, Nd); s.pon(W, M, Td, capa(tono(C['diente'], len(W)), C['sarro'], .8 * (np.arange(len(W)) % 4 < 2)), (.42, 0, 0, 0), 'dientes'); return s
    def costilla(s, R, o, k=1.0, dado=0, sucio=.5, **q): V, N, T, U = costilla(**q); V, N = V * k @ np.asarray(R).T + v3(o), N @ np.asarray(R).T; return s.pon(V, N, T, pinta(V, N, .5 * np.sin(U * 3.14) - .1, dado, sucio), n='costilla')
    def barro(s, rx_, rz_, alto, n=9, dado=0, o=(0, 0), hunde=.09):
        """El montículo de tierra que junta la pieza con el suelo: una loma baja que se mete bajo el piso en el borde."""
        A = np.arange(n) * 2 * math.pi / n; V = [v3(o[0], alto, o[1])]; [V.append(v3(o[0] + math.cos(a + j * .28) * rx_ * r * (1 + .13 * math.sin(3 * a + dado) + .07 * math.sin(5 * a + 2 * dado)), y, o[1] + math.sin(a + j * .28) * rz_ * r * (1 + .12 * math.cos(2 * a + dado * 2) + .06 * math.cos(5 * a)))) for j, (r, y) in enumerate(((.46, alto * .86), (.80, alto * .36), (1.0, -hunde * .35), (1.12, -hunde))) for a in A]; V = np.array(V); V[:, 1] += .22 * alto * ru(V, 11, 2, 40 + dado) * (V[:, 1] > -.06); T = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [t for j in (0, 1, 2) for i in range(n) for t in ((1 + j * n + i, 1 + j * n + n + i, 1 + j * n + n + (i + 1) % n), (1 + j * n + i, 1 + j * n + n + (i + 1) % n, 1 + j * n + (i + 1) % n))]; T = np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T[g[:, 1] < 0] = T[g[:, 1] < 0][:, ::-1]; N = cb.normales_malla(V, T); return s.pon(V, N, T, tono(C['barro'], len(V)) * (1 + .30 * ru(V, 22, 2, 41 + dado))[:, None], (.62, 0, 0, 0), 'barro')

# ------------------------------------------------------------------ las cinco piezas
def hacia(d): """El giro que lleva el eje Y de un hueso a la dirección d."""; return eje(uni(v3(d))).T @ rx(gr(90))
def arco(g, sube=90, tuerce=0): """El giro de una costilla que sale hacia g (grados) y se levanta."""; return ry(gr(g)) @ rx(gr(-sube)) @ ry(gr(tuerce))
def monton():
    """Nueve cráneos apilados con intención (alguien los acomodó: miran al que llega), con costillas y fémures metidos entre medio."""
    s = Pieza(1); s.barro(.50, .44, .12, 11, 1)
    s.calavera((-.215, .092, .175), -38, -20, 12, dado=1, sucio=.7, faltan=(1, -3)); s.calavera((.015, .050, .30), 10, -27, -9, fino=4.4, dado=2, sucio=.55, faltan=(-1, 2, 3)); s.calavera((.235, .080, .165), 47, -18, 20, dado=3, sucio=.5, faltan=(0, 1)); s.calavera((.320, .085, -.075), 118, -6, -12, dado=4, sucio=.9, hoyo=(5, 8, -2)); s.calavera((-.330, .120, -.055), -66, -4, 74, dado=5, sucio=.9); s.calavera((.05, .075, -.21), 166, 0, 12, dado=9, sucio=.8)
    s.calavera((-.128, .268, .070), -21, -21, 15, dado=6, sucio=.45, hoyo=(-3, 11, 3), faltan=(-2,)); s.calavera((.118, .236, .085), 31, -26, -34, fino=4.4, dado=7, sucio=.4, faltan=(2, -4)); s.calavera((-.028, .440, -.020), 6, -19, -8, fino=3.6, dado=8, sucio=.3, boca=15, faltan=(-1,))
    s.hueso(largo(44), hacia((.86, .42, -.16)), (-.46, .03, .06), 1.45, 3, .6, 'femur'); s.hueso(largo(44), hacia((-.40, .80, -.28)), (.30, .02, -.02), 1.45, 4, .5, 'femur'); s.hueso(largo(36, False), hacia((-.93, .16, .32)), (.10, .055, .415), 1.35, 5, .7, 'femur')
    s.quijada_suelta((.395, .100, .345), R=ry(gr(74)) @ rx(gr(-5)) @ rz(gr(6)), dado=2, sucio=.75, puntos=44, faltan=(1, 2))
    for o, g, t, d in (((-.40, -.03, .14), 205, 10, 1), ((-.43, -.05, .02), 188, -14, 2), ((.44, -.03, -.16), 12, 12, 3), ((.40, -.04, -.26), 24, -8, 4)): s.costilla(arco(g, 82, t), o, 1.35, d, .6, n=6, rota=.14 * (d % 2))
    return s
# --- madera, trapo, pelo y sebo
def estaca_(s, base, alto, tuerce, r=.036, dado=0, punta=True, n=9, lados=6, ramas=2):
    """Una rama descortezada a hachazos: torcida, con nudos, muñones y la punta afilada. Devuelve f(u): el lugar a lo largo (u de 0 el piso a 1 la punta)."""
    d = np.random.default_rng(200 + dado); x, z = base; P = [v3(x - tuerce[0] * .10, -.10, z - tuerce[1] * .10)] + [v3(x + tuerce[0] * u + .042 * d.uniform(-1, 1) * (0 < i < 5), alto * u, z + tuerce[1] * u + .042 * d.uniform(-1, 1) * (0 < i < 5)) for i, u in enumerate((0, .2, .42, .64, .84, .97 if punta else 1.0))] + ([v3(x + tuerce[0], alto, z + tuerce[1])] if punta else []); K = cb.curva(P, n); w = np.interp(np.linspace(0, 1, n), [0, .15, .8, .93, 1], [1.20, 1.0, .74, .60, .10 if punta else .6]) * r * (1 + .20 * d.uniform(-1, 1, n) * (np.arange(n) < n - 1)); V, N, T, U, A = cb.cordon(K, w, lados); V = V + N * (.22 * r * ru(V * [1, .5, 1], 23, 2, 210 + dado) * (U < .97))[:, None]; N = uni(cb.normales_malla(V, T) + .35 * N); g = ru(np.stack([np.cos(A) * .05, V[:, 1] * .30, np.sin(A) * .05 + dado], 1), 40, 2, 211); c = capa(tono(C['madera'], len(V)), C['madera2'], .9 * sua(-.05, .30, g)); c = capa(c, C['corte'], .55 * sua(.1, .45, -g)); c = capa(c, C['corte'] * 1.1, .9 * sua(.90, .97, U) * punta); c = capa(c, C['verdin'], .6 * sua(.45, .05, U) * sua(-.1, .4, ru(V, 20, 2, 212))); c = capa(c, C['barro'], sua(.12, .0, V[:, 1])); s.pon(V, N, T, c, (.80, 0, 0, 0), 'madera')
    q = lambda u: np.stack([np.interp(u * alto, K[:, 1], K[:, k]) for k in range(3)], -1)
    for i in range(ramas): u = (.33, .60, .47)[i] + d.uniform(-.05, .05); a = d.uniform(0, 6.28); o = q(u); h = v3(math.sin(a), .55 + .4 * d.uniform(), math.cos(a)); W, M, F = cb.cono(o + h * r * .3, o + uni(h) * r * d.uniform(2.6, 4.2), r * .55, 3); s.pon(W, M, F, capa(tono(C['madera2'], len(W)), C['corte'], (np.arange(len(W)) >= len(W) - 1) * .8), (.8, 0, 0, 0), 'madera')
    return q
def cunas(s, x, z, r, n=3, dado=0):
    """Las piedras que alguien le acuñó al pie para que no se caiga."""
    d = np.random.default_rng(270 + dado)
    for i in range(n): a = 2 * math.pi * (i + d.uniform(-.2, .2)) / n; k = d.uniform(.8, 1.25); V, N, T = cb.esfera(3, 5); V = V * v3(.075, .050, .058) * k * (1 + .22 * ru(V * .05, 40, 1, 271 + i + dado))[:, None] @ ry(a + d.uniform(-1, 1)).T @ rx(d.uniform(-.4, .4)).T + v3(x + math.sin(a) * r, .004, z + math.cos(a) * r); N = cb.normales_malla(V, T); s.pon(V, uni(N), T, capa(tono(hexa('#4a4c4e'), len(V)) * (1 + .2 * ru(V, 30, 2, 272))[:, None], C['barro'], .8 * sua(.03, -.02, V[:, 1])), (.7, 0, 0, 0), 'barro')
def vuelta(s, c, eje_, r, alto=.020, col='soga', dado=0, n=7): V, N, T = cb.anillo(v3(c), eje_, r, r, alto, .007, n, (1, 0, .2)); return s.pon(V, N, T, tono(C[col], len(V)) * (1 + .25 * ru(V, 70, 2, 220 + dado))[:, None], (.85, 0, 0, 0), 'soga')
def jiron(s, o, cae, lado, ancho, col, dado=0, n=5, onda=.02, punta=.35):
    """Una tira de trapo mojado que cuelga: `cae` (vector entero), con la punta rota."""
    d = np.random.default_rng(230 + dado); o, cae, l = v3(o), v3(cae), uni(v3(lado)); no = uni(np.cross(l, cae)); V = []; U = []
    for i in range(n): u = i / (n - 1); w = ancho * (1 - (1 - punta) * u ** 1.6) * (1 + .2 * d.uniform(-1, 1)); c = o + cae * u + no * onda * math.sin(u * 5 + dado) + l * .4 * onda * math.sin(u * 3.1 + dado * 2); V += [c - l * w / 2 + no * .010 * d.uniform(-1, 1), c + l * w / 2 + cae * .06 * d.uniform(-1, 1) * (i == n - 1)]; U += [u, u]
    V = np.array(V); U = np.array(U); T = np.array([t for i in range(n - 1) for t in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32); N = uni(cb.normales_malla(V, T) + .30 * l * np.tile([-1, 1], n)[:, None]); c = capa(tono(C[col], len(V)), C[col] * .45, sua(.2, 1, U)); return s.pon(V, N, T, c * (1 + .25 * ru(V, 40, 2, 231))[:, None], (.88, 0, 0, 0), 'trapo')
def seca():
    """La cabeza que todavía tiene la piel: cuero seco pegado al hueso, los párpados hundidos, la boca abierta. En centímetros del cráneo."""
    b = craneo(); q = quijada(); c = lambda *p: v3(*p) * cm; r = lambda *p: v3(*p) * cm; b2 = Barro(); n = b.nom['boveda'] + b.nom['cara'] + b.nom['ceja'] + b.nom['pomulo'] + b.nom['orbita']; b2.A = [b.A[i].copy() for i in n]; b2.L, b2.LH = b.L, b.LH
    b2.huevo(c(3.15, 1.62, 5.4), r(2.2, 1.9, 1.9), k=.010, par=True); b2.huevo(c(3.1, 1.5, 7.9), r(1.75, 1.25, 1.7), ry(gr(13)) @ rz(gr(-9)), k=.006, op='-', par=True)                                             # el ojo hundido detrás del párpado
    b2.tubo([c(0, 3.6, 8.3), c(0, 1.6, 9.4), c(0, -1.0, 10.4), c(0, -1.8, 9.9)], [.0055, .0060, .0085, .0060], k=.012); b2.huevo(c(1.05, -1.5, 9.2), r(.75, .70, 1.0), k=.008, par=True)                         # la nariz afilada
    e = c(0, -.6, 1.0); B = rx(gr(17)); g = lambda p: (B @ (v3(*p) * cm - e) + e)
    b2.tubo([g((4.9, -1.5, 1.9)), g((4.9, -7.0, 2.2)), g((3.7, -7.8, 5.6)), g((0, -8.3, 8.4)), g((-3.7, -7.8, 5.6)), g((-4.9, -7.0, 2.2)), g((-4.9, -1.5, 1.9))], [.012, .012, .0125, .014, .0125, .012, .012], k=.014); b2.huevo(g((0, -8.3, 8.4)), r(1.7, 1.2, 1.2), k=.012)
    b2.lonja(c(4.7, -1.0, 5.4), g((4.3, -6.8, 4.2)), .016, .016, v3(1, 0, .25), .30, k=.012, par=True); b2.tubo([c(2.7, -4.0, 7.6), c(1.5, -3.7, 9.2), c(0, -3.55, 9.7), c(-1.5, -3.7, 9.2), c(-2.7, -4.0, 7.6)], [.0045, .0050, .0055, .0050, .0045], k=.008)
    b2.tubo([g((2.6, -6.6, 7.4)), g((1.4, -6.8, 8.7)), g((0, -6.9, 9.2)), g((-1.4, -6.8, 8.7)), g((-2.6, -6.6, 7.4))], [.0045, .0050, .0055, .0050, .0045], k=.008); b2.huevo((c(0, -4.2, 8.0) + g((0, -6.4, 7.6))) / 2, r(2.5, 1.75, 3.6), rx(gr(8)), k=.006, op='-', n='boca')
    b2.hueso(c(0, -2.0, -2.2), c(0, -10.5, -2.6), .050, .043, k=.020); b2.huevo(c(6.9, .6, -.6), r(.7, 1.7, 1.1), k=.006, par=True); b2.huevo(c(0, 6.1, -2.4), r(7.7, 7.2, 8.9), k=.006, n='pelo'); b2.huevo(c(0, 2.4, -7.0), r(6.4, 6.4, 4.2), k=.012, n='pelo'); return b2
def cabeza_seca(s, o, giro, cabeceo=0, ladeo=0, k=1.42, puntos=190, dado=0, viento=(-.35, .1)):
    R = ry(gr(giro)) @ rx(gr(cabeceo)) @ rz(gr(ladeo)); o = v3(o); b = seca(); V, N, T = b.cocer(.0019); ho = cb.hondura(V, N, T, 10); p = V / cm; e = v3(0, -.6, 1.0); B = rx(gr(17)); ca = sua(3.0, 6.0, p[:, 2]) * sua(9, 5, p[:, 1]) * sua(-11, -7, p[:, 1]); pe = (b.cual(V, [['pelo'], [n for n in b.nom if n not in ('pelo', 'boca')] ])[0] == 0) * 1.0 if False else sua(.35, -.05, np.minimum(np.linalg.norm((V - v3(0, 6.1, -2.4) * cm) / (v3(7.7, 7.2, 8.9) * cm), axis=1), np.linalg.norm((V - v3(0, 2.4, -7.0) * cm) / (v3(6.4, 6.4, 4.2) * cm), axis=1)) * 12 - 12.0)
    ojo = sua(1.9, 1.2, np.sqrt(((np.abs(p[:, 0]) - 3.1) * .9) ** 2 + ((p[:, 1] - 1.5) * 1.35) ** 2)) * (p[:, 2] > 4.5); bo = ((np.abs(p[:, 0]) < 2.7) & (p[:, 1] < -3.7) & (p[:, 1] > -8.6) & (p[:, 2] < 8.6) & (p[:, 2] > 3.6) & ((N[:, 2] < .25) | (p[:, 2] < 7.2))) * 1.0
    X, M, F, D = cb.pareja(V, N, T, puntos, .72 + 1.5 * ca + .9 * ojo, dict(h=ho, o=ojo, b=bo, p=p, pe=pe)); W, Q = X * k @ R.T + o, M @ R.T; h, oj, b_ = D['h'].ravel(), D['o'].ravel(), D['b'].ravel(); n1 = ru(X, 55, 3, 240); c = capa(tono(C['cuero2'], len(X)), C['cuero'], .8 * sua(-.2, .4, n1)); c = capa(c, C['hueso'], .55 * sua(.35, .9, h) * sua(-.1, .3, n1)); c = capa(c, C['hondo'] * .8, .9 * np.clip(-h * 1.5, 0, 1)); c = capa(c, C['negro'], sua(.35, .7, oj)); c = capa(c, C['negro'], sua(.3, .6, b_)); c = capa(c, hexa('#2c100c'), .85 * sua(-7.0, -10.0, D['p'][:, 1]) * (D['p'][:, 2] < 2.5)); q = D['pe'].ravel(); c = capa(c, C['pelo'] * (1 + .5 * ru(X * [3, .6, 3], 60, 2, 241))[:, None], sua(.3, .6, q)); s.pon(W, Q, F, c, np.stack([mez(.60 + .2 * np.abs(n1), .74, q), 0 * n1, 0 * n1, 0 * n1], 1), 'craneo')
    for a in (True, False): Vd, Nd, Td = dientes(a, (1, -3), 4, 5); f = (lambda V: V) if a else (lambda V: (V - e * cm) @ B.T + e * cm); s.pon(f(Vd) * k @ R.T + o, Nd @ R.T, Td, C['diente'] * .9, (.4, 0, 0, 0), 'dientes')
    d = np.random.default_rng(250 + dado); up = R.T @ v3(0, 1, 0)      # las mechas largas y mojadas salen de la orilla del pelo y cuelgan a plomo
    for i in range(13):
        a = gr(mez(-148, 148, i / 12) + d.uniform(-6, 6)); q = v3(math.sin(a + math.pi), 0, math.cos(a + math.pi)); al = 3.4 if abs(a) < 1.5 else 6.2; w0 = v3(0, al, -2.4) + q * [7.2, 0, 8.3] * (math.sqrt(max(.05, 1 - ((al - 6.1) / 7.2) ** 2))); lg = d.uniform(9, 19) * (1 if abs(a) < 2.1 else .75); K = np.array([w0 + v3(0, 1.8, 0) - q * .8, w0 + q * .35]); K = np.concatenate([K, K[1:] - up * lg * .5 + q * .5 + (R.T @ v3(viento[0] * lg * .10, 0, viento[1] * lg * .1)), K[1:] - up * lg + (R.T @ v3(viento[0] * lg * .35, 0, viento[1] * lg * .3)) + d.uniform(-1, 1, 3) * .8]); m = d.uniform(.85, 1.3); V, N, T, U, A = cb.cordon(K * cm * k @ R.T + o, [.013 * m, .019 * m, .014 * m, .004], 3, n=4, chato=.38, arriba=R @ q); s.pon(V, N, T, C['pelo'] * (1 + .5 * np.sin(A))[:, None], (.50, 0, 0, 0), 'pelo')
    for i in range(7):      # y las que van de la coronilla a la frente, por encima, para que no sea un casco
        a = gr(mez(-120, 120, i / 6) + d.uniform(-9, 9) + 180); u = np.linspace(.12, 1, 4); q = v3(math.sin(a), 0, math.cos(a)); f = v3(0, 6.1, -2.4) + np.stack([q[0] * 7.9 * np.sin(u * 1.45), 7.4 * np.cos(u * 1.45), q[2] * 9.1 * np.sin(u * 1.45)], 1); f[:, 0] += np.sin(u * 5 + i) * .5; V, N, T, U, A = cb.cordon(f * cm * k @ R.T + o, [.006, .015, .014, .004], 3, chato=.40, arriba=R @ v3(0, 1, 0)); s.pon(V, N, T, C['pelo'] * (1.25 + .6 * np.sin(A))[:, None], (.50, 0, 0, 0), 'pelo')
    return R
def vela(s, o, alto, r=.030, dado=0, lad=(0, 0), chorros=5):
    """Un cabo de sebo derretido con sus chorros. Devuelve dónde va la mecha."""
    d = np.random.default_rng(260 + dado); o = v3(o); n = 6; an = np.arange(n) * 2 * math.pi / n; f = [(-.05, 1.55), (.02, 1.30), (.35, 1.02), (.80, .96), (1.0, .98), (.96, .62)]; V = np.concatenate([o + v3(lad[0] * u * alto, u * alto, lad[1] * u * alto) + np.stack([np.cos(an) * r * w * (1 + .14 * d.uniform(-1, 1, n)), .010 * d.uniform(-1, 1, n) * (u > .9), np.sin(an) * r * w * (1 + .14 * d.uniform(-1, 1, n))], 1) for u, w in f] + [[o + v3(lad[0] * alto, alto * .90, lad[1] * alto)]]); m = len(f); T = [q for i in range(m - 1) for k in range(n) for q in ((i * n + k, (i + 1) * n + k, (i + 1) * n + (k + 1) % n), (i * n + k, (i + 1) * n + (k + 1) % n, i * n + (k + 1) % n))] + [((m - 1) * n + k, m * n, (m - 1) * n + (k + 1) % n) for k in range(n)]; T = np.array(T, np.int32); N = cb.normales_malla(V, T)
    if (N[:n * 4] * (V[:n * 4] - o - [0, alto * .4, 0])).sum() < 0: T = T[:, ::-1].copy(); N = -N
    u = np.repeat([q[0] for q in f], n).tolist() + [.9]; c = capa(tono(C['sebo'], len(V)), C['sebo2'], .8 * sua(.5, -.1, np.array(u)) + .3 * (ru(V, 60, 2, 261) > .1)); c = capa(c, C['sebo'] * 1.25, .6 * sua(.75, 1, np.array(u))); c[-1] = C['hondo']; s.pon(V, N, T, c, (.38, 0, 0, 0), 'vela'); w = o + v3(lad[0] * alto, alto * .90, lad[1] * alto); V, N, T, U, A = cb.cordon([w, w + v3(.002, .020, .001)], [.0035, .0022], 3); s.pon(V, N, T, C['negro'], (.9, 0, 0, 0), 'vela'); return w + v3(.002, .020, .001)
def chorro(s, pts, r, dado=0): V, N, T, U, A = cb.cordon(pts, [r * 1.1, r * .8, r * .9, r * 1.35], 4, n=5, punta=True); return s.pon(V, N, T, capa(tono(C['sebo'], len(V)), C['sebo2'], .6 * (1 - U)), (.38, 0, 0, 0), 'vela')

def dispersos():
    """El que quedó tirado boca arriba: medio costillar parado como la quilla de un bote, el espinazo, la cadera, la cabeza que rodó y la lanza que lo clavó."""
    s = Pieza(2); s.barro(.50, .28, .045, 10, 3, (.02, .0)); es = lambda t: np.array(cb.curva([(.40, .060, .035), (.22, .055, -.030), (.0, .058, -.045), (-.20, .062, .0), (-.30, .060, .02)], 60))[np.clip((np.asarray(t) * 59).round().astype(int), 0, 59)]; d = np.random.default_rng(31)
    for i in range(12): t = .02 + i * .082; q = es(t); w = uni(es(min(1, t + .05)) - es(max(0, t - .05))); s.hueso(vertebra(), eje(w, (.1, 1, .35 * d.uniform(-1, 1))).T @ rx(gr(90)) @ ry(gr(180)), q + v3(0, .006 * d.uniform(-1, 1), .020 * d.uniform(-1, 1) * (i in (3, 8))), 1.22 + .02 * i, 20 + i, .75, 'columna')
    for i in range(7): t = .05 + .078 * i; q = es(t); s.costilla(arco(93 + 7 * (i - 3) + d.uniform(-5, 5), 84 + d.uniform(-6, 5), 6 * (i - 3)), q + v3(0, .0, -.015), 1.36 - .05 * abs(i - 2.4), 30 + i, .45 + .05 * i, largo=.335, n=7, cierra=.96, rota=(.0, .10, .0, .34, .0, .08, .22)[i])
    for i, (g, su, ro) in enumerate(((-84, 40, .30), (-100, 22, .0), (-72, 60, .52))): s.costilla(arco(g, su, 10 * i), es(.10 + .15 * i) + v3(0, .0, .02), 1.30, 40 + i, .8, largo=.32, n=6, rota=ro)
    s.hueso(hueso('pelvis', 128), np.array([[0, 1, 0], [0, 0, 1], [1, 0, 0]], float) @ rz(gr(9)) @ rx(gr(14)), (-.40, .085, .035), 1.18, 50, .55, 'cadera')      # (de espaldas: el pubis arriba, las alas a los lados)
    s.hueso(largo(44), hacia((-.62, .06, .78)), (-.40, .045, .13), 1.16, 52, .6, 'femur'); s.hueso(largo(44), hacia((.90, .06, .34)), (-.24, .030, .36), 1.16, 53, .75, 'femur'); s.hueso(largo(36, False), hacia((-.60, .14, -.70)), (-.42, .02, -.13), 1.20, 54, .8, 'femur')
    s.calavera((.49, .098, .185), 30, -20, 24, fino=3.4, dado=11, sucio=.5, faltan=(-2,)); s.quijada_suelta((.285, .098, .400), R=ry(gr(-28)) @ rx(gr(-3)) @ rz(gr(-8)), dado=12, sucio=.65, puntos=50, faltan=(2,))
    q = estaca_(s, (.075, -.02), .80, (.17, .11), .019, 5, False, 6, 5, 0); vuelta(s, q(.86), (.2, 1, .1), .020, .022, 'trapo', 1, 5); jiron(s, q(.85) + [.01, 0, .012], (.03, -.20, .03), (1, .1, -.3), .055, 'trapo', 4, 4, .014)
    return s
def estacas():
    """El aviso de alguien: tres estacas torcidas y lo que quedó de tres. La primera mira al que llega, y las otras dos a los que se van: la del medio todavía tiene la cara."""
    s = Pieza(3)
    for x, z, d in ((-.80, .02, 1), (.02, -.03, 2), (.79, .03, 3)): s.barro(.14, .12, .022, 6, d, (x, z), .09); cunas(s, x, z, .085, 2, d)
    q = estaca_(s, (-.80, .02), 1.60, (.13, .06), .038, 1); s.calavera(q(.885) + [-.005, 0, -.005], 34, -22, -13, fino=3.6, dado=21, sucio=.35, boca=24, faltan=(0, -3), hoyo=(.4, 12, .8)); vuelta(s, q(.785), (.1, 1, .05), .036, .034, 'soga', 1)
    q = estaca_(s, (.79, .03), 1.74, (-.12, -.05), .036, 3); s.calavera(q(.925) + [0, -.02, 0], 176, -23, 15, fino=4.0, dado=23, sucio=.6, boca=19, quijada=40, faltan=(-1, 3), dn=4); vuelta(s, q(.835), (-.05, 1, 0), .034, .030, 'soga', 3)
    q = estaca_(s, (.02, -.03), 1.86, (-.09, .10), .042, 2); cabeza_seca(s, q(.955), 192, -13, 9, dado=2, viento=(.35, .1)); vuelta(s, q(.80), (0, 1, .05), .042, .046, 'trapo', 2)
    for i, (a, l, w, c) in enumerate(((60, .46, .10, 'trapo'), (10, .33, .075, 'trapo2'), (128, .38, .08, 'trapo'), (235, .42, .09, 'trapo'))): a = gr(a); h = v3(math.sin(a), 0, math.cos(a)); jiron(s, q(.79) + h * .042, h * .05 + v3(.05, -l, .02), np.cross(h, (0, 1, 0)), w, c, i, 5, .022)
    for (a, b, u) in ((q(.70) + v3(.045, 0, .03), .20, 0), (q(.70) + v3(.02, 0, .05), .27, 1)):      # colgantes: huesitos de dedos en un cordel
        V, N, T, U, A = cb.cordon([a, a + v3(.012, -b * .55, .008), a + v3(.006, -b, .014)], [.0045, .004, .004], 3, n=3); s.pon(V, N, T, C['soga'], (.9, 0, 0, 0), 'soga'); V, N, T, U, A = cb.cordon([a + v3(.006, -b + .01, .014), a + v3(.010, -b - .06, .016)], [.011, .007, .012], 4, n=3); s.pon(V, N, T, capa(tono(C['claro'], len(V)), C['pardo'], .5 * U), (.7, 0, 0, 0), 'costilla')
    return s
def estaca():
    """Una sola: la punta le salió por la coronilla."""
    s = Pieza(4); s.barro(.15, .13, .022, 7, 5, (0, 0), .09); cunas(s, 0, 0, .085, 3, 5); q = estaca_(s, (0, 0), 1.78, (.10, .11), .037, 7, n=8, ramas=1); s.calavera(q(.895) + [0, 0, -.006], 8, -23, 11, fino=4.0, dado=31, sucio=.4, boca=9, faltan=(1, -4), hoyo=(.3, 12, .6), quijada=40, dn=4); vuelta(s, q(.80), (.05, 1, .05), .036, .036, 'soga', 5, 6)
    for i, (a, l, w, c) in enumerate(((35, .40, .085, 'trapo'), (300, .30, .07, 'trapo2'))): a = gr(a); h = v3(math.sin(a), 0, math.cos(a)); jiron(s, q(.795) + h * .036, h * .05 + v3(.05, -l, .02), np.cross(h, (0, 1, 0)), w, c, i + 7, 5, .022)
    return s
def con_velas():
    """Un cráneo hecho candelero: dos cabos de sebo pegados arriba, los chorros por la frente y dentro de un ojo."""
    s = Pieza(5); gi, ca, la, o = 4, -9, -5, v3(0, .046, -.03); s.calavera(o, gi, ca, la, fino=3.8, dado=41, sucio=.55, faltan=(2, -1, -4)); R = ry(gr(gi)) @ rx(gr(ca)) @ rz(gr(la)); b, D, _, _, _, K = denso('craneo')
    def en(*p, sale=.0): q = D[K.query(v3(*p) * cm)[1]]; q = q + uni(q - CENTRO * cm) * sale; return q * 1.42 @ R.T + o
    a, c = en(2.0, 12, 1.2), en(-3.6, 11, -1.2); s.fuegos = [vela(s, a, .118, .029, 1, (.05, .03)), vela(s, c, .066, .033, 2, (-.06, .03))]
    for i, (P, r) in enumerate((([(3.0, 11, 3.0), (3.9, 8.5, 6.6), (3.7, 5.2, 7.9), (3.4, 3.2, 7.9)], .0105), ([(1.2, 11.4, 3.4), (.7, 9.0, 7.4), (.4, 6.4, 8.6)], .0115), ([(-3.6, 10.4, 1.6), (-4.2, 8.0, 5.0), (-4.4, 5.6, 6.8)], .0100), ([(-5.6, 9.2, -1.0), (-6.9, 6.2, -.6), (-6.7, 3.2, .0)], .0105))): chorro(s, [en(*q, sale=.0015) for q in P], r, i)
    for t in s.L:      # (años de humo: lo que queda al lado de una llama va oscuro, o la luz de su propia vela lo quema)
        if t.nombre in ('craneo', 'dientes'): h = sua(.10, .27, t.V[:, 1]) * (.55 + .45 * sua(-.2, .4, ru(t.V, 26, 2, 280))); t.col = capa(t.col * .82, C['negro'], .55 * h)
        if t.nombre == 'vela': t.col = t.col * .80
    s.barro(.155, .165, .012, 8, 9, (0, .0), .09); return s
PIEZAS = dict(monton=monton, dispersos=dispersos, estacas=estacas, estaca=estaca, vela=con_velas)
def arma(n):
    s = PIEZAS[n](); 
    for p, a in zip(s.L, cb.oclusion([(p.V, p.N, p.T) for p in s.L], .012, .22)): p.ao = np.clip(.12 + .88 * a, 0, 1)
    return s
GRUPO = dict(monton=1, dispersos=2, estacas=3, estaca=4, vela=5)
PESA = dict(craneo=1.3, barro=.35, dientes=0)
def aliviana(L, total):
    """La malla de la sombra: con los mismos puntos y sin los dientes ni lo que no hace silueta."""
    m = {k: sum(len(p.T) for p in L if p.nombre == k) for k in {p.nombre for p in L}}; peso = {k: v * PESA.get(k, 1.0) for k, v in m.items()}; to = sum(peso.values())
    for p in L: k = total * PESA.get(p.nombre, 1.0) / to; p.T2 = p.T[:0] if k == 0 else cb.colapsa(p.V, p.N, p.T, max(4, int(len(p.T) * min(1, k))))
    return L
LIVIANA = dict(monton=900, dispersos=700, estacas=700, estaca=260, vela=240)
def exportar():
    E = cb.Esqueleto().pon('root', None, (0, 0, 0)).cerrar(); L = []; F = []; V = []
    for n in PIEZAS: s = arma(n); aliviana(s.L, LIVIANA[n]); L += s.L; V.append(dict(n=n, grupos=[s.g], peso=1)); F += [dict(variante=n, p=[round(float(x), 3) for x in p]) for p in getattr(s, 'fuegos', [])]; print(' ', n, sum(len(p.T) for p in s.L), 'y liviana', sum(len(p.T2) for p in s.L), np.round(cb.juntar(s.L).V.min(0), 2), np.round(cb.juntar(s.L).V.max(0), 2))
    P = cb.juntar(L); quieto = dict(n='quieto', dur=1.0, fps=1, bucle=True, raiz=np.zeros((2, 3)), q=np.tile([0, 0, 0, 1.0], (2, 1, 1))); alto = float(P.V[:, 1].max())
    cb.escribir_c3d(cb.SALIDA + '/calaveras.c3d', 'calaveras', alto, P, E, [quieto], extra=dict(variantesDe=V)); cb.escribir_ficha('calaveras', dict(id='calaveras', talla=1.0, alto=round(alto, 3), adorno=True, quieta=True, nota='Escenografía quieta: un solo hueso y un cuadro. El origen es el centro de la huella, en el piso; todo se hunde de 5 a 10 cm. Van 1,42 veces más grandes que un cráneo de verdad para que se lean a doce puntos. `fuegos`: dónde va cada mecha, en metros.', variantes=V, fuegos=F, acciones=dict(quieto=dict(clip='quieto', mezcla=0))))
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'craneo'; luz = sys.argv[2] if len(sys.argv) > 2 else 'taller'
    if q == 'craneo':
        L = []
        for b in (craneo(), quijada()): V, N, T = b.cocer(.0013); ho = cb.hondura(V, N, T, 14); c = np.tile(hexa('#a8996f'), (len(V), 1)); c = c * (1 - .55 * np.clip(-ho * 1.6, 0, 1))[:, None]; L.append(Trozo(V, N, T, c, (.7, 0, 0, 0), *cb.pegado(len(V), 0)))
        for p, a in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .004, .10)): p.ao = a
        P = cb.juntar(L); print(len(P.T)); I = [cb.foto(P, a, e, 2600, (560, 640), (0, .015, 0), 1, luz, piso=False) for a, e in ((0, 0), (35, 8), (90, 0), (150, 10), (30, 35), (-60, 20), (0, -40), (0, 70))]; cb.guardar(cb.pegar(I, 4), cb.TMP + f'/s_craneo_{luz}.png')
    if q == 'bajo':
        L = []
        for f in (0, 3.6):
            V, N, T, ho, K = bajo_craneo(f); c = np.tile(hexa('#a8996f'), (len(V), 1)); c[K == 2] = hexa('#0b0806'); Vd, Nd, Td = dientes(); print(f, len(T), len(V), len(Td)); p = [Trozo(V, N, T, c, (.7, 0, 0, 0), *cb.pegado(len(V), 0)), Trozo(Vd, Nd, Td, hexa('#b5a67c'), (.5, 0, 0, 0), *cb.pegado(len(Vd), 0))]
            for a, b in zip(p, cb.oclusion([(q_.V, q_.N, q_.T) for q_ in p], .004, .10)): a.ao = b
            P = cb.juntar(p); L += [cb.foto(P, a, e, 2600, (460, 460), (0, .035, 0), 1, luz, piso=False) for a, e in ((0, 0), (40, 12), (90, 0), (30, 35), (150, 20))]
        cb.guardar(cb.pegar(L, 5), cb.TMP + f'/s_bajo_{luz}.png')
    if q == 'ver':
        import collections
        n = sys.argv[2]; luz = sys.argv[3] if len(sys.argv) > 3 else 'noche'; t = time.time(); s = arma(n); P = cb.juntar(s.L); cu = collections.Counter(); [cu.update({p.nombre: len(p.T)}) for p in s.L]; print(n, len(P.T), 'triángulos', dict(cu), len(P.V), 'puntos', np.round(P.V.min(0), 2), np.round(P.V.max(0), 2), f'{time.time() - t:.0f} s')
        ce = (P.V.min(0) + P.V.max(0)) / 2; ce[1] = max(ce[1], .15); al = np.ptp(P.V, axis=0).max(); pp = 560 / max(al * 1.25, .5)
        I = [cb.foto(P, a, e, pp, (620, 600), ce, 2, luz) for a, e in ((0, 30), (0, 8), (45, 30), (-45, 30), (180, 30), (90, 30))]; cb.guardar(cb.pegar(I, 3), cb.TMP + f'/s_{n}_{luz}.png')
        J = [np.kron(cb.foto(P, a, 30, cb.PPM, (int(al * 62) + 26, int(al * 62) + 20), ce, 1, 'noche'), np.ones((5, 5, 1), np.uint8)) for a in (0, 25, 45, -20, 90, 180)]; cb.guardar(cb.pegar(J, 6), cb.TMP + f'/s_{n}_chico.png')
    if q == 'exportar': exportar()
