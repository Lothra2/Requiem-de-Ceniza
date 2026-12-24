"""La portada viva (23 dic 2026), paso 2 y 3: de la maestra (maestro.py con H0=720 SALIDA=/tmp/requiem-gl) saca las capas que pinta la tarjeta (ui/portada_viva.ts):
  lejos.webp      el cielo, la luna, los montes y el pueblo, con lo de adelante rellenado detrás de cada borde
  catedral.webp   Santa Oria con su loma, APAGADA (lo que ardía, llevado a piedra fría), con alfa
  cerca.webp      la tierra, el camino mojado y los árboles, también sin la lumbre, con alfa
  fuego.webp      lo que arde y lo que esa lumbre toca (catedral arriba, camino abajo), solo la luz: la tarjeta la enciende desde el techo, la hace arder y la refleja
  guia.png        por zonas, a un cuarto: R cuánto corre la nube, G el humo del techo, B el camino mojado, A lo que mece el viento (ramas y matas)
  dios.webp       el relieve de Aun-Saar para las nubes (de la lámina de la intro): solo se ve con el relámpago
  lut.png         la paleta (160 colores, k-medias en Lab de la escena apagada, encendida y con relámpago) en una tabla de 64 x 64 x 64
  colgado_N, urraca_N, remiendo_N, monje: los sprites de siempre a esta escala
  escena.json     las medidas, en puntos de la maestra de 600 (la de portada_ilustrada: mismas coordenadas)
Uso: H0=720 SALIDA=/tmp/requiem-gl python3 maestro.py && python3 vivo.py
"""
import os, json
import numpy as np, cv2
from PIL import Image
E = os.environ.get('ENTRADA', '/tmp/requiem-gl'); RAIZ = os.path.dirname(os.path.abspath(__file__))
SAL = os.environ.get('SALIDA', os.path.join(RAIZ, '../../public_prueba/mov/extra/portada/viva')); DEP = '/tmp/requiem-gl/depura'
os.makedirs(SAL, exist_ok=True); os.makedirs(DEP, exist_ok=True)
info = json.load(open(E + '/maestro.json')); M = cv2.imread(E + '/maestro.png').astype(np.float32); H, W = M.shape[:2]
S = W / 2732.0; k_ = lambda n: max(1, int(round(n * S))) | 1; ker = lambda n: np.ones((k_(n), k_(n)), np.uint8)
B, Gc, R = M[..., 0], M[..., 1], M[..., 2]; L = 0.3 * R + 0.59 * Gc + 0.11 * B
cielo = cv2.GaussianBlur(cv2.dilate(L, ker(31)), (0, 0), 15 * S); razon = L / (cielo + 8)
naranja = (R > 70) & (R > Gc * 1.35) & (R > B * 1.8)
def poli(pts): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts) * S)], 1); return m.astype(bool)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
gx, gy = zip(*[(0, 780), (300, 800), (600, 850), (850, 885), (1100, 905), (1350, 905), (1500, 935), (1600, 955), (1760, 975), (1900, 975), (2000, 950), (2100, 925), (2350, 900), (2732, 880)])
G = np.interp(np.arange(W), np.array(gx) * S, np.array(gy) * S); suelo = Y >= G[None, :]
def unido(sil, semilla, zona):
    n, lab = cv2.connectedComponents(((sil & zona) | semilla).astype(np.uint8), connectivity=8); return np.isin(lab, np.unique(lab[semilla & (lab > 0)])) & zona
sil = L < np.minimum(cielo * 0.62 - 1.6, 0.52 * (cielo + 8))   # (contra el cielo de al lado; en lo muy oscuro el cielo mismo quedaba de silueta)
zonaArb = (poli([(0, 150), (520, 165), (700, 290), (900, 320), (1000, 420), (1420, 420), (1420, 960), (0, 960)]) & ~poli([(1215, 690), (1560, 690), (1560, 960), (1215, 960)])) | poli([(2090, 560), (2732, 560), (2732, 960), (2090, 960)])
borde = suelo & ~np.roll(suelo, 1, 0); cerca = suelo | unido(sil, borde | (suelo & np.roll(~suelo, 2, 0)), zonaArb)
zonaCat = poli([(1560, 770), (1600, 700), (1629, 698), (1631, 628), (1660, 628), (1663, 690), (1676, 528), (1704, 528), (1740, 420), (1905, 420), (1915, 560), (1945, 600), (1990, 628), (2040, 648), (2062, 690), (2080, 720), (2110, 960), (1540, 960)]) & ~cerca
loma = poli([(1560, 880), (1600, 800), (1700, 790), (1990, 790), (2080, 820), (2110, 930), (2000, 950), (1600, 950)])
catedral = unido((razon < 0.66) | naranja, loma, zonaCat) | (loma & ~cerca)
catedral = cv2.morphologyEx(catedral.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool) & ~cerca
# ---------------------------------------------------------------- los ahorcados, las urracas y el monje
quita = np.zeros((H, W), bool); cuerpos = []; esc6 = lambda v: round(v / S, 2)
def sprite(nom, img, m, x0, y0, x1, y1): Image.fromarray(np.dstack([img[y0:y1, x0:x1, ::-1], m[y0:y1, x0:x1] * 255.0]).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{SAL}/{nom}', lossless=True)
for (x0, y0, x1, y1), (nx, ny) in [((1128, 600, 1176, 806), (1158, 606)), ((1186, 566, 1228, 795), (1210, 570)), ((1234, 588, 1276, 806), (1258, 592))]:
    z = (X >= x0 * S) & (X < x1 * S) & (Y >= y0 * S) & (Y < y1 * S); c = z & (razon < 0.62) & (Y >= (ny + 40) * S); c = cv2.morphologyEx(c.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(c); c = lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); c = cv2.morphologyEx(c.astype(np.uint8), cv2.MORPH_CLOSE, ker(5)).astype(bool)
    ys, xs = np.where(c); cy0 = int(ys.min()); soga = (np.abs(X - nx * S) < 3 * S) & (Y >= ny * S) & (Y < cy0 + 4) & (razon < 0.8); quita |= cv2.dilate((c | soga).astype(np.uint8), ker(5)).astype(bool)
    b = (int(xs.min()), cy0, int(xs.max()) + 1, int(ys.max()) + 1); nom = 'colgado_%d.webp' % len(cuerpos); sprite(nom, M, c, *b)
    cuerpos.append({'archivo': nom, 'x': esc6(b[0]), 'y': esc6(b[1]), 'w': esc6(b[2] - b[0]), 'h': esc6(b[3] - b[1]), 'nudo': [nx, ny], 'cuello': [esc6(xs[ys == cy0].mean()), esc6(cy0)]})
urracas = []
for (x0, y0, x1, y1, piso) in [(1149, 520, 1178, 541, 540), (1199, 561, 1228, 588, 586), (1238, 569, 1265, 594, 592)]:
    z = (X >= x0 * S) & (X < x1 * S) & (Y >= y0 * S) & (Y < piso * S); a = (z & (L < 40) & (razon < 0.5)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(a); a = lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); a = cv2.morphologyEx(a.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool)
    ys, xs = np.where(a); b = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 2); nom = 'urraca_%d.webp' % len(urracas); sprite(nom, M, a, *b)
    mk = cv2.dilate(a.astype(np.uint8), np.ones((3, 3), np.uint8)); g = 10; q = (slice(b[1] - g, b[3] + g), slice(b[0] - g, b[2] + g)); sub = cv2.inpaint(M[q].astype(np.uint8), mk[q], 4, cv2.INPAINT_TELEA); al = cv2.dilate(mk, np.ones((3, 3), np.uint8))[q] * 255
    Image.fromarray(np.dstack([sub[..., ::-1], al]).astype(np.uint8), 'RGBA').save(f'{SAL}/remiendo_{len(urracas)}.webp', lossless=True)
    urracas.append({'archivo': nom, 'x': esc6(b[0]), 'y': esc6(b[1]), 'w': esc6(b[2] - b[0]), 'h': esc6(b[3] - b[1]), 'remiendo': 'remiendo_%d.webp' % len(urracas), 'rx': esc6(b[0] - g), 'ry': esc6(b[1] - g), 'rw': esc6(b[2] - b[0] + 2 * g), 'rh': esc6(b[3] - b[1] + 2 * g), 'pata': [esc6((xs.min() + xs.max()) / 2), esc6(ys.max())]})
# (las urracas salen del árbol: se dibujan aparte, así pueden irse volando)
for u in urracas:
    q = (slice(int(u['ry'] * S), int((u['ry'] + u['rh']) * S)), slice(int(u['rx'] * S), int((u['rx'] + u['rw']) * S)))
rama = sil & zonaArb & (Y < 612 * S) & (cv2.erode(sil.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0); rama = cv2.dilate(rama.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & sil
cerca &= ~(quita & ~rama); catedral &= ~quita; quita &= ~rama
# ---------------------------------------------------------------- lo que arde, aparte
def suave(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
calor = np.maximum(suave(R - B, 7, 36) * suave(R, 20, 58) * suave(R / (Gc + 5), 1.0, 1.26), suave(R, 150, 210) * suave(R - B, 14, 50))                                # cuánto de cada punto es lumbre
zonaFuego = cv2.GaussianBlur((poli([(1500, 380), (2130, 380), (2180, 960), (2080, 1200), (1500, 1220), (1480, 960)])).astype(np.float32), (0, 0), 14 * S); calor *= zonaFuego
frio = np.dstack([L * 0.44 * 1.22 + 5, L * 0.44 * 1.02 + 3, L * 0.44 * 0.90 + 2]); base = M * (1 - calor[..., None]) + np.minimum(frio, M + 6) * calor[..., None]; luz = np.clip(M - base, 0, 255)
# las brasas pintadas sueltas en el aire salen de la base (en el juego vuelan de verdad)
frente = cerca | catedral; banda = lambda m, r: m & ~cv2.erode(m.astype(np.uint8), ker(2 * r)).astype(bool)
def rellena(img, mask, r=6): return cv2.inpaint(np.clip(img, 0, 255).astype(np.uint8), mask.astype(np.uint8), r, cv2.INPAINT_TELEA).astype(np.float32)
chispas = (~frente) & (calor > 0.2) & (cv2.erode((calor > 0.25).astype(np.uint8), ker(7)) == 0); lejosM = base.copy(); hueco = banda(frente, 16) | cv2.dilate(quita.astype(np.uint8), ker(7)).astype(bool) | cv2.dilate(chispas.astype(np.uint8), ker(3)).astype(bool)
lejos = rellena(lejosM, hueco)
catA = catedral | (cv2.dilate(catedral.astype(np.uint8), ker(33)).astype(bool) & cerca); catImg = rellena(base, banda(cerca, 16) & catA)
def alfa(m): return np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.75) * 1.0, 0, 1)
# (la tierra de cerca no se corta a regla contra lo de atrás: nace de a poco en 34 puntos, salvo lo que es silueta de verdad: lápidas, matas, la cruz; y las matas de la derecha se deshacen hacia la catedral)
silF = (L < np.minimum(cielo * 0.60 - 1.6, 0.50 * (cielo + 8))) & (Y > (G[None, :] - 3 * S)) & (Y < (G[None, :] + 36 * S)); silF = cv2.morphologyEx(silF.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)).astype(bool)
arbF = alfa(cerca & ~suelo) * np.where((X > 2085 * S) & (X < 2150 * S), suave(X, 2089 * S, 2146 * S), 1)
zonF = suave(X, 1192 * S, 1236 * S) * (1 - suave(X, 2100 * S, 2160 * S)); tierra = alfa(suelo) * (1 - zonF * (1 - suave(Y - G[None, :], 1 * S, 36 * S)))   # (solo donde no hay árbol ni ladera encima)
alfaC = np.clip(np.maximum(np.maximum(tierra, np.where(suelo, 0, 1) * arbF + suelo * arbF), alfa(silF) * suave(Y - G[None, :], -4 * S, 8 * S)), 0, 1)
def guarda(nom, img, al=None, q=88, caja=None):
    if al is not None:
        ys, xs = np.where(al > 0.01); x0, y0, x1, y1 = caja or (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); Image.fromarray(np.dstack([img[y0:y1, x0:x1, ::-1], al[y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{SAL}/{nom}', quality=q, alpha_quality=92, method=6)
    else:
        x0, y0, x1, y1 = caja or (0, 0, W, H); Image.fromarray(img[y0:y1, x0:x1, ::-1].clip(0, 255).astype(np.uint8), 'RGB').save(f'{SAL}/{nom}', quality=q, method=6)
    print(nom, (x1 - x0, y1 - y0), os.path.getsize(f'{SAL}/{nom}') // 1024, 'KB'); return [esc6(x0), esc6(y0), esc6(x1 - x0), esc6(y1 - y0)]
cajas = {'lejos': guarda('lejos.webp', lejos), 'catedral': guarda('catedral.webp', catImg, alfa(catA)), 'cerca': guarda('cerca.webp', base, alfaC)}
# la lumbre de la catedral y la del camino en una sola imagen (misma caja, una al lado de la otra): cada una con su capa
cx0, cy0, cx1, cy1 = [int(v * S) for v in (1480, 380, 2200, 1230)]; capaF = np.concatenate([(luz * (alfa(catA) * (1 - alfaC))[..., None])[cy0:cy1, cx0:cx1], (luz * alfaC[..., None])[cy0:cy1, cx0:cx1], (luz * (1 - np.maximum(alfa(catA), alfaC))[..., None])[cy0:cy1, cx0:cx1]], 1)
Image.fromarray(capaF[..., ::-1].clip(0, 255).astype(np.uint8)).save(f'{SAL}/fuego.webp', quality=88, method=6); print('fuego', capaF.shape, os.path.getsize(f'{SAL}/fuego.webp') // 1024, 'KB'); cajas['fuego'] = [1480, 380, 720, 850]
# ---------------------------------------------------------------- la guía (a un cuarto)
montes = np.interp(np.arange(W), np.array([0, 900, 1250, 1420, 1560, 2060, 2200, 2400, 2732]) * S, np.array([700, 720, 722, 738, 760, 760, 660, 610, 560]) * S)
nube = suave(montes[None, :] - Y, 10 * S, 120 * S) * (1 - np.exp(-(((X - 1652 * S) ** 2 + (Y - 560 * S) ** 2) / (62 * S) ** 2) ** 2)); humo = poli([(1925, 640), (1975, 640), (2070, 520), (2180, 380), (2330, 200), (2330, 0), (1960, 0), (1965, 300), (1930, 520)]).astype(np.float32); humo = cv2.GaussianBlur(humo, (0, 0), 26 * S)
camino = poli([(1770, 800), (1815, 800), (1800, 900), (1790, 985), (1850, 1080), (2000, 1366), (1180, 1366), (1480, 1120), (1640, 1010), (1700, 930), (1745, 860)]).astype(np.float32); camino = cv2.GaussianBlur(camino, (0, 0), 12 * S)
ramas = (cerca & ~suelo).astype(np.float32); ramas = np.maximum(ramas * np.clip((G[None, :] - Y) / (260 * S), 0, 1), poli([(2040, 860), (2400, 860), (2400, 1130), (2040, 1130)]) * 0.35 * (L < 60)); ramas = cv2.GaussianBlur(ramas.astype(np.float32), (0, 0), 5 * S)
g4 = np.dstack([nube * (1 - humo), humo, camino, ramas]); g4 = cv2.resize(g4.astype(np.float32), (W // 4, H // 4), interpolation=cv2.INTER_AREA); Image.fromarray((g4 * 255).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{SAL}/guia.png', optimize=True); print('guia', g4.shape, os.path.getsize(f'{SAL}/guia.png') // 1024, 'KB')
# el monje, de la original a tamaño entero
O = cv2.imread('/tmp/requiem-pruebas/portada_ia/grok_a_0.png').astype(np.float32); LO = 0.3 * O[..., 2] + 0.59 * O[..., 1] + 0.11 * O[..., 0]; fig = np.zeros(O.shape[:2], np.uint8)
cv2.fillPoly(fig, [np.int32([(1775, 1212), (1785, 1204), (1795, 1212), (1802, 1230), (1813, 1245), (1820, 1277), (1832, 1285), (1834, 1300), (1821, 1300), (1820, 1313), (1822, 1380), (1820, 1393), (1803, 1402), (1767, 1403), (1733, 1393), (1735, 1367), (1743, 1320), (1740, 1290), (1753, 1240), (1763, 1227)])], 1); cv2.rectangle(fig, (1833, 1262), (1842, 1330), 1, -1)
cv = np.zeros_like(fig, bool); cv[1262:1331, 1833:1843] = True; fig = fig.astype(bool) & ~(cv & ~((O[..., 2] > 150) | (LO < 40))); ys, xs = np.where(fig); fx0, fy0, fx1, fy1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1; sprite('monje.webp', O, fig, fx0, fy0, fx1, fy1)
v = np.where(fig[fy0:fy1, fx0:fx1] & (O[fy0:fy1, fx0:fx1, 2] > 200) & (O[fy0:fy1, fx0:fx1, 1] > 140)); mm = info['m'] / S; ox, oy = info['orig'][0] / S, info['orig'][1] / S
monje = {'archivo': 'monje.webp', 'w': fx1 - fx0, 'h': fy1 - fy0, 'k': mm, 'pie': [(fx0 + fx1) / 2 * mm + ox, fy1 * mm + oy], 'vela': [float(v[1].mean()), float(v[0].min())]}
# el borde izquierdo de la catedral (lo que el título esquiva)
perfil = []
for yy in range(420, 800, 10):
    xs = np.where(catedral[int(yy * S):int((yy + 10) * S), int(1560 * S):int(2100 * S)].any(0))[0]
    if len(xs): perfil.append([yy, int(xs.min() / S) + 1560])
# ---------------------------------------------------------------- la paleta y su tabla: de la escena apagada, encendida y con relámpago
chico = lambda im: cv2.resize(np.clip(im, 0, 255), None, fx=.34, fy=.34, interpolation=cv2.INTER_AREA).reshape(-1, 3)
a3 = alfa(catA)[..., None]; c3 = alfaC[..., None]; junta = (lejos * (1 - a3) + catImg * a3) * (1 - c3) + base * c3; rel = junta * np.array([1.9, 1.65, 1.5]) + np.array([14, 10, 7]); ember = junta * np.array([1.0, 1.25, 2.1]) + np.array([3, 9, 30]); viva = junta + luz * 1.25
rng = np.random.default_rng(5); lab = lambda bgr: cv2.cvtColor((bgr.reshape(-1, 1, 3) / 255).astype(np.float32), cv2.COLOR_BGR2LAB).reshape(-1, 3)
def kmed(x, k, vueltas=26):
    c = x[rng.choice(len(x), k, replace=False)].copy()
    for _ in range(vueltas):
        a = np.concatenate([((x[i:i + 8000, None] - c[None]) ** 2).sum(2).argmin(1) for i in range(0, len(x), 8000)])
        for j in range(k):
            s = x[a == j]
            if len(s): c[j] = s.mean(0)
    return c
tom = lambda x, n: x[rng.choice(len(x), min(n, len(x)), replace=False)]
gen = kmed(lab(np.concatenate([tom(chico(junta), 30000), tom(chico(viva), 12000)])), 74); lz = luz[luz.sum(2) > 60]; fu = kmed(lab(np.concatenate([tom(viva[luz.sum(2) > 60], 16000), tom(np.minimum(255, viva[luz.sum(2) > 200] * 1.35 + 20), 6000)])), 40); re = kmed(lab(tom(chico(rel), 14000)), 26); em = kmed(lab(tom(chico(ember), 9000)), 14); lu = M[(X - 1652 * S) ** 2 + (Y - 560 * S) ** 2 < (40 * S) ** 2]; ln = kmed(lab(tom(lu, 5000)), 8)
P = np.concatenate([gen, fu, re, em, ln, lab(np.float32([[8, 6, 6], [190, 236, 255], [110, 200, 255], [235, 246, 255]]))]); keep = []
for p in P:
    if all(((p - q) ** 2).sum() > 1.5 ** 2 for q in keep): keep.append(p)
P = np.float32(keep); rgb = np.clip(cv2.cvtColor(P.reshape(-1, 1, 3), cv2.COLOR_LAB2RGB).reshape(-1, 3) * 255 + .5, 0, 255).astype(np.uint8); N = 64; c = 255 * (np.arange(N) / (N - 1)) ** 2; rr, gg, bb = np.meshgrid(c, c, c, indexing='ij'); todos = lab(np.stack([bb, gg, rr], -1).reshape(-1, 3).astype(np.float32)); idx = np.concatenate([((todos[i:i + 8192, None] - P[None]) ** 2).sum(2).argmin(1) for i in range(0, len(todos), 8192)])
t = rgb[idx].reshape(N, N, N, 3); img = np.zeros((512, 512, 3), np.uint8)
for b_ in range(N): img[(b_ // 8) * 64:(b_ // 8) * 64 + 64, (b_ % 8) * 64:(b_ % 8) * 64 + 64] = t[:, :, b_].transpose(1, 0, 2)  # (x = r, y = g dentro del cuadro b)
Image.fromarray(img).save(f'{SAL}/lut.png', optimize=True); print('paleta', len(rgb), os.path.getsize(f'{SAL}/lut.png') // 1024, 'KB')
json.dump({'w': 2732, 'h': round(H / S, 2), 'catedral': [1600, 425, 2066, 792], 'luna': [1652, 560, 40], 'puerta': [1815, 760], 'techo': [1950, 604, 34], 'perfil': perfil, 'cajas': cajas, 'colgados': cuerpos, 'urracas': urracas, 'monje': monje, 'paleta': ['#%02x%02x%02x' % tuple(int(v) for v in x) for x in rgb[np.argsort(P[:, 0])]]}, open(f'{SAL}/escena.json', 'w'), separators=(',', ':'))
cv2.imwrite(DEP + '/apagada.jpg', cv2.resize(junta.clip(0, 255).astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)); cv2.imwrite(DEP + '/luz.jpg', cv2.resize(luz.clip(0, 255).astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)); cv2.imwrite(DEP + '/lejos.jpg', cv2.resize(lejos.clip(0, 255).astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)); ms = (junta * 0.4).copy(); ms[catA] += (0, 60, 0); ms[cerca] += (0, 0, 70); cv2.imwrite(DEP + '/mascaras.jpg', cv2.resize(ms.clip(0, 255).astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
