"""La portada ilustrada, paso 3: la paleta (k-medias en Lab) y la escena.json del juego.

Se juntan tres familias para que no se pierdan en la cuenta: lo general de la noche (casi todo es gris oscuro y frío), el
fuego (los vitrales, la puerta, la escalinata y el techo que arde: naranjas y rojos que con 56 colores se iban) y la plata
de la luna. Después se juntan los que quedan a menos de 2,5 de distancia. PREVIA=1 arma además la vista de cómo se va a ver
(el mismo achicado, la trama Bayer y la paleta que hace el juego) en DEPURA.
"""
import os, json
import numpy as np, cv2
from PIL import Image

RAIZ = os.path.dirname(os.path.abspath(__file__))
SAL = os.environ.get('SALIDA', os.path.join(RAIZ, '../../public/assets/portada/ilustrada'))
E = os.environ.get('ENTRADA', '/tmp/requiem-ilustrada')
DEP = os.environ.get('DEPURA', '/tmp/requiem-ilustrada/depura')
esc = json.load(open(os.path.join(SAL, '_capas.json')))  # (lo deja capas.py; se borra al final)
rng = np.random.default_rng(7)


def lab(rgb):
    return cv2.cvtColor(rgb.reshape(-1, 1, 3).astype(np.uint8), cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)


def kmedias(x, k, vueltas=30):
    c = x[rng.choice(len(x), k, replace=False)]
    for _ in range(vueltas):
        d = ((x[:, None, :] - c[None]) ** 2).sum(2); a = d.argmin(1)
        for j in range(k):
            s = x[a == j]
            if len(s): c[j] = s.mean(0)
    return c


def rgbs(arch):
    im = np.asarray(Image.open(os.path.join(SAL, arch)).convert('RGBA')).reshape(-1, 4)
    return im[im[:, 3] > 128, :3]


todo = np.concatenate([rgbs(c['archivo']) for c in esc['capas']] + [rgbs(esc['monje']['archivo'])])
fuego = np.concatenate([rgbs(f['archivo']) for f in esc['fuegos']])
fu = todo[(todo[:, 0] > 70) & (todo[:, 0] > todo[:, 1] * 1.35) & (todo[:, 0] > todo[:, 2] * 1.8)]
fuego = np.concatenate([fuego, fu])
M = np.asarray(Image.open(os.path.join(E, 'maestro.png')).convert('RGB'))
yy, xx = np.mgrid[0:M.shape[0], 0:M.shape[1]]
luna = M[((xx - 1652) ** 2 + (yy - 560) ** 2) < 40 ** 2]
luna = luna[luna.sum(1) > np.percentile(luna.sum(1), 30)]
gen = kmedias(lab(todo[rng.choice(len(todo), 60000)]), int(os.environ.get('K', '72')))
fue = kmedias(lab(fuego[rng.choice(len(fuego), min(len(fuego), 20000))]), 22)
lun = kmedias(lab(luna[rng.choice(len(luna), min(len(luna), 5000))]), 8)
P = np.concatenate([gen, fue, lun])
# los extremos que siempre van: el negro de la noche y el blanco caliente de la llama
P = np.concatenate([P, lab(np.array([[6, 6, 8], [255, 236, 190], [255, 200, 110]]))])
keep = []
for p in P:
    if all(((p - q) ** 2).sum() > 2.0 ** 2 for q in keep): keep.append(p)
P = np.array(keep)
rgb = cv2.cvtColor(np.clip(P, 0, 255).reshape(-1, 1, 3).astype(np.uint8), cv2.COLOR_LAB2RGB).reshape(-1, 3)
orden = np.argsort(P[:, 0]); rgb = rgb[orden]
hexes = ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in rgb]
print('paleta', len(hexes))
esc['paleta'] = hexes
json.dump(esc, open(os.path.join(SAL, 'escena.json'), 'w'), separators=(',', ':'))
os.remove(os.path.join(SAL, '_capas.json'))

# ---------------------------------------------------------------- vista previa (lo mismo que hace el juego)
if os.environ.get('PREVIA'):
    BAY = (np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) + 0.5) / 16 - 0.5
    PL = lab(rgb)
    def cuantiza(img, A=float(os.environ.get('TRAMA', '14'))):
        h, w = img.shape[:2]
        t = np.tile(BAY, (h // 4 + 1, w // 4 + 1))[:h, :w]
        x = np.clip(img[..., :3].astype(np.float32) + t[..., None] * A, 0, 255)
        L = lab(x)
        idx = np.argmin(((L[:, None, :] - PL[None]) ** 2).sum(2), 1)
        out = rgb[idx].reshape(h, w, 3)
        return out
    for hs in [int(v) for v in os.environ.get('ALTOS', '540,360').split(',')]:
        k = hs / 600 * 0.82
        im = cv2.resize(M, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        q = cuantiza(im)
        Image.fromarray(q).save(os.path.join(DEP, 'previa_%d.png' % hs))
        Image.fromarray(q).resize((q.shape[1] * 2, q.shape[0] * 2), Image.NEAREST).save(os.path.join(DEP, 'previa_%d_x2.png' % hs))
        print('previa', hs, q.shape)
