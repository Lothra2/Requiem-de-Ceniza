"""La capa de la cazadora (1 ene 2027, segunda pasada): lo que la define. Cuatro capas de lana vieja: dos mantos cortos sobre los hombros, la capa de afuera hasta la rodilla y la de abajo hasta la pantorrilla, las dos deshechas en tiras largas y desparejas.
Abierta adelante: cae por detrás de los brazos y se abre a los lados, así de frente se le ve el cuerpo y de lejos es una A con flecos.

Se mueve con tres cosas: el molde que se suelta en cada clip (las cadenas `tela_capa_a..c`, las mismas que usa el ropero), cada tira un poco atada a la cadena de al lado (`corre`: por eso se cruzan y se enredan) y dos huesos más (`tela_tira_a` y `_b`, uno por costado, de
blandura distinta, ver `bate`): una tira sí y otra no van con ellos, y llegan tarde a todo. Las usa heroina_cazadora.py."""
import math, numpy as np
import gente_ropa as R, ropero as RO, heroe_alquimista as HA, heroina_cazadora_cara as QC
from gente import C, u_, qmat, qmul, qinv, qrot, sm, mez, rn, cel, ondas, campo_de, hondo, parejo, dice
from heroe_alquimista import GR, sin_islas
n3 = c3 = lambda *a: np.array(a, float); LANA_V, BARRO, SANGRE, HILO = QC.LANA_V, QC.BARRO, QC.SANGRE_S, QC.HILO

def pliegues(t, n, alto, dado, desde=.03, hasta=.16):
    """Los pliegues hondos de un paño que cuelga: crestas redondas y valles cerrados, parejos arriba y cada vez más abiertos hacia el ruedo. Mueve la `Tela` ya caída."""
    x = t.u * n * math.pi + .9 * ondas(t.u, 7, dado) + .55 * ondas(t.u + .13 * t.baja, 15, dado + 1); q = np.abs(np.sin(x)) ** .8 - .62; q2 = np.abs(np.sin(x * 2.3 + 1.1 + 1.5 * t.baja)) - .62; w = sm(desde, hasta, t.baja); t.V = t.V + t.N * (alto * w * (q + .30 * q2 * sm(.05, .3, t.baja)))[:, None]; N = C.normales_de(t.V, t.T); t.N = N * np.sign((N * t.N).sum(1).mean()); t.cv = hondo(t.V, t.N, t.T, 5); return t
def tiras(t, n, dado, nace, acaba, afina=.36, vaiven=.045, sale=.022, tuerce=.9, corre=.10, suelta=.8):
    """Deshace el ruedo en `n` tiras. `nace`: a cuántos metros del ruedo empieza cada tajo (de, hasta); `acaba`: a cuántos termina cada tira; `afina`: cuánto se angosta por cada lado; `vaiven`, `sale`, `tuerce`: lo que se aparta de costado, hacia afuera y sobre sí misma en la punta.
    Da (g, lo que queda positivo; canto, metros al borde más cercano; V movido; uv de cuatro columnas: por dónde del molde va cada punto y cuánto va con cada resorte)."""
    r = np.random.default_rng(dado); s_, h = t.s, t.h; w = r.uniform(.62, 1.5, n); b = np.r_[0, np.cumsum(w)] / w.sum() * s_.max(); k = np.clip(np.searchsorted(b, s_, 'right') - 1, 0, n - 1); an = (b[1:] - b[:-1])[k]; f = (s_ - b[k]) / an
    na = r.uniform(*nace, n + 1); ac = acaba[0] + (acaba[1] - acaba[0]) * r.uniform(0, 1, n) ** 1.25; afi = afina * r.uniform(.55, 1.25, (2, n)); ac = np.minimum(ac, np.minimum(na[:-1], na[1:]) - .05); q_ = lambda n0: np.clip((n0 - h) / np.maximum(n0 - ac[k], .05), 0, 1); ql, qr = q_(na[k]), q_(na[k + 1]); rg, r2 = rn(t.V, 46, dado + 3, 2), rn(t.V, 130, dado + 4, 2)
    come = lambda q, a: an * a * q ** 1.2 + .0085 * sm(0, .07, q) + (.0050 * rg + .0025 * r2) * sm(0, .15, q); gl, gr_ = f * an + .0042 - come(ql, afi[0][k]), (1 - f) * an + .0042 - come(qr, afi[1][k]); c = r.uniform(.3, .7, n)[k]; fin = h - ac[k] - np.abs(f - c) ** 1.2 * np.minimum(an * 1.1, .12) - .010 * rg
    ho = r.uniform(.05, .17, n)[k]; do = (r.uniform(0, 1, n) < .7)[k] & (an > .07); cn = (.5 * c + .25); so = np.where(do & (h < ac[k] + ho + .06), np.abs(f - cn - .05 * np.sin(h * 40 + k)) * an - .011 * np.clip(1 - (h - ac[k]) / ho, 0, 1), 1.0); g = np.minimum(np.minimum(gl, gr_), np.minimum(fin, so)); canto = np.minimum(np.where(ql > 0, gl, 1), np.where(qr > 0, gr_, 1)); canto = np.minimum(np.minimum(canto, fin), np.where(so < 1, so, 1))
    q = ql * (1 - f) + qr * f; P = t.V.reshape(*t.n, 3); la = u_(np.gradient(P, axis=0)).reshape(-1, 3); al = lambda a, e_=0: (r.uniform(-1, 1, n) * a + e_)[k]; V = t.V + la * (al(vaiven) * q ** 2)[:, None] + t.N * (al(sale, sale * .25) * q ** 1.4 + (f - .5) * an * al(tuerce) * q)[:, None]
    cu_ = np.where(t.u < .5, 0, 1); va = ((np.arange(n) + dado) % 2 == 0)[k] * suelta * (.75 + .25 * np.sin(k * 2.4)) * sm(.05, .9, q); uv = np.stack([np.clip(t.u + al(corre) * q, 0, 1), t.v, va * (cu_ == 0), va * (cu_ == 1)], 1); return g, canto, V, uv
# ================================================================ el molde: cómo cae y cómo se mueve
class BajoManto(R.Bulto):
    """Lo que empuja la capa: el cuerpo y tres huesos gordos que la tienen abierta, como la tiene su propio peso cortada en cono. Con el cuerpo tendido se desinflan (ver `ropero.BajoCapa`)."""
    def __init__(s, p, L, aros): super().__init__(p, L); s.aros = aros; s.arriba = qmat(p.Qp[s.h[aros[0]]])[1].copy(); s.flaca = (.105 * p.e, .060 * p.e)
    def en(s, T, Q):
        A, B = super().en(T, Q); k0 = s.aros[0]; de = 1 - sm(.35, .80, (qmat(Q[..., s.h[k0], :])[..., 1, :] * s.arriba).sum(-1))
        for k in s.aros: A[..., k, 1] -= de * (s.ra[k] - s.flaca[0]); B[..., k, 1] -= de * (s.rb[k] - s.flaca[1])
        return A, B
AROS = (((0, .95, -.050), (0, .22, -.185), .165, .215), ((.080, .95, -.030), (.335, .22, -.060), .150, .220), ((-.080, .95, -.030), (-.335, .22, -.060), .150, .220))      # los que la abren: de dónde a dónde (en la pelvis) y su gordo
def _bulto(p, M, g=.050):
    e, w = p.e, p.w; L = []
    for h, y in (('spine_01', 1.06), ('spine_02', 1.18), ('spine_03', 1.30), ('spine_03', 1.40)): a, b, x = M.lado(y, 0), M.lado(y, 180), (M.lado(y, 90) + M.lado(y, -90)) / 2; r_ = (a + b) / 2; x = max(0.0, x - r_); z = (a - b) / 2 - .012; L.append((h, w(h, (-x, y, z)), w(h, (x, y, z)), r_ + g, r_ + g))
    L.append(('spine_03', w('spine_03', (0, 1.44, -.030)), w('neck_01', (0, 1.53, -.018)), .090 * e, .078 * e))
    for l, s in (('l', 1), ('r', -1)): a, b, d = (p.J(f'{x}_{l}') for x in ('upperarm', 'lowerarm', 'hand')); L += [(f'clavicle_{l}', w('clavicle', (.070, 1.450, -.034), s), a, .066 * e + g * .5, M.r('upperarm', .10, s) + g), (f'upperarm_{l}', a, b, M.r('upperarm', .12, s) + g, M.r('upperarm', .95, s) + g * .7), (f'lowerarm_{l}', b, b + (d - b) * .85, M.r('lowerarm', .10, s) + g * .7, M.r('lowerarm', .85, s) + g * .7)]
    i = len(L); L += [('pelvis', w('pelvis', a), w('pelvis', b), ra * e, rb * e) for a, b, ra, rb in AROS]; return BajoManto(p, L + RO._bulto(p, M, .026, True), [i, i + 1, i + 2])
def molde(p, M):
    """La capa que se suelta en cada clip (queda en `p.panos['capa']`: la que se ponga del ropero sale de la misma). Cosida a la espalda hasta donde la aprieta la correa del carcaj: de ahí para abajo vuela."""
    if 'capa' in p.panos: return p.panos['capa']
    e = p.e; b = M.masa('t', .056, .08); b.L += M.masa('b', .046, .06).L
    for s in (1, -1): b.huevo(b.m('upperarm', (.010, .00, -.004), s), n3(M.r('upperarm', .10, s) + .056, .120 * e, M.r('upperarm', .10, s) + .058), b.giro_m('upperarm', s), k=.04)
    for a, z, ra, rb in AROS: b.cap(p.w('pelvis', a), p.w('pelvis', z), (ra + .004) * e, (rb + .004) * e, k=.06)
    X, u, v, m = R.molde_manto(p, p.w('neck_01', (0, 1.488, 0))[1], .098 * e, ([0, 96, 140, 180], [1.50 * e, 1.50 * e, 1.40 * e, 1.35 * e]), .50, 88, 88, 9, .020, 72, 44, z0=p.w('neck_01', (0, 1.50, -.020))[2], cae_=.030, campo=campo_de(b), off=.010, desde=.24); X = R.suelta(X, m, False, np.where(v < .055, 1.0, 0), b.tabla(), .010, cuadros=50, viento=(0, 0, -.35))
    pa = RO.Capa(p, 'capa', X, m, False, .24, lambda V: p.torso_pesos(V, M.masa('t')), {'abc'[i]: (q, [.20, .46, .72, .98]) for i, q in enumerate((.13, .5, .87))}, 'spine_03', _bulto(p, M), off=.014, abre=.34, aire=.2402, forma=2.2)
    for a, u0 in (('a', .26), ('b', .74)): N = pa.en(np.array([u0, u0]), np.array([.66, .985]), pa.X0); nom = f'tela_tira_{a}'; p.esq.cadena(nom, f'tela_capa_{"a" if a == "a" else "c"}_2', N); p.cuelgan[nom] = dict(rigidez=60, peso=1.1, viento=.45, freno=.4, fija=True)
    for l, u0 in BULTO: p.esq.agrega(f'bulto_{l}', 'spine_03', pa.en(np.array([u0]), np.array([BV]), pa.X0)[0], p.Qp[p.post.i['spine_03']])
    return pa
BULTO = (('l', .125), ('r', .785)); BV, BR = .25, .165                                                  # dónde pega cada codo en la capa (u, v del paño: medido al correr y al caminar) y hasta dónde llega el bulto (m)
def abulta(p, K):
    """El codo que se va para atrás al correr salía por la capa: tres cadenas no alcanzan para el bulto de un brazo. Cada lado tiene un hueso más (`bulto_l`, `bulto_r`) que en cada cuadro saca el paño de ahí lo que el brazo pide y lo deja volver. Va en el clip (`pistas`) y sirve para la suya y para la que se ponga, con la manga más gorda."""
    from scipy.ndimage import gaussian_filter1d as gf, maximum_filter1d as mx
    e = p.esq; pa = p.panos['capa']; T0, Q0 = e.mundo(); W = pa.pesos(pa.u, pa.v, p); W = W / W.sum(1, keepdims=True); I, w = C.mejores(W, np.arange(p.nb)); X0, nr = pa.X0, pa.nr; es = e.i['spine_03']; atras = qmat(Q0[es]).T @ np.array([0, 0, -1.0]); M_ = {}
    def nor(X): g = X.reshape(*nr, 3); n = np.cross(np.gradient(g, axis=0), np.gradient(g, axis=1)).reshape(-1, 3); return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    sg = np.sign((nor(X0) * (X0 - p.w('spine_02', (0, 1.20, .02))) * [1, 0, 1]).sum(1).mean())
    for l, s in (('l', 1), ('r', -1)):
        P, B = [], []; ib = e.i[f'bulto_{l}']; x0 = T0[ib]; v0 = int(np.linalg.norm(X0 - x0, axis=1).argmin()); ga = np.exp(-(np.linalg.norm(X0 - x0, axis=1) / (BR * p.e)) ** 2)
        for h, ts, r0, r1 in (('upperarm', (.55, .70, .85, 1.0), .060, .058), ('lowerarm', (.0, .12, .28, .46, .66, .86), .058, .047)):
            R_ = p.c.giro_m(h, s)
            for t_ in ts: P += [p.c.m(h, (0, t_, 0), s) + (R_[:, 0] * math.cos(a) + R_[:, 2] * math.sin(a)) * (r0 + (r1 - r0) * t_) * p.e for a in np.linspace(0, 2 * math.pi, 9)[:-1]]; B += [e.i[f'{h}_{l}']] * 8
        P, B = np.array(P), np.array(B)
        for c in K:
            q = np.array(c['q'], float); T, Q = e.mundo(q, c['r']); n = len(q); R_ = qmat(qmul(Q, qinv(Q0))); tr = T - np.einsum('fbij,bj->fbi', R_, T0); D = np.zeros(n); H = np.zeros((n, 3))
            for f in range(n):
                X = np.einsum('vk,vkij,vj->vi', w, R_[f][I], X0) + np.einsum('vk,vki->vi', w, tr[f][I]); N = nor(X) * sg; H[f] = qmat(Q[f, es]).T @ N[v0]; G_ = np.einsum('vij,vj->vi', R_[f][B], P) + tr[f][B]; G_ = G_[(G_ - T[f, es]) @ (qmat(Q[f, es]) @ atras) > .02]      # (lo que está de la espalda para atrás: el brazo que sale por delante no la empuja)
                if not len(G_): continue
                v = ((G_[:, None] - X[None]) ** 2).sum(2).argmin(1); d = G_ - X[v]; h = (d * N[v]).sum(1); k = (np.linalg.norm(d - h[:, None] * N[v], axis=1) < .07) & (h > -.030) & (h < .17) & (ga[v] > .30)
                if k.any(): D[f] = min(.15, float(((h[k] + .030) / np.maximum(ga[v[k]], .62)).max()))
            bu = 'wrap' if c.get('bucle') else 'nearest'; D = gf(mx(D, 3, mode=bu), 1.2, mode=bu); M_[c['n']] = max(M_.get(c['n'], 0), float(D.max()))
            if D.max() > .004: c.setdefault('pistas', {})[f'bulto_{l}'] = H * D[:, None]
        for m in p.L:                                                                                  # los pesos: lo que esté cerca de ese lugar va con él
            if not ((getattr(m, 'tela', None) and m.tela[0] == 'capa') or m.nombre.startswith('manto_')): continue
            for at in ('j', 'jf'):
                j = getattr(m, at, None)
                if j is None: continue
                j = list(j); g = .97 * np.exp(-(np.linalg.norm(np.asarray(j[0], float) - x0, axis=1) / (BR * p.e)) ** 2); g[g < .04] = 0; Wj = np.zeros((len(j[0]), p.nb)); np.put_along_axis(Wj, np.asarray(j[7], int), np.asarray(j[8], float), 1); Wj /= np.maximum(Wj.sum(1, keepdims=True), 1e-9); Wj *= (1 - g)[:, None]; Wj[:, ib] += g; j[7], j[8] = C.mejores(Wj, np.arange(p.nb)); setattr(m, at, tuple(j))
    dice('el codo empuja la capa hasta (cm):', {k: round(v * 100) for k, v in sorted(M_.items(), key=lambda q: -q[1])[:12]}); return K
BLANDO = dict(a=(6.4, .30, .0), b=(8.6, .42, 2.1))                                                       # cada uno: lo rápido que vuelve (rad/s), lo que se frena y en qué momento le da la racha
def bate(p, K, tope=52.0):
    """Le pone a cada clip el giro de los dos huesos de las tiras: un peso en la punta que persigue a la capa y llega tarde. Va en el clip y no en el juego porque ahí un resorte de un solo hueso mide 12 cm y al correr se daba vuelta entero."""
    e = p.esq; Y = n3(0, 1, 0)
    for c in K:
        q = np.array(c['q'], float); T, Q = e.mundo(q, c['r']); n = len(q); bu = bool(c.get('bucle')); ci = n - 1 if bu else n; fps = c['fps']; sub = max(4, int(round(240 / fps))); dt = 1 / fps / sub; va = c['zancada'] / 2.19 / c['dur'] if c.get('zancada') else 0.0
        for a, (w, z, fa) in BLANDO.items():
            h = e.i[f'tela_tira_{a}_1']; ip = e.p[h]; L = .33 * p.e; J = T[:, h]; Qr = qmul(Q[:, ip], np.broadcast_to(e.q[h], (n, 4))); D = qrot(Qr, np.broadcast_to(Y, (n, 3))); P = J + D * L; vu = max(2, int(math.ceil(3.0 / (ci / fps)))) if bu else 1; x, v = P[0].copy(), np.zeros(3); O = np.zeros((n, 3)); O[0] = D[0]; antes = int(.8 * fps)
            for k in range(-antes, ci * vu + (1 if bu else 0)):
                i = 0 if k < 0 else k % ci if bu else min(k, n - 1); i0 = i if k <= 0 else (i - 1) % ci if bu else max(i - 1, 0); t = k / fps; ra = .9 + .6 * va; aire = n3(ra * math.sin(t * 2.3 + fa) * .5, 0, -va + ra * .35 * math.sin(t * 3.1 + fa * 2))
                for m in range(sub): g = (m + 1) / sub; j0, p0 = J[i0] + (J[i] - J[i0]) * g, P[i0] + (P[i] - P[i0]) * g; v = v + ((p0 - x) * w * w - (v - aire * .35) * 2 * z * w) * dt; x = x + v * dt; d = u_((x - j0)[None])[0]; x = j0 + d * L
                if k >= ci * (vu - 1): O[min(k - ci * (vu - 1), n - 1)] = d
            an = np.degrees(np.arccos(np.clip((O * D).sum(1), -1, 1))); f_ = np.minimum(1, tope * np.tanh(an / tope) / np.maximum(an, 1e-6)); O = u_(D * (1 - f_)[:, None] + O * f_[:, None])
            if bu: O[-1] = O[0]
            q[:, h] = qmul(qinv(Q[:, ip]), qmul(C.qentre(D, O), Qr))
        c['q'] = C.cu.qseguido(C.qnor(q))
        if bu: c['q'][-1] = c['q'][0] * np.where((c['q'][-1] * c['q'][0]).sum(-1, keepdims=True) < 0, -1, 1)
    return K
def ata(p):
    """Lo último, después de soltar la tela: las tiras que van con sus dos huesos. Lo llama `escribe` en los tres niveles."""
    ix = [p.esq.i[f'tela_tira_{a}_1'] for a in 'ab']
    for m in p.L:
        if not getattr(m, 'tela', None) or m.tela[1].shape[1] < 4: continue
        for at, uv in (('j', m.tela[1]), ('jf', getattr(m, 'uvf', None))):
            j = getattr(m, at, None)
            if j is None or uv is None: continue
            j = list(j); uv = uv[m.de_j] if at == 'j' and len(uv) != len(j[0]) else uv; W = np.zeros((len(j[0]), p.nb)); np.put_along_axis(W, np.asarray(j[7], int), np.asarray(j[8], float), 1); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); W *= (1 - uv[:, 2] - uv[:, 3])[:, None]; W[:, ix[0]] += uv[:, 2]; W[:, ix[1]] += uv[:, 3]; j[7], j[8] = C.mejores(W, np.arange(p.nb)); setattr(m, at, tuple(j))
# ================================================================ lo que se ve
def _gasta(K, canto, rg, h, V, s0, ruedo=.34, sangre=.6, barro=.8):
    """El canto deshilachado y claro, el barro que sube del ruedo y la sangre seca."""
    K = mez(K, LANA_V[1] * 1.30, .80 * sm(.0135, .0025, canto) * (.55 + .45 * sm(-.3, .3, rg))); K = mez(K, BARRO, barro * sm(ruedo, .03, h + .12 * rg)); K = mez(K, BARRO * 1.9, .42 * sm(.10, .0, h + .05 * rg)); return mez(K, SANGRE * 1.25, sangre * sm(.20, .46, rn(V, 6.5, s0, 3) + .22 * sm(.45, .10, h)) * sm(.60, .18, h))
def capa(p, M):
    """Las dos capas largas, del mismo molde: la de afuera, rota hasta la rodilla, y la de abajo, que nace en la cintura y le asoma en tiras hasta la pantorrilla."""
    e = p.e; pa = molde(p, M); ha = (p.Tp[p.post.i['spine_02']] + p.Tp[p.post.i['pelvis']]) / 2 * n3(1, 0, 1)
    for nom, de, n, dado, nace, acaba, al, desde, oscuro, meta, liv, pi, k in (('capa_fuera', .006, 17, 71, (.32, .74), (.20, .44), .019, .085, 1.0, 1200, .33, .52, dict(vaiven=.042, sale=.026, corre=.07)), ('capa_abajo', -.018, 23, 84, (.16, .54), (.0, .24), .018, .40, .95, 1280, .36, .46, dict(vaiven=.050, sale=.030, corre=.11))):
        t = R.Tela(RO.Caida('capa', pa.X.copy(), pa.n0, False), 3, .0088, p.s0 + dado, hacia=ha); pliegues(t, 10 if de > 0 else 12, al * e, 37 + (de < 0) * 9, .14, .55); t.V = t.V + t.N * (de * e * sm(.05, .30, t.v))[:, None] - t.N * (.026 * e * sm(.30, .10, t.v))[:, None]; g, canto, V, uv = tiras(t, n, dado, [x * e for x in nace], [x * e for x in acaba], **k); V0, h, s_ = t.V, t.h, t.s; K, Mm, cv, n1 = QC.lana_verde(V0, t.N, t.T, p.s0 + 340 + dado, 5, mugre=.8); rg = rn(V0, 30, p.s0 + 341, 2)
        la = np.minimum(s_, s_.max() - s_); bo = la - .003 + .005 * rg - .022 * np.maximum(0, np.sin(h * 19 + dado)) ** 9; g = np.minimum(np.minimum(g, bo), (t.v - desde - .012 * rg * (de < 0))); canto = np.minimum(canto, bo); ce = cel(np.stack([s_ * 8, h * 8, 0 * h], 1), 1, 47 + dado); ag = (ce[:, 0] - .15 - .05 * rg) * .10 + np.where((ce[:, 2] > .70) & (h < .62) & (h > .22), 0, 1.0); g = np.minimum(g, ag); canto = np.minimum(canto, np.where(ag < .5, ag, 1))
        hh = h - (acaba[0] * .8 * e if de > 0 else 0); K = _gasta(K, canto, rg, hh, V0, p.s0 + 343 + dado) * oscuro; ma = rn(V0, 21, p.s0 + 360 + dado, 3) + .45 * rn(V0, 62, p.s0 + 361 + dado, 2); K = mez(K, c3(.088, .066, .050), .62 * sm(.16, .50, ma) * sm(1.05, .25, h)); K = mez(K, LANA_V[2] * 1.15, .55 * sm(.18, .50, -ma) * sm(1.15, .35, h)); K = K * (1 - .10 * sm(.26, .12, t.v))[:, None]; V, T, N, K, Mm, uv = C.recorta(V, t.T, g, t.N, K, np.broadcast_to(Mm, (len(V), 4)), uv); V, T, N, K, Mm, uv = sin_islas(V, T, N, K, Mm, uv, minimo=.02); N2 = C.normales_de(V, T); N = N2 * np.sign((N2 * N).sum(1))[:, None]; RO.cuelga(p, nom, V, u_(N), T, np.clip(K, 0, 1), Mm, meta, 'capa', uv, grupo=GR['propio_torso'], piso=pi, liviana=liv, color=.016, borde=46.0, fina=1.45)
MANTOS = (('manto_largo', ([0, 30, 46, 70, 105, 150, 180], [.17, .20, .275, .350, .385, .39, .39]), 33, .018, 13, 31, 760, .010), ('manto_corto', ([0, 26, 46, 75, 110, 150, 180], [.12, .14, .185, .220, .232, .238, .24]), 27, .027, 15, 53, 520, .009))      # (grados desde adelante, largo), por dónde se abre, sobre qué gordo cae, pliegues, dado, triángulos, hondo
def mantos(p, M):
    """Los dos mantos de los hombros, uno sobre otro, rotos en picos y abiertos en el pecho. Siguen a los hombros: cuando alza el arco, suben con ellos."""
    e = p.e; antes = []
    for nom, (gs, L), ab, gordo, n, dado, meta, ho in MANTOS:
        b = M.masa('tb', gordo, .07); [b.cap(b.m('upperarm', (0, .0, 0), s), b.m('upperarm', (0, .75, 0), s), M.r('upperarm', .2, s) + gordo + .004, M.r('upperarm', .7, s) + gordo, k=.05) for s in (1, -1)]; X, u, v, m = R.molde_manto(p, p.w('neck_01', (0, 1.498, 0))[1], .094 * e, (gs, [x * e for x in L]), .48, ab, ab, n + 7, ho, 88, 24, z0=p.w('neck_01', (0, 1.50, -.020))[2], cae_=.026, campo=campo_de(b), off=.006, desde=.14); X = R.suelta(X, m, False, np.where(v < .10, 1.0, 0), b.tabla(), .007, antes, cuadros=46, viento=(0, 0, 0))
        t = R.Tela(RO.Caida(nom, X, m, False), 3, arrugas=.0042, s0=p.s0 + 300 + dado, hacia=p.w('spine_03', (0, 1.4, -.02)) * n3(1, 0, 1)); pliegues(t, n, .0135 * e, dado, .03, .18); V, u, h, s_ = t.V, t.u, t.h, t.s; antes = antes + [(V, t.N, .009)]; K, Mm, cv, n1 = QC.lana_verde(V, t.N, t.T, p.s0 + 310 + dado, 5); la = np.minimum(s_, s_.max() - s_); rg = rn(V, 42, p.s0 + 311, 2); r = np.random.default_rng(dado); g = h - R.filo(s_, dado, .050, .058, .12) - .006 * rg; g = np.minimum(g, la - .004 + .004 * rg - .012 * np.maximum(0, np.sin(h * 46 + dado)) ** 7)
        for x in np.linspace(.07, .93, 11) + r.uniform(-.03, .03, 11): al, an = r.uniform(.04, .13), r.uniform(.007, .015); g = np.minimum(g, (np.abs(u - x - .008 * np.sin(h * 30 + x * 40)) * s_.max() - an * np.clip(1 - h / al, 0, 1)) + np.where(h < al, 0, 1.0))
        K = _gasta(K, g, rg, h * 1.9, V, p.s0 + 313 + dado, .16, .06, .16); K = np.where(((np.abs(g - .0145) < .0019) & (np.mod(s_ + t.baja, .013) < .007))[:, None], HILO * .8, K); V, T, N, K, Mm = C.recorta(V, t.T, g, t.N, K, np.broadcast_to(Mm, (len(V), 4))); N = u_(N); W = parejo(p.carne_pesos(V, M.masa('tb'), ['spine_02', 'spine_03', 'neck_01', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r']), T, 26); V, T, N, K, Mm, W = sin_islas(V, T, N, K, Mm, W); p.mete(nom, V, u_(N), T, np.clip(K, 0, 1), Mm, W, meta, 0, GR['propio_torso'], piso=.52, liviana=.36, color=.016, borde=42.0, fina=1.4)
