#!/usr/bin/env python3
# empacar_atlas.py <atlas.png de mallas.mts> <salida.webp>: el color arriba y la oclusión abajo (en gris), sin transparencia: Safari no toca lo que no es transparente. Sin pérdida.
import sys, numpy as np, os
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')); h, w = a.shape[:2]; o = np.zeros((h * 2, w, 3), np.uint8); o[:h] = a[..., :3]; o[h:] = (np.round(a[..., 3:4] / 255 * 31) / 31 * 255).astype(np.uint8); Image.fromarray(o, 'RGB').save(sys.argv[2], lossless=True, quality=100, method=5); print(sys.argv[2], w, h * 2, os.path.getsize(sys.argv[2]) // 1024, 'KB')
