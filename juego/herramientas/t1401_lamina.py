# Láminas de la intro o la llegada (t1401_intro.cjs con LAMINA=1): tres cuadros por toma, una fila por toma.
# Uso: python3 juego/herramientas/t1401_lamina.py <etiqueta>/<vista> [ancho de cada cuadro] (POR=4 tomas por lámina)
import json, sys, os
from PIL import Image, ImageDraw
et = sys.argv[1]; w = int(sys.argv[2]) if len(sys.argv) > 2 else 560; P = int(os.environ.get('POR', 4))
D = f'/tmp/requiem-pruebas/intro2/{et}'
fotos = json.load(open(D + '/fotos.json'))
filas = {}
for f in fotos:
    toma = os.path.basename(f).rsplit('_', 1)[0]; filas.setdefault(toma, []).append(f)
items = list(filas.items())
for pag in range(0, len(items), P):
    trozo = items[pag:pag + P]
    ims = [[Image.open(f).convert('RGB') for f in fs] for _, fs in trozo]
    h = int(ims[0][0].height * w / ims[0][0].width)
    L = Image.new('RGB', (w * 3 + 40, (h + 22) * len(ims) + 10), (16, 14, 14)); d = ImageDraw.Draw(L)
    for i, ((nombre, _), fila) in enumerate(zip(trozo, ims)):
        d.text((10, i * (h + 22) + 4), nombre, fill=(220, 200, 160))
        for k, im in enumerate(fila): L.paste(im.resize((w, h), Image.LANCZOS), (10 + k * (w + 10), i * (h + 22) + 18))
    out = D + f'/lamina_{pag // P + 1}.png'; L.save(out); print(out, L.size)
