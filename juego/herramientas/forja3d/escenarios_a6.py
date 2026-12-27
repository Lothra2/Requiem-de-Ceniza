"""La nave ahogada de Ysmeral (película del acto 6: ui/escenas3d/a6_campana.ts): el piso hundido, los pilares partidos, el ventanal del ábside, el anillo de agua del tañido y los pedazos de bronce.
    $PY escenarios_a6.py <nombre>[,<nombre>] [foto]      nombres: piso, pilar, roto, arco, vitral, anillo, trozo, banco. Salen a mov/forja/set_a6_<nombre>.fj
La materia la pinta la tarjeta: MAT_NAVE en ui/escenas3d/a6_nave.ts. 0 el piso bajo el agua, 1 la piedra mojada, 2 el vidrio, 3 el plomo, 4 el agua del anillo, 5 el bronce roto, 6 la madera podrida."""
import sys, os, math, numpy as np
from numba import njit, prange
import forja as f, exportar as ex
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza
from escenarios_a2 import llano, h1
SAL = '/tmp/w/forja/campana'
# ------------------------------------------------------------------ el piso de la nave: damero de losas de 1,2 m que el mar levantó y hundió, con arena en las juntas
@njit(cache=True, fastmath=True)
def piso_h(x, y):
    L = 1.2; i, j = math.floor(x / L), math.floor(y / L); fx, fy = x - (i + 0.5) * L, y - (j + 0.5) * L; e = 0.5 * L - max(abs(fx), abs(fy)); s = i * 53 + j * 131 + 900; h = 0.050 * (h1(s) - 0.5) + 0.045 * (h1(s + 1) - 0.5) * fx + 0.045 * (h1(s + 2) - 0.5) * fy - (0.14 if h1(s + 5) > 0.90 else 0.0)
    h -= 0.060 * suave(0.022, -0.004, e + 0.012 * ruido(x * 6, y * 6, 1.0)); a, b, _ = celdas(x * 1.1, y * 1.1, 0.4, 3); h -= 0.030 * suave(0.035, 0.0, b - a) if h1(s + 8) > 0.6 else 0.0
    ar = 0.10 * suave(0.05, 0.55, ruido(x * 0.35, y * 0.35, 6.0) + 0.25 * ruido(x * 1.4, y * 1.4, 2.0)); return max(h, ar - 0.045 + 0.006 * math.sin((x + 0.5 * ruido(x, y, 0.0)) * 34.0) * suave(0.0, 0.06, ar)) + 0.004 * fbm(x * 4, y * 4, 0.0, 3)
@njit(parallel=True, fastmath=True)
def _altos(X, Y):
    H = np.empty(X.shape)
    for i in prange(X.shape[0]):
        for j in range(X.shape[1]): H[i, j] = piso_h(X[i, j], Y[i, j])
    return H
# ------------------------------------------------------------------ el pilar: ocho columnillas alrededor de un alma, con su base, sus anillos y la costra de percebes hasta donde llega la marea
@njit(cache=True, fastmath=True)
def _haz(x, y, z, r0):
    a = math.atan2(y, x); k = math.floor(a / 0.78539816 + 0.5) * 0.78539816; R = math.sqrt(x * x + y * y); u, v = R * math.cos(a - k), R * math.sin(a - k); gr = 0.118 if int(math.floor(a / 0.78539816 + 0.5)) % 2 == 0 else 0.088
    d = max(R - r0 * 0.86, -1.0); return une(d, math.sqrt((u - r0) ** 2 + v * v) - gr, 0.022)
@njit(cache=True, fastmath=True)
def _costra(x, y, z, alto):   # percebes: racimos de conos chatos, tupidos abajo y sueltos arriba
    c, _, h = celdas(x * 13.0, y * 13.0, z * 13.0, 21); m = suave(alto, alto * 0.35, z + 0.35 * ruido(x * 2.2, y * 2.2, z * 1.4)) ; p = suave(0.52, 0.10, c) - 0.55 * suave(0.17, 0.05, c); return 0.030 * p * suave(0.75 - m, 0.95 - m * 0.9, h) * m
@njit(cache=True, fastmath=True)
def _piedra(x, y, z): return 0.008 * fbm(x * 2.4, y * 2.4, z * 2.4, 4) + 0.0035 * fbm(x * 13, y * 13, z * 13, 3) + 0.045 * max(0.0, ruido(x * 1.8 + 4, y * 1.8, z * 1.5) - 0.40)
@njit(cache=True, fastmath=True)
def pilar(x, y, z):   # 9,4 m: se pierde arriba
    R = math.sqrt(x * x + y * y); d = max(_haz(x, y, z, 0.44), -0.62 - z, z - 9.4); b = max(max(abs(x) * 0.92 + abs(y) * 0.38, abs(y) * 0.92 + abs(x) * 0.38) - 0.74, z - 0.16, -0.62 - z); b = une(b, math.sqrt(max(0.0, R - 0.60) ** 2 + (z - 0.24) ** 2) - 0.075 if R > 0.3 else 9.0, 0.03); b = une(b, max(R - 0.62, abs(z - 0.32) - 0.10), 0.03); d = une(d, b, 0.03)
    for zz in (3.35, 6.6): d = une(d, math.sqrt(max(0.0, R - 0.55) ** 2 + (z - zz) ** 2) - 0.052, 0.012); d = une(d, math.sqrt(max(0.0, R - 0.55) ** 2 + (z - zz - 0.13) ** 2) - 0.032, 0.012)
    h = z / 0.62; j = abs(h - math.floor(h + 0.5)) * 0.62; d += 0.009 * suave(0.013, 0.0, j); return d - _costra(x, y, z, 1.7) + _piedra(x, y, z)
@njit(cache=True, fastmath=True)
def roto(x, y, z):   # partido a los 3 m, en diagonal, hilada por hilada
    c = 2.9 + 0.55 * x - 0.75 * y + 0.55 * ruido(x * 2.2, y * 2.2, 0.0); k = math.floor(z / 0.31); c2 = c + 0.14 * (h1(k * 17 + math.floor(math.atan2(y, x) * 1.9) * 5) - 0.5); return max(pilar(x, y, z), (z - c2) * 0.75 + 0.03 * fbm(x * 6, y * 6, z * 6, 3))
# ------------------------------------------------------------------ el ventanal del ábside (mira a -Y): 9 m de ancho y 12 de alto; tres lancetas y una rosa de seis lóbulos, y lo que falta
@njit(cache=True, fastmath=True)
def _ojiva(x, z, R, c, z0):   # menos de 0 adentro del vano apuntado (medio ancho R - c), con las jambas derechas debajo de z0
    X = abs(x); return math.sqrt((X + c) ** 2 + (z - z0) ** 2) - R if z > z0 else X - (R - c)
G0, GR, GC, GZ = 2.55, 5.10, 2.55, 5.3   # medio ancho del vano, radio del arco, centro y arranque
@njit(cache=True, fastmath=True)
def _traza(x, z):   # la tracería en el plano: menos de 0 en la piedra
    g = _ojiva(x, z, GR, GC, GZ); X = abs(x); t = 9.0
    for cx in (-1.62, 0.0, 1.62):
        la = _ojiva(x - cx, z, 1.36, 0.62, 4.55); t = min(t, abs(la) - 0.075); hu = min(math.sqrt((abs(x - cx) - 0.26) ** 2 + (z - 4.66) ** 2) - 0.335, math.sqrt((x - cx) ** 2 + (z - 5.08) ** 2) - 0.300, max(abs(x - cx) - 0.58, z - 4.42)); t = min(t, max(la, -hu, 4.30 - z), max(la, abs(hu + 0.030) - 0.018, 4.30 - z))   # la cabeza en trébol
    t = min(t, max(abs(X - 0.81) - 0.085, z - 4.9)); r = math.sqrt(x * x + (z - 7.05) ** 2); t = min(t, abs(r - 1.42) - 0.085); a = math.atan2(x, z - 7.05); k = math.floor(a / 1.04719755 + 0.5) * 1.04719755; u, v = r * math.cos(a - k), r * math.sin(a - k); t = min(t, max(abs(math.sqrt((u - 0.86) ** 2 + v * v) - 0.40) - 0.042, r - 1.42)); t = min(t, abs(r - 0.37) - 0.045)
    for sx in (-1.0, 1.0): t = min(t, abs(math.sqrt((x - sx * 1.58) ** 2 + (z - 5.72) ** 2) - 0.40) - 0.050)
    return max(t, g - 0.02), g
@njit(cache=True, fastmath=True)
def _falta(x, z): return ruido(x * 0.75 + 3.1, 4.0, z * 0.62) + 0.35 * ruido(x * 2.6, 1.0, z * 2.6)   # mayor que 0,42: ahí ya no queda nada
@njit(cache=True, fastmath=True)
def vitral(x, y, z):
    t, g = _traza(x, z); w = max(abs(y - 0.45) - 0.45, -g, abs(x) - 4.6, z - 12.4, -0.62 - z)
    for i in range(4): e = 0.10 + 0.17 * i; w = une(w, max(math.sqrt((g - e) ** 2 + (y + 0.02 - 0.05 * (3 - i)) ** 2) - 0.070, -0.62 - z), 0.014)
    hi = math.floor(z / 0.46); u = x / 0.92 + 0.5 * (hi % 2); w += 0.013 * suave(0.016, 0.0, min(0.23 - abs(z / 0.46 - hi - 0.5) * 0.46, 0.46 - abs(u - math.floor(u) - 0.5) * 0.92))
    for sx in (-1.0, 1.0): w = une(w, max(_haz(x - sx * 4.1, y + 0.05, z, 0.34), -0.62 - z), 0.03)
    tr = max(t, abs(y - 0.40) - 0.13 + 0.45 * max(0.0, t + 0.05)); tr = max(tr, (_falta(x, z) - 0.50) * 0.5); d = une(w, tr, 0.012); d = une(d, max(abs(z - 0.55) - 0.10, abs(y - 0.35) - 0.55, abs(x) - 2.75), 0.02)
    return d - _costra(x, y, z, 1.4) + _piedra(x, y, z)
def vidrio():
    """La hoja de vidrio: una rejilla fina, recortada por la tracería; en `calor` va lo cerca que queda de donde se rompió."""
    h = 0.055; X, Z = np.meshgrid(np.arange(-2.65, 2.66, h), np.arange(0.55, 9.80, h), indexing='ij'); n, m = X.shape; g = np.array([_traza(a, b)[1] for a, b in zip(X.ravel(), Z.ravel())]).reshape(n, m); fa = np.array([_falta(a, b) for a, b in zip(X.ravel(), Z.ravel())]).reshape(n, m); ix = np.arange(n * m).reshape(n, m); ok = (g < 0.06); q = ok[:-1, :-1] & ok[1:, :-1] & ok[1:, 1:] & ok[:-1, 1:]; A, B, C, D = ix[:-1, :-1][q], ix[1:, :-1][q], ix[1:, 1:][q], ix[:-1, 1:][q]; T = np.concatenate([np.stack([A, B, C], 1), np.stack([A, C, D], 1)])
    V = np.stack([X, 0.40 + 0.030 * np.sin(X * 2.1 + Z * 1.3) * np.sin(Z * 0.9), Z], -1).reshape(-1, 3); us = np.unique(T); re = np.full(len(V), -1); re[us] = np.arange(len(us)); V, T, c = V[us], re[T].astype(np.int32), fa.ravel()[us]; N = np.tile([[0, -1.0, 0]], (len(V), 1)); return Pieza('vidrio', V, N, T, 2, uv=V[:, [0, 2]], calor=np.clip(0.5 + c, 0, 1))
# ------------------------------------------------------------------ el arco entre pilar y pilar (va por x, 4,6 m; arranca a 6,7 m), con sus molduras y un bocado
@njit(cache=True, fastmath=True)
def arco(x, y, z):
    g = _ojiva(x, z, 3.05, 1.12, 6.75); d = max(abs(g - 0.10) - 0.17, abs(y) - 0.20, 6.70 - z)
    for i in range(3): e = 0.05 * i; d = une(d, max(math.sqrt((g + 0.045 - 0.075 * i) ** 2 + (abs(y) - 0.10 - 0.075 * i) ** 2) - 0.052, 6.70 - z), 0.012)
    d = une(d, max(math.sqrt((g - 0.27) ** 2 + (abs(y) - 0.20) ** 2) - 0.050, 6.70 - z), 0.012); mu = max(abs(y) - 0.24, 0.22 - g, z - 10.4, abs(x) - 2.301, 6.75 - z); hi = math.floor(z / 0.40); u = x / 0.80 + 0.5 * (hi % 2); mu += 0.012 * suave(0.014, 0.0, min(0.20 - abs(z / 0.40 - hi - 0.5) * 0.40, 0.40 - abs(u - math.floor(u) - 0.5) * 0.80)); mu = max(mu, (z - 9.75 - 0.9 * ruido(x * 0.7, 3.0, 0.5) - 0.25 * ruido(x * 3.0, 1.0, z * 2.0)) * 0.7); return min(d, mu) + _piedra(x, y, z)
# ------------------------------------------------------------------ el anillo de agua: una cresta que se vuelca hacia afuera, de radio 1 y alto 1 (la toma la agranda y la baja)
def anillo():   # una lámina que sube casi derecha y se abre arriba en dedos: angosta de grueso, que en el agua lo gordo se ve de gelatina
    na, V, U, B = 720, [], [], []; pr = np.array([(-0.34, 0.0), (-0.22, 0.09), (-0.13, 0.27), (-0.06, 0.52), (0.00, 0.78), (0.05, 0.95), (0.09, 1.00), (0.115, 0.95), (0.10, 0.78), (0.07, 0.54), (0.07, 0.32), (0.11, 0.13), (0.20, 0.03), (0.30, 0.0)]); np_ = len(pr)
    for i in range(na):
        a = 2 * math.pi * i / na; s = 0.80 + 0.075 * math.sin(a * 3 + 1.3 * math.sin(a * 2)) + 0.06 * math.sin(a * 8 + 0.7 + math.sin(a * 5)) + 0.060 * math.sin(a * 19 + 2 * math.sin(a * 3)) + 0.055 * math.sin(a * 43 + 3 * math.sin(a * 7)) + 0.045 * math.sin(a * 89 + 2.5 * math.sin(a * 13)); dr = 0.022 * math.sin(a * 7 + 1.1) + 0.012 * math.sin(a * 17) + 0.007 * math.sin(a * 43 + 1.0)
        for j, (r, z) in enumerate(pr): z2 = z * (1 + (s - 1) * z ** 0.8); jx = 0.030 * math.sin(a * 53 + 2 * math.sin(a * 5)) * z; R = 1 + (r + jx) * 0.26 + dr * (0.4 + 0.6 * z); V.append((R * math.sin(a), -R * math.cos(a), z2)); U.append((a, j / (np_ - 1))); B.append(z)
    T = []
    for i in range(na):
        for j in range(np_ - 1): a, b = i * np_ + j, ((i + 1) % na) * np_ + j; T += [(a, b, b + 1), (a, b + 1, a + 1)]
    V, T = np.array(V), np.array(T, np.int32); N = f.normales_malla(V, T); return Pieza('anillo', V, N, T, 4, uv=np.array(U), calor=np.array(B))
# ------------------------------------------------------------------ un pedazo de bronce: un casco curvo con el canto dentado
@njit(cache=True, fastmath=True)
def trozo(x, y, z):
    R = math.sqrt(x * x + (y - 0.46) ** 2); d = abs(R - 0.46) - 0.019 - 0.004 * ruido(x * 9, y * 9, z * 9); q = -9.0; j = 0.010 * ruido(x * 16, 1.0, z * 16) + 0.006 * ruido(x * 45, 2.0, z * 45)
    for an, b in ((0.35, 0.150), (1.55, 0.085), (2.45, 0.170), (3.60, 0.095), (4.35, 0.190), (5.40, 0.080)): q = max(q, x * math.cos(an) + z * math.sin(an) - b)
    return max(d, (q + j) * 0.8, y - 0.3) + 0.0012 * fbm(x * 40, y * 40, z * 40, 3)
# ------------------------------------------------------------------ un banco de la nave, podrido y ladeado (2,4 m)
@njit(cache=True, fastmath=True)
def banco(x, y, z):
    d = caja(x, y, z, 0, 0.0, 0.46, 1.15, 0.19, 0.022, 0.006); d = min(d, caja(x, y - 0.12 * (z - 0.5), z, 0, 0.22, 0.86, 1.15, 0.018, 0.12, 0.006)); d = min(d, caja(x, y - 0.12 * (z - 0.5), z, 0, 0.20, 0.62, 1.15, 0.016, 0.055, 0.006))
    for sx in (-1.0, 1.0): q = max(abs(x - sx * 1.15) - 0.030, z - 1.05 - 0.10 * suave(0.18, 0.05, abs(y - 0.24)), -z - 0.05, abs(y - 0.02) - 0.26 + 0.12 * suave(0.55, 0.75, z) * suave(0.10, -0.10, y)); d = min(d, q)
    m = ruido(x * 1.7, y * 2.0 + 4, z * 2.0); d = max(d, (m - 0.42) * 0.3); return d + 0.004 * ruido(x * 3, y * 34, z * 34) + 0.003 * fbm(x * 10, y * 10, z * 10, 2)

def mayor(V, N, T):
    """Se queda con el pedazo más grande (lo que quedó flotando sale)."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]]]); _, c = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(V), len(V))), directed=False); k = np.bincount(c[T[:, 0]]).argmax(); T = T[c[T[:, 0]] == k]; us = np.unique(T); re = np.full(len(V), -1); re[us] = np.arange(len(us)); return V[us], N[us], re[T].astype(np.int32)
def hacer(n):
    if n == 'piso': V, N, T = llano(_altos, (-9.0, -12.0), (9.0, 12.0), 0.045, 70000); return [Pieza('piso', V, N, T, 0, uv=V[:, :2])]
    if n in ('pilar', 'roto'): V, N, T = malla_sdf(pilar if n == 'pilar' else roto, ((-0.86, -0.86, -0.64), (0.86, 0.86, 9.42 if n == 'pilar' else 4.2)), 0.024 if n == 'pilar' else 0.018, 70000 if n == 'pilar' else 62000); V, N, T = mayor(V, N, T); return [Pieza(n, V, N, T, 1, uv=V[:, [0, 2]])]
    if n == 'vitral': V, N, T = malla_sdf(vitral, ((-4.62, -0.50, -0.64), (4.62, 0.94, 12.42)), 0.034, 130000); V, N, T = mayor(V, N, T); return [Pieza('muro', V, N, T, 1, uv=V[:, [0, 2]]), vidrio()]
    if n == 'arco': V, N, T = malla_sdf(arco, ((-2.34, -0.34, 6.60), (2.34, 0.34, 10.6)), 0.024, 46000); V, N, T = mayor(V, N, T); return [Pieza('arco', V, N, T, 1, uv=V[:, [0, 2]])]
    if n == 'anillo': return [anillo()]
    if n == 'trozo': V, N, T = malla_sdf(trozo, ((-0.24, -0.05, -0.24), (0.24, 0.12, 0.24)), 0.0055, 5000); return [Pieza('trozo', V, N, T, 5, uv=V[:, [0, 2]])]
    if n == 'banco': V, N, T = malla_sdf(banco, ((-1.22, -0.32, -0.06), (1.22, 0.36, 1.2)), 0.011, 16000); return [Pieza('banco', V, N, T, 6, uv=V[:, [0, 2]])]
    raise SystemExit('no conozco ' + n)
def guardar(n):
    L = hacer(n); g = n in ('piso', 'pilar', 'roto', 'vitral', 'arco'); B = [p for p in L if p.nombre not in ('vidrio', 'anillo')]
    if B: f.hornear_oclusion(B, h=0.07 if g else 0.02, largo=1.6 if g else 0.4, rayos=110)
    for p in L:
        if p not in B: p.ao = np.ones(len(p.V))
        f.curvatura(p); p.huesos = np.zeros((len(p.V), 4), int); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../public_prueba/mov/forja/set_a6_{n}.fj'), L, [dict(n='raiz', p=-1, a=[0, 0, 0])], dict(id='set_a6_' + n, telas=[]), poca=0.4); return L
def foto(L, n, ojo, mira, lente=40):
    import ver; ver.foto([(p.V, p.N, p.T, np.array([[0.16, 0.18, 0.17], [0.20, 0.22, 0.20], [0.10, 0.45, 0.35], [0.05, 0.05, 0.05], [0.10, 0.30, 0.25], [0.10, 0.30, 0.24], [0.14, 0.10, 0.06]])[p.mat], 0, 0.7) for p in L], f'{SAL}/set_{n}.png', ojo=ojo, mira=mira, tam=(560, 700), lente=lente, muestras=8, luces=[((-5, -6, 9), (1, 0.95, 0.85), 2600, 1.0), ((6, 4, 5), (0.4, 0.9, 0.7), 1400, 1.5)])
VISTAS = dict(piso=((5, -9, 4), (0, 0, 0), 40), pilar=((4, -9, 3.2), (0, 0, 3.6), 46), roto=((2.4, -5.2, 2.4), (0, 0, 1.6), 46), vitral=((2.5, -15, 4.0), (0, 0, 5.6), 40), anillo=((0.6, -2.6, 1.6), (0, 0, 0.3), 46), trozo=((0.25, -0.8, 0.3), (0, 0, 0), 46), banco=((1.8, -3.0, 1.6), (0, 0, 0.5), 46), arco=((2.5, -7.0, 6.0), (0, 0, 8.4), 40))
if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True)
    for n in sys.argv[1].split(','):
        L = guardar(n); print(n, sum(len(p.V) for p in L), 'puntos', sum(len(p.T) for p in L), 'triángulos', flush=True)
        if len(sys.argv) > 2: foto(L, n, *VISTAS[n])
