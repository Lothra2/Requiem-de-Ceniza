"""(25 dic 2026) Dibujos propios para los iconos del primer grado de siete armas del inventario (garras, mangual, martillo, espada, daga, cimitarra, mandoble): el molde del motor los traia en puros
bloques (las garras sin guante, el mangual pegado al palo sin cadena, el martillo un cubo) y el pintor no tenia de donde agarrarse. Son dibujos planos, en neutro, con su lamina de zonas (metal, mango),
para pintar encima. Uso: python3 bocetos_armas.py [lamina.png]   (escribe molde/ y zona/ de esas claves; despues objetos.py lista y junta, como siempre)"""
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.environ.get('OBJ', '/tmp/sd/objetos'); E = 2; METAL, MANGO = (255, 0, 255), (255, 0, 0)
def ruido(h, w, esc, sem): r = np.random.RandomState(sem).rand(h // esc + 3, w // esc + 3).astype(np.float32); return np.asarray(Image.fromarray(r).resize((w + esc * 2, h + esc * 2), Image.BICUBIC))[:h, :w]
class Hoja:
    def __init__(s, w, h, sem): s.w, s.h = w * E, h * E; s.c = np.zeros((s.h, s.w, 3), np.float32); s.a = np.zeros((s.h, s.w), np.float32); s.z = np.zeros((s.h, s.w, 3), np.uint8); s.Y, s.X = np.mgrid[0:s.h, 0:s.w].astype(np.float32) / E; s.r = ruido(s.h, s.w, 10, sem) - .5; s.r2 = ruido(s.h, s.w, 3, sem + 1) - .5; s.R = np.random.RandomState(sem + 2)
    def pon(s, m, v, tono, zona):
        """m: mascara; v: luz 0..1 por punto; tono: (r,g,b) a plena luz."""
        v = np.clip(v + s.r * .16 + s.r2 * .10, .05, 1.08)[..., None]; s.c = np.where(m[..., None], v * np.float32(tono), s.c); s.a = np.where(m, 1, s.a); s.z[m] = zona
    def poli(s, P): im = Image.new('L', (s.w, s.h)); ImageDraw.Draw(im).polygon([(x * E, y * E) for x, y in P], fill=255); return np.asarray(im) > 127
    def filo(s, izq, der, y0, y1, muesca=6, canal=True):
        """Una hoja entre dos cantos x(y): dos caras, el canal del medio, los filos claros y mellas."""
        t = np.clip((s.Y - y0) / (y1 - y0), 0, 1); a, b = izq(t), der(t); mel = np.zeros_like(s.X)
        for _ in range(muesca): q, l, k = s.R.uniform(.12, .9), s.R.uniform(.004, .012), s.R.uniform(2, 5.5); lado = s.R.rand() < .5; f = np.clip(1 - np.abs(t - q) / l, 0, 1) * k; a, b = (a + f, b) if lado else (a, b - f)
        m = (s.X >= a) & (s.X <= b) & (s.Y >= y0) & (s.Y <= y1); u = (s.X - a) / np.maximum(1, b - a); v = np.where(u < .5, .64 + .16 * u, .40 - .08 * (u - .5)); v = np.where(u < .11, .98, v); v = np.where(u > .90, .80, v)
        if canal: k = (t > .16) & (np.abs(u - .5) < .10); v = np.where(k, np.where(u < .5, .24, .78), v)
        s.pon(m, v + .08 * np.sin(s.Y * .11), (206, 212, 222), METAL)
    def cilindro(s, x0, x1, y0, y1, tono, zona, vert=True, vueltas=0, luz=.0):
        m = (s.X >= x0) & (s.X <= x1) & (s.Y >= y0) & (s.Y <= y1); u = (s.X - x0) / (x1 - x0) if vert else (s.Y - y0) / (y1 - y0); v = .26 + .74 * np.clip(1 - ((u - .32) / .62) ** 2, 0, 1) + luz
        if vueltas: d = ((s.Y + (s.X - x0) * .55) / vueltas) % 1; v = v * np.where(d < .16, .42, .82 + .3 * np.sin(np.pi * d))
        s.pon(m, v, tono, zona)
    def bola(s, x, y, r, tono, zona): q = np.hypot(s.X - x, s.Y - y) / r; l = np.clip(1 - np.hypot(s.X - x + r * .34, s.Y - y + r * .38) / (r * 1.35), 0, 1); s.pon(q <= 1, .16 + .95 * l, tono, zona)
    def pua(s, x, y, ang, largo, ancho, tono=(214, 218, 226)):
        c, k = np.cos(ang), np.sin(ang); px, py = -k, c; m1 = s.poli([(x + px * ancho, y + py * ancho), (x + c * largo, y + k * largo), (x, y)]); m2 = s.poli([(x - px * ancho, y - py * ancho), (x + c * largo, y + k * largo), (x, y)]); cl = py < 0
        s.pon(m1, np.full_like(s.X, .92 if cl else .42), tono, METAL); s.pon(m2, np.full_like(s.X, .42 if cl else .92), tono, METAL)
    def eslabon(s, x, y, ang, a, b, g, tono=(150, 152, 160)): c, k = np.cos(ang), np.sin(ang); u, v = (s.X - x) * c + (s.Y - y) * k, -(s.X - x) * k + (s.Y - y) * c; q = np.hypot(u / a, v / b); m = (q <= 1) & (np.hypot(u / (a - g), v / max(.5, b - g)) >= 1); s.pon(m, .55 - .35 * v / b - .2 * u / a, tono, METAL)
    def fin(s, k):
        for q, x in (('molde', np.dstack([np.clip(s.c, 0, 255), s.a * 255]).astype(np.uint8)), ('zona', np.dstack([s.z, (s.a * 255).astype(np.uint8)]))):
            im = Image.fromarray(x, 'RGBA'); im = im.resize((s.w // E, s.h // E), Image.LANCZOS if q == 'molde' else Image.NEAREST); b = im.getchannel('A').getbbox(); im.crop(b).save(f'{D}/{q}/{k}.png')
CUERO, MADERA, HIERRO = (150, 98, 62), (146, 104, 66), (190, 194, 202)
def empunadura(s, x, y0, y1, a, pomo): s.cilindro(x - a, x + a, y0, y1, CUERO, MANGO, vueltas=15); s.bola(x, y1 + pomo * .7, pomo, HIERRO, METAL); s.cilindro(x - a - 2, x + a + 2, y1 - 5, y1 + 2, HIERRO, METAL)
def cruz(s, x, y, ancho, alto): s.cilindro(x - ancho, x + ancho, y - alto, y + alto, HIERRO, METAL, vert=False); [s.bola(x + d * ancho, y, alto * 1.45, HIERRO, METAL) for d in (-1, 1)]; s.cilindro(x - alto * 1.5, x + alto * 1.5, y - alto * 1.5, y + alto * 1.5, HIERRO, METAL, vert=False, luz=.08)
def espada(w=210, h=640, punta=60, a=26, puno=104, ancho=78, sem=3):
    s = Hoja(w, h, sem); x = w / 2; yc = h - puno - 34; q = punta / (yc - 8); s.filo(lambda t: x - a * np.minimum(1, t / q) ** .8 * (1 - .10 * (1 - t)), lambda t: x + a * np.minimum(1, t / q) ** .8 * (1 - .10 * (1 - t)), 8, yc); empunadura(s, x, yc, yc + puno, a * .46 + 3, a * .62 + 3); cruz(s, x, yc, ancho, 9); return s
def cimitarra():
    s = Hoja(250, 600, 11); c = lambda t: 150 - 74 * (1 - t) ** 1.7; g = lambda t: (13 + 12 * np.sin(np.pi * np.clip((1 - t) * 1.25, 0, 1)) ** 2) * np.clip(t / .17, 0, 1) ** .75
    s.filo(lambda t: c(t) - g(t) * .8, lambda t: c(t) + g(t) * 1.15, 8, 474, muesca=6, canal=False); empunadura(s, 150, 470, 556, 14, 17); cruz(s, 150, 470, 62, 8); return s
def martillo():
    s = Hoja(250, 740, 21); s.cilindro(112, 138, 8, 640, MADERA, MANGO); s.cilindro(109, 141, 560, 716, CUERO, MANGO, vueltas=17); s.cilindro(107, 143, 708, 728, HIERRO, METAL)
    m = s.poli([(14, 58), (30, 40), (220, 40), (236, 58), (236, 148), (220, 166), (30, 166), (14, 148)]); s.pon(m, .60 - (s.Y - 40) / 126 * .26 + (s.X - 14) / 222 * -.10, (196, 198, 206), METAL); s.pon(s.poli([(30, 40), (220, 40), (212, 54), (38, 54)]), np.full_like(s.X, .98), (206, 208, 214), METAL); s.pon(s.poli([(14, 58), (30, 40), (38, 54), (28, 66), (28, 142), (14, 148)]), np.full_like(s.X, .84), (200, 202, 210), METAL); s.pon(s.poli([(236, 58), (220, 40), (212, 54), (222, 66), (222, 142), (236, 148)]), np.full_like(s.X, .30), (190, 192, 200), METAL)
    for x in (70, 180): s.cilindro(x - 9, x + 9, 36, 170, (168, 172, 182), METAL); [s.bola(x, y, 5, HIERRO, METAL) for y in (58, 103, 148)]
    s.cilindro(104, 146, 28, 42, HIERRO, METAL); s.cilindro(106, 144, 166, 186, HIERRO, METAL); return s
def mangual():
    s = Hoja(400, 640, 31); s.cilindro(34, 66, 60, 470, MADERA, MANGO); s.cilindro(31, 69, 440, 600, CUERO, MANGO, vueltas=18); s.cilindro(29, 71, 594, 618, HIERRO, METAL); s.cilindro(28, 72, 52, 92, HIERRO, METAL); s.bola(50, 44, 22, HIERRO, METAL); s.cilindro(29, 71, 200, 212, HIERRO, METAL)
    P = [(84, 46, .25), (116, 62, .75), (142, 92, 1.0), (163, 128, 1.05), (182, 164, 1.05)]; [s.eslabon(x, y, a, 23, 13, 7) for x, y, a in P]
    x, y, r = 238, 270, 84
    for i, a in enumerate(np.linspace(0, 2 * np.pi, 11)[:-1] + .2): s.pua(x + np.cos(a) * r * .86, y + np.sin(a) * r * .86, a, 62, 15)
    s.bola(x, y, r, (186, 190, 200), METAL); [s.pua(x + dx, y + dy, a, 40, 14) for dx, dy, a in ((-30, -26, -2.4), (28, -30, -.8), (-8, 30, 1.9), (42, 22, .5))]; s.eslabon(196, 192, 1.1, 20, 15, 7); return s
def garras(k):
    """Las de primer grado son las del segundo en hierro viejo: el guante de cuero con sus tres garras."""
    for q in ('molde', 'zona'):
        im = Image.open(f'{D}/{q}/arma_garras_1_.png').convert('RGBA')
        if q == 'molde': c = np.asarray(im, np.float32); g = c[..., :3] @ np.float32([.3, .59, .11]); n = ruido(c.shape[0], c.shape[1], 6, 41)[..., None]; c = np.dstack([(c[..., :3] * .35 + g[..., None] * .65) * (.62 + .24 * n), c[..., 3]]); im = Image.fromarray(c.clip(0, 255).astype(np.uint8), 'RGBA')
        im.save(f'{D}/{q}/{k}.png')
HACE = {'espada_0': lambda: espada(), 'daga_0': lambda: espada(240, 560, 80, 36, 96, 78, 5), 'mandoble_0': lambda: espada(250, 780, 74, 29, 176, 98, 7), 'cimitarra_0': cimitarra, 'martillo_0': martillo, 'mangual_0': mangual}
if __name__ == '__main__':
    K = []
    for n, f in HACE.items():
        for g in ('', 'G'): f().fin(f'arma_{n}_{g}'); K.append(f'arma_{n}_{g}')
    for g in ('', 'G'): garras(f'arma_garras_0_{g}'); K.append(f'arma_garras_0_{g}')
    print(','.join(K))
    if len(sys.argv) > 1:
        S = Image.new('RGB', (1500, 640), (60, 60, 70)); x = 0
        for k in K[::2]:
            for q in ('molde', 'zona'): m = Image.open(f'{D}/{q}/{k}.png'); e = min(1, 620 / m.height) * .82; m = m.resize((int(m.width * e), int(m.height * e))); S.paste(m, (x, 8), m) if q == 'molde' else S.paste(m.resize((m.width // 4, m.height // 4)), (x, 500), m.resize((m.width // 4, m.height // 4))); x += (m.width + 8) if q == 'molde' and 0 else 0
            x += int(Image.open(f'{D}/molde/{k}.png').width * .82) + 14
        S.save(sys.argv[1])
