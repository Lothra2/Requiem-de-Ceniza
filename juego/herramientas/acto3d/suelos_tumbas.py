#!/usr/bin/env python3
# suelos_tumbas.py: los pisos de la Galería de los Dormidos y de la Cámara del Rey (acto 2). Mismo oficio que suelos5.py.
#   python suelos_tumbas.py <salida> [capa,...]   y después  python empacar_suelos.py <salida> juego/acto1/suelos basalto_rey,porfido,losa_resina
import sys, numpy as np
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, fb, vor, ss, mz, rampa, ruido, sacar
from suelos5 import hx, losa_base, NEGRA, grano, TAU
from scipy.ndimage import gaussian_filter
def basalto_rey():
    # losas negras de cuatro celdas, pulidas por los que se arrodillaron: una de cada dos lleva su filete de oro ENTERO, con la vuelta de la esquina; en unas pocas alguien le sacó a cuchillo dos lados y quedó la zanja
    H, c, a, I, u, v, d, ju = losa_base(4001, 4, 4, NEGRA, .03, .5, .22); U = np.minimum(u, 4 - u); V = np.minimum(v, 4 - v); m = np.minimum(U, V); J = (I * 41) % 1; on = J > .46; sac = (J > .46) & (J < .56)
    fil = (np.abs(m - .5) < .05) | ((np.abs(m - .72) < .022) & (np.minimum(np.abs(u - 2), np.abs(v - 2)) < .9)); rom = (np.abs(u - 2) + np.abs(v - 2) < .34) & (np.abs(u - 2) + np.abs(v - 2) > .2); f = (fil | rom) & on; q = np.clip(gaussian_filter(f.astype(float), SS * .5) * 1.45, 0, 1)
    lado = np.where(U < V, np.where(u < 2, 0, 1), np.where(v < 2, 2, 3)); queda = np.where(sac, (np.floor(I * 997 + lado * 1.7) % 4 > 1.5) * ss(.62, .56, fb(2, 4003, 4)), 1.); ve = ss(.016, .0, np.abs(fb(1, 4005, 4) - .5)) * ss(.45, .6, fb(1, 4007, 3)) * .5; c = c + ve[..., None] * np.array([40, 34, 46.]); oro = rampa(fb(5, 4009, 2) * .5 + .42 + grano(4011, .16), hx('6a4a1c 9a7430 cba04a ecc878')); c = mz(c * (1 - (q * (1 - queda) * .6)[..., None]), oro, (q * queda)[..., None])
    pol = ss(.36, .68, fb(.5, 4013, 4)); po = ss(.6, .8, fb(1, 4015, 4) + (1 - ju) * .2) * .34; c = mz(c, rampa(fb(4, 4017, 3), hx('3a3230 524740 6a5c50')), po[..., None]); return H + q * queda * .012 - q * (1 - queda) * .05, c, np.clip(.44 - pol * .24 + po * .5 - q * queda * .1, .14, .9)
def porfido():
    # la piedra morada de los reyes, en losas de dos por cuatro: masa de vino casi negra con sus granos claros
    H, c, a, I, u, v, d, ju = losa_base(4031, 4, 2, hx('100a10 1b131b 282029 372c38 473a47 594e5a'), .035, .5, .25); F1, F2, ID, DX, DY = vor(P, Q, 5, 4033, PX, PY, .95, 1); g = (ID > .5) * ss(.26, .12, F1); G1, G2, GI, _, _ = vor(P, Q, 11, 4035, PX, PY, .95, 1); g2 = (GI > .62) * ss(.3, .16, G1)
    c = mz(c, rampa(((ID * 71) % 1) * .8 + .1, hx('6a5058 927880 b49e9e cabab2')), (g * .5 * (.4 + .6 * ju))[..., None]); c = mz(c, rampa(((GI * 53) % 1), hx('3a1622 6a4650 98767c')), (g2 * .5)[..., None]); pol = ss(.4, .7, fb(.5, 4037, 4)); po = ss(.62, .8, fb(1, 4039, 4) + (1 - ju) * .2) * .3; return H, mz(c, hx_('5a4a48'), po[..., None]), np.clip(.4 - pol * .18 + po * .5, .16, .9)
hx_ = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float)
def losa_resina():
    # la piedra de las naves: caliza gastada por los pies descalzos, con la resina de mil años corrida por las juntas y goteada en redondeles que todavía brillan
    H, c, a, I, u, v, d, ju = losa_base(4051, 4, 2.6667, hx('2a2523 443b34 60544a 7c6e5e 988974 b2a38a cabda2'), .05, .5, .45); ga = ss(.44, .6, fb(.75, 4053, 3)); c = mz(c, rampa(fb(3, 4055, 3) * .6 + .3, hx('82745e 9c8c74 b6a78c ccbea4')), (ga * .5)[..., None]); H = H - ga * .02
    mo = ss(.46, .6, fb(.5, 4071, 3)); F1, F2, ID, DX, DY = vor(P, Q, .75, 4057, PX, PY, .9, 1); r = .14 + ((ID * 37) % 1) ** 2 * .5; go = (ID > .8) * mo * ss(1.06, .82, np.hypot(DX, DY) / r + (fb(2, 4059, 3) - .5) * .5); G1, G2, GI, GX, GY = vor(P, Q, 3, 4061, PX, PY, .95, 1); go2 = (GI > .955) * mo * ss(.16, .1, G1); co = ss(.95, .5, ju) * ss(.46, .58, fb(1, 4063, 4)); re = np.clip(np.maximum(np.maximum(go, go2), co * .95), 0, 1)
    br = rampa(fb(3, 4065, 3) * .5 + .16 + re * .16, hx('0e0704 1a0d06 2c160a 44240e 643814')); c = mz(c, br, (re * .84)[..., None]); po = ss(.62, .78, fb(1, 4067, 4)) * (1 - re) * .4; c = mz(c, rampa(fb(5, 4069, 2), hx('7c6f5a 978972 b0a288')), po[..., None]); return H + go * .03 + co * .06, c, np.clip(.86 - re * .6 + po * .06, .2, .95)
CAPAS = dict(basalto_rey=basalto_rey, porfido=porfido, losa_resina=losa_resina)
if __name__ == '__main__':
    filas = []; cual = sys.argv[2].split(',') if len(sys.argv) > 2 else list(CAPAS)
    for k in cual:
        H, c, a = CAPAS[k](); A, B, n = sacar(k, H, c, a); L = np.array([-.68, .6, .32]); L /= np.linalg.norm(L); d = np.clip((n * L).sum(-1), 0, 1); al = (A[..., :3] / 255.) ** 2.2; im = al * (d[..., None] * np.array([2.4, 2.1, 1.6]) + (B[..., 3:] / 255.) * np.array([.4, .46, .66])); filas.append((np.clip(im, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
    from PIL import Image
    Image.fromarray(np.hstack(filas)).save(sys.argv[1] + '/_ver.png'); print('ok')
