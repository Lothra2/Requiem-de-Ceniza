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
FOSA = [(0, 1.3, 9.2), (.75, .3, 8.7), (1.25, -1.4, 8.4), (.85, -2.6, 8.6)]; HOYO_N = (0, -1.0, 5.6)      # (la de la nariz se cierra abajo con la espina: el segundo punto de MEDIO)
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
