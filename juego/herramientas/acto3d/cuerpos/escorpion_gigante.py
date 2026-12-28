"""El escorpión de las dunas (acto 2 en 3D, 28 dic 2026): negro de quitina lustrada con la arena metida en las junturas, ocho patas que se clavan de verdad, dos pinzas que pesan y la cola en cinco vértebras
que se arma por encima del lomo antes de picar, con el veneno verde a la vista.
    $PY escorpion_gigante.py ver | rumbos | clips <nombres|todos> [az] [el] | exportar | comprobar      ('misma' no lo vuelve a esculpir)
Grupos: 1 el caparazón de siempre, 3 las crías (la madre las lleva encima, pálidas), 5 el toldo de la caravana enredado en la cola.
Lo que se hace por medidas (`Med`) lo comparte `caparazon_de_reina.py`: la jefa es el mismo animal a otra escala, con otra cáscara.
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, aranas as ar, sahrim_bestias as sb
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa, capa, tono, UP, PI2, S, o, esp
ID = 'escorpion_gigante'; ALTO = 1.38; PATAS = ar.PATAS
C = {k: hexa(v) for k, v in dict(negra='#14100f', parda='#2f1f17', oxido='#6b3518', canto='#cf9448', hondo='#080505', cielo='#2f3946', arena='#cfae74', vientre='#c39f68', vientre2='#8d6a3e', juntura='#d9a050', juntura2='#7c4c20', pata='#2a1c15', pata2='#8a5a2c', punta='#0d0908', muela='#e3cfa2', ojo='#f2c04a', veneno='#9fe03c', veneno2='#3f7a1c', bulbo='#c07a28', cria='#d3bf9b', cria2='#8d7149', toldo='#a5331f', toldo2='#d9c08c', soga='#8a6b40', bronce='#c48a3c').items()}

# ------------------------------------------------------------------ las medidas (metros de un escorpión de escala 1; k las agranda)
class Med:
    """k: escala. ancho, alto: el caparazón. cola, pinza: cuánto más gruesas. Todo lo demás sale de acá."""
    def __init__(s, k=1.0, ancho=1.0, alto=1.0, cola=1.0, pinza=1.0, abre=1.0, larga=(1.0,) * 6, pica=(76, 44, 16, -8, -26, -46), pasa=(70, 38, 10, -14, -32, -52), fondo=1.72):
        s.k, s.ancho, s.alto, s.cola, s.pinza, s.pica, s.pasa, s.fondo = k, ancho, alto, cola, pinza, pica, pasa, fondo; e = lambda *p: v3(*p) * k; s.Y = lambda q: (.36 + (q - .36) * alto) * k      # (Y: el alto de algo del caparazón, con la cúpula de cada una)
        s.cadera = {1: e(.122 * ancho, .300, .300), 2: e(.142 * ancho, .298, .215), 3: e(.152 * ancho, .300, .118), 4: e(.146 * ancho, .306, .018)}; s.pie = {1: e(.60 * abre, 0, .60), 2: e(.84 * abre, 0, .27), 3: e(.84 * abre, 0, -.17), 4: e(.68 * abre, 0, -.68)}; fa = {1: .95, 2: 1.0, 3: 1.04, 4: 1.13}; fa = {i: q * (.55 + .45 * abre) for i, q in fa.items()}
        s.J = {i: al.Zanca.reposo(s.cadera[i], s.pie[i], [q * fa[i] * k for q in (.345, .345, .245, .105)], -71, -46) for i in (1, 2, 3, 4)}
        s.pelvis, s.pecho, s.pz1, s.pz2 = e(0, .385, -.030), e(0, .385, .050), e(0, .385, -.040), e(0, .390, -.330)
        # la cola: de dónde sale, hacia dónde va cada vértebra (grados sobre el horizonte, mirando hacia adelante) y cuánto mide
        s.LC = [q * k * z for q, z in zip((.215, .230, .250, .270, .305, .330), larga)]; s.AC = [142, 114, 84, 50, 15, -34]; P = [e(0, .432, -.600)]; s.DC = [v3(0, math.sin(gr(a)), math.cos(gr(a))) for a in s.AC]
        for d, l in zip(s.DC, s.LC): P.append(P[-1] + d * l)
        s.PC = P; s.FC = [np.array([v3(1, 0, 0), np.cross(d, v3(1, 0, 0)), d]) for d in s.DC]      # (ejes de cada vértebra en filas: y es la panza de la cola, lo de afuera del arco)
        s.RC = [q * cola * k for q in (.088, .084, .081, .078, .073, .076)]
        # las pinzas (la izquierda; la derecha en espejo): hombro, codo, muñeca y hacia dónde va la mano
        s.HOM, s.COD, s.MUN = e(.150 * ancho, .350, .385), e(.150 * ancho + .250, .425, .520), e(.150 * ancho + .345, .385, .765); s.DIR = uni(v3(-.34, -.10, .94)); s.FM = cb.eje(s.DIR); s.KM = pinza * k; s.GOZ = v3(-.052, 0, .222)
    def mano(s): return (s.FM.T * s.KM, s.MUN)
    def verte(s, j): return (s.FC[j].T, s.PC[j])
def esqueleto(M, mas=None):
    E = cb.Esqueleto(); E.pon('pelvis', None, M.pelvis); E.pon('lomo_2', 'pelvis', M.pecho); k = M.k
    for l, m in (('l', v3), ('r', esp)): E.pon('boca_' + l, 'lomo_2', m(v3(.036, .352, .400) * k), fin=m(v3(.030, .330, .480) * k))
    for l, m in (('l', v3), ('r', esp)): E.pon(f'pinza_{l}_1', 'lomo_2', m(M.HOM)); E.pon(f'pinza_{l}_2', f'pinza_{l}_1', m(M.COD)); E.pon(f'pinza_{l}_3', f'pinza_{l}_2', m(M.MUN)); g = M.MUN + M.FM.T @ M.GOZ * M.KM; E.pon(f'pinza_{l}_4', f'pinza_{l}_3', m(g), fin=m(M.MUN + M.FM.T @ v3(-.01, 0, .50) * M.KM))
    E.pon('panza_1', 'pelvis', M.pz1); E.pon('panza_2', 'panza_1', M.pz2)
    for j in range(6): E.pon(f'cola_{j + 1}', 'panza_2' if j == 0 else f'cola_{j}', M.PC[j], fin=M.PC[j + 1])
    for l, m in (('l', v3), ('r', esp)):
        for i in (1, 2, 3, 4):
            for j in range(4): E.pon(f'pata_{l}{i}_{j + 1}', 'lomo_2' if j == 0 else f'pata_{l}{i}_{j}', m(M.J[i][j]), fin=m(M.J[i][j + 1]))
    if mas: mas(E)
    return E.cerrar()

# ------------------------------------------------------------------ el caparazón
ZT = (.030, -.052, -.138, -.226, -.316, -.408, -.504, -.612)      # dónde empieza y termina cada placa del lomo
WT = (.238, .254, .264, .264, .254, .230, .186); HT = (.500, .515, .525, .525, .517, .500, .472)
def escudo(b, M):
    """La cabeza y el pecho: una sola pieza, con su surco, la loma de los ojos y el borde de adelante mordido."""
    k, w, h = M.k, M.ancho, M.alto; T = [(.005, .478, .275, .350, .222, 2.6, 2.2), (.070, .497, .262, .352, .240, 2.8, 2.3), (.190, .500, .258, .352, .236, 2.8, 2.3), (.300, .482, .262, .350, .206, 2.7, 2.3), (.390, .444, .282, .348, .166, 2.5, 2.2), (.432, .404, .305, .348, .118, 2.3, 2.2)]
    b.perfil([(z * k, (.36 + (a - .36) * h) * k, c * k, d * k, e * w * k, f, g) for z, a, c, d, e, f, g in T], k=.012 * k); y = lambda q: (.36 + (q - .36) * h) * k; X = lambda q: q * w * k
    b.tubo([(0, y(.505), .02 * k), (0, y(.506), .20 * k), (0, y(.470), .40 * k)], (0, 0), op='surco', am=.020 * k, k=.016 * k); b.tubo([(X(.030), y(.505), .15 * k), (X(.110), y(.492), .060 * k), (X(.185), y(.455), .030 * k)], (0, 0), op='surco', am=.017 * k, k=.015 * k, par=True); b.tubo([(X(.040), y(.500), .27 * k), (X(.105), y(.482), .34 * k), (X(.140), y(.440), .385 * k)], (0, 0), op='surco', am=.013 * k, k=.013 * k, par=True)
    b.huevo((0, y(.496), .245 * k), (.040 * w * k, .030 * h * k, .050 * k), k=.014 * k); [b.tubo([(X(x0), y(.496), z0 * k), (X(x1), y(.488), z1 * k)], (.0095 * k, .0085 * k), k=.012 * k, par=True) for x0, z0, x1, z1 in ((.060, .055, .075, .250), (.130, .060, .150, .235), (.195, .080, .186, .215))]      # las quillas de granos
    b.huevo((0, .395 * k, .452 * k), (.034 * w * k, .060 * k, .036 * k), k=.010 * k, op='-'); [b.huevo((.150 * w * k, .285 * k, z * k), (.052 * k, .040 * k, .040 * k), k=.018 * k, par=True) for z in (.300, .215, .118, .018)]      # la mordida del frente y las raíces de las patas
def lomo(b, M):
    """El bulto del lomo sin placas: para saber dónde cae lo que se le pone encima."""
    k, w = M.k, M.ancho
    b.perfil([(ZT[i] * k, M.Y(HT[min(i, 6)]), .330 * k, .366 * k, WT[min(i, 6)] * w * k, 2.6, 2.0) for i in range(8)], k=.006 * k)
def media_cana(M, i, e, z, sube=0.0, cols=13, baja=104, n=2.7):
    """Una costilla de la placa `i`: de un costado al otro por arriba. e: cuánto de su tamaño; sube: metros por encima."""
    a = np.radians(np.linspace(baja, -baja, cols)); po = lambda q: np.sign(q) * np.abs(q) ** (2 / n); ym = .362 * M.k; h = M.Y(HT[i]) - ym; w = WT[i] * M.ancho * M.k; s_, c_ = np.sin(a), np.cos(a); x = po(s_) * (w * e + sube); y = ym + np.where(c_ >= 0, po(c_) * (h * e + sube), c_ * .16 * M.k); return np.stack([x, y, np.full(cols, z)], 1)
def placas(J_, M, pinta, grupo=1, cols=13, quillas=(0, .36, .70), labio=1.0, dado=5, TA=None, filas=None, lejos=34):
    """Las siete placas del lomo, montada cada una sobre la que sigue: el borde de atrás levantado y la arena metida abajo. pinta(i, fila, u, V, N): el color. TA: a qué huesos va cada una. filas(i, z0, z1, k): otras costillas (z, tamaño, sube)."""
    E, k = J_.E, M.k; TA = PESOS_PLACA if TA is None else TA; u = np.linspace(1, -1, cols); d = np.random.default_rng(dado); J_.placas = {}
    for i in range(7):
        z0, z1 = ZT[i] * k, ZT[i + 1] * k; F = [(z0 + .016 * k, .915, 0), (z0 - .004 * k, .955, 0), (mez(z0, z1, .28), .985, .000), (mez(z0, z1, .66), 1.0, .004 * k), (mez(z0, z1, .90), 1.0, .012 * k * labio), (z1 - .006 * k, 1.0, .013 * k * labio), (z1 - .008 * k, .955, 0)] + ([(z1 - .024 * k, .74, 0), (z1 - .036 * k, .34, 0)] if i == 6 else []); F = filas(i, z0, z1, k) if filas else F; nf = len(F); am = (.0, .002, .006, .009, .011, .006, 0, 0, 0) if not filas else [0.0] * nf; P = []
        for j, (z, e, sb_) in enumerate(F):
            q = media_cana(M, i, e, z, sb_, cols); w = np.exp(-((np.abs(u)[:, None] - np.array(quillas)) / .055) ** 2).max(1) * am[j] * k * labio; r = q - v3(0, .362 * k, 0); r[:, 2] = 0; q = q + uni(r) * w[:, None]; q[:, 2] += (.020 * k * (1 - np.abs(u) ** 2) - .010 * k) * -1 * (nf - 4 < j if filas else j in (4, 5, 6)) + d.normal(0, .0022, cols) * k * (j in ((nf - 3, nf - 2) if filas else (4, 5))); P.append(q)
        P = np.array(P); J_.placas[i] = P; V = P.reshape(-1, 3); T = np.array([t for a in range(len(F) - 1) for b_ in range(cols - 1) for t in ((a * cols + b_, a * cols + b_ + 1, (a + 1) * cols + b_ + 1), (a * cols + b_, (a + 1) * cols + b_ + 1, (a + 1) * cols + b_))], np.int32); N = cb.normales_malla(V, T)
        if (N * (V - v3(0, .36 * k, 0))).sum() < 0: T = T[:, ::-1].copy(); N = -N
        fi, uu = np.repeat(np.arange(len(F)), cols), np.tile(u, len(F)); V2, N2, T2_, D, ix = al.cantos(V, T, 34, dict(f=fi, u=uu)); c, m = pinta(i, D['f'], D['u'], V2, N2); w = np.tile(np.r_[TA[i], 0], (len(V2), 1)); H = np.tile([E['lomo_2'], E['panza_1'], E['panza_2'], 0], (len(V2), 1)); lj = al.liviana_partida(V, N, T, V2, N2, ix, lejos); J_.pone(V2, N2, T2_, c, m, None, 0, grupo, lj, 'placa', HW=(H, w))
PESOS_PLACA = np.array([(.55, .45, 0), (.15, .85, 0), (0, 1, 0), (0, .55, .45), (0, .12, .88), (0, 0, 1), (0, 0, 1)], float)
def vientre(J_, M, grupo=0, col=None, col2=None):
    """La panza clara, en cinco tablas."""
    E, k = J_.E, M.k; c1, c2 = C['vientre'] if col is None else col, C['vientre2'] if col2 is None else col2; Z = [.040, -.090, -.093, -.215, -.218, -.340, -.343, -.470, -.473, -.640]; cols = 7; P = []
    for j, z in enumerate(Z): i = int(cual_placa(np.array([z * k]), k)[0]); w = WT[i] * M.ancho * k * (.985 if j < 9 else .60); a = np.linspace(1, -1, cols); P.append(np.stack([a * w, (.352 - .068 * (1 - np.abs(a) ** 2.6) * (1.0 if j < 7 else .80 if j < 9 else .30) + .006 * (j % 2)) * k, np.full(cols, z * k)], 1))
    V = np.array(P).reshape(-1, 3); T = np.array([t for a in range(len(Z) - 1) for b_ in range(cols - 1) for t in ((a * cols + b_, a * cols + b_ + 1, (a + 1) * cols + b_ + 1), (a * cols + b_, (a + 1) * cols + b_ + 1, (a + 1) * cols + b_))], np.int32); N = cb.normales_malla(V, T)
    if N[:, 1].mean() > 0: T = T[:, ::-1].copy(); N = -N
    f = np.repeat(np.arange(len(Z)), cols); c = capa(capa(tono(len(V), c1), c2, .65 * (f % 2 == 1)), c2 * .6, .5 * np.abs(np.tile(np.linspace(1, -1, cols), len(Z))) ** 3); w = np.array([PESOS_PLACA[int(q)] for q in cual_placa(V[:, 2], k)]); J_.pone(V, N, T, c, (.62, 0, .12, 0), None, 0, grupo, cb.colapsa(V, N, T, 30), 'vientre', HW=(np.tile([E['lomo_2'], E['panza_1'], E['panza_2'], 0], (len(V), 1)), np.concatenate([w, np.zeros((len(V), 1))], 1)))
def cual_placa(z, k): return np.clip(np.searchsorted(-np.array(ZT) * k, -z, side='right') - 1, 0, 6)
def pinta_quitina(V, N, hon, arr, M):
    """Negro lustrado que devuelve el cielo donde mira arriba, y apenas óxido en lo que se roza."""
    P = V / M.k; n1, n2, n3 = ru(P, 7, 3, 1), ru(P, 24, 2, 4), ru(P, 70, 2, 9); c = tono(len(V), C['negra']); c = capa(c, C['parda'], np.clip(.55 * sua(-.2, .5, n1), 0, .6)); c = capa(c, C['cielo'], .42 * sua(.45, 1.0, arr)); c = capa(c, C['oxido'], .70 * sua(.50, .95, hon + .10 * n2)); c = capa(c, C['hondo'], .85 * sua(-.15, -.60, hon)); return np.clip(c * (1 + .10 * n3)[:, None], 0, 1), n1, n2
def pinta_escudo(M):
    def f(V, N, hon):
        c, n1, n2 = pinta_quitina(V, N, hon, N[:, 1], M); P = V / M.k; aba = sua(.05, -.45, N[:, 1]) * sua(.36, .31, P[:, 1]); c = capa(c, C['vientre2'], .85 * aba); c = capa(c, C['vientre'], .6 * aba * sua(-.2, .4, n1 + .2)); at = sua(.040, .022, P[:, 2]) * sua(.0, .4, N[:, 1]); c = capa(c, C['canto'], .85 * at); bo = sua(.375, .405, P[:, 2]) * sua(.30, .55, hon); c = capa(c, C['canto'], .5 * bo); return c, np.stack([np.clip(.36 + .12 * n1 + .25 * aba, .2, .9), 0 * aba, .04 + 0 * aba, 0 * aba], 1)
    return f
def pinta_placa(M):
    def f(i, fi, u, V, N):
        P = V / M.k; n1, n2 = ru(P, 8, 3, 1), ru(P, 30, 2, 4); c = capa(tono(len(V), C['negra']), C['parda'], np.clip(.5 * sua(-.2, .5, n1), 0, .6)); c = capa(c, C['cielo'], .45 * sua(.45, 1.0, N[:, 1]) * (fi > 1)); q = np.exp(-((np.abs(u)[:, None] - np.array([0, .36, .70])) / .05) ** 2).max(1); c = capa(c, C['oxido'], .45 * q * (fi > 2) * (fi < 5)); c = capa(c, C['canto'], .85 * (fi == 5)); c = capa(c, C['arena'], .90 * (fi == 0) + .12 * (fi == 1)); c = capa(c, C['hondo'], .9 * (fi >= 6)); c = capa(c, C['juntura2'], .45 * sua(.86, 1.0, np.abs(u)) * (fi > 1) * (fi < 5)); return np.clip(c * (1 + .10 * n2)[:, None], 0, 1), np.stack([np.where(fi < 2, .9, .36 + .10 * n1), 0 * n1, .04 + 0 * n1, 0 * n1], 1)
    return f
# una vértebra de la cola, por costillas: y la panza de la cola (lo de afuera del arco). Doce puntos por costilla: las quillas son las esquinas
COSTILLA = np.array([(0, 1.00), (.48, .90), (.88, .60), (1.0, -.04), (.94, -.80), (.52, -.74), (0, -.64), (-.52, -.74), (-.94, -.80), (-1.0, -.04), (-.88, .60), (-.48, .90)]); QUILLA = np.array([.5, 0, .6, .35, 1, 0, 0, 0, 1, .35, .6, 0])
ANCHO_V = [(.010, .50), (.075, .80), (.24, .90), (.56, .95), (.84, 1.06), (.945, 1.02), (.985, .60)]
def vertebra(J_, M, j, pinta, grupo=1, espolon=1.0, col_esp=None, mapa=None):
    L, r, k = M.LC[j], M.RC[j], M.k; n = len(COSTILLA); q = 1.0 - .02 * j; m = len(ANCHO_V); V = np.array([(x * r * e * q, y * r * e * (1 + .06 * (t > .7) * (y < 0)), t * L) for t, e in ANCHO_V for x, y in COSTILLA]); ce = np.array([(0, 0, t * L) for t, _ in ANCHO_V for _ in COSTILLA]); T = np.array([t for a in range(m - 1) for b_ in range(n) for t in ((a * n + b_, a * n + (b_ + 1) % n, (a + 1) * n + (b_ + 1) % n), (a * n + b_, (a + 1) * n + (b_ + 1) % n, (a + 1) * n + b_))], np.int32); T = al._afuera(V, T, ce); N = cb.normales_malla(V, T)
    V2, N2, T2_, D, ix = al.cantos(V, T, 30, dict(f=np.repeat(np.arange(m), n), q=np.tile(QUILLA, m), u=np.repeat([t for t, _ in ANCHO_V], n))); lj = al.liviana_partida(V, N, T, V2, N2, ix, 52); A, o_ = M.verte(j); W = uni((A @ N2.T).T); c, mt = pinta(j, D['f'], D['q'], D['u'], V2, N2, W); J_.pone(o_ + (A @ V2.T).T, W, T2_, c, mt, f'cola_{j + 1}', 0, grupo, lj, 'vertebra')
    for x in (1, -1):
        for t, la in ((.86, .62), (.60, .34), (.34, .26)): a = v3(x * .90 * r, -.78 * r, t * L); b_ = a + v3(x * .10, -.75, .55) * r * la * espolon; J_.cono(o_ + A @ a, o_ + A @ b_, .17 * r * (1 if la > .5 else .8), C['canto'] if col_esp is None else col_esp, f'cola_{j + 1}', 3, oscura=C['oxido'], lejos=la > .5, grupo=grupo, nombre='espolon')
def pinta_vertebra(M):
    def f(j, fi, q, u, V, N, W):
        P = V / M.k; n1, n2 = ru(P + j, 9, 3, 1), ru(P + j, 34, 2, 4); c = capa(tono(len(V), C['negra']), C['parda'], np.clip(.6 * sua(-.2, .5, n1), 0, .7)); c = capa(c, C['oxido'], (.06 + .15 * j) * sua(-.5, .5, n1 + .2)); c = capa(c, C['cielo'], .35 * sua(.45, 1.0, W[:, 1])); c = capa(c, C['oxido'], .8 * q * (fi > 0)); c = capa(c, C['canto'], .85 * (fi == 5) + .45 * q * (fi == 4)); c = capa(c, C['juntura2'], .85 * (fi == 0) + .8 * (fi == 6)); den = (V[:, 1] < -.55 * M.RC[j]) * (np.abs(V[:, 0]) < .60 * M.RC[j]); c = capa(c, C['hondo'], .5 * den); return np.clip(c * (1 + .10 * n2)[:, None], 0, 1), np.stack([.44 + .10 * n1 + .30 * den, 0 * n1, .04 + 0 * n1, 0 * n1], 1)
    return f
def aguijon(M):
    """El bulbo del veneno y la púa curva."""
    r, k = M.RC[5], M.k; L = M.LC[5]
    def f(b): b.huevo((0, .06 * r, .30 * L), (.86 * r, .94 * r, .275 * L), k=.02 * k); b.hueso((0, 0, .02 * L), (0, 0, .14 * L), .46 * r, .62 * r, k=.02 * k); b.huevo((0, .30 * r, .45 * L), (.60 * r, .60 * r, .16 * L), k=.03 * k); [b.tubo([(x * r, y * r, .10 * L), (x * r * 1.02, y * r * 1.02, .46 * L)], (.07 * r, .05 * r), k=.10 * r, par=x > 0) for x, y in ((.58, -.62), (.70, .30), (0, .98))]; b.hueso((0, -.70 * r, .40 * L), (0, -1.02 * r, .47 * L), .16 * r, .05 * r, k=.05 * r)
    return f
def pua(M): r, L = M.RC[5], M.LC[5]; return [(0, .34 * r, .52 * L), (0, .44 * r, .66 * L), (0, .30 * r, .80 * L), (0, -.06 * r, .92 * L), (0, -.62 * r, 1.01 * L)], [.42 * r, .30 * r, .20 * r, .115 * r, .045 * r]
def gota(M): r, L = M.RC[5], M.LC[5]; return v3(0, -.86 * r, 1.035 * L)
def brazo_1(b, M): a, c = M.HOM, M.COD; k = M.k * (.55 + .45 * M.pinza); d = uni(c - a); b.hueso(a - d * .02 * k, a + (c - a) * .78, .046 * k, .062 * k, k=.02 * k); b.huevo(mez(a, c, .74), (.066 * k, .060 * k, .066 * k), k=.03 * k); b.tubo([mez(a, c, .1) + v3(0, .040, .012) * k, mez(a, c, .8) + v3(0, .052, .016) * k], (.014 * k, .018 * k), k=.024 * k)
def brazo_2(b, M): a, c = M.COD, M.MUN; k = M.k * (.55 + .45 * M.pinza); b.hueso(mez(a, c, .04), mez(a, c, .80), .058 * k, .070 * k, k=.02 * k); b.huevo(mez(a, c, .52) + v3(.012, .004, 0) * k, (.070 * k, .066 * k, .098 * k), k=.03 * k); b.tubo([mez(a, c, .1) + v3(.010, .048, 0) * k, mez(a, c, .85) + v3(.012, .060, 0) * k], (.014 * k, .018 * k), k=.024 * k)
def palma(b, dientes=True):
    """En sus ejes, a escala 1: z a lo largo, y arriba, x afuera. La mano hinchada y el dedo fijo del lado de afuera."""
    b.huevo((0, 0, .130), (.098, .082, .140), k=.02); b.huevo((.026, .004, .180), (.084, .074, .104), k=.03); b.hueso((0, 0, -.004), (0, 0, .050), .046, .064, k=.02); b.tubo([(.046, 0, .225), (.074, 0, .315), (.066, -.002, .410), (.014, -.008, .505)], (.048, .038, .027, .007), k=.02)
    b.tubo([(-.030, .070, .035), (-.034, .082, .130), (-.040, .064, .225)], (.012, .016, .012), k=.022); b.tubo([(.050, .058, .040), (.062, .070, .140), (.066, .046, .245)], (.012, .016, .012), k=.022); b.tubo([(.010, .078, .05), (.014, .084, .20)], (0, 0), op='surco', am=.014, k=.024)
    if dientes: [b.huevo((.046 - .030 * ((z - .255) / .24) ** 2, 0, z), (.017 * r, .016, .014 * r), k=.006) for z, r in ((.268, 1.15), (.312, 1.0), (.356, 1.05), (.398, .85), (.436, .7))]
def dedo(b, dientes=True):
    b.tubo([(-.050, 0, .212), (-.094, 0, .305), (-.078, 0, .405), (-.012, -.006, .508)], (.046, .037, .026, .007), k=.02)
    if dientes: [b.huevo((-.060 + .036 * ((z - .262) / .24) ** 2, 0, z), (.017 * r, .016, .014 * r), k=.006) for z, r in ((.290, 1.1), (.334, .95), (.377, 1.0), (.417, .8), (.452, .65))]
def pinta_mano(M):
    m1 = Med(1.0)
    def f(V, N, hon):
        c, n1, n2 = pinta_quitina(V, N, hon, N[:, 1], m1); z = V[:, 2]; c = capa(c, C['oxido'], .55 * sua(.07, .0, z)); de = sua(.012, .002, np.abs(V[:, 1])) * sua(.24, .27, z) * sua(.052, .040, np.abs(V[:, 0])) * sua(.48, .46, z); c = capa(c, C['muela'], .95 * de); c = capa(c, C['punta'], sua(.43, .49, z)); c = capa(c, C['vientre2'], .6 * sua(-.35, -.85, N[:, 1])); return c, np.stack([np.clip(.38 + .12 * n1, .2, .9), 0 * z, .05 + 0 * z, 0 * z], 1)
    return f
def pinta_brazo(M):
    def f(V, N, hon): c, n1, n2 = pinta_quitina(V, N, hon, N[:, 1], M); c = capa(c, C['vientre2'], .75 * sua(-.2, -.75, N[:, 1])); return c, np.stack([np.clip(.34 + .13 * n1, .2, .9), 0 * n1, .05 + 0 * n1, 0 * n1], 1)
    return f

# ------------------------------------------------------------------ las patas
ANILLOS = [(0, .00, .034, .044, 1), (0, .10, .029, .038, 0), (0, .40, .033, .050, 1), (0, .78, .030, .044, 1), (0, .955, .033, .038, 0), (1, .08, .028, .032, 1), (1, .20, .024, .029, 0), (1, .52, .026, .036, 1), (1, .92, .023, .026, 0), (2, .06, .022, .024, 1), (2, .26, .019, .022, 0), (2, .60, .018, .021, 1), (2, .94, .017, .018, 0), (3, .12, .017, .018, 1), (3, .52, .013, .015, 0), (3, .92, .006, .007, 1)]
def pinta_pata(M):
    def f(tr, tt, arr, V, N):
        P = V / M.k; n1, n2 = ru(P, 15, 2, 6), ru(P, 50, 2, 8); u = tr + tt; an = lambda a, w=.05: np.exp(-((u - a) / w) ** 2); c = capa(tono(len(V), C['pata']), C['negra'], .5 * sua(.1, -.8, arr)); c = capa(c, C['oxido'], np.clip(.35 * sua(-.2, .9, arr) + .5 * n1, 0, .6)); c = capa(c, C['juntura'], .95 * (an(1.0, .055) + an(2.0, .055)) + .85 * an(3.0, .05) + .8 * sua(.10, .02, u)); c = capa(c, C['pata2'], .75 * sua(2.10, 2.75, u)); c = capa(c, C['arena'], .55 * sua(2.4, 3.3, u) * sua(-.3, .3, n2 + .2)); c = capa(c, C['punta'], sua(3.55, 3.80, u)); return np.clip(c * (1 + .12 * n2)[:, None], 0, 1), np.stack([np.clip(.40 + .1 * n1 + .25 * sua(2.4, 3.3, u), .2, .9), 0 * u, .06 + 0 * u, 0 * u], 1)
    return f
def patas(J_, M, pinta, espina, grupo=0, gordo=.92, dado=2):
    E = J_.E; d = np.random.default_rng(dado)
    for l in 'lr':
        for i in (1, 2, 3, 4):
            p, Q = ar.pata(E, M, l, i, pinta, grupo, gordo, lados=8, anillos=ANILLOS, blando=.020, codo=.012, punta=.0085); p.nombre = 'pata'; J_.L.append(p); li = [(0, .26, 0, .050, .026, .55), (0, .50, 0, .060, .028, .55), (0, .74, 0, .062, .028, .55), (1, .30, 0, .048, .024, .55), (1, .58, 0, .052, .024, .55), (1, .84, 0, .044, .022, .6), (2, .34, 180, .040, .018, .7), (2, .66, 180, .040, .018, .7), (2, .95, 150, .034, .016, .9), (3, .55, 180, .040, .015, .6)]
            J_.L.append(ar.plantar(Q, [(a, b, c + d.uniform(-14, 14), q * M.k, w * M.k, e) for a, b, c, q, w, e in li], espina, int(p.parte[0]), grupo, 2)); J_.L[-1].nombre = 'espina'

# ------------------------------------------------------------------ todo junto
def espinas_brazo(J_, M, col, grupo=1, k2=1.0):
    """Los dientes de la cara de adelante de los brazos y del canto de la mano: cortan el contorno."""
    k = M.k * (.55 + .45 * M.pinza) * k2; A, o_ = M.mano(); L = []
    for t in (.26, .46, .66): L.append((mez(M.HOM, M.COD, t) + v3(-.006, .040, .030) * k, v3(-.25, .75, .62), .056 * k, .017 * k, 'pinza_{}_1'))
    for t, la in ((.24, .046), (.46, .070), (.68, .046)): L.append((mez(M.COD, M.MUN, t) + v3(-.050, .010, 0) * k, v3(-1, .25, .30), la * k, .019 * k, 'pinza_{}_2'))
    for z, la in ((.075, .030), (.125, .036), (.175, .036), (.228, .030)): L.append((o_ + A @ v3(.094 if z < .2 else .088, .012, z), A @ v3(1, .30, .45) / M.KM, la * M.KM, .015 * M.KM, 'pinza_{}_3'))
    for l, m, sg in (('l', v3, 1), ('r', esp, -1)): [J_.cono(m(a), m(a + uni(d) * la), r, col, h.format(l), 3, oscura=C['oxido'], lejos=la > .04 * k, grupo=grupo, nombre='diente') for a, d, la, r, h in L]
def anatomia(J_, M, tris=1.0, brazo=None, mano=None, verte=None, canto=None, espolon=1.0):
    """Lo que comparten todos: brazos, manos, vértebras. tris: cuánta malla."""
    n = lambda q: max(24, int(q * tris)); brazo, mano, verte, canto = brazo or pinta_brazo(M), mano or pinta_mano(M), verte or pinta_vertebra(M), C['canto'] if canto is None else canto
    for l, sg in (('l', 1), ('r', -1)):
        q = dict(grupo=1, espeja=sg < 0, ang=52, h=.0062 * M.k); J_.duro(lambda b: brazo_1(b, M), f'pinza_{l}_1', n(84), int(52 * tris), brazo, parte=0, nombre='brazo', **q); J_.duro(lambda b: brazo_2(b, M), f'pinza_{l}_2', n(100), int(62 * tris), brazo, parte=0, nombre='brazo', **q); q['h'] = .0062; J_.duro(palma, f'pinza_{l}_3', n(290), int(150 * tris), mano, mapa=M.mano(), nombre='mano', fino=lambda V: 1 + .5 * sua(.20, .28, V[:, 2]), **q); J_.duro(dedo, f'pinza_{l}_4', n(118), int(66 * tris), mano, mapa=M.mano(), nombre='dedo', **q)
    for j in range(5): vertebra(J_, M, j, verte, espolon=espolon, col_esp=canto)
    espinas_brazo(J_, M, canto)
def junturas(J_, M, col=None, col2=None, grupo=0):
    """La piel blanda que se ve entre pieza y pieza."""
    E = J_.E; c1, c2 = C['juntura'] if col is None else col, C['juntura2'] if col2 is None else col2
    def bola(c, r, hueso, fi=4, ga=7): V, N, T = cb.esfera(fi, ga); P = v3(c) + V * r; J_.pone(P, N, T, capa(tono(len(V), c1), c2, .55 * sua(.3, -.7, V[:, 1])), (.55, 0, .30, 0), hueso, 0, grupo, T[::2], 'juntura')
    for j in range(6): bola(M.PC[j], M.RC[j] * (.66 if j else .74), f'cola_{j + 1}')
    k = M.k * (.55 + .45 * M.pinza)
    for l, m in (('l', v3), ('r', esp)): bola(m(M.HOM), .050 * k, f'pinza_{l}_1'); bola(m(M.COD), .056 * k, f'pinza_{l}_2'); bola(m(M.MUN), .052 * k, f'pinza_{l}_3'); bola(m(M.MUN + M.FM.T @ M.GOZ * M.KM), .043 * M.KM, f'pinza_{l}_4', 3, 6)
def boca_ojos(J_, M, col='#f2c04a', em=.55, luz_lejos=1.5):
    k = M.k
    for l, m, sg in (('l', v3, 1), ('r', esp, -1)):
        def f(b): b.huevo(v3(.038, .350, .425) * k, (.030 * k, .034 * k, .056 * k), k=.01 * k); b.tubo([v3(.030, .352, .465) * k, v3(.026, .338, .505) * k, v3(.012, .318, .515) * k], (.016 * k, .012 * k, .004 * k), k=.008 * k); b.tubo([v3(.050, .346, .465) * k, v3(.050, .324, .500) * k, v3(.028, .306, .512) * k], (.015 * k, .011 * k, .004 * k), k=.008 * k)
        J_.duro(f, f'boca_{l}', 56, 26, lambda V, N, hon: capa(capa(tono(len(V), C['oxido']), C['canto'], .6 * sua(.1, .6, hon)), C['punta'], sua(.480, .505, V[:, 2] / k)), h=.0045 * k, mat=(.40, 0, .1, 0), espeja=sg < 0, nombre='boca', parte=1)
        y = (.36 + (.523 - .36) * M.alto); sb.ojo_puesto(J_, m(v3(.022 * M.ancho, y, .262) * k), .0165 * k, m((.55, .55, .75)), col, em, 'lomo_2', lejos=luz_lejos, filas=4, gajos=7)
        for x, z in ((.132, .392), (.148, .372)): sb.ojo_puesto(J_, m(v3(x * M.ancho, (.36 + (.444 - .36) * M.alto), z) * k), .0100 * k, m((.8, .35, .6)), col, em * .8, 'lomo_2', lejos=luz_lejos * 1.1, filas=3, gajos=5, lej=(3, 4))
def pon_aguijon(J_, M, grupo=1, bulbo=None, em=.42):
    k = M.k; L = M.LC[5]
    def pinta(V, N, hon):
        u = V[:, 2] / L; n1 = ru(V / k, 16, 3, 5); c = capa(tono(len(V), C['bulbo'] if bulbo is None else bulbo), C['oxido'], np.clip(.4 + n1, 0, .8) * sua(.35, .05, u)); ve = sua(.16, .34, u) * sua(-.35, .35, n1 + .25); c = capa(c, C['veneno2'], .55 * ve); c = capa(c, C['veneno'], .85 * sua(.22, .50, u) * ve); c = capa(c, C['canto'], .7 * sua(.35, .8, hon)); c = capa(c, C['hondo'], .6 * sua(-.2, -.7, hon)); return c, np.stack([.24 + .1 * n1, 0 * u, .55 * sua(.1, .35, u), em * sua(.20, .48, u) * ve], 1)
    J_.duro(aguijon(M), 'cola_6', 150, 84, pinta, h=.0056 * k, ang=40, mapa=M.verte(5), grupo=grupo, nombre='bulbo'); Q, R_ = pua(M); A, o_ = M.verte(5); V, N, T, T2, ix, an = al.manga(cb.curva(Q, 8), np.interp(np.linspace(0, 1, 8), np.linspace(0, 1, 5), R_), 7, (1, 0, 0), [0, 2, 4, 7], 2, 1.6); J_.pone(o_ + (A @ V.T).T, (A @ N.T).T, T, capa(tono(len(V), C['punta']), C['oxido'], .8 * sua(2.2, 0, ix)), (.16, 0, 0, 0), 'cola_6', 0, grupo, T2, 'pua')
    V, N, T = cb.esfera(4, 6); g = M.PC[5] + M.FC[5].T @ gota(M); J_.pone(g + V * v3(.016, .023, .016) * k, N, T, capa(tono(len(V), C['veneno']), hexa('#e9ffb0'), sua(-.2, .7, V[:, 1])), (.08, 0, .7, .85), 'cola_6', 0, grupo, nombre='luz')
def cria(J_, c, fr, tam, hueso, grupo=3):
    """Un escorpión de un palmo, todavía blanco. c: dónde; fr: ejes (x, arriba, adelante) en filas."""
    F = np.asarray(fr, float); mu = lambda P: v3(c) + np.asarray(P, float) * tam @ F; V, N, T = cb.esfera(3, 6); R = v3(.36, .20, .56); P = V * R + v3(0, .17, 0); co = capa(tono(len(V), C['cria']), C['cria2'], .7 * sua(.1, -.6, V[:, 1]) + .45 * sua(.25, .05, np.abs(((V[:, 2] * 3) % 1) - .5))); J_.pone(mu(P), N @ F, T, co, (.5, 0, .35, .02), hueso, 0, grupo, T[::2], 'cria')
    V, N, T, u, an = cb.cordon([(0, .18, -.42), (0, .34, -.72), (0, .66, -.70), (0, .80, -.40), (0, .66, -.18)], [.085, .078, .070, .060, .012], 3); J_.pone(mu(V), N @ F, T, capa(tono(len(V), C['cria']), C['oxido'], .8 * sua(.8, 1, u)), (.5, 0, .3, .02), hueso, 0, grupo, T[::2], 'cria')
    Pp, D, la, a = [], [], [], []
    for s_ in (1, -1):
        for z, dz in ((.22, .5), (.02, .1), (-.20, -.45)): Pp.append(v3(s_ * .24, .12, z)); D.append(uni(v3(s_, -.16, dz))); la.append(.40); a.append(.07)
        Pp.append(v3(s_ * .20, .18, .40)); D.append(uni(v3(s_ * .45, .05, 1))); la.append(.50); a.append(.20)
    V, N, T, T2, cu, pu = al.puas(mu(Pp), np.array(D) @ F, np.array(la) * tam, np.array(a) * tam, None, 2); J_.pone(V, uni(N + F[1]), T, capa(tono(len(V), C['cria2'] * .62), C['cria2'], .6 * (cu % 4 == 3)), (.5, 0, .3, 0), hueso, 0, grupo, T2, 'cria')
    V = mu([(-.10, .30, .34), (.10, .30, .34), (0, .27, .46)]); J_.pone(V, tono(3, F[1]), np.array([(0, 1, 2)]) if np.cross(V[1] - V[0], V[2] - V[0]) @ F[1] > 0 else np.array([(0, 2, 1)]), hexa('#1a1008'), (.3, 0, 0, 0), hueso, 0, grupo, nombre='cria')
def sobre(campo, x, z, y0=1.2):
    """Dónde cae una plomada sobre la cáscara, y hacia dónde mira ahí."""
    p = v3(x, y0, z)
    for _ in range(60): p[1] -= max(.0004, float(campo.d(p[None])[0]) * .8)
    return p, campo.n(p[None])[0]
CRIAS = [(-.110, .17, 30, 1), (.095, .10, -60, 2), (-.040, -.03, 150, 0), (.130, -.12, 25, 3), (-.140, -.16, -35, 4), (.015, -.21, 80, 0), (-.090, -.33, 200, 0), (.110, -.32, -120, 5), (.005, -.43, 15, 0)]      # (x, z, rumbo, su hueso si camina)
def huesos_crias(E): [E.pon(f'cria_{q}', 'lomo_2' if z > .03 else 'panza_1' if z > -.28 else 'panza_2', (0, .30, z)) for x, z, a, q in sorted(CRIAS, key=lambda e: e[3]) if q]
def crias(J_, M):
    ca = Barro(); escudo(ca, M); cl = Barro(); lomo(cl, M); d = np.random.default_rng(6)
    for x, z, a, q in CRIAS: p, n = sobre(ca if z > .03 else cl, x, z); f = v3(math.sin(gr(a)), 0, math.cos(gr(a))); f = uni(f - n * (f @ n)); cria(J_, p - n * .004, (np.cross(n, f), n, f), d.uniform(.150, .185), f'cria_{q}' if q else ('lomo_2' if z > .03 else 'panza_1' if z > -.28 else 'panza_2'))
TOLDO = (.42, 3)
def huesos_toldo(M): return lambda E: sb.cadena_de(E, 'tela_toldo', 'cola_3', M.PC[2] + M.DC[2] * M.LC[2] * .30 + v3(0, 0, -.085), (0, -1, -.22), TOLDO[0], TOLDO[1])
def toldo(J_, M):
    """Lo que le quedó de la última caravana: la punta de un toldo a rayas con su soga y una campanilla, atado a la cola."""
    E = J_.E; a = E.pos('tela_toldo_1'); red, w = sb.tira_red(a, (0, -1, -.22), TOLDO[0], .20, (1, 0, 0), 9, 7, .80, .016, .34, 4, -.10); J_.L.append(sb.colgajo(E, red, w, 'cola_3', [f'tela_toldo_{i + 1}' for i in range(TOLDO[1])], lambda u, v, V: capa(capa(np.where((np.floor(u * 6.99).astype(int) % 2 == 0)[:, None], C['toldo'], C['toldo2']) * (1 + .22 * ru(V, 24, 2, 3))[:, None], C['parda'], .5 * sua(.6, 1.05, v + .4 * ru(V, 9, 2, 5))), C['soga'], .9 * sua(.04, .0, v)), 10, 5, (.9, 0, .4, 0), nombre='toldo'))
    c, F, r = M.PC[2] + M.DC[2] * M.LC[2] * .30, M.FC[2], M.RC[2] * 1.10; Q = [c + F[0] * math.cos(t) * r + F[1] * math.sin(t) * r + F[2] * .010 * math.sin(3 * t) for t in np.linspace(0, PI2, 13)]; V, N, T, u, an = cb.cordon(np.array(Q), .013, 4); J_.pone(V, N, T, capa(tono(len(V), C['soga']), C['soga'] * .5, .5 + .5 * np.sin(u * 150 + an)), (.9, 0, .1, 0), 'cola_3', 0, 5, T[::2], 'soga')
    p = a + v3(.085, -.05, -.03); V, N, T, u, an = cb.cordon([p + v3(0, .055, 0), p + v3(0, .030, 0), p, p + v3(0, -.012, 0)], [.006, .017, .024, .030], 7); J_.pone(V, N, T, capa(tono(len(V), C['bronce']), C['oxido'], .6 * u), (.3, .5, 0, .03), 'tela_toldo_1', 10, 5, T[::2], 'campanilla')
VARIANTES = {'dunas': [1], 'caravana': [1, 5], 'madre': [1, 3]}
MIA = dict(ancho=1.03, alto=1.12, cola=1.04, pinza=1.14)
def malla():
    M = Med(**MIA); E = esqueleto(M, lambda E: (huesos_crias(E), huesos_toldo(M)(E))); J_ = sb.Junta(E)
    J_.duro(lambda b: escudo(b, M), 'lomo_2', 430, 210, pinta_escudo(M), h=.0062, ang=44, grupo=1, nombre='escudo', fino=lambda V: 1 + .5 * sua(.40, .46, V[:, 1])); placas(J_, M, pinta_placa(M)); vientre(J_, M)
    anatomia(J_, M); pon_aguijon(J_, M); junturas(J_, M); patas(J_, M, pinta_pata(M), C['canto'] * .9); boca_ojos(J_, M); crias(J_, M); toldo(J_, M); sb.aire(J_, VARIANTES.values(), .012, .30); return E, J_.L

# ------------------------------------------------------------------ cómo se mueve
class Firme(al.Zancudo):
    """El de siempre, con memoria: la pata suelta que toca el piso se arrastra para donde venía y cambia de lado de a poco (si no, al pasar por la vertical la punta se daba vuelta entera en un cuadro)."""
    GIRO = gr(24)      # lo más que cambia de rumbo la punta arrastrada en un cuadro
    def _pata(s, q, p, A, Rt):
        if not s.anota: s.va = {}      # (el primer cuadro de un clip)
        su = min(1.0, max(0.0, float(p.get(q.k + '_s', 0)))); piso = s.piso
        if piso is None or p.get('hondo'): return super()._pata(q, p, A, Rt)
        s.piso = None; R = super()._pata(q, p, A, Rt); s.piso = piso; X = A
        for j in range(4):
            d = R[j] @ q.d[j]; Y = X + d * q.L[j]; h2 = d * [1, 0, 1]; m = float(np.linalg.norm(h2)); ru = math.atan2(h2[0], h2[2]) if m > .12 else s.va.get((q.k, j), math.atan2(q.e[0], q.e[2])); toca = su > 0 and Y[1] < piso
            if toca and (q.k, j) in s.va: v = s.va[q.k, j]; g = (ru - v + math.pi) % (2 * math.pi) - math.pi; ru = v + max(-s.GIRO, min(s.GIRO, g))
            s.va[q.k, j] = ru
            if toca: h = float(np.clip((piso - X[1]) / q.L[j], -1, 1)); d2 = v3(math.sin(ru), 0, math.cos(ru)) * math.sqrt(max(0, 1 - h * h)) + UP * h; R[j] = al.gira_a(d, d2) @ R[j]; Y = X + d2 * q.L[j]
            X = Y
        return R
def vuelve(claves, guardia, base=None):
    """Si el gesto termina en la guardia, todo lo que movió vuelve también a su sitio (lo que la guardia no nombra vale 0)."""
    t, d = claves[-1]
    if any(d.get(k, None) != v for k, v in guardia.items()): return claves
    return claves[:-1] + [(t, {**{k: float((base or {}).get(k, 0.0)) for _, c in claves for k in c}, **d})]
def bicho(E, M, sueltos=(), plomada=(), **k):
    su = []
    for j in range(6): su += [(f'cola_{j + 1}', f'k{j + 1}', 'x'), (f'cola_{j + 1}', f'w{j + 1}', M.FC[j][1])]
    su.insert(0, ('cola_1', 'cola_y', 'y'))
    for l, sg in (('l', 1), ('r', -1)): su += [(f'pinza_{l}_1', f'p{l}_y', v3(0, sg, 0)), (f'pinza_{l}_1', f'p{l}_p', v3(-1, 0, 0)), (f'pinza_{l}_2', f'p{l}_c', v3(0, -sg, 0)), (f'pinza_{l}_2', f'p{l}_e', v3(-1, 0, 0)), (f'pinza_{l}_3', f'p{l}_m', v3(0, -sg, 0)), (f'pinza_{l}_3', f'p{l}_n', v3(-1, 0, 0)), (f'pinza_{l}_3', f'p{l}_g', M.DIR * [sg, 1, 1] * sg), (f'pinza_{l}_4', f'p{l}_a', v3(0, -sg, 0)), (f'boca_{l}', f'b{l}', v3(0, sg, 0)), (f'boca_{l}', 'muerde', 'x')]
    P = [al.Zanca(E, f'{l}{i}', [f'pata_{l}{i}_{j}' for j in (1, 2, 3, 4)], (v3 if l == 'l' else esp)(M.J[i][4])) for l in 'lr' for i in (1, 2, 3, 4)]; return Firme(E, P, cabeza=None, sueltos=su + list(sueltos), plomada=list(plomada), **k)
REP = [142, 114, 84, 50, 15, -34]
def cola(*abs_):
    """La cola por el rumbo de cada vértebra en grados (180 hacia atrás, 90 parada, 0 hacia adelante): devuelve lo que hay que doblar cada coyuntura."""
    d = [r - a for r, a in zip(REP, abs_)]; return {f'k{j + 1}': d[j] - (d[j - 1] if j else 0) for j in range(6)}
GUARDIA = cola(146, 116, 84, 48, 12, -36); ARMADA = cola(164, 142, 112, 72, 26, -34); CAIDA = cola(178, 182, 186, 184, 180, 170)
def lad(l, **k): return {f'p{l}_{q}': v for q, v in k.items()}
def pin(**k): return {**lad('l', **k), **lad('r', **k)}
def bo(abre=0.0, muerde=0.0): return dict(bl=abre, br=abre, muerde=muerde)
def par(i, x=0.0, y=0.0, z=0.0, **k):
    r = {}
    for l, s_ in (('l', 1), ('r', -1)): r.update({f'{l}{i}_x': s_ * x, f'{l}{i}_y': y, f'{l}{i}_z': z, **{f'{l}{i}_{q}': v for q, v in k.items()}})
    return r
def todas(**k): return {f'{q}_{n}': v for q in PATAS for n, v in k.items()}
def tic(f, *L, sube=.03, baja=.05): return sum(v * (S(a, a + sube, f) - S(b, b + baja, f)) for a, b, v in L)
def mece(p, t, amp=1.0, hz=.9):
    """La cola nunca está quieta: una onda chica que sube de la base al aguijón."""
    for j in range(6): p[f'w{j + 1}'] = p.get(f'w{j + 1}', 0) + amp * (1.6 + .9 * j) * math.sin(PI2 * hz * t - j * .75); p[f'k{j + 1}'] = p.get(f'k{j + 1}', 0) + amp * (.8 + .5 * j) * math.sin(PI2 * hz * 2 * t - j * .6 + 1)
    return p
def camina_crias(p, t, k=1.0):
    for q in range(1, 6): p[f'cria{q}_z'] = k * (13 * math.sin(PI2 * t + q * 1.7) + 5 * math.sin(PI2 * 2 * t + q)); p[f'cria{q}_y'] = k * 16 * math.sin(PI2 * t + q * 2.3)
    return p
def clips(E, M, ritmo=1.0, mas=None, sueltos=(), antes=None, menos=(), fps=None, **bk):
    """Todos los clips en metros de escala 1. ritmo: cuánto más lento va todo (la reina pesa)."""
    e = M.k; PICA, PASA = cola(*M.pica), cola(*M.pasa); B = bicho(E, M, sueltos=[(f'cria_{q}', f'cria{q}_{x}', x) for q in range(1, 6) for x in 'zy' if f'cria_{q}' in E.n] + list(sueltos), plomada=[('tela_toldo_1', .85)] if 'tela_toldo_1' in E.n else [], **bk); L = []; G = ma.Gesto; METRO_ = ('x', 'y', 'z'); PESO = dict(panza=(3.4, .30), pl_p=(5.2, .42), pr_p=(5.2, .42), pl_y=(5.6, .45), pr_y=(5.6, .45))
    def esc(p):      # (las posturas se escriben a escala 1: los metros se agrandan acá)
        for q in list(p):
            if q in METRO_ or (len(q) == 4 and q[0] in 'lr' and q[1] in '1234' and q[2] == '_' and q[3] in 'xyz'): p[q] = p[q] * e
        return p
    def h(nombre, dur, f, bucle=False, vivo=1.0, **k):
        if nombre in menos: return None
        if not isinstance(bucle, bool): bucle, vivo = False, bucle      # (el cuarto número suelto es cuánto respira)
        if fps: k.setdefault('fps', fps)
        dur = dur * ritmo; du = dur; k['ev'] = {a: b * ritmo for a, b in (k.get('ev') or {}).items()}
        def g(t):
            p = dict(f(t if bucle else t / ritmo)); p['k1'] = p.get('k1', 0) - (p.get('panza', 0) * 1.6 + p.get('cabeceo', 0)) * p.pop('nivel', 1.0); p = antes(p, t if bucle else t / ritmo, bucle) if antes else p      # (la cola se escribe respecto del mundo: no sube ni baja con la panza)
            return esc(camina_crias(mece(p, (t if bucle else t / du), vivo, 1 if bucle else max(1, round(du * .9))), t if bucle else t / du))
        L.append(al.hornear(B, nombre, dur, g, bucle, **k)); return L[-1]
    b0 = dict(y=-.004, **GUARDIA, **pin(y=0, p=0, c=0, e=0, m=0, n=0, g=0, a=16), **bo(4)); ge = lambda dur, claves, pasos=(), extra=None, base=b0: G(dur, vuelve(claves, b0, base), pasos, base, extra=extra)
    # quieto: respira por los costados, abre y cierra una pinza, y la cola se mece como si oliera
    def quieto(f):
        q = PI2 * f; p = dict(b0, y=-.004 + .005 * math.sin(q), panza=1.5 + 1.6 * math.sin(q - .6), guinada=1.4 * math.sin(q + 1)); ab = tic(f, (.14, .22, 16), (.30, .36, 12)); a2 = tic(f, (.60, .70, 18)); p.update(lad('l', a=16 + ab, p=2.5 * math.sin(q), y=2 * math.sin(q + .7), g=0, c=0, e=0, m=0, n=1.5 * math.sin(q + 2))); p.update(lad('r', a=14 + a2, p=2.5 * math.sin(q + 1.3), y=2 * math.sin(q + 2), g=0, c=0, e=0, m=0, n=1.5 * math.sin(q + 3))); p.update(bo(4 + 6 * max(0, math.sin(3 * q)), 0))
        for k_, a, b, x, z in (('l1', .40, .80, -.02, .05), ('r3', .46, .88, .02, -.05)): w = S(a, a + .05, f) - S(b, b + .05, f); al_ = math.exp(-((f - a - .025) / .02) ** 2) + math.exp(-((f - b - .025) / .02) ** 2); p.update({k_ + '_x': x * w, k_ + '_z': z * w, k_ + '_y': .055 * al_})
        return p
    h('quieto', 3.4, quieto, True, fps=20)
    # se limpia una pinza con la boca
    def limpia(t):
        u = S(.15, .55, t) * (1 - S(1.95, 2.35, t)); ra = math.sin(PI2 * (t - .5) / .42) * u; p = dict(b0, y=-.004 - .02 * u, cabeceo=2 * u); p.update(lad('r', y=mez(0, -26, u) + 2.5 * ra, p=mez(0, -6, u), c=mez(0, 78, u) + 9 * ra, e=mez(0, -4, u), m=mez(0, 46, u) - 8 * ra, n=mez(0, -4, u), g=0, a=mez(16, 4, u) + 7 * max(0, ra))); p.update(lad('l', y=6 * u, p=4 * u, c=0, e=0, m=0, n=0, g=0, a=16)); p.update(bo(4 + 12 * u * (.5 + .5 * math.sin(t * 19)), 6 * u)); return p
    h('quieto_2', 2.5, limpia, fps=24)
    # te sintió: baja el frente, abre las pinzas como una puerta y la cola se arma temblando
    ame = dict(y=.050, z=-.050, pecho=7, cabeceo=-3, panza=-3, **ARMADA, **pin(y=26, p=22, c=-10, e=8, m=6, n=-8, g=0, a=44), **bo(26, -8))
    def tiembla(a, b, k=2.6): return lambda p, t: [p.__setitem__(f'k{j}', p[f'k{j}'] + k * math.sin(PI2 * 13 * t + j) * S(a, a + .1, t) * (1 - S(b, b + .1, t))) for j in (4, 5, 6)] and None
    h('alerta', 1.0, ge(1.0, [(0, b0), (.12, dict(y=-.085, z=-.02, cabeceo=2, panza=4, **pin(y=-6, p=-6, c=8, a=2))), (.34, dict(ame, y=.070)), (.44, ame), (.52, lad('l', a=6)), (.58, lad('l', a=44)), (.62, lad('r', a=6)), (.68, lad('r', a=44)), (1.0, ame)], [('l1', .10, .24, .05, .03, .05), ('r1', .13, .27, -.05, .03, .05), ('l4', .08, .22, .05, -.05, .05), ('r4', .11, .25, -.05, -.05, .05)], tiembla(.4, .9)), peso=PESO)
    # las marchas
    def cu_anda(f): return dict(b0, x=.008 * o(f, .30), y=-.010 + .007 * o(f, .10, 2), cabeceo=.8 * o(f, .22, 2), alabeo=1.8 * o(f, .05), guinada=2.0 * o(f, .30), panza=1.5 + 2.0 * o(f, .30, 2), panza_y=-3.4 * o(f, .40), cola_y=2.4 * o(f, .55), **lad('l', y=3 * o(f, .1), p=3 + 2.5 * o(f, .2, 2), c=2 * o(f, .3), e=0, m=0, n=0, g=0, a=15 + 3 * o(f, .4)), **lad('r', y=-3 * o(f, .1), p=3 + 2.5 * o(f, .45, 2), c=-2 * o(f, .3), e=0, m=0, n=0, g=0, a=15 - 3 * o(f, .4)), **bo(5))
    A = al.Compas(.667, .54, al.tetrapodos(.045), .62, dict({q: .075 for q in PATAS}, l1=.105, r1=.105), cu_anda, dict(l1=(-.02, .02), r1=(.02, .02), l4=(-.02, .03), r4=(.02, .03)), pico=.36); h('caminar', A.dur, A, True, .6, zancada=A.largo * e, ev=A.pisadas(round(A.dur * 30) / 30, ar.PISA)); s_A = A
    CO = cola(156, 132, 100, 60, 18, -34)
    def cu_corre(f): return dict(b0, **CO, x=.010 * o(f, .28), y=-.040 + .012 * o(f, .12, 2), cabeceo=1.5 + 1.8 * o(f, .30, 2), alabeo=2.6 * o(f, .06), guinada=2.8 * o(f, .30), panza=5 + 3.4 * o(f, .40, 2), panza_y=-4.5 * o(f, .42), cola_y=3 * o(f, .6), **lad('l', y=-8 + 3 * o(f, .1), p=8 + 4 * o(f, .2, 2), c=14, e=0, m=8, n=0, g=0, a=24 + 5 * o(f, .4)), **lad('r', y=-8 - 3 * o(f, .1), p=8 + 4 * o(f, .45, 2), c=14, e=0, m=8, n=0, g=0, a=24 - 5 * o(f, .4)), **bo(14))
    R = al.Compas(.433, .74, al.tetrapodos(.035), .46, dict({q: .085 for q in PATAS}, l1=.120, r1=.120), cu_corre, dict(l1=(0, .05), r1=(0, .05), l4=(0, .06), r4=(0, .06)), pico=.33); h('correr', R.dur, R, True, .5, zancada=R.largo * e, ev=R.pisadas(round(R.dur * 30) / 30, ar.PISA))
    # acecha: de costado, con las pinzas en alto y la cola ya armada (rumbo 0: el motor lo gira)
    def cu_acecha(f): return dict(b0, **ARMADA, y=.012 + .007 * o(f, .1, 2), pecho=4, cabeceo=-2, alabeo=2 * o(f, .05), guinada=2 * o(f, .3), panza=2 + 2 * o(f, .3, 2), panza_y=-3 * o(f, .4), cola_y=5 * o(f, .5), **lad('l', y=22 + 4 * o(f, .1), p=20 + 4 * o(f, .25, 2), c=-6, e=6, m=6, n=-6, g=0, a=38 + 7 * o(f, .1, 2)), **lad('r', y=22 - 4 * o(f, .1), p=20 + 4 * o(f, .5, 2), c=-6, e=6, m=6, n=-6, g=0, a=38 + 7 * o(f, .6, 2)), **bo(18))
    X = al.Compas(.80, .46, al.tetrapodos(.05), .66, dict({q: .075 for q in PATAS}, l1=.11, r1=.11), cu_acecha, pico=.36); h('acechar', X.dur, X, True, .5, zancada=X.largo * e, ev=X.pisadas(round(X.dur * 30) / 30, ar.PISA))
    # pica: agacha, arma la cola, tiembla, y el latigazo por encima de la cabeza
    def pulso(p, t):      # (el temblor de antes)
        for j in (3, 4, 5, 6): p[f'k{j}'] += 2.4 * math.sin(PI2 * 15 * t + j) * S(.16, .24, t) * (1 - S(.33, .36, t))
    LUN = [('l1', .36, .46, .03, .15, .05), ('r1', .37, .47, -.03, .15, .05), ('l2', .35, .45, .02, .11, .05), ('r2', .36, .46, -.02, .11, .05), ('l1', .66, .80, 0, 0, .05), ('r1', .70, .84, 0, 0, .05), ('l2', .72, .86, 0, 0, .05), ('r2', .76, .90, 0, 0, .05)]
    h('atacar_1', .933, ge(.933, [(0, b0), (.12, dict(y=-.050, z=-.050, cabeceo=2, panza=6, **cola(158, 134, 104, 66, 24, -32), **pin(y=16, p=6, c=-6, a=30))), (.32, dict(y=-.075, z=-.115, cabeceo=5, panza=14, **ARMADA, **pin(y=34, p=10, c=-16, e=4, a=46), **bo(20))), (.36, dict(y=-.060, z=-.080)), (.44, dict(y=.040, z=.270, cabeceo=8, pecho=-4, panza=15, **PICA, **pin(y=44, p=-4, c=-20, e=0, a=40), **bo(26, -10))), (.50, dict(y=.030, z=.275, **PASA)), (.62, dict(y=.020, z=.190, panza=12, **cola(100, 72, 44, 16, -8, -40))), (.933, dict(b0))], LUN, pulso), .15, peso=dict(pl_p=PESO['pl_p'], pr_p=PESO['pr_p']), ev=dict(golpe=.450))
    # pinza: la derecha de afuera hacia adentro y cierra de golpe, y la izquierda la sigue
    h('atacar_2', .867, ge(.867, [(0, b0), (.14, dict(y=-.030, z=-.060, guinada=-16, alabeo=-3, cola_y=8, **lad('r', y=52, p=18, c=-26, e=4, m=-6, a=54), **lad('l', y=-6, p=2, c=10, a=8))), (.24, dict(z=-.070, **lad('r', y=58, p=20, c=-30, a=58))), (.33, dict(y=.0, z=.150, guinada=15, alabeo=3, cola_y=-10, **lad('r', y=-14, p=2, c=18, e=0, m=10, a=50), **lad('l', y=34, p=16, c=-14, a=46), **bo(20))), (.36, lad('r', a=2)), (.44, dict(z=.170, guinada=9, **lad('r', y=-10, c=24, a=2), **lad('l', y=42, p=16, c=-20, a=54))), (.55, dict(z=.190, guinada=-13, alabeo=-3, **lad('l', y=-12, p=0, c=18, m=10, a=46), **lad('r', y=10, p=6, c=6, a=10))), (.58, lad('l', a=2)), (.867, b0)], [('l1', .22, .33, .02, .10, .05), ('r1', .25, .36, -.02, .10, .05), ('l3', .24, .36, 0, .07, .05), ('r3', .27, .38, 0, .07, .05), ('l1', .62, .74, 0, 0, .05), ('r1', .66, .78, 0, 0, .05), ('l3', .68, .80, 0, 0, .04), ('r3', .71, .83, 0, 0, .04)]), .6, peso=dict(panza=PESO['panza']), ev=dict(golpe=.350, golpe_b=.570))
    # agarra con las dos y clava dos veces, corto
    h('atacar_3', 1.067, ge(1.067, [(0, b0), (.16, dict(y=-.050, z=-.080, panza=8, **ARMADA, **pin(y=46, p=12, c=-22, a=56), **bo(16))), (.27, dict(y=.010, z=.200, cabeceo=4, panza=14, **pin(y=-6, p=4, c=18, m=10, a=50))), (.30, pin(a=6)), (.36, dict(y=.030, z=.190, cabeceo=-2, **pin(y=-10, p=8, c=22, m=12, a=4), **ARMADA)), (.44, dict(z=.225, panza=15, cabeceo=6, **PICA)), (.56, dict(z=.180, panza=12, cabeceo=0, **cola(140, 116, 86, 48, 10, -34))), (.66, dict(z=.225, panza=15, cabeceo=6, **PICA)), (.74, dict(z=.190, **cola(92, 64, 36, 8, -14, -42), **pin(a=8))), (1.067, b0)], [('l1', .16, .27, .03, .15, .05), ('r1', .17, .28, -.03, .15, .05), ('l2', .18, .29, .02, .12, .05), ('r2', .19, .30, -.02, .12, .05), ('l3', .20, .31, 0, .08, .04), ('r3', .21, .32, 0, .08, .04), ('l1', .78, .90, 0, 0, .05), ('r1', .81, .93, 0, 0, .05), ('l2', .84, .96, 0, 0, .04), ('r2', .87, .99, 0, 0, .04), ('l3', .88, 1.0, 0, 0, .04), ('r3', .90, 1.02, 0, 0, .04)]), .15, peso=dict(), ev=dict(golpe=.450, golpe_2=.670))
    # embiste: baja la cabeza con las pinzas juntas como un ariete
    h('embestir', .80, ge(.80, [(0, b0), (.16, dict(y=-.070, z=-.120, cabeceo=5, panza=10, **cola(168, 150, 122, 82, 34, -30), **pin(y=-16, p=0, c=30, m=8, a=6))), (.26, dict(z=-.130)), (.38, dict(y=-.030, z=.260, cabeceo=3, panza=2, **cola(160, 146, 126, 96, 52, -10), **pin(y=-20, p=4, c=24, m=4, a=4))), (.46, dict(z=.240, y=-.010, cabeceo=-4, **pin(y=10, p=18, c=0, a=30))), (.80, b0)], [('l1', .24, .36, .02, .18, .06), ('r1', .26, .38, -.02, .18, .06), ('l2', .25, .37, .02, .15, .05), ('r2', .27, .39, -.02, .15, .05), ('l3', .28, .39, 0, .12, .05), ('r3', .29, .40, 0, .12, .05), ('l1', .52, .64, 0, 0, .05), ('r1', .55, .67, 0, 0, .05), ('l2', .58, .70, 0, 0, .05), ('r2', .61, .73, 0, 0, .05), ('l3', .63, .75, 0, 0, .04), ('r3', .65, .77, 0, 0, .04)]), .4, peso=PESO, ev=dict(golpe=.380))
    # come: las pinzas arrancan de a una y la boca muele
    def come(f): q = PI2 * f; a, b = max(0, math.sin(q)), max(0, -math.sin(q)); p = dict(b0, y=-.075 + .008 * math.sin(2 * q), z=.03, cabeceo=8 + 2 * math.sin(2 * q), panza=6, guinada=4 * math.sin(q), **{k_: v for k_, v in cola(150, 126, 96, 58, 16, -36).items()}); p.update(lad('l', y=-18 + 6 * a, p=-7 + 17 * a, c=30 + 26 * a, e=-3, m=18 + 16 * a, n=0, g=0, a=22 - 18 * S(.0, .3, a))); p.update(lad('r', y=-18 + 6 * b, p=-7 + 17 * b, c=30 + 26 * b, e=-3, m=18 + 16 * b, n=0, g=0, a=22 - 18 * S(.0, .3, b))); p.update(bo(14 + 12 * math.sin(5 * q), 5 * math.sin(4 * q))); return p
    h('comer', 1.8, come, True, .6, fps=20)
    # heridas
    h('herido_f', .367, ge(.367, [(0, b0), (.05, dict(z=-.095, y=.020, cabeceo=-9, pecho=6, guinada=7, **cola(158, 138, 116, 84, 44, -4), **pin(y=20, p=26, c=22, e=10, a=30), **bo(26, -10))), (.16, dict(z=-.100, y=-.055, cabeceo=1, **pin(y=8, p=8, c=10))), (.367, b0)], [('l1', .02, .12, .03, -.10, .05), ('r2', .03, .13, -.03, -.09, .05), ('l1', .22, .34, 0, 0, .03), ('r2', .23, .35, 0, 0, .03)]), .3); h('herido_b', .367, ge(.367, [(0, b0), (.05, dict(z=.090, y=-.040, cabeceo=7, panza=18, guinada=-8, **cola(120, 92, 66, 40, 16, -20), **pin(y=30, p=-6, c=-14, a=44), **bo(22, -8))), (.16, dict(z=.095, y=-.060, cabeceo=1, panza=-4)), (.367, b0)], [('r4', .02, .12, -.03, .10, .05), ('l3', .03, .13, .03, .09, .05), ('r4', .22, .34, 0, 0, .03), ('l3', .23, .35, 0, 0, .03)]), .3)
    def aturdido(f):
        q = PI2 * f; p = dict(b0, x=.030 * math.sin(q), z=.020 * math.cos(q), y=-.085 + .010 * math.cos(2 * q), alabeo=-7 * math.sin(q + .5), cabeceo=4 * math.cos(q + .3), guinada=4 * math.sin(q - .6), panza=-5 + 4 * math.sin(q - 1), panza_y=8 * math.sin(q - 1.2)); p.update(cola(150 + 6 * math.sin(q), 134, 118 + 10 * math.sin(q + 1), 100, 84 + 16 * math.sin(q + 2), 60)); p.update({f'w{j}': 9 * math.sin(q - j * .5) for j in range(1, 7)}); p.update(lad('l', y=14, p=-5 + 4 * math.sin(q), c=-4, e=-3, m=0, n=-6, g=8, a=26 + 8 * math.sin(2 * q))); p.update(lad('r', y=14, p=-5 + 4 * math.sin(q + 1.6), c=-4, e=-3, m=0, n=-6, g=-8, a=26 + 8 * math.sin(2 * q + 2)))
        for j, k_ in enumerate(PATAS): sg = 1 if k_[0] == 'l' else -1; p[k_ + '_x'] = sg * .05; p[k_ + '_y'] = .035 * max(0, math.sin(2 * q + j * 2.3)) ** 3; p[k_ + '_p'] = 5 * math.sin(3 * q + j)
        return p
    h('aturdido', 1.6, aturdido, True, 0, fps=20)
    # sale de la arena: primero el aguijón, quieto, como una flor; después las pinzas, y al final se saca el cuerpo de un tirón
    def saca(p, t):
        p['hondo'] = 1
        for k_, a, b in (('l1', .50, .66), ('r1', .55, .71), ('l2', .58, .74), ('r2', .62, .78), ('l3', .68, .82), ('r3', .72, .86), ('l4', .78, .92), ('r4', .82, .96)):
            w = S(a, b, t); sg = 1 if k_[0] == 'l' else -1; z0 = M.pie[int(k_[1])] / e; al_ = math.sin(math.pi * w) ** .8; p[k_ + '_x'] = p.get(k_ + '_x', 0) - sg * z0[0] * .50 * (1 - w); p[k_ + '_z'] = p.get(k_ + '_z', 0) - z0[2] * .45 * (1 - w); p[k_ + '_y'] = p.get(k_ + '_y', 0) - 1.00 * (1 - w) ** 1.5 + .30 * al_
    PARADA = cola(96, 92, 88, 80, 62, 20); h('surgir', 1.333, ge(1.333, [(0, dict(b0, y=-M.fondo, cabeceo=-14, panza=0, **PARADA, **pin(y=-30, p=40, c=40, m=10, a=4))), (.22, dict(y=-M.fondo * .65, cabeceo=-14)), (.40, dict(y=-M.fondo * .59, cabeceo=-14, **cola(100, 96, 88, 72, 44, -4))), (.56, dict(y=-.70, cabeceo=-24, pecho=8, guinada=-8, **pin(y=-8, p=52, c=20, m=6, a=46), **bo(24, -8))), (.74, dict(y=-.30, cabeceo=-18, guinada=7, panza=-10, **cola(128, 104, 78, 46, 12, -34), **pin(y=26, p=30, c=-6, a=40))), (.92, dict(y=.060, cabeceo=2, guinada=0, pecho=0, panza=10, **ARMADA, **pin(y=24, p=6, c=-10, a=30))), (1.05, dict(y=-.060, panza=2)), (1.333, b0)], extra=saca), .3, peso=dict(panza=(3.6, .3)), ev=dict(asoma=.10, sale=.86))
    muertes(h, b0, ge)
    menos = ()      # (lo que se salta de acá es lo que trae `mas`)
    if mas: mas(h, b0, ge, tiembla, PESO)
    sin_tirones(E, L); return L, B, dict(caminar=s_A, correr=R, acechar=X)
def sin_tirones(E, L):
    """La pata que en un solo cuadro salta de un lado al otro (la rodilla que cambia de lado al salir de la arena o al soltarse) pasa de a poco: el salto se reparte entre los cuadros de al lado."""
    for k in L:
        if k['bucle']: continue
        q = np.array(k['q'], float); F = len(q)
        for f in range(1, F): q[f] *= np.where((q[f] * q[f - 1]).sum(-1, keepdims=True) < 0, -1, 1)
        for pa in PATAS:
            b = [i for i, n in enumerate(E.n) if n.startswith(f'pata_{pa}_')]
            for _ in range(4):
                d = np.degrees(2 * np.arccos(np.clip(np.abs((q[1:, b] * q[:-1, b]).sum(-1)), 0, 1))); v = np.pad(d, ((1, 1), (0, 0)), mode='edge'); pico = d - np.maximum(v[:-2], v[2:]); t = int(pico.max(1).argmax())
                if pico.max() < 20: break
                q0 = q[:, b].copy()
                for f in range(max(1, t - 4), min(F - 1, t + 6)): w = np.exp(-((np.arange(F) - f) / 2.0) ** 2); m = np.einsum('f,fbk->bk', w, q0); m /= np.linalg.norm(m, axis=-1, keepdims=True); g = .5 + .5 * math.cos(math.pi * min(1, abs(f - t - .5) / 5.5)); x = q0[f] * (1 - g) + m * g; q[f, b] = x / np.linalg.norm(x, axis=-1, keepdims=True)
        k['q'] = q
def muertes(h, b0, ge):
    """La cola se le cae de lado y las patas se cierran solas."""
    sue = lambda a, b, d, e, w=0.0: {k + '_' + n: v for k in PATAS for n, v in dict(s=1, a=a, b=b, d=d, e=e, w=w * (1 if k[1] in '12' else -1)).items()}; b1 = dict(b0, **todas(s=0, w=0, a=34, b=70, d=30, e=10), **{f'w{j}': 0 for j in range(1, 7)})
    def cierra(t0):
        def f(p, t):
            for j, k in enumerate(PATAS): r = ((j * 5) % 8) / 8; u = S(t0 + .35 * r, t0 + .75 + .35 * r, t); te = sum(math.exp(-((t - c) / .035) ** 2) for c in (t0 - .08 + .13 * r, t0 + .40 + .2 * r)); p[k + '_a'] += 22 * u + 9 * te; p[k + '_b'] += 66 * u - 30 * te; p[k + '_d'] += 26 * u; p[k + '_e'] += 24 * u
        return f
    # se clava a sí mismo en el lomo, se le aflojan las patas y la cola cae de costado
    h('morir_1', 1.7, ma.Gesto(1.7, [(0, b1), (.08, dict(z=-.08, y=.030, cabeceo=-10, pecho=8, **ARMADA, **pin(y=34, p=34, c=-10, a=52), **bo(30, -12))), (.24, dict(y=-.02, z=-.10, guinada=10, cabeceo=2, **cola(146, 104, 58, 6, -50, -96))), (.36, dict(y=-.150, alabeo=5, **cola(150, 112, 70, 20, -36, -84), **pin(y=30, p=2, c=-6, a=34), **sue(14, 44, 26, 10, 4))), (.52, dict(y=-.215, alabeo=7, cabeceo=1, **cola(166, 150, 124, 92, 60, 26), w1=16, w2=14, **pin(y=30, p=-5, c=-4, e=-2, n=-2, a=20))), (.80, dict(y=-.225, w1=34, w2=34, w3=26, w4=16, w5=10, w6=6, **cola(184, 180, 172, 160, 150, 140), **pin(y=26, p=-8, c=6, e=-2, a=12))), (.92, dict(y=-.220, w1=38, w2=36, **cola(188, 186, 180, 176, 170, 160))), (1.7, dict(y=-.228, alabeo=8, guinada=12, w1=37, w2=37, w3=28, w4=20, w5=14, w6=10, **cola(187, 186, 182, 178, 174, 166), **pin(y=24, p=-9, c=10, e=-2, a=6), **bo(6, 0), **sue(20, 58, 30, 12, 2)))], [], b1, extra=cierra(.56)), 0, fps=24)
    # se vuelca panza arriba y queda con la cola estirada
    h('morir_2', 1.7, ma.Gesto(1.7, [(0, b1), (.07, dict(z=-.09, y=.040, cabeceo=-16, pecho=8, **sue(42, 56, 20, 0, 6), **pin(y=30, p=40, c=-10, a=54), **bo(30, -12), **cola(160, 146, 122, 92, 60, 20))), (.26, dict(y=.440, z=-.14, cabeceo=-10, alabeo=92, **pin(y=-6, p=6, c=46, a=30), **sue(50, 78, 26, 6, 10), **cola(178, 176, 172, 164, 152, 136))), (.44, dict(y=-.150, z=-.17, cabeceo=-2, alabeo=170, **cola(186, 188, 188, 186, 182, 176), **sue(34, 36, 20, 4, 8))), (.52, dict(y=-.245, alabeo=184, **cola(186, 187, 186, 184, 181, 176))), (.62, dict(y=-.215, alabeo=176)), (.72, dict(y=-.245, alabeo=181, **sue(38, 50, 22, 6, 4), **pin(y=26, p=-4, c=6, a=30))), (1.7, dict(y=-.245, z=-.175, alabeo=180, cabeceo=0, **cola(185, 186, 184, 182, 180, 176), **sue(36, 58, 26, 10, 0), **pin(y=20, p=-6, c=24, a=8), **bo(4, 0)))], [], b1, extra=cierra(.70)), 0, fps=24)

# ------------------------------------------------------------------ la ficha
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=1.5, nota='Dos metros de la cola a las pinzas, 1,38 m con la cola en guardia. El aguijón alumbra apenas: de noche o en la cueva se ve venir. La jefa es otro cuerpo: caparazon_de_reina.', cortes=False, notaCortes='al morir corre morir_1 o morir_2 entero',
        variantes=[dict(n='dunas', grupos=[1], peso=6), dict(n='caravana', grupos=[1, 5], peso=2, talla=1.05, nota='arrastra un toldo a rayas con su campanilla enredado en la cola'), dict(n='madre', grupos=[1, 3], peso=0, talla=1.24, nota='campeones y únicos: lleva las crías blancas encima, y caminan')], eligeVariante='al azar por peso; la madre si es campeón o único',
        cadenas=[dict(huesos=[f'cola_{i}' for i in range(1, 7)], rigidez=1500, peso=.25, viento=.02, freno=.42), dict(huesos=[f'tela_toldo_{i}' for i in range(1, TOLDO[1] + 1)], rigidez=20, peso=.7, viento=.9, freno=.4, grupo=[5])], luces=dict(), mira=dict(huesos=dict(pinza_l_1=.12, pinza_r_1=.12), giroMax=26, alzaMax=10),
        acciones=dict(quieto=ac('quieto', .18, nota='la cola se mece: empezarlo en otro momento en cada uno'), espera=[ac('quieto_2', .2, cada=[7, 16], nota='se limpia una pinza con la boca')], alerta=ac('alerta', .07, nota='abre las pinzas y arma la cola'), atacar=[ac('atacar_1', .06, prob=3, nota='el aguijón por encima de la cabeza'), ac('atacar_2', .06, prob=2, nota='pinza derecha y pinza izquierda'), ac('atacar_3', .06, prob=1, nota='agarra con las dos y clava dos veces')], embestir=ac('embestir', .06), comer=ac('comer', .3), surgir=ac('surgir', 0, nota='sale de la arena, primero el aguijón (asoma 0,10 s, sale 0,86 s)'), herido=dict(frente=ac('herido_f', .03), espalda=ac('herido_b', .03)), aturdido=ac('aturdido', .12), morir=[ac('morir_1', .05, queda=True, nota='se clava a sí mismo y la cola cae de costado'), ac('morir_2', .05, queda=True, nota='se vuelca')]),
        marchas=[dict(clip='acechar', zancada=z('acechar'), natural=v('acechar'), hasta=1.9, nota='con la cola armada'), dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=2.6), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=2.6)], mezclaMarchas=.12)
HUESOS = ['pelvis', 'lomo_2', 'boca_l', 'panza_1', 'panza_2'] + [f'cola_{i}' for i in range(1, 7)] + [f'pinza_{l}_{i}' for l in 'lr' for i in (1, 2, 3, 4)] + [f'pata_{k}_{j}' for k in PATAS for j in (1, 2, 3, 4)]
CLIPS = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'acechar', 'atacar_1', 'atacar_2', 'atacar_3', 'embestir', 'comer', 'surgir', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2']
def exportar(E, L): K, B, _ = clips(E, Med(**MIA)); return sb.entrega(ID, ALTO, E, L, K, ficha(E, {k['n']: k for k in K}), HUESOS, CLIPS, tope=1000)
def mirar(q, E, L, M, variantes, pre, luz='desierto', alto=.62, ppm=330, lejos=1.0):
    P = cb.juntar(L); sb.cuenta(L, variantes); n = list(variantes)
    if q == 'ver': I = [cb.foto(P, az, el, ppm * lejos, (640, 560), (0, alto, .10), 2, lu, grupos=variantes[g]) for g, az, el, lu in ((n[0], 35, 22, luz), (n[0], 90, 10, luz), (n[min(1, len(n) - 1)], 150, 28, luz), (n[-1], 205, 40, luz), (n[-1], 0, 62, luz), (n[0], 40, 20, 'cueva'))]; cb.guardar(cb.pegar(I, 3), cb.TMP + f'/{pre}_ver.png')
    if q in ('ver', 'rumbos'): cb.guardar(np.concatenate([sb.rumbos(P, variantes[g], l, tam=(int(132 * M.k), int(100 * M.k)), centro=(0, alto * .8, .1)) for g, l in ((n[0], 'desierto'), (n[-1], 'desierto'), (n[0], 'cueva'))]), cb.TMP + f'/{pre}_rumbos.png', 2 if M.k < 1.5 else 1)
def ver_clips(E, L, M, K, B, marchas, cuales, grupos, pre, az=50, el=22, ppm=92, tam=(250, 190), n=9, luz='desierto'):
    P = cb.juntar(L); K = {k['n']: k for k in K}; cu = [c for c in cuales.split(',') if c in K] or list(K)
    for c in cu:
        if c in marchas: X = marchas[c]; X = al.Compas(K[c]['dur'], X.largo * M.k, X.fases, X.apoyo, X.alto, desde=X.desde); print('  resbala', c, al.patina(E, K[c], B, X))
    sb.hundidos(E, P, {c: K[c] for c in cu}, grupos, -.02 * M.k, ('surgir',)); sb.hojas(P, E, K, cu, cb.TMP + f'/{pre}_clips.png', grupos, az, el, ppm / M.k, tam, (0, .55 * M.k, .08 * M.k), n, luz); print({c: (round(k['dur'], 2), len(k['q'])) for c, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'exportar') and 'misma' not in sys.argv: E, L = malla(); sb.guarda_pasta(ruta, E, L)
    elif q != 'comprobar': E, L = sb.saca_pasta(ruta)
    if q in ('ver', 'rumbos'): mirar(q, E, L, Med(**MIA), VARIANTES, 'esc'); print(len(E), 'huesos')
    if q == 'clips': K, B, X = clips(E, Med(**MIA)); ver_clips(E, L, Med(**MIA), K, B, X, sys.argv[2], [1], 'esc', *(float(a) for a in sys.argv[3:5]))
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS) else 1)
