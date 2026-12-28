"""La ropa que cuelga de la arcanista, soltada sobre su cuerpo: cada paño es una red con peso que no se estira, choca contra el cuerpo (un campo de distancias) y contra el paño de abajo, y cae hasta quedar
quieto. Sale en segundos y siempre igual. Medidas de la hoja de diseño (1 punto = 1,165 mm). Metros, Y arriba, mira a +Z, su izquierda es +X, con los brazos caídos (Base.postura)."""
from heroina_base import *
from numba import njit
from scipy.spatial import cKDTree
UNE, QUITA = C.UNE, C.QUITA
G = lambda a: a * math.pi / 180

def solido(b, brazos=True, gordo=0.0, piernas=True, falda=False):
    """El cuerpo de debajo de la ropa. `falda`: además el vuelo de la enagua, para que el abrigo caiga desde la cintura y no se pegue a las nalgas."""
    c = Masas(); g = gordo; T = {n: b.TS[i] for n, i in b.i.items()}
    c.huevo((0, .962, -.042), np.array([.156, .112, .122]) + g, k=.05); c.huevo((0, 1.095, -.016), np.array([.108, .13, .084]) + g, k=.06); c.huevo((0, 1.262, -.024), np.array([.130, .155, .102]) + g, k=.06)
    for s, l in ((1, 'l'), (-1, 'r')):
        c.huevo((.058 * s, 1.266, .046), np.array([.056, .056, .050]) + g, k=.035); c.cap((.03 * s, 1.440, -.030), T[f'upperarm_{l}'] + v3(-.012 * s, .004, 0), .040 + g, .049 + g, k=.05); c.huevo((.085 * s, 1.340, -.085), np.array([.070, .100, .040]) + g, k=.05)
        if brazos: c.cap(T[f'upperarm_{l}'], T[f'lowerarm_{l}'], .047 + g, .038 + g, k=.02); c.cap(T[f'lowerarm_{l}'], T[f'hand_{l}'], .037 + g, .028 + g, k=.02); c.huevo(T[f'hand_{l}'] + (T[f'middle_01_{l}'] - T[f'hand_{l}']) * .7, (.018, .055, .040), k=.02)
        if piernas: c.cap((.074 * s, .93, -.012), T[f'calf_{l}'] + v3(0, .02, .004), .088 + g, .058 + g, k=.03); c.cap(T[f'calf_{l}'], T[f'foot_{l}'], .058 + g, .048 + g, k=.03)
    if falda:
        for y, x, z, r in ((.93, .160, .124, .16), (.78, .182, .134, .16), (.62, .203, .144, .16), (.46, .222, .152, .16)): c.huevo((0, y, -.046), (x + g, r, z + g), k=.09)
    c.cap((0, 1.40, -.030), (0, 1.50, -.008), .056 + g, .050 + g, k=.03); return c
def radio(campo, y, th, z0, off, r1=.45):
    """A qué distancia del eje (0, z0) queda la superficie a `off` del cuerpo, en la dirección th (0 adelante, positivo a su izquierda)."""
    d = np.stack([np.sin(th), 0 * th, np.cos(th)], -1); o = np.stack([0 * th, y, z0], -1); a, b = np.full(len(th), .015), np.full(len(th), r1)
    for _ in range(26): m = (a + b) / 2; k = campo(o + d * m[:, None])[0] < off; a = np.where(k, m, a); b = np.where(k, b, m)
    return (a + b) / 2
def rejilla(nu, nv, cerrada=False): u, v = np.meshgrid(np.linspace(0, 1, nu, endpoint=not cerrada), np.linspace(0, 1, nv), indexing='ij'); return u.ravel(), v.ravel()

# ---------------------------------------------------------------- la red
@njit(fastmath=True, cache=True)
def _tensa(X, w, E, L, kt, kc, veces):
    for _ in range(veces):
        for e in range(E.shape[0]):
            i, j = E[e, 0], E[e, 1]; s = w[i] + w[j]
            if s <= 0: continue
            a, b, c = X[j, 0] - X[i, 0], X[j, 1] - X[i, 1], X[j, 2] - X[i, 2]; l = math.sqrt(a * a + b * b + c * c) + 1e-12; q = (l - L[e]) / l; q *= kt[e] if q > 0 else kc[e]; q /= s; X[i, 0] += a * q * w[i]; X[i, 1] += b * q * w[i]; X[i, 2] += c * q * w[i]; X[j, 0] -= a * q * w[j]; X[j, 1] -= b * q * w[j]; X[j, 2] -= c * q * w[j]
def hilos(nu, nv, cer, X, corte=.35, doblez=.10, afloja=.12):
    """Los hilos de la red: a lo largo, a lo ancho, en diagonal y los que aguantan el doblez. Lo que miden al nacer es su largo."""
    k = np.arange(nu * nv).reshape(nu, nv); E, a, b = [], [], []
    def pon(p, q, t, c): E.append(np.stack([p.ravel(), q.ravel()], 1)); a.append(np.full(p.size, t)); b.append(np.full(p.size, c))
    r = (lambda x, d: np.roll(x, -d, 0)) if cer else None; u = lambda d: (k, r(k, d)) if cer else (k[:-d], k[d:]); p, q = u(1); pon(p, q, 1, afloja); pon(k[:, :-1], k[:, 1:], 1, afloja * 2); pon(p[:, :-1], q[:, 1:], corte, corte * .3); pon(p[:, 1:], q[:, :-1], corte, corte * .3); p, q = u(2); pon(p, q, doblez * .5, doblez); pon(k[:, :-2], k[:, 2:], doblez * .5, doblez * 1.5); p, q = u(4); pon(p, q, 0, doblez * .6)
    E = np.concatenate(E).astype(np.int64); R = np.random.default_rng(1).permutation(len(E)); L = np.linalg.norm(X[E[:, 0]] - X[E[:, 1]], axis=1); return E[R], L[R], np.concatenate(a)[R], np.concatenate(b)[R]
def suelta(X, dims, cer, fijo, tabla, off, capas=(), cuadros=46, pasos=6, veces=14, viento=(0, 0, 0), roce=.55, nace=8, **k):
    """`fijo`: 1 lo clavado. `tabla`: el campo del cuerpo. `capas`: [(V, N, d)] paños ya caídos que quedan debajo, a `d`."""
    X = np.asarray(X, float).copy(); L0 = hilos(*dims, cer, X, **k); w = np.where(fijo > 0, 0.0, 1.0); V = np.zeros_like(X); dt = 1 / 30 / pasos; g = v3(0, -9.8, 0) + np.asarray(viento, float); arb = [(cKDTree(a), a, n, d) for a, n, d in capas]; t0 = time.time()
    for c in range(cuadros + nace):
        for _ in range(pasos):
            P = X.copy(); fr = .90 if c < nace else .985; X += (V * fr * dt + (0 if c < nace else 1) * g * dt * dt) * w[:, None]; _tensa(X, w, *L0, veces)
            d, N, _ = C._puntos(X, .0015, *tabla); m = (d < off) & (w > 0); X[m] += N[m] * np.minimum(off - d[m], .010)[:, None]
            for t, a, n, e in arb: q, j = t.query(X, distance_upper_bound=.05); s = np.isfinite(q); h = np.full(len(X), 9.0); h[s] = ((X[s] - a[j[s]]) * n[j[s]]).sum(1); z = s & (h < e) & (h > -.05) & (w > 0); X[z] += n[j[z]] * np.minimum(e - h[z], .008)[:, None]; m |= z
            V = (X - P) / dt; V[m] *= 1 - roce; q = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 2.2 / np.maximum(q, 1e-9))
    e = np.linalg.norm(X[L0[0][:, 0]] - X[L0[0][:, 1]], axis=1) / L0[1]; k1 = L0[2] >= 1; print(f'  paño {dims}: {time.time() - t0:.1f} s, estira {np.percentile(e[k1], 99):.2f}, queda moviéndose a {np.percentile(np.linalg.norm(V, axis=1), 95) * 100:.1f} cm/s', flush=True); return X

# ---------------------------------------------------------------- los paños, como se cortan
def abrigo(campo, nu=150, nv=50):
    """La falda del abrigo: de la cintura a media pantorrilla, abierta adelante."""
    u, v = rejilla(nu, nv); th = G(21) + u * G(360 - 21 - 28); y = 1.075 - v * .880; z0 = np.full(len(u), -.034); r0 = radio(campo, np.full(len(u), 1.075), th, z0, .012); at = sm(.3, -1, np.cos(th)); pl = .62 * np.cos(th * 15 + 1.9 * np.sin(th * 3 + .6) + .8) + .38 * np.cos(th * 8 - 1.1); r = r0 + .185 * v ** .95 + .030 * sm(0, .25, v) + pl * (.004 * sm(0, .1, v) + .030 * v ** .8); return np.stack([np.sin(th) * r * (1 + .10 * v), y, z0 + np.cos(th) * r * (1 - .05 * v) - .04 * v * at], 1), u, v, (nu, nv)
def molde(campo, nu=132, nv=48):
    """La falda entera, cerrada: no se ve, es la que se simula en cada clip y le dice al abrigo y al vestido cómo moverse juntos."""
    u, v = rejilla(nu, nv, True); th = u * 2 * np.pi; y = 1.075 - v * .880; z0 = np.full(len(u), -.034); r0 = radio(campo, np.full(len(u), 1.075), th, z0, .010); at = sm(.3, -1, np.cos(th)); r = r0 + .178 * v ** .95 + .026 * sm(0, .25, v) + np.cos(th * 14 + .8) * (.003 * sm(0, .1, v) + .020 * v ** .8); return np.stack([np.sin(th) * r * (1 + .10 * v), y, z0 + np.cos(th) * r * (1 - .05 * v) - .04 * v * at], 1), u, v, (nu, nv)
def pano(campo, nu=60, nv=40):
    """El paño del vestido, que asoma por la abertura del abrigo."""
    u, v = rejilla(nu, nv); th = G(80) - u * G(160); y = 1.080 - v * .715; z0 = np.full(len(u), -.034); r0 = radio(campo, np.full(len(u), 1.080), th, z0, .006); pl = np.cos(u * 2 * np.pi * 10 + .9 * np.sin(u * 15)); r = r0 + .105 * v ** .9 + .016 * sm(0, .2, v) + pl * (.0025 + .015 * v); return np.stack([np.sin(th) * r, y, z0 + np.cos(th) * r], 1), u, v, (nu, nv)
def manga(b, l, nu=48, nv=40):
    """Una manga ancha: abraza el hombro, se abre desde el codo y cuelga más larga por atrás."""
    s = 1 if l == 'l' else -1; S, E, W = (b.TS[b.i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand')); u, v = rejilla(nu, nv, True); th = u * 2 * np.pi; eje = np.array([S + v3(-.030 * s, .030, .004), S + v3(.012 * s, -.02, 0), (S + E) / 2, E, E + (W - E) * .5, W, W + (W - E) * .5]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(eje, axis=0), axis=1))]); t = v * (L[3] + .330); P = np.stack([np.interp(t, L, eje[:, i]) for i in range(3)], 1); d = u_(np.array([(E - S) if x < L[3] * .8 else (W - E) for x in t])); fu = np.tile(v3(s, 0, 0), (len(u), 1)); fu = u_(fu - d * (fu * d).sum(1, keepdims=True)); fa = np.cross(d, fu) * -s
    q = t / L[3]; r = np.interp(q, [0, .25, .7, 1.0, 1.75], [.062, .064, .062, .072, .122]) + (.003 + .012 * sm(.6, 1.5, q)) * np.cos(th * 7 + 1.3); return P + fu * (np.cos(th) * r)[:, None] + fa * (np.sin(th) * r)[:, None], u, v, (nu, nv)
def cono(nu, nv, a0, a1, largo, y0, r0, abre, pliegues, hondo, z0=-.022):
    """Una capa sobre los hombros, cortada como un cono: nace en el cuello (radio r0, alto y0) y se abre `abre` metros por metro. `largo`: por ángulo desde el frente."""
    u, v = rejilla(nu, nv); th = G(a0) + u * G(360 - a0 - a1); g = np.degrees(np.minimum(th, 2 * np.pi - th)); s = v * np.interp(g, *largo); r = r0 + abre * s + hondo * np.cos(th * pliegues + 1.3 * np.sin(th * 2 + .5)) * sm(.02, .16, s); y = y0 - math.sqrt(1 - min(.98, abre) ** 2) * s + .020 * (0.5 - 0.5 * np.cos(th)); return np.stack([np.sin(th) * r, y, z0 + np.cos(th) * r * .94], 1), u, v, (nu, nv)
def soltar(b):
    """Todo, por capas: primero lo de abajo."""
    R = {}; q = lambda n, X, cer=False: C.normales_de(X, C.caras(*n, cerrada=cer)[1]); fija = lambda v, a: np.where(v < a, 1.0, 0.0); fuera = lambda X, N, f_: N if (N * f_(X)[1]).sum(1).mean() > 0 else -N
    falda, cuerpo, gordo = solido(b, brazos=False, falda=True), solido(b), solido(b, gordo=.004); tf, tc, tg = falda.tabla(), cuerpo.tabla(), gordo.tabla(); cf, cc, cg = C.campo_de(falda), C.campo_de(cuerpo), C.campo_de(gordo); torso = C.campo_de(solido(b, brazos=False))
    X, u, v, n = molde(torso); X = suelta(X, n, True, fija(v, .035), tf, .009, doblez=.20, viento=(0, 0, -.3)); R['molde'] = (X, u, v, n)
    X, u, v, n = pano(torso); X = suelta(X, n, False, fija(v, .04), tf, .005, doblez=.12, viento=(0, 0, -.3)); R['pano'] = (X, u, v, n); Np = fuera(X, q(n, X), cf)
    X, u, v, n = abrigo(torso); X = suelta(X, n, False, fija(v, .035), tf, .010, [(R['pano'][0], Np, .007)], doblez=.22, viento=(.1, 0, -.4)); R['abrigo'] = (X, u, v, n); mg = []
    for l in 'lr': X, u, v, n = manga(b, l); X = suelta(X, n, True, fija(v, .05), tc, .005, doblez=.10, viento=(0, 0, -.5)); R['manga_' + l] = (X, u, v, n); mg.append((X, fuera(X, q(n, X, True), cc), .006))
    X, u, v, n = cono(120, 34, 18, 20, ([0, 20, 45, 90, 130, 180], [.200, .205, .262, .322, .338, .345]), 1.462, .070, .74, 11, .010); X = suelta(X, n, False, fija(v, .05), tg, .010, mg, doblez=.20, viento=(0, 0, -.5)); R['capa'] = (X, u, v, n); Nc = fuera(X, q(n, X), cg)
    X, u, v, n = cono(108, 26, 16, 18, ([0, 20, 45, 90, 130, 165, 180], [.106, .110, .152, .190, .196, .240, .268]), 1.476, .068, .80, 9, .014); X = suelta(X, n, False, fija(v, .07), tg, .018, [(R['capa'][0], Nc, .010)], doblez=.30, viento=(0, 0, -.5)); R['capucha'] = (X, u, v, n); return R
def cargada(b, ruta, nuevo=False):
    if nuevo or not os.path.exists(ruta): R = soltar(b); np.savez(ruta, **{f'{k}_{i}': np.asarray(x) for k, t in R.items() for i, x in enumerate(t)})
    Z = np.load(ruta); R = {}
    for k in Z.files: n, i = k.rsplit('_', 1); R.setdefault(n, {})[int(i)] = Z[k]
    return {n: tuple(t[i] if i < 3 else tuple(int(x) for x in t[i]) for i in sorted(t)) for n, t in R.items()}
if __name__ == '__main__':
    b = Base(sys.argv[1]); b.postura(); R = cargada(b, sys.argv[2], True); print({k: (t[3], np.round(t[0].min(0), 3).tolist(), np.round(t[0].max(0), 3).tolist()) for k, t in R.items()})
