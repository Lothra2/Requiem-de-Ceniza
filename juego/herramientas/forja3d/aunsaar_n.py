"""Aun-Saar, el Dios Sediento (acto 7), segunda escultura (27 dic 2026). Un coloso de mármol partido y cosido con oro, hueco, con la noche adentro: pectorales, deltoides, serratos y clavículas de verdad, placas que se
levantan y se corren por las grietas, la cabeza ovalada que un tajo de vacío le cruza de lado a lado, los brazos reventados, seis manos de oro que son garras, la boca de colmillos en el costado y un mantel de mármol
que se retuerce hasta acabar en esquirlas. Los huesos, los lugares y todo lo que hace son los de siempre (render/aun_vivo.ts): acá se le da carne a ese esqueleto.
La red de quiebres es LA MISMA de la tarjeta (`gr` de motor/forja/materia.ts, copiada acá punto por punto): la placa que se levanta en la malla y la veta de oro que pinta la materia caen en la misma línea.
    $PY aunsaar.py mira [frente|cabeza|...] | exportar"""
import sys, os, math, json, numpy as np
from numba import njit
import forja as f, exportar as ex
from forja import une, quita, cruza, huevo, hueso, caja, bola, suave, ruido, fbm, celdas, giro, malla_sdf, Pieza, rot, normales_malla
AQUI = os.path.dirname(os.path.abspath(__file__)); MOV = os.path.join(AQUI, '../../public_prueba/mov'); SAL = '/tmp/w/forja/aunsaar'; os.makedirs(SAL, exist_ok=True)
M0 = json.load(open(f'{MOV}/vivo/aun.json'))                       # el esqueleto de siempre (medidas en metros: x a su izquierda, y arriba, z adelante)
v3 = lambda p: np.array([p[0], -p[2], p[1]], float)                # de esa cuenta a la del taller (x a su izquierda, -y adelante, z arriba)
MARMOL, ORO, VACIO, DIENTE, GARGANTA, SANGRE, LUZ = range(7)

# ------------------------------------------------------------------ el ruido de la tarjeta, igual acá (comprobado contra lo que ella pinta: 1 de 255 de diferencia)
def _H(x, y, z):
    x, y, z = (np.asarray(q, np.uint32) for q in (x, y, z)); C, D, S = np.uint32(1664525), np.uint32(1013904223), np.uint32(16); x = x * C + D; y = y * C + D; z = z * C + D; x = x + y * z; y = y + z * x; z = z + x * y; x = x ^ (x >> S); y = y ^ (y >> S); z = z ^ (z >> S); x = x + y * z; y = y + z * x; z = z + x * y; return x ^ (y << np.uint32(7)) ^ z
def _per(x, y, z, P, s):
    x, y, z = x * P, y * P, z * P; i, j, k = (np.floor(q).astype(np.int64) for q in (x, y, z)); F = (x - i, y - j, z - k); U = [q * q * q * (q * (q * 6 - 15) + 10) for q in F]; r = 0.0
    for q in range(8):
        d = (q & 1, (q >> 1) & 1, q >> 2); h = _H(np.uint32((i + d[0]) % P) + np.uint32(s * 131), np.uint32((j + d[1]) % P) + np.uint32(s * 17), np.uint32((k + d[2]) % P) + np.uint32(s)); a = (h & np.uint32(0xffff)) / 65535.0 * 6.2831853; b = (h >> np.uint32(16)) / 65535.0 * 2 - 1; c = np.sqrt(np.maximum(0, 1 - b * b)); w = 1.0
        for e in range(3): w = w * (U[e] if d[e] else 1 - U[e])
        r = r + w * (np.cos(a) * c * (F[0] - d[0]) + np.sin(a) * c * (F[1] - d[1]) + b * (F[2] - d[2]))
    return r * 1.55
def _hacer_ruido():
    ruta = '/tmp/w/forja/cache/ruido_tarjeta.npy'
    if os.path.exists(ruta): return np.load(ruta)
    q = (np.arange(64) + .5) / 64; Z, Y, X = np.meshgrid(np.arange(64) / 64, q, q, indexing='ij'); a = _per(X, Y, Z, 8, 1) * .56 + _per(X, Y, Z, 16, 2) * .29 + _per(X, Y, Z, 32, 3) * .15; b = _per(X, Y, Z, 4, 5) * .55 + _per(X, Y, Z, 8, 6) * .3 + _per(X, Y, Z, 16, 7) * .15; p = (X * 8, Y * 8, Z * 8); c = [np.floor(v).astype(np.int64) for v in p]; d1 = np.full(X.shape, 9.0); d2 = d1.copy()
    for n in range(27):
        k = [c[e] + (n // 3 ** e) % 3 - 1 for e in range(3)]; h = _H(*[np.uint32(v % 8) + np.uint32(977) for v in k]); d = np.sqrt(sum((k[e] + ((h >> np.uint32(10 * e)) & np.uint32(1023)) / 1023.0 - p[e]) ** 2 for e in range(3))); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); d1 = np.minimum(d1, d)
    r = np.round(np.clip(np.stack([.5 + a, .5 + b, d1 / 1.1, (d2 - d1) * 1.6], -1), 0, 1) * 255).astype(np.uint8); os.makedirs(os.path.dirname(ruta), exist_ok=True); np.save(ruta, r); return r
RU = _hacer_ruido()
_k = np.stack(np.meshgrid(np.arange(4), np.arange(4), np.arange(4), indexing='ij'), -1).reshape(-1, 3); _h4 = _H(*[_k[:, e].astype(np.uint32) + np.uint32(4177) for e in range(3)]); SEM = np.stack([((_h4 >> np.uint32(10 * e)) & np.uint32(1023)) / 1023.0 for e in range(3)], 1).reshape(4, 4, 4, 3); AZ = ((_h4 & np.uint32(255)) / 255.0).reshape(4, 4, 4)
@njit(fastmath=True)
def ru(x, y, z, c):
    """texture(tRu, p)[c]"""
    x, y, z = x * 64 - .5, y * 64 - .5, z * 64 - .5; i, j, k = math.floor(x), math.floor(y), math.floor(z); u, v, w = x - i, y - j, z - k; i, j, k = int(i) & 63, int(j) & 63, int(k) & 63; a, b, d = (i + 1) & 63, (j + 1) & 63, (k + 1) & 63
    return (((RU[k, j, i, c] * (1 - u) + RU[k, j, a, c] * u) * (1 - v) + (RU[k, b, i, c] * (1 - u) + RU[k, b, a, c] * u) * v) * (1 - w) + ((RU[d, j, i, c] * (1 - u) + RU[d, j, a, c] * u) * (1 - v) + (RU[d, b, i, c] * (1 - u) + RU[d, b, a, c] * u) * v) * w) / 255.0
@njit(fastmath=True)
def corre(x, y, z):
    """Por dónde pasa la red: el mismo lugar corrido que usa la materia (`red` en jefes3d/aunsaar.ts)."""
    a, b, c = x * 1.1, y * 1.1, z * 1.1; d, e, g = x * 6.0, y * 6.0, z * 6.0
    return x + (ru(a, b, c, 0) - .5) * .040 + (ru(d, e, g, 0) - .5) * .0075, y + (ru(a, b, c, 1) - .5) * .040 + (ru(d, e, g, 1) - .5) * .0075, z + (ru(b, c, a, 0) - .5) * .040 + (ru(e, g, d, 1) - .5) * .0075
KB, OB = 3.4, .51                                                  # las placas: celdas de 7,4 cm (gr(T * KB + OB))
@njit(fastmath=True)
def placa(x, y, z, k=KB, o=OB):
    """gr(p * k + o) con todo lo que la textura no cuenta: a cuánto está el borde (metros), el azar de la placa y hacia dónde queda su centro."""
    s = 1.0 / (4 * k); X, Y, Z = (x * k + o) * 4, (y * k + o) * 4, (z * k + o - .5 / 96) * 4; cx, cy, cz = int(math.floor(X)), int(math.floor(Y)), int(math.floor(Z)); d1 = 99.0; ax = ay = az = q = 0.0
    for i in range(-1, 2):
        for j in range(-1, 2):
            for l in range(-1, 2):
                a, b, c = (cx + i) & 3, (cy + j) & 3, (cz + l) & 3; u, v, w = cx + i + SEM[a, b, c, 0] - X, cy + j + SEM[a, b, c, 1] - Y, cz + l + SEM[a, b, c, 2] - Z; d = u * u + v * v + w * w
                if d < d1: d1 = d; ax, ay, az = u, v, w; q = AZ[a, b, c]
    e = 9.0
    for i in range(-1, 2):
        for j in range(-1, 2):
            for l in range(-1, 2):
                a, b, c = (cx + i) & 3, (cy + j) & 3, (cz + l) & 3; u, v, w = cx + i + SEM[a, b, c, 0] - X, cy + j + SEM[a, b, c, 1] - Y, cz + l + SEM[a, b, c, 2] - Z; p, r, t = u - ax, v - ay, w - az; m = p * p + r * r + t * t
                if m > 1e-4: e = min(e, ((ax + u) * p + (ay + v) * r + (az + w) * t) * .5 / math.sqrt(m))
    return e * s, q, ax * s, ay * s, az * s

# ------------------------------------------------------------------ el torso, en la postura de verdad (los brazos bajos). Primero la columna de carne (medio ancho, hondo adelante y atrás, por alturas) y encima el relieve de
# cada músculo, dibujado como un mapa sobre la piel desenrollada (s: metros hacia su costado desde el esternón, z): así las masas crecen del cuerpo y no se le pegan como bolas
@njit(fastmath=True)
def _gira2(a, b, an): c, s = math.cos(an), math.sin(an); return a * c - b * s, a * s + b * c
_LO = np.array([  # z, medio ancho, hondo adelante, hondo atrás, centro en y
    (.80, .196, .118, .116, .012), (.90, .206, .126, .122, .012), (.99, .208, .128, .124, .012), (1.07, .192, .116, .114, .010), (1.14, .180, .108, .108, .010), (1.21, .186, .112, .114, .012), (1.29, .212, .130, .124, .016), (1.37, .242, .146, .134, .020),
    (1.43, .258, .142, .140, .024), (1.475, .258, .118, .136, .030), (1.515, .240, .092, .118, .036), (1.550, .176, .076, .100, .036), (1.585, .122, .074, .088, .030), (1.625, .098, .078, .080, .022), (1.68, .090, .080, .076, .012), (1.76, .086, .080, .074, .004)])
from scipy.interpolate import PchipInterpolator
_zz = np.linspace(.78, 1.78, 401); LOFT = np.stack([PchipInterpolator(_LO[:, 0], _LO[:, k])(np.clip(_zz, .80, 1.76)) for k in range(1, 5)], 1); LOFD = np.gradient(LOFT, _zz, axis=0)
@njit(fastmath=True)
def columna(x, y, z):
    """La carne lisa: distancia, y dónde cae en el mapa (s)."""
    t = min(399.999, max(0.0, (z - .78) * 400)); i = int(t); t -= i; a, bf, bb, c = (LOFT[i, 0] * (1 - t) + LOFT[i + 1, 0] * t, LOFT[i, 1] * (1 - t) + LOFT[i + 1, 1] * t, LOFT[i, 2] * (1 - t) + LOFT[i + 1, 2] * t, LOFT[i, 3] * (1 - t) + LOFT[i + 1, 3] * t)
    dy = y - c; at = dy < 0; b = bf if at else bb; da, db = LOFD[i, 0], (LOFD[i, 1] if at else LOFD[i, 2]); n = 2.25; X, Y = max(abs(x), 1e-5), max(abs(dy), 1e-5); p, q = (X / a) ** n, (Y / b) ** n; r = (p + q) ** (1 / n); h = r ** (1 - n); gx, gy, gz = h * p / X, h * q / Y, h * (p * da / a + q * db / b); return (r - 1) / math.sqrt(gx * gx + gy * gy + gz * gz + 1e-9), .2 * math.atan2(X, -dy)
@njit(fastmath=True)
def _poli(s, z, P):
    """Cuánto falta para salir del dibujo del músculo (positivo adentro)."""
    n = P.shape[0]; d = 1e9; ad = False; j = n - 1
    for i in range(n):
        ax, ay, bx, by = P[i, 0], P[i, 1], P[j, 0], P[j, 1]; ex, ey, wx, wy = bx - ax, by - ay, s - ax, z - ay; t = min(1.0, max(0.0, (wx * ex + wy * ey) / (ex * ex + ey * ey))); qx, qy = wx - ex * t, wy - ey * t; d = min(d, qx * qx + qy * qy)
        if (ay > z) != (by > z) and s < (bx - ax) * (z - ay) / (by - ay) + ax: ad = not ad
        j = i
    d = math.sqrt(d); return d if ad else -d
@njit(fastmath=True)
def _lomo(d, w):  # el corte de un músculo: sube redondo desde su borde
    if d <= 0: return 0.0
    t = min(1.0, d / w); return math.sqrt(max(0.0, 1 - (1 - t) ** 2))
@njit(fastmath=True)
def _cuerda(s, z, a, b, c, e): ex, ey, wx, wy = c - a, e - b, s - a, z - b; t = min(1.0, max(0.0, (wx * ex + wy * ey) / (ex * ex + ey * ey))); return math.sqrt((wx - ex * t) ** 2 + (wy - ey * t) ** 2)
@njit(fastmath=True)
def _mayor(a, b, k): return -une(-a, -b, k)
def _curvo(P, n=5):
    """El dibujo de un músculo sin esquinas: una curva cerrada por sus puntos."""
    P = np.array(P, float); m = len(P); o = []
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for k in range(n): t = k / n; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)
PEC = _curvo([(.014, 1.505), (.080, 1.522), (.170, 1.538), (.260, 1.522), (.306, 1.452), (.276, 1.386), (.222, 1.328), (.150, 1.292), (.080, 1.290), (.030, 1.314), (.012, 1.365)])
OBL = _curvo([(.095, 1.085), (.120, 1.165), (.185, 1.205), (.270, 1.185), (.335, 1.110), (.320, 1.030), (.240, .985), (.150, 1.000)])
DOR = _curvo([(.285, 1.440), (.360, 1.475), (.470, 1.430), (.560, 1.300), (.585, 1.130), (.500, 1.085), (.400, 1.150), (.330, 1.230), (.290, 1.330)])
OMO = _curvo([(.350, 1.505), (.470, 1.530), (.560, 1.470), (.545, 1.380), (.450, 1.365), (.370, 1.420)])
TRA = _curvo([(.470, 1.600), (.640, 1.680), (.640, 1.240), (.600, 1.270), (.560, 1.420), (.440, 1.545)])
@njit(fastmath=True)
def relieve(s, z):
    h = .064 * _lomo(_poli(s, z, PEC), .078) * (.34 + .66 * suave(1.540, 1.395, z)) * (.72 + .28 * suave(.02, .14, s))                                                   # el pecho: lleno abajo, se afina hacia la clavícula
    for i in range(3): zc = 1.254 - .068 * i + .16 * (s - .046); a, b = abs(s - .047) - .012, abs(z - zc) - .008; h = _mayor(h, .0150 * _lomo(.024 - math.sqrt(max(a, 0.0) ** 2 + max(b, 0.0) ** 2) - min(max(a, b), 0.0), .034), .010)      # los pisos del vientre
    a, b = abs(s - .040) - .008, abs(z - .990) - .060; h = _mayor(h, .0130 * _lomo(.026 - math.sqrt(max(a, 0.0) ** 2 + max(b, 0.0) ** 2) - min(max(a, b), 0.0), .036), .010)
    for i in range(5): zc = 1.318 - .040 * i; h = _mayor(h, .0200 * _lomo(.0230 - _cuerda(s, z, .176 + .004 * i, zc - .030, .275 - .004 * i, zc + .026), .026) * suave(.315, .240, s), .007)                                                 # serratos
    h = _mayor(h, .026 * _lomo(_poli(s, z, OBL), .070), .014); h = _mayor(h, .028 * _lomo(_poli(s, z, DOR), .090), .016); h = _mayor(h, .022 * _lomo(_poli(s, z, OMO), .060), .012); h = _mayor(h, .026 * _lomo(_poli(s, z, TRA), .080), .014)
    h = _mayor(h, .020 * _lomo(.034 - _cuerda(s, z, .588, .960, .586, 1.300), .040), .012)                                                                                  # los lomos
    h -= .012 * suave(.030, .0, _cuerda(s, z, .240, 1.010, .060, .870)) + .008 * suave(.016, .0, s) * suave(1.34, 1.27, z) + .014 * suave(.590, .628, s)               # la ingle, la línea del medio y el surco de la espalda
    h -= .012 * suave(.040, .0, _cuerda(s, z, .030, 1.292, .150, 1.225))                                                                                               # el arco de las costillas
    return h
@njit(fastmath=True)
def torso(x, y, z):
    X = abs(x); d, s = columna(x, y, z); d -= relieve(s, z)
    d = une(d, hueso(X, y, z, .020, -.074, 1.508, .105, -.068, 1.524, .0130, .0110), .024); d = une(d, hueso(X, y, z, .105, -.068, 1.524, .235, .004, 1.545, .0110, .0150), .024)              # clavículas en ese, medio hundidas
    d = quita(d, huevo(X, y, z, .098, -.030, 1.572, .052, .032, .022), .030); d = quita(d, bola(X, y, z, 0, -.098, 1.530, .020), .020)                                                     # la fosa de cada una y la horquilla
    d = une(d, hueso(X, y, z, .013, -.070, 1.522, .088, .012, 1.728, .0140, .0210), .016); d = une(d, hueso(X, y, z, .054, -.046, 1.545, .078, -.026, 1.700, .0090, .0085), .014); d = une(d, huevo(X, y, z, 0, -.068, 1.628, .015, .016, .026), .016)   # los tendones del cuello y la nuez
    return max(max(d, z - 1.735), .845 - z)
# ------------------------------------------------------------------ el brazo, también bajo, y cómo vuelve a la cruz en que lo guarda el esqueleto
HOM, COD = np.array([.2957, .0501, 1.4662]), np.array([.5906, .0912, 1.4663])   # sus coyunturas en cruz (las de siempre)
_C = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)                          # de esta cuenta a la del esqueleto (x, alto, adelante)
def _re(e, g): return rot(e, math.radians(g))
RH = _C.T @ (_re([0, 1, 0], -12) @ _re([0, 0, 1], -57) @ _re([1, 0, 0], 5)) @ _C   # el hombro izquierdo en reposo (el derecho es su espejo)
RC = _C.T @ _re([0, 1, 0], -20) @ _C                                               # y su codo
COD_R = RH @ (COD - HOM) + HOM; RHC = RH @ RC
def baja(V, codo=False):
    """De la cruz al reposo (lado izquierdo)."""
    V = np.asarray(V, float)
    if codo: V = (V - COD) @ RC.T + COD
    return (V - HOM) @ RH.T + HOM
def sube(V, codo=False):
    V = (np.asarray(V, float) - HOM) @ RH + HOM; return (V - COD) @ RC + COD if codo else V
_p = lambda q, codo=False: tuple(float(v) for v in baja(np.array([q], float), codo)[0])
E1, E2, E3 = _p((.2957, .0501, 1.4662)), _p((.5906, .0912, 1.4663)), _p((.80, .0912, 1.4663), True)   # hombro, codo y donde se le acaba el brazo
B1, B2 = _p((.400, .040, 1.462)), _p((.500, .052, 1.466)); T1, T2 = _p((.390, .118, 1.470)), _p((.510, .120, 1.470)); F1, F2 = _p((.625, .062, 1.476), True), _p((.745, .078, 1.470), True); G1, G2 = _p((.620, .124, 1.458), True), _p((.740, .112, 1.462), True)
@njit(fastmath=True)
def brazo(x, y, z):
    X = x; d = hueso(X, y, z, E1[0], E1[1], E1[2], E2[0], E2[1], E2[2], .074, .062)
    # el deltoides: una masa que baja en gota hasta la mitad del brazo, con sus tres cabezas apenas separadas
    d = une(d, huevo(X, y, z, .330, .050, 1.462, .104, .106, .112), .050); d = une(d, hueso(X, y, z, .345, .040, 1.440, .425, .022, 1.305, .092, .052), .040)
    d = une(d, hueso(X, y, z, B1[0], B1[1], B1[2], B2[0], B2[1], B2[2], .058, .050), .024); d = une(d, hueso(X, y, z, T1[0], T1[1], T1[2], T2[0], T2[1], T2[2], .058, .048), .024)                         # bíceps y tríceps
    d = une(d, hueso(X, y, z, E2[0], E2[1], E2[2], E3[0], E3[1], E3[2], .062, .058), .075); d = une(d, hueso(X, y, z, F1[0], F1[1], F1[2], F2[0], F2[1], F2[2], .052, .046), .040); d = une(d, hueso(X, y, z, G1[0], G1[1], G1[2], G2[0], G2[1], G2[2], .052, .046), .040)   # el antebrazo, con sus dos masas
    d = quita(d, hueso(X, y, z, .318, -.066, 1.500, .428, -.040, 1.330, .006, .004), .018); d = quita(d, hueso(X, y, z, .372, .148, 1.480, .440, .082, 1.330, .006, .004), .018)                         # los surcos entre sus cabezas
    return d
@njit(fastmath=True)
def carne(x, y, z): return une(une(torso(x, y, z), brazo(abs(x), y, z), .034), huevo(x, y, z, .070, -.052, 1.175, .108, .068, .190), .040)   # (y el bulto de la boca, que le empuja la piel desde adentro)
# ------------------------------------------------------------------ la cabeza: un óvalo alargado que se angosta en la barbilla
@njit(fastmath=True)
def ovalo(x, y, z): d = une(huevo(x, y, z, 0, .002, 1.846, .136, .160, .176), huevo(x, y, z, 0, -.040, 1.705, .090, .112, .112), .105); return d
# ------------------------------------------------------------------ cómo se parte: los pedazos (uno por hueso), las grietas anchas del retrato y las placas
NOMBRES = ['espalda_r', 'espalda_l', 'lumbar', 'cadera', 'costado_r', 'vientre', 'pecho_l', 'pecho_r', 'cuello', 'hombro_l', 'brazo_l', 'antebrazo_l', 'hombro_r', 'brazo_r', 'antebrazo_r']
SE = np.array([(-.137, .124, 1.405), (.144, .120, 1.425), (.027, .124, 1.165), (0, .002, .935), (-.183, -.026, 1.170), (.059, -.122, 1.150), (.151, -.101, 1.410), (-.144, -.101, 1.430), (0, .005, 1.640)])
SEAM = np.array([.262, .030, 1.460]); SEAN = np.array([.965, -.060, .255]); SEAN = SEAN / np.linalg.norm(SEAN)   # por dónde se separa el brazo (en reposo, lado izquierdo)
def _piel(x, z, atras=False, fn=None):   # dónde está la piel, de frente o de espaldas
    a, b = (-.45, .03) if not atras else (.45, .03)
    for _ in range(40): m = (a + b) / 2; a, b = (a, m) if carne(x, m, z) < 0 else (m, b)
    return (a + b) / 2
def _tramos(*L):
    o = []
    for atras, P in L:
        Q = [(x, _piel(x, z, atras), z, r) for x, z, r in P]; o += [(*Q[i][:3], *Q[i + 1][:3], Q[i][3], Q[i + 1][3]) for i in range(len(Q) - 1)]
    return np.array(o)
ANCHAS = _tramos((False, [(-.270, 1.556, .010), (-.236, 1.516, .024), (-.224, 1.478, .034), (-.240, 1.440, .020), (-.268, 1.395, .010), (-.290, 1.350, .008)]),                                                              # la del hombro, que abre el pecho
                 (False, [(-.040, 1.315, .008), (-.074, 1.262, .018), (-.090, 1.190, .021), (-.106, 1.125, .037), (-.078, 1.050, .026), (-.115, .970, .029), (-.155, .900, .018)]), (False, [(-.078, 1.050, .020), (-.055, .965, .026), (-.010, .895, .014)]),   # la del vientre, con su rama
                 (False, [(.196, 1.300, .006), (.192, 1.215, .008), (.182, 1.135, .013), (.168, 1.060, .019), (.145, .985, .018), (.120, .915, .010)]),                                                                     # la del costado
                 (False, [(-.215, 1.452, .005), (-.160, 1.402, .006), (-.112, 1.352, .006), (-.050, 1.322, .005)]), (False, [(.012, 1.400, .003), (.060, 1.345, .005), (.150, 1.300, .005), (.190, 1.290, .004)]),
                 (True, [(-.050, 1.470, .008), (-.015, 1.370, .014), (.030, 1.270, .018), (-.020, 1.150, .020), (-.070, 1.040, .016)]), (True, [(.030, 1.270, .012), (.110, 1.220, .010), (.180, 1.180, .006)]))
KF, OF = 7.6, .17                                                  # las placas chicas: 3,3 cm (el canto de las grietas anchas y el cuarteado fino)
@njit(fastmath=True)
def _linea(x, y, z, A):
    m = 9.0
    for i in range(A.shape[0]): q = A[i]; m = min(m, hueso(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]))
    return m
@njit(fastmath=True)
def rota(x, y, z, A, tope):
    """La grieta ancha (negativo adentro): se comió enteras las placas chicas que tocó, por eso su canto va en ángulos."""
    X, Y, Z = corre(x, y, z); c = _linea(X, Y, Z, A)
    if c > tope: return c - .012
    s = 1.0 / (4 * KF); U, V, W = (X * KF + OF) * 4, (Y * KF + OF) * 4, (Z * KF + OF - .5 / 96) * 4; cx, cy, cz = int(math.floor(U)), int(math.floor(V)), int(math.floor(W)); a1 = b1 = 99.0; ax = ay = az = bx = by = bz = 0.0
    for i in range(-1, 2):
        for j in range(-1, 2):
            for l in range(-1, 2):
                a, b, e = (cx + i) & 3, (cy + j) & 3, (cz + l) & 3; px, py, pz = cx + i + SEM[a, b, e, 0], cy + j + SEM[a, b, e, 1], cz + l + SEM[a, b, e, 2]; u, v, w = px - U, py - V, pz - W; d = u * u + v * v + w * w
                if _linea((px / 4 - OF) / KF, (py / 4 - OF) / KF, (pz / 4 - OF + .5 / 96) / KF, A) < .004 + .006 * (AZ[a, b, e] - .5):
                    if d < a1: a1 = d; ax, ay, az = u, v, w
                elif d < b1: b1 = d; bx, by, bz = u, v, w
    if a1 > 90: return c + .003
    if b1 > 90: return -.05
    p, q, r = ax - bx, ay - by, az - bz; return min(c + .003, (a1 - b1) / (2 * math.sqrt(p * p + q * q + r * r) + 1e-6) * s)
@njit(fastmath=True)
def dueno(x, y, z):   # de quién es una placa del tronco (9: ya es del brazo)
    X = abs(x)
    if (X - SEAM[0]) * SEAN[0] + (y - SEAM[1]) * SEAN[1] + (z - SEAM[2]) * SEAN[2] > 0: return 9
    m = 9e9; o = 0
    for j in range(9):
        d = (x - SE[j, 0]) ** 2 + (y - SE[j, 1]) ** 2 + (z - SE[j, 2]) ** 2
        if j == 8: d *= .72
        if d < m: m = d; o = j
    return o
@njit(fastmath=True)
def dueno_b(x, y, z):   # y una del brazo izquierdo, en cruz (9 hombro, 10 brazo, 11 antebrazo, 0 el tronco, -1 donde se partió)
    a, b, c = x - HOM[0], y - HOM[1], z - HOM[2]; p, q, r = RH[0, 0] * a + RH[0, 1] * b + RH[0, 2] * c + HOM[0], RH[1, 0] * a + RH[1, 1] * b + RH[1, 2] * c + HOM[1], RH[2, 0] * a + RH[2, 1] * b + RH[2, 2] * c + HOM[2]
    if x < .47 and (p - SEAM[0]) * SEAN[0] + (q - SEAM[1]) * SEAN[1] + (r - SEAM[2]) * SEAN[2] < 0: return 0
    return 9 if x < .462 else 10 if x < .628 else 11
@njit(fastmath=True)
def parte(x, y, z, i):
    """Lo que falta hasta la costura del pedazo i (negativo adentro), siguiendo las placas grandes."""
    X, Y, Z = corre(x, y, z); s = 1.0 / (4 * KB); U, V, W = (X * KB + OB) * 4, (Y * KB + OB) * 4, (Z * KB + OB - .5 / 96) * 4; cx, cy, cz = int(math.floor(U)), int(math.floor(V)), int(math.floor(W)); a1 = b1 = 99.0; ax = ay = az = bx = by = bz = 0.0
    for e in range(-1, 2):
        for j in range(-1, 2):
            for l in range(-1, 2):
                a, b, c = (cx + e) & 3, (cy + j) & 3, (cz + l) & 3; px, py, pz = cx + e + SEM[a, b, c, 0], cy + j + SEM[a, b, c, 1], cz + l + SEM[a, b, c, 2]; u, v, w = px - U, py - V, pz - W; d = u * u + v * v + w * w; sx, sy, sz = (px / 4 - OB) / KB, (py / 4 - OB) / KB, (pz / 4 - OB + .5 / 96) / KB
                if (dueno(sx, sy, sz) if i < 9 else dueno_b(sx, sy, sz)) == i:
                    if d < a1: a1 = d; ax, ay, az = u, v, w
                elif d < b1: b1 = d; bx, by, bz = u, v, w
    if a1 > 90: return .08
    if b1 > 90: return -.08
    p, q, r = ax - bx, ay - by, az - bz; return (a1 - b1) / (2 * math.sqrt(p * p + q * q + r * r) + 1e-6) * s
@njit(fastmath=True)
def abierta(x, y, z): return suave(.62, .80, ru(x * .62 + .7, y * .62 + .7, z * .62 + .7, 0))      # dónde las juntas se abrieron (la materia usa la misma cuenta)
@njit(fastmath=True)
def labra(x, y, z, k=1.0):
    """Lo que la placa le suma o le quita a la piel: cada una a su altura y apenas ladeada, la junta que se abrió y las esquinas saltadas. Lisa por dentro: es mármol, no barro."""
    X, Y, Z = corre(x, y, z); e, q, u, v, w = placa(X, Y, Z); a = q * 6.2831 * 7.0; t = .040 * (u * math.cos(a) + v * math.sin(a) + w * math.cos(a * 1.7 + 1)); ab = abierta(x, y, z); h = (q - .5) * .0050 + t - (.0014 + .0075 * ab) * suave(.0020 + .0034 * ab, .0006, e)
    if e < .016: g, r, u, v, w = placa(X, Y, Z, KF, OF); h -= .0046 * suave(.0, .0022, g) * suave(.016, .009, e) * (1.0 if r < .08 + .22 * ab else 0.0)
    return k * h
@njit(fastmath=True)
def liso(x, y, z): return min(carne(x, y, z), ovalo(x, y, z))
@njit(fastmath=True)
def partido(x, y, z):
    """Para mirar: el cuerpo entero con sus placas y sus grietas (los brazos con la red en la cruz)."""
    d = carne(x, y, z)
    if d < .03:
        X = abs(x); p = (X - SEAM[0]) * SEAN[0] + (y - SEAM[1]) * SEAN[1] + (z - SEAM[2]) * SEAN[2]
        if p > 0:
            a, b, c = X - HOM[0], y - HOM[1], z - HOM[2]; u, v, w = RH[0, 0] * a + RH[1, 0] * b + RH[2, 0] * c + HOM[0], RH[0, 1] * a + RH[1, 1] * b + RH[2, 1] * c + HOM[1], RH[0, 2] * a + RH[1, 2] * b + RH[2, 2] * c + HOM[2]; d = d - labra(u, v, w)
        else: d = max(d - labra(x, y, z), -rota(x, y, z, ANCHAS, .05))
        d = max(d, .0025 - abs(p))
    d = max(d, -(carne(x, y, z) + .024)); d = min(d, carne(x, y, z) + .034)
    o = ovalo(x, y, z)
    if o < .02: o -= labra(x, y, z, .8)
    return min(d, o)
@njit(fastmath=True)
def _color(x, y, z):
    if carne(x, y, z) < -.012 and ovalo(x, y, z) > 0: return (.10, .03, .30)
    return (.60, .60, .62)
# ------------------------------------------------------------------ los pedazos: cáscaras de mármol con su grueso (el brazo se esculpe bajo y se guarda en cruz)
ESP = .024
def _brazo_cruz(codo, sg):
    R = RHC if codo else RH; T = (HOM - RH @ HOM) if not codo else None   # reposo = R (p - HOM) + HOM, y con codo reposo = RH (RC (p - COD) + COD - HOM) + HOM
    if codo: T = RH @ (COD - RC @ COD - HOM) + HOM
    Ri = R.T; 
    @njit(fastmath=True)
    def g(x, y, z): a, b, c = x - T[0], y - T[1], z - T[2]; return Ri[0, 0] * a + Ri[0, 1] * b + Ri[0, 2] * c, Ri[1, 0] * a + Ri[1, 1] * b + Ri[1, 2] * c, Ri[2, 0] * a + Ri[2, 1] * b + Ri[2, 2] * c
    return g
MUN = .722                                                         # hasta dónde llega el brazo (en cruz)
AN_B = {1: np.array([(.640, .020, 1.490, .690, .050, 1.440, .006, .010), (.640, .020, 1.490, .610, .060, 1.530, .010, .005)]), -1: np.array([(.462, -.010, 1.400, .470, -.020, 1.470, .010, .015), (.470, -.020, 1.470, .455, .010, 1.545, .015, .008), (.655, .030, 1.500, .690, .040, 1.445, .005, .007)])}   # sus grietas anchas: el derecho bajo el hombro, el izquierdo junto al muñón
@njit(fastmath=True)
def _hueco_boca(x, y, z):   # el sitio de la boca en el vientre
    X, Y, Z = x - .066, y + .1277, z - 1.175; c, s = .9553, .2955; a = X * c + Y * s; b = -X * s + Y * c; u, w = a * .995 - Z * .0998, a * .0998 + Z * .995; t = min(1.0, abs(w) / .158); return max((abs(u) - .080 * (1 - t ** 1.9)) * .85, abs(w) - .158, b - .10)
def campo(i):
    """El pedazo i en la postura de reposo."""
    if i < 9:
        @njit(fastmath=True)
        def c(x, y, z):
            s = carne(x, y, z)
            if s > .03 or s < -.06: return s if s > 0 else -s - ESP
            p = parte(x, y, z, i); g = .0013 + .0042 * abierta(x, y, z); d = max(s - labra(x, y, z), -(s + ESP + .005 * ruido(x * 26, y * 26, z * 26, 9))); d = max(d, p + g)
            if d < .02:
                d = max(d, -rota(x, y, z, ANCHAS, .05))
                if i in (4, 5, 6): d = max(d, -_hueco_boca(x, y, z))
            return d
        return c
    sg = 1 if i < 12 else -1; k = 9 + (i - 9) % 3; codo = k == 11; cr = _brazo_cruz(codo, sg); AN = AN_B[sg]
    @njit(fastmath=True)
    def c(x, y, z):
        X = x * sg; s = carne(X, y, z)
        if s > .03: return s
        u, v, w = cr(X, y, z)
        if codo and u < .54: return max(s, .54 - u)
        p = parte(u * sg, v, w, k) if sg > 0 else parte_d(u, v, w, k); d = max(s - labra(u * sg, v, w), p + .0016 + .0040 * abierta(u * sg, v, w))
        if d < .02: d = max(d, -rota_b(u, v, w, sg, AN))
        if codo:   # el muñón: el mármol se acaba en dientes, adentro la roca con oro, y lo que le cuelga
            X2, Y2, Z2 = corre(u * sg, v, w); e, q, a, b, cc = placa(X2, Y2, Z2, KF, OF); e2, q2, a2, b2, c2 = placa(X2, Y2, Z2, KF * 2.2, .33); r = math.sqrt((v - .0912) ** 2 + (w - 1.4663) ** 2); fin = MUN + .046 * (q - .5) + .010 * (q2 - .5)
            cas = max(d, u - fin, .040 - r); nuc = max(s + .016, u - (MUN - .030 + .040 * (q2 - .4) + .018 * suave(.045, .0, r)) + .0); d = min(cas, max(nuc, p + .0016))
        return d
    return c
@njit(fastmath=True)
def parte_d(u, v, w, k):
    """La costura en el brazo derecho: la red en su lado, el dueño como en el izquierdo."""
    X, Y, Z = corre(-u, v, w); s = 1.0 / (4 * KB); U, V, W = (X * KB + OB) * 4, (Y * KB + OB) * 4, (Z * KB + OB - .5 / 96) * 4; cx, cy, cz = int(math.floor(U)), int(math.floor(V)), int(math.floor(W)); a1 = b1 = 99.0; ax = ay = az = bx = by = bz = 0.0
    for e in range(-1, 2):
        for j in range(-1, 2):
            for l in range(-1, 2):
                a, b, c = (cx + e) & 3, (cy + j) & 3, (cz + l) & 3; px, py, pz = cx + e + SEM[a, b, c, 0], cy + j + SEM[a, b, c, 1], cz + l + SEM[a, b, c, 2]; p, q, r = px - U, py - V, pz - W; d = p * p + q * q + r * r
                if dueno_b(-(px / 4 - OB) / KB, (py / 4 - OB) / KB, (pz / 4 - OB + .5 / 96) / KB) == k:
                    if d < a1: a1 = d; ax, ay, az = p, q, r
                elif d < b1: b1 = d; bx, by, bz = p, q, r
    if a1 > 90: return .08
    if b1 > 90: return -.08
    p, q, r = ax - bx, ay - by, az - bz; return (a1 - b1) / (2 * math.sqrt(p * p + q * q + r * r) + 1e-6) * s
@njit(fastmath=True)
def rota_b(u, v, w, sg, A):   # (los tramos de cada brazo están dados en el lado izquierdo; la red, en el suyo)
    if sg > 0: return rota(u, v, w, A, .05)
    X, Y, Z = corre(-u, v, w); return _linea(-X, Y, Z, A) + .004 * ruido(u * 40, v * 40, w * 40, 5)
_LL = []
def _val(fn, V):
    for g, k in _LL:
        if k is fn: return g(V)
    from numba import prange
    @njit(parallel=True, fastmath=True)
    def g(V):
        o = np.empty(len(V))
        for k in prange(len(V)): o[k] = fn(V[k, 0], V[k, 1], V[k, 2])
        return o
    _LL.append((g, fn)); return g(V)
# ------------------------------------------------------------------ el oro que le echaron encima: manchas enteras de pan de oro (en reposo, de frente; el radio en metros)
def _mancha(V, L, atras=None):
    """0 a 1: cuánto oro hay en cada punto, por tramos de cápsula."""
    o = np.zeros(len(V))
    for (ax, ay, az, bx, by, bz, ra, rb) in L:
        a, b = np.array([ax, ay, az]), np.array([bx, by, bz]); e = b - a; t = np.clip(((V - a) @ e) / max(1e-9, e @ e), 0, 1); r = ra + (rb - ra) * t; o = np.maximum(o, 1 - np.linalg.norm(V - a - t[:, None] * e, axis=1) / np.maximum(r, 1e-4))
    return np.clip(o, 0, 1)
ORO_T = _tramos((False, [(-.300, 1.535, .030), (-.262, 1.558, .034), (-.215, 1.535, .030)]), (False, [(-.196, 1.500, .030), (-.158, 1.450, .040), (-.120, 1.395, .044), (-.088, 1.345, .042), (-.062, 1.312, .032)]),     # el hombro, y la banda que le cruza el pecho
                (False, [(.120, 1.475, .020), (.160, 1.430, .028), (.200, 1.380, .028), (.220, 1.330, .022)]), (False, [(-.205, 1.290, .022), (-.180, 1.230, .026), (-.158, 1.160, .024), (-.146, 1.090, .020)]),                                  # el otro pecho y las costillas
                (False, [(-.150, 1.030, .036), (-.095, .985, .034)]), (False, [(-.035, 1.020, .034), (.000, .950, .038), (.015, .880, .034)]), (False, [(.214, 1.250, .018), (.206, 1.130, .022), (.186, 1.000, .026)]),                         # las caderas y el costado
                (False, [(-.062, 1.585, .024), (-.078, 1.640, .018)]), (True, [(-.170, 1.500, .038), (-.100, 1.400, .040), (-.030, 1.300, .034)]), (True, [(.150, 1.330, .030), (.120, 1.180, .040), (.050, 1.060, .036)]))
def cuerpo(h=.0036, tris=15000, tb=11000):
    L = []; CJ = {0: ((-.33, -.02, 1.16), (.06, .24, 1.62)), 1: ((-.06, -.02, 1.16), (.33, .24, 1.62)), 2: ((-.22, -.02, .98), (.25, .24, 1.36)), 3: ((-.25, -.19, .82), (.25, .20, 1.12)), 4: ((-.29, -.20, .98), (.03, .20, 1.38)), 5: ((-.14, -.24, .95), (.27, .08, 1.36)), 6: ((-.06, -.25, 1.22), (.33, .08, 1.62)), 7: ((-.33, -.25, 1.22), (.06, .08, 1.62)), 8: ((-.26, -.16, 1.48), (.26, .20, 1.76))}
    for i, n in enumerate(NOMBRES):
        sg = 1 if i < 12 else -1; k = 9 + (i - 9) % 3
        if i < 9: caja_ = CJ[i]
        else: c = {9: ((.17, -.12, 1.14), (.50, .22, 1.62)), 10: ((.30, -.14, 1.06), (.60, .20, 1.44)), 11: ((.38, -.20, .90), (.68, .16, 1.32))}[k]; caja_ = c if sg > 0 else ((-c[1][0], c[0][1], c[0][2]), (-c[0][0], c[1][1], c[1][2]))
        fn = campo(i); V, N, T = malla_sdf(fn, caja_, h, tris if i < 9 else tb, L=1.7); s = _val(carne, V * [sg, 1, 1] if i >= 9 else V); p = Pieza(n, V, N, T, MARMOL, uv=V[:, [0, 2]], hueso=n)
        if i < 9:
            @njit(fastmath=True)
            def borde(x, y, z): return min(abs(rota(x, y, z, ANCHAS, .05)), -parte(x, y, z, i) * 1.6 + .004)
            b = _val(borde, V); m = _mancha(V, ORO_T)
        else:
            cr = _brazo_cruz(k == 11, sg); AN = AN_B[sg]
            @njit(fastmath=True)
            def borde(x, y, z):
                u, v, w = cr(x * sg, y, z); q = -(parte(u, v, w, k) if sg > 0 else parte_d(u, v, w, k)) * 1.6 + .004; q = min(q, abs(rota_b(u, v, w, sg, AN)))
                return min(q, abs(u - MUN) * .8) if k == 11 else q
            b = _val(borde, V); m = np.zeros(len(V)); 
            U = V * [sg, 1, 1]; m = _mancha(U, [(.300, -.055, 1.530, .360, -.060, 1.440, .050, .060), (.360, -.060, 1.440, .420, -.040, 1.330, .055, .040), (*_p((.60, .02, 1.47)), *_p((.70, .03, 1.48), True), .040, .050), (.330, .150, 1.500, .400, .130, 1.380, .050, .050)] if sg > 0 else [(.310, -.060, 1.555, .400, -.030, 1.500, .055, .050), (.355, -.070, 1.390, .410, -.050, 1.300, .045, .045), (*_p((.56, .03, 1.52)), *_p((.68, .03, 1.44), True), .045, .055), (.330, .150, 1.500, .400, .130, 1.380, .050, .050)])
        dentro = np.clip((-s - .0055) / .006, 0, 1); p.calor = np.exp(-np.clip(b, 0, 1) / .0085); p.var = np.where(dentro > .02, .5 + .5 * dentro, .45 * m); p.bind = V; 
        if i >= 9: q = sube(V * [sg, 1, 1], k == 11) * [sg, 1, 1]; p.bind = q; R = RHC if k == 11 else RH; p.Nb = ((N * [sg, 1, 1]) @ R) * [sg, 1, 1]
        else: p.Nb = N
        L.append(p)
    return L
# ------------------------------------------------------------------ la cabeza: dos cáscaras de mármol, el vacío que se le ve adentro y la astilla de noche que la cruza y le sale por los dos lados
@njit(fastmath=True)
def _tajo(x, y, z): return .292 * (x - .004) + .956 * (z - 1.800)
@njit(fastmath=True)
def rota_tajo(x, y, z):
    """La herida: se llevó enteras las placas chicas que tocó (más ancha de frente que por la nuca)."""
    t = abs(_tajo(x, y, z)); w = .0100 + .0085 * suave(.06, -.12, y)
    if t > .055: return t - w
    X, Y, Z = corre(x, y, z); s = 1.0 / (4 * KF); U, V, W = (X * KF + OF) * 4, (Y * KF + OF) * 4, (Z * KF + OF - .5 / 96) * 4; cx, cy, cz = int(math.floor(U)), int(math.floor(V)), int(math.floor(W)); a1 = b1 = 99.0; ax = ay = az = bx = by = bz = 0.0
    for i in range(-1, 2):
        for j in range(-1, 2):
            for l in range(-1, 2):
                a, b, e = (cx + i) & 3, (cy + j) & 3, (cz + l) & 3; px, py, pz = cx + i + SEM[a, b, e, 0], cy + j + SEM[a, b, e, 1], cz + l + SEM[a, b, e, 2]; u, v, q = px - U, py - V, pz - W; d = u * u + v * v + q * q
                if abs(_tajo((px / 4 - OF) / KF, (py / 4 - OF) / KF, (pz / 4 - OF + .5 / 96) / KF)) < w * .95 + .010 * (AZ[a, b, e] - .5):
                    if d < a1: a1 = d; ax, ay, az = u, v, q
                elif d < b1: b1 = d; bx, by, bz = u, v, q
    if a1 > 90: return t - w * .7
    if b1 > 90: return -.05
    p, q, r = ax - bx, ay - by, az - bz; return min(t - w * .7, (a1 - b1) / (2 * math.sqrt(p * p + q * q + r * r) + 1e-6) * s)
@njit(fastmath=True)
def _casco(x, y, z): s = ovalo(x, y, z); return max(s - labra(x, y, z, .62), -(s + .021 + .004 * ruido(x * 30, y * 30, z * 30, 3)))
@njit(fastmath=True)
def craneo(x, y, z): return max(max(_casco(x, y, z), -_tajo(x, y, z)), -rota_tajo(x, y, z)) if abs(ovalo(x, y, z)) < .05 else abs(ovalo(x, y, z)) - .021
@njit(fastmath=True)
def cara(x, y, z):
    if abs(ovalo(x, y, z)) > .05: return abs(ovalo(x, y, z)) - .021
    return quita(max(max(_casco(x, y, z), _tajo(x, y, z)), -rota_tajo(x, y, z)), hueso(x, y, z, 0, .024, 1.58, 0, .006, 1.69, .070, .058), .004)
@njit(fastmath=True)
def vacio_cabeza(x, y, z): e, q, u, v, w = placa(x, y, z, 7.0, .4); return ovalo(x, y, z) + .027 - .020 * (q - .5) - .16 * (u * (q - .3) + w * (.6 - q))
_af = []   # las astillas: de dónde a dónde (a lo largo del tajo, sobre él, adelante), grueso, cuánto se aplasta y su giro
for _q in ((-.070, .002, -.052, -.372, .004, -.030, .0265, .60, .3), (-.110, .012, -.040, -.300, .016, -.026, .0170, .7, 1.1), (-.105, -.011, -.058, -.318, -.009, -.040, .0180, .7, .7), (-.130, .001, -.020, -.250, .020, .000, .0130, .8, .2), (-.165, -.014, -.036, -.270, -.024, -.024, .0090, .9, .9), (-.215, .013, -.034, -.335, .019, -.030, .0085, .9, .4),
           (.070, .002, -.052, .378, -.002, -.030, .0225, .60, .8), (.105, .011, -.040, .275, .014, -.026, .0145, .7, .1), (.110, -.010, -.056, .310, -.010, -.038, .0150, .7, .5), (.170, .012, -.030, .262, .024, -.022, .0080, .9, .9), (.150, -.012, -.040, .240, -.024, -.030, .0085, .9, .3)): _af.append(_q)
ASTI = np.array(_af); PUNTAS = np.array([(-.270, .004, -.031, -.425, .006, -.030, .0215, .62, .5), (-.262, .012, -.028, -.352, .022, -.024, .0095, .8, .2), (-.285, -.010, -.034, -.362, -.020, -.032, .0085, .8, .9), (.318, .000, -.031, .412, -.004, -.030, .0110, .7, .3), (.300, -.007, -.032, .358, -.016, -.030, .0060, .8, .7)])
@njit(fastmath=True)
def _astillas(x, y, z, A):
    X, Z = x - .004, z - 1.800; s, n = .956 * X - .292 * Z, .292 * X + .956 * Z; m = 9.0
    for i in range(A.shape[0]):
        q = A[i]; t = (s - q[0]) / (q[3] - q[0]); T = min(1.0, max(0.0, t)); a, b = n - q[1] - (q[4] - q[1]) * T, (y - q[2] - (q[5] - q[2]) * T) * q[7]; r = q[6] * min((1 - T) ** .82 * 1.12, .35 + T * 4.2); L = abs(q[3] - q[0]); d = -9.0
        for k in range(5): an = q[8] + k * 1.2566 + .25 * math.sin(k * 7.3 + i); d = max(d, a * math.sin(an) + b * math.cos(an) - r * (1 + .16 * math.sin(k * 3.1 + i * 2)))
        m = min(m, max(d, max(-t, t - 1) * L))
    return m
@njit(fastmath=True)
def filo(x, y, z): return _astillas(x, y, z, ASTI)
@njit(fastmath=True)
def puntas(x, y, z): e, q, u, v, w = placa(x, y, z, 14.0, .3); return _astillas(x, y, z, PUNTAS) - .0022 * (q - .5) - .07 * (u * (q - .4) + v * (.5 - q))
ORO_H = [(-.095, -.095, 1.905, -.085, -.120, 1.835, .036, .040), (-.075, -.125, 1.820, -.050, -.140, 1.800, .030, .022), (-.080, -.098, 1.750, -.058, -.112, 1.690, .034, .036), (-.050, -.108, 1.700, -.020, -.118, 1.640, .032, .030), (.100, -.080, 1.930, .060, -.120, 1.900, .016, .014), (.090, .090, 1.86, .02, .150, 1.80, .045, .04), (-.08, .08, 1.90, -.06, .12, 1.74, .04, .035)]
def cabeza(h=.0032):
    L = []
    for n, fn, sg in (('craneo', craneo, 1), ('cara', cara, -1)):
        V, N, T = malla_sdf(fn, ((-.155, -.185, 1.580), (.155, .180, 2.035)), h, 17000, L=1.6); s = _val(ovalo, V); g = np.abs(_val(rota_tajo, V)); p = Pieza(n, V, N, T, MARMOL, uv=V[:, [0, 2]], calor=np.exp(-g / .0085), hueso=n); de = np.clip((-s - .0045) / .006, 0, 1); p.var = np.where(de > .02, .5 + .5 * de, .45 * _mancha(V, ORO_H)); L.append(p)
    V, N, T = malla_sdf(vacio_cabeza, ((-.135, -.165, 1.63), (.135, .155, 2.02)), .0052, 5000); L.append(Pieza('vacio_cabeza', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.exp(-np.abs(_val(_tajo, V)) / .03), hueso='tajo'))
    V, N, T = malla_sdf(filo, ((-.40, -.12, 1.62), (.40, .07, 1.98)), .0028, 9000, L=1.8); N = normales_malla(V, T); L.append(Pieza('filo', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .62), hueso='tajo'))
    V, N, T = malla_sdf(puntas, ((-.44, -.08, 1.62), (.44, .02, 1.98)), .0024, 5000, L=1.8); L.append(Pieza('filo_oro', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.zeros(len(V)), hueso='tajo')); return L
# ------------------------------------------------------------------ la boca del costado (en su marco: mira a -y): un ojal de oro parado, con el labio grueso, y los colmillos torcidos de dos filas, arriba y abajo
@njit(fastmath=True)
def _martillo(x, y, z, k, o, h, l):   # oro a golpes: facetas
    e, q, u, v, w = placa(x, y, z, k, o); a = q * 44.0; return h * (q - .5) + l * (u * math.cos(a) + v * math.sin(a) + w * math.cos(a * 1.7 + 1)) - h * .5 * suave(.0016, .0, e)
@njit(fastmath=True)
def labio(x, y, z):
    zz = z + .004; pu = abs(zz) / .176; W = .0900 * max(0.0, 1 - pu ** 2.1) ** .80; ro = ruido(x * 14, 1.5, z * 14, 8); bo = (abs(x) - W - .004 * ro) * .75; ex_ = max(bo, (abs(zz) - .176) * .8)   # el ojal, en punta arriba y abajo
    rx, rz = .0600, .0920; r = math.sqrt((x / rx) ** 2 + (z / rz) ** 2); an = math.atan2(x, z); t = (r - 1) * .072
    cap = .036 * suave(1.05, 2.0, r) * (1 - suave(1.2, 2.4, r) * .55) * (1.0 if z > 0 else .72); y0 = .012 - .030 * suave(.0, -.050, ex_) - cap * .35          # cuánto sale: la capucha de arriba, abombada
    pl = .0022 * math.sin(an * 21 + 2.0 * math.sin(an * 3)) * suave(.055, .010, t) + .0030 * ruido(x * 30, 2.2, z * 30, 3)
    piel = max(ex_, abs(y - y0 - pl) - .0085); g = .0128 + .0030 * math.sin(an * 5 + 1) + .0020 * math.sin(an * 11); rodete = math.sqrt((t * .85) ** 2 + ((y + .021) * 1.0) ** 2) - g          # el labio: un rodete desparejo alrededor del hueco
    d = une(piel, rodete, .020); d = quita(d, huevo(x, y, z, 0, .0, 0, .0510, .09, .0815), .009); return d - _martillo(x, y, z, 11.0, .2, .0026, .060)
@njit(fastmath=True)
def garganta(x, y, z):
    d = huevo(x, y, z, 0, .018, 0, .080, .120, .116); ho = y + .02; an = .0045 * abs(math.sin(ho * 95 + 1.2 * ruido(x * 18, y * 18, z * 18, 4))) ** .7; d = max(d, -(huevo(x, y, z, 0, .012, 0, .070, .112, .106) + an)); return max(d, -(y - .000))
@njit(fastmath=True)
def lengua(x, y, z): d = hueso(x, y, z, 0, .070, -.052, .002, .010, -.046, .026, .023); d = une(d, hueso(x, y, z, .002, .010, -.046, .010, -.012, -.040, .021, .012), .014); d = quita(d, hueso(x, y, z, 0, .05, -.022, .006, -.02, -.022, .004, .003), .010); return d + .0035 * ruido(x * 70, y * 70, z * 70, 5)
def _colmillo(i, q):
    """Un diente en su hueso. Los de arriba y los de abajo son colmillos (de distinto largo, torcidos); los de los lados, apenas raigones."""
    a, fila = q['a'], q['fila']; ca = math.cos(a); R_ = np.random.default_rng(50 + i * 3); arriba = ca > 0; fz = abs(ca); d0 = np.array([q['d'][0], 0.0, q['d'][1]]); d = d0 * .45 + np.array([0, 0, -1.0 if arriba else 1.0]) * .75 * fz ** .4; d /= np.linalg.norm(d)
    if fila == 0: lar = {0: .046, 1: .053, 12: .049, 2: .074, 11: .066, 3: .020, 10: .024, 4: .036, 9: .031, 5: .046, 8: .041, 6: .036, 7: .040}[i]; an = {0: .0165, 1: .0150, 12: .0155, 2: .0148, 11: .0145}.get(i, .0118 if fz > .4 else .0085)
    else: lar = {13: .040, 21: .044, 14: .046, 20: .041, 15: .018, 19: .020, 16: .040, 18: .043, 17: .047}[i]; an = .0118 if arriba else .0112
    if fz < .3: an = .0080
    lar *= R_.uniform(.94, 1.06); la = np.cross(d, [0, 1.0, 0]); la /= np.linalg.norm(la); fr = np.cross(la, d); fr = fr if fr[1] < 0 else -fr; tor = R_.uniform(-.16, .16); m, n = 10, 11; V = []
    for k in range(n + 1):
        u = k / n; r = an * (1 - u ** 1.6) ** .62 * (.86 + .30 * math.sin(min(1, u * 2.2) * 1.9)); c = d * (lar * u - .010 * (1 - u)) + fr * (.013 * math.sin(u * 2.4) - .010 * u) + la * tor * lar * u * u
        for j in range(m): e = j / m * 2 * math.pi + .3; f_ = 1 + .10 * math.cos(e * 5 + 1) * (1 - u); V.append(c + la * r * f_ * math.cos(e) + fr * r * 1.05 * f_ * math.sin(e))
    V.append(d * lar + fr * (.013 * math.sin(2.4) - .010) + la * tor * lar); T = []
    for k in range(n):
        for j in range(m): a_, b_ = k * m + j, k * m + (j + 1) % m; T += [(a_, b_, b_ + m), (a_, b_ + m, a_ + m)]
    V = np.array(V); T = np.array(T); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (c * (V[T].mean(1) - V.mean(0))).sum() > 0 else T[:, ::-1]; T = T[np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) > 1e-12]; h = np.clip((V @ d) / lar, 0, 1)
    p = Pieza(f'diente_{i}', V, normales_malla(V, T), T, DIENTE, uv=V[:, [0, 2]], calor=h, hueso=f'diente_{i}'); p.ao = np.clip(.30 + 1.1 * h, 0, 1); p.fijo_ao = True; return p
def boca():
    L = []; C = ((-.105, -.075, -.190), (.105, .150, .190))
    for n, fn, m, h, k in (('labio', labio, ORO, .0026, 13000), ('garganta', garganta, GARGANTA, .0042, 4500), ('lengua', lengua, GARGANTA, .0030, 2600)): V, N, T = malla_sdf(fn, C, h, k, L=1.5); L.append(Pieza(n, V, N, T, m, uv=V[:, [0, 2]], calor=np.zeros(len(V)) if n == 'labio' else np.clip((V[:, 1] + .01) / .13, 0, 1), hueso='labio', var=np.full(len(V), 1.0 if n == 'lengua' else 0.0)))
    return L + [_colmillo(i, q) for i, q in enumerate(M0['boca']['dientes'])]
# ------------------------------------------------------------------ la corona rota: un aro grueso de oro martillado y maltratado, partido en cuatro, con espinas como llamas y tiras arrancadas (de pie, de cara a -y)
ARCOS = [(-2.86, -1.42), (-1.24, .13), (.50, 1.66), (1.86, 2.94)]; RAD = .336
def _polar(t, r, y=0.0): return np.array([math.sin(t) * r, y, math.cos(t) * r])
def _ganchos(i):
    """Espinas y tiras de cada arco: tramos (a, b, grueso en a y en b)."""
    a0, a1 = ARCOS[i]; R_ = np.random.default_rng(31 + i * 7); E = []; n = 5 if i < 3 else 4
    for k in range(n):
        t = a0 + (a1 - a0) * (.06 + .88 * (k + R_.uniform(-.28, .28)) / max(1, n - 1)); fuera = R_.uniform() < .62; s_ = 1 if fuera else -1; la = R_.uniform(.040, .070) if R_.uniform() < .50 else R_.uniform(.080, .120); la *= 1 if fuera else .72; de = R_.choice([-1, 1]) * R_.uniform(.35, 1.1) * la; b = _polar(t, RAD + s_ * .012, R_.uniform(-.006, .006)); tg = np.array([math.cos(t), 0, -math.sin(t)]); ra = _polar(t, 1.0); y = np.array([0, 1.0, 0]) * R_.uniform(-.022, .022); m1 = b + ra * s_ * la * .45 + tg * de * .18 + y * .4; m2 = b + ra * s_ * la * .80 + tg * de * .62 + y; pf = b + ra * s_ * la + tg * de * 1.15 + y * 1.2; g = .0125 + .050 * la
        E += [(*b, *m1, g, g * .70), (*m1, *m2, g * .70, g * .40), (*m2, *pf, g * .40, .0010)]
        if R_.uniform() < .35: q = m1 + ra * s_ * la * .20 - tg * de * .55; E.append((*m1, *q, g * .5, .001))
    for t, sg in ((a0, -1), (a1, 1)):           # las puntas, desgarradas en astillas
        for k in range(3): b = _polar(t - sg * .05, RAD + (k - 1) * .011); tg = np.array([math.cos(t), 0, -math.sin(t)]) * sg; E.append((*b, *(b + tg * R_.uniform(.055, .115) + _polar(t, 1.0) * ((k - 1) * .016 + R_.uniform(-.012, .012)) + np.array([0, R_.uniform(-.008, .008), 0])), .0115, .0010))
    return np.array(E)
def arco(i):
    a0, a1 = ARCOS[i]; am = (a0 + a1) / 2; m = (a1 - a0) / 2; E = _ganchos(i)
    @njit(fastmath=True)
    def c(x, y, z):
        t = math.atan2(x, z); dt = t - am
        while dt > math.pi: dt -= 2 * math.pi
        while dt < -math.pi: dt += 2 * math.pi
        t = am + dt; r = math.sqrt(x * x + z * z); fue = (abs(dt) - m) * RAD; pa = t * 7.6 + .7 * math.sin(t * 4.1 + i) + .3 * math.sin(t * 11); n = math.floor(pa); ju = abs(pa - n - .5); h1, h2 = math.sin(n * 91.7 + i * 3) , math.sin(n * 47.3 + i)          # se armó de planchas: cada una quedó a su altura y a su ladeo
        an = .0235 * (1 - .40 * suave(-.070, .0, fue)) * (1 + .12 * h1); ho = .0145 * (1 + .18 * h2); a, b = _gira2(r - RAD - .0038 * h2, y - .0030 * h1, .10 * h1 + .06 * math.sin(t * 5)); d = max(caja(a, b, 0.0, 0, 0, 0, an, ho, 1.0, .0030), fue)
        d = max(d, -(math.sqrt((a - an * .30) ** 2 + (abs(b) - ho - .0018) ** 2) - .0042)) + .0034 * suave(.455, .50, ju)      # una canal a lo largo y la junta de cada plancha
        k = 9.0
        for q in range(E.shape[0]): e = E[q]; k = min(k, hueso(x, y, z, e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7]))
        d = une(d, k, .010); X, Y, Z = corre(x, y, z); e1, q1, u, v, w = placa(X, Y, Z, 9.0, .37)
        if q1 < .13: d = max(d, .0045 * suave(.0, .004, e1) + (r - RAD) * (1 if math.sin(q1 * 300) > 0 else -1) - .0125 + .004 * (abs(r - RAD) > .025))      # mordiscos
        return d - _martillo(x, y, z, 12.5, .1, .0026, .075)
    return c
def _trozo(c, r, sem, mat=ORO, nom='x', plano=.55):
    """Un pedazo suelto: un casco de piedra o de metal, de caras planas."""
    from scipy.spatial import ConvexHull; R_ = np.random.default_rng(sem); P = R_.normal(size=(12, 3)); P /= np.linalg.norm(P, axis=1, keepdims=True); P *= r * R_.uniform(.72, 1.18, (12, 1)) * np.array([1.3, plano, .85]); Q, _ = np.linalg.qr(R_.normal(size=(3, 3))); P = P @ Q.T; H = ConvexHull(P); V, T = [], []
    for s_ in H.simplices: a = P[s_]; n = np.cross(a[1] - a[0], a[2] - a[0]); a = a if n @ a.mean(0) > 0 else a[::-1]; T.append((len(V), len(V) + 1, len(V) + 2)); V += list(a)
    V, T = np.array(V) + np.asarray(c, float), np.array(T); q = Pieza(nom, V, normales_malla(V, T), T, mat, uv=V[:, [0, 2]], calor=np.zeros(len(V)), hueso=nom); q.caras = np.repeat(R_.uniform(0, 1, len(T)), 3); return q
def une_piezas(L, nom, hueso_):
    o = 0; V, N, T, M, U, C, W = [], [], [], [], [], [], []
    for p in L: V.append(p.V); N.append(p.N); T.append(p.T + o); M.append(p.mat); U.append(p.uv); C.append(p.calor); W.append(p.var); o += len(p.V)
    q = Pieza(nom, np.concatenate(V), np.concatenate(N), np.concatenate(T), 0, uv=np.concatenate(U), calor=np.concatenate(C), hueso=hueso_, var=np.concatenate(W)); q.mat = np.concatenate(M); return q
def corona():
    L = []
    for i in range(4):
        V, N, T = malla_sdf(arco(i), ((-.50, -.050, -.50), (.50, .050, .50)), .0032, 10500, L=1.8); rr = np.hypot(V[:, 0], V[:, 2]); th = np.arctan2(V[:, 0], V[:, 2]); am = (ARCOS[i][0] + ARCOS[i][1]) / 2; th = am + (th - am + np.pi) % (2 * np.pi) - np.pi; pa = th * 7.6 + .7 * np.sin(th * 4.1 + i) + .3 * np.sin(th * 11); ju = np.abs(pa - np.floor(pa) - .5)
        q = Pieza(f'arco_{i}', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((RAD - .010 - rr) / .016, 0, 1) * (rr > RAD - .045) * .75 + .9 * np.clip((ju - .43) / .07, 0, 1) * (np.abs(rr - RAD) < .030), hueso=f'arco_{i}'); q.var = np.ones(len(V)); R_ = np.random.default_rng(400 + i); S = [q]   # (`var` 1 le avisa a la materia que es la corona: el canto de adentro y las junturas arden)
        for t, sg in ((ARCOS[i][0], -1), (ARCOS[i][1], 1)):      # los pedazos que se le soltaron y lo siguen
            for k in range(3): c = _polar(t + sg * (.115 + .085 * k + R_.uniform(-.02, .02)), RAD + R_.uniform(-.026, .026), R_.uniform(-.014, .014)); w = _trozo(c, (.017, .012, .008)[k] * R_.uniform(.85, 1.2), 500 + i * 10 + k + (5 if sg > 0 else 0)); w.var = np.ones(len(w.V)); S.append(w)
        L.append(une_piezas(S, f'arco_{i}', f'arco_{i}'))
    for i in range(2):   # y las esquirlas chicas que le dan la vuelta al revés
        R_ = np.random.default_rng(610 + i); S = []
        for k in range(11): t = (k + R_.uniform(-.3, .3)) / 11 * 2 * math.pi + i * .3; w = _trozo(_polar(t, R_.uniform(.268, .300) if i else R_.uniform(.385, .425), R_.uniform(-.03, .03)), R_.uniform(.0055, .0125), 640 + i * 20 + k); w.var = np.full(len(w.V), 1.0); w.calor = (w.caras > .8) * .9; S.append(w)
        L.append(une_piezas(S, f'aro_{i}', f'aro_{i}'))
    return L
# ------------------------------------------------------------------ las manos: garras de oro (en su marco: los dedos hacia +z, la palma mira a -y; el índice a su derecha, -x)
DE = M0['dedos']
@njit(fastmath=True)
def palma(x, y, z):
    d = caja(x, y - .002, z, 0, 0, .044, .031, .0085, .036, .012); d = une(d, huevo(x, y, z, .0, .004, .070, .040, .0125, .022), .014); d = une(d, huevo(x, y, z, -.027, -.012, .024, .0185, .0170, .036), .012); d = une(d, huevo(x, y, z, .027, -.010, .026, .0145, .0145, .038), .012); d = une(d, hueso(x, y, z, 0, .001, .012, 0, .002, -.070, .0225, .0205), .020)
    d = une(d, huevo(x, y, z, .019, .009, -.022, .0100, .0095, .0125), .008); d = une(d, huevo(x, y, z, -.018, .006, -.024, .0105, .0095, .014), .008)                                   # los huesos de la muñeca
    for i in range(4):
        bx = (-.034, -.0118, .0112, .0328)[i]; bz = (.085, .088, .087, .083)[i]; d = une(d, bola(x, y, z, bx, .0055, bz, .0122), .006)                                                   # nudillos
        d = une(d, hueso(x, y, z, bx * .34, .0125, .000, bx, .0115, bz - .004, .0044, .0050), .0055)                                                                              # y su tendón hasta la muñeca
        if i < 3: q = (bx + (-.0118, .0112, .0328)[i]) / 2; d = quita(d, hueso(x, y, z, q * .62, .0175, .026, q, .0165, .082, .0030, .0052), .006); d = quita(d, bola(x, y, z, q, .000, .103, .0085), .006)
    d = quita(d, huevo(x, y, z, .002, -.022, .046, .016, .0085, .026), .010); d = quita(d, hueso(x, y, z, -.032, -.022, .056, .030, -.021, .050, .0016, .0016), .005); d = quita(d, hueso(x, y, z, -.020, -.028, .004, -.008, -.022, .060, .0018, .0016), .005)   # el hueco y las rayas
    e, q, u, v, w = placa(x, y, z, 13.0, .3); r = math.sqrt(x * x + y * y); d = max(d, -(z + .046 + .030 * (q - .5) + .010 * math.sin(math.atan2(y, x) * 5))); d = quita(d, hueso(x, y, z, 0, .002, -.040, 0, .002, -.12, .009, .016), .003)   # arrancada de la muñeca, hueca
    return d - _martillo(x, y, z, 21.0, .1, .0015, .075)
def falange(l, r0, r1, garra, sem):
    @njit(fastmath=True)
    def c(x, y, z):
        d = hueso(x, y, z, 0, 0, 0, 0, 0, l, r0 * .94, r1 * .94); d = une(d, huevo(x, y, z, 0, .0022, -.001, r0 * 1.08, r0 * 1.04, r0 * .92), .010); d = une(d, huevo(x, y, z, 0, .0010, l, r1 * 1.02, r1 * .98, r1 * .90), .008); d = une(d, huevo(x, y, z, 0, -r0 * .34, l * .46, r0 * .96, r0 * .78, l * .36), .008)
        d = une(d, hueso(x, y, z, 0, r0 * .62, 0, 0, r1 * .55, l, .0032, .0026), .005); d = quita(d, hueso(x, y, z, -r0 * 1.5, -r0 * .98, r0 * .25, r0 * 1.5, -r0 * .98, r0 * .25, .0014, .0014), .003)      # el tendón del dorso y el pliegue de la coyuntura
        if garra:   # la uña: un gancho que nace en el dorso y se curva sobre la yema
            k = hueso(x, y, z, 0, r1 * .50, l * .42, 0, r1 * .36, l + .008, r1 * .74, r1 * .60); k = min(k, hueso(x, y, z, 0, r1 * .36, l + .008, 0, -.0020, l + .024, r1 * .60, r1 * .34)); k = min(k, hueso(x, y, z, 0, -.0020, l + .024, 0, -.0110, l + .038, r1 * .34, .0008)); d = une(d, k, .0030)
        return d - _martillo(x, y, z + sem * .1, 24.0, .1, .0012, .070)
    return c
def _quiebra(fn, z0):   # el dedo que le falta a una de ellas
    @njit(fastmath=True)
    def c(x, y, z): e, q, u, v, w = placa(x, y, z, 26.0, .3); return max(fn(x, y, z), z - z0 - .008 * (q - .5))
    return c
def mano():
    """Las seis: la misma mano, y a la quinta le falta medio meñique. El gesto de cada una lo da jefes3d/aunsaar.ts (GESTO)."""
    B = []; V, N, T = malla_sdf(palma, ((-.064, -.040, -.080), (.064, .040, .112)), .0023, 4600, L=1.6); p = Pieza('palma', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((-V[:, 2] - .030) / .02, 0, 1), hueso='palma'); p.en = np.zeros(3); B.append(p); corto = {}
    for i, q in enumerate(DE):
        k = 4 if q.get('pulgar') else i; b = v3(q['base']); r = [.0128, .0112, .0098] if k < 3 else [.0112, .0100, .0088] if k == 3 else [.0158, .0134, .0112]; z = 0.0
        for s_ in range(3):
            l = q['l'][s_]; fn = falange(l, r[s_], r[s_ + 1] if s_ < 2 else r[s_] * .84, s_ == 2, k * 3 + s_); V, N, T = malla_sdf(fn, ((-.022, -.022, -.020), (.022, .022, l + .042)), .0019, 620, L=1.5); p = Pieza(f'd{k}_{s_}', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((V[:, 2] - l) / .012, 0, 1) if s_ == 2 else np.zeros(len(V)), hueso=f'd{k}_{s_}'); en = b + [0, 0, z] if k < 4 else b + np.array([-.62, -.25, .74]) * z; p.en = en; B.append(p)
            if k == 3 and s_ == 1: V, N, T = malla_sdf(_quiebra(fn, l * .55), ((-.022, -.022, -.020), (.022, .022, l + .042)), .0019, 620, L=1.5); w = Pieza('d3_1', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((V[:, 2] - l * .4) / .004, 0, 1), hueso='d3_1'); w.en = en; corto['d3_1'] = w
            z += l
    def listo(L):
        for p in L: p.V = p.V + p.en
        ocluir(L, h=.0065, largo=.10)
        for p in L: p.V = p.V - p.en
        return L
    listo(B); C = listo([_con(copia(p), p) if p.nombre not in corto else corto[p.nombre] for p in B if p.nombre != 'd3_2']); return [B, B, B, B, C, B]
def _con(q, p): q.en = p.en; return q
# ------------------------------------------------------------------ el paño: de mármol también. Tres mantos que bajan en espiral desde la cadera, uno encima del otro, con pliegues hondos que se retuercen hasta la punta, y la punta en esquirlas
_PA = np.array([  # z, medio ancho, medio hondo, eje x, eje y
    (1.10, .196, .130, .000, .010), (1.02, .206, .140, .000, .010), (.94, .222, .152, .000, .008), (.84, .236, .166, .004, .006), (.72, .240, .170, .010, .006), (.60, .226, .160, .012, .010), (.46, .196, .140, .008, .016), (.32, .158, .114, -.004, .022), (.18, .120, .088, -.018, .026), (.04, .086, .064, -.032, .028), (-.10, .058, .046, -.046, .026), (-.24, .036, .031, -.060, .020), (-.38, .018, .017, -.074, .014), (-.50, .004, .004, -.086, .010)])
_pz = np.linspace(-.52, 1.12, 329); PAL = np.stack([PchipInterpolator(_PA[::-1, 0], _PA[::-1, k])(np.clip(_pz, -.50, 1.10)) for k in range(1, 5)], 1)
@njit(fastmath=True)
def _pl(z): t = min(327.999, max(0.0, (z + .52) * 200)); i = int(t); t -= i; return PAL[i, 0] * (1 - t) + PAL[i + 1, 0] * t, PAL[i, 1] * (1 - t) + PAL[i + 1, 1] * t, PAL[i, 2] * (1 - t) + PAL[i + 1, 2] * t, PAL[i, 3] * (1 - t) + PAL[i + 1, 3] * t
_GZ = np.array([(-.52, -5.70), (-.30, -5.20), (-.05, -4.62), (.15, -4.06), (.34, -3.46), (.50, -2.88), (.64, -2.28), (.74, -1.76), (.82, -1.24), (.90, -.62), (.97, .0), (1.12, 1.2)]); GIR = PchipInterpolator(_GZ[:, 0], _GZ[:, 1])(_pz)   # cuánto dio la vuelta cada lomo al bajar: arriba casi acostado, abajo casi parado
LOM = np.array([(1.30, .072, .30), (2.02, .030, 1.9), (3.18, .066, 3.1), (4.05, .028, .8), (5.15, .058, 2.4), (6.02, .034, 4.0)]); LOM[:, 0] -= 2 * math.pi * np.floor(LOM[:, 0] / (2 * math.pi))      # los seis lomos: dónde nacen, cuánto montan y su capricho
_o = np.argsort(LOM[:, 0]); LOM = LOM[_o]
@njit(fastmath=True)
def ruedo(a):   # dónde nace: por delante cae en V y deja ver el vientre
    return .985 - .128 * math.exp(-((a + .18) / .62) ** 2) - .020 * math.exp(-((a + .95) / .5) ** 2) + .012 * math.sin(a * 4 + 1)
@njit(fastmath=True)
def mantel(x, y, z):
    A, B, cx, cy = _pl(z); X, Y = x - cx, y - cy; m = min(A, B); a = math.atan2(X / A, -Y / B); r = math.sqrt((X / A) ** 2 + (Y / B) ** 2); fa = min(1.0, m / .13) ** .85
    zz = z + .75 * max(-.06, min(.09, (r - 1) * m)) + .012 * ruido(x * 5, y * 5, z * 5, 21); t = min(327.999, max(0.0, (zz + .52) * 200)); i = int(t); t -= i; g = GIR[i] * (1 - t) + GIR[i + 1] * t      # (el lomo se inclina hacia abajo cuanto más sale: hace sombra)
    c = a - g + .16 * math.sin(z * 9 + 1.0) + .55 * ruido(x * 3.1, y * 3.1, z * 2.2, 33); c -= 6.2831853 * math.floor(c / 6.2831853); j = 5
    for q in range(6):
        if LOM[q, 0] > c: j = q; break
    else: j = 0
    c1 = LOM[j, 0]; c0 = LOM[j - 1, 0]; c1 += 6.2831853 if c1 < c else 0.0; c0 -= 6.2831853 if c0 > c else 0.0; f = (c - c0) / (c1 - c0); am = LOM[j, 1] * (1 + .42 * math.sin(z * 7.5 + LOM[j, 2])) * fa      # f: de 0 (el hueco, recién pasado el lomo de arriba) a 1 (el filo del lomo)
    u = f / .915; h = (1 - (1 - min(1.0, u)) ** 1.75) if u < 1 else 1 - suave(1.0, 1.0929, u); o = am * (h - .30) + .0085 * fa * math.sin(f * 15.5 + LOM[j, 2] * 3 + 2.2 * math.sin(z * 5 + j)) * suave(.06, .30, f) * suave(.95, .70, f) + .004 * fa * math.sin(f * 37 + z * 11) * suave(.2, .4, f) * suave(.9, .7, f)
    d = (r - 1) * m * 1.02 - o
    d = une(d, huevo(x, y, z, -.226, .000, .930, .046, .078, .060), .045); d = une(d, huevo(x, y, z, .222, -.006, .945, .040, .076, .058), .045)     # las caderas del manto
    d = une(d, hueso(x, y, z, .150, -.020, .600, .296, -.034, .455, .060, .006), .045); d = une(d, hueso(x, y, z, -.170, -.020, .770, -.300, -.016, .690, .070, .016), .050)   # las dos esquinas que se abren
    bo = ruedo(a); d = une(d, math.sqrt(((r - 1) * m - .024) ** 2 + (z - bo + .012) ** 2) - .0165, .016)                                         # el borde de arriba, doblado
    return max(d, (z - bo - .010) * .85)
RAJAS = np.array([(.060, -.205, .735, .030, -.200, .660, .004, .015), (.030, -.200, .660, -.010, -.195, .560, .015, .021), (-.010, -.195, .560, -.045, -.170, .455, .021, .017), (-.045, -.170, .455, -.070, -.130, .345, .017, .010), (-.070, -.130, .345, -.085, -.095, .240, .010, .003), (-.170, -.140, .700, -.200, -.090, .640, .006, .012), (-.200, -.090, .640, -.185, -.090, .560, .012, .005),
                  (.205, -.070, .620, .190, -.060, .500, .006, .013), (.190, -.060, .500, .140, -.070, .390, .013, .005), (.080, .180, .850, .030, .190, .680, .008, .017), (.030, .190, .680, .060, .160, .500, .017, .013), (.060, .160, .500, .020, .130, .330, .013, .004)])
@njit(fastmath=True)
def _en_pano(x, y, z):   # (las rajas se dieron sobre una superficie lisa: se empujan a la piel de verdad mirando solo a lo ancho)
    return mantel(x, y, z)
@njit(fastmath=True)
def marmol_pano(x, y, z):
    s = mantel(x, y, z)
    if abs(s) > .05: return s if s > 0 else s
    d = s - labra(x, y, z, .55); X, Y, Z = corre(x, y, z); e, q, u, v, w = placa(X, Y, Z); e2, q2, u2, v2, w2 = placa(X, Y, Z, KF, OF)
    k = suave(.16, -.30, z); g = max(.0060 * k + .010 * k * k - e, -.05); d = max(d, g + .0015) if k > 0 else d                              # hacia la punta las placas se separan
    if k > .15 and q2 < (k - .15) * .75: d = max(d, .0035 - .0 + min(e2, .02))                                                             # y faltan pedazos
    return max(d, -max(rota(x, y, z, RAJAS, .06) , -(s + .036)))
@njit(fastmath=True)
def cristal_pano(x, y, z):
    s = mantel(x, y, z); e, q, u, v, w = placa(x, y, z, 7.0, .4); return max(s + .020 - .016 * (q - .5) - .14 * (u * (q - .3) + w * (.6 - q)), min(rota(x, y, z, RAJAS, .08) - .012, z - .12))
ORO_P = np.array([(.070, -.21, .720, .010, -.20, .560, .020, .034), (.000, -.20, .560, -.060, -.15, .380, .036, .040), (-.050, -.15, .400, -.080, -.10, .200, .040, .030), (-.080, -.10, .200, -.060, -.05, -.050, .030, .022), (-.120, -.20, .900, .040, -.23, .880, .034, .026), (.230, -.05, .940, .270, -.04, .560, .040, .030), (.270, -.04, .560, .180, -.05, .320, .036, .036), (-.260, -.03, .740, -.200, -.07, .500, .032, .030), (.10, .19, .80, .0, .17, .42, .045, .05), (-.15, .14, .62, -.08, .12, .30, .05, .04), (.05, -.13, .30, .0, -.07, .06, .028, .030)])
def pano():
    L = []; V, N, T = malla_sdf(marmol_pano, ((-.34, -.27, -.52), (.34, .25, 1.03)), .0046, 92000, L=1.9); ro = np.abs(_val(_raj, V)); s = _val(mantel, V); p = Pieza('pano', V, N, T, MARMOL, uv=V[:, [0, 2]], hueso='pano'); de = np.clip((-s - .0075) / .007, 0, 1); p.calor = np.exp(-ro / .0085); p.var = np.where(de > .02, .5 + .5 * de, .45 * _mancha(V, ORO_P)); L.append(p)
    V, N, T = malla_sdf(cristal_pano, ((-.30, -.24, -.50), (.30, .24, .90)), .0056, 11000, L=1.8); L.append(Pieza('pano_vacio', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .7), hueso='pano')); R_ = np.random.default_rng(77); S = []
    for k in range(46):   # la punta que se deshace: cascos sueltos alrededor de la cola, más chicos cuanto más abajo
        z = .20 - .78 * (k / 45) ** .8 + R_.uniform(-.03, .03); A, B, cx, cy = PAL[int(np.clip((z + .52) * 200, 0, 327))]; an = R_.uniform(0, 6.283); ab = R_.uniform(1.12, 1.75) if z > -.42 else R_.uniform(0, .9); c = np.array([cx + math.sin(an) * (A + .020) * ab, cy - math.cos(an) * (B + .020) * ab, z]); r = R_.uniform(.008, .030) * (1 - .45 * k / 45); w = _trozo(c, r, 700 + k, MARMOL if R_.uniform() < .68 else ORO, f'pano_t{k}', .5); w.var = np.where(w.caras > .55, 1.0, 0.0) if w.mat[0] == MARMOL else np.zeros(len(w.V)); w.suelta = z; w.poca = 1.0; S.append(w)
    return L + S
@njit(fastmath=True)
def _raj(x, y, z): return rota(x, y, z, RAJAS, .05)
# ------------------------------------------------------------------ la noche de adentro, hecha cristal: el corazón del tronco y lo que se asoma por las grietas de los brazos
@njit(fastmath=True)
def nucleo(x, y, z):
    X = abs(x); e, q, u, v, w = placa(x, y, z, 6.2, .4); e2, q2, u2, v2, w2 = placa(x, y, z, 13.0, .1); d = carne(x, y, z) + .031 - .018 * (q - .5) - .20 * (u * (q - .3) + w * (.6 - q) + v * (q - .5)) - .06 * (u2 * (q2 - .5) + w2 * (.4 - q2)); d = max(d, (X - SEAM[0]) * SEAN[0] + (y - SEAM[1]) * SEAN[1] + (z - SEAM[2]) * SEAN[2] - .018); return max(d, .020 - huevo(x, y, z, .066, -.030, 1.175, .098, .140, .140) * .7)
def noche():
    L = []; V, N, T = malla_sdf(nucleo, ((-.30, -.22, .86), (.30, .22, 1.66)), .0056, 16000, L=2.0); N = normales_malla(V, T); L.append(Pieza('nucleo', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .8), hueso='nucleo')); return L
def noche_brazos():
    L = []
    for sg, h in ((1, 'l'), (-1, 'r')):
        cr = _brazo_cruz(False, sg)
        @njit(fastmath=True)
        def c(x, y, z):
            X = x * sg; u, v, w = cr(X, y, z); e, q, a, b, g = placa(x, y, z, 7.5, .4); d = carne(X, y, z) + .021 - .012 * (q - .5) - .16 * (a * (q - .3) + g * (.6 - q)); return max(d, max(.385 - u, u - .690))
        m = ((.24, -.10, 1.10), (.56, .20, 1.56)); caja_ = m if sg > 0 else ((-m[1][0], m[0][1], m[0][2]), (-m[0][0], m[1][1], m[1][2])); V, N, T = malla_sdf(c, caja_, .0056, 3200, L=2.0); N = normales_malla(V, T); p = Pieza(f'noche_{h}', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .75), hueso=f'brazo_{h}'); p.bind = sube(V * [sg, 1, 1]) * [sg, 1, 1]; p.Nb = ((N * [sg, 1, 1]) @ RH) * [sg, 1, 1]; L.append(p)
    return L
# ------------------------------------------------------------------ la copa, las esquirlas y la losa de la Escalera
def torno(perfil, n=40, nom='copa', mat=ORO, costillas=None):
    V, T = [], []; m = len(perfil)
    for r, z in perfil:
        for j in range(n): a = j / n * 6.28318; k = 1 + (costillas(a, z) if costillas else 0); V.append((r * k * math.cos(a), r * k * math.sin(a), z))
    for i in range(m - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; T += [(a, b, b + n), (a, b + n, a + n)]
    V, T = np.array(V, float), np.array(T); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[np.linalg.norm(c, axis=1) > 1e-12]; return Pieza(nom, V, normales_malla(V, T), T, mat, uv=V[:, [0, 2]], calor=np.zeros(len(V)), hueso=nom)
def copa():
    P = [(0, 0), (.052, 0), (.056, .004), (.054, .009), (.040, .013), (.024, .019), (.0125, .029), (.0095, .043), (.0105, .052), (.0185, .057), (.0215, .063), (.0185, .069), (.0105, .074), (.0095, .082), (.0135, .090), (.030, .098), (.045, .110), (.0555, .127), (.0615, .146), (.0655, .168), (.0700, .186), (.0725, .197), (.0735, .203), (.0705, .204), (.0665, .196), (.0625, .183), (.0575, .168), (.053, .142), (.044, .118), (.026, .102), (0, .098)]; fino = []
    for a, b in zip(P[:-1], P[1:]): fino += [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in (0, .34, .67)]
    fino.append(P[-1]); q = torno(fino, 48, 'copa', ORO, lambda a, z: (.030 * abs(math.sin(a * 6)) ** .6 * (.10 < z < .165) + .05 * abs(math.sin(a * 4)) * (.052 < z < .074) + .025 * math.sin(a * 12) * (z < .016))); san = torno([(0, 0), (.5, 0), (.8, 0), (1.0, 0)], 28, 'sangre', SANGRE); san.N[:] = (0, 0, 1); return [q, san]
def esquirlas():
    L = []
    for i, r in enumerate(M0['esq']): w = _trozo((0, 0, 0), r * 1.08, 900 + i, MARMOL if i % 3 else ORO, f'e{i}', .52); w.var = np.where(w.caras > .55, 1.0, .30 * (w.caras < .18)) if i % 3 else np.zeros(len(w.V)); L.append(w)
    return L
@njit(fastmath=True)
def losa_entera(x, y, z):
    a = math.atan2(x, y); r = math.sqrt(x * x + y * y); R = .1420 / max(.86, math.cos((a + .3) % 1.0472 - .5236)) * .985; d = max((r - R) * .9, abs(z + .026) - .0255 + .004 * suave(R - .02, R, r)); d = quita(d, abs(math.sqrt((r - R * .80) ** 2 + (z - .001) ** 2)) - .0030, .002); return d + .0020 * (fbm(x * 60, y * 60, z * 60, 3, 3) - .5)
def losa():
    L = []
    for i, m in enumerate((1.42, 3.42, 5.5)):
        # (los mismos tres pedazos de siempre: el rumbo de cada uno en la cuenta vieja, cos hacia x y seno hacia adelante)
        @njit(fastmath=True)
        def c(x, y, z):
            a = math.atan2(-y, x); w = .30 * (fbm(x * 16, y * 16, 0.5, 3, 5) - .5); d = 9.0
            for q in range(3):
                mq = (1.42, 3.42, 5.5)[q]; b = a + w - mq
                while b > math.pi: b -= 2 * math.pi
                while b < -math.pi: b += 2 * math.pi
                if q == i: mio = abs(b)
                else: d = min(d, abs(b))
            return cruza(losa_entera(x, y, z), (mio - d) * .5 * math.sqrt(x * x + y * y) + .0012, .002)
        V, N, T = malla_sdf(c, ((-.18, -.18, -.060), (.18, .18, .010)), .0034, 3200); r = np.hypot(V[:, 0], V[:, 1]); p = Pieza(f'l{i}', V, N, T, MARMOL, uv=V[:, [0, 1]], calor=np.zeros(len(V)), hueso=f'l{i}'); p.mat = np.where((np.abs(r - .115) < .012) & (N[:, 2] > .3), ORO, MARMOL).astype(np.uint8); s_ = _val(losa_entera, V); p.calor = np.clip((-s_ - .002) / .006, 0, 1); p.var = np.where(p.calor > .02, .5 + .5 * p.calor, 0) * (p.mat == MARMOL); L.append(p)
    return L
def partes(solo=None):
    """Todo, con su oclusión: el cuerpo en su postura de verdad (los brazos bajos), y recién después a la cruz en que lo guarda el esqueleto."""
    C, H, PA, NU, NB, K, B, W, G, X = cuerpo(), cabeza(), pano(), noche(), noche_brazos(), corona(), boca(), copa(), esquirlas(), mano(); ocluir([*C, *H, *PA, *NU, *NB], h=.0095, largo=.45); en_cruz(C); en_cruz(NB)
    for q in (K, B, W, G): ocluir(q, h=.010, largo=.16)
    for p in C: p.poca = .27
    for p in H: p.poca = .30 if p.nombre in ('craneo', 'cara') else .34
    for p in PA: p.poca = getattr(p, 'poca', .24)
    for p in [*NU, *NB]: p.poca = .30
    for p in [*K, *B, *W]: p.poca = .30 if len(p.T) > 900 else .6 if p.nombre.startswith('diente') else .9
    for p in G: p.poca = 1.0
    for q in X:
        for p in q: p.poca = .22 if p.nombre == 'palma' else .30
    return dict(cuerpo=[*C, *NB], cabeza=H, pano=PA, corona=K, boca=B, copa=W, esquirlas=G, mano=X, nucleo=NU)
# ------------------------------------------------------------------ los huesos, en el orden de siempre (render/aun_vivo.ts los cuenta por malla)
HU = {n: M0['mallas'][n]['huesos'] for n in M0['mallas']}
def pega(p, ids, pesos=None):
    n = len(p.V); p.huesos = np.tile([[ids, 0, 0, 0]], (n, 1)) if np.isscalar(ids) else ids; p.pesos = np.tile([[1.0, 0, 0, 0]], (n, 1)) if pesos is None else pesos; return p
def copia(p):
    q = Pieza(p.nombre, p.V.copy(), p.N.copy(), p.T.copy(), 0, p.uv.copy(), p.calor.copy(), p.hueso); q.mat = p.mat.copy(); q.var = p.var.copy(); q.ao = p.ao.copy(); q.curva = p.curva.copy(); return q
def ocluir(L, **k):
    f.hornear_oclusion([p for p in L if not getattr(p, 'fijo_ao', False)], **k)
    for p in L: f.curvatura(p)
def en_cruz(L):   # de la postura en que se esculpió a la que guarda el esqueleto
    for p in L:
        if hasattr(p, 'bind'): p.V, p.N = p.bind, p.Nb
    return L
PIV = {'hombro': [.2957, 1.4662, -.0501], 'codo': [.5906, 1.4663, -.0912], 'munon': [.7373, 1.4663, -.0912]}   # (los mismos números de la primera escultura: de ahí cuelga todo el movimiento)
BOCA_C = [.066, 1.175, .1277]
def exportar(ruta=None, que=None):
    """ruta: dónde queda (por omisión, el del juego). que: las partes, para probar de a una."""
    P = que or partes(); C, H, P_, K, B, W, G, X, NU = (P[k] for k in ('cuerpo', 'cabeza', 'pano', 'corona', 'boca', 'copa', 'esquirlas', 'mano', 'nucleo')); ruta = ruta or f'{MOV}/forja/aunsaar.fj'
    orden, base = [], {}
    for m in ('cuerpo', 'boca', 'corona', 'copa', 'esquirlas'): base[m] = len(orden); orden += [(m, h) for h in HU[m]]
    for i in range(6): base[f'mano{i}'] = len(orden); orden += [(f'mano{i}', h) for h in HU['mano']]
    base['nucleo'] = len(orden); orden += [('nucleo', h) for h in ('pelvis', 'abdomen', 'pecho', 'cuello')]; ix = {q: i for i, q in enumerate(orden)}; L = []
    for p in [*C, *H]: L.append(pega(p, ix[('cuerpo', p.hueso)]))
    ip, n = ix[('cuerpo', 'pano_0')], M0['pano']['n']
    for p in P_:
        if getattr(p, 'suelta', None) is not None: L.append(pega(p, ip + int(np.clip((M0['pano']['y0'] - p.suelta) / M0['pano']['d'], 0, n)))); continue   # (cada esquirla, entera a su hueso)
        s = np.clip((M0['pano']['y0'] - p.V[:, 2]) / M0['pano']['d'], 0, n); a = np.minimum(np.floor(s).astype(int), n - 1); t = s - a; t = t * t * (3 - 2 * t); L.append(pega(p, np.stack([ip + a, ip + a + 1, a * 0, a * 0], 1), np.stack([1 - t, t, t * 0, t * 0], 1)))
    for nu in NU: z = nu.V[:, 2]; r = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); w0, w1, w2 = r(z, 1.00, 1.10), r(z, 1.18, 1.30), r(z, 1.49, 1.55); q = np.stack([1 - w0, w0 * (1 - w1), w1 * (1 - w2), w2], 1); b = base['nucleo']; L.append(pega(nu, np.tile([[b, b + 1, b + 2, b + 3]], (len(z), 1)), q))
    for m, Q in (('boca', B), ('corona', K), ('copa', W), ('esquirlas', G)):
        for p in Q: L.append(pega(p, ix[(m, p.hueso)]))
    for i in range(6):
        for p in X[i]: q = copia(p); q.nombre = f'm{i}_{p.nombre}'; q.poca = getattr(p, 'poca', .2); L.append(pega(q, ix[(f'mano{i}', p.hueso)]))
    ce = {h: np.zeros(3) for h in HU['cuerpo']}
    for p in [*C, *H]: ce[p.hueso] = p.V.mean(0)
    for i in range(15): ce[f'pano_{i}'] = np.array([0, 0, .9 - .1 * i])
    ce['tajo'] = np.array([.004, -.12, 1.800]); viejo = lambda v: [round(float(v[0]), 4), round(float(v[2]), 4), round(float(-v[1]), 4)]
    meta = {k: M0[k] for k in ('esc', 'pano', 'boca', 'dedos', 'copa', 'esq', 'focos')}; meta['piv'] = {**M0['piv'], **PIV, 'tajo': [.004, 1.800, 0], 'nTajo': [.292, .956]}; meta['boca'] = {**M0['boca'], 'c': BOCA_C}; meta['huesos'] = {m: HU[m] for m in HU}; meta['cen'] = [viejo(ce[h]) for h in HU['cuerpo']]; meta['focos'] = {k: [[round(x, 3) for x in q] for q in v] for k, v in M0['focos'].items()}; R_ = np.random.default_rng(7); fo = []
    for p in C:   # por dónde se le escapa la noche: el canto de las grietas anchas
        w = np.where((p.calor > .80) & (p.var < .5))[0]
        if not len(w): continue
        w = w[R_.permutation(len(w))[:22]]; hb = HU['cuerpo'].index(p.hueso); fo += [[*viejo(p.V[i]), *viejo(p.N[i]), hb] for i in w]
    meta['focos']['cuerpo'] = [[round(float(x), 3) for x in q] for q in fo]
    ex.escribir(ruta, L, [dict(n=f'{m}.{h}', p=-1, a=[0, 0, 0]) for m, h in orden], dict(id='aunsaar', telas=[], base=base, aun=meta)); return L
if __name__ == '__main__':
    sys.path.insert(0, '/tmp/w/forja/aun2'); import mira; q = sys.argv[1] if len(sys.argv) > 1 else 'liso'; V4 = [(0, 6, (0, 0, 1.42), 3.4), (-32, 6, (0, 0, 1.42), 3.4), (35, 12, (0, 0, 1.42), 3.4), (180, 8, (0, 0, 1.42), 3.4)]
    if q == 'liso': mira.foto(liso, V4, '/tmp/w/forja/aun2/liso.jpg', (440, 620))
    if q == 'partido': mira.foto(partido, [(-14, 4, (0, 0, 1.40), 2.9), (30, 10, (0, 0, 1.40), 2.9)], '/tmp/w/forja/aun2/partido.jpg', (800, 1000), _color)
    if q == 'todo': import time; t = time.time(); exportar(f'{MOV}/forja/_aun2.fj'); print('LISTO', round(time.time() - t), 's')
    if q == 'cuerpo':
        import time; t = time.time(); L = cuerpo(); print('cuerpo', round(time.time() - t, 1), 's', sum(len(p.V) for p in L), sum(len(p.T) for p in L)); import pickle; pickle.dump(L, open('/tmp/w/forja/aun2/cuerpo.pkl', 'wb'))
    if q == 'pano_liso':
        @njit(fastmath=True)
        def ver_(x, y, z): return min(mantel(x, y, z), carne(x, y, z))
        mira.foto(ver_, [(-14, 4, (0, 0, .42), 3.6), (30, 10, (0, 0, .42), 3.6), (180, 6, (0, 0, .42), 3.6)], '/tmp/w/forja/aun2/pano_liso.jpg', (560, 900))
