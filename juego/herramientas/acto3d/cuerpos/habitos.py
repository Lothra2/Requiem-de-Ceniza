"""El taller de hábitos del acto 1 en 3D (28 dic 2026): la gente de la abadía de Santa Oria y lo que quedó de ella. De acá salen la aparecida, la monja hueca, el cultista, el sin rostro y el sacerdote caído.

A 75 puntos de alto un hábito es casi toda la figura, así que la tela no se finge: en cada clip se suelta de verdad sobre el cuerpo que se mueve (una red con peso que no se estira, choca y siente el aire, o el agua la
que flota) y lo que hizo se guarda en sus cadenas de huesos: cada eslabón apunta a donde quedó su pedazo. En la ficha esas cadenas van con `fija`: el juego las sigue tal cual y solo las suelta cuando el cuerpo cae.

Lo común (`comun_cuerpos.py`) se usa, no se toca. Todo en metros, Y arriba, mira a +Z, su izquierda es +X."""
import os, sys, math, json, struct, time
os.environ.setdefault('TMP3D', '/tmp/claude-0/-home-user/84e57615-231a-5153-a2c5-888b23959ce6/scratchpad/acto3d/habitos')
import numpy as np
from numba import njit
import comun_cuerpos as C
from comun_cuerpos import cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, sm, mez, rn, Masa, ondas, campo_de
from clips_ual import onda, G as GRADO
c3 = lambda *a: np.array(a, float); X_, Y_, Z_ = cu.X_, cu.Y_, cu.Z_; VUELTA = 2 * math.pi

# ---------------------------------------------------------------- la red: hilos que no se estiran, el cuerpo que empuja y el aire que frena
def hilos(nu, nv, cer, X, gajo=None, corte=.35, doblez=.10, afloja=.12):
    """Los hilos de una red nu x nv: a lo largo, a lo ancho, en diagonal y los que aguantan el doblez. Lo que miden al nacer es su largo. `gajo` (nu x nv): a qué tira pertenece cada punto (-1: todavía no se separan); entre tiras distintas no hay hilo."""
    k = np.arange(nu * nv).reshape(nu, nv); E, a, b = [], [], []
    def pon(p, q, t, c): E.append(np.stack([p.ravel(), q.ravel()], 1)); a.append(np.full(p.size, t)); b.append(np.full(p.size, c))
    u = lambda d: (k, np.roll(k, -d, 0)) if cer else (k[:-d], k[d:]); p, q = u(1); pon(p, q, 1, afloja); pon(k[:, :-1], k[:, 1:], 1, afloja * 2); pon(p[:, :-1], q[:, 1:], corte, corte * .3); pon(p[:, 1:], q[:, :-1], corte, corte * .3); p, q = u(2); pon(p, q, doblez * .5, doblez); pon(k[:, :-2], k[:, 2:], doblez * .5, doblez * 1.5)
    if nu > 5: p, q = u(4); pon(p, q, 0, doblez * .6)
    E, a, b = np.concatenate(E).astype(np.int64), np.concatenate(a), np.concatenate(b)
    if gajo is not None: g = np.asarray(gajo).ravel(); i, j = E.T; m = (g[i] == g[j]) | (i // nv == j // nv) | (np.minimum(g[i], g[j]) < 0); E, a, b = E[m], a[m], b[m]
    R = np.random.default_rng(1).permutation(len(E)); L = np.linalg.norm(X[E[:, 0]] - X[E[:, 1]], axis=1); return E[R], L[R], a[R], b[R]
@njit(fastmath=True, cache=True)
def _tensa(X, w, E, L, kt, kc, veces):
    for _ in range(veces):
        for e in range(E.shape[0]):
            i, j = E[e, 0], E[e, 1]; s = w[i] + w[j]
            if s <= 0: continue
            a, b, c = X[j, 0] - X[i, 0], X[j, 1] - X[i, 1], X[j, 2] - X[i, 2]; l = math.sqrt(a * a + b * b + c * c) + 1e-12; q = (l - L[e]) / l; q *= kt[e] if q > 0 else kc[e]; q /= s
            X[i, 0] += a * q * w[i]; X[i, 1] += b * q * w[i]; X[i, 2] += c * q * w[i]; X[j, 0] -= a * q * w[j]; X[j, 1] -= b * q * w[j]; X[j, 2] -= c * q * w[j]
@njit(fastmath=True, cache=True)
def _choca(X, P, w, A, B, ra, rb, VA, off, roce, empuje):
    """Saca cada punto de los huesos gordos (de A a B, radio ra a rb). `VA`: lo que se movió cada uno en el paso, para que la tela lo acompañe al rozar."""
    for i in range(X.shape[0]):
        if w[i] <= 0: continue
        for k in range(A.shape[0]):
            dx, dy, dz = B[k, 0] - A[k, 0], B[k, 1] - A[k, 1], B[k, 2] - A[k, 2]; px, py, pz = X[i, 0] - A[k, 0], X[i, 1] - A[k, 1], X[i, 2] - A[k, 2]; l = dx * dx + dy * dy + dz * dz + 1e-12; t = min(1.0, max(0.0, (px * dx + py * dy + pz * dz) / l)); px -= dx * t; py -= dy * t; pz -= dz * t; d = math.sqrt(px * px + py * py + pz * pz) + 1e-9; r = ra[k] + (rb[k] - ra[k]) * t + off[i]
            if d < r:
                q = min(r - d, empuje) / d; X[i, 0] += px * q; X[i, 1] += py * q; X[i, 2] += pz * q
                for c in range(3): X[i, c] -= (X[i, c] - P[i, c] - VA[k, c]) * roce
@njit(fastmath=True, cache=True)
def _normal(X, nu, nv, cer, N):
    for i in range(nu):
        i0 = (i - 1) % nu if cer else max(0, i - 1); i1 = (i + 1) % nu if cer else min(nu - 1, i + 1)
        for j in range(nv):
            j0, j1 = max(0, j - 1), min(nv - 1, j + 1); a, b, c, d = i0 * nv + j, i1 * nv + j, i * nv + j0, i * nv + j1; u0, u1, u2 = X[b, 0] - X[a, 0], X[b, 1] - X[a, 1], X[b, 2] - X[a, 2]; v0, v1, v2 = X[d, 0] - X[c, 0], X[d, 1] - X[c, 1], X[d, 2] - X[c, 2]; x, y, z = u1 * v2 - u2 * v1, u2 * v0 - u0 * v2, u0 * v1 - u1 * v0; l = math.sqrt(x * x + y * y + z * z) + 1e-12; k = i * nv + j; N[k, 0], N[k, 1], N[k, 2] = x / l, y / l, z / l
@njit(fastmath=True, cache=True)
def _cuadro(X, V, w, E, L, kt, kc, D0, D1, A0, A1, B0, B1, ra, rb, F0, F1, forma, Va, g, dn, dt, off, roce, piso, h, pasos, veces, nu, nv, cer, vmax):
    """Un cuadro del clip en `pasos` pasos chicos. El aire frena mucho lo que va de plano (dn) y poco lo que va de canto (dt): así una tira ondea y una falda se infla."""
    n = X.shape[0]; N = np.empty((n, 3)); P = np.empty((n, 3)); en, et = 1 - math.exp(-dn * h), 1 - math.exp(-dt * h); VA = ((A1 - A0) + (B1 - B0)) / 2 / pasos
    for s in range(pasos):
        e = (s + 1) / pasos; _normal(X, nu, nv, cer, N); A = A0 + (A1 - A0) * e; B = B0 + (B1 - B0) * e
        for i in range(n):
            for c in range(3): P[i, c] = X[i, c]
            if w[i] <= 0:
                for c in range(3): X[i, c] = D0[i, c] + (D1[i, c] - D0[i, c]) * e
                continue
            k = 0.0
            for c in range(3): k += (Va[i, c] - V[i, c]) * N[i, c]
            for c in range(3): r = Va[i, c] - V[i, c]; V[i, c] += N[i, c] * k * en + (r - N[i, c] * k) * et + (g[i, c] + (F0[i, c] + (F1[i, c] - F0[i, c]) * e - X[i, c]) * forma[i]) * h; X[i, c] += V[i, c] * h
        _tensa(X, w, E, L, kt, kc, veces); _choca(X, P, w, A, B, ra, rb, VA, off, roce, .030)
        for i in range(n):
            if w[i] > 0 and X[i, 1] < piso: X[i, 1] = piso; X[i, 0] -= (X[i, 0] - P[i, 0]) * .3; X[i, 2] -= (X[i, 2] - P[i, 2]) * .3
        _tensa(X, w, E, L, kt, kc, 2); _choca(X, P, w, A, B, ra, rb, VA, off, 0.0, .030)
        for i in range(n):
            m = 0.0
            for c in range(3): V[i, c] = (X[i, c] - P[i, c]) / h; m += V[i, c] ** 2
            m = math.sqrt(m)
            if m > vmax:
                for c in range(3): V[i, c] *= vmax / m
class Bulto:
    """El cuerpo que empuja la tela: huesos gordos pegados al esqueleto. L: [(hueso, desde, hasta, radio, radio)], con los lugares en la postura de la escultura."""
    def __init__(s, esq, L): T, Q = esq.mundo(); s.h = np.array([esq.i[q[0]] for q in L]); s.ra, s.rb = np.array([q[3] for q in L], float), np.array([q[4] if len(q) > 4 else q[3] for q in L], float); R = qmat(Q[s.h]); s.a, s.b = (np.einsum('kji,kj->ki', R, np.array([q[j] for q in L], float) - T[s.h]) for j in (1, 2))
    def en(s, T, Q): R = qmat(Q[..., s.h, :]); return np.einsum('...kij,kj->...ki', R, s.a) + T[..., s.h, :], np.einsum('...kij,kj->...ki', R, s.b) + T[..., s.h, :]
def lleva(esq, X, I, W, T, Q):
    """Puntos pegados a los huesos, llevados desde la postura de la escultura (cuadros x puntos x 3)."""
    T0, Q0 = esq.mundo(); R = qmat(qmul(Q, np.broadcast_to(qinv(Q0), Q.shape))); t = T - np.einsum('...bij,bj->...bi', R, T0); return np.einsum('vk,...vkij,vj->...vi', W, R[..., I, :, :], X) + np.einsum('vk,...vki->...vi', W, t[..., I, :])

class Pano:
    """Un paño: su red (nu x nv x 3) en la postura de la escultura, lo que va cosido al cuerpo y las cadenas que lo llevan.
    `cose`: 1 donde va cosido. `hueso`: a cuál (o (I, W) por punto). `eje`: el hueso con el que gira su forma; `yaw`: solo hacia dónde mira. `cad`: [(nombre, padre, u de su centro (0 a 1) o el número de su tira, [v de cada nudo])].
    `nace`: entre qué v y qué v pasa de lo cosido a las cadenas. Lo demás es cómo se porta: peso (cuánta gravedad siente), forma (cuánto vuelve a su caída), dn y dt (el aire de plano y de canto)."""
    def __init__(s, nombre, G, cad, hueso='pelvis', cose=None, cer=False, gajo=None, eje='pelvis', yaw=True, nace=(.02, .16), peso=1.0, forma=0.0, dn=2.4, dt=.35, off=.010, roce=.25, veces=9, vmax=9.0, **hilo):
        s.nombre, s.G, s.cad, s.cer, s.gajo, s.eje, s.yaw, s.nace = nombre, np.asarray(G, float), cad, cer, gajo, eje, yaw, nace; s.n = s.G.shape[:2]; nu, nv = s.n; s.X0 = s.G.reshape(-1, 3).copy(); s.u, s.v = np.repeat(np.arange(nu) / (nu if cer else nu - 1), nv), np.tile(np.linspace(0, 1, nv), nu); s.cose = np.asarray(cose, float).ravel() if cose is not None else np.where(s.v < 1.5 / (nv - 1), 1.0, 0); s.w = np.where(s.cose > 0, 0.0, 1.0); s.hilo = hilos(nu, nv, cer, s.X0, gajo, **hilo); s.T = C.caras(nu, nv, cer)[1]; s.hueso = hueso
        s.peso, s.forma, s.dn, s.dt, s.off, s.roce, s.veces, s.vmax = (np.broadcast_to(np.asarray(q, float), (nu * nv,)).copy() if j in (0, 1, 4) else q for j, q in enumerate((peso, forma, dn, dt, off, roce, veces, vmax)))
        if gajo is not None: g = np.asarray(gajo); s.cols = {int(k): np.nonzero((g == k).any(1))[0] for k in np.unique(g) if k >= 0}
    # -------------------------------------------------------- las cadenas
    def _ancla(s, c):
        """Las columnas del centro de una cadena (con cuánto pesa cada una) y las dos de los costados, que dicen hacia dónde va de ancho."""
        nu = s.n[0]
        if s.gajo is not None: k = s.cols[c[2]]; m = (k[0] + k[-1]) / 2; w = np.exp(-((k - m) / max(1.0, len(k) * .22)) ** 2); return k, w / w.sum(), k[max(0, len(k) // 6)], k[-1 - max(0, len(k) // 6)]
        x = c[2] * (nu if s.cer else nu - 1); L = np.arange(int(round(x)) - 2, int(round(x)) + 3); d = max(2, nu // (3 * len(s.cad))); a, b = int(round(x)) - d, int(round(x)) + d
        if s.cer: L, a, b = L % nu, a % nu, b % nu; w = np.array([.08, .24, .36, .24, .08])
        else: L = np.clip(L, 0, nu - 1); w = np.array([.08, .24, .36, .24, .08]); a, b = max(0, a), min(nu - 1, b)
        return L, w, a, b
    def nudos(s, Y, c):
        """Por dónde pasa una cadena en un paño (..., nu*nv, 3): cada nudo y, por eslabón, hacia dónde va su ancho."""
        nu, nv = s.n; Y = Y.reshape(*Y.shape[:-2], nu, nv, 3); L, w, a, b = s._ancla(c); vj = np.asarray(c[3]) * (nv - 1); j = np.minimum(np.floor(vj).astype(int), nv - 2); e = (vj - j)[:, None]; M = np.einsum('k,...kji->...ji', w, Y[..., L, :, :]); J = M[..., j, :] * (1 - e) + M[..., j + 1, :] * e; m = np.round((vj[:-1] + vj[1:]) / 2).astype(int); return J, Y[..., b, :, :][..., m, :] - Y[..., a, :, :][..., m, :]
    def huesos(s, esq):
        for c in s.cad: esq.cadena(c[0], c[1], s.nudos(s.X0, c)[0])
    def pesos(s, u, v, esq, gajo=None):
        """Cuánto sigue a cada hueso un punto cualquiera del paño (puntos x huesos)."""
        u, v = np.asarray(u, float), np.asarray(v, float); n = len(u); M = np.zeros((n, len(esq.n))); o = np.arange(n); K = []; m = len(s.cad); us = np.array([c[2] if s.gajo is None else (s.cols[c[2]][0] + s.cols[c[2]][-1]) / 2 / (s.n[0] if s.cer else s.n[0] - 1) for c in s.cad]); r = np.argsort(us); us = us[r]
        if s.cer: x = (u - us[0]) % 1.0; q = np.concatenate([us - us[0], [1.0]]); i = np.clip(np.searchsorted(q, x, 'right') - 1, 0, m - 1); fu = (x - q[i]) / (q[i + 1] - q[i]); K = [(r[i], 1 - fu), (r[(i + 1) % m], fu)]
        elif m == 1: K = [(np.zeros(n, int), np.ones(n))]
        else: i = np.clip(np.searchsorted(us, u, 'right') - 1, 0, m - 2); fu = np.clip((u - us[i]) / (us[i + 1] - us[i]), 0, 1); K = [(r[i], 1 - fu), (r[i + 1], fu)]
        if s.gajo is not None: v0 = np.argmax((np.asarray(s.gajo) >= 0).any(0)) / (s.n[1] - 1); z = sm(v0 - .02, v0 + .10, v); g = np.asarray(gajo, int); de = {c[2]: i for i, c in enumerate(s.cad)}; K = [(i, w * (1 - z)) for i, w in K] + [(np.array([de.get(int(x), 0) for x in g]), z)]                                                              # (juntas arriba, comparten la cadena de al lado; ya sueltas, cada una la suya)
        for i, w in K:
            for j, c in enumerate(s.cad):
                k = i == j
                if not k.any(): continue
                vj = np.asarray(c[3]); m = len(vj) - 1; q = np.interp(v[k], (vj[:-1] + vj[1:]) / 2, np.arange(m)); a = np.minimum(np.floor(q).astype(int), max(0, m - 2)); fr = np.clip(q - a, 0, 1); ID = np.array([esq.i[f'{c[0]}_{z + 1}'] for z in range(m)]); M[o[k], ID[a]] += w[k] * (1 - fr)
                if m > 1: M[o[k], ID[a + 1]] += w[k] * fr
        z = sm(*s.nace, v)[:, None]; return M * z + s.base(u, v, esq) * (1 - z)
    def base(s, u, v, esq):
        """A qué va cosido (puntos x huesos)."""
        n = len(u); M = np.zeros((n, len(esq.n)))
        if isinstance(s.hueso, str): M[:, esq.i[s.hueso]] = 1; return M
        if callable(s.hueso): return s.hueso(u, v, esq)
        from scipy.interpolate import RegularGridInterpolator as RI
        nu, nv = s.n; W = np.zeros((nu * nv, len(esq.n))); I, w = s.hueso; [np.add.at(W, (np.arange(nu * nv), I[:, a]), w[:, a]) for a in range(4)]; W = W.reshape(nu, nv, -1); x = np.arange(nu) / (nu if s.cer else nu - 1)
        if s.cer: W = np.concatenate([W, W[:1]]); x = np.append(x, 1.0)
        return RI((x, np.linspace(0, 1, nv)), W, bounds_error=False, fill_value=None)(np.stack([np.clip(u, 0, 1), np.clip(v, 0, 1)], 1))
    def sigue(s, m, Y):
        """Pone los giros de sus cadenas en un movimiento para que cada eslabón vaya por donde fue la tela. Da cuánto se aparta (metros)."""
        e = m.e; T, Q = m.mundo(); T0, Q0 = e.mundo(); marco = lambda y, x: (lambda y, z: np.stack([np.cross(y, z), y, z], -1))(u_(y), u_(np.cross(x, u_(y)))); q = m.q
        for c in s.cad:
            J, L = s.nudos(Y, c); J0, L0 = s.nudos(s.X0, c); H = [e.i[f'{c[0]}_{k + 1}'] for k in range(len(c[3]) - 1)]; p = e.p[H[0]]; P = T[:, p] + qrot(Q[:, p], e.t[H[0]]); Qp = Q[:, p]
            for k, h in enumerate(H):
                l = np.linalg.norm(J0[k + 1] - J0[k]); d = J[:, k + 1] - P; R = marco(d, L[:, k]) @ marco(J0[k + 1] - J0[k], L0[k]).T; Qg = qmul(cu.qdem(R), Q0[h]); q[:, h] = qmul(qinv(Qp), Qg); P = P + u_(d) * l; Qp = Qg
        m.q = cu.qnor(q); W = s.pesos(s.u, s.v, e, None if s.gajo is None else np.maximum(np.asarray(s.gajo).max(1), 0).repeat(s.n[1])); I, w = C.mejores(W, np.arange(len(e.n))); T, Q = m.mundo(); k = np.linspace(0, m.n - 1, min(m.n, 12)).astype(int); Z = lleva(e, s.X0, I, w, T[k], Q[k]); return float(np.sqrt(((Z - Y[k]) ** 2).sum(-1)[:, s.w > 0].mean()))
def rumbo_de(R):
    """Hacia dónde mira (solo sobre la vertical) lo que giró R (cuadros x 3 x 3)."""
    d = R[..., :, 2]; return np.arctan2(d[..., 0], d[..., 2])
def olas(p, dur, bucle, ancho=.30, costado=.20, hz=.5, largo=.9, dado=0, crece=1.0):
    """La corriente en que flota una tela: ondas que bajan por ella, cada tira con la suya. Devuelve una función del tiempo (metros por segundo por punto). En un bucle da vueltas justas."""
    q = np.random.default_rng(dado + 17); g = np.zeros(len(p.v), int) if p.gajo is None else np.maximum(np.asarray(p.gajo).max(1), 0).repeat(p.n[1]); ng = g.max() + 1; fa = q.random((ng, 4)); fr = lambda x: max(1, round(x * dur)) / dur if bucle else x; h1, h2, h3 = fr(hz), fr(hz * .62), fr(hz * 1.9); N = np.empty_like(p.X0); _normal(p.X0, *p.n, p.cer, N); X = p.X0.reshape(*p.n, 3); U = u_((np.roll(X, -1, 0) - np.roll(X, 1, 0)) if p.cer else np.gradient(X, axis=0)).reshape(-1, 3); a = np.clip(p.v, 0, 1) ** crece; k = 1 + .35 * (q.random((ng, 2)) - .5)
    fase = fa[g] + (0 if p.gajo is not None else (p.u * .8)[:, None])
    return lambda t: N * (ancho * a * (np.sin(VUELTA * (h1 * t - largo * p.v + fase[:, 0])) * k[g, 0] + .35 * np.sin(VUELTA * (h3 * t - 1.7 * largo * p.v + fase[:, 2]))))[:, None] + U * (costado * a * np.sin(VUELTA * (h2 * t - .7 * largo * p.v + fase[:, 1])) * k[g, 1])[:, None]
def mece(p, m, bulto, bucle=False, vel=(0, 0, 0), aire=(0, 0, 0), agua=None, previa=.7, quieta=.35, vueltas=3, piso=.012, gravedad=9.8, soplo=None, arrastra=0.0, remolino=None, sub=170, **k):
    """Mueve un paño con un movimiento. `vel`: lo que avanza el cuerpo (m/s): es el viento que le da de frente. `agua`: la corriente (ver `olas`). `soplo`: t -> (puntos x 3), un golpe de aire aparte. `arrastra`: cuánto de lo que se mueve el cuerpo se lleva también el agua de alrededor. `remolino`: (t, puntos, centro) -> velocidad, un aire que depende de dónde está cada punto. Da la red en cada cuadro."""
    e = m.e; T, Q = m.mundo(); T0, Q0 = e.mundo(); n = m.n; per = n - 1 if bucle else n; dtc = 1 / m.fps; pasos = max(3, int(math.ceil(dtc * sub))); h = dtc / pasos; Tl, Ql, tl = [], [], []; a = int(previa * m.fps); b = int(quieta * m.fps)
    for i in range(a): w = sm(0, 1, (i + 1) / a); Tl.append(T0 + (T[0] - T0) * w); Ql.append(cu.qslerp(Q0, Q[0], np.full(len(Q0), w))); tl.append((i - a - b) * dtc)
    for i in range(b): Tl.append(T[0]); Ql.append(Q[0]); tl.append((i - b) * dtc)
    ini = len(Tl) + (per * (vueltas - 1) if bucle else 0); orden = [i % per for i in range(per * vueltas + 1)] if bucle else list(range(n)); Tl += [T[i] for i in orden]; Ql += [Q[i] for i in orden]; tl += [i * dtc for i in range(len(orden))]; Tl, Ql = np.array(Tl), np.array(Ql)
    A, B = bulto.en(Tl, Ql)
    if isinstance(p.hueso, tuple): I, W = p.hueso
    else: I, W = C.mejores(p.base(p.u, p.v, e), np.arange(len(e.n)))
    D = lleva(e, p.X0, I, W, Tl, Ql); ej = e.i[p.eje]; R = qmat(qmul(Ql[:, ej], np.broadcast_to(qinv(Q0[ej]), Ql[:, ej].shape)))
    if p.yaw: an = np.unwrap(rumbo_de(R)); c_, s_ = np.cos(an), np.sin(an); R = np.zeros((len(an), 3, 3)); R[:, 0, 0], R[:, 0, 2], R[:, 1, 1], R[:, 2, 0], R[:, 2, 2] = c_, s_, 1, -s_, c_
    F = np.einsum('fij,vj->fvi', R, p.X0 - T0[ej]) + Tl[:, ej][:, None]; ag = p.agua if agua is None and hasattr(p, 'agua') else agua; X = p.X0.copy(); V = np.zeros_like(X); g = np.zeros_like(X); g[:, 1] = -gravedad * p.peso * k.get('peso', 1.0); va = np.gradient(Tl[:, ej], axis=0) / dtc * arrastra; base = np.asarray(aire, float) - np.asarray(vel, float); O = []; dn, dt = k.get('dn', p.dn), k.get('dt', p.dt); forma = p.forma * k.get('forma', 1.0)
    for i in range(len(Tl)):
        Va = np.broadcast_to(base * (1.0 if i >= a else i / max(a, 1)), X.shape).copy()
        Va += va[i]
        if ag is not None: Va += np.einsum('ij,vj->vi', R[i], ag(tl[i]))
        if soplo is not None: Va += soplo(tl[i])
        if remolino is not None: Va += remolino(tl[i], X, Tl[i, ej])
        j = max(0, i - 1); _cuadro(X, V, p.w, *p.hilo, D[j], D[i], A[j], A[i], B[j], B[i], bulto.ra, bulto.rb, F[j], F[i], forma, Va, g, dn, dt, p.off, p.roce, piso, h, pasos, p.veces, *p.n, p.cer, p.vmax); O.append(X.copy())
    Y = np.array(O[ini:ini + n])
    if bucle: d = Y[-1] - Y[0]; z = sm(n - 1 - max(4, n // 5), n - 1, np.arange(n)); Y = Y - d[None] * z[:, None, None]; Y[-1] = Y[0]
    return Y
def asienta(p, bulto, seg=1.2, fps=30.0, esq=None, **k):
    """Suelta un paño sobre el cuerpo quieto y deja esa caída como su forma de reposo."""
    m = cu.quieto_en(esq, int(seg * fps), fps); Y = mece(p, m, bulto, previa=.05, quieta=0, **k); G = Y[-1].reshape(*p.n, 3); return G

# ---------------------------------------------------------------- del paño a la malla: más puntos, el borde roto
def fina(p, k=3, tubo=None):
    """La red con k veces más puntos: puntos (a x b x 3), u, v, y con tiras el número de cada una y el lugar a lo ancho (-1 a 1)."""
    nu, nv = p.n; G = p.G
    if p.cer: P = np.concatenate([G[-3:], G, G[:4]]); F = C.afina(P, k)[3 * k:(nu + 3) * k + 1]; u = np.linspace(0, 1, nu * k + 1)
    else: F = C.afina(G, k); u = np.linspace(0, 1, (nu - 1) * k + 1)
    v = np.linspace(0, 1, (nv - 1) * k + 1); a, b = F.shape[:2]; U, W = np.repeat(u, b).reshape(a, b), np.tile(v, (a, 1))
    if p.gajo is None: return F, U, W, None, None
    g = np.full((a, b), -1); x = np.zeros((a, b)); F = F.copy(); sep = np.asarray(p.gajo); v0 = np.argmax((sep >= 0).any(0)) / (nv - 1); z = sm(v0, v0 + .10, v)[None, :, None]
    for q, c in p.cols.items():
        i0, i1 = c[0] * k, c[-1] * k; S = C.afina(G[c[0]:c[-1] + 1], k); F[i0:i1 + 1] = F[i0:i1 + 1] * (1 - z) + S * z; h = k // 2; r = slice(max(0, i0 - h), min(a, i1 + h + 1)); g[r] = q; x[r] = ((np.arange(a)[r] - (i0 + i1) / 2) / ((i1 - i0) / 2 + 1e-9))[:, None]
    if p.cer: g[-1], x[-1] = g[0], x[0]
    return F, U, W, g, x
def corta(F, g, *atr):
    """La malla de una grilla fina con el borde donde g cruza el cero. Da V, T y lo que se le pase."""
    a, b = F.shape[:2]; T = C.caras(a, b)[1]; return C.recorta(F.reshape(-1, 3), T, np.asarray(g).ravel(), *[np.asarray(q).reshape(a * b, -1) for q in atr])
def afuera(V, T, campo, d=.012):
    """Las normales hacia afuera del cuerpo (y los triángulos al derecho)."""
    N = C.normales_de(V, T); q = campo(V + N * d)[0] - campo(V - N * d)[0]
    return (-N, T[:, ::-1]) if np.median(q) < 0 else (N, T)

def en_pano(p, u, v, X=None):
    """El lugar (u, v) de un paño (o de otra grilla suya, X)."""
    from scipy.ndimage import map_coordinates as mc
    nu, nv = p.n; G = (p.G if X is None else np.asarray(X).reshape(nu, nv, -1)); G = np.concatenate([G, G[:1]]) if p.cer else G; q = [np.asarray(u, float) * (nu if p.cer else nu - 1), np.asarray(v, float) * (nv - 1)]
    if p.cer: q[0] = q[0] % nu
    return np.stack([mc(G[:, :, k], q, order=1, mode='nearest') for k in range(G.shape[2])], -1)
def cinta_en(p, u, v, ancho, alza=.006, campo=None, comba=0.0):
    """Una cinta (una soga chata, un alga, una hebra de red) que vive en un paño por el camino (u, v). Da V, N, T y el (u, v) de cada punto, para pedirle los pesos al paño."""
    n = len(u); P = en_pano(p, u, v); N = np.empty_like(p.X0); _normal(p.X0, *p.n, p.cer, N)
    if campo is not None: N = N * np.sign(np.median(campo(p.X0 + N * .012)[0] - campo(p.X0 - N * .012)[0]))
    N = u_(en_pano(p, u, v, N)); P = P + N * alza; t = u_(np.gradient(P, axis=0)); L = u_(np.cross(t, N)); a = np.broadcast_to(np.asarray(ancho, float), (n,))[:, None]; V = np.stack([P - L * a / 2, P + N * comba * a, P + L * a / 2], 1).reshape(-1, 3) if comba else np.stack([P - L * a / 2, P + L * a / 2], 1).reshape(-1, 3); m = 3 if comba else 2; T = C.caras(n, m)[1]; Nn = np.repeat(N, m, 0); Nn = Nn + (np.tile(np.array([-1, 0, 1.0]), n)[:, None] * np.repeat(L, 3, 0) * .8 if comba else 0); q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    return V, u_(Nn), T if (q * Nn[T[:, 0]]).sum() > 0 else T[:, ::-1], np.stack([np.repeat(u, m), np.repeat(v, m)], 1)

# ---------------------------------------------------------------- el guardarropa: la cabeza se piensa en medidas de persona (Y arriba, mira a +Z, el origen entre los ojos y las orejas) y se agranda con KC
def marco(c, KC, sube=0.0): o = c.w('Head', (0, 1.700 + sube, .012)); R = c.giro_w('Head'); return (lambda p, s=1: o + (np.array(p, float) * np.array([s, 1, 1]) * KC * c.e) @ R.T), R
def herr(c, KC):
    """Con qué se hace una cabeza: el marco, su giro, la talla, huevos y tubos."""
    h, R = marco(c, KC); e = KC * c.e; return h, R, e, (lambda p, r, s=1, G=None, **q: c.huevo(h(p, s), np.array(r) * e, R if G is None else R @ G, **q)), (lambda P, r, s=1, **q: c.tubo([h(p, s) for p in P], np.array(r) * e, **q))
def local(V, c, KC): h, R = marco(c, KC); return (V - h((0, 0, 0))) @ R / (KC * c.e)
def toca_base(c, KC, g=0.0, cae=1.0):
    """El bulto de la toca: el cráneo, los cachetes, lo que baja del mentón y la pechera."""
    h, R, e, H, T = herr(c, KC); w = c.w; H((0, .024, -.014), (.0790 + g, .0960 + g, .0980 + g), k=.02); H((0, -.040, -.002), (.0750 + g, .0920, .0830 + g), k=.035); T(((0, -.090, .004), (0, -.165, .012)), (.0730 + g, .0740 + g), k=.030)
    c.cap(h((0, -.150, .000)), w('spine_03', (0, 1.476, .014)), .076 * e, .100 * c.e, k=.05); c.huevo(w('spine_03', (0, 1.440, .030)), np.array([.166 * cae, .060, .112]) * c.e, c.giro_w('spine_03'), k=.05); c.huevo(w('spine_03', (0, 1.385, .072)), np.array([.112 * cae, .072, .046]) * c.e, c.giro_w('spine_03'), k=.04); return h
def toca(c, KC, paso=.0032, a=.0465, b=.0920, y0=-.040, dado=0, rollo=.0062, hasta=None, **k):
    """La toca entera: el bulto con el óvalo de la cara cortado, su ruedo enrollado y la banda de la frente. Da V, N, T, los puntos en medidas de la cabeza y qué es cada uno (0 tela, 1 ruedo, 2 banda)."""
    m = C.Carne(c.esq, c.base, c.e); h = toca_base(m, KC, **k); campo = campo_de(m); V, N, T, _ = m.malla(paso); p = local(V, c, KC); an = np.arctan2(p[:, 0], p[:, 2] + .02); y = p[:, 1]; R = marco(c, KC)[1]; e = KC * c.e
    r = np.hypot(p[:, 0] * .95, y - y0 + .03 * sm(.03, -.03, p[:, 2])); u = 1 - 2 * np.abs(np.sin(r * 74 + 1.5 * rn(p, 9, 800 + dado, 2))) ** .75; v = 1 - 2 * np.abs(np.sin(an * 6.5 + 1.2 * rn(p, 10, 801 + dado, 2))) ** .7; el = np.hypot(p[:, 0] / a, (y - y0) / b); lado = 1 - 2 * np.abs(np.sin(np.arctan2(p[:, 0], y - y0) * 9 + 1.3 * rn(p, 14, 803 + dado, 2))) ** .7
    V = V + N * (.0056 * u * sm(-.100, -.155, y) * sm(-.02, .04, p[:, 2]) + .0036 * v * sm(-.20, -.26, y) + .0016 * lado * sm(2.2, 1.2, el) * sm(-.13, -.09, y) + .0018 * rn(p, (13, 9, 13), 802 + dado, 3))[:, None]
    g = np.where(p[:, 2] > 0, (el - 1) * .05, 1.0)
    if hasta is not None: g = np.minimum(g, hasta(V, p))
    V, T, N, p = C.recorta(V, T, g, N, p); N = C.normales_de(V, T); d = campo(V + N * .01)[0] - campo(V - N * .01)[0]
    if np.median(d) < 0: N, T = -N, T[:, ::-1]
    t = np.linspace(0, VUELTA, 41)[:-1]; P = C.pega(np.array([h((a * math.sin(x), y0 + b * math.cos(x), .075 - .030 * abs(math.sin(x)))) for x in t]), campo, .0015 * e, 20); Vr, Nr, Tr, _ = C.tubo_malla(P, rollo * e, 6, abierto=False); q = np.linspace(-1.75, 1.75, 23); Q = C.pega(np.array([h((.075 * math.sin(x), .062 - .012 * (1 - math.cos(x)), -.010 + .088 * math.cos(x))) for x in q]), campo, .0040 * e, 20); G, Tb = C.banda(Q, campo, .034 * e, .0042 * e, 5, 46); Vb = G.reshape(-1, 3); Nb, Tb = afuera(Vb, Tb, campo, .008)
    V, N, T = C.junta([(V, u_(N), T), (Vr, Nr, Tr), (Vb, Nb, Tb)]); return V, N, T, local(V, c, KC), np.repeat([0, 1, 2], [len(V) - len(Vr) - len(Vb), len(Vr), len(Vb)])

def talle(c, r=1.0, pecho=1.0, cintura=1.0, hombro=1.0, cuello=True, brazo=.80):
    """El hábito de la cintura para arriba (a lo que se le cosen la falda, las mangas y la capucha)."""
    w, e, m = c.w, c.e, c.m; n = np.array; F = lambda b: (c.giro_w(b) @ n([0, 0, 1.0]), 1.34)
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .945, .148 * cintura), ('spine_01', 1.065, .128 * cintura), -.014), (('spine_01', 1.065, .128 * cintura), ('spine_03', 1.320, .150 * pecho), -.012), (('spine_03', 1.320, .150 * pecho), ('spine_03', 1.440, .130 * pecho), -.022)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e * r, r1 * e * r, k=.040, chata=F(b0))
    for s in (1, -1):
        c.huevo(w('clavicle', (.128, 1.450, -.030), s), n([.066, .050, .060]) * e * r * hombro, c.giro_w('clavicle', s), k=.040); c.huevo(m('upperarm', (.002, .06, 0), s), n([.060, .078, .060]) * e * r * hombro, c.giro_m('upperarm', s), k=.03)
        if brazo: c.cap(m('upperarm', (0, .06, 0), s), m('upperarm', (0, brazo, 0), s), .0560 * e * r * hombro, .0540 * e * r, k=.03)
    if cuello: c.cap(w('spine_03', (0, 1.470, -.016)), w('neck_01', (0, 1.535, -.012)), .066 * e, .056 * e, k=.03); c.cap(w('neck_01', (0, 1.520, -.012)), w('neck_01', (0, 1.590, -.004)), .043 * e, .050 * e, k=.004, op=QUITA, tag=9)
def tramos_talle(c): S = lambda x, y, z: c.w('spine_03', (x, y, z)); return [(c.w('pelvis', (0, .98, -.01)), S(0, 1.44, -.02), .175, .0085, .050, .8)] + [(S(.10 * s, 1.44, .03), c.w('spine_01', (-.05 * s, 1.10, .09)), .10, .0060, .045, .5) for s in (1, -1)] + [(c.m('upperarm', (0, .02, 0), s), c.m('upperarm', (0, .9, 0), s), .075, .0070, .036, .9) for s in (1, -1)]
def falda_pano(c, campo, nombre='tela', y=1.045, piso=.020, vuelo=.17, cola=0.0, largo=0.0, n=44, nv=22, cad=8, nudos=(.06, .36, .68, 1.0), tablas=11, hondo=.013, hueso=None, **k):
    """La falda de un hábito: cerrada, de la cintura al piso. `vuelo`: cuánto se abre; `cola`: cuánto se queda atrás; `largo`: tela de más, que se amontona en el piso."""
    P0, d, t = C.cerco(c, campo, 'spine_01', y, n, off=.012); v = np.linspace(0, 1, nv)[None]; se, co = np.sin(t)[:, None], np.cos(t)[:, None]; at = sm(.3, -1, co); r = vuelo * v ** .92 + hondo * np.cos(tablas * t[:, None] + .7 * np.sin(3 * v) + .5 * np.sin(2 * t[:, None])) * sm(0, .30, v) * (.6 + .8 * v); L = (P0[:, 1:2] - piso) * (1 + largo); yy = np.maximum(P0[:, 1:2] - L * v, piso + .004 * np.sin(5 * t[:, None])); mas = np.maximum(piso - (P0[:, 1:2] - L * v), 0); G = np.stack([P0[:, :1] + se * (r + mas), yy, P0[:, 2:] + co * (r + mas) - cola * at * v ** 1.6], -1)
    def hu(u, vv, esq): M = np.zeros((len(u), len(esq.n))); M[:, esq.i['pelvis']] = M[:, esq.i['spine_01']] = .5; return M
    return Pano(nombre, G, [(f'{nombre}_{"abcdefghij"[i]}', 'pelvis', (i + .5) / cad, nudos) for i in range(cad)], hueso=hueso or hu, cer=True, **{**dict(nace=(.03, .22), peso=1.0, forma=1.0, dn=1.6, dt=.3, off=.012, roce=.35, veces=10, vmax=6.0), **k})
def manga_ancha(c, s, desde=.52, hasta=.80, boca=.105, cae=.24, radio=.060, nu=26, nv=20, nudos=(.42, .72, 1.0), lado=.0, **k):
    """Una manga ancha con el pico colgando: abraza el brazo desde `desde` y se abre hasta `boca` (metros) en `hasta` del antebrazo."""
    l = 'l' if s > 0 else 'r'; T, i = c.T, c.esq.i; S, E, W = (T[i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand')); u = np.arange(nu) / nu * VUELTA; q = lambda a: E + (W - E) * a; pa = [(S + (E - S) * desde, radio, 0), (S + (E - S) * .80, radio * 1.06, 0), (E, radio * 1.12, .06), (q(hasta * .36), radio + (boca - radio) * .35, .22), (q(hasta * .72), radio + (boca - radio) * .72, .60), (q(hasta), boca, 1.0)]
    L = np.concatenate([[0], np.cumsum([np.linalg.norm(b[0] - a[0]) for a, b in zip(pa, pa[1:])])]); L /= L[-1]; v = np.linspace(0, 1, nv); P = np.stack([np.interp(v, L, [z[0][j] for z in pa]) for j in range(3)], 1); r = np.interp(v, L, [z[1] for z in pa]) * c.e; ca = np.interp(v, L, [z[2] for z in pa]) * cae; t = u_(np.gradient(P, axis=0)); ab = np.array([lado * s, -1.0, -.12]); ab = u_(ab - t * (t @ ab)[:, None]); la = np.cross(t, ab)
    co, se = np.cos(u)[:, None], np.sin(u)[:, None]; G = P[None] + ab[None] * (co * r[None])[..., None] + la[None] * (se * r[None] * .92)[..., None] + (np.array([0, -1.0, -.12]) * (sm(-.10, 1, co) * ca[None])[..., None]) + ab[None] * (.006 * np.cos(np.arange(nu) * VUELTA / 5)[:, None] * sm(.2, .8, v)[None])[..., None]
    def hueso(uu, vv, esq): M = np.zeros((len(uu), len(esq.n))); z = sm(L[1], L[3], vv); M[:, esq.i[f'upperarm_{l}']] = 1 - z; M[:, esq.i[f'lowerarm_{l}']] = z; return M
    return Pano(f'manga_{l}', G, [(f'tela_m{l}', f'lowerarm_{l}', 0.0, nudos)], hueso=hueso, cose=np.broadcast_to(np.where(v < .20, 1.0, 0), (nu, nv)), cer=True, eje=f'lowerarm_{l}', yaw=False, **{**dict(nace=(.35, .80), peso=.8, forma=3.0, dn=2.4, dt=.5, off=.008, veces=8, vmax=6.0), **k})
def caida_velo(c, KC, campo, filas, nombre='velo', cad=4, letras='abcdef', nu=25, nv=20, nudos=None, sube=0.0, **k):
    """Un velo (o el pelo, o un manto) que nace de sien a sien por la coronilla y cae por la espalda. `filas`: después de las tres vueltas de la cabeza, por dónde baja: [(ancho, y, z del medio, z de las puntas)] medido desde el medio de la cabeza."""
    h, R = marco(c, KC); a5 = np.radians([-102, -51, 0, 51, 102]); O = h((0, 0, 0)); F = [[h((.090 * math.sin(a), .018 + (.094 + sube) * math.cos(a), .040 + .026 * math.cos(a))) for a in a5], [h((.099 * math.sin(a), .020 + (.106 + sube) * math.cos(a), -.032)) for a in a5], [h((.106 * math.sin(a), -.030 + .082 * math.cos(a), -.092 - .036 * math.cos(a))) for a in a5]] + [[O + np.array([x * a, y + .02 * (1 - abs(x)), z0 + (z1 - z0) * abs(x) ** 1.6]) for x in (-1, -.55, 0, .55, 1)] for a, y, z0, z1 in filas]
    P, fu, fv = C.lamina(F, nu, nv); G = C.aparta(P.reshape(-1, 3), campo, .012).reshape(nu, nv, 3); v = np.linspace(0, 1, nv)[None]; return Pano(nombre, G, [(f'tela_v{letras[i]}', 'Head', (.05 + .90 * i / (cad - 1)), nudos or (fv[2], (fv[2] + 1) * .5, 1.0)) for i in range(cad)], hueso='Head', cose=np.broadcast_to(np.where(v < fv[1] * 1.15, 1.0, 0), (nu, nv)), eje='Head', nace=(fv[1], fv[2] + .10), **{**dict(peso=1.0, forma=1.0, dn=2.0, dt=.4, off=.012, roce=.3, veces=10, vmax=6.0), **k})
def cuenco(borde, hondo, mira, anillos=5, cierra=.0):
    """Lo oscuro de adentro de una capucha o de una toca: del borde (n x 3) para adentro. Da V, N, T y qué tan hondo está cada punto (0 a 1)."""
    B = np.asarray(borde, float); n = len(B); o = B.mean(0); m = -u_(mira); t = np.linspace(0, 1, anillos + 1)[1:]; V = [B] + [o + (B - o) * math.sqrt(max(0, 1 - x ** 2 * (1 - cierra))) + m * hondo * math.sin(x * math.pi / 2) for x in t]; V = np.concatenate(V); T = C.caras(anillos + 1, n)[1]; i, k = np.meshgrid(np.arange(anillos), np.arange(n), indexing='ij'); k2 = (k + 1) % n; a, b, c_, d = i * n + k, i * n + k2, (i + 1) * n + k2, (i + 1) * n + k; T = np.concatenate([np.stack([a, b, c_], -1).reshape(-1, 3), np.stack([a, c_, d], -1).reshape(-1, 3)]).astype(np.int32); N = C.normales_de(V, T); s = np.sign(((o + u_(mira) * .2 - V) * N).sum()); return V, N * s, T if s > 0 else T[:, ::-1], np.repeat(np.r_[0, t], n)
def capucha(c, KC, punta=(((0, .062, -.062), .078), ((0, .070, -.128), .054), ((0, .020, -.182), .030), ((0, -.050, -.196), .014)), boca=(.0590, .0860, -.012), hombros=1.0, g=0.0, k=.045):
    """La capucha con su gorguera sobre los hombros. `punta`: por dónde sigue lo de atrás (medidas de la cabeza) y lo gruesa que es. `boca`: medio ancho, medio alto y altura del hueco de la cara (None: cerrada)."""
    h, R, e, H, T = herr(c, KC); w = c.w; H((0, .028, -.020), (.0900 + g, .1050 + g, .1080 + g), k=.02); H((0, -.050, -.012), (.0860 + g, .0960, .0960 + g), k=.035); T([p for p, _ in punta], [r for _, r in punta], k=k); T(((0, -.095, -.006), (0, -.170, .004)), (.0840 + g, .0900 + g), k=.035)
    c.cap(h((0, -.150, -.004)), w('spine_03', (0, 1.470, -.004)), .088 * e, .112 * c.e * hombros, k=.05); c.huevo(w('spine_03', (0, 1.432, .012)), np.array([.205 * hombros, .064, .135 * hombros]) * c.e, c.giro_w('spine_03'), k=.05)
    for s in (1, -1): c.huevo(w('clavicle', (.150, 1.455, -.030), s), np.array([.078, .052, .078]) * c.e * hombros, c.giro_w('clavicle', s), k=.04)
    if boca: a, b, y = boca; H((0, y, .108), (a, b, .062), k=.010, op=QUITA, tag=4); H((0, y - .004, .050), (a * .93, b * .93, .060), k=.012, op=QUITA, tag=4)
    return h
def tapas(c, esq, cuello=.052, hombro=.050, codo=.044, muslo=.080, rodilla=.058, h=.017):
    """Lo que se ve donde se le corta algo: las nueve tapas."""
    J = lambda n: c.T[c.esq.i[n]]; E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); a, b = J('neck_01'), J('Head'); L = [(1, a + (b - a) * .5, b - a, cuello, h, 'neck_01')]; e = c.e
    for k, l in ((0, 'l'), (1, 'r')): L += [(2 + 2 * k, J(f'upperarm_{l}') + E(f'upperarm_{l}') * .055, E(f'upperarm_{l}'), hombro, h, f'clavicle_{l}'), (3 + 2 * k, J(f'lowerarm_{l}') + E(f'lowerarm_{l}') * .02, E(f'lowerarm_{l}'), codo, h * .9, f'upperarm_{l}'), (6 + 2 * k, J(f'thigh_{l}') + E(f'thigh_{l}') * .085, E(f'thigh_{l}'), muslo, h * 1.2, 'pelvis'), (7 + 2 * k, J(f'calf_{l}') + E(f'calf_{l}') * .03, E(f'calf_{l}'), rodilla, h * 1.05, f'thigh_{l}')]
    O = []
    for q, p, eje, r, rh, hu in L: V, N, T, co = C.tapa(p, eje, r * e, rh, q); O.append(Masa(f'tapa{q}', V, N, T, co, (.30, 0, .1, 0), C.uno(len(V), esq.i[hu]), 100 + q, 0, 1, 84, liviana=.45, color=.02))
    return O
def orillas(T):
    """Las líneas del borde de una malla, en orden: [índices de cada vuelta]."""
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); S = np.sort(E, 1); k = S[:, 0].astype(np.int64) * (S.max() + 1) + S[:, 1]; u, i, n = np.unique(k, return_index=True, return_counts=True); B = E[i[n == 1]]; sig = {}
    for a, b in B: sig.setdefault(int(a), []).append(int(b))
    O = []
    while sig:
        a = next(iter(sig)); L = [a]
        while a in sig:
            b = sig[a].pop(); 
            if not sig[a]: del sig[a]
            L.append(b); a = b
            if b == L[0]: break
        O.append(L)
    return O
def orla(V, N, T, atr, ancho=.013, paso=.030, alza=.003, minimo=.12, vale=None):
    """Una cinta fina por el borde de una tela (el hilo de brasa, un ribete). `atr`: lo que se quiera llevar de cada punto ((u, v), por ejemplo). `vale`: qué puntos del borde sí. Da V, N, T, atr y cuánto está adentro (0 en el canto, 1 adentro)."""
    c_ = V[T].mean(1); hacia = np.zeros_like(V); [np.add.at(hacia, T[:, k], c_ - V[T[:, k]]) for k in range(3)]; G, S, W = [], [], []; atr = np.asarray(atr, float).reshape(len(V), -1)
    for L in orillas(T):
        L = np.array(L); trozos = [L]
        if vale is not None: ok = np.asarray(vale)[L]; k = np.nonzero(np.diff(np.r_[False, ok, False].astype(int)))[0].reshape(-1, 2); trozos = [L[a:b] for a, b in k]
        for q in trozos:
            if len(q) < 3: continue
            P = V[q]; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
            if l[-1] < minimo: continue
            n = max(3, int(l[-1] / paso) + 1); x = np.linspace(0, l[-1], n); I = lambda A: np.stack([np.interp(x, l, A[q][:, j]) for j in range(A.shape[1])], 1); p, m = I(V), u_(I(N)); t = u_(np.gradient(p, axis=0)); d = np.cross(m, t); d = u_(d) * np.sign((d * I(hacia)).sum(1).mean()); X = np.stack([p - d * .002 + m * alza, p + d * ancho + m * alza], 1).reshape(-1, 3); f_ = C.caras(n, 2)[1]; M = np.repeat(m, 2, 0); z = np.cross(X[f_[:, 1]] - X[f_[:, 0]], X[f_[:, 2]] - X[f_[:, 0]]); G.append((X, M, f_ if (z * M[f_[:, 0]]).sum() > 0 else f_[:, ::-1])); S.append(np.repeat(I(atr), 2, 0)); W.append(np.tile([0.0, 1.0], n))
    V, N, T = C.junta(G); return V, N, T, np.concatenate(S), np.concatenate(W)

def asentados(ruta, viejo, c, campo, panos, bulto, esq, seg=1.4, off=.010, **k):
    """Los paños ya caídos sobre el cuerpo quieto (se sueltan una vez y se guardan en `ruta`; se rehacen si `viejo` es más nuevo)."""
    if not os.path.exists(ruta) or os.path.getmtime(ruta) < viejo: np.savez(ruta, **{p.nombre: (lambda y: (C.aparta(y, campo, off) if campo is not None else y).reshape(*p.n, 3))(asienta(p, p.bulto if hasattr(p, 'bulto') else bulto, seg, 30.0, esq, sub=240, **k).reshape(-1, 3)) for p in panos})
    Z = np.load(ruta)
    for p in panos: p.G = Z[p.nombre].copy(); p.X0 = p.G.reshape(-1, 3).copy(); E, L, a, b = p.hilo; p.hilo = (E, np.linalg.norm(p.X0[E[:, 0]] - p.X0[E[:, 1]], axis=1), a, b)
    return panos
def grietas(V, k, s0, ancho=.05): O = C.cel(V, k, s0); return sm(ancho, ancho * .25, O[:, 1] - O[:, 0])                                                                   # la porcelana cuarteada: 1 en la raya

# ---------------------------------------------------------------- lo que se arrastra: una cadena con algo pesado en la punta. Se queda pegado al piso hasta que la cadena se tensa y le pega el tirón
@njit(fastmath=True, cache=True)
def _lastre(A, L, X0, w, rad, piso, vf, dt, sub, mu, roce, g):
    F, K = A.shape[0], len(L); O = np.empty((F, K + 1, 3)); x = X0.copy(); v = np.zeros((K + 1, 3)); p = np.empty((K + 1, 3)); h = dt / sub
    for i in range(F):
        j = max(0, i - 1)
        for s in range(sub):
            e = (s + 1) / sub; y = piso[j] + (piso[i] - piso[j]) * e
            for n in range(K + 1):
                for c in range(3): p[n, c] = x[n, c]
                if n == 0: continue
                v[n, 1] -= g * h
                for c in range(3): v[n, c] *= 1 - roce * h; x[n, c] += v[n, c] * h
                if x[n, 1] < y + rad[n]:
                    x[n, 1] = y + rad[n]; a, b = x[n, 0] - p[n, 0] - vf[0] * h, x[n, 2] - p[n, 2] - vf[2] * h; m = math.sqrt(a * a + b * b) + 1e-12; q = min(1.0, mu[n] * g * h * h / m); x[n, 0] -= a * q; x[n, 2] -= b * q
            for c in range(3): x[0, c] = A[j, c] + (A[i, c] - A[j, c]) * e
            for _ in range(26):
                for n in range(K):
                    a, b, c_ = x[n + 1, 0] - x[n, 0], x[n + 1, 1] - x[n, 1], x[n + 1, 2] - x[n, 2]; l = math.sqrt(a * a + b * b + c_ * c_) + 1e-12; q = (l - L[n]) / l / (w[n] + w[n + 1]); x[n, 0] += a * q * w[n]; x[n, 1] += b * q * w[n]; x[n, 2] += c_ * q * w[n]; x[n + 1, 0] -= a * q * w[n + 1]; x[n + 1, 1] -= b * q * w[n + 1]; x[n + 1, 2] -= c_ * q * w[n + 1]
                for n in range(1, K + 1): x[n, 1] = max(x[n, 1], y + rad[n])
            for n in range(K + 1):
                for c in range(3): v[n, c] = (x[n, c] - p[n, c]) / h
        O[i] = x
    return O
def arrastra(m, nombre, k, bucle=False, vel=(0, 0, 0), radio=.014, punta=.10, plomo=30.0, mu=.7, mu_punta=.75, piso=None, vueltas=5, previa=1.0, roce=.6, sub=14):
    """La cadena `nombre`_1..k de un movimiento, con lo pesado en el último hueso (acostado, siempre con lo de arriba arriba). `vel`: lo que avanza el cuerpo. `piso`: su altura por cuadro (para salir del agua)."""
    e = m.e; T, Q = m.mundo(); T0, Q0 = e.mundo(); H = [e.i[f'{nombre}_{j + 1}'] for j in range(k)]; p = e.p[H[0]]; n = m.n; per = n - 1 if bucle else n; A = T[:, p] + qrot(Q[:, p], e.t[H[0]]); P0 = np.concatenate([T0[H], [T0[H[-1]] + qrot(Q0[H[-1]], [0, 1.0, 0]) * .115]]) if not hasattr(e, 'fin_' + nombre) else np.concatenate([T0[H], [getattr(e, 'fin_' + nombre)]]); L = np.linalg.norm(np.diff(P0, axis=0), axis=1); a = int(previa * m.fps)
    orden = [0] * a + ([i % per for i in range(per * vueltas + 1)] if bucle else list(range(n))); ini = a + (per * (vueltas - 1) if bucle else 0); w = np.ones(k + 1); w[0] = 0; w[-2:] = 1 / plomo; rad = np.full(k + 1, radio); rad[-1] = punta; rad[-2] = punta * .7; mus = np.full(k + 1, mu); mus[-2:] = mu_punta; pi = np.zeros(len(orden)) if piso is None else np.asarray(piso, float)[orden]; X0 = P0 + (A[0] - P0[0]) * np.linspace(1, 0 if piso is None else 1, k + 1)[:, None]
    X = _lastre(A[orden], L, X0, w, rad, pi, -np.asarray(vel, float), 1.0 / m.fps, sub, mus, roce, 9.8)[ini:ini + n]
    if bucle: z = sm(n - 1 - max(3, n // 6), n - 1, np.arange(n)); X = X - (X[-1] - X[0])[None] * z[:, None, None]
    q = m.q.copy(); Qp = Q[:, p]; marco = lambda y: (lambda y, x: np.stack([x, y, np.cross(x, y)], -1))(u_(y), u_(np.cross(np.array([0, 1.0, 0]), u_(y)) + 1e-9)); d0 = P0[-1] - P0[-2]
    for j, h in enumerate(H):
        d = X[:, j + 1] - X[:, j]; Qn = qmul(cu.qdem(marco(d) @ marco(d0).T), Q0[h]) if j == k - 1 else (lambda Qr: qmul(cu.qentre(qrot(Qr, Y_), d), Qr))(qmul(Qp, np.broadcast_to(e.q[h], Qp.shape))); q[:, h] = qmul(qinv(Qp), Qn); Qp = Qn
    m.q = cu.qnor(q); return X

# ---------------------------------------------------------------- actuar: lo que se repite al hacer un clip sobre la postura de la escultura
class Actua:
    """Un cuerpo listo para actuar. `esq`: el completo (con sus cadenas); `base`: el maniquí de pie; `panos` y `bulto`: su ropa y lo que la empuja."""
    def __init__(s, esq, base, esc, panos=(), bulto=None): s.e, s.base, s.esc, s.panos, s.bulto = esq, base, esc, panos, bulto; s.T0, s.Q0 = esq.mundo(); s.I = esq.i; s.O = {}; s.HR, s.HL = s.T0[s.I['hand_r']], s.T0[s.I['hand_l']]; s.QR, s.QL = s.Q0[s.I['hand_r']], s.Q0[s.I['hand_l']]
    def mov(s, dur, fps=30.0): return cu.quieto_en(s.e, int(round(dur * fps)) + 1, fps)
    def lugar(s, m, h, p): T, q = m.mundo(); i = s.I[h]; return T[:, i] + qrot(qmul(q[:, i], qinv(s.Q0[i])), np.asarray(p, float) - s.T0[i])                                                             # un lugar (de la escultura) que viaja con ese hueso
    def giro(s, m, h, g): T, q = m.mundo(); i = s.I[h]; return qmul(qmul(q[:, i], qinv(s.Q0[i])), np.broadcast_to(g, (m.n, 4)))
    def dobla(s, m, a, *q): [m.gira(h, eje, k * a) for h, eje, k in q]; return m
    def mano(s, m, lado, t, K, codo, w=1.0, con='spine_03'):
        """La mano por un camino que viaja con el pecho: K = [(momento, lugar, giro)]; t: por dónde va (por cuadro)."""
        P, g = cu.traza(t, K); T, q = m.mundo(); i = s.I[con]; G = qmul(q[:, i], qinv(s.Q0[i])); m.mano(lado, T[:, i] + qrot(G, P - s.T0[i]), qrot(G, np.broadcast_to(np.asarray(codo, float), (m.n, 3))), w); m.orienta(f'hand_{lado}', qmul(G, g), w); return m
    def viste(s, m, n, bucle=False, solo=None, dice=True, tela=None, **k):
        """Suelta la ropa sobre el movimiento y lo guarda. `tela`: {paño: lo que cambia para ese}. Lo demás va a `mece`."""
        ev = k.pop('ev', {}); pis = k.pop('pistas', None); d = []
        for p in s.panos:
            if solo and p.nombre not in solo: continue
            q = {**k, **(tela or {}).get(p.nombre, {})}
            if callable(q.get('agua')): q['agua'] = q['agua'](p)
            if callable(q.get('soplo')) and getattr(q['soplo'], 'de_pano', False): q['soplo'] = q['soplo'](p)
            d.append(p.sigue(m, mece(p, m, p.bulto if hasattr(p, 'bulto') else s.bulto, bucle, **q)))
        if bucle: m.q[-1] = m.q[0]; m.r[-1] = m.r[0]
        O = m.dato(n, bucle, **ev)
        if pis: O['pistas'] = pis
        s.O[n] = O
        if dice: print(f'  {n}: {m.n} cuadros, la tela se aparta ' + ' '.join(f'{x * 100:.1f}' for x in d) + ' cm', flush=True)
        return m
def de_pano(fn): fn.de_pano = True; return fn
def pistas_de(esq, E):
    """De la escala de cada hueso en cada cuadro (cuadros x huesos x 3), las pistas del clip: la escala y el corrimiento de los hijos para que el cuerpo se estire entero."""
    O = {}
    for i, n in enumerate(esq.n):
        d = {}; p = esq.p[i]
        if np.abs(E[:, i] - 1).max() > 1e-3: d['e'] = E[:, i]
        if p >= 0 and np.abs(E[:, p] - 1).max() > 1e-3: d['t'] = (E[:, p] - 1) * esq.t[i]
        if d: O[n] = d
    return O

def golpes(t, *K, d=.16, reb=1.0):
    """De a golpecitos, como la aguja de un reloj: K = [(momento, valor)]; en cada momento salta al valor nuevo y tiembla un poco antes de quedarse."""
    v = np.full(len(t), float(K[0][1]))
    for (_, a), (t1, b) in zip(K, K[1:]): x = np.clip((t - t1) / d, 0, None); v = v + (b - a) * np.where(t > t1, 1 - np.exp(-5.0 * x) * np.cos(9.0 * x * reb), 0)
    return v
def mundo_con(m, t=None):
    """Dónde queda cada hueso con corrimientos propios: t = {hueso: cuadros x 3}."""
    e = m.e; T = np.zeros((m.n, len(e.n), 3)); Q = np.zeros((m.n, len(e.n), 4)); q = cu.qnor(m.q)
    for i, p in enumerate(e.p):
        l = e.t[i] + (t.get(e.n[i], 0) if t else 0)
        if p < 0: T[:, i], Q[:, i] = l + m.r, q[:, i]
        else: T[:, i], Q[:, i] = T[:, p] + qrot(Q[:, p], np.broadcast_to(l, (m.n, 3))), qmul(Q[:, p], q[:, i])
    return T, Q
def lleva_a(m, pis, h, P, w=1.0):
    """Suelta un hueso y lo lleva por el mundo hasta P (cuadros x 3), con `w` de cuánto. Lo anota en las pistas (`pis`)."""
    e = m.e; i = e.i[h]; p = e.p[i]; T, Q = mundo_con(m, {n: d['t'] for n, d in pis.items() if 't' in d}); P = np.broadcast_to(np.asarray(P, float), (m.n, 3)); w = np.broadcast_to(np.asarray(w, float), (m.n,))[:, None]; d = pis.setdefault(h, {}); a = d.get('t', np.zeros((m.n, 3))); d['t'] = a + qrot(qinv(Q[:, p]), (P - T[:, i]) * w); return pis
def corre_hueso(m, pis, h, d):
    """Corre un hueso `d` metros en el mundo (cuadros x 3) desde donde iba: una mano que se suelta de la manga."""
    e = m.e; i = e.i[h]; _, Q = m.mundo(); g = pis.setdefault(h, {}); g['t'] = g.get('t', 0) + qrot(qinv(Q[:, e.p[i]]), np.broadcast_to(np.asarray(d, float), (m.n, 3))); return pis
def aplasta(esq, E, h, w, k, eje=(0, 0, 1.0)):
    """Achata un hueso a `k` en una dirección de la escultura (w: cuánto, por cuadro)."""
    i = esq.i[h]; a = np.abs(qmat(esq.mundo()[1][i]).T @ np.asarray(eje, float)); E[:, i] = E[:, i] * (1 - np.asarray(w, float)[:, None] * (1 - k) * (a / a.max()) ** 2)

# ---------------------------------------------------------------- el archivo: lo de siempre más mallas que van en un solo nivel (`solo`) y corrimiento y escala por hueso (`pistas`)
def escribe(ruta, id_, masas, esq, clips, alto, extra=None):
    """Como `escribe_c3d`. Una Masa con `solo = 'densa'` no va en la liviana, y con `solo = 'liviana'` va nada más ahí (la cara del teléfono). Un clip puede traer `pistas`: {hueso: dict(t=cuadros x 3, e=cuadros x 3)}."""
    B = dict(p=[], n=[], c=[], m=[], i=[], w=[], q=[]); T0, T1, P0, P1 = [], [], [], []; o = 0; nada = (np.zeros((0, 3), np.int32), np.zeros(0, int))
    for s in masas:
        v, N, t, p, K, M, ao, I, W, r = s.j; solo = getattr(s, 'solo', None); t1, p1 = nada if solo == 'densa' else C.liviana_de(v, t, p, max(4, int(len(t) * s.liviana))) if s.liviana < 1 and solo is None else (t, p); cl = {}
        for a, b, A_ in ((*(nada if solo == 'liviana' else (t, p)), 0), (t1, p1, 1)):
            for k in np.unique(b): cl.setdefault(int(k), [None, None])[A_] = a[b == k]
        for k, (x, y) in sorted(cl.items()):
            us = np.unique(np.concatenate([q.ravel() for q in (x, y) if q is not None])); g = np.full(len(v), -1); g[us] = np.arange(len(us)) + o; n = len(us); parte, grupo = k // 1000, k % 1000
            for z, q in zip('pncmiw', (v[us], N[us], np.concatenate([K[us], ao[us, None]], 1), M[us], I[us], W[us])): B[z].append(q)
            B['q'].append(np.stack([np.full(n, parte), np.full(n, grupo), np.clip(np.round(r[us] * 235 + 20), 20, 255), np.zeros(n)], 1)); o += n
            if x is not None: T0.append(g[x]); P0 += [k] * len(x)
            if y is not None: T1.append(g[y]); P1 += [k] * len(y)
    V, N, K, M, I, W, Q = (np.concatenate(B[k]) for k in 'pncmiwq'); n = len(V); assert n < 65536; b = bytearray(); at = {}
    def pon(x):
        while len(b) % 4: b.append(0)
        a = len(b); b.extend(x); return a
    lo, hi = V.min(0), V.max(0); es = np.maximum((hi - lo) / 65000, 1e-7); ori = (lo + hi) / 2; q = np.zeros((n, 4), '<i2'); q[:, :3] = np.round((V - ori) / es); at['position'] = dict(off=pon(q.tobytes()), tipo='i16', esc=[float(x) for x in es], ori=[float(x) for x in ori]); u8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype('u1')
    q = np.zeros((n, 4), 'i1'); q[:, :3] = np.round(u_(N) * 127); at['normal'] = dict(off=pon(q.tobytes()), tipo='i8'); at['color'] = dict(off=pon(u8(K).tobytes()), tipo='u8'); at['mat'] = dict(off=pon(u8(M).tobytes()), tipo='u8'); w = np.round(W / W.sum(1, keepdims=True) * 255).astype(int); w[np.arange(n), w.argmax(1)] += 255 - w.sum(1)
    at['skinIndex'] = dict(off=pon(np.where(w > 0, I, 0).astype('u1').tobytes()), tipo='u8'); at['skinWeight'] = dict(off=pon(w.astype('u1').tobytes()), tipo='u8'); at['parte'] = dict(off=pon(Q.astype('u1').tobytes()), tipo='u8'); lods = []
    for T, P in ((T0, P0), (T1, P1)):
        T = np.concatenate(T); P = np.array(P); k = np.argsort(P, kind='stable'); T, P = T[k], P[k]; off = pon(T.astype('<u2').tobytes()); r = []
        for z in np.unique(P): i = np.nonzero(P == z)[0]; r.append(dict(off=int(i[0] * 3), n=int(len(i) * 3), parte=int(z // 1000), grupo=int(z % 1000)))
        lods.append(dict(off=off, n=int(T.size), t='u16', rangos=r))
    TT, QQ = esq.mundo(); R = qmat(QQ); nh = len(esq.n); inv = np.zeros((nh, 4, 4)); inv[:, :3, :3] = R.transpose(0, 2, 1); inv[:, :3, 3] = -np.einsum('bji,bj->bi', R, TT); inv[:, 3, 3] = 1; oi = pon(inv.transpose(0, 2, 1).astype('<f4').tobytes()); L = []; ok = lambda k: {a: round(float(x), 4) for a, x in k.items()}
    for c in clips:
        z = np.zeros(len(c['q']), dtype=[('r', '<f4', 3), ('q', '<i2', (nh, 4))]); z['r'] = c['r']; z['q'] = np.round(cu.qseguido(cu.qnor(c['q'])) * 32767); d = dict(n=c['n'], dur=round(float(c['dur']), 5), fps=round(float(c['fps']), 5), cuadros=len(c['q']), bucle=bool(c.get('bucle')), ev=ok(c.get('ev', {})), **({'zancada': round(float(c['zancada']), 4)} if 'zancada' in c else {}), off=pon(z.tobytes()))
        if c.get('pistas'): d['pistas'] = [dict(hueso=h, **{a: pon(np.asarray(x, '<f4').tobytes()) for a, x in q.items()}) for h, q in c['pistas'].items()]
        L.append(d)
    J = dict(v=1, id=id_, alto=alto, vertices=n, atr=at, lods=lods, huesos=[dict(n=a, p=int(p), t=[round(float(x), 6) for x in t], q=[round(float(x), 7) for x in k]) for a, p, t, k in zip(esq.n, esq.p, esq.t, cu.qnor(esq.q))], inv=oi, clips=L, partes={str(v): k for k, v in C.PARTES.items()}, **(extra or {})); j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4)
    while len(b) % 4: b.append(0)
    os.makedirs(os.path.dirname(ruta), exist_ok=True); open(ruta, 'wb').write(b'C3D1' + struct.pack('<I', len(j)) + j + bytes(b)); print(f'{ruta}: {n} puntos, {lods[0]["n"] // 3} triángulos ({lods[1]["n"] // 3} la liviana), {nh} huesos, {len(L)} clips, {(len(j) + len(b) + 8) / 1024:.0f} KB', flush=True); return J

# ---------------------------------------------------------------- mirar sin abrir el juego
import leer_c3d as lc
class Leido(lc.Cuerpo):
    """El .c3d vuelto a abrir, con sus pistas."""
    def __init__(s, q):
        super().__init__(q); s.pis = {}
        for c in s.j['clips']: s.pis[c['n']] = [(s.esq.i[p['hueso']], *[np.frombuffer(s.b, '<f4', c['cuadros'] * 3, p[a]).reshape(-1, 3).astype(float) if a in p else None for a in 'te']) for p in c.get('pistas', [])]
    def pose_p(s, q, r, P, i):
        e = s.esq; t = e.t.copy(); E = np.ones((len(e.n), 3))
        for h, a, b in P:
            if a is not None: t[h] = t[h] + a[i]
            if b is not None: E[h] = b[i]
        x = cu.Esq(e.n, e.p, t, e.q); T, Q = x.mundo(cu.qnor(q), r); A = np.zeros((len(T), 4, 4)); A[:, :3, :3] = qmat(Q) * E[:, None, :]; A[:, :3, 3] = T; A[:, 3, 3] = 1; A = A @ s.inv; Z = np.einsum('vkij,vk->vij', A[s.I], s.W); return np.einsum('vij,vj->vi', Z[:, :3, :3], s.V) + Z[:, :3, 3], u_(np.einsum('vij,vj->vi', Z[:, :3, :3], s.N))
    def cuadro(s, clip, t):
        c, r, q = s.clips[clip]
        if not s.pis[clip]: return super().cuadro(clip, t)
        i = int(round(min(max(t * c['fps'], 0), c['cuadros'] - 1))); return s.pose_p(q[i], r[i], s.pis[clip], i)
def viejos(ruta):
    """Los clips de un .c3d ya hecho (con sus pistas), para rehacer solo algunos."""
    v = Leido(ruta); O = {}
    for n, (k, r, q) in v.clips.items(): O[n] = dict(n=n, q=q, r=r, dur=k['dur'], fps=k['fps'], bucle=k['bucle'], ev=k['ev'], **({'zancada': k['zancada']} if 'zancada' in k else {}), **({'pistas': {v.esq.n[h]: {a: x for a, x in (('t', b), ('e', e)) if x is not None} for h, b, e in v.pis[n]}} if v.pis[n] else {}))
    return O
def guarda(L, esq, D):
    """Deja en disco lo armado, sin la escultura densa (pesa cien veces más y se rehace en segundos)."""
    import pickle
    for m in L: m.V = m.N = m.T = m.C = m.M = m.I = m.W = m.rig = m.ao = m.cuida = m.parte = None
    pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb'))
def remalla(m, id_):
    """La malla recién armada con los clips que ya tenía el .c3d (cuando solo cambió la pintura o una pieza, no los huesos). `m`: el módulo del cuerpo."""
    import pickle
    L, esq = pickle.load(open(f'{m.D}/armado.pkl', 'rb')); K = list(viejos(m.SALE).values()); escribe(m.SALE, id_, L, esq, K, m.FICHA['alto'], dict(cadenas=C.ficha(id_, esq, m.FICHA, m.CUELGAN, K))); return revisa(id_)
def tiras(c, pedido, sal, k=3, col=None, tam=(92, 112), pie=None, luz=None, flota=0.0, lod=0, vista='juega', esc=1):
    """Una lámina a la medida del juego. pedido: [(clip, segundo, rumbo, grupos)]."""
    pie = pie or (tam[0] / 2, tam[1] * .86); L, tit = [], []
    for clip, t, r, g in pedido:
        V, N = c.cuadro(clip, t); V = V + [0, flota, 0]; va = c.vale(lod, g); ar = (c.C, c.M, c.lods[lod], r); L.append(C.juega(V, N, *ar, esc, tam, pie, luz or C.JUEGO, va, trama=esc == 1) if vista == 'juega' else C.pinta(V, N, *ar, esc, tam, pie=pie, luz=luz or C.DIA, vale=va)); tit.append(f'{clip} {t:.2f} {r}' if k * esc >= 3 else None)
    return C.hoja(L, col or len(L), k, sal, titulos=tit)
def revisa(q):
    """Lo que promete FORMATO.md. Al que no se le cortan partes (`cortes: false`) no se le piden tapas."""
    c = Leido(q); r = f"{C.RAIZ}/src/mundo3d/cuerpos/{c.j['id']}.json"; F = json.load(open(r)) if os.path.exists(r) else {}; mal = lc.revisa(c); mal = [x for x in mal if F.get('cortes') is not False or not x.startswith(('no hay parte', 'falta la tapa'))]
    print(f"{c.ruta}: {c.peso / 1024:.0f} KB, {c.j['vertices']} puntos, {len(c.lods[0])} y {len(c.lods[1])} triángulos, {len(c.j['huesos'])} huesos, {sum(k['dur'] for k, _, _ in c.clips.values()):.1f} s de clips")
    for v in F.get('variantes', []): print(f"  {v['n']}: {c.vale(0, v['grupos']).sum()} triángulos ({c.vale(1, v['grupos']).sum()} la liviana)")
    print('MAL:\n  ' + '\n  '.join(mal) if mal else 'todo en regla'); return c
def cerca(L, centro, sal, ancho=.42, rumbos=(45, 15, -20, 90), k=420, luz=None, flota=0.0):
    """De cerca y sin pixel: varias mallas (V, N, T, color, materia) alrededor de un lugar. `ancho` en metros, `k` puntos de lado."""
    V, N, T, K, M, o = [], [], [], [], [], 0
    for v, n, t, a, m in L: V.append(v); N.append(n); T.append(t + o); o += len(v); a = np.broadcast_to(np.asarray(a, float), (len(v), np.shape(a)[-1])); K.append(a if a.shape[1] == 4 else np.concatenate([a, np.ones((len(v), 1))], 1)); M.append(np.broadcast_to(np.asarray(m, float), (len(v), 4)))
    V, N, T, K, M = map(np.concatenate, (V, N, T, K, M)); w = max(2, 2 * int(round(ancho * C.PXM / 2))); e = max(1, int(round(k / w))); O = []
    for r in rumbos: a = math.radians(r); R = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]); q = R @ np.asarray(centro, float); O.append(C.pinta(V, N, K, M, T, r, e, (w, w), pie=(w / 2 - (q @ C._R) * C.PXM, w / 2 + (q @ C._U) * C.PXM), luz=luz or C.DIA, piso=False, ss=2 if e < 14 else 1))
    return C.hoja(O, len(O), 1, sal)
