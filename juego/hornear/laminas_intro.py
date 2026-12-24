"""Las láminas del prólogo de la intro en pixel (ui/intro_laminas.ts): el óleo de Higgsfield (laminas_intro_hf.py) achicado a
480 x 270 con una paleta corta propia de 48 colores (la mayoría de la imagen y unos pocos del acento de brasa, lo más saturado y
caliente, que en una sola mediana se perdía) y trama Bayer 4 x 4 solo donde el tono cambia despacio (humo, cielo, niebla); en los
cantos el color justo. Sin pérdida, sin suavizar: el juego la pega a puntos enteros.
Correr: python3 juego/hornear/laminas_intro.py [n=k,...]  (por omisión la _0 de cada una; p. ej. 1=1 usa lamina_1_1.png)."""
from PIL import Image
import numpy as np, os, sys, shutil
SRC = '/tmp/requiem-pruebas/intro_hf'
R = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'portada', 'intro')
P2 = os.path.join(os.path.dirname(__file__), '..', 'public_prueba', 'mov', 'extra', 'portada', 'intro')
W, H, N, NA = 480, 270, 48, 8
AMP = float(os.environ.get("AMP", 18))
KM = int(os.environ.get("KM", 4))
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.47
cual = {int(a.split('=')[0]): int(a.split('=')[1]) for a in (sys.argv[1].split(',') if len(sys.argv) > 1 else [])}
os.makedirs(R, exist_ok=True); os.makedirs(P2, exist_ok=True)
for n in range(1, 6):
    f = f'{SRC}/lamina_{n}_{cual.get(n, 0)}.png'
    if not os.path.exists(f): print(n, 'falta', f); continue
    im = Image.open(f).convert('RGB')
    cw, ch = im.size; r = 16 / 9
    if cw / ch > r: nw = int(ch * r); im = im.crop(((cw - nw) // 2, 0, (cw - nw) // 2 + nw, ch))
    else: nh = int(cw / r); im = im.crop((0, (ch - nh) // 2, cw, (ch - nh) // 2 + nh))
    im = im.resize((W, H), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    # los medios un poco arriba (el óleo es muy oscuro y la trama lo volvía barro), lo negro sigue negro y la luz no se quema
    a = np.clip((a - 4) * 1.06, 0, 255) / 255.0
    a = np.clip(255 * (a ** 0.84) * (1.0 + 0.08 * a), 0, 255)
    # la paleta: 40 de la imagen entera y 8 del acento (lo caliente y saturado, la brasa)
    q = Image.fromarray(a.astype(np.uint8))
    base = np.array(q.quantize(colors=N - NA, method=Image.MEDIANCUT, kmeans=KM).getpalette()[: (N - NA) * 3], dtype=np.float32).reshape(-1, 3)
    mx, mn = a.max(-1), a.min(-1); sat = (mx - mn) / (mx + 1)
    calido = (a[..., 0] > a[..., 2] + 30) & (sat > 0.45) & (mx > 90)
    pts = a[calido]
    if len(pts) > 40:
        acento = Image.fromarray(pts.reshape(1, -1, 3).astype(np.uint8)).quantize(colors=NA, method=Image.MEDIANCUT).getpalette()[: NA * 3]
        P = np.concatenate([base, np.array(acento, dtype=np.float32).reshape(-1, 3)])
    else: P = base
    yy, xx = np.mgrid[0:H, 0:W]
    lum = a.mean(-1); gy, gx = np.gradient(lum); borde = np.clip(np.hypot(gx, gy) / 12.0, 0, 1)
    a2 = a + (B[yy % 4, xx % 4] * AMP * (1 - borde))[..., None]
    d = ((a2[:, :, None, :] - P[None, None, :, :]) ** 2).sum(-1)
    out = Image.fromarray(P[d.argmin(-1)].astype(np.uint8))
    dst = os.path.join(R, f'lamina_{n}.webp'); out.save(dst, lossless=True); shutil.copy(dst, os.path.join(P2, f'lamina_{n}.webp'))
    print(n, f, os.path.getsize(dst) // 1024, 'KB', len(P), 'colores')
