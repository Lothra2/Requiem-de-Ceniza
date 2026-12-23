"""Arma la vista de cada zona para los portales (la segunda mitad de vistas_zona.cjs): su pieza con más carácter en el medio, el piso delante y la bruma de esa tierra
detrás, en dos capas de 88 x 128 (lo de atrás y lo de adelante con su máscara) para que en el portal se corran a distinto paso. Escribe
juego/public_prueba/mov/extra/portales/{vistas.webp,vistas.json}.  Uso: python3 juego/hornear/vistas_zona.py <carpeta de capturas> [lamina.png]   (TODAS=lamina todas las candidatas)"""
import glob, json, os, re, sys, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter
D = sys.argv[1]; R = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../public_prueba/mov/extra/portales'); W, H, C = 88, 128, 10
# la bruma de cada tierra (lo que se ve al fondo) y la candidata elegida a ojo mirando la lámina de todas (la 0 si no está)
BRUMA = [('zs', (92, 20, 26)), ('a1_guarida', (62, 30, 24)), ('a1_(mina|cueva)', (54, 42, 32)), ('a1_(crip|cata)', (44, 48, 54)), ('a1', (46, 60, 76)), ('a2_(tumb|nombr|sol|pozo|cueva|dorm|rey)', (78, 56, 30)), ('a2', (128, 92, 54)), ('a3_(templo|pal)', (44, 66, 50)), ('a3', (36, 70, 56)), ('a4', (96, 122, 150)), ('a5_(abis)', (62, 36, 98)), ('a5', (112, 44, 20)), ('a6', (44, 78, 90)), ('a7', (142, 122, 84))]
ELIGE = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/vistas_elige.json')) if os.path.exists(os.path.dirname(os.path.abspath(__file__)) + '/vistas_elige.json') else {}
RJ = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/..'); MA = json.load(open(RJ + '/public/assets/manifiesto.json')); MX = json.load(open(RJ + '/public_prueba/mov/extra/manifiesto.json')); OB = {**MA['o'], **MX.get('o', {})}; AT = {}
def mascara(k): # (la silueta de verdad de la pieza, de su atlas: con la diferencia entre las dos capturas entraba también el piso que alumbra)
    f = OB[k]['f'][0]; n = f[0]
    if n not in AT: AT[n] = np.asarray(Image.open(RJ + ('/public_prueba/mov/extra/' + MX['atlas'][n][0] if n in MX.get('atlas', {}) else '/public/assets/' + MA['atlas'][n][0])).convert('RGBA'))[..., 3]
    return (AT[n][f[2]:f[2] + f[4], f[1]:f[1] + f[3]] > 150).astype(np.uint8) * 255, f[5], f[6]
def bruma(z): return np.array(next(c for p, c in BRUMA if re.match(p, z)), float)
def arma(z, i):
    J = json.load(open(f'{D}/{z}.json')); q = J[i]; A = Image.open(f'{D}/{z}_{i}_a.png').convert('RGB'); B = Image.open(f'{D}/{z}_{i}_b.png').convert('RGB'); a = np.asarray(A).astype(float); b = np.asarray(B).astype(float); x0, y0, x1, y1 = q['c']; h, w = y1 - y0, x1 - x0
    m = (np.abs(a - b).max(2) > (16 if q['n'] == 1 else 13)).astype(np.uint8) * 255; M = np.zeros_like(m); X0, Y0, X1, Y1 = [int(max(0, v)) for v in (x0 - 2, y0 - 2, x1 + 2, y1 + 2)]; M[Y0:Y1, X0:X1] = m[Y0:Y1, X0:X1]; cx = (x0 + x1) / 2
    ys, xs = np.mgrid[0:M.shape[0], 0:M.shape[1]]; M[(ys > y1 - 6 - np.abs(xs - cx) * 0.5 + 4) & (ys > y1 - 60)] = 0 # (la luz que cambia en el piso delante no es la pieza)
    M = np.asarray(Image.fromarray(M).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MedianFilter(5)))
    if q['o'] and q['k'] in OB:
        t, ax, ay = mascara(q['k']); M = np.zeros_like(m); X0, Y0 = int(round(q['o'][0] - ax)), int(round(q['o'][1] - ay)); a0, b0, a1, b1 = max(0, X0), max(0, Y0), min(M.shape[1], X0 + t.shape[1]), min(M.shape[0], Y0 + t.shape[0])
        if a1 > a0 and b1 > b0: M[b0:b1, a0:a1] = t[b0 - Y0:b1 - Y0, a0 - X0:a1 - X0]
    s = min(0.62, max(0.10, min(H * 0.64 / h, W * 0.64 / w))); cw, ch = W / s, H / s; bx, by = cx - cw / 2, y1 - ch * 0.83; caja = tuple(int(round(v)) for v in (bx, by, bx + cw, by + ch))
    def rec(im): # (lo que cae fuera de la captura repite el borde: quedaba una franja negra al pie de los monumentos)
        a = np.asarray(im); iy, ix = np.clip(np.arange(caja[1], caja[3]), 0, a.shape[0] - 1), np.clip(np.arange(caja[0], caja[2]), 0, a.shape[1] - 1); return Image.fromarray(a[iy][:, ix])
    f = lambda im: np.asarray(rec(im).resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(0.9, 95, 1))).astype(float); fb, ff = f(B), f(A); mk = np.asarray(Image.fromarray(M).crop(caja).resize((W, H), Image.BOX)).astype(float) / 255
    c = bruma(z); yy = np.linspace(0, 1, H)[:, None]; L = fb @ [0.3, 0.59, 0.11]; k = min(3.4, max(0.8, 66 / max(9, np.percentile(L[int(H * .35):], 70)))); g = lambda q, kk: np.clip((q @ [0.3, 0.59, 0.11])[..., None] * -0.18 + q * 1.18, 0, 255) * kk
    F = g(fb, k); fog = np.clip((0.60 - yy) / 0.5, 0, 1) ** 1.05 * 0.86; neg = np.clip((13 - L) / 11, 0, 1) * np.clip((0.9 - yy) / 0.3, 0, 1); fog = np.maximum(fog, np.asarray(Image.fromarray((neg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(float) / 255 * 0.95)
    cielo = c[None, None, :] * (0.72 + 0.62 * np.exp(-((yy[..., None] - 0.34) / 0.2) ** 2)) * (1 + 0.32 * np.exp(-(((np.linspace(-1, 1, W)[None, :, None]) / 0.55) ** 2) - ((yy[..., None] - 0.36) / 0.24) ** 2)); F = F * (1 - fog[..., None]) + cielo * fog[..., None]
    lf = ff @ [0.3, 0.59, 0.11]; q1 = mk > 0.5; kf = min(3.2, max(0.85, 74 / max(10, np.percentile(lf[q1], 62)))) if q1.sum() > 20 else k; P = g(ff, kf); hz = np.clip((0.5 - yy) / 0.6, 0, 1)[..., None] * 0.30; P = P * (1 - hz) + cielo * hz
    F = np.clip(F, 0, 255).astype(np.uint8); P = np.clip(P, 0, 255).astype(np.uint8); return np.dstack([F, np.full((H, W), 255, np.uint8)]), np.dstack([P, np.where(q1, 255, 0).astype(np.uint8)])
def una(z):
    try: return z, arma(z, ELIGE.get(z, 0))
    except Exception as e: print(z, e); return z, None
def junta(F, P): A = Image.fromarray(F).convert('RGB'); A.paste(Image.fromarray(P).convert('RGB'), (0, 0), Image.fromarray(P[..., 3])); return A
if __name__ == '__main__':
    zs = sorted(os.path.basename(f)[:-5] for f in glob.glob(D + '/*.json')); os.makedirs(R, exist_ok=True)
    if os.environ.get('TODAS'): # (todas las candidatas de todas las zonas, para elegir a ojo: una fila por zona, en láminas de 14 filas)
        from PIL import ImageDraw
        for t in range(0, len(zs), 14):
            A = Image.new('RGB', (6 * W * 2 // 2 * 2 + 110, 14 // 2 * H * 1 + 0), (12, 12, 14)); A = Image.new('RGB', ((6 * W + 74) * 2, 7 * (H + 2)), (12, 12, 14)); d = ImageDraw.Draw(A)
            for n, z in enumerate(zs[t:t + 14]):
                X, Y = (n % 2) * (6 * W + 74), (n // 2) * (H + 2); d.text((X + 2, Y + 4), z[:12], fill=(230, 220, 190))
                for i in range(len(json.load(open(f'{D}/{z}.json')))): A.paste(junta(*arma(z, i)), (X + 72 + i * W, Y))
            A.save(os.environ['TODAS'].replace('.png', f'_{t // 14}.png'))
        sys.exit()
    with ProcessPoolExecutor(4) as p: r = [q for q in p.map(una, zs) if q[1] is not None]
    n = len(r); f = (n + C - 1) // C; A = Image.new('RGBA', (W * C, H * f * 2)); m = {}; S = Image.new('RGB', (W * C, H * f))
    for i, (z, (F, P)) in enumerate(r): x, y = (i % C) * W, (i // C) * H; A.paste(Image.fromarray(F), (x, y)); A.paste(Image.fromarray(P), (x, y + H * f)); m[z] = i; S.paste(junta(F, P), (x, y))
    A.save(R + '/vistas.webp', quality=86, method=6, exact=False); json.dump({'c': C, 'f': f, 'w': W, 'h': H, 'z': m}, open(R + '/vistas.json', 'w'), separators=(',', ':')); print(n, 'vistas', os.path.getsize(R + '/vistas.webp') // 1024, 'KB', A.size)
    if len(sys.argv) > 2: S.save(sys.argv[2])
