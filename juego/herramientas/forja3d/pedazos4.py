"""Los pedazos en que revienta Hjaldur en su película (ui/escenas3d/a4_trono.ts, la toma a4_rompe): su cuerpo de verdad, vuelto hielo y cortado por planos al azar con la fractura de concha del
hielo. Afuera queda lo que era (la cara, la mano, las pieles, el cuero), adentro hielo; más una lluvia de esquirlas. Cada pedazo es un hueso.   $PY pedazos4.py   (escribe set_t4_pedazos.fj)"""
import sys, os, math, numpy as np
from numba import njit
import forja as f, hjaldur as hj, exportar as ex
from forja import bola, Pieza
from hjaldur import P, KC, KH, MR, JP, _u, _suav
dado = np.random.default_rng(31); CAB = P['cabeza']
# ------------------------------------------------------------------ lo que era: cada parte con su campo, de qué es (0 piel, 1 cuero, 2 pieles, 3 barba) y dónde está
@njit(cache=True, fastmath=True)
def dormida(x, y, z):   # la cara con los ojos cerrados
    ex, ey, ez = abs(x) - .0345, y + .0668, z - .0002; q = math.sqrt(ex * ex + ey * ey + ez * ez) - .0151; return min(hj.cara(x, y, z), q + .0011 * math.exp(-((ez + .0044 - 9 * ex * ex) / .0009) ** 2))
def _cab(fn): C = f._campos(fn)[3]; return lambda p: C((p - CAB) / KC) * KC
def _di(fn): C = f._campos(fn)[3]; return lambda p: C(p)
def abierta():
    """La mano que soltó: los dedos a medio cerrar, cada uno un poco más que el de al lado."""
    J = JP.copy(); G = math.pi / 180
    for i, (fl, ab, la) in enumerate((((14, 26, 18), 5, 1.0), ((27, 38, 24), 1, 1.07), ((42, 48, 28), -4, 1.0), ((38, 52, 30), -11, .84))):
        p = J[i + 1, 0].copy(); an = 0.0
        for k, l_ in enumerate((.0410, .0340, .0290)): an += fl[k] * G; p = p + np.array([math.sin(ab * G) * math.cos(an), math.sin(an), -math.cos(ab * G) * math.cos(an)]) * l_ * la; J[i + 1, k + 1] = p
    J[0] = [(.0230, .0040, -.0280), (.0520, .0150, -.0520), (.0730, .0280, -.0790), (.0790, .0430, -.1040)]; return J
def _mano(l, J=JP):
    A = MR[l].T @ (P['codo_' + l] - P['mano_' + l]) * ([1, 1, 1] if l == 'd' else [-1, 1, 1]); C = f._campos(hj.campo_mano(J, A))[3]; s = np.array([1.0 if l == 'd' else -1.0, 1, 1]); return lambda p: C((p - P['mano_' + l]) @ MR[l] / KH * s) * KH
b_ = lambda *q: np.array(q, float).reshape(2, 3); PARTES = [('cara', 0, _cab(dormida), b_(-.18, -.33, 1.48, .18, .10, 1.93)), ('barba', 3, _cab(hj.barba), b_(-.18, -.33, 1.30, .18, -.05, 1.74)), ('bigote', 3, _cab(hj.bigote), b_(-.15, -.33, 1.38, .15, -.18, 1.66)), ('pelo', 3, _cab(hj.pelo), b_(-.18, -.25, 1.29, .18, .15, 1.94)),
    ('casaca', 1, _di(hj.casaca), b_(-.42, -.28, .80, .42, .30, 1.66)), ('mangas', 1, _di(hj.mangas), b_(-.56, -.42, .86, .56, .20, 1.62)), ('manto', 2, _di(hj.manto), b_(-.70, -.40, 1.10, .70, .46, 1.88)), ('cinto', 1, _di(hj.cinto), b_(-.34, -.30, .86, .34, .32, 1.11)), ('piernas', 1, _di(hj.piernas), b_(-.36, -.16, .20, .36, .24, 1.02)), ('botas', 1, _di(hj.botas), b_(-.40, -.32, -.01, .40, .22, .45)),
    ('mano_d', 0, _mano('d'), np.stack([P['mano_d'] - .22, P['mano_d'] + .22])), ('mano_i', 0, _mano('i'), np.stack([P['mano_i'] - .22, P['mano_i'] + .22]))]
SUELTA = [('mano_i', 0, _mano('i', abierta()), np.stack([P['mano_i'] - .34, P['mano_i'] + .34])), PARTES[5]]   # la mano abierta con su manga
def cuerpo(p, cual=False, partes=None):
    a, b = p.min(0), p.max(0); d = np.full(len(p), 9.0); t = np.zeros(len(p), int)
    for n, m, fn, ca in partes or PARTES:
        if (ca[0] > b + .02).any() or (ca[1] < a - .02).any(): continue
        i = np.flatnonzero(((p > ca[0]) & (p < ca[1])).all(1))
        if not len(i): continue
        v = np.empty(len(i)); 
        for j in range(0, len(i), 400000): v[j:j + 400000] = fn(np.ascontiguousarray(p[i[j:j + 400000]]))
        k = v < d[i]; d[i[k]] = v[k]; t[i[k]] = m
    return (d, t) if cual else d
# ------------------------------------------------------------------ las regiones: cada hueso con sus cápsulas
cz = lambda x, y, z: CAB + np.array([x, y, z]) * KC; REG = {'cabeza': [(cz(0, .0, -.12), cz(0, .02, .09), .150)], 'pecho': [((-.17, .04, 1.41), (.17, .04, 1.41), .20), ((0, .05, 1.30), (0, .05, 1.20), .22)], 'pelvis': [((-.10, .05, 1.00), (.10, .05, 1.00), .20)]}
for l, s in (('i', 1), ('d', -1)): REG['brazo_' + l] = [(P['hombro_' + l], P['codo_' + l], .11)]; REG['ante_' + l] = [(P['codo_' + l], P['mano_' + l], .080)]; REG['mano_' + l] = [(P['mano_' + l] + (P['mano_' + l] - P['codo_' + l]) * .06, P['mano_' + l] + (P['mano_' + l] - P['codo_' + l]) * .36, .078)]; REG['muslo_' + l] = [(P['cadera_' + l], P['rodilla_' + l], .13)]; REG['pierna_' + l] = [(P['rodilla_' + l], P['tobillo_' + l], .10)]; REG['pie_' + l] = [(P['tobillo_' + l] - [0, 0, .02], P['tobillo_' + l] + [s * .03, -.15, -.07], .080)]
NR = list(REG)
def _seg(p, a, b): a, b = np.asarray(a, float), np.asarray(b, float); u = b - a; t = np.clip((p - a) @ u / (u @ u), 0, 1); return np.linalg.norm(p - a - t[:, None] * u, axis=1)
def regiones(p): return np.stack([np.min([_seg(p, a, b) - r for a, b, r in REG[n]], 0) for n in NR], 1)
def campo_region(p, r): D = regiones(p); o = D.copy(); o[:, r] = 9; return .5 * (D[:, r] - o.min(1))
# ------------------------------------------------------------------ los cortes: un plano con su concha (el cuenco que deja el golpe y sus ondas)
class Corte:
    def __init__(s, n, p, k=1.0): s.n = _u(np.asarray(n, float)); s.d = float(s.n @ p); s.c = np.asarray(p, float) + np.cross(s.n, _u(dado.normal(size=3))) * dado.uniform(.02, .12); s.a = dado.uniform(.006, .017) * dado.choice([-1, 1]) * k; s.R = dado.uniform(.12, .26); s.f = dado.random() * 6.28; s.o = dado.uniform(90, 170); s.k = k
    def __call__(s, p):
        r = np.linalg.norm(p - s.c, axis=1); q = np.minimum(r / s.R, 1.6); return p @ s.n - s.d + s.a * q * q + s.k * (.0022 * np.sin(r * s.o + s.f) * np.exp(-q * 1.1) + .0045 * RU(p * 11.0 + s.f) + .0016 * RU(p * 37.0))
@njit(cache=True, fastmath=True)
def _ru(P):
    o = np.empty(len(P))
    for i in range(len(P)): o[i] = f.ruido(P[i, 0], P[i, 1], P[i, 2])
    return o
RU = lambda p: _ru(np.ascontiguousarray(p, dtype=float))
TAM = .34
def partir(pts, planos, meta, L):
    """Corta por el lado largo, con el plano torcido, hasta que cada pedazo llega a su tamaño (que sale al azar: pocos grandes, muchos medianos)."""
    c = pts.mean(0); w, v = np.linalg.eigh(np.cov((pts - c).T)); e = v[:, 2]; l = np.ptp((pts - c) @ e)
    if l <= meta or len(pts) < 60: L.append((pts, planos)); return
    n = _u(e + _u(dado.normal(size=3)) * abs(dado.normal()) * .62); k = Corte(n, c + e * dado.uniform(-.20, .20) * l); s = k(pts); tam = lambda: float(np.clip(TAM * math.exp(dado.normal() * .42), .13, .56))
    for q, g in ((s < 0, 1.0), (s >= 0, -1.0)):
        if q.sum() > 25: partir(pts[q], planos + [(k, g)], tam(), L)
# ------------------------------------------------------------------ un pedazo: el cuerpo y sus cortes, en malla
def solido(pts, planos, r, tris, nombre=None, partes=None):
    from skimage.measure import marching_cubes; import fast_simplification as fs
    a, b = pts.min(0) - .035, pts.max(0) + .035; h = float(np.clip((b - a).max() / 46, .0034, .0078)); n = np.ceil((b - a) / h).astype(int) + 1; G = np.stack(np.meshgrid(*[a[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
    F = np.max([g * k(G) for k, g in planos] + ([] if partes else [campo_region(G, r)]), 0); i = F < h * 3; F[i] = np.maximum(F[i], cuerpo(G[i], partes=partes)); F = np.pad(F.reshape(n), 1, constant_values=.05); V, T, _, _ = marching_cubes(F, 0.0); V = V * h + a - h; T = T[:, ::-1].astype(np.int32)
    # el trozo más grande (lo suelto de un pelo no va)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; m = len(V); _, co = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(m, m)), directed=False); g = np.bincount(co[T[:, 0]]).argmax(); T = T[co[T[:, 0]] == g]; u = np.unique(T); i = np.full(m, -1); i[u] = np.arange(len(u)); V, T = V[u], i[T].astype(np.int32)
    if len(T) > tris: V, T = fs.simplify(V.astype(np.float32), T, 1 - tris / len(T), agg=4); V, T = V.astype(float), T.astype(np.int32)
    campos = [lambda p: cuerpo(p, partes=partes), (lambda p: np.full(len(p), -9.0)) if partes else (lambda p: campo_region(p, r) + .006 * RU(p * 16.0))] + [(lambda p, k=k, g=g: g * k(p)) for k, g in planos]; val = np.stack([c(V) for c in campos], 1); q = val.argmax(1); N = np.zeros_like(V); e = .0016
    for j, c in enumerate(campos):
        i = q == j
        if i.any(): N[i] = _u(np.stack([c(V[i] + d) - c(V[i] - d) for d in np.eye(3) * e], 1))
    o = val.copy(); o[np.arange(len(V)), q] = -9; bo = -o.max(1); _, t = cuerpo(V, True, partes); fu = q == 0; mat = np.where(fu, 12, 11); p = Pieza(nombre or 'trozo', V, N, T, mat, uv=V[:, [0, 2]], calor=np.where(fu, (t + .5) / 5, np.clip(1 + val[:, 0] / .055, 0, 1)), var=np.clip(bo / .06, 0, 1)); p.ao = np.ones(len(V)); p.curva = np.ones(len(V)); return p
def esquirla(c, L):
    """Una esquirla: un puñado de planos al azar alrededor de un punto, chata y filosa. Cada cara con su medio, para saber cuánto falta para el canto."""
    from scipy.spatial import HalfspaceIntersection, ConvexHull; k = dado.integers(7, 11); D = _u(dado.normal(size=(k, 3))); D = np.concatenate([D, np.eye(3), -np.eye(3)]); es = np.array([1.0, dado.uniform(.38, .75), dado.uniform(.16, .42)]) * L * .5; d = np.concatenate([dado.uniform(.55, 1.0, k), np.full(6, 1.25)])
    if L < .036: D, d = np.concatenate([D[:3], np.array([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) / 3 ** .5]), np.r_[d[:3], dado.uniform(.5, .8, 4)]   # (las menudas, con pocas caras)
    A = D / es; H = HalfspaceIntersection(np.concatenate([A, -d[:, None]], 1), np.zeros(3)); X = H.intersections; X = X[~np.isnan(X).any(1)]; hu = ConvexHull(X); R = np.linalg.qr(dado.normal(size=(3, 3)))[0]; R = R * np.sign(np.linalg.det(R)); V, N, T, va = [], [], [], []
    gr = {}
    for s, eq in zip(hu.simplices, hu.equations): gr.setdefault(tuple(np.round(eq, 3)), set()).update(s)
    for eq, s in gr.items():
        s = np.array(list(s)); n = np.array(eq[:3]); m = X[s].mean(0); a = _u(X[s[0]] - m); b = np.cross(n, a); s = s[np.argsort(np.arctan2((X[s] - m) @ b, (X[s] - m) @ a))]; o = len(V); q = X[s]; r = min(np.linalg.norm(np.cross(q[i] - m, _u(q[(i + 1) % len(q)] - q[i]))) for i in range(len(q))); V.append(m); N.append(n); va.append(r)
        for v in q: V.append(v); N.append(_u(n + _u(v) * .28)); va.append(0.0)
        T += [(o, o + 1 + i, o + 1 + (i + 1) % len(q)) for i in range(len(q))]
    V, N = np.array(V) @ R.T + c, np.array(N) @ R.T; T = np.array(T, np.int32); ch = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); mal = (ch * N[T[:, 0]]).sum(1) < 0; T[mal] = T[mal][:, ::-1]; p = Pieza('esquirla', V, N, T, 11, uv=V[:, [0, 2]], calor=np.full(len(V), .35 * dado.random() ** 2), var=np.clip(np.array(va) / .06, 0, 1)); p.ao = np.ones(len(V)); p.curva = np.full(len(V), min(1.0, max(.14, L / .10))); return p   # (curva: qué tan grande es, para la astilla del canto)
def tiras(q, cada):
    """Las tiras de una pieza de pelo, de a una: sus triángulos (van seguidos)."""
    T = q.T; m = np.maximum.accumulate(T.max(1)); co = np.flatnonzero(np.r_[True, T.min(1)[1:] > m[:-1]]); L = np.split(T, co[1:]); si = dado.random(len(L)) < cada; return [t for t, k in zip(L, si) if k]
def hacer(ruta='set_t4_pedazos', foto=False):
    import time; t0 = time.time(); X = dado.uniform((-.62, -.40, 0.0), (.62, .46, 1.94), (300000, 3)); d, t = cuerpo(X, True); X = X[d < -.003]; re = regiones(X).argmin(1); print('adentro', len(X), f'{time.time() - t0:.0f} s', flush=True); TR = []
    # la cabeza, cortada a mano: la mitad con el ojo y la ceja, la otra, la barba con la boca, y atrás
    c1 = Corte((.93, -.12, .34), cz(.031, -.10, -.010), .5); c2 = Corte((-.16, -.10, .98), cz(0, -.10, -.0475), .4); c3 = Corte((.10, -.97, .20), cz(0, -.022, .02), .7); c4 = Corte((.2, -.3, .93), cz(0, -.07, -.165), .8); c6 = Corte((.16, .22, .96), cz(-.03, -.10, .064), .6)
    for r, n in enumerate(NR):
        pts = X[re == r]
        if n == 'cabeza':
            s = np.stack([c(pts) for c in (c1, c2, c3, c4, c6)], 1); g = lambda *q: np.logical_and.reduce([s[:, i] * k > 0 for i, k in q]); H = [('cara', [(0, -1), (1, 1), (2, 1), (4, -1)]), (None, [(0, -1), (1, 1), (2, 1), (4, 1)]), ('cara2', [(0, 1), (1, 1), (2, 1)]), ('barba', [(1, -1), (2, 1), (3, 1)]), (None, [(2, -1)]), (None, [(1, -1), (2, 1), (3, -1)])]
            for nm, q in H: i = g(*q); TR.append((r, nm, pts[i], [((c1, c2, c3, c4, c6)[j], -k) for j, k in q]))
        elif n == 'mano_i': a = P['mano_i']; e = _u(P['codo_i'] - a); V = a + dado.uniform(-.30, .30, (90000, 3)); c5 = Corte(e, a + e * .115, .8); V = V[(cuerpo(V, partes=SUELTA) < -.002) & (c5(V) < 0) & (np.linalg.norm(V - a, axis=1) < .34)]; TR.append((r, n, V, [(c5, 1.0)]))
        elif n in ('mano_d', 'pie_i'): TR.append((r, n, pts, []))
        else:
            L = []; partir(pts, [], .34 if n in ("pecho", "pelvis") else .30, L); TR += [(r, None, p, q) for p, q in L]
    print('pedazos', len(TR), flush=True); Q = {p.nombre: p for p in hj.armar(False)}; print('cuerpo', f'{time.time() - t0:.0f} s', flush=True); L, H, Z = [], [dict(n='raiz', p=-1, a=[0, 0, 0])], []; r5 = lambda v: [round(float(q), 4) for q in v]; dirs = np.array([(math.cos(i * 2.39996) * math.sqrt(1 - z * z), math.sin(i * 2.39996) * math.sqrt(1 - z * z), z) for i, z in enumerate(np.linspace(-.93, .93, 14))])
    def poner(p, b, nm, V=None):
        V = p.V if V is None else V; c = V.mean(0); i = len(H); H.append(dict(n=f't{i}', p=-1, a=r5(c))); p.huesos = np.tile([[i, 0, 0, 0]], (len(p.V), 1)); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1)); L.append(p); s = np.unique((V @ dirs.T).argmax(0)); Z.append(dict(b=b, r=round(float(np.linalg.norm(V - c, axis=1).mean()), 4), h=[r5(v - c) for v in V[s]], **(dict(k=nm) if nm else {}))); return i
    PE = [(q, tiras(q, ca)) for q, ca in ((Q['pelos_manto'], .13), (Q['pelos_barba'], .34), (Q['pelos_bigote'], .66), (Q['pelos_pelo'], .16))]; PE = [(q, L_, (q.raiz if q.nombre == 'pelos_manto' else q.V)[np.array([t.min() for t in L_])]) for q, L_ in PE]; cab = 0
    for r, nm, pts, pl in TR:
        l = np.ptp(pts, 0).max(); tr = {'cara': 2600, 'cara2': 1700, 'barba': 1300, 'mano_i': 2600, 'mano_d': 1700, 'pie_i': 1100}.get(nm, 900 if l > .30 else 460 if l > .17 else 250); p = solido(pts, pl, r, tr, nm, SUELTA if nm == 'mano_i' else None); i = poner(p, NR[r], nm); cab += len(p.V)
        for q, TI, R in PE:   # las tiras de pelo que nacen en este pedazo
            j = np.flatnonzero(((R > pts.min(0) - .03) & (R < pts.max(0) + .03)).all(1))
            if not len(j): continue
            F_ = np.max([g * c(R[j]) for c, g in pl] + [campo_region(R[j], r)], 0); j = j[F_ < -.003]
            if len(j) < 4: continue
            T = np.concatenate([TI[k] for k in j]); u, T = np.unique(T, return_inverse=True); s = Pieza('pelo', q.V[u], q.N[u], T.reshape(-1, 3).astype(np.int32), int(q.mat[0]), uv=q.uv[u], calor=q.calor[u], var=q.var[u]); s.curva = q.curva0[u] if hasattr(q, 'curva0') and len(q.curva0) == len(q.V) else q.curva[u]; s.ao = np.ones(len(u)); s.huesos = np.tile([[i, 0, 0, 0]], (len(u), 1)); s.pesos = np.tile([[1.0, 0, 0, 0]], (len(u), 1)); L.append(s)
    ne = 132 + 150; tm = np.r_[.020 + .085 * dado.random(132) ** 2.6, .012 + .022 * dado.random(150)]   # y una lluvia de las menudas
    for j in range(ne): k = dado.integers(len(X)); poner(esquirla(X[k], tm[j]), NR[re[k]], None)
    print('solidos', cab, 'pelo', sum(len(p.V) for p in L if p.nombre == 'pelo'), 'esquirlas', sum(len(p.V) for p in L if p.nombre == 'esquirla'), f'{time.time() - t0:.0f} s', flush=True)
    for p in L: p.T2 = p.T
    if os.environ.get('MIRAR'): np.savez(os.environ['MIRAR'], **{f'{p.nombre}_{q}': getattr(p, q) for p in L if p.nombre in ('cara', 'cara2', 'barba', 'mano_i', 'mano_d', 'pie_i') for q in 'VNT'}, **{f'{p.nombre}_m': p.mat for p in L if p.nombre in ('cara', 'cara2', 'barba', 'mano_i', 'mano_d', 'pie_i')})
    lv = ex.liviana; ex.liviana = lambda p, k: p.T; ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/' + ruta + '.fj'), L, H, dict(id=ruta, telas=[], trozos=Z)); ex.liviana = lv
if __name__ == '__main__': hacer()
