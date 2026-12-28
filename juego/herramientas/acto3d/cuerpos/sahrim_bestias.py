"""La familia de las bestias de Sahrim (acto 2 en 3D, 28 dic 2026): lo que comparten `chacal.py`, `escorpion_gigante.py`, `gusano_de_arena.py`, `escarabajo.py`, `camello.py` y `buitre.py`.
Va encima de `comun_bestias.py` (el barro, la malla pareja, los pesos, el archivo, el visor), `marchas.py` (curvas, pasos y gestos por claves) y `comun_alimanas.py` (muchas patas, pistas, piezas duras).
  1. `Erguido`: un cuerpo parado sobre dos patas de perro o de cabra (corvejón y dedos), con brazos por ángulos o clavados en el piso (para el que corre en cuatro).
  2. `fajas_de` y `colgajo`: vendas enrolladas en un miembro (van en el esculpido, no gastan malla) y las puntas sueltas que cuelgan de dos o tres huesos con resorte.
  3. `Junta`: arma las piezas de un cuerpo (pegadas a un hueso, duras, con la piel de abajo) sin repetir lo de siempre.
  4. La luz del desierto y la de la cueva para el visor, las láminas, y `entrega`: oclusión por variantes, liviana, archivo, ficha y examen.
"""
import os, sys, math, json, pickle, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; o = ma.onda
esp = lambda p: v3(p) * [-1, 1, 1]

# ------------------------------------------------------------------ la luz de esta tierra, para mirar sin el motor
cb.LUCES['desierto'] = dict(dir=[((-.62, .74, .30), (3.9, 3.35, 2.45)), ((.70, .45, .55), (.22, .30, .46))], pun=[], cielo=(.40, .50, .66), suelo=(.42, .32, .19), expo=.92, borde=.35, fondo=(.33, .24, .13))
cb.LUCES['cueva'] = dict(dir=[((-.50, .80, .30), (.42, .48, .62)), ((.85, .30, -.65), (.30, .34, .48))], pun=[((.55, .9, 1.1), (3.4, 2.3, 1.2), 5.0)], cielo=(.085, .095, .12), suelo=(.045, .038, .026), expo=1.05, borde=1.0, fondo=(.012, .011, .010))

# ------------------------------------------------------------------ el que anda parado
def dos(A, C, l1, l2, polo, M1, M2):
    """Los giros de dos huesos que van de A a C doblando hacia `polo`, y dónde queda la coyuntura."""
    B, C2 = ma.codo(A, C, l1, l2, polo); n = uni(np.cross(B - A, C2 - B)); return ma.marco(B - A, n) @ M1.T, ma.marco(C2 - B, n) @ M2.T, B, C2
class Erguido(ma.Bicho):
    """Huesos: pelvis, spine_01..03, neck_01, neck_02, Head, quijada; clavicle, upperarm, lowerarm, hand, dedos_1, dedos_2; thigh, calf, foot, ball. En reposo los brazos cuelgan (los dedos a -y, la palma hacia el muslo).
    Una postura: x y z guinada cabeceo alabeo (la cadera), arco lado tuerce (el espinazo), cuello (+ sube) cuello_y cuello_r cabeza_p cabeza_y cabeza_r estable, boca, y lo de `sueltos`.
    Piernas tl y tr como en marchas.py. Brazos al y ar (grados): _a adelante, _d afuera, _w girado sobre la vertical, _t el codo hacia afuera, _b codo, _tw la palma, _m muñeca, _n muñeca de lado, _f dedos que cierran, _h el hombro alzado;
    y clavados: _k (0 a 1), _x _y _z dónde apoya el nudillo en el mundo, _p cuánto va parada la mano, _o el codo hacia afuera."""
    def __init__(s, E, punta, sueltos=(), estira=(), plomada=()):
        s.E = E; s.plomada = {E[n]: k for n, k in plomada}; s.acople = 1.0; s.lejos = {}; s.anota, s.anotaE = [], []; s.pistas, s.escalas = [], [(E[n], q) for n, q in estira]; s.P = {}
        for l, m in (('l', v3), ('r', esp)): s.P['t' + l] = ma.Pata(E, 't' + l, [f'{h}_{l}' for h in ('thigh', 'calf', 'foot', 'ball')], False, m(punta))
        s.su = {}; [s.su.setdefault(E[n], []).append((q, e)) for n, q, e in sueltos]; s.br = {}
        for l, sg in (('l', 1), ('r', -1)):
            i = [E[f'{h}_{l}'] for h in ('clavicle', 'upperarm', 'lowerarm', 'hand', 'dedos_1', 'dedos_2')] if f'dedos_1_{l}' in E.n else [E[f'{h}_{l}'] for h in ('clavicle', 'upperarm', 'lowerarm', 'hand')] + [E[f'dedos_{l}_1'], E[f'dedos_{l}_2']]
            a = [E.a[k] for k in i]; d1, d2 = a[2] - a[1], a[3] - a[2]; n = uni(np.cross(d1, d2)); s.br['a' + l] = dict(i=i, sg=sg, l1=float(np.linalg.norm(d1)), l2=float(np.linalg.norm(d2)), M1=ma.marco(d1, n), M2=ma.marco(d2, n), nud=a[4] - a[3])
        s.tr = [E[n] for n in ('pelvis', 'spine_01', 'spine_02', 'spine_03')]; s.cu = [E['neck_01'], E['neck_02']]; s.ca = E['Head']; s.qu = E['quijada'] if 'quijada' in E.n else None
    def _pata(s, p, k, L, R, O, P0, P4):
        """La de siempre, con la rodilla que dobla para adelante de la pierna y no del tronco (al correr, con el pie atrás y arriba, se daba vuelta en un cuadro)."""
        Rt = R[P0]; f = lambda q: float(p.get(k + '_' + q, 0)); e = Rt.T @ (L.suelo + v3(f('x'), f('y'), f('z')) - O[P0] - Rt @ (L.a - s.E.a[P0])); e0 = L.suelo - L.a; p = dict(p); p[k + '_p'] = f('p') - math.degrees(math.atan2(e[2], -e[1]) - math.atan2(e0[2], -e0[1])); return super()._pata(p, k, L, R, O, P0, P4)
    def posar(s, p):
        E, g, r = s.E, lambda k, d=0.0: float(p.get(k, d)), math.radians; n = len(E); R, O = [None] * n, [None] * n; raiz = v3(g('x'), g('y'), g('z')); G = dict(x=rx, y=ry, z=rz)
        R[s.tr[0]] = ry(r(g('guinada'))) @ rx(r(g('cabeceo'))) @ rz(r(g('alabeo'))); O[s.tr[0]] = E.a[s.tr[0]] + raiz; pon = lambda i: O.__setitem__(i, O[E.p[i]] + R[E.p[i]] @ (E.a[i] - E.a[E.p[i]]))
        for i, w in zip(s.tr[1:], (.26, .36, .38)): pon(i); R[i] = R[E.p[i]] @ ry(r(g('tuerce') * w)) @ rx(r(g('arco') * w)) @ rz(r(g('lado') * w))
        pe = s.tr[-1]; Y = ry(r(g('guinada') + .7 * g('tuerce'))); es = g('estable', .6); base = R[pe]
        for j, i in enumerate(s.cu): pon(i); R[i] = ma.slerp(base, Y, es * (.35 + .30 * j)) @ ry(r(g('cuello_y') * (.45 + .1 * j))) @ rx(-r(g('cuello') * (.55 + .1 * j))) @ rz(r(g('cuello_r') * .5))
        i = s.ca; pon(i); R[i] = ma.slerp(base, Y, es) @ ry(r(g('cuello_y') + g('cabeza_y'))) @ rx(r(g('cabeza_p'))) @ rz(r(g('cabeza_r')))
        if s.qu is not None: pon(s.qu); R[s.qu] = R[i] @ rx(r(max(-18.0, g('boca'))))
        for k, L in s.P.items(): pon(L.h[0]); s._pata(p, k, L, R, O, s.tr[0], pe)
        for k, b in s.br.items():
            i, sg = b['i'], b['sg']; q = lambda e, d=0.0: g(k + '_' + e, d); pon(i[0]); R[i[0]] = R[pe] @ rz(sg * r(q('h'))) @ ry(-sg * r(q('e'))); pon(i[1]); A = O[i[1]]; U = R[i[0]] @ ry(sg * r(q('w'))) @ rz(sg * r(q('d'))) @ rx(-r(q('a'))) @ ry(sg * r(q('t'))); F = U @ rx(-r(q('b'))); H = F @ ry(sg * r(q('tw'))) @ rx(-r(q('m'))) @ rz(sg * r(q('n'))); w = min(1.0, max(0.0, q('k')))
            if w > 0:      # la mano en el piso
                pa = r(q('p', 38)); Yo = Y @ ry(sg * r(q('g', 0))); H2 = Yo @ rx(-(math.pi / 2 - pa)) @ ry(sg * r(q('u', 90))); X = v3(q('x'), q('y'), q('z')); mu = X - H2 @ b['nud']; po = Y @ v3(sg * q('o', .35), .1, -1); d = mu - A; al_ = (b['l1'] + b['l2']) * .999
                if np.linalg.norm(d) > al_: s.lejos[k] = max(s.lejos.get(k, 0), float(np.linalg.norm(d) - al_)) if w > .98 else s.lejos.get(k, 0)
                U2, F2, _, _ = dos(A, mu, b['l1'], b['l2'], po, b['M1'], b['M2']); U, F, H = ma.slerp(U, U2, w), ma.slerp(F, F2, w), ma.slerp(H, H2, w)
            f = r(q('f')); D = H @ rz(-sg * f); D2 = D @ rz(-sg * f * .85)
            if w > 0: e_ = r(q('ap', 0)) * w; D = D @ rz(sg * e_); D2 = D2 @ rz(sg * e_ * .6)
            for j, X in zip(i[1:], (U, F, H, D, D2)): R[j] = X
        for i in range(n):
            if O[i] is None and E.p[i] >= 0: O[i] = O[E.p[i]] + R[E.p[i]] @ (E.a[i] - E.a[E.p[i]])
            if R[i] is None: R[i] = R[E.p[i]] if E.p[i] >= 0 else np.eye(3)
            if i in s.plomada: R[i] = ma.slerp(R[i], Y, s.plomada[i])
            for q, e in s.su.get(i, ()): R[i] = R[i] @ (G[e](r(g(q))) if isinstance(e, str) else al.en_eje(e, r(g(q))))
        s.O, s.R = O, R; s.anota.append([]); s.anotaE.append([(g(q + '_e', 1),) * 3 for _, q in s.escalas]); return raiz, np.stack([R[i] if E.p[i] < 0 else R[E.p[i]].T @ R[i] for i in range(n)])

# ------------------------------------------------------------------ vendas
def por_linea(P, C):
    """Qué lugar de la línea C (n x 3) le toca a cada punto: cuánto lleva andado (metros), el vector que va de la línea al punto y el rumbo ahí."""
    C = np.asarray(C, float); d = C[1:] - C[:-1]; L = np.linalg.norm(d, axis=1); ac = np.r_[0, np.cumsum(L)]; me = np.full(len(P), 1e9); s = np.zeros(len(P)); v = np.zeros((len(P), 3)); t = np.zeros((len(P), 3))
    for i in range(len(d)): u = np.clip(((P - C[i]) @ d[i]) / (L[i] ** 2 + 1e-12), 0, 1); q = P - C[i] - u[:, None] * d[i]; e = (q ** 2).sum(1); k = e < me; me[k] = e[k]; s[k] = ac[i] + u[k] * L[i]; v[k] = q[k]; t[k] = d[i] / L[i]
    return s, v, t, np.sqrt(me)
def fajas_de(P, C, paso, desde=0.0, hasta=9.0, ref=(1, 0, 0), sg=1, cruce=.0, semilla=1, ralo=.0):
    """Vendas en espiral alrededor de una línea. Devuelve cuánto hay de venda (0 a 1), la fase dentro de la vuelta (0 a 1: 0 el borde que monta) y el número de vuelta."""
    s, v, t, d = por_linea(P, C); a = uni(np.asarray(ref, float) - t * (t @ np.asarray(ref, float))[:, None]); b = np.cross(t, a); an = np.arctan2((v * b).sum(1), (v * a).sum(1)) / PI2; u = s / paso + sg * an + .10 * ru(P, 9, 2, semilla) + cruce * np.sin(PI2 * an * 2 + s * 11); f = u % 1; n = np.floor(u); az = np.mod(np.sin(n * 12.9898 + semilla) * 43758.5453, 1); hay = sua(desde - .012, desde + .012, s + .02 * ru(P, 17, 2, semilla + 3)) * sua(hasta + .012, hasta - .012, s + .02 * ru(P, 17, 2, semilla + 5)) * (az >= ralo); return hay, f, n
def alto_faja(f, monta=.16): return sua(0, monta, f) * (1 - .55 * sua(monta, 1.0, f))      # (el borde que monta queda alto y se va perdiendo debajo de la vuelta que sigue)
def color_faja(hay, f, n, claro, sucio, hondo, P, semilla=5):
    n1 = ru(P, 13, 3, semilla); az = np.mod(np.sin(n * 78.233 + semilla) * 9631.17, 1); c = capa(tono(len(P), claro) * (.80 + .34 * az)[:, None], sucio, np.clip(.25 + .9 * n1 + .35 * (az > .7), 0, .9)); return capa(c, hondo, .94 * np.maximum(sua(.20, .04, f), .8 * sua(.86, .98, f)) * hay)
def tira_red(a, cae, largo, ancho, de_lado, filas=6, cols=4, punta=.62, ondea=.010, roto=.26, dado=1, desde=-.10):
    """La red de una punta de venda o de un paño que cuelga: del nudo `a` hacia `cae`, con el borde de abajo roto."""
    d = np.random.default_rng(dado); f = uni(v3(cae)); e = uni(v3(de_lado) - f * (v3(de_lado) @ f)); n = np.cross(e, f); R = []; ro = [d.uniform(0, 1) for _ in range(cols)]
    for j, w in enumerate(np.linspace(desde, 1, filas)): R.append([v3(a) + f * largo * w * (1 - roto * ro[i] * (j == filas - 1)) + e * ancho * (i / (cols - 1) - .5) * mez(1, punta, max(0, w)) + n * ondea * math.sin(i * 2.3 + j * 1.6 + dado) * (.3 + max(0, w)) for i in range(cols)])
    return np.array(R), np.linspace(desde, 1, filas)
def colgajo(E, red, w, padre, cadena, col, parte=10, grupo=0, mat=(.88, 0, .45, 0), rig=.7, T2f=None, nombre='tela', doble=False):
    """Un paño de una sola cara (la materia se pinta de los dos lados) colgado de una cadena de huesos. w: a lo largo, 0 donde nace y 1 la punta (menos de 0 va cosido a `padre`). col: color o f(u, v, V)."""
    V, N, T, T2, uv = al.jiron(red, T2f, None); f, c = np.asarray(red).shape[:2]; v = np.repeat(np.asarray(w, float), c); k = len(cadena); x = np.clip(v, 0, 1) * k; r0 = sua(.10, -.06, v); W = np.zeros((len(V), k + 1)); W[:, 0] = r0
    for j in range(k): b = np.clip(1 - np.abs(x - (j + .5)), 0, 1); b = np.where((j == 0) & (x < .5), 1, np.where((j == k - 1) & (x > k - .5), 1, b)); W[:, j + 1] = b * (1 - r0)
    H, W = cb.cuatro(W / W.sum(1, keepdims=True), np.array([E[padre]] + [E[c_] for c_ in cadena])); C = col(uv[:, 0], v, V) if callable(col) else tono(len(V), col); return cb.Trozo(V, N, T, np.clip(C, 0, 1), mat, H, W, parte, grupo, rig * np.clip(v, 0, 1), T2=T2, nombre=nombre)
def cadena_de(E, nombre, padre, a, cae, largo, n): f = uni(v3(cae)) * largo / n; [E.pon(f'{nombre}_{i + 1}', padre if i == 0 else f'{nombre}_{i}', v3(a) + f * i, fin=v3(a) + f * (i + 1)) for i in range(n)]; return [f'{nombre}_{i + 1}' for i in range(n)]

# ------------------------------------------------------------------ poner piezas
class Junta:
    def __init__(s, E): s.E, s.L = E, []
    def pone(s, V, N, T, col, mat, hueso, parte=0, grupo=0, T2=None, nombre='', tela=0, HW=None):
        H, W = HW if HW is not None else cb.pegado(len(V), s.E[hueso]); s.L.append(cb.Trozo(V, N, T, np.clip(col(V, N) if callable(col) else col, 0, 1), mat(V, N) if callable(mat) else mat, H, W, parte, grupo, tela, T2=T2, nombre=nombre)); s.L[-1].hueso = hueso; return s.L[-1]
    def cono(s, a, b, r, col, hueso, lados=4, curva=None, mat=(.35, 0, .05, 0), oscura=None, lejos=True, **k):
        V, N, T = cb.cono(a, b, r, lados, curva_=curva); u = np.r_[np.zeros(lados), np.full(lados, .5), 1.0]; c = tono(len(V), col) if oscura is None else capa(tono(len(V), oscura), col, u); return s.pone(V, N, T, c, mat, hueso, T2=T if lejos is True else T[:0] if lejos is False else T[::lejos], **k)
    def duro(s, f, hueso, n, n2, pinta, h=.006, mat=(.45, 0, 0, 0), ang=38, hh=5, sale=None, fino=None, mapa=None, parte=0, grupo=0, nombre='duro', HW=None, cincel=None, espeja=False):
        """Un pedazo duro (quitina, piedra, oro, hueso) con los cantos vivos. f: función que pone masas en un Barro, o un Barro ya hecho. sale(V, N): cuánto se levanta cada punto. HW(X): pesos si no va pegado a un solo hueso. pinta(V, N, hondura): color, o (color, material)."""
        b = f if isinstance(f, Barro) else Barro(); (None if b is f else f(b)); V, N, T = b.cocer(h)
        if sale is not None: V = V + N * sale(V, N)[:, None]; N = cb.normales_malla(V, T)
        hon = cb.hondura(V, N, T, hh); Nc = N
        if cincel: V, Nc, _ = al.cincel(V, N, T, cincel[0], cincel[1], 3 + n % 7, .06)
        q = pinta(V, uni(N * .6 + Nc * .4), hon); c, m = q if isinstance(q, tuple) else (q, None); D = dict(c=cb.lineal(np.clip(c, 0, 1)));
        if m is not None: D['m'] = np.broadcast_to(np.asarray(m, float), (len(V), 4))
        X, Nn, F, D = cb.pareja(V, Nc, T, n, None if fino is None else fino(V), D); V2, N2, F2, D2, ix = al.cantos(X, F, ang, D); T2 = al.liviana_partida(X, Nn, F, V2, N2, ix, n2); X0 = V2
        if mapa: V2, N2 = mapa[1] + (mapa[0] @ V2.T).T, uni((mapa[0] @ N2.T).T)
        if espeja: V2, N2, F2, T2 = V2 * [-1, 1, 1], N2 * [-1, 1, 1], F2[:, ::-1].copy(), T2[:, ::-1].copy()
        p = s.pone(V2, N2, F2, cb.srgb(D2['c']), D2['m'] if m is not None else mat, hueso if HW is None else s.E.n[0], parte, grupo, T2, nombre, HW=None if HW is None else HW(V2)); p.reposo = X0; p.hueso = hueso; return p
    def blando(s, b, n, pinta, h=.005, fino=None, HW=None, hueso=None, parte=0, grupo=0, nombre='cuerpo', sale=None, hh=6, semilla=3):
        """Una masa de carne: la malla pareja con las normales de la densa."""
        V, N, T = b.cocer(h)
        if sale is not None: V = V + N * sale(V, N)[:, None]; N = cb.normales_malla(V, T)
        hon = cb.hondura(V, N, T, hh); c, m = pinta(V, N, hon); X, Nn, F, D = cb.pareja(V, N, T, n, None if fino is None else fino(V), dict(c=cb.lineal(np.clip(c, 0, 1)), m=np.broadcast_to(np.asarray(m, float), (len(V), 4))), semilla); H, W = cb.pegado(len(X), s.E[hueso]) if HW is None else HW(X, F); p = cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], H, W, 0, grupo, nombre=nombre); p.parte[:] = parte(s.E, H, W) if callable(parte) else parte; s.L.append(p); return p
def ojo_puesto(J, c, r, mira, col, em, hueso, borde='#0b0907', lejos=1.35, grupo=0, chato=.8, filas=5, gajos=9, lej=(4, 6), pupila=None, parte=1):
    """Un ojo que devuelve la luz: cuenta con el aro negro. En la liviana va más grande."""
    F = cb.eje(uni(v3(mira)))
    for esc, (fi, ga), cual in ((1.0, (filas, gajos), 'cerca'), (lejos, lej, 'lejos')):
        V, N, T = cb.esfera(fi, ga); z = V[:, 2]; k = sua(-.05, .40, z); c_ = capa(tono(len(V), hexa(borde)), hexa(col), k)
        if pupila and cual == 'cerca': c_ = capa(c_, hexa(pupila), sua(.90, .985, z))
        q = J.pone(v3(c) + (V * [1, chato, 1]) * r * esc @ F, N @ F, T, c_, al.brillo(em * k ** 1.5, .12, .1), hueso, parte, grupo, nombre='ojo')
        if cual == 'cerca': q.T2 = q.T[:0]
        else: al.solo_lejos(q)
def parte_humana(E, H, W):
    """La parte de cada punto (para los cortes) en un cuerpo con nombres de persona."""
    d = {}
    for i, n in enumerate(E.n): l = n.endswith(('_l', '_l_1', '_l_2')) or '_l_' in n; d[i] = 1 if n.startswith(('neck_02', 'Head', 'quijada', 'oreja')) else (2 if l else 4) if n.startswith('upperarm') else (3 if l else 5) if n.startswith(('lowerarm', 'hand', 'dedos')) else (6 if l else 8) if n.startswith('thigh') else (7 if l else 9) if n.startswith(('calf', 'foot', 'ball')) else 0
    m = np.array([d[i] for i in range(len(E))]); return m[H[np.arange(len(H)), W.argmax(1)]]

# ------------------------------------------------------------------ mirar
def hojas(P, E, K, cuales, ruta, grupos, az=40, el=24, ppm=110, tam=(230, 230), centro=(0, .9, 0), n=9, luz='desierto', lejos=False, cada=None):
    """Una fila por clip, con los cuadros repartidos."""
    F = []
    for c in cuales: k = K[c]; m = len(k['q']) - 1; F.append(al.tira(P, E, k, [int(round(i * m / (n if k['bucle'] else n - 1))) for i in range(n)], az=az, el=el, ppm=ppm, tam=tam, centro=centro, col=n, grupos=grupos, luz=luz, ss=1 if ppm < 60 else 2, lejos=lejos))
    return cb.guardar(np.concatenate(F), ruta)
def rumbos(P, grupos, luz='desierto', tam=(110, 120), centro=(0, .95, 0), V=None, N=None, k=1): return cb.pegar([cb.foto(P, a, 30, cb.PPM, tam, centro, 1, luz, grupos=grupos, V=V, N=N) for a in cb.RUMBOS], 8, 1)
def hundidos(E, P, K, grupos, tope=-.03, menos=()):
    for n, k in K.items():
        if n in menos: continue
        h = al.mas_hondo(E, P, k, grupos, 2)
        if h[0] < tope: print('   se hunde', n, h)

# ------------------------------------------------------------------ entregar
def aire(J, variantes, h=.010, largo=.26, fuera=('ojo', 'luz')):
    """La oclusión mirando lo que se ve junto en cada variante."""
    hechos = set()
    for g in variantes:
        q = [p for p in J.L if int(p.grupo[0]) in [0] + list(g) and len(p.T) and p.nombre not in fuera]
        for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q], h, largo)):
            if id(p) not in hechos: p.ao = ao; hechos.add(id(p))
def entrega(ident, alto, E, L, K, d, huesos, clips, extra=None, alias=None, hundido=.02, tope=900, perdona=()):
    """El archivo, la ficha y el examen de siempre. `d`: la ficha."""
    al.guarda(f'{cb.SALIDA}/{ident}.c3d', ident, alto, cb.juntar(L), E, K, extra=dict(cadenas=d.get('cadenas', []), variantesDe=d.get('variantes', []), peso=d.get('peso', 1), mira=d.get('mira'), **(extra or {})), alias=alias); cb.escribir_ficha(ident, d); return al.comprobar(ident, huesos, clips, hundido, tope, perdona)
def cuenta(L, variantes):
    r = al.cuentas(L); print({n: (sum(v[0] for (g_, _), v in r.items() if g_ in [0] + list(g)), sum(v[1] for (g_, _), v in r.items() if g_ in [0] + list(g))) for n, g in variantes.items()}, sum(len(p.V) for p in L), 'puntos'); print({f'{k[0]}:{k[1]}': tuple(v) for k, v in sorted(r.items(), key=lambda e: -e[1][0])})
def guarda_pasta(ruta, *a): pickle.dump(a, open(ruta, 'wb'))
def saca_pasta(ruta): return pickle.load(open(ruta, 'rb'))
