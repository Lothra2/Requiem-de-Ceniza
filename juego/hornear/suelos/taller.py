"""Taller de suelos (23 dic 2026): cada piso se esculpe en una grilla fina con altura de verdad (piedras con canto, juntas, mugre, hojas de
a una), se alumbra una vez con la luz de siempre (arriba a la izquierda) con su sombra y su oclusion, y se proyecta a la vista isometrica del
juego. Sale una textura de 640 x 160 puntos (se repite cada 4 baldosas) con tono, alto y material por punto; el color lo pone el juego con la
rampa del material (render/suelo_vivo.ts), que ademas mezcla los pisos por altura y les suma la mugre al pie de los muros."""
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

T = 320          # periodo en unidades del piso (4 baldosas de 80)
M = 3            # muestras por unidad
N = T * M
_ys, _xs = np.mgrid[0:N, 0:N]
X = ((_xs + 0.5) / M).astype(np.float32)
Y = ((_ys + 0.5) / M).astype(np.float32)
LUZ = np.array([-0.62, 0.34, 0.70]); LUZ = LUZ / np.linalg.norm(LUZ)

def clamp(v, a=0.0, b=1.0): return np.clip(v, a, b)
def paso(a, b, v):
    t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t)
def mez(a, b, t): return a + (b - a) * t
def borroso(h, r):
    """Desenfoque que da la vuelta (r en unidades)."""
    return ndi.gaussian_filter(h, r * M, mode='wrap', truncate=3.0)
def envuelve(d): return (d + T / 2) % T - T / 2

def ruido(celdas, sem, x=None, y=None):
    """Ruido de gradiente que se repite en el periodo (celdas por periodo). 0 a 1, media 0,5."""
    x = X if x is None else x; y = Y if y is None else y; cx, cy = celdas if isinstance(celdas, tuple) else (celdas, celdas)
    rng = np.random.default_rng(sem * 7919 + cx * 131 + cy); an = rng.random((cy, cx)) * 2 * np.pi; gx = np.cos(an).astype(np.float32); gy = np.sin(an).astype(np.float32)
    u = x / T * cx; v = y / T * cy; iu = np.floor(u).astype(np.int32); iv = np.floor(v).astype(np.int32); fu = u - iu; fv = v - iv
    def g(i, j, du, dv):
        a = j % cy; b = i % cx; return gx[a, b] * du + gy[a, b] * dv
    su = fu * fu * fu * (fu * (fu * 6 - 15) + 10); sv = fv * fv * fv * (fv * (fv * 6 - 15) + 10)
    n0 = g(iu, iv, fu, fv); n1 = g(iu + 1, iv, fu - 1, fv); n2 = g(iu, iv + 1, fu, fv - 1); n3 = g(iu + 1, iv + 1, fu - 1, fv - 1)
    return clamp(0.5 + 0.72 * ((n0 + (n1 - n0) * su) + ((n2 + (n3 - n2) * su) - (n0 + (n1 - n0) * su)) * sv)).astype(np.float32)
def fbm(celdas, sem, oct=4, gan=0.5, x=None, y=None):
    s = 0; a = 1.0; t = 0
    for k in range(oct):
        c = (celdas[0] << k, celdas[1] << k) if isinstance(celdas, tuple) else celdas << k
        s = s + a * ruido(c, sem + k * 17, x, y); t += a; a *= gan
    return s / t
def cresta(celdas, sem, oct=3, x=None, y=None):
    """Ruido con filo (grietas y venas): 1 en la linea."""
    s = 0; a = 1.0; t = 0
    for k in range(oct): c = (celdas[0] << k, celdas[1] << k) if isinstance(celdas, tuple) else celdas << k; s = s + a * (1 - np.abs(ruido(c, sem + k * 13, x, y) * 2 - 1)); t += a; a *= 0.5
    return s / t
def rnd(ids, sem):
    """Un azar por pieza (0 a 1) a partir de su numero."""
    v = np.sin(ids.astype(np.float64) * 12.9898 + sem * 78.233) * 43758.5453; return (v - np.floor(v)).astype(np.float32)

# ------------------------------------------------------------------ repartos: piezas con su borde, su numero y su centro
class Reparto:
    """e: distancia al borde (unidades, positiva adentro); id: numero de la pieza; dx, dy: hacia el centro; tam: radio medio."""
    def __init__(s, e, id, dx, dy, tam): s.e, s.id, s.dx, s.dy, s.tam = e.astype(np.float32), id.astype(np.int32), dx.astype(np.float32), dy.astype(np.float32), tam

def puntos(n, sem, relaja=2, jit=1.0):
    """n x n puntos en el periodo, repartidos parejo con algo de azar."""
    rng = np.random.default_rng(sem); c = T / n; g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2).astype(np.float64)
    p = (g + 0.5 + (rng.random((n * n, 2)) - 0.5) * jit) * c; p %= T
    m = 220; q = np.stack(np.meshgrid((np.arange(m) + 0.5) * T / m, (np.arange(m) + 0.5) * T / m), -1).reshape(-1, 2)
    for _ in range(relaja):
        _, i = cKDTree(p, boxsize=T).query(q); d = envuelve(q - p[i]); w = np.bincount(i, minlength=len(p))[:, None].clip(1)
        s = np.stack([np.bincount(i, d[:, k], len(p)) for k in (0, 1)], -1); p = (p + s / w * 0.8) % T
    return p
def voronoi(p, x=None, y=None, vec=4):
    x = X if x is None else x; y = Y if y is None else y; q = np.stack([x.ravel() % T, y.ravel() % T], -1).astype(np.float64)
    d, i = cKDTree(p, boxsize=T).query(q, k=vec, workers=-1); c1 = p[i[:, 0]]; r = envuelve(c1 - q); e = np.full(len(q), 1e9)
    for k in range(1, vec):
        v = envuelve(p[i[:, k]] - c1); l = np.hypot(v[:, 0], v[:, 1]).clip(1e-6); e = np.minimum(e, l / 2 + (r[:, 0] * v[:, 0] + r[:, 1] * v[:, 1]) / l)
    s = x.shape; return Reparto(e.reshape(s), i[:, 0].reshape(s), r[:, 0].reshape(s), r[:, 1].reshape(s), T / np.sqrt(len(p)) / 2)
def _rect(u, v, x0, y0, w, h, id, rad):
    cx, cy = x0 + w / 2, y0 + h / 2; dx, dy = envuelve(cx - u), envuelve(cy - v); qx, qy = np.abs(dx) - w / 2 + rad, np.abs(dy) - h / 2 + rad
    e = -(np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rad); r = Reparto(e, id, dx, dy, np.sqrt(w * h) / 2); r.lx = w / 2 - np.abs(dx); r.ly = h / 2 - np.abs(dy); return r
def losas_azar(sem, celda=8, tams=((4, 3, 5), (3, 3, 4), (3, 2, 4), (2, 3, 3), (4, 2, 3), (2, 2, 3), (5, 3, 2)), x=None, y=None, rad=1.2):
    """Losas de tamanos dispares encajadas (sillares de cripta), nunca en cuadricula."""
    x = X if x is None else x; y = Y if y is None else y; n = T // celda; rng = np.random.default_rng(sem); g = np.full((n, n), -1); R = []
    bolsa = [(w, h) for w, h, k in tams for _ in range(k)]
    for j in range(n):
        for i in range(n):
            if g[j, i] >= 0: continue
            for w, h in [bolsa[k] for k in rng.permutation(len(bolsa))[:9]] + [(2, 1), (1, 2), (1, 1)]:
                jj = (np.arange(j, j + h) % n)[:, None]; ii = (np.arange(i, i + w) % n)[None]
                if (g[jj, ii] < 0).all(): g[jj, ii] = len(R); R.append((i * celda, j * celda, w * celda, h * celda)); break
    R = np.array(R, np.float32); id = g[np.floor((y % T) / celda).astype(int) % n, np.floor((x % T) / celda).astype(int) % n]; r = R[id]
    return _rect(x % T, y % T, r[..., 0], r[..., 1], r[..., 2], r[..., 3], id, rad)
def hiladas(sem, altos, largos, x=None, y=None, rad=0.8, girar=False):
    """Hileras: cada una con su alto (de `altos`) y piezas de largo al azar (tablas, sillares, losas de calle)."""
    x = X if x is None else x; y = Y if y is None else y
    if girar: x, y = y, x
    rng = np.random.default_rng(sem); ys = []; t = 0
    while t < T:
        a = rng.choice(altos); a = a if t + a <= T - min(altos) or t + a == T else T - t; ys.append((t, a)); t += a
    fila = np.zeros(N * 2, int); lim = np.array([q[0] for q in ys] + [T]); f = np.searchsorted(lim, y % T, 'right') - 1; id = np.zeros(x.shape, int); X0 = np.zeros(x.shape, np.float32); W = np.zeros(x.shape, np.float32); base = 0
    for k, (y0, a) in enumerate(ys):
        c = []; t = 0
        while t < T:
            l = rng.uniform(*largos); l = l if t + l <= T - largos[0] * 0.8 else T - t; c.append((t, l)); t += l
        corre = rng.uniform(0, T); m = f == k; u = (x[m] - corre) % T; li = np.array([q[0] for q in c]); j = np.searchsorted(li, u, 'right') - 1
        id[m] = base + j; X0[m] = np.array([q[0] for q in c], np.float32)[j] + corre; W[m] = np.array([q[1] for q in c], np.float32)[j]; base += len(c)
    Y0 = np.array([q[0] for q in ys], np.float32)[f]; H = np.array([q[1] for q in ys], np.float32)[f]; r = _rect(x % T, y % T, X0, Y0, W, H, id, rad)
    if girar: r.dx, r.dy, r.lx, r.ly = r.dy, r.dx, r.ly, r.lx
    return r
def reja(c, x=None, y=None, rad=0.6, media=False):
    """Cuadricula de lado c (damero); media: cada fila corrida media pieza."""
    x = X if x is None else x; y = Y if y is None else y; j = np.floor((y % T) / c); u = (x + (j % 2) * c / 2 if media else x) % T; i = np.floor(u / c); n = int(round(T / c))
    r = _rect(u, y % T, i * c, j * c, np.float32(c), np.float32(c), (j * n + i).astype(int), rad); r.i, r.j = i.astype(int), j.astype(int); return r

# ------------------------------------------------------------------ sellos: hojas, huesos, guijarros, de a uno y encimados
def sellar(alto, tono, mat, n, sem, tam, forma, mats, gruesor=0.5, donde=None, tono_az=0.25, sube=0.7, tono0=0.0):
    """Estampa n piezas (en orden, la de arriba tapa): forma(u, v) da el alto 0 a 1 (0 afuera) en su marco propio (-1 a 1)."""
    rng = np.random.default_rng(sem); base = alto.copy()
    for _ in range(n):
        cx, cy = rng.random(2) * T
        if donde is not None and donde[int(cy * M) % N, int(cx * M) % N] < rng.random(): continue
        r = rng.uniform(*tam); a = rng.random() * 2 * np.pi; k = int(np.ceil(r * M * 1.05)); i0, j0 = int(cx * M), int(cy * M); jj, ii = np.mgrid[j0 - k:j0 + k + 1, i0 - k:i0 + k + 1]
        du = ((ii + 0.5) / M - cx) / r; dv = ((jj + 0.5) / M - cy) / r; c, s = np.cos(a), np.sin(a); f, dt = forma(du * c + dv * s, -du * s + dv * c, rng); J, I = jj % N, ii % N; q = f > 0
        if not q.any(): continue
        z = alto[J, I]; piso = np.median(z[q]) * sube + base[J, I] * (1 - sube); h = piso + f * gruesor * r; g = q & (h > z - 0.15 * gruesor * r)
        alto[J, I] = np.where(g, h, z); t = tono0 + (rng.random() - 0.5) * tono_az + dt; tono[J, I] = np.where(g, t, tono[J, I]); mat[J, I] = np.where(g, mats[rng.integers(len(mats))], mat[J, I])
def f_guijarro(u, v, rng):
    k = 0.72 + rng.random() * 0.28; d = np.hypot(u, v / k); return np.where(d < 1, np.sqrt(np.maximum(0, 1 - d * d)), 0), 0.0
def f_hoja(u, v, rng):
    """Hoja con punta, su nervio hundido y los bordes levantados."""
    w = 0.46 * (1 - u * u) * (1 - 0.35 * u); q = (np.abs(u) < 1) & (np.abs(v) < w); r = np.abs(v) / np.maximum(w, 1e-3); return np.where(q, 0.45 + 0.55 * r ** 1.5 - 0.35 * (r < 0.14), 0), np.where(r < 0.14, -0.12, 0.05 * r)
def f_hueso(u, v, rng):
    """Hueso largo con sus dos cabezas."""
    c = np.abs(v) / 0.13; h = np.where((np.abs(u) < 0.78) & (c < 1), np.sqrt(np.maximum(0, 1 - c * c)) * 0.6, 0)
    for s in (-1, 1):
        for t in (-0.11, 0.11): d = np.hypot(u - s * 0.8, v - t) / 0.17; h = np.maximum(h, np.where(d < 1, np.sqrt(np.maximum(0, 1 - d * d)) * 0.8, 0))
    return h, 0.0
def f_craneo(u, v, rng):
    d = np.hypot(u + 0.12, v / 0.82); h = np.where(d < 0.82, np.sqrt(np.maximum(0, 1 - (d / 0.82) ** 2)), 0); m = (np.abs(v) < 0.36) & (u > 0.4) & (u < 0.98); h = np.maximum(h, np.where(m, 0.45, 0)); dt = np.zeros_like(u)
    for s in (-1, 1): o = np.hypot(u - 0.36, v - s * 0.3) < 0.2; h = np.where(o & (h > 0), 0.12, h); dt = np.where(o, -0.45, dt)
    n = (np.hypot(u - 0.62, v) < 0.1); dt = np.where(n, -0.35, dt); dt = np.where(m & (np.abs((v * 9) % 1 - 0.5) < 0.16) & (u > 0.72), -0.2, dt); return h, dt
def f_rama(u, v, rng):
    w = 0.05 * (1.2 - 0.6 * u); c = np.abs(v - 0.12 * np.sin(u * 3 + rng.random() * 6)) / w; return np.where((np.abs(u) < 1) & (c < 1), np.sqrt(np.maximum(0, 1 - c * c)), 0), 0.0
def f_astilla(u, v, rng):
    w = 0.1 * (1 - np.abs(u)); return np.where(np.abs(v) < w, 1.0, 0), 0.0

# ------------------------------------------------------------------ la luz: una vez, con sombra y oclusion
class Suelo:
    """Lo que se esculpe: alto (unidades), material (numero en `mats`), tono (corrimiento sobre la base del material)."""
    def __init__(s, mats, dura=False): s.mats = mats; s.alto = np.zeros((N, N), np.float32); s.tono = np.zeros((N, N), np.float32); s.mat = np.zeros((N, N), np.uint8); s.dura = dura; s.rep = None; s.briznas = []; s.moja = None
    def pon(s, donde, mat=None, alto=None, tono=None):
        if alto is not None: s.alto = np.where(donde, alto, s.alto).astype(np.float32)
        if tono is not None: s.tono = np.where(donde, tono, s.tono).astype(np.float32)
        if mat is not None: s.mat = np.where(donde, mat, s.mat).astype(np.uint8)
def alumbrar(H, fuerza=1.0, ao=1.0, sombra=1.0, canto=1.0, rel=0.55):
    """Cuanto corre el tono: pendiente contra la luz, sombra que echa lo alto, lo hundido oscuro y el canto claro."""
    gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * M / 2 * rel; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * M / 2 * rel; l = np.sqrt(gx * gx + gy * gy + 1); d = (-gx * LUZ[0] - gy * LUZ[1] + LUZ[2]) / l; t = (np.maximum(d, 0) - LUZ[2]) * 0.62 * fuerza
    s = np.zeros_like(H); lx, ly = LUZ[0], LUZ[1]; lh = np.hypot(lx, ly); tan = LUZ[2] / lh * 0.8
    for k in (1, 2, 3, 4, 6, 8, 11):
        p = k * 0.55; o = np.roll(np.roll(H, -int(round(ly / lh * p * M)), 0), -int(round(lx / lh * p * M)), 1); s = np.maximum(s, clamp((o - H - p * tan) / (0.5 + 0.12 * p)) * (1 - k / 16))
    t = t - 0.26 * sombra * borroso(s.astype(np.float32), 0.25)
    for r, w in ((1.2, 0.11), (3.0, 0.10), (8.0, 0.08)): t = t - w * ao * clamp((borroso(H, r) - H) / (0.35 + r * 0.22), 0, 1.4)
    c = H - borroso(H, 0.8); return t + 0.10 * canto * clamp(c / 0.45, 0, 1)

# ------------------------------------------------------------------ a la vista del juego (640 x 160 puntos)
AW, AH = 640, 160
def proyectar(s, luz, nitidez=0.55):
    """Junta las muestras de cada punto: el material que mas cubre, su tono medio, y el alto."""
    nm = len(s.mats); jj, ii = np.mgrid[0:AH, 0:AW]; subs = [(a, b) for b in (0.125, 0.375, 0.625, 0.875) for a in (0.17, 0.5, 0.83)]; cu = np.zeros((nm, AH, AW), np.float32); tt = np.zeros_like(cu); al = np.zeros((AH, AW), np.float32); dx = np.zeros_like(al); dy = np.zeros_like(al); idp = np.zeros_like(al)
    TT = s.tono + luz
    for a, b in subs:
        sx, sy = ii + a, jj + b; u = np.floor(((sy + sx / 2) % T) * M).astype(int) % N; v = np.floor(((sy - sx / 2) % T) * M).astype(int) % N; m = s.mat[v, u]; t = TT[v, u]; al += s.alto[v, u]
        for k in range(nm): q = m == k; cu[k] += q; tt[k] += np.where(q, t, 0)
    n = len(subs); al /= n; m = cu.argmax(0); t = np.take_along_axis(tt, m[None], 0)[0] / np.maximum(np.take_along_axis(cu, m[None], 0)[0], 1)
    if nitidez:
        def corre(a, dj, di):  # vecino en la repeticion torcida (bajar 160 es correr 320)
            j = jj + dj; i = ii + di; ab = j >= AH; ar = j < 0; j = np.where(ab, j - AH, np.where(ar, j + AH, j)); i = np.where(ab, i - 320, np.where(ar, i + 320, i)) % AW; return a[j, i]
        med = (corre(t, 0, 1) + corre(t, 0, -1) + corre(t, 1, 0) + corre(t, -1, 0)) / 4; mis = sum(((corre(m, a, b) == m).astype(np.float32) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)))) / 4; t = t + (t - med) * nitidez * mis
    sx, sy = ii + 0.5, jj + 0.5; u = np.floor(((sy + sx / 2) % T) * M).astype(int) % N; v = np.floor(((sy - sx / 2) % T) * M).astype(int) % N
    if s.rep is not None: dx, dy, idp = s.rep.dx[v, u], s.rep.dy[v, u], (rnd(s.rep.id, 5)[v, u] * 255)
    return dict(tono=t, alto=al, mat=m.astype(np.uint8), dx=dx, dy=dy, id=idp, u=u, v=v)
def briznas(p, n, sem, largo, mats, donde=None, viento=0.35, tono=(0.24, 0.70), alto=2.0, az=0.14, ancho=1):
    """Hierba: trazos de un punto que se paran en la pantalla (la base oscura, la punta clara), de atras hacia adelante."""
    rng = np.random.default_rng(sem); q = np.stack([rng.random(n) * AW, rng.random(n) * AH], -1); q = q[np.argsort(q[:, 1])]
    for x, y in q:
        i0, j0 = int(x), int(y)
        if donde is not None and donde[p['v'][j0, i0], p['u'][j0, i0]] < rng.random(): continue
        L = rng.uniform(*largo); vx = (rng.random() - 0.5) * 1.1 + viento; m = mats[rng.integers(len(mats))]; t0 = (rng.random() - 0.5) * az
        for k in range(int(L)):
            f = k / max(1, L - 1); xx = x + vx * k * (0.35 + 0.65 * f); yy = y - k * (1 - 0.25 * f); j, i = int(np.floor(yy)), int(np.floor(xx))
            if j < 0: j += AH; i += 320
            for a in range(ancho if f < 0.6 else 1): ia = (i + a) % AW; p['mat'][j, ia] = m; p['tono'][j, ia] = tono[0] + (tono[1] - tono[0]) * f + t0; p['alto'][j, ia] = max(p['alto'][j, ia], alto * (0.4 + 0.6 * f))
        jb = int(y) % AH; ib = int(x) % AW; p['tono'][jb, (ib + 1) % AW] -= 0.07

# ------------------------------------------------------------------ color (lo mismo que hace el juego) y lamina
def _lin(c): c = np.asarray(c, float) / 255; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def _srgb(l): l = np.clip(l, 0, 1); return np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055) * 255
_M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]]); _M2 = np.array([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.4501937990, -0.8086757660 + 0.35 - 0.0]])
_M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
def oklab(rgb): return np.cbrt(_lin(rgb) @ _M1.T) @ _M2.T
def de_oklab(lab): return _srgb((lab @ np.linalg.inv(_M2).T) ** 3 @ np.linalg.inv(_M1).T)
def hexa(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def rampa64(r, n=64):
    """La rampa del material estirada a 64 tonos en un espacio parejo a la vista, con un tono mas hondo y uno mas claro en las puntas."""
    L = oklab(np.array([hexa(h) for h in r])); a = L[0] * [0.62, 0.9, 1.0]; b = L[-1] + (L[-1] - L[-2]) * 0.55; L = np.vstack([a, L, b]); q = np.linspace(0, len(L) - 1, n); k = np.minimum(q.astype(int), len(L) - 2); f = (q - k)[:, None]; return np.clip(de_oklab(L[k] * (1 - f) + L[k + 1] * f), 0, 255)
def pintar(p, mats, rampas, w=640, h=320, base=0.0):
    """Lamina: la textura repetida en w x h puntos con su color."""
    jj, ii = np.mgrid[0:h, 0:w]; b = (jj // AH); j = jj % AH; i = (ii - 320 * b) % AW; t = p['tono'][j, i] + base; m = p['mat'][j, i]; bay = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47; q = np.clip(np.round(t * 63 + bay[jj % 4, ii % 4] * 1.0), 0, 63).astype(int); lut = np.stack([rampa64(rampas[k]['rampa']) for k in mats]); return lut[m, q].astype(np.uint8)
