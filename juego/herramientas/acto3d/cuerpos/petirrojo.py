"""El petirrojo (2 ene 2027): un petirrojo de verdad, a su medida (16 cm de pico a cola), para verlo de muy cerca. Es el primero que se anima cuando el tambor se calla, y vuelve en el acto que sigue.
Redondo, la cabeza sin cuello, el ojo negro y grande, las patas de alambre. El pecho es de plumas sueltas, una por una, con su raíz parda: naranja hasta la frente, un filo gris azulado, la panza clara, el lomo del color del barro seco.
Se arma con los huesos y la cuenta de poses del cuervo y del halcón (mismos nombres), y cada pluma la termina de pintar caza_glsl.ts (PLUMAJE: el cañón y las barbas). Grupo 1: la escarcha y los carámbanos, para `helado`.

    $PY petirrojo.py ver | clips [nombres] | exportar
Movimientos: posado (6 s, la cabeza a saltos, ladeada), escucha, picotea (`pica` y `pica_2`), salta (un brinco de 9 cm), canta, sacude, volar, despega, aterriza (`toca`), helado (un cuadro: hecho una bola, la cabeza hundida). El origen es donde apoya, entre los pies."""
import sys, math, struct, json, numpy as np
import halcon as ha, cuervo as cu, comun_bestias as cb, comun_alimanas as al, marchas as ma, sahrim_bestias as sb
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono
ID = 'petirrojo'; K_ = .375; PI2 = 2 * math.pi
P0 = v3(0, .1710, 0); S, D_, W, H = v3(.047, .016, .050), v3(.096, .024, .034), v3(.152, .028, .060), v3(.192, .026, .046); CAD, TOB, PIE = v3(.021, -.046, .008), v3(.024, -.092, -.026), v3(.028, -.164, .002)
for m_ in (cu, ha):
    for n_, v_ in dict(P0=P0, S=S, D_=D_, W=W, H=H, CAD=CAD, TOB=TOB, PIE=PIE, L1n=float(np.linalg.norm(TOB - CAD)), L2n=float(np.linalg.norm(PIE - TOB))).items(): setattr(m_, n_, v_)
cu.AB = {**cu.AB, 'ala_1': (D_ - S, (0, 1, 0)), 'ala_2': (W - D_, (0, 1, 0)), 'ala_3': (H - W, (0, 1, 0))}; cu.CE = {**cu.CE, 'ala_1': ((.10, -.10, -.98), (.80, .60, 0)), 'ala_2': ((.04, -.20, .97), (.93, .36, 0)), 'ala_3': ((-.10, -.02, -1), (.95, .30, 0)), 'sec_1': ((-.10, -.12, -1), (.72, .69, 0)), 'sec_2': ((-.12, -.10, -1), (.88, .47, 0)), 'prim_1': ((-.16, -.04, -1), (.94, .34, 0)), 'prim_2': ((-.175, -.02, -1), (.94, .34, 0)), 'prim_3': ((-.19, .0, -1), (.94, .34, 0))}
for k_ in cu.AB: R_ = cu.marco(*cu.CE[k_]) @ cu.marco(*cu.AB[k_]).T; q_ = cb.q_de(R_); q_ = q_ if q_[3] >= 0 else -q_; cu.GI[k_] = (uni(q_[:3]), 2 * math.acos(min(1, q_[3])))
C = {k: hexa(v) for k, v in dict(fuego='#c9541a', fuego2='#e8863c', fuego3='#8a330d', lomo='#5b4a33', lomo2='#3b2f21', lomo3='#786345', gris='#7f8b91', gris2='#6f7a7f', panza='#e6dfd0', flanco='#bda279', ala='#584733', ala2='#3b2f22', canto='#94794f', cola='#57432f', pico='#2a221e', pico2='#57463a', pata='#5f473a', pata2='#3c2a22', garra='#2a1f1a', ojo='#060404', iris='#0e0806', anillo='#33241a', hielo='#e9f3f8', boca='#c98a4a').items()}
CA_, R_C = v3(0, .0360, .1300), v3(.0420, .0405, .0440); OJO = v3(.0328, .0440, .1490); R_OJO = .0074
def esqueleto():
    E = cb.Esqueleto(); p = E.pon; q = lambda v: P0 + v3(v); p('root', None, (0, 0, 0)); p('pelvis', 'root', P0); p('cuello_1', 'pelvis', q((0, .006, .070))); p('cuello_2', 'cuello_1', q((0, .014, .094))); p('cabeza', 'cuello_2', q((0, .022, .112))); p('quijada', 'cabeza', q((0, .0330, .1660))); p('gola', 'cuello_2', q((0, .004, .112)))
    p('parpado', 'cabeza', q((0, OJO[1], OJO[2]))); p('cresta', 'cabeza', q((0, .0720, .1240))); p('timon', 'pelvis', q((0, .012, -.096))); p('timon_l', 'timon', q((.004, .012, -.100))); p('timon_r', 'timon', q((-.004, .012, -.100)))
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0]); p(f'pata_{l}_1', 'pelvis', q(CAD * e)); p(f'pata_{l}_2', f'pata_{l}_1', q(TOB * e)); p(f'pata_{l}_3', f'pata_{l}_2', q(PIE * e)); f = PIE * e; p(f'garra_{l}_1', f'pata_{l}_3', q(f + v3(0, .001, .004))); p(f'garra_{l}_3', f'garra_{l}_1', q(f + v3(0, .0005, .0260))); p(f'garra_{l}_2', f'pata_{l}_3', q(f + v3(0, .001, -.003)))
        p(f'ala_{l}_1', 'pelvis', q(S * e)); p(f'ala_{l}_2', f'ala_{l}_1', q(D_ * e)); p(f'ala_{l}_3', f'ala_{l}_2', q(W * e)); [p(f'sec_{l}_{i + 1}', f'ala_{l}_2', q(mez(D_, W, u) * e)) for i, u in enumerate((.06, .66))]; [p(f'prim_{l}_{i + 1}', f'ala_{l}_3', q(mez(W, H, u) * e)) for i, u in enumerate((.18, .55, .92))]
    return E.cerrar()
def cuerpo(b):
    b.huevo((0, -.008, .016), (.0600, .0620, .0860), rx(gr(-6)), k=.03); b.huevo((0, -.016, .046), (.0560, .0560, .0560), k=.03); b.huevo((0, .006, -.060), (.0380, .0330, .0520), rx(gr(6)), k=.03); b.huevo((0, .012, -.100), (.0190, .0120, .0300), k=.02); b.hueso((0, .006, .070), (0, .024, .112), .0540, .0440, k=.03); b.huevo(CA_, R_C, k=.014); b.huevo((0, .0330, .1610), (.0150, .0120, .0160), k=.014); b.huevo((.0250, -.0480, -.006), (.0200, .0240, .0280), k=.02, par=True); b.huevo(OJO + [.0026, 0, 0], (.0066, .0080, .0080), k=.004, op='-', par=True)
def tinta(P):
    """De qué color es el petirrojo en cada sitio: naranja de la frente al pecho, el filo gris, la panza clara, el lomo pardo. Da el color y cuánto es de naranja."""
    x, y, z = P.T; n = ru(P, 46, 2, 31); w = ru(P, 15, 2, 33); cab = sua(.088, .116, z + .30 * (y - .02)); g1 = np.minimum((z + .004 + .010 * w) / .030, (.0140 + .30 * np.maximum(0, z - .05) - y + .006 * w) / .018); g2 = (z - (.1060 + .30 * np.maximum(0, y - .034) ** 1.0) + .004 * w) / .010; g = mez(g1, g2, cab); na = sua(-.25, .75, g); fi = np.exp(-((g + .80) / .60) ** 2) * sua(.028, .046, z) * sua(.166, .150, z) * sua(.050, .030, y * (1 - cab))
    c = capa(tono(len(P), C['lomo']), C['lomo2'], np.clip(.25 + .8 * n, 0, .6)); pa = sua(.006, -.022, y + .10 * np.maximum(0, z)); c = capa(c, C['flanco'], pa * .95); c = capa(c, C['panza'], sua(-.022, -.044, y) * sua(.052, .030, np.abs(x)) * .95); c = capa(c, C['gris'], .80 * fi * (1 - .45 * cab)); f = capa(tono(len(P), C['fuego']), C['fuego2'], np.clip(.25 + .9 * n, 0, .7)); f = capa(f, C['fuego3'], .55 * sua(.2, -.5, w) * (1 - cab)); return capa(c, f, na), na
def malla():
    E = esqueleto(); L = []; A0 = lambda V: P0 + np.asarray(V, float)
    def pon(V, N, T, c, m, hu, pa=0, n='', T2=None, u=None, v=None, g=0): t = cb.Trozo(A0(V), N, T, np.clip(c, 0, 1), m, *(cb.pegado(len(V), E[hu]) if isinstance(hu, str) else hu), parte=pa, grupo=g, nombre=n, T2=T2, tela=0 if u is None else u); t.v = np.zeros(len(V)) if v is None else np.asarray(v, float) * .5 + .5; L.append(t); return t
    b = Barro(); cuerpo(b); Vd, Nd, Td = b.cocer(.0020); ho = cb.hondura(Vd, Nd, Td, 8); c, _ = tinta(Vd); oj = np.linalg.norm(np.stack([np.abs(Vd[:, 0]) - OJO[0], Vd[:, 1] - OJO[1], Vd[:, 2] - OJO[2]], 1), axis=1); c = capa(c * .72, C['anillo'], .9 * sua(.0112, .0086, oj)); c *= (1 + .14 * np.clip(ho, -1, 1))[:, None]
    def pesos(V):
        q = V[:, 2]; j1, j2, j3 = sua(.050, .084, q + .3 * (V[:, 1] - .01)), sua(.076, .104, q + .3 * (V[:, 1] - .01)), sua(.094, .118, q + .25 * (V[:, 1] - .02)); X = np.zeros((len(V), len(E))); X[:, E['pelvis']] = 1 - j1; X[:, E['cuello_1']] = j1 * (1 - j2); X[:, E['cuello_2']] = j1 * j2 * (1 - j3); X[:, E['cabeza']] = j1 * j2 * j3; go = .45 * np.exp(-((q - .104) / .018) ** 2) * sua(.016, .000, V[:, 1]); X *= (1 - go)[:, None]; X[:, E['gola']] = go; ti = sua(-.086, -.104, q) * .8; X *= (1 - ti)[:, None]; X[:, E['timon']] = ti; return X
    V, N, T, D = cb.pareja(Vd, Nd, Td, 900, .85 + 1.3 * sua(.10, .13, Vd[:, 2]) + 1.8 * sua(.018, .010, oj), dict(c=cb.lineal(np.clip(c, 0, 1)))); pon(V, N, T, cb.srgb(D['c']), (.86, 0, .10, 0), cb.cuatro(pesos(V), np.arange(len(E))), 0, 'cuerpo', cb.liviana(V, N, T, 380), u=np.full(len(V), .5))
    # ---- el plumón: cada pluma sale de la piel, acostada para atrás, más corta en la cara y larga y suelta en el pecho y los flancos
    from scipy.spatial import cKDTree
    r = np.random.default_rng(17); od = r.permutation(len(Vd)); hecho = []; arb = []
    ha.FORMA['plumon'] = ((0, .42), (.30, 1.0), (.68, .70)); sep = lambda P: np.interp(P[2], [-.10, -.02, .05, .10, .128, .165], [.0112, .0106, .0098, .0080, .0066, .0046])
    for i in od:
        P = Vd[i]
        if oj[i] < .0094 or P[2] > .166 or (P[2] < -.104 and P[1] > .0) or (abs(P[0]) > .030 and -.03 < P[2] < .045 and P[1] > .000): continue      # (debajo del ala cerrada no hace falta)
        s_ = sep(P)
        if arb and min(np.linalg.norm(np.array(arb) - P, axis=1)) < s_: continue
        arb.append(P); hecho.append((i, s_))
    Vf, na_ = tinta(np.array([Vd[i] for i, _ in hecho])); Wx = pesos(np.array([Vd[i] for i, _ in hecho]))
    for k, (i, s_) in enumerate(hecho):
        P, n = Vd[i], uni(Nd[i]); cabz = float(sua(.100, .122, P[2])); d = v3(.9 * P[0] * 6 * (1 - cabz) * .25, -.30 * (P[1] < .01) - .05, -1) if cabz < .5 else v3(P[0] * 9, -.35 + 8 * (P[1] - .036), -1.0); d = uni(d + r.normal(0, .13, 3)); d = uni(d - n * (d @ n) + n * mez(.20, .22, cabz)); lg = s_ * mez(3.7, 2.9, cabz) * r.uniform(.82, 1.25); an = s_ * mez(1.50, 1.55, cabz)
        Vp, Np, Tp, u, v, T2 = ha.pl(P - n * .0012 - d * lg * .10, d, n, lg, an, .03, 'plumon', lomo=.22); cc, _ = tinta(Vp); cc = cc * (.62 + .46 * sua(.10, .62, u))[:, None] * (1 + r.normal(0, .07)); cc = capa(cc, cc * 1.28 + .02, .50 * sua(.72, 1, u) * r.uniform(.3, 1)); pon(Vp, uni(Np * .42 + n), Tp, cc, (.86, 0, .26, 0), cb.cuatro(pesos(Vp), np.arange(len(E))), 16, 'pluma', T2[:1] if k % 3 == 0 else T2[:0], u, v)
    # ---- el pico fino, el ojo grande
    for (z_, a_, b_, w_), ar_, hu in zip((((.1600, .1700, .1810, .1930, .2030, .2100), (.0405, .0398, .0382, .0362, .0342, .0322), (.0335, .0332, .0328, .0324, .0320, .0316), (.0078, .0066, .0052, .0038, .0022, .0004)), ((.1600, .1705, .1820, .1940, .2050), (.0336, .0332, .0327, .0322, .0318), (.0276, .0282, .0292, .0302, .0312), (.0066, .0054, .0040, .0024, .0004))), (True, False), ('cabeza', 'quijada')): V, N, T = ha.anillos(z_, a_, b_, w_, ar_); u = V[:, 2]; c = capa(tono(len(V), C['pico']), C['pico2'], .8 * sua(.172, .160, u)); c = c if ar_ else capa(c, C['boca'], .9 * (np.arange(len(V)) % 6 == 5)); pon(V, N, T, c, (.30, 0, .06, 0), hu, 1, 'pico', T[::2])
    for s in (1, -1):
        O = OJO * [s, 1, 1]; F = cu.eje(uni(v3(s, .10, .40)), (0, 1, 0)); V = [O + F[2] * R_OJO]; cc = [C['ojo']]
        for r_, c_ in ((.45, 'ojo'), (.72, 'ojo'), (.90, 'iris'), (1.05, 'anillo')): h = math.sqrt(max(0, 1 - min(1, r_ * .92) ** 2)); V += [O + F[2] * R_OJO * h + (math.cos(a) * F[0] + math.sin(a) * F[1]) * R_OJO * r_ * .92 for a in np.arange(12) * PI2 / 12]; cc += [C[c_]] * 12
        V = np.array(V); T = [(0, 1 + k, 1 + (k + 1) % 12) for k in range(12)] + [t for i in range(3) for k in range(12) for t in ((1 + i * 12 + k, 13 + i * 12 + k, 13 + i * 12 + (k + 1) % 12), (1 + i * 12 + k, 13 + i * 12 + (k + 1) % 12, 1 + i * 12 + (k + 1) % 12))]; T = np.array(T, np.int32); T = T if np.cross(V[2] - V[0], V[1] - V[0]) @ F[2] < 0 else T[:, ::-1].copy(); pon(V, uni(V - O), T, np.array(cc), (.34, 0, .0, 0), 'cabeza', 18, 'ojo', T, u=np.clip((V[:, 1] - O[1]) / R_OJO * .5 + .5, 0, 1))
        B = O + F[2] * R_OJO * .955 + (F[1] * .38 - F[0] * .28 * s) * R_OJO; V = np.array([B] + [B + (math.cos(a) * F[0] + math.sin(a) * F[1]) * R_OJO * .155 for a in np.arange(7) * PI2 / 7]); T = np.array([(0, 1 + k, 1 + (k + 1) % 7) for k in range(7)], np.int32); T = T if np.cross(V[2] - V[0], V[1] - V[0]) @ F[2] < 0 else T[:, ::-1].copy(); pon(V, np.tile(F[2], (8, 1)), T, tono(8, '#fff6e6' and v3(1, .96, .90)), (.2, 0, 0, .34), 'cabeza', 18, 'luz', T, u=np.full(8, .70))      # (la luz del ojo: una sola, es lo que lo hace vivo. El párpado la tapa)
    # ---- las alas cortas y redondas, la cola derecha
    ar = v3(0, 1, 0); LP = (.124, .130, .137, .145, .152, .157, .156, .147, .126, .092)
    def alas(s):
        o = []
        for i in range(10): a = gr(6 + 74 * (i / 9) ** .95); o.append((*ha.pl(mez(W, H, .02 + .098 * i) + v3(0, -.0008 * (9 - i), -.003), v3(math.sin(a), -.01, -math.cos(a)), ar + v3(.05, 0, 0), LP[i], .0230, .05 + .006 * i, 'hoja', lado=.5 + .16 * (i / 9)), 'prim', 1 if i < 4 else 2 if i < 7 else 3, 'remera', i))
        for j in range(8): u = (j + .5) / 8; a = gr(mez(-2, 8, u)); o.append((*ha.pl(mez(D_, W, u) + v3(0, -.0010 * j - .001, -.003), v3(math.sin(a), -.03, -math.cos(a)), ar, .104 + .016 * u, .0250, .07), 'sec', 1 if j < 4 else 2, 'secundaria', j))
        for j in range(4): o.append((*ha.pl(mez(S, D_, .24 + .25 * j) + v3(0, .001 + .001 * j, -.008), v3(-.05 + .03 * j, -.03, -1), ar, .082 + .007 * j, .0290, .10), 'sec', 1, 'secundaria', j + 10))
        for j in range(8): u = (j + .5) / 8; o.append((*ha.pl(mez(D_, W, u) + v3(0, .0040, -.006), v3(.02 + .08 * u, -.05, -1), ar, .050, .0250, .08, 'chica'), 'sec', 1 if j < 3 else 2, 'cobertora', j))
        for j in range(6): a = gr(16 + 13 * j); o.append((*ha.pl(mez(W, H, .04 + .17 * j) + v3(0, .0040, -.005), v3(math.sin(a), -.04, -math.cos(a)), ar, .048 - .003 * j, .0210, .06, 'chica'), 'prim', 1 if j < 2 else 2 if j < 4 else 3, 'cobertora', j + 8))
        for A, B, n_, h, l0, l1 in ((S + v3(-.006, .006, .008), D_ + v3(0, .004, .006), 6, 1, .040, .034), (D_ + v3(0, .004, .006), W + v3(0, .004, .006), 6, 2, .030, .026), (W + v3(0, .004, .006), H, 4, 3, .024, .018)):
            for f_ in range(3):
                for j in range(n_): u = (j + .5 * (f_ % 2) + .25) / n_; o.append((*ha.pl(mez(A, B, min(1, u)) + v3(0, .0030 - .0010 * f_, -.008 * f_ + .006), v3(.03, -.10, -1), ar + v3(0, 0, .25), mez(l0, l1, u), .0185, .14, 'chica'), 'ala', h, 'chica', j + 20 * f_))
        return o
    def col(cl, tu, u, v, n):
        if cl in ('remera', 'secundaria'): c = capa(tono(n, C['ala']), C['ala2'], .75 * (v > .1)); return capa(c, C['canto'], .75 * sua(-.45, -.85, v) * sua(.05, .2, u) + .35 * sua(.90, 1, u))
        if cl == 'cobertora': c = capa(tono(n, C['ala']), C['lomo'], .6); return capa(c, C['canto'], .85 * sua(.70, .98, u))
        return capa(capa(tono(n, C['lomo2']), C['lomo'], .9 * sua(.1, .7, u)), C['lomo3'], .45 * sua(.75, 1, u))
    for k in range(-5, 7): k_ = k - .5; a = gr(1.7 * k_); V, N, T, u, v, T2 = ha.pl(v3(.0022 * k_, .0140 - .0006 * abs(k_), -.094), v3(math.sin(a), -.02, -math.cos(a)), v3(0, 1, 0), .150 - .0022 * abs(k_), .0185, .03, 'cola'); c = capa(tono(len(V), C['cola']), C['ala2'], .5 * (v * k_ > 0) + .2 * sua(.6, 1, u)); pon(V, N, T, capa(c, C['canto'], .45 * sua(.5, .95, np.abs(v)) * (abs(k_) > 4)), (.80, 0, .18, 0), 'timon' if abs(k_) < 2 else 'timon_l' if k_ > 0 else 'timon_r', 14, 'timonera', T2, u, v)
    for j in range(16): k_ = j % 8 - 3.5; V, N, T, u, v, T2 = ha.pl(v3(.0046 * k_, .0200 - .0007 * abs(k_) - .0035 * (j // 8), -.078 - .012 * (j // 8)), v3(.05 * k_, -.02, -1), v3(0, 1, 0), .046, .0165, .05, 'chica'); pon(V, N, T, col('chica', j, u, v, len(V)), (.84, 0, .16, 0), 'timon', 16, 'pluma', T[:0], u, v)
    for s, l in ((1, 'l'), (-1, 'r')):
        e = np.array([s, 1, 1.0]); f = PIE * e
        for V, N, T, u, v, T2, hu, i, cl, tu in alas(s):
            c = col(cl, tu, u, v, len(V)) * (1 + r.normal(0, .05)); T2 = T[:0] if cl in ('cobertora', 'chica') and tu % 2 else T2
            if s < 0: V, N, T, T2 = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy(), T2[:, ::-1].copy()
            pon(V, N, T, c, (.80, 0, .20, 0), f'{hu}_{l}_{i}', 14, cl, T2, u, v)
        V, N, T, U, A = cb.cordon([CAD * e + v3(0, .010, .004), CAD * e + v3(0, -.016, -.006), mez(CAD, TOB, .80) * e, TOB * e + v3(0, .002, 0)], [.0190, .0215, .0125, .0052], 9, 6); pon(V, N, T, capa(tono(len(V), C['flanco']), C['panza'], .6 * sua(.2, .7, U)), (.86, 0, .1, 0), f'pata_{l}_1', 6 if s > 0 else 8, 'muslo', T[::3], u=np.full(len(V), .5))
        for j in range(12): a = j * PI2 / 6 + (j // 6) * .5; no = v3(math.cos(a), 0, math.sin(a)); V, N, T, u, v, T2 = ha.pl(mez(CAD, TOB, .42 + .22 * (j // 6)) * e + no * (.0135 - .003 * (j // 6)), uni(v3(no[0] * .2, -1, no[2] * .2 - .35)), no, .026, .0125, .06, 'chica'); pon(V, N, T, capa(tono(len(V), C['flanco']), C['panza'], .5 + .4 * sua(.5, 1, u)), (.84, 0, .2, 0), f'pata_{l}_1', 16, 'pluma', T[:0], u, v)
        V, N, T, U, A = cb.cordon([TOB * e + v3(0, .004, 0), TOB * e + v3(0, -.004, .002), mez(TOB, PIE, .5) * e, f + v3(0, .006, 0), f + v3(0, .001, .001)], [.0038, .0044, .0034, .0036, .0046], 7); pon(V, N, T, capa(tono(len(V), C['pata']), C['pata2'], .55 * (np.sin(U * 74) > .35) + .25 * sua(.2, 1, -N[:, 2])), (.46, 0, .0, 0), f'pata_{l}_2', 6 if s > 0 else 8, 'tarso', T[::2])
        for a, lg, de in ((-24 + 3 * s, .034, 0), (2 * s, .043, 0), (25 + 3 * s, .035, 0), (180, .026, 1)):
            a = gr(a); q = v3(math.sin(a), 0, math.cos(a)); g1, g3, g2 = E[f'garra_{l}_1'], E[f'garra_{l}_3'], E[f'garra_{l}_2']; P = [f + v3(0, .0022, 0), f + q * lg * .30 + v3(0, .0034, 0), f + q * lg * .64 + v3(0, .0018, 0), f + q * lg + v3(0, .0012, 0)]; V, N, T, U, A = cb.cordon(P, [.0042, .0036, .0037, .0028], 7); w = sua(.48, .70, U) if not de else 0 * U; Hh = np.zeros((len(V), 4), int); Ww = np.zeros((len(V), 4)); Hh[:, 0] = g2 if de else g1; Hh[:, 1] = g2 if de else g3; Ww[:, 0] = 1 - w; Ww[:, 1] = w; pon(V, N, T, capa(tono(len(V), C['pata']), C['pata2'], .6 * (np.sin(U * 46) > .3) + .3 * sua(0, -1, N[:, 1])), (.48, 0, .0, 0), (Hh, Ww), 7 if s > 0 else 9, 'dedo', T[::3])
            lu = .015 if de else .0105; B = f + q * lg + v3(0, .0016, 0); V, N, T, U, A = cb.cordon([B - q * .003, B + q * lu * .4 + v3(0, .0016, 0), B + q * lu * .8 + v3(0, -.0008, 0), B + q * lu + v3(0, -.0048, 0)], [.0025, .0021, .0013, .0002], 5); pon(V, N, T, tono(len(V), C['garra']), (.25, 0, .05, 0), f'garra_{l}_{2 if de else 3}', 7 if s > 0 else 9, 'uña', T[::2])
    for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .004, .08)): p.ao = np.clip(.46 + .54 * ao, 0, 1) if p.nombre in ('remera', 'secundaria', 'cobertora', 'timonera', 'chica', 'pluma') else np.clip(.16 + .84 * ao, 0, 1)
    # ---- la escarcha (grupo 1): agujas que le nacen en la punta de las plumas que miran para arriba, y los carámbanos del pico, la cola y el ala
    for k, (i, s_) in enumerate(hecho):
        P, n = Vd[i], uni(Nd[i])
        if n[1] < -.15 or r.random() > .62: continue
        w_ = Wx[k]; h4 = np.argsort(-w_)[:4]; x4 = w_[h4] / w_[h4].sum()
        for _ in range(3): d = uni(n + r.normal(0, .55, 3)); lg = r.uniform(.0035, .0085); B = P + n * .0052 + r.normal(0, .003, 3); l_ = uni(np.cross(d, v3(.3, .2, .9))) * .0011; V = np.array([B - l_, B + l_, B + d * lg]); pon(V, np.tile(n, (3, 1)), np.array([(0, 1, 2), (0, 2, 1)], np.int32), tono(3, C['hielo']), (.22, 0, .5, .05), (np.tile(h4, (3, 1)), np.tile(x4, (3, 1))), 11, 'aguja', np.zeros((0, 3), np.int32), g=1)
    for B, lg, hu in [(v3(0, .0300, .1930), .020, 'quijada'), (v3(.004, .0296, .1760), .012, 'quijada'), (v3(.006, .0085, -.235), .030, 'timon'), (v3(-.004, .0085, -.218), .018, 'timon'), (v3(.010, .0080, -.190), .013, 'timon'), (v3(.030, -.062, .030), .022, 'pelvis'), (v3(-.020, -.066, .010), .028, 'pelvis'), (v3(.006, -.070, .044), .016, 'pelvis')]: V, N, T, U, A = cb.cordon([B, B - v3(0, lg * .5, -.0006), B - v3(0, lg, -.0016)], [.0030, .0019, .0002], 6); pon(V, N, T, tono(len(V), C['hielo']), (.06, 0, .7, .03), hu, 11, 'caramba', T[::2], g=1)
    return E, L
# ------------------------------------------------------------------ cómo se mueve: todo a saltos, y quieto entre salto y salto
PAR = dict(y=-.004, z=.002, cab=-43, lad=0, c1=8, c2=8, cy=0, cabp=25, caby=0, cabl=0, pico=-1, gola=0, f=1, fm=1, el=0, el2=0, ba=0, sw=0, ab=0, pu=0, da=0, dba=0, df=0, cola=10, colay=0, ac=-1, pies=1, mu=40, ta=-20, de=40, g1=12, g3=24, g2=22, parp=0, cre=0)
VU = dict(PAR, y=-P0[1], z=0, cab=-8, c1=-3, c2=0, cabp=10, f=.02, fm=.02, el=6, el2=3, pu=4, ab=6, cola=1, ac=6, pies=0, mu=52, ta=50, de=70, g1=52, g3=46, g2=40); AG = dict(cab=-34, y=-.030, c1=14, c2=12, cabp=14, cola=3)
def clips(E):
    L = []; G = lambda dur, cl, base=PAR: ma.Gesto(dur, cl, [], base); cam = lambda t, c, a: math.exp(-((t - c) / a) ** 2); sl = lambda t, K, d=.055: cu.saltos(t, K, d)
    def H_(n, dur, fps, bucle, f, ev=None): dur = math.ceil(dur * fps - .01) / fps; L.append(ha._clip(E, n, dur, fps, bucle, f, ev))
    def posado(t): q = PI2 * t / 6.0; bo = .006 * (cam(t, 2.18, .05) - .6 * cam(t, 2.30, .07)) + .006 * (cam(t, 4.95, .05) - .6 * cam(t, 5.07, .07)); p = dict(PAR); p.update(y=PAR['y'] + .0012 * math.sin(4 * q) - bo, cab=PAR['cab'] + .8 * math.sin(4 * q) - 260 * bo, caby=sl(t, [(0, 0), (.5, 38), (1.25, 24), (1.9, -30), (3.1, -46), (3.9, 8), (5.3, 0)]), cabl=sl(t, [(0, 0), (.5, -24), (1.25, 9), (1.9, 28), (3.1, 6), (3.9, -20), (5.3, 0)]), cabp=PAR['cabp'] + sl(t, [(0, 0), (1.25, 10), (1.9, -4), (3.1, 6), (3.9, 12), (5.3, 0)]), cola=PAR['cola'] - 900 * bo, gola=1.5 * math.sin(4 * q), parp=70 * (cam(t, 1.22, .045) + cam(t, 3.86, .045)), cy=sl(t, [(0, 0), (.55, 8), (1.95, -10), (3.95, 4), (5.35, 0)], .2)); return p
    H_('posado', 6.0, 24, True, posado)
    def escucha(t): p = dict(PAR); k = float(sua(.0, .10, t) * sua(3.0, 2.9, t)); p.update(cabl=-34 * k + sl(t, [(0, 0), (1.3, 0), (1.55, 62), (2.35, 0)]) * k, caby=18 * k + sl(t, [(0, 0), (1.55, -30), (2.35, 0)]) * k, cabp=PAR['cabp'] + 8 * k, y=PAR['y'] - .003 * k, c1=8 + 5 * k, cre=14 * k, parp=70 * cam(t, 1.52, .05)); return p
    H_('escucha', 3.0, 24, False, escucha)
    pi_ = G(1.10, [(0, PAR), (.10, dict(cabl=-20, caby=14, cabp=30)), (.20, dict(cab=-50, c1=-8, c2=-6, cabp=18, cabl=0, caby=0)), (.27, dict(cab=-16, y=-.022, c1=22, c2=18, cabp=10, cola=26, pico=3)), (.35, dict(cab=-40, y=-.008, c1=2, c2=2, cabp=20, cola=12, pico=-1)), (.50, dict(cab=-46, c1=-4, c2=-4, cabp=18)), (.57, dict(cab=-14, y=-.023, c1=23, c2=19, cabp=10, cola=28, pico=3)), (.66, dict(cab=-41, y=-.006, c1=3, c2=3, cabp=22, cola=12, pico=-1)), (.84, dict(cabl=26, caby=-18, cabp=32)), (1.10, PAR)]); H_('picotea', 1.10, 60, False, pi_, dict(pica=.27, pica_2=.57))
    sa = G(.34, [(0, PAR), (.06, dict(y=-.026, cab=-36, c1=14, mu=20)), (.11, dict(y=.010, cab=-48, c1=2)), (.18, dict(y=.040, cab=-42, cola=2, g1=36, g3=40)), (.25, dict(y=.006, g1=4, g3=6, cola=18)), (.28, dict(y=-.022, cab=-35, c1=16, g1=12, g3=24)), (.34, PAR)])
    def salta(t): p = sa(t); p['pies'] = 1 - float(sua(.10, .14, t) * sua(.255, .225, t)); return p
    H_('salta', .34, 60, False, salta, dict(suelta=.10, toca=.25))
    ca_ = G(2.2, [(0, PAR), (.14, dict(cab=-50, c1=-6, c2=-4, cabp=4, gola=14, cre=20)), (1.95, dict(cab=-49, c1=-5, c2=-4, cabp=5, gola=14, cre=20)), (2.2, PAR)])
    def canta(t): p = ca_(t); v = max(0, math.sin(t * 27) * .6 + math.sin(t * 61) * .5) * float(sua(.14, .22, t) * sua(1.96, 1.86, t)); p['pico'] = -1 + 20 * v; p['gola'] += 20 * v; p['cola'] += 5 * math.sin(t * 27) * float(sua(.14, .3, t) * sua(1.96, 1.8, t)); p['caby'] = sl(t, [(0, 0), (.9, 16), (1.5, -12), (2.0, 0)]); return p
    H_('canta', 2.2, 48, False, canta, dict(canta=.16))
    def sacude(t): s = float(sua(.10, .20, t) * sua(.92, .72, t)); p = dict(PAR); p.update(f=1 - .22 * s, fm=1 - .16 * s, el=12 * s, lad=14 * math.sin(t * 84) * s, cabl=-16 * math.sin(t * 84 + .5) * s, colay=18 * math.sin(t * 84 - 1.2) * s, cola=10 + 8 * s, gola=18 * s, cre=40 * s, da=9 * math.sin(t * 84 - .6) * s, parp=60 * s, y=PAR['y'] - .004 * s, pico=-1); return p
    H_('sacude', 1.0, 60, False, sacude)
    def volar(t): p = t / .10; q = PI2 * p; d = dict(VU); d.update(ha.aletazo(p, 1.12)); d.update(y=-P0[1] + .006 * math.sin(q - 1.0), cab=-16 + 3 * math.sin(q + .5), cabp=18 - 3 * math.sin(q + .5), cola=2 + 5 * math.sin(q - 1.9), ac=6); return d
    H_('volar', .20, 120, True, volar, dict(aletea=.03)); V0 = volar(0.0)
    des = G(.24, [(0, PAR), (.055, dict(y=-.040, cab=-30, c1=16, c2=14, cabp=10, f=.86, fm=.92, el=8)), (.10, dict(y=-.004, cab=-46, f=.06, fm=.05, el=64, el2=-10)), (.15, dict(y=.030, cab=-40, f=.03, fm=.03, el=-28, el2=10, ba=8, ab=8, cola=-4, ac=14)), (.24, {k: V0[k] for k in V0})])
    def despega(t): p = des(t); p['pies'] = 1 - float(sua(.10, .16, t)); p['y'] = mez(p['y'] if t < .14 else .030, V0['y'], float(sua(.12, .24, t))); return p
    H_('despega', .24, 80, False, despega, dict(suelta=.10))
    ate = G(.42, [(0, V0), (.08, dict(cab=-52, el=52, el2=-14, ba=-20, ab=12, cola=34, ac=17, f=.03, fm=.03)), (.14, dict(cab=-58, el=-14, el2=12, f=.04, fm=.04)), (.19, dict(cab=-56, el=48, el2=-16, f=.14, fm=.18, g1=-14, g3=-10, g2=-22)), (.25, dict(cab=-46, y=-.034, el=20, f=.55, fm=.62, ba=0, ab=0, cola=-6, ac=4, g1=12, g3=24, g2=22, c1=16, c2=12)), (.32, dict(y=.003, f=.98, fm=1, el=2, cola=20, c1=4)), (.42, PAR)], V0)
    def aterriza(t): p = ate(t); u = float(sua(.02, .20, t)); p['pies'] = float(sua(.05, .18, t)); p['y'] = mez(-P0[1], p['y'] if t > .19 else 0, u); p['mu'], p['ta'], p['de'] = mez(52, -10, u), mez(50, 0, u), mez(70, 0, u); return p
    H_('aterriza', .42, 80, False, aterriza, dict(toca=.20))
    HE = dict(PAR, y=-.046, cab=-27, lad=5, c1=-13, c2=-12, cabp=33, caby=20, cabl=19, cola=3, colay=-4, parp=47, g1=20, g3=34, g2=30, mu=10, gola=7, cre=26); H_('helado', .2, 10, True, lambda t: dict(HE)); return L
HUESOS = ['pelvis', 'cabeza', 'quijada', 'ala_l_1', 'prim_l_3', 'sec_r_2', 'timon', 'garra_l_1', 'garra_r_2']; CLIPS = ['posado', 'escucha', 'picotea', 'salta', 'canta', 'sacude', 'volar', 'despega', 'aterriza', 'helado', 'quieto']
def ficha(E, Q): return dict(id=ID, talla=1.0, alto=.5, peso=.02, nota='16 cm de pico a cola, a su medida: quien lo use lo agranda si quiere. El origen es donde apoya, entre los pies; en `volar` va centrado. Grupo 1, la escarcha (solo con `helado`). Lo lleva petirrojo3d.ts.', cortes=False, variantes=[dict(n='vivo', grupos=[], peso=1)], cadenas=[], luces={}, mira=dict(huesos=dict(cuello_1=.15, cuello_2=.2, cabeza=.65), giroMax=130, alzaMax=70), acciones=dict(quieto=dict(clip='posado', mezcla=.1)), marchas=[])
if __name__ == '__main__':
    q = sys.argv[1:] or ['ver']; ruta = cb.TMP + f'/{ID}.pkl'; E, L = malla(); Q = clips(E); ha.K_ = K_; E, L, Q = ha.agranda(E, L, Q); P = cb.juntar(L); KQ = {k['n']: k for k in Q}; n = {}; [n.__setitem__(p.nombre, n.get(p.nombre, 0) + len(p.T)) for p in L]; print(len(P.T), 'triángulos,', len(P.T2), 'la liviana,', len(P.V), 'puntos,', len(E), 'huesos', n)
    if 'ver' in q:
        I = []
        for c, i, vs, ce, pp, gr_ in (('posado', 0, ((62, 8), (20, 8), (150, 22)), (0, .056, 0), 2300, (0,)), ('picotea', 16, ((80, 6),), (0, .050, .0), 2300, (0,)), ('helado', 0, ((35, 8),), (0, .046, 0), 2500, (0, 1)), ('posado', 50, ((40, 6),), (0, .088, .03), 5200, (0,)), ('aterriza', 9, ((50, 12),), (0, .06, 0), 1500, (0,)), ('salta', 11, ((70, 4),), (0, .060, 0), 2300, (0,))):
            V, N = al.puesta(E, P, KQ[c], i); I += [cb.foto(P, a, e, pp, (300, 300), ce, 2, 'taller', V=V, N=N, piso=False, grupos=gr_) for a, e in vs]
        cb.guardar(cb.pegar(I, 4), cb.TMP + '/pet_ver.png'); print(cb.TMP + '/pet_ver.png')
    if 'exportar' in q: ok = sb.entrega(ID, 1.0, E, L, Q, ficha(E, KQ), HUESOS, CLIPS, alias=dict(quieto='posado'), hundido=.05, perdona=('patas no', 'no mira')); ha.bordes(cb.SALIDA + f'/{ID}.c3d', L); print('ok', ok)
