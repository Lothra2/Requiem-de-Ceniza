# Láminas de la matriz del equipo en el modo B (t3300_matriz_b.cjs): una por grupo (en páginas), cada celda con sus tres cuadros
# (quieto de frente, el golpe, quieto de espaldas) agrandados sin suavizar y su nombre.
# Uso: python3 t3300_matriz_lamina.py <etiqueta> [grupos] [antes]   (con antes: cada celda lleva arriba la de la otra etiqueta)
import json, os, sys
from PIL import Image, ImageDraw
R = '/tmp/requiem-pruebas/matriz_b'
et = sys.argv[1]
grupos = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else None
antes = sys.argv[3] if len(sys.argv) > 3 else None
SOLO = set(os.environ['SOLO'].split(',')) if os.environ.get('SOLO') else None
K, CW, CH, COLS, FILAS = 2, 3 * 2 * 62, 2 * 116 + 14, 4, 6
CUAD = ['quieto_s', 'atacar_se', 'quieto_no']
# las celdas que el 3D pinta igual (el mismo equipo del B en la misma clase) van una sola vez (DUP=1 todas)
UNICAS = None
if not os.environ.get('DUP') and os.path.exists(f'{R}/{et}/celdas.json'):
    UNICAS, vistas = set(), set()
    for c in json.load(open(f'{R}/{et}/celdas.json')):
        if c.get('err'): continue
        k = (c['g'], c['clase'], json.dumps({x: c.get(x) for x in ['arma', 'izq', 'torso', 'cabeza', 'manos', 'pies', 'cinturon']}, sort_keys=True))
        if k not in vistas: vistas.add(k); UNICAS.add(c['nombre'])
def celdas(g):
    d = f'{R}/{et}/{g}'
    ns = sorted({f.split('__')[0] for f in os.listdir(d) if f.endswith('.png')})
    return [n for n in ns if (not SOLO or n in SOLO) and (UNICAS is None or n in UNICAS)]
def tira(base, g, n):
    im = Image.new('RGB', (CW, 2 * 116), (52, 48, 44))
    for i, c in enumerate(CUAD):
        f = f'{base}/{g}/{n}__{c}.png'
        if not os.path.exists(f): continue
        q = Image.open(f).convert('RGBA'); q = q.resize((q.width * K, q.height * K), Image.NEAREST)
        x0 = i * 2 * 62 + (2 * 62 - q.width) // 2; y0 = 2 * 116 - q.height - 2
        im.paste(q, (x0, max(-q.height, y0)), q)
    return im
for g in grupos or sorted(os.listdir(f'{R}/{et}')):
    if not os.path.isdir(f'{R}/{et}/{g}'): continue
    ns = celdas(g); alto = CH * (2 if antes else 1)
    por = COLS * FILAS
    for pg in range(0, len(ns), por):
        lote = ns[pg:pg + por]; filas = (len(lote) + COLS - 1) // COLS
        L = Image.new('RGB', (COLS * (CW + 6), filas * (alto + 6)), (20, 18, 16)); dr = ImageDraw.Draw(L)
        for k, n in enumerate(lote):
            x, y = (k % COLS) * (CW + 6), (k // COLS) * (alto + 6)
            yy = y
            if antes:
                L.paste(tira(f'{R}/{antes}', g, n), (x, yy)); dr.text((x + 3, yy + 2), 'ANTES', fill=(255, 140, 120)); yy += CH
            L.paste(tira(f'{R}/{et}', g, n), (x, yy))
            dr.rectangle([x, yy + 2 * 116, x + CW, yy + CH], fill=(10, 10, 10)); dr.text((x + 3, yy + 2 * 116 + 1), n, fill=(240, 230, 200))
        sal = f'{R}/lamina_{et}_{g}_{pg // por + 1}.png' if not antes else f'{R}/lamina_{antes}_{et}_{g}_{pg // por + 1}.png'
        L.save(sal); print(sal, len(lote))
