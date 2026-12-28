"""La rata del valle (28 dic 2026). Vive en las tumbas: a algunas les quedó un anillo de bodas de collar, y en las criptas son blancas.
    $PY rata.py ver | clips | exportar | comprobar
Grupos: 1 parda, 2 blanca, 3 el anillo.
"""
import sys, math, pickle, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, fauna as fa
from comun_bestias import v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; o = ma.onda; esp = fa.esp
ID = 'rata'; ALTO = .16; VARIANTES = {'parda': [1], 'blanca': [2], 'anillo': [1, 3]}
C = {k: hexa(v) for k, v in dict(lomo='#382c24', pelo='#604c3d', panza='#8a755f', blanca='#a39a8c', blanca2='#6d6459', rosa='#9c6455', rosa2='#5e3a34', oro='#c08a2a').items()}
PATAS = {'dl': ((.030, .058, .048), (.035, .034, .022), (.033, 0, .056)), 'tl': ((.036, .066, -.088), (.050, .040, -.050), (.046, 0, -.078))}
def esqueleto():
    E = cb.Esqueleto(); E.pon('pelvis', None, (0, .075, -.080)); E.pon('lomo_2', 'pelvis', (0, .082, -.015)); E.pon('cabeza', 'lomo_2', (0, .078, .072)); [E.pon(f'rabo_{j + 1}', 'pelvis' if j == 0 else f'rabo_{j}', RABO[j], fin=RABO[j + 1]) for j in range(3)]
    for k, (a, b, c) in PATAS.items():
        for l, m in (('l', v3), ('r', esp)): E.pon(f'pata_{k[0]}{l}_1', 'lomo_2' if k[0] == 'd' else 'pelvis', m(a)); E.pon(f'pata_{k[0]}{l}_2', f'pata_{k[0]}{l}_1', m(b), fin=m(c))
    return E.cerrar()
RABO = [v3(0, .060, -.165), v3(0, .034, -.235), v3(.012, .018, -.310), v3(.030, .012, -.385)]
def malla():
    E = esqueleto(); L = []; Z = [(-.172, .058, .012, .012), (-.150, .066, .036, .038), (-.105, .078, .052, .054), (-.050, .083, .050, .053), (.005, .080, .043, .047), (.045, .077, .036, .039), (.078, .076, .032, .033), (.105, .071, .029, .028), (.132, .063, .019, .018), (.152, .057, .010, .010)]
    for g, (a, b, c) in ((1, (C['pelo'], C['lomo'], C['panza'])), (2, (C['blanca2'], C['blanca'], C['blanca']))):
        def pinta(V, N, ix, an): q = capa(tono(len(V), a), b, sua(.1, .8, N[:, 1]) + .4 * ru(V, 40, 2, 3)); q = capa(q, c, .8 * sua(-.2, -.8, N[:, 1])); return capa(q, C['rosa'], sua(.140, .150, V[:, 2]))
        L.append(fa.anillos(E, [(0, y, z) for z, y, _, _ in Z], [(w, h) for _, _, w, h in Z], 8, pinta, fa.reparte(E, ('pelvis', 'lomo_2', 'cabeza'), (-.045, .062)), g))
        for l, m in ((1, v3), (-1, esp)): fa.bola(E, L, m((.036, .060, -.088)), (.022, .036, .042), f'pata_t{"l" if l > 0 else "r"}_1', lambda X, N: capa(tono(len(X), a), b, sua(-.3, .6, N[:, 1])), g, filas=3, gajos=6)      # los muslos
        P = [v3(x, .118 - .10 * abs(z), z) for x, z in ((0, .02), (.012, -.03), (-.014, -.06), (.004, -.10), (-.010, .045))]; V, N, T, T2, cu, pu = al.puas(P, [v3(p[0] * 9, .5, -1) for p in P], .034, .020, None, 1); L.append(cb.Trozo(V, N, T[::2], capa(tono(len(V), b), a, pu), (.9, 0, .2, 0), *cb.pegado(len(V), E['lomo_2']), 0, g, T2=T[::2], nombre='pelo'))
    for l, m in (('l', v3), ('r', esp)):
        n = uni(m((.35, .35, .9))); u = uni(np.cross(UP, n)); w = np.cross(n, u); c = m((.026, .110, .082)); fa.hoja(E, L, [c + u * .021 * math.cos(a) + w * .024 * math.sin(a) for a in np.linspace(-.5 * math.pi, 1.5 * math.pi, 7)[:-1]], 'cabeza', tono(6, C['rosa']), N=n, nombre='oreja'); fa.bola(E, L, m((.022, .083, .118)), .0085, 'cabeza', C['lomo'] * .4 + hexa('#ff5a20') * .6, mat=(.2, 0, 0, .16), filas=2, gajos=4, nombre='ojo', parte=1)
        a, b, c = (m(q) for q in PATAS['dl']); fa.tubo(E, L, [a, b, c + v3(0, .010, -.004), c + v3(0, .004, .020)], [.013, .009, .007, .007], f'pata_d{l}_1', lambda V, ix: capa(tono(len(V), C['rosa2']), C['rosa'], sua(.4, 2.0, ix)), pesos=lambda V, ix: (np.tile([E[f'pata_d{l}_1'], E[f'pata_d{l}_2'], 0, 0], (len(V), 1)), np.stack([1 - sua(.6, 1.4, ix), sua(.6, 1.4, ix), 0 * ix, 0 * ix], 1)))
        a, b, c = (m(q) for q in PATAS['tl']); fa.tubo(E, L, [b, mez(b, c, .7), c + v3(0, .010, -.012), c + v3(0, .004, .034)], [.013, .009, .009, .008], f'pata_t{l}_2', lambda V, ix: capa(tono(len(V), C['rosa2']), C['rosa'], sua(.4, 2.0, ix)))
    fa.tubo(E, L, cb.curva(RABO, 7), [.0105, .0095, .0085, .0075, .0065, .0055, .0045], 'rabo_1', lambda V, ix: capa(tono(len(V), C['rosa']), C['rosa2'], .4 + .4 * (ix % 2)), lados=4, nombre='rabo', punta=.8, pesos=lambda V, ix: (np.tile([E['rabo_1'], E['rabo_2'], E['rabo_3'], 0], (len(V), 1)), np.stack([1 - sua(1.4, 2.6, ix), sua(1.4, 2.6, ix) * (1 - sua(3.4, 4.6, ix)), sua(3.4, 4.6, ix), 0 * ix], 1)))
    an = np.linspace(0, PI2, 10)[:-1]; F = cb.eje((0, -.28, 1)); q = [v3(0, .0745, .0600) + F[0] * .0385 * math.cos(a) + F[1] * .0415 * math.sin(a) for a in an]; V, N, T, T2, ix, a2 = al.manga(q + [q[0]], [.0062] * 10, 4, F[2]); L.append(cb.Trozo(V, N, T, C['oro'], (.25, .9, 0, .03), *cb.pegado(len(V), E['cabeza']), 0, 3, T2=T, nombre='anillo'))
    return E, L
def bicho(E): return fa.Chico(E, {f'{k[0]}{l}': ([f'pata_{k[0]}{l}_1', f'pata_{k[0]}{l}_2'], m(q[2]), (0, 0, -1) if k[0] == 'd' else (0, .3, 1)) for k, q in PATAS.items() for l, m in (('l', v3), ('r', esp))}, [('lomo_2', 'lomo', 'x'), ('lomo_2', 'lomo_y', 'y'), ('lomo_2', 'lomo_r', 'z'), ('cabeza', 'cab', 'x'), ('cabeza', 'cab_y', 'y'), ('cabeza', 'cab_r', 'z')] + [(f'rabo_{j}', f'r{j}_{e}', e) for j in (1, 2, 3) for e in 'xy'])
def rabo(p, y=0.0, x=0.0, f=None, k=8.0): p.update({f'r{j}_y': y + (0 if f is None else k * math.sin(PI2 * f - .9 * j)) for j in (1, 2, 3)}, r1_x=x - p.get('cabeceo', 0), r2_x=-x * .5, r3_x=-x * .4); return p      # (lo que el cuerpo se alza, el rabo lo devuelve: queda en el piso)
def huele(t, hz=7.0): return max(0, math.sin(PI2 * hz * t))
def quieto(f):
    q = PI2 * f; t = 3.2 * f; b = (S(.10, .16, f) - S(.42, .48, f)) + (S(.62, .66, f) - S(.84, .9, f)); p = dict(y=-.004 + .0015 * math.sin(3 * q), lomo=2 - 5 * b, cab=6 - 14 * b + 5 * b * huele(t), cab_y=20 * (S(.2, .24, f) - S(.36, .40, f)) - 24 * (S(.64, .68, f) - S(.80, .84, f))); return rabo(p, 0, 0, f, 7)
def olfatea(t):
    """Se para en las patas de atrás, huele el aire para un lado y para el otro, y baja."""
    w = S(.12, .42, t) * (1 - S(1.95, 2.2, t)); p = dict(cabeceo=-58 * w, y=.012 * w, z=.016 * w, lomo=-6 * w, cab=(26 + 7 * huele(t, 6.5) - 8 * S(.5, .6, t)) * w + 5 * (1 - w), cab_y=(26 * (S(.62, .70, t) - S(1.05, 1.13, t)) - 28 * (S(1.13, 1.22, t) - S(1.65, 1.75, t))) * w)
    for k in ('dl', 'dr'): p.update({k + '_s': w, k + '_a': -10 + 10 * math.sin(PI2 * 2.2 * t + (k == 'dr')), k + '_l': .80})
    return rabo(p, 14 * w, 4 * w, t * .4, 6)
F1, F2 = dict(dl=0.0, tr=.08, dr=.5, tl=.58), dict(tl=0.0, tr=.10, dl=.46, dr=.56)
def trote(f): return fa.pisar(rabo(dict(y=-.006 + .003 * o(f, .1, 2), alabeo=2 * o(f, .2), lomo=2 + 2 * o(f, 0, 2), cab=2 + 3 * o(f, .3, 2), lomo_y=3 * o(f, .1)), 0, 4, f, 9), f, F1, .56, .19, .020)
def corre(f): return fa.pisar(rabo(dict(y=-.006 + .013 * o(f, .36), cabeceo=9 * o(f, .72), lomo=4 + 13 * o(f, .93), cab=2 - 12 * o(f, .85), z=.006 * o(f, .3)), 0, -5 + 7 * o(f, .4), f, 4), f, F2, .26, .42, .030, dict(dl=.010, dr=.010))
def clips(B):
    L = []; H = lambda n, dur, f, bucle=False, fps=24, **k: L.append(al.hornear(B, n, dur, f, bucle, fps, **k)); H('quieto', 3.2, quieto, True, 15); H('olfatea', 2.4, olfatea, fps=20, ev=dict(huele=.62)); H('caminar', .34, trote, True, 30, zancada=.19, ev=dict(pie_dl=0, pie_dr=.17)); H('correr', .225, corre, True, 40, zancada=.42, ev=dict(pie_tl=0, pie_dl=.10))
    def come(f): q = PI2 * f; p = dict(cabeceo=-30, y=.004, z=.008, lomo=16, cab=22 + 5 * math.sin(12 * q)); [p.update({k + '_s': 1, k + '_a': 14 + 5 * math.sin(12 * q + 1), k + '_l': .62}) for k in ('dl', 'dr')]; return rabo(p, 10, 3, f, 5)
    H('comer', 2.0, come, True, 24)
    def muere(t): u = S(.04, .26, t); p = dict(alabeo=96 * u, y=.030 * math.sin(math.pi * min(1, t / .26)) - .032 * u, x=-.03 * u, lomo=-8 * u, cab=-10 * u, hondo=1); [p.update({k + '_s': u, k + '_a': (-24 if k[0] == 'd' else 26) * u + 12 * math.exp(-max(0, t - .3) * 5) * math.sin(t * 60 + i), k + '_l': .98}) for i, k in enumerate(('dl', 'dr', 'tl', 'tr'))]; p = rabo(p, 0, 0, None); p.update(r1_y=-10 * u, r2_y=-8 * u, r3_y=10 * u, r1_x=10 * u, r2_x=14 * u, r3_x=16 * u); return p
    H('morir_1', .8, muere, fps=30, ev=dict(cae=.26)); return L
def ficha(E, K): z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); return dict(id=ID, talla=1.0, alto=ALTO, peso=.04, nota='Fauna: 33 cm sin el rabo. Un solo nivel.', cortes=False, variantes=[dict(n='parda', grupos=[1], peso=6), dict(n='parda_chica', grupos=[1], peso=3, talla=.78), dict(n='blanca', grupos=[2], peso=2, nota='de cripta'), dict(n='anillo', grupos=[1, 3], peso=1, nota='con un anillo de bodas de collar')], cadenas=[], luces={}, mira=dict(huesos=dict(cabeza=.6), giroMax=60, alzaMax=30), acciones=dict(quieto=ac('quieto', .15), espera=[ac('olfatea', .12, cada=[3, 9], nota='se para y huele (evento huele)')], comer=ac('comer', .2), morir=[ac('morir_1', .05, queda=True)]), marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=2.0), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=2.0)], mezclaMarchas=.08)
HUESOS = ['pelvis', 'lomo_2', 'cabeza', 'rabo_3', 'pata_dl_2', 'pata_tr_2']; CLIPS = ['quieto', 'quieto_2', 'olfatea', 'caminar', 'correr', 'huir', 'comer', 'morir_1']
def exportar(E, L): K = clips(bicho(E)); d = ficha(E, {k['n']: k for k in K}); al.guarda(f'{cb.SALIDA}/{ID}.c3d', ID, ALTO, cb.juntar(L), E, K, extra=dict(cadenas=[], peso=d['peso'], mira=d['mira']), alias=dict(quieto_2='olfatea', huir='correr')); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, CLIPS, perdona=('no mira a +Z',))
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, perdona=('no mira a +Z',)) else 1)
    E, L = malla(); P = fa.ver(L, ID, None, variantes=VARIANTES)
    if q == 'ver': cb.guardar(cb.pegar([cb.foto(P, az, el, 1500, (640, 420), (0, .06, -.10), 2, 'taller', grupos=VARIANTES[g]) for g, az, el in (('anillo', 50, 22), ('blanca', -70, 14), ('parda', 180, 30), ('anillo', 10, 20))], 2), cb.TMP + '/ra_ver.png')
    if q == 'clips':
        B = bicho(E); K = {k['n']: k for k in clips(B)}; F = []; print('  no llega', {k: round(v, 3) for k, v in B.lejos.items()}, 'resbala', fa.patina(B, K['caminar'], .19, F1, .56), fa.patina(B, K['correr'], .42, F2, .26))
        for n, k in K.items(): m = len(k['q']) - 1; h = al.mas_hondo(E, P, k, [1], 1); print(n, round(k['dur'], 2), 'lo más bajo', h); F.append(al.tira(P, E, k, [int(round(i * m / (8 if k['bucle'] else 7))) for i in range(8)], az=60, el=20, ppm=460, tam=(290, 170), centro=(0, .10, -.08), col=8, grupos=[1, 3]))
        cb.guardar(np.concatenate(F), cb.TMP + '/ra_clips.png')
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
