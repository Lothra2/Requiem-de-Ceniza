"""Los que la Tejedora dejó a medio hilar (Yhuantl, el Nido, 2 ene 2027): gente del río. El mismo cuerpo, los mismos huesos y la misma pelea que el enterrado de la cripta (`zombi.py`, se copia de su .c3d), sin mortaja, sin lacre de la abadía y sin venda
en la quijada: piel de río, un paño teñido a la cintura, cuentas, y la seda. Los bajó del techo de un tirón: todavía llevan el cabo en la nuca, media cara envuelta y una cola de hilos que barre el piso.
    $PY zombi_seda.py armar | exportar
Grupos: 1 cabeza de hombre, 2 cabeza de mujer con su pelo, 3 antebrazo derecho, 4 el muñón hilado, 5 la seda de las piernas, 6 la seda del pecho, 7 la cara tapada, 8 paño azul, 9 paño grana."""
import sys, math, json, pickle, numpy as np
import zombi as zb, leer_c3d as lc, vendas as ve
from zombi import *
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
ID = 'zombi_seda'; PI2 = 2 * math.pi; h3 = lambda q: np.array([int(q[i:i + 2], 16) / 255 for i in (1, 3, 5)])
SEDA, SEDA_C, SEDA_H = h3('#9d93ab'), h3('#dcd5e2'), h3('#4a4358'); PIEL_, PIEL_C, PIEL_H = h3('#8b6049'), h3('#b98d6d'), h3('#3a2620'); ANIL, ANIL_C, GRANA_, CAL_ = h3('#27406a'), h3('#4f74a4'), h3('#7c261c'), h3('#cfc3a4'); JADE_ = h3('#3f9a74')
def piezas(v):
    """Lo que se queda del enterrado, pieza por pieza, leído de su propio archivo."""
    T, p, g = v.lods[0], v.P[:, 0].astype(int), v.P[:, 1].astype(int); O = []
    for P in np.unique(p):
        for G in np.unique(g[p == P]):
            t = T[(p[T[:, 0]] == P) & (g[T[:, 0]] == G)]
            if not len(t) or P == 10 or G in (7, 8): continue
            us, q = np.unique(t, return_inverse=True); q = q.reshape(-1, 3); k = np.unique(np.round(v.V[us], 4), axis=0, return_inverse=True)[1].ravel(); e = k[q]; m = k.max() + 1; l = connected_components(coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 2]])), shape=(m, m)), directed=False)[1][e[:, 0]]; va = np.ones(len(q), bool)
            for i in np.unique(l):
                s = l == i; co = v.C[us][np.unique(q[s])][:, :3].mean(0); lacre = co[0] > 1.8 * co[1] and P == 0; venda_ = P == 1 and G == 1 and 24 <= s.sum() < 400 and co[0] > co[2] * 1.18
                if lacre or venda_ or (P == 1 and G == 0 and s.sum() > 9 and co[2] < co[0]): va[s] = False
            q = q[va]; u2, q = np.unique(q, return_inverse=True); w = us[u2]; O.append((f'z{P}_{G}', P, G, w, q.reshape(-1, 3).astype(np.int32)))
    return O
def armar():
    v = lc.Cuerpo('zombi'); esq = v.esq; i_ = esq.i; nb = len(esq.n); todos = np.arange(nb); L = []; post, base = zb.esqueleto(); c = C.Carne(post, base, ESC); h, R = marco_cabeza(c); w = c.w; TT = esq.mundo()[0]; piel = ([], [], [])
    for nom, P, G, k, t in piezas(v):
        V, N, K, M = v.V[k], v.N[k], v.C[k][:, :3].copy(), v.M[k].copy(); I, W = v.I[k], v.W[k]; rojo = sm(.16, .36, (K[:, 0] - K[:, 1]) / (K[:, 0] + .02)); lum = K @ np.array([.3, .6, .1]); pelo_ = (P == 1) & (lum < .27) & (rojo < .5); n1 = rn(V, 7, 31, 3)
        if P < 100: q = mez(PIEL_H, PIEL_, sm(.10, .40, lum)); q = mez(q, PIEL_C, sm(.38, .66, lum + .08 * n1)); q = mez(q, h3('#6c5f70'), sm(.05, .5, n1 + .5 * sm(.9, .2, V[:, 1])) * .45); K = np.where(pelo_[:, None], K * .55, mez(q, K * np.array([.85, .6, .65]), rojo)); M[:, 2] = np.minimum(M[:, 2], .12); [a.append(b) for a, b in zip(piel, (V, I, W))]
        m = Masa(nom, V, N, t, K, M, (I, W), P, G, 1, 99999, liviana=.30 if len(t) > 300 else .45); L.append(m)
    piel = tuple(np.concatenate(a) for a in piel); k = zb.cuerpo(); campo = campo_de(k); pesa = lambda V: C.copia_pesos(V, *piel, nb=nb)
    def seda(V, N, d=None, s0=1):
        n = rn(V, (34, 60, 34), 40 + s0, 2); K = mez(SEDA, SEDA_C, sm(-.3, .5, n + .5 * N[:, 1])); K = mez(K, SEDA_H, sm(.25, .6, rn(V, 8, 44 + s0, 2)) * .55); f_ = np.ones(len(V)) if d is None else np.array([.48, 1.0, 1.04, .34])[np.minimum(d['fila'], 3)]; to = 1 if d is None else 1 + .12 * np.sin(d['vuelta'] * 2.3 + s0); return np.clip(K * (f_ * to)[:, None], 0, 1), np.tile([.46, 0, .22, 0], (len(V), 1))
    def pon(nom, V, N, T, grupo, s0=1, d=None, parte=0, M=None, **q): K, MM = seda(V, N, d, s0); M = pesa(V) if M is None else M; L.append(Masa(nom, V, N, T, K, MM, C.mejores(M, todos), parte, grupo, .8, 99999, **{'liviana': .34, **q}))
    def enrolla(nom, eje, s0, s1, paso, ancho, grupo, seg=9, dado=1, fuera=None, **q):
        G, T, d = ve.faja(campo, eje, s0, s1, paso, ancho, seg=seg, dado=dado, afloja=.012, **q); T = T if fuera is None else ve.quita_tramos(T, d, fuera); V = G.reshape(-1, 3); us, t = np.unique(T, return_inverse=True); V = V[us]; t = t.reshape(-1, 3); pon(nom, V, C.normales_de(V, t), t, grupo, dado, {k_: (a[us] if isinstance(a, np.ndarray) else a) for k_, a in d.items()})
    J = lambda b: TT[i_[b]]; g_ = np.random.default_rng(3)
    # la seda que los envuelve: las piernas (la izquierda hasta arriba, la derecha solo la canilla), el pecho en vueltas flojas y el brazo hinchado
    enrolla('fajas', ve.Eje([J('thigh_l') + [0, -.03, 0], J('calf_l'), J('foot_l')]), .10, .74, .082, .098, 5, dado=1); enrolla('fajas', ve.Eje([J('calf_r') + [0, .10, 0], J('calf_r'), J('foot_r')]), .06, .44, .078, .092, 5, dado=2, fuera=lambda q, th: np.sin(q * 2.1) > .86)
    enrolla('fajas', ve.Eje([w('pelvis', (0, .93, -.015)), w('spine_02', (0, 1.16, -.02)), w('spine_03', (0, 1.40, -.02))]), .02, .40, .086, .112, 6, seg=15, dado=4, tumba=.055, fase=2.2, r1=.30, fuera=lambda q, th: np.cos(th - .5) * (np.sin(q * 1.7) > .2) > .80); enrolla('fajas', ve.Eje([J('upperarm_l'), J('lowerarm_l'), J('hand_l')]), .10, .40, .074, .086, 6, dado=6)
    # la cara: un ojo y la boca es lo que alcanzó a quedarle
    kh = C.Carne(post, base, ESC); zb.cabeza(kh); ch = campo_de(kh); ce = h((0, -.02, -.02)); V = []; n = 26
    for k_, (y0, ti, an) in enumerate(((.078, .030, .040), (.040, .052, .044), (.004, .040, .044), (-.040, -.050, .046), (-.082, -.020, .042))):
        a = np.linspace(0, PI2, n + 1); O = h((0, 0, -.02)) + 0 * ce; D = u_(np.stack([np.sin(a), 0 * a, np.cos(a)], 1) @ R.T); P_ = np.array([h((0, y0 + ti * math.sin(q + .6), -.015)) for q in a]); F = []
        for dy, off in ((an * .5, .003), (0, .010), (-an * .5, .004)): o = P_ + R[:, 1] * dy * KC * ESC; r = ve.radio(ch, o, D, np.full(n + 1, off), .20); F.append(o + D * np.minimum(r, .135)[:, None])
        G = np.stack(F, 1); T = C.caras(n + 1, 3)[1]; X = G.reshape(-1, 3); N = C.normales_de(X, T); dd = np.repeat(D, 3, 0); T = T if (N * dd).sum(1).mean() > 0 else T[:, ::-1]; p_ = (X - h((0, 0, 0))) @ R / (KC * ESC); m = p_[T].mean(1); va = ~((m[:, 2] > .02) & (m[:, 0] < .012) & (m[:, 1] < .034) & (m[:, 1] > -.028)) & ~((m[:, 2] > .02) & (m[:, 1] < -.040) & (m[:, 1] > -.100) & (np.abs(m[:, 0]) < .046)); T = T[va]; us, t = np.unique(T, return_inverse=True); X = X[us]; t = t.reshape(-1, 3); pon('cara', X, C.normales_de(X, t), t, 7, 20 + k_, dict(fila=np.tile([0, 1, 3], n + 1)[us], vuelta=np.full(len(us), k_)), 1, M=C.uno_(len(X), i_['Head'], nb) if hasattr(C, 'uno_') else (lambda Z: (Z.__setitem__((slice(None), i_['Head']), 1), Z)[1])(np.zeros((len(X), nb))))
    # el cabo del que colgaban: una soga de seda trenzada que les nace en la nuca, les baja por el espinazo y se abre en hebras
    o = w('spine_03', (0, 1.450, -.120)); q = [o + [.02, .035, .015], o + [.03, .030, -.045], w('spine_03', (.035, 1.32, -.225)), w('spine_02', (.030, 1.14, -.205)), w('pelvis', (.045, .99, -.185)), TT[i_['tela_c_1']] + [0, -.06, -.05], TT[i_['tela_c_2']] + [0, 0, -.03]]; P = C.curva(q, 20); V, N, T, uv = C.tubo_malla(P, np.interp(np.linspace(0, 1, 20), [0, .1, .6, 1], [.018, .030, .026, .012]), 6, .16, 95); u = uv[:, 0] / uv[:, 0].max(); M = np.zeros((len(V), nb)); a = sm(.42, .56, u); b = sm(.62, .74, u); c_ = sm(.82, 1.0, u); M[:, i_['spine_03']] = (1 - a); M[:, i_['spine_01']] = a * (1 - b); M[:, i_['pelvis']] = b * (1 - c_); M[:, i_['tela_c_1']] = b * c_; pon('cabo', V, N, T, 0, 30, M=M)
    # la cola de hilos: cada cadena de la mortaja de antes lleva ahora un manojo de hebras, unas largas que barren el piso y otras quebradas, con alguna que cruza de una a otra
    def hebra(P, an, uu, cad, s0, af, la, **q_): r = an * np.interp(np.linspace(0, 1, len(P)), [0, .2, .8, 1], [.8, 1, .8, .25]); n = len(P); V = np.stack([P - la * r[:, None], P + la * r[:, None]], 1).reshape(-1, 3); T = C.caras(n, 2)[1]; N = C.normales_de(V, T); N = N * np.sign((N * af).sum(1).mean() + 1e-9); pon('cola', V, N, T, 0, s0, M=ve.pesos_cadena(esq, cad, np.repeat(uu, 2), nb, pesa(V), .16), parte=10, **q_)
    for cad, n_, s_ in (('tela_a', 5, 1), ('tela_b', 5, 2), ('tela_c', 5, 3), ('tela_d', 5, 4), ('tela_f', 3, 5), ('tela_g', 3, 6)):
        Q = np.array([TT[i_[f'{cad}_{j + 1}']] for j in range(n_)]); largo = n_ == 5; ce = Q[0] * [0, 1, 0]; af = u_((Q[0] - ce) * [1, 0, 1]); la = np.cross([0, 1.0, 0], af); Q = np.concatenate([Q, [Q[-1] + (Q[-1] - Q[-2]) * (.60 if largo else .8)]]); Q[:, 1] = np.maximum(Q[:, 1], .012); hs = []; lista = ((-.135, .80, .014), (-.095, 1.0, .022), (-.055, .62, .011), (-.020, .96, .026), (.030, .72, .012), (.070, 1.0, .020), (.110, .86, .013), (.145, .52, .010)) if largo else ((-.055, .8, .012), (-.015, 1.0, .020), (.030, .7, .011), (.060, .9, .014))
        for k_, (a0, l, an) in enumerate(lista):
            n = (11 if l > .7 else 7) if largo else 6; u = np.linspace(0, l, n); P = np.stack([np.interp(u * (len(Q) - 1), np.arange(len(Q)), Q[:, m]) for m in range(3)], 1) + la * (a0 * (1 - .45 * np.sin(u * 2.6) + .5 * u) + .020 * np.sin(u * 7 + k_ * 2 + s_))[:, None] + af * (.018 + .020 * np.sin(u * 8 + s_ + k_ * 1.3))[:, None]; P[:, 1] = np.maximum(P[:, 1], .012 + .002 * k_); hebra(P, an, u, cad, s_, af, la); hs.append((u, P))
        for k_ in range(len(hs) - 1):      # las que cruzan
            for t in ((.30, .46, .62) if largo else (.5,)):
                t = t + .05 * math.sin(k_ * 2.1 + s_)
                if t < hs[k_][0][-1] - .06 and t + .05 < hs[k_ + 1][0][-1] and (k_ + int(t * 10)) % 3: A, B = (np.array([np.interp(x, hh[0], hh[1][:, m]) for m in range(3)]) for hh, x in ((hs[k_], t), (hs[k_ + 1], t + .05))); P = np.array([A, (A + B) / 2 - [0, .012, 0], B]); hebra(P, .0065, np.array([t, t + .025, t + .05]), cad, s_, af, u_(np.cross(B - A, af)), liviana=.9)
    # hilos sueltos entre las piernas y los brazos: lo que corta el contorno
    for b, n in (('hand_r', 4), ('lowerarm_l', 4), ('spine_03', 7), ('Head', 5), ('calf_l', 3)):
        for _ in range(n):
            o = J(b) + g_.normal(0, .045, 3) + ([0, -.06, 0] if b in ('spine_03',) else [0, .10, 0] if b == 'Head' else 0); q = campo(o[None]); o = o + q[1][0] * max(0, -float(np.ravel(q[0])[0])) if b != 'Head' else o; l = g_.uniform(.14, .32); P = np.array([o, o + [g_.normal(0, .03), -l * .5, g_.normal(0, .03)], o + [g_.normal(0, .05), -l, g_.normal(0, .05)]]); P[:, 1] = np.maximum(P[:, 1], .01); V, N, T, _ = C.tubo_malla(P, [.0055, .0042, .0018], 3, punta=False); M = np.zeros((len(V), nb)); M[:, i_[b]] = 1; pon('hilos', V, N, T, 0, 60, M=M, parte={'hand_r': 5, 'lowerarm_l': 3, 'Head': 1, 'calf_l': 7}.get(b, 0), liviana=.6)
    # el paño de la cintura, cruzado, con su guarda, y las cuentas del cuello
    n, m = 44, 9; P0, d0, t = C.cerco(c, campo, 'pelvis', .985, n, off=.012); u = np.linspace(0, 1, m); largo = .40 + .07 * np.sin(t - .6) + .05 * (np.abs(((t - .5 + math.pi) % PI2) - math.pi) < .5); G = np.stack([P0 + d0 * ((.012 + .075 * x) * (1 + .5 * x * np.sin(t * 9 + np.sin(t * 2))))[:, None] + np.array([0, -1, 0]) * (largo * x)[:, None] for x in u], 1); G = np.concatenate([G, G[:1]], 0); V = G.reshape(-1, 3); uu = np.tile(u, n + 1); tt = np.repeat(np.r_[t, PI2], m); T = C.caras(n + 1, m)[1]; N = C.normales_de(V, T); dd = np.repeat(np.concatenate([d0, d0[:1]]), m, 0)
    if (N * dd).sum(1).mean() < 0: N, T = -N, T[:, ::-1]
    T = T[uu[T].mean(1) < .93 - .22 * np.clip(rn(np.stack([np.sin(tt), np.cos(tt), 0 * tt], 1)[T].mean(1), 5, 71, 2), 0, 1)]; M = np.zeros((len(V), nb)); k_ = sm(.15, .9, uu) * .75; iz = sm(-.05, .05, np.sin(tt)); M[:, i_['pelvis']] = 1 - k_; M[:, i_['thigh_l']] = k_ * iz; M[:, i_['thigh_r']] = k_ * (1 - iz)
    for gr_, a, b in ((8, ANIL, ANIL_C), (9, GRANA_, CAL_)):
        n1 = rn(V, 9, 72, 3); K = mez(a, a * .55, sm(0, .5, n1)); gu = (uu > .55) & (uu < .80); zig = np.abs(((tt / PI2 * 14) % 1) - .5) * 2; K = np.where((gu & (uu < .56 + .26 * zig))[:, None], b, K); K = np.where(((uu < .10) | (np.abs(uu - .50) < .05))[:, None], b * .9, K); K = mez(K, h3('#3b2f35'), sm(.15, .5, rn(V, 6, 73, 2)) * .6); L.append(Masa('pano', V, N, T, K, (.90, 0, .06, 0), C.mejores(M, todos), 10, gr_, .6, 99999, liviana=.32))
    A = C.curva([w('spine_03', q) for q in ((.055, 1.470, .085), (.095, 1.505, .02), (.06, 1.53, -.06), (0, 1.535, -.085), (-.06, 1.53, -.06), (-.095, 1.505, .02), (-.055, 1.470, .085), (0, 1.425, .125), (.055, 1.470, .085))], 24)[:-1]; A = C.aparta(A, campo, .012)
    for j, q in enumerate(A): r = .0155 if j % 4 else .0215; a = np.arange(5) * PI2 / 5; V = np.concatenate([[q + [0, r, 0]], q + np.stack([np.cos(a), 0 * a, np.sin(a)], 1) * r, [q - [0, r, 0]]]); T = np.array([x for s in range(5) for x in ((0, 1 + (s + 1) % 5, 1 + s), (6, 1 + s, 1 + (s + 1) % 5))], np.int32); L.append(Masa('cuentas', V, u_(V - q), T, np.tile(JADE_ if j % 4 == 0 else GRANA_ * 1.3 if j % 2 else CAL_, (7, 1)), (.35, 0, .1, 0), C.uno(7, i_['spine_03']), 0, 0, 1, 99999, liviana=.5))
    def suma(nom):
        G = {}; O = []
        for m in L: (G.setdefault((m.nombre, int(m.grupo[0]), int(m.parte[0])), []) if m.nombre in nom else O).append(m)
        for (n_, g, p), X in G.items(): o = np.cumsum([0] + [len(m.V) for m in X]); m = Masa(n_, np.concatenate([q.V for q in X]), np.concatenate([q.N for q in X]), np.concatenate([q.T + o[j] for j, q in enumerate(X)]), np.concatenate([q.C for q in X]), np.concatenate([q.M for q in X]), (np.concatenate([q.I for q in X]), np.concatenate([q.W for q in X])), p, g, 1, 99999, liviana=X[0].liviana); m.rig = np.concatenate([q.rig for q in X]); O.append(m)
        return O
    L = suma(('fajas', 'cara', 'cabo', 'cola', 'hilos', 'cuentas'))
    for m in L: m.cuaja()
    for gs, so in (((1, 3, 5, 6, 7, 8), None), ((2, 4, 5, 9), ('z1_2', 'z5_4', 'pano'))):
        ls = [m for m in L if int(m.parte[0]) < 100 and int(m.grupo[0]) in (0, *gs)]; C.oclusion_j(ls, solo=None if so is None else so)
    return L, esq, v
VARIANTES = [dict(n='hilado', grupos=[1, 3, 5, 6, 7, 8], peso=4), dict(n='hilada', grupos=[2, 3, 5, 9], peso=4), dict(n='manco', grupos=[1, 4, 5, 6, 9], peso=2), dict(n='tapada', grupos=[2, 3, 6, 7, 8], peso=2)]
GRUPOS = {1: 'cabeza de hombre', 2: 'cabeza de mujer', 3: 'antebrazo derecho', 4: 'muñón', 5: 'la seda de las piernas', 6: 'la seda del pecho y del brazo', 7: 'la cara tapada', 8: 'paño de añil', 9: 'paño grana'}
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'armar'; ruta = f'{D}/seda.pkl'
    if q == 'armar' or 'de_nuevo' in sys.argv: L, esq, v = armar(); pickle.dump((L, esq), open(ruta, 'wb')); print({(m.nombre, int(m.grupo[0])): (len(m.j[2]), len(m.j[0])) for m in L if m.parte[0] < 100}); print('puntos', sum(len(m.j[0]) for m in L), 'triángulos', sum(len(m.j[2]) for m in L)); [print(x['n'], len(C.juntos(L, x['grupos'])[2])) for x in VARIANTES]
    else: L, esq = pickle.load(open(ruta, 'rb')); v = lc.Cuerpo('zombi')
    if q == 'exportar':
        F = json.load(open(f'{C.RAIZ}/src/mundo3d/cuerpos/zombi.json')); viejo = {k: F[k] for k in F if k not in ('id', 'variantes', 'grupos', 'nota')}; K = [dict(n=n, q=qq, r=r, dur=k['dur'], fps=k['fps'], bucle=k['bucle'], ev=k['ev'], **({'zancada': k['zancada']} if 'zancada' in k else {})) for n, (k, r, qq) in v.clips.items()]
        cad = [c for c in v.j['cadenas'] if not (isinstance(c, dict) and str(c.get('huesos', [''])[0]).startswith('tela_soga'))]; C.escribe_c3d(f'{C.RAIZ}/acto1/cuerpos/{ID}.c3d', ID, L, esq, K, 1.62, dict(cadenas=cad)); J = dict(id=ID, **viejo); J['variantes'] = VARIANTES; J['grupos'] = {str(k): n for k, n in GRUPOS.items()}; J['nota'] = 'Yhuantl, el Nido: gente del río a medio hilar. Mismos huesos, movimientos y pelea que zombi.'; json.dump(J, open(f'{C.RAIZ}/src/mundo3d/cuerpos/{ID}.json', 'w'), ensure_ascii=False, indent=1)
