"""Lo que comparten los vecinos del Refugio (al1_*), para que cada uno salga en pocas líneas: el vestido de la gente común (sayo de hombre, vestido, hábito), el pelo y la barba cortos, el velo, el banquito y la ficha.

Cada vecino vive en su archivo (al1_viuda.py...) y se corre igual que los de nombre: $PY al1_viuda.py armar | clips | tira."""
import math, numpy as np
import gente as G, gente_cara as CA, gente_ropa as R, gente_gestos as M
from gente import C, cu, f, UNE, QUITA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, ondas, campo_de, junta, curva, pega, cerco, hondo, CENIZA, c3
from gente_gestos import onda, X_, Y_, Z_, H2, at, lugar, punto_mano
n3 = lambda *a: np.array(a, float); BARRO = c3(.160, .134, .104); SANGRE = c3(.230, .055, .042); HIERRO, HIERRO_C, METAL = c3(.215, .215, .230), c3(.430, .440, .465), (.42, .88, 0, 0); MADERA, MADERA_C, MADERA_H = c3(.235, .165, .105), c3(.385, .290, .195), c3(.100, .068, .046)

def vestir(p, talle, tonos, s0=30, manga=(.060, .054, .050, .050), hasta=.92, bolsa=0.0, vuelta=0.0, cuello=(.080, .0110), y1=1.035, ruedo=.60, vuelo=.07, frunces=8, hondo_=.014, liso=.3, meta=(900, 640), n=6, M_=(.92, 0, .06, 0), sucio=BARRO, r_alto=.25, rompe=(.08, .03), pinta=None, pinta_f=None, extra=None, corta_y=.985, tonos_f=None, nombre=('sayo', 'faldon'), arruga=.0062, ceniza=.25, **kf):
    """El vestido de la gente común: el talle con sus mangas y, del cinto para abajo, la falda suelta (corta en un sayo de hombre, larga en un vestido). Da los puntos y pesos del talle, su masa, su campo y la falda."""
    def arriba(c):
        talle(c); [R.manga(c, s, manga, hasta, bolsa, vuelta=vuelta) for s in (1, -1)]
        if cuello: c.tubo([c.w('spine_03', (math.sin(a) * cuello[0], 1.476 - .034 * math.cos(a), -.020 + math.cos(a) * cuello[0] * .96)) for a in np.linspace(0, 2 * math.pi, 17)], cuello[1] * p.e, k=.010)
        extra and extra(c)
    yc = p.w('spine_01', (0, corta_y, 0))[1]; V0, W0, c = p.prenda(nombre[0], arriba, tonos, s0, h=.0050, pliega=lambda c: R.tramos_manga(c, manga[0] * .97, arruga, .034) + [(p.w('pelvis', (0, .98, 0)), p.w('spine_03', (0, 1.32, 0)), .17, arruga * .8, .042, .8)], meta=meta[0], pesos='mangas', pinta=pinta, corta=lambda V, tg: np.maximum(V[:, 1] - yc, np.where((tg == 1) | p.es_manga(V, tg), .02, -1)), M=M_, ceniza=ceniza)
    ct = p.masa(); talle(ct); cb = campo_de(ct); t = R.falda(p, cb, p.w('spine_01', (0, y1, 0))[1], ruedo, tonos_f or tonos, s0 + 30, V0, p.altura_pesos(V0), talle, vuelo=vuelo, frunces=frunces, hondo_=hondo_, liso=liso, n=n, meta=meta[1], sucio=sucio, r_alto=r_alto, rompe=rompe, M=M_, pinta=pinta_f, nombre=nombre[1], **{'nu': 92, 'nv': 34, **kf}); return V0, W0, ct, cb, t
def pelo(p, tonos, largo, filas, grueso=.0115, meta=800, ceniza=.3, s0=600, mas=None, h=.0034, punta_c=None, corta=None, **q):
    """El pelo corto o a los hombros (gente_cara.melena), ya pintado. `mas(k, hh, ke)`: mechones propios. `corta(q)`: lo que queda (positivo), con los puntos en el sentido de la cabeza: así no asoma por el gorro."""
    k = CA.melena(p, largo, filas=filas, grueso=grueso, **q); hh, Rh, ke, loc = CA.marco(p.c, p.kc); mas and mas(k, hh, ke); V, N, T, tg, tt = k.malla(h); K, Mb = CA.pinta_pelo(V, N, T, tg, tt, *tonos, p.s0 + s0, ceniza=ceniza, puntas=punta_c)
    if corta: V, T, N, K, Mb = C.recorta(V, T, corta(loc(V)), N, K, Mb); N = u_(N)
    return p.mete('pelo', V, N, T, K, Mb, 'Head', meta, 1, 0, None, .014, .32, piso=.44)
def barba(p, tonos, largo=.05, ancho=1.0, grueso=1.0, bigote=1.0, meta=420, dado=4, ceniza=.3, patilla=1.42, filas=2):
    """Una barba de mechones: de patilla a patilla, `largo` lo que baja del mentón (m, sin agrandar)."""
    k = CA.Pelo(p.c); hh, Rh, ke, _ = CA.marco(p.c, p.kc); r = np.random.default_rng(dado); la = {**CA.CARA, **p.rasgos}['largo']; c = p.masa(); CA.rostro(c, p.kc, p.rasgos); cb = campo_de(c); en = lambda q, o: pega(hh(q)[None], cb, o * ke, 24)[0]
    for f_ in range(filas):
        for i in range(17 - 4 * f_):
            t = (-1 + 2 * i / (16 - 4 * f_)) * patilla * (1 - .26 * f_); c_ = math.cos(t); q = n3(math.sin(t) * (.066 - .014 * f_), (-.046 - .040 * c_ - .012 * f_) * la, .006 + .022 * f_ + c_ * (.074 - .006 * f_)); l = largo * (.38 + .72 * max(0, c_)) * r.uniform(.85, 1.15) * ke; g = np.array([.0105, .0145, .0125, .0040]) * grueso * ke / 1.2; o_ = u_(hh(q) - hh(q * [0, 1, 0]))
            a = en(q, -.001); b = en(q + [0, -min(.030, l / ke * .4), 0], .0075 * grueso); k.mechon([a, b, b - Rh @ n3(0, l * .55, 0) + o_ * .006 * ancho, b - Rh @ n3(.004 * r.normal() + .12 * (1.3 - ancho) * math.sin(t) * l, l, -.10 * l)], g, n=7)
    if bigote:
        for s in (1, -1): k.mechon([hh(q, s) for q in ((.003, -.0455 * la, .0975), (.020, -.0485 * la, .0940), (.036, -.0600 * la, .0820), (.045, (-.0700 - .012 * bigote) * la, .0720))], np.array([.0068, .0100, .0095, .0040]) * min(1.25, .7 + .3 * bigote) * ke / 1.2, n=9)
    V, N, T, tg, tt = k.malla(.0034); K, Mb = CA.pinta_pelo(V, N, T, tg, tt, *tonos, p.s0 + 700, ceniza=ceniza); X = p.cabeza_pesos(V); return p.mete('barba', V, N, T, K, Mb, X, meta, 1, 0, None, .014, .32, piso=.44)
def en_cabeza(p, nombre, esculpe, tonos, s0, meta, corta=None, h=.0042, **k):
    """Algo que va en la cabeza y no se mueve de ahí (gorro, cofia, casco): `esculpe(c, hh, Rh, ke)`, `corta(q, tg)` con los puntos en el sentido de la cabeza."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); return p.prenda(nombre, lambda c: esculpe(c, hh, Rh, ke), tonos, s0, h=h, meta=meta, corta=None if corta is None else (lambda V, tg: corta(loc(V), tg)), pesos=lambda V: p.tabla(len(V), Head=1.0), parte=1, **{'piso': .44, 'ceniza': .35, **k})
def velo(p, Vc, Wc, tonos, largo, debajo, a0=80, meta=560, nombre='velo', abre=.80, cosido=.40, nudos=(.42, .70, .98), y0=.124, **k):
    """Un velo puesto en la cabeza que cae por los hombros. `largo`: ([grados desde la cara], [metros]). `Vc, Wc`: lo que lo sostiene (la cofia o el pelo)."""
    hh = CA.marco(p.c, p.kc)[0]; o = hh((0, y0, -.020)); return R.capa(p, debajo, o[1], .012, largo, tonos, 47, Vc, Wc, z0=o[2], **{'abre': abre, 'a0': a0, 'a1': a0, 'frunces': 9, 'hondo_': .010, 'nu': 76, 'nv': 34, 'us': (.06, .35, .65, .94), 'nudos': nudos, 'off': .007, 'forma': 5.0, 'aire': .34, 'meta': meta, 'rompe': (.12, .012), 'M': (.92, 0, .22, 0), 'piso': .46, 'nombre': nombre, 'bulto': R.bulto_torso(p, 1.0, mas=R.bulto_cabeza(p, 1.05)), 'arrugas': .0035, 'padre': 'Head', 'cosido': cosido, 'cae_': 0.0, 'viento': -.2, 'ceniza': .3, 'parte': 1, **k})
def brazo_desnudo(p, g=1.0): return lambda c, s: (c.cap(c.m('lowerarm', (0, .02, 0), s), c.m('lowerarm', (0, .36, 0), s), .043 * p.e * g, .046 * p.e * g, k=.02), c.cap(c.m('lowerarm', (0, .36, 0), s), c.m('lowerarm', (0, .72, 0), s), .046 * p.e * g, .031 * p.e * g, k=.02))
def palo(P, r, col=MADERA, claro=MADERA_C, dado=1, lados=6, n=9):
    """Un palo torcido de verdad por unos puntos. Da la pieza (V, T, color, materia, canto)."""
    q = curva(np.asarray(P, float), n); v, _, t, _ = C.tubo_malla(q, np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)), lados); return (v, t, mez(col, claro, np.clip(.4 + .8 * rn(v, (40, 9, 40), 900 + dado, 2), 0, 1)), (.75, 0, 0, 0), 60)
def derecho_q(y, mira=(0, 0, 1)):
    """El giro de una herramienta con su Y hacia `y` y su Z lo más cerca de `mira` (uno, o uno por cuadro)."""
    y = u_(np.asarray(y, float)); z = np.broadcast_to(np.asarray(mira, float), y.shape); z = u_(z - y * (z * y).sum(-1, keepdims=True)); x = np.cross(y, z); R_ = np.stack([x, y, z], -1); return qnor(cu.qdem(R_)) if y.ndim == 1 else np.stack([qnor(cu.qdem(r)) for r in R_])
def planta_palo(m, pie, y, largo, l='r', mira=(0, 0, 1), codo=None, w=1.0, hueso='arma_r'):
    """Un palo (lanza, pala) con la contera en `pie` y derecho hacia `y`: la mano lo empuña a `largo` del pie y el palo se queda clavado ahí aunque el cuerpo se mueva. Da por dónde pasa la mano."""
    y = np.broadcast_to(u_(np.asarray(y, float)), (m.n, 3)); P = np.broadcast_to(np.asarray(pie, float), (m.n, 3)) + y * largo; s = 1 if l == 'l' else -1; m.empuna(l, P, y, n3(-.35 * s, 0, .94), codo or (.55 * s, -1, -.35), w); m.dedos(l, .9, .8); m.pon(hueso, P, derecho_q(y, mira)); return P
def otra_mano(m, l, P, y, dy=0.0, codo=None, w=1.0, cierra=.9):
    """La otra mano, agarrada del mismo palo `dy` metros más arriba (o más abajo)."""
    s = 1 if l == 'l' else -1; y = np.broadcast_to(u_(np.asarray(y, float)), (m.n, 3)); m.empuna(l, P + y * np.broadcast_to(np.asarray(dy, float), (m.n,))[:, None], y, n3(-.35 * s, 0, .94), codo or (.55 * s, -1, -.30), w); m.dedos(l, cierra * np.asarray(w), .8 * np.asarray(w)); return m
def ficha(nota, alto, peso, oficio, nota_oficio='', mira=(.34, .56), espera=(8, 18), luces=None, variantes=None, taller=None, mas=None, marchas=('caminar',), susto=.08, talla=1.0):
    """La ficha de un vecino, con las acciones de siempre."""
    c = lambda n, m, **k: dict(clip=n, mezcla=m, **k); a = dict(quieto=c('quieto', .35), espera=[c('quieto_2', .35, cada=list(espera))], hablar=c('hablar', .35), escuchar=c('escuchar', .40), saludar=c('saludar', .25), asustarse=c('asustarse', susto), oficio=c(oficio, .45, **(dict(nota=nota_oficio) if nota_oficio else {})), **(mas or {})); d = dict(talla=talla, alto=alto, peso=peso, nota=nota, mira=dict(huesos=dict(neck_01=mira[0], Head=mira[1])), acciones=a, marchas=[dict(clip=n) for n in marchas])
    for n, v in (('luces', luces), ('variantes', variantes), ('taller', taller)):
        if v: d[n] = v
    return d
