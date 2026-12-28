#!/usr/bin/env python3
# suelos_ruinas.py: la piedra escrita de las Ruinas y del Templo del Sol Caído, una lámina de 512 con todo lo que se cava en sus obras (sahrim_sol.ts sabe dónde está cada cosa: `SIG`).
#   python suelos_ruinas.py <salida>   y después  python empacar_suelos.py <salida> juego/acto1/suelos signos_sol
import sys, numpy as np
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, h1, fb, vor, ss, mz, rampa, ruido, sacar, XX, YY
from suelos5 import hx, lienzo, disco, linea, poli, signo, grano, TAU
from scipy.ndimage import gaussian_filter, distance_transform_edt
S = SS
def par(f, s, oct=4):
    """ruido parejo a lo ancho y a lo alto (una pared no se mira de lado como el piso), que cierra en la lámina"""
    a = .5; t = 0; w = 0
    for k in range(oct): t = t + a * ruido(P, Q * .5, f * 2 ** k, s + k * 7, 32., 32.); w += a; a *= .5
    return t / w
def marco(M, x, y, w, h, g=1.): poli(M, [(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)], g)
def arco(cx, cy, rx, ry, a0, a1, n=22): return [(cx + np.cos(a0 + (a1 - a0) * i / n) * rx, cy + np.sin(a0 + (a1 - a0) * i / n) * ry) for i in range(n + 1)]
def ojo(M, x, y, s, g):
    """el ojo cerrado: el párpado grande que cae, la línea de las pestañas y cinco lágrimas de rayo"""
    poli(M, arco(x, y - s * .12, s * .45, s * .24, .06, np.pi - .06), g * 1.5); poli(M, arco(x, y - s * .06, s * .5, s * .3, np.pi + .42, TAU - .42), g * 1.15); poli(M, arco(x, y - s * .1, s * .34, s * .13, np.pi + .3, TAU - .3), g * .6)
    for a in (-.4, -.21, 0, .21, .4): linea(M, (x + a * s, y + s * (.19 - a * a * 1.1)), (x + a * s * 1.3, y + s * (.45 - a * a * 1.3)), g)
def sol(M, x, y, s, g):
    """el sol que mira hacia abajo: el disco con los párpados caídos y los rayos solo por debajo, cada uno con su mano"""
    r = s * .25; y = y - s * .16; poli(M, arco(x, y, r, r, 0, TAU, 30), g * 1.25)
    for l in (-1, 1): poli(M, arco(x + l * r * .42, y - r * .02, r * .27, r * .2, .1, np.pi - .1, 8), g * .8)
    poli(M, [(x, y - r * .1), (x - r * .1, y + r * .38), (x + r * .12, y + r * .38)], g * .7); poli(M, arco(x, y + r * .8, r * .3, r * .16, np.pi + .3, TAU - .3, 8), g * .7)
    for i, a in enumerate((-.42, -.21, 0, .21, .42)): x1, y1 = x + a * s * 1.0, y + s * (.6 - abs(a) * .34); linea(M, (x + a * s * .5, y + r * (1.25 - abs(a) * .5)), (x1, y1), g); [linea(M, (x1, y1), (x1 + b * s * .045, y1 + s * .06), g * .62) for b in (-1, 0, 1)]
def manos(M, x, y, s, g):
    """las manos que tapan la cara"""
    poli(M, arco(x, y - s * .1, s * .3, s * .37, 0, TAU, 26), g)
    for l in (-1, 1):
        for i in range(4): linea(M, (x + l * s * (.045 + i * .072), y + s * .02), (x + l * s * (.035 + i * .062), y - s * (.27 - abs(i - 1.2) * .04)), g * 1.05)
        linea(M, (x + l * s * .3, y + s * .06), (x + l * s * .37, y - s * .1), g); poli(M, [(x + l * s * .03, y + s * .06), (x + l * s * .06, y + s * .24), (x + l * s * .24, y + s * .24), (x + l * s * .29, y + s * .05)], g); poli(M, [(x + l * s * .15, y + s * .25), (x + l * s * .34, y + s * .47)], g * 2.4)
def corona(M, x, y, s, g):
    """la corona de placas: seis plumas de piedra atadas con cuerda"""
    for i in range(6): u = (i - 2.5) / 2.5; h = s * (.46 - abs(u) * .1 + (i % 2) * .03); x0 = x + u * s * .27; x1 = x + u * s * .36; w = s * .06; poli(M, [(x0 - w * .8, y + s * .22), (x1 - w, y - h * .7), (x1, y - h), (x1 + w, y - h * .7), (x0 + w * .8, y + s * .22)], g * .9)
    for b in (.27, .34, .41): linea(M, (x - s * .33, y + s * b), (x + s * .33, y + s * b), g)
    for l in (-1, 1): linea(M, (x + l * s * .33, y + s * .3), (x + l * s * .44, y + s * .47), g)
def rey(M, x, y, al, k, g):
    """uno de la procesión: de frente, la túnica en tablas, el nudo en la cintura, y las manos en la cara o la carga en la cabeza"""
    s = al; q = h1(k, 3, 177); w = s * .15
    poli(M, [(x - w * .7, y - s * .6), (x - w * 1.15, y - s * .02), (x + w * 1.15, y - s * .02), (x + w * .7, y - s * .6)], g * 1.2); [linea(M, (x + a * w * .55, y - s * .4), (x + a * w * .95, y - s * .04), g * .7) for a in (-.66, -.33, 0, .33, .66)]
    for b in (.44, .47): linea(M, (x - w * .85, y - s * b), (x + w * .85, y - s * b), g * .8)
    linea(M, (x + w * .1, y - s * .45), (x + w * .3, y - s * .3), g); poli(M, arco(x, y - s * .72, s * .07, s * .085, 0, TAU, 14), g)
    if q < .55: [poli(M, [(x + l * w * .8, y - s * .58), (x + l * w * 1.35, y - s * .5), (x + l * s * .035, y - s * .7)], g * 1.5) for l in (-1, 1)]; [linea(M, (x + l * s * (.012 + i * .02), y - s * .68), (x + l * s * (.012 + i * .02), y - s * .775), g * .6) for l in (-1, 1) for i in range(3)]
    elif q < .8: [poli(M, [(x + l * w * .8, y - s * .58), (x + l * w * 1.25, y - s * .74), (x + l * s * .08, y - s * .87)], g * 1.4) for l in (-1, 1)]; poli(M, arco(x, y - s * .93, s * .12, s * .05, 0, np.pi), g * 1.4); linea(M, (x - s * .12, y - s * .93), (x + s * .12, y - s * .93), g)
    else: poli(M, [(x - w * .8, y - s * .58), (x - w * 1.3, y - s * .42), (x - w * .5, y - s * .4)], g * 1.4); linea(M, (x + w * 1.5, y - s * .98), (x + w * 1.5, y - s * .02), g); poli(M, [(x + w * .8, y - s * .58), (x + w * 1.5, y - s * .56)], g * 1.4); disco(M, x + w * 1.5, y - s * .99, s * .04)
    if q < .8 and q >= .3 or q > .92: [linea(M, (x + s * .024 * a, y - s * .8), (x + s * .036 * a, y - s * (.92 - abs(a) * .012)), g * .8) for a in (-2, -1, 0, 1, 2)] if not .55 <= q < .8 else None
def signos_sol():
    b = par(.5, 2001, 5); gr = ss(.01, .002, np.abs(par(.5, 2003, 5) - .5)); gu = par(8, 2005, 2); H = .3 + b * .1 + gu * .03 - gr * .06; t = .36 + (b - .5) * .62 + (gu - .5) * .16 + grano(2007, .08); c = rampa(t, hx('6b5136 8f7049 b18d5f caa777 dfc194 efdcb6')) * (1 - gr * .35)[..., None]; M = lienzo(); F = lienzo(); k = S
    # la tira del obelisco: ocho signos en columna entre dos cuerdas
    for x in (5, 9, 87, 91): linea(M, (x * k, 0), (x * k, N - 1), k * .8)
    orden = [ojo, None, sol, manos, None, corona, ojo, sol]
    for i, f in enumerate(orden):
        y = (i + .5) * 64
        if f: f(M, 48 * k, y * k, 54 * k, k * 1.7)
        else:
            for r in range(3):
                for q in range(3): signo(M, int(h1(q + i * 7, r, 2011) * 10), (26 + q * 22) * k, (y - 20 + r * 20) * k, 15 * k, k * .95)
        linea(M, (12 * k, (i * 64) * k), (84 * k, (i * 64) * k), k * .7)
    # la procesión de los reyes
    for y in (4, 118, 123): linea(M, (96 * k, y * k), (N - 1, y * k), k * .9)
    for i in range(10): rey(M, (96 + 20.8 + i * 41.6) * k, 116 * k, 106 * k, i + 3, k * 1.25)
    # los ojos y los soles
    for y in (130, 189): linea(M, (96 * k, y * k), (N - 1, y * k), k * .8)
    for i in range(8): (ojo if i % 2 == 0 else sol)(M, (96 + 26 + i * 52) * k, 160 * k, 50 * k, k * 1.45)
    # los nombres, en dos renglones, y muchos raspados
    for f in range(2):
        for i in range(26): signo(M, int(h1(i, f, 2021) * 10), (96 + 8 + i * 16) * k, (200 + f * 15) * k, 11.5 * k, k * .85)
    # la cuerda (de bulto: se dibuja al revés, lo que sobra se cava)
    y0, y1 = 226 * k, 254 * k; m = (YY >= 224) & (YY < 256) & (XX >= 96); v = (YY - 240) / 13.; u = (XX - 96) / 13.; tz = ((u + v * .9) % 1); cu = np.sqrt(np.clip(1 - v ** 2, 0, 1)) * (.55 + .45 * np.sqrt(np.clip(1 - (tz * 2 - 1) ** 2, 0, 1))); H = np.where(m, .12 + cu * .3 + b * .04, H); c = np.where(m[..., None], c * (.3 + .75 * cu)[..., None], c)
    # los cuatro paneles grandes
    for i, f in enumerate((ojo, sol, manos, corona)): x = 96 + i * 96; marco(M, (x + 4) * k, 260 * k, 88 * k, 88 * k, k * 1.); marco(M, (x + 8) * k, 264 * k, 80 * k, 80 * k, k * .6); f(M, (x + 48) * k, 304 * k, 74 * k, k * 2.3)
    # la fila chica de los que cargan
    for y in (354, 411): linea(M, (96 * k, y * k), (N - 1, y * k), k * .8)
    for i in range(16): rey(M, (96 + 13 + i * 26) * k, 409 * k, 52 * k, i + 40, k * .8)
    ras = ss(.6, .72, par(.5, 2031, 4)); d = distance_transform_edt(M > 0); q = np.clip(d / (2.1 * S), 0, 1) ** .8 * (1 - ras * .75); H = H - q * .17; pin = np.where((np.floor(XX / 104) % 2 == 0)[..., None], np.array([44, 84, 122.]), np.array([146, 74, 40.])); que = ss(.5, .62, par(.6, 2033, 3)) * q
    return H, c * (1 - q * .58)[..., None] + pin * (que * .3)[..., None], .84 - q * .04
def espejo_sol():
    """el bronce: martillado a golpes chicos, con el verdín en lo hondo y lo pulido en lo que se toca"""
    F1, F2, ID, DX, DY = vor(P, Q * .5, 3, 2101, 32., 32., .9, 1); go = np.clip(1 - (F1 / .62) ** 2, 0, 1); b = par(.5, 2103, 5); ve = ss(.6, .78, par(.6, 2105, 5)); ra = ss(.012, .0, np.abs(ruido(P * .25, Q * .5, 7, 2107, 8., 32.) - .5)) * .5; fi = par(6, 2111, 3); H = -go * .05 + b * .04 + ve * .02
    t = .42 + (b - .5) * .55 + (ID - .5) * .1 + ra * .14 + (fi - .5) * .16; c = rampa(t, hx('42280f 61401c 85602c a88140 c9a55c e4c884')); v = rampa(fi * .8 + (b - .5) * .4 + .1, hx('2c4038 40594e 5a776a 7f9c8c')); return H, mz(c, v, (ve * .5)[..., None]), .34 + ve * .46 - ra * .1
CAPAS_R = dict(signos_sol=signos_sol, bronce_sol=espejo_sol)
if __name__ == '__main__':
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else list(CAPAS_R)): H, c, a = CAPAS_R[n](); sacar(n, H, c, a); print(n, 'ok')
