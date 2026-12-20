"""Láminas de la portada ilustrada: por vista, la de antes arriba y la de ahora abajo (o lado a lado si es vertical).
Uso: python3 juego/herramientas/t1430_lamina.py <antes> <ahora> [vistas]
Lee /tmp/requiem-pruebas/portada_ia/montaje/<etiqueta>/<vista>.png y deja lamina_<vista>.png en esa carpeta."""
import sys, os
from PIL import Image, ImageDraw
D = '/tmp/requiem-pruebas/portada_ia/montaje'
antes, ahora = sys.argv[1], sys.argv[2]
vistas = sys.argv[3].split(',') if len(sys.argv) > 3 else ['pc', 'pc1080', 'rick', 'ancho', 'ipad', 'movil', 'vertical']
for v in vistas:
    a, b = os.path.join(D, antes, v + '.png'), os.path.join(D, ahora, v + '.png')
    if not (os.path.exists(a) and os.path.exists(b)): print('falta', v); continue
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    ancho = 1400 if A.width >= A.height else 520
    A = A.resize((ancho, round(A.height * ancho / A.width))); B = B.resize((ancho, round(B.height * ancho / B.width)))
    lado = A.width < A.height
    L = Image.new('RGB', ((ancho * 2 + 10) if lado else ancho, (A.height + 28) if lado else (A.height + B.height + 56)), (14, 14, 16))
    d = ImageDraw.Draw(L)
    d.text((8, 8), 'ANTES', fill=(200, 200, 200)); L.paste(A, (0, 28))
    if lado: d.text((ancho + 18, 8), 'AHORA (ilustrada)', fill=(230, 190, 120)); L.paste(B, (ancho + 10, 28))
    else: d.text((8, A.height + 36), 'AHORA (ilustrada)', fill=(230, 190, 120)); L.paste(B, (0, A.height + 56))
    L.save(os.path.join(D, 'lamina_%s.png' % v)); print('lámina', v)
