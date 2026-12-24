#!/usr/bin/env python3
"""Dónde queda la llama de la palmatoria de Vesperio en cada uno de sus cuadros (la llama horneada es violeta y encendida: el racimo más grande de ese color). Escribe
juego/src/datos/vela_vesperio.json, que usa render/vela_vesperio.ts para ponerle la llama viva y su luz. Correrlo después de volver a empacar `vesperio`."""
import json, os
from collections import deque
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(AQUI, '../../public_prueba/mov/b/')
man = json.load(open(R + 'manifiesto.json')); at = {}; out = {}; tapadas = n = 0
for k, fr in man['m'].items():
    if not k.startswith('vesperio/'): continue
    acc, d = k.split('/')[1:3]; L = []
    for f in fr:
        n += 1
        if f[0] not in at: at[f[0]] = np.array(Image.open(R + man['atlas'][f[0]][0]).convert('RGBA')).astype(int)
        a = at[f[0]][f[2]:f[2] + f[4], f[1]:f[1] + f[3]]; r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
        M = (al > 128) & (b > 185) & (r > 130) & (b > g + 38) & (b > r + 12); H, W = M.shape; vis = np.zeros_like(M); mejor = []
        for y0, x0 in zip(*np.nonzero(M)):
            if vis[y0, x0]: continue
            q = deque([(int(y0), int(x0))]); vis[y0, x0] = 1; c = []
            while q:
                y, x = q.popleft(); c.append((y, x))
                for yy in range(max(0, y - 1), min(H, y + 2)):
                    for xx in range(max(0, x - 1), min(W, x + 2)):
                        if M[yy, xx] and not vis[yy, xx]: vis[yy, xx] = 1; q.append((yy, xx))
            if len(c) > len(mejor): mejor = c
        if len(mejor) < 9: L += [99, 99]; tapadas += 1; continue
        yb = max(y for y, _ in mejor); xs = [x for y, x in mejor if y >= yb - 1]; L += [round(sum(xs) / len(xs)) - f[5], yb - f[6]]
    out[acc + '/' + d] = L
json.dump(out, open(os.path.join(AQUI, '../../src/datos/vela_vesperio.json'), 'w'), separators=(',', ':')); print(n, 'cuadros, con la llama tapada', tapadas, len(out), 'tiras')
