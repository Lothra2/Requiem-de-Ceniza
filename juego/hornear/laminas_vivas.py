"""El prólogo vivo (ui/lamina_viva.ts, 23 dic 2026): los cinco óleos de la intro en alta (los mismos de laminas_intro.py, que salían a 480 x 270) y, por cada uno,
su guía: R cuánto corre la nube o el humo, G cuánto se mueve la tela, B lo cerca que está (para que la cámara tenga hondura) y A el haz de luz. Lo que se mueve por
su cuenta (las hojas de Vesperio, su brasa, la astilla) se quita de la pintura y se rellena el cielo detrás; las hojas salen recortadas aparte.
Uso: python3 juego/hornear/laminas_vivas.py  -> public_prueba/mov/extra/portada/prologo/{p1..p5.webp, g1..g5.png, hoja0..5.webp}. Coordenadas a mano sobre la pintura a 1000 x 562."""
import os, numpy as np, cv2
from PIL import Image
SRC = '/tmp/requiem-pruebas/intro_hf'; R = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(R, '../public_prueba/mov/extra/portada/prologo'); os.makedirs(SAL, exist_ok=True)
W, H = 1600, 900; K = W / 1000.0; GW, GH = 256, 144; Q = 89
def lee(n, k): im = cv2.imread(f'{SRC}/lamina_{n}_{k}.png'); return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
Y, X = np.mgrid[0:GH, 0:GW].astype(np.float32); X = (X + .5) / GW * 1000; Y = (Y + .5) / GH * 562
def pol(pts, b=0): m = np.zeros((GH * 4, GW * 4), np.float32); cv2.fillPoly(m, [np.int32([(x * GW * 4 / 1000, y * GH * 4 / 562) for x, y in pts])], 1.0); m = cv2.resize(m, (GW, GH), interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(m, (0, 0), b) if b else m
def eli(x, y, rx, ry, p=1.0): return np.clip(1.25 - np.hypot((X - x) / rx, (Y - y) / ry), 0, 1) ** p
def lin(xs, ys): return np.interp(X[0], xs, ys)[None, :]
def suave(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def guia(n, r, g, b, a): Image.fromarray((np.dstack([np.broadcast_to(np.clip(c, 0, 1), (GH, GW)) for c in (r, g, b, a)]) * 255).astype(np.uint8), 'RGBA').save(f'{SAL}/g{n}.png', optimize=True)
def pinta(n, im): Image.fromarray(im[..., ::-1]).save(f'{SAL}/p{n}.webp', quality=Q, method=6); print('p%d' % n, os.path.getsize(f'{SAL}/p{n}.webp') // 1024, 'KB')
def borra(im, m, r=7): return cv2.inpaint(im, m.astype(np.uint8), r, cv2.INPAINT_TELEA)
Z = np.zeros((GH, GW), np.float32)
def lejos(solido, an):  # cuánto puede correr la nube sin traerse un pedazo de lo sólido (la cara, el manto): nunca más que lo que le falta hasta ello
    d = cv2.distanceTransform((solido < .12).astype(np.uint8), cv2.DIST_L2, 5) * 1000 / GW; return np.clip((d - 3) / (an * .8), 0, 1)
# 1. la cara y la brasa
hor = lin([0, 100, 200, 300, 400, 500, 620, 700, 780, 900, 1000], [300, 330, 360, 395, 390, 405, 430, 440, 400, 350, 330]); cara = eli(500, 175, 150, 215); cerca = np.maximum(suave(Y, 440, 545), np.maximum(pol([(0, 300), (60, 300), (170, 380), (240, 430), (240, 562), (0, 562)], 3), pol([(700, 470), (770, 430), (900, 390), (1000, 370), (1000, 562), (700, 562)], 3)) * .9)
im = lee(1, 1); solida = np.maximum(cara * 1.2, suave(Y - hor, -14, 4))
guia(1, np.minimum(suave(hor - Y, 0, 60) * (1 - cara * .92), lejos(solida, 34)), Z, np.maximum(np.maximum(cara * .16, suave(Y - hor, -10, 40) * .34), cerca), Z); pinta(1, im)
# (y la misma antes de que se abra: sin la grieta, sin la brasa y sin su resplandor en la nieve. El pincel la abre por su camino)
c1 = cv2.resize(im, (1000, 562), interpolation=cv2.INTER_AREA); f = c1.astype(np.float32); y1, x1 = np.mgrid[0:562, 0:1000].astype(np.float32); cam = np.zeros((562, 1000), np.uint8)
for a, b in zip(GR := [(528, -5), (585, 60), (607, 118), (604, 165), (596, 232), (640, 308), (672, 366), (704, 432)], GR[1:]): cv2.line(cam, a, b, 1, 3)
for rama in ([(700, 15), (668, 70), (640, 150), (606, 172)], [(600, 235), (575, 262), (556, 318), (530, 372)], [(596, 235), (640, 260), (680, 215), (760, 100)], [(604, 170), (690, 185), (760, 150)]): cv2.polylines(cam, [np.int32(rama)], False, 1, 3)
dc = cv2.distanceTransform((1 - cam).astype(np.uint8), cv2.DIST_L2, 5); zona = np.clip(1.25 - dc / 95, 0, 1); cal = f[..., 2] - f[..., 0] * 1.05; brillo = ((cal > 26) & (zona > .05)).astype(np.uint8); cv2.ellipse(brillo, (702, 424), (17, 17), 0, 0, 360, 1, -1)
brillo = cv2.dilate(brillo, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))); c1 = cv2.inpaint(c1, brillo, 9, cv2.INPAINT_TELEA).astype(np.float32); m = cv2.GaussianBlur(brillo.astype(np.float32), (0, 0), 4)[..., None]; c1 = c1 * (1 - m) + cv2.GaussianBlur(c1, (0, 0), 3.5) * m
nieve = np.clip(1.3 - np.hypot((x1 - 715) / 150, (y1 - 440) / 85), 0, 1); w = np.clip(np.maximum(zona * 1.2, nieve * 1.6), 0, 1)[..., None]; lu = c1 @ np.float32([.11, .59, .30]); fr1 = lu[..., None] * np.float32([1.10, 1.0, .93]) * (1 - nieve * .42)[..., None]; c1 = c1 * (1 - w) + fr1 * w
gra = np.random.default_rng(3).normal(0, 2.4, (562, 1000)); c1 = c1 + (cv2.GaussianBlur(gra, (0, 0), .8) * 1.6)[..., None] * m; Image.fromarray(np.clip(c1, 0, 255).astype(np.uint8)[..., ::-1]).save(f'{SAL}/c1.webp', quality=88, method=6); print('c1', os.path.getsize(f'{SAL}/c1.webp') // 1024, 'KB')
# 2. el yunque y los cinco sellos
humo = pol([(500, 0), (640, 0), (600, 120), (560, 255), (500, 262), (490, 160)], 5); mon = np.maximum.reduce([pol([(230, 95), (370, 95), (400, 260), (385, 320), (215, 320)], 3) * .42, pol([(620, 90), (760, 90), (790, 310), (620, 300)], 3) * .42, pol([(405, 115), (495, 115), (505, 240), (400, 240)], 3) * .24, pol([(60, 105), (245, 105), (245, 400), (0, 420)], 3) * .66, pol([(755, 110), (900, 110), (1000, 400), (770, 400)], 3) * .66])
guia(2, humo, mon * .0, np.maximum(np.maximum(mon, pol([(400, 255), (620, 265), (610, 400), (400, 400)], 2) * .56), suave(Y, 300, 540) * 1.0), Z); pinta(2, lee(2, 0))
# 3. las siete voces
vaho = np.maximum.reduce([eli(x, y, 34, 17) for x, y in [(172, 187), (287, 189), (400, 201), (505, 196), (614, 196), (734, 198), (832, 191)]]); nave = pol([(380, 0), (640, 0), (600, 140), (420, 140)], 8) * .6
frailes = np.maximum.reduce([pol([(100, 130), (165, 130), (220, 440), (15, 460)], 3) * .72, pol([(835, 130), (900, 130), (975, 460), (790, 440)], 3) * .72, pol([(200, 138), (270, 138), (315, 390), (200, 390)], 3) * .5, pol([(735, 145), (800, 145), (790, 400), (690, 400)], 3) * .5, pol([(310, 155), (380, 155), (425, 350), (305, 350)], 3) * .34, pol([(620, 155), (670, 155), (695, 350), (585, 350)], 3) * .34, pol([(455, 155), (550, 155), (555, 335), (450, 335)], 3) * .28])
guia(3, np.maximum(vaho, nave), Z, np.maximum(np.maximum(frailes, pol([(275, 380), (400, 335), (620, 335), (735, 390), (720, 490), (280, 490)], 3) * .74), suave(Y, 380, 540)), Z); pinta(3, lee(3, 0))
# 4. Vesperio en la torre: sin las hojas que vuelan ni la brasa (van aparte)
im = lee(4, 0); L = im.astype(np.float32).mean(2); quita = np.zeros((H, W), np.uint8)
for i, (x0, y0, x1, y1) in enumerate([(306, 192, 366, 238), (526, 246, 590, 282), (582, 276, 640, 316), (512, 319, 582, 353), (612, 341, 668, 377), (530, 396, 608, 440)]):
    a, b, c, d = [int(v * K) for v in (x0, y0, x1, y1)]; r = L[b:d, a:c]; f = cv2.GaussianBlur(cv2.erode(r, np.ones((41, 41), np.uint8)), (0, 0), 12); m = (r > f + 17).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8); bor = m.copy()
    # (el papel de verdad: lo claro y gris es suyo, lo que no llega es cielo, y el borde lo decide GrabCut)
    t = np.full(r.shape, cv2.GC_BGD, np.uint8); t[m > 0] = cv2.GC_PR_BGD; t[(m > 0) & (r > f + 30)] = cv2.GC_PR_FGD; t[(m > 0) & (r > f + 46)] = cv2.GC_FGD; g0, g1 = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(cv2.convertScaleAbs(im[b:d, a:c], alpha=1.6), t, None, g0, g1, 5, cv2.GC_INIT_WITH_MASK); m = ((t == 1) | (t == 3)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)
    al = np.clip((cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8) - .3) / .5, 0, 1); ys, xs = np.where(m); q = (slice(max(0, ys.min() - 3), ys.max() + 4), slice(max(0, xs.min() - 3), xs.max() + 4)); Image.fromarray(np.dstack([im[b:d, a:c][q][..., ::-1], al[q] * 255]).astype(np.uint8), 'RGBA').save(f'{SAL}/hoja{i}.webp', quality=90, exact=True); quita[b:d, a:c] |= cv2.dilate(bor, np.ones((9, 9), np.uint8)); print('hoja', i, im[b:d, a:c][q].shape)
col = np.zeros((H, W), np.uint8); cv2.line(col, (int(884 * K), int(196 * K)), (int(786 * K), int(349 * K)), 1, int(26 * K)); cv2.circle(col, (int(789 * K), int(345 * K)), int(24 * K), 1, -1); rj = (im[..., 2].astype(int) - im[..., 0] > 6); quita |= cv2.dilate((col & rj).astype(np.uint8), np.ones((7, 7), np.uint8)) & col
im = borra(im, quita, 9); cd = cv2.GaussianBlur(quita.astype(np.float32), (0, 0), 3)[..., None]; im = np.where(cd > .02, im * (1 - cd) + cv2.GaussianBlur(im, (0, 0), 3) * cd, im).astype(np.float32)
y4, x4 = np.mgrid[0:H, 0:W].astype(np.float32) / K; hal = np.exp(-((x4 - 795) ** 2 + (y4 - 330) ** 2) / (2 * 62 ** 2)) + np.exp(-((x4 - 850) ** 2 + (y4 - 250) ** 2) / (2 * 42 ** 2)); im[..., 2] -= np.maximum(0, im[..., 2] - im[..., 1] * 1.04 - 4) * np.clip(hal * 1.3, 0, 1); im = np.clip(im, 0, 255).astype(np.uint8)
fig = pol([(405, 160), (460, 155), (465, 210), (540, 145), (555, 150), (540, 235), (490, 245), (505, 440), (500, 470), (400, 470), (330, 430), (300, 260), (400, 240)], 2); torre = pol([(0, 0), (265, 0), (285, 60), (265, 230), (270, 390), (0, 390)], 2); cast = pol([(690, 562), (700, 480), (770, 400), (880, 320), (930, 400), (1000, 350), (1000, 562)], 4); rep = pol([(0, 380), (270, 385), (420, 460), (650, 480), (620, 562), (0, 562)], 3)
manto = np.maximum(pol([(292, 250), (400, 238), (412, 300), (408, 440), (335, 445), (330, 330)], 4), eli(420, 172, 24, 26) * .5) * suave(-X, -418, -330) + pol([(490, 330), (512, 350), (505, 400), (488, 400)], 3) * .7 + pol([(495, 190), (540, 180), (542, 240), (500, 240)], 3) * .4; hueco = pol([(80, 180), (180, 130), (185, 330), (80, 330)], 3)
cielo4 = np.clip(1 - np.maximum.reduce([fig, torre * (1 - hueco * .0), rep, cast * .85]) * 1.2, 0, 1) * suave(-Y, -500, -380); cielo4 = np.minimum(cielo4, lejos(np.maximum.reduce([cv2.dilate(fig, np.ones((3, 3))), eli(424, 172, 32, 34), eli(552, 150, 20, 20), torre, rep, cast]), 40)); guia(4, np.maximum(cielo4, pol([(560, 420), (760, 380), (760, 562), (620, 562)], 8) * .5), np.clip(manto, 0, 1), np.maximum.reduce([cast * .22, torre * .62, fig * .80, rep * .95]), Z); pinta(4, im)
# (y el cielo antes de rajarse)
c4 = cv2.resize(im, (1000, 562), interpolation=cv2.INTER_AREA); f = c4.astype(np.float32); cam = np.zeros((562, 1000), np.uint8)
for pts in ([(500, 0), (512, 24), (560, 52), (592, 78), (634, 98), (636, 122), (668, 142), (690, 158), (722, 186)], [(560, 52), (585, 95), (606, 150), (610, 190)], [(600, 80), (650, 70), (665, 95)]): cv2.polylines(cam, [np.int32(pts)], False, 1, 3)
dc = cv2.distanceTransform((1 - cam).astype(np.uint8), cv2.DIST_L2, 5); zona = np.clip(1.25 - dc / 60, 0, 1); br = (((f[..., 2] - f[..., 0] * .9) > 14) & (zona > .05)).astype(np.uint8); br = cv2.dilate(br, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
c4 = cv2.inpaint(c4, br, 9, cv2.INPAINT_TELEA).astype(np.float32); m = cv2.GaussianBlur(br.astype(np.float32), (0, 0), 4)[..., None]; c4 = c4 * (1 - m) + cv2.GaussianBlur(c4, (0, 0), 3) * m; w = np.clip(zona * 1.2, 0, 1)[..., None]; lu = (c4 @ np.float32([.11, .59, .30]))[..., None]; c4 = c4 * (1 - w) + lu * np.float32([1.22, .92, 1.0]) * w
Image.fromarray(np.clip(c4, 0, 255).astype(np.uint8)[..., ::-1]).save(f'{SAL}/c4.webp', quality=88, method=6); print('c4', os.path.getsize(f'{SAL}/c4.webp') // 1024, 'KB')
# 5. el que duerme: sin la astilla (baja sola por el haz)
im = lee(5, 0); m = np.zeros((H, W), np.uint8); cv2.ellipse(m, (int(508 * K), int(246 * K)), (int(9 * K), int(20 * K)), 0, 0, 360, 1, -1); im = borra(im, m, 9)
haz = pol([(355, 0), (450, 0), (610, 300), (470, 305)], 9); cuer = pol([(335, 300), (420, 292), (620, 305), (780, 360), (800, 400), (560, 430), (330, 390)], 3)
guia(5, pol([(490, 180), (600, 190), (570, 300), (500, 305)], 8), np.clip(eli(520, 330, 95, 42), 0, 1) * cuer, np.maximum(np.maximum(cuer * .62, suave(Y, 330, 545)), np.maximum(pol([(0, 0), (115, 0), (110, 420), (0, 450)], 6), pol([(890, 0), (1000, 0), (1000, 450), (900, 420)], 6)) * .5), haz); pinta(5, im)
print('total', sum(os.path.getsize(os.path.join(SAL, f)) for f in os.listdir(SAL)) // 1024, 'KB')
