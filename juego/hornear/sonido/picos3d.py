"""Los sonidos de los Picos de Hrimgard (picos_suena.ts). Con los ojos cerrados se sabe por dónde se está pisando, que es de lo que trata la tierra: la costra que se quiebra, la nieve honda que se aprieta y chilla de frío, y la laja que no dice nada. Además, la
nieve hueca del filo antes de ceder y cuando se viene, las dos notas graves que contestan desde el Glaciar, la soga de la polea, lo que gatea por debajo, el lobo que encontró el rastro y el que lo perdió.
    python juego/hornear/sonido/picos3d.py      deja acto1/sonido/pi.bin y src/mundo3d/pi_banco.json.   SAL=<carpeta> guarda además cada uno en wav."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from inv3d import *
def uno(x): return x / (np.abs(x).max() + 1e-9)
def env(x, a, c=1.0): t = np.linspace(0, 1, len(x)); return (x * (np.minimum(1, t / a) * np.maximum(0, 1 - t) ** c)).astype(np.float32)
def rampa(d, a, b): t = np.linspace(0, 1, int(d * SR)); return np.minimum(1, t / a) * np.minimum(1, (1 - t) / b)
def cristales(r, d, n, a, b, p=1.2, q=3.0): # cristales que se parten: golpecitos muy cortos, apretados al principio
    N = int(d * SR); x = np.zeros(N, np.float32); m = int(.011 * SR); e = np.exp(-np.arange(m) / SR / .0026); base = bp(cruda(r, 1.2), a, b)
    for t in r.beta(p, q, n) * d * .92: k = int(t * SR); o = r.integers(0, len(base) - m); g = (base[o:o + m] * e)[:N - k]; x[k:k + len(g)] += g * U(r, .25, 1)
    return uno(x)
def paso_costra(r, i): # la costra aguanta un instante, se quiebra de golpe y el pie se hunde
    d = .34; gr = cristales(r, d, 95, 1700, 7800, 1.1, 3.6); qu = mez((modal(r, [U(r, 780, 1020), U(r, 1700, 2300), U(r, 3300, 4300)], [.016, .009, .005], .09, golpe=.8), 0, 0), (modal(r, [U(r, 620, 900), U(r, 1500, 2100)], [.013, .007], .07, golpe=.8), U(r, .03, .055), -5))
    return sala(mez((qu, .012, -5), (gr.astype(np.float32), .018, -1), (sordo(r, U(r, 82, 104), .13), .03, -3), (uno(env(lp(cruda(r, .26), 1500), .18, 1.6)), .03, -11)), .5, -22, 2200)
def paso_honda(r, i): # nieve seca y honda: se aprieta despacio y chilla, como el almidón entre los dedos
    d = .42; n = int(d * SR); t = np.linspace(0, 1, n); f = np.linspace(U(r, 480, 620), U(r, 900, 1180), n); ch = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.45 + .55 * np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(70, 128, n)) / SR))) ; ch = bp((ch * (.6 + .4 * ronda(r, d, 26))[:n]).astype(np.float32), 420, 2600)
    e = np.minimum(1, t / .2) * np.maximum(0, 1 - t) ** 1.3; return sala(mez((uno(ch * e).astype(np.float32), .02, -9), (uno(bp(cruda(r, d), 260, 1700) * e).astype(np.float32), 0, -3), (cristales(r, d, 42, 1200, 5200, 1.5, 2.2).astype(np.float32), .03, -12), (sordo(r, U(r, 62, 76), .2), .05, -2)), .5, -24, 1500)
def paso_laja(r, i): # piedra pelada: la suela y nada más
    return sala(mez((modal(r, [U(r, 430, 560), U(r, 1180, 1500), U(r, 2700, 3200)], [.017, .009, .004], .08, golpe=.5, br=3600), 0, 0), (sordo(r, U(r, 118, 140), .07), 0, -3), (cristales(r, .12, 9, 2200, 6000).astype(np.float32), .02, -14)), .9, -17, 3200)
def avisa(r, i): # el filo: un golpe hueco que corre por debajo de los pies, y la raja que se va abriendo
    c = []; t = .05
    for k in range(13): t += U(r, .022, .085); c.append((modal(r, [U(r, 320, 760), U(r, 1300, 2100), U(r, 3100, 4600)], [.02, .009, .004], .08, golpe=.9), t, -9 - U(r, 0, 7)))
    return sala(mez((sordo(r, 46, .8), 0, 0), (uno(env(lp(cruda(r, .9), 140), .03, 2)).astype(np.float32), 0, -4), *c, (uno(env(bp(cruda(r, 1.3), 700, 3600), .4, 2)).astype(np.float32), .2, -19)), 1.9, -12, 1700, .05)
def cae(r, i): # se viene: primero el peso, después el aire, y al final la nieve que se acomoda
    d = 5.2; t = np.linspace(0, 1, int(d * SR)); e = np.minimum(1, t / .09) * np.maximum(0, 1 - t) ** 1.5; a = uno(lp(cruda(r, d), 88)) * e; b = uno(bp(cruda(r, d), 150, 800) * (.45 + .75 * ronda(r, d, 22))) * np.minimum(1, t / .14) * np.maximum(0, 1 - t) ** 1.9; c = uno(bp(cruda(r, d), 1500, 7000)) * np.minimum(1, t / .3) * np.maximum(0, 1 - t) ** 1.5
    p = [(sordo(r, U(r, 50, 100), U(r, .2, .4)), .3 + U(r, 0, 1.0) ** 1.6 * 2.6, -3 - U(r, 0, 11)) for _ in range(28)]; return sala(mez((a.astype(np.float32), 0, 0), (b.astype(np.float32), 0, -4), (c.astype(np.float32), 0, -15), *p), 2.6, -13, 1500, .04)
def hueso(r, f, d): # un hueso agujereado: la nota que tiembla y el soplo que se escapa por el borde
    n = int(d * SR); t = np.arange(n) / SR; g = f * (1 + .010 * np.sin(2 * np.pi * 4.6 * t) * np.minimum(1, t / .5) - .03 * np.exp(-t / .05)); ph = 2 * np.pi * np.cumsum(g) / SR; e = np.minimum(1, t / .07) * np.minimum(1, (d - t) / .24)
    return ((np.sin(ph) + .22 * np.sin(2 * ph + .4) + .08 * np.sin(3 * ph)) * e + .5 * uno(bp(cruda(r, d)[:n], f * .9, f * 2.6)) * e * (.35 + .5 * np.exp(-t / .09))).astype(np.float32)
def grave(r, i): # las dos notas, más graves, desde muy lejos: lo que llega es casi todo montaña
    f = 246.9 * [1, .992][i]; x = mez((hueso(r, f, .74), 0, 0), (hueso(r, f * .787, 1.15), .82, -1)); return sala(mez((lp(x, 900), 0, 0), (lp(x, 480), .46, -10), (lp(x, 360), 1.02, -16)), 4.2, -5, 900, .09)
def soga(r, i): # fibra gorda con mucho peso: cruje lento, y abajo contesta la madera
    d = [2.1, 1.7][i]; n = int(d * SR); x = np.zeros(n); t = .03; f = [15, 19][i]
    while t < d - .08: k = int(t * SR); q = modal(r, [U(r, 130, 210), U(r, 330, 480), U(r, 760, 1100)], [.022, .012, .006], .07, golpe=.6); q = q[:n - k]; x[k:k + len(q)] += q * (.3 + .7 * np.sin(np.pi * t / d)) * U(r, .5, 1); t += 1 / (f * (1 + 1.7 * np.sin(np.pi * t / d)) * U(r, .75, 1.3))
    return sala(mez((uno(x).astype(np.float32), 0, 0), (modal(r, [58, 91, 147], [.5, .3, .16], 1.2, golpe=.1), .5, -11)), 2.2, -12, 1300)
def gatea(r, i): # algo que se arrastra por debajo: se oye por los pies
    d = 1.2; return sala(mez((uno(lp(cruda(r, d), 330) * (.15 + ronda(r, d, 9)) * rampa(d, .2, .4)).astype(np.float32), 0, 0), (uno(bp(cruda(r, d), 500, 1500) * ronda(r, d, 15) ** 2 * rampa(d, .2, .4)).astype(np.float32), 0, -15)), .6, -20, 700)
def lobo(r, P, d, br=.05): # la garganta: sube, se sostiene y cae, con sus armónicos
    n = int(d * SR); t = np.arange(n) / SR; u = t / d; f = np.interp(u, [p[0] for p in P], [p[1] for p in P]) * (1 + .009 * np.sin(2 * np.pi * 5.4 * t) * np.minimum(1, u * 2)); ph = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, u / .14) * np.minimum(1, (1 - u) / .28) ** 1.2; y = sum(a * np.sin(h * ph + h) for h, a in ((1, 1), (2, .5), (3, .24), (4, .10), (5, .05)))
    return lp(((y / 1.9) * e + br * uno(bp(cruda(r, d)[:n], 500, 2600)) * e).astype(np.float32), 2300)
def halla(r, i): return sala(mez((lobo(r, [(0, 290), (.16, 470), (.3, 520), (.66, 500), (1, 380)], 2.3), 0, 0), (lobo(r, [(0, 250), (.2, 410), (.6, 440), (1, 330)], 1.9), .85 + i * .2, -9)), 3.0, -9, 2200, .05)
def pierde(r, i): return sala(lobo(r, [(0, 430), (.25, 400), (1, 262)], .95, .09), 2.2, -12, 2000, .04)
def filo(r, i): # la nieve que el viento se lleva del borde
    d = 5.0; t = np.linspace(0, 1, int(d * SR)); return sala(uno(bp(cruda(r, d), 1900, 7200) * (.2 + ronda(r, d, 13)) * np.sin(np.pi * t) ** .8 + .5 * bp(cruda(r, d), 320, 900) * ronda(r, d, 7) * np.sin(np.pi * t)).astype(np.float32), 1.2, -18, 5200)
if __name__ == '__main__':
    B, b, SAL, med = {}, bytearray(), os.environ.get('SAL'), {}
    for id, f, n, nv in (('paso_costra', paso_costra, 5, -20), ('paso_honda', paso_honda, 5, -21), ('paso_laja', paso_laja, 4, -24), ('avisa', avisa, 2, -14), ('cae', cae, 1, -12), ('grave', grave, 2, -18), ('soga', soga, 2, -19), ('gatea', gatea, 3, -22), ('halla', halla, 2, -16), ('pierde', pierde, 2, -19), ('filo', filo, 2, -24)):
        for i in range(n):
            x = listo(f(azar(f'pi{id}{i}'), i), nv, fin=.25 if id in ('cae', 'grave', 'halla') else .05); q = mp3(x); B.setdefault('pi3_' + id, []).append([len(b), len(q), round(len(x) / SR, 3)]); b += q; med.setdefault(id, []).append(fuerza(x))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/pi3_{id}_{i}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/pi.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/pi_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', sum(len(v) for v in B.values()), 'tomas'); print('fuerza (dB con oído):', {k: round(float(np.mean(v)), 1) for k, v in med.items()})
