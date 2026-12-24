# Pies sin deslizar: la lámina de los pies cuadro a cuadro (t2911_pies_video.cjs). Cada cuadro con una cruz verde donde aterrizó
# cada pie que sigue apoyado y un punto rojo donde está ahora: si el pie se queda, el punto queda en la cruz. Arriba, el cuadro y
# cuánto se corrió el pie apoyado desde que aterrizó (puntos de pantalla a 720 de alto).
# Uso: python3 juego/herramientas/t2911_lamina.py <carpeta del caso> [otra ...]
import json, sys, math, os
from PIL import Image, ImageDraw
def lamina(d, cuantos=28):
    D = json.load(open(os.path.join(d, 'datos.json'))); ancla = {}; filas = []; peor = 0
    for i, r in enumerate(D):
        # (en el mundo: la cámara sigue al héroe y lo que se ve se corre con ella; la pantalla de 720 es la página de 1280 x 720)
        A = r['A']; aP = lambda wx, wy, A=A, r=r: (r['l0'] + (A[0] + A[2] * wx + A[4] * wy) * r['kk'], r['t0'] + (A[1] + A[3] * wx + A[5] * wy) * r['kk'])
        mundo = {a[0]: (a[3], a[4]) for a in r['apo']}
        ancla = {k: v for k, v in ancla.items() if k in mundo}
        for k, v in mundo.items(): ancla.setdefault(k, v)
        act = {k: aP(*v) for k, v in mundo.items()}
        mov = max([math.hypot(act[k][0] - aP(*ancla[k])[0], act[k][1] - aP(*ancla[k])[1]) for k in act] or [0])
        r['_aP'] = aP
        peor = max(peor, mov); filas.append((i, r, dict(ancla), act, mov))
    tiles = []
    for i, r, an, act, mov in filas[10:10 + cuantos]:
        im = Image.open(os.path.join(d, 'f%04d.png' % i)).convert('RGB'); kx = im.width / 180; dr = ImageDraw.Draw(im)
        for k, w in an.items():
            x, y = r['_aP'](*w); cx, cy = (x - r['ox']) * kx, (y - r['oy']) * kx
            dr.line([cx - 7, cy, cx + 7, cy], fill=(40, 255, 80)); dr.line([cx, cy - 7, cx, cy + 7], fill=(40, 255, 80))
        for k, (x, y) in act.items():
            cx, cy = (x - r['ox']) * kx, (y - r['oy']) * kx; dr.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=(255, 40, 40))
        dr.text((3, 3), '%d  %.1f px' % (i, mov), fill=(255, 255, 255)); tiles.append(im)
    if not tiles: return
    W, H = tiles[0].width, tiles[0].height; cols = 7; rows = (len(tiles) + cols - 1) // cols
    out = Image.new('RGB', (W * cols, H * rows))
    for n, t in enumerate(tiles): out.paste(t, ((n % cols) * W, (n // cols) * H))
    ruta = os.path.join(d, 'lamina.png'); out.save(ruta); print(ruta, 'peor corrimiento del pie apoyado: %.2f px' % peor)
for d in sys.argv[1:]: lamina(d)
