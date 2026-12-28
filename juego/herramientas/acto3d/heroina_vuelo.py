"""La ropa de la heroína en movimiento. Por cada clip se sueltan de verdad el abrigo, el vestido, el manto y las mangas sobre el cuerpo que se mueve (red con peso que no se estira y choca con piernas, cadera y brazos),
y lo que hicieron se guarda en las cadenas de huesos: cada eslabón apunta a donde quedó su pedazo de paño. Así la rodilla empuja la falda en vez de atravesarla, y el juego le suma encima viento y resorte."""
from heroina_base import *; import heroina_tela as H
from heroina_tela import _tensa, hilos, G
from numba import njit
ANG = dict(a=0, b=38, c=84, d=134, e=180, f=-134, g=-84, h=-38); ALTO = (.945, .755, .550, .345)        # las ocho cadenas de la falda: dos caen justo delante de cada muslo
ANGM = dict(a=62, b=122, c=180, d=-122, e=-62); ALTOM = (1.365, 1.262, 1.170)
TOCA, EMPUJA, VUELTAS = 30.0, 40.0, 4                                                                       # cuánto más importa la tela donde la pierna la toca, con qué fuerza sale lo que se metió y cuántas pasadas
RAFAGA = dict(quieto=.34, quieto_2=.34, quieto_3=.34, quieto_4=.34, entrada=.30, canalizar=.22, aturdido=.18)                 # el aire que le mece la falda parada (m/s): en el juego la falda va fija a su clip
@njit(fastmath=True, cache=True)
def _choca(X, P, w, A, B, ra, rb, VA, off, roce, empuje):
    """Saca cada punto de los huesos gordos (A-B con radio ra a rb). `VA`: cuánto se movió cada uno en el paso, para que la tela lo acompañe al rozar."""
    for i in range(X.shape[0]):
        if w[i] <= 0: continue
        for k in range(A.shape[0]):
            dx, dy, dz = B[k, 0] - A[k, 0], B[k, 1] - A[k, 1], B[k, 2] - A[k, 2]; px, py, pz = X[i, 0] - A[k, 0], X[i, 1] - A[k, 1], X[i, 2] - A[k, 2]; l = dx * dx + dy * dy + dz * dz + 1e-12; t = (px * dx + py * dy + pz * dz) / l; t = 0.0 if t < 0 else 1.0 if t > 1 else t; px -= dx * t; py -= dy * t; pz -= dz * t; d = math.sqrt(px * px + py * py + pz * pz) + 1e-9; r = ra[k] + (rb[k] - ra[k]) * t + off
            if d < r:
                q = min(r - d, empuje) / d; X[i, 0] += px * q; X[i, 1] += py * q; X[i, 2] += pz * q
                for c in range(3): m = X[i, c] - P[i, c] - VA[k, c]; X[i, c] -= m * roce
@njit(fastmath=True, cache=True)
def _piso(X, w, y):
    for i in range(X.shape[0]):
        if w[i] > 0 and X[i, 1] < y: X[i, 1] = y
class Cuerpo:
    """El bulto que empuja la ropa: huesos gordos pegados al esqueleto."""
    def __init__(s, b, que):
        c = []; T = {n: b.TS[i] for n, i in b.i.items()}; L = lambda h, p, q, r1, r2=None: c.append((b.i[h], np.array(p, float), np.array(q, float), r1, r2 or r1))
        if que == 'falda':
            L('pelvis', (-.052, .945, -.040), (.052, .945, -.040), .108); L('spine_01', (-.028, 1.065, -.012), (.028, 1.065, -.012), .100); [L('pelvis', (.060 * m, .925, -.078), (.050 * m, .945, -.070), .084) for m in (1, -1)]
            for m, l in ((1, 'l'), (-1, 'r')): L(f'thigh_{l}', (.074 * m, .925, -.008), T[f'calf_{l}'] + [0, .01, .004], .092, .064); L(f'calf_{l}', T[f'calf_{l}'] + [0, 0, .006], T[f'foot_{l}'] + [0, .10, .012], .066, .056); L(f'calf_{l}', T[f'foot_{l}'] + [0, .10, .012], T[f'foot_{l}'], .056, .050); L(f'foot_{l}', (.077 * m, .050, -.055), (.081 * m, .040, .100), .044, .036)
        else:
            L('spine_01', (-.030, 1.065, -.012), (.030, 1.065, -.012), .100); L('spine_02', (-.034, 1.18, -.014), (.034, 1.18, -.014), .092); L('spine_03', (-.050, 1.285, -.022), (.050, 1.285, -.022), .100); L('spine_03', (-.055, 1.360, -.058), (.055, 1.360, -.058), .072); [L('spine_03', (.058 * m, 1.266, .044), (.052 * m, 1.285, .040), .056) for m in (1, -1)]; L('spine_03', (0, 1.41, -.028), (0, 1.47, -.015), .062, .056); L('pelvis', (-.052, .945, -.040), (.052, .945, -.040), .118)
            for m, l in ((1, 'l'), (-1, 'r')): S, E, W = T[f'upperarm_{l}'], T[f'lowerarm_{l}'], T[f'hand_{l}']; L('spine_03', (.030 * m, 1.440, -.030), (.075 * m, 1.425, -.036), .044, .050); L(f'clavicle_{l}', (.075 * m, 1.425, -.036), S + [-.012 * m, .004, 0], .050, .051); L(f'upperarm_{l}', S, E, .049, .042); L(f'lowerarm_{l}', E, W, .042, .031); L(f'hand_{l}', W, W + (T[f'middle_01_{l}'] - W) * .9, .034, .030)
        s.h = np.array([q[0] for q in c]); s.ra, s.rb = np.array([q[3] for q in c], float), np.array([q[4] for q in c], float); R = qmat(b.QS[s.h]); s.a = np.einsum('kji,kj->ki', R, np.array([q[1] for q in c]) - b.TS[s.h]); s.b_ = np.einsum('kji,kj->ki', R, np.array([q[2] for q in c]) - b.TS[s.h])
    def en(s, T, Q): R = qmat(Q[..., s.h, :]); return np.einsum('...kij,kj->...ki', R, s.a) + T[..., s.h, :], np.einsum('...kij,kj->...ki', R, s.b_) + T[..., s.h, :]
class Pano:
    """Un paño listo para moverse: la red ya caída (con menos puntos), sus hilos, lo que va cosido al cuerpo y a qué hueso vuelve su forma."""
    def __init__(s, b, t, k, cerrada, cosido, pesos, forma=0.0, off=.010, quita=None, abre=0.0, eje=None):
        n = t[3]; X = t[0].reshape(*n, 3); X = X[::k[0]] if cerrada else X[np.unique(np.concatenate([np.arange(0, n[0], k[0]), [n[0] - 1]]))]; j = np.unique(np.concatenate([np.arange(0, n[1], k[1]), [n[1] - 1]])); X = X[:, j]; s.n = X.shape[:2]; s.X0 = X.reshape(-1, 3).copy(); s.u, s.v = np.repeat(np.linspace(0, 1, s.n[0], endpoint=not cerrada), s.n[1]), np.tile(j / (n[1] - 1), s.n[0]); s.w = np.where(s.v < cosido, 0.0, 1.0); E, L, a, c = hilos(*s.n, cerrada, s.X0, doblez=.12, afloja=.10); s.fuera = np.zeros(len(s.X0), bool) if quita is None else quita(s.X0, s.u, s.v); m = ~(s.fuera[E[:, 0]] | s.fuera[E[:, 1]]); s.E, s.L, s.kt, s.kc = E[m], L[m], a[m].copy(), c[m]; s.w[s.fuera] = 0
        if abre: lado = (s.E[:, 0] // s.n[1]) != (s.E[:, 1] // s.n[1]); vm = (s.v[s.E[:, 0]] + s.v[s.E[:, 1]]) / 2; s.kt[lado] *= 1 - abre * sm(.10, .42, vm[lado])                          # los pliegues se abren: a lo ancho cede
        W = pesos(s.X0); s.I, s.W = C.mejores(W, np.arange(len(b.n))); s.forma, s.off, s.eje = forma, off, eje; s.T = C.caras(*s.n, cerrada=cerrada)[1]; s.sg = 1.0; N = C.normales_de(s.X0, s.T); s.sg = 1.0 if (N * (s.X0 - (s.X0 * [0, 1, 0] + [0, 0, -.034]))).sum() > 0 else -1.0
    def normal(s, X): return C.normales_de(X, s.T) * s.sg
def puesta(b, X, I, W, T, Q):
    """Los puntos pegados a los huesos, desde la postura de la escultura."""
    R = qmat(qmul(Q, qinv(b.QS))); t = T - np.einsum('bij,bj->bi', R, b.TS); return np.einsum('vk,vkij,vj->vi', W, R[I], X) + np.einsum('vk,vki->vi', W, t[I])
def gira_y(Q, b):
    """Para dónde mira la cadera (solo el giro sobre la vertical)."""
    i = b.i['pelvis']; r = qmat(qmul(Q[i], qinv(b.QS[i]))) @ v3(0, 0, 1); a = math.atan2(r[0], r[2]) if math.hypot(r[0], r[2]) > .25 else None; return a
def corre(b, q, cu, F, bucle, aire=0.0, pasos=7, veces=12, previa=22, quieta=14, rafaga=0.0):
    """Mueve un paño con un clip. `F`: (T, Q) del mundo por cuadro. `aire`: a cuánto avanza (m/s), que es el viento que le da de frente. Da los puntos por cuadro
    y todos los cuadros, con los de antes de empezar."""
    X = q.X0.copy(); V = np.zeros_like(X); n = len(F); T0, Q0 = b.TS, b.QS; dt = 1 / 30 / pasos; g = np.array([0, -9.8, 0]); L = []
    for i in range(previa): e = sm(0, 1, (i + 1) / previa); L.append((T0 + (F[0][0] - T0) * e, C.cu.qslerp(Q0, F[0][1], e)))                    # de la escultura a la primera pose del clip
    L += [F[0]] * quieta; ini = len(L); ciclo = F[:-1] if bucle else F; L += ciclo * (3 if bucle else 1) + ([F[0]] if bucle else []); des = ini + (2 * len(ciclo) if bucle else 0); O = []; ant = None; gy = 0.0; ip = b.i['pelvis']; per = len(ciclo) if bucle else 63
    for c, (T, Q) in enumerate(L):
        fa = 2 * np.pi * ((c - ini) % per) / per; Va = np.array([rafaga * math.sin(fa), 0, -float(aire) + .5 * rafaga * math.sin(fa * 2 + 1.1)]); A, B = cu.en(T, Q); D = puesta(b, q.X0, q.I, q.W, T, Q); a = gira_y(Q, b); gy = gy if a is None else a; cs, sn = math.cos(gy), math.sin(gy); r = q.X0 - T0[ip]; Fo = np.stack([r[:, 0] * cs + r[:, 2] * sn, r[:, 1], -r[:, 0] * sn + r[:, 2] * cs], 1) + T[ip] if q.eje is None else (q.X0 - T0[b.i[q.eje]]) @ qmat(qmul(Q[b.i[q.eje]], qinv(Q0[b.i[q.eje]]))).T + T[b.i[q.eje]]
        if ant is None: ant = (A, B, D, Fo)
        for k in range(pasos):
            e0, e1 = k / pasos, (k + 1) / pasos; A1, B1 = ant[0] + (A - ant[0]) * e1, ant[1] + (B - ant[1]) * e1; P = X.copy(); f_ = (ant[3] + (Fo - ant[3]) * e1 - X) * q.forma; X = X + ((V + (Va - V) * .013) * dt + (g + f_) * dt * dt) * q.w[:, None]; X = np.where((q.w > 0)[:, None], X, ant[2] + (D - ant[2]) * e1); _tensa(X, q.w, q.E, q.L, q.kt, q.kc, veces); VA = ((A - ant[0]) + (B - ant[1])) / 2 / pasos; _choca(X, P, q.w, A1, B1, cu.ra, cu.rb, VA, q.off, .22, .030); _piso(X, q.w, .012); _tensa(X, q.w, q.E, q.L, q.kt, q.kc, 2); _choca(X, P, q.w, A1, B1, cu.ra, cu.rb, VA, q.off, 0.0, .030)
            V = (X - P) / dt; m = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 9.0 / np.maximum(m, 1e-9))
        ant = (A, B, D, Fo)
        O.append(X.copy())
    O = np.array(O); return O[des:], O
# ---------------------------------------------------------------- cuánto sigue cada punto a cada hueso, sacado de lo simulado
@njit(fastmath=True, cache=True)
def _simplex(H, g, w, it):
    """Los pesos (no negativos, suman 1) que mejor repiten lo simulado: baja de a pares, lo que gana uno lo pierde otro."""
    n = len(w)
    for _ in range(it):
        for a in range(n):
            for c in range(n):
                if a == c or w[c] <= 0: continue
                ga = -g[a]; gc = -g[c]
                for k in range(n): ga += H[a, k] * w[k]; gc += H[c, k] * w[k]
                q = H[a, a] + H[c, c] - 2 * H[a, c] + 1e-12; d = (gc - ga) / q; d = min(max(d, -w[a]), w[c]); w[a] += d; w[c] -= d
    return w
@njit(parallel=False, fastmath=True, cache=True)
def _resuelve(HH, GG, W, W0, cand, lam, it):
    for v in range(W.shape[0]):
        ix = np.nonzero(cand[v])[0]; m = len(ix); H = np.empty((m, m)); g = np.empty(m); w = np.empty(m); tr = 0.0
        for a in range(m):
            g[a] = GG[v, ix[a]]; w[a] = W[v, ix[a]]
            for c in range(m): H[a, c] = HH[v, ix[a], ix[c]]
            tr += H[a, a]
        l = lam * tr / m
        for a in range(m): H[a, a] += l; g[a] += l * W0[v, ix[a]]
        s = w.sum()
        if s <= 0: w[:] = 1.0 / m
        else: w /= s
        _simplex(H, g, w, it); W[v] = 0
        for a in range(m): W[v, ix[a]] = w[a]
MANDA = dict(atacar_1=1.5, atacar_2=1.4, atacar_3=1.4, caminar=10.0, correr=8.0, quieto=4.0, entrada=3.0, lanzar=2.5, lanzar_grande=1.6, canalizar=1.2, morir_1=.4, rodar=.2, levantarse=.25)      # lo que más se ve manda más en los pesos
def ajusta(b, PA, Z_, p, cf, ca, dice=True):
    """{paño: (puntos en la escultura, pesos)}. Candidatos de cada punto: la cadera, los muslos y las piernas (o el hombro y el brazo) y las cadenas de al lado."""
    F = []
    for c, z in b.clips:
        if f"{c['n']}|molde" not in Z_: continue
        q = qnor(z['q'].astype(float) / 32767); k = np.arange(0, c['cuadros'], 2); T, Q = map(np.array, zip(*[b.mundo_n(q[i], z['r'][i]) for i in k])); F.append((c['n'], k, T, Q))
    man = np.concatenate([np.full(len(k), MANDA.get(n, 1.0) / math.sqrt(len(k))) for n, k, _, _ in F]); T, Q = np.concatenate([f_[2] for f_ in F]), np.concatenate([f_[3] for f_ in F]); R = qmat(qmul(Q, np.broadcast_to(qinv(b.QS), Q.shape))); t = T - np.einsum('fbij,bj->fbi', R, b.TS); sale = {}
    for nom, pa in PA.items():
        X0 = pa.X0; n = len(X0); Y = np.concatenate([Z_[f'{n_}|{nom}'][k] for n_, k, _, _ in F]).astype(float); fal = nom == 'molde'; cu = cf if fal else ca
        if fal: W0 = p.falda(X0); an = np.degrees(np.arctan2(X0[:, 0], X0[:, 2] + .055)); hu = ['pelvis', 'spine_01', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r'] + [f'tela_falda_{l}_{k}' for l in ANG for k in (1, 2, 3)]; ca_ = np.zeros((n, len(hu)), bool); ca_[:, :6] = True; ca_[:, 1] = X0[:, 1] > .90; ca_[:, 4:6] = (X0[:, 1] < .70)[:, None]; ca_[:, 2] &= X0[:, 0] > -.03; ca_[:, 3] &= X0[:, 0] < .03; ca_[:, 4] &= X0[:, 0] > -.03; ca_[:, 5] &= X0[:, 0] < .03
        elif nom == 'capa': W0 = p.manto(X0); an = np.degrees(np.arctan2(X0[:, 0], X0[:, 2] + .035)); hu = ['spine_03', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r'] + [f'tela_manto_{l}_{k}' for l in ANGM for k in (1, 2)]; ca_ = np.zeros((n, len(hu)), bool); ca_[:, :5] = True; ca_[:, [1, 3]] &= (X0[:, 0] > .02)[:, None]; ca_[:, [2, 4]] &= (X0[:, 0] < -.02)[:, None]
        else: l = nom[-1]; W0 = p.brazo(X0, l, .03, True); hu = ['spine_03', f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}', f'tela_manga_{l}_1', f'tela_manga_{l}_2']; ca_ = np.ones((n, len(hu)), bool)
        if fal or nom == 'capa':
            j = 6 if fal else 5; m = 3 if fal else 2; A = list((ANG if fal else ANGM).values())
            for i, a in enumerate(A): ca_[:, j + i * m:j + i * m + m] = (np.abs((an - a + 180) % 360 - 180) < (62 if fal else 75))[:, None]
        ix = np.array([b.i[h] for h in hu]); W0 = W0[:, ix]; W0 = W0 / np.maximum(W0.sum(1, keepdims=True), 1e-9); f2 = man[:, None] * np.ones(n)
        if fal:                                                                                          # donde la pierna toca, importa más
            for i in range(len(Y)): A_, B_ = cu.en(T[i], Q[i]); d = np.min([np.linalg.norm(Y[i] - (a + (b_ - a) * np.clip(((Y[i] - a) @ (b_ - a)) / ((b_ - a) @ (b_ - a) + 1e-12), 0, 1)[:, None]), axis=1) - (r0 + r1) / 2 for a, b_, r0, r1 in zip(A_[4:], B_[4:], cu.ra[4:], cu.rb[4:])], 0); f2[i] *= 1 + TOCA * np.exp(-np.clip(d, 0, 1) / .022)
        HH, GG = np.zeros((n, len(ix), len(ix))), np.zeros((n, len(ix)))
        for i in range(len(Y)): P_ = np.einsum('bij,vj->vbi', R[i][ix], X0) + t[i][ix] - Y[i][:, None]; HH += np.einsum('v,vbi,vci->vbc', f2[i], P_, P_)                                                                                          # el error ya viene restado: basta con el cuadrado, los pesos suman 1
        W = W0 * ca_; W = W / np.maximum(W.sum(1, keepdims=True), 1e-9); e = lambda W_: np.sqrt(np.einsum('va,vab,vb->v', W_, HH, W_) / f2.sum(0)); e0 = e(W); al = W0.copy(); G_ = W.reshape(*pa.n, -1)
        for ronda, lam in enumerate((.02, .02, .03, .04)):
            _resuelve(HH, GG, W, al, ca_, lam, 30); M_ = W.reshape(*pa.n, -1); cer = pa.X0.reshape(*pa.n, 3); ve = [np.roll(M_, 1, 0), np.roll(M_, -1, 0)] if nom.startswith(('manga', 'molde')) else [np.concatenate([M_[:1], M_[:-1]]), np.concatenate([M_[1:], M_[-1:]])]; ve += [np.concatenate([M_[:, :1], M_[:, :-1]], 1), np.concatenate([M_[:, 1:], M_[:, -1:]], 1)]; al = (M_ * 2 + sum(ve)).reshape(n, -1) / 6
        c4 = np.zeros_like(ca_); np.put_along_axis(c4, np.argsort(-al, 1)[:, :4], True, 1); W = al * c4; W /= W.sum(1, keepdims=True); _resuelve(HH, GG, W, W.copy(), c4 & (al > .01), .05, 30); W = np.where(pa.w[:, None] > 0, W, W0); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); O = np.zeros((n, len(b.n))); O[:, ix] = W; sale[nom] = (X0, O, pa.fuera); m = pa.w > 0; print(f'  pesos de {nom}: se aparta de lo simulado {np.sqrt((e0[m] ** 2).mean()) * 100:.1f} cm con los de antes, {np.sqrt((e(W)[m] ** 2).mean()) * 100:.1f} con los calculados', flush=True)
    return sale
def afina_giros(b, PA, Yc, J, barridos=2, sujeta=.20, de=None, fuerza=None):
    """Con los pesos ya puestos, el giro de cada eslabón que mejor lleva sus puntos a donde los dejó la simulación (Procrustes con peso, el eslabón colgado de su coyuntura). `sujeta`: cuánto se queda donde estaba."""
    DE = dict(falda='molde', manto='capa', manga='manga'); sale = []; i3 = np.eye(3) * .10
    G_ = {}
    for k, (padre, hs, ts, cola) in J.items():
        nom = DE[k.split('_')[0]]; nom = f'manga_{k[-1]}' if nom == 'manga' else nom; X0, W, fu = b.ropa[nom]
        for h in hs: i = b.i[h]; w = W[:, i]; v = np.nonzero(w > .03)[0]; G_.setdefault(nom, []).append((i, v, w[v]))
    for c, z in b.clips:
        if f"{c['n']}|molde" not in Yc: sale.append((c, z)); continue
        q = qnor(z['q'].astype(float) / 32767); nf = c['cuadros']; T, Q = map(np.array, zip(*[b.mundo_n(q[i], z['r'][i]) for i in range(nf)])); R0i = qmat(b.QS).transpose(0, 2, 1)
        for nom, L in G_.items():
            if de and nom not in de: continue
            gf_ = None if fuerza is None else fuerza[f"{c['n']}|{nom}"]; Y = Yc[f"{c['n']}|{nom}"]; X0, W, _ = b.ropa[nom]; hu = np.nonzero(W.sum(0) > 0)[0]; RR = np.einsum('fbij,bjk->fbik', qmat(Q[:, hu]), R0i[hu]); P_ = {h: np.einsum('fij,vj->fvi', RR[:, a], X0 - b.TS[h]) + T[:, h][:, None] for a, h in enumerate(hu)}; suma = sum(W[:, h][None, :, None] * P_[h] for h in hu)
            for _ in range(barridos):
                for i, v, w in L:
                    pa = b.p[i]; J1 = T[:, pa] + qrot(Q[:, pa], b.tN[i]); RQ = qmat(Q[:, i]); s_ = (X0[v] - b.TS[i]) @ qmat(b.QS[i])          # en el sitio propio del hueso
                    re = Y[:, v] - (suma[:, v] - w[None, :, None] * P_[i][:, v]); qv = re - w[None, :, None] * J1[:, None]; H = np.einsum('v,vi,fvj->fij', w, s_, qv) if gf_ is None else np.einsum('fv,v,vi,fvj->fij', gf_[:, v], w, s_, qv); esc = sujeta * float((w * w * (s_ ** 2).sum(1)).sum()) / (3 * .01); H = H + esc * np.einsum('ki,fjk->fij', i3, np.einsum('fij,kj->fik', RQ, i3)); U_, _, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(np.einsum('fki,fjk->fij', Vt, U_))); D = np.tile(np.eye(3), (nf, 1, 1)); D[:, 2, 2] = d; Rn = np.einsum('fki,fkl,fjl->fij', Vt, D, U_); Q[:, i] = qnor(C.cu.qdem(Rn)); T[:, i] = J1
                    Pn = np.einsum('fij,vj->fvi', np.einsum('fij,jk->fik', qmat(Q[:, i]), R0i[i]), X0 - b.TS[i]) + J1[:, None]; suma += W[:, i][None, :, None] * (Pn - P_[i]); P_[i] = Pn
                    for h in b.debajo(b.n[i])[1:]:                                                          # lo que cuelga de él lo acompaña
                        ph = b.p[h]; ql = q[:, h]; T[:, h] = T[:, ph] + qrot(Q[:, ph], b.tN[h]); Q[:, h] = qmul(Q[:, ph], ql)
                        if W[:, h].any(): Pn = np.einsum('fij,vj->fvi', np.einsum('fij,jk->fik', qmat(Q[:, h]), R0i[h]), X0 - b.TS[h]) + T[:, h][:, None]; suma += W[:, h][None, :, None] * (Pn - P_[h]); P_[h] = Pn
                    q[:, i] = qmul(qinv(Q[:, pa]), Q[:, i])
        ch = np.array([i for L in G_.values() for i, _, _ in L]); q = C.cu.qseguido(q); q[:, ch] = qnor(alisa(q[:, ch], bool(c.get('bucle')), .5)); z = z.copy(); z['q'] = np.round(C.cu.qseguido(q) * 32767); sale.append((c, z))
    b.clips = sale
def hundido(q, X, N=None):
    """Cuánto queda el abrigo de verdad (con sus pliegues) por dentro del molde en cada punto: eso también tiene que librar la pierna. Más de 1,6 cm no queda: `al_molde` (heroina.py) lo trae."""
    from scipy.spatial import cKDTree
    k = ~q.fuera; M, n = q.X0[k], q.normal(q.X0)[k]; d, j = cKDTree(M).query(X); h = ((M[j] - X) * n[j]).sum(1); h = np.where(d < .07, h, 0); ci = lambda V: np.stack([np.arctan2(V[:, 0], V[:, 2] + .055) * .20, V[:, 1]], 1); L = cKDTree(ci(X)).query_ball_point(ci(q.X0), .030); return np.array([np.clip(np.percentile(h[i], 85), 0, .016) if i else 0.0 for i in L])
def despega(b, PA, Yc, cf, gordo=.86, aire=.012, mete=0.0):
    """Con los pesos y giros de ahora: los puntos de la falda que quedaron adentro de una pierna piden salir (y con fuerza), los demás siguen pidiendo lo simulado. Da los nuevos sitios, su peso y cuánto se mete (cm)."""
    X0, W, fu = b.ropa['molde']; Y2, G2, peor = dict(Yc), {}, {}; hu = np.nonzero(W.sum(0) > 0)[0]; R0i = qmat(b.QS).transpose(0, 2, 1)
    for c, z in b.clips:
        k = f"{c['n']}|molde"
        if k not in Yc: continue
        q = qnor(z['q'].astype(float) / 32767); T, Q = map(np.array, zip(*[b.mundo_n(q[i], z['r'][i]) for i in range(c['cuadros'])])); P = np.zeros_like(Yc[k])
        for h in hu: P += W[:, h][None, :, None] * (np.einsum('fij,vj->fvi', np.einsum('fij,jk->fik', qmat(Q[:, h]), R0i[h]), X0 - b.TS[h]) + T[:, h][:, None])
        A, B = cf.en(T, Q); pide = Yc[k].copy(); hondo = np.zeros(P.shape[:2]); cad = np.array([0, 0, 1.0])
        for j in range(4, len(cf.ra)):                                                                    # muslos, piernas y pies
            a, d = A[:, j][:, None], (B[:, j] - A[:, j])[:, None]; t = np.clip(((P - a) * d).sum(-1) / ((d * d).sum(-1) + 1e-12), 0, 1); e = P - a - d * t[..., None]; l = np.linalg.norm(e, axis=-1) + 1e-9; r = (cf.ra[j] + (cf.rb[j] - cf.ra[j]) * t) * gordo + aire + mete; sale = Yc[k] - a - d * t[..., None]; n = u_(np.where((l < r * .5)[..., None], sale, e + sale * .6)); m = (r - l) > hondo; hondo = np.where(m, r - l, hondo); pide = np.where(m[..., None], a + d * t[..., None] + n * (r * 1.12)[..., None], pide)
        hondo[:, fu] = 0; Y2[k] = pide; G2[k] = 1 + EMPUJA * np.clip(hondo / .012, 0, 1); peor[c['n']] = float(np.percentile(hondo[:, ~fu], 99.5)) * 100
    return Y2, G2, peor
# ---------------------------------------------------------------- de los paños a las cadenas
def cierra(N, bucle):
    """Un ciclo cierra exacto: lo que le faltó para volver a donde empezó se reparte por todo el ciclo."""
    if not bucle: return N
    d = N[-1] - N[0]; t = np.linspace(-.5, .5, len(N)).reshape(-1, *[1] * (N.ndim - 1)); return N - d * t
def alisa(N, bucle, s=.8):
    from scipy.ndimage import gaussian_filter1d as gf
    if bucle: M = gf(N[:-1], s, axis=0, mode='wrap'); return np.concatenate([M, M[:1]])
    return gf(N, s, axis=0, mode='nearest')
def cadena(b, q, F, padre, huesos, N, t, cola):
    """Los giros propios de una cadena para que cada eslabón apunte a su pedazo de paño. `N`: cuadros x nudos x 3 (el primero no se usa: la raíz va con el hueso padre). `t`: los corrimientos de reposo; `cola`: hacia dónde
    sigue el último."""
    ip = b.i[padre]
    for c, (T, Q) in enumerate(F):
        Qa = Q[ip]; J = T[ip] + qrot(Qa, t[0])
        for k, h in enumerate(huesos): r = t[k + 1] if k + 1 < len(huesos) else cola; ql = qentre(r, qrot(qinv(Qa), N[c, k + 1] - J)); q[c, b.i[h]] = ql; Qa = qmul(Qa, ql); J = J + qrot(Qa, r)
def nudos(P, X, reparto): return np.einsum('nv,fvc->fnc', reparto / reparto.sum(1, keepdims=True), X)
def hornea(b, R, p, ruta=None, solo=os.environ.get('VUELO_SOLO')):
    """Rehace en `b` las cadenas de la falda, el manto y las mangas: su reposo (`b.TS`, `b.QS`, `b.tN`, `b.qN`), sus giros en cada clip y los pesos de cada paño (`b.ropa`). Tarda unos 6 minutos con los 28 clips: lo
    simulado queda en `ruta` y lo terminado al lado (`.listo`), y mientras no cambien la base, los paños ni este archivo no se vuelve a hacer."""
    import pickle; listo = ruta and ruta + '.listo'; de = [b.ruta, __file__, os.environ['TMP3D'] + '/tela.npz', f'{AQUI}/heroina_base.py']; K_ = ('clips', 'ropa', 'TS', 'QS', 'tN', 'qN')
    if listo and os.path.exists(listo) and all(os.path.getmtime(listo) > os.path.getmtime(q) for q in de if os.path.exists(q)): D_ = pickle.load(open(listo, 'rb')); [setattr(b, k, D_[k]) for k in K_]; b.J['cadenas'] = D_['cadenas']; print('  la tela ya estaba horneada', flush=True); return D_
    if ruta and os.path.exists(ruta) and not solo and any(os.path.getmtime(ruta) < os.path.getmtime(q) for q in de if os.path.exists(q)): os.remove(ruta)
    t0 = time.time(); pel, e3 = b.i['pelvis'], b.i['spine_03']; cf, ca = Cuerpo(b, 'falda'), Cuerpo(b, 'manto')
    # (1) los paños con menos puntos
    tajo = lambda X, u, v: (np.abs((u * 360 - 270 + 180) % 360 - 180) < 104 * np.clip((1.178 - X[:, 1]) / .235, 0, 1) ** .62)
    PA = dict(molde=Pano(b, R['molde'], (2, 2), True, .036, lambda X: p.columna(X[:, 1]), 11.0, .014, lambda X, u, v: (np.abs(np.degrees(np.arctan2(X[:, 0], X[:, 2] + .055))) < 27) & (X[:, 1] < .33), .965), capa=Pano(b, R['capa'], (2, 2), False, .095, lambda X: p.uno(len(X), 'spine_03'), 130.0, .014, eje='spine_03')); PA.update({f'manga_{l}': Pano(b, R[f'manga_{l}'], (2, 2), True, .16, lambda X, l=l: p.brazo(X, l, .03), 0.0, .010, tajo) for l in 'lr'})
    # (2) qué puntos representa cada nudo
    U = PA['molde'].X0; an = np.degrees(np.arctan2(U[:, 0], U[:, 2] + .055)); da = lambda a, x: np.abs((x - a + 180) % 360 - 180); RF = {}
    for l, a in ANG.items(): w = np.array([np.exp(-(da(a, an) / 13.0) ** 2) * np.exp(-((U[:, 1] - y) / .045) ** 2) for y in ALTO]) * ~PA['molde'].fuera + 1e-12 * ~PA['molde'].fuera; RF[l] = w
    K = PA['capa'].X0; am = np.degrees(np.arctan2(K[:, 0], K[:, 2] + .035)); RM = {l: np.array([np.exp(-(da(a, am) / 16.0) ** 2) * np.exp(-((K[:, 1] - y) / .030) ** 2) for y in ALTOM]) + 1e-12 for l, a in ANGM.items()}; RS = {}
    for l in 'lr': q = PA[f'manga_{l}']; E, M = b.TS[b.i[f'lowerarm_{l}']], b.TS[b.i[f'hand_{l}']]; g = (q.X0 - E) @ u_(M - E) / np.linalg.norm(M - E); at = np.where(q.fuera, 0, 1) * (.35 + .65 * sm(.02, -.05, q.X0[:, 2] - (E + (M - E) * np.clip(g, 0, 1.6)[:, None])[:, 2])); RS[l] = np.array([at * np.exp(-((g - z) / .16) ** 2) for z in (.42, .95, 1.42)]) + 1e-12 * ~q.fuera
    # (3) el reposo nuevo de las cadenas, tomado de la escultura
    TS, QS, t, qn = b.TS, b.QS, b.tN, b.qN; J = {}
    def planta(padre, hs, N):
        ip = b.i[padre]; Qp = QS[ip]; ts = []; ant = TS[ip]
        for k, h in enumerate(hs): i = b.i[h]; TS[i] = N[k]; QS[i] = Qp; t[i] = qrot(qinv(Qp), N[k] - ant); qn[i] = [0, 0, 0, 1]; ant = N[k]; ts.append(t[i].copy())
        return ts, qrot(qinv(Qp), N[len(hs)] - N[len(hs) - 1])
    for l in ANG: N = (RF[l] / RF[l].sum(1, keepdims=True)) @ U; J['falda_' + l] = ('pelvis', [f'tela_falda_{l}_{k}' for k in (1, 2, 3)], *planta('pelvis', [f'tela_falda_{l}_{k}' for k in (1, 2, 3)], N))
    for l in ANGM: N = (RM[l] / RM[l].sum(1, keepdims=True)) @ K; J['manto_' + l] = ('spine_03', [f'tela_manto_{l}_{k}' for k in (1, 2)], *planta('spine_03', [f'tela_manto_{l}_{k}' for k in (1, 2)], N))
    for l in 'lr': N = (RS[l] / RS[l].sum(1, keepdims=True)) @ PA[f'manga_{l}'].X0; e = b.i[f'lowerarm_{l}']; N[0] = TS[e] + (TS[b.i[f'hand_{l}']] - TS[e]) * .40 + [0, 0, -.012]; J['manga_' + l] = (f'lowerarm_{l}', [f'tela_manga_{l}_{k}' for k in (1, 2)], *planta(f'lowerarm_{l}', [f'tela_manga_{l}_{k}' for k in (1, 2)], N))
    # (4) cada clip
    Z_ = dict(np.load(ruta)) if ruta and os.path.exists(ruta) else {}; nuevo = False; sale = []
    for c, z in b.clips:
        q = qnor(z['q'].astype(float) / 32767); F = [b.mundo_n(q[k], z['r'][k]) for k in range(c['cuadros'])]; bu = bool(c.get('bucle')); n = c['n']
        if solo is None or n in solo.split(','):
            v = c.get('zancada', 0) / 2.19 / c['dur']
            for nom, pa in PA.items():
                if f'{n}|{nom}' in Z_: continue
                O = corre(b, pa, cf if nom == 'molde' else ca, F, bu, v, rafaga=RAFAGA.get(n, 0.0) if nom == 'molde' else 0.0)[0]; nuevo = True
                if n == 'rodar':                                                                          # en la voltereta la falda se le iría a la espalda: el final se suelta al revés, desde parada, y las dos mitades se funden de cabeza
                    w = sm(.42, .70, np.linspace(0, 1, len(O)))[:, None, None]; O = O * (1 - w) + corre(b, pa, cf if nom == 'molde' else ca, F[::-1], bu, 0)[0][::-1] * w
                Z_[f'{n}|{nom}'] = O.astype(np.float32)
        if f'{n}|molde' not in Z_: sale.append((c, z)); continue
        X = Z_[f'{n}|molde'].astype(float)
        for g, r, Y in (('falda_', RF, X), ('manto_', RM, Z_[f'{n}|capa'].astype(float)), *((f'manga_{l}'[:-1], {l: RS[l]}, Z_[f'{n}|manga_{l}'].astype(float)) for l in 'lr')):
            for l, w in r.items(): padre, hs, ts, cola = J[g + l]; N = alisa(cierra(nudos(None, Y, w), bu), bu); cadena(b, q, F, padre, hs, N, ts, cola)
        z = z.copy(); z['q'] = np.round(C.cu.qseguido(q) * 32767); sale.append((c, z)); print(f'  tela de {n}: {time.time() - t0:.0f} s', flush=True)
    b.clips = sale; Yc = {}
    for c, z in b.clips:
        for nom in PA:
            if f"{c['n']}|{nom}" in Z_: Yc[f"{c['n']}|{nom}"] = alisa(cierra(Z_[f"{c['n']}|{nom}"].astype(float), bool(c.get('bucle'))), bool(c.get('bucle')), .6)
    b.ropa = ajusta(b, PA, Yc, p, cf, ca)                                                                 # pesos, giros, pesos, giros: cada vuelta se acerca más a lo simulado
    for r in range(2): afina_giros(b, PA, Yc, J); b.ropa = ajusta(b, PA, Yc, p, cf, ca); print(f'  vuelta {r + 1}: {time.time() - t0:.0f} s', flush=True)
    me = hundido(PA['molde'], R['abrigo'][0]); print(f'  el abrigo va por dentro del molde: {me.mean() * 100:.1f} cm de media, {me.max() * 100:.1f} el más hondo', flush=True)
    for r in range(VUELTAS): Y2, G2, peor = despega(b, PA, Yc, cf, mete=me); print('  la falda se mete en la pierna (cm, el peor 0,5 %):', {k: round(v, 1) for k, v in peor.items() if k in ('caminar', 'correr', 'atacar_1', 'atacar_2', 'atacar_3', 'lanzar', 'entrada')}, flush=True); afina_giros(b, PA, Y2, J, 1, .06, ('molde',), G2)
    if nuevo and ruta: np.savez(ruta, **Z_)
    b.J['cadenas'] = [{**k, 'punta': round(float(np.linalg.norm(J[k['n'].replace('tela_', '')][3])), 4)} if k['n'].replace('tela_', '') in J else k for k in b.J['cadenas']]
    if listo: pickle.dump({**{k: getattr(b, k) for k in K_}, 'cadenas': b.J['cadenas']}, open(listo, 'wb'))
    return PA, J
