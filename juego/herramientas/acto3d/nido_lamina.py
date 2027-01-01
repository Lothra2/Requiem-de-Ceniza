# nido_lamina.py <nido.json> <salida.png> [limpia]: el Nido visto de arriba, con sus cinco alturas, sus hilos de punta a punta y sus nombres (lo escribe nido_plano.mjs). Lo escondido no se dibuja: es de los que miran.
#   dorado, lo que sostiene algo; rojo, lo que caza en la otra punta; verde, lo que respira; gris, lo flojo. Con `limpia`, sin los hilos.
import json, sys, math
from PIL import Image, ImageDraw, ImageFont
import numpy as np
d = json.load(open(sys.argv[1])); W, H = d['W'], d['H']; E = 6; limpia = len(sys.argv) > 3
cel = np.array(d['cel']).reshape(H, W); al = np.array(d['alto']).reshape(H, W); ab = np.array(d['ab']).reshape(H, W); se = np.array(d['seda']).reshape(H, W); es = np.array(d['esc']).reshape(H, W)
col = {0: (196, 182, 156), -6: (160, 140, 128), -12: (124, 108, 122), -18: (92, 82, 112), -24: (148, 100, 84)}
im = np.zeros((H, W, 3), float); im[:] = (20, 18, 24)
ks = sorted(col)
for y in range(H):
    for x in range(W):
        h = max(-24, min(0, al[y, x])); a = max([k for k in ks if k <= h], default=-24); b = min([k for k in ks if k >= h], default=0); f = 0 if a == b else (h - a) / (b - a); c = [col[a][i] * (1 - f) + col[b][i] * f for i in range(3)]
        if cel[y, x] == 1: im[y, x] = c if ab[y, x] else [v * 0.72 for v in c]
        elif cel[y, x] == 5: im[y, x] = [v * 0.42 for v in c]
        elif cel[y, x] == 3: im[y, x] = (6, 5, 10)
        if se[y, x]: im[y, x] = (226, 222, 236) if se[y, x] < 100 else (190, 140, 84)
        if es[y, x]: im[y, x] = (204, 198, 222)
g = np.clip(im, 0, 255).astype('uint8'); img = Image.fromarray(g).resize((W * E, H * E), Image.NEAREST).convert('RGB'); D = ImageDraw.Draw(img, 'RGBA')
def fu(t):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', t)
    except Exception: return ImageFont.load_default()
q = lambda p: (p[0] * E, p[1] * E); dot = lambda p, r, c: D.ellipse([p[0] * E - r, p[1] * E - r, p[0] * E + r, p[1] * E + r], fill=c, outline=(0, 0, 0, 200))
for t in d['telas']: D.ellipse([(t['x'] - t['r']) * E, (t['y'] - t['r']) * E, (t['x'] + t['r']) * E, (t['y'] + t['r']) * E], outline=(255, 255, 255, 90), width=2)
if not limpia:
    C = {'arana': (236, 62, 50, 255), 'gente': (96, 226, 130, 255), 'peso': (250, 200, 90, 255), 'flojo': (150, 150, 160, 255)}
    for h in d['hilos']:
        L = [q(p) for p in h['L']]; D.line(L, fill=(0, 0, 0, 170), width=5); D.line(L, fill=C[h['que']], width=3); dot(h['L'][0], 5, C[h['que']]); D.rectangle([L[-1][0] - 4, L[-1][1] - 4, L[-1][0] + 4, L[-1][1] + 4], fill=C[h['que']])
for c in d['cortinas']:
    a = math.radians(c['g']); n = (-math.sin(a), math.cos(a)); D.line([q((c['x'] - n[0] * c['an'], c['y'] - n[1] * c['an'])), q((c['x'] + n[0] * c['an'], c['y'] + n[1] * c['an']))], fill=(255, 120, 200, 255), width=6)
for p in d['peleas']: dot(p, 4 + p[3] * 0.5, (150, 20, 24, 190) if not p[4] else (90, 20, 24, 150))
for c in d['cofres']: D.rectangle([c[0] * E - 5, c[1] * E - 5, c[0] * E + 7, c[1] * E + 5], fill=(255, 214, 90, 255), outline=(0, 0, 0))
for f in d['figuras']: dot((f['x'], f['y']), 8, (255, 255, 255, 255)); D.text((f['x'] * E - 4, f['y'] * E - 8), str(f['paso']), fill=(0, 0, 0), font=fu(13))
for k in d['clavijas']: dot((k['x'], k['y']), 6, (255, 255, 255, 255))
dot(d['tunde'], 7, (96, 226, 130, 255)); f = fu(15)
for (x, y, n, pa) in d['lugares']:
    w = D.textlength(n, font=f); X, Y = x * E - w / 2, y * E + 12; D.rectangle([X - 3, Y - 1, X + w + 3, Y + 18], fill=(0, 0, 0, 170)); D.text((X, Y), n, fill=(255, 246, 224), font=f)
print(img.size); k = 900 / img.size[0]; img.save(sys.argv[2]); img.resize((900, int(img.size[1] * k)), Image.LANCZOS).save(sys.argv[2].replace('.png', '_900.png'))
