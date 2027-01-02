"""La Madre Ciénaga, la jefa del acto 3 (2 ene 2027). Ella es la sala: una mujer de barro sentada hace tanto que no se sabe dónde termina ella y dónde empieza el piso. El vientre es un tambor (aro de raíces, parche de barro tirante, cordaje en zigzag),
los brazos son raíces, el pelo son lianas mojadas con nidos, y arriba de todo eso una cara hermosa, cansada y de madre, que no le corresponde.
    $PY madre_cienaga.py ver | clips <nombres|todos> | exportar      ('misma' no la vuelve a esculpir; 'cara' con otra cara)
Medidas en metros de ella: 1 m = 2,19 celdas. El piso en y = 0, mira a +Z. Nada suyo pasa de 1,5 m por delante (ahí empieza el que juega: `radioJefe` 3,2 celdas).
Cada punto dice de qué es (`parte.w` = diez veces la clase más cuánto, de 0 a 9) y la materia la pone el juego (madre_glsl.ts, con el barro de barro_vivo_glsl.ts):
  1 barro (cuánto de mojado)  2 la cara y el cuello (9 entera, 0 ya es barro)  3 raíz (cuánto barro la tapa; `parte.z` por dónde va de largo)  4 el parche (`parte.z` de qué lado de la costura)  5 pelo (`parte.z` de la raíz a la punta)
  6 musgo  7 soga, mimbre y puntadas  8 lo de adentro, que arde  9 hueso, huevo y caracol (el 99, una gota)  10 hoja y brote (cuál de las ocho)  11 la costra del principio (`parte.z`, cuál pedazo)  12 las raíces que la abrazan, que caen con ella  13 los ojos
La cara, la boca, el pelo, los brazos, las manos, la costra y los brotes son de la segunda mano: madre_mano2.py, y lo chiquito, en la lámina de madre_piel.py.
Grupos: 1 la costra (se cae al pasar a la segunda fase), 2 las puntadas del parche (se cortan en la tercera)."""
import sys, os, math, importlib, pickle, json, struct
os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
import comun_bestias as cb, comun_alimanas as al, sahrim_bestias as sb
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa, UP, PI2
import madre_mano2 as M2
capa, tono = al.capa, al.tono
ID, ALTO = 'madre_cienaga', 4.6
C = {k: hexa(v) for k, v in dict(seco='#8f7c65', seco2='#75624e', barro='#574132', barro2='#453124', moja='#2b1f17', hondo='#170f0a', rojo='#68402e', raiz='#46362a', raiz2='#84705a', raiz3='#1c1410', seca='#a08a6f', musgo='#56602f', musgo2='#7d8644', musgo3='#31391d', pelo='#1a1712', pelo2='#3d3a28', pelo3='#5b4a33', parche='#b9986e', parche2='#7c5a3c', soga='#8f7650', nido='#6e5537', nido2='#a08358', huevo='#d9cfb4', brasa='#ff8a3a', brasa2='#c23a14', hoja='#5f4c33', hoja2='#8f8a3c').items()}
SC, HC = 5.15, v3(0, 3.90, .04)                                                                          # la cabeza: cuántas veces la de una mujer, y dónde le quedan los ojos
KC = None      # (cuánto más grande que su molde es la cabeza de la persona de donde sale: gente_cara.marco. Se pone sola)
def molde():
    """Las medidas de la cara son las de su molde, en milímetros: de ahí a ella van `SK` metros cada mil."""
    global KC, SK
    if KC is None: import gente_cara as GC; p = importlib.import_module('oya').persona(); KC = float(GC.marco(p.masa(), p.kc)[2]); SK = SC * KC
    return SK
TONO = v3(.520, .432, .350)
RASGOS = dict(sexo=1.0, yn=-44.0, yb=-62.0, yc=-102.5, ancho=.965, quijada=.89, menton=.87, pomulo=2.5, cachete=2.3, hueco=.0, frente=0.0, ceno=0.0, hundido=.15, arruga=.0, bolsa=.34, surco=.10, oreja=.8, cuello=.78, tendones=.10, asim=(.9, .7), rugoso=.10,
    ojos=dict(alto=5.2, bajo=5.3, sube=.5, pico=.3, pega=5.0, globo=16.2, carga=.25), nariz=dict(sale=15.8, puente=.1, giba=.2, grueso=.78, punta=6.0, aleta=13.4, cae=.2, torcida=.3, fosa=.85), boca=dict(medio=21.5, arriba=1.12, abajo=1.38, baja=1.2),
    iris=v3(.17, .12, .07), blanco=v3(.60, .55, .48), ojera=.62, rubor=.18, rojo=v3(.50, .30, .235), kohl=.10, pestanas=1.05, labio=v3(.405, .275, .225), lagrima=.30, venas=.05, sudor=.0, ceja=dict(col=v3(.13, .10, .075), g=.62, alza=1.1, arco=.8, cae=1.3, claro=v3(.19, .145, .11)))

# ------------------------------------------------------------------ los huesos
J = dict(root=(0, 0, 0), base=(0, .04, -.10), pelvis=(0, .95, -.24), vientre=(0, 1.34, -.02), spine_01=(0, 1.60, -.34), spine_02=(0, 2.12, -.36), spine_03=(0, 2.62, -.32), neck_01=(0, 3.12, -.18), Head=(0, 3.50, -.05), clavicle_l=(.28, 2.96, -.20), upperarm_l=(1.00, 2.94, -.22), lowerarm_l=(1.86, 1.62, .04), hand_l=(1.74, .42, 1.06))
J = {k: v3(q) for k, q in J.items()}; esp = lambda p: v3(p) * [-1, 1, 1]
FM = uni(v3(-.05, -.55, .83)); PM = uni(v3(0, -.83, -.55)); PM = uni(PM - FM * (PM @ FM)); AM = np.cross(FM, PM); AM = -AM if AM[0] > 0 else AM; RM = np.stack([AM, FM, PM])      # la mano izquierda: hacia el pulgar (adentro), por los dedos, y hacia donde mira la palma
def fm(p): return J['hand_l'] + v3(p) @ RM
K_M = 1.22      # cuánto más grande que la de una mujer de su tamaño: con lo que cuida y con lo que pega
DEDOS = {1: ((.098, .27, -.005), .195, .215, .041, -.10), 2: ((.034, .295, -.012), .215, .235, .044, -.03), 3: ((-.034, .285, -.010), .205, .225, .042, .04), 4: ((-.096, .255, .0), .165, .190, .036, .12)}      # de dónde nace, las dos falanges, el grueso y cuánto se abre
PULGAR = ((.110, .07, .020), .185, .185, .045)
DEDOS = {i: (tuple(np.array(o) * K_M), a * K_M, b_ * K_M, r * K_M, w) for i, (o, a, b_, r, w) in DEDOS.items()}; PULGAR = (tuple(np.array(PULGAR[0]) * K_M),) + tuple(x * K_M for x in PULGAR[1:])
def ded(i):
    if i == 5: o, a, b, r = PULGAR; d = uni(v3(.72, .66, .20)); return v3(o), d, a, b, r
    o, a, b, r, w = DEDOS[i]; return v3(o), uni(v3(-w, 1, .04)), a, b, r
PELO = {'fl': ((.47, 3.60, .17), (.66, 2.98, .42), (.84, 2.25, .80), (1.00, 1.50, 1.02), (1.10, .80, 1.18)), 'gl': ((.46, 3.52, -.22), (.84, 2.90, -.58), (1.00, 2.10, -.86), (1.12, 1.20, -1.10), (1.26, .32, -1.36)), 'b1': ((.24, 3.55, -.46), (.42, 2.85, -.78), (.55, 2.05, -1.02), (.66, 1.20, -1.28), (.78, .28, -1.58)), 'b2': ((0, 3.55, -.50), (0, 2.85, -.84), (0, 2.05, -1.08), (0, 1.20, -1.34), (0, .25, -1.66))}
PELO.update(fr=tuple(tuple(esp(p)) for p in PELO['fl']), gr=tuple(tuple(esp(p)) for p in PELO['gl']), b3=tuple(tuple(esp(p)) for p in PELO['b1']))
def esqueleto():
    E = cb.Esqueleto(); f = E.pon; f('root', None, J['root']); f('base', 'root', J['base']); f('pelvis', 'root', J['pelvis']); f('vientre', 'pelvis', J['vientre']); f('spine_01', 'pelvis', J['spine_01']); f('spine_02', 'spine_01', J['spine_02']); f('spine_03', 'spine_02', J['spine_03']); f('neck_01', 'spine_03', J['neck_01']); f('Head', 'neck_01', J['Head'])
    molde(); L_ = lambda p: HC + v3(p) * SK / 1000; f('quijada', 'Head', L_((0, -14, -4)))
    for s, l in ((1, 'l'), (-1, 'r')): f(f'parpado_{l}', 'Head', L_((32.5 * s, -4, 65.2))); f(f'ojo_{l}', 'Head', L_((32.5 * s, -4, 65.2))); f(f'ceja_{l}', 'Head', L_((18 * s, 10, 10)))
    for l, m in (('l', v3), ('r', esp)):
        f(f'clavicle_{l}', 'spine_03', m(J['clavicle_l'])); f(f'upperarm_{l}', f'clavicle_{l}', m(J['upperarm_l'])); f(f'lowerarm_{l}', f'upperarm_{l}', m(J['lowerarm_l'])); f(f'hand_{l}', f'lowerarm_{l}', m(J['hand_l']))
        for i in range(1, 6): o, d, a, b, r = ded(i); f(f'dedo_{l}{i}_1', f'hand_{l}', m(fm(o))); f(f'dedo_{l}{i}_2', f'dedo_{l}{i}_1', m(fm(o + d * a)))
    for k, P in PELO.items():
        for i in range(4): f(f'pelo_{k}_{i + 1}', 'Head' if i == 0 else f'pelo_{k}_{i}', P[i], fin=P[i + 1])
    f('luz_brasa', 'vientre', D0 - ND * .25); f('luz_cara', 'Head', HC + v3(0, 0, .9)); return E.cerrar()

# ------------------------------------------------------------------ las masas de barro
D0, ND, RD = v3(0, 1.46, 1.10), uni(v3(0, .25, .97)), .74; UD = uni(UP - ND * (UP @ ND)); XD = v3(1, 0, 0)      # el tambor: su centro, hacia dónde mira y cuánto mide
def en_tambor(x, y, z=0.0): return D0 + XD * np.asarray(x, float)[..., None] + UD * np.asarray(y, float)[..., None] + ND * np.asarray(z, float)[..., None]
def panza(x, y): r2 = (np.asarray(x, float) ** 2 + np.asarray(y, float) ** 2) / RD ** 2; return .215 * np.clip(1 - r2, 0, 1) ** .8
def masas(b, hueco=True):
    H, h, t = b.huevo, b.hueso, b.tubo; d = np.random.default_rng(11)
    H((0, .26, -.12), (1.34, .60, 1.28), k=.22, n='falda'); H((0, .62, -.58), (1.12, .86, .86), k=.26, n='falda'); H((0, 1.02, -.20), (1.06, .62, .90), k=.22, n='falda'); H((.10, .30, .58), (1.02, .34, .62), k=.24, n='falda')
    H((0, 1.40, .30), (1.03, 1.00, .98), k=.14, n='panza'); H((0, 2.16, -.24), (.76, .62, .56), k=.24, n='torso'); H((0, 2.68, -.22), (.84, .44, .50), k=.20, n='torso'); H((.06, 2.50, .08), (.60, .40, .34), k=.16, n='torso'); H((.84, 2.96, -.22), (.40, .33, .38), k=.16, par=True, n='hombro'); H((-.92, 3.10, -.24), (.40, .30, .38), k=.14, n='hombro'); h((-.8, 3.02, -.22), (.8, 3.02, -.22), .25, .25, k=.20, n='hombro')
    h((0, 2.96, -.16), (0, 3.20, -.10), .40, .33, k=.14, n='cuello')
    # la falda: pliegues pesados que bajan de la cintura, se abren y se derraman
    for i in range(27):
        a = i * PI2 / 27 + d.uniform(-.08, .08); g = d.uniform(.7, 1.25); fr = max(0, math.cos(a)); R0 = .92 - .08 * fr; R1 = (1.58 - .10 * fr + .16 * max(0, -math.cos(a))) * d.uniform(.96, 1.05); w = d.uniform(-.13, .13); y0 = .92 - .34 * fr ** 2 + d.uniform(-.1, .12); q = lambda r, y, e=0: (math.sin(a + e) * r, y, math.cos(a + e) * r * .96 - .10)
        t([q(R0 * .96, y0), q(R0 + .17, y0 * .64, w * .5), q(R0 + .33, y0 * .30, w), q(R1 - .10, .07, w * .8), q(R1 + .05, -.06, w * .6)], (.15 * g, .165 * g, .150 * g, .125 * g, .10 * g), k=.07, n='pliegue')
    for i in range(20): a = i * PI2 / 20 + .17 + d.uniform(-.06, .06); q = lambda r, y: (math.sin(a) * r, y, math.cos(a) * r * .96 - .10); t([q(1.02, .78), q(1.22, .42), q(1.47, .10)], (.02, .02, .02), op='surco', am=.055, k=.055, n='surco')
    # lo que escurre y se quedó a medio caer: debajo del vientre, de los hombros y de los codos del torso
    for x, y, z, l, r in ((-.46, .62, 1.02, .22, .05), (-.24, .52, 1.10, .30, .06), (.08, .50, 1.12, .24, .055), (.34, .56, 1.07, .33, .06), (.58, .70, .94, .20, .05), (-.78, 1.98, .28, .30, .055), (.74, 2.02, .26, .26, .05), (-.60, 2.34, .30, .34, .05), (1.02, 2.70, -.10, .30, .055), (-1.10, 2.84, -.08, .36, .06), (-.98, 2.80, -.46, .30, .06), (.92, 2.72, -.48, .28, .055)): h((x, y + .10, z), (x * 1.01, y - l, z + .01), r * 1.3, r * .45, k=.05, n='gota')
    for P in ([(-.62, 2.44, .22), (-.25, 2.30, .34), (.20, 2.32, .33), (.60, 2.46, .20)], [(-.70, 2.16, .16), (-.30, 2.04, .30), (.30, 2.05, .30), (.68, 2.18, .14)], [(-.5, 2.78, .20), (-.1, 2.66, .30), (.4, 2.74, .24)]): t(P, (.02,) * len(P), op='surco', am=.040, k=.06, n='surco')
    if hueco: H(D0 - ND * .10, (.66, .66, .52), np.stack([XD, UD, ND]), k=.05, op='-', n='hueco')

# ------------------------------------------------------------------ pesos y color
def hats(x, xs):
    """Cuánto le toca a cada mojón (uno tras otro, lineal)."""
    return np.stack([np.interp(x, xs, np.eye(len(xs))[i]) for i in range(len(xs))], 1)
def cuatro(E, D):
    n = list(D); W = np.stack([np.asarray(D[k], float) for k in n], 1); W = np.concatenate([W, np.zeros((len(W), max(0, 4 - len(n))))], 1); n = n + n[:1] * max(0, 4 - len(n)); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w = np.where(w < .02, 0, w); H = np.array([E[k] for k in n])[o]; s = w.sum(1, keepdims=True); return H, w / np.maximum(s, 1e-9)
def pesos_cuerpo(E, X):
    x, y, z = X.T; ba = sua(1.02, .40, y + .18 * np.clip(-z - .6, 0, 1)); pv = np.exp(-(np.maximum(0, np.linalg.norm((X - v3(0, 1.40, .34)) / v3(1.05, 1.02, 1.0), axis=1) - .80) / .24) ** 2) * sua(-.25, .35, z) * sua(2.42, 2.05, y); M = hats(y, [1.00, 1.60, 2.12, 2.66]); ho = sua(.50, .86, np.abs(x)) * sua(2.52, 2.86, y); up = ho * sua(.80, 1.08, np.abs(x)) * .55; r = (1 - ba) * (1 - pv)
    D = {'base': ba, 'vientre': (1 - ba) * pv, 'pelvis': r * M[:, 0], 'spine_01': r * M[:, 1], 'spine_02': r * M[:, 2], 'spine_03': r * M[:, 3] * (1 - ho)}
    for l, s in (('l', 1), ('r', -1)): D[f'clavicle_{l}'] = r * M[:, 3] * (ho - up) * (x * s > 0); D[f'upperarm_{l}'] = r * M[:, 3] * up * (x * s > 0)
    return cuatro(E, D)
def pesos_brazo(E, X, l='l'):
    S_, E_, W_ = J['upperarm_l'], J['lowerarm_l'], J['hand_l']; X = np.asarray(X) * ([1, 1, 1] if l == 'l' else [-1, 1, 1]); u1 = (X - S_) @ uni(E_ - S_); n = uni(uni(E_ - S_) + uni(W_ - E_)); u2 = (X - E_) @ n; u3 = (X - W_) @ uni(uni(W_ - E_) + FM); a = sua(-.24, .22, u1); b = sua(-.20, .20, u2); c = sua(-.13, .10, u3)
    return cuatro(E, {f'clavicle_{l}': 1 - a, f'upperarm_{l}': a * (1 - b), f'lowerarm_{l}': a * b * (1 - c), f'hand_{l}': a * b * c})
def pesos_mano(E, X, l='l'):
    q = (np.asarray(X) * ([1, 1, 1] if l == 'l' else [-1, 1, 1]) - J['hand_l']) @ RM.T; D = {f'lowerarm_{l}': sua(.02, -.12, q[:, 1]), f'hand_{l}': np.zeros(len(q))}; dd = []
    for i in range(1, 6): o, d, a, b, r = ded(i); u = (q - o) @ d; e = np.linalg.norm(q - o - d * np.clip(u, 0, a + b + .1)[:, None], axis=1); dd.append((u, e, a, r))
    cual = np.argmin(np.stack([e / r for u, e, a, r in dd], 1), 1); to = np.zeros(len(q))
    for i in range(5): u, e, a, r = dd[i]; m = (cual == i) * sua(-.045, .035, u) * (e < r * 2.2); k = sua(a - .035, a + .035, u); D[f'dedo_{l}{i + 1}_1'] = m * (1 - k); D[f'dedo_{l}{i + 1}_2'] = m * k; to += m
    D[f'hand_{l}'] = np.maximum(0, 1 - to - D[f'lowerarm_{l}']); return cuatro(E, D)
def musgo_en(V, N):
    """Dónde cría musgo: lo que mira arriba y no se mueve, en manchas (el hombro derecho es una loma)."""
    a = ru(V, 2.6, 3, 7) + .5 * ru(V, 9, 2, 8); return np.clip(sua(.35, .85, N[:, 1] + .35 * a) * sua(-.12, .25, a + .9 * np.exp(-(np.linalg.norm(V - v3(-.95, 3.25, -.25), axis=1) / .55) ** 2) + .25 * (V[:, 1] > 2.6) - .35 * (V[:, 2] > .55)), 0, 1)
def moja_en(V, N, hon): return np.clip(sua(1.5, .15, V[:, 1] + .35 * ru(V, 3, 2, 21)) * .75 + sua(.0, -.55, N[:, 1]) * .45 + sua(.0, -.7, hon) * .4 - sua(.3, .9, N[:, 1]) * .5, 0, 1)
def pinta_barro(V, N, hon):
    a, b_, c = ru(V, 1.7, 3, 1), ru(V, 5.5, 3, 2), ru(V, 17, 2, 3); m = moja_en(V, N, hon); k = capa(tono(len(V), C['barro']), C['barro2'], sua(-.25, .35, a)); k = capa(k, C['rojo'], .55 * sua(.05, .45, b_)); k = capa(k, C['seco'], sua(.10, .75, N[:, 1] * .7 + .45 * b_ + .30 * (V[:, 1] - 1.6)) * (1 - m) * .85); k = capa(k, C['seco2'], .4 * sua(.1, .5, c) * (1 - m)); k = capa(k, C['moja'], m * .85); k = capa(k, C['hondo'], .85 * sua(-.10, -.85, hon))
    g = musgo_en(V, N); k = capa(k, C['musgo'], g * .9); k = capa(k, C['musgo2'], g * sua(.05, .5, c) * .8); k = capa(k, C['musgo3'], g * sua(.0, -.5, hon)); return k, np.stack([.86 - .50 * m, 0 * m, .06 + .25 * g, 0 * m], 1)
def pinta_raiz(V, N, hon, barro=0.0):
    b_, c = ru(V, 6, 3, 12), ru(V, 22, 2, 13); k = capa(tono(len(V), C['raiz']), C['raiz3'], sua(.1, -.7, hon) * .9); k = capa(k, C['raiz2'], sua(.0, .8, N[:, 1] + .4 * b_) * .75); q = np.clip(barro + .35 * b_ * (barro > 0), 0, 1); kb, _ = pinta_barro(V, N, hon); k = k * (1 - q[:, None]) + kb * q[:, None]; g = sua(.35, .9, N[:, 1] + .3 * c) * sua(.0, .4, ru(V, 3.2, 2, 14)); return capa(k, C['musgo'], g * .7), np.stack([.80 - .15 * q, 0 * q, 0 * q + .04, 0 * q], 1)

class Obra(sb.Junta):
    def pon(s, V, N, T, col, mat, HW, zona, T2=None, nombre='', grupo=0, parte=0, tela=0.0):
        H, W = HW if isinstance(HW, tuple) else cb.pegado(len(V), s.E[HW]); c = col(V, N) if callable(col) else col; p = cb.Trozo(V, N, T, np.clip(c, 0, 1), mat, H, W, parte, grupo, 0, T2=T2, nombre=nombre); p.tela = np.broadcast_to(np.asarray(tela, float), (len(V),)).copy(); p.zona = np.broadcast_to(np.asarray(zona, float), (len(V),)).copy(); s.L.append(p); return p
    def mecha(s, P, r, chato, afuera, HW, zona, col, anillos, lados=4):
        """Un mechón chato: el ancho queda de costado a lo de afuera."""
        m = len(P); t = uni(np.gradient(P, axis=0)); U = uni(np.cross(t, afuera)); W = np.cross(U, t); an = np.arange(lados) * PI2 / lados; V = P[:, None] + np.cos(an)[None, :, None] * (U * r[:, None])[:, None] + np.sin(an)[None, :, None] * (W * (r * chato)[:, None])[:, None]; Nn = uni(np.cos(an)[None, :, None] * U[:, None] * .55 + np.sin(an)[None, :, None] * W[:, None]); V, Nn = V.reshape(-1, 3), Nn.reshape(-1, 3)
        teje = lambda A, S_: np.array([q for a, b in zip(A[:-1], A[1:]) for i, e in enumerate(S_) for f in (S_[(i + 1) % len(S_)],) for q in ((a * lados + e, b * lados + f, a * lados + f), (a * lados + e, b * lados + e, b * lados + f))], np.int32); T, T2 = teje(list(range(m)), list(range(lados))), teje(anillos, list(range(lados)) if lados < 4 else [0, 1, 2]); k = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * Nn[T[:, 0]]).sum(1)
        if (k < 0).mean() > .5: T, T2 = T[:, ::-1], T2[:, ::-1]
        ve = np.tile(.05 + .9 * (1 - np.abs(np.arange(lados) * 2 / lados - 1)), m); return s.pon(V, Nn, T, col, np.stack([0 * ve + .34, ve, 0 * ve + .05, 0 * ve], 1), HW(V), zona, T2, 'pelo', tela=np.repeat(np.linspace(0, 1, m), lados))
    def raiz(s, P, r, lados, HW, nombre='raiz', clase=3, k=0.0, col=None, n=None, anillos=None, paso=2, chato=None, grupo=0, punta=False, mat=(.80, 0, .04, 0), ceja=None):
        """Una raíz o una soga por sus puntos. `k`: cuánto barro la tapa (0 a 9). HW: un hueso, o una función de los puntos."""
        P = np.asarray(P, float); P = cb.curva(P, n) if n else P; m = len(P); i = np.linspace(0, 1, m); r = np.interp(i, np.linspace(0, 1, len(r)), r) if np.ndim(r) else np.full(m, r); R = np.stack([r, r * chato], 1) if chato else r; V, N, T, T2, ix, _ = al.manga(P, R, lados, None, anillos if anillos is not None else [0] + list(range(2, m - 1, 2)) + [m - 1], paso, punta); u = np.concatenate([np.repeat(i, lados), [1.0] * (len(V) - m * lados)])
        c = (lambda V, N: pinta_raiz(V, N, 0 * V[:, 0] + sua(.2, -.9, N[:, 1]) * -.45)[0]) if col is None else col; ve = np.tile(.05 + .9 * (1 - np.abs(np.arange(lados) * 2 / lados - 1)), m); ve = np.r_[ve, np.full(len(V) - len(ve), .5)]
        if clase == 3: d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))] / M2.LARGO; u = np.minimum(1, np.concatenate([np.repeat(d, lados), [d[-1]] * (len(V) - m * lados)])); ve = np.minimum(1, (ve - .05) / .9 * np.pi * np.mean(R) / M2.ANCHO)      # (en metros: madre_mano2.py)
        mat = np.stack([0 * ve + mat[0], ve, 0 * ve + mat[2], 0 * ve], 1); return s.pon(V, N, T, c, mat, HW(V) if callable(HW) else HW, clase * 10 + k, T2, nombre, grupo, tela=u)

def pegada(b, P, off, veces=12):
    P = np.asarray(P, float).copy(); off = np.broadcast_to(off, (len(P),))
    for _ in range(veces): P = P - b.n(P) * (b.d(P) - off)[:, None] * .85
    return P

# ------------------------------------------------------------------ las piezas
CAB = {}
def saca_cab(P, off, pega=False):
    """Lo que cayó adentro de la cabeza, afuera (o todo, pegado a ella)."""
    P = np.asarray(P, float).copy(); off = np.broadcast_to(off, (len(P),))
    for _ in range(4): q, i = CAB['arbol'].query(P); e = ((P - CAB['V'][i]) * CAB['N'][i]).sum(1); m = (q < .5) & ((e < off) | pega); P[m] += (CAB['N'][i] * (off - e)[:, None])[m]
    return P
def cabeza(E, O):
    import gente_rostro as RS
    p = importlib.import_module('oya').persona(); p.cuelgan = {}; G_, rig, mete = {}, RS.rig, p.mete; RS.rig = lambda p_, q_, V_, P_: (G_.update(P=P_), rig(p_, q_, V_, P_))[1]
    def mas(nombre, *r, **k):      # (más malla en el óvalo, que es el que se recorta, y en los labios. Debajo del pelo, casi nada)
        if nombre == 'cara': r = list(r); T, cui = r[2], r[9]; x, y, z = G_['P'].T; ny = cb.normales_malla(G_['P'], T)[:, 1]; li = np.interp(z, [-120, -45, -14, -8, 8, 30, 61, 79, 88], [-92, -84, -60, -26, 6, 28, 53, 64, 66]); r[9] = cui * np.where(y > li + 9, .10, 1) + 2.6 * sua(-122, -112, y) * sua(-36, -50, y) * sua(.0, .25, -ny) * sua(1, .8, -ny) * (z > -8) + 1.8 * np.exp(-(x / 30) ** 2 - ((y + 100) / 15) ** 2) * (z > 40) + 1.2 * sua(40, 62, np.abs(x)) * sua(-90, -60, y) * (z > 0) * (y < 45)
        return mete(nombre, *r, **k)
    p.mete = mas; q = RS.cara(p, TONO, meta=(1080, 430), fina=2.35, **RASGOS); RS.rig = rig; p.cuaja(); h, R = q['h'], q['R']; o0 = h(np.zeros(3)); nom = {i: n for n, i in p.esq.i.items()}; A = {'quijada': 'quijada', 'parpado_l': 'parpado_l', 'parpado_r': 'parpado_r', 'Head': 'Head', 'neck_01': 'neck_01'}
    for m in p.L:
        if m.nombre.startswith(('ceja', 'pestana', 'dientes')) or m.nombre == 'cara_lejos': continue      # (en el teléfono lleva la misma cara, con menos puntos: la pintada para gente de lejos la volvía una calavera)
        j = m.jf if m.nombre == 'cara' and getattr(m, 'jf', None) is not None else m.j; v, n, t, _, c, M, ao, I, W = j[:9]; L = (v - o0) @ R; X = HC + L * SC; N = n @ R; D = {}; mm = L * 1000 / KC; x, y, z = mm.T
        for a in range(4):
            for b in np.unique(I[:, a]): k = A.get(nom[int(b)], 'spine_03'); D[k] = D.get(k, 0) + W[:, a] * (I[:, a] == b)
        if m.nombre == 'ojos': D = {'ojo_l': (x > 0) * 1.0, 'ojo_r': (x < 0) * 1.0}
        else:
            for l, s in (('l', 1), ('r', -1)): w = (1.0 if m.nombre.startswith('ceja') else .85 * np.exp(-((x * s - 24) / 20) ** 2 - ((y - 17) / 9.5) ** 2)) * (x * s > 0) * (z > 20); D[f'ceja_{l}'] = w * D.get('Head', 0); D['Head'] = D.get('Head', 0) * (1 - w)
        for k in ('Head',): D[k] = D.get(k, np.zeros(len(x))) + np.zeros(len(x))
        D = {k: np.broadcast_to(w, (len(x),)) for k, w in D.items()}; lj = m.nivel == 1; gr_ = c.mean(1, keepdims=True); c = c if m.nombre == 'ojos' else c * .62 + gr_ * v3(1.10, .97, .84) * .38
        if m.nombre.startswith('cara'):      # (las cejas, de un trazo: la punta de adentro alzada, que es lo que pide)
            dc, tc = RS._linea(np.abs(x), y, [(8.5, 17.0), (17, 20.5), (30, 20.0), (42, 14.5), (50, 8.0)]); an = np.interp(tc, [0, .25, .7, 1], [2.2, 2.7, 1.9, .9]) * (1.35 if m.nivel == 1 else 1); c = capa(c, v3(.20, .150, .112), .80 * sua(1.5, .6, dc / an) * (z > 30)); li = np.interp(z, [-120, -45, -14, -8, 8, 30, 61, 79, 88], [-92, -84, -60, -26, 6, 28, 53, 64, 66]); c = capa(c, C['pelo'], .96 * sua(-1, 5, y - li))      # (el cuero, del color del pelo: entre mechón y mechón no se le ve la calva)
        borde = 9 * np.clip(sua(-177, -108, y) * (1 if 1 else 0), 0, 1); z_ = 20 + np.floor(borde) if m.nombre.startswith('cara') else 130 if m.nombre == 'ojos' else 0
        b_ = q['boca']; zf = q['Zx'](x, 0 * x + q['yb']) + 3.4 * (1 - np.minimum(1, np.abs(x) / b_['medio']) ** 2); den = sua(1.0, 4.0, zf - z) * sua(4.2, 2.4, np.abs(y - RS.boca_en(q, np.abs(x), z))) * sua(b_['medio'] + 1.5, b_['medio'] - 1, np.abs(x)) * (z > 60)      # (adentro de la boca)
        if m.nombre == 'cara': CAB.update(V=X, N=N, T=t, mm=mm, arbol=__import__('scipy.spatial', fromlist=['x']).cKDTree(X))
        M = M.copy(); M[:, 2] = np.clip(M[:, 2], 0, .25); p2 = O.pon(X, N, t if not lj else t[:0], c, M, cuatro(E, D), z_, t if m.nombre == 'ojos' else cb.liviana(X, N, t, 780, 1 + 3.2 * np.exp(-((np.abs(x) - 32) / 17) ** 2 - ((y + 3) / 10) ** 2) * (z > 40) + 2.4 * np.exp(-(x / 24) ** 2 - ((y + 62) / 11) ** 2) * (z > 40) - .55 * ((z < 20) | (y > 62))) if m.nombre == 'cara' else t[:0], m.nombre, parte=0); p2.ao0 = ao; p2.tela = den if m.nombre == 'cara' else 0 * x
    M2.boca(E, O, q, CAB); return q
def tambor(E, O, b):
    # el parche, en dos mitades que se abren por la costura
    nu, nv = 8, 15; vv = np.sin(np.linspace(-math.pi / 2, math.pi / 2, nv)); cos_ = lambda y: .035 * np.sin(y * 7.0 + .6) * (1 - (y / RD) ** 2)
    for s in (1, -1):
        U = np.linspace(0, 1, nu) ** 1.15; Y = np.repeat(vv * RD * .99, nu + 1); uu = np.tile(np.r_[0, U], nv); hw = np.sqrt(np.maximum(0, RD ** 2 - Y ** 2)); x = cos_(Y) * (1 - uu) + s * hw * uu; lab = np.tile(np.r_[1, np.zeros(nu)], nv); z = panza(x, Y) - .075 * lab + .012 * ru(np.stack([x, Y, 0 * x], 1), 5, 2, 3); V = en_tambor(x, Y, z); k = nu + 1
        T = np.array([t for i in range(nv - 1) for j in range(k - 1) for t in ((i * k + j, i * k + j + 1, (i + 1) * k + j + 1), (i * k + j, (i + 1) * k + j + 1, (i + 1) * k + j))], np.int32); T = T if s > 0 else T[:, ::-1]; N = cb.normales_malla(V, T); N = uni(N + ND * .4) if (N @ ND).mean() > 0 else uni(-N + ND * .4); r = np.hypot(x, Y) / RD; n1 = ru(V, 3.5, 3, 5); c = capa(tono(len(V), C['parche']), C['parche2'], sua(.45, 1.0, r + .2 * n1)); c = capa(c, C['barro2'], .6 * sua(.1, .5, n1)); c = capa(c, C['hondo'], lab * .9)
        f2 = [0, 2, 4, 6, 7, 8, 10, 12, 14]; c2 = [1, 3, 5, 8]; T2 = np.array([t for a, b_ in zip(f2[:-1], f2[1:]) for e, f in zip(c2[:-1], c2[1:]) for t in ((a * k + e, a * k + f, b_ * k + f), (a * k + e, b_ * k + f, b_ * k + e))], np.int32); T2 = T2 if s > 0 else T2[:, ::-1]; O.pon(V, N, T, c, np.stack([.52 + .3 * r, 0 * r, .55 - .3 * r, 0 * r], 1), 'vientre', 40 + np.clip(np.round(9 * r), 0, 9), T2, 'parche', tela=1.0 if s > 0 else 0.0)
    # lo de adentro: el hueco oscuro, la brasa que late y las raíces que la cruzan
    a, rr = np.meshgrid(np.linspace(0, PI2, 15)[:-1], np.linspace(0, 1, 6)); q = en_tambor(np.cos(a) * .68 * np.sqrt(1 - (1 - rr) ** 2 * .0 - (rr - 0) ** 2 * 0) * (1 - rr ** 3 * .96), np.sin(a) * .68 * (1 - rr ** 3 * .96), -.02 - .60 * np.sin(rr * math.pi / 2)); V = q.reshape(-1, 3); T = np.array([t for i in range(5) for j in range(14) for t in ((i * 14 + j, i * 14 + (j + 1) % 14, (i + 1) * 14 + (j + 1) % 14), (i * 14 + j, (i + 1) * 14 + (j + 1) % 14, (i + 1) * 14 + j))], np.int32); N = uni(D0 - ND * .1 - V + ND * .25); O.pon(V, N, T, C['hondo'] * 1.5, (.9, 0, .2, 0), 'vientre', 80, T, 'hueco')
    V, N, T = cb.esfera(8, 12)[:3]; V = np.asarray(V, float); N = np.asarray(N, float); w = 1 + .16 * ru(V, 2.2, 3, 9) + .06 * ru(V, 6, 2, 4); O.pon(en_tambor(V[:, 0] * .33 * w, V[:, 1] * .40 * w, -.26 + V[:, 2] * .22 * w), N @ np.stack([XD, UD, ND]), T, C['brasa'], (.8, 0, .6, .3), 'vientre', 89, T, 'brasa')
    for P, r in (([(-.62, .30, -.10), (-.25, .12, .03), (.18, .20, .02), (.60, .34, -.12)], .034), ([(-.58, -.30, -.10), (-.15, -.22, .04), (.30, -.06, .03), (.64, -.02, -.10)], .030), ([(.16, .66, -.12), (.10, .30, .05), (-.08, -.10, .05), (-.20, -.64, -.12)], .032), ([(-.40, .55, -.12), (-.30, .1, -.02), (-.34, -.3, -.02), (-.46, -.50, -.12)], .024), ([(.44, -.52, -.12), (.36, -.1, -.02), (.40, .30, -.02), (.34, .60, -.12)], .024)): P = np.array(P); O.raiz(en_tambor(P[:, 0], P[:, 1], P[:, 2]), (r, r * 1.1, r), 4, 'vientre', 'cruza', 3, 0, n=7, col=lambda V, N: tono(len(V), C['raiz3'] * 1.2), anillos=[0, 3, 6])
    # el aro: tres raíces trenzadas
    n = 22; an = np.linspace(0, PI2, n + 1)
    for j in range(3): f = an * 7 + j * PI2 / 3; ro = RD + .045 + .052 * np.cos(f); P = en_tambor(np.cos(an) * ro, np.sin(an) * ro, .012 + .050 * np.sin(f)); P[-1] = P[0]; O.raiz(P, .058, 4, 'vientre', 'aro', 3, 1, anillos=list(range(0, n + 1, 2)), paso=2)
    # el cordaje: del aro a las raíces de atrás, en zigzag, y los nudos donde agarra
    m = 15; af = lambda a, r, off: pegada(b, D0 + XD * np.cos(a)[:, None] * r + UD * np.sin(a)[:, None] * r - ND * ((r - RD) * 1.0), off); a1 = (np.arange(m) + .0) * PI2 / m; a2 = (np.arange(m) + .5) * PI2 / m; A_ = en_tambor(np.cos(a1) * (RD + .09), np.sin(a1) * (RD + .09), np.full(m, .03)); B_ = af(a2, RD + .30, .030)
    for i in range(m):
        for x, y in ((A_[i], B_[i]), (B_[i], A_[(i + 1) % m])): me = mez(x, y, .5); me = pegada(b, me[None], .045)[0] if b.d(me[None])[0] < .045 else me; O.raiz([x, me, y], .019, 3, 'vientre', 'cordaje', 7, 3, col=lambda V, N: capa(tono(len(V), C['soga']), C['raiz3'], sua(.3, -.7, N[:, 2])), anillos=[0, 2], paso=1)
        d = uni(B_[i] - D0 + ND * ((D0 - B_[i]) @ ND)); O.raiz(pegada(b, [B_[i] + d * .10 - np.cross(ND, d) * .05, B_[i], B_[i] + d * .10 + np.cross(ND, d) * .06], [-.02, .035, -.02]), (.030, .040, .030), 4, 'vientre', 'nudo', 3, 2, n=4)
    # las puntadas de la costura (se cortan en la tercera fase)
    for i, y in enumerate(np.linspace(-.58, .60, 8)): x0 = float(cos_(np.array(y))); w = .085 + .02 * math.sin(i * 2.3); P = np.array([(x0 - w, y - .025), (x0 - w * .4, y - .01), (x0 + w * .4, y + .012), (x0 + w, y + .03)]); O.raiz(en_tambor(P[:, 0], P[:, 1], panza(P[:, 0], P[:, 1]) + [-.012, .030, .030, -.012]), .020, 4, 'vientre', 'puntada', 7, 5, grupo=2, col=lambda V, N: capa(tono(len(V), C['soga'] * .8), C['raiz3'], sua(.2, -.7, N[:, 1])), anillos=[0, 1, 3], paso=2)
def nido(E, O, c, n_, R, hueso, semilla, huevos=3):
    """Un nido atascado en el pelo: ramitas dadas vuelta en ronda, puntas que se escapan, y los huevos."""
    d = np.random.default_rng(semilla); F = cb.eje(uni(v3(n_))); X, Z = F[0], np.cross(uni(v3(n_)), F[0]); Y = uni(v3(n_)); co = lambda V, N: capa(capa(tono(len(V), C['nido']), C['nido2'], sua(.0, .8, N[:, 1] + .6 * ru(V, 30, 1, semilla))), C['raiz3'], sua(.1, -.6, N[:, 1]))
    for i in range(10): a0, la = d.uniform(0, PI2), d.uniform(1.7, 3.1); ro, h = R * d.uniform(.78, 1.10), R * d.uniform(-.34, .30); a = a0 + np.linspace(0, la, 4); esc = np.r_[1, 1, 1, d.uniform(1.0, 1.45)]; O.raiz(c + (X * np.cos(a)[:, None] + Z * np.sin(a)[:, None]) * (ro * esc * (1 - .25 * (h < 0)))[:, None] + Y * (h + .10 * R * np.sin(a * 2 + i))[:, None], (.016, .022, .014), 3, hueso, 'nido', 7, 6, co, anillos=[0, 3], paso=1 if i % 2 else 3)
    V, N, T = (np.asarray(q) for q in cb.esfera(5, 8)[:3]); O.pon(c + (V * R * v3(.86, .40, .86)) @ np.stack([X, Y, Z]) - Y * R * .18, N @ np.stack([X, Y, Z]), T, C['hondo'] * 1.6, (.95, 0, 0, 0), hueso, 70, T, 'nido')
    for i in range(huevos): a = i * PI2 / max(1, huevos) + .4; V, N, T = (np.asarray(q) for q in cb.esfera(4, 6)[:3]); O.pon(c + (X * math.cos(a) + Z * math.sin(a)) * R * .33 + Y * R * .24 + V * v3(.062, .080, .062) * (R / .27), N, T, C['huevo'] * (.9 + .1 * i), (.45, 0, .3, 0), hueso, 91 + i, T, 'huevo')
def enredos(E, O, b):
    """Las raíces que le entran y le salen: el rebozo que le cruza el pecho, las que le sostienen el vientre como dedos, las de la falda que van al piso y las mayores, que bajan del techo y le entran por la espalda."""
    d = np.random.default_rng(8); Hc = lambda V: pesos_cuerpo(E, V)
    for i in range(5): u = i / 4 - .5; P = pegada(b, [(-(1.02 + .05 * u), 3.02 + .16 * u, -.30), (-(.86 + .1 * u), 3.12 + .1 * u, .02), (-.46, 2.86 + .34 * u, .22), (.06, 2.56 + .36 * u, .34), (.50, 2.34 + .32 * u, .22), (.78, 2.16 + .28 * u, -.06)], [-.03, .020, .022, .020, .018, -.03]); O.raiz(P, (.040, .058, .062, .060, .052, .036), 4, Hc, 'rebozo', 3, 3, n=10, anillos=[0, 3, 6, 9])
    for i in range(6): u = i / 5 - .5; P = pegada(b, [(1.06 + .05 * u, 2.98 + .18 * u, -.34), (.92 + .1 * u, 3.16 + .1 * u, -.02), (.58, 2.92 + .30 * u, .20), (.10, 2.62 + .34 * u, .36), (-.38, 2.34 + .32 * u, .30), (-.74, 2.12 + .28 * u, .06), (-.80, 2.00 + .24 * u, -.30)], [-.03, .035, .040, .045, .040, .035, -.03]); P = P + b.n(P) * (.016 * np.sin(np.arange(len(P)) * 1.7 + i * 2.4))[:, None]; O.raiz(P, (.045, .060, .064, .062, .064, .058, .040), 4, Hc, 'rebozo', 3, 2, n=12, anillos=[0, 3, 6, 9, 11])
    for s in (1, -1):
        for i in range(4): a = .55 + .33 * i; P = pegada(b, [(s * 1.10, 1.95 - .36 * i, -.20), (s * 1.06, 1.60 - .34 * i, .35), (s * (.86 - .05 * i), 1.10 - .22 * i, .90), (s * (.52 - .08 * i), .84 - .15 * i, 1.14), (s * (.22 - .02 * i), .66 - .10 * i, 1.20)], [-.05, .030, .032, .028, -.035]); O.raiz(P, (.075, .070, .058, .042, .022), 4, Hc, 'sosten', 3, 3, n=9, anillos=[0, 2, 4, 6, 8])
    for i in range(11): a = .25 + i * PI2 / 11 + d.uniform(-.12, .12); w = d.uniform(-.35, .35); q = lambda r, y, e: (math.sin(a + e) * r, y, math.cos(a + e) * r * .96 - .10); P = pegada(b, [q(.95, 1.02, 0), q(1.18, .66, w * .4), q(1.45, .26, w), q(1.72, .05, w * 1.2), q(2.0 + d.uniform(0, .3), .0, w * 1.6)], [-.03, .03, .04, .05, .03]); P[:, 1] = np.r_[P[:3, 1], .05, -.03]; O.raiz(P, (.045, .070, .075, .060, .030), 4, Hc, 'pata', 3, 4, n=8, anillos=[0, 2, 4, 7])
    # las mayores: bajan del techo, de la selva que tiene encima, y le entran por la nuca y por la espalda. De este lado se mueven con ella y arriba son la sala
    for i in range(8):
        f = (i + .5) / 4 - 1 + d.uniform(-.06, .06); w = d.uniform(-1, 1, 12); q = 1 - f * f; s2 = (-1) ** i; P = [v3(f * .50, 2.45 + .50 * q, -.46), v3(f * .92, 3.15 + .55 * q, -.95), v3(f * 1.28 + .22 * s2, 4.10 + .35 * q, -1.42 - .2 * abs(w[1])), v3(f * 1.35 - .42 * s2 + .22 * w[2], 5.15, -1.75 - .4 * w[3]), v3(f * 1.9 + .50 * s2 + .3 * w[4], 6.35, -2.0 + .4 * w[3]), v3(f * 2.2 - .45 * s2 + .5 * w[6], 7.9, -2.3 - .5 * w[7]), v3(f * 3.3 + .6 * w[8], 10.2, -2.7 + .5 * w[9])]
        g = d.uniform(.62, 1.35); W = lambda V, o=P[0]: cuatro(E, (lambda k: {'spine_03': k, 'root': 1 - k})(sua(3.0, .30, np.linalg.norm(V - o, axis=1)))); O.raiz(P, np.array([.085, .120, .112, .128, .125, .19, .29]) * g, 5, W, 'mayor', 3, 1 + i % 3, n=14, anillos=[0, 2, 4, 6, 8, 10, 13]); Q = cb.curva(np.array(P), 30)
        for k in (8 + i % 4,): p = Q[k]; L_ = d.uniform(.45, 1.2); O.raiz([p, p + v3(.05 * w[0], -L_ * .5, .05), p + v3(.08 * w[1], -L_, .06 * w[2])], (.034, .024, .006), 3, W, 'barba', 3, 1, anillos=[0, 2], paso=1)
    # y las que se van por el piso: entran y salen del barro
    for i in range(8):
        a = -2.5 + i * 5.0 / 7 + d.uniform(-.18, .18); R1 = d.uniform(2.7, 3.9); w = d.uniform(-.35, .35); ph = d.uniform(0, 6); P = [v3(math.sin(a + w * t) * r, y, math.cos(a + w * t) * r * .96 - .10) for t, r, y in [(0, 1.34, .34), (.1, 1.62, .10)] + [(t, 1.62 + (R1 - 1.62) * t, .035 + .075 * math.sin(ph + t * 11) - .05 * t) for t in np.linspace(.2, 1, 6)]]; g = d.uniform(.8, 1.3); O.raiz(P, np.array([.060, .080, .082, .076, .066, .054, .040, .018]) * g, 4, lambda V: cuatro(E, {'base': sua(1.9, 1.4, np.hypot(V[:, 0], V[:, 2])), 'root': sua(1.4, 1.9, np.hypot(V[:, 0], V[:, 2]))}), 'rastrera', 3, 4, n=10, anillos=[0, 2, 4, 6, 9])
    # caracoles y hojas muertas que se le pegaron
    for p, r in (((-.62, 3.34, .02), .062), ((-1.22, 3.20, .06), .050), ((.72, 1.02, 1.05), .055), ((-1.05, .62, .92), .060)): c = pegada(b, [p], r * .7)[0]; V, N, T = (np.asarray(q) for q in cb.esfera(4, 6)[:3]); O.pon(c + V * r * v3(1.1, 1, .8), N, T, capa(tono(len(V), hexa('#c9b184')), hexa('#6b4a2c'), sua(.2, .5, np.sin(np.arctan2(V[:, 1], V[:, 0]) * 2 + np.linalg.norm(V[:, :2], axis=1) * 9))), (.3, 0, .1, 0), Hc(V * 0 + c), 95, T, 'caracol')

def malla():
    E = esqueleto(); O = Obra(E); b = Barro(); masas(b); tod = Barro(); masas(tod, False); HW = lambda X, F: pesos_cuerpo(E, X)
    sale = lambda V, N: .020 * ru(V, 7, 3, 4) + .012 * ru(V, 19, 2, 5) + .045 * musgo_en(V, N) * (.6 + .6 * ru(V, 24, 2, 6))
    p = O.blando(b, 1060, pinta_barro, .030, lambda V: 1 + .6 * (V[:, 1] > 2.2) + .5 * (V[:, 1] < .25) + .6 * (np.abs(np.linalg.norm(V - D0, axis=1) - RD) < .14), HW, None, 0, 0, 'cuerpo', sale); hon = cb.hondura(p.V, p.N, p.T, 3); p.zona = 10 + np.floor(9 * moja_en(p.V, p.N, hon)); p.T2 = cb.liviana(p.V, p.N, p.T, 760)
    M2.M = sys.modules[__name__]; M2.brazo(E, O); M2.mano(E, O)
    q = cabeza(E, O); print('  cabeza', CAB['mm'].min(0).round(), CAB['mm'].max(0).round()); tambor(E, O, tod); M2.costra(E, O, tod); M2.pelo(E, O, tod, q['en']); enredos(E, O, tod); nido(E, O, HC + v3(56, 88, -30) * SC / 1000, (.42, .88, .12), .27, 'Head', 4, 3); nido(E, O, v3(-.86, 2.30, .84), (-.2, .9, .4), .19, 'pelo_fr_2', 9, 2); M2.brotes(E, O.L, O)
    for p in O.L:
        if not hasattr(p, 'zona'): p.zona = np.zeros(len(p.V))
    return E, O.L, tod
def aire(L):
    al.oclusion([p for p in L if p.nombre != 'costra'], [[2]], .034, .85); q = [p for p in L if p.nombre == 'costra']
    for p in q: p.ao = np.clip(.45 + .55 * sua(-.5, .3, p.N @ ND), 0, 1)
    for p in L:
        if hasattr(p, 'ao0'): p.ao = np.minimum(1, p.ao0 * (.55 + .45 * p.ao)) if len(p.ao0) == len(p.V) else p.ao
def cuenta(L):
    r = {}
    for p in L: a = r.setdefault(p.nombre, [0, 0]); a[0] += len(p.T); a[1] += len(p.T2)
    print({k: tuple(v) for k, v in r.items()}, 'total', sum(v[0] for v in r.values()), sum(v[1] for v in r.values()), 'puntos', sum(len(p.V) for p in L))
if __name__ == '__main__':
    ruta = cb.TMP + f'/{ID}.pkl'
    if 'misma' in sys.argv: E, L, q = pickle.load(open(ruta, 'rb')); b = Barro(); b.A, b.L, b.LH, b.nom = q
    else: E, L, b = malla(); aire(L); pickle.dump((E, L, (b.A, b.L, b.LH, b.nom)), open(ruta, 'wb'))
    cuenta(L); print(len(E), 'huesos'); P = cb.juntar(L); sal = next((a[4:] for a in sys.argv if a.startswith('sal=')), f'{cb.TMP}/{ID}_ver.png')
    if 'ver' in sys.argv:
        g = [1, 2]; I = [cb.foto(P, az, el, 92, (430, 470), (0, 2.25, 0), 1, lz, grupos=gg) for az, el, lz, gg in ((20, 30, 'cueva', g), (0, 8, 'taller', [2]), (-50, 30, 'noche', [2]))]; I += [cb.foto(P, 25, 24, 300, (430, 470), (0, 3.85, .2), 1, 'taller', grupos=g), cb.foto(P, 160, 30, 92, (430, 470), (0, 2.25, 0), 1, 'taller', grupos=g), cb.foto(P, 12, 26, 230, (430, 470), (0, 2.0, .6), 1, 'cueva', grupos=g)]; cb.guardar(cb.pegar(I, 3), sal)
    if 'clips' in sys.argv or 'exportar' in sys.argv: import madre_clips as MC; (MC.mira if 'clips' in sys.argv else MC.exportar)(E, L, sys.argv)
