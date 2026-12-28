"""La Gran Cruz del Páramo, la seña del mapa: una cruz celta colosal de piedra gris azulada, vencida seis grados, con un brazo caído al pie en dos pedazos, el aro partido, los nudos y las siete voces tallados
de verdad, cadenas con jirones de sudario, y al pie una hornacina ojival con las velas de los que todavía vienen y dos dolientes de piedra arrodillados.
    $PY cruz_paramo.py ver [cabeza|pie|todo] [luz] | exportar
Escenografía: un solo hueso `root` y un clip `quieto` de un cuadro. Mira a +Z, el origen es el centro de la huella y todo se hunde bajo el piso. Las velas van sin llama: `fuegos` dice dónde va cada mecha.
"""
import sys, math, time, numpy as np
import comun_bestias as cb
from comun_bestias import Barro, Trozo, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa

# ------------------------------------------------------------------ la piedra
C = {k: hexa(v) for k, v in dict(piedra='#565d65', clara='#767d82', honda='#2b3036', agua='#3b4148', rota='#6b7072', liquen='#7b8071', liquen2='#77704f', musgo='#363a27', musgo2='#4a4d31', tizne='#17161a', hierro='#33291f', oxido='#573522', lino='#8f8775', lino2='#5a5344', sebo='#857652', sebo2='#5f5136', barro='#2a2119', negro='#0b0a0b').items()}
def capa(c, d, k): k = np.clip(np.broadcast_to(np.asarray(k, float), (len(c),)), 0, 1)[:, None]; return c * (1 - k) + np.asarray(d) * k
def tono(q, n): return np.tile(np.asarray(q, float), (n, 1))
def piedra(V, N, dado=0, hondo=0.0, musgo=1.0, liquen=1.0, suelo=.0):
    """Color y aspereza de una piedra que lleva siglos bajo la lluvia: lavada en los cantos, negra por donde corre el agua, con manchas de liquen y musgo en lo que mira arriba. hondo: 0 al aire, 1 en el fondo de la talla."""
    d = dado * 3.31; n1, n2, n3 = ru(V + d, 1.6, 4, 21), ru(V + d, 6.5, 3, 22), ru(V + d, 21, 2, 23); chorro = ru(V * [1, .10, 1] + d, 4.6, 3, 24); q1, q2 = ru(V + d, 3.1, 3, 25), ru(V + d + 7, 8.0, 2, 26); arr = N[:, 1]; hondo = np.broadcast_to(np.asarray(hondo, float), (len(V),))
    c = tono(C['piedra'], len(V)) * (1 + .16 * n1 + .14 * n2 + .10 * n3)[:, None]; c = capa(c, C['clara'], .55 * sua(.02, .45, n2 + .5 * n1)); c = capa(c, C['agua'], .62 * sua(.02, .38, chorro) * sua(.75, .2, np.abs(arr))); k = liquen * sua(.20, .42, q1 + .45 * n3) * sua(-.6, .1, arr); c = capa(c, C['liquen'], .72 * k); c = capa(c, C['liquen2'], .70 * liquen * sua(.30, .50, q2 + .3 * n3) * sua(-.5, .2, arr))
    m = musgo * np.clip(sua(.35, .85, arr + .35 * n2) * sua(-.25, .15, n1 + .4 * q2) + .6 * sua(suelo + .55, suelo, V[:, 1] + .3 * n2) * sua(-.2, .3, n2), 0, 1); c = capa(c, mez(C['musgo'], C['musgo2'], sua(-.3, .4, n3)[:, None]), .92 * m); c = capa(c, C['honda'], .80 * hondo); return np.clip(c, 0, 1), np.clip(.74 + .12 * m - .16 * sua(.02, .38, chorro) + .08 * n3, .4, .95)
class Obra:
    """Los trozos de la escultura, ya puestos en el mundo."""
    def __init__(s, grupo=0): s.L, s.g, s.fuegos = [], grupo, []
    def pon(s, V, N, T, c, ro, n, me=0.0, bajo=-.115):
        T = np.asarray(T); T = T[~(V[T][:, :, 1] < bajo).all(1)]; u = np.zeros(len(V), bool); u[T.ravel()] = True; ix = np.cumsum(u) - 1; f = lambda x: np.asarray(x, float)[u] if np.ndim(x) and len(x) == len(V) else x; c = f(c) if np.ndim(c) == 2 else c; ro, me = f(ro), f(me); V, N, T = V[u], N[u], ix[T].astype(np.int32); V = V.copy(); V[:, 1] = np.maximum(V[:, 1], -.115) if bajo > -9 else V[:, 1]; m = np.zeros((len(V), 4)); m[:, 0] = ro; m[:, 1] = me; g = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * uni(N)[T].sum(1)).sum(1) < 0; T[g] = T[g][:, ::-1]      # (el motor da vuelta la normal de lo que mira para atrás: el sentido del triángulo tiene que decir lo mismo que ella)
        s.L.append(Trozo(V, uni(N), T, np.clip(c, 0, 1), m, *cb.pegado(len(V), 0), grupo=s.g, nombre=n)); return s.L[-1]
    def piedra(s, V, N, T, n, dado=0, **q): c, r = piedra(V, uni(N), dado, **q); return s.pon(V, N, T, c, r, n)

# ------------------------------------------------------------------ mallas de cantero
def cr2(a, b): return a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0]
def dentro(P, L):
    """Qué puntos (x, y) caen adentro del contorno L."""
    x, y = P[:, 0], P[:, 1]; o = np.zeros(len(P), bool); A = np.asarray(L, float); B = np.roll(A, -1, 0)
    for (x0, y0), (x1, y1) in zip(A, B): m = ((y0 > y) != (y1 > y)); o ^= m & (x < (x1 - x0) * (y - y0) / (y1 - y0 + 1e-15) + x0)
    return o
def orilla(L, paso):
    """El contorno partido en tramos parejos (sin perder ninguna esquina)."""
    A = np.asarray(L, float); o = []
    for a, b in zip(A, np.roll(A, -1, 0)): n = max(1, int(round(np.linalg.norm(b - a) / paso))); o += [a + (b - a) * i / n for i in range(n)]
    return np.array(o)
def adentro(L, d):
    """El contorno corrido hacia adentro d (por la bisectriz de cada esquina). L en contra del reloj."""
    A = np.asarray(L, float); e = lambda q: q / (np.linalg.norm(q, axis=1, keepdims=True) + 1e-12); t0, t1 = e(A - np.roll(A, 1, 0)), e(np.roll(A, -1, 0) - A); n0, n1 = np.stack([-t0[:, 1], t0[:, 0]], 1), np.stack([-t1[:, 1], t1[:, 0]], 1); b = e(n0 + n1); return A + b * (d / np.maximum((b * n0).sum(1), .45))[:, None]
def tapiz(L, huecos, paso, dado=0):
    """La cara plana de una piedra: triángulos parejos adentro del contorno, sin los huecos de los paneles. Devuelve P (x, y), T y los índices del borde y de cada hueco."""
    from scipy.spatial import Delaunay
    L = np.asarray(L, float); d = np.random.default_rng(300 + dado); P = [L] + [np.asarray(h, float) for h in huecos]; n = np.cumsum([0] + [len(p) for p in P]); a, b = L.min(0), L.max(0); G = []; f = 0
    for y in np.arange(a[1] + paso * .5, b[1], paso * .87): G += [(x + (.5 * paso if f % 2 else 0), y) for x in np.arange(a[0], b[0] + paso, paso)]; f += 1
    G = np.array(G) + d.uniform(-.16, .16, (len(G), 2)) * paso; ok = dentro(G, L)
    for h in P[1:]: ok &= ~dentro(G, h)
    B = np.concatenate(P); G = G[ok]; G = G[np.array([np.min(((B - g) ** 2).sum(1)) > (paso * .55) ** 2 for g in G], bool)] if len(G) else G.reshape(0, 2); Q = np.concatenate([B, G]); T = Delaunay(Q).simplices; c = Q[T].mean(1); k = dentro(c, L)
    for h in P[1:]: k &= ~dentro(c, h)
    T = T[k]; g = cr2(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]); T = T[np.abs(g) > 1e-8]; g = g[np.abs(g) > 1e-8]; T[g < 0] = T[g < 0][:, ::-1]; return Q, T.astype(np.int32), [np.arange(n[i], n[i + 1]) for i in range(len(P))]
def cose_aros(a, b, cierra=True):
    """Triángulos entre dos listas de puntos del mismo largo (a afuera, b adentro)."""
    m = len(a); return [q for i in range(m if cierra else m - 1) for q in ((a[i], a[(i + 1) % m], b[(i + 1) % m]), (a[i], b[(i + 1) % m], b[i]))]
def losa_tallada(L, z0, z1, huecos=(), paso=.13, chaf=.035, hondo=.042, golpe=.010, dado=0, atras=True, basto=()):
    """Una piedra recortada: la cara (z1) con sus cantos rebajados y gastados, los paneles hundidos, los costados y el lomo (z0). `basto`: tramos del contorno rotos (índices), que van sin rebaje. Devuelve V, N, T, hondo (0 la cara, 1 el fondo) y clase (0 cara, 1 fondo, 2 costado, 3 rotura)."""
    d = np.random.default_rng(310 + dado); L = orilla(L, paso); m = len(L); r = np.isin(np.arange(m), basto); w = chaf * (1 + .5 * ru(np.c_[L, 0 * L[:, 0]] + dado, 7, 2, 311)) * np.where(r, .3, 1); w = np.where(d.random(m) < .13, w * d.uniform(1.6, 2.6, m), w); A = adentro(L, 1.0) - L; I = L + A / np.maximum(1, np.linalg.norm(A, axis=1, keepdims=True) / 1.6) * w[:, None]; H = [orilla(h, paso * .8) for h in huecos]; Q, T, ix = tapiz(I, H, paso, dado); n = len(Q); V = [np.c_[Q, np.full(n, z1) + golpe * ru(np.c_[Q, 0 * Q[:, 0]] + dado, 5, 3, 312)]]; h_ = [np.zeros(n)]; cl = [np.zeros(n)]; F = T.tolist(); k = n
    V.append(np.c_[I, V[0][ix[0], 2]]); V.append(np.c_[L, np.full(m, z1) - w * 1.05]); V.append(np.c_[L + 0 * L, np.full(m, z1) - w * 1.05]); V.append(np.c_[L * 1, np.full(m, z0)]); h_ += [np.zeros(m)] * 4; cl += [np.zeros(m), np.zeros(m), np.where(r, 3, 2), np.where(r, 3, 2)]; F += cose_aros(np.arange(k + m, k + 2 * m), np.arange(k, k + m)); F += cose_aros(np.arange(k + 3 * m, k + 4 * m), np.arange(k + 2 * m, k + 3 * m)); k += 4 * m      # el rebaje, el costado
    for h, i in zip(H, ix[1:]):      # cada panel: la pared que baja y el fondo
        e = adentro(h, .012); a = len(h); V += [np.c_[h, V[0][i, 2]], np.c_[e, np.full(a, z1 - hondo)]]; h_ += [np.full(a, .15), np.ones(a)]; cl += [np.ones(a)] * 2; F += cose_aros(np.arange(k, k + a), np.arange(k + a, k + 2 * a)); k += 2 * a; Qf, Tf, _ = tapiz(e, [], paso * .82, dado + 5); V.append(np.c_[Qf, np.full(len(Qf), z1 - hondo) + .4 * golpe * ru(np.c_[Qf, 0 * Qf[:, 0]], 9, 2, 313)]); h_.append(np.ones(len(Qf))); cl.append(np.ones(len(Qf))); F += (Tf + k).tolist(); k += len(Qf)
    if atras: from scipy.spatial import Delaunay; g = orilla(L, 9)[::max(1, m // 26)]; Tb = Delaunay(g).simplices; Tb = Tb[dentro(g[Tb].mean(1), g)]; q = cr2(g[Tb[:, 1]] - g[Tb[:, 0]], g[Tb[:, 2]] - g[Tb[:, 0]]); Tb[q > 0] = Tb[q > 0][:, ::-1]; V.append(np.c_[g, np.full(len(g), z0)]); h_.append(np.zeros(len(g))); cl.append(np.full(len(g), 2)); F += (Tb + k).tolist(); k += len(g)
    V = np.concatenate(V); T = np.array(F, np.int32); return V, cb.normales_malla(V, T), T, np.concatenate(h_), np.concatenate(cl)

# ------------------------------------------------------------------ los nudos
def nudo(p, q, cortes=()):
    """Las vueltas de un entrelazo de p x q (el de los libros: hebras en diagonal que rebotan en el borde y en los cortes). cortes: {(i, j): 'v' o 'h'}. Devuelve [(puntos (u, v) de 0 a 1, si va encima (1), debajo (-1) o rebota (0))]."""
    co = dict(cortes); W, H = 2 * p, 2 * q; visto = set(); o = []
    def pared(i, j): return ('v' if i in (0, W) else '') + ('h' if j in (0, H) else '') + co.get((i, j), '')
    for i0 in range(W + 1):
        for j0 in range(H + 1):
            if (i0 + j0) % 2 == 0: continue
            for d0 in ((1, 1), (1, -1)):
                if pared(i0, j0) or ((i0, j0), d0) in visto: continue
                i, j, d = i0, j0, d0; P = []; S = []
                while True:
                    w = pared(i, j)
                    if w:
                        e = (-(d[0]) if 'v' in w else 0, -(d[1]) if 'h' in w else 0); P.append(((i + e[0] * .36) / W, (j + e[1] * .36) / H)); S.append(0); d = (-d[0] if 'v' in w else d[0], -d[1] if 'h' in w else d[1])
                    else:
                        c = d if d[0] > 0 else (-d[0], -d[1])
                        if ((i, j), c) in visto: break
                        visto.add(((i, j), c)); P.append((i / W, j / H)); S.append(1 if (c == (1, 1)) == (i % 2 == 1) else -1)
                    i, j = i + d[0], j + d[1]
                if len(P) > 2: o.append((np.array(P), np.array(S, float)))
    return o
def vuelta(P, S, n):
    """La curva cerrada y suave por los puntos de una hebra, con su sube y baja."""
    from scipy.interpolate import CubicSpline
    Q = np.r_[P, P[:1]]; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1) ** .75)]; f = CubicSpline(t, np.c_[Q, np.r_[S, S[:1]]], bc_type='periodic'); u = np.linspace(0, t[-1], n + 1)[:-1]; X = f(u); return X[:, :2], np.clip(X[:, 2], -1, 1)
def cinta(P, z, w, fondo, cierra=True, alto=None):
    """Una hebra tallada: tira de lomo redondo (la redondez va en la normal). P (n x 2), z la altura del lomo, fondo: hasta dónde bajan los costados."""
    n = len(P); t = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) if cierra else np.gradient(P, axis=0); t = t / (np.linalg.norm(t, axis=1, keepdims=True) + 1e-12); l = np.stack([-t[:, 1], t[:, 0]], 1); w = np.broadcast_to(w, (n,)); z = np.broadcast_to(z, (n,)); V = []; N = []
    for a, zz, nx, nz in ((.50, np.full(n, fondo), 1.0, .10), (.36, z, .62, .78), (-.36, z, -.62, .78), (-.50, np.full(n, fondo), -1.0, .10)): V.append(np.c_[P + l * (a * w)[:, None], zz]); N.append(np.c_[l * nx, np.full(n, nz)])
    T = [q for k in range(3) for i in range(n if cierra else n - 1) for q in ((k * n + i, (k + 1) * n + i, (k + 1) * n + (i + 1) % n), (k * n + i, (k + 1) * n + (i + 1) % n, k * n + (i + 1) % n))]; V, N, T = np.concatenate(V), uni(np.concatenate(N)), np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m = (g * N[T[:, 0]]).sum(1) < 0; T[m] = T[m][:, ::-1]; h = np.repeat([.75, 0, 0, .75], n); return V, N, T, h
def panel_nudo(mapa, p, q, cortes, w, z1, fondo, sube=.011, paso=.058):
    """El entrelazo llevado a su panel: mapa (u, v) -> (x, y)."""
    o = []
    for P, S in nudo(p, q, cortes): X = mapa(P); lg = np.linalg.norm(np.diff(np.r_[X, X[:1]], axis=0), axis=1).sum(); n = max(8, int(lg / paso)); U, s_ = vuelta(P, S, n); o.append(cinta(mapa(U), z1 - .012 + sube * s_, w, fondo))
    return o
def junta(L):
    k = np.cumsum([0] + [len(q[0]) for q in L]); return tuple(np.concatenate([q[i] + (k[j] if i == 2 else 0) for j, q in enumerate(L)]) for i in range(len(L[0])))

# ------------------------------------------------------------------ la cruz, derecha y en su lugar: el pie en el origen, el centro de la cabeza a YC, la cara hacia +Z
YC = 3.72; RC = rz(gr(-6)) @ rx(gr(-2.0)); PIE = v3(-.10, 2.52, -.34)
def al_mundo(V, N=None): V = V @ RC.T + PIE; return V if N is None else (V, N @ RC.T)
def grueso(y): return mez(1.30, 1.0, np.clip(np.asarray(y, float) / YC, 0, 1))      # (el fuste engorda hacia el pie)
def mordida(k, a=.37, r=.17, n=9):
    """El hueco redondo entre dos brazos (k: 0 abajo a la derecha, y de ahí en contra del reloj), respecto del centro de la cabeza."""
    f = np.radians(np.linspace(261.5, 8.5, n)); P = np.stack([a + r * np.cos(f), -a + r * np.sin(f)], 1); g = math.pi / 2 * k; return P @ np.array([[math.cos(g), math.sin(g)], [-math.sin(g), math.cos(g)]])
MUNON = [(-.68, .365), (-.79, .27), (-.70, .15), (-.86, .03), (-.75, -.09), (-.82, -.21), (-.67, -.355)]
def contorno():
    o = lambda *q: [(x, y - YC) for x, y in q]; L = o((-.53, -.35), (.53, -.35), (.49, .9), (.43, 2.3)) + mordida(0).tolist() + [(1.0, -.40), (1.49, -.475), (1.54, -.43), (1.54, .43), (1.49, .475), (1.0, .40)] + mordida(1).tolist() + [(.40, 1.0), (.455, 1.44), (-.455, 1.44), (-.40, 1.0)] + mordida(2).tolist() + MUNON + mordida(3).tolist() + o((-.43, 2.3), (-.49, .9)); return np.array(L) + [0, YC]
def trapecio(a, b, c, d):
    """El mapa de (u, v) a un cuadrado torcido: abajo izquierda, abajo derecha, arriba derecha, arriba izquierda."""
    a, b, c, d = (np.asarray(q, float) for q in (a, b, c, d)); return lambda P: ((1 - P[:, :1]) * (1 - P[:, 1:]) * a + P[:, :1] * (1 - P[:, 1:]) * b + P[:, :1] * P[:, 1:] * c + (1 - P[:, :1]) * P[:, 1:] * d)
def marco_de(m): return m(np.array([(0, 0), (1, 0), (1, 1), (0, 1)], float))
P_BAJO = trapecio((-.385, .22), (.385, .22), (.350, 1.52), (-.350, 1.52)); P_VOCES = trapecio((-.342, 1.70), (.342, 1.70), (.318, 2.62), (-.318, 2.62)); P_BRAZO = trapecio((.62, YC - .245), (1.43, YC - .345), (1.43, YC + .345), (.62, YC + .245)); P_ALTO = trapecio((-.245, YC + .62), (.245, YC + .62), (.325, YC + 1.35), (-.325, YC + 1.35))
CIRCULO = np.stack([.295 * np.cos(np.arange(16) * math.pi / 8), YC + .295 * np.sin(np.arange(16) * math.pi / 8)], 1)
Z1, Z0, HO = .235, -.215, .046
def monje(c, w, h, z, dado=0):
    """Una de las siete voces: un bulto encapuchado en relieve, con el hueco de la cara."""
    P = np.array([(-.42, 0), (.42, 0), (.50, .30), (.40, .62), (.22, .90), (0, 1.0), (-.22, .90), (-.40, .62), (-.50, .30)]) * [w, h] + c; m = np.array([(0, .05), (0, .42), (0, .74)]) * [w, h] + c; n = len(P); V = np.concatenate([np.c_[P, np.full(n, z - HO + .004)], np.c_[mez(P, np.array(c) + [0, h * .5], .17), np.full(n, z - .012)], np.c_[m, np.full(3, z + .006)]]); T = cose_aros(np.arange(n), np.arange(n, 2 * n)); A = n; M = 2 * n; T += [(A, A + 1, M), (A + 1, A + 2, M), (A + 2, M + 1, M), (A + 2, A + 3, M + 1), (A + 3, M + 2, M + 1), (A + 3, A + 4, M + 2), (A + 4, A + 5, M + 2), (A + 5, A + 6, M + 2), (A + 6, A + 7, M + 2), (A + 7, M + 1, M + 2), (A + 7, A + 8, M + 1), (A + 8, M, M + 1), (A + 8, A, M)]; h_ = np.r_[np.full(n, .95), np.full(n, .1), 0, 0, 0]
    k = len(V); F = np.array([(0, .60), (.17, .70), (.12, .86), (-.12, .86), (-.17, .70)]) * [w, h] + c; V = np.concatenate([V, np.c_[F, np.full(5, z + .013)]]); T += [(k, k + 1, k + 2), (k, k + 2, k + 3), (k, k + 3, k + 4)]; h_ = np.r_[h_, np.full(5, 2.0)]; T = np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T[g[:, 2] < 0] = T[g[:, 2] < 0][:, ::-1]; return V, uni(cb.normales_malla(V, T) + [0, 0, .25]), T, h_
def aro(a0, a1, n, roto=(0, 0), dado=0):
    """Un cuarto del aro, entre brazo y brazo, con su cordón de dos hebras. roto: cuál punta termina partida."""
    A = np.radians(np.linspace(a0, a1, n + 1)); d = np.random.default_rng(320 + dado); S = [(.880, -.140), (.880, .125), (.912, .155), (1.188, .155), (1.220, .125), (1.220, -.140)]; m = len(S); V = np.array([[(r * math.cos(a + (d.uniform(-.05, .05) if (roto[0] and i == 0) or (roto[1] and i == n) else 0)), YC + r * math.sin(a + (d.uniform(-.05, .05) if (roto[0] and i == 0) or (roto[1] and i == n) else 0)), z) for r, z in S] for i, a in enumerate(A)]).reshape(-1, 3); V = V + ru(V, 6, 2, 321)[:, None] * .008; T = [q for i in range(n) for k in range(m) for q in ((i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m), (i * m + k, (i + 1) * m + (k + 1) % m, (i + 1) * m + k))]; k = len(V)
    for e, i in ((roto[0], 0), (roto[1], n)):
        if e: c = V[i * m:(i + 1) * m].mean(0) + [0, 0, 0]; j = len(V); V = np.concatenate([V, V[i * m:(i + 1) * m], [c]]); T += [(j + q, j + (q + 1) % m, j + m) if i else (j + (q + 1) % m, j + q, j + m) for q in range(m)]
    T = np.array(T, np.int32); N = cb.normales_malla(V, T); ce = V[T].mean(1); r = ce - np.array([[1.05 * (x / math.hypot(x, y - YC)), YC + 1.05 * (y - YC) / math.hypot(x, y - YC), .0] for x, y, z in ce]); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); mal = ((g * r).sum(1) < 0) & (np.arange(len(T)) < n * m * 2); T[mal] = T[mal][:, ::-1]; N = cb.normales_malla(V, T); o = [(V, N, T, np.zeros(len(V)))]
    L_ = (A[-1] - A[0]) * 1.05; on = max(1, round(L_ / .30)); u = np.linspace(.03, .97, int(on * 7) + 1)
    for s in (1, -1): r = 1.05 + s * .078 * np.sin(u * on * math.pi + .4); a = mez(A[0], A[-1], u); o.append(cinta(np.stack([r * np.cos(a), YC + r * np.sin(a)], 1), .155 + .024 + .010 * s * np.cos(u * on * math.pi + .4) * np.where(np.floor((u * on * math.pi + .4) / math.pi) % 2, -1, 1), .082, .150, False))
    return o
def grieta(s, P, w, dado=0):
    """Una rajadura: una tira negra que va quebrándose por la cara (en el sistema de la cruz)."""
    P = np.asarray(P, float); d = np.random.default_rng(330 + dado); n = len(P); t = np.gradient(P[:, :2], axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); l = np.stack([-t[:, 1], t[:, 0]], 1); a = w * np.interp(np.linspace(0, 1, n), [0, .15, .7, 1], [.7, 1, .7, .05]) * d.uniform(.6, 1.3, n); V = np.concatenate([np.c_[P[:, :2] + l * a[:, None], P[:, 2]], np.c_[P[:, :2] - l * a[:, None], P[:, 2]]]); T = np.array([q for i in range(n - 1) for q in ((i, i + 1, n + i + 1), (i, n + i + 1, n + i))], np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T[g[:, 2] < 0] = T[g[:, 2] < 0][:, ::-1]; V, N = al_mundo(V, np.tile([0, 0, 1.0], (2 * n, 1))); s.pon(V, N, T, C['negro'], .95, 'grieta')
def gran_cruz(s):
    L = contorno(); H = [orilla(marco_de(m), .10) for m in (P_BAJO, P_VOCES, P_BRAZO, P_ALTO)] + [CIRCULO]; Lo = orilla(L, .135); ro = np.where((Lo[:, 0] < -.60) & (np.abs(Lo[:, 1] - YC) < .40))[0]; V, N, T, h, cl = losa_tallada(L, Z0, Z1, H, .135, .036, HO, .012, 1, True, ro); g = grueso(V[:, 1]); V[:, 2] *= g; d = np.random.default_rng(341)
    j = cl == 3; V[j, 0] += .05 * ru(V[j], 9, 2, 342); W, M = al_mundo(V, N); c, r = piedra(W, M, 1, h); c = capa(c, C['rota'] * (1 + .25 * ru(W, 14, 2, 343))[:, None], .85 * j); s.pon(W, M, T, c, r, 'cruz')
    def talla(o, n, dado, z=None): V, N, T, h = junta(o); V = V.copy(); V[:, 2] *= grueso(V[:, 1]); W, M = al_mundo(V, N); c, r = piedra(W, M, 1, .85 * np.clip(h, 0, 1), musgo=.55); c = capa(c, C['clara'], .26 * (h < .05)); c = capa(c, C['negro'], h > 1.5); s.pon(W, M, T, c, r, n)
    zf = Z1 - HO; talla(panel_nudo(P_BAJO, 2, 3, (((2, 3), 'v'), ((1, 2), 'h'), ((3, 4), 'h')), .088, Z1, zf, .012, .070), 'nudo', 1); talla(panel_nudo(P_BRAZO, 3, 2, (((3, 2), 'h'),), .070, Z1, zf, .011, .060), 'nudo', 2); talla(panel_nudo(P_ALTO, 2, 3, (((2, 3), 'h'),), .066, Z1, zf, .011, .060), 'nudo', 3)
    talla([monje((x, y), w, a + .02 * d.uniform(-1, 1), Z1, i) for i, (x, y, w, a) in enumerate([(-.235, 2.19, .148, .37), (-.080, 2.21, .148, .38), (.078, 2.20, .148, .37), (.232, 2.19, .148, .36), (-.205, 1.74, .19, .41), (.0, 1.73, .20, .44), (.205, 1.74, .19, .41)])], 'voces', 4)
    # el centro: una piedra redonda con tres brazos en espiral, y su cordón
    o = []; an = np.arange(12) * math.pi / 6; f = [(.225, zf), (.205, zf + .070), (.145, zf + .125), (.070, zf + .150)]; V = np.concatenate([np.c_[r * np.cos(an), YC + r * np.sin(an), np.full(12, z)] for r, z in f] + [[(0, YC, zf + .157)]]); T = [q for i in range(3) for q in cose_aros(np.arange(i * 12, i * 12 + 12), np.arange(i * 12 + 12, i * 12 + 24))] + [(36 + k, 36 + (k + 1) % 12, 48) for k in range(12)]; T = np.array(T, np.int32); o.append((V, uni(cb.normales_malla(V, T)), T, np.r_[np.full(12, .9), np.zeros(37)])); a = np.arange(26) * 2 * math.pi / 26; o.append(cinta(np.stack([.262 * np.cos(a), YC + .262 * np.sin(a)], 1), Z1 - .006 + .009 * np.cos(a * 13), .052, zf))
    for k in range(3): u = np.linspace(0, 1, 11); r = mez(.028, .196, u ** .8); th = 2 * math.pi * k / 3 + u * 2.7; z = zf + .157 * np.sqrt(np.clip(1 - (r / .232) ** 2, .02, 1)) + .016; o.append(cinta(np.stack([r * np.cos(th), YC + r * np.sin(th)], 1), z, .050 * mez(.6, 1.1, u), zf + .02, False))
    talla(o, 'nudo', 5)
    for q, dd in ((aro(20.5, 69.5, 7, dado=1), 1), (aro(290.5, 339.5, 7, dado=2), 2), (aro(110.5, 131, 3, (0, 1), 3), 3), (aro(226, 249.5, 4, (1, 0), 4), 4)): V, N, T, h = junta(q); W, M = al_mundo(V, N); c, r = piedra(W, M, 6 + dd, .85 * h); s.pon(W, M, T, c, r, 'aro')
    # la casita de arriba, donde guardaban el hueso
    V, N, T, h, cl = losa_tallada([(-.50, 1.42 + YC), (.50, 1.42 + YC), (.545, 1.56 + YC), (.30, 1.80 + YC), (.03, 2.0 + YC), (-.24, 1.82 + YC), (-.545, 1.56 + YC)], -.285, .305, [np.array([(-.13, 1.53), (.13, 1.53), (.13, 1.66), (0, 1.80), (-.13, 1.66)]) + [0, YC]], .16, .040, .08, .014, 7); W, M = al_mundo(V, N); c, r = piedra(W, M, 12, h); s.pon(W, M, T, c, r, 'cruz')
    z = lambda P, e=.012: np.array([(x, y, (Z1 + e) * float(grueso(y))) for x, y in P]); grieta(s, z([(-.66, YC + .10), (-.56, YC + .02), (-.50, YC - .10), (-.40, YC - .12), (-.34, YC - .24), (-.24, YC - .33), (-.20, YC - .46), (-.08, YC - .55), (-.03, YC - .70)]), .016, 1); grieta(s, z([(.49, .62), (.40, .70), (.43, .84), (.37, 1.00), (.41, 1.18), (.38, 1.34)], .014), .013, 2)
# ------------------------------------------------------------------ el pie: gradas, pedestal, hornacina
def sillar(s, x0, x1, z0, z1, y0, y1, dado, R=None, c=.030, n='grada', sub=.27, fondo=False, **q):
    """Un bloque de grada: la tapa gastada, el canto redondeado y los costados que se ven. Cada uno un poco corrido y ladeado."""
    d = np.random.default_rng(400 + dado); ce = v3((x0 + x1) / 2, y1, (z0 + z1) / 2); hx, hz = (x1 - x0) / 2 - .006, (z1 - z0) / 2 - .006; nx, nz = max(1, round(2 * hx / sub)), max(1, round(2 * hz / sub)); e = np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)], float); esq = 1 - .16 * d.random(4) * (d.random(4) < .45)
    U, W = np.meshgrid(np.linspace(-1, 1, nx + 1), np.linspace(-1, 1, nz + 1)); u, w = U.ravel(), W.ravel(); f = sum(((1 + e[k, 0] * u) * (1 + e[k, 1] * w) / 4) * esq[k] for k in range(4)); V = [np.stack([u * (hx - c) * f, .010 * ru(np.stack([u * hx + ce[0], 0 * u, w * hz + ce[2]], 1), 3.2, 3, 401), w * (hz - c) * f], 1)]; N = [np.tile([0, 1.0, 0], (len(u), 1))]; ix = np.arange((nx + 1) * (nz + 1)).reshape(nz + 1, nx + 1); T = [t for j in range(nz) for i in range(nx) for t in ((ix[j, i], ix[j + 1, i + 1], ix[j, i + 1]), (ix[j, i], ix[j + 1, i], ix[j + 1, i + 1]))]; k = len(u)
    for (a, b), L, no in zip(((3, 2), (2, 1), (1, 0), (0, 3)), (ix[-1, :], ix[::-1, -1], ix[0, ::-1], ix[:, 0]), ((0, 0, 1.0), (1.0, 0, 0), (0, 0, -1.0), (-1.0, 0, 0))):
        if no[2] < 0 and z0 > -1.0 and not fondo: continue
        m = len(L); t = np.linspace(0, 1, m)[:, None]; pa, pb = (np.array([e[a, 0] * hx, 0, e[a, 1] * hz]) * esq[a], np.array([e[b, 0] * hx, 0, e[b, 1] * hz]) * esq[b]); A = pa + (pb - pa) * t; r = (.6 + .8 * d.random(m))[:, None]; V += [A - [0, 1, 0] * r * c, A - [0, 1, 0] * np.array([y1 - y0]) + v3(no) * .012]; N += [np.tile(uni(v3(no) + [0, .25, 0]), (m, 1)), np.tile(no, (m, 1))]
        for i in range(m - 1): T += [(L[i], k + i, k + i + 1), (L[i], k + i + 1, L[i + 1]), (k + i, k + m + i, k + m + i + 1), (k + i, k + m + i + 1, k + i + 1)]
        k += 2 * m
    V, N, T = np.concatenate(V), np.concatenate(N), np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m = (g * N[T].sum(1)).sum(1) < 0; T[m] = T[m][:, ::-1]; Q = ry(gr(d.uniform(-1.4, 1.4))) @ rx(gr(d.uniform(-1.3, 1.3))) @ rz(gr(d.uniform(-1.3, 1.3))); R = Q if R is None else R @ Q; W_, M = V @ R.T + ce + [d.uniform(-.012, .012), d.uniform(-.016, .006), d.uniform(-.012, .012)], N @ R.T
    j = np.zeros(len(V)); j[:len(u)] = np.maximum(sua(.72, 1.0, np.abs(u)), sua(.72, 1.0, np.abs(w))); co, ro = piedra(W_, uni(M), 20 + dado, .55 * j * (d.random() < .8), **q); return s.pon(W_, M, T, co, ro, n)
def gradas(s):
    """Tres gradas de losas sueltas: el tiempo las corrió, y por el lado hacia donde cae la cruz se hundieron."""
    k = 0; R = rz(gr(-1.2)); d = np.random.default_rng(410)
    for (hx, za, zb, y0, y1, w, nf, nl) in ((2.42, -2.0, 2.42, -.10, .20, .66, 5, 3), (1.84, -1.6, 1.72, .16, .45, .60, 4, 3), (1.32, -1.25, 1.10, .40, .72, .56, 3, 2)):
        X = np.linspace(-hx, hx, nf + 1); X[1:-1] += d.uniform(-.10, .10, nf - 1)
        for i in range(nf): k += 1; sillar(s, X[i], X[i + 1], zb - w, zb, y0, y1, k, R)
        Z = np.linspace(za, zb - w, nl + 1); Z[1:-1] += d.uniform(-.10, .10, nl - 1)
        for e in (-1, 1):
            for i in range(nl): k += 1; a, b = sorted((e * hx, e * (hx - w))); sillar(s, a, b, Z[i], Z[i + 1], y0, y1, k, R, sub=.33)
def ogiva(an, y0, ya, n=7, e=0.0):
    """El arco apuntado: medio ancho an, del piso y0, arranca en ya. e: cuánto se corre hacia afuera. En contra del reloj desde abajo a la izquierda."""
    r = 2 * an; t = np.linspace(0, math.acos(.5), n); D = np.stack([-an + (r + e) * np.cos(t), ya + (r + e) * np.sin(t)], 1); D[-1, 0] = max(0, D[-1, 0]); I = D[::-1] * [-1, 1]; I = I[1:] if D[-1, 0] < 1e-6 else I; return np.concatenate([[(-an - e, y0), (an + e, y0)], D, I])
RP = rz(gr(-3.0)) @ rx(gr(-.8)); PP = v3(-.04, .70, 0)
def al_pedestal(V, N=None): V = V @ RP.T + PP; return V if N is None else (V, N @ RP.T)
def pedestal(s):
    """El dado donde está plantada: la hornacina apuntada con sus dos molduras, las columnitas y el gablete con su trébol."""
    A = .47; nicho = ogiva(A, .40, .96); V, N, T, h, cl = losa_tallada([(-1.0, -.05), (1.0, -.05), (.965, 1.72), (-.965, 1.72)], -1.05, .42, [nicho], .20, .045, .58, .012, 20); z = V[:, 2]; fo = sua(.36, -.05, z) * (cl == 1); W, M = al_pedestal(V, N); c, r = piedra(W, M, 60, np.clip(fo, 0, 1)); c = capa(c, C['tizne'], .82 * fo + .55 * sua(.45, .1, np.abs(V[:, 0])) * sua(1.55, 1.9, V[:, 1]) * (cl == 0) * (z > .3)); s.pon(W, M, T, c, r, 'pedestal')
    def mol(o, n, dado, tz=0.0): V, N, T, h = junta(o); W, M = al_pedestal(V, N); c, r = piedra(W, M, dado, .8 * h, musgo=.7); c = capa(c, C['clara'], .22 * (h < .05)); c = capa(c, C['tizne'], tz * sua(.5, 1.6, V[:, 1])); s.pon(W, M, T, c, r, n)
    q = lambda e: ogiva(A, .42, .96, 7, e)[1:]; f = lambda e: np.r_[q(e), ogiva(A, .42, .96, 7, e)[:1]]; mol([cinta(f(.055), .475, .085, .40, False), cinta(f(.165), .515, .100, .40, False)], 'moldura', 61, .45)      # (dos arquivoltas, la de afuera más salida)
    g = np.array([(-.86, .98), (-.60, 1.32), (-.30, 1.72), (0, 2.14), (.30, 1.72), (.60, 1.32), (.86, .98)]); mol([cinta(g, .600, .135, .40, False)], 'moldura', 62)
    V, N, T, h, cl = losa_tallada([(-.80, 1.02), (-.62, 1.00), (-.42, 1.42), (0, 1.93), (.42, 1.42), (.62, 1.00), (.80, 1.02), (0, 2.12)], .38, .50, [], .22, .02, .03, .006, 21, False); W, M = al_pedestal(V, N); c, r = piedra(W, M, 63); s.pon(W, M, T, c, r, 'pedestal')
    for e in (-1, 1):      # las columnitas, con su basa y su capitel
        x = e * (A + .11); P = [(x, y, .50) for y in (.36, .42, .46, .52, .90, .94, 1.02, 1.05)]; V, N, T, U, a = cb.cordon(P, [.085, .080, .060, .048, .046, .056, .084, .088], 6); W, M = al_pedestal(V, N); c, r = piedra(W, M, 64 + e, musgo=.4); s.pon(W, M, T, c, r, 'moldura')
        V, N, T = cb.cono(v3(e * .86, .96, .50), v3(e * .87, 1.62, .50), .10, 4, .1); W, M = al_pedestal(V, N); c, r = piedra(W, M, 66 + e); s.pon(W, M, T, c, r, 'moldura')      # el pináculo
    for i, (x, y) in enumerate([(-.66, 1.26), (-.45, 1.54), (-.22, 1.86), (.22, 1.86), (.45, 1.54), (.66, 1.26), (0, 2.24)]):      # las hojas que suben por el gablete y la flor de la punta
        V, N, T = cb.esfera(3, 5); k = .085 if i < 6 else .115; V = V * [k, k * 1.15, k * .8] * (1 + .2 * ru(V, 2.1, 1, 70 + i))[:, None] + [x + .05 * np.sign(x), y + .05, .55]; W, M = al_pedestal(V, cb.normales_malla(V, T)); c, r = piedra(W, M, 70 + i); s.pon(W, M, T, c, r, 'moldura')
    a = np.arange(9) * 2 * math.pi / 9; V = np.concatenate([np.stack([.10 * np.cos(a) * (1 + .22 * np.cos(3 * a + 1.57)), 1.78 + .10 * np.sin(a) * (1 + .22 * np.cos(3 * a + 1.57)), np.full(9, .508)], 1), [[0, 1.78, .508]]]); W, M = al_pedestal(V, np.tile([0, 0, 1.0], (10, 1))); s.pon(W, M, [(i, (i + 1) % 9, 9) for i in range(9)], C['negro'], .95, 'grieta')
    B = [(1.0, 1.72, .42, -1.05), (1.09, 1.76, .50, -1.10), (1.09, 1.86, .50, -1.10), (.72, 2.06, .20, -.78)]; nx, nz = 9, 5; V = []      # la cornisa: el labio y la falda que escurre la lluvia
    for x, y, za, zb in B: V += [(mez(-x, x, i / nx), y, za) for i in range(nx)] + [(x, y, mez(za, zb, i / nz)) for i in range(nz)] + [(-x, y, mez(zb, za, i / nz)) for i in range(nz + 1)]
    m = nx + 2 * nz + 1; V = np.array(V, float); V = np.concatenate([V[:3 * m], (V[2 * m:3 * m] + V[3 * m:]) / 2, V[3 * m:]]); V = V + .010 * ru(V, 5, 2, 81)[:, None] * [1, 1, 1]; F = []; N = []
    for i in range(4): q = cose_aros(np.arange(i * m, i * m + m), np.arange(i * m + m, i * m + 2 * m), False); F += q
    F = np.array(F, np.int32); g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); mal = (g * (V[F].mean(1) - [0, 1.80, -.3])).sum(1) < 0; F[mal] = F[mal][:, ::-1]; W, M = al_pedestal(V, cb.normales_malla(V, F)); c, r = piedra(W, M, 80, musgo=.55); s.pon(W, M, F, c, r, 'pedestal')
def cabo(s, o, r, al, dado, prende=False, lad=None):
    """Un cabo de sebo: el pie chorreado, el cuerpo y el borde comido por la llama."""
    d = np.random.default_rng(420 + dado); o = v3(o); lad = (d.uniform(-.06, .06), d.uniform(-.06, .06)) if lad is None else lad; n = 5; a = np.arange(n) * 2 * math.pi / n + d.uniform(0, 1); F = [(-.02, 1.70), (.14, 1.12), (1.0, .98), (.93, .55)]; V = np.concatenate([o + np.stack([lad[0] * u * al + np.cos(a) * r * w * (1 + .16 * d.uniform(-1, 1, n)), np.full(n, u * al) + .10 * r * d.uniform(-3, 1, n) * (u == 1.0), lad[1] * u * al + np.sin(a) * r * w * (1 + .16 * d.uniform(-1, 1, n))], 1) for u, w in F]); T = [q for i in range(3) for q in cose_aros(np.arange(i * n, i * n + n), np.arange(i * n + n, i * n + 2 * n))]; k = len(V); V = np.concatenate([V, [o + [lad[0] * al, al * .90, lad[1] * al]]]); T += [(3 * n + i, 3 * n + (i + 1) % n, k) for i in range(n)]; T = np.array(T, np.int32); N = cb.normales_malla(V, T)
    if (N[:2 * n] * (V[:2 * n] - o - [0, al * .5, 0]) * [1, 0, 1]).sum() < 0: T = T[:, ::-1].copy(); N = -N
    u = np.r_[np.repeat([q[0] for q in F], n), .9]; c = capa(tono(C['sebo'], len(V)), C['sebo2'], .85 * sua(.7, -.1, u) + .25 * (ru(V, 40, 2, 421) > .1)); c = capa(c, C['sebo'] * 1.12, .5 * sua(.8, 1, u)); c[-1] = C['honda']; c[-1 - n:-1] = C['sebo2']; s.pon(V, N, T, c * (.86 if prende else .70), .42, 'vela', bajo=-9); w = o + [lad[0] * al, al * .90, lad[1] * al]; e = w + [d.uniform(-.006, .006), .030, d.uniform(-.006, .006)]; V, N, T, U, A = cb.cordon([w, e], [.0055, .0035], 3); s.pon(V, N, T, C['negro'], .9, 'vela', bajo=-9)
    if prende: s.fuegos.append(e)
def charco(s, x, y, z, r, dado, n=9):
    a = np.arange(n) * 2 * math.pi / n; d = np.random.default_rng(440 + dado); R = r * (1 + .35 * d.uniform(-1, 1, n)); V = np.concatenate([np.stack([x + R * np.cos(a), np.full(n, y + .002), z + R * np.sin(a) * .8], 1), np.stack([x + R * .7 * np.cos(a), np.full(n, y + .014), z + R * .7 * np.sin(a) * .8], 1), [[x, y + .018, z]]]); T = cose_aros(np.arange(n), np.arange(n, 2 * n)) + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)]; T = np.array(T, np.int32); N = cb.normales_malla(V, T); T, N = (T, N) if N[-1, 1] > 0 else (T[:, ::-1].copy(), -N); s.pon(V, N, T, C['sebo2'] * (1 + .2 * ru(V, 18, 2, 441))[:, None], .40, 'vela')
def altar(s):
    """La mesa bajo el arco, y las velas de los que todavía vienen: catorce prendidas entre los cabos de las que ya no."""
    R = rz(gr(-2.2)); sillar(s, -.72, .72, .40, .98, .66, 1.02, 90, R, .02, 'pedestal', .4, musgo=.4); sillar(s, -.84, .84, .36, 1.06, 1.00, 1.10, 91, R, .022, 'pedestal', .28, musgo=.3, liquen=.6); y = lambda x: 1.10 - .038 * x
    for i, (x, z, r, al, p) in enumerate([(-.62, .62, .050, .30, 1), (-.40, .78, .055, .19, 1), (-.22, .55, .060, .42, 1), (.02, .74, .050, .25, 1), (.26, .56, .058, .37, 1), (.47, .80, .052, .16, 1), (.66, .60, .055, .27, 1), (-.52, .90, .045, .08, 0), (-.08, .93, .045, .10, 0), (.14, .90, .050, .06, 0), (.30, .88, .045, .13, 0), (-.72, .84, .045, .12, 0), (.72, .88, .048, .07, 0), (-.30, .94, .040, .07, 0), (-.08, .50, .045, .15, 0), (.50, .52, .042, .11, 0)]): cabo(s, (x, y(x), z), r, al, i, bool(p))
    for i, (x, z, r) in enumerate([(-.40, .78, .15), (.02, .76, .17), (.47, .82, .14), (-.66, .74, .12)]): charco(s, x, y(x), z, r, i)
    for i, (x, l, w) in enumerate([(-.44, .22, .050), (-.36, .13, .036), (.00, .30, .055), (.09, .17, .038), (.44, .20, .046), (.66, .12, .036)]):      # los chorros que bajan por el canto de la mesa
        q = y(x); P = np.array([(x, q + .010, 1.02), (x + .004, q + .004, 1.062), (x + .008, q - l * .45, 1.072), (x + .002, q - l, 1.070)]); V, N, T, U, A = cb.cordon(P, [w * .5, w * .55, w * .40, w * .55], 4, n=5, chato=.5, arriba=(0, .2, 1), punta=True); s.pon(V, N, T, capa(tono(C['sebo'], len(V)), C['sebo2'], .7 * (1 - U)) * .85, .42, 'vela')
    for i, (x, yy, z, r, al, p) in enumerate([(-.98, .73, .86, .055, .26, 1), (-.84, .73, 1.00, .050, .12, 0), (.98, .70, .92, .055, .21, 1), (.86, .70, 1.03, .045, .09, 0), (-.50, .46, 1.36, .055, .24, 1), (-.32, .455, 1.52, .050, .10, 0), (.04, .45, 1.42, .060, .31, 1), (.24, .445, 1.56, .055, .17, 1), (.46, .44, 1.34, .045, .10, 0), (-.12, .45, 1.60, .045, .07, 0), (-.20, .20, 2.12, .055, .20, 1), (.02, .20, 2.24, .045, .08, 0), (.52, .19, 2.06, .055, .15, 1), (.36, .19, 2.20, .045, .07, 0)]): cabo(s, (x, yy, z), r, al, 40 + i, bool(p))
    for i, (x, yy, z, r) in enumerate([(-.42, .455, 1.42, .17), (.13, .447, 1.48, .19), (-.12, .20, 2.16, .16), (.46, .19, 2.10, .14)]): charco(s, x, yy, z, r, 10 + i)
# ------------------------------------------------------------------ los dolientes (en metros, a tamaño de una persona, miran a +Z)
DE_PIE = np.array([[-1, 0, 0], [0, 0, 1], [0, 1, 0]], float)      # (un perfil cuyas secciones van de abajo hacia arriba: el alto es el frente)
def piel(b, P, veces=9):
    """Lleva cada punto a la superficie de lo ya esculpido: (lugar, normal)."""
    P = np.array(P, float)
    for _ in range(veces): P = P - b.n(P, .004) * np.clip(b.d(P), -.05, .05)[:, None]
    return P, b.n(P, .006)
class Manto:
    """Un volumen y sus pliegues: los lomos y las canales corren pegados a la tela, no en el aire."""
    def __init__(s, b): s.b, s.o = b, []
    def en(s, P, n=9): return piel(s.b, cb.curva(P, n))
    def lomo(s, P, r, sale=.42, par=False):
        for e in ((1, -1) if par else (1,)): Q, M = s.en(np.asarray(P, float) * [e, 1, 1]); R = np.interp(np.linspace(0, 1, len(Q)), np.linspace(0, 1, len(r)), r); s.o.append((Q - M * (R * (1 - sale))[:, None], R, 0))
        return s
    def canal(s, P, r=.026, am=.024, par=False):
        for e in ((1, -1) if par else (1,)): s.o.append((s.en(np.asarray(P, float) * [e, 1, 1])[0], r, am))
        return s
    def cose(s):
        for Q, r, am in s.o:
            if am: s.b.tubo(Q, [.003, .003], k=r * .85, op='surco', am=am * 1.35, pasos=3, n='pliegue')
            else: s.b.tubo(Q, r * 1.12, k=.016, pasos=3, n='pliegue')
        s.o = []; return s.b
def capuz(b, o, cabeceo, k=1.0, lado=0, cara=True):
    """La capucha honda, inclinada: el fondo negro, el ruedo grueso y apenas una cara de piedra adentro."""
    b.entra(rz(gr(-lado)) @ rx(gr(-cabeceo)), o, k); b.huevo((0, .120, .015), (.146, .168, .165), k=.05, n='capucha'); b.lonja((0, .112, .05), (0, .098, .150), .146, .134, (1, 0, 0), .94, k=.04, n='capucha'); b.hueso((0, .13, -.10), (0, -.04, -.17), .095, .070, k=.07, n='capucha')
    t = np.radians(np.linspace(-62, 242, 9)); b.tubo([(.124 * math.cos(a), .096 + .150 * math.sin(a), .196 + .012 * math.sin(a)) for a in t], [.021, .024, .026, .024, .021], k=.018, n='capucha'); b.huevo((0, .088, .235), (.100, .136, .140), k=.010, op='-', n='hueco')
    if cara: b.huevo((0, .082, .112), (.064, .092, .066), k=.004, n='cara'); b.tubo([(0, .118, .170), (0, .076, .192), (0, .058, .178)], [.009, .013, .008], k=.010, n='cara'); b.tubo([(-.044, .118, .152), (0, .128, .172), (.044, .118, .152)], [.008], k=.010, n='cara'); b.tubo([(-.022, .030, .164), (.022, .030, .164)], [.006], k=.008, n='cara')
    b.sale()
def reza():
    """El primero: sentado en los talones, las manos juntas y la cabeza vencida bajo la capucha. El manto cae de los hombros y se amontona en el piso."""
    b = Barro(); b.perfil([(-.02, .53, -.68, -.04, .475, 2.1, 2.1), (.03, .515, -.66, -.04, .465, 2.1, 2.1), (.09, .47, -.58, -.03, .415, 2.1, 2.1), (.20, .43, -.47, -.02, .365, 2.1, 2.1), (.33, .37, -.395, -.03, .335, 2.1, 2.1), (.47, .255, -.340, -.05, .305, 2.1, 2.1), (.64, .185, -.285, -.06, .280, 2.2, 2.1), (.80, .165, -.225, -.04, .262, 2.3, 2.1), (.90, .150, -.165, -.02, .235, 2.3, 2.1), (.985, .115, -.105, .0, .150, 2.1, 2.1), (1.03, .075, -.06, .0, .085, 2, 2)], R=DE_PIE, k=.02, n='manto')
    b.hueso((.215, .865, .0), (.300, .56, .10), .078, .092, k=.05, par=True, n='manto'); b.hueso((.300, .555, .11), (.088, .765, .330), .084, .056, k=.04, par=True, n='manto'); b.huevo((.190, .535, .245), (.066, .175, .098), rx(gr(-16)) @ rz(gr(20)), k=.04, par=True, n='manto')
    m = Manto(b); L = m.lomo; K = m.canal; L(((.17, .96, -.03), (.30, .62, -.07), (.37, .28, -.11), (.50, .0, -.16)), (.014, .026, .034, .050), par=True); L(((.10, .98, -.09), (.22, .60, -.23), (.27, .26, -.35), (.37, .0, -.54)), (.014, .028, .036, .052), par=True); L(((.02, .97, -.12), (.055, .58, -.31), (.07, .25, -.43), (.12, .0, -.68)), (.014, .026, .036, .052)); L(((-.06, .95, -.12), (-.085, .55, -.31), (-.09, .22, -.44), (-.15, .0, -.67)), (.012, .024, .034, .050))
    L(((.24, .50, .22), (.265, .27, .33), (.32, .0, .44)), (.018, .030, .046), par=True); L(((.09, .52, .24), (.10, .28, .40), (.12, .0, .52)), (.014, .026, .042), par=True); L(((.29, .74, .06), (.315, .56, .02), (.36, .30, .06), (.48, .0, .14)), (.012, .024, .032, .048), par=True); L(((.20, .62, .30), (.195, .48, .33), (.215, .37, .31)), (.012, .020, .014), par=True)
    K(((.24, .84, -.09), (.29, .45, -.16), (.33, .16, -.24), (.45, .0, -.36)), .030, .032, True); K(((.33, .44, -.02), (.375, .2, -.02), (.49, .0, -.02)), .028, .030, True); K(((-.015, .90, -.16), (-.012, .5, -.35), (-.01, .2, -.45), (-.015, .0, -.68)), .028, .032); K(((.15, .86, -.18), (.155, .5, -.29), (.17, .2, -.41), (.25, .0, -.62)), .028, .030, True); K(((.17, .40, .32), (.185, .2, .39), (.22, .0, .50)), .026, .028, True); K(((.0, .48, .26), (.0, .2, .44), (.0, .0, .53)), .028, .030)
    m.cose(); b.lonja((.022, .745, .345), (.013, .925, .412), .040, .020, (1, 0, 0), .55, k=.006, par=True, n='manos'); b.hueso((.032, .785, .392), (.013, .86, .424), .014, .011, k=.006, par=True, n='manos'); capuz(b, (0, .985, .03), 24); return b
def llora():
    """El otro: arrodillado un peldaño más abajo, caído sobre la grada de arriba, la frente en el antebrazo y una mano estirada hacia el altar."""
    b = Barro(); b.lineas((-.70, .0), (1, .34), [(-.72, .02), (-.66, .15), (-.54, .33), (-.36, .47), (-.14, .575), (.10, .70), (.27, .775), (.40, .765), (.50, .69)], [(-.72, -.03), (-.4, -.03), (-.1, -.03), (.12, -.03), (.26, .06), (.38, .24), (.50, .46)], [(0, .30, .12, 2.1, 2.6), (.15, .42, .16, 2.1, 2.8), (.35, .43, .25, 2.1, 2.8), (.55, .37, .40, 2.1, 2.6), (.74, .30, .60, 2.1, 2.3), (.90, .245, .68, 2.2, 2.1), (1, .16, .55, 2, 2)], k=.02, n='manto'); b.hueso((-.165, .665, .33), (.165, .665, .33), .092, .092, k=.07, n='manto')
    b.hueso((.215, .645, .35), (.268, .40, .62), .080, .080, k=.05, n='manto'); b.hueso((.268, .385, .62), (.165, .335, .95), .076, .050, k=.035, n='manto'); b.huevo((.225, .315, .79), (.092, .062, .170), ry(gr(-16)), k=.045, n='manto'); b.hueso((-.215, .645, .35), (-.270, .385, .58), .080, .080, k=.05, n='manto'); b.hueso((-.270, .375, .59), (.010, .345, .75), .074, .054, k=.035, n='manto'); b.huevo((-.150, .310, .68), (.160, .054, .092), ry(gr(-28)), k=.04, n='manto')
    m = Manto(b)
    for i, (z0, y0, dz) in enumerate(((-.40, .44, -.20), (-.22, .53, -.15), (-.05, .62, -.12), (.11, .71, -.08), (.25, .77, -.02))):
        for e in (-1, 1): j = .025 * math.sin(i * 2.4 + e * 1.3); m.lomo(((.03 * e, y0, z0), (.20 * e, y0 - .06, z0 - .02 + j), (.33 * e, y0 * .50, z0 + dz * .4 + j), (.44 * e, .0, z0 + dz + 2 * j)), (.010, .024, .034, .050)); m.canal(((.10 * e, y0, z0 + .085), (.25 * e, y0 - .10, z0 + .07 + j), (.35 * e, y0 * .45, z0 + dz * .4 + .08 + j), (.45 * e, .0, z0 + dz + .09)), .030, .032)
    for x in (-.13, .02, .16): m.lomo(((x * .6, .42, -.44), (x, .22, -.58), (x * 1.5, .0, -.72)), (.014, .030, .046))
    for x in (-.055, .09): m.canal(((x * .6, .42, -.46), (x, .2, -.60), (x * 1.4, .0, -.72)), .028, .030)
    m.lomo(((.30, .47, .55), (.315, .38, .70), (.22, .36, .90)), (.012, .020, .012)); m.lomo(((.18, .40, .66), (.17, .39, .80), (.15, .38, .92)), (.010, .018, .010)); m.lomo(((-.30, .46, .52), (-.24, .40, .66), (-.08, .39, .74)), (.012, .020, .012)); m.cose(); b.lonja((.155, .336, .965), (.140, .308, 1.075), .038, .037, (0, 1, .15), .44, k=.010, n='manos')
    for i, x in enumerate((-.030, -.010, .011, .031)): b.tubo([(.140 + x, .309, 1.075), (.137 + x * 1.35, .307, 1.128), (.135 + x * 1.5, .290, 1.168 - .014 * abs(i - 1.4))], [.0125, .0115, .0090], k=.004, n='manos')
    b.tubo([(.110, .314, .995), (.080, .302, 1.042), (.072, .292, 1.075)], [.014, .013, .010], k=.006, n='manos'); capuz(b, (.0, .640, .47), 62, .98, 10, False); return b
FIGURA = {}
def talla_fina(b, tris, h, medio=7000, fino=None, ho_=12, hueco=True, peso=None):
    """Del barro a pocos triángulos sin perder los pliegues: primero parejo y después juntando puntos donde menos se nota (los lomos y las canales quedan). Devuelve V, N, T y lo que se le pida (hondura, adentro de la capucha, parte)."""
    V, N, T = b.cocer(h); ho = cb.hondura(V, N, T, ho_); hay = lambda *L: [x for x in L if x in b.nom]; q = b.cual(V, [hay('capucha', 'hueco', 'cara'), hay('manos') or hay('manto'), hay('manto', 'pliegue')])[0]; ad = np.zeros(len(V))
    if hueco and 'hueco' in b.nom: hu = b.A[b.nom['hueco'][0]]; r = np.linalg.norm(((V - hu[4:7]) @ hu[12:21].reshape(3, 3).T) / (hu[7:10] * 1.06), axis=1); ad = sua(1.12, .98, r); ad = ad * (1 - .72 * (b.cual(V, [['cara'], hay('capucha', 'hueco', 'manto')])[0] == 0)) if 'cara' in b.nom else ad
    X, M, F, D = cb.pareja(V, N, T, medio, 1 + .8 * (q == 0) + 1.6 * (q == 1) if fino is None else fino(V, q), dict(h=ho, a=ad, q=q)); F = cb.colapsa(X, M, F, tris, peso=None if peso is None else peso(X)); u = np.zeros(len(X), bool); u[F.ravel()] = True; ix = np.cumsum(u) - 1; return X[u], M[u], ix[F].astype(np.int32), D['h'].ravel()[u], D['a'].ravel()[u], D['q'].ravel()[u]
def figura(n, tris=1480, h=.0085):
    if (n, tris) not in FIGURA: FIGURA[(n, tris)] = talla_fina(dict(reza=reza, llora=llora)[n](), tris, h)
    return FIGURA[(n, tris)]
def doliente(s, n, o, giro, k=1.17, dado=0, tris=1480, lad=0):
    V, N, T, ho, ad, _ = figura(n, tris); R = ry(gr(giro)) @ rz(gr(lad)); V = V * k; V[:, 1] = np.where(V[:, 1] < .02, V[:, 1] - .03, V[:, 1]); W, M = V @ R.T + v3(o), N @ R.T; W = W + M * (.006 * ru(W, 13, 3, 500 + dado))[:, None]; c, r = piedra(W, M, 90 + dado, np.clip(-ho * 2.0, 0, 1), musgo=1.15, suelo=o[1]); c = capa(c * .74, C['clara'] * .92, .34 * np.clip(ho * 1.3, 0, 1)); c = capa(c, C['agua'] * .8, .55 * sua(.0, .4, ru(W * [1, .16, 1] + dado, 9, 3, 501))); c = capa(c, C['negro'], .88 * ad); s.pon(W, M, T, c, r, 'doliente'); return R
def velada():
    """La doliente de pie: el velo cae de la cabeza al piso y deja adivinar la frente, los párpados, la nariz y las manos juntas. 1,72 de alto."""
    b = Barro(); b.perfil([(-.03, .35, -.38, -.02, .40, 2, 2), (.04, .325, -.355, -.02, .372, 2, 2), (.14, .270, -.300, -.02, .315, 2, 2), (.40, .218, -.240, -.02, .255, 2, 2), (.75, .190, -.200, -.01, .228, 2, 2), (1.0, .180, -.172, .0, .212, 2.1, 2), (1.14, .182, -.160, .0, .222, 2.2, 2), (1.25, .164, -.156, .0, .226, 2.2, 2), (1.33, .134, -.152, .0, .204, 2, 2), (1.40, .112, -.144, .0, .172, 2, 2), (1.47, .104, -.132, .01, .142, 2, 2), (1.54, .108, -.112, .015, .122, 2, 2), (1.61, .112, -.090, .02, .108, 2, 2), (1.67, .100, -.062, .025, .084, 2, 2), (1.71, .070, -.022, .025, .050, 2, 2), (1.727, .035, .012, .024, .018, 2, 2)], R=DE_PIE, k=.02, n='manto')
    b.hueso((.200, 1.215, .0), (.240, .985, .075), .058, .060, k=.05, par=True, n='manto'); b.hueso((.240, .98, .08), (.060, 1.075, .205), .056, .046, k=.05, par=True, n='manto'); b.lonja((0, 1.03, .205), (0, 1.165, .218), .060, .040, (1, 0, 0), .72, k=.03, n='manos')
    # la cara, como se ve debajo de una tela mojada: las cuencas, los párpados cerrados, la nariz fina, la boca y el mentón
    b.huevo((0, 1.552, .078), (.070, .104, .074), rx(gr(8)), k=.026, n='cara'); b.huevo((.0315, 1.567, .160), (.023, .0135, .022), rz(gr(-6)), k=.014, op='-', par=True, n='cara'); b.huevo((.0310, 1.561, .134), (.0175, .0105, .0125), k=.007, par=True, n='cara'); b.tubo([(0, 1.590, .148), (0, 1.556, .161), (0, 1.533, .167)], [.0085, .0105, .0125], k=.018, n='cara'); b.huevo((0, 1.528, .156), (.0175, .0095, .0150), k=.012, n='cara')
    b.huevo((0, 1.4965, .147), (.0215, .0080, .0105), k=.010, n='cara'); b.tubo([(-.022, 1.4975, .156), (.022, 1.4975, .156)], [.002], k=.005, op='surco', am=.004); b.huevo((0, 1.468, .134), (.024, .0165, .0175), k=.016, n='cara'); b.huevo((.047, 1.532, .118), (.018, .016, .016), k=.018, par=True, n='cara')
    m = Manto(b); L, K = m.lomo, m.canal
    for x0, x1, x2, x3, z0, z1, z2, r in ((.128, .190, .228, .300, .060, .085, .110, .9), (.095, .120, .152, .200, .105, .160, .180, 1.0), (.140, .212, .246, .345, .0, -.01, .0, 1.0), (.120, .168, .196, .270, -.08, -.12, -.15, 1.0), (.045, .072, .086, .115, -.13, -.16, -.21, 1.0)):
        for e in (1, -1): j = .018 * math.sin(x3 * 40 + e); L(((x0 * e, 1.46, z0), (x1 * e, 1.22, z1), ((x1 + x2) / 2 * e + j, .85, (z1 + z2) / 2), (x2 * e + j, .45, z2), (x3 * e + 2 * j, .0, z2 * 1.55)), (.006, .012 * r, .020 * r, .025 * r, .038 * r))
    for e in (1, -1): j = .016 * e; L(((.040 * e, .98, .19), (.052 * e + j, .70, .185), (.060 * e + j, .40, .20), (.080 * e, .0, .32)), (.010, .018, .022, .034))
    for x0, x1, x2, z0, z1 in ((.150, .190, .250, .125, .150), (.082, .108, .140, .18, .20), (.215, .245, .330, .04, .055), (.195, .225, .310, -.075, -.08), (.115, .145, .190, -.15, -.18), (.0, .0, .0, .19, .21), (.0, .0, .0, -.17, -.22)):
        for e in ((1, -1) if x0 else (1,)): K(((x0 * e, .96, z0), (x1 * e, .68, (z0 + z1) / 2), (x1 * e * 1.05, .40, z1), (x2 * e, .0, z1 * 1.5)), .026, .026)
    L(((.150, 1.37, .075), (.105, 1.27, .140), (.0, 1.215, .170), (-.10, 1.235, .150)), (.006, .010, .012, .006)); L(((-.150, 1.35, .08), (-.095, 1.215, .152), (.0, 1.145, .186), (.10, 1.165, .165)), (.006, .010, .012, .006))      # (las que cruzan el pecho, de hombro a hombro)
    return m.cose()

# ------------------------------------------------------------------ lo que se cayó, lo que cuelga y lo que creció
def en_contra(L): L = np.asarray(L, float); return L if cr2(L, np.roll(L, -1, 0)).sum() > 0 else L[::-1].copy()
def pedazo(s, L, hoyo, R, o, dado, basto=.42):
    """Un pedazo del brazo caído, con su talla cortada por la rotura. En el sistema de la cruz, llevado a su sitio."""
    L, H = en_contra(L), en_contra(hoyo); c0 = np.r_[L.mean(0), 0]; Lo = orilla(L, .13); ro = np.where(np.abs(Lo[:, 0] - L[:, 0].mean()) < basto * np.ptp(L[:, 0]))[0]; ro = ro[np.abs(Lo[ro, 1]) < .36]; V, N, T, h, cl = losa_tallada(L, Z0, Z1, [H], .13, .036, HO, .012, dado, True, ro); j = cl == 3; V[j, 0] += .05 * ru(V[j], 9, 2, 342 + dado); f = lambda V, N: ((V - c0) @ R.T + v3(o), N @ R.T); W, M = f(V, N); c, r = piedra(W, M, 30 + dado, h, musgo=.8); c = capa(c, C['rota'] * (1 + .25 * ru(W, 14, 2, 343))[:, None], .75 * j); s.pon(W, M, T, c, r, 'cruz')
    mapa = trapecio((-1.43, -.345), (-.62, -.245), (-.62, .245), (-1.43, .345)); V, N, T, h = junta(panel_nudo(mapa, 3, 2, (((3, 2), 'h'),), .070, Z1, Z1 - HO, .011, .060)); T = T[dentro(V[T].mean(1)[:, :2], H)]; W, M = f(V, N); c, r = piedra(W, M, 30 + dado, .85 * h, musgo=.6); c = capa(c, C['clara'], .26 * (h < .05)); s.pon(W, M, T, c, r, 'nudo')
def arco_caido(s, a0, a1, n, R, o, dado): V, N, T, h = junta(aro(a0, a1, n, (1, 1), dado)); a = math.radians((a0 + a1) / 2); c0 = v3(1.05 * math.cos(a), YC + 1.05 * math.sin(a), 0); W, M = (V - c0) @ R.T + v3(o), N @ R.T; c, r = piedra(W, M, 50 + dado, .85 * h); s.pon(W, M, T, c, r, 'aro')
def caido(s):
    """El brazo izquierdo, al pie, en dos pedazos, y dos trozos del aro."""
    pedazo(s, [(-1.54, -.43), (-1.49, -.475), (-1.10, -.42), (-1.04, -.25), (-1.15, -.08), (-1.02, .10), (-1.11, .26), (-1.05, .41), (-1.49, .475), (-1.54, .43)], [(-1.43, -.345), (-1.19, -.315), (-1.13, -.22), (-1.24, -.07), (-1.11, .10), (-1.20, .24), (-1.15, .31), (-1.43, .345)], ry(gr(-24)) @ rx(gr(-52)) @ rz(gr(63)), (-1.78, .315, 2.36), 1)
    pedazo(s, [(-1.01, .40), (-1.06, .25), (-.97, .10), (-1.10, -.08), (-.99, -.25), (-1.05, -.41), (-.80, -.38), (-.90, -.20), (-.80, -.05), (-.91, .10), (-.76, .22), (-.84, .30), (-.74, .37)], [(-.98, .275), (-1.0, .23), (-.92, .09), (-1.03, -.09), (-.94, -.24), (-.96, -.28), (-.88, -.265), (-.95, -.18), (-.86, -.05), (-.95, .10), (-.84, .22), (-.88, .262)], ry(gr(28)) @ rx(gr(-68)) @ rz(gr(-32)), (-.80, .085, 2.74), 2)
    arco_caido(s, 146, 186, 4, ry(gr(38)) @ rz(gr(-54)) @ rx(gr(-14)), (-2.30, .42, 1.20), 7); arco_caido(s, 148, 190, 4, ry(gr(-34)) @ rx(gr(-74)) @ rz(gr(-62)), (.62, .070, 2.84), 8)
def cadena(s, P, r=.042, dado=0, fin=None):
    """Eslabones de verdad, uno de frente y otro de canto, por una línea."""
    P = np.asarray(P, float); lg = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); m = max(2, int(lg / (r * 2.15))); Q = cb.curva(P, m + 1); d = np.random.default_rng(600 + dado); V = []; T = []; N = []; a = np.arange(6) * math.pi / 3 + math.pi / 6
    for i in range(m):
        c = (Q[i] + Q[i + 1]) / 2; t = uni(Q[i + 1] - Q[i]); u = uni(np.cross(t, (0, 0, 1)) + 1e-6); n = np.cross(u, t); g = gr((38 if i % 2 else -46) + d.uniform(-16, 16)); u, n = u * math.cos(g) + n * math.sin(g), n * math.cos(g) - u * math.sin(g); k = len(V)
        for w, h_, o in ((.86, 1.50, 0), (.34, .92, .16)): V += [c + u * r * w * math.cos(x) + t * r * h_ * math.sin(x) + n * r * o for x in a]; N += [uni(n * (1 if n[2] > 0 else -1) + .5 * (u * math.cos(x) + t * math.sin(x)) * (1 if o == 0 else -.4)) for x in a]
        T += cose_aros(np.arange(k, k + 6), np.arange(k + 6, k + 12))
    V, N, T = np.array(V), np.array(N), np.array(T, np.int32); c = capa(tono(C['hierro'], len(V)), C['oxido'], sua(-.1, .4, ru(V, 11, 3, 601))); s.pon(V, N, T, c * (1 + .25 * ru(V, 60, 1, 602))[:, None], .55, 'cadena', .45); return Q[-1]
def jiron(s, a, b, largo, dado=0, nu=5, nv=9, viento=(-.25, .10), pliegues=2.6, onda=.045, roto=.35):
    """Un jirón del sudario: cuelga de la línea a-b, con sus pliegues, la punta hecha tiras y el agua que lo oscurece."""
    d = np.random.default_rng(620 + dado); a, b = v3(a), v3(b); l = b - a; no = uni(np.cross(l, (0, -1, 0))); no = no if no[2] > 0 else -no; u, v = np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1); f = d.uniform(0, 6.28); lar = largo * (1 - roto * np.abs(np.sin(u * 5.3 + f)) * d.uniform(.5, 1, nu + 1)); V = []; UV = []
    for y in v:
        for i, x in enumerate(u): an = mez(1.0, .92, y ** .7) * (1 + .13 * math.sin(y * 7 + f)); w = onda * (.35 + y) * math.sin(x * pliegues * 2 * math.pi + f + y * 1.4); V.append(a + l * (.5 + (x - .5) * an) + no * w + v3(viento[0] * y ** 1.7 * lar[i], -lar[i] * y * (1 - .06 * y), viento[1] * y ** 1.7 * lar[i]) + d.uniform(-1, 1, 3) * .010); UV.append((x, y))
    V, UV = np.array(V), np.array(UV); T = []; q = nu + 1
    for j in range(nv):
        for i in range(nu):
            if j > nv * .55 and d.random() < .16 + .30 * (j / nv - .5): continue      # (comido por los años)
            k = j * q + i; T += [(k, k + 1, k + q + 1), (k, k + q + 1, k + q)]
    T = np.array(T, np.int32); N = cb.normales_malla(V, T); N = np.where((N[:, 2] < 0)[:, None], -N, N); n1 = ru(V, 7, 3, 621); c = capa(tono(C['lino'], len(V)), C['lino2'], .9 * sua(.15, 1.0, UV[:, 1] + .45 * n1)); c = capa(c, C['lino2'] * .55, .75 * sua(.1, -.6, np.sin(UV[:, 0] * pliegues * 2 * math.pi + f + UV[:, 1] * 1.4))); c = capa(c, C['musgo'], .4 * sua(.2, .5, ru(V, 12, 2, 622)) * UV[:, 1]); s.pon(V, N, T, c, .86, 'sudario')
def cae_en(s, P, tope, salvo=('musgo', 'cadena', 'sudario', 'vela', 'grieta', 'cascote')):
    """Para cada (x, z), lo más alto de la escultura que quede por debajo de tope (-9 si no hay nada)."""
    P = np.asarray(P, float); h = np.full(len(P), -9.0); lo, hi = P.min(0) - .01, P.max(0) + .01
    for p in s.L:
        if p.nombre in salvo or not len(p.T): continue
        A, B, D = (p.V[p.T[:, i]] for i in range(3)); X = np.stack([A, B, D]); k = (X[:, :, 0].max(0) > lo[0]) & (X[:, :, 0].min(0) < hi[0]) & (X[:, :, 2].max(0) > lo[1]) & (X[:, :, 2].min(0) < hi[1]) & (X[:, :, 1].min(0) < tope)
        if not k.any(): continue
        A, B, D = A[k], B[k], D[k]; a, b = (B - A)[:, [0, 2]], (D - A)[:, [0, 2]]; q = cr2(a, b); ok = np.abs(q) > 1e-9; A, B, D, a, b, q = A[ok], B[ok], D[ok], a[ok], b[ok], q[ok]
        for i, x in enumerate(P): o = x - A[:, [0, 2]]; u, w = cr2(o, b) / q, cr2(a, o) / q; y = A[:, 1] + u * (B - A)[:, 1] + w * (D - A)[:, 1]; m = (u >= -1e-6) & (w >= -1e-6) & (u + w <= 1 + 1e-6) & (y < tope); h[i] = max(h[i], y[m].max()) if m.any() else h[i]
    return h
def mata(s, o, r, al, dado, n=9, sube=.14):
    """Un cojín de musgo: una mancha despareja que se acomoda a la piedra donde nació (y se asoma por el canto), con la orilla baja y las puntas más claras."""
    d = np.random.default_rng(640 + dado); a = np.arange(n) * 2 * math.pi / n + d.uniform(0, 1); f1, f2, f3 = d.uniform(0, 6.3, 3); f = lambda a: np.clip(1 + .34 * np.sin(2 * a + f1) + .24 * np.sin(3 * a + f2) + .10 * np.sin(5 * a + f3), .42, 1.7); c = v3(o)[[0, 2]]; e = a + math.pi / n
    A = np.stack([np.cos(a) * r * f(a), np.sin(a) * r * .85 * f(a)], 1); B = np.stack([np.cos(e) * r * .58 * f(e), np.sin(e) * r * .50 * f(e)], 1); Q = np.concatenate([A, B, d.uniform(-.12, .12, (1, 2)) * r]); h = cae_en(s, c + Q, o[1] + sube)
    for _ in range(6): m = h < o[1] - .085; Q[m] *= .80; h = np.where(m, cae_en(s, c + Q, o[1] + sube), h)
    h = np.where(h < o[1] - .085, o[1], h); P = c + Q; y = h + np.r_[np.full(n, -.006), al * d.uniform(.50, 1.0, n), al * 1.05]; V = np.stack([P[:, 0], y, P[:, 1]], 1); T = np.array(cose_aros(np.arange(n), np.arange(n, 2 * n)) + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)], np.int32); N = cb.normales_malla(V, T); T, N = (T, N) if N[-1, 1] > 0 else (T[:, ::-1].copy(), -N)
    k = ru(V, 26, 2, 641) + d.uniform(-.25, .25, len(V)); c = mez(C['musgo'], C['musgo2'], sua(-.3, .4, k)[:, None]) * (1 + .30 * k)[:, None]; c[n:] = capa(c[n:], hexa('#6a6638'), .55 * sua(.0, .5, k[n:])); c[:n] = capa(c[:n] * .60, C['agua'], .35); s.pon(V, N, T, c, .92, 'musgo')
def piedrita(s, o, r, dado): V, N, T = cb.esfera(3, 6); V = V * v3(r * 1.25, r * .8, r) * (1 + .30 * ru(V, 1.4, 1, 650 + dado))[:, None] @ ry(dado * 1.7).T + v3(o); N = cb.normales_malla(V, T); c, ro = piedra(V, N, 100 + dado); s.pon(V, N, T, c, ro, 'cascote')
def cuelga(s):
    """Las cadenas con que quisieron enderezarla y lo que quedó del sudario que le pusieron."""
    g = lambda *P: al_mundo(np.array([(x, YC + y, z) for x, y, z in P])); abajo = lambda q, l, w=(0, 0): [q, q + [w[0] * .3, -l * .5, w[1] * .3 + .02], q + [w[0], -l, w[1]]]
    P = g((1.17, .47, .05), (1.165, .455, .27), (1.15, .10, .285), (1.13, -.30, .28), (1.12, -.46, .26)); q = cadena(s, P, .052, 1); e = cadena(s, abajo(P[-1], 1.45, (-.03, .03)), .052, 2)
    P = g((-.42, -.66, .20), (-.36, -.70, .285), (-.10, -.86, .295), (.18, -.94, .295), (.40, -.92, .285), (.46, -.90, .18)); cadena(s, P, .052, 3); P = g((.455, -.96, .12), (.44, -.99, .285), (.15, -1.10, .30), (-.18, -1.06, .30), (-.43, -.96, .285)); cadena(s, P, .052, 4); cadena(s, abajo(P[-1], 1.05, (-.06, .05)), .052, 5)
    q = lambda x, y, z: g((x, y, z))[0]      # (varias tiras y no un trapo entero: así se rompe la silueta y el viento las separa)
    jiron(s, q(-.92, .12, .14), q(-.68, .02, .25), 2.20, 1, 3, 10, (-.46, .06), 1.3, .050); jiron(s, q(-.74, .02, .27), q(-.50, -.12, .30), 1.62, 11, 3, 8, (-.22, .16), 1.2, .045); jiron(s, q(-.86, .20, .20), q(-.60, .06, .29), 1.08, 12, 3, 6, (-.52, .20), 1.4, .045)
    jiron(s, e + [-.23, .03, .02], e + [.04, .05, .04], 1.34, 2, 3, 8, (-.30, .06), 1.3, .045); jiron(s, e + [-.02, .05, -.02], e + [.22, .06, .0], .92, 13, 3, 6, (-.12, .10), 1.2, .040); P = g((-.66, .80, .10)); cadena(s, abajo(P[0], .62, (-.04, .02)), .048, 6); jiron(s, P[0] + [-.15, -.62, .02], P[0] + [.11, -.60, .03], .98, 3, 3, 7, (-.36, .06), 1.3, .040)
def crecido(s):
    g = lambda x, y, z: al_mundo(np.array([[x, YC + y, z]]))[0]; p = lambda x, y, z: al_pedestal(np.array([[x, y, z]]))[0]
    for i, (o, r, al) in enumerate([(g(1.28, .455, -.02), .18, .040), (g(.98, .395, .08), .13, .035), (g(.72, .345, -.05), .12, .035), (g(-.70, .36, .02), .12, .035), (g(-.36, 1.78, .05), .19, .035), (g(.42, 1.70, .02), .17, .032), (g(.62, .905, .0), .12, .030), (p(-.78, 1.90, .22), .17, .06), (p(.62, 1.90, .30), .13, .05), (p(.95, 1.86, -.1), .12, .05), ((-2.20, .20, 2.10), .17, .06), ((-1.10, .20, 2.30), .13, .045), ((2.18, .17, 1.70), .18, .06), ((1.62, .43, 1.45), .14, .05), ((-1.68, .46, .52), .15, .05), ((1.20, .70, .30), .13, .05), ((1.02, .17, 2.34), .12, .04), ((-1.24, .73, .10), .13, .05)]): mata(s, o, r, al, i)
    for i, (x, y, z, r) in enumerate([(-2.42, .02, 2.72, .13), (-1.32, .03, 2.78, .10), (-.30, .02, 2.62, .075), (2.30, .03, 2.62, .14), (.88, .02, 2.66, .08), (2.62, .02, 1.70, .12), (-2.66, .02, 1.85, .11), (-1.05, .22, 2.02, .06), (1.75, .21, 1.98, .065)]): piedrita(s, (x, y, z), r, i)
def ofrendas(s):
    """La santa velada adentro del arco y las dos calaveras que alguien le trajo."""
    V, N, T, ho, ad, _ = talla_fina(velada(), 300, .010, 5000); R = RP @ ry(gr(-6)); W = V * .56 @ R.T + al_pedestal(np.array([[.0, .41, .10]]))[0]; M = N @ R.T; c, r = piedra(W, M, 84, np.clip(-ho * 1.6, 0, 1), musgo=.2, liquen=.4); c = capa(c, C['clara'] * 1.1, .55 * np.clip(ho * 1.3, 0, 1) + .15); s.pon(W, M, T, c, r, 'santa')
    import calaveras as ca
    z = ca.Pieza(0); z.calavera((-.86, .520, 1.50), 14, -20, -9, 0, 1.30, None, (1, -3), None, 61, .6, dn=4); z.calavera((.80, .262, 2.16), -16, -22, 12, 0, 1.30, None, (0, 3), None, 62, .7, dn=4)
    for t in z.L: t.nombre = 'calavera'; t.grupo[:] = 0; s.L.append(t)
def arma(que='todo'):
    s = Obra(); t = time.time()
    if que in ('cabeza', 'todo'): gran_cruz(s)
    if que in ('pie', 'todo'): gradas(s); pedestal(s); altar(s); ofrendas(s); caido(s); doliente(s, 'reza', (-1.40, .455, 1.02), 84, 1.17, 1, 1480, 2); doliente(s, 'llora', (1.66, .185, 1.92), -142, 1.17, 2, 1480)
    if que in ('cabeza', 'todo'): cuelga(s)
    if que == 'todo': crecido(s)
    if que == 'dolientes': doliente(s, 'reza', (-.6, 0, 0), 55, 1); doliente(s, 'llora', (.6, 0, 0), -55, 1, 1)
    for p, a, b in zip(s.L, cb.oclusion([(p.V, p.N, p.T) for p in s.L], .035, .9), cb.oclusion([(p.V, p.N, p.T) for p in s.L], .02, .22)): p.ao = np.clip(.10 + .90 * a * (.35 + .65 * b), 0, 1)
    for p in s.L:      # (lo que es una lámina o un alambre se taparía solo)
        if p.nombre in ('sudario', 'cadena', 'grieta', 'musgo'): p.ao = np.clip(.55 + .45 * p.ao, 0, 1) if p.nombre != 'sudario' else np.clip(.72 + .28 * p.ao, 0, 1)
    print(f'  armada en {time.time() - t:.0f} s'); return s
SOMBRA = dict(cruz=720, aro=230, grada=330, pedestal=230, moldura=190, doliente=720, santa=0, sudario=130, vela=0, nudo=0, voces=0, grieta=0, calavera=40, musgo=0, cascote=0)      # (triángulos de la malla de la sombra por clase: lo tallado no hace silueta)
def aliviana(L):
    m = {}
    for p in L: m[p.nombre] = m.get(p.nombre, 0) + len(p.T)
    for p in L:
        if p.nombre == 'cadena': k = np.arange(len(p.V) // 12) * 12; p.T2 = np.concatenate([np.stack([k, k + 1, k + 3], 1), np.stack([k, k + 3, k + 4], 1)]).astype(np.int32); continue      # (dos triángulos por eslabón)
        q = SOMBRA.get(p.nombre, 0) * len(p.T) / m[p.nombre]; p.T2 = cb.colapsa(p.V, p.N, p.T, max(2, int(q))) if q > 0 else p.T[:0]
    return L
def ficha_quieta(ident, alto, nota, V, F, **q): return dict(dict(id=ident, talla=1.0, alto=round(float(alto), 3), adorno=True, quieta=True, nota=nota, variantes=V, fuegos=F, acciones=dict(quieto=dict(clip='quieto', mezcla=0))), **q)
def escribe_quieta(ident, L, V, F, nota, **q):
    """El archivo de una escultura: un hueso, un cuadro, dos mallas."""
    P = cb.juntar(L); E = cb.Esqueleto().pon('root', None, (0, 0, 0)).cerrar(); alto = P.V[:, 1].max(); quieto = dict(n='quieto', dur=1.0, fps=1, bucle=True, raiz=np.zeros((2, 3)), q=np.tile([0, 0, 0, 1.0], (2, 1, 1))); cb.escribir_c3d(f'{cb.SALIDA}/{ident}.c3d', ident, alto, P, E, [quieto], extra=dict(variantesDe=V)); cb.escribir_ficha(ident, ficha_quieta(ident, alto, nota, V, F, **q))
def exportar():
    s = arma('todo'); aliviana(s.L); g = lambda x, y, z: [round(float(q), 3) for q in al_mundo(np.array([[x, YC + y, z]]))[0]]; pos = [dict(p=g(1.36, .48, .02)), dict(p=g(-.74, .37, .05)), dict(p=g(.02, 2.02, .01))]; escribe_quieta('cruz_paramo', s.L, [dict(n='entera', grupos=[], peso=1)], [dict(p=[round(float(x), 3) for x in f]) for f in s.fuegos], 'La Gran Cruz: 8,3 m desde el piso, la huella mide 5,5 x 5,2 m y se hunde 12 cm. Vencida seis grados hacia su izquierda (+X). `fuegos`: la punta de cada mecha, en metros. `posaderos`: donde se puede parar un cuervo.', posaderos=pos); print(len(s.fuegos), 'mechas')
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    if q == 'exportar': exportar()
    if q == 'ver':
        import collections
        que = sys.argv[2] if len(sys.argv) > 2 else 'todo'; luz = sys.argv[3] if len(sys.argv) > 3 else 'noche'; s = arma(que); P = cb.juntar(s.L); cu = collections.Counter(); [cu.update({p.nombre: len(p.T)}) for p in s.L]; print(que, len(P.T), 'triángulos', dict(cu), len(P.V), 'puntos', np.round(P.V.min(0), 2), np.round(P.V.max(0), 2))
        if que == 'cabeza': cb.guardar(cb.pegar([cb.foto(P, 0, 30, 175, (760, 900), (.15, 5.6, 0), 2, luz, piso=False), cb.foto(P, 0, 30, 330, (760, 900), (.2, 6.25, .1), 2, luz, piso=False)], 2), cb.TMP + f'/x_cabeza_{luz}.png')
        else: cb.guardar(cb.pegar([cb.foto(P, 0, 30, 175, (980, 900), (0, 1.2, .4), 2, luz), cb.foto(P, 0, 30, 330, (980, 900), (0, 1.35, .6), 2, luz)] if que == 'pie' else [cb.foto(P, 0, 30, 95, (640, 960), (.1, 3.6, .5), 2, luz), cb.foto(P, 35, 12, 95, (640, 960), (.1, 3.9, .5), 2, luz), cb.foto(P, -40, 25, 95, (640, 960), (.1, 3.6, .5), 2, luz)], 3), cb.TMP + f'/x_{que}_{luz}.png')
        if que == 'dolientes': cb.guardar(cb.pegar([cb.foto(P, a, 25, 420, (900, 620), (0, .5, 0), 2, luz) for a in (0, 90, 180, 270)], 2), cb.TMP + f'/x_dolientes_{luz}.png')
