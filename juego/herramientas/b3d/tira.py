# tira.py salida.png escala img1 img2 ... : pega recortes (caja de alfa común) lado a lado sobre gris, ampliado sin suavizar
import sys
from PIL import Image
out, esc, fs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f).convert('RGBA') for f in fs]
cajas = [i.getbbox() for i in ims if i.getbbox()]
x0 = min(c[0] for c in cajas); y0 = min(c[1] for c in cajas); x1 = max(c[2] for c in cajas); y1 = max(c[3] for c in cajas)
w, h = x1 - x0 + 4, y1 - y0 + 4
o = Image.new('RGBA', (w * len(ims), h), (52, 50, 56, 255))
for k, i in enumerate(ims): c = i.crop((x0 - 2, y0 - 2, x1 + 2, y1 + 2)); o.paste(c, (k * w, 0), c)
o.resize((o.width * esc, o.height * esc), Image.NEAREST).save(out)
