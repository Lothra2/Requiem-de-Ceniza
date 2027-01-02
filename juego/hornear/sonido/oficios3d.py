"""A qué suenan los que trabajan en el Fortín de Vel (2 ene 2027): la sierra de Halla contra el hielo, el hueso de Una sobre la tripa mojada, el agua del balde, la sal, la tripa que cae en la vara de Ketil, el peine de Asa y el hilo que corta con los dientes, y el torno de la puerta.
Todos bajitos: son el fondo del pueblo, se oyen al pasar cerca y se pierden a los veinte pasos. Ninguno tiene nota. Quién los hace sonar: mundo3d/gestos_fortin.ts. Se hace por código, con las herramientas de la flecha (caza3d.py).
  python juego/hornear/sonido/oficios3d.py     escribe juego/acto1/sonido/of.bin y juego/src/mundo3d/of_banco.json"""
import caza3d
from caza3d import *
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
L_ = lambda d: int(d * SR)
def arco(d, a, b): t = np.linspace(0, 1, L_(d)); return (np.minimum(1, t / a) * np.minimum(1, (1 - t) / b)).astype(np.float32)
def dientes(r, d, f0, f1, hondo_=.75):
    """El paso de los dientes: un temblor que se apura en el medio del tirón y afloja al final."""
    t = np.linspace(0, 1, L_(d)); f = f0 + (f1 - f0) * np.sin(np.pi * t) ** .8; p = np.cumsum(f) / SR; q = (p % 1.0) ** 1.6; return (1 - hondo_ * q + .10 * r.standard_normal(len(t))).astype(np.float32)
@ef('of_raspa', 6)
def _(r, i): d = U(r, .40, .47); e = arco(d, .16, .30); return listo(mez((norma(bp(cruda(r, d), 1100, 4600) * dientes(r, d, 34, 74) * e), 0, 0), (norma(bp(cruda(r, d), 260, 760) * e), 0, -7), (fun(modal(r, (U(r, 690, 820), U(r, 1480, 1790), U(r, 2500, 3000)), (.05, .03, .016), toque=.5), .002, .05), .02, -17), (granos(r, 12, d, lambda q: modal(q, (U(q, 2600, 6200),), (.006,), toque=1.6), 1.2), .03, -16)), -27, fin=.1)
@ef('of_vuelve', 5)
def _(r, i): d = U(r, .34, .42); return listo(norma(bp(cruda(r, d), 1700, 5600) * dientes(r, d, 30, 58, .6) * arco(d, .25, .45)), -37, fin=.1)
@ef('of_hueso', 6)
def _(r, i): d = U(r, .36, .44); e = arco(d, .12, .42); return listo(mez((norma(bp(cruda(r, d), 520, 2300) * e), 0, 0), (norma(bp(cruda(r, d), 2600, 5200) * e ** 2 * dientes(r, d, 18, 40, .5)), 0, -12), (fun(seno(U(r, 210, 260), U(r, 330, 400), d * .8, -1.2), .05, .12), .03, -21)), -30, fin=.1)
def gota(q, f0=900, f1=2300): f_ = U(q, f0, f1); d = U(q, .020, .045); return fun(seno(f_ * .72, f_ * 1.30, d, -1.6), .001, .018)
@ef('of_moja', 4)
def _(r, i): return listo(mez((fun(cae(bp(cruda(r, .34), 300, 1900), .07), .010, .14), 0, 0), (granos(r, 9, .30, lambda q: gota(q, 380, 1100), 1.2), .03, -4), (fun(cae(lp(cruda(r, .2), 260), .05), .006, .1), 0, -6)), -29, fin=.14)
@ef('of_chorrea', 5)
def _(r, i): return listo(mez((granos(r, 11, .85, lambda q: gota(q), 1.5), 0, 0), (fun(bp(cruda(r, .7), 1400, 4200) * arco(.7, .1, .7), .02, .2), 0, -18)), -33, fin=.2)
@ef('of_sal', 5)
def _(r, i): return listo(granos(r, int(U(r, 46, 66)), U(r, .40, .55), lambda q: bp(cruda(q, .006), U(q, 3200, 5200), U(q, 6500, 11000)) * np.exp(-np.arange(int(.006 * SR)) / SR / .0014).astype(np.float32), 1.3), -36, fin=.12)
@ef('of_tripa', 5)
def _(r, i): return listo(mez((fun(cae(bp(cruda(r, .12), 240, 1300), .020), .002, .05), 0, 0), (fun(cae(bp(cruda(r, .10), 1500, 3800), .012), .002, .04), .012, -11), (tiembla(r, U(r, 128, 158), .16), .004, -13)), -30, fin=.08)
@ef('of_peine', 7)
def _(r, i): g = U(r, .92, 1.08); return listo(mez((modal(r, (128 * g, 296 * g, 540 * g), (.030, .018, .009), toque=.9), 0, 0), (fun(cae(lp(cruda(r, .08), 900), .012), .0006, .03), 0, -4), (granos(r, 7, .07, lambda q: modal(q, (U(q, 900, 1900),), (.010,), toque=.6), 1.1), .004, -15), (modal(r, (U(r, 2100, 2600), U(r, 3900, 4600)), (.020, .010), toque=.4), U(r, .05, .07), -25)), -26, fin=.1)
@ef('of_pasa', 4)
def _(r, i): d = U(r, .44, .56); return listo(mez((granos(r, 9, d, lambda q: modal(q, (U(q, 420, 760), U(q, 1100, 1700)), (.012, .006), toque=.8), 1.0), 0, 0), (norma(bp(cruda(r, d), 1300, 3600) * arco(d, .3, .4)), 0, -9)), -36, fin=.1)
@ef('of_nudo', 3)
def _(r, i): d = .19; return listo(mez((cruje(r, d, 120, 210, (980, 1900, 3100), 7, lambda u: np.sin(np.pi * u)), 0, 0), (norma(bp(cruda(r, d), 1800, 5200) * arco(d, .5, .2)), 0, -7)), -33, fin=.06)
@ef('of_corta', 4)
def _(r, i): return listo(mez((modal(r, (U(r, 1500, 1900), U(r, 3100, 3900)), (.005, .003), toque=2.6), 0, 0), (fun(cae(hp(cruda(r, .03), 2600), .003), .0002, .01), 0, -3), (modal(r, (U(r, 330, 420),), (.045,), toque=.3), .004, -17)), -31, fin=.05)
@ef('of_cruje', 6)
def _(r, i): d = U(r, .70, .95); u_ = i % 2; return listo(mez((cruje(r, d, *((16, 44) if u_ else (40, 18)), (210, 520, 960, 1700), 6, lambda u: .3 + np.sin(np.pi * u)), 0, 0), (norma(bp(cruda(r, d), 300, 1100) * dientes(r, d, 9, 16, .8) * arco(d, .2, .3)), 0, -12)), -25, fin=.16)
@ef('of_traba', 4)
def _(r, i): g = U(r, .92, 1.1); return listo(mez((modal(r, (410 * g, 980 * g, 2050 * g), (.024, .013, .006), toque=1.4), 0, 0), (fun(cae(lp(cruda(r, .06), 700), .010), .0005, .03), 0, -3)), -27, fin=.08)
@ef('of_sopla', 2)
def _(r, i): return listo(soplo(r, U(r, .7, .85), 420, 1900, .9, .22, .7), -33, fin=.2)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'of', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; B[id] = []
        for q in o: B[id].append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        print(f'{id:12s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/of.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/of_banco.json', 'w'), separators=(',', ':')); print(len(B), 'sonidos', len(b) // 1024, 'KB')
