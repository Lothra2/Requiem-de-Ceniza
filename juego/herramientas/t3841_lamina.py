# Lámina del contorno del héroe (t3841): una fila por clase; columnas modo × zona × (sin, con), al triple sin suavizar.
# Uso: python3 juego/herramientas/t3841_lamina.py <etiqueta> [modos] [zonas]
import sys, os
from PIL import Image, ImageDraw
et = sys.argv[1] if len(sys.argv) > 1 else 'ahora'
modos = (sys.argv[2] if len(sys.argv) > 2 else 'actual,b').split(',')
zonas = (sys.argv[3] if len(sys.argv) > 3 else 'a4_picos,a3_selva').split(',')
D = f'/tmp/requiem-pruebas/movil4/contorno/{et}'
clases = ['berserker', 'templario', 'arcanista', 'cazadora', 'nigromante', 'monje', 'druida', 'alquimista']
K = 2; cw, ch = 90 * K, 115 * K
cols = [(m, z, c) for m in modos for z in zonas for c in ('sin', 'con')]
W, H = 110 + len(cols) * (cw + 4), 30 + len(clases) * (ch + 4)
L = Image.new('RGB', (W, H), (16, 12, 10)); d = ImageDraw.Draw(L)
for i, (m, z, c) in enumerate(cols): d.text((110 + i * (cw + 4) + 4, 8), f'{m} {z.split("_")[1]} {c}', fill=(220, 200, 160))
for r, cl in enumerate(clases):
  d.text((6, 30 + r * (ch + 4) + ch // 2), cl, fill=(220, 200, 160))
  for i, (m, z, c) in enumerate(cols):
    f = f'{D}/{m}_{cl}_{z}_{c}.png'
    if os.path.exists(f):
      im = Image.open(f).convert('RGB').resize((cw, ch), Image.NEAREST); L.paste(im, (110 + i * (cw + 4), 30 + r * (ch + 4)))
L.save(f'/tmp/requiem-pruebas/movil4/lamina_contorno_{et}.png'); print('ok', W, H)
