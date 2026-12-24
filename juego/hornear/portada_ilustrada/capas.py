"""La portada ilustrada, paso 2: parte la maestra en capas (lejos, catedral, cerca), saca los sprites de lo que se mueve
(los tres ahorcados, las urracas, el monje), los fuegos de la catedral por partes, la paleta y escena.json.

Las máscaras salen de la silueta contra el cielo (la luz de cada punto contra la del cielo de alrededor) dentro de zonas
hechas a mano, unidas a la tierra. Detrás de cada capa de adelante, la de atrás se rellena (inpaint) en una franja de unos
puntos desde el borde: el paralaje nunca destapa más que eso.
Las capas salen en webp con pérdida (q 90, alfa sin pérdida): el juego las achica y las lleva a la paleta con trama Bayer al
armar la portada (portada_ilustrada.ts), así que el grano del webp no llega a verse.
"""
import os, json
import numpy as np, cv2
from PIL import Image

E = os.environ.get('ENTRADA', '/tmp/requiem-ilustrada')
RAIZ = os.path.dirname(os.path.abspath(__file__))
SAL = os.environ.get('SALIDA', os.path.join(RAIZ, '../../public/assets/portada/ilustrada'))
DEP = os.environ.get('DEPURA', '/tmp/requiem-ilustrada/depura')
os.makedirs(SAL, exist_ok=True); os.makedirs(DEP, exist_ok=True)
info = json.load(open(os.path.join(E, 'maestro.json')))
M = cv2.imread(os.path.join(E, 'maestro.png')).astype(np.float32)  # BGR
H, W = M.shape[:2]
L = 0.3 * M[..., 2] + 0.59 * M[..., 1] + 0.11 * M[..., 0]
cielo = cv2.GaussianBlur(cv2.dilate(L, np.ones((31, 31), np.uint8)), (0, 0), 15)
razon = L / (cielo + 8)
naranja = (M[..., 2] > 70) & (M[..., 2] > M[..., 1] * 1.35) & (M[..., 2] > M[..., 0] * 1.8)


def linea(pts):
    """Una línea quebrada y(x) a lo ancho de la maestra."""
    xs, ys = zip(*pts); return np.interp(np.arange(W), xs, ys)


def poli(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(pts)], 1); return m.astype(bool)


Y = np.arange(H)[:, None]
# la tierra de adelante: todo lo que queda por debajo de esta línea es "cerca"
G = linea([(0, 780), (300, 800), (600, 850), (850, 885), (1100, 905), (1350, 905), (1500, 935), (1600, 955), (1760, 975),
           (1900, 975), (2000, 950), (2100, 925), (2350, 900), (2732, 880)])
suelo = Y >= G[None, :]


def unido(sil, semilla, zona):
    """Lo de `sil` dentro de `zona` que se toca (8 vecinos) con `semilla`."""
    s = (sil & zona).astype(np.uint8)
    n, lab = cv2.connectedComponents(s | semilla.astype(np.uint8), connectivity=8)
    ok = np.unique(lab[semilla & (lab > 0)])
    return np.isin(lab, ok) & zona


# los árboles de la izquierda (con el de la horca) y los secos de la derecha, contra el cielo
sil = razon < 0.52
zonaArb = ((poli([(0, 150), (520, 165), (700, 290), (900, 320), (1000, 420), (1420, 420), (1420, 960), (0, 960)]) & ~poli([(1215, 690), (1560, 690), (1560, 960), (1215, 960)])) | poli([(2090, 560), (2732, 560), (2732, 960), (2090, 960)])) & ~suelo
# (los ahorcados no van en el árbol: son sprites; su caja se saca de la zona)
ahorcados = [  # x0, y0, x1, y1 (el cuerpo y su soga), el punto del nudo en la rama
    {'caja': [1128, 600, 1176, 806], 'nudo': [1158, 606]},
    {'caja': [1186, 566, 1228, 795], 'nudo': [1210, 570]},
    {'caja': [1234, 588, 1276, 806], 'nudo': [1258, 592]},
]
cerca = suelo | unido(sil, suelo & np.roll(suelo, -1, 0) | (Y == (G[None, :].astype(int) - 1)) & np.ones((H, W), bool), zonaArb)
# la catedral con su loma y su escalinata: lo oscuro o encendido dentro de su zona, unido a la loma
zonaCat = poli([(1560, 770), (1600, 700), (1662, 690), (1676, 528), (1704, 528), (1740, 420), (1905, 420), (1915, 560), (1945, 600), (1990, 628), (2040, 648), (2062, 690), (2080, 720), (2110, 960), (1540, 960)]) & ~cerca
loma = poli([(1560, 880), (1600, 800), (1700, 790), (1990, 790), (2080, 820), (2110, 930), (2000, 950), (1600, 950)])
silC = (razon < 0.66) | naranja
catedral = unido(silC, loma, zonaCat) | (loma & ~cerca)
catedral = cv2.morphologyEx(catedral.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool) & ~cerca


# ---------------------------------------------------------------- los ahorcados (sprites que se mecen) y su soga
B, Gc, R = M[..., 0], M[..., 1], M[..., 2]
cuerpos = []
quita = np.zeros((H, W), bool)  # lo que sale de las capas (se rellena detrás)
for a in ahorcados:
    x0, y0, x1, y1 = a['caja']; nx, ny = a['nudo']
    z = np.zeros((H, W), bool); z[y0:y1, x0:x1] = True
    cuerpo = z & (razon < 0.62) & (Y >= ny + 40)
    cuerpo = cv2.morphologyEx(cuerpo.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)).astype(bool)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cuerpo.astype(np.uint8))
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); cuerpo = lab == k
    cuerpo = cv2.morphologyEx(cuerpo.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
    ys, xs = np.where(cuerpo); cy0 = int(ys.min())
    # la soga: una columna oscura del nudo al cuello (se dibuja en el juego, de un punto)
    soga = np.zeros((H, W), bool); soga[ny:cy0 + 4, nx - 2:nx + 3] = True; soga &= razon < 0.8
    quita |= cv2.dilate((cuerpo | soga).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    bx0, by0, bx1, by1 = int(xs.min()), cy0, int(xs.max()) + 1, int(ys.max()) + 1
    rgba = np.dstack([M[by0:by1, bx0:bx1, ::-1], cuerpo[by0:by1, bx0:bx1] * 255.0]).astype(np.uint8)
    nom = 'colgado_%d.webp' % len(cuerpos)
    Image.fromarray(rgba, 'RGBA').save(os.path.join(SAL, nom), lossless=True)
    cuerpos.append({'archivo': nom, 'x': bx0, 'y': by0, 'w': bx1 - bx0, 'h': by1 - by0, 'nudo': [nx, ny], 'cuello': [int(xs[ys == cy0].mean()), cy0]})
cerca &= ~quita; catedral &= ~quita

# ---------------------------------------------------------------- las urracas de la rama (sprite y el remiendo de cuando no están)
urracas = []
for (x0, y0, x1, y1, piso) in [(1149, 520, 1178, 541, 540), (1199, 561, 1228, 588, 586), (1238, 569, 1265, 594, 592)]:
    z = np.zeros((H, W), bool); z[y0:piso, x0:x1] = True
    ave = z & (L < 40) & (razon < 0.5)
    n, lab, st, _ = cv2.connectedComponentsWithStats(ave.astype(np.uint8))
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); ave = lab == k
    ave = cv2.morphologyEx(ave.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool)
    ys, xs = np.where(ave); bx0, by0, bx1, by1 = int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 2
    rgba = np.dstack([M[by0:by1, bx0:bx1, ::-1], ave[by0:by1, bx0:bx1] * 255.0]).astype(np.uint8)
    nom = 'urraca_%d.webp' % len(urracas); Image.fromarray(rgba, 'RGBA').save(os.path.join(SAL, nom), lossless=True)
    # el remiendo: la rama y el cielo sin el ave (inpaint de todo lo que se ve ahí)
    mk = cv2.dilate(ave.astype(np.uint8), np.ones((3, 3), np.uint8))
    sub = cv2.inpaint(M[by0 - 8:by1 + 8, bx0 - 8:bx1 + 8].astype(np.uint8), mk[by0 - 8:by1 + 8, bx0 - 8:bx1 + 8], 4, cv2.INPAINT_TELEA)
    al = cv2.dilate(mk, np.ones((3, 3), np.uint8))[by0 - 8:by1 + 8, bx0 - 8:bx1 + 8] * 255
    Image.fromarray(np.dstack([sub[..., ::-1], al]).astype(np.uint8), 'RGBA').save(os.path.join(SAL, 'remiendo_%d.webp' % len(urracas)), lossless=True)
    urracas.append({'archivo': nom, 'x': bx0, 'y': by0, 'w': bx1 - bx0, 'h': by1 - by0, 'remiendo': 'remiendo_%d.webp' % len(urracas), 'rx': bx0 - 8, 'ry': by0 - 8, 'pata': [int((xs.min() + xs.max()) / 2), int(ys.max())]})

# ---------------------------------------------------------------- el monje (de la original a tamaño entero: se agranda al acercarse)
O = cv2.imread('/tmp/requiem-pruebas/portada_ia/grok_a_0.png').astype(np.float32)
LI = cv2.imread(os.path.join(E, 'original_limpia.png')).astype(np.float32)
mx0, my0, mx1, my1 = 1730, 1165, 1860, 1412  # en px de la original
LO = 0.3 * O[..., 2] + 0.59 * O[..., 1] + 0.11 * O[..., 0]
dif = np.abs(O - LI).sum(2)
z = np.zeros(O.shape[:2], bool); z[my0:my1, mx0:mx1] = True
# el contorno del monje, a mano (en px de la original): la capucha, el hábito, el brazo y la vela con su palmatoria
fig = np.zeros(O.shape[:2], np.uint8)
cv2.fillPoly(fig, [np.int32([(1775, 1212), (1785, 1204), (1795, 1212), (1802, 1230), (1813, 1245), (1820, 1277), (1832, 1285),
                             (1834, 1300), (1821, 1300), (1820, 1313), (1822, 1380), (1820, 1393), (1803, 1402), (1767, 1403),
                             (1733, 1393), (1735, 1367), (1743, 1320), (1740, 1290), (1753, 1240), (1763, 1227)])], 1)
cv2.rectangle(fig, (1833, 1262), (1842, 1330), 1, -1)
# (en la caja de la vela, solo la vela y la palmatoria: lo claro o lo muy oscuro)
caja = np.zeros_like(fig, bool); caja[1262:1331, 1833:1843] = True
fig = fig.astype(bool) & ~(caja & ~((O[..., 2] > 150) | (LO < 40)))
ys, xs = np.where(fig); fx0, fy0, fx1, fy1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
Image.fromarray(np.dstack([O[fy0:fy1, fx0:fx1, ::-1], fig[fy0:fy1, fx0:fx1] * 255.0]).astype(np.uint8), 'RGBA').save(os.path.join(SAL, 'monje.webp'), lossless=True)
vela = np.where(fig[fy0:fy1, fx0:fx1] & (O[fy0:fy1, fx0:fx1, 2] > 200) & (O[fy0:fy1, fx0:fx1, 1] > 140))
mm = info['m']; ox, oy = info['orig'][:2]
monje = {'archivo': 'monje.webp', 'w': fx1 - fx0, 'h': fy1 - fy0, 'k': mm,
         'pie': [(fx0 + fx1) / 2 * mm + ox, fy1 * mm + oy],
         'vela': [float(vela[1].mean()), float(vela[0].min())] if len(vela[0]) else [(fx1 - fx0) * 0.85, (fy1 - fy0) * 0.3]}
print('monje', monje)

# ---------------------------------------------------------------- las capas y su relleno de atrás
def banda(m, r):
    """Lo de m a menos de r px de su borde (por dentro)."""
    return m & ~cv2.erode(m.astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)).astype(bool)

def rellena(img, mask, r=5):
    return cv2.inpaint(np.clip(img, 0, 255).astype(np.uint8), mask.astype(np.uint8), r, cv2.INPAINT_TELEA).astype(np.float32)

frente = cerca | catedral
lejos = rellena(M, banda(frente, 14) | cv2.dilate(quita.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool))
# la catedral sigue un poco por debajo de la tierra de adelante (cuando la tierra se corre, se ve su loma y no un hueco)
catA = catedral | (cv2.dilate(catedral.astype(np.uint8), np.ones((29, 29), np.uint8)).astype(bool) & cerca)
catImg = rellena(M, banda(cerca, 14) & catA)

def guarda(nombre, img, alfa, q=90):
    ys, xs = np.where(alfa)
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    rgba = np.dstack([img[y0:y1, x0:x1, ::-1], alfa[y0:y1, x0:x1] * 255.0])
    Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(SAL, nombre), quality=q, alpha_quality=100, method=6)
    return [x0, y0, x1 - x0, y1 - y0]

capas = [
    {'id': 'lejos', 'archivo': 'lejos.webp', 'par': 0.15, 'caja': guarda('lejos.webp', lejos, np.ones((H, W), bool))},
    {'id': 'catedral', 'archivo': 'catedral.webp', 'par': 0.4, 'caja': guarda('catedral.webp', catImg, catA)},
    {'id': 'cerca', 'archivo': 'cerca.webp', 'par': 1.0, 'caja': guarda('cerca.webp', M, cerca)},
]

# ---------------------------------------------------------------- los fuegos de la catedral, por partes (cada uno late a su modo)
fuego = naranja & (L > 55) & (catA | cerca) & (Y > 540) & (Y < 1200)
viva = M.copy()
# la versión viva: más clara y amarilla (lo que se suma al latir)
viva[..., 2] = np.minimum(255, M[..., 2] * 1.25 + 18); viva[..., 1] = np.minimum(255, M[..., 1] * 1.4 + 10); viva[..., 0] = M[..., 0] * 1.1
fuegos = []
partes = {'rosa': [(1765, 530), (1860, 530), (1860, 620), (1765, 620)],
          'puerta': [(1770, 680), (1862, 680), (1862, 800), (1770, 800)],
          'izq': [(1580, 590), (1770, 590), (1770, 820), (1580, 820)],
          'der': [(1862, 640), (2090, 640), (2090, 830), (1862, 830)],
          'altas': [(1700, 600), (1915, 600), (1915, 680), (1700, 680)],
          'techo': [(1912, 560), (2000, 560), (2000, 660), (1912, 660)],
          'suelo': [(1600, 800), (2000, 800), (2000, 1200), (1600, 1200)]}
usado = np.zeros((H, W), bool)
for nom, pts in partes.items():
    z = poli(pts) & fuego & ~usado; usado |= z
    if z.sum() < 20: continue
    zz = cv2.dilate(z.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    fuegos.append({'id': nom, 'archivo': 'fuego_%s.webp' % nom, 'caja': guarda('fuego_%s.webp' % nom, viva, zz, 92),
                   'capa': 'cerca' if nom == 'suelo' else 'catedral'})

perfil = []
for yy in range(420, 800, 10):
    xs = np.where(catedral[yy:yy + 10, 1560:2100].any(0))[0]
    if len(xs): perfil.append([yy, int(xs.min()) + 1560])
json.dump({'w': W, 'h': H, 'orig': info['orig'],
           # (lo que el juego anima o esquiva, en px de la maestra: la caja de la catedral de la aguja a la puerta, la luna,
           #  la puerta, el fuego del techo y la altura de las tres nieblas)
           'catedral': [1600, 425, 2066, 792], 'luna': [1652, 560, 40], 'puerta': [1815, 760], 'techo': [1950, 604, 34],
           'nieblas': [[1300, 862, 64], [1500, 930, 70], [1200, 1160, 90]],
           # (el borde izquierdo de la catedral cada 10 px de alto, de la aguja a la puerta: el título lo esquiva a su altura)
           'perfil': perfil, 'capas': capas, 'fuegos': fuegos, 'colgados': cuerpos, 'urracas': urracas, 'monje': monje},
          open(os.path.join(SAL, '_capas.json'), 'w'), indent=1)

def ver(nombre, masks):
    v = (M * 0.45).astype(np.uint8)
    cols = [(0, 0, 255), (0, 255, 0), (255, 128, 0), (255, 0, 255)]
    for mk, c in zip(masks, cols): v[mk] = (v[mk] * 0.4 + np.array(c) * 0.6).astype(np.uint8)
    cv2.imwrite(os.path.join(DEP, nombre), v)

ver('capas.png', [cerca, catedral, quita, fuego])
cv2.imwrite(os.path.join(DEP, 'lejos.png'), lejos.astype(np.uint8))
print('listo', [c['caja'] for c in capas])
