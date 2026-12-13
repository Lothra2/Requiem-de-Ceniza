#!/usr/bin/env python3
"""Arma la tira de una escena de t3600_firmas_video.cjs: N cuadros repartidos entre los cuadros DESDE y HASTA, en una fila (o varias).
Uso: t3600_tira.py <escena> [desde] [hasta] [n] [carpeta] [salida]   (sin texto: la lámina es solo lo que se ve)"""
import sys, os
from PIL import Image
esc = sys.argv[1]
desde = int(sys.argv[2]) if len(sys.argv) > 2 else 0
hasta = int(sys.argv[3]) if len(sys.argv) > 3 else 9999
n = int(sys.argv[4]) if len(sys.argv) > 4 else 8
base = sys.argv[5] if len(sys.argv) > 5 else os.environ.get('VID', '/tmp/requiem-pruebas/firmas/vid')
salida = sys.argv[6] if len(sys.argv) > 6 else f'/tmp/requiem-pruebas/firmas/revision/{esc}.png'
d = f'{base}/{esc}'
fs = sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
hasta = min(hasta, len(fs) - 1)
import json
js = f'{base}/{esc}.json'
if os.path.exists(js) and os.environ.get('POR_FRAME') != '1':
    ts = [x['t'] for x in json.load(open(js))['datos']]
    t0, t1 = ts[min(desde, len(ts) - 1)], ts[min(hasta, len(ts) - 1)]
    idx = []
    for i in range(n):
        tt = t0 + (t1 - t0) * i / (n - 1); idx.append(min(range(len(ts)), key=lambda k: abs(ts[k] - tt)))
else:
    idx = [round(desde + (hasta - desde) * i / (n - 1)) for i in range(n)]
ims = [Image.open(f'{d}/{fs[i]}') for i in idx]
w, h = ims[0].size
cols = 4 if n > 4 else n
filas = (n + cols - 1) // cols
lamina = Image.new('RGB', (w * cols, h * filas), (0, 0, 0))
for k, im in enumerate(ims):
    lamina.paste(im, ((k % cols) * w, (k // cols) * h))
os.makedirs(os.path.dirname(salida), exist_ok=True)
lamina.save(salida)
print(salida, idx)
