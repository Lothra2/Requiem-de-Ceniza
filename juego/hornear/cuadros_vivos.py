"""Los cuadros vivos de las películas de acto (ui/cuadro_vivo.ts, 24 dic 2026. Rick: "revisa la de cada acto porque no estaban AAA"): los óleos grandes de los siete
mundos, los siete jefes, Vesperio y las ocho clases (los mismos que en el juego se veían a 400 o 240 puntos), cada uno con lo que la tarjeta necesita para darle vida:
  <id>.webp    el color, grande
  <id>_h.webp  R lo cerca que está (Depth Anything V2 small, Apache 2.0, corrido una vez aquí: no viaja nada del modelo), G y B hacia dónde mira cada punto
  <id>_g.webp  R cuánto corre (nube, humo), G cuánto se mueve la tela, B dónde puede arder
  <id>_w.webp  (si hace falta) R agua, G haz de luz
  <id>_f.webp  (si alguien se deshace) lo que queda detrás cuando ya no está
Las coordenadas van en unidades del cuadro: 1000 de ancho.
Uso: python3 juego/hornear/cuadros_vivos.py [id,id...]   (los originales en /tmp/requiem-pruebas/{cartas,jefes,clases,intro}_hf, el modelo en /tmp/depth/model.onnx)"""
import os, sys, numpy as np, cv2
from PIL import Image
B = '/tmp/requiem-pruebas'; R = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(R, '../public_prueba/mov/extra/portada/pelis'); os.makedirs(SAL, exist_ok=True); HON = '/tmp/depth/out'

# ------------------------------------------------------------------ la profundidad
def hondo(f):
    n = os.path.basename(f)[:-4]; g = f'{HON}/{n}.npy'
    if not os.path.exists(g):
        import onnxruntime as ort
        s = ort.InferenceSession('/tmp/depth/model.onnx', providers=['CPUExecutionProvider']); im = Image.open(f).convert('RGB'); w, h = im.size; k = 770 / min(w, h); W = round(w * k / 14) * 14; H = round(h * k / 14) * 14
        a = np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255; a = (a - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]; d = s.run(None, {s.get_inputs()[0].name: a.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()
        np.save(g, ((d - d.min()) / (d.max() - d.min())).astype(np.float32))
    return np.load(g)

class C:
    """Un cuadro: `caja` es el pedazo del original (en unidades de 1000 de ancho del original) que se usa; adentro todo va otra vez de 0 a 1000."""
    def __init__(s, f, ancho, caja=None):
        im = cv2.imread(f); d = hondo(f); h, w = im.shape[:2]; d = cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC)
        if caja: x, y, a, b = [int(v * w / 1000) for v in caja]; im = im[y:y + b, x:x + a]; d = d[y:y + b, x:x + a]
        h, w = im.shape[:2]; alto = round(ancho * h / w / 2) * 2; s.im = cv2.resize(im, (ancho, alto), interpolation=cv2.INTER_AREA if ancho < w else cv2.INTER_LANCZOS4); s.d = np.clip(cv2.resize(d, (ancho, alto), interpolation=cv2.INTER_AREA), 0, 1)
        s.W, s.H = ancho, alto; s.U = 1000 * alto / ancho; s.g = 400; s.gh = round(s.g * alto / ancho); Y, X = np.mgrid[0:s.gh, 0:s.g].astype(np.float32); s.X = (X + .5) / s.g * 1000; s.Y = (Y + .5) / s.g * 1000
        s.dg = cv2.resize(s.d, (s.g, s.gh), interpolation=cv2.INTER_AREA); s.ig = cv2.resize(s.im, (s.g, s.gh), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    def pol(s, pts, b=0):
        m = np.zeros((s.gh * 4, s.g * 4), np.float32); cv2.fillPoly(m, [np.int32([(x * s.g * 4 / 1000, y * s.g * 4 / 1000) for x, y in pts])], 1.0); m = cv2.resize(m, (s.g, s.gh), interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(m, (0, 0), b) if b else m
    def eli(s, x, y, rx, ry, p=1.0): return np.clip(1.25 - np.hypot((s.X - x) / rx, (s.Y - y) / ry), 0, 1) ** p
    def sua(s, v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
    def lejos(s, solido, an):  # cuánto puede correr la nube sin traerse un pedazo de lo sólido
        d = cv2.distanceTransform((solido < .12).astype(np.uint8), cv2.DIST_L2, 5) * 1000 / s.g; return np.clip((d - 2) / (an * .8), 0, 1)
    def cielo(s, corte=.05, an=36, y1=None):  # el cielo: lo más lejano, sin tocar lo que se recorta contra él
        sol = s.sua(s.dg, corte * .55, corte * 1.15); m = (1 - sol) * s.lejos(sol, an); return m * (s.sua(-s.Y, -y1 - 30, -y1 + 30) if y1 else 1)
    def borra(s, m, r=9, grano=True):  # quita algo de la pintura y rellena con lo de alrededor (máscara a tamaño del color)
        m = m.astype(np.uint8); s.im = cv2.inpaint(s.im, m, r, cv2.INPAINT_TELEA); c = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3)[..., None]; q = cv2.GaussianBlur(s.im, (0, 0), 4).astype(np.float32); n = np.random.default_rng(3).normal(0, 2.2, s.im.shape[:2])[..., None] * (1 if grano else 0)
        s.im = np.clip(np.where(c > .02, s.im * (1 - c) + (q + n) * c, s.im), 0, 255).astype(np.uint8)
        # (y de la profundidad: si no, la forma de lo que se quitó seguiría ahí cuando la cámara se mueve)
        k = 4; mm = cv2.dilate(cv2.resize(m, (s.W // k, s.H // k), interpolation=cv2.INTER_AREA), np.ones((5, 5))); mm = (mm > 0).astype(np.uint8); dd = cv2.inpaint((cv2.resize(s.d, (s.W // k, s.H // k), interpolation=cv2.INTER_AREA) * 255).astype(np.uint8), mm, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
        w = cv2.resize(cv2.GaussianBlur(mm.astype(np.float32), (0, 0), 1.2), (s.W, s.H))[..., None][..., 0]; s.d = s.d * (1 - np.clip(w * 1.6, 0, 1)) + cv2.resize(dd, (s.W, s.H), interpolation=cv2.INTER_CUBIC) * np.clip(w * 1.6, 0, 1); s.dg = cv2.resize(s.d, (s.g, s.gh), interpolation=cv2.INTER_AREA)
    def masc(s): return np.zeros((s.H, s.W), np.uint8)
    def afila(s, w):
        """La profundidad con el canto a cuchillo y pegado al canto pintado: el modelo la da borrosa, y con eso la cámara estiraba la orilla de las figuras (salía mordida). Cada punto de
        la franja del canto se queda con el lado al que se parece su color, y lo de adelante crece un pelo para que lo que se estire sea el fondo y no la figura."""
        h = round(w * s.H / s.W); d = cv2.resize(s.d, (w, h), interpolation=cv2.INTER_AREA); c = cv2.cvtColor(cv2.resize(s.im, (w, h), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2LAB).astype(np.float32); k = w / 1000.; e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); bl = lambda a, q: cv2.GaussianBlur(a, (0, 0), q)
        R = max(4, round(6 * k)); lo = bl(cv2.erode(d, e(R)), 1.5); hi = bl(cv2.dilate(d, e(R)), 1.5); ra = hi - lo; g = np.clip((d - lo) / np.maximum(ra, 1e-3), 0, 1)
        for _ in range(3):
            q = 9 * k; pf = g ** 3 + 1e-3; pb = (1 - g) ** 3 + 1e-3; F = np.dstack([bl(c[..., i] * pf, q) for i in range(3)]) / bl(pf, q)[..., None]; B2 = np.dstack([bl(c[..., i] * pb, q) for i in range(3)]) / bl(pb, q)[..., None]
            df = np.linalg.norm(c - F, axis=2); db = np.linalg.norm(c - B2, axis=2); sep = np.linalg.norm(F - B2, axis=2); v = (db - df) / (sep + 6) * np.clip(sep / 14, 0, 1); g = np.clip(.5 + (g - .5) * 1.5 + v * .55, 0, 1); g = cv2.medianBlur((g * 255).astype(np.uint8), 5).astype(np.float32) / 255
        g = np.clip((g - .5) * 5 + .5, 0, 1); g = cv2.dilate(g, e(max(1, round(1.6 * k)))); fu = np.clip((ra - .035) / .05, 0, 1); return np.clip(d * (1 - fu) + (lo + g * ra) * fu, 0, 1)
    def sal(s, id, flujo=None, tela=None, arde=None, agua=None, haz=None, q=86, suav=1.6, relieve=1.0, fondo=None, quien=None):
        Z = np.zeros((s.gh, s.g), np.float32); f = lambda v: Z if v is None else np.broadcast_to(np.clip(v, 0, 1), (s.gh, s.g)); G8 = lambda *a: Image.fromarray((np.dstack([f(v) for v in a]) * 255 + .5).astype(np.uint8), 'RGB')
        Image.fromarray(s.im[..., ::-1]).save(f'{SAL}/{id}.webp', quality=q, method=6); G8(flujo, tela, 1 + Z if arde is None else arde).save(f'{SAL}/{id}_g.webp', lossless=True, method=6)
        if agua is not None or haz is not None: G8(agua, haz, Z).save(f'{SAL}/{id}_w.webp', lossless=True, method=6)
        if fondo is not None:
            fh = round(960 * s.H / s.W); fo = cv2.resize(fondo, (960, fh), interpolation=cv2.INTER_AREA)[..., ::-1]
            # (`quien`: solo eso se va o sube; va en el alfa de medio a entero, para que el color de debajo no se pierda al decodificar)
            if quien is not None: Image.fromarray(np.dstack([fo, (np.clip(cv2.resize(quien.astype(np.float32), (960, fh), interpolation=cv2.INTER_AREA), 0, 1) * 127 + 128).astype(np.uint8)]), 'RGBA').save(f'{SAL}/{id}_f.webp', quality=84, method=6, exact=True)
            else: Image.fromarray(fo).save(f'{SAL}/{id}_f.webp', quality=82, method=6)
        # la profundidad y hacia dónde mira cada punto: de la forma grande y de la chica (así la luz que se mueve la modela)
        hw = 800 if s.W > s.H else 640; hh = round(hw * s.H / s.W); d = cv2.resize(s.d, (hw, hh), interpolation=cv2.INTER_AREA); nx = np.zeros_like(d); ny = np.zeros_like(d); E = hw / (560 if s.W > s.H else 480)
        for sg, k in ((suav, 26.), (suav * 3, 44.), (suav * 7, 60.)): b = cv2.GaussianBlur(d, (0, 0), sg * E); nx -= cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=3) / 8 * k * E * relieve; ny -= cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=3) / 8 * k * E * relieve
        l = np.sqrt(nx * nx + ny * ny + 1); nx, ny = nx / l, ny / l; Image.fromarray((np.dstack([s.afila(hw), nx * .5 + .5, ny * .5 + .5]) * 255 + .5).clip(0, 255).astype(np.uint8), 'RGB').save(f'{SAL}/{id}_h.webp', lossless=True, method=6)
        print(id, f'{s.W}x{s.H}', 'alto', round(s.U, 1), ' '.join(f'{e or "color"} {os.path.getsize(f"{SAL}/{id}{e}.webp") // 1024} KB' for e in ('', '_h', '_g', '_w', '_f') if os.path.exists(f'{SAL}/{id}{e}.webp')), flush=True)

def recorta(s, pts, an=14):
    """Quién es quién a cuchillo: el contorno a mano y el color decide el canto (grabCut a 960)."""
    w = 960; h = round(w * s.H / s.W); im = cv2.resize(s.im, (w, h), interpolation=cv2.INTER_AREA); m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32([(x * w / 1000, y * w / 1000) for x, y in pts])], 1); e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); r = round(an * w / 1000)
    g = np.full((h, w), cv2.GC_BGD, np.uint8); g[cv2.dilate(m, e(r)) > 0] = cv2.GC_PR_BGD; g[m > 0] = cv2.GC_PR_FGD; g[cv2.erode(m, e(r)) > 0] = cv2.GC_FGD; cv2.grabCut(im, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); f = ((g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)).astype(np.uint8)
    return cv2.GaussianBlur(cv2.morphologyEx(f, cv2.MORPH_OPEN, e(1)).astype(np.float32), (0, 0), .7)
def sin_el(s, quien, corte, cielo, mar, dejar=None):
    """La pintura sin `quien`: lo grueso sale de lo de alrededor y el grano de pedazos al azar de un sitio del cielo (hasta `corte`) y otro del mar. `dejar`: lo que está delante y no se toca."""
    w = 960; h = round(w * s.H / s.W); k = w / 1000; im = cv2.resize(s.im, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32); m = cv2.dilate((quien > .03).astype(np.uint8), np.ones((13, 13))); c = 8; chi = cv2.resize(im, (w // c, h // c), interpolation=cv2.INTER_AREA); az = np.random.default_rng(7)
    mt = m if dejar is None else np.maximum(m, cv2.dilate((dejar > .03).astype(np.uint8), np.ones((13, 13)))); mc = (cv2.resize(mt.astype(np.float32), (w // c, h // c), interpolation=cv2.INTER_AREA) > .01).astype(np.uint8); y0 = int(corte * k / c); lo = np.zeros_like(chi)  # (el cielo y el mar por separado: si no, el horizonte se funde)
    for a, b in ((0, y0), (y0, h // c)): q = cv2.inpaint(chi[a:b].astype(np.uint8), mc[a:b], 7, cv2.INPAINT_NS).astype(np.float32); z = mc[a:b].astype(np.float32); z = cv2.GaussianBlur(z, (0, 0), 1.5)[..., None]; lo[a:b] = q * (1 - z) + cv2.GaussianBlur(q, (0, 0), 7) * z
    lo = cv2.resize(cv2.GaussianBlur(lo, (0, 0), 1.2), (w, h), interpolation=cv2.INTER_CUBIC); al = im - cv2.GaussianBlur(im, (0, 0), 11); out = lo.copy()
    for (x0, yy, x1, y1), a, b, pw, ph, n in ((cielo, 0, int(corte * k), 150, 120, 260), (mar, int(corte * k), h, 130, 26, 700)):
        t = al[int(yy * k):int(y1 * k), int(x0 * k):int(x1 * k)]; pw = min(pw, t.shape[1] - 2); ph = min(ph, t.shape[0] - 2); su = np.zeros((h + 2 * ph, w + 2 * pw, 3), np.float32); pe = np.zeros((h + 2 * ph, w + 2 * pw, 1), np.float32); v = (np.hanning(ph)[:, None] * np.hanning(pw)[None])[..., None].astype(np.float32)
        for _ in range(n):
            u0 = az.integers(0, t.shape[1] - pw + 1); v0 = az.integers(0, t.shape[0] - ph + 1); pz = t[v0:v0 + ph, u0:u0 + pw]; pz = pz[:, ::-1] if az.random() < .5 else pz; X = az.integers(0, w + pw); Y = az.integers(a, b + ph); su[Y:Y + ph, X:X + pw] += pz * v; pe[Y:Y + ph, X:X + pw] += v * v
        g = (su / np.sqrt(np.maximum(pe, .02)))[ph:ph + h, pw:pw + w]; out[a:b] += g[a:b] * .95
    f = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3)[..., None]; r = im * (1 - f) + out * f
    if dejar is not None: d = np.clip(dejar, 0, 1)[..., None]; r = r * (1 - d) + im * d
    return np.clip(r, 0, 255).astype(np.uint8)
calido = lambda c, a=.05, b=.24: np.clip((c[..., 2] - c[..., 0] * 1.05 - a) / (b - a), 0, 1)
H = {}
def cuadro(f): H[f.__name__] = f; return f

# ------------------------------------------------------------------ los siete mundos
@cuadro
def a1():  # Santa Oria en la colina: sin la brasa pintada (la que vuela es la de verdad) ni las aves de la derecha
    s = C(f'{B}/cartas_hf/acto_1_0.png', 1920); m = s.masc(); k = 1.92; cv2.line(m, (int(858 * k), int(190 * k)), (int(945 * k), int(92 * k)), 1, int(13 * k)); cv2.circle(m, (int(861 * k), int(187 * k)), int(11 * k), 1, -1); s.borra(m, 11)
    enc = s.pol([(268, 344), (282, 340), (300, 352), (314, 420), (318, 446), (314, 492), (292, 494), (212, 488), (205, 462), (240, 420), (262, 376)], 2); capa = enc * s.sua(-s.X, -300, -225) * s.sua(s.Y, 372, 470)
    ramas = s.pol([(0, 60), (120, 30), (250, 60), (380, 190), (330, 255), (180, 330), (120, 320), (0, 250)], 6) * s.sua(s.dg, .18, .3) * .28
    agua = s.pol([(395, 478), (470, 468), (560, 500), (640, 525), (780, 562), (560, 562), (470, 505)], 4) * .8; s.sal('a1', s.cielo(.06, 34, 330) * 1.0 + 0, np.maximum(capa, ramas), s.pol([(420, 90), (520, 130), (560, 70), (690, 60), (840, 200), (860, 320), (420, 330)], 5) + s.pol([(780, 25), (960, 10), (960, 150), (780, 150)], 6), agua=agua)
@cuadro
def a2():  # las arenas de Sahrim
    s = C(f'{B}/cartas_hf/acto_2_0.png', 1920); capa = s.pol([(452, 390), (478, 388), (488, 440), (480, 500), (418, 482), (424, 455), (448, 420)], 2) * s.sua(-s.X, -470, -424) * s.sua(s.Y, 405, 470); palma = np.maximum(s.eli(932, 322, 62, 48), s.eli(788, 380, 42, 30)) * s.sua(s.dg, .45, .6) * .9
    polvo = s.pol([(0, 230), (300, 120), (420, 190), (560, 190), (1000, 130), (1000, 300), (620, 330), (300, 340), (0, 420)], 14) * .55 * s.sua(-s.dg, -.42, -.2); s.sal('a2', np.maximum(s.cielo(.05, 30, 150), polvo * s.lejos(s.sua(cv2.Laplacian(s.dg, cv2.CV_32F, ksize=5), .05, .2), 26)), np.maximum(capa, palma), s.pol([(560, 0), (1000, 0), (1000, 150), (560, 130)], 12))
@cuadro
def a3():  # la selva de Yhuantl
    s = C(f'{B}/cartas_hf/acto_3_0.png', 1920); capa = s.pol([(492, 428), (504, 430), (514, 480), (508, 518), (462, 498), (478, 460)], 2) * s.sua(-s.X, -500, -462) * .9; cu = s.sua(s.dg, .3, .5); lianas = np.maximum(s.pol([(0, 0), (150, 0), (145, 180), (60, 260), (0, 280)], 6), s.pol([(830, 0), (1000, 0), (1000, 260), (930, 250), (860, 120)], 6)) * cu * .5; velas = s.pol([(700, 190), (900, 160), (900, 300), (790, 320), (712, 330)], 4) * .5
    agua = s.sua(s.Y, 372, 410) * s.pol([(190, 380), (330, 440), (420, 420), (560, 415), (640, 400), (700, 420), (860, 410), (910, 400), (890, 470), (780, 520), (600, 520), (560, 505), (390, 520), (330, 480), (200, 430)], 6); nieb = s.pol([(60, 200), (300, 190), (250, 300), (140, 380), (60, 380)], 16) * .6 + s.pol([(620, 180), (760, 190), (720, 330), (640, 340)], 14) * .6
    s.sal('a3', np.maximum(s.cielo(.045, 30, 220), nieb * s.sua(-s.dg, -.24, -.1)), np.maximum(np.maximum(capa, lianas), velas), s.pol([(340, 200), (620, 200), (660, 345), (330, 345)], 8), agua=agua)
@cuadro
def a4():  # los picos de Hrimgard
    s = C(f'{B}/cartas_hf/acto_4_0.png', 1920); capa = s.pol([(376, 400), (392, 402), (404, 450), (400, 505), (370, 510), (296, 475), (300, 448), (350, 440)], 2) * s.sua(-s.X, -392, -330); ventisca = s.pol([(150, 330), (420, 380), (600, 420), (1000, 330), (1000, 562), (0, 562), (0, 420)], 18) * .35 * s.sua(-s.dg, -.6, -.3)
    s.sal('a4', np.maximum(s.cielo(.07, 26, 200) * (s.X > 560), ventisca * .8), capa, np.maximum(s.pol([(520, 175), (700, 170), (700, 440), (520, 440)], 8), s.pol([(150, 0), (640, 0), (640, 340), (150, 340)], 10) * .45))
@cuadro
def a5():  # la Herida
    s = C(f'{B}/cartas_hf/acto_5_0.png', 1920); capa = s.pol([(190, 374), (206, 376), (224, 440), (222, 505), (170, 512), (120, 476), (150, 450), (180, 405)], 2) * s.sua(-s.X, -208, -140)
    lava = s.sua(calido(s.ig, .1, .3) * (s.Y > 270), .2, .7); lava = cv2.GaussianBlur(cv2.dilate(lava, np.ones((3, 3))), (0, 0), 1.2); s.sal('a5', np.maximum(s.cielo(.07, 34, 300), s.pol([(0, 240), (330, 230), (330, 290), (0, 330)], 14) * .4), capa, 1 + 0 * s.X, agua=lava * .9)
A6_CAT = [(158, 384), (178, 350), (196, 328), (236, 318), (256, 292), (264, 258), (276, 232), (300, 214), (302, 188), (316, 178), (332, 170), (340, 182), (336, 200), (372, 204), (388, 170), (396, 132), (412, 124), (420, 104), (434, 90), (456, 84), (456, 112), (480, 102), (504, 86), (530, 72), (548, 56), (562, 60), (588, 84), (602, 112), (628, 144), (648, 126), (656, 70), (652, 36), (688, 24), (710, 14), (728, 6), (738, 14), (762, 22), (768, 40), (788, 56), (786, 72), (772, 130), (768, 172), (756, 222), (754, 258), (778, 264), (776, 300), (752, 312), (742, 330), (764, 362), (790, 384), (770, 396), (640, 402), (560, 398), (500, 396), (400, 390), (250, 384)]
A6_EL = [(228, 462), (250, 424), (270, 394), (284, 372), (288, 348), (300, 335), (314, 340), (321, 356), (331, 372), (337, 400), (341, 448), (334, 505), (270, 508)]
@cuadro
def a6():  # Ysmeral, la catedral hundida
    s = C(f'{B}/cartas_hf/acto_6_0.png', 1920); capa = s.pol([(300, 336), (316, 340), (334, 400), (336, 450), (330, 505), (270, 508), (228, 462), (262, 420), (286, 372)], 2) * s.sua(-s.X, -322, -250); mar = s.sua(s.Y, 330, 368) * s.sua(-s.dg, -.62, -.44) * (1 - s.pol([(250, 330), (300, 200), (640, 60), (790, 40), (780, 330), (785, 385), (740, 392), (400, 385), (250, 372)], 2)) * (1 - s.pol([(880, 200), (962, 200), (985, 380), (1000, 500), (830, 480), (870, 390)], 3))
    hazs = s.pol([(150, 60), (330, 80), (420, 300), (120, 330)], 26) * .8; algas = s.pol([(420, 230), (560, 250), (780, 280), (780, 330), (430, 390), (330, 260)], 6) * .22
    # la catedral aparte, para que pueda subir del mar: quién es ella y qué queda cuando no está
    cat = recorta(s, A6_CAT); el = recorta(s, A6_EL, 7); cat = cat * (1 - el)
    s.sal('a6', s.cielo(.05, 36, 320), np.maximum(capa, algas), 0 * s.X, agua=mar, haz=hazs, fondo=sin_el(s, cat, 345, (2, 2, 235, 235), (345, 402, 640, 446), el), quien=cat)
@cuadro
def a7():  # la Escalera al Trono
    s = C(f'{B}/cartas_hf/acto_7_0.png', 1920); capa = s.pol([(374, 386), (390, 388), (404, 440), (404, 500), (392, 530), (356, 528), (316, 512), (330, 480), (358, 420)], 2) * s.sua(-s.X, -386, -330) * s.sua(s.Y, 400, 480); hazs = s.pol([(560, 110), (640, 120), (420, 420), (300, 440)], 16)
    s.sal('a7', s.cielo(.06, 34, 420), capa, s.pol([(480, 0), (820, 0), (800, 190), (620, 260), (480, 300)], 14), haz=hazs)

# ------------------------------------------------------------------ los siete jefes
def jefe(n, k, ancho=1360): return C(f'{B}/jefes_hf/jefe_{n}_{k}.png', ancho)
@cuadro
def j1():  # Ilvara
    s = jefe(1, 0); fig = s.sua(s.dg, .22, .34); tela = fig * np.maximum(s.sua(s.Y, 620, 1300), s.pol([(0, 640), (200, 480), (330, 640), (260, 900), (0, 1100)], 14) * .8) * (1 - s.pol([(400, 900), (680, 900), (680, 1360), (400, 1360)], 8)); humo = s.pol([(580, 930), (720, 930), (760, 1200), (640, 1330), (600, 1100)], 18) * .7 + (1 - fig) * s.sua(-s.X, -560, -300) * .25
    s.sal('j1', humo * (1 - fig * .9), tela * .8, relieve=1.1)
@cuadro
def j2():  # Khamer-Ul
    s = jefe(2, 0); vendas = np.maximum.reduce([s.pol([(0, 440), (120, 380), (240, 380), (340, 470), (300, 600), (60, 640), (0, 640)], 8), s.pol([(540, 440), (660, 470), (640, 580), (560, 660), (480, 600), (540, 540)], 6), s.pol([(200, 1280), (560, 1250), (600, 1420), (180, 1400)], 12) * .7]); humo = np.maximum(s.sua(s.Y, 1150, 1420) * (1 - s.sua(s.dg, .5, .62)), s.pol([(720, 1050), (960, 1050), (1000, 1500), (720, 1500)], 24) * .8); fuego = s.pol([(590, 660), (740, 660), (740, 905), (590, 905)], 8)
    s.sal('j2', np.maximum(humo, fuego * .8), vendas, relieve=1.0)
@cuadro
def j3():  # la Madre Ciénaga
    s = jefe(3, 1); pelo = s.pol([(180, 380), (300, 200), (400, 150), (380, 420), (330, 600), (280, 600), (240, 440)], 8) * .5; niebla = (1 - s.sua(s.dg, .2, .34)) * .6; raices = s.pol([(0, 1200), (700, 1180), (820, 1500), (0, 1500)], 14) * .22
    s.sal('j3', niebla * s.lejos(s.sua(s.dg, .2, .34), 30), np.maximum(pelo, raices), agua=(1 - s.sua(s.dg, .2, .36)) * s.sua(s.Y, 700, 800) * .8)
@cuadro
def j4():  # Hjaldur
    s = jefe(4, 0); piel = np.maximum(s.pol([(0, 470), (180, 340), (330, 340), (400, 560), (300, 720), (120, 700), (0, 640)], 10) * .35, s.pol([(560, 440), (700, 540), (760, 730), (620, 740)], 10) * .35); barba = s.pol([(380, 420), (560, 420), (600, 620), (560, 740), (440, 680), (400, 560)], 8) * .3
    s.sal('j4', (1 - s.sua(s.dg, .24, .36)) * .35, np.maximum(piel, barba))
@cuadro
def j5():  # Ozmaren
    s = jefe(5, 0); fig = s.sua(s.dg, .3, .42); s.sal('j5', np.maximum((1 - fig) * .7, s.pol([(370, 90), (640, 90), (640, 290), (370, 290)], 14) * .8 * (1 - fig * .6)), s.pol([(0, 40), (240, 40), (260, 420), (140, 560), (0, 700)], 10) * .35)
@cuadro
def j6():  # la Campana que Ahoga
    s = jefe(6, 0); pelo = np.maximum.reduce([s.pol([(240, 200), (360, 150), (380, 330), (250, 520), (120, 860), (0, 800), (20, 560), (140, 380)], 8) * .85, s.pol([(450, 180), (500, 200), (560, 480), (580, 560), (520, 560), (470, 360)], 6) * .7, s.pol([(180, 1180), (330, 1140), (320, 1300), (220, 1300)], 6), s.pol([(520, 900), (660, 880), (640, 980), (520, 980)], 6) * .5, s.pol([(530, 1110), (640, 1110), (640, 1280), (540, 1260)], 6)]); ropa = s.pol([(150, 340), (330, 320), (330, 560), (250, 760), (150, 760), (130, 520)], 10) * .4
    s.sal('j6', (1 - s.sua(s.dg, .2, .32)) * .5, np.maximum(pelo, ropa), haz=s.pol([(140, 1090), (700, 1060), (760, 1460), (60, 1480)], 40) * (1 - s.sua(s.dg, .5, .6) * .6))
@cuadro
def j7():  # Aun-Saar
    s = jefe(7, 0); s.sal('j7', (1 - s.sua(s.dg, .24, .36)) * .5, 0 * s.X)

# ------------------------------------------------------------------ Vesperio de cerca (un pedazo del óleo del prólogo, sin las hojas ni la brasa) y las ocho clases
@cuadro
def v():
    s = C(f'{B}/intro_hf/lamina_4_0.png', 1536, (262, 108, 480, 270)); k = s.W / 480.; m = s.masc()
    for x0, y0, x1, y1 in [(306, 188, 368, 240), (524, 244, 592, 284), (580, 274, 642, 318), (510, 317, 584, 356), (610, 339, 670, 378)]:
        a, b, c, d = [int(max(0, v)) for v in ((x0 - 262) * k, (y0 - 108) * k, (x1 - 262) * k, (y1 - 108) * k)]; r = s.im[b:d, a:c].astype(np.float32).mean(2)
        if r.size: f = cv2.GaussianBlur(cv2.erode(r, np.ones((61, 61), np.uint8)), (0, 0), 16); q = (r > f + 15).astype(np.uint8); q = cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((9, 9))); m[b:d, a:c] |= cv2.dilate(q, np.ones((13, 13)))
    s.borra(m, 9); u = 1000 / 480.; P = lambda pts, b=0: s.pol([((x - 262) * u, (y - 108) * u) for x, y in pts], b); fig = P([(405, 160), (424, 152), (462, 160), (468, 206), (525, 168), (524, 145), (556, 140), (540, 235), (492, 246), (510, 380), (300, 380), (285, 250), (400, 236)], 3)
    manto = np.maximum(P([(285, 245), (398, 238), (404, 300), (400, 380), (300, 380)], 4) * s.sua(-s.X, -(400 - 262) * u, -(320 - 262) * u), P([(495, 190), (540, 190), (542, 232), (500, 236)], 3) * .6); pelo = s.eli((420 - 262) * u, (168 - 108) * u, 44, 36) * .5; sol = np.maximum(s.sua(s.dg, .16, .3), P([(0, 0), (285, 0), (285, 400), (0, 400)], 2)); o = cv2.imread(f'{B}/intro_hf/lamina_4_0.png'); K = o.shape[1] / 1000.; pz = cv2.resize(cv2.flip(o[int(2 * K):int(212 * K), int(716 * K):int(996 * K)], 1), (int(330 * k), int(248 * k)), interpolation=cv2.INTER_CUBIC); fo = s.im.copy(); mk = cv2.dilate(((cv2.resize(np.maximum(fig, s.sua(s.dg, .07, .14)), (s.W, s.H)) > .08) * 255).astype(np.uint8), np.ones((25, 25)))
    ph, pw = pz.shape[:2]; x0, y0 = 0, s.H - ph; lie = fo.copy(); lie[y0:y0 + ph, x0:x0 + pw] = pz[:s.H - y0, :s.W - x0]; mk[:, pw - 6:] = 0; mk[:y0 + 6] = 0; mk[:3] = mk[-3:] = 0; mk[:, :3] = 0; x, y, a, b = cv2.boundingRect(mk); fo = cv2.seamlessClone(lie, fo, mk, (x + a // 2, y + b // 2), cv2.NORMAL_CLONE)
    s.sal('v', (1 - sol) * s.lejos(np.maximum(sol, fig > .1), 40), np.maximum(manto, pelo), 1 - P([(262, 260), (330, 260), (330, 400), (262, 400)], 6) * 0, fondo=fo)
# ------------------------------------------------------------------ las láminas del prólogo que las películas vuelven a mirar
@cuadro
def l2():  # los primeros hermanos partiendo la brasa: los cinco pedazos, cada uno en su sello (los fuegos se apagan de a uno con k.fuente)
    s = C(f'{B}/intro_hf/lamina_2_0.png', 1920); humo = s.pol([(505, 0), (640, 0), (612, 110), (572, 250), (505, 258), (498, 130)], 14) * (1 - s.sua(s.dg, .42, .56) * .8); habito = s.pol([(60, 110), (250, 100), (240, 400), (30, 400)], 12) * .10 + s.pol([(760, 110), (900, 110), (960, 400), (780, 400)], 12) * .10
    s.sal('l2', humo * .8, habito, np.maximum.reduce([s.eli(*q, 1.4) for q in ((315, 335, 62, 40), (690, 335, 62, 40), (308, 412, 72, 50), (704, 412, 72, 50), (508, 450, 86, 62), (508, 250, 120, 60), (28, 272, 50, 40), (960, 262, 40, 40), (510, 340, 60, 70))]))
@cuadro
def l3():  # las siete voces alrededor del sello rajado
    s = C(f'{B}/intro_hf/lamina_3_0.png', 1920); fig = s.sua(s.dg, .3, .45); humo = s.pol([(430, 0), (640, 0), (600, 150), (470, 150)], 20) * (1 - fig) * .8 + s.sua(-s.Y, -230, -120) * (1 - fig) * .35
    s.sal('l3', humo, fig * s.sua(-s.Y, -440, -380) * .10, np.maximum.reduce([s.pol([(470, 330), (560, 330), (560, 540), (500, 540), (480, 420)], 8), s.pol([(260, 430), (760, 430), (760, 540), (260, 540)], 12) * .8, s.eli(20, 240, 60, 70), s.eli(985, 240, 60, 70)]))
@cuadro
def l5():  # el héroe dormido y la astilla que se le metió en el pecho: sin la astilla pintada (la que cae es la de verdad)
    s = C(f'{B}/intro_hf/lamina_5_0.png', 1920); m = s.masc(); k = 1.92; cv2.line(m, (int(510 * k), int(96 * k)), (int(511 * k), int(232 * k)), 1, int(7 * k)); cv2.ellipse(m, (int(508.5 * k), int(244 * k)), (int(6 * k), int(18 * k)), 4, 0, 360, 1, -1); s.borra(m, 7)
    capa = s.pol([(335, 345), (360, 296), (430, 292), (560, 300), (690, 320), (780, 360), (700, 390), (560, 385), (430, 370)], 8) * .30; paja = s.pol([(255, 350), (520, 380), (640, 390), (600, 440), (400, 450), (270, 400)], 8) * .15; humo = s.pol([(470, 190), (610, 170), (625, 290), (545, 306), (492, 300)], 12)
    s.sal('l5', np.maximum(humo * .9, s.pol([(330, 0), (480, 0), (560, 180), (440, 260), (380, 160)], 20) * .4), np.maximum(capa, paja), s.pol([(480, 292), (565, 292), (570, 356), (490, 360)], 6), haz=s.pol([(335, 0), (470, 0), (560, 150), (640, 300), (430, 300), (385, 180)], 18))
@cuadro
def r6():  # el cielo de Ysmeral roto: lo que hay detrás del vidrio (la escalera de oro del acto 7, corrida para que baje hasta este mar). Lo demás es a6: solo se hornea la _f, con el cielo en el alfa
    s = C(f'{B}/cartas_hf/acto_6_0.png', 1920); o = cv2.imread(f'{B}/cartas_hf/acto_7_0.png'); w = 960; h = round(w * s.H / s.W); g = cv2.resize(o, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32); dx, dy = round(415 * .96), round(16 * .96)
    a = np.hstack([g[:, dx:], g[:, ::-1][:, :dx]]); a = np.vstack([a[1:dy + 1][::-1], a[:-dy]]); lum = a.mean(2, keepdims=True); a = np.clip(lum + (a - lum) * 1.12, 0, 255) * 1.04  # (al borde, las mismas nubes al revés)
    cat = recorta(s, A6_CAT); el = recorta(s, A6_EL, 7); d = cv2.resize(s.d, (w, h), interpolation=cv2.INTER_AREA); Y, X = np.mgrid[0:h, 0:w].astype(np.float32) / .96; sol = np.maximum.reduce([cat, el, np.clip((d - .055) / .05, 0, 1), np.clip((X - 610) / 24, 0, 1)])
    ci = (1 - sol) * np.clip((349 - Y) / 12, 0, 1); ci = cv2.GaussianBlur(ci.astype(np.float32), (0, 0), .8); Image.fromarray(np.dstack([a[..., ::-1].clip(0, 255).astype(np.uint8), (ci * 127 + 128).astype(np.uint8)]), 'RGBA').save(f'{SAL}/r6_f.webp', quality=86, method=6, exact=True); print('r6_f', w, h, os.path.getsize(f'{SAL}/r6_f.webp') // 1024, 'KB')
@cuadro
def n6():  # el barco de Oyá, varado: un pedazo del óleo de Ysmeral a su tamaño de verdad (sin el pico de la capa del que mira, que asomaba en la esquina)
    s = C(f'{B}/cartas_hf/acto_6_0.png', 1536, (0, 292, 245, 137.8)); u = lambda x, y: ((x / 3.846) / 245 * 1000, (y / 3.846 + 230 - 292) / 245 * 1000); P = lambda pts, b=0: s.pol([u(*q) for q in pts], b)
    m = s.masc(); k = s.W / 1000; cv2.fillPoly(m, [np.int32([[int(a * k), int(b * k)] for a, b in (u(*q) for q in [(868, 800), (890, 760), (912, 724), (930, 690), (1000, 640), (1000, 800)])])], 1); s.borra(m, 9)
    casco = P([(220, 478), (240, 478), (264, 488), (290, 530), (330, 540), (372, 548), (420, 590), (470, 640), (488, 690), (520, 664), (545, 690), (590, 700), (660, 740), (780, 750), (800, 775), (700, 800), (560, 800), (300, 830), (322, 700), (282, 620), (228, 545)], 2); lejos = P([(722, 390), (790, 380), (870, 330), (960, 300), (985, 262), (1000, 262), (1000, 610), (880, 600), (680, 600), (598, 592), (604, 552), (660, 552), (700, 545), (740, 480)], 3)
    mar = s.sua(s.Y, u(0, 425)[1], u(0, 470)[1]) * (1 - casco) * (1 - lejos); s.sal('n6', None, None, 0 * s.X, agua=mar, q=90)
@cuadro
def n7():  # al pie de la Escalera: el encapuchado, los escalones y las losas por donde rueda la Corona (un pedazo del óleo del acto 7 a su tamaño de verdad)
    s = C(f'{B}/cartas_hf/acto_7_0.png', 1536, (300, 396, 288, 162)); u = lambda x, y: (x / 1.44, y / 1.44); capa = s.pol([u(*q) for q in [(240, 190), (330, 60), (420, 60), (500, 200), (520, 560), (480, 640), (240, 640), (60, 600), (120, 500), (200, 330)]], 6) * s.sua(s.Y, u(0, 240)[1], u(0, 560)[1]) * s.sua(-s.X, -u(470, 0)[0], -u(300, 0)[0])
    s.sal('n7', None, capa, 0 * s.X, q=90)
@cuadro
def figura():  # el encapuchado, de espaldas, recortado del óleo del acto 7: para ponerlo lejos (Auren que baja la Escalera, Vigdis en la nieve)
    s = C(f'{B}/cartas_hf/acto_7_0.png', 1920); m = recorta(s, [(378, 386), (390, 392), (398, 410), (404, 440), (408, 470), (402, 505), (396, 530), (384, 536), (372, 532), (350, 528), (314, 516), (330, 480), (348, 440), (352, 415), (366, 404), (370, 392)], 6); x0, y0, x1, y1 = [int(v * 1.92) for v in (308, 380, 412, 540)]; a = cv2.resize(m, (s.W, s.H), interpolation=cv2.INTER_LINEAR)[y0:y1, x0:x1]; c = s.im[y0:y1, x0:x1]
    Image.fromarray(np.dstack([c[..., ::-1], (a * 255).clip(0, 255).astype(np.uint8)]), 'RGBA').save(f'{SAL}/figura.webp', lossless=True, method=6, exact=True); print('figura', c.shape, os.path.getsize(f'{SAL}/figura.webp') // 1024, 'KB')
@cuadro
def g1():  # la cara de los dioses en el cielo de Velmora (la otra prueba de la primera lámina del prólogo): el fuego se apaga con k.fuente; detrás, la noche limpia
    s = C(f'{B}/intro_hf/lamina_1_1.png', 1920); w = 960; h = round(w * s.H / s.W); d = cv2.resize(s.d, (w, h), interpolation=cv2.INTER_AREA); Y, X = np.mgrid[0:h, 0:w].astype(np.float32) / .96
    cresta = np.interp(X[0], [0, 60, 130, 200, 260, 330, 400, 480, 560, 640, 700, 740, 780, 830, 870, 900, 930, 960, 1000], [402, 392, 356, 366, 384, 404, 420, 432, 446, 454, 450, 432, 408, 388, 376, 358, 366, 346, 324]); arriba = np.clip((cresta[None] - Y) / 9 + .5, 0, 1)
    im = cv2.resize(s.im, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32); osc = cv2.GaussianBlur((im.max(2) < 30).astype(np.float32), (0, 0), .8) * (d > .10); arb = np.zeros((h, w), np.float32)
    for x, y0, a in ((44, 305, 44), (20, 330, 40), (87, 340, 30), (108, 336, 32), (147, 378, 26), (212, 406, 22), (236, 424, 20), (384, 392, 14), (829, 418, 24), (861, 428, 20), (902, 400, 26), (957, 370, 34), (985, 384, 30), (774, 436, 20)): arb = np.maximum(arb, np.clip((a * np.clip((Y - y0) / 80, 0.03, 1) * .62 - np.abs(X - x)) / 2, 0, 1) * (Y > y0))
    ci = arriba * (1 - np.maximum(np.clip(arb, 0, 1) * np.clip((62 - im.max(2)) / 24, 0, 1), 0)); ci = cv2.GaussianBlur(ci.astype(np.float32), (0, 0), .7)
    # la noche: honda arriba, un poco de luz en la raya, y el río de estrellas pintado a brochazos
    rng = np.random.default_rng(11); fb = lambda e, q: sum(cv2.resize(rng.random((max(2, int(h / e * 2 ** i)), max(2, int(w / e * 2 ** i)))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) * q ** i for i in range(5)) / sum(q ** i for i in range(5)); v = np.clip(Y / 440, 0, 1)[..., None]; n = np.float32([30, 15, 9]) * (1 - v) + np.float32([86, 60, 37]) * v ** 1.6
    t = (X - 120) * .58 - (Y - 330) * -1.0; ban = np.exp(-((X * .50 + Y * 1.0 - 420) / 105) ** 2) * (.35 + .9 * fb(210, .62)); hue = np.clip(fb(120, .6) * 1.7 - .55, 0, 1); n = n + (np.float32([150, 118, 96]) * ban[..., None] * hue[..., None] * .75) + np.float32([120, 60, 92]) * (ban * np.clip(fb(160, .55) * 2.2 - 1.05, 0, 1))[..., None] * .5; n *= (1 - np.clip(np.exp(-((X * .50 + Y - 428) / 26) ** 2) * (fb(90, .6) * 1.9 - .5), 0, .75))[..., None] * .5 + .5
    br = np.clip(n + (fb(26, .7)[..., None] - .5) * 16, 0, 255).astype(np.uint8); br = cv2.medianBlur(br, 5); br = cv2.bilateralFilter(br, 9, 26, 7).astype(np.float32); fo = br * ci[..., None] + im * (1 - ci)[..., None]
    fr = calido(s.ig, .02, .16); fuego = cv2.GaussianBlur(cv2.dilate(fr, np.ones((5, 5))), (0, 0), 1.6); s.sal('g1', s.pol([(0, 0), (300, 0), (400, 240), (360, 330), (0, 300)], 26) * .7 + s.pol([(720, 0), (1000, 0), (1000, 300), (760, 380), (640, 330)], 26) * .7, None, fuego, fondo=np.clip(fo, 0, 255).astype(np.uint8), quien=ci)
@cuadro
def farol():  # el farol gótico del óleo de Vesperio, recortado: dos casillas, el farol y solo su luz (que titila sumada)
    o = cv2.imread(f'{B}/intro_hf/lamina_4_0.png'); k = o.shape[1] / 1000.; X0, Y0 = int(270 * k), int(370 * k); u0 = Y0 - 60; im = o[u0:Y0 + 372, X0:X0 + 281]; h, w = im.shape[:2]; e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    pts = [(425, -20), (440, -60), (470, -75), (495, -55), (500, 0), (520, 30), (510, 60), (535, 85), (525, 130), (540, 165), (610, 190), (650, 240), (665, 285), (740, 310), (735, 330), (705, 345), (715, 420), (700, 520), (705, 620), (695, 800), (715, 870), (770, 915), (760, 1010), (700, 1040), (540, 1060), (340, 1060), (200, 1030), (140, 990), (130, 915), (190, 880), (225, 850), (215, 700), (220, 420), (215, 350), (165, 330), (165, 300), (235, 285), (255, 230), (310, 180), (385, 140), (385, 95), (380, 70), (420, 40)]
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32([(x / 3, y / 3 + 60) for x, y in pts])], 1); g = np.full((h, w), cv2.GC_BGD, np.uint8); g[cv2.dilate(m, e(4)) > 0] = cv2.GC_PR_BGD; g[m > 0] = cv2.GC_PR_FGD; g[cv2.erode(m, e(6)) > 0] = cv2.GC_FGD; cv2.grabCut(im, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    f = (((g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)) & (cv2.dilate(m, e(2)) > 0)).astype(np.uint8); f = np.maximum(f, cv2.erode(m, e(2))); al = np.clip(cv2.GaussianBlur(cv2.erode(cv2.morphologyEx(f, cv2.MORPH_OPEN, e(2)), e(1)).astype(np.float32), (0, 0), 1.0) * 1.1, 0, 1); c = im.astype(np.float32) / 255
    cal = np.clip((c[..., 2] - c[..., 0] * 1.05 - .05) / .16, 0, 1) * np.clip((c[..., 2] - .22) / .35, 0, 1); cal = cv2.GaussianBlur(cal, (0, 0), 1.0); v = c * (cal * al)[..., None]; a = v.max(2); casa = np.hstack([np.dstack([c * (1 - .55 * cal[..., None]), al]), np.dstack([v / np.maximum(a, 1e-3)[..., None], a])]); q = .62; casa = cv2.resize(casa * np.dstack([casa[..., 3:]] * 3 + [np.ones(casa.shape[:2] + (1,), casa.dtype)]), (round(w * q) * 2, round(h * q)), interpolation=cv2.INTER_AREA); casa[..., :3] /= np.maximum(casa[..., 3:], 1e-3)
    Image.fromarray((np.clip(casa, 0, 1)[..., [2, 1, 0, 3]] * 255 + .5).astype(np.uint8), 'RGBA').save(f'{SAL}/farol.webp', lossless=True, method=6, exact=True); print('farol', casa.shape, os.path.getsize(f'{SAL}/farol.webp') // 1024, 'KB')
@cuadro
def carbon():
    """La Brasa que se tiene en la mano: el carbón pintado de los primeros hermanos (l2), recortado. Cuatro casillas de lado a lado: el carbón con las grietas apagadas y lo que arde partido
    en tres (un dado suave que no se repite), así cada grieta late a su tiempo y se suma como luz."""
    o = cv2.imread(f'{B}/intro_hf/lamina_2_0.png'); k = o.shape[1] / 1000.; x0, y0, x1, y1 = [int(v * k) for v in (462, 392, 549, 492)]; im = o[y0:y1, x0:x1]; h, w = im.shape[:2]; e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    pts = [(510.2, 400.5), (500, 406), (494, 416), (484, 428), (480.5, 432.3), (474, 443), (471.7, 459.3), (476.8, 468.7), (489.3, 475.6), (510.2, 479), (529.1, 475.6), (537.9, 464.7), (539.2, 444.4), (534.5, 429.6), (528.4, 420.1), (526.4, 412), (515.6, 403.9)]; m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32([(x * k - x0, y * k - y0) for x, y in pts])], 1)
    g = np.full((h, w), cv2.GC_BGD, np.uint8); g[cv2.dilate(m, e(7)) > 0] = cv2.GC_PR_BGD; g[m > 0] = cv2.GC_PR_FGD; g[cv2.erode(m, e(9)) > 0] = cv2.GC_FGD; cv2.grabCut(im, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK); f = ((g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)).astype(np.uint8); f = cv2.morphologyEx(cv2.morphologyEx(f, cv2.MORPH_CLOSE, e(4)), cv2.MORPH_OPEN, e(5)); n, la, st, _ = cv2.connectedComponentsWithStats(f); f = (la == 1 + np.argmax(st[1:, 4])).astype(np.float32); al = np.clip(cv2.GaussianBlur(cv2.erode(f, e(1)), (0, 0), 1.3) * 1.15, 0, 1)
    c = im.astype(np.float32) / 255; yy = np.linspace(0, 1, h)[:, None]; cal = np.clip((c[..., 2] - .20) / .42, 0, 1) * np.maximum(np.clip((c[..., 2] - c[..., 0] * 1.4) / .22, 0, 1), np.clip((c[..., 1] - .42) / .18, 0, 1) * np.clip((yy - .50) / .08, 0, 1)); cal = cv2.GaussianBlur(cal, (0, 0), .8); fr = cv2.inpaint(im, ((cv2.dilate((cal > .12).astype(np.uint8), e(2)) > 0) & (al > .02)).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
    gr = fr.min(2)[..., None]; osc = np.clip((gr + (fr - gr) * .45) * .92 * cal[..., None] + c * (1 - cal)[..., None] + c * np.float32([.05, .10, .24]) * cal[..., None], 0, 1); az = np.random.default_rng(5); z = [cv2.resize(az.random((7, 6)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) for _ in range(3)]; z = np.exp(np.stack(z) * 7); z /= z.sum(0); casa = [np.dstack([osc, al])]
    for q in z: v = c * (cal * q * al)[..., None]; a = v.max(2); casa.append(np.dstack([v / np.maximum(a, 1e-3)[..., None], a]))  # (el color entero y cuánto en el alfa: así se suma sin perder el tono)
    Image.fromarray((np.clip(np.hstack(casa), 0, 1)[..., [2, 1, 0, 3]] * 255 + .5).astype(np.uint8), 'RGBA').save(f'{SAL}/carbon.webp', lossless=True, method=6, exact=True); print('carbon', w, h, os.path.getsize(f'{SAL}/carbon.webp') // 1024, 'KB')
for _c in ('alquimista', 'arcanista', 'berserker', 'cazadora', 'druida', 'monje', 'nigromante', 'templario'):
    def _f(c=_c):
        s = C(f'{B}/clases_hf/{c}_{1 if c == "monje" else 0}.png', 1120); s.sal('c_' + c, (1 - s.sua(s.dg, .3, .45)) * .3, s.sua(s.dg, .3, .45) * s.sua(s.Y, 700, 1300) * .35, q=84)
    H['c_' + _c] = _f
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else H): H[n]()
