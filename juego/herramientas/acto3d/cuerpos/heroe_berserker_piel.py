"""Todo lo que es pelo en el berserker (2 ene 2027): la piel de lobo de los hombros, la barba, la melena, los bordes de las botas y del cuero. Nada de esto es una alfombra ni una masa pintada: son mechones, cada uno una hoja curvada que nace oscura, se levanta
por el medio y cae por su propio peso, con la punta clara. De cerca la tarjeta los parte en hebras (`pelaje_glsl.ts`, el pelo largo): por eso cada punto lleva a qué lado de su mechón está y a qué altura, escondidos en la materia (`mat.y` hasta 0,20 a lo ancho,
`mat.w` hasta 0,05 a lo largo) y el número de su mechón en la zona (32 a 190). Lo reconoce por la parte: `PELO`.

La piel de lobo es un paño (el molde `capa` del ropero, tres cadenas de huesos): pesa, se apoya en los hombros y cae por la espalda en pico. En cada clip se suelta de verdad, así que llega tarde a todo. Lo usa heroe_berserker.py."""
import math, numpy as np
import gente as G, gente_ropa as R, ropero as RO, heroina_cazadora_capa as CP
from gente import C, cu, u_, qmat, qnor, sm, mez, rn, cel, ondas, campo_de, c3, dice
from heroe_alquimista import GR, cuero_viejo
n3 = lambda *a: np.array(a, float)
PELO = 12                                                                                              # la parte de lo que es pelo largo
LOBO = (c3(.262, .245, .242), c3(.365, .346, .342), c3(.655, .632, .620)); OSCURO = (c3(.185, .171, .172), c3(.245, .230, .232), c3(.430, .412, .410)); PARDO = (c3(.262, .224, .196), c3(.366, .316, .274), c3(.610, .542, .474)); CUERO_L = (c3(.215, .172, .140), c3(.335, .272, .222), c3(.090, .070, .058))      # raíz, medio y punta: el gris de la hoja, el pelo negro largo del lomo y la lana parda de las botas; y la piel por abajo
# ================================================================ los mechones
def siembra(V, paso, dado, w=None, tope=99999):
    """Lugares sueltos pero parejos sobre unos puntos: nunca en fila ni encimados. `w`: cuánto se quiere ahí."""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(dado); I = np.arange(len(V)) if w is None else np.nonzero(w > r.random(len(V)) * .9 + .05)[0]; I = r.permutation(I); t = cKDTree(V[I]); q = np.zeros(len(I), bool); O = []; pa = np.broadcast_to(np.asarray(paso, float), (len(V),))
    for i in range(len(I)):
        if q[i]: continue
        O.append(I[i]); q[t.query_ball_point(V[I[i]], pa[I[i]])] = True
        if len(O) >= tope: break
    return np.array(O)
def peina(P, D, L, al, cae, sobre, libre, pasos=8):
    """El camino de cada mechón pegado a lo que tiene debajo (`sobre`: los puntos y las normales de esa piel): si fuera derecho, en lo hundido se metía adentro y quedaban calvas. Donde la piel se acaba sigue solo y cae. Da los lugares (pasos + 1) y las normales."""
    from scipy.spatial import cKDTree
    Vb, Nb = sobre; kd = cKDTree(Vb); p, d = P.copy(), u_(D); n0 = Nb[kd.query(p)[1]]; O, Q = [p.copy()], [n0]
    for i in range(1, pasos + 1):
        p2 = p + d * (L / pasos)[:, None]; j = kd.query(p2)[1]; nn = Nb[j]; q = p2 - Vb[j]; h = (q * nn).sum(1); lat = np.linalg.norm(q - nn * h[:, None], axis=1); ce = sm(libre, libre * .5, lat); alto = al * L * np.sin(min(1.0, i / pasos * 1.15) * math.pi * .62); p2 = p2 + nn * ((alto - h) * ce)[:, None]; d2 = u_(p2 - p); d = u_((d2 - nn * (d2 * nn).sum(1)[:, None]) * ce[:, None] + u_(d + n3(0, -1, 0) * (cae * .9)[:, None]) * (1 - ce)[:, None]); p = p2; O.append(p.copy()); Q.append(u_(nn * ce[:, None] + Q[-1] * (1 - ce)[:, None]))
    return np.stack(O, 1), np.stack(Q, 1)
def mechones(P, N, D, L, A, alza, tonos, dado, fi=0, cae=.10, hunde=.006, tuerce=24.0, riza=.10, punta=.30, est=None, sobre=None, libre=.030):
    """Los mechones: dónde nacen (P), hacia dónde mira la piel (N), para dónde se acuestan (D), largo y ancho (m), cuánto se levantan (parte del largo) y sus colores (n x 3 x 3). Jugando son hojas de dos tramos con punta; de cerca de cuatro, con la punta ancha que
    la tarjeta deshilacha. Da V, N, T, K, M y el número de mechón de cada punto."""
    r = np.random.default_rng(dado); n = len(P); N = u_(N); D = u_(D - N * np.minimum((D * N).sum(1), 0)[:, None] * 1.0); L, A, al, cae = (np.broadcast_to(np.asarray(x, float), (n,)) for x in (L, A, alza, cae)); S = np.array(est if est is not None else ([0, .44, 1.0] if fi else [0, .46, 1.0])); m = len(S)
    la = u_(np.cross(N, D)); tw = np.radians(r.normal(0, tuerce, n)); la = la * np.cos(tw)[:, None] + N * np.sin(tw)[:, None]; fa = r.uniform(0, 6.28, n); ri = r.normal(0, riza, n); X = []; Y = []; Nn = []; tip = punta if fi else 0.0; an = np.interp(S, [0, .30, .66, 1.0], [.72, 1.0, .88, tip])
    if sobre is not None: CA_, CN_ = peina(P, D, L, al, cae, sobre, libre); pk = CA_.shape[1] - 1
    for s, w in zip(S, an):
        if sobre is not None: x = s * pk; i0 = min(int(x), pk - 1); c = CA_[:, i0] * (1 - x + i0) + CA_[:, i0 + 1] * (x - i0); Ns = CN_[:, int(round(x))]; c = c - Ns * hunde * (1 - s) + la * (ri * L * np.sin(s * 3.4 + fa) * s)[:, None]
        else: Ns = N; c = P - N * hunde + D * (L * s)[:, None] + N * (al * L * np.sin(min(1.0, s * 1.15) * math.pi * .62))[:, None] - n3(0, 1, 0) * (cae * L * s * s)[:, None] + la * (ri * L * np.sin(s * 3.4 + fa) * s)[:, None]
        lado = la * (A * w * .5)[:, None]; gi = Ns * (1 - .24 * s) + D * (.08 + .26 * s)
        if w > 0: X += [c - lado, c + lado]; Y += [(0.0, s), (1.0, s)]; Nn += [gi - la * .46, gi + la * .46]
        else: X.append(c); Y.append((.5, s)); Nn.append(gi)
    k = len(X); V = np.stack(X, 1).reshape(-1, 3); Nn = u_(np.stack(Nn, 1).reshape(-1, 3)); Y = np.array(Y); T = []
    for j in range(m - 1):
        a = 2 * j
        T += [(a, a + 1, a + 3), (a, a + 3, a + 2)] if an[j + 1] > 0 else [(a, a + 1, a + 2)]
    T = (np.array(T)[None] + (np.arange(n) * k)[:, None, None]).reshape(-1, 3).astype(np.int32); to = np.asarray(tonos, float); s_ = Y[:, 1]; q = np.stack([np.clip(1 - s_ / .46, 0, 1), 1 - np.abs(s_ - .46) / .54 * (s_ > .46) - np.clip(1 - s_ / .46, 0, 1) * (s_ <= .46), np.clip((s_ - .46) / .54, 0, 1)], 1); K = np.einsum('kj,njc->nkc', q, to).reshape(-1, 3); K = K * np.repeat(r.uniform(.84, 1.14, n), k)[:, None]
    M = np.stack([np.full(n * k, .80), np.tile(Y[:, 0], n) * .20, np.full(n * k, .14), np.tile(s_, n) * .05], 1); return V, Nn, T, np.clip(K, 0, 1), M, np.repeat(np.arange(n), k)
def tonos_de(P, dado, mezcla=(.66, .22, .12), claro=1.0, escala=7.0, ton=(LOBO, OSCURO, PARDO)):
    """El color de cada mechón: manchas grandes de gris y de pardo, y el pelo negro largo regado."""
    r = np.random.default_rng(dado + 5); n = len(P); a = rn(P, escala, dado, 3) + r.normal(0, .16, n); q = np.argsort(np.argsort(a)) / max(1, n - 1); k = np.where(q < mezcla[2], 2, np.where(r.random(n) < mezcla[1] / max(1e-6, 1 - mezcla[2]), 1, 0)); O = np.stack([np.stack(t) for t in ton])[k]; return np.clip(O * claro * r.uniform(.90, 1.10, n)[:, None, None], 0, 1)
def pelusa(p, nombre, hace, grupo, W, piso=.60, tela=None, lejos=True):
    """Pone unos mechones en sus tres niveles. `hace(que)` (0 jugar, 1 de cerca, 2 el teléfono) da lo de `mechones`; `W(V, I, que)`: los pesos de cada punto (o, con `tela`, su lugar en el paño: un mechón va entero con su raíz)."""
    from scipy.spatial import cKDTree
    sem = {}
    def zo(V, N, K):
        for X, I in sem.values():
            if len(X) == len(V) and np.abs(X[:: max(1, len(X) // 50)] - V[:: max(1, len(V) // 50)]).max() < 1e-4: return 32 + (I * 37) % 156
        X = np.concatenate([x for x, _ in sem.values()]); I = np.concatenate([i for _, i in sem.values()]); return 32 + (I[cKDTree(X).query(V)[1]] * 37) % 156
    def una(que): V, N, T, K, M, I = hace(que); sem[que] = (V, I); return V, N, T, K, M, W(V, I, que)
    V, N, T, K, M, w = una(1); p.cercas[nombre] = (V, N, T, K, M, w, 'tela') if tela else (V, N, T, K, M, w); k = dict(grupo=GR[grupo] if isinstance(grupo, str) else grupo, piso=piso, liviana=1.0, fina=1.0, color=.02, zona=zo)
    for que, nv in ((0, 0), (2, 1)) if lejos else ((0, None),):
        V, N, T, K, M, w = una(que); nom = nombre if que == 0 else nombre + '_lejos'
        m = RO.cuelga(p, nom, V, N, T, K, M, 9999, tela, uv=w, **{**k, 'nivel': nv}) if tela else p.mete(nom, V, N, T, K, M, w, 9999, PELO, nivel=nv, **k)
        m.parte[:] = PELO
# ================================================================ la piel de lobo
LARGO = ([0, 34, 52, 72, 92, 116, 138, 156, 170, 180], [.172, .186, .214, .244, .254, .286, .340, .420, .486, .506])      # lo que baja la piel en cada rumbo (grados desde el frente, metros de la figura)
SUJETA = .40
def molde(p, M):
    """El paño de la piel (queda en `p.panos['lobo']`: la capa del ropero tiene el suyo). Se corta como un cono abierto alrededor del cuello y se deja caer sobre los hombros con el cuero puesto."""
    if 'lobo' in p.panos: return p.panos['lobo']
    e = p.e; b = M.masa('tb', .036, .06); L = ([*LARGO[0]], [x * e for x in LARGO[1]]); X, u, v, m = R.molde_manto(p, p.w('neck_01', (0, 1.508, 0))[1], .098 * e, L, .76, 33, 33, 7, .004, 76, 30, z0=p.w('neck_01', (0, 1.50, -.022))[2], cae_=.044, campo=campo_de(b), off=.012, desde=.10); at = lambda u, v: v < SUJETA * (.30 + .70 * sm(.25, .60, np.abs(u - .5) * 2)) * (1 - .5 * sm(.90, 1.0, np.abs(u - .5) * 2)) + .04; X = R.suelta(X, m, False, np.where((v < .045), 1.0, 0), b.tabla(), .012, cuadros=46, viento=(0, 0, 0))
    pa = RO.Capa(p, 'lobo', X, m, False, .055, lambda V: p.torso_pesos(V, M.masa('tb')), {'abc'[i]: (q, [.20, .46, .73, .98]) for i, q in enumerate((.20, .5, .80))}, 'spine_03', _bulto(p, M), off=.016, abre=.18, aire=.110, forma=16.0, suelto=at); return pa
def _bulto(p, M, g=.040): i = None; L = RO._bulto(p, M, .030, True); return CP.BajoManto(p, [*_torso(p, M, g), *L], [0, 1, 2]) if False else R.Bulto(p, [*_torso(p, M, g), *L])
def _torso(p, M, g):
    e, w = p.e, p.w; L = []
    for h, y in (('spine_01', 1.06), ('spine_02', 1.18), ('spine_03', 1.30), ('spine_03', 1.40)): a, b, x = M.lado(y, 0), M.lado(y, 180), (M.lado(y, 90) + M.lado(y, -90)) / 2; r_ = (a + b) / 2; x = max(0.0, x - r_); z = (a - b) / 2 - .012; L.append((h, w(h, (-x, y, z)), w(h, (x, y, z)), r_ + g * .7, r_ + g * .7))
    L.append(('spine_03', w('spine_03', (0, 1.44, -.030)), w('neck_01', (0, 1.53, -.018)), .120 * e, .098 * e))
    for l, s in (('l', 1), ('r', -1)): a, b, d = (p.J(f'{x}_{l}') for x in ('upperarm', 'lowerarm', 'hand')); L += [(f'clavicle_{l}', w('clavicle', (.080, 1.450, -.040), s), a, .084 * e + g * .5, M.r('upperarm', .10, s) + g), (f'upperarm_{l}', a, b, M.r('upperarm', .12, s) + g, M.r('upperarm', .95, s) + g * .6)]
    return L
def lobo(p, M):
    """La piel de lobo: el cuero por debajo, con su canto crudo, y encima el pelo en tres largos. Gris en la punta y oscuro en la raíz; en el lomo (la raya del medio de la espalda) más largo y más negro; en los bordes cuelga en mechones pegados, mojados."""
    e = p.e; pa = molde(p, M); ha = p.Tp[p.post.i['spine_03']] * n3(1, 0, 1) + n3(0, 0, -.01); t = R.Tela(RO.Caida('lobo', pa.X.copy(), pa.n0, False), 3, .0040, p.s0 + 70, hacia=ha); nu, nv = t.n; u, v, h = t.u, t.v, t.h; x = np.abs(2 * u - 1); X = t.V.reshape(nu, nv, 3); Dv = u_(np.gradient(X, axis=1)).reshape(-1, 3); Du = u_(np.gradient(X, axis=0)).reshape(-1, 3)
    lomo = np.exp(-(x / .15) ** 2); homb = sm(.30, .60, x) * sm(1.02, .84, x); bor = sm(.075, .012, h) + sm(.060, .010, np.minimum(u, 1 - u) * (t.s.max())) * .8; bor = np.clip(bor, 0, 1)
    g = h - .010 - .020 * np.maximum(0, rn(np.stack([t.s * 24, 0 * h, 0 * h], 1), 1, 71, 2)); g = np.minimum(g, np.minimum(u, 1 - u) * t.s.max() - .004 - .006 * np.abs(rn(np.stack([h * 20, 0 * h, 0 * h], 1), 1, 72, 2))); Vc = t.V + t.N * (.010 * e * sm(.0, .12, v) * sm(.0, .04, h))[:, None]
    K, Mm, cv, n1 = cuero_viejo(Vc, t.N, t.T, CUERO_L, p.s0 + 701); K = mez(K, LOBO[1] * .94, .88); uv = np.stack([u, v], 1)
    for nom, de, meta, col in (('piel_cuero', -.014, 380, K), ('piel_reves', -.020, 240, None)):      # el cuero (tapado por el pelo: oscuro como su raíz) y el revés, que asoma por abajo
        Vx = Vc + t.N * (de * e); gx = np.minimum(g - .020 * e, np.minimum(u, 1 - u) * t.s.max() - .030 * e); Kx = K if col is not None else mez(CUERO_L[0], CUERO_L[1], np.clip(.5 + rn(Vx, 9, p.s0 + 703, 3), 0, 1)); V1, T1, N1, K1, M1, uv1 = C.recorta(Vx, t.T, gx, t.N, Kx, np.tile([.82, 0, .06, 0.0], (len(Vx), 1)), uv); RO.cuelga(p, nom, V1, u_(N1) * (1 if col is not None else -1), T1, np.clip(K1, 0, 1), M1, meta, 'lobo', uv1, grupo=GR['lobo'], piso=.50, liviana=.40, color=.01, fina=1.0)
    vale = g > .002; arriba = lambda I: (np.minimum(u, 1 - u)[I] < .245) | (v[I] < .24)               # (lo de arriba: los hombros y el cuello. No se guarda nunca, y asoma alrededor de la capa que se ponga)
    def hace(que, alto):
        paso, la, an = ((.0182, .108, .0250), (.0129, .106, .0182), (.0400, .120, .0580))[que]; I = siembra(Vc, paso * e, 71 + que, np.where(vale, 1.0, 0)); I = I[arriba(I) == alto]; r = np.random.default_rng(17 + que + 40 * alto); n = len(I); a = r.normal(0, 1, (n, 2)); cu_ = sm(.060, .0, v[I]); li = np.clip(bor[I], 0, 1); lo = lomo[I]
        D = Dv[I] + Du[I] * (a[:, :1] * .30 + .22 * np.sign(u[I] - .5)[:, None] * homb[I][:, None] * 0) ; D = D + t.N[I] * (.55 * cu_)[:, None] + n3(0, .10, 0) * cu_[:, None]
        L = la * e * r.uniform(.78, 1.22, n) * (1 + .34 * lo + .14 * homb[I]) * (1 + .22 * sm(.22, .06, v[I])) * (1 + .12 * li); A_ = an * e * r.uniform(.74, 1.24, n) * (1 - .34 * li); al = np.clip(r.normal(.21, .07, n) + .10 * lo - .02 * homb[I] - .10 * li, .04, .50); ca = .10 + .22 * li
        to = tonos_de(Vc[I], 31 + que, (.60, .26, .14)); to = to * (1 - .26 * lo)[:, None, None]; to[:, 2] = mez(to[:, 2], to[:, 1] * [.86, .88, .92], .62 * li * (r.random(n) < .55)); V, N, T, K, M, J = mechones(Vc[I] + t.N[I] * .004 * e, t.N[I], D, L, A_, al, to, 91 + que, fi=int(que == 1), cae=ca, hunde=.008 * e, est=[0, .5, 1.0], sobre=(Vc, t.N), libre=.026 * e, tuerce=15); M[:, 0] = np.where((li * (1 - .2 * r.random(n)))[J] > .5, .56, .80); return V, N, T, K, M, I[J]
    for alto, nom, gr in ((False, 'piel_lobo', 'lobo'), (True, 'piel_hombros', 'lobo_alto')): pelusa(p, nom, lambda que, alto=alto: hace(que, alto), gr, lambda V, I, que: uv[I], tela='lobo', piso=.62)
    j = (np.linspace(.03, .97, 40) * (nu - 1)).astype(int); P = X[j, 1] + t.N.reshape(nu, nv, 3)[j, 1] * .008 * e; fu = u_(t.N.reshape(nu, nv, 3)[j, 2] * [1, .2, 1]); ma = M.masa('t'); borde(p, 'piel_cuello', P, fu, u_(n3(0, .62, 0) + fu), 'lobo_alto', lambda V: p.torso_pesos(V, ma), .072 * e, .022 * e, .019 * e, 733, filas=2, alza=.10, cerrada=False, sube=.012 * e, cae=.34, tonos=(LOBO, OSCURO, PARDO), mezcla=(.62, .24, .14)); return t      # (en el cuello el pelo se para: es lo que le quita el cuello)
def borde(p, nombre, P, N, D, grupo, W, largo, ancho, paso, dado, filas=2, tonos=(PARDO, LOBO, OSCURO), mezcla=(.62, .12, .26), alza=.42, cerrada=True, piso=.60, sube=0.0, cae=.10, fino=.48):
    """Un ribete de piel que sigue una línea (la boca de la bota, el borde del peto): dos o tres filas de mechones encimadas como tejas. `P`, `N`, `D`: la línea, hacia afuera y hacia dónde cae. `W(V)`: los pesos."""
    P, N, D = (np.asarray(x, float) for x in (P, N, D)); Q = np.concatenate([P, P[:1]]) if cerrada else P; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; at = lambda X, s: np.stack([np.interp(s, l, (np.concatenate([X, X[:1]]) if cerrada else X)[:, k]) for k in range(3)], 1)
    def hace(que):
        k = (1.0, fino, 1.9)[que]; r = np.random.default_rng(dado + que); n = max(5, int(l[-1] / (paso * k))); fl = filas + (1 if que == 1 else 0); O = []
        for f_ in range(fl): s = ((np.arange(n) + .5 * (f_ % 2) + r.uniform(-.3, .3, n)) / n * l[-1]) % l[-1]; O.append((at(P, s) + at(D, s) * (f_ * largo * .26 - sube) + at(N, s) * (.006 * (fl - f_)), u_(at(N, s)), u_(at(D, s)) + u_(np.cross(at(N, s), at(D, s))) * r.normal(0, .26, n)[:, None], r.uniform(.72, 1.2, n)))
        a, b, c, d = (np.concatenate(x) for x in zip(*O)); n = len(a); V, N_, T, K, M, J = mechones(a, b, c, largo * d, ancho * (1.0, .25 + fino * .9, 1.9)[que] * r.uniform(.75, 1.25, n), np.clip(r.normal(alza, .10, n), .05, .9), tonos_de(a, dado + 3, mezcla, ton=tonos), dado + 9 + que, fi=int(que == 1), cae=cae); return V, N_, T, K, M, J
    w = {}
    def pesos(V, I, que):
        X = W(V); X = np.asarray(X, float); n = int(I.max()) + 1; k = np.bincount(I, minlength=n)[:, None]; S = np.zeros((n, X.shape[1])); np.add.at(S, I, X); return (S / np.maximum(k, 1))[I]
    pelusa(p, nombre, hace, grupo, pesos, piso=piso)
