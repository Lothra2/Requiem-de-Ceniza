# Láminas livianas de los objetos de Diablo 2 con las capturas de t1500, t1501 y t1502 (en /tmp/requiem-pruebas/objetos).
#   python3 juego/herramientas/t1504_laminas.py [vista]
import os, sys
from PIL import Image, ImageDraw
D = '/tmp/requiem-pruebas/objetos'; v = sys.argv[1] if len(sys.argv) > 1 else 'pc'
def hoja(nombre, piezas, cols=3, w=420, h=300):
    ims = []
    for f, caja, rot in piezas:
        p = f'{D}/{f}'
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGB')
        if caja: im = im.crop(caja)
        im.thumbnail((w, h)); ims.append((im, rot))
    if not ims: return
    filas = (len(ims) + cols - 1) // cols
    L = Image.new('RGB', (cols * (w + 10) + 10, filas * (h + 30) + 10), (14, 11, 9)); d = ImageDraw.Draw(L)
    for i, (im, rot) in enumerate(ims):
        x, y = 10 + (i % cols) * (w + 10), 10 + (i // cols) * (h + 30)
        L.paste(im, (x, y)); d.text((x, y + h + 6), rot, fill=(220, 200, 150))
    L.save(f'{D}/{nombre}', quality=88); print(f'{D}/{nombre}')
P = (0, 40, 330, 520); M = (240, 60, 1040, 560)
hoja('lamina_identificar.jpg', [(f'id_{v}_ficha.png', (0, 60, 640, 460), 'ficha sin identificar'), (f'id_{v}_modo.png', (900, 280, 1280, 440), 'modo identificar'),
  (f'id_{v}_momento1.png', (880, 200, 1280, 460), 'el momento (0,15 s)'), (f'id_{v}_momento_leg.png', (880, 200, 1280, 460), 'legendario'),
  (f'id_{v}_ficha_leg.png', (0, 0, 640, 460), 'ficha identificada'), (f'id_{v}_sabio.png', None, 'el sabio (Odrán)'), (f'id_{v}_piso.png', M, 'piso: la base')])
hoja('lamina_relicario.jpg', [(f'rel_{v}_gemas_antes.png', P, '3 rubíes'), (f'rel_{v}_gemas_funde.png', P, 'funde'), (f'rel_{v}_gemas_sale.png', P, 'sale'),
  (f'rel_{v}_forja_sangria_antes.png', P, 'forja: arma, rubí, Dra'), (f'rel_{v}_forja_sangria_sale.png', P, 'Sangría del Penitente'), (f'rel_{v}_trofeos.png', P, 'los tres trofeos'),
  (f'rel_{v}_herida.png', M, 'la herida roja en el Refugio'), (f'rel_{v}_sueno.png', None, 'el Sueño de Vesperio')], w=330, h=480)
hoja('lamina_llaves_pociones.jpg', [(f'llp_{v}_tienda.png', P, 'la curandera'), (f'llp_{v}_cofre_cerrado.png', M, 'cofre noble sin llave'), (f'llp_{v}_cofre_abierto.png', M, 'con llave'),
  (f'llp_{v}_frasco_vuelo.png', M, 'frasco de fuego en vuelo'), (f'llp_{v}_frasco_fuego.png', M, 'revienta'), (f'llp_{v}_mira.png', M, 'la mira'), (f'llp_{v}_frasco_veneno.png', M, 'la nube')])
