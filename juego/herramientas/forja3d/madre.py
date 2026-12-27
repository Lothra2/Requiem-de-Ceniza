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
CAB = _v(0, -0.252, 1.672)                                                            # el centro de la cabeza: hundida entre los hombros y echada hacia adelante
OJO = (0.0960, -0.1440, 0.0400); RO = 0.0440                                          # el globo, visto desde el centro de la cabeza
_a = math.radians(17); DOJO = _u(_v(math.sin(_a), -math.cos(_a), 0.03))               # hacia dónde mira en reposo
UOJO = _u(np.cross(DOJO, _v(0, 0, 1))); UOJO = UOJO if UOJO[0] > 0 else -UOJO; VOJO = np.cross(UOJO, DOJO); VOJO = VOJO if VOJO[2] > 0 else -VOJO
_DO, _UO, _VO = (tuple(float(q) for q in w) for w in (DOJO, UOJO, VOJO))
QUI = (0.010, -0.135); ABRE = math.radians(14)                                        # la bisagra de la quijada (y, z) y cuánto se esculpe abierta
_cA, _sA = math.cos(ABRE), math.sin(ABRE)
BA, BB, BY = 0.128, 0.188, -0.072                                                     # la herradura de la boca: medio ancho, medio largo y su centro
# ------------------------------------------------------------------ la cabeza: mitad mujer, mitad rana
@njit(cache=True, fastmath=True)
def boca_z(fi):
    """La línea de la boca: un arco alto al medio y vencido en las puntas."""
    s = min(1.0, abs(fi) / 1.30); return -0.0900 - 0.0940 * s ** 1.80 + 0.0020 * math.cos(fi * 7.0) * suave(1.0, 0.2, abs(fi))
@njit(cache=True, fastmath=True)
def boca_zl(fi): return boca_z(fi) + 0.0200 * suave(1.0, 0.0, abs(fi))                # la de abajo: el labio sube al medio, y al abrirse queda vencido como el de arriba
@njit(cache=True, fastmath=True)
def _herr(x, y): return math.sqrt((x / BA) ** 2 + ((y - BY) / BB) ** 2)
@njit(cache=True, fastmath=True)
def labio(x, y, z, zc, r, sale):
    """Un rollo de carne a lo largo de la herradura, que se pierde en la comisura."""
    q = (_herr(x, y) - 1.0) * 0.158 - sale; return math.sqrt(q * q + (z - zc) ** 2) - r
@njit(cache=True, fastmath=True)
def ojo_local(X, y, z):
    px, py, pz = X - OJO[0], y - OJO[1], z - OJO[2]
    return px * _UO[0] + py * _UO[1] + pz * _UO[2], px * _VO[0] + py * _VO[1] + pz * _VO[2], px * _DO[0] + py * _DO[1] + pz * _DO[2]
@njit(cache=True, fastmath=True)
def _angulo(x, y): return math.atan2(x / BA, -(y - BY) / BB)
@njit(cache=True, fastmath=True)
def arriba(x, y, z):
    X = abs(x); fi = _angulo(x, y); zm = boca_z(fi); fin = suave(1.40, 0.90, abs(fi))
    d = huevo(x, y, z, 0, 0.045, 0.072, 0.170, 0.196, 0.178)                                                     # cráneo
    d = une(d, huevo(x, y, z, 0, -0.068, 0.126, 0.146, 0.114, 0.104), 0.055)                                     # la frente, ancha y alta
    d = une(d, huevo(X, y, z, 0.112, -0.062, 0.040, 0.062, 0.088, 0.070), 0.040)                                 # la sien
    d = une(d, huevo(X, y, z, 0.110, -0.112, -0.022, 0.060, 0.070, 0.050), 0.040)                                # el pómulo
    h = max(0.0, z - zm); ro = 0.985 - 0.5 * h - 9.0 * h * h; m = cruza(cruza((_herr(x, y) - ro) * 0.140, z - 0.020, 0.060), y - 0.020, 0.070); d = une(d, m, 0.050)       # la cara sube de la herradura
    d = une(d, huevo(X, y, z, 0.098, -0.066, -0.092, 0.062, 0.100, 0.096), 0.045)                                # los cachetes, por fuera de la boca
    d = une(d, huevo(x, y, z, 0, -0.176, -0.056, 0.092, 0.080, 0.050), 0.050)                                    # el labio largo, abombado como de rana
    d = une(d, hueso(X, y, z, 0.020, -0.194, 0.062, 0.098, -0.170, 0.096, 0.0240, 0.0250), 0.030); d = une(d, hueso(X, y, z, 0.098, -0.170, 0.096, 0.158, -0.108, 0.078, 0.0250, 0.0130), 0.034)                # el arco de la ceja, que baja al entrecejo
    d = une(d, huevo(X, y, z, 0.118, -0.112, -0.112, 0.038, 0.056, 0.060), 0.040)                                # el cachete caído sobre la comisura
    d = une(d, labio(x, y, z, zm + 0.0110, 0.0125 * fin + 0.002, 0.0030 * fin - 0.012 * (1 - fin)), 0.024)        # labio de arriba
    return max(d, (zm - z) * 0.9)
@njit(cache=True, fastmath=True)
def abajo(x, y, z):
    """La quijada, en su lugar de boca cerrada."""
    X = abs(x); fi = _angulo(x, y); zm = boca_zl(fi); fin = suave(1.40, 0.90, abs(fi)); h = max(0.0, zm - z); ro = 0.955 - 0.20 * h - 20.0 * h * h; d = cruza(cruza((_herr(x, y) - ro) * 0.140, (zm - 0.108 - z) * 0.9, 0.040), y - 0.030, 0.070)
    d = une(d, hueso(X, y, z, 0.112, 0.000, -0.140, 0.052, -0.176, -0.158, 0.0420, 0.0360), 0.040)               # el hueso de la quijada
    d = une(d, huevo(x, y, z, 0, -0.212, -0.158, 0.070, 0.056, 0.050), 0.026)                                    # el mentón, corto y redondo
    d = une(d, labio(x, y, z, zm - 0.0150, 0.0150 * fin + 0.002, (0.0010 + 0.0060 * suave(0.75, 0.0, abs(fi))) * fin - 0.012 * (1 - fin)), 0.020); return max(d, (z - zm) * 0.9)
@njit(cache=True, fastmath=True)
def _cerrar(y, z): a, b = y - QUI[0], z - QUI[1]; return QUI[0] + a * _cA + b * _sA, QUI[1] - a * _sA + b * _cA
@njit(cache=True, fastmath=True)
def cueva(x, y, z):
    """El hueco de la boca (menos de 0 adentro), mitad en el paladar y mitad en la quijada."""
    c = 0.080 * (x / 0.108) ** 2; a = huevo(x, y, z + c, 0, -0.105, -0.100, 0.104, 0.146, 0.032); yy, zz = _cerrar(y, z); return une(a, huevo(x, yy, zz + c, 0, -0.112, -0.092, 0.098, 0.136, 0.026), 0.018)
@njit(cache=True, fastmath=True)
def buche_masa(x, y, z):
    """El cuello de vieja, ancho y arrugado, y la papada mojada: cae del mentón al pecho."""
    d = hueso(x, y, z, 0, 0.066, -0.120, 0, 0.225, -0.385, 0.088, 0.128); d = une(d, huevo(x, y, z, 0, -0.034, -0.250, 0.076, 0.080, 0.044), 0.055); return une(d, huevo(x, y, z, 0, 0.052, -0.325, 0.088, 0.096, 0.080), 0.070)
@njit(cache=True, fastmath=True)
def oreja(X, y, z):
    px, py, pz = X - 0.1700, y - 0.0220, z + 0.0080; py, pz = giro(py, pz, -0.24); px, py = giro(px, py, 0.26); r = math.sqrt(((py + 0.10 * pz) / (0.0255 + 0.10 * pz)) ** 2 + ((pz - 0.004) / 0.0450) ** 2)
    d = huevo(px, py, pz, 0, 0.002, 0, 0.0100, 0.0270, 0.0440); d = une(d, math.sqrt((r - 0.94) ** 2 * 0.0009 + (px - 0.0100) ** 2) - 0.0052, 0.005); d = quita(d, huevo(px, py, pz, 0.0140, -0.0030, 0.0020, 0.0110, 0.0130, 0.0230), 0.005); d = une(d, huevo(px, py, pz, 0.0060, -0.0200, -0.0040, 0.0070, 0.0070, 0.0100), 0.006); return une(d, huevo(px, py, pz, 0.0050, -0.0080, -0.0420, 0.0080, 0.0110, 0.0130), 0.008)
@njit(cache=True, fastmath=True)
def _tramo2(x, y, ax, ay, bx, by): dx, dy = bx - ax, by - ay; t = min(1.0, max(0.0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return math.sqrt((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2)
@njit(cache=True, fastmath=True)
def cabeza(x, y, z):
    X = abs(x); u = arriba(x, y, z); yy, zz = _cerrar(y, z); l = abajo(x, yy, zz); k = 0.004 + 0.100 * suave(-0.165, -0.085, y)
    d = une(u, l, k); d = quita(d, cueva(x, y, z), 0.010)
    b = buche_masa(x, y, z); d = une(d, max(b, z + 0.150 - 0.45 * (y + 0.02)), 0.036); d = une(d, oreja(X, y, z), 0.012)
    # la cuenca: hundida, y adentro el globo con su párpado grueso
    a, v, w = ojo_local(X, y, z); g = math.sqrt(a * a + v * v + w * w); q = math.sqrt((a / 1.06) ** 2 + (v / 1.0) ** 2)
    d = quita(d, huevo(a, v, w, 0.002, -0.002, 0.048, 0.0640, 0.0540, 0.0400), 0.030); vo = v + 0.12 * a + 0.0015; th = math.atan2(vo, a)
    d = une(d, g - RO - 0.0085, 0.016); rb = 0.0385 + 0.0022 * math.cos(2 * th) + 0.0008 * ruido(math.cos(th) * 2.2, math.sin(th) * 2.2, 5.0); qo = math.sqrt(a * a + vo * vo); gr = 0.0074 + 0.0036 * suave(-0.2, 0.9, math.sin(th)) + 0.0014 * suave(0.0, -0.9, math.sin(th))
    d = une(d, math.sqrt((qo - rb - 0.004) ** 2 + ((w - 0.0205) * 0.85) ** 2) - gr, 0.0080)
    ab = max(qo - rb + 0.0062 - 0.12 * max(0.0, w - 0.02), 0.004 - w); d = quita(d, ab, 0.0045); d = quita(d, g - RO - 0.0010, 0.0010)
    if w > -0.03:   # las ojeras: anillos de piel vencida, sobre todo por debajo
        r = q + 0.009 * ruido(a * 15, v * 15, w * 15 + 3.0) + 0.10 * max(0.0, -v) * 0.35; ba = 0.25 + 1.00 * suave(0.012, -0.030, v); en = suave(0.047, 0.056, r) * suave(0.108, 0.066, r) * suave(-0.02, 0.012, w); d += en * ba * 0.0050 * math.sin(r * 470.0 + 2.6 * ruido(a * 11, v * 11, 1.0)) * (0.55 + 0.75 * abs(ruido(a * 14, v * 14, 7.0)))
    # la nariz comida: el puente ancho y chato, y dos huecos
    d = une(d, hueso(x, y, z, 0, -0.172, 0.060, 0, -0.226, 0.002, 0.0300, 0.0220), 0.030); d = une(d, huevo(x, y, z, 0, -0.243, -0.0040, 0.0200, 0.0150, 0.0120), 0.012); d = une(d, huevo(X, y, z, 0.0245, -0.2330, -0.0125, 0.0150, 0.0165, 0.0130), 0.010)
    e1, e2 = giro(X - 0.0150, z + 0.0170, 0.60); d = quita(d, huevo(e1, y, e2, 0, -0.2540, 0, 0.0082, 0.0240, 0.0125), 0.0040)
    if y < 0.06:
        # el entrecejo: dos surcos parados y el músculo que lo frunce
        d = une(d, hueso(X, y, z, 0.022, -0.196, 0.076, 0.066, -0.186, 0.098, 0.0120, 0.0090), 0.014); d = quita(d, hueso(X, y, z, 0.0095, -0.216, 0.052, 0.0135, -0.198, 0.126, 0.0010, 0.0008), 0.0095); d = quita(d, hueso(X, y, z, 0.040, -0.206, 0.112, 0.090, -0.186, 0.132, 0.0006, 0.0006), 0.0070)
        # los pliegues de la nariz a la comisura (medidos sobre la cara desenrollada), y los que la rodean hacia la quijada
        s_ = 0.22 * math.atan2(X, -(y - 0.005)) + 0.006 * ruido(x * 13, y * 13, z * 13); zz_ = z + 0.006 * ruido(x * 13 + 7, y * 13, z * 13); at = suave(0.03, 0.05, s_) * suave(-0.09, -0.16, y - 0.30 * X)
        for i in range(4):
            o = i * 0.0165; q1 = _tramo2(s_, zz_, 0.032 + o * 0.7, -0.018 + o * 0.15, 0.088 + o, -0.054 - o * 0.25); q2 = _tramo2(s_, zz_, 0.088 + o, -0.054 - o * 0.25, 0.158 + o * 0.7, -0.150 - o * 0.6); q3 = min(q1, q2)
            d += at * ((0.0125, 0.0080, 0.0060, 0.0045)[i] * math.exp(-(q3 / (0.0050 - 0.0005 * i)) ** 2) - 0.0030 * math.exp(-((q3 - 0.0100) / 0.0060) ** 2))
        for i in range(3): s = i * 0.0140; d = quita(d, hueso(X, y, z, 0.128 + s * 0.6, -0.138 + s, -0.176, 0.086 + s * 0.5, -0.168 + s, -0.236 - s * 0.3, 0.0022, 0.0005), 0.0100 - 0.0015 * i)
        # la frente arrugada: renglones que se quiebran
        fr = suave(0.112, 0.138, z) * suave(0.232, 0.205, z) * suave(0.150, 0.110, X); d += fr * 0.0034 * math.sin(z * 330.0 - 14.0 * X * X * 30.0 + 3.2 * ruido(x * 13, y * 9, z * 9)) * suave(0.02, 0.38, abs(ruido(x * 9, y * 9, z * 15 + 2)))
    # labios: arrugas a lo alto, y las del labio largo que bajan a la boca
    fi = _angulo(x, y); zm = boca_z(fi); la = suave(0.028, 0.008, abs(z - zm - 0.012)) + suave(0.034, 0.010, abs(zz - boca_zl(_angulo(x, yy)) + 0.016)); an = fi + 0.02 * ruido(x * 20, y * 20, z * 20)
    if y < -0.02 and _herr(x, y) > 0.86:
        la = min(la, 1.0); al = suave(0.075, 0.020, abs(z - zm - 0.030)); d += max(la, 0.65 * al) * (0.0015 * math.sin(an * 58.0 + 9.0 * ruido(x * 11, y * 11, z * 6)) * suave(0.05, 0.6, abs(ruido(x * 17, y * 17, z * 11)))) + la * (0.0022 * ruido(x * 44, y * 44, z * 15) + 0.0030 * ruido(x * 17 + 5, y * 17, z * 9))
    # el cuello y la papada: pliegues a lo ancho que se juntan y se pierden, y los dos tendones
    pa = suave(-0.185, -0.235, z) * suave(0.20, 0.04, y); d += pa * 0.0050 * math.sin(z * 150.0 + 5.5 * ruido(x * 5.5, y * 5.5, z * 7.0) + 16.0 * X * X) * suave(0.05, 0.42, abs(ruido(x * 7, y * 7, z * 9 + 4)))
    # la piel floja de los cachetes: arrugas finas que caen
    ca = suave(0.045, 0.085, X) * suave(-0.02, -0.05, z) * suave(-0.215, -0.170, z) * suave(0.00, -0.05, y); d += ca * 0.0022 * math.sin((X * 0.75 + z * 0.55 - y * 0.35) * 330.0 + 4.0 * ruido(x * 11, y * 11, z * 11)) * suave(0.05, 0.45, abs(ruido(x * 10, y * 10, z * 10 + 8)))
    return d + piel_fina(x, y, z + 1.7, 0.62 * (1.0 - 0.8 * min(1.0, la)))
@njit(cache=True, fastmath=True)
def piel_fina(x, y, z, k):
    """La piel de sapa: empedrada, con verrugas de varios tamaños."""
    a, b, q = celdas(x * 26.0 + 0.4 * ruido(x * 11, y * 11, z * 11), y * 26.0, z * 26.0, 4); d = -k * 0.0042 * suave(0.46, 0.14, a) * suave(0.70, 0.84, q) * (0.4 + 0.9 * q)
    a, b, q = celdas(x * 58.0 + 0.5 * ruido(x * 23, y * 23, z * 23), y * 58.0, z * 58.0, 9); d -= k * 0.0012 * suave(0.0, 0.30, b - a) * (0.6 + 0.6 * q)
    return d + k * 0.0010 * fbm(x * 21, y * 21, z * 21, 3)
@njit(cache=True, fastmath=True)
def globo(x, y, z): a, v, w = ojo_local(abs(x), y, z); return math.sqrt(a * a + v * v + w * w) - RO

# ------------------------------------------------------------------ el cuerpo (en el mundo, metros)
HOM, COD, MUN = _v(0.352, 0.095, 1.385), _v(0.590, 0.205, 0.975), _v(0.605, -0.130, 0.560)   # hombro, codo y muñeca de su izquierda (la otra, espejo)
VIE, RV = _v(0, -0.140, 0.705), _v(0.470, 0.485, 0.440)                               # el vientre
_ho, _co, _mu, _vi, _rv = (tuple(float(q) for q in w) for w in (HOM, COD, MUN, VIE, RV))
@njit(cache=True, fastmath=True)
def carnes(x, y, z):
    """Las masas grandes, sin detalle: el lomo encorvado de vieja, el pecho hundido, el vientre."""
    X = abs(x); v = huevo(x, y, z, 0, _vi[1], _vi[2], _rv[0], _rv[1], _rv[2])
    d = huevo(x, y, z, 0, 0.165, 0.590, 0.385, 0.320, 0.390); d = une(d, huevo(x, y, z, 0, 0.165, 1.095, 0.305, 0.240, 0.370), 0.12); d = une(d, huevo(x, y, z, 0, 0.055, 1.245, 0.280, 0.205, 0.225), 0.09)                                    # caderas, costillar y pecho
    d = une(d, huevo(x, y, z, 0, 0.175, 1.375, 0.295, 0.200, 0.190), 0.09); d = une(d, huevo(x, y, z, 0, 0.150, 1.528, 0.160, 0.145, 0.112), 0.08); d = une(d, hueso(X, y, z, 0.080, 0.095, 1.518, 0.320, 0.098, 1.432, 0.094, 0.093), 0.07); d = une(d, hueso(x, y, z, 0, 0.085, 1.390, 0, -0.050, 1.485, 0.150, 0.108), 0.06)   # la joroba, los hombros caídos y el arranque del cuello
    d = une(d, v, 0.055)                                                                                         # el vientre se apoya y hace pliegue
    px, pz = giro(X - 0.148, z - 1.112, 0.20); d = une(d, huevo(px, y, pz, 0, -0.098, 0, 0.172, 0.135, 0.142), 0.030 + 0.110 * suave(1.110, 1.260, z))                      # el pecho vencido, una sola masa caída sobre el vientre (lo tapan el pelo y las zarzas)
    d = une(d, huevo(X, y, z, 0.246, 0.075, 1.050, 0.090, 0.150, 0.100), 0.080)                                  # el rollo del costado
    d = une(d, huevo(X, y, z, 0.305, 0.130, 0.860, 0.130, 0.190, 0.085), 0.040); d = une(d, huevo(X, y, z, 0.345, 0.110, 0.640, 0.120, 0.200, 0.100), 0.050)
    return d
@njit(cache=True, fastmath=True)
def brazo(X, y, z):
    """Brazo largo y flaco, de piel floja: el hombro redondo, el codo huesudo y la muñeca angosta."""
    ax, ay, az = _ho; bx, by, bz = _co; cx, cy, cz = _mu
    d = huevo(X, y, z, ax + 0.012, ay, az + 0.004, 0.128, 0.134, 0.142); d = une(d, hueso(X, y, z, ax + 0.04, ay + 0.02, az - 0.06, bx, by, bz, 0.106, 0.074), 0.050)
    d = une(d, huevo(X, y, z, 0.490, 0.118, 1.135, 0.080, 0.096, 0.115), 0.045); d = une(d, huevo(X, y, z, bx + 0.008, by + 0.022, bz - 0.004, 0.076, 0.074, 0.076), 0.022)
    d = une(d, hueso(X, y, z, bx, by, bz, cx, cy, cz, 0.076, 0.047), 0.034); d = une(d, huevo(X, y, z, bx - 0.004, by - 0.110, bz - 0.120, 0.070, 0.112, 0.082), 0.042)
    return d
@njit(cache=True, fastmath=True)
def base(x, y, z): return une(carnes(x, y, z), brazo(abs(x), y, z), 0.018 + 0.080 * suave(1.22, 1.42, z))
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
def en_vientre(az, el):
    """Un punto del vientre por su rumbo (0 al frente, + a su izquierda) y su altura, en grados, y hacia dónde mira la piel ahí."""
    a, e = math.radians(az), math.radians(el); return _al_cuerpo(VIE, _v(math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)) * RV)
# los ojos del vientre: rumbo, altura, medio ancho, cuánto se ladean (+ baja hacia su derecha) y qué tan redondos se abren. Los siete primeros son los del retrato (se ve desde su derecha)
_OV = [(-70, 7, 0.062, -30, 0.60), (-33, 18, 0.071, -22, 0.62), (-46, -7, 0.045, 8, 0.88), (-24, -31, 0.058, 14, 0.62), (-11, 3, 0.031, -48, 0.60), (-5, -15, 0.040, 16, 0.64), (-40, 60, 0.030, -6, 0.64),
       (22, 22, 0.067, 20, 0.62), (53, -7, 0.062, 27, 0.62), (26, -30, 0.047, -12, 0.74), (78, 24, 0.040, 34, 0.60), (5, 45, 0.036, 9, 0.70), (50, 43, 0.032, -16, 0.66)]
def _ojos_v():
    """[lugar en la piel, hacia afuera, el eje del ancho, medio ancho, qué tan redondo]"""
    L = []
    for az, el, r, la, ap in _OV: p, n = en_vientre(az, el); a = _u(np.cross(_v(0, 0, 1), n)); u = np.cross(n, a); t = math.radians(la); L.append([*p, *n, *(a * math.cos(t) + u * math.sin(t)), r, ap])
    return np.array(L)
OJV = _ojos_v(); NOV = len(OJV); HUN, RGV = -0.20, 0.92                                # cuánto se hunde el globo y su radio, en medios anchos
# las cicatrices: por dónde la cosieron
_CI = [((2, 34), (10, 14), (3, -4)), ((-58, -14), (-50, -30), (-34, -46)), ((38, 12), (62, 14), (80, 4)), ((-20, 48), (-14, 34), (-20, 26)), ((10, -44), (30, -50), (48, -40))]
CIC = np.array([[*en_vientre(*q[i])[0], *en_vientre(*q[i + 1])[0]] for q in _CI for i in range(2)])
@njit(cache=True, fastmath=True)
def cuerpo(x, y, z):
    X = abs(x); d = base(x, y, z)
    v = huevo(x, y, z, 0, _vi[1], _vi[2], _rv[0], _rv[1], _rv[2]); vi = suave(0.060, 0.0, v) * suave(0.16, -0.06, y - 0.02); th = math.atan2(x, -(y + 0.05)); wx, wy, wz = ruido(x * 5, y * 5, z * 5), ruido(x * 5 + 9, y * 5, z * 5), ruido(x * 5, y * 5 + 9, z * 5)
    # pliegues: debajo del pecho, el costado, la axila, el codo y la muñeca
    fo = suave(0.02, 0.14, X) * suave(1.28, 1.13, z) * suave(0.72, 0.88, z) * suave(-0.16, 0.06, y); d += fo * 0.0085 * math.sin(z * 84.0 + 5.0 * wx + 5.0 * y) * suave(0.0, 0.4, abs(ruido(x * 6, y * 6, z * 6 + 3)))
    ax, ay, az = _co; e = math.sqrt((X - ax) ** 2 + (y - ay) ** 2 + (z - az) ** 2); co = suave(0.18, 0.07, e); d += co * 0.0055 * math.sin(e * 230.0 + 4.0 * ruido(X * 9, y * 9, z * 9)) * (0.4 + 0.9 * abs(ruido(X * 8, y * 8, z * 8)))
    bx, by, bz = _mu[0] - ax, _mu[1] - ay, _mu[2] - az; L = math.sqrt(bx * bx + by * by + bz * bz); t = ((X - ax) * bx + (y - ay) * by + (z - az) * bz) / L; an = suave(0.16, 0.50, t) * suave(0.14, 0.05, abs(brazo(X, y, z)))
    if X > 0.34 and t > 0.05: d += an * (0.0034 * math.sin(t * 190.0 + 5.0 * ruido(X * 10, y * 10, z * 10)) * suave(0.05, 0.5, abs(ruido(X * 9, y * 9, z * 9 + 7))) - 0.0040 * suave(0.35, 0.75, ruido(X * 24 + 3, y * 9, z * 9)))
    # el vientre: bultos grandes, pliegues que corren por los costados y por debajo, y las estrías
    if vi > 0.01:
        a1, b1, q1 = celdas(x * 6.6 + 0.8 * wx, y * 6.6 + 0.8 * wy, z * 6.6 + 0.8 * wz, 21); d -= vi * 0.0300 * suave(0.66, 0.04, a1) * (0.10 + 1.05 * q1); d += vi * 0.0045 * suave(0.12, 0.0, b1 - a1)
        la = max(suave(0.55, 1.30, abs(th)), suave(0.50, 0.36, z)); s = th * 13.0 + 3.4 * wx + 19.0 * (z - 0.7) * (1.0 if th > 0 else -1.0) + 2.4 * ruido(x * 5, y * 5, z * 5); d += vi * (0.0008 + 0.0085 * la) * math.sin(s) * suave(0.02, 0.45, abs(ruido(x * 5.5 + 3, y * 5.5, z * 5.5)))
        r1 = abs(ruido(x * 4.6 + 0.8 * wy, y * 4.6, z * 3.4 + 3.0)); d -= vi * 0.0055 * suave(0.045, 0.0, r1) * suave(0.10, 0.35, abs(wz))
    # verrugas: cúpulas redondas de dos tamaños, en racimos por el vientre y sueltas en los hombros y los brazos (algunas, abiertas en cráter)
    ho = suave(1.08, 1.28, z) * suave(0.16, 0.30, X); ra = max(vi * suave(-0.48, -0.08, ruido(x * 4.4 + 5, y * 4.4, z * 4.4)), 0.95 * ho, 0.45 * suave(0.40, 0.55, X)); a2, b2, q2 = celdas(x * 18.0 + 0.6 * wy, y * 18.0 + 0.6 * wz, z * 18.0 + 0.6 * wx, 33); rr = 0.20 + 0.24 * suave(0.45, 1.0, q2); si = 1.0 if q2 > 0.46 else 0.0
    d -= ra * si * 0.050 * math.sqrt(max(0.0, rr * rr - a2 * a2)); d += ra * si * 0.0040 * math.exp(-((a2 - rr - 0.035) / 0.040) ** 2); d += ra * 0.0130 * suave(0.15, 0.05, a2) * (1.0 if q2 > 0.86 else 0.0)
    rc = max(vi * suave(-0.24, 0.10, ruido(x * 6.4, y * 6.4 + 3, z * 6.4)), 0.8 * ho); a3, b3, q3 = celdas(x * 37.0, y * 37.0 + 0.5 * wx, z * 37.0, 45); r3 = 0.24 + 0.18 * q3; d -= rc * (1.0 if q3 > 0.30 else 0.0) * 0.0215 * math.sqrt(max(0.0, r3 * r3 - a3 * a3))
    # cicatrices: la piel fruncida por la costura
    if v < 0.06:
        for i in range(CIC.shape[0]):
            k = CIC[i]; mx, my, mz = (k[0] + k[3]) * 0.5, (k[1] + k[4]) * 0.5, (k[2] + k[5]) * 0.5
            if (x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2 > 0.030: continue
            ex, ey, ez = k[3] - k[0], k[4] - k[1], k[5] - k[2]; l2 = ex * ex + ey * ey + ez * ez; t = min(1.0, max(0.0, ((x - k[0]) * ex + (y - k[1]) * ey + (z - k[2]) * ez) / l2)); q = math.sqrt((x - k[0] - ex * t) ** 2 + (y - k[1] - ey * t) ** 2 + (z - k[2] - ez * t) ** 2) + 0.007 * wx
            s = t * math.sqrt(l2) + i * 0.013; pu = 0.5 + 0.5 * math.sin(s * 235.0); d += 0.0095 * math.exp(-(q / 0.0048) ** 2) - 0.0075 * math.exp(-((q - 0.0125) / 0.0070) ** 2) * (0.55 + 0.75 * pu) + 0.0050 * math.exp(-((q - 0.0140) / 0.0100) ** 2) * (1 - pu) ** 3
    # los ojos: cada uno sale de su bulto, con el párpado en rollo y las arrugas en anillos
    m = 0.0
    for i in range(NOV):
        o = OJV[i]; px, py, pz = x - o[0], y - o[1], z - o[2]; r = o[9]; q = px * px + py * py + pz * pz
        if q > (r * 3.1) ** 2: continue
        h = px * o[3] + py * o[4] + pz * o[5]; s = px * o[6] + py * o[7] + pz * o[8]; ux, uy, uz = o[4] * o[8] - o[5] * o[7], o[5] * o[6] - o[3] * o[8], o[3] * o[7] - o[4] * o[6]; t = px * ux + py * uy + pz * uz; t += 0.10 * s * s / r; ro = math.sqrt(s * s + t * t) / r + 0.07 * ruido(px * 24, py * 24, pz * 24 + i)
        d -= r * 0.52 * math.exp(-((ro) / 1.50) ** 2) + r * 0.12 * math.exp(-((s * 0.4 - t) / r + 1.15) ** 2 * 2.0) * suave(2.4, 1.2, ro)                                # el bulto, más pesado arriba
        en = suave(1.02, 1.22, ro) * suave(3.05, 1.60, ro); d += r * 0.105 * en * math.sin(ro * 12.5 + 2.6 * ruido(px * 15, py * 15, pz * 15 + 3 * i)) * (0.6 + 0.8 * abs(ruido(px * 22, py * 22, pz * 22 + 5 * i)))
        g = math.sqrt((h - HUN * r) ** 2 + s * s + (px * ux + py * uy + pz * uz) ** 2); d = une(d, g - r * (RGV + 0.17), 0.22 * r); ap = o[10] * r; al = abs(t) - ap * (1.0 - (s / (0.94 * r)) ** 2)
        if abs(s) < 1.25 * r: al *= 0.80; d = une(d, math.sqrt((al - 0.11 * r) ** 2 + (g - r * (RGV + 0.14)) ** 2) - 0.110 * r * suave(1.22 * r, 0.75 * r, abs(s)), 0.12 * r)
        d = quita(d, max(al - 0.020 * r, HUN * r + 0.05 * r - h), 0.05 * r); d = quita(d, g - r * (RGV + 0.075), 0.004 * r); m = max(m, suave(2.0, 1.15, ro))
    lo = 1.0 - 0.72 * vi; return d + piel_fina(x, y, z, lo * (1.0 - m)) * (1.0 + 0.4 * suave(1.16, 1.36, z)) + (1.0 - m) * (0.0034 - 0.0022 * vi) * fbm(x * 9, y * 9, z * 9, 3)
def globos_malla(ani=6, lados=14):
    """Los globos del vientre (solo la cara de afuera) y sus párpados. Devuelve dos listas de (V, N, T, uv, cuál)."""
    G, A, B = [], [], []
    for i, o in enumerate(OJV):
        n, a, r, ap = o[3:6], o[6:9], o[9], o[10]; u = np.cross(n, a); M = np.stack([a, u, n], 1); c = o[:3] + n * HUN * r; V, N, T, U = esfera(RGV * r, ani, lados, math.radians(86)); G.append((V @ M.T + c, N @ M.T, T, U, i)); t0 = _abre(ap)
        for L_, q0, q1 in ((A, t0, t0 + 84), (B, -t0, -t0 - 84)): V, N, T = parpado(RGV * r * 1.022, q0, q1, 6, 11, 1.40); L_.append((V @ M.T + c, N @ M.T, T, np.zeros((len(V), 2)) + [0, 0.5], i))
    return G, A, B
def bordes(lados=6, vuelta=30):
    """El rollo del párpado de cada ojo del vientre, una malla limpia que tapa el corte de la piel: grueso arriba, fino en los lagrimales."""
    V, N, T, U, C, b = [], [], [], [], [], 0
    for i, o in enumerate(OJV):
        n, a, r, ap = o[3:6], o[6:9], o[9], o[10]; u = np.cross(n, a); c = o[:3] + n * HUN * r; R_ = r * (RGV + 0.135); q = np.arange(vuelta) / vuelta * 2 * math.pi; s, t = 0.99 * r * np.cos(q), 1.04 * ap * r * np.sin(q) * np.abs(np.sin(q)) ** 0.75; h = np.sqrt(np.maximum(R_ * R_ - s * s - t * t, 0.02 * r * r)); P = c + a * s[:, None] + u * t[:, None] + n * h[:, None]; ra = r * (0.095 + 0.085 * np.clip(np.sin(q), 0, 1) + 0.045 * np.clip(-np.sin(q), 0, 1)) * (1 + 0.10 * np.sin(q * 5 + i) + 0.06 * np.sin(q * 11 + 2 * i))
        ta = _u(np.roll(P, -1, 0) - np.roll(P, 1, 0)); fu = _u(P - c); la = np.cross(ta, fu); e = np.arange(lados) / lados * 2 * math.pi; w = la[:, None] * np.cos(e)[None, :, None] + fu[:, None] * np.sin(e)[None, :, None]; V.append((P[:, None] + w * ra[:, None, None]).reshape(-1, 3)); N.append(w.reshape(-1, 3)); k = np.arange(vuelta)[:, None]; j = np.arange(lados)[None]; k2, j2 = (k + 1) % vuelta, (j + 1) % lados
        A, B, D, E = b + k * lados + j, b + k2 * lados + j, b + k2 * lados + j2, b + k * lados + j2; T.append(np.concatenate([np.stack([A, B, D], -1).reshape(-1, 3), np.stack([A, D, E], -1).reshape(-1, 3)])); C.append(np.full(vuelta * lados, i)); b += vuelta * lados
    V, N, T, C = np.concatenate(V), np.concatenate(N), np.concatenate(T).astype(np.int32), np.concatenate(C); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (g * N[T[:, 0]]).sum() > 0 else T[:, ::-1]; return V, N, T, C
def _abre(ap): return math.degrees(math.asin(min(0.88, ap / RGV))) + 5.0                # a cuántos grados de la mirada quedan guardados los párpados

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
    return dict(V=V, N=N, T=T.astype(np.int32), T2=T2.astype(np.int32), th=np.tile(0.5 - np.abs(np.arange(lados) / lados - 0.5), m * n), k=np.repeat(np.tile(np.arange(n) / (n - 1), m), lados), m=np.repeat(np.arange(m), q), eje=cen, r=np.repeat(R.reshape(-1), lados), fibra=float(fibra))
def pasar(P, n):
    """Una curva suave por los puntos P (k, 3), con n puntos parejos."""
    from scipy.interpolate import CubicSpline; P = np.asarray(P, float); S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return CubicSpline(S, P)(np.linspace(0, S[-1], n))
def juntar(L, nombre, mat, **k):
    """Varias tandas de tubos en una pieza."""
    o = 0; T, T2 = [], []
    for q in L: T.append(q['T'] + o); T2.append(q['T2'] + o); o += len(q['V'])
    g = lambda c, d=0.0: np.concatenate([np.broadcast_to(np.asarray(q.get(c, d), float), (len(q['V']),) + np.shape(np.asarray(q.get(c, d)))[1:]) for q in L]); p = Pieza(nombre, g('V'), g('N'), np.concatenate(T), mat, uv=np.stack([g('uu'), g('vv')], 1), var=g('var'), calor=g('calor'), **k); p.T2 = np.concatenate(T2); p.eje = np.concatenate([q['eje'] for q in L]); p.lugar = np.concatenate([q.get('lugar', np.zeros((len(q['V']), 2))) for q in L]); fi = np.concatenate([np.full(len(q['V']), q['fibra']) for q in L]); ra = np.linalg.norm(p.V - p.eje, axis=1) / np.concatenate([q['r'] for q in L]) - 1; p.curva0 = np.where(fi > 0, np.clip(0.5 + 0.42 * ra / np.maximum(fi, 1e-6), 0, 1), 0.62); return p

# ------------------------------------------------------------------ las raíces con las que se arrastra
NR, NN = 14, 7                                                                        # cuántas y cuántos nodos lleva cada una
_RA = [(-15, 1.05, 0.049), (9, 0.94, 0.040), (33, 1.02, 0.046), (57, 0.95, 0.038), (82, 1.04, 0.044), (108, 0.93, 0.038), (131, 1.00, 0.043), (155, 0.94, 0.037), (179, 1.02, 0.045), (-157, 0.93, 0.038), (-133, 1.01, 0.043), (-108, 0.95, 0.037), (-81, 1.05, 0.045), (-47, 0.97, 0.042)]   # rumbo (0 al frente, + a su izquierda), largo y grueso
_RF, _RZ = (0.10, 0.30, 0.47, 0.62, 0.77, 0.90, 1.0), (0.400, 0.285, 0.160, 0.082, 0.040, 0.022, 0.009)
def ejes_raices():
    """El eje de cada raíz (40 puntos): sale de la copa que le queda debajo del vientre, baja, se acuesta y serpentea lejos."""
    dado = np.random.default_rng(5); L = []
    for a, la, r in _RA:
        q = math.radians(a); d = _v(math.sin(q), -math.cos(q), 0); n = _v(math.cos(q), math.sin(q), 0); w = (dado.random(4) - 0.5); c = _v(0, 0.045, 0); fa, am = dado.random() * 6.28, 0.040 + 0.045 * dado.random(); la_ = [0.0, 0.03 * w[0]] + [am * (0.35 + 0.9 * k / 4) * math.sin(fa + k * 1.55) + 0.10 * w[1] * k / 4 for k in range(5)]
        L.append(pasar([c + d * fr * la + n * l_ + _v(0, 0, z) for fr, z, l_ in zip(_RF, _RZ, la_)], 40))
    return np.array(L)
EJ = ejes_raices()
NODOS = EJ[:, np.round(np.linspace(0, 39, NN)).astype(int)]                          # (NR, NN, 3)
def raices(dado):
    """Las catorce grandes con sus brazos y sus barbas. `lugar`: (cuál, a qué altura de su eje de 0 a 1)."""
    L = []; s = np.linspace(0, 1, 40); R = np.array([r * (1.04 - 0.58 * s ** 0.85) * np.clip((1.0 - s) / 0.30, 0.0, 1.0) ** 0.66 * (1 + 0.13 * np.sin(s * 21 + i * 2.1) + 0.09 * np.sin(s * 47 + i * 5.3)) + 0.004 for i, (_, _, r) in enumerate(_RA)]); q = tubos(EJ, R, 12, fibra=0.20, dado=dado, chato=0.90); q['uu'] = q['m'] * 0.37 % 1.7 + q['th'] * 0.42; q['vv'] = q['k'] * 0.95; q['var'] = 0.35 + 0.65 * (1 - q['k']); q['lugar'] = np.stack([q['m'], q['k']], 1); L.append(q)
    for tanda, (n, ns, lados, rr, la) in enumerate(((6, 14, 7, 0.52, (0.24, 0.46)), (10, 9, 4, 0.17, (0.14, 0.30)), (9, 7, 3, 0.080, (0.08, 0.20)))):
        P, RR, lug = [], [], []
        for i in range(NR):
            for j in range(n):
                t = (0.26 + 0.62 * (j + dado.random()) / n) if tanda == 0 else 0.16 + 0.80 * dado.random(); k = t * 39; k0 = int(k); c = EJ[i, k0] + (EJ[i, min(39, k0 + 1)] - EJ[i, k0]) * (k - k0); e = _u(EJ[i, min(39, k0 + 1)] - EJ[i, k0]); lat = _u(np.cross(e, _v(0, 0, 1))) * (1 if (j + i) % 2 else -1); ab = math.radians(26 + 34 * dado.random()); le = (la[0] + (la[1] - la[0]) * dado.random()) * (1.15 - 0.45 * t); d = e * math.cos(ab) + lat * math.sin(ab); r0 = np.interp(t, s, R[i]); ba = 1.0 if tanda == 0 else 0.4 + 1.2 * dado.random(); w = (dado.random(3) - 0.5) * 0.55
                q0 = c - d * r0 * 0.2; pts = [q0]; p = q0 + lat * r0 * 0.35
                for m in range(4):
                    p = p + d * le / 4 + lat * w[min(m, 2)] * le * 0.28; pts.append(_v(p[0], p[1], max(p[2] * (1 - 0.42 * ba * (m + 1) / 2) + (0.012 if tanda else 0) * math.sin(m * 2 + j), (0.018 if tanda == 0 else 0.006) * (1 - m * 0.18))))
                P.append(pasar(pts, ns)); u = np.linspace(0, 1, ns); RR.append(np.maximum(r0 * rr * (0.8 + 0.4 * dado.random()) * (1 - u) ** 0.72 + 0.0016, 0.0016) if tanda == 0 else (0.0098 if tanda == 1 else 0.0050) * (0.7 + 0.6 * dado.random()) * (1 - u) ** 0.7 + 0.0012); lug.append((i, t, le * 0.55))
        q = tubos(np.array(P), np.array(RR), lados, fibra=0.16 if tanda == 0 else 0.0, dado=dado); lug = np.array(lug)[q['m']]; q['uu'] = q['m'] * 0.173 % 1.7 + q['th'] * (0.20 if tanda == 0 else 0.06); q['vv'] = q['k'] * 0.35 + lug[:, 1]; q['var'] = 0.30 + 0.4 * (1 - lug[:, 1]); q['lugar'] = np.stack([lug[:, 0], np.clip(lug[:, 1] + q['k'] * lug[:, 2], 0, 1)], 1); L.append(q)
    # las que cuelgan de las grandes hasta el piso
    P, RR, lug = [], [], []
    for i in range(NR):
        for j in range(3):
            t = 0.18 + 0.34 * (j + dado.random()) / 3; c = EJ[i, int(t * 39)]; g = dado.random() * 6.28; w = _v(math.cos(g), math.sin(g), 0) * (0.03 + 0.07 * dado.random()); h = _v(-w[1], w[0], 0) * (dado.random() - 0.5) * 1.6; P.append(pasar([c, c * [1, 1, 0.66] + w * 0.5 + h * 0.5, c * [1, 1, 0.30] + w * 0.7 - h * 0.3, c * [1, 1, 0] + w * 1.3 + _v(0, 0, 0.006)], 9)); u = np.linspace(0, 1, 9); RR.append((0.0065 + 0.0095 * dado.random() ** 1.6) * (1 - 0.35 * np.sin(u * 3.14)) * (1 - 0.55 * u) + 0.001); lug.append((i, t))
    q = tubos(np.array(P), np.array(RR), 4, fibra=0.0, dado=dado); lug = np.array(lug)[q['m']]; q['uu'] = q['m'] * 0.293 % 1.7 + q['th'] * 0.08; q['vv'] = q['k'] * 0.3; q['var'] = 0.30 * np.ones(len(q['V'])); q['calor'] = 0.35 * np.ones(len(q['V'])); q['lugar'] = lug; L.append(q)
    return juntar(L, 'raices', 1)

# ------------------------------------------------------------------ el ruedo: raíces y algas que cuelgan de las caderas y la espalda y se arrastran
@njit(fastmath=True)
def _perfil(na, nz):
    """A qué distancia del eje queda la piel (sin brazos) para cada rumbo y altura."""
    o = np.zeros((na, nz))
    for i in range(na):
        a = i / na * 6.2831853; dx, dy = math.sin(a), -math.cos(a)
        for j in range(nz):
            z = 0.02 + j / (nz - 1) * 1.6; r = 0.95
            for _ in range(80):
                q = carnes(dx * r, 0.045 + dy * r, z)
                if q < 0.001 or r < 0.02: break
                r -= max(0.003, q * 0.75)
            o[i, j] = max(r, 0.0)
    return o
PERF = _perfil(48, 82)
def piel_en(a, z):
    """Radio de la piel en el rumbo `a` (vueltas, 0 al frente) y la altura z."""
    x = (np.asarray(a) % 1.0) * 48; y = np.clip((np.asarray(z) - 0.02) / 1.6, 0, 0.9999) * 81; i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - i, y - j; i2 = (i + 1) % 48; i = i % 48; return (PERF[i, j] * (1 - u) + PERF[i2, j] * u) * (1 - v) + (PERF[i, j + 1] * (1 - u) + PERF[i2, j + 1] * u) * v
def alto_ruedo(a):
    """De qué altura cuelga el ruedo en cada rumbo: bajo el vientre adelante, de la cintura atrás."""
    c = np.cos(np.asarray(a) * 2 * np.pi); return 0.44 + 0.44 * _sm(0.62, -0.25, c) + 0.04 * np.sin(np.asarray(a) * 2 * np.pi * 5)
def ruedo(a, v, sale=0.0):
    """La superficie del ruedo: a vueltas (0 al frente, + a su izquierda), v de 0 (arriba) a 1 (el piso)."""
    a, v = np.broadcast_arrays(np.asarray(a, float), np.asarray(v, float)); v = np.maximum(v, -1.0); zt = alto_ruedo(a); z = zt + (0.014 - zt) * v; r0 = piel_en(a, zt); r1 = np.maximum(0.62, r0 + 0.10) + 0.05 * np.sin(a * 2 * np.pi * 3 + 1); r = np.where(v < 0, piel_en(a, np.minimum(z, 1.45)), np.maximum(piel_en(a, np.maximum(z, 0.30)) * (z > 0.24) + 0.010, r0 + (r1 - r0) * np.maximum(v, 0) ** 1.5)) + sale; q = a * 2 * np.pi; return np.stack([np.sin(q) * r, 0.045 - np.cos(q) * r, z], -1)
def _manojos(dado):
    """Los manojos del manto: rumbo, de qué altura nace y hasta dónde baja, y cómo serpentea. Atrás nacen entre los hombros y la cintura, a los lados debajo del brazo y adelante son unos pocos hilos."""
    NC = 86; x = (np.arange(NC) + dado.random(NC)) / NC * 2 - 1; ca = 0.5 + 0.315 * np.sign(x) * np.abs(x) ** 0.92; at = _sm(0.25, 0.12, np.abs(ca - 0.5)); z0 = (0.56 + 0.34 * dado.random(NC)) * (1 - at) + (0.78 + 0.64 * dado.random(NC) ** 0.62) * at; zt = alto_ruedo(ca); return dict(n=NC, a=ca, v0=(zt - z0) / (zt - 0.014), v1=0.78 + 0.26 * dado.random(NC), f=dado.random((NC, 3)) * 6.28, at=at)
def _hebras(dado, M, n, ns, lados, r0, fi, todas, sube=0.0, corta=0.0, sale=0.0):
    """`n` hebras repartidas en los manojos: se juntan, se retuercen, se cruzan con las de al lado y se abren en el piso."""
    c = np.concatenate([np.arange(M['n']), dado.integers(0, M['n'], n - M['n'])]) if todas else dado.integers(0, M['n'], n); w = np.linspace(0, 1, ns)[None]; q = lambda: dado.random((n, 1)); v0 = M['v0'][c][:, None] + (0.30 * q() ** 1.5 - sube * q()); v1 = np.minimum(M['v1'][c][:, None] + 0.12 * (q() - 0.5) - corta * q(), 1.03); v1 = np.maximum(v1, v0 + 0.30); v = v0 + (v1 - v0) * w; F = M['f'][c]; g = q() * 6.28 + v * (3.0 + 5.0 * q()); jun = 0.30 + 0.70 * np.abs(np.cos((v + 0.3 * q()) * 3.0)) ** 1.5; rm = (0.016 + 1.6 * r0) * jun * (0.35 + q())
    aa = M['a'][c][:, None] + 0.019 * np.sin(F[:, :1] + v * 2.6) + 0.010 * np.sin(F[:, 1:2] + v * 6.1) + (rm * np.cos(g) + 0.012 * np.sin(F[:, 2:] * 3 + v * 14 + g * 0.3) * _sm(0.0, 0.4, w) + 0.10 * (q() - 0.5) * _sm(0.55, 1.05, v)) / 3.0; s0 = -0.012 + (0.022 + sale * q()) * _sm(0.0, 0.16, w) + 0.012 * _sm(0.1, 0.5, w); P = ruedo(aa, np.clip(v, -1, 1), s0 + rm * (0.6 + 0.6 * np.sin(g)) * _sm(0.0, 0.2, w)); P[..., 2] = np.maximum(P[..., 2], 0.007)
    R = r0 * (0.45 + 1.35 * q() ** 2.0) * (0.22 + 0.78 * _sm(0.0, 0.26, w)) * (1 - 0.70 * w ** 2) * (1 + 0.16 * np.sin(v * 31 + g)) + 0.0008; k = tubos(P, R, lados, fibra=fi, dado=dado); k['uu'] = k['m'] * 0.211 % 1.7 + k['th'] * (0.12 if fi else 0.04); k['vv'] = k['k'] * 0.8; k['var'] = (0.25 + 0.75 * dado.random(n))[k['m']]; k['calor'] = (0.75 * dado.random(n) ** 0.8)[k['m']]; k['lugar'] = np.stack([np.repeat((aa % 1.0).reshape(-1), lados), np.repeat(v.reshape(-1), lados)], 1); return k
def ruedo_hilos(dado):
    M = _manojos(dado); return [_hebras(dado, M, 118, 13, 5, 0.0118, 0.18, True), _hebras(dado, M, 116, 10, 4, 0.0058, 0.0, False, sube=0.1)]
def algas(dado):
    """Lo mismo pero de alga: el verde negro del pelo que le sigue por la espalda."""
    M = _manojos(dado); q = _hebras(dado, M, 160, 10, 3, 0.0050, 0.0, True, sube=0.30, corta=0.55, sale=0.030); q['calor'] = q['calor'] * 0; q['uu'] = q['m'] * 0.137 % 1.7 + q['th'] * 0.03; q['var'] = dado.random(160)[q['m']]; return juntar([q], 'algas', 2)
def raigones(dado):
    """Las medianas, entre las grandes: arriba van con la cadera y abajo se arrastran con el ruedo."""
    P, R, lug = [], [], []
    for i in range(46):
        a = (i + 0.8 * dado.random()) / 46; a = a - 0.062 * math.sin(a * 6.2832); q = a * 6.2832; d = _v(math.sin(q), -math.cos(q), 0); n = _v(math.cos(q), math.sin(q), 0); la = 0.72 + 0.24 * dado.random(); w = (dado.random(4) - 0.5) * 0.34; c = _v(0, 0.045, 0); al = 0.80 + 0.35 * dado.random()
        P.append(pasar([c + d * 0.20 + _v(0, 0, 0.38 * al), c + d * 0.36 * la + n * w[0] * 0.4 + _v(0, 0, 0.300 * al), c + d * 0.56 * la + n * w[0] + _v(0, 0, 0.175 * al), c + d * 0.76 * la + n * (w[0] + w[1]) * 0.7 + _v(0, 0, 0.062), c + d * 0.90 * la + n * w[2] + _v(0, 0, 0.024), c + d * la + n * (w[2] + w[3]) + _v(0, 0, 0.010)], 14)); u = np.linspace(0, 1, 14); R.append((0.0115 + 0.0170 * dado.random() ** 1.5) * (1 - 0.42 * u) * np.clip((1 - u) / 0.45, 0, 1) ** 0.7 + 0.002); lug.append(a % 1.0)
    q = tubos(np.array(P), np.array(R), 6, fibra=0.19, dado=dado); q['uu'] = q['m'] * 0.237 % 1.7 + q['th'] * 0.20; q['vv'] = q['k'] * 0.6; q['var'] = 0.55 * np.ones(len(q['V'])); q['calor'] = (0.45 * dado.random(46))[q['m']]; q['lugar'] = np.stack([np.array(lug)[q['m']], _sm(0.05, 0.95, q['k'])], 1); return q

# ------------------------------------------------------------------ el pelo: algas empapadas que caen del cráneo a los hombros, el pecho y la espalda
NPU, NPV, NPF = 15, 7, 64                                                             # columnas, filas y puntos de cada guía
@njit(fastmath=True)
def _craneo(x, y, z): return cabeza(x - CAB[0], y - CAB[1], z - CAB[2])
@njit(fastmath=True)
def _todo(x, y, z): return min(cabeza(x - CAB[0], y - CAB[1], z - CAB[2]), base(x, y, z))
@njit(parallel=True, fastmath=True)
def _soltar(P, L, fijo, aire, vueltas, A, B):
    """Cuerdas que caen y se apoyan: largo fijo, peso y la piel que no se atraviesa."""
    m, n = P.shape[0], P.shape[1]; e = 0.006
    for i in prange(m):
        Q = P[i].copy()
        for it in range(vueltas):
            for k in range(fijo, n):
                for c in range(3): o = P[i, k, c]; P[i, k, c] = o + (o - Q[k, c]) * 0.86 - (0.0011 if c == 2 else 0.0) + 0.0011 * B[i, c]; Q[k, c] = o
                w = ((P[i, k, 0] - P[i, 0, 0]) * A[i, 1] - (P[i, k, 1] - P[i, 0, 1]) * A[i, 0]) * A[i, 2]; P[i, k, 0] -= w * A[i, 1]; P[i, k, 1] += w * A[i, 0]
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
    """Las guías del pelo (NPU x NPF puntos): salen de la raya del medio, van pegadas al cráneo hasta la sien o la nuca, y de ahí cuelgan empapadas."""
    P = np.zeros((NPU, NPF, 3)); LG = np.zeros(NPU); AA = np.zeros((NPU, 3)); BB = np.zeros((NPU, 3)); C = f._campos(_craneo)
    for i in range(NPU):
        u = i / (NPU - 1) * 2 - 1; s = abs(u); sg = 1.0 if u >= 0 else -1.0; a = math.radians(66 * s ** 0.85) * sg; d = _v(math.sin(a), math.cos(a), 0); AA[i] = [d[0], d[1], 0.030 * _sm(0.75, 0.2, s)]; fr = float(_sm(0.62, 0.95, s)); me = float(_sm(0.10, 0.35, s) * _sm(0.95, 0.60, s)); at = float(_sm(0.41, 0.36, s)); BB[i] = [sg * (0.40 * me * (1 - at) - 0.36 * fr), 0.16 * (1 - s) - 0.12 * fr + 0.20 * at, 0]; la = 1.12 + 0.05 * math.cos(u * 9.0) + 0.26 * at + 0.14 * float(_sm(0.60, 0.90, s)); LG[i] = la / (NPF - 1); p = CAB + _v(sg * 0.008 * min(1, s * 4), 0.085 - 0.180 * s ** 0.85, 0.40)
        for _ in range(60): p[2] -= max(0.0005, float(C[3](p[None])[0]) - 0.010)
        P[i, 0] = p
        for k in range(1, NPF):
            if k * LG[i] < 0.27:
                n = C[2](p[None], 0.006)[0]; w = float(np.clip(1.15 - n[2] * 1.15, 0, 1)); D = d * (1 - w) + _v(0, 0.10 * (1 - s), -1) * w; D = _u(D - n * (D @ n)); p = p + D * LG[i]; n = C[2](p[None], 0.006)[0]; p = p - n * (float(C[3](p[None])[0]) - 0.010)
            elif p[1] < 0.36 * at: p = p + _u(_v(d[0] * 0.7, 1.0, -0.10)) * LG[i]      # las de atrás pasan por encima de la joroba y caen por la espalda
            else: p = p + _v(0, 0, -LG[i])
            P[i, k] = p
    P = _soltar(P, LG, int(0.17 * NPF), 0.018, 900, AA, BB); return P, LG
_ruta = f'{DIR}/guias.npz'
def guias():
    import hashlib; h = hashlib.sha1(); f._firma(_todo, h, set()); f._firma(_soltar, h, set()); import inspect; h.update(inspect.getsource(_guias).encode()); k = h.hexdigest()
    if os.path.exists(_ruta) and str(np.load(_ruta)['k']) == k: return np.load(_ruta)['P']
    P, _ = _guias(); os.makedirs(DIR, exist_ok=True); np.savez(_ruta, P=P, k=k); return P
_GA = [k / (NPU - 1) for k in (4, 5, 9, 10)]
def _del_lado(u0, u):
    """Las guías se parten en el hombro (unas adelante, otras atrás): ninguna hebra cuelga mitad de una y mitad de la otra."""
    e = 0.12 / (NPU - 1); return np.where(u0 <= _GA[0] + 1e-9, np.minimum(u, _GA[0] + e), np.where(u0 >= _GA[3] - 1e-9, np.maximum(u, _GA[3] - e), np.clip(u, _GA[1] - e, _GA[2] + e)))
def pelo_en(G, u, v):
    """El manto del pelo: u de 0 (su sien derecha) a 1 (la izquierda) por atrás, v de 0 (el remolino) a 1 (la punta)."""
    x = np.clip(u, 0, 1) * (NPU - 1); y = np.clip(v, 0, 1) * (NPF - 1); i = np.minimum(np.floor(x).astype(int), NPU - 2); j = np.minimum(np.floor(y).astype(int), NPF - 2); a, b = (x - i)[..., None], (y - j)[..., None]; a2 = a * a * (3 - 2 * a); return (G[i, j] * (1 - a2) + G[i + 1, j] * a2) * (1 - b) + (G[i, j + 1] * (1 - a2) + G[i + 1, j + 1] * a2) * b
def _onda(M, c, s):
    """La curva de cada mechón (metros, según lo que lleva recorrido), la misma para todas sus hebras: cuánto se va de costado y cuánto se despega."""
    F, t = M['fa'][c], s * 6.2832 / M['la'][c][:, None]; cre = _sm(0.16, 0.46, s) * M['am'][c][:, None]; return (0.0190 * np.sin(F[:, :1] + t) + 0.0060 * np.sin(F[:, 1:2] + t * 1.7)) * cre, 0.0085 * (1 + np.sin(F[:, 2:] + t * 0.9)) * (1 + 2.2 * M['su'][c][:, None]) * cre
# las que le cruzan la cara, vistas desde el centro de la cabeza (a su izquierda, la otra es su espejo): de la raya, por la frente o la sien, al cachete, y de ahí cuelgan
_CARA = [((0.030, -0.070, 0.240), (0.098, -0.130, 0.168), (0.152, -0.098, 0.088), (0.172, -0.060, -0.010), (0.168, -0.070, -0.100), (0.146, -0.100, -0.190), (0.122, -0.120, -0.300), (0.116, -0.125, -0.420)),
         ((0.004, -0.100, 0.232), (0.022, -0.172, 0.190), (0.066, -0.190, 0.142), (0.126, -0.146, 0.104), (0.164, -0.090, 0.032), (0.170, -0.078, -0.070), (0.150, -0.098, -0.175), (0.128, -0.122, -0.290), (0.120, -0.128, -0.370)),
         ((0.045, -0.020, 0.245), (0.120, -0.080, 0.150), (0.170, -0.050, 0.060), (0.180, -0.020, -0.050), (0.165, -0.040, -0.150), (0.150, -0.080, -0.260), (0.140, -0.100, -0.380))]
def _de_cara(dado, G):
    """Las hebras de la cara: pegadas a la piel hasta la quijada (van con la cabeza) y sueltas de ahí para abajo (van con el manto)."""
    P, lug, ns = [], [], 24
    for s_ in (1, -1):
        for j, K in enumerate(_CARA):
            for h in range(2 + (j == 1 and s_ < 0)):
                K1 = np.asarray(K) + dado.normal(size=(len(K), 3)) * [0.007, 0.005, 0.007] * (0.4 + 0.6 * h); q = pasar(K1, ns); w = np.linspace(0, 1, ns); f1 = dado.random() * 6.28; q[:, 0] += 0.0060 * np.sin(f1 + w * (13 + 6 * dado.random())) * _sm(0.05, 0.3, w); q[:, 1] += 0.0040 * np.cos(f1 + w * 15) * _sm(0.05, 0.3, w); q = q * [s_, 1, 1] + CAB; cu = _sm(-0.215, -0.120, q[:, 2] - CAB[2])[:, None]; q = _pegar(q, _craneo, 0.0035) * cu + q * (1 - cu); g = G[-1 if s_ > 0 else 0]; k = np.linalg.norm(g[None] - q[:, None], axis=2).argmin(1) / (NPF - 1); P.append(q); lug.append(np.stack([np.full(ns, 1.0 if s_ > 0 else 0.0), np.where(cu[:, 0] > 0.999, 0.10, np.maximum(0.10, 0.15 * cu[:, 0] + k * (1 - cu[:, 0])))], 1))
    return np.array(P), np.array(lug)
def pelo(dado, G):
    """Mechones mojados: cada uno es un manojo de hebras que hacen la misma onda en S (la fase, el largo y cuánto se despega son suyos) y se cierran en una punta fina. Unos van pegados al cráneo, los hombros
    y el pecho, otros se sueltan; encima, las que le cruzan la frente y los cachetes."""
    fu = CAB + _v(0, 0.04, -0.06); L = []; C = f._campos(_todo); NM = 62; ra = dado.random; um = (np.arange(NM) + ra(NM)) / NM; um = np.where(ra(NM) < 0.52, np.where(um < 0.5, um * 0.36, 1 - (1 - um) * 0.36), um)
    for a_, b_ in (_GA[:2], _GA[2:]): um = np.where((um > a_) & (um < b_), np.where(um < (a_ + b_) / 2, a_, b_), um)
    M = dict(fa=ra((NM, 3)) * 6.28, la=0.24 + 0.14 * ra(NM), am=0.55 + 0.75 * ra(NM), su=1.0 * (ra(NM) < 0.20)); m0, m1 = 0.10 * ra(NM), np.minimum(0.58 + 0.45 * ra(NM) ** 0.7 + 0.06 * _sm(0.36, 0.16, np.abs(um - 0.5)), 1.03); sal, an, tono = 0.002 + 0.022 * ra(NM) ** 2.0, 0.55 + 0.95 * ra(NM), ra(NM); vol = lambda v: 0.022 * _sm(0.0, 0.11, v) * _sm(0.46, 0.17, v)
    for tanda, (n, ns, lados, r0) in enumerate(((114, 26, 4, 0.0076), (186, 21, 3, 0.0037), (30, 21, 3, 0.0028))):
        q_ = lambda: ra((n, 1)); w = np.linspace(0, 1, ns)[None]; c = np.concatenate([np.arange(NM), dado.integers(0, NM, n - NM)]) if n > NM else dado.integers(0, NM, n)
        if tanda < 2: v0 = m0[c][:, None] + 0.10 * q_(); v1 = np.minimum(m1[c][:, None] * (0.86 + 0.16 * q_()), 1.04)
        else: v0 = 0.03 + 0.12 * q_(); v1 = 0.45 + 0.50 * q_()
        v = v0 + (v1 - v0) * w; u0 = um[c][:, None] + 0 * v; P = pelo_en(G, u0, v); P[:, 1:-1] = 0.5 * P[:, 1:-1] + 0.25 * (P[:, :-2] + P[:, 2:]); lat = pelo_en(G, _del_lado(u0, np.minimum(u0 + 0.02, 1)), v) - pelo_en(G, _del_lado(u0, np.maximum(u0 - 0.02, 0)), v); lat[..., 2] *= 0.2; lat = _u(lat); lat[:, 1:-1] = _u(0.5 * lat[:, 1:-1] + 0.25 * (lat[:, :-2] + lat[:, 2:])); o = _u((P - fu) * [1, 1, 0.35]); s = np.concatenate([np.zeros((n, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1) + v0 * 1.2
        lado, afuera = _onda(M, c, s); jun = 1 - 0.88 * _sm(0.32, 1.0, v / m1[c][:, None]); g = q_() * 6.28 + v * (1.0 + 2.0 * q_()); q2 = q_() ** 0.5; A = an[c][:, None] * (1.0 if tanda < 2 else 2.4); de = lado + 0.017 * A * q2 * np.cos(g) * jun + 0.0020 * np.sin(6.28 * q_() + s * (14 + 10 * q_())) * _sm(0.2, 0.6, v)
        ca = 0.003 + vol(v) + sal[c][:, None] * _sm(0.10, 0.50, v) + afuera + 0.012 * A * q2 * (1 + np.sin(g)) * 0.5 * jun + (0.030 * q_() * _sm(0.18, 0.60, v) * (0.6 + 0.4 * np.sin(6.28 * q_() + s * 12)) if tanda == 2 else 0.0)
        uu = _del_lado(u0, np.clip(u0 + de / 1.1, 0, 1)); P = P + lat * de[..., None] + o * (ca + 0 * v)[..., None]
        for _ in range(4):                                                            # no se mete en la piel: el empujón se reparte por la hebra, así la onda no se pierde
            q = P.reshape(-1, 3); d = C[3](q); N = C[2](q, 0.006); e = (N * np.clip(0.0075 - d, 0, 0.03)[:, None]).reshape(P.shape); e[:, 1:-1] = 0.5 * e[:, 1:-1] + 0.25 * (e[:, :-2] + e[:, 2:]); P = P + e * 1.35
        R = r0 * (0.55 + 0.95 * q_() ** 1.6) * (0.30 + 0.70 * _sm(0.0, 0.12, w)) * (1 - 0.93 * w ** 2.0); q = tubos(P, R, lados, ref=np.broadcast_to(o, P.shape)); q['uu'] = q['m'] * 0.137 % 1.7 + q['th'] * 0.03; q['vv'] = np.repeat(v.reshape(-1), lados) * 0.9; q['var'] = (0.62 * tono[c] + 0.38 * ra(n))[q['m']]; q['calor'] = np.zeros(len(q['V'])); q['lugar'] = np.stack([np.repeat(uu.reshape(-1), lados), np.repeat(v.reshape(-1), lados)], 1); q['T2'] = q['T2'][(q['m'][q['T2'][:, 0]] % 3 == 0) | (tanda != 1)]; L.append(q)
    P, lug = _de_cara(dado, G); w = np.linspace(0, 1, P.shape[1])[None]; n = len(P); R = 0.0030 * (0.7 + 0.7 * ra((n, 1))) * (0.35 + 0.65 * _sm(0.0, 0.10, w)) * (1 - 0.88 * w ** 2.2); q = tubos(P, R, 4, ref=np.broadcast_to(_u(P - CAB), P.shape)); q['uu'] = q['m'] * 0.137 % 1.7 + q['th'] * 0.03; q['vv'] = q['k'] * 0.7; q['var'] = ra(n)[q['m']]; q['calor'] = np.zeros(len(q['V'])); q['lugar'] = np.repeat(lug.reshape(-1, 2), 4, 0); L.append(q)
    p = juntar(L, 'pelo', 2)
    nu, nv = 120, 26; U, W = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 0.62, nv + 1), indexing='ij'); P = pelo_en(G, U, W); o = _u((P - fu) * [1, 1, 0.6]); s_ = U * 34 + 0.9 * np.sin(W * 13 + U * 40); al = 0.004 + 0.0085 * np.abs(np.sin(s_ * 3.14159 * 1.0)) ** 0.7 + 0.004 * np.sin(s_ * 9.0 + W * 20) + vol(W) * 0.85; al = al * _sm(0.62, 0.40, W) * _sm(0.0, 0.045, W) - 0.004 * _sm(0.45, 0.62, W) - 0.003 * _sm(0.03, 0.0, W); P = P + o * al[..., None]; V = P.reshape(-1, 3); m = nv + 1; T = np.array([(i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1) for i in range(nu) for j in range(nv)] + [(i * m + j, (i + 1) * m + j + 1, i * m + j + 1) for i in range(nu) for j in range(nv)], np.int32); N = f.normales_malla(V, T)
    if (N * o.reshape(-1, 3)).sum() < 0: T, N = T[:, ::-1], -N
    c = Pieza('masa_pelo', V, N, T, 8, uv=np.stack([U.reshape(-1) * 1.9, W.reshape(-1) * 0.92], 1), var=np.clip(W.reshape(-1) / 0.62, 0, 1)); c.lugar = np.stack([U.reshape(-1), W.reshape(-1)], 1); return p, c

# ------------------------------------------------------------------ las zarzas: arcos con púas que le salen del lomo, los hombros y los brazos, y las que le tejieron el pecho
def _media(q): q['T2'] = q['T2'][q['m'][q['T2'][:, 0]] % 2 == 0]; return q
def _puas(dado, E, R, cada, largo):
    """Púas a lo largo de unos tubos (E: m x n x 3, R: m x n): conos cortos, torcidos para atrás."""
    P, Q, de = [], [], []
    for i in range(len(E)):
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(E[i], axis=0), axis=1))]); x = cada * dado.random()
        while x < s[-1] * 0.93:
            k = min(int(np.searchsorted(s, x)), len(s) - 1); k = max(1, k); u = (x - s[k - 1]) / max(1e-6, s[k] - s[k - 1]); p = E[i, k - 1] * (1 - u) + E[i, k] * u; t = _u(E[i, k] - E[i, k - 1]); r = R[i, k]; w = _u(np.cross(t, dado.normal(size=3))); l = largo * (0.45 + 0.75 * dado.random()) * min(1.0, r / 0.006 + 0.25); P.append(np.array([p + w * r * 0.4, p + w * (r + l * 0.45) - t * l * 0.12, p + w * (r + l) - t * l * 0.45])); Q.append(np.array([min(r * 0.80, l * 0.32), min(r * 0.45, l * 0.17), 0.0006])); de.append(i); x += cada * (0.5 + dado.random())
    return np.array(P), np.array(Q), np.array(de)
def espinas(dado):
    """Zarzas en arco: salen de la piel, dan la vuelta en el aire y terminan enroscadas."""
    S = []
    for x, y, z, la in ((0.0, 0.36, 1.62, 0.20), (0.13, 0.34, 1.58, 0.24), (-0.12, 0.35, 1.60, 0.22), (0.24, 0.28, 1.54, 0.22), (-0.25, 0.27, 1.52, 0.25), (0.06, 0.42, 1.44, 0.20), (-0.18, 0.40, 1.36, 0.22), (0.20, 0.40, 1.32, 0.22), (0.02, 0.44, 1.22, 0.18), (-0.20, 0.42, 1.12, 0.20), (0.22, 0.42, 1.06, 0.18)): S.append((_v(0, 0.12, z - 0.05), _v(x, y - 0.12, 0.25 * (z > 1.4) + 0.08), la))
    for s_ in (1, -1):
        for t, g, la in ((-0.10, 0.55, 0.22), (0.04, 0.20, 0.24), (0.20, -0.10, 0.18), (0.36, 0.40, 0.22), (0.58, 0.05, 0.20), (0.80, 0.30, 0.22), (1.0, 0.35, 0.20)): c = HOM + (COD - HOM) * t; S.append((c * [s_, 1, 1], _v(s_ * 1.0, 0.50 + g, 0.50 - 0.45 * t), la * (0.85 + 0.35 * dado.random())))
        for a, z, la in ((78, 1.02, 0.18), (96, 0.88, 0.20), (84, 0.72, 0.18), (108, 0.60, 0.20)): q = math.radians(a) * s_; S.append((_v(0, 0.045, z), _v(math.sin(q), -math.cos(q), 0.15), la))
        for t, la in ((0.14, 0.15), (0.36, 0.13)): c = COD + (MUN - COD) * t; S.append((c * [s_, 1, 1], _v(s_ * 1.0, 0.5, 0.15), la))
    P, R, l1 = [], [], []
    for o, d, la in S:
        for h in range(1 + (dado.random() < 0.45)):
            p, n = _al_cuerpo(o + dado.normal(size=3) * 0.03 * h, _u(d) + dado.normal(size=3) * 0.16, t=0.75); l0 = la * (0.55 + 0.45 * dado.random()) * (0.62 if h else 1.0); t = _u(np.cross(n, dado.normal(size=3))); t = _u(t + _v(0, 0, 0.9 if dado.random() < 0.7 else -0.5)); t = _u(t - n * (t @ n)); b_ = np.cross(n, t); ro = l0 * 0.36; vu = 3.6 + 1.5 * dado.random(); q = np.linspace(-0.55, vu, 17); en = 1 - 0.50 * np.clip((q - 1.6) / 3.0, 0, 1); e = p[None] - n * 0.012 + n[None] * (ro * (0.55 + np.sin(q - 0.55) * en))[:, None] + t[None] * (ro * (0.8 - np.cos(q - 0.55) * en) - ro * 0.2)[:, None] + b_[None] * (0.20 * l0 * np.sin(q * 1.3 + 3 * dado.random()))[:, None] + (n[None] * np.sin(q * 3.1 + 6 * dado.random())[:, None] + t[None] * np.sin(q * 2.6 + 6 * dado.random())[:, None]) * 0.055 * l0; e = e - (e[0] - (p - n * 0.015)); u = np.linspace(0, 1, 17); P.append(e); R.append((0.0075 + 0.026 * l0) * (1 - 0.74 * u ** 1.5) * np.clip((1.0 - u) / 0.10, 0.12, 1) ** 0.6 * (1 + 0.18 * np.sin(u * 23 + l0 * 90) + 0.10 * np.sin(u * 51 + l0 * 40)) + 0.0004); l1.append(p)
    P, R, l1 = np.array(P), np.array(R), np.array(l1); q0 = tubos(P, R, 6, fibra=0.16, dado=dado); p2, r2, de = _puas(dado, P, R, 0.030, 0.031); q1 = _media(tubos(p2, r2, 4)); L = [q0, q1]
    for q, l in zip(L, (l1, l1[de])): q['uu'] = q['m'] * 0.31 % 1.7 + q['th'] * 0.09; q['vv'] = q['k'] * 0.2; q['var'] = 0.15 * np.ones(len(q['V'])); q['calor'] = 0.92 * np.ones(len(q['V'])); q['raiz'] = l[q['m']]
    p = juntar(L, 'espinas', 1); p.raiz = np.concatenate([q['raiz'] for q in L]); return p
def _pegar(P, fn, alto):
    """Lleva cada punto a la piel (y `alto` por encima)."""
    c = f._campos(fn); P = P.copy()
    for _ in range(7): d = c[3](P); N = c[2](P, 0.006); P = P - N * np.clip(d - alto, -0.05, 0.05)[:, None]
    return P
# por dónde cruzan las zarzas del pecho: (rumbo en grados, altura)
_ZA = [((-104, 1.44), (-54, 1.38), (-12, 1.27), (26, 1.15), (62, 1.08), (100, 1.10)), ((104, 1.43), (52, 1.36), (10, 1.29), (-30, 1.15), (-66, 1.06), (-104, 1.07)), ((-92, 1.26), (-40, 1.21), (0, 1.12), (40, 1.22), (92, 1.29)), ((-86, 1.12), (-30, 1.045), (12, 1.05), (50, 1.10), (94, 1.18)), ((-126, 1.52), (-64, 1.46), (-18, 1.385), (22, 1.37), (68, 1.45), (126, 1.52)), ((-76, 1.36), (-26, 1.335), (14, 1.21), (46, 1.27), (92, 1.36)), ((84, 1.02), (42, 1.03), (4, 1.19), (-36, 1.29), (-80, 1.31)), ((-98, 0.98), (-60, 1.01), (-20, 1.10), (20, 1.095), (58, 1.02), (98, 0.96)), ((-70, 1.19), (-24, 1.16), (18, 1.31), (58, 1.33), (100, 1.24)), ((-60, 1.10), (-20, 1.24), (12, 1.345), (44, 1.40), (80, 1.42)), ((66, 1.16), (30, 1.10), (-6, 1.17), (-42, 1.33), (-84, 1.40)), ((-88, 1.05), (-46, 1.12), (-8, 1.04), (30, 1.055), (74, 1.01))]
def zarzas_pecho(dado):
    """Las que le tejieron el pecho: nueve gruesas que se cruzan y un enredo de finas entre ellas, pegadas a la piel."""
    def curva(K, n): K = np.asarray(K, float); q = pasar(np.concatenate([K * [0.0045, 1.0], np.zeros((len(K), 1))], 1), n); a = q[:, 0] / 0.0045 + 2.4 * np.sin(np.linspace(0, 9, n) + 6 * dado.random()); z = q[:, 1] + 0.008 * np.sin(np.linspace(0, 13, n) + 6 * dado.random()); r = piel_en(a / 360, z) + 0.01; a = np.radians(a); return np.stack([np.sin(a) * r, 0.045 - np.cos(a) * r, z], 1)
    L = []; C_ = [np.array([_pegar(curva(k, 36), carnes, 0.010) for k in _ZA]), []]
    for i in range(27): a0, z0 = -96 + 192 * dado.random(), 1.00 + 0.38 * dado.random(); s = 1 if dado.random() < 0.5 else -1; la = 36 + 60 * dado.random(); dz = (dado.random() - 0.5) * 0.34; C_[1].append(_pegar(curva(((a0, z0), (a0 + s * la * 0.35, z0 + dz * 0.2 + 0.03 * (dado.random() - 0.5)), (a0 + s * la * 0.7, z0 + dz * 0.7), (a0 + s * la, np.clip(z0 + dz, 0.97, 1.42))), 15), carnes, 0.005 + 0.010 * dado.random()))
    u = np.linspace(0, 1, 36)[None]; m = len(_ZA); R0 = (0.0120 + 0.0068 * dado.random((m, 1))) * (1 - 0.35 * np.abs(u - 0.5) * 2) * (1 + 0.16 * np.sin(u * 61 + 9 * dado.random((m, 1)))); u1 = np.linspace(0, 1, 15)[None]; R1 = (0.0046 + 0.0050 * dado.random((27, 1))) * (1 - 0.75 * u1 ** 2) + 0.0006
    for P, R, lados, fi in ((C_[0], R0, 6, 0.18), (np.array(C_[1]), R1, 4, 0.0)): q = tubos(P, R, lados, fibra=fi, dado=dado); L.append(q)
    p2, r2, _ = _puas(dado, C_[0], R0, 0.040, 0.023); L.append(_media(tubos(p2, r2, 4))); p3, r3, _ = _puas(dado, np.array(C_[1])[:14], R1[:14], 0.062, 0.014); L.append(_media(tubos(p3, r3, 3))); return L
def bejucos(dado):
    """Las del pecho, las que suben del nido por los costados del vientre y las que se le enroscan en los brazos, siempre con brazos. No le pasan por encima a los ojos."""
    C = f._campos(base); S = []
    for i in range(10): a = math.radians((-1 if i % 2 else 1) * (50 + 72 * (i + dado.random()) / 10)); S.append((_v(math.sin(a) * 0.36, 0.0 - math.cos(a) * 0.42, 0.37), _v(0.5 * (dado.random() - 0.5), 0, 1), int(18 + 34 * dado.random()), 0.0046 + 0.0040 * dado.random(), _v(0, 0, 0.16)))
    for s_ in (1, -1):
        for A, B, t, g, n, r in ((HOM, COD, 0.05, 1.0, 62, 0.0076), (HOM, COD, 0.55, -0.8, 48, 0.0060), (COD, MUN, 0.00, 1.1, 58, 0.0068), (COD, MUN, 0.45, -0.9, 30, 0.0052)): c = (A + (B - A) * t) * [s_, 1, 1]; ax = _u((B - A) * [s_, 1, 1]); w = _u(np.cross(ax, _v(0.1, 1, 0.3))); S.append((c + w * 0.16, _u(np.cross(ax, w)) * g + ax * 0.75, n, r, ax * 0.10))
    paso = 0.017; NMAX = 84; Ojc = OJV[:, :3] + OJV[:, 3:6] * 0.02
    def camina(S):
        m = len(S); P = np.array([q[0] for q in S]); D = _u(np.array([q[1] for q in S])); F = np.array([q[4] for q in S]); R = []; vir = np.zeros(m)
        for _ in range(5): d = C[3](P); N = C[2](P, 0.006); P = P - N * np.clip(d - 0.003, -0.06, 0.06)[:, None]
        R.append(P.copy()); ND = [N.copy()]
        for k in range(NMAX - 1):
            vir = vir * 0.88 + dado.normal(size=m) * 0.17; lat = np.cross(N, D); W = P[:, None] - Ojc[None]; l = np.linalg.norm(W, axis=2); ap = (W / (l[..., None] + 1e-9) * np.clip(1 - l / (OJV[:, 9][None] * 2.1 + 0.02), 0, 1)[..., None]).sum(1); D = D + lat * vir[:, None] * 0.55 + F * 0.35 + ap * 1.3; D = _u(D - N * (D * N).sum(1, keepdims=True)); P = P + D * paso
            for _ in range(3): d = C[3](P); N = C[2](P, 0.006); P = P - N * np.clip(d - 0.003, -0.03, 0.03)[:, None]
            R.append(P.copy()); ND.append(N.copy())
        return np.stack(R, 1), np.stack(ND, 1)
    P1, N1 = camina(S); S2 = []
    for i, q in enumerate(S):
        for j in range(2 + int(q[2] > 30) * 2): k = int((0.12 + 0.70 * dado.random()) * q[2]); d = P1[i, k + 1] - P1[i, k]; lat = np.cross(N1[i, k], _u(d)); S2.append((P1[i, k], _u(d) + lat * (1 if (i + j) % 2 else -1) * (0.7 + 0.8 * dado.random()), int(6 + 13 * dado.random()), q[3] * (0.45 + 0.25 * dado.random()), q[4] * 0.5))
    P2, N2 = camina(S2); L = zarzas_pecho(dado)
    for SS, PP, nn, lados in ((S, P1, 34, 5), (S2, P2, 11, 4)):
        E, R = [], []
        for i, q in enumerate(SS): n = q[2]; e = pasar(PP[i, :n], nn); E.append(e); u = np.linspace(0, 1, nn); R.append(q[3] * (1 - 0.35 * u) * np.clip((1 - u) / 0.30, 0, 1) ** 0.6 * (1 + 0.20 * np.sin(u * n * 0.9 + i) + 0.25 * np.maximum(0, np.sin(u * n * 0.37 + 2 * i)) ** 6) + 0.0009)
        q = tubos(np.array(E), np.array(R), lados, fibra=0.16 if lados > 4 else 0.0, dado=dado); L.append(q)
        if nn > 20: p2, r2, _ = _puas(dado, np.array(E), np.array(R), 0.070, 0.018); L.append(_media(tubos(p2, r2, 4)))
    for i, q in enumerate(L): q['uu'] = q['m'] * 0.29 % 1.7 + q['th'] * 0.07; q['vv'] = q['k'] * (0.9 if len(q['V']) / (q['m'].max() + 1) > 60 else 0.2); q['var'] = 0.12 * np.ones(len(q['V'])); q['calor'] = 0.60 * np.ones(len(q['V']))
    return juntar(L, 'bejucos', 1)

# ------------------------------------------------------------------ el lodo: el charco que arrastra entre las raíces
@njit(cache=True, fastmath=True)
def lodo_z(x, y):
    """Barro que se amontona hacia el medio y agua quieta en los huecos (a 22 mm del piso)."""
    r = math.sqrt(x * x + y * y); h = 0.120 * suave(0.72, 0.10, r) + 0.050 * ruido(x * 5.5, y * 5.5, 2.0) + 0.022 * ruido(x * 13.0, y * 13.0, 5.0) - 0.004; return max(h, 0.022) * suave(0.98, 0.72, r + 0.10 * ruido(x * 4, y * 4, 9.0)) + 0.003
def lodo(R=0.86, ani=17, lados=56):
    P = [(0.0, 0.0)] + [(((j + 1) / ani) ** 0.8, (k + 0.5 * (j % 2)) / lados * 2 * math.pi) for j in range(ani) for k in range(lados)]; r, q = np.array(P).T; x, y = r * R * np.cos(q), r * R * np.sin(q) + 0.045; z = np.array([lodo_z(float(a), float(b)) for a, b in zip(x, y - 0.045)]); V = np.stack([x, y, z], 1); T = [(0, 1 + k, 1 + (k + 1) % lados) for k in range(lados)]
    for j in range(ani - 1): a, b = 1 + j * lados, 1 + (j + 1) * lados; T += [(a + k, b + k, b + (k + 1) % lados) for k in range(lados)] + [(a + k, b + (k + 1) % lados, a + (k + 1) % lados) for k in range(lados)]
    T = np.array(T, np.int32); N = f.normales_malla(V, T); T, N = (T, N) if N[:, 2].sum() > 0 else (T[:, ::-1], -N); p = Pieza('lodo', V, N, T, 10, uv=np.stack([x / R, (y - 0.045) / R], 1), var=np.clip((z - 0.024) / 0.06, 0, 1)); p.poca = 0.7; return p

# ------------------------------------------------------------------ de quién es cada punto de la cabeza
@njit(parallel=True, fastmath=True)
def _u_l(P):
    o = np.empty((P.shape[0], 2))
    for i in prange(P.shape[0]): x, y, z = P[i, 0], P[i, 1], P[i, 2]; yy, zz = _cerrar(y, z); o[i, 0] = arriba(x, y, z); o[i, 1] = abajo(x, yy, zz)
    return o
def de_quijada(V):
    """Cuánto se mueve cada punto (visto desde el centro de la cabeza) con la quijada."""
    q = _u_l(V); an = 0.0012 + 0.040 * _sm(-0.165, -0.060, V[:, 1]); w = _sm(-an, an, q[:, 0] - q[:, 1]); w = np.where(V[:, 2] < -0.205, 1.0, w); at = _sm(0.075, -0.045, V[:, 1]); ba = _sm(-0.330, -0.215, V[:, 2]); return w * at * ba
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
def babas(dado):
    """Hilos de baba del labio de arriba al de abajo: cerrada se aplastan, abierta se estiran. `lugar`: (cuál, de arriba a abajo)."""
    P, R = [], []; h = _v(0, *QUI); M = rot((1, 0, 0), ABRE)
    for fi in (-0.92, 0.30, 0.78):
        x, y = math.sin(fi) * BA * 0.955, BY - math.cos(fi) * BB * 0.955; a = _v(x, y, boca_z(fi) + 0.002); b = (_v(x * 0.98, y + 0.004, boca_zl(fi) - 0.004) - h) @ M.T + h; u = np.linspace(0, 1, 8)[:, None]; P.append(a * (1 - u) + b * u + CAB); u = u[:, 0]; R.append(0.0006 + 0.0034 * (np.abs(u - 0.5) * 2) ** 3.0 * (0.7 + 0.6 * dado.random()) + 0.0016 * np.exp(-((u - 0.30 - 0.4 * dado.random()) / 0.07) ** 2))
    return tubos(np.array(P), np.array(R), 5)
LEN = [CAB + _v(0, 0.015, -0.142), CAB + _v(0, -0.068, -0.136), CAB + _v(0, -0.135, -0.142), CAB + _v(0, -0.190, -0.154)]
def lengua():
    P = pasar(LEN, 16); u = np.linspace(0, 1, 16); R = np.array([0.050 * (0.72 + 0.5 * np.sin(np.clip(u * 1.25, 0, 1) * np.pi) ** 0.8) * np.clip((1.02 - u) / 0.22, 0.05, 1) ** 0.5]); q = tubos(P[None], R, 14, ref=np.broadcast_to(_v(0, 0, 1), (1, 16, 3)), chato=0.26); q['V'][:, 2] -= 0.004 * np.exp(-((q['V'][:, 0]) / 0.011) ** 2); return q

# ------------------------------------------------------------------ todas las piezas
def piezas_sueltas(dado): return [raices(dado), juntar(ruedo_hilos(dado) + [raigones(dado)], 'ruedo', 1), algas(dado), espinas(dado), bejucos(dado), *pelo(dado, guias()), lodo()]
def _de_ojos(V):
    """La distancia de cada punto al ojo del vientre más cercano, en sus medios anchos."""
    c = np.full(len(V), 9.0)
    for o in OJV: c = np.minimum(c, np.linalg.norm(V - o[:3] - o[3:6] * 0.3 * o[9], axis=1) / o[9])
    return c
def tirante(V): q = np.sqrt((((V - VIE) / RV) ** 2).sum(1)); return _sm(1.13, 1.02, q) * _sm(0.12, -0.08, V[:, 1])
def armar(prev=True):
    dado = np.random.default_rng(3); L = []; K = 0.7 if prev else 1.0
    V, N, T = malla_sdf(cuerpo, ((-0.80, -0.72, 0.22), (0.80, 0.56, 1.68)), 0.0055 if not prev else 0.0080, int(70000 * K)); q = _de_ojos(V); L.append(Pieza('cuerpo', V, N, T, 0, uv=np.stack([tirante(V), 0.35 * _sm(1.60, 1.05, q)], 1), calor=np.exp(-(np.maximum(q - 1.0, 0) / 0.75) ** 2)))
    V, N, T = malla_sdf(cabeza, ((-0.24, -0.32, -0.46), (0.24, 0.27, 0.27)), 0.0030 if not prev else 0.0042, int(37000 * K)); g = _u_l(V); fi = np.arctan2(V[:, 0] / BA, -(V[:, 1] - BY) / BB); zm = np.array([boca_z(float(q)) for q in fi]); zl = np.array([boca_zl(float(q)) for q in fi]); yz = np.array([_cerrar(float(a), float(b)) for a, b in V[:, 1:]]); he = np.sqrt((V[:, 0] / BA) ** 2 + ((V[:, 1] - BY) / BB) ** 2); ar = g[:, 0] < g[:, 1] + 0.004; ba = g[:, 1] < g[:, 0] + 0.004; la = np.maximum(_sm(0.031, 0.013, np.abs(V[:, 2] - zm - 0.010)) * ar, _sm(0.036, 0.016, np.abs(yz[:, 1] - zl + 0.013)) * ba) * _sm(0.88, 0.95, he) * _sm(1.42, 1.15, np.abs(fi))
    cu = np.array([cueva(*q) for q in V]); mat = np.where((cu < 0.010) & (he < 0.93), 6, 0); sa = _sm(-0.180, -0.245, V[:, 2]) * _sm(0.055, -0.045, V[:, 1]) * _sm(0.150, 0.090, np.abs(V[:, 0])); e = (np.stack([np.abs(V[:, 0]), V[:, 1], V[:, 2]], 1) - OJO); oj = _sm(0.080, 0.050, np.linalg.norm(e, axis=1)); L.append(Pieza('cabeza', V + CAB, N, T, mat, uv=np.stack([np.zeros(len(V)), np.maximum(la, 0.75 * oj)], 1), var=sa))
    for l, a, b in manos(int(13000 * K), 0.0032 if not prev else 0.0042): L.append(Pieza('mano_' + l, *a, 0, uv=np.zeros((len(a[0]), 2)))); L.append(Pieza('garras_' + l, *b[:3], 3, uv=b[3] * [0.3, 1.0], var=b[4]))
    def suma(Q, nombre, mat, **k): o = np.cumsum([0] + [len(q[0]) for q in Q]); p = Pieza(nombre, np.concatenate([q[0] for q in Q]), np.concatenate([q[1] for q in Q]), np.concatenate([q[2] + i for q, i in zip(Q, o)]).astype(np.int32), mat, uv=np.concatenate([q[3] for q in Q]), **k); p.cual = np.concatenate([np.full(len(q[0]), q[4]) for q in Q]); return p
    G, A, B = globos_malla(); p = suma(G, 'globos', 5); p.calor = np.clip(OJV[p.cual, 9] / 0.063, 0, 1); p.var = p.cual / 16.0; p.poca = 0.75; L.append(p); p = suma(A + B, 'parpados', 0); p.abajo = np.concatenate([np.zeros(sum(len(q[0]) for q in A)), np.ones(sum(len(q[0]) for q in B))]); p.calor = np.full(len(p.V), 0.45); p.poca = 1.0; L.append(p)
    V, N, T, k = bordes(6, 26); p = Pieza('bordes', V, N, T, 0, uv=np.zeros((len(V), 2)) + [0, 0.28], calor=np.full(len(V), 0.80)); p.cual = k; p.poca = 0.6; L.append(p)
    for s_, l in ((1, 'i'), (-1, 'd')):
        V, N, T, U = esfera(RO); M = MOJO[s_]; p = Pieza('ojo_' + l, V @ M.T + COJO[s_], N @ M.T, T, 4, uv=U); p.poca = 0.6; L.append(p)
        for n, t0, t1 in (('pa_', 53, 150), ('pb_', -52, -150)): V, N, T = parpado(RO + 0.0014, t0, t1); L.append(Pieza(n + l, V @ M.T + COJO[s_], N @ M.T, T, 0, uv=np.zeros((len(V), 2)) + [0, 0.70]))
    q = babas(dado); q['uu'] = q['th']; q['vv'] = q['k']; p = juntar([q], 'babas', 7); p.baja = q['k']; p.T2 = p.T; L.append(p); q = lengua(); q['uu'] = q['th']; q['vv'] = q['k']; q['var'] = np.ones(len(q['V'])); p = juntar([q], 'lengua', 6); p.T2 = p.T; p.lugar = np.stack([q['k'], q['k']], 1); L.append(p)
    return L + piezas_sueltas(dado)

def charco(R=1.30, ani=7, lados=44):
    """Un disco de agua a ras del piso. uv: el lugar en el disco (-1 a 1)."""
    P = [(0.0, 0.0)] + [((j + 1) / ani, k / lados * 2 * math.pi) for j in range(ani) for k in range(lados)]; r, q = np.array(P).T; U = np.stack([r * np.cos(q), r * np.sin(q)], 1); V = np.concatenate([U * R, np.full((len(U), 1), 0.004)], 1); T = [(0, 1 + k, 1 + (k + 1) % lados) for k in range(lados)]
    for j in range(ani - 1): a, b = 1 + j * lados, 1 + (j + 1) * lados; T += [(a + k, b + k, b + (k + 1) % lados) for k in range(lados)] + [(a + k, b + (k + 1) % lados, a + (k + 1) % lados) for k in range(lados)]
    p = Pieza('charco', V, np.tile([[0.0, 0.0, 1.0]], (len(V), 1)), np.array(T, np.int32), 9, uv=U); p.poca = 1.0; return p
# ------------------------------------------------------------------ el esqueleto, los nodos y el archivo del juego
NAU, NAV = 18, 4                                                                      # el ruedo: columnas y filas
ZONAS = {'v_i': (_v(0.33, -0.25, 0.66), 0.34), 'v_d': (_v(-0.33, -0.25, 0.66), 0.34), 'v_f': (_v(0.0, -0.58, 0.68), 0.30), 'v_a': (_v(0.0, -0.42, 0.98), 0.30), 'v_b': (_v(0.0, -0.36, 0.36), 0.34)}
SENO = {'s_i': (_v(0.150, -0.165, 1.110), 0.190), 's_d': (_v(-0.150, -0.165, 1.110), 0.190)}
BUC = CAB + _v(0, -0.036, -0.262)
def aprieta(L, s=8):
    """El mismo cuerpo en menos bytes: los puntos caen en una grilla de 0,3 mm y las normales en una de medio grado (los ojos y la cabeza, un cuarto). A la vista no cambia nada y el archivo se comprime mejor."""
    V = np.concatenate([p.V for p in L]); a, b = V.min(0), V.max(0); c = (a + b) / 2; e = float((b - a).max() / 2 * 1.0005); import exportar as ex
    for p in L:
        borde = ((p.V <= a) | (p.V >= b)).any(1, keepdims=True); p.V = np.where(borde, p.V, np.clip(c + np.round((p.V - c) / e * 32767 / s) * s * e / 32767, a, b)); n = 256 if p.nombre[:3] in ('cab', 'ojo', 'glo', 'par', 'bor') else 128; o = np.round(ex.octa(p.N) * n) / n; z = 1 - np.abs(o).sum(1, keepdims=True); x = np.where(z >= 0, o, (1 - np.abs(o[:, ::-1])) * np.where(o >= 0, 1.0, -1.0)); p.N = _u(np.concatenate([x, z], 1)); p.ao = np.round(np.clip(p.ao, 0, 1) * 255 / 4) * 4 / 255; p.curva = np.round(np.clip(p.curva, 0, 1) * 255 / 4) * 4 / 255
def montar(ruta='madre', prev=False):
    import exportar as ex; L = armar(prev); Q = {p.nombre: p for p in L}; H = []; V3 = lambda a: [round(float(x), 5) for x in a]
    def hu(n, p, a): H.append(dict(n=n, p=p, a=V3(a))); return len(H) - 1
    hu('raiz', -1, (0, 0, 0)); hu('pelvis', 0, (0, 0.100, 0.500)); hu('lomo', 1, (0, 0.170, 0.850)); hu('pecho', 2, (0, 0.130, 1.170)); hu('cuello', 3, (0, -0.010, 1.430)); hu('cabeza', 4, CAB + [0, 0.085, -0.075]); hu('mandibula', 5, CAB + [0, *QUI])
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
    hu('piso', -1, (0, 0, 0)); ip = len(H) - 1; ov = len(H)
    for i, o in enumerate(OJV):
        for n in ('gv', 'va', 'vb'): hu(f'{n}{i}', -1, o[:3] + o[3:6] * HUN * o[9])
    # --- pesos: primero los huesos, encima la carne que tiembla
    tor = [(1, (0, 0.10, 0.40), H[2]['a'], 0.34), (2, H[2]['a'], H[3]['a'], 0.34), (3, H[3]['a'], (0, 0.10, 1.52), 0.30)]; bra = [t for l, s_ in (('i', 1), ('d', -1)) for t in ((ix['brazo_' + l], HOM * [s_, 1, 1] + (COD - HOM) * [s_, 1, 1] * 0.10, COD * [s_, 1, 1], 0.108), (ix['ante_' + l], COD * [s_, 1, 1], MUN * [s_, 1, 1], 0.065))]
    def cuatro(h, w): o = np.argsort(-w, 1)[:, :4]; w = np.take_along_axis(w, o, 1); w = np.where(w < 0.015, 0, w); return np.take_along_axis(h, o, 1), w / w.sum(1, keepdims=True)
    def de_cuerpo(V, con=True):
        h, w = ex.pesos_tramos(V, tor + (bra if con else []), 0.085)
        if con: de = _sm(-0.050, 0.040, f._campos(carnes)[3](V) - f._campos(_brazos)[3](V)); eb = np.isin(h, [t[0] for t in bra]); w2 = np.where(eb, w * de[:, None], w); su = w2.sum(1); so = su < 1e-3; w = np.where(so[:, None], w, w2 / np.maximum(su, 1e-3)[:, None]); h[so & (de < 0.5)] = 3
        q = np.sqrt((((V - VIE) / RV) ** 2).sum(1)); br_ = np.isin(h, [t[0] for t in bra]) @ np.ones(4) * 0 + (np.isin(h, [t[0] for t in bra]) * w).sum(1); vi = 0.94 * _sm(1.32, 1.02, q) * _sm(0.24, -0.16, V[:, 1]) * (1 - br_); E = []; tot = np.zeros(len(V))
        for n, (c, r) in ZONAS.items(): b = 0.62 * vi * np.clip(1 - np.linalg.norm(V - c, axis=1) / r, 0, 1) ** 0.8; E.append((ix[n], b)); tot = tot + b
        for n, (c, r) in SENO.items(): b = 0.85 * _sm(1.0, 0.25, np.linalg.norm((V - c) * [1, 1, 1.35], axis=1) / r) * _sm(0.02, -0.10, V[:, 1]) * (1 - br_); vi = vi * (1 - b); E = [(i, x * (1 - b)) for i, x in E]; E.append((ix[n], b))
        re = np.clip(vi - sum(x for i, x in E[:5]), 0, 1); E.append((ix['vientre'], re)); s_ = sum(x for _, x in E); return cuatro(np.concatenate([h] + [np.full((len(V), 1), i) for i, _ in E], 1), np.concatenate([w * (1 - s_)[:, None]] + [x[:, None] for _, x in E], 1))
    def fijo(p, i): p.huesos = np.tile([[i, 0, 0, 0]], (len(p.V), 1)); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    Q['cuerpo'].huesos, Q['cuerpo'].pesos = de_cuerpo(Q['cuerpo'].V); oh, ow = de_cuerpo(OJV[:, :3]); p = Q['bordes']; p.huesos, p.pesos = oh[p.cual], ow[p.cual]; un = lambda p, i: (np.stack([i, i * 0, i * 0, i * 0], 1), np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))); p = Q['globos']; p.huesos, p.pesos = un(p, ov + p.cual * 3); p = Q['parpados']; p.huesos, p.pesos = un(p, (ov + p.cual * 3 + 1 + p.abajo).astype(int)); Q['bejucos'].huesos, Q['bejucos'].pesos = de_cuerpo(Q['bejucos'].eje); Q['espinas'].huesos, Q['espinas'].pesos = de_cuerpo(Q['espinas'].raiz)
    c = Q['cabeza']; q = c.V - CAB; j = de_quijada(q); gar = _sm(-0.168, -0.262, q[:, 2]) * _sm(0.120, 0.010, q[:, 1]) * _sm(0.250, 0.095, np.linalg.norm((q - (BUC - CAB)) * [1, 1, 1.15], axis=1)); pe = _sm(-0.245, -0.355, q[:, 2]); cu = _sm(-0.110, -0.250, q[:, 2]) * (1 - j); b = 0.92 * gar * (1 - 0.6 * pe); r = 1 - b; pj = j * r; r = r - pj; pp = r * pe; r = r - pp; pc = r * cu; r = r - pc; c.huesos = np.tile([[ix['buche'], ix['mandibula'], 3, 4, 5]], (len(c.V), 1)); c.huesos, c.pesos = cuatro(c.huesos, np.stack([b, pj, pp, pc, r], 1))
    for l in 'id':
        s_ = 1 if l == 'i' else -1; fijo(Q['ojo_' + l], ix['ojo_' + l]); fijo(Q['pa_' + l], ix['pa_' + l]); fijo(Q['pb_' + l], ix['pb_' + l]); J = DEDOS[l]; tr = [(ix['ante_' + l], COD * [s_, 1, 1], MUN * [s_, 1, 1] - (MUN - COD) * [s_, 1, 1] * 0.03, 0.060)] + [(ix['mano_' + l], MUN * [s_, 1, 1], J[i, 0], 0.030) for i in range(4)] + [(ded[l][i][k], J[i, k], J[i, k + 1], 0.024) for i in range(4) for k in range(3)]; p = Q['mano_' + l]; p.huesos, p.pesos = ex.pesos_tramos(p.V, tr, 0.018)
        p = Q['garras_' + l]; k = np.round(p.var * 3).astype(int); p.huesos = np.stack([np.array([ded[l][i][2] for i in range(4)])[k]] + [k * 0] * 3, 1); p.pesos = np.tile([[1.0, 0, 0, 0]], (len(p.V), 1))
    p = Q['babas']; p.huesos = np.tile([[5, ix['mandibula'], 0, 0]], (len(p.V), 1)); p.pesos = np.stack([1 - p.baja, p.baja, p.baja * 0, p.baja * 0], 1); fijo(Q['lodo'], ip)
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
    c = Q['cabeza']; q = c.V - CAB; recortar(c, ~((q[:, 1] > 0.10) & (q[:, 2] > -0.05)) & (q[:, 2] > -0.440)); f.hornear_oclusion(L, h=0.019 if prev else 0.0165, largo=0.55, rayos=110 if prev else 160, extra=0.16)
    for p in L:
        f.curvatura(p)
        if hasattr(p, 'curva0'): p.curva = p.curva0
    p = charco(); fijo(p, ip); p.ao = np.ones(len(p.V)); p.curva = np.full(len(p.V), 0.5); L.append(p)
    for p in L: print(f'{p.nombre:12s} {len(p.V):6d} {len(p.T):6d} {len(getattr(p, "T2", [])):6d}  hueso {int(p.huesos.max()):4d}')
    aprieta(L); lv = ex.liviana; ex.liviana = lambda p, q: p.T2 if hasattr(p, 'T2') else lv(p, q); ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/' + ruta + '.fj'), L, H, dict(id=ruta, telas=telas, dedos=ded, rz=[brz, NR, NN], ra=[[a, la, r] for a, la, r in _RA], abre=math.degrees(ABRE), ojo=dict(i=V3(UOJO), d=V3(UOJO * [1, -1, -1]), mi=V3(DOJO), md=V3(DOJO * [-1, 1, 1])), ojv=dict(b=ov, l=[dict(c=V3(o[:3] + o[3:6] * HUN * o[9]), n=V3(o[3:6]), a=V3(o[6:9]), r=round(float(o[9]), 4), ab=round(_abre(o[10]), 2), h=[int(x) for x in oh[i]], w=[round(float(x), 4) for x in ow[i]]) for i, o in enumerate(OJV)]), mano=dict(f=V3(MANO_F), p=V3(MANO_P)), puntas={l: [V3(DEDOS[l][i, 3]) for i in range(4)] for l in 'id'}, lengua=V3(LEN[3]), boca=V3(CAB + [0, BY - BB + 0.015, -0.122])), poca=0.31 if prev else 0.205); ex.liviana = lv
def recortar(p, vale):
    """Saca los triángulos con algún punto que no vale (lo que siempre queda tapado)."""
    T = p.T[vale[p.T].all(1)]; u = np.unique(T); i = np.full(len(p.V), -1); i[u] = np.arange(len(u)); p.T = i[T].astype(np.int32)
    for k in ('V', 'N', 'mat', 'uv', 'calor', 'var', 'ao', 'curva', 'huesos', 'pesos'):
        if getattr(p, k) is not None: setattr(p, k, getattr(p, k)[u])
    return p

COLOR = {0: ((0.115, 0.095, 0.070), 0, 0.34), 1: ((0.028, 0.021, 0.013), 0, 0.35), 2: ((0.020, 0.026, 0.018), 0, 0.30), 3: ((0.085, 0.070, 0.048), 0, 0.22), 4: ((0.35, 0.75, 0.30), 0, 0.10), 5: ((0.20, 0.42, 0.24), 0, 0.12), 6: ((0.16, 0.040, 0.034), 0, 0.25), 7: ((0.42, 0.38, 0.26), 0, 0.3), 8: ((0.016, 0.021, 0.015), 0, 0.35), 10: ((0.012, 0.013, 0.009), 0, 0.12)}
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
        V, N, T = malla_sdf(cabeza, ((-0.24, -0.32, -0.46), (0.24, 0.27, 0.27)), 0.0030, 110000); A, B, C = malla_sdf(globo, ((-0.16, -0.21, -0.02), (0.16, -0.07, 0.10)), 0.0030, 6000); ang = float(sys.argv[2]) if len(sys.argv) > 2 else math.degrees(ABRE); V2 = abrir(V, de_quijada(V), ang); cu = np.array([cueva(*p) for p in V]); neg = (cu < 0.010) & (np.sqrt((V[:, 0] / BA) ** 2 + ((V[:, 1] - BY) / BB) ** 2) < 0.93); col = np.where(neg[:, None], [[0.004, 0.003, 0.003, 0.0]], [[0.125, 0.112, 0.085, 0.0]])
        L = [(V2, f.normales_malla(V2, T), T, col, 0, 0.36), (A, B, C, (0.35, 0.75, 0.30), 0, 0.10)]; V_ = [((-1.42, -1.72, -0.10), (0, -0.05, -0.02)), ((0.0, -2.2, 0.10), (0, -0.05, -0.02)), ((-0.95, -1.30, 1.25), (0, -0.05, -0.02))]
        if len(sys.argv) > 3: mira(L, f'{DIR}/cabeza_g.png', [((-1.42, -1.72, -0.10), (0, -0.10, -0.03)), ((0.25, -2.2, 0.10), (0, -0.10, -0.03))], tam=(760, 860), lente=125, muestras=16, luces=CLAVE)
        else: mira(L, f'{DIR}/cabeza.png', V_, tam=(520, 640), lente=80, muestras=12, luces=CLAVE)
    if q == 'cuerpo':
        V, N, T = malla_sdf(cuerpo, ((-0.80, -0.72, 0.22), (0.80, 0.56, 1.68)), 0.0055, 150000); Vc, Nc, Tc = malla_sdf(cabeza, ((-0.24, -0.32, -0.46), (0.24, 0.27, 0.27)), 0.0045, 44000); Vc = Vc + CAB; G, H, I = malla_sdf(globo, ((-0.16, -0.21, -0.02), (0.16, -0.07, 0.10)), 0.0040, 3000)
        L = [(V, N, T, *COLOR[0]), (Vc, Nc, Tc, *COLOR[0]), (G + CAB, H, I, *COLOR[4])]; gl, pa, pb = globos_malla(); L += [(*k[:3], *COLOR[5]) for k in gl] + [(*k[:3], *COLOR[0]) for k in pa + pb] + [(*bordes()[:3], *COLOR[0])]
        for l, a_, b_ in manos(12000, 0.0036): L += [(*a_, *COLOR[0]), (*b_[:3], *COLOR[3])]
        if len(sys.argv) > 2:
            dado = np.random.default_rng(3); PZ = piezas_sueltas(dado); L += [(p.V, p.N, p.T, *COLOR[int(p.mat[0])]) for p in PZ]; print({p.nombre: (len(p.V), len(p.T), len(getattr(p, 'T2', []))) for p in PZ})
        retrato(L, f'{DIR}/cuerpo.png')
    if q == 'pelo':   # solo la cabeza, el lomo y el pelo, en borrador
        V, N, T = malla_sdf(cuerpo, ((-0.80, -0.72, 0.22), (0.80, 0.56, 1.72)), 0.0110, 40000); Vc, Nc, Tc = malla_sdf(cabeza, ((-0.24, -0.32, -0.46), (0.24, 0.27, 0.27)), 0.0052, 30000); G, H, I = malla_sdf(globo, ((-0.16, -0.21, -0.02), (0.16, -0.07, 0.10)), 0.0060, 1500); dado = np.random.default_rng(3); PZ = pelo(dado, guias()); print({p.nombre: (len(p.V), len(p.T)) for p in PZ}); L = [(V, N, T, *COLOR[0]), (Vc + CAB, Nc, Tc, *COLOR[0]), (G + CAB, H, I, *COLOR[4])] + [(p.V, p.N, p.T, *COLOR[int(p.mat[0])]) for p in PZ]
        ps = math.radians(42); mira(L, f'{DIR}/pelo.png', [((-math.sin(ps) * 3.4, -math.cos(ps) * 3.4, 1.62), (0.02, -0.05, 1.42)), ((-2.2, 2.6, 2.4), (0, 0.05, 1.35)), ((0.4, -3.3, 1.75), (0, -0.05, 1.42))], tam=(620, 800), lente=78, muestras=14, luces=[((-2.4, -2.6, 2.9), (1.0, 0.97, 0.86), 150, 0.6), ((2.6, 1.0, 1.3), (0.35, 1.0, 0.35), 110, 0.6), ((-1.0, 2.4, 2.6), (0.55, 0.9, 0.8), 130, 0.6)])
    if q == 'mano':
        L = []
        for l, a_, b_ in manos()[:1]: L += [(*a_, *COLOR[0]), (*b_[:3], *COLOR[3])]
        c = MUN * [-1, 1, 1] + _v(0, -0.09, -0.22); k = [(tuple(c + _v(*p)), col, e, r) for p, col, e, r in (((-1.2, -1.4, 1.2), (1, 0.97, 0.86), 24, 0.3), ((1.3, 0.4, 0.4), (0.35, 1, 0.35), 24, 0.3), ((-0.4, 1.3, 0.8), (0.35, 0.9, 0.7), 16, 0.3))]
        mira(L, f'{DIR}/mano.png', [(tuple(c + _v(-0.85, -1.05, 0.10)), tuple(c)), (tuple(c + _v(1.0, -0.8, 0.25)), tuple(c)), (tuple(c + _v(-0.7, -0.7, 1.0)), tuple(c))], tam=(460, 620), lente=62, muestras=12, luces=k)
    if q == 'exportar': montar()
    if q == 'rapido': montar(prev=True)
