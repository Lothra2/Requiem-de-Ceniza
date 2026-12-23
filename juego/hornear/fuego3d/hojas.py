#!/usr/bin/env python3
"""De lo que deja `fluido.cpp` (calor, humo y su luz por punto) a pixel art: cada punto queda en un índice de una rampa común (0 nada, 1 a 9 el
fuego de lo hondo a lo blanco, 10 a 16 el humo de lo negro a lo claro, 17 a 21 el humo que el fuego alumbra, 22 a 25 humo ralo). El juego pinta
la hoja del color de cada elemento (render/llamas.ts). Uso:
  hojas.py ver <salida.png> <bin> [elemento] [cada] [zoom]        una lámina para mirar
  hojas.py hoja <nombre> <bin...>                                 (lo llama hornear.py)"""
import sys, struct, json
import numpy as np
from PIL import Image

BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16

def leer(p):
    with open(p, 'rb') as f:
        cu, nv = struct.unpack('2i', f.read(8)); V = [struct.unpack('4i', f.read(16)) for _ in range(nv)]
        d = np.frombuffer(f.read(), dtype=np.float32)
    pt = sum(w * h for w, h, _, _ in V) * 4; d = d.reshape(cu, pt); out = []; o = 0
    for w, h, ax, ay in V:
        n = w * h; b = d[:, o:o + n * 4].reshape(cu, 4, h, w); out.append((b, ax, ay)); o += n * 4
    return out

def lazo(b, n):
    """Un bucle sin costura: los primeros n cuadros fundidos con los n que siguen (en calor y humo, antes de pasar a índices)."""
    k = (np.arange(n) / n)[:, None, None, None]; k = k * k * (3 - 2 * k); return b[:n] * k + b[n:2 * n] * (1 - k)

def modela(b, z, a=1.1, base=0.92, k3=0.32):
    """Relieve en el fuego: lo que asoma se enciende, los pliegues y el borde se apagan. Sin esto una bola entera sale del mismo naranja (la llama es
    opaca y casi pareja de calor) y se lee como una palomita de maíz; con esto, como un estallido."""
    from scipy.ndimage import gaussian_filter as gf
    b = b.copy(); H = b[:, 0]; m = H > 0.05; o = np.zeros_like(H); s1, s2, s3 = max(1.0, z * 0.05), max(1.8, z * 0.13), max(3.0, z * 0.3)
    for i in range(len(H)):
        W = m[i].astype(np.float32); c = lambda s: gf(H[i] * W, s) / (gf(W, s) + 1e-3); h = gf(H[i], 0.5); d = (h - c(s1)) * 0.55 + (h - c(s2)) * 0.9
        borde = np.clip((0.86 - gf(W, s3)) / 0.5, 0, 1); o[i] = np.where(m[i], np.clip(H[i] * base + a * np.where(d < 0, d, d * 1.25) - k3 * borde * H[i], 0, 2), H[i])
    b[:, 0] = o; return b

def banda(v, n, banda=0.16, bx=None):
    """v de 0 a 1 a n escalones, planos, con trama solo en la junta."""
    e = np.clip(v, 0, 1) * (n - 1); f = np.floor(e); r = e - f; h, w = v.shape[-2:]; t = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    up = np.where(r > 0.5 + banda, 1, np.where(r < 0.5 - banda, 0, (r - 0.5 + banda) / (2 * banda) > t)); return np.clip(f + up, 0, n - 1).astype(np.uint8)

def indices(b, gana=1.0, humo=True, piso_fuego=0.13, gama=0.85, tope=1.25, tapa=0.42):
    """(cuadros, 4, alto, ancho) a índices."""
    H, A, L, B = b[:, 0] * gana, b[:, 1], b[:, 2], b[:, 3]; o = np.zeros(H.shape, np.uint8)
    t = np.tile(BAYER, (H.shape[1] // 4 + 1, H.shape[2] // 4 + 1))[:H.shape[1], :H.shape[2]]
    if humo:
        denso = A > tapa + (0.12 if tapa < 0.5 else 0.2) * (t - 0.5); ralo = (~denso) & (A > 0.16 + 0.1 * (t - 0.5))
        o = np.where(denso, 10 + banda(np.clip(L * 1.35 - 0.05, 0, 1), 7), o); o = np.where(ralo, 22 + banda(np.clip(L * 1.3, 0, 1), 4), o)
        lit = np.clip(B * 2.6, 0, 1); o = np.where(denso & (lit > 0.22 + 0.1 * (t - 0.5)), 17 + banda(np.clip((lit - 0.2) / 0.8 * (0.45 + 0.75 * L), 0, 1), 5), o)
    fu = H > piso_fuego + 0.05 * (t - 0.5); v = np.clip((H - piso_fuego) / (tope - piso_fuego), 0, 1) ** gama
    o = np.where(fu, 1 + banda(v, 9), o)
    return limpiar(o.astype(np.uint8))

def limpiar(o):
    """Fuera los puntos sueltos: el que no tiene ningún vecino pintado se va; el que no se parece a ninguno toma el de al lado."""
    P = np.pad(o, ((0, 0), (1, 1), (1, 1))); vec = [np.roll(np.roll(P, dy, 1), dx, 2)[:, 1:-1, 1:-1] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy]; n = sum((v > 0).astype(np.uint8) for v in vec)
    o = np.where((o > 0) & (n < 2), 0, o); o = np.where((o == 0) & (n >= 7), np.max(np.stack(vec), 0) * 0 + np.sort(np.stack(vec), 0)[4], o); return o.astype(np.uint8)

R = lambda *h: [tuple(int(x[i:i + 2], 16) for i in (1, 3, 5)) for x in h]
FUEGO = R('#3a0806', '#6e1208', '#a8240a', '#dc480e', '#f87818', '#ffa62a', '#ffd04a', '#fff08c', '#fffce4')
HUMO = R('#0c090b', '#171214', '#241c1e', '#352a2b', '#4a3c3b', '#62524e', '#7c6a63'); LUZ = R('#2e0f0a', '#52190c', '#7c2a10', '#a64218', '#cc6426')
def lut(el='fuego'):
    T = np.zeros((26, 4), np.uint8); F, H, L = PALETAS.get(el, (FUEGO, HUMO, LUZ))
    for i, c in enumerate(F): T[1 + i] = (*c, 255)
    for i, c in enumerate(H): T[10 + i] = (*c, 255)
    for i, c in enumerate(L): T[17 + i] = (*c, 255)
    for i in range(4): T[22 + i] = (*H[min(6, 1 + i * 2)], 110)
    return T
PALETAS = {'fuego': (FUEGO, HUMO, LUZ)}

if __name__ == '__main__':
    q = sys.argv[1]
    if q == 'ver':
        sal, p = sys.argv[2], sys.argv[3]; el = sys.argv[4] if len(sys.argv) > 4 else 'fuego'; cada = int(sys.argv[5]) if len(sys.argv) > 5 else 1; z = int(sys.argv[6]) if len(sys.argv) > 6 else 2; vista = int(sys.argv[7]) if len(sys.argv) > 7 else 0
        b, ax, ay = leer(p)[vista]; I = indices(b); im = lut(el)[I[::cada]]; n, h, w, _ = im.shape; col = min(n, max(1, 1900 // (w * z))); fil = (n + col - 1) // col
        S = Image.new('RGB', (col * w * z, fil * h * z), (58, 56, 50)); print('cuadros', b.shape, 'calor max', float(b[:, 0].max()), 'humo max', float(b[:, 1].max()))
        for i in range(n): S.paste(Image.fromarray(im[i], 'RGBA').resize((w * z, h * z), 0), ((i % col) * w * z, (i // col) * h * z), Image.fromarray(im[i], 'RGBA').resize((w * z, h * z), 0))
        S.save(sal)
