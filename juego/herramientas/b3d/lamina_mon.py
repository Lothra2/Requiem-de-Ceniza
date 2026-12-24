# (monstruos del acto 1, fase 2) Láminas de los monstruos rehechos desde los cuadros sueltos (meta.json de hornear_b.cjs o hornear_bestias.cjs).
#   python3 lamina_mon.py antes_ahora <id> <dir_antes> <dir_ahora> <salida.png> [esc]
#       por acción (quieto, caminar, atacar, herido, morir) un cuadro clave en 4 rumbos (s, so, o, n), arriba el de antes y abajo el de ahora;
#       y la muerte entera en s (cada 3 cuadros)
#   python3 lamina_mon.py monton <salida.png> <esc> <dir:id[:acc:rumbo:cuadro]> ...   cuerpos lado a lado (el montón de 8)
import sys, json, os
from PIL import Image, ImageDraw
FONDO = (46, 44, 50, 255)

def cuadro(dirc, id_, acc, d, i):
    try: meta = json.load(open(f'{dirc}/{id_}/meta.json'))
    except Exception: return None
    lst = meta['acc'].get(acc, {}).get(d)
    if not lst: return None
    c = lst[min(i, len(lst) - 1)] if i >= 0 else lst[len(lst) + i]
    if not c.get('f'): return None
    return Image.open(f"{dirc}/{id_}/{c['f']}").convert('RGBA'), c['ax'], c['ay']

def celda(r, C, CY):
    o = Image.new('RGBA', (C, C), FONDO)
    if r: im, ax, ay = r; o.paste(im, (C // 2 - ax, CY - ay), im)
    return o

def texto(im, t, x, y):
    ImageDraw.Draw(im).text((x, y), t, fill=(220, 210, 190, 255))

if sys.argv[1] == 'antes_ahora':
    id_, da, dn, out = sys.argv[2:6]; esc = int(sys.argv[6]) if len(sys.argv) > 6 else 3
    C, CY = 130, 112
    accs = [('quieto', 0), ('caminar', 3), ('atacar', 4), ('herido', 1), ('morir', -1)]
    dirs = ['s', 'so', 'o', 'n']
    cols = [(a, d, i) for a, i in accs for d in dirs]
    muerte = list(range(0, 22, 3)) + [21]
    W = max(len(cols), len(muerte)) * C
    hoja = Image.new('RGBA', (W, C * 4 + 40), (30, 28, 34, 255))
    for k, (a, d, i) in enumerate(cols):
        hoja.paste(celda(cuadro(da, id_, a, d, i), C, CY), (k * C, 20)); hoja.paste(celda(cuadro(dn, id_, a, d, i), C, CY), (k * C, 20 + C))
        if d == 's': texto(hoja, a, k * C + 4, 4)
    for k, i in enumerate(muerte):
        hoja.paste(celda(cuadro(da, id_, 'morir', 's', i), C, CY), (k * C, 40 + 2 * C)); hoja.paste(celda(cuadro(dn, id_, 'morir', 's', i), C, CY), (k * C, 40 + 3 * C))
    texto(hoja, 'morir (s), arriba antes, abajo ahora', 4, 24 + 2 * C)
    hoja.resize((hoja.width * esc, hoja.height * esc), Image.NEAREST).save(out)
elif sys.argv[1] == 'monton':
    out, esc = sys.argv[2], int(sys.argv[3]); C, CY = 130, 112
    items = sys.argv[4:]
    hoja = Image.new('RGBA', (C * len(items), C), FONDO)
    for k, it in enumerate(items):
        p = it.split(':'); dirc, id_ = p[0], p[1]; acc = p[2] if len(p) > 2 else 'quieto'; d = p[3] if len(p) > 3 else 's'; i = int(p[4]) if len(p) > 4 else 0
        hoja.paste(celda(cuadro(dirc, id_, acc, d, i), C, CY), (k * C, 0))
    hoja.resize((hoja.width * esc, hoja.height * esc), Image.NEAREST).save(out)
