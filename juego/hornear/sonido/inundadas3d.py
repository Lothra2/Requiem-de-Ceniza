"""Los sonidos de las Cavernas Inundadas (inundadas_suena.ts): la voz de cada piedra, las goteras en piedra, en agua y en madera, el agua que entra y la que se va, el aire que empuja, los murciélagos y el pez en el barro.
    python juego/hornear/sonido/inundadas3d.py      deja acto1/sonido/in.bin y src/mundo3d/in_banco.json.   SAL=<carpeta> guarda además cada uno en wav para oírlo.
La piedra: una barra que cuelga no vibra como una campana. Sus parciales son los de una barra (1, 2.76, 5.40, 8.93) y los de arriba mueren enseguida; lo que queda es la nota sola, casi una voz, que tarda un respiro en abrirse."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from inv3d import *
def uno(x): return x / (np.abs(x).max() + 1e-9)
def env(x, a, c=1.0): t = np.linspace(0, 1, len(x)); return (x * (np.minimum(1, t / a) * np.maximum(0, 1 - t) ** c)).astype(np.float32)
# larga, quebrada, media y corta: cantan en quintas, así dos seguidas nunca chocan
NOTA = {'larga': 92.5, 'quebrada': 123.5, 'media': 185.0, 'corta': 277.2}
def canta(q):
    f = NOTA[q]; k = {'larga': 1.25, 'quebrada': .8, 'media': 1., 'corta': .82}[q]
    def hace(r, i):
        d = 5.2 * k; t = np.arange(int(d * SR)) / SR; barra = modal(r, [f, f * 2.76, f * 5.40, f * 8.93, f * 13.34], [1.5 * k, .62 * k, .2, .075, .03], d, [1, .5, .34, .22, .12], golpe=.9, br=3600)
        vi = 1 + .0016 * np.sin(2 * np.pi * 4.3 * t) * np.minimum(1, t / 1.2); ab = np.minimum(1, t / .32) ** 1.5 * np.exp(-t / (1.9 * k)); fa = 2 * np.pi * np.cumsum(f * vi) / SR
        voz = (np.sin(fa) + .62 * np.sin(fa * 1.0043 + 1) + .30 * np.sin(fa * 2.0 + .4) + .17 * np.sin(fa * 3.003 + 2) * np.exp(-t / .9) + .07 * np.sin(fa * 4.01)) * ab  # la voz que le nace adentro: dos que laten juntas
        so = uno(bp(cruda(r, d), f * 2.6, f * 3.4) * np.minimum(1, t / .4).astype(np.float32) * np.exp(-t / (1.1 * k)).astype(np.float32))  # el aire del tubo
        if q == 'quebrada': voz = voz * (1 - .5 * (np.sin(2 * np.pi * 11 * t) > .2) * np.exp(-t / .5)); barra = mez((barra, 0, 0), (uno(env(bp(cruda(r, .5), 900, 4200), .02, 2.4)), .01, -9))  # partida: zumba en la quebradura
        go = mez((modal(r, [f * 6.3, f * 9.7, 2350, 3800], [.03, .018, .010, .006], .16, golpe=1.4), 0, -3), (sordo(r, 120 if f > 150 else 84, .12), 0, -2), (chispas(r, .5, 10, 2400, 6800), .10, -20))
        return sala(mez((barra, 0, 0), (uno(voz.astype(np.float32)), .02, 1.5), (so, .03, -17), (go, 0, -3)), 3.4, -8, 2600, .03)
    return hace
def gota_piedra(r, i): f = [2150, 1720, 2680, 1950][i]; return sala(mez((modal(r, [f, f * 1.72, f * 2.9], [.014, .009, .004], .08, golpe=.6), 0, 0), (burbuja(r, f * .36, .03), .012, -11)), 1.5, -11, 4200, .02)
def gota_agua(r, i): f = [620, 820, 510, 1040][i]; return sala(mez((modal(r, [f * 3.1], [.006], .03, golpe=.5), 0, -10), (burbuja(r, f, .075), .016, 0), (burbuja(r, f * 1.5, .04), .085, -10)), 1.8, -10, 3600, .02)
def gota_madera(r, i): f = [330, 410, 285][i]; return sala(mez((modal(r, [f, f * 2.3, f * 4.1], [.05, .022, .01], .2, golpe=.7, br=2400), 0, 0), (sordo(r, f * .5, .05), 0, -5)), .9, -15, 2600, .02)
def sube_(r, i): # el agua que entra: primero un hilo, después el cuerpo, y el ronquido de la cueva que se llena
    d = 7.4; t = np.linspace(0, 1, int(d * SR)); x = cruda(r, d); e = np.minimum(1, t / .34) ** 1.6 * np.minimum(1, (1 - t) / .24); hi = uno(bp(x, 1400, 5200) * (.35 + ronda(r, d, 60))) * np.minimum(1, t / .05) * np.minimum(1, (1 - t) / .3); cu = uno(bp(cruda(r, d), 180, 1100) * (.5 + .6 * ronda(r, d, 34))) * e; ho = uno(lp(cruda(r, d), 120)) * e
    b = [(burbuja(r, U(r, 170, 560), U(r, .05, .12)), U(r, .5, d - .6), -12 - U(r, 0, 9)) for _ in range(44)]; return sala(mez((hi.astype(np.float32), 0, -9), (cu.astype(np.float32), 0, -1), (ho.astype(np.float32), 0, -1), *b), 2.2, -12, 3000)
def baja_(r, i): # el agua que se va: el trago largo del desagüe, y lo que escurre de las cornisas
    d = 7.4; t = np.linspace(0, 1, int(d * SR)); e = np.minimum(1, t / .12) * np.minimum(1, (1 - t) / .55); f0 = 210 - 120 * t; tr = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .25 * (ronda(r, d, 46) - .5))) / SR) * (.3 + ronda(r, d, 58)) * e; cu = uno(bp(cruda(r, d), 150, 900) * (.4 + .7 * ronda(r, d, 40))) * e; es = uno(bp(cruda(r, d), 1800, 6200) * ronda(r, d, 80)) * np.minimum(1, t / .5) * np.minimum(1, (1 - t) / .2)
    b = [(burbuja(r, U(r, 120, 380), U(r, .06, .16)), U(r, .2, d * .75), -8 - U(r, 0, 9)) for _ in range(40)]; return sala(mez((uno(tr).astype(np.float32), 0, -6), (cu.astype(np.float32), 0, 0), (es.astype(np.float32), 0, -14), *b), 2.2, -12, 2800)
def aire_(r, i): d = 3.2; t = np.linspace(0, 1, int(d * SR)); x = cruda(r, d); a = bp(x, 210, 520) * 1.1 + bp(x, 640, 760) * .9 * (.4 + .6 * ronda(r, d, 9)); return sala(uno((a * np.minimum(1, t / .22) ** 1.4 * np.maximum(0, 1 - t) ** 1.3).astype(np.float32)), 2.4, -9, 2200)
def murcielagos_(r, i): # el cuero de muchas alas, y los chillidos, lejos
    d = 2.7; y = []; [y.append((uno(env(bp(cruda(r, .05), 260, 1900), .25, 1.4)), U(r, 0, d - .4) * U(r, .3, 1), -5 - U(r, 0, 10))) for _ in range(85)]
    for _ in range(15): n = U(r, .025, .06); t = np.arange(int(n * SR)) / SR; f = U(r, 4200, 7400); y.append((env(np.sin(2 * np.pi * (f * t - f * .22 * t * t / n)).astype(np.float32), .2, 1.2), U(r, .05, 1.9), -19 - U(r, 0, 9)))
    return sala(mez(*y), 1.9, -11, 5200)
def pez_(r, i): return sala(mez((uno(env(bp(cruda(r, .07), 420, 2400), .06, 2)), 0, 0), (sordo(r, [170, 205, 150][i], .05), 0, -2), (uno(env(bp(cruda(r, .05), 700, 3200), .08, 2)), .085, -6)), .9, -17, 3200)
if __name__ == '__main__':
    B, b, SAL, med = {}, bytearray(), os.environ.get('SAL'), {}
    for id, f, n, nv in (('canta_larga', canta('larga'), 1, -15), ('canta_quebrada', canta('quebrada'), 1, -17), ('canta_media', canta('media'), 1, -15.5), ('canta_corta', canta('corta'), 1, -16.5), ('gota_piedra', gota_piedra, 4, -25), ('gota_agua', gota_agua, 4, -23), ('gota_madera', gota_madera, 3, -24), ('sube', sube_, 1, -19), ('baja', baja_, 1, -19), ('aire', aire_, 1, -24), ('murcielagos', murcielagos_, 1, -21), ('pez', pez_, 3, -25)):
        for i in range(n):
            x = listo(f(azar(f'in{id}{i}'), i), nv, fin=.25 if len(id) > 9 and id[0] == 'c' else .08); q = mp3(x); B.setdefault('in3_' + id, []).append([len(b), len(q), round(len(x) / SR, 3)]); b += q; med.setdefault(id, []).append(fuerza(x))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/in3_{id}_{i}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/in.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/in_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', sum(len(v) for v in B.values()), 'tomas'); print('fuerza (dB con oído):', {k: round(float(np.mean(v)), 1) for k, v in med.items()}); print('segundos:', {k: [q[2] for q in v] for k, v in B.items()})
