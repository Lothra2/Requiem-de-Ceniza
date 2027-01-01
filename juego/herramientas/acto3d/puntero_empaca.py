# Junta las poses de puntero_garra.py con los fuegos del puntero (la llama, la vela, la hoja que arde, el humo y los rayos, simulados acá) en un solo webp y su índice: juego/acto1/ui/puntero.webp y juego/src/mundo3d/puntero_datos.json.
#   python3 juego/herramientas/acto3d/puntero_empaca.py <carpeta de las poses> [calidad=80]
# Todo va a 3 puntos por unidad y medido desde la punta (el punto exacto del clic). El hierro se guarda ya revelado (1 - e^-1.25x) y el juego lo deshace para sumarle la luz de la brasa.
import sys, json, os, numpy as np
from PIL import Image
D = sys.argv[1]; CAL = int(sys.argv[2]) if len(sys.argv) > 2 else 80; R = 3; PU = 6; AQUI = os.path.dirname(os.path.abspath(__file__)) + '/../../'
P = json.load(open(D + '/poses.json')); rng = np.random.default_rng(7)
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055)
def mitad(a, n=2): h, w = a.shape[0] // n * n, a.shape[1] // n * n; a = a[:h, :w]; return a.reshape(h // n, n, w // n, n, *a.shape[2:]).mean((1, 3))
L = {}  # nombre: (imagen uint8 RGBA, x, y) con x, y: dónde va su esquina medida desde la punta, en puntos del atlas
def gris(v): g = np.clip(v * 255 + .5, 0, 255).astype(np.uint8); return np.dstack([g, g, g, np.full_like(g, 255)])
def recorta(m, aire=1): f = np.where(m.any(1))[0]; c = np.where(m.any(0))[0]; return max(0, f[0] - aire), min(m.shape[0], f[-1] + 1 + aire), max(0, c[0] - aire), min(m.shape[1], c[-1] + 1 + aire)
def llena(rgb, a, n=6):
    """El color se derrama por debajo del borde: así el webp no mete negro en el canto."""
    c = rgb * (a > .02)[..., None]; w = (a > .02).astype(float)
    for _ in range(n): cs = sum(np.roll(np.roll(c, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)); ws = sum(np.roll(np.roll(w, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)); q = ws > 0; c = np.where((w > 0)[..., None], c, np.where(q[..., None], cs / np.maximum(ws, 1e-6)[..., None], 0)); w = np.maximum(w, q)
    return c + (w <= 0)[..., None] * c[w > 0].mean(0)
def lee(n): z = np.load(f'{D}/{n}.npz'); return [z[c].astype(np.float32) for c in 'blh']
def hierro(b, a): x = b[..., :3] / np.maximum(a, 1e-3)[..., None]; return srgb(np.clip(1 - np.exp(-1.25 * np.maximum(x, 0)), 0, 1))
def tinta(rgb, a): return np.dstack([np.clip(llena(rgb, a) * 255 + .5, 0, 255), np.clip(a * 255 + .5, 0, 255)]).astype(np.uint8)
for n in P:
    b, l, h = lee(n); px, py = P[n]['punta']; b, l, h = mitad(b), mitad(l), mitad(h); a = np.clip(b[..., 3], 0, 1); ox, oy = -px * R, -py * R
    if n in ('cae',): y0, y1, x0, x1 = recorta(a > .02); L[n] = (tinta(hierro(b, a), a)[y0:y1, x0:x1], ox + x0, oy + y0); continue
    if n.startswith('gota') or n == 'hielo': # solo la punta: lo demás es la pose de siempre
        w = 13.5 if n[0] == 'g' else 16; X0, Y0 = max(0, round((px - 4.5) * R)), max(0, round((py - 4) * R)); X1, Y1 = round((px + w) * R), round((py + w) * R); X1, Y1 = min(X1, a.shape[1]), min(Y1, a.shape[0]); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; d = ((xx / R - px) + (yy / R - py)) / 2; va = np.clip((w * .72 - d) / 1.5, 0, 1); a = a * va; q = (slice(Y0, Y1), slice(X0, X1)); L[n] = (tinta(hierro(b, np.maximum(b[..., 3], 1e-3)), a)[q], ox + X0, oy + Y0)
        if n == 'hielo': L['hielo.h'] = (gris(np.clip(h, 0, 1) * va)[q], ox + X0, oy + Y0)
        continue
    y0, y1, x0, x1 = recorta(a > .02); L[n] = (tinta(hierro(b, a), a)[y0:y1, x0:x1], ox + x0, oy + y0)
    hh = np.clip(h, 0, 1); y0, y1, x0, x1 = recorta(hh > .03); L[n + '.h'] = (gris(hh[y0:y1, x0:x1]), ox + x0, oy + y0)
    l2 = mitad(l, 1); q = np.clip(l2 / np.maximum(a, .05) * (a > .02), 0, 4); q = srgb(np.clip(1 - np.exp(-q * .9), 0, 1)); y0, y1, x0, x1 = recorta(q > .10); y0, x0 = y0 // 2 * 2, x0 // 2 * 2; q = mitad(q[y0:min(q.shape[0], y0 + ((y1 - y0 + 1) // 2) * 2), x0:min(q.shape[1], x0 + ((x1 - x0 + 1) // 2) * 2)]); L[n + '.l'] = (gris(q), ox + x0, oy + y0)

# --- los fuegos: un fluido chico de verdad (el calor sube, se enrosca y se enfría), a 6 puntos por unidad
def toma(a, y, x):
    h, w = a.shape; y, x = np.clip(y, 0, h - 1.001), np.clip(x, 0, w - 1.001); i, j = y.astype(int), x.astype(int); f, g = y - i, x - j; return (a[i, j] * (1 - g) + a[i, j + 1] * g) * (1 - f) + (a[i + 1, j] * (1 - g) + a[i + 1, j + 1] * g) * f
def fluido(fuente, cuadros, cada, sube, enfria, giro, viento=0.0, calienta=40, quieto=False):
    h, w = fuente.shape; u = np.zeros((h, w)); v = np.zeros((h, w)); T = np.zeros((h, w)); yy, xx = np.mgrid[0:h, 0:w].astype(float); ky, kx = np.meshgrid(np.fft.fftfreq(h), np.fft.fftfreq(w), indexing='ij'); k2 = kx ** 2 + ky ** 2; k2[0, 0] = 1; S = []; N = 2 * cuadros * cada + calienta; fa = rng.random((6, 2)) * 6.283
    for s in range(N):
        t = s * 0.05; soplo = 0 if quieto else sum(np.sin(xx * (.05 + .035 * i) + fa[i, 0] + t * (2.1 + i)) * np.cos(yy * (.045 + .03 * i) + fa[i, 1] - t * (3 + i)) for i in range(4)) * giro
        T = np.maximum(T, fuente * (0.86 + 0.14 * np.sin(t * 9 + xx * .3 + yy * .21))); v = v - sube * T; u = u + soplo + viento * T; W = np.gradient(v, axis=1) - np.gradient(u, axis=0); gy, gx = np.gradient(np.abs(W)); m = np.hypot(gx, gy) + 1e-5; u = u + giro * 1.6 * (gy / m) * W; v = v - giro * 1.6 * (gx / m) * W
        U, V = np.fft.fft2(u), np.fft.fft2(v); dv = (kx * U + ky * V) / k2; u = np.real(np.fft.ifft2(U - kx * dv)) * .985; v = np.real(np.fft.ifft2(V - ky * dv)) * .985; y, x = yy - v, xx - u; u, v, T = toma(u, y, x), toma(v, y, x), toma(T, y, x); T = np.maximum(0, T * (1 - enfria * .55) - enfria * .45 * (0.25 + T)); borde = np.minimum(1, np.minimum(np.minimum(xx, w - 1 - xx), yy) / 7); T = T * borde
        if s >= calienta and (s - calienta) % cada == 0: S.append(T.copy())
    return [S[i] * (i / cuadros) + S[i + cuadros] * (1 - i / cuadros) for i in range(cuadros)]
def calor_de(n, x0, y0, w, h):
    """El calor de una pose en una ventana medida desde la punta (unidades)."""
    _, _, c = lee(n); px, py = P[n]['punta']; F = np.zeros((h * PU, w * PU)); X, Y = round((px + x0) * PU), round((py + y0) * PU)
    for j in range(F.shape[0]):
        k = Y + j
        if 0 <= k < c.shape[0]: a, b = max(0, -X), min(F.shape[1], c.shape[1] - X); F[j, a:b] = c[k, X + a:X + b]
    return np.clip(F, 0, 1)
def pon(nom, C, x0, y0, g=1.0):
    Q = [mitad(np.clip(c, 0, 1)) ** g for c in C]; m = np.max(Q, 0) > .035; a, b, c, d = recorta(m)
    for i, q in enumerate(Q): L[f'{nom}{i}'] = (gris(q[a:b, c:d]), x0 * R + c, y0 * R + a)
f = calor_de('senala', -6, -17, 20, 27); pon('llama', fluido(np.clip((f - .30) * 2.2, 0, 1), 10, 4, .30, .030, .050), -6, -17)
f = calor_de('hoja3', -5, -13, 27, 33); pon('arde', fluido(np.clip((f - .40) * 1.7, 0, 1), 8, 4, .26, .046, .07), -5, -13)
h, w = 27 * PU, 15 * PU; yy, xx = np.mgrid[0:h, 0:w]; f = np.exp(-(((xx - 5.6 * PU) / 3.4) ** 2 + ((yy - 24.6 * PU) / 3.0) ** 2)); H = fluido(f, 12, 6, .085, .0050, .016, .016, 130); pon('humo', [np.clip(q * 2.4, 0, 1) ** .8 for q in H], -5.6, -24.6)
C = []  # la vela: quieta, con su panza, la mecha oscura abajo y un vaivén apenas
h, w = 17 * PU, 10 * PU; yy, xx = np.mgrid[0:h, 0:w].astype(float); X, Y = (xx + .5) / PU - 5, 15.2 - (yy + .5) / PU
for i in range(8):
    a = i / 8 * 6.2832; al = 11.6 + .7 * np.sin(a) + .3 * np.sin(2 * a + 1); s = np.clip(Y / al, 0, 1); x = X - (.55 * np.sin(a + .6) + .25 * np.sin(2 * a)) * s ** 1.6; an = 3.05 * (s + .02) ** .46 * (1 - s) ** .80 * 1.42 + .02; v = np.clip(1 - np.abs(x) / an, 0, 1) * (Y > 0) * (Y < al); q = np.clip(v * 1.55, 0, 1) ** .85 * (.50 + .42 * np.clip(s * 3.4, 0, 1)) * (1 - .42 * np.clip((s - .42) / .58, 0, 1)); q = q * (1 - .55 * np.exp(-((x / .55) ** 2 + ((s - .06) / .10) ** 2))); C.append(q)
pon('vela', C, -5, -15.2)
C = []  # los rayos: quebrados, con ramas, de la punta hacia afuera y de vuelta al dedo
h, w = 22 * PU, 24 * PU; yy, xx = np.mgrid[0:h, 0:w].astype(float); X, Y = (xx + .5) / PU - 10, (yy + .5) / PU - 9
def quiebra(a, b, n, k):
    p = [np.array(a, float), np.array(b, float)]
    for _ in range(n):
        q = [p[0]]
        for i in range(len(p) - 1): d = p[i + 1] - p[i]; q += [(p[i] + p[i + 1]) / 2 + np.array([-d[1], d[0]]) * rng.normal() * k, p[i + 1]]
        p = q
    return p
def raya(Q, p, f, g):
    for i in range(len(p) - 1): a, b = p[i], p[i + 1]; d = b - a; l = d @ d + 1e-6; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1]) / l, 0, 1); e = np.hypot(X - a[0] - t * d[0], Y - a[1] - t * d[1]); fu = f * (1 - .55 * (i / len(p))); np.maximum(Q, fu * (np.exp(-(e / g) ** 2) + .16 * np.exp(-e / .8)), out=Q)
dd = np.array([.70, .71])
for i in range(8):
    Q = np.zeros((h, w)); s = dd * rng.uniform(5.5, 10.5); n = np.array([-dd[1], dd[0]]) * (1 if i % 2 else -1); m = s * .5 + n * rng.uniform(2.6, 4.6); p = quiebra((0, 0), m, 2, .24)[:-1] + quiebra(m, s, 2, .24); raya(Q, p, 1.0, .30)
    for _ in range(2): an = rng.uniform(1.9, 5.4); r = rng.uniform(3.5, 7.5); raya(Q, quiebra((0, 0), (np.cos(an) * r, np.sin(an) * r * .9), 3, .24), rng.uniform(.6, .95), .24)
    q = p[len(p) // 2]; an = rng.uniform(0, 6.28); raya(Q, quiebra(q, q + np.array([np.cos(an), np.sin(an)]) * 2.8, 2, .26), .6, .2); C.append(Q)
pon('rayo', C, -10, -9)

# --- al atlas, en estantes
N = sorted(L, key=lambda n: -L[n][0].shape[0]); AN = 768; x = y = al = 0; IND = {}
for n in N:
    im, ox, oy = L[n]; h, w = im.shape[:2]
    if x + w + 1 > AN: x = 0; y += al + 1; al = 0
    IND[n] = [x, y, w, h, round(float(ox), 2), round(float(oy), 2)]; x += w + 1; al = max(al, h)
A = np.zeros((y + al, AN, 4), np.uint8)
for n in N: X0, Y0, w, h = IND[n][:4]; A[Y0:Y0 + h, X0:X0 + w] = L[n][0]
os.makedirs(AQUI + 'acto1/ui', exist_ok=True); sal = AQUI + 'acto1/ui/puntero.webp'; Image.fromarray(A).save(sal, quality=CAL, method=6, alpha_quality=80, exact=True); json.dump(dict(r=R, t=IND), open(AQUI + 'src/mundo3d/puntero_datos.json', 'w'), separators=(',', ':')); print(len(N), 'láminas', A.shape[1], 'x', A.shape[0], os.path.getsize(sal) // 1024, 'KB')
if len(sys.argv) > 3: Image.fromarray(A).convert('RGBA').save(sys.argv[3])
