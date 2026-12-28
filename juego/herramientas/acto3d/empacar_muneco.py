# empacar_muneco.py <hoja.png> <salida.webp> [filas]: el muñeco del inventario (muneco.cjs) a webp sin pérdida. Lo que solo es resplandor va en escalones: no se nota y pesa la mitad.
import sys, os, numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); B = np.array(im).astype(int); m = (B[..., 3] > 0) & (B[..., 3] < 255); q = B[..., 3].copy(); q[m] = np.clip((q[m] + 4) // 8 * 8, 0, 248); B[..., 3] = q
for c in range(3): x = B[..., c]; x[m] = np.clip((x[m] + 8) // 16 * 16, 0, 255); B[..., c] = x
B[B[..., 3] == 0] = 0; im = Image.fromarray(B.astype('uint8'), 'RGBA'); im.save(sys.argv[2], lossless=True, quality=100, method=6)
F = int(sys.argv[3]) if len(sys.argv) > 3 else 8; H = im.height // F; print(im.size, os.path.getsize(sys.argv[2]), 'aire arriba', min(int(np.argmax(B[r * H:(r + 1) * H, :, 3].max(axis=1) > 200)) for r in range(F)))
