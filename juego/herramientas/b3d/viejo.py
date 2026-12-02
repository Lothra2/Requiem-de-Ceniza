# viejo.py <clave h|m> <id/accion/dir> <i> salida.png : saca un cuadro del sprite de siempre a un lienzo con el ancla en (80,140)
import sys, json
from PIL import Image
R = '/home/user/requiem-mov/juego/public/assets/'
_m = None
def man():
    global _m
    if _m is None: _m = json.load(open(R + 'manifiesto.json'))
    return _m
_cache = {}
def cuadro(grupo, clave, i, base=None):
    m = man(); f = m[grupo][clave][i]; a = m['atlas'][f[0]]
    p = (base or R) + a[0]
    if p not in _cache: _cache[p] = Image.open(p).convert('RGBA')
    im = _cache[p].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    o = Image.new('RGBA', (160, 160)); o.paste(im, (80 - f[5], 140 - f[6])); return o
if __name__ == '__main__':
    cuadro(sys.argv[1], sys.argv[2], int(sys.argv[3])).save(sys.argv[4])
