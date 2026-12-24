# Lámina del lab del aspecto (t1701_aspecto_lab.mts): cada caso con el cuerpo de la vigilia, su cabeza al triple y el del mundo al doble.
import json, sys
from PIL import Image, ImageDraw
clase = sys.argv[1] if len(sys.argv) > 1 else 'templario'
D = '/tmp/requiem-pruebas/heroe_propio/lab'
casos = json.load(open(f'{D}/{clase}_casos.json'))
celdas = []
for n in casos:
    v = Image.open(f'{D}/{clase}_{n}_vig.png').convert('RGBA'); m = Image.open(f'{D}/{clase}_{n}_mundo.png').convert('RGBA')
    bb = v.getbbox() or (0, 0, v.width, v.height); v = v.crop(bb)
    cab = v.crop((max(0, v.width // 2 - 40), 0, min(v.width, v.width // 2 + 40), 70)).resize((240, 210), Image.NEAREST)
    bm = m.getbbox() or (0, 0, m.width, m.height); m = m.crop(bm); m = m.resize((m.width * 2, m.height * 2), Image.NEAREST)
    celdas.append((n, v, cab, m))
W = 520; Hh = max(max(c[1].height, c[2].height + c[3].height + 10) for c in celdas) + 30
cols = 4; filas = (len(celdas) + cols - 1) // cols
out = Image.new('RGBA', (W * cols, Hh * filas), (18, 14, 12, 255)); d = ImageDraw.Draw(out)
for i, (n, v, cab, m) in enumerate(celdas):
    x, y = (i % cols) * W, (i // cols) * Hh
    d.text((x + 8, y + 6), n, fill=(230, 200, 140, 255))
    out.alpha_composite(v, (x + 10, y + 24)); out.alpha_composite(cab, (x + 260, y + 24)); out.alpha_composite(m, (x + 260 + 60, y + 24 + 220))
out.convert('RGB').save(f'/tmp/requiem-pruebas/heroe_propio/lamina_lab_{clase}.png'); print(out.size)
