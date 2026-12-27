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
QUI = (0.040, -0.128); ABRE = math.radians(14)                                        # la bisagra de la quijada (y, z) y cuánto se esculpe abierta
_cA, _sA = math.cos(ABRE), math.sin(ABRE)
BA, BB, BY = 0.212, 0.262, -0.045                                                     # la herradura de la boca: medio ancho, medio largo y su centro

# ------------------------------------------------------------------ la cabeza
@njit(cache=True, fastmath=True)
def boca_z(fi):
    """La línea de la boca: alta al medio y vencida en las puntas."""
    s = abs(math.sin(fi * 0.5)) * 1.41421; return -0.1140 - 0.062 * s ** 2.1 + 0.0035 * math.cos(fi * 5.0) * suave(1.3, 0.4, abs(fi))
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
    d = une(d, huevo(x, y, z, 0, -0.205, -0.020, 0.100, 0.082, 0.060), 0.060)                                    # la nariz
    d = une(d, huevo(X, y, z, 0.143, -0.098, 0.060, 0.100, 0.098, 0.088), 0.060)                                 # la órbita
    d = une(d, hueso(X, y, z, 0.070, -0.185, 0.112, 0.180, -0.140, 0.132, 0.026, 0.034), 0.050)                  # el arco de la ceja
    d = une(d, huevo(x, y, z, 0, -0.085, 0.140, 0.135, 0.105, 0.095), 0.075)                                     # la frente, entre los dos
    d = une(d, huevo(X, y, z, 0.176, -0.050, -0.082, 0.046, 0.090, 0.040), 0.050)                                # el carrillo sobre la comisura
    d = une(d, labio(x, y, z, zm + 0.0185, 0.0195 * fin + 0.002, 0.003 * fin - 0.012 * (1 - fin)), 0.030)        # labio de arriba
    return max(d, (zm - z) * 0.9)
@njit(cache=True, fastmath=True)
def abajo(x, y, z):
    """La quijada, en su lugar de boca cerrada."""
    fi = _angulo(x, y); zm = boca_z(fi); fin = suave(1.95, 1.25, abs(fi)); h = max(0.0, zm - z); ro = 0.975 - 0.35 * h - 17.0 * h * h; d = (_herr(x, y) - ro) * 0.195; d = max(d, zm - 0.120 - z, y - 0.06)
    d = une(d, labio(x, y, z, zm - 0.0215, 0.0225 * fin + 0.002, 0.001 * fin - 0.012 * (1 - fin)), 0.030); return max(d, (z - zm) * 0.9)
@njit(cache=True, fastmath=True)
def _cerrar(y, z): a, b = y - QUI[0], z - QUI[1]; return QUI[0] + a * _cA + b * _sA, QUI[1] - a * _sA + b * _cA
@njit(cache=True, fastmath=True)
def cueva(x, y, z):
    """El hueco de la boca (menos de 0 adentro), mitad en el paladar y mitad en la quijada."""
    a = huevo(x, y, z, 0, -0.080, -0.128, 0.180, 0.200, 0.050); yy, zz = _cerrar(y, z); return une(a, huevo(x, yy, zz, 0, -0.080, -0.150, 0.174, 0.198, 0.040), 0.020)
@njit(cache=True, fastmath=True)
def buche_masa(x, y, z):
    """La papada y el buche vacío: cae de la quijada al pecho."""
    d = huevo(x, y, z, 0, 0.000, -0.285, 0.215, 0.205, 0.105); d = une(d, huevo(x, y, z, 0, 0.075, -0.400, 0.250, 0.205, 0.140), 0.090); return une(d, huevo(x, y, z, 0, -0.050, -0.335, 0.165, 0.150, 0.085), 0.060)
@njit(cache=True, fastmath=True)
def cabeza(x, y, z):
    X = abs(x); u = arriba(x, y, z); yy, zz = _cerrar(y, z); l = abajo(x, yy, zz); k = 0.004 + 0.050 * suave(-0.040, 0.030, y)
    d = une(u, l, k); d = quita(d, cueva(x, y, z), 0.010)
    d = une(d, huevo(X, y, z, 0.168, 0.052, -0.135, 0.056, 0.074, 0.105), 0.028)                                 # el músculo de la quijada: ahí termina la boca
    b = buche_masa(x, y, z); d = une(d, max(b, z + 0.205), 0.045)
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
        for i in range(4): s = i * 0.018; d = quita(d, hueso(X, y, z, 0.112 + s * 0.7, -0.240 + s * 0.6, -0.020 - s * 0.55, 0.218, -0.040 + s * 0.5, -0.088 - s * 0.95, 0.0005, 0.0022), 0.0100 - 0.0010 * i)
        for i in range(3): s = i * 0.017; d = quita(d, hueso(X, y, z, 0.222 - s * 0.2, 0.000 + s, -0.120, 0.206 - s * 0.6, 0.004 + s, -0.225 - s * 0.6, 0.0018, 0.0006), 0.0090)
    # labios: arrugas a lo alto
    fi = _angulo(x, y); zm = boca_z(fi); la = suave(0.034, 0.010, abs(z - zm - 0.016)) + suave(0.040, 0.012, abs(zz - boca_z(_angulo(x, yy)) + 0.020)); an = fi + 0.02 * ruido(x * 20, y * 20, z * 20)
    if la > 0 and y < 0.03 and _herr(x, y) > 0.9: d += min(la, 1.0) * (0.0026 * math.sin(an * 47.0 + 7.0 * ruido(x * 7, y * 7, z * 4)) * suave(0.05, 0.5, abs(ruido(x * 12, y * 12, z * 9))) + 0.0020 * ruido(x * 34, y * 34, z * 11) + 0.0030 * ruido(x * 13 + 5, y * 13, z * 8))
    # la papada: pliegues a lo ancho que se juntan y se pierden
    pa = suave(-0.215, -0.270, z) * suave(0.16, 0.02, y); d += pa * 0.0042 * math.sin(z * 120.0 + 5.5 * ruido(x * 4.5, y * 4.5, z * 6.0) + 12.0 * X * X) * suave(0.05, 0.42, abs(ruido(x * 6, y * 6, z * 8 + 4)))
    return d + piel_fina(x, y, z + 1.7, 1.0 - 0.7 * min(1.0, la))
@njit(cache=True, fastmath=True)
def piel_fina(x, y, z, k):
    """La piel de sapa: empedrada, con verrugas de varios tamaños."""
    a, b, q = celdas(x * 26.0 + 0.4 * ruido(x * 11, y * 11, z * 11), y * 26.0, z * 26.0, 4); d = -k * 0.0052 * suave(0.52, 0.16, a) * suave(0.55, 0.72, q) * (0.4 + 0.9 * q)
    a, b, q = celdas(x * 58.0 + 0.5 * ruido(x * 23, y * 23, z * 23), y * 58.0, z * 58.0, 9); d -= k * 0.0016 * suave(0.0, 0.30, b - a) * (0.6 + 0.6 * q)
    return d + k * 0.0022 * fbm(x * 21, y * 21, z * 21, 3)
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
    d = une(d, huevo(x, y, z, 0, 0.175, 1.390, 0.400, 0.265, 0.225), 0.10); d = une(d, huevo(x, y, z, 0, 0.130, 1.520, 0.255, 0.215, 0.150), 0.09); d = une(d, hueso(x, y, z, 0, 0.090, 1.380, 0, -0.090, 1.520, 0.235, 0.205), 0.08)
    d = une(d, v, 0.055)                                                                                         # el vientre se apoya y hace pliegue
    px, pz = giro(X - 0.205, z - 1.100, 0.24); d = une(d, huevo(px, y, pz, 0, -0.165, 0, 0.205, 0.148, 0.112), 0.022)                      # el pecho, vencido sobre el vientre
    d = une(d, huevo(X, y, z, 0.335, 0.020, 1.070, 0.105, 0.160, 0.090), 0.040)                                  # el rollo del costado
    d = une(d, huevo(X, y, z, 0.330, 0.130, 0.860, 0.130, 0.190, 0.085), 0.040); d = une(d, huevo(X, y, z, 0.360, 0.110, 0.640, 0.120, 0.200, 0.100), 0.050)
    return d
@njit(cache=True, fastmath=True)
def brazo(X, y, z):
    ax, ay, az = _ho; bx, by, bz = _co; cx, cy, cz = _mu
    d = huevo(X, y, z, ax + 0.010, ay, az + 0.005, 0.168, 0.172, 0.180); d = une(d, hueso(X, y, z, ax + 0.04, ay + 0.02, az - 0.06, bx, by, bz, 0.142, 0.104), 0.060)
    d = une(d, huevo(X, y, z, 0.565, 0.135, 1.095, 0.112, 0.125, 0.130), 0.050); d = une(d, huevo(X, y, z, bx + 0.006, by + 0.018, bz - 0.004, 0.108, 0.104, 0.104), 0.030)
    d = une(d, hueso(X, y, z, bx, by, bz, cx, cy, cz, 0.104, 0.062), 0.040); d = une(d, huevo(X, y, z, bx - 0.030, by - 0.130, bz - 0.125, 0.092, 0.140, 0.105), 0.050)
    return d
@njit(cache=True, fastmath=True)
def base(x, y, z): return une(carnes(x, y, z), brazo(abs(x), y, z), 0.045)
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
    lo = 1.0 - 0.72 * vi; return d + piel_fina(x, y, z, lo * (1.0 - m)) * (1.0 + 0.5 * suave(1.15, 1.35, z)) + (1.0 - m) * 0.0060 * lo * fbm(x * 7, y * 7, z * 7, 3)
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
    B = [(0.064, -0.004, -0.098), (0.034, -0.024, -0.158), (-0.018, -0.023, -0.164), (-0.066, -0.002, -0.128)]; A = [52, 13, -9, -37]; L = [(0.096, 0.098, 0.235), (0.114, 0.108, 0.272), (0.112, 0.106, 0.264), (0.092, 0.090, 0.222)]; D = [(-34, 26, 40), (-20, 24, 34), (-20, 24, 34), (-30, 26, 38)]; J = np.zeros((4, 4, 3))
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
                e = hueso(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], (0.0265, 0.0235)[k] * g, (0.0225, 0.0225)[k] * g); u = t / l
                # anillos: apretados junto a la coyuntura, flojos en el medio
                ri = max(suave(0.45, 1.0, u), suave(0.42, 0.0, u) * (1.0 if k else 0.4)); e += -0.0042 * g * ri * (0.5 + 0.5 * math.sin(t * 450.0 + 0.8 * ruido(x * 40, y * 40, z * 40 + i))) + 0.0012 * (1 - ri) * ruido(x * 60, y * 60, z * 60); d = une(d, e, 0.0070)
            for k in range(3): b = J[i, k]; d = une(d, bola(x, y, z, b[0], b[1] - 0.0050, b[2], (0.0310, 0.0272, 0.0292)[k] * g), 0.0100)
            # el anillo grueso de donde nace la garra
            a, b = J[i, 2], J[i, 3]; vx, vy, vz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; l = math.sqrt(vx * vx + vy * vy + vz * vz); vx, vy, vz = vx / l, vy / l, vz / l; t = (x - a[0]) * vx + (y - a[1]) * vy + (z - a[2]) * vz; r = math.sqrt(max(0.0, (x - a[0] - vx * t) ** 2 + (y - a[1] - vy * t) ** 2 + (z - a[2] - vz * t) ** 2))
            for k in range(3): d = une(d, math.sqrt((r - (0.0262 - 0.0016 * k) * g) ** 2 + (t - 0.0050 - 0.0125 * k) ** 2) - 0.0082 * g, 0.0040)
        w = 0.0014 * math.sin((z + 0.25 * x) * 330 + 5 * ruido(x * 26, y * 26, z * 26)) * suave(0.05, 0.4, abs(ruido(x * 22, y * 22, z * 14))) * suave(-0.12, -0.04, z); return d + w + 0.0022 * fbm(x * 34, y * 34, z * 34, 3) - 0.0024 * suave(0.40, 0.75, ruido(x * 30 + 9, y * 30, z * 12)) * suave(-0.03, 0.05, z)
    return mano
def garras(J, lados=11, filas=20):
    """Las cuatro garras: cuernos curvos, algo chatos, con sus estrías. uv: alrededor y a lo largo (0 a 1)."""
    V, N, T, U, C, b = [], [], [], [], [], 0
    for i in range(4):
        a, p = J[i, 2], J[i, 3]; d0 = _u(J[i, 2] - J[i, 1]); L = np.linalg.norm(p - a); lat = _u(np.cross(d0, p - a) + 1e-9); q1 = a + d0 * L * 0.36 + _v(0, -0.010, 0); r0 = 0.0290 * (1.0, 1.10, 1.08, 0.92)[i]
        for j in range(filas):
            u = j / (filas - 1); P = (1 - u) ** 2 * (a - d0 * 0.006) + 2 * u * (1 - u) * q1 + u * u * p; t = _u(2 * (1 - u) * (q1 - a) + 2 * u * (p - q1)); w = _u(lat - t * (lat @ t)); h = np.cross(w, t); r = r0 * (1 - u) ** 0.78 * (1 + 0.10 * math.exp(-((u - 0.10) / 0.08) ** 2)) + 0.0007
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
    kk = sorted(set(list(range(0, n - 1, 2)) + [n - 1])) if n > 4 else list(range(n)); js = list(range(0, lados, 2)) if lados >= 8 else list(range(lados)) if lados != 4 else [0, 1, 2, 3]; b = np.array([(kk[i] * lados + js[j], kk[i] * lados + js[(j + 1) % len(js)], kk[i + 1] * lados + js[(j + 1) % len(js)], kk[i + 1] * lados + js[j]) for i in range(len(kk) - 1) for j in range(len(js))]); t2 = np.concatenate([b[:, [0, 1, 2]], b[:, [0, 2, 3]]])
    B = (np.arange(m) * q)[:, None, None]; T = (t1[None] + B).reshape(-1, 3); T2 = (t2[None] + B).reshape(-1, 3); V = V.reshape(-1, 3); N = f.normales_malla(V, T); cen = np.repeat(P.reshape(-1, 3), lados, 0)
    if (N * (V - cen)).sum() < 0: T, T2, N = T[:, ::-1], T2[:, ::-1], -N
    return dict(V=V, N=N, T=T.astype(np.int32), T2=T2.astype(np.int32), th=np.tile(np.arange(lados) / lados, m * n), k=np.repeat(np.tile(np.arange(n) / (n - 1), m), lados), m=np.repeat(np.arange(m), q), eje=cen, r=np.repeat(R.reshape(-1), lados))
def pasar(P, n):
    """Una curva suave por los puntos P (k, 3), con n puntos parejos."""
    from scipy.interpolate import CubicSpline; P = np.asarray(P, float); S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return CubicSpline(S, P)(np.linspace(0, S[-1], n))
def juntar(L, nombre, mat, **k):
    """Varias tandas de tubos en una pieza."""
    o = 0; T, T2 = [], []
    for q in L: T.append(q['T'] + o); T2.append(q['T2'] + o); o += len(q['V'])
    g = lambda c, d=0.0: np.concatenate([np.broadcast_to(np.asarray(q.get(c, d), float), (len(q['V']),) + np.shape(np.asarray(q.get(c, d)))[1:]) for q in L]); p = Pieza(nombre, g('V'), g('N'), np.concatenate(T), mat, uv=np.stack([g('uu'), g('vv')], 1), var=g('var'), calor=g('calor'), **k); p.T2 = np.concatenate(T2); p.eje = np.concatenate([q['eje'] for q in L]); p.lugar = np.concatenate([q.get('lugar', np.zeros((len(q['V']), 2))) for q in L]); return p

# ------------------------------------------------------------------ las raíces con las que se arrastra
NR, NN = 10, 7                                                                        # cuántas y cuántos nodos lleva cada una
_RA = [(-13, 0.97, 0.078), (25, 0.89, 0.068), (62, 0.94, 0.062), (99, 0.86, 0.070), (133, 0.94, 0.066), (171, 0.92, 0.074), (-153, 0.90, 0.064), (-117, 0.96, 0.070), (-81, 0.85, 0.062), (-46, 0.99, 0.074)]   # rumbo (0 al frente, + a su izquierda), largo y grueso
def ejes_raices():
    """El eje de cada raíz (40 puntos): sale de abajo del vientre, baja al piso y se va arrastrando."""
    dado = np.random.default_rng(5); L = []
    for a, la, r in _RA:
        q = math.radians(a); d = _v(math.sin(q), -math.cos(q), 0); n = _v(math.cos(q), math.sin(q), 0); w = (dado.random(4) - 0.5); c = _v(0, 0.045, 0); f0 = 0.27 if abs(a) < 60 else 0.24
        P = [c + d * (f0 - 0.10) + _v(0, 0, 0.275), c + d * (f0 + 0.040) + n * 0.02 * w[0] + _v(0, 0, 0.235), c + d * (f0 + 0.175) + n * 0.06 * w[0] + _v(0, 0, 0.128), c + d * (f0 + 0.300) + n * 0.11 * w[1] + _v(0, 0, 0.056), c + d * (0.62 * la + 0.11) + n * 0.13 * w[2] + _v(0, 0, 0.036), c + d * (0.82 * la + 0.05) + n * 0.10 * (w[3] + w[2]) + _v(0, 0, 0.024), c + d * la + n * 0.20 * w[3] + _v(0, 0, 0.012)]; L.append(pasar(P, 40))
    return np.array(L)
EJ = ejes_raices()
NODOS = EJ[:, np.round(np.linspace(0, 39, NN)).astype(int)]                          # (NR, NN, 3)
def raices(dado):
    """Las diez grandes con sus brazos y sus barbas. `lugar`: (cuál, a qué altura de su eje de 0 a 1)."""
    L = []; s = np.linspace(0, 1, 40); R = np.array([r * (1.02 - 0.52 * s ** 0.8) * np.clip((1.0 - s) / 0.24, 0.0, 1.0) ** 0.62 + 0.004 for _, _, r in _RA]); q = tubos(EJ, R, 16, fibra=0.17, dado=dado, chato=0.90); q['uu'] = q['m'] * 0.37 + q['th'] * 0.42; q['vv'] = q['k'] * 0.95; q['var'] = 0.35 + 0.65 * (1 - q['k']); q['lugar'] = np.stack([q['m'], q['k']], 1); L.append(q)
    for tanda, (n, ns, lados, rr, la) in enumerate(((5, 14, 8, 0.50, (0.24, 0.40)), (9, 9, 5, 0.17, (0.12, 0.24)), (14, 7, 4, 0.080, (0.07, 0.17)))):
        P, RR, lug = [], [], []
        for i in range(NR):
            for j in range(n):
                t = (0.26 + 0.62 * (j + dado.random()) / n) if tanda == 0 else 0.16 + 0.80 * dado.random(); k = t * 39; k0 = int(k); c = EJ[i, k0] + (EJ[i, min(39, k0 + 1)] - EJ[i, k0]) * (k - k0); e = _u(EJ[i, min(39, k0 + 1)] - EJ[i, k0]); lat = _u(np.cross(e, _v(0, 0, 1))) * (1 if (j + i) % 2 else -1); ab = math.radians(26 + 34 * dado.random()); le = (la[0] + (la[1] - la[0]) * dado.random()) * (1.15 - 0.45 * t); d = e * math.cos(ab) + lat * math.sin(ab); r0 = np.interp(t, s, R[i]); ba = 1.0 if tanda == 0 else 0.4 + 1.2 * dado.random(); w = (dado.random(3) - 0.5) * 0.55
                q0 = c - d * r0 * 0.2; pts = [q0]; p = q0 + lat * r0 * 0.35
                for m in range(4):
                    p = p + d * le / 4 + lat * w[min(m, 2)] * le * 0.28; pts.append(_v(p[0], p[1], max(p[2] * (1 - 0.42 * ba * (m + 1) / 2) + (0.012 if tanda else 0) * math.sin(m * 2 + j), (0.018 if tanda == 0 else 0.006) * (1 - m * 0.18))))
                P.append(pasar(pts, ns)); u = np.linspace(0, 1, ns); RR.append(np.maximum(r0 * rr * (0.8 + 0.4 * dado.random()) * (1 - u) ** 0.72 + 0.0016, 0.0016) if tanda == 0 else (0.0125 if tanda == 1 else 0.0062) * (0.7 + 0.6 * dado.random()) * (1 - u) ** 0.7 + 0.0012); lug.append((i, t, le * 0.55))
        q = tubos(np.array(P), np.array(RR), lados, fibra=0.16 if tanda == 0 else 0.0, dado=dado); lug = np.array(lug)[q['m']]; q['uu'] = q['m'] * 0.173 + q['th'] * (0.20 if tanda == 0 else 0.06); q['vv'] = q['k'] * 0.35 + lug[:, 1]; q['var'] = 0.30 + 0.4 * (1 - lug[:, 1]); q['lugar'] = np.stack([lug[:, 0], np.clip(lug[:, 1] + q['k'] * lug[:, 2], 0, 1)], 1); L.append(q)
    return juntar(L, 'raices', 1)

# ------------------------------------------------------------------ el ruedo: raíces y algas que cuelgan de las caderas y la espalda y se arrastran
@njit(fastmath=True)
def _perfil(na, nz):
    """A qué distancia del eje queda la piel (sin brazos) para cada rumbo y altura."""
    o = np.zeros((na, nz))
    for i in range(na):
        a = i / na * 6.2831853; dx, dy = math.sin(a), -math.cos(a)
        for j in range(nz):
            z = 0.02 + j / (nz - 1) * 1.1; r = 0.95
            for _ in range(80):
                q = carnes(dx * r, 0.045 + dy * r, z)
                if q < 0.001 or r < 0.02: break
                r -= max(0.003, q * 0.75)
            o[i, j] = max(r, 0.0)
    return o
PERF = _perfil(48, 56)
def piel_en(a, z):
    """Radio de la piel en el rumbo `a` (vueltas, 0 al frente) y la altura z."""
    x = (np.asarray(a) % 1.0) * 48; y = np.clip((np.asarray(z) - 0.02) / 1.1, 0, 0.9999) * 55; i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - i, y - j; i2 = (i + 1) % 48; i = i % 48; return (PERF[i, j] * (1 - u) + PERF[i2, j] * u) * (1 - v) + (PERF[i, j + 1] * (1 - u) + PERF[i2, j + 1] * u) * v
def alto_ruedo(a):
    """De qué altura cuelga el ruedo en cada rumbo: bajo el vientre adelante, de la cintura atrás."""
    c = np.cos(np.asarray(a) * 2 * np.pi); return 0.44 + 0.44 * _sm(0.62, -0.25, c) + 0.04 * np.sin(np.asarray(a) * 2 * np.pi * 5)
def ruedo(a, v, sale=0.0):
    """La superficie del ruedo: a vueltas (0 al frente, + a su izquierda), v de 0 (arriba) a 1 (el piso)."""
    a, v = np.broadcast_arrays(np.asarray(a, float), np.asarray(v, float)); zt = alto_ruedo(a); z = zt + (0.014 - zt) * v; r0 = piel_en(a, zt); r1 = np.maximum(0.62, r0 + 0.10) + 0.05 * np.sin(a * 2 * np.pi * 3 + 1); r = np.maximum(piel_en(a, np.maximum(z, 0.30)) * (z > 0.24) + 0.010, r0 + (r1 - r0) * v ** 1.5) + sale; q = a * 2 * np.pi; return np.stack([np.sin(q) * r, 0.045 - np.cos(q) * r, z], -1)
def ruedo_hilos(dado):
    L = []
    for n, ns, lados, r0, fi in ((92, 12, 6, 0.0165, 0.16), (290, 9, 4, 0.0066, 0.0)):
        a = (np.arange(n) + 0.8 * dado.random(n)) / n if fi else dado.random(n); a = a - (0.055 if fi else 0.03) * np.sin(a * 2 * np.pi); fr = np.cos(a * 2 * np.pi) > 0.55; v0 = np.where(dado.random(n) < 0.6, -0.02, 0.35 * dado.random(n)); v1 = 0.72 + 0.32 * dado.random(n); u = np.linspace(0, 1, ns)[None]; v = v0[:, None] + (v1 - v0)[:, None] * u; fa, k = dado.random((n, 1)) * 6.28, 1.5 + 2.5 * dado.random((n, 1)); am = (0.011 if fi else 0.017) * (0.5 + dado.random((n, 1))); aa = a[:, None] + am * np.sin(fa + u * k * 3.14) * np.minimum(1, u * 2.5) + 0.05 * (dado.random((n, 1)) - 0.5) * u
        P = ruedo(aa, np.clip(v, 0, 1), (0.004 if fi else 0.016) + 0.020 * dado.random((n, 1)) * (0.3 + u) + 0.010 * np.sin(fa * 2 + u * 9)); P[..., 2] = np.maximum(P[..., 2] - 0.0 * u, 0.008); R = r0 * (0.55 + 0.9 * dado.random((n, 1))) * (1 - 0.75 * u ** 1.3); q = tubos(P, R, lados, fibra=fi, dado=dado); q['uu'] = q['m'] * 0.211 + q['th'] * (0.12 if fi else 0.04); q['vv'] = q['k'] * 0.6; q['var'] = 0.4 + 0.5 * dado.random(n)[q['m']]; q['calor'] = np.zeros(1); q['lugar'] = np.stack([np.repeat((aa % 1.0).reshape(-1), lados), np.repeat(np.clip(v, 0, 1).reshape(-1), lados)], 1); q['calor'] = np.zeros(len(q['V'])); L.append(q)
    return L

# ------------------------------------------------------------------ el pelo: algas empapadas que caen del cráneo a los hombros, el pecho y la espalda
NPU, NPV, NPF = 15, 7, 64                                                             # columnas, filas y puntos de cada guía
@njit(fastmath=True)
def _todo(x, y, z): return min(cabeza(x - CAB[0], y - CAB[1], z - CAB[2]), base(x, y, z))
@njit(parallel=True, fastmath=True)
def _soltar(P, L, fijo, aire, vueltas):
    """Cuerdas que caen y se apoyan: largo fijo, peso y la piel que no se atraviesa."""
    m, n = P.shape[0], P.shape[1]; e = 0.006
    for i in prange(m):
        Q = P[i].copy()
        for it in range(vueltas):
            for k in range(fijo, n): P[i, k, 0] += (P[i, k, 0] - Q[k, 0]) * 0.86; P[i, k, 1] += (P[i, k, 1] - Q[k, 1]) * 0.86; q2 = P[i, k, 2]; P[i, k, 2] += (P[i, k, 2] - Q[k, 2]) * 0.86 - 0.0011; Q[k, 2] = q2
            for r in range(5):
                for k in range(max(1, fijo), n):
                    a = P[i, k] - P[i, k - 1]; l = math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) + 1e-9; w = (l - L[i]) / l
                    if k - 1 < fijo: P[i, k] -= a * w
                    else: P[i, k] -= a * w * 0.62; P[i, k - 1] += a * w * 0.38
                for k in range(fijo, n):
                    x, y, z = P[i, k]; d = _todo(x, y, z)
                    if d < aire:
                        gx, gy, gz = _todo(x + e, y, z) - d, _todo(x, y + e, z) - d, _todo(x, y, z + e) - d; g = math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; w = aire - d; P[i, k, 0] += gx / g * w; P[i, k, 1] += gy / g * w; P[i, k, 2] += gz / g * w
    return P
def _guias():
    """Las guías del pelo (NPU x NPF puntos): del remolino por el cráneo hasta el borde, y de ahí cuelgan."""
    P = np.zeros((NPU, NPF, 3)); LG = np.zeros(NPU); C = CAB + _v(0, 0.020, 0.262)
    for i in range(NPU):
        u = i / (NPU - 1) * 2 - 1; a = math.radians(124 * np.sign(u) * abs(u) ** 0.92); d = _v(math.sin(a), math.cos(a), 0); la = 0.92 - 0.10 * abs(u) + 0.10 * math.cos(u * 9.0) * 0.5; LG[i] = la / (NPF - 1); p = C.copy(); P[i, 0] = p
        for k in range(1, NPF):   # pegada al cráneo hasta el borde
            q = p + d * LG[i]; z = CAB[2] + 0.052 + 0.205 * math.sqrt(max(0.02, 1 - ((q[0]) / 0.222) ** 2 - ((q[1] - CAB[1] - 0.052) / 0.216) ** 2)); q[2] = z if k * LG[i] < 0.30 else p[2] - LG[i]; v = q - p; p = p + _u(v) * LG[i]; P[i, k] = p
    P = _soltar(P, LG, int(0.10 * NPF), 0.016, 900); return P, LG
_ruta = f'{DIR}/guias.npz'
def guias():
    import hashlib; h = hashlib.sha1(); f._firma(_todo, h, set()); f._firma(_soltar, h, set()); import inspect; h.update(inspect.getsource(_guias).encode()); k = h.hexdigest()
    if os.path.exists(_ruta) and str(np.load(_ruta)['k']) == k: return np.load(_ruta)['P']
    P, _ = _guias(); os.makedirs(DIR, exist_ok=True); np.savez(_ruta, P=P, k=k); return P
def pelo_en(G, u, v):
    """El manto del pelo: u de 0 (su sien derecha) a 1 (la izquierda) por atrás, v de 0 (el remolino) a 1 (la punta)."""
    x = np.clip(u, 0, 1) * (NPU - 1); y = np.clip(v, 0, 1) * (NPF - 1); i = np.minimum(np.floor(x).astype(int), NPU - 2); j = np.minimum(np.floor(y).astype(int), NPF - 2); a, b = (x - i)[..., None], (y - j)[..., None]; a2 = a * a * (3 - 2 * a); return (G[i, j] * (1 - a2) + G[i + 1, j] * a2) * (1 - b) + (G[i, j + 1] * (1 - a2) + G[i + 1, j + 1] * a2) * b
def pelo(dado, G):
    """Las mechas (tubos finos que nacen en todo el cráneo) y la masa mojada de abajo."""
    fu = CAB + _v(0, 0.04, -0.06); L = []; C = f._campos(_todo)
    for n, ns, lados, r0, sale in ((150, 13, 5, 0.0092, 0.010), (430, 11, 4, 0.0056, 0.020)):
        u = dado.random(n); u = np.where(dado.random(n) < 0.34, np.where(u < 0.5, u * 0.34, 1 - (1 - u) * 0.34), u); v0 = 0.02 + 0.24 * dado.random(n) ** 0.8; v1 = 0.55 + 0.47 * dado.random(n) ** 0.8; w = np.linspace(0, 1, ns)[None]; v = v0[:, None] + (v1 - v0)[:, None] * w; fa, k = dado.random((n, 1)) * 6.28, 2.0 + 5.0 * dado.random((n, 1)); du = 0.016 * (0.4 + dado.random((n, 1))) * np.sin(fa + v * k * 3.14) * _sm(0.10, 0.5, v) + 0.05 * (dado.random((n, 1)) - 0.5) * _sm(0.2, 1.0, v)
        uu = np.clip(u[:, None] + du, 0, 1); P = pelo_en(G, uu, v); o = _u((P - fu) * [1, 1, 0.35]); ca = (0.002 + sale * dado.random((n, 1)) ** 1.5) * (0.6 + 0.9 * _sm(0.15, 0.8, v)) + 0.018 * dado.random((n, 1)) ** 4 * _sm(0.4, 1, v); P = P + o * ca[..., None]; P = P + np.stack([0.010 * np.sin(fa * 3 + v * 17), 0.010 * np.sin(fa * 5 + v * 14), 0 * v], -1) * _sm(0.25, 0.9, v)[..., None]
        q = P.reshape(-1, 3)
        for _ in range(3): d = C[3](q); N = C[2](q, 0.006); q = q + N * np.clip(0.006 - d, 0, 0.03)[:, None]
        P = q.reshape(P.shape); R = r0 * (0.6 + 0.8 * dado.random((n, 1))) * (0.35 + 0.65 * _sm(0.0, 0.12, w)) * (1 - 0.80 * w ** 2.2); q = tubos(P, R, lados, ref=np.broadcast_to(o, P.shape)); q['uu'] = q['m'] * 0.137 + q['th'] * 0.03; q['vv'] = np.repeat(v.reshape(-1), lados) * 0.9; q['var'] = dado.random(n)[q['m']]; q['calor'] = np.zeros(len(q['V'])); q['lugar'] = np.stack([np.repeat(uu.reshape(-1), lados), np.repeat(v.reshape(-1), lados)], 1); L.append(q)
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
        for h in range(1 + (dado.random() < 0.45)):
            p, n = _al_cuerpo(o + dado.normal(size=3) * 0.03 * h, _u(d) + dado.normal(size=3) * 0.22, t=0.75); l0 = la * (0.38 + 0.62 * dado.random() ** 1.4) * (0.6 if h else 1.0); c = _u(np.cross(n, _v(0, 0, 1)) + 1e-6) * (dado.random() - 0.5) * 2.0 + _v(0, 0, -0.5 + 1.7 * dado.random()); zi = [_u(dado.normal(size=3)) * l0 * 0.10 for _ in range(3)]; r0 = 0.0110 + 0.060 * l0; pts = [p - n * 0.02, p + n * l0 * 0.34 + zi[0], p + n * l0 * 0.62 + c * l0 * 0.16 + zi[1], p + n * l0 * 0.80 + c * l0 * 0.42 + zi[2], p + n * l0 * 0.70 + c * l0 * 0.74]; e = pasar(pts, 11); P.append(e); u = np.linspace(0, 1, 11); R.append(r0 * (1 - u) ** 0.72 * (1 + 0.12 * np.sin(u * 17 + l0 * 90)) + 0.0009); l1.append(p)
            for j in range(3 if l0 > 0.10 else 2): t = 2 + int(dado.random() * 6); q = e[t]; d2 = _u(_u(e[t + 1] - e[t - 1]) * 0.35 + _u(dado.normal(size=3)) * 1.0 + n * 0.3); l_ = l0 * (0.24 + 0.34 * dado.random()); P2.append(pasar([q, q + d2 * l_ * 0.5, q + d2 * l_ + c * l_ * 0.45], 5)); v = np.linspace(0, 1, 5); R2.append(R[-1][t] * 0.80 * (1 - v) ** 0.85 + 0.0007); l2.append(p)
    L = [tubos(np.array(P), np.array(R), 7, fibra=0.14, dado=dado), tubos(np.array(P2), np.array(R2), 5)]
    for q, l in zip(L, (l1, l2)): q['uu'] = q['m'] * 0.31 + q['th'] * 0.09; q['vv'] = q['k'] * 0.2; q['var'] = 0.15 * np.ones(len(q['V'])); q['raiz'] = np.array(l)[q['m']]
    p = juntar(L, 'espinas', 1); p.raiz = np.concatenate([q['raiz'] for q in L]); return p
def _pegar(P, fn, alto):
    """Lleva cada punto a la piel (y `alto` por encima)."""
    c = f._campos(fn)
    for _ in range(7): d = c[3](P); N = c[2](P, 0.006); P = P - N * np.clip(d - alto, -0.05, 0.05)[:, None]
    return P
def bejucos(dado):
    """Los que le cruzan el pecho y el vientre, y los que se le enroscan en los brazos."""
    C = [[(-0.20, -0.20, 1.40), (-0.17, -0.30, 1.22), (-0.10, -0.40, 1.08), (-0.13, -0.52, 0.94), (-0.06, -0.60, 0.80), (0.02, -0.60, 0.62), (0.05, -0.52, 0.46), (0.02, -0.40, 0.36)], [(-0.10, -0.40, 1.08), (-0.24, -0.40, 1.00), (-0.36, -0.26, 0.98), (-0.44, -0.10, 0.90)], [(-0.13, -0.52, 0.94), (-0.27, -0.50, 0.84), (-0.36, -0.42, 0.70), (-0.33, -0.40, 0.52), (-0.22, -0.40, 0.38)], [(0.18, -0.20, 1.38), (0.21, -0.31, 1.20), (0.13, -0.42, 1.06), (0.20, -0.52, 0.92), (0.15, -0.60, 0.76), (0.24, -0.55, 0.60), (0.20, -0.46, 0.44), (0.22, -0.34, 0.36)], [(0.20, -0.52, 0.92), (0.35, -0.38, 0.88), (0.43, -0.18, 0.80), (0.44, 0.00, 0.66)], [(-0.06, -0.60, 0.80), (0.06, -0.62, 0.88), (0.15, -0.60, 0.76)], [(-0.30, -0.44, 0.40), (-0.38, -0.36, 0.56), (-0.42, -0.24, 0.72), (-0.43, -0.10, 0.90), (-0.36, -0.02, 1.08)], [(0.30, -0.44, 0.40), (0.40, -0.32, 0.58), (0.44, -0.16, 0.78), (0.40, -0.04, 1.00), (0.33, -0.02, 1.18)], [(0.02, -0.60, 0.62), (-0.12, -0.60, 0.56), (-0.20, -0.50, 0.42)], [(-0.36, -0.42, 0.70), (-0.24, -0.55, 0.66), (-0.12, -0.60, 0.56)], [(0.0, -0.36, 1.22), (0.05, -0.36, 1.10), (0.0, -0.50, 0.98), (0.06, -0.62, 0.88)]]
    P, R = [], []
    for i, c in enumerate(C):
        e = pasar(c, 34); e = e + np.stack([0.012 * np.sin(np.linspace(0, 9 + i, 34) + i), 0 * e[:, 0], 0.010 * np.sin(np.linspace(0, 11 + i, 34) * 1.3 + 2 * i)], 1); e = _pegar(e, base, 0.0045); P.append(e); u = np.linspace(0, 1, 34); r0 = 0.0125 if len(c) > 6 else 0.0085; R.append(r0 * (0.55 + 0.45 * np.minimum(1, (1 - u) * 1.6)) * np.minimum(1, 0.25 + (1 - u) * 4) * (1 + 0.16 * np.sin(u * 40 + i)))
    for s_ in (1, -1):
        for A, B, t0, t1, vu, r, rb in ((HOM, COD, 0.15, 1.05, 1.35, 0.0100, 0.17), (HOM, COD, 0.45, 0.95, -0.9, 0.0075, 0.17), (COD, MUN, 0.05, 0.92, 1.15, 0.0085, 0.13), (COD, MUN, 0.45, 1.05, -0.8, 0.0062, 0.11)):
            u = np.linspace(0, 1, 34); t = t0 + (t1 - t0) * u; ax = _u(B - A); w = _u(np.cross(ax, _v(0.2, 1, 0.1))); h = np.cross(ax, w); an = u * vu * 2 * np.pi + r * 900; e = (A + (B - A) * t[:, None] + (w * np.cos(an)[:, None] + h * np.sin(an)[:, None]) * rb) * [s_, 1, 1]; e = _pegar(e, base, 0.0035); P.append(e); R.append(r * (0.45 + 0.55 * np.sin(np.clip(u, 0.04, 0.96) * np.pi) ** 0.5) * (1 + 0.14 * np.sin(u * 37)))
    q = tubos(np.array(P), np.array(R), 6, fibra=0.12, dado=dado); q['uu'] = q['m'] * 0.29 + q['th'] * 0.07; q['vv'] = q['k'] * 0.9; q['var'] = 0.10 * np.ones(len(q['V'])); return juntar([q], 'bejucos', 1)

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
            dado = np.random.default_rng(3); PZ = [raices(dado), juntar(ruedo_hilos(dado), 'ruedo', 1), espinas(dado), bejucos(dado), *pelo(dado, guias())]; L += [(p.V, p.N, p.T, *COLOR[int(p.mat[0])]) for p in PZ]; print({p.nombre: (len(p.V), len(p.T), len(getattr(p, 'T2', []))) for p in PZ})
        retrato(L, f'{DIR}/cuerpo.png')
    if q == 'mano':
        L = []
        for l, a_, b_ in manos()[:1]: L += [(*a_, *COLOR[0]), (*b_[:3], *COLOR[3])]
        c = MUN * [-1, 1, 1] + _v(0, -0.09, -0.22); k = [(tuple(c + _v(*p)), col, e, r) for p, col, e, r in (((-1.2, -1.4, 1.2), (1, 0.97, 0.86), 24, 0.3), ((1.3, 0.4, 0.4), (0.35, 1, 0.35), 24, 0.3), ((-0.4, 1.3, 0.8), (0.35, 0.9, 0.7), 16, 0.3))]
        mira(L, f'{DIR}/mano.png', [(tuple(c + _v(-0.85, -1.05, 0.10)), tuple(c)), (tuple(c + _v(1.0, -0.8, 0.25)), tuple(c)), (tuple(c + _v(-0.7, -0.7, 1.0)), tuple(c))], tam=(460, 620), lente=62, muestras=12, luces=k)
