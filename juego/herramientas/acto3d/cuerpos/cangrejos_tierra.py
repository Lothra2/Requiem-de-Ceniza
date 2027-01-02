"""El mismo ermitaño de la cripta (`cangrejo_cripta.py`: sus huesos, sus patas, su pelea), con la tumba de otro pueblo a la espalda (2 ene 2027).
    tinaja   Yhuantl (acto 3): una tinaja funeraria de barro con la cara del que va adentro, los ojos entrecerrados y los bracitos cruzados sobre la panza. Le rompió el asiento y sale por ahí. Escondido es una tinaja más, parada en el piso, y cada
             tanto se le asoman dos ojos por la boca. Tres pinturas, dos de laca con hilo de oro en las rajas (las del Palacio) y la señora de las velas (el campeón). Él es el cangrejo azul del manglar.
    momia    Sahrim (acto 2): media caja de momia de madera pintada, con la cara dorada de la tapa mirando por encima de sus ojos, los brazos cruzados y el renglón del nombre raspado a gubia. Le cuelgan vendas que se arrastran.
    $PY cangrejos_tierra.py <tinaja|momia> ver | cerca | clips <nombres> [lado] [alto] | exportar | comprobar      ('misma' no la vuelve a esculpir)
"""
import sys, math, pickle, numpy as np
import cangrejo_cripta as cc, comun_bestias as cb, comun_alimanas as al, marchas as ma
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; H_ = hexa

def raya(E, L, b, pts, ancho, color, mat=(.95, 0, 0, 0), grupo=0, mapa=None, alza=.0035, puntas=(.5, 1, .35), nombre='raya', hueso='piedra', f=None):
    """Una raya pegada a la piel del barro (una grieta, el filo de un párpado, un hilo de oro): nítida aunque la malla sea gruesa."""
    X = np.asarray(pts, float)
    for _ in range(9): X = X - b.n(X) * np.clip(b.d(X), -.05, .05)[:, None]
    n = b.n(X); t = uni(np.gradient(X, axis=0)); l_ = uni(np.cross(t, n)); m = len(X); w = ancho * np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(puntas)), puntas); V = np.stack([X - l_ * w[:, None] / 2, X + l_ * w[:, None] / 2], 1).reshape(-1, 3) + np.repeat(n, 2, 0) * alza; N = np.repeat(n, 2, 0)
    T = np.array([q for i in range(m - 1) for q in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32); mal = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1) < 0; T[mal] = T[mal][:, ::-1]
    return cc.pone(E, L, V, N, T, tono(len(V), color) if f is None else f(V), mat, hueso, T, grupo=grupo, nombre=nombre, mapa=mapa)
# ------------------------------------------------------------------ la tinaja (parada en su sitio: y para arriba desde el asiento, la cara hacia z)
class Tinaja:
    ID = 'cangrejo_tinaja'; ALTO = 1.45; TIL = -17.0; C0 = v3(0, .43, 0); OB = v3(0, .872, -.235); PISA = .436
    VELAS = [((-.268, .884, .055), .085, 2), ((.262, .884, -.060), .060, 5), ((.235, .884, .130), .105, 8)]
    VARIANTES = {'grana': [1], 'hollin': [2], 'cal': [3], 'laca': [4], 'senora': [6]}
AZUL = dict(cascara='#1d2230', alta='#435061', cresta='#b9a888', hondo='#0e1119', coyuntura='#b5805a', panza='#94897a', punta='#17140f')
BA = {k: H_(v) for k, v in dict(barro='#a4643c', claro='#c48a5c', hondo='#4d2b1c', humo='#3f2d25', lodo='#87715a', lodo2='#55453a', grana='#8a2a1d', negro='#221c1b', cal='#d8ccb0', laca='#741812', tinta='#1a1216', oro='#d6a040', raiz='#4f3b2a', raiz2='#86704a', verde='#4a9a76', musgo='#55653a', llama='#ffb54a', cera='#4b3a2c').items()}
PERFIL = np.array([(0, .212), (.05, .246), (.14, .330), (.25, .394), (.36, .414), (.46, .398), (.54, .350), (.61, .293), (.68, .258), (.74, .250), (.795, .254), (.835, .276), (.862, .304)])
radio = lambda y: np.interp(y, PERFIL[:, 0], PERFIL[:, 1]); CHUECA = lambda a, y: 1 + .022 * np.sin(a + 1.1 + 2 * y) + .014 * np.sin(2 * a + 5 * y)
piel_ = lambda a, y, sale=0.0: np.stack([(radio(y) * CHUECA(a, y) + sale) * np.sin(a), np.asarray(y, float), (radio(y) * CHUECA(a, y) * .985 + sale) * np.cos(a)], -1)
def normal_(a, y): e = 1e-3; return uni(np.cross(piel_(a + e, y) - piel_(a - e, y), piel_(a, np.minimum(y + e, .861)) - piel_(a, y - e)) * -1)
# las fajas de cada una, de abajo para arriba: (de, a, color) o (de, a, los dientes, el fondo, cuántos)
FAJAS = {1: ((0, .115, 'barro'), (.115, .150, 'cal'), (.150, .295, 'negro', 'grana', 11), (.295, .455, 'grana'), (.455, .490, 'cal'), (.490, .800, 'barro'), (.800, .862, 'grana')), 2: ((0, .09, 'barro'), (.09, .165, 'negro'), (.165, .245, 'cal'), (.245, .325, 'negro'), (.325, .405, 'cal'), (.405, .485, 'negro'), (.485, .785, 'barro'), (.785, .862, 'negro')),
    3: ((0, .135, 'barro'), (.135, .175, 'negro'), (.175, .455, 'cal'), (.455, .490, 'negro'), (.490, .862, 'cal')), 4: ((0, .135, 'tinta'), (.135, .160, 'oro'), (.160, .390, 'tinta', 'laca', 8), (.390, .415, 'oro'), (.415, .775, 'laca'), (.775, .800, 'oro'), (.800, .862, 'tinta')), 5: ((0, .135, 'laca'), (.135, .160, 'oro'), (.160, .390, 'laca', 'tinta', 8), (.390, .415, 'oro'), (.415, .775, 'tinta'), (.775, .800, 'oro'), (.800, .862, 'laca')),
    6: ((0, .105, 'barro'), (.105, .140, 'negro'), (.140, .275, 'cal'), (.275, .300, 'negro'), (.300, .455, 'grana', 'cal', 9), (.455, .490, 'negro'), (.490, .862, 'cal'))}
CARAS = {1: dict(cara='cal', venda='negro', boca='grana', brazo='cal', oreja='grana', parpado='cal'), 2: dict(cara='grana', rayas=.100, rc='cal', boca='negro', brazo='grana', oreja='cal', parpado='cal'), 3: dict(cara='cal', rayas=.078, rc='negro', frente='negro', boca='grana', brazo='negro', oreja='grana', parpado='negro'),
    4: dict(cara='laca', venda='tinta', boca='tinta', brazo='tinta', oreja='oro', parpado='oro'), 5: dict(cara='tinta', venda='laca', boca='oro', brazo='laca', oreja='oro', parpado='oro'), 6: dict(cara='cal', venda='negro', boca='grana', menton='grana', brazo='grana', oreja='oro', parpado='cal')}
KARA = 1.27; CARA_O = v3(0, .650, .150)
def mascara(b):
    """La cara en relieve: ancha, mansa, con los párpados gordos casi cerrados."""
    b.entra(rx(gr(7)), CARA_O, KARA); b.huevo((0, 0, .030), (.158, .172, .108), k=.03); b.huevo((0, -.085, .066), (.104, .072, .070), k=.03)
    b.tubo([(.018, .074, .130), (.060, .090, .118), (.112, .064, .080)], (.014, .016, .010), k=.014, par=True); b.hueso((0, .074, .128), (0, -.008, .162), .014, .027, k=.014); b.huevo((.022, -.014, .146), (.015, .013, .015), k=.008, par=True)
    b.huevo((.064, .032, .112), (.041, .027, .024), k=.010, par=True); b.huevo((.084, -.030, .090), (.040, .040, .030), k=.025, par=True); b.tubo([(-.050, -.066, .134), (0, -.060, .144), (.050, -.066, .134)], (.013, .015, .013), k=.008); b.tubo([(-.040, -.084, .132), (0, -.088, .140), (.040, -.084, .132)], (.012, .015, .012), k=.008)
    b.caja((0, 0, -.16), (.4, .4, .15), .01, k=.004, op='-'); b.sale(); b.hueso((0, .30, 0), (0, 1.1, 0), .236, .236, k=.004, op='-')
en_cara = lambda p: CARA_O + rx(gr(7)).T @ (v3(p) * KARA)
def entero(b): b.huevo((0, .345, 0), (.412, .325, .402), k=.03); mascara(b)
RAJAS = ([(.55, .15), (.66, .25), (.60, .34), (.76, .43), (.72, .52), (.90, .60), (.94, .69), (1.10, .78), (1.12, .85)], [(.76, .43), (.96, .41), (1.10, .35), (1.30, .36)], [(-.62, .12), (-.80, .22), (-.74, .31), (-.95, .40), (-1.02, .50), (-1.25, .56)], [(-.95, .40), (-1.16, .36), (-1.34, .28)], [(2.3, .10), (2.45, .22), (2.28, .34), (2.52, .46), (2.44, .58), (2.62, .70), (2.55, .84)], [(2.52, .46), (2.84, .44), (3.05, .36), (3.34, .38)])      # (ángulo, altura)
ROTO = lambda a, g: -.02 + .205 * np.clip(1 - (np.abs(a + .06) / .90) ** 2.2, 0, 1) + .034 * np.sin(a * 9.3 + g * 2.1) * (np.abs(a) < 1.1) + .030 * np.clip(np.sin(a * 5 + g) - .45, 0, 1)      # hasta qué altura le falta el asiento
BOQUETE = lambda a, y, g: y < ROTO(a, g)
def sucio(c, a, y, V, N, g, laca):
    """Lo que le hizo la tierra: la nube de humo del horno, la pintura que se saltó, el lodo seco de la falda y el verdín de arriba."""
    n1, n2, n3 = ru(V, 5, 3, 1 + g), ru(V, 15, 2, 4 + g), ru(V, 46, 2, 9); c = c * (1 + .16 * n1 + .10 * n3)[:, None]; c = capa(c, BA['barro'] if not laca else BA['hondo'], (.85 if not laca else .55) * sua(.14, .30, n2 + .35 * n1 + .22 * sua(.30, .06, y))); c = capa(c, BA['humo'], .50 * sua(.16, .40, ru(V, 3.4, 2, 50 + g)))
    c = capa(c, mez(tono(len(V), BA['lodo2']), BA['lodo'], sua(-.2, .4, n3 + n2)[:, None]), sua(.150, .03, y + .12 * n1 + .05 * n2) * (.9 if not laca else .6)); c = capa(c, BA['musgo'], .55 * sua(.18, .34, ru(V, 7, 2, 90 + g)) * sua(.1, .6, N[:, 1]) * (not laca)); return np.clip(c, 0, 1)
def cuenco(E, L, g, mapa):
    """El cuerpo de la tinaja por fajas: cada color tiene su borde limpio, y el barro se ve donde se saltó."""
    laca = g in (4, 5); mat = lambda q: (.30, 0, .05, 0) if laca and q != 'oro' else (.26, .9, 0, .01) if q == 'oro' else (.84, 0, 0, 0); G = 20
    def cinta(ys, col, ang=None, sale=0.0, recorta=True, toca=None):
        ys = np.asarray(ys, float); A = np.linspace(-math.pi, math.pi, G + 1) if ang is None else ang; m, n = len(ys), len(A); aa, yy = (q.ravel() for q in np.meshgrid(A, ys)); V = piel_(aa, yy, sale); N = normal_(aa, yy); ix = lambda i, j: i * n + j
        def caras(I, J): return np.array([t for i0, i1 in zip(I[:-1], I[1:]) for j0, j1 in zip(J[:-1], J[1:]) for t in ((ix(i0, j0), ix(i0, j1), ix(i1, j1)), (ix(i0, j0), ix(i1, j1), ix(i1, j0)))], np.int32)
        T1, T2 = caras(range(m), range(n)), caras([0, m - 1], list(range(0, n, 2)) if (n - 1) % 2 == 0 else range(n)); corte = []
        if recorta and ys[0] < .24:
            gg = yy - ROTO(aa, g); T2 = T2[gg[T2].mean(1) > 0]; V0, A0, Y0, O, nue = V, aa, yy, [], {}
            def en(i, j):
                k = (min(i, j), max(i, j))
                if k not in nue: u = gg[i] / (gg[i] - gg[j]); nue[k] = (len(V0) + len(nue), aa[i] + (aa[j] - aa[i]) * u, yy[i] + (yy[j] - yy[i]) * u)
                return nue[k][0]
            for t in T1:
                b_ = gg[t] > 0
                if b_.all(): O.append(tuple(t)); continue
                if not b_.any(): continue
                q = []; c2 = []
                for i, j in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                    if gg[i] > 0: q.append(i)
                    if (gg[i] > 0) != (gg[j] > 0): e = en(i, j); q.append(e); c2.append(e)
                O += [(q[0], q[k], q[k + 1]) for k in range(1, len(q) - 1)]; corte.append(tuple(c2))
            X = np.array([q[1:] for q in nue.values()]).reshape(-1, 2); aa, yy = np.r_[aa, X[:, 0]], np.r_[yy, X[:, 1]]; V = piel_(aa, yy, sale); N = normal_(aa, yy); T1 = np.array(O, np.int32).reshape(-1, 3)
        c = sucio(tono(len(V), BA[col]), aa, yy, V, N, g, laca); cc.pone(E, L, V, N, T1, c, mat(col), 'piedra', T2, grupo=g, nombre='barro', mapa=mapa)
        if corte: Q = np.array([[V[i], V[j], V[j] - N[j] * .026, V[i] - N[i] * .026] for i, j in corte]).reshape(-1, 3); T = np.array([t for k in range(len(corte)) for t in ((4 * k, 4 * k + 1, 4 * k + 2), (4 * k, 4 * k + 2, 4 * k + 3))], np.int32); cc.pone(E, L, Q, cb.normales_malla(Q, T), T, tono(len(Q), BA['barro'] * .62), (.95, 0, 0, 0), 'piedra', T[:0], grupo=g, nombre='canto', mapa=mapa)
    for q in FAJAS[g]:
        y0, y1 = q[:2]; m = max(2, int(math.ceil((y1 - y0) / .095)) + 1)
        if len(q) == 3: cinta(np.linspace(y0, y1, m), q[2]); continue
        cinta(np.linspace(y0, y1, m), q[3]); n = q[4]      # los dientes, encima del fondo
        V, N, T = [], [], []
        for k in range(n):
            a0 = PI2 * (k + .5) / n - math.pi; w = math.pi / n * .96; y01 = (y0 + y1) / 2
            if BOQUETE(np.array([a0]), np.array([y0 + .03]), g)[0]: continue
            o = len(V) * 1; aa = np.array([a0 - w, a0, a0 + w, a0 + w * .5, a0, a0 - w * .5]); yy = np.array([y0, y0, y0, y01, y1 - .008, y01]); V.extend(piel_(aa, yy, .0055)); N.extend(normal_(aa, yy)); T += [(o, o + 1, o + 5), (o + 1, o + 3, o + 5), (o + 1, o + 2, o + 3), (o + 5, o + 3, o + 4)]
        V, N, T = np.array(V), np.array(N), np.array(T, np.int32); cc.pone(E, L, V, N, T, sucio(tono(len(V), BA[q[2]]), 0 * V[:, 0], V[:, 1], V, N, g, laca), mat(q[2]), 'piedra', T, grupo=g, nombre='dientes', mapa=mapa)
    # la boca vuelta con su grueso, y lo oscuro de adentro
    col = FAJAS[g][-1][2]; A = np.linspace(-math.pi, math.pi, G + 1); mella = lambda a: .020 * (np.sin(a * 3 + g * 1.7) > .82) + .012 * (np.sin(a * 5 - g) > .9); F = [(.862, 0.0, col), (.880, -.020, col), (.866, -.050, 'barro'), (.790, -.046, 'hondo'), (.600, -.060, 'tinta')]; V, N, K = [], [], []
    for i, (y, s, k) in enumerate(F): yy = np.full(G + 1, min(y, .862)); P = piel_(A, yy, s); P[:, 1] = y - mella(A) * (i < 3); V.append(P); N.append(uni(normal_(A, yy) * (1, .55, -.3, -1, -1)[i] + UP * (.3, 1, 1, .1, .1)[i])); K.append(tono(G + 1, BA[k] * (.35 if k == 'tinta' else 1)))
    V, N, K = (np.concatenate(q) for q in (V, N, K)); n = G + 1; T = lambda J: np.array([t for i in range(len(F) - 1) for j0, j1 in zip(J[:-1], J[1:]) for t in ((i * n + j0, i * n + j1, i * n + n + j1), (i * n + j0, i * n + n + j1, i * n + n + j0))], np.int32); cc.pone(E, L, V, N, T(range(n)), np.where((V[:, 1] > .79)[:, None], sucio(K, A, V[:, 1], V, N, g, laca), K), mat(col), 'piedra', T(range(0, n, 2)), grupo=g, nombre='boca', mapa=mapa)
    V = np.concatenate([[v3(0, .56, 0)], piel_(A, np.full(n, .60), -.060)]); T = np.array([(0, j, j + 1) for j in range(1, n)], np.int32); cc.pone(E, L, V, np.tile(UP, (len(V), 1)), T, BA['tinta'] * .22, (.95, 0, 0, 0), 'piedra', T[::1], grupo=g, nombre='boca', mapa=mapa)
def brazos(E, L, g, mapa):
    """Los bracitos cruzados sobre la panza, con sus dedos."""
    q = CARAS[g]; laca = g in (4, 5); mat = (.32, 0, .05, 0) if laca else (.82, 0, 0, 0)
    for s, P in ((-1, [(-.98, .555), (-1.10, .470), (-.90, .385), (-.52, .342), (-.14, .345), (.10, .352)]), (1, [(.98, .555), (1.10, .480), (.90, .420), (.52, .408), (.14, .424), (-.10, .434)])):
        P = np.array(P); Q = cb.curva(piel_(P[:, 0], P[:, 1], np.array([-.050, .006, .014, .014, .014, .014])), 7); V, N, T, T2, ix, an = al.manga(Q, [.040, .048, .043, .038, .034, .030, .026], 5, None, [0, 2, 4, 6], 2); c = sucio(tono(len(V), BA[q['brazo']]), 0 * ix, V[:, 1] + .2, V, N, g + 3, laca); c = np.where((ix == 5)[:, None], BA['cal' if q['brazo'] != 'cal' else 'negro'] if not laca else BA['oro'], c); cc.pone(E, L, V, N, T, c, mat, 'piedra', T2, grupo=g, nombre='brazo', mapa=mapa)
        h = Q[-1]; u = uni(Q[-1] - Q[-2]); nn = uni(normal_(np.array([P[-1, 0]]), np.array([P[-1, 1]]))[0]); u = uni(u - nn * (u @ nn)); l_ = np.cross(nn, u); V, N, T = cb.esfera(3, 5); R = np.stack([l_, nn, u]); X = (V * [.036, .020, .040]) @ R + h + u * .020 + nn * .006; cc.pone(E, L, X, uni((N / [.036, .020, .040]) @ R), T, sucio(tono(len(X), BA[q['brazo']]), 0 * X[:, 0], X[:, 1] + .2, X, N, g + 3, laca), mat, 'piedra', cb.colapsa(X, N, T, 12), grupo=g, nombre='brazo', mapa=mapa)
        for j in range(3): o = h + u * .046 + l_ * (.0235 * (j - 1)) + nn * .006; V, N, T = cb.cono(o, o + u * (.048 - .008 * abs(j - 1)) - nn * .004, .0125, 3, .55); cc.pone(E, L, V, N, T, BA[q['brazo']] * (.92 + .06 * (j % 2)), mat, 'piedra', T[::2] if j % 2 else T[:0], grupo=g, nombre='brazo', mapa=mapa)
def tinaja(E, L):
    T = Tinaja; RB = rx(gr(T.TIL)); ma_ = (RB, T.OB - RB @ T.C0); d = np.random.default_rng(12)
    for p in L:      # (el cangrejo sale del lodo: seco encima, y mate)
        if p.nombre in ('cascara', 'pata'): n = ru(p.V, 9, 3, 21); p.col = np.clip(capa(p.col, BA['lodo'], .62 * sua(.02, .30, n + .22 * p.N[:, 1] - .05) * (p.V[:, 1] > .03)), 0, 1); p.mat[:, 0] = np.clip(p.mat[:, 0] + .10 + .30 * sua(.02, .30, n), 0, 1)
    def pinta_cara(g):
        q = CARAS[g]; laca = g in (4, 5)
        def f(V, N, hon, gg):
            P = (V - CARA_O) @ rx(gr(7)).T / KARA; x, y = P[:, 0], P[:, 1]; n3 = ru(V, 40, 2, 9); fr = lambda a, b_: sua(a - .005, a + .005, y) * sua(b_ + .005, b_ - .005, y); c = tono(len(V), BA[q['cara']]) * (1 + .10 * n3 + .10 * ru(V, 9, 2, g))[:, None]
            if 'menton' in q: c = capa(c, BA[q['menton']], .95 * sua(-.035, -.050, y))
            if 'frente' in q: c = capa(c, BA[q['frente']], .95 * sua(.098, .108, y))
            if 'rayas' in q: c = capa(c, BA[q['rc']], .95 * sua(.017, .011, np.abs(np.abs(x) - q['rayas'])) * sua(.030, .020, y))
            if 'venda' in q: c = capa(c, BA[q['venda']], .96 * fr(.004, .066))
            c = capa(c, BA[q['boca']], .95 * (np.hypot(x / .052, (y + .076) / .020) < 1)); c = capa(c, BA['barro'] if not laca else BA['oro'], (.75 if not laca else .45) * sua(.10, .26, ru(V, 17, 2, 60 + g) + .9 * hon)); return np.clip(capa(c, BA['hondo'] * .8, np.clip(-hon * 2.0 - .05, 0, .85)), 0, 1)
        return f
    for n_, (g,) in T.VARIANTES.items():
        q = CARAS[g]; laca = g in (4, 5); mat = (.28, .0, .05, 0) if laca else (.80, 0, 0, 0); cuenco(E, L, g, ma_); brazos(E, L, g, ma_); k = dict(grupo=g, mapa=ma_); osc = BA['tinta'] * .6
        cc.duro(E, L, mascara, 'piedra', 215, 105, pinta_cara(g), h=.0062, grupo=g, mat=mat, ang=75, fino=lambda V: 1 + .9 * (np.hypot(V[:, 0] / .15, (V[:, 1] - .66) / .12) < 1), mapa=ma_, nombre='cara'); b = Barro(); mascara(b); ec = en_cara
        for s in (1, -1): raya(E, L, b, [ec((s * x, y, .14)) for x, y in ((.026, .024), (.046, .014), (.068, .011), (.090, .016), (.106, .028))], .0165, BA[q['parpado']], **k); raya(E, L, b, [ec((s * x, y, .14)) for x, y in ((.030, .013), (.050, .002), (.070, 0.0), (.092, .006))], .0120, osc if q.get('venda') != 'negro' else BA['grana'] * .8, **k)
        raya(E, L, b, [ec((x, y, .15)) for x, y in ((-.062, -.070), (-.030, -.076), (0, -.074), (.030, -.076), (.062, -.070))], .0130, osc if not laca else BA['oro'], **k)
        for s in (1, -1):      # las orejeras
            o = en_cara((s * .168, -.006, .020)); x = uni(v3(s, 0, .35)); V, N, T_, T2, ix, an = al.manga([o - x * .03, o + x * .016, o + x * .020], [.040, .060, .026], 7, (0, 1, 0), [0, 1, 2], 1); cc.pone(E, L, V, N, T_, capa(tono(len(V), BA[q['oreja']]), BA['verde'] if q['oreja'] != 'oro' else BA['tinta'], ix == 2), mat if q['oreja'] != 'oro' else (.28, .85, 0, 0), 'piedra', T2, nombre='oreja', **k); V = np.concatenate([[o + x * .019], V[ix == 2]]); cc.pone(E, L, V, np.tile(x, (len(V), 1)), np.array([(0, j, j % 7 + 1) for j in range(1, 8)], np.int32), BA['verde'] * .9 if q['oreja'] != 'oro' else BA['tinta'], mat, 'piedra', np.zeros((0, 3), np.int32), nombre='oreja', **k)
        for j, R in enumerate(RAJAS):
            if j in ((1, 3), (3, 5), (1,), (), (3,), (5,))[g - 1]: continue
            R = cb.curva(np.array([(a * (-1 if g % 2 == 0 and j < 4 else 1), y, 0) for a, y in R]), len(R) * 2 - 1) + np.random.default_rng(j + g).normal(0, .012, (len(R) * 2 - 1, 3)); X = piel_(R[:, 0], R[:, 1], .0075); N = normal_(R[:, 0], R[:, 1]); t = uni(np.gradient(X, axis=0)); l_ = uni(np.cross(t, N)); m = len(X); w = (.0200 if laca else .0180) * np.interp(np.linspace(0, 1, m), [0, .4, 1], [.7, 1, .3]) * (1 + .35 * np.sin(np.arange(m) * 2.6 + j)); V = np.stack([X - l_ * w[:, None] / 2, X + l_ * w[:, None] / 2], 1).reshape(-1, 3); T_ = np.array([t_ for i in range(m - 1) for t_ in ((2 * i, 2 * i + 3, 2 * i + 1), (2 * i, 2 * i + 2, 2 * i + 3))], np.int32); NN = np.repeat(N, 2, 0); mal = (np.cross(V[T_[:, 1]] - V[T_[:, 0]], V[T_[:, 2]] - V[T_[:, 0]]) * NN[T_[:, 0]]).sum(1) < 0; T_[mal] = T_[mal][:, ::-1]
            cc.pone(E, L, V, NN, T_, BA['oro'] if laca else BA['hondo'] * .40, (.22, .95, 0, .015) if laca else (.95, 0, 0, 0), 'piedra', T_, nombre='raja', **k)
    for j, a in enumerate((.92, 1.72, 2.52, 3.32, 4.12, 4.95)):      # los soles de la de cal
        A = np.linspace(0, PI2, 9)[:-1]; r0 = .070; c0 = np.array([a, .315]); at = lambda r, sa: (c0[0] + r * np.cos(A) / .41, c0[1] + r * np.sin(A) * 1.0); O = []
        for r, col, sa in ((r0, 'grana', .0060), (.030, 'cal', .0100)): aa, yy = at(r, sa); V = np.concatenate([piel_(c0[:1], c0[1:], sa), piel_(aa, yy, sa)]); N = np.concatenate([normal_(c0[:1], c0[1:]), normal_(aa, yy)]); T_ = np.array([(0, i % 8 + 1, i) for i in range(1, 9)], np.int32); mal = (np.cross(V[T_[:, 1]] - V[T_[:, 0]], V[T_[:, 2]] - V[T_[:, 0]]) * N[T_[:, 0]]).sum(1) < 0; T_[mal] = T_[mal][:, ::-1]; cc.pone(E, L, V, N, T_, sucio(tono(9, BA[col]), 0 * V[:, 0], V[:, 1], V, N, 3, False), (.84, 0, 0, 0), 'piedra', T_ if col == 'grana' else T_[:0], grupo=3, nombre='sol', mapa=ma_)
    # las raicitas que le entraron por las rajas y las que le cuelgan de la falda (las mismas para todas)
    for a0, y0, y1, gi, r in ((1.9, .70, .06, -.9, .011), (2.5, .58, -.02, .7, .013), (-2.0, .62, .02, .8, .012), (-1.5, .46, -.06, .30, .010), (3.1, .80, .20, -.5, .010)):
        t = np.linspace(0, 1, 7); y = y0 + (y1 - y0) * t; a = a0 + gi * t + .10 * np.sin(t * 9 + a0); X = piel_(a, np.maximum(y, .01), r * .8); X[:, 1] = y; V, N, T_, u, an = cb.cordon(X, [r * 1.15, r, r * .8, r * .35], 4); cc.pone(E, L, V, N, T_, capa(tono(len(V), BA['raiz']), BA['raiz2'], .5 + .5 * np.sin(an)), (.88, 0, 0, 0), 'piedra', cb.colapsa(V, N, T_, 12), nombre='raiz', mapa=ma_)
    P, D, la = [], [], []
    for _ in range(20): a = d.uniform(.9, 5.4); P.append(v3(.285 * math.sin(a), d.uniform(.03, .10), .285 * math.cos(a))); D.append(uni(v3(.5 * math.sin(a), -.9, .5 * math.cos(a)) + d.normal(0, .25, 3))); la.append(d.uniform(.06, .17))
    V, N, T_, T2, cu, pu = al.puas(P, D, np.array(la), .017, None, 2); cc.pone(E, L, V, N, T_, capa(tono(len(V), BA['raiz']), BA['raiz2'] * 1.2, pu), (.9, 0, 0, 0), 'piedra', T2, nombre='raiz', mapa=ma_)
    # la que cuelga: una raíz con tres cuentas verdes y su silbato de barro
    R = T_ROS(T)
    for j in range(3):
        V, N, T_, u, an = cb.cordon([R[j], mez(R[j], R[j + 1], .5) + v3(.010 * (-1) ** j, 0, .006), R[j + 1]], [.011, .010, .009], 4); cc.pone(E, L, V, N, T_, BA['raiz'], (.9, 0, 0, 0), f'cuelga_ros_{j + 1}', cb.colapsa(V, N, T_, 8), nombre='raiz'); V, N, T_ = cb.esfera(4, 5); cc.pone(E, L, mez(R[j], R[j + 1], .78) + V * .025, N, T_, BA['verde'], (.30, 0, .15, 0), f'cuelga_ros_{j + 1}', T_[::2], nombre='cuenta')
    V, N, T_ = cb.esfera(5, 6); X = V * [.034, .050, .034]; cc.pone(E, L, X + R[3] - v3(0, .045, 0), N, T_, capa(tono(len(V), BA['claro']), BA['grana'], sua(.1, -.1, V[:, 1])), (.7, 0, 0, 0), 'cuelga_ros_3', cb.colapsa(X, N, T_, 12), nombre='cuenta')
    # la señora: el penacho de barro detrás de la boca y las tres velas de cera negra
    for i, a in enumerate(np.linspace(-66, 66, 7)):
        u = v3(math.sin(gr(a)), math.cos(gr(a)), -.16); o = v3(.20 * math.sin(gr(a)), .850, -.215 + .05 * abs(math.sin(gr(a)))); l_ = .250 - .022 * abs(i - 3) ** 1.2; w = uni(np.cross(u, v3(0, 0, 1))); z_ = v3(0, 0, .020)
        for (s0, s1, c_) in ((0, .62, 'grana' if i % 2 == 0 else 'verde'), (.62, .80, 'cal'), (.80, 1.0, 'negro')):
            an = lambda s: .034 + .024 * s if s < .99 else .012; V = np.array([o + u * l_ * s_ + w * an(s_) * k - z_ * abs(k) for s_ in (s0, s1) for k in (-1, 0, 1)]); N = np.array([uni(v3(0, 0, 1) + w * k * .5) for s_ in (0, 1) for k in (-1, 0, 1)]); T_ = np.array([(0, 1, 4), (0, 4, 3), (1, 2, 5), (1, 5, 4)], np.int32); T_ = T_ if (np.cross(V[1] - V[0], V[4] - V[0]) @ N[1]) > 0 else T_[:, ::-1].copy(); cc.pone(E, L, V, N, T_, sucio(tono(len(V), BA[c_]), 0 * V[:, 0], V[:, 1], V, N, 11 + i, False), (.8, 0, 0, 0), 'piedra', T_, grupo=6, nombre='penacho', mapa=ma_)
    for i, (p, h, s) in enumerate(T.VELAS):
        p = v3(p); V, N, T_, T2, ix, an = al.manga([p - v3(0, .016, 0), p + v3(0, .010, 0), p + v3(0, h * .55, 0), p + v3(0, h, 0)], [.040, .027, .023, .019], 6, (1, 0, 0), [0, 1, 3], 2, .15, pellizca=lambda s_, a: 1 + .20 * np.sin(a * 3 + 7 * s_ + i)); cc.pone(E, L, V, N, T_, capa(tono(len(V), BA['cera']), BA['cera'] * 1.7, .5 + .4 * ru(V, 30, 2, i)), (.5, 0, .25, 0), 'piedra', T2, grupo=6, nombre='vela', mapa=ma_)
        a = E.pos(f'llama_{i}'); V, N, T_ = cb.esfera(5, 6); V = V[:, [0, 2, 1]] * [1, 1, -1]; N = N[:, [0, 2, 1]] * [1, 1, -1]; u = V[:, 1]; X = a + V * [.018, .048, .018] * np.stack([1 - .45 * u, 1 + 0 * u, 1 - .45 * u], 1) + v3(0, .034, 0); cc.pone(E, L, X, N, T_, capa(tono(len(V), BA['llama']), H_('#fff0c0'), sua(.4, -.7, u)), al.brillo(.55 + .35 * sua(.5, -.6, u), .9), f'llama_{i}', cb.colapsa(X, N, T_, 16), grupo=6, nombre='llama')
def T_ROS(T):
    RB = rx(gr(T.TIL)); a = T.OB + RB @ (v3(.385, .40, .145) - T.C0); return [a - v3(0, .105 * j, 0) for j in range(4)]

# ------------------------------------------------------------------ cómo la lleva, cómo la suelta y cómo se esconde
def viste_tinaja():
    T = Tinaja; RB = rx(gr(T.TIL)); cc.C.update({k: H_(v) for k, v in AZUL.items()}); cc.OB, cc.RB, cc.VELAS, cc.ROS = T.OB, RB, T.VELAS, T_ROS(T); cc.ped = lambda P: T.OB + (RB @ (np.atleast_2d(np.asarray(P, float)) - T.C0).T).T
    y0, z0, t0, piso = .854, -.288, 52.0, .205; cc.METIDO.update(y=-.70, z=-.04)
    def tapa(p):
        """La del sepulcro, para una tinaja: donde aquel se acostaba, esta se para. Los números de los clips siguen siendo los de siempre (52 grados y .854 a la espalda, 0 y .205 en el piso) y acá se traducen."""
        w = p.get('st_w', 0.0)
        if w > 1e-4:
            g = lambda k, d=0.0: p.get('st_' + k, d)
            if p.get('_afuera'): u = float(np.clip((z0 - g('z')) / .90, 0, 1)); t, y, z = T.TIL + (-97 - T.TIL) * S(0, .8, u) - 1.2 * (g('t') if u > .9 else 0), (.395 + (g('y') - .206) * .62 if u > .55 else mez(T.OB[1], 1.02, math.sin(math.pi * min(1, u / .8)))), g('z') * (1 + .10 * u)
            else: t, y, z = T.TIL * g('t') / t0, T.PISA + (g('y') - piso) * (T.OB[1] - T.PISA) / (y0 - piso), T.OB[2] * g('z') / z0
            G = ry(gr(g('g'))) @ rz(gr(g('r') * 2.2)) @ rx(gr(t - T.TIL)); p['_sueltas'] = {'piedra': (v3(g('x'), y, z) - G @ (T.OB - cc.PIV), G, min(1.0, w))}
            if not p.get('_afuera'): p['bl_p'] = p.get('bl_p', 0) + w * (g('t') - t0) * .25
        if p.get('_adentro'): p['hondo'] = 1
        return p
    cc.tapa = tapa; bicho0 = cc.bicho
    def bicho(E): B = bicho0(E); B.pistas += [(E['ojo_l'], 'tl'), (E['ojo_r'], 'tr')]; return B
    return bicho
def clips_tinaja(B):
    E = B.E; K = {k['n']: k for k in cc.clips(B)}; HI = {**cc.b0, **cc.METIDO}
    def oculto(t):      # (t: de 0 a 1, como todo lo que da la vuelta)
        """Cuatro segundos de tinaja. Casi al final suben dos ojos por la boca, miran cada uno por su lado y se hunden."""
        f = t % 1; p = dict(HI, _adentro=1); cc.encoge(p, .02, E); p.update(pinza_r_1_z=-.10, pinza_l_1_z=-.10); k = S(.56, .62, f) - S(.90, .935, f); q = PI2 * f; k2 = S(.60, .66, f) - S(.885, .92, f)
        for l, u, s in (('l', k, 1), ('r', k2, -1)): p.update({f'o{l}_e{x}': max(.02, min(1, u * 1.6)) for x in 'xyz'}, **{f'a{l}_e{x}': .02 for x in 'xyz'}, **{f't{l}_x': -.022 * s, f't{l}_y': .745 + .215 * u, f't{l}_z': -.300, f'o{l}_y': s * 30 * math.sin(q * 3 + s), f'o{l}_p': -6 + 10 * math.sin(q * 4 + 2 * s)})
        return cc.fuego(cc.tapa(p), f, 6)
    K['escondido'] = al.hornear(B, 'escondido', 4.0, oculto, True, 10); return list(K.values())

def ficha_tinaja(E, K):
    d = cc.ficha(E, K); T = Tinaja; quien = dict(grana='panza grana con dientes negros, la cara de cal y una venda negra pintada en los ojos', hollin='tres fajas de hollín y la cara grana', cal='cal, soles grana y lágrimas negras', laca='la del Palacio: laca roja, hilo de oro en las rajas', senora='el campeón: la señora del penacho, con las tres velas de cera negra prendidas')
    d.update(id=T.ID, nota='El ermitaño de la cripta, en Yhuantl: lleva una tinaja funeraria (le rompió el asiento y sale por ahí). Mismos huesos y misma pelea que cangrejo_cripta. Camina de lado: caminar y correr ya traen el cuerpo girado.', notaCortes='al morir corre morir_1 entero: le fallan las patas y la tinaja le cae encima (evento cae)')
    d['variantes'] = [dict(n=n, grupos=g, peso=0 if n == 'senora' or n.startswith('laca') else 1, nota=quien[n], **(dict(talla=1.15) if n == 'senora' else {}), **(dict(donde='a3_hundida2') if n.startswith('laca') else {})) for n, g in T.VARIANTES.items()]
    d['acciones']['escondido']['nota'] = 'una tinaja más, parada en el piso; cada 4 s se le asoman dos ojos por la boca. También con los nombres dormida y dormir'; d['acciones']['dormir'] = dict(clip='escondido', mezcla=.1, sale='asomar'); return d
# ------------------------------------------------------------------ la caja de momia (acostada, como el sepulcro: x a lo ancho, y para arriba, z hacia los pies, la cabeza en -z)
class Momia:
    ID = 'cangrejo_momia'; ALTO = 1.45; TIL = cc.TIL; VARIANTES = {'escriba': [1], 'tejedora': [2], 'guardia': [3]}
MO = {k: H_(v) for k, v in dict(madera='#7a5230', cruda='#c79a62', hondo='#2b1c12', yeso='#cbb78f', oro='#eab544', oro2='#9a6c24', lapis='#274a78', lapis2='#3c6ea3', rojo='#96341f', turq='#3f9489', crema='#dccaa0', negro='#1d1817', arena='#c9a566', lino='#cdbb93', lino2='#8f7a55', llama='#ffb54a').items()}
SIL = np.array([(-.560, .020, .05), (-.545, .100, .12), (-.500, .168, .185), (-.420, .205, .215), (-.330, .208, .205), (-.265, .222, .170), (-.200, .320, .150), (-.120, .382, .150), (-.020, .402, .155), (.120, .385, .150), (.300, .350, .135), (.520, .312, .120)])      # a qué altura del cuerpo, medio ancho, cuánto se abomba la tapa
an_ = lambda z: np.interp(z, SIL[:, 0], SIL[:, 1]); al_ = lambda z: np.interp(z, SIL[:, 0], SIL[:, 2]); YT = .045
def tapa_(s_, z, sale=0.0):      # s_: de -1 a 1, de canto a canto
    a = np.asarray(s_, float) * math.pi / 2; z = np.asarray(z, float); w, h = an_(z), al_(z); return np.stack([(w + sale) * np.sin(a), YT + (h + sale) * np.abs(np.cos(a)) ** .78, z + 0 * a], -1)
def n_tapa(s_, z): e = 2e-3; s_ = np.clip(s_, -.985, .985); return uni(np.cross(tapa_(s_, np.minimum(z + e, .519)) - tapa_(s_, np.maximum(z - e, -.559)), tapa_(np.clip(s_ + e, -1, 1), z) - tapa_(np.clip(s_ - e, -1, 1), z)))
LISTAS = {1: ('lapis', 'oro', 'rojo', 'turq'), 2: ('turq', 'crema', 'lapis', 'rojo'), 3: ('negro', 'oro', 'oro', 'lapis')}
def gasta(c, V, N, g, k=1.0):
    """Lo que le hizo el desierto: la pintura saltada en escamas, el yeso de abajo, la madera, y la arena metida en lo que mira arriba."""
    n1, n2, n3 = ru(V, 6, 3, 21 + g), ru(V, 17, 2, 24 + g), ru(V, 48, 2, 29); c = c * (1 + .14 * n1 + .10 * n3)[:, None]; q = n2 + .45 * n1; c = capa(c, MO['yeso'], .85 * k * sua(.14, .24, q)); c = capa(c, MO['madera'], .92 * k * sua(.24, .32, q)); return np.clip(capa(c, MO['arena'], .55 * sua(.10, .36, ru(V, 8, 2, 31) + .18 * N[:, 1])), 0, 1)
def caja_momia(E, L):
    ma_ = (cc.RB, cc.OB); d = np.random.default_rng(7); mt = lambda q: (.36, .12, 0, .010) if q == 'oro' else (.78, 0, 0, 0)      # (con más metal, en una tumba sin cielo el oro sale negro)
    def malla_(V, N, T, c, mat, g=0, T2=None, nombre='caja', hueso='piedra', mapa=ma_): cc.pone(E, L, V, N, T, c, mat, hueso, T if T2 is None else T2, grupo=g, nombre=nombre, mapa=mapa)
    def red(S_, Z_, sale=0.0, fin=None):
        ss, zz = (q.ravel() for q in np.meshgrid(S_, Z_)); zz = zz + (0 if fin is None else fin(ss) * (zz > Z_[-1] - 1e-6)); m, n = len(Z_), len(S_); V = tapa_(ss, zz, sale); N = n_tapa(ss, zz); T = np.array([t for i in range(m - 1) for j in range(n - 1) for t in ((i * n + j, i * n + n + j, i * n + n + j + 1), (i * n + j, i * n + n + j + 1, i * n + j + 1))], np.int32); mal = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T].mean(1)).sum(1) < 0; T[mal] = T[mal][:, ::-1]; return V, N, T, ss, zz
    roto = lambda s_: .030 * np.sin(s_ * 9 + 1) - .045 * (np.sin(s_ * 17) > .3) - .02
    for n_, (g,) in Momia.VARIANTES.items():
        A, B, C_, D_ = LISTAS[g]; f = []; z = -.560; k = 0
        for z1 in (-.535, -.500, -.465, -.430, -.395, -.360, -.325, -.290, -.255): f.append((z, z1, (A, B)[k % 2])); z = z1; k += 1      # el tocado, a listas
        f += [(-.255, -.215, C_), (-.215, -.175, B), (-.175, -.135, D_), (-.135, -.100, B), (-.100, .100, A if g == 3 else C_), (.100, .130, B), (.130, .235, A if g != 3 else C_), (.235, .262, B), (.262, .385, D_ if g != 2 else C_), (.385, .412, B), (.412, .505, A)]
        for z0, z1, q in f:
            col = z0 > .05; sc = .098 if col else 0; Z_ = [z0, z1] if z1 - z0 < .15 else [z0, (z0 + z1) / 2, z1]; fin = roto if z1 > .5 else None
            for S_ in ((([-1, -.74, -.44, -sc], [sc, .44, .74, 1]) if col else ([-1, -.72, -.40, 0, .40, .72, 1],))): V, N, T, ss, zz = red(S_, Z_, 0, fin); malla_(V, N, T, gasta(tono(len(V), MO[q]), V, N, g), mt(q), g)
        for z0, z1 in ((.100, .240), (.240, .400), (.400, .505)): V, N, T, ss, zz = red([-.098, 0, .098], [z0, z1], .002, roto if z1 > .5 else None); malla_(V, N, T, gasta(tono(len(V), MO['crema']), V, N, g, .6), (.8, 0, 0, 0), g)
        # las dos caídas del tocado, encima del pecho
        for s in (1, -1):
            for k, (z0, z1) in enumerate(((-.300, -.262), (-.262, -.222), (-.222, -.180), (-.180, -.138), (-.138, -.094), (-.094, -.050))): x0, x1 = .105 / an_((z0 + z1) / 2), .195 / an_((z0 + z1) / 2); V, N, T, ss, zz = red([s * math.asin(min(.95, x0)) * 2 / math.pi, s * math.asin(min(.97, (x0 + x1) / 2)) * 2 / math.pi, s * math.asin(min(.985, x1)) * 2 / math.pi], [z0, z1], .020); malla_(V, N, T, gasta(tono(len(V), MO[(A, B)[k % 2]]), V, N, g, .7), mt((A, B)[k % 2]), g, nombre='tocado')
        # los brazos cruzados, con sus manos de oro
        for s, P in ((-1, ((.80, -.075), (.86, .005), (.56, .052), (.12, .030), (-.20, .002))), (1, ((.80, -.075), (.86, .020), (.56, .085), (.12, .078), (-.20, .052)))):
            P = np.array(P); Q = tapa_(P[:, 0] * s, P[:, 1], np.array([-.03, .012, .016, .018, .018])); Q = cb.curva(Q, 7); V, N, T, T2, ix, a_ = al.manga(Q, [.040, .046, .042, .038, .034, .031, .028], 5, None, [0, 2, 4, 6], 2); c = np.where((ix == 5)[:, None], MO[A], MO['oro'] if g != 2 else MO['rojo'] * 1.1); malla_(V, N, T, gasta(c, V, N, g, .6), (.38, .12 if g != 2 else 0, 0, .008), g, T2, 'brazo'); h = Q[-1]; u = uni(Q[-1] - Q[-2]); nn = n_tapa(np.array([P[-1, 0] * s]), np.array([P[-1, 1]]))[0]; u = uni(u - nn * (u @ nn)); l_ = np.cross(nn, u); V, N, T = cb.esfera(3, 6); R = np.stack([l_, nn, u]); X = (V * [.036, .024, .034]) @ R + h + u * .020 + nn * .004; malla_(X, uni((N / [.036, .024, .034]) @ R), T, gasta(tono(len(X), MO['oro']), X, N, g, .5), (.36, .12, 0, .010), g, cb.colapsa(X, N, T, 10), 'brazo')
        # la cara dorada, los ojos abiertos con su raya de kohl y la barba
        def cara_(b, g=g):
            b.entra(cc.RH_, v3(0, .232, -.415), 1.20); b.huevo((0, .010, -.010), (.118, .146, .090), k=.03); b.huevo((0, -.070, .018), (.088, .070, .066), k=.03); b.hueso((0, .050, .072), (0, -.010, .100), .012, .021, k=.012); b.huevo((.018, -.014, .088), (.012, .011, .012), k=.007, par=True); b.tubo([(.016, .056, .070), (.052, .066, .064), (.092, .046, .042)], (.011, .012, .008), k=.010, par=True); b.huevo((.048, .022, .060), (.032, .020, .020), k=.008, par=True); b.huevo((.070, -.034, .044), (.034, .036, .026), k=.02, par=True)
            b.tubo([(-.040, -.060, .078), (0, -.055, .086), (.040, -.060, .078)], (.010, .012, .010), k=.007); b.tubo([(-.030, -.076, .076), (0, -.080, .083), (.030, -.076, .076)], (.010, .013, .010), k=.007); [b.huevo((s * .128, .010, -.012), (.020, .034, .022), k=.008) for s in (1, -1)]; b.sale()
        def pc(V, N, hon, gg, g=g): n = ru(V, 40, 2, 9); c = tono(len(V), MO['oro']) * (1 + .12 * n + .14 * ru(V, 9, 2, g))[:, None]; c = capa(c, MO['yeso'], .9 * sua(.20, .28, ru(V, 15, 2, 60 + g) + .9 * hon)); return np.clip(capa(c, MO['oro2'] * .45, np.clip(-hon * 2.0 - .05, 0, .85)), 0, 1)
        cc.duro(E, L, cara_, 'piedra', 240, 115, pc, h=.0062, grupo=g, mat=(.34, .14, 0, .016), ang=70, fino=lambda V: 1 + .9 * (np.hypot(V[:, 0] / .14, (V[:, 2] + .42) / .14) < 1) * (V[:, 1] > .25), mapa=ma_, nombre='cara'); b = Barro(); cara_(b); ec = lambda p: v3(0, .232, -.415) + cc.RH_.T @ (v3(p) * 1.20); q = dict(grupo=g, mapa=ma_)
        for s in (1, -1):
            raya(E, L, b, [ec((s * x, y, .09)) for x, y in ((.022, .018), (.048, .020), (.076, .016))], .0300, MO['crema'] * 1.05, puntas=(.35, 1, .25), **q); raya(E, L, b, [ec((s * x, .020, .09)) for x in (.040, .060)], .0230, MO['negro'] * .5, puntas=(1, 1), alza=.0055, **q)
            raya(E, L, b, [ec((s * x, y, .09)) for x, y in ((.016, .016), (.034, .036), (.058, .037), (.082, .022), (.118, .024))], .0110, MO['negro'] * .6, alza=.006, puntas=(.6, 1, .8), **q); raya(E, L, b, [ec((s * x, y, .09)) for x, y in ((.016, .014), (.036, .003), (.060, .003), (.084, .016))], .0085, MO['negro'] * .6, alza=.006, **q); raya(E, L, b, [ec((s * x, y, .08)) for x, y in ((.014, .062), (.048, .074), (.092, .056))], .0140, MO['lapis' if g != 3 else 'negro'], **q)
        raya(E, L, b, [ec((x, y, .09)) for x, y in ((-.044, -.066), (0, -.068), (.044, -.066))], .0100, MO['rojo'] * .5, **q)
        if g != 2: o = ec((0, -.118, .070)); V, N, T, T2, _ = al.bloque((.018, .018, .060), lambda P: P + o + v3(0, .004, .045), .005); malla_(V, N, T, np.where((np.floor(V[:, 2] * 46) % 2 == 0)[:, None], MO['lapis'], MO['oro']), (.45, .4, 0, 0), g, T2, 'barba')
        # el renglón del nombre: los signos de arriba y de abajo, el óvalo, y adentro la gubia
        pt = lambda x, z, k=.005: tapa_(np.array([math.asin(np.clip(x / an_(z), -1, 1)) * 2 / math.pi]), np.array([z]), k)[0]
        def traza(P, w, c, k=.005): X = np.array([pt(x, z, k) for x, z in P]); N = np.array([n_tapa(np.array([math.asin(x / an_(z)) * 2 / math.pi]), np.array([z]))[0] for x, z in P]); t = uni(np.gradient(X, axis=0)); l_ = uni(np.cross(t, N)); V = np.stack([X - l_ * w / 2, X + l_ * w / 2], 1).reshape(-1, 3); T = np.array([t_ for i in range(len(P) - 1) for t_ in ((2 * i, 2 * i + 3, 2 * i + 1), (2 * i, 2 * i + 2, 2 * i + 3))], np.int32); NN = np.repeat(N, 2, 0); mal = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * NN[T[:, 0]]).sum(1) < 0; T[mal] = T[mal][:, ::-1]; malla_(V, NN, T, tono(len(V), c), (.85, 0, 0, 0), g, T[:0], 'signo')
        r_ = np.random.default_rng(30 + g)
        for z0 in (.122, .148, .172, .408, .434, .458):
            x = -.036
            while x < .030: t = r_.integers(0, 4); w = r_.uniform(.012, .022); [traza(p, .0075, MO['negro'] if r_.random() < .75 else MO['rojo']) for p in ({0: [[(x, z0), (x + w, z0)]], 1: [[(x + w / 2, z0 - .009), (x + w / 2, z0 + .009)]], 2: [[(x, z0 + .007), (x + w / 2, z0 - .007), (x + w, z0 + .007)]], 3: [[(x, z0 - .007), (x + w, z0 - .007)], [(x, z0 + .006), (x + w, z0 + .006)]]}[int(t)])]; x += w + .010
        a_ = np.linspace(0, PI2, 13); traza([(.040 * math.sin(a), .290 + .088 * math.cos(a)) for a in a_], .0120, MO['lapis'] if g != 1 else MO['rojo'])
        for j in range(11): z0 = .222 + .0135 * j; w = .030 * math.sqrt(max(.1, 1 - ((z0 - .290) / .09) ** 2)); traza([(-w + r_.uniform(-.014, .006), z0 - r_.uniform(.010, .024)), (w + r_.uniform(-.006, .016), z0 + r_.uniform(.010, .024))], r_.uniform(.008, .015), MO['cruda'] if j % 3 else MO['hondo'] * 1.6, .0062 + .0006 * (j % 3))
    # el cajón: los costados en paneles, el fondo de tabla y lo oscuro de adentro
    Z_ = np.array([-.558, -.535, -.490, -.420, -.330, -.262, -.190, -.110, -.010, .095, .200, .305, .400, .490]); PA = ('crema', 'lapis', 'crema', 'rojo')
    for s in (1, -1):
        for i, (z0, z1) in enumerate(zip(Z_[:-1], Z_[1:])):
            for k, (y0, y1, q) in enumerate(((-.200, -.155, 'rojo'), (-.155, .010, PA[i % 4]), (.010, .058, 'oro'))): f_ = lambda y: .93 + .07 * sua(-.2, .0, y) + (.035 if k == 2 else 0); V = np.array([(s * an_(z) * float(f_(y)), y, z) for z in (z0, z1) for y in (y0, y1)]); N = uni(np.cross(V[2] - V[0], V[1] - V[0])); N = N if N[0] * s > 0 or abs(N[0]) < .05 else -N; T = np.array([(0, 1, 3), (0, 3, 2)], np.int32); T = T if np.cross(V[1] - V[0], V[3] - V[0]) @ N > 0 else T[:, ::-1]; NN = np.tile(N, (4, 1)); malla_(V, NN, T, gasta(tono(4, MO[q]), V, NN, 5), mt(q), 0, T if k != 2 or i % 2 == 0 else T[:0])
    O = [(s * an_(z) * .93, -.200, z) for s, zs in ((1, Z_), (-1, Z_[::-1])) for z in zs]; T = np.array(al.triangula([(p[0], p[2]) for p in O]), np.int32); V = np.array(O); T = T if np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]])[1] < 0 else T[:, ::-1].copy(); n_ = ru(V, (30, 1, 3), 2, 5); malla_(V, np.tile(-UP, (len(V), 1)), T, tono(len(V), MO['madera'] * .8) * (1 + .3 * n_)[:, None], (.9, 0, 0, 0))
    for zc, c in ((.395, MO['hondo'] * .30),): a = np.linspace(-1, 1, 9); V = np.concatenate([[v3(0, -.05, zc)], tapa_(a, np.full(9, zc), -.012), [v3(-an_(zc) * .9, -.19, zc), v3(an_(zc) * .9, -.19, zc)][::-1]]); T = np.array([(0, j, j + 1) for j in range(1, len(V) - 1)] + [(0, len(V) - 1, 1)], np.int32); T = T if np.cross(V[2] - V[1], V[0] - V[1])[2] > 0 else T[:, ::-1]; malla_(V, np.tile(v3(0, 0, 1), (len(V), 1)), T, c, (.95, 0, 0, 0), nombre='adentro')
    P, D, la = [], [], []
    for j in range(26): s_ = d.uniform(-1, 1); P.append(tapa_(np.array([s_]), np.array([.470]))[0] if j % 3 else v3(d.uniform(-.27, .27), -.19, .475)); D.append(uni(v3(d.normal(0, .12), d.normal(0, .10), 1))); la.append(d.uniform(.04, .10))
    V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), .030, None, 2); malla_(V, N, T, capa(tono(len(V), MO['cruda']), MO['madera'], pu), (.9, 0, 0, 0), 0, T2, 'astilla')
    # las vendas: las que salen de adentro y barren el piso detrás de él, y la que se mece del costado
    def venda(P, w, hueso, g=0, tu=0.0, L2=None):
        P = cb.curva(np.asarray(P, float), 9); t = uni(np.gradient(P, axis=0)); l0 = uni(np.cross(t, v3(0, .2, 1) if abs(t[0][2]) < .8 else UP)); n = len(P); u = np.linspace(0, 1, n); l_ = np.stack([uni(l0[i] * math.cos(tu * u[i]) + np.cross(t[i], l0[i]) * math.sin(tu * u[i])) for i in range(n)]); w = w * (1 + .12 * np.sin(u * 11)) * np.interp(u, [0, .85, 1], [1, .9, .35]); m = uni(np.cross(l_, t)); V = np.stack([P - l_ * w[:, None] / 2, P + m * .006, P + l_ * w[:, None] / 2], 1).reshape(-1, 3); T = np.array([x for i in range(n - 1) for j in range(2) for x in ((3 * i + j, 3 * i + 3 + j, 3 * i + 4 + j), (3 * i + j, 3 * i + 4 + j, 3 * i + 1 + j))], np.int32); N = cb.normales_malla(V, T); c = capa(tono(len(V), MO['lino']), MO['lino2'], .5 + .6 * ru(V, (30, 8, 30), 2, 41)); c = c * np.where(np.arange(len(V)) % 3 == 1, 1.0, .78)[:, None]; malla_(V, N, T, capa(c, MO['arena'] * .8, .8 * sua(.14, .0, V[:, 1]) * (hueso == 'pelvis')), (.92, 0, .12, 0), g, np.array([x for i in range(0, n - 1, 2) for x in ((3 * i, 3 * i + 6, 3 * i + 8), (3 * i, 3 * i + 8, 3 * i + 2))], np.int32), 'venda', hueso, None)
    for x, z, lx, lz, w in ((.17, -.30, .10, -.42, .085), (-.10, -.36, -.06, -.55, .095), (-.235, -.20, -.16, -.30, .070), (.03, -.33, .16, -.30, .060)): venda([(x * .8, .50, z + .16), (x, .40, z), (x + lx * .2, .18, z + lz * .10), (x + lx * .5, .035, z + lz * .35), (x + lx, .014, z + lz * .8), (x + lx * 1.3, .012, z + lz)], w, 'pelvis', tu=.5)
    R = cc.ROS; a = R[0]; venda([cc.ped((.20, .17, .12))[0], cc.ped((.33, .19, .11))[0], a + v3(.012, .01, 0)], .066, 'piedra')
    for j in range(3): venda([R[j] + v3(.012, .004, 0), mez(R[j], R[j + 1], .5) + v3(.016 * (-1) ** j, 0, .012), R[j + 1] + v3(.012, -.012 - .10 * (j == 2), 0)], .066 - .006 * j, f'cuelga_ros_{j + 1}', tu=.4)
    # las lámparas de la guardia (el campeón): tres cazuelitas de aceite prendidas
    for i, (p, h, s) in enumerate(cc.VELAS):
        p = v3(p) + v3(0, .0, 0); V, N, T, T2, ix, an = al.manga([p + v3(0, h - .070, 0), p + v3(0, h - .052, 0), p + v3(0, h - .018, 0), p + v3(0, h - .012, 0)], [.018, .046, .060, .040], 7, (1, 0, 0), [0, 2, 3], 2); malla_(V, N, T, capa(tono(len(V), H_('#a9683f')), H_('#3a2016'), ix == 3), (.8, 0, 0, 0), 3, T2, 'lampara'); V, N, T = cb.cono(p + v3(0, -.01, 0), p + v3(0, h - .05, 0), .014, 4, .8); malla_(V, N, T, MO['madera'], (.8, 0, 0, 0), 3, T[::2], 'lampara')
        a = E.pos(f'llama_{i}'); V, N, T = cb.esfera(5, 6); V = V[:, [0, 2, 1]] * [1, 1, -1]; N = N[:, [0, 2, 1]] * [1, 1, -1]; u = V[:, 1]; X = a + V * [.018, .048, .018] * np.stack([1 - .45 * u, 1 + 0 * u, 1 - .45 * u], 1) + v3(0, .034, 0); cc.pone(E, L, X, N, T, capa(tono(len(V), MO['llama']), H_('#fff0c0'), sua(.4, -.7, u)), al.brillo(.55 + .35 * sua(.5, -.6, u), .9), f'llama_{i}', cb.colapsa(X, N, T, 16), grupo=3, nombre='llama')
    for p in L:
        if p.nombre in ('cascara', 'pata'): n = ru(p.V, 9, 3, 21); p.col = np.clip(capa(p.col, MO['arena'] * .92, .72 * sua(-.02, .30, n + .26 * p.N[:, 1] - .05)), 0, 1); p.mat[:, 0] = np.clip(p.mat[:, 0] + .12 + .30 * sua(.02, .30, n), 0, 1)
def viste_momia(): return cc.bicho
def clips_momia(B): return cc.clips(B)
def ficha_momia(E, K):
    d = cc.ficha(E, K); T = Momia; quien = dict(escriba='el escriba: lapis y oro, con su barba', tejedora='la tejedora: turquesa y crema', guardia='el campeón: uno de la guardia, negro y oro, con las tres lámparas prendidas'); d.update(id=T.ID, nota='El ermitaño de la cripta, en Sahrim: lleva media caja de momia con el nombre raspado. Mismos huesos, movimientos y pelea que cangrejo_cripta. Camina de lado: caminar y correr ya traen el cuerpo girado.', notaCortes='al morir corre morir_1 entero: le fallan las patas y la caja le cae encima (evento cae)')
    d['variantes'] = [dict(n=n, grupos=g, peso=0 if n == 'guardia' else 1, nota=quien[n], **(dict(talla=1.15) if n == 'guardia' else {})) for n, g in T.VARIANTES.items()]; d['acciones']['escondido']['nota'] = 'una caja de momia más, acostada; cada 4 s se le ven los ojos adentro. También con los nombres dormida y dormir'; d['acciones']['dormir'] = dict(clip='escondido', mezcla=.1, sale='asomar'); return d
TIPOS = dict(tinaja=(Tinaja, viste_tinaja, tinaja, clips_tinaja, ficha_tinaja), momia=(Momia, viste_momia, caja_momia, clips_momia, ficha_momia))

def malla(pone):
    E = cc.esqueleto(); L = []; duro = cc.duro; cc.duro = lambda E, L, f, hueso, n, n2, pinta, **k: duro(E, L, f, hueso, int(n * .86), int(n2 * .95), pinta, **{'ang': 64, **k}); cc.cangrejo(E, L); cc.duro = duro; pone(E, L)
    for p in L: m = np.linalg.norm(p.N, axis=1) < .5; p.N[m] = UP      # (un canto de nada no tiene hacia dónde mirar)
    return E, L      # (el cangrejo, más liso: con cada faceta a la vista parecía de papel)
if __name__ == '__main__':
    T, viste, pone, clips, ficha = TIPOS[sys.argv[1]]; q = sys.argv[2] if len(sys.argv) > 2 else 'ver'; ruta = cb.TMP + f'/{T.ID}.pkl'; bicho = viste(); GR = [[g[0]] for g in T.VARIANTES.values()]
    if q in ('ver', 'cerca', 'exportar') and 'misma' not in sys.argv: E, L = malla(pone); al.oclusion([p for p in L if p.nombre not in ('llama', 'ojo', 'raya', 'raja', 'sol', 'dientes', 'signo')], GR, .012, .26); pickle.dump((E, L), open(ruta, 'wb'))
    elif q != 'comprobar': E, L = pickle.load(open(ruta, 'rb'))
    if q in ('ver', 'cerca'):
        P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', len(E), 'huesos', len(P.T), 'triángulos', len(P.T2)); [print(n, sum(v[0] for (g_, _), v in r.items() if g_ in [0] + g), sum(v[1] for (g_, _), v in r.items() if g_ in [0] + g)) for n, g in T.VARIANTES.items()]; pv = {}; [pv.__setitem__((int(p.grupo[0]), p.nombre), pv.get((int(p.grupo[0]), p.nombre), 0) + len(p.V)) for p in L]; print(sorted(pv.items(), key=lambda e: -e[1])[:22])
        if 'lejos' in sys.argv: P.T = P.T2
        N = list(T.VARIANTES)
        if q == 'ver': I = [cb.foto(P, az, el, 250, (440, 470), (0, .70, .06), 2, 'taller', grupos=T.VARIANTES[g]) for g, az, el in zip((N * 3)[:8], (20, -35, 8, 30, 12, 150, 205, 90), (24, 26, 22, 26, 22, 24, 30, 24))]; cb.guardar(cb.pegar(I, 4), cb.TMP + f'/{T.ID}_ver.png')
        else: I = [cb.foto(P, az, el, 620, (440, 440), (0, 1.02, .0), 2, 'taller', grupos=T.VARIANTES[g]) for g, az, el in zip(N, (10, -20, 15, 10, -15, 5), [16] * 6)]; cb.guardar(cb.pegar(I, 3), cb.TMP + f'/{T.ID}_cerca.png')
    if q == 'clips':
        P = cb.juntar(L); cc.puntas(L); B = bicho(E); K = {k['n']: k for k in clips(B)}; cu = [n for n in sys.argv[3].split(',') if n in K]; az = float(sys.argv[4]) if len(sys.argv) > 4 else 35; el = float(sys.argv[5]) if len(sys.argv) > 5 else 28; nc = 8; F = []
        for n in cu: k = K[n]; m = len(k['q']) - 1; F.append(al.tira(P, E, k, [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)], az=az, el=el, ppm=88, tam=(215, 190), centro=(0, .62, .1 if n != 'morir_2' else -.5), col=nc, grupos=GR[0]))
        cb.guardar(np.concatenate(F), cb.TMP + f'/{T.ID}_clips.png')
    if q == 'hundido':
        P = cb.juntar(L); cc.puntas(L); B = bicho(E); K = {k['n']: k for k in clips(B)}; k = K[sys.argv[3]]; m = P.H[:, 0] == E['piedra']
        for i in range(0, len(k['q']), 3): V, _ = al.puesta(E, P, k, i); j = V[:, 1][m].argmin(); print(round(i / k['fps'], 2), 'piedra', np.round(V[m].min(0), 3), np.round(V[m].mean(0), 2), 'todo', round(V[:, 1].min(), 3))
    if q == 'exportar':
        cc.puntas(L); K = clips(bicho(E)); d = ficha(E, {k['n']: k for k in K}); ruta3 = (sys.argv[sys.argv.index('a') + 1] if 'a' in sys.argv else cb.SALIDA) + f'/{T.ID}.c3d'; al.guarda(ruta3, T.ID, T.ALTO, cb.juntar(L), E, K, extra=dict(cadenas=d['cadenas'], peso=d['peso'], mira=d['mira']), alias=dict(dormida='escondido', dormir='escondido', despertar='asomar')); cb.escribir_ficha(T.ID, d)
    if q in ('exportar', 'comprobar'): al.comprobar(T.ID, cc.HUESOS, cc.CLIPS, perdona=('escondido', 'esconderse', 'asomar', 'dormida', 'dormir', 'despertar'))
