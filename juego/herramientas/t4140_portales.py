"""Cuánto de cada portal o salida queda detrás de algo (lo llama t4140_portales.mjs)."""
import json, os, sys, numpy as np
from PIL import Image
R = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/..'); A = json.load(open(R + '/public/assets/manifiesto.json')); X = json.load(open(R + '/public_prueba/mov/extra/manifiesto.json')); O = {**A['o'], **X.get('o', {})}
def ruta(n):
    if n in X.get('atlas', {}): return R + '/public_prueba/mov/extra/' + X['atlas'][n][0]
    return R + '/public/assets/' + A['atlas'][n][0]
at = {}
def mascara(k):
    f = O[k]['f'][0]; n = f[0]
    if n not in at: at[n] = np.asarray(Image.open(ruta(n)).convert('RGBA'))[..., 3]
    return at[n][f[2]:f[2] + f[4], f[1]:f[1] + f[3]] > 150, f[5], f[6]
Z = json.load(open(sys.argv[1])); malos = 0; tot = 0; peor = []
yy, xx = np.mgrid[-100:14, -34:35]
def tapa(z, prof0, reg, x00, y00, px, py, fuera, suelo=None):
    H, W = reg.shape; tap = np.zeros_like(reg); quien = []
    for id_, v, cx, cy, prof, capa, tag, hw, hh in z['objs']:
        if suelo and (cx + (hw - 1) / 2 < suelo[0] or cy + (hh - 1) / 2 < suelo[1]): continue # (lo que está entero al norte o al oeste de la pieza no la tapa: los muros van en franjas)
        if prof <= prof0 or f'{id_}|{cx}|{cy}' in fuera: continue
        m, ax, ay = mascara(id_ + '|' + v); x0 = round((cx - cy) * 16 - px) - ax - x00; y0 = round((cx + cy + 1) * 8 - py) - ay - y00; h, w = m.shape
        if x0 >= W or y0 >= H or x0 + w <= 0 or y0 + h <= 0: continue
        a, b = max(0, x0), max(0, y0); c, d = min(W, x0 + w), min(H, y0 + h); t = np.zeros_like(reg); t[b:d, a:c] = m[b - y0:d - y0, a - x0:c - x0]; n = (t & reg).sum()
        if n > 8: tap |= t; quien.append((int(n * 100 / reg.sum()), id_, v, capa, cx, cy))
    quien.sort(reverse=True); return (tap & reg).sum() / reg.sum(), quien[:3]
for z in Z:
    for q in z['pts']:
        wx, wy = q['p']; px, py = (wx - wy) * 16, (wx + wy) * 8; tot += 1; fuera = set(q['mias'])
        if not q['obj']: k, quien = tapa(z, wx + wy, ((xx / 23) ** 2 + ((yy + 46) / 42) ** 2 <= 1), -34, -100, px, py, fuera); lim = 0.12
        else:
            # lo que tiene su propia pieza (una escalera, una boca, una casa): cuánto de su dibujo se ve
            id_, v, cx, cy, hw, hh = q['obj']; fuera.add(f'{id_}|{cx}|{cy}'); m, ax, ay = mascara(id_ + '|' + v); k, quien = tapa(z, cx + cy, m, -ax, -ay, (cx - cy) * 16, (cx + cy + 1) * 8, fuera, (cx - (hw - 1) / 2, cy - (hh - 1) / 2)); lim = 0.6 if 'cat2_puerta' in id_ else 0.45
        if k > lim: malos += 1; peor.append((round(100 * float(k)), z['id'], z['sem'], q['n'], q['obj'][0] if q['obj'] else '', quien))
peor.sort(key=lambda e: -e[0]); print(tot, 'portales y salidas,', malos, 'tapados')
for p in peor[:int(os.environ.get('N', 40))]: print(p)
sys.exit(1 if malos else 0)
