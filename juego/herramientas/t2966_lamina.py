#!/usr/bin/env python3
"""Láminas de t2966 (las auras del templario): cada aura antes y después, recortada alrededor del héroe.
python3 t2966_lamina.py <antes> <ahora> <vista> [cuadro]  ->  /tmp/requiem-pruebas/auras/lamina_<vista>.png (y _cerca: al doble)
Además: python3 t2966_lamina.py blanco <etiqueta> <vista>  (el porcentaje de puntos casi blancos en la caja del héroe y del zombi,
el peor de los cuadros, como t996_blanco)."""
import glob, json, os, sys
from PIL import Image, ImageDraw
B = '/tmp/requiem-pruebas/auras'
AURAS = ['aura_fuerza', 'aura_oracion', 'aura_espinas', 'aura_firmeza', 'aura_llama', 'aura_presteza', 'aura_conviccion']
NOM = {'aura_fuerza': 'brio', 'aura_oracion': 'vigilia', 'aura_espinas': 'zarzal', 'aura_firmeza': 'firmeza', 'aura_llama': 'brasa santa', 'aura_presteza': 'presteza', 'aura_conviccion': 'sentencia'}

def caja(im, c, w=24, arr=74, aba=6):
    x0, y0 = max(0, int(c[0] - w)), max(0, int(c[1] - arr)); x1, y1 = min(im.width, int(c[0] + w)), min(im.height, int(c[1] + aba))
    px = list(im.crop((x0, y0, x1, y1)).getdata()); n = len(px) or 1
    return 100 * sum(1 for p in px if min(p[:3]) >= 225) / n

if sys.argv[1] == 'blanco':
    et, vista = sys.argv[2], sys.argv[3]; D = f'{B}/{et}/{vista}'
    k = 1.0
    for a in AURAS:
        try: P = json.load(open(f'{D}/{a}_pos.json'))
        except Exception: continue
        fs = sorted(glob.glob(f'{D}/{a}_[0-9][0-9][0-9].png'))
        h = [caja(Image.open(f).convert('RGB'), P['heroe']) for f in fs]; b = [caja(Image.open(f).convert('RGB'), P['blanco']) for f in fs]
        print(f'{vista:>7} {et:>8} {NOM[a]:>12}  héroe peor {max(h):5.1f} %  media {sum(h)/len(h):5.1f}   zombi peor {max(b):5.1f} %  media {sum(b)/len(b):5.1f}')
    sys.exit()

antes, ahora, vista = sys.argv[1], sys.argv[2], sys.argv[3]; cu = int(sys.argv[4]) if len(sys.argv) > 4 else 6
filas = []
for a in AURAS:
    par = []
    for et in (antes, ahora):
        f = f'{B}/{et}/{vista}/{a}_{cu:03d}.png'
        if not os.path.exists(f): par = None; break
        P = json.load(open(f'{B}/{et}/{vista}/{a}_pos.json')); im = Image.open(f).convert('RGB')
        hw, hh = (300, 170) if vista != 'pc1080' else (440, 250)
        cx, cy = P['heroe'][0], P['heroe'][1] - 20
        par.append(im.crop((int(cx - hw), int(cy - hh), int(cx + hw), int(cy + hh))))
    if par: filas.append((a, par))
if not filas: sys.exit('nada')
w, h = filas[0][1][0].size
L = Image.new('RGB', (w * 2 + 30, (h + 22) * len(filas) + 24), (12, 10, 10)); d = ImageDraw.Draw(L)
d.text((10, 4), f'{vista}: antes (izquierda) y ahora (derecha)', fill=(230, 210, 170))
for i, (a, (im1, im2)) in enumerate(filas):
    y = 24 + i * (h + 22); d.text((10, y), NOM[a], fill=(230, 210, 170)); L.paste(im1, (10, y + 16)); L.paste(im2, (20 + w, y + 16))
n = f"{B}/lamina_{os.environ.get('PREF', '')}{vista}.png"; L.save(n); print(n, L.size)
