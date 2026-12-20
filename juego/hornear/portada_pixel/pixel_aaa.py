# La portada AAA (dic 2026): la escena de pixel2 rehecha para que la cámara la encuadre en cualquier pantalla (escena más
# alta, la catedral más chica y entera, la luna, el árbol y el caminante aparte para anclarlos a la vista), con el canto de
# luna en la catedral, el camino de piedra a la puerta y el caminante pintado por el motor (el monje de la vela).
# Uso: SALIDA=/tmp/requiem-pixel-aaa/ LX=-0.7 LY=0.55 LZ=-0.55 W=440 H=480 X=236 Y=410 ALTO=370 SS=3 npx tsx \
#   juego/hornear/portada_pixel/catedral.mts && python3 juego/hornear/portada_pixel/pixel_aaa.py  -> portada/pixel3/
# (los ahorcados no se rehornean: se copian de pixel2 con su hoja y su lugar)
# -- lo de abajo es la cabecera de pixel.py --
# La portada de pixel fino: Santa Oria abandonada, bajo un cielo de gas.
# Hornea las capas de la escena (1920 x 816; la pantalla ve un trozo de unos 960 x 540 en el medio, agrandado por enteros:
# 2 x 2 en 1080) y las lleva a una paleta de abandono (grises ocres, verdes de moho, óxido, hueso) con trama Bayer.
# Las nubes son gas de verdad: densidad con el dominio torcido y la luz que la atraviesa hacia el sol tapado (barriga
# oscura, canto encendido). Delante, el árbol de la horca con sus ahorcados, las urracas, el camposanto y la niebla.
# (dic 2026: las capas van a portada/pixel2/; portada/pixel/ queda con la escena de antes para `__portadaAnterior`)
# Antes: W=560 H=600 X=300 Y=520 ALTO=470 SS=3 npx tsx juego/hornear/portada_pixel/catedral.mts
# Antes también: npx tsx juego/hornear/portada_pixel/piezas.mts && npx tsx juego/hornear/portada_pixel/colgados.mts
# Uso: python3 juego/hornear/portada_pixel/pixel.py   -> juego/public/assets/portada/pixel2/*.png y escena.json
import os, json, math
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SAL = os.path.join(AQUI, '..', '..', 'public', 'assets', 'portada', 'pixel3')
VIEJA = os.path.join(AQUI, '..', '..', 'public', 'assets', 'portada', 'pixel2')
TMP = os.environ.get('TMP_CAT', '/tmp/requiem-pixel-aaa/')
os.makedirs(SAL, exist_ok=True)
SOLO = os.environ.get('SOLO')                # SOLO=caminante rehace solo el caminante (sin borrar lo demás)
for f in os.listdir(SAL):
  if f.endswith('.png') and not SOLO: os.remove(os.path.join(SAL, f))
SW, SH = 1920, 1000                    # la escena entera
OX, OY = 480, 322                      # lo de abajo se diseña en la vista de 960 x 540: todo va corrido esto
VW, VH = 960, 540

# ------------------------------------------------------------------ la paleta del abandono
PAL = np.array([
  # gris pardo (0..13)
  (7, 8, 9), (11, 12, 13), (15, 16, 17), (20, 21, 21), (26, 27, 26), (33, 34, 32), (41, 41, 38), (50, 50, 45),
  (61, 60, 53), (74, 72, 62), (89, 86, 73), (106, 101, 85), (125, 118, 99), (146, 138, 115),
  # moho (14..19)
  (19, 23, 21), (26, 32, 28), (35, 43, 37), (46, 56, 47), (60, 70, 58), (78, 88, 72),
  # ocre y óxido (20..27)
  (40, 30, 20), (58, 41, 25), (80, 55, 30), (104, 70, 36), (128, 88, 44), (152, 110, 58), (176, 136, 80), (198, 164, 108),
  # pizarra fría (28..32)
  (21, 23, 29), (30, 33, 41), (41, 45, 56), (56, 60, 73), (75, 80, 94),
  # hueso (33..36)
  (168, 160, 140), (192, 185, 164), (216, 210, 190), (236, 234, 222),
  # sangre vieja (37..41)
  (38, 10, 10), (60, 14, 12), (90, 20, 14), (124, 30, 16), (162, 46, 20),
  # fuego (42..48)
  (58, 26, 10), (94, 42, 14), (136, 68, 20), (182, 106, 32), (222, 154, 62), (246, 204, 118), (255, 238, 188),
  # piedra fría a la luna (49..57)
  (10, 11, 14), (16, 18, 23), (24, 27, 34), (34, 38, 47), (46, 51, 62), (61, 67, 80), (80, 87, 101), (104, 111, 125), (136, 143, 156),
  # piedra que toca el fuego (58..63)
  (34, 20, 14), (56, 32, 18), (86, 50, 26), (122, 72, 34), (162, 100, 46), (204, 136, 64),
  # vitral (64..70): plomo, sangre, rubí, ámbar, oro, violeta hondo, azul hondo
  (18, 12, 12), (96, 16, 16), (156, 30, 22), (214, 118, 36), (244, 184, 86), (78, 26, 58), (32, 40, 84),
  # luna (71..76)
  (52, 56, 64), (82, 86, 94), (118, 122, 128), (158, 160, 164), (196, 198, 198), (228, 228, 224),
], np.float32)
FRIA = list(range(49, 58)); CALIDA = list(range(58, 64)); VITRAL = list(range(64, 71)); LUNAP = list(range(71, 77))
GRIS = list(range(0, 14)); MOHO = list(range(14, 20)); OCRE = list(range(20, 28)); PIZ = list(range(28, 33))
HUESO = list(range(33, 37)); SANGRE = list(range(37, 42)); FUEGO = list(range(42, 49))
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) + 0.5) / 16


def bayer(h, w, x0=0, y0=0):
  ys_, xs_ = np.mgrid[0:h, 0:w]
  return BAYER[(ys_ + y0) % 4, (xs_ + x0) % 4]


def cuantizar(rgb, trama=7.0, sub=None):
  h, w, _ = rgb.shape
  P = PAL if sub is None else PAL[sub]
  v = rgb + (bayer(h, w)[..., None] - 0.5) * trama
  flat = v.reshape(-1, 3); out = np.empty_like(flat)
  pesos = np.array([0.3, 0.59, 0.11]) * 3
  for i in range(0, len(flat), 131072):
    q = flat[i:i + 131072]
    d = ((q[:, None, :] - P[None, :, :]) ** 2 * pesos).sum(-1)
    out[i:i + 131072] = P[d.argmin(1)]
  return out.reshape(h, w, 3)


def rampa(v, idx, trama=0.9):
  """v en 0..1 (h, w) a los colores de la rampa `idx` (de oscuro a claro), con trama ordenada entre escalón y escalón:
  así se sombrea en pixel art (bandas limpias del mismo tono), no con el color más cercano de toda la paleta."""
  h, w = v.shape
  n = len(idx)
  q = np.clip(v, 0, 1) * (n - 1) + (bayer(h, w) - 0.5) * trama
  i = np.clip(np.round(q), 0, n - 1).astype(int)
  return PAL[np.array(idx)][i]


def alfa_trama(a, niveles=4):
  h, w = a.shape
  return np.clip(np.floor(a * niveles + bayer(h, w)) / niveles, 0, 1)


def guardar(nombre, rgb, a=None):
  rgb = np.clip(np.round(rgb), 0, 255).astype(np.uint8)
  if a is None: Image.fromarray(rgb, 'RGB').save(os.path.join(SAL, nombre), optimize=True)
  else:
    al = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(np.dstack([rgb, al]), 'RGBA').save(os.path.join(SAL, nombre), optimize=True)


def sat(x): return np.clip(x, 0, 1)
def lerp(a, b, t): return a + (b - a) * t


# ------------------------------------------------------------------ ruido de valor en coordenadas cualquiera (empalma en x)
_G = {}
def grilla(sem, n=256):
  if sem not in _G: _G[sem] = np.random.default_rng(sem).random((n, n)).astype(np.float32)
  return _G[sem]


def ruido(x, y, sem, per):
  """x, y en celdas; per = cuántas celdas tiene una vuelta en x (para que empalme)."""
  g = grilla(sem)
  ix, iy = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
  fx, fy = x - ix, y - iy
  fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
  x0, x1 = ix % per, (ix + 1) % per
  y0, y1 = iy % 256, (iy + 1) % 256
  a, b, c, d = g[y0, x0 % 256], g[y0, x1 % 256], g[y1, x0 % 256], g[y1, x1 % 256]
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy


def fbm2(x, y, celda, sem, oct=5, sx=1.0, billow=False):
  """x, y en puntos de la escena; la celda más grande mide `celda` de alto y `celda * sx` de ancho."""
  s = np.zeros_like(x, dtype=np.float32); amp, tot = 0.5, 0.0
  for o in range(oct):
    k = 2 ** o
    per = max(1, int(round(SW / (celda * sx) * k)))
    n = ruido(x / SW * per, y / celda * k, sem + o * 31, per)
    if billow and o >= 1: n = 1 - np.abs(2 * n - 1)
    s += amp * n; tot += amp; amp *= 0.5
  return s / tot


ys, xs = np.mgrid[0:SH, 0:SW].astype(np.float32)
VXS, VYS = xs - OX, ys - OY                     # en coordenadas de la vista de diseño

# ------------------------------------------------------------------ dónde va cada cosa (en la vista de diseño)
SOL = (204, 82)                                  # la luna, entre el gas
LUNA_R = 24
CAT = (484, 63)                                 # esquina de la caja de 560 x 600 de la catedral
GRI_A, GRI_B = (760, 70), (846, 112)              # la grieta, chica y casi cerrada, en un claro de nubes
ARBOL = (58, 492)                                # el pie del árbol de la horca
CUELGAN = [(132, 0, 20), (198, 0, 26), (264, 0, 22)]   # x de la soga, y de la rama, largo de la soga
CAMINANTE_X = 520
ALTO_COLG = [110, 106, 112]                        # alto de cada cuerpo (sin soga) en la escena


def dv(x, y): return (x + OX, y + OY)          # de la vista de diseño a la escena


def trazar(a, b, sem, rug=0.12, niveles=6):
  pts = [np.array(a, float), np.array(b, float)]
  r = np.random.default_rng(sem)
  for nivel in range(niveles):
    nuevo = [pts[0]]
    for p, q in zip(pts[:-1], pts[1:]):
      m = (p + q) / 2; d = q - p; n = np.array([-d[1], d[0]]) / (np.hypot(*d) + 1e-6)
      m = m + n * r.normal(0, np.hypot(*d) * (rug * 0.5 if nivel < 2 else rug * 1.5))
      nuevo += [m, q]
    pts = nuevo
  return np.array(pts)


def dist_poli(pts, X, Y):
  d = np.full(X.shape, 1e9, np.float32); t = np.zeros(X.shape, np.float32)
  L = np.r_[0, np.cumsum(np.hypot(*(np.diff(pts, axis=0).T)))]
  for i in range(len(pts) - 1):
    p, q = pts[i], pts[i + 1]; v = q - p; ll = (v ** 2).sum() + 1e-9
    u = np.clip(((X - p[0]) * v[0] + (Y - p[1]) * v[1]) / ll, 0, 1)
    dd = np.hypot(X - p[0] - u * v[0], Y - p[1] - u * v[1])
    m = dd < d; d = np.where(m, dd, d); t = np.where(m, (L[i] + u * np.sqrt(ll)) / L[-1], t)
  return d, t


GRIETA = trazar(dv(*GRI_A), dv(*GRI_B), 31, 0.1, 5)


# ------------------------------------------------------------------ el cielo: cubierto, ocre gris, con el sol tapado
def cielo():
  """El cielo sin la luna (la luna va aparte, anclada a la vista): de casi negro arriba a la pizarra del horizonte, con
  un velo que respira y estrellas frías por todo lo alto."""
  v = sat((VYS + 120) / 590)
  arriba, medio, abajo = np.array([5, 6, 9]), np.array([20, 23, 30]), np.array([50, 53, 60])
  c = lerp(arriba, medio, sat(v / 0.6)[..., None])
  c = lerp(c, abajo, (sat((v - 0.6) / 0.4) ** 1.4)[..., None])
  c *= (0.92 + 0.14 * fbm2(xs, ys, 300, 5, 4, 2.0))[..., None]
  rgb = cuantizar(c, 5, GRIS + PIZ + FRIA)
  rs = np.random.default_rng(404)
  for _ in range(520):
    x, y = int(rs.integers(1, SW - 1)), int(rs.integers(1, OY + 260))
    b = rs.random()
    rgb[y, x] = PAL[FRIA[8]] if b > 0.85 else PAL[FRIA[7]] if b > 0.5 else PAL[FRIA[6]]
    if b > 0.96:
      for dx_, dy_ in ((1, 0), (-1, 0), (0, 1), (0, -1)): rgb[y + dy_, x + dx_] = PAL[FRIA[5]]
  return rgb


def luna_disco():
  """La luna: la esfera de la portada vieja (mares, cráteres) a la rampa de plata, con el borde nítido."""
  n = LUNA_R * 2 + 1
  lu = Image.open(os.path.join(SAL, '..', 'fondo', 'luna.webp')).convert('RGBA').resize((n * 4, n * 4), Image.LANCZOS).resize((n, n), Image.BOX)
  la = np.asarray(lu).astype(np.float32)
  lum = la[..., :3].mean(-1) / 255
  lum = (lum - lum[la[..., 3] > 200].min()) / (np.ptp(lum[la[..., 3] > 200]) + 1e-6)
  yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
  rr = np.hypot(xx - LUNA_R, yy - LUNA_R) / LUNA_R
  dentro = rr <= 1.0
  luz = sat(0.35 + 0.8 * lum) * (1 - 0.25 * rr ** 4) * sat(1.15 - 0.3 * ((LUNA_R - xx) / LUNA_R + (yy - LUNA_R) / LUNA_R) * 0.5)
  disco = rampa(luz, LUNAP, 0.7)
  return disco, dentro.astype(np.float32)


def grieta_linea():
  """La grieta del cielo: el tajo de sangre (va con la catedral, así la brasa sale de ahí en cualquier pantalla)."""
  d, t = dist_poli(GRIETA, xs, ys)
  rgb = np.zeros((SH, SW, 3), np.float32); a = np.zeros((SH, SW), np.float32)
  ancho = 0.4 + 2.2 * np.sin(np.pi * np.clip(t, 0, 1)) ** 1.4
  for lim, col in ((ancho + 1.4, 37), (ancho + 0.6, 38), (ancho, 40)):
    m = d < lim; rgb[m] = PAL[col]; a[m] = 1
  m = (d < ancho * 0.45) & (ancho > 1.6); rgb[m] = PAL[44]
  return rgb, a


def grieta_luz():
  d, t = dist_poli(GRIETA, xs, ys)
  k = np.exp(-d / 12) * (0.4 + 0.6 * np.sin(np.pi * np.clip(t, 0, 1)))
  rgb = cuantizar(np.array([200, 46, 24]) * k[..., None], 10, [0] + SANGRE + FUEGO[:3])
  ancho = 0.4 + 2.2 * np.sin(np.pi * np.clip(t, 0, 1)) ** 1.4
  return rgb, alfa_trama(sat(k * 1.3), 3) * (k > 0.03) * (d > ancho + 1.5)


# ------------------------------------------------------------------ gas: nubes con volumen
def gas(sem, y0, y1, celda, cobertura, sx, oscuro, claro, fuerza_luz=1.0, nucleo=0.0, alfa_max=1.0):
  """Densidad de nube con el dominio torcido (las volutas), los bordes en coliflor y la luz que la atraviesa hacia el
  sol: lo que da al sol se enciende, la barriga queda oscura. Empalma en x."""
  qx = fbm2(xs, ys, celda * 1.3, sem + 1, 3, sx)
  qy = fbm2(xs, ys, celda * 1.3, sem + 2, 3, sx)
  wx, wy = xs + (qx - 0.5) * celda * sx * 1.6, ys + (qy - 0.5) * celda * 0.9
  D = fbm2(wx, wy, celda, sem, 6, sx, billow=True)
  banda = sat((ys - (y0 + OY)) / ((y1 - y0) * 0.35)) * sat(((y1 + OY) - ys) / ((y1 - y0) * 0.45))
  den = sat((D * (0.4 + 0.6 * banda) + banda * 0.15 - (1 - cobertura)) * 4.0) * (banda > 0.02)
  dirx, diry = -0.78, -0.62                  # la luna va arriba a la izquierda de la vista (anclada en el juego)
  tapa = np.zeros_like(den)
  for i in range(1, 15):
    dx, dy = int(round(dirx * i * 3)), int(round(diry * i * 3))
    tapa += np.roll(np.roll(den, -dy, 0), -dx, 1) * (1 - i / 16)
  T = np.exp(-tapa * 0.62)
  cerca = 0.55 + 0.25 * fbm2(xs, ys, 400, sem + 9, 2, 2.0)
  oscuro, claro = np.array(oscuro, np.float32), np.array(claro, np.float32)
  luz = sat(T * (0.35 + 0.9 * cerca) * fuerza_luz) ** 1.3
  c = lerp(oscuro, claro, luz[..., None])
  fino = sat(1 - den * 1.6) * (den > 0.05)
  c += np.array([70, 74, 80]) * (fino * T * cerca * 1.5)[..., None]
  c *= (1 - nucleo * sat(den - 0.6))[..., None]
  a = alfa_trama(sat(den * 1.25) * alfa_max, 4)
  return cuantizar(c, 5, GRIS + PIZ + FRIA), a


# ------------------------------------------------------------------ montes y el pueblo vacío
def montes():
  rgb = np.zeros((SH, SW, 3), np.float32); a = np.zeros((SH, SW), np.float32)
  X = np.arange(SW, dtype=np.float32)
  for base, alto, celda, sem, col, filo in [(398, 70, 240, 3, (40, 44, 50), (60, 64, 72)), (414, 44, 150, 8, (26, 28, 33), (44, 47, 54))]:
    p = fbm2(X[None, :], np.zeros((1, SW), np.float32) + sem * 7, celda, sem, 6, 1.0)[0]
    top = base + OY - alto * (p - 0.3)
    m = ys >= top[None, :]
    rgb[m] = col; a[m] = 1
    rgb[m & (ys < top[None, :] + 1.5)] = filo
  r = np.random.default_rng(5)
  x = 150 + OX
  while x < 420 + OX:
    ancho = int(r.integers(7, 16)); alto = int(r.integers(5, 13)); suelo = 424 + OY
    roto = r.random() < 0.4
    for xx in range(x, x + ancho):
      dentro = min(xx - x, x + ancho - 1 - xx)
      pico = suelo - alto - min(dentro, ancho // 2) * 0.9
      if roto and xx > x + ancho * 0.55: pico = suelo - alto + int(r.integers(0, 4))
      rgb[int(pico):suelo + 6, xx] = (20, 22, 26); a[int(pico):suelo + 6, xx] = 1
      rgb[int(pico), xx] = (44, 43, 39)
    if r.random() < 0.15:
      tx = x + ancho // 2
      for yy in range(suelo - alto - 26, suelo - alto + 1):
        rgb[yy, tx - 1:tx + 2] = (26, 26, 24); a[yy, tx - 1:tx + 2] = 1
      rgb[suelo - alto - 26, tx - 1:tx + 2] = (44, 43, 39)
    x += ancho + int(r.integers(0, 4))
  return cuantizar(rgb, 4), a


# ------------------------------------------------------------------ la catedral, a la paleta
def catedral():
  m = json.load(open(TMP + 'catedral.json')); w, h = m['w'], m['h']
  c = np.fromfile(TMP + 'catedral_capa.f32', np.float32).reshape(h, w, 4)
  n = np.fromfile(TMP + 'catedral_nit.f32', np.float32).reshape(h, w, 4)
  tie = np.fromfile(TMP + 'catedral_tierra.f32', np.float32).reshape(h, w)
  vid = np.fromfile(TMP + 'catedral_vid.f32', np.float32).reshape(h, w)
  A = np.maximum(c[..., 3], 1e-4)
  frio, cal, mat = c[..., 0] / A, c[..., 1] / A, c[..., 2] / A
  al = ((c[..., 3] > 0.5) & (tie < 0.5)).astype(np.float32)
  # la luz fría a la rampa de piedra (con una curva que abre los medios), lo alto se pierde un poco en la bruma
  vf = sat(frio * 4.5) ** 0.95
  yy = np.arange(h)[:, None] / h
  vf = vf * (0.72 + 0.28 * sat(yy / 0.35)) + 0.1 * sat((0.3 - yy) / 0.3)
  techo = (mat > 0.2) & (mat < 0.5)
  rgb = rampa(vf, FRIA, 0.85)
  rgb[techo] = rampa(vf * 0.75, FRIA[:7], 0.85)[techo]
  # donde gana el fuego de la puerta, la rampa cálida
  # el calor se apaga de a poco hacia arriba (la luz de la puerta no sube derecha por el hastial)
  px0, py0 = m['puerta']
  YYc, XXc = np.mgrid[0:h, 0:w].astype(np.float32)
  cae = np.exp(-np.maximum(0, py0 - YYc) / 34) * np.exp(-np.abs(XXc - px0) / 70)
  vc = sat(cal * 1.5 * cae) ** 1.15
  calido = rampa(sat(vc * 0.85 + vf * 0.3), CALIDA, 0.85)
  # cuánto gana el fuego: de 0 a 1 en tres escalones con trama (piedra, mitad y mitad, fuego)
  k = sat((vc - vf * 0.55) * 2.4)
  q = np.floor(k * 3 + bayer(h, w)) / 3
  mezcla = q[..., None]
  rgb = np.where(mezcla >= 0.99, calido, np.where(mezcla > 0.01, np.where((bayer(h, w) < q)[..., None], calido, rgb), rgb))
  # vitrales: el dibujo de los plomos del render con el color de cada paño llevado al vitral; un tercio rotos (negro)
  YY, XX = np.mgrid[0:h, 0:w].astype(np.float32)
  brillo = 0.45 + 0.75 * fbm2(XX * 2, YY * 2, 140, 77, 2)
  em = n[..., :3] * brillo[..., None]
  vrgb = cuantizar(np.power(np.clip(em * 1.45, 0, 1), 1 / 2.2) * 255, 4, VITRAL)
  esVid = vid > 0.15
  plomo = (c[..., 3] > 0.5) & (mat > 0.9) & ~esVid
  rgb[plomo] = PAL[64]
  rgb[esVid] = PAL[64]
  va = esVid.astype(np.float32)
  # el resplandor cálido: solo alrededor de la puerta y de los vitrales sanos (a trama, se suma y late)
  from PIL import ImageFilter
  hk = np.asarray(Image.fromarray((va * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))).astype(np.float32) / 255 * 0.7
  px, py = m['puerta']
  hk = np.maximum(hk, np.exp(-np.hypot(XX - px, (YY - py + 14) * 1.3) / 30) * 0.85)
  hrgb = cuantizar(np.array([190, 92, 32])[None, None, :] * np.ones((h, w, 1)) * np.clip(hk[..., None] * 1.2, 0, 1), 8, [0] + FUEGO[:5])
  ha = alfa_trama(sat(hk), 3) * (hk > 0.06)
  # (AAA) el canto de luna: la luna está arriba a la izquierda; el borde de la silueta que la mira se enciende de plata
  # (dos puntos en lo alto, uno abajo, apagándose hacia el pie) y el resto del borde queda un punto más oscuro
  mm = al > 0.5
  izq = mm & ~np.roll(mm, 1, 1); arr = mm & ~np.roll(mm, 1, 0); arrI = arr | (mm & ~np.roll(np.roll(mm, 1, 0), 1, 1))
  alto_k = sat(1 - yy / 0.8)
  r1 = (izq | arrI) & ~esVid
  r2 = (np.roll(izq, 1, 1) | np.roll(arr, 1, 0)) & mm & ~esVid & (yy < 0.55)
  dith = bayer(h, w) < alto_k * 1.3
  rgb[r2 & dith] = PAL[FRIA[7]]
  rgb[r1 & (yy < 0.75)] = PAL[FRIA[8]]
  rgb[r1 & (yy >= 0.75)] = PAL[FRIA[6]]
  der = mm & ~np.roll(mm, -1, 1) & ~esVid
  rgb[der] = rgb[der] * 0.6
  return rgb, al, vrgb, va, hrgb, ha, m, tie


def colina(m, tie):
  w, h = m['w'], m['h']
  cx, cy = dv(*CAT)
  perf = np.full(SW, np.nan)
  for x in range(w):
    col = np.where(tie[:, x] >= 0.5)[0]
    if len(col) and 0 <= cx + x < SW: perf[cx + x] = cy + col[0]
  ok = np.where(~np.isnan(perf))[0]; x0, x1 = ok[0], ok[-1]
  for x in range(SW):
    if x < x0: perf[x] = perf[x0] + ((x0 - x) / 90) ** 1.4 * 34
    elif x > x1: perf[x] = perf[x1] + (x - x1) * 0.05
  perf = np.minimum(perf, SH - 2)
  m_ = ys >= perf[None, :]
  px, py = cx + m['puerta'][0], cy + m['puerta'][1]
  calor = np.exp(-np.hypot(xs - px, (ys - py) * 1.6) / 80)
  tex = fbm2(xs, ys, 22, 61, 4)
  c = np.array([22, 22, 20]) + np.array([20, 19, 16]) * tex[..., None] + np.array([90, 48, 20]) * (calor * (0.5 + 0.5 * tex))[..., None]
  filo = m_ & ~np.roll(m_, 1, 0)
  c[filo] += np.array([30, 29, 24])
  # (AAA) el camino de piedra que sube a la puerta: baja serpenteando de la escalinata hacia el camposanto, ancho cerca y
  # angosto lejos; losas con su junta oscura, frías a la luna y doradas donde les llega la puerta
  cam = trazar((px - 2, py + 6), (px - 190, py + 150), 57, 0.16, 5)
  d, t = dist_poli(cam, xs, ys)
  ancho = 3.5 + 10 * t ** 1.1
  en = m_ & (d < ancho) & (ys > py + 4)
  cel = fbm2(xs * 1.0, ys * 1.8, 5, 71, 1)
  junta = (np.abs(((xs + (ys // 3) * 2.3) % 7) - 3.5) < 0.6) | ((ys % 3) == 0)
  piedra = np.array([46, 48, 52]) + np.array([30, 30, 30]) * cel[..., None]
  piedra = piedra + np.array([150, 80, 30]) * (calor * 1.6)[..., None]
  borde = d > ancho - 1.2
  piedra = np.where((junta | borde)[..., None], piedra * 0.45, piedra)
  c = np.where(en[..., None], piedra, c)
  rgb = cuantizar(c, 6); a = m_.astype(np.float32)
  return rgb, a


# ------------------------------------------------------------------ el primer plano: la colina de la horca y el camposanto
def frente():
  rgb = np.zeros((SH, SW, 3), np.float32); a = np.zeros((SH, SW), np.float32)
  NEG = np.array([10, 10, 10], np.float32)
  X0 = np.arange(SW) - OX
  p = fbm2(np.arange(SW, dtype=np.float32)[None, :], np.zeros((1, SW), np.float32), 260, 41, 5)[0]
  top = OY + 500 - 64 * np.exp(-((X0 - 90) / 250) ** 2) + 18 * (p - 0.5) + 26 * sat((X0 - 760) / 300)
  top += 14 * np.exp(-((X0 - 540) / 120) ** 2)
  m = ys >= top[None, :]
  rgb[m] = NEG; a[m] = 1
  tex = fbm2(xs, ys, 14, 88, 3)
  prof = ys - top[None, :]
  sube = sat(1 - prof / 22) * m
  rgb += (np.array([30, 28, 22]) * sube[..., None] * (0.5 + tex[..., None]))
  filo = m & ~np.roll(m, 1, 0)
  rgb[filo] = PAL[9]
  rgb[np.roll(filo, 1, 0) & m] = PAL[6]
  r = np.random.default_rng(12)
  for x in range(SW):
    for _ in range(2):
      if r.random() < 0.55:
        hgt = int(r.integers(1, 7)); y = int(top[x]); xx = x
        for k in range(hgt):
          yy = y - 1 - k
          if k > hgt * 0.5 and r.random() < 0.5: xx += 1
          if 0 < yy < SH and 0 <= xx < SW:
            rgb[yy, xx] = PAL[[6, 7, 21, 22, 8][int(r.integers(0, 5))]] if k >= hgt - 2 else NEG; a[yy, xx] = 1
  rgbA = np.zeros((SH, SW, 3), np.float32); aA = np.zeros((SH, SW), np.float32); EN = {'arbol': False}
  def px(x, y, col):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < SW and 0 <= y < SH:
      if EN['arbol']: rgbA[y, x] = col; aA[y, x] = 1
      else: rgb[y, x] = col; a[y, x] = 1
  def cruz(cx, alto, brazo, ladeo):
    cx += OX; base = int(top[cx]) + 3
    for k in range(alto):
      x = cx + ladeo * k; y = base - k
      for d in (0, 1, 2): px(x + d, y, NEG)
      px(x, y, PAL[9] if k < alto - 2 else PAL[11]); px(x + 2, y, PAL[4])
    yb = base - int(alto * 0.72); xb = cx + ladeo * alto * 0.72
    for xx in range(int(-brazo), int(brazo) + 3):
      for d in (0, 1): px(xb + xx, yb + d, NEG)
      px(xb + xx, yb, PAL[10])
  def lapida(cx, ancho, alto, ladeo):
    cx += OX; base = int(top[cx]) + 3
    for xi in range(-ancho // 2, ancho // 2 + 1):
      dx = abs(xi) / (ancho / 2 + 0.01)
      cima = base - alto + int(round((1 - math.sqrt(max(0, 1 - dx * dx))) * ancho * 0.45))
      for y in range(cima, base + 1): px(cx + xi + (base - y) * ladeo, y, NEG if xi > -ancho // 2 else PAL[5])
      px(cx + xi + (base - cima) * ladeo, cima, PAL[9] if xi < ancho // 3 else PAL[7])
    for xi in range(-ancho // 2, ancho // 2 + 1):
      if r.random() < 0.6: px(cx + xi, base - 1 - int(r.integers(0, 3)), PAL[[16, 17, 18][int(r.integers(0, 3))]])
  for (cx, alto, brazo, ladeo) in [(250, 30, 6, 0.08), (332, 22, 5, -0.12), (404, 16, 4, 0.14), (590, 13, 3, -0.06), (868, 40, 9, -0.05), (930, 26, 5, 0.1)]:
    cruz(cx, alto, brazo, ladeo)
  for (cx, an, al, la) in [(296, 12, 17, 0.05), (372, 9, 12, -0.08), (450, 7, 9, 0.1), (640, 6, 7, 0), (812, 14, 18, -0.04), (900, 10, 13, 0.06), (980, 8, 10, 0)]:
    lapida(cx, an, al, la)
  for i, x in enumerate(range(430, 560, 13)):
    if i in (3, 6): continue
    cx = x + OX; base = int(top[cx]) + 2; alto = 11 + int(r.integers(0, 5))
    for k in range(alto): px(cx + (k * 0.15 if i % 4 == 1 else 0), base - k, NEG); px(cx + 1, base - k, PAL[5])
    px(cx, base - alto, PAL[9])
  for x in range(430 + OX, 530 + OX):
    if 470 + OX < x < 500 + OX: continue
    px(x, int(top[x]) - 7 + (x % 9 == 0), NEG); px(x, int(top[x]) - 8, PAL[7])
  ramas = []
  def rama(x, y, ang, largo, grosor, prof, rr, guardar=False, recta=0.0):
    for s in range(int(largo)):
      ang += rr.normal(0, 0.06) * (1 - recta)
      x += math.cos(ang); y += math.sin(ang)
      g = max(0.0, grosor * (1 - s / largo * 0.65))
      gi = int(math.ceil(g))
      for dx in range(-gi, gi + 1):
        for dy in range(-gi, gi + 1):
          if dx * dx + dy * dy <= g * g + 0.5: px(x + dx, y + dy, NEG)
      px(x, y - g - 0.6, PAL[7] if g > 1 else PAL[6])
      if guardar: ramas.append((x, y - g))
      if prof > 0 and s > 8 and rr.random() < 0.045 + 0.01 * (4 - prof):
        rama(x, y, ang + rr.choice([-1, 1]) * rr.uniform(0.5, 1.0), largo * rr.uniform(0.3, 0.55), g * 0.6, prof - 1, rr)
    return x, y, ang
  ax, ay = ARBOL[0] + OX, ARBOL[1] + OY
  # (AAA) el árbol va en su capa (se ancla a la izquierda de la vista): el tronco baja hasta 70 puntos bajo el pie, así
  # planta en el suelo donde caiga
  EN['arbol'] = True
  for yy_ in range(int(ay), int(ay) + 70):
    for dx in range(-14, 15):
      if abs(dx) <= 12.5 + (yy_ - ay) * 0.12: px(ax + dx, yy_, NEG)
  rr = np.random.default_rng(7)
  for ang in (-0.2, math.pi + 0.3, 0.4, math.pi - 0.5):
    rama(ax, ay - 2, ang, 18 + rr.integers(0, 14), 3.0, 0, rr)
  x, y, ang = rama(ax, ay, -math.pi / 2 + 0.07, 340, 12.5, 0, rr, recta=0.9)
  # la rama de la horca sale del tronco a media altura y corre casi derecha
  rama(ax + 10, ay - 340 * 0.86, -0.1, 250, 5.5, 2, np.random.default_rng(3), guardar=True, recta=0.85)
  rama(x, y, -math.pi / 2 - 0.3, 150, 6.0, 4, np.random.default_rng(11))
  rama(ax + 4, ay - 340 * 0.6, -math.pi + 0.45, 110, 4.0, 3, np.random.default_rng(17))
  rama(x + 1, y + 30, -0.9, 130, 4.0, 3, np.random.default_rng(19))
  rama(ax + 8, ay - 340 * 0.95, -0.6, 90, 3.0, 3, np.random.default_rng(23))
  EN['arbol'] = False
  # (AAA) el camino de piedra del primer plano: sube del borde de abajo, entre las tumbas, hasta la escalinata; ancho cerca
  # y angosto lejos, losas en hileras que se juntan con la distancia, frías a la luna y doradas donde les llega la puerta
  mc = json.load(open(TMP + 'catedral.json')); cxp, cyp = dv(*CAT)
  dx_, dy_ = cxp + mc['puerta'][0], cyp + mc['puerta'][1]
  sx0 = int(dx_ - 14); sy0 = int(top[sx0]) + 1
  ex = sx0 - 210
  u = sat((ys - sy0) / 120)
  cxl = sx0 + (ex - sx0) * u ** 1.25 + 9 * np.sin(u * 5.0)
  ancho = 6 + 92 * u ** 1.3
  lat = (xs - cxl) / ancho
  borde = 1 + 0.12 * (fbm2(xs, ys, 6, 444, 2) - 0.5) * 2
  en = m & (np.abs(lat) < borde) & (ys >= sy0)
  fila = np.sqrt(u) * 26
  fr_ = fila - np.floor(fila)
  col = lat * (3 + 5 * u) + np.floor(fila) * 0.5
  fc = col - np.floor(col)
  junta = (fr_ < 0.16) | (fc < 0.09)
  tex = fbm2(xs, ys, 4, 445, 2)
  piedra = np.array([34, 36, 42]) + np.array([26, 27, 30]) * tex[..., None]
  luzL = (fr_ > 0.16) & (fr_ < 0.36)                         # el canto de arriba de cada losa, a la luna
  piedra = np.where(luzL[..., None], piedra + np.array([22, 24, 30]), piedra)
  tibio = np.exp(-u * 5.5) * (1 - np.abs(lat) * 0.6)
  piedra = piedra + np.array([120, 58, 18]) * tibio[..., None]
  piedra = np.where(junta[..., None], piedra * 0.42, piedra)
  falta = (fbm2(xs, ys, 3, 446, 1) > 0.74) & (u > 0.25)
  piedra = np.where(falta[..., None], np.array([12, 12, 12]), piedra)
  orilla = en & (np.abs(lat) > borde - 0.1)
  piedra[orilla] = PAL[[16, 17, 6][0]]
  rgb[en] = piedra[en]
  # el pasto se come los bordes del camino
  rgb[m & ~en & (np.abs(lat) < borde + 0.18) & (ys >= sy0) & (tex > 0.55)] = PAL[16]
  rx = {}
  for (qx, qy) in ramas: rx.setdefault(int(round(qx)), int(round(qy)))
  return cuantizar(rgb, 3), a, top, rx, cuantizar(rgbA, 3), aA


# ------------------------------------------------------------------ piezas pintadas por el motor (piezas.mts)
PZ = '/tmp/requiem-pixel/piezas/'
def pieza(n):
  m = {p['n']: p for p in json.load(open(PZ + 'piezas.json'))}[n]
  a = np.fromfile(PZ + n + '.f32', np.float32).reshape(m['h'], m['w'], 4)
  return a, m


# ------------------------------------------------------------------ los ahorcados de cuerpo entero (dic 2026)
# El motor los pinta de costado en cinco giros sobre la soga (colgados.mts). Acá cada giro se parte en dos: arriba
# (la soga, la cabeza, el torso y los brazos, que giran desde la rama) y las piernas (que giran desde la cadera, con
# retraso). Cada parte se gira en alta, de medio en medio grado, se achica y se lleva a la paleta, con el canto de luna
# del lado de la luna y la soga con su nudo. El juego elige el cuadro de cada parte por el ángulo que da su péndulo.
CG = '/tmp/requiem-pixel/colgados/'
TH = [round(-7 + 0.5 * i, 2) for i in range(29)]       # giro de arriba (grados)
PH = [round(-11 + 0.5 * i, 2) for i in range(45)]      # giro de las piernas (grados)
SOLO_GIRO = None                                       # (laboratorio: un solo giro)
CUERPO_PAL = GRIS + OCRE[:6] + MOHO + PIZ + FRIA[:8] + HUESO[:2] + SANGRE[:3]


def _gira(arr, ang, cx, cy):
  """Gira una imagen RGBA premultiplicada en flotantes `ang` grados (como PIL: positivo = contra el reloj)
  alrededor de (cx, cy), canal por canal en flotantes."""
  out = np.zeros_like(arr)
  for ch in range(4):
    im = Image.fromarray(arr[..., ch], 'F')
    out[..., ch] = np.asarray(im.rotate(ang, resample=Image.BICUBIC, center=(cx, cy)))
  return np.clip(out, 0, None)


def _achica(arr, k):
  h, w = arr.shape[:2]; ww, hh = max(1, int(round(w * k))), max(1, int(round(h * k)))
  out = np.zeros((hh, ww, 4), np.float32)
  for ch in range(4):
    out[..., ch] = np.asarray(Image.fromarray(arr[..., ch], 'F').resize((ww, hh), Image.LANCZOS))
  return np.clip(out, 0, None), ww / w, hh / h


def _a_pixel(arr, luna_dir):
  """De flotantes premultiplicados a pixel art: color a la paleta del cuerpo (valores abiertos, sin aplastar: se leen
  pliegues, la cara y las manos), y el canto de luna de un punto solo donde el borde mira a la luna (no un contorno)."""
  al = arr[..., 3]
  m = al > 0.5
  col = arr[..., :3] / np.maximum(al[..., None], 1e-3) * 255
  lum = col.mean(-1, keepdims=True)
  # a contraluz (la luna está detrás): oscuros y fríos, pero con los medios abiertos; lo muy claro (el pelo blanco) baja
  col = np.minimum(lerp(col, lum, 0.5) * (0.5 + 0.42 * np.clip(lum / 140, 0, 1)) + np.array([2, 3, 6]), 92)
  rgb = cuantizar(col, 1.5, CUERPO_PAL)
  # el borde y hacia dónde mira (gradiente del alfa suavizado)
  from PIL import ImageFilter
  b = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
  gy, gx = np.gradient(b)
  gl = np.hypot(gx, gy) + 1e-6
  nx, ny = -gx / gl, -gy / gl                          # normal hacia afuera
  dx, dy = luna_dir; dl = math.hypot(dx, dy); dx, dy = dx / dl, dy / dl
  cara = nx * dx + ny * dy
  borde = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1))
  luz1 = borde & (cara > 0.55)
  luz2 = borde & (cara > 0.85)
  rgb[luz1] = rgb[luz1] * 0.35 + PAL[FRIA[6]] * 0.65
  rgb[luz2] = PAL[FRIA[7]]
  # el resto del borde, un punto más oscuro (contorno selectivo: la figura se recorta sin una raya alrededor)
  sombra = borde & (cara < 0.2)
  rgb[sombra] = rgb[sombra] * 0.62
  rgb = cuantizar(rgb, 0.5, CUERPO_PAL)
  return rgb, m.astype(np.float32)


def colgado_hojas(n, largo, alto, luna_dir):
  meta = sorted([p for p in json.load(open(CG + 'colgados.json')) if p['hombre'] == n], key=lambda p: p['giro'])
  H0 = meta[0]['h']; k = alto / H0
  L = int(round(largo / k))                           # la soga en alta
  W2 = int(max(p['w'] for p in meta) * 2.2) + 40
  H2 = L + H0 + 30
  piv = (W2 / 2, 2.0)
  giros = []
  # cada giro sale con su luz (la clave del motor va con la pantalla): se igualan al brillo medio del giro del medio,
  # así al girar sobre la soga no cambia de tono de golpe
  def brillo(a):
    m_ = a[..., 3] > 0.5
    return float((a[..., :3][m_] / a[..., 3:4][m_]).mean()) if m_.any() else 1.0
  ref = brillo(np.fromfile(CG + meta[len(meta) // 2]['n'] + '.f32', np.float32).reshape(meta[len(meta) // 2]['h'], meta[len(meta) // 2]['w'], 4))
  for p in meta:
    if SOLO_GIRO is not None and p['giro'] != SOLO_GIRO: continue
    a = np.fromfile(CG + p['n'] + '.f32', np.float32).reshape(p['h'], p['w'], 4)
    a[..., :3] *= ref / max(1e-4, brillo(a))
    # el nudo: entre la nuca y el cuello, del lado contrario a donde cae la cabeza; la soga baja derecha hasta ahí
    nx = p['nuca'][0] * 0.55 + p['cuello'][0] * 0.45 + (6 if p['cabeza'][0] < p['cuello'][0] else -6)
    ny = p['nuca'][1] * 0.55 + p['cuello'][1] * 0.45
    ox, oy = int(round(piv[0] - nx)), int(round(L + piv[1] - ny))
    lienzo = np.zeros((H2, W2, 4), np.float32)
    # la soga (detrás del cuerpo): cáñamo con su torcido, canto claro del lado de la luna
    cx0 = int(round(piv[0]))
    for y in range(0, int(round(L + piv[1])) + 2):
      for x in range(cx0 - 4, cx0 + 5):
        t = (x - cx0 + 4) / 8
        v = 0.30 + 0.16 * (1 - abs(t - 0.4) * 2) + (0.07 if (y + (x - cx0) * 2) % 9 < 3 else 0)
        lienzo[y, x] = [v * 1.15, v * 0.9, v * 0.6, 1]
    # el cuerpo encima
    hh, ww = a.shape[:2]
    y0, x0 = max(0, oy), max(0, ox)
    sub = lienzo[y0:oy + hh, x0:ox + ww]
    src = a[y0 - oy:y0 - oy + sub.shape[0], x0 - ox:x0 - ox + sub.shape[1]]
    sub[:] = src + sub * (1 - src[..., 3:4])
    # el lazo: una banda oscura de cáñamo que muerde el cuello, y el nudo gordo del lado de la soga
    cy = int(round(p['cuello'][1] + oy - 3)); cxn = p['cuello'][0] + ox
    for y in range(cy - 2, cy + 3):
      fila = np.where(lienzo[y, :, 3] > 0.5)[0]
      fila = fila[np.abs(fila - cxn) < 16]
      if len(fila): lienzo[y, fila.min():fila.max() + 1] = [0.24, 0.18, 0.11, 1] if y != cy - 2 else [0.38, 0.3, 0.19, 1]
    yy, xx = np.mgrid[0:H2, 0:W2]
    nudo = (xx - piv[0]) ** 2 / 30 + (yy - (L + piv[1] + 2)) ** 2 / 55 < 1
    lienzo[nudo] = [0.36, 0.28, 0.17, 1]
    lienzo[nudo & ((yy + xx) % 5 == 0)] = [0.22, 0.17, 0.1, 1]
    cad = (p['cad'][0] + ox, p['cad'][1] + oy)
    corte = int(round(cad[1]))
    arriba = lienzo.copy(); arriba[corte:] = 0
    piernas = lienzo.copy(); piernas[:corte - 10] = 0
    giros.append((arriba, piernas, cad))
  sup, inf = [], []
  for (arriba, piernas, cad) in giros:
    fs = []
    for th in TH:
      r = _gira(arriba, -th, piv[0], piv[1])
      q, kx, ky = _achica(r, k)
      rgb, m = _a_pixel(q, luna_dir)
      a_ = math.radians(th)
      hx, hy = cad[0] - piv[0], cad[1] - piv[1]
      cadg = (piv[0] + hx * math.cos(a_) - hy * math.sin(a_), piv[1] + hx * math.sin(a_) + hy * math.cos(a_))
      fs.append((rgb, m, (piv[0] * kx, piv[1] * ky), (cadg[0] * kx, cadg[1] * ky)))
    sup.append(fs)
    fs = []
    for ph in PH:
      r = _gira(piernas, -ph, cad[0], cad[1])
      q, kx, ky = _achica(r, k)
      rgb, m = _a_pixel(q, luna_dir)
      fs.append((rgb, m, (cad[0] * kx, cad[1] * ky)))
    inf.append(fs)
  return sup, inf


def empacar(cuadros, ancho=1024):
  """Recorta cada cuadro a lo que tiene y lo pone en una hoja por estantes. Devuelve la hoja, su alfa y por cuadro
  [x, y, w, h, dx, dy] con (dx, dy) = la esquina del recorte menos el punto de referencia (en puntos de la escena)."""
  cajas = []
  for rgb, m, ref in cuadros:
    ys_, xs_ = np.where(m > 0)
    if len(ys_) == 0: cajas.append((rgb[:1, :1], m[:1, :1], 0, 0, ref)); continue
    y0, y1, x0, x1 = ys_.min(), ys_.max() + 1, xs_.min(), xs_.max() + 1
    cajas.append((rgb[y0:y1, x0:x1], m[y0:y1, x0:x1], x0, y0, ref))
  x = y = fila = 0; pos = []
  for c in cajas:
    h, w = c[1].shape
    if x + w > ancho: x = 0; y += fila; fila = 0
    pos.append((x, y)); x += w + 1; fila = max(fila, h + 1)
  H = y + fila
  hoja = np.zeros((H, ancho, 3), np.float32); al = np.zeros((H, ancho), np.float32); info = []
  for (rgb, m, x0, y0, ref), (px, py) in zip(cajas, pos):
    h, w = m.shape
    hoja[py:py + h, px:px + w] = rgb; al[py:py + h, px:px + w] = m
    info.append([px, py, w, h, round(x0 - ref[0], 2), round(y0 - ref[1], 2)])
  return hoja, al, info


# ------------------------------------------------------------------ el pueblo abandonado (casas del catálogo en la bruma)
def pueblo():
  rgb = np.zeros((SH, SW, 3), np.float32); al = np.zeros((SH, SW), np.float32)
  niebla = np.array([62, 66, 72], np.float32)
  oscuro = np.array([22, 25, 31], np.float32)
  def silueta(C, A, bruma):
    """(dic 2026) El pueblo se perdía en la niebla: ahora va oscuro contra la niebla clara de atrás, con lo que trae el
    render a media fuerza (vigas, ventanas, tejas) y el canto de luna arriba y a la izquierda."""
    L = C.mean(-1, keepdims=True)
    C = lerp(oscuro + (C - L) * 0.25, C * 0.55, 0.4)
    C = lerp(C, niebla, bruma * 0.45)
    m_ = A > 0.5
    arriba_ = m_ & ~np.roll(m_, 1, 0); izq_ = m_ & ~np.roll(m_, 1, 1) & ~arriba_
    C[arriba_] = C[arriba_] * 0.35 + np.array([98, 104, 116]) * 0.65
    C[izq_] = C[izq_] * 0.7 + np.array([80, 86, 98]) * 0.3
    return C
  def poner(n, x, base, alto, bruma):
    a, m = pieza(n); h, w = a.shape[:2]; k = alto / h
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)
    q = np.asarray(im).astype(np.float32); A = q[..., 3] / 255; C = q[..., :3] / np.maximum(A[..., None], 1e-3)
    C = silueta(C, A, bruma)
    hh, ww = A.shape; X, Y = x + OX - ww // 2, base + OY - hh
    sub = (A > 0.5)
    rgb[Y:Y + hh, X:X + ww][sub] = C[sub]; al[Y:Y + hh, X:X + ww][sub] = 1
  for n, x, base, alto, b in [('granero', 300, 432, 44, 0.58), ('casa2', 352, 426, 50, 0.55), ('capilla', 420, 430, 54, 0.52),
                             ('casa1', 486, 436, 40, 0.5), ('atalaya', 540, 440, 60, 0.46)]:
    poner(n, x, base, alto, b)
  # el molino va aparte, girando (seis cuadros)
  hoja = []
  for f in range(6):
    a, m = pieza('molino' + str(f)); h, w = a.shape[:2]; k = 66 / h
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)
    q = np.asarray(im).astype(np.float32); A = q[..., 3] / 255; C = q[..., :3] / np.maximum(A[..., None], 1e-3)
    C = silueta(C, A, 0.6)
    hoja.append((cuantizar(C, 3, GRIS + OCRE + MOHO + PIZ + FRIA), (A > 0.5).astype(np.float32)))
  return cuantizar(rgb, 3, GRIS + OCRE + MOHO + PIZ + FRIA), al, hoja


# ------------------------------------------------------------------ urracas: posadas (3 cuadros) y en vuelo (4 cuadros)
# urraca de perfil mirando a la izquierda: n negro, g negro con brillo, a y A el azul verdoso del ala y la cola, b y s
# el blanco del vientre y los hombros (s en sombra), o el brillo del ojo, k el pico, p las patas
POSA = [
  "......nnn...............",
  ".....nnnnn..............",
  "....nonnnnn.............",
  "..kknnnnnnn.............",
  ".....nnnnnnn............",
  ".....nnnnnnng...........",
  "......nnnnnggnn.........",
  "......nbbnnggAbs........",
  "......bbbbnngAAnnn......",
  ".......bbbsnnaAAannA....",
  ".......nsnnnnnaAannnaA..",
  "........snnnn...nnnaAAa.",
  ".........p..p......naAAa",
  ".........p..p.......naAa",
  "........pp.pp........nAa",
  "......................na",
]
def _mueve(f, filas, cols, dy, dx=0):
  g = [list(r) for r in f]; h, w = len(g), len(g[0]); out = [['.'] * w for _ in range(h)]
  for y in range(h):
    for x in range(w):
      if g[y][x] == '.': continue
      if y in filas and x in cols: yy, xx = y + dy, x + dx
      else: yy, xx = y, x
      if 0 <= yy < h and 0 <= xx < w: out[yy][xx] = g[y][x]
  return ["".join(r) for r in out]
COLA = range(15, 24); CABEZA = range(0, 10)
URRACA_POSADA = [
  POSA,
  _mueve(POSA, range(9, 16), COLA, -3),            # sacude la cola
  _mueve(POSA, range(0, 6), CABEZA, 3, -1),        # picotea
  _mueve(POSA, range(0, 12), range(0, 24), 1),     # se agacha para saltar
]
URRACA_VUELO = [
  ["........bbs.................", ".......nbbs.................", "......nnbs..................", ".....nnnn...................",
   "..kknnnnnngbbnnAAaa.........", "....nonnnnbbbbnnn..aAAa.....", "......nnnnnnnn........aAa...", "...........................a"],
  ["............................", "............................", "......nnnnnn................", "....nnngbbbbn...............",
   "..kknnnnnbbbbbnnAAaa........", "....nonnnnbbbnnn...aAAa.....", "......nnnnnnn.........aAa...", "...........................a"],
  ["............................", "............................", "............................", ".....nnnnnn.................",
   "..kknnnnnnnnbbnnAAaa........", "....nonnnnbbbbnnn..aAAa.....", "......nnnbbs..........aAa...", "........nbbs...............a"],
  ["............................", "............................", "......nnnnnn................", "....nnngbbbbn...............",
   "..kknnnnnbbbbbnnAAaa........", "....nonnnnbbbnnn...aAAa.....", "......nnnnnnn.........aAa...", "...........................a"],
]
def urracas():
  COL = {'n': (12, 12, 14), 'g': (26, 32, 42), 'a': (34, 58, 70), 'A': (52, 92, 98), 'b': (226, 224, 214), 's': (160, 158, 150),
         'o': (120, 112, 96), 'k': (30, 30, 32), 'p': (20, 20, 22)}
  def hacer(frames, w, h):
    hoja = np.zeros((h, w * len(frames), 3), np.float32); al = np.zeros((h, w * len(frames)), np.float32)
    for i, f in enumerate(frames):
      for y, fila in enumerate(f):
        for x, ch in enumerate(fila):
          if ch in COL and x < w: hoja[y, i * w + x] = COL[ch]; al[y, i * w + x] = 1
    return hoja, al
  return hacer(URRACA_POSADA, 24, 16), hacer(URRACA_VUELO, 28, 8)


# ------------------------------------------------------------------ el caminante (de espaldas, la capa al viento)
def caminante():
  W_, H_, N = 26, 46, 6
  hoja = np.zeros((H_, W_ * N, 3), np.float32); al = np.zeros((H_, W_ * N), np.float32)
  CXc = 12.5
  for f in range(N):
    fase = f / N * 2 * math.pi; ox = f * W_
    yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32); X = xx - CXc
    M = (X / 3.7) ** 2 + ((yy - 8.5) / 4.5) ** 2 < 1
    M |= (yy > 3) & (yy < 9) & (X > 1) & (X < 3.8 + (9 - yy) * 0.5 + math.sin(fase) * 0.6) & (yy > 7.5 - (X - 1) * 0.9)
    k = np.clip((yy - 11) / 32, 0, 1)
    izq = -5 - k * 4 + np.sin(fase + k * 3) * 0.4 * k
    der = 4.8 + k * 6 + np.sin(fase + k * 4.2) * 2.1 * k + np.sin(fase * 2 + k * 7) * 0.7 * k
    M |= (yy >= 11) & (yy < 14) & (np.abs(X) < 4.4 + (yy - 11) * 0.3)
    M |= (yy >= 13) & (yy < 43) & (X >= izq) & (X <= der)
    M &= ~((yy >= 40) & (yy < 43) & (((xx.astype(int) + f) % 4) == 0) & (X > 1))
    M |= (yy >= 42) & (yy < 46) & (((X > -3.4) & (X < -0.8)) | ((X > 1) & (X < 3.6)))
    for t in np.linspace(0, 1, 34):
      ix, iy = int(round(CXc - 7.6 - t * 2.6)), int(round(24 + t * 20))
      if 0 <= ix < W_ and 0 <= iy < H_: M[iy, ix] = True
    sub = np.zeros((H_, W_, 3), np.float32); sub[M] = PAL[2]
    izqB = M & ~np.roll(M, 1, 1); arr = M & ~np.roll(M, 1, 0)
    sub[izqB] = PAL[6]; sub[arr] = PAL[8]
    hoja[:, ox:ox + W_] = sub; al[:, ox:ox + W_] = M
  return hoja, al, W_, H_, N


def caminante_monje(alto=40, rumbo='e'):
  """(AAA) El caminante: el monje de la vela de las películas (cine_monje, caminar, 16 cuadros horneados por el motor),
  achicado a la escena y llevado a la paleta con el canto de luna; la llama de la vela queda viva y le enciende el canto
  de su lado. Devuelve la hoja (los cuadros en fila, todos con los pies en el mismo punto)."""
  A = os.path.join(AQUI, '..', '..', 'public', 'assets')
  man = json.load(open(os.path.join(A, 'manifiesto.json')))
  frs = man['m'][f'cine_monje/caminar/{rumbo}']
  k = alto / max(f[4] for f in frs)
  izq = max(f[5] for f in frs); der = max(f[3] - f[5] for f in frs); arr = max(f[6] for f in frs); aba = max(f[4] - f[6] for f in frs)
  PW, PH = izq + der + 8, arr + aba + 8
  cuadros = []
  for f in frs:
    im = Image.open(os.path.join(A, man['atlas'][f[0]][0])).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    q = np.zeros((PH, PW, 4), np.float32); ox, oy = 4 + izq - f[5], 4 + arr - f[6]
    src = np.asarray(im).astype(np.float32) / 255
    q[oy:oy + f[4], ox:ox + f[3]] = src
    yy0 = np.arange(f[4])[:, None] / f[4]
    llama = ((src[..., 0] > 0.88) & (src[..., 1] > 0.7) & (src[..., 2] < 0.62) & (src[..., 3] > 0.5) & (yy0 < 0.62)).astype(np.float32)
    lq = np.zeros((PH, PW), np.float32); lq[oy:oy + f[4], ox:ox + f[3]] = llama
    q[..., :3] *= q[..., 3:4]
    r, kx, ky = _achica(q, k)
    l2 = np.asarray(Image.fromarray(lq, 'F').resize((r.shape[1], r.shape[0]), Image.BOX))
    rgb, m = _a_pixel(r, (-0.75, -0.65))
    ys_, xs_ = np.nonzero(l2 > 0.08)
    if len(xs_):
      fx, fy = xs_.mean(), ys_.mean()
      yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]].astype(np.float32)
      cerca = np.hypot(xx - fx, (yy - fy) * 0.8)
      mm = m > 0.5
      bD = mm & ~np.roll(mm, -1, 1)
      calido = mm & (cerca < 9) & (bD | (cerca < 3.5))
      rgb[calido] = PAL[FUEGO[2]]
      rgb[mm & bD & (cerca < 5)] = PAL[FUEGO[3]]
      for dy_ in range(-2, 1):
        yy_ = int(round(fy)) + dy_; xx_ = int(round(fx))
        if 0 <= yy_ < rgb.shape[0] and 0 <= xx_ < rgb.shape[1]: rgb[yy_, xx_] = PAL[FUEGO[6] if dy_ == -1 else FUEGO[5]]; m[yy_, xx_] = 1
      llama_pt = [float(fx), float(fy)]
    else: llama_pt = None
    cuadros.append((rgb, m, llama_pt))
  w, h = max(c[0].shape[1] for c in cuadros), max(c[0].shape[0] for c in cuadros)
  hoja = np.zeros((h, w * len(cuadros), 3), np.float32); al = np.zeros((h, w * len(cuadros)), np.float32); llamas = []
  for i, (rgb, m, lp) in enumerate(cuadros):
    hoja[:rgb.shape[0], i * w:i * w + rgb.shape[1]] = rgb; al[:m.shape[0], i * w:i * w + m.shape[1]] = m
    llamas.append([round(lp[0], 1), round(lp[1], 1)] if lp else None)
  # los pies: el ancla achicada
  pie = [round((4 + izq) * k, 1), round((4 + arr) * k, 1)]
  return hoja, al, w, h, len(cuadros), pie, llamas


def rayos():
  """Los rayos que bajan del claro del sol hacia la derecha y abajo: franjas a trama que se abren en abanico."""
  sx, sy = dv(*SOL)
  ang = np.arctan2(ys - sy, xs - sx)
  d = np.hypot(xs - sx, ys - sy)
  f = fbm2(ang[..., None][..., 0] * 260, np.zeros_like(ang), 18, 909, 3, 1.0)
  haz = sat((f - 0.5) * 3.2) * sat((ang - 0.25) / 0.25) * sat((1.25 - ang) / 0.3)
  k = haz * sat(d / 60) * np.exp(-d / 520) * 0.9
  rgb = cuantizar(np.array([150, 138, 104])[None, None, :] * np.ones((SH, SW, 1)), 4, GRIS + OCRE)
  return rgb, alfa_trama(sat(k), 4)


def main():
  import time; t0 = time.time()
  def av(s): print(f'{time.time() - t0:5.1f}s', s, flush=True)
  av('cielo'); guardar('cielo.png', cielo())
  lu, lua = luna_disco(); guardar('luna.png', lu, lua)
  g, ga = grieta_luz(); guardar('grieta_luz.png', g, ga)
  g, ga = grieta_linea(); guardar('grieta.png', g, ga)
  av('gas alto'); n, na = gas(101, -200, 250, 120, 0.6, 3.2, (8, 9, 12), (172, 178, 188), 1.15, 0.45); guardar('gas_alto.png', n, na)
  av('montes'); mo, ma = montes(); guardar('montes.png', mo, ma)
  pu, pua, mol = pueblo(); guardar('pueblo.png', pu, pua)
  mw, mh = mol[0][0].shape[1], mol[0][0].shape[0]
  guardar('molino.png', np.concatenate([m[0] for m in mol], 1), np.concatenate([m[1] for m in mol], 1))
  av('gas bajo'); n, na = gas(202, 230, 420, 70, 0.5, 3.8, (15, 16, 19), (118, 124, 132), 0.9, 0.3, 0.92); guardar('gas_bajo.png', n, na)
  av('niebla'); n, na = gas(303, 380, 470, 40, 0.5, 5.0, (42, 45, 50), (92, 97, 104), 0.7, 0.0, 0.75); guardar('niebla.png', n, na)
  av('catedral'); c, ca, v, va, hl, ha, m, tie = catedral()
  guardar('catedral.png', c, ca); guardar('catedral_vidrios.png', v, va); guardar('catedral_halo.png', hl, ha)
  co, coa = colina(m, tie); guardar('colina.png', co, coa)
  av('niebla cerca'); n, na = gas(404, 430, 520, 30, 0.48, 6.0, (34, 36, 40), (80, 84, 90), 0.6, 0.0, 0.8); guardar('niebla_cerca.png', n, na)
  av('frente'); fr, fa, top, rx, ar, aa = frente(); guardar('frente.png', fr, fa); guardar('arbol.png', ar, aa)
  av('nieblas bajas'); n, na = gas(505, 424, 452, 14, 0.5, 7.0, (52, 56, 62), (96, 102, 110), 0.6, 0.0, 0.6); guardar('niebla_pueblo.png', n, na)
  n, na = gas(606, 488, 560, 22, 0.46, 7.5, (30, 32, 36), (74, 78, 86), 0.6, 0.0, 0.5); guardar('niebla_suelo.png', n, na)
  # los ahorcados: los de pixel2 tal cual (el árbol es el mismo), corridos lo que bajó la escena
  vieja = json.load(open(os.path.join(VIEJA, 'escena.json')))
  colgados = []
  for c_ in vieja['colgados']:
    Image.open(os.path.join(VIEJA, c_['archivo'])).save(os.path.join(SAL, c_['archivo']), optimize=True)
    colgados.append({**c_, 'y': c_['y'] + (OY - vieja['vista'][1])})
  (up, upa), (uv, uva) = urracas(); guardar('urraca.png', up, upa); guardar('urraca_vuelo.png', uv, uva)
  av('caminante'); cm, cma, cw, ch, cn, pie, llamas = caminante_monje(); guardar('caminante.png', cm, cma)
  perchas = []
  for x in (104, 164, 232, 300):
    sx = x + OX
    if sx in rx: perchas.append([sx, rx[sx] - 15, 1 if x % 2 else -1, 1])
  for (cx, alto) in [(250, 30), (868, 40)]:
    perchas.append([cx + OX - 5, int(top[cx + OX]) + 3 - alto - 15, 1, 0])
  cat = dv(*CAT)
  # lo que se ve de la catedral (sin la tierra), en la escena: la cámara la encuadra entera
  cA = (ca > 0.5); cy_, cx_ = np.nonzero(cA)
  vis = [int(cat[0] + cx_.min()), int(cat[1] + cy_.min()), int(cat[0] + cx_.max() + 1), int(cat[1] + cy_.max() + 1)]
  # lo alto (las torres, sin la escalinata): el título lo esquiva
  alto_ = cy_ < cy_.min() + (cy_.max() - cy_.min()) * 0.62
  vis += [int(cat[0] + cx_[alto_].min()), int(cat[1] + cy_.min() + (cy_.max() - cy_.min()) * 0.62)]
  pta = [cat[0] + m['puerta'][0], cat[1] + m['puerta'][1]]
  # el camino del caminante: la cresta del primer plano, de la izquierda hasta donde baja hacia la catedral
  cx0, cx1 = 330 + OX, 900 + OX
  esc = {
    'w': SW, 'h': SH, 'vista': [OX, OY, VW, VH], 'aaa': 1, 'horizonte': 360 + OY,
    'foco': [OX + VW // 2, OY + VH // 2, OX + 760],
    'catedral': {'x': cat[0], 'y': cat[1], 'w': m['w'], 'h': m['h'], 'puerta': pta, 'vis': vis},
    'luna': {'archivo': 'luna.png', 'r': LUNA_R},
    'arbol': {'tronco': ARBOL[0] + OX, 'pie': ARBOL[1] + OY},
    'rosa': [pta[0] + 4, pta[1] - 106], 'brasa': [list(dv(840, 110)), [pta[0] + 132, pta[1] - 120]],
    'humo': [pta[0] + 132, pta[1] - 136],
    'colgados': colgados,
    'molino': {'x': 606 + OX - mw // 2, 'y': 444 + OY - mh, 'w': mw, 'h': mh, 'n': 6},
    'perchas': perchas,
    'caminante': {'archivo': 'caminante.png', 'w': cw, 'h': ch, 'n': cn, 'pie': pie, 'llamas': llamas, 'x0': cx0, 'suelo': [int(top[x]) for x in range(cx0, cx1)]},
    'capas': [
      {'archivo': 'cielo.png', 'par': 0.02, 'id': 'cielo'},
      {'archivo': 'gas_alto.png', 'par': 0.05, 'deriva': -3.0, 'id': 'gas_alto'},
      {'archivo': 'montes.png', 'par': 0.1, 'id': 'montes'},
      {'archivo': 'gas_bajo.png', 'par': 0.11, 'deriva': -6.0},
      {'archivo': 'niebla.png', 'par': 0.115, 'deriva': 4.0},
      {'archivo': 'pueblo.png', 'par': 0.12, 'id': 'pueblo'},
      {'archivo': 'niebla_pueblo.png', 'par': 0.14, 'deriva': 5.0},
      {'archivo': 'grieta_luz.png', 'par': 0.3, 'sumar': True, 'id': 'grieta'},
      {'archivo': 'grieta.png', 'par': 0.3},
      {'archivo': 'colina.png', 'par': 0.3, 'id': 'colina'},
      {'archivo': 'catedral.png', 'par': 0.3, 'x': cat[0], 'y': cat[1], 'id': 'catedral'},
      {'archivo': 'catedral_halo.png', 'par': 0.3, 'x': cat[0], 'y': cat[1], 'sumar': True, 'id': 'halo'},
      {'archivo': 'catedral_vidrios.png', 'par': 0.3, 'x': cat[0], 'y': cat[1], 'sumar': True, 'id': 'vidrios'},
      {'archivo': 'niebla_cerca.png', 'par': 0.45, 'deriva': 9.0, 'id': 'niebla_media'},
      {'archivo': 'frente.png', 'par': 1.0, 'id': 'frente'},
      {'archivo': 'arbol.png', 'par': 1.0, 'id': 'arbol', 'grupo': 'arbol'},
      {'archivo': 'niebla_suelo.png', 'par': 1.15, 'deriva': 11.0, 'id': 'niebla_suelo'},
    ],
  }
  for c in esc['capas']:
    ruta = os.path.join(SAL, c['archivo']); im = Image.open(ruta)
    if im.mode != 'RGBA': continue
    a = np.asarray(im)[..., 3]; filas = np.where(a.max(1) > 0)[0]; cols = np.where(a.max(0) > 0)[0]
    if not len(filas): continue
    y0, y1 = int(filas[0]), int(filas[-1]) + 1
    x0, x1 = (0, im.width) if c.get('deriva') else (int(cols[0]), int(cols[-1]) + 1)
    if (y0, y1, x0, x1) == (0, im.height, 0, im.width): continue
    im.crop((x0, y0, x1, y1)).save(ruta, optimize=True)
    c['x'] = c.get('x', 0) + x0; c['y'] = c.get('y', 0) + y0
  json.dump(esc, open(os.path.join(SAL, 'escena.json'), 'w'))
  av('listo')


if __name__ == '__main__':
  if SOLO == 'caminante':
    cm, cma, cw, ch, cn, pie, llamas = caminante_monje(); guardar('caminante.png', cm, cma)
    e = json.load(open(os.path.join(SAL, 'escena.json'))); e['caminante'].update({'w': cw, 'h': ch, 'n': cn, 'pie': pie, 'llamas': llamas})
    json.dump(e, open(os.path.join(SAL, 'escena.json'), 'w'))
  else: main()
