"""Las piezas de la arcanista que no son cara, pelo ni tela suelta: el corpiño, el cuello alto, el cinto con lo que cuelga, los vendajes, las manos, las botas y la vara. Cada función da mallas ya pintadas:
(V, N, T, C, M, pesos) en metros y en la postura en que se esculpe (Base.postura). C en sRGB de 0 a 1, M = aspereza, metal, cuánto deja pasar la luz y cuánto brilla."""
from heroina_base import *
import heroina_tela as H
from heroina_tela import radio, G, solido
c3 = lambda *x: np.array(x, float)
# los paños, del más claro al más hondo: la cara manda, después el paño gris, el abrigo de sangre vieja y el manto. (Los valores son los de su ficha: ver VALORES en exportar_heroe.cjs)
GRIS, GRIS_C, GRIS_O = c3(.455, .430, .385), c3(.585, .555, .500), c3(.235, .215, .195)
SANGRE, SANGRE_C, SANGRE_O = c3(.372, .142, .140), c3(.520, .235, .205), c3(.172, .070, .076)
CARBON, CARBON_C, CARBON_O = c3(.188, .194, .212), c3(.322, .330, .350), c3(.092, .096, .110)
CUERO, CUERO_C, CUERO_O = c3(.300, .195, .130), c3(.505, .355, .235), c3(.135, .088, .065)
BRONCE, BRONCE_C = c3(.560, .400, .205), c3(.840, .650, .380)
VENDA, VENDA_C, VENDA_O = c3(.395, .350, .300), c3(.560, .505, .435), c3(.170, .145, .125)
HILO, HILO_O = c3(.600, .440, .285), c3(.290, .195, .130)
HUESO, HUESO_C, HUESO_O = c3(.575, .515, .405), c3(.700, .645, .530), c3(.300, .240, .172)
MADERA, MADERA_C, MADERA_O = c3(.235, .165, .120), c3(.375, .275, .200), c3(.100, .068, .055)
ESCARCHA, ESCARCHA_C = c3(.500, .605, .695), c3(.700, .800, .870)
FUEGO, FUEGO_C = c3(1.0, .420, .080), c3(1.0, .820, .420)
RAYO, RAYO_C = c3(.300, .520, 1.0), c3(.740, .880, 1.0)
def mate(n, a, m=0.0, p=0.0, e=0.0): return np.broadcast_to(np.array([a, m, p, e], float), (n, 4)).copy()
def cose(L):
    """Junta mallas (V, N, T, ...)."""
    o = 0; R = [[] for _ in L[0]]
    for q in L:
        for i, x in enumerate(q): R[i].append(x + o if i == 2 else x)
        o += len(q[0])
    return tuple(np.concatenate(x) for x in R)
def tela_c(P, N, T, base, claro, hondo, s, gasto=.6, veta=(26, 5), cv=None):
    """El color de un paño: manchas grandes, el hilo a lo largo, los cantos gastados y los pliegues hondos."""
    cv = C.hondo(P, N, T, 4) if cv is None else cv; m = rn(P, 7, s, 3); h = rn(P * np.array([veta[0], veta[1], veta[0]]), 6, s + 1, 2); K = mez(base, claro, np.clip(.30 * sm(-.1, .7, m) + .22 * sm(0, .7, h) + gasto * sm(.53, .72, cv), 0, 1)); return mez(K, hondo, np.clip(.45 * sm(-.05, -.7, m) + .25 * sm(0, -.7, h) + .75 * sm(.48, .26, cv), 0, .92))
def tubo(P, r, lados=8, **k): V, N, T, uv = C.tubo_malla(P, r, lados, **k); return V, N, T, uv
def grilla(P, nu, nv, cerrada=False):
    T = C.caras(nu, nv, cerrada=cerrada)[1]; return P, C.normales_de(P, T), T
def giradas(V, N, T, campo=None, fuera=None):
    """Da vuelta las caras si miran para adentro."""
    k = ((V - fuera) * N).sum(1).mean() if fuera is not None else (N * campo(V)[1]).sum(1).mean(); return (V, -N, T[:, ::-1]) if k < 0 else (V, N, T)
def ribete(P, r, cerrado=False, paso=.011, s=0, col=HILO, hon=HILO_O, lados=5):
    """El borde cosido: un cordón por la orilla, con la puntada que se ve."""
    V, N, T, uv = C.tubo_malla(P, r, lados, abierto=not cerrado); k = .5 + .5 * np.sin(uv[:, 0] / paso * 2 * np.pi); V = V + N * (k[:, None] - .5) * r * .5; K = mez(hon, col, np.clip(.25 + .75 * k + .25 * rn(V, 60, s, 2), 0, 1)); return V, N, T, K, mate(len(V), .72)
def cadena(P, largo=.013, ancho=.0085, r=.0017, lados=4, vuelta=9, col=BRONCE):
    """Eslabones de verdad, uno de frente y uno de canto."""
    P = np.asarray(P, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(2, int(round(s[-1] / (largo * .78)))); L = []
    for i in range(n):
        t = (i + .5) / n * s[-1]; c = np.array([np.interp(t, s, P[:, k]) for k in range(3)]); d = u_(np.array([np.interp(min(s[-1], t + .004), s, P[:, k]) - np.interp(max(0, t - .004), s, P[:, k]) for k in range(3)])); a = u_(np.cross(d, [.2, .1, 1])); b = np.cross(d, a); e = a if i % 2 else b; th = np.linspace(0, 2 * np.pi, vuelta, endpoint=False); X = c + d * (np.sin(th) * largo / 2)[:, None] + e * (np.cos(th) * ancho / 2)[:, None]; V, N, T, uv = C.tubo_malla(X, r, lados, abierto=False); L.append((V, N, T, np.broadcast_to(mez(col, BRONCE_C, .5 + .5 * N[:, 1]), (len(V), 3)).copy(), mate(len(V), .38, .85)))
    return cose(L)
def rama(p0, d0, n0, largo, r0, ondas=.45, pasos=9, dado=None, sube=None):
    """Una grieta: camina sobre una superficie torciéndose."""
    P = [np.array(p0, float)]; d = u_(np.array(d0, float)); n = np.array(n0, float)
    for i in range(pasos): d = u_(d + np.cross(n, d) * dado.uniform(-ondas, ondas)); P.append(P[-1] + d * largo / pasos)
    return np.array(P), np.linspace(r0, r0 * .15, pasos + 1)
def pegada(P, campo, off): return C.pega(np.asarray(P, float), campo, off, 14) if False else _pega(P, campo, off)
def _pega(P, campo, off, veces=12):
    P = np.array(P, float)
    for _ in range(veces): d, N = campo(P); P -= N * np.clip(d - off, -.02, .02)[:, None]
    return P
def cinta_plana(P, N, w):
    """Una tira pegada: cada punto con su ancho. Da V, N, T."""
    P = np.asarray(P, float); t = u_(np.gradient(P, axis=0)); s = u_(np.cross(N, t)); w = np.broadcast_to(w, (len(P),))[:, None] / 2; V = np.stack([P - s * w, P + N * w * .5, P + s * w], 1).reshape(-1, 3); n = np.stack([u_(N - s * .5), N, u_(N + s * .5)], 1).reshape(-1, 3); T = C.caras(len(P), 3)[1]; k = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (k * n[T[:, 0]]).sum() > 0 else T[:, ::-1]; return V, n, T

# ---------------------------------------------------------------- el corpiño: el vestido fruncido al medio y el abrigo abierto encima
Y0, Y1 = 1.035, 1.432
def abre(y):
    """La orilla del abrigo adelante: (su derecha, su izquierda) en metros desde el medio."""
    return np.interp(y, [.72, 1.04, 1.16, 1.30, 1.42], [-.098, -.056, -.050, -.052, -.056]), np.interp(y, [.72, 1.04, 1.16, 1.30, 1.42], [.066, .046, .046, .050, .056])
def _pecho(ct, th, y, off): z0 = np.full(len(th), -.026); return radio(ct, y, th, z0, off), z0
def vestido(ct, nu=150, nv=84):
    """El vestido fruncido: los pliegues bajan de los hombros y se juntan en la costura del medio, a la altura del cinto. La brasa del pecho lo deja encendido alrededor."""
    u, v = H.rejilla(nu, nv); th = G(74) - u * G(148); y = 1.150 + (1.440 - 1.150) * v; r, z0 = _pecho(ct, th, y, .0055); x = np.sin(th) * r; z = z0 + np.cos(th) * r; an = np.arctan2(np.abs(x) + .004, np.maximum(y - 1.105, .004)); w_ = sm(.004, .022, np.abs(x)); pl = .0042 * np.sin(an * 21 + 1.2 * np.sin(y * 34 + x * 25)) * w_ * sm(1.405, 1.33, y); cos = -.0040 * np.exp(-(x / .0042) ** 2) * sm(1.395, 1.36, y); r = r + pl + cos + .0012 * rn(np.stack([x, y, z], 1), 34, 5, 2); P = np.stack([np.sin(th) * r, y, z0 + np.cos(th) * r], 1); T = C.caras(nu, nv)[1]; N = C.normales_de(P, T); P, N, T = giradas(P, N, T, ct); cv = C.hondo(P, N, T, 3); K = tela_c(P, N, T, GRIS, GRIS_C, GRIS_O, 44, .9, cv=cv); K = mez(K, GRIS_O, .50 * sm(.35, -.8, np.sin(an * 21 + 1.2 * np.sin(y * 34 + x * 25))) * w_ * sm(1.405, 1.33, y)); K = mez(K, GRIS_O * .9, sm(1.20, 1.16, y) * .5)
    q = np.hypot(P[:, 0] / .030, (P[:, 1] - 1.338) / .058); cal = sm(1.15, .1, q); K = mez(K, c3(.62, .200, .075), cal * .80); M = mate(len(P), .82, 0, .12); M[:, 3] = .055 * cal ** 1.5; bo = 1.392 + np.abs(P[:, 0]) * .95 - y + .0016 * rn(P, 70, 6, 2); K = mez(K, GRIS_C * .9, sm(.006, .002, bo) * .8); V, T2, n2, k2, m2 = C.recorta(P, T, bo, N, K, M); return V, u_(n2), T2, k2, m2
def chaqueta(ct, nu=230, nv=84):
    """El abrigo de la cintura para arriba: abierto adelante, fruncido atrás. Da la malla y sus dos orillas."""
    u, v = H.rejilla(nu, nv); y = 1.150 + (1.436 - 1.150) * v; aI, aD = abre(y); r1 = r2 = np.full(len(u), .12)
    for _ in range(4): t1, t2 = np.arcsin(np.clip(aD / r1, 0, .95)), np.arcsin(np.clip(-aI / r2, 0, .95)); r1 = _pecho(ct, t1, y, .0125)[0]; r2 = _pecho(ct, -t2, y, .0125)[0]
    th = t1 + u * (2 * np.pi - t1 - t2); r, z0 = _pecho(ct, th, y, .0115 - .0045 * sm(1.27, 1.34, y)); bo = np.minimum(u, 1 - u); pa = .0040 * np.sin(th * 24 + 2.2 * np.sin(y * 13)) * sm(.02, .07, bo) * (1 - .6 * sm(1.27, 1.34, y)); r = r + pa + .0014 * rn(np.stack([np.sin(th), y * 6, np.cos(th)], 1), 5, 7, 2) + .0020 * sm(.025, .0, bo); P = np.stack([np.sin(th) * r, y, z0 + np.cos(th) * r], 1); T = C.caras(nu, nv)[1]; N = C.normales_de(P, T); P, N, T = giradas(P, N, T, ct); cv = C.hondo(P, N, T, 3); K = tela_c(P, N, T, SANGRE, SANGRE_C, SANGRE_O, 40, .75, cv=cv); K = mez(K, SANGRE_O, .42 * sm(.2, -.8, np.sin(th * 24 + 2.2 * np.sin(y * 13))) * sm(.02, .07, bo)); K = mez(K, SANGRE_O, sm(1.20, 1.16, y) * .5); K = mez(K, HILO * .85, sm(.018, .010, bo) * .85); Q = P.reshape(nu, nv, 3); return (P, N, T, K, mate(len(P), .85, 0, .10)), (Q[0], Q[-1])
def grieta(ct, off=.0145):
    """La brasa que le quedó clavada: un tronco que baja por el esternón y sus raíces."""
    R = np.random.default_rng(23); L = []; piel = lambda P: _pega(P, ct, off)
    def tira(P, w, k):
        P = piel(P); N = ct(P)[1]; V, n, T = cinta_plana(P, N, w); t = np.repeat(np.linspace(0, 1, len(P)), 3); c = np.tile([0, 1, 0], len(P)); K = mez(FUEGO, FUEGO_C, np.clip(.75 * c * (1 - t * .8) * k, 0, 1)); K = mez(K, c3(.78, .16, .04), sm(.55, 1, t) * .8); M = mate(len(V), .5, 0, 0, 0); M[:, 3] = (.50 - .30 * t) * k * (.62 + .38 * c); L.append((V, n, T, K, M))
    y = np.linspace(1.400, 1.270, 20); x = .0032 * np.sin(y * 95) + .0025 * np.sin(y * 260 + 1); z = np.full(20, .12); tr = np.stack([x, y, z], 1); tira(tr, np.interp(np.linspace(0, 1, 20), [0, .25, .5, .8, 1], [.0022, .0068, .0076, .0035, .0010]), 1.0)
    for i in range(15):
        j = R.integers(3, 14); s = 1 if i % 2 else -1; p = tr[j]; a = G(R.uniform(-35, 50) - (y[j] - 1.34) * -420); P, w = rama(p, (s * np.cos(a), np.sin(a), 0), (0, 0, 1), R.uniform(.016, .036), R.uniform(.0030, .0048), .55, 7, R); tira(P, w, .85)
        if i % 3 == 0: P2, w2 = rama(P[4], (s * np.cos(a + .8), np.sin(a + .8), 0), (0, 0, 1), R.uniform(.010, .018), .0024, .5, 5, R); tira(P2, w2, .7)
    return cose(L)
# ---------------------------------------------------------------- el cuello alto del manto
def cuello(nu=84, nv=12):
    """Se para detrás de la nuca y abre dos puntas hacia afuera. Da la malla, su orilla de arriba y los puntos para apoyarle cosas."""
    a = np.linspace(-1, 1, nu); g = np.abs(a) * 153; s = np.sign(a); th = np.pi - np.abs(a) * G(153); i = lambda *k: np.interp(g, [0, 45, 90, 120, 140, 153], k)
    rb = i(.082, .080, .080, .078, .074, .070); yb = i(1.452, 1.448, 1.436, 1.425, 1.412, 1.400); rt = i(.118, .122, .136, .158, .172, .150); yt = i(1.572, 1.570, 1.556, 1.543, 1.532, 1.490); zc = -.024; v = np.linspace(0, 1, nv); P = np.empty((nu, nv, 3)); cur = np.sin(v * np.pi) ** 1.1
    for j in range(nv): k = v[j]; r = rb + (rt - rb) * (k ** 1.45) - .010 * cur[j] * sm(150, 60, g); y = yb + (yt - yb) * k; P[:, j] = np.stack([s * np.sin(th) * r, y, zc + np.cos(th) * r * i(.95, .95, .92, .92, .98, 1.10) + i(-.004, 0, 0, .004, .012, .016) * k], 1)
    P[:, :, 1] += .0035 * np.sin(a * 21)[:, None] * v ** 2; return P
# ---------------------------------------------------------------- las manos: vendadas hasta los nudillos, los dedos al aire
DEDOS = (((.100, .027, .000), (.043, .026, .021), 5, 1.0), ((.105, .008, -.0025), (.047, .030, .022), 1, 1.03), ((.101, -.0115, -.001), (.043, .028, .021), -3, .97), ((.092, -.029, .002), (.034, .021, .018), -8, .86))
def marco_mano(b, l):
    i = b.i[f'hand_{l}']; s = 1 if l == 'l' else -1; R = b.RS[i]; return b.TS[i], R @ v3(s, 0, 0), R @ v3(0, 0, 1), R @ v3(0, -1, 0)              # la muñeca; a lo largo, hacia el pulgar, hacia la palma
def mano(b, l, h=.0021, tris=None):
    o, L, U, W = marco_mano(b, l); c = Masas(); p = lambda q: o + L * q[0] + U * q[1] + W * q[2]; R = np.stack([L, U, W], 1); D = []
    c.huevo(p((.004, 0, 0)), (.028, .0265, .0185), R, k=.014); c.huevo(p((.054, .002, -.0005)), (.052, .0385, .0125), R, k=.016); c.huevo(p((.036, .025, .010)), (.031, .0150, .0130), R, k=.012); c.huevo(p((.044, -.025, .007)), (.037, .0125, .0115), R, k=.012); c.huevo(p((.060, .002, .0165)), (.026, .019, .0075), R, k=.010, op=C.QUITA)
    for m, F, ab, g in DEDOS:
        q = np.array(m); P = [q]; a = 0.0; z = G(ab)
        for l_, cu_ in zip(F, (7, 11, 7)): a += G(cu_); q = q + v3(math.cos(a) * math.cos(z), math.cos(a) * math.sin(z), math.sin(a)) * l_; P.append(q)
        Q = [p(x) for x in P]; D.append(Q); c.tubo([p((.020, m[1] * .45, -.0070)), p((.070, m[1] * .88, -.0085)), p((m[0] - .004, m[1], m[2] - .0050))], [.0040, .0050, .0072], k=.007); c.tubo(Q, np.array([.0094, .0086, .0078, .0060]) * g, k=.0035, capa=1); [c.huevo(Q[k], r * g, k=.004, capa=1) for k, r in ((0, .0112), (1, .0097), (2, .0086))]
        d = u_(Q[3] - Q[2]); c.huevo(Q[3] - d * .0035 - W * .0040 * g, np.array([.0062, .0052, .0022]) * g, np.stack([d, u_(np.cross(W, d)), W], 1), k=.0010, capa=1, tag=5)
    P = [p(x) for x in ((.022, .020, .010), (.053, .043, .018), (.080, .055, .023), (.105, .062, .025))]; c.tubo(P, [.0140, .0112, .0100, .0072], k=.006, capa=2); c.huevo(P[2], .0112, k=.005, capa=2); d = u_(P[3] - P[2]); c.huevo(P[3] - d * .003 + (U * .3 - W) * .0050, (.0070, .0060, .0022), np.stack([d, u_(np.cross(W, d)), W], 1), k=.001, capa=2, tag=5); c.junta(1, 0, k=.0065); c.junta(2, 0, k=.010)
    V, N, T, tg = c.malla(h, tris, m=3); q = np.stack([(V - o) @ L, (V - o) @ U, (V - o) @ W], 1); return V, N, T, tg, q, D, P
def pinta_mano(V, N, T, tg, q, izq, cara):
    """`cara`: el color de la piel. Los dedos al aire desde el nudillo; lo demás, venda oscura que da vueltas."""
    a, k, w = q.T; cv = C.hondo(V, N, T, 3); lim_ = np.interp(k, [-.04, -.012, .008, .03, .05], [.104, .116, .122, .115, .060]) + .004 * rn(V, 90, 61, 2); des = sm(-.0015, .0015, a - lim_); pul = (k > .036) & (a > .040); des = np.where(pul, sm(-.0015, .0015, (a - .040) * .8 + (k - .036) * .6 - .021 + .002 * rn(V, 90, 62, 2)), des)
    piel = mez(cara * [.90, .84, .82], cara * [.86, .66, .60], .55 * sm(.55, .75, cv)); piel = mez(piel, cara * [.62, .48, .44], .75 * sm(.46, .22, cv)); piel = mez(piel, cara * [1.0, .86, .80], (tg == 5) * .8); piel = mez(piel, c3(.33, .25, .21), sm(.2, .7, rn(V, 70, 63, 3)) * .35)
    f_ = (a * 62 + k * 16 + .35 * rn(V, 40, 64, 2)) % 1.0; ve = mez(VENDA * .80, VENDA_C * .82, sm(.25, .9, f_)); ve = mez(ve, VENDA_O * .85, np.clip(sm(.20, .02, f_) * .9 + .6 * sm(.46, .25, cv), 0, 1)); K = mez(ve, piel, des); M = mate(len(V), .80); M[:, 0] = .80 - .30 * des; M[:, 2] = .22 * des
    if izq: h = sm(.095, .015, a + .015 * rn(V, 45, 65, 2)) * sm(.012, -.004, w) * (1 - des); K = mez(K, mez(ESCARCHA, ESCARCHA_C, sm(-.2, .5, rn(V, 120, 66, 2))), h * .92); M[:, 0] -= .35 * h
    return np.clip(K, 0, 1), M
def vendas(b, l, nu=26, nv=70):
    """El antebrazo vendado en espiral, del codo a la muñeca. El izquierdo termina en escarcha."""
    S, E, W = (b.TS[b.i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand')); u, v = H.rejilla(nu, nv, True); th = u * 2 * np.pi; eje = np.array([E + (S - E) * .20, E, E + (W - E) * .5, W, W + (b.TS[b.i[f'middle_01_{l}']] - W) * .16]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(eje, axis=0), axis=1))]); t = v * L[-1]; P = np.stack([np.interp(t, L, eje[:, i]) for i in range(3)], 1); d = u_(np.where((t < L[1])[:, None], E - S, W - E)); x = np.tile(v3(1, 0, 0), (len(u), 1)); x = u_(x - d * (x * d).sum(1, keepdims=True)); z = np.cross(d, x)
    f_ = (t / .0225 + u + .22 * np.sin(t * 90 + th) + .12 * rn(P * 1.0, 30, 70, 2)) % 1.0; vu = np.floor(t / .0225 + u); r = np.interp(t / L[-1], [0, .25, .42, .75, .94, 1], [.0375, .0385, .0385, .0335, .0285, .0280]); r = r + .0038 * f_ ** 1.3 - .0014; el = 1 + .10 * np.cos(2 * th); V = P + (x * (np.cos(th) * el)[:, None] + z * np.sin(th)[:, None]) * r[:, None]; T = C.caras(nu, nv, cerrada=True)[1]; N = C.normales_de(V, T); V, N, T = giradas(V, N, T, fuera=P)
    to = np.sin(vu * 5.3 + 1.0) * .5 + .5; K = mez(VENDA * (.84 + .2 * to)[:, None], VENDA_C, sm(.45, 1, f_) * .75); K = mez(K, VENDA_O, sm(.22, .0, f_) * .92); K = mez(K, VENDA_O, sm(0, .8, rn(V, 24, 71, 3)) * .4); M = mate(len(V), .85); es = np.zeros(len(V))
    if l == 'l': es = sm(.50, .82, t / L[-1] + .13 * rn(V, 28, 72, 3)); K = mez(K, mez(ESCARCHA, ESCARCHA_C, sm(-.3, .5, rn(V, 90, 73, 2)) * f_ ** .5), es * .95); M[:, 0] -= .40 * es; M[:, 3] = .012 * es
    return V, N, T, K, M, t / L[-1]
def plumas(b, n=54, semilla=4):
    """La escarcha que le crece en el antebrazo izquierdo: agujas echadas hacia la mano, como un plumaje de hielo."""
    R = np.random.default_rng(semilla); E, W = b.TS[b.i['lowerarm_l']], b.TS[b.i['hand_l']]; o, L_, U, P_ = marco_mano(b, 'l'); d = u_(W - E); x = u_(v3(1, 0, 0) - d * d[0]); z = np.cross(d, x); G_ = []
    for i in range(n):
        t = R.uniform(.52, 1.16); a = R.uniform(0, 2 * np.pi) if t < 1 else R.uniform(-1.2, 1.2); r = np.interp(t, [.5, .95, 1.16], [.0345, .0290, .0200]); f_ = x * np.cos(a) * 1.08 + z * np.sin(a); p = E + (W - E) * t + f_ * r * (1 if t < 1 else .9); q = u_(d + f_ * R.uniform(.22, .55) + R.normal(0, .12, 3)); la = R.uniform(.013, .036) * np.interp(t, [.5, .75, 1.0, 1.16], [.45, .9, 1.0, .6]); w = la * .135 + .0012; e1 = u_(np.cross(q, f_)); e2 = np.cross(q, e1); V = np.array([p + e1 * w, p + e2 * w * .6, p - e1 * w, p - e2 * w * .6, p + q * la + f_ * la * .10]); T = np.array([[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]); N = u_(np.array([e1, e2, -e1, -e2, q])); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (c[0] @ (e1 + e2)) > 0 else T[:, ::-1]
        G_.append((V, N, T, np.array([ESCARCHA * R.uniform(.80, 1.0)] * 4 + [ESCARCHA_C]), mate(5, .22, 0, .5, .035), np.full(5, t)))
    return cose(G_)
# ---------------------------------------------------------------- las botas
def bota(b, s, h=.0042):
    c = Masas(); x = .077 * s; q = lambda a, y, z: v3(x + a * s, y, z)
    c.caja(q(.003, .013, -.004), (.030, .0125, .080), r=.010, k=.012); c.huevo(q(.007, .018, .098), (.037, .0165, .048), k=.014); c.caja(q(0, .020, -.064), (.0295, .020, .0270), r=.008, k=.008); c.cap(q(0, .055, -.052), q(.006, .043, .085), .0345, .0295, k=.022); c.huevo(q(.007, .037, .108), (.0345, .0285, .0440), k=.020); c.cap(q(0, .110, -.030), q(.002, .064, .058), .0400, .0300, k=.030); c.cap(q(0, .170, -.030), q(0, .072, -.038), .0440, .0410, k=.030)
    c.cap(q(0, .430, -.010), q(0, .165, -.028), .0510, .0445, k=.030); c.huevo(q(.002, .335, -.029), (.0520, .100, .0550), k=.030); c.huevo(q(0, .438, -.008), (.0555, .014, .0550), k=.008); c.huevo(q(0, .466, -.008), (.0455, .026, .0445), k=.004, op=C.QUITA); return c
def pinta_bota(V, N, T, s):
    y = V[:, 1]; cv = C.hondo(V, N, T, 3); arr = np.sin(y * 210 + 5 * rn(V, 14, 80 + s, 2)) * sm(.05, .11, y) * sm(.24, .17, y); K = mez(CUERO * .78, CUERO_C * .80, np.clip(.35 * sm(-.1, .6, rn(V, 16, 82, 3)) + .75 * sm(.55, .78, cv) + .22 * arr, 0, 1)); K = mez(K, CUERO_O, np.clip(.8 * sm(.46, .24, cv) + .35 * sm(0, -.6, rn(V, 9, 83, 3)) + .25 * sm(0, -1, arr), 0, .9)); K = mez(K, CUERO_O * .85, sm(.030, .022, y) * .85); K = mez(K, c3(.33, .275, .215), sm(.17, .02, y + .05 * rn(V, 11, 84, 3)) * .50); return K, mate(len(V), .62)
def correas_bota(b, s, campo):
    L = []; x = .077 * s
    for k, (fa, gi) in enumerate(((0.4, 1), (2.6, -1))): t = np.linspace(0, 1, 46); th = fa + gi * t * 2 * np.pi * 2.1; y = .150 + .270 * t; P = np.stack([x + np.sin(th) * .075, y, -.022 + np.cos(th) * .075], 1); P = _pega(P, campo, .0028); N = campo(P)[1]; V, n, T = cinta_plana(P, N, .0165); K = mez(CUERO * .95, CUERO_C, np.tile([.15, .55, .15], len(t))); K = mez(K, CUERO_O, sm(.1, .7, rn(V, 30, 85 + k, 2)) * .5); L.append((V, n, T, K, mate(len(V), .60)))
    a = np.linspace(-1.75, 1.75, 17); P = np.stack([x + np.sin(a) * .050 * 1.0, .092 - .030 * np.cos(a) * 0 + .022 * np.cos(a), .012 + np.cos(a) * .034], 1); P = _pega(P, campo, .0032); N = campo(P)[1]; V, n, T = cinta_plana(P, N, .0190); L.append((V, n, T, mez(CUERO, CUERO_C, np.tile([.1, .6, .1], len(a))), mate(len(V), .55))); p = _pega(np.array([[x + .034 * s, .098, .030]]), campo, .0060)[0]; n_ = campo(p[None])[1][0]; e1 = u_(np.cross(n_, [0, 0, 1])); e2 = np.cross(n_, e1); th = np.linspace(0, 2 * np.pi, 12, endpoint=False); sq = 1 / np.maximum(np.abs(np.cos(th)), np.abs(np.sin(th))) ** .7; V, N, T, _ = C.tubo_malla(p + e1 * (np.cos(th) * sq * .0125)[:, None] + e2 * (np.sin(th) * sq * .0135)[:, None], .0022, 5, abierto=False); L.append((V, N, T, np.broadcast_to(BRONCE, (len(V), 3)).copy(), mate(len(V), .40, .8))); return cose(L)
def piernas(b):
    c = Masas()
    for s, l in ((1, 'l'), (-1, 'r')): c.cap((.074 * s, .92, -.012), b.TS[b.i[f'calf_{l}']] + v3(0, .02, .004), .060, .037, k=.03); c.cap(b.TS[b.i[f'calf_{l}']], b.TS[b.i[f'foot_{l}']] + v3(0, .22, .008), .037, .038, k=.03)
    return c
# ---------------------------------------------------------------- lo que hace falta para vestir los paños soltados (heroina_tela.py): más fino, el ruedo hecho jirones y los bordes cosidos
def fina(X, n, k, cerrada=False):
    """La grilla con k veces más puntos. Da X, u, v y cuántos son."""
    P = np.asarray(X).reshape(*n, 3)
    if cerrada: P = np.concatenate([P[-3:], P, P[:4]]); Q = C.afina(P, k)[3 * k:-3 * k - 1]; u = np.arange(len(Q)) / len(Q)
    else: Q = C.afina(P, k); u = np.linspace(0, 1, len(Q))
    v = np.linspace(0, 1, Q.shape[1]); return Q.reshape(-1, 3), np.repeat(u, len(v)), np.tile(v, len(u)), (len(u), len(v))
def largos(X, n): """Cuánto falta de paño hasta el ruedo y cuánto se lleva andado a lo ancho (m)."""; P = X.reshape(*n, 3); d = np.linalg.norm(np.diff(P, axis=1), axis=2); s = np.concatenate([np.zeros((n[0], 1)), np.cumsum(d, 1)], 1); w = np.linalg.norm(np.diff(P[:, -1], axis=0), axis=1); a = np.concatenate([[0], np.cumsum(w)]); return (s[:, -1:] - s).ravel(), np.repeat(a, n[1])
def filo(s, semilla, paso, hondo, punta=.16):
    """El ruedo roto: cuánto le falta al paño en cada lugar. Picos desparejos, de punta larga."""
    R = np.random.default_rng(semilla); X, Y, alto = [s.min() - paso], [0.0], False
    while X[-1] < s.max() + paso: alto = not alto; X.append(X[-1] + paso * R.uniform(.22, .78)); Y.append(hondo * R.uniform(.35, 1.0) if alto else hondo * R.uniform(0, punta))
    return np.interp(s, X, Y)
def rotos(P, h, hasta, semilla, cuanto=.30): """Los agujeros: rasgados a lo largo, más seguidos cerca del ruedo. Positivo afuera del agujero."""; return cuanto + .55 * sm(0, hasta, h) - rn(P * [1, .22, 1], 34, semilla, 2)
def orla(P, n, lado, desde=0.0, hasta=1.0):
    """La línea de un borde de la grilla: 'u0', 'u1' (los costados) o 'v1' (el ruedo)."""
    G_ = P.reshape(*n, 3); L = dict(u0=G_[0], u1=G_[-1], v0=G_[:, 0], v1=G_[:, -1])[lado] if isinstance(lado, str) else G_[:, lado]; m = len(L); return L[int(desde * (m - 1)):int(hasta * (m - 1)) + 1]
def parejo(P, paso): P = np.asarray(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(3, int(L[-1] / paso) + 1); t = np.linspace(0, L[-1], n); return np.stack([np.interp(t, L, P[:, i]) for i in range(3)], 1)
def sobre(V, N):
    """Para apoyar cosas en un paño: da el punto y la normal de afuera más cerca de (x, y) por delante."""
    from scipy.spatial import cKDTree
    k = (N[:, 2] > .15); t = cKDTree(V[k][:, :2]); Vk, Nk = V[k], N[k]
    def f_(p, r=.012):
        p = np.atleast_2d(p); O, M = [], []
        for q in p: j = t.query_ball_point(q[:2], r) or [t.query(q[:2])[1]]; z = Vk[j, 2]; m = z > z.max() - .02; j = np.array(j)[m]; O.append([q[0], q[1], Vk[j, 2].max()]); M.append(u_(Nk[j].mean(0)))
        return np.array(O), np.array(M)
    return f_
# ---------------------------------------------------------------- la cintura: el fajín, los cintos cruzados y lo que cuelga
def alrededor(ct, y, th, off): r = radio(ct, y, th, np.full(len(th), -.026), off, .30); return np.stack([np.sin(th) * r, y, -.026 + np.cos(th) * r], 1)
def fajin(ct, nu=120, nv=30):
    """Vueltas de paño y cuero crudo, una montada en la otra."""
    u, v = H.rejilla(nu, nv, True); th = u * 2 * np.pi; y = 1.040 + .142 * v + .006 * np.sin(th + .7) * (1 - v); f_ = (v * 3.6 + .16 * np.sin(th * 1 + .8) + .10 * np.sin(th * 2 + 2.0)) % 1.0; P = alrededor(ct, y, th, .0155); d = .0075 * f_ ** .8 + .0014 * np.sin(th * 34 + v * 20 + 3 * np.sin(v * 9)) * np.sin(np.pi * f_) + .0012 * rn(P, 40, 90, 2); q = P - [0, 0, -.026]; q[:, 1] = 0; P = P + u_(q) * d[:, None]; V, N, T = grilla(P, nu, nv, True); V, N, T = giradas(V, N, T, ct); cv = C.hondo(V, N, T, 3)
    K = mez(CUERO * [.92, .84, .88], CUERO_C * .82, sm(.45, 1.0, f_) * .55); K = mez(K, CUERO_O, np.clip(sm(.22, .02, f_) * .95 + .5 * sm(.46, .25, cv) + .3 * sm(.1, .8, rn(P, 16, 91, 3)), 0, .95)); return V, N, T, K, mate(len(V), .74)
def cinto(ct, alto, ancho, off, semilla=0, n=92, grueso=.0045, col=1.0):
    """Un cinto de cuero alrededor. `alto(x, th)`: a qué altura pasa."""
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); y = np.full(n, 1.08)
    for _ in range(4): P = alrededor(ct, y, th, off); y = alto(P[:, 0], th)
    P = alrededor(ct, y, th, off); D = P - [0, 0, -.026]; D[:, 1] = 0; V, N, T = C.correa(P, D, (0, 1, 0), ancho, grueso, True); k = np.tile([0, 1, 1, 0], n); g = rn(V, 38, 95 + semilla, 3); K = mez(CUERO * col, CUERO_C * col, np.clip(.30 * k + .45 * sm(.0, .7, g), 0, 1)); K = mez(K, CUERO_O, np.clip(.75 * (1 - k) + .5 * sm(0, -.7, g), 0, .9)); return (V, N, T, K, mate(len(V), .58)), P, u_(D)
def marco(P, D, x):
    """El lugar de un cinto donde pasa por esa x adelante: punto, hacia su izquierda por el cinto, arriba y afuera."""
    k = np.where(D[:, 2] > 0)[0]; i = k[np.abs(P[k, 0] - x).argmin()]; d = D[i]; t = u_(P[(i + 1) % len(P)] - P[i - 1]); a = u_(np.cross(d, t)); a = a * np.sign(a[1]); return P[i], u_(np.cross(a, d)), a, d
def aro(c, e1, e2, r1, r2, g, n=18, lados=5, cuadrado=1.0, col=BRONCE, rug=.36):
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); s = 1 / np.maximum(np.abs(np.cos(th)), np.abs(np.sin(th))) ** (1 - cuadrado) if cuadrado < 1 else np.ones(n); X = c + e1 * (np.cos(th) * s * r1)[:, None] + e2 * (np.sin(th) * s * r2)[:, None]; V, N, T, _ = C.tubo_malla(X, g, lados, abierto=False); return V, N, T, np.broadcast_to(col, (len(V), 3)) * np.clip(.80 + .35 * N[:, 1:2] + .25 * rn(V, 90, 7, 2)[:, None], .45, 1.4), mate(len(V), rug, .85)
def palito(a, b, r, col=BRONCE, m=(.38, .85), lados=5): V, N, T, _ = C.tubo_malla(np.array([a, (np.asarray(a) + b) / 2, b], float), r, lados); return V, N, T, np.broadcast_to(col, (len(V), 3)).copy(), mate(len(V), *m)
def bloque(c, R, h, r, tris=None, paso=.0045, quita=()):
    """Una caja de cantos gastados, hecha de masa. R: columnas = derecha, arriba, afuera."""
    q = Masas(); q.caja(c, h, R, r=r, k=r); [q.huevo(a, b_, R, k=.003, op=C.QUITA) for a, b_ in quita]; V, N, T, _ = q.malla(paso, tris, m=3); return V, N, T, (V - c) @ R
def bolsa(p, R, w=.046, h=.060, g=.021):
    """La bolsa del costado: cuero viejo, tapa redonda, su correa y la punta de bronce."""
    q = Masas(); at = lambda x, y, z: p + R @ v3(x, y, z); q.huevo(at(0, -.012, 0), (w * 1.02, h * .94, g * 1.12), R, k=.012); q.caja(at(0, -.010, -.002), (w * .92, h * .80, g * .80), R, r=.012, k=.010); q.caja(at(0, .020, .0045), (w * 1.02, h * .60, g * .98), R, r=.012, k=.0025, capa=1); q.huevo(at(0, -.016, .0065), (w * .96, h * .46, g * .95), R, k=.006, capa=1); q.junta(1, 0, k=.0012); V, N, T, _ = q.malla(.0042, m=3); V = V + N * (.0011 * rn(V, 60, 101, 2))[:, None]; N = C.normales_de(V, T); l = (V - p) @ R; cv = C.hondo(V, N, T, 3); K = mez(CUERO * 1.05, CUERO_C, np.clip(.6 * sm(.54, .74, cv) + .35 * sm(0, .7, rn(V, 26, 102, 3)), 0, 1)); K = mez(K, CUERO_O, np.clip(.85 * sm(.46, .26, cv) + .4 * sm(0, .8, rn(V, 17, 103, 3)), 0, .9)); K = mez(K, HILO * .9, sm(.0016, .0004, np.abs(np.abs(l[:, 0]) - w * .86)) * (l[:, 2] > 0) * (l[:, 1] > -.03) * .7); L = [(V, N, T, K, mate(len(V), .60))]
    a, b_ = at(0, .030, g * 1.22), at(0, -.044, g * 1.30); P = np.stack([a + (b_ - a) * t + R[:, 2] * .004 * math.sin(math.pi * t) for t in np.linspace(0, 1, 7)]); V, n, T = cinta_plana(P, np.tile(R[:, 2], (7, 1)), .015); L.append((V, n, T, mez(CUERO * .9, CUERO_C, np.tile([.1, .6, .1], 7)), mate(len(V), .55))); L.append(aro(at(0, -.018, g * 1.36), R[:, 0], R[:, 1], .0115, .0095, .0021, 12, 4, .4)); return cose(L)
def estuche(p, R, h=(.0155, .050, .0135)):
    V, N, T, l = bloque(p, R, h, .006, paso=.0040); K = mez(CUERO * .9, CUERO_C * .9, np.clip(.8 * sm(.55, .8, C.hondo(V, N, T, 3)) + .3 * sm(0, .7, rn(V, 30, 111, 3)), 0, 1)); f_ = np.abs(l[:, 1] - .030) < .005; f2 = np.abs(l[:, 1] + .034) < .004; K = mez(K, BRONCE, (f_ | f2) * 1.0); M = mate(len(V), .6); M[f_ | f2, 1] = .8; M[f_ | f2, 0] = .4; return V, N, T, K, M
def palo_(P, r, col): V, N, T, _ = C.tubo_malla(C.curva(P, 6), r, 4); return V, N, T, np.broadcast_to(col, (len(V), 3)).copy(), mate(len(V), .42, .8)
def libro(p, R, h=(.0455, .0800, .0145), fi=2):
    """El grimorio: tapas de cuero negro, el canto de las hojas, cantoneras y un signo de bronce."""
    q = Masas(); at = lambda x, y, z: p + R @ v3(x, y, z)
    for s in (1, -1): q.caja(at(0, 0, s * (h[2] - .0022)), (h[0], h[1], .0024), R, r=.0016, k=.001)
    q.caja(at(-h[0] + .0030, 0, 0), (.0034, h[1], h[2]), R, r=.003, k=.002); q.caja(at(.0015, 0, 0), (h[0] - .0060, h[1] - .0050, h[2] - .0032), R, r=.001, k=.0006, capa=1); V, N, T, _ = q.malla(.0032, m=3); l = (V - p) @ R; ho = (np.abs(l[:, 2]) < h[2] - .0040) & (l[:, 0] > -h[0] + .0075); g = rn(V, 40, 121, 3); K = mez(c3(.215, .205, .220), c3(.360, .335, .330), np.clip(.5 * sm(0, .8, g) + .6 * sm(.55, .8, C.hondo(V, N, T, 3)), 0, 1)); K = mez(K, c3(.110, .100, .110), sm(0, -.8, g) * .5); K = mez(K, mez(c3(.62, .54, .40), c3(.42, .34, .24), .5 + .5 * np.sin(l[:, 2] * 2600)), ho * 1.0); L = [(V, N, T, K, mate(len(V), .56))]; z = h[2] + .0012; n_ = R[:, 2]
    def raya(Q, w, off=0.0): Q = np.array([at(x, y, z + off) for x, y in Q]); V, n, T = cinta_plana(parejo(Q, .014) if len(Q) == 2 else Q, np.tile(n_, (len(parejo(Q, .014)) if len(Q) == 2 else len(Q), 1)), w); L.append((V, n, T, mez(BRONCE * .75, BRONCE_C, np.tile([.1, .9, .1], len(V) // 3)), mate(len(V), .36, .85)))
    a, b_ = h[0] - .0035, h[1] - .0035
    for q0, q1 in (((-a, -b_), (a, -b_)), ((a, -b_), (a, b_)), ((a, b_), (-a, b_)), ((-a, b_), (-a, -b_))): raya([q0, q1], .0062)
    if fi < 2: return cose(L)
    d = [(0, .034), (.020, .004), (0, -.028), (-.020, .004)]; [raya([d[i], d[(i + 1) % 4]], .0030) for i in range(4)]; d = [(0, .018), (.0105, .004), (0, -.012), (-.0105, .004)]; [raya([d[i], d[(i + 1) % 4]], .0022) for i in range(4)]; raya([(0, .066), (0, .034)], .0026); raya([(0, -.028), (0, -.062)], .0026); raya([(-.016, -.044), (.016, -.044)], .0022); return cose(L)
def cordon(P, r=.0036, s=0, col=HILO, hon=HILO_O): V, N, T, uv = C.tubo_malla(P, r, 6, trenza=.30, vueltas=520, cabos=2); k = .5 + .5 * np.cos(2 * uv[:, 1] - uv[:, 0] * 520); return V, N, T, mez(hon, col, np.clip(.15 + .85 * k, 0, 1)), mate(len(V), .78)
def cintura(b, ct, en, cf, fi=2):
    """Todo lo de la cintura. `en`: el paño del abrigo donde se apoya lo que cuelga (sobre()). `cf`: el cuerpo con el vuelo de la falda, para el cinto de abajo. Da [(nombre, malla, dónde se pega)]. `fi`: 2 de cerca, con cada eslabón,
    1 de jugar (la cadena es un hilo de bronce), 0 de lejos (solo los cintos, el libro y la bolsa)."""
    cad = cadena if fi == 2 else (lambda P, largo=.013, ancho=.0085, r=.0017, **k: palo_(P, ancho * .36, BRONCE)); R_ = []; f_ = fajin(ct); c2 = lambda P: (lambda d, N: (d - .021, N))(*ct(P)); A, PA, DA = cinto(ct, lambda x, th: 1.086 - .050 * x / .13 + .012 * sm(.3, -.5, np.cos(th)), .029, .0245, 0); B, PB, DB = cinto(ct, lambda x, th: 1.090 + .036 * x / .13 - .010 * sm(.3, -.5, np.cos(th)), .024, .0292, 1, col=.92); D, PD, DD = cinto(cf, lambda x, th: 1.052 - .056 * np.minimum(1, np.abs(x) / .15) ** 1.6 - sm(.25, -.6, np.cos(th)) * .062 * (1 - np.minimum(1, np.abs(x) / .15) ** 1.6), .026, .0165, 2, col=1.08)
    T_ = [f_, A, B, D]; p, l, a, d = marco(PA, DA, -.024); q = p + d * .0062; T_ += [aro(q, l, a, .0235, .0165, .0030, 20, 5, .25), palito(q - l * .022, q + l * .020 + d * .002, .0021)]; p, l, a, d = marco(PB, DB, .058); q = p + d * .0068; T_ += [aro(q, l, a, .0205, .0205, .0034, 22, 6), palito(q - l * .020, q + l * .018 + d * .002, .0022)]
    for x in (-.085, -.070, .012, .026, .100) if fi == 2 else (): p, l, a, d = marco(PA if x < .05 else PB, DA if x < .05 else DB, x); V, N, T, _ = C.tubo_malla(np.array([p + d * .0035, p + d * .0055, p + d * .0062]), np.array([.0042, .0040, .0018]), 7); T_.append((V, N, T, np.broadcast_to(BRONCE_C * .9, (len(V), 3)).copy(), mate(len(V), .35, .85)))
    p0, _, _, d0 = marco(PB, DB, .100); p1, l1, a1, d1 = marco(PD, DD, .105); an = p1 + d1 * .0280 + a1 * -.012; T_ += [cad(C.curva([p0 + d0 * .006, (p0 + an) / 2 + d1 * .010, an + a1 * .018], 14)), aro(an, l1, a1, .0180, .0180, .0032, 20, 5)]; p2, _, _, d2 = marco(PA, DA, -.095); p3, _, _, d3 = marco(PB, DB, .010); T_.append(cad(C.curva([p2 + d2 * .006, (p2 + p3) / 2 + u_(d2 + d3) * .012 + [0, -.020, 0], p3 + d3 * .008], 18), .011, .0072, .0014)); R_.append(('cintura', cose(T_ if fi else T_[:4]), None))
    def lugar(x, y, giro=0.0, off=.0): (P,), (n,) = en([[x, y]]); n = u_(n * [1, .35, 1]); a = u_(v3(0, 1, 0) - n * n[1]); de = np.cross(a, n); c, s = math.cos(G(giro)), math.sin(G(giro)); return P + n * off, np.stack([de * c + a * s, a * c - de * s, n], 1)
    p, R = lugar(.128, .842, 4, .0290); li = libro(p, R, fi=fi); arr = p + R[:, 1] * .080; ca = cad(C.curva([an - a1 * .017, (an + arr) / 2 + d1 * .006, arr + R[:, 2] * .012], 16), .015, .0098, .0019); V, n, T = cinta_plana(np.array([arr + R[:, 0] * x + R[:, 1] * (.010 - 6 * x * x) + R[:, 2] * .013 for x in np.linspace(-.030, .030, 7)]), np.tile(R[:, 2], (7, 1)), .010); R_.append(('libro', cose([li] if not fi else [li, ca, (V, n, T, mez(CUERO, CUERO_C, np.tile([.1, .6, .1], 7)), mate(len(V), .6))]), (.12, .90)))
    p, R = lugar(-.150, .962, 5, .0245); R_.append(('bolsa', cose([bolsa(p, R)] if not fi else [bolsa(p, R), cad(C.curva([p + R @ v3(-.030, .046, .012), p + R @ v3(-.030, .078, .004)], 6), .012, .008, .0016), cad(C.curva([p + R @ v3(.028, .046, .012), p + R @ v3(.030, .078, .004)], 6), .012, .008, .0016)]), (-.14, .95))); p, R = lugar(.176, .985, -9, .0165); R_.append(('estuche', estuche(p, R), (.17, .98)))
    for i, (x0, x1, y1, r) in enumerate(((-.066, -.074, .800, .0036), (-.078, -.090, .752, .0040)) if fi else ()): y = np.linspace(1.040, y1, 26); x = x0 + (x1 - x0) * (1 - (y - y1) / (1.040 - y1)) + .003 * np.sin(y * 60 + i * 2); P, n = en(np.stack([x, y], 1)); P = C.curva(P + n * .0065, 34); P[:, 2] = np.maximum(P[:, 2], np.convolve(np.pad(P[:, 2], 3, 'edge'), np.ones(7) / 7, 'valid')); fl = [palito(P[-1], P[-1] + v3(dx, -.026, dz), .0016, HILO_O, (.8, 0)) for dx, dz in ((.004, .003), (-.005, .001), (0, -.004))]; V, N, T, K, M = aro(P[-2], v3(1, 0, 0), v3(0, 0, 1), .0050, .0050, .0026, 8, 4); R_.append((f'cordon_{i}', cose([cordon(P, r, i), (V, N, T, K, M), *(fl if fi == 2 else [])]), (-.08, .90)))
    return R_
# ---------------------------------------------------------------- la vara: madera de árbol muerto, un nudo de hueso con cuatro cuernos y la brasa que flota adentro. En el sitio del hueso `arma`: Y a lo largo, la mano en 0
EJE_V = G(-33.0); CRISTAL = v3(0, .868, 0)
def gema(c, R, h, r, semilla=0, lados=6, punta=(.34, .30), col=(FUEGO, FUEGO_C), em=.48):
    """Un cristal tallado: prisma de seis caras con sus dos puntas y los cantos gastados. Caras planas, cada una con su luz."""
    q = np.random.default_rng(semilla); a = np.linspace(0, 2 * np.pi, lados, endpoint=False) + q.uniform(-.13, .13, lados); ra = r * q.uniform(.86, 1.08, lados); y0, y1 = -h * (1 - punta[0]), h * (1 - punta[1]); B = np.stack([np.cos(a) * ra, np.full(lados, y0) + q.uniform(-.06, .06, lados) * h, np.sin(a) * ra], 1); A = np.stack([np.cos(a) * ra * .95, np.full(lados, y1) + q.uniform(-.08, .08, lados) * h, np.sin(a) * ra * .95], 1); pb, pa = v3(q.uniform(-.1, .1) * r, -h, q.uniform(-.1, .1) * r), v3(q.uniform(-.2, .2) * r, h, q.uniform(-.2, .2) * r); V, N, T, K, M = [], [], [], [], []
    for i in range(lados):
        j = (i + 1) % lados; m = .5 * (B[i] + B[j] + A[i] + A[j]) / 2; m = m * [.93, 1, .93]
        for tri in ((B[i], m, B[j]), (A[i], A[j], m), (B[i], A[i], m), (B[j], m, A[j]), (B[i], B[j], pb), (A[i], pa, A[j])):
            tri = np.array(tri); n = u_(np.cross(tri[1] - tri[0], tri[2] - tri[0])); n = n if (n @ tri.mean(0)) > 0 else -n; tri = tri if (np.cross(tri[1] - tri[0], tri[2] - tri[0]) @ n) > 0 else tri[::-1]; o = len(V) * 3; T.append([o, o + 1, o + 2]); V.append(tri); N.append(np.tile(n, (3, 1))); cl = np.clip(.45 + .55 * np.abs(tri[:, 1]) / h * .2 + q.uniform(-.28, .28) + .35 * (np.hypot(tri[:, 0], tri[:, 2]) < r * .5), 0, 1); K.append(mez(col[0], col[1], cl)); M.append(np.tile([.16, 0, .55, em], (3, 1)) * np.stack([np.ones(3), np.ones(3), np.ones(3), .72 + .28 * cl], 1))
    V, N = np.concatenate(V), np.concatenate(N); return c + V @ R.T, N @ R.T, np.array(T, np.int32), np.concatenate(K), np.concatenate(M)
def cuerno(P, r, n=26, anillos=16):
    P = C.curva(P, n); t = np.linspace(0, 1, n); an = t * anillos; r = np.interp(t, np.linspace(0, 1, len(r)), r) * (1 + .075 * (np.abs(((an + .5) % 1) - .5) * 2 - .5) * sm(1.0, .72, t)); V, N, T, uv = C.tubo_malla(P, r, 9); k = np.clip(uv[:, 0] / uv[:, 0].max(), 0, 1); an = k * anillos; K = mez(HUESO, HUESO_C, np.clip(.55 * k + .4 * (np.abs(((an + .5) % 1) - .5) * 2), 0, 1)); K = mez(K, HUESO_O, np.clip(.70 * sm(.25, .0, np.abs(((an + .5) % 1) - .5) * 2) * sm(1, .7, k) + .55 * sm(.25, 0, k) + .3 * sm(.1, .8, rn(V, 50, 131, 2)), 0, .92)); return V, N, T, K, mate(len(V), .50, 0, .14)
def vara():
    """[(nombre, malla)] en el sitio del hueso `arma`."""
    c, s = math.cos(EJE_V), math.sin(EJE_V); gi = np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]]).T; at = lambda x, y, z: gi @ v3(x, y, z); O = []
    # el palo: dos ramas que crecieron torcidas una en la otra
    nl, na = 150, 14; y = np.linspace(-.805, .600, nl); th = np.linspace(0, 2 * np.pi, na, endpoint=False); Y, A = np.meshgrid(y, th, indexing='ij'); tor = 1 + .16 * np.cos(2 * A - Y * 26) + .05 * np.cos(5 * A + Y * 47); r = (.0168 + .0026 * sm(.25, .60, Y) + .0016 * np.sin(Y * 17)) * tor; nud = sum(.0065 * np.exp(-((Y - yn) / .016) ** 2) * np.clip(np.cos(A - an), 0, 1) ** 2 for yn, an in ((-.62, .6), (-.44, 3.3), (-.27, 5.0), (.26, 1.4), (.37, 4.1), (.47, 2.2))); r = r + nud; ex = .0036 * np.sin(Y * 9.0) * sm(.02, .20, np.abs(Y - .02)); ez = .0036 * np.cos(Y * 7.3) * sm(.02, .20, np.abs(Y - .02)); P = np.stack([ex + np.cos(A) * r, Y, ez + np.sin(A) * r], -1).reshape(-1, 3); T = C.caras(na, nl, cerrada=True)[1]; P2 = P.reshape(nl, na, 3).transpose(1, 0, 2).reshape(-1, 3); V, N, T = P2, C.normales_de(P2, T), T; V, N, T = giradas(V, N, T, fuera=V * [0, 1, 0]); cv = C.hondo(V, N, T, 2); K = mez(MADERA, MADERA_C, np.clip(.75 * sm(.52, .70, cv) + .35 * sm(0, .7, rn(V * [1, .15, 1], 90, 141, 2)), 0, 1)); K = mez(K, MADERA_O, np.clip(.85 * sm(.48, .28, cv) + .35 * sm(0, -.7, rn(V * [1, .2, 1], 70, 142, 2)), 0, .92)); O.append(('palo', (V, N, T, K, mate(len(V), .70))))
    # el agarre de cuero en espiral, los aros de bronce y la contera
    t = np.linspace(0, 1, 170); yy = -.115 + .245 * t; a = t * 2 * np.pi * 13; P = np.stack([np.cos(a) * .0196, yy, np.sin(a) * .0196], 1); n = np.stack([np.cos(a), 0 * a, np.sin(a)], 1); V, n_, T = cinta_plana(P, n, .0205); O.append(('agarre', (V, n_, T, mez(CUERO * .9, CUERO_C, np.tile([.05, .7, .05], len(t)) * (.75 + .25 * rn(V, 60, 143, 2))), mate(len(V), .62))))
    for y0, y1, r0 in ((.141, .180, .0245), (-.148, -.112, .0235), (.532, .552, .0290), (.575, .592, .0310)): p, h = torno_([(r0 * .80, y0), (r0 * 1.04, y0 + (y1 - y0) * .12), (r0 * .92, y0 + (y1 - y0) * .32), (r0 * .92, y0 + (y1 - y0) * .68), (r0 * 1.04, y0 + (y1 - y0) * .88), (r0 * .80, y1)], 14); O.append(('aro', bronce_(p, h)))
    p, h = torno_([(.0225, -.770), (.0245, -.778), (.0235, -.790), (.0205, -.812), (.0105, -.834), (.0010, -.8427)], 12); O.append(('contera', bronce_(p, h, .8)))
    # el nudo de hueso: dos caras, una de cada lado, con la frente ancha, los hoyos de los ojos y los dientes mordiendo el palo
    q = Masas(); q.huevo((0, .688, 0), (.050, .050, .050), k=.02); q.cap((0, .660, 0), (0, .592, 0), .040, .030, k=.016)
    for s in (1, -1):
        Rz = np.diag([1.0, 1, s]) @ np.eye(3); w = lambda x, y, z: at(x, y, z * s); q.huevo(w(0, .702, .030), (.044, .030, .026), gi, k=.012); q.cap(w(0, .672, .046), w(0, .628, .050), .0145, .0120, k=.012); [q.cap(w(.010 * m, .700, .054), w(.034 * m, .705, .040), .0085, .0075, k=.007) for m in (1, -1)]; [q.cap(w(.026 * m, .664, .040), w(.030 * m, .640, .030), .0095, .0080, k=.008) for m in (1, -1)]; [q.huevo(w(.0215 * m, .681, .0520), (.0135, .0115, .0130), gi, k=.004, op=C.QUITA) for m in (1, -1)]; [q.huevo(w(.0050 * m, .652, .0610), (.0035, .0085, .0080), gi, k=.002, op=C.QUITA) for m in (1, -1)]
        for m in np.linspace(-1, 1, 6): q.cap(w(.021 * m, .628, .0500 - .010 * m * m), w(.021 * m, .604, .0440 - .010 * m * m), .0044, .0032, k=.0015)
    V, N, T, _ = q.malla(.0030, m=3); V = V + N * (.0010 * rn(V, 60, 151, 2) - .0016 * sm(.80, .96, 1 - np.abs(rn(V, 26, 152, 2))))[:, None]; N = C.normales_de(V, T); cv = C.hondo(V, N, T, 3); K = mez(HUESO, HUESO_C, np.clip(.8 * sm(.52, .72, cv) + .3 * sm(0, .7, rn(V, 30, 153, 3)), 0, 1)); K = mez(K, HUESO_O, np.clip(.95 * sm(.47, .24, cv) + .45 * sm(0, -.7, rn(V, 18, 154, 3)), 0, .94)); K = mez(K, c3(.75, .42, .16), .45 * sm(.735, .775, V[:, 1])); O.append(('nudo', (V, N, T, K, mate(len(V), .52, 0, .12))))
    for m in (1, -1): O.append(('cuerno', cuerno([at(.022 * m, .694, 0), at(.095 * m, .698, 0), at(.160 * m, .735, 0), at(.196 * m, .800, 0), at(.182 * m, .872, 0), at(.142 * m, .938, 0)], [.0200, .0215, .0190, .0150, .0100, .0020], 76, 17))); O.append(('cuerno', cuerno([at(0, .700, .024 * m), at(0, .700, .078 * m), at(0, .728, .114 * m), at(0, .782, .110 * m)], [.0130, .0130, .0095, .0018], 44, 9)))
    for m in (1, -1):
        for s in (1, -1): V, N, T, uv = C.tubo_malla(np.array([at(.0215 * m, .681, .0400 * s), at(.0215 * m, .681, .0465 * s), at(.0215 * m, .681, .0500 * s)]), np.array([.0100, .0085, .0040]), 8); M = mate(len(V), .2, 0, .5, .46); O.append(('ojos', (V, N, T, mez(FUEGO, FUEGO_C, np.full(len(V), .7)), M)))
    # el cristal y sus tres esquirlas
    O.append(('cristal', gema(CRISTAL, np.eye(3), .100, .040, 5))); q = np.random.default_rng(9)
    for i, (p, h, r) in enumerate(((v3(.090, .955, -.054), .038, .0130), (v3(.017, 1.043, -.009), .038, .0125), (v3(-.072, .990, .046), .038, .0130))): R = qmat(qnor(np.concatenate([q.uniform(-.14, .14, 3), [1]]))); O.append(('esquirla', gema(p, R, h, r, 20 + i, 5, (.45, .40), em=.46)))
    return O
def torno_(P, n=12):
    """Un cuerpo de torno: el perfil (radio, alto) da la vuelta. Los cantos quedan vivos."""
    P = np.array(P, float); a = np.linspace(0, 2 * np.pi, n, endpoint=False); V, N, T = [], [], []
    for i in range(len(P) - 1): (r0, y0), (r1, y1) = P[i], P[i + 1]; o = len(V) * n; V += [np.stack([np.cos(a) * r0, np.full(n, y0), np.sin(a) * r0], 1), np.stack([np.cos(a) * r1, np.full(n, y1), np.sin(a) * r1], 1)]; d = u_(v3(y1 - y0, r0 - r1, 0)) * (1 if y1 > y0 else -1); N += [np.stack([np.cos(a) * d[0], np.full(n, d[1]), np.sin(a) * d[0]], 1)] * 2; j = np.arange(n); k = (j + 1) % n; q = np.concatenate([np.stack([o + j, o + n + j, o + n + k], 1), np.stack([o + j, o + n + k, o + k], 1)]); T.append(q if y1 > y0 else q[:, ::-1])
    return np.concatenate(V), (np.concatenate(N), np.concatenate(T).astype(np.int32))
def bronce_(V, h, k=1.0): N, T = h; g = rn(V, 60, 161, 3); return V, N, T, mez(BRONCE * k, BRONCE_C * k, sm(-.2, .8, g)), mate(len(V), .38, .85)
# ---------------------------------------------------------------- el amarre del pelo
def lazo(c, d, r=.0135):
    """Tres vueltas de cordón negro y las puntas sueltas. En metros; `d`: hacia dónde sale la cola."""
    d = u_(d); e1 = u_(np.cross(d, [1, .1, 0])); e2 = np.cross(d, e1); L = []; n_ = c3(.150, .120, .125)
    for i in range(4): V, N, T, K, M = aro(c + d * (.0045 * (i - 1.2)), e1, e2, r, r * .92, .0030, 14, 5); L.append((V, N, T, np.broadcast_to(n_ * (1 + .25 * (i % 2)), (len(V), 3)).copy(), mate(len(V), .7)))
    for s, l in ((1, .050), (-1, .038), (.4, .062)): p = c + e1 * 0 - v3(0, 0, .013); P = C.curva([p, p + v3(.014 * s, .003, -.012), p + v3(.022 * s, -l * .45, -.013), p + v3(.019 * s, -l, -.009)], 9); V, N, T, _ = C.tubo_malla(P, np.linspace(.0024, .0012, 9), 5); L.append((V, N, T, np.broadcast_to(n_ * 1.2, (len(V), 3)).copy(), mate(len(V), .7)))
    return cose(L)
