"""El pelo, la barba, las cejas y las pestañas de la gente que se ve de cerca (1 ene 2027): mechón por mechón, cada uno con su raíz en la piel, su caída, su punta, su tono y sus canas. Nada de masas lisas.

    B = PE.mechones(p, q, 'barba', raiz=lambda P, N: ..., largo=lambda P: ..., ancho=6, col=(oscuro, base, claro), sep=5, cae=.4)

`q`: los rasgos que da gente_rostro.cara. Todo en milímetros de la cabeza (x a su izquierda, y arriba, z adelante). En el nivel de jugar va un tercio de los mechones, algo más anchos; de cerca se les suman los demás, y el liviano lleva unos pocos, gordos."""
import math, numpy as np
from scipy.spatial import cKDTree
import comun_cuerpos as C, gente as G
from comun_cuerpos import u_, sm, mez, rn
c3 = n3 = lambda *a: np.array(a, float)
class Mata(G.Pieza):
    """Mechones sueltos: no pasan por el que junta triángulos. `poca` es lo del nivel de jugar y `mucha` lo de cerca."""
    poca = mucha = None
    def cuaja(s): s.j = s.poca; s.poca = s.mucha = None; return s
    def de_cerca(s): return None if s.nivel == 1 else s.mucha
def al_mundo(q, P): P = np.asarray(P, float); return q['h']((0, 0, 0)) + (P / 1000 * q['k']) @ q['R'].T
def lejos_de(q, P, debajo=None):
    """A cuántos milímetros queda cada punto de la piel (o de la ropa: `debajo`, un campo en metros del mundo)."""
    X = al_mundo(q, P); d = q['campo'](X); d = d if debajo is None else np.minimum(d, debajo(X)); return d / q['k'] * 1000
def campo(q):
    """La piel de la cabeza, como la pide `comun_cuerpos.pega`."""
    def f(P): P = np.asarray(P, float).reshape(-1, 3); E = np.eye(3) * .002; return q['campo'](P), u_(np.stack([q['campo'](P + E[j]) - q['campo'](P - E[j]) for j in range(3)], 1))
    return f
def hacia_fuera(q, P, debajo=None, e=1.3): E = np.eye(3) * e; return u_(np.stack([lejos_de(q, P + E[j], debajo) - lejos_de(q, P - E[j], debajo) for j in range(3)], 1))
def siembra(P, w, sep, dado=1, tope=4000):
    """Raíces repartidas sin encimarse: a `sep` mm unas de otras, más ralas donde `w` es chico."""
    r = np.random.default_rng(dado); I = np.nonzero(w > .02)[0]; I = r.permutation(I[r.random(len(I)) < np.clip(w[I], 0, 1)]); S, O = {}, []
    for i in I:
        a = P[i]; s = sep * (1.55 - .55 * min(1.0, w[i])); c = tuple(np.floor(a / sep).astype(int)); ok = True
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    for b in S.get((c[0] + dx, c[1] + dy, c[2] + dz), ()):
                        if (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < s * s: ok = False; break
                    if not ok: break
                if not ok: break
            if not ok: break
        if ok: S.setdefault(c, []).append(a); O.append(i)
        if len(O) >= tope: break
    return np.array(O, int)
def crece(q, P0, D0, L, n=6, cae=.35, pega=1.4, aire=0.0, hacia=None, debajo=None, baja=None):
    """Cada mechón desde su raíz: sale hacia `D0`, lo tira su peso (`cae`, o `hacia(P, t)`) y nunca entra en la piel. `aire`: cuánto se separa hacia la punta."""
    m = len(P0); Q, O = np.zeros((m, n, 3)), np.zeros((m, n, 3)); N = hacia_fuera(q, P0, debajo); Q[:, 0] = P0 - N * 1.1; O[:, 0] = N; d = u_(D0); h = (np.broadcast_to(L, (m,)) / (n - 1))[:, None]; ca = np.broadcast_to(cae, (m,))[:, None]; ai = np.broadcast_to(aire, (m,)); ab = q['R'].T @ n3(0, -1, 0) if baja is None else n3(*baja)
    for i in range(1, n):
        t = i / (n - 1); g = np.broadcast_to(ab, (m, 3)) if hacia is None else hacia(Q[:, i - 1], t); k = np.clip(ca * (.6 + .8 * t), 0, .95); d = u_(d * (1 - k) + g * k); X = Q[:, i - 1] + d * h
        for _ in range(2): s = lejos_de(q, X, debajo); N = hacia_fuera(q, X, debajo); X = X + N * np.maximum(0, pega + ai * t - s)[:, None]
        d = u_(X - Q[:, i - 1]); Q[:, i] = Q[:, i - 1] + d * h; O[:, i] = N
    return Q, O
def peina(Q, O, cada=5, junta=.55, rizo=0.0, vueltas=1.5, revuelto=.8, dado=1):
    """Los mechones vecinos se buscan hacia la punta (`junta`), se ondulan (`rizo`, mm) y ninguno cae igual (`revuelto`, mm)."""
    m, n = Q.shape[:2]; r = np.random.default_rng(dado + 5); t = np.linspace(0, 1, n); gi = r.permutation(m)[:max(1, m // max(1, cada))]; j = gi[cKDTree(Q[gi, 0]).query(Q[:, 0])[1]]; c = (junta * t ** 1.5)[None, :, None]; Q = Q * (1 - c) + Q[j] * c; T = u_(np.gradient(Q, axis=1)); S = u_(np.cross(T, O)); F = np.cross(S, T)
    f = r.random(m)[:, None] * 6.283 + (j[:, None] * 1.7); v = vueltas * r.uniform(.75, 1.25, m)[:, None]; a = rizo * (t ** .8)[None] * r.uniform(.6, 1.3, m)[:, None]; Q = Q + S * (a * np.sin(f + 6.283 * v * t[None]))[..., None] + F * (.8 * a * np.maximum(-.3, np.cos(f + 6.283 * v * t[None])))[..., None]; z = r.normal(0, revuelto, (m, 3)); return Q + z[:, None] * (t ** 1.3)[None, :, None]
PERFIL = lambda t: np.interp(t, [0, .12, .45, .8, 1], [.66, .94, 1.0, .84, .4])
def cinta(Q, O, w, gira, redondo=.30, perfil=PERFIL):
    """Cada mechón, una tirita que se afina: puntos, normales (redondeadas), triángulos, por dónde va, de qué mechón es y de qué lado."""
    m, n = Q.shape[:2]; t = np.linspace(0, 1, n); T = u_(np.gradient(Q, axis=1)); O_ = u_(O + np.array([0, 0, .85]) * sm(-.55, .15, O[..., 2:3])); S = u_(np.cross(T, O_)); F = np.cross(S, T); c, s = np.cos(gira)[:, None, None], np.sin(gira)[:, None, None]; S, F = S * c + F * s, F * c - S * s; a = (np.asarray(w)[:, None] * perfil(t)[None] * .5)[..., None]; A, B = Q - S * a, Q + S * a; FN = u_(O * .55 + F * .22 + np.array([0, .10, .48]) * sm(-.45, .25, O[..., 2:3])); NA, NB = u_(FN - S * redondo), u_(FN + S * redondo); k = 2 * (n - 1) + 1
    V = np.empty((m, k, 3)); N = np.empty((m, k, 3)); V[:, 0:-1:2], V[:, 1:-1:2], V[:, -1] = A[:, :-1], B[:, :-1], Q[:, -1]; N[:, 0:-1:2], N[:, 1:-1:2], N[:, -1] = NA[:, :-1], NB[:, :-1], FN[:, -1]; X = [z for i in range(n - 2) for z in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))] + [(2 * (n - 2), 2 * (n - 2) + 1, k - 1)]; X = (np.array(X)[None] + (np.arange(m) * k)[:, None, None]).reshape(-1, 3); tt = np.r_[np.repeat(t[:-1], 2), 1.0]; la = np.r_[np.tile([-1.0, 1.0], n - 1), 0.0]
    return V.reshape(-1, 3), N.reshape(-1, 3), X.astype(np.int32), np.tile(tt, m), np.repeat(np.arange(m), k), np.tile(la, m)
def otra(Q, n):
    """El mismo mechón con menos puntos."""
    t = np.linspace(0, 1, Q.shape[1]); u = np.linspace(0, 1, n); return np.stack([np.stack([np.interp(u, t, q[:, e]) for e in range(3)], 1) for q in Q]) if len(Q) else np.zeros((0, n, 3))
def pone(p, q, nombre, capas, pesos, M=(.55, 0, .14, 0), piso=.62, nivel=0, parte=1):
    """`capas`: {'mucha': (V mm, N, T, K), 'poca': ...}. Arma la pieza y la suma."""
    def j(c): V, N, T, K, A, I, W = c; return (al_mundo(q, V), N @ q['R'].T, T, np.full(len(T), parte * 1000), np.clip(K, 0, 1), np.tile(np.asarray(M, float), (len(V), 1)), np.asarray(A, float), I, W, np.ones(len(V)))
    P = {k: j(c + pesos(c)) for k, c in capas.items()}; a = P['poca']; V, N, T = a[:3]; m = Mata(nombre, V, N, T, a[4], M, (a[7], a[8]), parte, 0, 1.0, 9999, None, .01, 1.0, 60.0); m.T = G.derecho(V, N, T); m.poca = (V, N, m.T) + a[3:]; b = P.get('mucha'); m.mucha = None if b is None else (b[0], b[1], G.derecho(b[0], b[1], b[2])) + b[3:]; m.nivel, m.piso = nivel, piso; A_, B_ = a[6], None if b is None else b[6]
    def luego(m):
        j = list(m.j); j[6] = np.minimum(1, A_ * (.55 + .45 * j[6])); m.j = tuple(j)
        if getattr(m, 'jf', None) is not None: j = list(m.jf); j[6] = np.minimum(1, B_ * (.55 + .45 * j[6])); m.jf = tuple(j)
    m.luego = luego; p.L.append(m); return m
def tinta(t, tono, lado, col, cana=None, blanco=c3(.70, .68, .64), raiz=.42):
    """El color a lo largo: la raíz honda, la punta clara, cada mechón con el suyo, y un borde más oscuro que el otro para que se separe del vecino."""
    os_, ba, cl = (np.asarray(x, float) for x in col); K = mez(os_, ba, sm(-.45, raiz, t)); K = mez(K, cl, np.clip(.52 * sm(.20, 1.0, t) + .26 * tono, 0, 1)); K = K if cana is None else mez(K, mez(blanco * .62, blanco, sm(0, .5, t)), np.clip(cana, 0, 1)); return K * (1 + .11 * tono)[:, None] * np.where(lado < 0, .88, 1.0)[:, None]
W0_ = lambda q, I: q['W'][I]
def mechones(p, q, nombre, raiz, largo, ancho, col, sep=5.0, dado=1, sentido=None, n=6, cae=.35, pega=1.4, aire=3.0, rizo=0.0, vueltas=1.5, junta=.55, cada=5, hacia=None, debajo=None, pesos=None, canas=None, blanco=c3(.70, .68, .64), piso=.66, poca=(.34, 1.25, 5), lejos=(.16, 2.4, 3), revuelto=.9, gira=.16, M=(.55, 0, .14, 0), adentro=.15, baja=None, tope=4000, perfil=PERFIL, tira=None, sombra=.72, alma=None):
    """Una mata entera. `raiz(P, N)`: dónde nace (0 a 1). `largo(P)` y `ancho`: mm. `sentido(P, N)`: hacia dónde sale. `canas(P)`: qué parte es blanca. `adentro`: cuántos van debajo, más oscuros y anchos (es lo hondo que se ve entre mechón y mechón). `alma`: (cuántos mechones la sostienen, su grueso en mm, triángulos): un bulto oscuro por dentro, para que entre mechón y mechón haya pelo y no cuello. Da las líneas."""
    r = np.random.default_rng(dado); P, N = q['P'], q['N']; I = siembra(P, np.clip(raiz(P, N), 0, 1), sep, dado, tope); P0, N0 = P[I], N[I]; m = len(I); L = largo(P0) * r.uniform(.82, 1.14, m); D = (N0 * .9 + [0, -.4, 0]) if sentido is None else sentido(P0, N0); D = u_(u_(D) + r.normal(0, .14, (m, 3))); hon = r.random(m) < adentro; Q, O = crece(q, P0, D, L * np.where(hon, .86, 1), n, cae, pega, np.where(hon, .25, 1.0) * aire * r.uniform(.5, 1.5, m), hacia, debajo, baja); Q = peina(Q, O, cada, junta, rizo, vueltas, revuelto, dado)
    if tira is not None: Q = tira(Q, P0)
    w = np.broadcast_to(np.asarray(ancho(P0) if callable(ancho) else ancho, float), (m,)) * r.uniform(.75, 1.25, m) * np.where(hon, 1.45, 1.0); tono = r.normal(0, .55, m).clip(-1, 1) - .9 * hon; ca = np.zeros(m) if canas is None else (r.random(m) < np.clip(canas(P0), 0, 1)).astype(float); gi = r.normal(0, gira, m); W0 = q['W'][I]
    def capa(k, g, nn):
        V, NN, T, t, i, la = cinta(otra(Q[k], nn) if nn != n else Q[k], otra(O[k], nn) if nn != n else O[k], w[k] * g, gi[k], perfil=perfil); K = tinta(t, tono[k][i], la, col, ca[k][i] * .92, blanco); K = np.where(hon[k][i][:, None], K * .72, K); return (V, NN, T, K, sombra * np.interp(t, [0, .35, 1], [.45, .80, 1.0]) * np.where(hon[k][i], .8, 1)), t, k[i]
    if alma is not None:
        gu = [int(np.argmin(P0[:, 1]))]; dd = np.linalg.norm(P0 - P0[gu[0]], axis=1)
        for _ in range(min(m, alma[0]) - 1): gu.append(int(np.argmax(dd))); dd = np.minimum(dd, np.linalg.norm(P0 - P0[gu[-1]], axis=1))
        k = C.Carne(p.c.esq, p.c.base, p.c.e); kk = q['k'] / 1000; [k.tubo(al_mundo(q, Q[i] - O[i] * alma[1] * .35), np.interp(np.linspace(0, 1, n), [0, .3, .7, 1], [.75, 1.0, .85, .30]) * alma[1] * kk, k=.0065) for i in gu]; Va, Na, Ta, _ = k.malla(.0038); Pa = q['ma'](Va); j = cKDTree(Q.reshape(-1, 3)).query(Pa)[1]; ia, ta = j // n, (j % n) / (n - 1.0); Wa = W0_(q, I)[ia] if pesos is None else pesos(Pa, ta, q['W'][I][ia], P0[ia]); Wa = np.pad(Wa, ((0, 0), (0, max(0, p.nb - Wa.shape[1])))); h_ = .5 + .5 * rn(Pa * [1, .22, 1], .28, 900 + dado, 2); os_, ba, cl = (np.asarray(x, float) for x in col); Ka = mez(mez(os_ * .8, ba * .85, .25 + .55 * h_ * sm(0, .5, ta)), cl * .8, .30 * h_ * sm(.4, 1, ta))
        z_ = p.mete(nombre + '_alma', Va, Na, Ta, Ka, M, Wa, alma[2], 1, 0, None, .016, .36, piso=.25); z_.luego = lambda m: setattr(m, 'j', m.j[:6] + (np.minimum(1, m.j[6] * sombra * .80),) + m.j[7:])
    tab = {}; o = r.permutation(m); k0 = max(6, int(m * poca[0])); k1 = max(5, int(m * lejos[0]))
    def pe(c):
        V, t, i = tab[id(c[0])]; W = W0[i] if pesos is None else pesos(V, t, W0[i], P0[i]); W = np.pad(W, ((0, 0), (0, max(0, p.nb - W.shape[1])))); return C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(W.shape[1]))
    def hace(k, g, nn): c, t, i = capa(k, g, nn); tab[id(c[0])] = (c[0], t, i); return c
    a = hace(np.sort(o[:k0]), poca[1], min(n, poca[2])); b = hace(np.sort(o[k0:]), 1.0, max(3, n - 1)); d = hace(np.sort(o[:k1]), lejos[1], min(n, lejos[2])); pone(p, q, nombre, dict(poca=a), pe, M, piso); pone(p, q, nombre + '_cerca', dict(poca=b, mucha=b), pe, M, piso, 2); pone(p, q, nombre + '_lejos', dict(poca=d), pe, M, piso, 1); G.dice(f"{nombre}: {m} mechones, {len(a[2])} + {len(b[2])} de cerca y {len(d[2])} de lejos"); return Q, O, P0
def apoya(q, P, debajo=None, veces=4):
    """Los puntos, llevados hasta la piel."""
    for _ in range(veces): P = P - hacia_fuera(q, P, debajo) * lejos_de(q, P, debajo)[:, None]
    return P
def cejas(p, q, col, g=1.0, alza=0.0, ceno=0.0, largo=1.0, claro=None, arco=1.0, cae=0.0, densa=.85, n=13, filas=3, dado=11, canas=0.0):
    """Pelo por pelo encima de la sombra pintada: lo de adentro sube, lo de afuera se acuesta."""
    import gente_rostro as RS
    X, Y, A = RS.linea_ceja(g, alza, ceno, arco, cae); r = np.random.default_rng(dado); P, D, L, W = [], [], [], []
    for s in (1, -1):
        for f in range(filas):
            for i in range(n): x = np.interp((i + .33 * f) / n, [0, 1], [7.5, 54.0]) + r.normal(0, .7); a = np.interp(x, X, A); y = np.interp(x, X, Y) + (f / max(1, filas - 1) - .5) * 1.5 * a + r.normal(0, .12 * a) + s * q['asim'][0] * .9; t = np.interp(x, [6, 15, 32, 55], [1.20, .70, .18, -.42]) + r.normal(0, .13); P.append((s * x, y, float(q['Zx'](s * x, y)[0]) + 3.5)); D.append((s * math.cos(t), math.sin(t), .10 - .35 * x / 55)); L.append(r.uniform(6.2, 9.0) * largo * np.interp(x, [8, 20, 55], [.85, 1.05, .8])); W.append(r.uniform(1.6, 2.5) * (.7 + .3 * g))
    P = apoya(q, np.array(P)); D, L, W = u_(np.array(D)), np.array(L), np.array(W); m = len(P); Q, O = crece(q, P, D, L, 4, .06, .5, .9 * largo ** 2); ba = np.asarray(col, float); cl = np.clip(ba * 1.9 + .03, 0, 1) if claro is None else np.asarray(claro, float); to = r.normal(0, .5, m).clip(-1, 1); H = C.uno(1, p.esq.i['Head']); ca = (r.random(m) < canas).astype(float)
    def capa(k, f, nn): V, N, T, t, i, la = cinta(otra(Q[k], nn), otra(O[k], nn), W[k] * f, 0 * W[k], .35); K = mez(ba * .85, ba * 1.15, sm(0, .6, t)); K = mez(K, cl, np.clip(.45 * sm(.3, 1, t) + .30 * to[k][i], 0, .8)); K = mez(K, c3(.66, .64, .60), ca[k][i] * .8); return V, N, T, K, np.full(len(V), .55)
    pe = lambda c: (np.repeat(H[0], len(c[0]), 0), np.repeat(H[1], len(c[0]), 0)); k = np.arange(m) % n % 3 != 1; pone(p, q, 'cejas', dict(poca=capa(np.nonzero(k)[0], 1.15, 3)), pe, (.66, 0, .05, 0), .82); x = capa(np.nonzero(~k)[0], 1.1, 3); pone(p, q, 'cejas_cerca', dict(poca=x, mucha=x), pe, (.66, 0, .05, 0), .82, 2)
def pestanas(p, q, largo=1.0, col=c3(.055, .040, .040), n=11):
    """Las de arriba: una tirita que sale del canto del párpado, se curva y se alarga hacia afuera. Va con él."""
    Q = q['Q']; r = q['ojos']['globo'] + 1.5; x = np.linspace(Q[14] + 1.0, q['ojos']['fuera'] + .6, n); u = np.linspace(0, 1, n); y = Q[9] + np.sqrt(np.maximum(0, Q[10] ** 2 - (x - Q[8]) ** 2)) - .1; z = np.sqrt(np.maximum(20.0, r * r - x * x - y * y)); B = np.stack([x + 32.5, y - 4, z + 65.2], 1); d = u_(np.stack([.10 + .75 * u, .50 + 0 * u, .95 - .35 * u], 1)); l = largo * np.interp(u, [0, .25, .75, 1], [.8, 2.4, 4.2, 3.6])
    for s, a in ((1, 'l'), (-1, 'r')):
        E = B + [0, s * Q[53], 0]; V = np.concatenate([E - d * .4, E + d * l[:, None] + [0, .5, 0] * l[:, None] * .35]) * [s, 1, 1]; T = np.array([t for i in range(n - 1) for t in ((i, i + 1, n + i + 1), (i, n + i + 1, n + i))], np.int32); V = al_mundo(q, V); N = np.tile(q['R'] @ u_(n3(0, .45, 1)), (len(V), 1)); p.mete(f'pestanas_{a}', V, N, G.derecho(V, N, T), np.asarray(col, float), (.7, 0, 0, 0), f'parpado_{a}', 9999, 1, piso=.9, liviana=1.0, nivel=0)
def trenza(p, q, nombre, L, r, col, vueltas=7.0, pesos=None, dado=1, pelo=5, puntas=26.0, canas=0.0, blanco=c3(.70, .68, .64), piso=.60, M=(.55, 0, .14, 0), atado=None, lados=6, abre=.50, cruza=.80):
    """Una trenza de tres cabos hechos de hebras: `L` por dónde baja (en el mundo), `r` gruesos (m). Da el final y hacia dónde va."""
    P = C.curva(np.asarray(L, float), 46); u = np.linspace(0, 1, 46); d = u_(np.gradient(P, axis=0)); f = q['R'][:, 2]; X = u_(np.cross(d, np.broadcast_to(f, d.shape))); Z = np.cross(X, d); r = np.interp(u, np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)); R = np.random.default_rng(dado); V, N, T, K, m, TT = [], [], [], [], 0, []; os_, ba, cl = (np.asarray(x, float) for x in col)
    for c in range(3):
        a = u * vueltas * 2 * math.pi / 1.5 + c * 2 * math.pi / 3; E = P + X * (r * cruza * np.sin(a))[:, None] + Z * (r * .40 * np.sin(2 * a))[:, None]; g = r * abre; e = u_(np.gradient(E, axis=0)); A = u_(np.cross(e, Z)); B = np.cross(e, A); n = len(E); to = R.normal(0, .4, lados); co = R.random(lados) < canas
        for j in range(n):
            for i in range(lados): b = 2 * math.pi * i / lados; o = A[j] * math.cos(b) * 1.05 + B[j] * math.sin(b) * .82; V.append(E[j] + o * g[j]); N.append(u_(o)); h = .5 + .5 * math.cos(b * 2 + 5 * u[j] + c); q_ = mez(mez(ba, cl, np.float64(np.clip(.25 + .45 * h + .4 * to[i], 0, 1))), c3(*blanco), np.float64(.85 * co[i])); K.append(q_ * (.52 + .48 * np.clip(.5 + .5 * (o @ Z[j]) + .5 * abs(math.cos(a[j])), 0, 1))); TT.append(u[j])
        T += [t for j in range(n - 1) for i in range(lados) for t in ((m + j * lados + i, m + j * lados + (i + 1) % lados, m + (j + 1) * lados + i), (m + j * lados + (i + 1) % lados, m + (j + 1) * lados + (i + 1) % lados, m + (j + 1) * lados + i))]; m += n * lados
    V, N, T = np.array(V), np.array(N), np.array(T, np.int32); return V, N, G.derecho(V, N, T), np.clip(np.array(K), 0, 1), np.array(TT), P[-1], d[-1]
def cuelga_trenza(p, q, clave, L, r, col, vueltas=6.0, huesos=2, meta=310, fina=1.7, dado=1, canas=0.0, punta=.055, desde=.0, liviana=.34, **k):
    """La trenza con su cadena de huesos (`pelo_<clave>_1..`): cuelga de la cabeza y se mueve con ella. Da el final, hacia dónde va y el último hueso (para su anillo o su cinta)."""
    V, N, T, K, t, fin, dd = trenza(p, q, clave, L, r, col, vueltas, dado=dado, canas=canas, **k); P = C.curva(np.asarray(L, float), 46); no = [P[min(45, int(round((desde + (1 - desde) * j / huesos) * 45)))] for j in range(huesos)] + [fin + dd * .05]; hs = p.esq.cadena(f'pelo_{clave}', 'Head', np.array(no)); u = np.clip((t - desde) / (1 - desde), 0, 1); w = [np.clip(1 - np.abs(u * huesos - j - .5), 0, 1) for j in range(huesos)]; w[0] = np.where(u * huesos < .5, 1, w[0]); w[-1] = np.where(u * huesos > huesos - .5, 1, w[-1]); a = sm(0, .14, u); W = p.tabla(len(V), Head=1 - a)
    for h, x in zip(hs, w): W[:, h] += x * a
    z = p.mete(f'trenza_{clave}', V, N, T, K, (.55, 0, .14, 0), W, meta, 1, 0, None, .016, liviana, piso=.45); z.fina = fina; m = 9; g = np.random.default_rng(dado + 40); f, d0 = q['ma'](fin[None])[0], u_(dd @ q['R']); R0 = np.atleast_1d(r)[-1] / q['k'] * 1000; lat = u_(np.cross(d0, [0, 0, 1.0])); fre = np.cross(lat, d0); an = g.random(m) * 6.283; o = lat * np.cos(an)[:, None] + fre * np.sin(an)[:, None]; tt = np.linspace(0, 1, 5); Q = f + o[:, None] * (R0 * np.interp(tt, [0, .35, 1], [.45, .95, .25]))[None, :, None] + d0 * (tt[None] * punta / q['k'] * 1000 * g.uniform(.75, 1.15, m)[:, None])[..., None]; O = np.broadcast_to(u_(o + fre * .8)[:, None], Q.shape).copy()
    Vc, Nc, Tc, tc, i, la = cinta(Q, O, g.uniform(5.0, 7.5, m), 0 * an); Kc = tinta(tc, g.normal(0, .4, m)[i], la, col); I, Wx = C.uno(len(Vc), hs[-1]); pone(p, q, f'punta_{clave}', dict(poca=(Vc, Nc, Tc, Kc, np.interp(tc, [0, 1], [.5, .8]))), lambda c: (I, Wx), piso=.6); return fin, dd, f'pelo_{clave}_{huesos}'
