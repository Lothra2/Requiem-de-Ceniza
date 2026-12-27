"""La Madre Ciénaga (acto 3), como su retrato: una sapa enorme y triste, la cabeza ancha con dos ojos verdes que no se cierran del todo, la boca que cae en las puntas, el pelo de alga
empapado, los pechos vencidos, el vientre hinchado de huevos, los brazos largos con cuatro garras y el ruedo de raíces con el que se arrastra. Se esculpe con la boca entreabierta: así los
labios, el paladar y la lengua existen de verdad y la quijada la cierra o la abre."""
import sys, os, math, numpy as np
from numba import njit, prange
import forja as f
from forja import une, quita, cruza, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza, rot
DIR = '/tmp/w/forja/madre'
_v = lambda *a: np.array(a, float)
_u = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def _sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ------------------------------------------------------------------ medidas (metros, Z arriba, mira a -Y, su izquierda es +X)
CAB = _v(0, -0.190, 1.630)                                                            # el centro de la cabeza
OJO = (0.158, -0.158, 0.062); RO = 0.0600                                             # el globo, visto desde el centro de la cabeza
_a = math.radians(30); DOJO = _u(_v(math.sin(_a), -math.cos(_a), 0.05))               # hacia dónde mira en reposo
UOJO = _u(np.cross(DOJO, _v(0, 0, 1))); UOJO = UOJO if UOJO[0] > 0 else -UOJO; VOJO = np.cross(UOJO, DOJO); VOJO = VOJO if VOJO[2] > 0 else -VOJO
_DO, _UO, _VO = (tuple(float(q) for q in w) for w in (DOJO, UOJO, VOJO))
QUI = (0.045, -0.185); ABRE = math.radians(14)                                        # la bisagra de la quijada (y, z) y cuánto se esculpe abierta
_cA, _sA = math.cos(ABRE), math.sin(ABRE)
BA, BB, BY = 0.214, 0.246, -0.050                                                     # la herradura de la boca: medio ancho, medio largo y su centro

# ------------------------------------------------------------------ la cabeza
@njit(cache=True, fastmath=True)
def boca_z(fi):
    """La línea de la boca: alta al medio y vencida en las puntas."""
    s = abs(math.sin(fi * 0.5)) * 1.41421; return -0.1010 - 0.118 * s ** 1.75 + 0.0035 * math.cos(fi * 5.0) * suave(1.3, 0.4, abs(fi))
@njit(cache=True, fastmath=True)
def _herr(x, y): return math.sqrt((x / BA) ** 2 + ((y - BY) / BB) ** 2)
@njit(cache=True, fastmath=True)
def labio(x, y, z, zc, r, sale):
    """Un rollo de carne a lo largo de la herradura, que se pierde en la comisura."""
    q = (_herr(x, y) - 1.0) * 0.235 - sale; return math.sqrt(q * q + (z - zc) ** 2) - r
@njit(cache=True, fastmath=True)
def ojo_local(X, y, z):
    px, py, pz = X - OJO[0], y - OJO[1], z - OJO[2]
    return px * _UO[0] + py * _UO[1] + pz * _UO[2], px * _VO[0] + py * _VO[1] + pz * _VO[2], px * _DO[0] + py * _DO[1] + pz * _DO[2]
@njit(cache=True, fastmath=True)
def _angulo(x, y): return math.atan2(x / BA, -(y - BY) / BB)
@njit(cache=True, fastmath=True)
def arriba(x, y, z):
    X = abs(x); fi = _angulo(x, y); zm = boca_z(fi); fin = suave(1.95, 1.25, abs(fi))
    d = huevo(x, y, z, 0, 0.052, 0.052, 0.208, 0.200, 0.192)                                                     # cráneo
    h = max(0.0, z - zm); ro = 0.985 - 0.55 * h - 3.2 * h * h; m = (_herr(x, y) - ro) * 0.200; m = max(m, z - 0.075, (y - 0.06)); d = une(d, m, 0.100)       # el hocico: sube de la herradura y se cierra hacia los ojos
    d = une(d, huevo(x, y, z, 0, -0.196, -0.022, 0.108, 0.078, 0.052), 0.075)                                    # la nariz
    d = une(d, huevo(X, y, z, 0.143, -0.098, 0.060, 0.100, 0.098, 0.088), 0.060)                                 # la órbita
    d = une(d, hueso(X, y, z, 0.070, -0.185, 0.112, 0.180, -0.140, 0.132, 0.026, 0.034), 0.050)                  # el arco de la ceja
    d = une(d, huevo(x, y, z, 0, -0.085, 0.140, 0.135, 0.105, 0.095), 0.075)                                     # la frente, entre los dos
    d = une(d, huevo(X, y, z, 0.178, -0.052, -0.118, 0.046, 0.088, 0.052), 0.055)                                # el carrillo sobre la comisura
    d = une(d, labio(x, y, z, zm + 0.0140, 0.0140 * fin + 0.002, 0.0005 * fin - 0.012 * (1 - fin)), 0.036)        # labio de arriba
    return max(d, (zm - z) * 0.9)
@njit(cache=True, fastmath=True)
def abajo(x, y, z):
    """La quijada, en su lugar de boca cerrada."""
    fi = _angulo(x, y); zm = boca_z(fi); fin = suave(1.95, 1.25, abs(fi)); h = max(0.0, zm - z); ro = 0.985 - 0.10 * h - 7.0 * h * h; d = (_herr(x, y) - ro) * 0.195; d = max(d, (zm - 0.138 - z) * 0.9, y - 0.06)
    d = une(d, labio(x, y, z, zm - 0.0170, 0.0170 * fin + 0.002, -0.0025 * fin - 0.012 * (1 - fin)), 0.036); return max(d, (z - zm) * 0.9)
@njit(cache=True, fastmath=True)
def _cerrar(y, z): a, b = y - QUI[0], z - QUI[1]; return QUI[0] + a * _cA + b * _sA, QUI[1] - a * _sA + b * _cA
@njit(cache=True, fastmath=True)
def cueva(x, y, z):
    """El hueco de la boca (menos de 0 adentro), mitad en el paladar y mitad en la quijada."""
    c = 0.088 * (x / 0.18) ** 2; a = huevo(x, y, z + c, 0, -0.080, -0.112, 0.174, 0.190, 0.044); yy, zz = _cerrar(y, z); return une(a, huevo(x, yy, zz + c, 0, -0.088, -0.128, 0.164, 0.182, 0.028), 0.018)
@njit(cache=True, fastmath=True)
def buche_masa(x, y, z):
    """La papada y el buche vacío: cae de la quijada al pecho."""
    d = huevo(x, y, z, 0, 0.005, -0.280, 0.188, 0.190, 0.098); d = une(d, huevo(x, y, z, 0, 0.090, -0.385, 0.205, 0.185, 0.130), 0.090); return une(d, huevo(x, y, z, 0, -0.042, -0.325, 0.142, 0.138, 0.076), 0.060)
@njit(cache=True, fastmath=True)
def cabeza(x, y, z):
    X = abs(x); u = arriba(x, y, z); yy, zz = _cerrar(y, z); l = abajo(x, yy, zz); k = 0.004 + 0.050 * suave(-0.040, 0.030, y)
    d = une(u, l, k); d = quita(d, cueva(x, y, z), 0.010)
    d = une(d, huevo(X, y, z, 0.168, 0.052, -0.175, 0.056, 0.074, 0.110), 0.028)                                 # el músculo de la quijada: ahí termina la boca
    b = buche_masa(x, y, z); d = une(d, max(b, z + 0.215), 0.045)
    # el ojo: el párpado es un rollo grueso alrededor del globo, con sus arrugas en anillos
    a, v, w = ojo_local(X, y, z); g = math.sqrt(a * a + v * v + w * w); q = math.sqrt((a / 1.12) ** 2 + ((v + 0.004) / 0.98) ** 2)
    d = une(d, g - RO - 0.0150, 0.020); ro = math.sqrt((q - 0.0610) ** 2 + ((w - 0.0215) * 0.85) ** 2) - 0.0125; d = une(d, ro, 0.0100)
    ab = max(q - 0.0500 - 0.10 * max(0.0, w - 0.02), 0.004 - w); d = quita(d, ab, 0.0060); d = quita(d, g - RO - 0.0010, 0.0010)
    if w > -0.03:
        r = q + 0.006 * ruido(a * 14, v * 14, w * 14 + 3.0); en = suave(0.066, 0.078, r) * suave(0.150, 0.095, r) * suave(-0.03, 0.02, w); d += en * 0.0042 * math.sin(r * 415.0 + 1.8 * ruido(a * 9, v * 9, 1.0)) * (0.55 + 0.75 * abs(ruido(a * 11, v * 11, 5.0)))
    # nariz: dos ranuras con su borde
    nx, ny, nz = X - 0.0420, y + 0.2820, z + 0.0080; d = une(d, math.sqrt((nx * 0.9) ** 2 + ny * ny + (nz * 1.1) ** 2) - 0.0150, 0.0140); e1, e2 = giro(nx, nz, 0.75); d = quita(d, huevo(e1, ny, e2, 0, -0.0120, 0.0010, 0.0085, 0.0170, 0.0038), 0.0045)
    if y < 0.10:
        # los pliegues del lagrimal a la comisura y los que la rodean
        for i in range(4): s = i * 0.018; d = quita(d, hueso(X, y, z, 0.112 + s * 0.7, -0.236 + s * 0.6, -0.018 - s * 0.55, 0.220, -0.040 + s * 0.5, -0.118 - s * 1.05, 0.0005, 0.0022), 0.0100 - 0.0010 * i)
        for i in range(3): s = i * 0.017; d = quita(d, hueso(X, y, z, 0.222 - s * 0.2, -0.004 + s, -0.165, 0.206 - s * 0.6, 0.000 + s, -0.265 - s * 0.6, 0.0018, 0.0006), 0.0090)
    # labios: arrugas a lo alto
    fi = _angulo(x, y); zm = boca_z(fi); la = suave(0.034, 0.010, abs(z - zm - 0.016)) + suave(0.040, 0.012, abs(zz - boca_z(_angulo(x, yy)) + 0.020)); an = fi + 0.02 * ruido(x * 20, y * 20, z * 20)
    if la > 0 and y < 0.03 and _herr(x, y) > 0.9: d += min(la, 1.0) * (0.0026 * math.sin(an * 47.0 + 7.0 * ruido(x * 7, y * 7, z * 4)) * suave(0.05, 0.5, abs(ruido(x * 12, y * 12, z * 9))) + 0.0020 * ruido(x * 34, y * 34, z * 11) + 0.0030 * ruido(x * 13 + 5, y * 13, z * 8))
    # la papada: pliegues a lo ancho que se juntan y se pierden
    pa = suave(-0.215, -0.270, z) * suave(0.16, 0.02, y); d += pa * 0.0042 * math.sin(z * 120.0 + 5.5 * ruido(x * 4.5, y * 4.5, z * 6.0) + 12.0 * X * X) * suave(0.05, 0.42, abs(ruido(x * 6, y * 6, z * 8 + 4)))
    return d + piel_fina(x, y, z + 1.7, 1.0 - 0.7 * min(1.0, la))
@njit(cache=True, fastmath=True)
def piel_fina(x, y, z, k):
    """La piel de sapa: empedrada, con verrugas de varios tamaños."""
    a, b, q = celdas(x * 26.0 + 0.4 * ruido(x * 11, y * 11, z * 11), y * 26.0, z * 26.0, 4); d = -k * 0.0042 * suave(0.46, 0.14, a) * suave(0.70, 0.84, q) * (0.4 + 0.9 * q)
    a, b, q = celdas(x * 58.0 + 0.5 * ruido(x * 23, y * 23, z * 23), y * 58.0, z * 58.0, 9); d -= k * 0.0012 * suave(0.0, 0.30, b - a) * (0.6 + 0.6 * q)
    return d + k * 0.0010 * fbm(x * 21, y * 21, z * 21, 3)
@njit(cache=True, fastmath=True)
def globo(x, y, z): a, v, w = ojo_local(abs(x), y, z); return math.sqrt(a * a + v * v + w * w) - RO

# ------------------------------------------------------------------ el cuerpo (en el mundo, metros)
HOM, COD, MUN = _v(0.430, 0.100, 1.335), _v(0.690, 0.215, 0.950), _v(0.640, -0.135, 0.545)   # hombro, codo y muñeca de su izquierda (la otra, espejo)
VIE, RV = _v(0, -0.135, 0.715), _v(0.460, 0.475, 0.430)                               # el vientre
_ho, _co, _mu, _vi, _rv = (tuple(float(q) for q in w) for w in (HOM, COD, MUN, VIE, RV))
@njit(cache=True, fastmath=True)
def carnes(x, y, z):
    """Las masas grandes, sin detalle: el lomo encorvado, el pecho vencido, el vientre."""
    X = abs(x); v = huevo(x, y, z, 0, _vi[1], _vi[2], _rv[0], _rv[1], _rv[2])
    d = huevo(x, y, z, 0, 0.170, 0.600, 0.400, 0.330, 0.400); d = une(d, huevo(x, y, z, 0, 0.215, 1.020, 0.385, 0.290, 0.360), 0.14); d = une(d, huevo(x, y, z, 0, 0.040, 1.200, 0.365, 0.262, 0.235), 0.10); d = une(d, huevo(X, y, z, 0.200, 0.020, 1.400, 0.170, 0.170, 0.120), 0.08)
    d = une(d, huevo(x, y, z, 0, 0.175, 1.390, 0.400, 0.265, 0.225), 0.10); d = une(d, huevo(x, y, z, 0, 0.130, 1.520, 0.255, 0.215, 0.150), 0.09); d = une(d, hueso(X, y, z, 0.120, 0.105, 1.500, 0.380, 0.115, 1.395, 0.150, 0.130), 0.09); d = une(d, hueso(x, y, z, 0, 0.090, 1.380, 0, -0.090, 1.520, 0.235, 0.205), 0.08)
    d = une(d, v, 0.055)                                                                                         # el vientre se apoya y hace pliegue
    px, pz = giro(X - 0.212, z - 1.095, 0.26); d = une(d, huevo(px, y, pz, 0, -0.160, 0, 0.212, 0.165, 0.140), 0.016 + 0.120 * suave(1.090, 1.230, z))                      # el pecho, vencido sobre el vientre
    d = une(d, huevo(X, y, z, 0.290, 0.070, 1.040, 0.092, 0.150, 0.095), 0.080)                                  # el rollo del costado
    d = une(d, huevo(X, y, z, 0.330, 0.130, 0.860, 0.130, 0.190, 0.085), 0.040); d = une(d, huevo(X, y, z, 0.360, 0.110, 0.640, 0.120, 0.200, 0.100), 0.050)
    return d
@njit(cache=True, fastmath=True)
def brazo(X, y, z):
    ax, ay, az = _ho; bx, by, bz = _co; cx, cy, cz = _mu
    d = huevo(X, y, z, ax + 0.010, ay, az + 0.005, 0.168, 0.172, 0.180); d = une(d, hueso(X, y, z, ax + 0.05, ay + 0.02, az - 0.06, bx + 0.012, by, bz, 0.136, 0.104), 0.060)
    d = une(d, huevo(X, y, z, 0.592, 0.140, 1.095, 0.108, 0.125, 0.130), 0.050); d = une(d, huevo(X, y, z, bx + 0.006, by + 0.018, bz - 0.004, 0.108, 0.104, 0.104), 0.030)
    d = une(d, hueso(X, y, z, bx, by, bz, cx, cy, cz, 0.104, 0.062), 0.040); d = une(d, huevo(X, y, z, bx - 0.030, by - 0.130, bz - 0.125, 0.092, 0.140, 0.105), 0.050)
    return d
@njit(cache=True, fastmath=True)
def base(x, y, z): return une(carnes(x, y, z), brazo(abs(x), y, z), 0.020 + 0.100 * suave(1.17, 1.40, z))
@njit(cache=True, fastmath=True)
def _brazos(x, y, z): return brazo(abs(x), y, z)
def _al_cuerpo(o, d, fn=None, t=0.9):
    """Desde afuera hacia `o` por la dirección `d`: dónde toca la piel."""
    fn = fn or base; o, d = _v(*o), _u(_v(*d))
    for _ in range(200):
        q = fn(*(o + d * t))
        if q < 0.0004: break
        t -= max(0.0006, q * 0.7)
    p = o + d * t; e = 0.004; n = _u(_v(*[fn(*(p + e * k)) - fn(*(p - e * k)) for k in np.eye(3)])); return p, n
# los huevos: (a su derecha o izquierda en el retrato, alto, radio, cuánto brilla). Los doce primeros son los del retrato; los otros, el lado que no se ve
_ps = math.radians(42); _es, _ec = _v(math.cos(_ps), -math.sin(_ps), 0), _v(-math.sin(_ps), -math.cos(_ps), 0)
_HV = [(-0.13, 0.39, 0.047, 1.0), (0.05, 0.20, 0.031, 0.75), (0.135, -0.15, 0.054, 1.0), (0.37, -0.02, 0.039, 0.65), (-0.48, -0.18, 0.050, 0.85), (-0.12, -0.03, 0.025, 0.15), (-0.08, -0.40, 0.033, 0.45), (0.20, -0.50, 0.038, 0.35), (-0.30, 0.12, 0.036, 0.5), (0.52, 0.34, 0.025, 0.4), (0.20, 0.06, 0.021, 0.1), (0.33, 0.62, 0.022, 0.5), (0.62, 0.05, 0.050, 0.95), (0.80, 0.28, 0.040, 0.8), (0.84, -0.12, 0.034, 0.5), (0.68, -0.36, 0.046, 0.9), (0.945, 0.06, 0.047, 1.0), (0.45, -0.44, 0.028, 0.5), (-0.36, -0.58, 0.040, 0.7), (0.92, -0.33, 0.030, 0.6), (-0.72, 0.10, 0.042, 0.8), (-0.62, 0.36, 0.026, 0.4), (-0.78, -0.24, 0.030, 0.55), (0.60, 0.62, 0.028, 0.6)]
def _huevos():
    L = []
    for sx, sz, r, b in _HV: dd = _es * sx + _v(0, 0, 1) * sz + _ec * math.sqrt(max(0.02, 1 - sx * sx - sz * sz)); p, n = _al_cuerpo(VIE, dd * RV); L.append([*p, *n, r, b])
    for a, y_, z_, r, b in ((-1, -0.02, 1.40, 0.022, 0.25), (-1, 0.03, 1.33, 0.015, 0.15), (1, -0.03, 1.37, 0.024, 0.3), (1, 0.06, 1.44, 0.016, 0.2), (-1, 0.16, 1.43, 0.018, 0.2)): p, n = _al_cuerpo((a * 0.43, 0.10, 1.335), (a * 0.55, (y_ - 0.10) * 5, (z_ - 1.335) * 5)); L.append([*p, *n, r, b])   # pústulas en los hombros
    return np.array(L)
HUEVOS = _huevos()
@njit(cache=True, fastmath=True)
def cuerpo(x, y, z):
    X = abs(x); d = base(x, y, z); c = carnes(x, y, z)
    v = huevo(x, y, z, 0, _vi[1], _vi[2], _rv[0], _rv[1], _rv[2]); vi = suave(0.055, 0.0, v) * suave(0.10, -0.10, y - 0.02)          # 1 en la piel tirante del vientre
    # pliegues: debajo del pecho, el costado, la axila, el codo y la muñeca
    fo = suave(0.02, 0.16, X) * suave(1.24, 1.10, z) * suave(0.70, 0.86, z) * suave(-0.16, 0.06, y); d += fo * 0.0070 * math.sin(z * 78.0 + 5.0 * ruido(x * 4, y * 4, z * 4) + 5.0 * y) * suave(0.0, 0.4, abs(ruido(x * 6, y * 6, z * 6 + 3)))
    ax, ay, az = _co; e = math.sqrt((X - ax) ** 2 + (y - ay) ** 2 + (z - az) ** 2); co = suave(0.21, 0.09, e); d += co * 0.0055 * math.sin(e * 190.0 + 4.0 * ruido(X * 9, y * 9, z * 9)) * (0.4 + 0.9 * abs(ruido(X * 8, y * 8, z * 8)))
    bx, by, bz = _mu[0] - ax, _mu[1] - ay, _mu[2] - az; L = math.sqrt(bx * bx + by * by + bz * bz); t = ((X - ax) * bx + (y - ay) * by + (z - az) * bz) / L; an = suave(0.24, 0.62, t) * suave(0.16, 0.06, abs(brazo(X, y, z)))
    if X > 0.38 and t > 0.05: d += an * (0.0036 * math.sin(t * 175.0 + 5.0 * ruido(X * 10, y * 10, z * 10)) * suave(0.05, 0.5, abs(ruido(X * 9, y * 9, z * 9 + 7))) - 0.0040 * suave(0.35, 0.75, ruido(X * 24 + 3, y * 9, z * 9)))
    # el estiramiento del vientre: surcos finos que bajan de los costados y venas hinchadas
    if vi > 0.01:
        th = math.atan2(x, -(y - 0.05)); g = ruido(th * 3.2, z * 3.4, 2.0) * 1.0; r1 = abs(ruido(x * 6.2 + g, y * 6.2, z * 4.2 + 3.0)); r2 = abs(ruido(x * 13.0, y * 13.0 + g, z * 9.0 + 9.0)); d -= vi * (0.0050 * suave(0.055, 0.0, r1) * suave(0.35, 0.6, abs(ruido(x * 3, y * 3, z * 3 + 5)) + 0.35) + 0.0022 * suave(0.07, 0.0, r2)) - vi * 0.0030 * suave(0.030, 0.0, abs(ruido(x * 8.5 + g, y * 8.5, z * 6.5 + 21.0)))
    # los cráteres de los huevos: un labio en anillos alrededor de cada uno
    m = 0.0
    for i in range(HUEVOS.shape[0]):
        px, py, pz = x - HUEVOS[i, 0], y - HUEVOS[i, 1], z - HUEVOS[i, 2]; r = HUEVOS[i, 6]; q = px * px + py * py + pz * pz
        if q > (r * 2.6) ** 2: continue
        h = px * HUEVOS[i, 3] + py * HUEVOS[i, 4] + pz * HUEVOS[i, 5]; ro = math.sqrt(max(0.0, q - h * h)) / r + 0.05 * ruido(px * 40, py * 40, pz * 40 + i)
        d -= r * (0.26 * math.exp(-((ro - 1.12) / 0.17) ** 2) + 0.12 * math.exp(-((ro - 1.52) / 0.13) ** 2) + 0.10 * suave(2.2, 1.2, ro)); d += r * 0.40 * suave(1.02, 0.86, ro); m = max(m, suave(1.9, 1.3, ro))
    lo = 1.0 - 0.72 * vi; return d + piel_fina(x, y, z, lo * (1.0 - m)) * (1.0 + 0.5 * suave(1.15, 1.35, z)) + (1.0 - m) * 0.0032 * lo * fbm(x * 9, y * 9, z * 9, 3)
def huevos_malla(anillos=7, lados=16):
    """Cada huevo: una cúpula de vidrio que asoma de su cráter. uv: el lugar en el disco (-1 a 1)."""
    V, N, T, U, C, W, b = [], [], [], [], [], [], 0
    for i, (x, y, z, nx, ny, nz, r, br) in enumerate(HUEVOS):
        n = _v(nx, ny, nz); a = _u(np.cross(_v(0, 0, 1), n)); u = np.cross(n, a); c = _v(x, y, z) - n * r * 0.42; tope = math.radians(82)
        P = [(0.0, 0.0)] + [(tope * (j + 1) / anillos, k / lados * 2 * math.pi) for j in range(anillos) for k in range(lados)]
        for t, q in P: w = n * math.cos(t) + (a * math.cos(q) + u * math.sin(q)) * math.sin(t); V.append(c + w * r * 1.0); N.append(w); U.append((math.sin(t) * math.cos(q), math.sin(t) * math.sin(q))); C.append(br); W.append((i * 0.381966) % 1.0)
        for k in range(lados): T.append((b, b + 1 + k, b + 1 + (k + 1) % lados))
        for j in range(anillos - 1):
            for k in range(lados): p, q_ = b + 1 + j * lados, b + 1 + (j + 1) * lados; k2 = (k + 1) % lados; T += [(p + k, q_ + k, q_ + k2), (p + k, q_ + k2, p + k2)]
        b += len(P)
    V, N, T = np.array(V), np.array(N), np.array(T, np.int32); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m = (c * N[T[:, 0]]).sum(1) < 0; T[m] = T[m][:, ::-1]; return V, N, T, np.array(U), np.array(C), np.array(W)

# ------------------------------------------------------------------ las manos: cuatro dedos largos con anillos en cada nudillo y una garra curva (la mano derecha: +X hacia adentro, +Y la palma, +Z hacia el codo)
def dedos_mano():
    """4 dedos x 4 puntos: nudillo, coyuntura, nacimiento de la garra y punta."""
    B = [(0.064, -0.004, -0.098), (0.034, -0.024, -0.158), (-0.018, -0.023, -0.164), (-0.066, -0.002, -0.128)]; A = [50, 15, -11, -40]; L = [(0.098, 0.088, 0.240), (0.116, 0.098, 0.285), (0.114, 0.096, 0.276), (0.094, 0.082, 0.228)]; D = [(-38, 34, 26), (-26, 30, 22), (-26, 30, 22), (-36, 34, 26)]; J = np.zeros((4, 4, 3))
    for i in range(4):
        p = _v(*B[i]); J[i, 0] = p; q = math.radians(A[i]); a = 0.0
        for k in range(3): a += math.radians(D[i][k]); v = _v(math.sin(q) * math.cos(a), math.sin(a), -math.cos(q) * math.cos(a)); p = p + _u(v) * L[i][k]; J[i, k + 1] = p
    return J
JM = dedos_mano()
def campo_mano(J, A):
    """`A`: hacia dónde queda el codo, visto desde la muñeca."""
    J = J.copy(); ax, ay, az = (float(q) * 0.22 for q in _u(np.asarray(A, float)))
    @njit(fastmath=True)
    def mano(x, y, z):
        d = hueso(x, y, z, ax, ay, az, 0.0, 0.0, 0.0, 0.0720, 0.0560); d = une(d, huevo(x, y, z, 0.002, 0.004, -0.0640, 0.0640, 0.0340, 0.0760), 0.040)       # muñeca y palma
        d = une(d, huevo(x, y, z, 0.0400, 0.0140, -0.0600, 0.0300, 0.0300, 0.0480), 0.022)
        for i in range(4): b = J[i, 0]; d = une(d, hueso(x, y, z, b[0] * 0.42, -0.0200, -0.0080, b[0], b[1] - 0.0080, b[2] + 0.004, 0.0170, 0.0235), 0.012)    # los huesos del dorso
        for i in range(3):                                                                                                                                        # y los surcos entre ellos
            a, b = J[i, 0], J[i + 1, 0]; d = quita(d, hueso(x, y, z, (a[0] + b[0]) * 0.24, -0.0560, -0.020, (a[0] + b[0]) * 0.5, -0.0530, (a[2] + b[2]) * 0.5 + 0.006, 0.0040, 0.0090), 0.016)
        for i in range(4):
            g = (1.0, 1.10, 1.08, 0.92)[i]
            for k in range(2):
                a, b = J[i, k], J[i, k + 1]; vx, vy, vz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; l = math.sqrt(vx * vx + vy * vy + vz * vz); vx, vy, vz = vx / l, vy / l, vz / l; t = (x - a[0]) * vx + (y - a[1]) * vy + (z - a[2]) * vz
                e = hueso(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], (0.0250, 0.0222)[k] * g, (0.0205, 0.0215)[k] * g); u = t / l
                # anillos: apretados junto a la coyuntura, flojos en el medio
                ri = max(suave(0.45, 1.0, u), suave(0.42, 0.0, u) * (1.0 if k else 0.4)); e += -0.0048 * g * ri * (0.5 + 0.5 * math.sin(t * 430.0 + 0.8 * ruido(x * 40, y * 40, z * 40 + i))) + 0.0012 * (1 - ri) * ruido(x * 60, y * 60, z * 60); d = une(d, e, 0.0070)
            for k in range(3): b = J[i, k]; d = une(d, bola(x, y, z, b[0], b[1] - 0.0050, b[2], (0.0282, 0.0262, 0.0284)[k] * g), 0.0120)
            # el anillo grueso de donde nace la garra
            a, b = J[i, 2], J[i, 3]; vx, vy, vz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; l = math.sqrt(vx * vx + vy * vy + vz * vz); vx, vy, vz = vx / l, vy / l, vz / l; t = (x - a[0]) * vx + (y - a[1]) * vy + (z - a[2]) * vz; r = math.sqrt(max(0.0, (x - a[0] - vx * t) ** 2 + (y - a[1] - vy * t) ** 2 + (z - a[2] - vz * t) ** 2))
            for k in range(3): d = une(d, math.sqrt((r - (0.0262 - 0.0016 * k) * g) ** 2 + (t - 0.0050 - 0.0125 * k) ** 2) - 0.0082 * g, 0.0040)
        w = 0.0014 * math.sin((z + 0.25 * x) * 330 + 5 * ruido(x * 26, y * 26, z * 26)) * suave(0.05, 0.4, abs(ruido(x * 22, y * 22, z * 14))) * suave(-0.12, -0.04, z); return d + w + 0.0022 * fbm(x * 34, y * 34, z * 34, 3) - 0.0024 * suave(0.40, 0.75, ruido(x * 30 + 9, y * 30, z * 12)) * suave(-0.03, 0.05, z)
    return mano
def garras(J, lados=11, filas=20):
    """Las cuatro garras: cuernos curvos, algo chatos, con sus estrías. uv: alrededor y a lo largo (0 a 1)."""
    V, N, T, U, C, b = [], [], [], [], [], 0
    for i in range(4):
        a, p = J[i, 2], J[i, 3]; d0 = _u(J[i, 2] - J[i, 1]); L = np.linalg.norm(p - a); lat = _u(np.cross(d0, p - a) + 1e-9); q1 = a + d0 * L * 0.36 + _v(0, -0.010, 0); r0 = 0.0350 * (1.0, 1.10, 1.08, 0.92)[i]
        for j in range(filas):
            u = j / (filas - 1); P = (1 - u) ** 2 * (a - d0 * 0.006) + 2 * u * (1 - u) * q1 + u * u * p; t = _u(2 * (1 - u) * (q1 - a) + 2 * u * (p - q1)); w = _u(lat - t * (lat @ t)); h = np.cross(w, t); r = r0 * (1 - u) ** 0.60 * (1 + 0.10 * math.exp(-((u - 0.10) / 0.08) ** 2)) + 0.0007
            for k in range(lados): e = k / lados * 2 * math.pi; es = 1 + 0.045 * math.sin(e * 5 + i) * (1 - u); V.append(P + (w * math.cos(e) * 0.80 + h * math.sin(e) * 1.12) * r * es); N.append(_u(w * math.cos(e) / 0.80 + h * math.sin(e) / 1.12 + t * 0.12)); U.append((k / lados, u)); C.append(i / 3)
        for j in range(filas - 1):
            for k in range(lados): k2 = (k + 1) % lados; T += [(b + j * lados + k, b + j * lados + k2, b + (j + 1) * lados + k2), (b + j * lados + k, b + (j + 1) * lados + k2, b + (j + 1) * lados + k)]
        b += filas * lados
    V, N, T = np.array(V), np.array(N), np.array(T, np.int32); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (c * N[T[:, 0]]).sum() > 0 else T[:, ::-1]; return V, N, T, np.array(U), np.array(C)
def marco_mano(f_, palma):
    """Columnas X (hacia adentro), Y (palma) y Z (hacia el codo) de una mano cuyos dedos apuntan a f_."""
    z = -_u(np.asarray(f_, float)); y = np.asarray(palma, float); y = _u(y - z * (y @ z)); return np.stack([np.cross(y, z), y, z], 1)
MANO_F, MANO_P = _v(0.10, -0.40, -0.91), _v(0.12, 0.90, -0.38)                        # la derecha: hacia dónde caen los dedos y la palma, en reposo
MR = marco_mano(MANO_F, MANO_P)
def manos(tris=15000, h=0.0030):
    """[(lado, piel (V, N, T), garras (V, N, T, uv, dedo))], en el mundo."""
    W, E = MUN * [-1, 1, 1], COD * [-1, 1, 1]; A = MR.T @ (E - W); B = np.concatenate([JM.reshape(-1, 3)[[i for i in range(16) if i % 4 < 3]], _u(A)[None] * 0.20, np.zeros((1, 3))]); a, b = B.min(0) - 0.075, B.max(0) + 0.075; V, N, T = malla_sdf(campo_mano(JM, A), (a, b), h, tris); gv, gn, gt, gu, gc = garras(JM); R = []
    for l, s in (('d', 1), ('i', -1)): e = _v(s, 1, 1); g = lambda P, o: (P @ MR.T + o) * e; R.append((l, (g(V, W), g(N, 0), T if s > 0 else T[:, ::-1]), (g(gv, W), g(gn, 0), gt if s > 0 else gt[:, ::-1], gu, gc)))
    return R
DEDOS = {l: (JM @ MR.T + MUN * [-1, 1, 1]) * ([1, 1, 1] if l == 'd' else [-1, 1, 1]) for l in 'di'}

# ------------------------------------------------------------------ tubos: raíces, bejucos y mechones (cada uno con el lugar de su eje, para que un anillo nunca se aplaste)
def tubos(P, R, lados=4, ref=None, T2=None, fibra=0.0, dado=None, chato=1.0, tapa=False):
    """P (m, n, 3) los ejes y R (m, n) los radios. Devuelve V, N, T, T2 (la mitad de los anillos), th (vuelta, 0 a 1), k (anillo, 0 a 1) y m (cuál tubo)."""
    m, n = P.shape[:2]; t = _u(np.gradient(P, axis=1)); ref = np.broadcast_to(np.array([0.13, 0.31, 0.94]) if ref is None else ref, P.shape); W = np.cross(t, ref); mal = np.linalg.norm(W, axis=2, keepdims=True) < 0.05; W = _u(np.where(mal, np.cross(t, np.array([0.9, 0.3, 0.1])), W))
    for k in range(1, n): w = W[:, k - 1] - t[:, k] * (W[:, k - 1] * t[:, k]).sum(1, keepdims=True); W[:, k] = _u(w)          # el marco viaja con el eje: no se tuerce solo
    H = np.cross(W, t); e = np.arange(lados) / lados * 2 * np.pi; r = np.repeat(R[:, :, None], lados, 2)
    if fibra:
        fa = dado.random((m, 1, 1)) * 6.28; s_ = np.concatenate([np.zeros((m, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1)[:, :, None]; g = e[None, None] + 0.9 * np.sin(s_ * 5.1 + fa) + s_ * 2.6
        r = r * (1 + fibra * (0.62 - np.abs(np.sin(g * 2.5 + fa)) * 1.0 + 0.40 * (0.6 - np.abs(np.sin(g * 5.5 + 2.3 * np.sin(s_ * 11 + fa * 2) + fa * 1.7))) + 0.22 * np.sin(s_ * 34 + g * 2 + fa * 3)))
    V = P[:, :, None] + W[:, :, None] * (np.cos(e)[None, None, :, None] * r[..., None]) + H[:, :, None] * (np.sin(e)[None, None, :, None] * r[..., None] * chato); q = n * lados
    a = np.array([(k * lados + j, k * lados + (j + 1) % lados, (k + 1) * lados + (j + 1) % lados, (k + 1) * lados + j) for k in range(n - 1) for j in range(lados)]); t1 = np.concatenate([a[:, [0, 1, 2]], a[:, [0, 2, 3]]])
    kk = sorted(set(list(range(0, n - 1, 2)) + [n - 1])) if n > 4 else list(range(n)); js = list(range(0, lados, 2)) if lados >= 8 else [0, lados // 3 + (lados == 5), (2 * lados) // 3 + (lados == 4)] if lados > 3 else [0, 1, 2]; b = np.array([(kk[i] * lados + js[j], kk[i] * lados + js[(j + 1) % len(js)], kk[i + 1] * lados + js[(j + 1) % len(js)], kk[i + 1] * lados + js[j]) for i in range(len(kk) - 1) for j in range(len(js))]); t2 = np.concatenate([b[:, [0, 1, 2]], b[:, [0, 2, 3]]])
    B = (np.arange(m) * q)[:, None, None]; T = (t1[None] + B).reshape(-1, 3); T2 = (t2[None] + B).reshape(-1, 3); V = V.reshape(-1, 3); N = f.normales_malla(V, T); cen = np.repeat(P.reshape(-1, 3), lados, 0)
    if (N * (V - cen)).sum() < 0: T, T2, N = T[:, ::-1], T2[:, ::-1], -N
    return dict(V=V, N=N, T=T.astype(np.int32), T2=T2.astype(np.int32), th=np.tile(np.arange(lados) / lados, m * n), k=np.repeat(np.tile(np.arange(n) / (n - 1), m), lados), m=np.repeat(np.arange(m), q), eje=cen, r=np.repeat(R.reshape(-1), lados), fibra=float(fibra))
def pasar(P, n):
    """Una curva suave por los puntos P (k, 3), con n puntos parejos."""
    from scipy.interpolate import CubicSpline; P = np.asarray(P, float); S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return CubicSpline(S, P)(np.linspace(0, S[-1], n))
def juntar(L, nombre, mat, **k):
    """Varias tandas de tubos en una pieza."""
    o = 0; T, T2 = [], []
    for q in L: T.append(q['T'] + o); T2.append(q['T2'] + o); o += len(q['V'])
    g = lambda c, d=0.0: np.concatenate([np.broadcast_to(np.asarray(q.get(c, d), float), (len(q['V']),) + np.shape(np.asarray(q.get(c, d)))[1:]) for q in L]); p = Pieza(nombre, g('V'), g('N'), np.concatenate(T), mat, uv=np.stack([g('uu'), g('vv')], 1), var=g('var'), calor=g('calor'), **k); p.T2 = np.concatenate(T2); p.eje = np.concatenate([q['eje'] for q in L]); p.lugar = np.concatenate([q.get('lugar', np.zeros((len(q['V']), 2))) for q in L]); fi = np.concatenate([np.full(len(q['V']), q['fibra']) for q in L]); ra = np.linalg.norm(p.V - p.eje, axis=1) / np.concatenate([q['r'] for q in L]) - 1; p.curva0 = np.where(fi > 0, np.clip(0.5 + 0.42 * ra / np.maximum(fi, 1e-6), 0, 1), 0.62); return p

# ------------------------------------------------------------------ las raíces con las que se arrastra
NR, NN = 10, 7                                                                        # cuántas y cuántos nodos lleva cada una
_RA = [(-17, 1.04, 0.090), (21, 0.97, 0.078), (59, 1.00, 0.068), (97, 0.92, 0.074), (133, 0.99, 0.072), (171, 0.98, 0.080), (-153, 0.95, 0.068), (-117, 1.01, 0.076), (-81, 0.92, 0.066), (-50, 1.06, 0.084)]   # rumbo (0 al frente, + a su izquierda), largo y grueso
_RF, _RZ = (0.10, 0.31, 0.49, 0.65, 0.80, 0.91, 1.0), (0.420, 0.345, 0.232, 0.128, 0.056, 0.030, 0.012)
def ejes_raices():
    """El eje de cada raíz (40 puntos): como en un mangle, sale de la copa que le queda debajo del vientre, baja en rampa y se acuesta lejos."""
    dado = np.random.default_rng(5); L = []
    for a, la, r in _RA:
        q = math.radians(a); d = _v(math.sin(q), -math.cos(q), 0); n = _v(math.cos(q), math.sin(q), 0); w = (dado.random(4) - 0.5); c = _v(0, 0.045, 0); la_ = (0, 0.03 * w[0], 0.10 * w[0], 0.17 * w[1], 0.10 * w[1] + 0.12 * w[2], 0.17 * w[2] + 0.08 * w[3], 0.26 * w[3] + 0.05 * w[2])
        L.append(pasar([c + d * fr * la + n * l_ + _v(0, 0, z) for fr, z, l_ in zip(_RF, _RZ, la_)], 40))
    return np.array(L)
EJ = ejes_raices()
NODOS = EJ[:, np.round(np.linspace(0, 39, NN)).astype(int)]                          # (NR, NN, 3)
def raices(dado):
    """Las diez grandes con sus brazos y sus barbas. `lugar`: (cuál, a qué altura de su eje de 0 a 1)."""
    L = []; s = np.linspace(0, 1, 40); R = np.array([r * (1.04 - 0.58 * s ** 0.85) * np.clip((1.0 - s) / 0.30, 0.0, 1.0) ** 0.66 + 0.004 for _, _, r in _RA]); q = tubos(EJ, R, 16, fibra=0.17, dado=dado, chato=0.90); q['uu'] = q['m'] * 0.37 % 1.7 + q['th'] * 0.42; q['vv'] = q['k'] * 0.95; q['var'] = 0.35 + 0.65 * (1 - q['k']); q['lugar'] = np.stack([q['m'], q['k']], 1); L.append(q)
    for tanda, (n, ns, lados, rr, la) in enumerate(((5, 14, 8, 0.50, (0.24, 0.40)), (9, 9, 5, 0.17, (0.12, 0.24)), (14, 7, 4, 0.080, (0.07, 0.17)))):
        P, RR, lug = [], [], []
        for i in range(NR):
            for j in range(n):
                t = (0.26 + 0.62 * (j + dado.random()) / n) if tanda == 0 else 0.16 + 0.80 * dado.random(); k = t * 39; k0 = int(k); c = EJ[i, k0] + (EJ[i, min(39, k0 + 1)] - EJ[i, k0]) * (k - k0); e = _u(EJ[i, min(39, k0 + 1)] - EJ[i, k0]); lat = _u(np.cross(e, _v(0, 0, 1))) * (1 if (j + i) % 2 else -1); ab = math.radians(26 + 34 * dado.random()); le = (la[0] + (la[1] - la[0]) * dado.random()) * (1.15 - 0.45 * t); d = e * math.cos(ab) + lat * math.sin(ab); r0 = np.interp(t, s, R[i]); ba = 1.0 if tanda == 0 else 0.4 + 1.2 * dado.random(); w = (dado.random(3) - 0.5) * 0.55
                q0 = c - d * r0 * 0.2; pts = [q0]; p = q0 + lat * r0 * 0.35
                for m in range(4):
                    p = p + d * le / 4 + lat * w[min(m, 2)] * le * 0.28; pts.append(_v(p[0], p[1], max(p[2] * (1 - 0.42 * ba * (m + 1) / 2) + (0.012 if tanda else 0) * math.sin(m * 2 + j), (0.018 if tanda == 0 else 0.006) * (1 - m * 0.18))))
                P.append(pasar(pts, ns)); u = np.linspace(0, 1, ns); RR.append(np.maximum(r0 * rr * (0.8 + 0.4 * dado.random()) * (1 - u) ** 0.72 + 0.0016, 0.0016) if tanda == 0 else (0.0125 if tanda == 1 else 0.0062) * (0.7 + 0.6 * dado.random()) * (1 - u) ** 0.7 + 0.0012); lug.append((i, t, le * 0.55))
        q = tubos(np.array(P), np.array(RR), lados, fibra=0.16 if tanda == 0 else 0.0, dado=dado); lug = np.array(lug)[q['m']]; q['uu'] = q['m'] * 0.173 % 1.7 + q['th'] * (0.20 if tanda == 0 else 0.06); q['vv'] = q['k'] * 0.35 + lug[:, 1]; q['var'] = 0.30 + 0.4 * (1 - lug[:, 1]); q['lugar'] = np.stack([lug[:, 0], np.clip(lug[:, 1] + q['k'] * lug[:, 2], 0, 1)], 1); L.append(q)
    # las que cuelgan de las grandes hasta el piso
    P, RR, lug = [], [], []
    for i in range(NR):
        for j in range(5):
            t = 0.20 + 0.36 * (j + dado.random()) / 5; c = EJ[i, int(t * 39)]; g = dado.random() * 6.28; w = _v(math.cos(g), math.sin(g), 0) * (0.03 + 0.07 * dado.random()); h = _v(-w[1], w[0], 0) * (dado.random() - 0.5) * 1.6; P.append(pasar([c, c * [1, 1, 0.66] + w * 0.5 + h * 0.5, c * [1, 1, 0.30] + w * 0.7 - h * 0.3, c * [1, 1, 0] + w * 1.3 + _v(0, 0, 0.006)], 9)); u = np.linspace(0, 1, 9); RR.append((0.0065 + 0.0095 * dado.random() ** 1.6) * (1 - 0.35 * np.sin(u * 3.14)) * (1 - 0.55 * u) + 0.001); lug.append((i, t))
    q = tubos(np.array(P), np.array(RR), 5, fibra=0.14, dado=dado); lug = np.array(lug)[q['m']]; q['uu'] = q['m'] * 0.293 % 1.7 + q['th'] * 0.08; q['vv'] = q['k'] * 0.3; q['var'] = 0.30 * np.ones(len(q['V'])); q['calor'] = 0.35 * np.ones(len(q['V'])); q['lugar'] = lug; L.append(q)
    return juntar(L, 'raices', 1)

# ------------------------------------------------------------------ el ruedo: raíces y algas que cuelgan de las caderas y la espalda y se arrastran
@njit(fastmath=True)
def _perfil(na, nz):
    """A qué distancia del eje queda la piel (sin brazos) para cada rumbo y altura."""
    o = np.zeros((na, nz))
    for i in range(na):
        a = i / na * 6.2831853; dx, dy = math.sin(a), -math.cos(a)
        for j in range(nz):
            z = 0.02 + j / (nz - 1) * 1.5; r = 0.95
            for _ in range(80):
                q = carnes(dx * r, 0.045 + dy * r, z)
                if q < 0.001 or r < 0.02: break
                r -= max(0.003, q * 0.75)
            o[i, j] = max(r, 0.0)
    return o
PERF = _perfil(48, 76)
def piel_en(a, z):
    """Radio de la piel en el rumbo `a` (vueltas, 0 al frente) y la altura z."""
    x = (np.asarray(a) % 1.0) * 48; y = np.clip((np.asarray(z) - 0.02) / 1.5, 0, 0.9999) * 75; i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - i, y - j; i2 = (i + 1) % 48; i = i % 48; return (PERF[i, j] * (1 - u) + PERF[i2, j] * u) * (1 - v) + (PERF[i, j + 1] * (1 - u) + PERF[i2, j + 1] * u) * v
def alto_ruedo(a):
    """De qué altura cuelga el ruedo en cada rumbo: bajo el vientre adelante, de la cintura atrás."""
    c = np.cos(np.asarray(a) * 2 * np.pi); return 0.44 + 0.44 * _sm(0.62, -0.25, c) + 0.04 * np.sin(np.asarray(a) * 2 * np.pi * 5)
def ruedo(a, v, sale=0.0):
    """La superficie del ruedo: a vueltas (0 al frente, + a su izquierda), v de 0 (arriba) a 1 (el piso)."""
    a, v = np.broadcast_arrays(np.asarray(a, float), np.asarray(v, float)); v = np.maximum(v, -1.0); zt = alto_ruedo(a); z = zt + (0.014 - zt) * v; r0 = piel_en(a, zt); r1 = np.maximum(0.62, r0 + 0.10) + 0.05 * np.sin(a * 2 * np.pi * 3 + 1); r = np.where(v < 0, piel_en(a, np.minimum(z, 1.45)), np.maximum(piel_en(a, np.maximum(z, 0.30)) * (z > 0.24) + 0.010, r0 + (r1 - r0) * np.maximum(v, 0) ** 1.5)) + sale; q = a * 2 * np.pi; return np.stack([np.sin(q) * r, 0.045 - np.cos(q) * r, z], -1)
def _manojos(dado):
    """Los manojos del manto: rumbo, de qué altura nace y hasta dónde baja, y cómo serpentea. Atrás nacen entre los hombros y la cintura; a los lados, debajo del brazo; adelante, unos pocos hilos."""
    NC = 86; x = (np.arange(NC) + dado.random(NC)) / NC * 2 - 1; ca = 0.5 + 0.315 * np.sign(x) * np.abs(x) ** 0.92; at = _sm(0.25, 0.12, np.abs(ca - 0.5)); z0 = (0.56 + 0.34 * dado.random(NC)) * (1 - at) + (0.78 + 0.64 * dado.random(NC) ** 0.62) * at; zt = alto_ruedo(ca); return dict(n=NC, a=ca, v0=(zt - z0) / (zt - 0.014), v1=0.78 + 0.26 * dado.random(NC), f=dado.random((NC, 3)) * 6.28, at=at)
def _hebras(dado, M, n, ns, lados, r0, fi, todas, sube=0.0, corta=0.0, sale=0.0):
    """`n` hebras repartidas en los manojos: se juntan, se retuercen, se cruzan con las de al lado y se abren en el piso."""
    c = np.concatenate([np.arange(M['n']), dado.integers(0, M['n'], n - M['n'])]) if todas else dado.integers(0, M['n'], n); w = np.linspace(0, 1, ns)[None]; q = lambda: dado.random((n, 1)); v0 = M['v0'][c][:, None] + (0.30 * q() ** 1.5 - sube * q()); v1 = np.minimum(M['v1'][c][:, None] + 0.12 * (q() - 0.5) - corta * q(), 1.03); v1 = np.maximum(v1, v0 + 0.30); v = v0 + (v1 - v0) * w; F = M['f'][c]; g = q() * 6.28 + v * (3.0 + 5.0 * q()); jun = 0.30 + 0.70 * np.abs(np.cos((v + 0.3 * q()) * 3.0)) ** 1.5; rm = (0.016 + 1.6 * r0) * jun * (0.35 + q())
    aa = M['a'][c][:, None] + 0.019 * np.sin(F[:, :1] + v * 2.6) + 0.010 * np.sin(F[:, 1:2] + v * 6.1) + (rm * np.cos(g) + 0.012 * np.sin(F[:, 2:] * 3 + v * 14 + g * 0.3) * _sm(0.0, 0.4, w) + 0.10 * (q() - 0.5) * _sm(0.55, 1.05, v)) / 3.0; s0 = -0.012 + (0.022 + sale * q()) * _sm(0.0, 0.16, w) + 0.012 * _sm(0.1, 0.5, w); P = ruedo(aa, np.clip(v, -1, 1), s0 + rm * (0.6 + 0.6 * np.sin(g)) * _sm(0.0, 0.2, w)); P[..., 2] = np.maximum(P[..., 2], 0.007)
    R = r0 * (0.45 + 1.35 * q() ** 2.0) * (0.22 + 0.78 * _sm(0.0, 0.26, w)) * (1 - 0.70 * w ** 2) * (1 + 0.16 * np.sin(v * 31 + g)) + 0.0008; k = tubos(P, R, lados, fibra=fi, dado=dado); k['uu'] = k['m'] * 0.211 % 1.7 + k['th'] * (0.12 if fi else 0.04); k['vv'] = k['k'] * 0.8; k['var'] = (0.25 + 0.75 * dado.random(n))[k['m']]; k['calor'] = (0.75 * dado.random(n) ** 0.8)[k['m']]; k['lugar'] = np.stack([np.repeat((aa % 1.0).reshape(-1), lados), np.repeat(v.reshape(-1), lados)], 1); return k
def ruedo_hilos(dado):
    M = _manojos(dado); return [_hebras(dado, M, 136, 14, 6, 0.0150, 0.18, True), _hebras(dado, M, 150, 11, 4, 0.0062, 0.0, False, sube=0.1)]
def algas(dado):
    """Lo mismo pero de alga: el verde negro del pelo que le sigue por la espalda."""
    M = _manojos(dado); q = _hebras(dado, M, 230, 11, 3, 0.0054, 0.0, True, sube=0.30, corta=0.55, sale=0.030); q['calor'] = q['calor'] * 0; q['uu'] = q['m'] * 0.137 % 1.7 + q['th'] * 0.03; q['var'] = dado.random(230)[q['m']]; return juntar([q], 'algas', 2)
def raigones(dado):
    """Las medianas, entre las grandes: arriba van con la cadera y abajo se arrastran con el ruedo."""
    P, R, lug = [], [], []
    for i in range(24):
        a = (i + 0.8 * dado.random()) / 24; q = a * 6.2832; d = _v(math.sin(q), -math.cos(q), 0); n = _v(math.cos(q), math.sin(q), 0); la = 0.72 + 0.24 * dado.random(); w = (dado.random(4) - 0.5) * 0.34; c = _v(0, 0.045, 0); al = 0.80 + 0.35 * dado.random()
        P.append(pasar([c + d * 0.20 + _v(0, 0, 0.38 * al), c + d * 0.36 * la + n * w[0] * 0.4 + _v(0, 0, 0.300 * al), c + d * 0.56 * la + n * w[0] + _v(0, 0, 0.175 * al), c + d * 0.76 * la + n * (w[0] + w[1]) * 0.7 + _v(0, 0, 0.062), c + d * 0.90 * la + n * w[2] + _v(0, 0, 0.024), c + d * la + n * (w[2] + w[3]) + _v(0, 0, 0.010)], 18)); u = np.linspace(0, 1, 18); R.append((0.020 + 0.026 * dado.random() ** 1.4) * (1 - 0.42 * u) * np.clip((1 - u) / 0.45, 0, 1) ** 0.7 + 0.002); lug.append(a % 1.0)
    q = tubos(np.array(P), np.array(R), 9, fibra=0.19, dado=dado); q['uu'] = q['m'] * 0.237 % 1.7 + q['th'] * 0.20; q['vv'] = q['k'] * 0.6; q['var'] = 0.55 * np.ones(len(q['V'])); q['calor'] = (0.45 * dado.random(24))[q['m']]; q['lugar'] = np.stack([np.array(lug)[q['m']], _sm(0.05, 0.95, q['k'])], 1); return q

# ------------------------------------------------------------------ el pelo: algas empapadas que caen del cráneo a los hombros, el pecho y la espalda
NPU, NPV, NPF = 15, 7, 64                                                             # columnas, filas y puntos de cada guía
@njit(fastmath=True)
def _todo(x, y, z): return min(cabeza(x - CAB[0], y - CAB[1], z - CAB[2]), base(x, y, z))
@njit(parallel=True, fastmath=True)
def _soltar(P, L, fijo, aire, vueltas, A):
    """Cuerdas que caen y se apoyan: largo fijo, peso y la piel que no se atraviesa."""
    m, n = P.shape[0], P.shape[1]; e = 0.006
    for i in prange(m):
        Q = P[i].copy()
        for it in range(vueltas):
            for k in range(fijo, n):
                for c in range(3): o = P[i, k, c]; P[i, k, c] = o + (o - Q[k, c]) * 0.86 - (0.0011 if c == 2 else 0.0); Q[k, c] = o
                w = ((P[i, k, 0] - P[i, 0, 0]) * A[i, 1] - (P[i, k, 1] - P[i, 0, 1]) * A[i, 0]) * 0.030; P[i, k, 0] -= w * A[i, 1]; P[i, k, 1] += w * A[i, 0]
            for r in range(5):
                for k in range(max(1, fijo), n):
                    a = P[i, k] - P[i, k - 1]; l = math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) + 1e-9; w = (l - L[i]) / l
                    if k - 1 < fijo: P[i, k] -= a * w
                    else: P[i, k] -= a * w * 0.62; P[i, k - 1] += a * w * 0.38
                for k in range(fijo, n):
                    x, y, z = P[i, k]; d = _todo(x, y, z)
                    if d < aire:
                        gx, gy, gz = _todo(x + e, y, z) - d, _todo(x, y + e, z) - d, _todo(x, y, z + e) - d; g = math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; w = aire - d; P[i, k, 0] += gx / g * w; P[i, k, 1] += gy / g * w; P[i, k, 2] += gz / g * w
                        for c in range(3): Q[k, c] += (P[i, k, c] - Q[k, c]) * 0.55                    # roza: no resbala para los lados
    return P
def _guias():
    """Las guías del pelo (NPU x NPF puntos): del remolino por el cráneo hasta el borde, y de ahí cuelgan."""
    P = np.zeros((NPU, NPF, 3)); LG = np.zeros(NPU); AA = np.zeros((NPU, 2)); 
    for i in range(NPU):
        u = i / (NPU - 1) * 2 - 1; a = math.radians(80 * np.sign(u) * abs(u) ** 0.90); C = CAB + _v(0, 0.010 - 0.125 * abs(u) ** 1.5, 0.262 - 0.028 * abs(u) ** 2); d = _v(math.sin(a), math.cos(a), 0); AA[i] = d[:2]; la = 1.02 - 0.12 * abs(u) + 0.06 * math.cos(u * 9.0); LG[i] = la / (NPF - 1); p = C.copy(); P[i, 0] = p
        for k in range(1, NPF):   # pegada al cráneo hasta el borde
            q = p + d * LG[i]; z = CAB[2] + 0.052 + 0.205 * math.sqrt(max(0.02, 1 - ((q[0]) / 0.222) ** 2 - ((q[1] - CAB[1] - 0.052) / 0.216) ** 2)); q[2] = z if k * LG[i] < 0.30 else p[2] - LG[i]; v = q - p; p = p + _u(v) * LG[i]; P[i, k] = p
    P = _soltar(P, LG, int(0.10 * NPF), 0.018, 900, AA); return P, LG
_ruta = f'{DIR}/guias.npz'
def guias():
    import hashlib; h = hashlib.sha1(); f._firma(_todo, h, set()); f._firma(_soltar, h, set()); import inspect; h.update(inspect.getsource(_guias).encode()); k = h.hexdigest()
    if os.path.exists(_ruta) and str(np.load(_ruta)['k']) == k: return np.load(_ruta)['P']
    P, _ = _guias(); os.makedirs(DIR, exist_ok=True); np.savez(_ruta, P=P, k=k); return P
def pelo_en(G, u, v):
    """El manto del pelo: u de 0 (su sien derecha) a 1 (la izquierda) por atrás, v de 0 (el remolino) a 1 (la punta)."""
    x = np.clip(u, 0, 1) * (NPU - 1); y = np.clip(v, 0, 1) * (NPF - 1); i = np.minimum(np.floor(x).astype(int), NPU - 2); j = np.minimum(np.floor(y).astype(int), NPF - 2); a, b = (x - i)[..., None], (y - j)[..., None]; a2 = a * a * (3 - 2 * a); return (G[i, j] * (1 - a2) + G[i + 1, j] * a2) * (1 - b) + (G[i, j + 1] * (1 - a2) + G[i + 1, j + 1] * a2) * b
def pelo(dado, G):
    """Mechones mojados: cada uno un manojo que se junta en punta, con su largo y su onda; hebras sueltas delante de la cara y la masa mojada de abajo."""
    fu = CAB + _v(0, 0.04, -0.06); L = []; C = f._campos(_todo); NM = 78; um = (np.arange(NM) + dado.random(NM)) / NM; um = np.where(dado.random(NM) < 0.26, np.where(um < 0.5, um * 0.30, 1 - (1 - um) * 0.30), um); m0, m1 = 0.02 + 0.20 * dado.random(NM), np.minimum(0.54 + 0.50 * dado.random(NM) ** 0.8 + 0.20 * _sm(0.36, 0.16, np.abs(um - 0.5)), 1.04); fa = dado.random((NM, 3)) * 6.28; sal = 0.002 + 0.026 * dado.random(NM) ** 2.0; an = 0.45 + 1.1 * dado.random(NM)
    for tanda, (n, ns, lados, r0) in enumerate(((210, 13, 4, 0.0078), (300, 11, 3, 0.0046), (10, 13, 4, 0.0052))):
        q_ = lambda: dado.random((n, 1)); w = np.linspace(0, 1, ns)[None]
        if tanda < 2:
            c = np.concatenate([np.arange(NM), dado.integers(0, NM, n - NM)]); v0 = m0[c][:, None] + 0.12 * q_(); v1 = np.minimum(m1[c][:, None] * (0.84 + 0.18 * q_()), 1.04); v = v0 + (v1 - v0) * w; F = fa[c]; jun = 1 - 0.84 * _sm(0.30, 1.0, v / m1[c][:, None]); g = q_() * 6.28 + v * (4 + 7 * q_()); q2 = q_() ** 0.5; A = an[c][:, None]
            uu = um[c][:, None] + 0.023 * A * q2 * np.cos(g) * jun + 0.016 * np.sin(F[:, :1] + v * 8.0) * _sm(0.25, 0.75, v) + 0.006 * np.sin(F[:, 1:2] + v * 21.0) * _sm(0.3, 0.9, v); ca = 0.003 + sal[c][:, None] * _sm(0.10, 0.60, v) + 0.013 * A * q2 * (1 + np.sin(g)) * 0.5 * jun + 0.016 * q_() ** 5 * _sm(0.4, 1, v); del_ = 0 * v
        else: v0, v1 = 0.05 + 0.10 * q_(), 0.46 + 0.42 * q_(); v = v0 + (v1 - v0) * w; b_ = np.arange(n)[:, None] % 2; uu = np.abs(b_ - 0.055 * q_() - 0.010 * np.sin(q_() * 6 + v * 15)); ca = 0.004 + 0.012 * q_(); del_ = (0.015 + 0.060 * q_()) * _sm(0.14, 0.36, v) * _sm(1.05, 0.60, v)
        uu = np.clip(uu, 0, 1); P = pelo_en(G, uu, v); o = _u((P - fu) * [1, 1, 0.35]); P = P + o * (ca + 0 * v)[..., None]; P[..., 1] -= del_; P[..., 0] *= 1 - del_ * 1.8; P = P + np.stack([0.007 * np.sin(uu * 90 + v * 17), 0.007 * np.sin(uu * 130 + v * 14), 0 * v], -1) * _sm(0.25, 0.9, v)[..., None]
        q = P.reshape(-1, 3)
        for vu in range(4):
            for _ in range(3): d = C[3](q); N = C[2](q, 0.006); q = q + N * np.clip(0.007 - d, 0, 0.03)[:, None]
            if vu < 3: Z = q.reshape(P.shape).copy(); Z[:, 1:-1] = 0.5 * Z[:, 1:-1] + 0.25 * (Z[:, :-2] + Z[:, 2:]); q = Z.reshape(-1, 3)
        P = q.reshape(P.shape); R = r0 * (0.55 + 0.95 * q_() ** 1.6) * (0.30 + 0.70 * _sm(0.0, 0.12, w)) * (1 - 0.88 * w ** 2.4); q = tubos(P, R, lados, ref=np.broadcast_to(o, P.shape)); q['uu'] = q['m'] * 0.137 % 1.7 + q['th'] * 0.03; q['vv'] = np.repeat(v.reshape(-1), lados) * 0.9; q['var'] = dado.random(n)[q['m']]; q['calor'] = np.zeros(len(q['V'])); q['lugar'] = np.stack([np.repeat(uu.reshape(-1), lados), np.repeat(v.reshape(-1), lados)], 1); L.append(q)
    p = juntar(L, 'pelo', 2)
    nu, nv = 120, 26; U, W = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 0.62, nv + 1), indexing='ij'); P = pelo_en(G, U, W); o = _u((P - fu) * [1, 1, 0.6]); s_ = U * 34 + 0.9 * np.sin(W * 13 + U * 40); al = 0.004 + 0.0085 * np.abs(np.sin(s_ * 3.14159 * 1.0)) ** 0.7 + 0.004 * np.sin(s_ * 9.0 + W * 20); al = al * _sm(0.62, 0.40, W) - 0.004 * _sm(0.45, 0.62, W); P = P + o * al[..., None]; V = P.reshape(-1, 3); m = nv + 1; T = np.array([(i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1) for i in range(nu) for j in range(nv)] + [(i * m + j, (i + 1) * m + j + 1, i * m + j + 1) for i in range(nu) for j in range(nv)], np.int32); N = f.normales_malla(V, T)
    if (N * o.reshape(-1, 3)).sum() < 0: T, N = T[:, ::-1], -N
    c = Pieza('masa_pelo', V, N, T, 8, uv=np.stack([U.reshape(-1) * 1.9, W.reshape(-1) * 0.92], 1), var=np.clip(W.reshape(-1) / 0.62, 0, 1)); c.lugar = np.stack([U.reshape(-1), W.reshape(-1)], 1); return p, c

# ------------------------------------------------------------------ las espinas del lomo y los bejucos que le crecieron encima
def espinas(dado):
    """Raíces torcidas en gancho que le salen del lomo, los hombros y la parte de afuera de los brazos."""
    S = []
    for x, y, z, la in ((0.0, 0.36, 1.60, 0.17), (0.12, 0.34, 1.57, 0.20), (-0.11, 0.35, 1.58, 0.19), (0.22, 0.30, 1.54, 0.16), (-0.24, 0.28, 1.53, 0.18), (0.05, 0.43, 1.45, 0.16), (-0.07, 0.42, 1.42, 0.15), (0.20, 0.40, 1.38, 0.19), (-0.19, 0.41, 1.36, 0.17), (0.0, 0.46, 1.28, 0.16), (0.15, 0.45, 1.20, 0.15), (-0.16, 0.45, 1.17, 0.18), (0.03, 0.48, 1.05, 0.15), (0.30, 0.36, 1.26, 0.14), (-0.31, 0.35, 1.24, 0.15)): S.append((_v(0, 0.12, z - 0.05), _v(x, y - 0.12, 0.25 * (z > 1.4) + 0.08), la))
    for s_ in (1, -1):
        for t, g, la in ((-0.12, 0.55, 0.16), (0.02, 0.25, 0.18), (0.10, -0.25, 0.13), (0.22, 0.15, 0.17), (0.38, 0.45, 0.15), (0.52, 0.0, 0.18), (0.68, 0.35, 0.15), (0.84, 0.1, 0.19), (1.0, 0.45, 0.17), (1.05, -0.2, 0.13)): c = HOM + (COD - HOM) * t; S.append((c * [s_, 1, 1], _v(s_ * 1.0, 0.55 + g, 0.55 - 0.45 * t), la * (0.85 + 0.35 * dado.random())))
        for t, la in ((0.12, 0.13), (0.30, 0.11), (0.48, 0.08)): c = COD + (MUN - COD) * t; S.append((c * [s_, 1, 1], _v(s_ * 1.0, 0.5, 0.15), la))
    P, R, P2, R2, l1, l2 = [], [], [], [], [], []
    for o, d, la in S:
        for h in range(1 + (dado.random() < 0.85) + (dado.random() < 0.30)):
            p, n = _al_cuerpo(o + dado.normal(size=3) * 0.03 * h, _u(d) + dado.normal(size=3) * 0.22, t=0.75); l0 = la * (0.38 + 0.62 * dado.random() ** 1.4) * (0.6 if h else 1.0); c = _u(np.cross(n, _v(0, 0, 1)) + 1e-6) * (dado.random() - 0.5) * 2.0 + _v(0, 0, -0.5 + 1.7 * dado.random()); zi = [_u(dado.normal(size=3)) * l0 * 0.10 for _ in range(3)]; r0 = 0.0065 + 0.046 * l0; pts = [p - n * 0.02, p + n * l0 * 0.34 + zi[0], p + n * l0 * 0.62 + c * l0 * 0.16 + zi[1], p + n * l0 * 0.80 + c * l0 * 0.42 + zi[2], p + n * l0 * 0.70 + c * l0 * 0.74]; e = pasar(pts, 11); P.append(e); u = np.linspace(0, 1, 11); R.append(r0 * (1 - u) ** 0.72 * (1 + 0.12 * np.sin(u * 17 + l0 * 90)) + 0.0009); l1.append(p)
            for j in range(3 if l0 > 0.10 else 2): t = 2 + int(dado.random() * 6); q = e[t]; d2 = _u(_u(e[t + 1] - e[t - 1]) * 0.35 + _u(dado.normal(size=3)) * 1.0 + n * 0.3); l_ = l0 * (0.24 + 0.34 * dado.random()); P2.append(pasar([q, q + d2 * l_ * 0.5, q + d2 * l_ + c * l_ * 0.45], 5)); v = np.linspace(0, 1, 5); R2.append(R[-1][t] * 0.80 * (1 - v) ** 0.85 + 0.0007); l2.append(p)
    L = [tubos(np.array(P), np.array(R), 7, fibra=0.14, dado=dado), tubos(np.array(P2), np.array(R2), 5)]
    for q, l in zip(L, (l1, l2)): q['uu'] = q['m'] * 0.31 % 1.7 + q['th'] * 0.09; q['vv'] = q['k'] * 0.2; q['var'] = 0.15 * np.ones(len(q['V'])); q['calor'] = 0.92 * np.ones(len(q['V'])); q['raiz'] = np.array(l)[q['m']]
    p = juntar(L, 'espinas', 1); p.raiz = np.concatenate([q['raiz'] for q in L]); return p
def _pegar(P, fn, alto):
    """Lleva cada punto a la piel (y `alto` por encima)."""
    c = f._campos(fn)
    for _ in range(7): d = c[3](P); N = c[2](P, 0.006); P = P - N * np.clip(d - alto, -0.05, 0.05)[:, None]
    return P
def bejucos(dado):
    """Los que le crecieron encima: bajan del cuello por el pecho, suben del nido por el vientre y se le enroscan en los brazos, siempre con brazos."""
    C = f._campos(base); S = []
    for x, y, z, dx, dy, dz, pasos, r, fx in ((-0.24, -0.18, 1.38, 0.9, -0.2, -0.75, 74, 0.0084, 0.22), (0.20, -0.20, 1.39, -1.0, -0.2, -0.60, 80, 0.0088, -0.26), (-0.40, -0.02, 1.12, 1.0, -0.5, -0.35, 66, 0.0072, 0.20), (0.40, -0.02, 1.10, -0.8, -0.6, -0.55, 62, 0.0070, -0.12), (0.05, -0.25, 1.33, 0.7, -0.3, -0.9, 52, 0.0060, 0.16), (-0.44, -0.05, 0.88, 0.9, -0.7, 0.10, 54, 0.0064, 0.10), (0.44, -0.05, 0.80, -0.9, -0.7, 0.25, 50, 0.0062, -0.10)): S.append((_v(x, y, z), _v(dx, dy, dz), pasos, r, _v(fx, 0, -0.16)))
    for i in range(15): a = math.radians(-118 + 236 * (i + 0.8 * dado.random()) / 15); S.append((_v(math.sin(a) * 0.36, 0.0 - math.cos(a) * 0.42, 0.37), _v(0.5 * (dado.random() - 0.5), 0, 1), int(16 + 34 * dado.random()), 0.0050 + 0.0038 * dado.random(), _v(0, 0, 0.16)))
    for s_ in (1, -1):
        for A, B, t, g, n, r in ((HOM, COD, 0.05, 1.0, 62, 0.0076), (HOM, COD, 0.55, -0.8, 48, 0.0060), (COD, MUN, 0.00, 1.1, 58, 0.0068), (COD, MUN, 0.45, -0.9, 30, 0.0052)): c = (A + (B - A) * t) * [s_, 1, 1]; ax = _u((B - A) * [s_, 1, 1]); w = _u(np.cross(ax, _v(0.1, 1, 0.3))); S.append((c + w * 0.16, _u(np.cross(ax, w)) * g + ax * 0.75, n, r, ax * 0.10))
    paso = 0.017; NMAX = 84
    def camina(S):
        m = len(S); P = np.array([q[0] for q in S]); D = _u(np.array([q[1] for q in S])); F = np.array([q[4] for q in S]); R = []; vir = np.zeros(m)
        for _ in range(5): d = C[3](P); N = C[2](P, 0.006); P = P - N * np.clip(d - 0.003, -0.06, 0.06)[:, None]
        R.append(P.copy()); ND = [N.copy()]
        for k in range(NMAX - 1):
            vir = vir * 0.88 + dado.normal(size=m) * 0.17; lat = np.cross(N, D); D = D + lat * vir[:, None] * 0.55 + F * 0.35; D = _u(D - N * (D * N).sum(1, keepdims=True)); P = P + D * paso
            for _ in range(3): d = C[3](P); N = C[2](P, 0.006); P = P - N * np.clip(d - 0.003, -0.03, 0.03)[:, None]
            R.append(P.copy()); ND.append(N.copy())
        return np.stack(R, 1), np.stack(ND, 1)
    P1, N1 = camina(S); S2 = []
    for i, q in enumerate(S):
        for j in range(2 + int(q[2] > 30) * 2): k = int((0.12 + 0.70 * dado.random()) * q[2]); d = P1[i, k + 1] - P1[i, k]; lat = np.cross(N1[i, k], _u(d)); S2.append((P1[i, k], _u(d) + lat * (1 if (i + j) % 2 else -1) * (0.7 + 0.8 * dado.random()), int(6 + 13 * dado.random()), q[3] * (0.45 + 0.25 * dado.random()), q[4] * 0.5))
    P2, N2 = camina(S2); L = []
    for SS, PP, nn, lados in ((S, P1, 40, 6), (S2, P2, 11, 5)):
        E, R = [], []
        for i, q in enumerate(SS): n = q[2]; e = pasar(PP[i, :n], nn); E.append(e); u = np.linspace(0, 1, nn); R.append(q[3] * (1 - 0.35 * u) * np.clip((1 - u) / 0.30, 0, 1) ** 0.6 * (1 + 0.20 * np.sin(u * n * 0.9 + i) + 0.25 * np.maximum(0, np.sin(u * n * 0.37 + 2 * i)) ** 6) + 0.0009)
        q = tubos(np.array(E), np.array(R), lados, fibra=0.16, dado=dado); q['uu'] = q['m'] * 0.29 % 1.7 + q['th'] * 0.07; q['vv'] = q['k'] * (0.9 if nn > 20 else 0.2); q['var'] = 0.12 * np.ones(len(q['V'])); q['calor'] = 0.60 * np.ones(len(q['V'])); L.append(q)
    return juntar(L, 'bejucos', 1)

# ------------------------------------------------------------------ de quién es cada punto de la cabeza
@njit(parallel=True, fastmath=True)
def _u_l(P):
    o = np.empty((P.shape[0], 2))
    for i in prange(P.shape[0]): x, y, z = P[i, 0], P[i, 1], P[i, 2]; yy, zz = _cerrar(y, z); o[i, 0] = arriba(x, y, z); o[i, 1] = abajo(x, yy, zz)
    return o
def de_quijada(V):
    """Cuánto se mueve cada punto (visto desde el centro de la cabeza) con la quijada."""
    q = _u_l(V); an = 0.0012 + 0.030 * _sm(-0.045, 0.045, V[:, 1]); w = _sm(-an, an, q[:, 0] - q[:, 1]); w = np.where(V[:, 2] < -0.245, 1.0, w); at = _sm(0.115, 0.020, V[:, 1]); ba = _sm(-0.400, -0.235, V[:, 2]); return w * at * ba
def abrir(V, w, ang):
    """La quijada a `ang` grados de la boca cerrada (0 cerrada)."""
    a = math.radians(ang) - ABRE; h = _v(0, QUI[0], QUI[1]); return V + (((V - h) @ rot((1, 0, 0), a).T + h) - V) * w[:, None]

# ------------------------------------------------------------------ ojos, párpados, dientes y lengua
def esfera(R, ani=15, lados=20, tope=math.pi):
    """Una esfera (o un casquete) alrededor de +Z. uv: el lugar visto de frente (1 en el borde del globo)."""
    P = [(0.0, 0.0)] + [(tope * (j + 1) / ani, k / lados * 2 * math.pi) for j in range(ani) for k in range(lados)]; t, q = np.array(P).T; N = np.stack([np.sin(t) * np.cos(q), np.sin(t) * np.sin(q), np.cos(t)], 1); T = [(0, 1 + k, 1 + (k + 1) % lados) for k in range(lados)]
    for j in range(ani - 1): a, b = 1 + j * lados, 1 + (j + 1) * lados; T += [(a + k, b + k, b + (k + 1) % lados) for k in range(lados)] + [(a + k, b + (k + 1) % lados, a + (k + 1) % lados) for k in range(lados)]
    return N * R, N, np.array(T, np.int32), np.stack([t / (math.pi / 2) * np.cos(q), t / (math.pi / 2) * np.sin(q)], 1)
MOJO = {s_: np.stack([UOJO * [s_, 1, 1] * s_, VOJO * [s_, 1, 1], DOJO * [s_, 1, 1]], 1) for s_ in (1, -1)}   # columnas: a su izquierda, arriba y hacia dónde mira
COJO = {s_: CAB + _v(OJO[0] * s_, OJO[1], OJO[2]) for s_ in (1, -1)}
def parpado(R, t0, t1, ani=9, lados=15, lat=1.35):
    """Media cáscara alrededor del globo: de t0 a t1 grados sobre la mirada, con el filo grueso."""
    V = []
    for i in range(ani):
        a = math.radians(t0 + (t1 - t0) * i / (ani - 1)); r = R * (1 + (0.075 if i == 0 else 0.045 if i == 1 else 0.0))
        for k in range(lados): b = (k / (lados - 1) - 0.5) * 2 * lat; V.append((math.sin(b) * r, math.cos(b) * math.sin(a) * r, math.cos(b) * math.cos(a) * r))
    V = np.array(V); T = np.array([(i * lados + k, i * lados + k + 1, (i + 1) * lados + k + 1) for i in range(ani - 1) for k in range(lados - 1)] + [(i * lados + k, (i + 1) * lados + k + 1, (i + 1) * lados + k) for i in range(ani - 1) for k in range(lados - 1)], np.int32); N = f.normales_malla(V, T)
    if (N * V).sum() < 0: T, N = T[:, ::-1], -N
    return V, N, T
def dientes(dado):
    """Agujas finas y desparejas en las dos encías. Devuelve (V, N, T, es de abajo)."""
    P, R, ab = [], [], []
    for de, n, ro in ((0, 34, 0.885), (1, 30, 0.865)):
        for i in range(n):
            fi = (i / (n - 1) - 0.5) * 2 * 1.42 + 0.03 * (dado.random() - 0.5); x, y = math.sin(fi) * BA * ro, BY - math.cos(fi) * BB * ro; zm = float(boca_z(fi)); l = (0.018 + 0.026 * dado.random() ** 1.5) * (1.25 if abs(abs(fi) - 0.62) < 0.10 else 1.0); s_ = -1 if de == 0 else 1; p = _v(x, y, zm - s_ * 0.012); d = _v(-x * 0.35 + 0.10 * (dado.random() - 0.5), -(y - BY) * 0.35 + 0.10 * (dado.random() - 0.5), s_)
            q = [p, p + _u(d) * l * 0.55, p + _u(d) * l + _v(-x, BY - y, 0) * 0.030]
            if de: a, h = ABRE, _v(0, *QUI); M = rot((1, 0, 0), a); q = [(w - h) @ M.T + h for w in q]
            P.append(np.array([q[0], (q[0] + q[1]) / 2, q[1], q[2]]) + CAB); R.append(np.array([1.0, 0.86, 0.60, 0.08]) * (0.0044 + 0.0022 * dado.random())); ab.append(de)
    q = tubos(np.array(P), np.array(R), 5); return q, np.array(ab)[q['m']]
LEN = [CAB + _v(0, 0.000, -0.158), CAB + _v(0, -0.100, -0.146), CAB + _v(0, -0.180, -0.150), CAB + _v(0, -0.236, -0.160)]
def lengua():
    P = pasar(LEN, 16); u = np.linspace(0, 1, 16); R = np.array([0.074 * (0.72 + 0.5 * np.sin(np.clip(u * 1.25, 0, 1) * np.pi) ** 0.8) * np.clip((1.02 - u) / 0.22, 0.05, 1) ** 0.5]); q = tubos(P[None], R, 14, ref=np.broadcast_to(_v(0, 0, 1), (1, 16, 3)), chato=0.26); q['V'][:, 2] -= 0.006 * np.exp(-((q['V'][:, 0]) / 0.014) ** 2); return q

# ------------------------------------------------------------------ todas las piezas
def brillo_huevos(V):
    """Cuánta luz de los huevos le llega por dentro a cada punto de la piel."""
    c = np.zeros(len(V))
    for x, y, z, nx, ny, nz, r, b in HUEVOS: d = np.linalg.norm(V - [x, y, z], axis=1); c = np.maximum(c, b * np.exp(-(np.maximum(d - r * 0.9, 0) / (r * 1.05)) ** 2 * 0.8))
    return c
def tirante(V): q = np.sqrt((((V - VIE) / RV) ** 2).sum(1)); return _sm(1.13, 1.02, q) * _sm(0.12, -0.08, V[:, 1])
def armar(prev=True):
    dado = np.random.default_rng(3); L = []; K = 0.7 if prev else 1.0
    V, N, T = malla_sdf(cuerpo, ((-0.86, -0.66, 0.22), (0.86, 0.56, 1.72)), 0.0062 if not prev else 0.0085, int(62000 * K)); L.append(Pieza('cuerpo', V, N, T, 0, uv=np.stack([tirante(V), np.zeros(len(V))], 1), calor=brillo_huevos(V)))
    V, N, T = malla_sdf(cabeza, ((-0.30, -0.35, -0.52), (0.30, 0.30, 0.27)), 0.0032 if not prev else 0.0044, int(36000 * K)); g = _u_l(V); fi = np.arctan2(V[:, 0] / BA, -(V[:, 1] - BY) / BB); zm = np.array([boca_z(float(q)) for q in fi]); yz = np.array([_cerrar(float(a), float(b)) for a, b in V[:, 1:]]); he = np.sqrt((V[:, 0] / BA) ** 2 + ((V[:, 1] - BY) / BB) ** 2); la = np.maximum(_sm(0.036, 0.012, np.abs(V[:, 2] - zm - 0.016)) * (g[:, 0] < g[:, 1] + 0.004), _sm(0.040, 0.014, np.abs(yz[:, 1] - zm + 0.018)) * (g[:, 1] < g[:, 0] + 0.004)) * _sm(0.90, 0.97, he) * _sm(0.03, -0.03, V[:, 1])
    cu = np.array([cueva(*q) for q in V]); mat = np.where((cu < 0.006) & (he < 0.93), 6, 0); sa = _sm(-0.250, -0.325, V[:, 2]) * _sm(0.10, -0.02, V[:, 1]); L.append(Pieza('cabeza', V + CAB, N, T, mat, uv=np.stack([np.zeros(len(V)), la], 1), var=sa))
    for l, a, b in manos(int(15000 * K), 0.0030 if not prev else 0.0040): L.append(Pieza('mano_' + l, *a, 0, uv=np.zeros((len(a[0]), 2)))); L.append(Pieza('garras_' + l, *b[:3], 3, uv=b[3] * [0.3, 1.0], var=b[4]))
    A, B, C, U, br, w = huevos_malla(6, 14); p = Pieza('huevos', A, B, C, 5, uv=U, calor=br, var=w); p.poca = 0.5; L.append(p)
    for s_, l in ((1, 'i'), (-1, 'd')):
        V, N, T, U = esfera(RO); M = MOJO[s_]; p = Pieza('ojo_' + l, V @ M.T + COJO[s_], N @ M.T, T, 4, uv=U); p.poca = 0.6; L.append(p)
        for n, t0, t1 in (('pa_', 54, 150), ('pb_', -50, -150)): V, N, T = parpado(RO + 0.0016, t0, t1); L.append(Pieza(n + l, V @ M.T + COJO[s_], N @ M.T, T, 0, uv=np.zeros((len(V), 2)) + [0, 0.35]))
    q, ab = dientes(dado); q['uu'] = np.zeros(len(q['V'])); q['vv'] = q['k']; p = juntar([q], 'dientes', 7); p.ab = ab; L.append(p); q = lengua(); q['uu'] = q['th']; q['vv'] = q['k']; q['var'] = np.ones(len(q['V'])); p = juntar([q], 'lengua', 6); p.lugar = np.stack([q['k'], q['k']], 1); L.append(p)
    L += [raices(dado), juntar(ruedo_hilos(dado) + [raigones(dado)], 'ruedo', 1), algas(dado), espinas(dado), bejucos(dado), *pelo(dado, guias())]; return L

def charco(R=1.30, ani=7, lados=44):
    """Un disco de agua a ras del piso. uv: el lugar en el disco (-1 a 1)."""
    P = [(0.0, 0.0)] + [((j + 1) / ani, k / lados * 2 * math.pi) for j in range(ani) for k in range(lados)]; r, q = np.array(P).T; U = np.stack([r * np.cos(q), r * np.sin(q)], 1); V = np.concatenate([U * R, np.full((len(U), 1), 0.004)], 1); T = [(0, 1 + k, 1 + (k + 1) % lados) for k in range(lados)]
    for j in range(ani - 1): a, b = 1 + j * lados, 1 + (j + 1) * lados; T += [(a + k, b + k, b + (k + 1) % lados) for k in range(lados)] + [(a + k, b + (k + 1) % lados, a + (k + 1) % lados) for k in range(lados)]
    p = Pieza('charco', V, np.tile([[0.0, 0.0, 1.0]], (len(V), 1)), np.array(T, np.int32), 9, uv=U); p.poca = 1.0; return p
# ------------------------------------------------------------------ el esqueleto, los nodos y el archivo del juego
NAU, NAV = 18, 4                                                                      # el ruedo: columnas y filas
ZONAS = {'v_i': (_v(0.33, -0.25, 0.66), 0.34), 'v_d': (_v(-0.33, -0.25, 0.66), 0.34), 'v_f': (_v(0.0, -0.58, 0.68), 0.30), 'v_a': (_v(0.0, -0.42, 0.98), 0.30), 'v_b': (_v(0.0, -0.36, 0.36), 0.34)}
SENO = {'s_i': (_v(0.215, -0.230, 1.080), 0.215), 's_d': (_v(-0.215, -0.230, 1.080), 0.215)}
BUC = CAB + _v(0, -0.060, -0.330)
def montar(ruta='madre', prev=False):
    import exportar as ex; L = armar(prev); Q = {p.nombre: p for p in L}; H = []; V3 = lambda a: [round(float(x), 5) for x in a]
    def hu(n, p, a): H.append(dict(n=n, p=p, a=V3(a))); return len(H) - 1
    hu('raiz', -1, (0, 0, 0)); hu('pelvis', 0, (0, 0.100, 0.500)); hu('lomo', 1, (0, 0.170, 0.850)); hu('pecho', 2, (0, 0.130, 1.170)); hu('cuello', 3, (0, 0.030, 1.400)); hu('cabeza', 4, CAB + [0, 0.080, -0.090]); hu('mandibula', 5, CAB + [0, *QUI])
    for s_, l in ((1, 'i'), (-1, 'd')): hu('ojo_' + l, 5, COJO[s_]); hu('pa_' + l, 5, COJO[s_]); hu('pb_' + l, 5, COJO[s_])
    a = 6
    for k in range(3): a = hu(f'lengua{k}', a, LEN[k])
    ded = {}
    for l, s_ in (('i', 1), ('d', -1)):
        b = hu('brazo_' + l, 3, HOM * [s_, 1, 1]); e = hu('ante_' + l, b, COD * [s_, 1, 1]); m = hu('mano_' + l, e, MUN * [s_, 1, 1]); ded[l] = [[hu(f'dedo{i}{k}_{l}', m if k == 0 else len(H) - 1, DEDOS[l][i, k]) for k in range(3)] for i in range(4)]
    hu('buche', 4, BUC); hu('vientre', 1, VIE)
    for n, (c, r) in ZONAS.items(): hu(n, 1, c)
    for n, (c, r) in SENO.items(): hu(n, 3, c)
    ix = {h['n']: i for i, h in enumerate(H)}; brz = len(H)
    for i in range(NR):
        for k in range(NN): hu('rz', -1, NODOS[i, k])
    hu('piso', -1, (0, 0, 0)); ip = len(H) - 1
    # --- pesos: primero los huesos, encima la carne que tiembla
    tor = [(1, (0, 0.10, 0.40), H[2]['a'], 0.34), (2, H[2]['a'], H[3]['a'], 0.34), (3, H[3]['a'], (0, 0.10, 1.50), 0.34)]; bra = [t for l, s_ in (('i', 1), ('d', -1)) for t in ((ix['brazo_' + l], HOM * [s_, 1, 1] + (COD - HOM) * [s_, 1, 1] * 0.10, COD * [s_, 1, 1], 0.135), (ix['ante_' + l], COD * [s_, 1, 1], MUN * [s_, 1, 1], 0.085))]
    def cuatro(h, w): o = np.argsort(-w, 1)[:, :4]; w = np.take_along_axis(w, o, 1); w = np.where(w < 0.015, 0, w); return np.take_along_axis(h, o, 1), w / w.sum(1, keepdims=True)
    def de_cuerpo(V, con=True):
        h, w = ex.pesos_tramos(V, tor + (bra if con else []), 0.085)
        if con: de = _sm(-0.050, 0.040, f._campos(carnes)[3](V) - f._campos(_brazos)[3](V)); eb = np.isin(h, [t[0] for t in bra]); w2 = np.where(eb, w * de[:, None], w); su = w2.sum(1); so = su < 1e-3; w = np.where(so[:, None], w, w2 / np.maximum(su, 1e-3)[:, None]); h[so & (de < 0.5)] = 3
        q = np.sqrt((((V - VIE) / RV) ** 2).sum(1)); br_ = np.isin(h, [t[0] for t in bra]) @ np.ones(4) * 0 + (np.isin(h, [t[0] for t in bra]) * w).sum(1); vi = 0.94 * _sm(1.32, 1.02, q) * _sm(0.24, -0.16, V[:, 1]) * (1 - br_); E = []; tot = np.zeros(len(V))
        for n, (c, r) in ZONAS.items(): b = 0.62 * vi * np.clip(1 - np.linalg.norm(V - c, axis=1) / r, 0, 1) ** 0.8; E.append((ix[n], b)); tot = tot + b
        for n, (c, r) in SENO.items(): b = 0.85 * _sm(1.0, 0.25, np.linalg.norm((V - c) * [1, 1, 1.35], axis=1) / r) * _sm(0.02, -0.10, V[:, 1]) * (1 - br_); vi = vi * (1 - b); E = [(i, x * (1 - b)) for i, x in E]; E.append((ix[n], b))
        re = np.clip(vi - sum(x for i, x in E[:5]), 0, 1); E.append((ix['vientre'], re)); s_ = sum(x for _, x in E); return cuatro(np.concatenate([h] + [np.full((len(V), 1), i) for i, _ in E], 1), np.concatenate([w * (1 - s_)[:, None]] + [x[:, None] for _, x in E], 1))
    def fijo(p, i): p.huesos = np.tile([[i, 0, 0, 0]], (len(p.V), 1)); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    Q['cuerpo'].huesos, Q['cuerpo'].pesos = de_cuerpo(Q['cuerpo'].V); lo = np.concatenate([np.tile(q[:3], (6 * 14 + 1, 1)) for q in HUEVOS]); Q['huevos'].huesos, Q['huevos'].pesos = de_cuerpo(lo); Q['bejucos'].huesos, Q['bejucos'].pesos = de_cuerpo(Q['bejucos'].eje); Q['espinas'].huesos, Q['espinas'].pesos = de_cuerpo(Q['espinas'].raiz)
    c = Q['cabeza']; q = c.V - CAB; j = de_quijada(q); gar = _sm(-0.215, -0.355, q[:, 2]) * _sm(0.140, 0.020, q[:, 1]) * _sm(0.36, 0.14, np.linalg.norm((q - (BUC - CAB)) * [1, 1, 1.1], axis=1)); pe = _sm(-0.330, -0.470, q[:, 2]); cu = _sm(-0.150, -0.300, q[:, 2]) * (1 - j); b = 0.94 * gar * (1 - 0.5 * pe); r = 1 - b; pj = j * r; r = r - pj; pp = r * pe; r = r - pp; pc = r * cu; r = r - pc; c.huesos = np.tile([[ix['buche'], ix['mandibula'], 3, 4, 5]], (len(c.V), 1)); c.huesos, c.pesos = cuatro(c.huesos, np.stack([b, pj, pp, pc, r], 1))
    for l in 'id':
        s_ = 1 if l == 'i' else -1; fijo(Q['ojo_' + l], ix['ojo_' + l]); fijo(Q['pa_' + l], ix['pa_' + l]); fijo(Q['pb_' + l], ix['pb_' + l]); J = DEDOS[l]; tr = [(ix['ante_' + l], COD * [s_, 1, 1], MUN * [s_, 1, 1] - (MUN - COD) * [s_, 1, 1] * 0.03, 0.060)] + [(ix['mano_' + l], MUN * [s_, 1, 1], J[i, 0], 0.030) for i in range(4)] + [(ded[l][i][k], J[i, k], J[i, k + 1], 0.024) for i in range(4) for k in range(3)]; p = Q['mano_' + l]; p.huesos, p.pesos = ex.pesos_tramos(p.V, tr, 0.018)
        p = Q['garras_' + l]; k = np.round(p.var * 3).astype(int); p.huesos = np.stack([np.array([ded[l][i][2] for i in range(4)])[k]] + [k * 0] * 3, 1); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    p = Q['dientes']; p.huesos = np.stack([np.where(p.ab, ix['mandibula'], 5)] + [np.zeros(len(p.V), int)] * 3, 1); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    def cadena(p, base, n, t): x = np.clip(t, 0, 0.99999) * (n - 1); i = np.floor(x).astype(int); w = x - i; w = w * w * (3 - 2 * w); p.huesos = np.stack([base + i, base + i + 1, i * 0, i * 0], 1); p.pesos = np.stack([1 - w, w, w * 0, w * 0], 1)
    p = Q['lengua']; x = p.lugar[:, 0] * 3 - 0.5; i = np.clip(np.floor(x), 0, 1).astype(int); w = np.clip(x - i, 0, 1); p.huesos = np.stack([ix['lengua0'] + i, ix['lengua0'] + i + 1, i * 0, i * 0], 1); p.pesos = np.stack([1 - w, w, w * 0, w * 0], 1)
    p = Q['raices']; cadena(p, 0, NN, p.lugar[:, 1]); p.huesos[:, :2] += (brz + p.lugar[:, 0].astype(int) * NN)[:, None]
    telas = []
    def tela(n, N, nu, nv, ce, bi, bw, fi=1):
        base_ = len(H)
        for k in range(len(N)): H.append(dict(n=n, p=-2, a=[round(float(x), 4) for x in N[k]]))
        telas.append(dict(n=n, base=base_, nu=nu, nv=nv, ce=int(ce), fi=fi, b=[[int(x) for x in r_] for r_ in bi], w=[[round(float(x), 3) for x in r_] for r_ in bw])); return base_
    G = guias(); U, W = np.meshgrid(np.linspace(0, 1, NPU), np.linspace(0, 1, NPV), indexing='ij'); N = pelo_en(G, U, W).reshape(-1, 3); fila = W.reshape(-1); t = _sm(0.40, 1.0, fila) * 0.55; z = t * 0; b0 = tela('pelo', N, NPU, NPV, False, np.tile([[5, 3, 0, 0]], (len(N), 1)), np.stack([1 - t, t, z, z], 1), fi=3)
    for n in ('pelo', 'masa_pelo'): Q[n].huesos, Q[n].pesos = ex.pesos_rejilla(np.clip(Q[n].lugar, 0, 1), NPU, NPV, False, b0)
    A = np.arange(NAU) / NAU; U, W = np.meshgrid(A, np.linspace(0, 1, NAV), indexing='ij'); N = ruedo(U, W).reshape(-1, 3); fila = W.reshape(-1); al = _sm(0.55, 0.95, N[:, 2]) * (fila == 0); z = al * 0; b1 = tela('ruedo', N, NAU, NAV, True, np.tile([[1, 2, 0, 0]], (len(N), 1)), np.stack([1 - al * 0.5, al * 0.5, z, z], 1)); 
    for n in ('ruedo', 'algas'):
        p = Q[n]; p.huesos, p.pesos = ex.pesos_rejilla(np.stack([p.lugar[:, 0] % 1.0, np.clip(p.lugar[:, 1], 0, 1)], 1), NAU, NAV, True, b1); al = p.lugar[:, 1] < 0.0; h, w = de_cuerpo(p.eje[al], False); p.huesos[al], p.pesos[al] = h, w
    # --- lo que no se ve nunca se saca, y la luz que no llega
    c = Q['cabeza']; q = c.V - CAB; recortar(c, ~((q[:, 1] > 0.17) & (q[:, 2] < 0.05)) & (q[:, 2] > -0.500)); f.hornear_oclusion(L, h=0.019 if prev else 0.0165, largo=0.55, rayos=110 if prev else 160, extra=0.16)
    for p in L:
        f.curvatura(p)
        if hasattr(p, 'curva0'): p.curva = p.curva0
    p = charco(); fijo(p, ip); p.ao = np.ones(len(p.V)); p.curva = np.full(len(p.V), 0.5); L.append(p)
    for p in L: print(f'{p.nombre:12s} {len(p.V):6d} {len(p.T):6d} {len(getattr(p, "T2", [])):6d}  hueso {int(p.huesos.max()):4d}')
    lv = ex.liviana; ex.liviana = lambda p, q: p.T2 if hasattr(p, 'T2') else lv(p, q); ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/' + ruta + '.fj'), L, H, dict(id=ruta, telas=telas, dedos=ded, rz=[brz, NR, NN], ra=[[a, la, r] for a, la, r in _RA], abre=math.degrees(ABRE), ojo=dict(i=V3(UOJO), d=V3(UOJO * [1, -1, -1]), mi=V3(DOJO), md=V3(DOJO * [-1, 1, 1])), huevos=[[round(float(x), 4) for x in q] for q in HUEVOS], mano=dict(f=V3(MANO_F), p=V3(MANO_P)), puntas={l: [V3(DEDOS[l][i, 3]) for i in range(4)] for l in 'id'}, lengua=V3(LEN[3]), boca=V3(CAB + [0, BY - BB, -0.125])), poca=0.33 if prev else 0.24); ex.liviana = lv
def recortar(p, vale):
    """Saca los triángulos con algún punto que no vale (lo que siempre queda tapado)."""
    T = p.T[vale[p.T].all(1)]; u = np.unique(T); i = np.full(len(p.V), -1); i[u] = np.arange(len(u)); p.T = i[T].astype(np.int32)
    for k in ('V', 'N', 'mat', 'uv', 'calor', 'var', 'ao', 'curva', 'huesos', 'pesos'):
        if getattr(p, k) is not None: setattr(p, k, getattr(p, k)[u])
    return p

COLOR = {0: ((0.115, 0.095, 0.070), 0, 0.34), 1: ((0.075, 0.056, 0.036), 0, 0.45), 2: ((0.020, 0.026, 0.018), 0, 0.30), 3: ((0.085, 0.070, 0.048), 0, 0.22), 4: ((0.10, 0.55, 0.03), 0, 0.10), 5: ((0.10, 0.30, 0.03), 0, 0.12), 6: ((0.16, 0.040, 0.034), 0, 0.25), 7: ((0.42, 0.38, 0.26), 0, 0.3), 8: ((0.016, 0.021, 0.015), 0, 0.35)}
def mira(L, sal, vistas, tam=(520, 620), **k):
    import ver; from PIL import Image; I = []
    for i, (oj, mi) in enumerate(vistas): ver.foto(L, f'{DIR}/_v{i}.png', ojo=oj, mira=mi, tam=tam, **k); I.append(Image.open(f'{DIR}/_v{i}.png').convert('RGB'))
    O = Image.new('RGB', (sum(i.width for i in I), I[0].height)); x = 0
    for i in I: O.paste(i, (x, 0)); x += i.width
    O.save(sal)
def retrato(L, sal, otras=True):
    """Con la cámara de su pintura (a su derecha, a la altura del vientre), y dos vistas más."""
    ps = math.radians(42); D = 4.5; k = dict(muestras=12, luces=[((-2.4, -2.6, 2.9), (1.0, 0.97, 0.86), 150, 0.6), ((2.6, 1.0, 1.3), (0.35, 1.0, 0.35), 150, 0.6), ((-1.0, 2.4, 2.4), (0.35, 0.9, 0.7), 110, 0.6)]); V = [((-math.sin(ps) * D, -math.cos(ps) * D, 0.85), (0.04, 0.0, 0.76))]
    mira(L, sal, V + ([((0.0, -4.5, 1.0), (0, 0, 0.76)), ((-2.6, 2.9, 2.6), (0, 0, 0.76))] if otras else []), tam=(560, 840), lente=52, **k)
CLAVE = [((-1.5, -1.6, 1.1), (1.0, 0.97, 0.86), 26, 0.35), ((1.6, 0.6, 0.3), (0.35, 1.0, 0.35), 34, 0.4), ((-0.6, 1.4, 1.2), (0.35, 0.9, 0.7), 26, 0.4)]
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'cabeza'; os.makedirs(DIR, exist_ok=True)
    if q == 'cabeza':
        V, N, T = malla_sdf(cabeza, ((-0.30, -0.35, -0.52), (0.30, 0.30, 0.27)), 0.0034, 90000); A, B, C = malla_sdf(globo, ((-0.24, -0.24, -0.02), (0.24, -0.07, 0.14)), 0.0030, 6000); ang = float(sys.argv[2]) if len(sys.argv) > 2 else 0; V2 = abrir(V, de_quijada(V), ang)
        L = [(V2, f.normales_malla(V2, T), T, *COLOR[0]), (A, B, C, *COLOR[4])]; mira(L, f'{DIR}/cabeza.png', [((-1.45, -1.62, -0.42), (0, -0.03, -0.09)), ((0.0, -2.1, 0.05), (0, -0.03, -0.09)), ((-0.9, -1.2, 1.25), (0, -0.03, -0.09))], tam=(520, 640), lente=78, muestras=12, luces=CLAVE)
    if q == 'cuerpo':
        V, N, T = malla_sdf(cuerpo, ((-0.86, -0.66, 0.22), (0.86, 0.56, 1.74)), 0.0075, 120000); A, B, C, U, br, w = huevos_malla(); Vc, Nc, Tc = malla_sdf(cabeza, ((-0.30, -0.35, -0.52), (0.30, 0.30, 0.27)), 0.0045, 40000); Vc = abrir(Vc, de_quijada(Vc), 0) + CAB; G, H, I = malla_sdf(globo, ((-0.24, -0.24, -0.02), (0.24, -0.07, 0.14)), 0.0040, 3000)
        L = [(V, N, T, *COLOR[0]), (A, B, C, *COLOR[5]), (Vc, f.normales_malla(Vc, Tc), Tc, *COLOR[0]), (G + CAB, H, I, *COLOR[4])]
        for l, a_, b_ in manos(12000, 0.0036): L += [(*a_, *COLOR[0]), (*b_[:3], *COLOR[3])]
        if len(sys.argv) > 2:
            dado = np.random.default_rng(3); PZ = [raices(dado), juntar(ruedo_hilos(dado) + [raigones(dado)], 'ruedo', 1), algas(dado), espinas(dado), bejucos(dado), *pelo(dado, guias())]; L += [(p.V, p.N, p.T, *COLOR[int(p.mat[0])]) for p in PZ]; print({p.nombre: (len(p.V), len(p.T), len(getattr(p, 'T2', []))) for p in PZ})
        retrato(L, f'{DIR}/cuerpo.png')
    if q == 'mano':
        L = []
        for l, a_, b_ in manos()[:1]: L += [(*a_, *COLOR[0]), (*b_[:3], *COLOR[3])]
        c = MUN * [-1, 1, 1] + _v(0, -0.09, -0.22); k = [(tuple(c + _v(*p)), col, e, r) for p, col, e, r in (((-1.2, -1.4, 1.2), (1, 0.97, 0.86), 24, 0.3), ((1.3, 0.4, 0.4), (0.35, 1, 0.35), 24, 0.3), ((-0.4, 1.3, 0.8), (0.35, 0.9, 0.7), 16, 0.3))]
        mira(L, f'{DIR}/mano.png', [(tuple(c + _v(-0.85, -1.05, 0.10)), tuple(c)), (tuple(c + _v(1.0, -0.8, 0.25)), tuple(c)), (tuple(c + _v(-0.7, -0.7, 1.0)), tuple(c))], tam=(460, 620), lente=62, muestras=12, luces=k)
    if q == 'exportar': montar()
    if q == 'rapido': montar(prev=True)
