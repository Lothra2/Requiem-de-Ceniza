"""Las piezas de los escenarios de las películas (ui/escenas3d): pisos, arcadas, escombros, velas... Cada una sale a mov/forja/set_<nombre>.fj con un solo hueso.
    $PY escenarios.py <nombre>[,<nombre>] [foto]"""
import sys, os, math, numpy as np
from numba import njit
import forja as f, exportar as ex
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot

@njit(cache=True, fastmath=True)
def h1(i): v = math.sin(i * 127.1 + 311.7) * 43758.5453; return v - math.floor(v)
# ------------------------------------------------------------------ el pozo de la brasa (acto 1): losas en anillos, partidas desde el medio, y la boca que arde
_AN = np.array([1.15, 2.05, 3.05, 4.25, 5.7, 7.4, 9.4, 11.8, 14.6])
@njit(cache=True, fastmath=True)
def raja(x, y):
    """Las grietas que salen de la boca: distancia al filo de la más cercana y su ancho."""
    r = math.sqrt(x * x + y * y) + 1e-6; a = math.atan2(y, x); m = 9.0; w = 0.0
    for i in range(9):
        b = i * 0.6981 + 0.45 * (h1(i) - 0.5) + 0.16 * ruido(r * 0.9, i * 3.1, 0.4) + 0.07 * ruido(r * 2.7, i * 7.7, 2.0); L = 3.2 + 6.5 * h1(i + 20); d = a - b; d -= 6.28318 * math.floor(d / 6.28318 + 0.5); q = abs(d) * r; k = max(0.0, 1 - r / L); e = (0.016 + 0.085 * k * k) * (0.55 + 0.9 * abs(ruido(r * 3.1, i * 1.7, 5.0)))
        if r < L and q - e < m - w: m, w = q, e
    return m, w
@njit(cache=True, fastmath=True)
def pozo_piso(x, y, z):
    r = math.sqrt(x * x + y * y); a = math.atan2(y, x); k = 0
    while k < _AN.shape[0] - 1 and r > _AN[k]: k += 1
    r0 = _AN[k - 1] if k > 0 else 0.0; r1 = _AN[k]; n = max(5, int(round(6.28318 * (r0 + r1) * 0.5 / (1.05 + 0.10 * k)))); of = h1(k + 3) * 6.28; t = (a + of) / 6.28318 * n; i = math.floor(t); u = t - i; s = int(i % n) + k * 97
    lado = min(u, 1 - u) / n * 6.28318 * r; bo = min(r - r0, r1 - r); cx = min(lado, bo) - 0.012 - 0.010 * h1(s + 5); al = -0.02 + 0.055 * (h1(s) - 0.5) + 0.030 * (h1(s + 1) - 0.5) * (u - 0.5) * 2 + 0.030 * (h1(s + 2) - 0.5) * ((r - r0) / (r1 - r0) - 0.5) * 2
    hu = al - 0.055 * suave(0.045, 0.0, cx + 0.018 * ruido(x * 5, y * 5, 1.0)) - 0.10 * suave(0.006, -0.01, cx)                        # canto gastado y junta
    hu -= 0.055 * suave(0.20, 0.0, cx + 0.10 * (ruido(x * 2.2, y * 2.2, 7.0) + 0.1)) * (1.0 if h1(s + 7) > 0.62 else 0.0)                                       # esquinas rotas
    c1, c2, q = celdas(x * 1.7, y * 1.7, 0.3, 3); hu -= 0.028 * suave(0.045, 0.0, c2 - c1) * (1.0 if h1(s + 9) > 0.45 else 0.0)                                  # losas quebradas
    hu += 0.010 * fbm(x * 3, y * 3, 0.0, 4) + 0.0035 * fbm(x * 14, y * 14, 2.0, 3); d, w = raja(x, y); hu -= 0.42 * suave(w + 0.05, w * 0.4, d); hu -= 3.0 * suave(1.18, 0.80, r + 0.16 * ruido(x * 3, y * 3, 3.0)); hu += 0.07 * suave(w + 0.30, w + 0.03, d) * suave(6, 1.5, r)
    return (z - hu) * 0.55
# ------------------------------------------------------------------ una bahía de arcada gótica: dos pilares de haz, el arco apuntado con sus molduras y la tracería partida (x a lo ancho, 3,2 m; y el fondo)
@njit(cache=True, fastmath=True)
def _arco(x, z, R, c, z0):   # distancia al arco apuntado de radio R con centros en ±c, desde z0
    X = abs(x); return math.sqrt((X + c) ** 2 + max(z - z0, 0.0) ** 2) - R if z > z0 else X - (R - c)
@njit(cache=True, fastmath=True)
def pilar(x, y, z, r):   # haz de columnillas
    a = math.atan2(y, x); R = math.sqrt(x * x + y * y); k = math.floor(a / 0.7854 + 0.5) * 0.7854; q = a - k; u, v = R * math.cos(q) - r, R * math.sin(q); return une(R - r * 0.92, math.sqrt(u * u + v * v) - r * 0.30, 0.012)
@njit(cache=True, fastmath=True)
def arcada(x, y, z):
    X = 1.6 - abs(x); zc = 3.35; d = pilar(X, y, z, 0.27); d = max(d, -z - 0.1, z - 3.6)
    R = math.sqrt(X * X + y * y); b = max(max(abs(X), abs(y)) - 0.44, z - 0.34, -z - 0.1); b = une(b, max(R - 0.42, z - 0.46, 0.30 - z), 0.02); b = une(b, math.sqrt((R - 0.35) ** 2 + (z - 0.50) ** 2) - 0.045, 0.015); d = une(d, b, 0.02)
    ca = max(R - 0.30 - 0.22 * suave(3.10, 3.46, z), z - 3.50, 3.06 - z) - 0.030 * max(0.0, math.sin(math.atan2(y, X) * 9)) * suave(3.12, 3.3, z) * suave(3.46, 3.36, z); d = une(d, ca, 0.02); d = une(d, max(max(abs(X), abs(y)) - 0.46, z - 3.62, 3.48 - z), 0.012); d = une(d, math.sqrt((R - 0.33) ** 2 + (z - 3.05) ** 2) - 0.035, 0.01)
    # el muro de arriba, con el vano apuntado y tres molduras
    g = _arco(x, z, 2.05, 0.86, 3.58); m = max(abs(y) - 0.40, z - 6.7, 3.58 - z, -g); m = max(m, abs(x) - 1.601)
    for i in range(3): e = 0.07 + 0.11 * i; m = une(m, max(math.sqrt((g + e - 0.02) ** 2 + (abs(y) - 0.40 + 0.03 * i) ** 2) - 0.050, 3.56 - z, abs(x) - 1.601), 0.012)
    hi = math.floor(z / 0.42); u = x / 0.78 + 0.5 * (hi % 2); m += 0.010 * suave(0.014, 0.0, min(abs(z / 0.42 - hi - 0.5) * -0.42 + 0.21, abs(u - math.floor(u) - 0.5) * -0.78 + 0.39)); d = min(d, m)
    # la tracería: un mainel, dos arquitos y un ojo, rotos
    t = max(abs(y) - 0.075, g + 0.02 - 0.0); ma = max(math.sqrt(x * x + y * y * 0.6) - 0.062, z - 3.75); ar = max(abs(_arco(abs(x) - 0.59, z, 0.98, 0.44, 3.0)) - 0.050, 2.7 - z, z - 4.05); oj = abs(math.sqrt(x * x + (z - 4.45) ** 2) - 0.42) - 0.055; lo = max(abs(math.sqrt((abs(x) - 0.20) ** 2 + (abs(z - 4.45) - 0.20) ** 2) - 0.20) - 0.028, oj - 0.02)
    tr = max(min(min(ma, ar), min(oj, lo)), abs(y) - 0.075); li = 0.52 + 0.55 * ruido(x * 1.5 + 2, 2.0, z * 1.3) + 0.10 * ruido(x * 7, 1.0, z * 7); tr = max(tr, g, -g - li); tr = max(tr, -max(-g - li, z - 9.0)) if False else tr; d = une(d, tr, 0.012)   # lo que quedó, siempre agarrado del arco
    return d + 0.010 * fbm(x * 2.2, y * 2.2, z * 2.2, 4) + 0.0045 * fbm(x * 12, y * 12, z * 12, 3) + 0.05 * max(0.0, ruido(x * 1.9 + 4, y * 1.9, z * 1.9) - 0.42)
# ------------------------------------------------------------------ escombros: sillares partidos y cascajo
_ES = np.random.default_rng(7)
def _bloques(n, ancho, r):
    B = []
    for i in range(n): a = r.uniform(0, 6.283); q = ancho * r.uniform(0, 1) ** 0.7; s = 0.34 * r.uniform(0.35, 1) * (1.15 - 0.6 * q / ancho); B.append((math.cos(a) * q, math.sin(a) * q, s * 0.45 + 0.42 * max(0, 1 - q / ancho * 1.25) * r.uniform(0, 1), s, s * r.uniform(0.5, 0.95), s * r.uniform(0.4, 0.7), *r.uniform(-0.7, 0.7, 2), r.uniform(0, 3.14)))
    return np.array(B)
_BL = _bloques(46, 1.35, _ES)
@njit(cache=True, fastmath=True)
def escombro(x, y, z):
    d = z + 0.02 - 0.34 * suave(1.25, 0.1, math.sqrt(x * x + y * y)) * (0.8 + 0.5 * ruido(x * 3, y * 3, 0.0)) - 0.03 * fbm(x * 9, y * 9, 0.0, 3); d = max(d, math.sqrt(x * x + y * y) - 1.42 - 0.22 * ruido(x * 2.1, y * 2.1, 5.0) - 0.05 * ruido(x * 9, y * 9, 1.0))
    for i in range(_BL.shape[0]):
        b = _BL[i]; dx, dy, dz = x - b[0], y - b[1], z - b[2]
        if dx * dx + dy * dy + dz * dz > (b[3] * 1.8 + 0.1) ** 2: d = min(d, math.sqrt(dx * dx + dy * dy + dz * dz) - b[3] * 1.55); continue
        dx, dy = giro(dx, dy, b[8]); dy, dz = giro(dy, dz, b[6]); dx, dz = giro(dx, dz, b[7]); q = caja(dx, dy, dz, 0, 0, 0, b[3], b[4], b[5], 0.018); q = max(q, (dx * (h1(i) - 0.5) + dy * (h1(i + 1) - 0.5) + dz * (h1(i + 2) - 0.3)) * 1.6 - b[3] * 0.34 + 0.05 * ruido(dx * 9, dy * 9, dz * 9)); d = min(d, q)
    return d + 0.008 * fbm(x * 8, y * 8, z * 8, 4)
# ------------------------------------------------------------------ velas de cera en el piso, con su charco
_VE = np.array([(0.0, 0.0, 0.34, 0.040), (0.13, 0.05, 0.22, 0.036), (-0.11, 0.08, 0.17, 0.042), (0.05, -0.14, 0.12, 0.038), (-0.09, -0.10, 0.25, 0.034), (0.21, -0.07, 0.08, 0.040), (-0.22, -0.02, 0.10, 0.036)])
@njit(cache=True, fastmath=True)
def velones(x, y, z):
    R = math.sqrt(x * x + y * y); d = z - 0.016 * suave(0.36, 0.18, R + 0.05 * ruido(x * 9, y * 9, 0)) - 0.004 * ruido(x * 20, y * 20, 1.0); d = max(d, -z - 0.01, R - 0.27 - 0.09 * ruido(math.cos(math.atan2(y, x)) * 1.6, math.sin(math.atan2(y, x)) * 1.6, 3.0))
    for i in range(_VE.shape[0]):
        cx, cy, al, r = _VE[i]; dx, dy = x - cx, y - cy; q = math.sqrt(dx * dx + dy * dy); th = math.atan2(dy, dx); g = 0.006 * max(0.0, math.sin(th * 5 + i * 2 + z * 12)) * suave(al, 0.02, z) + 0.004 * ruido(th * 2, z * 14, i * 3.0) + 0.020 * suave(0.06, 0.0, z); e = max(q - r - g, z - al - 0.004 * math.sin(th * 2 + i), -z); e = quita(e, huevo(dx, dy, z, 0, 0, al + 0.004, r * 0.72, r * 0.72, 0.013), 0.004)
        for k in range(5): b = (k + 0.6 * h1(i * 7 + k)) * 1.2566; L = al * (0.25 + 0.7 * h1(i * 11 + k)); e = une(e, hueso(dx, dy, z, math.cos(b) * r, math.sin(b) * r, al * 0.96, math.cos(b) * r * 1.12, math.sin(b) * r * 1.12, L * 0.3, 0.0065, 0.0050), 0.006)
        d = une(d, e, 0.010)
    return d

def hacer(n):
    if n == 'pozo':
        V, N, T = malla_sdf(pozo_piso, ((-7.2, -7.2, -1.7), (7.2, 7.2, 0.16)), 0.026, 170000, L=1.9); q = np.array([raja(*v[:2]) for v in V]); r = np.hypot(V[:, 0], V[:, 1]); c = np.clip(1 - (q[:, 0] - q[:, 1]) / 0.10, 0, 1) * np.clip((-V[:, 2] - 0.05) / 0.22, 0, 1); c = np.maximum(c, np.clip((-V[:, 2] - 0.25) / 0.9, 0, 1)); return [Pieza('piso', V, N, T, 0, uv=V[:, :2], calor=c)]
    if n == 'arcada': V, N, T = malla_sdf(arcada, ((-1.62, -0.62, -0.08), (1.62, 0.62, 6.72)), 0.020, 110000); return [Pieza('arcada', V, N, T, 0, uv=V[:, [0, 2]])]
    if n == 'escombro': V, N, T = malla_sdf(escombro, ((-1.75, -1.75, -0.05), (1.75, 1.75, 1.0)), 0.016, 52000); return [Pieza('escombro', V, N, T, 0, uv=V[:, :2])]
    if n == 'velones':
        V, N, T = malla_sdf(velones, ((-0.45, -0.45, -0.02), (0.45, 0.45, 0.40)), 0.0055, 26000); lz = np.zeros(len(V))
        for cx, cy, al, r in _VE: dd = np.hypot(V[:, 0] - cx, V[:, 1] - cy); lz = np.maximum(lz, np.where(dd < r * 1.6, np.clip(1 - (al - V[:, 2]) / 0.085, 0, 1), 0))
        return [Pieza('velas', V, N, T, 2, calor=lz)]
    raise SystemExit('no conozco ' + n)
def guardar(n):
    L = hacer(n); f.hornear_oclusion(L, h=0.05 if n in ('pozo', 'arcada') else 0.02, largo=1.6 if n in ('pozo', 'arcada') else 0.5, rayos=140)
    for p in L: f.curvatura(p); p.huesos = np.zeros((len(p.V), 4), int); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../public_prueba/mov/forja/set_{n}.fj'), L, [dict(n='raiz', p=-1, a=[0, 0, 0])], dict(id='set_' + n, telas=[], puntos=[list(map(float, q)) for q in _VE] if n == 'velones' else []), poca=0.4); return L
def foto(L, n, ojo, mira, lente=40):
    import ver; ver.foto([(p.V, p.N, p.T, np.concatenate([np.tile([[0.22, 0.20, 0.18]], (len(p.V), 1)), p.calor[:, None]], 1), 0, 0.8) for p in L], f'/tmp/w/forja/set_{n}.png', ojo=ojo, mira=mira, tam=(900, 560), lente=lente, muestras=10, luces=[((-3, -3, 5), (1, 0.9, 0.8), 900, 0.6), ((4, 3, 3), (0.5, 0.6, 1), 500, 1.0)])
VISTAS = {'pozo': ((0, -7.0, 3.4), (0, 0, -0.2)), 'arcada': ((-2.6, -8.5, 2.6), (0, 0, 3.2)), 'escombro': ((-1.5, -3.4, 2.0), (0, 0, 0.3)), 'velones': ((-0.4, -1.1, 0.6), (0, 0, 0.12))}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = guardar(n)
        if len(sys.argv) > 2: foto(L, n, *VISTAS[n])
