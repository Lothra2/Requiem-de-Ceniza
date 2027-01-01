"""La lanza y las trampas de la cazadora suenan a lo que son (1 ene 2027): el aire que se abre, las cinco puntas, el trueno enroscado en el venablo y el que baja del cielo, el surco que corre bajo la tierra, los dientes del cepo,
la cadena que tira, las espiras de cobre que zumban y la brasa que respira bajo la tierra hasta que revienta. Ninguno se corta: todos terminan solos. No baja nada, se hace por código con las manos de caza3d.py.
  python juego/hornear/sonido/caza3d_b.py      escribe juego/acto1/sonido/caza_b.bin y juego/src/mundo3d/caza_b_banco.json"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fabrica, caza3d
from dsp import *
from caza3d import U, cruda, norma, modal, cruje, soplo, tiembla, granos, AQ
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
def T(d): return np.arange(int(d * SR)) / SR
def chasca(r, d, dens, a=2200, b=9000, tau=.0016, cae_=1.):
    """La chispa que salta: golpecitos secos, cada uno con su filo, cada vez más espaciados."""
    n = int(d * SR); y = np.zeros(n + 2000, np.float32); t = U(r, 0, .004)
    while t < d: q = cae(hp(cruda(r, .012), U(r, a, b)), tau * U(r, .6, 2.2)) * U(r, .25, 1) * (1 - t / d) ** cae_; i = int(t * SR); y[i:i + len(q)] += q[:max(0, len(y) - i)]; t += U(r, .3, 1.7) / (dens * (1 - .7 * t / d))
    return norma(y[:n])
def zumba(r, d, f, sucio=.5):
    """El zumbido de la red: la fundamental, sus dobles y un roce que va y viene con ellos."""
    t = T(d); s = sum(np.sin(2 * np.pi * f * k * t * U(r, .9995, 1.0005) + U(r, 0, 6)) / k ** .8 for k in (1, 2, 3, 4, 6, 9)); return norma((s * (.8 + .2 * np.sin(2 * np.pi * 7.3 * t)) + sucio * bp(cruda(r, d), 1400, 6200)[:len(t)] * 6 * np.clip(np.sin(2 * np.pi * f * t), 0, 1) ** 3).astype(np.float32))
def hierro(r, g, k=1., toque=1.):
    """Hierro viejo que choca: no afina con nada, y se apaga rápido."""
    return modal(r, tuple(f * g for f in (318, 742, 1196, 1985, 2870, 4310)), (.16 * k, .12 * k, .085 * k, .05 * k, .035 * k, .02 * k), toque=toque, br=8200)
def cadena(r, n, d, c=1.4): return granos(r, n, d, lambda q: modal(q, (U(q, 1500, 2600), U(q, 2900, 4600), U(q, 5200, 7400)), (.018, .011, .006), toque=.8, br=8000), c)
def tierra(r, d, n, c=1.): return mez((lp(cruda(r, d), 210) * np.hanning(int(d * SR)).astype(np.float32) * 3, 0, 1), (granos(r, n, d * .9, lambda q: fun(cae(bp(cruda(q, .03), U(q, 260, 700), U(q, 1200, 3200)), .007), .0005, .008), c), 0, -2))
@ef('cb_aire', 4)
def _(r, i): g = U(r, .93, 1.07); return listo(mez((soplo(r, .3, 420 * g, 3600 * g, 1., .42, .5), 0, 0), (fun(cae(bp(cruda(r, .22), 900, 5200), .03), .0006, .06), .105, 3), (soplo(r, .5, 2600 * g, 520, .8, .06, .92), .11, -3), (fun(seno(210, 74, .16, 3), .001, .06), .104, -5)), -17, fin=.16)
@ef('cb_punza', 5)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((soplo(r, .13, 900 * g, 4200 * g, .9, .5, .4), 0, 0), (fun(cae(bp(cruda(r, .1), 1100, 6000), .014), .0004, .03), .05, 1), (soplo(r, .2, 3000 * g, 900, .8, .05, .9), .05, -6)), -20, fin=.08)
@ef('cb_carga', 2)
def _(r, i): d = .62; u = np.linspace(0, 1, int(d * SR)).astype(np.float32); return listo(mez((chasca(r, d, 46, 1500, 7000)[::-1] * (.15 + .85 * u), 0, 0), (zumba(r, d, 62, .9) * u ** 1.6, 0, -4), (fun(seno(240, 900, d, -1.2), .2, .05) * u, 0, -15)), -23, fin=.06)
@ef('cb_venablo', 3)
def _(r, i): g = U(r, .94, 1.06); return listo(mez((soplo(r, .55, 1500 * g, 380, 1., .08, .88), 0, 1), (fun(cae(hp(cruda(r, .2), 1100), .026), .0004, .08), 0, 0), (chasca(r, .95, 90, 1700, 8000, .002, 1.5), 0, -2), (zumba(r, 1., 88 * g, 1.) * np.exp(-T(1.) / .24).astype(np.float32), .01, -5), (fun(seno(140, 46, .3, 4), .001, .1), 0, 0)), -17, fin=.24)
@ef('cb_chispa', 5)
def _(r, i): d = U(r, .2, .34); return listo(mez((fun(cae(hp(cruda(r, .05), 1800), .006), .0002, .02), 0, 2), (chasca(r, d, 120, 2200, 9500, .0014, 1.2), 0, 0), (zumba(r, d, U(r, 96, 124), 1.1) * np.exp(-T(d) / .06).astype(np.float32), 0, -5)), -21, fin=.08)
@ef('cb_trueno', 3)
def _(r, i):
    d = 2.7; t = T(d); ro = lp(ruido(d, r, 1.3), 170) * (np.exp(-t / .75) * (.55 + .45 * np.abs(np.sin(2 * np.pi * U(r, 1.3, 1.9) * t + U(r, 0, 6)))) * np.minimum(1, t / .05)).astype(np.float32)
    c = [(norma(ro), .03, 1)] + [(fun(cae(hp(cruda(r, .18), U(r, 500, 1400)), U(r, .012, .04)), .0002, .05), a, b) for a, b in ((0, 3), (.022, 1), (.05, 2), (.085, -3), (.14, -5))]
    return listo(sala(mez(*c, (fun(seno(96, 30, .7, 3), .002, .3), .01, 2), (chasca(r, .5, 60, 1500, 8000), .05, -9)), 1.8, -14), -13, v=.2, fin=.7)
@ef('cb_queda', 2)
def _(r, i): d = 2.5; t = T(d); return listo(mez((chasca(r, d, 30, 1900, 9000, .0022, 1.3), 0, 0), (zumba(r, d, 104, .8) * (np.exp(-t / .7) * (.5 + .5 * (np.sin(2 * np.pi * 3.1 * t) > -.2))).astype(np.float32), 0, -7)), -25, fin=.5)
@ef('cb_surco', 3)
def _(r, i): d = U(r, .62, .76); return listo(mez((tierra(r, d, 30, 1.1), 0, 0), (granos(r, 8, d, lambda q: modal(q, (U(q, 700, 1900), U(q, 2200, 3600)), (.01, .006), toque=1.1)), .03, -11)), -20, fin=.2)
@ef('cb_brota', 3)
def _(r, i): return listo(mez((tierra(r, .3, 16, .6), 0, 0), (fun(cae(lp(cruda(r, .2), 260), .04), .001, .06), 0, 2), (granos(r, 12, .5, lambda q: fun(cae(bp(cruda(q, .02), 700, 3600), .004), .0004, .006), .9), .08, -8)), -21, fin=.16)
@ef('cb_abre', 3)
def _(r, i): g = U(r, .94, 1.08); return listo(mez((cruje(r, .2, 90, 40, (720, 1480, 2900), 16), 0, -7), (hierro(r, 1.3 * g, .3, 1.2), .17, 0), (modal(r, (2450 * g, 3900 * g), (.016, .009), toque=1.4), .262, -3), (cadena(r, 5, .2), .05, -12)), -23, fin=.12)
@ef('cb_cierra', 4)
def _(r, i):
    g = U(r, .9, 1.08); return listo(sala(mez((fun(cae(hp(cruda(r, .06), 900), .005), .0002, .02), 0, 3), (hierro(r, g, 1.25, 1.6), .004, 1), (hierro(r, 1.37 * g, .8, 1.1), .021, -4), (fun(seno(190, 62, .13, 4), .0004, .05), 0, 3), (tiembla(r, 46, .5), .02, -5), (cadena(r, 13, .6), .05, -8), (tierra(r, .4, 12, .7), .01, -7)), .5, -21), -14, fin=.24)
@ef('cb_cadena', 4)
def _(r, i): return listo(mez((cadena(r, U(r, 7, 12).__int__(), U(r, .24, .4), 1.), 0, 0), (hierro(r, U(r, 1.3, 1.7), .35, .7), U(r, .05, .14), -6)), -25, fin=.12)
@ef('cb_cobre', 2)
def _(r, i): return listo(mez((cruje(r, .42, 46, 90, (540, 1230, 2600), 12), 0, -3), (tierra(r, .36, 14, .8), 0, -2), (modal(r, (880, 2310, 3920), (.5, .3, .16), toque=.3), .34, -9), (zumba(r, .9, 100, .7) * np.minimum(1, T(.9) / .5).astype(np.float32) * np.minimum(1, (.9 - T(.9)) / .35).astype(np.float32), .3, -10), (chasca(r, .3, 50), .42, -8)), -21, fin=.3)
@ef('cb_zumba', 2)
def _(r, i): d = 2.; e = np.minimum(1, np.minimum(T(d), d - T(d)) / .55).astype(np.float32); return listo(mez((zumba(r, d, 100, .55) * e, 0, 0), (chasca(r, d, 5, 2600, 9000, .0012, 0) * e, 0, -6)), -33, v=.4, fin=.5)
@ef('cb_respira', 3)
def _(r, i): d = 1.5; e = (np.sin(np.pi * T(d) / d) ** 1.6).astype(np.float32); return listo(mez((lp(soplo(r, d, 150, 420, 1.2, .5, .5), 700) * e, 0, 0), (granos(r, 9, d * .8, lambda q: fun(cae(hp(cruda(q, .009), 1500), .0014), .0002, .003), 1.), .25, -12)), -34, v=.4, fin=.4)
@ef('cb_mina', 3)
def _(r, i):
    d = 2.3; t = T(d); x = norma(ruido(d, r, 1.25)); e = (np.minimum(1, t / .006) * np.exp(-t / .34)).astype(np.float32)
    return listo(sala(mez((fun(cae(hp(cruda(r, .07), 700), .009), .0002, .03), 0, 1), (fun(seno(104, 28, .62, 5), .0008, .25), 0, 4), (bp(x, 70, 640) * e, .004, 3), (soplo(r, 1.5, 420, 1900, 1.2, .05, .95), .03, -4), (tierra(r, .9, 46, 1.2), .05, -3), (modal(r, (1180, 2270, 3650), (.02, .012), toque=1.8), .006, -7), (granos(r, 70, 1.9, lambda q: fun(cae(hp(cruda(q, .012), 1300), .0018), .0002, .005), 1.4), .09, -9)), .9, -17), -13, v=.2, fin=.5)
@ef('cb_siembra', 2)
def _(r, i): return listo(mez((soplo(r, .42, 800, 2500, .8, .4, .6), 0, -2), *[(mez((fun(cae(lp(cruda(r, .1), 380), .016), .0005, .03), 0, 0), (fun(cae(bp(cruda(r, .06), 800, 3400), .008), .0004, .02), 0, -4), (granos(r, 4, .12, lambda q: fun(cae(bp(cruda(q, .015), 900, 3800), .003), .0004, .005)), .02, -9)), .34 + .05 * k + U(r, 0, .03), -2 - U(r, 0, 4)) for k in range(6)]), -21, fin=.16)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'caza_b', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:11s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/caza_b.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/caza_b_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
