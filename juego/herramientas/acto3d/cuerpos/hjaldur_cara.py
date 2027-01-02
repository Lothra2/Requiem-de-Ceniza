"""La cara de Hjaldur (2 ene 2027): sesenta y pico y trescientos inviernos. No es un monstruo: es un hombre que no duerme. Las cejas se le suben al medio, como a quien pide perdón; los ojos, azules y mojados; la franja de la corona que ya no lleva, más clara, con la marca de las puntas.
Milímetros de la cabeza (ver gente_rostro.py)."""
import math, numpy as np
from norte_espera import *
import comun_cuerpos as C_, hjaldur_hielo as HI_, gente_rostro as RS, gente_pelo as PE, gente_cabezas as CAB, cara_vida as CV
from comun_cuerpos import qmul, qinv, qnor, cu, hondo
from scipy.spatial import cKDTree
from gente_cabezas import zona_barba, zona_pelo, zona_bigote, tapa_bigote, bajo_pelo, por_la_piel, abajo, barba_de
PIEL = c3(.655, .560, .525); CANA = (c3(.560, .570, .570), c3(.800, .820, .830), c3(.250, .255, .262))
def rasgos(): return dict(yn=-52, yb=-75, yc=-124, ancho=1.045, quijada=1.12, menton=1.06, menton_sale=.6, pomulo=5.4, hueco=7.2, cachete=-3.8, frente=2.4, craneo=1.03, ceno=.9, ceno_baja=-.6, hundido=2.7, arruga=1.55, bolsa=2.5, surco=1.50, oreja=1.16, cuello=1.34, tendones=1.1, asim=(1.7, 1.2), rugoso=.55,
    ojos=dict(alto=5.3, bajo=6.0, sube=-1.9, baja=-2.4, pico=-1.5, carga=2.1, pega=3.9, globo=14.0), nariz=dict(sale=25.5, puente=2.6, giba=3.4, grueso=1.30, punta=10.6, aleta=22.0, cae=2.4, torcida=2.4), boca=dict(medio=25.5, arriba=.46, abajo=.68, baja=3.2))
def pinta_rey(K, P, tg, N):
    """Encima de la piel: el frío que le quemó la nariz y los pómulos, y la franja de la corona."""
    P = np.asarray(P) * 1000; x, y, z = P.T; ax = np.abs(x); n1, n2 = rn(P * .06, 1.0, 31, 3), rn(P * .2, 1.0, 32, 2); piel = tg != 3; f = sm(40, 43.5, y + .9 * n2) * sm(60, 56.5, y + .9 * n2) * (z > -40); K = np.where(piel[:, None], mez(K, K * [1.10, 1.16, 1.20] + [.060, .070, .078], .95 * f), K)
    bo = np.exp(-((y - 41.0 + .5 * n2) / 1.5) ** 2) + np.exp(-((y - 59.5 + .5 * n2) / 1.5) ** 2); K = np.where(piel[:, None], mez(K, c3(.420, .270, .255), np.clip(.55 * bo * (z > 0), 0, .6)), K); fr = np.exp(-(ax / 15) ** 2 - ((y + 44) / 9) ** 2) * (z > 70) + .7 * np.exp(-((ax - 44) / 13) ** 2 - ((y + 21) / 9) ** 2) + .8 * (ax > 66) * (np.abs(y + 6) < 34); K = np.where(piel[:, None], mez(K, c3(.560, .300, .270), np.clip(.46 * fr * (1 + .5 * n1), 0, .6)), K); return K
def cara(p, ropa=None, meta=(2600, 850), fina=1.0):
    """La cara con lo que mueve: la quijada, los párpados, las cejas (un hueso cada una: la pena es la punta de adentro que sube) y los ojos."""
    U = {}
    def mas(c, h): U['h'] = h
    def pesos(P, W):
        h = U['h']; QH = p.esq.mundo()[1][p.esq.i['quijada']]; L_ = lambda a: h(n3(*a) / 1000); pa = p.esq.mundo()[1][p.esq.i['Head']]; QL = qmul(qinv(pa), QH)
        for l, s in (('l', 1), ('r', -1)): p.esq.agrega(f'ceja_{l}', 'Head', L_((40 * s, 12, 58)), QH); p.esq.agrega(f'ojo_{l}', 'Head', L_((32.5 * s, -4, 65.2)), QH)
        W = np.pad(W, ((0, 0), (0, max(0, p.nb - W.shape[1])))); i = p.esq.i; x, y, z = P.T; ax = np.abs(x); w = np.exp(-(np.maximum(0, np.abs(ax - 24) - 12) / 9) ** 2 - (np.maximum(0, np.abs(y - 18) - 5) / 7.5) ** 2) * (z > 45) * .9 * sm(1.0, 7.0, ax)
        for l, s in (('l', 1), ('r', -1)): k = np.minimum(w * (x * s > 0), W[:, i['Head']]); W[:, i['Head']] -= k; W[:, i[f'ceja_{l}']] += k
        return W
    q = RS.cara(p, PIEL, meta=meta, fina=fina, mas=mas, pesos=pesos, iris=c3(.275, .430, .590), blanco=c3(.780, .740, .710), ojera=1.35, rubor=.9, manchas=.5, venas=.9, labio=c3(.470, .330, .350), dientes=.5, pestanas=.22, ceja=dict(col=c3(.600, .610, .615), g=1.75, alza=.4, ceno=-1.1, cae=1.3, largo=1.9, arco=1.1, claro=c3(.90, .93, .96), densa=1.0), extra=pinta_rey, piel_pelo=bajo_pelo(c3(.470, .430, .420), .7, sube=6, patilla=12) + [(lambda q: zona_pelo(q, 2), c3(.475, .440, .425), .42)], **rasgos()); i = p.esq.i
    for m in p.L:                                                                                      # las cejas y los ojos, cada uno con lo suyo
        m.zona = {'cara': 29, 'cara_lejos': 29, 'ojos': 90}.get(m.nombre, 0)
        P = None
        if m.nombre == 'ojos': x = ((m.V - q['h'](n3(0, 0, 0))) @ q['R'])[:, 0]; m.I = np.zeros((len(x), 4), int); m.W = np.zeros((len(x), 4)); m.W[:, 0] = 1; m.I[:, 0] = np.where(x > 0, i['ojo_l'], i['ojo_r'])
        elif m.nombre.startswith('cejas'):
            for k in ('poca', 'mucha'):
                c = getattr(m, k, None)
                if c is None: continue
                x = ((c[0] - q['h'](n3(0, 0, 0))) @ q['R'])[:, 0]; I = np.zeros((len(x), 4), int); W = np.zeros((len(x), 4)); W[:, 0] = 1; I[:, 0] = np.where(x > 0, i['ceja_l'], i['ceja_r']); c = list(c); c[7], c[8] = I, W; setattr(m, k, tuple(c))
    return q
# ---------------------------------------------------------------- el pelo y la barba: esculpidos, mechón por mechón, mojados y helados (una tira chata por mechón se ve como una tabla)
def caminos(q, zona, largo, r, sep, dado, n, sentido, hacia, debajo, cae=.5, pega=2.0, aire=4, junta=.6, cada=5, rizo=3.0, vueltas=1.3, revuelto=1.2, tope=400):
    """Por dónde va cada mechón (mm) y su grueso de la raíz a la punta."""
    P, N = q['P'], q['N']; I = PE.siembra(P, np.clip(zona(P, N), 0, 1), sep, dado, tope); P0, N0 = P[I], N[I]; g = np.random.default_rng(dado + 3); m = len(I); D = u_(u_(sentido(P0, N0)) + g.normal(0, .10, (m, 3))); Q, O = PE.crece(q, P0, D, largo(P0) * g.uniform(.80, 1.18, m), n, cae, pega, aire * g.uniform(.4, 1.5, m), hacia, debajo); Q = PE.peina(Q, O, cada, junta, rizo, vueltas, revuelto, dado); t = np.linspace(0, 1, n); pf = np.interp(t, [0, .10, .30, .58, .85, 1], [.20, .55, 1.0, .95, .62, .20]); Q[:, 0] -= O[:, 0] * 3.0; return [(Q[i], (r(P0[i]) if callable(r) else r) * g.uniform(.72, 1.30) * pf) for i in range(m)]
def mata(p, q, nombre, L, h=.0034, k=.0032, casco=None, meta=1600, mas=None, ru=None):
    """Los mechones hechos un solo bulto: se juntan en la raíz y se separan en la punta. `mas(c)`: lo que se le suma (los chorros de la barba, ya en metros). Da (V, N, T, cuál mechón, por dónde de él)."""
    import comun_cuerpos as C; kk = q['k'] / 1000; c = C.Carne(p.c.esq, p.c.base, 1.0); S_ = []
    for Q, r in L: W = PE.al_mundo(q, Q); c.tubo(W, r * kk, k=k, ru=ru); S_.append((W, 0))
    S_ += mas(c) if mas else []; A = c.tabla()
    if casco is None: V, N, T, _ = c.malla(h)
    else:
        import hjaldur_hielo as HI; E = A[6]; lo, hi = (E[:, :3] - E[:, 3:]).min(0) - 3 * h, (E[:, :3] + E[:, 3:]).max(0) + 3 * h; _, P = HI.rejilla(lo, hi, h); sh = P.shape[:3]; X = P.reshape(-1, 3); F = C._puntos(X, 0.0, *A)[0]; M_ = q['ma'](X); ok = np.nonzero((np.abs(M_) < 135).all(1))[0]; e = q['en'](M_[ok]); F[ok] = HI.smin(F[ok], np.maximum(e - casco(M_[ok])[0], casco(M_[ok])[1]) * kk, .004); V, N, T = HI.saca(F.reshape(sh), lo, h); V, T = HI.suelto(V, T, .02); N = C.normales_de(V, T)
    if casco is None: V, T = HI_.suelto(V, T, .004); N = C.normales_de(V, T)
    from scipy.spatial import cKDTree
    pts, cu_, tt = [], [], []
    for j, (W, _) in enumerate(S_):
        n = len(W); u = np.linspace(0, n - 1, n * 4); i = np.minimum(u.astype(int), n - 2); f_ = (u - i)[:, None]; pts.append(W[i] * (1 - f_) + W[i + 1] * f_); cu_.append(np.full(len(u), j)); tt.append(u / (n - 1))
    PT = np.concatenate(pts); CU = np.concatenate(cu_); d_ = np.gradient(PT, axis=0); co = np.r_[CU[1:] != CU[:-1], True] | np.r_[True, CU[1:] != CU[:-1]]; d_[co] = np.where(np.r_[True, CU[1:] != CU[:-1]][co][:, None], np.roll(PT, -1, 0)[co] - PT[co], PT[co] - np.roll(PT, 1, 0)[co]); q_, j = cKDTree(PT).query(V, k=6); w = 1 / (q_ + .002) ** 2; D = u_((u_(d_)[j] * w[..., None]).sum(1) + 1e-9); return V, N, T, CU[j[:, 0]], np.concatenate(tt)[j[:, 0]], D
def mate_pelo(t, D): return np.stack([.5 + .39 * D[:, 0], np.clip(t, 0, 1), .5 + .39 * D[:, 1], .5 + .39 * D[:, 2]], 1)      # por dónde va del mechón, y hacia dónde va el mechón ahí (lo lee hjaldur_glsl.ts)
def tono_pelo(V, N, T, cual, t, dado, col=CANA, hielo=None):
    """El color de cada mechón: la raíz oscura y mojada, la punta con escarcha; ninguno igual al de al lado."""
    g = np.random.default_rng(dado).normal(0, .5, int(cual.max()) + 1).clip(-1, 1)[cual]; cv = hondo(V, N, T, 3); K = mez(np.tile(col[2] * 1.65, (len(V), 1)), col[0], sm(-.10, .34, t)); K = mez(K, col[1], np.clip(.55 * sm(.25, 1, t) + .30 * g, 0, 1)); K = K * (.52 + .48 * sm(.22, .55, cv))[:, None] * (1 + .10 * g)[:, None]; return np.clip(K, 0, 1), cv
def pone_tiras(p, q, nombre, Q, O, W0, pesos, pocos, dado=3, oscuro=1.9, libre=None):
    """Mechones como tiras angostas: la de jugar y, con menos y más anchas, la del teléfono. `libre`: cuánto cuelga suelto cada mechón (los de adelante). Van con dos cadenas de tres huesos, `guedeja_l` y `guedeja_r` (con otro nombre que no empiece por pelo_: a esos la tarjeta los bate con el viento): cuando agacha la cabeza le caen delante de la cara."""
    n = Q.shape[1]; g = np.random.default_rng(dado); gi = g.normal(0, .25, len(Q)); tn = g.normal(0, .5, len(Q)).clip(-1, 1)
    for nv, cu, an, nn in ((0, np.arange(len(Q)), 1.0, n), (1, pocos, 1.55, max(4, n - 3))):
        X, Y = (Q[cu], O[cu]) if nn == n else (PE.otra(Q[cu], nn), PE.otra(O[cu], nn)); V, Nn, T, u, i, la = PE.cinta(X, Y, W0[cu] * an, gi[cu], .45, lambda t: np.interp(t, [0, .10, .5, .85, 1], [.55, 1.0, .92, .62, .25])); to = tn[cu][i]; K = mez(np.tile(CANA[2] * oscuro, (len(V), 1)), CANA[0] * 1.06, sm(.0, .30, u)); K = mez(K, c3(.84, .88, .91), np.clip(.80 * sm(.35, 1, u) + .25 * to, 0, 1)); K = K * (1 + .10 * to)[:, None]; zo_ = np.where(la > 0, 59, 50); X0, V = V, PE.al_mundo(q, V); W_ = pesos(V)
        if libre is not None:
            a = libre[cu][i] * sm(.06, .50, u); l = sm(-14, 14, X0[:, 0]); b1, b2 = sm(24, 4, X0[:, 1]), sm(-32, -52, X0[:, 1]); W_ = np.pad(W_, ((0, 0), (0, max(0, p.nb - W_.shape[1])))) * (1 - a)[:, None]
            for s_, w_ in (('l', l), ('r', 1 - l)): W_[:, p.esq.i[f'guedeja_{s_}_1']] += a * w_ * (1 - b1); W_[:, p.esq.i[f'guedeja_{s_}_2']] += a * w_ * b1 * (1 - b2); W_[:, p.esq.i[f'guedeja_{s_}_3']] += a * w_ * b1 * b2
        m = p.mete(nombre if nv == 0 else nombre + '_lejos', V, Nn @ q['R'].T, T, K, np.stack([.50 + 0 * u, u, .16 + 0 * u, ((cu[i] * 37) % 251 + 2) / 255.0], 1), W_, 9999, 1, piso=.62, liviana=1.0, nivel=nv); m.zona = (lambda v, n_, k_, V=V, zo_=zo_: zo_[cKDTree(V).query(v)[1]])
    return m
def bigote(p, q, ropa):
    """Los pelos de verdad del bigote, las patillas y lo de arriba de la barba, por encima de lo esculpido: blancos, duros, cada uno para su lado."""
    P, N = q['P'], q['N']; g = np.random.default_rng(41); zb, zg = zona_barba(q, sube=9, patilla=20), zona_bigote(q); w = np.clip(.85 * zg(P, N) + .55 * zb(P, N) * sm(q['yc'] + 4, q['yb'] - 8, P[:, 1]), 0, 1); I = PE.siembra(P, w, 6.4, 5, 74); R0, N0 = P[I], N[I]; bi = zg(R0, N0) > .4; x, y, z = R0.T; s = np.sign(x + .01)
    D = u_(np.where(bi[:, None], np.stack([s * .85, -.80 + 0 * x, .30 + 0 * x], 1), np.stack([s * .10, -1.0 + 0 * x, .25 + 0 * x], 1)) + N0 * .35 + g.normal(0, .16, (len(I), 3))); L = np.where(bi, np.interp(np.abs(x), [0, 26], [26, 44]), np.interp(y, [q['yc'], q['yb'], 10], [66, 54, 30])) * g.uniform(.6, 1.25, len(I)); ba = lambda X, t: u_(np.stack([np.sign(X[:, 0]) * (.35 - .4 * t), -1.0 + 0 * X[:, 0], .10 + 0 * X[:, 0]], 1)); Q, O = PE.crece(q, R0, D, L, 5, .5, 7.5, 8.0 * g.uniform(.4, 1.5, len(I)), ba, ropa); kd = cKDTree(q['V']); pe = lambda V: np.pad(q['W'][kd.query(V)[1]], ((0, 0), (0, max(0, p.nb - q['W'].shape[1])))); return pone_tiras(p, q, 'bigote', Q, O, g.uniform(5.0, 8.5, len(I)), pe, np.arange(0, len(I), 3), 9, 2.3)
def pelo(p, q, ropa=None):
    """Lo que le queda de pelo: largo y ralo, pegado por el hielo en mechones finos que no miden lo mismo. Entre uno y otro se ve el cuero, y la oreja queda afuera. Cada mechón es una tira angosta que la tarjeta abre en cinco hebras de cerca (`parte.w`: de qué lado de la tira está; la materia: por dónde va y cuál es)."""
    P, N = q['P'], q['N']; g = np.random.default_rng(23); zo = zona_pelo(q, 3)
    def ab(P, t):
        x, y, z = P.T; s = np.where(np.abs(x) < 2, np.sign(np.sin(z * .2) + .3), np.sign(x)); arr = sm(54, 80, y); ore = sm(50, 60, np.abs(x)) * sm(-34, -14, z) * sm(-40, -10, y); return u_(np.stack([s * (.07 + .85 * arr * sm(-60, 40, z) + .30 * arr), -1.0 + .46 * arr + .50 * sm(88, 104, y), -.22 - .50 * arr * sm(-20, 50, z) - 1.15 * ore + .12 * sm(-50, -90, z)], 1))
    I = PE.siembra(P, np.clip(zo(P, N) * (.62 + .38 * sm(74, 40, P[:, 1])), 0, 1), 14.0, 7, 96); R0, D0, L0, W0, G0 = [], [], [], [], []
    for k, i in enumerate(I):                                                                          # cada raíz, un mechón de dos a cuatro tiras de distinto largo
        o, n = P[i], N[i]; la = u_(np.cross(n, n3(.3, 1, .2))); lar = (95 + 165 * g.random() ** .8) * np.interp(o[2], [-95, -20, 60], [1.0, 1.05, .82])
        for j in range(g.integers(2, 5)): R0.append(o + la * g.normal(0, 2.6) + n3(*g.normal(0, 1.2, 3))); D0.append(n); L0.append(lar * g.uniform(.45, 1.12)); W0.append(g.uniform(8.0, 13.0)); G0.append(k)
    for x, y, lar, w, dx in ((-36, 67, 128, 6.0, -.35), (-21, 73, 84, 4.8, -.22), (15, 74, 132, 5.0, .42), (33, 67, 160, 6.2, .24), (49, 57, 138, 6.4, .10), (-52, 53, 165, 6.4, -.12), (40, 64, 96, 4.4, .30)): R0.append(n3(x, y, float(q['Zx'](x, y)[0]))); D0.append(u_(n3(dx, -.2, .9))); L0.append(lar); W0.append(w); G0.append(-1)      # las sueltas, delante de la cara
    R0, D0, L0, W0, G0 = np.array(R0), np.array(D0), np.array(L0), np.array(W0), np.array(G0); su = G0 < 0; R0 = PE.apoya(q, R0); n = 8; Dn = PE.hacia_fuera(q, R0); D = u_(por_la_piel(ab(R0, 0), Dn, .10) * (~su)[:, None] + D0 * su[:, None] + g.normal(0, .09, (len(R0), 3)))
    Q, O = PE.crece(q, R0, D, L0, n, np.where(su, .55, .74), np.where(su, 3.0, 2.2), np.where(su, 11.0, 5.0) * g.uniform(.3, 1.6, len(R0)), lambda X, t: np.where(su[:, None], u_(np.stack([.16 * np.sign(X[:, 0]), -1.0 + 0 * X[:, 0], -.02 + 0 * X[:, 0]], 1)), ab(X, t)), ropa); t = np.linspace(0, 1, n)
    for k in np.unique(G0[~su]): m = G0 == k; ce = Q[m].mean(0); Q[m] = Q[m] + (ce - Q[m]) * (.62 * np.sin(np.pi * t ** .8) ** 2)[None, :, None]; Q[m] += (g.normal(0, 3.4, 3) * np.sin(t * 5 + k))[..., None, :] if 0 else np.stack([2.6 * np.sin(t * 6.5 + k * 1.3) * t, 0 * t, 2.2 * np.cos(t * 5.5 + k) * t], 1)[None]      # (se pegan por el medio y se sueltan en la punta)
    todos = np.arange(len(R0)); pocos = np.sort(np.concatenate([np.nonzero(su)[0][::2], g.permutation(np.nonzero(~su)[0])[:int(len(R0) * .42)]]))
    def pesos(V): y = q['ma'](V)[:, 1]; b = sm(-70, -150, y) * .6; return p.tabla(len(V), Head=1.0) * (1 - b)[:, None] + p.tabla(len(V), neck_01=.5, spine_03=.5) * b[:, None]
    [p.esq.cadena(f'guedeja_{n_}', 'Head', PE.al_mundo(q, np.array([(s_ * 40, 62, 80), (s_ * 50, 14, 90), (s_ * 53, -42, 86), (s_ * 53, -100, 80)], float))) for n_, s_ in (('l', 1), ('r', -1))]; from scipy.spatial import cKDTree; q1 = Q.reshape(-1, 3); d1, i1 = cKDTree(P).query(q1); d1 = np.maximum(d1, 1e-6); li = 6.5 + 50 * np.clip(np.tile(t, len(Q)) - .55, 0, 1); k1 = 1 - (1 - np.minimum(1, li / d1)) * sm(-45, -5, q1[:, 1]) * np.repeat(~su, n); Q = (P[i1] + (q1 - P[i1]) * k1[:, None]).reshape(Q.shape)          # por arriba de la oreja va pegado al cuero: suelto, cuando agacha la cabeza se le paraba
    Q, O = PE.otra(Q, 5), PE.otra(O, 5); m = pone_tiras(p, q, 'pelo', Q, O, W0, pesos, pocos, libre=np.where(su, 1.0, sm(-10, 40, Q[:, 0, 2])))
    G.dice(f'pelo: {len(R0)} tiras'); return m
def barba(p, q, ropa, chorros, cadenas):
    """La barba: pelo en los cachetes y el mentón, y de ahí para abajo el agua que le corrió por la cara, helada cayendo. Los dos hilos que la alimentan le bajan de los ojos."""
    from scipy.spatial import cKDTree
    zb = zona_barba(q, sube=7, patilla=14); ba = lambda P, t: u_(np.stack([-.10 * np.sign(P[:, 0]) * sm(30, 60, np.abs(P[:, 0])) - .05, -1.0 + 0 * P[:, 0], .16 + 0 * P[:, 0]], 1)); L = caminos(q, zb, lambda P: np.interp(P[:, 1], [q['yc'], q['yb'] - 10, -20], [84, 62, 30]) * np.interp(np.abs(P[:, 0]), [0, 40, 64], [1.0, .9, .6]), lambda P: np.interp(P[1], [q['yc'], q['yb'], -20], [5.6, 4.2, 2.8]), 8.6, 7, 7, lambda P, N: por_la_piel(abajo(P) + [0, 0, .25], N, .42), ba, ropa, cae=.5, pega=2.0, aire=9, junta=.5, cada=4, rizo=3.5, vueltas=1.1, revuelto=1.4, tope=140)
    tb = tapa_bigote(q, 46, 9.0); L += caminos(q, zona_bigote(q), lambda P: np.interp(np.abs(P[:, 0]), [0, 10, 26], [20, 31, 40]), 2.7, 2.9, 11, 7, lambda P, N: por_la_piel(u_(np.stack([1.15 * np.sign(P[:, 0]), -.95 + 0 * P[:, 0], .1 + 0 * P[:, 0]], 1)), N, .30), lambda P, t: u_(np.stack([np.sign(P[:, 0]) * (.95 - .9 * t), -1.0 + 0 * P[:, 0], .02 + 0 * P[:, 0]], 1)), ropa, cae=.5, pega=1.6, aire=5, junta=.35, cada=4, rizo=1.6, vueltas=1.0, revuelto=.9, tope=64); n0 = len(L)
    def mas(c):
        O = []
        for P, r, u in chorros: c.tubo(P, r, k=.0052, ru=(.0016, 40, 3)); O.append((P, 1))
        return O
    V, N, T, cual, t, D = HI_.recuerda('barba', lambda: mata(p, q, 'barba', L, .0036, .0030, None, mas=mas), mata, barba, caminos, rasgos, HI_.hilos_barba, [np.round(x[0], 2).tolist() for x in L[::9]], [np.round(x[0], 4).tolist() for x in chorros[::4]]); nch = len(chorros); ch = cual >= n0; M = q['ma'](V); K, cv = tono_pelo(V, N, T, cual, np.where(cual < n0, t, .6 + .4 * t), 19); gz = np.random.default_rng(77); nz_ = int(cual.max()) + 1; a0, w0 = gz.uniform(-.04, .26, nz_)[cual], gz.uniform(.22, .62, nz_)[cual]; hi = np.where(ch, sm(0, 1, (t - a0) / w0), .92 * sm(0, 1, (t - .30 - 1.4 * a0) / .45) * sm(q['yb'] - 12, q['yc'], M[:, 1]))          # cada mechón se vuelve hielo a su altura: con un solo corte eran dos barbas pegadas
    i = p.esq.i; kd = cKDTree(q['V']); X = np.pad(q['W'][kd.query(V)[1]], ((0, 0), (0, max(0, p.nb - q['W'].shape[1])))); X = cadenas(V, X, ch | (M[:, 1] < q['yc'] - 6)); m = p.mete('barba', V, N, T, K, mate_pelo(t, D), X, 3100, 1, piso=.52, liviana=.34); m.hi = (V.copy(), hi)
    def zona(v, n_, k_): return 60 + np.round(9 * hi[cKDTree(V).query(v)[1]])
    m.zona = zona; llanto(p, q); bigote(p, q, ropa); return m
def llanto(p, q):
    """Lo que le bajó de los ojos y se heló: un hilo por el surco de cada lado, hasta la barba. De ahí salió toda la barba."""
    from scipy.spatial import cKDTree; kd = cKDTree(q['V']); VV, NN, TT, KK, MM, o = [], [], [], [], [], 0
    for s, g in ((1, 1.0), (-1, .84)):
        for A, w0 in (((( 27, -13.5), (29.5, -19), (33, -27), (33.5, -37), (35.5, -48), (36, -60), (34.5, -72), (33, -84)), 2.6), (((39, -12), (42, -19), (44.5, -29), (44, -40), (46, -52)), 1.9)):
            A = np.array(A, float) * [s, 1]; n = len(A); u = np.linspace(0, n - 1, n * 2); i = np.minimum(u.astype(int), n - 2); f_ = (u - i)[:, None]; A = A[i] * (1 - f_) + A[i + 1] * f_; A[:, 0] += .7 * np.sin(u * 2.3 + s); t = u / (n - 1); w = w0 * g * np.interp(t, [0, .15, .5, 1], [.35, .9, 1.0, 1.45]) * (1 + .28 * np.sin(u * 3.1 + s)); al = np.interp(t, [0, .2, 1], [.5, 1.3, 2.6]) * g; d = u_(np.gradient(A, axis=0)); la = np.stack([-d[:, 1], d[:, 0]], 1); R_ = []
            for k, (a, b) in enumerate(((-1, 0), (-.5, .8), (0, 1), (.5, .8), (1, 0))): X = A + la * (w * a)[:, None]; z = np.array([float(q['Zx'](x, y)[0]) for x, y in X]); R_.append(np.stack([X[:, 0], X[:, 1], z - .9 + al * b + .6], 1))
            P = np.stack(R_, 1); m, c_ = P.shape[:2]; T = np.array([t_ for j in range(m - 1) for k in range(c_ - 1) for t_ in ((j * c_ + k, j * c_ + k + 1, (j + 1) * c_ + k + 1), (j * c_ + k, (j + 1) * c_ + k + 1, (j + 1) * c_ + k))], np.int32); V = PE.al_mundo(q, P.reshape(-1, 3)); N = C_.normales_de(V, T); fr = q['R'][:, 2]; N = np.where(((N @ fr) < 0)[:, None], -N, N); VV.append(V); NN.append(N); TT.append(T + o); o += len(V); MM.append(np.stack([np.full(len(V), .12), np.repeat(t, c_), np.full(len(V), .5), np.zeros(len(V))], 1))
    V, N, T, M = (np.concatenate(x) for x in (VV, NN, TT, MM)); W = q['W'][kd.query(V)[1]]; m = p.mete('llanto', V, N, G.derecho(V, N, T), np.tile(c3(.62, .76, .82), (len(V), 1)), M, W, 9999, 1, piso=.8, liviana=.5); m.zona = 160; return m
def piel_mano(p, V, N, a, cv, una, l, entre=0.0):
    """La mano de un remero vieja de frío: nudillos colorados, rajas, las uñas moradas."""
    B_ = PIEL * [.80, .785, .80]; n1, n2 = rn(V, 30, p.s0 + 40, 3), rn(V, 90, p.s0 + 41, 2); K = mez(B_, B_ * [1.02, .80, .77], .72 * sm(.52, .70, cv)); K = mez(K, B_ * [.40, .31, .33], .92 * sm(.48, .28, cv)); K = mez(K, K * [.80, .84, .98], .6 * sm(-.1, .5, n1)); K = mez(K, c3(.300, .150, .140), .5 * sm(.46, .56, n2) * sm(.0, .10, a)); K = np.where(una[:, None], c3(.400, .310, .345), K); K = mez(K, B_ * [.34, .25, .27], .88 * np.asarray(entre, float) * np.ones(len(V))); return np.clip(K, 0, 1), (.52, 0, .20, 0)
