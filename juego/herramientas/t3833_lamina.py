# Láminas de la tanda 3 (revisión de Fable): el héroe mientras se pinta el equipo nuevo (t3830), antes arriba y ahora abajo, un recorte
# cada 1,5 s; y las fotos de t3832 lado a lado (antes a la izquierda).
# Uso: python3 juego/herramientas/t3833_lamina.py equipo <antes> <ahora> <vista>
#      python3 juego/herramientas/t3833_lamina.py fotos <antes> <ahora> <vista> <nombre>   (opciones, crear, crear_llave, hud_templario...)
import sys, os, glob
from PIL import Image, ImageDraw
D = '/tmp/requiem-pruebas/movil3'
modo = sys.argv[1]
if modo == 'equipo':
    a, b, v = sys.argv[2:5]
    filas = []
    for et in (a, b):
        fs = sorted(glob.glob(f'{D}/equipo_{et}_{v}/t*.png'))[:24]
        filas.append([Image.open(f).convert('RGB') for f in fs])
    w, h = filas[0][0].size
    n = max(len(f) for f in filas)
    out = Image.new('RGB', (n * w * 2, 2 * h * 2 + 20), (20, 16, 12))
    dr = ImageDraw.Draw(out)
    for r, f in enumerate(filas):
        for i, im in enumerate(f):
            out.paste(im.resize((w * 2, h * 2), Image.NEAREST), (i * w * 2, r * (h * 2 + 20) + 20))
    dr.text((4, 4), f'arriba {a}, abajo {b}: el héroe cada 1,5 s desde que se cambia el equipo (B, C a los 2,5 s, B a los 5 s)', fill=(230, 210, 160))
    out.save(f'{D}/lamina_equipo_{v}.png')
    print(f'{D}/lamina_equipo_{v}.png')
else:
    a, b, v, nom = sys.argv[2:6]
    ims = [Image.open(f'{D}/{et}_{v}_{nom}.png').convert('RGB') for et in (a, b)]
    w, h = ims[0].size
    out = Image.new('RGB', (w * 2 + 10, h), (0, 0, 0))
    out.paste(ims[0], (0, 0)); out.paste(ims[1], (w + 10, 0))
    out.save(f'{D}/lamina_{v}_{nom}.png')
    print(f'{D}/lamina_{v}_{nom}.png')
