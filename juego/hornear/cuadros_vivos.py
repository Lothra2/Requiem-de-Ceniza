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
    # (`crece`: cuánto pasa lo de adelante de su canto pintado, en unidades. Una pintura afilada lleva un filo claro alrededor de cada figura: si queda del lado del fondo, al correr la
    # cámara se estira a rayitas. Esas van con más.)
    def __init__(s, f, ancho, caja=None, crece=1.6):
        s.crece = crece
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
    def agua_de(s, pts, quita=None, a=.012, z=.045):  # el agua de un polígono sin lo que se para adelante (el héroe, los tocones): fila por fila, lo que está más cerca que el plano del agua no es agua
        p = s.pol(pts); f = np.array([np.percentile(s.dg[y][p[y] > .5], 18) if (p[y] > .5).sum() > 25 else np.nan for y in range(s.gh)]); Y = np.arange(s.gh); ok = ~np.isnan(f); pl = np.polyval(np.polyfit(Y[ok], f[ok], 3), Y)[:, None]
        m = p * (1 - s.sua(s.dg - pl, a, z)); m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8); return m * (1 - s.pol(quita, 2)) if quita else m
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
        g = np.clip((g - .5) * 5 + .5, 0, 1); g = cv2.dilate(g, e(max(1, round(s.crece * k)))); fu = np.clip((ra - .035) / .05, 0, 1); return np.clip(d * (1 - fu) + (lo + g * ra) * fu, 0, 1)
    def sal(s, id, flujo=None, tela=None, arde=None, agua=None, haz=None, q=86, suav=1.6, relieve=1.0, fondo=None, quien=None, fw=960):
        Z = np.zeros((s.gh, s.g), np.float32); f = lambda v: Z if v is None else np.broadcast_to(np.clip(v, 0, 1), (s.gh, s.g)); G8 = lambda *a: Image.fromarray((np.dstack([f(v) for v in a]) * 255 + .5).astype(np.uint8), 'RGB')
        Image.fromarray(s.im[..., ::-1]).save(f'{SAL}/{id}.webp', quality=q, method=6); G8(flujo, tela, 1 + Z if arde is None else arde).save(f'{SAL}/{id}_g.webp', lossless=True, method=6)
        if agua is not None or haz is not None: G8(agua, haz, Z).save(f'{SAL}/{id}_w.webp', lossless=True, method=6)
        if fondo is not None:
            fh = round(fw * s.H / s.W); fo = cv2.resize(fondo, (fw, fh), interpolation=cv2.INTER_AREA)[..., ::-1]
            # (`quien`: solo eso se va o sube; va en el alfa de medio a entero, para que el color de debajo no se pierda al decodificar)
            if quien is not None: Image.fromarray(np.dstack([fo, (np.clip(cv2.resize(quien.astype(np.float32), (fw, fh), interpolation=cv2.INTER_AREA), 0, 1) * 127 + 128).astype(np.uint8)]), 'RGBA').save(f'{SAL}/{id}_f.webp', quality=84, method=6, exact=True)
            else: Image.fromarray(fo).save(f'{SAL}/{id}_f.webp', quality=82 if fw == 960 else 89, method=6)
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
def camara(W, H, S=1.12, cx=430, x0=75):
    """La cámara del rey sin sombra: el nicho de piedra que está pintado detrás de Ilvara, entero (su arco y su pilar con su espejo) y la pared del fondo rehecha con pedazos de esa misma pared, con sus sillares."""
    k = W / 1000; src = cv2.imread(f'{B}/jefes_hf/jefe_1_0.png').astype(np.float32) / 255; ks = src.shape[1] / 1000; az = np.random.default_rng(11); Y, X = np.mgrid[0:H, 0:W].astype(np.float32); xu, yu = X / k, Y / k; xm = np.where(xu < cx, xu, 2 * cx - xu)
    xs = (xm - (cx - (400 - x0) * S)) / S + x0; ys = yu / S; t = (ys - 440) % 520; ys = np.where(ys > 700, 440 + np.where(t < 260, t, 520 - t), ys); a = cv2.remap(src, np.float32(xs * ks), np.float32(ys * ks), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)  # (el pilar sigue para abajo dado vuelta)
    lim = np.zeros(src.shape[:2], np.float32); cv2.fillPoly(lim, [np.int32([(x * ks, y * ks) for x, y in [(-5, -5), (262, -5), (258, 14), (226, 38), (196, 74), (174, 112), (164, 150), (160, 200), (158, 260), (160, 330), (158, 372), (140, 392), (106, 420), (104, 450), (96, 500), (86, 555), (74, 600), (58, 640), (58, 705), (-5, 705)]])], 1.); lim = cv2.GaussianBlur(cv2.erode(lim, np.ones((9, 9))), (0, 0), 7)
    m = np.clip(cv2.remap(lim, np.float32(xs * ks), np.float32(ys * ks), cv2.INTER_LINEAR, borderValue=0), 0, 1)[..., None]; ej = src[int(170 * ks):int(385 * ks), int(106 * ks):int(160 * ks)]; q = ej - cv2.GaussianBlur(ej, (0, 0), 26); q = cv2.resize(q, None, fx=k * S / ks, fy=k * S / ks, interpolation=cv2.INTER_CUBIC)
    pw, ph = min(150, q.shape[1] - 2), min(420, q.shape[0] - 2); v = (np.hanning(ph)[:, None] * np.hanning(pw)[None])[..., None].astype(np.float32) ** .7; g = np.zeros((H + 2 * ph, W + 2 * pw, 3), np.float32); pe = np.zeros((H + 2 * ph, W + 2 * pw, 1), np.float32)
    for _ in range(900): u0 = az.integers(0, q.shape[1] - pw + 1); v0 = az.integers(0, q.shape[0] - ph + 1); p = q[v0:v0 + ph, u0:u0 + pw]; p = p[:, ::-1] if az.random() < .5 else p; x = az.integers(0, W + pw); y = az.integers(0, H + ph); g[y:y + ph, x:x + pw] += p * v; pe[y:y + ph, x:x + pw] += v * v
    g = (g / np.sqrt(np.maximum(pe, .03)))[ph:ph + H, pw:pw + W]; nu = lambda n, m2: cv2.resize(az.normal(0, 1, (m2, n)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); ma = nu(6, 9) * .5 + nu(15, 22) * .35 + nu(40, 60) * .18; base = ej.reshape(-1, 3).mean(0)
    ju = np.zeros((H, W), np.float32); hi = np.ones((H, W), np.float32); y = -20.  # (los sillares: hiladas desparejas, con sus juntas mordidas y el canto que toma la luz)
    while y < H / k + 80:
        al = az.uniform(54, 74); x = -az.uniform(0, 120); yy = y + az.uniform(-1, 1); cv2.polylines(ju, [np.int32([(int(e * k), int((yy + 1.6 * np.sin(e * .011 + y) + az.uniform(-.7, .7)) * k)) for e in range(-10, 1020, 16)])], False, float(az.uniform(.6, 1)), max(1, round(1.7 * k)), cv2.LINE_AA)
        while x < 1040: an = az.uniform(78, 150); cv2.polylines(ju, [np.int32([(int((x + az.uniform(-.9, .9)) * k), int((yy + al * e / 5) * k)) for e in range(6)])], False, float(az.uniform(.45, 1)), max(1, round(1.5 * k)), cv2.LINE_AA); hi[max(0, int(yy * k)):max(0, int((yy + al) * k)), max(0, int(x * k)):max(0, int((x + an) * k))] = az.normal(1, .10); x += an
        y += al
    ru = cv2.GaussianBlur(az.random((H, W)).astype(np.float32), (0, 0), 5); ru = (ru - ru.min()) / (ru.max() - ru.min()); jb = cv2.GaussianBlur(ju, (0, 0), 1.1 * k) * np.clip(ru * 2.4 - .55, .15, 1); luz = np.clip(jb - np.roll(jb, -round(1.8 * k), 0), 0, 1)
    return a * m + np.clip((base * (1.02 + ma[..., None] * .20) * cv2.GaussianBlur(hi, (0, 0), 1.5)[..., None] + g * .72) * (1 - .62 * np.clip(jb * 1.5, 0, 1))[..., None] + base * .35 * luz[..., None], 0, 1) * (1 - m)
def de(im, d):
    """Un cuadro armado aquí (no sale entero de un original): el color y la profundidad ya hechos."""
    s = C.__new__(C); s.H, s.W = im.shape[:2]; s.im = im; s.d = np.clip(d, 0, 1).astype(np.float32); s.U = 1000 * s.H / s.W; s.g = 400; s.gh = round(s.g * s.H / s.W); Y, X = np.mgrid[0:s.gh, 0:s.g].astype(np.float32); s.X = (X + .5) / s.g * 1000; s.Y = (Y + .5) / s.g * 1000
    s.dg = cv2.resize(s.d, (s.g, s.gh), interpolation=cv2.INTER_AREA); s.ig = cv2.resize(s.im, (s.g, s.gh), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; return s
def piramide(a, b, m, n=6):
    """Dos pinturas en una sin que se vea dónde: cada tamaño de mancha se funde en una franja de su medida."""
    A, B2, M = [a], [b], [m]
    for _ in range(n): A.append(cv2.pyrDown(A[-1])); B2.append(cv2.pyrDown(B2[-1])); M.append(cv2.pyrDown(M[-1]))
    o = A[-1] * M[-1][..., None] + B2[-1] * (1 - M[-1][..., None])
    for i in range(n - 1, -1, -1): h, w = A[i].shape[:2]; up = lambda v: cv2.pyrUp(v, dstsize=(w, h)); o = up(o) + (A[i] - up(A[i + 1])) * M[i][..., None] + (B2[i] - up(B2[i + 1])) * (1 - M[i][..., None])
    return o
def cielo_rajado(W, T=430.):
    """La Herida con su cielo: abajo la carta del acto 5, y encima el cielo que se rajó en la primera lámina de la intro, girado y agrandado sobre el volcán. Donde estaba la cara dormida y la estela van las nubes del otro
    lado en espejo, a la misma distancia de la raja. Entre los dos, el humo que arde de la boca del volcán. Devuelve el color (0 a 1) y cuánto baja la carta."""
    k = W / 1000; a = cv2.imread(f'{B}/cartas_hf/acto_5_0.png').astype(np.float32) / 255; a = cv2.resize(a, (W, round(W * a.shape[0] / a.shape[1])), interpolation=cv2.INTER_AREA); H = a.shape[0] + round(T * k); H -= H % 2; y0 = H - a.shape[0]; T = y0 / k; src = cv2.imread(f'{B}/intro_hf/lamina_1_0.png').astype(np.float32) / 255; ks = src.shape[1] / 1000
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32); x, y = X / k, Y / k; bl = lambda v, q: cv2.GaussianBlur(v, (0, 0), q); az = np.random.default_rng(5); nu = lambda n: cv2.resize(az.normal(0, 1, (max(2, round(n * H / W)), n)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); sua = lambda v, p, q: (lambda t: t * t * (3 - 2 * t))(np.clip((v - p) / (q - p), 0, 1))
    r1 = nu(7) * .5 + nu(16) * .35 + nu(40) * .2; r2 = nu(9) * .5 + nu(20) * .4; c, sn = np.cos(np.deg2rad(14.)), np.sin(np.deg2rad(14.)); cx, cy, es, m = 540., 232., 1.6, .15
    def cie(x, y): dx, dy = (x - cx) / es, (y - cy) / es; return cv2.remap(src, np.float32((452 + dx * c - dy * sn) * ks), np.float32((175 + dx * sn + dy * c) * ks), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    pol = lambda L, b: (lambda q: (cv2.fillPoly(q, [np.int32([(u * k, v * k) for u, v in L])], 1.), bl(q, b * k))[1])(np.zeros((H, W), np.float32)); esp = lambda d: cie(2 * cx - x, y - 2 * m * (x - cx) + d)
    s = cie(x, y); s = piramide(s, esp(-78), 1 - pol([(560, -60), (604, 30), (626, 120), (668, 196), (742, 232), (800, 262), (860, 276), (1060, 276), (1060, -60)], 15), 5); s = piramide(s, esp(44), 1 - pol([(1060, 318), (900, 318), (800, 332), (742, 342), (716, 350), (700, 372), (664, 410), (640, 470), (560, 560), (560, 700), (1060, 700)], 13), 5)
    s = piramide(s, cie(1010 - x, y * .85 + 4), 1 - pol([(700, -60), (760, 60), (840, 150), (930, 190), (1060, 214), (1060, -60)], 22), 5); ref = a[round(10 * k):round(230 * k), :round(520 * k)].reshape(-1, 3).mean(0); mio = s[round(20 * k):round(400 * k), :round(420 * k)].reshape(-1, 3).mean(0)
    ca = bl(np.clip((s[..., 2] - s[..., 0] * 1.05 - .05) / .19, 0, 1), 1.5)[..., None]; s = s * (ref / ref.mean()) / (mio / mio.mean()) * (ref.mean() / mio.mean()) ** .8 * (1 - ca) + s * ca  # (las nubes, ceniza tibia como las de la Herida; el fuego queda como está)
    d = np.maximum(T - y, 0); l = np.minimum(1, d / 45); hu = cv2.remap(a, np.float32((x + 26 * l * r2 - .5 * d) * k), np.float32((d * (.86 + .20 * r2) + 7 * l * nu(34)) * k), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101); A = hu; A[y0:] = a
    co = T + 18 - 86 * np.exp(-((x - 676) / 190) ** 2); o = piramide(A, s, sua(y + 30 * r1, co - 52, co + 58), 6); f = sua(y, T + 92, T + 150)[..., None]; return np.clip(o * (1 - f) + A * f, 0, 1), T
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
    agua = s.sua(s.Y, 376, 404) * s.sua(s.X, 178, 262) * s.sua(-s.X, -918, -840) * s.agua_de([(185, 372), (330, 384), (470, 388), (520, 396), (600, 440), (640, 392), (655, 360), (690, 360), (706, 418), (860, 402), (915, 392), (905, 470), (800, 528), (625, 562), (600, 520), (520, 506), (390, 528), (330, 500), (200, 440)], [(488, 352), (575, 352), (606, 392), (634, 428), (606, 446), (566, 440), (532, 420), (500, 392)]); nieb = s.pol([(60, 200), (300, 190), (250, 300), (140, 380), (60, 380)], 16) * .6 + s.pol([(620, 180), (760, 190), (720, 330), (640, 340)], 14) * .6
    s.sal('a3', np.maximum(s.cielo(.045, 30, 220), nieb * s.sua(-s.dg, -.24, -.1)), np.maximum(np.maximum(capa, lianas), velas), s.pol([(340, 200), (620, 200), (660, 345), (330, 345)], 8), agua=agua)
@cuadro
def a3r():  # el agua de la selva, de cerca: el barco hundido y las raíces (el pedazo de la derecha de a3, sacado del original). Por ahí camina Vesperio detrás de la barca
    s = C(f'{B}/cartas_hf/acto_3_0.png', 1440, (560, 300, 440, 247.5)); trapos = s.pol([(370, 0), (560, 0), (540, 120), (450, 160), (380, 110)], 14) * .6 + s.pol([(830, 0), (1000, 0), (1000, 160), (900, 150), (840, 90)], 10) * .35
    agua = s.agua_de([(40, 200), (130, 170), (285, 175), (300, 250), (330, 322), (660, 330), (690, 240), (840, 225), (815, 340), (700, 372), (560, 400), (430, 452), (330, 562), (110, 562), (60, 430), (40, 330)], None, .016, .06) * s.sua(s.Y, 150, 200); s.sal('a3r', np.maximum(s.cielo(.10, 24, 260), s.pol([(80, 80), (290, 60), (290, 200), (60, 210)], 20) * .5 * s.sua(-s.dg, -.4, -.2)), trapos * s.sua(s.dg, .08, .2), 0 * s.X, agua=agua)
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
def a5b():  # el cielo que se abre sobre la Herida (la carta del acto 5 con el cielo rajado encima): la boca que no termina de gritar. La raja la abre ui/cuadro_mas.ts (`boca`)
    im, T = cielo_rajado(1600); h, w = im.shape[:2]; y0 = round(T * w / 1000); a = C(f'{B}/cartas_hf/acto_5_0.png', w); l = im @ np.float32([.11, .59, .30]); D = .022 + (cv2.GaussianBlur(l, (0, 0), 3) - cv2.GaussianBlur(l, (0, 0), 34)) * .10
    mo = recorta(a, [(0, 232), (40, 222), (90, 226), (180, 262), (250, 268), (330, 262), (400, 238), (440, 214), (466, 200), (484, 182), (500, 172), (520, 158), (536, 140), (546, 116), (562, 108), (570, 92), (582, 78), (590, 70), (604, 72), (618, 80), (628, 92), (640, 96), (652, 88), (664, 74), (676, 66), (688, 76), (700, 72), (712, 60), (722, 54), (734, 64), (744, 72), (752, 80), (764, 92), (778, 104), (790, 120), (806, 128), (812, 140), (830, 150), (840, 160), (852, 150), (862, 166), (880, 180), (900, 196), (930, 206), (960, 216), (1000, 236), (1000, 562), (0, 562)], 9)
    n = h - y0; q = cv2.resize(mo, (w, n), interpolation=cv2.INTER_CUBIC).clip(0, 1); D[y0:] = D[y0:] * (1 - q) + cv2.resize(a.d, (w, n)) * q; s = de((im * 255 + .5).astype(np.uint8), D); so = np.zeros((s.gh, s.g), np.float32); g0 = round(T * s.g / 1000); so[g0:] = cv2.resize(mo, (s.g, s.gh - g0), interpolation=cv2.INTER_AREA)
    capa = s.pol([(x, y + T) for x, y in [(190, 374), (206, 376), (224, 440), (222, 505), (170, 512), (120, 476), (150, 450), (180, 405)]], 2) * s.sua(-s.X, -208, -140); lava = s.sua(calido(s.ig, .1, .3) * (s.Y > 270 + T), .2, .7); lava = cv2.GaussianBlur(cv2.dilate(lava, np.ones((3, 3))), (0, 0), 1.2)
    raja = cv2.GaussianBlur(cv2.dilate((calido(s.ig, .1, .3) * (s.Y < T - 60) > .3).astype(np.float32), np.ones((13, 13))), (0, 0), 6); s.sal('a5b', np.maximum((1 - so) * s.lejos(so, 26), s.pol([(0, 240 + T), (330, 230 + T), (330, 290 + T), (0, 330 + T)], 14) * .4) * (1 - .8 * raja), capa, 1 + 0 * s.X, agua=lava * .9, q=84)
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
def j2():  # Khamer-Ul en su cámara (la de Ilvara, fría y verdosa: detrás del rey no había nada), quién es él y qué queda cuando se vuelve polvo
    s = jefe(2, 0); W, H, k = s.W, s.H, s.W / 1000; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X /= k; Y /= k; j = s.im.astype(np.float32) / 255; lz = lambda a: a[..., 2] * .3 + a[..., 1] * .59 + a[..., 0] * .11; su = s.sua; gr = lambda m: cv2.resize(m.astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    rey = recorta(s, [(118, 425), (112, 330), (122, 262), (140, 200), (176, 150), (232, 98), (292, 68), (352, 53), (412, 50), (456, 68), (502, 108), (542, 168), (572, 238), (594, 300), (599, 362), (594, 425), (620, 450), (645, 492), (638, 535), (600, 560), (598, 610), (585, 645), (540, 652), (512, 646), (505, 690), (548, 712), (592, 748), (612, 800), (606, 880), (575, 892), (576, 930), (596, 960), (592, 1002), (620, 1030), (628, 1100), (596, 1108), (560, 1120), (556, 1160), (600, 1290), (622, 1296), (622, 1500), (664, 1500), (664, 1292), (700, 1290), (722, 1250), (722, 1130), (700, 1106), (680, 1102), (682, 1050), (700, 1010), (742, 960), (742, 898), (720, 900), (640, 912), (598, 905), (560, 1292), (500, 1310), (470, 1360), (400, 1392), (330, 1345), (240, 1370), (200, 1360), (190, 1300), (120, 1290), (60, 1250), (0, 1200), (0, 740), (30, 700), (70, 680), (100, 662), (150, 640), (250, 600), (300, 560), (320, 480), (260, 440), (180, 420)], 12)
    l = lz(j); verde = su(j[..., 1] - np.maximum(j[..., 2], j[..., 0]), .010, .050); vuela = cv2.GaussianBlur(cv2.morphologyEx((su(l, .085, .150) * (1 - verde) * gr(s.pol([(0, 436), (70, 438), (190, 400), (330, 430), (330, 560), (250, 612), (20, 652), (0, 640)], 3))).astype(np.float32), cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1.0); _, et, ar, _ = cv2.connectedComponentsWithStats((vuela > .35).astype(np.uint8)); vuela = vuela * cv2.GaussianBlur(cv2.dilate((ar[..., 4][et] * (et > 0) > 1500).astype(np.float32), np.ones((7, 7))), (0, 0), 1.5); a = np.maximum(gr(rey), vuela.clip(0, 1)); llama = gr(s.pol([(585, 640), (745, 640), (770, 760), (735, 900), (598, 906), (560, 780)], 12))
    c = camara(W, H); f = np.exp(-((X - 430) / 340) ** 2 - ((Y - 540) / 540) ** 2); c = (lz(c)[..., None] * .78 + c * .22) * np.float32([.80, 1.04, .92]) * ((.30 + .80 * f) * (1 - .75 * su(X, 760, 960)))[..., None]
    # (el humo de abajo sigue por detrás de él: el de la derecha, dado vuelta las veces que haga falta)
    hu = j * (verde * np.maximum(su(Y, 1000, 1150), su(X, 700, 760) * su(Y, 900, 1050)))[..., None] * (1 - a)[..., None]; t = (X - 740) % 520; xs = 740 + np.where(t < 260, t, 520 - t); hd = cv2.remap(j * (verde * su(Y, 1080, 1260))[..., None], np.float32(xs * k), np.float32(Y * k), cv2.INTER_LINEAR); fo = 1 - (1 - c) * (1 - np.where((a > .02)[..., None], hd * cv2.GaussianBlur(a, (0, 0), 9)[..., None], 0)) * (1 - hu)
    n = 1 - (1 - fo) * (1 - j * (llama * verde)[..., None]); s.im = np.clip((n * (1 - a[..., None]) + j * a[..., None]) * 255, 0, 255).astype(np.uint8); ac = np.maximum.reduce([a, llama, su(Y, 1040, 1240)]); s.d = s.d * ac + (.045 + .05 * su(np.abs(X - 430), 330, 380)) * (1 - ac); s.dg = cv2.resize(s.d, (s.g, s.gh), interpolation=cv2.INTER_AREA)
    vendas = np.maximum.reduce([s.pol([(0, 440), (120, 380), (240, 380), (340, 470), (300, 600), (60, 640), (0, 640)], 8), s.pol([(540, 440), (660, 470), (640, 580), (560, 660), (480, 600), (540, 540)], 6), s.pol([(200, 1280), (560, 1250), (600, 1420), (180, 1400)], 12) * .7]) * cv2.resize(a, (s.g, s.gh), interpolation=cv2.INTER_AREA); humo = np.maximum(s.sua(s.Y, 1150, 1420) * (1 - s.sua(s.dg, .5, .62)), s.pol([(740, 1050), (960, 1050), (1000, 1500), (740, 1500)], 24) * .8); fuego = s.pol([(590, 660), (740, 660), (740, 905), (590, 905)], 8)
    s.sal('j2', np.maximum(humo, fuego * .8), vendas, relieve=1.0, fondo=np.clip(fo * 255, 0, 255).astype(np.uint8), quien=np.maximum(a, cv2.GaussianBlur(cv2.dilate((a > .25).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))), (0, 0), 1.6)))  # (un pelo más ancho que él: si no, su canto se queda en el aire)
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
@cuadro
def palido():  # Vesperio entero (la lámina del campanario), recortado y sin sangre en la cara ni en la ropa: el que camina sobre el agua. Una figura suelta, con su alfa (ui/cuadro_vivo.ts, pedirFigura)
    x0, y0, an, al = 268, 128, 292, 352; s = C(f'{B}/intro_hf/lamina_4_0.png', 820, (x0, y0, an, al)); q = 1000 / an; P = lambda L: [((x - x0) * q, (y - y0) * q) for x, y in L]
    a = recorta(s, P([(440, 154), (424, 158), (412, 166), (404, 180), (400, 192), (410, 202), (424, 206), (406, 216), (396, 236), (376, 246), (352, 244), (338, 252), (350, 258), (330, 262), (310, 254), (290, 252), (292, 262), (312, 272), (318, 280), (300, 284), (290, 290), (296, 302), (314, 298), (310, 310), (334, 308), (340, 318), (326, 326), (318, 338), (344, 344), (358, 340), (340, 352), (344, 360), (330, 370), (344, 380), (352, 392), (358, 404), (372, 410), (360, 420), (372, 432), (394, 440), (408, 438), (404, 452), (404, 472), (412, 480), (430, 480), (430, 464), (426, 450), (434, 440), (446, 444), (450, 452), (456, 440), (460, 440), (457, 470), (474, 472), (504, 471), (504, 460), (486, 454), (481, 440), (484, 430), (499, 426), (496, 402), (508, 414), (512, 404), (502, 386), (504, 372), (513, 366), (516, 350), (500, 356), (492, 330), (488, 300), (482, 270), (480, 246), (500, 239), (520, 241), (525, 229), (542, 232), (539, 212), (534, 195), (537, 178), (532, 169), (537, 160), (546, 157), (551, 148), (549, 141), (540, 139), (530, 146), (526, 149), (529, 160), (521, 172), (504, 185), (484, 198), (470, 204), (459, 202), (457, 195), (463, 188), (463, 177), (459, 165), (452, 157)]), 12)
    a = cv2.resize(a, (s.W, s.H), interpolation=cv2.INTER_CUBIC).clip(0, 1); j = s.im.astype(np.float32) / 255; l = j @ np.float32([.11, .59, .30]); ce = cv2.morphologyEx((s.sua(l, .17, .27) * s.sua(j[..., 0] - j[..., 2], .010, .045)).astype(np.float32), cv2.MORPH_OPEN, np.ones((5, 5))); a = cv2.GaussianBlur(a * (1 - cv2.dilate(ce, np.ones((5, 5)))), (0, 0), .9); _, et, ar, _ = cv2.connectedComponentsWithStats((a > .4).astype(np.uint8)); a = a * cv2.dilate((et == 1 + np.argmax(ar[1:, 4])).astype(np.float32), np.ones((5, 5))); b = cv2.GaussianBlur(l, (0, 0), 22); d = cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5); bo = np.exp(-d / 9.)
    # (no es un recorte gris: el hábito queda en penumbra con sus pliegues, la luna le prende el canto de adelante, la cara y las manos alumbran, y de la rodilla para abajo se va borrando)
    Y, X = np.mgrid[0:s.H, 0:s.W].astype(np.float32); x = X / s.W; y = Y / s.H; b1 = cv2.GaussianBlur(l, (0, 0), 6); b2 = cv2.GaussianBlur(l, (0, 0), 20); pl = np.clip((l - b1) * 5.2 + (b1 - b2) * 2.6, -1, 1); lado = s.sua(x, .25, .80)
    ro = cv2.GaussianBlur(np.random.default_rng(5).random((s.H, s.W), np.float32), (0, 0), 7); ro = np.clip((ro - ro.mean()) / (ro.std() * 3) + .5, 0, 1); L = .10 + pl * .34 + np.exp(-d / 26.) * (.10 + .24 * lado) + np.exp(-d / 5.) * (.14 + .50 * lado * (.55 + .75 * ro)) + b2 * .55
    piel = cv2.GaussianBlur(((l > .34) & (a > .5)).astype(np.float32), (0, 0), 2.2) * np.clip(s.sua(-y, -.50, -.20) + s.sua(-np.hypot((x - .52) / .09, (y - .55) / .07), -1.3, -.7), 0, 1); pelo = s.sua(-y, -.215, -.165) * s.sua(-np.abs(x - .555), -.17, -.13) * s.sua(-l, -.30, -.16)
    L = L * (1 - .62 * pelo); L = np.clip(L * (1 - piel) + piel * np.clip(l * 1.70 + .15, 0, 1.03), .02, 1.03); a = a * (1 - .94 * s.sua(y, .72, .955)) * (1 - .30 * s.sua(d, 4, 40) * (1 - piel) * s.sua(y, .2, .5)); col = L[..., None] * np.float32([1.10, 1.0, .92])
    h = 372; w = round(s.W * h / s.H); o = np.dstack([col.clip(0, 1)[..., ::-1], a]); o[..., :3] *= o[..., 3:]; o = cv2.resize(o, (w, h), interpolation=cv2.INTER_AREA); o[..., :3] /= np.maximum(o[..., 3:], 1e-3); Image.fromarray((o.clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{SAL}/palido.webp', quality=90, method=6); print('palido', w, h, os.path.getsize(f'{SAL}/palido.webp') // 1024, 'KB')
def sin_nada(s):
    """Donde no hay nada pintado no hay nada cerca: el modelo le inventa una viñeta al fondo negro de los retratos (las esquinas salían más cerca que la cabeza) y ahí se cortaba el resplandor de la Corona."""
    w = 640; h = round(w * s.H / s.W); l = cv2.resize(s.im, (w, h), interpolation=cv2.INTER_AREA).max(2).astype(np.float32); hay = cv2.GaussianBlur((l > 22).astype(np.float32), (0, 0), 9); hay = np.clip((hay - .02) / .10, 0, 1); hay = cv2.GaussianBlur(cv2.dilate(hay, np.ones((7, 7))), (0, 0), 3)
    # (adentro de la figura también hay negro: lo que está encerrado por lo pintado es de ella)
    n, et = cv2.connectedComponents((hay < .5).astype(np.uint8)); borde = set(np.unique(np.concatenate([et[0], et[: int(h * .8), 0], et[: int(h * .8), -1]]))) - {0}; afuera = cv2.GaussianBlur(np.isin(et, list(borde)).astype(np.float32), (0, 0), 2); f = cv2.resize(afuera, (s.W, s.H), interpolation=cv2.INTER_LINEAR); s.d = s.d * (1 - f) + np.minimum(s.d, .02) * f; s.dg = cv2.resize(s.d, (s.g, s.gh), interpolation=cv2.INTER_AREA)
for _c in ('alquimista', 'arcanista', 'berserker', 'cazadora', 'druida', 'monje', 'nigromante', 'templario'):
    def _f(c=_c):
        s = C(f'{B}/clases_hf/{c}_{1 if c == "monje" else 0}.png', 1120); sin_nada(s); s.sal('c_' + c, (1 - s.sua(s.dg, .3, .45)) * .3, s.sua(s.dg, .3, .45) * s.sua(s.Y, 700, 1300) * .35, q=84)
    H['c_' + _c] = _f
# ------------------------------------------------------------------ los cuadros propios de los finales (24 dic 2026, ui/peli_finales.ts): los hizo el pintor libre (iconos/pintor.py) sobre bocetos a mano
def lumbre(s, sitios, r=62, a=.12, b=.40):  # dónde puede arder: lo cálido y claro alrededor de cada llama pintada
    m = np.zeros((s.gh, s.g), np.float32)
    for x, y in sitios: m = np.maximum(m, s.eli(x, y, r, r * 1.15) ** .6)
    f = s.sua(calido(s.ig, a, b) * s.ig.max(2), .16, .5); return np.clip(cv2.GaussianBlur(cv2.dilate(f, np.ones((3, 3))), (0, 0), 1.1) * m * 1.15, 0, 1)
def loma(f, sal):
    """La gente de las antorchas sube una cuesta, pero la niebla del óleo se comió la cuesta y los de arriba quedaban colgados en el aire (27 dic 2026). Se pinta el suelo que falta: el hombro de la loma por donde
    pisan, su hierba, el camino por el que baja el rey, la tierra que asoma entre la niebla y la mancha de luz de cada antorcha. En puntos de 1376 de ancho."""
    im = cv2.imread(f).astype(np.float32) / 255; H, W = im.shape[:2]; k = W / 1376; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X /= k; Y /= k; az = np.random.default_rng(29); sua = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    rui = lambda n, m, q=1.: cv2.resize(az.normal(0, 1, (max(2, m), max(2, n))).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * q
    CX = np.float32([-40, 40, 91, 200, 296, 395, 495, 600, 697, 820, 945, 1080, 1200, 1300, 1420]); CY = np.float32([640, 612, 590, 536, 477, 428, 374, 326, 280, 246, 225, 210, 203, 200, 199]); xs = np.arange(W) / k
    from scipy.interpolate import PchipInterpolator as PI
    cr = PI(CX, CY)(xs).astype(np.float32); g = lambda q: cv2.GaussianBlur(az.normal(0, 1, (1, W)).astype(np.float32), (0, 0), q * k)[0]; n1, n2 = g(26), g(7); esc = np.clip((cr - 150) / 330, .18, 1)  # (`esc`: lo lejos que está ese pedazo de loma)
    cr = cr + (n1 / n1.std() * 3.2 + n2 / n2.std() * 1.3) * esc; d = Y - cr[None]  # puntos debajo del hombro
    # la hierba del hombro: matas de briznas, más chicas arriba
    ma = np.zeros((H, W), np.float32); mx = lambda x: int(np.clip(x * k, 0, W - 1))
    for _ in range(2600):
        x = az.uniform(-10, 1386); e = esc[mx(x)]; mata = .5 + .5 * np.sin(x * .09 + 3 * np.sin(x * .023)); h = az.uniform(2, 9) * e * (.45 + 1.1 * mata); y = cr[mx(x)] + az.uniform(-.5, 2.5) * e; t = az.uniform(-.5, .5) * h; q = [(x, y + 2), (x + t * .35, y - h * .6), (x + t, y - h)]
        cv2.polylines(ma, [np.int32([(a * k * 8, b * k * 8) for a, b in q])], False, float(az.uniform(.55, 1)), max(1, round(1.1 * k * e)), cv2.LINE_AA, 3)
    suelo = np.clip(np.maximum(sua(d, -.8, .8), ma), 0, 1); luzfu = im.max(2); am = np.clip(im[..., 2] - im[..., 0], 0, 1); llama = sua(luzfu, .62, .86); glo = cv2.GaussianBlur(am, (0, 0), 16 * k)
    # la tierra: el mismo aire de la pintura, más hondo pegado al hombro, y la niebla que lo vuelve a tapar hacia el valle
    dd = np.maximum(d, 0); hondo_ = (.60 * np.exp(-dd / 60) + .25 * np.exp(-dd / 190)) * (1 - .30 * sua(X, 900, 1376)); jir = rui(9, 5) * .5 + rui(22, 11) * .35; hondo_ *= np.clip(1 + .20 * jir, .5, 1.3); hondo_ *= 1 - .22 * np.clip(glo * 3, 0, 1)
    # vetas del suelo: pasto echado y surcos que siguen la cuesta
    pend = cv2.GaussianBlur(np.gradient(cr)[None], (0, 0), 30 * k)[0]; ve = np.zeros((H, W), np.float32)
    for _ in range(5200):
        x = az.uniform(0, 1376); c = cr[mx(x)]; b = az.uniform(0, 1) ** 1.5; y = c + 3 + b * min(260, 640 - c); 
        if y > 640: continue
        e = np.clip((y - 150) / 330, .16, 1.2); l = az.uniform(8, 30) * e; m = pend[mx(x)] * .8 + az.uniform(-.12, .12); v = az.choice([-1., 1.], p=[.62, .38]) * az.uniform(.35, 1) * (1 - .6 * b); cv2.line(ve, (int((x - l) * k * 8), int((y - l * m) * k * 8)), (int((x + l) * k * 8), int((y + l * m) * k * 8)), float(v), max(1, round(1.2 * k * e)), cv2.LINE_AA, 3)
    ve = cv2.GaussianBlur(ve, (0, 0), .7 * k)
    # el camino por donde baja, entre las dos filas: tierra pisada, más clara
    CA = np.float32([(1096, 208, 7), (1068, 236, 11), (1022, 272, 18), (962, 314, 27), (900, 356, 37), (852, 396, 47), (826, 430, 55)]); ts = np.linspace(0, 1, len(CA)); tt = np.linspace(0, 1, 260); cx, cy, an = [PI(ts, CA[:, i])(tt) for i in range(3)]; ca = np.zeros((H, W), np.float32)
    for x, y, a in zip(cx, cy, an): cv2.ellipse(ca, (int(x * k), int(y * k)), (max(1, int(a * k)), max(1, int(a * .30 * k))), 0, 0, 360, 1., -1, cv2.LINE_AA)
    ca = cv2.GaussianBlur(ca, (0, 0), 3.2 * k) * np.clip(.8 + .35 * jir, .3, 1); ro = np.zeros((H, W), np.float32)
    for q in (-.42, .40): cv2.polylines(ro, [np.int32([((x + a * q) * k, y * k) for x, y, a in zip(cx, cy, an)])], False, 1., max(1, round(1.6 * k)), cv2.LINE_AA)
    ro = cv2.GaussianBlur(ro, (0, 0), 1.0 * k)
    out = im * (1 - suelo * hondo_ * (1 - llama))[..., None]; al = cv2.GaussianBlur(im, (0, 0), 14 * k); cerca = np.clip(1 - dd / 300, .15, 1) * suelo * (1 - llama); fig = sua(luzfu, .10, .19)  # (`fig`: lo que no es una silueta: las vetas no se pintan encima de nadie)
    out *= (1 + .26 * ve * cerca * fig)[..., None]; out += (al * .46 + np.float32([.012, .020, .030])) * (ca * .62 * suelo * fig * (1 - llama))[..., None]; out *= (1 - .30 * ro * suelo * fig)[..., None]
    # cada antorcha alumbra el suelo donde pisa quien la lleva, y a sus pies hay sombra y mata: (x de la llama, x y y de los pies, ancho, cuánto)
    for lx, px, py, a, c in ((126, 80, 603, 62, .30), (332, 296, 486, 52, .34), (525, 497, 382, 42, .36), (719, 697, 287, 33, .36), (914, 944, 231, 28, .34), (1250, 1272, 226, 26, .30), (1206, 1229, 282, 32, .34), (1147, 1186, 362, 38, .36), (1097, 1146, 450, 46, .36), (1042, 1100, 603, 60, .30)):
        e = a / 60; poz = np.exp(-(((X - (px * .45 + lx * .55)) / (a * 2.5)) ** 2 + ((Y - py - 5 * e) / (a * .62)) ** 2)); poz *= suelo * np.clip(.62 + .55 * ve * fig + .16 * jir, .15, 1.6); out += poz[..., None] * np.float32([.045, .19, .42]) * c
        so = np.exp(-(((X - px - 3 * e) / (a * .72)) ** 2 + ((Y - py - 1.5 * e) / (a * .13)) ** 2) * 1.4) * suelo; out *= (1 - .72 * so)[..., None]; tu = np.zeros((H, W), np.float32)
        for _ in range(int(46)): x = px + az.normal(0, a * .42); h = az.uniform(4, 15) * e; t = az.uniform(-.45, .45) * h; y = py + az.uniform(1, 6) * e; cv2.polylines(tu, [np.int32([(u * k * 8, w * k * 8) for u, w in ((x, y), (x + t * .35, y - h * .6), (x + t, y - h))])], False, float(az.uniform(.5, 1)), max(1, round(1.3 * k * e)), cv2.LINE_AA, 3)
        ti = cv2.GaussianBlur(im, (0, 0), 20 * k) * .30; out = out * (1 - tu[..., None] * .92) + ti * tu[..., None] * .92
    # y un jirón de niebla que cruza la loma por delante, para que siga siendo la misma noche
    ni = np.clip(rui(7, 4) * .5 + rui(16, 8) * .3 - .15, 0, 1) * suelo * sua(d, 16, 90) * .20; out = out * (1 - ni[..., None]) + cv2.GaussianBlur(im, (0, 0), 26 * k) * 1.02 * ni[..., None]
    gr = az.normal(0, .0075, (H, W)).astype(np.float32); out += (gr * suelo)[..., None]; cv2.imwrite(sal, (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)); return sal
@cuadro
def gt():  # las antorchas que reciben al rey sin calor
    s = C(loma(f'{B}/finales_hf/gente.png', f'{B}/finales_hf/gente_loma.png'), 1376, crece=2.6); T = [(91, 238), (242, 186), (380, 147), (522, 104), (664, 72), (907, 66), (877, 106), (832, 155), (798, 192), (757, 236)]
    # (solo la llama: el resplandor que está pintado alrededor también es naranja, y si arde se le ve el canto)
    m = np.zeros((s.gh, s.g), np.float32)
    for x, y in T: m = np.maximum(m, np.clip(1.5 - 1.5 * np.hypot((s.X - x) / 20, (s.Y - y) / 30), 0, 1))
    am = s.ig[..., 1] - s.ig[..., 0]; s.sal('gt', s.cielo(.16, 26, 330) * .9, None, cv2.GaussianBlur(np.clip(s.sua(am, .20, .40) * m, 0, 1), (0, 0), .8), q=90)
@cuadro
def t1():  # la tumba de Vigdis en el paso del norte: limpia, con su farol; la _f es el mismo sitio con la nieve encima (k.mas.nevada la pone y la saca por manchones)
    s = C(f'{B}/finales_hf/tumba.png', 1344, crece=3.4); n = cv2.resize(cv2.imread(f'{B}/finales_hf/tumba_n.png'), (s.W, s.H), interpolation=cv2.INTER_LANCZOS4); s.sal('t1', s.cielo(.10, 30, 240) * .9, None, lumbre(s, [(343, 416)], 60), q=90, fondo=n, fw=1344)
@cuadro
def t2():  # la misma tumba, abierta y vacía: la fosa, y unas huellas que se van loma arriba
    s = C(f'{B}/finales_hf/fosa.png', 1344, crece=3.4); s.sal('t2', s.cielo(.10, 30, 240) * .9, None, lumbre(s, [(343, 416)], 60), q=90)
@cuadro
def t3():  # el rey con la Corona Fría, sentado al lado de la tumba con la nieve encima
    s = C(f'{B}/finales_hf/rey_tumba.png', 1344, crece=3.4); s.sal('t3', s.cielo(.10, 30, 240) * .9, s.pol([(640, 330), (800, 330), (866, 520), (636, 520)], 10) * .8, lumbre(s, [(344, 422)], 60), q=90)
@cuadro
def es():  # Mira de espaldas entre dos fuegos, con el cielo entero encima
    s = C(f'{B}/finales_hf/estrellas.png', 1344, crece=3.4); s.sal('es', None, np.maximum(s.pol([(516, 236), (596, 236), (640, 430), (470, 430)], 12) * .7, s.pol([(480, 330), (640, 330), (700, 560), (400, 560)], 16) * .45), lumbre(s, [(168, 516), (802, 514)], 66), q=90)
@cuadro
def co():  # el rey sin calor en su trono, con la nieve adentro
    s = C(f'{B}/finales_hf/corte.png', 1344, crece=3.4); s.sal('co', None, s.pol([(400, 360), (490, 360), (500, 540), (395, 540)], 12) * .25, None, haz=np.clip(s.pol([(1000, 60), (900, 40), (420, 470), (700, 560)], 40) * .55 + s.pol([(0, 60), (90, 40), (420, 470), (200, 560)], 40) * .3, 0, 1), q=90)
@cuadro
def inv():  # los inviernos de Santa Oria
    s = C(f'{B}/finales_hf/invierno.png', 1344, crece=3.4); s.sal('in', s.cielo(.12, 30, 330) * .9, None, None, agua=s.agua_de([(0, 500), (330, 484), (640, 484), (1000, 590), (1000, 619), (0, 619)]) * .8, q=90)
@cuadro
def la():  # el farol que Vigdis deja prendido en el paso, y ella que se va. Al fondo espera alguien: en el cuadro no está, en la _f sí (k.mas.nevada lo saca de entre la niebla al final)
    s = C(f'{B}/finales_hf/lampara.png', 1344, crece=3.4); con = s.im.copy(); m = s.masc(); cv2.ellipse(m, (1174, 510), (13, 22), 0, 0, 360, 1, -1); s.borra(m, 5); s.sal('la', None, None, lumbre(s, [(465, 384)], 70), q=90, fondo=con, fw=1344)
@cuadro
def cd():  # el caldo en el primer escalón, y arriba el trono. En la _f ya no humea (k.mas.nevada se lo lleva)
    s = C(f'{B}/finales_hf/caldo.png', 1344, crece=3.4); con = s.im.copy(); a = s.im.astype(np.float32); Y, X = np.mgrid[0:s.H, 0:s.W].astype(np.float32); hu = np.zeros((s.H, s.W), np.float32); cv2.fillPoly(hu, [np.int32([(470, 480), (560, 480), (610, 340), (700, 200), (690, 70), (500, 70), (440, 300)])], 1.)
    # (el fondo son peldaños borrosos: fila por fila, de un lado al otro)
    iz, de = a[:, 415:435].mean(1), a[:, 705:725].mean(1); u = np.clip((X - 425) / 290, 0, 1)[..., None]; li = iz[:, None] * (1 - u) + de[:, None] * u; li = cv2.GaussianBlur(li, (0, 0), 3); m = cv2.GaussianBlur(hu, (0, 0), 12) * np.clip((474 - Y) / 14, 0, 1); m = m[..., None]; sin = np.clip(a * (1 - m) + (li + np.random.default_rng(4).normal(0, 1.5, a.shape[:2])[..., None]) * m, 0, 255).astype(np.uint8)
    s.sal('cd', cv2.resize(cv2.GaussianBlur(hu, (0, 0), 16), (s.g, s.gh)) * s.sua(-s.Y, -345, -300) * .9, None, None, q=90, fondo=sin, fw=1344); s.im = con
@cuadro
def ct():  # la carta que siempre sale: el rey con escarcha en la cara
    s = C(f'{B}/finales_hf/carta.png', 896, crece=3.4); s.sal('ct', None, s.sua(s.Y, 640, 1100) * .35, None, q=90)
@cuadro
def au():  # Auren sin cara, con la palma abierta
    s = C(f'{B}/finales_hf/auren.png', 1344, crece=3.4); s.sal('au', None, s.pol([(640, 140), (900, 260), (960, 619), (420, 619), (330, 470), (520, 420)], 14) * .35, None, q=90)
@cuadro
def mi():  # Mira de espaldas con los brazos abiertos, bajo su estrella
    s = C(f'{B}/finales_hf/mira.png', 1344, crece=3.4); s.sal('mi', None, np.maximum(s.pol([(470, 200), (536, 200), (556, 340), (455, 340)], 8) * .8, np.maximum(s.pol([(300, 320), (440, 300), (430, 480), (330, 560)], 14) * .8, s.pol([(400, 400), (610, 400), (660, 619), (360, 619)], 14) * .5)), None, q=90)
@cuadro
def fu():  # él solo frente al fuego, en la nieve
    s = C(f'{B}/finales_hf/fuego.png', 1344, crece=3.4); s.sal('fu', None, s.pol([(420, 190), (550, 190), (610, 520), (380, 520)], 14) * .35, lumbre(s, [(674, 330), (668, 260), (676, 390)], 78), q=90)
@cuadro
def od():  # el sitio de la primera noche: Odrán, el perro echado y el fuego, con el lugar vacío de este lado
    # (como en `gt`, arde solo la llama; y la niebla corre alrededor de la abadía, no por encima: si no, las torres se deshacen)
    s = C(f'{B}/finales_hf/odran.png', 1344, crece=3.0); m = np.zeros((s.gh, s.g), np.float32)
    for x, y, a, b in ((484, 516, 58, 78), (427, 368, 20, 34)): m = np.maximum(m, np.clip(1.6 - 1.6 * np.hypot((s.X - x) / a, (s.Y - y) / b), 0, 1))
    am = s.ig[..., 1] - s.ig[..., 0]; s.sal('od', s.cielo(.14, 30, 330) * .9 * (1 - s.pol([(436, 262), (440, 120), (478, 60), (500, -40), (536, -40), (556, 110), (604, 120), (606, 262)], 9)), None, cv2.GaussianBlur(np.clip(s.sua(am, .20, .42) * m, 0, 1), (0, 0), .8), q=90)

if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else H): H[n]()
