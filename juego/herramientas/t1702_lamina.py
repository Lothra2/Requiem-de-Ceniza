# Lámina del héroe propio: lo que sacan t1700, t1702 y t1703 (etiqueta de t1700 como argumento) en /tmp/requiem-pruebas/heroe_propio.
import os, sys
from PIL import Image, ImageDraw
D = '/tmp/requiem-pruebas/heroe_propio'; et = sys.argv[1] if len(sys.argv) > 1 else 'a2'
piezas = [(f'{et}_pc_4_el.png', 'Crear: aspecto (pc)'), ('a3_movil_3_ella.png', 'Crear: aspecto (telefono)'), (f'{et}_pc_6_muneco.png', 'Mundo y muneco'),
          ('t1703_pc_1.png', 'Vigilia: titulo y aspecto'), ('t1702_pc_1_ficha.png', 'Ficha con titulo'), ('t1702_pc_4_hoja_caida.png', 'Hoja de vida'),
          ('t1702_pc_3_mapa_caida.png', 'Cayo aqui en el mapa'), ('t1702_movil_5_confirmar.png', 'Reinicio (telefono)'), ('t1702_pc_7_cirio_bolsa.png', 'El cirio en la bolsa')]
W, H = 640, 360
out = Image.new('RGB', (W * 3, (H + 24) * 3), (14, 11, 9)); d = ImageDraw.Draw(out)
for i, (f, t) in enumerate(piezas):
    p = os.path.join(D, f)
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB'); im.thumbnail((W, H))
    x, y = (i % 3) * W, (i // 3) * (H + 24)
    out.paste(im, (x, y + 24)); d.text((x + 8, y + 6), t, fill=(230, 200, 140))
out.save(os.path.join(D, 'lamina_heroe_propio.png')); print(out.size)
