# manglar_lamina.py <plano.json de manglar_plano.mjs> <salida.png>: el Manglar visto de arriba, girado como se ve en pantalla, con sus nombres, sus dos redes (el barro liso por donde llama la voz, y las raíces) y quién hace callar a las ranas
import json, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); W, H = d['W'], d['H']; E = 5; A, B = 384, 306; S = 0.70710678; ca, cb = 196, 150
g = lambda k, t=np.float32: np.array(d[k], dtype=t).reshape(H, W); alto, que, arco, traga, baja, alta = g('alto'), g('que', int), g('arco', int), g('traga', int), g('baja', int), g('alta', int)
py, px = np.mgrid[0:B * E, 0:A * E]; a = px / E - ca; b = py / E - cb; x = 137 + (a + b) * S; y = 137 + (b - a) * S; ok = (x >= 0) & (y >= 0) & (x < W) & (y < H); X = np.clip(x, 0, W - 1).astype(int); Y = np.clip(y, 0, H - 1).astype(int); q = que[Y, X]; h = alto[Y, X]
col = np.array([[18, 30, 34], [84, 92, 62], [158, 134, 100], [112, 92, 66], [66, 78, 74], [150, 118, 78], [132, 122, 100], [30, 48, 56], [18, 30, 34], [150, 118, 78], [70, 56, 44], [12, 16, 18]], np.float32)
im = col[q] * np.clip(0.82 + h * 0.07, 0.55, 1.25)[..., None]; hondo = (baja[Y, X] < 1) & (q != 10); im = np.where(hondo[..., None], np.array([18, 30, 34]), im); im = np.where((traga[Y, X] > 0)[..., None], [196, 110, 84], im); im = np.where((arco[Y, X] > 0)[..., None], [168, 130, 84], im); im = np.where(((baja[Y, X] > 0) & (alta[Y, X] < 1))[..., None], [70, 128, 150], im); im = np.where(((baja[Y, X] < 1) & (alta[Y, X] > 0))[..., None], [126, 196, 206], im); im = np.where(ok[..., None], im, [8, 10, 12])
I = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).convert('RGBA'); D = ImageDraw.Draw(I, 'RGBA'); F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n); P = lambda u, v: ((u + ca) * E, (v + cb) * E)
def c(u, v, r, f, o=None, w=2): X, Y = P(u, v); D.ellipse([X - r, Y - r, X + r, Y + r], fill=f, outline=o, width=w)
for u, v in d['ranas']: c(u, v, 1.6, (206, 232, 92, 170))
for u, v, r, t in [(m[0], m[1], m[2] * E * 0.7, 0) for m in d['mangles']]: c(u, v, r + 2, (58, 88, 52), (16, 24, 16))
for t in d['tragan']: c(t['a'], t['b'], t['r'] * E, None, (255, 120, 90), 3)
for en, bo, de in d['llamados']: X0, Y0 = P(*en[:2]); X1, Y1 = P(*bo); D.line([X0, Y0, X1, Y1], fill=(236, 240, 224, 120), width=2); D.text((X1, Y1), {'nadie': 'tu nombre', 'tuya': 'tu voz', 'tomas': 'Tomás', 'oya': 'Oyá', 'edrin': 'Edrin', 'ysolde': 'Ysolde'}[de], font=F(17), fill=(240, 246, 232), stroke_width=3, stroke_fill=(20, 26, 26), anchor='mm')
for u, v, id, n, e in d['peleas']: X, Y = P(u, v); D.text((X, Y + 15), f"{n} {'debajo' if e else {'hombre_cienaga': 'ciénaga', 'bruja': 'bruja', 'trol_pantano': 'trol', 'arana_cueva': 'arañas', 'diablillo': 'diablillos'}[id]}", font=F(13), fill=(236, 132, 108), stroke_width=2, stroke_fill=(20, 20, 20), anchor='mm')
for u, v in d['marineros']: c(u, v, 10, (250, 214, 110), (20, 20, 20), 3)
for u, v in d['puestos']: c(u, v, 6, (210, 230, 230), (20, 20, 20))
c(*d['campana'], 9, (230, 180, 70), (30, 20, 0))
for u, v in d['cofres']: X, Y = P(u, v); D.rectangle([X - 6, Y - 5, X + 6, Y + 5], fill=(240, 196, 70), outline=(30, 20, 0))
for t in [d['escala']['a'], d['estacada']]: X, Y = P(*t); D.rectangle([X - 11, Y - 4, X + 11, Y + 4], fill=(214, 120, 214), outline=(20, 20, 20))
for u, v, n, p in d['lugares']: X, Y = P(u, v); D.text((X, Y - 20), n.replace('El embarcadero de los que esperaban', 'El Embarcadero'), font=F(23 if p == 'hito' else 18), fill=(255, 250, 236), stroke_width=3, stroke_fill=(16, 18, 16), anchor='mm')
for u, v, t, f in [(-176, -14, 'A LA SELVA', (140, 220, 235)), (120, -80, 'LA CIUDAD HUNDIDA', (110, 230, 240)), (116, 84, 'EL TEMPLO', (255, 170, 90))]: X, Y = P(u, v); D.text((max(95, min(X, A * E - 140)), Y), t, font=F(22), fill=f, stroke_width=3, stroke_fill=(16, 18, 16), anchor='mm')
Y = B * E - 224
for i, (t, f) in enumerate([('barro liso: por ahí llama la voz', (158, 134, 100)), ('barro que traga, con los suyos debajo', (196, 110, 84)), ('raíz: fea, y sostiene', (112, 92, 66)), ('solo con la baja', (70, 128, 150)), ('solo con la alta: troncos', (126, 196, 206)), ('ranas: ahí no hay nadie', (206, 232, 92)), ('marineros de Oyá que todavía están', (250, 214, 110)), ('se abren de un lado', (214, 120, 214))]): D.rectangle([24, Y + i * 26, 46, Y + i * 26 + 16], fill=f, outline=(255, 255, 255)); D.text((56, Y + i * 26 + 8), t, font=F(16), fill=(236, 236, 226), anchor='lm')
D.text((24, 30), 'El Manglar Negro, en gris: todo silencio tiene dueño', font=F(28), fill=(255, 250, 236)); I = I.convert('RGB'); I.save(sys.argv[2]); I.resize((900, int(900 * B / A)), Image.LANCZOS).save(sys.argv[2].replace('.png', '_900.png'))
