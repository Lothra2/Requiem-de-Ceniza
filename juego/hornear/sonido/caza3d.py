"""La flecha de la cazadora suena a lo que toca (1 ene 2027): la madera del arco que cruje al tensar, el golpe seco de la cuerda, el silbido, y el clavarse distinto en madera, piedra, tierra, carne, hueso, escudo y agua.
Más lo de sus poderes: la brea que prende, la escarcha que cuaja, la esquirla que rebota, el cielo de astas y el cometa. Ninguno se corta: todos terminan solos.
No baja nada: se hace por código (golpes modales, roces, ruido en su franja), y en la carne usa una toma que el juego ya trae.
  python juego/hornear/sonido/caza3d.py      escribe juego/acto1/sonido/caza.bin y juego/src/mundo3d/caza_banco.json"""
import os, sys, json, subprocess, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fabrica
from dsp import *
AQ = os.path.dirname(os.path.abspath(__file__)) + '/../../'; BA = AQ + 'public_prueba/mov/extra/audio/'; F = json.load(open(BA + 'banco.json'))['s']; R = {}
U = lambda r, a, b: float(r.uniform(a, b))
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
@functools.lru_cache(40)
def toma(id, i):
    o, l, _ = F[id][1][i % len(F[id][1])]; b = open(BA + F[id][0] + '.bin', 'rb').read()[o:o + l]
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=b, stdout=subprocess.PIPE, check=True).stdout, np.float32); q = np.abs(x) > np.abs(x).max() * .05; x = x[int(np.argmax(q)):]; return x / (np.abs(x).max() + 1e-9)
def cruda(r, d): return r.standard_normal(int(d * SR)).astype(np.float32) / 3
def norma(x): return x / (np.abs(x).max() + 1e-9)
def modal(r, fs, taus, amps=None, toque=.35, br=6000):
    t = np.arange(int(max(taus) * 7 * SR)) / SR; y = np.zeros(len(t), np.float32)
    for k, f in enumerate(fs): y += ((amps[k] if amps else 1 / (1 + k * .6)) * np.sin(2 * np.pi * f * U(r, .98, 1.02) * t + U(r, 0, 6)) * np.exp(-t / taus[min(k, len(taus) - 1)])).astype(np.float32)
    n = lp(cruda(r, .006), br); y[:len(n)] += n * toque * 3; return fun(norma(y), .0003, .01)
def cruje(r, d, f0, f1, res, q=14, fuerza_=lambda u: 1):
    """La madera que cede: se pega y se suelta, cada vez más seguido."""
    n = int(d * SR); y = np.zeros(n, np.float32); t = 0.
    while t < d: y[min(n - 1, int(t * SR))] = U(r, .4, 1) * fuerza_(t / d) * (1 if r.random() < .85 else 2.2); f = f0 + (f1 - f0) * t / d; t += U(r, .6, 1.5) / f
    s = np.zeros(n, np.float32)
    for k, f in enumerate(res): s += signal.sosfilt(signal.butter(1, [f * (1 - 1 / q) / (SR / 2), f * (1 + 1 / q) / (SR / 2)], 'band', output='sos'), y).astype(np.float32) / (1 + .4 * k)
    return fun(norma(s), .01, min(.12, d * .3))
def soplo(r, d, f0, f1, an=.5, sube_=.25, baja=.6, curva=1.):
    """Aire que pasa: ruido en una franja que se corre de f0 a f1."""
    n = int(d * SR); w = cruda(r, d); N = 24; y = np.zeros(n, np.float32); t = np.linspace(0, 1, n); c = np.linspace(0, 1, N)
    for k in range(N):
        f = f0 * (f1 / f0) ** (c[k] ** curva); b = bp(w, f * (1 - an * .5), min(f * (1 + an * .5), 19000), 1); y += b * np.clip(1 - np.abs(t - c[k]) * (N - 1), 0, 1).astype(np.float32)
    e = np.minimum(1, t / sube_) ** 1.5 * np.minimum(1, (1 - t) / baja) ** 1.4; return norma(y * e.astype(np.float32))
def tiembla(r, f, d, k=1.):
    """El asta que queda vibrando: un zumbido corto y de madera."""
    t = np.arange(int(d * SR)) / SR; return fun(norma(((np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.02 * t) + .22 * np.sin(2 * np.pi * f * 3.1 * t)) * np.exp(-t / (d * .24)) * (.7 + .3 * np.sin(2 * np.pi * 14 * t))).astype(np.float32)), .002, .03) * k
def granos(r, n, d, hace, cae_=2.):
    return mez(*[(hace(r), float(d * r.random() ** cae_), U(r, -12, 0)) for _ in range(n)])
@ef('cz_tensa', 4)
def _(r, i): d = U(r, .4, .5); return listo(mez((cruje(r, d, 34, 120, (430, 980, 1750)), 0, 0), (fun(seno(150, 232, d, -1.4), .1, .1), 0, -17), (bp(cruda(r, d), 2400, 6000) * np.linspace(.1, 1, int(d * SR)).astype(np.float32), 0, -22)), -27, fin=.1)
@ef('cz_cruje', 2)
def _(r, i):
    d = 1.; c = [(cruje(r, d, 12, 66, (210, 560, 1180, 2050), 9, lambda u: .4 + .8 * u), 0, 0), (fun(lp(cruda(r, d), 130) * np.linspace(.05, 1, int(d * SR)).astype(np.float32) ** 2, .05, .1), 0, 2)]
    for k in range(5): c.append((modal(r, (U(r, 260, 420), U(r, 700, 1100), U(r, 1700, 2400)), (.03, .016), toque=.8), .25 + .16 * k + U(r, 0, .05), -11 + 1.6 * k))
    return listo(mez(*c), -20, fin=.12)
@ef('cz_suelta', 5)
def _(r, i):
    g = U(r, .94, 1.06); cu = sum(np.sin(2 * np.pi * 96 * g * k * np.arange(int(.3 * SR)) / SR) * np.exp(-np.arange(int(.3 * SR)) / SR / (.05 / k ** .6)) / k for k in range(1, 9)).astype(np.float32)
    return listo(mez((modal(r, (122 * g, 251 * g, 410 * g), (.045, .026), toque=.2), 0, 0), (fun(norma(cu), .001, .06), .002, -5), (fun(cae(bp(cruda(r, .09), 1700, 5600), .011), .0004, .02), .001, -2), (soplo(r, .22, 2600, 900, .9, .08, .8), .012, -11)), -17, fin=.1)
@ef('cz_silba', 4)
def _(r, i):
    d = U(r, .46, .6); t = np.arange(int(d * SR)) / SR; f = np.interp(t / d, [0, .42, 1], [2150, 1760, 1180]) * U(r, .93, 1.07); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t / d - .42) / .2) ** 2) * (.75 + .25 * np.sin(2 * np.pi * 41 * t)); return listo(mez((soplo(r, d, 3300, 1000, .55, .38, .6), 0, 0), (fun(s.astype(np.float32), .02, .1), 0, -13)), -25, fin=.16)
@ef('cz_madera', 5)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((modal(r, (196 * g, 505 * g, 960 * g, 1640 * g), (.04, .022, .014, .008), toque=.9), 0, 0), (fun(cae(lp(cruda(r, .12), 420), .03), .0005, .03), 0, 1), (tiembla(r, 118 * g, .5), .012, -8), (granos(r, 5, .18, lambda q: modal(q, (U(q, 1500, 3200),), (.005,), toque=1.5), 1.4), .03, -19)), -17, fin=.12)
@ef('cz_piedra', 5)
def _(r, i): g = U(r, .9, 1.12); return listo(sala(mez((modal(r, (2380 * g, 3920 * g, 5650 * g, 7600 * g), (.05, .03, .016, .01), toque=1.2, br=9000), 0, 0), (fun(cae(hp(cruda(r, .05), 1500), .007), .0003, .02), 0, 2), (fun(cae(lp(cruda(r, .1), 900), .016), .0004, .03), 0, -4), (granos(r, 9, .34, lambda q: modal(q, (U(q, 1900, 5200),), (.004,), toque=2), 1.5), .05, -14)), .5, -19), -18, fin=.14)
@ef('cz_parte', 3)
def _(r, i): return listo(mez((modal(r, (690, 1480, 2600), (.012, .007), toque=2.4), 0, 0), (fun(cae(bp(cruda(r, .06), 900, 5200), .009), .0003, .02), .004, 1), (modal(r, (940, 2100), (.01,), toque=2), .021, -5), (granos(r, 9, .24, lambda q: modal(q, (U(q, 1200, 3600),), (.006,), toque=2)), .03, -12)), -21, fin=.12)
@ef('cz_carne', 5)
def _(r, i): return listo(mez((corta(tono(toma('golpe_carne', i), U(r, 1.02, 1.16)), .3, .14), 0, -2), (fun(cae(lp(cruda(r, .16), 520), .034), .0006, .04), 0, 1), (fun(bp(cruda(r, .16), 420, 2100) * np.linspace(1, 0, int(.16 * SR)).astype(np.float32) ** 2, .01, .06), .012, -8), (tiembla(r, 92, .2), .012, -15)), -18, fin=.1)
@ef('cz_hueso', 4)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((modal(r, (880 * g, 1690 * g, 2750 * g), (.02, .012, .008), toque=1.2), 0, 0), (fun(cae(lp(cruda(r, .1), 700), .018), .0005, .03), 0, -1), (granos(r, 6, .2, lambda q: modal(q, (U(q, 1100, 2600),), (.008,), toque=1)), .03, -11), (tiembla(r, 126, .24), .01, -14)), -18, fin=.1)
@ef('cz_escudo', 4)
def _(r, i): g = U(r, .94, 1.06); return listo(mez((modal(r, (142 * g, 330 * g, 720 * g), (.06, .03, .016), toque=.9), 0, 1), (modal(r, (655 * g, 1490 * g, 2230 * g, 3380 * g), (.2, .13, .08, .05), toque=.5), .001, -9), (tiembla(r, 112, .45), .012, -11)), -16, fin=.16)
@ef('cz_tierra', 5)
def _(r, i): return listo(mez((fun(cae(lp(cruda(r, .16), 300), .03), .0006, .05), 0, 2), (fun(cae(bp(cruda(r, .2), 600, 3000), .032), .0006, .06), .001, -5), (modal(r, (160, 380), (.03, .016), toque=.4), 0, -3), (tiembla(r, 104, .34), .012, -12), (granos(r, 7, .26, lambda q: bp(cruda(q, .008), 900, 4200)), .03, -13)), -20, fin=.12)
@ef('cz_agua', 4)
def _(r, i): return listo(mez((fun(seno(260, 940, .08, -2.2), .002, .03), .006, -6), (fun(cae(bp(cruda(r, .42), 700, 5600), .09), .002, .16), 0, 0), (fun(cae(lp(cruda(r, .2), 420), .04), .001, .08), 0, -1), (granos(r, 9, .5, lambda q: fun(seno(U(q, 500, 1100), U(q, 1200, 2400), .035, -2), .002, .015), 1.1), .09, -13)), -20, fin=.2)
@ef('cz_cae', 3)
def _(r, i): t, c = 0., []; \
    [c.append((modal(r, (U(r, 760, 900), U(r, 1380, 1600), 2500), (.02, .012, .008), toque=.7), sum((.15, .11, .07, .05)[:k]) + U(r, 0, .02), -3.5 * k)) for k in range(5)]; return listo(mez(*c), -25, fin=.08)
@ef('cz_esquirla', 5)
def _(r, i):
    d = U(r, .34, .5); t = np.arange(int(d * SR)) / SR; f = U(r, 2900, 4100) * np.exp(-t * U(r, 1.4, 2.4)); s = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(2 * np.pi * np.cumsum(f * 1.51) / SR)) * np.exp(-t / (d * .3)) * (.75 + .25 * np.sin(2 * np.pi * 33 * t)); return listo(mez((modal(r, (U(r, 3000, 3700), 5300, 7100), (.05, .03, .015), toque=1.4, br=9000), 0, 0), (fun(s.astype(np.float32), .004, .12), .004, -6)), -23, fin=.14)
@ef('cz_racimo', 3)
def _(r, i): return listo(sala(mez((fun(seno(150, 42, .34, 6), .0008, .1), 0, 2), (fun(cae(hp(cruda(r, .3), 700), .035), .0004, .1), 0, 1), (fun(cae(lp(cruda(r, .4), 1100), .07), .0006, .14), 0, 2), (granos(r, 20, .34, lambda q: modal(q, (U(q, 2200, 6400), U(q, 3000, 8200)), (.03, .015), toque=1, br=9000), 1.7), .012, -8)), .6, -17), -14, fin=.2)
@ef('cz_prende', 3)
def _(r, i): return listo(mez((soplo(r, .62, 260, 1300, 1.1, .16, .78), 0, 0), (lp(soplo(r, .7, 120, 420, 1.1, .2, .75), 500), 0, 2), (granos(r, 22, .6, lambda q: fun(cae(hp(cruda(q, .01), 1600), .0016), .0002, .004), 1.1), .05, -7)), -20, fin=.24)
@ef('cz_escarcha', 4)
def _(r, i): return listo(mez((granos(r, 46, .62, lambda q: modal(q, (U(q, 2300, 5200), U(q, 5200, 9500)), (.007, .004), toque=1.6, br=12000), 1.9), 0, 0), (fun(cae(hp(cruda(r, .5), 3600), .12), .004, .2), 0, -13), (cruje(r, .34, 70, 24, (900, 2100, 3900), 9, lambda u: 1 - .7 * u), 0, -5), (fun(cae(lp(cruda(r, .14), 500), .03), .001, .05), 0, -5)), -20, fin=.2)
@ef('cz_sube', 2)
def _(r, i): return listo(mez(*[(soplo(r, U(r, .5, .75), U(r, 700, 1100), U(r, 2600, 4200), .6, .12, .85), .018 * k, -3 - k * .8) for k in range(7)]), -21, fin=.26)
@ef('cz_lluvia', 2)
def _(r, i):
    c = [(soplo(r, .5, 3600, 1500, .9, .7, .28), 0, -5)]
    for w in range(5):
        for k in range(6 if w == 0 else 21): c.append((mez((fun(cae(lp(cruda(r, .1), U(r, 240, 420)), .02), .0005, .03), 0, 1), (fun(cae(bp(cruda(r, .08), 900, U(r, 2600, 5200)), .012), .0004, .03), 0, -4), (modal(r, (U(r, 380, 900), U(r, 1100, 2100)), (.014, .008), toque=.6), 0, -5)), .1 + .3 * w + (U(r, -.03, .03) if k < 8 else U(r, 0, .26)), U(r, -14, -3)))
        c.append((soplo(r, .34, 3000, 1300, .9, .5, .45), max(0., .1 + .3 * w - .17), -13))
    return listo(sala(mez(*c), .9, -18), -15, v=.3, fin=.4)
@ef('cz_cometa', 2)
def _(r, i):
    d = 2.1; n = int(d * SR); t = np.arange(n) / SR; e = np.minimum(1, t / .03) * np.exp(-t / .62); x = norma(ruido(d, r, 1.2)); return listo(sala(mez((bp(x, 60, 520) * e.astype(np.float32), 0, 2), (soplo(r, d * .8, 2200, 380, 1.1, .03, .95), 0, -3), (fun(seno(86, 34, .9, 4), .004, .4), 0, 1), (granos(r, 60, 1.5, lambda q: fun(cae(hp(cruda(q, .014), 1100), .002), .0002, .006), 1.3), .03, -8)), 1.2, -16), -14, v=.2, fin=.5)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'caza', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:13s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/caza.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/caza_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
