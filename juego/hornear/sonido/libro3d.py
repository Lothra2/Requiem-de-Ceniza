"""El Libro de Odrán y el relicario (1 ene 2027): el broche que salta y la tapa que se abre, el lomo que cruje, la hoja de pergamino que se levanta, la que roza el dedo y la que cae con su peso, el taco que se hojea, la cinta de seda, la pluma que
escribe; y la cajita de plata: su tapa, lo que entra, el metal que se funde (silba, borbotea, se junta) y lo que sale enfriándose. No baja nada: el papel es el del libro del juego (CREDITOS.md) y lo demás se hace por código, con las mismas
piezas del inventario (inv3d.py) y medido contra la pelea.
  python juego/hornear/sonido/libro3d.py      escribe juego/acto1/sonido/lib.bin y juego/src/mundo3d/lib_banco.json (y los wav en $SAL si se pide)"""
from inv3d import *
def env(x, a, c=1.0): t = np.linspace(0, 1, len(x)); return (x * (np.minimum(1, t / a) * np.maximum(0, 1 - t) ** c)).astype(np.float32)
def uno(x): return x / (np.abs(x).max() + 1e-9)
def papel(r, i, d=.20, a=500): return uno(env(hp(corta(toma('libro_pagina', i), d, .10), a), .10, .9))
def aire(r, d, a, b, pico=.5): # lo que empuja una hoja grande: viento corto que sube y baja
    x = bp(cruda(r, d), a, b); t = np.linspace(0, 1, len(x)); return uno((x * np.exp(-((t - pico) / .24) ** 2)).astype(np.float32))
def broche(r, i): # las dos correas: el hierro que suelta el clavito, el cuero que afloja, y la tapa que se levanta
    return sala(mez((modal(r, [1460, 2710, 4300], [.020, .013, .008], .09, golpe=.5), 0, -2), (modal(r, [1620, 2980, 4620], [.018, .012, .007], .08, golpe=.5), .075, -4), (sordo(r, 190, .05), .004, -6), (cruje(r, .26, 46, 120), .09, -5), (roce(r, .24, 260, 1900, 10), .12, -7), (aire(r, .34, 140, 900), .14, -6), (sordo(r, 92, .15), .40, -3), (papel(r, 1, .24, 400), .30, -7)), .6, -17, 2600)
def cierra(r, i): # las hojas que vuelven, la tapa que cae y el broche que muerde
    return sala(mez((papel(r, 2, .17, 600), 0, -6), (aire(r, .20, 150, 1000), .0, -7), (sordo(r, 84, .20), .145, 0), (uno(env(lp(cruda(r, .09), 900), .03, 2)), .145, -4), (cruje(r, .10, 110, 60), .17, -11), (modal(r, [1390, 2600, 4180], [.022, .014, .008], .10, golpe=.5), .23, -6)), .55, -16, 2200)
def lomo(r, i): # el lomo viejo: crujidos sueltos, madera y cola seca
    y = [(cruje(r, .34, [30, 24][i], [74, 58][i], (380, 860, 1540)), 0, 0)]
    for _ in range(4): y.append((modal(r, [U(r, 520, 760), U(r, 1180, 1700)], [.012, .008], .05, golpe=.7), U(r, .02, .32), -U(r, 5, 12)))
    return sala(mez(*y), .5, -19, 2200)
def hoja(r, i): # se levanta y pasa: el roce del pergamino, el aire, y el doblez que suena a cuero fino
    return sala(mez((papel(r, i, .30, 420), 0, 0), (roce(r, .24, 700, 4200, 12, .2), .02, -7), (aire(r, .34, 170, 1100, .55), .05, -5), (chispas(r, .28, [26, 20, 32][i % 3], 1300, 6200), .02, -6), (sordo(r, [150, 138, 162][i % 3], .05), .01, -12)), .35, -21, 2600)
def roza(r, i): return mez((papel(r, i, .10 + .012 * i, 1000), 0, 0), (chispas(r, .09, 10, 2000, 7200), 0, -5))
def cae(r, i): # se apoya: un golpe de aire apretado entre dos hojas
    return sala(mez((uno(env(lp(cruda(r, .11), 760), .10, 1.6)), 0, 0), (sordo(r, [112, 100, 122][i], .09), .012, -2), (papel(r, i + 1, .12, 900), .0, -8), (chispas(r, .10, 9, 1500, 6000), .02, -10)), .4, -21, 1900)
def taco(r, i): # muchas seguidas: cada una más rápida, y el golpe del final
    y, t = [], 0.
    for k in range(7): y.append((papel(r, k, .13, 700 + 60 * k), t, -3 - (k % 2) * 2)); y.append((uno(env(lp(cruda(r, .05), 900), .1, 2)), t + .03, -9)); t += .068 - .004 * k
    return sala(mez(*y, (aire(r, .46, 200, 1200), 0, -6), (sordo(r, 104, .12), t + .05, -4)), .45, -19, 2400)
def cinta(r, i): return mez((roce(r, .13, 1800, 7200, 7, .15), 0, 0), (papel(r, i + 2, .07, 1600), .05, -8))
def pluma(r, i): # un trazo: la punta que rasca y el papel que la aguanta
    d = [.070, .095, .055][i]; x = bp(cruda(r, d), [2700, 2400, 3100][i], 6200); t = np.linspace(0, 1, len(x)); return uno((x * np.sin(np.pi * t ** .6) ** .8 * (.5 + .5 * ronda(r, d, 6))).astype(np.float32))
PLATA = [1180, 2390, 3710, 5260, 6900]
def tapa(r, i): # la bisagra chiquita y la tapa de plata que se echa atrás
    return sala(mez((cruje(r, .18, 90, 210, (1500, 2700, 3900)), 0, -9), (modal(r, [q * .96 for q in PLATA], [.16, .11, .08, .05, .03], .6, golpe=.25), .17, 0), (sordo(r, 210, .05), .17, -7), (modal(r, [q * 1.02 for q in PLATA], [.06, .04, .03], .25, golpe=.2), .235, -9)), .5, -17, 3200)
def entra(r, i): return sala(mez((modal(r, [q * [1, 1.07, .94][i] for q in PLATA], [.09, .07, .05, .03, .02], .35, golpe=.3), 0, 0), (sordo(r, [180, 168, 196][i], .06), .002, -4)), .4, -19, 3200)
def funde(r, i): # el calor que sube, lo que cede, el borboteo que se junta y el golpe de luz
    d = 1.0; n = int(d * SR); x = cruda(r, d); t = np.linspace(0, 1, n); s = uno(bp(x, 2600, 8200)) * np.exp(-((t - .30) / .22) ** 2) + uno(bp(x, 500, 1900)) * np.exp(-((t - .58) / .24) ** 2) * .9 + uno(lp(x, 240)) * np.minimum(1, t / .7) ** 2 * np.minimum(1, (1 - t) / .2)
    b = [(burbuja(r, U(r, 150, 520) * (1 - .25 * q / 22), U(r, .05, .10)), .22 + .58 * (q / 22) ** .8 + U(r, 0, .02), -3 - U(r, 0, 7)) for q in range(22)]
    return sala(mez((uno(s.astype(np.float32)), 0, 0), *b, (chispas(r, .8, 40, 1800, 8200), .1, -8), (modal(r, [q * .5 for q in PLATA], [.5, .35, .25, .15, .1], 1.1, golpe=.05), .70, -6), (sordo(r, 66, .30), .70, -1), (uno(env(bp(cruda(r, .5), 700, 5200), .04, 2.2)), .70, -5)), .8, -15, 3000)
def sale(r, i): # lo nuevo, que se enfría: la campanita de la plata, el vapor y el metal que encoge
    return sala(mez((modal(r, [q * .75 for q in PLATA], [.55, .38, .26, .17, .1], 1.2, golpe=.1), 0, 0), (uno(env(hp(cruda(r, .55), 3200), .10, 1.8)), .02, -9), *[(modal(r, [U(r, 2600, 4800), U(r, 5200, 7600)], [.010, .006], .04, golpe=.4), .18 + U(r, 0, .5), -14 - U(r, 0, 6)) for _ in range(6)]), .8, -15, 3200)
if __name__ == '__main__':
    B, b, SAL, med = {}, bytearray(), os.environ.get('SAL'), {}
    for id, f, n, nv in (('broche', broche, 1, -22), ('cierra', cierra, 1, -21), ('lomo', lomo, 2, -27), ('hoja', hoja, 3, -24), ('roza', roza, 3, -30), ('cae', cae, 3, -27), ('taco', taco, 1, -23), ('cinta', cinta, 2, -31), ('pluma', pluma, 3, -33), ('tapa', tapa, 1, -24), ('entra', entra, 3, -25), ('funde', funde, 1, -19), ('sale', sale, 1, -22)):
        for i in range(n):
            x = listo(f(azar(f'lib{id}{i}'), i), nv, fin=.06); q = mp3(x); B.setdefault('lib3_' + id, []).append([len(b), len(q), round(len(x) / SR, 3)]); b += q; med.setdefault(id, []).append(fuerza(x))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/lib3_{id}_{i}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/lib.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/lib_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', sum(len(v) for v in B.values()), 'tomas'); print('fuerza (dB con oído):', {k: round(float(np.mean(v)), 1) for k, v in med.items()}); print('segundos:', {k: [q[2] for q in v] for k, v in B.items()})
