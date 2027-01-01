"""Lo que llevan puesto los que pelean en la ciudad hundida (2 ene 2027). El ahogado y el diablillo son los de siempre, con sus movimientos y todo lo suyo: acá se les suma ropa, en grupos nuevos, sin volver a esculpir ni a mover nada.

    PY noche_ahogados.py            suma (o cambia, si ya estaba) y escribe ahogado.c3d, diablillo.c3d y sus variantes, y deja ropa.png en /tmp/w/acto3d/gente_noche

Los ahogados son los de esa noche que no tienen nombre: `telares` (envuelta en la tela que tejía, con el palo del telar a la espalda), `tambores` (su cuero a la espalda) y `rio` (la red encima, la nasa y el sombrero roto). `ixmal` es el que mandó cerrar: tocado, pectoral y el bastón con la compuerta.
Los diablillos llevan lo que robaron en las azoteas: `cortina` (con palo y argollas) y `anillos` (Zipa: diez collares). La olla ya la tenían. Quién se pone qué lo dice noche_ropa.ts (`donde: 'por nombre'`: en otra tierra no salen nunca)."""
import os, sys, math, json, struct
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/gente_noche/taller'); os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.dirname(AQUI)]
import leer_c3d as lc, comun_cuerpos as C
from comun_cuerpos import u_, sm, rn
from noche_gente import n3, rgb, tubo, cinta, pluma, rueda, une, gira, ruido, CAL, GRANA, AZUL, OCRE, JADE, NEGRO, PAJA, MADERA, HIERRO, ORO, CUERO, GARZA
LAVA = lambda K, k=.58: (np.asarray(K) * .62 + np.array([.42, .50, .46]) * .38 * np.mean(K)) * k / .58 * .74          # los colores después de años abajo del agua

def suma(id_, mios, piezas, variantes):
    """Suma grupos a un .c3d: `mios`, los números de grupo que son de acá (si ya estaban, se van antes); `piezas`: [(grupo, parte, V, N, T, K, M, pesos {hueso: cuánto}, cuánto queda en la liviana)]."""
    ruta = f'{C.RAIZ}/acto1/cuerpos/{id_}.c3d'; c = lc.Cuerpo(ruta); j, b, nh = c.j, c.b, len(c.j['huesos']); bien = ~np.isin(c.P[:, 1], mios); nu = np.cumsum(bien) - 1; A = {k: [v[bien]] for k, v in c.a.items() if k != 'position'}; X = [c.V[bien]]; n0 = int(bien.sum()); lods = [[(r['parte'], r['grupo'], nu[c.lods[i][r['off'] // 3:(r['off'] + r['n']) // 3]]) for r in l['rangos'] if r['grupo'] not in mios] for i, l in enumerate(j['lods'])]; u8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype('u1')
    for g, parte, V, N, T, K, M, W, liv in piezas:
        n = len(V); w = np.zeros((n, nh)); [w.__setitem__((slice(None), c.esq.i[h]), w[:, c.esq.i[h]] + np.broadcast_to(x, n)) for h, x in W.items()]; w /= np.maximum(w.sum(1, keepdims=True), 1e-9); I, Q = C.mejores(w, np.arange(nh)); Q = np.round(Q / Q.sum(1, keepdims=True) * 255).astype(int); Q[np.arange(n), Q.argmax(1)] += 255 - Q.sum(1); q = np.zeros((n, 4), 'i1'); q[:, :3] = np.round(u_(N) * 127)
        cu = sm(-.9, .6, N[:, 1]) * .25 + .75; A['normal'].append(q); A['color'].append(u8(np.concatenate([K, cu[:, None]], 1))); A['mat'].append(u8(np.broadcast_to(np.asarray(M, float), (n, 4)))); A['skinIndex'].append(np.where(Q > 0, I, 0).astype('u1')); A['skinWeight'].append(Q.astype('u1')); A['parte'].append(np.tile(np.array([parte, g, 255, 0], 'u1'), (n, 1))); X.append(np.asarray(V, float)); T = np.asarray(T, np.int32); t1 = C.liviana_de(V, T, np.zeros(len(T), int), max(8, int(len(T) * liv)))[0]
        for i in range(len(lods)): lods[i].append((parte, g, (t1 if i == 1 else T) + n0))
        n0 += n
    V = np.concatenate(X); assert len(V) < 65536; o = bytearray()
    def pon(x):
        while len(o) % 4: o.append(0)
        a = len(o); o.extend(x); return a
    lo, hi = V.min(0), V.max(0); es = np.maximum((hi - lo) / 65000, 1e-7); ori = (lo + hi) / 2; q = np.zeros((len(V), 4), '<i2'); q[:, :3] = np.round((V - ori) / es); j['vertices'] = len(V); j['atr']['position'] = dict(off=pon(q.tobytes()), tipo='i16', esc=[float(x) for x in es], ori=[float(x) for x in ori])
    for k, v in A.items(): j['atr'][k]['off'] = pon(np.concatenate(v).tobytes())
    L = []
    for l in lods:
        D = {}
        for p, g, t in l: D.setdefault((p, g), []).append(t)
        T, R, k = [], [], 0
        for (p, g), t in sorted(D.items()): t = np.concatenate(t); T.append(t); R.append(dict(off=k, n=int(t.size), parte=p, grupo=g)); k += int(t.size)
        L.append(dict(off=pon(np.concatenate(T).astype('<u2').tobytes()), n=k, t='u16', rangos=R))
    oi = j['inv']; j['lods'] = L; j['inv'] = pon(b[oi:oi + nh * 64])
    for k in j['clips']:
        a = k['off']; k['off'] = pon(b[a:a + k['cuadros'] * k.get('paso', 12 + nh * 8)])
        for p in k.get('pistas', []):
            for e in 'te':
                if e in p: a = p[e]; p[e] = pon(b[a:a + k['cuadros'] * 12])
    while len(o) % 4: o.append(0)
    h = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); h += b' ' * (-len(h) % 4); open(ruta, 'wb').write(b'C3D1' + struct.pack('<I', len(h)) + h + bytes(o)); f = f'{C.RAIZ}/src/mundo3d/cuerpos/{id_}.json'; F = json.load(open(f)); nom = [v['n'] for v in variantes]; F['variantes'] = [v for v in F['variantes'] if v['n'] not in nom] + variantes; json.dump(F, open(f, 'w'), ensure_ascii=False, indent=1); open(f, 'a').write('\n'); print(id_, f'{c.peso // 1024} -> {os.path.getsize(ruta) // 1024} KB', [x['n'] // 3 for x in L], flush=True)

class Molde:
    """Hasta dónde llega el cuerpo hacia cada lado, para envolverlo sin meterse adentro."""
    def __init__(s, c, huesos, eje, dy=.03, na=36):
        w = np.zeros(len(c.V)); [np.add.at(w, np.arange(len(w)), c.W[:, a] * np.isin(c.I[:, a], [c.esq.i[h] for h in huesos])) for a in range(4)]; V = c.V[(w > .5) & (c.P[:, 0] < 99) & (c.P[:, 1] == 0)]; s.eje, s.dy, s.na = eje, dy, na; s.y0 = V[:, 1].min(); ny = int((V[:, 1].max() - s.y0) / dy) + 2; s.G = np.zeros((ny, na)); d = V - s.cen(V[:, 1]); a = np.arctan2(d[:, 0], d[:, 2]); r = np.hypot(d[:, 0], d[:, 2]); np.maximum.at(s.G, (((V[:, 1] - s.y0) / dy).astype(int), ((a / (2 * math.pi)) % 1 * na).astype(int) % na), r)
        from scipy.ndimage import gaussian_filter, maximum_filter
        s.G = gaussian_filter(maximum_filter(s.G, (3, 3), mode=('nearest', 'wrap')), (1.0, 1.2), mode=('nearest', 'wrap'))
    def cen(s, y): return np.stack([np.interp(y, s.eje[0], s.eje[k]) for k in (1, 2, 3)], -1) * [1, 0, 1] + np.stack([0 * y, y, 0 * y], -1)
    def en(s, y, a, off=.012):
        y, a = np.broadcast_arrays(np.asarray(y, float), np.asarray(a, float)); i = np.clip((y - s.y0) / s.dy - .5, 0, len(s.G) - 1.001); k = (a / (2 * math.pi)) % 1 * s.na - .5; i0, k0 = i.astype(int), np.floor(k).astype(int); f, g = i - i0, k - k0; G = s.G; K = lambda q: q % s.na; r = (G[i0, K(k0)] * (1 - g) + G[i0, K(k0 + 1)] * g) * (1 - f) + (G[i0 + 1, K(k0)] * (1 - g) + G[i0 + 1, K(k0 + 1)] * g) * f + off; return s.cen(y) + np.stack([np.sin(a) * r, 0 * r, np.cos(a) * r], -1)
def banda(m, y0, y1, a0, vueltas, ancho, n=40, off=.016, K=CAL, dibujo=None, s=0):
    """Una tela que da vueltas al cuerpo, con el borde mordido."""
    u = np.linspace(0, 1, n); a = a0 + u * vueltas * 2 * math.pi; y = y0 + (y1 - y0) * u; F = []
    for k in range(5): q = (k / 4 - .5) * ancho * (1 + .10 * np.sin(u * 31 + k * 2 + s)); F.append(m.en(y + q, a, off + .010 * np.sin(u * 47 + k * 1.7 + s) + .006 * (k % 2)))
    P = np.stack(F, 1); V = P.reshape(-1, 3); T = []
    for i in range(n - 1):
        for k in range(4): a_ = i * 5 + k; T += [(a_, a_ + 5, a_ + 6), (a_, a_ + 6, a_ + 1)]
    T = np.array(T, np.int32); N = C.normales_de(V, T); ce = m.cen(V[:, 1])
    if ((V - ce) * N).sum() < 0: T = T[:, ::-1]; N = -N
    uu, kk = np.repeat(u, 5), np.tile(np.arange(5), n); return V, N, T, ruido(V, dibujo(uu, kk) if dibujo else np.tile(K, (len(V), 1)), 30 + s, .3, 18)
def ahogados():
    c = lc.Cuerpo('ahogado'); T, _ = c.esq.mundo(); h = lambda n: T[c.esq.i[n]]; eje = [np.array([h(n)[k] for n in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01')]) for k in (1, 0, 1, 2)]; eje = (eje[0], eje[1], eje[2], eje[3]); m = Molde(c, ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r', 'neck_01'], eje); P = []; tr = lambda V: {'pelvis': sm(1.0, .84, V[:, 1]), 'spine_01': np.exp(-((V[:, 1] - .95) / .07) ** 2), 'spine_02': np.exp(-((V[:, 1] - 1.06) / .07) ** 2), 'spine_03': sm(1.06, 1.18, V[:, 1]), 'clavicle_l': .4 * sm(1.25, 1.35, V[:, 1]) * (V[:, 0] > .05), 'clavicle_r': .4 * sm(1.25, 1.35, V[:, 1]) * (V[:, 0] < -.05)}; mo = (.34, 0, .12, 0); cola = lambda V, l: {'pelvis': sm(.72, .86, V[:, 1]), f'tela_{l}_1': np.exp(-((V[:, 1] - .72) / .10) ** 2), f'tela_{l}_2': np.exp(-((V[:, 1] - .50) / .11) ** 2), f'tela_{l}_3': sm(.42, .28, V[:, 1])}
    # ---- telares: la tela que tejía, todavía enrollada en ella
    rayas = lambda A, B, D: lambda u, k: LAVA(1)[None] * 0 + np.stack([LAVA((A, B, D, B, A)[i]) for i in k])
    for y0, y1, a0, vu, an, A, B, D, s in ((.88, 1.00, .3, 1.15, .19, GRANA, OCRE, GRANA, 1), (1.02, 1.20, 2.2, 1.2, .18, AZUL, CAL, GRANA, 2), (1.17, 1.34, 4.0, .9, .16, OCRE, AZUL, CAL, 3)): V, N, t, K = banda(m, y0, y1, a0, vu, an, 30, .022, dibujo=rayas(A, B, D), s=s); P.append((8, 10, V, N, t, K, mo, tr(V), .5))
    for l, x, z, an, K1, K2 in (('d', -.09, -.19, .26, GRANA, OCRE), ('a', .15, .22, .17, AZUL, CAL), ('b', .27, -.03, .15, OCRE, GRANA)):      # las puntas que arrastra
        u = np.linspace(0, 1, 10); Q = np.stack([x + .05 * np.sin(u * 4 + x * 9), .92 - u * (.84 if l == 'd' else .62), z * (1 + .35 * u) + .03 * np.sin(u * 6)], 1); V, N, t = cinta(Q, (1, 0, .0) if l != 'b' else (0, 0, 1), an * (1 + .25 * np.sin(u * 9)), .12); k = np.repeat(np.arange(10), 3); P.append((8, 10, V, N, t, ruido(V, np.where((k % 3 == 1)[:, None], LAVA(K2), LAVA(K1)), 41, .3, 20), mo, cola(V, l), .6))
    y = 1.27; L = [(*tubo([(-.50, y + .05, -.22), (-.2, y, -.235), (.2, y - .01, -.235), (.52, y + .03, -.215)], .021, 7), LAVA(MADERA, .8))]; rg = np.random.default_rng(3)           # el palo del telar, con los hilos colgando
    for i in range(17): x = -.46 + i * .058; q = np.linspace(0, 1, 5)[:, None]; la = rg.uniform(.22, .62); L.append((*cinta(n3(x, y, -.235) + np.concatenate([.02 * np.sin(q * 5 + i), -q * la, -.02 * q], 1), (1, 0, 0), .017), LAVA((GRANA, AZUL, OCRE, CAL)[i % 4], .75)))
    V, N, t, K = une(*L); P.append((8, 10, V, N, t, K, (.6, 0, .1, 0), {'spine_03': 1}, .55)); hc = h('Head') + n3(0, .15, .02); L = []
    for i, (dy, K1) in enumerate(((.0, GRANA), (.035, OCRE))): L.append((*rueda(hc + n3(0, dy, 0), (.1, 1, -.15), .112 - .008 * i, .024, 16, 6), LAVA(K1)))
    L.append((*cinta([hc + n3(-.08, .0, -.08), hc + n3(-.13, -.14, -.12), hc + n3(-.12, -.32, -.13)], (0, 0, 1), .07), LAVA(GRANA))); P.append((8, 10, *une(*L), mo, {'Head': 1}, .6))
    # ---- tambores: el cuero roto a la espalda, como un caparazón
    b = h('spine_03') + n3(.0, -.07, -.235); q = lambda X: gira(gira(X, (1, 0, 0), -math.pi / 2 - .12), (0, 0, 1), .10); V, N, t = C.torno([(0, .052), (.12, .046), (.25, .030), (.335, .010), (.352, -.004), (.352, -.05), (.335, -.07), (.30, -.05), (0, -.02)], 26); r = np.hypot(V[:, 0], V[:, 2]); a = np.arctan2(V[:, 0], V[:, 2]); K = np.where((r > .345)[:, None], LAVA(GRANA, .8), np.where((r > .300)[:, None], LAVA(MADERA, .9), LAVA(CUERO, .95))); K = np.where(((r > .20) & (r < .27) & (np.sin(a * 7) > 0))[:, None], LAVA(GRANA, .8), K); ro = (r < .30) & (np.abs(a - .9) < .30 * (r / .3)); V[:, 1] -= .05 * ro * (r / .3); K = np.where(ro[:, None], K * .35, K); L = [(q(V) + b, q(N), t, ruido(V, K, 50, .3, 14))]
    a = np.linspace(0, 2 * math.pi, 27); Z = np.stack([np.sin(a) * .356, np.where(np.arange(27) % 2, -.008, -.066), np.cos(a) * .356], 1); L.append((lambda v, n, t: (q(v) + b, q(n), t, LAVA(CAL)))(*tubo(Z, .010, 4))); L += [(*tubo([b + n3(x * .22, .20, .06), n3(x * .15, 1.36, -.02), n3(x * .16, 1.24, .15), n3(x * .10, 1.02, .17)], .017, 5), LAVA(CUERO, .6)) for x in (1, -1)]; P.append((9, 10, *une(*L), (.5, 0, .1, 0), {'spine_03': 1}, .55))
    L = []
    for x in (1, -1): p0 = n3(x * .17, .90, .12); d = u_(n3(x * .35, -1, .1)); L += [(*tubo([p0 - d * .14, p0 + d * .30], .014, 6), LAVA(CAL)), (lambda v, n, t: (v + p0 + d * .33, n, t, LAVA(MADERA, .5)))(*C.torno([(0, .05), (.045, .03), (.05, 0), (.04, -.04), (0, -.05)], 8))]
    V, N, t, K = banda(m, .90, .90, 0, 1.0, .07, 26, .024, LAVA(GRANA), s=5); L.append((V, N, t, K)); P.append((9, 10, *une(*L), mo, {'pelvis': .8, 'spine_01': .2}, .6))
    for l in 'lr': A, B = h('upperarm_' + l), h('lowerarm_' + l); d = u_(B - A); o = A * .5 + B * .5; L = [(*rueda(o, d, .075, .016, 12, 5), LAVA(ORO))]; e = u_(np.cross(d, [0, 0, 1])); L += [pluma(o + (e * math.cos(x) + np.cross(d, e) * math.sin(x)) * .07, d + .35 * (e * math.cos(x) + np.cross(d, e) * math.sin(x)), (0, 0, 1), .13, .035, 0, LAVA(GRANA if i % 2 else CAL), None, i) for i, x in enumerate(np.linspace(0, 6.28, 7)[:-1])]; P.append((9, 10, *une(*L), mo, {'upperarm_' + l: 1}, .6))
    # ---- río: la red ya la tenía (grupo 5); acá, el sombrero roto y la nasa a la espalda
    o = h('Head') + n3(0, .19, -.01); V, N, t = C.torno([(0, .20), (.02, .19), (.10, .11), (.22, .03), (.33, -.03), (.335, -.045), (.22, .01), (.10, .085), (0, .15)], 24); a = np.arctan2(V[:, 0], V[:, 2]); r = np.hypot(V[:, 0], V[:, 2]); V[:, 1] -= (r / .33) ** 2 * (.09 * np.maximum(0, np.cos(a - 2.2)) + .03 * np.sin(a * 5)); falta = (np.abs((a - .5 + math.pi) % (2 * math.pi) - math.pi) < .34) & (r > .16); t = t[~falta[t].any(1)]; V = gira(V, (1, 0, .4), -.22) + o; P.append((10, 10, V, C.normales_de(V, t), t, ruido(V, LAVA(PAJA, .85) * (.72 + .3 * (np.sin(r * 120) > -.2))[:, None], 52, .35, 30), (.55, 0, .1, 0), {'Head': 1}, .6))
    b = h('spine_02') + n3(.06, .04, -.30); L = []; R_ = lambda s_: .15 * math.sin(.35 + 2.5 * s_) + .02
    for i in range(6): s_ = i / 5; L.append((*rueda(b + n3(-.30 + .60 * s_, .10 * s_, 0), (1, .17, 0), R_(s_), .009, 12, 4), LAVA(PAJA, .8)))
    for i in range(11): a = i / 11 * 2 * math.pi; L.append((*tubo([b + n3(-.30 + .60 * s_, .10 * s_ + math.cos(a) * R_(s_), math.sin(a) * R_(s_)) for s_ in np.linspace(0, 1, 6)], .007, 3), LAVA(PAJA, .75)))
    P.append((10, 10, *une(*L), (.6, 0, .05, 0), {'spine_02': .6, 'spine_03': .4}, .6)); f_ = b + n3(-.34, -.10, .02); V, N, t = C.torno([(0, .15), (.018, .13), (.035, .05), (.03, -.03), (.010, -.09), (.045, -.15), (0, -.13)], 8); V = V * [.45, 1, 1]; P.append((10, 10, V + f_, N, t, ruido(V, rgb(120, 140, 138), 9, .3, 40), (.2, .2, .1, 0), {'spine_02': 1}, .7))      # y un pescado que ya no le sirve
    # ---- Ixmal: el tocado del que manda, el pectoral y el bastón, que remata en la compuerta que mandó cerrar
    o = h('Head') + n3(0, .15, .03); L = [(*rueda(o, (0, 1, -.1), .118, .028, 18, 6), ORO * .62), (*rueda(o + n3(0, .05, 0), (0, 1, -.1), .110, .020, 18, 5), LAVA(JADE, .8))]
    for i, a in enumerate(np.linspace(-1.05, 1.05, 11)): L.append(pluma(o + n3(math.sin(a) * .09, .04 + .03 * math.cos(a), .02), n3(math.sin(a) * .8, 1, -.20), (0, .1, -1), .62 - .20 * abs(a) + .03 * math.sin(i * 3), .070, .16 + .10 * (i % 3 == 1), LAVA(JADE if i % 2 else GRANA, .92), NEGRO, i))
    V, N, t = C.torno([(0, .018), (.06, .014), (.075, 0), (0, -.01)], 14); L.append((gira(V, (1, 0, 0), math.pi / 2) + o + n3(0, .05, .125), gira(N, (1, 0, 0), math.pi / 2), t, ORO * .7)); P.append((11, 1, *une(*L), (.5, .15, .15, 0), {'Head': 1}, .62))
    V, N, t, K = banda(m, 1.24, 1.24, 0, 1.0, .15, 34, .034, dibujo=lambda u, k: np.stack([(ORO * .62, LAVA(JADE, .8), LAVA(JADE, .55), LAVA(JADE, .8), ORO * .62)[i] for i in k]), s=7); P.append((11, 10, V, N, t, K, (.4, .2, 0, 0), {'spine_03': .8, 'clavicle_l': .1, 'clavicle_r': .1}, .6)); u = np.linspace(0, 1, 11)
    for l, x in (('d', -.10), ('c', .09)): Q = np.stack([x + .03 * np.sin(u * 5 + x), 1.24 - u * 1.10, -.20 - .07 * u], 1); V, N, t = cinta(Q, (1, 0, 0), .25 * (1 + .22 * u), .10); k = np.repeat(u, 3); W = cola(V, l); W = {**W, 'pelvis': W['pelvis'] * sm(1.02, .92, V[:, 1]), 'spine_03': sm(.95, 1.10, V[:, 1])}; P.append((11, 10, V, N * np.sign(-(N[:, 2]).mean() or 1), t, ruido(V, np.where((k > .84)[:, None], ORO * .5, LAVA(GRANA, .7)), 44, .3, 16), mo, W, .6))
    p0 = h('hand_r') + n3(-.02, -.06, .05); y = np.linspace(-.86, 1.02, 10); L = [(*tubo(p0 + np.stack([.006 * np.sin(y * 5), y, 0 * y], 1), .021, 7), LAVA(MADERA, .75))]; t0 = p0 + n3(0, 1.06, 0)
    for z_ in (-.07, .07): L.append((*tubo([t0 + n3(z_, -.06, 0), t0 + n3(z_, .20, 0)], .014, 5), ORO * .65))
    for i in range(4): L.append((*tubo([t0 + n3(-.07, -.03 + i * .06, .0), t0 + n3(.07, -.03 + i * .06, .0)], .020, 5), LAVA(MADERA, .95) if i % 2 else LAVA(GRANA, .7)))
    L.append((*rueda(t0 + n3(0, .25, 0), (0, 0, 1), .055, .014, 12, 5), ORO * .7)); L += [pluma(t0 + n3(.05 * x, -.06, 0), n3(.35 * x, -1, 0), (0, 0, 1), .20, .04, 0, LAVA(JADE), None, 2 + x) for x in (1, -1)]; P.append((11, 11, *une(*L), (.55, .15, 0, 0), {'hand_r': 1}, .7))
    suma('ahogado', [8, 9, 10, 11], P, [dict(n='telares', grupos=[2, 8], peso=0, donde='por nombre'), dict(n='tambores', grupos=[1, 7, 9], peso=0, donde='por nombre'), dict(n='rio', grupos=[1, 5, 10], peso=0, donde='por nombre'), dict(n='ixmal', grupos=[1, 7, 11], peso=0, donde='por nombre', talla=1.14)])
def diablillos():
    c = lc.Cuerpo('diablillo'); T, _ = c.esq.mundo(); h = lambda n: T[c.esq.i[n]]; P = []; ne, pe = h('neck_01'), h('pelvis'); s3 = h('spine_03')
    # ---- la cortina, con palo y todo
    a, b = s3 + n3(-.33, .10, -.05), s3 + n3(.33, .12, -.05); L = [(*tubo([a, (a + b) / 2 + n3(0, -.01, 0), b], .014, 6), MADERA)]; L += [(lambda v, n, t: (v + q, n, t, ORO))(*C.torno([(0, .028), (.026, .012), (.026, -.012), (0, -.028)], 8)) for q in (a, b)]; xs = np.linspace(-.27, .27, 13); nu, nv = 13, 11; V = []
    for j_ in range(nv):
        v = j_ / (nv - 1)
        for i, x in enumerate(xs): on = math.cos(i * math.pi) * .022 * (1 - .2 * v); V.append(s3 + n3(x * (1 + .22 * v), .09 - .05 * v - .50 * v ** 1.5 + .012 * math.sin(i * 2 + v * 3), -.065 - .50 * v ** .8 + .10 * v ** 3 + on))
    V = np.array(V); V[:, 1] = np.maximum(V[:, 1], .022 + .012 * np.sin(V[:, 0] * 40)); t = []
    for j_ in range(nv - 1):
        for i in range(nu - 1): q = j_ * nu + i; t += [(q, q + 1, q + nu + 1), (q, q + nu + 1, q + nu)]
    t = np.array(t, np.int32); N = C.normales_de(V, t); N = N * (1 if N[:, 1].mean() > 0 else -1); jj = np.repeat(np.arange(nv), nu); ii = np.tile(np.arange(nu), nv); K = np.where(((jj == 8) | (jj == 9))[:, None], np.where((ii % 2 == 0)[:, None], GRANA, AZUL), np.where((jj == 10)[:, None], OCRE, CAL)); K = np.where(((jj > 1) & (jj < 7) & ((ii + jj) % 4 == 0))[:, None], GRANA, K); L.append((V, N, t, ruido(V, K, 71, .2, 20) * np.where(ii % 2, .78, 1.0)[:, None])); L += [(*rueda(s3 + n3(x, .105, -.052), (1, 0, 0), .024, .006, 8, 4), ORO) for x in xs[::2]]
    V, N, t, K = une(*L); w = sm(.02, -.42, V[:, 2] - s3[2] + .05); P.append((5, 10, V, N, t, K, (.85, 0, .12, 0), {'spine_03': (1 - w) ** 1.5, 'spine_01': 2 * w * (1 - w), 'pelvis': w ** 2}, .6))
    # ---- diez collares, uno arriba del otro, hasta las orejas; anillos en los brazos, y un aro en la cola
    L = []; d = u_(h('Head') - s3); q0 = s3 * .55 + ne * .45; col = (ORO, JADE, ORO, GRANA, CAL, ORO, AZUL, ORO, JADE, ORO)
    for i in range(10): f_ = i / 9; o = q0 + d * (.155 * f_ - .055); rr = .088 + .050 * (1 - f_) + .006 * math.sin(i * 2.3); e = u_(d + n3(.16 * math.sin(i * 1.7), .1, .14 * math.cos(i * 2.1))); L.append((*rueda(o, e, rr, .0125 + .003 * (i % 3 == 0), 16, 5), col[i])); x = u_(np.cross(e, [1, 0, .1])); x = x if x[1] < 0 else -x; L.append((lambda v, n, t: (v + o + x * (rr + .012), n, t, ORO * 1.05 if i % 2 else JADE))(*C.torno([(0, .020), (.020, .0), (0, -.022)], 6)))
    P.append((6, 11, *une(*L), (.28, .75, 0, 0), {'neck_01': .45, 'spine_03': .55}, .6))
    for l in 'lr': A, B = h('lowerarm_' + l), h('hand_' + l); e = u_(B - A); P.append((6, 11, *une(*[(*rueda(A + (B - A) * x, e, .036, .010, 10, 5), (ORO, JADE, ORO)[i]) for i, x in enumerate((.45, .60, .75))]), (.28, .75, 0, 0), {'lowerarm_' + l: 1}, .7))
    V, N, t = C.torno([(0, .012), (.10, .008), (.135, .022), (.15, .018), (.11, -.006), (0, -.008)], 16); q = lambda X: gira(X, (1, 0, 0), -1.25); o = (s3 + pe) / 2 + n3(.0, .115, -.02); P.append((6, 11, q(V) * [1, 1, 1] + o, q(N), t, ruido(V, ORO, 5, .2, 30), (.25, .8, 0, 0), {'spine_02': 1}, .7))                                       # y el plato, de escudo en el lomo
    suma('diablillo', [5, 6], P, [dict(n='cortina', grupos=[5], peso=0, donde='por nombre'), dict(n='anillos', grupos=[6], peso=0, donde='por nombre', talla=1.1)])
def lamina(sal):
    from PIL import Image
    O = []
    for id_, gs, r, k, tam in (('ahogado', [2, 8], 35, 3, (70, 108)), ('ahogado', [2, 8], 215, 3, (70, 108)), ('ahogado', [1, 7, 9], 35, 3, (70, 108)), ('ahogado', [1, 7, 9], 215, 3, (70, 108)), ('ahogado', [1, 5, 10], 35, 3, (70, 108)), ('ahogado', [1, 5, 10], 215, 3, (70, 108)), ('ahogado', [1, 7, 11], 35, 3, (70, 108)), ('ahogado', [1, 7, 11], 215, 3, (70, 108)), ('diablillo', [1], 35, 5, (42, 65)), ('diablillo', [5], 35, 5, (42, 65)), ('diablillo', [5], 215, 5, (42, 65)), ('diablillo', [6], 35, 5, (42, 65)), ('diablillo', [6], 125, 5, (42, 65))):
        c = lc.Cuerpo(id_); v = c.vale(0, [0] + gs); X, N = c.cuadro('caminar', .3); q = np.asarray(C.pinta(X, N, c.C, c.M, c.lods[0][v], r, k, tam, (tam[0] // 2, int(tam[1] * .87)), C.DIA)); O.append(Image.fromarray(q.astype('u1') if q.max() > 2 else (np.clip(q, 0, 1) * 255).astype('u1')))
    w, h = 210, 325; S = Image.new('RGB', (w * 7, h * 2), (40, 42, 48)); [S.paste(im, ((i % 7) * w, (i // 7) * h)) for i, im in enumerate(O)]; S.resize((900, int(S.height * 900 / S.width)), 3).save(sal)
if __name__ == '__main__': ahogados(); diablillos(); lamina('/tmp/w/acto3d/gente_noche/ropa.png')
