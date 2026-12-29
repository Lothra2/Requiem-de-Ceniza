"""Los movimientos de Rick el monje (28 dic 2026). Pelea con todo el cuerpo: la cadera sale primero, el pecho la sigue, el brazo llega al final y el pie de atrás pivotea; la mirada no suelta al blanco y las manos vuelven solas a la guardia.

Un clip es una lista de momentos, `[(segundo, dict(canal=valor, ...), cómo llega)]`: cada canal pasa suave por los suyos (sin frenar en los del medio) y lo que un momento no nombra sigue su camino. Lugares en metros, en el sentido
de él (mira a +Z, su izquierda es +X). Cómo llega: 'g' de golpe (acelera hasta el final y se clava), 'a' sale de golpe y se asienta.

    pel (x, y, z) lo que se corre la pelvis      cad (gira, adelante, ladea) la cadera, en grados      tor lo mismo para el tronco, encima de la cadera      cab (gira, alza, ladea) hacia dónde mira, en el mundo
    ml, mr  la muñeca: M(lugar, hacia dónde los nudillos, hacia dónde el pulgar, hacia dónde el codo)  dl, dr  la mano: 0 floja, 1 puño, -1,5 tendida     hl, hr  el hombro (sube, adelanta)      ojos, boca  0 a 1
    pl, pr  el pie: P(x, z, gira, talón) apoyado en la bola del pie, o A(tobillo, hacia dónde la punta, hacia dónde la planta, hacia dónde la rodilla) en el aire"""
import math, numpy as np
import gente_gestos as M, comun_cuerpos as C
from comun_cuerpos import cu, u_, qmat, qmul, qinv, qrot, qeje, qnor, punto_mano, sm
from clips_ual import X_, Y_, Z_, onda, ruido1, qslerp, qseguido
n3 = lambda *a: np.array(a, float); H2 = 2 * math.pi; CIERRA, PARPADO = -2.6, 34.0
class P_:                                                                                               # un pie apoyado: la bola del pie no se mueve; gira y levanta el talón sobre ella
    def __init__(s, x, z, gira=0.0, talon=0.0, borde=0.0): s.v = n3(x, z, gira, talon, borde)
class A_:                                                                                               # un pie en el aire
    def __init__(s, tob, punta=(0, 0, 1), planta=(0, -1, 0), rod=(0, 0, 1)): s.solo = rod is None; s.v = np.concatenate([n3(*tob), u_(n3(*punta)), u_(n3(*planta)), u_(n3(*((0, 0, 1) if rod is None else rod)))])
class H_:
    """Un pie en el aire dicho desde la coyuntura de la cadera (x, y, z en el mundo, sin girar)."""
    def __init__(s, tob, punta=(0, 0, 1), planta=(0, -1, 0), rod=(0, 0, 1)): s.solo = rod is None; s.v = np.concatenate([n3(*tob), u_(n3(*punta)), u_(n3(*planta)), u_(n3(*((0, 0, 1) if rod is None else rod)))])
class J_:
    """La mano que se queda donde está respecto del pecho (`m`: su lugar cuando él está en guardia)."""
    def __init__(s, m): s.m = m
P, A, H, J = P_, A_, H_, J_
def Mn(lugar, dedos, pulgar, codo): return np.concatenate([n3(*lugar), u_(n3(*dedos)), u_(n3(*pulgar)), u_(n3(*codo))])
def hermite(t, T, V, llega, per=None):
    """La curva que pasa por todo: en los momentos del medio sigue de largo (monótona: nunca se pasa), en los que dan la vuelta frena. `llega`: por clave, '' suave, 'g' de golpe, 'a' sale de golpe, 'l' pareja."""
    T, V = np.asarray(T, float), np.asarray(V, float).reshape(len(T), -1)
    if per: k = [i for i in range(len(T)) if T[i] < T[0] + per - 1e-6]; T, V, llega = T[k], V[k], [llega[i] for i in k]; T = np.concatenate([T - per, T, T + per]); V = np.concatenate([V] * 3); llega = list(llega) * 3
    n = len(T)
    if n == 1: return np.tile(V[0], (len(t), 1))
    h = np.diff(T)[:, None]; d = np.diff(V, axis=0) / np.maximum(h, 1e-9); m = np.zeros_like(V)
    if n > 2: w1, w2 = 2 * h[1:] + h[:-1], h[1:] + 2 * h[:-1]; a, b = d[:-1], d[1:]; ok = a * b > 0; m[1:-1] = np.where(ok, (w1 + w2) / (w1 / np.where(ok, a, 1) + w2 / np.where(ok, b, 1)), 0)
    en, sa = m.copy(), m.copy()                                                                       # (la pendiente con que entra a la clave y con la que sale)
    for i, q in enumerate(llega):
        if 'g' in q and i: en[i] = d[i - 1] * (2.7 if 'gg' in q else 2.0); sa[i] = 0
        if 'a' in q and i < n - 1: sa[i] = d[i] * 2.0
        if 'l' in q: en[i] = d[i - 1] if i else 0; sa[i] = d[i] if i < n - 1 else 0
    x = np.clip(t, T[0], T[-1]); i = np.clip(np.searchsorted(T, x, 'right') - 1, 0, n - 2); u = ((x - T[i])[:, None]) / h[i]; u2, u3 = u * u, u * u * u; return V[i] * (2 * u3 - 3 * u2 + 1) + sa[i] * h[i] * (u3 - 2 * u2 + u) + V[i + 1] * (3 * u2 - 2 * u3) + en[i + 1] * h[i] * (u3 - u2)

# ================================================================ la guardia: abierta, el centro bajo, la izquierda adelante con la mano tendida y la derecha cerrada al pecho
MIZQ = Mn((.150, 1.250, .390), (-.16, .74, .62), (-.72, .20, -.52), (.62, -1, -.12)); MDER = Mn((-.128, 1.130, .235), (.30, .66, .62), (.60, .42, -.52), (-.62, -1, -.18))
GUARDIA = dict(pel=(-.012, -.052, .010), cad=(-24, 4, 0), tor=(-2, 7, 0), cab=(0, 0, 0), hl=(0, 0), hr=(0, 0), ml=MIZQ, mr=MDER, dl=(-.55, -.2), dr=(.92, .8), pl=P(.128, .270, 12), pr=P(-.158, -.120, -46, 6), ojos=(0,), boca=(0,))
CANALES = [k for k in GUARDIA if k not in ('pl', 'pr')]
def nudillo(l, lugar, hacia=(0, 0, 1), tumba=0.0, codo=None):
    """Un puño que pega en `lugar` (los nudillos) yendo hacia `hacia`. `tumba`: 0 la palma al piso, 90 el pulgar arriba. Da la mano (con la muñeca atrás)."""
    s = 1 if l == 'l' else -1; h = u_(n3(*hacia)); a = math.radians(tumba); la = u_(np.cross(n3(0, 1, 0), h) + 1e-9); up = np.cross(h, la); pu = -la * s * math.cos(a) + up * math.sin(a); return np.concatenate([n3(*lugar) - h * .105, h, u_(pu), u_(n3(.55 * s, -1, -.3) if codo is None else n3(*codo))])

class E_:
    """El brazo que pega estirado: desde donde esté el hombro en ese momento, `k` veces el largo del brazo hacia el `blanco`. `tumba`: 0 la palma al piso, 90 el pulgar arriba. `abre`: la mano no sigue al antebrazo (hacia dónde los nudillos)."""
    def __init__(s, l, blanco, k=.985, tumba=0.0, codo=None, abre=None, corre=(0, 0, 0)): s.l, s.b, s.k, s.tu, s.codo, s.abre, s.co = l, n3(*blanco), k, tumba, codo, abre, n3(*corre)
    def mano(s, hombro, largo): h = u_(s.b - hombro); q = nudillo(s.l, (0, 0, 0), h if s.abre is None else s.abre, s.tu, s.codo); q[:3] = hombro + h * largo * s.k + s.co; return q
def tres(d): d = tuple(np.atleast_1d(d)); return n3(*(d if len(d) == 3 else (d[0], d[-1], d[0])))
class Kata(M.Acto):
    """Un Acto que se arma por momentos (ver arriba)."""
    ADEL = .030                                                                                        # lo que la cadera le saca al pecho (s)
    def __init__(s, p, dur, K, fps=40.0, bucle=False, adel=None, base=None):
        super().__init__(p, dur, fps, bucle); s.K = [(k[0], k[1], k[2] if len(k) > 2 else '') for k in K]; s.base = {**GUARDIA, **(base or {})}; s.adel = s.ADEL if adel is None else adel; s.mas = {}
    def canal(s, c, t=None):
        L = [(t_, q[c], f_) for t_, q, f_ in s.K if c in q]; t = s.t if t is None else t
        if not L or L[0][0] > 1e-6: L = [(0.0, s.base[c], '')] + L
        L = [(a, tres(b) if c in ('dl', 'dr') else b, f_) for a, b, f_ in L]; L = [(a, b.v if isinstance(b, (P_, A_, H_)) else np.atleast_1d(np.asarray(b, float)), f_) for a, b, f_ in L]; return hermite(t, [q[0] for q in L], [q[1] for q in L], [q[2] for q in L], s.D if s.bucle else None)
    def cadera(s, extra=None):
        """La pelvis y el tronco: cada vértebra un poco más tarde que la de abajo."""
        ad = s.adel; w = (lambda t: t % s.D) if s.bucle else (lambda t: np.clip(t, 0, s.D)); s.corre(*(s.canal('pel', w(s.t + ad * .5)) + s.mas.get('pel', 0)).T); c = s.canal('cad', w(s.t + ad)) + s.mas.get('cad', 0); s.cad = c; s.gira('pelvis', Z_, -c[:, 2]); s.gira('pelvis', X_, c[:, 1]); s.gira('pelvis', Y_, c[:, 0])
        for h, (ky, kx, kz), de in (('spine_01', (.24, .30, .34), .75), ('spine_02', (.33, .35, .33), .45), ('spine_03', (.43, .35, .33), .0)): q = s.canal('tor', w(s.t + ad * de)) + s.mas.get('tor', 0); s.gira(h, Z_, -q[:, 2] * kz); s.gira(h, X_, q[:, 1] * kx); s.gira(h, Y_, q[:, 0] * ky)
        return s
    def _pecho(s): T, Q = s.mundo(); i = s.e.i['spine_03']; return T[:, i], qmul(Q[:, i], qinv(s.Q0[i]))
    def brazos(s):
        T3, G3 = s._pecho(); T30 = s.T0[s.e.i['spine_03']]; s.fuera = {}; s.t0, s.g0 = pecho_guardia(s.p)
        for l, sd in (('l', 1), ('r', -1)):
            L = [(t_, q['m' + l], f_) for t_, q, f_ in s.K if 'm' + l in q]
            if not L or L[0][0] > 1e-6: L = [(0.0, s.base['m' + l], '')] + L
            V = []; ho = s.T0[s.e.i[f'upperarm_{l}']]; largo = np.linalg.norm(s.e.t[s.e.i[f'lowerarm_{l}']]) + np.linalg.norm(s.e.t[s.e.i[f'hand_{l}']])
            for t_, m, _ in L:
                j = min(s.n - 1, int(round(t_ * s.fps))); g, t3 = qinv(G3[j]), T3[j]
                if isinstance(m, J_): m, g, t3 = m.m, qinv(s.g0), s.t0
                if isinstance(m, E_): m = m.mano(T3[j] + qrot(G3[j], ho + n3(-.012 * sd, .008, .030) - T30), largo)
                q_ = punto_mano(qrot(g, m[3:6]), qrot(g, m[6:9])); q_ = -q_ if V and V[-1][6:10] @ q_ < 0 else q_; V.append(np.concatenate([qrot(g, m[:3] - t3), qrot(g, m[9:12]), q_]))      # la mano va de un momento al otro por el giro más corto
            W = hermite(s.t, [q[0] for q in L], V, [q[2] for q in L], s.D if s.bucle else None); W[:, :3] += s.mas.get('m' + l, 0) + rodea(s.t, [q[0] for q in L], W[:, :3] + T30 - ho, sd); lo = W[:, :3] + T30
            # el hombro acompaña: sube cuando la mano pasa de la oreja, adelanta cuando estira
            o = s.T0[s.e.i[f'upperarm_{l}']]; v = lo - o; d = np.linalg.norm(v, axis=1); es = sm(.36, .60, d); h = s.canal('h' + l) + s.mas.get('h' + l, 0); up = 20 * sm(-.02, .42, v[:, 1]) + h[:, 0]; ad = 17 * es * np.clip(v[:, 2] / np.maximum(d, .1), -.5, 1) + 9 * sm(.10, -.20, v[:, 0] * sd) + h[:, 1]; ax = lambda e: qrot(G3, np.broadcast_to(e, (s.n, 3)))
            for eje, g in ((Z_, up * sd), (Y_, -ad * sd)): q = s.mundo()[1][:, s.e.i[f'clavicle_{l}']]; s.orienta(f'clavicle_{l}', qmul(np.stack([qeje(a, math.radians(b)) for a, b in zip(ax(eje), g)]), q))
            meta = T3 + qrot(G3, lo - T30); s.mano(l, meta, qrot(G3, W[:, 3:6])); s.orienta(f'hand_{l}', qmul(G3, qnor(W[:, 6:10]))); s.fuera[l] = np.linalg.norm(s.hueso(f'hand_{l}') - meta, axis=1)
            q = s.canal('d' + l) + s.mas.get('d' + l, 0); s.dedos(l, q[:, 0], q[:, 1], otros=q[:, 2])
        return s
    def dedos(s, l, cierra=0.0, pulgar=None, abre=0.0, otros=None):
        """0 la mano a medio cerrar (como se esculpió), 1 el puño apretado, -1,5 tendida. El anular y el meñique cierran un poco más."""
        c = np.broadcast_to(np.asarray(cierra, float), (s.n,)); pu = c if pulgar is None else np.broadcast_to(np.asarray(pulgar, float), (s.n,)); f_ = lambda a, b, k=1.0: np.where(c > 0, a * c, b * c) * k
        s.tuerce(f'dedo_{l}_1', Z_, f_(47, 25)); s.tuerce(f'dedo_{l}_2', Z_, f_(56, 30)); c = c if otros is None else np.broadcast_to(np.asarray(otros, float), (s.n,)); s.tuerce(f'dedo_{l}_4', Z_, f_(47, 27)); s.tuerce(f'dedo_{l}_5', Z_, f_(56, 32)); s.tuerce(f'dedo_{l}_3', Z_, np.where(pu > 0, 4 * pu, 18 * pu)); s.tuerce(f'dedo_{l}_3', X_, (31 if l == 'l' else -31) * np.maximum(pu, 0)); return s      # (cerrado, el pulgar cruza por delante de los dedos)
    # ---- los pies
    def _apoyo(s, v):
        """Del pie apoyado (bola x, z, giro, talón, borde; más lo que se alza) al tobillo y su giro."""
        x, z, gi, ta, bo, al = v.T; e = s.p.e; H, la = .104 * e, .150 * e; f_ = np.stack([np.sin(np.radians(gi)), 0 * gi, np.cos(np.radians(gi))], 1); c, q = np.cos(np.radians(ta)), np.sin(np.radians(ta)); return f_, np.stack([x, al, z], 1) + f_ * (-la * c + H * q)[:, None] + n3(0, 1, 0) * (la * q + H * c)[:, None]
    def piernas(s):
        s.pie_fuera = {}; s.clavado = {}
        for l, sd in (('l', 1), ('r', -1)):
            K = [(t_, q['p' + l], f_) for t_, q, f_ in s.K if 'p' + l in q]
            if not K or K[0][0] > 1e-6: K = [(0.0, s.base['p' + l], '')] + K
            if s.bucle: K = K + [(s.D, K[0][1], K[0][2])] if K[-1][0] < s.D - 1e-6 else K
            else: K = K + [(s.D + 1e-3, K[-1][1], '')]
            n, t = s.n, s.t; Tp, Qp = s.mundo(); ip = s.e.i['pelvis']; hj = s.e.i[f'thigh_{l}']; yaw = np.radians(s.cad[:, 0]); tob = np.zeros((n, 3)); fr = np.zeros((n, 3)); pl = np.zeros((n, 3)); ro = np.zeros((n, 3)); ta = np.zeros(n); cl = np.zeros(n, bool); hip = Tp[:, hj]
            i = 0
            while i < len(K) - 1:
                a, b = K[i], K[i + 1]
                if isinstance(a[1], P_) and isinstance(b[1], P_):
                    j = i + 1
                    while j + 1 < len(K) and isinstance(K[j + 1][1], P_): j += 1
                    G_ = K[i:j + 1]; k = (t >= G_[0][0] - 1e-9) & (t <= G_[-1][0] + 1e-9); X = np.array([q[1].v for q in G_]); v = hermite(t[k], [q[0] for q in G_], X, [q[2] for q in G_]); al = np.zeros(k.sum()); clv = np.ones(k.sum(), bool)
                    for u0, u1 in zip(G_, G_[1:]):
                        d = np.hypot(*(u1[1].v[:2] - u0[1].v[:2])); m = (t[k] >= u0[0]) & (t[k] <= u1[0]); w = np.clip((t[k][m] - u0[0]) / max(u1[0] - u0[0], 1e-6), 0, 1)
                        if d > .012: e_ = w * w * (3 - 2 * w); v[m, :2] = u0[1].v[:2] + (u1[1].v[:2] - u0[1].v[:2]) * e_[:, None]; al[m] = min(.085, .022 + .16 * d) * np.sin(np.pi * w) ** .8; v[m, 3] += 22 * min(1, d / .2) * np.sin(np.pi * np.clip(w * 1.35, 0, 1)); clv[m] = False
                        else: v[m, :2] = u0[1].v[:2]
                    f_, tb = s._apoyo(np.concatenate([v, al[:, None]], 1)); tob[k], fr[k] = tb, f_; pl[k] = (0, -1, 0); ta[k] = v[:, 3]; cl[k] = clv; ro[k] = u_(f_ * .75 + n3(.30 * sd, 0, 1)); s._gi = None
                    g = np.radians(v[:, 3]); pl[k] = f_ * -np.sin(g)[:, None] + n3(0, -1, 0) * np.cos(g)[:, None]; fr[k] = f_ * np.cos(g)[:, None] + n3(0, -1, 0) * np.sin(g)[:, None]
                    bo = np.radians(v[:, 4] * sd); la_ = np.cross(n3(0, 1, 0), f_); pl[k] = pl[k] * np.cos(bo)[:, None] - la_ * np.sin(bo)[:, None]; i = j; continue
                j = i + 1
                while j < len(K) - 1 and isinstance(K[j][1], (A_, H_)): j += 1
                G_ = K[i:j + 1]; k = (t >= G_[0][0] - 1e-9) & (t <= G_[-1][0] + 1e-9); L = []
                for t_, q, f_ in G_:                                                                   # en el sentido de la cadera, desde la coyuntura: así la patada va en arco
                    jx = min(n - 1, int(round(t_ * s.fps)))
                    if isinstance(q, P_): fd, tb = s._apoyo(np.r_[q.v, 0][None]); g = math.radians(q.v[3]); fd = fd[0]; v = np.concatenate([tb[0], fd * math.cos(g) - Y_ * math.sin(g), -fd * math.sin(g) - Y_ * math.cos(g), u_(fd * .75 + n3(.30 * sd, 0, 1))])
                    else: v = q.v.copy()
                    if not isinstance(q, H_): v[:3] -= hip[jx]
                    if getattr(q, 'solo', False): R3 = qrot(np.broadcast_to(qmul(Qp[jx, ip], qinv(s.Q0[ip])), (3, 4)), np.eye(3)); l_ = u_(v[:3]); v[9:12] = u_(R3[2] * -(l_ @ R3[1]) + R3[1] * (l_ @ R3[2]) + R3[0] * .10 * sd)      # la rodilla mira al frente del cuerpo, girada con el muslo: nunca se da vuelta
                    R_ = f_rot(-yaw[jx]); z_ = R_ @ u_(v[3:6]); y_ = -(R_ @ v[6:9]); y_ = u_(y_ - z_ * (y_ @ z_)); q_ = cu.qdem(np.stack([np.cross(y_, z_), y_, z_], 1)); q_ = -q_ if L and L[-1][6:] @ q_ < 0 else q_; L.append(np.concatenate([R_ @ v[:3], R_ @ v[9:12], q_]))
                v = hermite(t[k], [q[0] for q in G_], L, [q[2] for q in G_]); R_ = np.stack([f_rot(y) for y in yaw[k]]); q = np.einsum('fij,fcj->fci', R_, v[:, :6].reshape(-1, 2, 3)); tob[k] = q[:, 0] + hip[k]; qf = qnor(v[:, 6:10]); fr[k], pl[k], ro[k] = np.einsum('fij,fj->fi', R_, qrot(qf, np.broadcast_to(Z_, (len(qf), 3)))), np.einsum('fij,fj->fi', R_, qrot(qf, np.broadcast_to(-Y_, (len(qf), 3)))), u_(q[:, 1]); i = j
                for g_, sg in ((G_[0], 1), (G_[-1], -1)): ta[k] = np.maximum(ta[k], g_[1].v[3] * sm(.13, .0, (t[k] - g_[0]) * sg)) if isinstance(g_[1], P_) else ta[k]      # los dedos del pie se estiran de a poco al despegar
            s.alcanza((f'thigh_{l}', f'calf_{l}', f'foot_{l}'), tob, ro); z = u_(fr); y = -pl; y = u_(y - z * (y * z).sum(1, keepdims=True)); x = np.cross(y, z); b0 = s.p.base; Q0 = b0.mundo()[1][b0.i[f'foot_{l}']]; Rm = np.stack([x, y, z], -1); s.orienta(f'foot_{l}', qmul(np.stack([cu.qdem(r_) for r_ in Rm]), Q0)); s.q[:, s.e.i[f'ball_{l}']] = qmul(np.broadcast_to(b0.q[b0.i[f'ball_{l}']], (n, 4)), qeje(X_, np.radians(np.clip(ta, 0, 55) * .9))); s.pie_fuera[l] = np.linalg.norm(s.hueso(f'foot_{l}') - tob, axis=1); s.clavado[l] = cl
        s.puestos = True; return s
    def cara_a(s, afloja=74):
        """La mirada, en el mundo: la cabeza no se cae ni gira con el tronco. Si el blanco queda atrás, llega hasta donde da el cuello."""
        c = s.canal('cab') + s.mas.get('cab', 0); G3 = s._pecho()[1]; d = qrot(G3, np.broadcast_to(Z_, (s.n, 3))); yp = np.degrees(np.unwrap(np.arctan2(d[:, 0], d[:, 2]))); di = (c[:, 0] - yp + 180) % 360 - 180; y = np.radians(yp + suaviza(np.clip(di, -afloja, afloja), .050 * s.fps, s.bucle)); i = s.e.i['Head']; k = s.e.i['neck_01']; g = lambda e, a: np.stack([qeje(e, b) for b in a]); Q = qmul(g(Y_, y), qmul(g(X_, np.radians(-c[:, 1])), qmul(g(Z_, np.radians(-c[:, 2])), np.broadcast_to(s.Q0[i], (s.n, 4)))))
        if getattr(s, 'del_pecho', None): Qp_ = qmul(G3, qmul(g(Y_, np.radians(c[:, 0])), qmul(g(X_, np.radians(-c[:, 1])), qmul(g(Z_, np.radians(-c[:, 2])), np.broadcast_to(s.Q0[i], (s.n, 4)))))); Q = qslerp(Qp_, np.where((Qp_ * Q).sum(1, keepdims=True) < 0, -Q, Q), sm(*s.del_pecho, s.t))      # tendido, la cabeza va con el pecho; ya de pie, mira
        _, q = s.mundo(); de = qmul(Q, qinv(q[:, i])); de = np.where(de[:, 3:] < 0, -de, de); s.orienta('neck_01', qmul(qslerp(np.tile([0, 0, 0, 1.0], (s.n, 1)), de, np.full(s.n, .45)), q[:, k])); s.orienta('Head', Q); return s
    def arma(s):
        s.cadera(); s.brazos(); s.piernas(); s.cara_a(); return s
    def listo(s, nombre, cuelga=True, vel=0.0, piso_tela=.012, cierra=0, **ev):
        """Lo de todos: la boca cerrada, los párpados, el giro de la muñeca repartido en el antebrazo, y lo que cuelga con su peso."""
        s.tuerce('quijada', X_, CIERRA + 20 * (s.canal('boca')[:, 0] + s.mas.get('boca', 0))); s.tuerce('parpados', X_, PARPADO * np.clip(s.canal('ojos')[:, 0] + s.mas.get('ojos', 0), -.25, 1)); s.alisa().muneca()
        O = super().listo(nombre, vel=vel, cuelga=(CUELGA, CAPSULAS) if cuelga else None, piso_tela=piso_tela, cierra=cierra or 4, **ev); mal = []
        if getattr(s, 'tela', None): O['tela'] = s.tela
        if getattr(s, 'sujeta', None) is not None: collar_en_mano(s, O, s.sujeta)
        for l in 'lr':
            if s.pie_fuera[l][s.clavado[l]].max(initial=0) > .006: j = int(np.argmax(s.pie_fuera[l] * s.clavado[l])); mal.append(f'el pie {l} no llega ({s.pie_fuera[l][j] * 100:.1f} cm en {j / s.fps:.2f})')
            if s.fuera[l].max() > .035: j = int(np.argmax(s.fuera[l])); mal.append(f'la mano {l} no llega ({s.fuera[l][j] * 100:.0f} cm en {j / s.fps:.2f})')
        if mal: print('   ', nombre, '|', '; '.join(mal))
        return O
    def muneca(s, parte=.55):
        """El antebrazo toma parte del giro de la mano: si no, la muñeca se estrangula. El giro se sigue de largo (nunca salta de media vuelta para un lado a media vuelta para el otro)."""
        for l in 'lr':
            h, a = s.e.i[f'hand_{l}'], s.e.i[f'lowerarm_{l}']; de = qmul(s.q[:, h], qinv(s.e.q[h])); g = np.unwrap(2 * np.arctan2(de[:, 1], de[:, 3])); g -= H2 * round(float(np.median(g)) / H2); q = ejes(np.broadcast_to(Y_, (s.n, 3)), np.clip(suaviza(g * parte, .050 * s.fps, s.bucle), -2.0, 2.0)); s.q[:, a] = qmul(s.q[:, a], q); s.q[:, h] = qmul(qinv(q), s.q[:, h])
        return s
    def coyuntura(s, padre, cadena, seg):
        """El codo o la rodilla gira alrededor de la línea que va del hombro a la mano (de la cadera al pie) sin saltos: se mide su giro llevando la misma marca de cuadro a cuadro y se alisa. La mano y el pie no se mueven."""
        ia, ib, ic = (s.e.i[k] for k in cadena); ip = s.e.i[padre]; T, Q = s.mundo(); Qc = Q[:, ic].copy(); inv = qinv(qmul(Q[:, ip], qinv(s.Q0[ip]))); eje = u_(T[:, ic] - T[:, ia]); o = T[:, ib] - T[:, ia]; e_, o_ = qrot(inv, eje), qrot(inv, o - eje * (o * eje).sum(1, keepdims=True)); m = np.zeros((s.n, 3)); m[0] = u_(np.cross(e_[0], [.31, .22, .92]))
        for i in range(1, s.n): v = m[i - 1]; c = np.cross(e_[i - 1], e_[i]); k = float(e_[i - 1] @ e_[i]); v = v + np.cross(c, v) + np.cross(c, np.cross(c, v)) / max(1 + k, 1e-3); m[i] = u_(v - e_[i] * (v @ e_[i]))
        fi = np.unwrap(np.arctan2((o_ * np.cross(e_, m)).sum(1), (o_ * m).sum(1))); w = np.linalg.norm(o_, axis=1) ** 2 + 1e-6; ra = np.linspace(0, fi[-1] - fi[0], s.n) if s.bucle else 0; k = seg * s.fps; nu = suaviza((fi - ra) * w, k, s.bucle) / suaviza(w, k, s.bucle) + ra; Qa = qmul(ejes(eje, nu - fi), Q[:, ia]); s.q[:, ia] = qmul(qinv(Q[:, s.e.p[ia]]), Qa); s.q[:, ic] = qmul(qinv(s.mundo()[1][:, ib]), Qc); return s
    def alisa(s):
        for l in 'lr': s.coyuntura('spine_03', (f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}'), .045); s.coyuntura('pelvis', (f'thigh_{l}', f'calf_{l}', f'foot_{l}'), .030)
        return s
def collar_en_mano(m, O, k):
    """El collar que tiene agarrado va con el pecho (`k`: cuánto se mueve todavía de lo que colgaba solo); la borla, debajo de la mano, sigue suelta."""
    a, b, c = (m.e.i[f'cuelga_cuentas_{j}'] for j in (1, 2, 3)); q = np.array(O['q'], float); Q = m.e.mundo(q, O['r'])[1]
    for h in (a, b): r = np.broadcast_to(m.e.q[h], (m.n, 4)); x = q[:, h]; q[:, h] = qslerp(r, np.where((r * x).sum(1, keepdims=True) < 0, -x, x), np.full(m.n, k))
    Q2 = m.e.mundo(q, O['r'])[1]; q[:, c] = qmul(qinv(Q2[:, b]), Q[:, c]); O['q'] = qseguido(qnor(q)); return O
def rodea(t, T, v, sd, R=.28):
    """La mano nunca pasa por encima de la coyuntura del hombro (ahí el brazo daría la vuelta de un cuadro al otro): donde el camino entre dos momentos se le arrima, hace un arco por delante y por fuera. En los momentos escritos no cambia nada."""
    s = np.zeros_like(v); d = np.linalg.norm(v, axis=1)
    for a, b in zip(T, T[1:]):
        k = np.where((t >= a - 1e-9) & (t <= b + 1e-9))[0]
        if len(k) < 4: continue
        m = k[int(np.argmin(d[k]))]; r = min(R, .96 * d[k[0]], .96 * d[k[-1]])
        if m in (k[0], k[-1]) or d[m] >= r: continue
        ta = u_(v[min(m + 1, k[-1])] - v[max(m - 1, k[0])]); c = v[m] - ta * (v[m] @ ta); n = c + n3(.05 * sd, -.02, .06); n = u_(n - ta * (n @ ta)); q = float(c @ n); A = -q + math.sqrt(max(q * q + r * r - float(v[m] @ v[m]), 0)); w = np.where(t[k] <= t[m], .5 * (t[k] - a) / max(t[m] - a, 1e-6), .5 + .5 * (t[k] - t[m]) / max(b - t[m], 1e-6)); s[k] += n * (A * np.sin(np.pi * np.clip(w, 0, 1)) ** 2)[:, None]
    return s
def suaviza(x, k, bucle=False):
    """Promedio de campana sobre los cuadros (`k`: el ancho, en cuadros). En un bucle da la vuelta."""
    from scipy.ndimage import gaussian_filter1d as gf
    if bucle: y = gf(x[:-1], k, axis=0, mode='wrap'); return np.concatenate([y, y[:1]])
    return gf(x, k, axis=0, mode='nearest')
def ejes(e, a): """Un giro por cuadro: su eje y su ángulo."""; h = np.asarray(a, float)[:, None] / 2; return np.concatenate([e * np.sin(h), np.cos(h)], 1)
def pecho_guardia(p):
    """Dónde queda el pecho en la guardia: de ahí se dicen las manos `J`."""
    if not hasattr(p, '_pg'): m = Kata(p, .1, [(0, {})], 10); m.cadera(); T3, G3 = m._pecho(); p._pg = (T3[0], G3[0])
    return p._pg
def f_rot(y): c, s_ = math.cos(y), math.sin(y); return np.array([[c, 0, s_], [0, 1, 0], [-s_, 0, c]])
# lo que cuelga y contra qué choca: las puntas de la faja sobre el muslo, el collar sobre el pecho
CUELGA = dict(cuelga_faja_a=dict(n=3, dureza=.018, freno=3.2, radio=.020, tope=-.03, pesa=1.15, vmax=2.6), cuelga_faja_b=dict(n=4, dureza=.018, freno=3.0, radio=.018, tope=-.03, pesa=1.15, vmax=2.8), cuelga_cuentas=dict(n=3, dureza=.30, freno=6.0, radio=.014, punta=.075, tope=.05, pesa=1.0, vmax=2.2))
CAPSULAS = [('thigh_l', 'calf_l', .108), ('thigh_r', 'calf_r', .108), ('calf_l', 'foot_l', .085), ('pelvis', 'spine_01', .118), ('spine_01', 'spine_02', .108), ('spine_02', 'spine_03', .112), ('spine_03', 'neck_01', .100)]

# ================================================================ andar: el pie pisa y no se mueve ni un pelo; todo lo demás sale del peso
class Marcha(Kata):
    """Un ciclo de caminar o de correr. `v`: metros por segundo. `vuelo`: por dónde pasa el pie en el aire [(0 a 1, z de la bola, alza, talón, borde)]; lo que pisa va parejo hacia atrás. La derecha pisa en 0 y la izquierda en 0,5."""
    def __init__(s, p, T, v, apoyo, frente, vuelo, K=(), ancho=.075, gira=8, pisada=((0, -5, 10), (.12, 0, 5), (.45, 0, 0), (1, 36, 0)), rod=(.16, 0, 1), fps=30, base=None): super().__init__(p, T, list(K), fps, True, .02, base); s.v, s.ap, s.fr, s.vu, s.an, s.gi_, s.pi_, s.rod = v, apoyo, frente, vuelo, ancho, gira, pisada, rod; s.zancada = v * T * 2.19; s.vel = v
    def fase(s, l): return (s.t / s.D - (.5 if l == 'l' else 0)) % 1.0
    def piernas(s):
        s.pie_fuera, s.clavado = {}, {}; e = s.p.e; b0 = s.p.base
        for l, sd in (('l', 1), ('r', -1)):
            f_ = s.fase(l); a = s.ap; pi = f_ < a - 1e-9; w = np.clip(f_ / a, 0, 1); zp = s.fr - s.v * s.D * f_; en = lambda j: hermite(w, [q[0] for q in s.pi_], [q[j] for q in s.pi_], [''] * len(s.pi_))[:, 0]; z1 = s.fr - s.v * s.D * a
            K = [(a, z1, 0, s.pi_[-1][1], s.pi_[-1][2])] + [(a + (1 - a) * q[0], *q[1:]) for q in s.vu] + [(1.0, s.fr, 0, s.pi_[0][1], s.pi_[0][2])]; T_, V_ = [q[0] for q in K], np.array([q[1:] for q in K], float); T2 = [a - .02] + T_ + [1.02]; V2 = np.concatenate([[V_[0] + [s.v * s.D * .02, 0, -1.5, 0]], V_, [V_[-1] - [s.v * s.D * .02, 0, 0, 0]]]); vv = hermite(f_, T2, V2, [''] * len(T2))
            z, al, ta, bo = (np.where(pi, x, vv[:, j]) for j, x in enumerate((zp, 0 * zp, en(1), en(2)))); al = al + np.where(ta < 0, (.20 * e) * np.sin(np.radians(-ta)), 0); un = np.ones(s.n); fd, tob = s._apoyo(np.stack([un * s.an * sd, z, un * s.gi_ * sd, ta, bo, al], 1)); g, b = np.radians(ta), np.radians(bo * sd); fr = fd * np.cos(g)[:, None] - Y_ * np.sin(g)[:, None]; pl = fd * -np.sin(g)[:, None] - Y_ * np.cos(g)[:, None]; pl = pl * np.cos(b)[:, None] - np.cross(Y_, fd) * np.sin(b)[:, None]
            s.alcanza((f'thigh_{l}', f'calf_{l}', f'foot_{l}'), tob, u_(n3(s.rod[0] * sd, s.rod[1], s.rod[2]))); z_ = u_(fr); y = u_(-pl - z_ * (-pl * z_).sum(1, keepdims=True)); x_ = np.cross(y, z_); s.orienta(f'foot_{l}', qmul(np.stack([cu.qdem(r_) for r_ in np.stack([x_, y, z_], -1)]), b0.mundo()[1][b0.i[f'foot_{l}']])); s.q[:, s.e.i[f'ball_{l}']] = qmul(np.broadcast_to(b0.q[b0.i[f'ball_{l}']], (s.n, 4)), qeje(X_, np.radians(np.clip(ta, 0, 60) * .9) * np.where(pi, 1, np.clip(1 - (f_ - a) / .12, .15, 1)))); s.pie_fuera[l] = np.linalg.norm(s.hueso(f'foot_{l}') - tob, axis=1); s.clavado[l] = pi
        s.puestos = True; return s
def onda1(u, amp, fase=0.0, n=1): return amp * np.cos(H2 * (n * u - fase))
def flojo(m, l, cae=0.0, pulgar=(-.55, .45, .75)):
    """La mano que cuelga sigue al antebrazo, con la muñeca que se le cae un poco (`cae`: grados por cuadro). El pulgar, hacia `pulgar`."""
    T, _q = m.mundo(); i = m.e.i; sd = 1 if l == 'l' else -1; f_ = u_(T[:, i[f'hand_{l}']] - T[:, i[f'lowerarm_{l}']]); la = u_(np.cross(f_, Z_)); c = np.radians(np.broadcast_to(cae, (m.n,)))[:, None]; f2 = u_(f_ * np.cos(c) + np.cross(la, f_) * np.sin(c)); m.orienta(f'hand_{l}', qseguido(np.array([punto_mano(a, n3(pulgar[0] * sd, *pulgar[1:])) for a in f2]))); return m
def otra_vez(m, k=2):
    """El mismo ciclo `k` veces seguidas en un clip: para que lo de arriba (el aire, la mirada, las cuentas) dure más que un paso."""
    o = Marcha(m.p, m.D * k, m.v, m.ap, m.fr, m.vu, fps=m.fps, base=m.base); n = m.n - 1; j = np.arange(o.n) % n; o.fps = m.fps; o.q, o.r = m.q[j].copy(), m.r[j].copy(); o.q[-1], o.r[-1] = o.q[0], o.r[0]; o.mas = {}; o.pie_fuera, o.clavado, o.fuera = ({l: q[j] for l, q in d.items()} for d in (m.pie_fuera, m.clavado, m.fuera)); o.puestos = True; o.zancada = m.zancada * k; return o
def caminar(p):
    """Como quien no tiene nada que demostrar (29 dic 2026, Rick: «el caminado del monje, muy chimbo»): derecho, los hombros sueltos, la vista adelante. Descalzo apoya la bola del pie y después el talón, sin ruido. La derecha pasa las cuentas del collar, una por paso, y la izquierda
    acompaña. Toda la fuerza se la guarda. Dos ciclos en el clip: en ese rato toma aire una vez."""
    T, v = 1.04, 1.51; base = dict(pel=(0, -.009, .022), cad=(0, .5, 0), tor=(0, -5.0, 0), cab=(0, 1, 0), hl=(-3, -2), hr=(-1, 2), ml=Mn((.276, .858, .040), (.02, -.98, .18), (-.35, .25, .90), (.30, -.40, -.95)), mr=Mn((-.128, 1.176, .196), (.84, .34, .20), (-.22, .92, .20), (-.46, -1.0, -.16)), dl=(.12, .1), dr=(.66, .30, .74))
    m = Marcha(p, T, v, .57, .462, ((.12, -.415, .048, 60, 0), (.36, -.12, .080, 50, 0), (.62, .235, .056, 27, 2), (.85, .468, .026, 15, 5)), ancho=.070, gira=8, pisada=((0, 14, 7), (.10, 9, 5), (.24, 1, 2), (.34, 0, 0), (.50, 4, 0), (.67, 15, 0), (.84, 30, 0), (1, 54, 0)), rod=(.12, 0, 1), base=base); u = m.t / T; c = lambda a, f_, n=1: onda1(u, a, f_, n)      # (la derecha pisa en 0: el peso está sobre ella en 0,3)
    m.mas = dict(pel=np.stack([-c(.019, .30), c(.0215, .60, 2), c(.007, .12, 2)], 1), cad=np.stack([c(6.5, .99), c(1.0, .10, 2), c(3.4, .14)], 1), tor=np.stack([-c(12.5, .02), c(1.2, .22, 2), -c(4.4, .17)], 1), cab=np.stack([c(1.0, .02), c(.7, .2, 2), 0 * u], 1), hl=np.stack([0 * u, c(5, .02)], 1), hr=np.stack([0 * u, -c(2, .02)], 1))
    b = np.cos(H2 * (u - .03)); m.mas['ml'] = np.stack([-.034 * np.maximum(b, 0) + .006, .040 * np.maximum(b, 0) ** 1.4 + .012 * np.maximum(-b, 0), .150 * b + .018], 1); m.arma(); flojo(m, 'l', c(9, .20) - 4); m = otra_vez(m); u = m.t / T; f_ = respira2(u / 2)
    m.gira('spine_02', X_, -1.0 * f_); m.gira('spine_03', X_, -1.4 * f_); m.gira('Head', X_, 1.9 * f_); [m.gira(f'clavicle_{l}', Z_, q * 1.8 * f_) for l, q in (('l', 1), ('r', -1))]; m.gira('neck_01', Y_, 1.6 * np.sin(np.pi * u)); m.gira('Head', Y_, 2.4 * np.sin(np.pi * u - .35))
    k = (u * 2 + .30) % 1; pa = onda(k, (0, 0), (.42, 1), (.56, 1), (.86, 0)); G3 = m._pecho()[1]; h = m.hueso('hand_r'); m.mano('r', h + qrot(G3, np.stack([.004 * pa, -.013 * pa, .003 * pa], 1)), qrot(G3, np.broadcast_to(n3(-.46, -1.0, -.16), (m.n, 3)))); q = m.mundo()[1][:, m.e.i['hand_r']]; m.orienta('hand_r', qmul(ejes(qrot(G3, np.broadcast_to(X_, (m.n, 3))), np.radians(-5 * pa)), q)); m.tuerce('dedo_r_3', Z_, 26 * pa); m.tuerce('dedo_r_1', Z_, 9 * pa); m.tuerce('dedo_r_2', Z_, 12 * pa); m.hecho = True; m.tela = dict(falda=dict(forma=3, freno=3.0, pesa=.92, aire=(1, 1.1, 1.4), golpe=3.0, cae=.06, ciclos=2, corte=((.25, .06, 0), (.75, .06, 0))), capa=dict(forma=2.6, aire=(0, 0, 1.5), ciclos=2)); m.sujeta = .22; return m
def respira2(u): u = u % 1.0; return np.where(u < .42, .5 - .5 * np.cos(np.pi * u / .42), .5 + .5 * np.cos(np.pi * (u - .42) / .58))
def correr(p):
    """Inclinado, los codos pegados, la zancada larga y rasante, casi sin rebote: parece que el piso le pasa por debajo."""
    T, v = .72, 2.40; base = dict(pel=(0, -.070, .030), cad=(0, 13, 0), tor=(0, 13, 0), cab=(0, 0, 0), ml=Mn((.205, 1.030, .17), (-.18, .10, .98), (-.35, .92, .10), (.35, -.55, -1)), mr=Mn((-.205, 1.030, .17), (.18, .10, .98), (.35, .92, .10), (-.35, -.55, -1)), dl=(.80, .6), dr=(.80, .6))
    m = Marcha(p, T, v, .37, .250, ((.13, -.53, .125, 74, 0), (.36, -.27, .270, 82, 0), (.62, .17, .235, 34, 0), (.84, .42, .105, 2, 4), (.95, .33, .025, -5, 6)), ancho=.045, gira=3, pisada=((0, -5, 7), (.14, 0, 4), (.40, 3, 0), (.72, 22, 0), (1, 58, 0)), rod=(.06, 0, 1), fps=40, base=base); u = m.t / T; c = lambda a, f_, n=1: onda1(u, a, f_, n)
    m.mas = dict(pel=np.stack([-c(.012, .18), -c(.020, .17, 2), c(.012, .02, 2)], 1), cad=np.stack([c(13, .90), c(2.0, .06, 2), -c(5.5, .16)], 1), tor=np.stack([-c(27, .93), c(2.2, .14, 2), c(6.5, .19)], 1), cab=np.stack([c(1.5, .92), c(1.2, .2, 2), 0 * u], 1), hl=np.stack([c(2, .45), c(8, .97)], 1), hr=np.stack([c(2, .95), -c(8, .97)], 1))
    for l, f0 in (('l', .97), ('r', .47)): sd = 1 if l == 'l' else -1; b = np.cos(H2 * (u - f0)); m.mas['m' + l] = np.stack([sd * (-.070 * np.maximum(b, 0) - .020 * np.minimum(b, 0)), .145 * np.maximum(b, 0) + .075 * np.minimum(b, 0), .205 * b + .01], 1)
    return m
def quieto(p, D=3.4, fps=24):
    """La guardia que respira: el aire baja al vientre, el peso va y vuelve entre los dos pies y las manos no se quedan quietas."""
    m = Kata(p, D, [(0, {})], fps, True); u = m.t / D; f_ = np.where(u < .42, .5 - .5 * np.cos(np.pi * u / .42), .5 + .5 * np.cos(np.pi * (u - .42) / .58)); c = lambda a, f0, n=1: onda1(u, a, f0, n); m.f_ = f_
    m.mas = dict(pel=np.stack([c(.012, .30), -.010 + .013 * f_, c(.014, .55)], 1), cad=np.stack([c(1.6, .35), -1.0 * f_, c(.9, .30)], 1), tor=np.stack([-c(1.8, .45), -3.2 * f_, -c(.8, .36)], 1), hl=np.stack([3.0 * f_, 0 * u], 1), hr=np.stack([3.0 * f_, 0 * u], 1), ml=np.stack([c(.010, .10, 2), .012 * (f_ - .5) + c(.010, .35, 1), c(.016, .60)], 1), mr=np.stack([c(.007, .55, 2), .010 * (f_ - .5) + c(.009, .75), c(.011, .15)], 1), dl=np.stack([c(.16, .20), c(.10, .3), c(.18, .14)], 1), dr=np.stack([c(.06, .7), c(.05, .7), c(.07, .64)], 1)); return m

# ================================================================ pegar
def atacar_1(p):
    """Jab, cruzado y gancho al cuerpo."""
    BL = (0, 1.395, 1.35); J1, J2 = E_('l', BL, .99, 12), E_('l', BL, .965, 12); C1, C2 = E_('r', BL, .995, 6), E_('r', BL, .965, 6)
    K = [(0, {}),
         (.085, dict(cad=(-31, 5, 0), tor=(-8, 6, -2), pel=(-.022, -.074, -.012), ml=Mn((.150, 1.235, .285), (-.10, .62, .78), (-.62, .55, -.40), (.70, -.8, -.3)), mr=Mn((-.120, 1.190, .230), (.22, .80, .55), (.70, .20, -.55), (-.62, -1, -.1)), dl=(.7, .6))),
         (.170, dict(cad=(-34, 6, 0), tor=(-17, 7, 2), pel=(.012, -.076, .058), ml=J1, mr=Mn((-.090, 1.265, .185), (.18, .90, .42), (.80, .05, -.55), (-.70, -.9, -.1)), dl=(1, 1), dr=(1, 1), hl=(5, 10), pl=P(.128, .335, 6), pr=P(-.158, -.120, -48, 14)), 'g'),
         (.205, dict(ml=J2, cad=(-33, 6, 0))),
         (.300, dict(cad=(-30, 6, -1), tor=(-13, 8, -3), pel=(-.018, -.080, .030), ml=Mn((.120, 1.300, .330), (-.20, .80, .52), (-.80, .20, -.50), (.60, -1, -.1)), mr=Mn((-.165, 1.235, .110), (.10, .55, .83), (.86, .30, -.30), (-.80, -.6, -.4)), dl=(.6, .5), hl=(0, 0))),
         (.415, dict(cad=(14, 8, 2), tor=(25, 9, 3), pel=(.036, -.078, .098), ml=Mn((.088, 1.330, .235), (-.10, .92, .32), (-.86, .02, -.50), (.66, -.9, -.1)), mr=C1, dr=(1, 1), hr=(4, 13), pr=P(-.158, -.120, 4, 40)), 'g'),
         (.450, dict(mr=C2, cad=(15, 8, 2), tor=(26, 9, 3))),
         (.560, dict(cad=(22, 9, 7), tor=(22, 15, 13), pel=(.074, -.140, .078), ml=Mn((.330, 1.020, .120), (.10, .10, .99), (-.55, .78, -.10), (.80, -.35, -.75)), mr=Mn((-.060, 1.290, .330), (.10, .90, .42), (.90, -.05, -.40), (-.60, -1, 0)), dl=(1, 1), hr=(0, 0), pr=P(-.158, -.120, -10, 26))),
         (.668, dict(cad=(-26, 9, -3), tor=(-40, 12, -5), pel=(.000, -.115, .110), ml=nudillo('l', (-.055, 1.130, .480), (-.86, .22, .46), 40, (.75, -.10, -.80)), mr=Mn((-.120, 1.270, .190), (.15, .92, .36), (.84, .02, -.52), (-.66, -1, 0)), hl=(0, 12), pl=P(.128, .335, -26, 26)), 'g'),
         (.710, dict(cad=(-29, 9, -4), tor=(-43, 12, -5), ml=nudillo('l', (-.085, 1.140, .480), (-.90, .22, .38), 40, (.75, -.10, -.80)))),
         (.860, dict(cad=(-26, 6, -1), tor=(-14, 9, -1), pel=(-.012, -.080, .050), ml=Mn((.105, 1.190, .330), (-.22, .72, .62), (-.72, .24, -.52), (.62, -1, -.12)), hl=(0, 0), pl=P(.128, .335, 6, 4))),
         (1.02, GUARDIA)]
    return Kata(p, 1.02, K, 45)
ATACA = dict(golpe=.170, golpe_2=.415, golpe_3=.668)

# ---------------------------------------------------------------- las posturas que se repiten
GI, GD, PI, PD = (GUARDIA[k] for k in ('ml', 'mr', 'pl', 'pr')); BL, BC = (0, 1.395, 1.35), (0, 1.140, 1.30)
CHI, CHD = Mn((.095, 1.320, .275), (-.12, .90, .35), (-.86, .02, -.50), (.66, -.9, -.1)), Mn((-.100, 1.290, .215), (.15, .92, .36), (.84, .02, -.52), (-.66, -1, 0))              # la mano al mentón
CAI, CAD = Mn((.215, .985, -.040), (-.04, .02, 1), (1, .05, 0), (.35, -.25, -1)), Mn((-.215, .985, -.040), (.04, .02, 1), (-1, .05, 0), (-.35, -.25, -1))                          # el puño cargado en la cadera, la palma arriba
def espejo(m): return np.asarray(m, float) * np.array([-1, 1, 1] * 4)
def atacar_2(p):
    """El codo que cruza, el revés y la patada baja."""
    K = [(0, {}),
         (.080, dict(cad=(-36, 5, 0), tor=(-17, 6, -2), pel=(-.022, -.080, -.018), ml=J(CHI), mr=Mn((-.190, 1.215, .085), (.25, .55, .80), (.80, .35, -.45), (-.85, -.30, -.55)), dl=(.2, .1), dr=(1, 1), pr=P(-.158, -.120, -50, 2))),
         (.170, dict(cad=(18, 8, 3), tor=(39, 8, 4), pel=(.036, -.088, .118), mr=Mn((.100, 1.345, .350), (.62, .05, -.78), (-.78, 0, -.62), (-.10, .30, 1)), ml=Mn((.150, 1.255, .300), (-.55, .75, .35), (-.55, -.10, -.83), (.8, -.8, -.2)), hr=(10, 6), pr=P(-.158, -.120, 10, 42)), 'g'),
         (.210, dict(cad=(20, 8, 3), tor=(42, 8, 4), mr=Mn((.120, 1.340, .335), (.62, .05, -.78), (-.78, 0, -.62), (-.05, .30, 1)))),
         (.310, dict(cad=(14, 7, 1), tor=(33, 6, 3), pel=(.030, -.092, .098), ml=Mn((-.090, 1.285, .400), (-.92, .15, .30), (.05, .95, -.25), (.35, -.35, 1)), mr=Mn((-.060, 1.250, .260), (.35, .80, .45), (.80, .10, -.55), (-.70, -.9, -.1)), dl=(1, 1), hr=(0, 0))),
         (.372, dict(ml=Mn((.060, 1.370, .440), (-.45, .10, .88), (.0, .99, -.1), (.8, -.45, .5))), 'l'),
         (.415, dict(cad=(-26, 6, -2), tor=(-26, 4, -5), pel=(.008, -.072, .080), ml=E_('l', (.16, 1.450, 1.30), .97, 78, (.5, -.8, -.2)), mr=Mn((-.170, 1.170, .100), (.10, .50, .86), (.86, .30, -.30), (-.80, -.5, -.6)), hl=(4, 8), pr=P(-.158, -.120, -34, 12)), 'g'),
         (.450, dict(cad=(-28, 6, -2), tor=(-28, 4, -5), ml=E_('l', (.20, 1.450, 1.30), .95, 78, (.5, -.8, -.2)))),
         (.545, dict(cad=(6, 2, -5), tor=(-8, 3, -4), pel=(.066, -.058, .062), ml=Mn((.110, 1.330, .420), (-.15, .90, .40), (-.86, .02, -.50), (.66, -.9, -.1)), mr=Mn((-.260, 1.120, .120), (.05, .10, 1), (.60, .75, 0), (-.80, -.5, -.6)), hl=(0, 0), pl=P(.128, .270, 28, 8), pr=A((-.150, .360, .040), (.20, -.80, .55), (-.55, -.45, -.65), (.15, .35, 1)))),
         (.665, dict(cad=(62, -8, -9), tor=(4, -5, -9), pel=(.074, -.056, .070), pr=A((.080, .435, .775), (.25, -.40, .88), (-1, .1, -.15), (.75, .20, .62)), mr=Mn((-.440, 1.000, .000), (-.45, -.60, .30), (.50, .10, .85), (-.6, -.3, -.8)), ml=J(CHI), pl=P(.128, .270, 64, 20)), 'g'),
         (.700, dict(cad=(66, -8, -9), pr=A((.120, .430, .755), (.30, -.40, .86), (-1, .1, -.25), (.80, .20, .56)))),
         (.810, dict(cad=(24, 0, -4), tor=(-4, 4, -4), pel=(.055, -.060, .045), pr=A((-.090, .350, .260), (.10, -.70, .70), (-.45, -.60, -.66), (.35, .35, .9)), mr=Mn((-.300, 1.060, .100), (.10, .10, .98), (.55, .80, 0), (-.80, -.5, -.6)), pl=P(.128, .270, 40, 8))),
         (.930, dict(cad=(-16, 4, 0), tor=(-3, 7, 0), pel=(.002, -.075, .018), pr=P(-.158, -.120, -40, 12), ml=J(GI), mr=J(GD), pl=P(.128, .270, 14, 0))),
         (1.080, GUARDIA)]
    return Kata(p, 1.08, K, 45)
def atacar_3(p):
    """El cruzado, la rodilla con el agarre y el talón que da la vuelta entera."""
    fin = {**GUARDIA, 'cad': (336, 4, 0), 'pl': P(.128, .270, 372), 'pr': P(-.158, -.120, 314, 6)}
    K = [(0, {}),
         (.085, dict(cad=(-35, 5, 0), tor=(-16, 6, -2), pel=(-.022, -.080, -.016), mr=Mn((-.170, 1.235, .110), (.10, .55, .83), (.86, .30, -.30), (-.80, -.6, -.4)), ml=Mn((.110, 1.340, .430), (-.12, .85, .50), (-.86, .02, -.50), (.66, -.9, -.1)), dl=(-.6, -.3), dr=(1, 1))),
         (.180, dict(cad=(16, 8, 2), tor=(28, 9, 3), pel=(.036, -.080, .102), mr=E_('r', BL, .995, 6), ml=J(CHI), hr=(4, 12), dl=(.8, .7), pr=P(-.158, -.120, 4, 42)), 'g'),
         (.215, dict(cad=(17, 8, 2), tor=(29, 9, 3), mr=E_('r', BL, .965, 6))),
         (.325, dict(cad=(8, 4, 2), tor=(6, 9, 0), pel=(.082, -.048, .105), mr=Mn((-.110, 1.450, .610), (.10, .30, .94), (.80, .55, -.10), (-.7, -.8, 0)), ml=Mn((.120, 1.450, .610), (-.10, .30, .94), (-.80, .55, -.10), (.7, -.8, 0)), dl=(.2, .1), dr=(.2, .1), hr=(0, 0), pr=A((-.140, .330, .020), (.05, -.85, .50), (-.10, -.50, -.86), (-.05, .4, 1)))),
         (.430, dict(cad=(12, -16, 4), tor=(4, 8, 0), pel=(.084, .000, .170), pr=A((-.050, .690, .270), (.0, -.92, .38), (0, -.38, -.92), (.05, 1, .85)), mr=Mn((-.120, 1.090, .440), (.10, -.25, .96), (.85, .50, 0), (-.8, -.5, -.3)), ml=Mn((.130, 1.090, .440), (-.10, -.25, .96), (-.85, .50, 0), (.8, -.5, -.3)), dl=(.9, .8), dr=(.9, .8), pl=P(.128, .270, 18, 20)), 'g'),
         (.470, dict(cad=(14, -15, 4), pel=(.084, -.004, .172))),
         (.580, dict(cad=(100, 4, 0), tor=(24, 4, 0), pel=(-.020, -.070, .150), pr=P(-.060, .170, 78, 10), ml=Mn((.120, 1.190, .160), (-.9, .2, .2), (.1, .95, .1), (.6, -1, -.2)), mr=Mn((-.02, 1.220, .330), (.7, .5, .2), (.1, .5, -.8), (-.4, -1, .2)), dl=(1, 1), dr=(1, 1), pl=P(.128, .270, 96, 34))),
         (.655, dict(cad=(178, 8, 4), tor=(26, -10, 0), pel=(-.045, -.040, .140), pl=H((.240, -.360, -.180), (-.60, -.60, -.30), (.2, -.5, -.8), (-.5, -.5, -.6)), pr=P(-.060, .170, 150, 26))),
         (.722, dict(cad=(238, 14, 10), tor=(20, -22, 6), pel=(-.050, -.036, .110), pl=H((-.020, .270, .745), (-.85, .48, .15), (.20, -.10, 1), (-.80, .20, -.20)), pr=P(-.060, .170, 212, 28), ml=Mn((.300, 1.260, .180), (.8, .2, .3), (0, .9, -.2), (.6, -.8, -.2)), mr=Mn((-.300, 1.180, -.120), (-.4, .2, -.9), (.2, .95, 0), (-.8, -.6, 0))), 'g'),
         (.790, dict(cad=(280, 10, 6), tor=(8, -14, 6), pel=(-.040, -.050, .085), pl=H((.560, .060, .420), (-.30, .10, .95), (.60, -.70, .2), (.3, .3, .8)), pr=P(-.060, .170, 262, 20))),
         (.900, dict(cad=(322, 6, 0), tor=(-4, 6, 0), pel=(-.004, -.105, .030), pl=P(.128, .270, 366, 0), ml=Mn((.170, 1.180, .360), (-.16, .70, .66), (-.72, .20, -.52), (.62, -1, -.12)), mr=Mn((-.150, 1.080, .200), (.30, .60, .66), (.60, .42, -.52), (-.62, -1, -.18)), dl=(0, 0), pr=P(-.060, .170, 300, 10))),
         (1.010, dict(cad=(335, 5, 0), tor=(-3, 8, 0), pel=(-.016, -.082, .010), pr=P(-.158, -.120, 312, 8))),
         (1.160, fin)]
    return Kata(p, 1.16, K, 45)
def puno_a(p):
    """Dos cortos (al cuerpo y a la cara) y el derecho que sale de la cadera."""
    K = [(0, {}),
         (.070, dict(cad=(-34, 6, 0), tor=(-14, 9, 0), pel=(-.012, -.088, -.010), mr=Mn((-.180, 1.080, .080), (.08, .20, .97), (.80, .55, 0), (-.7, -.6, -.5)), ml=J(CHI), dl=(.9, .8), dr=(1, 1))),
         (.160, dict(cad=(6, 11, 2), tor=(18, 15, 3), pel=(.030, -.115, .085), mr=E_('r', BC, .90, 20), pr=P(-.158, -.120, -14, 30)), 'g'),
         (.195, dict(mr=E_('r', BC, .86, 20))),
         (.290, dict(cad=(8, 8, 2), tor=(18, 9, 2), pel=(.024, -.090, .060), ml=Mn((.165, 1.230, .165), (.02, .45, .88), (-.86, .30, .20), (.75, -.6, -.4)), mr=Mn((-.150, 1.090, .180), (.15, .30, .94), (.4, .8, -.2), (-.7, -.7, -.3)))),
         (.400, dict(cad=(-24, 8, -1), tor=(-22, 9, -2), pel=(.008, -.080, .078), ml=E_('l', BL, .93, 18), mr=J(CAD), hl=(4, 8), pr=P(-.158, -.120, -40, 10)), 'g'),
         (.430, dict(ml=E_('l', BL, .90, 18))),
         (.540, dict(cad=(-52, 11, -4), tor=(-32, 9, -6), pel=(-.034, -.150, -.045), ml=Mn((.055, 1.360, .560), (-.10, .92, .38), (-.92, -.05, -.38), (.6, -.9, 0)), mr=Mn((-.235, .960, -.130), (.06, -.05, 1), (-1, .05, 0), (-.35, -.15, -1)), dl=(-.9, -.4), hl=(0, 0), pr=P(-.158, -.120, -54, 0), pl=P(.128, .270, 14, 6))),
         (.668, dict(cad=(24, 9, 3), tor=(36, 13, 4), pel=(.046, -.118, .165), mr=E_('r', (0, 1.345, 1.40), 1.0, 0), ml=J(CAI), dl=(1, 1), hr=(3, 14), pl=P(.128, .400, 6), pr=P(-.158, -.120, 14, 50)), 'g'),
         (.735, dict(cad=(26, 9, 3), tor=(38, 13, 4), pel=(.046, -.122, .168), mr=E_('r', (0, 1.340, 1.40), .985, 0))),
         (.900, dict(cad=(-8, 7, 0), tor=(4, 9, 0), pel=(.004, -.092, .060), mr=J(GD), ml=J(GI), dl=(0, 0), hr=(0, 0), pr=P(-.158, -.120, -30, 14), pl=P(.128, .400, 10))),
         (1.080, GUARDIA)]
    return Kata(p, 1.08, K, 45)
def puno_b(p):
    """El gancho corto, el que sube al mentón y el zurdo cargado con todo el lomo."""
    K = [(0, {}),
         (.070, dict(cad=(-8, 6, 3), tor=(12, 9, 6), pel=(.036, -.095, .015), ml=Mn((.320, 1.170, .150), (-.1, .35, .93), (-.3, .9, -.3), (.85, -.15, -.5)), mr=J(CHD), dl=(1, 1), dr=(1, 1))),
         (.160, dict(cad=(-36, 6, -2), tor=(-34, 7, -4), pel=(-.004, -.085, .070), ml=nudillo('l', (-.080, 1.380, .520), (-.90, .05, .42), 0, (.80, .25, -.35)), hl=(8, 8), pl=P(.128, .270, -20, 24)), 'g'),
         (.195, dict(ml=nudillo('l', (-.105, 1.375, .515), (-.92, .05, .36), 0, (.80, .25, -.35)))),
         (.290, dict(cad=(-34, 12, -3), tor=(-18, 20, -10), pel=(-.034, -.190, .040), mr=Mn((-.150, .910, .200), (.05, -.05, 1), (-.98, .1, 0), (-.5, -.5, -1)), ml=J(CHI), hl=(0, 0), pl=P(.128, .270, 6, 4), pr=P(-.158, -.120, -40, 14))),
         (.405, dict(cad=(12, -2, 4), tor=(26, -6, 8), pel=(.034, -.010, .110), mr=nudillo('r', (-.010, 1.660, .430), (.05, 1, .10), 0, (-.25, -.9, .6)), hr=(16, 6), pr=P(-.158, -.120, 0, 46)), 'g'),
         (.440, dict(mr=nudillo('r', (-.010, 1.675, .415), (.05, 1, .05), 0, (-.25, -.9, .6)), pel=(.034, -.006, .110))),
         (.550, dict(cad=(30, 10, 6), tor=(30, 12, 9), pel=(.060, -.135, .030), ml=Mn((.285, .990, -.110), (-.05, -.02, 1), (.98, .1, 0), (.4, -.1, -1)), mr=Mn((-.050, 1.400, .480), (.10, .92, .38), (.92, -.05, -.38), (-.6, -.9, 0)), dr=(-.8, -.4), hr=(0, 0), pr=P(-.158, -.120, -14, 24), pl=P(.128, .270, 24, 10))),
         (.672, dict(cad=(-46, 9, -3), tor=(-38, 12, -4), pel=(.010, -.120, .150), ml=E_('l', (0, 1.340, 1.40), 1.0, 0), mr=J(CAD), dr=(1, 1), hl=(3, 14), pl=P(.128, .385, -14, 4), pr=P(-.158, -.120, -50, 20)), 'g'),
         (.740, dict(cad=(-48, 9, -3), tor=(-40, 12, -4), ml=E_('l', (0, 1.335, 1.40), .985, 0))),
         (.900, dict(cad=(-28, 6, 0), tor=(-10, 9, 0), pel=(-.008, -.088, .060), mr=J(GD), ml=J(GI), dl=(.2, .1), hl=(0, 0), pl=P(.128, .385, 8))),
         (1.080, GUARDIA)]
    return Kata(p, 1.08, K, 45)
def puno_remate(p):
    """El más grande: dos cortos de paso, el pie que se alza, todo el cuerpo atrás y un solo derechazo que se lleva el piso por delante."""
    K = [(0, {}),
         (.060, dict(cad=(-14, 6, 0), tor=(8, 8, 0), pel=(.010, -.080, .000), ml=Mn((.180, 1.200, .150), (.02, .45, .88), (-.86, .30, .20), (.75, -.6, -.4)), dl=(1, 1), dr=(1, 1))),
         (.140, dict(cad=(-34, 7, 0), tor=(-20, 8, 0), pel=(.004, -.078, .060), ml=E_('l', BL, .93, 14), mr=J(CHD), hl=(4, 8)), 'g'),
         (.215, dict(cad=(-24, 7, 0), tor=(-8, 8, 0), ml=J(CHI), mr=Mn((-.170, 1.210, .130), (.06, .50, .86), (.86, .30, .20), (-.75, -.6, -.4)), hl=(0, 0))),
         (.300, dict(cad=(8, 8, 1), tor=(22, 10, 2), pel=(.030, -.086, .085), mr=E_('r', BC, .92, 20), pr=P(-.158, -.120, -10, 30)), 'g'),
         (.345, dict(mr=E_('r', BC, .86, 20))),
         (.480, dict(cad=(-50, -4, -6), tor=(-36, -10, -12), pel=(-.075, -.045, -.115), mr=Mn((-.330, 1.420, -.300), (-.1, .55, .75), (.55, .65, .3), (-.8, .2, -.6)), ml=Mn((.080, 1.350, .420), (-.10, .92, .38), (-.92, -.05, -.38), (.6, -.9, 0)), dl=(-1, -.5), pr=P(-.158, -.120, -58, 0), pl=A((.110, .420, .190), (.05, -.55, .83), (0, -.83, -.55), (.12, .7, 1)))),
         (.580, dict(cad=(-56, -2, -7), tor=(-40, -10, -14), pel=(-.070, -.052, -.110), mr=Mn((-.345, 1.420, -.330), (-.1, .60, .72), (.55, .65, .3), (-.8, .25, -.6)), pl=A((.115, .440, .230), (.05, -.45, .88), (0, -.88, -.45), (.12, .8, 1)))),
         (.700, dict(cad=(34, 14, 5), tor=(42, 20, 8), pel=(.050, -.205, .235), mr=E_('r', (-.02, 1.130, 1.40), 1.0, 0), ml=Mn((.330, 1.060, -.220), (.3, -.1, -.9), (0, .95, -.1), (.5, 0, -.8)), dl=(1, 1), hr=(2, 16), pl=P(.140, .500, 8), pr=P(-.158, -.120, 20, 56)), 'g'),
         (.800, dict(cad=(36, 14, 5), tor=(44, 21, 8), pel=(.050, -.215, .240), mr=E_('r', (-.02, 1.110, 1.40), .985, 0))),
         (.990, dict(cad=(-4, 8, 0), tor=(8, 10, 1), pel=(.010, -.110, .095), mr=J(GD), ml=J(GI), dl=(0, 0), hr=(0, 0), pr=P(-.158, -.120, -28, 16), pl=P(.140, .500, 10))),
         (1.120, dict(pl=P(.128, .270, 12))),
         (1.220, GUARDIA)]
    return Kata(p, 1.22, K, 45)
def rafaga(p):
    """Cinco golpes que casi no se ven: el lomo va y viene, los pies no se mueven y el último entra con el hombro."""
    K = [(0, {}), (.050, dict(cad=(-30, 7, 0), tor=(-12, 10, 0), pel=(-.004, -.092, .010), ml=J(CHI), mr=Mn((-.150, 1.200, .180), (.06, .50, .86), (.86, .30, .20), (-.75, -.6, -.4)), dl=(1, 1), dr=(1, 1)))]; t = .115
    for i, (bl, k) in enumerate(((BL, .92), (BC, .90), ((0, 1.46, 1.35), .93), ((0, 1.05, 1.3), .90))):
        d = i % 2 == 0; K += [(t, {('mr' if d else 'ml'): E_('r' if d else 'l', bl, k, 16), ('ml' if d else 'mr'): J(CHI if d else CHD), 'cad': (-2 if d else -30, 9, 0), 'tor': (22 if d else -22, 11 + 2 * (i in (1, 3)), 0), 'pel': (.016 if d else .004, -.094 - .010 * (i in (1, 3)), .070 + .008 * i), 'pr': P(-.158, -.120, -22, 26)}, 'g')]; t += .078
    K += [(t - .010, dict(cad=(-42, 10, -2), tor=(-26, 9, -3), pel=(-.012, -.118, .030), mr=J(CAD), ml=J(CHI))), (.512, dict(cad=(22, 9, 3), tor=(36, 12, 4), pel=(.044, -.100, .150), mr=E_('r', (0, 1.36, 1.4), 1.0, 0), ml=J(CAI), hr=(3, 13), pl=P(.128, .360, 6), pr=P(-.158, -.120, 12, 48)), 'g'), (.565, dict(mr=E_('r', (0, 1.355, 1.4), .98, 0), cad=(24, 9, 3), tor=(38, 12, 4))), (.720, dict(cad=(-8, 7, 0), tor=(4, 9, 0), pel=(.004, -.088, .055), mr=J(GD), ml=J(GI), dl=(0, 0), hr=(0, 0), pr=P(-.158, -.120, -30, 14), pl=P(.128, .360, 10))), (.880, GUARDIA)]
    return Kata(p, .88, K, 50)
def codo(p):
    """Desvía con el antebrazo, mete el codo al pecho con un paso y baja el otro de arriba abajo con el cuerpo entero encima."""
    K = [(0, {}),
         (.070, dict(cad=(-10, 6, 0), tor=(12, 7, 0), pel=(.012, -.080, .010), ml=Mn((-.060, 1.260, .340), (-.35, .85, .35), (-.80, -.35, .0), (.6, -1, 0)), dl=(.6, .5), dr=(1, 1), mr=J(CAD))),
         (.160, dict(cad=(-34, 6, 0), tor=(-22, 7, -2), pel=(-.006, -.085, .060), ml=Mn((.265, 1.350, .490), (.05, .96, .25), (-.30, .20, -.93), (.35, -1, .1)), dl=(1, 1), hl=(2, 4)), 'g'),
         (.200, dict(ml=Mn((.278, 1.345, .488), (.05, .96, .25), (-.30, .20, -.93), (.35, -1, .1)))),
         (.290, dict(cad=(-44, 10, -2), tor=(-24, 9, -4), pel=(-.026, -.120, .000), mr=Mn((-.180, 1.150, .020), (.10, .30, .95), (.55, .80, -.1), (-.8, .1, -.7)), hl=(0, 0), pr=P(-.158, -.120, -52, 0))),
         (.402, dict(cad=(26, 12, 3), tor=(40, 16, 5), pel=(.040, -.135, .165), mr=Mn((.060, 1.235, .440), (.62, .10, -.76), (-.76, .10, -.64), (-.08, .05, 1)), ml=Mn((.180, 1.140, .370), (-.60, .55, .55), (-.55, -.10, -.83), (.8, -.8, -.2)), dl=(-.6, -.3), hr=(4, 10), pl=P(.128, .400, 6), pr=P(-.158, -.120, 16, 48)), 'g'),
         (.445, dict(cad=(28, 12, 3), tor=(42, 16, 5))),
         (.560, dict(cad=(-6, -4, 0), tor=(-4, -12, 6), pel=(.020, .040, .110), ml=Mn((.050, 1.700, .160), (-.25, .85, -.45), (-.75, -.35, -.3), (.35, .75, .7)), mr=Mn((-.170, 1.090, .240), (.10, .15, .98), (.40, .85, 0), (-.7, -.7, -.3)), dl=(1, 1), hl=(24, 4), hr=(0, 0), pl=P(.128, .400, 8, 26), pr=P(-.158, -.120, -10, 50))),
         (.670, dict(cad=(-26, 20, -2), tor=(-20, 34, -4), pel=(.020, -.235, .140), ml=Mn((.115, 1.165, .330), (-.30, .90, -.25), (-.75, -.35, -.3), (.05, -1, .75)), hl=(-4, 8), pl=P(.128, .400, 8, 0), pr=P(-.158, -.120, -30, 40)), 'g'),
         (.740, dict(cad=(-27, 20, -2), tor=(-21, 35, -4), pel=(.020, -.245, .142))),
         (.930, dict(cad=(-22, 7, 0), tor=(-5, 12, 0), pel=(-.006, -.105, .070), ml=J(GI), mr=J(GD), dl=(0, 0), hl=(0, 0), pr=P(-.158, -.120, -42, 12), pl=P(.128, .400, 12))),
         (1.120, GUARDIA)]
    return Kata(p, 1.12, K, 45)
def palma(p):
    """Un desvío en círculo con cada mano y la doble palma que lo manda a volar."""
    ab = (-1.3, -.7); K = [(0, {}),
         (.080, dict(cad=(-14, 6, 0), tor=(10, 8, 0), pel=(.014, -.090, .000), ml=Mn((-.080, 1.120, .330), (-.65, .45, .60), (-.35, .60, -.70), (.5, -1, -.1)), mr=Mn((-.170, 1.060, .160), (.2, .6, .75), (.7, .4, -.6), (-.6, -1, -.2)), dl=ab, dr=ab)),
         (.165, dict(cad=(-34, 6, -1), tor=(-24, 7, -3), pel=(-.008, -.095, .040), ml=Mn((.270, 1.330, .380), (.30, .92, .25), (-.55, .15, -.82), (.6, -1, 0)), mr=Mn((-.120, 1.090, .280), (.45, .50, .74), (.55, .45, -.70), (-.6, -1, -.1)))),
         (.290, dict(cad=(-16, 8, 0), tor=(4, 9, 0), pel=(.000, -.105, .040), ml=Mn((.200, 1.110, .270), (.0, .45, .90), (-.60, .70, -.3), (.7, -.9, -.2)), mr=Mn((.060, 1.200, .400), (.65, .45, .60), (.35, .60, -.70), (-.5, -1, .1)))),
         (.400, dict(cad=(4, 7, 1), tor=(26, 8, 3), pel=(.020, -.100, .045), mr=Mn((-.270, 1.330, .370), (-.30, .92, .25), (.55, .15, -.82), (-.6, -1, 0)), ml=Mn((.170, 1.050, .200), (-.1, .45, .90), (-.70, .60, -.3), (.7, -.9, -.3)))),
         (.545, dict(cad=(-30, 12, 0), tor=(0, 14, 0), pel=(-.016, -.185, -.050), ml=Mn((.130, 1.010, .120), (-.05, .65, .75), (-.95, .10, -.25), (.8, -.5, -.6)), mr=Mn((-.130, 1.010, .120), (.05, .65, .75), (.95, .10, -.25), (-.8, -.5, -.6)), pr=P(-.158, -.120, -50, 0), pl=P(.128, .270, 10, 8))),
         (.668, dict(cad=(-6, 12, 0), tor=(5, 17, 0), pel=(.020, -.135, .215), ml=E_('l', (.09, 1.24, 1.4), .965, 90, (.8, -.7, -.2), (-.12, .90, .42)), mr=E_('r', (-.09, 1.24, 1.4), .965, 90, (-.8, -.7, -.2), (.12, .90, .42)), hl=(2, 14), hr=(2, 14), pl=P(.128, .440, 6), pr=P(-.158, -.120, -10, 50)), 'g'),
         (.750, dict(cad=(-6, 12, 0), tor=(5, 18, 0), pel=(.020, -.140, .222))),
         (.950, dict(cad=(-20, 7, 0), tor=(-2, 9, 0), pel=(-.004, -.090, .075), ml=J(GI), mr=J(GD), dl=(-.2, -.1), dr=(.6, .5), hl=(0, 0), hr=(0, 0), pr=P(-.158, -.120, -38, 14), pl=P(.128, .440, 12))),
         (1.140, GUARDIA)]
    return Kata(p, 1.14, K, 45)
def puno_eco(p):
    """El puño entra y se queda clavado; el cuerpo aprieta y el mismo puño pega otra vez sin haber vuelto."""
    G1 = dict(cad=(22, 9, 3), tor=(34, 12, 4), pel=(.044, -.108, .150))
    K = [(0, {}),
         (.095, dict(cad=(-46, 9, -3), tor=(-26, 8, -5), pel=(-.030, -.125, -.030), mr=J(CAD), ml=Mn((.060, 1.350, .520), (-.10, .92, .38), (-.92, -.05, -.38), (.6, -.9, 0)), dl=(-.8, -.4), dr=(1, 1))),
         (.200, dict(**G1, mr=E_('r', BL, .99, 0), ml=J(CAI), dl=(1, 1), hr=(3, 13), pl=P(.128, .370, 6), pr=P(-.158, -.120, 12, 48)), 'g'),
         (.330, dict(cad=(21, 9, 3), tor=(33, 12, 4), pel=(.044, -.112, .148), mr=E_('r', BL, .975, 0))),
         (.420, dict(cad=(12, 10, 2), tor=(18, 13, 2), pel=(.034, -.135, .110), mr=E_('r', BL, .74, 0, (-.7, -.6, -.4)))),
         (.475, dict(cad=(31, 10, 4), tor=(42, 14, 5), pel=(.052, -.118, .190), mr=E_('r', BL, 1.0, 0), pr=P(-.158, -.120, 22, 56)), 'g'),
         (.590, dict(cad=(32, 10, 4), tor=(43, 14, 5), pel=(.052, -.122, .192), mr=E_('r', BL, .985, 0))),
         (.660, dict(cad=(24, 11, 3), tor=(28, 15, 3), pel=(.044, -.140, .160), mr=E_('r', BL, .80, 0, (-.7, -.6, -.4)))),
         (.710, dict(cad=(35, 11, 4), tor=(47, 16, 6), pel=(.056, -.122, .215), mr=E_('r', BL, 1.0, 0)), 'g'),
         (.780, dict(mr=E_('r', BL, .98, 0))),
         (.960, dict(cad=(-10, 7, 0), tor=(3, 9, 0), pel=(.002, -.090, .070), mr=J(GD), ml=J(GI), dl=(0, 0), hr=(0, 0), pr=P(-.158, -.120, -32, 14), pl=P(.128, .370, 10))),
         (1.140, GUARDIA)]
    return Kata(p, 1.14, K, 45)
def rodilla(p):
    """Agarra la nuca con las dos manos, la baja y sube la rodilla con la cadera entera."""
    K = [(0, {}),
         (.100, dict(cad=(-26, 7, 0), tor=(-2, 10, 0), pel=(-.008, -.100, .000), ml=Mn((.150, 1.260, .400), (-.12, .75, .62), (-.80, .20, -.45), (.7, -.9, 0)), mr=Mn((-.150, 1.230, .330), (.12, .75, .62), (.80, .20, -.45), (-.7, -.9, 0)), dl=(-.5, -.2), dr=(-.5, -.2))),
         (.215, dict(cad=(-6, 9, 1), tor=(2, 12, 0), pel=(.050, -.070, .105), ml=Mn((.075, 1.500, .620), (-.35, .35, .87), (-.75, .50, -.35), (.85, -.5, -.1)), mr=Mn((-.075, 1.490, .610), (.35, .35, .87), (.75, .50, -.35), (-.85, -.5, -.1)), dl=(.35, .2), dr=(.35, .2), pl=P(.128, .330, 12), pr=P(-.158, -.120, -24, 30))),
         (.290, dict(cad=(4, 6, 2), tor=(2, 16, 0), pel=(.080, -.060, .120), ml=Mn((.070, 1.330, .540), (-.30, .10, .95), (-.80, .45, -.2), (.85, -.4, -.3)), mr=Mn((-.070, 1.320, .530), (.30, .10, .95), (.80, .45, -.2), (-.85, -.4, -.3)), pr=A((-.140, .300, -.020), (.05, -.90, .40), (-.10, -.40, -.90), (-.05, .5, 1)))),
         (.385, dict(cad=(20, -20, 6), tor=(4, 14, 0), pel=(.092, .030, .210), ml=Mn((.080, 1.150, .430), (-.30, -.20, .93), (-.80, .45, 0), (.9, -.2, -.4)), mr=Mn((-.080, 1.140, .420), (.30, -.20, .93), (.80, .45, 0), (-.9, -.2, -.4)), dl=(.8, .6), dr=(.8, .6), pr=A((-.040, .740, .290), (0, -.96, .25), (0, -.25, -.96), (.06, 1, .80)), pl=P(.128, .330, 20, 30)), 'g'),
         (.450, dict(cad=(21, -20, 6), pel=(.092, .034, .214))),
         (.600, dict(cad=(2, 2, 2), tor=(0, 8, 0), pel=(.060, -.050, .100), ml=Mn((.150, 1.230, .420), (-.16, .60, .78), (-.72, .30, -.45), (.62, -1, -.12)), mr=Mn((-.150, 1.150, .300), (.25, .55, .75), (.65, .45, -.50), (-.62, -1, -.18)), dl=(0, 0), dr=(.7, .6), pr=A((-.120, .330, .040), (.05, -.80, .60), (-.10, -.60, -.80), (-.05, .5, 1)))),
         (.760, dict(cad=(-20, 5, 0), tor=(-2, 8, 0), pel=(-.006, -.090, .030), pr=P(-.158, -.120, -44, 10), ml=J(GI), mr=J(GD), pl=P(.128, .330, 12))),
         (.930, GUARDIA)]
    return Kata(p, .93, K, 45)

# ---------------------------------------------------------------- los poderes que lo mueven a él, los que sueltan aire y los de la calma
ABI = (-1.35, -.8)                                                                                      # la mano tendida, de canto o de palma
def hl(g, tob, punta, planta, rod):
    """Un pie en el aire dicho en el sentido de la cadera girada `g` grados (para lo que da vueltas)."""
    R_ = f_rot(math.radians(g)); return H_(R_ @ n3(*tob), R_ @ n3(*punta), R_ @ n3(*planta), R_ @ n3(*rod))
def ml_(g, q, pel=(0, 0, 0)):
    """Una mano dicha en el sentido del cuerpo girado `g` grados."""
    R_ = f_rot(math.radians(g)); q = np.asarray(q, float); return np.concatenate([R_ @ q[3 * i:3 * i + 3] for i in range(4)]) + np.r_[n3(*pel), np.zeros(9)]
def patada_voladora(p):
    """Se agacha, sale como resorte y cruza el aire de costado con el talón por delante; cae con las dos piernas y el piso lo siente."""
    fl = dict(cad=(76, 4, 20), tor=(6, -26, 0), pr=H((.020, .020, .790), (1, .12, .05), (.05, -.05, 1), (.85, .45, .2)), pl=H((.120, -.330, -.130), (.55, -.80, -.10), (-.65, -.45, -.6), (1, .05, .35)), mr=J(Mn((-.330, .990, .120), (-.3, -.7, .65), (.5, .5, .7), (-.8, -.3, -.5))), ml=J(CHI))
    K = [(0, {}),
         (.100, dict(cad=(-10, 16, 0), tor=(0, 24, 0), pel=(.000, -.225, .010), ml=Mn((.300, .840, -.170), (.1, -.55, -.83), (-.2, .8, -.5), (.4, .2, -1)), mr=Mn((-.300, .840, -.170), (-.1, -.55, -.83), (.2, .8, -.5), (-.4, .2, -1)), dl=(.8, .7), pl=P(.128, .270, 12, 0), pr=P(-.158, -.120, -36, 14))),
         (.170, dict(cad=(6, 4, 0), tor=(4, 2, 0), pel=(.040, .050, .110), pl=P(.128, .270, 14, 56), pr=H((-.02, -.500, .240), (0, -.85, .5), (0, -.5, -.85), (0, .6, 1)))),
         (.205, dict(ml=Mn((.190, 1.560, .400), (-.1, .85, .5), (-.8, .2, -.5), (.7, -.8, 0)), mr=Mn((-.170, 1.420, .330), (.1, .85, .5), (.8, .2, -.5), (-.7, -.8, 0)))),
         (.260, dict(cad=(40, 0, 10), tor=(8, -8, 0), pel=(.030, .310, .120), pr=H((.050, -.250, .300), (.35, -.80, .45), (-.2, -.45, .87), (.55, 1, .7)), pl=H((.060, -.640, -.180), (.1, -.95, -.25), (0, .25, -.95), (.3, .1, 1)), ml=J(CHI))),
         (.355, dict(pel=(.020, .430, .100), **fl), 'g'), (.480, dict(pel=(.020, .390, .090), **fl)),
         (.560, dict(cad=(20, 6, 6), tor=(2, 4, 0), pel=(.010, .170, .060), pr=H((-.080, -.600, .260), (0, -.45, .9), (0, -.9, -.45), (0, .4, 1)), pl=H((.050, -.720, .000), (.1, -.70, .7), (0, -.7, -.7), (.2, .1, 1)), ml=Mn((.360, 1.500, .200), (.4, .5, .7), (-.6, .7, 0), (.7, -.5, -.3)), mr=Mn((-.360, 1.500, .150), (-.4, .5, .7), (.6, .7, 0), (-.7, -.5, -.3)), dl=(0, 0))),
         (.620, dict(cad=(-10, 10, 0), tor=(0, 14, 0), pel=(.000, -.070, .040), pl=P(.128, .270, 12, 4), pr=P(-.158, -.120, -40, 14))),
         (.710, dict(cad=(-22, 14, 0), tor=(0, 26, 0), pel=(.000, -.250, .030), ml=Mn((.260, .880, .400), (.0, -.35, .93), (-.85, .4, 0), (.8, -.3, -.4)), mr=Mn((-.260, .860, .220), (.0, -.35, .93), (.85, .4, 0), (-.8, -.3, -.4)), pl=P(.128, .270, 12, 0), pr=P(-.158, -.120, -46, 8))),
         (1.000, GUARDIA)]
    return Kata(p, 1.0, K, 45)
def paso_viento(p):
    """Se hunde y se va raso, con las palmas atrás: parece que lo sopla el viento."""
    va = dict(cad=(-16, 26, 0), tor=(-2, 24, 0), ml=Mn((.420, 1.000, -.330), (.30, .10, -.95), (-.10, .95, .1), (.5, .4, -.8)), mr=Mn((-.400, 1.060, -.380), (-.30, .15, -.95), (.10, .95, .1), (-.5, .4, -.8)), dl=ABI, dr=ABI, pl=H((.020, -.530, .420), (0, -.10, 1), (0, -1, -.10), (.1, .5, 1)), pr=H((-.030, -.430, -.640), (0, -.80, -.60), (0, .60, -.80), (-.05, -.2, 1)), cab=(0, 4, 0))
    K = [(0, {}),
         (.075, dict(cad=(-34, 14, 0), tor=(-4, 18, 0), pel=(-.010, -.190, -.030), ml=Mn((.130, 1.080, .300), (-.2, .4, .9), (-.8, .4, -.2), (.6, -.9, -.1)), mr=Mn((-.170, 1.020, .120), (.1, .2, .97), (.6, .75, 0), (-.7, -.7, -.3)), pl=P(.128, .270, 10, 0), pr=P(-.158, -.120, -36, 24))),
         (.125, dict(pel=(.000, -.130, .100), cad=(-18, 24, 0), tor=(-2, 22, 0), pr=P(-.158, -.120, -14, 60), pl=H((.020, -.500, .330), (0, -.1, 1), (0, -1, -.1), (.1, .5, 1)))),
         (.200, dict(pel=(.000, -.080, .110), **va)), (.350, dict(pel=(.000, -.100, .110), **va)),
         (.425, dict(cad=(-20, 14, 0), tor=(-2, 16, 0), pel=(.000, -.165, .060), pl=P(.128, .400, 10, 0), pr=P(-.158, -.120, -40, 40), ml=Mn((.330, 1.120, .160), (.1, .3, .95), (-.5, .85, 0), (.7, -.5, -.5)), mr=Mn((-.310, 1.080, .020), (-.1, .3, .95), (.5, .85, 0), (-.7, -.5, -.5)), cab=(0, 0, 0))),
         (.520, dict(cad=(-24, 8, 0), tor=(-2, 14, 0), pel=(-.004, -.175, .060), ml=J(GI), mr=J(GD), dl=(-.6, -.2), dr=(.9, .8), pr=P(-.158, -.120, -46, 10))),
         (.700, dict(pl=P(.128, .400, 12), pel=(-.008, -.085, .040))), (.860, GUARDIA)]
    return Kata(p, .86, K, 45)
def puno_dios(p):
    """Se planta, lo junta todo abajo, se calla el mundo, y un solo puño."""
    ab = dict(cad=(-58, 15, -6), tor=(-46, 22, -10), pel=(-.060, -.300, -.050), mr=Mn((-.360, .620, -.330), (-.15, -.45, -.88), (.55, .75, -.3), (-.7, .3, -.8)), ml=Mn((.170, .930, .480), (-.10, .10, .99), (-.80, .60, 0), (.8, -.4, -.3)))
    K = [(0, {}),
         (.160, dict(cad=(-10, 2, 0), tor=(10, 2, 0), pel=(.010, -.030, .020), mr=Mn((-.280, 1.420, .260), (-.1, .85, .5), (.8, .3, -.4), (-.7, -.6, 0)), ml=Mn((.260, 1.460, .300), (.1, .85, .5), (-.8, .3, -.4), (.7, -.6, 0)), dl=(-.8, -.4), dr=(-.5, -.3), pl=P(.128, .270, 10, 0))),
         (.380, dict(**ab, dl=(-.6, -.3), dr=(1, 1), pl=P(.200, .370, 16), pr=P(-.200, -.180, -60, 0), ojos=(.25,))),
         (.640, dict(cad=(-61, 15, -6), tor=(-49, 23, -10), pel=(-.064, -.318, -.055), mr=Mn((-.350, .600, -.350), (-.15, -.45, -.88), (.55, .75, -.3), (-.7, .3, -.8)), ml=Mn((.170, .915, .480), (-.10, .10, .99), (-.80, .60, 0), (.8, -.4, -.3)), ojos=(.9,), boca=(0,))),
         (.690, dict(cad=(-46, 13, -5), tor=(-46, 22, -9), pel=(-.040, -.285, .010), ojos=(0,))),
         (.728, dict(mr=Mn((-.235, .900, -.060), (.08, .18, .98), (.35, .92, -.2), (-.35, -.55, -.75)))),
         (.780, dict(cad=(36, 5, 5), tor=(50, 5, 9), pel=(.066, -.075, .290), ml=Mn((.300, 1.020, -.200), (.2, -.1, -.95), (0, .95, -.1), (.5, 0, -.8)), dl=(1, 1), hr=(6, 18), pl=P(.200, .580, 6), pr=P(-.200, -.090, 26, 58), boca=(.7,)), 'gg'), (.7801, dict(mr=E_('r', (-.01, 1.520, 1.45), 1.02, 0)), 'l'),
         (1.020, dict(cad=(38, 5, 5), tor=(52, 5, 9), pel=(.068, -.082, .296), mr=E_('r', (-.01, 1.515, 1.45), 1.0, 0), boca=(.35,))),
         (1.240, dict(cad=(-2, 6, 0), tor=(8, 9, 0), pel=(.006, -.120, .140), mr=J(GD), ml=J(GI), dl=(0, 0), hr=(0, 0), pr=P(-.200, -.090, -30, 20), pl=P(.200, .580, 12), boca=(0,))),
         (1.400, dict(pl=P(.128, .270, 12), pr=P(-.190, -.110, -44, 8))),
         (1.560, GUARDIA)]
    m = Kata(p, 1.56, K, 45); t = m.t; te = 1.0 * onda(t, (.30, 0), (.42, .5), (.66, 1.4), (.72, 0)); m.mas = dict(tor=np.stack([te * ruido1(t, 11, 3), te * ruido1(t, 12, 5), 0 * t], 1), mr=.006 * te[:, None] * np.stack([ruido1(t, 13, k) for k in (1, 2, 3)], 1)); return m
def puno_vendaval(p):
    """Empuja el aire con la palma, desde la cadera."""
    K = [(0, {}),
         (.130, dict(cad=(-46, 8, -2), tor=(-28, 8, -4), pel=(-.028, -.125, -.030), mr=Mn((-.235, 1.010, -.060), (.10, .25, .96), (-.90, .40, 0), (-.35, -.2, -1)), ml=Mn((.080, 1.330, .500), (-.10, .92, .38), (-.92, -.05, -.38), (.6, -.9, 0)), dl=(-.9, -.4), dr=ABI, pr=P(-.158, -.120, -52, 0))),
         (.330, dict(cad=(22, 9, 3), tor=(35, 11, 4), pel=(.044, -.105, .155), mr=E_('r', (0, 1.300, 1.40), .99, 0, (-.7, -.7, -.2), (.12, .90, .42)), ml=J(CAI), dl=(1, 1), hr=(3, 14), pl=P(.128, .380, 6), pr=P(-.158, -.120, 12, 48)), 'g'),
         (.470, dict(cad=(23, 9, 3), tor=(37, 12, 4), pel=(.044, -.112, .160))),
         (.680, dict(cad=(-8, 7, 0), tor=(4, 9, 0), pel=(.002, -.088, .060), mr=J(GD), ml=J(GI), dl=(0, 0), dr=(.4, .3), hr=(0, 0), pr=P(-.158, -.120, -32, 14), pl=P(.128, .380, 10))),
         (.880, GUARDIA)]
    return Kata(p, .88, K, 45)
def ola_escarcha(p):
    """Barre el canto de la mano en abanico, casi a ras de las rodillas, y todo el cuerpo gira detrás."""
    K = [(0, {}),
         (.140, dict(cad=(30, 11, 3), tor=(34, 14, 6), pel=(.030, -.180, .000), mr=Mn((.300, 1.020, .110), (.85, -.10, .20), (.20, .95, .1), (-.2, -.6, 1)), ml=Mn((.330, 1.130, -.060), (.3, .4, -.7), (-.2, .8, .4), (.8, -.5, -.3)), dr=ABI, dl=(-.8, -.4), pr=P(-.158, -.120, -14, 28), pl=P(.170, .300, 20))),
         (.285, dict(cad=(4, 14, 1), tor=(8, 18, 2), pel=(.010, -.215, .060), mr=Mn((.110, .960, .600), (.25, -.12, .96), (.96, .0, -.25), (-.4, -.9, .1)))),
         (.350, dict(cad=(-18, 14, -1), tor=(-14, 17, -2), pel=(-.004, -.212, .070), mr=Mn((-.270, .985, .570), (-.42, -.08, .90), (.90, 0, .42), (-.6, -.8, -.1)))),
         (.470, dict(cad=(-44, 11, -3), tor=(-40, 13, -6), pel=(-.024, -.185, .050), mr=Mn((-.640, 1.090, .060), (-.98, .10, -.05), (-.05, .10, .98), (-.6, -.7, -.3)), ml=Mn((.150, 1.180, .380), (-.3, .8, .5), (-.8, .1, -.5), (.6, -.9, 0)), pr=P(-.158, -.120, -52, 4), pl=P(.170, .300, 2, 6))),
         (.700, dict(cad=(-30, 6, 0), tor=(-10, 9, 0), pel=(-.014, -.090, .030), mr=J(GD), ml=J(GI), dr=(.6, .5), dl=(-.4, -.1))),
         (.900, GUARDIA)]
    return Kata(p, .90, K, 45)
def navaja_viento(p):
    """El canto de la mano sube de la rodilla al cielo y corta el aire de abajo arriba."""
    K = [(0, {}),
         (.140, dict(cad=(30, 14, 4), tor=(36, 24, 12), pel=(.040, -.230, .010), mr=Mn((.270, .740, .240), (.55, -.70, .40), (.45, .70, .5), (-.3, -.6, 1)), ml=Mn((.330, 1.080, -.100), (.3, .2, -.8), (-.2, .9, .2), (.8, -.4, -.3)), dr=ABI, dl=(.8, .7), pr=P(-.158, -.120, -8, 34), pl=P(.150, .300, 22))),
         (.290, dict(cad=(-4, 4, 0), tor=(0, 6, 0), pel=(.010, -.090, .090), mr=Mn((.000, 1.220, .620), (-.05, .45, .90), (.75, .55, -.25), (-.5, -.9, .2)))),
         (.360, dict(cad=(-30, -4, -4), tor=(-22, -9, -10), pel=(-.010, -.010, .080), mr=Mn((-.250, 1.750, .170), (-.30, .90, .30), (.75, .35, -.5), (-.8, -.3, .4)), hr=(14, 4), pl=P(.150, .300, 4, 24), pr=P(-.158, -.120, -44, 26))),
         (.470, dict(cad=(-40, -5, -5), tor=(-32, -10, -12), pel=(-.016, -.012, .070), mr=Mn((-.440, 1.760, -.010), (-.55, .80, -.2), (.55, .55, -.6), (-.9, -.2, .2)), ml=Mn((.170, 1.160, .360), (-.3, .8, .5), (-.8, .1, -.5), (.6, -.9, 0)))),
         (.700, dict(cad=(-28, 5, 0), tor=(-8, 8, 0), pel=(-.012, -.080, .030), mr=J(GD), ml=J(GI), dr=(.6, .5), dl=(-.3, -.1), hr=(0, 0), pl=P(.150, .300, 10, 0), pr=P(-.158, -.120, -46, 8))),
         (.900, GUARDIA)]
    return Kata(p, .90, K, 45)
def cortina_viento(p):
    """Los dos brazos dibujan un círculo grande delante de él y lo cierran con las palmas."""
    de = lambda x, y, z, d, u, c_: Mn((-x, y, z), (-d[0], d[1], d[2]), (-u[0], u[1], u[2]), (-c_[0], c_[1], c_[2])); L = [(.150, (-.080, .930, .330), (-.5, -.4, .75), (-.1, .75, .4), (.6, -.6, -.3)), (.290, (.470, .980, .300), (.75, -.25, .6), (-.4, .75, .5), (.6, -.3, -.7)), (.400, (.560, 1.480, .200), (.65, .70, .25), (-.65, .6, .4), (.7, -.6, -.2)), (.500, (.240, 1.860, .230), (-.30, .92, .2), (-.85, -.2, -.4), (.9, .1, .1)), (.600, (.070, 1.360, .470), (-.15, .90, .42), (-.95, -.05, -.25), (.7, -.8, -.1)), (.760, (.075, 1.330, .480), (-.15, .90, .42), (-.95, -.05, -.25), (.7, -.8, -.1))]
    C_ = {.150: dict(cad=(-6, 12, 0), tor=(0, 14, 0), pel=(.0, -.150, .020), dl=ABI, dr=ABI, pr=P(-.230, -.080, -40, 0), pl=P(.190, .230, 26)), .400: dict(cad=(-4, 0, 0), tor=(0, -4, 0), pel=(.0, -.070, .030)), .500: dict(cad=(-4, -3, 0), tor=(0, -7, 0), pel=(.0, -.045, .040), cab=(0, 8, 0)), .600: dict(cad=(-5, 9, 0), tor=(1, 10, 0), pel=(.0, -.165, .070), cab=(0, 0, 0)), .760: dict(cad=(-5, 9, 0), tor=(1, 11, 0), pel=(.0, -.172, .070))}
    K = [(0, {})] + [(t, {**C_.get(t, {}), 'ml': Mn(a, d, u, c_), 'mr': de(*a, d, u, c_)}) for t, a, d, u, c_ in L] + [(.960, dict(cad=(-20, 6, 0), tor=(-2, 8, 0), pel=(-.010, -.085, .020), ml=J(GI), mr=J(GD), dl=(-.4, -.1), dr=(.7, .6), pr=P(-.158, -.120, -46, 8), pl=P(.128, .270, 14))), (1.120, GUARDIA)]
    return Kata(p, 1.12, K, 45)
def ciclon(p):
    """Da la vuelta entera sobre la bola del pie con la otra pierna tendida como un aspa."""
    fin = {**GUARDIA, 'cad': (336, 4, 0), 'pl': P(.128, .270, 372), 'pr': P(-.158, -.120, 314, 6)}; asp = lambda g, y=-.06: hl(g, (-.745, y, .180), (-.97, -.2, .15), (-.12, -.1, -1), (-.45, .45, .8)); br = lambda g, z=0: dict(ml=ml_(g, Mn((.560, 1.330, -.020), (.95, .15, .1), (-.1, .9, .3), (.3, -.8, -.5))), mr=ml_(g, Mn((-.300, 1.330, .330), (-.2, .75, .6), (.8, .2, -.5), (-.7, -.7, 0))))
    K = [(0, {}),
         (.120, dict(cad=(-62, 9, 0), tor=(-34, 10, 0), pel=(-.010, -.160, .020), ml=Mn((-.220, 1.150, .330), (-.7, .3, .6), (-.3, .8, -.5), (.4, -.8, .4)), mr=Mn((-.420, 1.080, -.140), (-.6, .1, -.6), (.2, .9, 0), (-.8, -.3, -.3)), dl=(-1, -.5), dr=(-1, -.5), pl=P(.060, .160, 0, 0), pr=P(-.158, -.120, -50, 24))),
         (.235, dict(cad=(24, 4, 6), tor=(14, 4, 0), pel=(.040, -.060, .110), pr=hl(24, (-.330, -.480, .120), (-.4, -.7, .55), (-.3, -.5, -.8), (-.2, .5, 1)), pl=P(.060, .160, 40, 20), **br(24))),
         (.320, dict(cad=(108, 0, 14), tor=(12, -4, 0), pel=(.045, -.045, .130), pr=asp(108), pl=P(.060, .160, 120, 30), **br(108))),
         (.420, dict(cad=(204, 0, 16), tor=(10, -2, 0), pel=(.050, -.040, .140), pr=asp(204, .02), pl=P(.060, .160, 215, 32), **br(204))),
         (.520, dict(cad=(296, 1, 14), tor=(6, 2, 0), pel=(.045, -.050, .130), pr=asp(296, -.10), pl=P(.060, .160, 305, 28), **br(296))),
         (.610, dict(cad=(350, 8, 4), tor=(0, 8, 0), pel=(.010, -.130, .040), pr=hl(350, (-.250, -.600, -.100), (-.2, -.6, .7), (-.2, -.7, -.6), (-.2, .4, 1)), pl=P(.060, .160, 358, 10), ml=Mn((.330, 1.230, .180), (.3, .5, .8), (-.6, .6, -.2), (.7, -.7, -.3)), mr=Mn((-.300, 1.130, .080), (-.2, .4, .85), (.6, .7, 0), (-.7, -.7, -.3)))),
         (.700, dict(cad=(340, 7, 0), tor=(-3, 11, 0), pel=(-.006, -.150, .020), pr=P(-.158, -.120, 312, 12), pl=P(.060, .160, 368, 0), ml=J(GI), mr=J(GD), dl=(-.6, -.2), dr=(.8, .7))),
         (.820, dict(pl=P(.128, .270, 372))), (.960, fin)]
    return Kata(p, .96, K, 45)
def ojo_tifon(p):
    """Junta el aire con los brazos, se para en puntas y lo suelta alrededor."""
    s2 = lambda a, d, u, c_: dict(ml=Mn(a, d, u, c_), mr=espejo(Mn(a, d, u, c_)))
    K = [(0, {}),
         (.200, dict(cad=(-8, 12, 0), tor=(0, 16, 0), pel=(.0, -.200, .010), dl=ABI, dr=ABI, pr=P(-.230, -.060, -36, 0), pl=P(.200, .200, 28), **s2((.560, .900, .020), (.80, -.45, .1), (-.3, .5, .8), (.5, -.3, -.8)))),
         (.420, dict(cad=(-4, 8, 0), tor=(0, 14, 0), pel=(.0, -.190, .030), **s2((.300, 1.180, .420), (-.35, .45, .80), (-.60, .55, -.5), (.8, -.7, -.1)))),
         (.560, dict(cad=(-2, 6, 0), tor=(0, 16, 0), pel=(.0, -.175, .030), dl=(-.2, -.1), dr=(-.2, -.1), **s2((.085, 1.180, .340), (-.60, .30, .70), (-.45, .80, -.2), (.9, -.5, -.2)), ojos=(.8,))),
         (.680, dict(cad=(0, -5, 0), tor=(0, -14, 0), pel=(.0, .045, .020), dl=ABI, dr=ABI, cab=(0, 16, 0), hl=(6, -8), hr=(6, -8), pr=P(-.230, -.060, -36, 44), pl=P(.200, .200, 28, 44), ojos=(0,), boca=(.4,), **s2((.690, 1.500, .080), (.92, .35, .1), (-.30, .5, .8), (.4, -.8, -.4))), 'g'),
         (.860, dict(cad=(0, -4, 0), tor=(0, -13, 0), pel=(.0, .030, .020), boca=(.1,), **s2((.690, 1.460, .080), (.92, .30, .1), (-.30, .5, .8), (.4, -.8, -.4)))),
         (1.060, dict(cad=(-18, 5, 0), tor=(-2, 8, 0), pel=(-.008, -.090, .010), ml=J(GI), mr=J(GD), dl=(-.4, -.1), dr=(.7, .6), hl=(0, 0), hr=(0, 0), cab=(0, 0, 0), pr=P(-.158, -.120, -44, 8), pl=P(.128, .270, 14), boca=(0,))),
         (1.220, GUARDIA)]
    return Kata(p, 1.22, K, 45)
def mil_palmas(p):
    """Una rueda de palmas a los dos lados: van tan seguidas que parece tener ocho brazos."""
    K = [(0, {}), (.090, dict(cad=(-8, 8, 0), tor=(8, 9, 0), pel=(.0, -.150, .010), ml=Mn((.150, 1.150, .220), (-.1, .8, .6), (-.8, .2, -.5), (.7, -.9, -.1)), mr=Mn((-.150, 1.150, .220), (.1, .8, .6), (.8, .2, -.5), (-.7, -.9, -.1)), dl=ABI, dr=ABI, pr=P(-.230, -.080, -40, 0), pl=P(.200, .220, 26)))]; t = .175; gi, ga = J(Mn((.175, 1.215, .350), (-.16, .80, .55), (-.72, .20, -.52), (.70, -.9, -.12))), J(Mn((-.150, 1.195, .215), (.25, .76, .58), (.66, .36, -.52), (-.70, -.9, -.18)))      # la que espera va con su pecho
    for i, (g, y) in enumerate(((-26, 1.42), (30, 1.44), (-66, 1.22), (70, 1.24), (-44, 1.68), (48, 1.66), (-92, 1.38), (94, 1.40), (-8, 1.30), (10, 1.32))):
        d = i % 2 == 0; a = math.radians(g); dr_ = n3(math.sin(a), 0, math.cos(a)); K.append((t, {('mr' if d else 'ml'): E_('r' if d else 'l', (dr_[0] * 1.3, y, dr_[2] * 1.3), .96, 0, None, (dr_[0] * .35, .92, dr_[2] * .35)), ('ml' if d else 'mr'): gi if d else ga, 'cad': (-4 + g * .30, 8, 0), 'tor': (g * .42 + (14 if d else -14), 9, g * .06), 'pel': (.0007 * g, -.150 - .012 * (i % 3), .040)}, 'g')); t += .080
    K += [(t + .030, dict(cad=(-6, 9, 0), tor=(2, 12, 0), pel=(.0, -.175, -.010), ml=Mn((.140, 1.080, .160), (-.05, .75, .65), (-.95, .10, -.25), (.8, -.5, -.6)), mr=Mn((-.140, 1.080, .160), (.05, .75, .65), (.95, .10, -.25), (-.8, -.5, -.6)))), (t + .130, dict(cad=(-6, 10, 0), tor=(4, 14, 0), pel=(.010, -.130, .130), ml=E_('l', (.10, 1.28, 1.4), .96, 0, (.8, -.7, -.2), (-.12, .90, .42)), mr=E_('r', (-.10, 1.28, 1.4), .96, 0, (-.8, -.7, -.2), (.12, .90, .42)), hl=(2, 12), hr=(2, 12)), 'g'), (t + .220, dict(pel=(.010, -.135, .134))), (t + .380, dict(cad=(-20, 6, 0), tor=(-2, 8, 0), pel=(-.008, -.085, .030), ml=J(GI), mr=J(GD), dl=(-.3, -.1), dr=(.6, .5), hl=(0, 0), hr=(0, 0), pr=P(-.158, -.120, -44, 8), pl=P(.128, .270, 14))), (t + .520, GUARDIA)]
    m = Kata(p, round(t + .520, 3), K, 50); return m
def palma_serena(p):
    """La palma al pecho y el aire que sale: por un momento no está peleando con nadie."""
    K = [(0, {}),
         (.260, dict(cad=(-10, 0, 0), tor=(0, -3, 0), pel=(-.004, -.030, .000), mr=Mn((-.040, 1.330, .200), (.55, .60, .20), (.10, .30, -.95), (-.8, -.7, .1)), ml=Mn((.250, 1.020, .300), (-.05, .10, .99), (-1, .05, 0), (.7, -.8, -.2)), dr=(-.9, -.5), dl=(-.9, -.4), cab=(0, 3, 0), ojos=(.5,))),
         (.520, dict(cad=(-10, 2, 0), tor=(0, 5, 0), pel=(-.004, -.060, .000), mr=Mn((-.035, 1.255, .185), (.60, .55, .10), (.10, .25, -.97), (-.8, -.7, .1)), ml=Mn((.270, .960, .290), (.0, .0, 1), (-1, 0, 0), (.7, -.8, -.2)), cab=(0, -9, 0), ojos=(1,), hl=(-3, 0), hr=(-3, 0))),
         (.860, dict(cad=(-10, 2, 0), tor=(0, 6, 0), pel=(-.004, -.066, .000), cab=(0, -10, 0), ojos=(1,), mr=Mn((-.035, 1.245, .183), (.60, .55, .10), (.10, .25, -.97), (-.8, -.7, .1)), ml=Mn((.270, .955, .290), (.0, .0, 1), (-1, 0, 0), (.7, -.8, -.2)))),
         (1.000, dict(ojos=(0,), cab=(0, -2, 0), hl=(0, 0), hr=(0, 0))),
         (1.260, GUARDIA)]
    return Kata(p, 1.26, K, 36)
def mantra_piedra(p):
    """Alza la rodilla, y el pisotón lo deja plantado en la postura del jinete con los puños en la cadera: de ahí no lo mueve nadie."""
    ji = dict(cad=(0, 3, 0), tor=(0, 2, 0))
    ca = lambda y: dict(ml=Mn((.235, y, .010), (-.02, .02, 1), (1, .05, 0), (.45, -.2, -1)), mr=Mn((-.235, y, .010), (.02, .02, 1), (-1, .05, 0), (-.45, -.2, -1)))
    K = [(0, {}),
         (.240, dict(cad=(-4, -4, 4), tor=(0, 2, 0), pel=(.110, -.020, .040), pr=A((-.180, .560, .220), (-.15, -.55, .82), (0, -.83, -.55), (-.35, .9, .8)), pl=P(.128, .270, 24, 0), ml=Mn((-.070, 1.380, .330), (-.45, .85, .25), (-.5, -.2, -.8), (.7, -.8, .1)), mr=Mn((.070, 1.350, .360), (.45, .85, .25), (.5, -.2, -.8), (-.7, -.8, .1)), dl=(1, 1), dr=(1, 1))),
         (.300, dict(pel=(.105, -.012, .050), pr=A((-.200, .580, .230), (-.15, -.45, .88), (0, -.88, -.45), (-.35, .9, .8)))),
         (.420, dict(**ji, **ca(.850), pel=(-.010, -.330, .060), pr=P(-.330, .120, -34, 0), pl=P(.310, .100, 34, 0), boca=(.8,), cab=(0, 2, 0)), 'g'),
         (.480, dict(pel=(-.010, -.345, .060), tor=(0, 7, 0))),
         (.600, dict(**ji, **ca(.875), pel=(-.004, -.310, .058), boca=(.3,))),
         (.860, dict(**ji, **ca(.880), pel=(-.004, -.306, .056), boca=(0,))),
         (1.080, dict(cad=(-18, 5, 0), tor=(-2, 8, 0), pel=(-.010, -.110, .020), ml=J(GI), mr=J(GD), dl=(.1, 0), pr=P(-.158, -.120, -44, 8), pl=P(.310, .100, 24), cab=(0, 0, 0))),
         (1.200, dict(pl=P(.128, .270, 13))), (1.320, GUARDIA)]
    return Kata(p, 1.32, K, 45)
def grulla(p):
    """Una pierna arriba y los brazos como alas: la grulla que está por picar."""
    ala = lambda y, z=.02, o=.560: dict(ml=Mn((o, y, z), (.45, -.80, .25), (-.35, .15, .90), (.45, -.75, -.6)), mr=espejo(Mn((o, y, z), (.45, -.80, .25), (-.35, .15, .90), (.45, -.75, -.6))))
    pie = dict(pl=A((.100, .600, .190), (.05, -.80, .55), (0, -.55, -.83), (.10, 1, .75)))
    K = [(0, {}),
         (.200, dict(cad=(-14, 9, 0), tor=(0, 12, 0), pel=(-.060, -.140, -.020), ml=Mn((.260, .900, .200), (.1, -.5, .8), (-.6, .4, .5), (.7, -.4, -.5)), mr=Mn((-.300, .880, .060), (-.1, -.5, .8), (.6, .4, .5), (-.7, -.4, -.5)), dl=(-.6, -.2), dr=(-.6, -.2), pr=P(-.120, -.060, -24, 0), pl=P(.128, .270, 10, 34))),
         (.480, dict(cad=(-6, -5, -3), tor=(0, -4, -2), pel=(-.105, .010, -.030), **ala(1.760), **pie, dl=(.35, .4), dr=(.35, .4), hl=(12, 0), hr=(12, 0), pr=P(-.120, -.060, -20, 6), cab=(0, 3, 0))),
         (.620, dict(pel=(-.105, .000, -.030), **ala(1.700))),
         (.860, dict(pel=(-.104, .006, -.028), **ala(1.730), **pie, cad=(-6, -5, -3), tor=(0, -4, -2))),
         (1.080, dict(cad=(-20, 5, 0), tor=(-2, 7, 0), pel=(-.020, -.090, .010), ml=J(GI), mr=J(GD), dl=(-.3, 0), dr=(.7, .6), hl=(0, 0), hr=(0, 0), pl=P(.128, .270, 12, 4), pr=P(-.120, -.060, -40, 4), cab=(0, 0, 0))),
         (1.180, dict(pr=P(-.158, -.120, -45, 6))), (1.300, GUARDIA)]
    return Kata(p, 1.30, K, 40)
def lanza_espiritu(p):
    """Dos dedos tendidos y el brazo entero como una lanza."""
    d2 = (-1.4, .9, 1.0); K = [(0, {}),
         (.150, dict(cad=(-50, 8, -3), tor=(-34, 7, -6), pel=(-.036, -.120, -.040), mr=Mn((-.230, 1.410, -.100), (.18, .10, .98), (.85, -.40, -.1), (-.8, .25, -.6)), ml=Mn((.060, 1.380, .530), (-.10, .80, .58), (-.92, -.05, -.30), (.6, -.9, 0)), dr=d2, dl=(-1, -.5), pr=P(-.158, -.120, -54, 0))),
         (.320, dict(cad=(26, 8, 3), tor=(40, 9, 5), pel=(.048, -.100, .185), mr=E_('r', (0, 1.400, 1.45), 1.02, 0), ml=Mn((.250, 1.120, -.080), (.2, .3, -.9), (0, .9, .3), (.7, -.3, -.7)), dr=d2, dl=(.9, .8), hr=(5, 17), pl=P(.128, .430, 6), pr=P(-.158, -.120, 14, 52)), 'gg'),
         (.470, dict(cad=(27, 8, 3), tor=(42, 9, 5), pel=(.048, -.106, .190), mr=E_('r', (0, 1.395, 1.45), 1.0, 0), dr=d2)),
         (.680, dict(cad=(-8, 7, 0), tor=(4, 9, 0), pel=(.002, -.088, .080), mr=J(GD), ml=J(GI), dr=(.6, .6), dl=(-.2, 0), hr=(0, 0), pr=P(-.158, -.120, -32, 14), pl=P(.128, .430, 10))),
         (.900, GUARDIA)]
    return Kata(p, .90, K, 45)
def campana_interior(p):
    """Los dos puños al piso, con todo el peso detrás: el golpe va para abajo y sale por todos lados."""
    K = [(0, {}),
         (.200, dict(cad=(-8, -8, 0), tor=(0, -12, 0), pel=(.0, .020, .020), ml=Mn((.120, 1.800, .020), (-.35, .75, -.5), (-.75, -.4, -.2), (.6, .6, .8)), mr=Mn((-.120, 1.800, .000), (.35, .75, -.5), (.75, -.4, -.2), (-.6, .6, .8)), dl=(1, 1), dr=(1, 1), hl=(14, 0), hr=(14, 0), pl=P(.128, .270, 12, 30), pr=P(-.158, -.120, -30, 44), cab=(0, 4, 0))),
         (.390, dict(cad=(-6, 40, 0), tor=(0, 38, 0), pel=(.0, -.430, .070), ml=nudillo('l', (.150, .060, .500), (0, -1, .12), 0, (.9, .2, -.3)), mr=nudillo('r', (-.150, .060, .500), (0, -1, .12), 0, (-.9, .2, -.3)), hl=(0, 6), hr=(0, 6), pl=P(.180, .330, 18, 0), pr=P(-.170, -.330, -12, 66), cab=(0, -28, 0), boca=(.8,)), 'g'),
         (.440, dict(pel=(.0, -.440, .070), cab=(0, -36, 0))),
         (.660, dict(cad=(-6, 38, 0), tor=(0, 36, 0), pel=(.0, -.425, .066), ml=nudillo('l', (.150, .062, .500), (0, -1, .12), 0, (.9, .2, -.3)), mr=nudillo('r', (-.150, .062, .500), (0, -1, .12), 0, (-.9, .2, -.3)), cab=(0, -4, 0), boca=(.1,), pr=P(-.170, -.330, -12, 66), pl=P(.180, .330, 18, 0))),
         (.900, dict(cad=(-20, 12, 0), tor=(-2, 16, 0), pel=(-.004, -.190, .040), ml=J(GI), mr=J(GD), dl=(.1, 0), hl=(0, 0), hr=(0, 0), cab=(0, 0, 0), boca=(0,), pr=P(-.170, -.330, -34, 40))),
         (1.060, dict(pr=P(-.158, -.120, -44, 10), pl=P(.180, .330, 15))), (1.240, GUARDIA)]
    return Kata(p, 1.24, K, 45)
LOTO = dict(pl=H((-.225, -.135, .285), (-.95, -.15, .10), (-.15, .75, .64), (.95, -.10, .50)), pr=H((.215, -.175, .300), (.95, -.15, .10), (.15, .55, .80), (-.95, -.12, .50)))
def loto_dorado(p):
    """Salta y se sienta un instante en el aire, en flor de loto; vuelve a caer de pie."""
    an = lambda y: dict(ml=Mn((.052, y, .235), (-.30, .94, .10), (-.35, .0, -.93), (.9, -.6, 0)), mr=Mn((-.052, y, .235), (.30, .94, .10), (.35, .0, -.93), (-.9, -.6, 0)))
    K = [(0, {}),
         (.140, dict(cad=(-10, 14, 0), tor=(0, 22, 0), pel=(.0, -.230, .010), ml=Mn((.330, .850, -.120), (.1, -.4, -.9), (-.2, .8, -.4), (.4, .1, -1)), mr=Mn((-.330, .850, -.120), (-.1, -.4, -.9), (.2, .8, -.4), (-.4, .1, -1)), pr=P(-.158, -.120, -34, 12))),
         (.240, dict(cad=(-4, 0, 0), tor=(0, -4, 0), pel=(.0, .080, .030), pl=P(.128, .270, 10, 56), pr=P(-.158, -.120, -26, 58), ml=Mn((.330, 1.560, .260), (.2, .85, .4), (-.8, .3, -.3), (.7, -.7, 0)), mr=Mn((-.330, 1.560, .260), (-.2, .85, .4), (.8, .3, -.3), (-.7, -.7, 0)), dl=(-.8, -.4), dr=(-.8, -.4))),
         (.400, dict(cad=(0, -2, 0), tor=(0, 0, 0), pel=(.0, .360, .020), **LOTO, **an(1.640), dl=(-1.4, -.7), dr=(-1.4, -.7), ojos=(1,), cab=(0, -5, 0))),
         (.520, dict(pel=(.0, .420, .020), **LOTO, **an(1.700), cad=(0, -2, 0), tor=(0, 0, 0))),
         (.660, dict(pel=(.0, .380, .020), **LOTO, **an(1.660), ojos=(.9,))),
         (.770, dict(cad=(-10, 4, 0), tor=(0, 6, 0), pel=(.0, .130, .020), pl=H((.030, -.700, .120), (0, -.6, .8), (0, -.8, -.6), (.2, .3, 1)), pr=H((-.050, -.720, -.060), (0, -.6, .8), (0, -.8, -.6), (-.2, .3, 1)), ml=Mn((.330, 1.460, .260), (.3, .6, .7), (-.7, .5, -.2), (.7, -.7, 0)), mr=Mn((-.330, 1.420, .200), (-.3, .6, .7), (.7, .5, -.2), (-.7, -.7, 0)), dl=(-.6, -.2), dr=(-.4, -.2), ojos=(0,), cab=(0, 0, 0))),
         (.840, dict(cad=(-18, 10, 0), tor=(0, 14, 0), pel=(.0, -.110, .020), pl=P(.128, .270, 12, 4), pr=P(-.158, -.120, -42, 12))),
         (.930, dict(cad=(-22, 13, 0), tor=(-1, 22, 0), pel=(.0, -.225, .020), ml=Mn((.240, .930, .380), (.0, .0, 1), (-.9, .3, 0), (.8, -.4, -.3)), mr=Mn((-.240, .910, .200), (.0, .0, 1), (.9, .3, 0), (-.8, -.4, -.3)), pl=P(.128, .270, 12, 0))),
         (1.260, GUARDIA)]
    return Kata(p, 1.26, K, 45)
def ascenso_espiritu(p):
    """Se eleva con los brazos abiertos y la cabeza atrás; los pies cuelgan. Cuando baja, el piso lo recibe despacio."""
    ab = lambda y, a=.62, z=-.02: dict(ml=Mn((a, y, z), (.86, .42, .05), (-.25, .30, .92), (.35, -.85, -.5)), mr=espejo(Mn((a, y, z), (.86, .42, .05), (-.25, .30, .92), (.35, -.85, -.5)))); pi = dict(pl=H((.035, -.785, -.060), (.05, -.92, .38), (0, -.38, -.92), (.1, .1, 1)), pr=H((-.030, -.760, -.130), (-.05, -.95, .28), (0, -.28, -.95), (-.1, .2, 1)))
    K = [(0, {}),
         (.260, dict(cad=(-8, 10, 0), tor=(0, 18, 0), pel=(.0, -.170, .010), ml=Mn((.070, 1.020, .330), (-.6, -.2, .75), (-.3, .9, 0), (.8, -.5, -.3)), mr=Mn((-.070, 1.000, .320), (.6, -.2, .75), (.3, .9, 0), (-.8, -.5, -.3)), dl=(-.4, 0), dr=(-.4, 0), cab=(0, -14, 0), ojos=(1,), pr=P(-.140, -.060, -36, 0), pl=P(.128, .220, 16))),
         (.460, dict(cad=(-2, -2, 0), tor=(0, -4, 0), pel=(.0, .030, .020), **ab(1.300, .420, .180), pl=P(.128, .220, 14, 52), pr=P(-.140, -.060, -30, 56), dl=(-1, -.5), dr=(-1, -.5), cab=(0, 8, 0), ojos=(.6,))),
         (.760, dict(cad=(0, -7, 0), tor=(0, -14, 0), pel=(.0, .310, .000), **ab(1.900), **pi, cab=(0, 40, 0), hl=(8, -6), hr=(8, -6), boca=(.35,), ojos=(.3,), dl=ABI, dr=ABI)),
         (1.120, dict(cad=(0, -8, 0), tor=(0, -15, 0), pel=(.0, .350, .000), **ab(1.960), **pi, cab=(0, 42, 0), boca=(.25,))),
         (1.380, dict(cad=(-6, -2, 0), tor=(0, -3, 0), pel=(.0, .120, .010), **ab(1.560, .560, .080), pl=H((.030, -.770, .080), (0, -.75, .66), (0, -.66, -.75), (.1, .2, 1)), pr=H((-.030, -.760, -.080), (0, -.80, .6), (0, -.6, -.8), (-.1, .2, 1)), cab=(0, 10, 0), hl=(0, 0), hr=(0, 0), boca=(0,), ojos=(0,))),
         (1.500, dict(cad=(-14, 6, 0), tor=(0, 8, 0), pel=(.0, -.080, .010), pl=P(.128, .270, 12, 10), pr=P(-.158, -.120, -42, 22), cab=(0, 0, 0))),
         (1.600, dict(cad=(-20, 8, 0), tor=(-2, 13, 0), pel=(.0, -.140, .010), ml=J(GI), mr=J(GD), dl=(-.4, 0), dr=(.6, .5), pl=P(.128, .270, 12, 0), pr=P(-.158, -.120, -46, 6))),
         (1.820, GUARDIA)]
    return Kata(p, 1.82, K, 36)

# ---------------------------------------------------------------- el reposo con cosas que hacer, el dolor, el piso y la fogata
def quieto_2(p):
    """Se truena los nudillos contra la palma y después el cuello, a un lado y al otro. Sin sacarle los ojos de encima a nadie."""
    ju = lambda z, y=1.200: dict(mr=Mn((-.105, y, z), (.94, .10, .32), (.10, .90, -.40), (-.8, -.7, -.1)), ml=Mn((.125, y + .005, z + .015), (-.55, .55, .62), (-.55, -.05, -.83), (.8, -.7, -.1)))
    K = [(0, {}), (.45, dict(cad=(-10, 2, 0), tor=(0, 5, 0), pel=(-.008, -.040, .004), **ju(.300), dl=(-.4, .1), dr=(1, 1))), (.62, dict(**ju(.285), dl=(.9, .8), tor=(-3, 6, 0))), (.74, dict(**ju(.240, 1.185), dl=(1, .9), tor=(-7, 9, -2), hl=(4, 8), hr=(4, 8), cab=(0, -5, 0)), 'g'), (1.00, dict(**ju(.250, 1.190), tor=(-6, 8, -2))),
         (1.35, dict(**ju(.290), tor=(0, 4, 0), hl=(0, 0), hr=(0, 0), cab=(0, 0, 0))), (1.62, dict(cab=(-8, 4, -26), hl=(0, 0), hr=(5, 0))), (1.74, dict(cab=(-9, 5, -33)), 'g'), (2.00, dict(cab=(6, 3, 22), hr=(0, 0), hl=(5, 0))), (2.12, dict(cab=(7, 4, 30)), 'g'), (2.35, dict(cab=(0, 0, 0), hl=(0, 0), **ju(.290), dl=(.4, .2))), (2.62, dict(cad=(-22, 4, 0), tor=(-2, 8, 0), ml=J(GI), mr=J(GD), dl=(-.8, -.3), dr=(.8, .7))), (3.0, GUARDIA)]
    return Kata(p, 3.0, K, 30)
def quieto_3(p):
    """Junta las palmas, baja la cabeza y cierra los ojos: lo que se reza antes de pegar."""
    pa = lambda y, z: dict(ml=Mn((.030, y, z), (-.10, .95, .28), (-.10, .28, -.95), (.9, -.75, .05)), mr=Mn((-.030, y, z), (.10, .95, .28), (.10, .28, -.95), (-.9, -.75, .05)))
    K = [(0, {}), (.70, dict(cad=(-4, 0, 0), tor=(0, 2, 0), pel=(-.004, -.022, .000), **pa(1.150, .235), dl=(-1.45, -.7), dr=(-1.45, -.7), pr=P(-.120, .040, -20, 0), pl=P(.120, .110, 14), cab=(0, 0, 0))), (1.20, dict(cab=(0, -20, 0), tor=(0, 11, 0), cad=(-3, 6, 0), pel=(-.002, -.034, -.024), ojos=(1,), **pa(1.115, .270))), (2.05, dict(cab=(0, -22, 0), tor=(0, 12, 0), cad=(-3, 6, 0), pel=(-.002, -.036, -.026), ojos=(1,), **pa(1.112, .272))), (2.45, dict(cab=(0, 0, 0), tor=(0, 2, 0), cad=(-4, 0, 0), pel=(-.004, -.022, .000), ojos=(0,), **pa(1.150, .235))), (3.05, dict(cad=(-20, 4, 0), tor=(-2, 7, 0), pel=(-.010, -.070, .006), ml=J(GI), mr=J(GD), dl=(-.7, -.3), dr=(.7, .6), pr=P(-.158, -.120, -44, 8), pl=P(.128, .270, 13))), (3.4, GUARDIA)]
    return Kata(p, 3.4, K, 30)
def quieto_4(p):
    """La venda de la derecha se le aflojó: la muerde, tira con la otra mano y prueba el puño."""
    K = [(0, {}), (.55, dict(cad=(-16, 3, 0), tor=(4, 9, 0), pel=(-.010, -.045, .004), mr=Mn((-.120, 1.345, .285), (.80, .45, .35), (.10, .45, -.88), (-.75, -.8, .1)), dr=(.5, .4), ml=Mn((.110, 1.180, .290), (-.70, .55, .40), (-.55, -.20, -.80), (.8, -.8, 0)), cab=(-9, -14, -6))),
         (.95, dict(mr=Mn((-.075, 1.395, .240), (.86, .38, .25), (.10, .30, -.95), (-.75, -.8, .1)), ml=Mn((.075, 1.290, .285), (-.85, .45, .20), (-.35, -.35, -.85), (.8, -.8, 0)), dl=(.9, .8), boca=(.75,), cab=(-13, -17, -9))), (1.10, dict(boca=(.10,), cab=(-13, -16, -9))),
         (1.32, dict(mr=Mn((-.150, 1.300, .330), (.80, .45, .35), (.10, .45, -.88), (-.75, -.8, .1)), ml=Mn((.175, 1.215, .270), (-.85, .40, .28), (-.35, -.35, -.85), (.85, -.7, -.1)), cab=(10, 5, 14), dr=(1, 1), hl=(4, -4), tor=(8, 5, 2), boca=(.12,)), 'g'), (1.62, dict(cab=(12, 5, 15), tor=(8, 5, 2), mr=Mn((-.155, 1.295, .335), (.80, .45, .35), (.10, .45, -.88), (-.75, -.8, .1)), ml=Mn((.180, 1.210, .270), (-.85, .40, .28), (-.35, -.35, -.85), (.85, -.7, -.1)))),
         (1.95, dict(boca=(0,), cab=(-8, -14, -3), hl=(0, 0), mr=Mn((-.140, 1.240, .370), (.30, .85, .42), (.80, .05, -.60), (-.7, -.9, 0)), dr=(-1.1, -.6), ml=J(GI), dl=(.2, .1), tor=(2, 7, 0))), (2.25, dict(dr=(1, 1), mr=Mn((-.140, 1.245, .365), (.25, .88, .40), (.80, .05, -.60), (-.7, -.9, 0)))), (2.50, dict(dr=(-.6, -.3))), (2.78, dict(dr=(1.05, 1), cab=(-6, -10, -2))), (3.10, dict(cab=(0, 0, 0), cad=(-22, 4, 0), tor=(-2, 7, 0), mr=J(GD), dl=(-.5, -.2))), (3.5, GUARDIA)]
    return Kata(p, 3.5, K, 30)
def quieto_5(p):
    """Pelea con su sombra: dos cortos sin fuerza, la cintura que esquiva a los dos lados y un derecho que no le pega a nadie."""
    CA_ = Mn((.135, 1.255, .295), (-.10, .72, .66), (-.66, .50, -.45), (.70, -.9, -.2))
    K = [(0, {}), (.30, dict(pel=(-.016, -.070, -.010), cad=(-30, 5, 0), tor=(-6, 7, -2), ml=CA_, dl=(.7, .6), dr=(1, .9))), (.46, dict(cad=(-35, 5, 0), tor=(-15, 6, 2), pel=(.006, -.066, .030), ml=E_('l', BL, .90, 14), mr=J(CHD), dl=(1, 1), hl=(3, 6)), 'g'), (.66, dict(cad=(-30, 5, 0), tor=(-8, 7, 0), pel=(-.008, -.070, .010), ml=CA_, hl=(0, 0))), (.80, dict(cad=(-36, 5, 0), tor=(-16, 6, 2), pel=(.010, -.064, .036), ml=E_('l', BL, .92, 14), hl=(3, 6)), 'g'),
         (1.02, dict(cad=(-24, 7, 0), tor=(-4, 10, 0), pel=(-.006, -.085, .010), ml=J(CHI), hl=(0, 0))), (1.30, dict(cad=(-20, 12, 9), tor=(4, 20, 14), pel=(.070, -.165, .012), cab=(0, -2, 10))), (1.62, dict(cad=(-30, 10, -8), tor=(-10, 16, -13), pel=(-.070, -.150, .016), cab=(0, -2, -9))), (1.90, dict(cad=(-18, 8, 0), tor=(6, 9, 2), pel=(-.010, -.085, .020), cab=(0, 0, 0), mr=Mn((-.165, 1.215, .130), (.10, .55, .83), (.86, .30, -.30), (-.80, -.6, -.4)))),
         (2.06, dict(cad=(6, 8, 2), tor=(24, 9, 3), pel=(.028, -.078, .066), mr=E_('r', BL, .90, 8), dr=(1, 1), hr=(3, 8), pr=P(-.158, -.120, -14, 30)), 'g'), (2.30, dict(cad=(-10, 6, 0), tor=(4, 8, 0), pel=(.0, -.070, .030), mr=J(CHD), hr=(0, 0), pr=P(-.158, -.120, -34, 14))), (2.75, dict(cad=(-22, 3, 0), tor=(-2, 5, 0), pel=(-.010, -.046, .008), ml=J(GI), mr=J(GD), dl=(-.9, -.4), dr=(.5, .4), pr=PD)), (3.30, GUARDIA)]
    return Kata(p, 3.3, K, 36)
def quieto_6(p):
    """Se agacha y apoya los dedos en la tierra: escucha con la mano. Mira hacia donde sintió algo, se frota el polvo y vuelve a la guardia."""
    ro = Mn((.165, .585, .400), (-.55, -.45, .70), (-.55, .65, -.1), (.85, -.2, -.5)); su = Mn((-.090, .135, .455), (.10, -.70, .70), (.88, .25, .1), (-.75, .25, -.5))
    K = [(0, {}), (.45, dict(cad=(-16, 8, 0), tor=(0, 14, 0), pel=(-.006, -.165, .010), pr=P(-.150, -.230, -36, 30), ml=Mn((.240, .950, .360), (-.20, -.05, .98), (-.75, .6, 0), (.8, -.5, -.4)), mr=Mn((-.220, .800, .340), (.05, -.45, .89), (.80, .4, .2), (-.8, -.3, -.5)), dl=(-.4, -.1), dr=(-.7, -.2), cab=(0, -10, 0))), (.95, dict(cad=(-4, 27, -3), tor=(10, 48, -5), pel=(.0, -.440, -.010), pr=P(-.140, -.330, -24, 62), ml=ro, mr=su, dl=(.1, .1), dr=(-.9, -.4), cab=(0, -24, 0))),
         (1.55, dict(cab=(0, -27, 0), tor=(10, 50, -5), ojos=(.75,), mr=su)), (1.78, dict(cab=(0, -25, 0), ojos=(.75,))), (1.98, dict(cab=(34, 6, 2), ojos=(-.1,), tor=(14, 46, -5), mr=su)), (2.35, dict(cab=(34, 6, 2), cad=(-4, 27, -3), pel=(.0, -.440, -.010), tor=(14, 46, -5), mr=su)), (2.62, dict(cab=(6, -14, 0), ojos=(0,), cad=(-8, 14, 0), tor=(2, 20, 0), pel=(.0, -.400, .020), mr=Mn((-.095, .640, .380), (.25, .50, .83), (.70, .45, -.5), (-.6, -.8, -.3)), dr=(.35, .75))), (2.80, dict(dr=(.50, 1.0))), (2.95, dict(dr=(.35, .7))), (3.10, dict(dr=(-.6, -.3), cab=(0, -4, 0), tor=(0, 14, 0), pel=(-.002, -.330, .024))),
         (3.50, dict(cad=(-18, 6, 0), tor=(-1, 10, 0), pel=(-.008, -.130, .014), pr=P(-.158, -.120, -42, 12), ml=J(GI), mr=J(GD), dl=(-.8, -.3), dr=(.5, .4), cab=(0, 0, 0))), (4.0, GUARDIA)]
    return Kata(p, 4.0, K, 30)
def _duele(p, g):
    """El golpe que recibe: el cuerpo entero cede de un tirón y vuelve a la guardia. `g`: hacia dónde lo empuja (x, z)."""
    x, z = g; at = z < 0; bz = dict(ml=Mn((.330 - .06 * x, 1.180 + .06 * at, .330 + .10 * at), (.15, .60, .75), (-.6, .5, -.4), (.8, -.6, -.2)), mr=Mn((-.330 - .06 * x, 1.120 + .08 * at, .230 + .10 * at), (-.15, .60, .75), (.6, .5, -.4), (-.8, -.6, -.2)))
    K = [(0, {}), (.060, dict(cad=(-24 - 8 * x, 4 + 6 * z, 7 * x), tor=(-2 - 20 * x, 7 + 22 * z, 17 * x), pel=(-.012 + .055 * x, -.105, .010 + .070 * z), cab=(-16 * x, -9 * z + 5 * at, 15 * x), dl=(-.9, -.4), dr=(-.2, 0), hl=(5, -4), hr=(5, -4), boca=(.55,), ojos=(.8,), pr=P(-.158, -.120, -46, 14 if z >= 0 else 0), pl=P(.128, .270, 12, 12 if z < 0 else 0)), 'a'), (.085, bz), (.150, dict(cad=(-24 - 6 * x, 4 + 7 * z, 6 * x), tor=(-2 - 16 * x, 7 + 18 * z, 14 * x), pel=(-.012 + .060 * x, -.120, .010 + .075 * z), cab=(-10 * x, -14 * z, 9 * x), boca=(.35,), ojos=(.6,))), (.360, GUARDIA)]
    return Kata(p, .36, K, 40)
herido_f, herido_b, herido_l, herido_r = (lambda p: _duele(p, (.15, -1))), (lambda p: _duele(p, (0, 1))), (lambda p: _duele(p, (-1, .1))), (lambda p: _duele(p, (1, .1)))
def aturdido(p, D=1.8):
    """Las rodillas flojas, la cabeza que da vueltas, los brazos a medio subir."""
    base = dict(pel=(-.006, -.120, .000), cad=(-18, 8, 0), tor=(0, 13, 0), cab=(0, -16, 0), ml=Mn((.300, 1.010, .270), (.05, -.10, .99), (-.70, .70, 0), (.7, -.6, -.4)), mr=Mn((-.300, .960, .170), (-.05, -.35, .93), (.70, .70, .2), (-.7, -.6, -.4)), dl=(-.1, 0), dr=(.1, 0), ojos=(.55,), boca=(.30,), pr=P(-.158, -.120, -46, 0))
    m = Kata(p, D, [(0, {})], 24, True, base=base); u = m.t / D; c = lambda a, f0, n=1: onda1(u, a, f0, n); m.mas = dict(pel=np.stack([c(.034, 0), c(.014, .1, 2), c(.022, .25)], 1), cad=np.stack([c(3, .1), c(3, .25), c(4.5, .02)], 1), tor=np.stack([c(5, .15), c(5, .30), c(8, .06)], 1), cab=np.stack([c(10, .35), c(8, .45), c(17, .16)], 1), ojos=c(.25, .2, 2), ml=np.stack([c(.035, .12), c(.030, .3, 2), c(.030, .4)], 1), mr=np.stack([c(.035, .18), c(.026, .55, 2), c(.030, .5)], 1)); return m
def morir_1(p):
    """Aguanta el golpe, da un paso atrás, se le van las rodillas; se queda sentado en los talones un instante, con la cabeza baja, y cae de lado."""
    CAI_ = dict(cad=(-14, 16, 80), tor=(14, 20, 10), pel=(-.060, -.685, .020), cab=(22, -22, 97), pl=H((-.560, -.030, .170), (-.55, .10, .83), (-.80, .1, -.55), (-.15, .05, 1)), pr=H((-.520, -.170, .260), (-.60, -.10, .80), (-.75, -.2, -.6), (-.25, .10, 1)))
    K = [(0, {}), (.070, dict(cad=(-34, -4, 2), tor=(-18, -14, 4), pel=(-.020, -.070, -.060), cab=(4, 16, 6), ml=Mn((.330, 1.290, .380), (.1, .7, .7), (-.6, .5, -.4), (.8, -.6, -.2)), mr=Mn((-.300, 1.200, .280), (-.1, .6, .75), (.6, .5, -.4), (-.8, -.6, -.2)), dl=(-1, -.5), dr=(-.3, -.1), boca=(.9,), ojos=(.7,)), 'a'),
         (.200, dict(pr=P(-.158, -.120, -46, 20), pel=(-.024, -.080, -.120), ml=Mn((.215, 1.260, .235), (-.38, .72, .30), (-.42, .66, -.10), (.85, -.5, -.05)))), (.340, dict(cad=(-30, 4, 2), tor=(-6, 4, 4), pel=(-.030, -.130, -.180), pr=P(-.190, -.380, -50, 6), ml=Mn((.045, 1.180, .030), (-.75, .35, -.30), (.05, .75, .35), (.85, -.4, .1)), mr=Mn((-.310, 1.020, .000), (-.1, -.3, .95), (.6, .75, .2), (-.8, -.4, -.5)), cab=(0, -4, 0), boca=(.4,), ojos=(.3,))),
         (.560, dict(cad=(-26, 10, 0), tor=(-4, 14, 3), pel=(-.024, -.225, -.150), cab=(0, 0, 0), dl=(.2, .1))), (.800, dict(cad=(-16, 6, 0), tor=(0, 16, 2), pel=(-.020, -.395, -.060), pl=P(.128, .270, 10, 40), pr=P(-.190, -.380, -30, 60), cab=(0, -16, 0))),
         (.930, dict(cad=(-10, 8, 0), tor=(0, 22, 3), pel=(-.016, -.465, -.040), pl=H((.030, -.325, -.150), (.05, -.62, -.78), (0, .78, -.62), (.10, .0, 1)), pr=P(-.170, -.380, -14, 70), ml=Mn((.260, .720, .260), (.05, -.85, .45), (-.4, .4, .8), (.7, -.4, -.5)), mr=Mn((-.260, .700, .200), (-.05, -.85, .45), (.4, .4, .8), (-.7, -.4, -.5)), dl=(-.3, 0), dr=(-.2, 0), cab=(2, -28, 4), boca=(.2,), ojos=(.7,))),
         (1.120, dict(cad=(-10, 6, 6), tor=(2, 24, 10), pel=(-.010, -.530, -.060), pl=H((.030, -.268, -.125), (.05, -.30, -.95), (0, .95, -.30), (.10, .0, 1)), pr=H((-.040, -.268, -.125), (-.05, -.30, -.95), (0, .95, -.30), (-.10, .0, 1)), cab=(4, -34, 14))),
         (1.235, dict(cad=(-11, 9, 24), tor=(5, 25, 16), pel=(-.018, -.570, -.040), cab=(8, -30, 32), mr=Mn((-.040, .560, .360), (.30, -.70, .62), (.50, .55, .4), (-.7, .3, -.1)), ml=Mn((.480, .470, .300), (.45, -.50, .72), (-.5, .4, .7), (.6, .0, -.7)))),
         (1.340, dict(cad=(-12, 12, 52), tor=(8, 24, 22), pel=(-.030, -.640, .000), cab=(14, -24, 56), pl=H((-.340, -.110, -.080), (-.40, -.30, .5), (-.50, .3, -.80), (-.10, 0, 1)), pr=H((-.330, -.200, -.020), (-.45, -.40, .5), (-.50, .1, -.85), (-.20, 0, 1)), ml=Mn((.640, .150, .300), (.75, -.15, .60), (-.55, .2, .8), (.4, .3, -.8)), mr=Mn((.120, .260, .420), (.50, -.70, .45), (.55, .65, .4), (-.6, .6, .3)), ojos=(1,)),),
         (1.420, dict(**CAI_, ml=Mn((.700, .070, .330), (.72, -.05, .68), (-.65, .15, .72), (.4, .3, -.8)), mr=Mn((.420, .075, .455), (.55, -.16, .82), (.80, .30, -.5), (-.55, .70, .15)), boca=(.12,), dl=(.0, 0), dr=(.1, 0)), 'l'),
         (1.500, dict(pel=(-.060, -.676, .022), cab=(22, -20, 94))), (1.580, dict(**CAI_)), (1.700, dict(**CAI_, ml=Mn((.700, .068, .330), (.72, -.05, .68), (-.65, .15, .72), (.4, .3, -.8)), mr=Mn((.425, .070, .460), (.55, -.16, .82), (.80, .30, -.5), (-.55, .70, .15))))]
    return Kata(p, 1.7, K, 36)
def rodar(p):
    """Se tira de cabeza por encima del hombro y sale de pie: la vuelta es de la biblioteca UAL (CC0), al doble de rápido, con la salida y la llegada en su guardia."""
    D, fps = .72, 44.0; m = Kata(p, D, [(0, {})], fps); m.arma(); g = m.copia(); o = cu.de_ual(m.e, 'Roll'); n = m.n; x = np.linspace(0, 1, n); f_ = np.interp(x, [0, .10, .78, 1.0], [.02, .16, .80, .97]) * o.dur; k = o.tiempo(lambda t: f_[:len(t)], n); w = sm(0, .10, x) * sm(1.0, .74, x); m.q = qslerp(g.q, k.q, np.repeat(w[:, None], g.q.shape[1], 1)); m.r = g.r + (k.r - g.r) * w[:, None]
    for l in 'lr': m.dedos(l, .5 * w)
    m.pie_fuera = {l: np.zeros(n) for l in 'lr'}; m.clavado = {l: np.zeros(n, bool) for l in 'lr'}; m.fuera = {l: np.zeros(n) for l in 'lr'}; m.hecho = True; return m
def levantarse(p):
    """De espaldas en el piso: junta las piernas sobre el pecho, las manos detrás de las orejas, y de un latigazo cae de pie."""
    base = dict(cad=(0, -88, 0), tor=(0, 4, 0), pel=(.0, -.765, -.160), cab=(0, -4, 0), ml=Mn((.420, .060, -.420), (.35, .0, .93), (-.1, 1, 0), (.8, .2, -.5)), mr=Mn((-.420, .060, -.420), (-.35, .0, .93), (.1, 1, 0), (-.8, .2, -.5)), dl=(.0, 0), dr=(.0, 0), pl=H((.070, -.050, .770), (.25, .85, .45), (.0, -.45, .88), None), pr=H((-.070, -.045, .760), (-.25, .85, .45), (.0, -.45, .88), None), ojos=(.8,), hl=(0, 0), hr=(0, 0), boca=(0,))
    or_ = dict(ml=Mn((.245, .085, -.900), (-.15, -.12, .97), (-.80, .55, .05), (.4, 1, .1)), mr=Mn((-.245, .085, -.900), (.15, -.12, .97), (.80, .55, .05), (-.4, 1, .1)))
    K = [(0, base), (.160, dict(ojos=(0,), cab=(0, -14, 0), pel=(.0, -.765, -.160), pl=H((.075, .120, .690), (.2, .85, .4), (0, -.4, .9), None), pr=H((-.075, .110, .690), (-.2, .85, .4), (0, -.4, .9), None))),
         (.340, dict(cad=(0, -118, 0), tor=(0, 26, 0), pel=(.0, -.640, -.220), cab=(0, -30, 0), **or_, dl=(-.9, -.4), dr=(-.9, -.4), pl=H((.065, .470, .180), (.1, .5, -.85), (0, .85, .5), None), pr=H((-.065, .460, .190), (-.1, .5, -.85), (0, .85, .5), None))),
         (.480, dict(cad=(0, -142, 0), tor=(0, 40, 0), pel=(.0, -.560, -.300), **or_, pl=H((.055, .370, -.300), (.05, .1, -1), (0, 1, .1), None), pr=H((-.055, .360, -.290), (-.05, .1, -1), (0, 1, .1), None))),
         (.545, dict(cad=(0, -138, 0), tor=(0, 38, 0), pel=(.0, -.550, -.290), **or_)), (.600, dict(**or_)),
         (.650, dict(cad=(0, -88, 0), tor=(0, -20, 0), pel=(.0, -.330, -.080), cab=(0, 6, 0), ml=Mn((.330, .300, -.600), (.10, -.60, .70), (-.80, .50, .3), (.8, .05, -.49)), mr=Mn((-.330, .300, -.600), (-.10, -.60, .70), (.80, .50, .3), (-.8, .05, -.49)), pl=H((.090, .440, .640), (.05, .75, .65), (0, -.65, .75), None), pr=H((-.090, .430, .640), (-.05, .75, .65), (0, -.65, .75), None))),
         (.740, dict(cad=(0, -48, 0), tor=(0, -26, 0), pel=(.0, -.200, .080), cab=(0, 2, 0), ml=Mn((.460, .660, -.120), (.40, -.30, .80), (-.55, .75, .2), (.15, -.68, -.71)), mr=Mn((-.460, .660, -.120), (-.40, -.30, .80), (.55, .75, .2), (-.15, -.68, -.71)), pl=H((.110, -.450, .560), (.1, .25, .96), (0, -.96, .25), None), pr=H((-.110, -.450, .560), (-.1, .25, .96), (0, -.96, .25), None))),
         (.820, dict(cad=(-2, -10, 0), tor=(0, 10, 0), pel=(.0, -.380, .120), cab=(0, 6, 0), pl=P(.150, .420, 14, 0), pr=P(-.150, .400, -14, 0), dl=(-.6, -.2), dr=(-.6, -.2))),
         (.920, dict(cad=(-4, 20, 0), tor=(0, 26, 0), pel=(.0, -.420, .140), cab=(0, 0, 0), ml=Mn((.310, .640, .760), (.0, -.05, 1), (-.8, .6, 0), (.6, -.7, -.3)), mr=Mn((-.310, .640, .740), (.0, -.05, 1), (.8, .6, 0), (-.6, -.7, -.3)))),
         (1.080, dict(cad=(-12, 12, 0), tor=(0, 18, 0), pel=(.0, -.230, .120), pl=P(.150, .420, 14, 0), pr=P(-.150, .400, -24, 16))), (1.260, dict(cad=(-22, 6, 0), tor=(-2, 9, 0), pel=(-.004, -.110, .050), pr=P(-.158, -.120, -44, 10), ml=J(GI), mr=J(GD), dl=(-.6, -.2), dr=(.7, .6), pl=P(.150, .420, 14, 4))), (1.390, dict(pl=P(.128, .270, 12))), (1.500, GUARDIA)]
    m = Kata(p, 1.5, K, 40, base=base); m.del_pecho = (.80, 1.02); return m
def canalizar(p, D=2.0):
    """Entre las manos algo da vueltas y no lo suelta: el jinete, las palmas que ruedan una sobre otra."""
    base = dict(pel=(.0, -.170, .020), cad=(-4, 6, 0), tor=(0, 10, 0), cab=(0, -4, 0), ml=Mn((.110, 1.130, .330), (-.75, .15, .62), (-.35, .85, -.4), (.85, -.55, -.1)), mr=Mn((-.110, 1.130, .330), (.75, .15, .62), (.35, .85, -.4), (-.85, -.55, -.1)), dl=(-.7, -.3), dr=(-.7, -.3), pl=P(.230, .150, 28), pr=P(-.230, .000, -34, 0), ojos=(.15,))
    m = Kata(p, D, [(0, {})], 24, True, base=base); u = m.t / D; c = lambda a, f0, n=1: onda1(u, a, f0, n); m.mas = dict(pel=np.stack([c(.018, .2), c(.010, .1, 2), c(.010, .4)], 1), cad=np.stack([c(3, .3), c(1.5, .1, 2), c(1.6, .2)], 1), tor=np.stack([c(6, .35), c(1.5, .2, 2), c(2, .25)], 1), ml=np.stack([c(.050, .0), c(.110, .25), c(.045, .0)], 1), mr=np.stack([c(-.050, .0), c(-.110, .25), c(-.045, .0)], 1)); return m
def lanzar(p):
    """Lo que se tira con la mano: la palma derecha sale del pecho y la otra vuelve a la cadera."""
    K = [(0, {}), (.120, dict(cad=(-40, 7, -1), tor=(-22, 7, -3), pel=(-.024, -.090, -.024), mr=Mn((-.170, 1.250, .060), (.10, .80, .55), (.85, .10, -.5), (-.8, -.5, -.4)), ml=Mn((.090, 1.330, .470), (-.10, .92, .38), (-.92, -.05, -.38), (.6, -.9, 0)), dl=(-.9, -.4), dr=(-.8, -.4))), (.280, dict(cad=(16, 8, 2), tor=(30, 9, 3), pel=(.038, -.085, .120), mr=E_('r', BL, .97, 0, (-.7, -.7, -.2), (.12, .88, .46)), dr=ABI, ml=J(CAI), dl=(.9, .8), hr=(4, 12), pl=P(.128, .340, 6), pr=P(-.158, -.120, 6, 42)), 'g'), (.390, dict(cad=(17, 8, 2), tor=(31, 10, 3), pel=(.038, -.090, .124))), (.580, dict(cad=(-10, 6, 0), tor=(3, 8, 0), pel=(.0, -.075, .045), ml=J(GI), mr=J(GD), dl=(0, 0), dr=(.5, .4), hr=(0, 0), pr=P(-.158, -.120, -34, 12), pl=P(.128, .340, 10))), (.760, GUARDIA)]
    return Kata(p, .76, K, 45)
def entrada(p):
    """Sale del portal caminando, sin apuro. Junta las palmas sobre la cuenta mayor del collar, cierra los ojos y, al abrir las manos, la brasa de adentro está encendida. Queda en guardia."""
    cu_ = lambda y, z, a=.050: dict(ml=Mn((a, y, z), (-.55, .55, .62), (-.55, -.35, -.75), (.85, -.7, .05)), mr=Mn((-a, y, z), (.55, .55, .62), (.55, -.35, -.75), (-.85, -.7, .05)))
    col = lambda z, f_: dict(ml=Mn((.270, .885 + .02 * abs(f_), z + .05 + .15 * f_), (.08, -.86, .50), (-.45, .20, .87), (.55, -.55, -.75)), mr=Mn((-.270, .885 + .02 * abs(f_), z + .05 - .15 * f_), (-.08, -.86, .50), (.45, .20, .87), (-.55, -.55, -.75)))
    an = lambda z, f_, y=-.040: dict(pel=(-.020 * f_, y, z), cad=(-8 * f_, 3, 2.5 * f_), tor=(13 * f_, 4, -3 * f_), **col(z, -f_))
    K = [(0, dict(**an(-1.860, -1), pl=P(.085, -1.830, 8), pr=P(-.085, -2.050, -8, 40), dl=(.3, .2), dr=(.3, .2), cab=(0, -4, 0), ojos=(0,))), (.350, dict(**an(-1.575, 0, -.056), pr=P(-.085, -1.330, -8, 0, 9), pl=P(.085, -1.830, 8, 22))), (.470, dict(pl=P(.085, -1.830, 8, 48), pr=P(-.085, -1.330, -8, 0, 2))), (.670, dict(**an(-1.300, 1), pr=P(-.085, -1.330, -8, 0))), (1.000, dict(**an(-1.035, 0, -.056), pl=P(.085, -.780, 8, 0, 9), pr=P(-.085, -1.330, -8, 22))), (1.120, dict(pr=P(-.085, -1.330, -8, 48), pl=P(.085, -.780, 8, 0, 2))), (1.320, dict(**an(-.770, -1), pl=P(.085, -.780, 8, 0))), (1.650, dict(**an(-.505, 0, -.056), pr=P(-.090, -.250, -14, 0, 9), pl=P(.085, -.780, 8, 22))), (1.770, dict(pl=P(.085, -.780, 8, 48), pr=P(-.090, -.250, -16, 0, 2))), (2.000, dict(**an(-.235, 1), pr=P(-.090, -.250, -18, 0))), (2.350, dict(cad=(-10, 4, 0), tor=(-2, 5, 0), pel=(-.006, -.055, -.035), **col(-.02, 0), pl=P(.128, .270, 12, 0), pr=P(-.090, -.250, -24, 20))), (2.450, dict(pr=P(-.090, -.250, -28, 26))), (2.700, dict(cad=(-14, 2, 0), tor=(-2, 4, 0), pel=(-.008, -.042, .000), pr=P(-.158, -.120, -42, 0), cab=(0, 0, 0), **col(.0, .15))),
         (3.000, dict(cad=(-10, 2, 0), tor=(0, 6, 0), pel=(-.006, -.040, .002), ml=Mn((.200, 1.020, .280), (-.30, .35, .88), (-.8, .4, -.3), (.8, -.7, -.1)), mr=Mn((-.200, 1.020, .280), (.30, .35, .88), (.8, .4, -.3), (-.8, -.7, -.1)), dl=(-.3, 0), dr=(-.3, 0), cab=(0, -8, 0))), (3.350, dict(cad=(-6, 2, 0), tor=(0, 9, 0), **cu_(1.120, .255), dl=(-.1, .1), dr=(-.1, .1), cab=(0, -17, 0), ojos=(.7,))), (3.600, dict(**cu_(1.125, .235, .042), dl=(.15, .2), dr=(.15, .2), ojos=(1,), cab=(0, -20, 0), pel=(-.004, -.058, -.004))), (3.900, dict(**cu_(1.130, .228, .040), dl=(.25, .3), dr=(.25, .3), cab=(0, -21, 0), tor=(0, 11, 0), pel=(-.004, -.066, -.006), ojos=(1,))),
         (4.040, dict(ml=Mn((.160, 1.150, .330), (-.10, .75, .65), (-.75, -.20, -.63), (.8, -.7, 0)), mr=Mn((-.160, 1.150, .330), (.10, .75, .65), (.75, -.20, -.63), (-.8, -.7, 0)), dl=(-1.1, -.6), dr=(-1.1, -.6), tor=(0, -1, 0), cad=(-7, 0, 0), pel=(-.004, -.024, .000), cab=(0, 3, 0), ojos=(-.15,), hl=(5, -3), hr=(5, -3)), 'a'), (4.300, dict(ml=Mn((.215, 1.150, .335), (-.02, .70, .70), (-.75, -.10, -.65), (.8, -.7, 0)), mr=Mn((-.215, 1.145, .330), (.02, .70, .70), (.75, -.10, -.65), (-.8, -.7, 0)), cab=(0, 0, 0), ojos=(0,), tor=(0, 2, 0))), (4.620, dict(cad=(-26, 6, 0), tor=(-4, 9, 0), pel=(-.014, -.086, .012), ml=J(Mn((.160, 1.230, .400), (-.16, .74, .62), (-.72, .20, -.52), (.62, -1, -.12))), mr=J(GD), dl=(-.7, -.3), dr=(1, .9), hl=(0, 0), hr=(0, 0), pr=P(-.158, -.120, -48, 2), pl=P(.128, .270, 12))), (5.0, GUARDIA)]
    m = Kata(p, 5.0, K, 30); return m
SENTADO = dict(cad=(0, -3, 0), tor=(0, 5, 0), pel=(.0, -.728, -.010), cab=(0, -7, 0), pl=H((-.205, -.088, .300), (-.93, -.10, .20), (-.25, .35, .90), (.95, -.16, .52)), pr=H((.195, -.045, .330), (.93, -.05, .20), (.25, .60, .75), (-.95, -.16, .52)), ml=Mn((.116, .222, .200), (-.95, -.10, .28), (-.22, .42, .88), (.85, -.3, -.5)), mr=Mn((-.106, .250, .212), (.95, -.10, .28), (.22, .42, .88), (-.85, -.3, -.5)), dl=(-.35, .35), dr=(-.35, .35), ojos=(1,), boca=(0,), hl=(-2, 0), hr=(-2, 0))
def fogata(p, D=5.2):
    """En flor de loto junto al fuego. Respira hondo, una vez, y otra. Una brasa le pasa por delante de la cara y no parpadea."""
    m = Kata(p, D, [(0, {})], 24, True, base=SENTADO); u = m.t / D; f_ = np.where(u < .44, .5 - .5 * np.cos(np.pi * u / .44), .5 + .5 * np.cos(np.pi * (u - .44) / .56)); c = lambda a, f0, n=1: onda1(u, a, f0, n); m.mas = dict(pel=np.stack([c(.003, .2), 0 * u, 0 * u], 1), tor=np.stack([c(.6, .3), -4.4 * f_ + 1.4, c(.5, .1)], 1), cad=np.stack([0 * u, -1.0 * f_, 0 * u], 1), cab=np.stack([c(1.0, .5), 1.8 * f_ - .8 + c(.5, .2), c(.7, .15)], 1), hl=np.stack([4.0 * f_, -1.5 * f_], 1), hr=np.stack([4.0 * f_, -1.5 * f_], 1), ml=np.stack([0 * u, .010 * f_, .010 * f_], 1), mr=np.stack([0 * u, .010 * f_, .010 * f_], 1), dl=np.stack([c(.05, .1), c(.05, .3), c(.05, .2)], 1), dr=np.stack([c(.05, .4), c(.05, .6), c(.05, .5)], 1)); return m
def elegido(p):
    """Abre los ojos, se levanta de un solo hilo sin apoyar las manos y toma la guardia."""
    K = [(0, SENTADO), (.260, dict(ojos=(1,), cab=(0, -7, 0), tor=(0, 3, 0))), (.340, dict(ojos=(0,))), (.560, dict(cab=(0, 3, 0), tor=(0, 0, 0), pel=(.0, -.728, -.010), cad=(0, -3, 0), ml=Mn((.150, .300, .250), (-.70, .10, .70), (-.5, .4, -.7), (.85, -.3, -.5)), mr=Mn((-.150, .310, .250), (.70, .10, .70), (.5, .4, -.7), (-.85, -.3, -.5)), pl=SENTADO['pl'], pr=SENTADO['pr'])),
         (.800, dict(cad=(0, 24, 0), tor=(0, 38, 0), pel=(.0, -.655, .060), cab=(0, 4, 0), pl=P(-.115, .190, -38, 12, 22), pr=P(.115, .240, 38, 12, 22), ml=Mn((.150, .600, .610), (-.12, .30, .95), (-.80, .55, -.2), (.6, -1, -.1)), mr=Mn((-.150, .600, .610), (.12, .30, .95), (.80, .55, -.2), (-.6, -1, -.1)), dl=(-.9, -.4), dr=(-.9, -.4))), (1.050, dict(cad=(0, 24, 0), tor=(0, 32, 0), pel=(.0, -.400, .140), ml=Mn((.165, .930, .660), (-.10, .40, .91), (-.80, .55, -.2), (.6, -1, -.1)), mr=Mn((-.165, .930, .660), (.10, .40, .91), (.80, .55, -.2), (-.6, -1, -.1)))),
         (1.380, dict(cad=(-4, 3, 0), tor=(0, 4, 0), pel=(.0, -.055, .090), pl=P(-.115, .190, -24, 0), pr=P(.115, .240, 20, 0), cab=(0, 0, 0), ml=Mn((.215, 1.130, .420), (.02, .55, .83), (-.75, .60, -.3), (.7, -.9, -.2)), mr=Mn((-.215, 1.120, .400), (-.02, .55, .83), (.75, .60, -.3), (-.7, -.9, -.2)))), (1.480, dict(pr=P(.115, .240, 16, 10), pl=P(-.115, .190, -20, 0))), (1.760, dict(cad=(-22, 6, 0), tor=(-4, 8, 0), pel=(-.030, -.105, .050), pr=P(-.158, -.120, -44, 0), pl=P(-.115, .190, -10, 24), ml=Mn((.060, 1.080, .380), (-.6, .45, .6), (-.4, .6, -.7), (.7, -.9, -.1)), mr=Mn((-.300, 1.060, .080), (.1, .5, .86), (.8, .4, -.3), (-.8, -.5, -.5)), dl=(-1, -.5), dr=(.2, .1))),
         (1.980, dict(cad=(-30, 5, 0), tor=(-6, 7, 0), pel=(-.016, -.112, .014), pl=P(.128, .270, 12, 0), pr=P(-.158, -.120, -48, 0), ml=J(Mn((.170, 1.250, .420), (-.14, .78, .60), (-.72, .20, -.52), (.62, -1, -.12))), mr=J(GD), dl=(-.9, -.4), dr=(1, 1))), (2.160, dict(cad=(-23, 4, 0), tor=(-1, 7, 0), pel=(-.012, -.058, .010))), (2.600, GUARDIA)]
    return Kata(p, 2.6, K, 30, base=SENTADO)

LISTA = [('quieto', quieto, {}, {}), ('quieto_2', quieto_2, dict(truena=.74, truena_2=1.74, truena_3=2.12), {}), ('quieto_3', quieto_3, {}, {}), ('quieto_4', quieto_4, dict(tira=1.32), {}), ('quieto_5', quieto_5, {}, {}), ('quieto_6', quieto_6, dict(toca=.95, mira=1.98), {}), ('herido_f', herido_f, {}, {}), ('herido_b', herido_b, {}, {}), ('herido_l', herido_l, {}, {}), ('herido_r', herido_r, {}, {}), ('aturdido', aturdido, {}, {}), ('morir_1', morir_1, dict(rodillas=.93, cae=1.42), {}), ('rodar', rodar, {}, {}), ('levantarse', levantarse, dict(pisa=.82), {}), ('canalizar', canalizar, {}, {}), ('lanzar', lanzar, dict(suelta=.280), {}),
         ('entrada', entrada, dict(pie_r=.35, pie_l=1.0, pie_r_2=1.65, pie_l_2=2.35, levanta=3.0, enciende=4.0), {}), ('fogata', fogata, {}, {}), ('elegido', elegido, {}, {}),
         ('caminar', caminar, dict(pie_r=.0, pie_l=.52, pie_dr=1.04, pie_dl=1.56), {}), ('correr', correr, dict(pie_r=.0, pie_l=.36), {}), ('atacar_1', atacar_1, ATACA, {}),
         ('atacar_2', atacar_2, dict(golpe=.170, golpe_2=.415, golpe_3=.665), {}), ('atacar_3', atacar_3, dict(golpe=.180, golpe_2=.430, golpe_3=.722), {}), ('puno_a', puno_a, dict(golpe=.160, golpe_2=.400, golpe_3=.668), {}), ('puno_b', puno_b, dict(golpe=.160, golpe_2=.405, golpe_3=.672), {}), ('puno_remate', puno_remate, dict(golpe=.140, golpe_2=.300, golpe_3=.700), {}),
         ('rafaga', rafaga, dict(golpe=.512), {}), ('codo', codo, dict(golpe=.160, golpe_2=.402, golpe_3=.670), {}), ('palma', palma, dict(golpe=.165, golpe_2=.400, golpe_3=.668), {}), ('puno_eco', puno_eco, dict(golpe=.200, golpe_2=.475, golpe_3=.710), {}), ('rodilla', rodilla, dict(golpe=.385), {}),
         ('patada_voladora', patada_voladora, dict(golpe=.170, cae=.620), {}), ('paso_viento', paso_viento, dict(golpe=.125, cae=.425), {}), ('puno_dios', puno_dios, dict(golpe=.780), {}), ('puno_vendaval', puno_vendaval, dict(golpe=.330, suelta=.330), {}), ('ola_escarcha', ola_escarcha, dict(golpe=.300, suelta=.300), {}), ('navaja_viento', navaja_viento, dict(golpe=.310, suelta=.310), {}), ('cortina_viento', cortina_viento, dict(suelta=.600), {}), ('ciclon', ciclon, dict(golpe=.330, suelta=.330), {}), ('ojo_tifon', ojo_tifon, dict(suelta=.680), {}),
         ('mil_palmas', mil_palmas, dict(golpe=.175, suelta=.175), {}), ('palma_serena', palma_serena, dict(suelta=.520), {}), ('mantra_piedra', mantra_piedra, dict(golpe=.420, suelta=.420), {}), ('grulla', grulla, dict(suelta=.480), {}), ('lanza_espiritu', lanza_espiritu, dict(golpe=.320, suelta=.320), {}), ('campana_interior', campana_interior, dict(golpe=.390, suelta=.390), {}), ('loto_dorado', loto_dorado, dict(suelta=.480), {}), ('ascenso_espiritu', ascenso_espiritu, dict(suelta=.760), {})]
def clips(p, solo=None):
    """Todos (o los de `solo`), listos para soltarles la ropa."""
    O = []
    for n, fn, ev, k in LISTA:
        if not solo or n in solo: m = fn(p); m = m if getattr(m, 'hecho', False) else m.arma(); O.append(m.listo(n, vel=getattr(m, 'vel', 0.0), **k, **ev))
    return O
