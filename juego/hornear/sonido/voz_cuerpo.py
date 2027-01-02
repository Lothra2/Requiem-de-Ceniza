"""Una voz que ya existe, puesta a gritar o a cantar (2 ene 2027). De una frase grabada se saca la forma de la garganta (el sobre del espectro de una vocal, quitándole el tono) y con ella se hace sonar otra vez a otro tono, tan largo como haga falta y con
la aspereza que se pida. Es la voz de él porque la garganta es la de él. Solo lee las frases que el juego ya trae (`public/assets/voz`)."""
import os, functools, subprocess, numpy as np
from dsp import SR
VOZ = os.path.dirname(os.path.abspath(__file__)) + '/../../public/assets/voz/'
N = 4096; FQ = np.arange(N // 2 + 1) * SR / N
@functools.lru_cache(64)
def frase(f):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', VOZ + f + '.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True).stdout, np.float32).astype(float); return x / (np.abs(x).max() + 1e-9)
def tono_de(s, lo=60, hi=420):
    w = (s - s.mean()) * np.hanning(len(s)); M = 4 * len(s); a = np.fft.irfft(np.abs(np.fft.rfft(w, M)) ** 2)[:len(s)]; v = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(len(s)), M)) ** 2)[:len(s)]; a = a / (v + 1e-3 * v[0]); a /= a[0] + 1e-12
    i, j = int(SR / hi), min(len(s) - 1, int(SR / lo)); k = i + int(np.argmax(a[i:j] - np.linspace(0, .08, j - i))); return SR / k, a[k]
def sobre(x, t, f0):
    """El sobre del espectro en un instante, sin el peine del tono: ventana de tres períodos y promedio sobre dos tercios de tono (como CheapTrick)."""
    L = int(1.5 * SR / f0); c = int(t * SR); s = x[max(0, c - L):c + L]; s = s * np.hanning(len(s)); P = np.abs(np.fft.rfft(s, N)) ** 2; P += P.max() * 1e-8 + 1e-12; b = max(1, int(f0 * 2 / 3 / (SR / N))); C = np.concatenate([[0], np.cumsum(np.concatenate([P[b:0:-1], P, P[-2:-b - 2:-1]]))]); m = (C[2 * b + 1:] - C[:-2 * b - 1]) / (2 * b + 1); l = np.log(np.maximum(m[:len(P)], P.max() * 1e-9))
    q = np.fft.irfft(l); n = np.arange(len(q)); n = np.minimum(n, len(q) - n) / SR; li = np.sinc(f0 * n) * (1.18 - .18 * 2 * np.cos(2 * np.pi * f0 * n)); return np.fft.rfft(q * li).real
@functools.lru_cache(64)
def vocal(f, t0, t1):
    """La garganta de una vocal: los sobres de su tramo quieto (en log), parejos de fuerza."""
    x = frase(f); O = []
    for t in np.arange(t0, t1, .006):
        s = x[int((t - .022) * SR):int((t + .022) * SR)]; f0, r = tono_de(s)
        if r > .5: e = sobre(x, t, f0); O.append(e - e[(FQ > 150) & (FQ < 3000)].mean())
    return np.array(O) if O else np.zeros((1, N // 2 + 1))
def formantes(e, n=4):
    """Dónde están los picos del sobre (Hz)."""
    k = np.arange(2, len(e) - 2); p = k[(e[k] > e[k - 1]) & (e[k] >= e[k + 1]) & (FQ[k] > 220) & (FQ[k] < 5000)]; return [int(FQ[q]) for q in p[:n]]
def garganta(e, talla=1., abre=0., brillo=0., techo=11000.):
    """Retoca la garganta: `talla` < 1 un cuerpo más grande (todo baja), `abre` sube la primera (la boca abierta de quien grita), `brillo` en dB por octava desde 500 Hz."""
    f = FQ / talla; f = f / (1 + abre * np.exp(-((FQ - 620) / 420) ** 2)); y = np.interp(f, FQ, e); y = y + brillo / 8.686 * np.log2(np.maximum(FQ, 500) / 500); return y - np.maximum(0, FQ - techo) / 900.
def minima(l):
    """De un sobre (log de potencia) a su golpe de aire de fase mínima."""
    c = np.fft.irfft(l / 2); w = np.zeros(N); w[0] = 1; w[1:N // 2] = 2; w[N // 2] = 1; return np.fft.irfft(np.exp(np.fft.rfft(c * w)), N)[:int(.034 * SR)]
def curva(t, P): a = np.array(P, float); return np.interp(t, a[:, 0], a[:, 1])
def suena(r, d, f0, G, mez_, amp, ronca=0., tercia=0., aire=.25, temblor=.012, vib=(0, 0), grano=0., semilla_aire=None):
    """`f0` la curva del tono, `G` las gargantas y `mez_` por dónde va de una a otra (0 a len-1), `amp` la fuerza. `ronca`: un pulso de cada dos más flojo y corrido (la voz que se rompe abajo), `tercia`: uno de cada tres. Las que son curvas van de 0 a 1 en el tiempo.
    `aire`: cuánto soplo va con la voz. `grano`: aspereza de la garganta cerrada (modula a 24 y 41 Hz)."""
    n = int(d * SR); y = np.zeros(n + N); z = np.zeros(n + N); val = lambda q, t: curva(t, q) if isinstance(q, (list, tuple)) else q; t = .0; i = 0; IR = {}; fase = r.uniform(0, 6, 4); sh = 1.
    nx = r.standard_normal(N)
    while t < d - .002:
        f = curva(t, f0) * (1 + vib[1] * np.sin(2 * np.pi * vib[0] * t + fase[0]) * min(1, t / .4)) * (1 + .006 * np.sin(2 * np.pi * 2.3 * t + fase[1])); T = 1 / f; jit = r.standard_normal() * temblor * T; u = curva(t, mez_) if len(G) > 1 else 0.; k = (int(u), round((u % 1) * 12)); 
        if k not in IR:
            a = G[min(k[0], len(G) - 1)]; b = G[min(k[0] + 1, len(G) - 1)]; w = k[1] / 12; h = minima(a * (1 - w) + b * w); IR[k] = h / np.sqrt((h ** 2).sum())
        h = IR[k]; sh = .8 * sh + .2 * (1 + r.standard_normal() * .22); g = curva(t, amp) * sh; ro, te = val(ronca, t), val(tercia, t)
        if ro and i % 2: g *= 1 - ro; jit += T * .16 * ro
        if te and i % 3 == 1: g *= 1 - te; jit += T * .11 * te
        gr = val(grano, t)
        if gr: g *= 1 - gr * (.5 + .5 * np.sin(2 * np.pi * 24 * t + fase[2])) * (.6 + .4 * np.sin(2 * np.pi * 41 * t + fase[3]))
        p = (t + jit) * SR; p0 = int(p)
        if p0 >= 0: y[p0:p0 + len(h)] += h * g / np.sqrt(f / 120)
        L = int(T * SR * 1.9); w = r.standard_normal(L) * np.hanning(L); q = max(0, int(t * SR)); z[q:q + L + len(h) - 1] += np.convolve(w, h)[:len(z) - q] * g * val(aire, t) * .06; t += T; i += 1
    from dsp import hp; return (y + hp(z.astype(np.float32), 900, 1))[:n].astype(np.float32)
def busca(f, minimo=.045):
    """Las vocales quietas de una frase, con su tono y sus formantes (para elegir)."""
    x = frase(f); T = np.arange(.03, len(x) / SR - .03, .006); R = [tono_de(x[int((t - .022) * SR):int((t + .022) * SR)]) for t in T]; E = np.array([np.sqrt((x[int((t - .015) * SR):int((t + .015) * SR)] ** 2).mean()) for t in T]); E /= E.max(); O = []; i = 0
    while i < len(T):
        j = i
        while j + 1 < len(T) and R[j + 1][1] > .6 and E[j + 1] > .35 and abs(np.log2(R[j + 1][0] / R[j][0])) < .1: j += 1
        if T[j] - T[i] >= minimo: a, b = T[i] + .012, T[j] - .008; e = np.median(vocal(f, a, b), 0); O.append((round(a, 3), round(b, 3), int(np.median([q[0] for q in R[i:j + 1]])), round(float(E[i:j + 1].mean()), 2), formantes(e)))
        i = j + 1
    return O
if __name__ == '__main__':
    import sys, glob
    for c in sys.argv[1:]:
        for f in sorted(glob.glob(VOZ + c + '/*.mp3')):
            k = f[len(VOZ):-4]
            for a, b, f0, e, F in busca(k):
                if e > .5 and len(F) > 1 and b - a > .035: print(f'{k:32s} {a:.2f}-{b:.2f} f0 {f0} e{e} {F}')
