#!/usr/bin/env python3
"""t996_blanco.py para las capturas de t2963 (los poderes del templario): el porcentaje de puntos casi blancos (los tres canales
en 225 o más) en la caja del héroe y en la del blanco, el peor cuadro desde que se pide el poder. Uso:
python3 t2963_blanco.py <etiqueta> <modo> [ids]  (en /tmp/requiem-pruebas/templario/<etiqueta>/<modo>). UMBRAL= cambia el umbral."""
import glob, json, os, sys
from PIL import Image
U = int(os.environ.get('UMBRAL', 225))
def caja(im, c, w=24, arr=74, aba=6):
    x0, y0 = max(0, int(c[0] - w)), max(0, int(c[1] - arr)); x1, y1 = min(im.width, int(c[0] + w)), min(im.height, int(c[1] + aba))
    px = list(im.crop((x0, y0, x1, y1)).getdata()); n = len(px) or 1
    return 100 * sum(1 for p in px if min(p[:3]) >= U) / n
et, modo = sys.argv[1], sys.argv[2]; D = f'/tmp/requiem-pruebas/templario/{et}/{modo}'
ids = sys.argv[3].split(',') if len(sys.argv) > 3 else [os.path.basename(p)[:-9] for p in sorted(glob.glob(D + '/*_pos.json'))]
for id in ids:
    try: P = json.load(open(f'{D}/{id}_pos.json'))
    except Exception: continue
    fs = sorted(glob.glob(f'{D}/{id}_[0-9][0-9][0-9].png'))[3:]
    h = [caja(Image.open(f).convert('RGB'), P['heroe']) for f in fs]
    b = [caja(Image.open(f).convert('RGB'), P['blanco']) for f in fs] if P.get('blanco') else [0]
    print(f'{modo:>6} {et:>8} {id:>20}  héroe peor {max(h):5.1f} %  media {sum(h)/len(h):5.1f} %   blanco peor {max(b):5.1f} %  media {sum(b)/len(b):5.1f} %')
