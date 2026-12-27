"""Aun-Saar, el Dios Sediento (acto 7): una estatua de mármol hueca, partida y cosida con oro, con el vacío violeta adentro. La cabeza es un huevo sin cara que un tajo le abrió; los brazos se cortan y sus
manos, seis, de oro, flotan solas; en el costado le crece la boca. Su esqueleto y todo lo que hace ya existían (render/aun_vivo.ts, 24 dic 2026): acá se le da carne nueva a esos mismos huesos.
    $PY aunsaar.py foto [torso|cabeza|pano|boca|corona|mano|copa] | exportar"""
import sys, os, math, json, numpy as np
from numba import njit
import forja as f, exportar as ex
from forja import une, quita, cruza, huevo, hueso, caja, bola, suave, ruido, fbm, celdas, giro, malla_sdf, Pieza, rot, normales_malla
AQUI = os.path.dirname(os.path.abspath(__file__)); MOV = os.path.join(AQUI, '../../public_prueba/mov'); SAL = '/tmp/w/forja/aunsaar'; os.makedirs(SAL, exist_ok=True)
M0 = json.load(open(f'{MOV}/vivo/aun.json'))                       # el esqueleto de siempre (medidas en metros: x a su izquierda, y arriba, z adelante)
v3 = lambda p: np.array([p[0], -p[2], p[1]], float)                # de esa cuenta a la del taller (x a su izquierda, -y adelante, z arriba)
MARMOL, ORO, VACIO, DIENTE, GARGANTA, SANGRE, LUZ = range(7)

# ------------------------------------------------------------------ el cuerpo entero, de una sola masa
# (27 dic 2026, segunda vuelta) El retrato es un coloso y el esqueleto viejo un maniquí: las formas se piensan en la cuenta de siempre y `aBase` las abre (el torso a lo ancho y a lo hondo, los brazos vez y media de gruesos)
KT = 1.22; XH = .2424 * KT
@njit(fastmath=True)
def aBase(x, y, z):
    X = abs(x); b = X / KT if X < XH else .2424 + X - XH; k = suave(.235, .37, X); yc = .012 + .045 * k
    return (b if x >= 0 else -b), yc + (y - yc) / (1.20 + .40 * k), 1.466 + (z - 1.466) / (1 + .50 * k)
def deBase(p):
    x, y, z = p; X = abs(x); q = X * KT if X < .2424 else XH + X - .2424; t = min(1, max(0, (q - .235) / .135)); k = t * t * (3 - 2 * t); yc = .012 + .045 * k; return [math.copysign(q, x) if x else 0.0, yc + (y - yc) * (1.20 + .40 * k), 1.466 + (z - 1.466) * (1 + .50 * k)]
@njit(fastmath=True)
def _torso(x, y, z):
    X = abs(x)
    d = huevo(X, y, z, 0, .012, 1.365, .176, .118, .190)                                                                   # la caja
    d = une(d, huevo(X, y, z, .118, .030, 1.330, .076, .082, .150), .05)                                                    # dorsales: la espalda en V
    d = une(d, huevo(X, y, z, 0, .010, 1.125, .148, .102, .150), .06)                                                       # la cintura
    d = une(d, huevo(X, y, z, 0, .012, .985, .152, .106, .100), .05)                                                        # la cadera
    d = une(d, hueso(X, y, z, .034, .034, 1.640, .222, .045, 1.520, .044, .036), .05)                                       # trapecio
    d = une(d, huevo(X, y, z, .095, .098, 1.415, .072, .034, .092), .03)                                                    # omóplatos
    d = une(d, huevo(X, y, z, .204, .026, 1.462, .062, .062, .070), .045)                                                   # donde encaja el brazo
    d = une(d, hueso(X, y, z, .036, .104, 1.02, .032, .108, 1.38, .024, .028), .03)                                         # los dos lomos
    # el pecho: dos masas que montan sobre las costillas, con su borde de abajo marcado
    a, b = giro(X - .090, z - 1.420, -.13); c = -.070 - .20 * (a * a) + .10 * abs(b); d = une(d, caja(a, y, b, .004, c + .006, 0, .086, .040, .060, .036), .024)
    d = une(d, hueso(X, y, z, .150, -.066, 1.440, .222, -.012, 1.462, .040, .034), .035)                                    # hacia el hombro
    d = une(d, huevo(X, y, z, .115, -.004, 1.522, .110, .050, .040), .05); d = une(d, hueso(X, y, z, .020, -.060, 1.500, .100, -.056, 1.508, .0085, .0075), .036); d = une(d, hueso(X, y, z, .100, -.056, 1.508, .190, -.016, 1.518, .0075, .0110), .036)   # clavícula, en ese, y la carne que la sostiene
    # el vientre: cuatro pisos, los costados y la ese de la ingle
    for i in range(4):
        zc = 1.288 - .060 * i; d = une(d, huevo(X, y, z, .037 - .002 * i, -.094 + .003 * i, zc, .034, .021, .0275), .011)
    for i in range(3): d = une(d, hueso(X, y, z, .112 + .006 * i, -.070, 1.300 - .036 * i, .146, -.026, 1.324 - .036 * i, .007, .011), .026)   # serratos
    d = une(d, huevo(X, y, z, .122, -.022, 1.085, .040, .066, .066), .025); d = une(d, hueso(X, y, z, .138, -.042, 1.050, .050, -.092, .950, .014, .010), .040)
    # el cuello, con sus dos tendones
    d = une(d, hueso(0.0 + x, y, z, 0, .022, 1.49, 0, .004, 1.72, .082, .078), .035); d = une(d, hueso(X, y, z, .016, -.064, 1.508, .080, .010, 1.700, .0130, .0190), .022); d = une(d, huevo(X, y, z, 0, -.068, 1.600, .014, .013, .022), .012)
    # lo que se hunde
    d = quita(d, hueso(X, y, z, 0, .150, 1.00, 0, .146, 1.52, .014, .016), .030); d = quita(d, hueso(X, y, z, 0, -.128, 1.335, 0, -.116, 1.03, .0045, .0045), .012); d = quita(d, bola(X, y, z, 0, -.088, 1.514, .013), .022)
    d = quita(d, hueso(X, y, z, 0, -.146, 1.470, 0, -.140, 1.345, .006, .008), .020); d = quita(d, hueso(X, y, z, .030, -.142, 1.345, .165, -.108, 1.352, .0055, .004), .014); d = quita(d, hueso(X, y, z, .072, -.108, 1.285, .068, -.104, 1.08, .0045, .005), .014)
    return d
@njit(fastmath=True)
def torso(x, y, z): a, b, c = aBase(x, y, z); return _torso(a, b, c)
@njit(fastmath=True)
def _brazo(x, y, z):   # en cruz, como gira su hombro: -y es el frente del brazo cuando cuelga
    X = abs(x); d = huevo(X, y, z, .254, .046, 1.468, .080, .066, .072)
    d = une(d, hueso(X, y, z, .27, .050, 1.468, .53, .076, 1.464, .052, .042), .03); d = une(d, huevo(X, y, z, .410, .024, 1.456, .092, .040, .042), .016); d = une(d, huevo(X, y, z, .398, .094, 1.474, .098, .038, .044), .016)
    d = une(d, hueso(X, y, z, .555, .078, 1.464, .76, .082, 1.466, .046, .036), .022); d = une(d, huevo(X, y, z, .612, .050, 1.478, .078, .030, .034), .014); d = une(d, huevo(X, y, z, .618, .108, 1.456, .080, .030, .034), .014)
    d = quita(d, hueso(X, y, z, .335, .010, 1.528, .385, .010, 1.420, .004, .004), .016)
    return d
@njit(fastmath=True)
def todo(x, y, z): a, b, c = aBase(x, y, z); return une(_torso(a, b, c), _brazo(a, b, c), .040)

# ------------------------------------------------------------------ en qué pedazo cae cada punto y a cuánto le queda la grieta
NOMBRES = ['espalda_r', 'espalda_l', 'lumbar', 'cadera', 'costado_r', 'vientre', 'pecho_l', 'pecho_r', 'cuello', 'hombro_l', 'brazo_l', 'antebrazo_l', 'hombro_r', 'brazo_r', 'antebrazo_r']
SE = np.array([(-.112, .105, 1.405), (.118, .102, 1.425), (.022, .105, 1.165), (0, .004, .950), (-.150, -.020, 1.170), (.048, -.100, 1.150), (.124, -.082, 1.410), (-.118, -.082, 1.430), (0, .006, 1.635), (.288, .050, 1.474), (.478, .066, 1.466), (.640, .078, 1.466), (-.292, .050, 1.470), (-.480, .066, 1.466), (-.645, .078, 1.466)])
ANCHAS = np.array([(-.085, -.125, 1.525, -.165, -.090, 1.465, .017), (-.165, -.090, 1.465, -.215, -.040, 1.385, .020), (-.018, -.135, 1.320, -.050, -.118, 1.215, .021), (-.050, -.118, 1.215, -.062, -.112, 1.085, .027), (-.062, -.112, 1.085, -.115, -.090, 1.015, .023), (.135, -.080, 1.260, .118, -.085, 1.110, .009), (.118, -.085, 1.110, .072, -.105, 1.005, .013), (-.03, .15, 1.45, .02, .14, 1.25, .010), (.02, .14, 1.25, -.05, .12, 1.03, .015)])   # las grietas anchas del retrato
ESP = .024
@njit(fastmath=True)
def tuerce(x, y, z):
    a, b, c = fbm(x * 7, y * 7, z * 7, 3, 11) - .5, fbm(x * 7, y * 7, z * 7, 3, 23) - .5, fbm(x * 7, y * 7, z * 7, 3, 37) - .5; e = fbm(x * 27, y * 27, z * 27, 2, 51) - .5; g = fbm(x * 27, y * 27, z * 27, 2, 67) - .5
    return x + .085 * a + .024 * e, y + .085 * b + .020 * g, z + .085 * c + .024 * (e - g)
@njit(fastmath=True)
def ancha(x, y, z):
    m = 9.0; w = .010 * (fbm(x * 21, y * 21, z * 21, 3, 5) - .5)
    for i in range(ANCHAS.shape[0]): q = ANCHAS[i]; m = min(m, hueso(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[6]) + w * 2.2)
    return m
@njit(fastmath=True)
def corte(x, y, z, i):
    """Negativo adentro del pedazo i: lo que falta hasta la grieta."""
    x, y, z = aBase(x, y, z); a, b, c = tuerce(x, y, z); di = 9.0; o = 9.0; j0 = 0 if i < 9 else 9 if i < 12 else 12; j1 = 9 if i < 9 else j0 + 3
    for j in range(j0, j1):
        q = math.sqrt((a - SE[j, 0]) ** 2 + (b - SE[j, 1]) ** 2 + (c - SE[j, 2]) ** 2)
        if j == i: di = q
        elif q < o: o = q
    g = .0016 + .0085 * suave(.54, .74, fbm(x * 6, y * 6, z * 6, 2, 71)); return max((di - o) * .5 + g, -ancha(x, y, z))
def _frente(x, z):   # dónde está la piel del vientre, mirando de frente
    a, b = -.40, 0.0
    for _ in range(40):
        m = (a + b) / 2; a, b = (m, b) if torso(x, m, z) > 0 else (a, m)
    return -a
BOX = .066; BOY = float(_frente(.066, 1.175)) + .001
@njit(fastmath=True)
def hueco_boca(x, y, z):
    X, Y, Z = x - BOX, y + BOY, z - 1.175; c, s = .9553, .2955; a, b = X * c + Y * s, -X * s + Y * c; c2, s2 = .995, -.0998; u, w = a * c2 + Z * s2, -a * s2 + Z * c2; return huevo(u, b, w, 0, .02, 0, .066, .085, .104)
def pedazo(i):
    if i >= 9:      # los brazos, macizos; el antebrazo termina roto, con el corazón de roca hundido
        roto = i in (11, 14)
        @njit(fastmath=True)
        def c(x, y, z):
            a, b, c_ = aBase(x, y, z); s = _brazo(a, b, c_); s = max(s, .02 - x if i < 12 else .02 + x); d = cruza(s, corte(x, y, z, i), .0035)
            if roto:
                x, y, z = aBase(x, y, z); X = abs(x); n = fbm(y * 26 + 3, z * 26, x * 9, 3, 7) - .5; e, g, q = celdas(x * 26, y * 26, z * 26, 3); d = cruza(d, X - (.704 + .075 * n + .016 * q), .003); d = quita(d, huevo(X, y, z, .745, .081, 1.466, .052, .028, .029) - .010 * (g - e), .004)
            return d
    else:
        @njit(fastmath=True)
        def c(x, y, z):
            s = torso(x, y, z); d = max(s, -(s + ESP + .006 * (fbm(x * 30, y * 30, z * 30, 2, 9) - .5))); d = cruza(d, corte(x, y, z, i), .0035)
            if i == 5: d = quita(d, hueco_boca(x, y, z), .006)
            return d
    return c
CAJAS = [((-.31, -.02, 1.20), (.05, .20, 1.60)), ((-.05, -.02, 1.20), (.31, .20, 1.62)), ((-.17, -.03, 1.00), (.22, .18, 1.34)), ((-.21, -.15, .84), (.21, .16, 1.11)), ((-.25, -.16, 1.00), (-.01, .14, 1.36)), ((-.11, -.17, .99), (.22, .05, 1.34)), ((-.06, -.19, 1.20), (.31, .06, 1.58)), ((-.31, -.19, 1.22), (.06, .06, 1.58)), ((-.25, -.14, 1.46), (.25, .16, 1.76)), ((.13, -.09, 1.33), (.44, .17, 1.60)), ((.34, -.05, 1.37), (.62, .18, 1.56)), ((.51, -.02, 1.37), (.80, .18, 1.56)), ((-.44, -.09, 1.33), (-.13, .17, 1.60)), ((-.62, -.05, 1.37), (-.34, .18, 1.56)), ((-.80, -.02, 1.37), (-.51, .18, 1.56))]
def _abre(c):   # la caja de cada pedazo, abierta como el cuerpo
    P = np.array([deBase((x, y, z)) for x in (c[0][0], (c[0][0] + c[1][0]) / 2, c[1][0]) for y in (c[0][1], c[1][1]) for z in (c[0][2], c[1][2])]); a, b = P.min(0) - .022, P.max(0) + .022; return tuple(map(float, a)), tuple(map(float, b))
CAJAS = [_abre(c) for c in CAJAS]
_EV = {}
def _val(fn, V):
    g = _EV.get(fn)      # (compilar el evaluador en cada llamada costaba más que toda la escultura)
    if g is None:
        @njit(fastmath=True)
        def g(V):
            o = np.empty(len(V))
            for k in range(len(V)): o[k] = fn(V[k, 0], V[k, 1], V[k, 2])
            return o
        _EV[fn] = g
    return g(V)
@njit(fastmath=True)
def solo_brazo(x, y, z): a, b, c = aBase(x, y, z); return _brazo(a, b, c)
def cuerpo(h=.0044, tris=11000):
    L = []
    for i, n in enumerate(NOMBRES):
        a, b = CAJAS[i]; V, N, T = malla_sdf(pedazo(i), a, h, tris if i < 9 else 8000) if False else malla_sdf(pedazo(i), (a, b), h, tris if i < 9 else 8000, L=1.5)
        @njit(fastmath=True)
        def cc(x, y, z): return corte(x, y, z, i)
        s, g = _val(torso if i < 9 else solo_brazo, V), _val(cc, V); p = Pieza(n, V, N, T, MARMOL, uv=V[:, [0, 2]], calor=np.exp(-np.clip(-g, 0, 1) / .0075), hueso=n); p.var = np.clip((-s - .0015) / .0045, 0, 1); L.append(p)
    return L
# ------------------------------------------------------------------ lo de adentro: el vacío hecho cristal
@njit(fastmath=True)
def nucleo(x, y, z): d1, d2, q = celdas(x * 24, y * 24, z * 24, 5); e1, e2, r = celdas(x * 58, y * 58, z * 58, 8); return max(torso(x, y, z), .012 - huevo(x, y, z, BOX, -BOY + .055, 1.175, .098, .135, .138) * .7) + .034 - .015 * suave(0, .55, d2 - d1) * (.5 + q) - .004 * suave(0, .5, e2 - e1)
# ------------------------------------------------------------------ la cabeza
NT = np.array([.292, 0, .956]); CT = np.array([.004, 0, 1.800])
@njit(fastmath=True)
def huevo_cabeza(x, y, z): d = une(huevo(x, y, z, 0, -.002, 1.832, .134, .156, .174), huevo(x, y, z, 0, -.044, 1.712, .086, .104, .098), .088); return d
@njit(fastmath=True)
def _tajo(x, y, z): return .292 * (x - .004) + .956 * (z - 1.800)
@njit(fastmath=True)
def craneo(x, y, z):
    d = huevo_cabeza(x, y, z); r = .0135 + .014 * (fbm(x * 30, y * 30, z * 9, 3, 3) - .42) + .006 * suave(.0, -.13, y); return cruza(max(d, -(d + .020)), r - _tajo(x, y, z), .003)
@njit(fastmath=True)
def cara(x, y, z):
    d = huevo_cabeza(x, y, z); r = .0135 + .014 * (fbm(x * 30, y * 30, z * 9, 3, 19) - .42) + .006 * suave(.0, -.13, y); d = cruza(max(d, -(d + .020)), _tajo(x, y, z) + r, .003); return quita(d, hueso(x, y, z, 0, .02, 1.60, 0, .006, 1.70, .060, .050), .004)
@njit(fastmath=True)
def vacio_cabeza(x, y, z): d1, d2, q = celdas(x * 34, y * 34, z * 34, 5); return huevo_cabeza(x, y, z) + .027 - .012 * suave(0, .5, d2 - d1) * (.4 + q)
@njit(fastmath=True)
def filo(x, y, z):   # el tajo: una lasca de vacío, de cristal quebrado, que le atraviesa la cara y le sale por los dos lados, con las puntas de oro
    X, Z = x - .004, z - 1.800; s, n = .956 * X - .292 * Z, .292 * X + .956 * Z; a = abs(s) / .392; e1, e2, q0 = celdas(s * 21, y * 15, n * 36, 4); ro = fbm(s * 26, y * 20, n * 60, 3, 4) - .5
    g = .0275 * max(0.0, 1 - a) ** .72 * (1 + .62 * ro + .55 * (q0 - .5)); yy = .026 + .026 * suave(.80, .34, a); yo = -.030   # (por fuera es una lanza angosta: con el ancho de la cabeza, desde abajo se leía como el ala de un sombrero)
    q = math.sqrt((n / max(g, .0011)) ** 2 + ((y - yo) / (yy * max(.10, 1 - a * a))) ** 2); lanza = max((q - 1) * max(g, .0011) * .8, abs(s) - .389)
    dentro = max(huevo_cabeza(x, y, z) + .012 + .011 * (q0 - .5) + .007 * ro, abs(n) - g * 1.05)   # y adentro del tajo, metida detrás del borde de la piedra
    return min(lanza, dentro) - .0022 * suave(.05, .30, e2 - e1)
def cabeza(h=.0036):
    L = []
    for n, fn, lado in (('craneo', craneo, 1), ('cara', cara, -1)):
        V, N, T = malla_sdf(fn, ((-.155, -.185, 1.585), (.155, .172, 2.03)), h, 15000); s = _val(huevo_cabeza, V); g = np.abs(_val(_tajo, V)); p = Pieza(n, V, N, T, MARMOL, uv=V[:, [0, 2]], calor=np.exp(-np.clip(g - .015, 0, 1) / .011), hueso=n); p.var = np.clip((-s - .0015) / .0045, 0, 1); L.append(p)
    V, N, T = malla_sdf(vacio_cabeza, ((-.125, -.150, 1.63), (.125, .142, 2.00)), .0048, 6500); L.append(Pieza('vacio_cabeza', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.exp(-np.abs(_val(_tajo, V)) / .03), hueso='tajo'))
    V, N, T = malla_sdf(filo, ((-.40, -.205, 1.65), (.40, .13, 1.955)), .0032, 12000); s = .956 * (V[:, 0] - .004) - .292 * (V[:, 2] - 1.800); pu = np.clip((np.abs(s) - .262) / .030, 0, 1); p = Pieza('filo', V, N, T, np.where(pu > .5, ORO, VACIO), uv=V[:, [0, 2]], calor=(1 - pu) * .55, hueso='tajo'); L.append(p)
    return L
# ------------------------------------------------------------------ el paño: tela de verdad que se suelta y se retuerce hasta la punta (tela.py), y ya caída se vuelve mármol: con grueso, partida y con el vacío adentro
@njit(fastmath=True)
def _t(z, a, b, c, d, e, g, h, k):   # interpola por alturas: 1.05 .92 .80 .62 .40 .15 -.15 -.48
    Z = (1.05, .92, .80, .62, .40, .15, -.15, -.48); v = (a, b, c, d, e, g, h, k)
    if z >= Z[0]: return v[0]
    for i in range(7):
        if z >= Z[i + 1]: u = (z - Z[i + 1]) / (Z[i] - Z[i + 1]); u = u * u * (3 - 2 * u); return v[i + 1] + (v[i] - v[i + 1]) * u
    return v[7]
@njit(fastmath=True)
def _eje(z): return _t(z, 0., .0, .012, .034, .040, .016, -.030, -.070), _t(z, .010, .008, .006, .012, .028, .036, .026, .012)
@njit(fastmath=True)
def alma(x, y, z):   # lo que la tela envuelve: la cadera y las piernas juntas que se afinan
    A, B = _t(z, .186, .196, .190, .164, .122, .076, .034, .004), _t(z, .128, .138, .132, .118, .096, .066, .032, .004); cx, cy = _eje(z); X, Y = (x - cx) / A, (y - cy) / B; return max((math.sqrt(X * X + Y * Y) - 1) * min(A, B) * .86, z - 1.10)
TA = np.array([(.105, -.205, .800, .070, -.200, .690, .017), (.070, -.200, .690, .040, -.165, .560, .021), (.040, -.165, .560, .010, -.125, .420, .017), (.010, -.125, .420, -.010, -.080, .270, .009), (-.215, -.060, .640, -.150, -.120, .500, .011), (-.150, -.120, .500, -.110, -.095, .390, .008), (.10, .19, .84, .03, .19, .62, .016), (.03, .19, .62, .07, .14, .38, .013), (.205, -.010, .600, .150, -.050, .420, .010)])
@njit(fastmath=True)
def rajas(x, y, z):
    m = 9.0; w = .026 * (fbm(x * 17, y * 17, z * 17, 3, 5) - .5)
    for i in range(TA.shape[0]): q = TA[i]; m = min(m, hueso(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[6]) + w)
    return m
def curva(P, u):   # una curva suave por los puntos P (u de 0 a 1)
    from scipy.interpolate import CubicSpline; P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return CubicSpline(d / d[-1], P)(u)
def suelta(rapido=False):
    """Un sudario: debajo, la falda con sus tablas en espiral; encima, bandas anchas fruncidas en las puntas que se sueltan de a una (cada una cae sobre las que ya están), todas para el mismo lado, hasta la punta."""
    import tela as tl, hashlib, inspect; ruta = f'{SAL}/pano_{int(rapido)}_' + hashlib.sha1((inspect.getsource(suelta) + inspect.getsource(alma) + inspect.getsource(_t) + inspect.getsource(_eje)).encode()).hexdigest()[:10] + '.npz'
    if os.path.exists(ruta): return dict(np.load(ruta))
    S = malla_sdf(alma, ((-.24, -.20, -.52), (.24, .20, 1.12)), .012, 9000); g = math.radians
    def radios(z): return _t(z, .186, .196, .190, .164, .122, .076, .034, .004), _t(z, .128, .138, .132, .118, .096, .066, .032, .004)
    def tubo(u, v):
        a = u * 2 * math.pi; z = 1.060 - 1.555 * v; cx, cy = _eje(z); A, B = radios(z); f = a + 2.9 * (1.06 - z) + .25 * math.sin(z * 9 + a); w = min(1, .25 + v * 2.5) * (1 - .75 * v ** 3); p = (1 - abs(math.sin(f * 4.5)) ** .7) * .020 + (1 - abs(math.sin(f * 2 + 1.1 * math.sin(z * 6))) ** .8) * .016; q = .010 + p * w; return cx + (A + q) * math.sin(a), cy - (B + q) * math.cos(a), z
    V, Q, T, uv = tl.malla_grilla(tubo, 120 if rapido else 220, 90 if rapido else 170, True); R = dict(faldaV=V, faldaT=T, faldauv=uv); Vc, _, Tc, _ = tl.malla_grilla(tubo, 84, 64, True)   # (la que choca va con pocos puntos)
    def banda(P, w0, w1, n, m, tor):
        def marco(u):
            c = curva(P, u); d = curva(P, min(1, u + .01)) - curva(P, max(0, u - .01)); d /= np.linalg.norm(d); cx, cy = _eje(c[2]); fu = np.array([(c[0] - cx) / 1.4, c[1] - cy, 0]); fu /= np.linalg.norm(fu); l = np.cross(d, fu); return c, l / np.linalg.norm(l), fu
        def g_(u, v): c, l, fu = marco(u); an = tor * (u - .5); k = v - .5; return tuple(c + (l * math.cos(an) + fu * math.sin(an)) * w0 * k + fu * (.018 + .016 * math.sin(k * 19 + u * 5)))
        def h_(u, v): c, l, fu = marco(u); k = v - .5; return tuple(c + l * w1 * k + fu * (.004 + .013 * math.sin(k * 26)))
        V, Q, T, uv = tl.malla_grilla(g_, n, m); F = np.array([h_(a, b) for a, b in uv]); pu = np.minimum(uv[:, 0], 1 - uv[:, 0]) * n; return V, Q, T, uv, F, np.where(pu < 1.5, 1.0, 0.0)
    def helice(z0, z1, a0, a1, ab=.034, n=8):   # baja dando la vuelta pegada al cuerpo (0 grados es el frente)
        L = []
        for i in range(n): u = i / (n - 1); z = z0 + (z1 - z0) * (u * .8 + .2 * u * u * (3 - 2 * u)); a = g(a0 + (a1 - a0) * u); cx, cy = _eje(z); A, B = radios(z); L.append((cx + (A + ab) * math.sin(a), cy - (B + ab) * math.cos(a), z))
        return L
    k = .6 if rapido else .86; D = [  # nombre, por dónde va, ancho suelto, ancho fruncido, pasos a lo largo y a lo ancho, vuelta
        ('bandaH', helice(-.02, -.485, 195, -200, .012), .150, .030, 84, 24, .3), ('bandaG', helice(.22, -.26, 160, -235, .018), .210, .045, 110, 30, -.3), ('bandaF', helice(.46, .02, 215, -180, .024), .270, .055, 124, 34, .4), ('bandaE', helice(.68, .22, 170, -225, .030), .320, .065, 140, 40, -.3), ('bandaD', helice(.86, .44, 210, -185, .036), .340, .070, 150, 42, .4),
        ('bandaC', [(-.250, .060, 1.030), (-.190, .165, .960), (.0, .215, .905), (.180, .170, .960), (.250, .060, 1.030)], .30, .08, 90, 38, .4),
        ('bandaA', [(-.262, .075, 1.020), (-.235, -.060, .985), (-.120, -.200, .915), (.040, -.232, .885), (.170, -.175, .930), (.262, -.040, 1.005), (.248, .090, 1.030)], .34, .085, 120, 44, .5),
        ('bandaB', [(.235, .120, 1.000), (.275, -.020, .955), (.200, -.170, .875), (.050, -.235, .790), (-.120, -.205, .705), (-.225, -.070, .640), (-.200, .090, .620), (-.060, .185, .650)], .36, .080, 140, 46, -.6)]
    sol = [S[0::2], (Vc, Tc)]
    for nom, P, w0, w1, n, m, tor in D:
        b = banda(P, w0, w1, int(n * k), int(m * k), tor); O = tl.simular({nom: dict(V=b[0], quads=b[1], fijo=b[5], va=b[4], cuando=(2, 26), masa=.34, doblez=.8, tension=18, corte=6, dist=.009, propia=nom != 'bandaH')}, sol[:2] + sol[-3:] if len(sol) > 5 else sol, 40 if rapido else 44, None, -6.0); R |= {nom + 'V': O[nom], nom + 'T': b[2], nom + 'uv': b[3]}; sol.append((O[nom], b[2]))
    np.savez(ruta, **R); return R
def grueso(nom, V, T, uv, g=.011, mat=MARMOL, roto=None):
    """Una lámina con grueso: la cara de afuera, la de adentro y el canto partido (que se ve). `roto`: campo que la rompe (negativo: no hay mármol)."""
    V = V.copy(); T = np.asarray(T); c = V[T].mean(1); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ej = np.stack([np.array(_eje(z)) for z in c[:, 2]]); fu = np.concatenate([c[:, :2] - ej, np.zeros((len(c), 1))], 1); T = T if (n * fu).sum() > 0 else T[:, ::-1]
    if roto is not None:
        d = roto(V); T = T[(d[T] > 0).sum(1) >= 2]
        for _ in range(6):   # los puntos del borde caen justo en la rotura
            d = roto(V); q = np.abs(d) < .012; e = 1e-3; G = np.stack([(roto(V[q] + np.eye(3)[k] * e) - roto(V[q] - np.eye(3)[k] * e)) / (2 * e) for k in range(3)], 1); l = (G ** 2).sum(1, keepdims=True) + 1e-6; m = d[q] < .004; V[np.where(q)[0][m]] -= (G * (d[q] - .001)[:, None] / l)[m] * .6
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); K = {(a, b) for a, b in E.tolist()}; cn_ = np.array([(a, b) for a, b in K if (b, a) not in K])
    if roto is not None and len(cn_):   # (los dientes de la grilla no son una rotura: el canto se alisa siguiéndose a sí mismo y después se quiebra de a pedazos)
        cu = np.zeros(len(V)); np.add.at(cu, cn_.ravel(), 1); qm = np.where(cu > 0)[0]; cerca = np.abs(roto(V[qm])) < .05; qm = qm[cerca]
        for _ in range(7): su = np.zeros_like(V); np.add.at(su, cn_[:, 0], V[cn_[:, 1]]); np.add.at(su, cn_[:, 1], V[cn_[:, 0]]); V[qm] = V[qm] * .45 + .55 * su[qm] / cu[qm][:, None]
    us = np.unique(T); ix = np.full(len(V), -1); ix[us] = np.arange(len(us)); V, T, uv = V[us], ix[T], uv[us]; N = normales_malla(V, T); m = len(V)
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); K = {(a, b) for a, b in E.tolist()}; bo = np.array([(a, b) for a, b in K if (b, a) not in K]); adentro = V - N * g; P = [V, adentro]; NN = [N, -N]; TT = [T, T[:, ::-1] + m]; k = 2 * m
    cn = np.zeros((m, 3)); 
    for a, b in bo: d = np.cross(V[b] - V[a], N[a] + N[b]); d /= np.linalg.norm(d) + 1e-9; cn[a] += d; cn[b] += d
    cn /= np.linalg.norm(cn, axis=1, keepdims=True) + 1e-9; bb = np.unique(bo); jx = np.full(m, -1); jx[bb] = np.arange(len(bb)); nb = len(bb); from scipy.spatial import cKDTree; lejos = cKDTree(V[bb]).query(V)[0] > .045; TT[1] = TT[1][~lejos[T].all(1)]; P += [V[bb], adentro[bb]]; NN += [cn[bb], cn[bb]]; TT.append(np.concatenate([np.stack([k + jx[bo[:, 0]], k + nb + jx[bo[:, 0]], k + jx[bo[:, 1]]], 1), np.stack([k + jx[bo[:, 1]], k + nb + jx[bo[:, 0]], k + nb + jx[bo[:, 1]]], 1)]))
    P, NN, TT = np.concatenate(P), np.concatenate(NN), np.concatenate(TT); UV = np.concatenate([uv, uv, uv[bb], uv[bb]]); dist = cKDTree(V[bb]).query(P)[0]; va = np.r_[np.zeros(m), np.ones(m) * .7, np.ones(2 * nb)]; us = np.unique(TT); ix = np.full(len(P), -1); ix[us] = np.arange(len(us)); p = Pieza(nom, P[us], NN[us], ix[TT], mat, uv=UV[us], calor=np.exp(-dist[us] / .011), hueso='pano'); p.var = va[us]; return p
@njit(fastmath=True)
def _astilla(x, y, z):   # la punta: placas que se sueltan
    e1, e2, q = celdas(x * 12, y * 12, z * 6.5, 6); return suave(-.02, -.40, z) * (.5 - suave(0, .10, e2 - e1)) + suave(-.18, -.46, z) * (q - .62) * .9
def afina(V, uv, k=2):
    """La tela se suelta con pasos grandes (ahí salen los pliegues nobles: con pasos finos se arruga como papel crepé) y después se afina con curvas suaves entre sus puntos."""
    from scipy.ndimage import zoom; n = len(np.unique(np.round(uv[:, 0], 6))); m = len(V) // n; G = V.reshape(n, m, 3); a, b = (n - 1) * k + 1, (m - 1) * k + 1; P = np.stack([zoom(G[:, :, j], (a / n, b / m), order=3, mode='nearest') for j in range(3)], 2)
    for _ in range(2): Q = P.copy(); Q[1:-1, 1:-1] = P[1:-1, 1:-1] * .5 + .125 * (P[2:, 1:-1] + P[:-2, 1:-1] + P[1:-1, 2:] + P[1:-1, :-2]); P = Q
    i, j = np.meshgrid(np.arange(a - 1), np.arange(b - 1), indexing='ij'); q = (i * b + j).ravel(); U = np.stack(np.meshgrid(np.linspace(0, 1, a), np.linspace(0, 1, b), indexing='ij'), 2).reshape(-1, 2); return P.reshape(-1, 3), np.concatenate([np.stack([q, q + b, q + b + 1], 1), np.stack([q, q + b + 1, q + 1], 1)]), U
def tela(rapido=True):
    R = dict(np.load(os.environ['PANO'])) if 'PANO' in os.environ else suelta(rapido); L = []
    for nom in [k[:-1] for k in R if k.startswith('banda') and k.endswith('V')]:
        V, T, uv = afina(R[nom + 'V'], R[nom + 'uv']); u = uv[:, 0] + .030 * np.sin(uv[:, 1] * 23 + ord(nom[-1])) + .015 * np.sin(uv[:, 1] * 61); k0 = .135 if nom[-1] in 'ABC' else .070; T = T[((u[T] > k0) & (u[T] < 1 - k0)).all(1)]   # (las puntas fruncidas, donde se clavó, se arrancan: quedaban como masa de pan)
        us = np.unique(T); ix = np.full(len(V), -1); ix[us] = np.arange(len(us)); R[nom + 'V'], R[nom + 'T'], R[nom + 'uv'] = V[us], ix[T], uv[us]
    def ro(V): return np.minimum(_val(rajas, V), .02 - .06 * np.clip(_val(_astilla, V), 0, 1))
    L.append(grueso('pano', R['faldaV'], R['faldaT'], R['faldauv'], .011, roto=ro))
    for nom in [k[:-1] for k in R if k.startswith('banda') and k.endswith('V')]: L.append(grueso(nom, R[nom + 'V'], R[nom + 'T'], R[nom + 'uv'], .013 if nom[-1] in 'ABCDE' else .009, roto=ro))
    V, N, T = malla_sdf(alma_cristal, ((-.24, -.20, -.52), (.24, .20, 1.10)), .0062, 14000, L=1.8); L.append(Pieza('pano_vacio', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .7), hueso='pano')); return L
@njit(fastmath=True)
def alma_cristal(x, y, z): d1, d2, q = celdas(x * 22, y * 22, z * 22, 5); e1, e2, r = celdas(x * 55, y * 55, z * 55, 8); return alma(x, y, z) + .012 - .020 * suave(0, .55, d2 - d1) * (.4 + q) - .004 * suave(0, .5, e2 - e1) - .034 * suave(.055, .0, rajas(x, y, z))   # (detrás de cada raja el cristal se asoma)
# ------------------------------------------------------------------ la boca del costado (en su marco: mira a -y)
@njit(fastmath=True)
def labio(x, y, z):
    a = math.atan2(x, z); pi_ = 1 + .17 * abs(math.cos(a)) ** 9; rx, rz = .067, .101 * pi_; r = math.sqrt((x / rx) ** 2 + (z / rz) ** 2); t = (r - 1) * .072; b = y + .004 + .010 * suave(.2, 1.2, r); g = .0138 + .0026 * math.sin(a * 23) * suave(1.05, .8, r) + .003 * abs(math.cos(a)) ** 3; d = math.sqrt((t * .82) ** 2 + (b * 1.12) ** 2) - g
    e1, e2, q0 = celdas(x * 17, z * 17, 1.5, 12); q = math.sqrt((x / .104) ** 2 + (z / (.160 * pi_)) ** 2) + .34 * (fbm(x * 11, z * 11, 3.0, 3, 8) - .5) + .10 * (q0 - .5); plie = .0042 * math.sin(a * 15 + 2.2 * math.sin(a * 3 + 1)) * suave(.62, .85, q) * suave(1.15, .80, q); fa = max((q - 1) * .09, abs(y - .001 - .016 * (q ** 2) - plie) - .0072 * suave(1.10, .60, q) - .0016); d = une(d, fa, .022); d = quita(d, huevo(x, y, z, 0, -.006, 0, .055, .06, .087), .007); return d + .0022 * (fbm(x * 60, y * 60, z * 60, 2, 3) - .5)
@njit(fastmath=True)
def garganta(x, y, z): d = huevo(x, y, z, 0, .020, 0, .086, .108, .128); d = max(d, -huevo(x, y, z, 0, .010, 0, .074, .098, .114)); return max(d, -(y - .000)) + .003 * (fbm(x * 40, y * 40, z * 40, 2, 5) - .5)
@njit(fastmath=True)
def lengua(x, y, z): d = hueso(x, y, z, 0, .062, -.055, 0, .006, -.040, .026, .021); d = une(d, hueso(x, y, z, .002, .006, -.040, .006, -.020, -.044, .020, .012), .012); d = quita(d, hueso(x, y, z, 0, .05, -.022, .003, -.02, -.026, .004, .003), .010); return d + .003 * (fbm(x * 90, y * 90, z * 90, 2, 5) - .5)
def boca():
    L = []; C = ((-.150, -.05, -.225), (.150, .145, .225))
    for n, fn, m, h, k in (('labio', labio, ORO, .0026, 14000), ('garganta', garganta, GARGANTA, .004, 3000), ('lengua', lengua, GARGANTA, .0030, 3000)): V, N, T = malla_sdf(fn, C, h, k); L.append(Pieza(n, V, N, T, m, uv=V[:, [0, 2]], calor=np.zeros(len(V)) if n != 'lengua' else np.full(len(V), .2), hueso='labio', var=np.full(len(V), 1.0 if n == 'lengua' else 0.0)))
    for i, q in enumerate(M0['boca']['dientes']):
        d = np.array([q['d'][0], 0.0, q['d'][1]], float); lar = (.050 + .013 * math.sin(i * 5.1)) * (.46 + .78 * abs(math.cos(q['a'])) ** 1.6) * (1.0 if q['fila'] == 0 else .72); r0 = .0128 if q['fila'] == 0 else .0092; ns, nl = 9, 9; V, T = [], []; ex_ = np.cross(d.astype(float), [0.0, 1.0, 0.0]); ex_ = ex_ / np.linalg.norm(ex_); ey = np.array([0, 1.0, 0])
        for k in range(nl + 1): u = k / nl; r = r0 * (1 - u) ** .72 * (1 + .25 * math.sin(u * 3.1)); c = d * lar * u + ey * (-.006 * math.sin(u * 2.6) + .010 * u * u); V += [c + ex_ * r * math.cos(j / ns * 6.2832) + ey * r * 1.15 * math.sin(j / ns * 6.2832) for j in range(ns)]
        for k in range(nl):
            for j in range(ns): a, b = k * ns + j, k * ns + (j + 1) % ns; T += [(a, b, b + ns), (a, b + ns, a + ns)]
        V = np.array(V); T = np.array(T); c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (c * (V[T].mean(1) - V.mean(0))).sum() > 0 else T[:, ::-1]; h = (V @ d) / lar; p = Pieza(f'diente_{i}', V, normales_malla(V, T), T, DIENTE, uv=V[:, [0, 2]], calor=np.zeros(len(V)), hueso=f'diente_{i}'); p.ao = np.clip(.30 + .8 * h, 0, 1); p.fijo_ao = True; L.append(p)
    return L
# ------------------------------------------------------------------ la corona rota: cuatro arcos de oro martillado con espinas como llamas (en su marco, de pie, de cara a -y)
ARCOS = [(-2.80, -1.36), (-1.20, .20), (.55, 1.72), (1.90, 2.98)]
def arco(i):
    a0, a1 = ARCOS[i]; am = (a0 + a1) / 2; R_ = np.random.default_rng(31 + i * 7); E = []
    for k in range(9 if i < 2 else 8):
        t = a0 + (a1 - a0) * (.05 + .90 * (k + R_.uniform(-.25, .25)) / 8); s = 1 if R_.uniform() < .72 else -1; la = (R_.uniform(.022, .050) if R_.uniform() < .55 else R_.uniform(.075, .125)) * (1 if s > 0 else .62); de = R_.uniform(-.95, .95) * la; b = np.array([math.sin(t), 0, math.cos(t)]) * .336; tg = np.array([math.cos(t), 0, -math.sin(t)]); p = b + np.array([math.sin(t), 0, math.cos(t)]) * s * la + tg * de; m = (b + p) / 2 + tg * R_.uniform(-.012, .012); g = .0085 + .055 * la; E.append((*b, *m, g)); E.append((*m, *p, g * .62))
    for t, s in ((a0, -1), (a1, 1)):           # las puntas, desgarradas
        b = np.array([math.sin(t), 0, math.cos(t)]) * .336; tg = np.array([math.cos(t), 0, -math.sin(t)]) * s; E.append((*b, *(b + tg * .060 + np.array([math.sin(t), 0, math.cos(t)]) * R_.uniform(-.02, .02)), .0110))
    E = np.array(E)
    @njit(fastmath=True)
    def c(x, y, z):
        t = math.atan2(x, z); dt = t - am
        while dt > math.pi: dt -= 2 * math.pi
        while dt < -math.pi: dt += 2 * math.pi
        t = am + dt; r = math.sqrt(x * x + z * z); m = (a1 - a0) / 2; fue = abs(dt) - m; an = .0225 * (1 - .50 * suave(m - .34, m, abs(dt))) * (1 + .22 * math.sin(t * 13.0 + i)); n = math.floor(t * 9.5 + .4 * math.sin(t * 5)); bi = .0022 * math.sin(n * 91.7); d = caja(r - .336 - bi, y - .002 * math.sin(n * 47.3), 0.0, 0, 0, 0, an, .0098, 1.0, .0035); ju = abs((t * 9.5 + .4 * math.sin(t * 5)) - math.floor(t * 9.5 + .4 * math.sin(t * 5)) - .5); d = d + .0022 * suave(.44, .5, ju); d = max(d, fue * .336)
        for k in range(E.shape[0]): q = E[k]; d = une(d, hueso(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[6] * .30), .006)
        return d + .0030 * (fbm(x * 55, y * 55, z * 55, 2, 3) - .5)
    return c
def corona():
    L = []
    for i in range(4): V, N, T = malla_sdf(arco(i), ((-.46, -.026, -.46), (.46, .026, .46)), .0031, 9000); rr = np.hypot(V[:, 0], V[:, 2]); th = np.arctan2(V[:, 0], V[:, 2]); q = Pieza(f'arco_{i}', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((.341 - rr) / .020, 0, 1) * (.62 + .38 * np.sin(th * 17 + i * 2) * np.sin(th * 7.3)) + .75 * np.exp(-((np.abs(((th * 9.5 + .4 * np.sin(th * 5)) % 1) - .5) - .5) / .06) ** 2) * (rr < .362), hueso=f'arco_{i}'); q.var = np.ones(len(V)); L.append(q)   # (el canto de adentro y las junturas arden: `var` 1 le avisa a la materia que es la corona)
    for i, (a0, a1) in enumerate(((-2.4, -.5), (.7, 2.5))):
        n = 60; V, T = [], [];
        for k in range(n + 1): t = a0 + (a1 - a0) * k / n; r = .0030 * math.sin(math.pi * min(1, max(0, k / n))) ** .5 + .0004; b = np.array([math.sin(t), 0, math.cos(t)]); V += [b * (.262 + r * math.cos(j / 5 * 6.2832)) + np.array([0, r * math.sin(j / 5 * 6.2832), 0]) for j in range(5)]
        for k in range(n):
            for j in range(5): a, b = k * 5 + j, k * 5 + (j + 1) % 5; T += [(a, b, b + 5), (a, b + 5, a + 5)]
        V, T = np.array(V), np.array(T); L.append(Pieza(f'aro_{i}', V, normales_malla(V, T), T, LUZ, uv=V[:, [0, 2]], calor=np.ones(len(V)), hueso=f'aro_{i}'))
    return L
# ------------------------------------------------------------------ una mano de oro (en su marco: los dedos hacia +z, la palma mira a -y; el índice a su derecha, -x)
DE = M0['dedos']
@njit(fastmath=True)
def palma(x, y, z):
    d = huevo(x, y, z, -.002, .001, .040, .043, .0165, .052); d = une(d, huevo(x, y, z, -.027, -.007, .020, .018, .0155, .034), .012); d = une(d, huevo(x, y, z, .027, -.006, .022, .015, .013, .034), .012); d = une(d, hueso(x, y, z, 0, .001, .005, -.002, .003, -.074, .023, .021), .016)
    for i in range(4): bx = (-.034, -.0118, .0112, .0328)[i]; d = une(d, hueso(x, y, z, bx * .55, .006, .012, bx, .0045, .086, .0085, .0118), .006); d = quita(d, hueso(x, y, z, (bx + .011) * .62, .021, .030, bx + .0115, .018, .078, .0026, .0035), .005)
    d = quita(d, hueso(x, y, z, -.030, -.020, .052, .030, -.020, .046, .0014, .0014), .004); d = quita(d, hueso(x, y, z, -.022, -.024, .010, -.012, -.022, .058, .0014, .0014), .004)
    n = fbm(x * 70, y * 70, z * 20, 3, 4) - .5; e1, e2, q = celdas(x * 55, y * 55, z * 40, 2); d = max(d, -(z + .052 + .060 * n + .016 * q)); d = quita(d, hueso(x, y, z, 0, .002, -.040, 0, .002, -.11, .008, .017), .003)
    return d + .0018 * (fbm(x * 85, y * 85, z * 85, 2, 9) - .5)
def falange(l, r0, r1, garra):
    @njit(fastmath=True)
    def c(x, y, z):
        d = hueso(x, y, z, 0, 0, 0, 0, 0, l, r0, r1); d = une(d, huevo(x, y, z, 0, .0025, 0.0, r0 * 1.16, r0 * 1.10, r0 * 1.05), .004); d = une(d, huevo(x, y, z, 0, -r0 * .35, l * .5, r0 * .92, r0 * .80, l * .36), .004); d = quita(d, hueso(x, y, z, -r0 * 1.4, -r0 * .9, r0 * .15, r0 * 1.4, -r0 * .9, r0 * .15, .0012, .0012), .003)
        if garra: d = une(d, hueso(x, y, z, 0, .0015, l * .72, 0, -.0045, l + .020, r1 * 1.02, .0016), .004)
        return d + .0013 * (fbm(x * 95, y * 95, z * 95, 2, 7) - .5)
    return c
def mano():
    L = []; V, N, T = malla_sdf(palma, ((-.064, -.040, -.110), (.064, .040, .115)), .0024, 6500); p = Pieza('palma', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((-V[:, 2] - .040) / .03, 0, 1), hueso='palma'); p.en = np.zeros(3); L.append(p)
    for i, q in enumerate(DE):
        k = 4 if q.get('pulgar') else i; b = v3(q['base']); r = [.0118, .0108, .0092] if k < 3 else [.0104, .0094, .0082] if k == 3 else [.0150, .0126, .0104]; z = 0.0
        for s in range(3): l = q['l'][s]; V, N, T = malla_sdf(falange(l, r[s], r[s + 1] if s < 2 else r[s] * .82, s == 2), ((-.022, -.022, -.020), (.022, .022, l + .026)), .0020, 950); p = Pieza(f'd{k}_{s}', V, N, T, ORO, uv=V[:, [0, 2]], calor=np.clip((V[:, 2] - l) / .012, 0, 1) if s == 2 else np.zeros(len(V)), hueso=f'd{k}_{s}'); p.en = b + [0, 0, z] if k < 4 else b + np.array([-.62, -.25, .74]) * z; z += l; L.append(p)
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
    P = [(0, 0), (.052, 0), (.056, .004), (.054, .009), (.040, .013), (.024, .019), (.0125, .029), (.0095, .043), (.0105, .052), (.0185, .057), (.0215, .063), (.0185, .069), (.0105, .074), (.0095, .082), (.0135, .090), (.030, .098), (.045, .110), (.0555, .127), (.0615, .146), (.0655, .168), (.0700, .186), (.0725, .197), (.0735, .203), (.0705, .204), (.0665, .196), (.0625, .183), (.0575, .168), (.053, .142), (.044, .118), (.026, .102), (0, .098)]
    P = [p for k, p in enumerate(P)]; fino = []
    for a, b in zip(P[:-1], P[1:]): fino += [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in (0, .34, .67)]
    fino.append(P[-1]); q = torno(fino, 48, 'copa', ORO, lambda a, z: (.030 * abs(math.sin(a * 6)) ** .6 * (.10 < z < .165) + .05 * abs(math.sin(a * 4)) * (.052 < z < .074) + .025 * math.sin(a * 12) * (z < .016))); dentro = np.array([z > .097 and math.hypot(x, y) < .0715 and n[2] > -.3 and (n[0] * x + n[1] * y) < .002 for (x, y, z), n in zip(q.V, q.N)]); q.var = dentro * 0.0; san = torno([(0, 0), (.5, 0), (.8, 0), (1.0, 0)], 28, 'sangre', SANGRE); san.N[:] = (0, 0, 1); return [q, san]
def esquirlas():
    from scipy.spatial import ConvexHull; L = []
    for i, r in enumerate(M0['esq']):
        R_ = np.random.default_rng(900 + i); P = R_.normal(size=(11, 3)); P /= np.linalg.norm(P, axis=1, keepdims=True); P *= r * R_.uniform(.75, 1.15, (11, 1)) * [1.25, .55, .9]; H = ConvexHull(P); V, T = [], []
        for s in H.simplices: a = P[s]; n = np.cross(a[1] - a[0], a[2] - a[0]); a = a if n @ a.mean(0) > 0 else a[::-1]; T.append((len(V), len(V) + 1, len(V) + 2)); V += list(a)
        V, T = np.array(V), np.array(T); L.append(Pieza(f'e{i}', V, normales_malla(V, T), T, MARMOL if i % 3 else ORO, uv=V[:, [0, 2]], calor=np.zeros(len(V)), hueso=f'e{i}', var=np.tile(R_.uniform(0, 1, len(T))[:, None] > .5, (1, 3)).ravel() * 1.0))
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
        V, N, T = malla_sdf(c, ((-.18, -.18, -.060), (.18, .18, .010)), .0034, 3200); r = np.hypot(V[:, 0], V[:, 1]); p = Pieza(f'l{i}', V, N, T, MARMOL, uv=V[:, [0, 1]], calor=np.zeros(len(V)), hueso=f'l{i}'); p.mat = np.where((np.abs(r - .115) < .012) & (N[:, 2] > .3), ORO, MARMOL).astype(np.uint8)
        @njit(fastmath=True)
        def g(x, y, z): return losa_entera(x, y, z)
        s = _val(g, V); p.calor = np.clip((-s - .002) / .006, 0, 1); p.var = p.calor.copy(); L.append(p)
    return L
# ------------------------------------------------------------------ los huesos, en el orden de siempre (render/aun_vivo.ts los cuenta por malla)
HU = {n: M0['mallas'][n]['huesos'] for n in M0['mallas']}
def pega(p, ids, pesos=None):
    n = len(p.V); p.huesos = np.tile([[ids, 0, 0, 0]], (n, 1)) if np.isscalar(ids) else ids; p.pesos = np.tile([[1.0, 0, 0, 0]], (n, 1)) if pesos is None else pesos; return p
def alivia(p, k):
    """La misma pieza con una fracción k de los triángulos (la malla entera es para la película: 9 MB era demasiado bajar)."""
    import fast_simplification; from scipy.spatial import cKDTree; V, T = fast_simplification.simplify(p.V.astype(np.float32), p.T.astype(np.int32), 1 - k, agg=4); i = cKDTree(p.V).query(V)[1]; q = Pieza(p.nombre, V.astype(float), p.N[i], T.astype(np.int32), 0, p.uv[i], p.calor[i], p.hueso); q.mat = p.mat[i]; q.var = p.var[i]; q.ao = p.ao[i]; q.curva = p.curva[i]; return q
def copia(p, mat=None):
    q = Pieza(p.nombre, p.V.copy(), p.N.copy(), p.T.copy(), 0, p.uv.copy(), p.calor.copy(), p.hueso); q.mat = p.mat.copy(); q.var = p.var.copy(); q.ao = p.ao.copy(); q.curva = p.curva.copy(); return q
def ocluir(L, **k):
    f.hornear_oclusion([p for p in L if not getattr(p, 'fijo_ao', False)], **k)
    for p in L: f.curvatura(p)
def exportar():
    C, H, P_, K, B, W, G, X = cuerpo(), cabeza(), tela(), corona(), boca(), copa(), esquirlas(), mano()
    V, N, T = malla_sdf(nucleo, ((-.215, -.145, .93), (.215, .145, 1.60)), .0060, 18000, L=1.8); d1 = np.zeros(len(V)); nu = Pieza('nucleo', V, N, T, VACIO, uv=V[:, [0, 2]], calor=np.full(len(V), .8), hueso='nucleo')
    ocluir([*C, *H, *P_, nu]); P_ = [alivia(p, .42 if p.nombre == 'pano' else .62 if p.nombre.startswith('banda') else 1.0) if p.nombre != 'pano_vacio' else p for p in P_]; ocluir(K); ocluir(B); ocluir(W); ocluir(G)
    for p in X: p.V = p.V + p.en
    ocluir(X, h=.008, largo=.12)
    for p in X: p.V = p.V - p.en
    X6 = [alivia(p, .55) if len(p.T) > 400 else p for p in X]
    for p, q in zip(X, X6): q.en = p.en
    orden, base = [], {}
    for m in ('cuerpo', 'boca', 'corona', 'copa', 'esquirlas'): base[m] = len(orden); orden += [(m, h) for h in HU[m]]
    for i in range(6): base[f'mano{i}'] = len(orden); orden += [(f'mano{i}', h) for h in HU['mano']]
    base['nucleo'] = len(orden); orden += [('nucleo', h) for h in ('pelvis', 'abdomen', 'pecho', 'cuello')]; ix = {q: i for i, q in enumerate(orden)}; L = []
    for p in [*C, *H]: L.append(pega(p, ix[('cuerpo', p.hueso)]))
    ip, n = ix[('cuerpo', 'pano_0')], M0['pano']['n']
    for p in P_: s = np.clip((M0['pano']['y0'] - p.V[:, 2]) / M0['pano']['d'], 0, n); a = np.minimum(np.floor(s).astype(int), n - 1); t = s - a; t = t * t * (3 - 2 * t); L.append(pega(p, np.stack([ip + a, ip + a + 1, a * 0, a * 0], 1), np.stack([1 - t, t, t * 0, t * 0], 1)))
    z = nu.V[:, 2]; r = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); w0, w1, w2 = r(z, 1.00, 1.10), r(z, 1.18, 1.30), r(z, 1.49, 1.55); q = np.stack([1 - w0, w0 * (1 - w1), w1 * (1 - w2), w2], 1); b = base['nucleo']; L.append(pega(nu, np.tile([[b, b + 1, b + 2, b + 3]], (len(z), 1)), q))
    for m, Q in (('boca', B), ('corona', K), ('copa', W), ('esquirlas', G)):
        for p in Q: L.append(pega(p, ix[(m, p.hueso)]))
    for i in range(6):
        for p in X6: q = copia(p); q.nombre = f'm{i}_{p.nombre}'; L.append(pega(q, ix[(f'mano{i}', p.hueso)]))
    for p in L: p.poca = .15 if p.nombre == 'pano' else .36 if p.nombre.startswith('banda') else .30 if p.nombre in NOMBRES or p.nombre in ('craneo', 'cara', 'labio') or p.nombre.startswith('arco') else .15 if p.nombre.startswith('m') and '_' in p.nombre else .24
    ce = {};
    for p in [*C, *H]: ce[p.hueso] = p.V.mean(0)
    for i in range(15): ce[f'pano_{i}'] = np.array([0, 0, .9 - .1 * i])
    ce['tajo'] = np.array([.004, -.12, 1.800]); viejo = lambda v: [round(float(v[0]), 4), round(float(v[2]), 4), round(float(-v[1]), 4)]
    meta = {k: M0[k] for k in ('esc', 'pano', 'boca', 'dedos', 'copa', 'esq', 'focos')}; pb = lambda q: (lambda w: [round(w[0], 4), round(w[2], 4), round(-w[1], 4)])(deBase((q[0], -q[2], q[1]))); meta['piv'] = {**M0['piv'], 'tajo': [.004, 1.800, 0], 'nTajo': [.292, .956]}; meta['piv'].update({k: pb(M0['piv'][k]) for k in ('hombro', 'codo', 'munon')}); meta['boca'] = {**M0['boca'], 'c': [BOX, 1.175, round(BOY, 4)]}; meta['huesos'] = {m: HU[m] for m in HU}; meta['cen'] = [viejo(ce[h]) for h in HU['cuerpo']]; meta['focos'] = {k: [[round(x, 3) for x in q] for q in v] for k, v in M0['focos'].items()}; R_ = np.random.default_rng(7); fo = []
    for p in C:
        q = (p.calor > .80) & (p.var < .4)
        if not q.any(): continue
        w = np.where(q)[0]; w = w[R_.permutation(len(w))[:22]]; hb = HU['cuerpo'].index(p.hueso); fo += [[*viejo(p.V[i]), *viejo(p.N[i]), hb] for i in w]
    meta['focos']['cuerpo'] = [[round(float(x), 3) for x in q] for q in fo]
    ex.escribir(f'{MOV}/forja/aunsaar.fj', L, [dict(n=f'{m}.{h}', p=-1, a=[0, 0, 0]) for m, h in orden], dict(id='aunsaar', telas=[], base=base, aun=meta))
    # lo que tira, cada cosa en su archivo chico: la corona que rueda, la mano gigante y las losas
    S = losa(); ocluir(S, h=.012, largo=.2)
    for nom, Q in (('corona', K), ('mano', X), ('losa', S)):
        hs = HU[nom]; Q = [copia(p) for p in Q]
        for p in Q: pega(p, hs.index(p.hueso)); p.poca = .5
        ex.escribir(f'{MOV}/forja/aun_{nom}.fj', Q, [dict(n=h, p=-1, a=[0, 0, 0]) for h in hs], dict(id='aun_' + nom, telas=[]))
# ------------------------------------------------------------------ para mirar
COL = {MARMOL: ((.62, .61, .58), 0, .42), ORO: ((.80, .50, .14), 1, .32), VACIO: ((.12, .04, .30), 0, .22), DIENTE: ((.78, .52, .18), 1, .30), GARGANTA: ((.01, .008, .008), 0, .8), SANGRE: ((.25, .01, .01), 0, .15), LUZ: ((1, .8, .4), 0, .5)}
def ver_(L, nom, vistas, tam=(520, 700), lente=52):
    import ver; from PIL import Image; I = []
    for i, (o, m) in enumerate(vistas):
        q = []
        for p in L:
            for k in np.unique(p.mat): c, me, ru = COL[int(k)]; T = p.T[p.mat[p.T[:, 0]] == k]; co = np.tile([c], (len(p.V), 1)) * (1 - .55 * p.var[:, None]); q.append((p.V, p.N, T, np.concatenate([co, (p.calor * (.0 if k != VACIO else .25))[:, None]], 1), me, ru))
        ver.foto(q, f'{SAL}/_{nom}{i}.png', ojo=o, mira=m, tam=tam, lente=lente, muestras=12, luces=[((-2.4, -3, 3.4), (1, .97, .92), 330, 1.0), ((2.6, 1.6, 2.4), (1, .74, .36), 420, .6), ((2, -2.5, .6), (.6, .7, 1), 60, 1.2)]); I.append(Image.open(f'{SAL}/_{nom}{i}.png').convert('RGB'))
    O = Image.new('RGB', (tam[0] * len(I), tam[1])); [O.paste(a, (tam[0] * i, 0)) for i, a in enumerate(I)]; O.save(f'{SAL}/{nom}.png'); print(nom, O.size)
def baja_brazos(L, g=62):
    for p in L:
        if p.nombre.split('_')[0] in ('hombro', 'brazo', 'antebrazo'): s = 1 if p.nombre.endswith('_l') else -1; R = rot([0, 1, 0], math.radians(g * s)); c = np.array([s * XH, .045, 1.466]); p.V = (p.V - c) @ R.T + c; p.N = p.N @ R.T
    return L
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'foto'; que = sys.argv[2] if len(sys.argv) > 2 else 'todo'
    if q == 'exportar': exportar()
    elif que in ('torso', 'todo'):
        V, N, T = malla_sdf(nucleo, ((-.215, -.145, .93), (.215, .145, 1.60)), .0060, 18000, L=1.8); L = baja_brazos(cuerpo()) + cabeza() + tela() + [Pieza('nucleo', V, N, T, VACIO, calor=np.full(len(V), .8))]
        Bo = {**M0['boca'], 'c': [BOX, 1.175, BOY]}; R = rot([0, 0, 1], .3) @ rot([1, 0, 0], .05) @ rot([0, 1, 0], .1); c = v3(Bo['c'])
        for p in boca():
            if p.nombre.startswith('diente'): p.V = p.V + v3(Bo['dientes'][int(p.nombre[7:])]['p'])
            p.V = p.V @ R.T + c; p.N = p.N @ R.T; L.append(p)
        for p in corona(): p.V = p.V + v3(M0['piv']['corona']); L.append(p)
        ver_(L, 'todo', [((.9, -4.3, 1.55), (0, 0, .98)), ((-2.9, -3.2, 1.6), (0, 0, .98)), ((-.6, 4.3, 1.6), (0, 0, .98))], (560, 900), 50)
    else:
        L = dict(cabeza=cabeza, pano=tela, boca=boca, corona=corona, mano=mano, copa=copa, losa=losa)[que]()
        if que == 'boca':
            for p in L:
                if p.nombre.startswith('diente'): p.V = p.V + v3(M0['boca']['dientes'][int(p.nombre[7:])]['p'])
        if que == 'mano':
            for p in L: p.V = p.V + p.en
        A = np.concatenate([p.V for p in L]); c = (A.min(0) + A.max(0)) / 2; r = np.linalg.norm(A.max(0) - A.min(0)); ver_(L, que, [((c[0] + r * .5, c[1] - r * 1.75, c[2] + r * .25), c), ((c[0] - r * 1.2, c[1] - r * 1.2, c[2] + r * .5), c), ((c[0] + r * .5, c[1] + r * 1.75, c[2] + r * .3), c)], (560, 620), 50)
