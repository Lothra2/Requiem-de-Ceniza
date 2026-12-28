"""Lo común de las alimañas del acto 1 en 3D (28 dic 2026): lo que anda con muchas patas, lo que cuelga o sale de un hoyo, y el archivo con piezas que se sueltan.
Va encima de `comun_bestias.py` (el barro, la malla pareja, los pesos, el visor) y de `marchas.py` (las curvas y los gestos por claves). Acá está lo que a ellos les falta:
  1. Mallas a mano con su liviana a mano: `manga` (una pata por anillos), `puas` (pelos gruesos que cortan el contorno), `jiron` (un trapo de una sola cara) y `fajas` (vendas o seda enrollada en un bulto).
  2. `Zancudo`: un cuerpo bajo colgado entre patas de cuatro tramos. Cada pata vive en un plano parado con la rodilla arriba y su punta queda clavada donde se le pide (o va suelta y encogida).
  3. `Compas`: la marcha de muchas patas, para adelante o de costado. Las puntas no patinan.
  4. `hornear` y `guarda`: los clips de siempre más `pistas` (corrimiento propio de un hueso: el hilo que se estira, el pedazo que rueda).
  5. `comprobar`: lo que pide FORMATO.md, con los huesos de esta familia.
Una postura es un diccionario de números, como en marchas.py. Por pata (l1..l4, r1..r4): _x _y _z (la punta respecto de su sitio), _ca y _de (la caña y el dedo, grados: + se abren hacia afuera y arriba), _p (la rodilla echada adelante),
_s (0 clavada, 1 suelta) y suelta: _w (adelante), _a (cuánto alza el muslo), _b, _d, _e (cuánto se dobla cada coyuntura).
"""
import os, sys, math, json, struct, numpy as np
import comun_bestias as cb, marchas as ma
from comun_bestias import v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
UP = v3(0, 1, 0)

# ------------------------------------------------------------------ color
def capa(c, d, k): k = np.clip(np.asarray(k, float), 0, 1)[..., None]; return c * (1 - k) + np.asarray(d) * k
def tono(n, c): return np.tile(np.asarray(c, float), (n, 1))
def brillo(em, asp=.2, pasa=0.0): em = np.asarray(em, float); return np.stack([asp + 0 * em, 0 * em, pasa + 0 * em, em], -1)

# ------------------------------------------------------------------ mallas a mano
def _afuera(V, T, C):
    """Los triángulos mirando hacia afuera del eje (C: a qué punto del eje toca cada punto)."""
    q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return T if (q * (V[T].mean(1) - C[T].mean(1))).sum() > 0 else T[:, ::-1].copy()
def manga(C, r, lados=8, eje=None, anillos=None, paso=2, punta=False, gira=0.0, pellizca=None):
    """Un tubo por anillos puestos a mano. C: centros; r: radio (o (a lo ancho, a lo alto)) de cada anillo; eje: hacia dónde es su ancho (fijo: no se retuerce). anillos y paso: cuáles y cada cuántos lados lleva la liviana.
    Devuelve V, N, T, T2, el número de anillo y el ángulo de cada punto."""
    C = np.asarray(C, float); m = len(C); t = uni(np.gradient(C, axis=0)); r = np.asarray(r, float); r = np.stack([r, r], 1) if r.ndim == 1 else r; an = np.arange(lados) * 2 * math.pi / lados + gira
    if eje is None:
        a = UP if abs(t[0] @ UP) < .9 else v3(1, 0, .1); u = uni(np.cross(t[0], a)); U = []
        for i in range(m): u = uni(u - t[i] * (u @ t[i])); U.append(u)
        U = np.array(U)
    else: U = uni(np.asarray(eje, float) - t * (t @ np.asarray(eje, float))[:, None])
    W = np.cross(t, U); k = np.ones((m, lados)) if pellizca is None else pellizca(np.arange(m)[:, None] / (m - 1), an[None]); V = C[:, None] + (np.cos(an)[None] * r[:, :1] * k)[..., None] * U[:, None] + (np.sin(an)[None] * r[:, 1:] * k)[..., None] * W[:, None]; V = V.reshape(-1, 3); ce = np.repeat(C, lados, 0); ix = np.repeat(np.arange(m), lados); A = np.tile(an, m)
    def teje(F, S):
        T = []
        for a, b in zip(F[:-1], F[1:]):
            for i, s in enumerate(S): e = S[(i + 1) % len(S)]; T += [(a * lados + s, a * lados + e, b * lados + e), (a * lados + s, b * lados + e, b * lados + s)]
        if punta: T += [((m - 1) * lados + s, (m - 1) * lados + S[(i + 1) % len(S)], m * lados) for i, s in enumerate(S)]
        return np.array(T, np.int32)
    if punta: V = np.concatenate([V, [C[-1] + t[-1] * r[-1].mean() * (1.0 if punta is True else punta)]]); ce = np.concatenate([ce, C[-1:]]); ix = np.append(ix, m - 1); A = np.append(A, 0)
    T = _afuera(V, teje(list(range(m)), list(range(lados))), ce); T2 = _afuera(V, teje(sorted(set([0, m - 1] + list(anillos if anillos is not None else range(0, m, 2)))), list(range(0, lados, paso))), ce); return V, cb.normales_malla(V, T), T, T2, ix, A
def puas(P, D, largo, ancho, N=None, una=0):
    """Pelos gruesos: dos hojas cruzadas por cada punto P hacia D. una: cada cuántas queda una sola hoja en la liviana (0: ninguna). Devuelve V, N, T, T2, cuál y 0 en la raíz o 1 en la punta."""
    P, D = np.atleast_2d(np.asarray(P, float)), uni(np.atleast_2d(np.asarray(D, float))); n = len(P); L, w = np.broadcast_to(largo, (n,)), np.broadcast_to(ancho, (n,)); a = np.where(np.abs(D[:, 1:2]) < .8, 1.0, 0.0) * UP + np.where(np.abs(D[:, 1:2]) < .8, 0.0, 1.0) * v3(1, 0, 0); u = uni(np.cross(D, a)); q = np.cross(D, u)
    V = np.stack([P - u * w[:, None] / 2, P + u * w[:, None] / 2, P - q * w[:, None] / 2, P + q * w[:, None] / 2, P + D * L[:, None]], 1); no = uni((D * .5 if N is None else np.asarray(N, float)) + D * .3); T = np.array([(0, 1, 4), (2, 3, 4)], np.int32); o = np.arange(n)[:, None, None] * 5
    return V.reshape(-1, 3), np.repeat(no, 5, 0), (T[None] + o).reshape(-1, 3).astype(np.int32), ((T[:1][None] + o[::una]).reshape(-1, 3).astype(np.int32) if una else np.zeros((0, 3), np.int32)), np.repeat(np.arange(n), 5), np.tile([0, 0, 0, 0, 1.0], n)
def jiron(red, filas=None, columnas=None):
    """Un trapo de una sola cara por una red de puntos (filas x columnas): la materia ya se pinta de los dos lados. filas y columnas: las que lleva la liviana. Devuelve V, N, T, T2, uv (u de 0 a 1 a lo ancho, v a lo largo)."""
    R = np.asarray(red, float); f, c = R.shape[:2]; teje = lambda F, K: np.array([q for a, b in zip(F[:-1], F[1:]) for x, y in zip(K[:-1], K[1:]) for q in ((a * c + x, a * c + y, b * c + y), (a * c + x, b * c + y, b * c + x))], np.int32); V = R.reshape(-1, 3); T = teje(range(f), range(c)); T2 = teje(filas or sorted({0, f // 2, f - 1}), columnas or [0, c - 1]); u, v = np.meshgrid(np.linspace(0, 1, c), np.linspace(0, 1, f)); return V, cb.normales_malla(V, T), T, T2, np.stack([u.ravel(), v.ravel()], 1)
def fajas(Q, vueltas, nudo=.82):
    """Vendas enrolladas en un bulto. Q: puntos en el marco del bulto, a escala 1 (una bola). vueltas: [(normal del plano, corrimiento, medio ancho, grueso, ondea)]; la que sigue pasa por encima.
    Devuelve el alto que suma, cuál faja se ve (-1 ninguna) y qué tan cerca del canto queda cada punto (0 en el canto, 1 en el medio)."""
    U = uni(Q); h = np.zeros(len(Q)); cual = np.full(len(Q), -1); ca = np.zeros(len(Q))
    for i, (n, o, w, g, on) in enumerate(vueltas):
        n = uni(v3(n)); s = np.abs(U @ n - o + on * ru(U, 2.2, 2, 40 + i)) / (w * (1 + .30 * ru(U, 3.1, 2, 90 + i))); m = sua(1.0, nudo, s); h = h * (1 - .45 * m) + (h * .45 + g) * m; ca = np.where(m > .5, sua(1.0, .55, s), ca); cual = np.where(m > .5, i, cual)
    return h, cual, ca
def bloque(semi, mapa=None, canto=.02, lejos='xyz', dado=None, tosco=0.0):
    """Una piedra, un madero o una tabla con los cantos matados: 24 puntos (cuatro por cara, cada uno con la normal de su cara) y 44 triángulos. semi: medio tamaño en sus ejes; mapa(P): de sus ejes al mundo (doblar, girar, poner en ronda).
    lejos: qué caras lleva la liviana ('x' las dos de ese eje, '+y' solo esa). tosco: cuánto se corre cada punto. Devuelve V, N, T, T2, cara (0 a 5: -x +x -y +y -z +z)."""
    h = np.array(semi, float); q = 1 - np.minimum(np.broadcast_to(canto, 3) / h, .8); mapa = mapa or (lambda P: P); ix, P, C = {}, [], []
    for i in range(3):
        j, k = [(1, 2), (2, 0), (0, 1)][i]
        for s in (-1, 1):
            for a in (-1, 1):
                for b in (-1, 1): p = np.zeros(3); p[i], p[j], p[k] = s, a * q[j], b * q[k]; ix[(i, s, a, b)] = len(P); P.append(p * h); C.append(i * 2 + (s > 0))
    P = np.array(P); C = np.array(C); JK = [(1, 2), (2, 0), (0, 1)]
    def en(i, s, otros): j, k = JK[i]; return ix[(i, s, otros[j], otros[k])]
    F = []      # (triángulos, qué caras tocan)
    for i in range(3):
        for s in (-1, 1): a, b, c, d = (ix[(i, s, x, y)] for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))); F += [((a, b, c), {i * 2 + (s > 0)}), ((a, c, d), {i * 2 + (s > 0)})]
    for i, j, k in ((0, 1, 2), (1, 2, 0), (2, 0, 1)):
        for si in (-1, 1):
            for sj in (-1, 1): a, b, c, d = (en(e, s, {i: si, j: sj, k: z}) for e, s, z in ((i, si, -1), (i, si, 1), (j, sj, 1), (j, sj, -1))); ca = {i * 2 + (si > 0), j * 2 + (sj > 0)}; F += [((a, b, c), ca), ((a, c, d), ca)]
    for x in (-1, 1):
        for y in (-1, 1):
            for z in (-1, 1): o = {0: x, 1: y, 2: z}; F.append((tuple(en(e, o[e], o) for e in range(3)), {0 + (x > 0), 2 + (y > 0), 4 + (z > 0)}))
    T = np.array([f for f, _ in F], np.int32); g = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); mal = (g * P[T].mean(1)).sum(1) < 0; T[mal] = T[mal][:, ::-1]; ve = set(); s_ = 0
    for c in lejos: s_, ve = (c, ve) if c in '+-' else (0, ve | {'xyz'.index(c) * 2 + t for t in ((0, 1) if not s_ else (1,) if s_ == '+' else (0,))})
    T2 = T[[ca <= ve for _, ca in F]]; e = 1e-4; V = mapa(P); D = [(mapa(P + e * u) - V) / e for u in np.eye(3)]; N = np.zeros_like(V)
    for i in range(3): j, k = JK[i]; m = C // 2 == i; N[m] = np.cross(D[j][m], D[k][m]) * np.where(C[m] % 2, 1, -1)[:, None]
    if ((np.cross(D[0], D[1]) * D[2]).sum(1)).mean() < 0: N = -N; T, T2 = T[:, ::-1].copy(), T2[:, ::-1].copy()
    if dado is not None and tosco: V = V + dado.normal(0, tosco, V.shape)
    return V, uni(N), T, T2, C
def madero(a, b, ancho, alto, canto=.012, giro=0.0, **k):
    """Un madero derecho de `a` a `b` (sus ejes: x ancho, y alto, z a lo largo)."""
    a, b = v3(a), v3(b); F = cb.eje(b - a); F = np.stack([math.cos(giro) * F[0] + math.sin(giro) * F[1], -math.sin(giro) * F[0] + math.cos(giro) * F[1], F[2]]); return bloque((ancho / 2, alto / 2, np.linalg.norm(b - a) / 2), lambda P: (a + b) / 2 + P @ F, canto, **k)
def triangula(P):
    """Los triángulos de un polígono plano cualquiera (recorta orejas). P: n x 2."""
    I = list(range(len(P))); cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); I = I if sum(P[i][0] * P[i - 1][1] - P[i - 1][0] * P[i][1] for i in I) < 0 else I[::-1]; T = []
    while len(I) > 3:
        for k in range(len(I)):
            a, b, c = I[k - 1], I[k], I[(k + 1) % len(I)]
            if cr(P[a], P[b], P[c]) > 0 and not any(cr(P[a], P[b], P[q]) >= 0 and cr(P[b], P[c], P[q]) >= 0 and cr(P[c], P[a], P[q]) >= 0 for q in I if q not in (a, b, c)): T.append((a, b, c)); I.pop(k); break
        else: break
    return T + [tuple(I)]
def prisma(Q, sube, canto=0.0):
    """Una losa: el contorno plano Q (n x 3, puede tener entrantes) levantado `sube`, con el canto de arriba matado. Cada cara con sus puntos. Devuelve V, N, T y qué cara es cada punto (0 arriba, 1 abajo, 2 costado, 3 el canto matado)."""
    Q = np.asarray(Q, float); su = v3(sube); n = uni(su); ex = uni(Q[1] - Q[0]); ey = np.cross(n, ex); p2 = lambda X: [(q @ ex, q @ ey) for q in X]; a = p2(Q)
    if sum(a[i - 1][0] * a[i][1] - a[i][0] * a[i - 1][1] for i in range(len(a))) < 0: Q = Q[::-1]
    m = len(Q); d = uni(np.roll(Q, -1, 0) - Q); af = np.cross(d, n); bi = af + np.roll(af, 1, 0); bi = bi / np.maximum(.5, (bi * af).sum(1))[:, None]; T0 = triangula(p2(Q)); A = Q + su - bi * canto; V, N, T, c = [A, Q], [np.tile(n, (m, 1)), np.tile(-n, (m, 1))], [T0, [(x + m, z + m, y + m) for x, y, z in T0]], [np.zeros(m), np.ones(m)]; r = 2 * m; B = Q + su - n * canto
    for i in range(m):
        j = (i + 1) % m; V.append(np.array([Q[i], Q[j], B[j], B[i]])); N.append(np.tile(af[i], (4, 1))); c.append(np.full(4, 2)); T.append([(r, r + 1, r + 2), (r, r + 2, r + 3)]); r += 4
        if canto: V.append(np.array([B[i], B[j], A[j], A[i]])); N.append(np.tile(uni(af[i] + n), (4, 1))); c.append(np.full(4, 3)); T.append([(r, r + 1, r + 2), (r, r + 2, r + 3)]); r += 4
    V, N, T = np.concatenate(V), np.concatenate(N), np.array([t for q in T for t in q], np.int32); mal = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1) < 0; T[mal] = T[mal][:, ::-1]; return V, N, T, np.concatenate(c)
def parte_caras(V, N, T, largo, largo2=None, extra=()):
    """Parte los triángulos grandes por su lado más largo hasta que ninguno pase de `largo` (para que la pintura tenga dónde). `largo2`: hasta dónde llega la liviana (los mismos puntos). extra: lo que viaja con cada punto. Devuelve V, N, T, T2 y los extra."""
    V, N, T, X = [v3(q) for q in V], [v3(q) for q in N], [tuple(int(x) for x in t) for t in T], [list(e) for e in extra]; T2 = None
    while True:
        me, la = None, 0.0
        for t in T:
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                l = float(np.linalg.norm(V[a] - V[b]))
                if l > la + 1e-9: la, me = l, (min(a, b), max(a, b))
        if T2 is None and la <= (largo2 or largo): T2 = list(T)
        if la <= largo: break
        a, b = me; k = len(V); V.append((V[a] + V[b]) / 2); N.append(uni(N[a] + N[b])); [e.append(e[a] if not np.isscalar(e[a]) or isinstance(e[a], (int, np.integer)) else (e[a] + e[b]) / 2) for e in X]; W = []
        for t in T:
            if a in t and b in t: i = next(i for i in range(3) if {t[i], t[(i + 1) % 3]} == {a, b}); x, y, z = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; W += [(x, k, z), (k, y, z)]
            else: W.append(t)
        T = W
    return np.array(V), np.array(N), np.array(T, np.int32), np.array(T2, np.int32), [np.array(e) for e in X]
def piso_plano(P, dur, x0, R0, v0, w0, fps=30, g=9.8, rebota=.18, roza=.55, bolas=(), masa=None, freno=.35, t0=0.0, hz=1500):
    """Un pedazo duro que cae, rueda y se queda quieto (de verdad: masa, inercia, choques contra el piso y contra unas bolas quietas o que se mueven). P: sus puntos respecto de su centro; x0, R0: dónde arranca (el centro) y cómo está girado; v0, w0: con qué velocidad y giro.
    bolas: [(centro o f(t), radio)]. Devuelve, por cuadro, el centro y el giro (matriz que lleva P al mundo). Antes de t0 no se mueve."""
    P = np.asarray(P, float); P = P[np.unique(np.concatenate([(P @ uni(d)).argsort()[-3:] for d in np.random.default_rng(1).normal(size=(70, 3))]))]; I = np.cov(P.T, bias=True); I = np.eye(3) * np.trace(I) - I; x, R, v, w = v3(x0), np.array(R0, float), v3(v0), v3(w0); n = int(round(dur * fps)) + 1; dt = 1 / hz; X, G = [x.copy()], [R.copy()]; quieto = 0
    for k in range(1, n):
        for s in range(hz // fps):
            t = (k - 1) / fps + s * dt
            if t < t0 or quieto > hz // 4: continue
            v = v + v3(0, -g, 0) * dt; Q = P @ R.T; Y = Q + x; Iw = np.linalg.inv(R @ I @ R.T); toca = False
            C = [(j, UP, -Y[j, 1]) for j in np.where(Y[:, 1] < 0)[0]]
            for c, r in bolas: c = v3(c(t) if callable(c) else c); d = Y - c; l = np.linalg.norm(d, axis=1); C += [(j, d[j] / l[j], r - l[j]) for j in np.where(l < r)[0]]
            for j, no, hu in sorted(C, key=lambda q: -q[2])[:6]:
                toca = True; r = Q[j]; u = v + np.cross(w, r); vn = u @ no; K = 1 + no @ np.cross(Iw @ np.cross(r, no), r); emp = max(0, (-(1 + (rebota if vn < -.5 else 0)) * vn + min(1.2, 14 * hu)) / K); J = no * emp; ta = u - no * vn; lt = np.linalg.norm(ta)
                if lt > 1e-6 and emp > 0: e = ta / lt; Kt = 1 + e @ np.cross(Iw @ np.cross(r, e), r); J = J - e * min(roza * emp, lt / Kt)
                v = v + J; w = w + Iw @ np.cross(r, J)
            if toca: f = math.exp(-freno * 6 * dt); w = w * f; v = v * math.exp(-freno * dt)
            x = x + v * dt; a = np.linalg.norm(w)
            if a > 1e-7: u = w / a; an = a * dt; Kx = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); R = (np.eye(3) + math.sin(an) * Kx + (1 - math.cos(an)) * Kx @ Kx) @ R
            quieto = quieto + 1 if toca and np.linalg.norm(v) < .05 and a < .16 else 0
        q, _, vt = np.linalg.svd(R); R = q @ vt; X.append(x.copy()); G.append(R.copy())
    return np.array(X), np.array(G)
def bulto(b, h, desplaza=None, caja=None):
    """La malla densa de un barro, corrida por su normal (`desplaza(V, N)` devuelve metros)."""
    V, N, T = b.cocer(h, caja)
    if desplaza is not None: V = V + N * desplaza(V, N)[:, None]; N = cb.normales_malla(V, T)
    return V, N, T
def cincel(V, N, T, sep=.07, w=.88, dado=3, giro=.10):
    """La piedra a golpes de cincel: reparte la piel en lascas y aplasta cada una contra su plano. Queda en planos con el canto vivo."""
    from scipy.spatial import cKDTree
    k = cb.siembra(V, N, np.ones(len(V)), sep, 6000, dado); P, M = V[k], uni(N[k] + np.random.default_rng(dado).normal(0, giro, (len(k), 3))); e = sep * .9; j = cKDTree(np.concatenate([P, M * e], 1)).query(np.concatenate([V, N * e], 1))[1]; d = ((V - P[j]) * M[j]).sum(1); X = V - M[j] * np.clip(d, -sep * .30, sep * .30)[:, None] * w; return X, cb.normales_malla(X, T), j
def cantos(X, F, ang=34, D=None):
    """Parte los puntos donde la malla dobla más de `ang` grados, para que el canto se vea vivo. D: lo que viaja con cada punto (dict). Devuelve X, N, F, D."""
    fn = np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]); ar = np.linalg.norm(fn, axis=1, keepdims=True); fu = fn / (ar + 1e-15); co = math.cos(gr(ang)); de = [[] for _ in range(len(X))]; [de[v].append((f, c)) for f, t in enumerate(F) for c, v in enumerate(t)]; F2 = np.array(F).copy(); V2, N2, ix = [], [], []
    for v, L in enumerate(de):
        gru = []
        for f, c in L:
            for q in gru:
                if fu[f] @ uni(q[0]) > co: q[0] = q[0] + fn[f]; q[1].append((f, c)); break
            else: gru.append([fn[f].copy(), [(f, c)]])
        for n, M in gru:
            for f, c in M: F2[f, c] = len(V2)
            V2.append(X[v]); N2.append(uni(n)); ix.append(v)
    ix = np.array(ix, int); return np.array(V2).reshape(-1, 3), np.array(N2).reshape(-1, 3), F2.astype(np.int32), {k: np.asarray(d)[ix] for k, d in (D or {}).items()}, ix
def liviana_partida(X, Nn, F, V2, N2, ix, tris, ang=34):
    """La liviana de una malla con los cantos partidos: se aliviana la entera y a cada esquina se le da, de los puntos partidos de ese lugar, el que mejor mira para donde mira la cara."""
    T = cb.liviana(X, Nn, F, tris); de = {}; [de.setdefault(int(v), []).append(k) for k, v in enumerate(ix)]; o = np.zeros_like(T)
    for t, tr in enumerate(T):
        n = np.cross(X[tr[1]] - X[tr[0]], X[tr[2]] - X[tr[0]])
        for c, v in enumerate(tr): q = de.get(int(v)); o[t, c] = q[int(np.argmax([N2[k] @ n for k in q]))]
    return o
def ligera(p, tris, fino=None): p.T2 = cb.liviana(p.V, p.N, p.T, tris, fino); return p
def solo_lejos(p): p.T2 = p.T; p.T = p.T[:0]; return p      # (solo existe en la liviana: los ojos más grandes del teléfono)
def cuentas(L):
    """Triángulos por grupo y por nombre: de cerca y en la liviana."""
    r = {}
    for p in L: k = (int(p.grupo[0]), p.nombre); a = r.setdefault(k, [0, 0]); a[0] += len(p.T); a[1] += len(p.T2)
    return r
def oclusion(L, grupos, h=.010, largo=.24, comunes=0):
    """El aire de cada punto, mirando solo lo que se ve junto. grupos: listas de variantes; lo que va siempre toma el de la primera."""
    for g in reversed(grupos):
        q = [p for p in L if int(p.grupo[0]) in [comunes] + list(g) and len(p.T)]
        for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q], h, largo)): p.ao = ao
    for p in L:
        if not len(p.T): p.ao = np.ones(len(p.V))
    return L

# ------------------------------------------------------------------ las patas
def gira_a(a, b):
    """El giro más corto que lleva un rumbo sobre otro."""
    a, b = uni(a), uni(b); v = np.cross(a, b); w = float(a @ b)
    if w < -.9999: x = uni(np.cross(a, (1, 0, 0)) if abs(a[0]) < .9 else np.cross(a, (0, 1, 0))); return 2 * np.outer(x, x) - np.eye(3)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + w)
def en_eje(e, a):
    """Un giro de `a` radianes en un eje cualquiera."""
    u = uni(np.asarray(e, float)); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K
class Zanca:
    """Una pata de cuatro tramos (muslo, canilla, caña y dedo) que vive en un plano parado: la rodilla arriba del lomo y la punta en el piso."""
    ABRE = (gr(62), gr(46))      # cuánto se acuestan la caña y el dedo cuando la punta se aleja
    @staticmethod
    def reposo(A, F, L, b3, b4, U=UP):
        """Dónde quedan las coyunturas parado: caña y dedo con su caída (grados bajo el horizonte), la rodilla donde caiga."""
        A, F = v3(A), v3(F); e = uni((F - A) * [1, 0, 1]); di = lambda b: e * math.cos(gr(b)) + U * math.sin(gr(b)); D = F - di(b4) * L[3]; C = D - di(b3) * L[2]; B, C2 = ma.codo(A, C, L[0], L[1], U); assert np.linalg.norm(C2 - C) < 2e-3, ('no llega', np.linalg.norm(C2 - C)); return A, B, C, D, F
    def __init__(s, E, k, huesos, punta):
        s.k, s.h = k, [E[n] for n in huesos]; s.P = [E.a[i].copy() for i in s.h] + [v3(punta)]; s.L = [float(np.linalg.norm(b - a)) for a, b in zip(s.P[:-1], s.P[1:])]; s.d = [uni(b - a) for a, b in zip(s.P[:-1], s.P[1:])]; e = (s.P[4] - s.P[0]) * [1, 0, 1]; s.r0 = float(np.linalg.norm(e)); s.e = uni(e); s.n = uni(np.cross(UP, s.e)); s.M = [ma.marco(d, s.n).T for d in s.d]
        s.el = [math.atan2(d @ UP, d @ s.e) for d in s.d]; s.az = math.atan2(s.e[0], s.e[2]); s.sg = 1 if s.P[4][0] >= 0 else -1; s.suelo = s.P[4]
    def clava(s, A, F, U, c, t, p, lejos):
        """Los giros (mundo) para que la punta quede en F colgando de A."""
        q = F - A; h = q @ U; e = q - U * h; r = float(np.linalg.norm(e)); e = e / r if r > 1e-5 else s.e; rel = (r - s.r0) / s.r0; b3 = np.clip(s.el[2] + s.ABRE[0] * rel, gr(-125), gr(35)) + c; b4 = np.clip(s.el[3] + s.ABRE[1] * rel, gr(-115), gr(20)) + t; di = lambda b: e * math.cos(b) + U * math.sin(b); alc = (s.L[0] + s.L[1]) * .998
        for w in np.linspace(0, 1, 14):      # no llega: la caña y el dedo se acuestan
            d3, d4 = di(b3 + w * gr(58)), di(b4 + w * gr(40)); C = F - d4 * s.L[3] - d3 * s.L[2]
            if np.linalg.norm(C - A) <= alc: break
        if np.linalg.norm(C - A) > alc:      # (la pata alzada: ahí lo que estira es apuntar la caña y el dedo hacia donde va la punta)
            te = math.atan2(h, r)
            for w in np.linspace(0, 1, 14):
                d3, d4 = di(b3 + w * (te - b3)), di(b4 + w * .8 * (te - b4)); C = F - d4 * s.L[3] - d3 * s.L[2]
                if np.linalg.norm(C - A) <= alc: break
        f = np.linalg.norm(C - A)
        if f > alc: lejos[s.k] = max(lejos.get(s.k, 0), f - alc)
        B, C2 = ma.codo(A, C, s.L[0], s.L[1], U); n = uni(np.cross(U, e)); n1 = n
        if abs(p) > 1e-4: x = uni(C2 - A); g = p * s.sg; K = np.array([[0, -x[2], x[1]], [x[2], 0, -x[0]], [-x[1], x[0], 0]]); Q = np.eye(3) + math.sin(g) * K + (1 - math.cos(g)) * K @ K; B = A + Q @ (B - A); n1 = Q @ n
        return [ma.marco(B - A, n1) @ s.M[0], ma.marco(C2 - B, n1) @ s.M[1], ma.marco(d3, n) @ s.M[2], ma.marco(d4, n) @ s.M[3]]
    def libre(s, R, w, a, b, d, e):
        """Suelta, por ángulos respecto del cuerpo: el muslo alzado `a`, y cada coyuntura doblada b, d y e."""
        z = s.az - s.sg * w; ex = v3(math.sin(z), 0, math.cos(z)); n = R @ uni(np.cross(UP, ex)); o = []; g = a
        for k, dobla in enumerate((0, b, d, e)): g = g - dobla; o.append(ma.marco(R @ (ex * math.cos(g) + UP * math.sin(g)), n) @ s.M[k])
        return o
class Zancudo:
    """El cuerpo: pecho (de donde cuelgan las patas), cabeza y panza. sueltos: [(hueso, número, eje)]; plomada: [(hueso, cuánto cuelga derecho)]; pistas: [(hueso, número)] corre ese hueso (número_x, _y, _z en metros, en el marco de su padre; _mx, _my, _mz en ejes del mundo); escalas: [(hueso, número)] lo hincha o lo aplasta a él solo (número_ex, _ey, _ez, 1 como está)."""
    def __init__(s, E, patas, pecho='lomo_2', cabeza='cabeza', panza=('panza_1', 'panza_2'), sueltos=(), plomada=(), pistas=(), escalas=(), firme=.6, piso=.010, tras=()):
        s.tras = {}; [s.tras.setdefault(E[n], []).append((q, e)) for n, q, e in tras]; s.E, s.P, s.pe, s.ca, s.pz = E, {q.k: q for q in patas}, E[pecho], None if cabeza is None else E[cabeza], [E[n] for n in panza]; s.sueltos = {}; s.plomada = {E[n]: k for n, k in plomada}; s.pistas = [(E[n], q) for n, q in pistas]; s.escalas = [(E[n], q) for n, q in escalas]; s.firme, s.piso = firme, piso; s.lejos = {}; s.anota = []; s.anotaE = []; s.de = {i: (q, j) for q in s.P.values() for j, i in enumerate(q.h)}
        for n, q, e in sueltos: s.sueltos.setdefault(E[n], []).append((q, e))
    def posar(s, p):
        E, g, r = s.E, lambda k, d=0.0: float(p.get(k, d)), math.radians; n = len(E); R, O = [None] * n, [None] * n; Rb = ry(r(g('guinada'))) @ rx(r(g('cabeceo'))) @ rz(r(g('alabeo'))); raiz = v3(g('x'), g('y'), g('z')); G = dict(x=rx, y=ry, z=rz); ex = {i: v3(g(q + '_x'), g(q + '_y'), g(q + '_z')) for i, q in s.pistas}; mun = {i: v3(g(q + '_mx'), g(q + '_my'), g(q + '_mz')) for i, q in s.pistas if any(q + e in p for e in ('_mx', '_my', '_mz'))}; s.anotaE.append([(g(q + '_ex', 1), g(q + '_ey', 1), g(q + '_ez', 1)) for _, q in s.escalas]); pat = None; su = {E[n]: q for n, q in (p.get('_sueltas') or {}).items()}
        for i in range(n):
            f = E.p[i]
            if f < 0: R[i], O[i] = Rb, E.a[i] + raiz; continue
            if i in mun: ex[i] = ex[i] + R[f].T @ mun[i]
            if i in su:      # (una pieza suelta: la postura dice dónde está en el mundo, y cuánto manda eso)
                X, G_, w = su[i]; O0 = O[f] + R[f] @ (E.a[i] - E.a[f]); O[i] = O0 + (v3(X) - O0) * w; R[i] = ma.slerp(R[f], G_, w); ex[i] = R[f].T @ (O[i] - O[f]) - (E.a[i] - E.a[f]); continue
            O[i] = O[f] + R[f] @ (E.a[i] - E.a[f] + ex.get(i, 0)); Q = R[f]
            if i == s.pe: Q = Q @ ry(r(g('pecho_y'))) @ rx(r(-g('pecho'))) @ rz(r(g('pecho_r')))
            elif i == s.ca: Q = Q @ ry(r(g('cabeza_y'))) @ rx(r(g('cabeza_p'))) @ rz(r(g('cabeza_r')))
            elif i in s.pz: j = s.pz.index(i); w = (1.0, .6, .45)[min(j, 2)]; Q = Q @ ry(r(g('panza_y') * w)) @ rx(r(g('panza') * w + g(f'panza_{j}'))) @ rz(r(g('panza_r') * w))
            elif i in s.de:
                q, j = s.de[i]
                if j == 0: pat = s._pata(q, p, O[i], R[s.pe])
                Q = pat[j]
            for q, e in s.sueltos.get(i, ()): Q = Q @ (G[e](r(g(q))) if isinstance(e, str) else en_eje(e, r(g(q))))
            if i in s.plomada: d = Q @ v3(0, 0, 1); Q = ma.slerp(Q, ry(math.atan2(d[0], d[2])) if abs(d[1]) < .97 else np.eye(3), s.plomada[i])
            for q, e in s.tras.get(i, ()): Q = Q @ (G[e](r(g(q))) if isinstance(e, str) else en_eje(e, r(g(q))))
            R[i] = Q
        s.O, s.R = O, R; s.anota.append([ex[i] for i, _ in s.pistas]); return raiz, np.stack([R[i] if E.p[i] < 0 else R[E.p[i]].T @ R[i] for i in range(n)])
    def _pata(s, q, p, A, Rt):
        g, r = lambda n, d=0.0: float(p.get(q.k + '_' + n, d)), math.radians; su = min(1.0, max(0.0, g('s'))); a = b = None
        if su < 1: b = q.clava(A, q.suelo + v3(g('x'), g('y'), g('z')), uni(Rt @ UP * (1 - s.firme) + UP * s.firme), r(g('ca')), r(g('de')), r(g('p')), s.lejos)
        if su > 0: a = q.libre(Rt, r(g('w')), r(g('a', 40)), r(g('b', 90)), r(g('d', 20)), r(g('e', 10)))
        if su <= 0: return b
        R = a if su >= 1 else [ma.slerp(x, y, su) for x, y in zip(b, a)]
        if s.piso is None or p.get('hondo'): return R
        X = A      # (la pata suelta que toca el piso se dobla y se arrastra: no lo cruza)
        for j in range(4):
            d = R[j] @ q.d[j]; Y = X + d * q.L[j]
            if Y[1] < s.piso: h = np.clip((s.piso - X[1]) / q.L[j], -1, 1); e = d * [1, 0, 1]; m = np.linalg.norm(e); e = e / m if m > 1e-4 else uni(Rt @ q.e * [1, 0, 1]); d2 = e * math.sqrt(max(0, 1 - h * h)) + UP * h; R[j] = gira_a(d, d2) @ R[j]; Y = X + d2 * q.L[j]
            X = Y
        return R

# ------------------------------------------------------------------ la marcha
class Compas:
    """Una marcha de muchas patas que cierra. fases: cuándo pisa cada una; rumbo: grados, hacia dónde avanza respecto de su frente (90: de costado, a su izquierda); centro: {pata: (x, z)} dónde queda el medio de su paso."""
    def __init__(s, dur, largo, fases, apoyo, alto, cuerpo=None, centro=None, cuelga=(0, -26), rumbo=0.0, pico=.36, llega=.42, gana=.45, desde=0.0): s.dur, s.largo, s.fases, s.apoyo, s.alto, s.cuerpo, s.centro, s.cuelga, s.pico, s.llega, s.gana, s.desde = dur, largo, fases, apoyo, alto, cuerpo, centro or {}, cuelga, pico, llega, gana, desde; s.d = (math.sin(gr(rumbo)), math.cos(gr(rumbo)))
    def __call__(s, f):
        f = (f + s.desde) % 1; p = dict(s.cuerpo(f)) if s.cuerpo else {}; mas = lambda n, v: p.__setitem__(n, p.get(n, 0.0) + v)
        for k, f0 in s.fases.items():
            ap = s.apoyo[k] if isinstance(s.apoyo, dict) else s.apoyo; al = s.alto[k] if isinstance(s.alto, dict) else s.alto; z, y, u = ma.pisada(f - f0, ap, s.largo * ap, al, s.gana, s.llega, s.pico); cx, cz = s.centro.get(k, (0, 0)); mas(k + '_x', cx + z * s.d[0]); mas(k + '_z', cz + z * s.d[1]); mas(k + '_y', y)
            if u >= 0: b = math.sin(math.pi * u) ** 1.2; mas(k + '_ca', s.cuelga[0] * b); mas(k + '_de', s.cuelga[1] * b)
        return p
    def pisadas(s, dur, de): return {q: ((s.fases[k] - s.desde) % 1) * dur for q, k in de.items()}      # de: {evento del motor: pata}
def tetrapodos(atraso=.04):
    """De a cuatro, cruzadas; dentro de cada cuarteto la de atrás pisa un pelo antes (la ola)."""
    A, B = ('l4', 'r3', 'l2', 'r1'), ('r4', 'l3', 'r2', 'l1'); return {**{k: i * atraso for i, k in enumerate(A)}, **{k: .5 + i * atraso for i, k in enumerate(B)}}
def patina(E, clip, B, M):
    """Cuánto resbala cada punta mientras pisa (milímetros por cuadro) contra el piso que corre."""
    n = len(clip['q']) - 1; v = np.array([M.d[0], 0, M.d[1]]) * M.largo / n; X = {k: [] for k in B.P}; o = {}
    for i in range(n + 1):
        O, R = pose(E, clip, i)
        for k, q in B.P.items(): X[k].append(O[q.h[3]] + R[q.h[3]] @ (q.P[4] - q.P[3]))
    for k in B.P:
        f0 = (M.fases[k] - M.desde) % 1; ap = (M.apoyo[k] if isinstance(M.apoyo, dict) else M.apoyo); m = 0
        for i in range(n):
            a, b = (i / n - f0) % 1, ((i + 1) / n - f0) % 1
            if a < ap and b < ap and b > a: d = X[k][i + 1] - X[k][i] + v; m = max(m, float(np.linalg.norm(d)), abs(float(X[k][i][1])))
        o[k] = round(m * 1000, 1)
    return o

# ------------------------------------------------------------------ hornear, mirar y guardar
def hornear(B, *a, **k):
    """Lo de marchas.py más las pistas que haya movido la postura: `pistas` {hueso: corrimiento} y `escalas` {hueso: tamaño}."""
    B.anota, B.anotaE = [], []; c = ma.hornear(B, *a, **k); n = len(c['q'])
    for q, de, L, quieto in (('pistas', B.anota, B.pistas, 0.0), ('escalas', getattr(B, 'anotaE', []), getattr(B, 'escalas', []), 1.0)):
        X = np.array(de, float).reshape(n, -1, 3) if L else np.zeros((n, 0, 3)); r = {B.E.n[i]: X[:, j] for j, (i, _) in enumerate(L) if np.abs(X[:, j] - quieto).max() > 1e-6}
        if r: c[q] = r
    return c
def pendulo(X, dt, hz, freno, bucle=False, tope=1.2):
    """Algo que cuelga de un punto que se mueve (X: cuadros x 3): cuánto se aparta de la plomada, en x y en z, en unidades de su largo (hz: su vaivén propio)."""
    X = np.asarray(X, float); n = len(X); w = 2 * math.pi * hz; L = 9.8 / w ** 2
    if bucle: d = X[-1] - X[0]; X = np.concatenate([X[:-1] + d * k for k in range(5)] + [X[-1:] + 4 * d])
    A = np.gradient(np.gradient(X, dt, axis=0), dt, axis=0); K = np.array([.25, .5, .25]); A = np.stack([np.convolve(np.pad(A[:, k], 1, mode='edge'), K, 'valid') for k in range(3)], 1); q, v, o = np.zeros(2), np.zeros(2), []; m = 12
    for i in range(len(X)):
        o.append(q.copy())
        for _ in range(m): v = v + (-w * w * (1 + np.clip(A[i, 1] / 9.8, -.8, 2)) * q - 2 * freno * w * v - A[i, [0, 2]] / L) * dt / m; q = q + v * dt / m; q = np.clip(q, -tope, tope)
    o = np.array(o); return np.concatenate([o[4 * (n - 1):4 * (n - 1) + n - 1], o[4 * (n - 1):4 * (n - 1) + 1]]) if bucle else o
def desarma(E, clip, t0, piezas, V, ev=None, **k):
    """Desde el segundo t0 el cuerpo se parte: cada pieza cae por su cuenta y con lo que traía. piezas: {nombre: dict(h=[huesos que van juntos, el primero manda], v=empujón, w=giro)}; V: {hueso: sus puntos en reposo}. Lo que no está en ninguna pieza sigue a su padre. Cambia el clip y lo devuelve."""
    fps = clip['fps']; n = len(clip['q']); i0 = int(round(t0 * fps)); O0, R0 = pose(E, clip, i0); O1, _ = pose(E, clip, max(0, i0 - 1)); de = {}
    for q, d in piezas.items():
        for h in d['h']: de[E[h]] = q
    for i in range(len(E)):
        if i not in de: de[i] = de.get(E.p[i])
    sim = {}
    for q, d in piezas.items():
        P = np.concatenate([(V[E.n[i]] - E.a[i]) @ R0[i].T + O0[i] for i in range(len(E)) if de[i] == q and E.n[i] in V and len(V[E.n[i]])]); c = P.mean(0); m = E[d['h'][0]]; sim[q] = (c, *piso_plano(P - c, (n - 1 - i0) / fps, c, np.eye(3), v3(d['v']) + (O0[m] - O1[m]) * fps * .5, d['w'], fps, **{**k, **d.get('k', {})}))
    Q = cb.m_de(np.asarray(clip['q'], float)); pi = {q: np.array(x, float) for q, x in (clip.get('pistas') or {}).items()}
    for f in range(i0, n):
        R, O = np.empty_like(R0), np.empty_like(O0)
        for i in range(len(E)): c, X, G = sim[de[i]]; g = G[f - i0]; R[i] = g @ R0[i]; O[i] = X[f - i0] + g @ (O0[i] - c)
        for i in range(len(E)):
            p = E.p[i]
            if p < 0: Q[f, i] = R[i]; clip['raiz'][f] = O[i] - E.a[i]; continue
            Q[f, i] = R[p].T @ R[i]; t = R[p].T @ (O[i] - O[p]) - (E.a[i] - E.a[p])
            if np.abs(t).max() > 1e-5 or E.n[i] in pi: pi.setdefault(E.n[i], np.zeros((n, 3)))[f] = t
    clip['q'] = cb.q_de(Q); clip['pistas'] = pi; clip['ev'].update(ev or {}); return clip
def pose(E, clip, i):
    """La posición y el giro de cada hueso en el mundo (con las pistas), como los arma cuerpo.ts."""
    Q = cb.m_de(clip['q'][i]); pi = {E[n]: X[i] for n, X in (clip.get('pistas') or {}).items()}; n = len(E); R, O = np.empty((n, 3, 3)), np.empty((n, 3))
    for k in range(n):
        p = E.p[k]
        if p < 0: R[k] = Q[k]; O[k] = E.a[k] + clip['raiz'][i] + pi.get(k, 0)
        else: R[k] = R[p] @ Q[k]; O[k] = O[p] + R[p] @ (E.a[k] - E.a[p] + pi.get(k, 0))
    return O, R
def puesta(E, P, clip, i):
    """La malla en ese cuadro (con pistas y escalas): puntos y normales."""
    O, R = pose(E, clip, i); M = R.copy()
    for n, X in (clip.get('escalas') or {}).items(): M[E[n]] = R[E[n]] * np.asarray(X[i])[None, :]
    Q = np.einsum('nk,nkij->nij', P.W, M[P.H]); t = np.einsum('nk,nki->ni', P.W, (O - np.einsum('nij,nj->ni', M, E.A))[P.H]); return np.einsum('nij,nj->ni', Q, P.V) + t, uni(np.einsum('nij,nj->ni', Q, P.N))
def tira(P, E, clip, cuadros, ruta=None, az=60, el=20, ppm=150, tam=(200, 150), centro=(0, .3, 0), luz='taller', ss=2, col=None, grupos=None, lejos=False):
    """Una fila de cuadros de un clip con el esqueleto puesto (lejos: la malla liviana)."""
    L = []; T = P.T
    if lejos: P.T = P.T2
    for i in cuadros: V, N = puesta(E, P, clip, i); L.append(cb.foto(P, az, el, ppm, tam, centro, ss, luz, V=V, N=N, grupos=grupos))
    P.T = T; im = cb.pegar(L, col or len(L), 1); return cb.guardar(im, ruta) if ruta else im
def guarda(ruta, ident, alto, P, E, clips, extra=None, alias=None):
    """El `.c3d` de comun_bestias.py y, si hay, las pistas de cada clip (`t` corrimiento, `e` tamaño) al final del binario."""
    cb.escribir_c3d(ruta, ident, alto, P, E, clips, extra=extra); con = {c['n']: c for c in clips if c.get('pistas') or c.get('escalas')}
    b = open(ruta, 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; J = json.loads(b[8:8 + n]); B = bytearray(b[8 + n:]); nom = {q: i for i, q in enumerate(E.n)}
    for h, n_ in zip(J['huesos'], E.n): h['n'] = n_      # (acá los huesos ya se llaman como los pide el motor)
    for c in J['clips']:
        if c['n'] not in con: continue
        r = {}
        for q, letra in (('pistas', 't'), ('escalas', 'e')):
            for h, X in (con[c['n']].get(q) or {}).items():
                X = np.array(X, float)
                if c['bucle']: X[-1] = X[0]
                while len(B) % 4: B.append(0)
                r.setdefault(nom[h], {})[letra] = len(B); B.extend(X.astype('<f4').tobytes())
        c['pistas'] = [dict(hueso=h, **o) for h, o in r.items()]
    for otro, uno in (alias or {}).items(): J['clips'].append(dict(next(c for c in J['clips'] if c['n'] == uno), n=otro))      # (el mismo clip con otro nombre: no pesa)
    t = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); t += b' ' * (-len(t) % 4); open(ruta, 'wb').write(b'C3D1' + struct.pack('<I', len(t)) + t + bytes(B)); print(f'  {len(con)} clips con pistas: {(8 + len(t) + len(B)) / 1024:.0f} KB')
def _examen(lb, ident, r, perdona):
    """Corre el examen y perdona solo lo que en este cuerpo no aplica (el que vuela no tiene patas en el piso)."""
    import io, contextlib
    if not perdona: return lb.comprobar(ident, r)
    s = io.StringIO()
    with contextlib.redirect_stdout(s): bien = lb.comprobar(ident, r)
    t = s.getvalue(); a, _, m = t.partition('  MAL:'); queda = [l for l in m.splitlines() if l.strip() and not any(q in l for q in perdona)]; print(a.rstrip()); print('  TODO BIEN' if not queda else '  MAL:\n' + '\n'.join(queda)); return bien or not queda
def comprobar(ident, huesos, clips, hundido=.02, tope=900, perdona=()):
    """El examen de leer_c3d_bestias.py con los huesos y los clips de esta familia."""
    import leer_c3d_bestias as lb
    lb.ESPECIAL[ident] = (clips, huesos, hundido); r = f'{cb.SALIDA}/{ident}.c3d'; bien = _examen(lb, ident, r, perdona); j, P, E, C, X = lb.leer(r); F = json.load(open(f'{cb.FICHAS}/{ident}.json'))
    for v in F['variantes']:
        g = [0] + v['grupos']; a, b = (int((np.isin(P.grupo[T[:, 0]].astype(int), g) & (P.parte[T[:, 0]] < 100)).sum()) for T in (P.T, P.T2)); print(f'    {v["n"]}: {a} triángulos, {b} la liviana')
    return bien
def mas_hondo(E, P, clip, grupos=None, cada=1):
    """Lo más bajo que llega la malla en el clip (metros), con qué hueso y en qué cuadro. Las telas no cuentan."""
    s = np.array([n.startswith(('tela', 'pelo', 'cuelga', 'hilo')) for n in E.n])[P.H[np.arange(len(P.H)), P.W.argmax(1)]] | (P.parte >= 100)
    if grupos is not None: s |= ~np.isin(P.grupo.astype(int), [0] + list(grupos))
    k = np.where(~s)[0]; q = cb.Trozo(P.V[k], P.N[k], np.zeros((1, 3), int), P.col[k], P.mat[k], P.H[k], P.W[k]); me = (9, '', 0)
    for i in range(0, len(clip['q']), cada): V, _ = puesta(E, q, clip, i); j = int(V[:, 1].argmin()); me = min(me, (round(float(V[j, 1]), 4), E.n[q.H[j, q.W[j].argmax()]], i))
    return me
