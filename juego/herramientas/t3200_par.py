#!/usr/bin/env python3
"""Antes y ahora lado a lado (t3200 y t3201). Uso: python3 t3200_par.py <antes> <ahora> <vista> <clase> [areas]
Sale /tmp/requiem-pruebas/tamanos/par_<vista>_<clase>[_areas].png (antes a la izquierda)."""
import sys
from PIL import Image, ImageDraw
a, b, v, c = sys.argv[1:5]; sub = '/areas' if len(sys.argv) > 5 else ''
ims = [Image.open(f'/tmp/requiem-pruebas/tamanos/{e}/{v}/{c}{sub}/lamina.png').convert('RGB') for e in (a, b)]
W = ims[0].width + ims[1].width + 8; H = max(i.height for i in ims) + 16
o = Image.new('RGB', (W, H), (40, 0, 0)); o.paste(ims[0], (0, 16)); o.paste(ims[1], (ims[0].width + 8, 16))
d = ImageDraw.Draw(o); d.text((4, 2), f'ANTES {a}', fill=(255, 255, 255)); d.text((ims[0].width + 12, 2), f'AHORA {b}', fill=(255, 255, 255))
o.save(f'/tmp/requiem-pruebas/tamanos/par_{v}_{c}{"_areas" if sub else ""}.png'); print('ok')
