"""Hablar, viajar y los encargos clavados (1 ene 2027): la tira de pergamino que se roza, se toma y se guarda enrollada, la pluma que firma, el lacre de Odrán que se parte, la llama que corre por el brazo del candelabro, el hierro y el clavo. No baja
nada: el papel es el del libro del juego (CREDITOS.md) y lo demás se hace por código, con las mismas piezas del inventario (inv3d.py) y medido contra la pelea.
  python juego/hornear/sonido/charla3d.py      escribe juego/acto1/sonido/cha.bin y juego/src/mundo3d/cha_banco.json (y los wav en $SAL si se pide)"""
from inv3d import *
def env(x, a, c=1.0): t = np.linspace(0, 1, len(x)); return (x * (np.minimum(1, t / a) * np.maximum(0, 1 - t) ** c)).astype(np.float32)
def uno(x): return x / (np.abs(x).max() + 1e-9)
def papel(r, i, d=.20, a=500): return uno(env(hp(corta(toma('libro_pagina', i), d, .10), a), .10, .9))
def abre(r, i): return sala(mez((prende(r, [1.0, .9][i]), 0, -2), (papel(r, i, .26), .09, -3), (papel(r, i + 2, .18, 900), .19, -8), (chispas(r, .5, 9, 2100, 7000), .05, -12)), .6, -18, 2600)
def roza(r, i): return mez((papel(r, i, .085 + .01 * i, 1200), 0, 0), (chispas(r, .07, 8, 2400, 7600), 0, -5))
def toma_(r, i): return mez((papel(r, i, .15, 700), 0, 0), (chispas(r, .15, 20, 1500, 7200), 0, -4), (sordo(r, [150, 138, 162][i], .05), .004, -8))
def guarda(r, i): # se enrolla (tres vueltas de papel, cada vez más juntas) y entra en la bolsa
    return sala(mez((papel(r, i, .16, 600), 0, -1), (papel(r, i + 1, .12, 800), .09, -3), (papel(r, i + 3, .10, 1000), .16, -5), (roce(r, .16, 260, 2000, 8, .05), .25, -4), (sordo(r, [118, 108][i], .09), .33, -2)), .5, -20, 2300)
def pluma(r, i): # la punta rasca: la inicial, los trazos del nombre y el rasgo largo que vuelve
    y = np.zeros(int(.86 * SR), np.float32); t0 = .02
    for d, f, g in [(.13, 3300, 1)] + [(U(r, .035, .06), U(r, 2900, 4300), U(r, .5, .85)) for _ in range(6)] + [(.19, 3000, .95)]:
        x = bp(cruda(r, d), f * .72, f * 1.5); t = np.linspace(0, 1, len(x)); x = x * (np.sin(np.pi * t ** .7) ** .8 * (.62 + .38 * ronda(r, d, max(3, int(d * 60))))).astype(np.float32); a = int(t0 * SR); n = min(len(x), len(y) - a); y[a:a + n] += uno(x)[:n] * g; t0 += d + U(r, .008, .026)
    return mez((uno(y), 0, 0), (uno(lp(np.abs(y) * cruda(r, .86)[:len(y)], 700)), 0, -12))
def lacre(r, i): # cera dura que se parte: el chasquido, las dos mitades y las migas
    return sala(mez((modal(r, [[1350, 2480, 3900], [1210, 2290, 3650]][i], [.010, .007, .005], .06, golpe=.8), 0, 0), (uno(env(bp(cruda(r, .030), 900, 5200), .03, 2)), 0, -2), (sordo(r, [176, 160][i], .06), .002, -5), (modal(r, [1900, 3300], [.006, .005], .04), .052, -7), (chispas(r, .34, 15, 1300, 6200), .05, -6)), .4, -20, 3000)
def corre(r, i): # la llama que se va por el hierro: aire que sube, chisporroteo, y prende al llegar
    d = .46; n = int(d * SR); x = cruda(r, d); t = np.linspace(0, 1, n); a, b, c = bp(x, 260, 760), bp(x, 620, 1700), bp(x, 1400, 3600); y = (uno(a) * (1 - t) + uno(b) * np.sin(np.pi * np.minimum(1, t * 1.1)) + uno(c) * t ** 2 * .7) * np.sin(np.pi * np.minimum(1, .06 + t * .94)) ** .7
    return sala(mez((uno(y.astype(np.float32)), 0, 0), (chispas(r, d, 20, 1700, 7200), .03, -7), (modal(r, [[612, 1490, 2710], [574, 1410, 2560]][i], [.20, .13, .08], .5, golpe=.1), .05, -17), (prende(r, [1.1, 1.0][i]), .40, 0), (uno(env(lp(cruda(r, .5), 620), .06, 1.8)), .42, -4)), .8, -17, 2800)
def mecha(r, i): return sala(mez((prende(r, [1.15, 1, .9][i]), 0, 0), (uno(env(lp(cruda(r, .36), 640), .08, 2.2)), .02, -6), (chispas(r, .35, 7, 2200, 7200), .04, -10)), .5, -18, 2600)
def fierro(r, i): return sala(mez((modal(r, [[486, 1180, 2140, 3350], [452, 1120, 2010, 3190], [518, 1240, 2260, 3480]][i], [.24, .17, .10, .06], .6, amps=[1, .6, .35, .2], golpe=.25), 0, 0), (sordo(r, [190, 176, 204][i], .05), 0, -4)), .6, -18, 2600)
def clavo(r, i): return mez((modal(r, [[1420, 2630, 4100], [1310, 2480, 3900], [1530, 2800, 4300]][i], [.022, .014, .008], .09, golpe=.5), 0, -3), (sordo(r, [212, 198, 226][i], .07), 0, 0), (uno(env(lp(cruda(r, .05), 1400), .05, 2)), 0, -7))
if __name__ == '__main__':
    B, b, SAL, med = {}, bytearray(), os.environ.get('SAL'), {}
    for id, f, n, nv in (('abre', abre, 2, -24.5), ('roza', roza, 3, -31), ('toma', toma_, 3, -26), ('guarda', guarda, 2, -25), ('pluma', pluma, 2, -25), ('lacre', lacre, 2, -21), ('corre', corre, 2, -22), ('mecha', mecha, 3, -25.5), ('hierro', fierro, 3, -28), ('clavo', clavo, 3, -25.5)):
        for i in range(n):
            x = listo(f(azar(f'cha{id}{i}'), i), nv, fin=.06); q = mp3(x); B.setdefault('cha3_' + id, []).append([len(b), len(q), round(len(x) / SR, 3)]); b += q; med.setdefault(id, []).append(fuerza(x))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/cha3_{id}_{i}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/cha.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/cha_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', sum(len(v) for v in B.values()), 'tomas'); print('fuerza (dB con oído):', {k: round(float(np.mean(v)), 1) for k, v in med.items()}); print('segundos:', {k: [q[2] for q in v] for k, v in B.items()})
