# Una lámina con muchos cuerpos: por cada id, el de siempre y el nuevo lado a lado en una acción, rumbo y cuadro.
#   python3 lamina_todos.py <salida.png> <acc> <dir> <cuadro> [ids,...] [esc]
import sys, json, os
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from viejo import cuadro, man
CUADROS = os.environ.get('CUADROS_B', '/tmp/requiem-pruebas/b/cuadros')
out, acc, d, i = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
ids = sys.argv[5].split(',') if len(sys.argv) > 5 and sys.argv[5] else sorted(os.listdir(CUADROS))
esc = int(sys.argv[6]) if len(sys.argv) > 6 else 2
celdas = []
for id_ in ids:
    mf = f'{CUADROS}/{id_}/meta.json'
    if not os.path.exists(mf): continue
    meta = json.load(open(mf)); g = meta['grupo']
    if acc not in meta['acc'] or d not in meta['acc'][acc]: continue
    frs = meta['acc'][acc][d]; c = frs[min(i, len(frs) - 1)]
    alto = max(140, c['ay'] + 30)
    C = alto + 10
    o = Image.new('RGBA', (C * 2, C + 12), (46, 44, 50, 255))
    try:
        v = cuadro(g, f'{id_}/{acc}/{d}', min(i, len(man()[g][f'{id_}/{acc}/{d}']) - 1)); o.paste(v, (C // 2 - 80, C - 12 - 140), v)
    except Exception: pass
    if c['f']:
        n = Image.open(f"{CUADROS}/{id_}/{c['f']}").convert('RGBA'); o.paste(n, (C + C // 2 - c['ax'], C - 12 - c['ay']), n)
    ImageDraw.Draw(o).text((3, C), id_, fill=(220, 210, 190, 255))
    celdas.append(o)
cols = 6
W = max(c.width for c in celdas); H = max(c.height for c in celdas)
L = Image.new('RGBA', (W * cols, H * ((len(celdas) + cols - 1) // cols)), (30, 28, 34, 255))
for k, c in enumerate(celdas): L.paste(c, ((k % cols) * W, (k // cols) * H))
L.resize((L.width * esc, L.height * esc), Image.NEAREST).save(out)
print(L.size, len(celdas))
