"""El HUD pintado (23 dic 2026): recorta las piezas de las dos pinturas de concepto del HUD que Rick eligió (el rosetón en ruinas, concepto_2, y la gárgola con el
monje de la vela, concepto_0; juego/herramientas/b3d/referencias/hud) y las deja sueltas con su transparencia, para que el juego las arme a la medida de cada pantalla
(ui/hud_pintado.ts). El líquido de los orbes, los íconos, las cifras y todo lo que late lo pinta el juego: acá solo va la piedra, el hierro y el vidrio.
Uso: python3 juego/hornear/hud_pintado/recortar.py [lámina.png]  -> public_prueba/mov/extra/hud/{hud.webp, hud.json}"""
import os, sys, json, numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); REF = os.path.join(R, '../../herramientas/b3d/referencias/hud'); SAL = os.path.join(R, '../../public_prueba/mov/extra/hud'); os.makedirs(SAL, exist_ok=True)
C0 = cv2.imread(f'{REF}/concepto_0.jpg'); C2 = cv2.imread(f'{REF}/concepto_2.jpg'); piezas = {}

def pol(sh, pts, ox=0, oy=0): m = np.zeros(sh[:2], np.uint8); cv2.fillPoly(m, [np.int32([(round(x - ox), round(y - oy)) for x, y in pts])], 1, lineType=cv2.LINE_8); return m
def disco(sh, cx, cy, r): y, x = np.mgrid[0:sh[0], 0:sh[1]].astype(np.float32); return np.clip(r + .5 - np.hypot(x - cx, y - cy), 0, 1)
def borde(im, a, k=.55, w=4.0):  # el canto se hunde en sombra: el fondo de la pintura nunca asoma como un halo
    d = cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5); return im.astype(np.float32) * (k + (1 - k) * np.clip(d / w, 0, 1))[..., None]
def agarra(im, m, dentro=9, fuera=5, it=5):  # el recorte a mano dice dónde está; GrabCut encuentra el canto de verdad
    t = np.full(m.shape, cv2.GC_BGD, np.uint8); t[cv2.dilate(m, np.ones((fuera * 2 + 1,) * 2, np.uint8)) > 0] = cv2.GC_PR_BGD; t[m > 0] = cv2.GC_PR_FGD; t[cv2.erode(m, np.ones((dentro * 2 + 1,) * 2, np.uint8)) > 0] = cv2.GC_FGD
    a, b = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(cv2.convertScaleAbs(im, alpha=1.7, beta=6), t, None, a, b, it, cv2.GC_INIT_WITH_MASK); r = ((t == 1) | (t == 3)).astype(np.uint8); r = cv2.morphologyEx(r, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(r); return (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)
def mata(m, s=.9): return np.clip((cv2.GaussianBlur(m.astype(np.float32), (0, 0), s) - .28) / .5, 0, 1)
def pieza(id, im, a, esc=1.0, luz=1.0, gam=1.0, ancla=None, **o):
    ys, xs = np.where(a > .01); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; im = im[y0:y1, x0:x1].astype(np.float32); a = a[y0:y1, x0:x1].astype(np.float32)
    im = np.clip(np.power(np.clip(im / 255, 0, 1), gam) * luz * 255, 0, 255); pm = np.dstack([im * a[..., None], a * 255]); w, h = max(1, round((x1 - x0) * esc)), max(1, round((y1 - y0) * esc))
    if esc != 1: pm = cv2.resize(pm, (w, h), interpolation=cv2.INTER_AREA if esc < 1 else cv2.INTER_CUBIC)
    al = np.clip(pm[..., 3], 0, 255); rgb = np.where(al[..., None] > .5, pm[..., :3] * 255 / np.maximum(al[..., None], .5), 0); piezas[id] = (np.dstack([np.clip(rgb, 0, 255)[..., ::-1], al]).astype(np.uint8), dict(o, **({'ancla': [round((ancla[0] - x0) * esc, 1), round((ancla[1] - y0) * esc, 1)]} if ancla else {})))

# ---------------------------------------------------------------- 1. las casas de los orbes (C2): el aro de hierro con sus cuatro púas, las espinas de abajo y la piedra rota que lo sostiene
def casa(id, x0, x1, cx, cy, r, espejo):
    im = C2[960:1584, x0:x1].copy(); oy = 960; sh = im.shape; X = (lambda x: 2 * cx - x) if espejo else (lambda x: x); D = 339
    f = lambda pts: pol(sh, [((cx + (x - D) * (-1 if espejo else 1)) - x0, y - oy) for x, y in pts]) if not espejo else pol(sh, [((cx - (x - D)) - x0, y - oy) for x, y in pts])
    aro = disco(sh, cx - x0, cy - oy, 205); hoyo = disco(sh, cx - x0, cy - oy, r)
    piedra = f([(4, 1584), (6, 1462), (12, 1448), (36, 1444), (40, 1410), (58, 1396), (66, 1340), (60, 1290), (74, 1262), (150, 1258), (160, 1330), (210, 1400), (280, 1432), (400, 1432), (470, 1396), (520, 1330), (538, 1262), (606, 1258), (612, 1310), (606, 1390), (612, 1450), (626, 1456), (626, 1584)])
    puas = f([(22, 1233), (46, 1222), (90, 1226), (118, 1206), (138, 1188), (148, 1214), (184, 1234), (150, 1250), (142, 1292), (118, 1266), (60, 1246), (40, 1252)]) | f([(492, 1235), (530, 1216), (541, 1190), (556, 1200), (566, 1222), (618, 1236), (580, 1246), (560, 1262), (545, 1290), (534, 1254)])
    pua = f([(341, 962), (350, 1006), (366, 978), (392, 966), (388, 986), (372, 996), (376, 1012), (404, 996), (414, 1006), (392, 1036), (366, 1046), (354, 1066), (338, 1098), (326, 1066), (316, 1044), (286, 1036), (262, 1010), (270, 1000), (306, 1012), (318, 996), (302, 984), (300, 968), (330, 984)])
    puas |= f([(337, 1376), (348, 1404), (372, 1418), (352, 1440), (350, 1500), (339, 1583), (328, 1500), (324, 1440), (304, 1418), (328, 1404)]) | f([(232, 1398), (256, 1424), (264, 1470), (258, 1524), (248, 1470), (226, 1430)]) | f([(446, 1398), (420, 1424), (408, 1470), (412, 1504), (424, 1470), (452, 1430)])
    a = np.maximum(np.maximum(mata(piedra, 1.2), aro) * (1 - hoyo), mata(puas, .9)); im = borde(im, a, .5, 5)
    y, x = np.mgrid[0:sh[0], 0:sh[1]].astype(np.float32); pie = np.clip((y - (1470 - oy)) / 114, 0, 1); im *= (1 - .55 * pie * pie)[..., None]  # (el pie se pierde en lo oscuro del borde de la pantalla)
    pieza(id, im, a, .72, 1.18, .92, (cx - x0, cy - oy), r=round(r * .72, 1))
    if not espejo: pieza('pua', C2[960:1584, x0:x1], mata(pua, .9), .72, 1.25, .92, (cx - x0, 1098 - oy))
    if espejo: return
    # el aro solo, limpio de púas y de piedra: el tramo sano de arriba a la derecha desenrollado, espejado y vuelto a enrollar, con la luz de la pintura
    n = 720; rr = np.arange(156, 208, .5); th = np.deg2rad(np.arange(n) / 2); mx = (cx - x0 + rr[:, None] * np.cos(th)).astype(np.float32); my = (cy - oy + rr[:, None] * np.sin(th)).astype(np.float32); tira = cv2.remap(C2[960:1584, x0:x1], mx, my, cv2.INTER_CUBIC).astype(np.float32)
    sano = tira[:, 2 * 296:2 * 341]; k = sano.shape[1]; fila = np.concatenate([sano if v % 2 == 0 else sano[:, ::-1] for v in range(8)], 1); fila = cv2.resize(fila, (n, fila.shape[0]), interpolation=cv2.INTER_LINEAR); lu = np.array([1.0 + .30 * np.cos(a - np.deg2rad(238)) for a in th], np.float32); fila = fila * (lu / 1.12)[None, :, None]
    L = 420; y, x = np.mgrid[0:L, 0:L].astype(np.float32); rd = np.hypot(x - 210, y - 210); an = np.mod(np.rad2deg(np.arctan2(y - 210, x - 210)), 360) * 2; aro = cv2.remap(np.concatenate([fila, fila[:, :2]], 1).astype(np.float32), an.astype(np.float32), ((rd - 156) * 2).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    a = np.clip(204.5 - rd, 0, 1) * np.clip(rd - 159.5, 0, 1); pieza('aro', aro, a, .72, 1.25, .9, (210, 210), r=round(160 * .72, 1))
casa('casaV', 0, 700, 339, 1241, 159, False); casa('casaM', 2110, 2816, 2473, 1241, 160, True)

# ---------------------------------------------------------------- 2. la gárgola y el monje de la vela (C0)
gx, gy, e = 140, 300, 1.9; im = C0[gy:gy + 500, gx:gx + 440]
G = [(38, 348), (62, 282), (108, 214), (178, 150), (250, 104), (322, 72), (392, 53), (440, 66), (480, 80), (508, 98), (496, 116), (462, 104), (436, 128), (414, 160), (400, 200), (398, 232), (412, 262), (436, 282), (470, 282), (488, 256), (474, 232), (492, 230), (520, 240), (532, 236), (545, 256), (572, 262), (580, 206), (555, 165), (512, 134), (530, 126), (560, 142), (598, 186), (622, 224), (640, 238), (660, 236), (668, 215), (682, 222), (686, 262), (700, 268), (704, 232), (726, 196), (736, 220), (742, 262), (740, 300), (750, 345), (764, 370), (745, 392), (728, 404), (730, 440), (722, 490), (700, 520), (680, 538), (655, 534), (630, 512), (622, 520), (618, 565), (622, 600), (600, 650), (575, 690), (556, 720), (556, 752), (580, 792), (612, 820), (626, 862), (606, 850), (582, 832), (560, 812), (548, 846), (528, 856), (520, 835), (500, 815), (490, 840), (470, 845), (452, 830), (440, 850), (420, 848), (410, 815), (395, 812), (388, 846), (366, 850), (350, 832), (330, 800), (300, 790), (300, 826), (285, 850), (262, 836), (240, 860), (214, 850), (200, 870), (176, 905), (150, 930), (132, 900), (128, 850), (136, 800), (120, 760), (150, 720), (165, 660), (180, 600), (205, 555), (222, 530), (214, 500), (205, 440), (190, 400), (165, 378), (130, 392), (100, 430), (70, 480), (50, 525), (42, 500), (66, 430), (95, 360), (110, 300), (112, 272), (80, 290), (52, 340)]
m = pol(im.shape, [(x / e, y / e) for x, y in G]); hueco = pol(im.shape, [(x / e, y / e) for x, y in [(340, 640), (372, 700), (392, 752), (420, 742), (498, 742), (500, 690), (470, 640), (420, 616), (400, 640)]]); m2 = agarra(im, m, 5, 4); m2 = np.where(cv2.erode(m, np.ones((9, 9), np.uint8)) > 0, 1, m2).astype(np.uint8) & cv2.dilate(m, np.ones((5, 5), np.uint8))
a = mata(m2, .9); pieza('gargola', borde(im, a, .55, 4), a, .62, 1.22, .92, ((430 / e), (842 / e)), ojos=[[round((645 / e) * .62, 1), round((402 / e) * .62, 1)], [round((722 / e) * .62, 1), round((392 / e) * .62, 1)]], _ref=[0, 0])
mx, my = 2290, 350; im = C0[my:my + 515, mx:mx + 420]
M = [(995, 240), (1000, 205), (1010, 170), (1035, 120), (1075, 76), (1122, 46), (1170, 35), (1216, 44), (1256, 74), (1291, 120), (1312, 166), (1340, 180), (1370, 188), (1388, 222), (1442, 248), (1468, 276), (1502, 310), (1532, 360), (1553, 420), (1550, 470), (1562, 560), (1569, 640), (1562, 722), (1532, 802), (1492, 872), (1452, 932), (1420, 968), (1040, 968), (1000, 930), (978, 868), (940, 842), (899, 772), (878, 682), (884, 620), (918, 580), (958, 540), (988, 470), (1000, 420), (1010, 360), (1007, 300)]
m = pol(im.shape, [((x - 825) / e, y / e) for x, y in M]); a = mata(m, 1.2); y, x = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(np.float32)
pieza('monje', borde(im, a, .45, 5), a * np.clip((512 - y) / 12, 0, 1), .62, 1.12, .95, ((1108 - 825) / e, 625 / e))
# (y el mismo con la vela apagada: lo cálido se va, queda la piedra fría; el juego funde uno en otro con el maná)
f = im.astype(np.float32); mi = f.min(2); d = np.hypot(x - (1108 - 825) / e, (y - 640 / e) * .8); lum = np.clip(mi * 1.35 + 4, 0, 255); lum = np.where(d < 34, np.minimum(lum, 26 + d * .5), lum); f0 = lum[..., None] * np.float32([1.06, .98, .92])
f0 = f0 * (1 - .5 * np.exp(-(d / 60) ** 2))[..., None]; pieza('monje0', borde(f0, a, .45, 5), a * np.clip((512 - y) / 12, 0, 1), .62, 1.05, .95, ((1108 - 825) / e, 625 / e))

# ---------------------------------------------------------------- 3. el rosetón de la Marca (C2): la piedra y, aparte, el vidrio con la cruz de brasa
x0, y0 = 1080, 640; im = C2[y0:y0 + 640, x0:x0 + 664]; cx, cy = 1412 - x0, 958 - y0; ext = disco(im.shape, cx, cy, 300); den = disco(im.shape, cx, cy, 227)
pieza('ros', borde(im, ext, .5, 5), ext * (1 - den), .5, 1.2, .92, (cx, cy), r=round(227 * .5, 1)); pieza('rosV', im, den, .5, 1.12, .95, (cx, cy))

# ---------------------------------------------------------------- 4. la consola (C0): el dintel con su filete de oro, el marco de hierro remachado, la herrería, el frasco en su cuna y el sagrario
ox, oy = 600, 620; q = lambda x0, y0, x1, y1: C0[oy + y0:oy + y1, ox + x0:ox + x1].copy(); uno = lambda im: np.ones(im.shape[:2], np.float32)
im = q(4, 28, 1628, 124); pieza('dintel', im, uno(im), .5, 1.25, .92)
im = q(225, 150, 439, 334); a = uno(im); a[37:156, 37:182] = 0; pieza('marco', im, a, 1, 1.3, .92)
for i, (cx0, tono) in enumerate([(207, 'roja'), (447, 'azul')]):
    im = q(cx0 - 108, 572, cx0 + 108, 866); sh = im.shape; c = (108, 158); fr = np.maximum(disco(sh, c[0], c[1], 70), pol(sh, [(82, 6), (138, 6), (140, 66), (130, 100), (86, 100), (76, 66)]).astype(np.float32)); y, x = np.mgrid[0:sh[0], 0:sh[1]].astype(np.float32)
    cuna = pol(sh, [(16, 160), (20, 110), (44, 66), (74, 56), (74, 66), (50, 84), (32, 118), (30, 160), (40, 196), (52, 214), (108, 236), (164, 214), (176, 196), (186, 160), (184, 118), (166, 84), (142, 66), (142, 56), (172, 66), (196, 110), (200, 160), (198, 206), (212, 226), (214, 262), (150, 288), (108, 294), (66, 288), (2, 262), (4, 226), (18, 206)]).astype(np.float32); a = np.maximum(mata(cuna, 1.0), cv2.GaussianBlur(fr, (0, 0), .8)); pieza('frasco_' + tono, borde(im, a, .6, 4), a, .62, 1.2, .92, c)
    if i == 0:
        d = disco(sh, c[0], c[1], 66); liq = (d * np.clip((y - 134) / 5, 0, 1)); v = im.astype(np.float32); lu = np.clip((v[..., 2] * .85 + v[..., 1] * .3) / 235, 0, 1) ** .72; g3 = np.dstack([lu * 255] * 3); pieza('liquido', g3, liq * np.clip(lu * 1.5 + .35, 0, 1), .62, 1.1, 1, c)
        gr = v.copy(); gris = (v @ np.float32([.2, .5, .3]))[..., None] * np.float32([1.06, 1., .95]); gr = gr * (1 - d[..., None]) + gris * .8 * d[..., None]; pieza('frasco', borde(gr, a, .6, 4), a, .62, 1.2, .92, c)
im = q(568, 482, 1052, 876); sh = im.shape; m = pol(sh, [(242, 0), (262, 30), (372, 82), (398, 66), (414, 90), (446, 100), (450, 132), (432, 152), (424, 180), (428, 300), (450, 352), (482, 372), (482, 392), (2, 392), (2, 372), (34, 352), (56, 300), (60, 180), (52, 152), (34, 132), (38, 100), (70, 90), (86, 66), (112, 82), (222, 30)]); a = mata(m, 1.1); pieza('sagrario', borde(im, a, .55, 5), a, .62, 1.22, .92, (242, 222), r=round(104 * .62, 1))
im = q(466, 138, 518, 540); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); f = cv2.GaussianBlur(g, (0, 0), 14); a = np.clip((g - f * .82) / 26, 0, 1); a = cv2.GaussianBlur(a, (0, 0), .8); pieza('herraje', im, np.clip(a * 1.2, 0, 1), .62, 1.35, .9)
im = q(960, 545, 1130, 612)[:, :]; im = np.concatenate([im, im[:, ::-1]], 1); pieza('pretil', im, uno(im), .62, 1.2, .92)
# (el muro: retazos sanos de la piedra de la pintura cosidos con los bordes difuminados, y se repite sin costura)
rng = np.random.default_rng(5); ret = [C2[1296:1440, 552:602], C2[1000:1190, 566:604], C0[1284:1384, 80:178], C0[1284:1380, 424:520], C0[1284:1384, 2330:2420], C2[1300:1390, 72:140]]; MW, MH = 360, 180; ac = np.zeros((MH, MW, 3), np.float32); pe = np.full((MH, MW, 1), 1e-4, np.float32)
for _ in range(420):
    t = ret[rng.integers(len(ret))].astype(np.float32); th_, tw = t.shape[:2]; hh, ww = min(th_, 60), min(tw, 44); yy, xx = rng.integers(0, th_ - hh + 1), rng.integers(0, tw - ww + 1); t = t[yy:yy + hh, xx:xx + ww]; t = t * (44. / max(8, t.mean())) ** .85; X0, Y0 = rng.integers(0, MW), rng.integers(0, MH)
    b = np.minimum.outer(np.minimum(np.arange(hh), np.arange(hh)[::-1]) / 9., np.minimum(np.arange(ww), np.arange(ww)[::-1]) / 7.); b = np.clip(b, 0, 1) ** 2 * rng.uniform(.3, 1.6); ix = (np.arange(ww) + X0) % MW; iy = (np.arange(hh) + Y0) % MH; ac[np.ix_(iy, ix)] = ac[np.ix_(iy, ix)] * (1 - np.clip(b, 0, 1))[..., None] + t * np.clip(b, 0, 1)[..., None]; pe[np.ix_(iy, ix)] = 1
pieza('muro', np.clip(ac, 0, 255), np.ones((MH, MW), np.float32), .62, 1.25, .92)
# el pináculo que remata las pilastras (C0, el de la izquierda del arco de la gárgola)
im = C0[232:420, 36:132]; sh = im.shape; m = pol(sh, [(48, 4), (58, 40), (74, 62), (70, 78), (60, 84), (62, 120), (66, 160), (72, 186), (24, 186), (30, 160), (34, 120), (36, 84), (24, 76), (22, 62), (38, 40)]); a = mata(m, 1.); pieza('pinaculo', borde(im, a, .6, 3), a, .62, 1.3, .9, (48, 186))

# ---------------------------------------------------------------- 5. la ventana ojival de los poderes (C2): la moldura, sin su vidrio
x0, y0 = 1040, 1138; im = C2[y0:y0 + 352, x0:x0 + 236]; sh = im.shape; fuera = pol(sh, [(4, 350), (4, 130), (18, 96), (48, 52), (84, 18), (112, 2), (142, 18), (180, 52), (210, 96), (226, 130), (228, 350)]); vano = pol(sh, [(28, 324), (28, 130), (38, 104), (62, 70), (90, 46), (112, 34), (134, 46), (162, 70), (186, 104), (194, 130), (194, 324)]); a = mata(fuera, 1.1) * (1 - mata(vano, .9)); pieza('ventana', borde(im, mata(fuera, 1.1), .5, 5), a, .6, 1.25, .92, (111, 200), vano=[round(28 * .6, 1), round(34 * .6, 1), round(194 * .6, 1), round(324 * .6, 1)])

# ================================================================ la lámina y su mapa
orden = sorted(piezas, key=lambda k: -piezas[k][0].shape[0]); W = 2048; x = y = alto = 2; mapa = {}; lam = np.zeros((4096, W, 4), np.uint8); alto = 0
for k in orden:
    im, o = piezas[k]; h, w = im.shape[:2]
    if x + w + 2 > W: x = 2; y += alto + 3; alto = 0
    lam[y:y + h, x:x + w] = im; o = {q: v for q, v in o.items() if not q.startswith('_')}; mapa[k] = dict(o, x=x, y=y, w=w, h=h); x += w + 3; alto = max(alto, h)
lam = lam[:y + alto + 2]; Image.fromarray(lam, 'RGBA').save(f'{SAL}/hud.webp', quality=92, method=6, exact=False); json.dump(mapa, open(f'{SAL}/hud.json', 'w'), separators=(',', ':'))
print(lam.shape, os.path.getsize(f'{SAL}/hud.webp') // 1024, 'KB', {k: (v['w'], v['h']) for k, v in mapa.items()})
if len(sys.argv) > 1: f = np.full((*lam.shape[:2], 3), (92, 104, 92), np.float32); al = lam[..., 3:4].astype(np.float32) / 255; Image.fromarray((f * (1 - al) + lam[..., :3] * al).astype(np.uint8)).save(sys.argv[1])
