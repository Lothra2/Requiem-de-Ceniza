# Láminas de t2800_coherencia: por zona, el recorte alrededor del héroe de cada corrida lado a lado, al doble.
# Uso: python3 juego/herramientas/t2800_lamina.py <salida.png> <etiqueta:modo> [<etiqueta:modo> ...]  (ZONAS=a,b para elegir)
import json, os, sys
from PIL import Image, ImageDraw
D = '/tmp/requiem-pruebas/coherencia'
sal, cols = sys.argv[1], sys.argv[2:]
datos = [(c, json.load(open(f'{D}/{c.split(":")[0]}/{c.split(":")[1]}/datos.json'))) for c in cols]
zonas = os.environ.get('ZONAS', '').split(',') if os.environ.get('ZONAS') else list(datos[0][1].keys())
W, H, K = 360, 210, 2
L = Image.new('RGB', (len(cols) * (W * K + 6), len(zonas) * (H * K + 22)), (12, 10, 14)); g = ImageDraw.Draw(L)
for i, c in enumerate(cols): g.text((i * (W * K + 6) + 6, 2), c, fill=(230, 210, 160))
for r, z in enumerate(zonas):
    y0 = r * (H * K + 22) + 16
    for i, (c, d) in enumerate(datos):
        if z not in d: continue
        f = f'{D}/{c.split(":")[0]}/{c.split(":")[1]}/{z.replace("@", "_")}.png'
        im = Image.open(f).convert('RGB'); x, y = int(d[z]['hx']), int(d[z]['hy'])
        cr = im.crop((x - W // 2, y - H + 50, x + W // 2, y + 50)).resize((W * K, H * K), Image.NEAREST)
        L.paste(cr, (i * (W * K + 6), y0)); g.text((i * (W * K + 6) + 6, y0 - 13), z, fill=(200, 200, 200))
L.save(sal); print(sal, L.size)
