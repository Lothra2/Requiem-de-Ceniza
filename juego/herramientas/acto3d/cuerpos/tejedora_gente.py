"""La Tejedora de Gente, la del Nido (acto 3). Hermana de la Madre del Pozo y no su copia: mismos huesos y mismas marchas (`arana_reina.py`), otro cuerpo. Pálida, de patas flacas y panza larga, sin pozo ni musgo. Lo suyo son las manos: las cuatro patas de adelante terminan en cinco dedos de gente, larguísimos,
que se apoyan en las yemas y no dejan de tejer (los mueve el juego: nido_tejedora.ts). Lleva puesta una de las caras que no le salen, el pelo de hebras, en el lomo cinco caritas borroneadas, y un delantal con lo que la gente traía encima: botones, llaves, anillos, una cuchara, un zapatito, las tijeras.
    $PY -O tejedora_gente.py ver | exportar | comprobar      (-O: son 96 huesos por los dedos, y el taller se planta en 80; los héroes llevan 110)
"""
import sys, math, os, numpy as np
import comun_bestias as cb, comun_alimanas as al, aranas as ar, arana_cueva as ac, arana_reina as re_
from comun_bestias import Barro, v3, uni, sua, mez, gr, ru, hexa
from comun_alimanas import capa, tono, UP
from aranas import esp
ID = 'tejedora_gente'; re_.ID = ID; M = re_.M
re_.C.update({k: hexa(v) for k, v in dict(corteza='#756873', corteza2='#9c8e98', carbon='#2c222b', negra='#1a141a', ceniza='#d8cfcf', hueso='#dccfbd', musgo='#8f8590', musgo2='#b5a9b0', seda='#cfc7cc', seda2='#9a919b', mugre='#6d626c', piel='#c9ae9d', piel2='#8a675f', roja='#96474a', una='#33232a', vino='#7a3a44', colmillo='#241419', ojo='#efe4ee', ciego='#b9aeb8', panza='#857682', bilis='#6d616b', oro='#d9a94a').items()}); C = re_.C
PZ = ac.Panza((0, 1.03, -.86), (0, .34, -1), (.43, .40, .80))
DEDOS = (-72, -32, 6, 42, 148)      # (hacia dónde se abre cada dedo: el último es el pulgar)
def huesos_mas(E):
    HM(E)
    for l, m in (('l', v3), ('r', esp)):
        for i in (1, 2):
            a, b = v3(M.J[i][3]), v3(M.J[i][4]); p = mez(a, b, .36)
            for j in range(5): E.pon(f'dedo_{l}{i}_{j + 1}', f'pata_{l}{i}_4', m(p))
    E.pon('delantal_1', 'lomo_2', (0, .66, .93)); E.pon('delantal_2', 'delantal_1', (0, .42, 1.02), fin=(0, .15, 1.06))
HM = re_.huesos_mas
def esqueleto(): return ar.esqueleto(M, huesos_mas)

def panza(b):
    b.huevo(PZ.c, PZ.semi, PZ.R, k=.05, n='panza'); b.huevo(PZ.a((0, -.30, .25)), (.34, .28, .44), PZ.R, k=.14, n='panza'); b.hueso((0, .86, -.14), (0, .95, -.40), .13, .24, k=.10, n='panza')
    for x, y in ((0, .07), (.075, -.03), (-.075, -.03)): q = PZ.a((x * 2, y * 2, .95)); b.hueso(q, q + v3(x * .5, .05, -.20), .060, .026, k=.04, n='hilera')
def malla_panza(E):
    b = Barro(); panza(b); V, N, T = al.bulto(b, .0130, lambda V, N: .010 * ru(V, 5, 3, 5) - .014 * sua(.10, .0, np.abs(np.sin(PZ.q(V)[:, 2] * 9 + .8 * PZ.q(V)[:, 1]))) * sua(1, .8, np.abs(PZ.q(V)[:, 2]))); q = PZ.q(V); hon = cb.hondura(V, N, T); n1, n2 = ru(V, 3.6, 3, 1), ru(V, 12, 2, 4); arr = sua(-.5, .6, N[:, 1])
    c = capa(tono(len(V), C['carbon']), C['panza'], .25 + .75 * arr); c = capa(c, C['corteza2'], .55 * arr * sua(-.1, .5, n1)); c = capa(c, C['mugre'], .55 * sua(.10, .02, np.abs(np.sin(q[:, 2] * 9 + .8 * q[:, 1]))))
    # las caritas: tres, cada una peor que la anterior
    lo = sua(.05, .4, q[:, 1]); CA = ((-.50, 0), (-.02, 1), (.46, 2))
    for zc, k in CA: d = np.sqrt((q[:, 0] / .44) ** 2 + ((q[:, 2] - zc) / .215) ** 2); c = capa(c, C['vino'] * .55, .8 * lo * sua(1.26, 1.06, d)); c = capa(c, C['hueso'], .95 * lo * sua(1.06, .9, d))
    for zc, k in CA:
        for s in (-1, 1): d = np.hypot(q[:, 0] - s * (.17 + .04 * k * (s > 0)), (q[:, 2] - zc + .06 - .05 * k * (s < 0)) * 1.7); c = capa(c, C['negra'], .95 * lo * sua(.120 + .012 * k, .075, d))
        if k < 2: d = np.hypot((q[:, 0] - .05 * k) * .55, (q[:, 2] - zc - .115) * 2.6); c = capa(c, C['negra'], .9 * lo * sua(.095, .06, d))
    c = capa(c, C['negra'], .6 * np.clip(-hon * 1.3, 0, 1)); mat = np.stack([.42 + .14 * n2, 0 * n1, .30 + 0 * n1, 0 * n1], 1); return V, N, T, np.clip(c * (1 + .08 * n2)[:, None], 0, 1), mat

def pinta_pata(tr, t, arr, V, N):
    u = tr + t; n1, n2 = ru(V, 6.5, 3, 7), ru(V, 17, 2, 9); an = lambda a, b, w=.04: sua(a - w, a + w, u) * sua(b + w, b - w, u); c = capa(tono(len(V), C['corteza']), C['corteza2'], sua(-.1, .5, n1 + .4 * arr))
    for a, w in ((1.0, .10), (2.0, .09), (3.0, .05)): c = capa(c, C['carbon'], .85 * an(a - w, a + w, .05))
    c = capa(c, C['vino'], .4 * an(.0, .18)); c = capa(c, C['piel'], .8 * sua(2.5, 3.0, u)); c = c * (1 + .14 * sua(.1, .9, arr) - .40 * sua(-.1, -.9, arr))[:, None]; return np.clip(c * (1 + .10 * n2)[:, None], 0, 1), np.stack([.40 + .12 * n1, 0 * t, .22 + 0 * t, 0 * t], 1)
FL = (.66, .66, .60, .60); ANILLOS = [(a, b, r / re_.KM * .68, q / re_.KM * .68, l) for a, b, r, q, l in ((0, .00, .118, .122, 1), (0, .09, .100, .106, 0), (0, .30, .116, .130, 1), (0, .58, .096, .104, 0), (0, .80, .080, .084, 1), (0, .94, .098, .104, 1), (1, .05, .100, .106, 1), (1, .20, .076, .080, 0), (1, .45, .080, .086, 1), (1, .72, .068, .072, 0), (1, .93, .082, .086, 1), (2, .06, .080, .084, 1), (2, .22, .058, .062, 0), (2, .50, .060, .064, 1), (2, .80, .050, .052, 0), (2, .96, .060, .062, 1), (3, .10, .052, .054, 1), (3, .40, .046, .048, 0), (3, .84, .022, .022, 0))]
def patas(E):
    L = []; d = np.random.default_rng(21)
    for l in 'lr':
        for i in (1, 2, 3, 4):
            p, Q = ar.pata(E, M, l, i, pinta_pata, 0, 1.0, 10, ANILLOS, .026, .010, .010); L.append(p); pa = int(p.parte[0]); li = [(tr, t, d.uniform(-80, 80), .10, .014, 1.3) for tr, n in ((0, 5), (1, 5), (2, 4)) for t in np.linspace(.15, .9, n)]; L.append(ar.plantar(Q, li, C['ceniza'] * .8, pa, 0, 2))
            if i > 2:
                for s in (1, -1): c, dd, lo, no, r, h, we = ar.en_pata(Q, 3, .70); a = c + no * .016 * s; V, N, T = cb.cono(a, a + dd * .11 + no * .03 * s, .020, 4, curva_=lo * .02); L.append(cb.Trozo(V, N, T, C['una'], (.3, 0, 0, 0), np.tile(h, (len(V), 1)), np.tile(we, (len(V), 1)), pa, 0, T2=T[::2], nombre='una_pata'))
                continue
            m = v3 if l == 'l' else esp; a, b = m(M.J[i][3]), m(M.J[i][4]); p0 = mez(a, b, .36); e = uni((b - m(M.J[i][0])) * [1, 0, 1]); n = uni(np.cross(UP, e)) * (1 if l == 'l' else -1)
            bb = Barro(); bb.huevo(p0 + v3(0, .012, 0) + e * .03, (.072, .046, .084), np.array([n, UP, e]), k=.03, n='palma'); bb.hueso(mez(a, b, .05), p0, .046, .040, k=.05, n='muneca')
            for an in DEDOS[:4]: f = e * math.cos(gr(an)) + n * math.sin(gr(an)); bb.huevo(p0 + f * .075 + v3(0, .022, 0), (.026, .024, .026), k=.022, n='nudillo'); bb.tubo([p0 - e * .02 + v3(0, .052, 0), p0 + f * .07 + v3(0, .046, 0)], (0, 0), op='surco', am=-.007, k=.012, n='tendon')
            V, N, T = bb.cocer(.0070); hon = cb.hondura(V, N, T); c = capa(tono(len(V), C['piel']), C['piel2'], .8 * np.clip(-hon * 1.4 + .25 * ru(V, 20, 2, 5), 0, 1)); c = capa(c, C['hueso'], .5 * np.clip(hon, 0, 1)); X, Nn, F, D = cb.pareja(V, N, T, 130, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), (.5, 0, .32, 0), *cb.pegado(len(X), E[f'pata_{l}{i}_4']), pa, 0, T2=cb.colapsa(X, Nn, F, 50), nombre='palma'))
            for j, an in enumerate(DEDOS):
                f = e * math.cos(gr(an)) + n * math.sin(gr(an)); la = (.50, .60, .64, .55, .36)[j]; h0 = p0[1]; P = [p0 + f * .03 + v3(0, .01, 0), p0 + f * .085 + v3(0, .02, 0), p0 + f * la * .36 + v3(0, .065, 0), p0 + f * la * .50 + v3(0, .060, 0), p0 + f * la * .70 + v3(0, -h0 * .30, 0), p0 + f * la * .80 + v3(0, -h0 * .42, 0), v3(*(p0 + f * la * .97)[[0]], .030, (p0 + f * la * .97)[2]), v3((p0 + f * la)[0], .012, (p0 + f * la)[2])]; R = [.024, .0225, .0185, .0235, .0165, .0205, .0145, .006]
                V, N, T, T2, ix, _ = al.manga(P, R, 6, None, [0, 2, 3, 5, 7], 2, False, gira=.3); u = ix / 7; c = capa(tono(len(V), C['piel']), C['roja'], .40 * (sua(.36, .42, u) * sua(.50, .44, u) + sua(.66, .71, u) * sua(.80, .74, u)) + .35 * sua(.9, 1, u)); c = capa(c, C['piel2'], .4 * sua(.1, -.8, N[:, 1])); L.append(cb.Trozo(V, N, T, c, (.5, 0, .36, 0), *cb.pegado(len(V), E[f'dedo_{l}{i}_{j + 1}']), pa, 0, T2=T2, nombre='dedo')); q = v3(P[-2]); V, N, T = cb.cono(q + v3(0, .012, 0), v3(P[-1]) + f * .055, .0125, 4, curva_=v3(0, .010, 0)); L.append(cb.Trozo(V, N, T, C['una'], (.25, 0, .1, 0), *cb.pegado(len(V), E[f'dedo_{l}{i}_{j + 1}']), pa, 0, T2=T[::2], nombre='una'))
                if (i, j, l) in ((1, 2, 'l'), (1, 1, 'r'), (2, 3, 'l')): k = mez(v3(P[1]), v3(P[2]), .5); V, N, T = cb.anillo(k, v3(P[2]) - v3(P[1]), .026, .026, .022, .009, 7); L.append(cb.Trozo(V, N, T, C['oro'], (.28, .9, 0, 0), *cb.pegado(len(V), E[f'dedo_{l}{i}_{j + 1}']), pa, 0, nombre='anillo'))
    return L

def cara_puesta(E):
    """Una de las que no le salieron: lisa, dos botones por ojos y la boca a medio coser."""
    b = Barro(); b.huevo((0, .845, 1.115), (.172, .218, .085), k=.03, n='cara'); b.huevo((0, .70, 1.125), (.095, .085, .062), k=.06, n='menton')
    for s in (-1, 1): b.tubo([(s * .066, .885, 1.20), (s * .066, .880, 1.215)], (0, 0), op='surco', am=.022, k=.040, n='cuenca')
    b.tubo([(-.05, .765, 1.20), (0, .758, 1.205), (.055, .770, 1.20)], (0, 0), op='surco', am=.012, k=.016, n='boca'); V, N, T = b.cocer(.0070); hon = cb.hondura(V, N, T); n1 = ru(V, 9, 3, 2); c = capa(tono(len(V), hexa('#d9d0d2')), hexa('#a89ca4'), .7 * np.clip(-hon * 1.6 + .2 * n1, 0, 1)); c = capa(c, hexa('#c9a59c'), .3 * sua(.1, .4, n1)); X, Nn, F, D = cb.pareja(V, N, T, 330, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); L = [cb.Trozo(X, Nn, F, cb.srgb(D['c']), (.55, 0, .30, 0), *cb.pegado(len(X), E['cabeza']), 1, 0, T2=cb.colapsa(X, Nn, F, 120), nombre='cara')]
    for s, r, co in ((-1, .034, '#8a2f2c'), (1, .029, '#c9a257')): L += boton(E, v3(s * .066, .886, 1.196), v3(0, .05, 1), r, co, 'cabeza', 1)
    for k in range(5): x = -.045 + k * .024; L.append(hilo([(x, .745 - .004 * (k % 2), 1.200), (x + .006, .762, 1.212), (x + .010, .782, 1.200)], .0042, E['cabeza'], 1, '#5a2026'))
    return L
def hilo(P, r, h, parte, col, n=4): V, N, T, T2, ix, _ = al.manga([v3(p) for p in P], [r] * len(P), n, None, [0, len(P) - 1], 2); return cb.Trozo(V, N, T, hexa(col), (.6, 0, .25, 0), *cb.pegado(len(V), h), parte, 0, T2=T2, nombre='hebra')
def boton(E, c, n, r, col, h, parte=0, metal=0.0, W=None):
    n = uni(v3(n)); V, N, T, T2, ix, _ = al.manga([c - n * .012, c - n * .010, c + n * .006, c + n * .010, c + n * .004], [.001, r * .96, r, r * .72, .001], 9, None, [0, 2, 4], 2); H = (np.tile(W[0], (len(V), 1)), np.tile(W[1], (len(V), 1))) if W else cb.pegado(len(V), E[h]); L = [cb.Trozo(V, N, T, hexa(col), (.28, metal, .05, 0), *H, parte, 0, T2=T2, nombre='boton')]; F = cb.eje(n)
    for a in (-1, 1): q = c + n * .011 + F[0] * r * .26 * a; V, N, T, T2, ix, _ = al.manga([q - n * .004, q + n * .003], [r * .15, .001], 5, None, [0, 1], 2); L.append(cb.Trozo(V, N, T, hexa('#1a1014'), (.8, 0, 0, 0), *((np.tile(W[0], (len(V), 1)), np.tile(W[1], (len(V), 1))) if W else cb.pegado(len(V), E[h])), parte, 0, T2=T2, nombre='boton'))
    return L

def donde(u, v): u, v = np.asarray(u, float), np.asarray(v, float); return np.stack([u * (.34 + .26 * v), .72 - .64 * v, 1.02 + .13 * np.sin(v * 2.2) - .24 * u * u * (1 - .35 * v) + .020 * np.sin(u * 11) * v], -1)
def pesos(E, v): v = np.atleast_1d(v); a, b = sua(.05, .40, v), sua(.45, .95, v); return np.tile([E['lomo_2'], E['delantal_1'], E['delantal_2'], 0], (len(v), 1)), np.stack([1 - a, a * (1 - b), a * b, 0 * v], 1)
def delantal(E):
    nu, nv = 15, 12; U, W_ = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv)); V = donde(U.ravel(), W_.ravel()); V[:, 1] += .030 * np.abs(np.sin(U.ravel() * 6)) * (W_.ravel() > .97); T = [(a, a + nu, a + 1) for j in range(nv - 1) for i in range(nu - 1) for a in [j * nu + i]] + [(a + 1, a + nu, a + nu + 1) for j in range(nv - 1) for i in range(nu - 1) for a in [j * nu + i]]; T = np.array(T, np.int32); N = cb.normales_malla(V, T)
    if N[:, 2].mean() < 0: T = T[:, ::-1].copy(); N = -N
    n1 = ru(V, 14, 2, 3); c = capa(tono(len(V), hexa('#6e4c48')), hexa('#4f3634'), sua(-.1, .5, n1)); c = capa(c, hexa('#a5333a'), .9 * (W_.ravel() > .90)); c = capa(c, hexa('#5d4a50'), .5 * sua(.6, 1, np.abs(U.ravel()))); H, W = pesos(E, W_.ravel()); L = [cb.Trozo(V, N, T, c, (.86, 0, .12, 0), H, W, 0, 0, nombre='delantal'), cb.Trozo(V - N * .012, -N, T[:, ::-1].copy(), c * .5, (.9, 0, .05, 0), H, W, 0, 0, nombre='delantal')]
    def en(u, v, sale=.014): p = donde([u], [v])[0]; a, b = donde([u + .02], [v])[0] - p, donde([u], [v + .02])[0] - p; n = uni(np.cross(b, a)); n = n if n[2] > 0 else -n; H, W = pesos(E, v); return p + n * sale, n, (H[0], W[0])
    def pega(V, N, T, T2, col, mat, w, nombre='cosa'): L.append(cb.Trozo(V, N, T, col, mat, np.tile(w[0], (len(V), 1)), np.tile(w[1], (len(V), 1)), 0, 0, T2=T2, nombre=nombre))
    def tubo(P, r, col, mat, w, n=5): V, N, T, T2, ix, _ = al.manga([v3(p) for p in P], r if isinstance(r, list) else [r] * len(P), n, None, [0, len(P) // 2, len(P) - 1], 2); pega(V, N, T, T2, hexa(col), mat, w)
    d = np.random.default_rng(8)
    for u, v, r, co, me in ((-.72, .16, .030, '#c9a257', .8), (-.40, .10, .024, '#3f5670', 0), (.10, .12, .027, '#8a2f2c', 0), (.46, .09, .022, '#d8cdbb', 0), (.78, .18, .030, '#46603f', 0), (-.84, .46, .024, '#d8cdbb', 0), (-.20, .30, .026, '#c9a257', .8), (.84, .44, .026, '#8a2f2c', 0), (.28, .52, .024, '#3f5670', 0), (-.62, .74, .028, '#2b2228', 0), (.66, .80, .026, '#c9a257', .8), (.02, .80, .024, '#b9784a', 0), (-.30, .93, .022, '#d8cdbb', 0), (.36, .94, .022, '#46603f', 0)): c, n, w = en(u, v); L.extend(boton(E, c, n, r, co, None, 0, me, w))
    # llaves, anillos, la cuchara, el relicario, el zapatito y las tijeras
    for u, v in ((-.58, .34), (-.46, .36)): c, n, w = en(u, v, .020); a = np.linspace(0, 2 * math.pi, 9); tubo([c + v3(math.cos(q) * .030, math.sin(q) * .030, 0) for q in a], .0075, '#a9814a', (.35, .8, 0, 0), w, 4); tubo([c - v3(0, .030, 0), c - v3(0, .125, -.006)], .0085, '#a9814a', (.35, .8, 0, 0), w, 4); tubo([c - v3(0, .110, 0), c - v3(-.034, .112, 0)], .008, '#a9814a', (.35, .8, 0, 0), w, 4)
    for u, v in ((.06, .34), (.14, .38), (.60, .30)): c, n, w = en(u, v, .016); a = np.linspace(0, 2 * math.pi, 9); tubo([c + v3(math.cos(q) * .021, math.sin(q) * .021, 0) for q in a], .0062, '#e0b452', (.22, .95, 0, 0), w, 4)
    c, n, w = en(.40, .28, .020); tubo([c + v3(0, .09, 0), c, c - v3(0, .05, 0), c - v3(0, .085, 0), c - v3(0, .125, 0), c - v3(0, .145, 0)], [.006, .0065, .008, .026, .024, .004], '#b9b4ae', (.25, .9, 0, 0), w, 6)
    c, n, w = en(-.10, .58, .030); b = Barro(); b.huevo(c + v3(0, -.02, .02), (.036, .026, .070), k=.02, n='zapato'); b.huevo(c + v3(0, .016, -.018), (.030, .040, .034), k=.02, n='zapato'); b.tubo([c + v3(-.03, .050, -.018), c + v3(0, .054, .010), c + v3(.03, .050, -.018)], (0, 0), op='surco', am=.014, k=.014, n='boca'); V, N, T = b.cocer(.0055); X, Nn, F, D = cb.pareja(V, N, T, 110, None, {}); pega(X, Nn, F, cb.colapsa(X, Nn, F, 40), hexa('#7a2f2c'), (.4, 0, .05, 0), w)
    c, n, w = en(.56, .58, .026)
    for s in (-1, 1): a = np.linspace(0, 2 * math.pi, 9); q0 = c + v3(s * .038, .085, 0); tubo([q0 + v3(math.cos(q) * .030, math.sin(q) * .036, 0) for q in a], .009, '#8f8a8c', (.3, .85, 0, 0), w, 4); tubo([q0 - v3(s * .006, .034, 0), c, c - v3(s * .028, .10, 0), c - v3(s * .040, .205, 0)], [.010, .014, .012, .002], '#b4b0b2', (.2, .9, 0, 0), w, 5)
    for s in (-1, 1): L.append(hilo([donde([s * .98], [0.02])[0], v3(s * .36, .86, .72), v3(s * .34, 1.00, .30), v3(s * .10, 1.13, .10)], .017, E['lomo_2'], 0, '#8d7f88', 5))
    return L
def pelo(E):
    L = []; d = np.random.default_rng(4)
    for k in range(26): a = gr(-80 + 160 * k / 25 + d.uniform(-4, 4)); x = math.sin(a); p = v3(x * .30, 1.03 + .10 * math.cos(a), .80 + d.uniform(-.06, .05)); l = d.uniform(.55, 1.05); P = [p, p + v3(x * .05, .05, -.16), v3(x * (.40 + .06 * d.random()), 1.14 - .16 * abs(x), .44 - .2 * l), v3(x * (.50 + .08 * d.random()), .98 - .30 * abs(x), .10 - .5 * l), v3(x * (.56 + .1 * d.random()), .80 - .36 * abs(x) - .1 * l, -.10 - .6 * l)]; r = d.uniform(.012, .024); V, N, T, T2, ix, _ = al.manga(P, [r * .7, r, r * 1.1, r * .8, .003], 4, None, [0, 2, 4], 2); u = ix / 4; c = capa(tono(len(V), hexa('#d6ced4')), hexa('#8e8490'), sua(.3, 1, u)); w = sua(.05, .45, u); L.append(cb.Trozo(V, N, T, c * d.uniform(.8, 1.06), (.5, 0, .3, 0), np.tile([E['cabeza'], E['lomo_2'], 0, 0], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1), 1, 0, T2=T2, nombre='pelo'))
    return L
def malla():
    E = esqueleto(); L = []; b = Barro(); re_.pecho(b); V, N, T = b.cocer(.0115); hon = cb.hondura(V, N, T); n1, n2 = ru(V, 5, 3, 1), ru(V, 15, 2, 4); arr = sua(-.2, .7, N[:, 1]); c = capa(tono(len(V), C['carbon']), C['corteza'], .2 + .8 * arr); c = capa(c, C['corteza2'], .6 * arr * sua(-.1, .5, n1)); c = capa(c, C['vino'] * .7, .8 * np.clip(-hon * 1.4, 0, 1)); m = np.stack([.42 + .12 * n1, 0 * n1, .22 + 0 * n1, 0 * n1], 1); X, Nn, F, D = cb.pareja(V, N, T, 1000, None, dict(c=cb.lineal(np.clip(c, 0, 1)), m=m)); wc = sua(.36, .60, X[:, 2]); wp = sua(-.10, -.26, X[:, 2]); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], np.tile([E['lomo_2'], E['cabeza'], E['panza_1'], 0], (len(X), 1)), np.stack([(1 - wc) * (1 - wp), wc, wp * (1 - wc), 0 * wc], 1), 0, 0, nombre='pecho')); cen = v3(0, .86, .74)
    for az, alt, r, ve in re_.OJOS:
        if abs(az) < 26 and alt < 36: continue      # (ahí lleva la cara)
        di = v3(math.sin(gr(az)) * math.cos(gr(alt)), math.sin(gr(alt)), math.cos(gr(az)) * math.cos(gr(alt))); t = float(cb.rayos(b.d, cen, di, .5)[0]); r *= 1.1; L += ar.ojo(E, cen + di * (t - r * .18), r, di * [1, .8, 1] + v3(0, .05, .25), '#d86a74' if r > .05 and ve else '#1d121b', .34 if r > .05 and ve else .0, lejos=1.15, filas=4, gajos=8, chico=(3, 5))
    V, N, T, c, m = malla_panza(E); X, Nn, F, D = cb.pareja(V, N, T, 1500, 1 + 3.2 * sua(.1, .5, PZ.q(V)[:, 1]), dict(c=cb.lineal(c), m=m)); w = sua(-.30, -.74, X[:, 2]); w0 = sua(-.30, -.16, X[:, 2]); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], np.tile([E['panza_1'], E['panza_2'], E['pelvis'], 0], (len(X), 1)), np.stack([(1 - w) * (1 - w0), w, w0 * (1 - w), 0 * w], 1), 0, 0, nombre='panza'))
    b3 = Barro(); re_.quelicero(b3); V, N, T = b3.cocer(.0085); c = capa(tono(len(V), C['corteza']), C['vino'], .8 * sua(.62, .46, V[:, 1])); X, Nn, F, D = cb.pareja(V, N, T, 150, None, dict(c=cb.lineal(np.clip(c, 0, 1))))
    for l, s in (('l', 1), ('r', -1)):
        g = lambda Vq, Nq, Tq: (Vq, Nq, Tq) if s > 0 else cb.espejar(Vq, Nq, Tq); L.append(cb.Trozo(*g(X, Nn, F), cb.srgb(D['c']), (.35, 0, .12, 0), *cb.pegado(len(X), E['quel_' + l]), 1, 0, nombre='quelicero')); a = v3(M.colmillo); Vq, Nq, Tq, T2, ix, an = al.manga([a + v3(0, .04, -.01), a + v3(-.005, -.09, .045), a + v3(-.030, -.20, .035), a + v3(-.060, -.30, -.020)], [.056, .046, .030, .010], 6, (1, 0, 0), [0, 1, 3], 2, 1.4); L.append(cb.Trozo(*g(Vq, Nq, Tq), tono(len(Vq), C['colmillo']), (.14, 0, .2, 0), *cb.pegado(len(Vq), E['colm_' + l]), 1, 0, T2=T2 if s > 0 else T2[:, ::-1].copy(), nombre='colmillo'))
    L += patas(E) + re_.manos(E) + cara_puesta(E) + delantal(E) + pelo(E)
    for p in L:
        if p.nombre == 'pecho': al.ligera(p, 460)
        if p.nombre == 'panza': al.ligera(p, 380)
        if p.nombre == 'quelicero': al.ligera(p, 90)
    al.oclusion(L, [[]], .022, .50); return E, L
def piezas(E, L): re_.PIEZAS['V'] = {n: E.pos(n) + np.array([(x, y, z) for x in (-.1, .1) for y in (-.05, .05) for z in (-.1, .1)]) for n in ('trozo_1', 'trozo_2', 'trozo_3', 'arco')}; return re_.PIEZAS
re_.piezas = piezas; FICHA = re_.ficha
def ficha(E, K):
    d = FICHA(E, K); d.update(id=ID, nota='La Tejedora de Gente, la del Nido: las cuatro patas de adelante terminan en dedos. Una sola.', notaCortes='al morir corre morir_1 entero', variantes=[dict(n='tejedora', grupos=[], peso=1)], cadenas=[dict(huesos=['delantal_1', 'delantal_2'], rigidez=16, peso=.7, viento=.25, freno=.3)], luces={}); return d
re_.ficha = ficha; HUESOS = ['pelvis', 'lomo_2', 'cabeza', 'mano_l', 'panza_2', 'delantal_2', 'dedo_l1_1', 'dedo_r2_5']
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, re_.CLIPS, tope=2048, perdona=('pesa más de 900',)) else 1)
    E, L = malla(); P = cb.juntar(L); print(len(P.V), 'puntos', len(E), 'huesos', len(P.T), 'triángulos', len(P.T2), 'la liviana')
    if q == 'ver': I = [cb.foto(P, az, el, 180, (620, 470), (0, .85, 0), 2, 'taller') for az, el in ((35, 30), (0, 14), (150, 34))] + [cb.foto(P, 25, 26, 430, (620, 470), (.1, .55, 1.15), 2, 'taller')]; cb.guardar(cb.pegar(I, 2), '/tmp/w/acto3d/nido2/tejedora.png')
    if q == 'exportar': re_.HUESOS = HUESOS; sys.exit(0 if re_.exportar(E, L) else 1)
