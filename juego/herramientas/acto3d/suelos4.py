#!/usr/bin/env python3
# suelos4.py: las pinturas de Santa Oria por fuera. Mismo oficio que suelos.py: cada capa sale de una altura de verdad.
#   python suelos4.py <salida> [capa,...]   y después  python empacar_suelos.py <salida> juego/acto1/suelos capa,...
import sys, numpy as np
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, h1, fb, vor, ss, mz, rampa, ruido, sacar, hileras, XX, YY
def hiladas(alto, ancho, s, corre=.5, movi=.42):
    """como `hileras`, pero la junta de cada piedra cae justo donde termina la vecina: todas del mismo pelo"""
    fila = np.floor(YY / alto); nf = int(round(T / alto)); fi = (fila % nf).astype(int); des = np.array([h1(k, 1, s) for k in range(nf)])[fi]; nc = int(round(T / ancho)); x = XX / ancho + corre * (fi % 2) + des * .3; tab = np.array([[h1(a, b, s + 1) for a in range(nc)] for b in range(nf)]); wj = (np.array([[h1(a, b, s + 2) for a in range(nc)] for b in range(nf)]) - .5) * movi
    col = np.floor(x); u = x - col; col = np.where(u < wj[fi, (col % nc).astype(int)], col - 1, np.where(u > 1 + wj[fi, ((col + 1) % nc).astype(int)], col + 1, col)); ci = (col % nc).astype(int); u = x - col; izq = wj[fi, ci]; der = 1 + wj[fi, (ci + 1) % nc]; dx = np.minimum(u - izq, der - u) * ancho; dy = np.minimum(YY - fila * alto, (fila + 1) * alto - YY); return np.minimum(dx, dy), dx, dy, tab[fi, ci], u, (YY - fila * alto) / alto
def canteria():
    # caliza gris labrada a escuadra: hiladas altas, junta de un pelo, el canto apenas comido, la marca del cincel, los chorros de la lluvia y el liquen
    w = (fb(1, 901, 3) - .5) * .5; D, dx, dy, I, u, v = hiladas(25.6, 56.8889, 903); d = D + w * .6 - .25; de = ss(.0, 1.0, d); ca = ss(.6, 3.2, d); ro = ss(.7, .8, fb(1.5, 905, 4) + (1 - ss(0, 4, D)) * .1); ci = np.abs((((XX * .55 + YY * .9 + I * 40) / 2.2) % 1) - .5) * 2; H = de * (.075 + I * .035) + ca * .02 + fb(3, 907, 4) * .05 + ci * .008 - ro * .055
    t = I * .2 + fb(1.5, 909, 4) * .34 + fb(6, 911, 3) * .16 + ca * .09 + .06 - ro * .1 + ci * .02; c = rampa(t, ['#26272a', '#3a3b3e', '#515256', '#6b6c6e', '#858583', '#9d9b95', '#b5b1a7'])
    ti = rampa(((I * 7.31) % 1), ['#8b8c92', '#989590', '#8a8e90', '#a09c93', '#908f94']) / 146.; c = c * ti; ho = ss(.52, .84, ruido(P, Q * .05, 3, 913, PX, PY)) * ss(.44, .66, fb(.5, 915, 3)); c = c * (1 - ho * .42)[..., None] * (.74 + .26 * de)[..., None]
    li = ss(.7, .78, fb(2.5, 917, 4)) * de; c = mz(c, rampa(fb(8, 919, 2), ['#5d5f4e', '#7d7f6c', '#a2a38d']), (li * .42)[..., None]); mu = ss(.66, .78, fb(1, 921, 4) + (1 - de) * .1) * .34; return H, mz(c, rampa(fb(8, 923, 2), ['#121811', '#1f2a1a', '#334026']), mu[..., None]), .86 - ho * .12
CAPAS4 = dict(canteria=canteria)
if __name__ == '__main__':
    for k in (sys.argv[2].split(',') if len(sys.argv) > 2 else CAPAS4): H, c, a = CAPAS4[k](); sacar(k, H, c, a)
