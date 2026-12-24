# Láminas de t2963 (los poderes del templario): por cada poder tres cuadros alrededor del golpe, el antes y el ahora, en el B y en
# el actual. Uso: python3 t2963_lamina.py <antes> <ahora> [modos b,actual] [por_hoja 5]
# Salida: /tmp/requiem-pruebas/templario/lamina_<n>.png. CERCA=ids arma una de cerca (al doble) con esos poderes: cerca.png
import json, os, sys
from PIL import Image, ImageDraw
B = '/tmp/requiem-pruebas/templario'
antes, ahora = sys.argv[1], sys.argv[2]
modos = (sys.argv[3] if len(sys.argv) > 3 else 'b,actual').split(',')
por = int(sys.argv[4]) if len(sys.argv) > 4 else 5

def golpe(datos):
    for k, d in enumerate(datos):
        if k >= 3 and d.get('golpeo') and d.get('acc') != 'quieto':
            return k
    return 8

def cuadros(et, modo, pid):
    D = f'{B}/{et}/{modo}'
    try:
        js = json.load(open(f'{D}/datos.json'))
    except Exception:
        return None
    dd = js['todos'].get(pid)
    if not dd:
        return None
    g = golpe(dd)
    ks = [min(len(dd) - 1, g + 1), min(len(dd) - 1, g + 4), min(len(dd) - 1, g + 9)]
    out = []
    for k in ks:
        f = f'{D}/{pid}_{k:03d}.png'
        out.append(Image.open(f).convert('RGB') if os.path.exists(f) else None)
    return out

ids = None
for m in modos:
    try:
        ids = json.load(open(f'{B}/{ahora}/{m}/datos.json'))['ids']; break
    except Exception:
        pass
if os.environ.get('SOLO'):
    ids = os.environ['SOLO'].split(',')
cerca = os.environ.get('CERCA')
if cerca:
    ids = cerca.split(',')
# recorte: el héroe y los blancos están en el medio de la caja de 520 x 400
CX, CY, CW, CH = 110, 30, 300, 270
esc = 2 if cerca else 1
tw, th = CW * esc // (2 if not cerca else 2), CH * esc // (2 if not cerca else 2)
tw, th = (CW * 2, CH * 2) if cerca else (CW, CH)
cols = 3 * 2 * len(modos)
hojas = [ids[i:i + por] for i in range(0, len(ids), por)] if not cerca else [ids]
for n, grupo in enumerate(hojas):
    W = cols * tw + (len(modos) * 2 - 1) * 6 + 110
    H = len(grupo) * (th + 4) + 22
    im = Image.new('RGB', (W, H), (20, 18, 22))
    dr = ImageDraw.Draw(im)
    x0 = 110
    for mi, m in enumerate(modos):
        for ei, et in enumerate([antes, ahora]):
            dr.text((x0 + (mi * 2 + ei) * (3 * tw + 6) + 4, 4), f'{m} {"antes" if ei == 0 else "ahora"}', fill=(230, 210, 150))
    for r, pid in enumerate(grupo):
        y = 22 + r * (th + 4)
        dr.text((4, y + th // 2), pid, fill=(230, 230, 230))
        for mi, m in enumerate(modos):
            for ei, et in enumerate([antes, ahora]):
                cs = cuadros(et, m, pid) or [None] * 3
                for c, img in enumerate(cs):
                    if img is None:
                        continue
                    rec = img.crop((CX, CY, CX + CW, CY + CH)).resize((tw, th), Image.NEAREST)
                    im.paste(rec, (x0 + (mi * 2 + ei) * (3 * tw + 6) + c * tw, y))
    nombre = f'{B}/cerca_{"_".join(modos)}.png' if cerca else f'{B}/lamina_{"_".join(modos)}_{n + 1}.png'
    im.save(nombre)
    print(nombre, im.size)
