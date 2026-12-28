"""El cabrío de las dunas (satiro, acto 2, 28 dic 2026): una bestia de pie. Patas de cabra de verdad (el corvejón atrás y alto, la pezuña partida), lomo y crines de pelo negro, y encima una máscara de cuero cosida que no se saca nunca:
nadie sabe si abajo hay cara. Los cuernos salen torcidos en tornillo, y al cuello lleva los dientes de los que alcanzó, ensartados.

    TMP3D=/tmp/w/acto3d/gente2 $PY satiro.py carne | armar | clips [clip,clip]

Usa los brazos y las rutas del salteador del páramo (bandido.py) con otras patas (cu.pies con el corvejón a su altura), y lo suyo propio: el topetazo, el salto, la escarbada, el balido y la carrera a brincos."""
import sys, os, math, pickle, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, f, QUITA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, cel, campo_de, curva, hondo, tapa, punto_mano, manto
import vendas as VE, gente as G, bandido as B
from momia import Lote, cue, J
from saqueador import remata, Molde, cuenta, guarda, falda as falda_, anillo
from vendas import n3, gf
D = f'{C.TMP}/satiro'; os.makedirs(D, exist_ok=True); B.KC = 1.32; ESC, KC, KM = 1.0, 1.32, 1.36; B.ESC = ESC; c3 = n3; SALE = f'{C.RAIZ}/acto1/cuerpos/satiro.c3d'; TAU = 2 * math.pi; ALTO = .335                    # el corvejón
_pies, _pisa = cu.pies, cu.pisa
cu.pisa = lambda m, base, P, polo=None, alto=.104, esc=.95: _pisa(m, base, P, polo, ALTO, esc)
cu.pies = lambda m, base, l=None, r=None, polo=None, alto=.104, esc=.95: _pies(m, base, l, r, polo, ALTO, esc)
_E = None
def esqueleto():
    """La guardia del salteador, más echado adelante, sobre dos patas de cabra."""
    global _E
    if _E is not None: return _E[0].copia(), _E[1]
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.04, lowerarm_l=1.08, upperarm_r=1.04, lowerarm_r=1.08, thigh_l=.92, thigh_r=.92))
    for l in 'lr': e.t[e.i[f'upperarm_{l}']] *= 1.10; i = base.i[f'foot_{l}']; e.t[e.i[f'ball_{l}']] = qrot(qinv(base.mundo()[1][i]), n3(0, -(ALTO - .055) * ESC, .118 * ESC))
    q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a); q = g('pelvis', cu.Y_, -26); q = g('pelvis', cu.X_, 14)
    for b, x, z, y in (('spine_01', 8, 1, 2), ('spine_02', 9, 2, 3), ('spine_03', 9, 1, 4), ('neck_01', 14, 0, 6), ('Head', -36, -3, 13), ('clavicle_l', 0, -7, -4), ('clavicle_r', 0, 5, 5)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = A('upperarm_r', (-.66, -.72, -.14)); q = A('lowerarm_r', (-.34, -.16, .92), 40); q = cu.orienta(e, q, 'hand_r', cu.empuna((-.60, .64, .48), (-.62, -.74, .21))); q = A('upperarm_l', (.58, -.72, .38)); q = A('lowerarm_l', (.02, .22, .97), 8); q = A('hand_l', (-.02, .36, .93)); q = cu.orienta(e, q, 'hand_l', B.punto_mano((.02, .10, .99), (-.10, .96, .10))); e.q = q; r = n3(0, -.075, -.050)
    for s, x, z, yaw, polo in (('l', .125, .165, 8, (.28, 0, 1)), ('r', -.180, -.225, -52, (-.66, 0, .8))): q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), n3(x, ALTO * ESC, z), polo, raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; _E = (e, base); return e.copia(), base
B.esqueleto = esqueleto
def carne_(): e, b = esqueleto(); return C.Carne(e, b, ESC)
def marco(c): return B.marco_cabeza(c)

# ---------------------------------------------------------------- las masas
def pelo(c, L, tag=9):
    """Mechones: [(de dónde, hacia dónde cae, largo, grueso)]."""
    for p, v, l, g in L: p, v = np.asarray(p, float), u_(v); c.tubo([p - v * .012, p + v * l * .5, p + v * l + n3(0, -.10 * l, 0)], [g, g * .78, g * .16], k=.010, tag=tag)
def patas(c):
    """El muslo de cabra, el corvejón atrás, la caña fina y la pezuña partida en dos."""
    m, w, e = c.m, c.w, c.e; r = np.random.default_rng(4); c.huevo(w('pelvis', (0, .940, -.030)), n3(.142, .105, .122) * e, c.giro_w('pelvis'), k=.05, tag=8)
    for s in (1, -1):
        R, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(m('thigh', (.020, .10, -.016), s), n3(.090, .125, .112) * e, R, k=.05, tag=8); c.cap(m('thigh', (.006, .06, 0), s), m('thigh', (0, 1, 0), s), .092 * e, .062 * e, k=.05, tag=8); c.huevo(m('thigh', (.004, .50, .030), s), n3(.066, .165, .066) * e, R, k=.04, tag=8)
        c.huevo(m('calf', (0, .02, .004), s), n3(.060, .062, .062) * e, A, k=.04, tag=8); c.huevo(m('calf', (0, .26, -.030), s), n3(.052, .130, .058) * e, A, k=.04, tag=8); c.cap(m('calf', (0, .05, 0), s), m('calf', (0, 1, 0), s), .055 * e, .030 * e, k=.035, tag=8)
        a, b = c.T[c.esq.i[c._b('foot', s)]], c.T[c.esq.i[c._b('ball', s)]]; F = c.giro_w('foot', s); ad, la = F[:, 2], F[:, 0]; d = u_(b - a); c.huevo(a - ad * .012 + n3(0, .010, 0), n3(.034, .042, .044) * e, F, k=.02, tag=8); c.tubo([a, a * .5 + b * .5, b], n3(.0290, .0235, .0290) * e, k=.012, tag=8); c.huevo(b, n3(.033, .030, .036) * e, F, k=.012, tag=8)
        for x in (1, -1): p = b + la * .021 * x * e; c.cap(p + ad * .012 + n3(0, -.012, 0), p + ad * .052 + la * .008 * x + n3(0, -.040, 0), .0205 * e, .0175 * e, k=.004, tag=6); c.cap(p + n3(0, -.030, 0) - ad * .006, p + ad * .040 + la * .006 * x + n3(0, -.043, 0), .0170 * e, .0160 * e, k=.004, tag=6)
        pelo(c, [(m('calf', (.020 * math.sin(t), y, -.046 - .010 * math.cos(t)), s), A @ n3(.25 * math.sin(t), 1.0, -.55), .085 + .035 * r.random(), .019) for y in (.10, .30, .50) for t in (-.8, 0, .8)] + [(m('thigh', (.045 + .02 * math.sin(t), y, -.060), s), R @ n3(.3, 1.0, -.5), .090, .022) for y in (.30, .62) for t in (-1, 1)] + [(a - ad * .030 + n3(0, .012, 0), n3(0, -1, 0) - ad * .65, .085, .018), (b - ad * .026, n3(0, -.9, 0) - ad * .5, .040, .015)])
def torso(c, g=1.0):
    """El pecho de hombre bruto, y del lomo para arriba, la crin."""
    w, m, e = c.w, c.m, c.e; F = lambda b, k=1.40: (c.giro_w(b) @ n3(0, 0, 1), k); R3 = c.giro_w('spine_03'); r = np.random.default_rng(7)
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .930, .142), ('spine_01', 1.070, .128), -.012), (('spine_01', 1.070, .128), ('spine_02', 1.200, .142), -.008), (('spine_02', 1.200, .142), ('spine_03', 1.350, .176), -.012), (('spine_03', 1.350, .176), ('spine_03', 1.445, .150), -.030)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e * g, r1 * e * g, k=.045, chata=F(b0), tag=5)
    c.huevo(w('spine_03', (0, 1.450, -.085)), n3(.165, .095, .092) * e, R3, k=.05, tag=8)               # la giba de pelo
    for s in (1, -1):
        c.huevo(w('spine_03', (.076, 1.345, .072), s), n3(.082, .054, .050) * e, R3, k=.026, tag=5); [c.huevo(w('spine_01', (.034, y, .100), s), n3(.030, .026, .022) * e, k=.016, tag=5) for y in (1.055, 1.115, 1.175)]; c.huevo(w('clavicle', (.158, 1.456, -.034), s), n3(.082, .060, .076) * e, c.giro_w('clavicle', s), k=.045, tag=5); c.cap(w('spine_03', (.110, 1.480, -.060), s), w('neck_01', (.034, 1.560, -.044), s), .050 * e, .046 * e, k=.04, tag=8); R, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s)
        c.huevo(m('upperarm', (.010, .07, 0), s), n3(.068, .096, .066) * e, R, k=.030, tag=5); c.cap(m('upperarm', (0, .04, 0), s), m('upperarm', (0, 1, 0), s), .053 * e, .043 * e, k=.02, tag=5); c.huevo(m('upperarm', (0, .52, .016), s), n3(.047, .095, .045) * e, R, k=.02, tag=5); c.huevo(m('lowerarm', (0, 0, -.006), s), n3(.045, .046, .046) * e, A, k=.018, tag=5); c.cap(m('lowerarm', (0, .06, 0), s), m('lowerarm', (0, 1.02, 0), s), .046 * e, .031 * e, k=.012, tag=5); c.huevo(m('lowerarm', (.004, .34, .004), s), n3(.050, .100, .046) * e, A, k=.02, tag=5)
        pelo(c, [(m('lowerarm', (.036, y, -.022), s), A @ n3(.5, 1, -.5), .070, .017) for y in (.05, .25, .45)] + [(m('upperarm', (.045 + .02 * k, .02 + .12 * k, -.03), s), n3(.5 * s, -1, -.5), .100, .022) for k in (0, 1, 2)] + [(w('spine_03', (x, 1.440 + .05 * (.15 - x) / .15, -.110 - .03 * (1 - x / .15)), s), R3 @ n3(.25 * s, -.75, -.65), .110 + .03 * r.random(), .024) for x in (.030, .080, .130)] + [(w('spine_03', (x, 1.350, -.150), s), R3 @ n3(.1 * s, -1, -.40), .100, .021) for x in (.022, .066)])
    h, R = marco(c); c.cap(w('spine_03', (0, 1.455, -.034)), h((0, -.050, -.020)), .078 * e, .066 * e, k=.030, tag=8)
def cabeza(c, roto=False):
    """La máscara: cuero crudo cosido por el medio del hocico, los huecos de los ojos y la boca atada. Afuera quedan las orejas, la barba y los cuernos."""
    h, R = marco(c); e = KC * c.e; H = lambda p, r, s=1, **k: c.huevo(h(p, s), n3(*r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.asarray(r, float) * e, **k)
    H((0, .036, -.020), (.078, .078, .096), k=.03, tag=0); H((0, .010, .040), (.062, .060, .062), k=.03, tag=0); T(((0, .010, .055), (0, -.022, .110), (0, -.054, .152)), (.052, .041, .034), k=.030, tag=0); H((0, -.066, .158), (.036, .026, .026), k=.016, tag=0); T(((0, -.040, .040), (0, -.074, .092), (0, -.092, .130)), (.044, .034, .026), k=.020, tag=0)
    for s in (1, -1):
        T(((.022, .044, .078), (.048, .046, .064), (.070, .030, .034)), (.014, .016, .012), s, k=.014, tag=0); H((.046, .016, .078), (.026, .019, .024), s, k=.006, op=QUITA, tag=3); H((.043, .016, .058), (.022, .017, .018), s, k=0, tag=4); T(((.018, -.052, .176), (.026, -.060, .168)), (.0075, .006), s, k=.004, op=QUITA, tag=3)
        T(((.070, .040, -.006), (.125, .034, -.024), (.176, .004, -.040)), (.020, .024, .006), s, k=.012, tag=8, chata=(R @ n3(0, .5, 1.0), 2.2))                                           # la oreja
        for i in range(4): a = -.6 + .4 * i; T(((.030 + .012 * i, -.086 - .002 * i, .110 - .028 * i), (.026 + .012 * i, -.130, .112 - .026 * i)), (.016, .005), s, k=.008, tag=9)
    T(((0, -.092, .128), (0, -.150, .136), (.006, -.205, .118)), (.026, .022, .005), k=.012, tag=9)      # la chiva
    T(((-.044, -.076, .150), (0, -.082, .190), (.044, -.076, .150)), .0055, k=.003, op=QUITA, tag=3)     # la boca, atada
    for i in range(9): t = i / 8; z = .070 + .100 * t; y = .074 - .100 * t - .030 * t * t
    [T(((-.012, .080 - .118 * t, .066 + .118 * t - .050 * (1 - t) * 0), (.012, .074 - .118 * t, .066 + .118 * t)), .0042, k=.002, tag=7) for t in np.linspace(.05, .95, 8)]                      # las puntadas
    T([(math.sin(a) * .083, .058 + .006 * math.cos(a), -.016 + math.cos(a) * .100) for a in np.linspace(0, TAU, 19)], .0085, k=.004, tag=7)                                               # la correa que la sostiene
    H((0, .078, -.050), (.062, .040, .062), k=.03, tag=8)
def linea_cuerno(s, largo=.46, abre=.30, vueltas=1.6, corta=1.0):
    """Un cuerno en tornillo (como el del markhor): sube, se abre y va dando vueltas."""
    q = np.linspace(0, corta, 26); a = q * vueltas * TAU * s; r = .030 * (1 - .55 * q); return np.stack([s * (.036 + abre * q ** 1.15) + r * np.cos(a), .092 + largo * q * (1 - .16 * q), -.030 - .16 * q + r * np.sin(a)], 1), q
def cuernos(c, grande=1.0, roto=True):
    h, R = marco(c); e = KC * c.e
    for s, co in ((1, 1.0), (-1, .62 if roto else 1.0)):
        P, q = linea_cuerno(s, .40 * grande, .27 * grande, 1.55, co); g = (.0290 * (1 - .82 * q) + .0050) * (1 + .13 * np.cos(q * 78)) * (1 + .12 * (grande - 1)); c.tubo([h(p) for p in P], g * e, k=.004, tag=1); c.huevo(h(P[0] + n3(0, -.006, .004)), n3(.036, .024, .036) * e, R, k=.012, tag=8)
        if co < 1: c.huevo(h(P[-1] + n3(-.008, .012, 0)), n3(.018, .014, .018) * e, R @ f.rot((0, 0, 1), .6), k=.003, op=QUITA, tag=2)
def manos(c):
    for s in (1, -1): C.mano(c, s, B.PUNO, KM, .6, una=.010, gordo=1.12, pulgar=B.PULGAR_P)
CARNES = dict(patas=(patas, 1), torso=(torso, 1), cabeza=(cabeza, .62), cuernos=(cuernos, .62), cuernos_g=(lambda c: cuernos(c, 1.32, False), .66), manos=(manos, .62))
def carne(h=.0042):
    O = {}
    for n, (fn, k) in CARNES.items(): c = carne_(); fn(c); V, N, T, tg = c.malla(h * k); O.update({f'V_{n}': V, f'N_{n}': N, f'T_{n}': T, f'g_{n}': np.round(tg[:, 0] if np.ndim(tg) > 1 else tg).astype(int)})
    np.savez(f'{D}/carne.npz', **O)

# ---------------------------------------------------------------- los colores y lo que lleva
PIEL, PIEL_C, PIEL_H = c3(.385, .248, .180), c3(.590, .415, .305), c3(.150, .085, .062); PELO = (c3(.150, .115, .100), c3(.335, .265, .225), c3(.048, .036, .036)); CUERO = (c3(.640, .455, .290), c3(.840, .665, .465), c3(.255, .150, .090)); COSIDO = c3(.120, .070, .050); CUERNO, CUERNO_C, CUERNO_H = c3(.330, .255, .190), c3(.800, .700, .530), c3(.130, .092, .070); HUESO, HUESO_H = c3(.910, .860, .735), c3(.470, .370, .260); CASCO_ = c3(.085, .068, .066); BRONCE, BRONCE_C, BRONCE_H = c3(.520, .345, .150), c3(.900, .690, .370), c3(.190, .115, .055); ORO = c3(.870, .620, .180); CAL_, OCRE = c3(.860, .820, .730), c3(.620, .240, .120); OJO = c3(1.0, .660, .140); CUERDA = c3(.640, .500, .320)
GRUPOS = {1: 'el jopes de bronce y la calavera de buey', 2: 'la maza de piedra y el puñal de cuerno', 3: 'los cuernos (uno partido)', 4: 'los cuernos grandes con sus aros de oro', 5: 'la pintura y los trofeos del viejo'}
VARIANTES = [dict(n='jopes', grupos=[1, 3], peso=5), dict(n='maza', grupos=[2, 3], peso=4), dict(n='viejo', grupos=[1, 4, 5], peso=0, talla=1.14)]
CAPS = [('thigh_l', 'calf_l', .100), ('calf_l', 'foot_l', .066), ('thigh_r', 'calf_r', .100), ('calf_r', 'foot_r', .066), ('pelvis', 'spine_02', .125), ('spine_02', 'neck_01', .135), ('upperarm_l', 'lowerarm_l', .060), ('upperarm_r', 'lowerarm_r', .060)]
zy = lambda q: (q[0][:, [2, 1, 0]], q[1][:, ::-1])                                                     # un contorno (x, y) de `extruye` puesto de filo hacia +Z
def jopes():
    """La espada de hoz de los reyes de antes: bronce viejo, el filo por afuera."""
    af = [(.014, .070), (.015, .250), (.046, .300), (.090, .360), (.116, .440), (.112, .535), (.078, .612), (.030, .655)]; ad = [(.020, .612), (.054, .560), (.068, .490), (.060, .420), (.032, .366), (-.004, .312), (-.015, .250), (-.014, .070)]; V, T = zy(C.extruye(af + ad, .015)); fi = np.zeros(len(V)); n = len(af) + len(ad); fi[[i for i in range(2, 8)] + [i + n for i in range(2, 8)]] = 1; K = mez(BRONCE, BRONCE_C * 1.05, fi); K = mez(K, c3(.200, .450, .370), sm(.05, .4, rn(V, 13, 501, 2)) * .5 * (1 - fi)); O = [(V, T, K, (.34, .85, 0, 0), 20)]; return O + B.mango(-.070, .066, .0150, .0190, .036, BRONCE)
def calavera_buey():
    """La calavera de un buey amarrada al antebrazo: el escudo. Z hacia afuera, la frente arriba."""
    k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.huevo((0, .075, .010), (.115, .095, .060), k=.02); k.tubo([(0, .040, .030), (0, -.080, .045), (0, -.190, .035)], [.090, .062, .046], k=.03, chata=((0, 0, 1.0), 1.5)); k.huevo((0, -.215, .030), (.052, .034, .030), k=.02)
    for s in (1, -1): k.huevo((.082 * s, .030, .052), (.034, .032, .030), k=.006, op=QUITA, tag=3); k.huevo((.024 * s, -.180, .072), (.013, .036, .022), k=.005, op=QUITA, tag=3); k.tubo([(.100 * s, .105, .0), (.185 * s, .130, -.004), (.250 * s, .185, .004), (.272 * s, .262, .020)], [.036, .031, .021, .005], k=.012, tag=1); k.tubo([(.075 * s, -.030, .040), (.060 * s, -.120, .050)], [.016, .012], k=.012)
    V, N, T, tg = k.malla(.0065); tg = np.round(tg[:, 0] if np.ndim(tg) > 1 else tg).astype(int); cv = hondo(V, N, T, 4); K = mez(HUESO, HUESO_H, sm(.48, .30, cv) * .8); K = mez(K, HUESO_H * .8, sm(.1, .6, rn(V, 13, 511, 3)) * .4); K = np.where((tg == 3)[:, None], c3(.050, .036, .032), K); K = np.where((tg == 1)[:, None], mez(CUERNO, CUERNO_C, sm(.12, .26, np.abs(V[:, 0]))), K); q = np.c_[K, tg == 3] * .03; V, T, _, a = C.reduce(V, T, 560, q); return [(V, T, a[:, :3] / .03, (.66, 0, .05, 0), 75)]
def maza():
    """Un hueso largo y en la punta una piedra de molino partida, amarrada con cuero."""
    P = curva([(0, -.130, 0), (.004, .10, .003), (0, .420, 0)], 9); V, _, T, _ = C.tubo_malla(P, [.0230, .0170, .0160, .0160, .0165, .0175, .0190, .0210, .0230], 7); O = [(V, T, mez(HUESO, HUESO_H, sm(.0, .5, rn(V, (40, 12, 40), 521, 2))), (.6, 0, .05, 0), 60)]; k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.caja((0, .440, .010), (.055, .072, .108), r=.026, k=0); k.caja((.05, .51, .11), (.04, .05, .04), R=f.rot((1, .4, 0), .7), r=.003, k=.004, op=QUITA); k.caja((-.05, .38, -.10), (.04, .05, .04), R=f.rot((.3, 1, .2), .8), r=.003, k=.004, op=QUITA); V, N, T, _ = k.malla(.0070); K = mez(c3(.400, .385, .380), c3(.660, .640, .610), sm(-.2, .5, rn(V, 17, 523, 3))); V, T, _, a = C.reduce(V, T, 190, K * .03); O.append((V, T, a / .03, (.88, 0, 0, 0), 34))
    for z in (-.034, .042): V, _, T, _ = C.tubo_malla([(.066 * math.cos(t), .440 + .083 * math.sin(t), z + .012 * math.cos(t)) for t in np.linspace(0, TAU, 13)], .0095, 4, punta=False); O.append((V, T, CUERO[0] * .75, (.7, 0, 0, 0), 60))
    return O
def punal(): P = curva([(0, .050, 0), (0, .150, .012), (0, .250, .045), (0, .330, .105)], 9); V, _, T, _ = C.tubo_malla(P, np.linspace(.0225, .0025, 9), 6); return [(V, T, mez(CUERNO, CUERNO_C, sm(.05, .3, V[:, 1])), (.5, 0, .05, 0), 60)] + B.mango(-.055, .052, .0140, .0165, 0, CUERNO)
def huesos():
    e0, base = esqueleto(); e = e0.copia(); c = carne_(); k = carne_(); patas(k); torso(k); cf = campo_de(k); Rp = c.giro_w('pelvis'); O = {}
    for n, p, v, l in (('a', c.w('pelvis', (.010, .985, .118)), Rp @ n3(0, -1, .55), .46), ('b', c.w('pelvis', (0, .985, -.135)), Rp @ n3(0, -1, -.6), .50)): O[n] = VE.suelta_tira(cf, p, v, l, .10, 21, off=.020, sigue=.55, s0=520 + ord(n))[5]; e.cadena(f'tela_{n}', 'pelvis', curva(O[n], 4))
    for s, l in ((1, 'l'), (-1, 'r')): o, A = B.puno(c, s); e.agrega(f'arma_{l}', f'hand_{l}', o, qnor(cu.qdem(A)))
    return e, c, cf, O
def armar():
    Z = np.load(f'{D}/carne.npz'); esq, c, cf, LI = huesos(); S = Lote(esq, c); i = esq.i; w, m = c.w, c.m; h, R = marco(c); e = KC * ESC; R3, Rp = c.giro_w('spine_03'), c.giro_w('pelvis'); de = lambda n: tuple(Z[f'{a}_{n}'] for a in 'VNTg'); pon = lambda O, o, A: C.junta_piezas(O, np.asarray(o, float), np.asarray(A, float)); X3 = np.eye(3)
    crin = lambda V, N, T, s0: (lambda q: q[0] * (1 + .26 * rn(V, (52, 11, 52), s0 + 7, 2))[:, None])(manto(V, N, T, *PELO, s0, 4, .75, .5))
    def cuero_(V, N, T, s0): K, n1, n2, cv = manto(V, N, T, PIEL, PIEL_C, PIEL_H, s0, 6, .65, .5); q = cel(V, 13, s0); return mez(K, PIEL_H * .7, sm(.09, .03, q[:, 1] - q[:, 0]) * .45), n1
    def fijo(V, **q_): M = np.zeros((len(V), S.nb)); [M.__setitem__((slice(None), i[k_]), v) for k_, v in q_.items()]; return M
    def cadera(V, M):
        """El muslo en la guardia va casi acostado: lo que está pegado a la cintura se queda con la pelvis (si no, al pararse se le estiraban dos alas)."""
        M = M.copy()
        for l in 'lr': a, b = J(c, f'thigh_{l}'), J(c, f'calf_{l}'); q_ = sm(-.02, .155, (V - a) @ u_(b - a) - .35 * np.maximum(0, V[:, 1] - a[1])); x = M[:, i[f'thigh_{l}']].copy(); M[:, i['pelvis']] += x * (1 - q_); M[:, i[f'thigh_{l}']] = x * q_
        return M
    # ---- las patas y el tronco
    k = carne_(); patas(k); V, N, T, g = de('patas'); I, W = C.mejores(cadera(V, S.tabla(*C.pesos_carne(V, k, ['pelvis'] + [f'{b}_{l}' for b in ('thigh', 'calf', 'foot', 'ball') for l in 'lr']))), S.todos); K = crin(V, N, T, 401); baja = sm(.36, .14, V[:, 1]); K = mez(K, c3(.330, .265, .215) * (1 + .2 * rn(V, (50, 12, 50), 405, 2))[:, None], baja * .55); K = np.where((g == 6)[:, None], CASCO_, K); K = mez(K, c3(.760, .620, .410), sm(.10, .0, V[:, 1]) * .25); S.mete('patas', V, N, T, K, np.where((g == 6)[:, None], n3(.42, 0, 0, 0), n3(.80, 0, .10, 0)), (I, W), None, 0, 2450, liviana=.32, cuida=np.where(g == 6, 1.5, 1.0), piso=.42, color=.010); pp = (V[::4], I[::4], W[::4])
    k = carne_(); patas(k); torso(k); V, N, T, g = de('torso'); M = S.tabla(*C.pesos_carne(V, k, ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'] + [f'{b}_{l}' for b in ('clavicle', 'upperarm', 'lowerarm', 'hand') for l in 'lr']))          # (cada mitad con sus huesos: la mano le jalaba el muslo)
    for l in 'lr': M[:, i[f'lowerarm_{l}']] += M[:, i[f'hand_{l}']]; M[:, i[f'hand_{l}']] = 0
    M, s_, r_ = cue(c, esq, V, M); I, W = C.mejores(M, S.todos); K, n1 = cuero_(V, N, T, 411); q = (V - w('spine_03', (0, 1.3, 0))) @ R3; ra = np.abs(((q[:, 1] + .10 - .35 * np.abs(q[:, 0])) / .052) % 1 - .5); K = mez(K, CAL_, sm(.30, .20, ra) * (q[:, 2] > .02) * (np.abs(q[:, 0]) > .035) * (q[:, 1] > -.24) * (q[:, 1] < -.02) * (g == 5) * .80 * sm(.55, .1, rn(V, 30, 413, 2)))
    atr = q[:, 2] < -.02; ax = np.abs(q[:, 0]); r2 = np.abs(((q[:, 1] + .02 + .45 * ax) / .058) % 1 - .5); lar = .125 - .10 * np.abs(q[:, 1] + .06); esp = np.maximum(sm(.013, .007, ax) * (q[:, 1] < .06), sm(.30, .19, r2) * (ax > .022) * (ax < lar)); K = mez(K, CAL_, esp * atr * (q[:, 1] > -.27) * (g == 5) * .90 * sm(.60, .15, rn(V, 34, 414, 2)))          # la espina y las costillas, pintadas con cal en la espalda
    for s in (1, -1): a, b = J(c, 'upperarm_l' if s > 0 else 'upperarm_r'), J(c, 'lowerarm_l' if s > 0 else 'lowerarm_r'); t = (V - a) @ (b - a) / ((b - a) @ (b - a)); d = np.linalg.norm(V - a - np.clip(t, 0, 1)[:, None] * (b - a), axis=1); K = mez(K, OCRE, sm(.07, .05, np.abs(t - .70)) * (d < .09) * (g == 5) * .85); K = mez(K, CAL_, np.maximum(sm(.035, .022, np.abs(t - .54)), sm(.035, .022, np.abs(t - .86))) * (d < .09) * (g == 5) * .92)
    K = np.where((g != 5)[:, None], crin(V, N, T, 415), K); S.mete('torso', V, N, T, K, np.where((g == 5)[:, None], n3(.50, 0, .12, 0), n3(.80, 0, .10, 0)), (I, W), None, 0, 2500, liviana=.32, piso=.42, color=.011); pt = (V[::4], I[::4], W[::4]); piel = tuple(np.concatenate([pp[x], pt[x]]) for x in range(3)); pesa = lambda V: (lambda M: M / M.sum(1, keepdims=True))(C.copia_pesos(V, *piel, nb=S.nb))
    # ---- la cabeza y los cuernos
    V, N, T, g = de('cabeza'); K, n1, n2, cv = manto(V, N, T, *CUERO, 421, 5, .8, .5); K = mez(K, CUERO[2], sm(.1, .6, -n1) * .3); K = np.where(np.isin(g, (8, 9))[:, None], crin(V, N, T, 423), K); K = np.where((g == 3)[:, None], c3(.035, .024, .022), K); K = np.where((g == 7)[:, None], COSIDO, K); K = np.where((g == 4)[:, None], OJO, K); MM = np.tile([.62, 0, .06, 0.0], (len(V), 1)); MM[g == 4] = (.3, 0, 0, .85); cu_ = np.where(np.isin(g, (3, 4)), 2.6, np.where(g == 7, 1.8, 1.0)); S.mete('cabeza', V, N, T, K, MM, 'Head', 1, 0, 1650, liviana=.34, cuida=cu_, color=.022, piso=.46)
    Oj = []
    for s in (1, -1):                                                                                  # los ojos, encendidos detrás del cuero, con la pupila echada de las cabras
        o = h((.0470, .0165, .0800), s); z = u_(R @ n3(.42 * s, -.05, 1)); y = u_(R @ n3(0, 1, 0) - z * (z @ (R @ n3(0, 1, 0)))); x = np.cross(y, z); a = np.arange(10) * TAU / 10; P = np.stack([np.cos(a) * .0205, np.sin(a) * .0135, 0 * a], 1) * e; V = np.concatenate([[n3(0, 0, .002)], P]) @ np.stack([x, y, z]) + o; Oj.append((V, np.array([(0, 1 + j_, 1 + (j_ + 1) % 10) for j_ in range(10)], np.int32), OJO, (.25, 0, 0, .95), 60)); Q = np.array([(-.012, -.0024, .004), (.012, -.0024, .004), (.012, .0024, .004), (-.012, .0024, .004)]) * [e, e, 1]; Oj.append((Q @ np.stack([x, y, z]) + o, np.array([(0, 1, 2), (0, 2, 3)], np.int32), c3(.05, .02, .01), (.3, 0, 0, 0), 60))
    V, N, T, K, M = pon(Oj, (0, 0, 0), X3); S.mete('ojos', V, N, T, K, M, 'Head', 1, 0, liviana=1.0, piso=1.0)
    for n, gr, meta in (('cuernos', 3, 620), ('cuernos_g', 4, 860)): V, N, T, g = de(n); p = (V - h((0, 0, 0))) @ R / e; t = np.clip((p[:, 1] - .09) / .36, 0, 1); cv = hondo(V, N, T, 3); K = mez(CUERNO, CUERNO_C, sm(.15, .95, t + .1 * rn(V, 20, 431, 2))); K = mez(K, CUERNO_H, sm(.49, .34, cv) * .85); K = np.where((g == 2)[:, None], HUESO, K); K = np.where((g == 8)[:, None], crin(V, N, T, 433), K); S.mete(n, V, N, T, K, (.46, 0, .05, 0), 'Head', 1, gr, meta, liviana=.40, color=.012, piso=.46)
    O = []
    for s in (1, -1):
        P, q = linea_cuerno(s, .40 * 1.32, .27 * 1.32, 1.55, 1.0)
        for u in (.30, .40, .62): j = int(u * (len(P) - 1)); o = h(P[j]); ej = u_(h(P[j + 1]) - h(P[j - 1])); x = u_(np.cross(ej, n3(.3, .1, 1))); y = np.cross(ej, x); r = (.0330 * (1 - .82 * u) + .0100) * e * 1.12; V, _, T, _ = C.tubo_malla([o + (x * math.cos(a) + y * math.sin(a)) * r for a in np.linspace(0, TAU, 11)], .0105, 5, punta=False); O.append((V, T, ORO, (.26, .95, 0, .06), 60))
    V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('aros', V, N, T, K, M, 'Head', 1, 4, liviana=.6, piso=.6)
    # ---- las manos y las armas
    V, N, T, g = de('manos'); iz = V[:, 0] > 0; I = np.zeros((len(V), 4), int); I[:, 0] = np.where(iz, i['hand_l'], i['hand_r']); W = np.zeros((len(V), 4)); W[:, 0] = 1; K = mez(cuero_(V, N, T, 441)[0], PELO[0], .35); K = np.where((g == 5)[:, None], CASCO_, K); S.mete('manos', V, N, T, K, (.5, 0, .1, 0), (I, W), np.where(iz[T[:, 0]], 3, 5), 0, 720, liviana=.32, piso=.42)
    (od, Rd), (oi, Ri), (o0, R0) = B.puno(c, -1), B.puno(c, 1), B.puno(c, 1, 0); dado_ = f.rot((1, 0, 0), math.pi)
    for nom, O, o, A, hu, g in (('jopes', jopes(), od, Rd, 'arma_r', 1), ('buey', calavera_buey(), o0 + R0 @ n3(0, .015, .075), R0, 'arma_l', 1), ('maza', maza(), od, Rd, 'arma_r', 2), ('punal', punal(), oi, Ri @ dado_, 'arma_l', 2)): V, N, T, K, M = pon(O, o, A); S.mete(nom, V, N, T, K, M, hu, 11, g, liviana=.55, piso=.5)
    # ---- el taparrabo de cuero, la soga y los collares de dientes
    for n, an, l in (('a', .165, .46), ('b', .200, .50)):
        p, v = (w('pelvis', (.010, .985, .118)), Rp @ n3(0, -1, .55)) if n == 'a' else (w('pelvis', (0, .985, -.135)), Rp @ n3(0, -1, -.6)); V, N, T, u, fi, _ = VE.suelta_tira(cf, p, v, l, an, 13, off=.020, sigue=.55, s0=520 + ord(n), tuerce=18, punta=.62); K = manto(V, N, T, *CUERO, 451, 3, .5)[0] * n3(.78, .95, .84)[fi][:, None] * .82; K = mez(K, OCRE * .8, ((u > .62) & (u < .74)) * .75); K = mez(K, CUERO[2], sm(.86, 1.0, u) * .6); pe = np.zeros((len(V), S.nb)); pe[:, i['pelvis']] = 1; S.mete(f'cuero_{n}', V, N, T, K, (.75, 0, .10, 0), VE.pesos_cadena(esq, f'tela_{n}', u, S.nb, pe), 10, 0, piso=.52)
    k = carne_(); patas(k); torso(k); ct = campo_de(k)
    for y, r in ((1.000, .0135), (1.024, .0120)): t = np.linspace(0, TAU, 25); q = C.pega(np.array([w('pelvis', (math.sin(a) * .16, y + .010 * math.sin(3 * a), -.012 + math.cos(a) * .13)) for a in t]), ct, r * .8, 22); V, N, T, uv = C.tubo_malla(q, r, 5, .16, 95, punta=False); S.mete(f'soga_{int(y * 1000)}', V, N, T, mez(CUERDA, CUERDA * .5, .5 + .5 * np.sin(uv[:, 0] * 95 + uv[:, 1] * 3)), (.9, 0, 0, 0), fijo(V, pelvis=.85, spine_01=.15), 10, 0, 240, liviana=.45, piso=.42)
    for j, (r, baja_, n, lar, gr) in enumerate(((.115, .085, 15, .042, 0), (.150, .175, 19, .052, 0), (.160, .260, 13, .070, 5))):
        a = np.linspace(-2.0, 2.0, 33); L = np.array([w('spine_03', (math.sin(x) * r, 1.478 - baja_ * max(0, math.cos(x)) ** .85 - .02 * (abs(x) < 1.6), -.02 + .15 * math.cos(x))) for x in a]); L = C.pega(L, ct, .012, 24); L = gf(L, 1.0, axis=0, mode='nearest'); V, _, T, _ = C.tubo_malla(L, .0062, 4); O = [(V, T, COSIDO * 1.4, (.8, 0, 0, 0), 60)]
        for x in np.linspace(-1.5, 1.5, n):
            o = np.array([np.interp(x, a, L[:, q]) for q in range(3)]); z = u_(np.array([ct(o + 2e-3 * z_)[0][0] - ct(o - 2e-3 * z_)[0][0] for z_ in np.eye(3)])); y = u_(n3(.25 * math.sin(x * 7), -1, 0) - z * (z @ n3(.25 * math.sin(x * 7), -1, 0))); xx = np.cross(y, z); l = lar * (.8 + .4 * abs(math.sin(x * 11 + j))); b = .0125; P = np.array([o - xx * b + z * .004, o + xx * b + z * .004, o + xx * b * .8 + z * .016 + y * l * .4, o - xx * b * .8 + z * .016 + y * l * .4, o + y * l + z * .010]); O.append((P, np.array([(0, 1, 2), (0, 2, 3), (3, 2, 4), (1, 4, 2), (0, 3, 4)], np.int32), HUESO, (.45, 0, .1, .03), 60))
        V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete(f'dientes_{j}', V, N, T, K, M, pesa(V), 10, gr, liviana=.55, piso=.62)
    # las tapas de los cortes
    E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); jj = lambda n: J(c, n); a, b = jj('neck_01'), jj('Head')
    for parte, p, ej_, r, rh, hu in ((1, a + (b - a) * .45, b - a, .066, .018, 'neck_01'), (2, jj('upperarm_l') + E('upperarm_l') * .055, E('upperarm_l'), .058, .016, 'clavicle_l'), (3, jj('lowerarm_l') + E('lowerarm_l') * .02, E('lowerarm_l'), .048, .015, 'upperarm_l'), (4, jj('upperarm_r') + E('upperarm_r') * .055, E('upperarm_r'), .058, .016, 'clavicle_r'), (5, jj('lowerarm_r') + E('lowerarm_r') * .02, E('lowerarm_r'), .048, .015, 'upperarm_r'), (6, jj('thigh_l') + E('thigh_l') * .085, E('thigh_l'), .090, .020, 'pelvis'), (7, jj('calf_l') + E('calf_l') * .03, E('calf_l'), .060, .018, 'thigh_l'), (8, jj('thigh_r') + E('thigh_r') * .085, E('thigh_r'), .090, .020, 'pelvis'), (9, jj('calf_r') + E('calf_r') * .03, E('calf_r'), .060, .018, 'thigh_r')): V, N, T, co = tapa(p, ej_, r * ESC, rh, parte + 60); S.mete(f'tapa{parte}', V, N, T, co, (.30, 0, .1, 0), hu, 100 + parte, 0, 84, liviana=.45, color=.02)
    remata(S, VARIANTES); return S, esq
# ---------------------------------------------------------------- los clips
X, Y, Zz = cu.X_, cu.Y_, cu.Z_; o_ = cu.onda; at = lambda *a: np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in a]), -1)
B.PL, B.PR = (.146, .3135, 8), (-.298, -.1327, -52); POLO = {'l': (.16, 0, 1), 'r': (-.62, 0, .8)}
B.CAD = {'tela_a': dict(n=3, dureza=.20, freno=4.4, radio=.022, punta=.13, tope=-.02), 'tela_b': dict(n=3, dureza=.16, freno=4.0, radio=.022, punta=.14, tope=.0)}; B.CADG = {k: {**x, 'dureza': .26, 'freno': 5.4, 'tope': -.06} for k, x in B.CAD.items()}; B.CAPS = CAPS
def clips(esq, solo=None):
    """Lo del salteador que le sirve (la guardia, los tajos, rodear, la finta, las muertes) y lo suyo: escarba y bala, trota, corre a brincos, topa, salta, embiste, reza y sale de la arena."""
    base = cu.esqueleto_ual(); suyos = {'quieto_2', 'caminar', 'correr', 'atacar_2', 'salto', 'embestir', 'rezar', 'rezar_sale', 'surgir'}; no = suyos | {'combo'}; pide = [x for x in solo if x not in no] if solo else ['quieto', 'alerta', 'atacar_1', 'atacar_3', 'rodear_l', 'rodear_r', 'finta', 'huir', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2', 'cuclillas', 'cuclillas_sale', 'charlar', 'dormir', 'dormir_sale']
    O = B.clips(esq, base, pide or ['nada']); O = {k: v for k, v in O.items() if k in pide}; quiero = lambda *n: solo is None or any(x in solo for x in n); T0, Q0 = esq.mundo(); I = esq.i; H = TAU; Q = lambda n, fps=30.0: cu.quieto_en(esq, n, fps); E = cu.empuna; de = lambda n, **k: cu.de_ual(esq, n, **k); HR, HL, QR, QL = T0[I['hand_r']], T0[I['hand_l']], Q0[I['hand_r']], Q0[I['hand_l']]; CR, CL = (-1, -.55, -.35), (.9, -.75, -.1); TRON = B.TRONCO[:5]; ld = lambda m, q: np.broadcast_to(q, (m.n, 4))
    tob = lambda K: [(k[0], k[1] - .150 * ESC * math.sin(k[3] * cu.G), k[2] - .150 * ESC * math.cos(k[3] * cu.G), *k[3:]) for k in K]; pega = lambda m: (lambda T1: T1[:, I['spine_03']] - T0[I['spine_03']])(m.mundo()[0]); pie0 = {'l': tob([(0, *B.PL)])[0], 'r': tob([(0, *B.PR)])[0]}
    def fin(m, n, bucle=False, P=None, l=None, r=None, vel=0.0, pisa_=True, cad=None, piso=.012, **ev):
        if P is not None: cu.pisa(m, base, P, POLO, esc=ESC)
        elif pisa_: cu.pies(m, base, tob(l or [(0, *B.PL)]), tob(r or [(0, *B.PR)]), POLO, esc=ESC)
        if bucle: m.cierra(3)
        cu.cuelga(m, cad or (B.CADG if n.startswith(('atacar', 'salto')) else B.CAD), CAPS, bucle, vel=vel, piso=piso); O[n] = m.dato(n, bucle, **ev); return m
    def mano(m, l, P, q=None, codo=None, w=1.0): m.mano(l, P, codo or (CR if l == 'r' else CL), w); (q is not None) and m.orienta(f'hand_{l}', q if np.ndim(q) > 1 else ld(m, q), w)
    ruta = lambda m, l, s, K, codo=None, w=1.0: (lambda q: mano(m, l, q[0], q[1], codo, w))(cu.traza(s, K)); dobla = lambda m, *L: [m.gira(h, x, a) for h, x, a in L]
    if quiero('quieto_2'):                                                                             # carga el peso en la de adelante, escarba tres veces con la pezuña, alza la cabeza y bala
        m = Q(71, 20.0); t = m.t; T = t[-1]; pe = o_(t, (.05, 0), (.30, 1), (1.50, 1), (1.85, 0)); ba = o_(t, (1.75, 0), (2.02, 1, 'a'), (2.75, 1), (3.15, 0)); tr = np.sin(t * 58) * ba * o_(t, (1.95, 0), (2.10, 1), (2.65, 1), (2.8, 0)); f1 = np.sin(H * t / T); az = [.46, .82, 1.18]; go = sum(o_(t, (a - .12, 0), (a, 1), (a + .20, 0)) for a in az)
        m.corre(.045 * pe + .010 * f1, -.035 * pe + .030 * ba + .010 * go, .035 * pe - .030 * ba); dobla(m, ('pelvis', X, 4 * pe - 4 * ba), ('spine_01', X, 5 * pe - 6 * ba), ('spine_02', X, 5 * pe - 9 * ba), ('spine_03', X, 4 * pe - 8 * ba), ('spine_03', Zz, 3 * go), ('neck_01', X, 6 * pe - 12 * ba + 1.2 * tr), ('Head', X, 10 * pe - 14 * ba + 2.6 * tr), ('Head', Zz, 8 * pe * np.sin(t * 9) + 1.4 * tr), ('Head', Y, -10 * ba)); d = pega(m)
        mano(m, 'r', HR + d * .8 + at(-.05 * ba - .02 * pe, -.06 * pe - .10 * ba, -.05 * ba), QR); mano(m, 'l', HL + d * .8 + at(.07 * ba, -.05 * pe - .10 * ba, -.10 * ba), QL)
        k = lambda *c: o_(t, *c); _, x0, z0, ya = pie0['r'][:4]; dz, al, pi_ = 0 * t, 0 * t, 0 * t
        K = [(.10, 0, 0, 0)]
        for a in az: K += [(a - .14, .02 if a == az[0] else -.09, .075, 22), (a, .15, .012, 4), (a + .19, -.17, .004, 38)]
        K += [(1.55, -.06, .06, 20), (1.72, 0, 0, 0)]; dz, al, pi_ = (o_(t, *[(q[0], q[j]) for q in K]) for j in (1, 2, 3)); _, xl, zl, yl = pie0['l'][:4]; fin(m, 'quieto_2', P=dict(l=(xl, 0 * t, zl, yl, 0 * t), r=(x0 + .05 * pe, al, z0 + dz + .04 * pe, ya + 30 * pe, pi_)), escarba=.48, escarba_2=.84, escarba_3=1.20, bala=1.98)
    if quiero('caminar'):                                                                              # trota corto y tieso: la rodilla sube mucho, el cuerpo rebota en cada pezuña y la cabeza cabecea al revés
        T = .78; m = Q(29); m.fps = 28 / T; t = m.t; u = t / T; z_ = 1.18; v = z_ / T; P = dict(r=cu.vuelo(u, .0, .52, -.105, .36, 0, v, -14, .165, 30, T, 10), l=cu.vuelo(u, .5, .52, .100, .38, 0, v, 8, .165, 30, T, 10)); la, b2 = np.cos(H * (u - .26)), np.cos(H * (2 * u - .60))
        m.corre(-.026 * la, -.012 + .036 * b2, .03 + .012 * np.cos(H * (2 * u - .1))); dobla(m, ('pelvis', Y, 22 + 9 * np.cos(H * u)), ('pelvis', Zz, 4 * la), ('spine_01', X, 2 + 2 * b2), ('spine_03', Y, -9 - 9 * np.cos(H * (u - .05))), ('neck_01', X, -5 * np.cos(H * (2 * u - .78))), ('Head', Zz, 4 * np.cos(H * (u - .4)))); d = pega(m) * .9; ba = np.cos(H * (u - .52))
        mano(m, 'r', at(-.44 + .02 * la, .95 + .03 * b2, .08 + .12 * ba) + d, cu.qmul(cu.qeje(X, (7 * ba) * cu.G), ld(m, E((-.74, -.30, .60), (-.62, -.10, -.78)))), (-1, -.2, -.6)); mano(m, 'l', HL + at(.01 * la, -.03 + .030 * np.cos(H * (2 * u - .8)), -.10 - .09 * ba) + d, cu.qmul(cu.qeje(Zz, 5 * cu.G * la), ld(m, QL)))
        m.mira(at(.10 * np.sin(H * u), .05 + .05 * np.cos(H * (2 * u - .82)), 1), 1); m.zancada = z_ * 2.19; fin(m, 'caminar', True, P=P, vel=v, pie_r=.01, pie_l=.5 * T)
    def brincos(m, u, T, z_, k):                                                                       # las dos pezuñas caen casi juntas, empuja, y vuela con las patas recogidas. k: 0 corre, 1 embiste
        v = z_ / T; fu = np.clip((u - .44) / .56, 0, 1); vu = np.sin(np.pi * fu) * (u > .44); ap = np.sin(np.pi * np.clip(u / .44, 0, 1)) * (u <= .44); P = dict(r=cu.vuelo(u, .0, .30, -.110, .34, 0, v, -10, .20, 46, T), l=cu.vuelo(u, .14, .30, .110, .46, 0, v, 8, .20, 46, T)); em = np.cos(H * (u - .42))                   # em: 1 al empujar, -1 al caer
        m.corre(0, -.045 * ap + .115 * vu - .02 * k, .08 + .04 * k + .02 * em); dobla(m, ('pelvis', X, 10 + 5 * k + 9 * em), ('pelvis', Y, 20 * (1 - .4 * k) + 5 * np.cos(H * u)), ('spine_01', X, 4 + 5 * k + 4 * em), ('spine_02', X, 4 + 6 * k + 3 * em), ('spine_03', X, 2 + 5 * k + 2 * em), ('spine_03', Y, -14 * (1 - .4 * k))); m.zancada = z_ * 2.19; return P, v, em, vu
    if quiero('correr'):
        T = .56; m = Q(23); m.fps = 22 / T; t = m.t; u = t / T; P, v, em, vu = brincos(m, u, T, 1.90, 0); s3 = m.mundo()[0][:, I['spine_03']]; e2 = np.cos(H * (u - .52)); mano(m, 'r', s3 + at(-.40 - .02 * e2, -.18 + .10 * vu, -.12 + .20 * e2), cu.qmul(cu.qeje(X, -16 * cu.G * e2), ld(m, E((-.76, .34, -.40), (-.52, -.10, .85)))), (-.8, .3, -1)); mano(m, 'l', s3 + at(.36, -.06 + .10 * vu, .16 + .14 * e2), cu.qmul(cu.qeje(X, (-10 - 10 * e2) * cu.G), ld(m, QL)), (1, -.4, -.3))
        m.mira(at(.04 * np.sin(H * u), .07 + .05 * em, 1), 1); fin(m, 'correr', True, P=P, vel=v, cad={k: {**x, 'dureza': x['dureza'] * 1.5, 'freno': x['freno'] * 1.5} for k, x in B.CAD.items()}, pie_r=.01, pie_l=.14 * T, salta=.44 * T)
    if quiero('embestir'):                                                                             # la cabeza abajo, los cuernos por delante y las manos atrás
        T = .50; m = Q(21); m.fps = 20 / T; t = m.t; u = t / T; P, v, em, vu = brincos(m, u, T, 2.05, 1); dobla(m, ('neck_01', X, 24), ('Head', X, 44 - 5 * em), ('Head', Zz, 3 * np.sin(H * u))); s3 = m.mundo()[0][:, I['spine_03']]; mano(m, 'r', s3 + at(-.36, -.20 + .05 * vu, -.38 + .05 * em), ld(m, E((-.55, .20, -.81), (-.70, .40, .58))), (-.7, .6, -.8)); mano(m, 'l', s3 + at(.36, -.20 + .05 * vu, -.34 + .05 * em), ld(m, B.punto_mano((.10, -.72, -.68), (.90, .40, -.15))), (.7, .6, -.8))
        fin(m, 'embestir', True, P=P, vel=v, pie_r=.01, pie_l=.14 * T)
    if quiero('atacar_2'):                                                                             # el topetazo: se echa atrás con los cuernos arriba, baja la frente, entra con el paso y engancha para arriba
        m = Q(32); t = m.t; a = o_(t, (0, 0), (.27, 1), (.33, 1), (.43, 0, 'g')); b = o_(t, (.30, 0), (.44, 1, 'g'), (.50, 1), (.62, .25), (1.0, 0)); c_ = o_(t, (.46, 0), (.60, 1, 'a'), (.74, .8), (1.03, 0)); m.corre(0, .030 * a - .115 * b + .035 * c_, -.13 * a + .25 * b + .16 * c_)
        dobla(m, ('pelvis', X, -8 * a + 15 * b - 2 * c_), ('spine_01', X, -6 * a + 12 * b - 4 * c_), ('spine_02', X, -8 * a + 12 * b - 8 * c_), ('spine_03', X, -7 * a + 11 * b - 9 * c_), ('pelvis', Y, 14 * a + 10 * b), ('neck_01', X, -10 * a + 22 * b - 16 * c_), ('Head', X, -10 * a + 44 * b - 24 * c_), ('Head', Zz, 9 * c_)); d = pega(m)
        ruta(m, 'r', o_(t, (0, 0), (.30, 1), (.46, 2, 'g'), (.66, 2.1), (1.03, 3)), [(0, HR, QR), (1, HR + [.02, .12, -.12], E((-.55, .70, .45), (.3, -.4, .85))), (2, (-.46, .92, -.06), E((-.66, .20, -.72), (-.60, .40, .69))), (3, HR, QR)], (-.9, .1, -.7)); ruta(m, 'l', o_(t, (0, 0), (.30, 1), (.46, 2, 'g'), (.66, 2.1), (1.03, 3)), [(0, HL, QL), (1, HL + [.05, .16, -.22], QL), (2, (.46, .94, -.02), B.punto_mano((.24, -.55, -.80), (.90, .42, -.05))), (3, HL, QL)], (.9, .1, -.7))
        fin(m, 'atacar_2', l=[(0, *B.PL), (.24, *B.PL), (.41, .150, .640, 4), (.68, .150, .640, 4), (.94, *B.PL)], r=[(0, *B.PR), (.36, *B.PR), (.54, -.24, .10, -34), (.70, -.24, .10, -34), (1.0, *B.PR)], golpe=.44)
    if quiero('salto'):                                                                                # se junta como un resorte, salta con las patas recogidas y te cae con el arma y las dos pezuñas
        m = Q(34); t = m.t; a = o_(t, (0, 0), (.25, 1), (.31, 1), (.39, 0, 'a')); y = np.where((t > .31) & (t < .67), np.sin(np.pi * np.clip((t - .31) / .36, 0, 1)), 0); vu = o_(t, (.29, 0), (.43, 1, 'a'), (.58, 1), (.69, .4, 'g'), (1.08, 0)); ca = o_(t, (.61, 0), (.69, 1, 'g'), (.82, .75), (1.08, 0)); ar = o_(t, (.28, 0), (.46, 1, 'a'), (.56, 1), (.67, 0, 'g')); m.corre(0, -.180 * a + .46 * y - .170 * ca, -.10 * a + .12 * vu + .06 * ca)
        dobla(m, ('pelvis', X, 13 * a - 6 * ar + 15 * ca), ('pelvis', Y, 14 * vu), ('spine_01', X, 5 * a - 6 * ar + 8 * ca), ('spine_02', X, 7 * a - 11 * ar + 10 * ca), ('spine_03', X, 6 * a - 9 * ar + 9 * ca), ('Head', X, -14 * a + 10 * ar - 10 * ca), ('Head', Zz, 6 * ar)); d = pega(m)
        ruta(m, 'r', o_(t, (0, 0), (.25, 1), (.31, 1.05), (.47, 2, 'a'), (.57, 2.1), (.68, 3, 'g'), (.84, 3.05), (1.10, 4)), [(0, HR, QR), (1, HR + [-.02, -.30, -.30], E((-.62, .10, -.78), (-.66, .30, .69))), (2, (-.26, 1.98, .02), E((-.10, .45, -.89), (-.1, .89, .45))), (3, (-.12, .86, .66), E((-.06, -.40, .91), (0, -.91, -.40))), (4, HR, QR)], (-.95, .1, -.2)); ruta(m, 'l', o_(t, (0, 0), (.25, 1), (.31, 1.05), (.47, 2, 'a'), (.57, 2.1), (.68, 3, 'g'), (.84, 3.05), (1.10, 4)), [(0, HL, QL), (1, HL + [.08, -.30, -.52], QL), (2, (.36, 1.86, .24), B.punto_mano((.10, .60, .79), (-.40, .72, -.56))), (3, (.30, .98, .56), B.punto_mano((.0, -.30, .95), (-.30, .90, .30))), (4, HL, QL)], (.95, .1, -.2))
        re = np.sin(np.pi * np.clip((t - .29) / .36, 0, 1)); ad = o_(t, (.34, 0), (.62, 1), (.84, 1), (1.05, 0)); P = {}
        for s, dx, dz, dy in (('l', .02, .16, 0), ('r', .13, .30, 34)): _, x0, z0, ya = pie0[s][:4]; P[s] = (x0 + dx * ad, .46 * y + .10 * re, z0 + dz * ad - .14 * re, ya + dy * ad, 52 * re * (t < .60) + 10 * re)
        fin(m, 'salto', P=P, salta=.32, golpe=.66, cae=.67)
    # rezarle al que manda: de rodillas, los brazos al cielo y la frente al piso
    def hinca(m, dz=0.0, alto=.075, ab=.15):
        """Las rodillas en el piso, la caña echada atrás; baja la pelvis lo que haga falta."""
        def pon():
            T1, _ = m.mundo(); p = T1[:, I['pelvis']]
            for s, k in (('l', 1), ('r', -1)): kx, kz = p[:, 0] * 0 + ab * k, p[:, 2] + .17 + dz; m.alcanza((f'thigh_{s}', f'calf_{s}', f'foot_{s}'), at(kx + .02 * k, alto + .02 + 0 * kx, kz - .425), (.22 * k, -.9, .62)); m.orienta(f'foot_{s}', cu.pie_plano(base, s, -6 * k, 96))
        for _ in range(7): q = m.q.copy(); pon(); T1, _ = m.mundo(); m.q = q; m.r[:, 1] -= (np.minimum(T1[:, I['calf_l'], 1], T1[:, I['calf_r'], 1]) - alto) * .85
        pon()
    if quiero('rezar', 'rezar_sale'):
        T = 4.4; m = Q(80, 18.0); t = m.t; T = t[-1]; u = t / T; al = o_(t, (.10, 0), (.95, 1), (1.45, 1), (2.05, 0)); ba = o_(t, (1.45, 0), (2.25, 1, 'g'), (3.30, 1), (4.15, 0)); tm = np.sin(t * 24) * o_(t, (.8, 0), (1.0, 1), (1.4, 1), (1.55, 0)); ga = np.sin(H * 2 * t / T); g2 = np.maximum(0, np.sin(H * 1.9 * (t - 2.35))) * (t > 2.35) * (t < 3.25)
        m.gira('pelvis', Y, 26); m.gira('pelvis', X, -14); m.corre(0, -.30 + .012 * ga * (1 - ba), -.02 - .05 * ba); dobla(m, ('pelvis', X, 6 - 6 * al + 42 * ba + 3 * g2), ('spine_01', X, -6 * al + 14 * ba), ('spine_02', X, -8 * al + 12 * ba + 2 * g2), ('spine_03', X, -9 * al + 8 * ba), ('neck_01', X, -14 * al + 4 * ba), ('Head', X, -14 * al + 1.6 * tm + 14 * ba + 3 * g2), ('Head', Y, -13), ('spine_03', Y, -8)); hinca(m); T1, _ = m.mundo(); s3 = T1[:, I['spine_03']]
        for l, k in (('r', -1), ('l', 1)): P0 = s3 + at(.21 * k, -.36, .20); P1 = s3 + at(.40 * k, .52 + .010 * tm, .10); P2 = at(.25 * k, .055, s3[:, 2] + .40); P_ = P0 * (1 - al - ba * (1 - al))[:, None] + P1 * al[:, None] + P2 * (ba * (1 - al))[:, None]; q0, q1, q2 = B.punto_mano((-.30 * k, -.62, .72), (-.70 * k, .60, .20)), B.punto_mano((.16 * k, .96, .22), (.40 * k, .15, -.90)), B.punto_mano((.10 * k, -.10, .99), (-.96 * k, .10, .10)); mano(m, l, P_, cu.qslerp(cu.qslerp(ld(m, q0), ld(m, q1), al), ld(m, q2), ba), (.9 * k, -.2, -.5))
        fin(m, 'rezar', True, pisa_=False, bala=1.0, frente=2.25)
    if quiero('rezar_sale') and 'rezar' in O:
        m = cu.entre(esq, cu.postura(O['rezar']), (esq.q, np.zeros(3)), o_(np.arange(25) / 30, (.06, 0), (.62, 1))); t = m.t; a = o_(t, (0, 0), (.12, 1, 'a'), (.34, .4), (.6, 0)); b = o_(t, (.10, 0), (.32, 1), (.8, 0)); m.gira('Head', X, -14 * a); m.gira('spine_02', X, 10 * b); m.corre(0, 0 * t, .05 * b); d = pega(m); mano(m, 'r', at(-.34, .12 + 0 * t, .30), E((-.70, .10, .70), (-.5, -.8, -.3)), (-1, .2, -.5), o_(t, (.02, 0), (.16, 1), (.24, 1), (.46, 0))); m.orienta('hand_r', ld(m, QR), o_(t, (.30, 0), (.55, 1))); m.orienta('hand_l', ld(m, QL), o_(t, (.2, 0), (.5, 1))); q = m.q.copy(); T1, _ = m.mundo(); fz = T1[0]
        cu.pies(m, base, tob([(0, .15, -.05, 8, .02, 40), (.10, .15, -.05, 8, .02, 40), (.36, *B.PL)]), tob([(0, -.16, -.30, -20, 0, 60), (.40, -.16, -.30, -20, 0, 60), (.66, *B.PR)]), POLO, esc=ESC); j = [I[x] for x in ('thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r')]; w = o_(t, (.04, 0), (.26, 1)); m.q[:, j] = cu.qslerp(q[:, j], m.q[:, j], np.repeat(w[:, None], len(j), 1)); fin(m, 'rezar_sale', pisa_=False)
    if quiero('surgir'):                                                                               # estaba enterrado: asoman los cuernos, revienta la arena, sale de un brinco y se sacude
        m = Q(43); t = m.t; al = o_(t, (0, -2.05), (.22, -1.62, 'a'), (.36, -1.66), (.60, .30, 'a'), (.80, 0, 'g'), (1.45, 0)); en = o_(t, (0, 1), (.34, 1), (.52, 0)); ca = o_(t, (.74, 0), (.82, 1, 'g'), (.94, .6), (1.15, 0)); sa = np.sin((t - .95) * 34) * o_(t, (.92, 0), (1.0, 1), (1.15, .8), (1.32, 0)); br = o_(t, (.36, 0), (.56, 1, 'a'), (.72, .8), (.86, 0)); m.corre(.01 * np.sin(t * 40) * en, al - .15 * ca, 0)
        dobla(m, ('spine_01', X, 8 * en - 8 * br + 9 * ca), ('spine_02', X, 8 * en - 10 * br + 9 * ca), ('spine_03', X, -9 * br + 7 * ca), ('spine_03', Y, 8 * sa), ('spine_02', Y, 5 * sa), ('neck_01', X, -8 * en), ('Head', X, 6 * en - 12 * br + 6 * ca), ('Head', Zz, 15 * sa), ('Head', Y, 8 * sa)); d = pega(m)
        for l, k, h0, q0 in (('r', -1, HR, QR), ('l', 1, HL, QL)): ruta(m, l, o_(t, (0, 0), (.34, 0), (.56, 1, 'a'), (.70, 1), (.86, 2, 'g'), (1.0, 2), (1.40, 3)), [(0, T0[I['spine_03']] + n3(.20 * k, -.42, .16), q0), (1, T0[I['spine_03']] + n3(.52 * k, .42, .05), q0), (2, h0 + n3(.06 * k, -.20, -.06), q0), (3, h0, q0)], (.9 * k, -.2, -.5)); T1, q1 = m.mundo(); m.mano(l, T1[:, I[f'hand_{l}']] + d, (.9 * k, -.2, -.5))
        re = o_(t, (.0, 1), (.46, 1), (.60, .8), (.80, 0, 'g')); P = {}
        for s in 'lr': _, x0, z0, ya = pie0[s][:4]; P[s] = (x0, np.minimum(al, 0) * (t < .60) + np.maximum(al, 0) * 1.1 + .12 * re * (t > .45), z0 - .05 * re, ya, 40 * re)
        fin(m, 'surgir', P=P, piso=-9.0, rompe=.05, salta=.40, cae=.81, sacude=.98)
    orden = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'atacar_3', 'salto', 'embestir', 'rodear_l', 'rodear_r', 'finta', 'huir', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2', 'surgir', 'rezar', 'rezar_sale', 'cuclillas', 'cuclillas_sale', 'charlar', 'dormir', 'dormir_sale']; return {n: O[n] for n in orden if n in O}
CUELGAN = {f'tela_{a}': dict(rigidez=24, peso=1.0, viento=.55, freno=.42) for a in 'ab'}; p_ = B.paso_; AF = {k: v for k, v in B.FICHA['acciones'].items() if k != 'combo'}
FICHA = {**B.FICHA, 'talla': 1.0, 'alto': 1.72, 'peso': .72, 'apagaEn': dict(cuclillas=[1, 2], dormir=[1, 2], rezar=[1, 2]), 'vuelveEn': dict(cuclillas_sale=.20, dormir_sale=.30, rezar_sale=.18), 'notaApaga': 'en cuclillas, dormido o rezando lo que lleva está en el piso: vuelve en esa parte de la salida', 'grupos': GRUPOS, 'variantes': VARIANTES, 'luces': {}, 'nota': 'El cabrío de las dunas. `viejo` es el campeón (peso 0). Corre a brincos: las dos pezuñas caen casi juntas y el resto del ciclo va en el aire. Si la lógica le da la maniobra de salto usa `salto`; si le da la embestida, `embestir`.',
    'acciones': {**AF, 'espera': [p_('quieto_2', .22, cada=[6, 15], nota='escarba tres veces (escarba, escarba_2, escarba_3) y bala (bala)')], 'atacar': [p_('atacar_1', .07, prob=2, nota='tajo cruzado'), p_('atacar_2', .06, prob=3, nota='el topetazo: baja la frente, entra con un paso y engancha para arriba'), p_('atacar_3', .08, prob=1, nota='la zurda a la cara (evento zurda) y el hachazo con un paso entero')], 'salto': p_('salto', .06, nota='salta (.32), golpe y cae (.66)'), 'embestir': p_('embestir', .10, nota='bucle: la frente abajo'), 'rezar': p_('rezar', .35, sale='rezar_sale', nota='bucle: de rodillas, los brazos al cielo y la frente al piso'), 'surgir': p_('surgir', 0, nota='enterrado en la arena: rompe, salta, cae y se sacude')},
    'marchas': [dict(clip='caminar', hasta=3.6, nota='trota'), dict(clip='correr', desde=3.6, nota='a brincos'), dict(clip='rodear_l', suelta=True, lado=1), dict(clip='rodear_r', suelta=True, lado=-1), dict(clip='huir', suelta=True)], 'mezclaMarchas': .14}
if __name__ == '__main__':
    a = sys.argv[1:]; q = a[0] if a else 'carne'
    if q == 'carne': carne()
    if q == 'armar':
        S, esq = armar(); guarda(S.L, esq, D)
        for v in VARIANTES: print(v['n'], cuenta(S.L, v['grupos'])); G.lamina([m_ for m_ in S.L if not m_.nombre.startswith('tapa')], f'{D}/v_{v["n"]}.png', k=5, grupos=v['grupos'], tam=(112, 124), pie=(56, 104))
    if q == 'clips':
        L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); solo = a[1].split(',') if len(a) > 1 else None; f_ = f'{D}/clips.pkl'; vie = pickle.load(open(f_, 'rb')) if solo and os.path.exists(f_) else {}; K = {**vie, **clips(esq, solo)}; pickle.dump(K, open(f_, 'wb')); G.escribe(Molde('satiro', esq, L, CUELGAN), list(K.values()), FICHA, SALE); import leer_c3d as lc; print('MAL:', lc.revisa(lc.Cuerpo('satiro'))); print(round(sum(k['dur'] for k in K.values()), 1), 's de clips', os.path.getsize(SALE) // 1024, 'KB')
