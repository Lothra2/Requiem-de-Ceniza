"""La piel de la Madre Ciénaga (segunda mano, 2 ene 2027): lo que es demasiado chico para la malla, esculpido aparte y guardado en una sola lámina gris de 2048 x 1024 (y otra a la mitad para el teléfono).
    $PY madre_piel.py [ver]        escribe juego/acto1/ui/madre_barro.webp y madre_barro_m.webp. Con `ver`, además, la cara con una luz de costado en $BESTIAS_TMP/madre_piel.png
Arriba, la cara vista de frente (x de -80 a 80, y de 82 a -128, en los milímetros de la cabeza): para dónde mira cada punto (x, y), lo hondo, y qué tan seco. Abajo: la corteza (se repite), las hojas y los brotes (ocho casillas de 128 x 256), y el pelo, acostado: seis mechones de 85 puntos de alto, de la raíz a la punta.
La cara sale de la misma función que la malla (gente_rostro.py), así que los párpados, los labios y la nariz tienen el relieve de la cabeza de verdad y no el de sus pocos triángulos; encima van las rajas (pedazos grandes en la frente, chicos donde la piel se mueve), lo que se descascaró, los dos surcos de cada ojo, que es el único sitio limpio, y las raicitas que le salen del pelo y le andan por las sienes."""
import sys, os, math, importlib
os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
import comun_bestias as cb
from sahrim_bestias import ru, sua, v3, uni
from PIL import Image
L_ = 512; X0, X1, Y0, Y1 = -80.0, 80.0, -128.0, 82.0
lim = np.clip
def caja(x, a, b, c): return np.exp(-((x - a) / b) ** 2 / c)
def por_linea(S, P):
    """A cuánto queda cada punto de una línea, y cuánto lleva andado (0 a 1)."""
    P = np.asarray(P, float); d = P[1:] - P[:-1]; l = np.linalg.norm(d, axis=1); ac = np.r_[0, np.cumsum(l)]; me = np.full(len(S), 1e9); u = np.zeros(len(S))
    for i in range(len(d)): t = lim(((S - P[i]) @ d[i]) / l[i] ** 2, 0, 1); e = np.linalg.norm(S - P[i] - t[:, None] * d[i], axis=1); k = e < me; me[k] = e[k]; u[k] = (ac[i] + t[k] * l[i]) / ac[-1]
    return me, u
def frente():
    """La cara de verdad, punto por punto: dónde está y para dónde mira."""
    import madre_cienaga as M, gente_rostro as RS
    q = RS.completa({k: v for k, v in M.RASGOS.items() if k in set(RS.RASGOS) | {'ojos', 'nariz', 'boca'}}); RS.arma(q); cue = lambda P: cb_cap(P, (0, -47, -30), (0, -170, -48), 37.5, 41.0)
    def en(P): a, b = q['en'](P), cue(P); j = 18.0; return np.minimum(a, b) - (np.maximum(j - np.abs(a - b), 0) / j) ** 3 * j / 6
    x = X0 + (np.arange(L_) + .5) / L_ * (X1 - X0); y = Y1 - (np.arange(L_) + .5) / L_ * (Y1 - Y0); X, Y = np.meshgrid(x, y); P = np.stack([X.ravel(), Y.ravel(), np.full(L_ * L_, 126.0)], 1); vivo = np.arange(len(P))
    for _ in range(110):
        d = en(P[vivo]); P[vivo, 2] -= np.clip(d * .85, -2, 9); vivo = vivo[(np.abs(d) > .03) & (P[vivo, 2] > -45)]
        if not len(vivo): break
    e = .45; N = np.stack([en(P + v3(*k) * e) - en(P - v3(*k) * e) for k in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], 1); return q, P, uni(N), P[:, 2] > -40
def cb_cap(P, a, b, ra, rb): a, b = np.array(a, float), np.array(b, float); d = b - a; t = lim(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)
def siembra(S, ok, r, dado, n=9000):
    """Un punto cada tanto: nunca dos más cerca de lo que pide el lugar."""
    d = np.random.default_rng(dado); c = d.choice(np.nonzero(ok)[0], n); Q = np.empty((0, 3))
    for i in c:
        if not len(Q) or np.linalg.norm(Q - S[i], axis=1).min() > r[i]: Q = np.vstack([Q, S[i]])
    return Q
def rajas(S, Q, dado):
    """De cada punto: su pedazo, a cuánto le queda el borde, y la suerte de ese borde (la misma de los dos lados)."""
    dd, ii = cKDTree(Q).query(S, k=2); a, b = ii[:, 0], ii[:, 1]; e = (dd[:, 1] ** 2 - dd[:, 0] ** 2) / (2 * np.linalg.norm(Q[a] - Q[b], axis=1) + 1e-9); lo, hi = np.minimum(a, b), np.maximum(a, b); return a, e, np.mod(np.sin(lo * 127.1 + hi * 311.7 + dado) * 43758.5453, 1)
def cara():
    import gente_rostro as RS
    q, S, N0, ok = frente(); x, y, z = S.T; ax = np.abs(x); rng = np.random.default_rng(5); ojo = np.hypot(ax - 32.5, (y + 4) * 1.25); boca = np.hypot(x * .72, (y + 62) * 1.35); g = lambda f, o, s: ru(S, f, o, s)
    la, lb, yl = RS.labios(q, x, y, z); labio = lim(la + lb, 0, 1); nariz = np.exp(-(ax / 15) ** 2 - ((y + 28) / 24) ** 2) * (z > 84)
    # cuánto se cuarteó cada lugar: la frente, las sienes y el borde de la quijada, mucho. Donde la piel se mueve, menudo. Los labios y los párpados, casi nada
    abierto = lim(.52 + .55 * sua(12, 40, y) + .55 * sua(44, 62, ax) + .40 * sua(-82, -104, y) - .55 * np.exp(-(ojo / 17) ** 2) - .75 * labio - .50 * nariz - .26 * np.exp(-(boca / 32) ** 2) - .24 * np.exp(-((ax - 34) / 15) ** 2 - ((y + 32) / 15) ** 2) + .30 * g(.035, 2, 3), 0, 1.0)
    r1 = 17.0 - 2.5 * sua(30, 10, y) - 8.5 * np.exp(-(ojo / 24) ** 2) - 7.5 * np.exp(-(boca / 26) ** 2) - 5 * nariz; r1 = np.maximum(r1, 5.5); W = S + np.stack([g(.075, 2, 11), g(.075, 2, 12), g(.075, 2, 13)], 1) * 3.0 + np.stack([g(.24, 2, 14), g(.24, 2, 15), g(.24, 2, 16)], 1) * 1.0; W = W * [1, 1 + .30 * 0, 1]
    Q1 = siembra(S, ok, r1, 1); p1, e1, s1 = rajas(W, Q1, 1); Q2 = siembra(S, ok, r1 * .46, 2, 14000); p2, e2, s2 = rajas(W + np.stack([g(.30, 2, 17), g(.30, 2, 18), 0 * x], 1) * .9, Q2, 2)
    o1 = lim((s1 - .16) * 1.5, 0, 1) * sua(-.45, .15, g(.10, 2, 21) + .9 * (s1 - .4)); w1 = (.20 + 1.45 * o1) * abierto; h = -2.6 * lim(w1 / 1.6, 0, 1) * sua(w1, w1 * .15, e1); ra = sua(w1 * 1.05 + .05, w1 * .30, e1) * sua(.10, .45, w1)
    o2 = lim((s2 - .50) * 2.1, 0, 1) * sua(-.1, .4, g(.13, 2, 22) + .25) * lim(abierto * 1.25 - .15, 0, 1); w2 = (.10 + .78 * o2); h -= 1.1 * lim(w2 / .7, 0, 1) * sua(w2, w2 * .1, e2) * (o2 > .02); ra = np.maximum(ra, .72 * sua(w2 * 1.1, w2 * .3, e2) * sua(.05, .4, o2))
    h += .75 * np.exp(-((e1 - w1 - 1.0) / 1.25) ** 2) * o1 * abierto + .22 * np.exp(-((e2 - w2 - .5) / .7) ** 2) * o2      # (los bordes se levantan al secarse)
    t = uni(rng.normal(size=(len(Q1), 3))); h += ((S - Q1[p1]) * t[p1]).sum(1) * .052 * abierto; dado = rng.uniform(0, 1, len(Q1)); dado2 = rng.uniform(0, 1, len(Q2))
    cae = (dado < .30) * 1.0; cae = cae[p1] * sua(.55, .85, abierto) * sua(18, 26, ojo) * sua(20, 30, boca); cae2 = (dado2 < .13)[p2] * sua(.45, .8, abierto) * sua(17, 24, ojo); falta = np.maximum(cae * sua(w1 + .1, w1 + 1.3, e1), cae2 * sua(.1, .9, e2)); h -= 1.25 * falta      # (pedazos que ya se le cayeron: abajo está fresco)
    # lo modelado a mano, el grano, y las piedritas que trae el barro
    h += .55 * g(.085, 2, 31) + .20 * g(.33, 2, 32) * (1 - .6 * labio) + .10 * g(.85, 2, 33); pi = siembra(S, ok & (labio < .1) & (ojo > 15), np.full(len(S), 5.0), 7, 1500); dp, ip = cKDTree(pi).query(S); rp = np.random.default_rng(3).uniform(.35, 1.0, len(pi))[ip]; h += .55 * rp * np.sqrt(lim(1 - (dp / rp) ** 2, 0, 1))
    # cansada: dos arrugas blandas en la frente, la de entre las cejas, y las del rincón del ojo
    for yy, am in ((38, .50), (48, .40), (29, .28)): h -= am * np.exp(-((y - yy - 2.5 * np.cos(x / 21) - 1.1 * g(.05, 2, 40)) / 1.35) ** 2) * sua(46, 26, ax)
    for s in (1, -1): h -= .55 * np.exp(-((x - s * (5.2 + .06 * (y - 12))) / 1.1) ** 2) * sua(6, 11, y) * sua(28, 20, y)
    for a0, lo in ((-14, 15), (-2, 17), (11, 14)): u = np.stack([ax - 47, y + 4.5], 1); c, s_ = math.cos(math.radians(a0)), math.sin(math.radians(a0)); a_ = u @ [c, s_]; h -= .42 * np.exp(-((u @ [-s_, c]) / .75) ** 2) * sua(0, 3, a_) * sua(lo, lo * .5, a_)
    # las cejas: un cordón de barro con las rayas del palito. Nada de pelo pintado
    dc, tc = RS._linea(ax, y, [(8.5, 17.0), (17, 20.5), (30, 20.0), (42, 14.5), (50, 8.0)]); an = np.interp(tc, [0, .25, .7, 1], [2.2, 2.9, 2.2, .9]); ce = sua(1.35, .5, dc / an) * (z > 30); ra_c = .5 + .5 * np.sin((ax * .62 + y * 1.9) * 1.55 + 1.6 * g(.16, 2, 44)); h += ce * (.95 - 1.15 * ra_c)
    # los labios: secos, con sus rayitas paradas, y dos que se abrieron
    h -= labio * (.085 * sua(.25, .95, .5 + .5 * np.sin(x * 2.9 + 2.2 * g(.13, 2, 46))) * (1 + g(.2, 2, 48)) + .10 * g(.4, 2, 47)); [h.__isub__(.75 * labio * np.exp(-((x - xx - .18 * (y + 66)) / .55) ** 2) * (y < yl + .2) * sua(-76, -69, y)) for xx in (-4.2, 7.0)]
    # por donde lloró. Lo lavó todo: sin rajas, hondo, liso. A los lados, el barrito que arrastró
    limpio, hi = np.zeros(len(S)), np.zeros(len(S))
    for s, P, w in ((1, [(25.5, -10.5), (23.5, -19), (25.5, -30), (29.5, -42), (30.5, -53), (28, -66), (27.5, -80), (23, -95), (20, -106)], 2.5), (-1, [(25.5, -10.5), (23, -20), (26.5, -33), (30.5, -45), (29.5, -58), (31.5, -71), (29, -85), (25.5, -98), (24, -108)], 2.9), (1, [(41.5, -11), (45, -21), (46.5, -33), (44, -46), (41.5, -58), (40, -66)], 1.35), (-1, [(40.5, -11.5), (43, -22), (42, -36), (43.5, -50), (40, -63), (38.5, -78), (34, -90)], 1.7), (1, [(33, -13.5), (34, -22), (32.5, -31), (30.5, -40)], 1.0), (-1, [(34, -13.5), (33, -24), (34.5, -34)], .9)):
        P = cb.curva(np.array([(s * a, b_, 0.0) for a, b_ in P]), 40); d, u = por_linea(S * [1, 1, 0], P); ww = w * (1.16 - .58 * u) * (1 + .28 * g(.11, 2, 51)) * sua(1.02, .93, u); m = sua(ww * 1.12, ww * .72, d); h = h * (1 - m) + m * (-.70 * (1 - (d / (ww + .01)) ** 2) * min(1, w / 2)); h += .26 * np.exp(-((d - ww * 1.4) / 1.0) ** 2) * sua(1, .9, u) * (1 - m); ra = ra * (1 - m); falta = falta * (1 - m); limpio = np.maximum(limpio, m); hi = np.maximum(hi, np.exp(-(d / (ww * 2.1)) ** 2) * .55)
    charco = np.exp(-(np.hypot((ax - 32) * .95, (y + 13.5) * 1.5) / 14) ** 2); charco = lim(charco * 1.25 + .35 * g(.12, 2, 52) * charco, 0, 1)      # (debajo de los ojos no se seca nunca)
    # las raicitas que le salen del pelo y se le meten en la frente y las sienes
    raiz = np.zeros(len(S))
    for s, P, w in ((1, [(70, 44), (62, 33), (60, 20), (63, 7), (59, -6), (61, -20)], 1.9), (1, [(61, 33), (54, 29), (50, 31), (44, 27)], 1.0), (1, [(38, 66), (37, 55), (41, 47), (39, 39), (34, 35)], 1.35), (-1, [(68, 48), (64, 36), (57, 27), (58, 14), (64, 3), (62, -14), (66, -30)], 2.1), (-1, [(57, 27), (49, 24), (45, 27)], .95), (-1, [(22, 72), (25, 62), (21, 54), (24, 47), (22, 41)], 1.25), (-1, [(25, 62), (32, 57), (34, 50)], .85), (1, [(8, 74), (6, 66), (9, 59), (7, 53)], 1.0), (-1, [(70, -48), (62, -58), (57, -72), (49, -82)], 1.5), (1, [(71, -40), (63, -52), (60, -66), (52, -79), (46, -84)], 1.6)):
        P = cb.curva(np.array([(s * a, b_, 0.0) for a, b_ in P]), 44); P[:, :2] += np.stack([ru(P, .14, 2, 61 + int(w * 9)), ru(P, .14, 2, 71 + int(w * 9))], 1) * 1.6; d, u = por_linea(S * [1, 1, 0], P); ww = w * (1.1 - .75 * u); m = lim(1 - (d / ww) ** 2, 0, 1); h = np.where(m > 0, np.maximum(h * .3, 0) + ww * .95 * np.sqrt(m) + .12 * ww * np.sin(u * 60 + 5 * d), h - .5 * np.exp(-((d - ww) / .7) ** 2)); raiz = np.maximum(raiz, sua(0, .25, m)); ra = np.where(m > 0, 0, np.maximum(ra, .55 * np.exp(-((d - ww) / .5) ** 2)))
    # para dónde mira cada punto, con todo eso encima
    R = (S + N0 * (h * 1.15)[:, None]).reshape(L_, L_, 3); dx = np.zeros_like(R); dy = np.zeros_like(R); dx[:, 1:-1] = R[:, 2:] - R[:, :-2]; dy[1:-1] = R[:-2] - R[2:]; N = uni(np.cross(dx, dy).reshape(-1, 3) + 1e-9); corte = (np.maximum(np.abs(dx[..., 2]), np.abs(dy[..., 2])) > 9).ravel() | ~ok; N = np.where(corte[:, None], N0, N); N = np.where((N[:, 2] < .02)[:, None], uni(N * [1, 1, 0] + v3(0, 0, .05)), N)
    Z = np.where(ok, z, np.nan).reshape(L_, L_); Zf = np.where(np.isnan(Z), np.nanmin(Z), Z); ho = lim((gaussian_filter(Zf, 5) - Zf) / 2.6, 0, 1).ravel() * .8 * (z > 60); hf = h.reshape(L_, L_); hs = lim((gaussian_filter(hf, 2.6) - hf) / 1.1, 0, 1).ravel(); cav = lim(1 - np.maximum.reduce([ra, ho, .55 * hs]), 0, 1)
    seco = lim(.60 + .16 * g(.028, 2, 81) + .10 * g(.10, 3, 82) + .16 * (dado[p1] - .5) * abierto + .10 * (dado2[p2] - .5) * abierto + .17 * np.exp(-((e1 - w1 - 1.0) / 1.6) ** 2) * o1 * abierto + .10 * sua(20, 50, y) + .08 * np.exp(-((ax - 42) / 12) ** 2 - ((y + 24) / 10) ** 2) - .17 * falta - .13 * charco - .07 * hi * (1 - limpio) - .14 * labio - .22 * ce * ra_c - .16 * sua(-88, -108, y), .12, 1); seco = np.where(limpio > 0, seco * (1 - limpio) + .0 * limpio, seco); seco = np.where(raiz > 0, seco * (1 - raiz) + .30 * raiz, seco)
    im = lambda a: a.reshape(L_, L_); return dict(nx=im(N[:, 0] * .5 + .5), ny=im(N[:, 1] * .5 + .5), hondo=im(cav), seco=im(seco), N=N, ok=ok)
# ---------------------------------------------------------------- lo que se repite: la corteza
def pn(fu, fv, s, U, V, orden=3):
    """Ruido que da la vuelta: `fu` y `fv`, cuántas veces cambia a lo ancho y a lo largo."""
    R = np.random.default_rng(s).uniform(0, 1, (fv, fu)); return map_coordinates(R, [np.mod(V, 1) * fv, np.mod(U, 1) * fu], order=orden, mode='grid-wrap')
def corteza(n=L_):
    """Corteza de raíz vieja: cordones que corren a lo largo y se montan, tajos hondos, rajitas de través y nudos que los cordones rodean. `v` a lo largo."""
    v, u = np.meshgrid((np.arange(n) + .5) / n, (np.arange(n) + .5) / n, indexing='ij'); U, V = u.copy(), v.copy(); nu = np.zeros((n, n)); d = np.random.default_rng(12)
    for cu, cv, r in ((.22, .30, .075), (.70, .62, .095), (.45, .88, .055), (.92, .12, .05)): du, dv = np.mod(u - cu + .5, 1) - .5, (np.mod(v - cv + .5, 1) - .5) * .62; q = np.hypot(du, dv) / r; U = U + np.where(q < 3, -np.sign(du) * r * .55 * np.exp(-q * q * .7) * (1 - np.exp(-(du / r * 3) ** 2)), 0); nu = np.maximum(nu, np.exp(-q ** 2 * 1.4) * (.72 + .28 * np.cos(q * 9)))
    c, f = pn(54, 9, 5, U, V), pn(120, 22, 6, U, V); fa = U * 11 + 1.9 * (pn(4, 2, 1, U, V) - .5) + .9 * (pn(8, 5, 2, U, V) - .5); f2 = U * 29 + 2.6 * (pn(6, 3, 3, U, V) - .5) + 1.0 * (pn(16, 9, 4, U, V) - .5); tri = lambda x: 1 - np.abs(2 * np.mod(x, 1) - 1); al = np.floor(fa); cor, co2 = tri(fa), tri(f2); ho = sua(.18, .75, pn(7, 3, 9, U, V)); taj = np.exp(-(cor / .16) ** 2) * (.35 + .65 * ho); ta2 = np.exp(-(co2 / .20) ** 2) * sua(.35, .8, pn(9, 4, 10, U, V))
    tr = np.exp(-(np.abs(pn(7, 15, 7, u + .02 * c, v) - .5) / .020) ** 2) * sua(.50, .66, pn(5, 4, 8, u, v)) * sua(.2, .6, cor); alt = np.mod(np.sin(np.mod(al, 11) * 57.3) * 91.7, 1); h = .50 * np.sqrt(lim(1 - (1 - cor) ** 2, 0, 1)) + .20 * alt * sua(.0, .3, cor) + .16 * np.sqrt(lim(1 - (1 - co2) ** 2, 0, 1)) + .12 * c + .06 * f - .50 * taj - .24 * ta2 - .30 * tr + .50 * nu; h = h - np.percentile(h, .3); return lim(h / np.percentile(h, 99.7), 0, 1)
# ---------------------------------------------------------------- las hojas y los brotes
def hoja_en(A, c, di, lar, an, tono, X, Y, curva=0.0, diente=0.0, rng=None):
    """Una hoja: del pezón a la punta, con su nervio, los nervios chicos y el borde mordido."""
    di = np.array(di, float) / np.hypot(*di); q = np.stack([X - c[0], Y - c[1]], -1); s = (q @ di) / lar; t = (q @ np.array([-di[1], di[0]])) - curva * lar * s * (1 - s) * 1.0; w = an * np.sin(np.pi * lim(s, 0, 1) ** .72) ** .85 * (1 + diente * .16 * np.sin(s * 42)); de = np.abs(t) / (w + 1e-6); m = (s > 0) & (s < 1) & (de < 1); ne = np.exp(-(t / 1.1) ** 2); ve = .5 + .5 * np.cos((s * 9 - np.abs(t) / an * 1.5) * 2 * np.pi); g = tono * (.80 + .18 * (1 - de) + .10 * ve - .35 * ne * 0) + .22 * ne - .10 * sua(.7, 1, de); A[m] = np.maximum(A[m] * .55, g[m]) if not m.sum() == 0 else A[m]; return A
def hojas():
    """Ocho casillas de 128 de ancho por 256 de alto: 0 a 3 brotes (una ramita que se abre, un helecho, tréboles, hierba), 4 a 7 hojas sueltas (de las que se cayeron: enteras, mordidas, secas)."""
    R = np.zeros((L_, L_)); d = np.random.default_rng(31); Y, X = np.meshgrid(np.arange(256.0), np.arange(128.0), indexing='ij')
    def tallo(A, P, w): q = np.stack([X, Y, 0 * X], -1).reshape(-1, 3); e, u = por_linea(q, np.array([(a, b, 0.0) for a, b in P])); m = e < w * (1.15 - .7 * u); A.reshape(-1)[m] = np.maximum(A.reshape(-1)[m], (.45 + .25 * np.sqrt(lim(1 - (e / w) ** 2, 0, 1)))[m])
    for k in range(8):
        A = np.zeros((256, 128))
        if k == 0:
            P = cb.curva(np.array([(62, 254, 0), (60, 200, 0), (67, 140, 0), (60, 80, 0), (66, 34, 0)], float), 24)[:, :2]; tallo(A, P, 3.2)
            for i, t in enumerate(np.linspace(.20, .97, 9)): j = int(t * 23); s = 1 if i % 2 else -1; hoja_en(A, P[j], (s * (.95 - .55 * t), -.62 - .3 * t), 58 * (1 - .50 * t) + 8, 15 * (1 - .42 * t), d.uniform(.62, .86), X, Y, s * .10)
            hoja_en(A, P[-1], (.1, -1), 32, 8, .9, X, Y)
        elif k == 1:
            P = cb.curva(np.array([(50, 254, 0), (54, 190, 0), (66, 120, 0), (82, 62, 0), (98, 38, 0)], float), 30)[:, :2]; tallo(A, P, 2.6)
            for i in range(3, 29): t = i / 29; [hoja_en(A, P[i], (s * .95, -.42), 46 * math.sin(math.pi * (.12 + .85 * t)) + 5, 4.6, d.uniform(.58, .84), X, Y, s * .14) for s in (1, -1)]
        elif k == 2:
            for (a, b), (c_, e_), r in (((64, 254), (38, 120), 27), ((64, 254), (84, 82), 30), ((64, 254), (66, 178), 20), ((64, 254), (101, 168), 18)):
                P = cb.curva(np.array([(a, b, 0), ((a + c_) / 2 + 6, (b + e_) / 2 + 8, 0), (c_, e_, 0)], float), 14)[:, :2]; tallo(A, P, 2.0); [hoja_en(A, (c_, e_), (math.cos(w), math.sin(w)), r, r * .46, d.uniform(.60, .88), X, Y) for w in (-.5 * math.pi, -.5 * math.pi + 2.09, -.5 * math.pi - 2.09)]
        elif k == 3:
            for i in range(11): x0 = 64 + d.normal(0, 9); al = d.uniform(.45, 1.0); x1 = 64 + (i - 5) * 9 + d.normal(0, 5); hoja_en(A, (x0, 255), (x1 - x0, -230 * al), np.hypot(x1 - x0, 230 * al), d.uniform(3.2, 5.4), d.uniform(.55, .9), X, Y, d.uniform(-.14, .14))
        else: lar, an, cu, di = ((212, 50, .05, 0), (206, 34, .16, 1), (196, 56, -.06, 1), (214, 25, -.20, 0))[k - 4]; tallo(A, [(64, 254), (64, 226)], 3.0); hoja_en(A, (64, 232), (.0, -1), lar, an, .70, X, Y, cu, di); m = ru(np.stack([X.ravel(), Y.ravel(), 0 * X.ravel() + k * 50], 1), .035, 3, 90 + k).reshape(A.shape); (k in (5, 6)) and A.__imul__(1 - (m > .36)); A = A * (.84 + .32 * m)
        R[(k // 4) * 256:(k // 4) * 256 + 256, (k % 4) * 128:(k % 4) * 128 + 128] = A
    return lim(gaussian_filter(np.where(R > 0, .28 + .72 * lim(R, 0, 1), 0), .55), 0, 1)
# ---------------------------------------------------------------- el pelo: raíces finas, de la raíz a la punta
def pelos():
    """Seis mechones acostados (1024 de largo, 85 de alto cada uno). Cada raicita tiene su grueso, su largo y su altura: las de más arriba, más claras. 0 y 1 tupidos, 2 y 3 con aire y raicillas que se escapan, 4 cuatro sueltas que se enrulan, 5 tres gordas que se trenzan."""
    n, A = 1024, np.zeros((L_, 1024)); d = np.random.default_rng(77); i = np.arange(n); v = (i + .5) / n; fila = np.arange(85.0)[:, None]
    for k in range(6):
        B = np.zeros((85, n)); K = ((15, 1.0), (13, .96), (9, 1.0), (8, 1.0), (4, 1.0), (3, .9))[k]; m = K[0]; L = []
        for j in range(m):
            x0 = 5 + 75 * (j + .5) / m + d.uniform(-2, 2); gr_ = d.uniform(3.4, 6.2) if k < 2 else d.uniform(2.6, 4.6) if k < 4 else d.uniform(2.4, 3.6) if k == 4 else d.uniform(7.0, 9.0); fin = d.uniform(.60, 1.0) if j % 3 else d.uniform(.9, 1.0); am = (4.0, 4.5, 7.0, 7.0, 13.0, 15.0)[k]; f1, f2 = d.uniform(1.1, 2.6), d.uniform(3.2, 6.5); fa, fb = d.uniform(0, 6.3, 2); junta = (42.5 - x0) * sua(.45, 1.0, v) * d.uniform(.25, .8)
            x = x0 + junta + am * np.sin(v * 6.28 * f1 + fa) * sua(0, .25, v) * .75 + am * .35 * np.sin(v * 6.28 * f2 + fb) * sua(.05, .4, v); x = 42.5 + 24 * np.sin(v * 6.28 * 2.6 + j * 2.094) * (1 - .55 * v) if k == 5 else x; L.append((x, gr_, fin, d.uniform(.15, .85) if k < 5 else .45 + .3 * np.cos(v * 6.28 * 2.6 + j * 2.094), f2, fb))
            for r in range((1, 1, 3, 4, 2, 5)[k]): a = d.uniform(.15, .80) * fin; l = d.uniform(.05, .16); u = lim((v - a) / l, 0, 1); s = d.choice([-1, 1]); L.append((x + s * (16 * u ** .8 + 3 * np.sin(u * 7)) * (v >= a), d.uniform(1.3, 2.1), None, d.uniform(.3, 1.0), (a, a + l), 0))      # (raicillas que se escapan)
        for x, g_, fin, alt, f2, fb in L:
            w = g_ * (1.0 - .40 * v) * sua(fin, fin - .16, v) ** .8 * (1 + .16 * np.sin(v * 50 * .6 + fb * 3)) if fin is not None else g_ * (v > f2[0]) * (v < f2[1]) * (1 - .6 * (v - f2[0]) / (f2[1] - f2[0])); t = (fila - x[None]) / np.maximum(w, .01)[None]; de = np.abs(t); q = np.sqrt(lim(1 - de * de, 0, 1)); fib = .06 * np.sin(t * 7 + v[None] * 120 + 3 * np.sin(v[None] * 31)); g = .24 + .52 * np.asarray(alt) + .26 * q + fib; M = (de < 1) & (w[None] > .5); B = np.where(M & (g > B), g, B)
        A[k * 85:k * 85 + 85] = B
    return lim(gaussian_filter(A, .5), 0, 1)
def todo():
    c = cara(); at = np.zeros((1024, 2048)); [at.__setitem__((slice(0, 512), slice(k * 512, k * 512 + 512)), c[n]) for k, n in enumerate(('nx', 'ny', 'hondo', 'seco'))]; at[512:, :512] = corteza(); at[512:, 512:1024] = hojas(); at[512:, 1024:] = pelos(); return c, at
def guarda(at):
    im = Image.fromarray(np.round(at * 255).astype(np.uint8)).convert('RGB'); D = cb.REPO + '/juego/acto1/ui'; im.save(D + '/madre_barro.webp', quality=78, method=6); im.resize((1024, 512), Image.BOX).save(D + '/madre_barro_m.webp', quality=80, method=6); print({f: os.path.getsize(f'{D}/{f}') // 1024 for f in ('madre_barro.webp', 'madre_barro_m.webp')}, 'KB')
def tinte(s):
    """Del empapado al seco: los mismos tonos que barro_vivo_glsl.ts (acá, para verlo en el taller)."""
    K = np.array([(.105, .066, .044), (.190, .132, .093), (.300, .240, .186), (.430, .368, .296), (.52, .455, .375)]); return np.stack([np.interp(s, [0, .25, .5, .78, 1], K[:, i]) for i in range(3)], -1)
def ver(c, at):
    N = c['N']; l1, l2 = uni(v3(-.72, .48, .55)), uni(v3(.8, .1, .35)); ho = c['hondo'].ravel(); k = tinte(c['seco'].ravel()); mo = sua(.35, .05, c['seco'].ravel()); H = uni(l1 + v3(0, 0, 1)); es = np.maximum(N @ H, 0) ** 40 * mo * .9; col = k * ho[:, None] * (np.maximum(N @ l1, 0)[:, None] * [2.3, 2.0, 1.6] + np.maximum(N @ l2, 0)[:, None] * [.22, .36, .42] + .16) + es[:, None]; col = np.where(c['ok'][:, None], col, .01); im = (lim(col, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8).reshape(L_, L_, 3)
    A = Image.fromarray(im).resize((int(512 * 160 / 210 * 1.12), int(512 * 1.12)), Image.LANCZOS); B = Image.fromarray((lim(at[512:], 0, 1) * 255).astype(np.uint8)).convert('RGB').resize((900, 225), Image.LANCZOS); Q = Image.new('RGB', (900, A.height + 225)); Q.paste(A, (0, 0)); z = Image.fromarray(im).crop((180, 60, 500, 420)).resize((460, 573), Image.LANCZOS); Q.paste(z, (A.width + 2, 0)); Q.paste(B, (0, A.height)); Q.save(cb.TMP + '/madre_piel.png')
if __name__ == '__main__':
    c, at = todo(); guarda(at); 'ver' in sys.argv and ver(c, at)
