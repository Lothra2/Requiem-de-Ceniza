# Lámina de los íconos de los objetos de Diablo 2 (t1503_iconos_lab.mts): cada ícono a 29 y 58 sobre la celda oscura, ampliado.
import json, os, sys
from PIL import Image
d = os.environ.get('DIR', '/tmp/requiem-pruebas/objetos/iconos')
meta = json.load(open(f'{d}/meta.json'))
ids = list(dict.fromkeys(m['id'] for m in meta))
K = 3
W = 20 + len(ids) * (58 * K + 20); H = 20 + (29 * K + 20) + (58 * K + 20) + (116 + 20)
L = Image.new('RGBA', (W, H), (16, 13, 11, 255))
for i, id in enumerate(ids):
    x = 20 + i * (58 * K + 20)
    y = 20
    for s in (29, 58):
        m = next(q for q in meta if q['id'] == id and q['s'] == s and q['f'] == 0)
        im = Image.frombytes('RGBA', (s, s), open(f"{d}/{m['nom']}", 'rb').read())
        cel = Image.new('RGBA', (s, s), (10, 8, 6, 255)); cel.alpha_composite(im)
        L.paste(cel.resize((s * K, s * K), Image.NEAREST), (x, y)); y += s * K + 20
    m = next(q for q in meta if q['id'] == id and q['s'] == 116 and q['f'] == 0)
    im = Image.frombytes('RGBA', (116, 116), open(f"{d}/{m['nom']}", 'rb').read())
    cel = Image.new('RGBA', (116, 116), (10, 8, 6, 255)); cel.alpha_composite(im); L.paste(cel, (x, y))
out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/requiem-pruebas/objetos/iconos_d2.png'
L.convert('RGB').save(out); print(out)
