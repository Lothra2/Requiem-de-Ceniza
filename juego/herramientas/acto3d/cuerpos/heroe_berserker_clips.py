"""Los movimientos del berserker (2 ene 2027). Camina como un oso: el peso pasa entero de un pie al otro, la cadera va primero y los hombros contestan al revés y tarde, los brazos cuelgan separados, la cabeza baja y adelante. El hacha la arrastra con el
hierro cerca del piso. Al correr no es rápido, es imparable: inclinado, zancada corta y pesada, y el hacha firme, cruzada por delante del pecho con las dos manos y el hierro arriba: va pegada al pecho (`Oso.cruza`) y solo se mueve con él.

Acá están los tres primeros (`quieto`, `caminar`, `correr`), para mirarlo vivo, y al final los PRESTADOS: lo justo para que el juego ande mientras se hacen los suyos. Los corre heroe_berserker.py (`clips [clip,...]`). Lugares en metros, en la figura de pie
(mira a +Z, su izquierda es +X). Lo que hay que saber para seguir está en `Oso`: el hacha en una mano (`hacha`), en las dos (`dos`), la boca y los ojos."""
import math, numpy as np
import heroe_berserker_cara as BC, heroe_berserker_traje as TR
from gente_gestos import *
from gente_gestos import Acto, H2, at, n3
from gente import C, cu, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm
from heroe_alquimista_clips import pisadas, tronco, quieta, suelto, _c, _1
from heroe_monje_clips import hermite
PODERES = {}
SUELTAS = ((.088, .05, .02), (.912, .05, .02), (.17, .09, .12), (.83, .09, .12), (.27, .09, .18), (.73, .09, .18), (.40, .08, .20), (.60, .08, .20))      # la falda son tiras: se abren por donde la rodilla las empuja
# cómo se sueltan la falda y la piel al andar (tela_viva.py): cuero y pelo mojado. Pesan, llegan tarde y vuelven de golpe
TELA = dict(caminar=dict(falda=dict(forma=2.8, aire=(1, 1.3, 1.6), golpe=1.7, cae=.98, late=4, ola=1.0, corte=SUELTAS, ciclos=2), capa=dict(forma=24.0, aire=(0, 0, .16), golpe=.50, cae=.04, sube=1.2, late=5, ola=.9, abre=.2, ciclos=2)),
            correr=dict(falda=dict(forma=3.2, aire=(1, 1.4, 1.7), golpe=3.0, sube=.35, cae=.80, late=6, ola=1.0, corte=SUELTAS), capa=dict(forma=30.0, aire=(0, 0, .20), golpe=.8, cae=.92, sube=1.3, late=13, ola=.5, abre=.3)))
CRUZADA = ((-.175, 1.020, .318), (.60, .79, -.04), (.28, -.16, .94), .335)                            # el hacha cruzada en el pecho: la derecha (figura de pie, con `spine_03`), hacia dónde va el hierro, hacia dónde el filo, y a cuánto va la izquierda (m)
SUELO = ((-.455, .735, .100), (-.135, -.955, .265), (.20, .30, .93))                                 # parado: el hierro apoyado en el piso, al lado del pie
class Oso:
    """Lo que sabe hacer. El hacha: el hueso `arma` en la derecha (el origen en el medio del puño, Y hacia el hierro, Z hacia el filo). La muñeca no se quiebra: el mango se acuesta en la mano lo que haga falta."""
    def __init__(s, p): s.p, s.e = p, p.e
    def con(s, m, q, h='pelvis'): return m.con(h, s.p.w(h, tuple(q)))
    def sigue(s, m, d, h='spine_03'): T, Q = m.mundo(); i = m.e.i[h]; return qrot(qmul(Q[:, i], qinv(m.Q0[i])), np.broadcast_to(n3(*d) if np.ndim(d) == 1 else d, (m.n, 3)))
    def giro(s, y, z):
        """El marco de algo que apunta a `y` con el frente hacia `z`, uno por cuadro."""
        y, z = u_(np.atleast_2d(np.asarray(y, float))), np.atleast_2d(np.asarray(z, float)); y, z = np.broadcast_arrays(y, z); z = u_(z - y * (y * z).sum(1)[:, None]); return cu.qseguido(qnor(cu.qdem(np.stack([np.cross(y, z), y, z], -1))))
    def puno(s, m, l, P, y, filo, codo, w=1.0, cierra=(.90, .82), tope=(-.24, 1.15)):
        """Una mano cerrada en el mango, con el medio del puño en `P` y el pulgar hacia `y` (hacia donde va el hierro). `w`: cuánto (uno o por cuadro)."""
        sd = 1 if l == 'l' else -1; y, c = (np.broadcast_to(np.asarray(x, float), (m.n, 3)) for x in (y, filo)); y = u_(y); P = np.broadcast_to(np.asarray(P, float), (m.n, 3)); q0 = m.q.copy(); g = None
        for v in range(4):
            T = m.mundo()[0]; f = u_(T[:, m.e.i[f'hand_{l}']] - T[:, m.e.i[f'lowerarm_{l}']]) if v else u_(P - T[:, m.e.i[f'upperarm_{l}']]); fu = (f * y).sum(1); n = f - y * _1(fu); sn = np.linalg.norm(n, axis=1); k = _1(sm(.10, .45, sn)); c_ = u_(c - y * _1((c * y).sum(1))); n = u_(u_(n + 1e-9) * k + c_ * (1 - k)); n = u_(n - y * _1((n * y).sum(1))); ta = np.clip(np.arctan2(fu, np.maximum(.02, (f * n).sum(1))), *tope); Y, Zh = y * _1(np.sin(ta)) + n * _1(np.cos(ta)), y * _1(np.cos(ta)) - n * _1(np.sin(ta)); g = s.giro(Y, Zh); m.q = q0.copy(); m.mano(l, P - np.einsum('fij,j->fi', qmat(g), n3(sd, 1, 1) * n3(.0285, .0740, 0) * s.p.km * s.p.e), codo, w)
        m.orienta(f'hand_{l}', g, w); m.dedos(l, np.broadcast_to(cierra[0], (m.n,)) * w, np.broadcast_to(cierra[1], (m.n,)) * w); return m
    def hacha(s, m, P, hierro, filo, codo=(-.85, -.30, -.45), aprieta=0.0):
        """El hacha en la derecha: el medio del puño en `P`, el hierro hacia `hierro` y el filo hacia `filo`. `aprieta`: 0 a 1, cuánto cierra el puño de más."""
        s.puno(m, 'r', P, hierro, filo, codo, cierra=(.90 + .10 * np.asarray(aprieta), .82 + .16 * np.asarray(aprieta))); m.orienta('arma', s.giro(np.broadcast_to(np.asarray(hierro, float), (m.n, 3)), np.broadcast_to(np.asarray(filo, float), (m.n, 3)))); return m
    def dos(s, m, P, hierro, filo, sep=.335, codo_r=(-.85, -.30, -.45), codo_l=(.85, -.35, -.30), w=1.0):
        """El hacha en las dos: la izquierda a `sep` metros de la derecha por el mango (positivo: hacia el hierro). `w`: cuánto la agarra la izquierda, por cuadro."""
        y = u_(np.broadcast_to(np.asarray(hierro, float), (m.n, 3))); P = np.broadcast_to(np.asarray(P, float), (m.n, 3)); s.hacha(m, P, y, filo, codo_r); s.puno(m, 'l', P + y * np.broadcast_to(np.asarray(sep, float), (m.n,))[:, None], y, filo, codo_l, w); return m
    def cruza(s, m, q=CRUZADA, sube=0.0, h='spine_03'):
        """Cruzada por delante del pecho: pegada a él. Lo que se mueva el pecho se mueve ella, y nada más."""
        P = s.con(m, q[0], h) + s.sigue(m, (0, 1, 0), h) * _1(np.broadcast_to(np.asarray(sube, float), (m.n,))) * s.e; return s.dos(m, P, s.sigue(m, u_(n3(*q[1])), h), s.sigue(m, u_(n3(*q[2])), h), q[3], codo_r=(-.90, -.35, -.25), codo_l=(.80, -.55, -.10))
    def cuelga(s, m, P, flojo=0.0, codo=(.88, .05, -.55)):
        """La izquierda, colgando lejos del cuerpo: el brazo no llega a cerrarse."""
        return suelto(m, 'l', P, codo, np.broadcast_to(np.asarray(flojo, float), (m.n,)), dobla=.10)
    def ojos(s, m, giro=0.0, alza=0.0):
        al = np.broadcast_to(np.asarray(alza, float), (m.n,)); [(m.tuerce(f'ojo_{l}', Y_, giro), m.tuerce(f'ojo_{l}', X_, -al)) for l in 'lr']; s.baja = np.clip(-al / 30, -.15, .5); return m
    def parpadea(s, m, *ts, entorna=0.0):
        k = np.zeros(m.n) + entorna + getattr(s, 'baja', 0.0)
        for t0 in ts: k = np.maximum(k, onda(m.t, (t0 - .06, 0), (t0, 1, 'a'), (t0 + .06, 1), (t0 + .24, 0)))
        m.tuerce('parpado', X_, BC.CIERRA * np.clip(k, -.12, 1)); s.baja = 0.0; return m
    def boca(s, m, abre): m.tuerce('quijada', X_, np.broadcast_to(np.asarray(abre, float), (m.n,))); return m
def clips(p, solo=None):
    Z, e = Oso(p), p.e; O = []; quiero = lambda *n: solo is None or any(x in solo for x in n); PL, PR = (.240 * e, .030 * e, 24), (-.250 * e, -.030 * e, -29)
    # ================================================================ estar: el hierro apoyado en el piso al lado del pie. Resopla, cambia el peso de pierna, aprieta el mango. Mira lejos y después al suelo
    if quiero('quieto'):
        m = Acto(p, 6.0, 20, True); m.aire = 1.3; m.pl = {'l': list(PL), 'r': list(PR)}; t, u = m.t, m.u; m.fondo('Idle_Loop', .20); pe = onda(t, (0, -.55), (.9, -.55), (2.0, .50), (3.9, .50), (5.0, -.55), (6.0, -.55)); pd = onda(t, (0, -.55), (1.15, -.55), (2.3, .50), (4.15, .50), (5.3, -.55), (6.0, -.55)); m.respira(1.9, 2, .1, .010); m.peso(pe, .046, 1.5); m.corre(0, -.012 * e); m.dobla(1, x=5.0 + 1.6 * np.sin(2 * H2 * u + .5), y=-3.5 * pd, z=-2.2 * pd)
        gi = lambda d: onda(t + d, (0, -.7), (1.2, -.7), (2.2, .8), (3.6, .8), (4.5, .1), (5.4, -.7), (6.5, -.7)); al = lambda d: onda(t + d, (0, 0), (2.0, .2), (3.3, .2), (4.1, -1), (5.0, -1), (5.8, 0), (7.0, 0)); g0, a0 = gi(0), al(0); m.cabeza(11 * g0, -5 + 6 * a0, -2.0 * g0 + 1.5 * pd); m.pisa_en(); Z.ojos(m, 13 * (gi(.26) - g0) + 4 * g0, 8 * (al(.24) - a0) + 3 * a0); Z.parpadea(m, 1.30, 2.9, 4.15, 5.55); ap = onda(t, (0, 0), (3.95, 0), (4.20, 1, 'a'), (4.85, 1), (5.35, 0)); Z.boca(m, 3.2 * np.maximum(0, np.sin(2 * H2 * u - 1.1)) ** 1.5)
        d, f_ = u_(n3(*SUELO[1])), n3(*SUELO[2]); B = qmat(Z.giro(d, f_))[0]; cu_ = n3(0, .902, .176); tip = n3(-.560, .012, .300) * e; m.gira('clavicle_r', Z_, 4 + 1.5 * ap); Z.hacha(m, tip - B @ cu_, d, f_, codo=(-.80, .10, -.62), aprieta=ap)                                                                                   # (el hierro no se mueve: lo que se mueve es él)
        m.gira('clavicle_l', Z_, -2.0 * np.sin(2 * H2 * u + .4)); Z.cuelga(m, Z.con(m, (.462, .815, .060), 'spine_03') + at(.004 * np.sin(H2 * (u - .1)), .006 * np.sin(2 * H2 * (u - .06)), .010 * np.sin(H2 * u + 1)) * e, 8 + 3 * np.sin(H2 * u)); O.append(m.listo('quieto', cierra=6))
    # ================================================================ andar: el oso. Dos pasos dobles que no son iguales. El peso cae entero sobre cada pie y se queda un momento ahí
    if quiero('caminar'):
        to = (0, .625, 1.250, 1.885, 2.510); D = to[-1]; v = 1.14; m = Acto(p, round(D * 30) / 30, 30, True); D = m.D; t = m.t; u = hermite(t, (to[-2] - D, *to, D + to[1]), np.arange(-1, 6) / 2, [''] * 7)[:, 0]; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * D * 2.19; m.aire = 1.0; lleno = lambda a, f_: a * np.tanh(1.5 * np.cos(H2 * (u - f_))) / math.tanh(1.5)
        m.corre((-lleno(.066, .29)) * e, (-.050 + c(.0215, .670, 2) + .005 * c(1, .07, 4)) * e, (.006 + c(.013, .14, 2)) * e); tronco(m, (c(9.0, .96), 5.0 + c(1.9, .11, 2), lleno(5.0, .17)), (-c(14.0, .13), 9.0 + c(2.8, .22, 2), -lleno(6.4, .28)))
        pisadas(m, dict(r=[(to[0], .815, .470, .172, 17), (to[2], .820, .474, .168, 18)], l=[(to[1], .815, .470, .172, 17), (to[3], .810, .466, .176, 19)]), v, [(.14, .02, .040, 30, 0), (.42, .36, .088, 20, 2), (.70, .82, .058, 0, 3), (.91, 1.012, .018, -3, 3)], [(0, -2, 3), (.07, 0, 1), (.34, 0, 0), (.62, 1, 0), (.78, 9, 0), (.91, 23, 0), (1, 36, 0)], rod=.06)
        gi = lambda d: onda(np.mod(t + d, D), (0, -.4), (.60, -.4), (1.15, .6), (1.90, .6), (D, -.4)); g0 = gi(0); quieta(m, 9 * g0 + c(1.6, .97), -9 + c(1.8, .31, 2), 1.5 * g0 + c(1.6, .30), .026); Z.ojos(m, 13 * (gi(.22) - g0) + 5 * g0, 5); Z.parpadea(m, .70, 2.05); Z.boca(m, 2.0 * np.maximum(0, np.sin(H2 * t / D + .6)))
        b = np.cos(H2 * (u - .60)); k = np.cos(H2 * (u - .72)); P = Z.con(m, (-.480, .800, -.020)) * [1, 0, 1] + at(-.008 * np.maximum(b, 0), (.800 + .012 * c(1, .72, 2)) * e, .062 * b * e); m.gira('clavicle_r', Y_, c(4, .62)); Z.hacha(m, P, at(-.120 + .018 * k, -.930 + .010 * c(1, .8, 2), -.345 + .050 * k), (-.62, -.22, -.72), codo=(-.85, .05, -.50))      # (lo arrastra: el hierro va atrás, a un palmo del piso, y llega tarde)
        b = np.cos(H2 * (u - .10)); W = Z.con(m, (.492, .855, .070)) * [1, 0, 1] + at(.010 * np.maximum(b, 0), (.855 + .018 * c(1, .76, 2) + .020 * b * b) * e, (.150 * b + .015) * e); m.gira('clavicle_l', Y_, -c(4, .12)); Z.cuelga(m, W, 10 + 9 * np.cos(H2 * (u - .22)))
        O.append({**m.listo('caminar', m.vel, pie_r=.01, **{n_: round(x, 3) for n_, x in zip(('pie_l', 'pie_dr', 'pie_dl'), to[1:])}), 'tela': TELA['caminar']})
    # ================================================================ correr: una puerta que se viene encima. Inclinado, zancada corta, y el hacha cruzada en el pecho con las dos manos
    if quiero('correr'):
        T, v = .70, 2.04; m = Acto(p, T, 40, True); u = m.u; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * T * 2.19; m.aire = 1.3; ap = .44 * T; m.corre((-c(.030, .20)) * e, (-.082 + c(.0290, .90, 2)) * e, (.060 + c(.014, .06, 2)) * e); tronco(m, (c(7, .95), 10.0 + c(2.2, .13, 2), c(4.6, .16)), (-c(9, .05), 13.5 + c(3.2, .24, 2), -c(5.4, .24)))
        pisadas(m, dict(r=[(0, ap, .262, .112, 10)], l=[(T / 2, ap, .266, .112, 11)]), v, [(.12, -.17, .082, 52, 0), (.35, .14, .170, 58, 0), (.62, .79, .118, 18, 0), (.85, 1.14, .058, -2, 2), (.95, 1.07, .018, -5, 2)], [(0, -4, 3), (.12, 0, 1), (.40, 2, 0), (.72, 18, 0), (1, 48, 0)]); quieta(m, c(2.0, .95), 4.0 + c(1.6, .32, 2), c(2.0, .24), .022); Z.ojos(m, 0, 3); Z.parpadea(m, entorna=.10); Z.boca(m, 5.0 + 3.0 * np.sin(H2 * u + .6)); m.gira('clavicle_l', Y_, -7); m.gira('clavicle_r', Y_, 5)
        Z.cruza(m, sube=.008 * np.cos(2 * H2 * (u - .10))); O.append({**m.listo('correr', m.vel, pie_r=.01, pie_l=round(.5 * T, 3)), 'tela': TELA['correr']})
    if solo is None or any(n in PRESTADOS for n in solo): O += prestados(p, Z, PL, PR, solo)
    return O
# ================================================================ PRESTADOS: lo justo para que el juego ande mientras se hacen los suyos (la segunda parte los reemplaza a todos)
PRESTADOS = ('atacar_1', 'atacar_2', 'atacar_3', 'lanzar', 'canalizar', 'aturdido', 'rodar', 'morir_1', 'levantarse', 'herido_f', 'herido_b', 'herido_l', 'herido_r')
def prestados(p, Z, PL, PR, solo=None):
    """Hachazo, revés, golpe de arriba, grito, los que recibe, caer de rodillas y levantarse: una postura y un camino del hacha, con la izquierda que la agarra en el momento del golpe."""
    e = p.e; O = []; quiero = lambda n: solo is None or n in solo; d0, f0 = u_(n3(*SUELO[1])), n3(*SUELO[2]); Q = ((-.455, .785, .095), tuple(d0), tuple(f0))
    def brazos(m, K, junta=None, zurda=(.462, .815, .060)):
        """El hacha por el camino `K` (en la figura de pie, viaja con el pecho). `junta`: cuánto la agarra la izquierda (abajo del puño derecho)."""
        P, y, z = sigue(m.t, [(k[0], p.w('spine_03', k[1]), *k[2:]) for k in K]); T, q = m.mundo(); i = m.e.i['spine_03']; g = qmul(q[:, i], qinv(m.Q0[i])); P, y, z = T[:, i] + qrot(g, P - m.T0[i]), qrot(g, y), qrot(g, z); Z.cuelga(m, Z.con(m, zurda, 'spine_03'), 8.0); w = 0.0 if junta is None else np.clip(junta, 0, 1); Z.hacha(m, P, y, z, codo=(-.80, -.35, -.50)) if junta is None else Z.dos(m, P, y, z, -.170, w=w); return m
    def acto(n, D, fps=24, bucle=False): m = Acto(p, round(D * fps) / fps, fps, bucle); m.pl = {'l': list(PL), 'r': list(PR)}; return m
    for n, D, g, K in (('atacar_1', .92, ((0, 0), (.24, -36), (.36, 10), (.50, 34), (.90, 0)), [(.24, (-.34, 1.52, .04), (-.30, .72, -.62), (-.3, .6, .75)), (.36, (-.06, 1.22, .50), (.34, -.05, .94), (.8, -.55, -.2)), (.50, (.16, .98, .34), (.80, -.50, .32), (.4, -.85, -.3))]),
                       ('atacar_2', .92, ((0, 0), (.24, 34), (.36, -8), (.50, -34), (.90, 0)), [(.24, (.12, 1.14, .30), (.80, -.05, -.20), (-.2, .3, .9)), (.36, (-.06, 1.24, .50), (.10, .10, .99), (-.9, .2, 0)), (.50, (-.36, 1.36, .28), (-.80, .30, .40), (-.5, .5, -.6))]),
                       ('atacar_3', 1.05, ((0, 0), (.32, -14), (.46, 6), (.60, 8), (1.0, 0)), [(.32, (-.14, 1.66, .10), (-.05, .55, -.83), (0, .83, .55)), (.46, (-.08, 1.20, .48), (.05, -.05, 1), (0, -1, -.05)), (.60, (-.10, .92, .42), (.05, -.6, .8), (0, -.8, -.6))]),
                       ('lanzar', .95, ((0, 0), (.30, -10), (.42, 6), (.60, 4), (.92, 0)), [(.30, (-.30, 1.30, .30), (-.10, .95, .25), (.2, -.2, 1)), (.42, (-.26, 1.44, .36), (-.10, .97, .10), (.2, 0, 1)), (.60, (-.26, 1.42, .36), (-.10, .97, .12), (.2, 0, 1))])):
        if not quiero(n): continue
        m = acto(n, D, 30); t = m.t; gi = onda(t, *g); ti = g[2][0]; em = onda(t, (0, 0), (g[1][0], -.5), (ti, 1), (g[3][0], .8), (D - .04, 0)); m.corre(0, -.050 * np.abs(em) * e, .070 * em * e); m.gira('pelvis', Y_, .45 * gi); m.dobla(1, x=5 + 12 * em, y=.75 * gi); m.cabeza(-.9 * gi, -4 * em, 0); m.pisa_en(); brazos(m, [(0, *Q), *K, (D, *Q)], None if n == 'lanzar' else onda(t, (.04, 0), (g[1][0] - .04, 1), (g[3][0], 1), (D - .16, 0))); Z.boca(m, 13 * np.maximum(em, 0)); O.append(m.listo(n, **({'suelta': ti} if n == 'lanzar' else {'golpe': ti})))
    for n, x, y in (('herido_f', -13, 0), ('herido_b', 13, 0), ('herido_l', 3, -15), ('herido_r', 3, 15)):
        if quiero(n): m = acto(n, .36, 30); t = m.t; a = onda(t, (0, 0), (.08, 1, 'a'), (.18, .7), (.35, 0)); m.corre(0, -.026 * a * e, .0030 * x * a * e); m.dobla(1, x=5 + x * a, y=y * a); m.cabeza(0, -5 - 6 * a, 0); m.pisa_en(); brazos(m, [(0, *Q), (.36, *Q)]); Z.parpadea(m, entorna=.6 * a); Z.boca(m, 9 * a); O.append(m.listo(n))
    if quiero('aturdido'): m = acto('aturdido', 1.8, 20, True); u = m.u; m.respira(1.6, 2); m.corre(.036 * np.sin(H2 * u) * e, -.034 * e); m.dobla(1, x=17 + 3 * np.sin(2 * H2 * u), y=4 * np.sin(H2 * u + .8), z=3 * np.sin(H2 * u)); m.cabeza(7 * np.sin(H2 * u + .5), -18, 4 * np.sin(H2 * u)); m.pisa_en(); brazos(m, [(0, *Q), (1.8, *Q)]); Z.parpadea(m, entorna=.45); O.append(m.listo('aturdido', cierra=5))
    if quiero('canalizar'): m = acto('canalizar', 2.4, 20, True); u = m.u; m.respira(1.6, 1); m.dobla(1, x=2); m.cabeza(0, 8, 0); m.pisa_en(); C_ = ((-.26, 1.42, .36), (-.10, .97, .12), (.2, 0, 1)); brazos(m, [(0, *C_), (2.4, *C_)]); Z.boca(m, 14); O.append(m.listo('canalizar', cierra=4))
    if quiero('rodar'): m = acto('rodar', .72, 30); t = m.t; a = onda(t, (0, 0), (.14, 1), (.48, 1), (.71, 0)); m.corre(0, -.140 * a * e, .060 * a * e); m.dobla(1, x=5 + 24 * a, y=18 * a); m.cabeza(-12 * a, -5 - 2 * a, 0); m.pisa_en(l=[(0, *PL), (.14, PL[0], PL[1] + .14 * e, 14), (.48, PL[0], PL[1] + .14 * e, 14), (.70, *PL)]); brazos(m, [(0, *Q), (.16, (-.46, .98, -.04), (-.24, -.50, -.83), (-.3, -.85, .4)), (.50, (-.46, .98, -.04), (-.24, -.50, -.83), (-.3, -.85, .4)), (.72, *Q)]); O.append(m.listo('rodar'))
    for n, D, w in (('morir_1', 1.7, ((0, 0), (.30, .10), (.95, 1, 'g'), (1.7, 1))), ('levantarse', 1.5, ((0, 1), (.35, 1), (1.20, 0), (1.5, 0)))):
        if not quiero(n): continue
        m = acto(n, D); t = m.t; k = onda(t, *w); f = np.clip(k, 0, 1); m.dobla(1, x=5 + 36 * f, y=6 * f); m.cabeza(0, -5 - 22 * f, 0); m.hinca(w=f); S = ((-.40, 1.00, .26), (.10, -.50, .86), (-.3, .7, .6)); brazos(m, [(0, *(Q if n == 'morir_1' else S)), (D * .55, *S), (D, *(S if n == 'morir_1' else Q))]); Z.parpadea(m, entorna=.9 * f if n == 'morir_1' else .5 * f); O.append(m.listo(n, **({'cae': .95} if n == 'morir_1' else {})))
    return O
