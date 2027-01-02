# ver_suelos.py <carpeta> <salida.png> capa,...: una luz de luna y una de fuego sobre cada pintura, para mirarlas juntas
import sys, numpy as np
from PIL import Image
d, s, L = sys.argv[1], sys.argv[2], sys.argv[3].split(','); F = []
for k in L:
    A = np.asarray(Image.open(f'{d}/{k}_c.webp').convert('RGBA')).astype(float); B = np.asarray(Image.open(f'{d}/{k}_n.webp').convert('RGBA')).astype(float)
    nx = B[..., 0] / 127.5 - 1; nz = B[..., 1] / 127.5 - 1; ny = np.sqrt(np.clip(1 - nx * nx - nz * nz, .02, 1)); n = np.stack([nx, ny, nz], -1)
    def dd(v): v = np.array(v, float); v /= np.linalg.norm(v); return np.clip((n * v).sum(-1), 0, 1)[..., None]
    al = (A[..., :3] / 255) ** 2.2; ao = (B[..., 3] / 255)[..., None]; im = al * (dd([-.6, .55, .5]) * np.array([.9, 1.1, 1.4]) * .9 + dd([.5, .5, -.6]) * np.array([1.6, .8, .3]) * .5 + ao * .22); im = im / (1 + im * .35)
    F.append((np.clip(im, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[:384])
c = 4; R = [np.hstack(F[i:i + c] + [np.zeros_like(F[0])] * (c - len(F[i:i + c]))) for i in range(0, len(F), c)]; Image.fromarray(np.vstack(R)).save(s); print(np.vstack(R).shape)
