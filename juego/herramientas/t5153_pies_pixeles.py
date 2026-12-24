# Los pies de las aldeas mirados en los puntos de verdad (24 dic 2026): t5150 mide con los números del horneado; esto mira los dibujos. Pone el cuadro k y el k+1 donde los pone el juego
# (el cuerpo avanza lo que barre el pie apoyado), recorta el pie que pisa en los dos y busca con qué corrimiento de -4 a 4 puntos calzan mejor. Si el pie está clavado, calzan en 0.
# Uso: python3 juego/herramientas/t5153_pies_pixeles.py [carpeta horneada] [ids]   (sin carpeta: lo empacado en public_prueba/mov/b)
import json, math, os, sys
from PIL import Image
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); B = os.path.realpath(os.path.join(AQUI, '../public_prueba/mov/b')); D = sys.argv[1] if len(sys.argv) > 1 and os.path.isdir(sys.argv[1]) else None
ids = (sys.argv[2] if D and len(sys.argv) > 2 else sys.argv[1] if not D and len(sys.argv) > 1 else '').split(',') if len(sys.argv) > (2 if D else 1) else None
G = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e']; hojas = {}
def cuadros():
    """(id, marcha, firme, {rumbo: [(imagen, ax, ay)]})"""
    if D:
        for i in sorted(os.listdir(D)):
            f = f'{D}/{i}/meta.json'
            if (ids and i not in ids) or not os.path.exists(f): continue
            M = json.load(open(f)); fi = (M.get('pies') or {}).get('firme') or {}
            for a, z in fi.items():
                if a in M['acc']: yield i, a, z, {d: [(Image.open(f"{D}/{i}/{q['f']}").convert('RGBA'), q['ax'], q['ay']) if q['f'] else None for q in l] for d, l in M['acc'][a].items()}
    else:
        m = json.load(open(B + '/manifiesto.json'))
        def pieza(q):
            if q[0] not in hojas: hojas[q[0]] = Image.open(f"{B}/{m['atlas'][q[0]][0]}").convert('RGBA')
            return (hojas[q[0]].crop((q[1], q[2], q[1] + q[3], q[2] + q[4])), q[5], q[6])
        for i, p in m['pies'].items():
            if (ids and i not in ids) or not p.get('firme'): continue
            hojas.clear()
            for a, z in p['firme'].items():
                if f'{i}/{a}/s' in m['m']: yield i, a, z, {d: [pieza(q) for q in m['m'][f'{i}/{a}/{d}']] for d in G if f'{i}/{a}/{d}' in m['m']}
def recorte(c, x, y, r=(7, 9, 7, 4)):
    im, ax, ay = c; a = np.zeros((r[1] + r[3] + 9, r[0] + r[2] + 9, 4), np.float32); x0 = ax + x - r[0] - 4; y0 = ay + y - r[1] - 4; n = np.asarray(im, np.float32)
    for yy in range(a.shape[0]):
        Y = y0 + yy
        if 0 <= Y < n.shape[0]: xa, xb = max(0, -x0), min(a.shape[1], n.shape[1] - x0); a[yy, xa:xb] = n[Y, x0 + xa:x0 + xb] if xb > xa else 0
    a[..., :3] *= a[..., 3:] / 255; return a
tot = {}; peor = []
for i, a, fi, R in cuadros():
    z, be, m0, m1, a0, d0, a1, d1 = fi[:8]; H = []
    for dr, F in R.items():
        an = G.index(dr) * math.pi / 4; c, s = math.cos(an), math.sin(an); n = len(F)
        for q, (m, ad, de) in enumerate(((m0, a0, d0), (m1, a1, d1))):
            for k in range(n):
                t = ((k / n - m + 0.5) % 1) - 0.5
                if abs(t) > be / 2 - 1.6 / n or t + 1 / n > be / 2 - 1.2 / n or not F[k] or not F[(k + 1) % n]: continue  # (ni el talón que recién cae ni la punta que se va: la forma cambia)
                P = []
                for tt in (t, t + 1 / n): fx, rx = ad - z * tt, de; wx, wy = fx * c - rx * s, fx * s + rx * c; P.append((wx - wy, (wx + wy) / 2))
                A = recorte(F[k], round(P[0][0]), round(P[0][1])); B2 = recorte(F[(k + 1) % n], round(P[1][0]), round(P[1][1])); me, md = None, 1e18; r = 4
                fr = (P[1][0] - round(P[1][0]) - P[0][0] + round(P[0][0]), P[1][1] - round(P[1][1]) - P[0][1] + round(P[0][1])); nu = A[r:-r, r:-r]
                for dy in range(-r, r + 1):
                    for dx in range(-r, r + 1):
                        w = B2[r + dy:B2.shape[0] - r + dy, r + dx:B2.shape[1] - r + dx]; e = float(np.abs(w - nu).sum()) * (1 + 0.004 * (dx * dx + dy * dy))
                        if e < md: md, me = e, (dx, dy)
                H.append(math.hypot(me[0] - fr[0], me[1] - fr[1]))
    if H:
        H.sort(); tot[(i, a)] = (sum(H) / len(H), H[int(len(H) * 0.95)], len(H)); peor.append((sum(H) / len(H), i, a, H[int(len(H) * 0.95)]))
peor.sort(reverse=True); L = [v[0] for v in tot.values()]; print('marchas', len(tot), 'pares de cuadros', sum(v[2] for v in tot.values()), '| corrimiento medio del pie dibujado', round(sum(L) / max(1, len(L)), 2), 'puntos')
for q in peor[:12]: print(f'  {q[1]} {q[2]}: medio {q[0]:.2f}, 95 % por debajo de {q[3]:.2f}')
