"""Las auras del templario (1 ene 2027): siete latidos, cada uno con la materia de su aura, lo que hace cada una cuando toca a alguien, y el coro. El coro no es un oscilador: son las voces de los ocho hombres que ya están grabados en el juego
(public/assets/voz). Se les buscan las vocales que sostienen parejas, se cortan período por período (PSOLA) y se cantan a la nota que les toca: queda la garganta de cada uno. Doce hermanos, re menor, si bemol, do y re. Nada se baja.
  python juego/hornear/sonido/auras3d.py      escribe juego/acto1/sonido/auras.bin y juego/src/mundo3d/auras_banco.json"""
import glob
import caza3d
from caza3d import *
from fabrica import campana
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
# ------------------------------------------------------------------ las voces
def _clip(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True).stdout, np.float32).copy()
def vocales(x):
    """Los tramos en que la voz se queda quieta en una vocal abierta: de dónde a dónde, y a qué nota."""
    H, W = int(.01 * SR), int(.046 * SR); N = max(0, (len(x) - W) // H); f0 = np.zeros(N); ab = np.zeros(N); en = np.zeros(N); h = np.hanning(W); fr = np.fft.rfftfreq(4 * W, 1 / SR)
    for k in range(N):
        q = x[k * H:k * H + W] * h; en[k] = np.sqrt((q ** 2).mean()); S = np.abs(np.fft.rfft(q, 4 * W)) ** 2; a = np.fft.irfft(S)[:W]; lo, hi = int(SR / 230), int(SR / 72); i = lo + int(np.argmax(a[lo:hi])); r = a[i] / (a[0] + 1e-12) / max(.35, 1 - i / W)
        if r > .74: f0[k] = SR / i; ab[k] = S[(fr > 420) & (fr < 1250)].sum() / (S[(fr > 1700) & (fr < 4200)].sum() * 3 + S[(fr > 90) & (fr < 330)].sum() * .5 + 1e-12)
    L = []; k = 0; u = en.max() * .22
    while k < N:
        j = k
        while j + 1 < N and f0[j] > 0 and f0[j + 1] > 0 and abs(f0[j + 1] / f0[j] - 1) < .035 and en[j] > u: j += 1
        if j - k >= 7: L.append(((j - k) * min(2.5, float(np.median(ab[k:j + 1]))), k * H, j * H + W, float(np.median(f0[k:j + 1]))))
        k = j + 1
    return sorted(L, reverse=True)
_V = None
def voces():
    global _V
    if _V: return _V
    _V = []
    for c in ('templario', 'berserker', 'monje', 'druida', 'nigromante', 'alquimista_h', 'arcanista_h', 'cazadora_h'):
        T = []
        for f in sorted(glob.glob(AQ + f'public/assets/voz/{c}/*/*.mp3')):
            x = _clip(f)
            for p, a, b, f0 in vocales(x)[:2]: T.append((p, x[a:b] / (np.abs(x[a:b]).max() + 1e-9), f0))
        T.sort(key=lambda q: -q[0]); _V.append((c, T[:5])); print(c, ' '.join(f'{len(q[1]) / SR * 1000:.0f}ms/{q[2]:.0f}Hz' for q in T[:5]))
    return _V
def canta(r, tramo, f0, notas, d):
    """La misma garganta en otra nota: los períodos de la grabación puestos a la distancia de la nota nueva. `notas`: [(desde, Hz)], con lo que tarda en llegar de una a otra."""
    P = SR / f0; m = [int(np.argmax(np.abs(tramo[:int(P * 1.2)])))]
    while m[-1] + P * 1.25 < len(tramo) - P: a = int(m[-1] + P * .82); m.append(a + int(np.argmax(tramo[a:int(m[-1] + P * 1.18)] * np.sign(tramo[m[0]]))))
    m = [q for q in m if q - P > 0 and q + P < len(tramo)]; w = int(P); G = [tramo[q - w:q + w] * np.hanning(2 * w) for q in m]; e = [np.sqrt((g ** 2).mean()) + 1e-6 for g in G]; G = [g / k for g, k in zip(G, e)]; y = np.zeros(int(d * SR) + 4 * w, np.float32); t = 0.; j = int(r.integers(len(G))); s = 1; vf, vp, va = U(r, 4.6, 5.7), U(r, 0, 6), U(r, .006, .013); ruta = 0.
    while t < d:
        f = notas[0][1]
        for (ta, fa), (tb, fb) in zip(notas, notas[1:]): u = min(1, max(0, (t - tb + .07) / .16)); f = f * (fb / fa) ** (u * u * (3 - 2 * u)) if u > 0 else f
        ruta = ruta * .97 + r.standard_normal() * .0016; f *= 1 + va * min(1, t / .8) * np.sin(2 * np.pi * vf * t + vp) + ruta; i = int(t * SR); y[i:i + 2 * w] += G[j]; t += 1 / f; j += s
        if j >= len(G) or j < 0 or r.random() < .05: s = -s; j = min(len(G) - 1, max(0, j + 2 * s))
    return norma(y)
def coro(r, acordes, d, quien, calla=.9):
    """`acordes`: [(desde, [nota de cada cuerda])]. `quien`: a qué cuerda va cada hermano. Entran casi juntos, cada uno con lo suyo, y a cada acorde le toca otra vocal."""
    V = voces(); capas = []
    for n, c in enumerate(quien):
        T = V[n % len(V)][1]
        if not T: continue
        o = U(r, 0, .09); N = [(t, a[c] * U(r, .9965, 1.0035)) for t, a in acordes]; y = np.zeros(int((d + 1) * SR), np.float32)
        for k, (t, _) in enumerate(acordes): # cada sílaba en su vocal, y se montan una sobre la otra
            fin = acordes[k + 1][0] + .10 if k + 1 < len(acordes) else d; tr = T[(n // len(V) + k) % len(T)]; q = canta(r, tr[1], tr[2], [(0, N[k - 1][1] if k else N[k][1]), (.05, N[k][1])], fin - t + .06); e = np.ones(len(q)); z = int(U(r, .07, .16) * SR); e[:z] = np.linspace(0, 1, z) ** 1.3; z = int((.14 if k + 1 < len(acordes) else calla) * SR); e[int((fin - t) * SR):] = 0; a = max(0, int((fin - t) * SR) - z); e[a:int((fin - t) * SR)] = np.linspace(1, 0, int((fin - t) * SR) - a) ** 1.2; e *= .74 + .26 * np.sin(np.pi * np.clip(np.arange(len(q)) / SR / (fin - t), 0, 1)); i = int((t + o) * SR); q = (q * e)[:len(y) - i]; y[i:i + len(q)] += q.astype(np.float32)
        capas.append((lp(hp(y, 62), 5200), 0, [-1, -2, -3, -4, -5][c] + U(r, -1.5, 1)))
    return mez(*capas)
# ------------------------------------------------------------------ los latidos: dos golpes sordos, y encima la materia de cada una
def bum(r, g=1., a=0, s=.19): return [(fun(cae(seno(66 * g, 41 * g, .2, 5), .07), .002, .06), .0, a), (fun(cae(seno(58 * g, 38 * g, .2, 5), .06), .002, .06), s, a - 4), (lp(fun(cae(cruda(r, .05), .012), .001, .02), 420), 0, a - 7)]
def ramas(r, n, d): return granos(r, n, d, lambda q: modal(q, (U(q, 700, 1500), U(q, 1900, 3100), U(q, 3600, 5400)), (.010, .006, .003), toque=1.1, br=7000), 1.1)
def brasas(r, n, d): return granos(r, n, d, lambda q: fun(cae(hp(cruda(q, .02), U(q, 1500, 4200)), U(q, .0015, .005)), .0002, .004), 1.)
@ef('au_late_fuerza', 2)
def _(r, i): g = U(r, .97, 1.03); return listo(mez(*bum(r, g), (modal(r, (612 * g, 1480 * g, 2590 * g, 3900 * g), (.16, .09, .05, .03), toque=.25), .015, -17), (soplo(r, .5, 260, 1100, .8, .12, .8), .03, -12)), -20, v=.2, fin=.08)
@ef('au_late_oracion', 2)
def _(r, i): g = U(r, .98, 1.02); return listo(sala(mez(*bum(r, g, -3), (fun(campana(r, 587.33, 1.0, .2), .06, .4), .02, -14), (fun(campana(r, 880., .8, .1), .09, .3), .19, -20), (soplo(r, .8, 500, 1500, .5, .4, .6), 0, -17)), 1.3, -13, 2800), -21, v=.25, fin=.25)
@ef('au_late_espinas', 2)
def _(r, i): return listo(mez(*bum(r, U(r, .95, 1.02), -1), (cruje(r, .36, 46, 24, (380, 860, 1640), 10), .02, -8), (ramas(r, 9, .3), .04, -11)), -20, v=.2, fin=.08)
@ef('au_late_firmeza', 2)
def _(r, i): return listo(mez(*bum(r, .86, 1), (lp(soplo(r, .8, 90, 260, 1.1, .3, .6), 420), 0, -4), (fun(campana(r, 146.83, 1.1, .1), .03, .4), .0, -15)), -20, v=.25, fin=.15)
@ef('au_late_llama', 2)
def _(r, i): return listo(mez(*bum(r, 1, -1), (brasas(r, 16, .5), .02, -9), (soplo(r, .62, 150, 520, 1., .25, .6), 0, -8)), -20, v=.2, fin=.1)
@ef('au_late_presteza', 2)
def _(r, i): g = U(r, .94, 1.06); return listo(mez(*bum(r, 1.16, -4, .15), (soplo(r, .55, 520 * g, 2600 * g, .6, .5, .42, .8), 0, -5), (soplo(r, .5, 1500, 4300, .4, .6, .35), .06, -17)), -21, v=.2, fin=.08)
@ef('au_late_conviccion', 2)
def _(r, i): return listo(sala(mez(*bum(r, .8, 1, .24), (granos(r, 5, .26, lambda q: modal(q, (U(q, 820, 1300), U(q, 2200, 3100), U(q, 4100, 5200)), (.05, .03, .015), toque=.6), 1.), .05, -14), (fun(campana(r, 110., 1.4, .25), .004, .5), 0, -12)), 1.1, -16, 2200), -20, v=.25, fin=.2)
# ------------------------------------------------------------------ lo que hacen
@ef('au_zarza', 3)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((soplo(r, .18, 500 * g, 3100 * g, .6, .4, .4), 0, -3), (cruje(r, .5, 120, 34, (420 * g, 960 * g, 1900 * g, 3100 * g), 9), .07, 0), (ramas(r, 22, .5), .06, -5), (fun(cae(bp(cruda(r, .06), 300, 1800), .014), .001, .02), .09, -2)), -15, v=.15, fin=.08)
@ef('au_frena', 3)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((lp(soplo(r, .42, 900 * g, 130 * g, 1., .25, .6, .7), 1500), 0, 0), (fun(seno(120 * g, 52 * g, .24, 4), .004, .1), .05, 0), (fun(campana(r, 220 * g, .8, .1), .01, .3), .05, -16)), -16, v=.15, fin=.1)
@ef('au_paso', 4)
def _(r, i): g = U(r, .9, 1.14); return listo(mez((modal(r, (980 * g, 2310 * g, 3790 * g, 5900 * g), (.055, .035, .02, .01), toque=.8, br=9000), 0, 0), (fun(cae(lp(cruda(r, .06), 700), .012), .0005, .02), 0, 1), (brasas(r, 5, .09), .005, -8)), -17, v=.05, fin=.03)
@ef('au_raja', 3)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((modal(r, (410 * g, 1130 * g, 2270 * g, 3700 * g, 5600 * g), (.09, .06, .04, .02, .012), toque=1.6, br=11000), 0, 0), (cruje(r, .34, 260, 60, (900 * g, 2100 * g, 3900 * g), 12), .015, -3), (granos(r, 9, .4, lambda q: modal(q, (U(q, 1600, 2600), U(q, 3600, 5200)), (.03, .014), toque=.8), 1.2), .09, -10)), -15, v=.1, fin=.06)
@ef('au_cruje', 2)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((modal(r, (690 * g, 1480 * g, 2500 * g), (.02, .012, .006), toque=1.5), 0, 0), (cruje(r, .2, 190, 70, (760 * g, 1700 * g, 2900 * g), 10), .01, -4)), -16, v=.06, fin=.04)
@ef('au_arde', 3)
def _(r, i): return listo(mez((fun(cae(hp(cruda(r, .45), 2100), .12), .012, .14), 0, 0), (brasas(r, 12, .35), .01, -2), (fun(cae(bp(cruda(r, .2), 260, 900), .05), .006, .06), 0, -5)), -18, v=.1, fin=.08)
@ef('au_sangre', 2)
def _(r, i): x = mez(*[(modal(r, (U(r, 330, 520), U(r, 760, 1050)), (.03, .014), toque=.15, br=1800), .07 * k + U(r, 0, .03), -2 - k) for k in range(6)]); return listo(sala(mez((al_reves(x), 0, 0), (soplo(r, .5, 300, 1200, .5, .7, .25), 0, -9)), .8, -14, 2600), -18, v=.15, fin=.15)
@ef('au_abre', 1)
def _(r, i): return listo(sala(mez((fun(seno(84, 32, .7, 3.5), .004, .25), 0, 1), (soplo(r, 1.0, 260, 3400, .8, .5, .45), 0, -4), *[(fun(campana(r, f, 1.6, .35), .004, .5), .05 + .06 * k, -7 - k) for k, f in enumerate((293.66, 440., 587.33, 698.46, 880., 1174.66))], (granos(r, 40, 1.1, lambda q: modal(q, (U(q, 2600, 4200), U(q, 5200, 7800)), (.05, .02), toque=.3), .8), .05, -13)), 2.2, -11, 4200), -13, v=.3, fin=.5)
@ef('au_jura', 1)
def _(r, i): return listo(sala(lp(coro(r, [(0, [73.42, 110., 146.83, 146.83, 220.]), (1.35, [73.42, 110., 146.83, 174.61, 220.])], 2.9, (0, 1, 2, 1, 2, 3, 0, 2), 1.1), 2300), 2.6, -9, 2600), -17, v=.4, fin=.6)
@ef('au_coro', 2)
def _(r, i):
    A = [[(0, [73.42, 110., 146.83, 174.61, 220.]), (2.3, [58.27, 116.54, 146.83, 174.61, 233.08]), (4.4, [65.41, 130.81, 164.81, 196., 261.63]), (6.4, [73.42, 146.83, 174.61, 220., 293.66])], [(0, [73.42, 146.83, 174.61, 220., 293.66]), (2.2, [98., 116.54, 146.83, 196., 293.66]), (4.3, [110., 110., 164.81, 220., 277.18]), (6.5, [73.42, 110., 146.83, 220., 293.66])]][i]
    return listo(sala(coro(r, A, 9.2, (0, 1, 2, 3, 0, 4, 2, 1, 3, 2, 4, 1), 1.5), 3.4, -7, 3600), -14, v=.5, fin=.9)
if __name__ == '__main__':
    import fabrica, json
    voces(); fabrica.R.clear(); fabrica.R.update({k: (f, n, 'auras', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:20s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/auras.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/auras_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
