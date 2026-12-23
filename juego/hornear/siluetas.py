"""La silueta de cada pieza alta en cuadros de 12 puntos (23 dic 2026): con esto la generación del mundo sabe qué tapa a qué (zona.ts, `salidasALaVista`): una tienda
delante de la salida, la catedral delante de la cripta. Un bit por cuadro (medio lleno o más), en base 64 por filas. Uso: python3 juego/hornear/siluetas.py
(escribe juego/src/mundo/siluetas.json; correrlo después de hornear piezas nuevas que puedan tapar algo)."""
import json, os, numpy as np
from collections import defaultdict
from multiprocessing import Pool
from PIL import Image
R = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/..'); M = json.load(open(R + '/public/assets/manifiesto.json')); X = json.load(open(R + '/public_prueba/mov/extra/manifiesto.json')); P = 12
B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
def ruta(a): return R + '/public_prueba/mov/extra/' + X['atlas'][a][0] if a in X.get('atlas', {}) else R + '/public/assets/' + M['atlas'][a][0]
def uno(arg):
    at, L = arg; im = np.asarray(Image.open(ruta(at)).convert('RGBA'))[..., 3] > 150; out = {}
    for k, f in L:
        _, x, y, w, h, ax, ay = f[:7]; m = im[y:y + h, x:x + w]; dx, dy = -ax % P, -ay % P # (los cuadros van alineados al ancla)
        q = np.zeros((h + dy + P, w + dx + P), bool); q[dy:dy + h, dx:dx + w] = m; H, W = q.shape[0] // P, q.shape[1] // P; c = q[:H * P, :W * P].reshape(H, P, W, P).mean((1, 3)) >= 0.5
        ys, xs = np.nonzero(c)
        if not len(ys): continue
        y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); c = c[y0:y1 + 1, x0:x1 + 1]; bits = c.ravel(); bits = np.concatenate([bits, np.zeros(-len(bits) % 6, bool)]).reshape(-1, 6); v = bits @ (1 << np.arange(5, -1, -1))
        out[k] = [int(x0 - (ax + dx) // P), int(y0 - (ay + dy) // P), int(c.shape[1]), ''.join(B[i] for i in v)]
    return out
if __name__ == '__main__':
    G = defaultdict(list); BAJAS = set()
    for O, extra in ((M['o'], 0), (X.get('o', {}), 1)):
        for k, v in O.items():
            f = v['f'][0]
            hu = v.get('hu') or [1, 1]; bajo = f[6] < 44 or f[3] < 26
            if v.get('plano') or (bajo and hu[0] * hu[1] < 4): continue # (lo plano y lo bajo no tapa a nadie; lo bajo de 4 celdas o más va aparte, para orden_muros.ts)
            if bajo: BAJAS.add(k)
            G[f[0]].append((k, f))
    r = {}
    with Pool(4) as pool:
        for o in pool.imap_unordered(uno, G.items()): r.update(o)
    for n, ks in (('siluetas', [k for k in sorted(r) if k not in BAJAS]), ('siluetas_bajas', [k for k in sorted(r) if k in BAJAS])):
        f = R + '/src/mundo/' + n + '.json'; json.dump({k: r[k] for k in ks}, open(f, 'w'), separators=(',', ':')); print(n, len(ks), 'piezas', os.path.getsize(f) // 1024, 'KB')
