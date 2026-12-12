#!/usr/bin/env python3
"""Lámina de las Chispas errantes en contexto (t3202): por vista y zona, el antes arriba y el ahora abajo, 6 cuadros seguidos.
Uso: python3 t3202_lamina.py <antes> <ahora>  ->  /tmp/requiem-pruebas/tamanos/chispa_contexto.png"""
import json, sys
from PIL import Image, ImageDraw
a, b = sys.argv[1:3]; B = '/tmp/requiem-pruebas/poderes4/cerca'
CW, CH = 300, 200; filas = []
for v in ('pc', 'movil'):
    for z in ('a1_paramo', 'a1_cripta'):
        for et in (a, b):
            D = f'{B}/{et}_{v}_{z}'; P = json.load(open(f'{D}/chispa_pos.json')); e = P['esc']
            cx = (P['heroe'][0] + P['blanco'][0]) / 2; cy = (P['heroe'][1] + P['blanco'][1]) / 2 - 35 * e
            w, h = 150 * e, 100 * e
            fila = Image.new('RGB', (CW * 6 + 120, CH), (16, 16, 16)); ImageDraw.Draw(fila).text((4, 4), f'{v}\n{z}\n{"ANTES" if et == a else "AHORA"}', fill=(255, 255, 255))
            for i in range(6):
                im = Image.open(f'{D}/chispa_{i:02d}.png').convert('RGB').crop((int(cx - w), int(cy - h), int(cx + w), int(cy + h))).resize((CW, CH), Image.NEAREST)
                fila.paste(im, (120 + i * CW, 0))
            filas.append(fila)
o = Image.new('RGB', (filas[0].width, sum(f.height + 4 for f in filas)), (90, 0, 0)); y = 0
for f in filas: o.paste(f, (0, y)); y += f.height + 4
o.save('/tmp/requiem-pruebas/tamanos/chispa_contexto.png'); print(o.size)
