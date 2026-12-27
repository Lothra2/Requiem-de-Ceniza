#!/usr/bin/env python3
"""Las púas de hielo que brotan del piso (27 dic 2026): eran agujas de tres caras planas. Ahora son cristales de seis caras trazados rayo por rayo: la luz entra, se dobla, pega en la cara de atrás y
vuelve teñida por lo grueso que es el hielo, con el canto encendido, las grietas blancas de adentro y la escarcha amontonada al pie. Ocho matas (una grande y sus hijas), a dos puntos por punto del
juego, en color. `render/hielo.ts` las inclina y las hace crecer.
  python3 juego/hornear/fuego3d/puas.py [salida.webp] [lámina.jpg]"""
import sys, os, math
import numpy as np
from numba import njit, prange
from PIL import Image
import volumen as V
from volumen import gn
AN, AL, SS, NV = 64, 100, 3, 8 # (tamaño de cada mata en puntos de hoja; el cristal mayor mide 80, o sea 40 del juego)
@njit(fastmath=True)
def sdf(p0, p1, p2, C):
    """(distancia, arista, cristal): `arista` es cuánto falta para el canto entre dos caras."""
    best = 1e9; ar = 0.0; cu = -1
    for i in range(C.shape[0]):
        x, y, z = p0 - C[i, 0], p1 - C[i, 1], p2; ax, ay, az, w, h, g = C[i, 2], C[i, 3], C[i, 4], C[i, 5], C[i, 6], C[i, 7]; s = x * ax + y * ay + z * az; qx, qy, qz = x - s * ax, y - s * ay, z - s * az
        # (una base perpendicular al eje)
        ux, uy, uz = 1 - ax * ax, -ax * ay, -ax * az; k = 1 / math.sqrt(ux * ux + uy * uy + uz * uz); ux *= k; uy *= k; uz *= k; vx, vy, vz = ay * uz - az * uy, az * ux - ax * uz, ax * uy - ay * ux; a = qx * ux + qy * uy + qz * uz; b = qx * vx + qy * vy + qz * vz
        d1 = -1e9; d2 = -1e9
        for j in range(6):
            t = g + j * 1.0471976; e = 1.0 + 0.22 * math.sin(j * 2.4 + g * 5) # (caras desparejas: ningún cristal es un lápiz)
            c = a * math.cos(t) + b * math.sin(t); L = c - w * e * (1.0 - 0.70 * s / h); pu = c * 0.965 + (s - h * (0.985 + 0.045 * math.cos(j * 1.7 + g))) * 0.262
            for d in (L, pu):
                if d > d1: d2 = d1; d1 = d
                elif d > d2: d2 = d
        d1 = max(d1, -s - 3)
        if d1 < best: best = d1; ar = d1 - d2; cu = i
    return best, ar, cu
@njit(fastmath=True)
def nor(x, y, z, C):
    e = 0.06; d, _, _ = sdf(x, y, z, C); a, _, _ = sdf(x + e, y, z, C); b, _, _ = sdf(x, y + e, z, C); c, _, _ = sdf(x, y, z + e, C); a -= d; b -= d; c -= d; k = 1 / (math.sqrt(a * a + b * b + c * c) + 1e-9); return a * k, b * k, c * k
@njit(parallel=True, fastmath=True)
def pinta(C, sem):
    W, H = AN * SS, AL * SS; o = np.zeros((H, W, 4), np.float32); lx, ly, lz = -0.50, -0.46, 0.733
    for iy in prange(H):
        for ix in range(W):
            sx = (ix + 0.5) / SS - AN / 2; sy = (AL - 12) - (iy + 0.5) / SS; x, y, z = sx, 0.5 * sy - 0.8660254 * 90, 0.8660254 * sy + 45.0; t = 0.0; hit = False
            for _ in range(110):
                d, ar, cu = sdf(x, y + 0.8660254 * t, z - 0.5 * t, C)
                if d < 0.02: hit = True; break
                t += d * 0.92
                if t > 190: break
            if not hit: continue
            px, py, pz = x, y + 0.8660254 * t, z - 0.5 * t
            if pz < -1.5: continue
            n0, n1, n2 = nor(px, py, pz, C); vd = -(n1 * 0.8660254 - n2 * 0.5); fr = (1 - max(0.0, vd)) ** 3
            # adentro: el rayo doblado hasta la cara de atrás
            eta = 1 / 1.31; k = 1 - eta * eta * (1 - vd * vd); cc = eta * vd - math.sqrt(max(0.0, k)); rx, ry, rz = cc * n0, eta * 0.8660254 + cc * n1, -eta * 0.5 + cc * n2; q = 0.5; gri = 0.0
            for _ in range(70):
                d, _a, _c = sdf(px + rx * q, py + ry * q, pz + rz * q, C)
                if d > -0.03: break
                q += max(0.18, -d * 0.8); g = abs(gn((px + rx * q) * 0.13 + sem, (py + ry * q) * 0.13, (pz + rz * q) * 0.075)); gri += max(0.0, 1 - g * 26) * 0.10
            ex, ey, ez = px + rx * q, py + ry * q, pz + rz * q; m0, m1, m2 = nor(ex, ey, ez, C); atr = max(0.0, m0 * lx + m1 * ly + m2 * lz); cie = 0.5 + 0.5 * m2
            ab = q * 0.085; tr = (math.exp(-ab * 1.9), math.exp(-ab * 0.72), math.exp(-ab * 0.34)); dif = max(0.0, n0 * lx + n1 * ly + n2 * lz); hx, hy, hz = lx, ly - 0.8660254, lz + 0.5; kk = 1 / math.sqrt(hx * hx + hy * hy + hz * hz); esp = max(0.0, (n0 * hx + n1 * hy + n2 * hz) * kk) ** 60
            canto = math.exp(-max(0.0, ar) * 2.6); canto *= 0.40 + 0.60 * max(0.0, 0.4 + 0.6 * dif); alt = min(1.0, max(0.0, pz / 60)); pie = math.exp(-max(0.0, pz) / 5.5) * (0.6 + 0.6 * gn(px * 0.35, py * 0.35, pz * 0.3 + sem))
            for c in range(3):
                den = tr[c] * (0.10 + 0.95 * atr + 0.26 * cie) * (0.62, 0.92, 1.0)[c]; sup = (0.20, 0.42, 0.62)[c] * (0.16 + 0.50 * dif); amb = (0.42, 0.66, 0.88)[c]
                v = den * 1.95 * (0.30 + 1.15 * dif) + sup * 1.25 * dif + fr * amb * 0.95 + canto * (0.82, 0.95, 1.0)[c] * 0.80 + esp * 1.1 + gri * (0.75, 0.90, 1.0)[c] + max(0.0, pie) * (0.70, 0.84, 0.96)[c] * 0.9
                o[iy, ix, c] = v * (0.62 + 0.38 * min(1.0, 0.25 + alt * 1.6))
            o[iy, ix, 3] = min(1.0, 0.90 + 0.10 * fr) * min(1.0, max(0.0, (pz + 1.5) / 2.5))
    return o
def mata(sem):
    r = np.random.default_rng(sem * 13 + 1); L = []
    def pon(x, y, tx, ty, w, h): k = 1 / math.sqrt(tx * tx + ty * ty + 1); L.append([x, y, tx * k, ty * k, k, w, h, r.random() * 1.05])
    pon(0, 0, r.normal(0, 0.05), r.normal(0, 0.05), r.uniform(6.4, 8.6), 80 * r.uniform(0.94, 1.02))
    for i in range(int(r.integers(2, 5))): a = r.random() * 6.28; d = r.uniform(6, 11); pon(math.cos(a) * d, math.sin(a) * d, math.cos(a) * r.uniform(0.12, 0.42), math.sin(a) * r.uniform(0.12, 0.42), r.uniform(2.6, 4.6), r.uniform(18, 48))
    for i in range(6): a = r.random() * 6.28; d = r.uniform(7, 15); pon(math.cos(a) * d, math.sin(a) * d, math.cos(a) * r.uniform(0.3, 0.9), math.sin(a) * r.uniform(0.3, 0.9), r.uniform(1.3, 2.4), r.uniform(5, 13))
    o = pinta(np.array(L, np.float32), sem * 3.7).reshape(AL, SS, AN, SS, 4); a = o[..., 3:4]; A = a.mean((1, 3)); c = (o[..., :3] * a).mean((1, 3)) / np.maximum(A, 1e-3); c = 1 - np.exp(-c * 1.75); return np.concatenate([np.clip(c, 0, 1) ** 0.90, A], 2)
if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else os.path.join(V.SAL, 'v_puas.webp'); L = [mata(i) for i in range(NV)]; im = Image.fromarray((np.concatenate(L, 1) * 255 + 0.5).astype(np.uint8), 'RGBA'); im.save(sal, quality=88, method=6, exact=False); print(im.size, os.path.getsize(sal) // 1024, 'KB')
    if len(sys.argv) > 2: S = Image.new('RGB', (im.width * 3, im.height * 3 + 140), (43, 38, 34)); g = im.resize((im.width * 3, im.height * 3), Image.BICUBIC); S.paste(g, (0, 0), g); S.paste(im.resize((im.width // 2, im.height // 2), Image.LANCZOS), (20, im.height * 3 + 20), im.resize((im.width // 2, im.height // 2), Image.LANCZOS)); S.paste(im, (400, im.height * 3 + 20), im); S.save(sys.argv[2], quality=92)
