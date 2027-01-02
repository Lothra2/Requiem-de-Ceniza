"""Los sonidos del Templo de Yhuantl, las dos tierras (templo_suena.ts). El tambor visto desde adentro: el mismo golpe del Gran Tambor, pero a través de un cuerpo, con lo que corre detrás. La nana: una mujer que canta con la boca cerrada, 24 segundos, treinta y dos pulsos, así que mece con el tambor. Las raíces que son dedos,
los dedos que son de piedra, lo que corre por debajo del piso, la pared que se hincha, el que nace, lo que cuelga arriba de las cunas, el cuarenta, y el río que entra.
    python juego/hornear/sonido/templo3d.py      deja acto1/sonido/te_nana.mp3, acto1/sonido/te.bin y src/mundo3d/te_banco.json.   SAL=<carpeta> guarda además los wav."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from hundida3d import *
T_, PRE = 24.0, .25
F32 = lambda x: np.asarray(x).astype(np.float32)
def tt(d): return np.arange(int(d * SR)) / SR
def tj(r, d, bajo, alto, sube=.2, cae=2.0): t = np.linspace(0, 1, int(d * SR)); return F32(uno(bp(cruda(r, d), bajo, alto)) * np.minimum(1, t / sube) * np.maximum(0, 1 - t) ** cae)
def corazon(r, f, d=1.5, dos=.19, k=.55): # lub y dub: dos golpes sordos y, detrás, lo que corre
    t = tt(d); g = f * (1 + .42 * np.exp(-t / .045)); a = np.sin(2 * np.pi * np.cumsum(g) / SR) * np.exp(-t / .24) * np.minimum(1, t / .006); b = np.zeros_like(a); i = int(dos * SR); b[i:] = a[:-i] * k; x = a + b
    x = x + .35 * np.sin(2 * np.pi * np.cumsum(g * 2.02) / SR) * np.exp(-t / .09); return F32(uno(x))
def golpe(r, i): return sala(mez((corazon(r, [47, 50, 45][i], 1.2), 0, 0), (tj(r, 1.1, 60, 260, .25, 1.6), .10, -13), (tj(r, .09, 200, 700, .05, 2), 0, -18)), 1.2, -15, 480)
def fuerte(r, i): return sala(mez((corazon(r, [41, 43][i], 2.2, .21, .7), 0, 0), (tj(r, 1.9, 70, 420, .3, 1.5), .14, -9), (lp(tronco(r, 38, 2.2), 120), .0, -5), (cruje(r, .8, 24, 60), .12, -19)), 2.4, -11, 620, .02)
def abre(r, i): # los dedos que se sueltan: fibra que afloja, y aire
    d = .75; return sala(mez((cruje(r, d, 26, 90), 0, -4), (tj(r, d, 240, 1300, .2, 1.4), .05, -12), (sordo(r, U(r, 90, 120), .2), .02, -7), *[(palo(r, U(r, 380, 900)), .05 + n * .11 + U(r, 0, .04), -13 - U(r, 0, 5)) for n in range(4)]), .8, -15, 2400)
def cierra(r, i): # y los que aprietan: nudillo contra nudillo, de a uno, y el apretón
    c = [(sordo(r, U(r, 70, 92), .3), .22, 0), (cruje(r, .6, 40, 130), .08, -5), (tj(r, .5, 120, 800, .5, .8), 0, -9)]; c += [(modal(r, [f, f * 2.1, f * 3.7], [.05, .02, .01], .16, golpe=.7, br=2200), .05 + n * .05, -5 - n) for n, f in enumerate(r.uniform(240, 620, 5))]; return sala(mez(*c), .9, -13, 1900)
def dedo(r, i): # un dedo de piedra que se levanta: roce, y el tope
    d = .34; x = uno(bp(cruda(r, d), 260, 1700) * (.4 + .8 * ronda(r, d, 90))) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** .7; f = [212, 238, 190][i]; return sala(mez((F32(x), 0, -3), (modal(r, [f, f * 2.4, f * 4.9], [.11, .05, .02], .3, golpe=.5, br=1800), .24, 0), (sordo(r, 84, .2), .25, -4)), 1.6, -12, 1800)
def puno(r, i): return sala(mez(*[(dedo_solo(r, n), n * .055 + U(r, 0, .02), -2 - n * .5) for n in range(5)], (sordo(r, 58, .45), .34, 0)), 1.9, -10, 1500)
def dedo_solo(r, n): f = 180 + 24 * n; return modal(r, [f, f * 2.3, f * 4.4], [.09, .04, .02], .22, golpe=.6, br=1700)
def corre(r, i): # algo por debajo del piso, de acá hasta la pared
    d = 1.15; t = np.linspace(0, 1, int(d * SR)); e = np.sin(np.pi * np.minimum(1, t * 1.02)) ** .7; a = uno(lp(cruda(r, d), 170) * (.45 + .75 * ronda(r, d, 17))) * e; b = uno(bp(cruda(r, d), 260, 900) * ronda(r, d, 30)) * e; return sala(mez((F32(a), 0, 0), (F32(b), 0, -8), *[(burbuja(r, U(r, 120, 420), U(r, .05, .10)), d * U(r, .05, .92), -7 - U(r, 0, 7)) for _ in range(13)]), .7, -15, 1300)
def hincha(r, i): # un cuero que se llena: cruje mojado, cada vez más tenso, y alguien se mueve adentro
    d = 2.3; t = np.linspace(0, 1, int(d * SR)); f = 74 + 60 * t ** 2; a = np.sin(2 * np.pi * np.cumsum(f) / SR) * t ** 1.4 * (.6 + .4 * np.sin(2 * np.pi * 7.3 * t * (1 + t))); b = uno(bp(cruda(r, d), 300, 1500) * ronda(r, d, 44)) * t ** 1.2; return sala(mez((F32(uno(a)), 0, -5), (F32(b), 0, -7), (cruje(r, d, 18, 75), 0, -7), (sordo(r, 62, .3), .9, -4), (sordo(r, 68, .3), 1.65, -2)), .9, -14, 1700)
def nace(r, i): # se abre: la bolsa que cede, el agua tibia, y el primer aire
    d = 1.5; t = np.linspace(0, 1, int(d * SR)); ai = uno(bp(cruda(r, d), 500, 2600)) * np.minimum(1, t / .5) ** 2 * np.maximum(0, 1 - t) ** .8; return sala(mez((sordo(r, 54, .5), 0, 0), (tj(r, .5, 200, 1800, .03, 1.8), 0, -2), (F32(ai), .32, -12), (habla(r, .9, [118, 96][i], .05, 700, 1.1), .5, -9), *[(burbuja(r, U(r, 160, 640), U(r, .04, .11)), U(r, .02, .8), -5 - U(r, 0, 9)) for _ in range(16)]), 1.0, -12, 2200)
def cuelga(r, i): # lo que se mueve arriba de una cuna: concha, hueso y calabaza que se tocan apenas
    c = [(modal(r, [f, f * 2.7, f * 5.1], [.26, .09, .03], .9, golpe=.15, br=6000), U(r, 0, 1.5), -7 - U(r, 0, 8)) for f in r.uniform(1500, 3300, 5)] + [(palo(r, U(r, 700, 1500)), U(r, 0, 1.6), -9 - U(r, 0, 6)) for _ in range(5)] + [(tj(r, .16, 3200, 8200, .1, 2), U(r, .1, 1.3), -19)]; return sala(mez(*c), 1.5, -13, 5200)
def empuja(r, i): d = .8; t = np.linspace(0, 1, int(d * SR)); a = uno(bp(cruda(r, d), 110, 620) * (.5 + .7 * ronda(r, d, 36))) * np.sin(np.pi * t) ** 1.1; return sala(mez((F32(a), 0, -3), (sordo(r, [74, 66, 82][i], .32), .2, 0), (cruje(r, d, 20, 70), .05, -12)), .8, -15, 900)
def cuarenta(r, i): # se calla todo; los escalones se prenden de a uno, cada vez más rápido; un aire enorme; y un solo golpe
    d = 9.2; c = []
    for k in range(40): # el mismo apuro que lo que se ve (escalones_obras.ts: ss(.9, 3.9) x 40)
        lo, hi = 0., 1.
        for _ in range(30): m = (lo + hi) / 2; lo, hi = (m, hi) if m * m * (3 - 2 * m) * 40 < k + .5 else (lo, m)
        f = 196 * 2 ** ([0, 3, 5, 7, 10][k % 5] / 12 + (k // 5) * .125); c.append((modal(r, [f, f * 2.76, f * 5.4], [.5, .14, .05], .9, golpe=.25, br=2600), .9 + 3.0 * lo, -17 + 5 * k / 40))
    t = np.linspace(0, 1, int(5.2 * SR)); ai = uno(bp(cruda(r, 5.2), 90, 520)) * np.sin(np.pi * t) ** 2; co = sum(np.sin(2 * np.pi * f * np.arange(len(t)) / SR + p) * (1 + .3 * np.sin(2 * np.pi * v * t * 5.2)) for f, p, v in ((98, 0, .5), (146.8, 1, .7), (196, 2, .4), (233.1, 3, .6))); c += [(F32(ai), 2.2, -12), (F32(uno(co) * np.sin(np.pi * t) ** 1.5), 2.6, -14), (corazon(r, 37, 3.2, .26, .8), 5.5, 2), (lp(tronco(r, 33, 2.6), 100), 5.5, 0)]; return sala(mez(*c), 4.2, -8, 2200, .04)
def rio(r, i): # cede el techo, hay un segundo de nada, y entra todo
    d = 9.0; t = np.linspace(0, 1, int(d * SR)); s = t * d; e = np.clip((s - 1.0) / .7, 0, 1) ** 1.5 * (1 - .62 * np.clip((s - 3.2) / 4.5, 0, 1)) * np.clip((d - s) / 1.8, 0, 1); a = uno(bp(cruda(r, d), 120, 2200) * (.6 + .5 * ronda(r, d, 14))) * e; b = uno(hp(cruda(r, d), 2600) * (.5 + .6 * ronda(r, d, 30))) * e; l = uno(lp(cruda(r, d), 110)) * e; c = [(F32(a), 0, 0), (F32(b), 0, -10), (F32(l), 0, -2)]
    for n in range(16): c += [(sordo(r, U(r, 44, 110), .5), U(r, 0, 1.3), -2 - U(r, 0, 8))]
    c += [(cruje(r, 1.1, 30, 110), 0, -5), (cruje(r, .7, 20, 70), .35, -8)]; return sala(mez(*c), 3.0, -10, 4200, .03)
# ------------------------------------------------------------------ la nana
def boca(r, f0, d, v=1, aire=.06): # con la boca cerrada: la nota resbala hasta su sitio, tiembla tarde, y se le oye el aire
    n = int(d * SR); t = np.arange(n) / SR; vi = np.minimum(1, np.maximum(0, t - .35) / .5) * .008 * np.sin(2 * np.pi * 4.7 * t + r.uniform(0, 6)); g = f0 * (1 - .055 * np.exp(-t / .07)) * (1 + vi + .003 * np.sin(2 * np.pi * .9 * t)); ph = 2 * np.pi * np.cumsum(g) / SR; x = np.zeros(n)
    for h in range(1, 15): f = f0 * h; w = 1 / h ** 1.15 * (1.0 * np.exp(-((f - 260) / 190) ** 2) + .55 * np.exp(-((f - 980) / 330) ** 2) + .16 * np.exp(-((f - 2300) / 520) ** 2) + .05); x += w * np.sin(h * ph + .3 * h)
    e = np.minimum(1, t / .16) * np.minimum(1, (d - t) / .28); ai = bp(cruda(r, d + .01), 420, 2400)[:n]; return F32((uno(x) + aire * uno(ai) * 3) * np.maximum(0, e) * v)
def nana():
    r = azar('nana'); n = int(T_ * SR); Y = np.zeros(n, np.float32); hz = lambda q: 110 * 2 ** (q / 12)
    def pon(x, t, db): i = int((t % T_) * SR); k = np.arange(len(x)) + i; np.add.at(Y, k % n, x.astype(np.float32) * 10 ** (db / 20))
    # mece en tres sobre dos pulsos: larga y corta, larga y corta. Cuatro frases; la última no termina
    M = [(0, 1.0, 12), (1, .5, 15), (1.5, 1.0, 17), (2.5, .5, 15), (3, 1.0, 12), (4, .5, 10), (4.5, 1.4, 12), (6, 1.0, 12), (7, .5, 15), (7.5, 1.0, 19), (8.5, .5, 17), (9, 1.0, 15), (10, .5, 12), (10.5, 1.4, 15), (12, 1.0, 19), (13, .5, 17), (13.5, 1.0, 15), (14.5, .5, 17), (15, 1.0, 12), (16, .5, 10), (16.5, 1.4, 12), (18, 1.0, 10), (19, .5, 12), (19.5, 1.0, 15), (20.5, .5, 12), (21, 2.4, 10)]
    for t, d, q in M: pon(boca(r, hz(q), d + .22), t + U(r, 0, .03), -10); pon(boca(r, hz(q - 12), d + .2, aire=.1), t + .02 + U(r, 0, .03), -19)
    for t, q in [(0, 0), (3, 0), (6, 0), (9, -5), (12, -4), (15, 0), (18, -2), (21, -5)]: pon(boca(r, hz(q), 3.1, aire=.02), t, -21)
    for t, d, q in M[7:10] + M[17:20]: pon(boca(r, hz(q + 12), d + .1, aire=.2), t + .28, -31) # alguien chico contesta, bajito
    cola = sala(np.tile(Y, 2), 2.6, -9, 1900, .03)[n:2 * n]; return uno(cola if len(cola) == n else Y)
if __name__ == '__main__':
    SAL = os.environ.get('SAL'); x = nana(); k = int(PRE * SR); y = np.concatenate([x[-k:], x, x[:k]]); y = y * 10 ** ((-18 - fuerza(x, .4)) / 20); y = np.clip(y, -.98, .98); open(AQ + 'acto1/sonido/te_nana.mp3', 'wb').write(mp3(y, 64)); print('la nana', round(len(y) / SR, 2), 's, fuerza', round(fuerza(y, .4), 1), 'pico', round(float(np.abs(y).max()), 2), 'costura', round(float(abs(x[0] - x[-1])), 4), os.path.getsize(AQ + 'acto1/sonido/te_nana.mp3') // 1024, 'KB')
    B, b, med = {}, bytearray(), {}
    for id, f, n, nv in (('golpe', golpe, 3, -19), ('fuerte', fuerte, 2, -14), ('abre', abre, 2, -22), ('cierra', cierra, 2, -18), ('dedo', dedo, 3, -20), ('puno', puno, 1, -17), ('corre', corre, 2, -18), ('hincha', hincha, 1, -19), ('nace', nace, 2, -16), ('cuelga', cuelga, 2, -30), ('empuja', empuja, 3, -21), ('cuarenta', cuarenta, 1, -18), ('rio', rio, 1, -12)):
        for i in range(n):
            q0 = listo(f(azar(f'te{id}{i}'), i), nv, fin=.08); q = mp3(q0); B.setdefault('te3_' + id, []).append([len(b), len(q), round(len(q0) / SR, 3)]); b += q; med.setdefault(id, []).append(round(fuerza(q0), 1))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/te3_{id}_{i}.wav', SR, (np.clip(q0, -1, 1) * 32767).astype(np.int16))
    if SAL: from scipy.io import wavfile; wavfile.write(f'{SAL}/nana.wav', SR, (y * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/te.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/te_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', med)
