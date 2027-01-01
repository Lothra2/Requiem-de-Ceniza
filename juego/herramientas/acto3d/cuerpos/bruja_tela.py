"""Lo que le cuelga a la bruja (bruja.py): el vestido, las mangas, el pelo y los párpados, acomodados cuadro por cuadro encima de sus movimientos (bruja_clips.py), que no cambian.
Es la caída quieta de cada cosa: el vestido colgado de la cadera y empujado por las piernas, la manga que cae derecha del antebrazo aunque el brazo esté en cruz (ahí se abre, y se ven las plumas), el pelo que cae de la cabeza y no del lomo. El motor la persigue
con su resorte (`cadenas`, cuerpo.ts), así que el atraso, el viento y el frenazo los pone él.
Los ojos los tiene cerrados más de la mitad del tiempo: anda y llama de oído. Los abre de golpe cuando da el tirón con la cabeza."""
import math, numpy as np
from scipy.ndimage import gaussian_filter1d
import comun_bestias as cb, comun_alimanas as al
from sahrim_bestias import v3, uni, sua, mez, rx, ry, gr, UP, PI2
from bruja import CADENAS, RUMBO, J, RC, VAR, ID, hc
ABAJO = -UP
# cuándo los tiene abiertos (segundo, cuánto)
OJOS = dict(quieto=[(0, 0), (1.47, 0), (1.55, 1), (3.3, 1), (3.8, 0), (5.17, 0), (5.25, .9), (5.9, .9), (6.3, 0)], quieto_2=[(0, 0), (4.0, 0), (4.09, .9), (4.4, 0)], alerta=[(0, 0), (.08, 1), (1.3, 1)], caminar=[(0, 0)], correr=[(0, 1)], atacar_1=[(0, 0), (.42, 0), (.48, 1), (.80, 1), (1.1, 0)], atacar_2=[(0, 0), (.48, 0), (.55, 1), (.95, 1), (1.25, 0)], lanzar=[(0, 0), (.50, 0), (.56, 1), (.95, 1), (1.2, 0)], man_charcos=[(0, 0), (.86, 0), (.92, 1), (1.4, 1), (1.7, 0)],
    man_abanico=[(0, 0), (.64, 0), (.70, 1), (1.2, 1), (1.5, 0)], llamar=[(0, 0)], herido_f=[(0, 0)], herido_b=[(0, 0)], aturdido=[(0, .35)], dormir=[(0, 0)], dormir_sale=[(0, 0), (.30, 0), (.37, 1), (.7, 1), (.9, 0)], morir_1=[(0, 0), (.06, 1), (1.5, 1), (2.4, .12), (2.9, .12)])
def gira(a, b):
    """El giro más corto que lleva a hasta b."""
    v = np.cross(a, b); c = float(a @ b)
    if c < -.9995: p = uni(np.cross(a, v3(1, .1, .2))); return 2 * np.outer(p, p) - np.eye(3)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def mezcla_giro(A, B, k): q = cb.q_de(np.stack([A, B])); q[1] *= np.sign(q[0] @ q[1]) or 1; m = q[0] * (1 - k) + q[1] * k; return cb.m_de(m / np.linalg.norm(m))
def afuera(p, cap, m):
    """Saca un punto de los bultos del cuerpo: cada uno va de a hasta b con su radio en cada punta."""
    for _ in range(3):
        for a, b, ra, rb in cap:
            d = b - a; t = min(1.0, max(0.0, float((p - a) @ d / (d @ d + 1e-9)))); q = a + d * t; e = p - q; l = float(np.linalg.norm(e)); r = ra + (rb - ra) * t + m
            if l < r: p = p + e / (l + 1e-9) * (r - l)
    return p
def estira(a, p, L, lado):
    """El punto a su largo desde a. Si abajo no le queda sitio, se va de costado por el piso."""
    d = p - a; l = np.linalg.norm(d); p = a + d / (l + 1e-9) * L
    if p[1] < .028:
        dy = .028 - a[1]; h = math.sqrt(max(0.0, L * L - dy * dy)); e = (p - a) * [1, 0, 1]; n = np.linalg.norm(e); e = e / n if n > .25 * L else uni(e + uni(lado * [1, 0, 1] + 1e-6) * .25 * L); p = a + e * h + v3(0, max(dy, -L), 0)
    return p
def cuelga(E, k):
    """Las puntas de cada cadena en cada cuadro: {nombre: (cuadros, tramos, 3) direcciones}, y el marco que lleva cada tramo."""
    n = len(k['q']); B = {b: E[b] for b in ('pelvis', 'spine_02', 'spine_03', 'neck_01', 'neck_02', 'neck_03', 'Head')}; D, M, PP = {}, {}, {}; lar = {c[1]: [float(np.linalg.norm(b - a)) for a, b in zip(c[3][:-1], c[3][1:])] for c in CADENAS}; rep = {c[1]: [uni(b - a) for a, b in zip(c[3][:-1], c[3][1:])] for c in CADENAS}
    for c in CADENAS: D[c[1]] = np.zeros((n, len(lar[c[1]]), 3)); M[c[1]] = np.zeros((n, len(lar[c[1]]), 3, 3)); PP[c[1]] = np.zeros((n, 3, 3))
    for i in range(n):
        O, R = al.pose(E, k, i); q = lambda b: O[E[b]]; Rp = R[B['pelvis']]; up = Rp[:, 1]; de = float(np.clip(up[1], 0, 1)); w = float(sua(.40, .85, de)); Rb = gira(up, uni(mez(up, UP, .88 * w))) @ Rp; pel = O[B['pelvis']]; s3 = R[B['spine_03']]
        # --- el vestido. Cuánto se corrió cada rodilla y cada tobillo de donde colgarían quietos, y hacia dónde empuja eso a cada rumbo del paño
        ro, to, pies = [], [], []
        for l, s in (('l', 1), ('r', -1)): h = q(f'thigh_{l}'); r0 = h + Rb @ (J[f'calf_{l}'] - J[f'thigh_{l}']); t0 = h + Rb @ (J[f'foot_{l}'] - J[f'thigh_{l}']); ro.append((s, q(f'calf_{l}') - r0)); to.append((s, q(f'foot_{l}') - t0)); pies += [mez(q(f'foot_{l}'), q(f'calf_{l}'), .48), q(f'foot_{l}'), q(f'ball_{l}'), q(f'ball_{l}') + R[E[f'ball_{l}']] @ v3(0, 0, .17)]
        em = []
        for g in RUMBO:
            u = Rb @ v3(math.sin(gr(g)), 0, math.cos(gr(g))); e1 = e2 = 0.0; la = np.zeros(3)
            for (s, a), (_, b) in zip(ro, to): x = math.sin(gr(g)) * s; pe = float(sua(-.80, .20, x)); e1 = max(e1, pe * float(a @ u)); e2 = max(e2, pe * float(b @ u)); la += .5 * pe * (a - u * (a @ u))
            em.append((e1 / (1 + 2.1 * e1), e2 / (1 + 1.3 * e2), la))
        for j, g in enumerate(RUMBO):
            nm = f'tela_falda{j}'; A, Bq, Cq = CADENAS[j][3]; u = Rb @ v3(math.sin(gr(g)), 0, math.cos(gr(g))); a = pel + Rp @ (A - J['pelvis']); e1, e2, la = em[j]; op = em[(j + 4) % 8]; L1, L2 = lar[nm]; b = a + Rb @ (Bq - A) + u * (.92 * e1 - .30 * op[0]) + la * (.25 * w + .6 * (1 - w))
            for p in pies:      # lo que hay adentro (las patas recogidas) no lo atraviesa
                al_ = float((p - a) @ uni(b - a)); ho = p - a - (b - a) * (al_ / L1); az = (p - pel) * 1.0; az = az - up * (az @ up); cer = float(uni(az) @ u) if np.linalg.norm(az) > .03 else 0.0
                if .15 < al_ < L1 * 1.35 and cer > .5: fa = float(ho @ u) + .052; b = b + u * max(0.0, fa * L1 / max(al_, .28)) * min(1.0, (cer - .5) * 3)
            b = a + uni(b - a) * L1; c_ = b + mez(-up * L2, Rb @ (Cq - Bq), mez(.38, 1, w)) + u * (.80 * e2 - .45 * e1) * mez(.3, 1, w) + la * .15
            if w > .02:      # el ruedo apoya en el agua: si ella baja, la flor se abre
                dy = max(.05, b[1] - .024); h = math.sqrt(max(.0144, L2 * L2 - dy * dy)); e = (c_ - b) * [1, 0, 1]; c2 = b + uni(e) * h - UP * dy; c_ = c_ * (1 - w) + c2 * w
            if w < .98: k_ = 1 - w; b = b - UP * max(0.0, b[1] - .05) * .55 * k_; c_ = c_ - UP * max(0.0, c_[1] - .04) * .85 * k_; b = estira(a, b, L1, -up); c_ = c_ + 0
            c_ = estira(b, c_, L2, u); D[nm][i] = [uni(b - a), uni(c_ - b)]; M[nm][i] = [Rb, Rb]; PP[nm][i] = Rp
        # --- las mangas
        me = (q('calf_l') + q('calf_r')) / 2; me = pel + uni(mez(me - pel, -up * .5, .5)) * .53; cad = [(pel, me, .165, .150), (me, me + uni(mez(-up, ABAJO, .5 * w)) * .50, .150, .34), (pel, q('spine_03'), .120, .120)]
        for l, n_, h_ in (('l', 'manga', 'lowerarm'), ('r', 'manga', 'lowerarm'), ('l', 'axila', 'upperarm'), ('r', 'axila', 'upperarm')):
            nm = f'tela_{n_}_{l}'; i_ = E[f'{h_}_{l}']; a = O[i_]; br = R[i_] @ rep[nm][0]; L1, L2 = lar[nm]; d = uni(ABAJO + br * .14); b = estira(a, afuera(a + d * L1, cad, .035), L1, br); c_ = estira(b, afuera(b + uni(ABAJO + br * .05) * L2, cad, .035), L2, br); D[nm][i] = [uni(b - a), uni(c_ - b)]; M[nm][i] = [R[i_], R[i_]]; PP[nm][i] = R[i_]
        # --- el pelo: la raíz va con la cabeza y de la quijada para abajo cae a plomo, por fuera del cuello, de los hombros y del pecho
        H = R[B['Head']]; cu = [(pel, q('spine_02'), .118, .088), (q('spine_02'), q('spine_03'), .090, .092), (q('spine_03'), q('neck_01') * .8 + q('spine_03') * .2, .088, .060), (q('upperarm_l'), q('upperarm_r'), .066, .066), (q('neck_01'), q('neck_02'), .044, .040), (q('neck_02'), q('neck_03'), .038, .036), (q('neck_03'), q('Head'), .036, .040)]
        for c in CADENAS:
            if c[0] != 'pelo': continue
            nm = c[1]; gru = (.050, .046, .030) if 'mata' in nm else (.026, .026, .020); a = O[B['Head']] + H @ (c[3][0] - J['Head']); dd, mm = [], []
            for s in range(len(lar[nm])):
                x = (.42, .84, .95)[s]; yc = mezcla_giro(H, s3, (.15, .55, .85)[s]); u2 = yc[:, 1]; ca_ = gira(u2, uni(mez(u2, UP, .96))) @ yc; d = uni(H @ rep[nm][s] * (1 - x) + ca_ @ rep[nm][s] * x); b = estira(a, afuera(a + d * lar[nm][s], cu, gru[s]), lar[nm][s], -up); dd.append(uni(b - a)); mm.append(mezcla_giro(H, ca_, (.35, .8, 1.0)[s])); a = b
            D[nm][i] = dd; M[nm][i] = mm; PP[nm][i] = H
    su = max(.6, k['fps'] * .034)
    for nm, X in D.items():
        Y = X[:-1] if k.get('bucle') else X; Y = gaussian_filter1d(Y, su, axis=0, mode='wrap' if k.get('bucle') else 'nearest'); D[nm] = uni(np.concatenate([Y, Y[:1]]) if k.get('bucle') else Y)
    return D, M, PP, rep
def viste(E, K):
    for k in K:
        D, M, PP, rep = cuelga(E, k); n = len(k['q']); q = np.asarray(k['q'], float).copy()
        for nm, X in D.items():
            for i in range(n):
                R0 = PP[nm][i]
                for s in range(X.shape[1]): A = M[nm][i, s]; W = gira(A @ rep[nm][s], X[i, s]) @ A; q[i, E[f'{nm}_{s + 1}']] = cb.q_de(R0.T @ W); R0 = W
        t = np.arange(n) / k['fps']; cl = OJOS.get(k['n'], [(0, 0)]); ab = np.interp(t, [a for a, _ in cl], [b for _, b in cl])
        for i in range(n): q[i, E['parpado_l']] = q[i, E['parpado_r']] = cb.q_de(RC @ rx(gr(33 * (1 - ab[i]))) @ RC.T)
        for j in range(q.shape[1]):      # el signo parejo de un cuadro al que sigue
            s = np.sign((q[1:, j] * q[:-1, j]).sum(1)); s[s == 0] = 1; q[1:, j] *= np.cumprod(s)[:, None]
        k['q'] = q; pi = k.get('pistas') or {}
        if 'lengua_2' in pi: le = 1 - np.linalg.norm(np.asarray(pi['lengua_2'], float), axis=1) / .165; X = np.array(pi.get('lengua_1', np.zeros((n, 3))), float); X[:, 1] += .088 * (1 - sua(.05, .17, le)); pi['lengua_1'] = X      # guardada sube al hueco del cráneo: no le asoma por la garganta
    return K
CERCA = dict(tam=(112, 126), centro=(0, 1.10, .02))
def tomas(E, L, lis, g='llama', lejos=False, **k):
    """Una lista de (clip, fracción, rumbo) a la medida del juego."""
    import bruja_clips as BC; P = cb.juntar(L); K = k.pop('K', None) or {c['n']: c for c in BC.clips(E)}; f = dict(ppm=cb.PPM * (1.08 if g == 'llama' else .92), ss=1, luz='silueta', **CERCA) | k; return [al.tira(P, E, K[c], [int(round(t * (len(K[c]['q']) - 1)))], az=az, el=30, grupos=VAR[g], lejos=lejos, **f) for c, t, az in lis], K
def siluetas(E, L, args=()):
    """Lo primero: en negro sobre gris, a la medida del juego, y lo mismo con su color. Al doble."""
    a = [('quieto', .0, 0), ('quieto', .30, 45), ('quieto', .0, 90), ('quieto', .0, 180)]; b = [('caminar', .15, 60), ('llamar', .5, 10), ('atacar_1', .47, 90), ('morir_1', 1.0, 40)]; import bruja_clips as BC; K = {c['n']: c for c in BC.clips(E)}; T_, _ = tomas(E, L, a + b, K=K, luz='desierto'); P = cb.juntar(L); S_ = []
    for c, t, az in a + b: V, N = al.puesta(E, P, K[c], int(round(t * (len(K[c]['q']) - 1)))); x = cb.foto(P, az, 30, cb.PPM * 1.08, CERCA['tam'], CERCA['centro'], 1, 'silueta', piso=False, V=V, N=N, grupos=VAR['llama']); S_.append(x)
    print('fondo', S_[0][0, 0], 'cuerpo', S_[0][60, 56]); O_ = S_[:4] + T_[:4] + S_[4:] + T_[4:]; im = cb.pegar([np.repeat(np.repeat(x, 2, 0), 2, 1) for x in O_], 4, 3); cb.guardar(im, '/tmp/w/acto3d/bruja2/sil.png'); print(im.shape)
def lamina(E, L):
    """La cara de cerca (cerrados y abiertos), la espalda del pelo, y las tres a la medida del juego."""
    import bruja_clips as BC; K = {c['n']: c for c in BC.clips(E)}; f = lambda g, c, t, az, **k: tomas(E, L, [(c, t, az)], g, K=K, luz='desierto', **k)[0][0]; d2 = lambda x: np.repeat(np.repeat(x, 2, 0), 2, 1); ca = dict(ppm=620, tam=(224, 270), centro=(.01, 2.16, .08), ss=1)
    A = [f('llama', 'quieto', .0, 0, **ca), f('llama', 'quieto', .0, 38, **ca), f('llama', 'quieto_2', .97, -25, **ca), f('llama', 'quieto', .0, 180, ppm=300, tam=(224, 270), centro=(0, 1.80, 0))] + [d2(f(g, c, t, az)) for g, c, t, az in (('ceniza', 'quieto', 0, 20), ('ceniza', 'caminar', .3, 80), ('parda', 'llamar', .5, 0), ('parda', 'quieto', .3, 160))]; im = cb.pegar(A, 4, 3); cb.guardar(im, '/tmp/w/acto3d/bruja2/cara.png'); print(im.shape)
