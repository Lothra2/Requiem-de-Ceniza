#!/usr/bin/env python3
# Láminas del héroe vivo (t1410_heroe_vivo.cjs). Recortes de cerca al triple, a puntos enteros.
#   python3 juego/herramientas/t1410_lamina.py estados <antes> <ahora> [clase]  -> /tmp/requiem-pruebas/heroe/lamina_estados.png
#   python3 juego/herramientas/t1410_lamina.py gestos <ahora>                   -> /tmp/requiem-pruebas/heroe/lamina_gestos.png
#   python3 juego/herramientas/t1410_lamina.py muerte <antes> <ahora> [clase]   -> /tmp/requiem-pruebas/heroe/lamina_muerte.png
import os, sys
from PIL import Image, ImageDraw

D = '/tmp/requiem-pruebas/heroe'
Z = 3
CAJA = (30, 20, 110, 128)


def recorte(carpeta, clase, est, caja=None):
    caja = caja or CAJA
    f = f'{D}/{carpeta}/{clase}_{est}.png'
    if not os.path.exists(f):
        return Image.new('RGB', (CAJA[2] - CAJA[0], CAJA[3] - CAJA[1]), (20, 16, 16))
    c = Image.open(f).convert('RGB').crop(caja)
    return c.resize((CAJA[2] - CAJA[0], CAJA[3] - CAJA[1])) if c.size != (CAJA[2] - CAJA[0], CAJA[3] - CAJA[1]) else c


def lamina(filas, rotulos, nombre):
    w, h = (CAJA[2] - CAJA[0]) * Z, (CAJA[3] - CAJA[1]) * Z
    cols = max(len(f) for f in filas)
    o = Image.new('RGB', (cols * w, len(filas) * (h + 16)), (12, 10, 10))
    d = ImageDraw.Draw(o)
    for r, fila in enumerate(filas):
        for c, im in enumerate(fila):
            o.paste(im.resize((w, h), Image.NEAREST), (c * w, r * (h + 16) + 16))
            d.text((c * w + 4, r * (h + 16) + 2), rotulos[r][c], fill=(220, 200, 160))
    o.save(f'{D}/{nombre}')
    print(f'{D}/{nombre}', o.size)


que = sys.argv[1]
if que == 'estados':
    a, b = sys.argv[2], sys.argv[3]
    cl = sys.argv[4] if len(sys.argv) > 4 else 'berserker'
    E = ['limpio', 'sangre_seca', 'barro', 'barro_seco', 'mojado', 'nieve', 'ceniza', 'golpe_a', 'cansado']
    lamina([[recorte(a, cl, e) for e in E], [recorte(b, cl, e) for e in E]], [[f'antes {e}' for e in E], [f'ahora {e}' for e in E]], 'lamina_estados.png')
elif que == 'muerte':
    a, b = sys.argv[2], sys.argv[3]
    cl = sys.argv[4] if len(sys.argv) > 4 else 'berserker'
    E = ['muerte_04', 'muerte_09', 'muerte_16', 'muerte_25']
    K = (30, 32, 110, 140)
    lamina([[recorte(a, cl, e, K) for e in E], [recorte(b, cl, e, K) for e in E]], [[f'antes {e}' for e in E], [f'ahora {e}' for e in E]], 'lamina_muerte.png')
elif que == 'gestos':
    b = sys.argv[2]
    C = ['berserker', 'templario', 'arcanista', 'nigromante', 'cazadora', 'monje', 'druida', 'alquimista']
    E = ['limpio', 'gesto_0', 'gesto_1', 'gesto_2', 'gesto_3']
    lamina([[recorte(b, c, e) for e in E] for c in C], [[f'{c} {e}' for e in E] for c in C], 'lamina_gestos.png')
