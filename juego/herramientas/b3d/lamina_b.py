# Láminas del modo B: el sprite de siempre (arriba) y el nuevo (abajo), con el ancla en el mismo sitio.
#   python3 lamina_b.py acciones <id> <dir> <salida.png> [esc] [acc,acc]   cada acción, todos sus cuadros, en un rumbo
#   python3 lamina_b.py rumbos <id> <acc> <cuadro> <salida.png> [esc]       los 8 rumbos de un cuadro
import sys, json, os
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from viejo import cuadro, man
CUADROS = os.environ.get('CUADROS_B', '/tmp/requiem-pruebas/b/cuadros')
DIRS = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se']
FONDO = (46, 44, 50, 255)

def nuevo(id_, acc, d, i):
    meta = json.load(open(f'{CUADROS}/{id_}/meta.json')); c = meta['acc'][acc][d][i]
    if not c['f']: return None, c
    return Image.open(f"{CUADROS}/{id_}/{c['f']}").convert('RGBA'), c

def celda(im, ax, ay, C, CY, hoja=None):
    o = Image.new('RGBA', (C, C), FONDO)
    if im is not None: o.paste(im, (C // 2 - ax, CY - ay), im)
    if hoja and os.environ.get('HOJA'):
        dr = ImageDraw.Draw(o); dr.line([(C // 2 + hoja[0], CY + hoja[1]), (C // 2 + hoja[2], CY + hoja[3])], fill=(255, 0, 255, 255))
    return o

def viejo(grupo, clave, i, C, CY):
    try:
        v = cuadro(grupo, clave, i)  # ancla en (80,140) de 160
        o = Image.new('RGBA', (C, C), FONDO); o.paste(v, (C // 2 - 80, CY - 140), v); return o
    except Exception: return Image.new('RGBA', (C, C), (70, 20, 20, 255))

modo = sys.argv[1]
if modo == 'acciones':
    id_, d, out = sys.argv[2:5]; esc = int(sys.argv[5]) if len(sys.argv) > 5 else 2
    meta = json.load(open(f'{CUADROS}/{id_}/meta.json')); g = meta['grupo']
    accs = sys.argv[6].split(',') if len(sys.argv) > 6 else list(meta['acc'].keys())
    alto = max(c['ay'] for a in accs for c in meta['acc'][a][d]) + 20
    C = max(110, alto + 30); CY = C - 18
    filas = []
    for a in accs:
        n = len(meta['acc'][a][d])
        fv = [viejo(g, f'{id_}/{a}/{d}', i, C, CY) for i in range(len(man()[g].get(f'{id_}/{a}/{d}', [])))]
        fn = [celda(*nuevo(id_, a, d, i)[0:1], nuevo(id_, a, d, i)[1]['ax'], nuevo(id_, a, d, i)[1]['ay'], C, CY, nuevo(id_, a, d, i)[1].get('hoja')) for i in range(n)]
        filas += [fv, fn]
    W = max(len(f) for f in filas) * C
    o = Image.new('RGBA', (W, C * len(filas)), (30, 28, 34, 255))
    for r, f in enumerate(filas):
        for k, im in enumerate(f): o.paste(im, (k * C, r * C))
    o.resize((o.width * esc, o.height * esc), Image.NEAREST).save(out)
else:
    id_, a, i, out = sys.argv[2:6]; i = int(i); esc = int(sys.argv[6]) if len(sys.argv) > 6 else 2
    meta = json.load(open(f'{CUADROS}/{id_}/meta.json')); g = meta['grupo']
    alto = max(c['ay'] for d in DIRS for c in meta['acc'][a].get(d, [])) + 20
    C = max(110, alto + 30); CY = C - 18
    o = Image.new('RGBA', (C * 8, C * 2), (30, 28, 34, 255))
    for k, d in enumerate(DIRS):
        if d not in meta['acc'][a]: continue
        o.paste(viejo(g, f'{id_}/{a}/{d}', min(i, len(man()[g][f'{id_}/{a}/{d}']) - 1), C, CY), (k * C, 0))
        im, c = nuevo(id_, a, d, i); o.paste(celda(im, c['ax'], c['ay'], C, CY, c.get('hoja')), (k * C, C))
    o.resize((o.width * esc, o.height * esc), Image.NEAREST).save(out)
