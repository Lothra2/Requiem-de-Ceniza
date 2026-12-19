# python3 lamina.py <dir_antes> <dir_ahora> <salida.png> <archivo1,archivo2,...> [ancho de cada foto]
# Cada fila: el antes a la izquierda y el ahora a la derecha, con el nombre arriba.
import sys
from PIL import Image, ImageDraw, ImageFont
da, dh, sal, fs = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
AW = int(sys.argv[5]) if len(sys.argv) > 5 else 844
filas = []
for f in fs:
    try:
        a = Image.open(f'{da}/{f}').convert('RGB'); b = Image.open(f'{dh}/{f}').convert('RGB')
    except Exception as e:
        print('falta', f, e); continue
    k = AW / a.width
    a = a.resize((AW, round(a.height * k)), Image.LANCZOS); b = b.resize((AW, round(b.height * k)), Image.LANCZOS)
    filas.append((f, a, b))
if not filas: sys.exit(1)
H = sum(a.height + 22 for _, a, _ in filas)
L = Image.new('RGB', (AW * 2 + 10, H + 26), (16, 12, 10))
d = ImageDraw.Draw(L)
try: fo = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: fo = ImageFont.load_default()
d.text((8, 4), 'ANTES', fill=(230, 200, 150), font=fo); d.text((AW + 18, 4), 'AHORA', fill=(230, 200, 150), font=fo)
y = 26
for f, a, b in filas:
    d.text((8, y + 2), f, fill=(200, 200, 200), font=fo)
    L.paste(a, (0, y + 20)); L.paste(b, (AW + 10, y + 20)); y += a.height + 22
L.save(sal); print(sal, L.size)
