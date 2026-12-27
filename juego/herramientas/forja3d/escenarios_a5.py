"""El Corazón de la Brasa (película del acto 5: ui/escenas3d/a5_cae.ts): la isla de basalto donde cae Ozmaren, partida en placas con la lava corriendo entre una y otra, los órganos de columnas de basalto
que la rodean (parados desde el lago o colgando del techo) y el cascajo que salta cuando pega con las rodillas.
    $PY escenarios_a5.py <nombre>[,<nombre>] [foto]      nombres: piso, columnas, trozo, lago. Salen a mov/forja/set_a5_<nombre>.fj
La materia la pinta la tarjeta: MAT_CORAZON en ui/escenas3d/a5_cae.ts. 0 basalto, 1 lava. `var`: a qué distancia queda de él, de 0 a 16 metros (por ahí se apaga la lava que se bebe y por ahí vuelve).
`calor`: en la roca, cuánto le llega de la lava que tiene al lado."""
import sys, os, math, numpy as np
from numba import njit, prange
import forja as f, exportar as ex
from forja import une, suave, giro, fbm, ruido, malla_sdf, Pieza
SAL = '/tmp/w/forja/ozmaren'
@njit(cache=True, fastmath=True)
def h1(i): v = math.sin(i * 127.1 + 311.7) * 43758.5453; return v - math.floor(v)
@njit(cache=True, fastmath=True)
def h2(i, j, s): return h1(i * 57.0 + j * 113.0 + s * 19.0 + 4000.0)
@njit(cache=True, fastmath=True)
def placa(x, y, s):
    """La placa donde cae el punto: distancia de verdad a su borde, su azar y su semilla."""
    ix, iy = math.floor(x), math.floor(y); b, mx, my, gi, gj = 99.0, 0.0, 0.0, 0.0, 0.0
    for i in range(-1, 2):
        for j in range(-1, 2):
            a, c = ix + i, iy + j; px, py = a + 0.12 + 0.76 * h2(a, c, s), c + 0.12 + 0.76 * h2(a, c, s + 1); d = (px - x) ** 2 + (py - y) ** 2
            if d < b: b, mx, my, gi, gj = d, px, py, a, c
    e = 9.0
    for i in range(-2, 3):
        for j in range(-2, 3):
            a, c = gi + i, gj + j
            if i == 0 and j == 0: continue
            px, py = a + 0.12 + 0.76 * h2(a, c, s), c + 0.12 + 0.76 * h2(a, c, s + 1); nx, ny = px - mx, py - my; l = math.sqrt(nx * nx + ny * ny) + 1e-9; e = min(e, ((mx + px) * 0.5 - x) * nx / l + ((my + py) * 0.5 - y) * ny / l)
    return e, h2(gi, gj, s + 2), mx, my, gi * 57.0 + gj * 113.0
# ------------------------------------------------------------------ el piso: placas grandes separadas por ríos de lava, y cada una partida en placas chicas con grietas finas
GR, CH = 3.3, 0.98
@njit(cache=True, fastmath=True)
def _roca(x, y):
    """Alto de la roca y qué tan cerca está de la lava (0 a 1)."""
    r = math.sqrt(x * x + y * y); wx, wy = 0.42 * ruido(x * 0.45, y * 0.45, 1.0) + 0.10 * ruido(x * 1.7, y * 1.7, 4.0), 0.42 * ruido(x * 0.45 + 9, y * 0.45, 1.0) + 0.10 * ruido(x * 1.7 + 9, y * 1.7, 4.0); lla = suave(2.6, 1.5, r); lh = suave(1.3, 0.7, math.sqrt((x - 4.7) ** 2 + (y - 1.15) ** 2)); q = max(lla, lh)
    e1, a1, m1, n1, _ = placa((x + wx) / GR + 0.5, (y + wy) / GR + 0.44, 3.0); e1 *= GR; e2, a2, m2, n2, _ = placa((x + 0.6 * wx) / CH, (y + 0.6 * wy) / CH, 11.0); e2 *= CH; ro = 0.020 * ruido(x * 5.0, y * 5.0, 2.0) + 0.009 * ruido(x * 13.0, y * 13.0, 7.0)
    w1 = (0.075 + 0.085 * suave(-0.25, 0.45, ruido(x * 0.38, y * 0.38, 6.0))) * (0.55 + 0.45 * suave(1.0, 2.8, r)); w2 = 0.010 + 0.026 * suave(0.05, 0.5, ruido(x * 0.8, y * 0.8, 5.0)); E1, E2 = e1 + ro - w1, e2 + ro * 0.7 - w2
    lej = suave(2.6, 7.0, r); al = (0.26 * (a1 - 0.45) + 0.11 * (a2 - 0.4) + 0.17 * (h1(a2 * 91.0) - 0.5) * ((x + 0.6 * wx) / CH - m2) + 0.17 * (h1(a2 * 47.0) - 0.5) * ((y + 0.6 * wy) / CH - n2) + 0.30 * (h1(a1 * 71.0) - 0.5) * ((x + wx) / GR + 0.5 - m1) + 0.30 * (h1(a1 * 29.0) - 0.5) * ((y + wy) / GR + 0.44 - n1)) * (0.55 + 0.85 * lej) * (1.0 - 0.90 * q) + lej * (0.42 * suave(0.70, 1.0, a1) + 0.30 * suave(0.80, 1.0, a2)); h = al + 0.014 * fbm(x * 1.6, y * 1.6, 0.0, 4) + 0.0045 * ruido(x * 11, y * 11, 3.0)
    h -= 0.62 * suave(0.030, -0.030, E1) + 0.055 * suave(0.16, 0.0, E1) ** 1.6; h -= 0.30 * suave(0.016, -0.014, E2) + 0.022 * suave(0.075, 0.0, E2) ** 1.4
    bo = 9.3 + 1.3 * ruido(math.cos(math.atan2(y, x)) * 1.6, math.sin(math.atan2(y, x)) * 1.6, 8.0) + 0.35 * ruido(x * 0.9, y * 0.9, 9.0); h -= 3.4 * suave(-0.45, 1.6, r - bo) ** 1.2 + 0.25 * suave(-1.6, 0.4, r - bo)
    return h, max(suave(0.34, 0.0, E1), 0.62 * suave(0.10, 0.0, E2)) * suave(0.30, 0.02, h + 0.15 + 0.42 * suave(9.0, 11.5, r))
@njit(cache=True, fastmath=True)
def _lava(x, y): return -0.150 + 0.020 * ruido(x * 0.9, y * 0.9, 2.0) + 0.012 * ruido(x * 3.1, y * 3.1, 5.0) - 0.42 * suave(9.0, 11.5, math.sqrt(x * x + y * y))
@njit(parallel=True, fastmath=True)
def _altos(X, Y):
    H = np.empty(X.shape)
    for i in prange(X.shape[0]):
        for j in range(X.shape[1]): H[i, j] = max(_roca(X[i, j], Y[i, j])[0], _lava(X[i, j], Y[i, j]))
    return H
@njit(parallel=True, fastmath=True)
def _que(V):
    o = np.empty((len(V), 2))
    for i in prange(len(V)): h, c = _roca(V[i, 0], V[i, 1]); lv = _lava(V[i, 0], V[i, 1]) > h - 0.004; o[i, 0] = 1.0 if lv else 0.0; o[i, 1] = 1.0 if lv else c
    return o
# ------------------------------------------------------------------ las columnas de basalto: seis caras, partidas en tambores, cada una con su alto. El pie queda bajo la lava del lago
AN = 0.50
@njit(cache=True, fastmath=True)
def _alto(i, j):
    x, y = (i + 0.5 * (j % 2)) * AN, j * AN * 0.866; b = 0.35 + 0.65 * suave(-1.35, 1.0, y); return -1.2 + (2.6 + 5.6 * b * (0.62 + 0.55 * ruido(x * 0.42 + 3.0, y * 0.5, 2.0)) + 1.5 * (h2(i, j, 5.0) - 0.5)) * (0.45 + 0.55 * suave(3.0, 1.6, abs(x)))
@njit(cache=True, fastmath=True)
def columnas(x, y, z):
    j0 = int(math.floor(y / (AN * 0.866) + 0.5)); d = 9.0; t = 0.012 * ruido(x * 4, y * 4, z * 4) + 0.005 * ruido(x * 13, y * 13, z * 13)
    for j in range(j0 - 1, j0 + 2):
        i0 = int(math.floor(x / AN - 0.5 * (j % 2) + 0.5))
        for i in range(i0 - 1, i0 + 2):
            cx, cy = (i + 0.5 * (j % 2)) * AN, j * AN * 0.866
            if abs(cx) > 2.85 or abs(cy) > 1.35: continue
            H = _alto(i, j); fa = z / (0.62 + 0.5 * h2(i, j, 1.0)) + 5.0 * h2(i, j, 2.0); s = math.floor(fa); u = abs(fa - s - 0.5); dx, dy = x - cx - 0.030 * (h2(i + s * 3, j, 7.0) - 0.5) + 0.02 * (h2(i, j, 8.0) - 0.5) * z * 0.4, y - cy - 0.030 * (h2(i, j + s * 5, 9.0) - 0.5); a = 0.10 * (h2(i, j, 3.0) - 0.5); c, si = math.cos(a), math.sin(a); dx, dy = c * dx - si * dy, si * dx + c * dy
            q = max(abs(dx), 0.5 * abs(dx) + 0.866 * abs(dy)) - (AN * 0.5 - 0.012 - 0.020 * h2(i, j, 4.0)) + 0.022 * suave(0.42, 0.5, u) ** 2; tapa = z - H - 0.22 * (h2(i, j, 6.0) - 0.5) * dx - 0.22 * (h2(i, j, 10.0) - 0.5) * dy; k = 0.030; m = max(k - abs(q - tapa), 0.0) / k; d = min(d, max(q, tapa) + m * m * k * 0.25)
    return (d + t) * 0.85
def trozo(n=9, s=5):
    """Un pedazo de basalto: la envolvente de unos puntos, con caras planas y cantos vivos."""
    from scipy.spatial import ConvexHull; r = np.random.default_rng(s); P = r.normal(size=(n + 5, 3)); P = P / np.linalg.norm(P, axis=1)[:, None] * r.uniform(0.75, 1.15, (n + 5, 1)) * [1.0, 0.72, 0.55]; H = ConvexHull(P); V, N, T = [], [], []
    for a, e in zip(H.simplices, H.equations):
        q = P[a]; m = np.cross(q[1] - q[0], q[2] - q[0]); q = q if m @ e[:3] > 0 else q[::-1]; T.append([len(V), len(V) + 1, len(V) + 2]); V.extend(q); N.extend([e[:3]] * 3)
    return np.array(V), np.array(N), np.array(T, np.int32)
def hacer(n):
    if n == 'piso':
        from escenarios_a3 import llano; V, N, T = llano(_altos, (-12.2, -12.2), (12.2, 12.2), 0.034, 170000); q = _que(V); r = np.hypot(V[:, 0], V[:, 1]); return [Pieza('piso', V, N, T, q[:, 0].astype(int), uv=V[:, :2], calor=q[:, 1], var=np.clip(r / 16, 0, 1))]
    if n == 'columnas':
        V, N, T = malla_sdf(columnas, ((-3.15, -1.65, -1.6), (3.15, 1.65, 8.2)), 0.046, 74000); return [Pieza('columnas', V, N, T, 0, uv=np.stack([V[:, 0] + V[:, 1], V[:, 2]], 1), calor=np.clip((0.55 - V[:, 2]) / 1.5, 0, 1) ** 1.5, var=1.0 * np.ones(len(V)))]
    if n == 'trozo': V, N, T = trozo(); return [Pieza('trozo', V * 0.5, N, T, 0, uv=V[:, :2], calor=np.clip(-V[:, 2] * 1.6, 0, 1), var=np.full(len(V), 0.1))]
    if n == 'lago':
        R = np.concatenate([[8.0], np.geomspace(9.5, 70, 14)]); A = np.linspace(0, 2 * math.pi, 65)[:-1]; V = np.array([[r * math.cos(a), r * math.sin(a), -0.62] for r in R for a in A]); T = []
        for i in range(len(R) - 1):
            for j in range(64): a, b, c, d = i * 64 + j, i * 64 + (j + 1) % 64, (i + 1) * 64 + (j + 1) % 64, (i + 1) * 64 + j; T += [[a, d, c], [a, c, b]]
        return [Pieza('lago', V, np.tile([0.0, 0, 1], (len(V), 1)), np.array(T, np.int32), 1, uv=V[:, :2], calor=np.ones(len(V)), var=np.ones(len(V)))]
    raise SystemExit('no conozco ' + n)
def guardar(n):
    L = hacer(n)
    if n in ('piso', 'columnas'): f.hornear_oclusion(L, h=0.06, largo=1.4, rayos=120)
    for p in L:
        if n in ('piso', 'columnas'): f.curvatura(p)
        elif n == 'trozo': p.curva = np.full(len(p.V), 0.62)
        elif n == 'lago': p.ao = np.zeros(len(p.V))                                                         # (solo alumbra: de canto, la luz del recorte lo volvía un piso gris)
        p.huesos = np.zeros((len(p.V), 4), int); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../public_prueba/mov/forja/set_a5_{n}.fj'), L, [dict(n='raiz', p=-1, a=[0, 0, 0])], dict(id='set_a5_' + n, telas=[]), poca=0.45 if n != 'lago' and n != 'trozo' else 1.0); print(n, [(len(p.V), len(p.T)) for p in L]); return L
def foto(L, n, ojo, mira, lente=40):
    import ver; K = np.array([[0.10, 0.10, 0.11], [0.95, 0.35, 0.08]]); ver.foto([(p.V, p.N, p.T, np.concatenate([K[p.mat] * (0.4 + 0.6 * p.ao[:, None]), np.zeros((len(p.V), 1))], 1), 0, 0.45) for p in L], f'{SAL}/set_{n}.png', ojo=ojo, mira=mira, tam=(900, 700), lente=lente, muestras=4, luces=[((-5, -8, 9), (1, 0.95, 0.85), 2400, 1.0), ((6, -4, 4), (0.5, 0.7, 1.0), 900, 1.0)])
VISTAS = {'piso': ((9.5, -7.0, 5.2), (0, 0, 0), 30), 'columnas': ((3.0, -13.5, 4.4), (0, 0, 3.2), 36), 'trozo': ((1.4, -2.3, 1.5), (0, 0, 0), 48), 'lago': ((0, -30, 12), (0, 0, 0), 45)}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = guardar(n)
        if len(sys.argv) > 2: foto(L, n, *VISTAS[n])
