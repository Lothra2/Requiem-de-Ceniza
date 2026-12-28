"""Las gallinas del valle (28 dic 2026): la colorada con su cinta roja contra la brasa, la de cogote pelado, la negra que nadie se anima a matar, y el gallo.
    $PY gallina.py ver | clips | exportar | comprobar
Grupos: 1 colorada, 2 cogote pelado, 3 negra, 4 gallo, 5 la cinta de la pata, 6 la cresta y la cola de gallina.
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, fauna as fa
from comun_bestias import v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; o = ma.onda; esp = fa.esp
ID = 'gallina'; ALTO = .46; VARIANTES = {'colorada': [1, 5, 6], 'pelada': [2, 6], 'negra': [3, 5, 6], 'gallo': [4]}
C = {k: hexa(v) for k, v in dict(rojo='#5a2a18', rojo2='#2c140d', dorado='#87502a', ceniza='#7d7768', ceniza2='#2b2824', piel='#a35a4a', negra='#17161b', negra2='#2c2a36', verde='#12201b', verde2='#1f5242', esclavina='#9c6420', esclavina2='#5c2412', cresta='#a31d17', cresta2='#5e100e', pico='#b48c3e', pata='#a07a34', pata2='#5b4520', cinta='#b01a1a').items()}
COD = {'l': (.046, .175, .000), 'r': (-.046, .175, .000)}; COR = {'l': (.050, .105, -.052), 'r': (-.050, .105, -.052)}; PIE = {'l': (.050, .012, .004), 'r': (-.050, .012, .004)}
CU = [v3(0, .275, .098), v3(0, .335, .122), v3(0, .395, .136)]
def esqueleto():
    E = cb.Esqueleto(); E.pon('pelvis', None, (0, .205, -.005)); E.pon('cuello_1', 'pelvis', CU[0]); E.pon('cuello_2', 'cuello_1', CU[1]); E.pon('cabeza', 'cuello_2', CU[2]); E.pon('pico', 'cabeza', (0, .398, .165)); E.pon('cola', 'pelvis', (0, .270, -.130))
    for l, s in (('l', 1), ('r', -1)): E.pon(f'ala_{l}_1', 'pelvis', (s * .074, .270, .050)); E.pon(f'ala_{l}_2', f'ala_{l}_1', (s * .084, .250, -.010)); E.pon(f'pata_{l}_1', 'pelvis', COD[l]); E.pon(f'pata_{l}_2', f'pata_{l}_1', COR[l]); E.pon(f'pie_{l}', f'pata_{l}_2', PIE[l])
    return E.cerrar()
ROPA = {1: ('rojo', 'rojo2', 'dorado'), 2: ('ceniza', 'ceniza2', 'ceniza'), 3: ('negra', 'negra2', 'negra'), 4: ('esclavina2', 'verde', 'esclavina')}
def malla():
    E = esqueleto(); L = []; d = np.random.default_rng(3); cue = fa.reparte(E, ('pelvis', 'cuello_1', 'cuello_2', 'cabeza'), (.275, .325, .380), eje=1, blando=.022)
    for g, (a, b, c) in ROPA.items():
        a, b, c = C[a], C[b], C[c]; ga = g == 4; Z = [(-.150, .292, .014, .020), (-.115, .278, .050, .050), (-.060, .250, .080, .078), (.000, .228, .094, .094), (.055, .226, .086, .092), (.098, .246, .058, .068), (.120, .268, .026, .038)]
        def pinta(V, N, ix, an): m = np.sin(V[:, 2] * 95 + 9 * ru(V, 18, 2, 4)) > .35; q = capa(tono(len(V), a), b, np.clip((.9 if g == 2 else .45) * m + .5 * sua(.3, .9, N[:, 1]) * (g != 2) + .7 * ru(V, 22, 2, 5), 0, 1)); q = capa(q, c, .6 * sua(.02, .10, V[:, 2])); return capa(q, a * .55, .7 * sua(-.2, -.9, N[:, 1]))
        L.append(fa.anillos(E, [(0, y + .012 * ga * (z > 0), z) for z, y, _, _ in Z], [(w, h) for _, _, w, h in Z], 8, pinta, lambda V: cb.pegado(len(V), E['pelvis']), g))
        pe = g == 2; R = [.034, .021, .018, .017] if pe else [.074, .050, .035, .026]; Q = [CU[0] - v3(0, .055, .036), CU[0] + v3(0, .015, .010), CU[1] + v3(0, .010, .003), CU[2] - v3(0, .010, 0)]
        L.append(fa.anillos(E, Q, R, 7, lambda V, N, ix, an: capa(tono(len(V), C['piel'] if pe else c), C['cresta'] if pe else b, np.clip(.45 * (ix % 2) + ru(V, 40, 2, 6), 0, .8)), cue, g, nombre='cuello'))
        fa.bola(E, L, (0, .402, .146), (.0235, .0265, .0320), 'cabeza', lambda X, N: capa(tono(len(X), C['piel'] if pe else c), C['cresta'], .75 * sua(.15, .7, N[:, 2]) * (N[:, 1] < .5)), g, gajos=6)
        for l, s in (('l', 1), ('r', -1)):
            F = cb.eje((s * -.10, -.16, 1)); fa.bola(E, L, (s * .088, .236, -.012), (.020, .054, .092), f'ala_{l}_1', lambda X, N: capa(tono(len(X), a), b, np.clip(.8 * sua(.02, -.08, X[:, 2]) + .6 * (np.sin(X[:, 2] * 120) > .2), 0, 1)), g, F=F, filas=4, gajos=6)
            for j in range(5): an = gr(12 + 17 * j); q = v3(s * .084, .250, -.010); e = v3(s * math.cos(an), .06 - .03 * j, -math.sin(an)); w = v3(s * math.sin(an), 0, math.cos(an)); la = .205 - .016 * j; fa.hoja(E, L, [q + w * .012, q + e * la * .55 + w * .024, q + e * la, q + e * la * .55 - w * .024, q - w * .012], f'ala_{l}_2', capa(tono(5, a), b, np.array([.2, .5, 1, .7, .2])), g, nombre='remera', N=(0, 1, .2))      # las remeras: guardadas (chicas) hasta que abre
            A, B_, H = v3(COD[l]), v3(COR[l]), v3(PIE[l]); fa.tubo(E, L, [A + v3(0, .030, .010), mez(A, B_, .40), B_ + v3(0, .010, .004)], [.044, .032, .012], f'pata_{l}_1', lambda V, ix: capa(tono(len(V), a), b, .4 * (ix % 2)), g, lados=5)
        if ga:      # la esclavina dorada del gallo y las hoces de la cola
            P, D = [], []
            for j in range(12): an = PI2 * j / 12; P.append(CU[0] + v3(.052 * math.sin(an), .010, .052 * math.cos(an))); D.append(v3(math.sin(an) * .55, -1, math.cos(an) * .55 - .15))
            V, N, T, T2, cu, pu = al.puas(P, D, .075, .030, None, 1); L.append(cb.Trozo(V, N, T[::2], capa(tono(len(V), C['esclavina']), C['esclavina2'], pu), (.6, 0, .15, 0), *cb.pegado(len(V), E['cuello_1']), 0, g, T2=T[::2], nombre='esclavina'))
            for j, (x, al_, la) in enumerate(((0, 1.0, 1.0), (.018, .90, .95), (-.018, .92, .96), (.034, .70, .80), (-.034, .72, .80), (.012, .55, .62), (-.012, .50, .60))): q = cb.curva([v3(x * .5, .285, -.130), v3(x, .285 + .135 * al_, -.185 * la), v3(x * 1.4, .285 + .165 * al_, -.275 * la), v3(x * 1.8, .285 + .080 * al_, -.350 * la), v3(x * 2.2, .270 - .010 * al_, -.375 * la)], 8); t = uni(np.gradient(q, axis=0)); w = uni(np.cross(t, (1, 0, 0))) * .75 + v3(1, 0, 0) * (.5 if x >= 0 else -.5); an = np.interp(np.linspace(0, 1, 8), [0, .3, .7, 1], [.008, .021, .018, .002])[:, None]; V, N, T, T2, uv = al.jiron(np.stack([q - w * an, q + w * an], 1)); L.append(cb.Trozo(V, N, T, capa(capa(tono(len(V), C['verde']), C['verde2'], .8 * uv[:, 0] * (.6 + .4 * np.sin(uv[:, 1] * 9 + j))), C['negra'], .6 * sua(.3, 0, uv[:, 1])), (.35, .15, .1, 0), *cb.pegado(len(V), E['cola']), 0, g, T2=T, nombre='hoz'))
    # lo que es de todas: pico, ojos, patas
    for hu, a, b, r in (('cabeza', (0, .402, .170), (0, .394, .208), .0125), ('pico', (0, .392, .166), (0, .388, .194), .0090)): V, N, T = cb.cono(a, b, r, 4, .5); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['pico']), C['pata2'], .5 * (N[:, 1] < 0)), (.5, 0, .1, 0), *cb.pegado(len(V), E[hu]), 0, 0, T2=T, nombre='pico'))
    for l, s in (('l', 1), ('r', -1)):
        fa.bola(E, L, (s * .0215, .410, .152), .0075, 'cabeza', C['cresta2'] * .3 + hexa('#ffa030') * .7, mat=(.2, 0, 0, .10), filas=2, gajos=4, nombre='ojo', parte=1); B_, H = v3(COR[l]), v3(PIE[l]); fa.tubo(E, L, [B_ + v3(0, .006, 0), mez(B_, H, .5), H], [.0095, .0075, .0085], f'pata_{l}_2', lambda V, ix: capa(tono(len(V), C['pata']), C['pata2'], .5 * (ix % 2)), lados=4)
        for an, la in ((-28, .058), (0, .068), (28, .058), (172, .036)): e = v3(math.sin(gr(an)), -.10, math.cos(gr(an))); V, N, T = cb.cono(H + e * .002, H + e * la, .0085, 3, .5); V[:, 1] = np.maximum(V[:, 1], .001); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['pata']), C['pata2'], .4), (.7, 0, 0, 0), *cb.pegado(len(V), E[f'pie_{l}']), 0, 0, T2=T, nombre='dedo'))
        fa.hoja(E, L, [v3(s * .008, .386, .160), v3(s * .016, .382, .156), v3(s * .014, .356, .162), v3(s * .006, .358, .166)], 'cabeza', tono(4, C['cresta']), 6, nombre='barba'); fa.hoja(E, L, [v3(s * .008, .390, .158), v3(s * .020, .384, .152), v3(s * .018, .338, .162), v3(s * .006, .342, .168)], 'cabeza', tono(4, C['cresta']), 4, nombre='barba')
    for g, k, Y in ((6, 1.0, .424), (4, 1.85, .420)): q = [(.176, .404), (.182, .418), (.172, .424), (.170, .442), (.158, .430), (.152, .450), (.140, .432), (.130, .448), (.124, .426), (.112, .430), (.118, .412)]; P = [v3(0, Y - .008 + (y - .416) * k, .146 + (z - .146) * (1 + .25 * (k - 1))) for z, y in q]; fa.hoja(E, L, P, 'cabeza', capa(tono(len(P), C['cresta']), C['cresta2'], .5 * sua(.420, .404, np.array([y for _, y in q]))), g, N=(1, 0, 0), nombre='cresta')
    for j in range(6): x = (-.030, -.018, -.006, .006, .018, .030)[j]; b0_ = v3(x * .5, .278, -.125); e = uni(v3(x * 7, .75 - .05 * abs(j - 2.5), -.62)); w = v3(0, .55, .80) * .5 + v3(1, 0, 0) * .3; la = .120 - .010 * abs(j - 2.5); fa.hoja(E, L, [b0_ - w * .012, b0_ + e * la * .6 - w * .030, b0_ + e * la, b0_ + e * la * .6 + w * .026, b0_ + w * .012], 'cola', capa(tono(5, C['negra']), C['negra2'], np.array([0, .5, 1, .6, 0])), 6, nombre='timonera')
    c = mez(v3(COR['l']), v3(PIE['l']), .45); fa.tubo(E, L, [c - v3(0, .007, 0), c + v3(0, .007, 0)], [.0125, .0125], 'pata_l_2', C['cinta'], 5, lados=5, punta=False, nombre='cinta'); [fa.hoja(E, L, [c + v3(.010, .004, -.006), c + v3(.014, -.004, -.010), c + v3(.034 + .01 * j, -.040 + .012 * j, -.030), c + v3(.028 + .01 * j, -.030 + .014 * j, -.034)], 'pata_l_2', tono(4, C['cinta']), 5, nombre='cinta') for j in (0, 1)]
    return E, L
def bicho(E): return fa.Chico(E, {l: ([f'pata_{l}_1', f'pata_{l}_2', f'pie_{l}'], PIE[l], (0, 0, -1)) for l in 'lr'}, [('cuello_1', 'c1', 'x'), ('cuello_1', 'c1_y', 'y'), ('cuello_2', 'c2', 'x'), ('cuello_2', 'c2_y', 'y'), ('cabeza', 'cab', 'x'), ('cabeza', 'cab_y', 'y'), ('cabeza', 'cab_r', 'z'), ('pico', 'pi', 'x'), ('cola', 'co', 'x'), ('cola', 'co_y', 'y'), ('ala_l_1', 'al', 'z'), ('ala_r_1', 'ar', 'z'), ('ala_l_1', 'al_x', 'x'), ('ala_r_1', 'ar_x', 'x')], escalas=[('ala_l_2', 'reml'), ('ala_r_2', 'remr')], dedo=.066)
CER = .03      # (las remeras guardadas)
def alas(p, a, x=0.0, abre=0.0): p.update(al=a, ar=-a, al_x=x, ar_x=x, reml_e=CER + (1 - CER) * abre, remr_e=CER + (1 - CER) * abre); return p
def cuello(p, dz, dy=0.0):
    """Corre la cabeza `dz` adelante (metros) y la deja derecha."""
    a = math.degrees(math.asin(max(-.9, min(.9, dz / .115)))); p['c1'] = p.get('c1', 0) + a * .75; p['c2'] = p.get('c2', 0) + a * .35 - dy; p['cab'] = p.get('cab', 0) - a * 1.10 + dy - p.get('cabeceo', 0); return p
def tieso(f, L, d=.018):
    """Los tirones de la cabeza de una gallina: quieta, y de golpe a otro lado."""
    v = L[-1][1]
    for a, b in L:
        if f >= a: v = v + (b - v) * min(1.0, (f - a) / d)
    return v
def quieto(f):
    if f >= 1: f = 0.0
    y = tieso(f, [(.08, 32), (.17, 26), (.29, -18), (.38, -44), (.52, -36), (.60, 8), (.74, 30), (.80, 12), (.92, 0)]); p = dict(y=-.002 + .003 * math.sin(PI2 * 3 * f), c1_y=y * .3, c2_y=y * .3, cab_y=y * .5, cab_r=tieso(f, [(.17, 18), (.29, 0), (.52, -20), (.60, 0), (.80, 12), (.92, 0)]), co=3 * math.sin(PI2 * 2 * f)); return alas(cuello(p, tieso(f, [(.08, .012), (.29, -.010), (.60, .016), (.92, 0)])), 0)
def pica(t, base=0.0):
    """Baja, tres picotazos, levanta la cabeza y traga."""
    w = S(.10, .34, t) * (1 - S(1.42, 1.62, t)); k = sum(math.exp(-((t - c) / .045) ** 2) for c in (.46, .74, 1.00)); u = (S(1.62, 1.72, t) - S(1.95, 2.1, t)); p = dict(cabeceo=(34 + 5 * k) * w - 8 * u, c1=(52 + 13 * k) * w - 14 * u, c2=(20 + 4 * k) * w - 8 * u, cab=(-14 - 6 * k) * w - 16 * u, y=-.022 * w, z=-.012 * w, co=-6 * w, cab_y=12 * (S(1.12, 1.16, t) - S(1.30, 1.34, t)), pi=16 * k + 14 * u * max(0, math.sin(PI2 * 6 * t))); return alas(p, 0)
F2 = dict(l=0.0, r=.5)
def anda(f):
    """El paso de gallina: el cuerpo avanza parejo y la cabeza se queda clavada en el aire y después lo alcanza de un tirón."""
    g = (2 * f + .10) % 1; A = .048; dz = A * (2 * S(0, .30, g) - 1) if g < .30 else A * (1 - 2 * (g - .30) / .70); p = dict(y=-.004 + .005 * o(f, .22, 2), x=.007 * o(f, .22), alabeo=3 * o(f, .22), guinada=-3 * o(f, 0), cabeceo=2 + 1.5 * o(f, .1, 2), co=4 * o(f, .15, 2), co_y=4 * o(f, .1)); p['cab_y'] = 3 * o(f, 0); return fa.pisar(alas(cuello(p, dz), 0), f, F2, .60, .30, .050, None, 46)
def corre(f): p = dict(y=.004 + .010 * o(f, .40, 2), x=.008 * o(f, .22), alabeo=5 * o(f, .22), guinada=-5 * o(f, 0), cabeceo=12, co=-8 + 6 * o(f, .15, 2), pi=6); return fa.pisar(alas(cuello(p, .030 + .010 * o(f, .3, 2)), 24 + 8 * o(f, .4, 2), 0, .55), f, F2, .40, .52, .062, None, 60)
def clips(B):
    L = []; H = lambda n, dur, f, bucle=False, fps=24, **k: L.append(al.hornear(B, n, dur, f, bucle, fps, **k)); H('quieto', 4.0, quieto, True, 15); H('picotea', 2.2, pica, fps=24, ev=dict(pica=.46, pica_2=.74, pica_3=1.0)); H('caminar', .56, anda, True, 30, zancada=.30, ev=dict(pie_l=0, pie_r=.28)); H('correr', .30, corre, True, 40, zancada=.52, ev=dict(pie_l=0, pie_r=.15))
    def revuela(t):
        """Salta medio metro a puro aletazo, patas colgando, y cae corriendo."""
        up = max(0.0, 1 - ((t - .46) / .34) ** 2) if .12 < t < .80 else 0.0; w = S(.08, .18, t) * (1 - S(.80, .95, t)); fl = math.sin(PI2 * 8.5 * (t - .10)); p = dict(y=-.030 * S(0, .08, t) * (1 - S(.08, .14, t)) + .42 * up - .022 * math.exp(-((t - .84) / .05) ** 2), cabeceo=-22 * w * (t < .5) - 22 * w * (t >= .5) * (1 - S(.5, .7, t)) + 8 * S(.7, .82, t) * (1 - S(.9, 1.05, t)), co=-20 * w, pi=16 * w); alas(cuello(p, .035 * w), w * (52 + 46 * fl), 0, w)
        for l, s in (('l', 0), ('r', 1.4)): p.update({l + '_s': S(.13, .20, t) * (1 - S(.68, .80, t)), l + '_a': 24 + 26 * math.sin(PI2 * 5 * t + s) * w, l + '_l': .86, l + '_t': 40 * w})
        return p
    H('revolotea', 1.1, revuela, fps=30, ev=dict(aletea=.14, toca=.80))
    def echada(f): p = quieto(f); p.update(y=-.118, cabeceo=-3); [p.update({l + '_z': -.02}) for l in 'lr']; return alas(p, 5)
    H('echada', 4.0, echada, True, 15)
    def canta(t): w = S(.30, .48, t) * (1 - S(1.55, 1.8, t)); a = S(.04, .12, t) * (1 - S(.26, .34, t)); p = dict(y=.012 * w, cabeceo=-14 * w, co=-8 * w, cab_r=5 * w * math.sin(PI2 * 7 * t)); cuello(p, -.012 * w + .01 * a); p['c1'] += 6 * w; p['cab'] += -20 * w; p['pi'] = 24 * w * (.75 + .25 * math.sin(PI2 * 11 * t)); return alas(p, a * (58 + 40 * math.sin(PI2 * 9 * t)) + 4 * w, 0, a)
    H('canta', 2.0, canta, fps=24, ev=dict(aletea=.08, canta=.46))
    def muere(t):
        u = S(.05, .30, t); te = math.exp(-max(0, t - .3) * 2.4); p = dict(alabeo=88 * u, x=-.05 * u, y=.06 * math.sin(math.pi * min(1, t / .3)) - .118 * u, c1=20 * u, c2=26 * u, cab=10 * u, c1_y=20 * u, pi=14 * u, co=-10 * u, hondo=1); [p.update({l + '_s': u, l + '_a': 10 * u + 30 * te * math.sin(t * 40 + i * 2) * u, l + '_l': .92, l + '_t': 50 * u}) for i, l in enumerate('lr')]; q = 40 * te * max(0, math.sin(t * 44)) * u; alas(p, 0, 0, .9 * u); p.update(ar=0, al=(16 + q) * u, al_x=-14 * u, remr_e=CER); return p
    H('morir_1', 1.4, muere, fps=24, ev=dict(cae=.30)); return L
def ficha(E, K): z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); return dict(id=ID, talla=1.0, alto=ALTO, peso=.05, nota='Fauna de corral: 44 cm. Un solo nivel. El gallo es la variante de la cresta grande y la cola de hoces.', cortes=False, variantes=[dict(n='colorada', grupos=[1, 5, 6], peso=5, nota='con la cinta roja en la pata'), dict(n='pelada', grupos=[2, 6], peso=3, nota='de cogote pelado'), dict(n='negra', grupos=[3, 5, 6], peso=2), dict(n='gallo', grupos=[4], peso=1, talla=1.18, nota='uno por corral; es el único que canta')], cadenas=[], luces={}, mira=dict(huesos=dict(cuello_1=.2, cuello_2=.2, cabeza=.5), giroMax=80, alzaMax=30),
    acciones=dict(quieto=ac('quieto', .12), espera=[ac('picotea', .12, cada=[2, 7], nota='tres picotazos y traga (pica, pica_2, pica_3)'), ac('canta', .12, cada=[20, 60], solo='gallo', nota='aletea y canta (aletea, canta): solo el gallo')], comer=ac('picotea', .12), revolotea=ac('revolotea', .06, nota='salta .42 m aleteando y cae (aletea, toca): cuando alguien se le viene encima, antes de correr'), echada=ac('echada', .3, nota='bucle: en el nido'), morir=[ac('morir_1', .05, queda=True)]), marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=2.0), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=2.0)], mezclaMarchas=.08)
HUESOS = ['pelvis', 'cuello_1', 'cuello_2', 'cabeza', 'pico', 'cola', 'ala_l_1', 'ala_r_2', 'pata_l_2', 'pie_r']; CLIPS = ['quieto', 'quieto_2', 'picotea', 'comer', 'caminar', 'correr', 'huir', 'revolotea', 'echada', 'canta', 'morir_1']
def exportar(E, L): K = clips(bicho(E)); d = ficha(E, {k['n']: k for k in K}); al.guarda(f'{cb.SALIDA}/{ID}.c3d', ID, ALTO, cb.juntar(L), E, K, extra=dict(cadenas=[], peso=d['peso'], mira=d['mira']), alias=dict(quieto_2='picotea', comer='picotea', huir='correr')); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, CLIPS, perdona=('no mira a +Z',))
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, perdona=('no mira a +Z',)) else 1)
    E, L = malla(); P = fa.ver(L, ID, None, variantes=VARIANTES); B = bicho(E); K = {k['n']: k for k in clips(B)} if q in ('ver', 'clips') else {}
    if q == 'ver': I = []; [I.append(cb.foto(P, az, el, 900, (470, 470), (0, .24, -.04), 2, 'taller', V=X[0], N=X[1], grupos=VARIANTES[g])) for g, az, el in (('colorada', 50, 18), ('pelada', -60, 14), ('negra', 20, 20), ('gallo', 60, 14)) for X in [al.puesta(E, P, K['quieto'], 0)]]; cb.guardar(cb.pegar(I, 4), cb.TMP + '/gn_ver.png')
    if q == 'clips':
        F = []; print('  no llega', {k: round(v, 3) for k, v in B.lejos.items()})
        for n, k in K.items(): m = len(k['q']) - 1; print(n, round(k['dur'], 2), 'lo más bajo', al.mas_hondo(E, P, k, [1, 6], 1)); F.append(al.tira(P, E, k, [int(round(i * m / (9 if k['bucle'] else 8))) for i in range(9)], az=62, el=16, ppm=230, tam=(210, 175), centro=(0, .27, 0), col=9, grupos=VARIANTES['gallo' if n == 'canta' else 'colorada']))
        cb.guardar(np.concatenate(F), cb.TMP + '/gn_clips.png')
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
