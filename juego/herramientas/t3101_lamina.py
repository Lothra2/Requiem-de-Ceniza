#!/usr/bin/env python3
"""Lámina de t3101_abierto: por clase, cada poder en una fila, tres cuadros antes (con __poderesEncima) y tres ahora.
Uso: python3 t3101_lamina.py clase[,clase...]   -> /tmp/requiem-pruebas/tapado_b/abierto/lamina_<clase>.png"""
import sys, os, glob
from PIL import Image, ImageDraw
BASE = '/tmp/requiem-pruebas/tapado_b/abierto'
for clase in sys.argv[1].split(','):
    d = f'{BASE}/{clase}'
    ids = sorted({os.path.basename(f)[6:-6] for f in glob.glob(f'{d}/ahora_*_0.png')})
    if not ids: continue
    w0, h0 = Image.open(f'{d}/ahora_{ids[0]}_0.png').size
    W, H = w0 * 6 + 20, (h0 + 18) * len(ids)
    o = Image.new('RGB', (W, H), (16, 14, 18)); dr = ImageDraw.Draw(o)
    for r, i in enumerate(ids):
        y = r * (h0 + 18)
        dr.text((4, y + 2), f'{i}   antes (izq)  |  ahora (der)', fill=(230, 210, 160))
        for k in range(3):
            for lado, x0 in (('antes', 0), ('ahora', w0 * 3 + 20)):
                f = f'{d}/{lado}_{i}_{k}.png'
                if os.path.exists(f): o.paste(Image.open(f), (x0 + k * w0, y + 18))
    o.save(f'{BASE}/lamina_{clase}.png'); print(f'{BASE}/lamina_{clase}.png')
