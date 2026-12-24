"""El alto de cada celda de lo que tapa la luz (23 dic 2026, render/luz_forma.ts): de cada pieza que bloquea se lee su relieve horneado (_h, el alto de cada punto) y se
guarda, celda por celda de su planta, hasta donde sube (en pasos de 6 puntos, un digito en base 36). Con esto la luz sabe donde termina cada muro, tambien los rotos.
Uso: python3 juego/hornear/altos_celda.py   (escribe juego/src/mundo/altos_celda.json; correrlo despues de hornear piezas nuevas que tapen)"""
import json, os, numpy as np
from collections import defaultdict
from multiprocessing import Pool
from PIL import Image
R = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/..'); M = json.load(open(R + '/public/assets/manifiesto.json')); X = json.load(open(R + '/public_prueba/mov/extra/manifiesto.json'))
def ruta(a):
    if a + '_h' in X.get('rel', {}): return R + '/public_prueba/mov/extra/' + X['rel'][a + '_h'][0]
    q = M['rel'].get(a + '_h'); return R + '/public/assets/' + q[0] if q else None
def dibujo(a):
    for m, b in ((X, '/public_prueba/mov/extra/'), (M, '/public/assets/')):
        if a in m.get('atlas', {}): q = m['atlas'][a]; return R + b + (q[0] if isinstance(q, list) else q)
def uno(arg):
    at, L = arg; p = ruta(at); out = {}
    if not p or not os.path.exists(p): return out
    im = np.asarray(Image.open(p).convert('RGBA')); dib = np.asarray(Image.open(dibujo(at)).convert('RGBA'))[..., 3]
    for k, f, hu in L:
        _, x, y, w, h, ax, ay = f[:7]; a = im[y:y + h, x:x + w]; q = a[..., 3] > 128
        if not q.any(): continue
        jj, ii = np.nonzero(q); z = a[jj, ii, 0].astype(float) * 1.2247; # (el relieve va en unidades: en pantalla cada una sube 1,22 puntos)
        sx = (ii + .5 - ax) / 16; sy = (jj + .5 - ay + z) / 8; cx = np.floor((sx + sy) / 2 + hu[0] / 2).astype(int); cy = np.floor((sy - sx) / 2 + hu[1] / 2).astype(int); d = np.full((hu[1], hu[0]), -1.0)
        for v in range(hu[1]):
            for u in range(hu[0]):
                s = z[(cx == u) & (cy == v)]
                if len(s) > 6: d[v, u] = np.percentile(s, 96)
        for v in range(hu[1] - 1, -1, -1): # (lo que no se ve porque algo de adelante lo tapa sube como lo de adelante)
            for u in range(hu[0] - 1, -1, -1):
                if d[v, u] < 0: d[v, u] = max([d[b, a] for b, a in ((v, u + 1), (v + 1, u), (v + 1, u + 1)) if b < hu[1] and a < hu[0]] or [0])
        # (24 dic 2026) nada puede asomar del dibujo: lo que no se veia (la mitad de atras de un techo) tomaba el alto de la cumbrera y la luz creia que ahi habia una caja: al lado de cada casa quedaba
        # un panel oscuro de cantos rectos, montado sobre el piso. Cada celda baja hasta que sus cuatro puntas de arriba caen adentro de la silueta.
        m = dib[y:y + h, x:x + w] > 215; hay = m.any(0); arr = np.where(hay, m.argmax(0), h + 999).astype(float); arr = np.minimum.reduce([np.pad(arr, 3, mode='edge')[i:i + w] for i in range(1, 6)]) # (2 puntos de holgura)
        for v in range(hu[1]):
            for u in range(hu[0]):
                if d[v, u] <= 0: continue
                a0, b0 = u - hu[0] / 2, v - hu[1] / 2; z = d[v, u]
                for du, dv in ((.06, .06), (.94, .06), (.06, .94), (.94, .94), (.5, .5)):
                    X_ = int((a0 + du - b0 - dv) * 16 + ax); Y_ = (a0 + du + b0 + dv) * 8 + ay; z = min(z, Y_ - arr[X_] if 0 <= X_ < w else 0)
                d[v, u] = max(0, z)
        if d.max() >= 24: out[k] = ''.join('0123456789abcdefghijklmnopqrstuvwxyz'[int(min(35, round(max(0, t - 1.5) / 6)))] for t in d.ravel())
    return out
if __name__ == '__main__':
    P = defaultdict(list)
    for O in (M['o'], X.get('o', {})):
        for k, v in O.items():
            if (v.get('b') or k.split('|')[0] in ('muro_esquina', 'muro_pilar')) and v['hu'][0] * v['hu'][1] <= 400: # (la esquina a inglete y el pilar no bloquean, pero son muro)
                P[v['f'][0][0]].append((k, v['f'][0], v['hu']))
    r = {}
    with Pool(4) as pool:
        for o in pool.imap_unordered(uno, P.items()): r.update(o)
    f = R + '/src/mundo/altos_celda.json'; json.dump({k: r[k] for k in sorted(r)}, open(f, 'w'), separators=(',', ':')); print(len(r), 'piezas', os.path.getsize(f) // 1024, 'KB')
