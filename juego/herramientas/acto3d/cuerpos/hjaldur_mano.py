"""Las manos de Hjaldur (2 ene 2027). La izquierda no se abre nunca, salvo una vez: es la mano más importante del acto, y se tiene que leer de una mirada que son cuatro dedos doblados con el pulgar cruzado encima.

Cada dedo es una pieza aparte (pegados en un solo bulto, al cerrar se volvían un puño de masa) con un hueso por falange, esculpido a medio doblar: así llega igual de bien al puño y a la palma abierta. Nudillos, tendones y venas salen de la forma; el pliegue de cada coyuntura lo dibuja el juego (la materia trae a qué distancia está cada punto de la coyuntura y cuánto mira para el dorso).
En el sentido de la mano, a tamaño de mano: x hacia la palma, y a lo largo, z hacia el pulgar."""
import math, numpy as np
from norte_espera import *
from comun_cuerpos import hondo, camino, cu, qmat, qnor, u_, sm, mez, rn, QUITA
MCP = ((.0005, .0920, .0328), (.0, .0968, .0110), (.0005, .0905, -.0112), (.0018, .0805, -.0322)); FAL = ((.0470, .0300, .0245), (.0520, .0340, .0255), (.0480, .0315, .0245), (.0385, .0250, .0215)); RAD = ((.0113, .0102, .0088), (.0117, .0105, .0090), (.0111, .0100, .0086), (.0098, .0088, .0076))
MEDIO = ((5, 40, 46, 34), (1.5, 40, 48, 34), (-3, 42, 48, 34), (-8, 46, 48, 34)); PUL0, PULG, PUL_L, PUL_R = (.0105, .0180, .0210), ((40, 22), (28, 30), (14, 40)), (.0460, .0360, .0300), (.0132, .0114, .0106, .0084)
def dedo(k):
    """Por dónde va un dedo (0 índice a 3 meñique, 4 el pulgar) en la mano a medio cerrar: sus cuatro puntos y hacia dónde mira el dorso de cada falange."""
    if k == 4: q = n3(*PUL0); P, D = [q], [n3(*(math.sin(math.radians(b)), math.cos(math.radians(b)) * math.cos(math.radians(a)), math.cos(math.radians(b)) * math.sin(math.radians(a)))) for a, b in PULG]; ds = [u_(n3(-.55, .10, .80) - d * (d @ n3(-.55, .10, .80))) for d in D]
    else:
        ab, *A = MEDIO[k]; q = n3(*MCP[k]); P, a, b, D, ds = [q], 0.0, math.radians(ab), [], []
        for x in A: a += math.radians(x); D.append(n3(math.sin(a), math.cos(a) * math.cos(b), math.cos(a) * math.sin(b))); ds.append(n3(-math.cos(a), math.sin(a) * math.cos(b), math.sin(a) * math.sin(b)))
    for d, L in zip(D, FAL[k] if k < 4 else PUL_L): P.append(P[-1] + d * L)
    return P, D, ds
def mano_rey(p, l, piel, brazo=None, metas=(460, 140, 170)):
    sd = 1 if l == 'l' else -1; i = p.esq.i[f'hand_{l}']; T_, Q_ = p.esq.mundo(); g = p.km * p.e; R = qmat(Q_[i]) * np.array([sd, 1, 1]); O = T_[i]; W = lambda q: O + R @ (np.asarray(q, float) * g); inv = lambda V: (V - O) @ R / g; parte = 3 if l == 'l' else 5; h_ = f'hand_{l}'; r = np.random.default_rng(31 + sd)
    # ---- la palma: el dorso con sus tendones, sus venas y los nudillos
    c = p.masa(); H = lambda q, ra, Rm=R, **k: c.huevo(W(q), np.asarray(ra, float) * g, Rm, **{'k': .010 * g, **k}); Tu = lambda L, ra, **k: c.tubo([W(q) for q in L], np.broadcast_to(np.asarray(ra, float), (len(L),)) * g, **{'k': .006 * g, **k})
    H((.0, .004, .0), (.0165, .026, .0240)); H((.0030, .050, .0035), (.0118, .046, .0345)); H((.0100, .034, .0215), (.0140, .030, .0140)); H((.0070, .034, -.0190), (.0115, .034, .0125)); c.huevo(W((.0160, .060, .002)), n3(.0080, .024, .0190) * g, R, k=.010 * g, op=QUITA)
    for (x, y, z), (ra, _, _) in zip(MCP, RAD): Tu([(-.0100, .006, z * .36), (-.0118, .050, z * .80), (-.0112, y - .010, z)], (.0026, .0032, .0042), k=.0032 * g); H((-.0030, y - .001, z), (.0122, .0120, .0098), k=.0035 * g)
    for a, b in zip(MCP[:-1], MCP[1:]): H((-.0135, (a[1] + b[1]) / 2 - .004, (a[2] + b[2]) / 2), (.0075, .0135, .0042), k=.0045 * g, op=QUITA)
    VE = [[(-.0115, -.010, .004), (-.0140, .022, .012), (-.0150, .046, .006), (-.0130, .070, .021)], [(-.0150, .046, .006), (-.0145, .064, -.001)], [(-.0110, .004, -.014), (-.0140, .032, -.012), (-.0135, .058, -.021)]]; [Tu(L, .0019, k=.0022 * g) for L in VE]
    Tu([(.0115, -.066, .0050), (.0125, -.020, .0060), (.0100, .010, .0050)], .0030, k=.004 * g); Tu([(.0118, -.066, -.0020), (.0122, -.020, -.0025), (.0095, .010, -.003)], .0025, k=.004 * g); H((-.0070, -.016, -.0200), (.0095, .0100, .0085), k=.008 * g)          # los tendones de la muñeca y el hueso de afuera
    brazo(c, sd) if brazo else c.cap(c.m('lowerarm', (0, .60, 0), sd), c.m('lowerarm', (0, 1.0, 0), sd), .0365, .0290, k=.014)
    V, N, T, tg = c.malla(.0027 if brazo is None else .0033); q = inv(V); n_ = N @ R
    X = np.zeros((len(V), p.nb)); X[:, i] = 1; b = sm(-.064, -.010, q[:, 1])[:, None]; Y = p.carne_pesos(V, c, [f'upperarm_{l}', f'lowerarm_{l}', h_]) if brazo else p.tabla(len(V), **{f'lowerarm_{l}': 1.0}); X = X * b + np.pad(Y, ((0, 0), (0, p.nb - Y.shape[1]))) * (1 - b)
    co = q[:, 1] + .040 if brazo is None else (V - p.J(f'lowerarm_{l}')) @ u_(p.J(h_) - p.J(f'lowerarm_{l}')) + .03; V, T, N, X, q, n_ = C.recorta(V, T, co, N, X, q, n_); N = u_(N); cv = hondo(V, N, T, 3); do = np.clip(-n_[:, 0], 0, 1); nu = np.zeros(len(V)); ve = np.full(len(V), 9.0)
    for x, y, z in MCP: nu = np.maximum(nu, np.exp(-((q[:, 1] - y) / .0100) ** 2 - ((q[:, 2] - z) / .0085) ** 2))
    for L in VE: ve = np.minimum(ve, camino(q, C.curva(np.array(L), 12))[1])
    K = base_piel(p, piel, V, cv, 1); K = mez(K, piel * [.66, .64, .78], .55 * np.exp(-(ve / .0026) ** 2) * do); K = blanco(K, piel, nu * sm(.25, .75, do)); K = mez(K, piel * [.58, .44, .44], .42 * sm(.44, .28, cv)); jd = np.ones(len(V)); m = p.mete(f'mano_{l}', V, N, T, K, np.stack([.52 + 0 * do, jd, do, 0 * do], 1), X, metas[0] if brazo is None else metas[0] + 330, parte, 0, None, .016, .34, piso=.46); m.zona = 24
    # ---- los dedos, uno por uno
    for k in range(5):
        P, D, ds = dedo(k); ra = (*RAD[k], RAD[k][2] * .86) if k < 4 else PUL_R; c = p.masa(); de = n3(-.001, -.016, 0) if k < 4 else n3(-.004, -.012, -.006); mi = lambda a, b, t, h: P[a] * (1 - t) + P[b] * t + h; c.tubo([W(x) for x in (P[0] + de, P[0], mi(0, 1, .55, -ds[0] * .0010), P[1], mi(1, 2, .52, -ds[1] * .0012), P[2], mi(2, 3, .55, -ds[2] * .0008), P[3])], np.array([ra[0] * .94, ra[0] * 1.03, ra[0] * .90, ra[1] * 1.03, ra[1] * .90, ra[2] * 1.02, ra[2] * .97, ra[3]]) * g, k=.0045 * g)          # (gordo en cada coyuntura, flaco en el medio, y la carne del lado de la palma)
        for j, f_ in ((1, 1.10), (2, 1.05)): c.huevo(W(P[j] + ds[j] * .0012), n3(1, 1.0, 1.04) * ra[j] * f_ * g, k=.0040 * g)
        lat = np.cross(D[2], ds[2]); Ru = R @ np.stack([ds[2], D[2], lat], 1); u0 = P[2] + (P[3] - P[2]) * .66 + ds[2] * ra[2] * .76; c.huevo(W(P[3] - D[2] * .0055 - ds[2] * .0020), n3(ra[3] * 1.02, .0100, ra[3] * 1.06) * g, Ru, k=.0030 * g); c.huevo(W(u0), n3(.0026, .0098 if k < 4 else .0118, ra[3] * (.84 if k < 4 else .92)) * g, Ru, k=.0006, tag=5)
        V, N, T, tg = c.malla(.0019); tg = np.ravel(tg); q = inv(V); n_ = N @ R; L_ = [np.linalg.norm(P[j + 1] - P[j]) for j in range(3)]; s = [(q - P[j]) @ D[j] for j in range(3)]; w1 = sm(-.20, .18, s[0] / L_[0]) if k < 4 else sm(-.05, .45, s[0] / L_[0]); w2 = w1 * sm(-.24, .24, s[1] / L_[1]); w3 = w2 * sm(-.26, .26, s[2] / L_[2])
        for j in range(3): y = R @ D[j]; ej = R @ (np.cross(n3(0, 1, 0), n3(1, 0, 0)) if k < 4 else np.cross(D[0], n3(.75, 0, -.65))) * (1 if sd > 0 else 1); ej = np.cross(R[:, 1], R[:, 0]) if k < 4 else np.cross(R @ D[0], R @ n3(.75, 0, -.65)); z = u_(ej - y * (ej @ y)); p.esq.agrega(f'dedo_{l}{k + 1}_{j + 1}', h_ if j == 0 else f'dedo_{l}{k + 1}_{j}', W(P[j]), qnor(cu.qdem(np.stack([np.cross(y, z), y, z], 1))))
        X = np.zeros((len(V), p.nb)); ix = p.esq.i; X[:, i] = 1 - w1; X[:, ix[f'dedo_{l}{k + 1}_1']] = w1 - w2; X[:, ix[f'dedo_{l}{k + 1}_2']] = w2 - w3; X[:, ix[f'dedo_{l}{k + 1}_3']] = w3
        fa = np.where(s[2] > -.10 * L_[2], 2, np.where(s[1] > -.1 * L_[1], 1, 0)); Ds, Dd = np.array(ds)[fa], np.array(D)[fa]; do = np.clip((n_ * Ds).sum(1), 0, 1); la = np.abs((n_ * np.cross(Dd, Ds)).sum(1)); dj = np.stack([s[1], s[2]], 1); j_ = np.abs(dj).argmin(1); dn = dj[np.arange(len(V)), j_]; jd = np.clip(.5 + .5 * dn / .0125, .02, .98); cv = hondo(V, N, T, 3); un = tg == 5
        K = base_piel(p, piel, V, cv, 2 + k); K = blanco(K, piel, np.exp(-(s[1] / .0085) ** 2) * sm(.30, .80, do)); K = mez(K, piel * [.50, .33, .34], .86 * sm(.58, .93, la) * sm(.0, .25, s[0] / L_[0]) * (1 if k < 4 else .55)); K = mez(K, piel * [.72, .58, .68], .55 * sm(.2, 1.0, s[2] / L_[2]) * ~un); K = mez(K, piel * [.60, .42, .42], .6 * sm(.47, .32, cv) * ~un)
        if un.any(): du = np.hypot(((q - u0) @ lat) / ra[3], ((q - u0) @ D[2]) / .0098); K[un] = mez(np.tile(c3(.560, .470, .465), (un.sum(), 1)), c3(.330, .245, .275), sm(.55, .95, du[un])); K[un & (((q - u0) @ D[2]) > .0062)] = c3(.70, .655, .585)          # la uña, morada en la orilla y amarilla en la punta
        m = p.mete(f'mano_{l}_{k + 1}', V, N, T, K, np.stack([np.where(un, .24, .52), np.where(un, 1, jd), np.where(un, 0, do), 0 * do], 1), X, metas[1] if k < 4 else metas[2], parte, 0, None, .016, .34, piso=.46); m.zona = 24
    # ---- los pelos del dorso, blancos de escarcha
    m0 = next(m for m in p.L if m.nombre == f'mano_{l}'); q = inv(m0.V); n_ = m0.N @ R; L = np.nonzero((n_[:, 0] < -.35) & (q[:, 1] > -.030) & (q[:, 1] < .080))[0]; L = r.permutation(L)[:900]; el = []
    for a in L:
        if len(el) < 64 and all(np.linalg.norm(q[a] - q[b]) > .0062 for b in el): el.append(a)
    v, n2, t, kk, xx = [], [], [], [], []
    for a in el: d = R @ u_(n3(-.55, .62, -.45) + r.normal(0, .25, 3)); la_ = u_(np.cross(d, m0.N[a])) * .00085 * g; o = m0.V[a]; k0 = len(v); v += [o - la_, o + la_, o + d * r.uniform(.0055, .0115) * g]; t.append((k0, k0 + 1, k0 + 2)); n2 += [m0.N[a]] * 3; kk += [c3(.62, .64, .66), c3(.62, .64, .66), c3(.92, .95, .97)]; xx += [X_ for X_ in (m0.I[a],) * 3]
    I_ = np.array(xx); Wt = np.repeat(np.array([m0.W[a] for a in el]), 3, 0); X = np.zeros((len(v), p.nb)); [np.add.at(X, (np.arange(len(v)), I_[:, j]), Wt[:, j]) for j in range(I_.shape[1])]; m = p.mete(f'vello_{l}', np.array(v), np.array(n2), np.array(t, np.int32), np.array(kk), (.5, .5, .1, 0), X, 9999, parte, nivel=0, piso=.9); m.zona = 169
def base_piel(p, piel, V, cv, s): B = piel * [.80, .785, .80]; n1, n2 = rn(V, 30, p.s0 + 40 + s, 3), rn(V, 90, p.s0 + 60 + s, 2); K = mez(np.tile(B, (len(V), 1)), B * [1.0, .84, .82], .55 * sm(-.2, .5, n2)); K = mez(K, K * [.82, .85, .97], .6 * sm(-.1, .5, n1)); return np.clip(K, 0, 1)
def blanco(K, piel, w): K = mez(K, piel * [.98, .62, .58], np.clip(1.1 * w, 0, 1) * .72); return mez(K, np.minimum(piel * [1.24, 1.24, 1.20], 1), .88 * sm(.52, .88, w))      # el nudillo de apretar: colorado alrededor, blanco arriba
