"""El pelo de la gente del norte, hebra por hebra (2 ene 2027). Las raíces, la caída y la punta son las de gente_pelo.py; lo que cambia es la materia: mechones más angostos y muchos más, del mismo tono que el de al lado, y de cerca la tarjeta
abre cada uno en tres hebras (norte_cerca_glsl.ts), cada una con su largo, su claro y su cana. Antes cada mechón era una tira ancha de un color, y las canas, tiras blancas enteras: alguien que no sabía nada dijo «papel rasgado» y «madera tallada».

    with NP.finas(): CAB.orm(p, ropa)            dentro de esto, `gente_pelo.mechones` es el de acá (gente_cabezas.py lo pide con `@de_hebras`)
    NP.fleco_piel(p, q, 'ruedo', P, F, R, ...)   una tira de piel larga parada sobre un borde: la de una capucha

Cada punto lleva escondido de qué lado de su mechón está (`mat.y`, hasta 0,20), qué tan llena de canas es su zona (`mat.z`, de 0,14 a 0,19), a qué altura del mechón va (`mat.w`, hasta 0,05) y cuál es (la zona, de 32 a 189; 31 es el bulto de abajo). Lo reconoce por la parte 12, como el pelo largo del berserker.
En el pueblo `punto_glsl.ts` borra esos números antes de que la luz los lea."""
import math, numpy as np
from contextlib import contextmanager
from scipy.spatial import cKDTree
import comun_cuerpos as C, gente as G, gente_pelo as PE
from comun_cuerpos import u_, sm, mez, rn
c3 = n3 = lambda *a: np.array(a, float)
PELO = 12; M0 = (.60, 0, .14, 0)
PERFIL = lambda t: np.interp(t, [0, .10, .45, .8, 1], [.72, .95, 1.0, .82, .46])
def orden(col): return tuple(sorted((np.asarray(x, float) for x in col), key=lambda x: float(x.sum())))      # (la gente trae sus tonos como la ropa: medio, claro, hondo. Leídos como venían, las puntas salían negras)
def capa(Q, O, w, gi, tono, ca, hon, ids, col, blanco, g=1.0, nn=None, sombra=1.0, perfil=PERFIL):
    """Los mechones, en tiras que se afinan, con lo que lee la tarjeta: (V, N, T, K, A, M, Z), por dónde va y de qué mechón es."""
    nn = nn or Q.shape[1]; q, o = (Q, O) if nn == Q.shape[1] else (PE.otra(Q, nn), PE.otra(O, nn)); V, N, T, t, i, la = PE.cinta(q, o, w * g, gi, redondo=.12, perfil=perfil); os_, ba, cl = (np.asarray(x, float) for x in col)
    K = mez(os_, ba, sm(-.45, .42, t)); K = mez(K, cl, np.clip(.48 * sm(.20, 1.0, t) + .18 * tono[i], 0, 1)) * (1 + .07 * tono[i])[:, None]; K = mez(K, mez(blanco * .66, blanco, sm(0, .5, t)), .60 * ca[i]); K = np.where(hon[i][:, None], K * .70, K)
    return (V, N, T, K, sombra * np.interp(t, [0, .35, 1], [.52, .84, 1.0]) * np.where(hon[i], .8, 1), np.stack([.60 + 0 * t, .2 * (.5 + .5 * la), .14 + .05 * ca[i], .05 * np.clip(t, 0, 1)], 1), 32 + (ids[i] * 37) % 158), t, i
def pone(p, q, nombre, capas, pesos, piso=.66, nivel=0, parte=PELO, grupo=0, rot=None):
    """Como el de gente_pelo.py, con la materia y la zona punto por punto."""
    Zs = {}
    def j(c): V, N, T, K, A, M, Z = c; I, W = pesos(c); Zs[len(V)] = Z.astype(int); return (PE.al_mundo(q, V), N @ q['R'].T, T, np.full(len(T), parte * 1000 + grupo), np.clip(K, 0, 1), np.asarray(M, float), np.asarray(A, float), I, W, np.ones(len(V)))
    P = {k: j(c) for k, c in capas.items()}; a = P['poca']; V, N, T = a[:3]; m = PE.Mata(nombre, V, N, T, a[4], M0, (a[7], a[8]), parte, grupo, 1.0, 9999, None, .01, 1.0, 60.0); m.T = G.derecho(V, N, T); m.poca = (V, N, m.T) + a[3:]; b = P.get('mucha'); m.mucha = None if b is None else (b[0], b[1], G.derecho(b[0], b[1], b[2])) + b[3:]; m.nivel, m.piso = nivel, piso; A_, B_ = a[6], None if b is None else b[6]; m.zona = lambda v, n_, k_: Zs[len(v)]
    def luego(m):
        j = list(m.j); j[6] = np.minimum(1, A_ * (.55 + .45 * j[6])); m.j = tuple(j)
        if getattr(m, 'jf', None) is not None: j = list(m.jf); j[6] = np.minimum(1, B_ * (.55 + .45 * j[6])); m.jf = tuple(j)
    m.luego = luego; p.L.append(m); return m
def mechones(p, q, nombre, raiz, largo, ancho, col, sep=5.0, dado=1, sentido=None, n=6, cae=.35, pega=1.4, aire=3.0, rizo=0.0, vueltas=1.5, junta=.55, cada=5, hacia=None, debajo=None, pesos=None, canas=None, blanco=c3(.70, .68, .64), piso=.66, poca=(.34, 1.25, 5), lejos=(.16, 2.4, 3), revuelto=.9, gira=.16, M=None, adentro=.15, baja=None, tope=4000, perfil=None, tira=None, sombra=.72, alma=None, fino=.70, mas=.86):
    """Los mismos pedidos que `gente_pelo.mechones`. `fino`: cuánto del ancho de antes; `mas`: cuánto de la separación."""
    r = np.random.default_rng(dado); P, N = q['P'], q['N']; I = PE.siembra(P, np.clip(raiz(P, N), 0, 1), sep * mas, dado, int(tope / mas ** 2)); P0, N0 = P[I], N[I]; m = len(I); L = largo(P0) * r.uniform(.74, 1.18, m); D = (N0 * .9 + [0, -.4, 0]) if sentido is None else sentido(P0, N0); D = u_(u_(D) + r.normal(0, .17, (m, 3))); hon = r.random(m) < adentro
    Q, O = PE.crece(q, P0, D, L * np.where(hon, .86, 1), n, cae, pega, np.where(hon, .25, 1.0) * aire * r.uniform(.4, 1.6, m), hacia, debajo, baja); Q = PE.peina(Q, O, cada, junta * .46, rizo * 1.1, vueltas, revuelto * 1.9, dado); Q = Q if tira is None else tira(Q, P0)
    lo = (r.random(m) < .10) & ~hon; Q = Q + O * (lo * r.uniform(2.0, 7.0, m))[:, None, None] * (np.linspace(0, 1, n) ** 1.6)[None, :, None]      # (uno de cada diez se escapa: sin eso la orilla queda cortada a cuchillo y la barba parece tallada)
    w = np.broadcast_to(np.asarray(ancho(P0) if callable(ancho) else ancho, float), (m,)) * fino * r.uniform(.70, 1.30, m) * np.where(hon, 1.5, 1.0); tono = r.normal(0, .42, m).clip(-1, 1) - .7 * hon; ca = np.zeros(m) if canas is None else np.clip(canas(P0), 0, 1); gi = r.normal(0, gira * .8, m); W0 = q['W'][I]; col = orden(col); pf = perfil or PERFIL
    if alma is not None:
        gu = [int(np.argmin(P0[:, 1]))]; dd = np.linalg.norm(P0 - P0[gu[0]], axis=1)
        for _ in range(min(m, alma[0]) - 1): gu.append(int(np.argmax(dd))); dd = np.minimum(dd, np.linalg.norm(P0 - P0[gu[-1]], axis=1))
        k = C.Carne(p.c.esq, p.c.base, p.c.e); kk = q['k'] / 1000; [k.tubo(PE.al_mundo(q, Q[i] - O[i] * alma[1] * .30), np.interp(np.linspace(0, 1, n), [0, .3, .7, 1], [.78, 1.0, .88, .40]) * alma[1] * 1.06 * kk, k=.0140) for i in gu]; Va, Na, Ta, _ = k.malla(.0036); Pa = q['ma'](Va); j = cKDTree(Q.reshape(-1, 3)).query(Pa)[1]; ia, ta = j // n, (j % n) / (n - 1.0); Wa = q['W'][I][ia] if pesos is None else pesos(Pa, ta, q['W'][I][ia], P0[ia]); Wa = np.pad(Wa, ((0, 0), (0, max(0, p.nb - Wa.shape[1])))); os_, ba, cl = col; h_ = .5 + .5 * rn(Pa * [1, .22, 1], .28, 900 + dado, 2); Ka = mez(mez(os_, ba, np.clip(.45 + .55 * h_ * sm(0, .5, ta), 0, 1)), cl * .9, .35 * h_ * sm(.4, 1, ta)); Ka = mez(Ka, np.asarray(blanco, float) * .8, .50 * ca[ia])
        z_ = p.mete(nombre + '_alma', Va, Na, Ta, Ka, M0, Wa, alma[2], PELO, 0, None, .016, .36, piso=.34, zona=31); z_.luego = lambda m: setattr(m, 'j', m.j[:6] + (np.minimum(1, m.j[6] * sombra * (.30 + .66 * m.j[6])),) + m.j[7:])
    tab = {}; o = r.permutation(m); k0 = max(8, int(m * poca[0] * .9)); k1 = max(6, int(m * lejos[0] * .7))
    def hace(k, g, nn): c, t, i = capa(Q[k], O[k], w[k], gi[k], tono[k], ca[k], hon[k], k, col, blanco, g, nn, sombra, pf); tab[id(c[0])] = (t, k[i]); return c
    def pe(c):
        t, i = tab[id(c[0])]; W = W0[i] if pesos is None else pesos(c[0], t, W0[i], P0[i]); W = np.pad(W, ((0, 0), (0, max(0, p.nb - W.shape[1])))); return C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(W.shape[1]))
    a = hace(np.sort(o[:k0]), 1.65, min(n, poca[2])); b = hace(np.sort(o[k0:]), 1.0, max(3, n - 1)); d = hace(np.sort(o[:k1]), lejos[1] * 1.35, min(n, lejos[2])); pone(p, q, nombre, dict(poca=a), pe, piso); pone(p, q, nombre + '_cerca', dict(poca=b, mucha=b), pe, piso, 2); pone(p, q, nombre + '_lejos', dict(poca=d), pe, piso, 1); G.dice(f"{nombre}: {m} mechones, {len(a[2])} + {len(b[2])} de cerca y {len(d[2])} de lejos"); return Q, O, P0
@contextmanager
def finas(**de_mas):
    """Mientras dura, todo el que pida mechones los recibe de acá."""
    import gente_rostro as RS
    v, r0 = PE.mechones, RS.ROJO; RS.ROJO = .34; PE.mechones = (lambda *a, **k: mechones(*a, **{**de_mas, **k})) if de_mas else mechones
    try: yield
    finally: PE.mechones, RS.ROJO = v, r0
def fleco_piel(p, q, nombre, P, F, R, largo, ancho, col, pesos, capas=3, paso=4.2, dado=1, poca=.34, blanco=c3(.84, .82, .78), canas=.25, abre=(.25, 1.15), cae=.16, piso=.72, n=5):
    """Pelo largo parado sobre un borde (mm de la cabeza). `P`: por dónde va el borde, cerrado; `F`: para adelante, `R`: para afuera en cada punto. Cada pelo sale entre uno y otro, se dobla para afuera y pesa: la piel de una capucha, hecha con lo que sueltan los perros."""
    r = np.random.default_rng(dado); P = np.asarray(P, float); m0 = len(P); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[P, P[:1]], axis=0), axis=1))]; Pc, Fc, Rc = (np.r_[X, X[:1]] for x in (0,) for X in (P, F, R)); en = lambda X, u: np.stack([np.interp(u, s, X[:, e]) for e in range(3)], 1); S_, Cp = [], []
    for c in range(capas): k = int(s[-1] / paso); S_.append((np.arange(k) + r.uniform(-.45, .45, k)) * s[-1] / k % s[-1]); Cp.append(np.full(k, c))
    u, cp = np.concatenate(S_), np.concatenate(Cp); m = len(u); P0, f, a = en(Pc, u), u_(en(Fc, u)), u_(en(Rc, u)); th = np.interp(cp / max(1, capas - 1), [0, 1], abre) + r.normal(0, .16, m); d = u_(a * np.cos(th)[:, None] + f * np.sin(th)[:, None] + r.normal(0, .10, (m, 3))); L = (largo(P0) if callable(largo) else largo) * r.uniform(.66, 1.22, m) * np.interp(cp, [0, capas - 1], [1.0, .74]); t = np.linspace(0, 1, n)[None, :, None]; on = r.uniform(-1, 1, m)[:, None, None]; la = u_(np.cross(d, f) + 1e-6); Q = P0[:, None] + d[:, None] * L[:, None, None] * t + a[:, None] * (L * .20)[:, None, None] * t ** 2 + n3(0, -1, 0) * (L * cae)[:, None, None] * t ** 2 + la[:, None] * on * (L * .12)[:, None, None] * np.sin(t * 3.1); O = np.broadcast_to(u_(f * np.cos(th)[:, None] - a * np.sin(th)[:, None] * .6 + f * .35)[:, None], Q.shape).copy()
    w = ancho * r.uniform(.7, 1.3, m); tono = r.normal(0, .5, m).clip(-1, 1); hon = (cp == 0) & (r.random(m) < .30); ca = np.full(m, float(canas)); gi = r.normal(0, .20, m); col = orden(col); o = r.permutation(m); k0, k1 = int(m * poca), int(m * .12); tab = {}
    def hace(k, g, nn): c, t_, i = capa(Q[k], O[k], w[k], gi[k], tono[k], ca[k], hon[k], k, col, blanco, g, nn, 1.0, lambda t: np.interp(t, [0, .15, .5, .85, 1], [.80, 1.0, .92, .62, .30])); tab[id(c[0])] = k[i]; return c
    def pe(c): W = np.asarray(pesos(PE.al_mundo(q, c[0]))); W = np.pad(W, ((0, 0), (0, max(0, p.nb - W.shape[1])))); return C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(W.shape[1]))
    a_ = hace(np.sort(o[:k0]), 1.75, 4); b = hace(np.sort(o[k0:]), 1.0, 4); d_ = hace(np.sort(o[:k1]), 3.0, 3); pone(p, q, nombre, dict(poca=a_), pe, piso); pone(p, q, nombre + '_cerca', dict(poca=b, mucha=b), pe, piso, 2); pone(p, q, nombre + '_lejos', dict(poca=d_), pe, piso, 1); G.dice(f"{nombre}: {m} mechones, {len(a_[2])} + {len(b[2])} de cerca y {len(d_[2])} de lejos")
