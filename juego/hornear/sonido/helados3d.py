"""Los sonidos de los que viven en la montaña (gestos_picos.ts): el escarchado, el bandido de la nieve, la Vieja y el oso. El escarchado no tiene voz ni aire: lo que se oye es su ropa tiesa, las rodillas que crujen y, cuando llama, el viento que le pasa por las manos. Al romperse suena, una sola vez, el cencerro que llevaba helado en el cinto.
    python juego/hornear/sonido/helados3d.py      deja acto1/sonido/he.bin y src/mundo3d/he_banco.json.   SAL=<carpeta> guarda además cada uno en wav."""
from picos3d import *
def tt(d): return np.linspace(0, 1, int(d * SR))
def cruje(r, i): # lana helada que se dobla: placas finas que ceden una detrás de otra
    return sala(mez((cristales(r, .30, 34, 900, 4600, 1.6, 2.0).astype(np.float32), 0, -2), (modal(r, [U(r, 300, 420), U(r, 820, 1100)], [.020, .010], .10, golpe=.7), U(r, .01, .05), -5), (modal(r, [U(r, 260, 380), U(r, 700, 980)], [.022, .010], .10, golpe=.7), U(r, .12, .19), -8)), .6, -20, 2600)
def llama(r, i): # no es una voz: el viento que sopla por el hueco de las manos, dos notas que bajan
    d = 1.7; t = tt(d); f = np.interp(t, [0, .16, .44, .52, .95, 1], [300, 372, 366, 288, 276, 262]) * (1 if i == 0 else .84); ph = 2 * np.pi * np.cumsum(f) / SR; au = bp(cruda(r, d), 210, 950); q = (np.sin(ph) * .34 + np.sin(ph * 2.01) * .07) * (1 + .5 * uno(lp(cruda(r, d), 22))); e = np.interp(t, [0, .10, .40, .47, .56, .86, 1], [0, 1, .75, .15, .85, .45, 0]); return sala(((q + .75 * uno(au)) * e).astype(np.float32), 2.6, -9, 1500, .05)
def mece(r, i): # la misma nota, casi nada: lo que tararea alguien que ya no tiene aire
    d = 2.1; t = tt(d); f = np.interp(t, [0, .3, .5, .8, 1], [196, 233, 220, 175, 174]); ph = 2 * np.pi * np.cumsum(f) / SR; return sala(((np.sin(ph) * .25 + .6 * uno(bp(cruda(r, d), 160, 620))) * np.sin(np.pi * t) ** 1.3).astype(np.float32), 2.0, -11, 1100, .03)
def agarra(r, i): # dos manos duras que se cierran sobre tela
    return sala(mez((sordo(r, U(r, 120, 150), .12), 0, 0), (sordo(r, U(r, 105, 130), .12), U(r, .03, .05), -2), (uno(env(bp(cruda(r, .22), 500, 2600), .06, 1.8)).astype(np.float32), .01, -7), (cristales(r, .22, 20, 1200, 5200).astype(np.float32), .03, -8)), .5, -20, 2400)
def quiebra(r, i): # la costra entera: un golpe seco, la raja, las placas que caen, y una campana de vaca que por fin suena
    b = [U(r, 408, 418), U(r, 1010, 1040), U(r, 1690, 1760), U(r, 2480, 2560)]; c = (modal(r, b, [.34, .20, .12, .07], 1.1, [1, .6, .4, .25], golpe=.5) if i == 0 else modal(r, [x * .89 for x in b], [.30, .18, .10, .06], 1.0, [1, .6, .4, .25], golpe=.5)); return sala(mez((modal(r, [620, 1480, 2900], [.03, .016, .008], .12, golpe=.9), 0, 0), (sordo(r, 90, .20), 0, -3), (cristales(r, .9, 150, 1300, 8200, 1.0, 3.4).astype(np.float32), .01, -1), (cristales(r, .7, 40, 700, 3200, 1.4, 2.4).astype(np.float32), .12, -6), (c, .62, -10)), 1.1, -14, 3200, .02)
def sienta(r, i): # alguien cansado que se deja caer en la nieve
    d = .6; e = np.minimum(1, tt(d) / .12) * (1 - tt(d)) ** 1.4; return sala(mez((sordo(r, 78, .22), 0, 0), (uno(bp(cruda(r, d), 240, 1500) * e).astype(np.float32), .01, -3), (cristales(r, d, 60, 1100, 4800, 1.2, 2.6).astype(np.float32), .02, -9)), .6, -20, 1900)
def sale(r, i): # la nieve que se abre y cae de los hombros
    d = .95; t = tt(d); return sala(mez((uno(lp(cruda(r, d), 420) * np.minimum(1, t / .1) * (1 - t) ** 1.2).astype(np.float32), 0, 0), (cristales(r, d, 120, 1000, 6000, 1.0, 2.4).astype(np.float32), .03, -5), (uno(bp(cruda(r, d), 900, 5200) * np.sin(np.pi * t) ** 2).astype(np.float32), .1, -12)), .8, -18, 2200)
def palpa(r, i): return sala(mez((sordo(r, U(r, 130, 160), .08), 0, -2), (cristales(r, .16, 22, 1300, 5200).astype(np.float32), .01, -3)), .4, -22, 2200)
def arrastra(r, i): d = .5; t = tt(d); return sala(mez((uno(bp(cruda(r, d), 300, 2100) * np.sin(np.pi * t) ** 1.2 * (.5 + .5 * np.sign(np.sin(2 * np.pi * 21 * t)) * .6)).astype(np.float32), 0, 0), (cristales(r, d, 40, 1200, 4800, 1.5, 1.6).astype(np.float32), 0, -8)), .5, -20, 1900)
def raqueta(r, i): d = .26; t = tt(d); return sala(mez((sordo(r, U(r, 96, 116), .12), 0, -1), (uno(bp(cruda(r, d), 600, 3000) * (1 - t) ** 2).astype(np.float32), 0, -6), (modal(r, [U(r, 520, 640), U(r, 1200, 1500)], [.02, .01], .08, golpe=.6), .015, -9)), .4, -21, 2200)
def silba(r, i): d = .24; t = tt(d); return sala(uno(bp(cruda(r, d), 900, 5200) * np.sin(np.pi * t ** .7) ** 3).astype(np.float32), .35, -22, 4200)
def sacude(r, i): # las orejas que baten, el cuero que golpea y el plomo del arnés
    c = []; n = 15
    for k in range(n): a = .05 + k * .092 + U(r, -.008, .008); g = -3 - 9 * abs(k / (n - 1) - .42); c += [(uno(env(bp(cruda(r, .06), 420, 2600), .1, 1.4)).astype(np.float32), a, g), (sordo(r, U(r, 150, 210), .05), a + .01, g - 3)] + ([(modal(r, [U(r, 1900, 2300), U(r, 3600, 4300)], [.03, .014], .10, golpe=.3), a + .02, g - 11)] if k % 2 else [])
    return sala(mez(*c), .5, -20, 3000)
def aire(r, d, a, b, e, mo=0.0): t = tt(d); x = bp(cruda(r, d), a, b) * (1 + mo * np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(27, 19, len(t))) / SR))); return uno(x * np.interp(t, *e)).astype(np.float32)
def ronca(r, i): return sala(mez((aire(r, 1.9, 60, 340, ([0, .2, .7, 1], [0, .8, 1, 0]), .7), 0, 0), (aire(r, 1.9, 240, 900, ([0, .2, .7, 1], [0, .6, .8, 0]), .5), 0, -9)), 1.4, -14, 1200, .02)
def suspira(r, i): return sala(mez((aire(r, 1.5, 90, 520, ([0, .06, .3, 1], [0, 1, .6, 0])), 0, 0), (aire(r, 1.5, 500, 1900, ([0, .06, .2, 1], [0, .9, .35, 0])), 0, -8)), 1.3, -15, 1500, .02)
def grune(r, i): d = 1.25; t = tt(d); f = np.interp(t, [0, .25, .7, 1], [54, 72, 63, 44]) * (1 + .05 * uno(lp(cruda(r, d), 30))); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR); x = bp(s + .7 * cruda(r, d), 70, 760); return sala(mez((uno(x * np.interp(t, [0, .12, .6, 1], [0, 1, .8, 0])).astype(np.float32), 0, 0), (aire(r, d, 300, 1300, ([0, .12, .6, 1], [0, .8, .6, 0]), .8), 0, -9)), 1.5, -14, 1400, .02)
def zarpazo(r, i): return sala(mez((sordo(r, 58, .34), 0, 0), (sordo(r, 92, .16), .01, -3), (uno(env(bp(cruda(r, .35), 200, 1800), .03, 2)).astype(np.float32), 0, -4), (cristales(r, .5, 60, 800, 4200).astype(np.float32), .02, -9)), 1.4, -13, 1700, .01)
TODOS = (('cruje', cruje, 4, -24), ('llama', llama, 2, -20), ('mece', mece, 2, -26), ('agarra', agarra, 3, -18), ('quiebra', quiebra, 2, -14), ('sienta', sienta, 2, -21), ('sale', sale, 2, -18), ('palpa', palpa, 3, -25), ('arrastra', arrastra, 2, -25), ('raqueta', raqueta, 3, -24), ('silba', silba, 2, -22), ('sacude', sacude, 1, -20), ('ronca', ronca, 2, -22), ('suspira', suspira, 1, -20), ('grune', grune, 2, -15), ('zarpazo', zarpazo, 1, -12))
if __name__ == '__main__':
    B, b, SAL, med = {}, bytearray(), os.environ.get('SAL'), {}
    for id, f, n, nv in TODOS:
        for i in range(n):
            x = listo(f(azar(f'he{id}{i}'), i), nv, fin=.20 if id in ('llama', 'mece', 'quiebra', 'ronca', 'suspira', 'grune') else .05); q = mp3(x); B.setdefault('he3_' + id, []).append([len(b), len(q), round(len(x) / SR, 3)]); b += q; med.setdefault(id, []).append(fuerza(x))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/he3_{id}_{i}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/he.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/he_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', sum(len(v) for v in B.values()), 'tomas'); print('fuerza:', {k: round(float(np.mean(v)), 1) for k, v in med.items()})
