# Los muertos del mapa: junta los cuerpos del modo B (hornear_muertos.cjs) con lo suyo (sangre, nieve, escarcha, brasa, ceniza, agua, y las piezas de
# muertos_extra.mts) y los mete en el manifiesto con el nombre de siempre. Cada variante lleva varias CARAS (el juego elige una por la posición, `caras` en
# motor/assets.ts), así no se repite el mismo muerto en toda la zona. Se junta punto por punto: en el mismo punto de la pantalla gana el que está más alto,
# que por la cámara es el que está más cerca. 23 dic 2026.
#   python3 juego/herramientas/b3d/empacar_muertos.py lamina [id,...] /tmp/w/muertos/lam.png      (sin tocar el manifiesto)
#   python3 juego/herramientas/b3d/empacar_muertos.py hornear                                    (atlas nuevos en public/assets y manifiesto al día)
import json, os, sys, time, hashlib, functools
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); A = os.path.join(RAIZ, 'juego/public/assets')
C = '/tmp/w/muertos/cuadros/'; X = '/tmp/w/muertos/extra/'; ALTO = 1.2247; N0 = 176  # N0: medio lado del lienzo de trabajo
S = N0 * 2 + 1
hexa = lambda L: np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in L], float)
SANGRE = hexa(['#120203', '#1f0405', '#2e0708', '#410b0b', '#561110', '#6d1a16', '#8a2a20']); SECA = hexa(['#0d0504', '#170907', '#230e0a', '#30140e', '#3f1c13', '#50281b'])
NIEVE = hexa(['#36465a', '#50647a', '#6f8498', '#8fa3b3', '#aebfca', '#cbd6dc', '#e2e8ea']); HIELO = hexa(['#101a26', '#1c2c3d', '#2c4358', '#416075', '#5d8096', '#80a3b4', '#a9c4cf', '#d2e2e7'])
CENIZA = hexa(['#141210', '#221f1c', '#33302b', '#46423c', '#5a554d', '#6f6960']); CARBON = hexa(['#050404', '#0b0908', '#14100e', '#1e1815']); ASCUA = hexa(['#4a0f03', '#8f2705', '#d2580c', '#ff9c2c', '#ffe08a']); AGUA = hexa(['#081014', '#0e1a20', '#17282f', '#24393f', '#3d5659', '#6d8886'])
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0
yy, xx = np.mgrid[0:S, 0:S]; sx, sy = xx - N0, yy - N0; TR = BAYER[yy % 4, xx % 4] - 0.47

def ruido(sem, esc, ax=None, ay=None):
    """Ruido de valor suave sobre el plano del piso (o el que se le dé)."""
    ax = sx if ax is None else ax; ay = sy * 2 if ay is None else ay; r = np.random.RandomState(sem); T = r.rand(64, 64); u, v = ax / esc + 32.3, ay / esc + 32.7; i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u - i, v - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    t = lambda a, b: T[b % 64, a % 64]; return (t(i, j) * (1 - f) + t(i + 1, j) * f) * (1 - g) + (t(i, j + 1) * (1 - f) + t(i + 1, j + 1) * f) * g
def rampa(R, v, tr=0.9):
    k = np.clip(np.round(v * (len(R) - 1) + TR * tr), 0, len(R) - 1).astype(int); return R[k]
def borrar(m, n):
    m = m.astype(float)
    for _ in range(n): p = np.pad(m, 1, mode='edge'); m = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] + p[1:-1, 1:-1] * 2) / 6
    return m
@functools.lru_cache(None)
def meta(i): return json.load(open(C + i + '/meta.json'))
def leer(base):
    im = np.asarray(Image.open(base + '.png').convert('RGBA')).astype(float); n = np.asarray(Image.open(base + '_n.png').convert('RGBA')).astype(float); h = np.asarray(Image.open(base + '_h.png').convert('RGBA')).astype(float)
    return im, n, h[..., 0] + h[..., 1] / 255.0
class Hoja:
    """El lienzo: color, relieve y alto, con el ancla en el medio. `piso` es lo tendido (sangre, sombra), que va debajo de todo."""
    def __init__(s): s.c = np.zeros((S, S, 4)); s.n = np.zeros((S, S, 4)); s.z = np.full((S, S), -1.0); s.pie = np.zeros((S, S))
    def pegar(s, im, n, z, ax, ay, dx=0, dy=0, dz=0.0, quien=True):
        x0, y0 = N0 + int(round(dx)) - ax, N0 + int(round(dy - dz * ALTO)) - ay; h, w = im.shape[:2]
        X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(S, x0 + w), min(S, y0 + h)
        if X1 <= X0 or Y1 <= Y0: return
        q = np.s_[Y0:Y1, X0:X1]; r = np.s_[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; solido = im[r][..., 3] > 200; zz = z[r] + dz; g = solido & (zz >= s.z[q] - 0.01)
        s.c[q][g] = im[r][g]; s.n[q][g] = n[r][g]; s.z[q][g] = zz[g]
        if quien:  # la huella en el piso: cada punto baja lo que está alto
            ys, xs = np.nonzero(solido); gy = (ys + Y0 + np.round(zz[ys, xs] * ALTO)).astype(int); gx = xs + X0; ok = (gy >= 0) & (gy < S); s.pie[gy[ok], gx[ok]] = 1
    def cuerpo(s, dis, pose, dir_, dx=0, dy=0, dz=0.0, tono=1.0):
        q = meta(dis)[f'{pose}_{dir_}']; im, n, z = leer(C + dis + f'/{pose}_{dir_}'); im = im.copy()
        if tono != 1: im[..., :3] *= tono
        if '_' in pose and pose.split('_')[0] in ('arriba', 'abajo') or pose == 'costado':  # lo tendido se centra en su huella
            ys, xs = np.nonzero(im[..., 3] > 200); gy = ys + z[ys, xs] * ALTO; dx -= (xs.min() + xs.max()) / 2 - q['ax']; dy -= (gy.min() + gy.max()) / 2 - q['ay']
        s.pegar(im, n, z, q['ax'], q['ay'], dx, dy, dz); return s
    def extra(s, nom, dx=0, dy=0, dz=0.0, sobre=False, quien=True, tinte=None):
        q = json.load(open(X + nom + '.json')); im, n, z = leer(X + nom)
        if tinte is not None: im = im.copy(); im[..., :3] = np.clip(im[..., :3] * np.array(tinte), 0, 255)
        if sobre:  # se apoya en lo que haya en ese punto
            y, x = N0 + int(dy), N0 + int(dx); y2 = y
            for k in range(0, 40):
                if y - k >= 0 and s.z[y - k, x] > 0 and abs(s.z[y - k, x] * ALTO - k) < 1.6: y2 = y - k; dz = s.z[y - k, x] - 0.4
        s.pegar(im, n, z, q['ax'], q['ay'], dx, dy, dz, quien); return s
    # ---- lo tendido en el piso
    def _piso(s, m, col, z=0.12, al=255):
        g = m & (s.z < z); s.c[g, :3] = col[g]; s.c[g, 3] = al if np.isscalar(al) else al[g]; s.z[g] = z; s.n[g] = [128, 128, 254, 255]
    def charco(s, sem, k=1.0, seca=0.0, corre=(0, 0)):
        f = borrar(np.roll(np.roll(s.pie, int(corre[1]), 0), int(corre[0]), 1), int(9 * k) + 2); f = f / max(1e-6, f.max()); v = f * 1.35 - 0.44 / k + (ruido(sem, 17) - 0.5) * 0.66 + (ruido(sem + 1, 7) - 0.5) * 0.34; m = (v > 0) & (f > 0.08)
        got = (ruido(sem + 2, 4.2) > 0.8) & (f > 0.14) & (v < 0.0); m = m | got
        luz = np.clip(0.27 + 0.34 * (1 - np.clip(v * 3.2, 0, 1)) + (ruido(sem + 3, 9) - 0.5) * 0.3, 0, 0.72); R = SANGRE if seca < 0.5 else SECA; col = rampa(R, luz)
        if seca < 0.5: bri = (v > 0.1) & (ruido(sem + 4, 5, sx, sy * 3.2) > 0.86) & (v < 0.55); col[bri] = [168, 74, 60]
        s._piso(m, col, 0.12, np.where(got, 235, np.clip(150 + v * 700, 150, 246)).astype(float)); return s
    def rastro(s, sem, dx, dy, ancho=5.0):
        """El reguero de uno al que arrastraron: viene desde (dx, dy)."""
        L2 = dx * dx + 4 * dy * dy; t = np.clip((sx * dx + 4 * sy * dy) / L2, 0, 1); ox = sx - t * dx + (ruido(sem, 13, t * 90, t * 0) - 0.5) * 9; oy = 2 * (sy - t * dy); d = np.hypot(ox, oy); v = 1 - d / (ancho * (1.1 - 0.35 * t)) - (ruido(sem + 1, 4) - 0.5) * 1.1 - 0.35 * t; m = (v > 0) & (t < 0.99)
        s._piso(m, rampa(SANGRE, np.clip(0.42 - v * 0.24 + (ruido(sem + 2, 5) - 0.5) * 0.3, 0, 0.8)), 0.1, np.clip(120 + v * 180, 120, 225)); return s
    def mancha(s, sem, R, k=1.0, al=150, c=(0.3, 0.3)):
        f = borrar(s.pie, int(10 * k) + 2); f = f / max(1e-6, f.max()); v = f * 1.3 - 0.45 / k + (ruido(sem, 15) - 0.5) * 0.6 + (ruido(sem + 1, 6) - 0.5) * 0.3; m = v > 0
        s._piso(m, rampa(R, np.clip(c[0] + (ruido(sem + 2, 7) - 0.5) * c[1], 0, 1)), 0.08, np.clip(al * np.clip(v * 3, 0.25, 1), 0, 255)); return s
    def agua(s, sem, k=1.0):
        f = borrar(s.pie, int(9 * k) + 2); f = f / max(1e-6, f.max()); v = f * 1.3 - 0.55 / k + (ruido(sem, 16) - 0.5) * 0.55; m = v > 0; col = rampa(AGUA, np.clip(0.26 + (ruido(sem + 2, 11, sx, sy * 4) - 0.5) * 0.34, 0, 0.62)); b = (ruido(sem + 3, 6, sx, sy * 6) > 0.86) & (v > 0.06) | ((v > 0) & (v < 0.035) & (ruido(sem + 4, 9) > 0.45)); col[b] = AGUA[-1]
        s._piso(m, col, 0.1, np.clip(130 + v * 500, 130, 225)); return s
    # ---- la nieve: se amontona al pie, tapa lo que mira arriba, y al enterrado lo cubre
    def nieve(s, sem, alto=4.0, capa=0.5, radio=2.0):
        f = borrar(s.pie, int(8 * radio) + 3); f = f / max(1e-6, f.max()); H = np.clip(f * 1.45 - 0.3 - ruido(sem + 9, 12) * 0.42, 0, 1) ** 0.8 * alto * (0.5 + 0.8 * ruido(sem, 13)); hit = np.full((S, S), -1.0)
        for z in np.arange(alto * 1.5, -0.01, -0.25):
            gy = np.clip(np.round(yy + z * ALTO).astype(int), 0, S - 1); h = H[gy, xx]; g = (hit < 0) & (h >= z) & (h > 0.12); hit[g] = z
        g = (hit >= 0) & (hit >= s.z - 0.01); gy = np.clip(np.round(yy + np.clip(hit, 0, 99) * ALTO).astype(int), 0, S - 1); dH = H[gy, np.clip(xx + 1, 0, S - 1)] - H[gy, np.clip(xx - 1, 0, S - 1)]; dV = H[np.clip(gy + 1, 0, S - 1), xx] - H[np.clip(gy - 1, 0, S - 1), xx]
        luz = np.clip(0.72 + dH * 0.32 - dV * 0.2 + (ruido(sem + 5, 3.4) - 0.5) * 0.16, 0.05, 1); borde = borrar(hit >= 0, 2); col = rampa(NIEVE, luz * 0.82); s.c[g, :3] = col[g]; s.c[g, 3] = np.where(borde[g] > 0.62, 255, np.clip(borde[g] * 340, 60, 255)); s.z[g] = np.maximum(hit[g], 0.1); s.n[g] = np.stack([np.clip(128 - (dH[g] + dV[g]) * 40, 0, 255), np.clip(128 - (dV[g] - dH[g]) * 40, 0, 255), np.full(g.sum(), 235.0), np.full(g.sum(), 255.0)], 1)
        if capa > 0:  # lo que mira arriba queda nevado, a retazos
            up = s.n[..., 2] / 127.5 - 1; q = (s.z > 0.6) & ~g & (s.c[..., 3] > 200) & (up > 0.5) & (ruido(sem + 7, 7, sx, sy) + (up - 0.6) * 0.6 > 1 - capa * 0.75); s.c[q, :3] = rampa(NIEVE, np.clip(up * 0.72 + (ruido(sem + 8, 3, sx, sy) - 0.5) * 0.3, 0, 0.82))[q]
        return s
    def roja(s, sem, k=1.0, corre=(0, 0)):
        """La sangre que se bebió la nieve: rosada en el borde, honda en el medio, y salpicada."""
        f = borrar(np.roll(np.roll(s.pie, int(corre[1]), 0), int(corre[0]), 1), 16); f = f / max(1e-6, f.max()); v = f * 1.1 - 0.62 / k + (ruido(sem, 14) - 0.5) * 0.9 + (ruido(sem + 1, 5) - 0.5) * 0.5; tend = (s.z > -0.5) & (s.z < 5) & (s.c[..., 0] > 70) & (np.abs(s.c[..., 0] - s.c[..., 2]) < 60) & (s.c[..., 2] > s.c[..., 0]); libre = (s.c[..., 3] == 0)
        R = hexa(['#2c0507', '#4a0b0c', '#6c1513', '#8e2a25', '#ab524a', '#c08880']); L = (s.c[..., 0] * 0.3 + s.c[..., 1] * 0.59 + s.c[..., 2] * 0.11) / 255; u = np.clip(0.95 - v * 1.7, 0, 1); col = rampa(R, np.clip(u * 0.5 + L * 0.2, 0, 1)); g = tend & (v > 0) & (f > 0.08); s.c[g, :3] = col[g]
        q = libre & (v > 0) & (f > 0.08); s.c[q, :3] = rampa(R, np.clip(u * 0.7, 0, 1))[q]; s.c[q, 3] = np.clip(120 + v[q] * 420, 120, 230); s.z[q] = 0.1; s.n[q] = [128, 128, 254, 255]; return s
    def escarcha(s, sem, k=0.8, puntos=0.8):
        g = (s.c[..., 3] > 200) & (s.z > 0.3); L = (s.c[..., 0] * 0.3 + s.c[..., 1] * 0.59 + s.c[..., 2] * 0.11) / 150; up = np.clip(s.n[..., 2] / 127.5 - 1, 0, 1); v = np.clip(L * 0.95 + up * 0.16 + (ruido(sem, 5, sx, sy) - 0.5) * 0.24, 0, 1); col = rampa(HIELO, v); s.c[g, :3] = s.c[g, :3] * (1 - k) + col[g] * k
        b = g & (ruido(sem + 1, 2.6, sx, sy) > puntos) & (up > 0.3); s.c[b, :3] = HIELO[-1]; return s
    def brasas(s, sem, k=1.0):
        """La grieta que todavía arde en el quemado: líneas finas donde el ruido cruza el medio, en unas zonas y no en todas."""
        g = (s.c[..., 3] > 200) & (s.z > 0.4); d = np.abs(ruido(sem, 8, sx, sy + s.z) - 0.5); w = ruido(sem + 1, 19, sx, sy); m = g & (d < 0.028 * k) & (w > 0.5); v = np.clip((w - 0.5) * 3.2 + (1 - d / 0.03) * 0.3, 0, 1); s.c[m, :3] = rampa(ASCUA, v * 0.85)[m]
        o = g & ~m & (d < 0.07 * k) & (w > 0.54); s.c[o, :3] = s.c[o, :3] * 0.6 + np.array([92, 22, 6]) * 0.4; return s
    def polvo(s, sem, k=0.4, R=CENIZA):
        g = (s.c[..., 3] > 200) & (s.z > 0.4) & (ruido(sem, 4.5, sx, sy) + (s.n[..., 2] / 127.5 - 1) * 0.3 > 1.12 - k * 0.6); s.c[g, :3] = s.c[g, :3] * 0.45 + rampa(R, np.full((S, S), 0.72))[g] * 0.55; return s
    def fin(s):
        # la sombra que echa sobre el piso (la luz viene de arriba a la izquierda) y la de contacto
        g = s.z > 0.6; som = np.zeros((S, S)); ys, xs = np.nonzero(g & (s.c[..., 3] > 200)); z = s.z[ys, xs]
        for t in (0.0, 0.35, 0.7, 1.0): Y = np.round(ys + z * ALTO + z * 0.42 * t).astype(int); X_ = np.round(xs + z * 0.95 * t).astype(int); ok = (Y >= 0) & (Y < S) & (X_ >= 0) & (X_ < S); som[Y[ok], X_[ok]] = 1
        som = borrar(som, 2); a = np.clip(som * 1.25, 0, 1) * 118; libre = s.c[..., 3] == 0; q = libre & (a > 10); s.c[q, :3] = 4; s.c[q, 3] = a[q]; tend = (s.z > 0) & (s.z < 0.3) & (som > 0.2); s.c[tend, :3] *= (1 - som[tend] * 0.42)[:, None]
        al = s.c[..., 3] > 0; ys, xs = np.nonzero(al); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); q = np.s_[y0:y1 + 1, x0:x1 + 1]; c = np.clip(np.round(s.c[q]), 0, 255).astype(np.uint8); n = np.clip(np.round(s.n[q]), 0, 255).astype(np.uint8); z = np.clip(s.z[q], 0, 255.9); h = np.zeros(c.shape, np.uint8); so = s.z[q] > 0; h[..., 0] = np.floor(z); h[..., 1] = np.floor((z % 1) * 255); h[..., 3] = np.where(so, 255, 0); n[~so] = 0
        return dict(c=c, n=n, h=h, ax=int(N0 - x0), ay=int(N0 - y0))

def luma(c): return c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11
BUITRE = (1.75, 1.45, 1.0); ARENA = hexa(['#5f4c35', '#756045', '#8b7455', '#a08866', '#b49b77', '#c6ae8a'])
HONDO = hexa(['#040a12', '#081522', '#0e2436', '#17384d', '#265267', '#3f7286', '#6697a6', '#9ec0c9'])
def helado(v, dis=None, pose=None, dir_='s', dx=0, dy=0, dz=0.0, sem=1, luz=0.0):
    """Uno encerrado en el hielo: se ve por la masa madre (`hielo_<v>_v`), hundido, azul y un poco corrido por las vetas; el hielo de adelante le pasa por encima. Lo que asoma del bloque queda afuera, escarchado."""
    s = Hoja().extra('hielo_' + v); m = Hoja().extra('hielo_' + v + '_v'); ven = (m.c[..., 3] > 200) & (np.abs(m.z - s.z) < 1.2); base = s.c.copy(); L = luma(base)
    veta = ruido(sem, 2.6, sx + 0.0, sy * 0.06); nube = ruido(sem + 1, 13, sx, sy * 0.7); canto = borrar(ven, 5)
    if dis:
        b = Hoja().cuerpo(dis, pose, dir_, dx, dy, dz); cor = np.round((veta - 0.5) * 3.4).astype(int); X2 = np.clip(xx + cor, 0, S - 1); bc = b.c[yy, X2]; hay = bc[..., 3] > 200
        halo = borrar(hay, 9); halo = halo / max(1e-6, halo.max()); g = ven; s.c[g, :3] *= (1 - 0.46 * halo * np.clip(canto * 1.3, 0, 1))[g][:, None]
        lb = luma(bc) / 255; tin = rampa(HONDO, np.clip(lb * 2.7 + 0.2, 0, 1)); q = hay & ven; k = np.clip(0.8 - 0.42 * nube - 0.3 * (veta > 0.72), 0.24, 0.8) * np.clip(canto * 2.4 - 0.75, 0, 1); den = bc[..., :3] * 0.3 + tin * 0.76; s.c[q, :3] = (s.c[q, :3] * (1 - k[q][:, None]) + den[q] * k[q][:, None])
        brillo = ven & (L > np.percentile(L[ven], 91)); s.c[brillo, :3] = s.c[brillo, :3] * 0.35 + base[brillo, :3] * 0.65
        if v == 'rota':  # de la rotura para arriba está afuera
            f = (b.c[..., 3] > 200) & ~ven & (b.z > 26) & (b.z >= s.z - 6); s.c[f] = b.c[f]; s.n[f] = b.n[f]; s.z[f] = b.z[f]; w = f; Lf = luma(b.c) / 150; col = rampa(HIELO, np.clip(Lf + (ruido(sem + 5, 5, sx, sy) - 0.5) * 0.25, 0, 1)); s.c[w, :3] = s.c[w, :3] * 0.45 + col[w] * 0.55
    if luz:  # la que guarda una luz: late adentro, más clara en las vetas
        r = np.hypot(sx / 17.0, (sy + 46) / 34.0); f = np.clip(1.15 - r, 0, 1) ** 1.3 * (0.65 + 0.7 * veta) * luz; s.c[ven, :3] = np.minimum(255, s.c[ven, :3] + (np.array([150, 214, 232]) * f[..., None])[ven])
    return s
def mecida(horca, cuelgan, n=8, amp=2.3, arriba=92, antes=None, despues=None):
    """Lo que cuelga se mece: la soga y el cuerpo se corren fila por fila según cuánto les falta hasta la viga. Un cuadro por paso, y vuelve al mismo sitio."""
    L = []
    for f in range(n):
        s = Hoja()
        for i, (dis, pose, dir_, dx, dz, extra) in enumerate(cuelgan):
            t = Hoja(); 
            if dis: t.cuerpo(dis, pose, dir_, dx, 0, dz); t.extra('soga', dx, 0, arriba - 20)
            else: t.extra('soga_lazo', dx, 0, arriba - 30)
            if extra: extra(t)
            an = np.tan(np.radians(amp * np.sin((f / n + i * 0.37) * 2 * np.pi))); py = N0 - arriba * ALTO; cor = np.round((np.arange(S) - py) * an).astype(int); cor[np.arange(S) < py] = 0; X2 = np.clip(xx - cor[:, None], 0, S - 1)
            t.c = t.c[yy, X2]; t.n = t.n[yy, X2]; t.z = t.z[yy, X2]; g = (t.c[..., 3] > 0) & (t.z >= s.z); s.c[g] = t.c[g]; s.n[g] = t.n[g]; s.z[g] = t.z[g]
        s.extra(horca); 
        if despues: despues(s)
        L.append(s)
    return L
B = lambda *a, **k: Hoja().cuerpo(*a, **k)
def cuervos(h, sem, n=3):
    r = np.random.RandomState(sem); P = [('cuervo_a', -4, 1, True), ('cuervo_b', 27, 9, False), ('cuervo_d', -31, 5, False), ('cuervo_c', 12, 17, False)]
    for nom, x, y, sobre in P[:n]: h.extra(nom, x + r.randint(-3, 4), y + r.randint(-2, 3), sobre=sobre)
    return h
def flechas(h, sem, n=3):
    r = np.random.RandomState(sem); F = ['flecha_a', 'flecha_b', 'flecha_c']
    for i in range(n): h.extra(F[i % 3], r.randint(-9, 10), r.randint(-3, 5), sobre=True, quien=False)
    return h
def montones(L, sem, sangre=True):
    h = Hoja()
    for dis, po, di, x, y, z in L: h.cuerpo(dis, po, di, x, y, z)
    return h.charco(sem, 1.15) if sangre else h
# ------------------------------------------------------------------ quién va en cada pieza de siempre
RECETAS = {
  'hie2_columna|guerrero': [lambda: helado('guerrero', 'barbaro', 'atrapado_a', 's', 0, 1, 3, 401), lambda: helado('guerrero', 'soldado', 'atrapado_c', 's', 0, 1, 3, 402), lambda: helado('guerrero', 'explorador', 'atrapado_b', 'so', 0, 1, 3, 403)],
  'hie2_columna|demonio': [lambda: helado('demonio', 'barbaro', 'atrapado_c', 'so', 0, 0, 12, 411), lambda: helado('demonio', 'soldado', 'atrapado_a', 'so', 0, 0, 10, 412), lambda: helado('demonio', 'barbara', 'atrapado_a', 's', 0, 0, 14, 413)],
  'hie2_columna|craneo': [lambda: helado('craneo', 'huesos', 'ahorcado', 's', 0, 1, 4, 421), lambda: helado('craneo', 'barbaro', 'rodillas_vencido', 's', 0, 2, 3, 422)],
  'hie2_columna|bruja': [lambda: helado('bruja', 'barbara', 'atrapado_c', 's', 0, 1, 5, 431), lambda: helado('bruja', 'barbara', 'atrapado_b', 'so', 0, 1, 4, 432)],
  'hie2_columna|vacia': [lambda: helado('vacia', sem=441, luz=0.95)],
  'hie2_columna|rota': [lambda: helado('rota', 'barbaro', 'atrapado_a', 's', 0, 0, 3, 451), lambda: helado('rota', 'soldado', 'atrapado_c', 'so', 0, 0, 3, 452), lambda: helado('rota', 'barbara', 'atrapado_a', 'so', 0, 0, 3, 453)],
  'hie_cuerpo|de_pie': [lambda: helado('craneo', 'soldado', 'atrapado_b', 's', 0, 1, 3, 456), lambda: helado('guerrero', 'barbara', 'atrapado_a', 'so', 0, 1, 3, 457)],
  'hie_cuerpo|acostado': [lambda: helado('losa_a', 'barbaro', 'arriba_a', 'o', 0, 3, 7, 458), lambda: helado('losa_b', 'soldado', 'arriba_b', 'e', 0, 3, 7, 459)],
  'hie_cuerpo|bestia': [lambda: helado('losa_b', 'barbara', 'arriba_b', 'o', 0, 3, 7, 460), lambda: helado('losa_a', 'huesos', 'arriba_a', 'e', 0, 3, 7, 455)],
  'nie2_horca|vacia': [lambda: mecida('horca_n', [(None, 0, 0, 35, 0, None)], amp=3)],
  'nie2_horca|ahorcado': [lambda: mecida('horca_n', [('barbaro', 'ahorcado', 's', 35, 12, lambda t: t.escarcha(461, 0.3, 0.95))]), lambda: mecida('horca_n', [('barbara', 'ahorcado', 'so', 35, 13, lambda t: t.escarcha(462, 0.3, 0.95))]), lambda: mecida('horca_n', [('soldado', 'ahorcado', 'se', 35, 12, lambda t: t.escarcha(463, 0.3, 0.95))])],
  'nie2_horca|jaula': [lambda: B('huesos', 'sentado', 's', 34, 0, 34).extra('horca_jaula')],
  'nie2_horca|doble': [lambda: mecida('horca_nd', [('barbaro', 'ahorcado', 'so', 37, 12, lambda t: t.escarcha(471, 0.3, 0.95)), ('soldado', 'ahorcado', 's', -37, 12, lambda t: t.escarcha(472, 0.3, 0.95))])],
  'par_horca|simple': [lambda: mecida('horca_p', [(None, 0, 0, 35, 0, None)], amp=3, arriba=93)],
  'par_horca|ahorcado': [lambda: mecida('horca_p', [('campesino', 'ahorcado', 's', 35, 13, None)], arriba=93), lambda: mecida('horca_p', [('viejo', 'ahorcado', 'so', 35, 13, None)], arriba=93), lambda: mecida('horca_p', [('pastora', 'ahorcado', 'se', 35, 14, None)], arriba=93)],
  'par_horca|doble': [lambda: mecida('horca_pd', [('campesino', 'ahorcado', 'so', 37, 13, None), ('pastora', 'ahorcado', 's', -37, 14, None)], arriba=93), lambda: mecida('horca_pd', [('soldado', 'ahorcado', 's', 37, 13, None), ('preso', 'ahorcado', 'se', -37, 13, None)], arriba=93)],
  'par_horca|con_cuervos': [lambda: mecida('horca_p', [('preso', 'ahorcado', 's', 35, 13, lambda t: t.extra('cuervo_a', 30, 0, 71))], arriba=93, despues=lambda s: s.extra('cuervo_c', 12, 0, 97)), lambda: mecida('horca_p', [('huesos', 'ahorcado', 'so', 35, 13, None)], arriba=93, despues=lambda s: s.extra('cuervo_c', 20, 0, 97).extra('cuervo_a', -4, 0, 103))],
  'des2_caravana|emboscada': [lambda: flechas(B('nomada', 'arriba_a', 'so', 62, 30).cuerpo('nomada', 'abajo_a', 'se', -30, 42).cuerpo('nomada', 'costado', 'so', 8, 50), 481, 0).charco(481, 1.1).extra('caravana_a').extra('flecha_a', -22, -34, 21, quien=False).extra('flecha_c', 8, -20, 24, quien=False).extra('buitre_b', 92, 34, tinte=BUITRE).extra('buitre_a', -62, 34, tinte=BUITRE),
    lambda: B('nomada', 'arriba_b', 'e', 60, 32).cuerpo('nomada', 'abajo_b', 'so', -22, 46).charco(482, 1.1).extra('caravana_a').extra('flecha_b', 2, -24, 26, quien=False).extra('buitre_b', 32, 50, tinte=BUITRE)],
  'des2_caravana|abandonada': [lambda: B('bebido', 'sentado', 'so', -40, 20).polvo(483).extra('caravana_b').extra('buitre_c', 30, 6, 12, tinte=BUITRE), lambda: B('bebida', 'costado', 'se', -58, 26).polvo(484).extra('caravana_b')],
  'des2_caravana|enterrada': [lambda: Hoja().extra('caravana_c'), lambda: Hoja().extra('caravana_c').extra('buitre_c', -38, -26, 31, tinte=BUITRE)],
  'des2_camello_muerto|tendido': [lambda: Hoja().extra('camello_a').mancha(485, SECA, 0.7, 90)],
  'des2_camello_muerto|podrido': [lambda: Hoja().extra('camello_a').mancha(486, SECA, 1.0, 140).extra('buitre_b', -28, 22, tinte=BUITRE)],
  'des2_camello_muerto|con_carga': [lambda: Hoja().extra('camello_b'), lambda: Hoja().extra('camello_b').extra('buitre_a', -44, 10, tinte=BUITRE)],
  'des2_camello_muerto|con_buitres': [lambda: Hoja().extra('camello_a').mancha(487, SECA, 1.0, 140).extra('buitre_a', -8, -2, 20, tinte=BUITRE).extra('buitre_b', -34, 20, tinte=BUITRE).extra('buitre_c', 46, 10, tinte=BUITRE)],
  'des2_camello_muerto|momificado': [lambda: Hoja().extra('camello_a').polvo(488, 0.5, ARENA)],
  'des2_buitres|comiendo': [lambda: B('nomada', 'arriba_b', 'so').charco(491, 1.1).extra('buitre_b', 28, 10, tinte=BUITRE).extra('buitre_a', -3, 0, 9, tinte=BUITRE), lambda: B('nomada', 'abajo_b', 'se').charco(492, 1.1).extra('buitre_b', -30, 9, tinte=BUITRE).extra('buitre_c', 6, 0, 9, tinte=BUITRE)],
  'des2_buitres|posados': [lambda: Hoja().extra('buitre_a', -14, 4, tinte=BUITRE).extra('buitre_c', 17, -6, tinte=BUITRE)],
  'par_cadaver|campesino': [lambda: B('campesino', 'arriba_a', 'so').charco(11), lambda: B('viejo', 'abajo_a', 'se').charco(12), lambda: B('campesino', 'costado', 'so').charco(13), lambda: B('viejo', 'arriba_b', 'o').charco(14), lambda: B('campesino', 'abajo_b', 'e').charco(15), lambda: B('pastora', 'arriba_b', 'no').charco(16)],
  'par_cadaver|soldado': [lambda: B('soldado', 'arriba_b', 'so').charco(21, 1.1), lambda: B('soldado_b', 'abajo_a', 'o').charco(22), lambda: B('soldado', 'costado', 'se').charco(23), lambda: B('soldado_b', 'arriba_a', 'e').charco(24, 1.1), lambda: B('soldado', 'abajo_b', 'so').charco(25), lambda: B('soldado_b', 'arriba_c', 'se').charco(26),
    lambda: B('nomada', 'arriba_a', 'so').charco(27), lambda: B('nomada', 'abajo_a', 'se').charco(28), lambda: B('nomada', 'costado', 'so').charco(29), lambda: B('nomada', 'arriba_b', 'e').charco(30)],
  'par_cadaver|flechado': [lambda: flechas(B('soldado', 'abajo_a', 'so'), 31).charco(31), lambda: flechas(B('soldado_b', 'abajo_b', 'se'), 32).charco(32), lambda: flechas(B('soldado', 'arriba_c', 'o'), 33, 4).charco(33), lambda: flechas(B('campesino', 'abajo_a', 'e'), 34).charco(34),
    lambda: flechas(B('nomada', 'abajo_b', 'so'), 35).charco(35), lambda: flechas(B('nomada', 'arriba_b', 'se'), 36, 4).charco(36)],
  'par_cadaver|esqueleto': [lambda: B('huesos', 'arriba_a', 'so').mancha(41, SECA, 0.9, 120), lambda: B('huesos', 'arriba_b', 'e').mancha(42, SECA, 0.9, 110), lambda: B('huesos', 'abajo_a', 'se').mancha(43, SECA, 0.9, 110), lambda: B('huesos', 'costado', 'so').mancha(44, SECA, 0.9, 110), lambda: B('huesos', 'arriba_c', 'o').mancha(45, SECA, 0.9, 110)],
  'par_cadaver|con_cuervos': [lambda: cuervos(B('pastora', 'arriba_a', 'so').charco(51), 51), lambda: cuervos(B('pastora', 'arriba_b', 'e').charco(52), 52, 4), lambda: cuervos(B('pastora', 'abajo_b', 'se').charco(53), 53), lambda: cuervos(B('pastora', 'costado', 'so').charco(54), 54, 4)],
  'sel2_cadaver|explorador': [lambda: flechas(B('explorador', 'abajo_a', 'so'), 61, 2).charco(61), lambda: B('explorador', 'arriba_a', 'se').charco(62), lambda: B('explorador', 'arriba_b', 'o').charco(63), lambda: flechas(B('explorador', 'costado', 'so'), 64, 2).charco(64)],
  'sel2_cadaver|tribal': [lambda: B('tribal', 'arriba_b', 'so').charco(71), lambda: B('tribal', 'abajo_a', 'e').charco(72), lambda: B('tribal', 'arriba_a', 'se').charco(73), lambda: B('tribal', 'costado', 'so').charco(74), lambda: B('tribal', 'abajo_b', 'o').charco(75)],
  'sel2_cadaver|enredado': [lambda: B('explorador', 'arriba_c', 'so').extra('lianas', quien=False).extra('helecho_a', -29, 8), lambda: B('tribal', 'arriba_a', 'se').extra('lianas', quien=False).extra('helecho_b', 26, 9), lambda: B('explorador', 'abajo_b', 'e').extra('lianas', quien=False).extra('helecho_a', 24, -9)],
  'sel2_cadaver|esqueleto': [lambda: B('huesos', 'arriba_a', 'se').extra('lianas', quien=False).extra('helecho_a', 27, 8), lambda: B('huesos', 'arriba_c', 'so').extra('lianas', quien=False), lambda: B('huesos', 'abajo_a', 'o').extra('helecho_b', -20, 10).extra('helecho_a', 22, -8)],
  'nie2_cadaver|barbaro': [lambda: B('barbaro', 'arriba_a', 'so').nieve(81, 3.4, 0.42).roja(81), lambda: B('barbaro', 'abajo_a', 'se').nieve(82, 3.4, 0.45).roja(82), lambda: B('barbara', 'arriba_b', 'e').nieve(83, 3.2, 0.4).roja(83), lambda: B('barbaro', 'costado', 'so').nieve(84, 3.6, 0.45).roja(84), lambda: B('barbaro', 'arriba_b', 'o').nieve(85, 3.2, 0.42).roja(85), lambda: B('barbara', 'costado', 'se').nieve(86, 3.4, 0.4).roja(86)],
  'nie2_cadaver|soldado': [lambda: B('soldado', 'arriba_a', 'se').nieve(91, 3.4, 0.42).roja(91), lambda: B('soldado_b', 'abajo_b', 'so').nieve(92, 3.4, 0.42).roja(92), lambda: B('soldado', 'arriba_c', 'e').nieve(93, 3.4, 0.4).roja(93), lambda: B('soldado_b', 'costado', 'so').nieve(94, 3.6, 0.45).roja(94), lambda: B('soldado', 'abajo_a', 'o').nieve(95, 3.2, 0.42).roja(95)],
  'nie2_cadaver|enterrado': [lambda: B('barbaro', 'arriba_a', 'so').escarcha(101, 0.35).nieve(101, 8.5, 0.7), lambda: B('soldado', 'arriba_b', 'se').escarcha(102, 0.35).nieve(102, 8.0, 0.7), lambda: B('barbara', 'arriba_a', 'e').escarcha(103, 0.35).nieve(103, 8.5, 0.7), lambda: B('barbaro', 'abajo_a', 'o').escarcha(104, 0.35).nieve(104, 8.5, 0.7)],
  'nie2_cadaver|cuervos': [lambda: cuervos(B('barbaro', 'arriba_b', 'so').nieve(111, 3.0, 0.25).roja(111), 111, 4), lambda: cuervos(B('barbara', 'arriba_a', 'se').nieve(112, 3.0, 0.25).roja(112), 112), lambda: cuervos(B('soldado', 'arriba_c', 'o').nieve(113, 3.0, 0.25).roja(113), 113, 4)],
  'nie2_cadaver|esqueleto': [lambda: B('huesos', 'arriba_a', 'so').nieve(121, 4.2, 0.35), lambda: B('huesos', 'costado', 'se').nieve(122, 4.2, 0.35), lambda: B('huesos', 'abajo_a', 'e').nieve(123, 4.2, 0.35), lambda: B('huesos', 'arriba_b', 'o').nieve(124, 4.2, 0.35)],
  'nie2_cadaver|congelado': [lambda: B('soldado', 'sentado', 'so').escarcha(131, 0.78).nieve(131, 5.0, 0.55), lambda: B('barbaro', 'rodillas_vencido', 'so').escarcha(132, 0.78).nieve(132, 5.0, 0.55), lambda: B('barbaro', 'sentado', 'se').escarcha(133, 0.78).nieve(133, 5.2, 0.55), lambda: B('barbara', 'sentado', 'so').escarcha(134, 0.76).nieve(134, 5.0, 0.55), lambda: B('barbara', 'rodillas_vencido', 'se').escarcha(135, 0.76).nieve(135, 5.0, 0.5), lambda: B('soldado', 'costado', 'so').escarcha(136, 0.8).nieve(136, 4.6, 0.55)],
  'hie2_cadaver|tendido': [lambda: B('soldado', 'arriba_a', 'so').escarcha(141, 0.86).nieve(141, 2.6, 0.3), lambda: B('barbaro', 'arriba_b', 'se').escarcha(142, 0.86).nieve(142, 2.6, 0.3), lambda: B('soldado_b', 'abajo_a', 'e').escarcha(143, 0.86).nieve(143, 2.6, 0.3), lambda: B('barbara', 'costado', 'so').escarcha(144, 0.86).nieve(144, 2.6, 0.3)],
  'hie2_cadaver|arrodillado': [lambda: B('barbaro', 'rodillas_vencido', 'so').escarcha(151, 0.88).nieve(151, 3.0, 0.4), lambda: B('soldado', 'rodillas_vencido', 'se').escarcha(152, 0.88).nieve(152, 3.0, 0.4), lambda: B('barbara', 'rodillas_vencido', 'so').escarcha(153, 0.88).nieve(153, 3.0, 0.4), lambda: B('barbaro', 'sentado', 'so').escarcha(154, 0.88).nieve(154, 3.0, 0.4)],
  'hie2_cadaver|abrazados': [lambda: B('barbaro', 'sentado', 'so', -5, -2).cuerpo('barbara', 'rodillas_vencido', 'no', 5, 5).escarcha(161, 0.88).nieve(161, 3.4, 0.45), lambda: B('barbaro', 'costado', 'so', -3, -3).cuerpo('barbara', 'costado', 'no', 5, 4).escarcha(162, 0.88).nieve(162, 3.2, 0.45)],
  'hie2_cadaver|esqueleto': [lambda: B('huesos', 'arriba_a', 'se').escarcha(171, 0.7).nieve(171, 2.8, 0.3), lambda: B('huesos', 'sentado', 'so').escarcha(172, 0.7).nieve(172, 3.0, 0.35), lambda: B('huesos', 'rodillas_vencido', 'so').escarcha(173, 0.7).nieve(173, 3.0, 0.35), lambda: B('huesos', 'abajo_b', 'e').escarcha(174, 0.7).nieve(174, 2.8, 0.3)],
  'inf2_cuerpos|desollado': [lambda: B('desollado', 'arriba_b', 'so').charco(181, 1.2), lambda: B('desollado', 'abajo_a', 'se').charco(182, 1.2), lambda: B('desollado', 'costado', 'so').charco(183, 1.15), lambda: B('desollado', 'arriba_a', 'e').charco(184, 1.2)],
  'inf2_cuerpos|calcinado': [lambda: B('quemado', 'arriba_a', 'so').brasas(191).mancha(191, CARBON, 1.1, 190), lambda: B('quemado', 'costado', 'se').brasas(192).mancha(192, CARBON, 1.1, 190), lambda: B('quemado', 'abajo_a', 'e').brasas(193).mancha(193, CARBON, 1.1, 190), lambda: B('quemado', 'sentado', 'so').brasas(194).mancha(194, CARBON, 1.1, 190), lambda: B('quemado', 'rodillas_vencido', 'so').brasas(195).mancha(195, CARBON, 1.1, 190), lambda: B('quemado', 'arriba_b', 'o').brasas(196).mancha(196, CARBON, 1.1, 190)],
  'inf2_cuerpos|arrastrado': [lambda: B('preso', 'abajo_a', 'o', 14, 5).rastro(201, -62, -18).charco(201, 0.8), lambda: B('desnudo', 'arriba_c', 'e', -12, 4).rastro(202, 60, -20).charco(202, 0.8), lambda: B('preso', 'arriba_b', 'so', 8, 6).rastro(203, -46, -26).charco(203, 0.8)],
  'inf2_cuerpos|monton': [lambda: montones([('desnudo', 'arriba_a', 'so', -10, -6, 0), ('preso', 'abajo_a', 'se', 12, -4, 0), ('quemado', 'arriba_b', 'e', 0, 6, 1), ('desollado', 'costado', 'so', -3, 1, 9), ('preso', 'arriba_c', 'se', 4, 2, 15)], 211), lambda: montones([('preso', 'arriba_b', 'o', -8, -5, 0), ('desollado', 'abajo_b', 'so', 10, -3, 0), ('desnudo', 'costado', 'se', -2, 7, 1), ('quemado', 'arriba_a', 'so', 3, 1, 10), ('desnudo', 'abajo_a', 'e', -3, 2, 15)], 212)],
  'ahg_marino_ahogado|tendido': [lambda: B('marino', 'arriba_a', 'so').agua(221), lambda: B('marino', 'arriba_b', 'e').agua(222), lambda: B('marino', 'costado', 'se').agua(223), lambda: B('marino', 'arriba_c', 'o').agua(224)],
  'ahg_marino_ahogado|boca_abajo': [lambda: B('marino', 'abajo_a', 'so').agua(231), lambda: B('marino', 'abajo_b', 'se').agua(232), lambda: B('marino', 'abajo_a', 'e').agua(233)],
  'ahg_marino_ahogado|sentado': [lambda: B('marino', 'sentado', 'so').agua(241), lambda: B('marino', 'sentado', 'se').agua(242), lambda: B('marino', 'sentado', 's').agua(243)],
  'ahg_marino_ahogado|enredado': [lambda: B('marino', 'arriba_b', 'so').extra('red', quien=False).agua(251), lambda: B('marino', 'costado', 'so').extra('red', quien=False).agua(252), lambda: B('marino', 'abajo_a', 'e').extra('red', quien=False).agua(253), lambda: B('marino', 'arriba_a', 'se').extra('red', quien=False).agua(254)],
  'ahg_marino_ahogado|contra_ancla': [lambda: B('marino', 'sentado', 'so', 4, 4).extra('ancla').agua(261), lambda: B('marino', 'sentado', 's', 3, 5).extra('ancla').agua(262)],
  'sed_cuerpo_seco|tendido': [lambda: B('bebido', 'arriba_a', 'so').polvo(271).mancha(271, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebida', 'arriba_b', 'e').polvo(272).mancha(272, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebido', 'arriba_c', 'se').polvo(273).mancha(273, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebida', 'arriba_a', 'o').polvo(274).mancha(274, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebido', 'costado', 'so').polvo(275).mancha(275, CENIZA, 0.6, 105, (0.4, 0.4))],
  'sed_cuerpo_seco|boca_abajo': [lambda: B('bebido', 'abajo_a', 'se').polvo(281).mancha(281, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebido', 'abajo_b', 'so').polvo(282).mancha(282, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebido', 'abajo_a', 'o').polvo(283).mancha(283, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebida', 'costado', 'se').polvo(284).mancha(284, CENIZA, 0.6, 105, (0.4, 0.4))],
  'sed_cuerpo_seco|sentado': [lambda: B('bebido', 'sentado', 'so').polvo(291).mancha(291, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebida', 'sentado', 'se').polvo(292).mancha(292, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebido', 'sentado', 's').polvo(293).mancha(293, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebida', 'sentado', 'so').polvo(294).mancha(294, CENIZA, 0.6, 105, (0.4, 0.4))],
  'sed_cuerpo_seco|de_rodillas': [lambda: B('bebido', 'rodillas_sed', 'so').polvo(301).mancha(301, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebida', 'rodillas_sed', 'se').polvo(302).mancha(302, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebido', 'rodillas_vencido', 'so').polvo(303).mancha(303, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebido', 'rodillas_sed', 's').polvo(304).mancha(304, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebida', 'rodillas_vencido', 'se').polvo(305).mancha(305, CENIZA, 0.6, 105, (0.4, 0.4)), lambda: B('bebida', 'rodillas_sed', 'so').polvo(306).mancha(306, CENIZA, 0.6, 105, (0.4, 0.4))],
  'min_minero_muerto|tendido': [lambda: B('minero', 'arriba_a', 'so').extra('farol', -30, 9).charco(311), lambda: B('minero', 'abajo_a', 'se').extra('farol', 33, 10).charco(312), lambda: B('minero', 'costado', 'so').extra('farol', -26, 10).charco(313), lambda: B('minero', 'arriba_b', 'e').extra('farol', -26, 12).charco(314)],
  'min_minero_muerto|aplastado': [lambda: B('minero', 'abajo_a', 'so').extra('rocas', 4, -3).charco(321, 1.1), lambda: B('minero', 'arriba_a', 'se').extra('rocas', 8, 0).charco(322, 1.1)],
  'min_minero_muerto|esqueleto': [lambda: B('huesos', 'arriba_a', 'so').extra('farol', -29, 9).polvo(331, 0.3), lambda: B('huesos', 'costado', 'se').extra('farol', 24, 10).polvo(332, 0.3), lambda: B('huesos', 'abajo_b', 'o').extra('farol', 28, 10).polvo(333, 0.3)],
  'hor_pila_cadaveres|chica': [lambda: montones([('campesino', 'arriba_a', 'so', -9, -5, 0), ('preso', 'abajo_a', 'se', 11, -3, 0), ('soldado', 'costado', 'so', 1, 5, 5), ('viejo', 'arriba_b', 'e', 0, 1, 12)], 341), lambda: montones([('preso', 'arriba_b', 'o', -8, -4, 0), ('campesino', 'costado', 'so', 10, -2, 0), ('desnudo', 'abajo_a', 'se', 2, 4, 6), ('pastora', 'arriba_a', 'so', -2, 2, 12)], 342)],
  'hor_pila_cadaveres|grande': [lambda: montones([('campesino', 'arriba_a', 'so', -26, -9, 0), ('soldado', 'abajo_a', 'se', 24, -10, 0), ('preso', 'arriba_b', 'e', -8, 9, 0), ('desnudo', 'costado', 'so', 20, 8, 0), ('viejo', 'arriba_c', 'se', -20, 2, 8), ('campesino', 'abajo_b', 'so', 10, -4, 8), ('preso', 'costado', 'se', -4, 4, 13), ('soldado_b', 'arriba_a', 'so', 12, 2, 17), ('desnudo', 'abajo_a', 'e', -6, -1, 21), ('pastora', 'arriba_b', 'so', 3, 1, 27)], 351)],
  'hor_pila_cadaveres|quemada': [lambda: montones([('quemado', 'arriba_a', 'so', -14, -6, 0), ('quemado', 'abajo_a', 'se', 14, -5, 0), ('quemado', 'costado', 'so', 2, 7, 1), ('quemado', 'arriba_b', 'e', -6, 1, 9), ('quemado', 'abajo_b', 'so', 8, 1, 13), ('quemado', 'arriba_c', 'se', 0, 0, 19)], 361, False).brasas(361, 1.3).mancha(361, CARBON, 1.3, 205), lambda: montones([('quemado', 'abajo_b', 'se', -14, -5, 0), ('quemado', 'arriba_b', 'so', 13, -6, 0), ('quemado', 'arriba_a', 'e', 0, 7, 1), ('quemado', 'costado', 'so', 5, 1, 10), ('quemado', 'abajo_a', 'se', -6, 1, 14), ('quemado', 'rodillas_vencido', 'so', 2, 0, 18)], 362, False).brasas(362, 1.3).mancha(362, CARBON, 1.3, 205)],
}
# en el desierto, los soldados son gente de la arena: qué caras van en cada acto (las demás actos usan las que no están acá)
POR_ACTO = {'par_cadaver|soldado': {'2': [6, 7, 8, 9]}, 'par_cadaver|flechado': {'2': [4, 5]}}
GRUPO = {'nie2_horca': 'f', 'hie2_columna': 'f', 'hie_cuerpo': 'f', 'par_horca': 'h', 'des2': 'g', 'par': 'a', 'min': 'a', 'sel2': 'b', 'nie2': 'c', 'hie2': 'c', 'inf2': 'd', 'hor': 'd', 'ahg': 'e', 'sed': 'e'}

if __name__ == '__main__':
    modo = sys.argv[1]
    if modo == 'lamina':
        ids = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'todo' else None; sal = sys.argv[3] if len(sys.argv) > 3 else '/tmp/w/muertos/lam.png'; Z = int(os.environ.get('Z', '2')); W, H = int(os.environ.get('AN', '132')), int(os.environ.get('AL', '108')); COLS = int(os.environ.get('COLS', '10')); L = []
        for k, fs in RECETAS.items():
            if ids and not any(k.startswith(i) for i in ids): continue
            for f in fs:
                r = f(); r = r if isinstance(r, list) else [r]; L += [(k, q.fin()) for q in r[::max(1, len(r) // 2)]]
        o = Image.new('RGB', (COLS * W, ((len(L) + COLS - 1) // COLS) * H), tuple(int(v) for v in os.environ.get('FONDO', '62,58,50').split(',')))
        for n, (k, q) in enumerate(L): im = Image.fromarray(q['c'], 'RGBA'); o.paste(im, ((n % COLS) * W + W // 2 - q['ax'], (n // COLS) * H + int(H * float(os.environ.get('PIE', '0.66'))) - q['ay']), im)
        o.resize((o.width * Z, o.height * Z), Image.NEAREST).save(sal); print(sal, o.size, len(L))

    if modo == 'hornear':
        # un atlas por tierra (así cada zona baja solo los suyos), sin pérdida, con sus gemelos de relieve y de alto
        man = json.load(open(os.path.join(A, 'manifiesto.json'))); sello = time.strftime('%d%H%M'); viejos = [k for k in man['atlas'] if k.startswith('o_muertos_')]
        for k in viejos:
            for t, n in (('atlas', k), ('rel', k + '_n'), ('rel', k + '_h')):
                v = man.get(t, {}).pop(n, None)
                if v and os.path.exists(os.path.join(A, v[0])): os.remove(os.path.join(A, v[0]))
        ids = sys.argv[2].split(',') if len(sys.argv) > 2 else None; G = {}
        for k, fs in RECETAS.items():
            if k not in man['o']: print('NO ESTÁ', k); continue
            G.setdefault(GRUPO.get(k.split('|')[0], GRUPO.get(k.split('_')[0])), []).append((k, [[q.fin() for q in (r if isinstance(r, list) else [r])] for r in (f() for f in fs)]))
        for g, L in sorted(G.items()):
            L = [(k, [q for c in cs for q in c], len(cs[0])) for k, cs in L]; todo = sorted([(k, i, q) for k, qs, _ in L for i, q in enumerate(qs)], key=lambda t: -t[2]['c'].shape[0]); AN = 1024; x = y = fila = 0; pos = {}
            for k, i, q in todo:
                h, w = q['c'].shape[:2]
                if x + w > AN: x = 0; y += fila + 1; fila = 0
                pos[(k, i)] = (x, y); x += w + 1; fila = max(fila, h)
            H = y + fila + 1; W = AN; nom = f'o_muertos_{g}'; hojas = {'c': np.zeros((H, W, 4), np.uint8), 'n': np.zeros((H, W, 4), np.uint8), 'h': np.zeros((H, W, 4), np.uint8)}
            for k, i, q in todo:
                X0, Y0 = pos[(k, i)]; h, w = q['c'].shape[:2]
                for t in 'cnh': hojas[t][Y0:Y0 + h, X0:X0 + w] = q[t]
            for t, suf, tabla in (('c', '', 'atlas'), ('n', '_n', 'rel'), ('h', '_h', 'rel')):
                f = f'{nom}_{sello}{suf}.webp'; Image.fromarray(hojas[t], 'RGBA').save(os.path.join(A, f), 'WEBP', lossless=True, method=6); man[tabla][nom + suf] = [f, W, H]
            for k, qs, cn in L:
                fr = [[nom, *pos[(k, i)], q['c'].shape[1], q['c'].shape[0], q['ax'], q['ay']] for i, q in enumerate(qs)]; e = man['o'][k]; e['f'] = fr[:cn]; e['caras'] = fr; e.pop('porActo', None); e.pop('cn', None)
                if cn > 1: e['cn'] = cn; e['t'] = 5
                else: e['t'] = e.get('t') or 3
                if k in POR_ACTO: e['porActo'] = POR_ACTO[k]
            print(nom, W, H, len(todo), 'cuadros', sum(os.path.getsize(os.path.join(A, man[t][nom + s_][0])) for t, s_ in (('atlas', ''), ('rel', '_n'), ('rel', '_h'))) // 1024, 'KB')
        json.dump(man, open(os.path.join(A, 'manifiesto.json'), 'w'), separators=(',', ':'))
