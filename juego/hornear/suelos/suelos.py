"""Los suelos del juego, esculpidos con taller.py. Cada funcion devuelve (Suelo, opciones). El color de cada zona es el de siempre (las
rampas de MATERIALES, copiadas en rampas.json, y las de RAMPAS para lo nuevo): cambia la forma, el volumen y la mugre.
Uso: python3 suelos.py lamina <salida.png> <id,id,...>   |   python3 suelos.py hornear [id,id,...]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import *
AQUI = os.path.dirname(os.path.abspath(__file__))
RAMPAS = {
  'musgo_v': ['#10130b', '#1b2013', '#29301d', '#3a4429', '#4e5a37', '#667349', '#7f8b5c'],
  'pasto_v': ['#0d120a', '#182012', '#26311b', '#374526', '#4b5b33', '#637443', '#7f8e58'],
  'paja_v': ['#1c160c', '#2f2614', '#463a20', '#5f4f2f', '#7a6741', '#958056', '#af9a6e'],
  'par_seco': ['#1b1811', '#2a261a', '#3b3526', '#4d4734', '#625a43', '#776e54', '#8d8367'],
  'par_verde': ['#151a10', '#222a19', '#323c24', '#444f31', '#586440', '#6e7a52'],
  'par_tierra': ['#130f0b', '#201913', '#30261c', '#413427', '#544534', '#695742', '#7e6a52'],
  'par_barro': ['#0a0806', '#130f0b', '#1e1811', '#2a2219', '#382e22', '#483c2e'],
  'charco': ['#05070a', '#0b0f14', '#131a21', '#1f2932', '#32404b', '#4f616e', '#7a8d99'],
  'grava': ['#1a1815', '#2c2925', '#413d37', '#59544c', '#736d63', '#8f887c', '#a9a294'],
  'hoja_parda': ['#120b06', '#22150b', '#352212', '#4b311a', '#634326', '#7c5734', '#966e47'],
  'hoja_roja': ['#150906', '#26110a', '#3a1c10', '#502a18', '#673a22', '#7e4d30', '#956342'],
  'hoja_verde': ['#0b1108', '#162010', '#243219', '#354724', '#495d31', '#607441', '#7a8c55'],
  'hueso_v': ['#221c14', '#3a3226', '#574c3a', '#776a52', '#978a6d', '#b5a98a', '#cfc5a8'],
  'sangre_v': ['#0e0202', '#1c0404', '#2d0706', '#410b09', '#58110d', '#711a13'],
  'nieve_v': ['#5b6675', '#76828f', '#919ca8', '#aab4bd', '#c1c9d0', '#d6dce0', '#ebeef0'],
  'piedra_fria': ['#171716', '#282827', '#3a3b3b', '#4f5150', '#666967', '#80837f', '#9b9d97'],
  'piedra_verdin': ['#151712', '#25281f', '#373c2e', '#4c5240', '#636a54', '#7c836b', '#979c84'],
  'pizarra_v': ['#0d0f13', '#171a20', '#232830', '#323841', '#434a54', '#565e69', '#6c7580'],
}
_R = None
sys.modules.setdefault('suelos', sys.modules[__name__])
def rampa(n):
    global _R
    if n in RAMPAS: return {'rampa': RAMPAS[n]}
    if _R is None: _R = json.load(open(AQUI + '/rampas.json'))
    return _R[n]
def tuerce(a=3.0, c=26, b=0.9, d=90, sem=3): return X + (fbm(c, sem, 3) - .5) * a * 2 + (ruido(d, sem + 5) - .5) * b * 2, Y + (fbm(c, sem + 1, 3) - .5) * a * 2 + (ruido(d, sem + 6) - .5) * b * 2

# ------------------------------------------------------------------ oficios
def piedra(s, r, mats, sem, j=0.6, jv=0.5, bisel=2.4, alto=2.4, chip=6.0, chipc=48, inc=0.045, hund=1.1, rug=1.0, grano=0.25, pic=0.5, grieta=0.22, taz=0.15, base=0.5, falta=0.0, mancha=0.12):
    """Las piezas de un reparto: canto gastado y mellado, cada una con su tono, su nivel y su caida; algunas partidas y algunas que faltan."""
    s.rep = r; g = fbm(10, sem + 1, 3); e = r.e - np.maximum(0, ruido(chipc, sem + 2) - 0.56) * chip * (0.35 + rnd(r.id, sem + 3)); jj = j + jv * rnd(r.id, sem + 4); den = (e > jj) & (rnd(r.id, sem + 5) >= falta)
    H = paso(jj, jj + bisel * (0.7 + 0.6 * g), e) * alto + ((rnd(r.id, sem + 6) - .5) * r.dx + (rnd(r.id, sem + 7) - .5) * r.dy) * inc + (rnd(r.id, sem + 8) - .5) * hund + (fbm(64, sem + 9, 3) - .5) * rug + (ruido(200, sem + 10) - .5) * grano - np.maximum(0, ruido(130, sem + 11) - 0.70) * 3.6 * pic
    if grieta:
        a = rnd(r.id, sem + 12) * 6.283; l = np.abs(r.dx * np.cos(a) + r.dy * np.sin(a) + (fbm(40, sem + 13, 3) - .5) * 9); q = rnd(r.id, sem + 14) < grieta; H = H - np.where(q, paso(0.7, 0, l) * 1.6, 0)
        b = a + 1.2 + rnd(r.id, sem + 15); l2 = np.abs(r.dx * np.cos(b) + r.dy * np.sin(b) + (fbm(40, sem + 16, 3) - .5) * 9); H = H - np.where(q & (rnd(r.id, sem + 17) < 0.45) & (r.dx * np.cos(a) + r.dy * np.sin(a) > 0), paso(0.6, 0, l2) * 1.3, 0)
    t = base + (rnd(r.id, sem + 18) - .5) * taz * 2 + (g - .5) * mancha + (fbm(40, sem + 19, 3) - .5) * mancha; ac = np.cumsum([m[1] for m in mats]); ac = ac / ac[-1]; q = rnd(r.id, sem + 20); m = np.zeros(r.id.shape, np.uint8)
    for k in range(len(mats) - 1, -1, -1): m = np.where(q <= ac[k], mats[k][0], m)
    s.pon(den, m, H, t); return den, e, jj
def tierra(s, q, mat, sem, base=0.42, prof=-0.7, h=1.0, taz=0.3, terron=0.0):
    """Tierra suelta: grumos de varios tamanos."""
    f = fbm(80, sem, 3); g = fbm(18, sem + 3, 3); H = prof + (f - .5) * 1.6 * h + (g - .5) * 2.0 * h; t = base + (f - .5) * taz + (g - .5) * 0.18
    if terron:
        r = voronoi(puntos(54, sem + 7, 0, 1.0), *tuerce(1.2, 60, 0.4, 150, sem + 9)); k = (rnd(r.id, sem + 8) < terron); z = paso(0.1, 1.5, r.e) * (0.5 + 1.3 * rnd(r.id, sem + 11)); H = H + np.where(k, z, 0); t = t + np.where(k & (r.e > 0.3), (rnd(r.id, sem + 12) - .5) * 0.16 + 0.03, 0)
    s.pon(q, mat, H, t)
def peludo(s, q, mat, sem, base=0.5, h=0.9, taz=0.36, encima=0.4):
    """Musgo y liquen: pelusa fina encima de lo que haya."""
    n = ruido(200, sem); m = ruido(110, sem + 1); s.pon(q, mat, s.alto + encima + (n * 0.6 + m * 0.4) * h, base + (n - .5) * taz + (m - .5) * taz * 0.7)
def cascajo(s, n, mats, sem, tam=(0.6, 1.7), donde=None, tono0=0.46, g=0.75, az=0.26): sellar(s.alto, s.tono, s.mat, n, sem, tam, f_guijarro, mats, g, donde, az, tono0=tono0)
def rizos(sem, lam=12.0, dir=(0.42, 1.0), tuerza=9.0, filo=0.74, cel=5):
    """Rizos del viento: subida larga y caida corta, con la cresta que se quiebra y se une."""
    k = np.array(dir) / np.hypot(*dir); nx, ny = int(round(k[0] * T / lam)), int(round(k[1] * T / lam)); f = (X * nx + Y * ny) / T + (fbm(cel, sem, 3) - .5) * tuerza * 0.42 + (fbm(cel * 5, sem + 1, 2) - .5) * 0.5; f = f - np.floor(f); return np.where(f < filo, (f / filo) ** 1.25, ((1 - f) / (1 - filo)) ** 0.8), f
def fin(s, **k): return s, k

# ------------------------------------------------------------------ acto 1 y lo comun
def lajas(mats=('piedra_bloques', 'tierra', 'piedra_fria', 'musgo_v'), sem=11, musgo=0.62, **k):
    """Cripta: sillares gastados de tamanos dispares, encajados."""
    s = Suelo(list(mats), True); x, y = tuerce(1.7, 26, 0.5, 90, sem); r = losas_azar(sem, 16, ((3, 2, 4), (2, 3, 3), (2, 2, 6), (2, 1, 4), (1, 2, 3), (3, 3, 1)), x, y, 2.4)
    o = dict(j=0.55, jv=0.5, bisel=3.0, alto=2.6, inc=0.03, hund=1.2, taz=0.12, falta=0.02); o.update(k); tierra(s, np.ones((N, N), bool), 1, sem + 40, 0.34, -0.9); den, e, jj = piedra(s, r, [(0, 7), (2, 2)], sem, **o)
    cascajo(s, 420, [0, 2, 1], sem + 50, (0.7, 1.9), np.where(den, 0.03, 1.0)); q = paso(musgo, musgo + 0.12, fbm(7, sem + 60, 3)) * paso(5.0, 0.0, e) + (ruido(110, sem + 61) - .5) * 0.5 > 0.45; peludo(s, q, 3, sem + 62); return fin(s)
def lajas_musgo():
    """Camposanto y calles de Ysmeral: piedra irregular con el pasto metido en las juntas."""
    s = Suelo(['piedra_gris', 'tierra', 'piedra_fria', 'musgo_v', 'pasto_v', 'piedra_verdin'], True); x, y = tuerce(2.2, 26, 0.6, 80, 131); r = voronoi(puntos(11, 137, 2, 1.25), x, y); tierra(s, np.ones((N, N), bool), 1, 171, 0.36, -0.9); den, e, jj = piedra(s, r, [(0, 6), (2, 4), (5, 2)], 131, j=0.9, jv=0.9, bisel=3.4, alto=3.0, chip=5, inc=0.05, hund=1.4, taz=0.12, grieta=0.18)
    cascajo(s, 500, [0, 1, 2], 181, (0.6, 1.7), np.where(den, 0.03, 1.0)); q = paso(0.44, 0.66, fbm(6, 191, 3)) * paso(9.0, 0.0, e + (fbm(30, 194, 3) - .5) * 9) + (ruido(110, 192) - .5) * 0.5 > 0.36; peludo(s, q, 3, 193); hier = paso(1.4, 0.2, r.e - jj * 0.4) * paso(0.36, 0.6, fbm(8, 195, 3)); return fin(s, briznas=[(1500, 196, (3, 7), [4, 4, 3], hier)])
def empedrado():
    """Camino de cantos rodados: bombeados, hundidos de a grupos, con tierra apretada entre ellos."""
    s = Suelo(['piedra', 'par_tierra', 'piedra_fria', 'musgo_v', 'pasto_v'], True); x, y = tuerce(1.0, 26, 0.5, 90, 201); r = voronoi(puntos(17, 203, 2, 1.1), x, y); tierra(s, np.ones((N, N), bool), 1, 211, 0.4, -0.5); s.rep = r; g = fbm(9, 212, 3); jj = 1.0 + 0.7 * rnd(r.id, 213); e = r.e - np.maximum(0, ruido(60, 214) - .6) * 4; den = (e > jj) & (rnd(r.id, 215) > 0.05)
    d = clamp((e - jj) / 5.2); H = np.sqrt(1 - (1 - d) ** 2) * 3.4 - (1 - g) * 2.0 + (rnd(r.id, 216) - .5) * 1.4 + (fbm(70, 217, 3) - .5) * 0.8 + (ruido(200, 218) - .5) * 0.22; t = 0.47 + (rnd(r.id, 219) - .5) * 0.24 + (fbm(30, 220, 3) - .5) * 0.14; s.pon(den & (H > s.alto - 0.3), np.where(rnd(r.id, 221) > 0.7, 2, 0), H, t)
    cascajo(s, 700, [0, 1, 2], 222, (0.5, 1.4), np.where(den, 0.02, 1.0)); q = paso(0.52, 0.7, fbm(7, 223, 3)) * paso(4, 0, e) + (ruido(110, 224) - .5) * .5 > .42; peludo(s, q, 3, 225); return fin(s, briznas=[(700, 226, (3, 6), [4, 3], paso(1.6, 0.4, e) * paso(0.5, 0.7, fbm(7, 227, 3)))])
def baldosa_catedral():
    """La nave: damero de marmol gastado por mil anos de rodillas, con vetas, esquinas rotas y las que faltan."""
    s = Suelo(['marmol', 'marmol_negro', 'tierra', 'negro', 'grava'], True); x, y = tuerce(0.5, 30, 0.25, 90, 301); r = reja(20, x, y, 0.8); tierra(s, np.ones((N, N), bool), 2, 311, 0.34, -1.1); cl = (r.i + r.j) % 2 == 0; s.rep = r; g = fbm(7, 312, 3)
    esq = np.maximum(0, np.hypot(np.abs(r.dx) - 10, np.abs(r.dy) - 10) * -1 + 5.5 * (rnd(r.id * 4 + (r.dx > 0) + 2 * (r.dy > 0), 313) > 0.90)); e = r.e - np.maximum(0, ruido(70, 314) - .6) * 5 - esq * (0.6 + 0.8 * ruido(60, 315)); falta = rnd(r.id, 316) < 0.025; den = (e > 0.42) & ~falta
    H = paso(.42, 1.7, e) * 1.5 + ((rnd(r.id, 317) - .5) * r.dx + (rnd(r.id, 318) - .5) * r.dy) * .03 + (rnd(r.id, 319) - .5) * .6 + (fbm(50, 320, 2) - .5) * .35; veta = paso(.93, 1.0, cresta(9, 321, 3, x=x + r.id % 7 * 31, y=y + r.id % 5 * 47)); a = rnd(r.id, 322) * 6.283; l = np.abs(r.dx * np.cos(a) + r.dy * np.sin(a) + (fbm(40, 323, 3) - .5) * 8); gr = rnd(r.id, 324) < .2; H = H - np.where(gr, paso(.6, 0, l) * 1.3, 0)
    t = np.where(cl, .56, .50) + (rnd(r.id, 325) - .5) * .15 + (g - .5) * .20 + (fbm(26, 326, 3) - .5) * .12 + np.where(cl, -veta * .16, veta * .2) - paso(.55, .8, fbm(5, 327, 3)) * .10; s.pon(den, np.where(cl, 0, 1), H, t); cascajo(s, 260, [0, 1, 4], 328, (.6, 2.2), np.where(den, .03, 1.0), .5); sellar(s.alto, s.tono, s.mat, 60, 329, (1.5, 3.5), f_astilla, [0, 1], .5, None, .2, tono0=.55); return fin(s)
def suelo_tierra(sem=401, mat='par_tierra', huella=False):
    s = Suelo([mat, 'grava', 'pasto_v', 'hoja_parda']); tierra(s, np.ones((N, N), bool), 0, sem, .47, 0, 1.0, .26, .22); cascajo(s, 1100, [1, 0, 1], sem + 20, (.5, 1.9), None, .46); cascajo(s, 70, [1], sem + 21, (2.0, 3.6), None, .46, .6)
    if huella:
        for c, sm in ((112, 1), (208, 2)): d = np.abs(envuelve(Y - c - (fbm(4, sem + 30 + sm, 2) - .5) * 26)); s.alto = s.alto - paso(9, 3, d) * 1.8 + paso(5, 0, np.abs(d - 10)) * .9; s.tono = s.tono + paso(8, 2, d) * .05
    sellar(s.alto, s.tono, s.mat, 60, sem + 22, (4, 9), f_rama, [3], .10, None, .2, tono0=.42); return fin(s, briznas=[(260, sem + 23, (3, 6), [2], paso(.6, .75, fbm(7, sem + 24, 3)))])
def pasto():
    s = Suelo(['pasto_v', 'par_tierra', 'grava', 'musgo_v', 'paja_v']); tierra(s, np.ones((N, N), bool), 1, 431, .40, 0, 1.0, .25, .4); cal = fbm(5, 433, 4); q = cal + (ruido(60, 434) - .5) * .22 > .40; s.pon(q, 3, s.alto + .8 + fbm(50, 435, 2), .38 + (fbm(30, 436, 3) - .5) * .4); cascajo(s, 300, [2], 437, (.6, 2.0), np.where(q, .1, 1.0)); return fin(s, briznas=[(7800, 438, (4, 8), [0, 0, 0, 3], paso(.36, .52, cal)), (900, 439, (5, 9), [4, 0], paso(.5, .66, fbm(9, 440, 3)) * paso(.38, .5, cal))])
def pasto_seco():
    s = Suelo(['paja_v', 'par_tierra', 'grava', 'par_verde', 'hoja_parda']); tierra(s, np.ones((N, N), bool), 1, 451, .42, 0, 1.0, .25, .5); cal = fbm(5, 453, 4); q = cal + (ruido(60, 454) - .5) * .2 > .43; s.pon(q, 0, s.alto + .6 + fbm(50, 455, 2) * .8, .26 + (fbm(40, 456, 3) - .5) * .3); cascajo(s, 420, [2], 457, (.6, 2.0), np.where(q, .15, 1.0)); return fin(s, briznas=[(6200, 458, (3, 7), [0, 0, 0, 3], paso(.38, .54, cal)), (300, 459, (2, 5), [4], None)])
def par_seco():
    s = Suelo(['par_seco', 'par_tierra', 'grava', 'par_verde', 'hoja_parda']); tierra(s, np.ones((N, N), bool), 1, 471, .40, 0, 1.0, .25, .5); cal = fbm(6, 473, 4); s.pon(cal + (ruido(60, 474) - .5) * .25 > .36, 0, s.alto + .6 + fbm(50, 475, 2) * .8, .30 + (fbm(40, 476, 3) - .5) * .3); cascajo(s, 420, [2], 477, (.6, 2.0), None); sellar(s.alto, s.tono, s.mat, 40, 478, (4, 8), f_rama, [4], .1, None, .2, tono0=.4); return fin(s, briznas=[(6400, 479, (3, 7), [0, 0, 0, 0, 3], paso(.30, .46, cal)), (700, 480, (4, 8), [3], paso(.58, .72, fbm(8, 481, 3)))])
def par_tierra():
    s, k = suelo_tierra(501); s.mats[2] = 'par_seco'; return s, k
def par_barro():
    """Barro del paramo: revuelto, con huellas llenas de agua."""
    s = Suelo(['par_barro', 'charco', 'grava', 'par_seco', 'par_tierra']); f = fbm(9, 521, 4); g = cresta(20, 522, 3); H = (f - .5) * 6 + (g - .5) * 2.2 + (fbm(90, 523, 2) - .5) * .8; s.alto = H; s.tono = .46 + (f - .5) * .2 + (g - .5) * .1; niv = -.55; ag = H < niv; prof = clamp((niv - H) / 2.2); ola = ruido((60, 24), 524)
    s.pon(ag, 1, np.full((N, N), niv, np.float32), .30 - prof * .12 + paso(.62, .8, ola) * .26 + paso(.5, .7, fbm(6, 525, 2)) * .14); s.tono = np.where(~ag & (H < niv + .7), s.tono - .10, s.tono); cascajo(s, 320, [2, 4], 526, (.6, 1.8), np.where(ag, .05, 1.0), .44); return fin(s, briznas=[(420, 527, (3, 7), [3], np.where(ag, 0, 1) * paso(.55, .7, fbm(9, 528, 3)))], sombra=.8)
def cueva(mats=('roca', 'grava', 'par_tierra'), sem=551, base=.46, h=1.0, n=900):
    """Roca viva pisada: lajas que asoman, escalones chicos y cascajo en lo hondo."""
    s = Suelo(list(mats)); x, y = tuerce(5, 14, 1.4, 60, sem); a = voronoi(puntos(13, sem + 1, 1, 1.3), x, y); esc = np.floor(fbm(6, sem + 2, 4, x=x, y=y) * 7); H = esc * .9 * h + paso(0, 2.2, a.e) * 1.3 * h + ((rnd(a.id, 3) - .5) * a.dx + (rnd(a.id, 4) - .5) * a.dy) * .07 * h + (fbm(40, sem + 3, 4) - .5) * 3.0 * h + (ruido(200, sem + 4) - .5) * .3; s.alto = H.astype(np.float32); s.tono = base + (rnd(a.id, 5) - .5) * .12 + (fbm(12, sem + 5, 3) - .5) * .22; hondo = borroso(H, 6) - H; q = hondo + (fbm(40, sem + 6, 2) - .5) * 1.6 > .55 * h; tq = s.alto.copy(); tierra(s, q, 2 if len(mats) > 2 else 0, sem + 7, .42, 0, .8); s.alto = np.where(q, tq + (s.alto) * .35, s.alto); cascajo(s, n, [0, 1, 1], sem + 8, (.6, 2.3), np.where(q, 1.0, .35), .46); cascajo(s, 60, [0, 1], sem + 9, (2.4, 4.4), None, .48, .7); return fin(s)
def madera(mats=('madera', 'negro', 'madera_vieja', 'hierro_oxido'), sem=601, anchos=(12, 14, 16), largos=(50, 110), gastada=1.0, base=.48, musgo=None):
    """Tablas: veta larga, nudos, clavos, el canto comido y alguna floja."""
    s = Suelo(list(mats), True); x, y = X + (ruido(40, sem) - .5) * .5, Y + (ruido(40, sem + 1) - .5) * .5; r = hiladas(sem, anchos, largos, x, y, .5); s.rep = r; s.pon(np.ones((N, N), bool), 1, -2.5 + 0 * X, .3 + 0 * X); e = r.e - np.maximum(0, ruido((30, 80), sem + 2) - .62) * 6 * gastada; den = e > .38
    v = fbm((14, 150), sem + 3, 3, x=X + rnd(r.id, 6) * 170, y=Y + (fbm((10, 40), sem + 4, 2) - .5) * 6); nudo = np.zeros((N, N), np.float32)
    k = rnd(r.id, 7) < .45; nx = (rnd(r.id, 8) - .5) * 50; ny = (rnd(r.id, 9) - .5) * 5; d = np.hypot((r.dx + nx) * .55, r.dy + ny); nudo = np.where(k, paso(3.2, .3, d), 0); an = np.sin(d * 3.4) * paso(9, 1, d) * k
    H = paso(.38, 1.5, e) * 1.5 + (rnd(r.id, 10) - .5) * 1.1 + (v - .5) * 1.5 * gastada + an * .16 - nudo * .5 + r.dx * (rnd(r.id, 11) - .5) * .02; t = base + (rnd(r.id, 12) - .5) * .22 + (v - .5) * .34 - nudo * .16 + (fbm(8, sem + 5, 3) - .5) * .16; m = np.where(rnd(r.id, 13) > .72, 2, 0); s.pon(den, m, H, t)
    q = (np.hypot(np.abs(r.dy) - 3.4, r.lx - 3.0) < .85) & den; s.pon(q, 3, H + .5, .46 + 0 * X); s.tono = np.where((np.hypot(np.abs(r.dy) - 3.4, r.lx - 3.0) < 1.7) & den & ~q, s.tono - .12, s.tono).astype(np.float32)
    if musgo: q = paso(.56, .7, fbm(7, sem + 20, 3)) * paso(5, 0, e) + (ruido(110, sem + 21) - .5) * .5 > .4; peludo(s, q, mats.index(musgo), sem + 22)
    return fin(s)
def arena(mat='arena', sem=651, lam=11, amp=1.5, base=.54, extra=('grava', 'hueso_v'), dir=(.42, 1.0), liso=.42, n=170):
    s = Suelo([mat, *extra]); z, f = rizos(sem, lam, dir); w = paso(liso - .12, liso + .14, fbm(4, sem + 3, 3)); g = fbm(5, sem + 4, 4); H = z * amp * w + (g - .5) * 5 + (ruido(210, sem + 5) - .5) * .16; s.alto = H.astype(np.float32); s.tono = base + (g - .5) * .16 + (fbm(40, sem + 6, 2) - .5) * .05 + (ruido(240, sem + 7) - .5) * .045 + (z - .5) * .06 * w - .05 * (f > .74) * w; cascajo(s, n, [1, 1, 0], sem + 8, (.5, 1.8), None, .46); return fin(s, ao=.7)
def arenisca(mat='arenisca_lisa', junta='arena', sem=701, c=20, polvo=.62, base=.5):
    """Losas de templo del desierto: hiladas parejas, comidas por el viento, con la arena que entra."""
    s = Suelo([mat, junta, 'grava', 'arenisca'], True); x, y = tuerce(.8, 26, .3, 90, sem); r = hiladas(sem + 1, (16, 20, 24), (22, 44), x, y, 1.6); tierra(s, np.ones((N, N), bool), 1, sem + 2, .46, -.8, .7, .12); den, e, jj = piedra(s, r, [(0, 8), (3, 2)], sem, j=.5, bisel=2.6, alto=2.0, chip=7, inc=.02, hund=.7, rug=.8, taz=.10, grieta=.16, falta=.02, base=base); a = fbm(5, sem + 30, 4); q = a + (.5 - paso(0, 5, e)) * .10 + (ruido(70, sem + 31) - .5) * .06 > polvo; z, _ = rizos(sem + 32, 9); s.pon(q, 1, s.alto * .25 + 2.0 + (a - polvo) * 9 + z * .7, .54 + (a - .6) * .3 + (ruido(220, sem + 33) - .5) * .05); cascajo(s, 260, [0, 2], sem + 34, (.6, 2.0), np.where(den & ~q, .05, .7), .5); return fin(s)
def ladrillo_cloaca():
    s = Suelo(['ladrillo', 'negro', 'piedra_verdin', 'musgo_v', 'par_tierra'], True); x, y = tuerce(.8, 26, .4, 90, 751); r = hiladas(752, (10, 10), (18, 22), x, y, 1.4); tierra(s, np.ones((N, N), bool), 4, 753, .36, -.9); den, e, jj = piedra(s, r, [(0, 7), (2, 2)], 754, j=.5, bisel=2.0, alto=1.8, chip=6, inc=.04, hund=1.0, taz=.12, grieta=.12, falta=.03); q = paso(.5, .66, fbm(6, 770, 3)) * paso(7, 0, e) + (ruido(110, 771) - .5) * .5 > .36; peludo(s, q, 3, 772); return fin(s)
def nieve(sem=801, mats=('nieve_v', 'pizarra_v', 'grava', 'paja_v'), roca=.70, base=.60):
    """Nieve caida: lomas blandas, costra que se quiebra y alguna roca que asoma."""
    s = Suelo(list(mats)); g = fbm(4, sem, 4); z = fbm((6, 11), sem + 1, 3, x=X + (fbm(5, sem + 2, 2) - .5) * 60); H = (g - .5) * 13 + (z - .5) * 6 + (fbm(46, sem + 3, 2) - .5) * .5; c = fbm((8, 14), sem + 14, 4); esc = paso(.02, .0, np.abs(c - .52)) ; H = H + paso(.50, .54, c) * 1.0; s.alto = H.astype(np.float32); s.tono = base - .07 + (g - .5) * .30 + (z - .5) * .16 + (ruido(220, sem + 4) - .5) * .025
    a = voronoi(puntos(12, sem + 5, 1, 1.4), *tuerce(4, 18, 1, 60, sem + 6)); ro = fbm(5, sem + 7, 4) + (ruido(40, sem + 8) - .5) * .08; q = (ro > roca) & (a.e > .5); s.pon(q, 1, H - .8 + (ro - roca) * 26 + paso(0, 2, a.e) * 1.0 + (fbm(50, sem + 9, 3) - .5) * 1.6, .46 + (rnd(a.id, 3) - .5) * .2); br = ruido(230, sem + 10) > .87; s.tono = np.where(br & ~q, s.tono + .16, s.tono); cascajo(s, 90, [1, 2], sem + 11, (.6, 1.8), None, .4); return fin(s, ao=.8, luz=1.15, briznas=[(130, sem + 12, (3, 7), [3], paso(.6, .72, fbm(8, sem + 13, 3)))])
def hielo(sem=851, mats=('hielo_v', 'nieve_v'), base=.42, polvo=.60):
    """Hielo de lago: hondo y oscuro, con grietas blancas a distintas honduras y la nieve barrida encima."""
    s = Suelo(list(mats)); x, y = tuerce(6, 12, 1.0, 60, sem); g = fbm(5, sem + 1, 4); H = (fbm(9, sem + 2, 3) - .5) * 1.0; t = base + (g - .5) * .52 + (fbm(24, sem + 3, 3) - .5) * .12; m = np.zeros(X.shape, np.uint8)
    for n, w, k, d in ((5, .95, .34, 0), (9, .55, .2, 3), (16, .4, .10, 7)): r = voronoi(puntos(n, sem + 5 + n, 0, 1.3), x + d, y + d); q = (r.e < w * (0.35 + fbm(12, sem + 9 + n, 2))); t = np.where(q, t + k, t); H = H - np.where(q & (n < 9), .5, 0)
    bur = ruido(170, sem + 14) > .86; t = np.where(bur, t + .12, t); s.alto = H.astype(np.float32); s.tono = t.astype(np.float32); s.mat = m.astype(np.uint8); a = fbm((5, 9), sem + 15, 4); z = fbm((12, 40), sem + 16, 3)
    # (24 dic 2026: la nieve arrancaba de golpe, con su escalon y de un solo tono: parecia papel recortado encima del hielo. Ahora el viento la barre: el borde se deshace en granos, sube de a poco y lleva sus ondas)
    f = a + (z - .5) * .16; gr = ruido(230, sem + 17) * .7 + ruido(90, sem + 18) * .3; den = paso(polvo - .10, polvo + .04, f); q = gr < den * .92 + paso(.7, 1, den) * .3; ad = paso(polvo - .03, polvo + .17, f); on = cresta((16, 84), sem + 19, 3, x=X + (fbm(5, sem + 20, 2) - .5) * 70)
    s.pon(q, 1, H + .10 + ad * 3.2 + (on - .5) * 1.5 * ad, .39 + ad * .17 + (on - .55) * .26 * (.35 + ad) + (gr - .5) * .07); return fin(s, ao=.6)
def selva(sem=901, base=(.42, 'par_tierra'), hojas=(('hoja_verde', 'hoja_parda', 'hoja_roja'), 2600), musgo=.50, raiz=14):
    """Suelo de selva: hojas de a una, unas sobre otras, raices que las levantan y musgo en lo humedo."""
    s = Suelo([base[1], *hojas[0], 'musgo_v', 'a3_raiz']); tierra(s, np.ones((N, N), bool), 0, sem, base[0] - .04, 0, 1.0, .24, .4); den = paso(.28, .5, fbm(5, sem + 3, 3)); nh = len(hojas[0]); sellar(s.alto, s.tono, s.mat, hojas[1], sem + 4, (2.6, 5.0), f_hoja, list(range(1, nh + 1)) + [2, 2], .16, den, .3, .55, tono0=.45)
    for k in range(raiz):
        rng = np.random.default_rng(sem + 40 + k); a = rng.random() * 6.283; cx, cy = rng.random(2) * T; dx, dy = envuelve(X - cx), envuelve(Y - cy); u = dx * np.cos(a) + dy * np.sin(a); v = -dx * np.sin(a) + dy * np.cos(a) + np.sin(u * .09 + k) * 5 + (ruido(30, sem + 41) - .5) * 5; L = rng.uniform(26, 58); w = 2.4 * (1 - np.abs(u) / L); q = (np.abs(u) < L) & (np.abs(v) < w); z = np.sqrt(np.maximum(0, 1 - (v / np.maximum(w, .01)) ** 2)); s.pon(q & (z * w * 1.3 > .2), nh + 2, s.alto * .4 + z * w * 1.3 + .4, .44 + (fbm((60, 60), sem + 42, 2) - .5) * .3)
    q = fbm(6, sem + 60, 4) + (ruido(60, sem + 61) - .5) * .2 > musgo + .14; peludo(s, q, nh + 1, sem + 62, .44); return fin(s, briznas=[(900, sem + 63, (3, 8), [1, nh + 1], paso(.5, .66, fbm(8, sem + 64, 3)))])
def hueso(sem=951, mats=('hueso_v', 'tierra', 'a1_sangre'), n=(520, 60), base=.36):
    s = Suelo(list(mats)); tierra(s, np.ones((N, N), bool), 1, sem, base, 0, 1.0, .24, .3); sellar(s.alto, s.tono, s.mat, n[0], sem + 1, (5, 11), f_hueso, [0], .30, None, .28, .75, tono0=.44); sellar(s.alto, s.tono, s.mat, n[1], sem + 2, (6.5, 8.5), f_craneo, [0], .62, None, .2, .8, tono0=.50); sellar(s.alto, s.tono, s.mat, n[0] // 2, sem + 3, (4, 8), f_hueso, [0], .30, None, .28, .75, tono0=.46); cascajo(s, 500, [0, 1], sem + 4, (.5, 1.3), None, .46); return fin(s)
def tierra_infierno(sem=1001):
    s, k = cueva(('roca_roja', 'a1_quemado', 'roca_roja'), sem, .46, 1.15, 700); s.mats.append('hueso_v'); sellar(s.alto, s.tono, s.mat, 26, sem + 60, (4, 8), f_hueso, [3], .3, None, .2, .7, tono0=.42); sellar(s.alto, s.tono, s.mat, 7, sem + 61, (6, 8), f_craneo, [3], .6, None, .2, .7, tono0=.44); return s, k

PISOS = {'lajas': lajas, 'lajas_musgo': lajas_musgo, 'empedrado': empedrado, 'baldosa_catedral': baldosa_catedral, 'tierra': suelo_tierra, 'camino': lambda: suelo_tierra(421, 'par_tierra', True), 'pasto': pasto, 'pasto_seco': pasto_seco, 'par_seco': par_seco, 'par_tierra': par_tierra, 'par_barro': par_barro, 'cueva': cueva, 'madera': madera, 'arena': arena, 'arenisca': arenisca, 'ladrillo_cloaca': ladrillo_cloaca, 'nieve': nieve, 'hielo': hielo, 'selva': selva, 'hueso': hueso, 'tierra_infierno': tierra_infierno}

def registro():
    import suelos_actos as A; P = dict(PISOS); P.update(A.ACTOS); return P
def armar(id):
    s, k = registro()[id](); s.alto = np.asarray(s.alto, np.float32); luz = alumbrar(s.alto, k.get('luz', 1.0), k.get('ao', 1.0), k.get('sombra', 1.0), k.get('canto', 1.0)); luz = np.where(np.isin(s.mat, [i for i, m in enumerate(s.mats) if rampa(m).get('emite')]), 0, luz); p = proyectar(s, luz, k.get('nitidez', .5))
    for b in k.get('briznas', []): briznas(p, *b)
    return s, p
def _uno(id):
    try: s, p = armar(id)
    except Exception as e: import traceback; print('FALLA', id, traceback.format_exc()[-400:]); return id, np.zeros((225, 400, 3), np.uint8)
    R = {m: rampa(m) for m in s.mats}; return id, pintar(p, s.mats, R, 400, 225)
DESTINO = os.path.normpath(AQUI + '/../../public_prueba/mov/extra/suelos')
CLARO = json.load(open(AQUI + '/claridad_antes.json'))
def _parejo(id, s, p, k=1.08):
    """La claridad media queda en la del piso de antes (un pelo mas, por la sombra de contacto): cambia la forma, no la luz de la zona."""
    a = CLARO.get('par_suelo' if id.startswith('par_') else id)
    if not a: return
    if id == 'par_barro': a *= .72
    R = {m: rampa(m) for m in s.mats}; em = np.isin(p['mat'], [i for i, m in enumerate(s.mats) if rampa(m).get('emite')]); t0 = p['tono'].copy(); lo, hi = -.12, .15
    for _ in range(9):
        d = (lo + hi) / 2; p['tono'] = np.where(em, t0, t0 + d); l = float((pintar(p, s.mats, R, 640, 160)[~em] @ np.array([.2126, .7152, .0722])).mean() / 255); lo, hi = (d, hi) if l < a * k else (lo, d)
def color_medio(im, rampas):
    """El color medio de un piso ya horneado (0 a 1): rojo, verde, azul, claridad y la claridad de su quinto mas claro. Lo lee el juego para el contorno del heroe y de los monstruos (lo claro pide un canto oscuro)."""
    im = im[:AH].astype(np.float32); t = np.clip(np.round((im[..., 0] / 2 / 127 * 1.25 - .15) * 63), 0, 63).astype(int); m = np.clip(np.round(im[..., 2] / 32), 0, len(rampas) - 1).astype(int); C = np.stack(rampas)[m, t] / 255.0; L = C @ np.array([.299, .587, .114]); return [round(float(v), 3) for v in (*C.reshape(-1, 3).mean(0), L.mean(), np.percentile(L, 80))]
def _exporta(id):
    """Un piso a su textura: 640 x 160 con tono (R), alto (G) y material (B); los de piezas (dura) llevan abajo hacia donde queda el centro de su pieza
    (R, G: unidades + 128) y su numero (B). El color no va: lo pone el juego con la rampa del material."""
    from PIL import Image
    s, p = armar(id); _parejo(id, s, p); H = p['alto']; a, b = float(np.percentile(H, .4)), float(np.percentile(H, 99.6)); b = max(b, a + .5); R = np.clip(np.round((p['tono'] + .15) / 1.25 * 127), 0, 127) * 2; G = np.clip(np.round((H - a) / (b - a) * 127), 0, 127) * 2; im = np.stack([R, G, p['mat'] * 32], -1).astype(np.uint8)
    if s.dura and s.rep is not None: # (el centro de cada pieza va clavado a una grilla de 8 unidades: todos sus puntos dan el mismo y la pieza entera se queda o se va)
        jj, ii = np.mgrid[0:AH, 0:AW]; uu, vv = jj + ii / 2, jj - ii / 2; p['dx'] = np.round((uu + p['dx'] + .75) / 8) * 8 - uu; p['dy'] = np.round((vv + p['dy'] + .25) / 8) * 8 - vv
        im = np.concatenate([im, np.stack([np.clip(np.round(p['dx']) + 128, 0, 255), np.clip(np.round(p['dy']) + 128, 0, 255), np.clip(p['id'], 0, 255)], -1).astype(np.uint8)])
    f = f'{DESTINO}/{id}.webp'; Image.fromarray(im).save(f, lossless=True, quality=100, method=6); R0 = {m: rampa(m) for m in s.mats}; lum = float((pintar(p, s.mats, R0, 640, 160) @ np.array([.2126, .7152, .0722])).mean() / 255); return id, dict(m=s.mats, a=round(a, 2), b=round(b, 2), l=round(lum, 3), c=color_medio(im, [np.clip(np.round(rampa64(rampa(m)['rampa'])), 0, 255) for m in s.mats]), **({'d': 1} if im.shape[0] > AH else {})), os.path.getsize(f)
if __name__ == '__main__':
    if sys.argv[1] == 'hornear':
        # (python3 suelos.py hornear [id,id]: escribe las texturas y al final suelos.json con lo de cada piso y los 64 tonos de cada material)
        from multiprocessing import Pool; import base64
        registro(); os.makedirs(DESTINO, exist_ok=True); ids = sys.argv[2].split(',') if len(sys.argv) > 2 else list(registro()); J = DESTINO + '/suelos.json'; d = json.load(open(J)) if os.path.exists(J) else {'p': {}, 'r': {}, 'e': []}
        with Pool(4) as P: r = P.map(_exporta, ids, chunksize=1)
        for id, m, n in r: d['p'][id] = m
        d['p'] = {k: d['p'][k] for k in sorted(d['p'])}; us = sorted({m for v in d['p'].values() for m in v['m']}); d['r'] = {m: base64.b64encode(np.clip(np.round(rampa64(rampa(m)['rampa'])), 0, 255).astype(np.uint8).tobytes()).decode() for m in us}; d['e'] = [m for m in us if rampa(m).get('emite')]
        json.dump(d, open(J, 'w'), separators=(',', ':')); print(len(r), 'pisos', sum(q[2] for q in r) // 1024, 'KB; json', os.path.getsize(J) // 1024, 'KB; el mayor', max(r, key=lambda q: q[2])[::2])
    if sys.argv[1] == 'colores':
        # (el color medio de los pisos que ya estan horneados, sin volver a hornearlos)
        import base64; from PIL import Image; J = DESTINO + '/suelos.json'; d = json.load(open(J)); R = {k: np.frombuffer(base64.b64decode(v), np.uint8).reshape(64, 3).astype(np.float32) for k, v in d['r'].items()}
        for id, m in d['p'].items(): m['c'] = color_medio(np.asarray(Image.open(f'{DESTINO}/{id}.webp').convert('RGB')), [R[q] for q in m['m']])
        json.dump(d, open(J, 'w'), separators=(',', ':')); print(len(d['p']), 'pisos', {k: (v['l'], v['c'][3]) for k, v in list(d['p'].items())[::13]})
    if sys.argv[1] == 'lamina':
        from multiprocessing import Pool; from PIL import Image, ImageDraw
        ids = sys.argv[3].split(',') if len(sys.argv) > 3 else list(registro())
        with Pool(4) as P: r = P.map(_uno, ids, chunksize=1)
        c = int(os.environ.get('COLS', 3)); f = (len(r) + c - 1) // c; z = int(os.environ.get('Z', 2)); L = Image.new('RGB', (c * (400 * z + 6), f * (225 * z + 16))); d = ImageDraw.Draw(L)
        for q, (i, im) in enumerate(r): x, y = (q % c) * (400 * z + 6), (q // c) * (225 * z + 16); L.paste(Image.fromarray(im).resize((400 * z, 225 * z), 0), (x, y + 14)); d.text((x + 3, y + 1), i, fill=(255, 230, 120))
        L.save(sys.argv[2])
