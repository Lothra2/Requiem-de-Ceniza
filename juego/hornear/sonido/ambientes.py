"""Los ambientes del juego (23 dic 2026, Rick: "lluvia, sonidos e iluminación", "todo el audio"): los bucles de cada tierra (viento, cueva, cripta, selva, pantano, mar, río, lluvia, fuego,
lava...) y lo suelto que suena de vez en cuando y de algún lado (un cuervo, una cadena, una gota, un trueno lejos). A partir de grabaciones CC0 (ver CREDITOS.md) con las herramientas de dsp.py.
  CC0=/tmp/cc0 python3 juego/hornear/sonido/ambientes.py [id,id...]     escribe juego/public_prueba/mov/extra/audio/bucles/<id>.mp3, sueltos.bin y ambientes.json
Un bucle cierra solo: el archivo trae `L` segundos y después otra vez el primer segundo y medio, así el navegador da la vuelta en un punto donde los dos lados son iguales (el mp3 agrega
silencio en las puntas y no se puede dar la vuelta justo en el borde)."""
import os, sys, json, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
from fabrica import U, serie, coro, campana, a_mp3
B, S = {}, {}
COLA = 1.5
def bu(id, L, k=64, nivel=-27): return lambda f: B.__setitem__(id, (f, L, k, nivel)) or f
def su(id, n, nivel=-20): return lambda f: S.__setitem__(id, (f, n, nivel)) or f
def lee(k, t0, d, r=1.0):
    """`d` segundos de una grabación (a partir de t0) al tono r, dando la vuelta si no alcanza."""
    a = G(k); a = a[int(t0 * SR):]; n = int(d * r * SR) + 8
    while len(a) < n: a = enlaza(a, G(k), .4)
    return dura(tono(a[:n], r), d)
def enlaza(a, b, x): m = int(min(x * SR, len(a) // 3, len(b) // 3)); w = np.linspace(0, np.pi / 2, m); y = np.concatenate([a, b[m:]]); y[len(a) - m:len(a)] = a[-m:] * np.cos(w) + b[:m] * np.sin(w); return y.astype(np.float32)
def cierra(x, L, X=2.0):
    """Corta a L segundos y funde el final con el principio (potencia pareja): la vuelta no se oye."""
    n, m = int(L * SR), int(X * SR); assert len(x) >= n + m, (len(x) / SR, L, X); y = x[:n].copy(); w = np.linspace(0, np.pi / 2, m); y[:m] = x[:m] * np.sin(w) + x[n:n + m] * np.cos(w); return y
def nivela(x, d=-20, v=3.0):
    """Empareja lo fuerte y lo flojo de un ambiente largo (una mano lenta en el volumen)."""
    w = int(v * SR); q = np.pad(x.astype(np.float64) ** 2, (w // 2, w - w // 2), mode='reflect'); c = np.concatenate([[0], np.cumsum(q)]); e = np.sqrt((c[w:] - c[:-w])[:len(x)] / w); return (x * np.clip(db(d) / np.maximum(e, 1e-5), .1, 12)).astype(np.float32)
def suma(y, x, t, g=0.0):
    """Pone un sonido en el segundo t de un bucle, dando la vuelta al final."""
    n = len(y); i = np.arange(len(x)) + int(t * SR); np.add.at(y, i % n, x * db(g)); return y
def onda(L, r, n=4, a=.55, b=1.0):
    """Un volumen que sube y baja despacio y cierra en L segundos (las rachas del viento)."""
    t = np.arange(int(L * SR)) / SR / L; y = sum(np.sin(2 * np.pi * (k * t + r.random())) / k ** .6 for k in range(1, n + 1)); y = (y - y.min()) / (y.max() - y.min()); return (a + (b - a) * y).astype(np.float32)
def lejos(x, seg=2.6, corte=1800, nivel=-3): return lp(sala(lp(x, corte), seg, nivel, corte), corte * 1.4)
# ================================================================== los bucles
@bu('viento', 22)
def _(r, L): a = nivela(lee('wind1.wav', 3, L + 3), -20); b = nivela(hp(lee('wind4', 20, L + 3, 1.25), 400), -24); return cierra(a, L) * onda(L, r, 3, .5, 1) + cierra(b, L) * onda(L, r, 5, .1, 1)
@bu('viento_fuerte', 24)
def _(r, L): a = nivela(hp(lee('storm_arwen', 6, L + 3), 60), -19); b = nivela(lee('wind__Wind.', 0, L + 3, .9), -23); c = nivela(hp(lee('wind5', 8, L + 3, 1.5), 700), -27); return cierra(a, L) + cierra(b, L) * onda(L, r, 5, .1, 1) + cierra(c, L) * onda(L, r, 6, .0, 1)
@bu('viento_arena', 22)
def _(r, L): a = nivela(lee('wind3', 5, L + 3, .92), -21); s = hp(ruido(L + 3, r, .6), 3400); s = nivela(s, -31); return cierra(a, L) * onda(L, r, 3, .45, 1) + lp(cierra(s, L), 9000) * onda(L, r, 6, .0, 1) ** 2
@bu('viento_hondo', 24)
def _(r, L): a = nivela(lee('wind2', 10, L + 3, .5), -21); b = nivela(lp(lee('atmoseerie03', 0, L + 3, .7), 1400), -25); return cierra(a, L) * onda(L, r, 3, .5, 1) + cierra(b, L) * onda(L, r, 2, .4, 1)
@bu('cueva', 24)
def _(r, L):
    a = nivela(lp(lee('wind4', 0, L + 3, .55), 700), -25); d = nivela(lee('atmosbasement', 0, L + 3), -26); y = cierra(a, L) + cierra(d, L)
    for _k in range(7): suma(y, sala(tono(G('bubble_0%d' % (int(r.integers(3)) + 1)), U(r, 1.3, 2.4))[:int(.2 * SR)], 2.4, 0, 3800), U(r, 0, L), -31 - U(r, 0, 8))
    return y
@bu('cripta', 26)
def _(r, L): a = nivela(hp(lee('dungeon_ambient_1', 27.5, L + 3), 45), -21); b = nivela(lp(lee('wind3', 0, L + 3, .5), 500), -26); return cierra(a, L) + cierra(b, L) * onda(L, r, 3, .3, 1)
@bu('selva', 24)
def _(r, L):
    a = nivela(lee('swamp-environment-audio__cricket_1', 0, L + 3), -24); b = nivela(lee('crickets_1', 0, L + 3, .82), -27); y = cierra(a, L) * onda(L, r, 3, .6, 1) + cierra(b, L)
    for k in range(5): suma(y, fun(lee(serie(k, 'cicada_1', 'cicada_2'), 0, U(r, 2.5, 4.4), U(r, .8, 1.05)), 1, 1.2), U(r, 0, L), -20 - U(r, 0, 6))
    y += cierra(nivela(lp(lee('wind2', 5, L + 3, .9), 900), -29), L); return y
@bu('pantano', 26)
def _(r, L):
    a = nivela(lee('swamp-environment-audio__cricket_2', 0, L + 3, .9), -29); y = cierra(a, L) + cierra(nivela(lee('atmosphere_1', 0, L + 3), -28), L) + cierra(nivela(hp(lee('atmosphere_3', 0, L + 3, .9), 70), -28), L)
    for k in range(9): suma(y, fun(lee(serie(k, 'swamp-environment-audio__bubbling_1', 'swamp-environment-audio__bubbling_2'), U(r, 0, 4), U(r, .9, 1.8), U(r, .7, 1.1)), .1, .5), U(r, 0, L), -11 - U(r, 0, 9))
    for k in range(5): suma(y, sala(lp(tono(G('mosquito-sounds__frog'), U(r, .55, .9)), 2400), 1.2, -8, 2600), U(r, 0, L), -19 - U(r, 0, 9))
    return y
@bu('noche', 22)
def _(r, L): a = nivela(lp(lee('crickets_1', 0, L + 3, .74), 6500), -27); b = nivela(lee('wind2', 12, L + 3, .8), -25); return cierra(a, L) * onda(L, r, 3, .35, 1) + cierra(b, L) * onda(L, r, 3, .4, 1)
@bu('lluvia', 24, 80)
def _(r, L): return cierra(nivela(hp(lee('rain-loopable__1.ogg', 0, L + 3), 90), -21), L)
@bu('lluvia_fuerte', 23, 80)
def _(r, L): a = cierra(nivela(hp(lee('rain-loopable__2.ogg', 0, L + 3), 70), -20), L); return a + cierra(nivela(hp(lee('rain-loopable__3.ogg', 4, L + 3), 1400), -27), L)
@bu('lluvia_piedra', 22, 80)
def _(r, L):
    """El goteo de cerca: gotas que revientan en la losa y en el charco (lo que se oye además de la cortina)."""
    y = cierra(nivela(hp(lee('amb_rain_loop_1.ogg', 5, L + 3), 500), -25), L)
    for _k in range(150): x = tono(G('bubble_0%d' % (int(r.integers(3)) + 1)), U(r, 1.7, 3.4)); suma(y, fun(hp(x, 900)[:int(U(r, .02, .07) * SR)], .0005, .02), U(r, 0, L), -31 - U(r, 0, 13))
    return y
@bu('mar', 28)
def _(r, L):
    y = cierra(nivela(lp(ruido(L + 3, r, 1.5), 900), -31), L); t = 0.0; k = 0
    while t < L:
        x = tono(G(serie(k, 'wave_01_cc0-18363', 'wave_04_cc0-18363', 'wave_02_cc0-18363', 'wave_03_cc0-18363')), U(r, .42, .62)); x = fun(x, .9, 1.6); suma(y, x, t, -13 - U(r, 0, 5)); suma(y, fun(hp(tono(x, 1.35), 900), .7, 1.4), t + U(r, .5, 1.2), -21); t += U(r, 1.8, 3.4); k += 1
    s = hp(ruido(L + 3, r, .4), 1800); y += lp(cierra(nivela(s, -36), L), 7000) * onda(L, r, 7, .1, 1); return y
@bu('rio', 16, 80)
def _(r, L): a = nivela(lee('sfx100v2_loop_water_01', 0, L + 3, .82), -22); b = nivela(lee('sfx100v2_loop_water_02', 0, L + 3, .95), -23); c = nivela(hp(lee('agua__loop_water_03', 0, L + 3, .8), 900), -29); return cierra(a, L) + cierra(b, L) * onda(L, r, 5, .5, 1) + cierra(c, L) * onda(L, r, 6, .3, 1)
@bu('fuego', 18)
def _(r, L):
    y = cierra(nivela(hp(lee('fireplace-sound-loop__fire', 0, L + 3), 55), -25), L); f = cierra(nivela(hp(lee('fire-1_0', 0, L + 3, .9), 260), -28), L); y = y + f * onda(L, r, 5, .4, 1)
    for _k in range(46): suma(y, fun(hp(tono(G('wood_cracking_0%d' % (int(r.integers(4)) + 1)), U(r, 1.2, 2.6)), 1300)[:int(U(r, .015, .08) * SR)], .0005, .02), U(r, 0, L), -20 - U(r, 0, 15))
    return y
@bu('lava', 20)
def _(r, L):
    y = cierra(nivela(lp(lee('underwater-or-space-engine-rumble__deep_rumble', 5, L + 3, .9), 300), -25), L) + cierra(nivela(hp(lee('fire-1_0', 0, L + 3, .5), 90), -27), L) * onda(L, r, 4, .5, 1)
    for k in range(20): suma(y, fun(lp(tono(G(serie(k, 'agua__slime_%02d' % (int(r.integers(1, 17))), 'agua__bubble_0%d' % (int(r.integers(1, 4))))), U(r, .28, .5)), 1500), .01, .2), U(r, 0, L), -14 - U(r, 0, 10))
    return y
@bu('carne', 16)
def _(r, L):
    y = cierra(nivela(lp(lee('underwater_or_space_engine_0', 5, L + 3, .6), 380), -26), L); n = 14
    for k in range(n): t = k * L / n; g = seno(74, 38, .26, 4) * np.hanning(int(.26 * SR)); suma(y, g, t, -11); suma(y, g, t + .24, -15)
    for k in range(13): suma(y, fun(lp(tono(G('agua__slime_%02d' % int(r.integers(1, 17))), U(r, .4, .75)), 2200), .02, .1), U(r, 0, L), -21 - U(r, 0, 10))
    return y
@bu('abismo', 26)
def _(r, L):
    y = cierra(nivela(lee('atmoseerie04', 0, L + 3, .7), -24), L) + cierra(nivela(lp(lee('wind5', 0, L + 3, .45), 900), -25), L) * onda(L, r, 3, .3, 1)
    for k in range(4): suma(y, lejos(al_reves(tono(G('GhostMoan0%d.wav' % serie(k, 2, 3, 1, 4)), U(r, .7, 1))), 4, 900), U(r, 0, L), -25)
    return y
@bu('cielo', 26)
def _(r, L):
    y = cierra(nivela(hp(lee('atmoseerie03', 0, L + 3, 1.0), 200), -26), L) + cierra(nivela(hp(lp(lee('wind1.wav', 20, L + 3, 1.3), 5000), 500), -30), L) * onda(L, r, 3, .2, 1)
    for k, m in enumerate((69, 76, 72, 81, 74, 64)): c = sala(coro(r, [m], 6.5, 'u', 4.6), 4.5, 1, 3200); suma(y, fun(c, 2, 3), k * L / 6 + U(r, -.6, .6), -29)
    return y
@bu('hondo_mar', 24)
def _(r, L):
    y = cierra(nivela(lp(lee('underwater_engine', 4, L + 3, .55), 420), -25), L) + cierra(nivela(lp(lee('atmosbasement', 0, L + 3, .7), 1500), -28), L)
    for k in range(5): suma(y, sala(lp(tono(G('tree_creak', U(r, 0, 2.5)), U(r, .32, .5)), 900), 3, -4, 1200)[:6 * SR], U(r, 0, L), -23 - U(r, 0, 5))
    for k in range(8): suma(y, sala(tono(G('bubble_0%d' % (k % 3 + 1)), U(r, .5, .9)), 2.4, -2, 1800), U(r, 0, L), -25 - U(r, 0, 8))
    return y
@bu('portal', 10)
def _(r, L):
    t = np.arange(int((L + 3) * SR)) / SR; q = sum(np.sin(2 * np.pi * f * t + r.random() * 6) * k * (1 + .35 * np.sin(2 * np.pi * v * t + r.random() * 6)) for f, k, v in ((55, 1, .4), (82.4, .7, .7), (110.6, .5, 1.1), (164.8, .22, .9), (220.9, .12, 1.7), (329.6, .07, 2.3))).astype(np.float32)
    y = cierra(nivela(q, -24), L) + cierra(nivela(bp(lee('wind2', 0, L + 3, 1.6), 500, 2600), -28), L) * onda(L, r, 5, .3, 1); y += cierra(nivela(lp(hp(al_reves(lee('fire-1_0', 0, L + 3, .6)), 300), 3000), -30), L); return y
@bu('fragua', 18)
def _(r, L):
    y = cierra(nivela(hp(lee('fireplace-sound-loop__fire', 6, L + 3, .72), 45), -23), L); f = nivela(lp(ruido(L + 3, r, 1.0), 1100), -27); T = L / 5; t = np.arange(int(L * SR)) / SR; return y + cierra(f, L) * (.15 + .85 * np.clip(np.sin(2 * np.pi * t / T), 0, 1) ** 1.5).astype(np.float32)
# ================================================================== lo suelto
@su('s_cuervo', 5, -19)
def _(r, i): return lejos(tono(G(serie(i, 'crow_caw', 'crow__crow_0', 'crow_caw', 'crow__crow_0', 'crow_caw')), serie(i, .86, .9, .96, 1.02, .78)), 1.4, 4200, -9)
@su('s_cuervos', 2, -21)
def _(r, i): return lejos(fun(tono(G('Crows.ogg', serie(i, 0, 4.3), serie(i, 4.4, 9.2)), .88), .3, 1.2), 1.6, 3400, -7)
@su('s_lobo', 4, -20)
def _(r, i):
    d = serie(i, 3.6, 2.9, 3.9, 3.2); n = int(d * SR); t = np.arange(n) / SR; f0 = serie(i, 318, 366, 286, 342); f = f0 * np.interp(t / d, [0, .12, .24, .62, .82, 1], [.72, 1.02, 1.32, 1.36, 1.2, .8]) * (1 + .008 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .6) / .8, 0, 1) + .004 * np.interp(t, np.linspace(0, d, 24), r.standard_normal(24)))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(k * ph) * g for k, g in ((1, 1), (2, .55), (3, .3), (4, .1), (5, .05))) * np.interp(t / d, [0, .1, .3, .7, 1], [0, .7, 1, .8, 0]); y = y.astype(np.float32) + bp(ruido(d, r), 500, 1700) * .05 * np.interp(t / d, [0, .2, 1], [0, 1, 0]).astype(np.float32); return lejos(y, 3.4, 1500, 1)
@su('s_campana_lejos', 3, -21)
def _(r, i): return lejos(campana(r, serie(i, 98, 87.3, 110), 4.6, 1.3), 4.2, 900, 2)[:int(7 * SR)]
@su('s_trueno_lejos', 4, -17)
def _(r, i): a = tono(G('rain-thunder', serie(i, 21.0, 22.6, 24.0, 21.6), 30), serie(i, .62, .7, .56, .8)); return fun(lp(sala(lp(a, 420), 3.6, 0, 500), 520), .25, 2.6)[:int(7.5 * SR)]
@su('s_gota', 8, -22)
def _(r, i): return sala(fun(hp(tono(G('bubble_0%d' % (i % 3 + 1)), U(r, 1.2, 2.6)), 500)[:int(.16 * SR)], .0008, .06), 2.6, -5, 4200, .03)[:int(2 * SR)]
@su('s_cadena', 5, -21)
def _(r, i): return lejos(tono(G('rpg80__chain_0%d' % (i % 3 + 1)), U(r, .62, .92)), 2.2, 3800, -6)
@su('s_piedritas', 6, -21)
def _(r, i): return lejos(tono(G('rock_falling_0%d' % serie(i, 2, 3, 5, 6, 8, 9)), U(r, .8, 1.15)), 1.9, 3600, -6)
@su('s_madera', 6, -21)
def _(r, i): return lejos(tono(G(serie(i, 'tree_creak', 'creak1', 'wood_squeak_01', 'creak3', 'wood_squeak_02', 'creak2')), serie(i, .7, .6, .62, .55, .7, .68))[:int(3.4 * SR)], 1.6, 2600, -7)
@su('s_gaviota', 6, -21)
def _(r, i): return lejos(tono(G(serie(i, 'Seagull%20Big%20Ambient%202', 'Seagull%20Ambient%205', 'Seagull%20Big%20Hit%202', 'Seagull%20Death%204', 'Seagull%20Ambient%203', 'Seagull%20Ambient%204')), U(r, .8, .98)), 1.6, 4400, -5)
@su('s_rana', 5, -21)
def _(r, i): return lejos(tono(G('mosquito-sounds__frog'), serie(i, .5, .62, .74, .56, .68)), 1.3, 2200, -7)
@su('s_ave', 5, -22)
def _(r, i): return lejos(tono(G(serie(i, 'mosquito-sounds__birdNight', 'mosquito-sounds__bird2', 'mosquito-sounds__bird.', 'mosquito-sounds__birdNight', 'mosquito-sounds__bird2')), serie(i, .7, .52, .5, .55, .66)), 2.0, 3600, -4)
@su('s_bicho', 4, -24)
def _(r, i): return lejos(fun(lee(serie(i, 'swamp-environment-audio__bug_1', 'swamp-environment-audio__bug_2', 'cicada_2', 'swamp-environment-audio__bug_1'), serie(i, 0, 0, 1, 2.5), 2.6, U(r, .8, 1)), .3, .8), .9, 7000, -12)
@su('s_grito', 4, -21)
def _(r, i): return lejos(tono(G(serie(i, 'humanYell2', 'screams_0', 'humanDeath1', 'humanYell4')), serie(i, .78, .74, .8, .7))[:int(2.6 * SR)], 3.8, 1100, 2)
@su('s_gemido', 5, -21)
def _(r, i): return lejos(tono(G('GhostMoan0%d.wav' % (i + 1)), serie(i, 1.15, 1.0, 1.2, 1.3, 1.1)), 3.4, 1300, 0)
@su('s_respiro', 3, -23)
def _(r, i): return sala(tono(G('ghostbreath'), serie(i, .8, .95, .7)), 1.6, -9, 3000)
@su('s_tambor', 4, -19)
def _(r, i):
    g = lambda f, d: fun(cae(seno(f * 1.7, f, d, 9) + bp(ruido(d, r), 120, 900) * .25, d * .28), .002, .1); s = serie(i, ((0, 0), (.42, -4), (.84, -7)), ((0, 0), (.28, -6), (.56, -2)), ((0, 0), (.6, -3)), ((0, 0), (.21, -7), (.42, -5), (.84, -1)))
    return lejos(mez(*[(g(U(r, 58, 66), .8), t, k) for t, k in s]), 2.6, 900, -3)
@su('s_hielo', 5, -20)
def _(r, i): return lejos(mez((tono(G(serie(i, 'rock_breaking_01', 'wood_cracking_03', 'rock_breaking_03', 'glass_falling_02', 'wood_cracking_01')), serie(i, .42, .4, .36, .4, .34)), 0, 0), (sub(90, 34, 1.1, .4), .02, -6)), 3.0, 2300, -4)
@su('s_burbuja', 5, -22)
def _(r, i): return fun(tono(G(serie(i, 'agua__bubble_01', 'agua__bubble_02', 'agua__bubble_03', 'agua__slime_09', 'agua__slime_16')), U(r, .4, .7)), .01, .1)
@su('s_hojas', 5, -23)
def _(r, i): return fun(tono(G('rustle%02d' % serie(i, 3, 7, 8, 13, 14)), U(r, .7, .95)), .08, .3)
@su('s_portazo', 4, -20)
def _(r, i): return lejos(tono(G(serie(i, 'metal_slam_01', 'cien1__slam_02', 'wood_slam_02', 'cien1__door_close_02')), serie(i, .6, .62, .66, .7)), 3.2, 1200, 0)
@su('s_martillo', 4, -21)
def _(r, i): h = lambda k, t: tono(G('metalmadera__hammer_0%d' % k), t); return lejos(mez((h(serie(i, 1, 2, 3, 4), .9), 0, 0), (h(serie(i, 2, 3, 4, 1), .94), serie(i, .7, .62, .75, .55), -2), (h(serie(i, 3, 1, 2, 3), .88), serie(i, 1.42, 1.3, 1.5, 1.1), -1)), 2.2, 2600, -3)
@su('s_coro', 3, -22)
def _(r, i): b = serie(i, 50, 48, 53); return lejos(coro(r, [b, b + 7, b + serie(i, 12, 15, 10)], 5.2, serie(i, 'o', 'u', 'o'), 4.6), 4.6, 1500, 2)[:int(8.5 * SR)]
@su('s_rafaga', 5, -21)
def _(r, i): d = serie(i, 3.4, 2.8, 4.0, 3.0, 3.6); x = lee(serie(i, 'wind1.wav', 'wind3', 'wind5', 'wind4', 'wind2'), U(r, 2, 40), d, U(r, 1.0, 1.7)); return fun(hp(x, 140) * np.sin(np.linspace(0, np.pi, len(x))) ** 1.4, .3, .8).astype(np.float32)
@su('s_chapuzon', 4, -21)
def _(r, i): return lejos(tono(G('agua__splash_%02d' % serie(i, 3, 7, 9, 13)), U(r, .7, .95)), 1.5, 2800, -7)
@su('s_ola', 4, -18)
def _(r, i): return fun(sala(tono(G(serie(i, 'wave_01_cc0-18363', 'wave_04_cc0-18363', 'wave_03_cc0-18363', 'wave_01_cc0-18363')), serie(i, .5, .56, .46, .62)), 1.2, -13, 2600), .3, 1.4)
@su('s_risa', 2, -23)
def _(r, i): return lejos(tono(al_reves(G('criaturas__weird_0%d' % serie(i, 2, 4))), .7), 3, 1500, 0)
def sub(a, b, d, k=.16): return fun(cae(seno(a, b, d), k), .002, .04)
# ================================================================== a disco
SAL = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../../public_prueba/mov/extra/audio'); WAV = '/tmp/requiem-pruebas/sonidos/ambientes/'
def wav(x, n):
    import wave; os.makedirs(WAV, exist_ok=True); w = wave.open(f'{WAV}{n}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def media(x): return 10 * np.log10(np.mean(_K2(x).astype(np.float64) ** 2) + 1e-12)
def _K2(x): return hp(pico(x, 2600, 3.5, 0.7), 60, 2)
def hbucle(id):
    f, L, k, niv = B[id]; y = np.asarray(f(azar(id), L), np.float32); y = hp(np.concatenate([y[-SR:], y]), 28)[SR:]; y = topa(y * db(niv - media(y)), -4); y = y * db(niv - media(y)); assert np.isfinite(y).all(), id
    z = np.concatenate([y, y[:int(COLA * SR)]]); wav(np.concatenate([y, y]), 'b_' + id); m = a_mp3(z, k); os.makedirs(SAL + '/bucles', exist_ok=True); open(f'{SAL}/bucles/{id}.mp3', 'wb').write(m); return id, L, len(m), round(float(np.abs(y).max()), 2), round(float(abs(y[0] - y[-1])), 3)
def hsuelto(id):
    f, n, niv = S[id]; out = []
    for i in range(n): x = listo(np.asarray(f(azar(f'{id}{i}'), i), np.float32), niv, fin=.25); wav(x, f'{id}_{i}'); out.append((a_mp3(x, 64), round(len(x) / SR, 3)))
    return id, out
if __name__ == '__main__':
    q = sys.argv[1].split(',') if len(sys.argv) > 1 else None; bs = [k for k in B if not q or k in q]; ss = [k for k in S if not q or k in q]
    with ProcessPoolExecutor(4) as p: HB, HS = list(p.map(hbucle, bs)), list(p.map(hsuelto, ss))
    for id, L, n, pk, sal in HB: print(f'{id:16s} {L:4.0f}s {n // 1024:4d} KB pico {pk} salto {sal}')
    for id, o in HS: print(f'{id:16s}', ' '.join(f'{d:.1f}s' for _, d in o))
    if not q:
        b = bytearray(); T = {}
        for id, o in HS:
            T[id] = [];
            for m, d in o: T[id].append([len(b), len(m), d]); b += m
        open(SAL + '/sueltos.bin', 'wb').write(b); json.dump({'v': 1, 'cola': COLA, 'b': {id: L for id, L, *_ in HB}, 's': T}, open(SAL + '/ambientes.json', 'w'), separators=(',', ':')); print('bucles', sum(n for _, _, n, *_ in HB) // 1024, 'KB  sueltos', len(b) // 1024, 'KB')
