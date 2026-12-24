"""Los retratos de los siete jefes de acto, en pixel: el óleo de Higgsfield (retratos_jefes_hf.py) achicado a 240 x 360, con
el lado derecho y el pie fundidos a negro (por ahí entra el nombre), una paleta corta sacada de cada retrato (40 colores) y
trama Bayer 4 x 4 solo donde el tono cambia despacio, como juego/hornear/cargas.py. Sin suavizar: el juego lo agranda a
puntos enteros. Correr: python3 juego/hornear/retratos_jefes.py [carpeta de los png] (unos segundos).
Sale en juego/public/assets/portada/jefes/<id>.webp y en juego/public_prueba/mov/extra/portada/jefes/ (la prueba lee de ahí)."""
from PIL import Image
import numpy as np, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
SAL = [os.path.join(AQUI, '..', 'public', 'assets', 'portada', 'jefes'), os.path.join(AQUI, '..', 'public_prueba', 'mov', 'extra', 'portada', 'jefes')]
ORIG = sys.argv[1] if len(sys.argv) > 1 else '/tmp/requiem-pruebas/jefes_hf'
# el archivo elegido de cada jefe (jefe_<acto>_<intento>.png)
ELEGIDO = {'abadesa': 'jefe_1_0', 'rey_sin_sombra': 'jefe_2_0', 'madre_cienaga': 'jefe_3_1', 'rey_escarcha': 'jefe_4_0',
           'senor_demonio': 'jefe_5_0', 'campana_ahoga': 'jefe_6_0', 'aun_saar': 'jefe_7_0'}
for a in sys.argv[2:]:
    k, v = a.split('='); ELEGIDO[k] = v
W, H, N = 240, 360, 40
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.47
for d in SAL: os.makedirs(d, exist_ok=True)
for jid, arch in ELEGIDO.items():
    p = os.path.join(ORIG, arch + '.png')
    if not os.path.exists(p): print(jid, 'falta', p); continue
    im = Image.open(p).convert('RGB')
    cw, ch = im.size
    # recorte a 2:3 (por si la imagen trae otra proporción) y achique con buen filtro
    if cw / ch > W / H: nw = int(ch * W / H); im = im.crop(((cw - nw) // 2, 0, (cw - nw) // 2 + nw, ch))
    else: nh = int(cw * H / W); im = im.crop((0, 0, cw, nh))
    a = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255.0
    # los medios un pelo arriba y el contraste del pixel (lo negro sigue negro)
    a = np.clip((a - 0.02) * 1.06, 0, 1) ** 0.85
    # la derecha y el pie se funden a negro: por ahí se lee el nombre y entra el mundo
    xx = np.linspace(0, 1, W)[None, :, None]; yy = np.linspace(0, 1, H)[:, None, None]
    f = np.clip((0.97 - xx) / 0.32, 0, 1) ** 1.3 * np.clip((1.0 - yy) / 0.16, 0, 1) * np.clip(yy / 0.04, 0, 1)
    a = a * f * 255
    pal = Image.fromarray(a.astype(np.uint8)).quantize(colors=N, method=Image.MEDIANCUT).getpalette()[: N * 3]
    P = np.array(pal, dtype=np.float32).reshape(N, 3)
    P[np.argmin(P.sum(1))] = 0  # el más oscuro es negro de verdad: el borde se funde con el velo del juego
    gy, gx = np.mgrid[0:H, 0:W]
    lum = a.mean(-1); dy, dx = np.gradient(lum); borde = np.clip(np.hypot(dx, dy) / 14.0, 0, 1)
    a2 = a + (B[gy % 4, gx % 4] * 12.0 * (1 - borde))[..., None]
    dd = ((a2[:, :, None, :] - P[None, None, :, :]) ** 2).sum(-1)
    out = Image.fromarray(P[dd.argmin(-1)].astype(np.uint8))
    for d in SAL: out.save(os.path.join(d, jid + '.webp'), lossless=True)
    print(jid, 'ok', os.path.getsize(os.path.join(SAL[0], jid + '.webp')), 'bytes')
