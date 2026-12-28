#!/usr/bin/env python3
# suelos.py: las capas del suelo del acto 1, pintadas punto por punto en el espacio de la pantalla isométrica (u = (x - z) * 16, v = (x + z) * 8 - alto): un punto de la textura es un punto del dibujo.
# Cada capa sale de una altura de verdad (piedras, barro pisado, hojas de hierba) muestreada fina: de ahí el color por material, la normal del mundo, la aspereza y el hueco donde junta agua.
#   python suelos.py [salida] [capa,...]     -> <salida>/<capa>_c.webp (color + alto) y <capa>_n.webp (normal x, normal z, aspereza, oclusión) + lamina.png
import sys, os, numpy as np
from numba import njit, prange
from PIL import Image
T = 512; SS = 3; N = T * SS  # 512 puntos de lado, 3 muestras por punto
PX, PY = 32.0, 64.0            # la baldosa mide 32 en (x - z) y 64 en (x + z)
sal = sys.argv[1] if len(sys.argv) > 1 else 'juego/acto1/suelos'
os.makedirs(sal, exist_ok=True)
p = (np.arange(N) + .5) / N * PX; q = (np.arange(N) + .5) / N * PY; P, Q = np.meshgrid(p, q)

@njit(cache=True)
def h1(a, b, s):
    h = (a * 374761393 + b * 668265263 + s * 1442695041) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffffffff) / 4294967296.0
@njit(cache=True, parallel=True)
def ruido(P, Q, f, s, px, py):
    n, m = P.shape; o = np.empty((n, m)); A = int(round(px * f)); B = int(round(py * f))
    for j in prange(n):
        for i in range(m):
            x = P[j, i] * f; y = Q[j, i] * f; a = int(np.floor(x)); b = int(np.floor(y)); u = x - a; v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); a0 = a % A; a1 = (a + 1) % A; b0 = b % B; b1 = (b + 1) % B
            o[j, i] = (h1(a0, b0, s) * (1 - u) + h1(a1, b0, s) * u) * (1 - v) + (h1(a0, b1, s) * (1 - u) + h1(a1, b1, s) * u) * v
    return o
def fb(f, s, oct=4, P_=None, Q_=None):
    a = .5; t = 0; w = 0; PP = P if P_ is None else P_; QQ = Q if Q_ is None else Q_
    for k in range(oct): t = t + a * ruido(PP, QQ, f * 2 ** k, s + k * 7, PX, PY); w += a; a *= .5
    return t / w
@njit(cache=True, parallel=True)
def vor(P, Q, f, s, px, py, jit, estira):
    """celdas: distancia al más cercano, al segundo, la celda y el vector a su centro"""
    n, m = P.shape; F1 = np.empty((n, m)); F2 = np.empty((n, m)); ID = np.empty((n, m)); DX = np.empty((n, m)); DY = np.empty((n, m)); A = int(round(px * f)); B = int(round(py * f * estira))
    for j in prange(n):
        for i in range(m):
            x = P[j, i] * f; y = Q[j, i] * f * estira; a = int(np.floor(x)); b = int(np.floor(y)); d1 = 9.; d2 = 9.; di = 0.; vx = 0.; vy = 0.
            for r in range(-2, 3):
                for t in range(-2, 3):
                    ca = (a + r) % A; cb = (b + t) % B; cx = a + r + .5 + (h1(ca, cb, s) - .5) * jit; cy = b + t + .5 + (h1(ca, cb, s + 1) - .5) * jit; dx = x - cx; dy = (y - cy) / estira; d = (dx * dx + dy * dy) ** .5
                    if d < d1: d2 = d1; d1 = d; di = h1(ca, cb, s + 2); vx = dx; vy = dy
                    elif d < d2: d2 = d
            F1[j, i] = d1; F2[j, i] = d2; ID[j, i] = di; DX[j, i] = vx; DY[j, i] = vy
    return F1, F2, ID, DX, DY
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mz = lambda a, b, k: a + (b - a) * k
def rampa(t, cols):
    c = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in cols], float); t = np.clip(t, 0, .9999) * (len(cols) - 1); i = t.astype(int); k = (t - i)[..., None]; return c[i] * (1 - k) + c[i + 1] * k
def caja(a, r):
    from scipy.ndimage import uniform_filter; return uniform_filter(a, size=(max(1, int(r * N / PY)), max(1, int(r * N / PX))), mode='wrap')

def sacar(nombre, H, col, asp, ao=None, cuant=22):
    """H: alto en celdas (en metros de mundo / 0,457), col 0..255 por muestra, asp 0..1"""
    # la normal en el mundo: p = x - z, q = x + z (dp = dq * ... con escala raíz de 2)
    dp = PX / N; dq = PY / N; hp = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * dp); hq = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * dq); hx = hp + hq; hz = -hp + hq; L = np.sqrt(hx * hx + hz * hz + 1); nx, ny, nz = -hx / L, 1 / L, -hz / L
    if ao is None:
        ao = np.ones_like(H)
        for r, k in ((.12, 3.0), (.35, 1.6), (.9, .8)): ao *= np.clip(1 - np.maximum(caja(H, r) - H, 0) * k / r * .5, .25, 1)
    # a un punto por punto: el color promedia, la forma manda (la muestra del medio pesa el doble)
    def baja(a):
        w = np.array([1, 2, 1.]) / 4; b = a.reshape(T, SS, T, SS, *a.shape[2:]); return np.einsum('ajbk...,j,k->ab...', b, w, w)
    n = baja(np.stack([nx, ny, nz], -1)); n /= np.linalg.norm(n, axis=-1, keepdims=True); c = baja(col); a = baja(ao); h = baja(H); r = baja(asp)
    # pocos colores: el valor en escalones propios de la capa, con la trama fina
    B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; t = np.tile(B4, (T // 4, T // 4))[..., None]; l = c.max(-1, keepdims=True) + 1e-3; q_ = np.floor(l / 255 * cuant + .5 + t * .7) / cuant * 255; c = np.clip(c * q_ / l, 0, 255)
    h0, h1_ = np.percentile(h, 1), np.percentile(h, 99); hn = np.clip((h - h0) / (h1_ - h0 + 1e-6), 0, 1)
    A = np.dstack([c, hn * 255]).round().astype(np.uint8); B = np.dstack([(n[..., 0] * .5 + .5) * 255, (n[..., 2] * .5 + .5) * 255, np.clip(r, 0, 1) * 255, np.clip(a, 0, 1) * 255]).round().astype(np.uint8)
    Image.fromarray(A, 'RGBA').save(f'{sal}/{nombre}_c.webp', lossless=True, quality=100, method=4, exact=True); Image.fromarray(B, 'RGBA').save(f'{sal}/{nombre}_n.webp', lossless=True, quality=100, method=4, exact=True)
    print(nombre, 'alto', round(float(h0), 3), round(float(h1_), 3), 'KB', os.path.getsize(f'{sal}/{nombre}_c.webp') // 1024, os.path.getsize(f'{sal}/{nombre}_n.webp') // 1024, flush=True)
    return A, B, n

# ---------------------------------------------------------------- las hojas: trazos de verdad, de atrás hacia adelante
@njit(cache=True)
def trazos(n, s, largo0, largo1, ancho, inclina, H, id_, pun, den, NN):
    """pinta n hojitas en el espacio de la textura (puntos * SS). H: alto; id_: tono de la hoja; pun: 0 base a 1 punta"""
    for k in range(n):
        a = h1(k, 1, s); y0 = (k + h1(k, 2, s)) / n * NN; x0 = a * NN; L = (largo0 + (largo1 - largo0) * h1(k, 3, s) ** 1.6) * SS; an = -1.5708 + (h1(k, 4, s) - .5) * inclina; cu = (h1(k, 5, s) - .5) * 1.7; t0 = h1(k, 6, s); w = ancho * SS * (.7 + .6 * h1(k, 7, s)); d = den[int(y0) % NN, int(x0) % NN]
        if h1(k, 8, s) > d: continue
        x = x0; y = y0; m = int(L * 1.3) + 1
        for i in range(m):
            f = i / m; x += np.cos(an + cu * f) * L / m; y += np.sin(an + cu * f) * L / m * (.9 if np.sin(an) < 0 else .5); r = w * (1 - f * .8) * .5; g = int(np.ceil(r))
            for v in range(-g, g + 1):
                for u in range(-g, g + 1):
                    if u * u + v * v > r * r + .3: continue
                    Y = int(y + v) % NN; X = int(x + u) % NN; H[Y, X] = .05 + f * L / SS * .035 + t0 * .03; id_[Y, X] = t0; pun[Y, X] = f

def pasto():
    base = fb(.5, 3, 4); H = fb(1, 5, 4) * .12 + fb(4, 9, 2) * .03; id_ = np.zeros((N, N)); pun = np.full((N, N), -1.); den = np.clip(ss(.3, .55, base) * .9 + .35, 0, 1); trazos(90000, 11, 3, 11, 1.05, 2.3, H, id_, pun, den, N)
    suelo = rampa(fb(2, 13, 4) * .9, ['#14140f', '#1c1a12', '#262117', '#30291b']); t = np.clip(.12 + pun * .62 + (id_ - .5) * .5 + (base - .5) * .5, 0, 1); seco = rampa(t, ['#17180f', '#24241480'[:7], '#353119', '#4a4322', '#63572d', '#7f7040', '#988856']); verde = rampa(t, ['#10160f', '#182013', '#232e19', '#313c21', '#434c2b', '#5b6139', '#767a4c']); m = ss(.46, .6, fb(.5, 21, 3))[..., None]; c = mz(seco, verde, m); c = np.where((pun >= 0)[..., None], c, suelo); return H, c, np.where(pun >= 0, .86, .7)
def turba():
    # barro negro pisado: bultos blandos, pisadas que se borran y agua en lo hondo
    b = fb(.5, 31, 5); H = b * .34 + fb(2, 33, 4) * .1 + fb(8, 35, 2) * .02
    F1, F2, ID, DX, DY = vor(P, Q, .5, 41, PX, PY, .8, 1); an = ID * 6.283; u = (DX * np.cos(an) + DY * np.sin(an)) / .5; v = (-DX * np.sin(an) + DY * np.cos(an)) / .5
    for lado in (-1, 1):
        a = u + lado * .3; w = v - lado * .34; pie = np.maximum(np.hypot(a / .13, w / .3), np.abs(w) / .33); on = (ID > .35) * 1.; H -= on * .11 * (1 - ss(.75, 1.05, pie)); H += on * .035 * np.exp(-((pie - 1.2) / .2) ** 2)
    g1, g2, gi, _, _ = vor(P, Q, 2, 47, PX, PY, .9, 1); pi = ss(.36, .2, g1) * (gi > .8); H += pi * .06 * np.sqrt(np.clip(1 - (g1 / .36) ** 2, 0, 1))
    k = np.clip((H - np.percentile(H, 2)) / (np.percentile(H, 98) - np.percentile(H, 2)), 0, 1); c = rampa(k * .75 + fb(4, 51, 3) * .3 - .02, ['#0c0b0a', '#13100d', '#1c1712', '#272018', '#33291f', '#423527', '#524433']); c = np.where((pi > .3)[..., None], rampa(gi * 3 - 2.4 + k * .4, ['#26241f', '#3a372f', '#55514a', '#6d6a60']), c); return H, c, .32 + k * .4
def tierra():
    b = fb(.5, 61, 5); H = b * .2 + fb(3, 63, 3) * .06; tot = np.zeros((N, N)); c = rampa(b * .55 + fb(5, 67, 3) * .5, ['#17120d', '#221a12', '#2f2418', '#3d2f20', '#4b3b29', '#5b4a35']);
    for f, s, u, al in ((1, 71, .93, .15), (2, 73, .86, .09), (4, 75, .9, .045)):
        F1, F2, ID, DX, DY = vor(P, Q, f, s, PX, PY, .85, 1); rr = .22 + .2 * ((ID * 7) % 1); m = (ID > u) * ss(rr, rr * .82, F1 + (fb(6, s, 2) - .5) * .12); H = np.maximum(H, (b * .2 + al * np.sqrt(np.clip(1 - (F1 / rr) ** 2, 0, 1))) * m + H * (1 - m)); g = rampa(((ID * 31) % 1) * .6 + .25 + fb(7, s + 1, 2) * .3, ['#1b1916', '#25221d', '#302b25', '#3b352d', '#474037', '#544b40']); c = mz(c, g, m[..., None]); tot = np.maximum(tot, m)
    return H, c, .8 - tot * .16
def musgo():
    F1, F2, ID, DX, DY = vor(P, Q, 2, 81, PX, PY, .9, 1); G1, G2, GI, _, _ = vor(P, Q, 5, 83, PX, PY, .9, 1); b = fb(.5, 85, 4); al = np.sqrt(np.clip(1 - (F1 / .72) ** 2, 0, 1)); H = al * .24 * (.5 + ID * .7) + .05 * np.sqrt(np.clip(1 - (G1 / .6) ** 2, 0, 1)) + b * .1; t = al * .42 + GI * .22 + fb(9, 87, 2) * .3 + (b - .5) * .4; v = rampa(t, ['#0b120d', '#101b12', '#172618', '#21331d', '#2f4324', '#42562d', '#5a6c3b']); br = rampa(t, ['#120d10', '#1c1318', '#2a1b24', '#3b2532', '#513345', '#6b465c', '#87607a']); m = ss(.56, .66, fb(.5, 89, 4) + (ID - .5) * .12)[..., None]; return H, mz(v, br, m), np.full((N, N), .9)
def losas(f, s, junta, alto, estira, cols, mus, domo, rompe):
    w = fb(1, s + 3, 3); F1, F2, ID, DX, DY = vor(P + (w - .5) * .35 / f, Q + (fb(1, s + 4, 3) - .5) * .35 / f, f, s, PX, PY, .62, estira); e = F2 - F1; dentro = ss(junta, junta * 1.9, e + (fb(8, s + 5, 2) - .5) * junta * .8); inc = (DX * np.cos(ID * 17) + DY * np.sin(ID * 17)) * .16 * ((ID * 13) % 1); rot = np.abs(fb(1.5, s + 6, 4) - .5); grieta = ss(.018, .004, rot) * (((ID * 29) % 1) > 1 - rompe); H = dentro * alto * (.7 + .5 * ((ID * 7) % 1) + inc) + dentro * domo * np.clip(1 - (F1 * 1.5) ** 2, 0, 1) - grieta * .05 + fb(6, s + 7, 3) * .035 * dentro + (1 - dentro) * fb(5, s + 8, 3) * .05; t = ((ID * 53) % 1) * .42 + fb(3, s + 9, 4) * .5 + .06 - (1 - ss(junta * 1.5, junta * 4, e)) * .16; c = rampa(t, cols); m = ss(.5, .66, fb(1, s + 11, 4) + (1 - ss(junta, junta * 3.4, e)) * .22 - .02) * mus; mv = rampa(fb(7, s + 12, 3) * .8 + .1, ['#0e150e', '#182215', '#26321c', '#384626', '#4e5b33']); c = mz(c, mv, (m * (H > 0))[..., None]); tierra_ = rampa(fb(6, s + 13, 3), ['#0d0b09', '#17130f', '#231d15', '#2c2a1a']); c = mz(tierra_, c, dentro[..., None]); c = c * (1 - grieta[..., None] * .6); H = H + m * .03 * dentro; return H, c, mz(.85, .56 + m * .3, dentro)
def lajas(): return losas(.5, 101, .07, .16, 1, ['#1d1e20', '#2a2b2d', '#383a3b', '#48494a', '#5a5a58', '#6e6d68', '#83817a'], .95, .015, .55)
def empedrado(): return losas(1.5, 121, .1, .13, 1, ['#1a1b1d', '#262729', '#343536', '#444443', '#555350', '#69655e', '#7f7a70'], .7, .1, .1)
def grava():
    H = fb(1, 141, 4) * .1; c = rampa(fb(5, 143, 3), ['#15130f', '#201d18', '#2b2822'])
    for f, s, al in ((6, 145, .05), (3, 147, .1), (1.5, 149, .17)):
        F1, F2, ID, DX, DY = vor(P, Q, f, s, PX, PY, .9, 1); rr = .26 + .22 * ((ID * 7) % 1); cara = np.clip(1 - (F1 / rr) ** 2, 0, 1); m = (ID > (.05 if f > 4 else .35 if f > 2 else .7)) * (F1 + (fb(6, s, 2) - .5) * .14 < rr); h = H * .4 + al * np.sqrt(cara) + (DX * np.cos(ID * 40) + DY * np.sin(ID * 40)) * al * .8; H = np.where(m, h, H); c = np.where(m[..., None], rampa(((ID * 31) % 1) * .7 + fb(8, s + 1, 2) * .35, ['#1c1c1d', '#2a2a2a', '#3a3a38', '#4d4b47', '#625e57', '#7a756a']), c)
    return H, c, np.full((N, N), .72)
def roca():
    # la pared del barranco, de frente: v va hacia abajo (19,6 puntos por celda de alto): estratos que se parten en bloques, con musgo en las repisas
    PV = PX * np.sqrt(2) / 1.0; X = P * np.sqrt(2) / 2 * 1.414; Y = Q * 8 / 19.6; w = (fb(.5, 161, 4) - .5) * 2.4; F1, F2, ID, DX, DY = vor(P + (fb(1, 163, 3) - .5) * .8, Q + w * 1.2, .5, 165, PX, PY, .85, 1); G1, G2, GI, GX, GY = vor(P + (fb(2, 167, 3) - .5) * .5, Q + w * 2.0, 1, 169, PX, PY, .9, .5); e = F2 - F1; g = G2 - G1; bl = ss(.02, .16, e) * .55 + ss(.02, .12, g) * .3; cara = (DX * np.cos(ID * 21) + DY * np.sin(ID * 21)) * .7 + (GX * np.cos(GI * 33) + GY * np.sin(GI * 33)) * .35; H = bl * .5 + ID * .45 + GI * .18 + cara * .5 + fb(3, 171, 4) * .2 + fb(10, 173, 2) * .05; t = ID * .22 + GI * .2 + fb(2, 175, 4) * .5 + bl * .22 - .1; c = rampa(t, ['#111214', '#1a1c1e', '#262829', '#343534', '#454440', '#59564f', '#706b61']); m = ss(.52, .68, fb(1, 177, 4) + np.clip(-(np.roll(H, -6, 0) - H) * .5, 0, .2)); mv = rampa(fb(7, 179, 3) * .85 + .05, ['#0c130d', '#162014', '#222f1a', '#334224', '#485632']); return H * .9, mz(c, mv, (m * .8)[..., None]), .74 - m * -.12
def corteza():
    # la corteza: u da la vuelta a la rama y v sube por ella. Surcos hondos que suben, se trenzan y se juntan, placas largas entre surco y surco cruzadas por grietas, la fibra de la madera y un poco de liquen
    lar = lambda X_, k, f, s_: ruido(X_, Q * k, f, s_, PX, PY * k); X = P + (lar(P, .25, 1, 203) - .5) * 1.5 + (lar(P, .125, .5, 201) - .5) * 1.6
    e1 = ss(.03, .34, np.abs(lar(X, .125, 1.5, 205) * 2 - 1)); e2 = ss(.0, .30, np.abs(lar(X + 5.3, .25, 3, 207) * 2 - 1)); gr = ss(.0, .09, np.abs(ruido(X * .5, Q, 1, 209, PX * .5, PY) * 2 - 1)); fi = lar(X, .0625, 8, 215); g = fb(5, 211, 3); lom = e1 * (1 - .35 * (1 - e2)) * (1 - .30 * (1 - gr) * e1)
    H = lom * .62 + fi * .10 + g * .13; t = lom * .40 + (fi - .5) * .34 + g * .30 + (fb(.5, 219, 3) - .5) * .35 + .10; c = rampa(t, ['#0a0909', '#141110', '#201c18', '#2f2923', '#413930', '#564b40', '#6d6154']); m = ss(.64, .76, fb(1, 213, 4) + lom * .06 - .03); liq = rampa(fb(8, 217, 2) * .7 + .2, ['#262d24', '#394235', '#505a4a', '#69725c']); return H * .6, mz(c, liq, (m * .6)[..., None]), np.full((N, N), .88)
def paja():
    # el techo de paja: hileras que se montan, hebra por hebra, podrida y con musgo. v baja por el faldón
    H = fb(2, 221, 3) * .08; id_ = np.zeros((N, N)); pun = np.zeros((N, N)); filas = 32; fila = (Q / PY * filas); f = fila % 1; w = fb(1, 223, 3); f = (fila + (w - .5) * .7) % 1; h = ruido(P, Q * .06, 12, 225, PX, PY); h2 = ruido(P, Q * .12, 6, 227, PX, PY); H = H + f * .32 + h * .16 + h2 * .1; t = .14 + h * .42 + f * .34 + (h2 - .5) * .3 + (fb(1, 229, 4) - .5) * .5; c = rampa(t, ['#12100b', '#1e1a11', '#2e281a', '#423a25', '#574d32', '#6d6242', '#857a56']); m = ss(.56, .7, fb(1, 231, 4) + (1 - f) * .06); c = mz(c, rampa(h * .7 + .15, ['#10170f', '#1c2717', '#2d3a21', '#45522f']), (m * .85)[..., None]); return H, c, np.full((N, N), .92)
def tablas():
    # tablas viejas: v a lo largo de la tabla
    an = .45; k = np.floor(P / an); u = (P / an) % 1; idt = np.vectorize(lambda a: h1(int(a) % int(round(PX / an)), 5, 241))(np.arange(int(PX / an) + 2)); I = idt[np.clip(k.astype(int), 0, len(idt) - 1)]; lar = 9.0; jv = ((Q / lar + I * 7) % 1); junta = np.minimum(ss(0, .07, u), ss(1, .93, u)) * np.minimum(ss(0, .006, jv), ss(1, .994, jv)); veta = ruido(P, Q * .05, 14, 243, PX, PY) * .5 + ruido(P + I * 3, Q * .1, 7, 245, PX, PY) * .5; nudo = ss(.16, .05, vor(P, Q, 1, 247, PX, PY, .9, .5)[0]) * (vor(P, Q, 1, 247, PX, PY, .9, .5)[2] > .72); H = junta * .2 + veta * .05 + I * .05 - nudo * .03; t = I * .3 + veta * .5 + junta * .16 - .06 - nudo * .3 + (fb(2, 249, 3) - .5) * .3; c = rampa(t, ['#0d0b09', '#191512', '#28221c', '#3a3229', '#4e4438', '#63584a', '#7a6e5e']); return H, c, np.full((N, N), .84)
XX = P * 16; YY = Q * 8  # puntos de la cara
def hileras(alto, ancho, s, corre=.5, junta=1.6):
    fila = np.floor(YY / alto); nf = int(round(T / alto)); fi = (fila % nf).astype(int); des = np.array([h1(k, 1, s) for k in range(nf)])[fi]; nc = int(round(T / ancho)); x = XX / ancho + corre * (fi % 2) + des * .3; col = np.floor(x); ci = (col % nc).astype(int); tab = np.array([[h1(a, b, s + 1) for a in range(nc)] for b in range(nf)]); wj = (np.array([[h1(a, b, s + 2) for a in range(nc)] for b in range(nf)]) - .5) * .34; u = x - col; izq = wj[fi, ci] * .5; der = 1 + wj[fi, (ci + 1) % nc] * .5; dx = np.minimum(u - izq, der - u) * ancho; dy = np.minimum(YY - fila * alto, (fila + 1) * alto - YY); return np.minimum(dx, dy), dx, dy, tab[fi, ci], u, (YY - fila * alto) / alto
def sillar():
    w = (fb(1, 261, 3) - .5) * 2.2; D, dx, dy, I, u, v = hileras(19, 34.13, 263); d = D + w - .9; dentro = ss(.4, 2.6, d); roto = ss(.62, .74, fb(2, 265, 3) + (1 - ss(0, 5, D)) * .16); H = dentro * (.16 + I * .06) + fb(3, 267, 4) * .1 + fb(9, 269, 2) * .03 - roto * .07; t = I * .34 + fb(2, 271, 4) * .55 + dentro * .16 - .12 - roto * .1; c = rampa(t, ['#15161a', '#212327', '#303236', '#414244', '#535351', '#68665f', '#7e7a70']); mu = ss(.56, .7, fb(1, 273, 4) + (1 - dentro) * .1); c = mz(c, rampa(fb(8, 275, 2) * .8 + .1, ['#0f1711', '#1a2617', '#2a3a22', '#40522f']), (mu * .8)[..., None]); c = c * (.45 + .55 * dentro)[..., None]; return H, c, .82 - dentro * .1
def piedra():
    b = fb(1, 281, 5); po = ss(.36, .2, vor(P, Q, 4, 283, PX, PY, .9, 1)[0]) * (vor(P, Q, 4, 283, PX, PY, .9, 1)[2] > .7); gr = ss(.016, .004, np.abs(fb(1, 285, 4) - .5)); H = b * .16 + fb(6, 287, 3) * .06 - po * .05 - gr * .07; t = b * .7 + fb(5, 289, 3) * .35 - po * .2 - gr * .4; c = rampa(t, ['#17181a', '#25262a', '#35373a', '#474848', '#5b5a56', '#716e66', '#8a867b']); L = ss(.58, .7, fb(2, 291, 4)); c = mz(c, rampa(fb(9, 293, 2), ['#3b4536', '#5a6650', '#7d8769']), (L * .55)[..., None]); return H, c, np.full((N, N), .8)
def revoque():
    b = fb(1, 301, 5); cae = ss(.6, .63, fb(1, 303, 5)); D, dx, dy, I, u, v = hileras(9, 17.07, 305); bajo = rampa(I * .5 + fb(4, 307, 3) * .4, ['#16130f', '#262018', '#3a3126', '#4f4435']) * ss(0, 2, D)[..., None]; gr = ss(.014, .003, np.abs(fb(1.5 if False else 1, 309, 5) - .47)); chor = ruido(P * 1, Q * .06, 5, 311, PX, PY); t = .34 + b * .5 + (fb(7, 313, 2) - .5) * .16 - gr * .35 - ss(.55, .8, chor) * .22; c = rampa(t, ['#2a2620', '#3d372e', '#554d40', '#6e6554', '#877d69', '#a09681']); c = mz(c, bajo, cae[..., None]); H = .2 + b * .06 + fb(8, 315, 2) * .02 - gr * .05 - cae * (.14 - ss(0, 2, D) * .06); return H, c, np.full((N, N), .9)
def teja():
    w = (fb(2, 321, 3) - .5) * 1.6; D, dx, dy, I, u, v = hileras(11, 10.24, 323); falta = I > .955; borde = ss(0, 1.3, dx + w * .4); H = v * .22 + borde * .06 + I * .07 + fb(4, 325, 3) * .05; t = I * .42 + fb(3, 327, 4) * .42 + v * .2 - .04; c = rampa(t, ['#121318', '#1b1d24', '#282b33', '#383b43', '#4a4c52', '#5f5f60']) * (.4 + .6 * borde)[..., None]; c = c * (.55 + .45 * ss(0, .16, v))[..., None]; mu = ss(.56, .7, fb(1, 329, 4) + v * .05); c = mz(c, rampa(fb(8, 331, 2), ['#121a12', '#22301c', '#394a2a']), (mu * .75)[..., None]); c = np.where(falta[..., None], c * .25, c); H = np.where(falta, H - .15, H); return H, c, np.full((N, N), .62)
CAPAS = dict(sillar=sillar, piedra=piedra, revoque=revoque, teja=teja, corteza=corteza, paja=paja, tablas=tablas, pasto=pasto, turba=turba, tierra=tierra, musgo=musgo, lajas=lajas, empedrado=empedrado, grava=grava, roca=roca)
if __name__ == '__main__':
    cual = sys.argv[2].split(',') if len(sys.argv) > 2 else list(CAPAS); filas = []
    for k in cual:
        H, c, a = CAPAS[k](); A, B, n = sacar(k, H, c, a); L = np.array([-.72, .78, .18]); L /= np.linalg.norm(L); d = np.clip((n * L).sum(-1), 0, 1); f = np.array([.5, .55, -.6]); f /= np.linalg.norm(f); d2 = np.clip((n * f).sum(-1), 0, 1); ao = B[..., 3:] / 255.; al = (A[..., :3] / 255.) ** 2.2; im = al * (d[..., None] * np.array([1.5, 1.9, 2.4]) + d2[..., None] * np.array([2.2, 1.1, .4]) + ao * .35) * 1.5; filas.append((np.clip(im, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[:256])
    cc = 2; R = [np.hstack(filas[i:i + cc] + [np.zeros((256, T, 3), np.uint8)] * (cc - len(filas[i:i + cc]))) for i in range(0, len(filas), cc)]; Image.fromarray(np.vstack(R)).save('/tmp/w/acto3d/suelos.png'); print('ok')
