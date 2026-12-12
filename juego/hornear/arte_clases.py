"""El arte pintado de las ocho clases, en pixel: el óleo de Higgsfield (arte_clases_hf.py) recortado a 2:3, achicado a dos
tamaños (192 x 288 y 144 x 216: el juego elige el que a puntos enteros del aparato queda más cerca del tamaño de la lámina),
con los bordes deshechos en alfa tramado, una paleta corta por imagen (36 colores) y trama Bayer 4 x 4 solo donde el tono cambia
despacio, como retratos_jefes.py. Sin suavizar. Correr: python3 juego/hornear/arte_clases.py [carpeta de los png] [clase=archivo ...]
Sale en juego/public/assets/portada/clases/<clase>.webp y <clase>_m.webp, y en juego/public_prueba/mov/extra/portada/clases/."""
from PIL import Image
import numpy as np, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
SAL = [os.path.join(AQUI, '..', 'public', 'assets', 'portada', 'clases'), os.path.join(AQUI, '..', 'public_prueba', 'mov', 'extra', 'portada', 'clases')]
ORIG = sys.argv[1] if len(sys.argv) > 1 and '=' not in sys.argv[1] else '/tmp/requiem-pruebas/clases_hf'
CLASES = ['berserker', 'templario', 'arcanista', 'cazadora', 'nigromante', 'monje', 'druida', 'alquimista']
ELEGIDO = {c: c + '_0' for c in CLASES}
# (lo que se rehízo: el elegido de cada clase)
ELEGIDO.update({'monje': 'monje_1'})  # (el primero salía de piel clara: el monje del juego es moreno)
for a in sys.argv[1:]:
    if '=' in a: k, v = a.split('='); ELEGIDO[k] = v
# encuadre por clase sobre el original (0 a 1): arriba y alto del recorte, para que la cabeza no quede pegada al borde
ENCUADRE = {}
TAM = [('', 192, 288), ('_m', 144, 216)]
N = 36
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.47
for d in SAL: os.makedirs(d, exist_ok=True)
for cid, arch in ELEGIDO.items():
    p = os.path.join(ORIG, arch + '.png')
    if not os.path.exists(p): print(cid, 'falta', p); continue
    im0 = Image.open(p).convert('RGB'); cw, ch = im0.size
    top, alto = ENCUADRE.get(cid, (0.0, 1.0))
    for suf, W, H in TAM:
        im = im0.crop((0, int(ch * top), cw, int(ch * (top + alto))))
        iw, ih = im.size
        if iw / ih > W / H: nw = int(ih * W / H); im = im.crop(((iw - nw) // 2, 0, (iw - nw) // 2 + nw, ih))
        else: nh = int(iw * H / W); im = im.crop((0, 0, iw, nh))
        a = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255.0
        a = np.clip((a - 0.02) * 1.08, 0, 1) ** 0.86
        # los cuatro bordes se funden a negro (el de abajo más largo): la lámina flota en la penumbra de la fogata
        xx = np.linspace(0, 1, W)[None, :, None]; yy = np.linspace(0, 1, H)[:, None, None]
        f = np.clip(xx / 0.10, 0, 1) * np.clip((1 - xx) / 0.10, 0, 1) * np.clip(yy / 0.05, 0, 1) * np.clip((1 - yy) / 0.22, 0, 1) ** 1.2
        a = a * (0.3 + 0.7 * f) * 255
        # la paleta: los tonos de todo (N - NA) y aparte los del acento (lo más saturado y brillante: el cristal, el fuego verde,
        # la brasa de la Marca), que en una sola mediana se pierden porque ocupan poco
        NA = 7
        pal = Image.fromarray(a.astype(np.uint8)).quantize(colors=N - NA, method=Image.MEDIANCUT).getpalette()[: (N - NA) * 3]
        mx, mn = a.max(-1), a.min(-1); sat = (mx - mn) * (mx / 255.0)
        sel = a[sat >= np.percentile(sat, 98.5)]
        tira = Image.fromarray(sel.reshape(1, -1, 3).astype(np.uint8))
        pa = tira.quantize(colors=NA, method=Image.MEDIANCUT).getpalette()[: NA * 3]
        P = np.concatenate([np.array(pal, dtype=np.float32).reshape(N - NA, 3), np.array(pa, dtype=np.float32).reshape(NA, 3)])
        P[np.argmin(P.sum(1))] = 0
        gy, gx = np.mgrid[0:H, 0:W]
        lum = a.mean(-1); dy, dx = np.gradient(lum); borde = np.clip(np.hypot(dx, dy) / 14.0, 0, 1)
        a2 = a + (B[gy % 4, gx % 4] * 11.0 * (1 - borde))[..., None]
        dd = ((a2[:, :, None, :] - P[None, None, :, :]) ** 2).sum(-1)
        rgb = P[dd.argmin(-1)].astype(np.uint8)
        # el borde no es un rectángulo negro: se deshace en la penumbra con alfa de un bit tramado (Bayer), como pixel de verdad
        al = (f[..., 0] > (B[gy % 4, gx % 4] + 0.5) * 0.94 + 0.03).astype(np.uint8) * 255
        out = Image.fromarray(np.dstack([rgb, al]), 'RGBA')
        for d in SAL: out.save(os.path.join(d, cid + suf + '.webp'), lossless=True)
        print(cid + suf, 'ok', os.path.getsize(os.path.join(SAL[0], cid + suf + '.webp')), 'bytes')
