"""Thor en el 3D (29 dic 2026): su ladrido, el olfateo y la escarbada, para cuando busca tesoros. El ladrido sale de una grabación CC0 (dog-barking-mono, la misma de los perros de las aldeas) bajada a perro grande y de pecho;
el olfateo es aire por la nariz, corto y seguido; la escarbada, tierra y grava de los pasos CC0.
  CC0=/tmp/cc0 python3 juego/hornear/sonido/thor3d.py      escribe juego/acto1/sonido/thor.bin y juego/src/mundo3d/thor_banco.json (y los wav en /tmp/requiem-pruebas/sonidos/thor3d)"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fabrica import *
import fabrica
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
GUAU = [(0, .30), (.47, .80), (1.08, 1.42), (1.60, 1.98)]
def guau(r, i, k=.84):
    a, b = GUAU[i % 4]; x = tono(corta(G('dog_barking_mono', a, b), .34, .06), k * U(r, .97, 1.03)); return mez((x, 0, 0), (lp(tono(x, .5), 420), .004, -9))
@ef('thor3_ladra', 6)
def _(r, i):
    c = [(guau(r, i), 0, 0)]
    if i % 3: c.append((guau(r, i + 1, .87), .34 + U(r, 0, .05), -1.5))
    if i == 5: c.append((guau(r, i + 2, .82), .74, -.5))
    return listo(sala(mez(*c), .6, -21), -17.5, fin=.12)
def aire(r, d, f0, f1):
    n = int(d * SR); x = r.standard_normal(n); t = np.arange(n) / n; e = np.minimum(1, t / .12) * (1 - t) ** 1.3; return lp(hp(x, f0), f1) * e
@ef('thor3_olfatea', 4)
def _(r, i):
    c, t = [], 0.
    for q in range(serie(i, 7, 6, 8, 6)):
        d = U(r, .055, .09); c.append((aire(r, d, 900, U(r, 3600, 5200)), t, -3 - 2 * (q % 2))); t += d + U(r, .035, .07)
        if q == 3: t += U(r, .1, .18)
    c.append((aire(r, .34, 420, 2300), t + .05, -6)); return listo(mez(*c), -27, fin=.08)
@ef('thor3_escarba', 6)
def _(r, i):
    g = G(serie(i, 'pasos2__gravel', 'pasos2__mud02')); p = lambda k, d: corta(tono(g, k), d, .05)
    return listo(mez((lp(p(U(r, .72, .92), .19), 2600), 0, 0), (hp(p(U(r, 1.2, 1.5), .13), 1200), .035, -7), (aire(r, .16, 300, 1700), .01, -9), (lp(golpe(r, i, U(r, .9, 1.1)), 260), 0, -13)), -23, fin=.05)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'thor', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray(); AQ = os.path.dirname(os.path.abspath(__file__)) + '/../../'
    for id in R:
        _, g, o = hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:18s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/thor.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/thor_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
