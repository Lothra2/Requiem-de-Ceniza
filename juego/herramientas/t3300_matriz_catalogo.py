# Catálogo compacto de las armas de la matriz del modo B (t3300_matriz_b.cjs): una celda por arma distinta que pinta el 3D
# (tipo, material, mango, gema y filo; el encanto y el nivel no cambian el 3D), en la clase que se pida, con dos cuadros
# (quieto de frente y el golpe) agrandados y su nombre corto. Uso: python3 t3300_matriz_catalogo.py <etiqueta> [clase] [tipos] [antes]
import json, os, sys, collections
from PIL import Image, ImageDraw
R = '/tmp/requiem-pruebas/matriz_b'
et = sys.argv[1]; clase = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] else 'berserker'
tipos = set(sys.argv[3].split(',')) if len(sys.argv) > 3 and sys.argv[3] else None
antes = sys.argv[4] if len(sys.argv) > 4 else None
K, W1, H1, COLS, FILAS = 2, 2 * 60, 2 * 112, 8, 7
d = json.load(open(f'{R}/{et}/celdas.json'))
sig = collections.OrderedDict()
for c in sorted(d, key=lambda c: (c.get('arma') or {}).get('tipo', '') + json.dumps(c.get('arma'), sort_keys=True)):
    if c['g'] not in ('armas', 'unicos') or not c.get('arma') or c.get('err'): continue
    a = c['arma']
    if tipos and a.get('tipo') not in tipos: continue
    k = json.dumps({x: a.get(x) for x in ('tipo', 'mat', 'mango', 'gema', 'filoMat')}, sort_keys=True)
    if c['clase'] == clase or (k not in sig): sig.setdefault(k, []).append(c)
celdas = []
for k, cs in sig.items():
    c = next((x for x in cs if x['clase'] == clase), cs[0]); celdas.append(c)
def cuadro(base, c, q):
    f = f'{base}/{c["g"]}/{c["nombre"]}__{q}.png'
    if not os.path.exists(f): return None
    im = Image.open(f).convert('RGBA'); return im.resize((im.width * K, im.height * K), Image.NEAREST)
CW, CH = 2 * W1, H1 + 22
alto = CH * (2 if antes else 1)
por = COLS * FILAS
for pg in range(0, len(celdas), por):
    lote = celdas[pg:pg + por]; filas = (len(lote) + COLS - 1) // COLS
    L = Image.new('RGB', (COLS * (CW + 4), filas * (alto + 4)), (20, 18, 16)); dr = ImageDraw.Draw(L)
    for i, c in enumerate(lote):
        x, y = (i % COLS) * (CW + 4), (i // COLS) * (alto + 4)
        for j, base in enumerate([f'{R}/{antes}', f'{R}/{et}'] if antes else [f'{R}/{et}']):
            yy = y + j * CH
            dr.rectangle([x, yy, x + CW, yy + H1], fill=(54, 50, 46) if j or not antes else (70, 44, 40))
            for q, qn in enumerate(['quieto_s', 'atacar_se']):
                im = cuadro(base, c, qn)
                if im: L.paste(im, (x + q * W1 + (W1 - im.width) // 2, yy + H1 - im.height), im)
            a = c['arma']
            dr.text((x + 2, yy + H1 + 1), c['nombre'][:30], fill=(240, 230, 200))
            dr.text((x + 2, yy + H1 + 11), f"{a.get('tipo')} {a.get('mat')}/{a.get('mango')}"[:32], fill=(170, 200, 230))
    sal = f'{R}/cat_{(antes + "_") if antes else ""}{et}_{clase}_{pg // por + 1}.png'
    L.save(sal); print(sal, len(lote))
