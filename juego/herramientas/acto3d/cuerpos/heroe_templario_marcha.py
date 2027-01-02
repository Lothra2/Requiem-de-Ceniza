"""Cómo avanza el templario (2 ene 2027, Rick jugando: «en uno de sus ataques parece deslizarse sin sentido», «cuando corre la espada se le va como hacia atrás moviéndose raro»): la embestida y la carrera, y el paso con la hoja quieta.

Van sueltos, en su propio módulo (`suelta_marcha.py` los escribe en mundo3d/marcha_templario.ts), y no en el cuerpo: por cuatro movimientos no se vuelve a bajar todo. Los viejos siguen en el cuerpo (`__cargaVieja`, `__carreraVieja`).

La embestida son dos: `carga_corre`, el bucle de dos zancadas (acá van los hombros, la cadera, el escudo y la tela: los pies los pone mundo3d/embestida3d.ts en el piso de verdad, uno por uno), y `carga`, lo que pasa antes y después: se agacha (hasta `golpe`, que es cuando sale), pega con el escudo y todo el cuerpo (`cae`),
patina y vuelve a la guardia. Lugares en metros, en la figura de pie (mira a +Z, su izquierda es +X)."""
import numpy as np
from gente_gestos import *
from gente_gestos import Acto, H2, at, n3
from gente import cu, u_, sm
from heroe_alquimista_clips import pisadas, tronco, quieta, _c
from heroe_monje_clips import hermite
from heroe_templario_clips import TELA, ABIERTA
from heroe_templario_espada import Filo, cur, GH, GE, GC, PIES
CARGA_TELA = dict(falda=dict(forma=2.2, aire=(1, 1.5, 2.1), golpe=4.4, sube=.30, cae=.78, late=10, ola=1.0, corte=ABIERTA), capa=dict(forma=.35, aire=(0, 0, 1.55), golpe=3.0, cae=.80, sube=.55, late=17, ola=1.25, abre=3.0))
def recogida(Z, m, puno, hoja, sube=0.0, va=0.0, cabecea=0.0, ladea=0.0, codo=(-.62, -.42, -.66)):
    """La espada recogida: el codo doblado, el puño a la altura de la cintura, la hoja para arriba y apenas hacia adelante, al lado del hombro. Viaja con el pecho; lo que se mueve de más (`sube` y `va`, metros por cuadro; `cabecea` y `ladea`, grados por cuadro) es su peso, que llega tarde."""
    P = Z.con(m, puno, 'spine_02') + at(0 * m.t, np.zeros(m.n) + sube, np.zeros(m.n) + va) * m.p.e; y = u_(n3(*hoja)); a, b = np.radians(np.zeros(m.n) + cabecea), np.radians(np.zeros(m.n) + ladea); d = np.stack([y[0] - np.sin(b), np.cos(a) * y[1] - np.sin(a) * y[2], np.cos(a) * y[2] + np.sin(a) * y[1]], 1); Z.espada(m, P, u_(d), (-.06, -.28, .96), codo=codo); return m
def correr(Z):
    """La misma carrera (los pies, la cadera y el escudo no cambiaron), con la espada recogida: antes iba acostada hacia atrás, de canto, rebotando con cada paso."""
    p, e = Z.p, Z.p.e; T, v = .78, 2.10; m = Acto(p, T, 40, True); u = m.u; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * T * 2.19; m.aire = 1.4; ap = .42 * T; m.corre((-c(.018, .19)) * e, (-.072 + c(.0250, .88, 2)) * e, (.040 + c(.012, .05, 2)) * e); tronco(m, (c(8, .95), 9.0 + c(1.8, .12, 2), c(4.0, .15)), (-c(9, .02) + 4, 12.0 + c(2.6, .22, 2), .8 - c(5.0, .22)))
    pisadas(m, dict(r=[(0, ap, .270, .085, 4)], l=[(T / 2, ap, .275, .085, 5)]), v, [(.12, -.19, .096, 60, 0), (.35, .12, .205, 70, 0), (.61, .78, .140, 24, 0), (.84, 1.16, .066, -2, 2), (.95, 1.08, .020, -5, 2)], [(0, -4, 3), (.12, 0, 1), (.38, 2, 0), (.70, 20, 0), (1, 54, 0)]); quieta(m, -2 + c(1.5, .95), 9.0 + c(1.2, .30, 2), c(1.2, .22), .016); Z.ojos(m, 0, 2); Z.parpadea(m, entorna=.12); Z.boca(m, 3.0 + 2.4 * np.sin(H2 * u + .6))
    m.gira('clavicle_r', Y_, c(3, .52) - 2); recogida(Z, m, (-.335, 1.115, .215), (-.13, .955, .27), c(.011, .96, 2), c(.020, .54), c(2.4, .04, 2), c(1.6, .30))
    b = np.cos(H2 * (u - .02)); W = m.hueso('spine_03') + Z.sigue(m, at(.030 + .006 * b, -.095 + .014 * c(1, .86, 2), .385 + .014 * b)) * e; Z.zurda(m, W, Z.sigue(m, (-.88, .22, .40)), Z.sigue(m, (.15, .97, .10)), (.95, -.40, .45), .9); m.gira('clavicle_l', Y_, -6); Z.escudo(m, Z.sigue(m, (.20, .04, .97)), at(.04 + .03 * c(1, .2), 1, .02 + .04 * c(1, .85, 2)))
    return {**m.listo('correr', m.vel, pie_r=.01, pie_l=round(.5 * T, 3)), 'tela': TELA['correr']}
def caminar(Z):
    """El mismo paso, con la hoja baja y quieta: la mano acompaña la mitad de antes y la punta casi no se mueve."""
    p, e = Z.p, Z.p.e; to = (0, .580, 1.160, 1.745, 2.320); D = to[-1]; v = 1.20; m = Acto(p, D, 30, True); t = m.t; u = hermite(t, (to[-2] - D, *to, D + to[1]), np.arange(-1, 6) / 2, [''] * 7)[:, 0]; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * D * 2.19; m.aire = 1.0
    m.corre((-c(.038, .27)) * e, (-.046 + c(.0165, .655, 2) + .004 * c(1, .08, 4)) * e, (.004 + c(.010, .13, 2)) * e); tronco(m, (c(6.0, .99), 4.0 + c(1.6, .10, 2), c(3.8, .16)), (-c(8.0, .10) - 2, 3.5 + c(2.2, .19, 2), .4 - c(4.6, .25)))
    pisadas(m, dict(r=[(to[0], .735, .465, .148, 9), (to[2], .735, .470, .146, 10)], l=[(to[1], .735, .465, .148, 9), (to[3], .730, .462, .150, 10)]), v, [(.13, .02, .052, 36, 0), (.40, .34, .112, 26, 1), (.68, .80, .070, 2, 2), (.90, 1.015, .020, -3, 2)], [(0, -3, 2), (.10, 0, 1), (.30, 0, 0), (.58, 2, 0), (.76, 12, 0), (.90, 28, 0), (1, 42, 0)], rod=.05)
    gi = lambda d: onda(np.mod(t + d, D), (0, -.5), (.55, -.5), (1.05, .6), (1.75, .6), (D, -.5)); g0 = gi(0); quieta(m, 9 * g0 + c(1.2, .95), -2 + c(1.0, .30, 2), 1.5 * g0, .014); Z.ojos(m, 14 * (gi(.20) - g0) + 5 * g0, 1); Z.parpadea(m, .60, 1.90); Z.boca(m, .8 * np.maximum(0, np.sin(H2 * 2 * t / D)))
    b = np.cos(H2 * (u - .55)); P = Z.con(m, (-.385, .925, .165)) * [1, 0, 1] + at(-.004 * np.maximum(b, 0), (.915 + .008 * c(1, .70, 2)) * e, .030 * b * e); Z.espada(m, P, at(-.10 + 0 * b, -.56 + .012 * b + .008 * c(1, .8, 2), .82), (-.10, -.82, -.56), codo=(-.80, -.35, -.60)); m.gira('clavicle_r', Y_, c(2, .58))
    b = np.cos(H2 * (u - .07)); W = Z.con(m, (.385, 1.015, .085)) * [1, 0, 1] + at(.006 * np.maximum(b, 0), (1.000 + .012 * c(1, .74, 2)) * e, .050 * b * e); Z.zurda(m, W, at(.08 + 0 * b, -.96, .26 + .10 * b), (-.30, .22, .93), (.85, -.35, -.60)); m.gira('clavicle_l', Y_, -c(3, .08)); Z.escudo(m, at(.80 + 0 * b, .04 + .03 * c(1, .82, 2), .60 - .06 * c(1, .15)), at(.04 + .03 * c(1, .30), 1, -.05 + .06 * c(1, .16)))
    return {**m.listo('caminar', m.vel, pie_r=.01, **{n_: round(x, 3) for n_, x in zip(('pie_l', 'pie_dr', 'pie_dl'), to[1:])}), 'tela': TELA['caminar']}
# ================================================================ la embestida
PUNO, HOJA = (-.345, 1.090, .130), (-.14, .950, .28)                                                     # la espada recogida mientras embiste
def carga_corre(Z):
    """Dos zancadas largas y bajas detrás del escudo: cada pie que cae lo hunde, el hombro izquierdo va primero y no se endereza. El derecho toca en 0 y el izquierdo a la mitad."""
    p, e = Z.p, Z.p.e; T, v = .36, 4.10; m = Acto(p, T, 75, True); u = m.u; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * T * 2.19; m.aire = 1.4; ap = .40 * T
    m.corre((-c(.020, .20)) * e, (-.146 + c(.027, .88, 2)) * e, (.030 + c(.014, .05, 2)) * e); tronco(m, (c(9, .95) - 13, 13.0 + c(2.4, .12, 2), c(4.5, .15)), (-c(8, .02) - 15, 18.0 + c(3.4, .22, 2), 3.0 - c(5.0, .22)))
    pisadas(m, dict(r=[(0, ap, .310, .100, 2)], l=[(T / 2, ap, .310, .100, 6)]), v, [(.12, -.17, .120, 66, 0), (.35, .12, .250, 76, 0), (.61, .78, .180, 26, 0), (.84, 1.14, .080, -4, 2), (.95, 1.07, .024, -7, 2)], [(0, -6, 3), (.12, 0, 1), (.38, 3, 0), (.70, 24, 0), (1, 58, 0)]); quieta(m, 0, 13.0 + c(1.6, .30, 2), c(1.2, .22), .016); Z.ojos(m, 0, 4); Z.parpadea(m, entorna=.16); Z.boca(m, 9 + 2.5 * np.sin(H2 * 2 * u))
    recogida(Z, m, PUNO, HOJA, c(.014, .97, 2), c(.018, .54), c(2.8, .05, 2), c(1.6, .30), codo=(-.60, -.36, -.72)); m.gira('clavicle_l', Y_, -10)
    W = m.hueso('spine_03') + at(.045 + .006 * c(1, .1), -.060 + .016 * c(1, .96, 2), .400 + .012 * c(1, .03, 2)) * e; Z.zurda(m, W, at(-.90 + 0 * u, .20, .38), at(.14 + 0 * u, .97, .10), (.95, -.42, .40), .9); Z.escudo(m, at(.05 + .03 * c(1, .1), .15 + .03 * c(1, .1, 2), .98), at(.03 + .03 * c(1, .2), 1, -.12))
    return {**m.listo('carga_corre', m.vel, pie_r=.01, pie_l=round(.5 * T, 3)), 'tela': CARGA_TELA}
def carga(Z):
    """Se agacha detrás del escudo (en `golpe` ya sale: es cuando la lógica lo suelta), y al llegar (`cae`) entra el escudo con todo lo que trae: pie, cadera, hombro y las tablas. Después patina: se sienta sobre el freno, el pecho para atrás, el pie de adelante plano y el de atrás arrastrando la punta. `queda` es cuando ya no se mueve."""
    D, a, b, q_ = 1.30, .12, .30, .56; f = Filo(Z, D, 50); m = f.m; t = m.t; L0, R0 = PIES['l'], PIES['r']; q = lambda k, *M: [(0, GC.get(k, 0)), *M, (D, GC.get(k, 0))]
    L_ = [(0, *L0), (a, *L0, 0, 10), (a + .09, .150, .330, 9, .060, -4), (b - .01, .150, .400, 6), (.94, .150, .400, 6), (1.06, .150, .300, 10, .035, 6), (1.20, *L0), (D, *L0)]; R_ = [(0, *R0), (a - .04, *R0), (a + .05, *R0, 0, 40), (b, *f.bola(R0, -18), 0, 52), (b + .14, *f.bola(R0, -24), 0, 34), (.92, *f.bola(R0, -24), 0, 22), (1.14, *R0), (D, *R0)]
    f.cuerpo(dict(l=L_, r=R_), x=q('x', (a, .01), (b, .02), (.90, .02)), y=q('y', (a - .01, -.185), (a + .07, -.150), (b, -.108), (b + .13, -.192), (q_ + .10, -.180), (.95, -.120)), z=q('z', (a - .01, -.090), (b - .03, .130), (b + .02, .215), (b + .15, .070), (q_, .040), (.95, .030)), cad=q('cad', (a - .01, -42), (b - .06, -34), (b + .03, -6), (b + .2, -18), (.90, -22)), tor=q('tor', (a - .01, -20), (b - .05, -20), (b + .04, -1), (b + .2, -12), (.90, -12)),
             inc=q('inc', (a - .01, 25), (b - .05, 27), (b + .03, 20), (b + .16, 3), (q_, 4), (.95, 10)), lad=q('lad', (b, 6), (b + .16, -3), (.90, 1)), alz=q('alz', (a, 2), (b, 2), (b + .16, 1), (.90, 0)))
    fl = f.hoja; fl([(0, *GH), (a - .01, (-.350, 1.150, .060), (-.16, .955, .22), (-.06, -.25, .96)), (b - .05, (-.355, 1.110, .070), (-.15, .950, .26), (-.06, -.28, .96)), (b + .05, (-.415, 1.110, -.060), (-.26, .940, .20), (-.10, -.22, .96)), (b + .17, (-.400, 1.130, .060), (-.30, .860, .40), (-.10, -.40, .90)), (.86, (-.380, 1.180, .060), (-.24, .900, .30), (-.10, -.30, .94)), (1.10, (-.345, 1.390, .030), (-.06, .97, -.16), (-.10, .18, .97)), (D, *GH)], corta=0.0)
    f.escudo([(0, *GE), (a - .01, (.050, 1.400, .400), (.06, .12, .99), (.03, 1, -.10)), (b - .06, (.045, 1.355, .395), (.05, .15, .98), (.03, 1, -.12)), (b, (.010, 1.425, .600), (.0, .08, 1), (0, 1, -.06)), (b + .05, (.020, 1.420, .500), (.02, .22, .97), (.01, .98, -.20)), (b + .17, (.060, 1.350, .430), (.08, .06, .99), (.03, 1, -.04)), (.88, (.065, 1.345, .410), (.12, .06, .98), (.03, 1, -.03)), (D, *GE)], cierra=.9)
    Z.boca(m, cur(t, [(0, 0), (a, 4), (b - .05, 11), (b + .04, 19), (b + .3, 6), (.9, 2), (D, 0)])); f.cierra_escudo(); return f.listo('carga', golpe=a, cae=b, queda=q_)
def marcha(Z, quiero): return [fn(Z) for n, fn in (('carga', carga), ('carga_corre', carga_corre), ('correr', correr), ('caminar', caminar)) if quiero(n)]
