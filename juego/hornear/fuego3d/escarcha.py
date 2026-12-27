#!/usr/bin/env python3
"""La escarcha del piso (27 dic 2026): era un velo tramado de puntos con crucecitas. Helechos de hielo que nacen en el medio y se ramifican a sesenta grados, con su relieve iluminado desde arriba a la
izquierda, sobre una lámina de hielo con el borde comido. Tres variantes de 3 casillas de radio, en tres planos en gris como los del fuego (volumen.py): cuándo crece cada punto, su luz y cuánto tapa.
  python3 juego/hornear/fuego3d/escarcha.py [salida.webp] [lámina.jpg]"""
import sys, os, math
import numpy as np
from numba import njit
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
import volumen as V
N = 816; RADIO = 372.0 # (el dibujo grande, en el plano del piso; después se aplasta a la mitad)
@njit(fastmath=True)
def raya(h, nace, x0, y0, x1, y1, w0, w1, t0, t1, alto):
    dx, dy = x1 - x0, y1 - y0; L2 = dx * dx + dy * dy + 1e-6; m = max(w0, w1) + 1.5
    for y in range(max(0, int(min(y0, y1) - m)), min(h.shape[0], int(max(y0, y1) + m) + 1)):
        for x in range(max(0, int(min(x0, x1) - m)), min(h.shape[1], int(max(x0, x1) + m) + 1)):
            u = min(1.0, max(0.0, ((x - x0) * dx + (y - y0) * dy) / L2)); d = math.hypot(x - x0 - u * dx, y - y0 - u * dy); w = w0 + (w1 - w0) * u
            if d < w:
                q = alto * w * (1 - d / w)
                if q > h[y, x]: h[y, x] = q
                t = t0 + (t1 - t0) * u
                if t < nace[y, x]: nace[y, x] = t
def helecho(h, nace, r, x, y, a, l, w, t, nivel, giro):
    """Un tallo que se curva apenas y suelta ramas a los dos lados, cada una con las suyas."""
    n = max(3, int(l / 9)); p = l / n
    for i in range(n):
        u = i / n; x2, y2 = x + math.cos(a) * p, y + math.sin(a) * p; w0, w1 = w * (1 - 0.8 * u), w * (1 - 0.8 * (i + 1) / n); t2 = t + p / RADIO * 1.05
        raya(h, nace, x, y, x2, y2, max(1.0, w0), max(0.8, w1), t, t2, 1.0); x, y, t = x2, y2, t2; a += giro * p / 100 + r.normal(0, 0.012)
        if nivel > 0 and i > 0 and i < n - 1:
            for s in (-1, 1):
                if r.random() < (0.93 if nivel > 1 else 0.80): helecho(h, nace, r, x, y, a + s * (1.047 + r.normal(0, 0.05)), (l * (1 - u) * 0.50 + 5) * (0.55 + 0.55 * r.random()), w0 * 0.60, t, nivel - 1, -s * 0.10)
def una(sem):
    r = np.random.default_rng(sem); h = np.zeros((N, N), np.float32); nace = np.full((N, N), 9.0, np.float32); c = N / 2; ys, xs = np.mgrid[0:N, 0:N].astype(np.float32); ro = np.hypot(xs - c, ys - c) / RADIO; an = np.arctan2(ys - c, xs - c)
    ru = lambda f, o: np.array(gf(r.standard_normal((N, N)), f), np.float32) * f * 3.5 + o
    n = int(r.integers(6, 8)); a0 = r.random() * 6.28
    for i in range(n): helecho(h, nace, r, c + math.cos(a0) * 3, c + math.sin(a0) * 3, a0 + i / n * 6.2832 + r.normal(0, 0.12), RADIO * r.uniform(0.74, 1.04), 7.0, 0.0, 3, r.normal(0, 0.22))
    for i in range(9): # (matas chicas que nacen por su cuenta en los huecos)
        a = r.random() * 6.2832; d = RADIO * r.uniform(0.42, 0.86); b0 = r.random() * 6.28
        for k in range(6): helecho(h, nace, r, c + math.cos(a) * d, c + math.sin(a) * d, b0 + k * 1.0472, RADIO * r.uniform(0.08, 0.19), 4.2, d / RADIO * 0.9, 1, 0.0)
    borde = 0.84 + 0.10 * np.clip(ru(26, 0), -1.6, 1.6) + 0.030 * np.clip(ru(7, 0), -2, 2); velo = np.clip((borde - ro) / 0.05, 0, 1); lam = 0.5 + 0.5 * np.clip(ru(18, 0), -1, 1)
    nace = np.minimum(nace, np.where(velo > 0, ro * 1.0 + 0.06 * np.clip(ru(9, 0), -1.5, 1.5), 9.0)); H = h + gf(h, 2.2) * 0.8 + ru(3, 0) * 0.35 + lam * 3.0 + velo * 5.0 * np.clip((borde - ro) / 0.05, 0, 1); H = gf(H, 0.9)
    gy, gx = np.gradient(H); nz = 1 / np.sqrt(gx * gx + gy * gy + 1); dif = np.clip((0.50 * gx + 0.62 * gy) * nz + 0.60 * nz, 0, 1.4); esp = np.clip((0.40 * gx + 0.50 * gy) * nz + 0.78 * nz, 0, 1) ** 18; ri = np.clip(h / 4.0, 0, 1)
    luz = np.clip(0.16 + 0.50 * dif * (0.55 + 0.45 * lam) + 0.38 * ri + 0.45 * esp * (0.35 + ri), 0, 1); tapa = np.clip(velo * (0.30 + 0.20 * lam + 0.16 * np.clip(1 - (borde - ro) / 0.12, 0, 1)) + 0.80 * np.clip(h / 2.0, 0, 1) * (0.45 + 0.55 * ri), 0, 0.96)
    # a dos puntos por punto del juego: 272 x 136 (el piso se ve a la mitad de alto)
    P = np.stack([np.clip(nace, 0, 1.3) / 1.3, luz, tapa]); P = P.reshape(3, 136, 6, 272, 3).mean((2, 4)); return P
if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else os.path.join(V.SAL, 'v_escarcha.webp'); L = [una(s) for s in (3, 8, 21)]; im = np.concatenate([np.concatenate(list(p), 0) for p in L], 1); Image.fromarray(np.clip(im * 255 + 0.5, 0, 255).astype(np.uint8), 'L').convert('RGB').save(sal, quality=84, method=6); print(im.shape, os.path.getsize(sal) // 1024, 'KB')
    if len(sys.argv) > 2:
        T = np.array([[14, 42, 80], [52, 104, 156], [112, 170, 216], [188, 224, 246], [248, 253, 255]], np.float32); S = Image.new('RGB', (3 * 272 * 2, 2 * 136 * 2 + 20), (43, 38, 34))
        for i, p in enumerate(L):
            for j, e in enumerate((0.55, 1.3)):
                v = np.clip(p[1], 0, 1) * 4; k = np.minimum(v.astype(int), 3); f = (v - k)[..., None]; c = T[k] * (1 - f) + T[k + 1] * f; a = p[2] * np.clip((e - p[0] * 1.3) / 0.08, 0, 1); q = Image.fromarray(np.dstack([c, a * 255]).astype(np.uint8), 'RGBA').resize((544, 272), Image.BICUBIC); S.paste(q, (i * 544, j * 280), q)
        S.save(sys.argv[2], quality=92)
