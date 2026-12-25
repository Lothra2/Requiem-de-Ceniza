#!/usr/bin/env python3
"""El relieve (`_n`) y el alto (`_h`) de cada lámina tienen que llevar la transparencia de su dibujo: 255 donde está la pieza, 128 donde arde, 0 en lo demás. Las de los fuegos y las de las piezas sin su
plato de tierra se guardaban sin ella y, con la luz avanzada (la del teléfono y los PC con tarjeta), cada una llevaba un rectángulo oscuro alrededor (25 dic 2026).
Y el alto va siempre SIN pérdida: lleva el entero en el rojo y la fracción en el verde, y comprimido como foto salía revuelto y rayaba a todos los cuerpos (b3d/alto_sano.py).
   python3 juego/herramientas/t5196_relieves.py [rapido]      (rapido: solo mira el encabezado de cada archivo; entero, un minuto y medio, compara punto por punto con el dibujo)"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); Image.MAX_IMAGE_PIXELS = None
def con_perdida(f):
    b = open(f, 'rb').read(64 * 1024); i = 12
    while i + 8 <= len(b):
        if b[i:i + 4] == b'VP8 ': return True
        if b[i:i + 4] == b'VP8L': return False
        k = int.from_bytes(b[i + 4:i + 8], 'little'); i += 8 + k + (k & 1)
        if i >= len(b):  # (el trozo de la transparencia es largo: se salta hasta el que sigue)
            with open(f, 'rb') as h: h.seek(i); return h.read(4) == b'VP8 '
    return False
def mira(t):
    R, n, f, c, rapido = t
    if not os.path.exists(R + f): return (n, 'no esta ' + f)
    if n.endswith('_h') and con_perdida(R + f): return (n, 'alto con pérdida')
    im = Image.open(R + f)
    if 'A' not in im.getbands(): return (n, 'sin transparencia')
    if rapido or not c or not os.path.exists(R + c): return None
    a = np.asarray(im.convert('RGBA'))[..., 3] > 60; d = np.asarray(Image.open(R + c).convert('RGBA'))[..., 3]
    if a.shape != d.shape: return (n, f'mide {a.shape} y el dibujo {d.shape}')
    # (lo que falta va con la luz de siempre y no hace daño; lo que sobra es relieve donde no hay dibujo: un poco viene de hojas y mugre sacadas después)
    sobra = int((a & (d == 0)).sum()); falta = int((~a & (d == 255)).sum()); hay = max(1, int((d == 255).sum())); return (n, f'sobra {sobra} falta {falta} de {hay}') if sobra > 0.03 * hay + 400 else None
if __name__ == '__main__':
    rapido = 'rapido' in sys.argv; mal = 0
    for R in (os.path.join(AQUI, '../public/assets/'), os.path.join(AQUI, '../public_prueba/mov/extra/'), os.path.join(AQUI, '../public_prueba/mov/b/')):
        m = json.load(open(R + 'manifiesto.json')); L = [(R, n, v[0], (m['atlas'].get(n[:-2]) or [None])[0], rapido) for n, v in m['rel'].items()]
        with ProcessPoolExecutor(3) as ex: q = [r for r in ex.map(mira, L, chunksize=8) if r]
        mal += len(q); print(os.path.relpath(R, AQUI), len(L), 'relieves', len(q), 'mal', q[:8])
    print('MAL' if mal else 'OK'); sys.exit(1 if mal else 0)
