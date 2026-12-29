"""El guardarropa de la gente del acto 1 (taller de gente.py). Dos clases de ropa:

* **Lo cosido** (talle, mangas, calzas, botas, cofias) se esculpe con masas sobre el cuerpo y se arruga por donde dobla.
* **Lo que cuelga** (faldas, mantos, chales, delantales largos) es un `Pano`: una red con peso que se suelta sobre el cuerpo parado y después otra vez en cada clip, con el cuerpo moviéndose adentro. Lo que hizo la red
  se guarda en cadenas de huesos (`tela_<pano>_<a>_<1..3>`) y los pesos de cada punto se calculan contra lo simulado: la rodilla empuja la falda, no la atraviesa. Lo que va encima de un paño (remiendos, delantal, estola,
  orlas) es el mismo paño corrido hacia afuera y usa sus pesos: nunca se cruzan.

La red y el reparto de pesos son los de la heroína (heroina_tela.py y heroina_vuelo.py)."""
import math, numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter1d, gaussian_filter
import gente as G
from gente import C, cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, ondas, campo_de, junta, manto, hondo, curva, pega, cerco, correa, c3, CENIZA, dice
import heroina_tela as H
from heroina_vuelo import _choca, _piso, _resuelve
from heroina_tela import _tensa, hilos, radio, rejilla
n3 = lambda *a: np.array(a, float)

# ================================================================ lo cosido
def talle(c, P, k=.045, tag=0, gordo=1.0):
    """El tronco de una prenda. P: [(hueso, alto, adelante, medio ancho, cuánto más ancho que hondo)] de abajo hacia arriba, en la figura de pie."""
    e = c.e
    for (b0, y0, z0, r0, a0), (b1, y1, z1, r1, a1) in zip(P, P[1:]): c.cap(c.w(b0, (0, y0, z0)), c.w(b1, (0, y1, z1)), r0 * e * gordo, r1 * e * gordo, k=k, tag=tag, chata=(c.giro_w(b0) @ n3(0, 0, 1), (a0 + a1) / 2))
def hombros(c, r=.070, y=1.452, x=.150, k=.045, tag=0):
    for s in (1, -1): c.huevo(c.w('clavicle', (x, y, -.034), s), n3(r, r * .78, r * .96) * c.e, c.giro_w('clavicle', s), k=k, tag=tag)
def manga(c, s, r=(.066, .058, .052, .050), hasta=.96, bolsa=0.0, boca=True, tag=1, k=.03, vuelta=0.0):
    """Una manga del hombro a `hasta` (0 el codo, 1 la muñeca). r: hombro, codo, medio antebrazo y boca. `bolsa`: lo que cuelga por atrás en una manga ancha (m)."""
    m, e = c.m, c.e; R = c.giro_m('upperarm', s); A = c.giro_m('lowerarm', s); a, b, d, g = r; c.huevo(m('upperarm', (.002, .02, 0), s), n3(a * 1.02, a * 1.16, a * 1.02) * e, R, k=k + .01, tag=tag); c.cap(m('upperarm', (0, .06, 0), s), m('upperarm', (0, 1, 0), s), a * .96 * e, b * e, k=k, tag=tag); c.huevo(m('lowerarm', (.002, .0, -.006), s), n3(b, b * 1.12, b) * e, A, k=k, tag=tag); h = min(hasta, .55); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, h, 0), s), b * .97 * e, d * e, k=k, tag=tag)
    if hasta > .55: c.cap(m('lowerarm', (0, h, 0), s), m('lowerarm', (0, hasta, 0), s), d * e, g * e, k=k * .7, tag=tag)
    if bolsa: c.cap(m('lowerarm', (0, .34, -.010), s), m('lowerarm', (0, hasta - .06, -.012 - bolsa * .55), s), d * .80 * e, (g * .66 + bolsa * .28) * e, k=.05, tag=tag, chata=(A[:, 0], 1.7)); c.cap(m('lowerarm', (0, hasta - .06, -.010), s), m('lowerarm', (0, hasta + .015, -.020 - bolsa), s), g * .84 * e, (.020 + bolsa * .20) * e, k=.04, tag=tag, chata=(A[:, 0], 1.6))
    if vuelta: c.tubo([m('lowerarm', (math.cos(t) * g * 1.04, hasta - .02, math.sin(t) * g * 1.04 - (bolsa * .5 if math.sin(t) < 0 else 0)), s) for t in np.linspace(0, 2 * math.pi, 15)], vuelta * e, k=.006, tag=tag)
    if boca:
        c.cap(m('lowerarm', (0, hasta - .22, 0), s), m('lowerarm', (0, hasta + .10, 0), s), (g - .016) * .8 * e, (g - .008) * e, k=.005, op=QUITA, tag=4)
        if bolsa: c.cap(m('lowerarm', (0, hasta - .10, -.010), s), m('lowerarm', (0, hasta + .09, -.016 - bolsa * .80), s), (g - .018) * .7 * e, (.012 + bolsa * .16) * e, k=.02, op=QUITA, tag=4, chata=(A[:, 0], 1.5))
def pliegues(c, V, N, T, tramos, fuerza=1.0, s0=300): return C.pliega(V, N, T, tramos, fuerza, s0)
def tramos_manga(c, r=.060, alto=.0060, cada=.034): return [q for s in (1, -1) for q in ((c.m('upperarm', (0, .22, 0), s), c.m('upperarm', (0, 1, 0), s), r, alto, cada, .9), (c.m('lowerarm', (0, -.05, 0), s), c.m('lowerarm', (0, .86, 0), s), r * 1.05, alto, cada * .85, .7))]
def zapato(c, s, g=1.0, cana=.0, punta=1.0, tag=2, suela=6):
    """El pie calzado. `cana`: hasta dónde sube la bota (0 un zapato bajo, .55 media canilla)."""
    e = c.e * g; B = c.giro_w('foot', s); W = lambda x, y, z: c.w('foot', (.089 + x, y, z), s); Bo = lambda x, y, z: c.w('ball', (.089 + x, y, z), s); up = (B @ n3(0, 1, 0)); m = c.m; A = c.giro_m('calf', s)
    c.huevo(W(0, .050, -.060), n3(.0360, .0430, .0400) * e, B, k=.02, tag=tag); c.cap(W(0, .090, -.034), W(.003, .050, .056), .0410 * e, .0320 * e, k=.03, tag=tag); c.cap(W(.002, .042, .036), Bo(.006, .034, .108), .0360 * e, .0300 * e, k=.02, tag=tag); c.huevo(Bo(.007, .031, .122 + .012 * (punta - 1)), n3(.0370, .0245, .0450 * punta) * e, B, k=.02, tag=tag)
    c.cap(W(0, .010, -.068), Bo(.007, .010, .126), .0370 * e, .0390 * e, k=.003, tag=suela, chata=(up, 3.4))
    if cana: c.cap(m('calf', (0, 1 - cana, -.006), s), m('calf', (0, .95, -.004), s), (.044 + .022 * cana) * e, .0430 * e, k=.02, tag=tag); c.huevo(m('calf', (0, 1 - cana * .60, -.018), s), n3(.048, .085, .048) * e, A, k=.03, tag=tag); c.tubo([m('calf', (math.cos(t) * (.049 + .022 * cana), 1 - cana, -.006 + math.sin(t) * (.049 + .022 * cana)), s) for t in np.linspace(0, 2 * math.pi, 15)], .0095 * e, k=.006, tag=tag)
def calza(c, s, g=1.0, hasta=.95, tag=8, ancho=1.0):
    """Una pierna de pantalón de lana, floja en la rodilla."""
    m, e = c.m, c.e * g; R, A = c.giro_m('thigh', s), c.giro_m('calf', s); a = ancho; c.huevo(m('thigh', (.012, .02, -.004), s), n3(.076, .092, .080) * e, R, k=.05, tag=tag); c.cap(m('thigh', (.002, .04, 0), s), m('thigh', (0, 1, .002), s), .0780 * e, .0560 * e * a, k=.04, tag=tag); c.huevo(m('thigh', (.006, .36, .010), s), n3(.068, .16, .066) * e, R, k=.05, tag=tag); c.huevo(m('calf', (0, .02, .006), s), n3(.0580, .0620, .0590) * e * a, A, k=.04, tag=tag); c.cap(m('calf', (0, .04, 0), s), m('calf', (0, hasta, -.004), s), .0560 * e * a, .0440 * e * a, k=.035, tag=tag); hasta > .6 and c.huevo(m('calf', (.002, .26, -.016), s), n3(.0520, .100, .0540) * e * a, A, k=.04, tag=tag)
def tramos_calza(c, alto=.0055): return [q for s in (1, -1) for q in ((c.m('thigh', (0, .10, 0), s), c.m('thigh', (0, .95, 0), s), .084, alto, .050, 1.0), (c.m('calf', (0, -.12, 0), s), c.m('calf', (0, .90, 0), s), .070, alto * 1.15, .034, .8))]

# ================================================================ lo que cuelga
class Bulto:
    """El cuerpo que empuja la ropa: huesos gordos pegados al esqueleto. L: [(hueso, un extremo, el otro, radio, radio)] en la postura en que se esculpe."""
    def __init__(s, p, L): s.h = np.array([p.post.i[q[0]] for q in L]); s.ra, s.rb = np.array([q[3] for q in L], float), np.array([q[4] for q in L], float); R = qmat(p.Qp[s.h]); T = p.Tp[s.h]; s.a, s.b = (np.einsum('kji,kj->ki', R, np.array([q[k] for q in L], float) - T) for k in (1, 2))
    def en(s, T, Q): R = qmat(Q[..., s.h, :]); return np.einsum('...kij,kj->...ki', R, s.a) + T[..., s.h, :], np.einsum('...kij,kj->...ki', R, s.b) + T[..., s.h, :]
def bulto_piernas(p, g=1.0, cadera=.150, mas=()):
    """Cadera, muslos, canillas y pies: lo que se mueve debajo de una falda."""
    J = p.Tp; i = p.post.i; e = p.e * g; L = [('pelvis', p.w('pelvis', (-.052, .945, -.030)), p.w('pelvis', (.052, .945, -.030)), .118 * e, .118 * e), ('spine_01', p.w('spine_01', (-.040, 1.060, -.012)), p.w('spine_01', (.040, 1.060, -.012)), .105 * e, .105 * e)] + [('pelvis', p.w('pelvis', (.062 * q, .915, -.075)), p.w('pelvis', (.050 * q, .945, -.070)), .092 * e, .092 * e) for q in (1, -1)]
    for l in 'lr': a, b, d, t = (J[i[f'{x}_{l}']] for x in ('thigh', 'calf', 'foot', 'ball')); L += [(f'thigh_{l}', a, b, .092 * e, .068 * e), (f'calf_{l}', b, d, .070 * e, .052 * e), (f'foot_{l}', d + [0, -.045 * p.e, 0], t, .050 * e, .040 * e)]
    return Bulto(p, L + list(mas))
def lista_torso(p, g=1.0, brazos=True): e = p.e * g; return [(h, p.w(h, (-x, y, z)), p.w(h, (x, y, z)), r * e, r * e) for h, x, y, z, r in (('spine_01', .040, 1.065, -.010, .105), ('spine_02', .048, 1.20, -.010, .112), ('spine_03', .060, 1.33, -.018, .116))]
def bulto_torso(p, g=1.0, brazos=True, mas=()):
    """El tronco y los brazos vestidos: lo que se mueve debajo de un manto."""
    J = p.Tp; i = p.post.i; e = p.e * g; w = p.w; L = [('spine_01', w('spine_01', (-.045, 1.065, -.010)), w('spine_01', (.045, 1.065, -.010)), .112 * e, .112 * e), ('spine_02', w('spine_02', (-.050, 1.20, -.012)), w('spine_02', (.050, 1.20, -.012)), .118 * e, .118 * e), ('spine_03', w('spine_03', (-.062, 1.33, -.018)), w('spine_03', (.062, 1.33, -.018)), .122 * e, .122 * e), ('spine_03', w('spine_03', (-.070, 1.41, -.050)), w('spine_03', (.070, 1.41, -.050)), .092 * e, .092 * e), ('spine_03', w('spine_03', (0, 1.44, -.030)), w('spine_03', (0, 1.50, -.018)), .078 * e, .070 * e), ('pelvis', w('pelvis', (-.052, .945, -.020)), w('pelvis', (.052, .945, -.020)), .135 * e, .135 * e)]
    for l, s in (('l', 1), ('r', -1)):
        a, b, d = (J[i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand')); L.append((f'clavicle_{l}', w('clavicle', (.060, 1.455, -.034), s), a, .062 * e, .068 * e))
        if brazos: L += [(f'upperarm_{l}', a, b, .066 * e, .068 * e), (f'lowerarm_{l}', b, b + (d - b) * .85, .066 * e, .052 * e)]
    return Bulto(p, L + list(mas))
class Pano:
    """Un paño del guardarropa. `X`: la red ya caída (nu x nv puntos), `cosido`: hasta qué v va agarrada, `cose(V)`: los pesos de lo agarrado, `cadenas`: {nombre: (u, [v de cada nudo])}, `padre`: de qué hueso cuelgan."""
    def __init__(s, p, nombre, X, n, cerrada, cosido, cose, cadenas, padre, bulto, k=(2, 2), off=.012, abre=.0, suelto=None, aire=.30, vela=1.0, forma=0.0):
        s.nombre, s.n0, s.cerrada, s.X, s.cosido, s.padre, s.off, s.aire, s.vela, s.forma = nombre, n, cerrada, X, cosido, padre, off, aire, vela, forma; g = X.reshape(*n, 3); i = np.arange(0, n[0], k[0]) if cerrada else np.unique(np.r_[np.arange(0, n[0], k[0]), n[0] - 1]); j = np.unique(np.r_[np.arange(0, n[1], k[1]), n[1] - 1]); g = g[i][:, j]; s.nr = g.shape[:2]; s.X0 = g.reshape(-1, 3).copy(); s.ur, s.vr = i / (n[0] if cerrada else n[0] - 1), j / (n[1] - 1); s.u, s.v = np.repeat(s.ur, len(j)), np.tile(s.vr, len(i)); s.w = np.where(s.v < cosido, 0.0, 1.0)
        if suelto is not None: s.w[suelto(s.u, s.v)] = 0.0
        s.E, s.L, s.kt, s.kc = hilos(*s.nr, cerrada, s.X0, doblez=.12, afloja=.10); s.kt = s.kt.copy(); la = (s.E[:, 0] // s.nr[1]) != (s.E[:, 1] // s.nr[1]); vm = (s.v[s.E[:, 0]] + s.v[s.E[:, 1]]) / 2
        if abre: s.kt[la] *= 1 - abre * sm(.10, .42, vm[la])                                              # los pliegues se abren: a lo ancho cede
        s.b = bulto; Wc = cose(s.X0); s.Wc = Wc; s.I, s.Wi = C.mejores(Wc / np.maximum(Wc.sum(1, keepdims=True), 1e-9), np.arange(Wc.shape[1])); s.J = {}; s.R = {}
        for a, (u, vs) in cadenas.items():
            du = np.abs(s.u - u); du = np.minimum(du, 1 - du) if cerrada else du; an = .62 / max(1, len(cadenas)); RF = np.array([np.exp(-(du / an) ** 2) * np.exp(-((s.v - v) / .045) ** 2) + 1e-12 for v in vs]); RF /= RF.sum(1, keepdims=True); nud = RF @ s.X0; hs = p.esq.cadena(f'tela_{nombre}_{a}', padre, nud); s.J[a] = [p.esq.n[h] for h in hs]; s.R[a] = RF
        s.ca = {a: q for a, q in cadenas.items()}; s.W = None; p.panos[nombre] = s
    def inicial(s, nb, i):
        """Los pesos de antes de simular: entre las dos cadenas de al lado y los dos eslabones de cada altura; lo cosido, con el cuerpo."""
        n = len(s.X0); W = np.zeros((n, nb)); us = np.array([q[0] for q in s.ca.values()]); K = list(s.ca); o = np.argsort(us); us, K = us[o], [K[k] for k in o]; m = len(K)
        for a in range(m):
            du = np.abs(s.u - us[a]); du = np.minimum(du, 1 - du) if s.cerrada else du; b, d = us[(a + 1) % m], us[a - 1]; g1 = (b - us[a]) % 1.0 if s.cerrada or a < m - 1 else 9.0; g0 = (us[a] - d) % 1.0 if s.cerrada or a > 0 else 9.0; lado = ((s.u - us[a] + .5) % 1.0 - .5) if s.cerrada else s.u - us[a]; wa = np.clip(1 - np.where(lado > 0, lado / g1, -lado / g0), 0, 1); vs = s.ca[K[a]][1]; q = np.interp(s.v, [(x + y) / 2 for x, y in zip(vs, vs[1:])], np.arange(len(vs) - 1))
            for j, h in enumerate(s.J[K[a]]): W[:, i[h]] += wa * np.clip(1 - np.abs(q - j), 0, 1)
        k = sm(s.cosido, s.cosido + .16, s.v)[:, None]; Wc = np.pad(s.Wc, ((0, 0), (0, nb - s.Wc.shape[1]))); W = W / np.maximum(W.sum(1, keepdims=True), 1e-9) * k + Wc / np.maximum(Wc.sum(1, keepdims=True), 1e-9) * (1 - k); W[s.w == 0] = Wc[s.w == 0]; return W / W.sum(1, keepdims=True)
    def en(s, u, v, A):
        """Lee algo de la red (nr x k) en cualquier (u, v) del paño."""
        g = np.asarray(A, float).reshape(*s.nr, -1); a = np.asarray(u, float) % 1.0 * s.nr[0] if s.cerrada else np.interp(u, s.ur, np.arange(s.nr[0])); b = np.interp(v, s.vr, np.arange(s.nr[1])); a0 = np.floor(a).astype(int); fa = a - a0; b0 = np.minimum(np.floor(b).astype(int), s.nr[1] - 2); fb = b - b0; q = lambda i: i % s.nr[0] if s.cerrada else np.clip(i, 0, s.nr[0] - 1); fa, fb = fa[:, None], fb[:, None]; return (g[q(a0), b0] * (1 - fa) + g[q(a0 + 1), b0] * fa) * (1 - fb) + (g[q(a0), b0 + 1] * (1 - fa) + g[q(a0 + 1), b0 + 1] * fa) * fb
    def pesos(s, u, v, p): W = s.W if s.W is not None else s.inicial(p.nb, p.esq.i); return s.en(u, v, np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))))
    # ---- moverse
    def corre(s, F, bucle, fps, piso=.012, viento=0.0, vel=0.0, previa=.70, quieta=.45, veces=12, partida=None):
        """La red suelta sobre el cuerpo que se mueve. F: (T, Q) del mundo de los huesos del cuerpo por cuadro. Da los puntos (cuadros x n x 3)."""
        pasos = max(5, int(round(210 / fps))); dt = 1 / fps / pasos; X = s.X0.copy(); V = np.zeros_like(X); T, Q = F; n = len(T); T0, Q0 = s.reposo; g = n3(0, -9.8, 0); L = []; a, b = int(previa * fps), int(quieta * fps)
        for i in range(a): e = float(sm(0, 1, (i + 1) / a)); L.append((T0 + (T[0] - T0) * e, cu.qslerp(Q0, Q[0], e)))
        L += [(T[0], Q[0])] * b; ini = len(L); ci = n - 1 if bucle else n; vu = max(2, int(math.ceil(1.6 / (ci / fps)))) + 1 if bucle else 1; L += [(T[k % ci if bucle else k], Q[k % ci if bucle else k]) for k in range(ci * vu + (1 if bucle else 0))]; des = ini + ci * (vu - 1); O = []; ant = None; per = ci if bucle else int(2.6 * fps); R0 = qmat(qinv(Q0)); T0_ = T0
        for c, (t, q) in enumerate(L):
            fa = 2 * math.pi * ((c - ini) % per) / per; Va = n3(viento * math.sin(fa), 0, -vel * s.vela + .5 * viento * math.sin(2 * fa + 1.1)); A, B = s.b.en(t, q); R = qmat(q) @ R0; D = np.einsum('vk,vkij,vj->vi', s.Wi, R[s.I], s.X0) + np.einsum('vk,vki->vi', s.Wi, (t - np.einsum('bij,bj->bi', R, T0_))[s.I])
            if ant is None: ant = (A, B, D)
            for k in range(pasos):
                e1 = (k + 1) / pasos; A1, B1 = ant[0] + (A - ant[0]) * e1, ant[1] + (B - ant[1]) * e1; P = X.copy(); X = X + ((V + (Va - V) * .013) * dt + g * dt * dt + (D - X) * s.forma * dt * dt) * s.w[:, None]; X = np.where((s.w > 0)[:, None], X, ant[2] + (D - ant[2]) * e1); _tensa(X, s.w, s.E, s.L, s.kt, s.kc, veces); VA = ((A - ant[0]) + (B - ant[1])) / 2 / pasos; _choca(X, P, s.w, A1, B1, s.b.ra, s.b.rb, VA, s.off, .22, .030); _piso(X, s.w, piso); _tensa(X, s.w, s.E, s.L, s.kt, s.kc, 2); _choca(X, P, s.w, A1, B1, s.b.ra, s.b.rb, VA, s.off, 0.0, .030); V = (X - P) / dt; m = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 9.0 / np.maximum(m, 1e-9))
            ant = (A, B, D); O.append(X.copy())
        O = np.array(O[des:]); return cierra(O, bucle)
    def encadena(s, esq, q, r, Y):
        """Los giros de las cadenas para que cada eslabón apunte a su pedazo de paño."""
        T, Q = esq.mundo(q, r)
        for a, hs in s.J.items():
            N = np.einsum('kv,fvc->fkc', s.R[a], Y); ip = esq.i[s.padre]; Qa = Q[:, ip]; Jn = T[:, ip] + qrot(Qa, esq.t[esq.i[hs[0]]])
            for k, h in enumerate(hs): ih = esq.i[h]; Qr = qmul(Qa, np.broadcast_to(esq.q[ih], Qa.shape)); Qn = qmul(C.qentre(qrot(Qr, n3(0, 1, 0)), N[:, k + 1] - Jn), Qr); q[:, ih] = qmul(qinv(Qa), Qn); Qa = Qn; Jn = Jn + qrot(Qa, esq.t[esq.i[hs[k + 1]]]) if k + 1 < len(hs) else Jn
        return q
    def reparte(s, p, F, dice_=True):
        """Los pesos que mejor repiten lo simulado. F: [(peso, T, Q, Y)] de cada clip (algunos cuadros). Candidatos: lo que trae cosido y las cadenas de al lado."""
        nb, i = p.nb, p.esq.i; W0 = s.inicial(nb, i); hu = sorted({i[h] for hs in s.J.values() for h in hs} | set(np.nonzero(s.Wc.sum(0) > .5)[0].tolist())); n = len(s.X0); ca = np.zeros((n, len(hu)), bool); cos = set(np.nonzero(s.Wc.sum(0) > .5)[0].tolist()); an = 1.55 / max(1, len(s.ca)) if s.cerrada else 1.7 / max(1, len(s.ca))
        for k, h in enumerate(hu):
            if h in cos: ca[:, k] = (s.v < .55) | (s.Wc[:, h] > .02) if s.cosido > .0 else True
            else: a = next(a for a, hs in s.J.items() if p.esq.n[h] in hs); du = np.abs(s.u - s.ca[a][0]); du = np.minimum(du, 1 - du) if s.cerrada else du; ca[:, k] = du < an
        T0, Q0 = p.esq.mundo(); R0 = qmat(qinv(Q0))[hu]; HH, GG, f2 = np.zeros((n, len(hu), len(hu))), np.zeros((n, len(hu))), 0.0
        for pe, T, Q, Y in F:
            R = np.einsum('fbij,bjk->fbik', qmat(Q[:, hu]), R0); t = T[:, hu] - np.einsum('fbij,bj->fbi', R, T0[hu])
            for k in range(len(Y)): P_ = np.einsum('bij,vj->vbi', R[k], s.X0) + t[k] - Y[k][:, None]; HH += pe / len(Y) * np.einsum('vbi,vci->vbc', P_, P_)
            f2 += pe
        W0 = W0[:, hu]; W = W0 * ca; W /= np.maximum(W.sum(1, keepdims=True), 1e-9); e = lambda W_: np.sqrt(np.maximum(np.einsum('va,vab,vb->v', W_, HH, W_), 0) / f2); e0 = e(W); al = W0.copy(); cad = np.array([h not in cos for h in hu])
        for lam in (.02, .02, .03, .04):
            _resuelve(HH, GG, W, al, ca, lam, 30); M = W.reshape(*s.nr, -1); ve = [np.roll(M, 1, 0), np.roll(M, -1, 0)] if s.cerrada else [np.concatenate([M[:1], M[:-1]]), np.concatenate([M[1:], M[-1:]])]; ve += [np.concatenate([M[:, :1], M[:, :-1]], 1), np.concatenate([M[:, 1:], M[:, -1:]], 1)]; al = (M * 2 + sum(ve)).reshape(n, -1) / 6
        c4 = np.zeros_like(ca); np.put_along_axis(c4, np.argsort(-al, 1)[:, :4], True, 1); W = al * c4; W /= W.sum(1, keepdims=True); _resuelve(HH, GG, W, W.copy(), c4 & (al > .01), .05, 30); W = np.where(s.w[:, None] > 0, W, W0); W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
        for _ in range(2):                                                                             # parejos de un hilo al otro: si no, el paño sale con rayas
            M = W.reshape(*s.nr, -1); a_ = [np.roll(M, 1, 0), np.roll(M, -1, 0)] if s.cerrada else [np.concatenate([M[:1], M[:-1]]), np.concatenate([M[1:], M[-1:]])]; b_ = [np.concatenate([M[:, :1], M[:, :-1]], 1), np.concatenate([M[:, 1:], M[:, -1:]], 1)]; W = np.where(s.w[:, None] > 0, ((M * 2 + sum(a_) + sum(b_)) / 6).reshape(n, -1), W)
        W /= np.maximum(W.sum(1, keepdims=True), 1e-9); O = np.zeros((n, nb)); O[:, hu] = W; s.W = O; m = s.w > 0
        if dice_: dice(f'{s.nombre}: se aparta de lo simulado {np.sqrt((e0[m] ** 2).mean()) * 100:.1f} cm con los pesos de entrada y {np.sqrt((e(W)[m] ** 2).mean()) * 100:.1f} con los suyos')
def cierra(N, bucle):
    if not bucle: return gaussian_filter1d(N, .8, axis=0, mode='nearest')
    d = N[-1] - N[0]; N = N - d * np.linspace(-.5, .5, len(N)).reshape(-1, 1, 1); M = gaussian_filter1d(N[:-1], .8, axis=0, mode='wrap'); return np.concatenate([M, M[:1]])
def cose_de(p, V0, W0, k=6):
    """Lo agarrado de un paño copia los pesos de la prenda que tiene debajo."""
    from scipy.spatial import cKDTree
    t = cKDTree(V0)
    def fn(V): d, j = t.query(V, k=k); w = 1 / (d + .004) ** 2; w /= w.sum(1, keepdims=True); return np.einsum('pk,pkb->pb', w, W0[j])
    return fn
def suelta(X, n, cerrada, fijo, tabla, off, capas=(), **k): return H.suelta(X, n, cerrada, fijo, tabla, off, capas, **k)

# ---------------------------------------------------------------- los moldes
def anillo(campo, y, th, z0, off, x0=0.0, r1=.45):
    """El contorno del cuerpo a la altura `y` (uno o por punto): radio en cada dirección desde (x0, z0). 0 adelante, crece hacia su izquierda."""
    d = np.stack([np.sin(th), 0 * th, np.cos(th)], -1); o = np.stack([np.broadcast_to(x0, th.shape), np.broadcast_to(y, th.shape), np.broadcast_to(z0, th.shape)], -1); a, b = np.full(len(th), .010), np.full(len(th), r1)
    for _ in range(26): m = (a + b) / 2; k = campo(o + d * m[:, None])[0] < off; a = np.where(k, m, a); b = np.where(k, b, m)
    return (a + b) / 2, d, o
def molde_falda(p, campo, y0, ruedo, vuelo=.13, frunces=13, hondo_=.022, nu=128, nv=44, off=.010, alza=None, curva_=.95, cx=0.0, dado=1, cola=0.0, liso=0.0):
    """Una falda cerrada, fruncida en la cintura. y0: a qué alto nace, ruedo: a qué alto termina, vuelo: cuánto se abre abajo. `alza(th)`: cuánto sube el ruedo en cada lado; `cola`: lo que arrastra atrás; `liso`: cuánto se le quitan los pliegues adelante (bajo un delantal: si no, de lejos parecen dos piernas). Da X, u, v y (nu, nv)."""
    u, v = rejilla(nu, nv, True); th = u * 2 * math.pi; r = np.random.default_rng(dado); F = r.random(4) * 6.28; pc = p.w('pelvis', (0, .95, -.012)); pie = (p.Tp[p.post.i['foot_l']] + p.Tp[p.post.i['foot_r']]) / 2; r0, d, o = anillo(campo, y0, th, pc[2], off, pc[0] + cx); y1 = ruedo + (alza(th) if alza else 0); y = y0 + (y1 - y0) * v; at = sm(.2, -1, np.cos(th)); pl = .58 * np.cos(th * frunces + 1.7 * np.sin(th * 3 + F[0]) + F[1]) + .42 * np.cos(th * (frunces // 2 + 2) + F[2] + 1.2 * np.sin(th * 2 + F[3])); pl = pl * (1 - liso * np.exp(-(np.minimum(th, 2 * math.pi - th) / .62) ** 2)); R = r0 + vuelo * v ** curva_ + .022 * sm(0, .22, v) + pl * (.004 * sm(0, .08, v) + hondo_ * v ** .7) + cola * at * v ** 2.2; c = np.stack([pc[0] + cx + (pie[0] - pc[0]) * v * .7, y, pc[2] + (pie[2] + .02 * p.e - pc[2]) * v * .7], 1); return c * [1, 0, 1] + np.stack([0 * y, y, 0 * y], 1) + d * R[:, None], u, v, (nu, nv)
def molde_manto(p, y0, r0, largo, abre=.72, a0=20, a1=20, pliegues_=11, hondo_=.012, nu=112, nv=36, z0=None, x0=0.0, cae_=.020, campo=None, off=.016, desde=.16):
    """Un manto cortado como un cono alrededor del cuello, abierto adelante de -a1 a a0 grados. `largo`: ([grados desde el frente], [metros]), o dos listas (izquierda, derecha). Con `campo` se corta a la medida: lo que quedaría adentro del cuerpo sale hasta pasar por encima de los hombros."""
    u, v = rejilla(nu, nv); th = math.radians(a0) + u * math.radians(360 - a0 - a1); z0 = p.w('neck_01', (0, 1.53, -.02))[2] if z0 is None else z0; g = np.degrees(np.minimum(th, 2 * math.pi - th)); iz, de = largo if isinstance(largo[0][0], (list, tuple)) else (largo, largo); L = np.where(th < math.pi, np.interp(g, *iz), np.interp(g, *de)); s = v * L; r = r0 + abre * s + hondo_ * np.cos(th * pliegues_ + 1.3 * np.sin(th * 2 + .5)) * sm(.02, desde, s); y = y0 - math.sqrt(1 - min(.98, abre) ** 2) * s + cae_ * (.5 - .5 * np.cos(th)); X = np.stack([x0 + np.sin(th) * r, y, z0 + np.cos(th) * r * .94], 1)
    if campo is not None:
        ca = math.sqrt(1 - min(.98, abre) ** 2); d = np.stack([np.sin(th) * ca, 0 * th + abre, np.cos(th) * ca], 1); a, b = np.zeros(len(X)), np.full(len(X), .26); ya = campo(X)[0] >= off
        for _ in range(16): m = (a + b) / 2; k = campo(X + d * m[:, None])[0] < off; a = np.where(k, m, a); b = np.where(k, b, m)
        from scipy.ndimage import gaussian_filter
        t = np.where(ya, 0, b); t = np.maximum(t, gaussian_filter(np.maximum(t.reshape(nu, nv), 0), 1.6, mode='nearest').ravel()); X = X + d * t[:, None]
    return X, u, v, (nu, nv)

# ---------------------------------------------------------------- vestir un paño caído: más fino, con sus arrugas, el ruedo roto y sus colores
class Tela:
    """Un paño listo para pintar y cortar: V, N, T, u, v, h (cuánto falta hasta el ruedo, m) y s (cuánto se lleva andado a lo ancho, m)."""
    def __init__(s, pa, k=3, arrugas=.0050, s0=0, hacia=None):
        n = pa.n0; P = pa.X.reshape(*n, 3)
        if pa.cerrada: P = np.concatenate([P[-3:], P, P[:4]]); Q = C.afina(P, k)[3 * k:-3 * k - 1]; u = np.arange(len(Q)) / len(Q)
        else: Q = C.afina(P, k); u = np.linspace(0, 1, len(Q))
        v = np.linspace(0, 1, Q.shape[1]); s.n = Q.shape[:2]; s.pa = pa; s.nombre = pa.nombre; X = Q.reshape(-1, 3); s.u, s.v = np.repeat(u, len(v)), np.tile(v, len(u)); T = C.caras(*s.n, cerrada=pa.cerrada)[1]; N = C.normales_de(X, T); d = np.linalg.norm(np.diff(Q, axis=1), axis=2); a = np.concatenate([np.zeros((s.n[0], 1)), np.cumsum(d, 1)], 1); s.h = (a[:, -1:] - a).ravel(); s.baja = a.ravel(); w = np.linalg.norm(np.diff(Q[:, -1], axis=0), axis=1); s.s = np.repeat(np.r_[0, np.cumsum(w)], s.n[1]); eje = X * [0, 1, 0] + (np.median(X * [1, 0, 1], 0) if hacia is None else np.asarray(hacia, float))
        if ((X - eje) * N).sum(1).mean() < 0: N, T = -N, T[:, ::-1]
        if arrugas: q = np.stack([s.s * 16 + .5 * np.sin(s.h * 7), s.h * 1.9, 0 * s.s + s0 + 3], 1); g = rn(q, 1, s0 + 5, 2); fr = rn(np.stack([s.s * 38, s.h * 2.6, 0 * s.s + s0], 1), 1, s0 + 8, 2); X = X + N * (arrugas * (1.1 * g + .55 * fr * sm(.5, .9, s.h / s.h.max()) + .35 * rn(X * [1, .5, 1], 26, s0 + 11, 2)))[:, None]; N2 = C.normales_de(X, T); N = N2 * np.sign((N2 * N).sum(1).mean())
        s.V, s.N, s.T = X, N, T; s.cv = hondo(X, N, T, 5)
    def corta(s, g, K, M, **otros):
        """Deja lo que da positivo en `g`. Da V, N, T, K, M y (u, v)."""
        M = np.broadcast_to(np.asarray(M, float), (len(s.V), 4)); V, T, N, K, M, uv = C.recorta(s.V, s.T, g, s.N, K, M, np.stack([s.u, s.v], 1)); return V, u_(N), T, np.clip(K, 0, 1), M, uv
    def pinta(s, base, claro, hondo_, s0, gasto=.6, veta=(30, 4), ruedo=None, r_alto=.30, r_f=.8, polvo=None, ceniza=0.0):
        """El color de la tela: manchas grandes, el hilo a lo largo, los cantos gastados, lo hondo oscuro y el ruedo sucio."""
        P, cv = s.V, s.cv; m = rn(P, 7, s0, 3); hi = rn(P * n3(veta[0], veta[1], veta[0]), 6, s0 + 1, 2); base, claro, hondo_ = (np.asarray(x, float) for x in (base, claro, hondo_)); K = mez(base, claro, np.clip(.30 * sm(-.1, .7, m) + .22 * sm(0, .7, hi) + gasto * sm(.53, .72, cv), 0, 1)); K = mez(K, hondo_, np.clip(.45 * sm(-.05, -.7, m) + .25 * sm(0, -.7, hi) + .80 * sm(.48, .26, cv), 0, .94))
        if ruedo is not None: K = mez(K, np.asarray(ruedo, float) * (1 + .25 * hi)[:, None], r_f * sm(r_alto, .02, s.h + .10 * rn(P * [1, .35, 1], 12, s0 + 2, 3)))
        if ceniza: K = mez(K, CENIZA * .92, ceniza * sm(.15, .75, s.N[:, 1] + .35 * m) * sm(-.35, .35, rn(P, 19, s0 + 3, 3)))
        return K
def pon_tela(p, nombre, t, q, meta, **k):
    """Suma un paño vestido: guarda por dónde del paño va cada punto, así sus pesos salen de lo simulado."""
    V, N, T, K, M, uv = q; m = p.mete(nombre, V, N, T, K, M, t.pa.pesos(uv[:, 0], uv[:, 1], p), meta, **k); m.tela = (t.nombre, uv); return m
def filo(s, semilla, paso=.09, hondo_=.05, punta=.16):
    """El ruedo roto: cuánto le falta al paño en cada lugar. Picos desparejos."""
    R = np.random.default_rng(semilla); X, Y, alto = [s.min() - paso], [0.0], False
    while X[-1] < s.max() + paso: alto = not alto; X.append(X[-1] + paso * R.uniform(.22, .78)); Y.append(hondo_ * R.uniform(.35, 1.0) if alto else hondo_ * R.uniform(0, punta))
    return np.interp(s, X, Y)
def remiendo(p, nombre, t, u, v, w, h, giro, col, claro, hilo=(.20, .16, .12), alza=.0060, dado=1, meta=9999, nx=5, ny=5, **k):
    """Un parche cosido sobre un paño: (u, v) del medio, ancho y alto en metros. Con sus puntadas."""
    r = np.random.default_rng(dado); a = math.radians(giro); x, y = np.meshgrid(np.linspace(-.5, .5, nx), np.linspace(-.5, .5, ny), indexing='ij'); x, y = x.ravel(), y.ravel(); bo = np.maximum(np.abs(x), np.abs(y)) > .49; x, y = x * w * (1 + .16 * r.uniform(-1, 1, len(x)) * bo), y * h * (1 + .16 * r.uniform(-1, 1, len(x)) * bo); X, Y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a); i = np.argmin(np.abs(t.u - u) + np.abs(t.v - v)); fila = np.abs(t.v - t.v[i]) < 1e-6; an = max(.05, t.s[fila].max()) * (1.0 if not t.pa.cerrada else 1.0); an = np.linalg.norm(np.diff(t.V.reshape(*t.n, 3)[:, np.argmin(np.abs(t.v[:t.n[1]] - v))], axis=0), axis=1).sum(); al = t.baja.reshape(t.n)[np.argmin(np.abs(t.u[::t.n[1]] - u)), -1]; U, Vv = u + X / an, np.clip(v - Y / al, 0, 1); L = lambda A, U, Vv: lee(t, A, U, Vv); P0, N0 = L(t.V, U, Vv), u_(L(t.N, U, Vv)); V = P0 + N0 * (alza * (1 - .75 * bo))[:, None]; T = C.caras(nx, ny)[1]; N = C.normales_de(V, T); T = T if (N * N0).sum() > 0 else T[:, ::-1]; N = N * np.sign((N * N0).sum(1).mean()); K = mez(np.asarray(col, float), np.asarray(claro, float), np.clip(.45 + .5 * rn(V, 40, 700 + dado, 2), 0, 1)) * (1 - .30 * bo)[:, None]; uv = np.stack([U % 1.0 if t.pa.cerrada else U, Vv], 1); O = [(V, u_(N * .6 + N0 * .4), T, K, uv)]
    for i in range(int((w + h) * 2 / .034)):                                                            # las puntadas: cortas, desparejas, a caballo del borde
        q = (i + .5) / int((w + h) * 2 / .034) * 4; e = int(q); g = q - e - .5; cx, cy = ((g, -.5), (.5, g), (-g, .5), (-.5, -g))[e]; dx, dy = ((0, 1), (1, 0), (0, 1), (1, 0))[e]; l = .012 * r.uniform(.8, 1.2); X = np.array([cx * w - dx * l, cx * w + dx * l]) + r.normal(0, .002); Y = np.array([cy * h - dy * l, cy * h + dy * l]); X, Y = X * math.cos(a) - Y * math.sin(a), X * math.sin(a) + Y * math.cos(a); U, Vv = u + X / an, np.clip(v - Y / al, 0, 1); P0, N0 = L(t.V, U, Vv), u_(L(t.N, U, Vv)); d = u_(P0[1] - P0[0]); la = u_(np.cross(N0[0], d)) * .0036; V = np.concatenate([P0 - la, P0 + la]) + np.concatenate([N0, N0]) * (alza + .0030); T = np.array([[0, 1, 3], [0, 3, 2]], np.int32); T = T if (C.normales_de(V, T) * np.concatenate([N0, N0])).sum() > 0 else T[:, ::-1]; O.append((V, np.concatenate([N0, N0]), T, np.tile(np.asarray(hilo, float), (4, 1)), np.tile(np.stack([U % 1.0 if t.pa.cerrada else U, Vv], 1), (2, 1))))
    V, N, T = junta([q[:3] for q in O]); K = np.concatenate([q[3] for q in O]); uv = np.concatenate([q[4] for q in O]); return pon_tela(p, nombre, t, (V, N, T, K, np.tile([.88, 0, .06, 0.0], (len(V), 1)), uv), meta, **{'liviana': .5, **k})
def lee(t, A, u, v):
    """Lee algo del paño fino en (u, v)."""
    g = np.asarray(A, float).reshape(*t.n, -1); a = (np.asarray(u, float) % 1.0) * t.n[0] if t.pa.cerrada else np.clip(u, 0, 1) * (t.n[0] - 1); b = np.clip(v, 0, 1) * (t.n[1] - 1); return np.stack([map_coordinates(g[:, :, k], [a, b], order=1, mode='grid-wrap' if t.pa.cerrada else 'nearest') for k in range(g.shape[2])], -1)
def encima(t, u0, u1, v0, v1, alza=.010, borde=None, nu=None, nv=None, dos=False, plano=0.0):
    """Una prenda que va encima de un paño (delantal, estola, escapulario): el mismo paño corrido hacia afuera, entre dos u y dos v. `plano`: cuánto pasa de largo por encima de los pliegues (0 los copia, .2 cuelga liso). Da V, N, T, uv y (lo que va de 0 a 1 a lo ancho y a lo largo)."""
    nu = nu or max(4, int(abs(u1 - u0) * t.n[0])); nv = nv or max(4, int((v1 - v0) * t.n[1])); a, b = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); a, b = a.ravel(), b.ravel(); u, v = u0 + (u1 - u0) * a, v0 + (v1 - v0) * b; N0 = u_(lee(t, t.N, u, v)); P = lee(t, t.V, u, v)
    if plano:
        from scipy.ndimage import maximum_filter1d
        g = lambda X, k=plano: gaussian_filter1d(X.reshape(nu, nv, -1), k * nu, axis=0, mode='nearest').reshape(len(X), -1); S_, N1 = g(P), u_(g(N0)); d = ((P - S_) * N1).sum(1).reshape(nu, nv); d = gaussian_filter1d(maximum_filter1d(np.maximum(d, 0), max(3, int(.24 * nu)), axis=0), .08 * nu, axis=0, mode='nearest'); d = gaussian_filter1d(np.maximum(d, gaussian_filter1d(d, 2, axis=1)), 1.5, axis=1, mode='nearest'); P, N0 = S_ + N1 * d.reshape(-1, 1), N1
    V = P + N0 * np.broadcast_to(alza if not callable(alza) else alza(a, b), a.shape)[:, None]; T = C.caras(nu, nv)[1]; N = C.normales_de(V, T); si = np.sign((N * N0).sum(1).mean()); T = T if si > 0 else T[:, ::-1]; return V, N * si, T, np.stack([u % 1.0 if t.pa.cerrada else u, v], 1), a, b, (nu, nv)

# ---------------------------------------------------------------- todos los paños en todos los clips
MANDA = dict(caminar=6.0, quieto=5.0, hablar=4.0, leer=3.0, asustarse=1.0, saludar=1.5)
def mueve(p, clips, solo=None):
    """Suelta cada paño en cada clip, le pone los giros a sus cadenas y calcula los pesos. `clips`: los de `cu.Mov.dato` (se cambian acá). Lo simulado queda guardado por clip mientras no cambien el paño ni el clip."""
    import hashlib, os, pickle, tela_viva as TV
    ru = f'{p.D}/panos.pkl'; G_ = pickle.load(open(ru, 'rb')) if os.path.exists(ru) else {}; S = {k: [] for k in p.panos}; nuc = len(p.post.n); us = set()
    for c in clips:
        q = np.array(c['q'], float); T, Q = p.esq.mundo(q, c['r']); v = c.get('zancada', 0) / 2.19 / c['dur'] if c.get('zancada') else 0.0
        for k, pa in p.panos.items():
            pa.reposo = (p.Tp, p.Qp); piso = c.get('piso_tela', .012); par = (c.get('tela') or {}).get(k); fir = hashlib.md5(pa.X0.tobytes() + pa.L.tobytes() + pa.kt.tobytes() + np.round(np.concatenate([T[:, :nuc].ravel(), Q[:, :nuc].ravel()]), 4).tobytes() + pa.b.ra.tobytes() + pa.b.a.tobytes() + pa.w.tobytes() + pa.I.tobytes() + np.round(pa.Wi, 4).tobytes() + repr((pa.off, pa.aire, pa.vela, pa.forma, v, piso, c['fps']) + ((sorted(par.items()),) if par else ())).encode()).hexdigest(); us.add(fir)      # (`tela`: el clip que pide la red suelta de tela_viva.py)
            if fir not in G_: F_ = (T[:, :nuc], Q[:, :nuc]); G_[fir] = (TV.corre(pa, F_, c['fps'], v, **par) if par else pa.corre(F_, bool(c.get('bucle')), c['fps'], piso, pa.aire * c.get('aire', 1.0), v)).astype(np.float32)
            Y = G_[fir].astype(float); q = pa.encadena(p.esq, q, c['r'], Y); S[k].append((c, Y))
        c['q'] = cu.qseguido(qnor(q))
        if c.get('bucle'): c['q'][-1] = c['q'][0] * np.where((c['q'][-1] * c['q'][0]).sum(-1, keepdims=True) < 0, -1, 1)
    pickle.dump({k: v for k, v in G_.items() if k in us}, open(ru, 'wb'))
    for k, pa in p.panos.items():
        F = []
        for c, Y in S[k]: j = np.unique(np.linspace(0, len(Y) - 1, min(len(Y), 26)).astype(int)); T, Q = p.esq.mundo(c['q'][j], c['r'][j]); F.append((MANDA.get(c['n'], 1.5), T, Q, Y[j]))
        pa.reparte(p, F)
    for m in p.L:                                                                                      # los pesos nuevos, en las piezas que ya están armadas
        if getattr(m, 'tela', None): nom, uv = m.tela; j = list(m.j); uvj = uv[m.de_j]; j[7], j[8] = C.mejores(p.panos[nom].pesos(uvj[:, 0], uvj[:, 1], p), np.arange(p.nb)); m.j = tuple(j)
    return clips

# ================================================================ lo de siempre, en una llamada
def falda(p, campo, y1, ruedo, tonos, s0, V0, W0, debajo=None, vuelo=.125, frunces=12, hondo_=.026, nu=112, nv=38, cola=0.0, alza=None, n=7, nudos=(.045, .34, .66, .97), gp=.95, abre=.5, aire=.22, sucio=None, r_alto=.30, gasto=.7, veta=(30, 4), M=(.90, 0, .10, 0), meta=1300, rompe=(.085, .050), arrugas=.0060, piso=.30, nombre='falda', ceniza=0.0, borde=25.0, pinta=None, corta=None, gira=0.0, dado=1, forma=0.0, liso=0.0, padre='pelvis', bulto=None, viento=-.25, suelo=False, **k):
    """Una falda cerrada (de vestido, túnica o hábito): cortada, soltada, con sus cadenas, pintada y con el ruedo gastado. `y1` y `ruedo`: de qué alto a qué alto (m). `debajo(c)`: lo que la empuja además de las piernas. `suelo`: arrastra (si no, lo que sobra se mete en el piso). Da la Tela, para coserle cosas encima."""
    b = p.masa(); [calza(b, q, .92) for q in (1, -1)]; debajo and debajo(b); suelo and b.caja(n3(0, -.200, 0), n3(1.2, .195, 1.2), k=.001); X, u, v, m = molde_falda(p, campo, y1, ruedo, vuelo, frunces, hondo_, nu, nv, .010, alza=alza, cola=cola, dado=dado, liso=liso); X = suelta(X, m, True, np.where(v < .030, 1.0, 0), b.tabla(), .012, cuadros=44, viento=(0, 0, viento))
    pa = Pano(p, nombre, X, m, True, .03, cose_de(p, V0, W0), {'abcdefghi'[i]: ((i / n + gira) % 1.0, list(nudos)) for i in range(n)}, padre, bulto or bulto_piernas(p, gp), off=.012, abre=abre, aire=aire, forma=forma); t = Tela(pa, 3, arrugas, p.s0 + s0); K = t.pinta(*tonos, p.s0 + s0 + 10, gasto, veta, sucio, r_alto, .85, ceniza=ceniza); K = pinta(K, t) if pinta else K
    pon_tela(p, nombre, t, t.corta(t.h - filo(t.s, s0, *rompe) if corta is None else corta(t), K, M), meta, borde=borde, piso=piso, **k); return t
def capa(p, esculpe, y0, r0, largo, tonos, s0, V0, W0, abre=.64, a0=50, a1=70, frunces=12, hondo_=.014, nu=112, nv=36, z0=None, us=(.05, .24, .48, .72, .94), nudos=(.22, .48, .74, .98), off=.018, forma=9.0, aire=.20, gasto=.75, veta=(18, 12), sucio=None, r_alto=.10, ceniza=.5, meta=1150, rompe=(.11, .040), M=(.96, 0, .05, 0), piso=.34, nombre='manto', bulto=None, arrugas=.0045, forro=None, padre='spine_03', borde=25.0, pinta=None, corta=None, viento=-.3, cosido=.06, x0=0.0, cae_=.020, abre_k=.25, desde=.16, **k):
    """Un manto, un chal o una capa: un cono abierto adelante, cortado a la medida de los hombros, soltado y pintado. `esculpe(c)`: el cuerpo vestido que hay debajo. Da la Tela."""
    b = p.masa(); esculpe(b); z0 = p.w('neck_01', (0, 1.512, -.03))[2] if z0 is None else z0; X, u, v, m = molde_manto(p, y0, r0, largo, abre, a0, a1, frunces, hondo_, nu, nv, z0=z0, x0=x0, cae_=cae_, campo=campo_de(b), off=off, desde=desde); X = suelta(X, m, False, np.where(v < cosido - .01, 1.0, 0), b.tabla(), .014, cuadros=44, viento=(0, 0, viento))
    pa = Pano(p, nombre, X, m, False, cosido, cose_de(p, V0, W0), {'abcdefghi'[i]: (q, list(nudos)) for i, q in enumerate(us)}, padre, bulto or bulto_torso(p, 1.10), off=off, abre=abre_k, aire=aire, forma=forma); t = Tela(pa, 3, arrugas, p.s0 + s0); K = t.pinta(*tonos, p.s0 + s0 + 10, gasto, veta, sucio, r_alto, .6, ceniza=ceniza); K = pinta(K, t) if pinta else K
    e = np.minimum(t.s, t.s.max() - t.s); g = np.minimum(t.h - filo(t.s, s0, *rompe), e - .002 - .010 * np.abs(ondas(t.h, 9, s0))) if corta is None else corta(t); pon_tela(p, nombre, t, t.corta(g, K, M), meta, borde=borde, piso=piso, **k); return t
def panel(p, campo, y1, largo, tonos, s0, V0, W0, a0=-58, a1=58, vuelo=.06, hondo_=.0, frunces=3, nu=44, nv=34, us=(.10, .5, .90), nudos=(.05, .36, .68, .97), gp=1.0, off=.016, abre=.0, forma=10.0, aire=.10, sucio=None, r_alto=.16, gasto=.6, veta=(9, 9), M=(.62, 0, 0, 0), meta=520, rompe=(.09, .03), arrugas=.0030, piso=.32, nombre='delantal', borde=25.0, pinta=None, corta=None, debajo=None, hueco=.012, **k):
    """Un paño abierto que cuelga del cinto (delantal de cuero, faldón): de `a0` a `a1` grados desde el frente (+ hacia su izquierda)."""
    u, v = rejilla(nu, nv); th = np.radians(a0 + u * (a1 - a0)); pc = p.w('pelvis', (0, .95, -.012)); r, d, o = anillo(campo, y1, th, pc[2], hueco, pc[0]); X = o + d * (r + vuelo * v + hondo_ * np.cos(th * frunces * 2) * sm(0, .4, v))[:, None]; X[:, 1] = y1 - largo * v * (1 - .04 * np.cos((u - .5) * math.pi * 3)); b = p.masa(); [calza(b, q, .96) for q in (1, -1)]; debajo and debajo(b); m = (nu, nv); X = suelta(X, m, False, np.where(v < .04, 1.0, 0), b.tabla(), off, cuadros=40, viento=(0, 0, 0))
    pa = Pano(p, nombre, X, m, False, .05, cose_de(p, V0, W0), {'abcdefghi'[i]: (q, list(nudos)) for i, q in enumerate(us)}, 'pelvis', bulto_piernas(p, gp), off=off, abre=abre, aire=aire, forma=forma); t = Tela(pa, 3, arrugas, p.s0 + s0, hacia=pc * [1, 0, 1]); K = t.pinta(*tonos, p.s0 + s0 + 10, gasto, veta, sucio, r_alto, .8); K = pinta(K, t) if pinta else K
    e = np.minimum(t.s, t.s.max() - t.s); g = np.minimum(t.h - filo(t.s, s0, *rompe), e - .001 - .006 * np.abs(ondas(t.h, 11, s0))) if corta is None else corta(t); pon_tela(p, nombre, t, t.corta(g, K, M), meta, borde=borde, piso=piso, **k); return t
PIERNAS = ['pelvis', 'spine_01'] + [f'{h}_{l}' for l in 'lr' for h in ('thigh', 'calf', 'foot', 'ball')]
def piernas(p, tonos, bota, s0=80, cana=.5, ancho=1.0, g=1.0, gb=1.0, meta=950, h=.0054, pinta=None, corta=None, punta=1.0, barro=c3(.190, .160, .125), piso=.30, nombre='piernas', solo_pies=False, extra=None, M_b=(.55, 0, 0, 0), arruga=.0075, **k):
    """Las calzas y el calzado, los dos lados en una pieza. `solo_pies`: nada más lo que asoma bajo una falda larga. `extra(c)`: rodilleras, vendas."""
    c = p.masa()
    for q in (1, -1): solo_pies or calza(c, q, g, ancho=ancho, hasta=.95 if cana < .2 else 1.06 - cana); zapato(c, q, gb, cana, punta)
    if solo_pies: [c.cap(c.m('calf', (0, .55, 0), q), c.m('calf', (0, 1, 0), q), .046 * p.e * g, .040 * p.e * g, k=.02, tag=8) for q in (1, -1)]
    else: c.huevo(p.w('pelvis', (0, .930, -.014)), n3(.148, .105, .112) * p.e * g, c.giro_w('pelvis'), k=.06, tag=8)
    extra and extra(c); V, N, T, tg = c.malla(h); tg = tg[:, 0] if np.ndim(tg) > 1 else tg
    if not solo_pies: V, N = C.pliega(V, N, T, tramos_calza(c, arruga), 1.0, p.s0 + s0)
    K, n1, _, cv = manto(V, N, T, *tonos, p.s0 + s0, 4, .7, .5); B = manto(V, N, T, *bota, p.s0 + s0 + 5, 4, .8, .4)[0]; b = (tg == 2)[:, None]; K = np.where(b, B, K); K[tg == 6] = np.asarray(bota[2]) * .7; K = mez(K, barro, .75 * sm(.16, .02, V[:, 1] + .05 * n1)); M = np.where((tg == 2)[:, None] | (tg == 6)[:, None], np.asarray(M_b, float), n3(.90, 0, .08, 0)); K = pinta(K, V, N, tg, n1, cv) if pinta else K; W = p.carne_pesos(V, c, PIERNAS)
    if corta: V, T, N, K, W, M = C.recorta(V, T, corta(V, tg), N, K, W, M); N = u_(N)
    p.mete(nombre, V, N, T, K, M, W, meta, 0, piso=piso, **k); return V, W, c
def marco_metal(w, h, g, col, claro=None, m=(.34, .9, 0, 0)):
    """Una hebilla: el cuadro y la púa. X a lo ancho, Y arriba, Z hacia afuera."""
    a, b = w / 2, h / 2; q = np.array([(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0)], float); V, N, T, _ = C.tubo_malla(np.concatenate([q[:1] * .5 + q[1:2] * .5, q[1:], q[:1]]), g, 4, abierto=False); V2, N2, T2, _ = C.tubo_malla(np.array([(-a, 0, g * .6), (0, 0, g * 1.5), (a * 1.05, 0, g * .8)]), g * .6, 4); return [(V, T, col, m, 40), (V2, T2, col if claro is None else claro, m, 40)]
def cinto(p, c, y, tonos, V0, W0, s0=90, ancho=.046, grueso=.0085, off=.010, hueso='spine_01', hebilla=(.052, .060, .0062, c3(.42, .36, .24)), ladea=0.0, lado=0.0, n=44, cola=.14, meta=260, nombre='cinto', M=(.55, 0, 0, 0), piso=.36, clavos=0, metal=(.34, .9, 0, 0), liviana=.5):
    """Un cinto de cuero con su hebilla adelante y la punta que sobra. Da por dónde pasa: puntos, hacia afuera y ángulos, para colgarle cosas."""
    P, d, th = cerco(p.c, campo_de(c), hueso, y, n, off=off, ladea=ladea, lado=lado); up = p.c.giro_w(hueso) @ n3(0, 1, 0); V, N, T = C.correa(P, d, up, ancho * p.e, grueso); a = np.repeat(np.arange(n), 4); K = mez(np.asarray(tonos[0], float), np.asarray(tonos[1], float), np.clip(.35 + .5 * rn(V, 30, p.s0 + s0, 2), 0, 1)); L = [(V, T, K, M, 40)]; f_ = d[0]; x = u_(np.cross(up, f_)); R_ = np.stack([x, up, f_], 1); o = P[0] + f_ * grueso
    if cola: q = np.array([o + x * (.030 + .010 * t) * p.e * 1 + up * (-cola * p.e * t) + f_ * (.006 + .012 * math.sin(t * 2.6)) for t in np.linspace(0, 1, 6)]); v_, n_, t_ = C.correa(q, np.tile(f_, (6, 1)), x, ancho * .8 * p.e, .006, False); L.append((v_, t_, np.asarray(tonos[0]) * .92, M, 40))
    if hebilla: L += [(v_ @ R_.T + o + f_ * .004, t_, k_, m_, a_) for v_, t_, k_, m_, a_ in marco_metal(hebilla[0] * p.e, hebilla[1] * p.e, hebilla[2], hebilla[3], m=metal)]
    for i in range(clavos): j = int((i + .5) * n / clavos) % n; v_, n_, t_ = C.torno([(0, .010), (.008, .006), (.010, 0)], 6); Rc = np.stack([u_(np.cross(up, d[j])), d[j], up], 1); L.append((v_ @ Rc.T + P[j] + d[j] * grueso, t_, hebilla[3] if hebilla else c3(.4, .4, .4), metal, 40))
    V, N, T, K, M_ = C.junta_piezas(L); p.mete(nombre, V, N, T, K, M_, cose_de(p, V0, W0)(V), meta, piso=piso, liviana=liviana); return P, d, th
def colgado(p, clave, at, d, O, R=None, cae_=.10, sale=.03, cuerda=None, grueso=.0065, padre='pelvis', piso=.36, liviana=.45, muelle=None, arriba=.0, grupo=0, plomada=False):
    """Algo que cuelga del cinto con un cordón y se bambolea: `O` en su propio sentido (Y arriba, el origen donde se ata). Hace su hueso `cuelga_<clave>_1`. `plomada`: cuelga derecho para abajo (lo liviano y largo, que si no se acuesta contra el cuerpo)."""
    at = np.asarray(at, float); d = u_(d); o = at + d * sale + n3(0, -cae_, 0); p.esq.cadena(f'cuelga_{clave}', padre, np.array([o, o - n3(0, .10, 0)] if plomada else [at, o])); R = np.stack([u_(np.cross([0, 1.0, 0], d)), n3(0, 1, 0), d], 1) if R is None else R; O = [(v @ R.T + o, *q) for v, *q in O]
    if cuerda is not None: v, n_, t, _ = C.tubo_malla(curva([at + n3(0, arriba, 0), at + d * sale * .8 + n3(0, -cae_ * .35, 0), o], 5), grueso, 4); O.append((v, t, cuerda, (.88, 0, 0, 0), 60))
    V, N, T, K, M = C.junta_piezas(O); p.mete(f'colgado_{clave}', V, N, T, K, M, f'cuelga_{clave}_1', 9999, 10, grupo, piso=piso, liviana=liviana); p.cuelgan[f'cuelga_{clave}'] = muelle or dict(rigidez=70, peso=2.4, viento=.03, freno=.45); return o
# ---------------------------------------------------------------- cosas chicas: [(V, T, color, materia, canto)], Y arriba, cuelgan del origen
def masita(esculpe, tris, col, M=(.7, 0, 0, 0), h=.004, dado=1, canto=70, mancha=.25):
    """Un objeto chico esculpido con masas y bajado a pocos triángulos."""
    k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); esculpe(k); V, N, T, tg = k.malla(h); V, T = C.reduce(V, T, tris)[:2]; K = np.asarray(col, float) if not callable(col) else col(V); K = np.broadcast_to(K, (len(V), 3)) * (1 + mancha * rn(V, 34, 900 + dado, 2))[:, None]; return (V, T, np.clip(K, 0, 1), M, canto)
def bolsa(w, h, g, col, tris=110, dado=1): return [masita(lambda k: (k.huevo((0, -h * .55, 0), (w / 2, h * .47, g / 2), k=.02), k.huevo((0, -h * .22, 0), (w * .36, h * .26, g * .36), k=.03), k.tubo([(math.cos(a) * w * .20, -h * .10, math.sin(a) * g * .24) for a in np.linspace(0, 6.283, 9)], .010, k=.01), k.cap((0, -h * .06, 0), (0, h * .02, 0), w * .12, w * .19, k=.012)), tris, col, (.75, 0, 0, 0), dado=dado)]
def frasco(r, h, vidrio, corcho=c3(.42, .32, .20), n=7, brillo=0.0): v, _, t = C.torno([(0, -h), (r, -h), (r * 1.06, -h * .62), (r * .92, -h * .38), (r * .40, -h * .24), (r * .40, -h * .10), (r * .52, -h * .08), (r * .50, -h * .03), (0, -h * .03)], n); v2, _, t2 = C.torno([(0, -h * .05), (r * .36, -h * .05), (r * .32, h * .02), (0, h * .02)], 6); return [(v, t, vidrio, (.14, 0, .7, brillo), 50), (v2, t2, corcho, (.85, 0, 0, 0), 50)]
def rollo(r, l, col, n=8, dado=1): v, _, t = C.torno([(r * .30, -l / 2), (r, -l / 2), (r, l / 2), (r * .30, l / 2), (r * .30, l * .42), (r * .30, -l / 2)], n); return [(v @ f.rot((0, 0, 1), math.pi / 2).T, t, np.asarray(col) * (1 + .12 * rn(v, 60, dado)[:, None]), (.92, 0, .12, 0), 50)]

def parche(V, N, uv, n, a0, a1, b0, b1, alza=.008, nu=14, nv=10):
    """Algo cosido sobre una prenda de `encima` (un bolsillo): su mismo pedazo corrido hacia afuera. `n`: la red de la prenda. Da V, N, T, uv, a, b."""
    a, b = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); a, b = a.ravel(), b.ravel(); x, y = (a0 + (a1 - a0) * a) * (n[0] - 1), (b0 + (b1 - b0) * b) * (n[1] - 1); L = lambda A: np.stack([map_coordinates(np.asarray(A, float).reshape(*n, -1)[:, :, k], [x, y], order=1, mode='nearest') for k in range(np.asarray(A).shape[1])], -1); N0 = u_(L(N)); P = L(V) + N0 * np.broadcast_to(alza(a, b) if callable(alza) else alza, a.shape)[:, None]; T = C.caras(nu, nv)[1]; M = C.normales_de(P, T); q = np.sign((M * N0).sum(1).mean()); uu = np.unwrap(uv[:, 0].reshape(n), period=1, axis=0).ravel()[:, None]; return P, M * q, T if q > 0 else T[:, ::-1], np.stack([L(uu)[:, 0] % 1.0, L(uv[:, 1:2])[:, 0]], 1), a, b
def pega_en(p, nombre, t, u, v, O, alza=.0, giro=0.0, meta=9999, de=None, **k):
    """Algo prendido de un paño (un rollo en el bolsillo del delantal, un broche): las piezas en su propio sentido (X a lo ancho, Y arriba, Z hacia afuera) van a (u, v) y siguen a la tela ahí. `de`: (V, N, uv, red) de una prenda de `encima`; entonces (u, v) van de 0 a 1 en ella."""
    U, Vv = np.array([u, u + .01, u]), np.array([v, v, min(1, v + .02)])
    if de is None: P = lee(t, t.V, U, Vv); N0 = u_(lee(t, t.N, U[:1], Vv[:1])[0]); u0 = [u % 1.0 if t.pa.cerrada else u, v]
    else: q = [parche(*de, x, x + .001, y, y + .001, 0.0, 2, 2) for x, y in zip(U, Vv)]; P = np.array([z[0][0] for z in q]); N0 = u_(q[0][1][0]); u0 = q[0][3][0]
    y = u_(P[0] - P[2]); y = u_(y - N0 * (y @ N0)); x = np.cross(y, N0); a = math.radians(giro); R_ = np.stack([x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a), N0], 1); V, N, T, K, M = C.junta_piezas(O, P[0] + N0 * alza, R_); return pon_tela(p, nombre, t, (V, N, T, K, M, np.tile(u0, (len(V), 1))), meta, **{'piso': .40, 'liviana': .5, **k})
def bulto_cabeza(p, g=1.0):
    h, R_, e, _ = __import__('gente_cara').marco(p.c, p.kc); return [('Head', h((0, .030, .012)), h((0, .026, -.030)), .086 * e * g, .086 * e * g), ('Head', h((0, -.030, .006)), h((0, -.030, -.020)), .066 * e * g, .066 * e * g)]

def fleco(p, nombre, t, n, largo, col, claro, g=None, moneda=.0115, hilo=None, lados=6, u0=.02, u1=.98, cada=1, dado=1, M=(.30, .90, 0, .04), **k):
    """Monedas (o borlas) colgando del ruedo de un paño: cada una sigue a la tela donde está cosida. `g`: lo que se le quitó al ruedo por columna (m), si se cortó con `filo`."""
    r = np.random.default_rng(dado); O = []; nv = t.n[1]; V = t.V.reshape(*t.n, 3); H = t.h.reshape(t.n)
    for i in range(n):
        u = u0 + (u1 - u0) * (i + .5) / n; a = int(round(u * (t.n[0] - 1))); q = 0 if g is None else float(np.interp(H[a, 0] * 0 + t.s.reshape(t.n)[a, 0], *g)) if isinstance(g, tuple) else float(g(t.s.reshape(t.n)[a, 0])); b = int(np.argmin(np.abs(H[a] - q - .004))); v = b / (nv - 1); P0 = V[a, b]; N0 = u_(t.N.reshape(*t.n, 3)[a, b]); l = largo * r.uniform(.7, 1.25); y = np.array([0, 1.0, 0]); N1 = u_(N0 * [1, 0, 1] + [0, .12, 0]); x = u_(np.cross(y, N1)); c = P0 - y * (l + moneda) + N1 * .004; an = np.linspace(0, 2 * math.pi, lados + 1)[:-1]; W = np.concatenate([c + (np.cos(an)[:, None] * x + np.sin(an)[:, None] * y) * moneda, [c + N1 * .002]]); T = np.array([(j, (j + 1) % lados, lados) for j in range(lados)], np.int32); T = T if (np.cross(W[T[0, 1]] - W[T[0, 0]], W[T[0, 2]] - W[T[0, 0]]) @ N1) > 0 else T[:, ::-1]; e = r.random(); L = [(W, np.tile(u_(N1 + r.normal(0, .25, 3)), (len(W), 1)), T, np.tile(mez(np.asarray(col, float), np.asarray(claro, float), np.array(e)), (len(W), 1)), np.tile(M, (len(W), 1)))]
        if hilo is not None: w_ = .0028; Q = np.array([P0 - x * w_, P0 + x * w_, c + y * moneda + x * w_, c + y * moneda - x * w_]) + N1 * .003; Th = np.array([(0, 1, 2), (0, 2, 3)], np.int32); Th = Th if (np.cross(Q[1] - Q[0], Q[2] - Q[0]) @ N1) > 0 else Th[:, ::-1]; L.append((Q, np.tile(N1, (4, 1)), Th, np.tile(np.asarray(hilo, float), (4, 1)), np.tile([.9, 0, 0, 0.0], (4, 1))))
        O += [(*q_, np.tile([u, v], (len(q_[0]), 1))) for q_ in L]
    V, N, T = junta([q[:3] for q in O]); K, Mm, uv = (np.concatenate([q[j] for q in O]) for j in (3, 4, 5)); return pon_tela(p, nombre, t, (V, N, T, K, Mm, uv), 9999, **{'piso': .5, 'liviana': .5, **k})
def anillo_en(P, r, grueso, col, eje, lados=7, M=(.30, .92, 0, .03), gema=None, frente=None):
    """Un aro (de dedo, de muñeca, de oreja) alrededor de `P`, con `eje` por el medio."""
    eje = u_(eje); x = u_(np.cross(eje, [.3, .9, .2])); y = np.cross(eje, x); V, _, T, _ = C.tubo_malla(np.array([P + (x * math.cos(a) + y * math.sin(a)) * r for a in np.linspace(0, 2 * math.pi, lados + 1)[:-1]]), grueso, 4, abierto=False); O = [(V, T, col, M, 40)]
    if gema is not None: f_ = u_(np.asarray(frente, float) - eje * (np.asarray(frente, float) @ eje)); v, _, t = C.torno([(0, -grueso), (grueso * 1.9, 0), (grueso * 1.5, grueso * 1.5), (0, grueso * 2.0)], 6); R_ = np.stack([u_(np.cross(f_, eje)), f_, eje], 1); O.append((v @ R_.T + P + f_ * (r + grueso * .6), t, gema, (.08, 0, .5, .12), 40))
    return O

def forro(p, de, nombre, col, adentro=.0045):
    """El forro de una capa: se hace al cuajar, con su misma malla dada vuelta."""
    p.forros = [q for q in getattr(p, 'forros', []) if q[1] != nombre] + [(de, nombre, col, adentro)]
def tachas(p, nombre, campo, L, V0, W0, r=.0125, alto=.007, col=c3(.40, .40, .42), M=(.30, .88, 0, 0), lados=4, off=.0, **k):
    """Tachones clavados en el cuero: L = [(hueso, x, y, z de donde se tira hacia adentro)] en la figura de pie, o puntos ya puestos."""
    P = np.array([p.w(*q[:1], q[1:]) if isinstance(q[0], str) else q for q in L], float); P = pega(P, campo, off, 18); d = np.stack([campo(P + 2e-3 * e)[0] - campo(P - 2e-3 * e)[0] for e in np.eye(3)], 1); N = u_(d); O = []; a = np.linspace(0, 2 * math.pi, lados + 1)[:-1] + .4
    for q, n in zip(P, N): x = u_(np.cross(n, [.1, .9, .2])); y = np.cross(n, x); v = np.concatenate([q + (np.cos(a)[:, None] * x + np.sin(a)[:, None] * y) * r - n * .002, [q + n * alto]]); O.append((v, np.array([(j, (j + 1) % lados, lados) for j in range(lados)], np.int32), col, M, 30))
    V, N, T, K, Mm = C.junta_piezas(O); return p.mete(nombre, V, N, T, K, Mm, cose_de(p, V0, W0)(V), 9999, 0, **{'piso': .5, 'liviana': .5, **k})
def pieles(p, puntos, normales, largo=.075, grueso=.015, cae_=.75, dado=1, des=.35):
    """Un cuero de lobo: mechones cortos que salen de unos puntos y caen. Da el `Pelo` para `malla` y `pinta_pelo`."""
    import gente_cara as CA
    k = CA.Pelo(p.c); r = np.random.default_rng(dado)
    for q, n in zip(puntos, normales): n = u_(n + r.normal(0, des, 3)); l = largo * r.uniform(.7, 1.3); d = u_(n * (1 - cae_) + n3(0, -cae_, 0)); g = grueso * r.uniform(.8, 1.2); k.mechon([q - n * .010, q + n * .016 + d * l * .30, q + n * .014 + d * l * .72, q + n * .004 + d * l], np.array([g * .9, g, g * .75, g * .18]), funde=.004, n=6)
    return k
