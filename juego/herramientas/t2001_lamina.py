#!/usr/bin/env python3
# Láminas del flojo del héroe (t2000_heroe_flojo.cjs y t2001_gestos_movil.cjs), al triple y a puntos enteros.
#   python3 juego/herramientas/t2001_lamina.py gestos <etiqueta> [antes] [vista]   -> .../heroe_flojo/lamina_gestos_<vista>.png
#   python3 juego/herramientas/t2001_lamina.py serie <etiqueta> <vista> <prefijo> [z] [columnas]
#       (todas las capturas que empiezan con <prefijo>, en orden, en una lámina: muerte_pintada, respira_, manchas_, ...)
import os, sys, glob
from PIL import Image, ImageDraw

D = '/tmp/requiem-pruebas/heroe_flojo'


def pegar(filas, rot, z, salida):
    w = max(im.width for f in filas for im in f) * z
    h = max(im.height for f in filas for im in f) * z
    cols = max(len(f) for f in filas)
    o = Image.new('RGB', (cols * w, len(filas) * (h + 14)), (12, 10, 10))
    d = ImageDraw.Draw(o)
    for r, fila in enumerate(filas):
        for c, im in enumerate(fila):
            o.paste(im.resize((im.width * z, im.height * z), Image.NEAREST), (c * w, r * (h + 14) + 14))
            d.text((c * w + 3, r * (h + 14) + 1), rot[r][c], fill=(220, 200, 160))
    o.save(salida)
    print(salida, o.size)


que = sys.argv[1]
if que == 'gestos':
    etq = sys.argv[2]
    antes = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-' else None
    vista = sys.argv[4] if len(sys.argv) > 4 else 'movil'
    filas, rot = [], []
    clases = ['berserker', 'templario', 'arcanista', 'nigromante', 'cazadora', 'monje', 'druida', 'alquimista']
    for cl in clases:
        for et in ([antes] if antes else []) + [etq]:
            base = f'{D}/gestos/{et}/{vista}'
            fs = [f'{base}/{cl}_reposo.png'] + [f'{base}/{cl}_gesto_{k}.png' for k in range(6)]
            ims = [Image.open(f).convert('RGB') if os.path.exists(f) else Image.new('RGB', (110, 120)) for f in fs]
            filas.append(ims); rot.append([f'{cl} {et}', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5'])
    pegar(filas, rot, 2, f'{D}/lamina_gestos_{vista}.png')
elif que == 'serie':
    etq, vista, pre = sys.argv[2], sys.argv[3], sys.argv[4]
    z = int(sys.argv[5]) if len(sys.argv) > 5 else 3
    cols = int(sys.argv[6]) if len(sys.argv) > 6 else 8
    fs = sorted(glob.glob(f'{D}/{etq}/{vista}/{pre}*.png'))
    ims = [Image.open(f).convert('RGB') for f in fs]
    nom = [os.path.basename(f)[len(pre):-4] for f in fs]
    filas = [ims[i:i + cols] for i in range(0, len(ims), cols)]
    rot = [nom[i:i + cols] for i in range(0, len(nom), cols)]
    pegar(filas, rot, z, f'{D}/lamina_{pre.rstrip("_")}_{vista}.png')
