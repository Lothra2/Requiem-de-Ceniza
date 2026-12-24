# Láminas de antes y ahora de los menús del teléfono (t3810): una por vista y escena, el antes arriba y el ahora abajo.
#   python3 juego/herramientas/t3812_lamina.py <antes> <ahora> [vistas] [escenas]
# Salen en /tmp/requiem-pruebas/movil2/lamina_<vista>_<escena>.png.
import os, sys
from PIL import Image, ImageDraw
B = '/tmp/requiem-pruebas/movil2'
a, b = sys.argv[1], sys.argv[2]
vistas = (sys.argv[3] if len(sys.argv) > 3 else 'movil,ipad,pc').split(',')
escenas = (sys.argv[4] if len(sys.argv) > 4 else 'bolsa,equipo,curandera,herrero,baul,libro,mapa,mapa_campo').split(',')
for v in vistas:
    for e in escenas:
        fa, fb = f'{B}/{a}/{v}/{e}.png', f'{B}/{b}/{v}/{e}.png'
        if not (os.path.exists(fa) and os.path.exists(fb)): continue
        ia, ib = Image.open(fa).convert('RGB'), Image.open(fb).convert('RGB')
        w = max(ia.width, ib.width); ib = ib.resize((w, round(ib.height * w / ib.width))); ia = ia.resize((w, round(ia.height * w / ia.width)))
        out = Image.new('RGB', (w, ia.height + ib.height + 40), (20, 16, 12)); d = ImageDraw.Draw(out)
        d.text((8, 4), f'antes ({a})', fill=(220, 200, 160)); out.paste(ia, (0, 20))
        d.text((8, ia.height + 22), f'ahora ({b})', fill=(220, 200, 160)); out.paste(ib, (0, ia.height + 40))
        out.save(f'{B}/lamina_{v}_{e}.png'); print('lamina', v, e)
