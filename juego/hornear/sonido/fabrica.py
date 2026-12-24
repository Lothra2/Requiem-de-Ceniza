"""La fábrica de los efectos (23 dic 2026, Rick: "Mejora los sonidos del juego... llevarlo a AAA todo"). Cada efecto se arma por capas a partir de grabaciones CC0 (el
golpe de abajo, el cuerpo, lo mojado o lo que cruje, el filo, la cola en piedra) en varias tomas distintas, para que dos golpes seguidos nunca suenen igual.
  CC0=/tmp/cc0 python3 juego/hornear/sonido/fabrica.py [id,id...]      escribe juego/public_prueba/mov/extra/audio/<grupo>.bin y banco.json (y los wav en /tmp/requiem-pruebas/sonidos/banco)
Los créditos de cada grabación están en CREDITOS.md. `sonido.ts` los toca con `Sonido.efecto(id)`; mientras no bajan, o con `__sonidoViejo`, suena la síntesis de siempre."""
import os, sys, json, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
R = {}
def ef(id, n, grupo, **o):
    def d(f): R[id] = (f, n, grupo, o); return f
    return d
P = lambda r, *k: k[int(r.integers(len(k)))]                 # una al azar
U = lambda r, a, b: float(r.uniform(a, b))
def serie(i, *k): return k[i % len(k)]                        # la toma i usa la grabación i
HIT = [f'hits__hit{n:02d}' for n in (19, 20, 21, 24, 25, 33, 36, 37, 34, 23)]; MOJ = [f'impactsplat{n:02d}' for n in range(1, 9)]
def golpe(r, i, f=1.0): return fun(cae(hp(tono(G(HIT[(i * 3 + 1) % len(HIT)]), U(r, .84, 1.04) * f), 42), .085, .03), .001, .05)
def carne(r, i): return hp(corta(tono(G(MOJ[(i * 5 + 2) % 8]), U(r, .92, 1.16)), .38, .12), 260)
def crujido(r, i): return hp(tono(G(serie(i, 'bfh1_wood_breaking_03', 'wood_breaking_01', 'wood_cracking_04', 'bfh1_wood_breaking_04', 'wood_breaking_02', 'wood_cracking_02')), U(r, .8, 1.1)), 900)
def filo(r, i): return hp(tono(G(serie(i, 'knifeSlice.', 'blade_01', 'knifeSlice2', 'blade_02', 'blade_03')), U(r, .9, 1.12)), 2200)
def soplo(r, i, lista, a, b): return lp(hp(tono(G('swosh-%02d' % lista[i % len(lista)]), U(r, a, b)), 120, 2), 9500)
RAPIDO, LARGO = [5, 7, 8, 11, 12, 14, 15, 17, 20, 22, 36, 42, 43], [29, 31, 33, 34, 35, 38, 41, 30, 24]
def sub(a, b, d, k=.16): return fun(cae(seno(a, b, d), k), .002, .04)
def quema(r, d, g=1.0): x = G('fire-1_0'); t = U(r, 0, max(.01, len(x) / SR - d - .05)); y = hp(x[int(t * SR):int((t + d) * SR)], 500); return fun(y / (np.abs(y).max() + 1e-9), .03, d * .5) * g
def crepita(r, d, n=26, g=1.0):
    """Los chasquidos de la leña y de la brasa: muchos al principio y cada vez menos, cada uno con su tono."""
    y = np.zeros(int((d + .1) * SR), np.float32)
    for _ in range(n): t = d * U(r, 0, 1) ** 1.7; w = U(r, .0015, .009); q = bp(ruido(w + .004, r), U(r, 900, 2600), U(r, 3800, 9500)) * np.exp(-np.arange(int((w + .004) * SR)) / (w * .35 * SR)); i = int(t * SR); y[i:i + len(q)] += q[:len(y) - i] * U(r, .15, 1) ** 2 * (1 - .75 * t / d)
    return fun(y / (np.abs(y).max() + 1e-9), .001, .05) * g
def ruge(r, d, a=60, b=420, tau=.8): # el fuego por debajo: un rugido grave que ondea
    n = int(d * SR); w = bp(ruido(d, r, 1.6), a, b); m = np.interp(np.arange(n) / SR, np.linspace(0, d, int(d * 9) + 2), .55 + .45 * r.random(int(d * 9) + 2)); return fun(cae((w / (np.abs(w).max() + 1e-9) * m).astype(np.float32), tau), .02, d * .5)
def coro(r, notas, d, vocal='a', vib=5.1):
    """Un coro armado: cada voz es un tren de pulsos con vibrato propio por tres formantes de la vocal, y el aire."""
    F = {'a': ((760, 1), (1180, .55), (2700, .2)), 'o': ((480, 1), (830, .5), (2500, .1)), 'u': ((330, 1), (700, .32), (2300, .06)), 'e': ((480, 1), (1750, .5), (2550, .25))}[vocal]; n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in notas:
        for v in range(4): f = 440 * 2 ** ((m - 69) / 12) * (1 + U(r, -.006, .006)); fm = f * (1 + .0065 * np.sin(2 * np.pi * (vib * U(r, .9, 1.1)) * t + U(r, 0, 6)) * np.clip(t / .5, 0, 1) + .003 * np.interp(t, np.linspace(0, d, 9), r.standard_normal(9))); ph = np.cumsum(fm) / SR + U(r, 0, 1); y += (2 * (ph % 1) - 1) / (1 + (m - 50) * .02)
    y = lp(y.astype(np.float32), 5200); z = sum(bp(y, f * .86, f * 1.16, 1) * k for f, k in F) + bp(ruido(d, r), 1800, 6000) * .10; return fun((z / np.abs(z).max()).astype(np.float32), min(.5, d * .3), min(1.2, d * .5))
def campana(r, f, d=3.0, dureza=1.0):
    """Una campana de bronce: sus parciales de verdad (zumbo, prima, tercera menor, quinta, nominal...) que laten entre sí."""
    t = np.arange(int(d * SR)) / SR; y = np.zeros(len(t))
    for q, a, k in ((.5, .55, 1.0), (1, .6, .62), (1.19, .52, .5), (1.5, .28, .36), (2, .62, .34), (2.51, .3, .2), (3.01, .3, .16), (4.1, .22, .11), (5.4, .16, .07), (6.8, .12, .05)): y += a * dureza ** (q > 2) * (np.sin(2 * np.pi * f * q * t + U(r, 0, 6)) + .6 * np.sin(2 * np.pi * f * q * 1.0019 * t)) * np.exp(-t / (d * k * .42))
    return fun((y / np.abs(y).max()).astype(np.float32), .001, .2)
def arco_electrico(r, d, k=1.0):
    """La descarga: ruido que se prende y se corta a tirones, el zumbido sucio debajo y los chasquidos."""
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n, np.float32); q = 0.0
    while q < d: w = U(r, .004, .03); a, b = int(q * SR), min(n, int((q + w) * SR)); y[a:b] += r.standard_normal(b - a).astype(np.float32) * U(r, .25, 1) * np.linspace(1, .2, b - a); q += w + (U(r, .001, .012) if r.random() < .7 else U(r, .02, .05))
    z = np.sign(np.sin(2 * np.pi * np.cumsum(U(r, 88, 128) * (1 + .1 * np.interp(t, np.linspace(0, d, 14), r.standard_normal(14)))) / SR)).astype(np.float32) * np.abs(y).max() * .28 * (np.convolve(np.abs(y), np.ones(400) / 400, 'same') > .06); return fun(sat(hp(y, 1300) + bp(z, 300, 5200) * k, 1.6), .0005, d * .3)
# ================================================================== el combate
@ef('golpe_carne', 8, 'combate')
def _(r, i): return listo(sala(sat(mez((filo(r, i), 0, -13), (golpe(r, i), .010, 0), (carne(r, i), .016, -4.5), (crujido(r, i), .012, -15)), 1.5), .32, -21), -11.5)
@ef('golpe_critico', 5, 'combate')
def _(r, i): return listo(sala(sat(mez((filo(r, i + 1), 0, -8), (golpe(r, i, .84), .012, 1.5), (sub(120, 44, .3), .012, -3), (carne(r, i + 3), .02, -2), (crujido(r, i), .014, -6), (crujido(r, i + 3), .05, -9), (carne(r, i + 5), .11, -9)), 1.9), .6, -16), -9.5)
@ef('golpe_metal', 8, 'combate')
def _(r, i): return listo(sala(sat(mez((tono(G('sword_clash.%d.' % (i % 10 + 1)), U(r, .82, 1.02)), 0, 0), (tono(G(serie(i, 'metal_hit_04', 'bfh1_metal_hit_02', 'metal_hit_01', 'sfx100v2_metal_hit_01', 'metal_slam_01')), U(r, .7, .95)), .003, -6), (golpe(r, i, 1.1), .002, -8), (cae(tono(G('metal-ringing'), U(r, .72, 1.25)), .22), .01, -14)), 1.35), .55, -17, 5200), -13)
@ef('golpe_hueso', 7, 'combate')
def _(r, i): return listo(sala(sat(mez((tono(G(serie(i, 'wood_hit_07', 'wooden_01', 'wood_misc_08', 'wood_hit_05', 'sfx100v2_wood_hit_03', 'pot_01', 'wood_misc_07')), U(r, 1.15, 1.5)), 0, -2), (crujido(r, i), .004, -6), (golpe(r, i, 1.2), 0, -7), (hp(tono(G(serie(i, 'stones_01', 'bfh1_rock_falling_05', 'sfx100v2_stones_02', 'stones_04')), U(r, 1.0, 1.4)), 1200), .05, -15)), 1.4), .4, -19), -13)
@ef('tajo', 9, 'combate')
def _(r, i): return listo(mez((soplo(r, i, RAPIDO, .92, 1.14), 0, 0), (hp(tono(G('sfx100v2_air_03'), U(r, .8, 1.1)), 2600), .03, -15), (hp(cae(tono(G('sword-unsheathe5'), U(r, .9, 1.2)), .07), 3500), .05, -25)), -18.5, fin=.05)
@ef('tajo_pesado', 6, 'combate')
def _(r, i): return listo(mez((soplo(r, i, LARGO, .74, .92), 0, 0), (lp(hp(tono(G('swosh-%02d' % serie(i, 13, 40, 3, 28)), .8), 70), 700), .02, -7), (hp(tono(G('sfx100v2_air_03'), .72), 1800), .08, -17)), -16.5, fin=.08)
@ef('tajo_puno', 6, 'combate')
def _(r, i): return listo(mez((hp(tono(G('swish-%d.' % serie(i, 1, 3, 4, 5, 6, 7, 9)), U(r, .62, .85)), 150), 0, 0), (hp(tono(G(serie(i, 'cloth.', 'cloth-heavy')), U(r, 1.0, 1.3)), 300), .0, -8)), -20, fin=.04)
@ef('flecha', 6, 'combate')
def _(r, i):
    f, d = U(r, 118, 150), .34; n = int(d * SR); L = int(SR / f); b = r.uniform(-1, 1, L); y = np.zeros(n)
    for q in range(n): y[q] = b[q % L]; b[q % L] = .5 * (b[q % L] + b[(q + 1) % L]) * .985 # (la cuerda: Karplus)
    v = bp(ruido(.3, r), 1500, 6500) * (1 + .7 * np.sin(2 * np.pi * np.cumsum(np.linspace(70, 34, int(.3 * SR))) / SR)) # (las plumas)
    return listo(mez((fun(cae(y.astype(np.float32), .05), .0005, .05), 0, -5), (tono(G(serie(i, 'wood_misc_05', 'wood_05', 'wooden_02')), U(r, 1.1, 1.4)), 0, -8), (hp(tono(G('swish-%d.' % serie(i, 7, 9, 3, 6)), U(r, .8, 1)), 200), .01, -4), (fun(cae(v, .09), .01, .1), .02, -13)), -17, fin=.05)
@ef('virote', 5, 'combate')
def _(r, i): return listo(sat(mez((G('metalLatch'), 0, -11), (tono(G(serie(i, 'wood_slam_02', 'wood_hammer_01', 'slam_05')), U(r, .95, 1.15)), .012, -2), (tono(G(serie(i, 'spring_08', 'spring_03', 'metal_spring_02')), U(r, .7, .9)), .012, -12), (hp(tono(G('swish-%d.' % serie(i, 3, 7, 9)), .8), 180), .02, -3)), 1.3), -15, fin=.05)
@ef('bloqueo', 6, 'combate')
def _(r, i): return listo(sala(sat(mez((tono(G(serie(i, 'cien1__metal_09', 'metal_slam_01', 'cien1__metal_08', 'metal_sheet_05', 'cien1__metal_12', 'sfx100v2_metal_hit_01')), U(r, .88, 1.08)), 0, 0), (golpe(r, i, .95), 0, -4), (tono(G('wood_hammer_0%d' % (i % 2 + 1)), U(r, .8, 1)), .002, -6), (tono(G('sword_clash.%d.' % serie(i, 4, 5, 7, 8)), U(r, .7, .85)), .004, -11)), 1.4), .5, -17), -12.5)
# ================================================================== los elementos
# (24 dic 2026, Rick: "sonidos de poderes que no se corten de golpe, hay unos de fuego que se cortan (ejemplo con alquimista) [...] sonidos épicos": el fuego prende, ruge y se va apagando de verdad)
@ef('fuego_lanzar', 6, 'magia')
def _(r, i): x = G('fire_staff_20'); return listo(sala(mez((corta(tono(x, U(r, .80, 1.06)), 1.5, 1.0), 0, 0), (cae(tono(G('flame_0'), U(r, .72, .98)), .34), 0, -3), (soplo(r, i, LARGO, .62, .8), .0, -5), (sub(104, 44, .5, .18), 0, -7), (ruge(r, 1.9, 70, 520, .55), .06, -8), (quema(r, 1.9), .16, -11), (crepita(r, 1.7, 24), .22, -15)), 1.3, -15, 3400), -15, fin=.7)
@ef('fuego_impacto', 7, 'magia')
def _(r, i): return listo(sala(sat(mez((tono(G(serie(i, 'explosion2', 'explosions4', 'explosion3')), U(r, .78, 1.02)), 0, 0), (cae(tono(G('flame_0'), U(r, .6, .82)), .42), 0, -2), (sub(98, 31, .75, .26), 0, -2), (corta(tono(G('fire_staff_20', .12), U(r, .7, .88)), 1.3, .9), .03, -7), (hp(tono(G(serie(i, 'bfh1_rock_falling_01', 'stones_03', 'bfh1_falling_05')), U(r, .75, .95)), 600), .10, -16), (ruge(r, 2.4, 55, 420, .75), .08, -6), (quema(r, 2.5), .20, -10), (crepita(r, 2.3, 34), .25, -13)), 1.5), 1.7, -14, 2600), -11.5, fin=.9)
@ef('explosion', 6, 'magia')
def _(r, i): return listo(sala(sat(hasta(mez((tono(G(serie(i, 'cannon_hit_ship_short', 'cannon_hit_1', 'cannon_fire_1', 'cannon_hit_wall_1')), U(r, .80, .98)), 0, 0), (tono(G(serie(i, 'explosion1_0', 'explosion3', 'explosion2')), U(r, .62, .80)), .0, -1), (sub(88, 25, 1.1, .42), 0, 0), (lp(cae(tono(G('rain-thunder', 21.6 + .5 * (i % 3), 26.5), U(r, .78, .95)), 1.05, .35), 620), .10, -9), (hp(tono(G(serie(i, 'cave_in', 'bfh1_falling_04', 'metal_falling_01', 'bfh1_rock_falling_01')), U(r, .72, .92)), 350), .18, -12), (ruge(r, 3.2, 45, 360, 1.0), .12, -6), (quema(r, 3.0), .30, -13), (crepita(r, 2.8, 40), .35, -16)), 4.0), 1.7), 2.6, -11, 1900), -9, fin=1.3)
@ef('hielo_lanzar', 5, 'magia')
def _(r, i): return listo(sala(mez((fun(hp(tono(G('sfx100v2_air_02'), U(r, .8, 1.1)), 2400), .08, .25), 0, -4), (hp(tono(G('bfh1_glass_falling_0%d' % serie(i, 2, 3, 4)), U(r, 1.05, 1.4)), 1500), .03, -7), (soplo(r, i, RAPIDO, .8, 1), 0, -3), (cae(tono(G('bell_02'), U(r, 1.2, 1.7)), .3), .05, -17)), 1.3, -14, 6500), -18, fin=.1)
@ef('hielo_impacto', 7, 'magia')
def _(r, i): return listo(sala(sat(mez((tono(G('bfh1_glass_breaking_0%d' % (i % 6 + 1)), U(r, .72, 1)), 0, 0), (tono(G(serie(i, 'sfx100v2_glass_05', 'sfx100v2_glass_02', 'glass_01', 'sfx100v2_glass_03')), U(r, .7, .95)), .002, -5), (hp(tono(G(serie(i, 'bfh1_rock_breaking_01', 'wood_breaking_02', 'bfh1_rock_breaking_02')), U(r, .9, 1.2)), 600), .0, -5), (golpe(r, i, 1.05), 0, -6), (hp(tono(G('bfh1_glass_falling_0%d' % serie(i, 1, 2, 4)), U(r, .9, 1.2)), 1500), .09, -10), (sub(96, 30, .7, .24), 0, -5), (hp(cae(tono(G('bfh1_glass_falling_0%d' % serie(i, 4, 1, 3)), U(r, .58, .74)), .7), 1900), .3, -14), (cae(hp(tono(G('sfx100v2_air_02'), U(r, .5, .62)), 1600), .8), .05, -13), (cae(crujido(r, i + 3), .5), .22, -17)), 1.25), 1.6, -14, 6200), -13, fin=.7)
@ef('rayo', 6, 'magia')
def _(r, i):
    # (la descarga, el trueno corto encima, el piso que retumba y lo que queda chisporroteando: antes duraba menos de un segundo y se callaba solo)
    T = G('rain-thunder', 21.35, 22.6); return listo(sala(sat(mez((arco_electrico(r, U(r, .3, .42)), 0, -1), (hp(cae(tono(T, U(r, 1.0, 1.4)), .16), 160), 0, 0), (sub(150, 34, .55, .2), 0, -4), (arco_electrico(r, .22), .1, -10), (cae(arco_electrico(r, 1.5, .4), .42), .2, -14), (lp(cae(tono(G('rain-thunder', 21.6 + .6 * (i % 3), 25.8), U(r, .66, .86)), .8, .25), 460), .06, -7)), 1.5), 1.5, -14.5, 4200), -12.5, fin=.8)
@ef('trueno', 4, 'magia', largo=True)
def _(r, i): a = tono(G('rain-thunder', 21.3 + serie(i, 0, 0, 1.4, 0), 27.5), serie(i, 1, .8, .9, .7)); return hasta(listo(mez((hp(cae(a, 1.3, .5), 45), 0, 0), (hp(cae(tono(G('sfx100v2_thunder_01'), serie(i, .85, 1, .72, .9)), 1.4, .4), 40), serie(i, .05, 0, .2, .12), -4), (sub(60, 24, 1.3, .5), .02, -7)), -13, fin=1.0), 4.6)
@ef('veneno', 6, 'magia')
def _(r, i): return listo(sala(mez((tono(G('agua__slime_%02d' % serie(i, 15, 9, 16, 10, 4, 13)), U(r, .75, 1)), 0, 0), (tono(G(serie(i, 'agua__bubble_01', 'rpg__bubble2', 'agua__bubble_02', 'rpg__bubble3', 'rpg__bubble.')), U(r, .7, 1.1)), .06, -4), (tono(G('spit_0%d' % (i % 3 + 1)), U(r, .7, .9)), 0, -7), (fun(cae(hp(ruido(1.9, r), 3400), .7) * (.55 + .45 * np.interp(np.arange(int(1.9 * SR)) / SR, np.linspace(0, 1.9, 40), r.random(40))).astype(np.float32), .02, .9), .02, -19), (corta(tono(G('loop_bubbles_1', U(r, 0, 3)), U(r, .7, 1.0)), 1.7, 1.2), .10, -8), (crepita(r, 1.5, 22) * .8, .16, -21), (lp(cae(tono(G(serie(i, 'burble_01', 'burble_02', 'creature_slime_02')), U(r, .5, .66)), .5), 700), .05, -8)), 1.1, -16, 2600), -16.5, fin=.7)
@ef('sombra', 5, 'magia')
def _(r, i): return listo(sala(sat(mez((fun(al_reves(corta(tono(G('ghostbreath', U(r, 0, 1.4)), U(r, .7, .9)), .5, .1)), .2, .03), 0, -6), (cae(tono(G('GhostMoan05'), U(r, 1.1, 1.5)), .4, .2), .3, 0), (tono(G('shade%d.' % serie(i, 12, 7, 13, 9, 11)), U(r, .6, .8)), .32, -7), (sub(70, 34, .8, .3), .3, -4)), 1.4), 1.8, -11, 1700), -15, fin=.3)
@ef('luz', 5, 'magia')
def _(r, i): f = serie(i, 392, 440, 349.2, 466.2, 415.3); c = campana(r, f, 1.9, .8); return listo(sala(mez((fun(al_reves(corta(c, .3, .02)), .12, .01) * .8, 0, -5), (c, .24, -3), (campana(r, f * 1.4983, 1.5, .6), .28, -9), (coro(r, [serie(i, 67, 69, 65, 70, 68), serie(i, 74, 76, 72, 77, 75)], 1.3, 'a'), .1, -7), (fun(hp(G('sfx100v2_air_01', .2, 1.2), 5200), .3, .5), .0, -20), (sub(110, 55, .4), .24, -8)), 2.2, -11, 5200), -15.5, fin=.4)
@ef('curar', 4, 'magia')
def _(r, i): f = serie(i, 523.3, 587.3, 493.9, 554.4); return listo(sala(mez(*[(campana(r, f * q, 1.2, .45), .02 + k * .085, -7 - k * .6) for k, q in enumerate((1, 1.25, 1.5, 2))], (coro(r, [serie(i, 60, 62, 59, 61), serie(i, 67, 69, 66, 68)], 1.4, 'u'), 0, -6), (hp(tono(G('agua__splash_09'), 1.3), 500), .0, -14), (fun(hp(G('sfx100v2_air_01', .4, 1.5), 5500), .3, .6), .05, -22)), 2.0, -12, 5200), -17, fin=.4)
@ef('nova', 4, 'magia')
def _(r, i): return listo(sala(sat(mez((soplo(r, i, LARGO, .55, .7), 0, -2), (sub(120, 30, .9, .3), .05, 0), (cae(tono(G('explosion1_0'), U(r, .55, .7)), .35), .06, -6), (hp(tono(G('sfx100v2_air_02'), .7), 1500), .06, -10), (coro(r, [43, 50], .9, 'o'), .05, -10)), 1.4), 1.6, -12, 2600), -12.5, fin=.4)
@ef('invocar', 4, 'magia')
def _(r, i): return listo(sala(sat(mez((hasta(hp(tono(G('cave_in', U(r, 0, 1.2)), .8), 90), 1.1), 0, -5), (cae(tono(G('GhostMoan0%d.wav' % serie(i, 1, 5, 4)), U(r, 1.1, 1.4)), .5, .3), .15, -2), *[(tono(G(serie(k + i, 'wood_hit_07', 'wooden_01', 'wood_misc_08', 'wood_hit_05')), U(r, 1.1, 1.7)), .25 + k * U(r, .06, .11), -11 - k * .5) for k in range(6)], (coro(r, [38, 45, 51], 1.3, 'o'), .1, -9), (sub(64, 32, .9, .4), .1, -5)), 1.3), 1.9, -11, 2000), -14.5, fin=.4)
@ef('teletransporte', 4, 'magia')
def _(r, i): x = soplo(r, i, LARGO, .9, 1.1); return listo(sala(mez((fun(al_reves(x), .1, .01), 0, -3), (hp(tono(G('sfx100v2_air_02'), 1.2), 2500), .22, -8), (cae(tono(G('spell_01'), U(r, .8, 1)), .2), .3, -5), (sub(180, 48, .3), .33, -5), (campana(r, 880, .7, .3), .32, -16)), 1.2, -14, 5000), -15.5, fin=.2)
@ef('grito_guerra', 5, 'voces')
def _(r, i): a = G(serie(i, 'humanYell1', 'humanYell3', 'humanYell2', 'humanYell5', 'humanYell1')); return listo(sala(sat(mez((tono(a, U(r, .7, .8)), 0, 0), (tono(G('creature_roar_0%d' % (i % 3 + 1)), U(r, .95, 1.15)), .0, -8), (tono(a, U(r, .84, .92)), .02, -5), (sub(90, 40, .35), 0, -8)), 2.2), 1.6, -11, 2600), -12, fin=.3)
# ================================================================== lo que se rompe y se desangra
@ef('desgarro', 6, 'combate')
def _(r, i): return listo(sala(sat(mez((carne(r, i), 0, 0), (tono(G('eat_0%d' % serie(i, 1, 4, 3)), U(r, .6, .85)), .03, -4), (lp(hp(tono(G('paper_0%d' % serie(i, 1, 4, 2)), U(r, .5, .7)), 300), 4500), 0, -9), (crujido(r, i + 2), .05, -8), (carne(r, i + 4), .13, -5)), 1.5), .4, -20), -14, fin=.08)
@ef('hueso_cruje', 6, 'combate')
def _(r, i): return listo(sala(sat(mez((crujido(r, i), 0, 0), (crujido(r, i + 1), .035, -3), (tono(G('wood_cracking_0%d' % (i % 4 + 1)), U(r, .55, .7)), .07, -2), (hp(golpe(r, i, 1.3), 90), 0, -9), (carne(r, i), .05, -12)), 1.4), .4, -20), -14.5)
@ef('reventon', 6, 'combate')
def _(r, i): return listo(sala(sat(mez((golpe(r, i, .78), 0, 0), (sub(100, 38, .35), 0, -3), (carne(r, i + 1), .004, 0), (carne(r, i + 4), .05, -3), (tono(G('splash_0%d' % serie(i, 4, 7, 2)), U(r, .7, .9)), .06, -7), (crujido(r, i), .01, -7), (tono(G('agua__slime_%02d' % serie(i, 9, 15, 13)), .8), .22, -10), (carne(r, i + 6), .3, -13)), 1.7), .6, -16), -10.5, fin=.12)
@ef('golpe_susto', 5, 'ambiente')
def _(r, i): return listo(hasta(sala(mez((hp(G(serie(i, 'Bassy_5', 'Mid_7', 'Very_Bassy_3', 'Bassy_6', 'Mid_6')), 30), 0, 0), (hp(tono(G(serie(i, 'High_6', 'Mid_5', 'High_9', 'High_1.', 'High_2.')), 1), 200), .0, -6)), 2.0, -14, 1800), 3.4), -13, fin=1.0)
# ================================================================== las voces de los monstruos (alerta, ataque, dolor y muerte por familia)
def voz(r, k, t, d=None, sucio=1.5): x = tono(G(k), t); return sat(hp(x if d is None else corta(x, d, .08), 70), sucio)
def cuerpo_cae(r, i, peso=1.0): return mez((lp(tono(G(serie(i, 'dropLeather', 'cloth1.ogg', 'cloth-heavy', 'cloth3.ogg')), U(r, .7, .9) / peso), 1400), 0, -4), (lp(golpe(r, i, .7 / peso), 500), .01, -2), (lp(hp(tono(G(serie(i, 'bfh1_falling_05', 'wood_falling_03', 'bfh1_rock_falling_02')), .7), 150), 1500), .05, -14))
FAM = { # familia: (alerta, ataque, dolor, muerte, tono, cola)
 'zombi': (['zombieYell2', 'zombieYell4.', 'zombieYell7', 'zombieYell8', 'zombienoise1'], ['zombieYell1.', 'zombieYell6', 'zombieYell10', 'zombieYell9'], ['zombieYell3', 'zombieYell5', 'creature_hurt_02'], ['zombieDeath1', 'zombieDeath2', 'zombieDeath4', 'zombieDeath3'], .74, .5),
 'bestia': (['dog__dog-growl', 'dog__dog-grumble', 'dog__dog-snarl'], ['dog__dog-snarl', 'barking_01', 'barking_02', 'wolfman'], ['hurt_03', 'hurt_05', 'mnstr2.'], ['creature_hurt_01', 'dog__dog-snarl', 'hurt_03'], .84, .4),
 'bruto': (['ogre2', 'ogre3', 'ogre4', 'troll_01', 'giant2'], ['ogre1', 'ogre5', 'giant1', 'troll_03', 'giant3'], ['ogre5', 'grunt_03', 'troll_02'], ['giant4', 'giant5', 'ogre2', 'creature_roar_02'], .66, .8),
 'demonio': (['creature_roar_02', 'mnstr11', 'monster_06', 'mnstr14'], ['mnstr7', 'mnstr10', 'monster_03', 'mnstr12'], ['mnstr2.', 'mnstr15', 'mnstr3'], ['mnstr5', 'creature_roar_03', 'mnstr14'], .70, .9),
 'espectro': (['shade6', 'shade8', 'shade9', 'shade12'], ['shade11', 'shade13', 'shade10'], ['shade2', 'shade3', 'shade5'], ['shade9', 'shade8', 'shade7'], .72, 2.2),
 'hombre': (['humanYell2', 'humanYell5', 'humanYell3'], ['humanYell1', 'humanYell3', 'humanYell4'], ['humanYell2', 'humanYell4', 'hurt_05'], ['humanDeath1', 'humanDeath2', 'humanDeath1'], .92, .5),
 'bicho': (['bug_03', 'bug_04', 'creature_misc_03', 'creature_misc_04'], ['bug_02', 'alien_01', 'creature_monster_01', 'bug_04'], ['bug_01', 'creature_misc_06', 'alien_05'], ['alien_03', 'creature_slime_04', 'alien_02'], .78, .5),
 'alado': (['alien_02', 'misc_01.ogg', 'alien_06'], ['alien_06', 'scream_02', 'alien_01'], ['hurt_02', 'hurt_01', 'alien_05'], ['scream_01', 'alien_03', 'scream_02'], .86, .8),
 'lodo': (['burble_01', 'burble_02', 'creature_slime_02'], ['spit_02', 'creature_slime_01', 'burp_01'], ['slime6', 'slime8', 'creature_slime_03'], ['burble_01', 'creature_slime_04', 'burp_02'], .72, .6) }
def familias():
    for f, (ale, ata, dol, mue, t, cola) in FAM.items():
        def hace(ks, acto, f=f, t=t, cola=cola):
            def h(r, i):
                k = ks[i % len(ks)]; q = t * U(r, .9, 1.1); a = voz(r, k, q); capas = [(a, 0, 0), (voz(r, k, q * .6), .012, -9 if acto != 'muerte' else -6)]
                if f == 'espectro': capas += [(fun(hasta(tono(G('ghostbreath', U(r, 0, 1.8)), .9), .9), .1, .4), 0, -10)]
                if f in ('bruto', 'demonio') and acto in ('alerta', 'muerte'): capas += [(cae(tono(G(serie(i, 'creature_roar_01', 'roar_02', 'monster_07')), U(r, .8, 1)), .3), .02, -7)]
                if f == 'lodo': capas += [(corta(tono(G('loop_bubbles_1', U(r, 0, 3)), .8), .5, .2), .05, -9)]
                if acto == 'muerte': n = len(a) / SR; capas += [(carne(r, i) if f not in ('espectro',) else a[:1], n * .3, -9)] + ([(cuerpo_cae(r, i, 1.3 if f == 'bruto' else 1), n * .7 + .12, -5 if f == 'bruto' else -8)] if f not in ('espectro', 'alado') else [])
                return listo(sala(mez(*capas), cola, -15 if cola < 1 else -9, 2600), {'alerta': -17.5, 'ataque': -18, 'dolor': -18.5, 'muerte': -14.5}[acto], fin=.12)
            return h
        for acto, ks in (('alerta', ale), ('ataque', ata), ('dolor', dol), ('muerte', mue)): R[f'v_{f}_{acto}'] = (hace(ks, acto), {'alerta': 4, 'ataque': 4, 'dolor': 3, 'muerte': 4}[acto], 'voces', {})
familias()
def huesos(r, i, n, d, base=0.0, g=-3): return [(tono(G(serie(k * 3 + i, 'wood_hit_07', 'wooden_01', 'wood_misc_08', 'wood_hit_05', 'pot_01', 'wood_hit_06', 'sfx100v2_wood_hit_03')), U(r, 1.15, 1.9)), base + d * (k / n) ** 1.5 + U(r, 0, .02), g - k * .8) for k in range(n)]
@ef('muerte_esqueleto', 6, 'voces')
def _(r, i): return listo(sala(mez((tono(G(serie(i, 'wood_falling_01', 'bfh1_wood_falling_01', 'wood_falling_05', 'wood_falling_06')), U(r, 1.05, 1.3)), .02, -2), *huesos(r, i, 9, .7), (crujido(r, i), 0, -4), (fun(hasta(tono(G('ghostbreath', U(r, 0, 1.5)), .8), .7), .05, .4), .05, -15)), .7, -17), -15, fin=.1)
@ef('v_hueso_alerta', 5, 'voces')
def _(r, i): return listo(sala(mez(*huesos(r, i, 6, .42), (fun(hasta(tono(G('ghostbreath', U(r, 0, 1.8)), .75), .6), .08, .3), 0, -10)), .7, -16), -18.5, fin=.1)
@ef('v_metal_alerta', 4, 'voces')
def _(r, i): return listo(sala(mez((tono(G(serie(i, 'chainmail1', 'armor-light', 'chainmail2', 'chain_03')), U(r, .7, .85)), 0, -2), (voz(r, serie(i, 'shade2', 'grunt_02', 'shade3', 'grunt_01'), .6), .06, -3), (tono(G('metal_sheet_0%d' % (i % 6 + 1)), .7), .1, -9)), .9, -13), -18, fin=.1)
@ef('v_metal_muerte', 4, 'voces')
def _(r, i): return listo(sala(sat(mez((voz(r, serie(i, 'shade13', 'grunt_01', 'shade11', 'giant5'), .62), 0, -2), (tono(G(serie(i, 'metal_falling_02', 'bfh1_metal_falling_02', 'metal_falling_01', 'bfh1_metal_falling_01')), U(r, .72, .9)), .3, -3), (tono(G('cien1__metal_08'), .8), .32, -5), (cuerpo_cae(r, i, 1.2), .34, -5)), 1.3), .9, -14), -14.5, fin=.15)
@ef('grunido', 9, 'voces')
def _(r, i): return listo(sala(mez((voz(r, serie(i, 'mnstr7', 'ogre3', 'mnstr11', 'grunt_02', 'mnstr14', 'ogre2', 'monster_06', 'mnstr5', 'troll_01'), U(r, .66, .8)), 0, 0), (voz(r, serie(i, 'ogre1', 'grunt_01', 'giant2'), .55), .02, -8)), .6, -15), -17.5, fin=.12)
@ef('chillido', 6, 'voces')
def _(r, i): return listo(sala(mez((voz(r, serie(i, 'scream_02', 'alien_02', 'scream_01', 'alien_03', 'shade11', 'alien_06'), U(r, .82, 1)), 0, 0), (voz(r, serie(i, 'shade13', 'mnstr9', 'shade9'), .9), .01, -9)), 1.0, -13), -17, fin=.15)
@ef('rugido_jefe', 5, 'voces', largo=True)
def _(r, i): a = G(serie(i, 'Monster_SFX.wav', 'wolf_monster_6', 'creature_roar_03', 'Monster_SFX.wav', 'creature_roar_01')); a = fun(hasta(tono(a, serie(i, .66, .72, .5, .54, .52)), 2.3), .02, .6); return listo(sala(hasta(sat(mez((a, 0, 0), (tono(G(serie(i, 'creature_roar_01', 'roar_02', 'monster_07', 'creature_roar_02', 'roar_02')), .62), .03, -3), (tono(G(serie(i, 'giant5', 'ogre4', 'monster_06', 'giant2', 'mnstr14')), .5), .08, -6), (sub(64, 28, 1.4, .7), .02, -5)), 2.0), 2.3) * 1.0, 2.4, -9, 1700), -11, fin=.6)
@ef('dolor_heroe', 5, 'voces')
def _(r, i): return listo(sala(mez((tono(G(serie(i, 'humanYell2', 'humanYell4', 'humanYell5', 'hurt_05', 'humanYell3')), U(r, .86, .96)), 0, 0), (carne(r, i), .01, -14)), .35, -20), -18)
@ef('muerte_heroe', 3, 'voces')
def _(r, i): return listo(sala(mez((tono(G(serie(i, 'humanDeath1', 'humanDeath2', 'humanDeath1')), serie(i, .8, .84, .74)), 0, 0), (cuerpo_cae(r, i, 1.1), .75, -5), (tono(G('sword.8'), .8), 1.0, -16), (sub(56, 26, 1.4, .6), .1, -9)), 2.4, -11, 2000), -14, fin=.5)
# ================================================================== las cosas
@ef('oro', 6, 'cosas')
def _(r, i): return listo(mez((tono(G(serie(i, 'item_coins_02', 'handleCoins.', 'coin.wav', 'item_coins_03', 'item_coins_01', 'coin3')), U(r, .92, 1.08)), 0, 0), (tono(G(serie(i, 'coin2', 'item_coins_04', 'coin.wav')), U(r, 1, 1.15)), .04, -8), (lp(tono(G('dropLeather'), 1.3), 900), 0, -14)), -21, fin=.05)
@ef('vender', 3, 'cosas')
def _(r, i): return listo(mez((hasta(tono(G('item_coins_04'), U(r, .95, 1.1)), .9), 0, 0), (G('handleCoins.'), .1, -4), (lp(tono(G('bookPlace1'), .8), 900), 0, -9)), -20, fin=.15)
@ef('objeto_cae', 6, 'cosas')
def _(r, i): return listo(sala(mez((tono(G(serie(i, 'dropLeather', 'armor-light', 'cloth-heavy', 'metal_falling_02', 'bfh1_metal_falling_03', 'wood_falling_02')), U(r, .85, 1.05)), 0, 0), (lp(golpe(r, i, 1.2), 700), 0, -9)), .4, -20), -21)
@ef('objeto_raro', 3, 'cosas')
def _(r, i): return listo(sala(mez((tono(G('sword-unsheathe2'), .8), 0, -10), (campana(r, serie(i, 523.3, 587.3, 554.4), 1.4, .6), .04, -4), (campana(r, serie(i, 784, 880, 830.6), 1.1, .5), .12, -8), (lp(golpe(r, i, 1.1), 600), 0, -10)), 1.5, -12, 5200), -18.5, fin=.3)
@ef('objeto_unico', 2, 'cosas', largo=True)
def _(r, i): f = serie(i, 146.8, 164.8); return listo(sala(mez((campana(r, f, 3.2, 1.1), 0, 0), (campana(r, f * 2.997, 2.0, .6), .08, -9), (coro(r, [50, 57, 62, 66], 2.2, 'a'), .12, -5), (sub(72, 36, 1.2, .5), 0, -4), (tono(G('gong_02'), .6), 0, -8), (fun(hp(G('sfx100v2_air_01'), 5000), .5, 1), .0, -21)), 2.8, -10, 3800), -14.5, fin=.8)
@ef('pocion', 4, 'cosas')
def _(r, i): return listo(mez((tono(G('bottle.'), U(r, 1.1, 1.3)), 0, -8), (hp(tono(G(serie(i, 'rpg__bubble3', 'agua__bubble_01', 'rpg__bubble2', 'agua__bubble_02')), U(r, .7, .85)), 120), .09, 0), (hp(tono(G(serie(i, 'rpg__bubble.', 'rpg__bubble2', 'plop_02')), U(r, .75, .9)), 120), .27, -2), (tono(G('breath.ogg'), .9), .46, -12)), -18.5, fin=.08)
@ef('equipar', 6, 'cosas')
def _(r, i): return listo(mez((tono(G(serie(i, 'armor-light', 'chainmail2', 'clothBelt.', 'chainmail1', 'beltHandle1', 'clothBelt2')), U(r, .88, 1.05)), 0, 0), (tono(G(serie(i, 'metalLatch', 'dropLeather', 'metal_close_01', 'beltHandle2')), U(r, .85, 1)), .09, -7), (lp(golpe(r, i, 1.4), 500), .08, -13)), -20.5)
@ef('cambio_arma', 3, 'cosas')
def _(r, i): return listo(sala(mez((tono(G('beltHandle%d' % (i % 2 + 1)), .9), 0, -5), (tono(G('sword-unsheathe%s.' % serie(i, '', '3', '5')), U(r, .85, 1)), .06, 0), (tono(G('metal-small2'), .8), .28, -6)), .5, -18), -18.5)
@ef('click', 5, 'cosas')
def _(r, i): return listo(mez((tono(G(serie(i, 'switch_02', 'sfx100v2_switch_01', 'switch_01', 'metal-small1', 'sfx100v2_switch_02')), U(r, .8, .95)), 0, 0), (lp(tono(G('wood_hit_05'), 1.5), 1200), 0, -8)), -25, v=.05)
@ef('negado', 3, 'cosas')
def _(r, i): return listo(mez((lp(tono(G(serie(i, 'wood_hit_09', 'wood_hammer_02', 'wood_hit_08')), .62), 900), 0, 0), (lp(tono(G('wood_hit_09'), .5), 700), .09, -4)), -20.5)
@ef('abrir', 4, 'cosas')
def _(r, i): return listo(mez((tono(G(serie(i, 'clothBelt2', 'bookOpen', 'cloth4.ogg', 'beltHandle1')), U(r, .85, 1)), 0, -2), (tono(G(serie(i, 'metalLatch', 'metalClick', 'metal-small3')), .85), .05, -8), (lp(tono(G('bookPlace2'), .8), 1200), .03, -7)), -22)
@ef('cofre', 5, 'cosas')
def _(r, i): return listo(sala(mez((tono(G('lock_open_01'), U(r, .8, .95)), 0, -5), (tono(G(serie(i, 'creak1', 'creak2', 'door_open_01', 'creak3', 'creak1')), U(r, .6, .75)), .22, -3), (lp(tono(G(serie(i, 'doorOpen_1', 'wooded_box_open', 'wood_slam_04')), .75), 2600), .3, -3), (tono(G('wood_falling_04'), .7), .62, -6), (tono(G('item_coins_03'), .9), .68, -14)), .9, -15), -17, fin=.1)
@ef('puerta', 4, 'cosas')
def _(r, i): return listo(sala(mez((tono(G(serie(i, 'doorOpen_2', 'doorOpen_1', 'doorOpen_2', 'cien1__door_01')), serie(i, .72, .7, .62, .85)), 0, 0), (tono(G('creak%d' % (i % 3 + 1)), .5), .15, -8), (lp(tono(G('slam_02'), .7), 900), serie(i, 1.1, .9, 1.3, 1.2), -4)), 1.6, -12, 2200), -16.5, fin=.3)
@ef('llave', 3, 'cosas')
def _(r, i): return listo(sala(mez((tono(G('keys_0%d' % serie(i, 1, 4, 2)), .9), 0, -8), (tono(G('key_open_0%d' % (i % 2 + 1)), .8), .2, -2), (tono(G('lock_open_01'), .75), .42, 0), (tono(G('metal_slam_01'), .8), .72, -7)), .6, -17), -18)
@ef('cerrado', 3, 'cosas')
def _(r, i): return listo(sala(mez(*[(tono(G(serie(k + i, 'lock_01', 'metalLatch', 'lock_03')), U(r, .6, .75)), k * .13, -k * 1.5) for k in range(3)], *[(lp(tono(G('wood_hit_08'), .8), 1200), k * .13 + .01, -6 - k) for k in range(3)]), .5, -18), -18.5)
@ef('reparar', 4, 'cosas')
def _(r, i): return listo(sala(mez(*[(tono(G('hammer_0%d' % ((k + i) % 4 + 1)), U(r, .62, .72)), k * serie(i, .3, .27, .33, .3), -k) for k in range(3)], *[(cae(tono(G('metal-ringing'), U(r, .62, .66)), .3), k * serie(i, .3, .27, .33, .3), -7 - k) for k in range(3)], *[(golpe(r, k, 1.3), k * serie(i, .3, .27, .33, .3), -10) for k in range(3)]), .9, -14, 5000), -16, fin=.2)
@ef('trampa', 4, 'cosas')
def _(r, i): return listo(sala(sat(mez((tono(G('metal_spring_0%d' % (i % 2 + 1)), .8), 0, -8), (tono(G(serie(i, 'sword_clash.5', 'metal_slam_01', 'sword_clash.1.', 'cien1__metal_09')), .75), .05, 0), (tono(G('sword-unsheathe5'), .9), .03, -6), (golpe(r, i), .05, -5)), 1.4), .6, -16), -13)
@ef('mana_falta', 3, 'cosas')
def _(r, i): return listo(sala(mez((lp(tono(G('spell_01'), .5), 1100), 0, 0), (hasta(lp(tono(G('GhostMoan05'), 1.8), 700), .4), .02, -6)), .5, -16, 1500), -21, fin=.1)
@ef('identificar', 3, 'cosas')
def _(r, i): f = serie(i, 440, 466.2, 415.3); return listo(sala(mez((tono(G(serie(i, 'bookFlip1', 'paper_01', 'bookFlip2')), .9), 0, -6), *[(campana(r, f * q, 1.1, .5), .12 + k * .07, -7 - k) for k, q in enumerate((1, 1.4983, 2.0, 2.9966))], (coro(r, [69 - i % 3, 76 - i % 3], .8, 'u'), .1, -11)), 1.6, -12, 5200), -18, fin=.3)
@ef('transmutar', 3, 'cosas', largo=True)
def _(r, i): return listo(sala(sat(mez((fun(al_reves(hasta(tono(G('explosion1_0'), .9), .8)), .3, .01), 0, -6), (tono(G('explosion3'), .8), .8, -4), (campana(r, serie(i, 220, 246.9, 196), 2.2, 1), .8, -3), (hp(tono(G('bfh1_glass_falling_02'), .8), 900), .84, -12), (quema(r, .9), .1, -12), (sub(90, 34, .6), .8, -3)), 1.3), 2.0, -12, 3600), -14, fin=.5)
@ef('nivel', 2, 'cosas', largo=True)
def _(r, i): b = 50 if i == 0 else 52; return listo(sala(sat(mez((sub(78, 32, 1.1, .4), 0, 0), (tono(G('gong_01'), .52), 0, -5), (coro(r, [b, b + 7, b + 12, b + 16], 2.4, 'a'), .05, -2), (campana(r, 440 * 2 ** ((b + 12 - 69) / 12), 2.6, .9), .02, -4), (campana(r, 440 * 2 ** ((b + 19 - 69) / 12), 2.0, .7), .22, -7), (campana(r, 440 * 2 ** ((b + 24 - 69) / 12), 1.8, .6), .42, -8), (hasta(tono(G('explosion1_0'), .6), .8), 0, -10)), 1.2), 2.6, -10, 4200), -12.5, fin=.8)
@ef('campana', 4, 'cosas', largo=True)
def _(r, i): f = serie(i, 98, 110, 87.3, 98); return listo(sala(sat(mez((campana(r, f, 4.4, 1.2), 0, 0), (tono(G('gong_02'), .5), 0, -8), (tono(G('cien1__metal_08'), .6), 0, -12)), 1.15), 3.0, -10, 2400), -14.5, fin=1.0)
@ef('mision', 2, 'cosas', largo=True)
def _(r, i): b = serie(i, 50, 48); return listo(sala(mez((campana(r, 440 * 2 ** ((b + 12 - 69) / 12), 2.6, .8), 0, 0), (campana(r, 440 * 2 ** ((b + 19 - 69) / 12), 2.2, .6), .3, -4), (coro(r, [b, b + 7, b + 15], 2.0, 'o'), .05, -5), (tono(G('book_01'), .8), 0, -14)), 2.4, -11, 3600), -16.5, fin=.7)
@ef('santuario', 2, 'cosas', largo=True)
def _(r, i): return listo(sala(mez((coro(r, serie(i, [45, 52, 57, 60], [47, 54, 59, 62]), 2.6, 'o'), 0, 0), (tono(G('gong_01'), .45), .0, -4), (campana(r, serie(i, 220, 246.9), 2.6, .7), .2, -7), (fun(hp(G('sfx100v2_air_01'), 3500), .6, 1), 0, -18), (sub(58, 40, 1.2, .5), 0, -6)), 2.8, -10, 3000), -15, fin=.8)
@ef('portal', 3, 'cosas', largo=True)
def _(r, i): x = soplo(r, i, LARGO, .45, .6); return listo(sala(sat(mez((fun(al_reves(x), .3, .02), 0, -4), (hp(tono(G('bfh1_glass_breaking_06'), .6), 300), .85, -4), (sub(110, 30, 1.0, .4), .85, 0), (hasta(tono(G('explosion1_0'), .5), 1.1), .85, -7), (coro(r, [38, 45, 50, 57], 2.0, 'o'), .5, -5), (cae(tono(G('GhostMoan01.wav'), 1.2), .6, .4), .8, -7), (hp(tono(G('bfh1_glass_falling_02'), .7), 900), 1.0, -13)), 1.25), 2.6, -10, 2800), -13.5, fin=.8)
@ef('libro_pagina', 5, 'cosas')
def _(r, i): return listo(tono(G(serie(i, 'bookFlip1', 'book_01', 'bookFlip2', 'book_02', 'paper_04')), U(r, .84, 1)), -22, fin=.05)
@ef('libro_abrir', 2, 'cosas')
def _(r, i): return listo(sala(mez((tono(G('beltHandle1'), .8), 0, -6), (tono(G('bookOpen'), .7), .1, -2), (tono(G('creak3'), .6), .12, -10), (tono(G('book_03'), .85), .2, -4), (lp(tono(G('bookPlace3'), .7), 900), .1, -5)), .6, -18), -19, fin=.1)
@ef('libro_pluma', 5, 'cosas')
def _(r, i): # (la pluma sobre el pergamino: trazos cortos que raspan, uno más largo, y el papel que cruje debajo de la mano)
    c = []; t = .01
    for k in range(5 + i % 3): d = U(r, .05, .17); q = bp(ruido(d, r), U(r, 1700, 2600), U(r, 5200, 8200)) * (.55 + .45 * hasta(np.sin(2 * np.pi * U(r, 28, 60) * np.arange(int(d * SR)) / SR), d)); c.append((fun(q.astype(np.float32), .012, .03), t, -8 - U(r, 0, 5))); t += d + U(r, .02, .09)
    return listo(mez(*c, (corta(hp(tono(G('cien1__paper_0%d' % (i % 4 + 1)), U(r, .8, 1)), 500), .5, .2), .05, -17)), -27, fin=.3)
# ================================================================== la vida de los monstruos mientras no te ven (juego/vida_monstruos.ts)
def habla(r, f0, d, sil, vocales, seco=.5, lento=1.0):
    """Una voz que dice algo que no se entiende: pulsos de garganta por los formantes de vocales que van cambiando, en sílabas desparejas con sus huecos, y consonantes de aire."""
    F = {'a': (700, 1150, 2500), 'o': (450, 820, 2400), 'u': (320, 700, 2250), 'e': (460, 1700, 2500), 'i': (300, 2050, 2800)}; n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n); q = 0.0; k = 0; prev = F[vocales[0]]
    env = np.zeros(n); f = np.interp(t, np.linspace(0, d, 12), f0 * (1 + .09 * r.standard_normal(12) * lento)) * (1 - .12 * t / d); ph = np.cumsum(f) / SR; src = (2 * (ph % 1) - 1) + .35 * (2 * ((ph * 1.004) % 1) - 1); src = lp(src.astype(np.float32), 2600)
    while q < d - .12:
        w = U(r, .7, 1.35) / sil; v = F[vocales[int(r.integers(len(vocales)))]]; a, b = int(q * SR), min(n, int((q + w) * SR)); m = b - a
        if m < 400: break
        z = sum(bp(np.concatenate([np.zeros(200, np.float32), src[a:b]]), fr * .86, min(fr * 1.16, 9000), 1)[200:] * g for fr, g in zip(v, (1, .55, .16))); e = np.interp(np.arange(m), [0, m * .16, m * .62, m], [0, 1, .8, 0]) * U(r, .55, 1); y[a:b] += z * e
        if r.random() < .55: c = int(min(m, .045 * SR)); y[a:a + c] += bp(ruido(.05, r), 1500, 5200)[:c] * np.hanning(c) * .10
        q += w * (.86 if r.random() < .8 else 1.5); k += 1
    return fun((y / (np.abs(y).max() + 1e-9)).astype(np.float32), .02, .15)
@ef('v_ronquido', 5, 'voces')
def _(r, i):
    a = tono(G('snore'), U(r, .42, .5)); b = tono(G(serie(i, 'grunt_04', 'troll_02', 'grunt_01', 'ogre3', 'grunt_04')), U(r, .4, .48)); aire = tono(G('horrorbreathing.wav', serie(i, .1, 1.9, 3.4, .1, 1.9), serie(i, 1.4, 3.2, 4.8, 1.4, 3.2)), U(r, .72, .85)); aire = fun(hasta(lp(hp(aire, 180), 1500), 1.1), .22, .6); aire = aire / (np.abs(aire).max() + 1e-9) * .4
    tr = lambda x: (x * (.62 + .38 * np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(27, 21, len(x)) * (1 + .1 * r.standard_normal(1)[0])) / SR)))).astype(np.float32)
    return listo(sala(mez((fun(lp(tr(a), 1700), .12, .12), 0, 0), (fun(lp(tr(b), 1100), .15, .2), .06, -7), (aire, 1.02, -1), (sub(58, 46, .7, .4), .05, -13)), .6, -20, 1600), -20, fin=.25)
@ef('v_rezo', 5, 'voces')
def _(r, i):
    f = serie(i, 98, 92.5, 103.8, 98, 87.3); d = U(r, 2.7, 3.3); g = np.random.default_rng(900 + i); voz = lambda k, m, v: habla(np.random.default_rng(900 + i * 7 + v), f * m, d, 4.4, 'oauoe', lento=.14)
    return listo(sala(mez((voz(0, 1, 0), 0, 0), (voz(1, 1.006, 0), .035, -3), (voz(2, .994, 1), .06, -5), (lp(voz(3, 1.4983, 0), 1800), .05, -11), (fun(hasta(lp(hp(tono(G('ghostbreath', U(r, 0, 1)), .7), 300), 2600), 1.6), .5, .7), .2, -20)), 2.6, -8, 1900, .03), -21, fin=.5)
@ef('v_murmullo', 7, 'voces')
def _(r, i): f = serie(i, 104, 88, 118, 96, 82, 110, 92); d = U(r, .9, 2.1); return listo(sala(sat(mez((lp(habla(r, f, d, U(r, 4.6, 6.2), 'aoeiu'), 2300), 0, 0), (lp(habla(r, f * .5, d, 5, 'ou'), 700), .01, -11)), 1.8), .35, -20, 2200), -21, fin=.1)
@ef('v_comen', 7, 'voces')
def _(r, i): return listo(sala(mez((tono(G('eat_0%d' % serie(i, 1, 4, 2, 1, 3, 4, 1)), U(r, .62, .85)), 0, 0), (carne(r, i), U(r, .1, .2), -4), (tono(G('eat_0%d' % serie(i, 4, 1, 3, 2, 1, 3, 4)), U(r, .7, .95)), U(r, .28, .4), -3), (lp(crujido(r, i), 3800), U(r, .22, .5), -13), (lp(tono(G('agua__slime_%02d' % serie(i, 9, 15, 13, 10, 4, 16, 9)), U(r, .7, .9)), 2600), .3, -9), (corta(lp(hp(tono(G(serie(i, 'grunt_02', 'zombienoise2', 'grunt_05', 'zombienoise1', 'grunt_03', 'zombienoise3', 'grunt_02')), U(r, .55, .66)), 90), 900), .5, .22), .12, -14)), .3, -22), -20.5, fin=.12)
@ef('huesos_alza', 4, 'voces')
def _(r, i): n = 13; ts = [.78 * (k / n) ** .72 for k in range(n)]; return listo(sala(mez(*[(tono(G(serie(k * 3 + i, 'wood_hit_07', 'wooden_01', 'wood_misc_08', 'wood_hit_05', 'pot_01', 'wood_hit_06')), U(r, 1.2, 1.95)), t + U(r, 0, .015), -11 + 8 * t) for k, t in enumerate(ts)], (al_reves(corta(tono(G(serie(i, 'wood_falling_01', 'wood_falling_05')), 1.15), .7, .02)) * .7, .05, -9), (crujido(r, i), .8, -3), (fun(hasta(tono(G('ghostbreath', U(r, 0, 1.4)), .75), .8), .2, .4), .2, -13)), .8, -15), -17, fin=.12)
@ef('antorcha_cae', 3, 'cosas')
def _(r, i): return listo(sala(mez((tono(G(serie(i, 'wood_hit_05', 'wood_misc_08', 'wood_hit_07')), U(r, .7, .85)), 0, 0), (tono(G(serie(i, 'wood_misc_05', 'wood_hit_06', 'wooden_02')), U(r, .8, .95)), .16, -6), (cae(tono(G('flame_0'), U(r, 1.0, 1.3)), .25), .02, -2), (quema(r, .9), .1, -9)), .3, -22), -18.5, fin=.3)
@ef('libro_latido', 2, 'cosas')
def _(r, i): return listo(sala(mez((lp(golpe(r, i, .7), 260), 0, -3), (sub(74, 38, .3), 0, 0), (lp(golpe(r, i + 2, .8), 240), .24, -7), (sub(66, 36, .26), .24, -4)), .9, -16, 900), -19, fin=.5)
@ef('libro_arde', 2, 'cosas')
def _(r, i): return listo(sala(mez((quema(r, 2.2), 0, 0), (corta(tono(G('spell_fire_0%d' % (i % 3 + 1)), U(r, .7, .85)), .9, .5), 0, -5), (corta(hp(tono(G('cien1__paper_0%d' % (i % 4 + 1)), .7), 700), .8, .3), .15, -11)), .5, -22), -20, fin=.6)
@ef('libro_cerrar', 2, 'cosas')
def _(r, i): return listo(sala(mez((tono(G('book_02'), .9), 0, -7), (tono(G('bookClose'), .7), .2, 0), (lp(golpe(r, i, 1), 400), .2, -8), (tono(G('metalLatch'), .8), .34, -9)), .6, -18), -18.5, fin=.1)
# ================================================================== los pasos (la familia del piso, talón y punta)
def paso(r, i, piso, peso, g=-23): return listo(mez((lp(tono(G('kenneyrpg__footstep0%d' % (i % 10)), U(r, .8, .95)), 1800), 0, -3 + peso), *piso), g + U(r, -1.2, 1.2), v=.06, fin=.03)
def grano(r, a, d, g, n=8, corr=.0): return [(corta(hp(tono(G(a, U(r, 0, .5)), U(r, .9, 1.3)), 500), U(r, .05, .11), .04), corr + U(r, 0, d), g - U(r, 0, 6)) for _ in range(n)]
@ef('p_tierra', 8, 'pasos')
def _(r, i): return paso(r, i, [(corta(hp(tono(G('pasos2__gravel'), U(r, .8, 1.1))[int(U(r, 0, .3) * SR):], 300), .16, .06), .005, -5), *grano(r, 'rustle06', .1, -16, 2)], 0)
@ef('p_piedra', 8, 'pasos')
def _(r, i): return paso(r, i, [(tono(G(serie(i, 'steps-0__04', 'sfx100v2_footstep_02', 'steps-0__03', 'sfx100v2_footstep_01')), U(r, .85, 1.05)), 0, 0), (hp(tono(G('sfx100v2_switch_01'), .8), 1500), .05, -12)], -1)
@ef('p_madera', 8, 'pasos')
def _(r, i): return paso(r, i, [(tono(G('sfx100v2_footstep_wood_0%d' % (i % 4 + 1)), U(r, .8, 1)), 0, 0), (tono(G('pasos2__wood0%d' % (i % 3 + 1)), .9), .0, -5)] + ([(tono(G('wood_squeak_0%d' % (i % 2 + 1)), .7), .04, -12)] if i % 4 == 1 else []), -4, -22)
@ef('p_nieve', 8, 'pasos')
def _(r, i): return paso(r, i, [(lp(corta(tono(G('rustle05', U(r, 0, .3)), U(r, .55, .7)), .2, .08), 4200), .0, -1), *[(lp(hp(corta(ruido(.03, r), .02, .01), 900), 4500), .01 + k * U(r, .008, .014), -13 - k * .7) for k in range(9)]], -5, -22.5)
@ef('p_arena', 8, 'pasos')
def _(r, i): return paso(r, i, [(lp(hp(fun(cae(ruido(.2, r), .07), .02, .08), 700), 5200), .0, -9), (corta(tono(G('pasos2__gravel', U(r, 0, .25)), .7), .16, .08), .01, -7)], -2, -24)
@ef('p_agua', 8, 'pasos')
def _(r, i): return paso(r, i, [(tono(G('sfx100v2_footstep_wet_0%d' % (i % 3 + 1)), U(r, .8, 1)), 0, -1), (corta(tono(G('agua__splash_%02d' % serie(i, 6, 12, 14, 15, 10)), U(r, .85, 1.1)), .3, .15), .01, -3)], -6, -21.5)
@ef('p_hueso', 6, 'pasos')
def _(r, i): return paso(r, i, [(tono(G('wood_cracking_0%d' % (i % 4 + 1)), U(r, .8, 1.1)), 0, -4), (hasta(hp(tono(G('sfx100v2_stones_0%d' % (i % 3 + 1)), 1.1), 900), .18), .02, -9)], -2)
@ef('p_metal', 6, 'pasos')
def _(r, i): return paso(r, i, [(tono(G(serie(i, 'cien1__metal_06', 'cien1__metal_03', 'bfh1_metal_hit_05')), U(r, .8, 1)), 0, -4), (tono(G('metal-small%d' % (i % 3 + 1)), .8), .03, -14)], -2)
@ef('p_carne', 6, 'pasos')
def _(r, i): return paso(r, i, [(tono(G('agua__slime_%02d' % serie(i, 2, 7, 11, 12, 1, 3)), U(r, .7, .9)), 0, -2), (tono(G('mud02'), U(r, .8, 1)), 0, -5)], -5)
# ================================================================== a disco
SAL = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../../public_prueba/mov/extra/audio'); WAV = '/tmp/requiem-pruebas/sonidos/banco/'
def a_mp3(x, k=80):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{k}k', '-ar', '44100', '-write_xing', '0', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True); assert r.stdout, r.stderr[:300]; return r.stdout
def hornea(id):
    f, n, g, o = R[id]; out = []
    for i in range(n):
        x = f(azar(f'{id}{i}'), i); assert np.isfinite(x).all(), id; os.makedirs(WAV, exist_ok=True); import wave; w = wave.open(f'{WAV}{id}_{i}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
        out.append((a_mp3(x, 112 if g == 'intro' or g.startswith('final_') else 80), round(len(x) / SR, 3), round(float(np.abs(x).max()), 2), round(float(fuerza(x)), 1)))
    return id, g, out
if __name__ == '__main__':
    import jefes, intro, finales, aldeas; R.update(jefes.R); R.update(intro.R); R.update(finales.R); R.update(aldeas.R) # (los jefes, las firmas y las reglas: jefes.py; la música de la intro: intro.py; la de los cuatro finales: finales.py)
    ids = [k for k in R if len(sys.argv) < 2 or k in sys.argv[1].split(',')]; os.makedirs(SAL, exist_ok=True)
    with ProcessPoolExecutor(int(os.environ.get('HILOS', 4))) as p: H = list(p.map(hornea, ids))
    for id, g, o in H: print(f'{id:20s} {g:9s}', ' '.join(f'{d:.2f}s/{q:.1f}' for _, d, _, q in o))
    if os.environ.get('AGREGA'): # (AGREGA=1 con una lista de ids: los suma a lo ya horneado sin rehacer lo demás; si ya estaban, los cambia)
        J = json.load(open(SAL + '/banco.json')); B = J['s']; gr = {}
        for id, g, o in H:
            if g not in gr: # se rearma el grupo sin los que cambian
                viejo = open(f'{SAL}/{g}.bin', 'rb').read() if os.path.exists(f'{SAL}/{g}.bin') else b''; b = bytearray(); nn = [q for q, gg, _ in H if gg == g]
                for k in [k for k, v in B.items() if v[0] == g and k not in nn]:
                    for t in B[k][1]: x = viejo[t[0]:t[0] + t[1]]; t[0] = len(b); b += x
                gr[g] = b
            b = gr[g]; L = []
            for q in o: L.append([len(b), len(q[0]), q[1]]); b += q[0]
            B[id] = [g, L]
        for g, b in gr.items(): open(f'{SAL}/{g}.bin', 'wb').write(b); J['g'][g] = len(b)
        json.dump(J, open(SAL + '/banco.json', 'w'), separators=(',', ':')); print({g: len(b) // 1024 for g, b in gr.items()}, 'KB', len(B), 'efectos')
    if len(sys.argv) < 2:
        B = {}; gr = {}
        for id, g, o in H:
            b = gr.setdefault(g, bytearray()); B[id] = [g, [[len(b) + sum(len(x[0]) for x in o[:k]), len(q[0]), q[1]] for k, q in enumerate(o)]]
            for q in o: b += q[0]
        for g, b in gr.items(): open(f'{SAL}/{g}.bin', 'wb').write(b)
        json.dump({'v': 1, 'g': {g: len(b) for g, b in gr.items()}, 's': B}, open(SAL + '/banco.json', 'w'), separators=(',', ':')); print({g: len(b) // 1024 for g, b in gr.items()}, 'KB', len(B), 'efectos', sum(len(v[1]) for v in B.values()), 'tomas')
