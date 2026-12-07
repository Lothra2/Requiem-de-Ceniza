#!/usr/bin/env python3
"""Lámina de t3100_tapado_b (con FOTO=1): por clase, los poderes con más piezas montadas antes (na), cuatro cuadros antes
(con __poderesEncima) arriba y cuatro ahora abajo, al doble.
Uso: python3 t3100_lamina.py <escenario> <etiqueta> [n por clase]  ->  /tmp/requiem-pruebas/tapado_b/<PREFIJO>lamina_<escenario>.png
(`IDS=a,b` solo esos poderes; `PREFIJO=v2_` delante del nombre)"""
import sys, os, json, glob
from PIL import Image, ImageDraw
B = '/tmp/requiem-pruebas/tapado_b'
esc, et = sys.argv[1], sys.argv[2]
N = int(sys.argv[3]) if len(sys.argv) > 3 else 2
filas = []
for f in sorted(glob.glob(f'{B}/*_{esc}_{et}.json')):
    d = json.load(open(f)); c = d['clase']
    ids = os.environ.get('IDS')
    if ids: r = [x for x in d['res'] if x['id'] in ids.split(',')]
    else: r = sorted([x for x in d['res'] if x['id'] != '(nada)' and x.get('na', 0) > 0], key=lambda x: -x.get('na', 0))[:N]
    for x in r: filas.append((c, x))
if not filas: print('nada'); sys.exit()
w0, h0 = Image.open(f'{B}/{filas[0][0]}_{esc}/base.png').size
K = 2; W, H = w0 * K * 4, (h0 * K * 2 + 20) * len(filas)
o = Image.new('RGB', (W, H), (14, 12, 16)); dr = ImageDraw.Draw(o)
for n, (c, x) in enumerate(filas):
    y = n * (h0 * K * 2 + 20)
    dr.text((4, y + 4), f"{c} {x['id']}  montadas {x.get('na')} -> {x.get('nn')}  medida {x.get('antes')} -> {x['ahora']}  luz {x.get('la')} -> {x.get('ln')}   arriba antes, abajo ahora", fill=(230, 210, 160))
    for k in range(4):
        for fila, lado in ((0, 'antes'), (1, 'ahora')):
            p = f'{B}/{c}_{esc}/{lado}_{x["id"]}_{k}.png'
            if os.path.exists(p): o.paste(Image.open(p).resize((w0 * K, h0 * K), Image.NEAREST), (k * w0 * K, y + 20 + fila * h0 * K))
sal = f"{B}/{os.environ.get('PREFIJO', '')}lamina_{esc}.png"; o.save(sal); print(sal)
