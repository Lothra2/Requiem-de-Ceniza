# t3201_suelo_sprite.py: lo plano de cada pieza (el disco de tierra, la sombra horneada, la alfombra) para el orden de pintado.
# Lee el alto de cada punto del gemelo _h del atlas (canal rojo: unidades sobre el piso) y escribe, para cada pieza de dos
# celdas o más con algo plano a la vista, por cada columna de 8 puntos del primer cuadro, la fila más baja que todavía es alta:
# lo de abajo de esa fila es piso y escena.ts lo pinta con lo plano (nunca tapa un cuerpo). Va en texto: dos letras en base 64 (0-9a-zA-Z-_)
# por columna con la fila + 1 (00: la columna es toda piso).
# Uso: python3 juego/herramientas/t3201_suelo_sprite.py   (después de hornear, junto con t1013_cajas.mjs)
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..')
A = os.path.join(R, 'public/assets/')
man = json.load(open(A + 'manifiesto.json'))
PISO = 4.5  # unidades: el disco de tierra mide 1,6 de grueso, las piedras sueltas del suelo hasta 3
COL = 8
B36 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
cache = {}
def img(n):
    if n not in cache:
        f = man['rel'].get(n)
        cache[n] = Image.open(A + f[0]).convert('RGBA') if f else None
    return cache[n]
out, n_obj, n_pix = {}, 0, 0
# (25 dic 2026: un cadáver, una horca o una caravana tiene varias caras y cada una su dibujo: `id|v~n`, la n de `caras`. Antes todas iban con los datos de la primera)
def cuadros():
    for k, m in man['o'].items():
        if m.get('plano') or not m.get('f'): continue
        yield k, m, m['f'][0]
        for i, c in enumerate(m.get('caras') or []):
            if i % (m.get('cn') or 1) == 0: yield f'{k}~{i}', m, c
for k, m, fr in cuadros():
    hu = m.get('hu') or [1, 1]
    if hu[0] * hu[1] < 2: continue
    a, x, y, w, h = fr[0], fr[1], fr[2], fr[3], fr[4]
    H = img(a + '_h'); C = cache.get('c:' + a)
    if H is None: continue
    if C is None:
        f = man['atlas'][a][0]; C = cache['c:' + a] = Image.open(A + f).convert('RGBA')
    hp = H.crop((x, y, x + w, y + h)).load(); cp = C.crop((x, y, x + w, y + h)).load()
    cols, suelo = [], 0
    for c0 in range(0, w, COL):
        L = -1
        for cx in range(c0, min(w, c0 + COL)):
            for ry in range(h - 1, -1, -1):
                if cp[cx, ry][3] > 40 and hp[cx, ry][0] + hp[cx, ry][1] / 255 > PISO: L = max(L, ry); break
        cols.append(L)
        for cx in range(c0, min(w, c0 + COL)):
            for ry in range(L + 1, h):
                if cp[cx, ry][3] > 40: suelo += 1
    if suelo < 60: continue
    out[k] = ''.join(B36[(L + 1) // 64] + B36[(L + 1) % 64] for L in cols); n_obj += 1; n_pix += suelo
json.dump(out, open(os.path.join(R, 'src/mundo/suelo_sprite.json'), 'w'), separators=(',', ':'))
print('piezas con piso', n_obj, 'puntos de piso', n_pix, 'bytes', os.path.getsize(os.path.join(R, 'src/mundo/suelo_sprite.json')))
