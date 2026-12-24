# Tira de cuadros seguidos de un clip de t770 (o de fase3_golpes con FOTOS=1), recortada alrededor del sujeto y ampliada.
# Uso: python3 tira.py <carpeta_cuadros> <json> <desde> <hasta> <salida.png> [quien=h|m] [esc=3] [cols=12] [paso=1]
# Con el json de t770 (`datos` y `caja`) centra en el sujeto; sin ancla usa el centro de la caja.
import sys, json, glob
from PIL import Image, ImageDraw
d, js, a, b, sal = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
q = sys.argv[6] if len(sys.argv) > 6 else 'h'; esc = int(sys.argv[7]) if len(sys.argv) > 7 else 3
cols = int(sys.argv[8]) if len(sys.argv) > 8 else 12; paso = int(sys.argv[9]) if len(sys.argv) > 9 else 1
J = json.load(open(js)); dat = J['datos']; caja = J['caja']
fs = sorted(glob.glob(d + '/*.jpg'))
import os
W, H = int(os.environ.get("W", 90)), int(os.environ.get("H", 120))
idx = list(range(a, min(b, len(fs) - 1) + 1, paso)); filas = (len(idx) + cols - 1) // cols
L = Image.new('RGB', (cols * W * esc, filas * H * esc), (20, 20, 24)); dr = ImageDraw.Draw(L)
for n, k in enumerate(idx):
    e = dat[k][q]
    cx, cy = (e['p'][0] - caja['x'], e['p'][1] - caja['y']) if e else (caja['width'] / 2, caja['height'] / 2)
    im = Image.open(fs[k]).convert('RGB').crop((int(cx - W / 2), int(cy - H * 0.8), int(cx + W / 2), int(cy + H * 0.2))).resize((W * esc, H * esc), Image.NEAREST)
    x, y = (n % cols) * W * esc, (n // cols) * H * esc; L.paste(im, (x, y))
    v = e and e.get('v'); dr.text((x + 3, y + 3), f"{k} {v[0][:4] if v else ''}{v[1] if v else ''}", fill=(255, 230, 120))
L.save(sal); print(sal, L.size)
