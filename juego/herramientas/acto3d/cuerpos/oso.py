"""El oso de los Picos (2 ene 2027): pardo, enorme, dormido, y no es un enemigo. Se esculpe echado, la cabeza sobre la mano: nunca se para. Respira con todo el costado.
El manotazo se ve venir: primero la oreja, después un ojo, la cabeza que se alza y la mano que sube y se queda arriba un momento (`avisa`, 1,1 s). Recién después cae (`manotazo`), suspira y se vuelve a dormir (`vuelve`).

    $PY oso.py | ver [clip:f:az ...]"""
import os, sys, math, numpy as np
import comun_bestias as cb
from comun_bestias import v3, uni, gr, rx, ry, rz, hexa, mez, Barro
sua = cb.sua; PI2 = 2 * math.pi; cap_ = lambda c, d, k: c * (1 - np.clip(k, 0, 1)[:, None]) + np.asarray(d) * np.clip(k, 0, 1)[:, None]
S_, E_, W_, F_ = v3(-.42, .50, .58), v3(-.60, .20, .64), v3(-.47, .13, 1.08), v3(-.42, .10, 1.28)          # el hombro, el codo, la muñeca y los dedos de la mano que pega
CB = v3(.02, .47, 1.04); H_ = {k: hexa(v) for k, v in dict(lomo='#846549', medio='#a5835e', punta='#dcb88a', claro='#bb9a74', hocico='#cbaa84', trufa='#1a1412', una='#cfc0a2', ojo='#3a2616', boca='#5a2a24').items()}
def torso(b):
    b.huevo((.04, .48, -.50), (.60, .50, .58), k=.10, n='grupa'); b.huevo((.02, .56, .00), (.60, .48, .66), k=.12, n='panza'); b.huevo((0, .60, .42), (.54, .44, .46), k=.12, n='hombros'); b.huevo((0, .96, .40), (.24, .14, .30), k=.12, n='cruz'); b.hueso((0, .64, .62), (.02, .50, .98), .35, .25, k=.10, n='cuello')
    b.huevo((.54, .32, -.48), (.24, .32, .42), k=.08, n='muslo'); b.huevo((-.52, .32, -.52), (.22, .32, .40), k=.08, n='muslo'); b.hueso((.60, .11, -.24), (.60, .10, .10), .135, .115, k=.05, n='pie'); b.huevo((.60, .095, .17), (.125, .088, .15), k=.03, n='pie'); b.hueso((-.56, .11, -.30), (-.60, .10, .02), .13, .115, k=.05, n='pie'); b.huevo((-.61, .095, .08), (.125, .088, .15), k=.03, n='pie'); b.huevo((.05, .44, -1.06), (.09, .09, .09), k=.06, n='cola')
    b.hueso((.44, .40, .58), (.56, .17, .78), .19, .150, k=.08, n='mano_i'); b.hueso((.56, .15, .78), (.28, .115, 1.22), .145, .120, k=.05, n='mano_i'); b.huevo((.20, .100, 1.30), (.150, .095, .150), ry(gr(-35)), k=.03, n='mano_i')
def cabeza(b):
    b.entra(rx(-gr(8)), CB); b.huevo((0, .010, .060), (.215, .185, .215), k=.05, n='craneo'); b.huevo((0, .070, .060), (.150, .125, .165), k=.05, n='craneo'); b.huevo((.130, -.045, .050), (.105, .120, .130), k=.06, par=True, n='cachete'); b.hueso((0, -.020, .200), (0, -.050, .395), .118, .086, k=.060, n='hocico'); b.huevo((0, .010, .330), (.060, .050, .100), k=.04, n='hocico'); b.huevo((.040, -.070, .385), (.056, .050, .060), k=.03, par=True, n='belfo'); b.huevo((.075, .085, .190), (.050, .030, .040), k=.04, par=True, n='ceja')
    b.tubo([(.030, -.088, .440), (.070, -.094, .390), (.098, -.080, .300), (.120, -.050, .220)], (0, 0), op='surco', am=.014, k=.012, par=True, n='boca'); b.huevo((.083, .038, .222), (.030, .018, .026), rz(gr(-14)), k=.012, op='-', par=True, n='cuenca'); b.sale()
def orejas_(b): b.entra(rx(-gr(8)), CB); b.huevo((.165, .165, .000), (.070, .074, .040), ry(gr(20)), k=.02, par=True, n='oreja'); b.huevo((.172, .165, .032), (.046, .050, .024), ry(gr(20)), k=.01, op='-', par=True, n='hueco'); b.sale()
def brazo(b): b.hueso(S_ + v3(.04, .02, -.02), E_, .205, .160, k=.07, n='brazo'); b.hueso(E_, W_, .165, .122, k=.05, n='antebrazo'); b.huevo(F_ + v3(0, .005, .0), (.150, .095, .165), ry(gr(12)), k=.04, n='mano'); [b.hueso(F_ + v3(x, .020, .060), F_ + v3(x * 1.12, -.012, .165 - abs(x) * .25), .040, .034, k=.014, n='dedo') for x in (-.105, -.052, 0, .052, .105)]
def esqueleto():
    E = cb.Esqueleto(); E.pon('raiz', None, (0, .42, -.50)); E.pon('lomo_2', 'raiz', (0, .46, -.10)); E.pon('costado', 'lomo_2', (0, .10, .00)); E.pon('lomo_3', 'lomo_2', (0, .50, .36)); E.pon('cuello_1', 'lomo_3', (0, .56, .66)); E.pon('cabeza', 'cuello_1', CB + v3(0, 0, -.06), fin=CB + v3(0, 0, .4))
    for l, s in (('l', 1), ('r', -1)): E.pon(f'oreja_{l}', 'cabeza', CB + v3(s * .150, .115, .02), fin=CB + v3(s * .19, .24, .02)); E.pon(f'parpado_{l}', 'cabeza', CB + rx(-gr(8)).T @ v3(s * .083, .038, .200))
    E.pon('pata_dr_1', 'lomo_3', S_); E.pon('pata_dr_2', 'pata_dr_1', E_); E.pon('pata_dr_3', 'pata_dr_2', W_, fin=F_ + v3(0, 0, .1)); return E.cerrar()
def color(V, N, hon, s=0):
    r1, r2, r3 = cb.ru(V, 2.6, 3, 1 + s), cb.ru(V, 9, 2, 2 + s), cb.ru(V * [1, 1, .4], 24, 2, 3 + s); K = np.tile(H_['medio'], (len(V), 1)); K = cap_(K, H_['lomo'], .85 * sua(.35, .95, V[:, 1] + .14 * r1)); K = cap_(K, H_['punta'], .55 * sua(.05, .6, r2 + .3 * r1)); K = cap_(K, H_['claro'], .5 * sua(.30, .10, V[:, 1])); K = K * (1 - .28 * sua(.05, .6, r3))[:, None]; return cap_(K, K * .5, .6 * sua(.50, .30, hon))
def pieza(b, E, n, h, quien, puntos, nombre, fn=None):
    V, N, T = b.cocer(h); K = color(V, N, cb.hondura(V, N, T)); K = fn(V, N, K) if fn else K; X, Nn, F, D = cb.pareja(V, N, T, puntos, None, dict(col=cb.lineal(K))); HH, W = quien(X); p = cb.Trozo(X, Nn, F, cb.srgb(D['col']), (.88, 0, .10, 0), HH, W, parte=0, nombre=nombre); p.pelo = np.full(len(X), .72); return p
def malla():
    E = esqueleto(); L = []; I = lambda *n: np.array([E[x] for x in n])
    def w_torso(X):
        z = X[:, 2]; a = sua(.05, .50, z); c = sua(.66, .98, z + .1 * (X[:, 1] - .5)) * (X[:, 1] > .24); f = sua(.22, .62, X[:, 1]) * sua(-.70, -.15, z) * sua(.52, .18, z); W = np.stack([(1 - a) * (1 - f), f, a * (1 - c) * (1 - f), c * (1 - f)], 1); return np.tile(I('raiz', 'costado', 'lomo_3', 'cuello_1'), (len(X), 1)), W / W.sum(1, keepdims=True)
    b = Barro(); torso(b); L.append(pieza(b, E, 0, .017, w_torso, 2100, 'cuerpo')); bt = b
    def cara(V, N, K): q = (V - CB) @ rx(-gr(8)).T; m = sua(.22, .32, q[:, 2]); K = cap_(K, H_['hocico'], .85 * m); K = cap_(K, H_['lomo'] * .8, .7 * np.exp(-(np.linalg.norm(np.stack([np.abs(q[:, 0]) - .083, q[:, 1] - .038, q[:, 2] - .205], 1), axis=1) / .045) ** 2)); return cap_(K, H_['boca'] * .6, .9 * np.exp(-((q[:, 1] + .088) / .010) ** 2) * sua(.25, .30, q[:, 2]))
    b = Barro(); cabeza(b); L.append(pieza(b, E, 0, .0085, lambda X: (lambda c: (np.tile(I('cabeza', 'cuello_1', 'raiz', 'raiz'), (len(X), 1)), np.stack([c, 1 - c, 0 * c, 0 * c], 1)))(sua(.90, 1.06, X[:, 2])), 900, 'cabeza', cara)); bc = b; L[-1].pelo = .72 * (1 - sua(.28, .36, (L[-1].V - CB)[:, 2]))
    b = Barro(); orejas_(b); L.append(pieza(b, E, 0, .0070, lambda X: (np.stack([np.where(X[:, 0] > 0, E['oreja_l'], E['oreja_r'])] + [np.zeros(len(X), int)] * 3, 1), np.tile([1.0, 0, 0, 0], (len(X), 1))), 190, 'orejas'))
    def w_brazo(X): u = (X - E_) @ uni(W_ - E_); k1 = sua(-.10, .12, u); k2 = sua(.36, .52, u); s_ = sua(.24, .02, np.linalg.norm(X - S_, axis=1)) * .6; W = np.stack([(1 - k1) * (1 - s_), k1 * (1 - k2), k2, s_ * (1 - k1)], 1); return np.tile(I('pata_dr_1', 'pata_dr_2', 'pata_dr_3', 'lomo_3'), (len(X), 1)), W / W.sum(1, keepdims=True)
    b = Barro(); brazo(b); L.append(pieza(b, E, 0, .0105, w_brazo, 620, 'brazo')); bb = b
    t = Barro(); t.entra(rx(-gr(8)), CB); t.huevo((0, .012, .452), (.050, .038, .034), k=.01); t.huevo((.022, .004, .480), (.010, .010, .020), k=.004, op='-', par=True); t.sale(); V, N, T = t.cocer(.006); X, Nn, F, _ = cb.pareja(V, N, T, 90); L.append(cb.Trozo(X, Nn, F, H_['trufa'], (.25, 0, 0, 0), *cb.pegado(len(X), E['cabeza']), parte=1, nombre='trufa'))
    for l, s in (('l', 1), ('r', -1)):                                                                 # el ojo, chico y oscuro, y el párpado que se abre
        V, T = (lambda q: (q[0], np.asarray(q[-1], int)))(cb.esfera(7, 9)); V = np.asarray(V, float); V = V / np.linalg.norm(V, axis=1, keepdims=True); o = CB + rx(-gr(8)).T @ v3(s * .083, .038, .200); L.append(cb.Trozo(o + V * .024, V, T, cap_(np.tile(H_['ojo'], (len(V), 1)), np.array([.02, .015, .01]), sua(.86, .93, V[:, 2])), (.05, 0, 0, 0), *cb.pegado(len(V), E['cabeza']), parte=1, nombre='globo')); k = V[:, 1] > -.55; g = k[T].all(1); L.append(cb.Trozo(o + V * .0275, V, T[g], H_['lomo'] * .95, (.8, 0, 0, 0), *cb.pegado(len(V), E[f'parpado_{l}']), parte=1, nombre='parpado'))
    def garras(c, d, hu, n=5, an=.245, la=.095):
        for i in range(n): x = (i / (n - 1) - .5) * an; lado = uni(np.cross([0, 1.0, 0], d)); a = c + lado * x + d * (.145 - abs(x) * .28); V, N, T = cb.cono(a, a + d * la + v3(0, -.050, 0), .0185, 5, .15)[:3]; L.append(cb.Trozo(V, N, T, cap_(np.tile(H_['una'], (len(V), 1)), H_['una'] * .5, sua(.02, .0, np.linalg.norm(V - a, axis=1))), (.38, 0, .1, 0), *cb.pegado(len(V), E[hu]), parte=0, nombre='garra'))
    garras(F_, uni(v3(.10, 0, 1)), 'pata_dr_3'); garras(v3(.20, .09, 1.30), uni(v3(-.55, 0, .84)), 'lomo_3')
    d = np.random.default_rng(4)
    def manto(b, cu, n, zona, peina, largo, ancho, alza, sem, lejos=3):
        P = np.array([zona(d) for _ in range(n)]); [P.__isub__(b.n(P) * b.d(P)[:, None] * .9) for _ in range(14)]; N = b.n(P); D = np.array([peina(p) for p in P]); V, Nn, T, t, k, T1 = cb.mechones(P, N, D, largo * d.uniform(.7, 1.3, n), ancho * d.uniform(.8, 1.2, n), alza, .22, d.normal(0, .15, n), filas=(0, .5), lomo=.22, hunde=.016, semilla=sem)[:6]; HH, W = cb.pesos_de(V, cu.V, cu.H, cu.W); from scipy.spatial import cKDTree; K = cu.col[cKDTree(cu.V).query(P)[1]][k]; K = cap_(K * (.84 + .08 * d.normal(0, 1, n)[k])[:, None], H_['punta'], .55 * t ** 1.5); z = cb.Trozo(V, Nn, T, np.clip(K, 0, 1), (.9, 0, .18, 0), HH, W, parte=0, nombre='mechon'); z.T2 = T1[::1] if lejos == 1 else T1.reshape(-1, 3)[::lejos]; z.pelo = np.full(len(V), .25); L.append(z)
    es = lambda d, r: (lambda a, u: v3(.02 + .72 * math.sin(a), .55 + .60 * math.cos(a), u))(d.uniform(-1.75, 1.75), d.uniform(*r)); manto(bt, L[0], 330, lambda d: es(d, (-1.0, .62)), lambda p: uni(v3(p[0] * .5, -.55, -.75)), .165, .070, .16, 3, 2); manto(bt, L[0], 90, lambda d: (lambda a: v3(.36 * math.sin(a), .58 + .36 * math.cos(a), d.uniform(.60, .95)))(d.uniform(-2.0, 2.0)), lambda p: uni(v3(p[0] * .9, -.6, -.55)), .150, .064, .24, 4, 2); manto(bc, L[1], 46, lambda d: CB + v3(d.choice([-1, 1]) * .24, d.uniform(-.14, .08), d.uniform(-.02, .12)), lambda p: uni(v3((p[0] - CB[0]) * 1.5, -.5, -.8)), .100, .046, .22, 5, 2); manto(bb, L[3], 74, lambda d: mez(S_, W_, d.random()) + v3(d.uniform(-.2, .2), d.uniform(-.1, .2), d.uniform(-.1, .1)), lambda p: uni(v3(-.3, -.5, -.75)), .120, .054, .18, 6, 2)
    for q, ao in zip(L, cb.oclusion([(q.V, q.N, q.T) for q in L], .03, .7)): q.ao = np.maximum(ao, .8) if q.nombre == 'globo' else np.maximum(ao, .5)
    for q in L:
        if not hasattr(q, 'pelo'): q.pelo = np.zeros(len(q.V))
    return E, L
def clip(E, nombre, dur, f, bucle=False, fps=20, ev=None):
    n = int(round(dur * fps)) + 1; Q = np.tile(np.eye(3), (n, len(E), 1, 1)); R = np.zeros((n, 3))
    for i in range(n):
        p = f((i / (n - 1)) % 1.0 if bucle else i / fps); R[i] = p.pop('raiz', (0, 0, 0))
        for h, (x, y, z) in p.items(): Q[i, E[h]] = ry(gr(y)) @ rx(gr(x)) @ rz(gr(z))
    return dict(n=nombre, dur=(n - 1) / fps, fps=fps, bucle=bucle, ev=ev or {}, zancada=None, raiz=R, q=cb.q_de(Q))
def suma(a, b, t): k = set(a) | set(b); g = lambda d, q: np.array(d.get(q, (0, 0, 0)), float); return {q: tuple(g(a, q) * (1 - t) + g(b, q) * t) for q in k}
DUERME = dict(cabeza=(7, 0, 9), cuello_1=(3, 0, 0), parpado_l=(0, 0, 0), parpado_r=(0, 0, 0))
ALZA = dict(lomo_3=(-5, 5, 0), cuello_1=(-15, -5, 0), cabeza=(-9, -7, -5), parpado_l=(-62, 0, 0), parpado_r=(-62, 0, 0), oreja_l=(20, 0, 8), oreja_r=(20, 0, -8), pata_dr_1=(-66, 26, -16), pata_dr_2=(-34, 6, 0), pata_dr_3=(-34, 0, 0))
PEGA = dict(lomo_3=(6, 16, -3), cuello_1=(-3, 9, 0), cabeza=(4, 7, 6), parpado_l=(-52, 0, 0), parpado_r=(-52, 0, 0), oreja_l=(-25, 0, 0), oreja_r=(-25, 0, 0), pata_dr_1=(-16, 44, 2), pata_dr_2=(-4, 20, 0), pata_dr_3=(8, 14, 0))
def clips(E):
    S = lambda a, b, x: float(sua(a, b, x))
    def respira(f): a = .5 - .5 * math.cos(PI2 * f) if True else 0; return a
    def dormir(f):
        u = (f * 1.0) % 1; a = S(0, .42, u) - S(.50, .96, u); o = S(.70, .72, f) - S(.75, .79, f); p = dict(DUERME); p['costado'] = (0, 0, 0); p['costado'] = (-1.3 * a, 0, 2.6 * a); p['lomo_3'] = (-1.6 * a, 0, 0); p['cuello_1'] = (3 + 1.4 * a, 0, 0); p['oreja_r'] = (18 * o, 0, -14 * o); return p
    def avisa(t):      # la oreja, el ojo, la cabeza, la mano; y se queda arriba
        o, j, c, m = S(.04, .14, t), S(.16, .24, t), S(.20, .60, t), S(.36, .84, t); p = {}
        for h in ALZA: w = o if h.startswith('oreja') else j if h.startswith('parpado') else m if h.startswith('pata') else c; p[h] = tuple(np.array(DUERME.get(h, (0, 0, 0)), float) * (1 - w) + np.array(ALZA[h], float) * w)
        te = 1.3 * math.sin(t * 40) * S(.80, .95, t); q = p['pata_dr_2']; p['pata_dr_2'] = (q[0] + te, q[1], q[2]); return p
    def mano(t): a, b = S(.0, .07, t), S(.05, .19, t) ** 1.4; g = suma(ALZA, {**ALZA, 'pata_dr_1': (-78, 14, -20), 'lomo_3': (-7, -4, 0)}, a); p = suma(g, PEGA, b); r = .03 * math.exp(-max(0, t - .19) * 9) * math.sin(max(0, t - .19) * 34); p['raiz'] = (0, -abs(r), 0); return p
    def vuelve(t): u, v = S(.35, 1.75, t), S(.05, .9, t); p = suma(PEGA, DUERME, u); s = S(1.0, 1.5, t) - S(1.6, 2.3, t); p['costado'] = (-2.2 * s, 0, 4.2 * s); k = .5 * math.sin(math.pi * v); q = p['pata_dr_1']; p['pata_dr_1'] = (q[0] - 14 * k, q[1], q[2]); z = S(1.3, 2.0, t); p['parpado_l'] = (-52 * (1 - z), 0, 0); p['parpado_r'] = (-52 * (1 - z), 0, 0); return p
    return [clip(E, 'dormir', 4.6, dormir, True, 10, dict(ronca=.6, suelta_aire=2.5)), clip(E, 'avisa', 1.15, avisa, False, 24, dict(oye=.06, gruñe=.24, sube=.45)), clip(E, 'manotazo', .55, mano, False, 30, dict(silba=.07, golpe=.17)), clip(E, 'vuelve', 2.4, vuelve, False, 16, dict(suspira=1.55)), clip(E, 'quieto', 4.6, dormir, True, 6)]
def exportar():
    import thor as TH
    E, L = malla(); K = clips(E); cb.liviana_de([p for p in L if p.nombre in ('cuerpo', 'cabeza', 'orejas', 'brazo', 'trufa')], 2000, dict(cabeza=1.8, brazo=1.3, trufa=1.5)); P = cb.juntar(L); ru = f'{cb.SALIDA}/oso.c3d'; ac = lambda c, m: dict(clip=c, mezcla=m)
    d = dict(id='oso', talla=1.0, alto=1.10, peso=6.0, cortes=False, pelaje=True, nota='El oso dormido de los Picos. No es un enemigo y no se para nunca. `dormir` (bucle), `avisa` (1,15 s: la oreja, el ojo, la cabeza, la mano arriba), `manotazo` (golpe en 0,17) y `vuelve` (2,4 s). Quien quiera que pegue le da `avisa` entero antes.', variantes=[dict(n='unico', grupos=[], peso=1)], cadenas=[], luces=[], acciones=dict(quieto=ac('dormir', .4), dormir=ac('dormir', .4)), marchas=[])
    cb.escribir_c3d(ru, 'oso', 1.10, P, E, K, extra=dict(cadenas=[])); TH.pelaje(ru, L); cb.escribir_ficha('oso', d); print('oso', len(P.T), 'y', len(P.T2), 'triángulos,', len(E.n), 'huesos,', os.path.getsize(ru) // 1024, 'KB'); return E, P, K
def ver(E, P, K, L_, sal):
    K = {k['n']: k for k in K}; O = [cb.foto(P, az=az, el=el, ppm=130, tam=(330, 260), centro=(0, .5, .15), luz='taller') for az, el in ((35, 30), (-35, 30))] + [cb.tira(P, E, K[n], [int(round(float(f) * (len(K[n]['q']) - 1)))], az=float(az), el=30, ppm=130, tam=(330, 260), centro=(0, .5, .15)) for n, f, az in (s.split(':') for s in L_)]
    from PIL import Image
    im = [Image.fromarray(np.asarray(x)[..., :3].astype(np.uint8)) if not isinstance(x, Image.Image) else x for x in O]; W = max(x.width for x in im); HH = max(x.height for x in im); o = Image.new('RGB', (W * 3, HH * ((len(im) + 2) // 3))); [o.paste(x, ((i % 3) * W, (i // 3) * HH)) for i, x in enumerate(im)]; o.resize((900, int(o.height * 900 / o.width))).save(sal); print(sal, o.size)
if __name__ == '__main__': E, P, K = exportar(); ver(E, P, K, sys.argv[1:] or ['avisa:0.5:35', 'avisa:1:35', 'manotazo:0.35:35', 'vuelve:0.5:35'], f'{os.environ.get("TMP3D", "/tmp")}/oso.png')
