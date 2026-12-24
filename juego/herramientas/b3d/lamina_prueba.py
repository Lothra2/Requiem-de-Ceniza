# lamina_prueba.py <carpeta de prueba.cjs> <grupo h|m> <id/accion> <salida.png> [esc] [cuadro viejo] : arriba el de siempre, abajo el nuevo, por rumbo
import sys, json, os
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from viejo import cuadro
D, G, clave, out = sys.argv[1:5]; esc = int(sys.argv[5]) if len(sys.argv) > 5 else 3; iv = int(sys.argv[6]) if len(sys.argv) > 6 else 0
meta = json.load(open(D + '/meta.json'))
dirs = []; [dirs.append(m['dir']) for m in meta if m['dir'] not in dirs]
C = 120
o = Image.new('RGBA', (C * len(dirs), C * 2), (52, 50, 56, 255))
for k, d in enumerate(dirs):
    try:
        v = cuadro(G, f'{clave}/{d}', iv).crop((80 - C // 2, 140 - int(C * 0.85), 80 + C // 2, 140 + int(C * 0.15))); o.paste(v, (k * C, 0), v)
    except Exception as e: print('sin viejo', e)
    i = [j for j, m in enumerate(meta) if m['dir'] == d][0]; m = meta[i]
    f = f'{D}/{d}_{i:03d}.png'
    if os.path.exists(f):
        n = Image.open(f).convert('RGBA'); px = k * C + C // 2 - m['ax']; py = C + int(C * 0.85) - m['ay']; o.paste(n, (px, py), n)
o.resize((o.width * esc, o.height * esc), Image.NEAREST).save(out)
