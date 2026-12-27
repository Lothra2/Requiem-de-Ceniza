"""La mano del héroe con la Brasa (la elección del acto 5): guante de cuero gastado, vendas en la muñeca y la manga de la capa. Sale a mov/forja/mano.fj, diez veces su tamaño (así la luz, la niebla y la
materia trabajan a la medida de siempre). Palma hacia arriba (+Z), los dedos hacia +X, el pulgar hacia +Y.
    $PY mano.py foto | exportar"""
import sys, os, math, numpy as np
from numba import njit
import forja as f, exportar as ex
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot
K = 10.0
DEDOS = ['pulgar', 'indice', 'medio', 'anular', 'menique']
LAR = {'indice': (0.0455, 0.0270, 0.0225), 'medio': (0.0495, 0.0305, 0.0235), 'anular': (0.0460, 0.0285, 0.0230), 'menique': (0.0365, 0.0215, 0.0200)}
MCP = {'indice': (0.0890, 0.0305, 0.0010), 'medio': (0.0930, 0.0085, 0.0030), 'anular': (0.0880, -0.0135, 0.0010), 'menique': (0.0780, -0.0335, -0.0035)}
ABRE = {'indice': 7.0, 'medio': 1.0, 'anular': -5.0, 'menique': -13.0}
REP = (28.0, 38.0, 24.0)                                                                        # cómo está doblado cada nudillo en reposo (grados)
G = math.pi / 180
def huesos_mano():
    """J[dedo] = 4 puntos; el eje con que dobla cada uno."""
    J, E = {}, {}
    for n in DEDOS[1:]:
        s = ABRE[n] * G; p = np.array(MCP[n]); L = [p]; a = 0.0
        for k in range(3): a += REP[k] * G; p = p + np.array([math.cos(a) * math.cos(s), math.cos(a) * math.sin(s), math.sin(a)]) * LAR[n][k]; L.append(p)
        J[n] = np.array(L); E[n] = np.array([math.sin(s), -math.cos(s), 0.0])
    p = np.array([0.0185, 0.0285, 0.0065]); L = [p]
    for (az, el), l in zip(((54, 24), (45, 36), (35, 46)), (0.0455, 0.0330, 0.0275)): p = p + np.array([math.cos(el * G) * math.cos(az * G), math.cos(el * G) * math.sin(az * G), math.sin(el * G)]) * l; L.append(p)
    J['pulgar'] = np.array(L); d0, d1 = L[1] - L[0], L[3] - L[1]; e = np.cross(d0, d1); E['pulgar'] = e / np.linalg.norm(e); return J, E
J, E = huesos_mano(); _J = np.stack([J[n] for n in DEDOS])
RA = np.array([[0.0132, 0.0112, 0.0104, 0.0086], [0.0104, 0.0093, 0.0086, 0.0071], [0.0107, 0.0096, 0.0088, 0.0072], [0.0102, 0.0090, 0.0083, 0.0069], [0.0091, 0.0080, 0.0073, 0.0061]])
@njit(cache=True, fastmath=True)
def _dedo(x, y, z, i, J, R):
    d = 9.0
    for k in range(3):
        a, b = J[i, k], J[i, k + 1]; q = hueso(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], R[i, k], R[i, k + 1]); d = une(d, q, 0.0030)
        # la yema de cada tramo, más llena del lado de la palma
        t = 0.52 if k < 2 else 0.60; mx, my, mz = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t; dx, dz = b[0] - a[0], b[2] - a[2]; L = math.sqrt(dx * dx + dz * dz) + 1e-9; d = une(d, bola(x, y, z, mx - dz / L * 0.0022, my, mz + dx / L * 0.0022, R[i, k + 1] * 0.98), 0.0045)
    return d
@njit(cache=True, fastmath=True)
def _palma(x, y, z, J, R):
    d = 9.0
    for i, (wy, wz) in enumerate(((0.012, 0.0), (0.004, 0.001), (-0.005, 0.001), (-0.013, 0.0))): a = J[i + 1, 0]; d = une(d, hueso(x, y, z, 0.004, wy, wz - 0.001, a[0], a[1], a[2] - 0.0005, 0.0150, 0.0118), 0.0075)
    d = une(d, huevo(x, y, z, 0.034, 0.0215, 0.0095, 0.0290, 0.0165, 0.0135), 0.010); d = une(d, huevo(x, y, z, 0.036, -0.0220, 0.0065, 0.0310, 0.0125, 0.0120), 0.010)               # los dos montes
    d = quita(d, huevo(x, y, z, 0.056, 0.001, 0.0215, 0.0235, 0.0165, 0.0095), 0.009)                                                                                                 # el hueco de la palma
    m = hueso(x, y / 1.32, z / 0.94, -0.002, 0, 0, -0.060, 0, 0, 0.0208, 0.0232); m = une(m, hueso(x, y / 1.22, z, -0.060, 0, 0, -0.34, 0, -0.012, 0.0232, 0.0400), 0.01); return une(d, m, 0.012)
@njit(cache=True, fastmath=True)
def mano(x, y, z, J=_J, R=RA):
    d = _palma(x, y, z, J, R); e = 9.0
    for i in range(1, 5): e = min(e, _dedo(x, y, z, i, J, R))
    d = une(d, e, 0.0052); d = une(d, _dedo(x, y, z, 0, J, R), 0.0085)
    for i in range(1, 5): a = J[i, 0]; d = une(d, bola(x, y, z, a[0] + 0.001, a[1], a[2] - 0.0062, 0.0082), 0.0050)                                                                      # nudillos
    return d
@njit(cache=True, fastmath=True)
def guante(x, y, z):
    d = mano(x, y, z)
    for i in range(5):                                                                                                                                                                # los pliegues del cuero en cada nudillo
        for k in range(1, 3):
            a, b, c = _J[i, k - 1], _J[i, k], _J[i, k + 1]; dx, dy, dz = c[0] - a[0], c[1] - a[1], c[2] - a[2]; L = math.sqrt(dx * dx + dy * dy + dz * dz); px, py, pz = x - b[0], y - b[1], z - b[2]; h = (px * dx + py * dy + pz * dz) / L; r = math.sqrt(px * px + py * py + pz * pz)
            if r < 0.022: d += 0.00055 * math.sin(h * 2100 + 5 * ruido(x * 190, y * 190, z * 190) + i * 2.0) * suave(0.0085, 0.001, abs(h)) * suave(0.022, 0.012, r)
    d += 0.0009 * ruido(x * 62, y * 62, z * 62) + 0.00030 * ruido(x * 210, y * 210, z * 210)
    s = x + 0.05 * y - 0.0; d += 0.0010 * math.sin(s * 520 + 4 * ruido(x * 60, y * 60, z * 60)) * suave(0.020, 0.0, x) * suave(-0.03, -0.012, x)
    return max(d, -0.052 - x)
@njit(cache=True, fastmath=True)
def vendas(x, y, z):
    """Tres dedos de lino que dan la vuelta a la muñeca y una vuelta suelta por la palma."""
    d = mano(x, y, z); a = math.atan2(z, y); s = x + 0.0048 * math.sin(a + 0.6) + 0.0016 * ruido(math.cos(a) * 1.8, math.sin(a) * 1.8, x * 60); t = s / 0.0135; i = math.floor(t); fr = t - i; al = 0.0011 + 0.0023 * (1 - fr) + 0.0006 * ruido(x * 110, y * 110, z * 110) + 0.0004 * math.sin(a * 9 + i * 2.1)
    v = max(d - al - 0.0008 * h(i), s - 0.0085 - 0.0015 * ruido(math.cos(a) * 3, math.sin(a) * 3, 1.0), -0.098 - s); return max(v, -(d + 0.0010))
@njit(cache=True, fastmath=True)
def h(i): v = math.sin(i * 127.1 + 311.7) * 43758.5453; return v - math.floor(v)
@njit(cache=True, fastmath=True)
def manga(x, y, z):
    """La boca de la manga: lana gruesa con caída, doblada en el borde."""
    zz = z + 0.10 * max(0.0, -x - 0.10); a = math.atan2(zz, y); r = math.sqrt((y / 1.12) ** 2 + zz * zz); u = min(1.0, max(0.0, (-x - 0.078) / 0.20)); R0 = 0.0470 + 0.020 * u + 0.10 * max(0.0, -x - 0.26) + 0.0065 * math.sin(a * 3 + 1.0 + 2.2 * ruido(x * 9, 0.3, 0.7)) * (0.5 + u) + 0.0050 * math.sin(a * 5 + x * 46 + 2 * ruido(x * 20, a, 2.0)) + 0.0032 * ruido(math.cos(a) * 2.4, math.sin(a) * 2.4, x * 34); R0 += 0.0150 * suave(0.15, -0.9, math.sin(a))
    bo = -0.076 + 0.0075 * math.sin(a * 2 + 0.5) + 0.0040 * ruido(math.cos(a) * 2, math.sin(a) * 2, 5.0); d = abs(r - R0) - 0.0024; d = max(d, x - bo, -0.485 - x); return une(d, math.sqrt((r - R0) ** 2 + (x - bo) ** 2) - 0.0036, 0.002) * 0.8
@njit(cache=True, fastmath=True)
def brasa(x, y, z):
    """El último pedazo: piedra negra partida, del tamaño de una nuez (en el origen)."""
    r = math.sqrt(x * x + y * y + z * z); q = r - 0.0172 - 0.0036 * ruido(x * 85, y * 85, z * 85); a, b, c = celdas(x * 105 + 3.1, y * 105 + 1.7, z * 105, 9); q = max(q, (x * (h(int(c * 97)) - 0.5) + y * (h(int(c * 97) + 1) - 0.5) + z * (h(int(c * 97) + 2) - 0.5)) * 1.7 - 0.0098); return q + 0.0052 * suave(0.17, 0.0, b - a) + 0.0007 * fbm(x * 260, y * 260, z * 260, 3)
def armar():
    A, B, C = malla_sdf(guante, ((-0.056, -0.066, -0.040), (0.20, 0.100, 0.115)), 0.00095, 78000); D = np.stack([_J[:, k] for k in range(4)], 1)
    # dónde cae cada punto en su dedo: u a lo largo (m), v el ángulo alrededor; var: cerca de un nudillo
    U = np.zeros((len(A), 2)); var = np.zeros(len(A)); mejor = np.full(len(A), 9.0)
    for i in range(5):
        ac = 0.0
        for k in range(3):
            a, b = _J[i, k], _J[i, k + 1]; d = b - a; L = np.linalg.norm(d); d = d / L; h_ = np.clip((A - a) @ d, 0, L); p = A - a - h_[:, None] * d; r = np.linalg.norm(p, axis=1); e = E[DEDOS[i]]; w = np.cross(d, e); an = np.arctan2(p @ w, p @ e); m = r - RA[i, k] * 1.15 < mejor; ok = m & (r < 0.0165); U[ok] = np.stack([ac + h_, an], 1)[ok]; mejor = np.where(ok, r - RA[i, k] * 1.15, mejor); ac += L
        for k in range(0, 3): var = np.maximum(var, np.exp(-(np.linalg.norm(A - _J[i, k], axis=1) / 0.0125) ** 4))
    L_ = [Pieza('guante', A, B, C, 0, uv=U, var=var)]; V, N, T = malla_sdf(vendas, ((-0.106, -0.050, -0.045), (0.020, 0.052, 0.045)), 0.00085, 40000); an = np.arctan2(V[:, 2], V[:, 1]); L_.append(Pieza('vendas', V, N, T, 1, uv=np.stack([an * 0.28, V[:, 0] * 10], 1)))
    V, N, T = malla_sdf(manga, ((-0.49, -0.135, -0.150), (-0.055, 0.135, 0.120)), 0.0024, 34000); an = np.arctan2(V[:, 2], V[:, 1]); L_.append(Pieza('manga', V, N, T, 2, uv=np.stack([an * 0.55, V[:, 0] * 10], 1)))
    V, N, T = malla_sdf(brasa, ((-0.026,) * 3, (0.026,) * 3), 0.00050, 26000); r = np.linalg.norm(V, axis=1); a = np.array([celdas(v[0] * 105 + 3.1, v[1] * 105 + 1.7, v[2] * 105, 9) for v in V]); L_.append(Pieza('brasa', V, N, T, 3, uv=V[:, :2], calor=np.clip(1 - (a[:, 1] - a[:, 0]) / 0.20, 0, 1) ** 1.2)); return L_
def exportar():
    L = armar(); H = [dict(n='raiz', p=-1, a=[0, 0, 0]), dict(n='ante', p=0, a=[-0.20 * K, 0, -0.004 * K]), dict(n='palma', p=1, a=[0, 0, 0])]; ix = {}
    for i, n in enumerate(DEDOS):
        for k in range(3): ix[(i, k)] = len(H); H.append(dict(n=f'{n}{k}', p=2 if k == 0 else len(H) - 1, a=[round(float(x) * K, 5) for x in _J[i, k]]))
    ib = len(H); H.append(dict(n='brasa', p=-1, a=[0, 0, 0])); w = np.array([0.0, 0, 0]); tr = [(1, np.array([-0.20, 0, -0.004]), w - [0.006, 0, 0], 0.020), (2, w, np.array([0.030, 0.004, 0]), 0.014)] + [(2, np.array([0.012, y, 0]), _J[i, 0] * 0.90 + np.array([0.012, y, 0]) * 0.10, 0.010) for i, y in ((1, 0.012), (2, 0.004), (3, -0.005), (4, -0.013))] + [(ix[(i, k)], _J[i, k], _J[i, k + 1] + (_J[i, k + 1] - _J[i, k]) * (0.6 if k == 2 else 0), 0.0075) for i in range(5) for k in range(3)]
    f.hornear_oclusion(L, h=0.0012, largo=0.045, rayos=160)
    for p in L:
        f.curvatura(p)
        if p.nombre in ('guante', 'vendas'): p.huesos, p.pesos = ex.pesos_tramos(p.V, tr, 0.0042)
        else: j = 1 if p.nombre == 'manga' else ib; p.huesos = np.tile([[j, 0, 0, 0]], (len(p.V), 1)); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
        p.V = p.V * K; p.uv = p.uv * ([K, 1] if p.nombre == 'guante' else [1, 1])
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/mano.fj'), L, H, dict(id='mano', telas=[], ejes=[[round(float(x), 5) for x in E[n]] for n in DEDOS], rep=list(REP), puntas=[[round(float(x) * K, 5) for x in _J[i, 3]] for i in range(5)], radios=[[round(float(x) * K, 4) for x in RA[i]] for i in range(5)]), poca=0.5); return L
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'foto'; L = exportar() if q == 'exportar' else armar()
    if q == 'foto':
        import ver; from PIL import Image; k = 1.0; C = {0: (0.10, 0.065, 0.045), 1: (0.42, 0.37, 0.30), 2: (0.05, 0.05, 0.055), 3: (0.03, 0.02, 0.02)}; Q = [(p.V + ([0.066, 0.002, 0.040] if p.nombre == 'brasa' else 0), p.N, p.T, np.concatenate([np.tile([C[p.mat[0]]], (len(p.V), 1)), p.calor[:, None]], 1), 0, 0.6) for p in L]; I = []
        for i, (o, m) in enumerate((((0.13, 0.33, 0.36), (0.02, 0.01, 0.01)), ((0.36, -0.20, 0.22), (0.05, 0.0, 0.02)))): ver.foto(Q, f'/tmp/w/forja/_m{i}.png', ojo=o, mira=m, tam=(760, 620), lente=62, muestras=12, luces=[((-0.3, 0.5, 0.6), (1, 0.9, 0.8), 6, 0.1), ((0.5, -0.5, 0.2), (0.5, 0.6, 1), 3, 0.15)]); I.append(Image.open(f'/tmp/w/forja/_m{i}.png').convert('RGB'))
        O = Image.new('RGB', (1520, 620)); O.paste(I[0], (0, 0)); O.paste(I[1], (760, 0)); O.save('/tmp/w/forja/mano.png')
