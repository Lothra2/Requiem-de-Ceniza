#!/usr/bin/env python3
"""Cuánto se lava a blanco el cuadro de la nova de la Abadesa (como t996_blanco.py, pero con las capturas de t3510 y su datos.json):
el porcentaje de puntos casi blancos (los tres canales en 225 o más) en la caja del héroe y en la de la Abadesa, por cuadro, sobre los
cuadros en que corre la acción del canto (la nova) y los 12 siguientes. Uso: python3 juego/herramientas/t3510_blanco.py <etiqueta> [escena]"""
import json, os, sys
from PIL import Image
U = int(os.environ.get('UMBRAL', 225))
et = sys.argv[1]; esc = sys.argv[2] if len(sys.argv) > 2 else 'canto'
D = os.environ.get('DIR', '/tmp/requiem-pruebas/abadesa/frames') + f'/{et}/{esc}'
datos = json.load(open(D + '/datos.json'))
def caja(im, c, o, w=24, arr=74, aba=6):
    x, y = c[0] - o[0], c[1] - o[1]
    x0, y0, x1, y1 = max(0, int(x - w)), max(0, int(y - arr)), min(im.width, int(x + w)), min(im.height, int(y + aba))
    px = list(im.crop((x0, y0, x1, y1)).getdata()); n = len(px) or 1
    return 100 * sum(1 for p in px if min(p[:3]) >= U) / n
idx = [i for i, d in enumerate(datos) if d['at'] and d['at']['id'] == 'canto' and d['at']['f'] == 'accion']
if not idx: print('sin nova'); sys.exit(1)
rango = range(idx[0], min(len(datos), idx[-1] + 13))
h, b = [], []
for i in rango:
    im = Image.open(f'{D}/f{i:04d}.jpg').convert('RGB'); d = datos[i]
    h.append(caja(im, d['hp'], d['caja'])); b.append(caja(im, d['bp'], d['caja']))
print(f'{et:>14} {esc}: héroe peor {max(h):5.1f} % media {sum(h)/len(h):5.1f} %   Abadesa peor {max(b):5.1f} % media {sum(b)/len(b):5.1f} %  ({len(h)} cuadros)')
