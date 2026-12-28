"""El de los campanarios: un murciélago de 2,2 m de punta a punta. Alas de cuero gastado que dejan pasar la luz (se le ven los huesos y las venas), gorguera de pelo ceniza, orejas enormes y cara de perro arrugado.
Duerme colgado de lo que quedó de la soga de la campana, envuelto en sus alas.
    $PY murcielago_gigante.py ver | cerca | clips <nombres|todos> [lado] [alto] | exportar | comprobar      (`misma` no vuelve a esculpir)
Está modelado volando, boca abajo y con las alas abiertas; los clips lo suben a 1,5 m y lo paran. Grupos: 1 las alas de siempre, 2 las rotosas, 3 la oreja izquierda entera, 4 la oreja mordida, 5 lo del campanero (el collar de soga con la campanita rajada).
"""
import sys, math, pickle, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
ID = 'murcielago_gigante'; ALTO = 2.0; VUELA = 1.5; PI2 = 2 * math.pi; S = ma.suave; o = ma.onda; esp = lambda p: v3(p) * [-1, 1, 1]
J = {k: v3(np.array(v, float) - (0, .118, 0)) for k, v in dict(pelvis=(0, .205, -.170), pecho=(0, .215, -.030), cuello=(0, .240, .118), cabeza=(0, .262, .196), hom=(.086, .236, .070), codo=(.350, .268, -.050), mun=(.690, .252, .165), pul=(.704, .262, .262),
    d3a=(.945, .248, .140), d3b=(1.105, .224, -.075), d4a=(.872, .240, -.040), d4b=(.930, .206, -.330), d5a=(.722, .238, -.095), d5b=(.655, .198, -.400), cad=(.046, .190, -.185), rod=(.104, .170, -.262), tob=(.112, .150, -.372), dpi=(.114, .128, -.440)).items()}
CENTRO = v3(0, .100, -.02); KC = 1.36; RCA = rx(gr(6))
def cab(p): return J['cabeza'] + np.asarray(p, float) * KC @ RCA
C = {k: hexa(v) for k, v in dict(pelo='#2c2320', pelo2='#4e4036', panza='#5a493c', ceniza='#a69c88', ceniza2='#6f675a', cara='#6b554b', cara2='#8d7466', hondo='#1a1210', cuero='#46322a', cuero2='#694a3d', vena='#291513', hueso='#b9a78a', hueso2='#8b7862', una='#15100e', diente='#d8cba4', ojo='#ff9a3c', oreja='#7c5347', oreja2='#a5705c', soga='#7a6a4c', soga2='#4a3e2c', bronce='#6a6a48', verdin='#4b6a58').items()}

# ------------------------------------------------------------------ el cuerpo
def torso(b):
    q = J; b.huevo(q['pecho'] + v3(0, -.012, .070), (.090, .092, .112), k=.02, n='pecho'); b.huevo(q['pecho'] + v3(0, -.026, .020), (.074, .078, .120), k=.05, n='pecho'); b.huevo(q['pelvis'] + v3(0, -.006, .020), (.060, .054, .085), k=.05, n='grupa'); b.huevo(q['hom'] + v3(-.022, .004, -.004), (.044, .040, .052), k=.035, par=True, n='hombro'); b.lonja((.022, .050, .100), q['hom'] + v3(.020, -.030, 0), .044, .030, (.2, 1, .1), .6, k=.03, par=True, n='pectoral')
    b.hueso(q['pecho'] + v3(0, .010, .120), q['cabeza'] + v3(0, -.004, -.010), .058, .050, k=.04, n='cuello'); b.hueso((0, .118, -.12), (0, .142, .05), 0, 0, k=.018, op='surco', am=-.006, n='lomo'); b.hueso((0, .012, .10), (0, .010, -.02), 0, 0, k=.014, op='surco', am=.006, n='quilla')
def cabeza(b):
    b.entra(RCA, J['cabeza'], KC); b.huevo((0, .012, .008), (.043, .040, .050), k=.02, n='craneo'); b.huevo((0, .000, .050), (.033, .029, .032), k=.02, n='cara'); b.hueso((0, -.006, .058), (0, -.011, .092), .0235, .0190, k=.012, n='hocico'); b.huevo((.0225, -.020, .070), (.0140, .0165, .0215), k=.010, par=True, n='belfo'); b.huevo((0, .003, .106), (.0150, .0100, .0080), k=.006, n='nariz'); b.huevo((.0072, .0010, .1130), (.0050, .0046, .0080), k=.003, op='-', par=True, n='narina'); b.lonja((0, .008, .103), (0, .034, .092), .0120, .0040, (0, .3, 1), .40, k=.006, n='hoja')
    b.tubo([(.004, .030, .062), (.022, .033, .054), (.040, .020, .032)], (.0085, .0095, .0070), k=.009, par=True, n='ceja'); b.huevo((.0245, .0135, .0580), (.0120, .0098, .0130), k=.006, op='-', par=True, n='orbita'); b.huevo((.034, .038, -.002), (.0200, .0170, .0170), k=.016, par=True, n='oido')
    for j, (y, z) in enumerate(((.022, .078), (.013, .086), (.004, .094))): b.tubo([(.002, y + .006, z + .002), (.012, y + .003, z - .002), (.022 + .003 * j, y - .012, z - .012), (.026 + .003 * j, y - .030, z - .016)], (0, 0), op='surco', am=.0042, k=.0044, par=True, n='arruga')      # la cara de perro viejo
    b.tubo([(.012, .044, .046), (.006, .036, .062)], (0, 0), op='surco', am=.004, k=.005, par=True, n='arruga'); b.lonja((0, -.030, .034), (0, -.026, .090), .020, .012, (0, 1, 0), .5, k=.004, op='-', n='boca'); b.sale()
QUIJ = v3(0, -.016, .026); ABRE = gr(26)
def quijada(b): b.entra(RCA, J['cabeza'], KC); b.entra(rx(ABRE).T, QUIJ); b.lonja((.024, -.004, .002), (.010, -.010, .060), .0100, .0080, (0, 1, .1), .75, k=.008, par=True, n='rama'); b.lonja((0, -.008, .020), (0, -.009, .064), .020, .012, (0, 1, 0), .42, k=.010, n='piso'); b.huevo((0, -.013, .064), (.012, .008, .008), k=.008, n='menton'); b.sale(); b.sale()
def pinta_cuerpo(V, N, hon):
    n1, n2 = ru(V, 15, 3, 1), ru(V, 44, 2, 4); h = (V - J['cabeza']) @ RCA.T / KC; hz, hy, hx = h[:, 2], h[:, 1], np.abs(h[:, 0]); y, z = V[:, 1], V[:, 2]; ca = sua(.018, .042, hz); c = tono(len(V), C['pelo']); c = capa(c, C['pelo2'], .7 * sua(-.1, .5, n1 + .5 * n2)); c = capa(c, C['panza'], .75 * sua(.2, -.6, N[:, 1]) * (z < .12)); c = capa(c, C['hondo'], .7 * np.clip(-hon * 1.3, 0, 1))
    k = tono(len(V), C['cara']); k = capa(k, C['cara2'], .85 * np.clip(hon * 1.2 + .15, 0, 1)); k = capa(k, C['hondo'], .95 * np.clip(-hon * 1.7, 0, 1)); k = capa(k, C['hondo'], .92 * sua(.021, .012, np.linalg.norm(np.stack([hx, hy, hz], 1) - v3(.0245, .0135, .060), axis=1))); k = capa(k, C['hondo'], .85 * sua(.103, .110, hz + .3 * hy)); k = capa(k, C['vena'], .8 * sua(-.020, -.030, hy) * (hz > .03)); c = capa(c, k, ca * sua(-.055, -.04, hy)); m = ca > .5
    return np.clip(c * (1 + .14 * n1 + .10 * n2)[:, None], 0, 1), np.stack([np.where(m, .46, .82) + .06 * n1, 0 * y, np.where(m, .20, .05), 0 * y], 1)

# ------------------------------------------------------------------ las alas: cuero de una sola hoja entre los dedos
CAD = {3: ('mun', 'd3a', 'd3b'), 4: ('mun', 'd4a', 'd4b'), 5: ('mun', 'd5a', 'd5b')}
def por(cad, v):
    """Un punto a lo largo de una cadena de coyunturas (0 a 1) y cuánto va ya en el segundo hueso."""
    P = [J[k] for k in cad]; L = [np.linalg.norm(b - a) for a, b in zip(P[:-1], P[1:])]; s = np.clip(np.asarray(v, float), 0, 1) * sum(L); f = np.clip(s / L[0], 0, 1)[..., None]; g = np.clip((s - L[0]) / L[1], 0, 1)[..., None]; return P[0] + (P[1] - P[0]) * f + (P[2] - P[1]) * g, sua(-.022, .022, s - L[0])
def tejer(P, W, E, sg, grupo, dado, rotos, borde=None, nombre='cuero', raiz=None):
    """La malla de un paño por su grilla (filas de la raíz al borde): pesos por nombre, el borde comido y los agujeros. sg: -1 el ala derecha."""
    f, c = P.shape[:2]; d = np.random.default_rng(dado); quita = set()
    for _ in range(rotos): j, i = int(d.integers(max(2, f // 3), f - 1)), int(d.integers(1, c - 2)); quita.add((j, i)); (d.random() < .55) and quita.add((j, i + (1 if d.random() < .5 else -1))); (d.random() < .45) and quita.add((j - 1, i))
    V = P.reshape(-1, 3).copy(); mu = {(j, i) for (j, i) in quita}; tocan = np.zeros((f, c))
    for (j, i) in mu:
        for a in (0, 1):
            for b in (0, 1): tocan[min(j + a, f - 1), min(i + b, c - 1)] += 1
    dj, di = np.gradient(P, axis=0), np.gradient(P, axis=1); w = ((tocan > 0) & (np.arange(c)[None] > 0) & (np.arange(c)[None] < c - 1))[..., None]; V = (P + w * (dj * d.uniform(-.34, .34, (f, c, 1)) + di * d.uniform(-.34, .34, (f, c, 1)))).reshape(-1, 3)
    T = [q for j in range(f - 1) for i in range(c - 1) if (j, i) not in mu for q in (((j * c + i, j * c + i + 1, j * c + c + i + 1), (j * c + i, j * c + c + i + 1, j * c + c + i)) if (i + j) % 2 else ((j * c + i, j * c + i + 1, j * c + c + i), (j * c + i + 1, j * c + c + i + 1, j * c + c + i)))]; T = np.array(T, np.int32); n = cb.normales_malla(P.reshape(-1, 3), np.array([q for j in range(f - 1) for i in range(c - 1) for q in ((j * c + i, j * c + i + 1, j * c + c + i + 1), (j * c + i, j * c + c + i + 1, j * c + c + i))], np.int32)); n = n * (1 if n[:, 1].mean() > 0 else -1)
    nom = list(W); X = np.stack([np.broadcast_to(W[k], (f, c)).ravel() for k in nom], 1); X = X / X.sum(1, keepdims=True); H, We = cb.cuatro(X, [E[k.replace('*', 'l' if sg > 0 else 'r')] for k in nom]); vj, vi = np.meshgrid(np.linspace(0, 1, f), np.linspace(0, 1, c), indexing='ij'); v, u = vj.ravel(), vi.ravel(); n1, n2 = ru(V, 9, 3, dado), ru(V, 28, 2, dado + 5)
    co = capa(tono(len(V), C['cuero']), C['cuero2'], .9 * sua(.25, .95, v + .25 * n1) * sua(0, .3, np.minimum(u, 1 - u) + .12)); co = capa(co, C['cuero'] * .62, .75 * sua(.13, .02, np.minimum(u, 1 - u))); ve = np.minimum(np.abs(ru(V, (11, 1, 5.5), 2, dado + 31)), np.abs(ru(V, (6, 1, 13), 2, dado + 47)) * 1.2); co = capa(co, C['vena'], .75 * sua(.055, .015, ve) * sua(0, .2, v)); co = capa(co, C['ceniza2'], .30 * sua(.15, .5, n2)); co = capa(co, C['vena'], .55 * (tocan.ravel() > 0)); co = capa(co, C['hondo'], .45 * sua(.96, 1, v))
    if sg < 0: V, n, T = V * [-1, 1, 1], n * [-1, 1, 1], T[:, ::-1].copy()
    return cb.Trozo(V, n, T, np.clip(co * (1 + .12 * n1)[:, None], 0, 1), np.stack([.62 + .08 * n2, 0 * v, .96 - .30 * sua(.14, .0, np.minimum(u, 1 - u)), 0 * v], 1), H, We, 10, grupo, .15 * v, ao=np.full(len(V), .96), nombre=nombre)
def ala(E, sg, grupo, dado, rotos, comido):
    d = np.random.default_rng(dado * 7 + 1); L = []; G = lambda f, c: np.meshgrid(np.linspace(0, 1, f), np.linspace(0, 1, c), indexing='ij'); mues = lambda c: np.r_[0, d.choice([0, .04, .10, .20], c - 2, p=[.35, .3, .2, .15]) * comido, 0]
    for a, b, bo in ((4, 3, 'mem_*_3'), (5, 4, 'mem_*_2')):
        f, c = 10, 8; v, u = G(f, c); v = .07 + .93 * v; A, wa = por(CAD[a], v); B, wb = por(CAD[b], v); P = A + (B - A) * u[..., None]; m = mues(c)[None]; k = .17 * np.sin(math.pi * u) * v ** 3 + m * v ** 4; P = P + (J['mun'] - P) * k[..., None] + UP * (.020 * np.sin(math.pi * u) * np.sin(math.pi * v * .9))[..., None]; g = 1.6 * (u * (1 - u)) * sua(.05, .6, v)
        L.append(tejer(P, {f'd{a}_*_1': (1 - u) ** 1.2 * (1 - wa), f'd{a}_*_2': (1 - u) ** 1.2 * wa, f'd{b}_*_1': u ** 1.2 * (1 - wb), f'd{b}_*_2': u ** 1.2 * wb, bo: g}, E, sg, grupo, dado + a, rotos))
    # el paño grande: del brazo a la pata, del costado al dedo de adentro
    f, c = 11, 13; v, u = G(f, c); lado = np.array([J['hom'] * [.80, 1, 1] + v3(0, -.030, -.03), v3(.066, .066, -.09), J['cad'] + v3(.014, 0, 0), J['rod'], J['tob'] + v3(.004, .002, -.01)]); A = cb.curva(lado, f)[:, None] * np.ones((1, c, 1)); B, wb = por(CAD[5], v); arm = np.array([J['hom'] + (J['codo'] - J['hom']) * min(1, q / .46) + (J['mun'] - J['codo']) * max(0, (q - .46) / .54) for q in np.linspace(0, 1, c)])[None] * np.ones((f, 1, 1)); m = mues(c)[None]
    ab = A[-1:, :1] * (1 - u[..., None]) + J['d5b'] * u[..., None]; hu = (.26 * np.sin(math.pi * u) ** .9 + m)[..., None]; ab = ab + (arm - ab) * hu; e, w = u[..., None], v[..., None]; P = (1 - e) * A + e * B + (1 - w) * arm + w * ab - ((1 - e) * (1 - w) * A[:1, :1] + e * (1 - w) * J['mun'] + (1 - e) * w * A[-1:, :1] + e * w * J['d5b']); P = P + UP * (.030 * np.sin(math.pi * u) * np.sin(math.pi * np.minimum(v, .98) * .85))[..., None]
    wl = (1 - u) ** 2.2 * (.12 + v ** .5); wr = u ** 2.2 * (.12 + v ** .5); wt = 1.3 * (1 - v) ** 2.4 * sua(0, .16, u) * sua(1.0, .90, u + .10 * (v < .05)); wm = 2.6 * (u * (1 - u)) ** 1.1 * sua(.05, .6, v); pe, pa1, pa2 = sua(.45, .25, v), sua(.25, .45, v) * sua(.80, .62, v), sua(.62, .80, v)
    L.append(tejer(P, {'pecho': wl * pe, 'pata_*_1': wl * pa1, 'pata_*_2': wl * pa2, 'd5_*_1': wr * (1 - wb), 'd5_*_2': wr * wb, 'ala_*_1': wt * sua(.52, .40, u), 'ala_*_2': wt * sua(.40, .52, u) + .001, 'mem_*_1': wm}, E, sg, grupo, dado + 1, rotos + 1))
    # el paño de adelante, del cuello a la muñeca
    f, c = 3, 8; v, u = G(f, c); A = np.array([J['hom'] + (J['codo'] - J['hom']) * min(1, q / .46) + (J['mun'] - J['codo']) * max(0, (q - .46) / .54) for q in np.linspace(0, 1, c)])[None] * np.ones((f, 1, 1)); fr = (J['cuello'] * [0, 1, 1] + v3(.050, .010, .02)) * (1 - u[..., None]) + (J['mun'] + v3(-.01, .004, .030)) * u[..., None] + v3(0, 0, -1) * (.070 * np.sin(math.pi * u))[..., None]; P = A + (fr - A) * v[..., None]
    L.append(tejer(P, {'ala_*_1': (1 - v) * sua(.52, .40, u) + .35 * v * np.sin(math.pi * u), 'ala_*_2': (1 - v) * sua(.40, .52, u) + v * u ** 1.5, 'pecho': v * (1 - u) ** 2 + (1 - v) * sua(.10, 0, u)}, E, sg, grupo, dado + 9, 0)); return L
def cola(E):
    f, c = 6, 7; v, u = np.meshgrid(np.linspace(0, 1, f), np.linspace(-1, 1, c), indexing='ij'); q = np.abs(u)[..., None]; A = np.array([J['cad'] * [0, 1, 1] + v3(0, .004, -.02 - .20 * w) for w in np.linspace(0, 1, f)])[:, None] * np.ones((1, c, 1)); B = np.array([cb.curva([J['cad'], J['rod'], J['tob']], f)[j] for j in range(f)])[:, None]; B = B * np.stack([np.sign(u) + (u == 0), 0 * u + 1, 0 * u + 1], -1); P = A * (1 - q) + B * q; P[-1] += v3(0, 0, .05) * np.sin(math.pi * np.abs(u[-1]))[:, None]
    a, b = sua(.55, .35, v), sua(.35, .55, v); L = np.maximum(u, 0) ** 1.3, np.maximum(-u, 0) ** 1.3; t = tejer(P, {'pelvis': (1 - np.abs(u)) ** 1.3 + .02, 'pata_l_1': L[0] * a, 'pata_l_2': L[0] * b, 'pata_r_1': L[1] * a, 'pata_r_2': L[1] * b}, E, 1, 0, 77, 0); return t

# ------------------------------------------------------------------ huesos
def esqueleto():
    E = cb.Esqueleto(); q = J; E.pon('pelvis', None, q['pelvis']); E.pon('pecho', 'pelvis', q['pecho']); E.pon('cuello_1', 'pecho', q['cuello']); E.pon('cabeza', 'cuello_1', q['cabeza'], fin=cab((0, 0, .09))); E.pon('quijada', 'cabeza', cab(QUIJ), fin=cab((0, -.03, .08)))
    for l, m in (('l', v3), ('r', esp)): a = v3(.036, .046, .000); E.pon(f'oreja_{l}_1', 'cabeza', m(cab(a))); E.pon(f'oreja_{l}_2', f'oreja_{l}_1', m(cab(a + v3(.030, .068, -.018))), fin=m(cab(a + v3(.05, .13, -.04))))
    for l, m in (('l', v3), ('r', esp)):
        E.pon(f'ala_{l}_1', 'pecho', m(q['hom'])); E.pon(f'ala_{l}_2', f'ala_{l}_1', m(q['codo'])); E.pon(f'ala_{l}_3', f'ala_{l}_2', m(q['mun']))
        for k in (3, 4, 5): E.pon(f'd{k}_{l}_1', f'ala_{l}_3', m(q['mun'] + (q[f'd{k}a'] - q['mun']) * .06)); E.pon(f'd{k}_{l}_2', f'd{k}_{l}_1', m(q[f'd{k}a']), fin=m(q[f'd{k}b']))
        E.pon(f'mem_{l}_1', f'ala_{l}_2', m((.40, .118, -.14))); E.pon(f'mem_{l}_2', f'ala_{l}_3', m((q['d4a'] + q['d5b']) / 2)); E.pon(f'mem_{l}_3', f'ala_{l}_3', m((q['d3b'] + q['d4b']) / 2 * .7 + q['mun'] * .3))
        E.pon(f'pata_{l}_1', 'pelvis', m(q['cad'])); E.pon(f'pata_{l}_2', f'pata_{l}_1', m(q['rod'])); E.pon(f'pata_{l}_3', f'pata_{l}_2', m(q['tob']), fin=m(q['dpi']))
    a = J['cuello'] + v3(0, -.062, .012); [E.pon(f'cuelga_campana_{i + 1}', 'cuello_1' if i == 0 else 'cuelga_campana_1', a + v3(0, -.055 * i, 0), fin=a + v3(0, -.055 * (i + 1), 0)) for i in range(2)]; E.pon('soga', 'pelvis', J['pelvis'] + v3(0, .002, .005)); return E.cerrar()
def tubo(E, pts, r, pesos, col, parte, grupo=0, lados=6, asp=.5, pasa=.05, nombre='hueso', punta=True, espejo=False, livianos=None, paso=2):
    """Un hueso o una pata por sus anillos. pesos: [{hueso: cuánto}] por anillo."""
    V, N, T, T2, ix, an = al.manga(pts, r, lados, None, livianos, paso, .9 if punta else False); nom = sorted({k for w in pesos for k in w}); X = np.array([[w.get(k, 0) for k in nom] for w in pesos])[ix]; H, W = cb.cuatro(X / X.sum(1, keepdims=True), [E[k] for k in nom]); c = np.asarray(col, float); c = c[ix] if c.ndim == 2 else tono(len(V), c); c = c * (1 + .12 * np.sin(an) + .10 * ru(V, 30, 2, 3))[:, None]
    if espejo: V, N, T, T2 = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy(), T2[:, ::-1].copy()
    return cb.Trozo(V, N, T, np.clip(c, 0, 1), (asp, 0, pasa, 0), H, W, parte, grupo, T2=T2, nombre=nombre)
def huesos_ala(E, l):
    """El brazo peludo y los dedos: se ven por fuera del cuero, pálidos."""
    q = J; L = []; sg = l == 'r'; n = lambda s: f'{s}_{l}'; p = lambda a, b, t: a + (b - a) * t; hs, co, mu = q['hom'], q['codo'], q['mun']
    pts = [hs + v3(-.030, -.004, 0), p(hs, co, .18), p(hs, co, .55), p(hs, co, .90), p(co, mu, .06), p(co, mu, .35), p(co, mu, .72), p(co, mu, .97), mu + v3(.016, 0, .012)]; r = [.040, .034, .026, .0215, .0225, .0195, .0155, .0175, .0130]; W = [{'pecho': 1}, {'pecho': .25, f'ala_{l}_1': .75}, {f'ala_{l}_1': 1}, {f'ala_{l}_1': .75, f'ala_{l}_2': .25}, {f'ala_{l}_1': .25, f'ala_{l}_2': .75}, {f'ala_{l}_2': 1}, {f'ala_{l}_2': 1}, {f'ala_{l}_2': .6, f'ala_{l}_3': .4}, {f'ala_{l}_3': 1}]
    L.append(tubo(E, pts, r, W, [C['pelo'], C['pelo'], C['pelo2'], C['pelo2'], C['pelo2'], C['hueso2'], C['hueso2'], C['hueso'], C['hueso']], 3 + 2 * sg, espejo=sg, livianos=[0, 2, 4, 6, 7], nombre='brazo', asp=.75))
    for k in (3, 4, 5):
        a, b = q[f'd{k}a'], q[f'd{k}b']; m0 = p(mu, a, .02); pts = [m0, p(mu, a, .35), p(mu, a, .80), a, p(a, b, .12), p(a, b, .55), p(a, b, .97)]; r = [.0145, .0112, .0108, .0150, .0108, .0094, .0060]; h1, h2 = f'd{k}_{l}_1', f'd{k}_{l}_2'; W = [{f'ala_{l}_3': .6, h1: .4}, {h1: 1}, {h1: .97, h2: .03}, {h1: .5, h2: .5}, {h1: .1, h2: .9}, {h2: 1}, {h2: 1}]
        L.append(tubo(E, pts, r, W, [C['hueso2'], C['hueso2'], C['hueso'], C['hueso'] * 1.1, C['hueso2'], C['hueso2'], C['una']], 3 + 2 * sg, espejo=sg, livianos=[0, 3, 6], nombre='dedo'))
    V, N, T = cb.cono(mu + v3(0, .004, .010), q['pul'] + v3(-.004, -.030, .012), .0155, 5, curva_=v3(0, .020, .012)); L.append(cb.Trozo(*(cb.espejar(V, N, T) if sg else (V, N, T)), capa(tono(len(V), C['hueso2']), C['una'], sua(.20, .26, V[:, 2])), (.35, 0, 0, 0), *cb.pegado(len(V), E[f'ala_{l}_3']), 3 + 2 * sg, nombre='pulgar'))
    c, r_, t, d = (q[k] for k in ('cad', 'rod', 'tob', 'dpi')); W = [{'pelvis': .7, f'pata_{l}_1': .3}, {f'pata_{l}_1': 1}, {f'pata_{l}_1': .5, f'pata_{l}_2': .5}, {f'pata_{l}_2': 1}, {f'pata_{l}_2': .5, f'pata_{l}_3': .5}, {f'pata_{l}_3': 1}]; L.append(tubo(E, [c + v3(-.012, 0, .01), p(c, r_, .5), r_, p(r_, t, .5), t, p(t, d, .55)], [.032, .026, .0195, .0155, .0145, .0130], W, [C['pelo'], C['pelo'], C['pelo2'], C['hueso2'], C['hueso2'], C['hueso2']], 7 + 2 * sg, espejo=sg, livianos=[0, 2, 4, 5], nombre='pata'))
    for x in (-.018, 0, .018): V, N, T = cb.cono(p(t, d, .5) + v3(x * .7, 0, 0), d + v3(x * 1.6, -.020, -.016), .0085, 4, curva_=v3(0, .014, -.006)); L.append(cb.Trozo(*(cb.espejar(V, N, T) if sg else (V, N, T)), C['una'], (.3, 0, 0, 0), *cb.pegado(len(V), E[f'pata_{l}_3']), 7 + 2 * sg, nombre='garra'))
    return L
def oreja(E, l, grupo, rota=False, dado=1):
    """Una hoja ahuecada, más alta que la cabeza, rosada por dentro, con el borde comido."""
    d = np.random.default_rng(dado); a = v3(.030, .036, .010); sube = uni(v3(.42, 1, -.26)); anc = uni(v3(.62, -.20, .78)); fr = uni(np.cross(anc, sube)); fr = fr if fr[2] > 0 else -fr; f, c = 7, 5; red = []; al_ = .155 * (.62 if rota else 1)
    for j, v in enumerate(np.linspace(0, 1, f)):
        an = .041 * (math.sin(math.pi * min(1, .20 + v * .72)) ** .8) * (1 if v < 1 else .22); fila = []
        for i, u in enumerate(np.linspace(-1, 1, c)): mo = d.uniform(0, .20) * (abs(u) == 1) * (0 < j < f - 1); z = (1 - (abs(u) ** 1.7)) * -.026 * math.sin(math.pi * min(1, v + .22)); fila.append(cab(a + sube * al_ * (v - (.10 * abs(u) if rota and j == f - 1 else 0) - .03 * abs(u) * v) + anc * an * u * (1 - mo) + fr * z))
        red.append(fila)
    V, N, T, T2, uv = al.jiron(red, [0, 2, 4, 6], [0, 2, 4]); u, v = np.abs(uv[:, 0] * 2 - 1), uv[:, 1]; c_ = capa(tono(len(V), C['oreja2']), C['oreja'], sua(.2, .9, u)); c_ = capa(c_, C['hondo'], .75 * sua(.35, .0, v + .3 * u)); c_ = capa(c_, C['pelo2'], .7 * sua(.75, 1.0, u)); c_ = capa(c_, C['vena'], .4 * sua(.08, .02, np.abs(ru(V, 22, 2, 7)))); w = sua(.30, .70, v); r0 = sua(.10, 0, v)
    N = N * (1 if (N @ (RCA.T @ fr) if False else (N * fr).sum(1)).mean() > 0 else -1)
    if l == 'r': V, N, T, T2 = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy(), T2[:, ::-1].copy()
    return cb.Trozo(V, N, T, c_, (.5, 0, .92, 0), np.tile([E[f'oreja_{l}_1'], E[f'oreja_{l}_2'], E['cabeza'], 0], (len(V), 1)), np.stack([(1 - w) * (1 - r0), w * (1 - r0), r0, 0 * w], 1), 1, grupo, T2=T2, nombre='oreja')
def gorguera(E, X, Nn, H, W):
    """El cuello de pelo ceniza: mechones gruesos en tres vueltas, que cortan todo el contorno de la cabeza."""
    d = np.random.default_rng(6); L = []
    for vu, (z0, n, la, an, alza, co) in enumerate(((.045, 26, .086, .040, .42, .55), (.082, 24, .098, .040, .55, .85), (.116, 21, .092, .036, .66, 1.0))):
        a = np.arange(n) * PI2 / n + d.uniform(-.09, .09, n) + vu * .1; ce = v3(0, .108 + .10 * z0, z0); D = np.stack([np.cos(a), np.sin(a), 0 * a], 1); r = np.where(D[:, 1] > 0, .062, .066)[:, None] * [1, 1, 0]; P = ce + D * r; Q = D * .9 + v3(0, 0, -.75); V, N, T, t, cu, T1 = cb.mechones(P, D, Q, la * d.uniform(.78, 1.22, n), an, alza, .10, .25, (0, .5), .34, .010, vu + 3); c = capa(tono(len(V), C['ceniza2'] * co), C['ceniza'] * (.85 + .3 * co), sua(.15, .8, t)); c = c * d.uniform(.82, 1.14, n)[cu][:, None]; h, w = cb.pesos_de(P, X, H, W); L.append(cb.Trozo(V, uni(N), T, np.clip(c, 0, 1), (.85, 0, .35, 0), h[cu], w[cu], 1 if vu else 0, 0, .2 * t, T2=T1 if vu < 2 else T, nombre='gorguera'))
    return L
def malla():
    E = esqueleto(); L = []; b = Barro(); torso(b); cabeza(b); V, N, T = b.cocer(.0032); hon = cb.hondura(V, N, T); c, m = pinta_cuerpo(V, N, hon); hz = ((V - J['cabeza']) @ RCA.T / KC)[:, 2]; fi = 1 + 1.0 * sua(.01, .05, hz); X, Nn, F, D = cb.pareja(V, N, T, 1180, fi, dict(c=cb.lineal(c), m=m)); H, W = cb.pesos_por_dentro(E, b.d, X, F, ['pelvis', 'pecho', 'cuello_1', 'cabeza'], h=.0095, blando=.5); cu = cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], H, W, np.where(X[:, 2] > .14, 1, 0), nombre='cuerpo'); cu.fino2 = 1 + 1.4 * sua(.01, .05, ((X - J['cabeza']) @ RCA.T / KC)[:, 2]); L.append(cu); aq = lambda p: cab(QUIJ + v3(p) @ rx(ABRE).T)
    # la quijada, los dientes y los ojos
    b = Barro(); quijada(b); V, N, T = b.cocer(.0030); arb = N @ (RCA.T @ rx(ABRE) @ UP); c = capa(tono(len(V), C['cara'] * .85), C['vena'], .95 * sua(.2, .7, arb)); X2, N2, F2, D2 = cb.pareja(V, N, T, 110, None, dict(c=cb.lineal(c))); L.append(cb.Trozo(X2, N2, F2, cb.srgb(D2['c']), (.4, 0, .1, 0), *cb.pegado(len(X2), E['quijada']), 1, nombre='quijada'))
    for s in (1, -1):
        L.append(cb.Trozo(*cb.cono(cab((.0145 * s, -.018, .094)), cab((.0150 * s, -.050, .097)), .0066, 4, curva_=v3(0, 0, .004)), C['diente'], (.3, 0, .1, 0), *cb.pegado(9, E['cabeza']), 1, nombre='colmillo')); L.append(cb.Trozo(*cb.cono(aq((.0115 * s, -.002, .062)), aq((.0135 * s, .021, .066)), .0054, 4), C['diente'], (.3, 0, .1, 0), *cb.pegado(9, E['quijada']), 1, nombre='colmillo'))
        for r, solo in ((.0092, 0), (.0135, 1)):
            V, N, T = cb.esfera(4, 7); F_ = cb.eje(uni(v3(.55 * s, .10, 1))); k = sua(-.2, .4, V[:, 2]); q = cb.Trozo(cab(v3(.0250 * s, .0135, .0555 + .003 * solo) + V * r @ F_), V @ F_ @ RCA, T, capa(tono(len(V), C['hondo']), C['ojo'], k), al.brillo(.42 * k, .1), *cb.pegado(len(V), E['cabeza']), 1, nombre='ojo')
            if solo: al.solo_lejos(q)
            else: q.T2 = q.T[:0]
            L.append(q)
    L += [oreja(E, 'l', 3, dado=2), oreja(E, 'l', 4, True, 9), oreja(E, 'r', 0, dado=3)]
    for l, sg in (('l', 1), ('r', -1)): L += huesos_ala(E, l); L += ala(E, sg, 1, 11 if sg > 0 else 23, 2, .8); L += ala(E, sg, 2, 41 if sg > 0 else 59, 5, 1.7)
    L.append(cola(E)); L += gorguera(E, X, Nn, H, W)
    # pelo del lomo: mechas cortas que rompen la bola del cuerpo
    ma_ = sua(-.17, -.12, X[:, 2]) * sua(.06, .02, X[:, 2]) * sua(-.3, .2, Nn[:, 1]); i = cb.siembra(X, Nn, ma_, .030, 60, 4); V, N, T, t, cu_, T1 = cb.mechones(X[i], Nn[i], np.tile(v3(0, -.2, -1), (len(i), 1)), .060, .030, .30, .05, .3, (0, .5), .3, .006, 8); L.append(cb.Trozo(V, uni(N), T, capa(tono(len(V), C['pelo']), C['pelo2'] * 1.1, t), (.85, 0, .1, 0), H[i][cu_], W[i][cu_], 0, T2=T1, nombre='pelo'))
    # lo del campanero: media vuelta de soga y la campanita rajada
    a = np.linspace(0, PI2, 17)[:-1]; ce = J['cuello'] + v3(0, -.004, .016); R_ = cb.eje(uni(v3(0, .12, 1))); pts = np.array([ce + (math.cos(q) * R_[0] * .092 + math.sin(q) * R_[1] * .090) for q in a] + [ce + R_[0] * .092]); V, N, T, u, an = cb.cordon(pts, .0145, 5); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['soga']), C['soga2'], .8 * (np.sin(an + u * 60) > 0)), (.9, 0, 0, 0), *cb.pegado(len(V), E['cuello_1']), 1, 5, nombre='collar'))
    y0 = E.pos('cuelga_campana_1'); pe = [(.008, .010), (.020, .004), (.028, -.022), (.034, -.052), (.050, -.082), (.046, -.084), (.022, -.050)]; n = 10; V = np.array([y0 + v3(math.cos(q) * r * 1.25, -.030 + y * 1.25, math.sin(q) * r * 1.25) for r, y in pe for q in np.arange(n) * PI2 / n]); raja = lambda k: k == 3; T = np.array([q for j in range(len(pe) - 1) for k in range(n) if not (raja(k) and 1 < j < 5) for q in ((j * n + k, j * n + (k + 1) % n, j * n + n + (k + 1) % n), (j * n + k, j * n + n + (k + 1) % n, j * n + n + k))], np.int32); N = cb.normales_malla(V, T); T, N = (T, N) if (N[:4 * n] * (V[:4 * n] - y0) * [1, 0, 1]).sum() > 0 else (T[:, ::-1].copy(), -N)
    L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['bronce']), C['verdin'], .8 * sua(-.1, .4, ru(V, 30, 2, 3))), (.36, .75, 0, 0), *cb.pegado(len(V), E['cuelga_campana_2']), 1, 5, nombre='campana'))
    # la soga de la campana, recogida: solo en `dormir` se estira hasta el techo
    a = E.pos('soga'); m = 26; n = 5; w = np.linspace(0, 1, m); V = np.array([a + v3(math.cos(q + j * .5) * .020, math.sin(q + j * .5) * .020, 0) * (1.3 if j == 0 else 1) for j in range(m) for q in np.arange(n) * PI2 / n]); T = np.array([q for j in range(m - 1) for k in range(n) for q in ((j * n + k, j * n + (k + 1) % n, j * n + n + (k + 1) % n), (j * n + k, j * n + n + (k + 1) % n, j * n + n + k))], np.int32); N = np.tile([(math.cos(q), math.sin(q), 0) for q in np.arange(n) * PI2 / n], (m, 1)); ww = np.repeat(w, n); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['soga']), C['soga2'], .75 * (np.repeat(np.arange(m), n) % 2)), (.9, 0, 0, 0), np.tile([E['pelvis'], E['soga'], 0, 0], (len(V), 1)), np.stack([1 - ww, ww, 0 * ww, 0 * ww], 1), 10, 0, nombre='soga'))
    for p in L:
        if p.nombre == 'cuerpo': p.T2 = cb.liviana(p.V, p.N, p.T, 900, p.fino2)
        if p.nombre == 'quijada': al.ligera(p, 70)
        if p.nombre == 'garra': p.T2 = p.T[::2]
    q = [p for p in L if p.nombre not in ('cuero', 'soga', 'campana', 'collar') and p.grupo[0] in (0, 3) and len(p.T)]
    for p, ao in zip(q, cb.oclusion([(p.V, p.N, p.T) for p in q], .010, .18)): p.ao = ao
    return E, L
VARIANTES = dict(murcielago=[1, 3], rotoso=[2, 4], campanero=[1, 3, 5])

# ------------------------------------------------------------------ cómo vuela
CIERRA = {3: 148, 4: 104, 5: 58}      # cuánto gira cada dedo para quedar acostado sobre el antebrazo
class Volador:
    """Alas por números (de las dos, o de una con _l y _r): sube, barre (adelante), gira (+ el filo de adelante baja), codo (0 abierto, 1 plegado), abre (1 los dedos en abanico, 0 juntos), punta (la mano para arriba), curva (los dedos para arriba), bolsa (el cuero inflado para arriba, en metros).
    Y lo demás: cabeceo, guinada, alabeo, pecho, cuello, cabeza_p, _y, _r, boca, oreja (+ adelante), oreja_l, oreja_r, muslo, rodilla, pie, abrepata, soga (metros)."""
    def __init__(s, E): s.E = E; s.lejos = {}; s.anota, s.anotaE = [], []; s.pistas = [(E[f'mem_{l}_{k}'], f'm{l}{k}') for l in 'lr' for k in (1, 2, 3)] + [(E['soga'], 'soga')]; s.escalas = []
    def posar(s, p):
        E, r = s.E, math.radians; g = lambda k, d=0.0: float(p.get(k, d)); n = len(E); R, O, ex = [None] * n, [None] * n, {}; Rb = ry(r(g('guinada'))) @ rx(r(g('cabeceo'))) @ rz(r(g('alabeo'))); raiz = CENTRO + v3(g('x'), g('y'), g('z')) - (E.a[0] + Rb @ (CENTRO - E.a[0]))
        pes = es = 0
        for i, nom in enumerate(E.n):
            f = E.p[i]
            if f < 0: R[i], O[i] = Rb, E.a[i] + raiz; continue
            Q = R[f]; l = 'l' if '_l_' in nom else 'r'; sg = 1 if l == 'l' else -1; q = lambda k, d=0.0: float(p.get(f'{k}_{l}', p.get(k, d)))
            if nom == 'pecho': Q = Q @ rx(r(-g('pecho'))) @ ry(r(g('pecho_y')))
            elif nom == 'cuello_1': Q = Q @ ry(r(g('cuello_y'))) @ rx(r(-g('cuello')))
            elif nom == 'cabeza': Q = Q @ ry(r(g('cabeza_y'))) @ rx(r(g('cabeza_p'))) @ rz(r(g('cabeza_r')))
            elif nom == 'quijada': Q = Q @ rx(r(max(0, g('boca', 6)) - 26))
            elif nom.startswith('oreja'): a = q('oreja') if False else g('oreja') + g(f'oreja_{l}'); Q = Q @ (rx(r(a * .7)) @ rz(-sg * r(max(0, -a) * .5)) if nom.endswith('1') else rx(r(a * .5)))
            elif nom.startswith('ala'):
                k = nom[-1]; co = q('codo')
                if k == '1': Q = Q @ rz(sg * r(q('sube'))) @ ry(-sg * r(q('barre'))) @ rx(r(q('gira')))
                elif k == '2': Q = Q @ ry(-sg * r(co * 112)) @ rx(r(q('tuerce')))
                else: Q = Q @ rz(sg * r(q('punta'))) @ ry(sg * r(q('muneca')))
            elif nom[0] == 'd' and nom[1] in '345': k = int(nom[1]); Q = Q @ ry(sg * r((1 - q('abre', 1)) * CIERRA[k])) @ rz(sg * r(q('curva') * .5)) if nom.endswith('1') else Q @ rz(sg * r(q('curva') * 1.1)) @ ry(sg * r(q('dobla')))
            elif nom.startswith('mem'): ex[i] = v3(0, q('bolsa') * (1.0, 1.05, .8)[int(nom[-1]) - 1], 0)
            elif nom.startswith('pata'): k = nom[-1]; Q = Q @ rz(-sg * r(q('abrepata'))) @ rx(r(-q('muslo'))) if k == '1' else Q @ rx(r(q('rodilla'))) if k == '2' else Q @ rx(r(-q('pie')))
            elif nom == 'soga': ex[i] = R[f].T @ v3(0, g('soga'), 0)
            elif nom == 'cuelga_campana_1': d = Q @ v3(0, 0, 1); Q = ma.slerp(Q, ry(math.atan2(d[0], d[2])) if abs(d[1]) < .97 else np.eye(3), .85)
            O[i] = O[f] + R[f] @ (E.a[i] - E.a[f] + ex.get(i, 0)); R[i] = Q
        s.anota.append([ex.get(i, v3(0, 0, 0)) for i, _ in s.pistas]); s.anotaE.append([]); return raiz, np.stack([R[i] if E.p[i] < 0 else R[E.p[i]].T @ R[i] for i in range(n)])
V_ = ma.vuelta; ALA = ('sube', 'barre', 'gira', 'codo', 'abre', 'punta', 'curva', 'bolsa', 'tuerce', 'muneca', 'dobla')
_f = dict(sube=V_([(0, 60), (.10, 56), (.28, 14), (.46, -30), (.56, -34), (.72, 4), (.90, 54)]), barre=V_([(0, -8), (.25, 2), (.5, 18), (.75, 2)]), gira=V_([(0, 0), (.25, 16), (.5, 4), (.75, -20)]), codo=V_([(0, .16), (.20, .02), (.46, .03), (.70, .46), (.86, .34)]), abre=V_([(0, .92), (.20, 1.02), (.46, 1.0), (.70, .74), (.86, .80)]), punta=V_([(0, -10), (.14, 6), (.30, 18), (.50, 4), (.72, -30), (.90, -22)]), curva=V_([(0, -8), (.16, 12), (.34, 20), (.54, -4), (.74, -24), (.92, -14)]), bolsa=V_([(0, -.010), (.18, .055), (.36, .060), (.54, -.010), (.74, -.045), (.90, -.030)]))
def aleteo(f, k=1.0, medio=12.0):
    """Un golpe de ala: 0 arriba, baja abierta hasta la mitad y vuelve recogida. k: cuánto abre el gesto."""
    p = {n: float(q(f % 1)) for n, q in _f.items()}; p['sube'] = medio + (p['sube'] - medio) * k
    for n in ('punta', 'curva', 'bolsa', 'gira'): p[n] *= .5 + .5 * k
    p['codo'] = max(0, p['codo']); return p
def pone(p, q): p.update(q); return p
FLOTA = VUELA - CENTRO[1]
PARADO = dict(y=FLOTA, cabeceo=-38, pecho=6, cuello=-14, cabeza_p=30, boca=7, muslo=38, rodilla=52, pie=20, abrepata=10, oreja=4)
def flota(f, k=1.0, **q): return pone(dict(PARADO, y=FLOTA + .040 * k * o(f, .74), cabeceo=-38 + 4 * k * o(f, .60), z=.014 * o(f, .5), muslo=38 + 7 * o(f, .30), rodilla=52 + 9 * o(f, .42), cabeza_p=30 - 3.4 * k * o(f, .60), oreja=4 + 5 * o(f, .45)), aleteo(f, k)) | q
class Alas:
    """Cuándo aletea y cuándo hace otra cosa: [(segundo, 'f' o postura de las alas)]. hz: golpes por segundo; f0: en qué momento del golpe arranca."""
    def __init__(s, claves, hz=2.38, f0=0.0, k=1.0): s.c, s.hz, s.f0, s.k = claves, hz, f0, k
    def en(s, q, t): return aleteo(s.f0 + s.hz * t, s.k) if q == 'f' else {**dict(sube=0, barre=0, gira=0, codo=0, abre=1, punta=0, curva=0, bolsa=0, tuerce=0, muneca=0, dobla=0), **q}
    def __call__(s, p, t):
        for (a, q), (b, r) in zip(s.c[:-1], s.c[1:]):
            if t <= b or (b, r) == s.c[-1]: break
        w = S(a, b, t); A, B = s.en(q, t), s.en(r, t); lee = lambda X, k, l: X.get(f'{k}_{l}', X.get(k, 0.0))
        for k in ALA:
            for l in 'lr': p[f'{k}_{l}'] = lee(A, k, l) * (1 - w) + lee(B, k, l) * w
        return p
ARRIBA = dict(sube=66, barre=-10, gira=-8, codo=.10, abre=.95, punta=-8, curva=-6, bolsa=-.02); ABIERTA = dict(sube=30, barre=6, gira=-18, codo=0, abre=1.06, punta=10, curva=12, bolsa=.05); FLECHA = dict(sube=18, barre=-24, gira=8, codo=.62, abre=.36, punta=-8, curva=-8, bolsa=-.02); FRENA = dict(sube=34, barre=20, gira=-40, codo=.02, abre=1.05, punta=22, curva=24, bolsa=.075); PLEGADA = dict(sube=-52, barre=-6, gira=0, codo=1.0, abre=.03, punta=0, curva=0, bolsa=0)
def quieto(f): q = PI2 * f; p = flota(4 * f, 1 + .10 * math.sin(q)); p['x'] = .045 * math.sin(q); p['y'] += .030 * math.sin(2 * q); p['alabeo'] = -5 * math.cos(q); p['guinada'] = 4 * math.sin(q + .6); p['cabeza_y'] = -5 * math.sin(q + .6) + 14 * (S(.30, .36, f) - S(.52, .58, f)); p['cabeza_r'] = 18 * (S(.30, .36, f) - S(.52, .58, f)); p['oreja_l'] = 16 * (S(.62, .65, f) - S(.72, .76, f)); return p
def envuelto(t, k=1.0):
    """Colgado cabeza abajo, con las alas cruzadas adelante."""
    q = PI2 * t; return dict(y=FLOTA + .10, cabeceo=90 + 7 * k * math.sin(q), alabeo=3 * k * math.sin(q * 2 + 1), guinada=5 * k * math.sin(q + .8), pecho=4, cuello=-4, cabeza_p=16 + 2 * math.sin(q * 2), boca=0, muslo=-8, rodilla=0, pie=-46, abrepata=-6, oreja=-34, soga=6.5, sube=-58, barre=-24 + 1.2 * math.sin(q * 2), gira=0, codo=1.0, abre=.02, punta=-6, curva=-6, bolsa=0, tuerce=0, muneca=0, dobla=0)
def clips(B):
    H = lambda *a, **k: al.hornear(B, *a, **k); L = []; q0 = quieto(0); cu = {k: v for k, v in q0.items() if k not in ALA}; cu.update(x=0, z=0)
    def g(dur, claves, alas, base=cu, **k): return ma.Gesto(dur, claves, (), dict(base, **k), extra=lambda p, t: alas(p, t))
    L.append(H('quieto', 1.68, quieto, True, fps=30))
    # se arrima, se rasca una oreja con el pulgar del ala y se deja caer un palmo antes de volver a tomar aire
    ras = dict(sube_l=66, barre_l=62, codo_l=.92, abre_l=.30, gira_l=-10, sube_r=40, barre_r=4, codo_r=0, abre_r=1.05, punta_r=14, curva_r=14, bolsa_r=.06)
    L.append(H('quieto_2', 2.1, g(2.1, [(0, cu), (.35, dict(y=FLOTA - .05)), (.62, dict(y=FLOTA - .20, alabeo=16, cabeza_r=-24, cabeza_y=18, oreja_l=-20)), (.80, dict(y=FLOTA - .34, cabeza_r=-14)), (.95, dict(y=FLOTA - .36, cabeza_r=-26, alabeo=10)), (1.25, dict(y=FLOTA + .04, alabeo=-4, cabeza_r=0, cabeza_y=0, oreja_l=0)), (2.1, cu)], Alas([(0, 'f'), (.42, 'f'), (.62, ras), (.70, dict(ras, barre_l=70)), (.78, dict(ras, barre_l=60)), (.86, dict(ras, barre_l=70)), (1.05, ARRIBA), (1.16, 'f'), (2.1, 'f')], hz=5 / 2.1)), fps=24))
    # chilla: se abre entero contra la luz, con la boca hasta las orejas
    L.append(H('alerta', 1.0, g(1.0, [(0, cu), (.14, dict(y=FLOTA - .10, cabeceo=-20, cabeza_p=24, boca=0, oreja=-30)), (.30, dict(y=FLOTA + .16, cabeceo=-62, pecho=16, cabeza_p=34, cuello=-4, boca=52, oreja=26, muslo=8, rodilla=30, abrepata=26)), (.42, dict(cabeza_r=7)), (.50, dict(cabeza_r=-7)), (.58, dict(cabeza_r=6)), (.72, dict(y=FLOTA + .12, boca=48, cabeceo=-58, cabeza_r=0)), (1.0, dict(y=FLOTA, cabeceo=-40, boca=24, pecho=8, cabeza_p=32, muslo=30, rodilla=46, abrepata=12, oreja=12))], Alas([(0, 'f'), (.13, PLEGADA | dict(sube=-20, codo=.6, abre=.5)), (.30, ABIERTA), (.50, dict(ABIERTA, sube=36, punta=16)), (.70, dict(ABIERTA, sube=28)), (.82, ARRIBA), (.90, 'f'), (1.0, 'f')], f0=.62)), ev=dict(chilla=.30)))
    # adelante: el cuerpo se acuesta y cada golpe lo empuja
    def anda(f): return pone(dict(flota(f, .92), cabeceo=-20 + 4 * o(f, .60), cabeza_p=16 - 3 * o(f, .60), cuello=-8, muslo=14 + 6 * o(f, .3), rodilla=30, alabeo=0, z=.02 * o(f, .40)), {})
    L.append(H('caminar', .467, anda, True, zancada=.50, ev=dict(aletea=.10)))
    def vuela(f):      # dos golpes hondos y un planeo largo
        a = f * 3 if f < .62 else None; p = dict(PARADO, cabeceo=-7, pecho=3, cuello=2, cabeza_p=6, boca=12, muslo=-10, rodilla=8, pie=-10, abrepata=6, oreja=-14); y = V_([(0, -.03), (.18, .0), (.33, .05), (.52, .10), (.66, .16), (.82, .06), (.94, -.03)])(f)
        w = S(.60, .68, f) * (1 - S(.90, .99, f)); al_ = aleteo((f * 3.1) if f < .645 else (f - .645) * 2.4 + 2.0, 1.12); pl = dict(sube=9 + 3 * math.sin(PI2 * f * 4), barre=2, gira=3, codo=.05, abre=1.0, punta=8, curva=11, bolsa=.045 + .008 * math.sin(PI2 * f * 7)); f1 = {k: al_.get(k, 0) * (1 - w) + pl.get(k, 0) * w for k in ALA}; p.update(f1); p.update(y=FLOTA + y, cabeceo=-7 - 6 * math.sin(PI2 * (f - .2)), cabeza_p=6 + 5 * math.sin(PI2 * (f - .2)), alabeo=6 * w * math.sin(PI2 * (f - .62) * 1.6)); return p
    L.append(H('correr', 1.0, vuela, True, zancada=2.25, ev=dict(aletea=.06, aletea_2=.38)))
    # la picada: sube, se pliega y cae con las garras por delante
    L.append(H('atacar_1', 1.0, g(1.0, [(0, cu), (.20, dict(y=FLOTA + .30, z=-.24, cabeceo=-50, cabeza_p=46, boca=6, oreja=-10, muslo=50, rodilla=80)), (.30, dict(y=FLOTA + .24, z=-.10, cabeceo=22, cabeza_p=-4, cuello=4, boca=22, oreja=-34, muslo=20, rodilla=40)), (.42, dict(y=FLOTA - .62, z=.52, cabeceo=2, pecho=14, cabeza_p=12, boca=44, muslo=96, rodilla=18, pie=-30, abrepata=22)), (.50, dict(y=FLOTA - .60, z=.56, cabeceo=-44, boca=20)), (.68, dict(y=FLOTA - .20, z=.20, cabeceo=-54, pecho=8, muslo=60, rodilla=50, boca=14, oreja=0, pie=10)), (1.0, cu)], Alas([(0, 'f'), (.06, 'f'), (.20, ARRIBA), (.30, FLECHA), (.40, dict(FLECHA, sube=34)), (.47, FRENA), (.56, dict(FRENA, sube=-28, punta=-6, curva=0, gira=10, bolsa=.04)), (.66, ARRIBA), (.74, 'f'), (1.0, 'f')], hz=4.0, f0=0.0)), ev=dict(golpe=.42)))
    # se le prende de la cara: araña con los pulgares y muerde
    L.append(H('atacar_2', .8, g(.8, [(0, cu), (.13, dict(z=-.16, y=FLOTA + .06, cabeceo=-52, boca=10, oreja=-20, cabeza_p=36)), (.28, dict(z=.34, y=FLOTA - .10, cabeceo=-14, cuello=8, cabeza_p=-4, boca=58, muslo=80, rodilla=26, abrepata=20)), (.33, dict(z=.38, boca=0, cabeza_p=18)), (.41, dict(cabeza_r=26, cabeza_y=14, z=.34)), (.49, dict(cabeza_r=-24, cabeza_y=-12)), (.58, dict(cabeza_r=0, cabeza_y=0, boca=18, z=.14)), (.8, cu)], Alas([(0, 'f'), (.13, ARRIBA), (.27, dict(sube=6, barre=74, codo=.52, abre=.60, gira=-14, punta=4, curva=10, bolsa=.04)), (.36, dict(sube=-6, barre=86, codo=.74, abre=.46, curva=6, bolsa=.02)), (.46, dict(sube=4, barre=74, codo=.56, abre=.6, curva=10, bolsa=.04)), (.60, ARRIBA), (.66, 'f'), (.8, 'f')], hz=3.2, f0=.44)), ev=dict(golpe=.32)))
    # el salto del enjambre: se tira de cabeza y frena encima
    L.append(H('salto', .9, g(.9, [(0, cu), (.20, dict(y=FLOTA + .12, cabeceo=-54, cabeza_p=40, boca=0, oreja=-20)), (.34, dict(y=FLOTA + .05, cabeceo=30, cabeza_p=-8, boca=24, oreja=-34, muslo=0, rodilla=10)), (.54, dict(y=FLOTA - .55, cabeceo=8, muslo=92, rodilla=16, boca=46, abrepata=22)), (.64, dict(y=FLOTA - .52, cabeceo=-46)), (.9, cu)], Alas([(0, 'f'), (.05, 'f'), (.20, ARRIBA), (.33, FLECHA), (.50, FLECHA), (.58, FRENA), (.68, dict(FRENA, sube=-26, punta=-6, curva=0, gira=10)), (.78, ARRIBA), (.83, 'f'), (.9, 'f')], hz=5.0, f0=.5)), ev=dict(salta=.24, golpe=.54)))
    L.append(H('herido_f', .35, g(.35, [(0, cu), (.06, dict(z=-.16, y=FLOTA - .08, cabeceo=-74, alabeo=-22, cabeza_p=10, boca=48, oreja=-30, muslo=70)), (.16, dict(z=-.18, y=FLOTA - .20, alabeo=14)), (.35, dict(cu, y=FLOTA))], Alas([(0, 'f'), (.06, dict(sube_l=70, sube_r=20, codo_l=.5, codo_r=.1, abre=.7, gira=-20, curva=-10, bolsa=-.03)), (.18, dict(sube=52, codo=.3, abre=.8, bolsa=-.03)), (.30, 'f'), (.35, 'f')], hz=2.857)))); L.append(H('herido_b', .35, g(.35, [(0, cu), (.06, dict(z=.16, y=FLOTA - .06, cabeceo=4, guinada=24, pecho=-10, cabeza_p=36, boca=48, oreja=-30, muslo=10)), (.16, dict(z=.17, y=FLOTA - .22, guinada=-8)), (.35, dict(cu, y=FLOTA, guinada=0))], Alas([(0, 'f'), (.06, dict(sube_l=14, sube_r=66, codo_l=.1, codo_r=.55, abre=.7, gira=16, curva=8, bolsa=.04)), (.18, dict(sube=48, codo=.4, abre=.75)), (.30, 'f'), (.35, 'f')], hz=2.857))))
    def aturdido(f):
        q = PI2 * f; p = flota(4 * f, .62); p.update(aleteo(4 * f, .62, 26)); p.update({k + '_r': v for k, v in aleteo(4 * f + .30, .5, 8).items()}); p.update(x=.10 * math.sin(q), z=.06 * math.cos(q), y=FLOTA - .42 + .07 * math.sin(2 * q) + .03 * o(4 * f, .74), alabeo=20 * math.sin(q - .4), guinada=16 * math.cos(q), cabeceo=-30 + 8 * math.sin(2 * q), cabeza_p=44, cabeza_r=26 * math.sin(q - 1), boca=22, oreja=-26, muslo=20, rodilla=20, abrepata=16 + 8 * math.sin(q)); return p
    L.append(H('aturdido', 1.68, aturdido, True, fps=24)); return L + sueno(H, g, cu) + muertes(H, g, cu)
def sueno(H, g, cu):
    """Cuelga de la soga, envuelto, meciéndose; y se descuelga abriéndose de golpe."""
    L = [H('dormir', 3.2, lambda f: envuelto(f) | dict(oreja_l=26 * (S(.30, .32, f) - S(.34, .37, f)) + 20 * (S(.40, .42, f) - S(.44, .47, f)), oreja_r=24 * (S(.72, .74, f) - S(.78, .82, f))), True, fps=20)]; d0 = {k: v for k, v in envuelto(0).items() if k not in ALA}; en = {k: envuelto(0)[k] for k in ALA}; base = dict(cu, **d0)
    L.append(H('dormir_sale', 1.1, g(1.1, [(0, d0), (.16, dict(cabeza_p=-24, boca=8, oreja=10, guinada=0, alabeo=0)), (.30, dict(cabeceo=94, boca=34, pie=-46, soga=6.5)), (.38, dict(pie=10, y=FLOTA + .02, soga=6.5)), (.44, dict(soga=0)), (.52, dict(y=FLOTA - .42, cabeceo=60, muslo=20, rodilla=30, boca=44)), (.70, dict(y=FLOTA - .50, cabeceo=-30, cabeza_p=24, cuello=-10, pecho=12, muslo=50, rodilla=60, abrepata=16)), (.88, dict(y=FLOTA + .06, cabeceo=-46)), (1.1, dict(cu, soga=0))], Alas([(0, en), (.18, en), (.34, dict(sube=10, barre=-20, codo=.7, abre=.4)), (.50, dict(sube=52, barre=-6, codo=.12, abre=1, bolsa=-.03, curva=-10)), (.66, FRENA), (.78, dict(FRENA, sube=-30, punta=-8, curva=0, gira=10)), (.90, ARRIBA), (.96, 'f'), (1.1, 'f')], hz=2.38, f0=1 - 1.1 * 2.38 % 1), base=base), ev=dict(suelta=.38, chilla=.44))); return L
def muertes(H, g, cu):
    """Cae en tirabuzón y queda hecho un trapo."""
    PISO = -CENTRO[1] + .075; tr = dict(sube_l=4, barre_l=-16, codo_l=.30, abre_l=.72, punta_l=-6, curva_l=-10, gira_l=0, bolsa_l=-.030, sube_r=10, barre_r=44, codo_r=.86, abre_r=.24, punta_r=-12, curva_r=-14, bolsa_r=-.02, dobla_l=16, dobla_r=20); vo = dict(sube_l=78, codo_l=.35, abre_l=.6, curva_l=-26, punta_l=-14, sube_r=22, codo_r=.05, abre_r=1.0, curva_r=26, punta_r=20, bolsa=.06, gira=-20)
    L = [H('morir_1', 1.7, g(1.7, [(0, cu), (.08, dict(cabeceo=-86, z=-.14, y=FLOTA + .06, boca=56, oreja=-30, cabeza_p=-10, alabeo=20)), (.24, dict(guinada=120, cabeceo=-50, y=FLOTA + .02, alabeo=40)), (.46, dict(guinada=330, cabeceo=20, y=FLOTA - .46, alabeo=34)), (.66, dict(guinada=520, cabeceo=36, y=FLOTA - 1.16, alabeo=22, z=-.20)), (.72, dict(guinada=560, cabeceo=8, y=PISO + .05, alabeo=10, muslo=-10, rodilla=10)), (.80, dict(y=PISO + .10, cabeceo=-10)), (.92, dict(y=PISO, cabeceo=4, alabeo=6, boca=30, guinada=584)), (1.15, dict(cabeza_p=14, cabeza_r=30, boca=34)), (1.7, dict(guinada=586, cabeceo=4, alabeo=7, y=PISO, z=-.20, x=0, cabeza_p=10, cabeza_r=38, cabeza_y=20, cuello=-4, pecho=-4, boca=26, oreja=-40, muslo=-16, rodilla=4, pie=-20, abrepata=22))], Alas([(0, 'f'), (.08, dict(sube_l=70, sube_r=30, codo=.4, abre=.7, curva=-20)), (.26, vo), (.60, dict(vo, sube_l=88, sube_r=44)), (.72, dict(tr, sube_l=22, sube_r=26, bolsa=-.05)), (.80, dict(tr, sube_l=26, sube_r=16, curva_l=10)), (.94, tr), (1.16, dict(tr, sube_l=13, punta_l=6)), (1.30, tr), (1.7, tr)])), fps=24)]
    t2 = dict(sube_l=9, barre_l=30, codo_l=.80, abre_l=.30, curva_l=-6, sube_r=2, barre_r=-10, codo_r=.45, abre_r=.6, curva_r=-14, bolsa=-.03, dobla=14); L.append(H('morir_2', 1.4, g(1.4, [(0, cu), (.08, dict(cabeceo=-10, z=.12, boca=56, oreja=-30, pecho=-14, cabeza_p=40)), (.30, dict(cabeceo=74, y=FLOTA - .30, z=.16)), (.56, dict(cabeceo=100, y=PISO + .36, z=.20, cabeza_p=-20)), (.62, dict(cabeceo=74, y=PISO + .27, alabeo=20)), (.78, dict(cabeceo=6, y=PISO, alabeo=-12, guinada=-20)), (.86, dict(y=PISO + .03)), (.96, dict(y=PISO)), (1.4, dict(cabeceo=5, y=PISO, alabeo=-5, guinada=-26, z=.26, cuello=-14, cabeza_p=-16, cabeza_r=-34, boca=28, oreja=-40, muslo=-14, rodilla=6, pie=-20, abrepata=18))], Alas([(0, 'f'), (.08, dict(sube=50, codo=.5, abre=.6, curva=-16)), (.30, dict(sube=60, barre=-20, codo=.75, abre=.3, curva=-20)), (.58, dict(sube=40, barre=-16, codo=.7, abre=.35, curva=-10)), (.80, dict(t2, sube_l=20, sube_r=26, curva=8)), (.96, t2), (1.4, t2)])), fps=24)); return L

# ------------------------------------------------------------------ la ficha
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=.5, flota=VUELA, notaFlota='a qué altura va el cuerpo (metros): ya viene en los clips, no hay que subirlo', nota='2,2 m de punta a punta. El cuero deja pasar la luz: con un fuego detrás se le ven los huesos.', cortes=False, notaCortes='al morir corre morir_1 entero: cae desde donde vuela y queda en el piso',
        variantes=[dict(n='murcielago', grupos=[1, 3], peso=6), dict(n='rotoso', grupos=[2, 4], peso=4, talla=.94, nota='las alas comidas y una oreja mordida'), dict(n='campanero', grupos=[1, 3, 5], peso=0, talla=1.25, nota='el campeón: un collar de soga con la campanita rajada')], eligeVariante='al azar por peso',
        cadenas=[dict(huesos=['cuelga_campana_1', 'cuelga_campana_2'], rigidez=30, peso=1.4, viento=.1, freno=.25, grupo=[5])], luces={}, mira=dict(huesos=dict(cuello_1=.25, cabeza=.60), giroMax=60, alzaMax=35),
        acciones=dict(quieto=ac('quieto', .16, nota='aletea en el sitio'), espera=[ac('quieto_2', .16, cada=[5, 12], nota='se rasca una oreja con el pulgar del ala y pierde altura')], alerta=ac('alerta', .10, nota='chilla abierto (evento chilla)'), atacar=[ac('atacar_1', .08, nota='la picada, con las garras por delante'), ac('atacar_2', .08, nota='se prende, araña y muerde')], salto=ac('salto', .08), dormir=ac('dormir', .3, sale='dormir_sale', nota='cuelga de una soga que sube 6,5 m sola; la cabeza queda a 1,3 m del piso'), dormir_sale=ac('dormir_sale', .05, nota='abre los ojos, se suelta (evento suelta) y termina en quieto'), herido=dict(frente=ac('herido_f', .05), espalda=ac('herido_b', .05)), aturdido=ac('aturdido', .12), morir=[ac('morir_1', .05, queda=True, nota='en tirabuzón'), ac('morir_2', .05, queda=True)]),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=3.2), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=3.2, nota='dos golpes de ala y un planeo')], mezclaMarchas=.16)
HUESOS = ['pelvis', 'pecho', 'cuello_1', 'cabeza', 'quijada', 'oreja_l_2', 'ala_l_1', 'ala_r_3', 'd3_l_2', 'd5_r_2', 'mem_l_1', 'pata_l_3', 'soga']; CLIPS = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'salto', 'herido_f', 'herido_b', 'aturdido', 'dormir', 'dormir_sale', 'morir_1', 'morir_2']
def exportar(E, L):
    K = clips(Volador(E)); d = ficha(E, {k['n']: k for k in K}); al.guarda(f'{cb.SALIDA}/{ID}.c3d', ID, ALTO, cb.juntar(L), E, K, extra=dict(cadenas=d['cadenas'], variantesDe=d['variantes'], peso=d['peso'], mira=d['mira'], flota=VUELA)); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, CLIPS, perdona=('las patas no', 'no mira a +Z'))

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'cerca', 'exportar') and 'misma' not in sys.argv: E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
    elif q != 'comprobar': E, L = pickle.load(open(ruta, 'rb'))
    if q in ('ver', 'cerca'):
        P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', len(E), 'huesos'); [print(' ', k, v) for k, v in sorted(r.items())]; [print(n, sum(v[0] for (g_, _), v in r.items() if g_ in [0] + g), sum(v[1] for (g_, _), v in r.items() if g_ in [0] + g)) for n, g in VARIANTES.items()]
        if q == 'ver': I = [cb.foto(P, az, el, 400, (940, 560), (0, .10, -.05), 2, 'taller', piso=False, grupos=VARIANTES[g]) for g, az, el in (('murcielago', 20, 30), ('murcielago', 0, 88), ('rotoso', 160, 40), ('campanero', 40, 5))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/mu_ver.png')
        else: I = [cb.foto(P, az, el, 1500, (820, 620), ce, 2, 'taller', piso=False, grupos=VARIANTES[g]) for g, az, el, ce in (('murcielago', 0, 4, (0, .15, .20)), ('murcielago', 50, 14, (0, .15, .18)), ('campanero', 90, 5, (0, .12, .14)))]; cb.guardar(cb.pegar(I, 3), cb.TMP + '/mu_cerca.png')
    if q == 'clips':
        P = cb.juntar(L); K = {k['n']: k for k in clips(Volador(E))}; cu = [n for n in sys.argv[2].split(',') if n in K] or list(K); az = float(sys.argv[3]) if len(sys.argv) > 3 else 35; el = float(sys.argv[4]) if len(sys.argv) > 4 else 16; F = []
        for n in cu:
            k = K[n]; m = len(k['q']) - 1; nc = 12; h = al.mas_hondo(E, P, k, [1, 3], 2)
            if h[0] < -.012: print('  se hunde', n, h)
            F.append(al.tira(P, E, k, [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)], az=az, el=el, ppm=84, tam=(236, 200), centro=(0, 1.02, 0), col=nc, grupos=[1, 3]))
        cb.guardar(np.concatenate(F), cb.TMP + '/mu_clips.png'); print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, perdona=('las patas no', 'no mira a +Z')) else 1)
