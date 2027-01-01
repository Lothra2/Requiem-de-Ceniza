# inundadas_lamina.py <plano.json de inundadas_plano.mjs> <salida.png> [agua]: el plano girado como se ve en pantalla, una vez por cada agua (o una sola, más grande). Claro: se pisa. Azul: agua (más oscura, más honda). Ocre: lo que flota.
import json, sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); W, H = d['W'], d['H']; una = sys.argv[3] if len(sys.argv) > 3 else None; R = np.array; S = math.sqrt(0.5)
pisa = R(d['pisa']).reshape(H, W); alto = R(d['alto']).reshape(H, W); arco = R(d['arcoc']).reshape(H, W); F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
A, B = int((W + H) * S) - 30, int((W + H) * S / 1.0) - 120; E = 6 if una else 4; cx, cy = 122, 108
def panel(k, tit):
    q = d['niv'][k]; y = q['y']; ab = R(q['ab']).reshape(H, W); hh = alto.copy()
    for f in d['flota']:
        g = math.radians(f['g']); dk = max(f['posa'], min(y, f.get('soga', 1e9)) + f['sobre'])
        for Y in range(int(f['y'] - f['l']), int(f['y'] + f['l']) + 1):
            for X in range(int(f['x'] - f['l']), int(f['x'] + f['l']) + 1):
                u, v = X + .5 - f['x'], Y + .5 - f['y']
                if 0 <= X < W and 0 <= Y < H and abs(u * math.cos(g) + v * math.sin(g)) <= f['l'] / 2 and abs(-u * math.sin(g) + v * math.cos(g)) <= f['an'] / 2 and pisa[Y, X]: q.setdefault('fl', {})[(Y, X)] = dk >= y - .1 if dk > hh[Y, X] else None; hh[Y, X] = max(hh[Y, X], dk)
    py, px = np.mgrid[0:B * E, 0:A * E]; a = px / E - A / 2; b = py / E - B / 2; x = cx + (a + b) * S; z = cy + (b - a) * S; ok = (x >= 0) & (z >= 0) & (x < W) & (z < H); X = np.clip(x, 0, W - 1).astype(int); Z = np.clip(z, 0, H - 1).astype(int)
    im = np.zeros((B * E, A * E, 3), np.float32); im[:] = [20, 22, 24]; p = pisa[Z, X] * ok; h = hh[Z, X]; s = ab[Z, X]; hondo = np.clip(y - h, 0, 9); base = np.stack([118 + h * 9, 112 + h * 9, 100 + h * 9], -1)
    im = np.where((p > 0)[..., None], base * 0.62, im); im = np.where(((p > 0) & (s > 0))[..., None], base * 1.22, im); ag = np.stack([46 - hondo * 4, 104 - hondo * 9, 122 - hondo * 8], -1); w = np.clip(0.42 + hondo * 0.12, 0, 0.93)[..., None]; im = np.where(((p > 0) & (hondo > 0.02))[..., None], im * (1 - w) + ag * w, im)
    fl = np.zeros((H, W)); 
    for (Y, X2), t in q.get('fl', {}).items(): fl[Y, X2] = 0 if t is None else 2 if t else 1
    f2 = fl[Z, X]; im = np.where((f2 > 1)[..., None], [196, 148, 78], im); im = np.where((f2 == 1)[..., None], im * 0.6 + R([150, 112, 60]) * 0.4, im); im = np.where(((arco[Z, X] > 0) & (p > 0))[..., None], im * 0.45 + R([214, 196, 160]) * 0.55, im)
    gx = np.abs(np.diff(h, axis=1, prepend=h[:, :1])) + np.abs(np.diff(h, axis=0, prepend=h[:1])); im = np.where(((gx > 1.1) & (p > 0) & (np.roll(p, 1, 0) > 0) & (np.roll(p, 1, 1) > 0))[..., None], im * 0.35, im)
    I = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); D = ImageDraw.Draw(I); P = lambda u, v: (((u - cx) - (v - cy)) * S * E + A * E / 2, ((u - cx) + (v - cy)) * S * E + B * E / 2); k1 = 1 if una else 0.72
    for r in d['resbalan']: D.line([P(*q2[:2]) for q2 in r['L']], fill=(236, 120, 190), width=3); X2, Y2 = P(*r['L'][-1][:2]); D.ellipse([X2 - 4, Y2 - 4, X2 + 4, Y2 + 4], fill=(236, 120, 190))
    for r in d['piedras']: X2, Y2 = P(r['x'], r['y']); c = {-4: (90, 140, 255), 0: (240, 240, 240), 3.6: (255, 92, 70), -2: (200, 120, 255)}[r['punta']]; l = {-4: 26, 0: 18, 3.6: 11, -2: 21}[r['punta']]; D.rectangle([X2 - 4, Y2 - 12, X2 + 4, Y2 - 12 + l], fill=c, outline=(10, 10, 10))
    for u, v in d['cofres']: X2, Y2 = P(u, v); D.rectangle([X2 - 5, Y2 - 4, X2 + 5, Y2 + 4], fill=(240, 196, 70), outline=(30, 20, 0))
    for u, v, id, n in d['peleas']: X2, Y2 = P(u, v); D.ellipse([X2 - 3, Y2 - 3, X2 + 3, Y2 + 3], fill=(232, 80, 70)); D.text((X2 + 5, Y2), f'{n} {id.split("_")[0]}', font=F(int(13 * k1) + 1), fill=(238, 130, 112), anchor='lm')
    for u, v, n, pa in d['lugares']: X2, Y2 = P(u, v); D.text((X2, Y2 - 14), n, font=F(int((22 if pa == 'hito' else 18) * k1)), fill=(255, 250, 236), stroke_width=3, stroke_fill=(14, 16, 18), anchor='mm')
    ys, xs = np.where(pisa > 0); q2 = [P(u, v) for u, v in zip(xs, ys)]; x0, x1 = min(c[0] for c in q2) - 26, max(c[0] for c in q2) + 26; y0, y1 = min(c[1] for c in q2) - 74, max(c[1] for c in q2) + 30; I = I.crop((int(x0), int(y0), int(x1), int(y1))); D = ImageDraw.Draw(I)
    D.text((14, 8), tit, font=F(int(34 * k1) + 4), fill=(255, 250, 236)); D.text((14, 50 * k1 + 10), f'se pisan {int(ab.sum())} celdas', font=F(int(20 * k1)), fill=(180, 210, 220)); return I
T = {'baja': 'Agua baja', 'media': 'Agua media', 'alta': 'Agua alta', 'cuarta': '(cuarta)'}
L = [panel(k, T[k]) for k in ([una] if una else ['baja', 'media', 'alta'])]; AN = sum(i.width for i in L) + 10 * (len(L) - 1); I = Image.new('RGB', (AN, L[0].height + 74), (30, 32, 34)); x = 0
for i in L: I.paste(i, (x, 0)); x += i.width + 10
D = ImageDraw.Draw(I); x = 16; Y = L[0].height + 20
for c, l, t in [((90, 140, 255), 34, 'piedra larga: llama la baja'), ((240, 240, 240), 24, 'mediana: la media'), ((255, 92, 70), 14, 'corta: la alta'), ((236, 120, 190), 5, 'se baja y no se sube'), ((196, 148, 78), 16, 'flota'), ((240, 196, 70), 12, 'cofre'), ((232, 80, 70), 8, 'quién anda')]: D.rectangle([x, Y, x + 12, Y + l], fill=c); D.text((x + 20, Y + 4), t, font=F(20), fill=(230, 226, 214)); x += 20 + int(D.textlength(t, font=F(20))) + 34
I.save(sys.argv[2]); an = 900 if una else 1800; I.resize((an, int(I.height * an / I.width)), Image.LANCZOS).save(sys.argv[2].replace('.png', '_r.png')); print(I.size)
