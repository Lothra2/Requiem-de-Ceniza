"""Cómo suena andar con una armadura puesta (2 ene 2027, Rick jugando: «camina y suena como raro, si querías que sonara como armadura moviéndose no suena así»). Antes era un golpe de lata por pisada: cinco notas que cantaban 50 a 120 milésimas.
Son cuatro cosas a la vez, y ninguna tiene nota: el PIE pesado en ese piso (grave y corto), la COTA que raspa (de cuarenta a setenta chasquidos de una milésima, entre 3 y 10 kHz, que empiezan antes de que el pie toque), el CUERO que cruje (grave y seco) y una LÁMINA que se acomoda (sorda, apagada en menos de 80 milésimas).
Más el último asentarse cuando para y el rocecito de cuando respira. De 8 a 12 tomas de cada una, todas distintas. Quién las hace sonar, y cuándo: mundo3d/cota_suena.ts. No baja nada: se hace por código, con las herramientas de la flecha (caza3d.py).
  python juego/hornear/sonido/cota3d.py      escribe juego/acto1/sonido/cota.bin y juego/src/mundo3d/cota_banco.json"""
import caza3d
from caza3d import *
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
def malla(r, n, d, a=2.2, b=2.9, tintes=3, raspa=-11, masa=-15, f=(3100, 9800)):
    """La cota: `n` chasquidos en `d` segundos, amontonados como una campana (a, b). Cada uno es un soplo de ruido de una milésima, sin nota: miles de anillas que se rozan, no campanitas. Debajo, el roce parejo de todas juntas (`raspa`) y el peso del hierro contra el acolchado (`masa`)."""
    L = int((d + .04) * SR); y = np.zeros(L, np.float32); T = np.sort(r.beta(a, b, n)) * d; ru = lambda m: r.standard_normal(m).astype(np.float32) / 3
    for k, t in enumerate(T):
        gordo = k % max(1, n // max(1, tintes)) == 1; fo = float(np.exp(U(r, np.log(f[0]), np.log(f[1] * (.62 if gordo else 1))))); ta = U(r, .0022, .0040) if gordo else U(r, .0005, .0016); m = int(ta * 7 * SR) + 8; g = bp(ru(m), fo * .74, min(fo * 1.32, 15500), 1) * np.exp(-np.arange(m) / SR / ta); i = int(t * SR); m = min(m, L - i)
        y[i:i + m] += (g[:m] / (np.abs(g).max() + 1e-9) * db(float(r.normal(-1 if gordo else -6, 3.6)))).astype(np.float32)
    x = np.arange(L) / SR / d; e = np.clip(x, 0, 1) ** (a - 1) * np.clip(1 - x, 0, 1) ** (b - 1); e = (e / e.max()).astype(np.float32); tem = np.abs(lp(ru(L), 130)); tem = .35 + tem / (tem.max() + 1e-9)
    return hp(mez((norma(y), 0, 0), (norma(bp(ru(L), 2700, 7600) * e * tem), 0, raspa), (norma(bp(ru(L), 190, 620) * e ** 2), 0, masa)), 150)
def lamina_(r, g=1.0):
    """Una chapa que se acomoda sobre la de abajo: toca, rebota una vez y se apaga en la tela. Nunca canta."""
    un = lambda k: lp(modal(r, (U(r, 430, 620) * k, U(r, 790, 1080) * k, U(r, 1250, 1720) * k), (U(r, .009, .014), U(r, .006, .009), .004), toque=1.5, br=2600), 2300)
    return corta(mez((un(g), 0, 0), (un(g * U(r, .86, 1.14)), U(r, .018, .034), U(r, -9, -5)), (bp(cruda(r, .05), 500, 1900) * np.exp(-np.arange(int(.05 * SR)) / SR / .010), .002, -9)), .078, .03)
def cuero_(r, d=None): d = d or U(r, .09, .15); u = r.random() < .5; return lp(fun(cruje(r, d, *((52, 96) if u else (98, 56)), (215, 470, 860, 1480), 4.5, lambda q: .35 + np.sin(np.pi * min(1, q * 1.1)) ** .8), .008, .05), 1900)
def peso(r, g=1.0):
    """El pie con todo el hierro encima. Un parlante de teléfono no da nada por debajo de 250 Hz: el golpe va apretado (`sat`) para que se oiga también en lo que sí da."""
    return mez((fun(sat(seno(168 * g, 62, .095, 6), 3.2), .0012, .05), 0, -11), (norma(fun(cae(bp(cruda(r, .10), 210, 820), .017), .001, .04)), 0, 0))
@ef('ct_malla', 12)
def _(r, i): return listo(malla(r, int(U(r, 40, 56)), U(r, .20, .25)), -24, v=.15, fin=.03)
@ef('ct_malla_corre', 12)
def _(r, i): return listo(malla(r, int(U(r, 56, 71)), U(r, .135, .165), 2.0, 2.5, tintes=4, raspa=-9, masa=-12), -22, v=.12, fin=.025)
@ef('ct_cuero', 10)
def _(r, i): return listo(cuero_(r), -26, v=.12, fin=.03)
@ef('ct_lamina', 12)
def _(r, i): return listo(lamina_(r, U(r, .88, 1.16)), -25, v=.06, fin=.02)
@ef('ct_pie_blando', 10)
def _(r, i): g = U(r, .90, 1.10); return listo(mez((peso(r, g), 0, 0), (norma(fun(cae(bp(cruda(r, .12), 300, 1300), .024), .002, .05)), .002, -4), (granos(r, 11, .08, lambda q: fun(cae(bp(cruda(q, .012), 900, 3000), .002), .0003, .005), 1.3), .004, -10)), -20, v=.15, fin=.04)
@ef('ct_pie_duro', 10)
def _(r, i): g = U(r, .90, 1.10); return listo(mez((peso(r, g), 0, 0), (modal(r, (162 * g, 335 * g, 690 * g, 1240 * g), (.016, .011, .007, .004), toque=1.8, br=3200), 0, 0), (norma(fun(cae(bp(cruda(r, .012), 1700, 4600), .0011), .0002, .004)), U(r, 0, .004), -4), (norma(fun(cae(bp(cruda(r, .012), 1500, 3900), .0012), .0002, .004)), U(r, .030, .046), -11), (granos(r, 8, .08, lambda q: fun(cae(bp(cruda(q, .008), 2200, 5200), .0012), .0002, .003), 1.4), .006, -19)), -20, v=.15, fin=.04)
@ef('ct_pie_madera', 8)
def _(r, i): g = U(r, .90, 1.12); return listo(mez((peso(r, g), 0, -5), (modal(r, (148 * g, 292 * g, 471 * g, 790 * g), (.022, .017, .011, .006), (.8, 1, .7, .4), toque=1.5, br=2400), 0, 0), (cruje(r, .07, 70, 40, (420, 900, 1600), 6), .02, -17)), -20, v=.15, fin=.04)
@ef('ct_pie_agua', 8)
def _(r, i): g = U(r, .90, 1.10); return listo(mez((peso(r, g), 0, -4), (norma(fun(cae(bp(cruda(r, .26), 480, 3600), .045), .006, .1)), .004, 0), (granos(r, 16, .22, lambda q: fun(cae(bp(cruda(q, .02), U(q, 900, 1600), U(q, 1900, 4200)), .004), .001, .008), 1.4), .03, -11)), -20, v=.2, fin=.06)
@ef('ct_para', 6)
def _(r, i): return listo(mez((malla(r, int(U(r, 62, 78)), U(r, .36, .44), 1.5, 3.4, tintes=5), 0, 0), (lamina_(r), U(r, .05, .08), -4), (lamina_(r, .9), U(r, .17, .22), -10), (cuero_(r, .14), U(r, .09, .13), -7)), -25, v=.2, fin=.06)
@ef('ct_roce', 8)
def _(r, i): return listo(mez((malla(r, int(U(r, 15, 24)), U(r, .34, .5), 1.9, 2.1, tintes=1, raspa=-7, masa=-20, f=(2800, 7400)), 0, 0), *([(cuero_(r, .11), U(r, .08, .2), -9)] if i % 3 == 0 else [])), -33, v=.25, fin=.08)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'cota', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:      # (cada toma con su nombre, `<cosa>_<cuál>`: así quien las reparte no repite una hasta gastar las demás)
        _, g, o = fabrica.hornea(id)[:3]
        for i, q in enumerate(o): B[f'{id}_{i}'] = [[len(b), len(q[0]), round(float(q[1]), 3)]]; b += q[0]
        print(f'{id:16s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/cota.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/cota_banco.json', 'w'), separators=(',', ':')); print(len(B), 'tomas', len(b) // 1024, 'KB')
