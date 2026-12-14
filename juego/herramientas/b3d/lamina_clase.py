# Lámina de laboratorio de un héroe del B: arriba los 8 rumbos en quieto, debajo cada acción en un rumbo, con la hoja de referencia al lado.
#   python3 lamina_clase.py <cuadros_dir> <id> <salida.png> [esc] [dir] [hoja.jpg]      (CUADROS_B no hace falta: va el directorio)
import sys, json, os
from PIL import Image
D, id_, out = sys.argv[1:4]; esc = int(sys.argv[4]) if len(sys.argv) > 4 else 3; dirA = sys.argv[5] if len(sys.argv) > 5 else 's'
hoja = sys.argv[6] if len(sys.argv) > 6 else None
meta = json.load(open(f'{D}/{id_}/meta.json'))
DIRS = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se']; FONDO = (52, 50, 56, 255)
alto = max(c['ay'] for a in ('quieto', 'atacar', 'correr') for c in meta['acc'][a]['s']) + 14
C = max(110, alto + 40); CY = C - 14
def celda(acc, d, i):
    c = meta['acc'][acc][d][i]; o = Image.new('RGBA', (C, C), FONDO)
    if c['f']:
        im = Image.open(f"{D}/{id_}/{c['f']}").convert('RGBA'); o.paste(im, (C // 2 - c['ax'], CY - c['ay']), im)
    return o
filas = [[celda('quieto', d, 0) for d in DIRS]]
for acc, n in (('caminar', 8), ('correr', 8), ('atacar', 8), ('lanzar', 8), ('herido', 6), ('morir', 8)):
    L = len(meta['acc'][acc][dirA]); idx = [round(k * (L - 1) / max(1, n - 1)) for k in range(min(n, L))]
    filas.append([celda(acc, dirA, i) for i in idx])
W = 8 * C; o = Image.new('RGBA', (W, C * len(filas)), FONDO)
for r, f in enumerate(filas):
    for k, im in enumerate(f): o.paste(im, (k * C, r * C))
o = o.resize((o.width * esc, o.height * esc), Image.NEAREST)
if hoja:
    h = Image.open(hoja).convert('RGBA'); k = o.height / h.height; h = h.resize((int(h.width * k), o.height), Image.LANCZOS)
    t = Image.new('RGBA', (o.width + h.width, o.height), FONDO); t.paste(o, (0, 0)); t.paste(h, (o.width, 0)); o = t
o.save(out); print(out, o.size)
