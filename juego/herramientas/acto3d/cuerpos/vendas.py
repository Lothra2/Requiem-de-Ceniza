"""Lo que se enrolla en un cuerpo (acto 2, 28 dic 2026): vendas de momia, turbantes, trapos de la cara, sogas en cruz. Cada vuelta es una cinta de verdad, con su canto que se mete debajo de la anterior y su labio oscuro: a
75 puntos de alto lo que se lee es la raya entre vuelta y vuelta, y esa raya sale de la forma, no de un dibujo.

`Eje`: la línea por dentro de un miembro con sus marcos. `faja`: una cinta en espiral. `cruza`: una cinta que va por donde se le diga, pegada al cuerpo. `suelta_tira`: la punta que cuelga (con su línea, para darle cadena).
Metros, Y arriba, mira a +Z (../../../src/mundo3d/FORMATO.md)."""
import math, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, u_, qmat, qmul, qinv, qrot, qeje, sm, mez, rn, curva, cae, normales_de, caras
from scipy.ndimage import gaussian_filter1d as gf
n3 = lambda *a: np.array(a, float)

class Eje:
    """La línea por dentro de un miembro: P (puntos por donde pasa) y hacia dónde es adelante. `s` en metros desde el primer punto."""
    def __init__(s, P, adelante=(0, 0, 1), n=90):
        s.P = curva(P, n); s.L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.P, axis=0), axis=1))]; s.largo = float(s.L[-1]); t = u_(gf(np.gradient(s.P, axis=0), 2.0, axis=0, mode='nearest')); a = np.asarray(adelante, float); A = u_(a - t * (t @ a)[:, None]); s.t, s.a, s.b = t, A, np.cross(t, A)
        if s.b[len(t) // 2] @ n3(1, 0, 0) < 0: s.b = -s.b                                             # th crece hacia su izquierda
    def en(s, x):
        q = lambda M: np.stack([np.interp(x, s.L, M[:, k]) for k in range(3)], -1); x = np.asarray(x, float); f_ = np.clip(x, 0, s.largo); P = q(s.P) + s.t[0] * np.minimum(x, 0)[..., None] + s.t[-1] * np.maximum(x - s.largo, 0)[..., None]; return P, u_(q(s.t)), u_(q(s.a)), u_(q(s.b))
def radio(campo, O, D, off, r1=.13, r0=.006, paso=.004):
    """Hasta dónde se sale del cuerpo (más `off`) yendo de O hacia D: la primera vez que se sale."""
    r = np.arange(r0, r1, paso); n = len(O); d = campo((O[:, None] + D[:, None] * r[None, :, None]).reshape(-1, 3))[0].reshape(n, -1) - np.broadcast_to(np.asarray(off, float), (n,))[:, None]; k = np.where((d > 0).any(1), (d > 0).argmax(1), len(r) - 1); k0 = np.maximum(k - 1, 0); i = np.arange(n); a, b = d[i, k0], d[i, k]; f_ = np.clip(np.where(b > a + 1e-9, -a / np.maximum(b - a, 1e-9), 1), 0, 1); return r[k0] + (r[k] - r[k0]) * f_
FILAS = ((-.50, .002), (-.16, .012), (.44, .013), (.52, -.004))                                       # a lo ancho: el canto de arriba metido, el lomo, el canto de abajo y el labio
LIVIANAS = ((-.50, .002), (.0, .012), (.50, .008))
def faja(campo, eje, s0, s1, paso, ancho, seg=10, th0=0.0, tumba=0.0, fase=0.0, filas=FILAS, r1=.13, dado=0, afloja=.0, gira=1, ondas_=.10, grueso=1.0, plancha=1.1):
    """Una venda en espiral de s0 a s1. `paso`: lo que baja por vuelta; `tumba`: cuánto se ladea cada vuelta (m); `afloja`: cuánto se despega a ratos (m); `ondas_`: cuánto cambia de ancho. Da la grilla (n x filas x 3), las caras y por punto: vuelta, fila, ángulo y largo andado."""
    g = np.random.default_rng(dado + 77); v = abs(s1 - s0) / paso; n = max(3, int(round(v * seg)) + 1); q = np.linspace(0, v, n); th = th0 + gira * 2 * math.pi * q; j = g.normal(0, 1, int(v) + 3); jt = np.interp(q, np.arange(len(j)), j); w = ancho * (1 + ondas_ * np.interp(q, np.arange(len(j)), g.normal(0, 1, len(j))).clip(-1.6, 1.6)); sc = s0 + np.sign(s1 - s0) * paso * q + tumba * np.cos(th - fase) + paso * .10 * jt; su = np.maximum(0, np.sin(q * 2.3 + g.random() * 6)) ** 3 * afloja; G = []
    for a, off in filas:
        P, t, A, B = eje.en(sc + a * w * np.sign(s1 - s0)); D = A * np.cos(th)[:, None] + B * np.sin(th)[:, None]; r = radio(campo, P, D, off * grueso + su * (off > 0), r1); r = np.minimum(gf(r, plancha, mode='nearest'), r + .010) if plancha else r; G.append(P + D * r[:, None])
    G = np.stack(G, 1); nu = len(filas); T = caras(n, nu)[1]; V = G.reshape(-1, 3); N = normales_de(V, T); P, t, A, B = eje.en(sc); D = np.repeat(A * np.cos(th)[:, None] + B * np.sin(th)[:, None], nu, 0)
    if (N * D).sum(1).mean() < 0: T = T[:, ::-1]
    la = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G[:, 1], axis=0), axis=1))]; return G, T, dict(vuelta=np.repeat(np.floor(q).astype(int), nu), fila=np.tile(np.arange(nu), n), th=np.repeat(th, nu), largo=np.repeat(la, nu), n=n, nu=nu, q=np.repeat(q, nu))
def cruza(campo, P, ancho, n=34, filas=FILAS, off=.0, veces=16, plancha=1.4):
    """Una cinta que va por el camino P, pegada al cuerpo (la banda del pecho, la soga). Igual a `faja` en lo que devuelve."""
    q = C.pega(curva(P, n), campo, .006, veces); q = C.pega(gf(q, plancha, axis=0, mode='nearest'), campo, .006, 5); N = gf(campo(q)[1], 2.0, axis=0, mode='nearest'); t = u_(np.gradient(q, axis=0)); L = u_(np.cross(t, N)); w = np.broadcast_to(np.asarray(ancho, float), (n,)); G = np.stack([C.pega(q + L * (w * a)[:, None], campo, o + off, 7) for a, o in filas], 1); nu = len(filas); T = caras(n, nu)[1]; V = G.reshape(-1, 3); M = normales_de(V, T)
    if (M * np.repeat(N, nu, 0)).sum(1).mean() < 0: T = T[:, ::-1]
    la = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G[:, 1], axis=0), axis=1))]; return G, T, dict(vuelta=np.zeros(n * nu, int), fila=np.tile(np.arange(nu), n), th=np.zeros(n * nu), largo=np.repeat(la, nu), n=n, nu=nu, q=np.repeat(np.linspace(0, 1, n), nu))
def quita_tramos(T, d, fuera):
    """Le saca tramos a una faja: `fuera(q, th)` por segmento (True: ahí no hay venda)."""
    n, nu = d['n'], d['nu']; q, th = d['q'].reshape(n, nu)[:, 0], d['th'].reshape(n, nu)[:, 0]; m = fuera((q[1:] + q[:-1]) / 2, (th[1:] + th[:-1]) / 2); seg = T.min(1) // nu; seg = np.minimum(seg, n - 2); return T[~m[seg]]
def tinta(V, N, T, d, claro, oscuro, resina, s0=1, varia=.16, filas_=(.50, .96, 1.06, .30), mancha=.55, polvo=None):
    """La pintura de una venda: cada vuelta con su tono, el canto de arriba en sombra, el de abajo gastado y claro, manchas de resina a lo largo y el polvo en lo que mira arriba."""
    g = np.random.default_rng(s0); vu = d['vuelta'] + s0; to = 1 + varia * g.normal(0, 1, vu.max() + 4).clip(-1.5, 1.2)[vu]; n1 = rn(V, 9, s0 + 3, 3); n2 = rn(np.stack([d['largo'] * 7, d['vuelta'] * 1.7, V[:, 1] * 0], 1), 1.0, s0 + 5, 2); K = mez(claro, oscuro, sm(-.10, .60, n1 + .5 * n2)); K = mez(K, resina, sm(.10, .55, n2 + .35 * n1) * mancha)
    f_ = np.asarray(filas_, float); f_ = np.interp(d['fila'], np.arange(len(f_)), f_) if d['nu'] == len(f_) else np.array([.52, 1.0, 1.02])[np.minimum(d['fila'], 2)]
    if polvo is not None: K = mez(K, polvo, sm(.25, .95, N[:, 1]) * .45)
    return np.clip(K * (to * f_)[:, None], 0, 1)
def suelta_tira(campo, p, v, largo, ancho, n=15, off=.010, sigue=.60, tuerce=80, ondea=.012, s0=1, piso=.014, punta=.35):
    """La punta de una venda que se soltó: nace en p, sale hacia v, resbala por el cuerpo y cuelga. Da V, N, T, u (de 0 a 1 a lo largo), fila y la línea."""
    X = cae(np.asarray(p, float)[None], np.asarray(v, float)[None], largo, largo / (n * 3 - 1), campo, off, sigue, piso)[0]; P = X[::3][:n] if len(X) >= n * 3 else curva(X, n); n = len(P); u = np.linspace(0, 1, n); P = P + np.stack([rn(P, 6, s0 + k) for k in range(3)], 1) * [1, .3, 1] * (ondea * u)[:, None]; P[:, 1] = np.maximum(P[:, 1], piso); t = u_(np.gradient(P, axis=0)); l0 = np.cross(t[0], [0, 1.0, 0]) if abs(t[0][1]) < .9 else np.cross(np.asarray(v, float) + [1e-3, 0, 0], t[0]); l0 = u_(l0 if np.linalg.norm(l0) > 1e-6 else n3(1, 0, 0)); L = []
    for k in range(n): a = l0 - t[k] * (l0 @ t[k]); a = u_(a); l0 = a; L.append(qrot(qeje(t[k], np.float64(math.radians(tuerce) * (u[k] - .3))), a))
    L = np.array(L); w = ancho * (1 + .10 * rn(np.stack([u * 9, u * 0, u * 0], 1), 1, s0 + 9)) * np.interp(u, [0, .80, 1], [1, .95, punta]); m = np.cross(L, t); V = np.stack([P - L * w[:, None] / 2, P + m * (w * .10)[:, None], P + L * w[:, None] / 2], 1).reshape(-1, 3); T = caras(n, 3)[1]; return V, normales_de(V, T), T, np.repeat(u, 3), np.tile(np.arange(3), n), P
def pesos_cadena(esq, nombre, u, nb, raiz=None, junta=.10):
    """Los pesos de una tira que cuelga: a lo largo de sus huesos; lo primero, con lo que la sostiene (`raiz`: una tabla por punto)."""
    H = [esq.i[h] for h in esq.n if h.startswith(nombre + '_') and h[len(nombre) + 1:].isdigit()]; m = len(H); x = np.clip(u * m - .5, 0, m - 1); a = np.minimum(np.floor(x).astype(int), max(m - 2, 0)); f_ = x - a; W = np.zeros((len(u), nb)); H = np.array(H); np.add.at(W, (np.arange(len(u)), H[a]), 1 - f_); np.add.at(W, (np.arange(len(u)), H[np.minimum(a + 1, m - 1)]), f_)
    if raiz is not None: k = sm(junta, 0, u)[:, None]; W = W * (1 - k) + raiz * k
    return W
