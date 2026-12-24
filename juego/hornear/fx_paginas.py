"""Las páginas de los efectos horneados, cada una en su archivo (24 dic 2026). Venían en cuatro paquetes de base64 (el artifact de antes no servía binarios): para ver nevar bajaban 4,3 MB de clima y se quedaban
en memoria, y un solo efecto de poderes traía 8,6. Sueltas y en WebP sin pérdida, cada zona baja lo suyo. Los mismos puntos: se comprueba al escribir.
Uso: python3 juego/hornear/fx_paginas.py     (escribe juego/public_prueba/mov/extra/fx/<página>.webp; render/pfx.ts las pide de a una; `__pfxPaquetes` lo de antes)"""
import base64, hashlib, io, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); FX = f'{R}/../public/assets/fx'; SAL = f'{R}/../public_prueba/mov/extra/fx'
def una(a):
    n, b = a; im = Image.open(io.BytesIO(b)); im = im.convert('RGBA') if im.mode != 'RGB' else im; f = f'{SAL}/{n}.webp'; im.save(f, lossless=True, quality=100, method=6)
    q = np.asarray(Image.open(f).convert('RGBA')).astype(int); p = np.asarray(im.convert('RGBA')).astype(int); v = p[..., 3] > 0; mal = int((np.abs(q - p).max(2) * v).max()); return n, len(b), os.path.getsize(f), mal
if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True); E = json.load(open(f'{FX}/efectos_pfx.json'))['efectos']; P = {}; pk = {}
    for e in E:
        for p in e['paginas']: P[p['archivo']] = p['ubic']
    for g in {u[0] for u in P.values()}: pk[g] = base64.b64decode(open(f'{FX}/pfx_{g}.txt').read())
    nom = lambda a: os.path.splitext(a.replace('/', '__'))[0]; L = [(nom(a), pk[u[0]][u[1]:u[1] + u[2]]) for a, u in P.items()]; assert len({n for n, _ in L}) == len(L)
    with ProcessPoolExecutor(2) as ex: O = list(ex.map(una, L))
    print(len(O), 'páginas', round(sum(o[1] for o in O) / 1e6, 1), 'MB de PNG a', round(sum(o[2] for o in O) / 1e6, 1), 'MB; distintas', sum(o[3] > 0 for o in O)); print(sorted(O, key=lambda o: -o[2])[:5])
