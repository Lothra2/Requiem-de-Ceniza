"""Los sonidos del Palacio Ahogado (palacio_suena.ts). La música de la boda: 32 segundos, lo que dura la canción que ella baila (palacio_forma.ts, CANCION), en seis por ocho, con estribillo cada 16. Marimba de palo, flauta de barro, el tronco, sonajas, jade, y la gente
comiendo. Da la vuelta sin costura: lo que le sobra a la cola cae en el principio. Y lo de arriba: el agua que se rompe, la que se junta, la pared que suda, el revoque que cede mojado, el respiro del palacio y la ola cuando pasa.
    python juego/hornear/sonido/palacio3d.py      deja acto1/sonido/pa_boda.mp3, acto1/sonido/pa.bin y src/mundo3d/pa_banco.json.   SAL=<carpeta> guarda además los wav."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from hundida3d import *
T_, PRE = 32.0, .25
hz = lambda n: 261.63 * 2 ** (n / 12)
def palo_m(r, f, v=1): return modal(r, [f, f * 3.93, f * 9.2], [.42 * (440 / f) ** .5, .09, .03], 1.3, [1, .20, .06], golpe=.16, br=2600) * v
def flauta(r, f, d, v=1): # barro: un soplo con una nota adentro, y el vibrato que llega tarde
    n = int(d * SR); t = np.arange(n) / SR; vi = np.minimum(1, np.maximum(0, t - .25) / .4) * .0075 * np.sin(2 * np.pi * 5.1 * t); g = f * (1 - .035 * np.exp(-t / .045)) * (1 + vi); ph = 2 * np.pi * np.cumsum(g) / SR; e = np.minimum(1, t / .07) * np.minimum(1, (d - t) / .16); s = bp(cruda(r, d + .01), f * .9, f * 1.9)[:n]; return ((np.sin(ph) + .17 * np.sin(2 * ph) + .07 * np.sin(3 * ph)) * e + s * 1.1 * e).astype(np.float32) * .6 * v
def sonaja(r, d=.09): return env(bp(cruda(r, d), 3800, 9000), .12, 2.4)
def jade_(r, f): return modal(r, [f, f * 2.76, f * 5.4], [1.5, .45, .12], 3.0, golpe=.06)
def cuerda(r, f, d=1.7): # pulsada: un arpa chica de tripa
    N = int(SR / f); b = lp(cruda(r, N / SR + .002), 3800)[:N]; n = int(d * SR); y = np.zeros(n, np.float32); y[:N] = b
    for i in range(N, n, N): m = min(N, n - i); p = y[i - N:i - N + m]; y[i:i + m] = .497 * (p + np.roll(y[i - N:i], 1)[:m])
    return fun(y / (np.abs(y).max() + 1e-9), .001, .05)
def boda():
    r = azar('boda'); n = int(T_ * SR); Y = np.zeros(n, np.float32); B = np.zeros(n, np.float32)
    def pon(x, t, db, Q=None): # en rueda: lo que se pasa del final vuelve al principio
        q = Y if Q is None else Q; i = int((t % T_) * SR); k = np.arange(len(x)) + i; np.add.at(q, k % n, x.astype(np.float32) * 10 ** (db / 20))
    AC = [[0, 4, 7, 12], [2, 5, 9, 14], [4, 7, 11, 16], [5, 9, 12, 17], [0, 4, 7, 12], [-3, 4, 9, 12], [2, 5, 9, 14], [-5, 7, 11, 17]] * 2; AC[12:16] = [[5, 9, 12, 17], [5, 8, 12, 17], [0, 7, 12, 16], [-5, 5, 11, 14]]
    for b, A in enumerate(AC):
        t = b * 2.0; es = b % 8 >= 6 # el estribillo
        for k, q in enumerate([0, 1, 2, 3, 2, 1]): h = U(r, -.006, .008); pon(palo_m(r, hz(A[q])), t + k / 3 + h, -13 - (2.5 if k % 3 else 0) + (2 if es else 0)); pon(palo_m(r, hz(A[q] + 12)), t + k / 3 + h + .012, -25 + (4 if es else 0))
        pon(cuerda(r, hz(A[0] - 12), 2.0), t, -13); pon(cuerda(r, hz(A[1]), 1.2), t + 1.0, -18); pon(cuerda(r, hz(A[2]), 1.2), t + 1 + 2 / 3, -20)
        pon(tronco(r, 82, 1.0), t, -15); pon(parche(r, 190), t + 2 / 3, -25); pon(parche(r, 150), t + 1, -20); pon(parche(r, 190), t + 5 / 3, -24)
        for k in range(6): pon(sonaja(r), t + k / 3 + U(r, 0, .01), -33 + (4 if k % 3 == 2 else 0) + (3 if es else 0))
        if es: [pon(jade_(r, hz(A[3] + 12 + d)), t + .02 + d * .05, -26) for d in (0, 7)]
    M = [(0, 1.3, 16), (1.33, .6, 14), (2, 1.9, 12), (4, 1.3, 11), (5.33, .6, 12), (6, 1.8, 9), (8, 1.3, 7), (9.33, .6, 9), (10, 1.3, 12), (11.33, .6, 14), (12, .95, 17), (13, .95, 16), (14, .62, 14), (14.67, .62, 12), (15.33, .62, 11)]
    M += [(16 + a, d, q) for a, d, q in M[:6]] + [(24, 1.3, 9), (25.33, .6, 12), (26, 1.9, 17), (28, .95, 16), (29, .95, 12), (30, .95, 14), (31, .9, 11)]
    for t, d, q in M: pon(flauta(r, hz(q), d + .12), t + .01, -15.5); pon(flauta(r, hz(q - 12), d + .05), t + .03, -25)
    for t, d, q in M[6:15]: pon(flauta(r, hz(q + 4 if q in (7, 12, 9, 17) else q + 3), d), t + .02, -22)
    for f in r.uniform(110, 320, 46): pon(habla(r, U(r, 1.0, 2.6), f, .03, 1900, 4.2), U(r, 0, T_), -31 - U(r, 0, 9), B) # la gente comiendo
    for _ in range(38): f = U(r, 2100, 4600); pon(modal(r, [f, f * 2.4], [.10, .04], .5, golpe=.2), U(r, 0, T_), -38 - U(r, 0, 8), B)
    for _ in range(5): t0, f0 = U(r, 0, T_), U(r, 220, 340); [pon(habla(r, .16, f0 + 26 * np.sin(m), .05, 2600, 9), t0 + m * .18, -32 - m, B) for m in range(6)]
    X = Y + B; cola = sala(np.tile(X, 2), 2.3, -11, 3400, .02)[n:2 * n]; return uno(cola if len(cola) == n else X)
def rompe(r, i): # la lámina que se quiebra: un manotazo de agua y lo que se desparrama
    d = .62; t = np.linspace(0, 1, int(d * SR)); a = uno(bp(cruda(r, d), 380, 3200) * np.minimum(1, t / .015) * np.maximum(0, 1 - t) ** 3); return sala(mez((a.astype(np.float32), 0, 0), (sordo(r, U(r, 120, 160), .14), 0, -5), *[(burbuja(r, U(r, 300, 1100), U(r, .03, .07)), U(r, .05, .45), -12 - U(r, 0, 8)) for _ in range(9)]), .9, -13, 3600)
def junta(r, i): # vuelve a ser un espejo: se calla el agua y queda una nota muy lejos, de vidrio
    f = [587.3, 784.0][i]; d = 2.2; t = np.linspace(0, 1, int(d * SR)); a = uno(bp(cruda(r, d), 500, 1500)) * np.maximum(0, 1 - t * 1.6) ** 2 * np.minimum(1, t / .05); s = sum(np.sin(2 * np.pi * f * k * np.arange(len(t)) / SR) * w for k, w in ((1, 1), (1.5, .5), (2.01, .3))) * np.sin(np.pi * np.minimum(1, t * 1.1)) ** 2; return sala(mez((a.astype(np.float32), 0, -9), (uno(s).astype(np.float32), 0, -6)), 2.0, -9, 4200)
def suda(r, i): # el agua que le sale a la piedra: hilos que bajan y gotas que se apuran
    d = 3.0; t = np.linspace(0, 1, int(d * SR)); e = np.sin(np.pi * t) ** .8; a = uno(bp(cruda(r, d), 1400, 5200) * (.25 + .9 * ronda(r, d, 46))) * e; return sala(mez((a.astype(np.float32), 0, -5), *[(burbuja(r, U(r, 620, 1700), U(r, .02, .05)), d * U(r, .05, .95) ** .7, -9 - U(r, 0, 9)) for _ in range(38)]), 1.1, -12, 4600)
def cede(r, i): # el revoque blando: se despega con ventosa, cae en pedazos gordos al agua, y atrás se abre un cuarto entero
    c = [(uno(env(bp(cruda(r, .2), 160, 900), .2, 1.4)), .0, -8), (cruje(r, .5, 30, 70), .02, -10)]
    for n in range(13): t = .24 + n * .085 + U(r, 0, .05); c += [(sordo(r, U(r, 62, 125), .22), t, -1 - U(r, 0, 6)), (uno(env(bp(cruda(r, .26), 420, 2600), .03, 2.6)), t + .01, -8 - U(r, 0, 6)), (burbuja(r, U(r, 180, 520), U(r, .05, .11)), t + .05, -10 - U(r, 0, 5))]
    c += [(uno(lp(cruda(r, 2.0), 150) * np.sin(np.linspace(0, np.pi, int(2 * SR))) ** 2).astype(np.float32), .5, -11)]; return sala(mez(*c), 2.2, -9, 2600, .03)
def respiro(r, i): # el palacio toma aire: todo lo hueco se hincha
    d = 4.4; t = np.linspace(0, 1, int(d * SR)); e = np.sin(np.pi * t) ** 1.6; a = uno(bp(cruda(r, d), 90, 360)) * e; b = uno(bp(cruda(r, d), 420, 1100) * (.6 + .4 * np.sin(2 * np.pi * 2.1 * t))) * e ** 2; v = habla(r, d, 92, .02, 300, .5)[:len(t)] * e[:len(t)]; return sala(mez((a.astype(np.float32), 0, 0), (b.astype(np.float32), 0, -11), (v.astype(np.float32), 0, -10)), 2.8, -7, 1500)
def pasa(r, i): # la ola: un pliegue de tela mojada que cruza el cuarto
    d = 2.6; t = np.linspace(0, 1, int(d * SR)); e = np.minimum(1, t / .32) ** 2 * np.maximum(0, 1 - t) ** 1.3; a = uno(bp(cruda(r, d), 240, 1500) * (.5 + .6 * ronda(r, d, 20))) * e; b = uno(bp(cruda(r, d), 2600, 7800) * ronda(r, d, 60)) * e ** 1.5; return sala(mez((a.astype(np.float32), 0, 0), (b.astype(np.float32), 0, -9), (uno(lp(cruda(r, d), 100)).astype(np.float32) * e.astype(np.float32), 0, -6)), 1.7, -11, 3000)
if __name__ == '__main__':
    SAL = os.environ.get('SAL'); x = boda(); k = int(PRE * SR); y = np.concatenate([x[-k:], x, x[:k]]); y = y * 10 ** ((-16 - fuerza(x, .4)) / 20); y = np.clip(y, -.98, .98); open(AQ + 'acto1/sonido/pa_boda.mp3', 'wb').write(mp3(y, 72)); print('la boda', round(len(y) / SR, 2), 's, fuerza', round(fuerza(y, .4), 1), 'pico', round(float(np.abs(y).max()), 2), 'costura', round(float(abs(x[0] - x[-1])), 4), os.path.getsize(AQ + 'acto1/sonido/pa_boda.mp3') // 1024, 'KB')
    B, b, med = {}, bytearray(), {}
    for id, f, n, nv in (('rompe', rompe, 3, -21), ('junta', junta, 2, -29), ('suda', suda, 1, -25), ('cede', cede, 2, -14), ('respiro', respiro, 1, -20), ('pasa', pasa, 1, -18)):
        for i in range(n):
            q0 = listo(f(azar(f'pa{id}{i}'), i), nv, fin=.08); q = mp3(q0); B.setdefault('pa3_' + id, []).append([len(b), len(q), round(len(q0) / SR, 3)]); b += q; med.setdefault(id, []).append(round(fuerza(q0), 1))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/pa3_{id}_{i}.wav', SR, (np.clip(q0, -1, 1) * 32767).astype(np.int16))
    if SAL: from scipy.io import wavfile; wavfile.write(f'{SAL}/boda.wav', SR, (y * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/pa.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/pa_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', med)
