"""Recupera el alto (`_h`) de los cuerpos del modo B que se guardó con pérdida (ver alto_sano.py), sin volver a hornear nada.

  python3 juego/herramientas/b3d/sanar_altos.py [regex] [procesos]     # deja las láminas nuevas en /tmp/w/altos/sal
  PONER=1 python3 juego/herramientas/b3d/sanar_altos.py                # las pone en su sitio y cambia el manifiesto

Del WebP dañado se lee el brillo y el color crudos (YUV, sin pasar por RGB, que recorta lo negativo): el promedio de cada bloque de 2 x 2 sí dice el alto, con
ruido. La regla es el propio cuadro (un cuerpo parado sobre su ancla mide de alto lo que está sobre ella) y lo que se aparta de esa regla (un brazo adelante, un
cuerpo caído) sale del bloque, alisado a unos 3 puntos y sin que manden los que se salen. Medido contra láminas sanas comprimidas igual: la luz queda a 0,1 niveles
de la buena en la mitad de los puntos y a 2 a 4 en nueve de cada diez (dañado: 5 y 33)."""
import json, os, re, subprocess, sys, hashlib
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, label, find_objects
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alto_sano import redondea

B = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/b')); SAL = '/tmp/w/altos/sal'
C = 61 / 75      # unidades del juego por punto de pantalla
SESGO = 2.2      # (el promedio del color de libwebp tira para arriba: medido en cuatro láminas sanas, de 2,18 a 2,24)
SIG = 1.8        # el alisado, en bloques de 2 x 2


def yuv(f):
    im = Image.open(f); W, H = im.size; a = np.asarray(im.convert('RGBA'))[..., 3]; cw, ch = (W + 1) // 2, (H + 1) // 2
    b = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, check=True).stdout, np.uint8)
    if b.size < W * H + 2 * cw * ch: raise ValueError('no es con pérdida')
    return [b[i:j].reshape(h, w).astype(np.float32) for i, j, h, w in ((0, W * H, H, W), (W * H, W * H + cw * ch, ch, cw), (W * H + cw * ch, W * H + 2 * cw * ch, ch, cw))] + [a]


def sanar(f, frs):
    Y, U, V, a = yuv(f); H, W = Y.shape; H2, W2 = (H + 1) // 2 * 2, (W + 1) // 2 * 2; pad = ((0, H2 - H), (0, W2 - W)); M = a > 100
    m = np.pad(M.astype(np.float32), pad); L = 1.164 * (np.pad(Y, pad, mode='edge') - 16); bl = lambda q: q.reshape(H2 // 2, 2, W2 // 2, 2).mean((1, 3))
    w = bl(m); Lb = bl(L * m) / np.maximum(w, 1e-3); zb = Lb + 1.596 * (V - 128) + np.clip(Lb - 0.391 * (U - 128) - 0.813 * (V - 128), 0, 255) / 255 - SESGO
    z = np.zeros((H, W), np.float32); hecho = np.zeros((H, W), bool); yb = np.arange(H2 // 2) * 2 + 1.0

    def uno(x0, y0, fw, fh, ay):
        x1, y1 = min(W, x0 + fw), min(H, y0 + fh); bx0, by0, bx1, by1 = x0 // 2, y0 // 2, (x1 + 1) // 2, (y1 + 1) // 2
        ww = w[by0:by1, bx0:bx1]; ww = np.where(ww > 0.99, 1, ww * 0.25); pr = (y0 + ay - yb[by0:by1])[:, None] * C; r = np.clip(zb[by0:by1, bx0:bx1], -6, fh * C * 1.35 + 24) - pr
        g = lambda q: gaussian_filter(q, SIG, mode='constant'); rs = g(r * ww) / np.maximum(g(ww), 1e-4)
        for _ in range(2): wr = ww / (1 + ((r - rs) / 9) ** 2); rs = g(r * wr) / np.maximum(g(wr), 1e-4)
        yy, xx = np.arange(y0, y1), np.arange(x0, x1); fy, fx = np.clip((yy + 0.5) / 2 - 0.5 - by0, 0, rs.shape[0] - 1), np.clip((xx + 0.5) / 2 - 0.5 - bx0, 0, rs.shape[1] - 1)
        iy, ix = np.floor(fy).astype(int), np.floor(fx).astype(int); jy, jx = np.minimum(iy + 1, rs.shape[0] - 1), np.minimum(ix + 1, rs.shape[1] - 1); ty, tx = (fy - iy)[:, None], (fx - ix)[None]
        q = (rs[np.ix_(iy, ix)] * (1 - tx) + rs[np.ix_(iy, jx)] * tx) * (1 - ty) + (rs[np.ix_(jy, ix)] * (1 - tx) + rs[np.ix_(jy, jx)] * tx) * ty
        z[y0:y1, x0:x1] = q + (y0 + ay - (yy + 0.5))[:, None] * C; hecho[y0:y1, x0:x1] = True
    for x0, y0, fw, fh, ay in frs: uno(x0, y0, fw, fh, ay)
    # (lo que ningún cuadro del manifiesto nombra: cada mancha suelta con su propio pie)
    if (M & ~hecho).any():
        lb, _ = label(M & ~hecho)
        for s in find_objects(lb): uno(s[1].start, s[0].start, s[1].stop - s[1].start, s[0].stop - s[0].start, (s[0].stop - s[0].start) * 0.93)
    return z, M


def tarea(t):
    nom, arch, frs = t; f = os.path.join(B, arch)
    try: z, M = sanar(f, frs)
    except ValueError: return nom, None, 0, 0
    tmp = f'{SAL}/{nom}.tmp.webp'; redondea(z, M).save(tmp, 'WEBP', lossless=True, method=6); n = f'{nom}.{hashlib.md5(open(tmp, "rb").read()).hexdigest()[:8]}.webp'; os.replace(tmp, f'{SAL}/{n}')
    return nom, n, os.path.getsize(f), os.path.getsize(f'{SAL}/{n}')


if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True); fm = os.path.join(B, 'manifiesto.json'); man = json.load(open(fm)); LISTA = f'{SAL}/lista.json'
    if os.environ.get('PONER'):
        L = json.load(open(LISTA)); fuera = []
        for nom, (viejo, n) in L.items():
            if man['rel'][nom][0] != viejo: print('ya cambió', nom); continue
            os.replace(f'{SAL}/{n}', os.path.join(B, n)) if os.path.exists(f'{SAL}/{n}') else None; assert os.path.exists(os.path.join(B, n)), n
            man['rel'][nom][0] = n; fuera.append(viejo)
        tmp = fm + '.tmp'; json.dump(man, open(tmp, 'w'), separators=(',', ':'), ensure_ascii=False); os.replace(tmp, fm); usa = {v[0] for t in ('atlas', 'rel') for v in man[t].values()}
        # (DEJAR=1: las viejas se quedan un rato, por si hay un juego abierto con el manifiesto de antes; quedan anotadas en viejas.txt)
        if os.environ.get('DEJAR'): open(f'{SAL}/viejas.txt', 'w').write('\n'.join(v for v in fuera if v not in usa))
        else:
            for v in fuera:
                if v not in usa and os.path.exists(os.path.join(B, v)): os.remove(os.path.join(B, v))
        print('puestas', len(fuera)); sys.exit()
    rx = re.compile(sys.argv[1] if len(sys.argv) > 1 else '.'); F = {}
    for g in ('h', 'm'):
        for l in man[g].values():
            for q in l:
                if q and q[3] > 1: F.setdefault(q[0], set()).add((q[1], q[2], q[3], q[4], q[6]))
    ya = json.load(open(LISTA)) if os.path.exists(LISTA) else {}
    T = [(n, v[0], sorted(F.get(n[:-2], ()))) for n, v in man['rel'].items() if n.endswith('_h') and rx.search(n) and not (n in ya and ya[n][0] == v[0] and os.path.exists(f'{SAL}/{ya[n][1]}'))]
    print(len(T), 'láminas', flush=True); a = b = k = 0
    with Pool(int(sys.argv[2]) if len(sys.argv) > 2 else 3) as p:
        for nom, n, x, y in p.imap_unordered(tarea, T):
            if n is None: continue
            ya[nom] = [man['rel'][nom][0], n]; a += x; b += y; k += 1
            if k % 20 == 0: json.dump(ya, open(LISTA, 'w')); print(k, a >> 20, 'MB ->', b >> 20, 'MB', flush=True)
    json.dump(ya, open(LISTA, 'w')); print('LISTO', k, a >> 20, 'MB ->', b >> 20, 'MB')
