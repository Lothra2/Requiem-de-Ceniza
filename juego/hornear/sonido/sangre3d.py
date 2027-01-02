"""La sangre del berserker suena mojada y pesada (2 ene 2027). Nada de chorrito de agua: es espesa. Lo que suena es lo que le pasa: burbujas que se cierran (el tono sube y se apaga), el chasquido de lo que se despega, y abajo el peso. El latido del río no es el de él: es más lento, más grande, y viene del piso.
Ninguno se corta: todos terminan solos. No baja nada: se hace por código, con las herramientas del hacha (oso3d.py).
  python juego/hornear/sonido/sangre3d.py      escribe juego/acto1/sonido/sangre.bin y juego/src/mundo3d/sangre_banco.json"""
import oso3d
from oso3d import *
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
def burbuja(q, a, b):                                                                                                   # se cierra: sube y se apaga
    f = U(q, a, b); d = min(.16, 26 / f); return fun(cae(seno(f, f * U(q, 1.25, 2.0), d, -1.4), d * .34), .0008, d * .5)
def burbujas(r, n, d, a=170, b=900, k=1.5): return granos(r, n, d, lambda q: burbuja(q, a, b), k)
def espesa(r, d, a, b, tau, an=26):                                                                                     # lo que corre: ruido grave que va a los golpes
    x = bp(cruda(r, d), a, b); n = int(d * an) + 3; e = np.interp(np.linspace(0, n - 1, len(x)), np.arange(n), r.uniform(.25, 1., n)).astype(np.float32); return fun(cae(x * e * e, tau), .004, d * .35)
def despega(r, d=.16, f=420): return fun(cruje(r, d, 54, 150, (f, f * 2.3, f * 4.1), 5), .004, d * .4)                     # el chasquido de algo pegajoso
def gotas(r, n, d, k=1.2): return granos(r, n, d, lambda q: mez((burbuja(q, 420, 1500), 0, 0), (fun(cae(bp(cruda(q, .03), 900, 4200), .004), .0003, .012), 0, -6)), k)
@ef('sg_abre', 4)
def _(r, i): g = U(r, .88, 1.12); return listo(mez((despega(r, U(r, .22, .3), 330 * g), 0, 0), (fun(cae(bp(cruda(r, .3), 420, 2600), .07), .012, .14), .01, -4), (golpe(r, 104 * g, 46, .18), .01, -3), (burbujas(r, 9, .34, 190, 720), .05, -5), (gotas(r, 6, .6), .2, -12)), -18, v=.16, fin=.14)
@ef('sg_hilo', 3)
def _(r, i):
    d = U(r, .5, .62); u = np.linspace(0, 1, int(d * SR), dtype=np.float32); return listo(mez((bp(cruda(r, d), 620, 2300) * np.clip(np.sin(np.pi * u), 0, 1) ** 1.4 * (.5 + .5 * np.sin(u * 60 + i) ** 2), 0, -3), (burbujas(r, 26, d, 380, 1250, .2), 0, 0), (seno(120, 210, d, -.8) * np.clip(np.sin(np.pi * u), 0, 1) ** 2, 0, -9)), -24, v=.12, fin=.1)
@ef('sg_bebe', 4)
def _(r, i): g = U(r, .9, 1.12); return listo(mez((fun(cae(seno(92 * g, 196 * g, .17, -1.3), .07), .006, .08), 0, 2), (fun(cae(seno(128 * g, 262 * g, .13, -1.3), .05), .005, .06), .11, -1), (fun(cae(lp(cruda(r, .2), 520), .05), .003, .1), 0, -3), (burbujas(r, 7, .3, 260, 820), .05, -8)), -18, v=.12, fin=.12)
@ef('sg_mano', 2)
def _(r, i): return listo(mez((fun(cruje(r, .32, 70, 34, (240, 610, 1180), 7), .02, .12), 0, -3), (espesa(r, .34, 260, 1700, .11), 0, 0), (burbujas(r, 8, .3, 300, 900), .04, -5)), -22, v=.12, fin=.12)
@ef('sg_levanta', 3)
def _(r, i):
    d = .46; u = np.linspace(0, 1, int(d * SR), dtype=np.float32); return listo(mez((lp(cruda(r, d), 620) * u ** 1.3, 0, 1), (fun(cruje(r, d, 44, 120, (210, 520, 1150), 5), .04, .05) * u, 0, -2), (burbujas(r, 18, d, 150, 520, .1), 0, -2), (seno(46, 98, d, -1.1) * u ** 1.6, 0, 0)), -19, v=.12, fin=.06)
@ef('sg_ola', 4)
def _(r, i): g = U(r, .9, 1.1); return listo(mez((golpe(r, 82 * g, 34, .42), 0, 2), (soplo(r, .8, 84 * g, 520 * g, 1.1, .2, .55), 0, 3), (espesa(r, .95, 180, 1500, .3, 20), .02, 0), (burbujas(r, 34, .8, 130, 620, .7), .03, -4), (gotas(r, 18, 1.0), .34, -12)), -15, v=.16, fin=.24)
@ef('sg_rompe', 6)
def _(r, i): g = U(r, .86, 1.14); return listo(mez((golpe(r, 128 * g, 48, .2), 0, 2), (fun(cae(bp(cruda(r, .4), 260, 2300 * g), .06), .0014, .2), 0, 0), (espesa(r, .5, 160, 900, .12), .01, 0), (burbujas(r, 15, .42, 190, 780), .03, -5), (gotas(r, 14, .8), .16, -9)), -16, v=.16, fin=.2)
@ef('sg_gota', 6)
def _(r, i): return listo(mez((burbuja(r, 300, 620), 0, 0), (burbuja(r, 520, 980), .028, -5), (fun(cae(lp(cruda(r, .08), 620), .012), .0006, .03), 0, -3), (fun(cae(bp(cruda(r, .04), 1200, 4200), .005), .0003, .016), 0, -11)), -22, v=.06, fin=.06)
@ef('sg_para', 3)
def _(r, i): x = mez((burbuja(r, 260, 420), 0, 0), (fun(cae(lp(cruda(r, .3), 900), .07), .001, .1), 0, -6)); return listo(mez((al_reves(x), 0, 0), (seno(70, 74, .5, 0) * np.linspace(1, 0, int(.5 * SR), dtype=np.float32) ** 2, .2, -11)), -23, v=.1, fin=.16)
@ef('sg_corre', 5)
def _(r, i): g = U(r, .88, 1.12); return listo(mez((golpe(r, 98 * g, 42, .17), 0, 2), (espesa(r, .34, 220, 1900, .08, 34), 0, 1), (burbujas(r, 10, .3, 200, 800), .02, -5), (gotas(r, 8, .5), .1, -11)), -18, v=.14, fin=.14)
@ef('sg_parte', 3)
def _(r, i): g = U(r, .92, 1.08); return listo(mez((golpe(r, 116 * g, 28, .6, 4.6), 0, 4), (mango(r, g * .9), 0, -6), (fun(cae(bp(cruda(r, .4), 240, 2600), .07), .0008, .18), 0, 0), (despega(r, .42, 260 * g), .03, -1), (espesa(r, .8, 140, 1100, .2), .05, 0), (burbujas(r, 24, .7, 140, 680), .06, -5), (gotas(r, 30, 1.2), .25, -9)), -12, v=.16, fin=.3)
@ef('sg_cae', 3)
def _(r, i): return listo(mez((granos(r, 16, .5, lambda q: mez((golpe(q, U(q, 90, 150), 50, .1), 0, -3), (fun(cae(bp(cruda(q, .12), 300, 2200), .026), .0008, .05), 0, 0)), .8), 0, 0), (gotas(r, 34, 1.0, .8), .05, -6), (espesa(r, .9, 150, 800, .26), .04, -5)), -17, v=.18, fin=.24)
@ef('sg_latido', 3)
def _(r, i): g = (1., .96, 1.05)[i % 3]; return listo(sala(mez((golpe(r, 58 * g, 27, .5, 3.6), 0, 4), (fun(cae(lp(cruda(r, .3), 190), .06), .004, .14), 0, 0), (burbuja(r, 120, 150), .02, -10), (golpe(r, 49 * g, 24, .62, 3.2), .31, 1), (fun(cae(lp(cruda(r, .3), 150), .07), .006, .16), .31, -3)), seg=1.6, nivel=-11, brillo=900), -13, v=.2, fin=.5)
@ef('sg_hierve', 3)
def _(r, i): d = 1.7; u = np.linspace(0, 1, int(d * SR), dtype=np.float32); e = np.clip(np.sin(np.pi * u ** .7), 0, 1) ** .8; x = burbujas(r, 90, d - .1, 90, 460, .1); x = np.pad(x, (0, max(0, len(u) - len(x))))[:len(u)]; return listo(mez((x * e, 0, 2), (bp(cruda(r, d), 120, 620) * e * (.4 + .6 * np.sin(u * 47 + i) ** 2), 0, -6), (lp(cruda(r, d), 130) * e, 0, 0)), -19, v=.3, fin=.3)
@ef('sg_rio', 3)
def _(r, i): d = 2.0; u = np.linspace(0, 1, int(d * SR), dtype=np.float32); e = np.clip(u * (1 - u) * 4, 0, 1) ** .7; x = burbujas(r, 130, d - .1, 200, 1100, .1); x = np.pad(x, (0, max(0, len(u) - len(x))))[:len(u)]; n = espesa(r, d, 170, 1300, 9., 18); return listo(mez((x * e, 0, 0), (n[:len(u)] * e[:len(n)], 0, 0), (seno(52, 88, d, -.7) * e, 0, -3)), -18, v=.3, fin=.4)
@ef('sg_pecho', 2)
def _(r, i): d = .5; u = np.linspace(0, 1, int(d * SR), dtype=np.float32); return listo(sala(mez((lp(cruda(r, d), 900) * u ** 2, 0, -2), (burbujas(r, 22, d, 200, 800, .1), 0, -6), (golpe(r, 74, 26, .9, 3.4), d - .03, 5), (fun(cae(lp(cruda(r, .5), 300), .1), .002, .2), d - .03, 0), (fun(cae(bp(cruda(r, .9), 300, 1500), .3), .12, .5), d + .12, -9)), seg=1.2, nivel=-15, brillo=1500), -12, v=.18, fin=.4)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'oso', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in R:
        _, g, o = fabrica.hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:16s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    open(AQ + 'acto1/sonido/sangre.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/sangre_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
