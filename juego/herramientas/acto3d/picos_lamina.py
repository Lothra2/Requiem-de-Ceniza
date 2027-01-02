#!/usr/bin/env python3
# picos_lamina.py <plano.json> <salida.png> [ancho] [limpio]: el plano de los Picos como se ve en pantalla, con el sol rasante de verdad (cada sombra sale de la altura de lo que la tira) y las filas de huellas encima. El json sale de picos_plano.mts. Con `limpio`, sin letreros. Cuenta sorpresas.
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D = json.load(open(sys.argv[1])); W, H, CX, CY = D['W'], D['H'], D['CX'], D['CY']; S = 9; A0, A1, B0, B1 = -140, 132, -146, 142; IW, IH = (A1 - A0) * S, (B1 - B0) * S; S2 = math.sqrt(.5)
alto = np.array(D['alto'], np.float32).reshape(H, W); pisa = np.array(D['pisa'], np.uint8).reshape(H, W); mat = np.array(D['mat'], np.uint8).reshape(H, W)
F = lambda n, g=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if g else ''), n)
jj, ii = np.mgrid[0:IH, 0:IW]; a = A0 + ii / S; b = B0 + jj / S; x = CX + (a + b) * S2 - .5; y = CY + (b - a) * S2 - .5
def mu(Q, x, y):
    x0 = np.clip(np.floor(x).astype(int), 0, W - 2); y0 = np.clip(np.floor(y).astype(int), 0, H - 2); fx = np.clip(x - x0, 0, 1); fy = np.clip(y - y0, 0, 1); return (Q[y0, x0] * (1 - fx) + Q[y0, x0 + 1] * fx) * (1 - fy) + (Q[y0 + 1, x0] * (1 - fx) + Q[y0 + 1, x0 + 1] * fx) * fy
den = (x > 0) & (y > 0) & (x < W - 1) & (y < H - 1); h = mu(alto, x, y); L = np.array([-.74, .30, .36]); L /= np.linalg.norm(L); hor = math.hypot(L[0], L[2]); sol = np.ones_like(h); dx, dz, dy = L[0] / hor, L[2] / hor, L[1] / hor
for k in range(1, 170): t = k * .5 * (1 + k * .004); q = mu(alto, x + dx * t, y + dz * t); sol = np.minimum(sol, np.clip(1 - (q - (h + .25 + dy * t)) / .5, 0, 1))
gx = (mu(alto, x + .6, y) - mu(alto, x - .6, y)) / 1.2; gz = (mu(alto, x, y + .6) - mu(alto, x, y - .6)) / 1.2; nl = np.sqrt(gx * gx + gz * gz + 1); ndl = np.clip((-gx * L[0] + L[1] - gz * L[2]) / nl, 0, 1)
COL = np.array([[214, 220, 232], [176, 170, 166], [92, 94, 108], [112, 96, 82], [150, 148, 156], [96, 140, 158]], np.float32); m = mat[np.clip(np.round(y).astype(int), 0, H - 1), np.clip(np.round(x).astype(int), 0, W - 1)]; c = COL[m]; pi = pisa[np.clip(np.round(y).astype(int), 0, H - 1), np.clip(np.round(x).astype(int), 0, W - 1)]
luz = (np.array([.30, .40, .62]) + np.array([1.9, 1.28, .74])[None, None, :] * (sol * ndl)[..., None]); im = c * luz * (1 - .30 * (pi == 0))[..., None] * (.86 + .006 * h)[..., None]; im = np.where(den[..., None], im, np.array([16, 18, 26])); im = 255 * (1 - np.exp(-im / 170)) * 1.13; im = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im, 'RGBA'); P = lambda a, b: ((a - A0) * S, (b - B0) * S)
CF = {'nino': (20, 190, 210, 255), 'kari': (90, 170, 80, 255), 'kari2': (90, 170, 80, 255), 'padre': (40, 110, 60, 255), 'vieja': (170, 110, 40, 255), 'tuya': (214, 30, 40, 255), 'oso': (90, 60, 40, 255)}
SIETE = ('uno', 'agua', 'espaldas', 'espaldas2', 'enfermo', 'enfermo2', 'carga', 'carga2', 'carga3', 'borde', 'cuenta'); limpio = len(sys.argv) > 4
if 'TUYA' not in D: D['TUYA'] = []
for f in D['FILAS']:
    col = CF.get(f['id'], (30, 46, 120, 255) if f['id'] in SIETE else (86, 52, 110, 235)); w = 3 if f['id'] in SIETE else 2; L0 = f['L']; step = (f.get('paso') or .78) * 1.6; acc = 0
    for (a0, b0), (a1, b1) in zip(L0, L0[1:]):
        l = math.hypot(a1 - a0, b1 - b0); t = acc
        while t < l: q = P(a0 + (a1 - a0) * t / l, b0 + (b1 - b0) * t / l); d.ellipse([q[0] - w, q[1] - w, q[0] + w, q[1] + w], fill=col); t += step
        acc = t - l
if not limpio:
    d.line([P(*q) for q in D['ruta'][::3]], fill=(255, 150, 40, 150), width=4); T = D['TOBOGAN']; d.line([P(q[0], q[1]) for q in T], fill=(120, 230, 255, 190), width=10)
    for m0 in D['MANADAS']: d.line([P(*q) for q in m0['L'] + m0['L'][:1]], fill=(250, 250, 250, 90), width=3)
    def letra(a, b, t, n=24, c=(255, 250, 235), g=False): q = P(a, b); d.text(q, t, font=F(n, g), fill=c, anchor='mm', stroke_width=4, stroke_fill=(10, 12, 18))
    for E in D['ENTIERROS']:
        for p in E['P']: q = P(*p); d.ellipse([q[0] - 9, q[1] - 9, q[0] + 9, q[1] + 9], outline=(200, 30, 40, 255) if not E.get('vivo') else (255, 170, 60, 255), width=4)
    for p in D['GUARDIA']: q = P(*p); d.ellipse([q[0] - 7, q[1] - 7, q[0] + 7, q[1] + 7], fill=(200, 30, 40, 255))
    for p in D['POZOS']: q = P(*p); d.ellipse([q[0] - 8, q[1] - 6, q[0] + 8, q[1] + 6], fill=(20, 22, 40, 255))
    S0 = D['SITIOS']; X = lambda k: S0[k]
    for t, k, du, dv, n in [('EL FORTÍN', 'sale', 0, 6, 26), ('donde empieza el sol', 'filo', -14, 3, 20), ('EL CAMPO DE LOS SIETE', 'campo', 2, 6.4, 24), ('las piedras volteadas', 'piedras', -4, 5.4, 20), ('LA LAGUNA y la Vieja', 'laguna', 3, 9, 22), ('el trineo', 'trineo', 0, 4.4, 20), ('LOS TÚMULOS', 'tumba', -10, 6.6, 24), ('la cueva del que volvió', 'cueva1', -4, -8, 20), ('el campo liso', 'liso', 1, -5, 20), ('el paso', 'paso', 0, -7.4, 20), ('el fuego', 'fogata', 7.4, -3, 20), ('el abrigo', 'abrigo', -3, 7.6, 20), ('EL RISCO DEL VIGÍA', 'vigia', 2, -11.4, 24), ('el altar', 'altar', 9, -1, 20), ('la de la carta', 'mujer', 4, -9, 20), ('el de pie', 'parado', -2, 4.4, 20), ('LAS MINAS', 'minas', 7, -12, 24), ('la cueva del oso', 'oso', -4, -6, 20), ('LA CORNISA', 'filo_cornisa', 0, -4, 24), ('el hueco de Kari', 'hueco_kari', 7, 4.4, 20), ('los seis pozos', 'pozos', 2, 9, 20), ('EL GLACIAR', 'glaciar', -2, 8, 24), ('EL TOBOGÁN', 'cabo', 30, 26, 24), ('LA CUMBRE', 'cumbre', 0, -5, 28)]: letra(X(k)[0] + du, X(k)[1] + dv, t, n, g=n > 21)
    BX = Image.new('RGB', (im.width, 210), (18, 20, 28)); bd = ImageDraw.Draw(BX); xx = 30
    for t, col in [('los siete', (70, 96, 200)), ('la perra', (190, 130, 60)), ('el niño descalzo', (20, 190, 210)), ('Kari y su papá', (90, 170, 80)), ('tu misma bota', (214, 30, 40)), ('los que bajan de noche', (140, 90, 176)), ('por donde va el que no mira', (255, 150, 40)), ('las manadas', (220, 220, 220)), ('quien espera abajo', (220, 40, 50)), ('los que respiran', (255, 170, 60))]:
        if xx > im.width - 420: break
        bd.ellipse([xx, 22, xx + 24, 46], fill=col); bd.text((xx + 32, 34), t, font=F(24), fill=(236, 232, 224), anchor='lm'); xx += 62 + bd.textlength(t, font=F(24))
    for k, t in enumerate(['Las filas punteadas son huellas de anoche. Siete salen del Fortín: uno se aparta detrás de la primera piedra, otro va por agua a la laguna, otro camina de espaldas hasta una cueva y a otro lo cargan.', 'Al fuego llegan tres filas. Una se acaba en el filo de la cornisa, otra en el risco del vigía y otra mirando para atrás. La roja sale de una piedra volteada y termina parada en la cumbre.', 'El sol está a 17 grados: cada sombra es la de verdad. 272 por 288 celdas de pantalla.']): bd.text((30, 84 + k * 42), t, font=F(23), fill=(222, 218, 208), anchor='lm')
    bd.text((im.width - 30, 190), 'Cuenta sorpresas: a Rick no', font=F(24, True), fill=(255, 120, 110), anchor='rm'); O = Image.new('RGB', (im.width, im.height + 210)); O.paste(im.convert('RGB'), (0, 0)); O.paste(BX, (0, im.height)); im = O
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1800; im.convert('RGB').resize((w, int(im.height * w / im.width)), Image.LANCZOS).save(sys.argv[2])
