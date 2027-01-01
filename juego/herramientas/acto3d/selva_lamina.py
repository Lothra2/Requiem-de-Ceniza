# selva_lamina.py <plano.json de selva_plano.mjs> <salida.png>: el plano visto de arriba, girado como se ve en pantalla, con sus nombres
import json, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); W, H = d['W'], d['H']; cap = np.array(d['cap'], dtype=np.float32).reshape(H, W, 6); E = 5; A, B = 374, 330; S = 0.70710678; ca, cb = 187, 166
im = np.zeros((B * E, A * E, 3), np.float32); py, px = np.mgrid[0:B * E, 0:A * E]; a = px / E - ca; b = py / E - cb; x = 137 + (a + b) * S; y = 137 + (b - a) * S; ok = (x >= 0) & (y >= 0) & (x < W) & (y < H); X = np.clip(x, 0, W - 1).astype(int); Y = np.clip(y, 0, H - 1).astype(int); q = cap[Y, X]
base = np.array([38, 46, 36], np.float32); im[:] = base; hh = q[..., 0]; mat = np.array([[126, 128, 96], [138, 132, 118], [164, 150, 122], [120, 104, 86]], np.float32)
k = np.clip(0.78 + hh * 0.085, 0.5, 1.3)[..., None]; im = np.where((q[..., 1] > 0)[..., None], mat[q[..., 4].astype(int)] * k, im); im = np.where(((q[..., 3] > 0) & (q[..., 1] < 1))[..., None], [58, 92, 104], im); im = np.where(((q[..., 3] > 0) & (q[..., 1] > 0))[..., None], im * 0.5 + np.array([58, 92, 104]) * 0.5, im); im = np.where((q[..., 5] > 0)[..., None], [150, 112, 70], im); im = np.where((q[..., 2] > -90)[..., None], [226, 200, 140], im); im[~ok] = [16, 18, 16]
I = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); D = ImageDraw.Draw(I); F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def P(x, y): u, v = x - 137, y - 137; return ((u - v) * S + ca) * E, ((u + v) * S + cb) * E
def c(x, y, r, f, o=None): X, Y = P(x, y); D.ellipse([X - r, Y - r, X + r, Y + r], fill=f, outline=o, width=2)
for x, y, r, m, q2 in d['arboles']: c(x, y, r * E, (92, 120, 78) if not m else (150, 180, 96), (20, 26, 18))
for x, y, q2, L in d['trampas']:
    if L: D.line([P(*p) for p in L], fill=(190, 90, 60), width=5)
    c(x, y, 9, {'lazo': (235, 150, 70), 'foso': (30, 20, 20), 'tronco': (190, 90, 60)}[q2], (235, 150, 70))
for x, y, id, n, g in d['peleas']: X, Y = P(x, y); D.text((X, Y + 16), f'{n} {"cazan" if id == "cazacabezas" else id.split("_")[0]}', font=F(15), fill=(232, 120, 100), anchor='mm')
for x, y, r in d['postes']: X, Y = P(x, y); D.rectangle([X - 5, Y - 13, X + 5, Y + 5], fill=(240, 232, 205), outline=(20, 20, 20)); D.text((X + 9, Y - 6), r, font=F(13), fill=(240, 232, 205), anchor='lm')
for x, y in d['tambores']: X, Y = P(x, y); D.rounded_rectangle([X - 15, Y - 7, X + 15, Y + 7], 6, fill=(196, 52, 36), outline=(255, 235, 200), width=2)
c(*d['gran'], 20, (196, 52, 36), (255, 235, 200))
for x, y in d['cofres']: X, Y = P(x, y); D.rectangle([X - 6, Y - 5, X + 6, Y + 5], fill=(240, 196, 70), outline=(30, 20, 0))
for x, y, n, p in d['lugares']: X, Y = P(x, y); f = F(24 if p == 'hito' else 20); D.text((X, Y - 22), n, font=f, fill=(255, 250, 236), stroke_width=3, stroke_fill=(16, 18, 16), anchor='mm')
for x, y, n in d['salidas']: X, Y = P(x, y); D.text((min(max(X, 110), A * E - 110), Y - 30), {'a3_muelle': 'AL MUELLE', 'a3_pantano': 'AL MANGLAR', 'a3_inundadas': 'LAS INUNDADAS', 'a3_nido': 'EL NIDO'}[n], font=F(22), fill=(140, 220, 235), stroke_width=3, stroke_fill=(16, 18, 16), anchor='mm')
Y = B * E - 200
for i, (t, col) in enumerate([('tambor de ellos (5) y el grande', (196, 52, 36)), ('pasarelas en las copas', (226, 200, 140)), ('postes tallados: la figura que llevan', (240, 232, 205)), ('lazo', (235, 150, 70)), ('tronco que rueda', (190, 90, 60)), ('foso con estacas', (30, 20, 20)), ('cofre', (240, 196, 70)), ('se abren de un lado: tronco y escala', (150, 112, 70))]): D.rectangle([24, Y + i * 23, 44, Y + i * 23 + 15], fill=col, outline=(200, 200, 190)); D.text((54, Y + i * 23 + 8), t, font=F(15), fill=(230, 226, 214), anchor='lm')
D.text((24, 30), 'La Selva de Yhuantl, en gris: te cazan a ti', font=F(30), fill=(255, 250, 236)); I.save(sys.argv[2]); I.resize((900, int(900 * B / A)), Image.LANCZOS).save(sys.argv[2].replace('.png', '_900.png'))
