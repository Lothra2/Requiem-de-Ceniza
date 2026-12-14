#!/usr/bin/env python3
"""Junta las tiras de t3500_medir.py en hojas de 6 sujetos para mirarlas: python3 t3500_hojas.py [id,id,...]"""
import glob, os, sys
from PIL import Image
R = '/tmp/requiem-pruebas/fase0'
ids = sys.argv[1].split(',') if len(sys.argv) > 1 else sorted(os.path.basename(p)[:-4] for p in glob.glob(f'{R}/tiras/*.jpg'))
os.makedirs(f'{R}/hojas', exist_ok=True)
for n in range(0, len(ids), 6):
    ims = [Image.open(f'{R}/tiras/{i}.jpg') for i in ids[n:n + 6]]
    W = max(i.width for i in ims); H = sum(i.height + 4 for i in ims)
    S = Image.new('RGB', (W, H), (10, 10, 10)); y = 0
    for i in ims:
        S.paste(i, (0, y)); y += i.height + 4
    S.save(f'{R}/hojas/hoja_{n // 6:02d}.jpg', quality=88); print(f'hoja_{n // 6:02d}', [os.path.basename(i.filename)[:-4] for i in ims])
