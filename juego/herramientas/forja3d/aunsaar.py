"""Aun-Saar, el Dios Sediento (acto 7), segunda escultura (27 dic 2026). Un coloso de mármol partido y cosido con oro, hueco, con la noche adentro. La figura está medida sobre su retrato (en anchos de cabeza: hombros 3,
tórax 2,2, talle 1,55, cadera 2,1 con sus puntas): pecho de estatua, ancho y plano, trapecio, deltoides, el óvalo sin cara que un tajo de vacío cruza de lado a lado, los brazos reventados, seis garras de oro, la boca de
colmillos en el costado, y un manto que también es piedra: lajas gruesas que se abren, con el cristal violeta encendido entre una y otra, y abajo astillas largas.
Los huesos, los lugares y todo lo que hace son los de siempre (render/aun_vivo.ts): acá se le da carne a ese esqueleto. Se esculpe con los brazos bajos, que es como se lo ve, y se guarda en la cruz que el esqueleto espera.
La red de quiebres es LA MISMA de la tarjeta (`gr` de motor/forja/materia.ts, copiada acá punto por punto): la placa que se levanta en la malla y la veta de oro que pinta la materia caen en la misma línea.
Son DOS esculturas del mismo cuerpo: la de las películas (aunsaar.fj, con sus placas) y la de la pelea (aun_pelea.fj): a 150 puntos de alto una placa de 7 cm es grano, así que lleva los mismos volúmenes con la piel lisa.
    $PY aunsaar.py exportar                     todo (4 min la primera vez)
    SOLO=pano,p_pano $PY aunsaar.py exportar    rehace esas partes y toma las demás de la vuelta anterior (30 s). Las de la pelea empiezan con p_
Se mira con aun_lab.cjs (el motor de verdad, a tamaño de película o de juego)."""
import sys, os, math, json, numpy as np
from numba import njit
import forja as f, exportar as ex
from scipy.interpolate import PchipInterpolator
from forja import une, quita, cruza, huevo, hueso, caja, bola, suave, ruido, fbm, celdas, giro, malla_sdf, Pieza, rot, normales_malla
_hechos, _campos0 = {}, f._campos
def _campos1(fn):   # (cada campo se compila una sola vez aunque dé quince piezas)
    if id(fn) not in _hechos: _hechos[id(fn)] = (fn, _campos0(fn))
    return _hechos[id(fn)][1]
f._campos = _campos1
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

# ------------------------------------------------------------------ el torso, en la postura de verdad (los brazos bajos), a la medida del retrato contada en cabezas (la suya mide 37 cm de alto por 24 de ancho): hombros 3,1 anchos de
# cabeza, tórax 2, talle 1,55, cadera 1,8 y 2,1 con las puntas del manto. Primero la columna de carne (medio ancho, hondo adelante y atrás, por alturas) y encima el relieve de cada músculo, dibujado como un mapa sobre la
# piel desenrollada (s: metros hacia su costado desde el esternón, z): así las masas crecen del cuerpo y no se le pegan como bolas. El pecho es una placa ancha y plana de estatua, sin cúpula
@njit(fastmath=True)
def _gira2(a, b, an): c, s = math.cos(an), math.sin(an); return a * c - b * s, a * s + b * c
_LO = np.array([  # z, medio ancho, hondo adelante, hondo atrás, centro en y
    (.80, .176, .112, .112, .012), (.90, .188, .118, .118, .012), (.99, .200, .120, .118, .012), (1.07, .203, .118, .112, .010), (1.14, .206, .117, .110, .010), (1.21, .219, .122, .117, .012), (1.29, .242, .132, .130, .016), (1.37, .271, .139, .142, .020),
    (1.43, .284, .138, .150, .024), (1.475, .282, .124, .148, .030), (1.515, .258, .100, .128, .036), (1.550, .200, .082, .108, .036), (1.585, .130, .074, .094, .030), (1.625, .094, .073, .090, .026), (1.68, .080, .071, .086, .022), (1.76, .075, .069, .080, .018)])
_zz = np.linspace(.78, 1.78, 401); LOFT = np.stack([PchipInterpolator(_LO[:, 0], _LO[:, k])(np.clip(_zz, .80, 1.76)) for k in range(1, 5)], 1); LOFD = np.gradient(LOFT, _zz, axis=0)
@njit(fastmath=True)
def columna(x, y, z):
    t = min(399.999, max(0.0, (z - .78) * 400)); i = int(t); t -= i; a, bf, bb, c = (LOFT[i, 0] * (1 - t) + LOFT[i + 1, 0] * t, LOFT[i, 1] * (1 - t) + LOFT[i + 1, 1] * t, LOFT[i, 2] * (1 - t) + LOFT[i + 1, 2] * t, LOFT[i, 3] * (1 - t) + LOFT[i + 1, 3] * t)
    dy = y - c; at = dy < 0; b = bf if at else bb; da, db = LOFD[i, 0], (LOFD[i, 1] if at else LOFD[i, 2]); n = 2.45; X, Y = max(abs(x), 1e-5), max(abs(dy), 1e-5); p, q = (X / a) ** n, (Y / b) ** n; r = (p + q) ** (1 / n); h = r ** (1 - n); gx, gy, gz = h * p / X, h * q / Y, h * (p * da / a + q * db / b); return (r - 1) / math.sqrt(gx * gx + gy * gy + gz * gz + 1e-9), .2 * math.atan2(X, -dy)
@njit(fastmath=True)
def _poli(s, z, P):
    n = P.shape[0]; d = 1e9; ad = False; j = n - 1
    for i in range(n):
        ax, ay, bx, by = P[i, 0], P[i, 1], P[j, 0], P[j, 1]; ex, ey, wx, wy = bx - ax, by - ay, s - ax, z - ay; t = min(1.0, max(0.0, (wx * ex + wy * ey) / (ex * ex + ey * ey))); qx, qy = wx - ex * t, wy - ey * t; d = min(d, qx * qx + qy * qy)
        if (ay > z) != (by > z) and s < (bx - ax) * (z - ay) / (by - ay) + ax: ad = not ad
        j = i
    d = math.sqrt(d); return d if ad else -d
@njit(fastmath=True)
def _lomo(d, w):
    if d <= 0: return 0.0
    t = min(1.0, d / w); return math.sqrt(max(0.0, 1 - (1 - t) ** 2))
@njit(fastmath=True)
def _suelta(d, w):   # sube parejo y sin filo (la placa del pecho)
    t = min(1.0, max(0.0, d / w)); return t * t * (3 - 2 * t)
@njit(fastmath=True)
def _cuerda(s, z, a, b, c, e): ex, ey, wx, wy = c - a, e - b, s - a, z - b; t = min(1.0, max(0.0, (wx * ex + wy * ey) / (ex * ex + ey * ey))); return math.sqrt((wx - ex * t) ** 2 + (wy - ey * t) ** 2)
@njit(fastmath=True)
def _mayor(a, b, k): return -une(-a, -b, k)
def _curvo(P, n=5):
    P = np.array(P, float); m = len(P); o = []
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for k in range(n): t = k / n; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)
PEC = _curvo([(.012, 1.498), (.080, 1.518), (.170, 1.534), (.262, 1.522), (.316, 1.466), (.306, 1.404), (.256, 1.352), (.172, 1.322), (.090, 1.318), (.034, 1.332), (.010, 1.385)])
OBL = _curvo([(.100, 1.085), (.130, 1.165), (.195, 1.205), (.280, 1.185), (.335, 1.110), (.320, 1.030), (.240, .985), (.155, 1.000)])
DOR = _curvo([(.290, 1.440), (.360, 1.480), (.470, 1.435), (.560, 1.300), (.585, 1.110), (.500, 1.060), (.400, 1.120), (.335, 1.210), (.295, 1.330)])
OMO = _curvo([(.350, 1.505), (.470, 1.530), (.560, 1.470), (.545, 1.380), (.450, 1.365), (.370, 1.420)])
TRA = _curvo([(.470, 1.600), (.640, 1.680), (.640, 1.240), (.600, 1.270), (.560, 1.420), (.440, 1.545)])
@njit(fastmath=True)
def relieve(s, z):
    h = .029 * _suelta(_poli(s, z, PEC) + .006, .052) * (.62 + .38 * suave(1.53, 1.43, z)) * (.45 + .55 * suave(.0, .060, s))                                   # el pecho: una placa ancha y pareja, con un corte blando abajo
    for i in range(3): zc = 1.250 - .070 * i + .16 * (s - .050); a, b = abs(s - .052) - .015, abs(z - zc) - .010; h = _mayor(h, .0135 * _lomo(.024 - math.sqrt(max(a, 0.0) ** 2 + max(b, 0.0) ** 2) - min(max(a, b), 0.0), .030), .008)
    a, b = abs(s - .044) - .012, abs(z - .985) - .060; h = _mayor(h, .0110 * _lomo(.026 - math.sqrt(max(a, 0.0) ** 2 + max(b, 0.0) ** 2) - min(max(a, b), 0.0), .036), .010)
    for i in range(5): zc = 1.300 - .040 * i; h = _mayor(h, .0130 * _lomo(.0220 - _cuerda(s, z, .190 + .004 * i, zc - .030, .285 - .004 * i, zc + .026), .026) * suave(.325, .250, s), .007)
    h = _mayor(h, .015 * _lomo(_poli(s, z, OBL), .060), .012); h = _mayor(h, .030 * _lomo(_poli(s, z, DOR), .090), .016); h = _mayor(h, .022 * _lomo(_poli(s, z, OMO), .060), .012); h = _mayor(h, .026 * _lomo(_poli(s, z, TRA), .080), .014)
    h = _mayor(h, .020 * _lomo(.034 - _cuerda(s, z, .588, .960, .586, 1.300), .040), .012)
    h -= .010 * suave(.030, .0, _cuerda(s, z, .250, 1.010, .070, .870)) + .007 * suave(.016, .0, s) * suave(1.32, 1.25, z) + .014 * suave(.590, .628, s)
    h -= .008 * suave(.040, .0, _cuerda(s, z, .030, 1.290, .160, 1.215)); return h
@njit(fastmath=True)
def torso(x, y, z):
    X = abs(x); d, s = columna(x, y, z); d -= relieve(s, z)
    d = une(d, hueso(X, y, z, .026, .058, 1.738, .098, .063, 1.602, .032, .037), .050); d = une(d, hueso(X, y, z, .098, .063, 1.602, .272, .056, 1.519, .037, .049), .050)                                      # el trapecio: del hombro al cuello, alto y grueso
    d = une(d, hueso(X, y, z, .020, -.070, 1.506, .110, -.066, 1.522, .0130, .0110), .024); d = une(d, hueso(X, y, z, .110, -.066, 1.522, .250, .004, 1.545, .0110, .0150), .024)
    d = quita(d, huevo(X, y, z, .108, -.044, 1.560, .044, .022, .013), .030); d = quita(d, bola(X, y, z, 0, -.096, 1.528, .018), .020)
    d = une(d, hueso(X, y, z, .013, -.068, 1.520, .062, .022, 1.768, .0140, .0165), .016); d = une(d, hueso(X, y, z, .052, -.046, 1.542, .070, -.016, 1.735, .0085, .0080), .014); d = une(d, huevo(X, y, z, 0, -.054, 1.652, .017, .014, .036), .034)
    return max(max(d, z - 1.686 - ALZA), .845 - z)
@njit(fastmath=True)
def corte_cuello(y, z, li): return (z - 1.652 - ALZA - .85 * (y - .010)) * .76 if li > 0 else (z - 1.658 - ALZA - .30 * (y - .010)) * .958      # (dónde se le acaba el cuello, siempre al sesgo: en la pelea bien bajo adelante, para que se le vea la barbilla con la cabeza echada atrás. En la película la agacha y ahí el cuello tiene que llegarle a la quijada)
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
B1, B2 = _p((.405, .030, 1.462)), _p((.505, .042, 1.466)); T1, T2 = _p((.390, .124, 1.470)), _p((.510, .128, 1.470)); F1, F2 = _p((.625, .058, 1.476), True), _p((.745, .072, 1.470), True); G1, G2 = _p((.620, .128, 1.458), True), _p((.740, .116, 1.462), True)
@njit(fastmath=True)
def brazo(x, y, z):
    X = x; d = hueso(X, y, z, E1[0], E1[1], E1[2], E2[0], E2[1], E2[2], .084, .072)
    d = une(d, huevo(X, y, z, .346, .046, 1.452, .114, .114, .126), .050); d = une(d, hueso(X, y, z, .362, .036, 1.420, .438, .020, 1.285, .098, .058), .040)
    d = une(d, hueso(X, y, z, B1[0], B1[1], B1[2], B2[0], B2[1], B2[2], .066, .058), .024); d = une(d, hueso(X, y, z, T1[0], T1[1], T1[2], T2[0], T2[1], T2[2], .066, .056), .024)
    d = une(d, hueso(X, y, z, E2[0], E2[1], E2[2], E3[0], E3[1], E3[2], .072, .070), .075); d = une(d, hueso(X, y, z, F1[0], F1[1], F1[2], F2[0], F2[1], F2[2], .060, .056), .040); d = une(d, hueso(X, y, z, G1[0], G1[1], G1[2], G2[0], G2[1], G2[2], .060, .056), .040)
    d = quita(d, hueso(X, y, z, .318, -.072, 1.500, .432, -.050, 1.320, .006, .004), .018); d = quita(d, hueso(X, y, z, .380, .156, 1.480, .452, .094, 1.320, .006, .004), .018)
    return d
@njit(fastmath=True)
def carne(x, y, z): return une(une(torso(x, y, z), brazo(abs(x), y, z), .030), huevo(x, y, z, .070, -.052, 1.175, .112, .072, .190), .045)
# ------------------------------------------------------------------ la cabeza: un óvalo alargado que se angosta en la barbilla, sobre un cuello largo de estatua (ALZA: cuánto subió respecto de su primer sitio)
ALZA = .082
@njit(fastmath=True)
def ovalo(x, y, z): z -= ALZA; return une(huevo(x, y, z, 0, .002, 1.8533, .1193, .1408, .1423), huevo(x, y, z, 0, -.030, 1.7306, .0583, .0793, .0987), .1275)   # (ajustado a los anchos medidos en la pintura, a diez alturas)
# ------------------------------------------------------------------ cómo se parte: los pedazos (uno por hueso), las grietas anchas del retrato y las placas
NOMBRES = ['espalda_r', 'espalda_l', 'lumbar', 'cadera', 'costado_r', 'vientre', 'pecho_l', 'pecho_r', 'cuello', 'hombro_l', 'brazo_l', 'antebrazo_l', 'hombro_r', 'brazo_r', 'antebrazo_r']
SE = np.array([(-.137, .124, 1.405), (.144, .120, 1.425), (.027, .124, 1.165), (0, .002, .935), (-.183, -.026, 1.170), (.059, -.122, 1.150), (.151, -.101, 1.410), (-.144, -.101, 1.430), (0, .005, 1.650)])
SEAM = np.array([.284, .030, 1.460]); SEAN = np.array([.965, -.060, .255]); SEAN = SEAN / np.linalg.norm(SEAN)   # por dónde se separa el brazo (en reposo, lado izquierdo)
def _piel(x, z, atras=False, fn=None):   # dónde está la piel, de frente o de espaldas
    a, b = (-.45, .03) if not atras else (.45, .03)
    for _ in range(40): m = (a + b) / 2; a, b = (a, m) if carne(x, m, z) < 0 else (m, b)
    return (a + b) / 2
def _tramos(*L):
    o = []
    for atras, P in L:
        Q = [(x, _piel(x, z, atras), z, r) for x, z, r in P]; o += [(*Q[i][:3], *Q[i + 1][:3], Q[i][3], Q[i + 1][3]) for i in range(len(Q) - 1)]
    return np.array(o)
ANCHAS = _tramos((False, [(-.292, 1.560, .010), (-.262, 1.520, .024), (-.248, 1.480, .035), (-.262, 1.440, .021), (-.288, 1.395, .011), (-.306, 1.350, .008)]),                                                              # la del hombro, que abre el pecho
                 (False, [(-.040, 1.315, .008), (-.074, 1.262, .018), (-.090, 1.190, .021), (-.106, 1.125, .037), (-.078, 1.050, .026), (-.115, .970, .029), (-.155, .900, .018)]), (False, [(-.078, 1.050, .020), (-.055, .965, .026), (-.010, .895, .014)]),   # la del vientre, con su rama
                 (False, [(.214, 1.300, .006), (.208, 1.215, .009), (.194, 1.135, .015), (.180, 1.060, .021), (.158, .985, .019), (.130, .915, .010)]),                                                                     # la del costado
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
def entera(x, y, z): return suave(1.385, 1.455, z) * suave(1.80, 1.72, z) * suave(.285, .245, abs(x))      # las clavículas y el cuello: ahí las juntas son un hilo de oro (si no, se lee como mampostería)
@njit(fastmath=True)
def abierta(x, y, z): return suave(.62, .80, ru(x * .62 + .7, y * .62 + .7, z * .62 + .7, 0)) * (1 - entera(x, y, z))      # dónde las juntas se abrieron (la materia usa la misma cuenta)
@njit(fastmath=True)
def labra(x, y, z, k=1.0):
    """Lo que la placa le suma o le quita a la piel: cada una a su altura y apenas ladeada, la junta que se abrió y las esquinas saltadas. Lisa por dentro: es mármol, no barro."""
    X, Y, Z = corre(x, y, z); e, q, u, v, w = placa(X, Y, Z); a = q * 6.2831 * 7.0; t = .022 * (u * math.cos(a) + v * math.sin(a) + w * math.cos(a * 1.7 + 1)); ab = abierta(x, y, z); h = (q - .5) * .0026 + t - (.0011 + .0068 * ab) * suave(.0018 + .0034 * ab, .0006, e)
    if e < .016: g, r, u, v, w = placa(X, Y, Z, KF, OF); h -= .0046 * suave(.0, .0022, g) * suave(.016, .009, e) * (1.0 if r < .08 + .22 * ab else 0.0)
    return k * h * (1 - .72 * entera(x, y, z))
# ------------------------------------------------------------------ los pedazos: cáscaras de mármol con su grueso (el brazo se esculpe bajo y se guarda en cruz)
ESP = .024
def _brazo_cruz(codo, sg):
    R = RHC if codo else RH; T = (HOM - RH @ HOM) if not codo else None   # reposo = R (p - HOM) + HOM, y con codo reposo = RH (RC (p - COD) + COD - HOM) + HOM
    if codo: T = RH @ (COD - RC @ COD - HOM) + HOM
    return R.T, T
_b0, _b1 = _brazo_cruz(False, 1), _brazo_cruz(True, 1); RIA, TIA = np.array([_b0[0], _b1[0]]), np.array([_b0[1], _b1[1]])
@njit(fastmath=True)
def cruzar(x, y, z, k): a, b, c = x - TIA[k, 0], y - TIA[k, 1], z - TIA[k, 2]; return RIA[k, 0, 0] * a + RIA[k, 0, 1] * b + RIA[k, 0, 2] * c, RIA[k, 1, 0] * a + RIA[k, 1, 1] * b + RIA[k, 1, 2] * c, RIA[k, 2, 0] * a + RIA[k, 2, 1] * b + RIA[k, 2, 2] * c   # del reposo a la cruz (0 el brazo, 1 el antebrazo)
MUN = .722                                                         # hasta dónde llega el brazo (en cruz)
AN_B = {1: np.array([(.640, .012, 1.490, .690, .042, 1.440, .006, .010), (.640, .012, 1.490, .610, .060, 1.540, .010, .005)]), -1: np.array([(.462, -.020, 1.400, .470, -.030, 1.470, .010, .015), (.470, -.030, 1.470, .455, .005, 1.550, .015, .008), (.655, .022, 1.500, .690, .034, 1.445, .005, .007)])}   # sus grietas anchas: el derecho bajo el hombro, el izquierdo junto al muñón
AN_I, AN_D = AN_B[1], AN_B[-1]; _rp = np.random.default_rng(12); PUAS = np.array([(an + _rp.uniform(-.25, .25), _rp.uniform(.050, .062), _rp.uniform(-.055, -.030), _rp.uniform(.004, .062), _rp.uniform(.008, .0145)) for an in np.linspace(0, 6.283, 10)[:-1]])   # las astillas del muñón: rumbo, a qué distancia del eje, de dónde a dónde y su grueso
@njit(fastmath=True)
def _hueco_boca(x, y, z):   # el sitio de la boca en el vientre
    X, Y, Z = x - .066, y + .1277, z - 1.175; c, s = .9553, .2955; a = X * c + Y * s; b = -X * s + Y * c; u, w = a * .995 - Z * .0998, a * .0998 + Z * .995; t = min(1.0, abs(w) / .166); return max((abs(u) - .086 * (1 - t ** 1.9)) * .85, abs(w) - .166, b - .10)
@njit(fastmath=True)
def _munon(d, s, p, u, v, w, sg, li):
    """El muñón: el mármol se acaba en dientes disparejos, abierto como una vasija rota; adentro, lejos, la roca con oro; y del canto le salen astillas."""
    X, Y, Z = corre(u * sg, v, w); e, q, a, b, c = placa(X, Y, Z); e2, q2, a2, b2, c2 = placa(X, Y, Z, KF, OF); r = math.sqrt((v - .0912) ** 2 + (w - 1.4663) ** 2); an = math.atan2(w - 1.4663, v - .0912); fin = MUN - .012 + .070 * (q - .5) + .040 * (q2 - .5) + .014 * math.sin(an * 2 + 1 + sg)
    k = 9.0
    for i in range(PUAS.shape[0]): P = PUAS[i]; ca, sa = math.cos(P[0] + sg), math.sin(P[0] + sg); k = min(k, hueso(u, v, w, MUN + P[2], .0912 + ca * P[1], 1.4663 + sa * P[1], MUN + P[3], .0912 + ca * (P[1] - .012), 1.4663 + sa * (P[1] - .012), P[4], .0008))
    return min(min(max(max(d, u - fin), .046 - r), max(k, p + .0016)), max(max(s + .020, u - (MUN - .082 + .055 * (q2 - .4) + .040 * suave(.050, .0, r))), p + .0016))
@njit(fastmath=True)
def campo_(x, y, z, li):
    i = int(math.floor((x + 5) / 10)); x = x - 10 * i
    if i < 9:
        s = carne(x, y, z)
        if i == 8: s = max(s, corte_cuello(y, z, li))      # (antes de ahuecarlo: así el cuello queda con su tapa de mármol y no como un caño abierto)
        if s > .03 or s < -.06: return s if s > 0 else -s - ESP
        p = parte(x, y, z, i)
        en = entera(x, y, z)
        if li > 0: d = max(max(s, -(s + ESP)), p + .0014 - .0034 * en)
        else: d = max(max(s - labra(x, y, z), -(s + ESP + .005 * ruido(x * 26, y * 26, z * 26, 9))), p + .0010 + .0030 * abierta(x, y, z) - .0018 * en)
        if d < .02:
            d = max(d, -(rota_p(x, y, z, ANCHAS) if li > 0 else rota(x, y, z, ANCHAS, .05)))
            if i == 4 or i == 5 or i == 6: d = max(d, -_hueco_boca(x, y, z))
        return d
    sg = 1.0 if i < 12 else -1.0; k = 9 + (i - 9) % 3; X = x * sg; s = carne(X, y, z)
    if s > (.03 if k < 11 else .09): return s if k < 11 else s - .06
    u, v, w = cruzar(X, y, z, 1 if k == 11 else 0)
    if k == 11 and u < .54: return max(s, .54 - u)
    p = parte(u * sg, v, w, k) if sg > 0 else parte_d(u, v, w, k); d = max(s, p + .0016) if li > 0 else max(s - labra(u * sg, v, w), p + .0012 + .0030 * abierta(u * sg, v, w))
    if d < .02: d = max(d, -(rota_bp(u, v, w, sg) if li > 0 else rota_b(u, v, w, sg)))
    return _munon(d, s, p, u, v, w, sg, li) if k == 11 else d
@njit(fastmath=True)
def campo_c(x, y, z): return campo_(x, y, z, 0.0)
@njit(fastmath=True)
def campo_p(x, y, z): return campo_(x, y, z, 1.0)
def malla_i(fn, i, c, h, tris, L): V, N, T = malla_sdf(fn, ((c[0][0] + 10 * i, c[0][1], c[0][2]), (c[1][0] + 10 * i, c[1][1], c[1][2])), h, tris, L=L); V = V.copy(); V[:, 0] -= 10 * i; return V, N, T
def _vali(fn, i, V): return _val(fn, V + [10 * i, 0, 0])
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
def rota_b(u, v, w, sg):   # (los tramos de cada brazo están dados en el lado izquierdo; la red, en el suyo)
    if sg > 0: return rota(u, v, w, AN_I, .05)
    X, Y, Z = corre(-u, v, w); return _linea(-X, Y, Z, AN_D) + .004 * ruido(u * 40, v * 40, w * 40, 5)
@njit(fastmath=True)
def rota_p(x, y, z, A): X, Y, Z = corre(x, y, z); return _linea(X, Y, Z, A) - .0035 + .0085 * ruido(x * 21, y * 21, z * 21, 5)      # en la pelea la grieta es un tajo limpio: las placas comidas de a una serían ruido
@njit(fastmath=True)
def rota_bp(u, v, w, sg): X, Y, Z = corre(u * sg, v, w); return _linea(X * sg, Y, Z, AN_I if sg > 0 else AN_D) - .0035 + .0085 * ruido(u * 21, v * 21, w * 21, 5)
@njit(fastmath=True)
def borde_(x, y, z, li):   # cuánto falta para la orilla de una grieta ancha (o de una costura, en la de la película)
    i = int(math.floor((x + 5) / 10)); x = x - 10 * i
    if i < 9: return abs(rota_p(x, y, z, ANCHAS)) if li > 0 else min(abs(rota(x, y, z, ANCHAS, .05)), -parte(x, y, z, i) * 1.6 + .004)
    sg = 1.0 if i < 12 else -1.0; k = 9 + (i - 9) % 3; u, v, w = cruzar(x * sg, y, z, 1 if k == 11 else 0); q = abs(rota_bp(u, v, w, sg)) if li > 0 else min(abs(rota_b(u, v, w, sg)), -(parte(u, v, w, k) if sg > 0 else parte_d(u, v, w, k)) * 1.6 + .004); return min(q, abs(u - MUN) * .8) if k == 11 else q
@njit(fastmath=True)
def borde_c(x, y, z): return borde_(x, y, z, 0.0)
@njit(fastmath=True)
def borde_p(x, y, z): return borde_(x, y, z, 1.0)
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
ORO_B = {1: [(.310, -.055, 1.520, .360, -.060, 1.440, .036, .044), (.360, -.060, 1.440, .415, -.040, 1.340, .040, .028), (*_p((.60, .02, 1.47)), *_p((.69, .03, 1.48), True), .028, .036), (.330, .150, 1.500, .400, .130, 1.380, .040, .040)], -1: [(.320, -.060, 1.550, .395, -.030, 1.505, .038, .036), (.355, -.070, 1.390, .405, -.050, 1.310, .032, .032), (*_p((.57, .03, 1.52)), *_p((.67, .03, 1.44), True), .030, .040), (.330, .150, 1.500, .400, .130, 1.380, .040, .040)]}
CJ = {0: ((-.37, -.03, 1.16), (.06, .28, 1.64)), 1: ((-.06, -.03, 1.16), (.37, .28, 1.64)), 2: ((-.24, -.02, .98), (.27, .27, 1.36)), 3: ((-.26, -.20, .82), (.26, .20, 1.12)), 4: ((-.33, -.20, .96), (.03, .21, 1.40)), 5: ((-.15, -.25, .94), (.29, .08, 1.38)), 6: ((-.06, -.26, 1.20), (.37, .08, 1.64)), 7: ((-.37, -.26, 1.20), (.06, .08, 1.64)), 8: ((-.32, -.17, 1.44), (.32, .22, 1.92)), 9: ((.17, -.15, 1.10), (.55, .25, 1.64)), 10: ((.28, -.18, 1.00), (.63, .23, 1.46)), 11: ((.34, -.28, .82), (.76, .20, 1.36))}
def cuerpo(li=False):
    """Las quince cáscaras: la de la película con sus placas, o la de la pelea (a 150 puntos de alto las placas serían grano: los mismos músculos con la piel lisa y nada más que las grietas anchas)."""
    L = []; fn, bo, h, t1, t2, um, an, lb = (campo_p, borde_p, .0058, 2700, 1800, .0110, .008, .0100) if li else (campo_c, borde_c, .0036, 15000, 11500, .0055, .006, .0085)
    for i, n in enumerate(NOMBRES):
        sg = 1 if i < 12 else -1; k = i if i < 9 else 9 + (i - 9) % 3; c = CJ[k]; c = c if sg > 0 else ((-c[1][0], c[0][1], c[0][2]), (-c[0][0], c[1][1], c[1][2])); V, N, T = malla_i(fn, i, c, h, t1 if i < 9 else t2, 1.8); U = V * [sg, 1, 1]; s = _val(carne, U); p = Pieza(n, V, N, T, MARMOL, uv=V[:, [0, 2]], hueso=n)
        if i == 8: s = np.maximum(s, np.array([corte_cuello(v[1], v[2], 1.0 if li else 0.0) for v in V]))
        de = np.clip((-s - um) / an, 0, 1); b = _vali(bo, i, V); m = _mancha(V, ORO_T) if i < 9 else _mancha(U, ORO_B[sg])
        if k == 11: q = sube(U, True); r = np.hypot(q[:, 1] - .0912, q[:, 2] - 1.4663); de = np.maximum(de, np.clip((q[:, 0] - MUN + .004) / .02, 0, 1) * (s > -.004) * .0 + (s > .012) * 1.0)      # (las astillas que se le salen: roca viva)
        p.calor = np.exp(-np.clip(b, 0, 1) / lb); p.var = np.where(de > .02, .5 + .5 * de, .45 * m); p.bind, p.Nb = V, N
        if i >= 9: p.bind = sube(U, k == 11) * [sg, 1, 1]; p.Nb = ((N * [sg, 1, 1]) @ (RHC if k == 11 else RH)) * [sg, 1, 1]
        L.append(p)
    return L
# ------------------------------------------------------------------ la cabeza: dos cáscaras de mármol, el vacío que se le ve adentro y la astilla de noche que la cruza y le sale por los dos lados
@njit(fastmath=True)
def _tajo(x, y, z): return .292 * (x - .004) + .956 * (z - 1.800 - ALZA)
@njit(fastmath=True)
def rota_tajo(x, y, z):
    """La herida: se llevó enteras las placas chicas que tocó (más ancha de frente que por la nuca)."""
    t = abs(_tajo(x, y, z)); w = .0092 + .0080 * suave(.06, -.12, y)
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
    return quita(max(max(_casco(x, y, z), _tajo(x, y, z)), -rota_tajo(x, y, z)), hueso(x, y, z, 0, .066, 1.60 + ALZA, 0, .070, 1.70 + ALZA, .046, .042), .004)
@njit(fastmath=True)
def vacio_cabeza(x, y, z): e, q, u, v, w = placa(x, y, z, 7.0, .4); return ovalo(x, y, z) + .027 - .020 * (q - .5) - .16 * (u * (q - .3) + w * (.6 - q))
_af = []   # las astillas: de dónde a dónde (a lo largo del tajo, sobre él, adelante), grueso, cuánto se aplasta y su giro
for _q in ((-.078, .002, -.034, -.372, .004, -.030, .0225, 1.25, .3), (-.100, .014, -.028, -.300, .020, -.027, .0140, 1.3, 1.1), (-.098, -.013, -.037, -.318, -.012, -.034, .0150, 1.3, .7), (-.120, .004, -.018, -.250, .020, -.014, .0110, 1.2, .2), (-.150, -.016, -.030, -.270, -.026, -.026, .0080, 1.2, .9), (-.205, .015, -.034, -.335, .022, -.030, .0075, 1.2, .4),
           (.078, .002, -.034, .300, -.002, -.030, .0180, 1.25, .8), (.094, .012, -.028, .226, .015, -.027, .0110, 1.3, .1), (.092, -.011, -.037, .252, -.012, -.034, .0120, 1.3, .5), (.136, .013, -.026, .214, .024, -.024, .0065, 1.2, .9), (.122, -.013, -.034, .198, -.024, -.030, .0070, 1.2, .3)): _af.append(_q)
ASTI = np.array(_af); PUNTAS = np.array([(-.270, .004, -.031, -.425, .006, -.030, .0190, 1.25, .5), (-.262, .012, -.029, -.352, .022, -.026, .0090, 1.2, .2), (-.285, -.010, -.033, -.362, -.020, -.031, .0082, 1.2, .9), (.250, .000, -.031, .334, -.004, -.030, .0110, 1.2, .3), (.236, -.007, -.032, .290, -.016, -.030, .0060, 1.2, .7)])
# (filos finos que nacen adentro de la cabeza: por delante queda la herida, hundida. Anchos hacia adelante, de arriba o de abajo eran el ala de un sombrero. Los de la pelea, además, son pocos y la materia los enciende)
ASTI_P = np.array([(-.080, .001, -.030, -.372, .002, -.030, .0170, 1.60, .3), (-.100, .013, -.026, -.296, .026, -.030, .0088, 1.6, 1.1), (.080, .001, -.030, .302, -.002, -.030, .0150, 1.60, .8), (.096, -.012, -.026, .238, -.024, -.030, .0080, 1.6, .5)])
PUNTAS_P = np.array([(-.268, .002, -.034, -.428, .004, -.030, .0135, 1.40, .5), (.226, .000, -.033, .338, -.003, -.030, .0100, 1.40, .3)])
@njit(fastmath=True)
def _astillas(x, y, z, A):
    X, Z = x - .004, z - 1.800 - ALZA; s, n = .956 * X - .292 * Z, .292 * X + .956 * Z; m = 9.0
    for i in range(A.shape[0]):
        q = A[i]; t = (s - q[0]) / (q[3] - q[0]); T = min(1.0, max(0.0, t)); a, b = n - q[1] - (q[4] - q[1]) * T, (y - q[2] - (q[5] - q[2]) * T) * q[7]; r = q[6] * min((1 - T) ** .82 * 1.12, .35 + T * 4.2); L = abs(q[3] - q[0]); d = -9.0
        for k in range(5): an = q[8] + k * 1.2566 + .25 * math.sin(k * 7.3 + i); d = max(d, a * math.sin(an) + b * math.cos(an) - r * (1 + .16 * math.sin(k * 3.1 + i * 2)))
        m = min(m, max(d, max(-t, t - 1) * L))
    return m
@njit(fastmath=True)
def filo(x, y, z): return _astillas(x, y, z, ASTI)
@njit(fastmath=True)
def filo_p(x, y, z): return _astillas(x, y, z, ASTI_P)
@njit(fastmath=True)
def puntas_p(x, y, z): return _astillas(x, y, z, PUNTAS_P)
@njit(fastmath=True)
def puntas(x, y, z): e, q, u, v, w = placa(x, y, z, 14.0, .3); return _astillas(x, y, z, PUNTAS) - .0022 * (q - .5) - .07 * (u * (q - .4) + v * (.5 - q))
ORO_H = [(-.095, -.095, 1.905, -.085, -.120, 1.835, .036, .040), (-.075, -.125, 1.820, -.050, -.140, 1.800, .030, .022), (-.080, -.098, 1.750, -.058, -.112, 1.690, .034, .036), (-.050, -.108, 1.700, -.020, -.118, 1.640, .032, .030), (.100, -.080, 1.930, .060, -.120, 1.900, .016, .014), (.090, .090, 1.86, .02, .150, 1.80, .045, .04), (-.08, .08, 1.90, -.06, .12, 1.74, .04, .035)]
ORO_H = [(a * .88, b * .88, 1.8 + ALZA + (c - 1.8) * .88, d * .88, e * .88, 1.8 + ALZA + (g - 1.8) * .88, r * .9, t * .9) for a, b, c, d, e, g, r, t in ORO_H]
@njit(fastmath=True)
def tajo_p(x, y, z): return abs(_tajo(x, y, z)) - .0115 - .0080 * suave(.06, -.12, y) + .0075 * ruido(x * 24, y * 24, z * 24, 6)
@njit(fastmath=True)
def cabeza_p(x, y, z):   # la de la pelea, lisa (el cráneo en x, la cara a diez metros)
    i = int(math.floor((x + 5) / 10)); x = x - 10 * i; s = ovalo(x, y, z)
    if abs(s) > .05: return abs(s) - .021
    t = _tajo(x, y, z); d = max(max(max(s, -(s + .021)), -t if i == 0 else t), -tajo_p(x, y, z)); return d if i == 0 else quita(d, hueso(x, y, z, 0, .066, 1.60 + ALZA, 0, .070, 1.70 + ALZA, .046, .042), .004)
def cabeza(li=False):
    L = []; CA = ((-.145, -.165, 1.585 + ALZA), (.145, .165, 2.015 + ALZA))
    for i, (n, fn) in enumerate((('craneo', craneo), ('cara', cara))):
        if li: V, N, T = malla_i(cabeza_p, i, CA, .0050, 2500, 1.6); g = np.abs(_val(tajo_p, V)); um, an, lb = .0110, .008, .0100
        else: V, N, T = malla_sdf(fn, CA, .0032, 17000, L=1.6); g = np.abs(_val(rota_tajo, V)); um, an, lb = .0045, .006, .0085
        s = _val(ovalo, V); p = Pieza(n, V, N, T, MARMOL, uv=V[:, [0, 2]], calor=np.exp(-g / lb), hueso=n); de = np.clip((-s - um) / an, 0, 1); p.var = np.where(de > .02, .5 + .5 * de, .45 * _mancha(V, ORO_H)); L.append(p)
    V, N, T = malla_sdf(vacio_cabeza, ((-.125, -.150, 1.63 + ALZA), (.125, .145, 2.00 + ALZA)), .0070 if li else .0050, 900 if li else 5000); L.append(Pieza('vacio_cabeza', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.exp(-np.maximum(np.abs(_val(_tajo, V)) - (.014 if li else 0), 0) / .03), hueso='tajo'))
    V, N, T = malla_sdf(filo_p if li else filo, ((-.40, -.12, 1.62 + ALZA), (.34, .07, 1.98 + ALZA)), .0030 if li else .0028, 1100 if li else 9000, L=1.8); L.append(Pieza('filo', V, normales_malla(V, T), T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .55), hueso='tajo', var=np.ones(len(V))))
    V, N, T = malla_sdf(puntas_p if li else puntas, ((-.45, -.08, 1.62 + ALZA), (.36, .02, 1.98 + ALZA)), .0028 if li else .0024, 600 if li else 5000, L=1.8); L.append(Pieza('filo_oro', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.zeros(len(V)), hueso='tajo')); return L
# ------------------------------------------------------------------ la boca del costado (en su marco: mira a -y): un ojal de oro parado, con el labio grueso, y los colmillos torcidos de dos filas, arriba y abajo
@njit(fastmath=True)
def _martillo(x, y, z, k, o, h, l):   # oro a golpes: facetas
    e, q, u, v, w = placa(x, y, z, k, o); a = q * 44.0; return h * (q - .5) + l * (u * math.cos(a) + v * math.sin(a) + w * math.cos(a * 1.7 + 1)) - h * .5 * suave(.0016, .0, e)
@njit(fastmath=True)
def labio0(x, y, z):
    zz = z + .004; pu = abs(zz) / .182; W = .0950 * max(0.0, 1 - pu ** 2.0) ** .78; ro = ruido(x * 13, 1.5, z * 13, 8); bo = (abs(x) - W - .0045 * ro) * .75; fu = max(bo, (abs(zz) - .182) * .8)   # el ojal, en punta arriba y abajo
    rx, rz = .0665, .1015; r = math.sqrt((x / rx) ** 2 + (z / rz) ** 2); an = math.atan2(x, z); t = (r - 1) * .080; ab = suave(.0, -.045, fu)
    cap = ab * (.013 + .017 * suave(.35, 1.0, abs(math.cos(an))) * (1.0 if z > 0 else .80)); y0 = .010 - cap          # cuánto sale: la capucha de arriba y el mentón de abajo, abombados y lisos
    piel = max(fu, abs(y - y0 - .0016 * ruido(x * 26, 2.2, z * 26, 3)) - .0080); g = .0108 + .0022 * math.sin(an * 3 + 1) + .0012 * math.sin(an * 7 + 2); rodete = math.sqrt((t * .90) ** 2 + (y + .0135 + .010 * abs(math.cos(an))) ** 2) - g          # el labio: un rodete desparejo alrededor del hueco
    d = une(piel, rodete, .016); return quita(d, huevo(x, y, z, 0, .0, 0, .0585, .12, .0925), .007)
@njit(fastmath=True)
def labio(x, y, z): return labio0(x, y, z) - _martillo(x, y, z, 7.0, .2, .0014, .030)
@njit(fastmath=True)
def garganta(x, y, z):
    d = huevo(x, y, z, 0, .012, 0, .0880, .130, .1220); ho = y + .02; an = .0055 * abs(math.sin(ho * 80 + 1.4 * ruido(x * 16, y * 16, z * 16, 4))) ** .6; d = max(d, -(huevo(x, y, z, 0, .004, 0, .0770, .122, .1110) + an)); return max(d, -(y - .000))
@njit(fastmath=True)
def lengua(x, y, z): d = hueso(x, y, z, 0, .080, -.070, .002, .024, -.060, .030, .026); d = une(d, hueso(x, y, z, .002, .024, -.060, .008, .004, -.052, .024, .015), .014); d = quita(d, hueso(x, y, z, 0, .06, -.034, .006, -.01, -.034, .004, .003), .010); return d + .0035 * ruido(x * 70, y * 70, z * 70, 5)
COL_P = {0: (.030, .0100), 1: (.062, .0116), 12: (.055, .0112), 2: (.012, .0080), 11: (.013, .0080), 6: (.033, .0102), 7: (.027, .0098)}
def _colmillo(i, q, gr=1.0):
    """Un diente en su hueso. Los de arriba y los de abajo son colmillos (de distinto largo, torcidos); los de los lados, apenas raigones."""
    a, fila = q['a'], q['fila']; ca = math.cos(a); R_ = np.random.default_rng(50 + i * 3); arriba = ca > 0; fz = abs(ca); d0 = np.array([q['d'][0], 0.0, q['d'][1]]); d = d0 * .50 + np.array([0, 0, -1.0 if arriba else 1.0]) * .70 * fz ** .4; d /= np.linalg.norm(d)
    if fila == 0: lar = {0: .046, 1: .054, 12: .049, 2: .078, 11: .070, 3: .004, 10: .004, 4: .006, 9: .005, 5: .064, 8: .056, 6: .043, 7: .049}[i]; an = {0: .0116, 1: .0110, 12: .0114, 2: .0128, 11: .0122, 5: .0112, 8: .0108}.get(i, .0098 if fz > .4 else .0062)
    else: lar = {13: .036, 21: .040, 14: .040, 20: .034, 15: .004, 19: .004, 16: .034, 18: .040, 17: .046}[i]; an = .0088
    if gr > 1: lar, an = COL_P[i]
    lar *= R_.uniform(.94, 1.06); la = np.cross(d, [0, 1.0, 0]); la /= np.linalg.norm(la); fr = np.cross(la, d); fr = fr if fr[1] < 0 else -fr; tor = R_.uniform(-.16, .16); m, n = 10, 11; V = []
    for k in range(n + 1):
        u = k / n; r = an * (1 - u ** 1.32) ** .84 * (.86 + .30 * math.sin(min(1, u * 2.2) * 1.9)); c = d * lar * u - d0 * .013 * (1 - u) ** 2 + fr * (.010 * math.sin(u * 2.4) - .008 * u) + la * tor * lar * u * u
        for j in range(m): e = j / m * 2 * math.pi + .3; f_ = 1 + .10 * math.cos(e * 5 + 1) * (1 - u); V.append(c + la * r * f_ * math.cos(e) + fr * r * 1.05 * f_ * math.sin(e))
    V.append(d * lar + fr * (.010 * math.sin(2.4) - .008) + la * tor * lar); T = []
    for k in range(n):
        for j in range(m): a_, b_ = k * m + j, k * m + (j + 1) % m; T += [(a_, b_, b_ + m), (a_, b_ + m, a_ + m)]
    V = np.array(V); T = np.array(T); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (c * (V[T].mean(1) - V.mean(0))).sum() > 0 else T[:, ::-1]; T = T[np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) > 1e-12]; h = np.clip((V @ d) / lar, 0, 1)
    p = Pieza(f'diente_{i}', V, normales_malla(V, T), T, DIENTE, uv=V[:, [0, 2]], calor=h, hueso=f'diente_{i}'); p.ao = np.clip(.30 + 1.1 * h, 0, 1); p.fijo_ao = True; return p
def boca():
    L = []; C = ((-.110, -.075, -.196), (.110, .156, .196))
    for n, fn, m, h, k in (('labio', labio, ORO, .0026, 13000), ('garganta', garganta, GARGANTA, .0042, 4500), ('lengua', lengua, GARGANTA, .0030, 2600)): V, N, T = malla_sdf(fn, C, h, k, L=1.5); L.append(Pieza(n, V, N, T, m, uv=V[:, [0, 2]], calor=np.zeros(len(V)) if n == 'labio' else np.clip((V[:, 1] + .01) / .13, 0, 1), hueso='labio', var=np.full(len(V), 1.0 if n == 'lengua' else .20 if n == 'labio' else 0.0)))
    return L + [_colmillo(i, q) for i, q in enumerate(M0['boca']['dientes'])]
# ------------------------------------------------------------------ la corona rota: un aro grueso de oro martillado y maltratado, partido en cuatro, con espinas como llamas y tiras arrancadas (de pie, de cara a -y)
ARCOS = [(-2.86, -1.42), (-1.24, .13), (.50, 1.66), (1.86, 2.94)]; RAD = .336
def _polar(t, r, y=0.0): return np.array([math.sin(t) * r, y, math.cos(t) * r])
def _ganchos(i):
    """Espinas y tiras de cada arco: tramos (a, b, grueso en a y en b)."""
    a0, a1 = ARCOS[i]; R_ = np.random.default_rng(31 + i * 7); E = []; n = 5 if i < 3 else 4
    for k in range(n):
        t = a0 + (a1 - a0) * (.06 + .88 * (k + R_.uniform(-.28, .28)) / max(1, n - 1)); fuera = R_.uniform() < .62; s_ = 1 if fuera else -1; la = R_.uniform(.040, .070) if R_.uniform() < .50 else R_.uniform(.080, .120); la *= 1 if fuera else .72; de = R_.choice([-1, 1]) * R_.uniform(.35, 1.1) * la; b = _polar(t, RAD + s_ * .012, R_.uniform(-.006, .006)); tg = np.array([math.cos(t), 0, -math.sin(t)]); ra = _polar(t, 1.0); y = np.array([0, 1.0, 0]) * R_.uniform(-.022, .022); m1 = b + ra * s_ * la * .45 + tg * de * .18 + y * .4; m2 = b + ra * s_ * la * .80 + tg * de * .62 + y; pf = b + ra * s_ * la + tg * de * 1.15 + y * 1.2; g = .0085 + .034 * la
        E += [(*b, *m1, g, g * .62), (*m1, *m2, g * .62, g * .34), (*m2, *pf, g * .34, .0008)]
        if R_.uniform() < .35: q = m1 + ra * s_ * la * .20 - tg * de * .55; E.append((*m1, *q, g * .5, .001))
    for t, sg in ((a0, -1), (a1, 1)):           # las puntas, desgarradas en astillas
        for k in range(3): b = _polar(t - sg * .05, RAD + (k - 1) * .011); tg = np.array([math.cos(t), 0, -math.sin(t)]) * sg; E.append((*b, *(b + tg * R_.uniform(.055, .115) + _polar(t, 1.0) * ((k - 1) * .016 + R_.uniform(-.012, .012)) + np.array([0, R_.uniform(-.008, .008), 0])), .0115, .0010))
    return np.array(E)
def arco(i, liso=False):
    a0, a1 = ARCOS[i]; am = (a0 + a1) / 2; m = (a1 - a0) / 2; E = _ganchos(i)
    if liso: E = E.copy(); E[:, 6:] = E[:, 6:] * 1.45 + .0016
    li = 1.0 if liso else 0.0
    @njit(fastmath=True)
    def c(x, y, z):
        t = math.atan2(x, z); dt = t - am
        while dt > math.pi: dt -= 2 * math.pi
        while dt < -math.pi: dt += 2 * math.pi
        t = am + dt; r = math.sqrt(x * x + z * z); fue = (abs(dt) - m) * RAD; pa = t * 7.6 + .7 * math.sin(t * 4.1 + i) + .3 * math.sin(t * 11); n = math.floor(pa); ju = abs(pa - n - .5); h1, h2 = math.sin(n * 91.7 + i * 3) , math.sin(n * 47.3 + i)          # se armó de planchas: cada una quedó a su altura y a su ladeo
        an = .0235 * (1 - .40 * suave(-.070, .0, fue)) * (1 + .12 * h1); ho = .0145 * (1 + .18 * h2); a, b = _gira2(r - RAD - .0026 * h2, y - .0024 * h1, .08 * h1 + .06 * math.sin(t * 5)); d = max(caja(a, b, 0.0, 0, 0, 0, an, ho, 1.0, .0030), fue)
        if li > 0: d = max(caja(a, b, 0.0, 0, 0, 0, an * 1.15, ho * 1.15, 1.0, .0080), fue) + .0050 * suave(.40, .50, ju)
        else: d = max(d, -(math.sqrt((a - an * .30) ** 2 + (abs(b) - ho - .0018) ** 2) - .0042)) + .0034 * suave(.455, .50, ju)      # una canal a lo largo y la junta de cada plancha
        k = 9.0
        for q in range(E.shape[0]): e = E[q]; k = min(k, hueso(x, y, z, e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7]))
        d = une(d, k, .010)
        if li > 0: return d
        X, Y, Z = corre(x, y, z); e1, q1, u, v, w = placa(X, Y, Z, 9.0, .37)
        if q1 < .13: d = max(d, .0045 * suave(.0, .004, e1) + (r - RAD) * (1 if math.sin(q1 * 300) > 0 else -1) - .0125 + .004 * (abs(r - RAD) > .025))      # mordiscos
        return d - _martillo(x, y, z, 9.0, .1, .0016, .055)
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
        q = Pieza(f'arco_{i}', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((RAD - .010 - rr) / .016, 0, 1) * (rr > RAD - .045) * .75 + .9 * np.clip((ju - .43) / .07, 0, 1) * (np.abs(rr - RAD) < .030), hueso=f'arco_{i}'); q.var = np.ones(len(V))   # (`var` 1 le avisa a la materia que es la corona: el canto de adentro y las junturas arden)
        L.append(une_piezas([q, *_sueltos(i)], f'arco_{i}', f'arco_{i}'))
    return L + giran()
def _sueltos(i):   # los pedazos que se le soltaron y lo siguen
    R_ = np.random.default_rng(400 + i); S = []
    for t, sg in ((ARCOS[i][0], -1), (ARCOS[i][1], 1)):      # los pedazos que se le soltaron y lo siguen
        for k in range(3): c = _polar(t + sg * (.115 + .085 * k + R_.uniform(-.02, .02)), RAD + R_.uniform(-.026, .026), R_.uniform(-.014, .014)); w = _trozo(c, (.017, .012, .008)[k] * R_.uniform(.85, 1.2), 500 + i * 10 + k + (5 if sg > 0 else 0)); w.var = np.ones(len(w.V)); S.append(w)
    return S
def giran():
    L = []
    for i in range(2):   # y las esquirlas chicas que le dan la vuelta al revés
        R_ = np.random.default_rng(610 + i); S = []
        for k in range(11): t = (k + R_.uniform(-.3, .3)) / 11 * 2 * math.pi + i * .3; w = _trozo(_polar(t, R_.uniform(.268, .300) if i else R_.uniform(.385, .425), R_.uniform(-.03, .03)), R_.uniform(.0055, .0125), 640 + i * 20 + k); w.var = np.full(len(w.V), 1.0); w.calor = (w.caras > .8) * .9; S.append(w)
        L.append(une_piezas(S, f'aro_{i}', f'aro_{i}'))
    return L
# ------------------------------------------------------------------ las manos: garras de oro (en su marco: los dedos hacia +z, la palma mira a -y; el índice a su derecha, -x)
DE = M0['dedos']
@njit(fastmath=True)
def palma0(x, y, z):
    d = caja(x, y - .002, z, 0, 0, .044, .031, .0085, .036, .012); d = une(d, huevo(x, y, z, .0, .004, .070, .040, .0125, .022), .014); d = une(d, huevo(x, y, z, -.027, -.012, .024, .0185, .0170, .036), .012); d = une(d, huevo(x, y, z, .027, -.010, .026, .0145, .0145, .038), .012); d = une(d, hueso(x, y, z, 0, .001, .012, 0, .002, -.070, .0225, .0205), .020)
    d = une(d, huevo(x, y, z, .019, .009, -.022, .0100, .0095, .0125), .008); d = une(d, huevo(x, y, z, -.018, .006, -.024, .0105, .0095, .014), .008)                                   # los huesos de la muñeca
    for i in range(4):
        bx = (-.034, -.0118, .0112, .0328)[i]; bz = (.085, .088, .087, .083)[i]; d = une(d, bola(x, y, z, bx, .0055, bz, .0122), .006)                                                   # nudillos
        d = une(d, hueso(x, y, z, bx * .34, .0125, .000, bx, .0115, bz - .004, .0044, .0050), .0055)                                                                              # y su tendón hasta la muñeca
        if i < 3: q = (bx + (-.0118, .0112, .0328)[i]) / 2; d = quita(d, hueso(x, y, z, q * .62, .0175, .026, q, .0165, .082, .0030, .0052), .006); d = quita(d, bola(x, y, z, q, .000, .103, .0085), .006)
    d = quita(d, huevo(x, y, z, .002, -.022, .046, .016, .0085, .026), .010); d = quita(d, hueso(x, y, z, -.032, -.022, .056, .030, -.021, .050, .0016, .0016), .005); d = quita(d, hueso(x, y, z, -.020, -.028, .004, -.008, -.022, .060, .0018, .0016), .005)   # el hueco y las rayas
    e, q, u, v, w = placa(x, y, z, 13.0, .3); r = math.sqrt(x * x + y * y); d = max(d, -(z + .046 + .030 * (q - .5) + .010 * math.sin(math.atan2(y, x) * 5))); d = quita(d, hueso(x, y, z, 0, .002, -.040, 0, .002, -.12, .009, .016), .003)   # arrancada de la muñeca, hueca
    return d
@njit(fastmath=True)
def palma(x, y, z): return palma0(x, y, z) - _martillo(x, y, z, 21.0, .1, .0015, .075)
def falange(l, r0, r1, garra, sem, gol=1.0):
    @njit(fastmath=True)
    def c(x, y, z):
        d = hueso(x, y, z, 0, 0, 0, 0, 0, l, r0 * .94, r1 * .94); d = une(d, huevo(x, y, z, 0, .0022, -.001, r0 * 1.08, r0 * 1.04, r0 * .92), .010); d = une(d, huevo(x, y, z, 0, .0010, l, r1 * 1.02, r1 * .98, r1 * .90), .008); d = une(d, huevo(x, y, z, 0, -r0 * .34, l * .46, r0 * .96, r0 * .78, l * .36), .008)
        d = une(d, hueso(x, y, z, 0, r0 * .62, 0, 0, r1 * .55, l, .0032, .0026), .005); d = quita(d, hueso(x, y, z, -r0 * 1.5, -r0 * .98, r0 * .25, r0 * 1.5, -r0 * .98, r0 * .25, .0014, .0014), .003)      # el tendón del dorso y el pliegue de la coyuntura
        if garra:   # la uña: un gancho que nace en el dorso y se curva sobre la yema
            k = hueso(x, y, z, 0, r1 * .50, l * .42, 0, r1 * .36, l + .008, r1 * .74, r1 * .60); k = min(k, hueso(x, y, z, 0, r1 * .36, l + .008, 0, -.0020, l + .024, r1 * .60, r1 * .34)); k = min(k, hueso(x, y, z, 0, -.0020, l + .024, 0, -.0110, l + .038, r1 * .34, .0008)); d = une(d, k, .0030)
        return d - gol * _martillo(x, y, z + sem * .1, 24.0, .1, .0012, .070) if gol > 0 else d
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
# ------------------------------------------------------------------ el manto: también es piedra. Un alma de noche y nueve lajas gruesas alrededor, cada una con su dibujo (rumbo y alto), su despegue, sus aristas (dos caras planas que
# se encuentran) y sus puntas (cuñas macizas que rompen el contorno), y abajo, en vez de una punta, astillas largas
_PB = np.array([(1.10, .185, .122, .0, .010), (1.02, .185, .123, .0, .010), (.94, .186, .128, .0, .008), (.84, .190, .132, .0, .006), (.74, .190, .132, -.002, .006), (.66, .178, .126, -.006, .008), (.58, .157, .112, -.012, .010), (.50, .130, .096, -.020, .012), (.42, .104, .078, -.028, .014), (.34, .079, .061, -.038, .014), (.26, .058, .046, -.048, .014), (.18, .041, .034, -.058, .013), (.10, .028, .024, -.066, .012), (.02, .017, .015, -.074, .011), (-.06, .008, .008, -.080, .010), (-.52, .004, .004, -.086, .010)])
_pz = np.linspace(-.52, 1.12, 329); PAL = np.stack([PchipInterpolator(_PB[::-1, 0], _PB[::-1, k])(np.clip(_pz, -.52, 1.10)) for k in range(1, 5)], 1)
@njit(fastmath=True)
def _pl(z): t = min(327.999, max(0.0, (z + .52) * 200)); i = int(t); t -= i; return PAL[i, 0] * (1 - t) + PAL[i + 1, 0] * t, PAL[i, 1] * (1 - t) + PAL[i + 1, 1] * t, PAL[i, 2] * (1 - t) + PAL[i + 1, 2] * t, PAL[i, 3] * (1 - t) + PAL[i + 1, 3] * t
def _banda(C, w): return [(a, z + w0 * .40) for (a, z), w0 in zip(C, w)] + [(a, z - w0 * .60) for (a, z), w0 in list(zip(C, w))[::-1]]
_FA = [(-2.55, .690), (-2.05, .742), (-1.55, .782), (-1.12, .812), (-.63, .862), (-.22, .905), (.25, .958), (.62, 1.000), (1.05, 1.030), (1.50, 1.040)]
_B2 = [(-1.12, .640), (-.80, .705), (-.52, .762), (-.25, .815), (.10, .884), (.45, .945), (.80, .978), (1.12, .990)]
LAJA = [  # P: contorno (rumbo, alto) · o: despegue, t: grueso · g: cuánto se abre por radián y por metro · ar: aristas (de, a, alto, ancho de cada cara) · pu: puntas (rumbo, alto, cuánto, radio) · li: la línea de una banda
    dict(P=_banda(_FA, (.040, .100, .128, .128, .120, .112, .104, .096, .085, .050)), o=.026, t=.044, g=(0, 0), li=(_FA, .036, .030, .100), ar=[], pu=[(-2.02, .745, .060, .12)]),                    # la banda que cruza
    dict(P=[(-2.5, .985), (-1.95, 1.030), (-1.40, 1.012), (-1.00, .968), (-.90, .915), (-1.20, .862), (-1.75, .842), (-2.4, .830)], o=.018, t=.050, g=(0, .06), ar=[(-1.72, .962, -.95, .930, .030, .060, .070)], pu=[(-1.70, .960, .112, .125)]),   # la cadera izquierda, con su punta
    dict(P=_banda(_B2, (.030, .066, .074, .072, .068, .064, .058, .036)), o=.016, t=.040, g=(0, 0), li=(_B2, .026, .018, .054), ar=[], pu=[]),                                                          # la segunda banda (solo de cerca)
    dict(P=[(-2.05, .715), (-1.50, .762), (-1.00, .775), (-.40, .800), (.12, .806), (.13, .765), (-.10, .690), (-.42, .565), (-.82, .435), (-1.18, .318), (-1.40, .375), (-1.64, .455), (-1.88, .530), (-2.14, .610)], o=.014, t=.046, g=(0, -.20), ar=[(.05, .780, -1.16, .330, .030, .110, .070), (-1.60, .745, -1.55, .440, .016, .050, .060)], pu=[(-2.02, .628, .065, .095)]),    # el panel de la izquierda, que se abre abajo
    dict(P=[(.20, .836), (.45, .905), (.80, .950), (1.25, .990), (1.85, .995), (2.00, .885), (1.66, .800), (1.52, .715), (1.12, .660), (.76, .708), (.42, .776)], o=.010, t=.046, g=(0, -.05), ar=[(.40, .820, 1.50, .960, .026, .055, .065), (.60, .720, 1.55, .815, .024, .060, .045)], pu=[(1.50, .958, .070, .090), (1.56, .806, .105, .110)]),    # la de la derecha, con dos puntas
    dict(P=[(.40, .744), (.20, .684), (-.06, .560), (-.40, .428), (-.72, .290), (-.62, .200), (-.15, .232), (.32, .325), (.74, .425), (1.02, .515), (.98, .605), (.70, .685)], o=.004, t=.046, g=(.010, -.17), ar=[(.66, .690, -.62, .225, .030, .050, .085)], pu=[]),                                                                                       # el panel del medio, que baja al sesgo como la raja
    dict(P=[(1.06, .640), (1.50, .700), (1.96, .690), (2.00, .570), (1.72, .450), (1.38, .405), (1.14, .500)], o=.012, t=.042, g=(0, -.18), ar=[(1.15, .640, 1.45, .420, .020, .050, .060)], pu=[(1.62, .600, .090, .105)]),                                                                                                                         # la chica de la derecha
    dict(P=[(1.72, 1.010), (2.5, 1.030), (3.4, 1.010), (4.0, .985), (4.15, .870), (3.5, .770), (2.7, .730), (2.0, .790)], o=.022, t=.048, g=(0, 0), ar=[(1.9, .82, 3.9, .96, .028, .07, .08)], pu=[]),          # y las dos de la espalda
    dict(P=[(2.05, .750), (2.4, .735), (3.1, .755), (3.9, .820), (4.20, .740), (4.10, .600), (3.75, .450), (3.2, .350), (2.6, .420), (2.15, .550)], o=.008, t=.044, g=(0, -.18), ar=[(2.5, .74, 3.1, .38, .024, .07, .08), (3.8, .78, 3.5, .45, .020, .06, .06)], pu=[])]
NL = len(LAJA); _np = max(len(q['P']) for q in LAJA); LP = np.zeros((NL, _np, 2)); LN = np.array([len(q['P']) for q in LAJA]); LC = np.zeros((NL, 8)); LT = np.zeros((NL, 3, 4)); LT[:, :, 3] = 1.0; LA = np.zeros((NL, 3, 7)); LS = np.zeros((NL, 10, 2)); LM = np.zeros((NL, 4))
for _i, q in enumerate(LAJA):
    P = np.array(q['P'], float); ac = (P[:, 0].min() + P[:, 0].max()) / 2; LP[_i, :len(P)] = P - [ac, 0]; zc = (P[:, 1].min() + P[:, 1].max()) / 2; LC[_i] = (ac, zc, q['o'], q['t'], q['g'][0], q['g'][1], 0, 0)
    for _k, u in enumerate(q['pu']): LT[_i, _k] = (u[0] - ac, u[1], u[2], u[3])
    for _k, u in enumerate(q['ar']): LA[_i, _k] = (u[0] - ac, u[1], u[2] - ac, u[3], u[4], u[5], u[6])
    if 'li' in q: L_ = np.array(q['li'][0], float) - [ac, 0]; LS[_i, :len(L_)] = L_; LM[_i] = (len(L_), *q['li'][1:])
@njit(fastmath=True)
def _borde(da, z, R, i):   # cuánto falta para salir del dibujo de la laja i (positivo adentro), en metros
    n = LN[i]; d = 1e9; ad = False; j = n - 1; s = da * R
    for k in range(n):
        ax, ay, bx, by = LP[i, k, 0] * R, LP[i, k, 1], LP[i, j, 0] * R, LP[i, j, 1]; ex, ey, wx, wy = bx - ax, by - ay, s - ax, z - ay; t = min(1.0, max(0.0, (wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12))); qx, qy = wx - ex * t, wy - ey * t; d = min(d, qx * qx + qy * qy)
        if (ay > z) != (by > z) and s < (bx - ax) * (z - ay) / (by - ay) + ax: ad = not ad
        j = k
    d = math.sqrt(d); return d if ad else -d
@njit(fastmath=True)
def _raya(s, z, ax, ay, bx, by):   # distancia a un tramo, y de qué lado (arriba +)
    ex, ey, wx, wy = bx - ax, by - ay, s - ax, z - ay; t = min(1.0, max(0.0, (wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12))); qx, qy = wx - ex * t, wy - ey * t; return math.sqrt(qx * qx + qy * qy), (1.0 if ex * wy - ey * wx > 0 else -1.0) * (1.0 if ex > 0 else -1.0)
@njit(fastmath=True)
def _cono(x, y, z): A, B, cx, cy = _pl(z); X, Y = x - cx, y - cy; r = math.sqrt((X / A) ** 2 + (Y / B) ** 2) + 1e-9; R = math.sqrt(X * X + Y * Y) / r + 1e-6; return math.atan2(X / A, -Y / B), R, (r - 1) * R
@njit(fastmath=True)
def _alza(da, z, R2, i):   # cuánto sale la cara de afuera de una laja: su despegue, sus aristas y sus puntas
    c = LC[i]; o = c[4] * da + c[5] * (z - c[1]); h = 0.0; s = da * R2
    for k in range(3):
        if LA[i, k, 4] > 0: d, l = _raya(s, z, LA[i, k, 0] * R2, LA[i, k, 1], LA[i, k, 2] * R2, LA[i, k, 3]); h = max(h, LA[i, k, 4] * (1 - d / (LA[i, k, 5] if l > 0 else LA[i, k, 6])))
        if LT[i, k, 2] > 0: u, v = s - LT[i, k, 0] * R2, z - LT[i, k, 1]; h = max(h, LT[i, k, 2] * (1 - math.sqrt(u * u + v * v) / LT[i, k, 3]))
    if LM[i, 0] > 0:
        m = 9.0; lado = 1.0
        for k in range(int(LM[i, 0]) - 1):
            d, l = _raya(s, z, LS[i, k, 0] * R2, LS[i, k, 1], LS[i, k + 1, 0] * R2, LS[i, k + 1, 1])
            if d < m: m = d; lado = l
        h = max(h, LM[i, 1] * (1 - m / (LM[i, 2] if lado > 0 else LM[i, 3])))
    return o, h
@njit(fastmath=True)
def laja_(x, y, z, li, cara):
    """La laja i (su número va en la x, de a diez metros). Con cara=1, solo la distancia a su cara de afuera."""
    i = int(math.floor((x + 5) / 10)); x = x - 10 * i; a, R, ro = _cono(x, y, z); c = LC[i]; da = a - c[0]; da -= 6.2831853 * math.floor((da + 3.14159265) / 6.2831853); R2 = max(R, .030); b = _borde(da, z, R2, i)
    if b < -.10 and cara < 1: return max(-b - .03, abs(ro - c[2]) - .16)
    b += .009 * ruido(x * 17, y * 17, z * 17, 11 + i); o, h = _alza(da, z, R2, i); t = c[3] * .5; o += c[2]; fu = (ro - o - t - h) * .86
    if li < 1 and abs(fu) < .05: X, Y, Z = corre(x, y, z); e, q, u, v, w = placa(X, Y, Z, KF, OF); b += .003 * ruido(x * 40, y * 40, z * 40, 12 + i) + .0085 * (q - .5); fu -= labra(x, y, z, .9)
    if cara > 0: return fu
    return max(max(fu + .010 * suave(.014, .0, b), o - t - ro + (0.0 if li > 0 else .006 * ruido(x * 30, y * 30, z * 30, 31))), -b)
@njit(fastmath=True)
def laja_c(x, y, z): return laja_(x, y, z, 0.0, 0.0)
@njit(fastmath=True)
def laja_p(x, y, z): return laja_(x, y, z, 1.0, 0.0)
@njit(fastmath=True)
def cara_c(x, y, z): return laja_(x, y, z, 0.0, 1.0)
@njit(fastmath=True)
def cara_l(x, y, z): return laja_(x, y, z, 1.0, 1.0)
@njit(fastmath=True)
def alma_(x, y, z, o):
    """La noche del manto: el cristal que se ve arder entre laja y laja (o: cuánto se hunde. En la película casi al ras: hondo y apagado, las lajas se leían como dos piernas)."""
    if z > 1.05 or z < .0: return max(z - 1.03, .02 - z) + .02
    a, R, ro = _cono(x, y, z); e, q, u, v, w = placa(x, y, z, 7.0, .4); return max(max(ro + o - .014 * suave(.93, .99, z) - .020 * (q - .5) - .16 * (u * (q - .3) + w * (.6 - q)), z - 1.035), .16 - z)
@njit(fastmath=True)
def alma_c(x, y, z): return alma_(x, y, z, -.012)
@njit(fastmath=True)
def alma_p(x, y, z): return alma_(x, y, z, .016)
def _c3(a, z, o=0.0): A, B, cx, cy = _pl(z); X, Y = A * math.sin(a), -B * math.cos(a); r = math.hypot(X, Y); return np.array([cx + X * (1 + o / r), cy + Y * (1 + o / r), z])   # un lugar del manto: rumbo, alto y cuánto afuera
ORO_L = [(*_c3(a, z, o), *_c3(b, w, o), r, t) for a, z, b, w, o, r, t in [(-1.05, .965, -.95, .915, .05, .034, .040), (-.75, .860, -.35, .885, .07, .024, .030), (.20, .950, .80, 1.000, .07, .026, .036), (-.80, .705, -.30, .805, .06, .018, .022), (-.68, .660, -.92, .520, .05, .024, .032), (-1.10, .430, -1.25, .385, .05, .028, .024), (.55, .720, .95, .700, .05, .038, .034), (1.35, .930, 1.55, .960, .08, .040, .036), (1.50, .800, 1.62, .815, .08, .040, .032),
    (-.40, .660, -.62, .420, .04, .022, .028), (.70, .460, 1.10, .500, .04, .032, .032), (2.40, .800, 3.20, .780, .05, .040, .044), (3.40, .550, 3.00, .430, .04, .038, .038), (2.20, .950, 2.90, .990, .06, .044, .034), (-1.95, .735, -1.75, .755, .09, .030, .034), (-2.00, .620, -1.85, .650, .06, .034, .026)]]
def aristas(p, ang):
    """Parte las normales donde dos caras se encuentran en filo: así una laja se lee de caras planas y no como un almohadón."""
    V, T = p.V, p.T; fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ar = np.linalg.norm(fn, axis=1) + 1e-15; un = fn / ar[:, None]; n = len(V); orden = np.argsort(T.ravel(), kind='stable'); ini = np.searchsorted(T.ravel()[orden], np.arange(n + 1)); co = math.cos(math.radians(ang)); I, NN, TT = [], [], np.empty(T.size, np.int32)
    for v in range(n):
        q = orden[ini[v]:ini[v + 1]]; fa = q // 3
        if not len(fa): continue
        U = un[fa]; S = U @ U.T > co; g = np.full(len(fa), -1); k = 0
        for a in range(len(fa)):
            if g[a] >= 0: continue
            pila = [a]; g[a] = k
            while pila:
                b = pila.pop()
                for c in np.where(S[b] & (g < 0))[0]: g[c] = k; pila.append(c)
            k += 1
        for c in range(k): m = g == c; w = (U[m] * ar[fa[m], None]).sum(0); TT[q[m]] = len(I); I.append(v); NN.append(w / (np.linalg.norm(w) + 1e-15))
    I = np.array(I); q = Pieza(p.nombre, V[I], np.array(NN), TT.reshape(-1, 3), 0, p.uv[I], p.calor[I], p.hueso); q.mat = p.mat[I]; q.var = p.var[I]
    for k in ('suelta', 'poca', 'va'):
        if hasattr(p, k): setattr(q, k, getattr(p, k))
    return q
def _canto(V, de, l=.0085):   # qué tan cerca está cada punto de una cara rota
    from scipy.spatial import cKDTree; r = V[de > .4]; return np.exp(-cKDTree(r).query(V)[0] / l) if len(r) else np.zeros(len(V))
def _astilla(P1, P2, w, g, sem, mat, nom, lado=None):
    """Una astilla larga: arriba quebrada, abajo en punta, con una arista a lo largo (una cara a la luz y la otra a la sombra)."""
    from scipy.spatial import ConvexHull; R_ = np.random.default_rng(sem); P1, P2 = np.array(P1, float), np.array(P2, float); e = P2 - P1; l = np.linalg.norm(e); e /= l; c = (P1 + P2) / 2; fu = np.array([c[0] - lado[0], c[1] - lado[1], 0.0]); fu -= e * (fu @ e); fu /= np.linalg.norm(fu) + 1e-9; la = np.cross(e, fu); P = []
    for t, k in ((0, .52), (.06, .74), (.30, 1.0), (.62, .72), (.84, .36)):
        for s_ in (-1, 1): P.append(P1 + e * l * (t + R_.uniform(-.03, .03)) + la * s_ * w * .5 * k * R_.uniform(.82, 1.15) + fu * g * R_.uniform(-.18, .10))
        P.append(P1 + e * l * (t + R_.uniform(-.04, .04)) + fu * g * .62 * k * R_.uniform(.8, 1.2) + la * w * R_.uniform(-.16, .16)); P.append(P1 + e * l * t - fu * g * .42 * k + la * w * R_.uniform(-.2, .2))
    P.append(P2); P = np.array(P); H = ConvexHull(P); V, T, ro = [], [], []
    for s_ in H.simplices: a = P[s_]; n = np.cross(a[1] - a[0], a[2] - a[0]); a = a if n @ (a.mean(0) - P.mean(0)) > 0 else a[::-1]; n = n / (np.linalg.norm(n) + 1e-12); T.append((len(V), len(V) + 1, len(V) + 2)); V += list(a); ro += [abs(n @ e) > .72] * 3
    V, T, ro = np.array(V), np.array(T), np.array(ro); q = Pieza(nom, V, normales_malla(V, T), T, mat, uv=V[:, [0, 2]], calor=np.zeros(len(V)) if mat != VACIO else np.full(len(V), .8), hueso=nom); q.var = np.where(ro, 1.0, .0) if mat == MARMOL else np.zeros(len(V)); q.suelta = float(c[2]); q.poca = 1.0; return q
def _hojas():
    """En lo que acaba el manto: siete hojas largas alrededor del alma y otras ya sueltas, cada vez más chicas. (de, a, ancho, grueso, su azar, materia, el eje del manto ahí)"""
    L = []; R_ = np.random.default_rng(5); eje = lambda z: np.array([*_pl(z)[2:4], 0])
    for k, (a, z1, z2, w, o, g, m) in enumerate([(-1.25, .500, .110, .108, .014, .10, 0), (-.45, .430, -.060, .112, .006, -.05, 0), (.45, .480, .060, .110, .014, -.08, 0), (1.35, .580, .180, .116, .024, -.10, 0), (2.25, .520, .080, .120, .010, .08, 0), (3.15, .490, -.040, .116, .008, -.06, 0), (-2.10, .560, .150, .106, .022, .16, 0)]): L.append((_c3(a, z1, o + .010), _c3(a + g, z2, o + .024), w, .056, 800 + k, m, eje((z1 + z2) / 2)))
    for k, (a, z1, l, w, o, m) in enumerate([(-1.75, .350, .270, .066, .070, 0), (1.10, .310, .290, .070, .056, 0), (-.15, .090, .280, .064, .034, 0), (2.60, .170, .270, .064, .040, 0), (-1.10, .010, .220, .050, .034, 1), (.95, -.010, .240, .054, .042, 0), (3.70, .040, .220, .050, .046, 0), (-.40, -.180, .210, .046, .018, 0), (2.10, -.130, .180, .040, .036, 1), (-2.30, -.160, .150, .034, .040, 0), (1.00, -.200, .130, .030, .034, 0), (.85, .260, .200, .032, -.004, 2), (-.85, .200, .190, .030, -.004, 2)]): L.append((_c3(a, z1, o), _c3(a + R_.uniform(-.25, .25), z1 - l, o * 1.25 + .004), w, w * .62, 830 + k, m, eje(z1 - l / 2)))
    return L
HOJ = _hojas(); HO = np.zeros((len(HOJ), 15))
for _i, (P1, P2, w_, g_, se_, m_, ej_) in enumerate(HOJ): e_ = P2 - P1; l_ = np.linalg.norm(e_); e_ = e_ / l_; c_ = (P1 + P2) / 2; u_ = np.array([c_[0] - ej_[0], c_[1] - ej_[1], 0.0]); u_ = u_ - e_ * (u_ @ e_); u_ /= np.linalg.norm(u_) + 1e-9; HO[_i] = (*P1, *e_, *np.cross(e_, u_), *u_, l_, w_, g_)
@njit(fastmath=True)
def hoja_(x, y, z):   # la hoja i: dos caras que se encuentran en una arista corrida, el lomo de atrás, arriba quebrada y abajo en punta
    i = int(math.floor((x + 5) / 10)); x = x - 10 * i; h = HO[i]; a, b, c = x - h[0], y - h[1], z - h[2]; t = (a * h[3] + b * h[4] + c * h[5]) / h[12]; u = a * h[6] + b * h[7] + c * h[8]; v = a * h[9] + b * h[10] + c * h[11]; T = min(1.0, max(0.0, t)); k = (min(1.0, .60 + T * 1.6) if T < .25 else 1 - ((T - .25) / .75) ** 1.25); q = math.sin(i * 7.1) * .22 + .10 * math.sin(T * 5 + i); w = h[13] * .5 * k + 1e-4; g = h[14] * (.35 + .65 * k); f = u / w - q
    e, s_, o1, o2, o3 = placa(*corre(x, y, z), KF, OF); d = max((abs(u) - w) * .8, max(v - g * .60 * (1 - abs(f) / (1 + (q if f < 0 else -q))), -v - g * .34 * (1 - .6 * abs(u) / w)) * .80); d = d - labra(x, y, z, .22) + .0035 * ruido(x * 11, y * 11, z * 7, 3); return max(d, max(-t * h[12] + .030 * (s_ - .4), (t - 1) * h[12]))
def astillas(li=False):
    """Cada hoja va entera a su hueso, por su cuenta. En la pelea son cuñas de caras planas; en la película llevan sus placas."""
    L = []
    for i, (P1, P2, w, g, se, m, ej) in enumerate(HOJ):
        zc = float((P1[2] + P2[2]) / 2)
        if li or m == 2: L.append(_astilla(P1, P2, w, g, se, (MARMOL, ORO, VACIO)[m], f'pano_h{i}', ej)); continue
        c = (np.minimum(P1, P2) - .06, np.maximum(P1, P2) + .06); V, N, T = malla_i(hoja_, i, (tuple(c[0]), tuple(c[1])), .0040 if w > .06 else .0032, 2600 if w > .09 else 1100, 2.0); p = Pieza(f'pano_h{i}', V, N, T, (MARMOL, ORO)[m], uv=V[:, [0, 2]], hueso='pano'); t = ((V - P1) @ HO[i, 3:6]) / HO[i, 12]; de = np.clip((.03 - t) / .05, 0, 1) * np.clip(np.abs(N @ HO[i, 3:6]) * 2 - .8, 0, 1); f.curvatura(p); p.calor = np.maximum(_canto(V, de, .010), np.clip((p.curva - .66) / .20, 0, 1) * .55 * (np.sin(V[:, 2] * 31 + i) > -.2)); p.var = np.where(de > .1, .5 + .5 * de, 0) if m == 0 else np.zeros(len(V)); p.suelta = zc; p.poca = .30; L.append(p)
    return L
def manto(li=False):
    """Nueve lajas gruesas de mármol que se abren hacia los lados (la punta de la cadera izquierda, la banda que cruza, los dos paneles con su raja) y, abajo, astillas largas en vez de una punta. Cada una va entera a un hueso."""
    L = []; fn, fu, h, tr, um, an, lb = (laja_p, cara_l, .0062, 1150, .0090, .008, .0095) if li else (laja_c, cara_c, .0042, 8600, .0050, .006, .0085)
    for i in range(NL):
        if li and i == 2: continue      # (a tamaño de pelea la segunda banda se pega con la primera)
        z0, z1 = LP[i, :LN[i], 1].min() - .05, LP[i, :LN[i], 1].max() + .05; V, N, T = malla_i(fn, i, ((-.36, -.30, z0), (.36, .30, z1)), h, tr, 2.0); f_ = _vali(fu, i, V); de = np.clip((-f_ - um) / an, 0, 1); p = Pieza(f'pano_l{i}', V, N, T, MARMOL, uv=V[:, [0, 2]], hueso='pano'); p.calor = _canto(V, de, lb); p.var = np.where(de > .02, .5 + .5 * de, .45 * _mancha(V, ORO_L)); p.suelta = float(LC[i, 1]); p.va = 'cadera' if i in (0, 1, 2, 7) else None; L.append(aristas(p, 24 if li else 40))
    V, N, T = malla_sdf(alma_p if li else alma_c, ((-.27, -.24, .14), (.27, .24, 1.06)), .0085 if li else .0060, 2400 if li else 9000, L=2.0); p = Pieza('pano_vacio', V, normales_malla(V, T), T, VACIO, uv=V[:, [0, 2]], calor=np.ones(len(V)), hueso='pano'); L.append(p); return L + astillas(li) + cascos()
def cascos():
    R_ = np.random.default_rng(77); S = []
    for k in range(18):   # y el cascajo que flota alrededor
        z = .42 - .76 * (k / 17) ** .9 + R_.uniform(-.03, .03); an = R_.uniform(0, 6.283); c = _c3(an, z, R_.uniform(.055, .110) * (1 - .4 * k / 17)); r = R_.uniform(.008, .020) * (1 - .30 * k / 17); w = _trozo(c, r, 700 + k, MARMOL if R_.uniform() < .68 else ORO, f'pano_t{k}', .42); w.var = np.where(w.caras > .55, 1.0, 0.0) if w.mat[0] == MARMOL else np.zeros(len(w.V)); w.suelta = z; w.poca = 1.0; S.append(w)
    return S
# ------------------------------------------------------------------ la noche de adentro, hecha cristal: el corazón del tronco y lo que se asoma por las grietas de los brazos
@njit(fastmath=True)
def nucleo(x, y, z):
    X = abs(x); e, q, u, v, w = placa(x, y, z, 6.2, .4); e2, q2, u2, v2, w2 = placa(x, y, z, 13.0, .1); d = carne(x, y, z) + .031 - .018 * (q - .5) - .20 * (u * (q - .3) + w * (.6 - q) + v * (q - .5)) - .06 * (u2 * (q2 - .5) + w2 * (.4 - q2)); d = max(d, (X - SEAM[0]) * SEAN[0] + (y - SEAM[1]) * SEAN[1] + (z - SEAM[2]) * SEAN[2] - .018); return max(d, .020 - huevo(x, y, z, .066, -.036, 1.175, .104, .150, .146) * .7)
def noche():
    L = []; V, N, T = malla_sdf(nucleo, ((-.30, -.22, .86), (.30, .22, 1.66)), .0056, 16000, L=2.0); N = normales_malla(V, T); L.append(Pieza('nucleo', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .8), hueso='nucleo')); return L
def noche_brazos(tr=3200):
    L = []
    for sg, h in ((1, 'l'), (-1, 'r')):
        @njit(fastmath=True)
        def c(x, y, z):
            X = x * sg; u, v, w = cruzar(X, y, z, 0); e, q, a, b, g = placa(x, y, z, 7.5, .4); d = carne(X, y, z) + .021 - .012 * (q - .5) - .16 * (a * (q - .3) + g * (.6 - q)); return max(d, max(.385 - u, u - .690))
        m = ((.24, -.12, 1.08), (.60, .22, 1.58)); caja_ = m if sg > 0 else ((-m[1][0], m[0][1], m[0][2]), (-m[0][0], m[1][1], m[1][2])); V, N, T = malla_sdf(c, caja_, .0056, tr, L=2.0); N = normales_malla(V, T); p = Pieza(f'noche_{h}', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .75), hueso=f'brazo_{h}'); p.bind = sube(V * [sg, 1, 1]) * [sg, 1, 1]; p.Nb = ((N * [sg, 1, 1]) @ RH) * [sg, 1, 1]; L.append(p)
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
    fino.append(P[-1]); q = torno(fino, 48, 'copa', ORO, lambda a, z: (.030 * abs(math.sin(a * 6)) ** .6 * (.10 < z < .165) + .05 * abs(math.sin(a * 4)) * (.052 < z < .074) + .025 * math.sin(a * 12) * (z < .016))); san = torno([(0, 0), (.5, 0), (.8, 0), (1.0, 0)], 28, 'sangre', SANGRE); san.N[:] = (0, 0, 1); r_ = np.hypot(q.V[:, 0], q.V[:, 1]); de = ((q.N[:, 0] * q.V[:, 0] + q.N[:, 1] * q.V[:, 1]) < 0) & (q.V[:, 2] > .099); q.ao = np.where(de, np.clip(.18 + .82 * (q.V[:, 2] - .10) / .10, .12, 1), np.clip(.55 + .45 * np.minimum(1, r_ / .03), .55, 1)); q.fijo_ao = True; q.var = np.full(len(q.V), .30); return [q, san]
def esquirlas():
    L = []
    for i, r in enumerate(M0['esq']): w = _trozo((0, 0, 0), r * 1.10, 900 + i, MARMOL if i % 3 else ORO, f'e{i}', .27); w.var = np.where(w.caras > .55, 1.0, .30 * (w.caras < .18)) if i % 3 else np.zeros(len(w.V)); L.append(w)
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
# ------------------------------------------------------------------ para la pelea, otra escultura: a 150 puntos de alto las placas son grano. Los mismos volúmenes con la piel lisa y los tajos limpios
def p_noche(): V, N, T = malla_sdf(nucleo, ((-.30, -.22, .86), (.30, .22, 1.66)), .0080, 4200, L=2.0); return [Pieza('nucleo', V, normales_malla(V, T), T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .8), hueso='nucleo')]
def p_corona():
    L = []
    for i in range(4): V, N, T = malla_sdf(arco(i, True), ((-.50, -.050, -.50), (.50, .050, .50)), .0042, 1700, L=1.8); rr = np.hypot(V[:, 0], V[:, 2]); q = Pieza(f'arco_{i}', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((RAD - .010 - rr) / .016, 0, 1) * (rr > RAD - .045) * .75, hueso=f'arco_{i}', var=np.ones(len(V))); L.append(une_piezas([q, *_sueltos(i)], f'arco_{i}', f'arco_{i}'))
    return L + giran()
def p_boca():
    L = []; C = ((-.110, -.075, -.196), (.110, .156, .196))
    for n, fn, m, h, k in (('labio', labio0, ORO, .0044, 2200), ('garganta', garganta, GARGANTA, .0068, 900)): V, N, T = malla_sdf(fn, C, h, k, L=1.5); L.append(Pieza(n, V, N, T, m, uv=V[:, [0, 2]], calor=np.zeros(len(V)) if n == 'labio' else np.clip((V[:, 1] + .01) / .13, 0, 1), hueso='labio', var=np.full(len(V), .45 if n == 'labio' else 0.0)))
    return L + [_colmillo(i, q, 2.0) for i, q in enumerate(M0['boca']['dientes']) if i in COL_P]
def manos_p():
    B = []; V, N, T = malla_sdf(palma0, ((-.064, -.040, -.080), (.064, .040, .112)), .0034, 560, L=1.6); p = Pieza('palma', V, N, T, ORO, uv=V[:, [0, 2]], hueso='palma'); p.en = np.zeros(3); B.append(p)
    for i, q in enumerate(DE):
        k = 4 if q.get('pulgar') else i; b = v3(q['base']); r = [.0138, .0122, .0108] if k < 3 else [.0122, .0110, .0098] if k == 3 else [.0166, .0142, .0120]; z = 0.0
        for s_ in range(3): l = q['l'][s_]; V, N, T = malla_sdf(falange(l, r[s_], r[s_ + 1] if s_ < 2 else r[s_] * .84, s_ == 2, 0, 0.0), ((-.022, -.022, -.020), (.022, .022, l + .042)), .0028, 130, L=1.5); p = Pieza(f'd{k}_{s_}', V, N, T, ORO, uv=V[:, [0, 2]], hueso=f'd{k}_{s_}'); p.en = b + [0, 0, z] if k < 4 else b + np.array([-.62, -.25, .74]) * z; B.append(p); z += l
    for p in B: p.V = p.V + p.en
    ocluir(B, h=.0065, largo=.10)
    for p in B: p.V = p.V - p.en
    return [B] * 6
PEL = dict(p_cuerpo=lambda: cuerpo(True), p_cabeza=lambda: cabeza(True), p_pano=lambda: manto(True), p_noche=p_noche, p_corona=p_corona, p_boca=p_boca, p_mano=manos_p)
def partes(solo=None):
    """Todo, con su oclusión: el cuerpo en su postura de verdad (los brazos bajos), y recién después a la cruz en que lo guarda el esqueleto."""
    import pickle; R = {}
    for n, fn in dict(cuerpo=cuerpo, cabeza=cabeza, pano=manto, noche=noche, noche_brazos=noche_brazos, corona=corona, boca=boca, copa=copa, esquirlas=esquirlas, mano=mano, **PEL).items():   # (SOLO=boca,corona rehace esas y toma las demás de la vuelta anterior)
        ruta = f'{SAL}/parte_{n}.pkl'
        if 'SOLO' in os.environ and n not in os.environ['SOLO'].split(',') and os.path.exists(ruta): R[n] = pickle.load(open(ruta, 'rb'))
        else: R[n] = fn(); pickle.dump(R[n], open(ruta, 'wb'))
    PE = [R.pop(n) for n in PEL]; C, H, PA, NU, NB, K, B, W, G, X = R.values(); ocluir([*C, *H, *PA, *NU, *NB], h=.0095, largo=.45); en_cruz(C); en_cruz(NB)
    for q in (K, B, W, G): ocluir(q, h=.010, largo=.16)
    for p in PA: p.ao = .22 + .78 * p.ao      # (los pliegues del manto son hondos: que la sombra de adentro no se lo coma)
    for p in C: p.poca = .27
    for p in H: p.poca = .30 if p.nombre in ('craneo', 'cara') else .34
    for p in PA: p.poca = getattr(p, 'poca', .24)
    for p in [*NU, *NB]: p.poca = .30
    for p in [*K, *B, *W]: p.poca = .30 if len(p.T) > 900 else .6 if p.nombre.startswith('diente') else .9
    for p in G: p.poca = 1.0
    for q in X:
        for p in q: p.poca = .22 if p.nombre == 'palma' else .30
    cine = dict(cuerpo=[*C, *NB], cabeza=H, pano=PA, corona=K, boca=B, copa=W, esquirlas=G, mano=X, nucleo=NU); C, H, PA, NU, K, B, X = PE; NB = noche_brazos(900); W = copa(); G = esquirlas(); ocluir([*C, *H, *PA, *NU, *NB], h=.0110, largo=.40); en_cruz(C); en_cruz(NB)
    for q in (K, B, W, G): ocluir(q, h=.012, largo=.16)
    for p in PA: p.ao = .38 + .62 * p.ao
    W[0] = _alivia(W[0], .45)
    for q in (C, H, PA, NU, NB, K, B, W, G, *X):
        for p in q: p.poca = 1.0
    return cine, dict(cuerpo=[*C, *NB], cabeza=H, pano=PA, corona=K, boca=B, copa=W, esquirlas=G, mano=X, nucleo=NU)
def _alivia(p, k):
    import fast_simplification; from scipy.spatial import cKDTree; V, T = fast_simplification.simplify(p.V.astype(np.float32), p.T.astype(np.int32), 1 - k, agg=4); i = cKDTree(p.V).query(V)[1]; q = Pieza(p.nombre, V.astype(float), p.N[i], T.astype(np.int32), 0, p.uv[i], p.calor[i], p.hueso); q.mat = p.mat[i]; q.var = p.var[i]; q.ao = p.ao[i]; q.curva = p.curva[i]; return q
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
def exportar(ruta, que):
    """El cuerpo entero a un archivo: `que` son sus partes (las de la película o las de la pelea)."""
    P = que; C, H, P_, K, B, W, G, X, NU = (P[k] for k in ('cuerpo', 'cabeza', 'pano', 'corona', 'boca', 'copa', 'esquirlas', 'mano', 'nucleo'))
    orden, base = [], {}
    for m in ('cuerpo', 'boca', 'corona', 'copa', 'esquirlas'): base[m] = len(orden); orden += [(m, h) for h in HU[m]]
    for i in range(6): base[f'mano{i}'] = len(orden); orden += [(f'mano{i}', h) for h in HU['mano']]
    base['nucleo'] = len(orden); orden += [('nucleo', h) for h in ('pelvis', 'abdomen', 'pecho', 'cuello')]; ix = {q: i for i, q in enumerate(orden)}; L = []
    for p in [*C, *H]: L.append(pega(p, ix[('cuerpo', p.hueso)]))
    ip, n = ix[('cuerpo', 'pano_0')], M0['pano']['n']
    for p in P_:
        if getattr(p, 'va', None): L.append(pega(p, ix[('cuerpo', p.va)])); continue                       # (la banda y la cadera van con la cadera)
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
    ce['tajo'] = np.array([.004, -.12, 1.800 + ALZA]); viejo = lambda v: [round(float(v[0]), 4), round(float(v[2]), 4), round(float(-v[1]), 4)]
    meta = {k: M0[k] for k in ('esc', 'pano', 'boca', 'dedos', 'copa', 'esq', 'focos')}; meta['piv'] = {**M0['piv'], **PIV, **{k: [v[0], round(v[1] + ALZA, 5), v[2]] for k, v in M0['piv'].items() if k in ('cabeza', 'corona')}, 'tajo': [.004, round(1.800 + ALZA, 5), 0], 'nTajo': [.292, .956]}; meta['boca'] = {**M0['boca'], 'c': BOCA_C}; meta['huesos'] = {m: HU[m] for m in HU}; meta['cen'] = [viejo(ce[h]) for h in HU['cuerpo']]; meta['focos'] = {k: [[round(x, 3) for x in q] for q in v] for k, v in M0['focos'].items()}; R_ = np.random.default_rng(7); fo = []
    for p in C:   # por dónde se le escapa la noche: el canto de las grietas anchas
        w = np.where((p.calor > .80) & (p.var < .5))[0]
        if not len(w): continue
        w = w[R_.permutation(len(w))[:22]]; hb = HU['cuerpo'].index(p.hueso); fo += [[*viejo(p.V[i]), *viejo(p.N[i]), hb] for i in w]
    meta['focos']['cuerpo'] = [[round(float(x), 3) for x in q] for q in fo]
    ex.escribir(ruta, L, [dict(n=f'{m}.{h}', p=-1, a=[0, 0, 0]) for m, h in orden], dict(id='aunsaar', telas=[], base=base, aun=meta)); return L
def aparte(nom, hs, Q, poca=1.0, ruta=None):
    """Lo que tira o rueda, cada cosa en su archivo chico."""
    Q = [copia(p) for p in Q]
    for p in Q: pega(p, hs.index(p.hueso)); p.poca = poca
    ex.escribir(ruta or f'{MOV}/forja/aun_{nom}.fj', Q, [dict(n=h, p=-1, a=[0, 0, 0]) for h in hs], dict(id='aun_' + nom, telas=[]))
def sin_liviana(ruta):
    """Le saca la malla liviana a un archivo que solo se pinta entero (las películas): 1,5 MB menos."""
    import gzip, struct; D = gzip.decompress(open(ruta, 'rb').read()); n = struct.unpack('<I', D[:4])[0]; c = json.loads(D[4:4 + n]); fin = 4 + n + c['nv'] * 32 + c['ni'] * 4; assert len(D) == fin + c['ni2'] * 4; c['ni2'] = 0; J = json.dumps(c, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); Z = gzip.compress(struct.pack('<I', len(J)) + J + D[4 + n:fin], 9, mtime=0); open(ruta, 'wb').write(Z); print(f'{ruta}: {len(Z) / 1e6:.2f} MB sin la liviana')
if __name__ == '__main__':
    import time; t = time.time(); assert sys.argv[1:2] == ['exportar'], 'uso: aunsaar.py exportar'; pre = os.environ.get('PRE', ''); F_ = f'{MOV}/forja/'; ci, pe = partes(); exportar(F_ + f'{pre}aunsaar.fj', ci); sin_liviana(F_ + f'{pre}aunsaar.fj'); exportar(F_ + f'{pre}aun_pelea.fj', pe); sin_liviana(F_ + f'{pre}aun_pelea.fj')
    aparte('corona', HU['corona'], ci['corona'], ruta=F_ + f'{pre}aun_corona.fj'); sin_liviana(F_ + f'{pre}aun_corona.fj'); aparte('aro', HU['corona'], pe['corona'], ruta=F_ + f'{pre}aun_aro.fj'); sin_liviana(F_ + f'{pre}aun_aro.fj'); aparte('mano', HU['mano'], ci['mano'][1], .45, F_ + f'{pre}aun_mano.fj'); S = losa(); ocluir(S, h=.012, largo=.2); aparte('losa', HU['losa'], S, .5, F_ + f'{pre}aun_losa.fj'); print('LISTO', round(time.time() - t), 's')
