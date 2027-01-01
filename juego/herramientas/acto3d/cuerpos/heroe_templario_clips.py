"""Los movimientos del templario (1 ene 2027). Camina con el peso de las placas: el pie cae entero, la rodilla lo recibe, la cadera manda y los hombros contestan medio paso tarde. El escudo cuelga del brazo, siempre parado, y la espada va baja. Al correr
embiste: inclinado, con el escudo adelante y la hoja atrás.

Acá están los tres primeros (`quieto`, `caminar`, `correr`), para mirarlo vivo. Los corre heroe_templario.py (`clips [clip,...]`). Lugares en metros, en la figura de pie (mira a +Z, su izquierda es +X). Lo que hay que saber para seguir está en `Temple`: la espada
en el puño (`espada`), el escudo en el brazo (`escudo`), la boca y los ojos (`boca`, `ojos`, `parpadea`)."""
import math, numpy as np
import heroe_templario as HT, heroe_templario_cara as TC, heroe_templario_acero as AC
from gente_gestos import *
from gente_gestos import Acto, H2, at, n3
from gente import C, cu, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm
from heroe_alquimista_clips import pisadas, tronco, quieta, suelto, _c, _1
from heroe_monje_clips import hermite
PODERES = dict(golpe_sagrado='atacar_1', celo='atacar_1', filo_alba='atacar_2', carga='atacar_3', corte_sello='atacar_2', juicio='atacar_3', espadas_votivas='atacar_1', sentencia_final='atacar_3', golpe_escudo='atacar_2', juramento_renovado='atacar_1', coro_sellos='atacar_1', rezo_alivio='atacar_1', saeta_fe='atacar_1', martillo_bendito='atacar_2', egida_alba='atacar_1', campana_penitencia='atacar_3', cielo_abierto='atacar_1')      # (los suyos los hace la segunda parte: mientras, el motor usa lo que haya)
ABIERTA = ((0.0, .04, 0), (.12, .10, .15), (.88, .10, .15), (.34, .25, .25), (.66, .25, .25))             # la sobreveste está rajada adelante: la rodilla sale por ahí y no se la lleva
# cómo se suelta la tela al andar (ver tela_viva.py): lino grueso y una capa que pesa. Llega tarde a todo y casi no vuela
TELA = dict(caminar=dict(falda=dict(forma=2.4, aire=(1, 1.3, 1.7), golpe=2.0, cae=.98, late=6, ola=1.0, corte=ABIERTA, ciclos=3), capa=dict(forma=1.5, aire=(0, 0, .75), golpe=1.1, cae=.98, sube=.25, late=8, ola=1.05, abre=1.0, ciclos=3)),
            correr=dict(falda=dict(forma=3.0, aire=(1, 1.4, 1.8), golpe=3.6, sube=.25, cae=.78, late=9, ola=1.0, corte=ABIERTA), capa=dict(forma=1.2, aire=(0, 0, 1.45), golpe=2.4, cae=.80, sube=.35, late=13, ola=1.10, abre=2.5)))
class Temple:
    """Lo que sabe hacer. La espada: el hueso `arma` en la derecha (Y hacia la punta, Z hacia el filo). El escudo: el hueso `escudo` en el antebrazo izquierdo (Z es la cara, Y es arriba): no se acuesta con el brazo, se le dice hacia dónde mira."""
    def __init__(s, p): s.p, s.e = p, p.e
    def con(s, m, q, h='pelvis'): return m.con(h, s.p.w(h, tuple(q)))
    def sigue(s, m, d, h='spine_03'): T, Q = m.mundo(); i = m.e.i[h]; return qrot(qmul(Q[:, i], qinv(m.Q0[i])), np.broadcast_to(n3(*d) if np.ndim(d) == 1 else d, (m.n, 3)))
    def giro(s, y, z):
        """El marco de algo que apunta a `y` con el frente hacia `z`, uno por cuadro."""
        y, z = u_(np.atleast_2d(np.asarray(y, float))), np.atleast_2d(np.asarray(z, float)); y, z = np.broadcast_arrays(y, z); z = u_(z - y * (y * z).sum(1)[:, None]); return cu.qseguido(qnor(cu.qdem(np.stack([np.cross(y, z), y, z], -1))))
    def espada(s, m, P, punta, filo, codo=(-.75, -.60, -.45), w=1.0):
        """La derecha cerrada en el puño de la espada, con el medio del puño en `P`, la hoja hacia `punta` y el filo de los nudillos hacia `filo`. La muñeca no se quiebra: la espada se acuesta en la mano lo que haga falta (hasta 66 grados)."""
        y, c = (np.broadcast_to(np.asarray(x, float), (m.n, 3)) for x in (punta, filo)); y = u_(y); P = np.broadcast_to(np.asarray(P, float), (m.n, 3)); q0 = m.q.copy(); g = None
        for v in range(4):
            T = m.mundo()[0]; f = u_(T[:, m.e.i['hand_r']] - T[:, m.e.i['lowerarm_r']]) if v else u_(P - T[:, m.e.i['upperarm_r']]); fu = (f * y).sum(1); n = f - y * _1(fu); sn = np.linalg.norm(n, axis=1); k = _1(sm(.10, .45, sn)); c_ = u_(c - y * _1((c * y).sum(1))); n = u_(u_(n + 1e-9) * k + c_ * (1 - k)); n = u_(n - y * _1((n * y).sum(1))); ta = np.clip(np.arctan2(fu, np.maximum(.02, (f * n).sum(1))), -.24, 1.15); Y, Zh = y * _1(np.sin(ta)) + n * _1(np.cos(ta)), y * _1(np.cos(ta)) - n * _1(np.sin(ta)); g = s.giro(Y, Zh); m.q = q0.copy(); m.mano('r', P - np.einsum('fij,j->fi', qmat(g), n3(-1, 1, 1) * n3(.0285, .0740, 0) * s.p.km * s.p.e), codo, w)
        m.orienta('hand_r', g, w); m.orienta('arma', s.giro(y, c), w); m.dedos('r', .90, .82); return m
    def escudo(s, m, cara, arriba=(0, 1, 0), fuera=.100):
        """El escudo en el antebrazo izquierdo, con el brazo ya en su lugar: `cara` hacia dónde mira, `arriba` hacia dónde va el pico. Se apoya a lo largo del antebrazo (por eso ni la mano ni el codo lo atraviesan): si se le pide mirar para otro lado, mira lo más cerca que puede. `fuera`: a cuántos metros del hueso."""
        T = m.mundo()[0]; a, b = T[:, m.e.i['lowerarm_l']], T[:, m.e.i['hand_l']]; f = u_(b - a); c_ = np.broadcast_to(np.asarray(cara, float), (m.n, 3)); c_ = u_(c_ - f * _1((c_ * f).sum(1))); y = np.broadcast_to(np.asarray(arriba, float), (m.n, 3)); y = u_(y - c_ * _1((y * c_).sum(1))); m.pon('escudo', a + (b - a) * .52 + c_ * fuera * s.e, np.broadcast_to(s.giro(y, c_), (m.n, 4))); return m
    def zurda(s, m, P, dedos_, pulgar, codo, cierra=.62):
        """La mano izquierda, cerrada en la agarradera del escudo: el lugar de la muñeca, hacia dónde van los dedos y el pulgar."""
        m.mano('l', P, codo, 1.0); g = cu.qseguido(np.array([punto_mano(a, b) for a, b in zip(np.broadcast_to(u_(dedos_), (m.n, 3)), np.broadcast_to(u_(pulgar), (m.n, 3)))])); m.orienta('hand_l', g); m.dedos('l', cierra, cierra * .8); return m
    def ojos(s, m, giro=0.0, alza=0.0):
        al = np.broadcast_to(np.asarray(alza, float), (m.n,)); [(m.tuerce(f'ojo_{l}', Y_, giro), m.tuerce(f'ojo_{l}', X_, -al)) for l in 'lr']; s.baja = np.clip(-al / 30, -.15, .5); return m
    def parpadea(s, m, *ts, entorna=0.0):
        k = np.zeros(m.n) + entorna + getattr(s, 'baja', 0.0)
        for t0 in ts: k = np.maximum(k, onda(m.t, (t0 - .05, 0), (t0, 1, 'a'), (t0 + .04, 1), (t0 + .16, 0)))
        m.tuerce('parpado', X_, TC.CIERRA * np.clip(k, -.12, 1)); s.baja = 0.0; return m
    def boca(s, m, abre): m.tuerce('quijada', X_, np.broadcast_to(np.asarray(abre, float), (m.n,))); return m
def clips(p, solo=None):
    Z, e = Temple(p), p.e; O = []; quiero = lambda *n: solo is None or any(x in solo for x in n); PL, PR = (.200 * e, .050 * e, 17), (-.205 * e, -.055 * e, -26); NORTE = n3(0, 1, 0)
    # ================================================================ estar: plantado, la punta de la espada en el piso al lado del pie, el escudo colgando del brazo. Mira la puerta
    if quiero('quieto'):
        m = Acto(p, 6.0, 20, True); m.aire = 1.6; m.pl = {'l': list(PL), 'r': list(PR)}; t, u = m.t, m.u; m.fondo('Idle_Loop', .22); m.respira(1.15, 2); m.peso(.24 + .16 * np.sin(H2 * (u - .12)), .030); m.corre(0, -.014 * e); m.dobla(1, x=2.0 + .7 * np.sin(2 * H2 * u + .6), y=3 + 1.6 * np.sin(H2 * (u - .10)))
        gi = lambda d: onda(t + d, (0, 0), (1.00, 0), (1.75, 1), (3.30, 1), (4.20, -.55), (5.10, -.55), (5.90, 0), (7.0, 0)); al = lambda d: onda(t + d, (0, 0), (1.00, 0), (1.75, .25), (3.30, .25), (4.20, -.8), (5.10, -.8), (5.90, 0), (7.0, 0)); g0, a0 = gi(0), al(0); m.cabeza(-2 + 15 * g0, -1 + 6 * a0, -1.5 * g0); m.pisa_en(); Z.ojos(m, 15 * (gi(.24) - g0) + 4 * g0, 8 * (al(.24) - a0) + 2 * a0); Z.parpadea(m, .90, 2.60, 4.02, 5.40); Z.boca(m, .6 * np.maximum(0, np.sin(2 * H2 * u + .4)))
        L = AC.PUNO_A + .006 + AC.HOJA; d = u_(n3(.065, -.885, .450)); tip = n3(-.345, .010, .500) * e; Z.espada(m, tip - d * L, d, (-.30, .40, .85), codo=(-.55, -.45, -.75))      # (la punta no se mueve: lo que se mueve es él)
        Z.zurda(m, Z.con(m, (.378, .945, .050)) + at(.003 * np.sin(H2 * (u - .1)), .005 * np.sin(2 * H2 * (u - .05)), .004 * np.sin(H2 * u + 1)) * e, (.10, -.97, .20), (-.28, .18, .94), (.62, -.35, -.75)); Z.escudo(m, at(.70 + 0 * u, .05 + .02 * np.sin(H2 * (u - .1)), .71 + .02 * np.sin(H2 * u)), at(.05 + 0 * u, 1, -.03 + .02 * np.sin(H2 * u + .7))); O.append(m.listo('quieto', cierra=6))
    # ================================================================ andar: dos pasos dobles. El pie cae entero, la rodilla lo recibe, la cadera se hunde y los hombros contestan tarde
    if quiero('caminar'):
        T_ = 1.16; to = (0, .580, 1.160, 1.745, 2.320); D = to[-1]; v = 1.20; m = Acto(p, D, 30, True); t = m.t; u = hermite(t, (to[-2] - D, *to, D + to[1]), np.arange(-1, 6) / 2, [''] * 7)[:, 0]; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * D * 2.19; m.aire = 1.0; otro = .5 - .5 * np.cos(H2 * t / D)
        m.corre((-c(.038, .27)) * e, (-.046 + c(.0165, .655, 2) + .004 * c(1, .08, 4)) * e, (.004 + c(.010, .13, 2)) * e); tronco(m, (c(6.0, .99), 4.0 + c(1.6, .10, 2), c(3.8, .16)), (-c(8.0, .10) - 2, 3.5 + c(2.2, .19, 2), .4 - c(4.6, .25)))
        pisadas(m, dict(r=[(to[0], .735, .465, .148, 9), (to[2], .735, .470, .146, 10)], l=[(to[1], .735, .465, .148, 9), (to[3], .730, .462, .150, 10)]), v, [(.13, .02, .052, 36, 0), (.40, .34, .112, 26, 1), (.68, .80, .070, 2, 2), (.90, 1.015, .020, -3, 2)], [(0, -3, 2), (.10, 0, 1), (.30, 0, 0), (.58, 2, 0), (.76, 12, 0), (.90, 28, 0), (1, 42, 0)], rod=.05)
        gi = lambda d: onda(np.mod(t + d, D), (0, -.5), (.55, -.5), (1.05, .6), (1.75, .6), (D, -.5)); g0 = gi(0); quieta(m, 9 * g0 + c(1.2, .95), -2 + c(1.0, .30, 2), 1.5 * g0, .014); Z.ojos(m, 14 * (gi(.20) - g0) + 5 * g0, 1); Z.parpadea(m, .60, 1.90); Z.boca(m, .8 * np.maximum(0, np.sin(H2 * 2 * t / D)))
        b = np.cos(H2 * (u - .55)); P = Z.con(m, (-.395, .935, .150)) * [1, 0, 1] + at(-.006 * np.maximum(b, 0), (.925 + .010 * c(1, .70, 2)) * e, .070 * b * e); Z.espada(m, P, at(-.10 + 0 * b, -.50 + .05 * b + .02 * c(1, .8, 2), .86), (-.10, -.86, -.50), codo=(-.80, -.35, -.60)); m.gira('clavicle_r', Y_, c(3, .58))
        b = np.cos(H2 * (u - .07)); W = Z.con(m, (.385, 1.015, .085)) * [1, 0, 1] + at(.006 * np.maximum(b, 0), (1.000 + .012 * c(1, .74, 2)) * e, .050 * b * e); Z.zurda(m, W, at(.08 + 0 * b, -.96, .26 + .10 * b), (-.30, .22, .93), (.85, -.35, -.60)); m.gira('clavicle_l', Y_, -c(3, .08)); Z.escudo(m, at(.80 + 0 * b, .04 + .03 * c(1, .82, 2), .60 - .06 * c(1, .15)), at(.04 + .03 * c(1, .30), 1, -.05 + .06 * c(1, .16)))
        O.append({**m.listo('caminar', m.vel, pie_r=.01, **{n_: round(x, 3) for n_, x in zip(('pie_l', 'pie_dr', 'pie_dl'), to[1:])}), 'tela': TELA['caminar']})
    # ================================================================ correr: la embestida. Inclinado, el hombro del escudo primero, la hoja atrás y baja
    if quiero('correr'):
        T, v = .78, 2.10; m = Acto(p, T, 40, True); u = m.u; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * T * 2.19; m.aire = 1.4; ap = .42 * T; m.corre((-c(.018, .19)) * e, (-.072 + c(.0250, .88, 2)) * e, (.040 + c(.012, .05, 2)) * e); tronco(m, (c(8, .95), 9.0 + c(1.8, .12, 2), c(4.0, .15)), (-c(11, .02) + 15, 13.0 + c(2.6, .22, 2), .8 - c(5.0, .22)))
        pisadas(m, dict(r=[(0, ap, .270, .085, 4)], l=[(T / 2, ap, .275, .085, 5)]), v, [(.12, -.19, .096, 60, 0), (.35, .12, .205, 70, 0), (.61, .78, .140, 24, 0), (.84, 1.16, .066, -2, 2), (.95, 1.08, .020, -5, 2)], [(0, -4, 3), (.12, 0, 1), (.38, 2, 0), (.70, 20, 0), (1, 54, 0)]); quieta(m, -2 + c(1.5, .95), 9.0 + c(1.2, .30, 2), c(1.2, .22), .016); Z.ojos(m, 0, 2); Z.parpadea(m, entorna=.12); Z.boca(m, 3.0 + 2.4 * np.sin(H2 * u + .6))
        b = np.cos(H2 * (u - .52)); P = Z.con(m, (-.420, .905, -.110)) * [1, 0, 1] + at(-.006 * b, (.930 + .020 * c(1, .9, 2)) * e, (.060 * b - .02) * e); Z.espada(m, P, at(-.24 + .03 * b, -.50 + .06 * b + .04 * c(1, .9, 2), -.83), (-.30, -.85, .40), codo=(-.75, .10, -.90)); m.gira('clavicle_r', Y_, c(4, .52) - 4)
        b = np.cos(H2 * (u - .02)); W = m.hueso('spine_03') + Z.sigue(m, at(-.010 + .008 * b, -.120 + .018 * c(1, .86, 2), .375 + .022 * b)) * e; Z.zurda(m, W, Z.sigue(m, (-.88, .22, .40)), Z.sigue(m, (.15, .97, .10)), (.95, -.40, .45), .9); m.gira('clavicle_l', Y_, -8); Z.escudo(m, Z.sigue(m, (.26, .02, .96)), at(.05 + .04 * c(1, .2), 1, .10 + .05 * c(1, .85, 2)))
        O.append({**m.listo('correr', m.vel, pie_r=.01, pie_l=round(.5 * T, 3)), 'tela': TELA['correr']})
    if solo is None or any(n in PRESTADOS for n in solo): O += prestados(p, Z, PL, PR, solo)
    return O
# ================================================================ PRESTADOS: lo justo para que el juego ande mientras se hacen los suyos (la segunda parte los reemplaza a todos)
PRESTADOS = ('atacar_1', 'atacar_2', 'atacar_3', 'lanzar', 'canalizar', 'aturdido', 'rodar', 'morir_1', 'levantarse', 'herido_f', 'herido_b', 'herido_l', 'herido_r')
def prestados(p, Z, PL, PR, solo=None):
    """Tajo, revés, golpe de arriba, conjurar, los que recibe, caer de rodillas y levantarse: una postura, un camino de la espada y el escudo siempre al costado."""
    e = p.e; O = []; quiero = lambda n: solo is None or n in solo; Q = ((-.405, .940, .030), (.065, -.885, .450), (-.30, .40, .85))
    def brazos(m, K, cara=(.70, .05, .71), zurda=(.378, .945, .050)):
        """La espada por el camino `K` (en la figura de pie, viaja con el pecho) y el escudo."""
        P, y, z = sigue(m.t, [(k[0], p.w('spine_03', k[1]), *k[2:]) for k in K]); T, q = m.mundo(); i = m.e.i['spine_03']; g = qmul(q[:, i], qinv(m.Q0[i])); Z.espada(m, T[:, i] + qrot(g, P - m.T0[i]), qrot(g, y), qrot(g, z), codo=(-.70, -.45, -.55)); Z.zurda(m, Z.con(m, zurda), (.10, -.97, .20), (-.28, .18, .94), (.62, -.35, -.75)); Z.escudo(m, cara); return m
    def acto(n, D, fps=24, bucle=False): m = Acto(p, round(D * fps) / fps, fps, bucle); m.pl = {'l': list(PL), 'r': list(PR)}; return m
    for n, D, g, K in (('atacar_1', .92, ((0, 0), (.22, -34), (.34, 8), (.48, 30), (.90, 0)), [(.22, (-.36, 1.56, -.02), (-.35, .75, -.55), (-.3, .5, .8)), (.34, (-.05, 1.28, .52), (.30, .10, .95), (.9, -.4, -.1)), (.48, (.20, 1.02, .32), (.75, -.45, .45), (.5, -.8, -.3))]),
                       ('atacar_2', .92, ((0, 0), (.22, 30), (.34, -6), (.48, -32), (.90, 0)), [(.22, (.18, 1.12, .24), (.75, -.10, -.35), (-.3, .3, .9)), (.34, (-.08, 1.28, .52), (.05, .20, .97), (-.9, .2, 0)), (.48, (-.44, 1.42, .20), (-.80, .35, .35), (-.5, .6, -.5))]),
                       ('atacar_3', 1.05, ((0, 0), (.30, -14), (.44, 6), (.58, 8), (1.0, 0)), [(.30, (-.20, 1.76, .02), (-.10, .55, -.83), (0, .83, .55)), (.44, (-.12, 1.25, .50), (.05, -.05, 1), (0, -1, -.05)), (.58, (-.14, .96, .42), (.05, -.6, .8), (0, -.8, -.6))]),
                       ('lanzar', .95, ((0, 0), (.30, -10), (.42, 6), (.60, 4), (.92, 0)), [(.30, (-.26, 1.58, .16), (-.05, 1, -.10), (0, .1, 1)), (.42, (-.18, 1.50, .38), (.05, .80, .60), (0, -.6, .8)), (.60, (-.18, 1.48, .36), (.05, .85, .52), (0, -.5, .85))])):
        if not quiero(n): continue
        m = acto(n, D, 30); t = m.t; gi = onda(t, *g); ti = g[2][0]; em = onda(t, (0, 0), (g[1][0], -.5), (ti, 1), (g[3][0], .8), (D - .04, 0)); m.corre(0, -.045 * np.abs(em) * e, .070 * em * e); m.gira('pelvis', Y_, .45 * gi); m.dobla(1, x=4 + 11 * em, y=.75 * gi); m.cabeza(-.9 * gi, -4 * em, 0); m.pisa_en(); brazos(m, [(0, *Q), *K, (D, *Q)]); Z.boca(m, 9 * np.maximum(em, 0)); O.append(m.listo(n, **({'suelta': ti} if n == 'lanzar' else {'golpe': ti})))
    for n, x, y in (('herido_f', -15, 0), ('herido_b', 15, 0), ('herido_l', 3, -17), ('herido_r', 3, 17)):
        if quiero(n): m = acto(n, .36, 30); t = m.t; a = onda(t, (0, 0), (.08, 1, 'a'), (.18, .7), (.35, 0)); m.corre(0, -.030 * a * e, .0035 * x * a * e); m.dobla(a, x=x, y=y); m.cabeza(0, -6 * a, 0); m.pisa_en(); brazos(m, [(0, *Q), (.36, *Q)]); Z.parpadea(m, entorna=.6 * a); Z.boca(m, 7 * a); O.append(m.listo(n))
    if quiero('aturdido'): m = acto('aturdido', 1.8, 20, True); u = m.u; m.respira(1.4, 2); m.corre(.030 * np.sin(H2 * u) * e, -.030 * e); m.dobla(1, x=15 + 3 * np.sin(2 * H2 * u), y=4 * np.sin(H2 * u + .8), z=3 * np.sin(H2 * u)); m.cabeza(7 * np.sin(H2 * u + .5), -16, 4 * np.sin(H2 * u)); m.pisa_en(); brazos(m, [(0, *Q), (1.8, *Q)]); Z.parpadea(m, entorna=.45); O.append(m.listo('aturdido', cierra=5))
    if quiero('canalizar'): m = acto('canalizar', 2.4, 20, True); u = m.u; m.respira(1.3, 1); m.dobla(1, x=5); m.cabeza(0, -12, 0); m.pisa_en(); C_ = ((-.085, 1.285, .300), (0, 1, .06), (0, 0, 1)); brazos(m, [(0, *C_), (2.4, *C_)]); O.append(m.listo('canalizar', cierra=4))
    if quiero('rodar'): m = acto('rodar', .72, 30); t = m.t; a = onda(t, (0, 0), (.14, 1), (.48, 1), (.71, 0)); m.corre(0, -.130 * a * e, .060 * a * e); m.dobla(a, x=26, y=18); m.cabeza(-12 * a, -2 * a, 0); m.pisa_en(l=[(0, *PL), (.14, PL[0], PL[1] + .14 * e, 10), (.48, PL[0], PL[1] + .14 * e, 10), (.70, *PL)]); brazos(m, [(0, *Q), (.16, (-.42, 1.02, -.08), (-.24, -.50, -.83), (-.3, -.85, .4)), (.50, (-.42, 1.02, -.08), (-.24, -.50, -.83), (-.3, -.85, .4)), (.72, *Q)], (.45, .05, .89)); O.append(m.listo('rodar'))
    for n, D, w in (('morir_1', 1.7, ((0, 0), (.30, .10), (.95, 1, 'g'), (1.7, 1))), ('levantarse', 1.5, ((0, 1), (.35, 1), (1.20, 0), (1.5, 0)))):
        if not quiero(n): continue
        m = acto(n, D); t = m.t; k = onda(t, *w); f = np.clip(k, 0, 1); m.dobla(f, x=40, y=6); m.cabeza(0, -24 * f, 0); m.hinca(w=f); S = ((-.34, 1.02, .30), (.20, -.72, .66), (-.3, .6, .7)); brazos(m, [(0, *(Q if n == 'morir_1' else S)), (D * .55, *S), (D, *(S if n == 'morir_1' else Q))]); Z.parpadea(m, entorna=.9 * f if n == 'morir_1' else .5 * f); O.append(m.listo(n, **({'cae': .95} if n == 'morir_1' else {})))
    return O
