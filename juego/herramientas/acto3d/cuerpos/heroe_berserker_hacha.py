"""El hacha del berserker (2 ene 2027). Él no la levanta: la deja caer y la aprovecha. Nunca la frena, la desvía, y el final de un golpe es el principio del que sigue.

La cadena (`atacar_1`, `_2`, `_3` y sus `_sigue`): el primero SALE DEL PISO, con una mano, de la pierna derecha al hombro izquierdo, y la izquierda la recibe arriba. El segundo cae de ahí con las dos y el cuerpo entero detrás, y la hoja se clava. El tercero la arranca de un tirón y es
el revés ancho, con la cadera: lo deja de espaldas al blanco, con el hierro en el piso, y de ahí, desenrollándose, sale otra vez el primero. Cada uno queda quieto un suspiro donde empieza el que sigue; si no sigue nadie, el final del mismo movimiento lo trae a la guardia.
`rapido_1` y `_2`: con las manos subidas por el mango, hachazos cortos de leñador.

Lugares en la figura de pie (mira a +Z, su izquierda es +X; por `p.e` son metros), corridos con el pecho. El hacha en metros: el pomo a -,215 del medio del puño, el hierro a ,795, el filo de ,455 a ,900 y ,24 hacia afuera. Cada golpe vive en un plano (`en`): el filo va para donde va la hoja por construcción."""
import numpy as np
from gente_gestos import *
from gente_gestos import Acto, H2, at, n3
from gente import cu, u_, qmat, qmul, qinv, qrot, sm
from heroe_alquimista_clips import _1, suelto
from heroe_templario_espada import Filo, cur, filo
PICO = n3(0, .902, .176)                                                                               # la esquina de abajo del filo: lo que toca el piso
PUNTAS = np.array([(0, -.215, 0), (0, .902, 0), (0, .902, .176), (0, .680, .240), (0, .455, .190)])    # lo que no se puede meter en el piso
PARTES = dict(cabeza=('Head', [((0, 1.70, .055), (0, 1.83, .035), .120)]), cuernos=('Head', [((s * .11, 1.86, .05), (s * .185, 1.90, .05), .025) for s in (1, -1)] + [((s * .185, 1.90, .05), (s * .18, 2.01, .06), .020) for s in (1, -1)]), barba=('Head', [((0, 1.64, .150), (0, 1.45, .215), .050)]), pecho=('spine_03', [((-.11, 1.40, .01), (.11, 1.40, .01), .175)]),
              panza=('spine_01', [((-.05, 1.10, .035), (.05, 1.10, .035), .200)]), cadera=('pelvis', [((-.09, .95, -.01), (.09, .95, -.01), .165)]), muslo_l=('thigh_l', 'calf_l', .100), muslo_r=('thigh_r', 'calf_r', .100), canilla_l=('calf_l', 'foot_l', .070), canilla_r=('calf_r', 'foot_r', .070))       # el cuerpo en cápsulas (m, de pie), para que el hacha no lo atraviese
def capsulas(p, T, R):
    """Las cápsulas del cuerpo en cada cuadro: [(parte, a, b, radio)]."""
    T0, Q0 = p.esq.mundo(); R0 = qmat(Q0); ix = p.esq.i; O = []
    for k, q in PARTES.items():
        if isinstance(q[1], str): O.append((k, T[:, ix[q[0]]], T[:, ix[q[1]]], q[2])); continue
        i = ix[q[0]]; lo = lambda x: T[:, i] + np.einsum('fij,j->fi', R[:, i] @ R0[i].T, np.array(x, float) - T0[i]); O += [(k, lo(a), lo(b), r) for a, b, r in q[1]]
    return O
def saca(P, a, b, r):
    """De los puntos `P` (cuadros, puntos, 3) el que más se mete en la cápsula: cuánto falta para que salga y hacia dónde."""
    ab = (b - a)[:, None]; t = np.clip(((P - a[:, None]) * ab).sum(-1) / np.maximum((ab * ab).sum(-1), 1e-9), 0, 1); v = P - a[:, None] - ab * t[..., None]; l = np.linalg.norm(v, axis=-1); i = l.argmin(1); f = np.arange(len(P)); return r - l[f, i], v[f, i] / np.maximum(l[f, i], 1e-6)[:, None]
def gy(g, *V):
    """Lo mismo, girado `g` grados hacia su izquierda: para decir una postura como si mirara al frente."""
    c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); o = [(v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c) for v in V]; return o[0] if len(o) == 1 else tuple(o)
def en(u, g, va=1): """El hacha en el plano de `u`, a `g` grados del frente, yendo para arriba (`va` 1) o para abajo (-1): hacia dónde el hierro y hacia dónde el filo."""; return filo(u, g), filo(u, g + 90 * va)
SUBE, CAE, ANCHO = (.56, .83, 0), (.03, 1, 0), (-1, .05, 0)                                            # los planos de los tres: de la pierna derecha al hombro izquierdo, a plomo, y acostado hacia su derecha
PB = dict(l=(.205, .165, 18), r=(-.240, -.185, -46)); LA = (.170, .400, 6); RA = (-.335, -.285, -128)  # los pies de la guardia (los mismos de `GUARDIAS`), el izquierdo adelantado, y el derecho cuando queda de espaldas
GC = dict(x=-.012, y=-.100, z=-.010, cad=-17, tor=-5, inc=16, lad=0)
GH = ((-.240, 1.000, .270), (-.930, -.335, .120), (.10, -.55, .83)); G1, G2 = .270, -.150             # la guardia: el mango cruzado por delante, la barba encima; la derecha subida por el mango y la izquierda en el pomo
ALCANZA = .682                                                                                         # del hombro al medio del puño, con el brazo casi estirado (m)
class Hachazo(Filo):
    """Un movimiento con el hacha. `cuerpo`: las curvas (x, y, z de la cadera; cad, tor, inc, lad; cab, alz). Puede quedar de espaldas: todo se dobla en su marco y la cadera gira al final."""
    def __init__(s, Z, D, fps=40, bucle=False): super().__init__(Z, D, fps, bucle); s.m.aire = 1.3; s.hunde = None
    def cuerpo(s, pies=None, mira=0.0, sigue=.94, base=None, tope=70, polo=None, **q):
        m, e = s.m, s.e; c = lambda k, v=0.0: cur(m.t, q[k]) if k in q else np.full(m.n, v); ca, to, inc, lad = c('cad'), c('tor'), c('inc'), c('lad'); mi = cur(m.t, mira) if isinstance(mira, list) else mira; rel = mi - sigue * (ca + to) + c('cab'); rel = tope * np.tanh(rel / tope)
        m.corre(c('x') * e, c('y') * e, c('z') * e); m.dobla(1, x=.80 * inc, y=to, z=.65 * lad, reparte=(.26, .34, .40)); m.cabeza(rel, .66 * inc + c('alz'), -.55 * lad); m.gira('pelvis', X_, .20 * inc); m.gira('pelvis', Z_, -.35 * lad); m.gira('pelvis', Y_, ca)
        B = base or PB; P = {l: [(0, *B[l])] for l in 'lr'}; P.update(pies or {}); k_ = lambda L: [(k[0], k[1] * e, k[2] * e, *k[3:]) for k in L]; po = {}
        for l, x in (('l', .26), ('r', -.26)): a = np.radians(.75 * ca); po[l] = np.stack([x * np.cos(a) + np.sin(a), 0 * a, -x * np.sin(a) + np.cos(a)], 1)
        po.update({l: np.broadcast_to(cur(m.t, v) if isinstance(v[0], tuple) else np.asarray(v, float), (m.n, 3)) for l, v in (polo or {}).items()}); m.pisa_en(l=k_(P['l']), r=k_(P['r']), polo=po); s.ca, s.to = ca, to; return s
    def hacha(s, K, codo=(-.75, -.40, -.50), corta=1.0, corre=0.0, dos=0.0, zurda=None, codo_l=(.85, -.35, -.30), iz=G2, clava=(), piso=.014, aprieta=0.0, rota=0.0, flojo=8.0, roza=(), aire=.022):
        """Claves (segundo, dónde el puño derecho, hacia dónde el hierro, hacia dónde el filo). `corre`: cuánto subió la derecha por el mango (m). `dos`: cuánto agarra la izquierda (0 a 1), en `iz` del mango. `zurda`: por dónde va cuando está suelta. `clava`: [(desde, hasta, lugar del pico)].
        `piso`: lo más abajo que puede ir el hierro (m; una curva para clavarlo). Mientras va rápido, el filo es el camino de la hoja."""
        m = s.m; t = m.t; C = lambda v: cur(t, v) if isinstance(v, list) else np.broadcast_to(np.asarray(v, float), (m.n,)); P = s.lugar([(k[0], k[1], *k[4:]) for k in K], rota); d = u_(cur(t, [(k[0], u_(n3(*k[2]))) for k in K])); z = cur(t, [(k[0], u_(n3(*k[3]) - u_(n3(*k[2])) * (u_(n3(*k[2])) @ n3(*k[3])))) for k in K]); z = u_(z - d * (d * z).sum(1)[:, None]); sb = C(corre)
        v = np.gradient(P + d * (.70 - _1(sb)), axis=0) * m.fps; v = v - d * (v * d).sum(1)[:, None]; r = np.linalg.norm(v, axis=1); w = sm(2.0, 4.6, r) * corta; v = u_(v + 1e-9); v = v * np.where((v * z).sum(1) < 0, -1.0, 1.0)[:, None]
        for _ in range(2): w = np.convolve(np.pad(w, 1, 'edge'), [.25, .5, .25], 'valid')
        z = u_(z * (1 - w)[:, None] + v * w[:, None]); z = u_(z - d * (d * z).sum(1)[:, None]); pi = C(piso)
        for a, b, tip, *q in clava: w = _1(onda(t, (a - (q[0] if q else .10), 0), (a, 1), (b, 1), (b + (q[1] if len(q) > 1 else .14), 0))); P = P * (1 - w) + (n3(*tip) * s.e - d * (PICO[1] - _1(sb)) - z * PICO[2]) * w
        TS = m.mundo()[0]; lib = 1 - np.max([onda(t, (a - .08, 0), (a, 1), (b, 1), (b + .08, 0)) for a, b, *_q in clava], 0) if clava else np.ones(m.n); hom = [(TS[:, m.e.i['upperarm_r']], 0 * sb, lib), (TS[:, m.e.i['upperarm_l']], C(iz) - sb, lib * np.clip(C(dos), 0, 1) ** 2)]
        MA = np.linspace(-.215, .90, 24); cap = [q for q in capsulas(s.p, *(lambda T, Q: (T, qmat(Q)))(*m.mundo())) if q[0] not in roza]
        for _ in range(7):                                                                             # (nada atraviesa: el hacha entera se corre lo justo para pasar por afuera de él, entrando y saliendo de a poco)
            pts = np.stack([P + d * _1(y - sb) for y in MA] + [P + d * _1(y - sb) + z * h_ for y in (.47, .68, .88) for h_ in (.09, .21)], 1); co_ = np.zeros_like(P)
            for _k, a, b, r_ in cap: q, nn = saca(pts, a, b, r_ + aire); co_ = np.where(_1(q) > np.linalg.norm(co_, axis=1)[:, None], nn * _1(np.maximum(q, 0)), co_)
            for _ in range(2): l_ = np.linalg.norm(co_, axis=1); sv = np.stack([np.convolve(np.pad(co_[:, j], 1, 'edge'), [.25, .5, .25], 'valid') for j in range(3)], 1); co_ = np.where(_1(np.linalg.norm(sv, axis=1)) > _1(l_), sv, co_ * .7 + sv * .3)
            P = P + co_
            for S_, off, w_ in hom:                                                                    # (y las dos manos tienen que llegar: si no, el hacha se arrima)
                v_ = P + d * _1(off) - S_; l_ = np.linalg.norm(v_, axis=1); g_ = np.maximum(0, l_ - ALCANZA) * w_; g_ = np.maximum(g_, np.convolve(np.pad(g_, 1, 'edge'), [.25, .5, .25], 'valid')); P = P - v_ / np.maximum(l_, 1e-6)[:, None] * _1(g_)
        bajo = lambda P: np.min([P[:, 1] + d[:, 1] * (y - sb) + z[:, 1] * zz for _, y, zz in PUNTAS], 0); al = np.maximum(0, pi - bajo(P)); 
        for _ in range(3): al = np.maximum(al, np.convolve(np.pad(al, 1, 'edge'), [.25, .5, .25], 'valid'))
        P = P + at(0 * al, al, 0 * al); s.P, s.d, s.z, s.sb = P, d, z, sb; s.A = P - d * _1(sb); co, cl = (np.broadcast_to(cur(t, c) if isinstance(c[0], tuple) else np.asarray(c, float), (m.n, 3)) for c in (codo, codo_l))
        suelto(m, 'l', s.lugar(zurda, rota) if zurda else s.Z.con(m, (.462, .815, .060), 'spine_03'), cl, np.broadcast_to(np.asarray(flojo, float), (m.n,)), dobla=.14); s.Z.hacha(m, P, d, z, co, aprieta); wl = np.clip(C(dos), 0, 1)
        T, Q = m.mundo(); i = m.e.i['arma']; pa = m.e.p[i]; Pv = T[:, pa] + qrot(Q[:, pa], np.broadcast_to(m.e.t[i], (m.n, 3))); fr = np.linalg.norm(Pv - P, axis=1); s.A = Pv - d * _1(sb); fl = np.zeros(m.n)      # (donde de verdad llegó el puño: de ahí salen el hacha y la otra mano)
        if np.any(wl > 0): L_ = s.A + d * _1(C(iz)); s.Z.puno(m, 'l', L_, d, z, cl, wl); T, Q = m.mundo(); h_ = m.e.i['hand_l']; fl = np.linalg.norm(T[:, h_] + qrot(Q[:, h_], np.broadcast_to(m.e.t[i] * n3(-1, 1, 1), (m.n, 3))) - L_, axis=1) * (wl > .99)
        s.falta = (float(fr.max() * 100), float(t[fr.argmax()]), float(fl.max() * 100), float(t[fl.argmax()]))
        if np.any(np.abs(sb) > 1e-4): m.pon('arma', s.A, np.broadcast_to(s.Z.giro(d, z), (m.n, 4)))
        return s
    def listo(s, n, **ev):
        q = getattr(s, 'falta', None)
        if q and max(q[0], q[2]) > 2.5: print(f'      {n}: no llega la derecha {q[0]:.1f} cm ({q[1]:.2f} s), la izquierda {q[2]:.1f} ({q[3]:.2f} s)')
        return s.m.listo(n, **ev)
    def cara(s, *parpados, boca=None, entorna=0.0, ojos=(0.0, 0.0)):
        m = s.m; c = lambda v: cur(m.t, v) if isinstance(v, list) else v; s.Z.ojos(m, c(ojos[0]), c(ojos[1])); s.Z.parpadea(m, *parpados, entorna=c(entorna)); s.Z.boca(m, c(boca) if boca is not None else 0.0); return s
def dos(R, L): """Dicho con las dos manos: dónde la derecha y dónde la izquierda. El hierro va de la izquierda a la derecha."""; return R, tuple(u_(n3(*R) - n3(*L)))
def K_(q, **mas): """Las curvas del cuerpo: arrancan en la postura `q` y siguen por sus claves."""; return {k: [(0, q.get(k, 0)), *mas.get(k, [])] for k in {**q, **mas}}
def mezcla(a, **b): return {**a, **b}
# ---------------------------------------------------------------- dónde queda cada golpe: ahí empieza el que sigue
F1 = dict(x=.030, y=-.070, z=.125, cad=28, tor=26, inc=4, lad=6); H1 = ((.215, 1.385, .190), *en(SUBE, 122))                     # arriba, en el hombro izquierdo
F2 = dict(x=.000, y=-.250, z=.165, cad=2, tor=4, inc=45, lad=0); H2_ = ((.000, .930, .420), *en(CAE, -46, -1)); CLAVO = (.000, -.055, .985)      # doblado entero, la hoja metida en el piso
F3 = dict(x=-.040, y=-.135, z=-.030, cad=-82, tor=-40, inc=21, lad=0); H3 = gy(-122, (-.205, .880, .350), (-.34, -.77, .54), (.55, -.62, -.55))    # de espaldas, el hierro en el piso delante de él
VUELVE = lambda D: [(D, *GH)]
def cadena(Z, quiero):
    O = []
    def sube(n, sigue):
        a = .09 if sigue else 0.0; h = .34 + a; D = 1.30 + a; q = F3 if sigue else GC; f = Hachazo(Z, D); tl = D - .46                                  # (`tl`: desde cuándo vuelve, si no sigue nadie)
        C = lambda k, *m_: [(0, q[k]), *[(s_ + a, v) for s_, v in m_], (.60 + a, F1[k]), (tl, F1[k]), (D, GC[k])]; b1 = f.bola(PB['r'], -18); b2 = f.bola(PB['r'], -10)
        pl = [(0, *PB['l']), (.06, *PB['l']), (.235, *LA), (tl + .10, *LA), (D - .06, *PB['l'])] if not sigue else [(0, *f.bola(LA, -62), 0, 26), (.10, *f.bola(LA, -40), 0, 24), (.20, .165, .330, -4, .030, 16), (h - .085, *LA), (tl + .10, *LA), (D - .06, *PB['l'])]
        pr = [(0, *PB['r']), (.16, *PB['r']), (h, *b1, 0, 34), (h + .15, *b2, 0, 46), (tl, *b2, 0, 40), (tl + .22, *PB['r']), (D, *PB['r'])] if not sigue else [(0, *RA), (.07, *RA, 0, 6), (.235, *PB['r']), (h - .06, *PB['r'], 0, 8), (h + .03, *b1, 0, 36), (h + .16, *b2, 0, 46), (tl, *b2, 0, 40), (tl + .22, *PB['r']), (D, *PB['r'])]
        f.cuerpo(dict(l=pl, r=pr), x=C('x', (.15, -.050), (.31, .002), (.45, .030)), y=C('y', (.07, -.130), (.17, -.190), (.34, -.125), (.46, -.060)), z=C('z', (.14, -.055), (.28, .060), (.42, .130)), cad=C('cad', *([(.13, -44)] if sigue else [(.13, -40)]), (.27, -8), (.36, 14), (.48, 29)), tor=C('tor', (.16, -26), (.30, -8), (.40, 14), (.52, 28)), inc=C('inc', (.15, 27), (.30, 19), (.44, 2)), lad=C('lad', (.16, -12), (.32, -2), (.47, 8)), alz=[(0, 0), (h, 2), (h + .14, 4), (tl, 2), (D, 0)])
        ca = [(.165 + a, (-.450, .800, -.075), (-.30, -.76, -.58), (.50, -.55, .66)), (.235 + a, (-.410, .830, .140), (-.47, -.84, -.20), (.45, -.45, .76)), (.285 + a, (-.285, .930, .330), *en(SUBE, -58)), (h, (-.090, 1.085, .440), *en(SUBE, -6)), (.385 + a, (.085, 1.250, .405), *en(SUBE, 46)), (.45 + a, (.190, 1.370, .255), *en(SUBE, 96)), (.56 + a, (.220, 1.395, .180), *en(SUBE, 124)), (tl, *H1)]
        vu = [(tl + .16, (.050, 1.260, .300), (.10, .95, .28), (.05, -.38, .92)), (tl + .30, (-.190, 1.060, .310), (-.85, .28, .30), (.10, -.65, .75)), (D, *GH)]
        ini = [(0, *GH), (.085, (-.365, .880, .130), (-.56, -.80, -.06), (.35, -.30, .88))] if not sigue else [(0, *H3), (.085, gy(-96, (-.300, .855, .270)), gy(-96, (-.50, -.76, .42)), gy(-96, (.60, -.66, .45))), (.165, gy(-62, (-.395, .815, .120)), gy(-62, (-.60, -.76, .22)), gy(-62, (.70, -.45, .55)))]
        f.hacha(ini + ca[(1 if sigue else 0) * 0:] + vu, codo=[(0, (-.75, -.40, -.50) if not sigue else gy(-122, (-.85, -.25, -.35))), (.20 + a, (-.80, -.10, -.60)), (h, (-.75, -.55, -.25)), (.5 + a, (-.60, -.75, .20)), (tl, (-.60, -.75, .20)), (D, (-.75, -.40, -.50))], corre=[(0, G1 if not sigue else 0), (.11, 0), (tl, 0), (tl + .30, G1), (D, G1)] if not sigue else [(0, 0), (tl, 0), (tl + .30, G1), (D, G1)],
                dos=[(0, 1 if not sigue else 0), (.05, 1 if not sigue else 0), (.13, 0), (.40 + a, 0), (.52 + a, 1), (D, 1)], zurda=[(0, (.140, 1.130, .270) if not sigue else gy(-122, (.420, .930, .160))), (.16 + a, (.395, 1.130, .300)), (h, (.470, 1.000, -.130)), (.43 + a, (.400, 1.220, -.020)), (.53 + a, (.290, 1.300, .150)), (D, (.140, 1.130, .270))], codo_l=[(0, (.85, -.35, -.30)), (h, (.80, .05, -.60)), (.52 + a, (.95, -.30, .10)), (tl, (.95, -.30, .10)), (D, (.85, -.35, -.30))])
        f.cara(h + .30, boca=[(0, 0), (.16 + a, 3), (h, 15), (h + .24, 3), (D, 0)], entorna=[(0, .05), (h, .40), (h + .2, 0), (D, 0)]); O.append(f.listo(n, golpe=h, raspa=round(.10 + a * .3, 3), recibe=round(.52 + a, 3)))
    def cae(n, sigue):
        a = 0.0 if sigue else .06; h = .43 + a; D = 1.52 + a; q = F1 if sigue else GC; f = Hachazo(Z, D); tc = h + .085; tl = h + .52                # (`tc`: la hoja entra en el piso. `tl`: la arranca, si no sigue nadie)
        C = lambda k, *m_: [(0, q[k]), *[(s_ + a, v) for s_, v in m_], (tc + .05, F2[k]), (tl - .06, F2[k])]; b2 = f.bola(PB['r'], -10)
        pl = [(0, *(LA if sigue else PB['l'])), (.10 + a, *(LA if sigue else PB['l'])), (.19 + a, .165, .330, 2, .060, 10), (h - .055, *LA), (tl + .22, *LA), (D - .06, *PB['l'])]; pr = [(0, *(b2 if sigue else PB['r']), 0, 46 if sigue else 0), (.14 + a, *PB['r'], 0, 4), (.25 + a, *PB['r']), (h, *PB['r'], 0, 20), (tc + .05, *PB['r'], 0, 30), (tl, *PB['r'], 0, 30), (tl + .16, *PB['r'], 0, 0), (D, *PB['r'])]
        f.cuerpo(dict(l=pl, r=pr), x=C('x', (.20, -.010), (.40, .002)) + [(D, GC['x'])], y=C('y', (.11, -.100), (.25, -.020), (.40, -.120)) + [(tl + .04, -.275), (tl + .20, -.150), (D, GC['y'])], z=C('z', (.12, .050), (.24, .030), (.39, .110)) + [(tl + .03, .140), (tl + .15, .000), (tl + .26, -.035), (D, GC['z'])], cad=C('cad', (.20, -2), (.40, 2)) + [(tl + .10, -6), (D, GC['cad'])], tor=C('tor', (.20, 2), (.42, 3)) + [(tl + .10, -4), (D, GC['tor'])], inc=C('inc', (.12, 0), (.245, -13), (.40, 18)) + [(tl + .07, 50), (tl + .24, 20), (D, GC['inc'])], lad=C('lad', (.20, 0)) + [(D, 0)], alz=[(0, 0), (.25 + a, 4), (h, 4), (tc + .05, 14), (tl, 10), (D, 0)])
        ca = [(.115 + a, (.060, 1.650, .140), (.26, .62, -.74), (.10, .74, .66)), (.235 + a, (-.020, 1.850, .060), *en(CAE, 165, -1)), (.310 + a, (-.020, 1.835, .200), *en(CAE, 112, -1)), (.375 + a, (-.020, 1.590, .385), *en(CAE, 62, -1)), (h, (-.010, 1.270, .500), *en(CAE, 10, -1)), (h + .045, (0, 1.050, .490), *en(CAE, -22, -1)), (tc, *H2_), (tl - .03, *H2_)]
        vu = [(tl + .06, (-.020, .990, .400), filo(CAE, -42), filo(CAE, -132)), (tl + .17, (-.080, 1.040, .360), (-.56, -.34, .74), (.1, -.92, -.33)), (tl + .32, (-.170, 1.030, .385), (-.84, -.30, .45), (.15, -.88, .40)), (D, *GH)]
        ini = [(0, *H1)] if sigue else [(0, *GH), (.08, (-.140, 1.330, .340), (-.60, .70, .40), (.2, -.35, .91))]
        f.hacha(ini + ca + vu, codo=[(0, (-.60, -.75, .20) if sigue else (-.75, -.40, -.50)), (.24 + a, (-.90, .25, .25)), (h, (-.80, -.50, -.10)), (tl, (-.85, -.30, -.25)), (D, (-.75, -.40, -.50))], codo_l=[(0, (.95, -.30, .10)), (.24 + a, (.90, .25, .25)), (h, (.80, -.50, -.10)), (tl, (.85, -.30, -.25)), (D, (.85, -.35, -.30))], corre=[(0, 0 if sigue else G1), (.12 + a, .14), (.27 + a, .06), (h, .04), (tc, .02), (tl, .02), (tl + .30, G1), (D, G1)], dos=1.0,
                clava=[(tc, tl + .035, CLAVO, .035, .07)], piso=[(0, .014), (h + .02, .014), (tc, -.075), (tl + .03, -.075), (tl + .10, .014), (D, .014)], aprieta=onda(f.m.t, (tl - .05, 0), (tl + .04, 1), (tl + .2, 0)))
        f.cara(h + .42, boca=[(0, 2), (.24 + a, 5), (h, 22), (tc + .16, 6), (tl - .02, 3), (tl + .06, 12), (tl + .2, 2), (D, 0)], entorna=[(0, 0), (.24 + a, .1), (tc, .75), (tc + .2, .25), (tl + .05, .6), (D, 0)]); O.append(f.listo(n, golpe=h, clava=round(tc, 3), arranca=round(tl + .04, 3)))
    def reves(n, sigue):
        a = .13 if sigue else .05; h = .31 + a; D = 1.40 + a; q = F2 if sigue else GC; f = Hachazo(Z, D); tl = D - .56
        C = lambda k, *m_: [(0, q[k]), *([(.045, {'y': -.268, 'z': .150, 'inc': 49}.get(k, q[k]))] if sigue else []), *[(s_ + a, v) for s_, v in m_], (h + .25, F3[k]), (tl, F3[k])]; l1 = f.bola(LA, 20); l2 = f.bola(LA, -62)
        pl = [(0, *(LA if sigue else PB['l'])), (.06 + a, *(LA if sigue else PB['l'])), (.17 + a, *LA, 0, 3), (h, *f.bola(LA, -18), 0, 20), (h + .10, *l2, 0, 32), (h + .25, *l2, 0, 26), (tl, *l2, 0, 26), (tl + .22, .190, .290, -10, 0, 10), (D - .08, *PB['l'])]
        pr = [(0, *PB['r'], 0, 30 if sigue else 0), (.07 + a, *PB['r'], 0, 12), (.20 + a, *PB['r'], 0, 22), (h + .02, *f.bola(PB['r'], -70), 0, 20), (h + .17, *RA), (tl + .06, *RA), (tl + .30, *PB['r']), (D, *PB['r'])]
        f.cuerpo(dict(l=pl, r=pr), x=C('x', (.10, .050), (.28, .010), (.42, -.030)) + [(D, GC['x'])], y=C('y', (.10, -.150), (.20, -.135), (.31, -.165), (.44, -.150)) + [(tl + .20, -.125), (D, GC['y'])], z=C('z', (.06, .030), (.20, .060), (.34, .075)) + [(D, GC['z'])], cad=C('cad', (.14, 30), (.25, 8), (.33, -26), (.45, -70)) + [(tl + .10, -78), (D, GC['cad'])], tor=C('tor', (.16, 34), (.27, 16), (.35, -10), (.48, -34)) + [(tl + .14, -32), (D, GC['tor'])], inc=C('inc', (.09, 22), (.22, 15), (.34, 12)) + [(D, GC['inc'])], lad=C('lad', (.15, 8), (.32, -5)) + [(D, 0)], alz=[(0, 14 if sigue else 0), (.15 + a, 2), (h, 0), (tl, 6), (D, 0)])
        ca = [(.085 + a, (.175, 1.000, .300), (.72, -.22, .66), (.50, -.45, -.74)), (.175 + a, (.285, 1.080, .100), filo(ANCHO, -122), filo(ANCHO, -32)), (.235 + a, (.180, 1.090, .290), *en(ANCHO, -78)), (.275 + a, (.050, 1.090, .385), *en(ANCHO, -40)), (h, (-.120, 1.090, .400), *en(ANCHO, 0)), (h + .045, (-.290, 1.070, .300), *en(ANCHO, 46)), (h + .095, (-.370, 1.040, .080), *en(ANCHO, 92)), (h + .165, (-.280, .960, -.170), filo((-1, -.25, 0), 132), (.6, -.55, -.55)), (h + .26, *H3[:2], gy(-122, (-.6, -.55, -.5))), (h + .34, *H3[:2], gy(-122, (.02, -.60, -.80))), (h + .43, *H3), (tl, *H3)]
        vu = [(tl + .18, gy(-84, (-.270, .900, .260)), gy(-84, (-.70, -.62, .36)), gy(-84, (.30, -.62, -.1))), (tl + .36, gy(-44, (-.300, .920, .330)), gy(-44, (-.85, -.45, .28)), gy(-44, (.1, -.62, .6))), (D, *GH)]; ini = [(0, *H2_), (.05, (.000, .955, .430), filo(CAE, -44), filo(CAE, -134)), (.115, (.050, .965, .330), (.18, -.50, .85), (.2, -.85, -.5))] if sigue else [(0, *GH), (.08, (-.060, 1.080, .390), (-.30, -.15, .94), (.5, -.75, 0))]
        f.hacha(ini + ca + vu, codo=[(0, (-.85, -.30, -.25)), (.17 + a, (-.55, -.65, .45)), (h, (-.80, -.45, -.20)), (h + .10, (-.55, -.35, -.75)), (h + .26, gy(-122, (-.85, -.25, -.35))), (tl, gy(-122, (-.85, -.25, -.35))), (tl + .30, gy(-50, (-.80, -.35, -.45))), (D, (-.75, -.40, -.50))], codo_l=[(0, (.85, -.30, -.25)), (.17 + a, (.90, -.20, -.35)), (h, (.80, -.50, -.20)), (h + .2, gy(-110, (.85, -.1, -.5))), (tl, gy(-110, (.85, -.1, -.5))), (D, (.85, -.35, -.30))], corre=[(0, .02 if sigue else G1), (.15 + a, 0), (tl, 0), (tl + .34, G1), (D, G1)], dos=[(0, 1), (h - .03, 1), (h + .05, 0), (tl + .10, 0), (tl + .36, 1), (D, 1)], iz=[(0, G2), (.17 + a, -.135), (D, G2)],
                zurda=[(0, (.14, 1.13, .27)), (h, (.060, 1.090, .360)), (h + .11, (.400, 1.060, .150)), (h + .26, gy(-122, (.430, .960, .110))), (tl, gy(-122, (.430, .930, .150))), (tl + .30, gy(-50, (.240, 1.080, .280))), (D, (.140, 1.130, .270))], clava=[(-.1, .060, CLAVO, .01, .05)] if sigue else [], piso=[(0, -.075 if sigue else .014), (.055, -.075 if sigue else .014), (.12, .014), (D, .014)], aprieta=onda(f.m.t, (0, .4), (.05, 1), (.2, 0)))
        f.cara(h + .34, boca=[(0, 4), (.05, 12 if sigue else 3), (.16 + a, 3), (h, 17), (h + .25, 4), (D, 0)], entorna=[(0, .3), (.05, .6 if sigue else 0), (.2 + a, 0), (h, .35), (h + .2, 0), (D, 0)]); O.append(f.listo(n, golpe=h, **({'arranca': .065} if sigue else {}), raspa=round(h + .26, 3)))
    def lena(n, zu):
        """El leñador: la derecha arriba del mango, casi en el hierro. `zu`: el que baja de su izquierda."""
        D, h, k = .62, .215, -1 if zu else 1; U = (-.60 * k, .80, 0); W = (.60 * k, .80, 0); f = Hachazo(Z, D, 48); q = dict(x=-.006, y=-.125, z=.030, cad=-8, tor=0, inc=22, lad=0); C = lambda c_, *m_: [(0, q[c_] - (m_[-1][1] if m_ else 0) * (1 if c_ in ('cad', 'tor', 'lad', 'x') else 0)), *[(s_, q[c_] + v) for s_, v in m_], (D, q[c_] + (m_[-1][1] if m_ else 0))]
        pl, pr = (.200, .245, 12), (-.235, -.165, -40); f.cuerpo(dict(l=[(0, *pl, 0, 6 if zu else 0), (.10, *pl), (h, *pl, 0, 0 if not zu else 10), (D, *pl, 0, 0)], r=[(0, *pr, 0, 12), (.11, *pr, 0, 2), (h, *pr, 0, 22 if not zu else 4), (D, *pr, 0, 12)]), x=C('x', (.11, -.022 * k), (.24, .020 * k)), y=C('y', (.11, .035), (h + .02, -.040), (.36, 0)), z=C('z', (.11, -.020), (h + .01, .040), (.38, 0)), cad=C('cad', (.10, -13 * k), (h + .03, 12 * k)), tor=C('tor', (.12, -17 * k), (h + .05, 15 * k)), inc=C('inc', (.11, -7), (h + .03, 9), (.42, 0)), lad=C('lad', (.11, -5 * k), (h + .04, 5 * k)), alz=[(0, 0), (D, 0)])
        izq = [((.070, .970, .410), (.320, .920, .100)), ((.155, 1.150, .320), (.260, .980, .150)), ((.120, 1.370, .200), (.190, 1.030, .240)), ((.080, 1.300, .350), (.150, .980, .260)), ((-.045, 1.070, .440), (.090, .910, .280)), ((-.260, .950, .270), (.050, .900, .280))]; der = [((-.260, .950, .270), (.050, .900, .280)), ((-.330, 1.060, .220), (.000, .960, .275)), ((-.320, 1.380, .080), (-.040, 1.110, .300)), ((-.240, 1.330, .290), (.100, 1.010, .290)), ((-.045, 1.080, .430), (.220, .930, .240)), ((.070, .970, .410), (.320, .920, .100))]; J = izq if zu else der
        f.hacha([(t_, *dos(*q_), zf) for t_, q_, zf in zip((0, .055, .115, .155, h, .33), J, ((0, -1, 0), (.2 * k, .9, .3), (-.1 * k, .5, .85), (0, -.3, .95), (.15 * k, -.95, .3), (0, -1, 0)))] + [(D, *dos(*J[-1]), (0, -1, 0))], codo=[(0, (-.85, -.35, -.30)), (.11, (-.90, .05, -.20) if not zu else (-.60, -.65, .25)), (h, (-.85, -.40, -.20)), (D, (-.85, -.35, -.30))], codo_l=(.85, -.35, -.30), corre=.36, iz=-.125, dos=1.0)
        f.cara(boca=[(0, 3), (h, 12), (h + .2, 3), (D, 3)], entorna=[(0, .1), (h, .4), (D, .1)]); O.append(f.listo(n, golpe=h))
    for fn, n in ((sube, 'atacar_1'), (cae, 'atacar_2'), (reves, 'atacar_3')):
        for si in (False, True):
            if quiero(n + '_sigue' * si): fn(n + '_sigue' * si, si)
    for n, zu in (('rapido_1', False), ('rapido_2', True)):
        if quiero(n): lena(n, zu)
    return O
