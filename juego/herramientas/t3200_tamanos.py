#!/usr/bin/env python3
"""El tamaño de lo lanzado contra su caja de golpe (t3200_tamanos.cjs). Uso: python3 t3200_tamanos.py <etiqueta> [vista] [clases]
Imprime por poder: el núcleo (lo que cambia fuerte, diámetro equivalente y caja) y el total con su brillo, en puntos del mundo
(escala 1), contra la caja de golpe (ancho de la elipse en el piso) y la cabeza del héroe (unos 15 puntos). Arma las láminas de
depuración con la caja de golpe encima en /tmp/requiem-pruebas/tamanos/<etiqueta>/<vista>/<clase>/lamina.png."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

et = sys.argv[1]; vista = sys.argv[2] if len(sys.argv) > 2 else 'pc'
base = f'/tmp/requiem-pruebas/tamanos/{et}/{vista}'
clases = sys.argv[3].split(',') if len(sys.argv) > 3 else sorted(os.listdir(base))
FUERTE, TODO = 90, 22
def dilatar(m, n):
    m = m.copy()
    for _ in range(n):
        o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; m = o
    return m
def relleno(m, y, x):
    from collections import deque
    out = np.zeros_like(m); H, W = m.shape; q = deque([(y, x)]); out[y, x] = True
    while q:
        a, b = q.popleft()
        for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
            if 0 <= c < H and 0 <= d < W and m[c, d] and not out[c, d]: out[c, d] = True; q.append((c, d))
    return out
filas = []
for cl in clases:
    D = f'{base}/{cl}'
    if not os.path.exists(f'{D}/datos.json'): continue
    datos = json.load(open(f'{D}/datos.json')); recortes = []
    for d in datos:
        if d.get('nada'): filas.append((cl, d['id'], None)); continue
        A = np.asarray(Image.open(f'{D}/{d["id"]}_con.png').convert('RGB')).astype(int)
        B = np.asarray(Image.open(f'{D}/{d["id"]}_sin.png').convert('RGB')).astype(int)
        dif = np.abs(A - B).max(axis=2); esc = d['esc']
        hx, hy = d['heroe']; dif[max(0, int(hy - 110 * esc)):int(hy + 20 * esc), max(0, int(hx - 40 * esc)):int(hx + 40 * esc)] = 0
        # el proyectil del medio de los medidos (con varios, el que queda más lejos de los demás)
        ps = d['ps']; q = ps[len(ps) // 2]
        cx, cy = int(q['cx']), int(q['cy'] - (q['z'] + 14) * esc)
        R = int(75 * esc); x0, y0 = max(0, cx - R), max(0, cy - R); x1, y1 = min(A.shape[1], cx + R), min(A.shape[0], cy + R)
        sub = dif[y0:y1, x0:x1]
        # la mancha que toca el centro (crecida desde lo fuerte más cercano)
        m_todo = sub > TODO; dil = dilatar(m_todo, 3)
        fuerte = sub > FUERTE
        ys, xs = np.nonzero(fuerte if fuerte.any() else m_todo)
        if len(xs) == 0: filas.append((cl, d['id'], None)); continue
        k = np.argmin((xs - (cx - x0)) ** 2 + (ys - (cy - y0)) ** 2)
        comp = relleno(dil, ys[k], xs[k])
        tot = comp & m_todo; nuc = comp & fuerte
        def med(m):
            if not m.any(): return (0, 0, 0)
            yy, xx = np.nonzero(m); return ((xx.max() - xx.min() + 1) / esc, (yy.max() - yy.min() + 1) / esc, 2 * np.sqrt(m.sum() / np.pi) / esc)
        fila = dict(n=d['n'], nuc=med(nuc), tot=med(tot), golpe=(2 * q['rx'] / esc, 2 * q['ry'] / esc), R=q['R'])
        filas.append((cl, d['id'], fila))
        # recorte de depuración: la foto con lo lanzado, la caja de golpe (elipse en el piso, amarillo) y su sombra a la altura
        # del vuelo (cian), el núcleo en rojo y el total en verde
        im = Image.fromarray(A[y0:y1, x0:x1].astype('uint8')).convert('RGB'); dr = ImageDraw.Draw(im)
        gx, gy = q['cx'] - x0, q['cy'] - y0
        dr.ellipse([gx - q['rx'], gy - q['ry'], gx + q['rx'], gy + q['ry']], outline=(255, 230, 0))
        hy = gy - (q['z'] + 14) * esc; dr.ellipse([gx - q['rx'], hy - q['rx'] * 0.6, gx + q['rx'], hy + q['rx'] * 0.6], outline=(0, 230, 255))
        for m, c in ((tot, (0, 255, 80)), (nuc, (255, 40, 40))):
            if m.any(): yy, xx = np.nonzero(m); dr.rectangle([xx.min(), yy.min(), xx.max(), yy.max()], outline=c)
        lim = Image.fromarray(np.clip(np.stack([sub] * 3, 2) * 2, 0, 255).astype('uint8'))
        par = Image.new('RGB', (im.width * 2 + 4, im.height + 14), (20, 20, 20)); par.paste(im, (0, 14)); par.paste(lim, (im.width + 4, 14))
        ImageDraw.Draw(par).text((2, 1), d['id'], fill=(255, 255, 255))
        recortes.append(par.resize((par.width * 2, par.height * 2), Image.NEAREST))
    if recortes:
        W = max(r.width for r in recortes); H = sum(r.height for r in recortes)
        lam = Image.new('RGB', (W, H), (0, 0, 0)); y = 0
        for r in recortes: lam.paste(r, (0, y)); y += r.height
        lam.save(f'{D}/lamina.png')
print(f'{"clase":11} {"poder":22} {"n":>3}  {"núcleo ancho x alto (diám)":>28}  {"total ancho x alto (diám)":>27}  {"golpe":>11}  núc/golpe tot/golpe')
for cl, i, f in filas:
    if not f: print(f'{cl:11} {i:22}  sin medida'); continue
    a, b, c = f['nuc']; A2, B2, C2 = f['tot']; g = f['golpe']
    print(f'{cl:11} {i:22} {f["n"]:>3}  {a:6.1f} x {b:5.1f} ({c:5.1f})        {A2:6.1f} x {B2:5.1f} ({C2:5.1f})      {g[0]:5.1f}x{g[1]:4.1f}   {c / g[0]:5.2f}    {max(A2, B2) / g[0]:5.2f}')
