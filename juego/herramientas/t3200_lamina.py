# Láminas de t3200_familias.cjs: por escena, una tira de cuadros elegidos (los del momento de la firma), con el segundo y lo que
# anotó el juego. Uso: python3 juego/herramientas/t3200_lamina.py <etiqueta> [escena:i,i,i ...] [antes=<etiqueta>]
# Salida: /tmp/requiem-pruebas/familias/lamina_<escena>[_<etiqueta>].png (con antes, una fila por etiqueta)
import sys, json, os
from PIL import Image, ImageDraw
BASE = '/tmp/requiem-pruebas/familias'
et = sys.argv[1]
antes = next((a.split('=', 1)[1] for a in sys.argv[2:] if a.startswith('antes=')), None)
pedidas = [a for a in sys.argv[2:] if not a.startswith('antes=')]
POR = {
  'agarre': [0, 6, 10, 16, 24, 31, 34, 40], 'agarre2': [0, 8, 16, 26, 31, 34, 40, 50],
  'rearme': [4, 10, 40, 80, 100, 110, 118, 128], 'remate': [4, 20, 36, 44, 48, 52, 60, 80],
  'manada': [6, 14, 22, 30, 40, 55, 70, 95], 'llamada': [8, 14, 22, 30, 40, 55, 75, 100],
  'bruto': [2, 10, 20, 28, 36, 72, 85, 100], 'emboscada': [4, 20, 34, 40, 46, 52, 60, 80], 'aparecida': [0, 8, 14, 18, 22, 28, 40, 60],
}
def fila(e, esc, idx, w=360):
    d = f'{BASE}/{e}/{esc}'
    if not os.path.isdir(d): return None
    datos = json.load(open(f'{d}/datos.json'))
    ims = []
    for i in idx:
        f = f'{d}/f{i:03d}.png'
        if not os.path.exists(f): continue
        im = Image.open(f).convert('RGB'); im = im.resize((w, int(im.height * w / im.width)), Image.NEAREST)
        dr = ImageDraw.Draw(im); q = datos[i] if i < len(datos) else {}
        marcas = set()
        for m in q.get('m', []):
            for x in m[7:]:
                if x: marcas.add(str(x))
        txt = f"{e} t={q.get('t', 0):.2f} {q.get('agarre') or ''} {' '.join(sorted(marcas))}"
        dr.rectangle([0, 0, w, 14], fill=(0, 0, 0)); dr.text((3, 1), txt[:60], fill=(255, 230, 160))
        ims.append(im)
    if not ims: return None
    out = Image.new('RGB', (sum(i.width for i in ims) + 2 * (len(ims) - 1), ims[0].height), (20, 16, 12)); x = 0
    for im in ims: out.paste(im, (x, 0)); x += im.width + 2
    return out
escenas = [p.split(':')[0] for p in pedidas] or list(POR)
for p in (pedidas or list(POR)):
    esc, _, ii = p.partition(':'); idx = [int(v) for v in ii.split(',')] if ii else POR.get(esc, list(range(0, 80, 10)))
    filas = [f for f in ([fila(antes, esc, idx)] if antes else []) + [fila(et, esc, idx)] if f]
    if not filas: continue
    W = max(f.width for f in filas); out = Image.new('RGB', (W, sum(f.height for f in filas) + 4 * (len(filas) - 1)), (20, 16, 12)); y = 0
    for f in filas: out.paste(f, (0, y)); y += f.height + 4
    nom = f'{BASE}/lamina_{esc}_{et}.png'; out.save(nom); print(nom)
