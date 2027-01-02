"""El hacha del berserker suena a madera, cuero y un solo hierro (2 ene 2027). Nada de lata ni de campana: el mango que vibra, el hierro que entra, la tierra que cae después, y él, que resopla antes de cada golpe. Cada piso suena a lo que es.
Ninguno se corta: todos terminan solos. No baja nada: se hace por código, con las herramientas de la flecha (caza3d.py).
  python juego/hornear/sonido/oso3d.py      escribe juego/acto1/sonido/oso.bin y juego/src/mundo3d/oso_banco.json"""
import caza3d
from caza3d import *
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
def golpe(r, f0=96, f1=40, d=.2, k=5): return fun(seno(f0, f1, d, k), .001, d * .4)                                     # el peso: lo que se siente en el pecho
def sordo(r, d=.2, c=340, tau=.04): return fun(cae(lp(cruda(r, d), c), tau), .0006, d * .3)
def terrones(r, n, d, a=90, b=260): return granos(r, n, d, lambda q: fun(cae(lp(cruda(q, .07), U(q, a * 3, b * 4)), U(q, .008, .02)), .0006, .02), 1.3)   # pedazos que caen
def polvo(r, d, a=900, b=5200, tau=.1): return fun(cae(bp(cruda(r, d), a, b), tau), .004, d * .4)
def mango(r, g): return modal(r, (172 * g, 418 * g, 905 * g, 1510 * g), (.045, .026, .014, .008), toque=1.1)              # el fresno en la palma
def hierro(r, g, t=.11): return modal(r, (352 * g, 781 * g, 1296 * g, 2070 * g, 3140 * g), (t, t * .7, t * .45, t * .28, t * .16), toque=1.1, br=7000)
@ef('os_silba', 4)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((soplo(r, U(r, .27, .33), 165 * g, 1250 * g, .85, .52, .44), 0, 0), (soplo(r, .32, 62 * g, 270 * g, .95, .5, .5), 0, 0), (soplo(r, .2, 1100 * g, 3400 * g, .6, .55, .42), .03, -13)), -18, v=.2, fin=.08)
@ef('os_silba_hondo', 4)
def _(r, i): g = U(r, .9, 1.08); return listo(mez((soplo(r, U(r, .42, .5), 92 * g, 820 * g, .9, .6, .36), 0, 0), (soplo(r, .46, 42 * g, 170 * g, 1., .58, .42), 0, 3), (soplo(r, .26, 800 * g, 2500 * g, .6, .6, .38), .09, -13)), -16, v=.2, fin=.1)
@ef('os_resopla', 5)
def _(r, i): g = U(r, .86, 1.1); d = U(r, .26, .36); return listo(mez((fun(cae(bp(cruda(r, d), 420 * g, 1750 * g), .085), .035, d * .45), 0, 0), (fun(cae(bp(cruda(r, d), 130 * g, 400 * g), .08), .025, d * .45), 0, 1), (fun(cruje(r, d * .8, 64 * g, 44 * g, (310 * g, 640 * g, 1180 * g), 6), .03, .09), .01, -8)), -20, v=.18, fin=.1)
@ef('os_carne', 6)
def _(r, i): g = U(r, .88, 1.1); return listo(mez((mango(r, g), 0, -7), (corta(tono(toma('golpe_carne', i), U(r, .74, .88)), .4, .18), .003, 0), (golpe(r, 118 * g, 42, .2), 0, 2), (fun(cae(bp(cruda(r, .2), 240, 1500), .045), .002, .09), .018, -6), (cruje(r, .12, 120, 60, (480 * g, 1050 * g), 8), .02, -15)), -15, v=.18, fin=.1)
@ef('os_hueso', 4)
def _(r, i): g = U(r, .88, 1.12); return listo(mez((modal(r, (405 * g, 960 * g, 1720 * g, 2850 * g), (.03, .018, .010, .006), toque=1.9), 0, 0), (granos(r, 12, .2, lambda q: modal(q, (U(q, 700, 1900), U(q, 2100, 4200)), (.010, .006), toque=1.7), 1.7), .01, -5), (golpe(r, 112, 44, .18), 0, 0), (terrones(r, 7, .4), .16, -12)), -15, v=.18, fin=.1)
@ef('os_hierro', 4)
def _(r, i): g = U(r, .9, 1.1); return listo(sala(mez((hierro(r, g, .15), 0, 0), (golpe(r, 124, 52, .18), 0, 2), (fun(cae(bp(cruda(r, .2), 900, 5200), .025), .0004, .06), 0, -5), (granos(r, 5, .3, lambda q: modal(q, (U(q, 1300, 2600), U(q, 3100, 5200)), (.03, .014), toque=.8, br=9000), 1.5), .07, -14))), -16, v=.18, fin=.12)
@ef('os_madera', 5)
def _(r, i): g = U(r, .88, 1.1); return listo(mez((modal(r, (176 * g, 412 * g, 875 * g, 1480 * g), (.055, .032, .018, .010), toque=1.8), 0, 1), (golpe(r, 128, 52, .15), 0, 0), (cruje(r, U(r, .3, .44), 210, 26, (560 * g, 1180 * g, 2250 * g, 3500 * g), 7), .014, -4), (granos(r, 9, .5, lambda q: modal(q, (U(q, 700, 1600), U(q, 1900, 3800)), (.014, .007), toque=1.2), 1.4), .08, -11)), -15, v=.18, fin=.12)
@ef('os_piedra', 4)
def _(r, i): g = U(r, .88, 1.12); return listo(mez((modal(r, (770 * g, 1410 * g, 2380 * g, 3900 * g), (.045, .026, .014, .008), toque=1.9, br=10000), 0, 0), (golpe(r, 108, 46, .16), 0, 1), (hierro(r, g * 1.2, .09), 0, -8), (granos(r, 16, .6, lambda q: modal(q, (U(q, 900, 2400), U(q, 2600, 5600)), (.012, .006), toque=1.5), 1.6), .05, -8)), -15, v=.18, fin=.14)
@ef('os_tierra', 5)
def _(r, i): g = U(r, .88, 1.1); return listo(mez((golpe(r, 92 * g, 36, .28), 0, 3), (sordo(r, .24, 420 * g, .04), 0, 2), (hierro(r, g * .8, .05), .002, -15), (fun(cae(bp(cruda(r, .26), 300, 1900), .05), .002, .1), .006, -5), (terrones(r, 12, .5), .1, -7)), -14, v=.18, fin=.14)
@ef('os_arena', 4)
def _(r, i): return listo(mez((golpe(r, 84, 38, .22), 0, 1), (sordo(r, .2, 300, .035), 0, 1), (fun(cae(bp(cruda(r, 1.1), 1400, 6800), .26), .01, .5), .02, -7), (fun(cae(bp(cruda(r, .5), 500, 2200), .09), .004, .2), 0, -3)), -16, v=.18, fin=.3)
@ef('os_nieve', 4)
def _(r, i): return listo(mez((golpe(r, 88, 40, .18), 0, 0), (sordo(r, .18, 480, .035), 0, 0), (granos(r, 44, .24, lambda q: fun(cae(bp(cruda(q, .014), U(q, 1500, 2600), U(q, 3600, 6200)), .004), .0005, .004), 1.3), 0, -2), (terrones(r, 9, .5), .14, -9), (fun(cae(hp(cruda(r, .5), 3200), .1), .01, .2), .03, -14)), -16, v=.18, fin=.16)
@ef('os_hielo', 3)
def _(r, i): g = U(r, .9, 1.1); return listo(sala(mez((modal(r, (1180 * g, 2140 * g, 3560 * g, 5200 * g), (.05, .03, .016, .009), toque=2., br=11000), 0, 0), (golpe(r, 120, 44, .2), 0, 1), (cruje(r, .5, 46, 8, (900 * g, 1900 * g, 3300 * g), 11), .02, -6), (granos(r, 18, .7, lambda q: modal(q, (U(q, 2200, 4600), U(q, 5000, 8200)), (.02, .009), toque=1.3, br=11000), 1.5), .05, -11))), -16, v=.18, fin=.2)
@ef('os_agua', 4)
def _(r, i): return listo(mez((golpe(r, 104, 46, .2), 0, 0), (fun(cae(bp(cruda(r, .6), 380, 3600), .13), .004, .3), 0, 0), (fun(cae(lp(cruda(r, .3), 600), .06), .002, .14), 0, 0), (granos(r, 30, .8, lambda q: fun(seno(U(q, 600, 1400), U(q, 1500, 3000), .03, -2), .002, .014), 1.4), .12, -15)), -16, v=.18, fin=.24)
@ef('os_terrones', 5)
def _(r, i): return listo(mez((terrones(r, 16, .6), 0, 0), (polvo(r, .6, 700, 3600, .14), 0, -14)), -21, v=.2, fin=.16)
@ef('os_arranca', 4)
def _(r, i): g = U(r, .88, 1.1); return listo(mez((cruje(r, .26, 90, 190, (340 * g, 820 * g, 1600 * g), 6), 0, -2), (corta(tono(toma('golpe_carne', i + 1), U(r, .62, .74)), .42, .2), .07, 0), (fun(bp(cruda(r, .3), 260, 1700) * np.linspace(.1, 1, int(.3 * SR), dtype=np.float32), .02, .05), 0, -5), (sordo(r, .2, 500, .04), .2, -1), (soplo(r, .3, 140, 900, .8, .3, .6), .14, -6)), -16, v=.18, fin=.14)
@ef('os_cae', 5)
def _(r, i): return listo(mez((golpe(r, 78, 36, .24), 0, 1), (sordo(r, .24, 330, .045), 0, 1), (golpe(r, 98, 48, .16), U(r, .1, .15), -4), (sordo(r, .18, 520, .03), U(r, .1, .15), -4), (polvo(r, .4, 400, 2400, .08), .01, -9)), -18, v=.2, fin=.14)
@ef('os_barre', 4)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((soplo(r, .56, 74 * g, 760 * g, .95, .42, .54), 0, 1), (soplo(r, .5, 320 * g, 1900 * g, .8, .45, .5), .03, -7), (fun(cae(bp(cruda(r, .7), 900, 5200), .2), .1, .3), .1, -9), (terrones(r, 14, .5), .2, -10)), -17, v=.18, fin=.2)
@ef('os_gira', 5)
def _(r, i): g = U(r, .92, 1.08); return listo(mez((soplo(r, .4, 110 * g, 900 * g, .9, .5, .5), 0, 0), (soplo(r, .42, 46 * g, 190 * g, 1., .5, .5), 0, 2), (soplo(r, .3, 900 * g, 2900 * g, .6, .5, .48), .05, -12), (granos(r, 10, .3, lambda q: fun(cae(bp(cruda(q, .012), 1200, 4200), .003), .0005, .004), 1.), .06, -14)), -18, v=.18, fin=.1)
@ef('os_salto', 3)
def _(r, i): return listo(mez((golpe(r, 108, 27, .62, 4), 0, 4), (sordo(r, .4, 520, .07), 0, 1), (fun(cae(bp(cruda(r, .4), 300, 2200), .06), .001, .16), 0, -3), (terrones(r, 34, 1.0), .2, -6), (polvo(r, .9, 500, 3000, .22), .04, -12)), -13, v=.16, fin=.3)
@ef('os_aspira', 2)
def _(r, i):
    d = .62; u = np.linspace(0, 1, int(d * SR), dtype=np.float32); return listo(mez((bp(cruda(r, d), 260, 1500) * u ** 1.6, 0, 0), (bp(cruda(r, d), 1400, 4200) * u ** 3., 0, -7), (fun(cruje(r, d, 40, 78, (290, 610, 1120), 6), .1, .02) * u, 0, -9), (seno(44, 92, d, -1.2) * u ** 2, 0, -5)), -19, v=.1, fin=.03)
@ef('os_desata', 3)
def _(r, i): g = U(r, .92, 1.06); return listo(mez((golpe(r, 120, 28, .7, 4), 0, 3), (fun(cae(bp(cruda(r, .8), 300 * g, 2000 * g), .2), .006, .35), 0, 0), (fun(cae(bp(cruda(r, .8), 110 * g, 420 * g), .2), .004, .35), 0, 3), (fun(cruje(r, .5, 92 * g, 52 * g, (380 * g, 760 * g, 1420 * g), 6), .01, .2), 0, -5), (terrones(r, 30, .7), .55, -6), (polvo(r, 1.1, 800, 4400, .3), .05, -11)), -13, v=.14, fin=.35)
@ef('os_corazon', 1)
def _(r, i): return listo(mez((golpe(r, 66, 38, .2), 0, 0), (sordo(r, .12, 130, .03), 0, -4), (golpe(r, 58, 34, .24), .19, -2), (sordo(r, .12, 110, .03), .19, -6)), -15, v=.05, fin=.1)
@ef('os_ejecuta', 3)
def _(r, i): g = U(r, .94, 1.05); return listo(sala(mez((mango(r, g * .8), 0, -4), (hierro(r, g * .74, .22), .002, -6), (golpe(r, 124, 26, .7, 4.4), 0, 4), (sordo(r, .3, 600, .05), 0, 1), (cruje(r, .7, 120, 16, (230 * g, 560 * g, 1200 * g), 7), .03, -3), (terrones(r, 26, .9), .2, -8))), -12, v=.12, fin=.3)
@ef('os_pisoton', 2)
def _(r, i): return listo(sala(mez((golpe(r, 96, 20, 1.1, 3.4), 0, 5), (sordo(r, .7, 420, .12), 0, 1), (fun(cae(bp(cruda(r, .5), 240, 1800), .08), .001, .2), 0, -3), (terrones(r, 44, 1.3), .25, -6), (polvo(r, 1.3, 400, 2600, .3), .03, -12))), -11, v=.1, fin=.4)
@ef('os_grieta', 3)
def _(r, i): g = U(r, .92, 1.08); return listo(mez((cruje(r, 1.0, 34, 92, (150 * g, 390 * g, 860 * g), 6), 0, 0), (fun(cae(lp(cruda(r, 1.2), 240), .4), .03, .5), 0, 3), (granos(r, 40, 1.0, lambda q: modal(q, (U(q, 260, 900), U(q, 1000, 2400)), (.016, .008), toque=1.7), .7), .02, -5), (terrones(r, 30, .9), .5, -7)), -14, v=.14, fin=.35)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'oso', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:16s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/oso.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/oso_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
