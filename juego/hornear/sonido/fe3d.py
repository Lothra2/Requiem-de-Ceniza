"""La fe del templario suena a hierro, a vidrio y a campana (1 ene 2027): el escudo que canta, el aire que se raja, el mazo de bronce que va y viene, las láminas que se montan, y la campana de penitencia, que es su propio escudo.
Las notas son las que le faltaban al acorde de la orden (sol, si bemol, mi). Todo se hace por código con las herramientas de la espada; ninguno se corta: todos terminan solos.
  python juego/hornear/sonido/fe3d.py      escribe juego/acto1/sonido/fe.bin y juego/src/mundo3d/fe_banco.json"""
import caza3d
from caza3d import *
import temple3d
from temple3d import anillo, placas
from fabrica import campana
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
def vidrio(q): return modal(q, (U(q, 2100, 4300), U(q, 4600, 8200)), (.045, .02), toque=.9, br=12000)
def bronce(r, f, d, k=1.): return modal(r, tuple(f * q for q in (1, 2.02, 2.76, 4.1, 5.43, 6.8)), (d, d * .62, d * .45, d * .28, d * .17, d * .1), toque=.55 * k, br=8000)
def tono_(r, f, d, ta, arm=((1, 1), (2, .5), (3, .22)), vib=0.): n = int(d * SR); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * k * t + vib * np.sin(2 * np.pi * 5.2 * t + k) + U(r, 0, 6)) for k, a in arm).astype(np.float32) * np.exp(-t / ta).astype(np.float32)
@ef('fe_va', 3)
def _(r, i): g = U(r, .94, 1.06); return listo(mez((soplo(r, .36, 110 * g, 520 * g, 1., .62, .3), 0, 0), (placas(r, .3, 9), .03, -11)), -20, v=.2, fin=.08)
@ef('fe_escudazo', 5)
def _(r, i): g = U(r, .96, 1.05); return listo(sala(mez((fun(cae(bp(cruda(r, .09), 900, 5200), .012), .0003, .02), 0, 1), (fun(seno(102, 29, .42, 5), .0008, .16), 0, 7), (fun(cae(lp(cruda(r, .4), 700), .07), .0005, .14), 0, 3), (granos(r, 26, .40, vidrio, 1.5), .012, -5), (bronce(r, 196 * g, .95, 1.3), .002, -1), (bronce(r, 392.6 * g, .5), .002, -7), (modal(r, (1180 * g, 1890 * g, 2960 * g), (.22, .13, .07), toque=.8), .001, -6), (placas(r, .22, 9), .02, -10)), .8, -15), -13, v=.16, fin=.4)
@ef('fe_rendija', 4)
def _(r, i): g = U(r, .95, 1.07); return listo(sala(mez((fun(cae(hp(cruda(r, .30), 2600), .06), .05, .12), 0, -4), (cruje(r, .2, 90, 420, (1900, 3300, 5200), 9), 0, -5), (fun(tono_(r, 659.25 * g, .5, .2), .06, .2), .05, -4)), .8, -14), -20, v=.18, fin=.2)
@ef('fe_saeta', 4)
def _(r, i): g = U(r, .985, 1.015); return listo(sala(mez((fun(seno(116, 34, .30, 5), .0008, .10), 0, 4), (fun(cae(bp(cruda(r, .09), 800, 5200), .012), .0003, .02), 0, 1), (soplo(r, .5, 1500, 5600, .45, .10, .75), 0, -3), (fun(norma(campana(r, 659.25 * g, 1.5, .35)), .008, .5), .0, -3), (fun(tono_(r, 1318.5 * g, .9, .26), .02, .3), .01, -11), (soplo(r, .42, 260, 900, .8, .14, .7), 0, -6)), 1.1, -14), -15.5, v=.1, fin=.5)
@ef('fe_saeta_da', 4)
def _(r, i): g = U(r, .96, 1.05); return listo(sala(mez((fun(cae(bp(cruda(r, .12), 700, 4200), .018), .0004, .03), 0, 0), (fun(seno(124, 33, .30, 5), .0008, .10), 0, 5), (granos(r, 18, .35, vidrio, 1.5), .01, -4), (fun(cae(hp(cruda(r, .7), 3200), .17), .01, .25), .02, -9), (modal(r, (659 * g, 1318 * g, 1977 * g), (.3, .18, .09), toque=.4), .004, -7)), .5, -17), -15.5, v=.18, fin=.3)
@ef('fe_mazo_sale', 3)
def _(r, i): g = U(r, .96, 1.04); return listo(sala(mez((soplo(r, .55, 90, 420, 1.1, .3, .6), 0, 1), (fun(tono_(r, 146.83 * g, 1.1, .42, ((1, 1), (2.02, .6), (2.76, .35), (4.1, .15))), .03, .4), .03, -2), (soplo(r, .4, 500, 1900, .6, .3, .6), .02, -7)), .7, -16), -18, v=.1, fin=.35)
@ef('fe_mazo_va', 6)
def _(r, i):
    """Media vuelta de bronce: el aire que parte y el zumbido del metal, que sube y baja solo."""
    d = U(r, .36, .42); n = int(d * SR); t = np.arange(n) / SR; u = t / d; e = (np.sin(np.pi * u) ** 1.7).astype(np.float32); g = U(r, .96, 1.05); z = sum(a * np.sin(2 * np.pi * np.cumsum(146.83 * g * k * (1.035 - .07 * u)) / SR + U(r, 0, 6)) for k, a in ((1, 1), (2.02, .5), (2.76, .3))).astype(np.float32)
    return listo(mez((soplo(r, d, 95 * g, 430 * g, 1.1, .5, .5), 0, 2), (norma(z) * e, 0, -6), (soplo(r, d, 620 * g, 2300 * g, .6, .5, .5), 0, -8)), -19.5, v=.18, fin=.07)
@ef('fe_mazo_da', 6)
def _(r, i): g = U(r, .94, 1.07); return listo(sala(mez((bronce(r, 233.1 * g, .42, 1.6), 0, 0), (fun(seno(96, 28, .36, 5), .0006, .13), 0, 7), (granos(r, 12, .25, vidrio, 1.5), .01, -7), (fun(cae(bp(cruda(r, .07), 1100, 5200), .008), .0002, .02), 0, 0), (corta(tono(toma('golpe_carne', i), U(r, .8, .95)), .3, .14), .004, -4), (modal(r, (1510 * g, 2310 * g, 3720 * g), (.1, .06, .03), toque=1.), 0, -7)), .5, -17), -14, v=.18, fin=.28)
@ef('fe_mazo_cae', 4)
def _(r, i): g = U(r, .95, 1.05); return listo(sala(mez((fun(seno(76, 23, .65, 4.5), .0008, .24), 0, 8), (fun(cae(bp(cruda(r, .1), 500, 3600), .014), .0003, .03), 0, 2), (bronce(r, 110 * g, .8, 1.3), .002, -2), (fun(cae(lp(cruda(r, .35), 1000), .05), .0005, .12), 0, 0), (granos(r, 20, .8, lambda q: modal(q, (U(q, 480, 1700), U(q, 1900, 4100)), (.011, .006), toque=1.6), 1.6), .05, -9), (bronce(r, 147 * g, .3, 1.), .17, -12)), .7, -15), -13, v=.13, fin=.45)
@ef('fe_egida', 2)
def _(r, i):
    """El escudo sube y la luz se le pega: un si bemol que crece con su quinta."""
    d = 1.5; n = int(d * SR); t = np.arange(n) / SR; u = t / d; e = (np.minimum(1, u / .5) ** 1.6 * np.minimum(1, (1 - u) / .42) ** 1.4).astype(np.float32); y = sum(a * np.sin(2 * np.pi * f * t + .5 * np.sin(2 * np.pi * (4 + k) * t) + U(r, 0, 6)) for k, (f, a) in enumerate(((233.08, 1), (349.23, .7), (466.16, .5), (698.46, .25), (932.3, .12)))).astype(np.float32)
    return listo(sala(mez((norma(y) * e, 0, -2), (soplo(r, d, 700, 3600, .5, .5, .45), 0, -10), (placas(r, .5, 12), .05, -14)), 1.2, -13), -19.5, v=.1, fin=.5)
@ef('fe_lamina', 7)
def _(r, i): g = U(r, .95, 1.06); return listo(mez((modal(r, (1174.7 * g, 2349 * g, 3520 * g, 5900 * g), (.10, .06, .035, .015), toque=.9, br=11000), 0, 0), (fun(cae(bp(cruda(r, .05), 1800, 7000), .006), .0002, .015), 0, -3), (fun(seno(240, 130, .05, 4), .0006, .02), 0, -7)), -22, v=.2, fin=.08)
@ef('fe_lamina_cae', 3)
def _(r, i): g = U(r, .96, 1.04); return listo(sala(mez((bronce(r, 233.08 * g, .6, 1.2), 0, 0), (fun(seno(120, 46, .18, 5), .0008, .06), 0, 2), (granos(r, 10, .2, vidrio, 1.2), .01, -9)), .7, -16), -17, v=.16, fin=.3)
@ef('fe_lamina_raja', 5)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((fun(cae(hp(cruda(r, .05), 2600), .005), .0002, .012), 0, 0), (granos(r, 11, .24, vidrio, 1.9), .004, -3), (modal(r, (1660 * g, 2980 * g, 4700 * g), (.09, .05, .025), toque=1.2, br=12000), 0, -2)), -19, v=.25, fin=.07)
@ef('fe_lamina_rompe', 4)
def _(r, i): return listo(sala(mez((fun(cae(hp(cruda(r, .12), 1900), .016), .0003, .04), 0, 0), (granos(r, 24, .22, vidrio, 1.6), 0, 0), (granos(r, 20, .9, vidrio, 1.1), .1, -8), (fun(seno(108, 34, .26, 5), .001, .09), 0, 4)), .7, -16), -15.5, v=.18, fin=.3)
@ef('fe_estalla', 3)
def _(r, i):
    """La vidriera entera que se viene abajo: el golpe por debajo, mil vidrios, y su si bemol que se queda."""
    return listo(sala(mez((fun(seno(88, 26, .6, 5), .0008, .22), 0, 7), (fun(cae(hp(cruda(r, .25), 1400), .035), .0003, .08), 0, 2), (granos(r, 62, .55, vidrio, 1.3), 0, 3), (granos(r, 46, 1.7, vidrio, 1.), .16, -4), (fun(norma(campana(r, 233.08, 1.9, .5)), .002, .7), .004, -4)), 1., -14), -13.5, v=.12, fin=.5)
@ef('fe_clava', 6)
def _(r, i): g = U(r, .88, 1.16); return listo(mez((fun(cae(lp(cruda(r, .08), 1300), .012), .0003, .03), 0, 2), (fun(seno(170 * g, 70, .09, 5), .0006, .03), 0, 1), (modal(r, (1960 * g, 3240 * g, 5300 * g), (.07, .04, .02), toque=1., br=12000), .002, -7)), -22, v=.22, fin=.05)
@ef('fe_cae', 5)
def _(r, i): g = U(r, .9, 1.1); return listo(sala(mez((fun(seno(86 * g, 32, .24, 5), .001, .09), 0, 5), (fun(cae(lp(cruda(r, .3), 520), .05), .001, .1), 0, 2), (corta(tono(toma('golpe_carne', i), U(r, .6, .75)), .3, .12), .004, -5), (placas(r, .28, 8), .03, -9)), .4, -19), -19, v=.18, fin=.12)
@ef('fe_campana', 2)
def _(r, i):
    """Su escudo es la campana: la hoja de plano, y un sol hondo que tarda cinco segundos en irse, con su batido."""
    d = 5.2; n = int(d * SR); t = np.arange(n) / SR; f = 98.0; b = sum(a * np.sin(2 * np.pi * f * k * (1 + .0019 * s) * t + U(r, 0, 6)) * np.exp(-t / ta) for k, a, ta in ((1, 1, 2.1), (2, .95, 1.8), (2.38, .7, 1.4), (3.0, .5, 1.1), (4.0, .5, .9), (5.05, .3, .55), (6.66, .2, .36), (8.2, .14, .24)) for s in (-1, 1))
    return listo(sala(mez((fun(norma(b.astype(np.float32)), .0015, 1.2), 0, 0), (modal(r, (588, 1176, 1870, 3140, 4480), (.3, .18, .1, .05, .03), toque=1.4, br=9000), 0, -5), (fun(seno(84, 25, .6, 5), .0008, .22), 0, 7), (bronce(r, 196, .9, 1.6), 0, 0), (fun(cae(bp(cruda(r, .06), 1400, 6400), .006), .0002, .015), 0, -2)), 1.5, -14), -12.5, v=.05, fin=1.3)
@ef('fe_tiembla', 3)
def _(r, i): return listo(mez((granos(r, 60, 1.2, lambda q: modal(q, (U(q, 420, 1900), U(q, 2000, 4600)), (.010, .005), toque=1.5), 1.1), 0, 0), (fun(cae(lp(cruda(r, 1.1), 260), .4), .06, .4), 0, 2), (placas(r, .9, 14), .05, -10)), -22, v=.15, fin=.4)
@ef('fe_rezo', 2)
def _(r, i):
    """Dos palabras en voz baja y tres notas que suben: la que alivia es la última."""
    N = ((466.16, .0), (587.33, .24), (698.46, .48)); return listo(sala(mez(*[(fun(norma(campana(r, f, 1.7, .22)), .02, .6), t, -4 + k) for k, (f, t) in enumerate(N)], *[(fun(tono_(r, f / 2, 1.5, .7, ((1, 1), (2, .3)), .25), .16, .6), t, -8) for f, t in N], (soplo(r, 1.3, 420, 1500, .5, .45, .4), 0, -13)), 1.5, -12), -19, v=.06, fin=.9)
@ef('fe_hilo', 6)
def _(r, i): g = U(r, .94, 1.08); return listo(mez((fun(seno(620 * g, 1500 * g, .09, -2), .02, .03), 0, -6), (fun(cae(hp(cruda(r, .09), 3800), .03), .03, .03), 0, -6), (modal(r, (1396.9 * g, 2793 * g), (.16, .08), toque=.35, br=9000), .085, -2)), -24, v=.2, fin=.12)
@ef('fe_cielo', 2)
def _(r, i):
    """Las nubes que se corren: un trueno hacia atrás que termina en aire claro."""
    d = 2.3; n = int(d * SR); t = np.arange(n) / SR; u = t / d; e = (np.minimum(1, u / .4) ** 1.5 * np.minimum(1, (1 - u) / .5) ** 1.3).astype(np.float32); y = sum(a * np.sin(2 * np.pi * f * t + .6 * np.sin(2 * np.pi * (3 + k * .7) * t) + U(r, 0, 6)) for k, (f, a) in enumerate(((146.83, .8), (220, .8), (293.66, .7), (440, .45), (587.33, .35), (880, .18)))).astype(np.float32)
    return listo(sala(mez((fun(lp(cruda(r, 1.3), 190), .7, .5), 0, 3), (soplo(r, d, 300, 3400, .6, .5, .45), 0, -3), (norma(y) * e, .1, -3)), 1.6, -12), -17, v=.08, fin=.8)
@ef('fe_columna', 4)
def _(r, i): g = U(r, .99, 1.01); return listo(sala(mez((fun(seno(92, 26, .36, 5.5), .0008, .12), 0, 7), (fun(cae(bp(cruda(r, .1), 600, 4600), .010), .0003, .02), 0, 3), (granos(r, 16, .5, lambda q: modal(q, (U(q, 420, 1500), U(q, 1700, 3900)), (.010, .006), toque=1.6), 1.5), .04, -7), (soplo(r, .3, 2600, 600, .6, .1, .8), 0, -3), (fun(norma(campana(r, 293.66 * g, 1.5, .5)), .002, .5), .005, -2), (fun(cae(lp(cruda(r, .3), 1300), .05), .0008, .1), 0, -2)), 1., -15), -15, v=.1, fin=.5)
@ef('fe_bendice', 4)
def _(r, i): g = U(r, .99, 1.01); return listo(sala(mez((modal(r, (880 * g, 1760 * g, 2637 * g, 4400 * g), (.4, .26, .14, .06), toque=.7, br=10000), 0, 0), (fun(norma(campana(r, 440 * g, 1.0, .5)), .002, .4), 0, -6), (fun(cae(bp(cruda(r, .05), 1500, 6000), .006), .0002, .015), 0, -4)), .8, -15), -19, v=.12, fin=.3)
@ef('fe_muro', 5)
def _(r, i): g = U(r, .93, 1.08); return listo(sala(mez(*[(modal(r, (128 * g * U(r, .9, 1.15), 342 * g, 790 * g, 1410 * g), (.05, .028, .015, .008), toque=1.4), .018 * k, -1.5 * k) for k in range(4)], (fun(seno(104, 44, .16, 5), .0008, .06), .03, 2), (granos(r, 14, .5, lambda q: modal(q, (U(q, 600, 1900), U(q, 2100, 4600)), (.011, .006), toque=1.6), 1.6), .07, -10)), .6, -16), -17, v=.2, fin=.2)
@ef('fe_gracia', 2)
def _(r, i):
    """Dos latidos, la llama que se aviva y una espada que se clava a su espalda."""
    la = lambda f: fun(seno(f, 34, .2, 4), .004, .08); return listo(sala(mez((la(74), 0, 4), (la(62), .19, 2), (soplo(r, .9, 240, 1500, .8, .25, .6), .05, -5), (modal(r, (523.25, 1046, 1570, 2640), (.5, .3, .16, .07), toque=.7), .10, -5), (fun(norma(campana(r, 146.83, 2.4, .5)), .01, .8), .12, -3), (fun(tono_(r, 220, 1.8, .9, ((1, 1), (2, .3)), .3), .25, .7), .15, -7)), 1.3, -13), -16, v=.06, fin=.8)
# la tercera pasada: el mazo suena a yunque, los pedazos de la campana caen y suenan, y las velas se apagan
@ef('fe_yunque', 5)
def _(r, i):
    """El martillo contra el yunque: un toque seco, cinco notas que no son armónicas y se quedan cantando, y debajo el golpe."""
    g = U(r, .97, 1.035); return listo(sala(mez((modal(r, (587.33 * g, 1396 * g, 2489 * g, 3951 * g, 5920 * g), (.62, .46, .30, .17, .09), toque=1.1, br=12000), 0, 0), (bronce(r, 293.66 * g, .30, 1.4), 0, -4), (fun(seno(88, 27, .34, 5), .0006, .12), 0, 7), (fun(cae(hp(cruda(r, .05), 2400), .005), .0002, .012), 0, 1), (modal(r, (593.5 * g, 1409 * g), (.5, .36), toque=.4), .006, -9)), .9, -15), -13, v=.14, fin=.45)
@ef('fe_bronce_cae', 7)
def _(r, i):
    """Un pedazo de bronce que cae, rebota una vez y se queda."""
    g = U(r, .74, 1.38); k = lambda f, d, c: bronce(r, f * g, d, c); e = U(r, .11, .19); return listo(sala(mez((k(349.23, .20, 1.7), 0, 0), (fun(seno(104, 36, .2, 5), .0006, .07), 0, 4), (fun(cae(bp(cruda(r, .06), 900, 4800), .007), .0002, .018), 0, 0), (k(372., .13, 1.5), e, -9), (k(361., .08, 1.3), e * 1.55, -15), (granos(r, 9, .4, vidrio, 1.4), .03, -13)), .5, -18), -17, v=.22, fin=.25)
@ef('fe_vela', 4)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((soplo(r, .20, 1500 * g, 380 * g, .8, .15, .8), 0, 0), (granos(r, 5, .16, lambda q: modal(q, (U(q, 3000, 6000),), (.004,), toque=1.2), 1.5), .05, -12)), -27, v=.2, fin=.08)
if __name__ == '__main__':
    import fabrica, json
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'fe', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:16s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(temple3d.AQ + 'acto1/sonido/fe.bin', 'wb').write(b); json.dump(B, open(temple3d.AQ + 'src/mundo3d/fe_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
