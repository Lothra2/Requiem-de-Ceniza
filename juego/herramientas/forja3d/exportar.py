"""De las piezas al archivo que baja el juego (mov/forja/<id>.fj, comprimido). Lo lee motor/forja/modelo.ts.

[u32 largo del encabezado][encabezado JSON][relleno a 4][vértices, 32 bytes][índices u32][índices de la malla liviana, u32]
Vértice: i16 x3 posición + i16 material | i16 x2 normal en octaedro | u16 x4 huesos | u8 x4 pesos | u8 x4 calor, oclusión, curva, azar | u16 x2 u, v
"""
import numpy as np, json, gzip, struct, os
def octa(N):
    n = N / (np.abs(N).sum(1, keepdims=True) + 1e-12); s = np.where(n[:, :2] >= 0, 1.0, -1.0); return np.where(n[:, 2:3] >= 0, n[:, :2], (1 - np.abs(n[:, [1, 0]])) * s)
def pesos_tramos(V, tramos, k=0.03, n=4, frena=None):
    """Pesos por cercanía a los huesos: tramos = [(indice, a, b, radio)]. Se funden en `k` metros alrededor de cada coyuntura."""
    D = np.zeros((len(V), len(tramos)))
    for j, (i, a, b, r) in enumerate(tramos):
        a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = d @ d; t = np.clip(((V - a) @ d) / max(L, 1e-12), 0, 1); D[:, j] = np.linalg.norm(V - a - t[:, None] * d, axis=1) - r
    m = D.min(1, keepdims=True); W = np.exp(-((D - m) / k) ** 2 * 1.0) * 1.0; o = np.argsort(-W, 1)[:, :n]; w = np.take_along_axis(W, o, 1); w = np.where(w < 0.02, 0, w); w /= w.sum(1, keepdims=True); ids = np.array([t[0] for t in tramos])[o]
    if ids.shape[1] < 4: z = 4 - ids.shape[1]; ids = np.pad(ids, ((0, 0), (0, z))); w = np.pad(w, ((0, 0), (0, z)))
    return ids, w
def rejilla(V, uv, nu, nv, cerrada, base, suave=0.6):
    """Los nodos de una tela: nu columnas por nv filas. Da la posición de cada nodo (la tela alisada alrededor) y los 4 pesos de cada punto."""
    P = np.zeros((nu, nv, 3)); du = 1 / nu if cerrada else 1 / (nu - 1); dv = 1 / (nv - 1)
    for i in range(nu):
        for j in range(nv):
            a = np.abs(uv[:, 0] - i * du); a = np.minimum(a, 1 - a) if cerrada else a; w = np.exp(-((a / (du * suave)) ** 2 + ((uv[:, 1] - j * dv) / (dv * suave * 0.6)) ** 2)); P[i, j] = (V * w[:, None]).sum(0) / w.sum()
    return P.reshape(-1, 3), *pesos_rejilla(uv, nu, nv, cerrada, base)
def pesos_rejilla(uv, nu, nv, cerrada, base):
    x = uv[:, 0] * nu if cerrada else uv[:, 0] * (nu - 1); y = uv[:, 1] * (nv - 1); i = np.floor(x).astype(int); j = np.minimum(np.floor(y).astype(int), nv - 2); fx, fy = x - i, y - j
    if cerrada: i0, i1 = i % nu, (i + 1) % nu
    else: i = np.minimum(i, nu - 2); fx = x - i; i0, i1 = i, i + 1
    ids = np.stack([i0 * nv + j, i1 * nv + j, i0 * nv + j + 1, i1 * nv + j + 1], 1) + base; return ids, np.stack([(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy], 1)
def liviana(p, k):
    """La misma pieza con `k` de sus triángulos, usando sus mismos puntos (cada punto simplificado se queda en el más cercano): no suma vértices al archivo."""
    import fast_simplification as fs; from scipy.spatial import cKDTree
    g = getattr(p, 'sueltos', 0)                                                    # hojas y juncos: cada uno son `g` triángulos; la liviana saca hojas enteras
    if g: q = p.T.reshape(-1, g, 3); return q[np.random.default_rng(1).permutation(len(q))[:max(1, int(len(q) * max(k, 0.5)))]].reshape(-1, 3).astype(np.int32)
    if len(p.T) < 400 or k >= 1: return p.T
    v, t = fs.simplify(p.V.astype(np.float32), p.T.astype(np.int32), 1 - k, agg=4); i = cKDTree(p.V).query(v)[1][t]; i = i[(i[:, 0] != i[:, 1]) & (i[:, 1] != i[:, 2]) & (i[:, 0] != i[:, 2])]; return i.astype(np.int32)
def escribir(ruta, piezas, huesos, extra=None, poca=0.30):
    """piezas con .huesos (n x 4) y .pesos (n x 4); huesos: [{n, p, a, ...}]."""
    V = np.concatenate([p.V for p in piezas]); N = np.concatenate([p.N for p in piezas]); a, b = V.min(0), V.max(0); c = (a + b) / 2; e = float((b - a).max() / 2 * 1.0005); q = np.round((V - c) / e * 32767).astype(np.int16)
    uv = np.concatenate([p.uv for p in piezas]); ua, ub = uv.min(0), uv.max(0); ue = np.maximum(ub - ua, 1e-6); n = len(V); B = np.zeros(n, dtype=[('p', '<i2', 3), ('m', '<i2'), ('n', '<i2', 2), ('b', '<u2', 4), ('w', 'u1', 4), ('x', 'u1', 4), ('u', '<u2', 2)])
    W = np.concatenate([p.pesos for p in piezas]); W = np.round(W / W.sum(1, keepdims=True) * 255).astype(int); W[np.arange(n), W.argmax(1)] += 255 - W.sum(1); H = np.concatenate([p.huesos for p in piezas]); assert H.max() < 384, H.max()
    B['p'] = q; B['m'] = np.concatenate([p.mat for p in piezas]); B['n'] = np.round(octa(N) * 32767); B['b'] = H; B['w'] = W; u8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype(np.uint8)
    B['x'] = np.stack([u8(np.concatenate([getattr(p, k) for p in piezas])) for k in ('calor', 'ao', 'curva', 'var')], 1); B['u'] = np.round((uv - ua) / ue * 65535)
    T, partes, o, i0 = [], [], 0, 0
    for p in piezas: T.append(p.T + o); partes.append(dict(n=p.nombre, i=i0, c=int(p.T.size), v=o, k=len(p.V))); o += len(p.V); i0 += p.T.size
    I = np.concatenate(T).astype('<u4'); I2 = np.concatenate([liviana(p, getattr(p, 'poca', poca)) + q['v'] for p, q in zip(piezas, partes)]).astype('<u4').ravel(); cab = dict(v=3, nv=n, ni=int(I.size), ni2=int(I2.size), c=[round(float(x), 5) for x in c], e=round(e, 6), ua=[float(x) for x in ua], ue=[float(x) for x in ue], zz=[round(float(a[2]), 3), round(float(b[2]), 3)], partes=partes, huesos=huesos, **(extra or {})); J = json.dumps(cab, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
    os.makedirs(os.path.dirname(ruta), exist_ok=True); D = struct.pack('<I', len(J)) + J + B.tobytes() + I.tobytes() + I2.tobytes(); Z = gzip.compress(D, 9, mtime=0); open(ruta, 'wb').write(Z); print(f'{ruta}: {n} puntos, {I.size // 3} triángulos ({I2.size // 3} la liviana), {len(huesos)} huesos, {len(Z) / 1e6:.2f} MB')
