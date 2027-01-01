"""La Tejedora de Gente, la del Nido (acto 3). Hermana de la Madre del Pozo: mismos huesos y mismas marchas (`arana_reina.py`), otro cuerpo.
La vara (2 ene 2027): materia y peso. El vientre cuelga, tirante, y se ve que lleva gente adentro. El lomo son placas quebradas con pelo entre ellas, y atrás, cosida, la primera cara que intentó. Está remendada con seda vieja.
Las cuatro patas de adelante se van volviendo brazo: cuero, pellejo, muñeca y una mano de verdad, parada en las yemas. Y delante, sostenida por sus propias manos, la cara que se está tejiendo: media está hecha, la otra media son hebras, y por el hueco mira ella.
Cada punto lleva de qué es (`parte.w` del .c3d: diez veces la clase más cuánto, de 0 a 9), y el pelo fino, las venas, las grietas, lo que se mueve adentro y la trama de la cara los pone el juego (`tejedora_glsl.ts`).
    $PY -O tejedora_gente.py ver [cerca] | exportar | comprobar      (-O: lleva más de 80 huesos por los dedos)
"""
import sys, math, os, json, struct, numpy as np
import comun_bestias as cb, comun_alimanas as al, aranas as ar, arana_cueva as ac, arana_reina as re_
from comun_bestias import Barro, v3, uni, sua, mez, gr, ru, hexa, rx, ry, rz
from comun_alimanas import capa, tono, UP
from aranas import esp
ID = 'tejedora_gente'; re_.ID = ID; M = re_.M
#   clases (parte.w / 10): 1 pellejo del vientre, 2 placa, 3 pata (0 cáscara, 9 piel), 4 mano, 5 la cara tejida (0 hebras sueltas, 9 cerrada), 6 cerda (0 la raíz, 9 la punta), 7 paño, 8 jirón de tela vieja
C = {k: hexa(v) for k, v in dict(honda='#191216', carbon='#2b2528', ceniza='#554c48', hueso='#8c7e6b', claro='#c0af93', punta='#bfae92', pellejo='#a07c66', pellejo2='#78564d', livido='#5d4357', morado='#35212f', mugre='#30261f', piel='#c9a182', piel2='#966f58', nudo='#a2644f', una='#a8946f', una2='#33231c', seda='#cbbda4', seda2='#8f8271', cara='#dfcab0', cara2='#b0927c',
    cuenca='#4a363a', labio='#a5584d', pelo='#2e2422', pelo2='#6d5c50', lino='#6b5644', lino2='#3f3029', quemado='#2b1f1c', cuerno='#2a2022').items()}
re_.C.update(dict(corteza=C['ceniza'], corteza2=C['hueso'], carbon=C['carbon'], negra=C['honda'], piel=C['piel'], piel2=C['piel2'], roja=C['nudo'], una=C['una'] * .8, hueso=C['claro'], oro=hexa('#d2a24a')))
PZ = ac.Panza((0, .98, -1.06), (0, .17, -1), (.60, .53, .94))
RT = gr(21); RF = np.array([[1, 0, 0], [0, math.cos(RT), -math.sin(RT)], [0, math.sin(RT), math.cos(RT)]]); OF = v3(0, 1.08, 1.12)      # (el marco de la cara: mira un poco para arriba, como quien pide)
KF = 1.27      # (cuánto más grande que la de uno: es lo que se tiene que leer de lejos)
def en_cara(V): return OF + KF * np.asarray(V, float) @ RF
MASC = [(.50, .0, .270, .345, 11)]      # la primera que intentó: la lleva cosida en la grupa, y cuando ella da la espalda esa mira. Dónde va (z del vientre, x), medio ancho, medio alto, su azar
DEDOS = (-25, -7, 11, 31, -76); LARGO = (.93, 1.05, 1.0, .80, .80); BASE = (-.080, -.028, .027, .076, -.088)      # los cuatro dedos y el pulgar: hacia dónde va, cuánto mide y de qué parte de la palma sale

def mano_de(i):
    """El marco de la mano de una pata de adelante (lado izquierdo): muñeca, yema, hacia dónde va, hacia afuera, y los nudillos."""
    a, b = v3(M.J[i][3]), v3(M.J[i][4]); e = uni((b - v3(M.J[i][0])) * [1, 0, 1]); n = uni(np.cross(UP, e)); w = a + v3(0, -.012, 0); K = []
    for j in range(5):
        if j < 4: K.append(w + e * (.235 - .030 * abs(j - 1.2)) + n * BASE[j] + v3(0, -.030 - .010 * abs(j - 1.3), 0))
        else: K.append(w + e * .085 + n * BASE[j] + v3(0, -.050, 0))
    return w, b, e, n, K
def dedo_de(i, j):
    """Por dónde va un dedo: nudillo, las dos coyunturas y la yema, apoyada."""
    w, b, e, n, K = mano_de(i); f = e * math.cos(gr(DEDOS[j])) + n * math.sin(gr(DEDOS[j])); s = LARGO[j]; k = K[j]
    if j < 4: p1 = k + f * .165 * s + v3(0, .022, 0); p2 = p1 + f * .120 * s + v3(0, -.052, 0); p3 = p2 + f * .050 * s; p3[1] = .014
    else: p1 = k + f * .130 * s + v3(0, .004, 0); p2 = p1 + f * .095 * s + e * .03 + v3(0, -.050, 0); p3 = p2 + f * .03 + e * .03; p3[1] = .014
    return k, p1, p2, p3, f
HM = re_.huesos_mas
def huesos_mas(E):
    HM(E)
    for l, m in (('l', v3), ('r', esp)):
        for i in (1, 2):
            for j in range(5): k, p1, p2, p3, f = dedo_de(i, j); E.pon(f'dedo_{l}{i}_{j + 1}', f'pata_{l}{i}_4', m(k)); E.pon(f'falange_{l}{i}_{j + 1}', f'dedo_{l}{i}_{j + 1}', m(p1), fin=m(p3))
    E.pon('delantal_1', 'lomo_2', (0, .66, .93)); E.pon('delantal_2', 'delantal_1', (0, .42, 1.02), fin=(0, .15, 1.06)); E.pon('cara', 'cabeza', en_cara((0, .30, -.02)))
def esqueleto(): return ar.esqueleto(M, huesos_mas)
def T_(V, N, T, c, mat, H, W, zona, parte=0, T2=None, nombre=''): p = cb.Trozo(V, N, T, np.clip(c, 0, 1), mat, H, W, parte, 0, T2=T2, nombre=nombre); p.zona = np.broadcast_to(np.asarray(zona, float), (len(p.V),)).copy(); return p
def en(E, n, *h): return np.tile([E[q] if isinstance(q, str) else q for q in h] + [0] * (4 - len(h)), (n, 1))
def gira_x(V, N, T, T2): return V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy(), T2[:, ::-1].copy()

# ------------------------------------------------------------------ el vientre
def costuras_de(b, D0, D1, n, medio=.088, r=.0165, comba=.03, sale=.012):
    """Un tajo cerrado con puntadas gruesas: los puntos del tajo y las puntadas (centro, a lo largo, a lo ancho, normal)."""
    t = np.linspace(0, 1, n); D = uni(v3(D0))[None] * (1 - t[:, None]) + uni(v3(D1))[None] * t[:, None]; P, No = PZ.piel(D); Pd = b.d(P); P = P - No * Pd[:, None]; return P, No
def puntadas(P, No, d, medio=.088, r=.0165):
    L = []; ta = uni(np.gradient(P, axis=0))
    for k in range(len(P)):
        la = uni(np.cross(No[k], ta[k]) + ta[k] * d.uniform(-.35, .35)); m = medio * d.uniform(.75, 1.2); s = d.uniform(-.2, .2) * m; L.append([P[k] - la * (m - s) + No[k] * -.012, P[k] - la * m * .5 + No[k] * .020, P[k] + la * m * .5 + No[k] * .024, P[k] + la * (m + s) + No[k] * -.012])
    return L
TAJOS = [((.42, .86, -.55), (.97, .30, .18), 10), ((-.55, .80, .10), (-.90, .22, .70), 9)]
def barro_panza():
    b = Barro(); b.huevo(PZ.c, PZ.semi, PZ.R, k=.05, n='panza'); b.huevo(PZ.a((0, -.40, .22)), (.52, .36, .62), PZ.R, k=.18, n='panza'); b.huevo(PZ.a((0, .30, .30)), (.46, .36, .52), PZ.R, k=.16, n='panza'); b.hueso((0, .87, -.14), (0, .95, -.46), .135, .27, k=.10, n='panza')
    for x, y in ((0, .06), (.10, -.05), (-.10, -.05)): q = PZ.a((x, y, .95)); b.hueso(q, q + v3(x * .5, .03, -.21), .070, .028, k=.05, n='hilera')
    for y, a in ((-.28, .022), (-.62, .020)): b.tubo([PZ.a((-.80, y * .6, -.60)), PZ.a((-.45, y, -.80)), PZ.a((0, y * 1.1, -.86)), PZ.a((.45, y, -.80)), PZ.a((.80, y * .6, -.60))], (0, 0), op='surco', am=a, k=.05, n='pliegue')
    return b
def donde_mascara(b, k): zc, xc, a, h, s = MASC[k]; P, No = PZ.piel(uni(v3(xc * 1.2, 1.0, zc))[None]); P = P - No * b.d(P)[:, None]; n = uni(No[0]); u = uni(v3(0, 0, 1) - n * (v3(0, 0, 1) @ n)); gi = gr(-11); r = np.cross(u, n); u, r = u * math.cos(gi) + r * math.sin(gi), r * math.cos(gi) - u * math.sin(gi); return P[0] + n * .030, np.array([r, u, n])      # (la frente hacia la cabeza de ella: de atrás se ve derecha)
def vientre(E):
    L = []; b = barro_panza(); d = np.random.default_rng(7); taj = [costuras_de(b, *t) for t in TAJOS]
    for (P, No) in taj: b.tubo([p for p in P], (0, 0), op='surco', am=.030, k=.034, n='tajo')
    V, N, T = al.bulto(b, .0135, lambda V, N: .012 * ru(V, 4.2, 3, 5)); q = PZ.q(V); hon = cb.hondura(V, N, T); n1, n2, n3 = ru(V, 3.4, 3, 1), ru(V, 9, 2, 4), ru(V, 21, 2, 8); al_ = sua(-.75, .85, q[:, 1]); dt = np.min([np.min(np.linalg.norm(V[:, None] - P[None], axis=2), 1) for P, _ in taj], 0)
    c = capa(tono(len(V), C['morado']), C['pellejo2'], .15 + .85 * al_); c = capa(c, C['pellejo'], .85 * al_ * sua(-.25, .35, n1)); c = capa(c, C['livido'], .75 * sua(.06, .36, n2 - .4 * n1)); c = capa(c, C['claro'], .30 * sua(.12, .4, n3) * al_); c = capa(c, C['mugre'], .70 * sua(.02, .30, -n1 + .5 * n3) * sua(.1, .8, al_)); c = capa(c, C['honda'], .85 * np.clip(-hon * 1.5, 0, 1))
    c = capa(c, hexa('#5a3038'), .75 * sua(.15, .03, dt)); c = capa(c, C['claro'], .45 * sua(.045, .075, dt) * sua(.13, .08, dt)); c = capa(c, C['honda'], .95 * sua(.030, .012, dt)); mat = np.stack([.34 + .16 * n2, 0 * n1, .55 + 0 * n1, 0 * n1], 1)
    X, Nn, F, D = cb.pareja(V, N, T, 1040, 1 + .8 * sua(.12, .03, dt), dict(c=cb.lineal(np.clip(c, 0, 1)), m=mat)); H, W = pesos_vientre(E, X); L.append(T_(X, Nn, F, cb.srgb(D['c']), D['m'], H, W, 11, nombre='panza'))
    # las placas quebradas del lomo
    m = [donde_mascara(b, k) for k in range(len(MASC))]; S = [PZ.a((x, .95, z)) for x, z in ((.02, -.84), (.26, -.56), (-.24, -.50), (.05, -.26), (.30, -.04), (-.28, .06), (.02, .16), (.30, .50), (-.30, .56), (.05, .88))]; S = np.array([p - (b.n(p[None]) * b.d(p[None])[:, None])[0] for p in S]); alto = d.uniform(.030, .066, len(S)); pen = [uni(d.normal(0, 1, 3)) * d.uniform(.16, .30) for _ in S]
    def forma(P, di):
        Pw = P + .022 * np.stack([ru(P, 6, 2, s) for s in (3, 5, 9)], 1); f = np.linalg.norm(Pw[:, None] - S[None], axis=2); o = np.argsort(f, 1)[:, :2]; bo = (f[np.arange(len(P)), o[:, 1]] - f[np.arange(len(P)), o[:, 0]]) / 2; k = o[:, 0]; qq = PZ.q(P); li = .50 * (1 - .55 * (qq[:, 2] - .02) ** 2) + .10 * ru(P, 7, 2, 21); reg = (np.abs(qq[:, 0]) - li) * .55; top = di - np.clip(alto[k] + ((P - S[k]) * np.array(pen)[k]).sum(1), .012, .090) - .006 * ru(P, 26, 2, 2)
        return np.maximum.reduce([top, -(di + .020), .013 - bo + .012 * ru(P, 17, 2, 6), np.where(qq[:, 1] > 0, reg, .2)])
    V, N, T = cb.cascara(b.d, forma, ((-.52, 1.02, -2.02), (.52, 1.78, -.16)), h=.0125, adentro=-.004); k = np.argmin(np.linalg.norm(V[:, None] - S[None], axis=2), 1); pinta_placa(E, L, V, N, T, d.uniform(0, 1, len(S))[k], 560, 190, lambda X: pesos_vientre(E, X), 7)
    for (P, No) in taj:
        for q_ in puntadas(P, No, d): V, N, T, T2, ix, _ = al.manga(q_, [.010, .0165, .0165, .010], 4, None, [0, 1, 3], 2); H, W = pesos_vientre(E, V); L.append(T_(V, N, T, capa(tono(len(V), C['seda'] * d.uniform(.75, 1.05)), C['seda2'], sua(1, 0, np.abs(ix - 1.5))), (.62, 0, .3, 0), H, W, 0, T2=T2, nombre='puntada'))
    for k in range(len(MASC)): L += mascara(E, k, *m[k])
    # las cerdas: salen de entre las placas y por los costados, para atrás
    pts = cb.siembra(X, Nn, sua(-.15, .25, PZ.q(X)[:, 1]) + .02, .046, 230); li = np.abs(PZ.q(X[pts])[:, 0]); D_ = uni(Nn[pts] * 1.0 + v3(0, .15, -.60) + d.normal(0, .16, (len(pts), 3))); la = d.uniform(.20, .40, len(pts)) * (1 - .35 * sua(.55, .95, li)); L.append(cerdas(E, X[pts] - Nn[pts] * .01, D_, la, .0235, Nn[pts], lambda c: pesos_vientre(E, X[pts][c]), d, 2))
    for zc, a0, la_ in ((.98, 0, .34), (.90, .9, .28), (.92, -.9, .30), (.70, 1.9, .30), (.62, -1.8, .26)): D1 = uni(v3(math.sin(a0) * .8, math.cos(a0) * .6 - .2, zc)); P, No = PZ.piel(D1[None]); L.append(jiron(E, P[0] - No[0] * .02, uni(No[0] * .35 + v3(0, -1, -.10)), la_, .060, d, lambda V: pesos_vientre(E, V)))
    return L, b
def pesos_vientre(E, X): w = sua(-.40, -.90, X[:, 2]); w0 = sua(-.34, -.16, X[:, 2]); return en(E, len(X), 'panza_1', 'panza_2', 'pelvis'), np.stack([(1 - w) * (1 - w0), w, w0 * (1 - w), 0 * w], 1)
def pinta_placa(E, L, V, N, T, az, n, lej, pesa, s, parte=0):
    """Hueso viejo: cada placa de su tono, el canto gastado y claro, la cara sucia, y lo que queda debajo, negro."""
    hon = cb.hondura(V, N, T); n1, n2 = ru(V, 6, 3, s), ru(V, 19, 2, s + 3); arr = sua(.10, .85, N[:, 1]); c = capa(tono(len(V), C['carbon'] * 1.3), C['ceniza'] * 1.15, .15 + .85 * az); c = capa(c, C['carbon'], .40 * sua(.0, .5, n1)); c = capa(c, C['hueso'] * 1.15, .95 * np.clip(hon * 2.0, 0, 1) * arr); c = capa(c, C['honda'], .80 * (1 - arr)); c = capa(c, C['honda'], .8 * np.clip(-hon * 1.5, 0, 1)); m = np.stack([.46 + .18 * n2 - .16 * np.clip(hon, 0, 1), 0 * n1, .05 + 0 * n1, 0 * n1], 1)
    X, Nn, F, D = cb.pareja(V, N, T, n, 1 + 1.4 * np.clip(np.abs(hon) * 1.5, 0, 1), dict(c=cb.lineal(np.clip(c, 0, 1)), m=m)); X2, N2, F2, D2, ix = al.cantos(X, F, 40, dict(c=D['c'], m=D['m'])); H, W = pesa(X2); p = T_(X2, N2, F2, cb.srgb(D2['c']), D2['m'], H, W, 21, parte, nombre='placa'); p.T2 = al.liviana_partida(X, Nn, F, X2, N2, ix, lej, 40); L.append(p)
def cerdas(E, P, D, la, an, Nn, pesa, d, una=2, parte=0, tinte=1.0):
    """Cerdas que cortan la silueta: la raíz oscura y la punta gastada, que agarra la luz de atrás."""
    V, N, T, T2, cu, pu = al.puas(P, D, la, an, Nn, una); H, W = pesa(cu); c = capa(tono(len(V), C['honda']), C['punta'] * tinte, pu * d.uniform(.55, 1.0, len(P))[cu]); return T_(V, N, T, c, (.60, 0, .75, 0), H, W, 60 + 9 * pu, parte, T2=T2, nombre='cerda')
def jiron(E, p, dr, la, an, d, pesa, parte=0):
    """Una hilacha de tela vieja, pegada de arriba: cuelga, se angosta y se deshace."""
    la0 = uni(np.cross(dr, v3(.3, .2, 1))); R = []
    for f in np.linspace(0, 1, 5): c = p + dr * la * f + v3(0, -.10 * la * f * f, 0) + la0 * d.normal(0, .012); w = an * (1 - .55 * f) * d.uniform(.8, 1.15); R.append([c - la0 * w, c + uni(np.cross(la0, dr)) * .012, c + la0 * w])
    V, N, T, T2, uv = al.jiron(R); H, W = pesa(np.tile(p, (len(V), 1))); return T_(V, N, T, capa(tono(len(V), C['seda']), C['seda2'], uv[:, 1]), (.8, 0, .6, 0), H, W, 80 + 9 * (1 - uv[:, 1]), parte, T2=T2, nombre='jiron')
def mascara(E, k, o, R):
    """Una de las caras que no le salieron: cada una peor. Hueca, partida, atada al lomo con dos vueltas de hilo."""
    zc, xc, a, h, s = MASC[k]; d = np.random.default_rng(s); b = Barro(); g = lambda q: d.normal(0, .016 + .010 * k, 3) * [1, 1, .3] + v3(*q); b.huevo((0, .04 * h, -.04), (a, h, .125), k=.03, n='m'); b.huevo((0, -.50 * h, .0), (a * .66, h * .52, .100), k=.06, n='m')
    for s_ in (-1, 1): b.huevo(g((s_ * a * .40, .12 * h, .085)), (a * (.24 + .06 * (s_ > 0)), h * .15, .065), k=.018, op='-', n='ojo'); b.tubo([g((s_ * a * .14, .30 * h, .080)), g((s_ * a * .46, .34 * h, .078)), g((s_ * a * .78, .18 * h, .05))], (.014, .018, .010), k=.02, n='ceja')
    if k < 2: b.hueso(g((0, .10 * h, .080)), g((0, -.20 * h, .115)), .016, .026, k=.02, n='nariz')
    b.huevo(g((.02, -.50 * h, .085)), (a * .27, h * .13, .065), k=.016, op='-', n='boca'); V, N, T = b.cocer(.0095); hon = cb.hondura(V, N, T); n1, n2 = ru(V, 9, 3, s), ru(V, 24, 2, s + 1); hu = sua(.062, .020, V[:, 2] - .0) * (np.abs(V[:, 0]) < a * .72) * (V[:, 1] < h * .34) * (V[:, 1] > -h * .74); c = capa(tono(len(V), C['cara2'] * .92), C['cara2'] * .85, sua(-.1, .4, n1)); c = capa(c, C['mugre'], .65 * sua(.05, .35, n2 + .3 * n1)); c = capa(c, C['honda'], .96 * np.clip(-hon * 1.9 + .9 * hu, 0, 1)); c = capa(c, C['mugre'] * .8, .8 * sua(.03, -.03, V[:, 2])); ok = V[:, 2] > -.075; T = T[ok[T].all(1)]; us = np.zeros(len(V), bool); us[T.ravel()] = True; ix = np.cumsum(us) - 1; V, N, c, hon, T = V[us], N[us], c[us], hon[us], ix[T].astype(np.int32)
    X, Nn, F, D = cb.pareja(V, N, T, 230, 1 + 1.6 * np.clip(-hon * 2, 0, 1), dict(c=cb.lineal(np.clip(c, 0, 1)))); Xw = o + X @ R; H, W = pesos_vientre(E, np.tile(o, (len(X), 1))); p = T_(Xw, Nn @ R, F, cb.srgb(D['c']), (.70, 0, .10, 0), H, W, 22, nombre='mascara'); al.ligera(p, 80); L = [p]
    for s_, y in ((1, .30), (-1, -.24)):
        q = [v3(-a * 1.20, h * (y + .16 * s_), -.085), v3(-a * .55, h * (y + .05 * s_), .098), v3(a * .55, h * (y - .05 * s_), .098), v3(a * 1.20, h * (y - .16 * s_), -.085)]; V, N, T, T2, ix, _ = al.manga([o + v @ R for v in q], [.010, .0125, .0125, .010], 4, None, [0, 1, 2, 3], 2); H, W = pesos_vientre(E, np.tile(o, (len(V), 1))); L.append(T_(V, N, T, capa(tono(len(V), C['seda']), C['seda2'], d.uniform(0, .6, len(V))), (.6, 0, .3, 0), H, W, 0, T2=T2, nombre='puntada'))
    return L

# ------------------------------------------------------------------ el pecho: caparazón quebrado, con pelo en las grietas
def pecho(E):
    L = []; b = Barro(); re_.pecho(b); d = np.random.default_rng(13); pesa = lambda X: (en(E, len(X), 'lomo_2', 'cabeza', 'panza_1'), (lambda wc, wp: np.stack([(1 - wc) * (1 - wp), wc, wp * (1 - wc), 0 * wc], 1))(sua(.36, .60, X[:, 2]), sua(-.10, -.26, X[:, 2])))
    V, N, T = al.bulto(b, .0125, lambda V, N: .008 * ru(V, 7, 3, 5)); hon = cb.hondura(V, N, T); n1, n2 = ru(V, 5, 3, 1), ru(V, 15, 2, 4); arr = sua(-.3, .7, N[:, 1]); c = capa(tono(len(V), C['honda']), C['carbon'], .3 + .7 * arr); c = capa(c, C['livido'] * .8, .6 * arr * sua(-.05, .4, n1)); c = capa(c, C['ceniza'], .5 * arr * sua(.0, .4, n2)); c = capa(c, C['honda'], .9 * np.clip(-hon * 1.4, 0, 1)); mt = np.stack([.55 + .15 * n2, 0 * n1, .12 + 0 * n1, 0 * n1], 1)
    X, Nn, F, D = cb.pareja(V, N, T, 430, None, dict(c=cb.lineal(np.clip(c, 0, 1)), m=mt)); H, W = pesa(X); L.append(T_(X, Nn, F, cb.srgb(D['c']), D['m'], H, W, 23, nombre='pecho'))
    cen = v3(0, .86, .16); S = []
    for x, z in ((0, .60), (.25, .52), (-.26, .49), (.37, .22), (-.38, .26), (.14, .26), (-.14, .20), (.02, .0), (.32, -.06), (-.30, -.10), (0, -.25)): di = uni(v3(x, 1.25, z) - cen); S.append(cen + di * float(cb.rayos(b.d, cen, di, .7)[0]))
    S = np.array(S); alto = d.uniform(.020, .046, len(S)); pen = np.array([uni(d.normal(0, 1, 3)) * d.uniform(.10, .22) for _ in S])
    def forma(P, di):
        Pw = P + .022 * np.stack([ru(P, 7, 2, s) for s in (13, 15, 19)], 1); f = np.linalg.norm(Pw[:, None] - S[None], axis=2); o = np.argsort(f, 1)[:, :2]; bo = (f[np.arange(len(P)), o[:, 1]] - f[np.arange(len(P)), o[:, 0]]) / 2; k = o[:, 0]; reg = (np.sqrt((P[:, 0] / .47) ** 2 + ((P[:, 2] - .15) / .60) ** 2) - 1) * .42 + .04 * ru(P, 8, 2, 4); top = di - np.clip(alto[k] + ((P - S[k]) * pen[k]).sum(1), .012, .062) - .005 * ru(P, 28, 2, 2)
        return np.maximum.reduce([top, -(di + .020), .012 - bo + .011 * ru(P, 19, 2, 6), np.where(P[:, 1] > .88, reg, .2)])
    V, N, T = cb.cascara(b.d, forma, ((-.56, .84, -.52), (.56, 1.32, .84)), h=.0115, adentro=-.004); k = np.argmin(np.linalg.norm(V[:, None] - S[None], axis=2), 1); pinta_placa(E, L, V, N, T, d.uniform(0, 1, len(S))[k], 430, 140, pesa, 17)
    pts = cb.siembra(X, Nn, sua(.0, .4, Nn[:, 1]) * sua(.92, .70, X[:, 2]), .045, 120); D_ = uni(Nn[pts] + v3(0, .35, -.50) + d.normal(0, .2, (len(pts), 3))); L.append(cerdas(E, X[pts], D_, d.uniform(.18, .34, len(pts)), .0225, Nn[pts], lambda c: pesa(X[pts][c]), d, 2))
    t = np.linspace(0, 1, 7); P = np.array([v3(-.16 - .22 * u, 1.3, .40 - .46 * u) for u in t]); di = uni(P - cen); P = cen + di * (cb.rayos(b.d, np.tile(cen, (7, 1)), di, .8)[:, None] + .030); No = b.n(P)
    for q_ in puntadas(P, No, d, .078, .015): V, N, T, T2, ix, _ = al.manga(q_, [.010, .0155, .0155, .010], 4, None, [0, 1, 3], 2); H, W = pesa(V); L.append(T_(V, N, T, capa(tono(len(V), C['seda']), C['seda2'], sua(1, 0, np.abs(ix - 1.5))), (.62, 0, .3, 0), H, W, 0, T2=T2, nombre='puntada'))
    # los quelíceros: cuerno oscuro con pelo, recogidos debajo de la cara
    b3 = Barro(); re_.quelicero(b3); V, N, T = b3.cocer(.0085); pv = v3(M.quelicero); V = pv + (V - pv) * .88; hon = cb.hondura(V, N, T); n2 = ru(V, 16, 2, 3); c = capa(tono(len(V), C['cuerno']), C['ceniza'] * .8, .55 * sua(0, .9, N[:, 1] + N[:, 2] * .5) * sua(-.2, .4, n2)); c = capa(c, C['honda'], .8 * np.clip(-hon * 1.4, 0, 1)); X, Nn, F, D = cb.pareja(V, N, T, 120, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); k = cb.siembra(X, Nn, sua(-.2, .5, Nn[:, 2] + .4 * np.abs(Nn[:, 0])), .045, 22)
    for l, s in (('l', 1), ('r', -1)):
        e = np.array([s, 1, 1]); p = T_(X * e, Nn * e, F if s > 0 else F[:, ::-1].copy(), cb.srgb(D['c']), (.34, 0, .05, 0), *cb.pegado(len(X), E['quel_' + l]), 21, 1, nombre='quelicero'); al.ligera(p, 70); L.append(p); a = pv + (v3(M.colmillo) - pv) * .88; Vq, Nq, Tq, T2, ix, _ = al.manga([a + v3(0, .04, -.01), a + v3(-.005, -.08, .035), a + v3(-.030, -.17, .020), a + v3(-.055, -.25, -.030)], [.052, .044, .029, .012], 5, (1, 0, 0), [0, 1, 3], 2, 1.4)
        if s < 0: Vq, Nq, Tq, T2 = gira_x(Vq, Nq, Tq, T2)
        L.append(T_(Vq, Nq, Tq, capa(tono(len(Vq), C['honda'] * .8), C['cuerno'] * 1.5, ix / 3), (.16, 0, .15, 0), *cb.pegado(len(Vq), E['colm_' + l]), 0, 1, T2=T2, nombre='colmillo')); L.append(cerdas(E, X[k] * e, uni(Nn[k] + v3(0, -.8, .2)) * e, d.uniform(.09, .15, len(k)), .0165, Nn[k] * e, lambda c: cb.pegado(len(c), E['quel_' + l]), d, 2, 1))
    for az, alt, r in ((-50, 17, .040), (-37, 36, .030), (49, 20, .037), (38, 40, .027), (-63, 2, .027), (62, 3, .031)): di = v3(math.sin(gr(az)) * math.cos(gr(alt)), math.sin(gr(alt)), math.cos(gr(az)) * math.cos(gr(alt))); c0 = v3(0, .86, .74); t = float(cb.rayos(b.d, c0, di, .6)[0]); L += ojos(E, c0 + di * (t - r * .15), r, di, 'cabeza')
    return L
def ojos(E, c, r, mira, hueso):
    """Chico, negro y mojado: lo único que brilla es el punto de luz."""
    L = ar.ojo(E, c, r, mira, '#2c161c', .0, hueso, borde='#0a0709'); g = ar.ojo(E, c + uni(v3(mira) + v3(.35, .75, .35)) * r * .86, r * .30, v3(0, 0, 1), '#ffe6c0', .22, hueso, borde='#ffe6c0', filas=3, gajos=5); return [setattr(p, 'zona', np.zeros(len(p.V))) or p for p in L + g]

# ------------------------------------------------------------------ la cara que se está tejiendo
def falta(Q): return sua(.040, -.165, Q[:, 0] + .22 * (Q[:, 1] + .01) + .055 * ru(Q * [1, 1, 0], 7, 2, 4))
def barro_cara():
    b = Barro(); b.huevo((0, .045, -.030), (.238, .232, .174), k=.03, n='craneo'); b.huevo((0, -.120, .005), (.182, .215, .140), k=.08, n='quijada'); b.huevo((0, -.306, .070), (.060, .046, .050), k=.05, n='menton'); b.huevo((.130, -.052, .096), (.060, .038, .048), k=.05, par=True, n='pomulo')
    b.tubo([(.024, .124, .150), (.085, .100, .160), (.172, .034, .118)], (.017, .024, .012), k=.030, par=True, n='ceja'); b.huevo((.098, .024, .172), (.066, .042, .050), k=.028, op='-', par=True, n='cuenca')
    b.huevo((.098, .018, .116), (.054, .036, .042), k=.012, n='parpado'); b.tubo([(.044, .004, .150), (.098, -.014, .162), (.154, .004, .140)], (0, 0), op='surco', am=.011, k=.011, n='pestana'); b.huevo((-.098, .022, .115), (.060, .044, .15), k=.016, op='-', n='hueco')
    b.hueso((0, .075, .148), (0, -.070, .208), .017, .030, k=.030, n='nariz'); b.huevo((.028, -.086, .180), (.020, .016, .024), k=.014, par=True, n='aleta'); b.tubo([(.048, -.092, .160), (.080, -.140, .146), (.090, -.196, .124)], (0, 0), op='surco', am=.010, k=.022, par=True, n='pliegue')
    b.tubo([(-.068, -.212, .138), (-.028, -.178, .180), (0, -.183, .185), (.028, -.178, .180), (.068, -.212, .138)], (.009, .016, .015, .016, .009), k=.014, n='labio'); b.tubo([(-.058, -.222, .138), (0, -.236, .178), (.058, -.222, .138)], (.008, .021, .008), k=.014, n='labio'); b.tubo([(-.058, -.212, .164), (0, -.205, .204), (.058, -.212, .164)], (0, 0), op='surco', am=.036, k=.015, n='boca')
    b.huevo((0, -.03, -.125), (.204, .290, .212), k=.02, op='-', n='adentro'); b.caja((0, 0, -.27), (.5, .6, .20), k=.015, op='-', n='corte'); return b
def cara(E):
    L = []; b = barro_cara(); V, N, T = b.cocer(.0070); hon = cb.hondura(V, N, T); n1, n2 = ru(V, 8, 3, 2), ru(V, 26, 2, 5); fa = falta(V); fr = sua(-.1, .5, N[:, 2]); dd = lambda *P: np.min([np.linalg.norm(V - q, axis=1) for q in cb.curva([v3(p) for p in P], 24)], 0)
    c = capa(tono(len(V), C['cara']), C['cara2'], .75 * sua(-.05, .4, n1)); c = capa(c, hexa('#c99a84'), .42 * sua(.085, .02, np.linalg.norm((V - v3(.125, -.065, .13)) * [1, 1.2, .6], axis=1))); ojo = np.minimum(np.linalg.norm((V - v3(.098, .020, .13)) * [1, 1.5, .5], axis=1), np.linalg.norm((V - v3(-.098, .020, .13)) * [1, 1.5, .5], axis=1)); c = capa(c, C['cuenca'], .95 * sua(.098, .046, ojo)); c = capa(c, C['cara2'] * .72, .75 * sua(.13, .22, np.abs(V[:, 0]))); c = capa(c, C['cara2'] * .62, .7 * sua(-.235, -.30, V[:, 1])); c = capa(c, C['cara'] * .92, .75 * sua(.050, .030, np.linalg.norm((V - v3(.098, .026, .155)) * [1, 1.45, .6], axis=1)))
    c = capa(c, C['honda'], .95 * sua(.013, .006, dd((.044, .004, .152), (.098, -.014, .164), (.154, .004, .142)))); c = capa(c, C['labio'], .85 * sua(.030, .016, np.minimum(dd((-.058, -.208, .145), (0, -.184, .190), (.058, -.208, .145)), dd((-.05, -.224, .145), (0, -.236, .190), (.05, -.224, .145))))); dxy = np.min([np.hypot(V[:, 0] - q[0], V[:, 1] - q[1]) for q in cb.curva([v3(-.052, -.213, 0), v3(0, -.206, 0), v3(.052, -.213, 0)], 24)], 0); c = capa(c, C['honda'] * .6, .98 * sua(.0165, .0095, dxy) * (V[:, 2] > .05)); ne = v3(0, 1, 0); hp = sua(.150, .196, V[:, 1] + 1.1 * V[:, 0] ** 2 + .030 * ru(V * [1, .15, 1], 30, 2, 9)); c = capa(c, C['pelo'] * (1 + .5 * ru(V * [1, .12, 1], 42, 2, 3))[:, None], .96 * hp); c = capa(c, C['mugre'], .55 * sua(.02, .35, n2 + .5 * n1) * sua(-.02, -.30, V[:, 1])); c = capa(c, C['honda'], .9 * np.clip(-hon * 1.3, 0, 1) * sua(.02, .06, np.abs(V[:, 0] - .098) + .0)); c = capa(c, C['mugre'] * .7, .9 * (1 - fr)); c = capa(c, C['cara2'] * .8, .45 * fa)
    X, Nn, F, D = cb.pareja(V, N, T, 560, 1 + 3.5 * sua(.12, .05, ojo) * fr + 3.0 * sua(.10, .05, np.linalg.norm((V - v3(0, -.21, .16)) * [.8, 1.3, .5], axis=1)) + 1.5 * sua(.08, .03, np.linalg.norm((V - v3(0, -.04, .19)) * [1, .6, 1], axis=1)), dict(c=cb.lineal(np.clip(c, 0, 1)))); w = cb.pegado(len(X), E['cara']); p = T_(en_cara(X), Nn @ RF, F, cb.srgb(D['c']), (.66, 0, .34, 0), *w, 50 + 9 * (1 - falta(X)), 1, nombre='cara'); al.ligera(p, 420, 1 + 3 * sua(.12, .05, np.minimum(np.linalg.norm((X - v3(.098, .02, .13)) * [1, 1.4, .5], axis=1), np.linalg.norm((X - v3(0, -.21, .16)), axis=1)))); L.append(p)
    L += ojos(E, en_cara((-.096, .022, .050)), .058, v3(0, .35, 1), 'cabeza')
    d = np.random.default_rng(5); K = lambda V: cb.pegado(len(V), E['cara'])      # la costura por donde va: puntadas entre lo cerrado y lo abierto
    for y in (.235, .17, -.155, -.265):
        x = -.02 - .22 * (y + .01); z = float(cb.rayos(b.d, v3(x, y, .5), v3(0, 0, -1), .6)[0]); q = v3(x, y, .5 - z); V, N, T, T2, ix, _ = al.manga([en_cara(q + v3(a * .050, d.uniform(-.012, .012), s)) for a, s in ((-1, -.006), (-.4, .012), (.4, .012), (1, -.006))], [.006, .0085, .0085, .006], 4, None, [0, 1, 3], 2); L.append(T_(V, N, T, hexa('#7a3f38'), (.6, 0, .2, 0), *K(V), 0, 1, T2=T2, nombre='puntada'))
    # la aguja, en su otra mano
    a = E.pos('dedos_r_1') + v3(.02, -.02, .05); s = uni(en_cara((-.17, -.16, .06)) - a); V, N, T = cb.cono(a - s * .10, a + s * .20, .0135, 5); L.append(T_(V, N, T, capa(tono(len(V), hexa('#d9cdb4')), C['una'], .3), (.22, .0, .1, .01), *cb.pegado(len(V), E['dedos_r_1']), 0, 1, nombre='aguja'))
    return L
def pelo(E):
    """El pelo de la cara: mechones que salen del borde y caen para atrás, unos sobre la mejilla que ya está hecha."""
    L = []; d = np.random.default_rng(4)
    def mecha(P, r, peso, cl): V, N, T, T2, ix, _ = al.manga(P, [(r * k, r * .42 * k) for k in (.75, 1.0, 1.05, .95, .70, .12)], 4, (1, 0, .25), [0, 1, 3, 5], 2); u = ix / 5; c = capa(tono(len(V), C['pelo'] * d.uniform(.75, 1.15) if not cl else C['pelo2']), C['pelo2'], sua(.35, 1, u) * d.uniform(.15, .7)); w = sua(peso[0], peso[1], u); L.append(T_(V, N, T, c, (.44, 0, .25, 0), en(E, len(V), 'cara', 'cabeza', 'lomo_2'), np.stack([1 - sua(.05, .30, u), sua(.05, .30, u) * (1 - w), sua(.05, .30, u) * w, 0 * w], 1), 90, 1, T2=T2, nombre='mecha'))
    for k in range(33):
        a = gr(-114 + 228 * k / 32 + d.uniform(-6, 6)); x = math.sin(a); p = en_cara((x * .224, .045 + .214 * math.cos(a), -.020)); l = d.uniform(.55, 1.0); ba = max(0, -math.cos(a)); q1 = p + v3(x * .05, .035 * (1 - ba), -.10); q2 = v3(x * (.36 + .05 * d.random()), 1.19 - .17 * abs(x) - .10 * ba, .62); q3 = v3(x * (.44 + .06 * d.random()), 1.13 - .28 * abs(x) - .10 * ba, .40 - .12 * l); q4 = v3(x * (.52 + .06 * d.random()), 1.03 - .40 * abs(x), .18 - .30 * l); q5 = v3(x * (.56 + .08 * d.random()), .88 - .46 * abs(x) - .05 * l, .0 - .42 * l); on = d.normal(0, .020, (6, 3)) * np.array([0, .5, 1, 1, 1.2, 1.5])[:, None]; mecha(list(np.array([p, q1, q2, q3, q4, q5]) + on), d.uniform(.015, .031), (.3, .7), k % 5 == 2)
    for a, l in ((50, .7), (62, .9), (74, 1.05), (86, 1.1), (98, 1.0), (110, .8), (122, .7), (134, .5), (-52, .45), (-64, .6), (-78, .7), (-92, .6), (-108, .5)): r = gr(a); x = math.sin(r); p = en_cara((x * .228, .045 + .222 * math.cos(r), .0)); mecha([p, p + v3(x * .035, -.06, .05), p + v3(x * .050, -.20 * l, .11), p + v3(x * .030, -.34 * l, .13), p + v3(x * .0, -.47 * l, .10), p + v3(-x * .02, -.58 * l, .06)], d.uniform(.021, .033), (2, 3), a == 86)
    return L

# ------------------------------------------------------------------ las patas, y las manos en que terminan
_P = lambda L: [(a, b, r / re_.KM, q / re_.KM, l) for a, b, r, q, l in L]
ARRIBA = [(0, .00, .108, .112, 1), (0, .10, .094, .100, 0), (0, .28, .116, .130, 1), (0, .52, .106, .116, 0), (0, .76, .080, .084, 1), (0, .92, .092, .098, 1), (1, .03, .096, .100, 0), (1, .10, .082, .086, 1), (1, .24, .070, .074, 0), (1, .45, .080, .090, 1), (1, .70, .066, .070, 0), (1, .92, .062, .066, 1)]
BRAZO = _P(ARRIBA + [(2, .05, .066, .068, 0), (2, .16, .064, .066, 1), (2, .32, .075, .077, 1), (2, .55, .066, .066, 0), (2, .78, .051, .047, 1), (2, .94, .049, .041, 1), (3, .10, .050, .040, 1)]); ZANCO = _P(ARRIBA + [(2, .06, .060, .064, 0), (2, .18, .048, .052, 1), (2, .50, .044, .046, 1), (2, .84, .036, .038, 0), (2, .95, .044, .046, 1), (3, .14, .034, .036, 0), (3, .50, .028, .030, 1), (3, .86, .018, .020, 0)])
def patas(E):
    L = []; d = np.random.default_rng(21)
    for l in 'lr':
        for i in (1, 2, 3, 4):
            g = {}
            def pinta(tr, t, arr, V, N, i=i, g=g):
                u = tr + t; n1, n2, n3 = ru(V, 5.5, 3, 7 + i), ru(V, 15, 2, 9), ru(V, 32, 2, 3); an = lambda a, b, w=.04: sua(a - w, a + w, u) * sua(b + w, b - w, u); sk = np.clip(sua(2.02, 2.60, u) * (1 + .5 * n1), 0, 1) if i < 3 else 0 * u; c = capa(tono(len(V), C['honda'] * 1.25), C['carbon'] * 1.25, sua(-.8, .5, arr + .25 * n1)); c = capa(c, C['ceniza'] * 1.1, .85 * sua(.05, 1.0, arr + .2 * n1)); c = capa(c, hexa('#4a3a46'), .35 * sua(.0, .5, n1))
                for a, w in ((1.0, .085), (2.0, .075), (3.0, .05)): c = capa(c, C['honda'], .85 * an(a - w, a + w, .05) * (1 - sk))
                c = capa(c, C['claro'], .55 * an(.86, 1.02, .03) * sua(.3, .9, arr)); pi = capa(tono(len(V), C['piel']), C['piel2'], sua(-.25, .35, n1)); pi = capa(pi, C['livido'], .40 * sua(.05, .4, n2)); pi = capa(pi, C['mugre'], .50 * sua(.10, .40, n3 + .3 * n1)); c = capa(c, pi, sk); c = c * (1 + .10 * sua(.1, .9, arr) - .38 * sua(-.1, -.9, arr))[:, None]; g['z'] = 30 + 9 * sk; g['u'] = np.clip(u / 4, 0, 1); return np.clip(c * (1 + .10 * n2)[:, None], 0, 1), np.stack([.52 + .16 * n2, 0 * t, .08 + .26 * sk, 0 * t], 1)
            p, Q = ar.pata(E, M, l, i, pinta, 0, 1.0, 8, BRAZO if i < 3 else ZANCO, .026, .012, .012); p.zona = g['z']; p.tela = g['u']; L.append(p); pa = int(p.parte[0]); P, D_, la, H, W, Nn = [], [], [], [], [], []
            for tr, n, t0, t1, l0, l1 in ((0, 26, .06, .88, .15, .30), (0, 10, .86, 1.0, .24, .40), (1, 24, .06, .95, .13, .26), (2, 18 if i > 2 else 8, .04, .92 if i > 2 else .46, .10, .20)):
                for k in range(n): c, dd, lo, no, r, h, w = ar.en_pata(Q, tr, t0 + (t1 - t0) * (k + d.random()) / n); an = gr(d.uniform(-110, 110)); f = lo * math.cos(an) + no * math.sin(an); P.append(c + f * r * .85); D_.append(uni(f + dd * d.uniform(.30, .85) + d.normal(0, .08, 3))); la.append(d.uniform(l0, l1)); H.append(h); W.append(w); Nn.append(f)
            H, W = np.array(H), np.array(W); L.append(cerdas(E, np.array(P), np.array(D_), np.array(la), .0225, np.array(Nn), lambda c: (H[c], W[c]), d, 2, pa))
            if i in (1, 3): c, dd, lo, no, r, h, w = ar.en_pata(Q, 1, .30 if i == 1 else .12); L.append(jiron(E, c + lo * r * .5, uni(v3(0, -1, 0) + no * .2), .30 if i == 1 else .36, .050, d, lambda V: (np.tile(h, (len(V), 1)), np.tile(w, (len(V), 1))), pa))
            if i > 2:
                for s in (1, -1): c, dd, lo, no, r, h, we = ar.en_pata(Q, 3, .62); a = c + no * .016 * s; V, N, T = cb.cono(a, a + dd * .15 + no * .040 * s, .025, 5, curva_=lo * .035); L.append(T_(V, N, T, C['cuerno'] * 1.3, (.28, 0, 0, 0), np.tile(h, (len(V), 1)), np.tile(we, (len(V), 1)), 0, pa, nombre='garra'))
    for i in (1, 2): L += mano(E, i)
    return L
def mano(E, i):
    """Una mano de gente, de las que trabajaron: huesuda, con los tendones a la vista, los nudillos hinchados y las uñas largas y sucias. Nace de la muñeca y se para en las yemas."""
    w, b_, e, n, K = mano_de(i); ant = uni(w - v3(M.J[i][2])); m = np.mean(K[:4], 0); e2 = uni(m - w); up = uni(np.cross(e2, n)); up = up if up[1] > 0 else -up; R = np.array([n, up, e2]); L = []; b = Barro(); b.hueso(w - ant * .22, w - ant * .03, .052, .045, k=.04, n='brazo'); b.hueso(w - ant * .03, w + e2 * .06, .045, .046, k=.04, n='muneca'); b.huevo(w + e2 * .128, (.100, .040, .112), R, k=.030, n='palma'); b.huevo(w + n * .044 - ant * .025 + up * .012, (.020, .019, .024), k=.020, n='cubito'); b.hueso(w + e2 * .035 + n * BASE[4] * .55 - up * .012, K[4], .040, .031, k=.040, n='pulpejo')
    for j in range(4): b.huevo(K[j] + up * .004, (.027, .026, .029), R, k=.022, n='nudillo'); b.tubo([w + n * BASE[j] * .35 + up * .032, mez(w, K[j], .55) + up * .047, K[j] + up * .020], (.008, .0115, .010), k=.014, n='tendon')
    for j in range(3): h = mez(K[j], K[j + 1], .5); b.tubo([mez(w, h, .35) + up * .044, mez(w, h, .70) + up * .044, h + up * .020 + e2 * .01], (0, 0), op='surco', am=.014, k=.020, n='valle')
    V, N, T = b.cocer(.0064); hon = cb.hondura(V, N, T); n1, n2 = ru(V, 14, 2, 5), ru(V, 34, 2, 6); nu = np.min([np.linalg.norm(V - q, axis=1) for q in K], 0); c = capa(tono(len(V), C['piel']), C['piel2'], .8 * np.clip(-hon * 1.5 + .35 + .5 * n1, 0, 1)); c = capa(c, C['nudo'], .55 * sua(.050, .018, nu)); c = capa(c, C['claro'], .45 * np.clip(hon * 1.5, 0, 1)); c = capa(c, C['mugre'], .55 * sua(.05, .4, n2 + .3 * n1)); c = capa(c, C['mugre'], .85 * sua(.1, -.7, N @ up)); X, Nn, F, D = cb.pareja(V, N, T, 118, 1 + 1.2 * sua(.06, .02, nu), dict(c=cb.lineal(np.clip(c, 0, 1)))); w3 = sua(.045, -.045, (X - w) @ ant)
    pz = [(X, Nn, F, al.ligera(cb.Trozo(X, Nn, F, 0, 0, *cb.pegado(len(X), 0)), 64).T2, cb.srgb(D['c']), 'palma', w3, 40, (.50, 0, .30, 0))]
    for j in range(5):
        k0, p1, p2, p3, f = dedo_de(i, j); g = (1, 1.05, 1, .88, 1.12)[j]; Q = [k0 - f * .034 - v3(0, .006, 0), k0 + v3(0, .004, 0), mez(k0, p1, .5) + v3(0, .004, 0), p1 + v3(0, .006, 0), mez(p1, p2, .5), p2 + f * .004, mez(p2, p3, .55), p3 + v3(0, .010, 0)]; V, N, T, T2, ix, _ = al.manga(Q, [(q * g, q * g * .94) for q in (.029, .0385, .0290, .0385, .0280, .0335, .0250, .0190)], 6, None, [0, 1, 3, 5, 7], 2, .9, gira=.3); u = ix.astype(float); n1 = ru(V, 24, 2, j); cu = lambda a, s=.8: np.clip(1 - np.abs(u - a) / s, 0, 1)
        c = capa(tono(len(V), C['piel']), C['piel2'], .5 + .8 * n1); c = capa(c, C['nudo'], .55 * np.maximum.reduce([cu(1), cu(3), cu(5)])); c = capa(c, C['mugre'], .75 * sua(5.2, 7.2, u) + .3 * sua(.05, .4, n1)); c = capa(c, C['mugre'], .45 * sua(.0, -.8, N[:, 1])); pz.append((V, N, T, T2, c, f'dedo{j + 1}', sua(2.4, 3.6, u), 41, (.48, 0, .32, 0)))
        dd = uni(p3 - p2); o = uni(f * .9 + UP * .5 - dd * ((f * .9 + UP * .5) @ dd)); la = uni(np.cross(dd, o)); q0 = mez(p2, p3, .58) + o * .0215 * g; V, N, T, T2, ix, _ = al.manga([q0, q0 + dd * .034 + o * .004, p3 + f * .040 + v3(0, .008, 0), p3 + f * .072 + v3(0, .0, 0)], [(.0165, .005), (.0195, .0065), (.0160, .0050), (.0060, .003)], 4, la, [0, 1, 3], 2); pz.append((V, N, T, T2, capa(tono(len(V), C['una']), C['una2'], np.clip((ix == 0) * .8 + sua(1.5, 3, ix) * .75, 0, 1)), f'una{j + 1}', np.ones(len(V)), 0, (.26, 0, .25, 0)))
        if (i, j) in ((1, 2), (2, 1)): k = mez(k0, p1, .48) + v3(0, .004, 0); V, N, T = cb.anillo(k, p1 - k0, .0335, .0335, .026, .010, 8); pz.append((V, N, T, T, tono(len(V), C['seda'] * 0 + hexa('#d2a24a')), f'anillo{j + 1}', np.zeros(len(V)), 0, (.28, .9, 0, 0)))
    for l, s in (('l', 1), ('r', -1)):
        for V, N, T, T2, c, q, w_, z, mat in pz:
            if q[:6] == 'anillo' and (i, l) not in ((1, 'l'), (2, 'r')): continue
            if s < 0: V, N, T, T2 = gira_x(V, N, T, T2)
            j = q[-1]; H = en(E, len(V), f'pata_{l}{i}_4', f'pata_{l}{i}_3') if q == 'palma' else en(E, len(V), f'dedo_{l}{i}_{j}', f'falange_{l}{i}_{j}'); L.append(T_(V, N, T, c, mat, H, np.stack([1 - w_, w_, 0 * w_, 0 * w_], 1), z, {1: 2, 2: 3}[i] + (2 if l == 'r' else 0), T2=T2, nombre='mano')); L[-1].tela = np.repeat(np.linspace(0, 1, 8), 6).tolist() + [1.0] if q[:4] == 'dedo' else 0 * w_; L[-1].tela = np.asarray(L[-1].tela, float)
    return L

# ------------------------------------------------------------------ el delantal, con lo que la gente traía
def hilo(P, r, h, parte, col, n=4): V, N, T, T2, ix, _ = al.manga([v3(p) for p in P], [r] * len(P), n, None, [0, len(P) - 1], 2); return cb.Trozo(V, N, T, hexa(col), (.6, 0, .25, 0), *cb.pegado(len(V), h), parte, 0, T2=T2, nombre='hebra')
def boton(E, c, n, r, col, h, parte=0, metal=0.0, W=None):
    n = uni(v3(n)); V, N, T, T2, ix, _ = al.manga([c - n * .012, c - n * .010, c + n * .006, c + n * .010, c + n * .004], [.001, r * .96, r, r * .72, .001], 6, None, [0, 2, 4], 2); H = (np.tile(W[0], (len(V), 1)), np.tile(W[1], (len(V), 1))) if W else cb.pegado(len(V), E[h]); L = [cb.Trozo(V, N, T, hexa(col), (.28, metal, .05, 0), *H, parte, 0, T2=T2, nombre='boton')]; F = cb.eje(n)
    for a in (-1, 1): q = c + n * .011 + F[0] * r * .26 * a; V, N, T, T2, ix, _ = al.manga([q - n * .004, q + n * .003], [r * .15, .001], 5, None, [0, 1], 2); L.append(cb.Trozo(V, N, T, hexa('#1a1014'), (.8, 0, 0, 0), *((np.tile(W[0], (len(V), 1)), np.tile(W[1], (len(V), 1))) if W else cb.pegado(len(V), E[h])), parte, 0, T2=T2, nombre='boton'))
    return L
def donde(u, v): u, v = np.asarray(u, float), np.asarray(v, float); return np.stack([u * (.31 + .10 * v) + .030 * np.sin(u * 8 + 1) * v, .72 - .64 * v, 1.02 + .13 * np.sin(v * 2.2) - (.30 + .16 * v) * u * u + .062 * np.sin(u * 7.2 + 1.3 * v + .6) * sua(.05, .8, v) + .020 * np.sin(u * 15 + 2) * v], -1)
def pesos(E, v): v = np.atleast_1d(v); a, b = sua(.05, .40, v), sua(.45, .95, v); return np.tile([E['lomo_2'], E['delantal_1'], E['delantal_2'], 0], (len(v), 1)), np.stack([1 - a, a * (1 - b), a * b, 0 * v], 1)
def delantal(E):
    nu, nv = 15, 12; U, W_ = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv)); V = donde(U.ravel(), W_.ravel()); V[:, 1] += .030 * np.abs(np.sin(U.ravel() * 6)) * (W_.ravel() > .97); T = [(a, a + nu, a + 1) for j in range(nv - 1) for i in range(nu - 1) for a in [j * nu + i]] + [(a + 1, a + nu, a + nu + 1) for j in range(nv - 1) for i in range(nu - 1) for a in [j * nu + i]]; T = np.array(T, np.int32); N = cb.normales_malla(V, T)
    if N[:, 2].mean() < 0: T = T[:, ::-1].copy(); N = -N
    n1 = ru(V, 14, 2, 3); c = capa(tono(len(V), C['lino']), C['lino2'], sua(-.1, .5, n1)); c = capa(c, C['quemado'], .9 * (W_.ravel() > .90)); c = capa(c, C['mugre'], .5 * sua(.6, 1, np.abs(U.ravel()))); H, W = pesos(E, W_.ravel()); L = [cb.Trozo(V, N, T, c, (.86, 0, .12, 0), H, W, 0, 0, nombre='delantal'), cb.Trozo(V - N * .012, -N, T[:, ::-1].copy(), c * .5, (.9, 0, .05, 0), H, W, 0, 0, nombre='delantal')]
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
    for s in (-1, 1): L.append(hilo([donde([s * .98], [0.02])[0], v3(s * .36, .86, .72), v3(s * .34, 1.00, .30), v3(s * .10, 1.13, .10)], .017, E['lomo_2'], 0, '#8f8271', 5))
    return L
def palpos(E):
    """Sus dos manos de siempre (las de la hermana), más grandes y del color de las otras."""
    L = re_.manos(E)
    for p in L:
        s = 1 if p.V[:, 0].mean() > 0 else -1; w = v3(M.palpo[2]) * [s, 1, 1]; es = p.H[:, 0] != E[f'palpo_{"l" if s > 0 else "r"}_1']; d = np.where(es, 1.24, 1.0)[:, None]; k = sua(-.10, .02, (p.V - w) @ uni(v3(-.165 * s, -.06, .29)))[:, None] if len(p.V) > 40 else 1.0; p.V = np.where(es[:, None], w + (p.V - w) * (1 + (d - 1) * k), p.V); p.zona = np.full(len(p.V), 41.0)
    return L
def malla():
    E = esqueleto(); L, bp = vientre(E); L += pecho(E) + cara(E) + pelo(E) + patas(E) + palpos(E); D_ = delantal(E)
    for k, p in enumerate(D_): p.zona = np.full(len(p.V), 72.0 if k == 0 else 0.0)
    L += D_
    for p in L:
        if p.nombre == 'pecho': al.ligera(p, 260)
        if p.nombre == 'panza': al.ligera(p, 330)
        if not hasattr(p, 'zona'): p.zona = np.zeros(len(p.V))
    al.oclusion([p for p in L if p.nombre not in ('cerda', 'jiron')], [[]], .020, .46)
    for p in L:
        if p.nombre in ('cerda', 'jiron'): p.ao = np.full(len(p.V), .92)
    return E, L

# ------------------------------------------------------------------ guardar: sin los huesos del brocal, y con de qué es cada punto
QUITA = ['brocal', 'trozo_1', 'trozo_2', 'trozo_3', 'ceniza', 'luz_pozo', 'cria_1', 'cria_2', 'cria_3', 'cria_4', 'arco', 'roldana', 'cuelga_soga_1', 'cuelga_soga_2', 'cuelga_soga_3', 'tela_a_1', 'tela_a_2', 'tela_b_1', 'tela_b_2', 'velo', 'hilo']
def poda(E, P, K):
    S = [i for i, n in enumerate(E.n) if n not in QUITA]; nu = {v: k for k, v in enumerate(S)}; assert all(E.p[i] < 0 or E.p[i] in nu for i in S); E2 = cb.Esqueleto(); E2.n = [E.n[i] for i in S]; E2.p = [nu.get(E.p[i], -1) for i in S]; E2.a = [E.a[i] for i in S]; E2.A = np.array(E2.a); m = np.array([nu.get(i, -1) for i in range(len(E))]); assert (m[P.H][P.W > 0] >= 0).all(); P.H = np.maximum(m[P.H], 0)
    for c in K:
        c['q'] = np.asarray(c['q'])[:, S]
        for q in ('pistas', 'escalas'):
            if c.get(q): c[q] = {h: x for h, x in c[q].items() if h in E2.n}
            if q in c and not c[q]: del c[q]
    return E2, P, K
def zonas(ruta, z): b = bytearray(open(ruta, 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; J = json.loads(b[8:8 + n]); assert J['vertices'] == len(z); a = np.frombuffer(b, np.uint8, 4 * len(z), 8 + n + J['atr']['parte']['off']).reshape(-1, 4); a[:, 3] = np.round(np.clip(z, 0, 189)); open(ruta, 'wb').write(bytes(b))
def piezas(E, L): re_.PIEZAS['V'] = {n: E.pos(n) + np.array([(x, y, z) for x in (-.1, .1) for y in (-.05, .05) for z in (-.1, .1)]) for n in ('trozo_1', 'trozo_2', 'trozo_3', 'arco')}; return re_.PIEZAS
FICHA = re_.ficha
def ficha(E, K):
    d = FICHA(E, K); d.update(id=ID, nota='La Tejedora de Gente, la del Nido: las cuatro patas de adelante terminan en manos, y la cara que lleva puesta está a medio tejer. Una sola.', notaCortes='al morir corre morir_1 entero', variantes=[dict(n='tejedora', grupos=[], peso=1, talla=1.1)], cadenas=[dict(huesos=['delantal_1', 'delantal_2'], rigidez=16, peso=.7, viento=.25, freno=.3)], luces={}); return d
HUESOS = ['pelvis', 'lomo_2', 'cabeza', 'cara', 'mano_l', 'panza_2', 'delantal_2', 'dedo_l1_1', 'falange_r2_5']
def exportar(E, L):
    piezas(E, L); K = re_.clips(re_.bicho(E)); d = ficha(E, {k['n']: k for k in K}); z = np.concatenate([p.zona for p in L]); E2, P, K = poda(E, cb.juntar(L), K); ru_ = f'{cb.SALIDA}/{ID}.c3d'; al.guarda(ru_, ID, re_.ALTO, P, E2, K, extra=dict(cadenas=d['cadenas'], peso=d['peso'], mira=d['mira'], luces=d['luces'])); zonas(ru_, z); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, re_.CLIPS, tope=2048, perdona=('pesa más de 900',))
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, re_.CLIPS, tope=2048, perdona=('pesa más de 900',)) else 1)
    E, L = malla(); r = al.cuentas(L); P = cb.juntar(L); print(len(P.V), 'puntos', len(E), 'huesos', len(P.T), 'triángulos', len(P.T2), 'la liviana'); print({k[1]: tuple(v) for k, v in sorted(r.items(), key=lambda e: -e[1][0])})
    if q == 'ver':
        sal = '/tmp/w/acto3d/tejedora/taller/ver.png'; t = (446, 330); I = [cb.foto(P, az, el, 128, t, (0, .85, -.1), 2, 'taller') for az, el in ((35, 30), (0, 30), (150, 30), (95, 24))]
        I += [cb.foto(P, 12, 24, 560, t, (0, 1.0, 1.2), 2, 'taller'), cb.foto(P, 62, 34, 420, t, (1.1, .22, 1.75), 2, 'taller')]; cb.guardar(cb.pegar(I, 2), sal)
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
