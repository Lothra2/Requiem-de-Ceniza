#!/usr/bin/env python3
"""Las áreas contra su radio (t3201_areas.cjs). Uso: python3 t3201_areas.py <etiqueta> [vista] [clases]
Por poder y por toma: el ancho de lo que cambió (en la franja del piso alrededor del centro, sin el héroe) a cada lado, en casillas,
contra el radio de verdad. Lámina con el aro del radio encima (amarillo) en .../areas/lamina.png."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
et = sys.argv[1]; vista = sys.argv[2] if len(sys.argv) > 2 else 'pc'
base = f'/tmp/requiem-pruebas/tamanos/{et}/{vista}'
clases = sys.argv[3].split(',') if len(sys.argv) > 3 else sorted(os.listdir(base))
print(f'{"clase":11} {"poder":22} radio  visto(casillas, el mayor de las tomas; ancho del piso a cada lado)  visto/radio')
for cl in clases:
    D = f'{base}/{cl}/areas'
    if not os.path.exists(f'{D}/datos.json'): continue
    lam = []
    for d in json.load(open(f'{D}/datos.json')):
        A0 = np.asarray(Image.open(f'{D}/{d["id"]}_0.png').convert('RGB')).astype(int); esc = d['esc']; cx, cy = d['c']; hx, hy = d['heroe']
        R = d['radio']; mejor, mt = 0, None; por = []
        for t in d['tomas']:
            A = np.asarray(Image.open(f'{D}/{d["id"]}_{t}.png').convert('RGB')).astype(int); dif = np.abs(A - A0).max(axis=2)
            dif[max(0, int(hy - 120 * esc)):int(hy + 14 * esc), max(0, int(hx - 30 * esc)):int(hx + 30 * esc)] = 0
            # la franja del piso: hasta 0,5 del radio arriba y abajo del centro (lo de pie que sube no cuenta para el ancho)
            fy0, fy1 = int(cy - 0.5 * R * 11.3 * esc), int(cy + 0.5 * R * 11.3 * esc) + 1
            f = dif[max(0, fy0):fy1] > 30
            cols = np.nonzero(f.sum(axis=0) >= 2)[0]
            if len(cols) == 0: por.append(0); continue
            # el ancho a cada lado: la mediana de los dos extremos (un punto suelto lejos no manda)
            # desde el centro hacia cada lado mientras lo que cambió siga pegado (un hueco de más de 10 puntos corta: un tinte de
            # pantalla entera o algo suelto lejos no cuentan)
            on = set(cols.tolist()); gap = int(10 * esc) + 1
            def lado(sg):
                x, ult = int(cx), int(cx)
                while abs(x - cx) < 40 * 22.6 * esc:
                    x += sg
                    if x in on: ult = x
                    elif abs(x - ult) > gap and abs(x - cx) > 30 * esc: break
                return abs(ult - cx) / esc / 22.6
            izq, der = lado(-1), lado(1); v = min(izq, der) if min(izq, der) > 0 else max(izq, der)
            por.append(round(v, 2))
            if v > mejor: mejor, mt = v, t
        print(f'{cl:11} {d["id"]:22} {R:5.2f}  {mejor:5.2f}  {[float(x) for x in por]}   {mejor / R:5.2f}')
        if mt:
            im = Image.open(f'{D}/{d["id"]}_{mt}.png').convert('RGB'); dr = ImageDraw.Draw(im)
            rx, ry = R * 22.6 * esc, R * 11.3 * esc; dr.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=(255, 230, 0))
            m = max(rx, 60); im = im.crop((int(cx - m - 30), int(cy - m * 0.5 - 110), int(cx + m + 30), int(cy + m * 0.5 + 30)))
            ImageDraw.Draw(im).text((3, 3), f'{d["id"]} r{R} t{mt}', fill=(255, 255, 255)); lam.append(im)
    if lam:
        W = sum(i.width for i in lam[:4]); rows = [lam[i:i + 4] for i in range(0, len(lam), 4)]; H = sum(max(i.height for i in r) for r in rows)
        out = Image.new('RGB', (max(sum(i.width for i in r) for r in rows), H)); y = 0
        for r in rows:
            x = 0
            for i in r: out.paste(i, (x, y)); x += i.width
            y += max(i.height for i in r)
        out.save(f'{D}/lamina.png')
