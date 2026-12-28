"""El espantapájaros del Páramo: un poste torcido, un travesaño atado con soga y encima el abrigo de alguien que ya no lo va a necesitar.
La cabeza es un saco de yute cosido a puntadas gruesas (un ojo de botón, el otro un hueco), el sombrero de fieltro se cae de mojado, la paja se le fue al vientre y se le sale por la abertura.
    $PY espantapajaros.py ver [entero|roto] [taller|noche] | tela | clips <nombres|todos> <luz> <lado> | exportar
El abrigo está cortado como una túnica en T y dejado caer de verdad sobre la cruz (`cae`): los pliegues salen de la tela y no de un dibujo.
Grupos: 1 el entero (el brazo derecho y la cabeza erguida), 2 el roto (el hombro desgarrado, el palo partido y la cabeza vencida). Mira a +Z.
"""
import sys, math, os, hashlib, time, numpy as np
from numba import njit
import comun_bestias as cb, marchas as ma
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa

# ------------------------------------------------------------------ la cruz (metros)
POSTE = cb.curva([(.046, -.060, .012), (.022, .200, -.004), (-.016, .520, -.022), (-.012, .860, -.034), (.014, 1.160, -.030), (.010, 1.420, -.018), (-.014, 1.660, -.004)], 90)
def poste(y): return np.stack([np.interp(y, POSTE[:, 1], POSTE[:, k]) for k in range(3)], -1)
def r_poste(y): return np.interp(y, [-.06, .3, .9, 1.42, 1.66], [.041, .0355, .0335, .0315, .0265])
PALO = cb.curva([(-.800, 1.470, .012), (-.560, 1.462, .030), (-.280, 1.442, .034), (0, 1.428, .034), (.300, 1.410, .036), (.580, 1.386, .030), (.830, 1.338, .010)], 120)
def palo(x): return np.stack([np.interp(x, PALO[:, 0], PALO[:, k]) for k in range(3)], -1)
def r_palo(x): return np.interp(np.abs(x), [0, .3, .6, .83], [.0265, .0255, .0225, .0185])
CIN = .985                                          # la soga de la cintura
def barro(*fs):
    b = Barro()
    for f in fs: f(b)
    return b
def relleno(b, solo=False):
    """Lo que hay debajo del abrigo: la paja se asentó. Los hombros son un rollo atado al palo, el pecho está hueco y se ve la cruz, y el vientre carga con todo."""
    b.tubo([palo(x) + v3(0, .006, -.004) for x in (-.235, -.12, 0, .12, .235)], (.040, .052, .046, .052, .040), k=.03, n='hombros')
    b.huevo((.004, 1.285, -.058), (.150, .165, .060), k=.05, n='espalda'); b.huevo((.012, 1.105, .000), (.158, .125, .112), rx(gr(8)), k=.05, n='panza'); b.huevo((.034, 1.052, .050), (.112, .066, .076), k=.04, n='panza'); b.huevo((-.078, 1.115, .036), (.070, .080, .070), k=.04, n='panza')
    b.huevo((.000, .872, -.010), (.172, .100, .132), k=.05, n='cadera'); b.huevo((.060, .820, .030), (.090, .085, .085), k=.04, n='cadera')
    for s in (1, -1):
        for x, r, c in ((.270, .054, .012), (.345, .044, .014), (.420, .050, .016), (.500, .040, .012), (.560, .037, .010)): b.huevo(palo(s * x) + v3(0, -c, 0), (.052, r, r * .95), k=.02, n='brazo')
    b.tubo([poste(y) for y in np.linspace(.0, 1.62, 9)], [r_poste(y) for y in np.linspace(0, 1.62, 9)], k=.012, n='poste'); b.tubo([palo(x) for x in np.linspace(-.80, .83, 9)], [r_palo(x) for x in np.linspace(-.80, .83, 9)], k=.012, n='palo')

# ------------------------------------------------------------------ la tela: un abrigo que cae
@njit(cache=True, fastmath=True)
def _campo(G, go, gh, x, y, z, o):
    """La distancia al relleno y hacia dónde queda afuera, de una grilla."""
    nx, ny, nz = G.shape; a, b, c = (x - go[0]) / gh, (y - go[1]) / gh, (z - go[2]) / gh
    if a < 1 or b < 1 or c < 1 or a >= nx - 2 or b >= ny - 2 or c >= nz - 2: return 1.0
    i, j, k = int(a), int(b), int(c); u, v, w = a - i, b - j, c - k
    c00, c01, c10, c11 = G[i, j, k] * (1 - u) + G[i + 1, j, k] * u, G[i, j, k + 1] * (1 - u) + G[i + 1, j, k + 1] * u, G[i, j + 1, k] * (1 - u) + G[i + 1, j + 1, k] * u, G[i, j + 1, k + 1] * (1 - u) + G[i + 1, j + 1, k + 1] * u
    d = (c00 * (1 - v) + c10 * v) * (1 - w) + (c01 * (1 - v) + c11 * v) * w
    o[1] = ((c10 - c00) * (1 - w) + (c11 - c01) * w); o[2] = ((c01 * (1 - v) + c11 * v) - (c00 * (1 - v) + c10 * v))
    o[0] = ((G[i + 1, j, k] - G[i, j, k]) * (1 - v) + (G[i + 1, j + 1, k] - G[i, j + 1, k]) * v) * (1 - w) + ((G[i + 1, j, k + 1] - G[i, j, k + 1]) * (1 - v) + (G[i + 1, j + 1, k + 1] - G[i, j + 1, k + 1]) * v) * w
    l = math.sqrt(o[0] ** 2 + o[1] ** 2 + o[2] ** 2) + 1e-9; o[0] /= l; o[1] /= l; o[2] /= l; return d
@njit(cache=True, fastmath=True)
def _cerca(X, R, ve, tope):
    """Pares de puntos que se pueden tocar (y no son vecinos en el corte): para que la tela no se atraviese sola."""
    n = len(X); m0 = np.array([X[:, 0].min(), X[:, 1].min(), X[:, 2].min()]); g = np.empty((n, 3), np.int64); dim = np.zeros(3, np.int64)
    for i in range(n):
        for k in range(3): g[i, k] = int((X[i, k] - m0[k]) / R); dim[k] = max(dim[k], g[i, k] + 1)
    cel = g[:, 0] * dim[1] * dim[2] + g[:, 1] * dim[2] + g[:, 2]; o = np.argsort(cel); ini = np.full(dim[0] * dim[1] * dim[2] + 1, -1, np.int64)
    for q in range(n - 1, -1, -1): ini[cel[o[q]]] = q
    P = np.empty((tope, 2), np.int64); u = 0
    for i in range(n):
        for a in range(max(0, g[i, 0] - 1), min(dim[0], g[i, 0] + 2)):
            for b in range(max(0, g[i, 1] - 1), min(dim[1], g[i, 1] + 2)):
                for c in range(max(0, g[i, 2] - 1), min(dim[2], g[i, 2] + 2)):
                    e = a * dim[1] * dim[2] + b * dim[2] + c; q = ini[e]
                    if q < 0: continue
                    while q < n and cel[o[q]] == e:
                        j = o[q]; q += 1
                        if j <= i: continue
                        if (X[i, 0] - X[j, 0]) ** 2 + (X[i, 1] - X[j, 1]) ** 2 + (X[i, 2] - X[j, 2]) ** 2 > R * R: continue
                        if abs(ve[i, 0] - ve[j, 0]) <= 2 and abs(ve[i, 1] - ve[j, 1]) <= 2 and (ve[i, 2] == ve[j, 2] or ve[i, 3] or ve[j, 3]): continue
                        if u < tope: P[u, 0], P[u, 1] = i, j; u += 1
    return P[:u]
@njit(cache=True, fastmath=True)
def _cae(X, C, L0, K, G, go, gh, ve, cinto, rc, gc, yc, ejc, clavo, donde, cuadros, sub, grosor, mu, freno, viento, aprieta):
    n = len(X); V = np.zeros((n, 3)); h = 1 / 60 / sub; o = np.zeros(3); Xp = X.copy(); dado = 1.0
    for f in range(cuadros):
        P = _cerca(X, .021, ve, 400000); ci = min(1.0, f / aprieta); cl = min(1.0, f / 30.0)
        for s in range(sub):
            for i in range(n):
                r = math.sin(X[i, 0] * 9 + f * .11) * math.sin(X[i, 1] * 7 - f * .07); V[i, 1] -= 9.8 * h
                V[i, 0] += viento[0] * (1 + r) * h; V[i, 2] += viento[2] * (1 + r) * h
                for k in range(3): V[i, k] *= 1 - freno * h; Xp[i, k] = X[i, k]; X[i, k] += V[i, k] * h
            for q in range(len(C)):
                a, b = C[q, 0], C[q, 1]; dx, dy, dz = X[a, 0] - X[b, 0], X[a, 1] - X[b, 1], X[a, 2] - X[b, 2]; l = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9; e = (l - L0[q]) / l * .5 * K[q]
                X[a, 0] -= dx * e; X[a, 1] -= dy * e; X[a, 2] -= dz * e; X[b, 0] += dx * e; X[b, 1] += dy * e; X[b, 2] += dz * e
            for q in range(len(P)):
                a, b = P[q, 0], P[q, 1]; dx, dy, dz = X[a, 0] - X[b, 0], X[a, 1] - X[b, 1], X[a, 2] - X[b, 2]; l = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9
                if l < .0115: e = (l - .0115) / l * .5 * .7; X[a, 0] -= dx * e; X[a, 1] -= dy * e; X[a, 2] -= dz * e; X[b, 0] += dx * e; X[b, 1] += dy * e; X[b, 2] += dz * e
            for q in range(len(cinto)):      # la soga de la cintura: junta la tela hasta su vuelta
                i = cinto[q]; dx, dz = X[i, 0] - ejc[0], X[i, 2] - ejc[2]; l = math.sqrt(dx * dx + dz * dz) + 1e-9; R = rc[q] + (1 - ci) * .16
                if l > R: X[i, 0] -= dx * (l - R) / l; X[i, 2] -= dz * (l - R) / l
                X[i, 0] += (ejc[0] + math.sin(gc[q]) * R - X[i, 0]) * .06; X[i, 2] += (ejc[2] + math.cos(gc[q]) * R - X[i, 2]) * .06; X[i, 1] += (yc - X[i, 1]) * .10 * ci
            for q in range(len(clavo)):
                i = clavo[q]
                for k in range(3): X[i, k] += (donde[q, k] - X[i, k]) * .25 * cl
            for i in range(n):
                d = _campo(G, go, gh, X[i, 0], X[i, 1], X[i, 2], o)
                if d < grosor:
                    p = grosor - d; X[i, 0] += o[0] * p; X[i, 1] += o[1] * p; X[i, 2] += o[2] * p; tx, ty, tz = X[i, 0] - Xp[i, 0], X[i, 1] - Xp[i, 1], X[i, 2] - Xp[i, 2]; no = tx * o[0] + ty * o[1] + tz * o[2]; tx, ty, tz = tx - no * o[0], ty - no * o[1], tz - no * o[2]; l = math.sqrt(tx * tx + ty * ty + tz * tz) + 1e-12; e = min(1.0, mu * p / l); X[i, 0] -= tx * e; X[i, 1] -= ty * e; X[i, 2] -= tz * e
                if X[i, 1] < .02: X[i, 1] = .02
                for k in range(3): V[i, k] = (X[i, k] - Xp[i, k]) / h
    return X
PASO = .0125; LARGO = 1.27; TORSO = .302; MANGA = .625; HONDO = .255; CUELLO = .086
def corte(h=PASO):
    """El patrón: dos hojas en T (0 la de adelante, 1 la de atrás) cosidas por los hombros, las mangas y los costados. La de adelante va abierta, y abajo está hecha jirones."""
    d = np.random.default_rng(17); It, Is, R, Js = (int(round(q / h)) for q in (TORSO, MANGA, LARGO, HONDO)); I = np.arange(-Is, Is + 1); n = len(I); x = I * h; cel = np.zeros((2, R, n - 1), bool); xc = x[:-1] + h / 2; ce = np.abs(xc)
    for j in range(R):
        y = (j + .5) * h; cel[:, j] = (ce < TORSO) | (y < HONDO)
        g = np.interp(y, [0, .10, .20, .32, .44, .53, .60, .90, LARGO], [.090, .052, .034, .046, .040, .020, .018, .030, .070]); c0 = np.interp(y, [0, .3, .53, .9, 1.27], [.0, .012, .024, .012, .034]); cel[0, j] &= np.abs(xc - c0) > g      # la abertura
        cel[1, j] &= ~((ce < CUELLO) & (y < .022))
    for c in (0, 1):      # los jirones: tajos desde el ruedo y puntas desparejas
        i = np.searchsorted(xc, -TORSO)
        while i < np.searchsorted(xc, TORSO):
            m = int(d.integers(4, 10)); a, b = i, min(i + m, np.searchsorted(xc, TORSO)); fin = LARGO * d.uniform(.78, 1.0) - (.05 if c else 0); me = (a + b - 1) / 2; q = d.uniform(-.8, .8)
            for k in range(a, b): cel[c, int((fin - abs(k - me + q) * h * d.uniform(.6, 1.8)) / h):, k] = False
            sube = d.uniform(.10, .50) if d.random() < .85 else 0
            if b < n - 1 and sube: cel[c, int((LARGO - sube) / h):, b - 1] = False
            i = b
    for s in (0, n - 2):      # los puños comidos
        for c in (0, 1):
            for j in range(Js):
                if d.random() < .55: cel[c, j, s] = False; cel[c, j, s + (1 if s == 0 else -1)] &= d.random() > .35
    ix = np.full((2, R + 1, n), -1, np.int64); u = 0; ve = []; cos = np.zeros((R + 1, n), bool); A = np.abs(I); cos[0] = A * h >= CUELLO; cos[Js] |= A >= It; cos[Js:, :] |= (A == It)[None]
    for c in (0, 1):
        for j in range(R + 1):
            for i in range(n):
                v = cel[c, max(0, j - 1):j + 1, max(0, i - 1):i + 1].any()
                if not v: continue
                if c == 1 and cos[j, i] and ix[0, j, i] >= 0: ix[1, j, i] = ix[0, j, i]; continue
                ix[c, j, i] = u; u += 1; ve.append((i, j, c, cos[j, i]))
    ve = np.array(ve, np.int64); X = np.zeros((u, 3)); f = lambda j: 1 + .46 * np.clip((j * h - .53) / .70, 0, 1); px = I[ve[:, 0]] * h * f(ve[:, 1]); py = ve[:, 1] * h * (1 - .26 * np.clip((np.abs(I[ve[:, 0]] * h) - TORSO) / .32, 0, 1)); Q = np.stack([px, py], 1)
    T = []; C = []; es = []
    for c in (0, 1):
        for j in range(R):
            for i in range(n - 1):
                if not cel[c, j, i]: continue
                a, b, e, g = ix[c, j, i], ix[c, j, i + 1], ix[c, j + 1, i + 1], ix[c, j + 1, i]; T += ([(a, e, b), (a, g, e)] if (i + j) % 2 else [(a, g, b), (b, g, e)]) if c == 0 else ([(a, b, e), (a, e, g)] if (i + j) % 2 else [(a, b, g), (b, e, g)])
                C += [(a, b, 0), (g, e, 0), (a, g, 0), (b, e, 0), (a, e, 1), (b, g, 1)]
                if i + 2 < n and cel[c, j, i + 1]: C += [(a, ix[c, j, i + 2], 2), (g, ix[c, j + 1, i + 2], 2)]
                if j + 2 <= R and cel[c, j + 1, i]: C += [(a, ix[c, j + 2, i], 2), (b, ix[c, j + 2, i + 1], 2)]
    C = np.array(C, np.int64); C[:, :2] = np.sort(C[:, :2], 1); C = np.unique(C, axis=0); L0 = np.linalg.norm(Q[C[:, 0]] - Q[C[:, 1]], axis=1); return dict(ix=ix, ve=ve, Q=Q, T=np.array(T, np.int32), C=C, L0=L0, I=I, It=It, Is=Is, R=R, Js=Js, h=h, n=n)
def cae(h=PASO, cuadros=240, sub=14, viento=(.5, 0, .25)):
    K = corte(h); b = barro(relleno); d = np.random.default_rng(5); lla = hashlib.sha1(repr((h, cuadros, sub, viento, K['T'].shape)).encode() + K['T'].tobytes() + K['Q'].tobytes() + b.datos()[0].tobytes() + POSTE.tobytes() + PALO.tobytes() + open(__file__, 'rb').read().split(b'# ---- fin de la tela')[0]).hexdigest(); ruta = f'{cb.TMP}/cache/tela_{lla}.npz'
    if os.path.exists(ruta): return K, np.load(ruta)['X']
    t = time.time(); go = np.array([-.86, .0, -.32]); gh = .010; nn = (174, 172, 66); P = np.stack(np.meshgrid(*[go[k] + np.arange(nn[k]) * gh for k in range(3)], indexing='ij'), -1).reshape(-1, 3); G = b.d(P).reshape(nn).astype(np.float64)
    Q, ve = K['Q'], K['ve']; x, y = Q[:, 0], Q[:, 1]; inc = math.atan2(palo(.58)[1] - palo(-.56)[1], 1.14); q0 = np.where(np.abs(x) > TORSO, np.minimum(y, HONDO - y), np.minimum(np.where(np.abs(x) < CUELLO, 9, y), np.maximum(np.abs(np.abs(x) - TORSO), np.where(y < HONDO, HONDO - y, 0)))); z = .165 * np.sqrt(np.clip(q0 / .12, 0, 1)) * np.where(np.abs(x) > TORSO, .62, 1) * np.where(ve[:, 2] == 0, 1, -1) * np.where(ve[:, 3] == 1, 0, 1)
    X = np.stack([x * math.cos(inc) + (y - .1) * math.sin(inc), palo(0.)[1] + .100 - y * math.cos(inc) + x * math.sin(inc), .012 + z], 1); X += d.normal(0, .0012, X.shape)
    C = K['C']; ks = np.array([1.0, .22, .10])[C[:, 2]]; o = d.permutation(len(C)); fila = int(round(.530 / h)); ci = np.where((ve[:, 1] >= fila) & (ve[:, 1] <= fila + 1))[0]; gc = np.where(ve[ci, 2] == 0, 1, -1) * x[ci] / TORSO * math.pi / 2 + np.where(ve[ci, 2] == 0, 0, math.pi); rc = .134 + .016 * np.sin(gc) ** 2 + .009 * np.sin(gc * 11 + 1) + .005 * np.sin(gc * 19)
    cl = [int(np.argmin(np.where(ve[:, 1] == 0, np.abs(x - q), 9))) for q in (-.52, -.33, -.22, -.14, .14, .22, .33, .52)]; do = np.array([palo(q) + v3(0, r_palo(q) + (.030 if abs(q) < .3 else .007), 0) for q in (-.52, -.33, -.22, -.14, .14, .22, .33, .52)])
    X = _cae(X, C[o, :2], K['L0'][o] * 1.0, ks[o], G, go, gh, ve, ci, rc, gc, CIN, np.array([.008, 0, -.008]), np.array(cl), do, cuadros, sub, .0065, .55, 1.6, np.array(viento, float), 70.0)
    print(f'  la tela: {len(X)} puntos, {len(C)} hilos, {time.time() - t:.1f} s'); os.makedirs(cb.TMP + '/cache', exist_ok=True); np.savez(ruta, X=X); return K, X
def orla(X, T, vueltas=3):
    """Alisa el filo de la tela (el corte por cuadritos deja escalones)."""
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, n = np.unique(e, axis=0, return_counts=True); u = u[n == 1]; X = X.copy(); m = np.zeros(len(X)); np.add.at(m, u.ravel(), 1)
    for _ in range(vueltas): S = np.zeros_like(X); np.add.at(S, u[:, 0], X[u[:, 1]]); np.add.at(S, u[:, 1], X[u[:, 0]]); k = m == 2; X[k] = X[k] * .4 + S[k] / 2 * .6
    return X, m > 0
# ---- fin de la tela
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    if q == 'tela':
        K, X = cae(); X, bo = orla(X, K['T']); N = cb.normales_malla(X, K['T']); b = barro(relleno); V, Nr, T = b.cocer(.008); c = np.tile(hexa('#5d6b58'), (len(X), 1)); P = cb.juntar([cb.Trozo(X, N, K['T'], c, (.85, 0, .1, 0), *cb.pegado(len(X), 0)), cb.Trozo(V, Nr, T, hexa('#8a7348'), (.9, 0, 0, 0), *cb.pegado(len(V), 0))])
        cb.guardar(cb.pegar([cb.foto(P, a, e, 330, (620, 520), (0, .92, 0), 2, 'taller') for a, e in ((0, 6), (45, 12), (180, 8), (-60, 10))], 2), cb.TMP + '/e_tela.png')
