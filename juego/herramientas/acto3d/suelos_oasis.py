#!/usr/bin/env python3
# suelos_oasis.py: el revoque de barro del Oasis, alisado a mano (la pared cuidada: se ve la palma de quien la hizo, el pelo de las grietas, el chorro viejo de la lluvia que cayó una vez, y pocos pedazos caídos).
#   python suelos_oasis.py <salida>   y después  python empacar_suelos.py <salida> juego/acto1/suelos encalado
import sys, numpy as np
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, h1, fb, vor, ss, mz, rampa, ruido, sacar, hileras
from suelos5 import hx, trazos_paja, TAU
from scipy.ndimage import gaussian_filter
def par(f, s, oct=4):
    a = .5; t = 0; w = 0
    for k in range(oct): t = t + a * ruido(P, Q * .5, f * 2 ** k, s + k * 7, 32., 32.); w += a; a *= .5
    return t / w
def encalado():
    b = par(1, 3001, 5); m = par(.5, 3003, 4)
    # las pasadas de la mano: arcos cortos que se pisan, cada celda con su giro
    F1, F2, ID, DX, DY = vor(P, Q, 1.5, 3005, PX, PY, .8, 1); a = ID * TAU; r = np.hypot(DX + np.cos(a) * .9, DY + np.sin(a) * .9); pa = .5 + .5 * np.sin(r * 46 + b * 5); pa = gaussian_filter(pa, SS * .4, mode='wrap')
    pj = trazos_paja(3007) * (ruido(P, Q, 3, 3009, PX, PY) > .55); gr = ss(.0075, .0015, np.abs(par(1, 3011, 5) - .5)) * ss(.45, .62, par(.5, 3013, 3)); cae = ss(.715, .73, par(1, 3015, 5)); D, dx, dy, I, u, v = hileras(8.5333, 17.0667, 3017); lad = rampa(I * .5 + fb(4, 3019, 3) * .4, hx('6e4c30 8a6442 a67c56 bd946a')) * (.5 + .5 * ss(0, 1.6, D))[..., None]
    ch = ss(.62, .84, ruido(P, Q * .05, 4, 3021, PX, PY)) * ss(.4, .62, m); cl = ss(.5, .68, par(.75, 3023, 4))
    t = .42 + (b - .5) * .6 + (pa - .5) * .1 + (fb(8, 3025, 2) - .5) * .1 - gr * .3 - ch * .14 + pj * .1 + cl * .16; c = rampa(t, hx('9c7650 b48d64 c6a078 d4b28a e0c29c ecd4b2 f4e2c6')); H = .2 + b * .07 + pa * .016 + pj * .012 - gr * .03 - cae * (.09 - ss(0, 2, D) * .04)
    return H, mz(c, lad, (cae * .9)[..., None]), np.full((N, N), .93)
if __name__ == '__main__':
    H, c, a = encalado(); A, B, n = sacar('encalado', H, c, a); print('ok')
