"""El hierro del templario suena a lo que toca (1 ene 2027): el acero que silba, y el golpe distinto en carne, hueso, hierro, madera y piedra. Debajo de cada poder de luz va una sola nota de campana, la suya: entre las seis arman
el acorde de la orden (re menor). La última es la grande. Ninguno se corta: todos terminan solos. No baja nada: se hace por código, con las herramientas de la flecha (caza3d.py).
  python juego/hornear/sonido/temple3d.py      escribe juego/acto1/sonido/temple.bin y juego/src/mundo3d/temple_banco.json"""
import caza3d
from caza3d import *
from fabrica import campana
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
def anillo(r, g, d=.5, f=(1830, 2790, 4210, 6050)): return modal(r, tuple(q * g for q in f), (d * .32, d * .22, d * .12, d * .07), toque=.05, br=9000)   # la hoja que queda cantando
def placas(r, d, n=9): return granos(r, n, d, lambda q: modal(q, (U(q, 900, 1500), U(q, 2100, 3300), U(q, 3900, 5600)), (.028, .016, .008), toque=.9, br=9000), 1.2)
@ef('tp_silba', 5)
def _(r, i): g = U(r, .92, 1.1); return listo(mez((soplo(r, U(r, .22, .28), 800 * g, 3700 * g, .55, .42, .5), 0, 0), (soplo(r, .2, 320 * g, 1100 * g, .8, .4, .55), .01, -5), (anillo(r, g, .34), .09, -23)), -19, v=.2, fin=.06)
@ef('tp_silba_hondo', 4)
def _(r, i): g = U(r, .92, 1.08); return listo(mez((soplo(r, U(r, .36, .42), 260 * g, 1900 * g, .7, .5, .42), 0, 0), (soplo(r, .34, 110 * g, 420 * g, .9, .5, .5), 0, -2), (anillo(r, g * .78, .5), .17, -21)), -17, v=.2, fin=.08)
@ef('tp_carne', 5)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((corta(tono(toma('golpe_carne', i), U(r, .88, 1.02)), .34, .16), .004, -1), (fun(cae(bp(cruda(r, .09), 1200, 6400), .012), .0004, .02), 0, -4), (fun(seno(120 * g, 52, .18, 5), .001, .06), 0, 0), (fun(cae(lp(cruda(r, .24), 900), .05), .004, .08), .02, -8)), -16, v=.22, fin=.06)
@ef('tp_hueso', 5)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((modal(r, (610 * g, 1290 * g, 2230 * g, 3600 * g), (.03, .017, .009, .005), toque=1.5), 0, 0), (granos(r, 9, .16, lambda q: modal(q, (U(q, 900, 2600), U(q, 2800, 5200)), (.012, .006), toque=1.4), 1.5), .008, -7), (fun(seno(150, 70, .1, 5), .001, .04), 0, -4)), -16, v=.22, fin=.05)
@ef('tp_hierro', 5)
def _(r, i): g = U(r, .92, 1.1); return listo(sala(mez((modal(r, (540 * g, 1210 * g, 2030 * g, 3260 * g, 4870 * g), (.20, .14, .09, .05, .03), toque=1.5, br=10000), 0, 0), (fun(seno(140, 62, .12, 5), .001, .05), 0, -3), (anillo(r, g, .6), .004, -13)), .35, -20), -16, v=.22, fin=.12)
@ef('tp_madera', 5)
def _(r, i): g = U(r, .92, 1.08); return listo(mez((modal(r, (128 * g, 305 * g, 690 * g, 1240 * g), (.07, .035, .017, .009), toque=1.3), 0, 0), (cruje(r, .2, 150, 40, (620, 1250, 2300), 8), .012, -7), (granos(r, 7, .2, lambda q: modal(q, (U(q, 700, 1900), U(q, 2200, 3600)), (.01, .005), toque=1.5), 1.4), .03, -12)), -16, v=.22, fin=.06)
@ef('tp_piedra', 5)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((modal(r, (1510 * g, 2640 * g, 4130 * g, 6300 * g), (.07, .04, .022, .012), toque=1.7, br=11000), 0, 0), (fun(cae(bp(cruda(r, .2), 700, 4200), .035), .0006, .06), 0, -4), (granos(r, 12, .36, lambda q: modal(q, (U(q, 1300, 2900), U(q, 3000, 6000)), (.006, .004), toque=1.8), 1.7), .03, -12), (fun(seno(170, 80, .08, 5), .001, .03), 0, -6)), -17, v=.22, fin=.06)
@ef('tp_critico', 4)
def _(r, i): g = U(r, .97, 1.03); return listo(sala(mez((fun(cae(hp(cruda(r, .06), 2400), .008), .0002, .02), 0, -2), (fun(seno(92, 38, .34, 4), .001, .1), 0, 1), (modal(r, (880 * g, 1318 * g, 2217 * g, 3520 * g), (.42, .3, .17, .09), toque=.2), .006, -6), (soplo(r, .3, 5200, 1300, .6, .04, .8), .01, -10)), .6, -17), -15, v=.15, fin=.25)
def nota(id, f, d, duro=.7):
    @ef('tp_nota_' + id, 2)
    def _(r, i): return listo(sala(mez((fun(norma(campana(r, f, d, duro)), .004, .5), 0, 0), (fun(seno(f / 2, f / 2, d * .6, 0) * np.exp(-np.arange(int(d * .6 * SR)) / SR / (d * .2)).astype(np.float32), .02, .2), 0, -9)), 1.1, -15), -19, v=.06, fin=.6)
nota('golpe', 293.66, 1.8); nota('alba', 440.0, 2.0, .5); nota('sello', 349.23, 2.2); nota('juicio', 220.0, 2.6, .9); nota('votiva', 523.25, 2.2, .45)
@ef('tp_alba', 2)
def _(r, i):
    """Dos dedos por la hoja: el acero empieza a cantar y sube hasta el la."""
    d = .95; n = int(d * SR); t = np.arange(n) / SR; u = t / d; y = np.zeros(n); g = U(r, .99, 1.01)
    for k, a in ((1, 1), (2.01, .5), (3.02, .28), (4.9, .1)): y += a * np.sin(2 * np.pi * np.cumsum(220 * g * k * (1 + u ** 1.6)) / SR + U(r, 0, 6)) * (.8 + .2 * np.sin(2 * np.pi * (5 + k) * t))
    e = (np.minimum(1, u / .62) ** 2 * np.minimum(1, (1 - u) / .36) ** 1.3).astype(np.float32); return listo(sala(mez((norma(y.astype(np.float32) * e), 0, -3), (soplo(r, d, 1800, 6800, .5, .6, .35), 0, -8)), .9, -14), -20, v=.1, fin=.35)
@ef('tp_graba', 3)
def _(r, i): return listo(mez((fun(cae(hp(cruda(r, 1.5), 2600), .32), .012, .4), 0, 0), (fun(cae(bp(cruda(r, .5), 300, 1400), .08), .002, .12), 0, -2), (granos(r, 40, 1.3, lambda q: fun(cae(hp(cruda(q, .012), 1600), .002), .0002, .005), 1.6), .02, -5), (fun(seno(110, 48, .22, 4), .002, .08), 0, -3)), -19, v=.18, fin=.45)
vidrio = lambda q: modal(q, (U(q, 2100, 4300), U(q, 4500, 7000), U(q, 7200, 10500)), (.05, .026, .012), toque=.9, br=12000)
@ef('tp_vitral', 3)
def _(r, i): return listo(sala(mez((fun(cae(hp(cruda(r, .2), 2200), .022), .0003, .06), 0, 1), (granos(r, 34, .26, vidrio, 1.6), 0, 0), (granos(r, 26, 1.0, vidrio, 1.1), .12, -8), (fun(seno(130, 44, .3, 4), .001, .1), 0, -1), (soplo(r, .5, 2600, 500, .9, .04, .9), .01, -8)), .7, -16), -15, v=.18, fin=.35)
@ef('tp_vidrio', 6)
def _(r, i): g = U(r, .8, 1.25); return listo(mez((modal(r, (2850 * g, 4630 * g, 7420 * g), (.07, .035, .016), toque=.8, br=12000), 0, 0), (modal(r, (3300 * g, 5900 * g), (.03, .014), toque=.6, br=12000), U(r, .05, .1), -8)), -23, v=.25, fin=.06)
@ef('tp_carga', 3)
def _(r, i): return listo(mez((soplo(r, .7, 130, 620, 1.0, .35, .5), 0, 0), (placas(r, .6, 16), .02, -11), (lp(soplo(r, .7, 60, 180, 1.1, .4, .5), 260), 0, 0)), -17, v=.2, fin=.14)
@ef('tp_paso', 5)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((fun(seno(104 * g, 44, .14, 5), .001, .06), 0, 2), (fun(cae(bp(cruda(r, .12), 260, 2200), .022), .001, .04), 0, -3), (placas(r, .1, 5), .012, -10)), -19, v=.25, fin=.06)
@ef('tp_rompe', 4)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((modal(r, (118 * g, 260 * g, 560 * g, 1020 * g), (.08, .045, .022, .01), toque=1.6), 0, 1), (cruje(r, .42, 190, 30, (540, 1130, 2100, 3400), 7), .006, -3), (granos(r, 16, .6, lambda q: modal(q, (U(q, 380, 1500), U(q, 1700, 3200)), (.014, .007), toque=1.3), 1.3), .05, -8)), -16, v=.22, fin=.12)
@ef('tp_choca', 4)
def _(r, i): g = U(r, .94, 1.07); return listo(sala(mez((modal(r, (196 * g, 433 * g, 781 * g, 1290 * g, 2210 * g), (.16, .11, .07, .04, .02), toque=1.5), 0, 0), (fun(seno(96, 36, .26, 5), .001, .1), 0, 2), (placas(r, .16, 8), .01, -10)), .4, -20), -14, v=.18, fin=.15)
@ef('tp_muro', 4)
def _(r, i): return listo(mez((fun(seno(110, 34, .3, 5), .001, .12), 0, 2), (fun(cae(lp(cruda(r, .3), 1100), .05), .001, .1), 0, 0), (granos(r, 22, .8, lambda q: modal(q, (U(q, 500, 1800), U(q, 1900, 4200)), (.01, .006), toque=1.7), 1.5), .03, -9)), -15, v=.22, fin=.15)
@ef('tp_votiva_nace', 2)
def _(r, i): return listo(sala(mez(*[(fun(norma(campana(r, f, .9, .3)), .05, .3), .045 * k, -3 - k) for k, f in enumerate((523.25, 587.33, 698.46, 880.0, 1046.5, 1174.66))], (soplo(r, .5, 900, 4200, .7, .7, .25), 0, -9)), .8, -14), -21, v=.1, fin=.35)
@ef('tp_votiva_sale', 3)
def _(r, i): return listo(sala(mez(*[(soplo(r, U(r, .3, .42), U(r, 900, 1500), U(r, 3200, 4800), .5, .2, .75), .014 * k, -2 - k * .7) for k in range(6)], (fun(seno(210, 70, .2, 4), .002, .08), 0, -3)), .5, -18), -17, v=.18, fin=.14)
@ef('tp_votiva_clava', 5)
def _(r, i): g = U(r, .97, 1.04); return listo(sala(mez((modal(r, (523.25 * g, 1046 * g, 1570 * g, 2640 * g), (.30, .2, .11, .05), toque=.5), .004, -4), (fun(seno(150, 62, .1, 5), .001, .04), 0, 0), (fun(cae(bp(cruda(r, .08), 800, 4200), .012), .0005, .02), 0, -3)), .5, -18), -19, v=.18, fin=.2)
@ef('tp_campana_aire', 2)
def _(r, i): return listo(mez((soplo(r, .75, 70, 240, 1.1, .86, .1), 0, 0), (soplo(r, .75, 220, 900, .8, .9, .08), 0, -9)), -18, v=.1, fin=.07)
@ef('tp_campana', 2)
def _(r, i):
    """La grande: re, dos octavas abajo, con su batido. Cinco segundos y medio hasta que se va sola."""
    d = 5.6; n = int(d * SR); t = np.arange(n) / SR; f = 73.42; b = sum(a * np.sin(2 * np.pi * f * k * (1 + .0016 * s) * t + U(r, 0, 6)) * np.exp(-t / ta) for k, a, ta in ((1, 1, 2.3), (2, 1, 1.9), (2.4, .7, 1.5), (3.0, .45, 1.1), (4.0, .6, 1.0), (5.02, .3, .6), (6.7, .22, .4), (8.1, .16, .28)) for s in (-1, 1))
    return listo(sala(mez((fun(norma(b.astype(np.float32)), .002, 1.2), 0, 0), (modal(r, (440, 1174, 1960, 3100), (.22, .12, .06, .03), toque=1.2), 0, -7), (fun(norma(campana(r, 146.83, 4, .9)), .003, 1), 0, -8)), 1.6, -14), -13, v=.05, fin=1.4)
@ef('tp_campana_cae', 2)
def _(r, i): return listo(mez((fun(seno(88, 27, .8, 3.4), .001, .3), 0, 3), (fun(cae(lp(cruda(r, .9), 700), .13), .001, .3), 0, 0), (granos(r, 46, 1.5, lambda q: modal(q, (U(q, 380, 1500), U(q, 1600, 3600)), (.013, .007), toque=1.6), 1.6), .04, -9)), -14, v=.15, fin=.35)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'temple', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:16s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/temple.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/temple_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
