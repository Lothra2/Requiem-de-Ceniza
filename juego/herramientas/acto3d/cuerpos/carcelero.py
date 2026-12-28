"""El carcelero (carcelero), jefe del Pozo Profundo: encadenó a los mineros para que no siguieran cavando hacia el calor. Dos metros y medio de hombre con la cabeza metida en una jaula de mina y un farol adentro que no se apaga,
el cuerpo envuelto en sus propias cadenas, el delantal de cuero hasta el piso, las llaves al cinto y, en la mano, la cadena larga con los grilletes todavía cerrados sobre manos que ya no son de nadie.

    $PY carcelero.py carne [cuerpo,cabeza,piernas,manos] | tela [ver] | cosas | armar | exportar [clip,clip] | retrato [clip:segundo] [rumbo] [salida]

No se corta: al morir corre morir_1 entero y el farol queda prendido en el piso. La cadena de la mano (tela_cad_1 a 10) y las tres manos vienen simuladas en cada clip."""
import sys, math, numpy as np
import acero as ac, esqueleto as es, gente_cara as gc
from acero import *
from comun_cuerpos import mirar
D = f'{C.TMP}/carcelero'; C.os.makedirs(D, exist_ok=True)
ESC = 1.27; KG = 1.70; KC_ = 1.16; NC = 10; LC = .235                                                  # KG: las manos; NC, LC: los huesos de la cadena de la mano y el largo de cada uno
SALE = C.os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/carcelero.c3d'
YAW = (24, -30); POLO = {'l': (.30, 0, 1), 'r': (-.34, 0, 1)}; PIES = {'l': (.250, .120), 'r': (-.265, -.130)}
FLOJA = ((12, 26, 34, 24), (3, 30, 36, 26), (-7, 34, 36, 28), (-18, 38, 36, 30), (0, 0, 0))            # la mano vacía: pesada, medio cerrada
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(clavicle_l=1.30, clavicle_r=1.30, upperarm_l=1.04, upperarm_r=1.04, lowerarm_l=1.06, lowerarm_r=1.06, thigh_l=.86, thigh_r=.86, calf_l=.88, calf_r=.88)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    q = g('pelvis', cu.X_, -5); q = g('pelvis', cu.Y_, -9)
    for b, x, z, y in (('spine_01', 2, 0, -2), ('spine_02', 9, 1, -3), ('spine_03', 17, 1, -3), ('neck_01', 14, 0, 6), ('Head', -30, 2, 8), ('clavicle_l', 0, -12, 0), ('clavicle_r', 0, 12, 0)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = A('upperarm_l', (.62, -.77, .06)); q = A('lowerarm_l', (.12, -.86, .50), 0); q = cu.orienta(e, q, 'hand_l', punto_mano((.05, -.90, .42), (-.30, .36, .88)))
    q = A('upperarm_r', (-.62, -.74, .16)); q = A('lowerarm_r', (-.10, -.62, .78), 0); q = cu.orienta(e, q, 'hand_r', cu.empuna((-.10, .34, .93), (-.10, -.92, .36)))
    e.q = q; alto = .104 * ESC; r = N_(0, -.215, -.010)
    for s in 'lr': yaw = YAW[0 if s == 'l' else 1]; q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), N_(PIES[s][0], alto, PIES[s][1]), POLO[s], raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base

# ---------------------------------------------------------------- la carne: gorda, vieja y sin sol
def cuerpo(c):
    """El tronco y los brazos: la joroba del que carga, el pecho caído, la panza por delante y los brazos de jalar cadena."""
    w, m, e = c.w, c.m, c.e; R0, R1, R2, R3 = (c.giro_w(b) for b in ('pelvis', 'spine_01', 'spine_02', 'spine_03')); H = lambda b, p, r, s=1, R=None, **k: c.huevo(w(b, p, s), N_(*r) * e, c.giro_w(b, s) if R is None else R, **k)
    H('pelvis', (0, .960, -.018), (.196, .125, .160), k=.05); H('spine_01', (0, 1.075, .060), (.214, .170, .206), k=.06); H('spine_01', (0, .985, .088), (.190, .105, .178), k=.05); H('spine_02', (0, 1.210, .034), (.210, .150, .184), k=.06); H('spine_03', (0, 1.350, .000), (.222, .155, .170), k=.06); H('spine_03', (0, 1.440, -.090), (.200, .110, .115), k=.06); H('spine_03', (0, 1.300, -.105), (.170, .150, .080), k=.05)
    c.cap(w('spine_03', (0, 1.450, -.030)), w('Head', (0, 1.640, .000)), .108 * e, .086 * e, k=.05); c.tubo([w('spine_03', (.105 * math.sin(t), 1.560 - .02 * math.cos(t), -.030 - .09 * math.cos(t))) for t in np.linspace(-1.2, 1.2, 9)], .0260 * e, k=.030)                                                              # el rollo de la nuca
    for s in (1, -1):
        H('spine_03', (.098, 1.345, .120), (.104, .082, .072), s, k=.035); H('spine_03', (.110, 1.300, .152), (.062, .040, .036), s, k=.03); H('spine_02', (.165, 1.140, .010), (.080, .080, .120), s, k=.05); H('spine_01', (.170, 1.030, .010), (.070, .060, .120), s, k=.05); H('spine_03', (.105, 1.400, -.130), (.090, .110, .050), s, k=.04)
        H('clavicle', (.110, 1.500, -.060), (.105, .062, .080), s, k=.05); H('clavicle', (.200, 1.462, -.045), (.112, .098, .112), s, k=.045); R, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); c.huevo(m('upperarm', (.018, .16, 0), s), N_(.096, .130, .104) * e, R, k=.04); c.cap(m('upperarm', (0, .1, 0), s), m('upperarm', (0, 1, 0), s), .080 * e, .064 * e, k=.04); c.huevo(m('upperarm', (-.004, .56, .030), s), N_(.066, .125, .062) * e, R, k=.04); c.huevo(m('upperarm', (.006, .50, -.034), s), N_(.068, .130, .058) * e, R, k=.04)
        c.huevo(m('lowerarm', (0, .0, -.006), s), N_(.066, .070, .066) * e, A, k=.035); c.huevo(m('lowerarm', (.012, .24, .010), s), N_(.076, .125, .074) * e, A, k=.04); c.huevo(m('lowerarm', (-.010, .26, -.010), s), N_(.068, .120, .066) * e, A, k=.04); c.cap(m('lowerarm', (0, .2, 0), s), m('lowerarm', (0, .97, 0), s), .066 * e, .046 * e, k=.04)
    H('spine_01', (0, 1.035, .272), (.018, .014, .030), op=QUITA, k=.012, tag=3)                       # el ombligo
    for y, d in ((1.170, .206), (1.028, .252)): c.tubo([w('spine_01' if y < 1.1 else 'spine_02', (.170 * math.sin(t), y + .014 * math.cos(3 * t), .010 + (d - .010) * math.cos(t))) for t in np.linspace(-1.15, 1.15, 13)], .0075 * e, k=.016, op=QUITA, tag=3)                                          # los pliegues de la panza
def manos(c):
    for s, d in ((1, FLOJA), (-1, C.PUNO)): C.mano(c, s, dedos=d, g=KG, seca=.35, una=.010, gordo=1.22, pulgar=((38, 18), (22, 34), (8, 44)) if s > 0 else C.PULGAR_P)
def marco_c(c): R = c.giro_w('Head'); o = c.w('Head', (0, 1.700, .012)); return (lambda p, s=1: o + (N_(*p) * [s, 1, 1] * KC_ * c.e) @ R.T), R, KC_ * c.e
CARA = dict(ancho=1.20, largo=1.12, craneo=1.03, craneo_alto=.90, frente=.80, ceno=2.0, ceno_baja=1.5, ojo=1.12, hundido=1.35, parpado=.10, bolsa=1.5, nariz=1.16, nariz_ancho=1.65, giba=1.3, punta=1.35, torcida=1.0, pomulo=1.25, cachete=.95, boca=1.25, labio=1.25, comisura=1.4, abre=1.1, quijada=1.35, menton=1.35, oreja=.92, papada=2.2)
def cabeza(c):
    """La cabeza rapada, hinchada y quemada de tanto farol: la frente baja, los ojos sin color, la nariz rota dos veces, la papada y la boca abierta que respira. Sale del taller de caras de la gente."""
    h, R, e = gc.rostro(c, KC_, CARA, cuello=False); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], N_(*r) * e, **k); T(((-.012, .106, .034), (-.026, .088, .062), (-.040, .062, .072), (-.046, .036, .070)), (.0040, .0060, .0060, .0040), k=.010, op=QUITA, tag=5); c.huevo(h((0, -.110, -.010)), N_(.082, .040, .066) * e, R, k=.045)
    for i, x in enumerate((-.017, -.004, .013)): c.cap(h((x, -.0640 if i % 2 else -.0900, .0760)), h((x, -.0720 if i % 2 else -.0800, .0800)), .0058 * e, .0040 * e, k=.001, tag=7)
def piernas(c):
    """Los calzones de lona y las botas de mina, con puntera de hierro."""
    m, w, e = c.m, c.w, c.e; H = lambda b, p, r, s=1, **k: c.huevo(w(b, p, s), N_(*r) * e, c.giro_w(b, s), **k); H('pelvis', (0, .930, -.020), (.205, .115, .170), k=.05, tag=8)
    for s in (1, -1):
        R, A = c.giro_m('thigh', s), c.giro_m('calf', s); H('pelvis', (.085, .900, -.085), (.098, .100, .080), s, k=.05, tag=8); c.huevo(m('thigh', (.016, .10, 0), s), N_(.118, .130, .124) * e, R, k=.05, tag=8); c.cap(m('thigh', (.004, .1, 0), s), m('thigh', (0, 1, 0), s), .112 * e, .084 * e, k=.05, tag=8); c.huevo(m('calf', (0, .10, -.004), s), N_(.092, .080, .092) * e, A, k=.04, tag=8); c.tubo([m('calf', (.082 * math.cos(t), .26 + .03 * math.sin(2 * t), -.004 + .084 * math.sin(t)), s) for t in np.linspace(0, 6.283, 15)], .0180 * e, k=.020, tag=8)
        c.cap(m('calf', (0, .34, -.004), s), m('calf', (0, .96, -.002), s), .088 * e, .062 * e, k=.006, tag=9); [c.tubo([m('calf', (r * math.cos(t), y, -.004 + r * math.sin(t)), s) for t in np.linspace(0, 6.283, 15)], .0090 * e, k=.004, tag=5) for y, r in ((.44, .087), (.70, .076))]
        B = c.giro_w('foot', s); W = lambda x, y, z: w('foot', (.089 + x, y, z), s); Bo = lambda x, y, z: w('ball', (.089 + x, y, z), s); c.huevo(W(0, .052, -.062), N_(.050, .054, .052) * e, B, k=.02, tag=9); c.cap(W(0, .100, -.030), W(.003, .054, .070), .060 * e, .046 * e, k=.03, tag=9); c.cap(W(.002, .046, .040), Bo(.006, .038, .112), .048 * e, .042 * e, k=.02, tag=9); c.huevo(Bo(.007, .036, .132), N_(.050, .036, .052) * e, B, k=.006, tag=1); c.cap(W(0, .010, -.066), W(.002, .012, .03), .046 * e, .044 * e, k=.004, tag=6, chata=(B[:, 1], 2.4)); c.cap(W(.002, .012, .02), Bo(.007, .011, .140), .044 * e, .050 * e, k=.004, tag=6, chata=(B[:, 1], 2.8))
MASAS = [('cuerpo', cuerpo, .0052), ('cabeza', cabeza, .0032), ('piernas', piernas, .0060), ('manos', manos, .0036)]
def carne(solo=None):
    esq, base = esqueleto(); O = dict(np.load(f'{D}/carne.npz')) if solo else {}
    for n, fn, h in MASAS:
        if solo and n not in solo: continue
        c = C.Carne(esq, base, ESC); fn(c); V, N, T, tg = c.malla(h); O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'g{n}': tg})
    np.savez(f'{D}/carne.npz', **O); return O
def partes_c(): esq, base = esqueleto(); L = []; [(lambda c: (fn(c), L.append(c)))(C.Carne(esq, base, ESC)) for n, fn, h in MASAS if n in ('cuerpo', 'piernas')]; return L

# ---------------------------------------------------------------- la jaula, el farol, el candado
NB = 8; R_J = ((-.176, .186), (-.150, .182), (0, .176), (.150, .170), (.235, .148), (.292, .094), (.318, .030)); CORONA = .322       # el perfil de la jaula: (altura, radio) en medidas de cabeza sin agrandar
def marco_j(c): R = c.giro_w('neck_01') @ f.rot((1, 0, 0), math.radians(-16)); o = c.w('Head', (0, 1.700, .012)); return (lambda p: o + (N_(*p) * c.e) @ R.T), R
def jaula(c):
    """Los barrotes, los aros y la corona de donde colgaba en el pozo. Da V, N, T y la etiqueta."""
    h, R = marco_j(c); e = c.e; O = []; ys = np.linspace(-.176, .318, 9); r = lambda y: np.interp(y, [a for a, _ in R_J], [b for _, b in R_J]); n = NB
    for k in range(n):
        a = 2 * math.pi * (k + .5) / n; tor = .05 * math.sin(k * 2.3); P = [h((r(y) * math.sin(a + tor * (y > -.1)), y, r(y) * math.cos(a + tor * (y > -.1)))) for y in ys]; O.append((*C.tubo_malla(np.array(P), .0100 * e, 5)[:3], 0))
    for y, g in ((-.170, .0175), (-.010, .0110), (.150, .0115), (.262, .0110)): O.append((*C.tubo_malla(np.array([h((r(y) * math.sin(a), y + .003 * math.sin(3 * a), r(y) * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 21)[:-1]]), g * e, 6 if g > .015 else 5, abierto=False, punta=False)[:3], 1))
    k = suelto(); k.huevo((0, .318, 0), (.038, .016, .038), k=.0); k.tubo([(.030 * math.cos(a), .356 + .030 * math.sin(a), 0) for a in np.linspace(0, 6.283, 17)], .0095, k=.004); k.tubo([(0, .392 + .034 * math.sin(a), .022 * math.cos(a)) for a in np.linspace(0, 5.2, 15)], .0085, k=.003)                                                                                # la argolla y medio eslabón roto
    V, N, T, _ = k.malla(.005); V, T, _, _ = C.reduce(V, T, 260); O.append((np.array([h(p) for p in V]), C.normales_de(np.array([h(p) for p in V]), T), T, 1)); V, N, T = junta([o[:3] for o in O]); return V, N, T, np.concatenate([np.full(len(o[0]), o[3]) for o in O])
def candado(c):
    """El candado que la cierra, colgando sobre el pecho."""
    h, R = marco_j(c); e = c.e; k = suelto(); k.caja((0, -.232, .196), (.036, .036, .0170), r=.010, k=.0); k.tubo([(.022 * math.cos(a), -.196 + .030 * math.sin(a), .196) for a in np.linspace(0, math.pi, 11)], .0085, k=.002, tag=1); k.huevo((0, -.226, .214), (.0095, .0095, .010), k=.002, op=QUITA, tag=7); k.caja((0, -.244, .214), (.0040, .0130, .010), k=.001, op=QUITA, tag=7); V, N, T, tg = k.malla(.0036); V = np.array([h(p) for p in V]); return V, C.normales_de(V, T), T, tg
def farol():
    """El farol de mina (en su propio sentido: cuelga del origen hacia -Y): el asa, el sombrerete, los cuatro parantes y la base. Aparte el vidrio, que es lo que se ve encendido de lejos."""
    k = suelto(); k.tubo([(.026 * math.cos(a), -.030 + .030 * math.sin(a), 0) for a in np.linspace(0, math.pi, 11)], .0055, k=.002, tag=1); k.cap((0, -.030, 0), (0, -.044, 0), .0200, .0440, k=.002); k.cap((0, -.048, 0), (0, -.052, 0), .0530, .0530, k=.002, chata=((0, 1.0, 0), 5.0)); k.cap((0, -.148, 0), (0, -.170, 0), .0520, .0470, k=.002, chata=((0, 1.0, 0), 2.2)); [k.cap((.0455 * math.cos(a), -.052, .0455 * math.sin(a)), (.0455 * math.cos(a), -.150, .0455 * math.sin(a)), .0056, .0056, k=.002, tag=1) for a in np.arange(4) * math.pi / 2 + .4]
    k.tubo([(.0470 * math.cos(a), -.100, .0470 * math.sin(a)) for a in np.linspace(0, 6.283, 19)], .0040, k=.002, tag=1); V, N, T, tg = k.malla(.0034); L = [(N_(math.cos(a) * r_, y, math.sin(a) * r_)) for y, r_ in ((-.150, .0360), (-.126, .0405), (-.100, .0415), (-.074, .0405), (-.050, .0360)) for a in np.linspace(0, 2 * math.pi, 9)[:-1]]; V2, T2 = C.loft(np.array(L).reshape(5, 8, 3)); return (V, N, T, tg), (V2, C.normales_de(V2, T2), T2)

# ---------------------------------------------------------------- las cadenas
def eslabones(P, paso=.105, largo=.066, ancho=.038, g=.0125, lados=4, seg=8, cerrada=False, fase=.4, frente=None):
    """Eslabones gordos por un camino, uno de canto y uno de plano. Da la malla, a qué largo del camino va cada punto y a qué eslabón pertenece."""
    P = np.asarray(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); en = lambda s: np.array([np.interp(s, L, P[:, k]) for k in range(3)]); n = max(1, int(round(L[-1] / paso))); paso = L[-1] / n; O, S, K = [], [], []; a = np.linspace(0, 2 * math.pi, seg + 1)[:-1]
    for i in range(n):
        s = (i + .5) * paso; p = en(s); d = u_(en(min(L[-1], s + .02)) - en(max(0, s - .02))); b = u_(np.cross(d, frente(p) if frente else N_(math.cos(.4), .1, math.sin(.4)))); x = b if i % 2 == 0 else u_(np.cross(d, b)); x = u_(x * math.cos(fase * (i % 3 - 1) * .5) + np.cross(d, x) * math.sin(fase * (i % 3 - 1) * .5)); V, N, T, _ = C.tubo_malla(p + d * (np.cos(a) * largo)[:, None] + x * (np.sin(a) * ancho)[:, None], g, lados, abierto=False, punta=False); O.append((V, N, T)); S.append(np.full(len(V), s)); K.append(np.full(len(V), i))
    V, N, T = junta(O); return V, N, T, np.concatenate(S), np.concatenate(K)
def vueltas(c, campo):
    """Por dónde lo cruzan las cadenas: dos en bandolera, que se cruzan sobre la panza y en la espalda."""
    S = lambda *q: c.w('spine_03', q); U = lambda *q: c.w('spine_01', q); O = []
    for P in ([S(-.170, 1.500, -.020), S(-.150, 1.460, .130), S(-.060, 1.330, .230), U(.090, 1.160, .290), U(.205, 1.060, .160), U(.215, 1.060, -.080), U(.060, 1.160, -.190), S(-.090, 1.360, -.230), S(-.160, 1.480, -.150)], [S(.175, 1.500, -.020), S(.150, 1.450, .140), S(.060, 1.300, .240), U(-.100, 1.120, .295), U(-.215, 1.030, .140), U(-.215, 1.040, -.090), U(-.050, 1.140, -.190), S(.090, 1.350, -.230), S(.165, 1.480, -.150)]):
        q = C.curva(np.array(P + P[:1]), 90); q = C.pega(q, campo, .020); O.append(q)
    return O
_QUIETA = []
def cadena_quieta(c):
    if not _QUIETA: _QUIETA.append(_cadena_quieta(c))
    return _QUIETA[0].copy()
def _cadena_quieta(c):
    """La cadena de la mano en el reposo: sale del puño, baja al piso y se queda atrás, por donde vino arrastrándola."""
    o, A = lugar_puno(c, -1, KG); s = np.arange(NC + 1) * LC; y0 = o[1] - .05; P = [o]; d = u_(N_(-.16, -1, -.02))
    for i in range(NC): p = P[-1] + d * LC; d = u_(N_(-.16, -1, -.02 - .10 * i)) if p[1] > .30 else u_(N_(-.42 + .62 * math.sin((i - 3) * .95), 0, -.72)); P.append(N_(p[0], max(p[1], .035), p[2]))
    from carcelero_clips import _latigo                                                                # y se deja caer de verdad: la forma del reposo es la que le queda al asentarse
    P = np.array(P); n = 100; cap = np.zeros((n, 1, 2, 3)); cap[:, 0, 0], cap[:, 0, 1] = c.w('calf', (0, .45, 0), -1), c.w('foot', (.09, .05, .05), -1); Q = _latigo(np.repeat(P[:1], n, 0), P, np.full(NC, LC), 12, 1 / 30, 9.8, 2.5, .036, cap, N_(.115), .035, 3.0, 0, 1, .35, 0.0, np.zeros((n, NC + 1, 3)), np.zeros(n), 60)[-1]
    for i in range(NC): Q[i + 1] = Q[i] + u_(Q[i + 1] - Q[i]) * LC
    return Q
def forrada(c):
    """Lo que le sobra de cadena, enrollado en el antebrazo derecho."""
    R = c.giro_m('lowerarm', -1); t = np.linspace(0, 2 * math.pi * 3.6, 80); y = .16 + .70 * t / t[-1]; r = np.interp(y, [.16, .30, .60, .90], [.094, .098, .078, .064]) * c.e; return np.array([c.m('lowerarm', (0, yy, 0), -1) + R @ N_(rr * math.cos(a), 0, rr * math.sin(a)) for a, yy, rr in zip(t, y, r)])
def mano_suelta(c, s, dedos, corte=.105):
    """Una mano de hueso sin dueño, con el muñón de los dos huesos del antebrazo (en su propio sentido: cuelga hacia -Y, el grillete en el origen)."""
    k = C.Carne(c.esq, c.base, c.e); os_.mano(k, s, dedos=dedos, g=1.62); i = c.esq.i['hand_l' if s > 0 else 'hand_r']; T, R = c.T[i], qmat(c.Q[i]) * N_(s, 1, 1); q = 1.62 * c.e; p = lambda v: T + R @ (N_(*v) * q)
    for x, z, l in ((.0, .014, 1.0), (-.004, -.012, .82)): k.tubo([p((x, .004, z * .8)), p((x, -.040, z)), p((x, -corte * l, z * 1.15))], N_(.0110, .0080, .0098) * q, k=.004, tag=2)
    V, N, T_, tg = k.malla(.0044); V = (V - T) @ (R * 1.0); V = V * [1, -1, 1] - N_(0, .035 * q / 1.0, 0) * [0, -1, 0]; V = V + [0, -.045 * q, 0]; n = (N @ R) * [1, -1, 1]; return V, C.normales_de(V, T_ if s < 0 else T_[:, ::-1]), (T_ if s < 0 else T_[:, ::-1]), tg
def grillete():
    """El grillete cerrado: la banda, el pasador y la argolla de arriba (el origen es la argolla)."""
    k = suelto(); k.tubo([(.058 * math.cos(a), -.100, .058 * math.sin(a)) for a in np.linspace(0, 6.283, 23)], .0190, k=.0); k.tubo([(.058 * math.cos(a), -.122, .058 * math.sin(a)) for a in np.linspace(0, 6.283, 23)], .0170, k=.010); k.huevo((0, -.111, 0), (.046, .06, .046), k=.002, op=QUITA, tag=4); k.caja((.070, -.111, 0), (.0130, .0260, .0170), k=.004, tag=1); k.tubo([(0, -.062 + .030 * math.sin(a), .030 * math.cos(a)) for a in np.linspace(0, 6.283, 17)], .0095, k=.004, tag=1); return k.malla(.0050)
MANOS_C = ((1, ((14, 26, 42, 30), (3, 22, 44, 30), (-8, 30, 46, 34), (-20, 36, 40, 34), (0, 0, 0)), (.055, .02)), (-1, ((20, 12, 30, 24), (6, 10, 34, 24), (-8, 14, 36, 26), (-22, 18, 38, 30), (0, 0, 0)), (-.050, .035)), (1, C.PUNO, (.0, -.055)))
def llaves():
    """El aro con las llaves (en su propio sentido: cuelga del origen hacia -Y): cuatro llaves tan largas como un antebrazo."""
    O = []; k = suelto(); R = .092; k.tubo([(R * math.sin(a), -R + R * math.cos(a), 0) for a in np.linspace(0, 6.283, 29)], .0105, k=.0); V, N, T, _ = k.malla(.0050); V, T, _, _ = C.reduce(V, T, 200); O.append((V, T, 0))
    for i, (a, l, g, z) in enumerate(((-.62, .265, .30, .020), (-.20, .310, -.16, -.014), (.20, .285, .34, .016), (.64, .245, -.30, -.022))):
        k = suelto(); k.tubo([(.034 * math.cos(b), -.030 + .036 * math.sin(b), 0) for b in np.linspace(0, 6.283, 17)], .0100, k=.0); k.cap((0, -.066, 0), (0, -l, 0), .0110, .0100, k=.004); k.huevo((0, -.078, 0), (.0170, .0090, .0170), k=.003); k.caja((.030, -l + .034, 0), (.0260, .0260, .0070), r=.002, k=.002); k.caja((.034, -l + .034, 0), (.0110, .0060, .02), k=.001, op=QUITA); (i % 2) and k.caja((-.020, -l + .024, 0), (.0170, .0140, .0065), k=.002); V, N, T, _ = k.malla(.0050); V, T, _, _ = C.reduce(V, T, 170); p = N_(R * math.sin(a), -R - R * math.cos(a), 0); A = f.rot((0, 0, 1), a * .55) @ f.rot((0, 1, 0), g * 3); O.append((V @ A.T + p + [0, .030, z], T, 1 + i))
    return O

# ---------------------------------------------------------------- el delantal
PISO = es.PISO; NT = (40, 60); FAJA = .273; COLS = (.17, .50, .83)
def tela(cuadros=56):
    S = partes_c(); c = S[0]; V, T = malla_junta(S, .0120, 15000); campo = campo_junto(S); nu, nv = NT; W = lambda b, x, y, z: c.w(b, (x, y, z)); fr = c.giro_w('pelvis')[:, 2] * [1, 0, 1]; fr = u_(fr); la = np.cross([0, 1.0, 0], fr); o = c.w('pelvis', (0, 1.0, 0)); F = []
    for b, y, x, z, co in (('spine_03', 1.425, .112, .190, .03), ('spine_03', 1.330, .150, .250, .05), ('spine_02', 1.190, .200, .300, .10), ('pelvis', 1.030, .235, .310, .15)): F.append([W(b, q * x, y, z - co * q * q) for q in (-1, -.5, 0, .5, 1)])
    for y, x, z, co in ((.760, .300, .400, .17), (.480, .335, .420, .17), (.230, .350, .430, .16), (.040, .360, .440, .15)): F.append([o * [1, 0, 1] + la * q * x + fr * (z - co * q * q) + [0, y, 0] for q in (-1, -.5, 0, .5, 1)])
    P, fu, fv = C.lamina(F, nu, nv); A = P.reshape(-1, 3); Q2, T2 = C.caras(nu, nv); u, v = (x.ravel() for x in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')); print('largo', np.linalg.norm(np.diff(P[nu // 2], axis=0), axis=1).sum().round(3), 'cinto', np.interp(F[3][2][1], P[nu // 2][::-1, 1], np.linspace(1, 0, nv)).round(3)); M = f.normales_malla(A, T2); M = M * np.sign(np.median(campo(A + M * .01)[0] - campo(A - M * .01)[0])); on = sm(FAJA + .03, FAJA + .35, v); A = A + M * (on * .022 * np.sin(u * 2 * math.pi * 2.6 + .5))[:, None]; A = C.aparta(A, campo, .016)
    X = C.suelta(dict(delantal=dict(V=A, quads=Q2, fijo=np.where((v < 1.6 / (nv - 1)) | (np.abs(v - FAJA) < .75 / (nv - 1)), 1.0, 0), masa=1.4, doblez=22.0, tension=40, corte=16, dist=.010, aire=1.0)), [(V, T), PISO], cuadros, [((.10, .05, -1), .2, .3)]); np.savez(f'{D}/tela.npz', delantal=C.aparta(X['delantal'], campo, .012))
def grilla(): X = np.load(f'{D}/tela.npz')['delantal'].reshape(*NT, 3); u, v = np.meshgrid(np.linspace(0, 1, NT[0]), np.linspace(0, 1, NT[1]), indexing='ij'); return np.concatenate([X, u[..., None], v[..., None]], 2)
def delantal():
    """El cuero cortado: el pecho con las esquinas redondas, los costados quemados, el ruedo gastado y tres parches cosidos encima."""
    G = C.afina(grilla(), 2); a, b, _ = G.shape; T = C.caras(a, b)[1]; P = G.reshape(-1, 5); u, v = P[:, 3], P[:, 4]; g = np.minimum(np.minimum(u - .008 - .010 * ondas(v, 11, 41), .992 - .010 * ondas(v, 9, 43) - u) * .8, .985 - .045 * (.5 + .5 * ondas(u, 5, 44)) - .030 * np.abs(ondas(u, 15, 45)) - v)
    for a_, v0, an in ((.36, .80, .018), (.70, .72, .016)): g = np.minimum(g, np.abs(u - a_ - .02 * ondas(v, 6, int(a_ * 90))) - an * np.clip((v - v0) / .14, -1, 1.2))
    v1, t1, at = C.recorta(P[:, :3], T, g, P[:, 3:]); O = [(v1, t1, at[:, 0], at[:, 1])]
    for cu_, cv_, au, av, gi in ((.34, .56, .105, .085, .12), (.66, .74, .090, .070, -.16), (.55, .20, .16, .050, .06)): X, Y = (u - cu_) * math.cos(gi) + (v - cv_) * 1.6 * math.sin(gi), ((v - cv_) * math.cos(gi) - (u - cu_) * .6 * math.sin(gi)); g2 = np.minimum(np.minimum(au - np.abs(X), av - np.abs(Y)), g); v2, t2, a2 = C.recorta(P[:, :3], T, g2, np.c_[P[:, 3:], np.minimum(au - np.abs(X), (av - np.abs(Y)) * 1.0)]); O.append((v2, t2, a2[:, 0], a2[:, 1], a2[:, 2]))
    return O

# ---------------------------------------------------------------- los huesos y el armado
CARNE_, CARNE_C, CARNE_H = c3(.395, .345, .310), c3(.565, .500, .445), c3(.190, .130, .125); ROJO, TIZNE = c3(.480, .185, .145), c3(.075, .066, .064); LONA, LONA_C, LONA_H = c3(.215, .205, .190), c3(.340, .325, .295), c3(.085, .078, .072); CUERO_, CUERO_C_, CUERO_H_ = c3(.215, .132, .082), c3(.400, .270, .170), c3(.078, .048, .034); FUEGO, FUEGO_C = c3(1.0, .56, .16), c3(1.0, .88, .58)
def huesos_completos():
    e, base = esqueleto(); c = C.Carne(e.copia(), base, ESC); g = lambda M: qnor(cu.qdem(M)); h, Rj = marco_j(c); e.agrega('jaula', 'neck_01', h((0, -.16, 0)), None); e.agrega('quijada', 'Head', marco_c(c)[0]((0, -.030, .004)), None)
    o, A = lugar_puno(c, -1, KG); e.agrega('arma_r', 'hand_r', o, g(A)); e.cadena('tela_cad', 'arma_r', cadena_quieta(c)); P = cadena_quieta(c)
    e.cadena('tela_farol', 'jaula', np.array([h((0, .310, 0)), h((0, .310, 0)) - N_(0, .150 * ESC, 0)])); e.agrega('luz_farol', 'tela_farol_1', h((0, .310, 0)) - N_(0, .104 * ESC, 0), None)
    for i, (s, d, (x, z)) in enumerate(MANOS_C): p = P[-1] + N_(x, .0, z); e.cadena(f'tela_g{i + 1}', f'tela_cad_{NC}', np.array([p, p + u_(u_((P[-1] - P[-2]) * [1, 0, 1]) + N_(x * 5, 0, z * 4)) * .30]))
    b = c.w('pelvis', (-.235, 1.045, .130)); e.cadena('tela_llaves', 'pelvis', np.array([b, b - N_(0, .150, 0), b - N_(0, .42, 0)])); G = grilla()[..., :3]
    for k, u in zip('def', COLS): e.cadena(f'tela_{k}', 'pelvis', np.array([G[int(round(u * (NT[0] - 1))), int(round(v * (NT[1] - 1)))] for v in (FAJA + .03, FAJA + .18, FAJA + .34, FAJA + .50, .985)]))
    return e
def pesos_delantal(esq, V, u, v):
    nb = len(esq.n); M = np.zeros((len(V), nb)); q = v / FAJA; a = sm(.60, .15, q); b = sm(.70, 1.0, q); M[:, esq.i['spine_03']] = a; M[:, esq.i['pelvis']] = b; r = np.clip(1 - a - b, 0, 1); M[:, esq.i['spine_02']] = r * .6; M[:, esq.i['spine_01']] = r * .4; M /= M.sum(1, keepdims=True); return a_cadenas(esq, V, M, ('tela_d', 'tela_e', 'tela_f'), COLS, u, np.clip((v - FAJA - .03) / (.985 - FAJA - .03), 0, 1), sm(FAJA + .01, FAJA + .12, v))
def pinta_carne(V, N, T, tg, s0, rojo=None, tizne=.5):
    K, n1, n2, cv = C.manto(V, N, T, CARNE_, CARNE_C, CARNE_H, s0, 6, .35, .45); K = mez(K, ROJO, sm(.05, .55, rn(V, 5, s0 + 3, 3)) * .30); K = mez(K, TIZNE, sm(.12, .6, rn(V, 11, s0 + 4, 3) + .25 * N[:, 1]) * tizne)
    if rojo is not None: K = mez(K, ROJO * .85, rojo)
    ve = np.exp(-((rn(V, 13, s0 + 6, 2)) / .035) ** 2) * sm(.0, .3, rn(V, 4, s0 + 7, 2)); K = mez(K, c3(.300, .270, .330), ve * .40); return np.clip(K, 0, 1), np.stack([.52 + .20 * sm(0, .5, n1), 0 * n1, .10 + 0 * n1, 0 * n1], 1)
def pinta_cara(V, N, T, tg, p):
    import inspect; la = 'labio_c' if 'labio_c' in inspect.signature(gc.pinta_piel).parameters else 'labio'; r = gc.pinta_piel(V, N, T, tg, p, CARA, (.560, .462, .400), 1030, iris=(.74, .74, .70), **{la: (.400, .225, .200)}, rubor=1.4, ojera=1.6, arruga=1.0, tizne=.9, ceniza=.6, quema=(((0, .105, .020), .075, .85), ((.05, .06, .05), .030, .6))); K, M = r[0].copy(), r[1].copy(); K[tg == 7] = c3(.62, .53, .33); K = np.where((tg == 5)[:, None], mez(K, ROJO * 1.1, .8), K); return np.clip(K * [.86, .86, .88], 0, 1), M
def pinta_fierro(V, N, T, s0, pelado=.25, tizne=.4):
    """Hierro de mina: casi negro, con óxido, y claro solo por arriba, donde roza."""
    n1, n2 = rn(V, 12, s0, 3), rn(V, 40, s0 + 1, 2); K = mez(c3(.118, .112, .112), c3(.205, .195, .190), sm(-.2, .5, n1)); her = sm(.05, .45, n2 * .7 + n1 * .5); K = mez(K, c3(.300, .150, .078), her * .75); cl = sm(.35, .95, N[:, 1] + .3 * n2) * pelado; K = mez(K, c3(.520, .520, .510), cl); K = mez(K, TIZNE * .8, sm(.1, .6, -n1) * tizne); return np.clip(K, 0, 1), np.stack([.58 + .25 * her - .15 * cl, .55 * (1 - her), 0 * n1, 0 * n1], 1)
def armar(cuaja=True):
    Z = np.load(f'{D}/carne.npz'); esq = huesos_completos(); nb = len(esq.n); todos = np.arange(nb); post, base = esqueleto(); c = C.Carne(post, base, ESC); L = []; TT, QQ = esq.mundo(); Mm = lambda b: (TT[esq.i[b]], qmat(QQ[esq.i[b]])); G = {n: tuple(Z[a + n] for a in 'VNTg') for n, _, _ in MASAS}; S = partes_c(); campo = campo_junto(S); from scipy.spatial import cKDTree
    # la piel: roja donde la cadena aprieta
    VU_ = vueltas(c, campo); ap = cKDTree(np.concatenate(VU_)); V, N, T, tg = G['cuerpo']; cc = C.Carne(post, base, ESC); cuerpo(cc); I, W = C.pesos_carne(V, cc, [b for b in cu.NUCLEO if not b.startswith(('ball', 'hand', 'foot', 'calf'))]); d = ap.query(V)[0]; V = V - N * (.014 * np.exp(-(d / .040) ** 2))[:, None]; N = f.normales_malla(V, T); K, M = pinta_carne(V, N, T, tg, 1010, np.exp(-(d / .060) ** 2) * .75, .55); K = mez(K, CARNE_H * .7, (tg == 3) * .7); at_d = cKDTree(grilla()[..., :3].reshape(-1, 3)[grilla()[..., 4].ravel() < .5]).query(V)[0]; V = V - N * (.020 * sm(.075, .030, at_d))[:, None]
    L.append(Masa('cuerpo', V, N, T, K, M, (I, W), C.parte_de(T, I, W, esq), 0, 1, 3300, np.where(d < .05, 1.2, .9), color=.016, liviana=.27)); piel = (V[::4], I[::4], W[::4])
    V, N, T, tg = G['manos']; iz = V[:, 0] > 0; I = np.zeros((len(V), 4), int); I[:, 0] = np.where(iz, esq.i['hand_l'], esq.i['hand_r']); W = np.zeros((len(V), 4)); W[:, 0] = 1; K, M = pinta_carne(V, N, T, tg, 1020, None, .9); K[tg == 5] = c3(.30, .25, .17); L.append(Masa('manos', V, N, T, K, M, (I, W), np.where(iz[T[:, 0]], 3, 5), 0, 1, 1300, None, color=.012, liviana=.26))
    h, R, e = marco_c(c); V, N, T, tg = G['cabeza']; p = (V - h((0, 0, 0))) @ R / e; K, M = pinta_cara(V, N, T, tg, p)
    wq = sm(-.062, -.082, p[:, 1]) * sm(-.03, .02, p[:, 2]); X = np.zeros((len(V), nb)); X[:, esq.i['Head']] = 1 - wq; X[:, esq.i['quijada']] = wq; L.append(Masa('cabeza', V, N, T, K, M, C.mejores(X, todos), 1, 0, 1, 1500, np.where(np.isin(tg, (1, 2, 3, 4, 7)), 2.0, np.where((p[:, 2] > .02) & (p[:, 1] < .05), 1.4, .5)), color=.012, liviana=.34))
    V, N, T, tg = G['piernas']; cp = C.Carne(post, base, ESC); piernas(cp); I, W = C.pesos_carne(V, cp, ['pelvis', 'spine_01', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']); K, n1, n2, cv = C.manto(V, N, T, LONA, LONA_C, LONA_H, 1040, 6, .6, .5); Kb, Mb = pinta_acero(V, N, T, np.where(tg == 1, 0, 0), 1044, 0, .9); cu_ = mez(mez(CUERO_, CUERO_C_, sm(.5, .72, cv)), CUERO_H_, sm(.46, .30, cv)); K = np.where((tg == 9)[:, None], cu_ * .52, K); K = np.where((tg == 5)[:, None], cu_ * .5, K); K = np.where((tg == 6)[:, None], CUERO_H_ * .8, K); K = np.where((tg == 1)[:, None], Kb, K); M = np.tile([.80, 0, .05, 0], (len(V), 1)); M = np.where((tg == 1)[:, None], Mb, M); b = sm(.35, .75, sm(.30, -.02, V[:, 1]) + .55 * n1) * .8; K = mez(K, mez(BARRO, BARRO_S, sm(-.2, .4, n2)), b); L.append(Masa('piernas', V, N, T, K, M, (I, W), C.parte_de(T, I, W, esq), 0, 1, 1700, None, color=.02, liviana=.24))
    # la jaula, el candado, el farol
    V, N, T, tg = jaula(c); K, M = pinta_fierro(V, N, T, 1050, .30, .3); L.append(Masa('jaula', V, N, T, K, M, C.uno(len(V), esq.i['jaula']), 1, 0, 1, 9999, liviana=.42)); V, N, T, tg = candado(c); K, M = pinta_acero(V, N, T, np.where(tg == 0, 2, tg), 1054, .3, .6); L.append(Masa('candado', V, N, T, K, M, C.uno(len(V), esq.i['jaula']), 1, 0, 1, 260, None, liviana=.35))
    o = TT[esq.i['tela_farol_1']]; (V, N, T, tg), (V2, N2, T2) = farol(); K, M = pinta_acero(V, N, T, np.where(tg == 1, 1, 2), 1056, .1, .5); L.append(Masa('farol', V * ESC + o, N, T, K, M, C.uno(len(V), esq.i['tela_farol_1']), 1, 0, 1, 620, None, liviana=.32)); y = (V2[:, 1] - V2[:, 1].min()) / np.ptp(V2[:, 1]); L.append(Masa('llama', V2 * ESC + o, N2, T2, mez(FUEGO, FUEGO_C, np.exp(-((y - .42) / .26) ** 2)), np.c_[np.full(len(V2), .22), np.zeros((len(V2), 2)), .30 + .70 * np.exp(-((y - .42) / .30) ** 2)], C.uno(len(V2), esq.i['tela_farol_1']), 1, 0, 1, 9999, liviana=.7))
    # las cadenas: las que lo envuelven, la del antebrazo y la de la mano
    for i, P in enumerate(VU_): V, N, T, s_, ie = eslabones(P, .112, frente=lambda p: campo(p[None])[1][0]); ce = np.array([V[ie == j].mean(0) for j in range(ie.max() + 1)]); X = C.copia_pesos(ce, *piel, nb=nb); K, M = pinta_fierro(V, N, T, 1060 + i, .28); L.append(Masa(f'vuelta{i}', V, N, T, K, M, tuple(a[ie] for a in C.mejores(X, todos)), 0, 0, 1, 9999, liviana=.34))
    V, N, T, s_, ie = eslabones(forrada(c), .112, .066, .036, .0125, seg=7); K, M = pinta_fierro(V, N, T, 1066, .30); L.append(Masa('forrada', V, N, T, K, M, C.uno(len(V), esq.i['lowerarm_r']), 5, 0, 1, 9999, liviana=.34))
    P = cadena_quieta(c); V, N, T, s_, ie = eslabones(P, .108, .068, .040, .0140); jb = np.clip((s_ / LC).astype(int), 0, NC - 1); K, M = pinta_fierro(V, N, T, 1068, .62, .1); I = np.zeros((len(V), 4), int); I[:, 0] = np.array([esq.i[f'tela_cad_{j + 1}'] for j in range(NC)])[jb]; W = np.zeros((len(V), 4)); W[:, 0] = 1; L.append(Masa('cadena', V, N, T, K, M, (I, W), 11, 0, .3, 9999, liviana=.40))
    k = suelto(); k.tubo([(.052 * math.cos(a), 0, .052 * math.sin(a)) for a in np.linspace(0, 6.283, 21)], .0150, k=.0); V, N, T, _ = k.malla(.006); V = V + P[-1]; K, M = pinta_fierro(V, N, T, 1070, .6, .1); L.append(Masa('argolla', V, N, T, K, M, C.uno(len(V), esq.i[f'tela_cad_{NC}']), 11, 0, .3, 160, None, liviana=.5))
    for i, (s, dd, _) in enumerate(MANOS_C):
        o, A = Mm(f'tela_g{i + 1}_1'); A = A * [1, -1, 1] * [-1, 1, 1]; V, N, T, tg = grillete(); K, M = pinta_fierro(V, N, T, 1072 + i, .45, .2); L.append(Masa(f'grillete{i}', V @ A.T + o, N @ A.T, T, K, M, C.uno(len(V), esq.i[f'tela_g{i + 1}_1']), 11, 0, .3, 200, None, liviana=.35)); V, N, T, tg = mano_suelta(c, s, dd); V = V + [0, -.110, 0]; K, M = pinta_hueso(V, N, T, tg, 1080 + i, .35, sucio=1.2); L.append(Masa(f'mano{i}', V @ A.T + o, N @ A.T, T, K, M, C.uno(len(V), esq.i[f'tela_g{i + 1}_1']), 11, 0, .3, 380, None, color=.02, liviana=.30))
    # el delantal con sus parches, el cinto, los tirantes y las llaves
    cs = c.w('spine_01', (0, 1.05, 0))
    for i, X in enumerate(delantal()):
        v, t, u, x = X[:4]; N = C.normales_de(v, t); dd = (v - cs) * [1, 0, 1]
        if (N * dd).sum(1).mean() < 0: N, t = -N, t[:, ::-1]
        K, n1, n2, cv = C.manto(v, N, t, CUERO_, CUERO_C_, CUERO_H_, 1090 + 5 * i, 7, .8, .5)
        if i: K = K * ((1.32, .74, 1.18)[i - 1]); K = mez(K, CUERO_C_ * 1.35, (np.abs(X[4] - .012) < .0055) * (np.sin(u * 260 + x * 420) > -.1) * .8); v = v + N * .0075
        else: K = mez(K, TIZNE, sm(.62, 1.0, x + .14 * n1) * .75); K = mez(K, c3(.330, .085, .060), sm(.12, .5, rn(v, 7, 1093, 3)) * sm(.20, .45, x) * sm(.9, .6, x) * .55); K = mez(K, CUERO_C_ * 1.1, sm(.035, .012, np.minimum(u, 1 - u)) * .6)
        L.append(Masa(f'delantal{i}', v, N, t, np.clip(K, 0, 1), np.stack([.62 + .2 * sm(0, .5, n1), 0 * n1, .05 + 0 * n1, 0 * n1], 1), C.mejores(pesos_delantal(esq, v, u, x), todos), 10, 0, np.clip(1.15 - .95 * x, .2, 1), (1500, 150, 130, 130)[i], None, color=.006, borde=30.0, liviana=.24))
    k = C.Carne(post, base, ESC); [k.tubo(list(np.concatenate([(lambda P, dd, t: P + dd * (.014 + .030 * np.exp(-((((t + math.pi) % (2 * math.pi)) - math.pi) / 1.15) ** 6))[:, None])(*C.cerco(c, campo, 'pelvis', 1.022 + d, 40, off=.0, ladea=-.010))] * 1 + [(lambda P, dd, t: P + dd * (.014 + .030 * np.exp(-((((t + math.pi) % (2 * math.pi)) - math.pi) / 1.15) ** 6))[:, None])(*C.cerco(c, campo, 'pelvis', 1.022 + d, 40, off=.0, ladea=-.010))[:1]])), .0150 * ESC, k=.010, tag=5) for d in (-.026, 0, .026)]; zb = float(((C.cerco(c, campo, 'pelvis', 1.022, 40, off=.0, ladea=-.010)[0][0] - c.w('pelvis', (0, 1.012, 0))) @ c.giro_w('pelvis')[:, 2]) / ESC) + .052; k.caja(c.w('pelvis', (0, 1.012, zb)), N_(.052, .050, .010) * ESC, c.giro_w('pelvis'), .008 * ESC, k=.002, tag=1); k.caja(c.w('pelvis', (0, 1.012, zb + .012)), N_(.030, .029, .014) * ESC, c.giro_w('pelvis'), .004, k=.002, op=QUITA, tag=4); k.cap(c.w('pelvis', (0, 1.046, zb + .012)), c.w('pelvis', (0, .978, zb + .012)), .0080 * ESC, .0080 * ESC, k=.001, tag=1); V, N, T, tg = k.malla(.0060); d_, nn = campo(V); K, M = pinta_acero(V, N, T, tg, 1110, 0, .9); L.append(Masa('cinto', V, N, T, K, M, C.uno(len(V), esq.i['pelvis']), 0, 0, 1, 560, None, liviana=.26))
    for s in (1, -1): P = C.pega(C.curva(np.array([c.w('spine_03', q, s) for q in ((.105, 1.420, .180), (.140, 1.520, .060), (.120, 1.530, -.090), (.030, 1.400, -.215))] + [c.w('spine_01', (-.100, 1.080, -.190), s)]), 26), campo, .010); v, n, t = C.correa(P, campo(P)[1], (1, .2, 0), .062, .014, cerrada=False); X = C.copia_pesos(v, *piel, nb=nb); L.append(Masa(f'tirante{s}', v, n, t, mez(CUERO_, CUERO_C_, sm(-.1, .5, rn(v, 20, 1112, 2))) * .8, (.7, 0, 0, 0), C.mejores(X, todos), 0, 0, 1, 9999, liviana=.4))
    o = TT[esq.i['tela_llaves_1']]; R = c.giro_w('pelvis') @ f.rot((0, 1, 0), math.radians(-34))
    for V, T, i in llaves(): V = V * 1.05 @ R.T + o; N = C.normales_de(V, T); K, M = pinta_acero(V, N, T, np.full(len(V), 2 if i in (2, 4) else 0), 1120 + i, .25, .8); L.append(Masa(f'llave{i}', V, N, T, K, M, C.uno(len(V), esq.i['tela_llaves_1' if i == 0 else 'tela_llaves_2']), 0, 0, .5, 9999, liviana=.36))
    for p, b in ((1, 'neck_01'), (2, 'clavicle_l'), (3, 'upperarm_l'), (4, 'clavicle_r'), (5, 'upperarm_r'), (6, 'pelvis'), (7, 'thigh_l'), (8, 'pelvis'), (9, 'thigh_r')): o = TT[esq.i[b]]; V = o + N_([0, .004, 0], [.004, -.002, 0], [-.004, -.002, 0], [0, 0, .004]); T = np.array([[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 2, 1]], np.int32); L.append(Masa(f'tapa{p}', V, C.normales_de(V, T), T, CARNE_H, (.6, 0, 0, 0), C.uno(4, esq.i[b]), 100 + p, 0, 1, 9999, liviana=1))
    for m in L: m.liviana = LIVIANA.get(m.nombre.rstrip('-0123456789'), m.liviana)
    if cuaja:
        for m in L: m.cuaja()
        C.oclusion_j([m for m in L if not m.nombre.startswith(('tapa', 'llama', 'cadena', 'argolla', 'grillete', 'mano0', 'mano1', 'mano2'))], h=.018)
        for m in L:
            if m.nombre == 'llama': j = list(m.j); j[6] = np.ones(len(j[0])); m.j = tuple(j)
    return L, esq
LIVIANA = dict(cuerpo=.21, cabeza=.25, manos=.22, piernas=.18, jaula=.36, farol=.25, vuelta=.24, forrada=.23, cadena=.33, mano=.22, llave=.28, delantal=.18, cinto=.22)      # la versión liviana entra en 6 mil: lo que más se nota (la jaula, la cadena) es lo que menos pierde
VARIANTES = [dict(n='carcelero', grupos=[], peso=1)]
CUELGAN = {'tela_cad': dict(rigidez=60, peso=2.4, viento=0, freno=.4, fija=True), **{f'tela_g{i}': dict(rigidez=40, peso=1.6, viento=0, freno=.35, fija=True) for i in (1, 2, 3)}, **{f'tela_{a}': dict(rigidez=60, peso=1.6, viento=.12, freno=.5, fija=True) for a in 'def'}, 'tela_llaves': dict(rigidez=30, peso=1.8, viento=.02, freno=.3), 'tela_farol': dict(rigidez=22, peso=1.4, viento=.05, freno=.22)}
CAD = {**{f'tela_{a}': dict(dureza=.18, freno=3.4, radio=.045, tope=-.03, arrastre=.45) for a in 'def'}, 'tela_llaves': dict(dureza=.0, freno=1.0, radio=.050, tope=.02), 'tela_farol': dict(dureza=.0, freno=.55, radio=.04, punta=.19, tope=-.04)}
CAPS = [('thigh_l', 'calf_l', .150), ('calf_l', 'foot_l', .110), ('thigh_r', 'calf_r', .150), ('calf_r', 'foot_r', .110), ('pelvis', 'spine_01', .230, (0, 0, 0), (0, 0, .06))]
def paso_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)
ALTO, FICHA_ID = 2.50, 'carcelero'; ORDEN = ('quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'rodear_l', 'rodear_r', 'atacar_1', 'atacar_2', 'halar', 'golpe_piso', 'rugir', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2')
FICHA = dict(
    talla=1.0, alto=2.50, peso=2.4, cortes=False, grupos={}, nota='El carcelero, jefe del Pozo Profundo. La cadena llega a unos tres metros del cuerpo (seis celdas y media). El farol de la jaula cuelga de su propio resorte: su luz se mece con cada golpe. No se corta: muere con morir_1 y el farol queda prendido.',
    variantes=VARIANTES, luces=dict(luz_farol=dict(color=[5.0, 2.25, .62], alcance=12, tipo='farol', nota='cuelga adentro de la jaula y se mece')),
    acciones=dict(quieto=paso_('quieto', .28), espera=paso_('quieto_2', .3, cada=[8, 17], nota='alza la cadena y mira las manos'), alerta=paso_('alerta', .12), atacar=[paso_('atacar_1', .10, prob=3, nota='una vuelta sobre la cabeza y el latigazo de lado a lado'), paso_('atacar_2', .10, prob=2, nota='de arriba abajo con las dos manos')],
        halar=paso_('halar', .10, nota='suelta: la cadena sale; engancha: llega estirada; golpe: el tirón'), golpe_piso=paso_('golpe_piso', .10, nota='los dos puños al piso'), rugir=paso_('rugir', .12, nota='sacude la jaula y el farol bailotea'), herido=dict(frente=paso_('herido_f', .05), espalda=paso_('herido_b', .05)), aturdido=paso_('aturdido', .2), morir=[paso_('morir_1', .1), paso_('morir_2', .1)]),
    marchas=[dict(clip='caminar', hasta=3.4), dict(clip='correr', desde=3.4)], mezclaMarchas=.22)

if __name__ == '__main__':
    import pickle; q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; ar = sys.argv[2:]
    if q == 'carne':
        Z = carne(ar[0].split(',') if ar else None); X = [tuple(Z[a + n] for a in 'VNTg') for n, _, _ in MASAS]; C.crudo(X, f'{D}/carne.png', k=5, tam=(104, 132), pie=(52, 112)); post, base = esqueleto(); c = C.Carne(post, base, ESC); h, R, e = marco_c(c); V, N, T, tg = X[1]; K, M = pinta_cara(V, N, T, tg, (V - h((0, 0, 0))) @ R / e); A = np.concatenate([K, np.ones((len(V), 1))], 1); Gg = f.rot((1, 0, 0), math.radians(-10)); C.hoja([C.pinta((V - h((0, 0, 0))) @ R @ Gg.T + [0, .20, 0], N @ R @ Gg.T, A, M, T, r, 14, (26, 28), luz=C.DIA, pie=(13, 22)) for r in (45, 5, -45, 90, 135)], 5, 1, f'{D}/cabeza.png')
    if q == 'tela':
        if 'ver' not in ar: tela()
        X = delantal(); print([len(x[1]) for x in X]); V, T = malla_junta(partes_c(), .009, 60000); C.crudo([(V, C.normales_de(V, T), T, (.62, .52, .46))] + [(x[0], C.normales_de(x[0], x[1]), x[1], co) for x, co in zip(X, ((.32, .2, .13), (.5, .34, .2), (.2, .12, .08), (.45, .3, .2)))], f'{D}/tela.png', k=5, chico=False, tam=(104, 132), pie=(52, 112))
    if q == 'armar':
        L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L}); print(len(esq.n), 'huesos'); X = C.juntos(L, []); print('carcelero', len(X[2])); mirar(*X[:3], X[3], X[4], f'{D}/v_carcelero.png', k=6, tam=(112, 140), pie=(56, 116))
    if q == 'exportar': import carcelero_clips as oc; mo = sys.modules['__main__']; oc.exporta(mo, oc.Carcelero, ar[0].split(',') if ar else None)
    if q == 'retrato': L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); m, t = (ar[0] if ar else 'quieto:0.3').split(':'); X = lector()(SALE); k, r, qq = X.clips[m]; i = min(int(float(t) * k['fps']), k['cuadros'] - 1); C.retrato(L, esq, ar[2] if len(ar) > 2 else f'{D}/retrato.png', [], qq[i], r[i], float(ar[1]) if len(ar) > 1 else 28, expo=float(C.os.environ.get('EXPO', .8)))
