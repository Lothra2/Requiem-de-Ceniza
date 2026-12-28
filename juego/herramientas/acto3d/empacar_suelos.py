#!/usr/bin/env python3
# empacar_suelos.py <carpeta con _c y _n> <salida>: junta las dos láminas de cada capa en una sola imagen sin transparencia (Safari no toca lo que no es transparente) y con los pasos que de verdad se ven.
#   [color] | [alto, normal x, normal z] | [aspereza, oclusión, 0]      1536 x 512, webp sin pérdida
import sys, os, numpy as np
from PIL import Image
de, a = sys.argv[1:3]; solo = sys.argv[3].split(',') if len(sys.argv) > 3 else None; os.makedirs(a, exist_ok=True); tot = 0
def pasos(x, n):  # n niveles, el 0 y el 255 quedan enteros
    return np.round(np.round(x / 255 * (n - 1)) / (n - 1) * 255)
for f in sorted(os.listdir(de)):
    if not f.endswith('_c.webp'): continue
    k = f[:-7]
    if solo and k not in solo: continue
    C = np.asarray(Image.open(f'{de}/{k}_c.webp').convert('RGBA')).astype(float); N = np.asarray(Image.open(f'{de}/{k}_n.webp').convert('RGBA')).astype(float)
    n = C.shape[0]; o = np.zeros((n, n * 3, 3)); o[:, :n] = pasos(C[..., :3], 64); o[:, n:2 * n, 0] = pasos(C[..., 3], 40); o[:, n:2 * n, 1] = pasos(N[..., 0], 40); o[:, n:2 * n, 2] = pasos(N[..., 1], 40); o[:, 2 * n:, 0] = pasos(N[..., 2], 12); o[:, 2 * n:, 1] = pasos(N[..., 3], 18)
    s = f'{a}/{k}.webp'; Image.fromarray(o.astype(np.uint8), 'RGB').save(s, lossless=True, quality=100, method=6); t = os.path.getsize(s); tot += t; print(k, t // 1024, 'KB', flush=True)
print('total', tot // 1024, 'KB')
