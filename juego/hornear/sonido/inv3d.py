"""El inventario suena a lo que es (1 ene 2027): cada cosa a su materia (cuero, tela, hierro, malla, vidrio con líquido, pergamino, moneda, hueso, piedra, joya y madera), al tomarla, al soltarla y al
calzársela, tres versiones de cada una. Aparte: el golpe sordo de lo que no cabe, la losa que se corre y los cirios que prenden, la página que gira, el cincel de la línea de historia y la brasa que se aviva.
No baja nada: usa las tomas que el juego ya trae (el banco y el oro del 3D, CREDITOS.md) y lo demás se hace por código (golpes modales, roces, burbujas). Medido contra la pelea: queda unos 10 dB por debajo de un golpe.
  python juego/hornear/sonido/inv3d.py      escribe juego/acto1/sonido/inv.bin y juego/src/mundo3d/inv_banco.json (y los wav en $SAL si se pide)"""
import os, sys, json, subprocess, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
AQ = os.path.dirname(os.path.abspath(__file__)) + '/../../'; BA = AQ + 'public_prueba/mov/extra/audio/'
F = json.load(open(BA + 'banco.json'))['s']; O3 = json.load(open(AQ + 'src/mundo3d/oro_banco.json'))
@functools.lru_cache(200)
def toma(id, i):
    """Una toma que el juego ya trae, a pico 1 y desde su golpe."""
    g, L, f = (('acto1', O3[id], AQ + 'acto1/sonido/oro.bin') if id in O3 else (F[id][0], F[id][1], BA + F[id][0] + '.bin')); o, l, _ = L[i % len(L)]; b = open(f, 'rb').read()[o:o + l]
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=b, stdout=subprocess.PIPE, check=True).stdout, np.float32); q = np.abs(x) > np.abs(x).max() * .05; return (x[int(np.argmax(q)):] / (np.abs(x).max() + 1e-9)).copy()
U = lambda r, a, b: float(r.uniform(a, b))
def cruda(r, d): return r.standard_normal(int(d * SR)).astype(np.float32) / 3
def modal(r, fs, taus, d=None, amps=None, golpe=.35, br=6000):
    """Un cuerpo que suena al tocarlo: sus modos que se apagan, y el ruidito del toque."""
    d = d or max(taus) * 6; t = np.arange(int(d * SR)) / SR; y = np.zeros(len(t), np.float32)
    for k, f in enumerate(fs): y += ((amps[k] if amps else 1 / (1 + k * .6)) * np.sin(2 * np.pi * f * U(r, .985, 1.015) * t + U(r, 0, 6)) * np.exp(-t / taus[min(k, len(taus) - 1)])).astype(np.float32)
    n = lp(cruda(r, .006), br); y[:len(n)] += n * golpe * 3; return fun(y / (np.abs(y).max() + 1e-9), .0003, .01)
def ronda(r, d, n): # un vaivén al azar entre 0 y 1, con `n` cambios
    return np.clip(np.interp(np.linspace(0, n, int(d * SR)), np.arange(n + 1), r.uniform(0, 1, n + 1) ** 1.6), 0, 1).astype(np.float32)
def roce(r, d, a, b, n=18, sub=.25, baja=.5):
    """Algo que se frota: ruido en su franja, a tirones."""
    x = bp(cruda(r, d), a, b) * (.18 + ronda(r, d, n)); t = np.linspace(0, 1, len(x)); e = np.minimum(1, t / sub) * np.minimum(1, (1 - t) / baja); x = x * e.astype(np.float32); return x / (np.abs(x).max() + 1e-9)
def cruje(r, d, f0, f1, res=(620, 1380, 2350)):
    """El cuero que se estira: se pega y se suelta muchas veces por segundo."""
    n = int(d * SR); y = np.zeros(n, np.float32); t = 0.
    while t < d: y[min(n - 1, int(t * SR))] = U(r, .5, 1); f = f0 + (f1 - f0) * t / d; t += U(r, .7, 1.35) / f
    s = sum(bp(y, q * .9, q * 1.12) / (1 + k) for k, q in enumerate(res)); s = s * np.sin(np.linspace(0, np.pi, n)).astype(np.float32) ** .7; return (s / (np.abs(s).max() + 1e-9)).astype(np.float32)
def sordo(r, f=130, d=.10): return fun(mez((seno(f, f * .42, d), 0, 0), (lp(cruda(r, d * .7), f * 4) * 2.2, 0, -5)), .0006, d * .5)
def burbuja(r, f, d=.05): t = np.arange(int(d * SR)) / SR; return fun((np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * t / d)) / SR) * np.exp(-t / (d * .4))).astype(np.float32), .002, .012)
def chispas(r, d, n, a=1800, b=8200): # papelitos, brasitas: toquecitos sueltos
    y = np.zeros(int(d * SR), np.float32)
    for _ in range(n): i = int(U(r, 0, .98) * len(y)); m = int(U(r, .0006, .0035) * SR); q = cruda(r, .004)[:m] * np.linspace(1, 0, m); y[i:i + m] += q[:max(0, len(y) - i)] * U(r, .25, 1)
    y = bp(y, a, b); return y / (np.abs(y).max() + 1e-9)
def hebilla(r): return mez((modal(r, [1850, 2960, 4300], [.014, .010, .007], .07), 0, 0), (modal(r, [2250, 3500], [.012, .008], .06), U(r, .035, .055), -3))
# ---- cada materia: lo que suena al levantarla (0), al dejarla (1) y al ponérsela (2)
def cuero(r, i, e): return [[(roce(r, .22, 320, 2600, 15), 0, 0), (cruje(r, .16, 55, 120), .03, -6)], [(sordo(r, U(r, 125, 150)), 0, 0), (roce(r, .17, 260, 2100, 9, .05), 0, -4), (cruje(r, .12, 110, 60), .05, -11)], [(cruje(r, .24, 48, 130), 0, -1), (roce(r, .26, 380, 3000, 16), 0, -3), (hebilla(r), .235, -9)]][e]
def tela(r, i, e): return [[(roce(r, .21, 900, 6800, 12), 0, 0), (roce(r, .16, 300, 1200, 6), .02, -8)], [(roce(r, .18, 500, 4200, 7, .04), 0, 0), (sordo(r, 105, .08), 0, -6)], [(roce(r, .30, 800, 6200, 17), 0, 0), (roce(r, .14, 1500, 7800, 8, .1), .20, -4), (sordo(r, 95, .06), .27, -11)]][e]
def hierro(r, i, e):
    k = [1, .87, 1.12][i % 3]; c = lambda q=1, t=1: modal(r, [392 * k * q, 1046 * k * q, 1733 * k * q, 2611 * k * q, 3874 * k * q], [.085 * t, .065 * t, .05 * t, .035 * t, .025 * t], .34 * t)
    return [[(c(1.18, .9), 0, 0), (roce(r, .15, 2200, 7800, 20, .1), .0, -12), (hp(tono(corta(toma('golpe_metal', i), .18, .1), 1.25), 900), 0, -13)], [(sordo(r, 165, .12), 0, -1), (c(.82), .004, -2), (c(1.02, .6), U(r, .075, .10), -10), (lp(tono(corta(toma('golpe_metal', i + 3), .2, .1), .8), 3200), 0, -9)], [(roce(r, .20, 1700, 6500, 22), 0, -9), (c(1.05, .7), .13, 0), (hebilla(r), .20, -5), (sordo(r, 140, .09), .13, -5)]][e]
def malla(r, i, e):
    n, d = [(20, .26), (26, .24), (30, .34)][e]; c = [(modal(r, [U(r, 2600, 5200), U(r, 5600, 8200)], [U(r, .010, .022), .008], .09, golpe=.15), d * (U(r, 0, 1) ** ([1, 1.9, .9][e])), -U(r, 2, 15)) for _ in range(n)]
    return c + [(roce(r, d, 2600, 8800, 24, .1), 0, -11)] + ([(sordo(r, 140), 0, 0)] if e == 1 else [(hebilla(r), d * .9, -4), (roce(r, .2, 400, 2200, 9), 0, -8)] if e == 2 else [])
def vidrio(r, i, e):
    k = [1, 1.13, .9][i % 3]; c = lambda g=1: modal(r, [1980 * k * g, 3460 * k * g, 5230 * k * g], [.075, .05, .03], .30, golpe=.2); ag = lambda t, n: [(burbuja(r, U(r, 420, 980), U(r, .035, .06)), t + q * U(r, .045, .07), -5 - q * 1.5) for q in range(n)]
    return [[(c(1.1), 0, -2), *ag(.05, 3)], [(c(.94), 0, -1), (sordo(r, 150, .07), 0, -3), *ag(.06, 4)], [(c(1.04), 0, -3), (roce(r, .14, 400, 2400, 8), .02, -6), *ag(.07, 3)]][e]
def pergamino(r, i, e):
    p = hp(corta(toma('libro_pagina', i + e), [.26, .22, .30][e], .12), 500); return [[(p, 0, -2), (chispas(r, .22, 34), 0, -3)], [(chispas(r, .16, 22, 1400, 7000), 0, -2), (sordo(r, 120, .06), 0, -5), (p, 0, -7)], [(p, 0, 0), (chispas(r, .28, 46), 0, -4)]][e]
def moneda(r, i, e): return [[(corta(toma('oro3_junta', i), .30, .12), 0, 0)], [(corta(toma('oro3_cae', i), .46, .2), 0, 0), (sordo(r, 130, .07), 0, -6)], [(corta(toma('oro3_junta', i + 3), .30, .12), 0, 0)]][e]
def hueso(r, i, e):
    k = [1, 1.16, .88][i % 3]; c = lambda g=1: modal(r, [760 * k * g, 1590 * k * g, 2430 * k * g], [.026, .018, .012], .12, golpe=.5, br=3800); return [[(c(1.1), 0, 0), (c(1.32), U(r, .05, .08), -5)], [(c(.9), 0, 0), (sordo(r, 150, .07), 0, -4), (c(1.12), U(r, .06, .09), -7), (c(1.3), U(r, .12, .15), -13)], [(c(), 0, -2), (roce(r, .2, 500, 2600, 10), .0, -6), (c(1.2), .17, 0)]][e]
def piedra(r, i, e):
    k = [1, .9, 1.1][i % 3]; c = lambda g=1: modal(r, [330 * k * g, 905 * k * g, 1720 * k * g], [.022, .015, .010], .11, golpe=.9, br=2600); return [[(c(1.1), 0, 0), (roce(r, .17, 250, 1900, 16), .0, -5)], [(sordo(r, 118, .13), 0, 0), (c(.9), 0, -3), (roce(r, .12, 200, 1500, 9, .05), .02, -9)], [(c(1.05), 0, -1), (roce(r, .22, 300, 2400, 18), 0, -5), (hebilla(r), .2, -8)]][e]
def joya(r, i, e):
    k = [1, 1.12, .93][i % 3]; c = lambda g=1, t=1: modal(r, [2950 * k * g, 4730 * k * g, 7120 * k * g, 9400 * k * g], [.16 * t, .11 * t, .07 * t, .04 * t], .55 * t, golpe=.12); return [[(c(1.06, .8), 0, 0), (c(1.33, .4), U(r, .03, .05), -9)], [(c(.95, .7), 0, -2), (sordo(r, 160, .06), 0, -4), (c(1.2, .3), U(r, .05, .07), -11)], [(c(1.0), .05, 0), (roce(r, .12, 600, 3200, 8), 0, -8), (c(1.5, .5), .10, -8)]][e]
def madera(r, i, e):
    k = [1, 1.14, .88][i % 3]; c = lambda g=1: modal(r, [286 * k * g, 612 * k * g, 1015 * k * g, 1540 * k * g], [.045, .032, .022, .015], .22, golpe=.55, br=3200); return [[(c(1.12), 0, 0), (roce(r, .14, 500, 3000, 9), 0, -8)], [(c(.86), 0, 0), (sordo(r, 125, .09), 0, -4), (c(1.05), U(r, .07, .10), -9)], [(roce(r, .18, 400, 2600, 12), 0, -4), (c(1.0), .13, 0), (lp(corta(toma('p_madera', i), .15, .08), 2600), .13, -9)]][e]
def losa(r, d, g=1.0): # piedra que se corre sobre piedra: gruñe a tirones, con arenilla
    x = lp(roce(r, d, 60, 620 * g, int(26 * d / .3), .12, .25), 900); return mez((x, 0, 0), (roce(r, d, 900, 3600, int(40 * d / .3), .15, .3), 0, -13), (chispas(r, d, int(50 * d), 1200, 5200), 0, -14))
def prende(r, k=1.0): d = .17; x = bp(cruda(r, d), 260 * k, 2100 * k); t = np.linspace(0, 1, len(x)); x = x * (np.minimum(1, t / .12) * np.exp(-t * 3.4)).astype(np.float32); return mez((x / (np.abs(x).max() + 1e-9), 0, 0), (chispas(r, d, 5, 2200, 7200), .01, -9))
def no(r, i): return mez((sordo(r, [98, 88, 108][i], .17), 0, 0), (sordo(r, [66, 60, 72][i], .14), .012, -3), (lp(roce(r, .12, 180, 900, 6, .05), 700), .0, -9))
def abre(r, i): return sala(mez((losa(r, .30, [1, .9, 1.1][i]), 0, 0), (sordo(r, [92, 84, 99][i], .16), .27, 1), (prende(r, 1), .10, -7), (prende(r, 1.2), .19, -9), (prende(r, .85), .29, -9)), .8, -17, 2600)
def cierra(r, i): return sala(mez((losa(r, .16, [1.1, 1, 1.2][i]), 0, -2), (sordo(r, [104, 96, 112][i], .13), .14, 1), (lp(prende(r, .7), 1200), .05, -12)), .5, -19, 2200)
def pagina(r, i): return sala(mez((losa(r, .26, [1.15, 1, 1.05][i]), 0, 0), (sordo(r, [100, 92, 110][i], .12), .235, -1), (prende(r, 1.1), .24, -8), (prende(r, .9), .33, -11)), .6, -18, 2400)
def graba(r, i):
    c, t = [], 0.
    while t < 1.15: c.append((modal(r, [U(r, 1500, 2300), U(r, 3000, 4400)], [.010, .006], .05, golpe=1.2, br=5200), t, -U(r, 0, 7))); t += U(r, .055, .15)
    return sala(mez(*c, (roce(r, 1.2, 500, 2600, 44, .1, .3), 0, -10), *[(burbuja(r, U(r, 170, 330), .09), U(r, .35, 1.3), -11) for _ in range(6)], (seno(52, 48, 1.3) * np.sin(np.linspace(0, np.pi, int(1.3 * SR))).astype(np.float32), 0, -12)), 1.1, -15, 2600)
def brasa(r, i): d = .9; x = lp(cruda(r, d), [760, 640][i]); t = np.linspace(0, 1, len(x)); x = x * (np.sin(np.pi * np.minimum(1, t * 1.25) ** .6) ** 1.4).astype(np.float32); return sala(mez((x / np.abs(x).max(), 0, 0), (chispas(r, .8, 16, 1700, 6400), .08, -8), (seno(74, 46, .6), .05, -4)), .9, -15, 2200)
MAT = dict(cuero=cuero, tela=tela, hierro=hierro, malla=malla, vidrio=vidrio, pergamino=pergamino, moneda=moneda, hueso=hueso, piedra=piedra, joya=joya, madera=madera); EV = ('toma', 'suelta', 'calza')
def mp3(x, kb=72): # (sin etiquetas: el juego corta el archivo por dónde empieza cada uno)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True); return p.stdout
if __name__ == '__main__':
    B, b, SAL, med = {}, bytearray(), os.environ.get('SAL'), {}
    def mete(id, x):
        global b
        q = mp3(x); B.setdefault(id, []).append([len(b), len(q), round(len(x) / SR, 3)]); b += q; med.setdefault(id, []).append(fuerza(x))
        if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/{id}_{len(B[id])}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    NV = dict(toma=-27, suelta=-24.5, calza=-23.5); AJ = dict(tela=-1.5, pergamino=-1.5, joya=-3, vidrio=-1.5, malla=-.5, moneda=-1)
    for m, f in MAT.items():
        for e, ev in enumerate(EV):
            for i in range(3): r = azar(f'{m}{ev}{i}'); mete(f'inv3_{ev}_{m}', listo(mez(*f(r, i, e)), NV[ev] + AJ.get(m, 0), fin=.03))
    for id, f, n, nv in (('no', no, 3, -22), ('abre', abre, 3, -21.5), ('cierra', cierra, 3, -24), ('pagina', pagina, 3, -22.5), ('graba', graba, 3, -25), ('brasa', brasa, 2, -21.5)):
        for i in range(n): mete('inv3_' + id, listo(f(azar(f'{id}{i}'), i), nv, fin=.08))
    open(AQ + 'acto1/sonido/inv.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/inv_banco.json', 'w'), separators=(',', ':'))
    pelea = {k: float(np.mean([fuerza(toma(k, i) * 1.0) for i in range(len(F[k][1]))])) for k in ('golpe_carne', 'golpe_metal', 'tajo')}; print(len(b) // 1024, 'KB', sum(len(v) for v in B.values()), 'tomas', len(B), 'sonidos'); print('fuerza (dB con oído):', {k: round(float(np.mean(v)), 1) for k, v in med.items() if 'cuero' in k or 'hierro' in k or k.count('_') == 1}); print('pelea a pico 1:', {k: round(v, 1) for k, v in pelea.items()})
    import itertools
    def dif(a, c): n = min(len(a), len(c)); A, C = (np.abs(np.fft.rfft(q[:n] * np.hanning(n))) for q in (a, c)); return 1 - float((A * C).sum() / np.sqrt((A ** 2).sum() * (C ** 2).sum()))
