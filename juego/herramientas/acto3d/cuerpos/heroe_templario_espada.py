"""La espada del templario (1 ene 2027). Un golpe nace en el pie: empuja el de atrás, gira la cadera, contestan los hombros y la hoja llega última. Cada tajo vive en un PLANO (`filo`): la hoja barre ese plano y el filo va siempre para donde va la hoja, por construcción.

La cadena (`atacar_1`, `_2`, `_3` y sus `_sigue`): de hombro derecho a cadera izquierda, el revés que sube por donde bajó, y el que cae de arriba con las dos manos en el puño. Cada uno termina donde empieza el que sigue, sin volver al reposo: si no sigue nadie, la guardia lo
recoge desde ahí. Los `_sigue` salen de donde quedó el anterior; los otros, de la guardia. `rapido_1` y `_2` son la pareja corta, para cuando pega muy seguido.

Lugares en metros, en la figura de pie (mira a +Z, su izquierda es +X), corridos con el pecho. `T_`: todo lo que se mueve, cada cosa con sus claves (segundo, valor)."""
import numpy as np
from gente_gestos import *
from gente_gestos import Acto, H2, at, n3
from gente import cu, u_, qmat, qmul, qinv, qrot, sm
from heroe_monje_clips import hermite
from heroe_alquimista_clips import _1
import heroe_templario_acero as AC
LARGO = AC.PUNO_A + .006 + AC.HOJA                                                                    # del medio del puño a la punta
PIES = dict(l=(.150, .215, 14), r=(-.175, -.225, -50))                                                 # los pies de la guardia (los mismos de `GUARDIAS` en guardia_cuerpo.ts)
ATRAS = -.055                                                                                           # lo que van corridos para atrás todos los pies de la pelea: la cadera queda entre los dos y no colgada del de atrás
ADENTRO = n3(-.60, .80, 0)                                                                       # el plano del tajo: de arriba a su derecha hasta abajo a su izquierda
def cur(t, K):
    """Una curva por (segundo, valor): sigue de largo en las claves del medio y frena solo donde da la vuelta."""
    v = hermite(t, [k[0] for k in K], [np.atleast_1d(np.asarray(k[1], float)) for k in K], [k[2] if len(k) > 2 else '' for k in K]); return v[:, 0] if np.ndim(K[0][1]) == 0 else v
def filo(u, g, f=(0, 0, 1)):
    """Hacia dónde apunta la hoja en el plano de `u` y `f`: 0 grados al frente, 90 hacia `u`, 180 atrás."""
    u, f = u_(n3(*u)), u_(n3(*f)); a = np.radians(g); return tuple(f * np.cos(a) + u * np.sin(a))
class Filo:
    """Un golpe, parte por parte. `q`: las curvas del cuerpo (x, y, z de la cadera; cad, giro de la cadera; tor, el del tronco; inc, se agacha; lad, se ladea a su izquierda; cab, alz, la cabeza de más)."""
    def __init__(s, Z, D, fps=40, bucle=False): s.Z, s.p, s.e = Z, Z.p, Z.p.e; s.m = Acto(Z.p, round(D * fps) / fps, fps, bucle); s.m.aire = 1.2; s.D = D
    def bola(s, k, yaw, L=.135):
        """El mismo pie girado sobre la bola: el talón sale para afuera y la punta no se mueve."""
        a, b = np.radians(k[2]), np.radians(yaw); return (k[0] + L * (np.sin(a) - np.sin(b)), k[1] + L * (np.cos(a) - np.cos(b)), yaw)
    def cuerpo(s, pies=None, mira=0.0, sigue=.90, polo=None, base=None, **q):
        m, e = s.m, s.e; c = lambda k, v=0.0: cur(m.t, q[k]) if k in q else np.full(m.n, v); ca, to = c('cad'), c('tor'); m.corre(c('x') * e, c('y') * e, c('z') * e); m.gira('pelvis', Y_, ca); m.gira('pelvis', X_, .22 * c('inc')); m.gira('pelvis', Z_, -.35 * c('lad')); m.dobla(1, x=.78 * c('inc'), y=to, z=.65 * c('lad'), reparte=(.22, .34, .44))
        m.cabeza(mira - sigue * (ca + to) + c('cab'), .62 * c('inc') + c('alz'), -.55 * c('lad')); P = {l: [(0, *(base or PIES)[l])] for l in 'lr'}; P.update(pies or {}); dz = 0 if base else ATRAS; k_ = lambda L: [(k[0], k[1] * e, (k[2] + dz) * e, *k[3:]) for k in L]; po = {l: (x, 0, 1) for l, x in (('l', .22), ('r', -.22))}; po.update({l: np.broadcast_to(cur(m.t, v) if isinstance(v[0], tuple) else np.asarray(v, float), (m.n, 3)) for l, v in (polo or {}).items()}); m.pisa_en(l=k_(P['l']), r=k_(P['r']), polo=po); return s
    def lugar(s, K, rota=0.0):
        """El camino de una mano: claves (segundo, lugar) en la figura de pie, corridas con lo que se movió el pecho (`rota`, de 0 a 1 por cuadro: y giradas con él)."""
        m = s.m; T, Q = m.mundo(); i = m.e.i['spine_03']; P = cur(m.t, [(k[0], s.p.w('spine_03', k[1]), *k[2:]) for k in K]) - m.T0[i]
        if np.any(np.asarray(rota) > 0): g = qmul(Q[:, i], qinv(m.Q0[i])); P = P * _1(1 - rota) + qrot(g, P) * _1(np.broadcast_to(rota, (m.n,)))
        return P + T[:, i]
    def hoja(s, K, codo=(-.75, -.45, -.50), corta=1.0, clava=(), rota=0.0):
        """La espada: claves (segundo, lugar del puño, hacia dónde la hoja, hacia dónde los nudillos). Mientras va rápido, el filo es el camino de la hoja."""
        m = s.m; t = m.t; P = s.lugar([(k[0], k[1]) for k in K], rota); d = u_(cur(t, [(k[0], u_(n3(*k[2]))) for k in K])); P = s.clavada(P, d, clava); z = cur(t, [(k[0], u_(n3(*k[3]) - u_(n3(*k[2])) * (u_(n3(*k[2])) @ n3(*k[3])))) for k in K]); z = u_(z - d * (d * z).sum(1)[:, None]); v = np.gradient(P + d * .75, axis=0) * m.fps; v = v - d * (v * d).sum(1)[:, None]; r = np.linalg.norm(v, axis=1); w = sm(1.6, 4.0, r) * corta; v = u_(v + 1e-9); v = v * np.where((v * z).sum(1) < 0, -1.0, 1.0)[:, None]
        for _ in range(2): w = np.convolve(np.pad(w, 1, 'edge'), [.25, .5, .25], 'valid')
        z = u_(z * (1 - w)[:, None] + v * w[:, None]); z = u_(z - d * (d * z).sum(1)[:, None]); s.P, s.d, s.z = P, d, z; co = cur(t, codo) if isinstance(codo[0], tuple) else np.asarray(codo, float); s.Z.espada(m, P, d, z, codo=co); return s
    def clavada(s, P, d, C):
        """La punta en el piso y quieta: `C` = (desde, hasta, lugar de la punta). Lo que se mueve es él."""
        for a, b, tip, *q in C: w = _1(onda(s.m.t, (a - (q[0] if q else .10), 0), (a, 1), (b, 1), (b + (q[1] if len(q) > 1 else .16), 0))); P = P * (1 - w) + (n3(*tip) * s.e - d * LARGO) * w
        return P
    def suelta(s, K, w, dedos=.25):
        """La derecha deja el puño: `K` = [(segundo, lugar de la muñeca, hacia dónde los dedos, hacia dónde el pulgar)], `w` cuánto está suelta. La espada se queda donde estaba (`s.P`, `s.d`)."""
        m = s.m; w = np.clip(cur(m.t, w), 0, 1); q0 = m.q.copy(); W = s.lugar([(k[0], k[1]) for k in K]); m.mano('r', W, np.broadcast_to(n3(-.8, -.6, -.35), (m.n, 3))); g = np.array([punto_mano(a, b) for a, b in zip(u_(cur(m.t, [(k[0], u_(n3(*k[2]))) for k in K])), u_(cur(m.t, [(k[0], u_(n3(*k[3]))) for k in K])))]); m.orienta('hand_r', cu.qseguido(g)); m.q = m.q.copy(); de = cur(m.t, dedos) if isinstance(dedos, list) else dedos; q1 = m.q.copy(); ix = [m.e.i[h] for h in m.e.n if h.startswith('dedo_r')]
        m.q = q1; m.dedos('r', de - .90, de - .82); q1 = m.q.copy(); m.q = cu.qnor(cu.qslerp(q0, q1, w[:, None] * np.ones((1, q0.shape[1])))); m.pon('arma', s.P, np.broadcast_to(s.Z.giro(s.d, s.z), (m.n, 4))); return s
    def escudo(s, K, codo=(.95, -.55, -.35), cierra=.72, rota=0.0):
        """El escudo: claves (segundo, lugar de la muñeca, hacia dónde la cara, hacia dónde el pico). La muñeca va derecha con el antebrazo. `menos`: cuánto lo suelta la mano (0 a 1, para irse al puño de la espada)."""
        m = s.m; W = s.lugar([(k[0], k[1]) for k in K], rota); c, a = (u_(cur(m.t, [(k[0], u_(n3(*(k[j] if len(k) > j else (.02, 1, 0))))) for k in K])) for j in (2, 3)); co = cur(m.t, codo) if isinstance(codo[0], tuple) else np.asarray(codo, float); m.mano('l', W, np.broadcast_to(co, (m.n, 3))); s.cara, s.pico = c, a
        T = m.mundo()[0]; f = u_(T[:, m.e.i['hand_l']] - T[:, m.e.i['lowerarm_l']]); cc = u_(c - f * (c * f).sum(1)[:, None]); g = np.array([punto_mano(x, y) for x, y in zip(f, np.cross(-cc, f))]); m.orienta('hand_l', cu.qseguido(g)); ci = cur(m.t, cierra) if isinstance(cierra, list) else cierra; m.dedos('l', ci, np.maximum(np.asarray(ci) * .8, -.3)); return s
    def dos(s, w, baja=.118, codo=(.75, -.55, .10)):
        """La izquierda también al puño, debajo de la derecha (`w` por cuadro). Va después de `escudo` y de `hoja`."""
        m = s.m; w = cur(m.t, w); q0 = m.q.copy(); m.empuna('l', s.P - s.d * baja * s.e, s.d, s.z, n3(*codo), 1.0); m.dedos('l', .90, .82); q1 = m.q.copy(); k = sm(0, 1, w)[:, None] * np.ones((1, m.q.shape[1]))
        m.q = cu.qnor(cu.qslerp(q0, q1, k)) if np.any(w < 1) else q1; s.w2 = w; return s
    def cierra_escudo(s, cara=None):
        """Lo último: el escudo, con el brazo ya en su sitio."""
        m = s.m; s.Z.escudo(m, s.cara if cara is None else u_(cur(m.t, cara)), s.pico); return s
    def listo(s, n, **ev): return s.m.listo(n, **ev)
# ---------------------------------------------------------------- las posturas que se repiten: cada una es (puño, hoja, nudillos) y (muñeca del escudo, cara, pico)
GH, GE = ((-.300, 1.500, .010), (.06, .76, -.64), (-.10, .64, .76)), ((.090, 1.345, .375), (.22, .05, .97), (.04, 1, .02))      # la guardia: la hoja por encima del hombro, el escudo hasta el mentón
GC = dict(x=-.010, y=-.070, z=-.020, cad=-30, tor=-12, inc=5, lad=0)
LA = (.155, .345, 8)                                                                                   # el pie del escudo, adelantado: ahí cae el peso en los tres
F1 = dict(x=.030, y=-.130, z=.110, cad=17, tor=20, inc=17, lad=6)                                       # donde queda el tajo: a su izquierda y abajo, el peso en el pie del escudo
H1, E1 = ((.200, 1.025, .335), filo(ADENTRO, -64), (.70, .52, .48)), ((.395, 1.300, .140), (.88, .16, .44), (-.34, .92, .18))
F2 = dict(x=-.055, y=-.050, z=.050, cad=-32, tor=-20, inc=1, lad=-5)                                   # donde queda el revés: arriba y a su derecha, abierto
H2_, E2 = ((-.345, 1.610, .020), filo(ADENTRO, 118), (.10, .30, -.95)), ((.135, 1.330, .360), (.34, .05, .94), (.04, 1, 0))
F3 = dict(x=.005, y=-.205, z=.090, cad=2, tor=3, inc=31, lad=0)                                        # donde queda el de arriba: hundido, la hoja al piso
H3, E3 = ((.000, .955, .430), (.02, -.53, .85), (0, -.85, -.53)), ((.110, .860, .330), (.80, .10, .58), (-.10, .97, .22))
def K_(F, k, *mas): return [(0, F[k]), *mas]
def cadena(Z, quiero):
    O = []
    def tajo(n, sigue):
        a = .10 if sigue else 0.0; h = .34 + a; D = 1.00 + a; q = F3 if sigue else GC; f = Filo(Z, D); C = lambda k, *m_: [(0, q[k]), *[(s_ + a, v) for s_, v in m_], (D, F1[k])]
        b1, b2 = f.bola(PIES['r'], -24), f.bola(PIES['r'], -16); emp = [(h, *b1, 0, 36), (h + .14, *b2, 0, 46), (D - .10, *b1, 0, 30)]; pr = [(0, *PIES['r']), (.10, *PIES['r'], 0, 2), *emp] if not sigue else [(0, -.265, .060, -34), (.04, -.265, .060, -34), (.25, *PIES['r']), (.30, *PIES['r'], 0, 2), *emp]
        pl = [(0, *PIES['l']), (.07, *PIES['l']), (.245, *LA)] if not sigue else [(0, *LA), (.12, *LA, 0, 0), (.20, LA[0], LA[1], LA[2], 0, 10), (h - .10, *LA)]
        f.cuerpo(dict(l=pl, r=pr), x=C('x', (.13, -.030), (.30, .010), (.46, .024)), y=C('y', (.13, -.045), (.27, -.110), (.42, -.165)), z=C('z', (.13, -.075), (.28, .070), (.44, .145)), cad=C('cad', (.12, -46), (.27, 2), (.40, 23)), tor=C('tor', (.15, -32), (.29, -5), (.38, 14), (.50, 28)), inc=C('inc', (.13, -2), (.33, 16), (.46, 25)), lad=C('lad', (.14, -7), (.33, 5), (.46, 8)), alz=[(0, 0), (h, 1), (h + .12, -3), (D, 0)])
        ca = [(.15 + a, (-.350, 1.580, -.085), filo(ADENTRO, 148), (-.30, .40, .86)), (.235 + a, (-.305, 1.560, .150), filo(ADENTRO, 104), (.30, -.15, .92)), (.29 + a, (-.185, 1.440, .400), filo(ADENTRO, 54), (.52, -.60, .60)), (h, (-.020, 1.265, .505), filo(ADENTRO, 2), (.60, -.80, 0)), (.40 + a, (.135, 1.085, .440), filo(ADENTRO, -48), (.45, -.55, -.70)), (.49 + a, (.215, 1.005, .355), filo(ADENTRO, -68), (.30, -.30, -.90)), (D, *H1)]
        f.hoja([(0, *GH)] + ca if not sigue else [(0, *H3), (.055, (-.190, 1.060, .330), (-.48, -.34, .81), (-.2, -.9, -.4)), (.115, (-.340, 1.130, .150), (-.84, -.38, .38), (-.3, -.1, -.94)), (.18, (-.400, 1.200, -.070), (-.52, -.06, -.85), (-.2, .97, -.05)), (.25, (-.380, 1.420, -.130), (-.24, .44, -.87), (-.2, .86, .46)), *ca[1:]], codo=(-.80, -.35, -.45))
        f.escudo([(0, *(E3 if sigue else GE)), (.14 + a, (.065, 1.375, .430), (.06, .06, 1), (.06, 1, .04)), (.27 + a, (.240, 1.350, .330), (.55, .10, .83), (-.10, 1, .05)), (h + .03, (.380, 1.330, .170), (.86, .16, .48), (-.30, .94, .12)), (D, *E1)]); f.cierra_escudo(); Z.boca(f.m, cur(f.m.t, [(0, 0), (.16 + a, 2), (h, 11), (h + .22, 2), (D, 0)])); O.append(f.listo(n, golpe=h))
    def reves(n, sigue):
        a = 0.0 if sigue else .15; h = .33 + a; D = .96 + a; q = F1 if sigue else GC; f = Filo(Z, D); C = lambda k, *m_: [(0, q[k]), *[(s_ + a, v) for s_, v in m_], (D, F2[k])]
        lb, r1 = f.bola(LA, -10), f.bola(PIES['r'], -24); pl = [*([(0, *LA)] if sigue else [(0, *PIES['l']), (.05, *PIES['l']), (.20, *LA)]), (.18 + a, *LA, 0, 0), (h + .05, *lb, 0, 20), (D, *lb, 0, 8)]; r0 = (*r1, 0, 30) if sigue else PIES['r']
        f.cuerpo(dict(l=pl, r=[(0, *r0), (.07 + a, *r0[:3], 0, 30), (.265 + a, -.265, .060, -38), (D, -.265, .060, -34)]), x=C('x', (.10, .034), (.30, -.020), (.44, -.055)), y=C('y', (.12, -.190), (.31, -.090), (.44, -.015)), z=C('z', (.10, .070), (.30, .085), (.44, .070)), cad=C('cad', (.09, 28), (.25, 2), (.38, -30)), tor=C('tor', (.12, 33), (.27, 11), (.36, -10), (.50, -29)), inc=C('inc', (.12, 26), (.33, 8), (.48, -6)), lad=C('lad', (.12, 9), (.33, 0), (.48, -8)), alz=[(0, 0), (h, 1), (h + .15, 4), (D, 0)])
        ca = [(.10 + a, (.250, 1.090, .230), filo(ADENTRO, -98), (-.20, .45, -.87)), (.19 + a, (.215, 1.070, .375), filo(ADENTRO, -74), (-.50, .55, .66)), (.265 + a, (.120, 1.090, .480), filo(ADENTRO, -42), (-.45, .60, .66)), (h, (-.060, 1.250, .505), filo(ADENTRO, 4), (-.60, .80, .05)), (.395 + a, (-.245, 1.425, .380), filo(ADENTRO, 54), (-.45, .50, -.74)), (.49 + a, (-.345, 1.590, .150), filo(ADENTRO, 104), (-.05, .10, -.99)), (D, *H2_)]
        f.hoja([(0, *H1)] + ca if sigue else [(0, *GH), (.065, (-.240, 1.450, .290), (.02, .98, .10), (.35, -.10, .93)), (.125, (-.020, 1.300, .430), (.55, .70, .45), (.80, -.60, 0)), (.18, (.140, 1.130, .410), (.88, -.05, .46), (.05, -1, 0)), (.24, (.220, 1.020, .320), (.72, -.66, .20), (-.5, -.5, .1))] + ca[1:], codo=[(0, (-.70, -.50, -.40)), (h, (-.70, -.55, -.20)), (D, (-.85, -.10, -.50))])
        f.escudo([(0, *(E1 if sigue else GE)), (.13 + a, (.400, 1.290, .120), (.93, .16, .32), (-.36, .92, .20)), (h, (.330, 1.320, .250), (.76, .10, .62), (-.16, .98, .08)), (h + .17, (.170, 1.345, .360), (.38, .06, .92), (.02, 1, 0)), (D, *E2)]); f.cierra_escudo(); Z.boca(f.m, cur(f.m.t, [(0, 0), (.14 + a, 2), (h, 10), (h + .22, 1), (D, 0)])); O.append(f.listo(n, golpe=h))
    def arriba(n, sigue):
        a = 0.0 if sigue else .04; h = .43 + a; D = 1.12 + a; q = F2 if sigue else GC; f = Filo(Z, D); C = lambda k, *m_: [(0, q[k]), *[(s_ + a, v) for s_, v in m_], (D, F3[k])]; r0 = (-.265, .060, -34) if sigue else PIES['r']; l0 = f.bola(LA, -10) if sigue else PIES['l']
        f.cuerpo(dict(l=[(0, *l0), (.15 + a, *l0), (h - .035, *LA), (D, *LA)], r=[(0, *r0), (.10 + a, *r0), (.24 + a, *r0, 0, 22), (h - .01, *r0, 0, 16), (h + .10, r0[0], r0[1], r0[2], 0, 24), (D, *r0, 0, 0 if sigue else 20)]), x=C('x', (.20, -.030), (.42, .010)), y=C('y', (.10, -.085), (.245, .012), (.40, -.130), (.54, -.255)), z=C('z', (.20, -.030), (.38, .085), (.54, .125)), cad=C('cad', (.20, -12), (.42, 2)), tor=C('tor', (.20, -6), (.42, 3)), inc=C('inc', (.10, 1), (.235, -14), (.42, 20), (.56, 41)), lad=C('lad', (.2, 0)), alz=[(0, 0), (.24 + a, 3), (h, 2), (h + .14, 9), (D, 4)])
        f.hoja([(0, *(H2_ if sigue else GH)), (.13 + a, (-.170, 1.850, -.020), filo((-.10, 1, 0), 128), (.06, .20, -.97) if sigue else (0, .6, .8)), (.235 + a, (-.045, 1.960, .000), filo((0, 1, 0), 150), (0, .87, .50)), (.315 + a, (-.035, 1.880, .190), filo((0, 1, 0), 104), (0, -.2, .97)), (.375 + a, (-.030, 1.590, .400), filo((0, 1, 0), 54), (0, -.60, .80)), (h, (-.015, 1.290, .500), filo((0, 1, 0), 4), (0, -1, 0)), (h + .06, (0, 1.060, .480), filo((0, 1, 0), -25), (0, -.9, -.42)), (h + .15, (.005, .930, .430), filo((0, 1, 0), -35), (0, -.82, -.57)), (D, *H3)], codo=[(0, (-.85, -.10, -.50)), (.24 + a, (-.85, .30, .30)), (h, (-.75, -.55, -.10)), (D, (-.85, -.30, -.30))])
        f.escudo([(0, *(E2 if sigue else GE)), (.10 + a, (.190, 1.480, .300), (.52, .30, .80), (-.10, .95, -.28)), (.24 + a, (.260, 1.760, .030), (.97, .20, -.10), (-.20, .97, -.10)), (h - .09, (.190, 1.520, .300), (.45, .20, .87), (-.52, .84, .10)), (h, (.150, 1.230, .400), (.62, .18, .76), (-.34, .93, .10)), (D, *E3)], codo=(1, -.15, .20)); f.dos([(0, 0), (.05 + a, 0), (.20 + a, 1), (D - .22, 1), (D, .0)]); f.cierra_escudo(); Z.boca(f.m, cur(f.m.t, [(0, 0), (.22 + a, 3), (h, 15), (h + .28, 3), (D, 1)])); O.append(f.listo(n, golpe=h))
    for fn, n in ((tajo, 'atacar_1'), (reves, 'atacar_2'), (arriba, 'atacar_3')):
        for si in (False, True):
            if quiero(n + '_sigue' * si): fn(n + '_sigue' * si, si)
    return O
