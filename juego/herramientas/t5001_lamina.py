# t5001_lamina.py <etiqueta> <clase>[_vista] [desde] [hasta] [cada] : la lámina de t5001_zancada_video.cjs con una cruz donde aterrizó cada pie y un punto donde está, y cuánto se corre cada pie mientras pisa (puntos de la pantalla de 720).
import json, sys, math, os
from PIL import Image, ImageDraw
et, cl = sys.argv[1], sys.argv[2]; cl = cl if '_' in cl else cl + '_pc'; d = f'/tmp/requiem-pruebas/zancadas/video/{et}/{cl}'; D = json.load(open(d + '/datos.json')); a, b, c = [int(x) for x in (sys.argv[3:6] + [24, 120, 4][len(sys.argv[3:6]):])]
ancla, res, peor, pasos, largo = {}, {}, {}, {}, {}
def P(r, x, y): A = r['A']; return ((A[0] + A[2] * x + A[4] * y) * r['kk'] + r['l0'], (A[1] + A[3] * x + A[5] * y) * r['kk'] + r['t0'])
for i, r in enumerate(D):
    ap = {q[0]: (q[1], q[2]) for q in r['apo']}
    for k in list(ancla):
        if k not in ap: ancla.pop(k)
    for k, v in ap.items():
        if k not in ancla: ancla[k] = v; pasos.setdefault(r['que'], []).append((i, k, v))
        p0, p1 = P(r, *ancla[k]), P(r, *v); e = math.hypot(p0[0] - p1[0], p0[1] - p1[1]); peor[r['que']] = max(peor.get(r['que'], 0), e); largo.setdefault(r['que'], []).append(e)
    r['an'] = dict(ancla)
for q, L in pasos.items():
    seg = sum(1 for r in D if r['que'] == q) / 60; mv = 0; R = [r for r in D if r['que'] == q]
    for u, v in zip(R, R[1:]): mv += math.hypot(u['x'] - v['x'], u['y'] - v['y'])
    aire = sum(1 for r in R if not r['apo']) / max(1, len(R)); print(f"{q:7s} pasos {len(L):3d} en {seg:.1f} s ({len(L) / seg:.2f} por segundo), avanza {mv:.1f} casillas ({mv / max(1, len(L)):.2f} por paso), en el aire {aire * 100:.0f} %, el pie que pisa se corre {sum(largo[q]) / len(largo[q]):.2f} px de media y {peor[q]:.2f} en el peor cuadro")
T = []; CADA = int(os.environ.get('CADA', '2'))
for i in range(a, min(b, len(D)), c):
    i -= i % CADA; r = D[i]; im = Image.open(f'{d}/f{i // CADA:04d}.png').convert('RGB'); kx = im.width / 230; dr = ImageDraw.Draw(im)
    for k, w in r['an'].items(): x, y = P(r, *w); x, y = (x - r['ox']) * kx, (y - r['oy']) * kx; dr.line([x - 7, y, x + 7, y], fill=(40, 255, 80)); dr.line([x, y - 7, x, y + 7], fill=(40, 255, 80))
    for q in r['apo']: x, y = P(r, q[1], q[2]); x, y = (x - r['ox']) * kx, (y - r['oy']) * kx; dr.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(255, 40, 40))
    dr.text((3, 3), f"{i} {r['que']} {r['v']['acc'] if r['v'] else ''} {r.get('k')}", fill=(255, 255, 255)); T.append(im)
if T: W, H = T[0].size; co = 8; o = Image.new('RGB', (W * co, H * ((len(T) + co - 1) // co))); [o.paste(t, ((n % co) * W, (n // co) * H)) for n, t in enumerate(T)]; o.save(d + '/lamina.png'); print(d + '/lamina.png', o.size)
