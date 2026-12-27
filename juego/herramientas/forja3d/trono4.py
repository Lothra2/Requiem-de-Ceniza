"""El salón de Hjaldur (ui/escenas3d/a4_trono.ts): el piso de tablas que se comió el hielo, los postes tallados, la viga con sus carámbanos, el techo roto, la pared de tablones, el trono y las hojas de hielo
que le nacen detrás.   $PY trono4.py <piso|poste|viga|techo|muro|trono|hojas|brote>[,...] [foto]"""
import sys, math, numpy as np
from numba import njit
import forja as f, escenarios as e
from forja import une, quita, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza
from escenarios import h1
# ------------------------------------------------------------------ la talla: dos cabos que se enlazan, uno por arriba y otro por abajo (u a lo ancho, z a lo largo, en metros)
@njit(cache=True, fastmath=True)
def cabos(u, z, an, L, w, al):
    q = 6.28318 * z / L; c = math.cos(q); s = math.sin(q); de = -an * 6.28318 / L * s; k = 1 / math.sqrt(1 + de * de); so = .28 * al * math.cos(3.14159 * (2 * z / L - .5)); r = 0.0
    for i in range(2):
        sg = 1 - 2 * i; d = (u - sg * an * c) * k; m = 1 - (d / w) ** 2
        if m > 0: r = max(r, al * math.sqrt(m) + sg * so - .30 * al * math.exp(-(d / (w * .22)) ** 2))
    return r
@njit(cache=True, fastmath=True)
def dragon(x, y, z):
    """La cabeza de la proa: mira a +x, la boca abierta, la crin en rizos. Mide medio metro."""
    Y = abs(y); d = huevo(x, y, z, .05, 0, .10, .175, .115, .125); d = une(d, hueso(x, y, z, .10, 0, .115, .42, 0, .105, .088, .056), .04); d = une(d, hueso(x, y, z, .42, 0, .105, .505, 0, .185, .052, .026), .03); d = une(d, bola(x, y, z, .485, 0, .215, .030), .015)
    d = une(d, hueso(x, y, z, .02, 0, -.01, .33, 0, -.085, .070, .036), .03); d = une(d, hueso(x, y, z, .33, 0, -.085, .385, 0, -.045, .034, .018), .02); d = quita(d, hueso(x, y * .55, z, .17, 0, .030, .50, 0, .010, .016, .050), .012)
    for i in range(5): d = une(d, hueso(x, Y, z, .20 + .058 * i, .046 - .004 * i, .060, .205 + .058 * i, .046 - .004 * i, .006, .015, .002), .006); d = une(d, hueso(x, Y, z, .19 + .045 * i, .036 - .003 * i, -.045 - .010 * i, .20 + .045 * i, .038 - .003 * i, .005 - .008 * i, .012, .002), .006)
    d = une(d, hueso(x, Y, z, .02, .085, .205, .235, .062, .178, .030, .020), .014); d = quita(d, bola(x, Y, z, .150, .112, .150, .030), .010); d = une(d, bola(x, Y, z, .148, .096, .150, .026), .004); d = quita(d, bola(x, Y, z, .440, .046, .140, .015), .008)
    for i in range(3): a = .10 * i; d = une(d, hueso(x, Y, z, -.02 - a * .5, .060, .195 - a * .6, -.20 - a * .4, .100, .30 - a * 1.1, .040, .022), .02); d = une(d, hueso(x, Y, z, -.20 - a * .4, .100, .30 - a * 1.1, -.17 - a * .4, .112, .375 - a * 1.1, .024, .012), .02)
    d = une(d, hueso(x, y, z, .02, 0, .04, -.17, 0, -.22, .115, .135), .05); return d + .006 * math.sin((x * .7 - z * .8) * 75) * suave(.05, -.08, x) * suave(.25, .10, z)
@njit(cache=True, fastmath=True)
def caramb(x, y, z, X, Y, Z, L, r):   # un carámbano: gordo arriba, con sus nudos
    q = (Z - z) / L
    if q < -.05 or q > 1.02: return 9.0 if q < -.6 or q > 1.6 else max(.02, math.sqrt((x - X) ** 2 + (y - Y) ** 2) - r + .02) + abs(q - .5) * .02
    a = r * (1 - q) ** .85 * (1 + .16 * math.sin(q * 17 + X * 40)) + .003; return (math.sqrt((x - X - .02 * q * q) ** 2 + (y - Y) ** 2) - a) * .8
# ------------------------------------------------------------------ el piso: tablas a lo largo (x), corridas unas de otras; el hielo llena lo hondo y se amontona en los rincones
PX, PY = (-8.6, 8.4), 6.6
@njit(cache=True, fastmath=True)
def tabla(x, y):
    """Alto de las tablas y cuánto falta para la junta."""
    A = .43; i = math.floor(y / A); v = y / A - i; la = 3.1 + 1.5 * h1(i + 50); t = x / la + h1(i + 9) * 7; j = math.floor(t); w = t - j; q = int(i * 31 + j * 7 + 4000); bo = min(min(v, 1 - v) * A, min(w, 1 - w) * la) - .008 - .010 * h1(q + 3); al = .036 * (h1(q) - .30) + .020 * (h1(q + 1) - .5) * (v - .5) + .034 * (h1(q + 2) - .5) * (w - .5)
    ro = suave(.62, .80, h1(q + 8)) * suave(.9, .1, min(w, 1 - w) * la + .5 * ruido(x * 2, y * 9, 1.0)); return al - .09 * suave(.012, -.006, bo) - .012 * suave(.05, .0, bo) - .13 * ro * suave(-.05, .15, ruido(x * 1.7, y * 13, 4.0)) + .0035 * fbm(x * 1.4, y * 22, 0.0, 3), bo
@njit(cache=True, fastmath=True)
def charco(x, y): return suave(-.20, .16, ruido(x * .33 + 3.1, y * .36, 2.0) + .45 * ruido(x * .9, y * .95, 7.0) + .35 * suave(2.6, .4, math.sqrt((x - 1.2) ** 2 * .30 + (y + .3) ** 2)))
@njit(cache=True, fastmath=True)
def hielo_piso(x, y):
    """El alto del hielo: un solo nivel (-1 cm), y amontonado contra las paredes y alrededor del trono."""
    b = max(suave(PY - 2.6, PY - .2, abs(y)), suave(-5.0, -7.6, x)); return -.010 + b * (.10 + .10 * ruido(x * 1.1, y * 1.1, 5.0)) + .20 * suave(2.1, .9, math.sqrt((x + 3.55) ** 2 * .8 + y * y * .62)) * (1 - .97 * suave(-3.35, -2.85, x) * suave(1.7, 1.1, abs(y))) * (.75 + .5 * ruido(x * 2.1, y * 2.1, 3.0))
@njit(cache=True, fastmath=True)
def piso(x, y, z): a = tabla(x, y)[0] - .075 * charco(x, y); b = hielo_piso(x, y); return max((z - max(a, b)) * .75, -.20 - z)
# ------------------------------------------------------------------ el poste
R_P = .36
@njit(cache=True, fastmath=True)
def poste(x, y, z):
    r = math.sqrt(x * x + y * y); a = math.atan2(y, x); u = a * R_P; C = 2.0944 * R_P; v = u - C * math.floor(u / C + .5); m = suave(1.05, 1.15, z) * suave(2.72, 2.62, z) + suave(3.30, 3.40, z) * suave(5.20, 5.10, z); R = R_P + .02 * suave(2, 0, z) - .018 * (m > .01) + m * cabos(v, z, .205, .98, .066, .058)
    for i in range(5): b = h1(i + 3) * 6.28 + .12 * ruido(z * .7, i * 3.0, 0.0); q = a - b; q -= 6.28318 * math.floor(q / 6.28318 + .5); R -= .030 * suave(.030, .0, abs(q) * R_P) * suave(-.2, .2, ruido(z * .5, i * 2.0, 5.0))                 # rajas de la madera
    d = (r - R - .004 * fbm(a * 9, z * 1.2, 0.0, 3)) * .62; d = max(d, z - 6.5, -.05 - z)
    for z0 in (.92, 2.86, 3.16, 5.34): d = une(d, math.sqrt((r - R_P - .012) ** 2 + (z - z0) ** 2) - .072, .012); d = une(d, math.sqrt((r - R_P - .010) ** 2 + (z - z0 - .115) ** 2) - .046, .010); d = une(d, math.sqrt((r - R_P - .010) ** 2 + (z - z0 + .115) ** 2) - .046, .010)
    d = une(d, max(max(abs(x), abs(y)) - .50 + .12 * suave(.42, .62, z), z - .66, -.05 - z), .03); d = une(d, max(r - R_P - .30 * suave(5.75, 6.30, z), z - 6.40, 5.6 - z), .03); Y = abs(y); d = min(d, caja(x, y, z, 0, 0, 6.42, .20, 1.55, .17, .03))
    d = une(d, hueso(x, Y, z, 0, .28, 4.95, 0, .72, 5.62, .115, .110), .03); d = une(d, hueso(x, Y, z, 0, .72, 5.62, 0, 1.42, 6.22, .110, .125), .03); q = dragon((x - .40) / 1.55, y / 1.55, (z - 4.35) / 1.55) * 1.55; return une(d, q, .03)
_CP = np.array([(R_P + .06 * h1(i * 3 + 1), h1(i * 3 + 2) * 6.28, [2.76, 5.24, 6.26, 2.76][i % 4], .16 + .85 * h1(i * 5) ** 2, .020 + .028 * h1(i * 7)) for i in range(34)])
@njit(cache=True, fastmath=True)
def poste_hielo(x, y, z):
    r = math.sqrt(x * x + y * y); a = math.atan2(y, x); n = ruido(math.cos(a) * 2.2, math.sin(a) * 2.2, z * 1.1); d = (r - R_P - .10 - .36 * suave(1.35 + .5 * n, .0, z) - .07 * n - .03 * ruido(x * 7, y * 7, z * 4)) * .7; d = max(d, z - 1.15 - .75 * n - .3 * ruido(a * 3, 1.0, 3.0), -.05 - z)
    d = min(d, max(r - R_P - .080 - .035 * ruido(x * 5, y * 5, z * 5), abs(z - 4.2 - .8 * math.cos(a - 2.4)) - .5 * suave(.2, .7, math.cos(a - 2.4))))
    for i in range(_CP.shape[0]): c = _CP[i]; d = min(d, caramb(x, y, z, math.cos(c[1]) * c[0], math.sin(c[1]) * c[0], c[2], c[3], c[4]))
    return d
# ------------------------------------------------------------------ la viga maestra con su cercha (va a lo ancho, en y)
@njit(cache=True, fastmath=True)
def viga(x, y, z):
    Y = abs(y); g = .012 * fbm(x * 9, y * 1.1, z * 9, 3); d = caja(x, y, z, 0, 0, 6.86, .21, 6.6, .25, .03) - .010 * max(0.0, math.sin(y * 9)) * suave(.16, .24, abs(z - 6.86)); q = Y / 1.05; d = min(d, caja(x, y, z, 0, 0, 8.3, .13, .15, 1.5, .03))
    a, b = giro(Y - 3.25, z - 8.50, .52); d = min(d, caja(x, a, b, 0, 0, 0, .15, 4.0, .17, .03)); a, b = giro(Y - 1.55, z - 7.85, -.72); d = min(d, caja(x, a, b, 0, 0, 0, .10, 1.15, .11, .03)); rel = max(abs(x) - .235, abs(z - 6.86) - .17); d = une(d, max(rel, Y - 5.6) + .03 - cabos(z - 6.86, y, .085, .95, .034, .034), .01); return d + g
_CV = np.array([(.17 * (h1(i * 3) - .5) * 2, -5.9 + 11.8 * (i + .7 * h1(i)) / 62, .14 + 1.15 * h1(i * 5 + 2) ** 2.4, .022 + .040 * h1(i * 7 + 1)) for i in range(62)])
@njit(cache=True, fastmath=True)
def viga_hielo(x, y, z):
    d = max(caja(x, y, z, 0, 0, 6.60, .215, 6.2, .035, .03) - .045 * (.6 + ruido(x * 3, y * 1.3, 2.0)), -.02 + .0 * z); d = min(d, max(caja(x, y, z, 0, 0, 7.13, .22, 6.2, .02, .02) - .06 * (.4 + ruido(x * 3, y * .9, 8.0)), 0.0 * z - .01))
    for i in range(_CV.shape[0]):
        c = _CV[i]
        if abs(y - c[1]) < .5: d = min(d, caramb(x, y, z, c[0], c[1], 6.60, c[2], c[3]))
    return d
# ------------------------------------------------------------------ un paño de techo: tablas a lo largo (x), faltan varias (s: de abajo a la cumbrera)
@njit(cache=True, fastmath=True)
def techo(x, s, z):
    A = .36; i = math.floor(s / A); v = (s / A - i - .5) * A; k = h1(i + 21); x0, x1 = -2.45 + .25 * h1(i), 2.45 - .25 * h1(i + 5)
    if k < .24: c = 3.6 * (h1(i + 31) - .5); x1 = min(x1, c) if h1(i + 41) < .5 else x1; x0 = max(x0, c) if h1(i + 41) >= .5 else x0
    dz = z - .05 * (h1(i + 11) - .5) - .02 * x * (h1(i + 13) - .5); dx = max(x0 - x, x - x1) + .16 * ruido(v * 22, i * 5.0, 1.0) * suave(1.2, 0.0, min(abs(x - x0), abs(x - x1))); d = max(abs(v) - A * .5 + .012 + .012 * h1(i + 2), dx, abs(dz) - .026)
    if k > .88: d = 1.0 if abs(v) < A * .4 else max(d, .02)
    for X in (-1.6, 0.0, 1.6): d = min(d, caja(x, s, z, X, 3.6, -.10, .055, 3.6, .07, .015))
    return max(d, -s, s - 7.2) + .004 * fbm(x * 1.5, s * 20, z * 20, 2)
@njit(cache=True, fastmath=True)
def techo_nieve(x, s, z): n = ruido(x * .8, s * .8, 3.0); return max((abs(z - .03 - .05 * n) - .05 - .11 * n) * .7, abs(x) - 2.3, .1 - s, s - 7.1, techo(x, s, z - .05) - .06)
# ------------------------------------------------------------------ un paño de pared: tablones parados, tres largueros, un escudo colgado y las lanzas
@njit(cache=True, fastmath=True)
def muro(x, y, z):
    A = .40; i = math.floor(x / A); v = (x / A - i - .5) * A; k = h1(i + 61); zt = 6.6 + .25 * h1(i + 3); d = max(abs(v) - A * .5 + .010 + .022 * h1(i + 8) ** 2, abs(y - .03 * (h1(i) - .5)) - .040, z - zt, -.05 - z)
    if k < .34: zc = 2.6 + 2.6 * h1(i + 71); h = .55 + .95 * h1(i + 81); d = max(d, h - abs(z - zc) + .30 * ruido(v * 14, z * .5, i * 3.0))
    for zl in (.62, 3.45, 6.25): q = math.sqrt((y - .10) ** 2 + (z - zl) ** 2) - .125; q = max(q, .06 - y); d = une(d, max(q, abs(x) - 2.02), .01)
    d = min(d, max(abs(x - 2.0) - .10, abs(y - .08) - .12, z - 6.7, -.05 - z), max(abs(x + 2.0) - .10, abs(y - .08) - .12, z - 6.7, -.05 - z))
    X, Z = x + .05, z - 2.42; r = math.sqrt(X * X + Z * Z); es = max(r - .50, abs(y - .26 + .16 * r * r) - .022); es = une(es, math.sqrt((r - .49) ** 2 + (y - .235) ** 2) - .030, .01); es = une(es, huevo(X, y, Z, 0, .27, 0, .115, .085, .115), .015); es = es - .006 * suave(.02, 0.0, abs(abs(X) - .16)) * suave(.5, .45, r); d = min(d, es)
    for sg in (-1.0, 1.0): d = min(d, hueso(x, y, z, sg * .95, .16, 1.10, -sg * .80, .16, 3.90, .021, .019)); d = min(d, max(huevo(x + sg * .885, y - .16, z - 4.05, 0, 0, 0, .075, .016, .22), abs(y - .16) - .012))
    return d + .005 * fbm(x * 16, y * 16, z * 1.0, 3)
_CM = np.array([(-1.95 + 3.9 * h1(i * 3 + 7), .17, [3.36, 6.16, 3.36][i % 3], .14 + .80 * h1(i * 5 + 1) ** 2, .018 + .030 * h1(i * 7 + 2)) for i in range(40)])
@njit(cache=True, fastmath=True)
def muro_hielo(x, y, z):
    n = ruido(x * .9, 3.0, z * .7); d = (y - .06 - .26 * suave(1.1 + .7 * n, 0.0, z) - .05 * ruido(x * 4, 1.0, z * 3)) * .7; d = max(d, z - 1.15 - 1.0 * n, -.05 - z, abs(x) - 2.0, -.03 - y); q = max((y - .10 - .05 * ruido(x * 4, 8.0, z * 2)) * .7, abs(z - 5.2 - .8 * ruido(x * .7, 1.0, 1.0)) - .55 - .4 * ruido(x * 2, 2.0, z), abs(x) - 1.98, .03 - y); d = min(d, max(q, .16 - ruido(x * .6 + 3, 5.0, z * .5)))
    for i in range(_CM.shape[0]): c = _CM[i]; d = min(d, caramb(x, y, z, c[0], c[1], c[2], c[3], c[4]))
    return d
# ------------------------------------------------------------------ el trono (mira a +x): madera negra de barco, brazos que son proas y el respaldo tallado
@njit(cache=True, fastmath=True)
def trono(x, y, z):
    Y = abs(y); d = caja(x, y, z, -.02, 0, .50, .62, .98, .52, .03); fr = max(abs(y) - .92, abs(z - .52) - .40); d = une(d, max(x - .60 - .052, .50 - x, fr) - 0.0, .004) if False else d
    v = Y - .46; d = min(d, max(x - .60 - cabos(z - .52, y, .20, .92, .062, .060) * suave(.0, .06, -fr), .52 - x, fr)); d = une(d, caja(x, y, z, .02, 0, 1.06, .70, 1.02, .055, .025), .01); d = une(d, caja(x, y, z, .58, 0, .06, .10, 1.02, .08, .02), .01)
    d = une(d, caja(x, Y, z, .00, 1.14, 1.60, .68, .150, .085, .03), .02); d = une(d, caja(x, Y, z, .00, 1.14, .82, .58, .055, .72, .02), .01); d = une(d, math.sqrt((x - .60) ** 2 + (Y - 1.14) ** 2) - .155 - .018 * math.sin(z * 26 + 4 * math.atan2(Y - 1.14, x - .60)) if z < 1.55 and z > -.05 else 9.0, .02); q = math.sqrt((x - .60) ** 2 + (z - 1.55) ** 2); a = math.atan2(z - 1.55, x - .60); d = une(d, max(q - .185, abs(Y - 1.14) - .170 + .022 * suave(.35, .75, math.cos(a + q * 34))) * .8, .02)   # el brazo termina en una voluta (la proa tapaba la mano y el hacha)
    r = math.sqrt((x + .62) ** 2 + (Y - 1.10) ** 2); a = math.atan2(Y - 1.10, x + .62); d = une(d, max(r - .185 - .022 * math.sin(z * 15 + 2 * a) * suave(4.35, 4.2, z), z - 4.55, -.05 - z), .02)
    for z0 in (1.75, 3.05, 4.42): d = une(d, math.sqrt((r - .185) ** 2 + (z - z0) ** 2) - .062, .012)
    d = une(d, dragon((x + .52) / 1.75, (Y - 1.12) / 1.75, (z - 4.86) / 1.75) * 1.75, .04); zt = 4.05 + .75 * math.sqrt(max(0.0, 1 - (y / 1.02) ** 2)); d = min(d, max(abs(x + .68) - .070, Y - 1.02, z - zt, .9 - z)); m = min(.96 - Y, min(zt - .10 - z, z - 1.25)); d = min(d, max(x + .615 - cabos(Y - .47, z, .245, 1.18, .078, .075) * suave(0.0, .07, m), -.70 - x, Y - 1.0, z - zt + .03, 1.2 - z)); d = une(d, max(abs(math.sqrt((z - 4.05) ** 2 * 1.86 + y * y) - 1.02) - .075, abs(x + .64) - .115, 4.0 - z), .02)
    return d + .004 * fbm(x * 14, y * 14, z * 1.6, 3)
_CT = np.array([[(.45 * (h1(i) - .5) * 2, (1.14 + .13 * (h1(i + 40) - .5) * 2) * (1 if i % 2 else -1), 1.53, .14 + .62 * h1(i * 5 + 3) ** 1.6, .020 + .026 * h1(i * 7)), (.66, -.95 + 1.9 * h1(i * 3), 1.02, .10 + .40 * h1(i * 5 + 1) ** 2, .016 + .020 * h1(i * 7 + 3)), (-.58, -.98 + 1.96 * h1(i * 3 + 1), 4.05 + .72 * math.sqrt(max(0, 1 - (.96 - 1.92 * h1(i * 3 + 1)) ** 2)) - .10, .16 + .85 * h1(i * 5 + 4) ** 2, .020 + .030 * h1(i * 7 + 5))][i % 3] for i in range(66)])
@njit(cache=True, fastmath=True)
def trono_hielo(x, y, z):
    Y = abs(y); n = ruido(x * 1.6, y * 1.6, z * 1.2); fr = suave(.05, .62, x) * suave(1.35, .95, Y); r = math.sqrt((x * .92) ** 2 + (y * .74) ** 2); d = (r - .84 - .55 * suave(.85 + .4 * n, 0.0, z) - .16 * n - .04 * ruido(x * 6, y * 6, z * 5)) * .7; d = max(d, z - (.55 + .75 * n + .35 * suave(.6, 1.1, Y)) * (1 - .93 * fr), -.06 - z)
    d = min(d, max(caja(x, Y, z, -.05, 1.14, 1.66, .60, .155, .05, .03) - .055 * (.35 + ruido(x * 4, y * 4, 3.0)), 0.0 * z - .008)); d = min(d, max(max(abs(x + .64) - .13, abs(math.sqrt((z - 4.05) ** 2 * 1.86 + y * y) - 1.02 + .02) - .13 - .10 * ruido(y * 3.1, z * 2.0, 6.0), 4.02 + .25 * ruido(y * 4.0, 1.0, 1.0) - z), 0.0 * z - .01))   # la escarcha que baja de la cresta
    for i in range(_CT.shape[0]): c = _CT[i]; d = min(d, caramb(x, y, z, c[0], c[1], c[2], c[3], c[4]))
    return d
def dos(ma, hi, ca, h, na, nh, ej=(2, 0), hh=None):
    """Una pieza de madera (1) y su hielo (5)."""
    V, N, T = malla_sdf(ma, ca, h, na, L=1.5); A, B, C = malla_sdf(hi, ca, hh or h, nh, L=1.5); return [Pieza('madera', V, N, T, 1, uv=np.stack([V[:, ej[0]], V[:, ej[1]] + .7 * V[:, 3 - ej[0] - ej[1]]], 1)), Pieza('hielo', A, B, C, 5, uv=A[:, [0, 2]], calor=np.clip(.35 + .5 * np.sin(A[:, 2] * 2.3 + A[:, 0] * 3) * .5, 0, 1))]
def hacer(n):
    if n == 'piso':
        V, N, T = malla_sdf(piso, ((PX[0], -PY, -.21), (PX[1], PY, .52)), .030, 96000, L=1.6); q = np.array([[tabla(x, y)[0] - .075 * charco(x, y), hielo_piso(x, y)] for x, y, _ in V]); hi = np.clip((q[:, 1] - q[:, 0]) / .012 + .5, 0, 1); return [Pieza('piso', V, N, T, 18, uv=V[:, :2], calor=hi, var=np.clip((q[:, 1] - q[:, 0]) / .16, 0, 1))]
    if n == 'poste': return dos(poste, poste_hielo, ((-.85, -1.65, -.06), (1.45, 1.65, 6.66)), .021, 62000, 26000, hh=.019)
    if n == 'viga': return dos(viga, viga_hielo, ((-.36, -6.75, 5.2), (.36, 6.75, 10.7)), .026, 26000, 30000, (1, 2), hh=.020)
    if n == 'techo': V, N, T = malla_sdf(techo, ((-2.55, -.1, -.26), (2.55, 7.3, .12)), .019, 26000, L=1.5); A, B, C = malla_sdf(techo_nieve, ((-2.4, 0, -.1), (2.4, 7.2, .3)), .030, 7000); return [Pieza('tablas', V, N, T, 1, uv=V[:, :2]), Pieza('nieve', A, B, C, 4, uv=A[:, :2])]
    if n == 'muro': return dos(muro, muro_hielo, ((-2.12, -.12, -.06), (2.12, .62, 6.95)), .020, 40000, 22000)
    if n == 'trono': return dos(trono, trono_hielo, ((-1.45, -1.75, -.07), (1.45, 1.75, 5.75)), .018, 62000, 21000, (2, 1))
    if n == 'hojas':
        import hjaldur as hj; r = np.random.default_rng(41); B = hj.Bolsa()
        def pon(o, z, L, R, ca, la=6): X, Y, Z, cu, al = hj.cristal(L, R, r, lados=la, chato=.52, punta=.55, tuerce=.10, canto=.010 + R * .035, lascas=3); M = hj.hacia(z, (0, 1, 0)); B.pon(X @ M.T + np.array(o), Y @ M.T, Z, curva=cu, calor=ca * (.25 + .75 * al), var=1.0, pie=np.maximum(X[:, 2], 0) / 1.8, lat=(X[:, 0] + .9 * X[:, 1]) / 1.8)
        for i in range(17): u = (i / 16 - .5) * 2; a = u * 1.34 + .05 * (r.random() - .5); L = (3.9 - 1.75 * abs(u) ** 1.25) * (.80 + .36 * r.random()) * (1.0 if i % 2 == 0 else .66); pon((-1.02 - .16 * r.random(), .62 * math.sin(a), 2.05 + .55 * math.cos(a)), (-.13 - .12 * r.random(), math.sin(a), math.cos(a)), L, .20 + .055 * L * (.8 + .4 * r.random()), .34)
        for i in range(26): a = r.uniform(-1.9, 1.9); L = .45 + 1.25 * r.random() ** 1.5; pon((-.98 - .25 * r.random(), .95 * math.sin(a), 2.0 + .85 * math.cos(a)), (.10 * (r.random() - .8), math.sin(a) + .3 * (r.random() - .5), math.cos(a)), L, .09 + .09 * L, .25, 5)
        for i in range(30): sg = 1 if i % 2 else -1; a = r.uniform(.2, 1.5); L = .22 + .85 * r.random() ** 1.7; pon((r.uniform(-1.1, .35), sg * (1.18 + .16 * r.random()), .05 + .5 * r.random() * (i % 3 == 0)), (.35 * (r.random() - .5), sg * math.sin(a), math.cos(a) + .25), L, .055 + .10 * L, .20, 5)
        p = B.pieza('hojas', 3); del p.T2, p.raiz; return [p]
    if n == 'brote':   # un puñado de cristales que brota del piso (la toma lo hace crecer)
        import hjaldur as hj; r = np.random.default_rng(17); B = hj.Bolsa()
        for i in range(19):
            L = [1.0, .82, .70][i] if i < 3 else .16 + .52 * r.random() ** 1.6; a = r.uniform(0, 6.283); q = .10 + .75 * r.random() if i > 2 else .16; R = .040 + .085 * L; X, Y, Z, cu, al = hj.cristal(L, R, r, lados=6 if i < 9 else 5, chato=.60, punta=.55, tuerce=.10, canto=.006 + R * .035, lascas=3); M = hj.hacia((math.cos(a) * q, math.sin(a) * q, 1.0), (0, 1, 0)); o = np.array([math.cos(a), math.sin(a), 0]) * (.03 + .24 * r.random() * (i > 2)) - np.array([0, 0, .05]); B.pon(X @ M.T + o, Y @ M.T, Z, curva=cu, calor=.25 * (.25 + .75 * al), var=1.0, pie=np.maximum(X[:, 2], 0) / 1.8, lat=(X[:, 0] + .9 * X[:, 1]) / 1.8)
        p = B.pieza('brote', 3); del p.T2, p.raiz; return [p]
    raise SystemExit('no conozco ' + n)
e_hacer = e.hacer; e.hacer = lambda n: hacer(n[3:]) if n.startswith('t4_') else e_hacer(n)
VISTAS = {'piso': ((8.5, -6.0, 3.4), (-1, 0, 0)), 'poste': ((5.6, -6.0, 3.0), (0, 0, 3.3)), 'viga': ((8.5, -7.0, 5.0), (0, 0, 7.6)), 'techo': ((3, -5, 6), (0, 3.2, 0)), 'muro': ((3.0, 8.5, 3.2), (0, 0, 3.2)), 'trono': ((6.6, -3.6, 2.6), (0, 0, 2.6)), 'hojas': ((8.5, -3.5, 2.6), (-1, 0, 3.0))}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = e.guardar('t4_' + n); print(n, sum(len(p.V) for p in L), flush=True)
        if len(sys.argv) > 2: e.foto(L, 't4_' + n, *VISTAS[n])
