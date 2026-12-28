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
POSTE = cb.curva([(.074, -.060, .016), (.040, .180, -.004), (-.018, .470, -.026), (-.014, .860, -.036), (.016, 1.160, -.030), (.010, 1.420, -.018), (-.014, 1.660, -.004)], 90)
def poste(y): return np.stack([np.interp(y, POSTE[:, 1], POSTE[:, k]) for k in range(3)], -1)
def r_poste(y): return np.interp(y, [-.06, .3, .9, 1.42, 1.66], [.038, .0320, .0310, .0300, .0250])
PALO = cb.curva([(-.810, 1.505, .004), (-.690, 1.478, .020), (-.480, 1.462, .034), (-.260, 1.444, .034), (0, 1.428, .034), (.280, 1.414, .036), (.520, 1.396, .034), (.700, 1.362, .018), (.840, 1.306, .012)], 120)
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
def _cae(X, C, L0, K, G, go, gh, ve, cinto, rc, gc, yc, ejc, ata, eja, ra, clavo, donde, cuadros, sub, grosor, mu, freno, viento, aprieta):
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
                X[i, 0] += (ejc[0] + math.sin(gc[q]) * R - X[i, 0]) * .06; X[i, 2] += (ejc[2] + math.cos(gc[q]) * R - X[i, 2]) * .06; X[i, 1] += (yc + math.sin(gc[q] - .3) * -.020 - X[i, 1]) * .10 * ci
            for q in range(len(ata)):        # las ataduras de las mangas, alrededor del palo
                i = ata[q]; dy, dz = X[i, 1] - eja[q, 1], X[i, 2] - eja[q, 2]; l = math.sqrt(dy * dy + dz * dz) + 1e-9; R = ra + (1 - ci) * .10; X[i, 0] += (eja[q, 0] - X[i, 0]) * .08 * ci
                if l > R: X[i, 1] -= dy * (l - R) / l; X[i, 2] -= dz * (l - R) / l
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
PASO = .0125; LARGO = 1.37; TORSO = .302; MANGA = .625; HONDO = .262; CUELLO = .086; ATA = (.462, -.418); CLAVOS = (-.575, -.500, -.330, -.220, -.140, .140, .220, .330, .520, .580)
def corte(h=PASO):
    """El patrón: dos hojas en T (0 la de adelante, 1 la de atrás) cosidas por los hombros, las mangas y los costados. La de adelante va abierta, y abajo está hecha jirones."""
    d = np.random.default_rng(17); It, Is, R, Js = (int(round(q / h)) for q in (TORSO, MANGA, LARGO, HONDO)); I = np.arange(-Is, Is + 1); n = len(I); x = I * h; cel = np.zeros((2, R, n - 1), bool); xc = x[:-1] + h / 2; ce = np.abs(xc)
    for j in range(R):
        y = (j + .5) * h; cel[:, j] = (ce < TORSO) | (y < HONDO)
        g = np.interp(y, [0, .10, .20, .32, .44, .53, .60, .90, LARGO], [.090, .054, .036, .056, .052, .024, .018, .032, .080]); c0 = np.interp(y, [0, .3, .53, .9, 1.37], [.0, .012, .024, .012, .034]); cel[0, j] &= np.abs(xc - c0) > g      # la abertura
        cel[1, j] &= ~((ce < CUELLO) & (y < .022))
    i0, i1 = np.searchsorted(xc, -TORSO), np.searchsorted(xc, TORSO)
    for c in (0, 1):      # los jirones: tajos desde el ruedo, puntas largas y desparejas, el filo comido
        i = i0
        while i < i1:
            m = int(d.integers(3, 9)); a, b = i, min(i + m, i1); fin = LARGO * d.uniform(.70, 1.0) - (.04 if c else 0); q = d.uniform(-.9, .9); inc = d.uniform(1.4, 4.2)
            for k in range(a, b): cel[c, int((fin - abs(k - (a + b - 1) / 2 + q * m / 2) * h * inc) / h):, k] = False
            sube = d.uniform(.16, .66) if d.random() < .9 else .08; t0 = int((LARGO - sube) / h); cel[c, t0:, min(b, i1) - 1] = False
            if d.random() < .45: cel[c, t0 + int(d.uniform(.06, .16) / h):, max(a, b - 2)] = False
            i = b
        for k in range(i0, i1):      # el filo comido por abajo
            v = np.where(cel[c, :, k])[0]
            if len(v) and d.random() < .55: cel[c, v[-1] - int(d.integers(0, 4)):, k] = False
    for s in (1, -1):      # las mangas: abiertas por la costura de abajo, con flecos que cuelgan; los puños comidos
        co_ = [k for k in range(n - 1) if TORSO + 7.5 * h < xc[k] * s < MANGA]; k = 0
        while k < len(co_):
            m = int(d.integers(4, 7)); c, la = int(d.integers(0, 2)), d.uniform(.05, .30) * (d.random() < .72)
            for u in range(m - 1):
                if k + u < len(co_) and la: cel[c, Js:min(R, Js + int(la * (1 - .32 * abs(u - (m - 2) / 2)) / h)), co_[k + u]] = True
            k += m
        for c in (0, 1):
            for j in range(Js):
                for u, pr in ((0, .75), (1, .45), (2, .22)):
                    if d.random() < pr: cel[c, j, n - 2 - u if s > 0 else u] = False
    ix = np.full((2, R + 1, n), -1, np.int64); u = 0; ve = []; cos = np.zeros((R + 1, n), bool); A = np.abs(I); cos[0] = A * h >= CUELLO; cos[Js] |= A >= It; cos[Js:, :] |= (A == It)[None]      # (del costado para abajo no hay costura en las mangas: los flecos van sueltos)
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
    C = np.array(C, np.int64); C[:, :2] = np.sort(C[:, :2], 1); C = np.unique(C, axis=0); L0 = np.linalg.norm(Q[C[:, 0]] - Q[C[:, 1]], axis=1); L0 = L0 * (1 + .10 * ru(np.c_[(Q[C[:, 0]] + Q[C[:, 1]]) / 2, ve[C[:, 0], 2] * 3.3], 13, 2, 41) + .10 * ru(np.c_[(Q[C[:, 0]] + Q[C[:, 1]]) / 2, ve[C[:, 0], 2] * 3.3], 27, 1, 47)); return dict(ix=ix, ve=ve, Q=Q, T=np.array(T, np.int32), C=C, L0=L0, I=I, It=It, Is=Is, R=R, Js=Js, h=h, n=n)
def cae(h=PASO, cuadros=240, sub=14, viento=(.6, 0, .45)):
    K = corte(h); b = barro(relleno); d = np.random.default_rng(5); lla = hashlib.sha1(repr((h, cuadros, sub, viento, K['T'].shape)).encode() + K['T'].tobytes() + K['Q'].tobytes() + b.datos()[0].tobytes() + POSTE.tobytes() + PALO.tobytes() + open(__file__, 'rb').read().split(b'# ---- fin de la tela')[0]).hexdigest(); ruta = f'{cb.TMP}/cache/tela_{lla}.npz'
    if os.path.exists(ruta): return K, np.load(ruta)['X']
    t = time.time(); go = np.array([-.86, .0, -.32]); gh = .010; nn = (174, 172, 66); P = np.stack(np.meshgrid(*[go[k] + np.arange(nn[k]) * gh for k in range(3)], indexing='ij'), -1).reshape(-1, 3); G = b.d(P).reshape(nn).astype(np.float64)
    Q, ve = K['Q'], K['ve']; x, y = Q[:, 0], Q[:, 1]; inc = math.atan2(palo(.58)[1] - palo(-.56)[1], 1.14); q0 = np.where(np.abs(x) > TORSO, np.minimum(y, HONDO - y), np.minimum(np.where(np.abs(x) < CUELLO, 9, y), np.maximum(np.abs(np.abs(x) - TORSO), np.where(y < HONDO, HONDO - y, 0)))); z = .165 * np.sqrt(np.clip(q0 / .12, 0, 1)) * np.where(np.abs(x) > TORSO, .62, 1) * np.where(ve[:, 2] == 0, 1, -1) * np.where(ve[:, 3] == 1, 0, 1)
    X = np.stack([x * math.cos(inc) + (y - .1) * math.sin(inc), palo(0.)[1] + .100 - y * math.cos(inc) + x * math.sin(inc), .012 + z], 1); X += d.normal(0, .0012, X.shape)
    C = K['C']; ks = np.array([1.0, .20, .070])[C[:, 2]]; o = d.permutation(len(C)); fila = int(round(.530 / h)); ci = np.where((ve[:, 1] >= fila) & (ve[:, 1] <= fila + 1))[0]; gc = np.where(ve[ci, 2] == 0, 1, -1) * x[ci] / TORSO * math.pi / 2 + np.where(ve[ci, 2] == 0, 0, math.pi); rc = .134 + .016 * np.sin(gc) ** 2 + .009 * np.sin(gc * 11 + 1) + .005 * np.sin(gc * 19)
    cl = [int(np.argmin(np.where(ve[:, 1] == 0, np.abs(x - q), 9))) for q in CLAVOS]; do = np.array([palo(q) + v3(0, r_palo(q) + (.030 if abs(q) < .3 else .012), 0) for q in CLAVOS])
    fa = [np.where((np.abs(x - q) < h * .75) & (ve[:, 1] <= K['Js']))[0] for q in ATA]; at_ = np.concatenate(fa); eja = np.concatenate([np.tile(palo(q) + v3(0, -.012, 0), (len(f), 1)) for q, f in zip(ATA, fa)])
    X = _cae(X, C[o, :2], K['L0'][o] * 1.0, ks[o], G, go, gh, ve, ci, rc, gc, CIN, np.array([.008, 0, -.008]), at_, eja, .050, np.array(cl), do, cuadros, sub, .0065, .55, 1.6, np.array(viento, float), 70.0)
    print(f'  la tela: {len(X)} puntos, {len(C)} hilos, {time.time() - t:.1f} s'); os.makedirs(cb.TMP + '/cache', exist_ok=True); np.savez(ruta, X=X); return K, X
def orla(X, T, vueltas=1):
    """Alisa el filo de la tela (el corte por cuadritos deja escalones)."""
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, n = np.unique(e, axis=0, return_counts=True); u = u[n == 1]; X = X.copy(); m = np.zeros(len(X)); np.add.at(m, u.ravel(), 1)
    for _ in range(vueltas): S = np.zeros_like(X); np.add.at(S, u[:, 0], X[u[:, 1]]); np.add.at(S, u[:, 1], X[u[:, 0]]); k = m == 2; X[k] = X[k] * .4 + S[k] / 2 * .6
    return X, m > 0
# ---- fin de la tela

# ------------------------------------------------------------------ colores: lana parda y verde botella, yute sucio, nada claro
C = {k: hexa(v) for k, v in dict(verde='#464734', hondo='#16170f', palida='#69674f', parda='#4b3b2c', parda2='#695642', pardah='#1d1712', musgo='#454f2b', barro='#382d23', barro2='#241c16', hilo='#6d614a', yute='#8b7455', yute2='#a8946e', yuteh='#3a2b1c', mancha='#5f4a33',
    fieltro='#352b26', fieltro2='#55473b', fieltroh='#15100e', paja='#94794a', paja2='#b89c62', pajah='#463620', soga='#77664a', sogah='#30261a', madera='#554a40', madera2='#7b6e60', maderah='#1f1914', guante='#523d2b', guante2='#725640', guanteh='#201610', brea='#17110e', boton='#2a201b', oxido='#5e3825', oxido2='#33211a', acero='#8f8a82', negro='#0b0806').items()}
def capa(c, d, k): k = np.clip(k, 0, 1)[:, None]; return c * (1 - k) + np.asarray(d) * k
def tono(q, n): return np.tile(np.asarray(q, float), (n, 1))

# ------------------------------------------------------------------ piezas sueltas
def cordon(pts, r, lados=4, n=None, punta=False, chato=1.0, arriba=(0, 1, 0)):
    """Una soga, un hilo o una rama: tubo por una línea. Devuelve V, N, T, u (a lo largo) y el ángulo de cada punto."""
    P = np.asarray(pts, float) if n is None else cb.curva(pts, n); m = len(P); R = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, np.size(r)), np.atleast_1d(r)); t = uni(np.gradient(P, axis=0)); a = v3(arriba); a = a if abs(t[0] @ uni(a)) < .95 else v3(1, 0, .1); u = uni(a - t[0] * (a @ t[0])); V = []; A = []
    for i in range(m): u = uni(u - t[i] * (u @ t[i])); w = np.cross(t[i], u); an = np.arange(lados) * 2 * math.pi / lados + (.4 if i % 2 else 0) * (lados < 5); V.append(P[i] + (np.cos(an)[:, None] * u * chato + np.sin(an)[:, None] * w) * R[i]); A.append(an)
    V = np.concatenate(V); T = [q for i in range(m - 1) for k in range(lados) for q in ((i * lados + k, i * lados + (k + 1) % lados, (i + 1) * lados + (k + 1) % lados), (i * lados + k, (i + 1) * lados + (k + 1) % lados, (i + 1) * lados + k))]; U = np.repeat(np.linspace(0, 1, m), lados); A = np.concatenate(A)
    if punta: V = np.concatenate([V, [P[-1] + t[-1] * R[-1] * .6]]); T += [((m - 1) * lados + k, (m - 1) * lados + (k + 1) % lados, m * lados) for k in range(lados)]; U = np.r_[U, 1]; A = np.r_[A, 0]
    T = np.array(T, np.int32); return V, cb.normales_malla(V, T), T, U, A
def soga_col(U, A, k=1.0): _, i = np.unique(np.round(U, 5), return_inverse=True); s = np.sin(A + i * 1.9); return capa(tono(C['soga'] * k, len(U)), C['sogah'], sua(.35, -.7, s) * .92)
def pajas(P, D, largo, ancho=.0075, cae=.25, semilla=1, dobla=.35):
    """Paja de verdad: cintas de tres triángulos, algunas quebradas."""
    d = np.random.default_rng(semilla); n = len(P); D = uni(np.asarray(D, float) + d.normal(0, .22, (n, 3))); L = np.broadcast_to(np.asarray(largo, float), (n,)) * d.uniform(.55, 1.25, n); lado = uni(np.cross(D, d.normal(0, 1, (n, 3)))); q = uni(np.cross(D, lado)); do = d.normal(0, dobla, n); w = ancho * d.uniform(.7, 1.25, n); me = P + D * (L * .52)[:, None] + lado * 0; D2 = uni(D + q * do[:, None] + v3(0, -1, 0) * cae); fi = me + D2 * (L * .55)[:, None]
    V = np.stack([P - lado * (w * .5)[:, None], P + lado * (w * .5)[:, None], me - lado * (w * .46)[:, None], me + lado * (w * .46)[:, None], fi], 1).reshape(-1, 3); T = (np.array([(0, 1, 3), (0, 3, 2), (2, 3, 4)], np.int32)[None] + np.arange(n)[:, None, None] * 5).reshape(-1, 3); N = np.repeat(uni(q * .6 + D * .1 + v3(0, .5, .35)), 5, 0); k = np.repeat(d.uniform(0, 1, n), 5); u = np.tile([0, 0, .5, .5, 1.0], n); c = capa(tono(C['paja'], len(V)), C['paja2'], sua(.62, .95, k)); c = capa(c, C['pajah'], .75 * sua(.45, .05, k) + .55 * sua(.3, 0, u)); return V, N, T, c
def rama(pts, r, lados, n, semilla, fin=True, corteza=.15):
    """Un palo de monte: con nudos, vetas a lo largo y la punta quebrada."""
    d = np.random.default_rng(semilla); V, N, T, U, A = cordon(pts, r, lados, n); m = len(V) // lados; P = V.reshape(m, lados, 3).mean(1); ra = V - np.repeat(P, lados, 0); ve = np.tile(d.normal(0, 1, lados), m); nu = np.zeros(len(V))
    for _ in range(max(1, n // 4)): i, k = d.integers(1, max(2, m - 1)), d.integers(0, lados); nu[i * lados + k] = 1
    V = V + ra * (corteza * ve + .08 * d.normal(0, 1, len(V)) + .34 * nu)[:, None]; ej = uni(P[-1] - P[-2])
    if fin: q = np.arange((m - 1) * lados, m * lados); V[q] += ej * (d.uniform(-.2, 1.3, lados) * np.linalg.norm(ra[q], axis=1))[:, None]; V = np.concatenate([V, [P[-1] - ej * .012]]); T = np.concatenate([T, [((m - 1) * lados + k, (m - 1) * lados + (k + 1) % lados, m * lados) for k in range(lados)]]).astype(np.int32); U, ve, nu = np.r_[U, 1], np.r_[ve, -2], np.r_[nu, 0]
    n1 = ru(V, 22, 2, semilla); c = capa(tono(C['madera'], len(V)), C['madera2'], .7 * sua(.2, 1.2, ve + n1)); c = capa(c, C['maderah'], .85 * sua(-.2, -1.0, ve + .6 * n1)); c = capa(c, C['maderah'], .6 * nu); return V, cb.normales_malla(V, T), T, np.clip(c, 0, 1), U
def pareja_abierta(V, N, T, n, bo, fino=None, datos=None, semilla=3):
    """La malla pareja de una tela: los grupos del filo se paran en el filo (si no, cada tajo se abriría un dedo)."""
    c, n, _ = cb.agrupar(V, T, n, fino, semilla); ar, _ = cb.areas(V, T); W = np.bincount(c, weights=ar, minlength=n) + 1e-15; prom = lambda X: np.stack([np.bincount(c, weights=X[:, k] * ar, minlength=n) / W for k in range(X.shape[1])], 1); X = prom(V); m = np.bincount(c, weights=bo.astype(float), minlength=n); h = m > 0
    for k in range(3): X[h, k] = (np.bincount(c, weights=V[:, k] * bo, minlength=n)[h] / m[h]) * .92 + X[h, k] * .08
    F = cb.dual(c, T); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    k, pz = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (n, n)), False); F = F[np.bincount(pz)[pz[F[:, 0]]] > .08 * n]      # (un hilo de una celda se pierde y dejaba su punta flotando)
    Nn = uni(prom(N)); d2 = ((V - X[c]) ** 2).sum(1); o = np.argsort(-d2); re_ = np.zeros(n, int); re_[c[o]] = o; Nn = uni(Nn + 2.0 * (N[re_] - Nn)); D = {k: prom(np.asarray(x, float).reshape(len(V), -1)) for k, x in (datos or {}).items()}; u = np.zeros(n, bool); u[F.ravel()] = True; ix = np.cumsum(u) - 1; F = ix[F].astype(np.int32); X, Nn = X[u], Nn[u]; D = {k: x[u] for k, x in D.items()}; k = np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]); mal = (k * Nn[F].sum(1)).sum(1) < 0; F[mal] = F[mal][:, ::-1]; print(f'  tela: {len(T)} a {len(F)} triángulos'); return X, Nn, F, D
def suelto(X, T, m):
    """Se queda con los triángulos `m` y renumera."""
    T = T[m]; u = np.zeros(len(X), bool); u[T.ravel()] = True; return u, (np.cumsum(u) - 1)[T].astype(np.int32)

# ------------------------------------------------------------------ la cabeza: un saco (en su marco: el origen es el nudo del cuello, la cara a +Z)
NUDO = v3(-.010, 1.600, .010)
def giro(cabecea, ladea, mira): return ry(gr(mira)) @ rz(gr(ladea)) @ rx(gr(cabecea))
RC = giro(15, -14, -8); CAI = giro(20, 47, 3)
BOCA = [(-.086, .117), (-.062, .096), (-.032, .085), (.000, .081), (.032, .076), (.060, .077), (.085, .089)]
OJO_B, OJO_H = (.043, .166), (-.041, .163)
def saco0(b):
    b.huevo((0, .158, .000), (.097, .112, .099), k=.02, n='saco'); b.huevo((.004, .212, -.008), (.093, .070, .096), k=.04, n='saco'); b.huevo((-.006, .088, .016), (.103, .056, .094), k=.045, n='saco')
    b.huevo((.064, .072, .030), (.048, .040, .050), k=.036, n='saco'); b.huevo((-.072, .082, .024), (.044, .046, .048), k=.036, n='saco'); b.huevo((.016, .058, .066), (.052, .030, .040), k=.034, n='menton'); b.hueso((0, .040, .000), (0, -.012, 0), .058, .042, k=.045, n='cuello')
    b.tubo([(-.066, .182, .064), (-.040, .194, .088), (0, .186, .098), (.040, .198, .086), (.066, .186, .064)], (.013, .017, .014, .017, .013), k=.022, n='ceja'); b.huevo((*OJO_B, .108), (.028, .023, .024), k=.020, op='-', n='cuenca'); b.huevo((*OJO_H, .108), (.029, .024, .025), k=.020, op='-', n='cuenca'); b.tubo([(.002, .186, .096), (.003, .152, .100), (-.001, .122, .103)], (.004, .0050, .0040), k=.022, n='nariz')
def z_cara(x, y): x, y = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float)); Q = np.stack([x, y, np.full(len(x), -.02)], 1); return cb.rayos(barro(saco0).d, Q, np.tile([0, 0, 1.0], (len(x), 1)), .17, 120) - .02
def saco(b):
    """El yute con todo lo que le hicieron: la boca cosida, el hueco del ojo, la costura del medio, los frunces del cuello y las bolsas donde se asentó la paja."""
    saco0(b); d = np.random.default_rng(4); bo = cb.curva([(x, y, 0) for x, y in BOCA], 15); z = z_cara(bo[:, 0], bo[:, 1]); b.tubo([(x, y, q) for (x, y, _), q in zip(bo[::2], z[::2])], (0, 0), op='surco', am=.0110, k=.0068, n='boca')
    for s, am in ((.016, -.0030), (-.015, -.0036)): b.tubo([(x * 1.0, y + s, q) for (x, y, _), q in zip(bo[1::2], z_cara(bo[1::2, 0], bo[1::2, 1] + s))], (0, 0), op='surco', am=am, k=.012, n='labio')
    b.huevo((*OJO_H, .086), (.0170, .0145, .040), k=.004, op='-', n='hueco')
    for q in ([(.004, .262), (.003, .235), (.000, .205), (.002, .180)], [(-.001, .070), (-.004, .050), (-.004, .028)]): q = np.array(q); b.tubo([(x, y, w) for (x, y), w in zip(q, z_cara(q[:, 0], q[:, 1]))], (0, 0), op='surco', am=.0060, k=.0060, n='costura')
    for i in range(15): a = 2 * math.pi * (i + d.uniform(-.25, .25)) / 15; h = d.uniform(.045, .088); b.tubo([v3(math.sin(a) * r, y, math.cos(a) * r + .006) for r, y in ((.044, -.004), (.056, .020), (.074, h * .7), (.092, h))], (0, 0), op='surco', am=.0085, k=.0085, n='frunce')
    for q, am in (([(-.080, .150, .066), (-.088, .118, .052), (-.082, .086, .056)], .0055), ([(.084, .150, .060), (.093, .122, .046), (.090, .092, .040)], .0055), ([(.060, .140, .092), (.074, .118, .078), (.076, .096, .072)], .0050), ([(-.030, .140, .108), (-.052, .122, .098), (-.068, .118, .082)], .0045), ([(-.060, .230, -.070), (.000, .215, -.108), (.060, .225, -.074)], .006), ([(-.080, .120, -.056), (.000, .100, -.100), (.080, .126, -.050)], .007)): b.tubo(q, (0, 0), op='surco', am=am, k=.0105, n='arruga')
def pinta_saco(V, N, hon):
    x, y, z = V.T; n1, n2, n3 = ru(V, 10, 3, 1), ru(V, 28, 2, 4), ru(V, 90, 2, 7); bo = cb.curva([(q[0], q[1], 0) for q in BOCA], 60); db = np.sqrt(((V[:, None, :2] - bo[None, :, :2]) ** 2).sum(-1)).min(1) + 9 * (z < .03)
    c = tono(C['yute'], len(V)); c = capa(c, C['yute2'], .70 * sua(-.15, .45, n2 + .5 * n1) + .30 * sua(0, .4, n3)); c = capa(c, C['mancha'], .70 * sua(.08, .34, n1) + .60 * sua(.085, .02, y + .02 * n2)); c = capa(c, C['yuteh'], .80 * np.clip(-hon * 1.4 - .05, 0, 1)); c = capa(c, C['yute2'] * 1.12, .55 * np.clip(hon * 1.4, 0, 1))
    c = capa(c, C['yuteh'], .55 * sua(.222, .262, y)); ch = lambda x0, a, y0, lg: sua(a, a * .25, np.abs(x - x0 + .006 * np.sin(y * 70))) * sua(y0, y0 - .010, y) * sua(y0 - lg, y0 - lg * .3, y) * (z > .02); c = capa(c, C['yuteh'] * .8, .85 * ch(OJO_H[0] - .002, .012, OJO_H[1] - .008, .115) + .50 * ch(OJO_B[0] + .006, .009, OJO_B[1] - .014, .075) + .60 * ch(.060, .010, .080, .055) + .5 * ch(-.024, .008, .098, .060))      # lo que lloró y lo que babeó
    dh = np.hypot(x - OJO_H[0], (y - OJO_H[1]) * 1.12); c = capa(c, C['yuteh'] * .7, sua(.027, .018, dh) * (z > .03)); c = capa(c, C['negro'], sua(.0205, .0165, dh) * (z > .0)); c = capa(c, C['yuteh'] * .7, .55 * sua(.028, .016, np.hypot(x - OJO_B[0], y - OJO_B[1])) * (z > .03)); c = capa(c, C['yute2'] * 1.05, .55 * sua(.036, .014, db)); c = capa(c, C['negro'], sua(.0058, .0028, db)); return np.clip(c * (1 + .14 * n3)[:, None], 0, 1)
def al_mundo(V, R=RC): return NUDO + np.asarray(V, float) @ R.T

# ------------------------------------------------------------------ el sombrero (en el marco de la cabeza)
NA_ = 27; SOMB = v3(.004, .214, -.008); RS = rz(gr(5)) @ rx(gr(-7))
def ala(th, s):
    """El ala: ancha, vencida por el agua a los costados, corta y comida adelante. th: 0 adelante, + hacia su izquierda; s: 0 en la copa, 1 en el filo."""
    r0 = np.hypot(.112 * np.sin(th), .118 * np.cos(th)); f = .5 + .5 * np.cos(th); R = .252 - .030 * f ** 2 + .010 * np.sin(3 * th + .8) + .009 * np.sin(17 * th + 1) + .006 * np.sin(7 * th) - .070 * np.exp(-((th - .66) / .17) ** 2) - .040 * np.exp(-((th + 2.2) / .13) ** 2) - .022 * np.exp(-((th + .95) / .10) ** 2); r = r0 + (R - r0) * s; g_ = np.clip(1 - np.cos(th - .28), 0, 2) / 2; cae_ = .135 * np.sqrt(g_) * sua(.05, .55, g_) + .006; y = -cae_ * s ** 1.7 + .014 * s * np.sin(5 * th + 1.3) + .010 * s ** 3 * np.sin(9 * th); return np.stack([np.sin(th) * r, y, np.cos(th) * r], -1)
def copa(b):
    b.perfil([(-.004, .118, -.118, 0, .112, 2.1, 2.1), (.030, .116, -.114, 0, .110, 2.1, 2.1), (.085, .100, -.104, 0, .098, 2.2, 2.2), (.130, .078, -.092, -.004, .084, 2.3, 2.3), (.156, .046, -.066, -.008, .058, 2.2, 2.2)], (0, 0, 0), np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]], float), k=.012, n='copa')
    b.huevo((.004, .170, .004), (.030, .040, .084), rx(gr(6)), k=.030, op='-', n='pliegue'); b.huevo((.092, .118, .052), (.034, .040, .040), k=.034, op='-', n='golpe'); b.huevo((-.086, .110, .060), (.026, .040, .034), k=.030, op='-', n='golpe'); b.tubo([(-.060, .034, .098), (-.020, .058, .108), (.040, .050, .104), (.086, .070, .070)], (0, 0), op='surco', am=.006, k=.012, n='arruga'); b.tubo([(-.100, .060, -.030), (-.070, .084, -.074), (.010, .070, -.104), (.080, .090, -.054)], (0, 0), op='surco', am=.007, k=.013, n='arruga')
    b.huevo((-.060, .118, .044), (.021, .026, .022), rz(gr(24)), k=.004, op='-', n='roto')
def pinta_fieltro(V, N, filo, hon=None):
    n1, n2 = ru(V, 12, 3, 3), ru(V, 40, 2, 9); c = tono(C['fieltro'], len(V)); c = capa(c, C['fieltro2'], .55 * sua(.05, .45, n1) + .55 * filo + .25 * sua(.1, .5, n2)); c = capa(c, C['fieltroh'], .6 * sua(-.05, -.4, n1)); c = capa(c, C['musgo'] * .8, .35 * sua(.18, .4, ru(V, 17, 2, 21)) * sua(.4, .9, N[:, 1]))
    if hon is not None: c = capa(c, C['fieltroh'], .8 * np.clip(-hon * 1.4, 0, 1)); c = capa(c, C['fieltro2'], .5 * np.clip(hon * 1.3, 0, 1))
    return np.clip(c, 0, 1)

# ------------------------------------------------------------------ los guantes (en su marco: la muñeca en el origen, los dedos a -Y, el dorso a +Z)
def guante(b, corto=None):
    b.hueso((0, .030, 0), (0, -.022, .000), .037, .030, k=.02, n='puno'); b.lonja((0, -.030, .002), (.002, -.084, .004), .042, .046, (0, 0, 1), .62, k=.022, n='palma'); b.huevo((.004, -.070, .012), (.034, .030, .017), k=.018, n='dorso')
    for i, (x, y, la, a, do) in enumerate(((-.034, -.088, .062, -.16, .030), (-.012, -.100, .076, -.05, .020), (.011, -.100, .073, .05, .034), (.033, -.090, .066, .15, .016))):
        if i == corto: la *= .45
        b.tubo([(x, y + .020, .002), (x + a * .02, y - la * .36, .006), (x + a * .055, y - la * .74, -do * .35), (x + a * .075, y - la, -do)], (.0125, .0140, .0128, .0098), k=.009, n='dedo'); b.huevo((x + a * .024, y - la * .40, .010), (.0125, .0100, .0100), k=.010, n='nudillo')
    b.tubo([(.032, -.040, .000), (.056, -.062, -.004), (.064, -.094, -.014)], (.0145, .0155, .0115), k=.014, n='pulgar')
    for x in (-.023, 0, .022): b.tubo([(x, -.096, .017), (x * .9, -.066, .024), (x * .75, -.044, .024)], (0, 0), op='surco', am=.0040, k=.0055, n='costura')
    b.tubo([(-.038, -.018, .012), (0, -.020, .032), (.038, -.018, .012)], (0, 0), op='surco', am=.007, k=.008, n='atadura')
def pinta_guante(V, N, hon):
    n1, n2 = ru(V, 24, 2, 5), ru(V, 70, 2, 8); c = tono(C['guante'], len(V)); c = capa(c, C['guante2'], .5 * sua(0, .5, n1) + .45 * np.clip(hon * 1.4, 0, 1)); c = capa(c, C['guanteh'], .85 * np.clip(-hon * 1.4, 0, 1) + .4 * sua(-.1, -.4, n1)); return np.clip(capa(c, C['barro'], .5 * sua(-.10, -.17, V[:, 1] + .02 * n2)), 0, 1)

# ------------------------------------------------------------------ la hoz
def hoz():
    """La hoja: una media luna de herrero, comida por el óxido, con el filo mellado. Cuelga con el cabo arriba. En su marco: el origen es donde la ata el cordón."""
    L = []; V, N, T, c, u = rama([(0, .012, 0), (.002, -.050, .002), (-.001, -.115, 0)], (.0125, .0150, .0115), 6, 5, 31); L.append((V, N, T, c, (.8, 0, 0, 0))); d = np.random.default_rng(6); n = 15; an = np.linspace(gr(116), gr(330), n); w = np.interp(np.linspace(0, 1, n), [0, .10, .45, .85, 1], [.010, .034, .050, .034, .003]); ce = v3(.052, -.262, 0); R = .138; P = np.stack([np.cos(an) * R * 1.02, np.sin(an) * R * 1.10, 0 * an], 1) + ce; P[0] = (0, -.112, 0); P[1] = P[1] * .6 + v3(-.016, -.150, 0) * .4; de = uni(ce - P); me = 1 - .35 * (d.random(n) < .35); V = np.stack([P - de * .002, P + de * (w * .28)[:, None] + v3(0, 0, .0042), P + de * (w * me)[:, None], P + de * (w * .28)[:, None] - v3(0, 0, .0042)], 1).reshape(-1, 3); T = np.array([q for i in range(n - 1) for k in range(4) for q in ((i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4), (i * 4 + k, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k))], np.int32); cr = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    if (cr * (V[T].mean(1) - np.repeat((P[:-1] + P[1:]) / 2 + (de[:-1] * w[:-1, None]) * .3, 8, 0))).sum() < 0: T = T[:, ::-1].copy()
    f = np.tile([0, 1, 2, 3], n); n1 = ru(V, 45, 2, 3); c = capa(tono(C['oxido'], len(V)), C['oxido2'], .9 * sua(-.1, .35, n1)); c = capa(c, C['oxido2'], .7 * (f == 0)); c = capa(c, C['acero'], (f == 2) * sua(-.45, .0, -n1) * .70); m = np.stack([.62 - .22 * (f == 2), .35 + .45 * (f == 2), 0 * f, 0 * f], 1); L.append((V, cb.normales_malla(V, T), T, np.clip(c, 0, 1), m)); return L

# ------------------------------------------------------------------ los huesos
ALTO = 2.20; ESCALA = 1.075; FALDAS = 8; Y_F = (CIN - .012, .745, .505); R_F = (.150, .176, .186)
MUN = {1: palo(.632) + v3(0, -.022, .004), -1: palo(-.628) + v3(0, -.022, .004)}; HOZ = palo(.745) + v3(0, -.020, .002)
def esqueleto():
    E = cb.Esqueleto(); p = E.pon; p('root', None, (0, 0, 0)); p('pelvis', 'root', poste(.93)); p('cruz', 'pelvis', (.010, 1.425, .008)); p('cuello', 'cruz', poste(1.585)); p('cabeza', 'cuello', NUDO); p('sombrero', 'cabeza', al_mundo(SOMB))
    for n, th in (('f', 0), ('l', 90), ('b', 180), ('r', -90)): p(f'tela_ala_{n}_1', 'sombrero', al_mundo(SOMB + RS @ v3(.118 * math.sin(gr(th)), 0, .118 * math.cos(gr(th)))))
    for s, l in ((1, 'l'), (-1, 'r')): p(f'cuelga_mano_{l}_1', 'cruz', MUN[s]); p(f'cuelga_mano_{l}_2', f'cuelga_mano_{l}_1', MUN[s] + v3(s * .006, -.085, .010))
    p('cuelga_hoz_1', 'cruz', HOZ); p('cuelga_hoz_2', 'cuelga_hoz_1', HOZ + v3(0, -.090, .004)); p('cuelga_hoz_3', 'cuelga_hoz_2', HOZ + v3(0, -.205, .004))
    for k in range(FALDAS):
        a = 2 * math.pi * (k + .5) / FALDAS
        for i in range(3): p(f'tela_s{k}_{i + 1}', 'pelvis' if i == 0 else f'tela_s{k}_{i}', (.008 + math.sin(a) * R_F[i], Y_F[i], -.008 + math.cos(a) * R_F[i]))
    for s, l in ((1, 'l'), (-1, 'r')): p(f'tela_manga_{l}_1', 'cruz', palo(s * .44) + v3(0, -.050, .004)); p(f'tela_manga_{l}_2', f'tela_manga_{l}_1', palo(s * .44) + v3(0, -.135, .004))
    p('cuelga_cabo_1', 'pelvis', (.075, CIN - .010, .150)); p('cuelga_cabo_2', 'cuelga_cabo_1', (.080, CIN - .130, .158)); p('tela_munon_1', 'cruz', palo(-.26) + v3(0, -.030, .010)); p('tela_munon_2', 'tela_munon_1', palo(-.27) + v3(0, -.140, .012)); return E.cerrar()
def pesos_abrigo(E, X, x):
    """x: la columna del corte (para saber qué es manga). La falda cuelga de ocho cadenas, la panza de las mangas de dos."""
    n = len(X); W = np.zeros((n, len(E))); y = X[:, 1]; ma_ = np.abs(x) > TORSO; fi = np.arctan2(X[:, 0] - .008, X[:, 2] + .008) % (2 * math.pi) / (2 * math.pi) * FALDAS - .5; ab = np.where(ma_, 0, sua(CIN + .005, CIN - .075, y)); a = np.floor(fi).astype(int); f = sua(.12, .88, fi - a); f = np.where(a < 0, 1, np.where(a >= FALDAS - 1, 0, f)); a0 = np.clip(a, 0, FALDAS - 1); a1 = np.clip(a + 1, 0, FALDAS - 1); l1, l2 = sua(Y_F[1] + .075, Y_F[1] - .075, y), sua(Y_F[2] + .075, Y_F[2] - .075, y); i0 = E['tela_s0_1']; r = np.arange(n)
    for q, g in ((a0, 1 - f), (a1, f)): W[r, i0 + q * 3] += ab * g * (1 - l1); W[r, i0 + q * 3 + 1] += ab * g * l1 * (1 - l2); W[r, i0 + q * 3 + 2] += ab * g * l1 * l2
    h = palo(X[:, 0])[:, 1] - y; col = ma_ * sua(.030, .150, h) * sua(.30, .36, np.abs(x)); l2 = sua(.08, .17, h)
    for s, l in ((1, 'l'), (-1, 'r')): k = (x * s > 0) * col; W[:, E[f'tela_manga_{l}_1']] += k * (1 - l2) * .8; W[:, E[f'tela_manga_{l}_2']] += k * l2 * .8
    q = 1 - W.sum(1); u = np.where(ma_, 1, sua(1.04, 1.26, y)); W[:, E['cruz']] += q * u; W[:, E['pelvis']] += q * (1 - u); return cb.cuatro(W, np.arange(len(E)))
def mezcla2(E, n, a, b, w): w = np.broadcast_to(np.clip(w, 0, 1), (n,)); return np.tile([[E[a], E[b], 0, 0]], (n, 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1)

# ------------------------------------------------------------------ todo junto
def malla():
    E = esqueleto(); L = []; dado = np.random.default_rng(9)
    def pon(V, N, T, c, m, hu, g=0, pa=0, n='', te=0, T2=None): L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), m, *(cb.pegado(len(V), E[hu]) if isinstance(hu, str) else hu), parte=pa, grupo=g, tela=te, nombre=n, T2=T2))
    mate = lambda a, tr=0.0: (a, 0, tr, 0)
    # --- el abrigo: la tela que cayó, dos veces más gruesa de puntos donde pliega y en los jirones
    K, X = cae(); T = K['T']; Q, ve = K['Q'], K['ve']; px, py, ho = Q[:, 0], Q[:, 1], ve[:, 2]
    X, bo = orla(X, T); Nf = cb.normales_malla(X, T); hon = cb.hondura(X, Nf, T, 16); hon2 = cb.hondura(X, Nf, T, 4); filo = bo.astype(float); e, _, _ = cb._vecinos(len(X), T)
    for _ in range(4): g = filo.copy(); np.maximum.at(g, e[:, 0], filo[e[:, 1]] * .72); np.maximum.at(g, e[:, 1], filo[e[:, 0]] * .72); filo = g
    n1, n2, n3 = ru(X, 6, 3, 1), ru(X, 19, 2, 4), ru(X, 60, 2, 7); xs = -.300 + .020 * ru(X, 16, 2, 6); mr = px < xs
    def lana(c, claro, os, X, N):
        c = tono(c, len(X)); c = capa(c, claro, .50 * sua(.15, .85, N[:, 1]) + .45 * sua(-.05, .40, n2)); c = capa(c, os, .60 * sua(.02, -.34, n1)); c = capa(c, os, .85 * np.clip(-hon * 1.5, 0, 1)); c = capa(c, claro * 1.10, .60 * np.clip(hon * 1.35, 0, 1)); c = capa(c, os, .80 * np.clip(-hon2 * 1.3 - .10, 0, 1)); c = capa(c, claro * 1.18, .55 * np.clip(hon2 * 1.2 - .10, 0, 1)); ch = ru(X * [1, .10, 1], 26, 3, 12); c = capa(c, os, .70 * sua(.02, .30, ch)); c = capa(c, C['parda'] * .9, .55 * sua(.06, .30, ru(X, 8, 3, 61)))
        c = capa(c, C['musgo'], .70 * sua(.02, .26, ru(X, 11, 3, 15)) * sua(.30, .75, N[:, 1]) * (X[:, 1] > 1.33)); c = capa(c, C['barro'], .85 * sua(.64, .34, X[:, 1] + .10 * n1)); c = capa(c, C['barro2'], .7 * sua(.47, .26, X[:, 1] + .08 * n2)); return np.clip(capa(c, C['hilo'], .60 * sua(.55, 1, filo) * (n3 > -.15)) * (1 + .24 * n3)[:, None], 0, 1)
    cv = lana(C['verde'], C['palida'], C['hondo'], X, Nf); cp = lana(C['parda'], C['parda2'], C['pardah'], X, Nf); cv = capa(cv, cp, .85 * sua(.12, .22, ru(X, 5, 2, 44)) * (py > .60))
    fi = 1 + 1.1 * sua(.10, .55, np.abs(hon)) + .9 * sua(.25, .8, filo) * (py > .5) - .30 * sua(.45, .1, np.abs(hon)) * (ho == 1); dat = dict(q=Q, h=ho[:, None].astype(float)); hue = [((px - a) / b) ** 2 + ((py - c_) / d_) ** 2 < 1 + .5 * n2 for a, b, c_, d_ in ((.455, .030, .150, .028), (.115, .026, .86, .040), (-.18, .022, .95, .034))]; hue[0] &= ho == 0; hue[1] &= ho == 1; hue[2] &= ho == 0; vivo = ~(hue[0] | hue[1] | hue[2])[T].any(1)
    tm = mr[T].sum(1); sl = (px < -.286)[T].any(1) & (px[T] < -.27).all(1)
    for m, n, col, g, pa, nom in (((tm < 2) & vivo, 1170, cv, 0, 0, 'abrigo'), (sl & vivo, 215, cp, 1, 4, 'manga')):
        u, F = suelto(X, T, m); ed = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); uu, nn = np.unique(ed, axis=0, return_counts=True); b2 = np.zeros(u.sum(), bool); b2[uu[nn == 1].ravel()] = True; Y = X[u] + (Nf[u] * .0045 if g else 0); V, N, F, D = pareja_abierta(Y, Nf[u], F, n, b2, fi[u], dict(c=cb.lineal(col[u]), **{k: v[u] for k, v in dat.items()})); H, W = pesos_abrigo(E, V, D['q'][:, 0]); N = uni(N + .16 * np.stack([ru(V, 34, 2, q) for q in (51, 52, 53)], 1)); pon(V, N, F, cb.srgb(D['c']), (.95, 0, .10, 0), (H, W), g, pa, nom, .35 * sua(1.0, .4, V[:, 1]))
        ed = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); uu, nn = np.unique(ed, axis=0, return_counts=True); bb = np.unique(uu[nn == 1]); ma_ = np.abs(D['q'][bb, 0]) > TORSO; s_ = bb[np.where(ma_, V[bb, 1] < palo(V[bb, 0])[:, 1] - .10, V[bb, 1] < .66)]; s_ = dado.permutation(s_)[:16 if g else 44]; o_ = len(s_); Vh, Nh, Th, _ = pajas(V[s_] + v3(0, .012, 0), np.tile([0, -1.0, 0], (o_, 1)) + dado.normal(0, .12, (o_, 3)), dado.uniform(.05, .17, o_), .0125, .9, 40 + g, .25); H, W = H[s_].repeat(5, 0), W[s_].repeat(5, 0); pon(Vh, uni(N[s_].repeat(5, 0) + .2 * Nh), Th, capa(cb.srgb(D['c'])[s_].repeat(5, 0), C['hilo'], np.tile([.0, .0, .3, .3, .7], o_)), (.9, 0, .3, 0), (H, W), g, pa, 'hilacha', .8)      # las hilachas del ruedo y de las mangas
    from scipy.spatial import cKDTree
    ar = [cKDTree(np.where((ho == k)[:, None], Q, 99.0)) for k in (0, 1)]
    def en(x, y, h=0): i = ar[h].query([x, y])[1]; return X[i], Nf[i], i
    def puntada(a, b, h=0, al=.008, g=0, hu=None, r=.0042, col=C['brea'], pa=0): A, NA, i = en(*a, h); B, NB, _ = en(*b, h); n = uni(NA + NB); V, N, T_, U, _ = cordon([A - NA * .004, mez(A, B, .5) + n * al * 1.15, B - NB * .004], r, 3); pon(V, N, T_, tono(col, len(V)) * (.8 + .5 * sua(.2, .5, U) * sua(.8, .5, U))[:, None], mate(.8), pesos_abrigo(E, V, np.full(len(V), (a[0] + b[0]) / 2)), g, pa, 'puntada')
    for h, ys in ((0, (.030, .072, .118, .160, .205)), (1, (.020, .066, .110, .158, .210))):      # la manga derecha es de otro abrigo: está cosida al hombro
        for y in ys: s = dado.uniform(-.012, .012); puntada((-.325, y + s), (-.277, y - s), h, .009, 1, pa=4)
    # los remiendos, con sus puntadas: lana parda y arpillera
    for h_, x0, y0, wx, wy, gi, co_, al, pun in ((0, .150, .705, .060, .072, 9, cp, 1.05, 1), (0, -.170, .290, .056, .062, -12, None, .78, 1), (1, .080, .420, .075, .060, 14, None, .72, 0), (0, .372, .110, .045, .052, 6, cp, 1.2, 0)):
        a = gr(gi); rx_, ry_ = (px - x0) * math.cos(a) + (py - y0) * math.sin(a), -(px - x0) * math.sin(a) + (py - y0) * math.cos(a); m = ((np.abs(rx_) < wx + .008 * n2) & (np.abs(ry_) < wy + .008 * n2) & (ho == h_) & (ve[:, 3] == 0))[T].all(1)
        if m.sum() < 20: continue
        u, F = suelto(X, T, m); ed = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); uu, nn = np.unique(ed, axis=0, return_counts=True); b2 = np.zeros(u.sum(), bool); b2[uu[nn == 1].ravel()] = True; col = cp if co_ is not None else np.clip(capa(capa(tono(C['yute'] * .86, len(X)), C['yuteh'], .8 * np.clip(-hon * 1.4, 0, 1) + .7 * np.clip(-hon2, 0, 1) + .35 * sua(-.05, .3, n1)), C['yute2'], .5 * np.clip(hon * 1.2, 0, 1) + .3 * sua(0, .4, n3)), 0, 1); V, N, F, D = pareja_abierta(X[u] + Nf[u] * .0060, Nf[u], F, 26, b2, None, dict(c=cb.lineal(col[u]), q=Q[u])); pon(V, N, F, cb.srgb(D['c']) * al, mate(.95), pesos_abrigo(E, V, D['q'][:, 0]), 0, 0, 'remiendo')
        if pun:
            for u_, v_, du, dv in ((-1, -.62, .30, 0), (-1, .10, .30, .06), (-1, .74, .30, -.06), (1, -.55, .30, .05), (1, .15, .30, -.05), (1, .78, .30, 0), (-.35, -1, .05, .26), (.45, -1, -.05, .26), (.02, 1, .05, .26)): q = lambda s: (x0 + (u_ + s * du) * wx * math.cos(a) - (v_ + s * dv) * wy * math.sin(a), y0 + (u_ + s * du) * wx * math.sin(a) + (v_ + s * dv) * wy * math.cos(a)); puntada(q(-1), q(1), h_, .009, 0, r=.0036)
    s_ = np.where((np.abs(px) < .56) & (py > .05) & (py < 1.05) & (filo < .3))[0]; s_ = dado.choice(s_, 92, False); n_ = len(s_); g_ = np.where(mr[s_], 1, 0); la_ = .030 + .115 * dado.random(n_) ** 2.2; cl_ = np.where((dado.random(n_) < .68)[:, None], C['hondo'] * .8, C['hilo'] * .82)
    for g in (0, 1):      # hilos sueltos y tajitos: rompen el paño
        k = s_[g_ == g]; o_ = len(k); D_ = np.stack([.35 * dado.normal(0, 1, o_), np.full(o_, -1.0), .2 * dado.normal(0, 1, o_)], 1); D_ = uni(D_ - Nf[k] * (D_ * Nf[k]).sum(1, keepdims=True)); la = uni(np.cross(D_, Nf[k])); L_ = la_[g_ == g]; w_ = dado.uniform(.0035, .0065, o_); O_ = X[k] + Nf[k] * .0065; V = np.stack([O_ - la * w_[:, None], O_ + la * w_[:, None], O_ + D_ * (L_ * .6)[:, None] + la * (w_ * .7)[:, None], O_ + D_ * L_[:, None] + la * (w_ * dado.uniform(-1.5, 1.5, o_))[:, None]], 1).reshape(-1, 3); T_ = (np.array([(0, 1, 2), (0, 2, 3)], np.int32)[None] + np.arange(o_)[:, None, None] * 4).reshape(-1, 3); pon(V, Nf[k].repeat(4, 0), T_, cl_[g_ == g].repeat(4, 0), mate(.95), pesos_abrigo(E, V, px[k].repeat(4)), g, 4 if g else 0, 'hilito')
    # --- el cuello del abrigo y las solapas, vencidos: nacen del filo del escote y caen sobre el hombro
    ix = K['ix']; h = K['h']; I = K['I']; pt = []
    J1 = int(.300 / h); jn = 2
    for j in range(J1, 0, -2): f = [i for i in range(K['n']) if ix[0, j, i] >= 0 and I[i] * h > .012]; pt.append(ix[0, j, f[0]])
    f = [i for i in range(K['n']) if abs(I[i] * h) < CUELLO + h and ix[1, jn, i] >= 0]; pt += [ix[1, jn, i] for i in f[::-1][::2]]
    for j in range(1, J1, 2): f = [i for i in range(K['n']) if ix[0, j, i] >= 0 and I[i] * h < .004]; pt.append(ix[0, j, f[-1]])
    P = cb.curva(X[pt], 30); Np = uni(np.stack([np.interp(np.linspace(0, 1, 30), np.linspace(0, 1, len(pt)), Nf[pt][:, k]) for k in range(3)], 1)); t_ = uni(np.gradient(P, axis=0)); mm = uni(np.cross(Np, t_)); ce = v3(0, 1.40, .10); mm = mm * np.where(((P - ce) * mm).sum(1) < 0, -1, 1)[:, None]; u = np.linspace(0, 1, 30); w = np.interp(u, [0, .10, .27, .36, .5, .64, .73, .90, 1], [.012, .064, .124, .096, .090, .092, .112, .050, .008]) * (1 + .10 * np.sin(u * 47)); alza = np.interp(u, [0, .25, .5, .75, 1], [.006, .016, .034, .016, .006]); fil = [P - Np * .004, P + Np * alza[:, None] + mm * .010 + v3(0, 1, 0) * (alza * .8)[:, None], P + Np * (alza * .95 + .006)[:, None] + mm * (w * .55)[:, None], P + Np * (.007 + .006 * np.sin(u * 31))[:, None] + mm * w[:, None] + v3(0, -1, 0) * (w * .22)[:, None]]
    R = np.array(fil); V = R.reshape(-1, 3); T_ = np.array([q for r_ in range(3) for i in range(29) for q in ((r_ * 30 + i, r_ * 30 + i + 1, r_ * 30 + 31 + i), (r_ * 30 + i, r_ * 30 + 31 + i, r_ * 30 + 30 + i))], np.int32); N = cb.normales_malla(V, T_)
    if (N[30:60] * Np).sum() < 0: T_ = T_[:, ::-1].copy(); N = -N
    fr = np.repeat([0, .4, .7, 1.0], 30); c = capa(tono(C['parda'], 120), C['parda2'], .7 * sua(.2, .5, fr) * (.7 + .8 * ru(V, 18, 2, 3)) + .7 * (fr == 1.0)); c = capa(c, C['pardah'], .85 * (fr == 0) + .5 * sua(0, -.3, ru(V, 14, 2, 8))); pon(V, N, T_, c, mate(.84, .05), pesos_abrigo(E, V, np.zeros(120)), 0, 0, 'cuello')
    for y, tw in ((.250, 0), (.375, .3)):      # los botones que quedan
        A, NA, i = en(.093, y); F = eje(uni(NA + v3(.1, .15, .3)), (0, 1, 0)); an = np.arange(8) * math.pi / 4; V = np.concatenate([[A + NA * .010], *[A + NA * z_ + (np.cos(an)[:, None] * F[0] + np.sin(an)[:, None] * F[1]) * r_ for r_, z_ in ((.0165, .0115), (.0175, .002))]]); T_ = np.array([q for k in range(8) for q in ((0, 1 + k, 1 + (k + 1) % 8), (1 + k, 9 + k, 9 + (k + 1) % 8), (1 + k, 9 + (k + 1) % 8, 1 + (k + 1) % 8))], np.int32); pon(V, np.concatenate([[NA], uni(NA * .8 + (V[1:9] - A) * 30), uni(V[9:] - A)]), T_, capa(tono(C['boton'] * 1.6, 17), C['negro'], np.r_[1, np.zeros(16)]), (.28, 0, 0, 0), pesos_abrigo(E, V, np.full(17, .09)), 0, 0, 'boton')
    # --- la soga de la cintura, con el nudo y los cabos
    m = np.abs(X[:, 1] - CIN) < .022; aa = np.arctan2(X[m, 0] - .008, X[m, 2] + .008); rr = np.hypot(X[m, 0] - .008, X[m, 2] + .008); an = np.linspace(0, 2 * math.pi, 19) + .52; R = np.array([np.max(rr[np.abs((aa - q + math.pi) % (2 * math.pi) - math.pi) < .20], initial=.14) for q in an]); R = np.convolve(np.r_[R[-3:-1], R, R[1:3]], [.2, .6, .2], 'same')[2:-2] + .008; R = R + .003; P = np.stack([.008 + np.sin(an) * R, CIN - .020 * np.sin(an - .3) + .004 * np.sin(an * 3), -.008 + np.cos(an) * R], 1); V, N, T_, U, A = cordon(P, .0160, 3); pon(V, N, T_, soga_col(U, A), mate(.88), 'pelvis', 0, 0, 'soga'); kn = P[0]
    V, N, T_, U, A = cordon([kn + v3(-.022, .016, .002), kn + v3(.000, .004, .020), kn + v3(.022, -.014, .006), kn + v3(.004, -.022, .012), kn + v3(-.018, -.004, .018)], .0150, 4); pon(V, N, T_, soga_col(U, A), mate(.88), 'pelvis', 0, 0, 'soga')
    for dx, lg, k in ((.010, .235, 0), (-.016, .150, 1)): P = [kn + v3(dx * .3, -.008, .012), kn + v3(dx, -.070, .018 + .006 * k), kn + v3(dx * 1.9, -lg * .66, .012), kn + v3(dx * 2.2, -lg, .010)]; V, N, T_, U, A = cordon(P, [.0085, .0080, .0080, .0125], 3, 5, True); pon(V, N, T_, soga_col(U, A), mate(.88), mezcla2(E, len(V), 'cuelga_cabo_1', 'cuelga_cabo_2', sua(CIN - .07, CIN - .17, V[:, 1])), 0, 0, 'soga')
    # --- la paja que se ve por la abertura: el vientre, el pecho hueco y las caderas
    b = barro(relleno, lambda b: (b.huevo((.040, 1.085, .098), (.052, .080, .044), k=.03, n='brote'), b.huevo((.020, 1.045, .110), (.046, .050, .040), k=.03, n='brote'))); V, N, T_ = b.cocer(.009); c0 = np.interp(1.53 - V[:, 1], [0, .3, .53, .9, 1.27], [.0, .012, .024, .012, .034]); m = ((np.abs(V[:, 0] - c0) < np.interp(V[:, 1], [.70, 1.0, 1.1, 1.3, 1.5], [.085, .080, .115, .120, .130])) & (V[:, 1] > .70) & (V[:, 1] < 1.52) & (V[:, 2] > -.075) & (N[:, 2] > -.15) & (N @ v3(0, .2, 1) > -.1))[T_].all(1); u, F = suelto(V, T_, m); V, N = V[u], N[u]; V, N, F, D = cb.pareja(V, N, F, 130, 1 + .8 * sua(1.0, 1.1, V[:, 1]) * sua(1.25, 1.18, V[:, 1])); f1 = ru(V * [1, .35, 1], 60, 2, 3); f2 = ru(V, 24, 2, 8); V = V + N * (.006 * f1)[:, None]; c = capa(tono(C['paja'] * .55, len(V)), C['pajah'] * .8, .90 * sua(.12, -.25, f1) + .5 * sua(0, .4, f2)); c = capa(c, C['paja'], .55 * sua(.15, .5, f1)); c = capa(c, C['pajah'] * .55, .85 * sua(1.22, 1.34, V[:, 1]) + .8 * sua(.96, .86, V[:, 1])); pon(V, uni(N + .35 * np.stack([f1, 0 * f1, f2], 1)), F, c, mate(.85, .15), mezcla2(E, len(V), 'pelvis', 'cruz', sua(1.04, 1.26, V[:, 1])), 0, 0, 'relleno')
    def paja(P, D, la, hu, g=0, s=1, pa=0, an=.0080, cae_=.25): V, N, T_, c = pajas(P, D, la, an, cae_, s); pon(V, N, T_, c, mate(.75, .35), hu if isinstance(hu, str) else hu(V), g, pa, 'paja')
    tr = lambda V: mezcla2(E, len(V), 'pelvis', 'cruz', sua(1.04, 1.26, V[:, 1])); q = np.where((V[:, 1] > 1.005) & (V[:, 1] < 1.20) & (N[:, 2] > .2) & (np.abs(V[:, 0] - .03) < .075))[0]; q = dado.choice(q, 66); paja(V[q] - N[q] * .006, N[q] * .45 + v3(0, -.50, .20) + dado.normal(0, .55, (66, 3)), .125, tr, 0, 2, cae_=.60); q = dado.uniform(-.060, .115, 20); paja(np.stack([q, dado.uniform(.990, 1.03, 20), .140 - .25 * (q - .02) ** 2], 1), np.stack([dado.normal(0, .3, 20), np.full(20, -.75), np.full(20, .50)], 1), .19, 'pelvis', 0, 3, cae_=.9)
    q = dado.uniform(0, 2 * math.pi, 30); paja(np.stack([np.sin(q) * .062, dado.uniform(1.470, 1.520, 30), .004 + np.cos(q) * .062], 1), np.stack([np.sin(q), dado.uniform(-.25, .55, 30), np.cos(q)], 1), .120, 'cruz', 0, 4, cae_=.45)
    for s, l, g in ((1, 'l', 0), (-1, 'r', 1)): n = 20; q = dado.uniform(0, 2 * math.pi, n); O = palo(s * .600); paja(O + np.stack([dado.uniform(-.03, .02, n) * s, np.cos(q) * .030 - .018, np.sin(q) * .034], 1), np.stack([np.full(n, s * .9), np.cos(q) * .55 - .25, np.sin(q) * .6], 1), .105, 'cruz', g, 5 + g, 0 if s > 0 else 4, cae_=.5)
    # --- la madera: el poste abajo y en el escote, el travesaño entre los hombros y las puntas
    for q, r_, la, n, sm, g, fin, pa in (([poste(y) for y in (-.05, .10, .25, .42, .60, .84)], [r_poste(y) for y in (-.05, .2, .42, .84)], 8, 9, 3, 0, False, 0), ([poste(y) for y in (1.14, 1.30, 1.45, 1.63)], [.034, .032, .029], 7, 5, 4, 0, False, 0), ([palo(x) for x in (-.255, -.1, .1, .25)], [.0265, .027, .0265], 6, 5, 5, 0, False, 0), ([palo(x) for x in (.40, .56, .70, .84)], [.0235, .0215, .0185], 7, 6, 6, 0, True, 0), ([palo(x) for x in (-.38, -.54, -.68, -.81)], [.0235, .0215, .0190], 7, 6, 7, 1, True, 4), ([palo(x) for x in (-.21, -.31, -.41, -.495)], [.0275, .0265, .0250], 8, 7, 8, 2, True, 0)):
        V, N, T_, c, U = rama(q, r_, la, n, sm, fin); c = capa(c, C['musgo'], .7 * sua(.05, .3, ru(V, 14, 2, 5)) * sua(.2, .8, N[:, 1] + .5 * (V[:, 1] < .3))); c = capa(c, C['barro2'], .9 * sua(.24, .06, V[:, 1] + .05 * ru(V, 20, 2, 2))); w = sua(.35, .85, V[:, 1]) if sm == 3 else None; pon(V, N, T_, c, mate(.82), mezcla2(E, len(V), 'root', 'pelvis', w) if sm == 3 else mezcla2(E, len(V), 'pelvis', 'cruz', sua(1.05, 1.3, V[:, 1])) if sm == 4 else 'cruz', g, pa, 'madera')
    d = np.random.default_rng(14); O = palo(-.485)
    for i in range(6): a = 2 * math.pi * i / 6 + d.uniform(-.3, .3); q = O + v3(0, math.cos(a), math.sin(a)) * .014; V, N, T_ = cb.cono(q, q + v3(-d.uniform(.035, .095), math.cos(a) * .006 + .004, math.sin(a) * .008), .0085, 3); pon(V, N, T_, C['madera2'] * d.uniform(.9, 1.35), mate(.8), 'cruz', 2, 0, 'madera')      # donde se partió
    for s, o in ((1, -.019), (1, .006), (-1, -.021), (-1, .003), (-1, .026)):      # la soga que ata la cruz, por delante
        O = poste(1.425) * .5 + palo(0.) * .5; e1, e2 = uni(v3(s, 1, 0)), uni(v3(-s, 1, 0)); an = np.linspace(-1.55, 1.55, 6); V, N, T_, U, A = cordon([O + e2 * o * 1.2 + e1 * math.sin(a) * .058 + v3(0, 0, 1) * math.cos(a) * (.066 + .006 * (s > 0)) for a in an], .0110, 3); pon(V, N, T_, soga_col(U, A), mate(.88), 'cruz', 0, 0, 'soga')
    for x, g, hu, pa in ((.600, 0, 'cruz', 0), (-.598, 1, 'cruz', 4), (ATA[0], 0, 'cruz', 0), (ATA[1], 1, 'cruz', 4)):      # las muñecas y las mangas, atadas al palo
        O = palo(x) + v3(0, -.006 if abs(x) < .5 else 0, 0); kr = 1.72 if abs(x) < .5 else 1; an = np.linspace(0, 2 * math.pi, 8); V, N, T_, U, A = cordon([O + v3(.010 * math.sin(a * .5), math.cos(a) * .034 * kr - .006, math.sin(a) * .032 * kr) for a in an], .0090, 3); pon(V, N, T_, soga_col(U, A), mate(.88), hu, g, pa, 'soga')
    # --- los guantes
    V0, N0, T0 = barro(guante).cocer(.0032); V, N, F, D = cb.pareja(V0, N0, T0, 145, 1 + .9 * sua(-.09, -.11, V0[:, 1]), dict(c=cb.lineal(pinta_guante(V0, N0, cb.hondura(V0, N0, T0, 8))))); cg = cb.srgb(D['c'])
    for s, l, g, R in ((1, 'l', 0, ry(gr(28)) @ rz(gr(7)) @ rx(gr(-8))), (-1, 'r', 1, ry(gr(-16)) @ rz(gr(-12)) @ rx(gr(6)))):
        Q_, M, F2 = (V, N, F) if s > 0 else cb.espejar(V, N, F); Q_ = MUN[s] + (Q_ + v3(0, -.034, 0)) @ R.T; w = sua(MUN[s][1] - .055, MUN[s][1] - .125, Q_[:, 1]); pon(Q_, M @ R.T, F2, cg * (1 if s > 0 else .86), (.62, 0, .06, 0), mezcla2(E, len(V), f'cuelga_mano_{l}_1', f'cuelga_mano_{l}_2', w), g, 0 if s > 0 else 4, 'guante')
        n = 11; q = dado.uniform(0, 2 * math.pi, n); O = MUN[s] + v3(0, -.016, 0); paja(O + np.stack([np.sin(q) * .024, dado.uniform(-.012, .006, n), np.cos(q) * .024], 1), np.stack([np.sin(q) * .75, dado.uniform(-.5, .75, n), np.cos(q) * .75], 1), .070, f'cuelga_mano_{l}_1', g, 12 + s, 0 if s > 0 else 4, .0072)
    # --- la hoz y su cordón
    for V, N, T_, c, m in hoz(): V = HOZ + v3(0, -.110, .004) + V @ ry(gr(-14)).T; pon(V, N @ ry(gr(-14)).T, T_, c, m, mezcla2(E, len(V), 'cuelga_hoz_2', 'cuelga_hoz_3', sua(HOZ[1] - .16, HOZ[1] - .24, V[:, 1])), 0, 11, 'hoz')
    V, N, T_, U, A = cordon([HOZ + v3(0, .012, .010), HOZ + v3(.002, -.040, .006), HOZ + v3(0, -.095, .005), HOZ + v3(.002, -.128, .020)], .0066, 3); pon(V, N, T_, soga_col(U, A), mate(.88), mezcla2(E, len(V), 'cuelga_hoz_1', 'cuelga_hoz_2', sua(HOZ[1] - .06, HOZ[1] - .12, V[:, 1])), 0, 11, 'soga'); O = palo(.745); an = np.linspace(0, 2 * math.pi, 7); V, N, T_, U, A = cordon([O + v3(0, math.cos(a) * .024, math.sin(a) * .024) for a in an], .0066, 3); pon(V, N, T_, soga_col(U, A), mate(.88), 'cruz', 0, 0, 'soga')
    # --- la cabeza, dos veces: erguida y vencida
    Vs, Ns, Ts = barro(saco).cocer(.0034); ho_ = cb.hondura(Vs, Ns, Ts, 9); cara = sua(.02, .07, Vs[:, 2]) * sua(.01, .06, Vs[:, 1]) * sua(.225, .20, Vs[:, 1]); dc = np.minimum(np.hypot(Vs[:, 0] - OJO_H[0], Vs[:, 1] - OJO_H[1]), 9); fi = .52 + 1.1 * cara + 1.0 * sua(.035, .018, dc) * cara; Sv, Sn, Sf, D = cb.pareja(Vs, Ns, Ts, 440, fi, dict(c=cb.lineal(pinta_saco(Vs, Ns, ho_)))); Sc = cb.srgb(D['c']); campo = barro(saco).d
    def sobre(x, y): z = float(cb.rayos(campo, [(x, y, -.02)], [(0, 0, 1.0)], .17, 140)[0]) - .02; p = v3(x, y, z); return p, uni(np.array([campo((p + e_ * .004)[None])[0] - campo((p - e_ * .004)[None])[0] for e_ in np.eye(3)]))
    hil = []; bo_ = cb.curva([(x, y, 0) for x, y in BOCA], 60); gd = np.random.default_rng(8)
    def hilo(a, b, al=.0085, r=.0040): (A, NA), (B, NB) = sobre(*a), sobre(*b); n = uni(NA + NB); M1 = mez(A, B, .5); zz = max(0, (sobre(*((np.array(a) + b) / 2))[0] - M1) @ n); V, N, T_, U, _ = cordon([A - NA * .005, mez(A, B, .22) + n * (al * .8 + zz * .5), mez(A, B, .78) + n * (al * .8 + zz * .5), B - NB * .005], r, 3); hil.append((V, N, T_, tono(C['brea'], len(V)) * (.85 + .9 * sua(.1, .4, U) * sua(.9, .6, U))[:, None]))
    for i, u_ in enumerate(np.linspace(.05, .95, 8)): q = bo_[int(u_ * 59)]; t_ = uni(bo_[min(59, int(u_ * 59) + 2)] - bo_[max(0, int(u_ * 59) - 2)]); k = v3(-t_[1], t_[0], 0); la = gd.uniform(.0185, .0255); in_ = gd.uniform(-.38, .38) * la; hilo((q + k * la + t_ * in_)[:2], (q - k * la * .92 - t_ * in_)[:2], .0085, .0050)
    for y in (.232, .206): in_ = gd.uniform(-.005, .005); hilo((-.0135, y + in_), (.0145, y - in_), .0070, .0034)
    for (x, y), (x2, y2) in (((-.074, .134), (-.050, .141)), ((-.076, .148), (-.054, .157)), ((.068, .188), (.055, .208)), ((.036, .194), (.038, .212))): hilo((x, y), (x2, y2), .0070, .0034)
    A, NA = sobre(*OJO_B); NA = uni(NA + v3(.10, -.12, .25)); F_ = eje(NA, (0, 1, 0)); an = np.arange(12) * math.pi / 6; O = A + NA * .0075; fila = lambda r_, z_: O + NA * z_ + (np.cos(an)[:, None] * F_[0] + np.sin(an)[:, None] * F_[1]) * r_; Bv = np.concatenate([[O + NA * .000], fila(.0088, .0005), fila(.0168, .0010), fila(.0208, .0054), fila(.0242, .0022), fila(.0225, -.0055)]); Bt = np.array([(0, 1 + k, 1 + (k + 1) % 12) for k in range(12)] + [q for r_ in range(4) for k in range(12) for q in ((1 + r_ * 12 + k, 13 + r_ * 12 + k, 13 + r_ * 12 + (k + 1) % 12), (1 + r_ * 12 + k, 13 + r_ * 12 + (k + 1) % 12, 1 + r_ * 12 + (k + 1) % 12))], np.int32); Bn = cb.normales_malla(Bv, Bt); Bt, Bn = (Bt, Bn) if (Bn[0] @ NA) > 0 else (Bt[:, ::-1].copy(), -Bn); Bc = capa(tono(C['boton'] * 2.2, len(Bv)), C['boton'] * 4.4, np.r_[0, np.zeros(24), np.ones(12), np.zeros(24)] * .8); Bc[1:13][[1, 2, 4, 5, 7, 8, 10, 11]] = C['negro']
    for a in (gr(45), gr(135)): e_ = F_[0] * math.cos(a) + F_[1] * math.sin(a); V, N, T_, U, _ = cordon([O - e_ * .0120 - NA * .002, O + NA * .0050, O + e_ * .0120 - NA * .002], .0034, 3); hil.append((V, N, T_, tono(C['hilo'], len(V))))
    # el sombrero: el ala en lámina, la copa de fieltro golpeada y rota, el cordón
    th = np.linspace(0, 2 * math.pi, NA_ + 1)[:-1]; s_ = np.array([0, .36, .70, 1.0]); G = np.stack([ala(th, x) for x in s_]); arr, aba = G + v3(0, .003, 0), G - v3(0, .003, 0); Av = np.concatenate([arr.reshape(-1, 3), aba.reshape(-1, 3)]); n_ = NA_; ii = lambda l, r_, k: l * 4 * n_ + r_ * n_ + k % n_; At = []
    for r_ in range(3):
        for k in range(n_): At += [(ii(0, r_, k), ii(0, r_ + 1, k), ii(0, r_ + 1, k + 1)), (ii(0, r_, k), ii(0, r_ + 1, k + 1), ii(0, r_, k + 1)), (ii(1, r_, k), ii(1, r_ + 1, k + 1), ii(1, r_ + 1, k)), (ii(1, r_, k), ii(1, r_, k + 1), ii(1, r_ + 1, k + 1))]
    At += [q for k in range(n_) for q in ((ii(0, 3, k), ii(1, 3, k), ii(1, 3, k + 1)), (ii(0, 3, k), ii(1, 3, k + 1), ii(0, 3, k + 1)))]; At = np.array(At, np.int32); An = cb.normales_malla(Av, At); An = An if An[:4 * n_, 1].mean() > 0 else -An; At = At if (np.cross(Av[At[:, 1]] - Av[At[:, 0]], Av[At[:, 2]] - Av[At[:, 0]]) * An[At[:, 0]]).sum() > 0 else At[:, ::-1].copy(); As = np.tile(np.repeat(s_, n_), 2); Ath = np.tile(np.tile(th, 4), 2); Ac = pinta_fieltro(Av, An, sua(.8, 1, As)); Ac[4 * n_:] *= .72
    Vc, Nc, Tc = barro(copa).cocer(.0042); hc = cb.hondura(Vc, Nc, Tc, 10); cc = pinta_fieltro(Vc, Nc, 0 * hc, hc); hr = np.sqrt((((Vc - v3(-.062, .118, .046)) / [.022, .028, .024]) ** 2).sum(1)); cc = capa(cc, C['negro'], sua(1.05, .85, hr)); cc = capa(cc, C['fieltro2'] * 1.2, .8 * sua(1.35, 1.1, hr) * sua(.95, 1.1, hr)); ok = (Vc[:, 1] > .002)[Tc].all(1); u, Tc = suelto(Vc, Tc, ok); Vc, Nc, cc, hr = Vc[u], Nc[u], cc[u], hr[u]; Cv, Cn, Cf, D = cb.pareja(Vc, Nc, Tc, 165, 1 + .9 * sua(1.8, 1.1, hr), dict(c=cb.lineal(cc))); Cc = cb.srgb(D['c'])
    an = np.linspace(0, 2 * math.pi, 17); Bnd = cordon([(math.sin(a) * .1145, .016 + .005 * math.sin(a * 3), math.cos(a) * .1185 - .001) for a in an], .0092, 3)
    # la gola: lo que sobra del saco debajo del nudo
    n_ = 24; a = np.arange(n_) * 2 * math.pi / n_; pl = np.where(np.arange(n_) % 2, -1.0, 1.0) * np.random.default_rng(2).uniform(.45, 1.1, n_); hb = np.random.default_rng(5).uniform(-1, .7, n_); Gv = np.concatenate([np.stack([np.sin(a) * (r_ + k * pl), y + dy * hb, np.cos(a) * (r_ + k * pl)], 1) for r_, k, y, dy in ((.041, .002, .010, 0), (.050, .006, -.014, .002), (.076, .010, -.038, .006), (.096, .012, -.062, .020))]); Gt = np.array([q for r_ in range(3) for k in range(n_) for q in ((r_ * n_ + k, r_ * n_ + n_ + k, r_ * n_ + n_ + (k + 1) % n_), (r_ * n_ + k, r_ * n_ + n_ + (k + 1) % n_, r_ * n_ + (k + 1) % n_))], np.int32); Gn = cb.normales_malla(Gv, Gt); s_ = 1 if (Gn * Gv * [1, 0, 1]).sum() > 0 else -1; Gt = Gt if s_ > 0 else Gt[:, ::-1].copy(); Gn = Gn * s_; fr = np.repeat([0, .3, .7, 1.0], n_); pp = np.tile(pl, 4); c = capa(tono(C['yute'] * .84, 96), C['yuteh'], .75 * sua(.1, -.9, pp) + .8 * (fr == 0)); c = capa(c, C['yute2'], .45 * sua(.3, 1, pp) * (fr > .1)); c = capa(c, C['mancha'], .7 * sua(-.1, .3, ru(Gv, 16, 2, 2))); Gw = NUDO + Gv * [1, 1, .92]; pon(Gw, Gn, Gt, c, mate(.92, .12), mezcla2(E, 96, 'cuello', 'cruz', sua(NUDO[1] - .03, NUDO[1] - .09, Gw[:, 1])), 0, 0, 'gola')
    an = np.linspace(0, 3.4 * math.pi, 16); V, N, T_, U, A = cordon([NUDO + v3(math.sin(q) * .0470, .012 - .020 * q / (3.4 * math.pi), math.cos(q) * .0470) for q in an], .0108, 3); pon(V, N, T_, soga_col(U, A), mate(.88), 'cuello', 0, 0, 'soga')
    for g, R in ((1, RC), (2, CAI)):
        f = lambda V: al_mundo(V, R); RH = R @ RS if g == 1 else R @ rz(gr(9)) @ rx(gr(-19)) @ RS; so = SOMB if g == 1 else SOMB + v3(-.012, -.002, -.018); fh = lambda V: al_mundo(so + np.asarray(V) @ (R.T @ RH).T, R)
        pon(f(Sv), Sn @ R.T, Sf, Sc, mate(.92, .14), 'cabeza', g, 1, 'saco'); pon(f(Bv), Bn @ R.T, Bt, Bc, (.26, 0, 0, 0), 'cabeza', g, 1, 'ojo_boton')
        for V, N, T_, c in hil: pon(f(V), N @ R.T, T_, c, mate(.7), 'cabeza', g, 1, 'hilo')
        W = np.zeros((8 * NA_, len(E))); co = [np.clip(np.cos(Ath - q), 0, 1) ** 2 for q in (0, math.pi / 2, math.pi, -math.pi / 2)]; mo = sua(.05, 1.0, As) * .95; W[:, E['sombrero']] = 1 - mo
        for q, l in zip(co, 'flbr'): W[:, E[f'tela_ala_{l}_1']] = mo * q / sum(co)
        Aw, Anw = fh(Av), An @ RH.T
        if g == 2:      # con la cabeza vencida el ala mojada se vuelca: lo que apuntaba arriba se dobla
            B0 = np.tile(Aw.reshape(2, 4, NA_, 3)[:, :1], (1, 4, 1, 1)).reshape(-1, 3); q = Aw - B0; ej_ = RH @ v3(0, -1, 0); s_ = As[:, None]; up = np.maximum(q[:, 1:2], 0); q = q - up * v3(0, 1, 0) * .62 * s_ + up * uni(ej_ * v3(1, 0, 1)) * .75 * s_ ** 1.2 - v3(0, 1, 0) * .050 * s_ ** 2 * np.linalg.norm(q * [1, 0, 1], axis=1, keepdims=True) / .14; Aw = B0 + q; Anw = cb.normales_malla(Aw, At); Anw = Anw * np.sign((Anw * (An @ RH.T)).sum())
        pon(Aw, Anw, At, Ac, mate(.66), cb.cuatro(W, np.arange(len(E))) if g == 1 else 'cabeza', g, 1, 'ala'); hs = 'sombrero' if g == 1 else 'cabeza'; pon(fh(Cv), Cn @ RH.T, Cf, Cc, mate(.70), hs, g, 1, 'copa'); V, N, T_, U, A = Bnd; pon(fh(V), N @ RH.T, T_, soga_col(U, A, .78), mate(.86), hs, g, 1, 'soga')
        n = 12; P = v3(-.058, .112, .040) + dado.normal(0, .010, (n, 3)); paja(fh(P), (uni(v3(-.75, .45, .65)) + dado.normal(0, .38, (n, 3))) @ RH.T, .080, hs, g, 20, 1, .0080, .1); P = np.stack([OJO_H[0] + dado.normal(0, .005, 5), OJO_H[1] + dado.normal(-.004, .004, 5), np.full(5, .078)], 1); paja(f(P), (v3(-.15, -.45, 1) + dado.normal(0, .3, (5, 3))) @ R.T, .058, 'cabeza', g, 22, 1, .0068, .5)
    # --- lo del roto: el hombro desgarrado y el brazo en el barro
    for i, (dx, dz, an_, lg) in enumerate(((-.018, .045, .080, .25), (-.030, -.040, .070, .19), (-.006, .010, .055, .31))):
        O = palo(-.285) + v3(dx, -.020 - .02 * i, dz); red = [[O + v3(.02 * math.sin(3 * w + i) + (j / 3 - .5) * an_ * .25, -lg * w * (1 - .22 * ((j * 5 + i) % 3) / 2 * (w == 1)), (j / 3 - .5) * an_ * (1 - .35 * w) + .010 * math.sin(j * 2 + w * 4)) for j in range(4)] for w in (0, .25, .5, .75, 1)]; V, N, T_, uv, la = cb.lamina(red, 3, 5, .004, .6, (-1, 0, .3)); w = uv[:, 1]; c = capa(tono(C['verde'] * .9, len(V)), C['hondo'], .7 * sua(.1, -.3, ru(V, 25, 2, i)) + .5 * sua(.3, 0, w)); c = capa(c, C['hilo'], .45 * sua(.85, 1, w)); H = np.tile([[E['cruz'], E['tela_munon_1'], E['tela_munon_2'], 0]], (len(V), 1)); r0 = sua(.18, .0, w); r2 = sua(.40, .75, w) * (1 - r0); pon(V, N, T_, c, mate(.88, .15), (H, np.stack([r0, 1 - r0 - r2, r2, 0 * w], 1)), 2, 0, 'jiron', .5 * w)
    n = 34; q = dado.uniform(0, 2 * math.pi, n); O = palo(-.275); paja(O + np.stack([dado.uniform(-.015, .02, n), np.cos(q) * .052 - .022, np.sin(q) * .052], 1), np.stack([np.full(n, -.85), np.cos(q) * .7 - .15, np.sin(q) * .7], 1), .135, 'cruz', 2, 30, 0, .0085, .5); Q_, M, F2 = cb.espejar(V0, N0, T0); V, N, F, D = cb.pareja(Q_, M, F2, 130, None, dict(c=cb.lineal(pinta_guante(V0, N0, cb.hondura(V0, N0, T0, 8)))))
    R = ry(gr(130)) @ rx(gr(88)); O = v3(-.36, .028, .30); pon(O + V @ R.T, N @ R.T, F, capa(cb.srgb(D['c']) * .8, C['barro2'], .7 * sua(.05, .01, (O + V @ R.T)[:, 1])), (.45, 0, 0, 0), 'root', 2, 0, 'guante'); n = 16; q = dado.uniform(-1, 1, (n, 2)); ej_ = R @ v3(0, 1, 0); paja(O + ej_ * .030 + np.stack([q[:, 0] * .02, np.full(n, -.006), q[:, 1] * .02], 1), ej_ * v3(1, .2, 1) + np.stack([q[:, 1] * .7, np.full(n, .10), q[:, 0] * .7], 1), .110, 'root', 2, 33, 0, .0085, .15)
    # --- el barro del pie
    d = np.random.default_rng(3); O = poste(0.) * [1, 0, 1]; b = Barro(); b.huevo(O + v3(0, -.030, 0), (.170, .078, .160), k=.03)
    for i in range(11): q = 2 * math.pi * (i + d.uniform(-.3, .3)) / 11; r_ = d.uniform(.050, .165); s_ = d.uniform(.022, .042); b.huevo(O + v3(math.sin(q) * r_, .050 - r_ * .32, math.cos(q) * r_), (s_ * 1.2, s_ * .8, s_), ry(q), k=.012)
    b.huevo(O + v3(.09, .020, .06), (.030, .030, .036), k=.014, op='-'); V, N, T_ = b.cocer(.010); ok = (V[:, 1] > -.022)[T_].all(1); u, T_ = suelto(V, T_, ok); V, N, T_, D = cb.pareja(V[u], N[u], T_, 62); N = cb.normales_malla(V, T_); s_ = 1 if N[:, 1].mean() > 0 else -1; T_ = T_ if s_ > 0 else T_[:, ::-1].copy(); c = capa(tono(C['barro'], len(V)), C['barro2'], sua(-.2, .3, ru(V, 22, 2, 6))); pon(V, N * s_, T_, c, (.38, 0, 0, 0), 'root', 0, 0, 'barro'); n = 9; q = d.uniform(0, 2 * math.pi, n); paja(O + np.stack([np.sin(q) * .11, np.full(n, .045), np.cos(q) * .11], 1), np.stack([np.sin(q + 1), np.full(n, .12), np.cos(q + 1)], 1), .10, 'root', 0, 36, 0, .0080, .1)
    for gs in ((0, 1), (0, 2)):
        q = [p for p in L if int(p.grupo[0]) in gs]
        for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q], .011, .30)): p.ao = ao if gs[1] == 1 or int(p.grupo[0]) == 2 else p.ao
    E.a = [q * ESCALA for q in E.a]; E.fin = [None if q is None else q * ESCALA for q in E.fin]; E.A = E.A * ESCALA      # (está hecho a 2,05 m)
    for p in L: p.V = p.V * ESCALA
    return E, L
VARIANTES = dict(entero=[1], roto=[2])

# ------------------------------------------------------------------ cómo se mueve: el viento lo cabecea, y a veces una ráfaga lo sacude
def rod(eje_, g): a = uni(v3(eje_)); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); g = gr(g); return np.eye(3) + math.sin(g) * K + (1 - math.cos(g)) * K @ K
def _clip(E, n, dur, fps, bucle, f, ev=None):
    m = int(round(dur * fps)) + 1; Q = np.tile(np.eye(3), (m, len(E), 1, 1))
    for i in range(m):
        for h, R in f(i / fps).items(): Q[i, E[h]] = R
    return dict(n=n, dur=dur, fps=fps, bucle=bucle, ev=ev or {}, raiz=np.zeros((m, 3)), q=cb.q_de(Q))
CUELGA = [*[(f'tela_s{k}', 3, 2 * math.pi * (k + .5) / FALDAS) for k in range(FALDAS)], ('tela_manga_l', 2, 1.6), ('tela_manga_r', 2, -1.6), ('cuelga_cabo', 2, .4), ('tela_munon', 2, -1.4)]
def clips(E):
    def quieto(t):
        w = lambda k, f=0: math.sin(2 * math.pi * k * t / 6 + f); o = {}
        o['pelvis'] = rz(gr(-1.1 * w(1) - .5 * w(2, 1))) @ rx(gr(.8 * w(1, 1.2) + .3 * w(3, .4))); o['cruz'] = ry(gr(2.6 * w(1, .8) + 1.0 * w(3, 2.2))) @ rz(gr(1.5 * w(1, 2) + .6 * w(2, .3))); o['cuello'] = rx(gr(1.3 * w(2, .5))) @ rz(gr(.9 * w(1, 2.6)))
        o['cabeza'] = ry(gr(2.6 * w(1, .3) + .8 * w(4, 1))) @ rz(gr(2.6 * w(1, 1.9) + 1.0 * w(3, .7))) @ rx(gr(4.6 * w(1, -.9) + 1.9 * w(2, .6) + .6 * w(5, 1))); o['sombrero'] = rx(gr(.9 * w(2, 1.2) + .5 * w(5, 2)))
        for i, (n, e) in enumerate((('f', (1, 0, 0)), ('l', (0, 0, 1)), ('b', (-1, 0, 0)), ('r', (0, 0, -1)))): o[f'tela_ala_{n}_1'] = rod(e, 2.6 * w(2, i * 1.4) + 1.8 * w(5, i * 2.1))
        for l, s, f in (('l', 1, 0), ('r', -1, 2.3)): o[f'cuelga_mano_{l}_1'] = rx(gr(5.5 * w(2, f) + 2.2 * w(3, f + 1))) @ rz(gr(s * 3.5 * w(1, f + .7))) @ ry(gr(8 * w(1, f + 2))); o[f'cuelga_mano_{l}_2'] = rx(gr(4.5 * w(2, f - .9) + 2.0 * w(3, f))) @ rz(gr(s * 2.5 * w(1, f)))
        o['cuelga_hoz_1'] = rx(gr(3.6 * w(2, 1.1))) @ rz(gr(3.0 * w(1, .2) + 1.4 * w(3, 1))); o['cuelga_hoz_2'] = ry(gr(16 * w(1, 1.4) + 5 * w(2, .2))) @ rz(gr(3.2 * w(2, 2.2))); o['cuelga_hoz_3'] = rx(gr(1.5 * w(3, .4)))
        for n, m, a in CUELGA:
            e = (math.cos(a), 0, -math.sin(a))
            for i in range(m): o[f'{n}_{i + 1}'] = rod(e, (1.6 + .8 * i) * w(1, -a - i * .7) + (.8 + .7 * i) * w(3, -2 * a - i * .9))
        return o
    def sacudon(t):
        def g(d, f=1.9, am=3.4): x = t - .16 - d; q = math.exp(-am * max(x, 0)) * math.cos(2 * math.pi * f * max(x, 0)) if x > 0 else float(sua(-.16, 0, x)); return q * (1 - float(sua(.80, 1.2, t))) * float(sua(0, .10, t))
        o = dict(pelvis=rz(gr(-4.6 * g(0, 1.7))) @ rx(gr(-3.2 * g(.02, 1.9))), cruz=ry(gr(8.5 * g(.03, 2.3))) @ rz(gr(-3.6 * g(.04, 2.1))), cuello=rz(gr(-4 * g(.04, 2.2))) @ rx(gr(-3 * g(.04, 2.2))), cabeza=ry(gr(9 * g(.08, 2.0))) @ rz(gr(-11 * g(.07, 2.1))) @ rx(gr(-10 * g(.06, 2.3))), sombrero=rx(gr(-4 * g(.05, 3.2))) @ rz(gr(-3 * g(.05, 3))))
        for i, (n, e, am) in enumerate((('f', (-1, 0, 0), 16), ('l', (0, 0, 1), 9), ('b', (-1, 0, 0), 5), ('r', (0, 0, -1), 17))): o[f'tela_ala_{n}_1'] = rod(e, am * g(.03 + .01 * i, 3.4, 4))
        for l, s in (('l', 1), ('r', -1)): o[f'cuelga_mano_{l}_1'] = rz(gr(24 * g(.07, 1.9))) @ rx(gr(16 * g(.06, 2.1))); o[f'cuelga_mano_{l}_2'] = rz(gr(16 * g(.12, 1.9))) @ rx(gr(12 * g(.11, 2.1)))
        o['cuelga_hoz_1'] = rz(gr(20 * g(.06, 1.7))) @ rx(gr(13 * g(.06, 1.9))); o['cuelga_hoz_2'] = rz(gr(13 * g(.10, 1.8))) @ ry(gr(30 * g(.10, 1.6))); o['cuelga_hoz_3'] = rz(gr(7 * g(.13, 1.8)))
        for n, m, a in CUELGA:
            for i in range(m): o[f'{n}_{i + 1}'] = rod((.55, 0, -1), -(9 + 5 * i) * g(.05 + .05 * i, 1.8, 3.2))
        return o
    return [_clip(E, 'quieto', 6.0, 12, True, quieto), _clip(E, 'sacudon', 1.2, 30, False, sacudon, dict(rafaga=.10, cruje=.26))]
def ficha(E):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); ca = lambda n, m, r, v=.9, **k: dict(huesos=[f'{n}_{i + 1}' for i in range(m)], rigidez=r, peso=.8, viento=v, freno=.35, **k)
    return dict(id='espantapajaros', talla=1.0, alto=ALTO, peso=1.0, adorno=True, nota='Un poste clavado: el origen es el pie, mira a +Z. No camina ni pelea. El travesaño tiene 14 cm libres en cada punta: ahí se posa un cuervo (posaderos, en metros respecto del origen).', grupos={'1': 'el brazo derecho y la cabeza erguida', '2': 'el hombro desgarrado, el palo partido, la cabeza vencida y el guante en el barro'},
        variantes=[dict(n='entero', grupos=[1], peso=3), dict(n='roto', grupos=[2], peso=1)], eligeVariante='al azar por peso', posaderos=[dict(hueso='cruz', p=[round(float(x) * ESCALA, 3) for x in palo(-.735) + v3(0, .022, 0)], grupo=[1]), dict(hueso='cruz', p=[round(float(x) * ESCALA, 3) for x in palo(.665) + v3(0, .024, 0)])],
        cadenas=[*[ca(f'tela_s{k}', 3, 22) for k in range(FALDAS)], ca('tela_manga_l', 2, 30), ca('tela_manga_r', 2, 30, grupo=[1]), ca('tela_munon', 2, 22, grupo=[2]), ca('cuelga_cabo', 2, 34, .5), ca('cuelga_mano_l', 2, 34, .5), ca('cuelga_mano_r', 2, 34, .5, grupo=[1]), ca('cuelga_hoz', 3, 40, .35), *[ca(f'tela_ala_{n}', 1, 110, .7) for n in 'flbr']], luces=[],
        acciones=dict(quieto=ac('quieto', .4, nota='bucle de 6 s: empezarlo en otro momento en cada uno'), espera=[ac('sacudon', .10, cada=[9, 26], nota='una ráfaga (eventos rafaga y cruje)')]))
def aliviana(L):
    """La liviana: de la paja y las puntadas, una de cada tres; lo demás, por lo que mide."""
    q = {0: [], 1: [], 2: []}
    for p in L:
        if p.nombre == 'hilito': p.T2 = p.T[:0]
        elif p.nombre in ('paja', 'hilacha'): p.T2 = p.T.reshape(-1, 3, 3)[::3].reshape(-1, 3)
        elif p.nombre in ('puntada', 'hilo') and len(p.T) in (12, 18): k = p.T.reshape(-1, 3, 2, 3); n = np.array([p.N[k[:, i].ravel()].mean(0) @ uni(p.N.mean(0)) for i in range(3)]); p.T2 = k[:, n.argmax()].reshape(-1, 3)
        elif p.nombre in ('hilo', 'boton'): p.T2 = p.T[:0]
        else: q[int(p.grupo[0])].append(p)
    for g, n in ((0, 1250), (1, 720), (2, 620)): cb.liviana_de(q[g], n, dict(saco=1.6, ala=1.2, copa=1.1, ojo_boton=2.0, hoz=1.6, madera=.7, barro=.4, relleno=.7, soga=.55, gola=.8))
    return L
def exportar():
    E, L = malla(); aliviana(L); d = ficha(E); P = cb.juntar(L); print('alto', P.V[np.isin(P.grupo, [0, 1])][:, 1].max(), 'piso', P.V[:, 1].min()); cb.escribir_c3d(cb.SALIDA + '/espantapajaros.c3d', 'espantapajaros', ALTO, P, E, clips(E), extra=dict(cadenas=d['cadenas'], variantesDe=d['variantes'], peso=d['peso'])); cb.escribir_ficha('espantapajaros', d)
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; va = sys.argv[2] if len(sys.argv) > 2 else 'entero'; luz = sys.argv[3] if len(sys.argv) > 3 else 'taller'
    if q == 'tela':
        K, X = cae(); X, bo = orla(X, K['T']); N = cb.normales_malla(X, K['T']); b = barro(relleno); V, Nr, T = b.cocer(.008); c = np.tile(hexa('#5d6b58'), (len(X), 1)); P = cb.juntar([cb.Trozo(X, N, K['T'], c, (.85, 0, .1, 0), *cb.pegado(len(X), 0)), cb.Trozo(V, Nr, T, hexa('#8a7348'), (.9, 0, 0, 0), *cb.pegado(len(V), 0))])
        cb.guardar(cb.pegar([cb.foto(P, a, e, 330, (620, 520), (0, .92, 0), 2, 'taller') for a, e in ((0, 6), (45, 12), (180, 8), (-60, 10))], 2), cb.TMP + '/e_tela.png')
    if q == 'exportar': exportar()
    if q == 'ver':
        t = time.time(); E, L = malla(); P = cb.juntar(L); gs = VARIANTES[va]; import collections; cu = collections.Counter()
        for p in L:
            if int(p.grupo[0]) in [0] + gs: cu[p.nombre] += len(p.T)
        print(va, sum(cu.values()), 'triángulos', dict(cu), f'{time.time() - t:.0f} s'); f = lambda a, e, ppm, tam, ce, ss=2: cb.foto(P, a, e, ppm, tam, ce, ss, luz, grupos=gs)
        cb.guardar(cb.pegar([f(0, 4, 330, (640, 780), (0, 1.12, 0)), f(35, 8, 330, (640, 780), (0, 1.12, 0)), f(180, 6, 330, (640, 780), (0, 1.12, 0))], 3), cb.TMP + f'/e_{va}_{luz}.png')
        cb.guardar(cb.pegar([f(a, e, 1150, (560, 560), al_mundo((0, .15, 0)) * ESCALA, 2) for a, e in ((0, 0), (-7, -8), (40, 5))], 3), cb.TMP + f'/e_{va}_{luz}_cara.png')
