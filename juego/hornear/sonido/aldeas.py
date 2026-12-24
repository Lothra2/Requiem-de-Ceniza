"""Los sonidos de las aldeas vivas (24 dic 2026, juego/aldea.ts): las gallinas, el perro, las cabras, el cerdo, el camello, el gato, los cuervos, las gaviotas, el que tose, los que se ríen y los niños que juegan. Grabaciones CC0 de
OpenGameArt (dog-barking-mono, sheep-baa, fantasy-desert-ride-able-camel, meow, baby-animals-sounds-pack, group-giggling, children-voices, crow-caw, crows-singing, solo-seagull-sound-effects y las toses de 80-cc0-creature-sfx) y el cacareo,
que no había ninguno libre, armado a mano: pulsos de garganta que caen de tono por dos formantes.
  AGREGA=1 CC0=/tmp/cc0 python3 juego/hornear/sonido/fabrica.py a_gallina,a_susto,a_ladra,a_oveja,a_camello,a_gato,a_tos,a_risa,a_ninos,a_cuervo,a_gaviota,a_cerdo     (grupo `aldea`: baja al entrar a un pueblo)"""
import numpy as np
from dsp import *
from fabrica import U, serie
R = {}
def ef(id, n): return lambda f: R.__setitem__(id, (f, n, 'aldea', {})) or f
def garganta(r, d, f, dura_, aspero=.0):
    """Un golpe de garganta de ave: armónicos sobre un tono que se mueve (`f`: claves de 0 a 1) por dos formantes, con su soplo."""
    n = int(d * SR); t = np.arange(n) / SR; fr = np.interp(t / d, [k for k, _ in f], [v for _, v in f]) * (1 + aspero * np.sin(2 * np.pi * U(r, 26, 34) * t)); ph = 2 * np.pi * np.cumsum(fr) / SR
    y = sum(np.sin(k * ph + U(r, 0, 6)) / k ** .55 for k in range(1, 15)).astype(np.float32); g = U(r, .92, 1.1); y = bp(y, 720 * g, 1650 * g, 2) + bp(y, 2100 * g, 3500 * g, 2) * .7 + lp(y, 620) * .22
    y = y / (np.abs(y).max() + 1e-9) + bp(ruido(d, r), 1500, 6500)[:n] / 3 * .12; e = np.clip(t / .004, 0, 1) * np.exp(-np.maximum(0, t - dura_) / (d * .22)); return fun(y * e, .001, .02)
def buk(r, k=1.0): f0 = U(r, 560, 690) * k; return garganta(r, U(r, .065, .095), [(0, f0), (.25, f0 * .92), (1, f0 * .52)], .012)
def bukaa(r, k=1.0): f0 = U(r, 470, 560) * k; return garganta(r, U(r, .30, .44), [(0, f0 * .9), (.18, f0 * 1.55), (.6, f0 * 1.42), (1, f0 * .95)], .12, .035)
@ef('a_gallina', 7)
def _(r, i): # buk, buk... y a veces se le estira el último
    c, t = [], 0.0
    for _ in range(serie(i, 2, 3, 1, 4, 2, 3, 1)): c.append((buk(r), t, U(r, -4, 0))); t += U(r, .13, .24)
    if i % 3 == 1: c.append((bukaa(r), t, 0))
    return listo(sala(mez(*c), .35, -26), -21)
@ef('a_susto', 4)
def _(r, i): # la que sale corriendo: grita y aletea
    c, t = [(bukaa(r, 1.15), 0, 0)], .22
    for _ in range(4 + i % 3): c.append((buk(r, 1.2), t, U(r, -5, -1))); t += U(r, .07, .12)
    for k in range(6): c.append((fun(cae(lp(hp(ruido(.09, r), 260), 2600), .025), .008, .03), .03 + k * U(r, .07, .10), -11 - k))
    return listo(sala(mez(*c), .4, -24), -19)
@ef('a_ladra', 5)
def _(r, i): return listo(sala(mez((tono(corta(G('dog_barking_mono', serie(i, 0, .47, 1.08, 1.60, .47), serie(i, .30, .80, 1.42, 1.98, .80)), .34, .06), U(r, .94, 1.06)), 0, 0)), .5, -22), -18)
@ef('a_oveja', 5)
def _(r, i): return listo(sala(tono(G(serie(i, 'sheep_baa.flac', 'baby__Baa', 'sheep_baa.flac', 'baby__Bleat', 'sheep_baa.flac')), serie(i, 1, .86, .88, .9, 1.1) * U(r, .97, 1.03)), .5, -24), -21, fin=.08)
@ef('a_camello', 4)
def _(r, i): return listo(sala(lp(tono(G('desert_camel'), serie(i, .8, .72, .88, .66)), 5200), .5, -24), -20, fin=.12)
@ef('a_gato', 4)
def _(r, i): return listo(sala(tono(G(serie(i, 'meow__Meow', 'baby__Meow', 'meow__Meow', 'baby__Meow')), serie(i, 1, .84, .9, .92)), .4, -26), -23, fin=.06)
@ef('a_tos', 5)
def _(r, i): # tose dos o tres veces, la última más floja
    k = serie(i, 1, .9, 1.08, .84, .96); c = [(tono(G('cough_0%d' % serie(i + q, 1, 2, 3)), k * U(r, .95, 1.03)), q * U(r, .34, .46), -q * 2.5) for q in range(serie(i, 2, 3, 2, 3, 2))]; return listo(sala(lp(mez(*c), 6500), .5, -22), -21, fin=.06)
@ef('a_risa', 4)
def _(r, i): a = serie(i, .0, 1.35, 2.5, 3.6); return listo(sala(lp(tono(fun(G('group_giggling', a, a + 1.5), .05, .35), serie(i, .82, .86, .78, .84)), 6000), .6, -20), -22)
@ef('a_ninos', 5)
def _(r, i): a = serie(i, 0, 1.6, 3.2, 4.8, 6.2); return listo(sala(hp(fun(G('children-voices', a, a + 1.6), .12, .4), 260), .7, -18), -23)
@ef('a_cuervo', 5)
def _(r, i): # uno o dos graznidos, lejos
    x = G(serie(i, 'crow_caw', 'crow_0', 'crow_caw', 'crow_0', 'crow_caw')); x = fun(x[:int(1.1 * SR)], .004, .15); k = serie(i, 1, .9, .84, 1.08, .94); return listo(sala(lp(tono(x, k * U(r, .97, 1.03)), 5200), .9, -15), -24, fin=.1)
@ef('a_gaviota', 5)
def _(r, i): x = G('Seagull%%20Ambient%%20%d' % serie(i, 1, 3, 5, 6, 7)); return listo(sala(lp(tono(fun(x[:int(1.7 * SR)], .02, .3), serie(i, .95, 1, .9, 1.05, .92)), 6500), .9, -16), -24, fin=.12)
@ef('a_cerdo', 4)
def _(r, i): # resopla y gruñe bajito: el soplo a tirones por la nariz y la garganta por debajo
    c, t = [], 0.0
    for _ in range(serie(i, 3, 2, 4, 2)): d = U(r, .14, .24); n = int(d * SR); q = np.arange(n) / SR; a = np.maximum(0, np.sin(2 * np.pi * U(r, 24, 33) * q)) ** 1.6 * np.sin(np.pi * np.clip(q / d, 0, 1)); y = (bp(ruido(d + .01, r)[:n], 260, 900) * 1.2 + bp(ruido(d + .01, r)[:n], 1300, 2100) * .35) * a; c.append((fun(y / (np.abs(y).max() + 1e-9), .004, .03), t, U(r, -3, 0))); t += d + U(r, .03, .14)
    return listo(sala(mez(*c), .35, -24), -22)
