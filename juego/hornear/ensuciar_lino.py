#!/usr/bin/env python3
"""El lino de los cuerpos del B que salía blanco (23 dic 2026): con la luz que multiplica, la túnica beige del zombi quedaba como lana lavada junto a cualquier fuego y
su grano se leía como ruido. Acá se ensucia en el atlas ya horneado: solo lo claro y pálido (ni la piel azul ni la sangre), con el tono de una mortaja vieja, menos luz en
lo alto y el grano calmado (mediana de 3 x 3 dentro de la misma tela).
Uso: python3 juego/hornear/ensuciar_lino.py <manifiesto.json> <carpeta> <id> [fuerza]   (deja el archivo nuevo con su huella y borra el viejo)"""
import sys, hashlib, os, glob
import numpy as np
from PIL import Image
man, dirr, idd = sys.argv[1:4]; F = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
txt = open(man).read()
for f in sorted(glob.glob(f'{dirr}/b*_{idd}_0.*.webp')):
    im = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32).copy(); c, al = im[..., :3] / 255, im[..., 3] > 0; l = c @ np.array([.30, .59, .11], np.float32); mx, mn = c.max(-1), c.min(-1)
    w = ss(.26, .46, l) * ss(-.015, .05, c[..., 0] - c[..., 2]) * (1 - ss(.42, .60, (mx - mn) / np.maximum(mx, 1e-3))) * al * F
    P = [np.where(np.roll(np.roll(w, dy, 0), dx, 1) > .35, np.roll(np.roll(l, dy, 0), dx, 1), l) for dy in (-1, 0, 1) for dx in (-1, 0, 1)]; m = np.median(np.stack(P), 0); lq = l * .35 + m * .65
    l2 = .115 + np.clip(lq - .24, 0, 1) * .60; k = np.clip((l2 - .12) / .42, 0, 1)[..., None]
    tono = np.array([1.02, .86, .62]) * (1 - k) + np.array([1.05, .97, .80]) * k; tono = tono / (tono @ np.array([.30, .59, .11]))[..., None]
    out = c * (1 - w[..., None]) + np.clip(l2[..., None] * tono, 0, 1) * w[..., None]; im[..., :3] = np.clip(out * 255 + .5, 0, 255)
    img = Image.fromarray(im.astype(np.uint8)); base = os.path.basename(f).split('.')[0]; tmp = f'{dirr}/{base}.tmp.webp'; img.save(tmp, lossless=True, quality=100, method=6, exact=True); h = hashlib.sha1(open(tmp, 'rb').read()).hexdigest()[:8]; nuevo = f'{base}.{h}.webp'; os.rename(tmp, f'{dirr}/{nuevo}')
    viejo = os.path.basename(f); n = txt.count(viejo); txt = txt.replace(viejo, nuevo); print(viejo, '->', nuevo, 'veces en el manifiesto', n, os.path.getsize(f'{dirr}/{nuevo}') // 1024, 'KB', 'tela', round(float((w > .3).sum() / al.sum()), 3))
    if n and viejo != nuevo: os.remove(f)
open(man, 'w').write(txt)
