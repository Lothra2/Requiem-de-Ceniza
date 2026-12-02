# Láminas de las bestias del B: el sprite de siempre (arriba) y el nuevo (abajo), con el ancla en el mismo sitio, a la
# medida de cada bestia (las grandes no entran en el lienzo de 160 de lamina_b.py).
#   python3 lamina_bestias.py acciones <id> <dir> <salida.png> [esc] [acc,acc]   cada acción, todos sus cuadros, en un rumbo
#   python3 lamina_bestias.py rumbos <id> <acc> <cuadro> <salida.png> [esc]       los 8 rumbos de un cuadro
#   CUADROS_ANTES=<carpeta> python3 lamina_bestias.py compara <id> <acc> <dir> <salida.png> [esc]   el de siempre, el B de antes y el de ahora
#   python3 lamina_bestias.py todos <acc> <dir> <cuadro> <salida.png> [esc] [ids]  muchas bestias lado a lado (nuevo abajo)
import sys, json, os
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from viejo import man, R
CUADROS = os.environ.get('CUADROS_B', '/tmp/requiem-pruebas/b/cuadros')
DIRS = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se']
FONDO = (46, 44, 50, 255)
_cache = {}
IDS = ['thor_0', 'thor_1', 'thor_2', 'thor_3', 'thor_4', 'thor_5', 'lobo_sombrio', 'lobo_druida', 'oso_pardo', 'perro_infernal', 'jabali_demonio', 'arana_cueva', 'arana_reina', 'escorpion_gigante', 'cangrejo_cripta', 'cangrejo_relicario', 'gusano_de_arena', 'murcielago_gigante', 'dragon_oseo', 'mano_dorada', 'golem_de_piedra', 'gargola']

def viejo(clave, i):
    m = man(); l = m['m'].get(clave)
    if not l: return None
    f = l[min(i, len(l) - 1)]; a = m['atlas'][f[0]]; p = R + a[0]
    if p not in _cache: _cache[p] = Image.open(p).convert('RGBA')
    return _cache[p].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), f[5], f[6]

def nuevo(id_, acc, d, i, base=None):
    base = base or CUADROS
    c = json.load(open(f'{base}/{id_}/meta.json'))['acc'][acc][d][i]
    if not c['f']: return None
    return Image.open(f"{base}/{id_}/{c['f']}").convert('RGBA'), c['ax'], c['ay']

def medida(lista):
    l = [x for x in lista if x]
    L = max([ax for _, ax, _ in l] + [im.width - ax for im, ax, _ in l]) + 8
    U = max(ay for _, _, ay in l) + 8; D = max(im.height - ay for im, _, ay in l) + 8
    return 2 * L, U + D, L, U

def pegar(o, x, y, c, C, CY):
    if c: im, ax, ay = c; o.paste(im, (x + C // 2 - ax, y + CY - ay), im)

modo = sys.argv[1]
if modo == 'compara':
    id_, a, d, out = sys.argv[2:6]; esc = int(sys.argv[6]) if len(sys.argv) > 6 else 3
    n = len(json.load(open(f'{CUADROS}/{id_}/meta.json'))['acc'][a][d])
    filas = [[viejo(f'{id_}/{a}/{d}', i) for i in range(n)], [nuevo(id_, a, d, i, os.environ['CUADROS_ANTES']) for i in range(n)], [nuevo(id_, a, d, i) for i in range(n)]]
    C, H, L, U = medida([c for f in filas for c in f])
    o = Image.new('RGBA', (n * C, H * 3), FONDO)
    for r, f in enumerate(filas):
        for k, c in enumerate(f): pegar(o, k * C, r * H, c, C, U)
    o.resize((o.width * esc, o.height * esc), Image.NEAREST).save(out); sys.exit(0)
if modo in ('acciones', 'rumbos'):
    if modo == 'acciones':
        id_, d, out = sys.argv[2:5]; esc = int(sys.argv[5]) if len(sys.argv) > 5 else 2
        meta = json.load(open(f'{CUADROS}/{id_}/meta.json')); accs = sys.argv[6].split(',') if len(sys.argv) > 6 else list(meta['acc'].keys())
        filas = []
        for a in accs:
            n = len(meta['acc'][a][d]); filas.append([viejo(f'{id_}/{a}/{d}', i) for i in range(n)]); filas.append([nuevo(id_, a, d, i) for i in range(n)])
    else:
        id_, a, i, out = sys.argv[2:6]; i = int(i); esc = int(sys.argv[6]) if len(sys.argv) > 6 else 2
        filas = [[viejo(f'{id_}/{a}/{d}', i) for d in DIRS], [nuevo(id_, a, d, i) for d in DIRS]]
    C, H, L, U = medida([c for f in filas for c in f])
    o = Image.new('RGBA', (max(len(f) for f in filas) * C, H * len(filas)), FONDO)
    for r, f in enumerate(filas):
        for k, c in enumerate(f): pegar(o, k * C, r * H, c, C, U)
    o.resize((o.width * esc, o.height * esc), Image.NEAREST).save(out)
else:
    a, d, i, out = sys.argv[2:6]; i = int(i); esc = int(sys.argv[6]) if len(sys.argv) > 6 else 2
    ids = sys.argv[7].split(',') if len(sys.argv) > 7 else IDS
    col = []
    for id_ in ids:
        try: col.append((viejo(f'{id_}/{a}/{d}', i), nuevo(id_, a, d, i)))
        except Exception: pass
    xs = []; x = 0
    for v, n in col:
        C, H, L, U = medida([v, n]); xs.append((x, C, H, L, U)); x += C
    Hm = max(h for _, _, h, _, _ in xs); Um = max(u for *_, u in xs)
    o = Image.new('RGBA', (x, 2 * Hm), FONDO)
    for (v, n), (x0, C, H, L, U) in zip(col, xs): pegar(o, x0, Um - U, v, 2 * L, U); pegar(o, x0, Hm + Um - U, n, 2 * L, U)
    o.resize((o.width * esc, o.height * esc), Image.NEAREST).save(out)
