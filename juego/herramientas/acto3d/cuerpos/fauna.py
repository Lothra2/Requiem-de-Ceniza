"""La fauna chica del valle (28 dic 2026): lo que comparten `rata.py` y `gallina.py`. Cuerpos de 400 a 900 triángulos y un solo nivel (la liviana es la misma), hechos a mano por anillos.
`Chico`: un cuerpo por números. x y z guinada cabeceo alabeo la cadera; cada `suelto` [(hueso, número, eje)] un giro; y por pata _x _y _z (dónde pisa respecto de su sitio, en el mundo), _t (el pie inclinado) y _s con _a (0 a 1: suelta, colgando del cuerpo a `_a` grados).
"""
import math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al
from comun_bestias import v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; o = ma.onda; esp = lambda p: v3(p) * [-1, 1, 1]

class Chico:
    def __init__(s, E, patas, sueltos=(), pistas=(), escalas=(), dedo=0.0):
        s.dedo = dedo; s.E = E; s.lejos, s.anota, s.anotaE = {}, [], []; s.su = {}; [s.su.setdefault(E[n], []).append((q, e)) for n, q, e in sueltos]; s.pistas = [(E[n], q) for n, q in pistas]; s.escalas = [(E[n], q) for n, q in escalas]; s.P, s.de = {}, {}
        for k, (h, c, polo) in patas.items():      # huesos (dos, o tres si tiene pie), dónde termina el segundo, y para dónde sale la coyuntura
            i = [E[n] for n in h]; a, b, c = E.a[i[0]], E.a[i[1]], v3(c); d1, d2 = uni(b - a), uni(c - b); n = uni(np.cross(d1, d2)); s.P[k] = dict(i=i, a=a, b=b, c=c, l1=float(np.linalg.norm(b - a)), l2=float(np.linalg.norm(c - b)), M1=ma.marco(d1, n).T, M2=ma.marco(d2, n).T, polo=v3(polo)); s.de.update({q: (k, j) for j, q in enumerate(i)})
    def posar(s, p):
        E, g, r = s.E, lambda k, d=0.0: float(p.get(k, d)), math.radians; n = len(E); R, O = [None] * n, [None] * n; raiz = v3(g('x'), g('y'), g('z')); ex = {i: v3(g(q + '_x'), g(q + '_y'), g(q + '_z')) for i, q in s.pistas}; s.anotaE.append([(g(q + '_e', 1),) * 3 for _, q in s.escalas]); G = dict(x=rx, y=ry, z=rz); gu = ry(r(g('guinada')))
        for i in range(n):
            f = E.p[i]
            if f < 0: R[i], O[i] = gu @ rx(r(g('cabeceo'))) @ rz(r(g('alabeo'))), E.a[i] + raiz; continue
            if i in s.de and s.de[i][1] > 0: continue
            O[i] = O[f] + R[f] @ (E.a[i] - E.a[f] + ex.get(i, 0)); Q = R[f]
            if i in s.de:
                k, _ = s.de[i]; m = s.P[k]; t = r(g(k + '_t')); H = m['c'] + v3(g(k + '_x'), g(k + '_y'), g(k + '_z')); A = O[i]; w = g(k + '_s'); al_ = (m['l1'] + m['l2']) * .998
                if w > 0: Hs = A + Q @ rx(r(g(k + '_a'))) @ (m['c'] - m['a']) * g(k + '_l', 1); H = H + (Hs - H) * w
                H = v3(H[0], max(H[1], .004 if len(m['i']) < 3 else m['c'][1] + s.dedo * math.sin(max(0.0, t))), H[2]) if not p.get('hondo') else H; d = float(np.linalg.norm(H - A)); s.lejos.update({k: max(s.lejos.get(k, 0), d - al_)} if d > al_ and w <= 0 else {}); e = uni(H - A); po = ma.slerp(R[E.p[i]], gu, .5) @ m['polo']; po = uni(po - e * (po @ e)); B, H2 = ma.codo(A, H, m['l1'], m['l2'], po); nn = uni(np.cross(B - A, H2 - B)); R[i], R[m['i'][1]], O[m['i'][1]] = ma.marco(B - A, nn) @ m['M1'], ma.marco(H2 - B, nn) @ m['M2'], B
                if len(m['i']) > 2: j = m['i'][2]; O[j] = H2; R[j] = ma.slerp(gu @ rx(t), Q @ rx(t), w)
                continue
            for q, e in s.su.get(i, ()): Q = Q @ (G[e](r(g(q))) if isinstance(e, str) else al.en_eje(e, r(g(q))))
            R[i] = Q
        s.O, s.R = O, R; s.anota.append([ex[i] for i, _ in s.pistas]); return raiz, np.stack([R[i] if E.p[i] < 0 else R[E.p[i]].T @ R[i] for i in range(n)])
def ciclo(claves):
    """Claves de un bucle (fase, {numero: valor}) que da la vuelta sin pasarse."""
    from scipy.interpolate import PchipInterpolator as Pc
    q, F = {}, {}
    for t, d in claves: [q.setdefault(k, []).append((t, v)) for k, v in d.items()]
    for k, L in q.items(): t, v = np.array([a for a, _ in L]), np.array([b for _, b in L], float); F[k] = (lambda f, v=v: float(v[0])) if len(t) < 2 else Pc(np.r_[t - 1, t, t + 1], np.r_[v, v, v])
    return lambda f: {k: float(g(f % 1)) for k, g in F.items()}
def pisar(p, f, fases, apoyo, largo, alto, centro=None, talon=0):
    """Los pies de una marcha: cada uno se queda clavado en el piso que corre y vuelve por el aire."""
    for k, f0 in fases.items():
        z, y, u = ma.pisada(f - f0, apoyo, largo * apoyo, alto, .45, .42, .42); p[k + '_z'] = p.get(k + '_z', 0) + z + (centro or {}).get(k, 0); p[k + '_y'] = p.get(k + '_y', 0) + y
        if talon and u >= 0: p[k + '_t'] = talon * math.sin(math.pi * u) ** 1.1      # (los dedos planos mientras pisa; en el aire cuelgan)
    return p
def patina(B, clip, largo, fases, apoyo):
    """Cuánto resbala cada pie apoyado (milímetros por cuadro)."""
    n = len(clip['q']) - 1; v = largo / n; r = {}
    for k, f0 in fases.items():
        m = B.P[k]; i = m['i'][1]; X = []
        for c in range(n + 1): O, R = al.pose(B.E, clip, c); X.append(O[i] + R[i] @ (m['c'] - m['b']))
        r[k] = round(1000 * max([0] + [float(np.linalg.norm(X[c + 1] - X[c] + [0, 0, v])) for c in range(n) if 0 < (c / n - f0) % 1 < apoyo and 0 < ((c + 1) / n - f0) % 1 < apoyo and ((c + 1) / n - f0) % 1 > (c / n - f0) % 1]), 1)
    return r
def anillos(E, C, R, lados, pinta, pesos, grupo=0, mat=(.8, 0, .05, 0), punta=.6, eje=(1, 0, 0), nombre='cuerpo', gira=0.0):
    """Un cuerpo por anillos: centros, radios (ancho, alto), la pintura (V, N, cuál, ángulo) y los pesos (V) -> [(hueso, cuánto)...] por punto."""
    V, N, T, T2, ix, an = al.manga(C, R, lados, eje, None, 1, punta, gira); c = np.clip(pinta(V, N, ix, an), 0, 1); H, W = pesos(V); return cb.Trozo(V, N, T, c, mat, H, W, 0, grupo, T2=T, nombre=nombre)
def reparte(E, nombres, cortes, eje=2, blando=.02):
    """Pesos a lo largo de un eje: nombres de atrás para adelante y dónde pasa de uno al otro."""
    def f(V):
        z = V[:, eje]; W = np.zeros((len(V), 4)); H = np.tile([E[n] for n in nombres] + [0] * (4 - len(nombres)), (len(V), 1)); g = [np.ones(len(V))] + [sua(c - blando, c + blando, z) for c in cortes] + [np.zeros(len(V))]
        for j in range(len(nombres)): W[:, j] = g[j] - g[j + 1]
        return H, W
    return f
def hoja(E, L, P, hueso, col, grupo=0, mat=(.8, 0, .2, 0), nombre='hoja', N=None):
    """Un polígono de una sola cara (la materia se pinta de los dos lados): cresta, oreja, pluma."""
    P = np.asarray(P, float); n = uni(np.cross(P[1] - P[0], P[2] - P[0])); a = np.linalg.norm(n); ex = uni(P[1] - P[0]); ey = np.cross(n, ex); T = np.array(al.triangula([(q @ ex, q @ ey) for q in P]), np.int32); n = n if N is None else uni(N); T = T if (np.cross(P[T[0, 1]] - P[T[0, 0]], P[T[0, 2]] - P[T[0, 0]]) @ n) > 0 else T[:, ::-1].copy(); L.append(cb.Trozo(P, np.tile(n, (len(P), 1)), T, np.clip(col, 0, 1), mat, *cb.pegado(len(P), E[hueso]), 0, grupo, T2=T, nombre=nombre)); return L[-1]
def bola(E, L, c, r, hueso, col, grupo=0, mat=(.8, 0, .05, 0), filas=3, gajos=6, F=None, nombre='bola', parte=0):
    V, N, T = cb.esfera(filas, gajos); F = np.eye(3) if F is None else F; r = np.broadcast_to(np.asarray(r, float), 3); X = v3(c) + (V * r) @ F; N = uni((N / r) @ F); L.append(cb.Trozo(X, N, T, np.clip(col(X, N) if callable(col) else col, 0, 1), mat, *cb.pegado(len(V), E[hueso]), parte, grupo, T2=T, nombre=nombre)); return L[-1]
def tubo(E, L, Q, r, hueso, col, grupo=0, lados=4, mat=(.7, 0, .05, 0), punta=.6, nombre='tubo', pesos=None, eje=(1, 0, 0)):
    V, N, T, T2, ix, an = al.manga(Q, r, lados, eje, None, 1, punta); H, W = cb.pegado(len(V), E[hueso]) if pesos is None else pesos(V, ix); L.append(cb.Trozo(V, N, T, np.clip(col(V, ix) if callable(col) else col, 0, 1), mat, H, W, 0, grupo, T2=T, nombre=nombre)); return L[-1]
def ver(L, ident, vistas, clips=None, **k):
    P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', {n: sum(v[0] for (g_, _), v in r.items() if g_ in [0] + g) for n, g in k['variantes'].items()}); return P
