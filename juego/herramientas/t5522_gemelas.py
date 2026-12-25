# (25 dic 2026) Las piezas con fuego vivo se pintan con su gemela sin llama (`lu_<pieza>`). Si la pieza se vuelve a esculpir y la gemela no, el juego sigue mostrando la vieja: pasó con el árbol quemado.
# Compara las dos siluetas (sin la sombra) con el ancla en el mismo punto y dice cuánto de la gemela cae dentro de la pieza (la llama solo está en la pieza). Las fogatas de `lenas.ts` son otras a propósito y no
# cuentan; las velas sueltas, tan chicas que la mecha pesa, tampoco. Sale con 1 si alguna baja del piso.
#   python3 juego/herramientas/t5522_gemelas.py [piso, por omisión 0.8] [lamina.png: las peores, pieza y gemela]
import json, re, sys
import numpy as np
from PIL import Image
A = 'juego/public/assets/'; m = json.load(open(A + 'manifiesto.json')); PISO = float(sys.argv[1]) if len(sys.argv) > 1 else 0.8; C = {}
APARTE = set(re.findall(r"\{ de: '([a-z0-9_]+)', hacer", open('juego/hornear/lumbre/lenas.ts').read())) | {'mue_velas'}
def spr(k):
    q = m['o'].get(k)
    if not q or not q.get('f'): return None
    a, x, y, w, h, ax, ay = q['f'][0][:7]
    if a not in C: C[a] = Image.open(A + m['atlas'][a][0]).convert('RGBA')
    return C[a].crop((x, y, x + w, y + h)), ax, ay
R = []
for k in sorted(m['o']):
    if not k.startswith('lu_') or k.split('|')[0].endswith('_d') or k[3:].split('|')[0] in APARTE: continue
    a, b = spr(k[3:]), spr(k)
    if not a: R.append((-1, k[3:], 'sin pieza')); continue
    ax, ay = max(a[1], b[1]), max(a[2], b[2]); w = max(a[0].size[0] - a[1], b[0].size[0] - b[1]) + ax; h = max(a[0].size[1] - a[2], b[0].size[1] - b[2]) + ay; M = []
    for im, x, y in (a, b): z = np.zeros((h, w), bool); q = np.asarray(im)[..., 3] > 200; z[ay - y:ay - y + q.shape[0], ax - x:ax - x + q.shape[1]] = q; M.append(z)
    dentro = float((M[0] & M[1]).sum() / max(1, M[1].sum())); R.append((round(dentro, 3), k[3:], f'pieza {int(M[0].sum())} gemela {int(M[1].sum())}'))
R.sort(); malos = [r for r in R if r[0] < PISO]; print(len(R), 'gemelas,', len(malos), 'por debajo de', PISO)
for r in (malos or R[:5]): print(*r)
if len(sys.argv) > 2 and malos:
    ims = []
    for _, k, _ in malos[:24]:
        for q in (k, 'lu_' + k):
            s = spr(q)
            if s: bg = Image.new('RGBA', s[0].size, (60, 66, 80, 255)); bg.alpha_composite(s[0]); g = bg.convert('RGB'); e = min(1, 220 / max(g.size)); ims.append(g.resize((max(1, int(g.size[0] * e)), max(1, int(g.size[1] * e)))))
    o = Image.new('RGB', (8 * 230, ((len(ims) + 7) // 8) * 230))
    for i, g in enumerate(ims): o.paste(g, ((i % 8) * 230, (i // 8) * 230))
    o.save(sys.argv[2])
sys.exit(1 if malos else 0)
