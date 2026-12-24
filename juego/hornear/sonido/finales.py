"""La música de los cuatro finales (24 dic 2026, ui/peli_finales.ts). Cada escena trae su pista, medida a su duración y con sus golpes en su sitio, tocada por la orquesta del juego (orquesta.py) con
las herramientas de la intro (intro.py). Dos temas: el del Réquiem (TEMA, el mismo de la intro) y la nana del norte que Eirik le cantaba a Vigdis (NANA), que vuelve en los cuatro y en cada uno
termina de otra manera: con los monjes, sola con un farol, torcida por el trono, o sin llegar nunca a la última nota.
  AGREGA=1 CC0=/tmp/cc0 python3 juego/hornear/sonido/fabrica.py fv_manos,fv_baja,...     (grupos `final_v`, `final_c`, `final_r`, `final_f` y `final_e`: cada final baja solo lo suyo)"""
import numpy as np
from dsp import *
import fabrica as F
from fabrica import U, serie, campana, crepita, ruge, sub, soplo, LARGO
from intro import nota, golpe, acorde, en, linea, crece, aire, lumbre, baja, chupa, pista, solo, TEMA, sube12
R = {}
def ef(id, g): return lambda f: R.__setitem__(id, (f, 1, 'final_' + g, {})) or f
NANA = [(69, 2), (72, 1), (74, 2), (72, 1), (69, 2), (67, 1), (69, 3), (65, 2), (67, 1), (69, 2), (67, 1), (64, 2), (62, 1), (62, 4)]          # re dórico, en tres
NANA1, NANA2 = NANA[:7], NANA[7:]
def corta_en(x, t0, d): return fun(x[:int(t0 * SR)], .003, d)
def cama(notas, d, g, inst='chelos', at=1.2, rel=1.6, t0=0.0): return en(t0, acorde(inst, notas, d, g, at=at, rel=rel))
def cor(r, f, g, t, d=4.0, an=.7): return (campana(r, f, d, an), t, g)
def lub(t0, t1, cada, g=-6, tn=.9):
    c, t = [], t0
    while t < t1: c += [(tono(golpe('bombo_p'), tn), t, g), (tono(golpe('bombo_p'), tn * .94), t + .24, g - 5)]; t += cada
    return c
def arpegio(ns, t0, p, g, inst='arpa', **o): return [(nota(inst, m, 1.6, at=.002, rel=1.2, **o), t0 + i * p, g - (i % 3)) for i, m in enumerate(ns)]

# ================================================================== LA VIGILIA
@ef('fv_manos', 'v')
def _(r, i): # 6,8 s: la Corona baja a las manos de Auren (llega en 2,2 y las hunde), y el manto se cierra desde 4,9
    c = [(aire(r, 7.6, 'wind4', 12, .8, 70, 3000, 5), 0, -17), (nota('contrabajo', 38, 5.6, at=1.4, rel=1.4), .1, -7)] + cama((50, 57, 62), 4.8, -11, at=1.6, t0=.2) + linea('trompas', [(57, 3), (58, 1), (57, 2), (53, 3)], .35, .24, -9, at=.14, rel=.7, leg=.2)
    c += en(2.2, [(tono(golpe('gigante_p'), .7), 0, -6), (sub(66, 30, 1.2, .5), 0, -6), (campana(r, 293.7, 3.2, .5), .01, -17), (campana(r, 440, 2.6, .4), .06, -21)] + acorde('chelos_f', (38, 45), 1.4, -9, at=.05, rel=1.2))
    c += linea('coro_u', [(62, 3), (60, 2), (58, 3), (57, 4)], 3.0, .30, -9, at=.3, rel=1.0, leg=.25) + [(lp(tono(G('cloth-heavy'), .6), 1800), 4.95, -11), (lp(tono(G('cloth-heavy'), .5), 1400), 5.5, -10)]
    return pista(mez(*c), -18, seg=3.6, eco=-10, d=8.4)
@ef('fv_baja', 'v')
def _(r, i): # 7,4 s: un chelo que baja los escalones con él
    c = [(aire(r, 8.6, 'wind4', 24, .7, 60, 2600, 6), 0, -15), (nota('contrabajo', 38, 6.2, at=1.4, rel=1.4), .1, -9)] + linea('chelos', [(65, 2), (64, 2), (62, 2), (60, 2), (58, 2), (57, 2), (55, 1), (57, 1), (50, 5)], .4, .335, -5, at=.12, rel=.6, leg=.18)
    c += linea('fagot', [(50, 4), (48, 4), (46, 4), (45, 2), (38, 5)], .4, .335, -13, at=.2, rel=.7, leg=.2) + [(tono(golpe('bombo_p'), .8), .5 + k * .9, -14 - k) for k in range(6)]
    return pista(mez(*c), -18.5, seg=3.4, eco=-10, d=9.0)
@ef('fv_cripta', 'v')
def _(r, i): # 13 s: los que cantan, por turnos; el latido de abajo se va espaciando y a los 9 ya no está
    p = .30; c = [(nota('organo_pedal', 38, 11.6, at=1.2, rel=1.6), .1, -8)] + linea('coro_o', sube12(TEMA, -12), .5, p, -3, leg=.24, at=.18, rel=.7) + linea('coro_u', sube12(TEMA, 0), 5.9, p, -3, leg=.24, at=.18, rel=.7) + linea('coro_o', [(50, 4), (46, 3), (43, 3), (45, 2), (50, 5)], 5.9, p, -7, leg=.24, at=.25, rel=.8)
    c += en(11.0, acorde('coro_u', (50, 57, 62, 69), 1.6, -5, at=.4, rel=1.6)) + [cor(r, 146.8, -13, 5.7), cor(r, 146.8, -15, 11.0)]
    for t, g in ((.9, -4), (2.2, -5), (3.6, -7), (5.2, -9), (7.1, -12), (9.2, -16)): c += [(tono(golpe('bombo_p'), .8), t, g), (tono(golpe('bombo_p'), .76), t + .26, g - 5)]
    q = lumbre(r, 12.4); c += [(q * np.interp(np.arange(len(q)) / SR, [0, 2, 8, 12.4], [.9, .8, .2, .08]).astype(np.float32), 0, -17)]; return pista(mez(*c), -18, seg=4.6, eco=-7, brillo=2800, d=15.0)
@ef('fv_vela', 'v')
def _(r, i): # 12 s: la abadía que vela. A los 8,4 una voz se calla y lo de abajo se despierta; a los 10,56 vuelve
    c = [(aire(r, 13.0, 'wind1.wav', 30, .8, 60, 3000, 7), 0, -15), (nota('contrabajo', 38, 10.8, at=1.6, rel=1.4), .1, -9)] + linea('violas', [(62, 4), (60, 3), (58, 5), (57, 4), (55, 3), (57, 5)], .5, .32, -8, at=.3, rel=.8, leg=.3) + linea('coro_u', [(69, 4), (67, 3), (65, 5), (64, 4), (62, 3), (64, 4)], .5, .32, -11, at=.35, rel=.8, leg=.3)
    c += lub(.8, 8.2, 1.60, -11, .8) + [(tono(G('ghostbreath', .1, 1.2), 1.1), 8.30, -13)] + lub(8.6, 10.5, .74, -4, .78) + [(crece(nota('tremolo_bajo', m, 2.0, at=.3, rel=.12), -16), 8.5, g) for m, g in ((38, -8), (39, -9), (45, -11))]
    c += en(10.56, acorde('coro_u', (50, 57, 62, 66), 1.4, -6, at=.25, rel=1.8) + acorde('violas', (57, 62, 66), 1.4, -11, at=.4, rel=1.6) + [(campana(r, 293.7, 3.6, .6), 0, -15)]); return pista(mez(*c), -18, seg=3.8, eco=-9, d=14.0)
@ef('fv_deshielo', 'v')
def _(r, i): # 8,4 s: la nana en una flauta, el agua que gotea
    c = [(aire(r, 9.4, 'wind3', 6, 1.0, 90, 5200, 5), 0, -18), (nota('chelos', 50, 7.4, at=1.4, rel=1.2), .1, -14), (nota('violas', 57, 7.0, at=1.8, rel=1.2), .4, -17)] + linea('flauta', NANA, .5, .285, -5, at=.05, rel=.5, leg=.12)
    c += [(nota('arpa', m, 1.6, at=.002, rel=1.0), .5 + k * .855, -13) for k, m in enumerate((50, 53, 50, 48, 46, 50, 48, 45, 50))] + [(hp(tono(G('bubble_0%d' % (k % 3 + 1)), U(r, 1.5, 2.6)), 600)[:int(.18 * SR)], .3 + k * .47 + U(r, 0, .2), -18) for k in range(16)]
    return pista(mez(*c), -18, seg=2.8, eco=-12, brillo=4200, d=9.8)
@ef('fv_canta', 'v')
def _(r, i): # 8,2 s: la misma nana, y los monjes debajo. En 5,6 se queda todo quieto
    p = .285; c = linea('oboe', NANA, .3, p, -5, at=.06, rel=.5, leg=.12) + linea('violin', NANA, .3, p, -9, at=.09, rel=.5, leg=.14) + [(nota('organo_pedal', 38, 6.6, at=1.0, rel=1.4), .1, -11)]
    for t, ns, d in ((.3, (50, 57, 62), 1.5), (2.0, (53, 57, 65), 1.3), (3.7, (46, 53, 62), 1.3), (5.4, (50, 57, 62, 66), 1.9)): c += en(t, acorde('coro_u', ns, d, -6, at=.35, rel=1.2) + acorde('coro_o', [m - 12 for m in ns[:2]], d, -10, at=.4, rel=1.2))
    c += lub(.6, 5.0, 1.55, -12, .78) + [(campana(r, 293.7, 3.6, .6), 5.4, -15)]; return pista(mez(*c), -17.5, seg=4.2, eco=-8, brillo=3200, d=10.0)
@ef('fv_tibia', 'v')
def _(r, i): # 14 s: dos noches de nieve y dos mañanas; la nana en el arpa, una nota por copo
    c = [(aire(r, 15.0, 'storm_arwen', 9, .9, 80, 4600, 9), 0, -14), (nota('contrabajo', 38, 12.6, at=1.6, rel=1.6), .1, -11)] + linea('arpa', NANA1, .8, .40, -6, at=.002, rel=1.4, leg=.5) + linea('arpa', NANA2, 7.3, .40, -6, at=.002, rel=1.4, leg=.5) + linea('violin', NANA2, 7.3, .40, -11, at=.14, rel=.8, leg=.2)
    for t in (4.4, 10.9): c += en(t, acorde('violines', (69, 74, 78), 1.6, -12, at=.7, rel=1.4) + acorde('violas', (57, 62), 1.8, -11, at=.6, rel=1.4))
    return pista(mez(*c), -18.5, seg=3.6, eco=-10, brillo=4200, d=16.0)
@ef('fv_fuego', 'v')
def _(r, i): # 11,5 s: el Refugio. El tema, por primera vez en mayor
    may = [(66, 3), (67, 1), (66, 2), (62, 2), (64, 2), (62, 2), (57, 3), (57, 1), (59, 2), (62, 2), (64, 2), (62, 6)]; c = [(lumbre(r, 12.4), 0, -13), (aire(r, 12.4, 'wind1.wav', 8, .8, 60, 2200, 5), 0, -21), (fun(lp(tono(G('cricket_1', .5, 3.6), .9), 5200), .6, .6), 1.0, -25)]
    c += linea('chelos', may, .7, .345, -4, at=.10, rel=.6, leg=.15) + linea('laud', [(38, 3), (50, 3), (57, 3), (43, 3), (55, 3), (45, 3), (57, 3), (50, 3), (38, 5)], .7, .345, -11, at=.002, rel=.8, leg=.3) + en(9.2, acorde('violas', (54, 57, 62), 2.0, -11, at=.6, rel=1.4)); return pista(mez(*c), -18, seg=2.2, eco=-14, d=13.0)
@ef('fv_titulo', 'v')
def _(r, i):
    c = [cor(r, 146.8, -3, .4, 6.0, 1.0), cor(r, 293.7, -12, .42, 5.0, .7), (tono(golpe('bombo_m'), .8), .4, -7), (nota('organo_pedal', 38, 6.2, at=.6, rel=2.0), .4, -9)] + en(.6, acorde('coro_o', (50, 57, 62), 5.0, -5, at=.7, rel=2.2) + acorde('coro_u', (66, 69), 4.8, -9, at=1.4, rel=2.2) + acorde('chelos', (38, 45, 50), 5.0, -9, at=.8, rel=2.0)); return pista(mez(*c), -16.5, seg=4.4, eco=-8, d=10.4)

# ================================================================== EL CIELO ABIERTO
@ef('fc_levanta', 'c')
def _(r, i): # 9,5 s: las tres estrellas en 0,9 1,7 2,5; abre los dedos en 4,75 y sube
    c = [(aire(r, 10.4, 'wind4', 30, 1.2, 200, 7000, 5), 0, -19), (nota('contrabajo', 43, 4.4, at=1.4, rel=.8), .1, -11)] + cama((55, 62, 67), 4.0, -13, 'violas', at=1.5, t0=.2)
    for k, m in enumerate((86, 91, 98)): c += [(nota('glock', m, 2.6, at=.001, rel=1.0), .9 + k * .8, -10), (campana(r, 440 * 2 ** ((m - 69) / 12), 2.6, .3), .9 + k * .8, -22)]
    c += arpegio((43, 50, 55, 59, 62, 67, 71, 74, 79, 83, 86, 91), 3.15, .135, -9) + [(crece(nota('tremolo', m, 1.9, at=.4, rel=.2), -22, 1.5), 2.9, g) for m, g in ((62, -11), (67, -12), (71, -13))]
    c += en(4.75, [(chupa(.5, 900), -.5, -15)] + acorde('coro_a', (55, 62, 67, 71), 3.2, -5, at=.5, rel=1.6) + acorde('violines', (67, 74, 79, 83), 3.6, -8, at=.6, rel=1.4) + acorde('chelos', (43, 50), 3.6, -9, at=.4, rel=1.4)) + linea('flauta', [(79, 2), (81, 1), (83, 2), (86, 2), (88, 2), (91, 6)], 5.2, .27, -9, at=.05, rel=.6, leg=.14); return pista(mez(*c), -17.5, seg=3.4, eco=-10, brillo=5200, d=11.2)
@ef('fc_rompe', 'c')
def _(r, i): # 12,5 s: llega en 3,3, aguanta, revienta en 4,7. Silencio. Y llueve
    c = [(nota('contrabajo', 38, 4.4, at=.8, rel=.1), .1, -8), (aire(r, 4.8, 'wind1.wav', 4, .9, 90, 5200, 4), 0, -14)] + [(crece(nota('coro_a', m, 3.9, at=.8, rel=.06), -16, 1.5), .75, g) for m, g in ((57, -8), (62, -8), (65, -10), (69, -10))] + [(crece(nota('tremolo', m, 3.4, at=.5, rel=.05), -22, 1.6), 1.25, g) for m, g in ((62, -8), (68, -10), (69, -10), (74, -11))] + arpegio((50, 57, 62, 65, 69, 74, 77, 81, 86), 1.1, .235, -14)
    c += [(crece(golpe('redoble')[:int(1.9 * SR)], -20, 1.3), 2.78, -7)] + [(tono(G('bfh1_glass_breaking_0%d' % (k % 5 + 1)), U(r, .55, .8)), 3.32 + k * .23, -13 + k * 1.2) for k in range(6)]; x = mez(*c); x = fun(x[:int(4.69 * SR)], .003, .012)
    y = [(x, 0, 0), (sub(84, 22, 2.2, .7), 4.7, -1), (golpe('gong_m'), 4.7, -5), (golpe('bombo_f'), 4.7, -3), (campana(r, 220, 6.0, 1.3), 4.7, -7)] + [(tono(G('bfh1_glass_breaking_0%d' % (k + 1)), U(r, .5, .95)), 4.70 + k * .045, -4 - k) for k in range(5)] + [(tono(G('bfh1_glass_falling_0%d' % (k % 3 + 1)), U(r, .7, 1.1)), 5.0 + k * .34, -11 - k * 1.4) for k in range(7)]
    for t in np.arange(6.7, 12.3, .19): y.append((nota(serie(int(t * 7), 'glock', 'arpa', 'glock'), int(r.choice([74, 78, 81, 86, 90, 93, 98])) - (0 if r.random() < .6 else 12), .9, at=.001, rel=.7), float(t) + U(r, -.05, .05), -20 + 4 * r.random()))
    y += en(6.4, acorde('violines', (74, 78, 81, 86), 5.0, -8, at=1.6, rel=1.8) + acorde('coro_u', (62, 66, 69), 4.8, -8, at=1.4, rel=1.8) + acorde('chelos', (38, 45, 50), 5.0, -9, at=1.2, rel=1.8)) + linea('trompas', [(57, 3), (59, 1), (57, 2), (54, 2), (57, 2), (62, 6)], 7.4, .31, -10, at=.12, rel=.8, leg=.2)
    y += [(hp(lp(tono(G('rain-loopable__1.ogg', 2, 9.5), 1.0), 6500), 900), 6.2, -26)]; return pista(mez(*y), -15.5, seg=3.6, eco=-10, brillo=5600, d=14.6)
@ef('fc_campana', 'c')
def _(r, i): # 7,2 s: el mar en calma, y una campana (4,0) que no quiere decir nada
    c = [(lp(hp(tono(G('wave_03', 0, 7.0), .9), 80), 4200), 0, -12), (tono(G('Seagull%20Ambient%205'), .9), .8, -21), (nota('chelos', 50, 5.4, at=1.6, rel=1.4), .2, -15), (nota('violas', 57, 5.0, at=1.8, rel=1.4), .5, -17), cor(r, 174.6, -4, 4.0, 5.0, 1.0)] + linea('arpa', [(62, 2), (65, 2), (69, 4)], .7, .38, -13, at=.002, rel=1.4, leg=.4); return pista(mez(*c), -19, seg=3.0, eco=-12, d=9.4)
@ef('fc_solo', 'c')
def _(r, i): # 7,6 s (dos tomas): unas brasas, y unos muertos
    c = [(lumbre(r, 2.9), 0, -14), (aire(r, 5.4, 'wind1.wav', 40, .9, 80, 3600, 4), 2.9, -14), (hp(tono(G('crow_caw'), .95), 300), 4.0, -19), (nota('contrabajo', 38, 6.0, at=1.0, rel=1.4), .1, -12)] + linea('chelos', [(57, 3), (58, 1), (57, 2), (53, 2), (55, 2), (53, 2), (50, 5)], .5, .37, -8, at=.14, rel=.8, leg=.2); return pista(mez(*c), -19.5, seg=2.6, eco=-13, d=9.6)
@ef('fc_lampara', 'c')
def _(r, i): # 15,5 s: la nana entera, sola en la montaña. El farol queda prendido en 8,1
    c = [(aire(r, 16.6, 'storm_arwen', 20, .95, 90, 4800, 9), 0, -14), (nota('contrabajo', 38, 14.0, at=1.8, rel=1.6), .1, -12)] + linea('flauta', NANA, 1.0, .47, -5, at=.06, rel=.7, leg=.16) + linea('violas', [(50, 6), (53, 3), (50, 3), (46, 6), (48, 3), (50, 6)], 1.0, .47, -14, at=.5, rel=1.0, leg=.3)
    c += [(campana(r, 587.3, 3.2, .5), 8.1, -17), (hp(tono(G('flame_0'), 1.4), 300), 8.1, -18)] + en(12.4, acorde('violines', (69, 74, 78), 2.2, -11, at=.8, rel=1.8) + acorde('chelos', (50, 57), 2.2, -11, at=.7, rel=1.8)); return pista(mez(*c), -18.5, seg=3.4, eco=-11, brillo=4200, d=17.6)
@ef('fc_vacia', 'c')
def _(r, i): # 14,5 s: el hielo cede (1,4 a 5,2), no hay nadie, y las huellas se van
    c = [(aire(r, 15.6, 'wind4', 10, .9, 80, 4200, 8), 0, -14), (nota('contrabajo', 38, 4.6, at=1.0, rel=.8), .1, -9)] + [(tono(G('bfh1_glass_falling_0%d' % (k % 3 + 1)), U(r, .5, .8)), 1.5 + k * .5, -17) for k in range(7)] + [(hp(tono(G('bubble_0%d' % (k % 3 + 1)), U(r, 1.4, 2.4)), 600)[:int(.18 * SR)], 1.8 + k * .3, -17) for k in range(11)]
    c += linea('violin', NANA1, 5.6, .40, -6, at=.12, rel=.8, leg=.18) + linea('flauta', NANA2[:-1] + [(65, 5)], 10.4, .32, -8, at=.06, rel=.8, leg=.14) + [(lp(F.golpe(r, k, 1.4), 900), 7.6 + k * .47, -20 - k * .6) for k in range(13)] + cama((53, 60, 65), 3.6, -12, 'violas', at=1.2, t0=10.2); return pista(mez(*c), -18.5, seg=3.6, eco=-10, brillo=4600, d=16.6)
@ef('fc_cuenta', 'c')
def _(r, i): # 11 s: una nota por estrella, cada vez más
    c = [(aire(r, 12.0, 'wind3', 12, 1.0, 120, 5200, 5), 0, -20), (nota('contrabajo', 43, 9.6, at=1.6, rel=1.8), .1, -12)] + cama((50, 55, 62), 9.0, -13, 'chelos', at=1.8, rel=2.0, t0=.3); t, p, es = .9, .85, (74, 79, 83, 85, 86, 91, 95, 98)
    while t < 10.6: c.append((nota(serie(int(t * 9), 'glock', 'arpa'), int(r.choice(es)), 1.2, at=.001, rel=1.0), t, -15 + 3 * r.random())); t += p * U(r, .7, 1.25); p = max(.13, p * .93)
    c += en(4.6, acorde('violines', (71, 74, 79, 85), 5.6, -10, at=2.4, rel=2.0) + acorde('coro_u', (55, 62, 67, 73), 5.4, -9, at=2.4, rel=2.0)) + linea('flauta', [(79, 2), (81, 1), (83, 3), (85, 2), (83, 1), (79, 2), (78, 1), (79, 6)], 3.6, .37, -10, at=.06, rel=.7, leg=.14); return pista(mez(*c), -17.5, seg=4.2, eco=-9, brillo=6200, d=13.2)
@ef('fc_titulo', 'c')
def _(r, i):
    c = [(nota('glock', m, 3.0, at=.001, rel=1.4), .4 + k * .07, -10 - k) for k, m in enumerate((79, 83, 86, 91, 98))] + [cor(r, 392, -10, .4, 5.0, .7)] + en(.4, acorde('coro_a', (55, 62, 67, 71), 5.4, -5, at=.6, rel=2.2) + acorde('violines', (74, 79, 83, 86), 5.4, -8, at=.8, rel=2.2) + acorde('chelos', (43, 50, 55), 5.4, -8, at=.6, rel=2.2) + acorde('trompas', (43, 50, 59), 5.0, -12, at=1.0, rel=2.0)); return pista(mez(*c), -16.5, seg=4.4, eco=-8, brillo=5600, d=10.4)

# ================================================================== EL REY DE CENIZA
@ef('fr_ponerse', 'r')
def _(r, i): # 9,5 s: se clava en 4,2
    c = [(ruge(r, 9.8, 60, 420, 12), 0, -14), (nota('contrabajo', 38, 3.9, at=1.0, rel=.05), .1, -6)] + lub(.4, 4.0, .92, -6, .85) + [(crece(nota('trombones', m, 3.2, at=.6, rel=.04), -18, 1.5), .95, g) for m, g in ((38, -6), (44, -9), (45, -8))] + [(crece(nota('tremolo', m, 2.9, at=.4, rel=.04), -22, 1.6), 1.25, g) for m, g in ((62, -8), (63, -10), (69, -10), (75, -11))] + [(crece(golpe('redoble')[:int(1.9 * SR)], -20, 1.3), 2.28, -6), (chupa(.5, 300), 3.70, -5)]
    x = fun(mez(*c)[:int(4.19 * SR)], .003, .01); y = [(x, 0, 0), (tono(G('metal_slam_01'), .45), 4.2, -3), (campana(r, 110, 5.0, 1.6), 4.2, -5), (sub(88, 22, 2.2, .7), 4.2, 0), (golpe('bombo_f'), 4.2, -1), (golpe('gong_m'), 4.2, -5), (lumbre(r, 5.6), 4.3, -10), (ruge(r, 5.6, 50, 520, 8), 4.3, -8), (soplo(r, 0, LARGO, .7, 1.2), 4.25, -5)]
    y += en(4.22, acorde('trombones', (38, 45, 50, 53), 1.0, -2, at=.01, rel=.3) + acorde('organo_f', (38, 45, 50), 4.6, -9, at=.02, rel=1.2) + acorde('coro_a', (57, 62, 65, 69), 1.6, -2, at=.02, rel=.8)) + linea('trombones', sube12(TEMA, -12), 5.5, .245, -2, at=.03, rel=.25, leg=.06) + linea('coro_a', TEMA, 5.5, .245, -5, at=.04, rel=.3, leg=.08) + lub(5.1, 9.3, .88, -2, .8); return pista(mez(*y), -14.5, seg=2.6, eco=-12, brillo=3000, d=11.0)
@ef('fr_trono', 'r')
def _(r, i): # 5,4 s: todo viene. Un remolino que se cierra
    d = 5.4; c = [(crece(aire(r, 5.8, 'storm_arwen', 9, .8, 60, 4200, 6), -10), 0, -6), (crece(ruge(r, 5.4, 60, 700, 22), -10), 0, -7), (nota('contrabajo', 38, 4.9, at=.6, rel=.3), .05, -5)] + lub(.15, 5.3, 1.158, -2, .8) + [(crece(baja(r, 1.5, 300 + 160 * k, 90, .3), -10, 1), .4 + k * .95, -13) for k in range(4)]
    for k in range(18): c.append((nota(serie(k, 'spic', 'spic2'), (38, 50, 41, 50, 44, 50)[k % 6], .4, at=.001, rel=.12), k * .29, -8 + k * .25))
    c += [(crece(nota('coro_o', m, 4.8, at=1.0, rel=.4), -14), .3, g) for m, g in ((50, -4), (56, -7), (57, -6), (62, -7))]; return pista(mez(*c), -15.5, seg=1.8, eco=-14, brillo=2800, d=6.6)
@ef('fr_rey', 'r')
def _(r, i): # 7,2 s: el tema entero, a los gritos
    c = [(lumbre(r, 7.4), 0, -14), (ruge(r, 7.4, 50, 480, 10), 0, -10), (nota('contrabajo', 38, 6.4, at=.05, rel=.8), 0, -5)] + lub(0, 7.0, 1.158, -1, .78) + linea('trombones', sube12(TEMA, -12), .05, .37, -2, at=.03, rel=.35, leg=.08) + linea('trompas', sube12(TEMA, -12), .05, .37, -6, at=.04, rel=.35, leg=.08) + linea('coro_a', TEMA, .05, .37, -3, at=.05, rel=.5, leg=.12) + linea('organo_f', [(38, 6), (34, 4), (43, 2), (38, 5)], .05, .37, -10, at=.02, rel=.4, leg=.06)
    c += [(golpe(serie(k, 'gigante_f', 'mano_f')), k * .74, -7) for k in range(9)] + [(golpe('gong_m'), 0, -7)]; return pista(mez(*c), -14.5, seg=2.4, eco=-12, brillo=3000, d=8.8)
@ef('fr_dentro', 'r')
def _(r, i): # 12 s: brasas debajo de la ceniza; el viento del norte, y las campanas contestan en 8,64 9,89 y 11,04
    c = [(crece(aire(r, 12.8, 'storm_arwen', 30, .75, 60, 3000, 9), -12, 1.4), 0, -7), (ruge(r, 12.4, 60, 360, 18), 0, -13), (nota('contrabajo', 38, 11.0, at=1.0, rel=1.4), .1, -7)] + lub(.2, 8.0, 1.158, -8, .78) + linea('chelos', [(50, 3), (51, 1), (50, 2), (46, 2), (48, 2), (46, 2), (43, 6)], .8, .42, -7, at=.16, rel=.7, leg=.2) + linea('fagot', [(38, 6), (39, 4), (38, 8)], .8, .42, -13, at=.2, rel=.8, leg=.2)
    for t, f, g in ((8.64, 98, -1), (9.89, 92.5, -2), (11.04, 87.3, -1)): c += [(campana(r, f, 5.0, 1.2), t, g), (tono(golpe('bombo_m'), .8), t, -9)] + en(t, acorde('coro_o', (50, 51, 57), .9, -9, at=.2, rel=.7))
    c += [(hp(tono(G('crow_caw'), U(r, .8, 1.0)), 300), 8.8 + k * .5, -20) for k in range(4)]; return pista(mez(*c), -16.5, seg=3.2, eco=-10, brillo=2800, d=14.6)
@ef('fr_caldo', 'r')
def _(r, i): # 15 s: la nana, torcida por lo que hay arriba. El cuenco en el escalón a los 5,4
    tor = [(69, 2), (72, 1), (73, 2), (72, 1), (69, 2), (67, 1), (68, 3), (65, 2), (66, 1), (69, 2), (66, 1), (64, 2), (62, 1), (61, 4)]; c = [(ruge(r, 15.6, 50, 340, 14), 0, -13), (aire(r, 15.6, 'wind2', 10, .6, 50, 1800, 8), 0, -13), (nota('contrabajo', 38, 13.6, at=1.6, rel=1.4), .1, -7), (nota('organo_pedal', 39, 12.6, at=3.0, rel=1.6), .8, -18)]
    c += linea('oboe', NANA1, .8, .37, -6, at=.06, rel=.6, leg=.14) + [(tono(G('pot_01'), .8), 5.4, -12), (lp(tono(G('wood_hit_07'), .7), 1600), 5.42, -14)] + linea('oboe', tor[7:], 6.6, .42, -6, at=.06, rel=.7, leg=.14) + linea('violin', [(m + 1, l) for m, l in tor[7:]], 6.68, .42, -15, at=.2, rel=.7, leg=.2) + lub(.4, 14.4, 1.375, -11, .76)
    c += [(crece(nota('tremolo', m, 3.2, at=.6, rel=.8), -20), 11.0, g) for m, g in ((61, -12), (62, -12), (68, -14))]; return pista(mez(*c), -17.5, seg=3.2, eco=-10, brillo=3000, d=17.0)
@ef('fr_calores', 'r')
def _(r, i): # 13,5 s: muchos corazones, y uno solo. La nana sin aire
    c = [(nota('contrabajo', 38, 12.2, at=1.2, rel=1.4), .1, -6), (aire(r, 14.2, 'wind2', 30, .5, 40, 1200, 7), 0, -11)] + [(tono(golpe('bombo_p'), U(r, .8, 1.3)), float(t), -21 + 3 * r.random()) for t in np.arange(.2, 5.4, .13)] + lub(5.0, 13.2, 1.528, -3, .8) + linea('coro_u', NANA1, 5.4, .47, -7, at=.2, rel=.8, leg=.26) + linea('glock', sube12(NANA1), 5.4, .47, -19, at=.001, rel=1.2, leg=.4)
    c += [(crece(nota('chelos', m, 3.6, at=1.0, rel=.8), -16), 9.6, g) for m, g in ((38, -7), (44, -10), (50, -8), (51, -11))] + [(crece(tono(G('ghostbreath', .1, 2.6), .7), -10), 10.6, -11)]; return pista(mez(*c), -17.5, seg=3.6, eco=-9, brillo=2600, d=15.4)
@ef('fr_tercera', 'r')
def _(r, i): # 11 s: cruza (hasta 5,06), se para, late dos veces, en 7,48 se da vuelta y viene; en 10,3 llega
    c = [(golpe('plato_arco1')[:int(5.0 * SR)], .1, -14)] + [(nota('violines', m, 4.4, at=1.4, rel=.8), .3, g) for m, g in ((81, -13), (82, -16), (88, -16))] + [(fun(hp(lumbre(r, 5.0), 300), 1.2, .8), .2, -15), (baja(r, 4.6, 900, 300, .3), .3, -17)] + lub(5.16, 7.2, 1.158, 1, .72) + [(sub(60, 30, .8, .3), 5.16, -3), (sub(60, 30, .8, .3), 6.32, -2)]
    y = [(crece(ruge(r, 2.9, 40, 1600, 30), -22, 2.2), 7.46, 2), (crece(baja(r, 2.84, 180, 2200, .5), -20, 2), 7.46, -2), (crece(golpe('redoble')[:int(1.9 * SR)], -18, 1.4), 8.42, -3)] + [(crece(nota('trombones', m, 2.8, at=.4, rel=.02), -20, 1.6), 7.48, g) for m, g in ((38, -1), (39, -4), (45, -2), (51, -4))] + [(crece(nota('coro_a', m, 2.8, at=.5, rel=.02), -20, 1.6), 7.48, g) for m, g in ((62, -2), (63, -4), (69, -3), (74, -4))]
    x = mez(*c, *y); x = fun(x[:int(10.55 * SR)], .003, .03); z = [(x, 0, 0), (sub(90, 20, 2.0, .7), 10.55, -1), (golpe('gigante_f'), 10.55, -2)]; return pista(mez(*z), -14.5, seg=2.4, eco=-13, brillo=3400, d=12.8)
@ef('fr_titulo', 'r')
def _(r, i):
    c = [(golpe('gong_m'), .4, -3), (golpe('bombo_f'), .4, -3), (sub(70, 26, 2.0, .7), .4, -3), (campana(r, 98, 6.0, 1.4), .4, -5), (ruge(r, 8.4, 50, 420, 10), 0, -13), (lumbre(r, 8.0), 0, -18)] + en(.45, acorde('trombones', (38, 45, 50), 4.6, -4, at=.05, rel=1.8) + acorde('coro_o', (50, 53, 57, 62), 5.0, -4, at=.2, rel=2.0) + acorde('organo_f', (38, 45, 50, 53), 4.8, -10, at=.05, rel=1.8)) + lub(1.6, 7.4, 1.158, -5, .78); return pista(mez(*c), -15.5, seg=3.4, eco=-10, brillo=2800, d=10.2)

# ================================================================== LA CORONA FRÍA
@ef('ff_ponerse', 'f')
def _(r, i): # 11,5 s: todo crece hasta 4,2, y no pasa nada: un golpecito de metal, y el frío
    c = [(nota('contrabajo', 38, 3.9, at=1.0, rel=.03), .1, -6)] + [(crece(nota('trombones', m, 3.2, at=.6, rel=.03), -18, 1.5), .95, g) for m, g in ((38, -6), (44, -9), (45, -8))] + [(crece(nota('coro_a', m, 3.0, at=.6, rel=.03), -20, 1.5), 1.15, g) for m, g in ((57, -6), (62, -6), (65, -8), (69, -8))] + [(crece(nota('tremolo', m, 2.9, at=.4, rel=.03), -22, 1.6), 1.25, g) for m, g in ((62, -8), (69, -10), (74, -10))] + [(crece(golpe('redoble')[:int(1.9 * SR)], -20, 1.3), 2.28, -7)]
    x = fun(mez(*c)[:int(4.17 * SR)], .003, .006); y = [(x, 0, -2), (tono(G('metal_hit_04'), .9), 4.2, -13), (campana(r, 880, 2.2, .5), 4.2, -20), (aire(r, 8.0, 'wind4', 14, .8, 90, 3800, 6), 4.8, -13), (hp(tono(G('bfh1_glass_falling_01'), .5), 500), 6.0, -20), (hp(tono(G('horrorbreathing.wav', .2, 1.8), .7), 300), 5.6, -17)] + [(nota('violines', m, 5.2, at=2.0, rel=1.6), 5.4, g) for m, g in ((74, -15), (81, -17))] + linea('violin', [(69, 4), (70, 2), (69, 5)], 7.0, .37, -12, at=.2, rel=1.2, leg=.2); return pista(mez(*y), -17.5, seg=3.8, eco=-9, brillo=4400, d=13.4)
@ef('ff_reciben', 'f')
def _(r, i): # 8,4 s: un coral noble, hueco: sin terceras. Las antorchas de a una
    c = [(aire(r, 9.2, 'wind1.wav', 30, .8, 60, 2800, 5), 0, -17), (nota('organo_pedal', 38, 7.4, at=1.0, rel=1.2), .1, -11)]
    for t, ns, d in ((.5, (38, 45, 50, 57), 1.7), (2.3, (36, 43, 48, 55), 1.5), (3.9, (34, 41, 46, 53), 1.5), (5.5, (33, 45, 52, 57), 1.0), (6.6, (38, 45, 50, 57), 1.5)): c += en(t, acorde('trompas', ns[1:], d, -5, at=.14, rel=.6) + acorde('trombones', ns[:2], d, -9, at=.12, rel=.6) + acorde('coro_o', ns[1:], d, -10, at=.3, rel=.8)) + [(golpe('timbal%d' % (int(t) % 3 + 1)), t, -11)]
    c += [(hp(tono(G('flame_0'), U(r, 1.0, 1.4)), 250), .45 + k * .27, -20) for k in range(12)]; return pista(mez(*c), -17.5, seg=3.6, eco=-10, brillo=3200, d=10.0)
@ef('ff_gobierna', 'f')
def _(r, i): # 5,8 s: el mismo coral, muy lejos, y un pulso que no es un corazón
    c = [(lp(nota('trompas', m, 3.4, at=1.0, rel=1.2), 900), .3, g) for m, g in ((45, -11), (50, -11), (57, -13))] + [(aire(r, 6.6, 'wind4', 34, .7, 80, 3200, 4), 0, -14), (nota('contrabajo', 38, 4.6, at=1.0, rel=1.0), .1, -11)] + [(nota('pizz', 38, .8, at=.001, rel=.4), .4 + k * 1.05, -13) for k in range(5)] + [(nota('violines', 81, 4.4, at=1.6, rel=1.2), .5, -18)]; return pista(mez(*c), -20, seg=3.6, eco=-8, brillo=3600, d=7.4)
@ef('ff_inviernos', 'f')
def _(r, i): # 4,6 s: la ventisca, y un violín que se le pierde
    c = [(aire(r, 5.4, 'storm_arwen', 9, 1.05, 90, 6500, 6), 0, -5), (nota('contrabajo', 38, 3.8, at=.8, rel=.9), .1, -10)] + linea('violin', [(69, 2), (70, 1), (69, 2), (65, 2), (67, 4)], .4, .33, -8, at=.12, rel=.8, leg=.18); return pista(mez(*c), -18, seg=2.6, eco=-12, brillo=4600, d=6.2)
@ef('ff_fuego', 'f')
def _(r, i): # 5,0 s: el fuego de cerca, y debajo nada
    c = [(lumbre(r, 5.2), 0, -8), (aire(r, 5.8, 'wind4', 20, .7, 80, 2600, 4), 0, -18), (nota('chelos', 50, 4.0, at=1.0, rel=1.0), .2, -12), (nota('chelos', 57, 3.8, at=1.2, rel=1.0), .3, -14)] + linea('violin', [(65, 3), (64, 2), (62, 5)], 1.0, .36, -12, at=.16, rel=.9, leg=.2); return pista(mez(*c), -19, seg=2.4, eco=-13, d=6.6)
@ef('ff_carta', 'f')
def _(r, i): # 9,6 s: tres cartas (0 3,2 6,4), una cajita de música que cada vez tiene menos cuerda
    c = [(aire(r, 10.4, 'wind4', 40, .7, 80, 2400, 5), 0, -19), (lumbre(r, 10.0), 0, -25), (nota('contrabajo', 38, 8.6, at=1.4, rel=1.2), .1, -12)]
    for k, p in enumerate((.155, .20, .27)): c += linea('glock', sube12([(69, 3), (70, 1), (69, 2), (65, 2), (67, 2), (65, 2), (62, 3)], 12), k * 3.2 + .42, p, -9 - k, at=.001, rel=1.0, leg=.3) + [(hp(tono(G('paper_0%d' % (k + 1)), .8), 300), k * 3.2 + .08, -9), (tono(golpe('mano_p'), .7), k * 3.2 + .42, -12), (hp(tono(G('bfh1_glass_falling_0%d' % (k + 1)), .55), 400), k * 3.2 + .7, -21 + 3 * k)] + en(k * 3.2 + .42, acorde('violas', (50, 57 - k), 2.0, -13 + k, at=.5, rel=.8))
    return pista(mez(*c), -18.5, seg=2.8, eco=-11, brillo=5000, d=11.4)
@ef('ff_lunas', 'f')
def _(r, i): # 13 s: la nana dos veces, una por luna, y las dos se quedan en la penúltima nota
    c = [(aire(r, 13.8, 'wind4', 8, .7, 80, 2800, 7), 0, -17), (nota('contrabajo', 38, 11.8, at=1.6, rel=1.4), .1, -12)]
    for t, g in ((.9, 0), (7.1, -2)): c += linea('oboe', NANA2[:-1], t, .37, -6 + g, at=.07, rel=.9, leg=.14) + linea('arpa', [(50, 3), (53, 3), (48, 3), (50, 3)], t, .37, -13 + g, at=.002, rel=1.4, leg=.4) + en(t, acorde('violas', (50, 57), 3.4, -12 + g, at=.8, rel=1.2) + acorde('chelos', (38, 45), 3.4, -13 + g, at=.8, rel=1.2))
    c += [(hp(tono(G('horrorbreathing.wav', .2, 1.6), .75), 300), t, -20) for t in (5.2, 11.4)]; return pista(mez(*c), -18.5, seg=3.2, eco=-11, d=14.8)
@ef('ff_casi', 'f')
def _(r, i): # 11 s: la nana entera junto a la tumba. En 8,8, casi
    c = [(aire(r, 12.0, 'storm_arwen', 40, .85, 80, 3800, 7), 0, -13), (nota('contrabajo', 38, 10.0, at=1.6, rel=1.4), .1, -11)] + linea('violin', NANA, .8, .335, -6, at=.12, rel=.7, leg=.18) + linea('chelos', [(50, 6), (53, 3), (50, 3), (46, 6), (48, 3), (50, 4)], .8, .335, -13, at=.4, rel=1.0, leg=.3)
    c += en(8.8, [(tono(golpe('bombo_p'), .82), 0, -4), (tono(golpe('bombo_p'), .78), .26, -9)] + acorde('coro_u', (57, 62, 66), .7, -10, at=.12, rel=1.0)); return pista(mez(*c), -18.5, seg=3.2, eco=-11, d=13.0)
@ef('ff_solo', 'f')
def _(r, i): # 11 s: el tema en un violín solo, que no termina
    c = [(aire(r, 12.0, 'wind4', 26, .7, 80, 3400, 6), 0, -14), (nota('contrabajo', 38, 9.8, at=2.0, rel=1.6), .1, -11)] + linea('violin', TEMA[:-1] + [(64, 6)], .9, .50, -5, at=.14, rel=1.4, leg=.22) + [(nota('violines', m, 5.6, at=2.4, rel=2.0), 4.4, g) for m, g in ((76, -16), (81, -17))] + [(hp(tono(G('bfh1_glass_falling_0%d' % (k + 1)), .5), 500), 6.4 + k * 1.1, -21) for k in range(3)] + [(hp(tono(G('horrorbreathing.wav', .2, 1.8), .7), 300), 3.6, -19)]; return pista(mez(*c), -18.5, seg=4.0, eco=-8, brillo=4600, d=13.4)
@ef('ff_titulo', 'f')
def _(r, i):
    c = [(campana(r, 146.8, 6.0, .9), .4, -7), (campana(r, 880, 3.0, .4), .5, -21), (aire(r, 9.2, 'storm_arwen', 20, .8, 80, 4000, 6), 0, -14), (nota('contrabajo', 38, 6.4, at=1.0, rel=1.8), .3, -9)] + [(nota('violines', m, 5.6, at=1.4, rel=2.0), .6, g) for m, g in ((69, -11), (74, -11), (81, -13))] + [(nota('coro_u', m, 5.2, at=1.2, rel=2.0), .6, g) for m, g in ((50, -10), (57, -10))] + [(nota('glock', m, 2.4, at=.001, rel=1.4), 1.6 + k * .9, -18) for k, m in enumerate((86, 81, 93, 88))]; return pista(mez(*c), -17.5, seg=4.4, eco=-8, brillo=5000, d=10.4)

# ================================================================== los ecos del viaje
@ef('fe_vesperio', 'e')
def _(r, i): # 10,5 s: él, solo, bajito, en el coro vacío. La misma nana de los siete, derecha por primera vez
    p = .43; v = solo(r, sube12(TEMA, -12), 0, p); c = [(v, 1.0, -9), (sala(hp(v, 200), 4.6, 2, 2400)[:int(9.0 * SR)], 1.1, -11)] + linea('coro_u', sube12(TEMA, -12), 1.0, p, -9, leg=.26, at=.2, rel=.9) + linea('violas', TEMA, 1.0, p, -15, leg=.2, at=.2, rel=.8) + [(aire(r, 11.4, 'wind2', 10, .6, 60, 1800, 5), 0, -17), (nota('contrabajo', 38, 8.4, at=2.0, rel=1.4), .8, -14), cor(r, 293.7, -20, 8.2)]; return pista(mez(*c), -19, seg=5.0, eco=-6, brillo=2800, d=12.4)
@ef('fe_suya', 'e')
def _(r, i): # 11,5 s: la canción que no aprendiste, y tu corazón debajo
    tor = [(57, 3), (58, 1), (57, 2), (53, 2), (56, 2), (53, 2), (49, 5)]; p = .46; v = solo(r, tor, 0, p, ('o', 'a')); c = [(v, 1.2, -8), (sala(hp(v, 200), 3.6, 2, 2400)[:int(9.6 * SR)], 1.3, -13)] + linea('chelos', tor, 1.2, p, -9, leg=.2, at=.16, rel=.8) + lub(.2, 11.0, 1.222, -8, .8) + [(ruge(r, 12.0, 50, 320, 12), 0, -15), (nota('contrabajo', 37, 9.6, at=2.0, rel=1.4), .6, -11)] + [(crece(nota('tremolo', m, 4.0, at=1.0, rel=.8), -20), 6.4, g) for m, g in ((61, -14), (62, -14))]; return pista(mez(*c), -18, seg=3.4, eco=-10, brillo=2800, d=13.2)
@ef('fe_eco', 'e')
def _(r, i): # 10 s: para los demás ecos, un recuerdo en el arpa y el chelo
    c = [(nota('contrabajo', 38, 8.4, at=1.6, rel=1.4), .1, -13)] + linea('arpa', [(50, 2), (57, 2), (62, 2), (65, 2), (46, 2), (53, 2), (58, 2), (62, 2), (43, 2), (50, 2), (58, 2), (62, 2), (45, 2), (57, 4)], .5, .30, -9, at=.002, rel=1.4, leg=.4) + linea('chelos', [(57, 4), (58, 2), (57, 2), (53, 4), (55, 4), (53, 2), (50, 5)], 1.1, .33, -9, at=.18, rel=.9, leg=.2) + en(6.6, acorde('violas', (57, 62), 2.0, -14, at=.8, rel=1.4)); return pista(mez(*c), -19, seg=3.0, eco=-11, d=11.6)
