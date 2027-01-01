#!/usr/bin/env python3
# suelos3.py: las pinturas de lo más hondo del acto 1 (los Osarios y el Pozo). Mismo oficio que suelos.py y suelos2.py: cada capa sale de una altura de verdad.
#   python suelos3.py <salida> [capa,...]   y después  python empacar_suelos.py <salida> juego/acto1/suelos capa,...
# `femures` va en cuatro franjas de 128 puntos (6,4 celdas de pared cada una), con el dibujo centrado cada 128: la cruz, el rombo, las hileras y el arco. osario3d.ts elige la franja corriendo la pintura.
import sys, numpy as np
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, h1, fb, vor, ss, mz, rampa, ruido, sacar, hileras, XX, YY
import suelos
HU = ['#241d16', '#40362b', '#615443', '#83745e', '#a4957b', '#c3b59a']           # el hueso viejo, de la sombra al lomo
A = lambda k, s: h1(k, 17, s)
def calavera(H, c, asp, cx, cy, k, g, I, hondo=0., s=1):
    """una calavera de frente, de 11,6 k puntos de ancho, girada g"""
    r = int(8 * k * SS) + 2; i0 = int(cx * SS); j0 = int(cy * SS); a = np.arange(-r, r + 1); X, Y = np.meshgrid(a, a); u = (X + i0 + .5) / SS - cx; v = (Y + j0 + .5) / SS - cy; U = (u * np.cos(g) + v * np.sin(g)) / k; V = (-u * np.sin(g) + v * np.cos(g)) / k
    e = np.maximum(1 - np.hypot(U / 5.4, (V + 1.4) / 5.0), np.minimum(3.1 - np.abs(U), 3.2 - np.abs(V - 3.6)) / 3.2); h = (.34 * np.sqrt(np.clip(1 - (1 - np.clip(e, 0, 1)) ** 2, 0, 1)) + I * .1) * k - hondo; oj = np.minimum(np.hypot((U - 2.1) / 1.6, (V - .5) / 1.65), np.hypot((U + 2.1) / 1.6, (V - .5) / 1.65)) < 1; na = (np.abs(U) < .8 * np.clip((V - 1.4) / 1.8, 0, 1)) & (V < 3.5) & (V > 1.4); di = (V > 4.5) & (np.abs(((U * .9) % 1) - .5) > .32) & (np.abs(U) < 2.8); hu = oj | na
    t = I * .3 + np.clip(e, 0, 1) * .5 + .16; q = rampa(t, HU); q = np.where((di & ~hu)[..., None], q * .45, q); q = np.where(hu[..., None], np.array([11, 9, 8.]), q); h = np.where(hu, h - .2 * k, h); jj = (j0 + a) % N; ii = (i0 + a) % N; ix = np.ix_(jj, ii); m = (e > 0) & (h > H[ix] - .12); H[ix] = np.where(m, h, H[ix]); c[ix] = np.where(m[..., None], q, c[ix]); asp[ix] = np.where(m, .74, asp[ix])
def canilla(H, c, asp, x0, y0, x1, y1, r, I, hondo=0.):
    """un hueso largo de costado, con sus dos cabezas"""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; L = np.hypot(x1 - x0, y1 - y0); an = np.arctan2(y1 - y0, x1 - x0); R = int((L / 2 + r * 3) * SS) + 2; i0 = int(cx * SS); j0 = int(cy * SS); a = np.arange(-R, R + 1); X, Y = np.meshgrid(a, a); u = (X + i0 + .5) / SS - cx; v = (Y + j0 + .5) / SS - cy; U = u * np.cos(an) + v * np.sin(an); V = -u * np.sin(an) + v * np.cos(an); t = np.clip(U, -L / 2, L / 2); w = r * (.7 + .3 * (np.abs(t) / (L / 2)) ** 2); e = w - np.hypot(U - t, V)
    for g in (-1, 1): e = np.maximum(e, r * 1.0 - np.minimum(np.hypot(U - g * L / 2, V - r * .7), np.hypot(U - g * L / 2, V + r * .7)))
    h = .1 * np.sqrt(np.clip(2 * e / r - (e / r) ** 2, 0, 1)) * r * .8 + I * .05 - hondo; q = rampa(I * .4 + np.clip(e / r, 0, 1) * .42 + .08, HU); jj = (j0 + a) % N; ii = (i0 + a) % N; ix = np.ix_(jj, ii); m = (e > 0) & (h > H[ix] - .05); H[ix] = np.where(m, h, H[ix]); c[ix] = np.where(m[..., None], q, c[ix]); asp[ix] = np.where(m, .74, asp[ix])
def cabezas(s, fal=.03):
    """cabezas de fémur a tresbolillo, cada una con su surco: lo que se ve de un muro de huesos apilados"""
    nx = 96; ny = 112; ax = 512 / nx; ay = 512 / ny; fi = np.floor(YY / ay); f = (fi % ny).astype(int); x = XX / ax + (f % 2) * .5; k = np.floor(x); i = (k % nx).astype(int); tb = np.array([[h1(a, b, s) for a in range(nx)] for b in range(ny)]); tc = np.array([[h1(a, b, s + 1) for a in range(nx)] for b in range(ny)]); I = tb[f, i]; J = tc[f, i]; u = (x - k - .5) * ax + (I - .5) * .9; v = YY - (fi + .5) * ay + (J - .5) * .9; r = np.hypot(u / 2.75, v / 2.6); e = np.clip(1 - r, 0, 1); an = J * 6.28; su = np.abs(u * np.cos(an) + v * np.sin(an)); g = ss(.55, .15, su) * (I > .35) * (r < .8)
    H = .22 * np.sqrt(np.clip(1 - r * r, 0, 1)) + I * .16 - g * .05; t = I * .3 + e * .3 + (fb(1.5, s + 3, 3) - .5) * .5 + .04 - g * .16; c = rampa(t, HU); c = np.where((r > 1)[..., None], np.array([12, 9, 7.]), c); no = (J > 1 - fal); H = np.where(no, -.14, H); c = np.where(no[..., None], np.array([10, 8, 7.]), c); return H, c, np.where(r > 1, .9, .76)
def femures():
    H, c, asp = cabezas(801); d = 11.6364; fila = lambda y: [(6 + d * i, y, 1, 0) for i in range(44)]; L = []; C = []
    for b in range(4):
        y0 = b * 128; L += fila(y0 + 121) + fila(y0 + 7)
        for m in range(4):
            x = 64 + 128 * m
            if b == 0: L += [(x, y0 + 28 + d * i, 1, 0) for i in range(7)] + [(x + d * s * j, y0 + 28 + d * 2, 1, 0) for s in (-1, 1) for j in (1, 2, 3)]
            if b == 1: L += [(x + 38 * f, y0 + 64 + 40 * g, 1, 0) for q in range(16) for f, g in [((1 - (q % 4) / 4) * (1, 0, -1, 0)[q // 4] + (q % 4) / 4 * (0, -1, 0, 1)[q // 4], (1 - (q % 4) / 4) * (0, 1, 0, -1)[q // 4] + (q % 4) / 4 * (1, 0, -1, 0)[q // 4])]] + [(x, y0 + 62, 1.45, 0)]; C += [(x - 15, y0 + 78, x + 15, y0 + 60), (x - 15, y0 + 60, x + 15, y0 + 78)]
            if b == 3: L += [(x + 38 * np.cos(np.pi * q / 11), y0 + 68 - 38 * np.sin(np.pi * q / 11), 1, 0) for q in range(12)] + [(x + s * 38, y0 + 68 + d * j, 1, 0) for s in (-1, 1) for j in (1, 2, 3, 4)] + [(x, y0 + 56, 1.35, 0)]; C += [(x - 26 + (j % 2) * 5, y0 + 74 + j * 5, x + 26 - (j % 3) * 4, y0 + 74 + j * 5) for j in range(8)]
        if b == 2: L += fila(y0 + 45) + fila(y0 + 83)
    for k, (x0, y0, x1, y1) in enumerate(C): canilla(H, c, asp, x0, y0, x1, y1, 2.3, .4 + A(k, 805) * .6, -.24)
    for k, (x, y, e, g) in enumerate(L):
        if A(k, 807) > .035: calavera(H, c, asp, x + (A(k, 809) - .5) * 1.2, y + (A(k, 811) - .5) * 1.2, e, (A(k, 813) - .5) * .4, .35 + A(k, 815) * .65, -.24)
    te = ss(.58, .8, fb(1, 817, 4)); c = mz(c, rampa(fb(5, 819, 3), ['#1a1510', '#292118', '#3a3024']), (te * .5)[..., None]); return H, c, asp
def mampuesto():
    # caliza sin labrar metida en argamasa, con huesos de relleno entre piedra y piedra
    w = fb(1, 821, 3); F1, F2, ID, DX, DY = vor(P + (w - .5) * .9, Q + (fb(1, 823, 3) - .5) * 1.1, .625, 825, PX, PY, .72, .8); e = F2 - F1 + (fb(5, 827, 3) - .5) * .1; de = ss(.05, .22, e); inc = (DX * np.cos(ID * 17) + DY * np.sin(ID * 17)) * .3 * ((ID * 13) % 1); pic = fb(5, 829, 3); H = de * (.2 + ((ID * 7) % 1) * .12 + inc) + pic * .08 * de + (1 - de) * fb(8, 831, 2) * .05; t = ((ID * 53) % 1) * .36 + fb(2, 833, 4) * .46 + de * .12 - .06 + (pic - .5) * .24; c = rampa(t, ['#1b1814', '#2d2924', '#433d35', '#5a5348', '#736a5c', '#8c8271', '#a49a87']); mo = rampa(fb(6, 835, 3), ['#17130f', '#251f19', '#372f26', '#4a4034']); c = mz(mo, c, de[..., None]); asp = .9 - de * .08; k = 0
    for g in range(30):
        x = A(g, 837) * 512; y = A(g, 839) * 512; n = 1 + int(A(g, 841) * 3.6)
        for i in range(n): calavera(H, c, asp, x + i * 11.4, y + (A(g * 9 + i, 843) - .5) * 2, .94, (A(g * 9 + i, 845) - .5) * .5, A(g * 9 + i, 847) * .8, -.06)
    for g in range(80):
        x = A(g, 849) * 512; y = A(g, 851) * 512; an = (A(g, 853) - .5) * .7; l = 9 + A(g, 855) * 13; canilla(H, c, asp, x, y, x + np.cos(an) * l, y + np.sin(an) * l, 1.9, A(g, 857), -.08)
    hu = ss(.52, .8, ruido(P, Q * .07, 3, 859, PX, PY)) * ss(.4, .66, fb(.5, 861, 3)); return H, c * (1 - hu * .5)[..., None], asp
def cal():
    # cal echada a baldes sobre la mampostería: costras, chorreones, lo que se cayó y lo que traspasó
    Hm, cm, am = mampuesto(); b = fb(1, 871, 5); cae = ss(.62, .635, fb(.5, 873, 5) + (fb(5, 875, 2) - .5) * .05); ch = ruido(P + (fb(1, 878, 2) - .5) * .5, Q * .06, 1.5, 877, PX, PY); gr = ss(.012, .003, np.abs(fb(1.5, 879, 4) - .5)); br = np.abs(((XX * .22 + YY * .9 + fb(1, 881, 3) * 34) / 7) % 1 - .5) * 2; t = .4 + b * .4 + (fb(7, 883, 2) - .5) * .14 + br * .07 - gr * .4 - ss(.6, .84, ch) * .1; c = rampa(t, ['#38352f', '#524e46', '#6f6a5f', '#8d8779', '#aba493', '#c6bfad']); ma = ss(.63, .8, fb(.5, 885, 5)) * ss(.45, .7, ch); c = mz(c, rampa(fb(5, 887, 3), ['#2c2214', '#47371f', '#68532f']), (ma * .6)[..., None]); H = .3 + b * .06 + br * .012 - gr * .05 + ss(.6, .84, ch) * .03; return np.where(cae > .5, Hm * .8, H), mz(c, cm * .8, cae[..., None]), .93 - cae * .04
def revoque():
    # el revoque de las casas de Velmora: barro alisado y una mano de cal que ya se fue. Manchado de agua desde arriba, verde donde nunca le da el sol, y caído en pocos pedazos grandes (el de antes eran rayitas de costado y de lejos se leía corteza de abedul)
    Hm, cm, am = mampuesto(); b = fb(1, 1071, 5); f0 = fb(.5, 1073, 5); cae = ss(.668, .682, f0 + (fb(5, 1075, 2) - .5) * .045); ori = ss(.625, .668, f0) * (1 - cae); ch = ruido(P + (fb(1, 1078, 2) - .5) * .5, Q * .05, 1.5, 1077, PX, PY); ch2 = ruido(P, Q * .035, 4, 1080, PX, PY); gr = ss(.008, .002, np.abs(fb(1.5, 1079, 4) - .5)) * ss(.44, .62, fb(.5, 1082, 3)); pa = np.abs(((XX * .9 + YY * .2 + fb(1, 1081, 3) * 46) / 11) % 1 - .5) * 2
    t = .46 + (b - .5) * .55 + (fb(7, 1083, 2) - .5) * .1 + (pa - .5) * .05 - gr * .3 - ss(.56, .84, ch) * .13 - ss(.62, .86, ch2) * .07 - ori * .1; c = rampa(t, ['#3b352b', '#534b3e', '#6c6252', '#857966', '#9c907b', '#b1a58f']); ma = ss(.58, .8, fb(.5, 1085, 5)) * ss(.42, .7, ch); c = mz(c, rampa(fb(5, 1087, 3), ['#33291a', '#4a3a24', '#615036']), (ma * .5)[..., None]); ve = ss(.6, .82, fb(.5, 1089, 4)) * ss(.35, .7, fb(3, 1091, 3)); c = mz(c, rampa(fb(5, 1093, 3), ['#232a1a', '#364026', '#4b5635']), (ve * .5)[..., None])
    H = .34 + b * .07 + pa * .008 - gr * .04 + ss(.6, .84, ch) * .02 - ori * .03; return np.where(cae > .5, Hm * .72, H), mz(c, cm * 1.12, cae[..., None]), .94 - cae * .05
def tiznado():
    # los sillares del tiro: los quemó lo que pasó, y arriba de cada hilada la piedra se corrió como cera
    w = (fb(1, 901, 3) - .5) * 2; D, dx, dy, I, u, v = hileras(28.4444, 56.8889, 903); d = D + w - .8; de = ss(.4, 2.8, d); ro = ss(.62, .74, fb(1.5, 905, 4) + (1 - ss(0, 6, D)) * .14); f = ruido(P + (fb(1, 909, 2) - .5) * .5, Q * .08, 1.5, 907, PX, PY); g = ruido(P + (fb(1, 909, 2) - .5) * .5, Q * .05, 3, 911, PX, PY); de2 = ss(.56, .74, f * .7 + g * .32 + (fb(.5, 913, 3) - .5) * .7); H = de * (.17 + I * .07) + fb(3, 915, 4) * .1 - ro * .08 + de2 * (.07 + g * .1); t = I * .3 + fb(2, 917, 4) * .5 + de * .12 - .06 - ro * .1; c = rampa(t, ['#0d0c0e', '#181619', '#262326', '#363134', '#494242', '#5d5450', '#73675f']); c = c * (.42 + .58 * de)[..., None]; vi = rampa(g * .7 + fb(4, 919, 2) * .3, ['#070608', '#100d10', '#1c161a', '#2b2126', '#3d2d2f']); return H, mz(c, vi, (de2 * .85)[..., None]), .86 - de2 * .52
def vidriada():
    # la piedra que se hizo vidrio donde cayó la brasa: olas quietas, burbujas reventadas, ceniza en lo hondo
    w = fb(.5, 931, 2); o = .5 + .5 * np.cos((P * .25 + Q * .125 + w * 4.2) * 6.2832); o2 = .5 + .5 * np.cos((Q * .25 - P * .125 + fb(.5, 933, 2) * 5) * 6.2832); F1, F2, ID, DX, DY = vor(P, Q, .75, 935, PX, PY, .9, 1); gr = ss(.045, .012, F2 - F1 + (fb(3, 937, 3) - .5) * .06); bu = np.zeros((N, N))
    for f, s, u in ((2, 939, .8), (4, 941, .84)): G1, G2, GI, _, _ = vor(P, Q, f, s, PX, PY, .85, 1); r = .2 + .16 * ((GI * 7) % 1); bu = np.maximum(bu, (GI > u) * ss(r, r * .8, G1) * (.4 + .6 * ss(r * .5, r * .9, G1)) / f * 2)
    H = o * .1 * (.4 + w) + o2 * .05 + ID * .09 + (DX * np.cos(ID * 19) + DY * np.sin(ID * 19)) * .16 - gr * .16 - bu * .12 + fb(4, 943, 2) * .02; k = o * .4 + o2 * .22 + ID * .2 + (w - .5) * .5; c = rampa(k, ['#060508', '#0e0b0f', '#1a151a', '#2a2227', '#3e3237', '#574849']); ce = ss(.56, .74, fb(1, 945, 4) - o * .16 + gr * .12); c = mz(c, rampa(fb(5, 947, 3), ['#1c1918', '#2e2a28', '#453f3b', '#5f5852']), (ce * .72)[..., None]); return H, c * (1 - gr * .7)[..., None] * (1 - bu * .5)[..., None], .24 + ce * .66
CAPAS3 = dict(femures=femures, mampuesto=mampuesto, revoque=revoque, cal=cal, tiznado=tiznado, vidriada=vidriada)
if __name__ == '__main__':
    for k in (sys.argv[2].split(',') if len(sys.argv) > 2 else CAPAS3): H, c, a = CAPAS3[k](); sacar(k, H, c, a)
