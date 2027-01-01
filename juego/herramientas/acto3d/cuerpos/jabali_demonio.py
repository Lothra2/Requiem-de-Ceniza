"""El jabalí de Yhuantl y el Grande (acto 3, 1 ene 2027): todo el peso en los hombros, la cabeza una cuña con cuatro colmillos (los de arriba se le enroscan hacia la frente) y una crin de cerdas con la punta clara, que es lo que se ve en lo
oscuro. El Grande es del tamaño de un buey: musgo en el lomo, un helecho y hongos que le nacieron encima, un ojo ciego, un colmillo partido y una lanza vieja de la gente de la selva, con las mismas vueltas de cal, que nadie pudo sacarle.
    $PY jabali_demonio.py ver | clips <nombres|todos> | exportar | comprobar      ('misma' no lo vuelve a esculpir)
Grupos: 1 el pelo pardo, 2 el pelo gris, 3 los cuatro colmillos, 4 lo del Grande (musgo, lanza, colmillo roto), 5 los colmillos largos del campeón, 6 el ojo bueno de la izquierda (el Grande no lo tiene).
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, sahrim_bestias as sb
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa, capa, tono, UP, PI2, S, o, esp
ID = 'jabali_demonio'; ALTO = 1.12
C = {k: hexa(v) for k, v in dict(pelo='#574436', lomo='#2d231d', claro='#b0977a', crin='#36271f', punta='#dcb888', pelo_b='#5a534c', lomo_b='#35312f', claro_b='#a39a8c', crin_b='#2e2a29', punta_b='#d9d2c2', hondo='#160d09', hocico='#9a6a5c', hocico2='#5c3a33', casco='#2a201a', barro='#6a3a28', barro2='#46251b', carne='#7a2a24', cicatriz='#b98a78', colmillo='#eadfc4', colmillo2='#8d7350', ojo='#ffb04a', ciego='#cfc8ba', musgo='#43561f', musgo2='#6c8032', musgo3='#1e2b0e', hoja='#3f7028', hoja2='#8fb34c', hongo='#e9dcbd', hongo2='#b06a3c', palo='#8d7c64', palo2='#c2b59c', cal='#d8cfba', ocre='#8c2f1b', hueso='#d9cdb0', pluma='#22242c', flor='#c03a2a').items()}
KH, PIV, RH = 1.34, v3(0, .700, .730), rx(gr(9)); Hh = lambda p: PIV + RH @ ((v3(p) - PIV) * KH); iH = lambda V: PIV + ((np.asarray(V, float) - PIV) @ RH) / KH      # la cabeza se piensa a su medida y se pone agrandada y gacha
J = {k: np.array(v, float) for k, v in dict(pelvis=(0, .66, -.50), lomo_2=(0, .71, -.32), lomo_3=(0, .74, -.10), lomo_4=(0, .75, .12), lomo_5=(0, .72, .32), cuello_1=(0, .705, .48), cuello_2=(0, .700, .610), cabeza=(0, .700, .730),
    esc=(.095, .80, .34), hum=(.182, .540, .440), rad=(.186, .375, .330), man=(.178, .190, .368), ded=(.176, .070, .360), pun=(.176, .020, .420), fem=(.125, .620, -.500), tib=(.188, .435, -.390), met=(.168, .275, -.590), dtr=(.165, .070, -.565), ptr=(.165, .020, -.505)).items()}; J['quijada'], J['oreja'] = Hh((0, .610, .875)), Hh((.088, .835, .785))
COLA = [v3(0, .700, -.705), v3(0, .620, -.765), v3(0, .510, -.780), v3(0, .400, -.770)]
def esqueleto():
    E = cb.Esqueleto(); q = J; [E.pon(a, b, q[a]) for a, b in zip(('pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cabeza', 'quijada'), (None, 'pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cabeza'))]; E.fin[E['quijada']] = Hh((0, .535, 1.14))
    [E.pon(f'cola_{i + 1}', 'pelvis' if i == 0 else f'cola_{i}', COLA[i], fin=COLA[i + 1]) for i in range(3)]
    for l, m in (('l', v3), ('r', esp)):
        E.pon('oreja_' + l, 'cabeza', m(q['oreja']), fin=m(Hh((.150, .925, .745)))); [E.pon(n, p, m(q[a]), fin=m(q[b])) for n, p, a, b in ((f'pata_d{l}_1', 'lomo_5', 'esc', 'hum'), (f'pata_d{l}_2', f'pata_d{l}_1', 'hum', 'rad'), (f'pata_d{l}_3', f'pata_d{l}_2', 'rad', 'man'), (f'pata_d{l}_4', f'pata_d{l}_3', 'man', 'ded'), (f'dedos_d{l}', f'pata_d{l}_4', 'ded', 'pun'), (f'pata_t{l}_1', 'pelvis', 'fem', 'tib'), (f'pata_t{l}_2', f'pata_t{l}_1', 'tib', 'met'), (f'pata_t{l}_3', f'pata_t{l}_2', 'met', 'dtr'), (f'pata_t{l}_4', f'pata_t{l}_3', 'dtr', 'ptr'))]
    sb.cadena_de(E, 'tela_lanza', 'lomo_4', CLAVA + DCLAVA * .60, (0, -1, 0), .26, 2); return E.cerrar()
CLAVA, DCLAVA = v3(.085, 1.000, .050), uni(v3(.34, .86, -.38))                                         # por dónde entró la lanza y para dónde quedó

# ------------------------------------------------------------------ el barro
def cuerpo(b):
    b.perfil([(-.760, .690, .580, .640, .030, 2, 2), (-.695, .785, .430, .600, .130, 2, 2), (-.560, .860, .360, .580, .190, 2.2, 2), (-.350, .915, .330, .580, .212, 2.3, 2), (-.100, .985, .305, .585, .238, 2.2, 2), (.120, 1.070, .290, .600, .258, 2, 2), (.270, 1.110, .295, .620, .262, 2, 2), (.420, 1.075, .325, .640, .240, 2, 2), (.560, .990, .385, .650, .205, 2, 2), (.690, .900, .450, .660, .170, 2, 2), (.800, .815, .530, .670, .100, 2, 2)], k=.05)
    b.huevo((0, 1.050, .235), (.090, .095, .185), rx(gr(4)), k=.07); b.huevo((.160, .665, .365), (.108, .260, .165), rz(gr(-5)) @ rx(gr(-8)), k=.045, par=True); b.huevo((.135, .590, -.515), (.108, .200, .175), rx(gr(10)), k=.045, par=True)          # la cruz, las paletillas y los perniles
    b.huevo((0, .340, .060), (.160, .070, .330), k=.08); b.hueso(J['hum'] + v3(-.02, .05, -.02), J['rad'], .104, .072, k=.05, par=True); b.hueso(J['rad'], J['man'] + v3(0, .03, 0), .066, .042, k=.03, par=True); b.huevo(J['man'], (.045, .052, .047), k=.02, par=True)
    b.lonja(J['fem'], J['tib'], .140, .090, (1, 0, 0), .78, k=.05, par=True); b.hueso(J['tib'], J['met'] + v3(0, .03, .01), .080, .042, k=.04, par=True); b.huevo(J['met'] + v3(0, .005, -.008), (.038, .054, .046), k=.02, par=True)
    for a, c in (('man', 'ded'), ('met', 'dtr')): b.hueso(J[a], J[c], .038, .035, k=.02, par=True); b.huevo(J[c], (.041, .036, .043), k=.015, par=True)
    for c in ('pun', 'ptr'):      # la pezuña partida y los dos espolones
        q = J[c] * [1, 0, 1]
        for s in (1, -1): b.hueso(q + v3(.022 * s, .036, -.022), q + v3(.026 * s, .018, .044), .0265, .0145, k=.005, par=True); b.hueso(q + v3(.030 * s, .088, -.072), q + v3(.034 * s, .054, -.092), .0140, .0080, k=.006, par=True)
        b.hueso(q + v3(0, .072, -.040), q + v3(0, .032, -.010), .037, .033, k=.02, par=True)
    for z, l_ in ((.520, .20), (.440, .24), (.600, .15)): b.tubo([(.10, .98 - .5 * (z - .44), z), (.215, .72, z + .02), (.16, .70 - l_, z - .02)], (0, 0), op='surco', am=.012, k=.022, par=True)      # los pliegues del cuello
    for i in range(4): b.tubo([(.19, .80 - .02 * i, -.02 - .095 * i), (.235, .62, -.05 - .100 * i), (.19, .43, -.03 - .095 * i)], (0, 0), op='surco', am=.007, k=.022, par=True)                      # y las costillas
    # la cabeza: una cuña, la frente larga, el disco del hocico, los cachetes
    b.entra(RH.T, PIV - RH @ PIV * KH, KH); b.huevo((0, .745, .850), (.108, .108, .140), rx(gr(18)), k=.05); b.tubo([(0, .735, .900), (0, .665, 1.050), (0, .600, 1.190)], (.092, .072, .058), k=.05); b.huevo((0, .585, 1.235), (.064, .058, .027), rx(gr(-14)), k=.014); b.huevo((.084, .650, .880), (.056, .094, .094), k=.045, par=True); b.hueso((.050, .600, 1.000), (.046, .575, 1.130), .032, .028, k=.03, par=True)
    b.hueso((.030, .822, .910), (.084, .798, .862), .026, .021, k=.016, par=True); b.huevo((.083, .757, .917), (.021, .017, .024), op='-', k=.012, par=True)
    for s in (1, -1): b.huevo((.0235 * s, .590, 1.262), (.0125, .0165, .016), op='-', k=.005)
    b.tubo([(0, .690, 1.050), (0, .640, 1.150)], (.006, .006), op='surco', am=.010, k=.012); [b.tubo([(.030, .668 - .022 * i, 1.080 + .040 * i), (.062, .625 - .022 * i, 1.060 + .040 * i)], (0, 0), op='surco', am=.008, k=.009, par=True) for i in range(3)]; b.sale()
def quijada(b): b.entra(RH.T, PIV - RH @ PIV * KH, KH); b.tubo([(0, .600, .900), (0, .560, 1.030), (0, .535, 1.155)], (.058, .042, .028), k=.03); b.huevo((.050, .612, .900), (.030, .050, .060), k=.03, par=True); b.huevo((.030, .570, 1.085), (.022, .020, .030), k=.02, par=True); b.sale()
def pinta(pe, lo, cl, cr):
    def f(V, N, hon):
        x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; n1, n2, n3 = ru(V, 4, 3, 1), ru(V, 13, 3, 4), ru(V * [1, .32, .55], 46, 2, 9); c = capa(tono(len(V), pe), lo, np.clip(.95 * sua(.15, .85, N[:, 1]) * (y > .40) + .55 * n1, 0, 1)); pa = sua(.50, .36, y) * (z < .70) + .8 * sua(.05, -.6, N[:, 1]) * sua(.26, .40, y) * (z < .75)
        c = capa(c, cl, .70 * np.clip(pa * sua(.15, .28, y), 0, 1)); c = capa(c, cl, .55 * sua(.1, .55, n3 + .25 * n2)); vh = iH(V); xh, yh, zh = np.abs(vh[:, 0]), vh[:, 1], vh[:, 2]; cab = sua(.76, .86, zh); ca = cab * sua(.055, .095, xh) * sua(.80, .72, yh) * sua(1.06, .96, zh); c = capa(c, cl, .95 * np.clip(ca, 0, 1)); c = capa(c, lo, .75 * cab * sua(.055, .02, xh) * sua(.62, .70, yh)); ho = sua(1.195, 1.222, zh); c = capa(c, C['hocico2'], sua(1.06, 1.17, zh) * .8); c = capa(c, C['hocico'], ho)
        pata = sua(.34, .22, y); c = capa(c, lo, .80 * pata); c = capa(c, C['barro'], .80 * sua(.19, .07, y + .05 * n2)); c = capa(c, C['barro2'], .7 * sua(.37, .28, y + .05 * n2) * sua(0, -.5, N[:, 1]) * (z < .7)); c = capa(c, C['casco'], sua(.052, .040, y)); c = capa(c, C['hondo'], .9 * np.clip(-hon * 1.5, 0, 1)); c = capa(c, cl, .30 * np.clip(hon, 0, 1)); moj = ho + .5 * sua(.05, .03, y)
        return np.clip(c * (1 + .20 * n3 + .08 * n2)[:, None], 0, 1), np.stack([np.clip(.84 - .50 * moj, .3, 1), 0 * y, .04 + .05 * ho, 0 * y], 1)
    return f
def cinta(E, V, H, W):
    """La panza y los costados no son de las patas: lo que una pata agarra lejos de su hueso pasa al lomo que tiene encima (ver camello.py)."""
    n = len(E); D = np.zeros((len(V), n)); np.add.at(D, (np.arange(len(V))[:, None].repeat(H.shape[1], 1), H), W); LO = ['pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5']; zs = np.array([(E.pos(a)[2] + E.pos(b)[2]) / 2 for a, b in zip(LO, LO[1:] + ['cuello_1'])]); u = np.interp(V[:, 2], zs, range(5)); i = np.minimum(u.astype(int), 3); f = u - i; caen = np.zeros(len(V))
    for b, q in enumerate(E.n):
        if q[:4] not in ('pata', 'dedo'): continue
        r0, r1 = {'1': (.13, .22), '2': (.10, .17), '3': (.08, .13), '4': (.08, .13), 'l': (.10, .16), 'r': (.10, .16)}[q[-1]]; a, e = E.a[b], np.asarray(E.fin[b] if E.fin[b] is not None else E.a[b], float); k = np.clip(((V - a) @ (e - a)) / max(1e-9, (e - a) @ (e - a)), 0, 1); d = np.linalg.norm(V - a - k[:, None] * (e - a), axis=1); g = D[:, b] * (1 - sua(r1, r0, d)); D[:, b] -= g; caen += g
    for w, j in ((1 - f, i), (f, i + 1)): np.add.at(D, (np.arange(len(V)), np.array([E[q] for q in LO])[j]), caen * w)
    H = np.argsort(-D, axis=1)[:, :4]; W = np.take_along_axis(D, H, 1); return H, W / W.sum(1, keepdims=True)
VARIANTES = {'pardo': [1, 3, 6], 'gris': [2, 3, 6], 'colmillon': [1, 5, 6], 'grande': [2, 4]}
def colmillo(J_, P, r, hueso, g, roto=False, n=7, lados=5):
    C_ = cb.curva([Hh(p) for p in P], n); R = np.linspace(1, .12 if not roto else .80, n) ** .8 * r * KH; V, N, T, T2, ix, an = al.manga(C_, R, lados, (0, 1, .3), [0, 2, 4, n - 1], 1, not roto); u = ix / (n - 1); J_.pone(V, N, T, capa(capa(tono(len(V), C['colmillo']), C['colmillo2'], .85 * sua(.35, .0, u)), C['hondo'], .5 * sua(.08, 0, u) + (.35 * sua(.93, 1, u) if roto else 0)), (.30, 0, .08, 0), hueso, 1, g, T2, 'colmillo')
def malla(h=.0095, puntos=2350):
    E = esqueleto(); J_ = sb.Junta(E); b = Barro(); cuerpo(b); campo = b.d; quien = [n for n in E.n if not n.startswith(('quijada', 'oreja', 'tela', 'cola'))]; pes = {}
    def HW(X, F):
        if 'HW' not in pes: pes['HW'] = cinta(E, X, *cb.pesos_por_dentro(E, campo, X, F, quien, h=.016, blando=.5, base=.008))
        return pes['HW']
    fino = lambda V: 1 + .9 * sua(.78, .92, V[:, 2]) + .5 * sua(.26, .15, V[:, 1]); A = (C['pelo'], C['lomo'], C['claro'], C['crin']); B_ = (C['pelo_b'], C['lomo_b'], C['claro_b'], C['crin_b'])
    ps = [J_.blando(b, puntos, pinta(*q), h, fino, HW, parte=0, grupo=g, nombre='cuerpo') for g, q in ((1, A), (2, B_))]
    q = Barro(); quijada(q); [J_.blando(q, 130, lambda V, N, hon, a=a, c_=c_: (capa(tono(len(V), a), c_, .8 * sua(.95, .88, V[:, 2])), (.8, 0, .05, 0)), .006, None, None, 'quijada', 1, g, 'quijada') for g, a, c_ in ((1, C['lomo'], C['claro']), (2, C['lomo_b'], C['claro_b']))]
    for l, m in (('l', v3), ('r', esp)):
        sb.ojo_puesto(J_, m(Hh((.0870, .757, .915))), .0220, m((.80, .22, .52)), '#ffb04a', .55, 'cabeza', filas=4, gajos=7, lejos=1.5, grupo=6 if l == 'l' else 0)
        for g, a in ((1, C['pelo']), (2, C['pelo_b'])):
            P = np.array([m(Hh(p)) for p in ((.060, .838, .820), (.104, .815, .775), (.078, .842, .760), (.118, .890, .768), (.100, .905, .745), (.158, .945, .728))]); T = np.array([(0, 1, 3), (0, 3, 4), (4, 3, 5), (1, 2, 3), (2, 4, 3), (0, 4, 2)], np.int32); N0 = cb.normales_malla(P, T); c0 = np.stack([C['hondo'], a, a, a * .8, a, C['claro'] if g == 1 else C['claro_b']]); T = T if l == 'l' else T[:, ::-1]; J_.pone(P, N0 if l == 'l' else -N0 * 1, T, c0, (.85, 0, .25, 0), 'oreja_' + l, 1, g, T, 'oreja')
        # los de abajo salen de la quijada hacia arriba; los de arriba nacen del hocico y se enroscan hacia la frente
        for g, k in ((3, 1.0), (5, 1.42)): colmillo(J_, [m(p) for p in ((.045, .565, 1.085), (.092 + .01 * k, .590, 1.120), (.118 + .02 * k, .655 + .03 * (k - 1), 1.120 + .02 * k), (.112 + .03 * (k - 1), .700 + .075 * k, 1.075 - .05 * (k - 1)))], .0240 * (1 + .25 * (k - 1)), 'quijada', g); colmillo(J_, [m(p) for p in ((.046, .620, 1.050), (.082, .672, 1.072), (.092, .735 + .05 * (k - 1), 1.050), (.082, .775 + .06 * (k - 1), 1.000 - .03 * (k - 1)))], .0200 * (1 + .25 * (k - 1)), 'cabeza', g, n=7)
    colmillo(J_, [(.045, .565, 1.085), (.110, .590, 1.130), (.165, .665, 1.140), (.185, .790, 1.085), (.150, .900, 1.010)], .0270, 'quijada', 4, n=9, lados=6); colmillo(J_, [(-.045, .565, 1.085), (-.100, .588, 1.125), (-.128, .632, 1.130)], .0250, 'quijada', 4, True, 5, 6); colmillo(J_, [(.040, .625, 1.050), (.076, .705, 1.080), (.082, .800, 1.045), (.060, .870, .965), (.040, .865, .905)], .0200, 'cabeza', 4, n=8); colmillo(J_, [(-.040, .625, 1.050), (-.070, .695, 1.078), (-.076, .740, 1.066)], .0195, 'cabeza', 4, True, 5)
    # ---- las cerdas: la crin del lomo (lo más largo del cuerpo), los cachetes, los codos, la panza y la cola
    d = np.random.default_rng(5); R = []
    Z_ = np.linspace(.98, -.64, 54)
    for i, z in enumerate(Z_):
        la = np.interp(z, [-.64, -.30, .02, .28, .55, .80, .98], [.085, .125, .210, .285, .255, .165, .075])
        for x in ((0, .026, -.026) if i % 2 else (.013, -.013, .044, -.044)): R.append((v3(x + d.normal(0, .005), .66, z), v3(x * .5, 1, 0), v3(d.normal(0, .16) + x * 5, .62, -1), la * d.uniform(.75, 1.25) * (1 - 5.5 * abs(x)), .046, .66, 0))
    for k in range(40): sg = 1 if k % 2 else -1; q_ = Hh((0, d.uniform(.60, .74), d.uniform(.83, .97))); R.append((q_, v3(sg, d.uniform(-.5, .1), 0), v3(sg * .55, -.72, -.55), .150 * d.uniform(.75, 1.3), .042, .34, 1))
    for k in range(130): sg = 1 if k % 2 else -1; R.append((v3(0, d.uniform(.42, .90), d.uniform(-.62, .62)), v3(sg, d.uniform(-.2, .5), d.normal(0, .1)), v3(sg * .1, -.50, -1), .135 * d.uniform(.75, 1.35), .040, .15, 2))
    for k in range(30): sg = 1 if k % 2 else -1; R.append((v3(sg * d.uniform(.01, .11), .55, d.uniform(-.30, .55)), v3(0, -1, 0), v3(d.normal(0, .2), -.6, -1), .105 * d.uniform(.7, 1.3), .042, .42, 1))
    ori, dire = np.array([r[0] for r in R], float), np.array([uni(v3(r[1])) for r in R]); t = cb.rayos(campo, ori, dire, .62, 500); bien = np.where(t < .60)[0]; P = (ori + dire * t[:, None])[bien]; NN = b.n(P); q = [R[i] for i in bien]; V, N, T, u, cual, T1 = cb.mechones(P, NN, np.array([uni(r[2]) for r in q]), np.array([r[3] for r in q]), np.array([r[4] for r in q]), np.array([r[5] for r in q]), .10, .25, filas=(0, .5), lomo=.34, hunde=.010, semilla=8); H, W = cb.pesos_de(V, ps[0].V, ps[0].H, ps[0].W); ti = np.array([r[6] for r in q])[cual]; to = d.uniform(.78, 1.18, len(bien))[cual][:, None]
    for g, (pe, lo, cl, cr), pu in ((1, A, C['punta']), (2, B_, C['punta_b'])):
        K = capa(tono(len(V), cr), pu, .95 * sua(.35, .95, u) * (ti == 0)); K = np.where((ti == 1)[:, None], capa(tono(len(V), cl), pu, .6 * u), K); K = np.where((ti == 2)[:, None], capa(tono(len(V), lo), pe, .9 * u) * 1.06, K); J_.pone(V, N, T, K * to, (.78, 0, .22, 0), None, 0, g, T1, 'cerdas', HW=(H, W))
        V2, N2, T2_, T3, ix, an = al.manga(cb.curva(COLA, 6), [.026, .019, .014, .012, .020, .006], 5, (1, 0, 0), [0, 2, 4, 5], 2, .8); w = ix / 5 * 3; HH = np.tile([E['cola_1'], E['cola_2'], E['cola_3'], 0], (len(V2), 1)); WW = np.stack([sua(1.4, .8, w), sua(.8, 1.4, w) * sua(2.4, 1.8, w), sua(1.8, 2.4, w), 0 * w], 1) + 1e-6; J_.pone(V2, N2, T2_, capa(tono(len(V2), pe), lo, sua(2, 5, ix)), (.85, 0, .05, 0), None, 0, g, T3, 'cola', HW=(HH, WW / WW.sum(1, keepdims=True)))
        pc = np.array([v3(0, .470, -.780) + v3(d.normal(0, .012), d.normal(0, .02), d.normal(0, .01)) for _ in range(6)]); V2, N2, T2_, u2, _, T3 = cb.mechones(pc, np.array([uni(v3(math.cos(a), 0, math.sin(a))) for a in np.arange(6) * 1.05]), np.tile([0, -1.0, 0], (6, 1)), .15, .034, .25, .0, .2, filas=(0, .5), semilla=4); J_.pone(V2, N2, T2_, capa(tono(len(V2), cr), pu, .8 * u2), (.8, 0, .2, 0), 'cola_3', 0, g, T3, 'cola')
    grande(J_, b, ps[0], d); sb.aire(J_, VARIANTES.values(), .018, .36); return E, J_.L
def grande(J_, b, pi, d):
    """Lo del Grande: un colchón de musgo que le sigue el lomo, lo que le nació encima, las cicatrices y la lanza."""
    E = J_.E; V, N, T = b.cocer(.014); m = np.clip(sua(.10, .55, N[:, 1]) * sua(.76, .90, V[:, 1]) * sua(.60, .44, V[:, 2]) * sua(-.74, -.60, V[:, 2]) * (.55 + 1.1 * ru(V, 7, 3, 41)) * 1.5, 0, 1); m *= sua(.045, .10, np.linalg.norm(V - CLAVA, axis=1)); gru = ru(V, 24, 2, 43); X = V + N * (-.010 + m * (.036 + .026 * gru))[:, None]; ok = (m[T] > .10).all(1); F = T[ok]; us = np.unique(F); g = np.full(len(V), -1); g[us] = np.arange(len(us)); F = g[F]; X, m_, gr_ = X[us], m[us], gru[us]; Nn = cb.normales_malla(X, F)
    K = capa(capa(tono(len(X), C['musgo']), C['musgo2'], np.clip(.75 * sua(-.1, .5, gr_) + .25 * sua(.6, 1, Nn[:, 1]), 0, 1)), C['musgo3'], .9 * sua(.45, .12, m_)); X2, N2, F2, D2 = cb.pareja(X, Nn, F, 620, None, dict(c=cb.lineal(np.clip(K, 0, 1)))); H, W = cb.pesos_de(X2, pi.V, pi.H, pi.W); p = J_.pone(X2, N2, F2, cb.srgb(D2['c']), (.95, 0, .12, 0), None, 0, 4, None, 'musgo', HW=(H, W)); al.ligera(p, 260)
    ix = np.where(m > .45)[0]; ix = ix[d.permutation(len(ix))[:70]]; V3, N3, T3, u, cual, T1 = cb.mechones(X[g[ix]], N[ix], np.stack([d.normal(0, .6, len(ix)), 0 * ix - .2, -np.ones(len(ix))], 1), d.uniform(.040, .085, len(ix)), .050, .45, .25, .4, filas=(0, .5), lomo=.3, hunde=.012, semilla=12); J_.pone(V3, N3, T3, capa(capa(tono(len(V3), C['musgo3']), C['musgo'], u), C['musgo2'], .9 * sua(.5, 1, u)), (.95, 0, .25, 0), None, 0, 4, T1, 'musgo', HW=cb.pesos_de(V3, pi.V, pi.H, pi.W))
    P = []; L_ = []                                                                                    # las barbas de musgo que le cuelgan de los costados
    for k in range(18): sg = 1 if k % 2 else -1; z = d.uniform(-.55, .38); o_ = v3(0, d.uniform(.72, .84), z); t = cb.rayos(b.d, o_[None], v3(sg, .12, 0)[None], .6, 300)[0]; P.append(o_ + uni(v3(sg, .12, 0)) * t); L_.append(d.uniform(.12, .26))
    P = np.array(P); V3, N3, T3, u, cual, T1 = cb.mechones(P, b.n(P), np.tile([0, -1.0, -.1], (len(P), 1)), np.array(L_), .046, .22, .2, .25, filas=(0, .4, .75), lomo=.15, hunde=.006, semilla=14); J_.pone(V3, N3, T3, capa(capa(tono(len(V3), C['musgo']), C['musgo2'], .8 * u), C['musgo3'], .4 * sua(.25, 0, u)), (.95, 0, .35, 0), None, 0, 4, T1, 'musgo', HW=cb.pesos_de(V3, pi.V, pi.H, pi.W))
    def hoja_(a, v, l, w, c1, c2, cae, hueso, dos=5):
        a, v = v3(a), uni(v3(v)); la = uni(np.cross(v, UP)); Q = [a + v * l * t - UP * cae * l * t * t for t in np.linspace(0, 1, dos)]; X = []; cc = []
        for i, q in enumerate(Q): t = i / (dos - 1); wi = w * math.sin(math.pi * min(1, .18 + t * .82)) ** .7 * (1 if i < dos - 1 else .05); X += [q - la * wi, q + UP * .010, q + la * wi]; cc += [c1, mez(c1, c2, .6), c2 if t > .5 else c1]
        F = [t for i in range(dos - 1) for t in ((3 * i, 3 * i + 1, 3 * i + 4), (3 * i, 3 * i + 4, 3 * i + 3), (3 * i + 1, 3 * i + 2, 3 * i + 5), (3 * i + 1, 3 * i + 5, 3 * i + 4))]; X, F = np.array(X), np.array(F, np.int32); n_ = cb.normales_malla(X, F); F = F if n_[:, 1].mean() > 0 else F[:, ::-1]; n_ = n_ if n_[:, 1].mean() > 0 else -n_; J_.pone(X, n_, F, np.array(cc), (.55, 0, .45, 0), hueso, 0, 4, F, 'hoja')
    alto = lambda x, z: v3(x, .6 + cb.rayos(b.d, v3(x, .6, z)[None], v3(0, 1, 0)[None], .8, 500)[0], z)
    c0 = alto(-.035, -.16); [hoja_(c0 + v3(0, .02, 0), (math.cos(a), .95, math.sin(a)), .25 * (.8 + .4 * ((i * 7) % 5) / 5), .022, C['hoja'], C['hoja2'], .62, 'lomo_3') for i, a in enumerate(np.arange(7) * PI2 / 7 + .3)]                                      # el helecho
    c1 = alto(.075, -.38); [hoja_(c1 + v3(0, .015, 0), (math.cos(a), 1.0 if i < 5 else 1.8, math.sin(a)), .135 if i < 5 else .085, .026, C['hoja'] if i < 5 else C['flor'], C['hoja2'] if i < 5 else C['flor'] * 1.35, .35, 'lomo_2', 4) for i, a in enumerate(list(np.arange(5) * PI2 / 5) + [.5, 2.6, 4.6])]                                              # una flor de las que viven del aire
    for x, z, r in ((-.115, .100, .046), (-.150, .030, .036), (-.100, .175, .030), (-.135, -.060, .028)):
        q = alto(x, z); Vh, Nh, Th = cb.esfera(4, 8); up = Vh[:, 2]; Vh = np.stack([Vh[:, 0], np.where(up > 0, up * .62, up * .12), Vh[:, 1]], 1); J_.pone(q + v3(-.012, .026, 0) + Vh * r @ rz(gr(-22)), cb.normales_malla(Vh, Th) * (1 if (cb.normales_malla(Vh, Th) * Vh).sum() > 0 else -1), Th if (cb.normales_malla(Vh, Th) * Vh).sum() > 0 else Th[:, ::-1], capa(tono(len(Vh), C['hongo']), C['hongo2'], .8 * sua(.35, .62, Vh[:, 1])), (.6, 0, .25, 0), 'lomo_4', 0, 4, Th[::2], 'hongo')
    # la lanza: la misma de la gente de la selva, gris de años, astillada arriba, con su vuelta de ocre y un trapo de plumas
    Q = [CLAVA - DCLAVA * .10 + DCLAVA * l_ + v3(.006 * math.sin(l_ * 9), 0, .006 * math.cos(l_ * 7)) for l_ in np.linspace(0, .92, 9)]; V, N, T, T2, ix, an = al.manga(Q, [.0210, .0215, .0205, .0210, .0200, .0200, .0190, .0180, .0060], 6, (0, 0, 1), [0, 4, 8], 2, True); K = capa(capa(tono(len(V), C['palo']), C['palo2'], .7 * sua(-.1, .4, ru(V, 40, 2, 3))), C['musgo'], .7 * sua(.35, .05, ix / 8)); K = capa(K, C['cal'], .9 * np.isin(ix, (4,))); J_.pone(V, N, T, K, (.85, 0, 0, 0), 'lomo_4', 11, 4, T2, 'lanza')
    for l_, r, c_ in ((.085, .032, C['ocre']), (.120, .030, C['ocre'] * .8), (.460, .027, C['cal']), (.500, .027, C['cal']), (.660, .026, C['ocre']), (.695, .026, C['ocre'] * .8)): V, N, T, T2, ix, an = al.manga([CLAVA + DCLAVA * (l_ + q) for q in (-.011, -.006, .006, .011)], [.010, r, r, .010], 6, (0, 0, 1), [0, 1, 3], 2, True); J_.pone(V, N, T, c_, (.85, 0, 0, 0), 'lomo_4', 11, 4, T2, 'lanza')
    k = Barro(); k.huevo(CLAVA, (.052, .030, .052), cb.eje(DCLAVA), k=.02); k.huevo(CLAVA + DCLAVA * .016, (.026, .014, .026), cb.eje(DCLAVA), op='-', k=.012); J_.blando(k, 46, lambda V, N, hon: (capa(tono(len(V), C['cicatriz']), C['carne'], sua(.050, .022, np.linalg.norm(V - CLAVA, axis=1))), (.45, 0, .15, 0)), .006, None, None, 'lomo_4', 0, 4, 'llaga')
    for j_, (dx, l_, c_) in enumerate(((-.020, 1.0, C['pluma']), (.018, .8, C['ocre']), (.002, 1.15, C['pluma'] * 1.3))):
        a = CLAVA + DCLAVA * .61 + v3(dx, -.01, dx * .6); X = []; U = []
        for i in range(5): u = i / 4; w = .020 * (1 if i < 4 else .3); q = a + v3(.02 * u * dx * 20, -.24 * l_ * u, -.02 * u); X += [q - v3(w, 0, w * .3), q + v3(w, 0, w * .3)]; U += [u, u]
        X, U = np.array(X), np.array(U); F = np.array([t for i in range(4) for t in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32); HH = np.tile([E['tela_lanza_1'], E['tela_lanza_2'], E['lomo_4'], 0], (10, 1)); w1 = sua(.35, .65, U); w0 = sua(.18, 0, U); WW = np.stack([(1 - w1) * (1 - w0), w1, w0, 0 * U], 1); J_.pone(X, cb.normales_malla(X, F), F, capa(tono(10, c_), C['cal'], .8 * (U > .9)), (.7, 0, .2, 0), None, 11, 4, F, 'trapo', HW=(HH, WW / WW.sum(1, keepdims=True)))
    # la cara: el ojo ciego cosido de cicatrices
    V, N, T = cb.esfera(3, 7); J_.pone(Hh((.0850, .757, .915)) + V * .0215, N, T, C['ciego'], (.25, 0, .1, .02), 'cabeza', 1, 4, T, 'ojo')
    for a, b_ in (((.050, .845, .935), (.100, .675, .945)), ((.070, .850, .900), (.108, .700, .905))): Q = [Hh(a) * (1 - t) + Hh(b_) * t for t in np.linspace(0, 1, 6)]; Q = [q + b.n(q[None])[0] * (-b.d(q[None])[0] + .002) for q in Q]; V, N, T, T2, ix, an = al.manga(Q, [.003, .0075, .0085, .0085, .0070, .003], 4, (0, 0, 1), [0, 2, 5], 2, True); J_.pone(V, N, T, C['cicatriz'], (.45, 0, .2, 0), 'cabeza', 1, 4, T2, 'cicatriz')
def aliviana(L):
    for p in L:
        if p.nombre == 'cuerpo': p.T2 = cb.liviana(p.V, p.N, p.T, 1250, 1 + 1.0 * sua(.78, .92, p.V[:, 2]))
        if p.nombre == 'quijada': al.ligera(p, 70)
        if p.nombre == 'llaga': al.ligera(p, 30)
    return L
if __name__ == '__main__':
    import jabali_clips as JC
    ruta = cb.TMP + f'/{ID}.pkl'
    if 'comprobar' in sys.argv: sys.exit(0 if al.comprobar(ID, JC.HUESOS, JC.CLIPS, .06) else 1)
    if 'misma' in sys.argv: E, L = sb.saca_pasta(ruta)
    else: E, L = malla(); aliviana(L); sb.guarda_pasta(ruta, E, L)
    P = cb.juntar(L); sb.cuenta(L, VARIANTES); print(len(E), 'huesos')
    if 'ver' in sys.argv:
        I = [cb.foto(P, az, el, 158, (300, 250), (0, .58, .20), 1, 'desierto', grupos=VARIANTES[g]) for g, az, el in (('pardo', 50, 16), ('gris', 90, 6), ('grande', 60, 22), ('pardo', 10, 10), ('colmillon', 130, 24), ('grande', -130, 26))]; cb.guardar(cb.pegar(I, 3), cb.TMP + '/jab_ver.png')
    if 'clips' in sys.argv: K = {k['n']: k for k in JC.clips(JC.bicho(E), E, P)}; sb.hundidos(E, P, K, [1, 3], -.05); sb.hojas(P, E, K, [k for k in K if k in sys.argv or 'todos' in sys.argv], cb.TMP + '/jab_clips.png', [1, 3, 6], 75, 12, 62, (110, 84), (0, .55, .12), 8)
    if 'exportar' in sys.argv: sys.exit(0 if JC.exportar(E, L) else 1)
