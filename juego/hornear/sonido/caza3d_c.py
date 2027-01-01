"""Los sonidos del halcón y la cacería de la cazadora (acto 1 en 3D, 1 ene 2027), hechos por código con las herramientas de caza3d.py (los del arco). Ninguno lleva música: el grito es una garganta (un tono que trepa, se quiebra y cae, con su
aspereza), las alas son aire, el cascabel bronce, la marca es brasa que se abre, y la señal de caza un cuerno de asta.
  python juego/hornear/sonido/caza3d_c.py      escribe juego/acto1/sonido/caza_c.bin y juego/src/mundo3d/caza_c_banco.json"""
import caza3d as c3
from caza3d import *
c3.R.clear()
def voz(r, pts, d, arm=(1, .55, .32, .16, .08), aspe=.22, hz=88, alea=.012):
    """Un tono que sigue (segundo, hz), con armónicos y la garganta que raspa."""
    n = int(d * SR); t = np.arange(n) / SR; f = np.interp(t, [a for a, _ in pts], [b for _, b in pts]); k = np.convolve(r.standard_normal(n // 200 + 3), [.25, .5, .25], 'same'); f = f * (1 + alea * np.interp(t, np.arange(len(k)) * 200 / SR, k)); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(a * np.sin(ph * (i + 1) + i) for i, a in enumerate(arm)); return norma((y * (1 - aspe * .5 + aspe * .5 * np.sin(2 * np.pi * hz * t + 2 * np.sin(2 * np.pi * 7 * t)))).astype(np.float32))
def env(x, a, b, h=1.): n = len(x); t = np.arange(n) / SR; d = n / SR; return (x * np.minimum(1, t / a) * np.minimum(1, (d - t) / b) ** h).astype(np.float32)
@ef('hc_grito', 4)
def _(r, i):
    g = U(r, .94, 1.06); d = U(r, .85, 1.1); y = env(voz(r, [(0, 2350 * g), (.05, 3250 * g), (.16, 3420 * g), (d * .55, 2980 * g), (d, 2050 * g)], d, aspe=.46, hz=U(r, 74, 104), alea=.02), .016, .42, 1.3); return listo(sala(mez((y, 0, 0), (env(bp(cruda(r, d), 2300, 5200), .02, .5), 0, -13)), 1.3, -13), -15, v=.2, fin=.4)
@ef('hc_kek', 3)
def _(r, i):
    g = U(r, .94, 1.07); q = [(env(voz(r, [(0, 2250 * g), (.018, 2560 * g), (.075, 1900 * g)], .075, aspe=.5, hz=120), .004, .05), .112 * k + U(r, 0, .01), -abs(k - 1.5) * 1.6) for k in range(4 + i % 2)]; return listo(sala(mez(*q), .8, -16), -16, fin=.25)
@ef('hc_ala', 5)
def _(r, i): return listo(mez((soplo(r, U(r, .17, .23), 120, 520, 1.1, .42, .55), 0, 0), (fun(bp(cruda(r, .16), 900, 3800), .03, .1), .02, -15), (lp(cruda(r, .12), 190) * np.hanning(int(.12 * SR)).astype(np.float32), .01, 1)), -19, fin=.08)
@ef('hc_posa', 3)
def _(r, i): return listo(mez((cruje(r, .34, 60, 190, (520, 1150, 2100)), .02, -5), (granos(r, 6, .05, lambda q: modal(q, (U(q, 900, 1500), U(q, 2100, 3100)), (.012, .006), toque=1.6), 1.), 0, -3), (fun(cae(lp(cruda(r, .12), 420), .025), .0005, .04), 0, 1), (soplo(r, .32, 260, 900, 1.1, .2, .7), .03, -7), (fun(bp(cruda(r, .3), 1200, 5200), .05, .2), .08, -17)), -17, fin=.1)
@ef('hc_cascabel', 4)
def _(r, i):
    g = U(r, .97, 1.04); t, q = 0., []
    for k in range(3 + i % 3): q.append((modal(r, (3080 * g, 4630 * g, 6240 * g, 8350 * g), (.16, .11, .07, .04), (1, .7, .45, .25), toque=.5), t, -3 * k + U(r, -2, 2))); t += U(r, .05, .11)
    return listo(mez(*q), -25, fin=.2)
@ef('hc_sacude', 3)
def _(r, i): d = .78; n = int(d * SR); t = np.arange(n) / SR; w = bp(cruda(r, d), 500, 4600) * (.25 + .75 * np.clip(np.sin(2 * np.pi * 11.5 * t), 0, 1) ** 1.3).astype(np.float32); return listo(mez((env(w, .05, .35), 0, 0), (env(lp(cruda(r, d), 320) * (.3 + .7 * np.clip(np.sin(2 * np.pi * 11.5 * t + .4), 0, 1)).astype(np.float32), .05, .3), 0, 1)), -19, fin=.15)
@ef('hc_cae', 3)
def _(r, i): d = U(r, .5, .6); return listo(mez((soplo(r, d, 420, 3900, .5, .75, .12, 1.3), 0, 0), (env(voz(r, [(0, 700), (d, 2100)], d, arm=(1, .1), aspe=.1), .35, .05), 0, -19)), -17, fin=.06)
@ef('hc_garra', 4)
def _(r, i): return listo(mez(*[(fun(cae(bp(cruda(r, .16), U(r, 900, 1500), U(r, 4200, 7000)), U(r, .018, .03)), .0005, .05), .016 * k, -2 * k) for k in range(3)], (fun(cae(lp(cruda(r, .2), 380), .035), .0006, .06), 0, 2), (corta(tono(toma('golpe_carne', i), U(r, 1, 1.15)), .26, .12), .004, -3)), -14, fin=.1)
@ef('hc_golpe', 2)
def _(r, i): return listo(sala(mez((fun(seno(135, 36, .5, 5), .0008, .2), 0, 3), (fun(cae(hp(cruda(r, .3), 900), .03), .0004, .1), 0, 0), (fun(cae(lp(cruda(r, .7), 900), .11), .0006, .3), 0, 2), (granos(r, 46, .7, lambda q: fun(cae(bp(cruda(q, .02), U(q, 400, 900), 3800), .003), .0002, .008), 1.6), .03, -5), (soplo(r, .8, 900, 180, 1.1, .03, .95), .01, -2)), 1.1, -15), -12, v=.2, fin=.5)
@ef('hc_silbo', 2)
def _(r, i):
    g = (1, 1.06)[i % 2]; d = .52; y = voz(r, [(0, 1750 * g), (.07, 2540 * g), (.19, 2600 * g), (.21, 2050 * g), (.25, 2010 * g), (.33, 3080 * g), (.46, 3150 * g), (d, 2700 * g)], d, arm=(1, .12, .03), aspe=.05, alea=.006); t = np.arange(len(y)) / SR; y = y * (1 - .85 * np.exp(-((t - .215) / .016) ** 2)).astype(np.float32); return listo(sala(mez((env(y, .02, .09), 0, 0), (env(bp(cruda(r, d), 2200, 5200), .02, .1), 0, -17)), 1.6, -12), -16, fin=.5)
@ef('hc_hiere', 4)
def _(r, i): return listo(mez(*[(fun(cae(bp(cruda(r, .2), 1400, 6200), .026), .002, .06), .03 * k, -1.5 * k) for k in range(3)], (env(hp(cruda(r, .62), 3000), .01, .55, 2.2), .05, -10), (granos(r, 22, .55, lambda q: fun(cae(hp(cruda(q, .01), 1800), .0016), .0002, .004), 1.5), .05, -6), (fun(seno(210, 96, .22, 4), .003, .1), 0, -5)), -18, fin=.15)
@ef('hc_late', 2)
def _(r, i): return listo(mez((fun(seno(78, 41, .19, 5), .004, .09), 0, 2), (fun(lp(cruda(r, .1), 160), .004, .07), 0, -2), (fun(seno(70, 38, .17, 5), .004, .09), .23, -1.5), (fun(lp(cruda(r, .09), 150), .004, .06), .23, -5)), -17, v=.2, fin=.1)
@ef('hc_caza', 1)
def _(r, i):      # (un cuerno de asta: dos notas, la segunda más arriba, que se quiebra al final. Detrás, lejos, le contestan)
    d = 1.75; n = int(d * SR); t = np.arange(n) / SR; y = voz(r, [(0, 168), (.07, 196), (.5, 197), (.56, 262), (1.35, 263), (d, 214)], d, arm=(1, .9, .75, .55, .42, .3, .2, .13, .08), aspe=.14, hz=26, alea=.004); y = mez((lp(y, 1500), 0, 0), (bp(y, 900, 2600) * np.minimum(1, t / .5).astype(np.float32), 0, -5), (bp(cruda(r, d), 300, 1800), 0, -24)); y = env(y, .05, .35); L = [(sala(env(voz(r, [(0, 300 * g), (.25, 455 * g), (.95, 470 * g), (1.5, 330 * g)], 1.5, arm=(1, .28, .1), aspe=.06, hz=5), .2, .6), 2.2, -3), a, -15) for g, a in ((1, .85), (1.19, 1.1), (.84, 1.35))]; return listo(sala(mez((y, 0, 0), *L), 2.2, -11), -13, v=.3, fin=.8)
@ef('hc_bandada', 1)
def _(r, i):
    d = 2.5; C = []
    for k in range(120): a = float(np.clip(r.normal(1.05, .42), 0, 2.2)); C.append((soplo(r, U(r, .12, .2), 160, U(r, 420, 760), 1.1, .4, .55), a, -abs(a - 1.05) * 11 + U(r, -7, 0)))
    for k in range(7): a = float(np.clip(r.normal(1.0, .5), .1, 2.0)); g = U(r, .8, 1.25); C.append((env(voz(r, [(0, 2400 * g), (.05, 3200 * g), (.45, 2200 * g)], .45, aspe=.5), .01, .25), a, -15 - abs(a - 1.05) * 6))
    n = int(d * SR); t = np.arange(n) / SR; C.append((lp(cruda(r, d), 210) * np.exp(-((t - 1.1) / .5) ** 2).astype(np.float32), 0, -2)); return listo(sala(mez(*C), 1.2, -17), -14, v=.3, fin=.5)
@ef('hc_ciervo', 2)
def _(r, i):      # (la brama: un pecho grande, ronco, que termina en un quejido)
    g = (1, .9)[i % 2]; d = 1.6; y = voz(r, [(0, 92 * g), (.22, 148 * g), (.7, 156 * g), (1.1, 128 * g), (d, 84 * g)], d, arm=(1, .9, .8, .72, .6, .5, .42, .34, .28, .22, .16, .12), aspe=.5, hz=31, alea=.02); return listo(sala(env(mez((bp(y, 260, 620), 0, 0), (bp(y, 850, 1400), 0, -5), (lp(y, 240), 0, -1), (bp(cruda(r, d), 400, 1600), 0, -17)), .1, .6), 2., -11), -15, v=.3, fin=.7)
@ef('hc_asta', 3)
def _(r, i): g = U(r, .92, 1.1); return listo(mez((modal(r, (590 * g, 1270 * g, 2080 * g, 3350 * g), (.05, .03, .02, .012), toque=1.4), 0, 0), (modal(r, (470 * g, 990 * g, 1730 * g), (.06, .035, .02), toque=1.2), .035, -3), (fun(cae(lp(cruda(r, .25), 420), .045), .0006, .08), 0, 3), (granos(r, 26, .5, lambda q: fun(cae(hp(cruda(q, .014), 1900), .003), .0003, .006), 1.4), .02, -8), (soplo(r, .45, 500, 2400, 1., .2, .7), 0, -8)), -14, fin=.15)
@ef('hc_hojas', 3)
def _(r, i): return listo(mez((granos(r, 80, .95, lambda q: fun(cae(bp(cruda(q, .024), U(q, 1500, 2800), 7800), .005), .001, .01), 1.1), 0, 0), (soplo(r, 1., 700, 2800, 1., .35, .6), 0, -6)), -20, fin=.25)
@ef('hc_galope', 2)
def _(r, i): return listo(mez(*[(mez((fun(cae(lp(cruda(r, .1), U(r, 260, 380)), .022), .0006, .03), 0, 2), (fun(cae(bp(cruda(r, .09), 900, 4200), .02), .001, .03), 0, -9)), t + U(r, -.008, .008), a) for t, a in ((.01, -5), (.085, -2), (.19, 0), (.43, -3), (.515, 0), (.62, 1))], (soplo(r, .85, 500, 2600, 1., .5, .4), 0, -8)), -16, fin=.15)
@ef('hc_savia', 2)
def _(r, i): return listo(mez(*[(mez((fun(seno(230, 88, .09, 3), .004, .03), 0, 2), (fun(bp(cruda(r, .06), 500, 1700), .006, .03), .012, -6)), a, 0) for a in (0, .2)], (env(voz(r, [(0, 262), (1.3, 262)], 1.3, arm=(1, 0, .2, 0, .05), aspe=.02, alea=.003), .5, .7), .3, -15), (env(voz(r, [(0, 392), (1.2, 393)], 1.2, arm=(1, .1, .1), aspe=.02, alea=.003), .5, .6), .42, -18), (granos(r, 18, 1., lambda q: modal(q, (U(q, 1400, 2600),), (.012,), toque=.8), .8), .35, -17)), -18, v=.2, fin=.3)
@ef('hc_brota', 3)
def _(r, i): return listo(mez((cruje(r, .85, 26, 90, (720, 1480, 2700)), 0, -2), (granos(r, 24, .85, lambda q: modal(q, (U(q, 1100, 2900), U(q, 3000, 5200)), (.008, .004), toque=1.5), .9), 0, -6), (granos(r, 40, .9, lambda q: fun(cae(bp(cruda(q, .02), 2200, 7600), .004), .001, .008), .8), .08, -7), (soplo(r, .8, 240, 900, 1., .6, .35), 0, -8)), -19, fin=.2)
@ef('hc_paso', 3)
def _(r, i): return listo(mez((soplo(r, .24, 380, 2100, .9, .3, .6), 0, 0), (fun(cae(lp(cruda(r, .08), 380), .018), .0006, .03), .015, 0), (granos(r, 22, .34, lambda q: fun(cae(bp(cruda(q, .02), 1800, 7400), .004), .001, .008), 1.5), .03, -7)), -18, fin=.1)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'caza_c', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:13s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/caza_c.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/caza_c_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
