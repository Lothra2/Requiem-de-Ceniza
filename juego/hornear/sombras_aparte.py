#!/usr/bin/env python3
"""(25 dic 2026) La sombra de lo grande, en su propia lámina. Cada pieza trae su sombra de piso pegada al dibujo, y la de un monumento o un hito mide media pantalla: se pintaba encima de lo que tuviera al
lado (la de los pilonos y los colosos, sobre el sol caído), dos sombras vecinas se sumaban, y como cerca de un cuerpo la pieza se parte en tiras, unas columnas de esa sombra iban debajo y otras encima:
rectángulos oscuros que caminaban con el héroe. Acá se saca del dibujo (son los puntos del color exacto que pone render.ts, 8 6 12 con transparencia) y se guarda en `som_<pieza>|<variante>`, ya pasada a
cuánta luz queda: el juego la pega con las de los cuerpos en la capa única del piso (render/capa_sombras.ts), donde manda la más oscura y ninguna cae sobre lo que está de pie.
Repetirlo no cambia nada: la pieza que ya no trae sombra conserva la lámina que tenía. Lo llama despues.sh.
  python3 juego/hornear/sombras_aparte.py [ver]"""
import glob, hashlib, json, os, re, sys
import numpy as np
from PIL import Image
A = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets')) + '/'; M = json.load(open(A + 'manifiesto.json')); O, AT = M['o'], M['atlas']; VER = sys.argv[1:] == ['ver']
GRANDE = re.compile(r'^(lu_)?(mon_(sol|yh|yhuantl|hr|hrim|fr|fragua|ys|ysmeral|es|escalera)_|acto_hito\|)'); LADO = 2048
hojas, tocadas, som = {}, set(), {}
def hoja(a):
    if a not in hojas: hojas[a] = np.array(Image.open(A + AT[a][0]).convert('RGBA'))
    return hojas[a]
def luz(al):
    """Cuánta luz queda con esa sombra: lo azul se va menos, como en la de los cuerpos (`queda` en capa_sombras.ts)."""
    a = al.astype(float) / 255; r = np.zeros((*al.shape, 4), np.uint8)
    for i, k in enumerate((1, .985, .93)): r[..., i] = np.round(255 * (1 - a * k))
    r[..., 3] = np.where(al > 0, 255, 0); r[al == 0] = 0; return r
for k in sorted(O):
    if not GRANDE.match(k) or O[k].get('plano'): continue
    for n, q in enumerate(O[k]['f'] + (O[k].get('caras') or [])):
        x, y, w, h = map(int, q[1:5]); c = hoja(q[0])[y:y + h, x:x + w]; al = c[..., 3]; S = (al > 0) & (al < 250) & (c[..., 0] == 8) & (c[..., 1] == 6) & (c[..., 2] == 12)
        if not S.any(): continue
        if n == 0 and not k.startswith('lu_') and S.sum() > 40:
            ys, xs = np.nonzero(S); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; som[k] = (luz(np.where(S, al, 0)[y0:y1, x0:x1]), int(q[5]) - int(x0), int(q[6]) - int(y0))
        c[S] = 0; tocadas.add(q[0])
nuevas = len(som)
for k, e in O.items():  # (las que ya estaban aparte y no se volvieron a hornear)
    b = k[4:]
    if k.startswith('som_') and b not in som and b in O: q = e['f'][0]; x, y, w, h = map(int, q[1:5]); som[b] = (hoja(q[0])[y:y + h, x:x + w].copy(), int(q[5]), int(q[6]))
if not tocadas: print('sombras aparte: nada nuevo,', len(som), 'guardadas'); sys.exit()  # (las gemelas sin llama vuelven con su sombra cada vez que se empacan los fuegos)
# ---- la hoja nueva
L = sorted(som, key=lambda k: (-som[k][0].shape[0], k)); pos, alt, x, y, fila = {}, [0], 0, 0, 0
for k in L:
    h, w = som[k][0].shape[:2]
    if x + w > LADO: x, y, fila = 0, y + fila + 1, 0
    if y + h > LADO: alt.append(0); x = y = fila = 0
    pos[k] = (len(alt) - 1, x, y); fila = max(fila, h); x += w + 1; alt[-1] = max(alt[-1], y + h)
im = [np.zeros((h, LADO, 4), np.uint8) for h in alt]
for k in L: n, x, y = pos[k]; s = som[k][0]; im[n][y:y + s.shape[0], x:x + s.shape[1]] = s
print('sombras aparte:', nuevas, 'nuevas de', len(som), '| hojas', alt, '| hojas limpias', len(tocadas), '| MB abiertos', round(sum(s[0].size for s in som.values()) / 1e6, 1))
if VER: sys.exit()
viejas = {AT.pop(a)[0] for a in [a for a in AT if a.startswith('o_sombras_')]}
for k in [k for k in O if k.startswith('som_')]: del O[k]
for n, h in enumerate(im): f = f'o_sombras_{n}_{hashlib.sha1(h.tobytes()).hexdigest()[:8]}.webp'; Image.fromarray(h).save(A + f, lossless=True, quality=100, method=5, exact=True); AT[f'o_sombras_{n}'] = [f, LADO, h.shape[0]]; viejas.discard(f)
for a in sorted(tocadas): Image.fromarray(hojas[a]).save(A + AT[a][0], lossless=True, quality=100, method=5, exact=True)
for k in L: n, x, y = pos[k]; s = som[k]; O['som_' + k] = {'f': [[f'o_sombras_{n}', x, y, s[0].shape[1], s[0].shape[0], s[1], s[2]]], 't': 1, 'hu': O[k].get('hu', [1, 1]), 'b': 0, 'tema': 'sombra', 'luz': 0, 'plano': 1}
json.dump(M, open(A + 'manifiesto.json', 'w'), separators=(',', ':'))
for f in viejas: os.path.exists(A + f) and os.remove(A + f)
