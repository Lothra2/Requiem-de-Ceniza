# Mide las fotos de t5602_luz_lugares.cjs: cuánta pantalla queda quemada en Cine y en Clásica, y arma las láminas. python3 t5602_mide.py <carpeta>
import glob, os, sys
import numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1]; r = []
zona = lambda m: m[40:300, :640]  # (sin el HUD de abajo ni los botones de la derecha)
for f in sorted(glob.glob(D + '/*_cine.jpg')):
    z = os.path.basename(f)[:-9]; g = f'{D}/{z}_clas.jpg'
    if not os.path.exists(g): continue
    a, b = (zona(np.asarray(Image.open(q).convert('RGB')).astype(float)) for q in (f, g)); q = lambda m: (m.max(-1) >= 250).mean() * 100
    r.append((z, q(a), q(b), a.mean(), b.mean()))
r.sort(key=lambda t: t[2] - t[1]); print('lugares', len(r))
for t in r[:10]: print(f'  {t[0]:16s} quemado: cine {t[1]:4.1f}  clásica {t[2]:4.1f}   claridad {t[3]:4.0f} / {t[4]:4.0f}')
d = [t[1] for t in r]; print('mediana %.1f, peor %.1f' % (np.median(d), max(d)))
r.sort(); W, H = 300, 139
for k in range(0, len(r), 49):
    p = r[k:k + 49]; o = Image.new('RGB', (7 * (W + 2), -(-len(p) // 7) * (H + 14))); dr = ImageDraw.Draw(o)
    for i, t in enumerate(p):
        x, y = (i % 7) * (W + 2), (i // 7) * (H + 14); o.paste(Image.open(f'{D}/{t[0]}_cine.jpg').convert('RGB').resize((W, H)), (x, y + 12)); dr.text((x + 2, y), f'{t[0]}  {t[1]:.1f}% ({t[2]:.1f})', fill=(230, 210, 170))
    o.save(f'{D}/lamina_{k // 49 + 1}.png')
sys.exit(1 if max(d) > 8 else 0)
