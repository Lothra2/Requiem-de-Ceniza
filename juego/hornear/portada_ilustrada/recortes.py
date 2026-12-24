"""La portada viva, los que se mueven: los tres ahorcados, las urracas y Vesperio con su vela, recortados de la pintura original en alta (grok_a_0.png)
con GrabCut y borde suave (el recorte de vivo.py los dejaba con pedazos de cielo pegados). Reescribe colgado_N, urraca_N, monje y sus medidas en escena.json.
Uso: después de vivo.py: python3 recortes.py"""
import os, json, numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.abspath(__file__)); SAL = os.environ.get('SALIDA', os.path.join(RAIZ, '../../public_prueba/mov/extra/portada/viva'))
O = cv2.imread('/tmp/requiem-pruebas/portada_ia/grok_a_0.png'); info = json.load(open('/tmp/requiem-gl/maestro.json')); S = info['w'] / 2732.0; m = info['m'] / S; ox, oy = info['orig'][0] / S, info['orig'][1] / S
o_ = lambda u, v: (int(round((u - ox) / m)), int(round((v - oy) / m)))                 # de la maestra (600) a la original
Of = O.astype(np.float32); L = 0.3 * Of[..., 2] + 0.59 * Of[..., 1] + 0.11 * Of[..., 0]; esc = json.load(open(SAL + '/escena.json'))
def mata(caja, seguro, fuera, vueltas=6, g=14):
    """GrabCut en la caja (px de la original): seguro y fuera son máscaras de esa caja con su margen. Devuelve la caja con margen, el alfa suave y el color limpio."""
    x0, y0, x1, y1 = caja; x0 -= g; y0 -= g; x1 += g; y1 += g; im = O[y0:y1, x0:x1]; k = np.clip((im / 255.0) ** 0.6 * 255, 0, 255).astype(np.uint8)
    t = np.full(im.shape[:2], cv2.GC_PR_BGD, np.uint8); t[seguro(x0, y0, x1, y1)] = cv2.GC_FGD; f = fuera(x0, y0, x1, y1); t[f] = cv2.GC_BGD
    pr = cv2.dilate((t == cv2.GC_FGD).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool) & (t == cv2.GC_PR_BGD); t[pr] = cv2.GC_PR_FGD
    a, b = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(k, t, None, a, b, vueltas, cv2.GC_INIT_WITH_MASK); fg = ((t == 1) | (t == 3)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg); fg = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    hoyos = 1 - fg; n, lab, st, _ = cv2.connectedComponentsWithStats(hoyos)                                     # (los hoyos chicos de adentro se tapan)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 60: fg[lab == i] = 1
    return (x0, y0, x1, y1), fg
def limpio(im, fg, suave=0.9):
    """Alfa de borde suave y el color de adentro llevado al borde (sin el cielo que se cuela)."""
    al = np.clip((cv2.GaussianBlur(fg.astype(np.float32), (0, 0), suave) - 0.32) / 0.5, 0, 1); den = cv2.erode(fg, np.ones((3, 3), np.uint8)).astype(np.float32)
    num = cv2.GaussianBlur(im.astype(np.float32) * den[..., None], (0, 0), 2.0); d = cv2.GaussianBlur(den, (0, 0), 2.0)[..., None]; col = np.where(d > 0.02, num / np.maximum(d, 1e-4), im); k = den[..., None]
    return im * k + col * (1 - k), al
def guarda(nom, col, al, k):
    h, w = al.shape; W, H = max(1, int(round(w * k))), max(1, int(round(h * k))); pm = cv2.resize(col * al[..., None], (W, H), interpolation=cv2.INTER_AREA); a = cv2.resize(al, (W, H), interpolation=cv2.INTER_AREA)
    c = np.where(a[..., None] > 0.004, pm / np.maximum(a[..., None], 0.004), 0); Image.fromarray(np.dstack([c[..., ::-1], a * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{SAL}/{nom}', lossless=True); return W, H
r2 = lambda v: round(float(v), 2); vista = []
cols = []
for i, ((u0, v0, u1, v1), nudo) in enumerate([((1131, 672, 1170, 805), (1158, 606)), ((1189, 660, 1226, 794), (1210, 570)), ((1236, 682, 1272, 805), (1258, 592))]):
    a, b = o_(u0, v0), o_(u1, v1); fondo = cv2.GaussianBlur(cv2.dilate(L[a[1] - 80:b[1] + 80, a[0] - 80:b[0] + 80], np.ones((61, 61), np.uint8)), (0, 0), 20); cor = L[a[1] - 80:b[1] + 80, a[0] - 80:b[0] + 80] / (fondo + 4)
    def seg(x0, y0, x1, y1):
        q = cor[y0 - (a[1] - 80):y1 - (a[1] - 80), x0 - (a[0] - 80):x1 - (a[0] - 80)] < 0.36; q = cv2.morphologyEx(q.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(q); return lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    fue = lambda x0, y0, x1, y1: cor[y0 - (a[1] - 80):y1 - (a[1] - 80), x0 - (a[0] - 80):x1 - (a[0] - 80)] > 0.62
    (x0, y0, x1, y1), fg = mata((*a, *b), seg, fue); col, al = limpio(O[y0:y1, x0:x1].astype(np.float32), fg); ys, xs = np.where(fg); y00 = int(ys.min()); nx = int(xs[ys < y00 + 4].mean())
    W, H = guarda('colgado_%d.webp' % i, col, al, 0.5); cols.append({'archivo': 'colgado_%d.webp' % i, 'x': r2(x0 * m + ox), 'y': r2(y0 * m + oy), 'w': r2((x1 - x0) * m), 'h': r2((y1 - y0) * m), 'nudo': list(nudo), 'cuello': [r2((x0 + nx) * m + ox), r2((y0 + y00) * m + oy)]}); vista.append((col, al))
esc['colgados'] = cols
for i, u in enumerate(esc['urracas']):
    a, b = o_(u['x'], u['y']), o_(u['x'] + u['w'], min(u['y'] + u['h'], u['pata'][1] + 1)); fondo = cv2.GaussianBlur(cv2.dilate(L[a[1] - 60:b[1] + 60, a[0] - 60:b[0] + 60], np.ones((51, 51), np.uint8)), (0, 0), 16); cor = L[a[1] - 60:b[1] + 60, a[0] - 60:b[0] + 60] / (fondo + 4); piso = o_(0, u['pata'][1])[1]
    seg = lambda x0, y0, x1, y1: (cor[y0 - (a[1] - 60):y1 - (a[1] - 60), x0 - (a[0] - 60):x1 - (a[0] - 60)] < 0.4) & (np.mgrid[y0:y1, x0:x1][0] < piso - 2)
    lim = o_(1263.5, 0)[0] if i == 2 else 10 ** 6   # (la rama de al lado de la tercera)
    fue = lambda x0, y0, x1, y1: (cor[y0 - (a[1] - 60):y1 - (a[1] - 60), x0 - (a[0] - 60):x1 - (a[0] - 60)] > 0.66) | (np.mgrid[y0:y1, x0:x1][0] >= piso) | (np.mgrid[y0:y1, x0:x1][1] > lim)
    (x0, y0, x1, y1), fg = mata((*a, *b), seg, fue, g=6); col, al = limpio(O[y0:y1, x0:x1].astype(np.float32), fg); guarda(u['archivo'], col, al, 0.5); u.update({'x': r2(x0 * m + ox), 'y': r2(y0 * m + oy), 'w': r2((x1 - x0) * m), 'h': r2((y1 - y0) * m)}); vista.append((col, al))
# Vesperio: el contorno a mano es la guía; lo de afuera del todo es fondo, el centro es suyo, el borde lo decide GrabCut. La vela y su palmatoria, por lo claro y lo negro.
cont = np.int32([(1775, 1212), (1785, 1204), (1795, 1212), (1802, 1230), (1813, 1245), (1820, 1277), (1832, 1285), (1834, 1300), (1821, 1300), (1820, 1313), (1822, 1380), (1820, 1393), (1803, 1402), (1767, 1403), (1733, 1393), (1735, 1367), (1743, 1320), (1740, 1290), (1753, 1240), (1763, 1227)])
fig = np.zeros(O.shape[:2], np.uint8); cv2.fillPoly(fig, [cont], 1); nuc = cv2.erode(fig, np.ones((11, 11), np.uint8)); anc = cv2.dilate(fig, np.ones((5, 5), np.uint8))
(x0, y0, x1, y1), fg = mata((1730, 1200, 1848, 1406), lambda x0, y0, x1, y1: nuc[y0:y1, x0:x1].astype(bool) | (fig[y0:y1, x0:x1].astype(bool) & (L[y0:y1, x0:x1] < 14)), lambda x0, y0, x1, y1: ~anc[y0:y1, x0:x1].astype(bool), vueltas=8, g=8)
cv = np.zeros_like(fg); cy, cx = np.mgrid[y0:y1, x0:x1]; caja = (cx >= 1830) & (cx <= 1845) & (cy >= 1258) & (cy <= 1332); cv[caja & ((O[y0:y1, x0:x1, 2] > 118) & (cy < 1292) | (L[y0:y1, x0:x1] < 26) & (cy >= 1286))] = 1; cv = cv2.morphologyEx(cv, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); fg |= cv
col, al = limpio(O[y0:y1, x0:x1].astype(np.float32), fg, 0.7); cl = cv.astype(bool) & (cy < 1292); col[cl] = O[y0:y1, x0:x1][cl]; W, H = guarda('monje.webp', col, al, 1.0); ys, xs = np.where(fg); v = np.where(cl & (O[y0:y1, x0:x1, 2] > 200) & (O[y0:y1, x0:x1, 1] > 140))
esc['monje'] = {'archivo': 'monje.webp', 'w': W, 'h': H, 'k': m, 'pie': [r2((x0 + (xs.min() + xs.max()) / 2) * m + ox), r2((y0 + ys.max()) * m + oy)], 'pieY': int(ys.max()), 'pieX': r2((xs.min() + 1822 - x0) / 2), 'vela': [r2(v[1].mean()), r2(v[0].min())]}; vista.append((col, al)); print(esc['monje'])
json.dump(esc, open(SAL + '/escena.json', 'w'), separators=(',', ':'))
hh = max(a.shape[0] for _, a in vista) * 2; tira = []
for c, a in vista: bg = np.full(c.shape, (120, 90, 60), np.float32); z = c * 1.5 * a[..., None] + bg * (1 - a[..., None]); z = cv2.resize(z, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); tira.append(np.vstack([z, np.zeros((hh - z.shape[0], z.shape[1], 3))]))
cv2.imwrite('/tmp/requiem-gl/depura/recortes.png', np.hstack(tira).clip(0, 255).astype(np.uint8)); print(np.hstack(tira).shape)
# ---------------------------------------------------------------- Aun-Saar en las nubes (dios.webp): la cara de la primera lámina del prólogo en claroscuro, con el borde que se deshace. Solo la enciende el relámpago.
im = cv2.imread('/tmp/requiem-pruebas/intro_hf/lamina_1_0.png').astype(np.float32); f = im.shape[1] / 900; x0, y0, x1, y1 = [int(v * f) for v in (462, 0, 738, 262)]; c = im[y0:y1, x0:x1]; LC = 0.3 * c[..., 2] + 0.59 * c[..., 1] + 0.11 * c[..., 0]
h, w = LC.shape; Y, X = np.mgrid[0:h, 0:w]; u = (X / w - 0.5) / 0.5; v = (Y / h - 0.42) / 0.60; LC = cv2.GaussianBlur(LC, (0, 0), 1.2); det = LC - cv2.GaussianBlur(LC, (0, 0), 70)
rel = np.clip((np.clip(LC + det * 0.9, 0, 255) - 18) / 150, 0, 1) ** 0.9; ma = np.clip(np.clip(1.12 - np.hypot(u * 0.98, v * 0.95), 0, 1) / 0.42, 0, 1); ma = ma * ma * (3 - 2 * ma) * np.clip(Y / h / 0.10, 0, 1); T = (420, int(420 * h / w))
r = cv2.resize(rel, T, interpolation=cv2.INTER_AREA); a = cv2.resize(ma, T, interpolation=cv2.INTER_AREA); Image.fromarray(np.dstack([r * 255] * 3 + [a * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(SAL + '/dios.webp', quality=84)
# ---------------------------------------------------------------- Santa Oria sin pedazos de cielo pegados (a la derecha de la nave y entre los pináculos) y con el borde suave
ct = cv2.imread(SAL + '/catedral.webp', cv2.IMREAD_UNCHANGED).astype(np.float32); bx = esc['cajas']['catedral']; kx, ky = ct.shape[1] / bx[2], ct.shape[0] / bx[3]; Lc = cv2.GaussianBlur(0.3 * ct[..., 2] + 0.59 * ct[..., 1] + 0.11 * ct[..., 0], (0, 0), 1.3)
al0 = ct[..., 3] > 127; Y, X = np.mgrid[0:ct.shape[0], 0:ct.shape[1]]; claro = (Lc > 37) & (((Y < (800 - bx[1]) * ky) & (X > (1908 - bx[0]) * kx)) | ((Y < (814 - bx[1]) * ky) & (X < (1598 - bx[0]) * kx))); fuera = (~al0).astype(np.uint8); n_, lab_, _, _ = cv2.connectedComponentsWithStats(fuera); fuera = (lab_ == lab_[0, 0]).astype(np.uint8); k3 = np.ones((3, 3), np.uint8)
for _ in range(400):
    n = (cv2.dilate(fuera, k3) > 0) & (claro | ~al0) | (fuera > 0)
    if n.sum() == fuera.sum(): break
    fuera = n.astype(np.uint8)
fg = (al0 & (fuera == 0)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(fg); fg = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8); L1 = 0.3 * ct[..., 2] + 0.59 * ct[..., 1] + 0.11 * ct[..., 0]; fg[(L1 > 56) & (((X < (1745 - bx[0]) * kx) & (Y < (775 - bx[1]) * ky)) | (Y < (545 - bx[1]) * ky))] = 0   # (el cielo claro de la luna entre los pináculos)
fg[(Y > (985 - bx[1]) * ky) & (np.abs(X / kx + bx[0] - 1815) > 150)] = 0
col, al = limpio(ct[..., :3], fg, 0.75); print('catedral: fuera', int(al0.sum() - fg.sum()), 'px'); Image.fromarray(np.dstack([col[..., ::-1], al * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(SAL + '/catedral.webp', quality=93, exact=True)
bg = np.full(ct.shape[:2] + (3,), (160, 60, 160), np.float32); o = np.clip((col / 255) ** 0.6 * 255, 0, 255) * al[..., None] + bg * (1 - al[..., None]); cv2.imwrite('/tmp/requiem-gl/depura/catedral.png', cv2.resize(o, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC).clip(0, 255).astype(np.uint8))
