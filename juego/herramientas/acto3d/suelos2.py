#!/usr/bin/env python3
# suelos2.py: las pinturas de lo que hay bajo techo en el acto 1 (cuevas, mina, cripta, abadía, catacumbas y el Pozo). Mismo oficio que suelos.py: cada capa sale de una altura de verdad y se muestrea a un punto por punto.
#   python suelos2.py <salida> [capa,...]   y después  python empacar_suelos.py <salida> juego/acto1/suelos capa,...
import sys, numpy as np
from numba import njit
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, h1, fb, vor, ss, mz, rampa, ruido, sacar, hileras, XX, YY
X_ = (P + Q) / 2; Z_ = (Q - P) / 2   # el suelo en celdas del mundo (para losas y tablas derechas con las paredes)

@njit(cache=True)
def capsulas(n, s, l0, l1, r0, r1, H, id_, tipo, den, NN, base):
    """huesos tirados: cápsulas con sus dos cabezas, en el plano del piso; el de arriba tapa al de abajo"""
    dp = 32.0 / NN; dq = 64.0 / NN
    for k in range(n):
        p0 = h1(k, 1, s) * 32; q0 = h1(k, 2, s) * 64; i0 = int(p0 / dp) % NN; j0 = int(q0 / dq) % NN
        if h1(k, 3, s) > den[j0, i0]: continue
        an = h1(k, 4, s) * 6.2832; L = l0 + (l1 - l0) * h1(k, 5, s) ** 2; r = r0 + (r1 - r0) * h1(k, 6, s); ux = np.cos(an); uz = np.sin(an); R = L / 2 + r * 2.4; gp = int(R * 1.42 / dp) + 1; gq = int(R * 1.42 / dq) + 1; cur = (h1(k, 8, s) - .5) * .28
        for b in range(-gq, gq + 1):
            for a in range(-gp, gp + 1):
                dP = a * dp; dQ = b * dq; x = (dP + dQ) / 2; z = (dQ - dP) / 2; u = x * ux + z * uz; v = -x * uz + z * ux + cur * (u * u - L * L * .08); t = min(max(u, -L / 2), L / 2); f = abs(t) / (L / 2 + 1e-6); w = r * (.72 + .28 * f * f); d = ((u - t) ** 2 + v * v) ** .5; e = w - d
                for g in (-1, 1):
                    cx = g * L / 2; c1 = ((u - cx) ** 2 + (v - r * .62) ** 2) ** .5; c2 = ((u - cx) ** 2 + (v + r * .62) ** 2) ** .5; e = max(e, r * .95 - min(c1, c2))
                if e <= 0: continue
                J = (j0 + b) % NN; I = (i0 + a) % NN; h = base[J, I] + (2 * e * r - e * e) ** .5 * 1.1 + h1(k, 9, s) * .05
                if h > H[J, I]: H[J, I] = h; id_[J, I] = h1(k, 7, s); tipo[J, I] = 1

@njit(cache=True)
def hebras(n, s, l0, l1, H, A, den, NN, gr):
    """seda: hebras finísimas que se cruzan, más tupidas donde manda den"""
    dp = 32.0 / NN; dq = 64.0 / NN
    for k in range(n):
        p = h1(k, 1, s) * 32; q = h1(k, 2, s) * 64; d = den[int(q / dq) % NN, int(p / dp) % NN]
        if h1(k, 3, s) > d: continue
        an = h1(k, 4, s) * 6.2832; L = l0 + (l1 - l0) * h1(k, 5, s); cu = (h1(k, 6, s) - .5) * .9; m = int(L / (dp * .7)); al = .25 + .75 * h1(k, 7, s)
        for i in range(m):
            f = i / m; a = an + cu * f; x = np.cos(a) * L / m; z = np.sin(a) * L / m; p += x - z; q += x + z; I = int(p / dp) % NN; J = int(q / dq) % NN
            for g in range(gr):
                Y = (J + g) % NN; v = A[Y, I]; A[Y, I] = v + (1 - v) * al * .7; H[Y, I] += .004 * al

def pica(f, s, ang=.5, hondo=.05):
    """golpes de pico: rayas cortas en racimos, cada racimo con su inclinación"""
    F1, F2, ID, DX, DY = vor(P, Q, f, s, PX, PY, .9, 1); an = (ID - .5) * ang * 2 + .7; u = DX * np.cos(an) + DY * np.sin(an); v = -DX * np.sin(an) + DY * np.cos(an); r = np.abs(((v * 9 + ID * 7) % 1) - .5) * 2; return -ss(.55, .05, r) * ss(.62, .25, F1) * hondo * (.4 + ID)

def tierra_cueva():
    b = fb(.5, 401, 5); H = b * .3 + fb(3, 403, 3) * .07; F1, F2, ID, DX, DY = vor(P, Q, .5, 405, PX, PY, .9, 1); an = ID * 6.283; v = -DX * np.sin(an) + DY * np.cos(an); ro = ss(.75, .1, np.abs(((v * 5.5 + fb(1, 407, 2) * .6) % 1) - .5) * 2) * ss(.5, .14, F1) * ss(.84, .97, ID) * (.35 + .65 * fb(3, 406, 2)); H -= ro * .05   # (2 ene 2027: iba en más de la mitad de las celdas y se leía como el mismo sello por todo el piso)
    hu = ss(.5, .74, fb(.75, 408, 4)); H -= hu * .05; c = rampa(b * .5 + fb(5, 409, 3) * .36 + fb(14, 410, 2) * .12 - ro * .12 - hu * .16, ['#0f0c0b', '#191311', '#261c17', '#35281f', '#463528', '#594534', '#6c5641']); tot = 0
    for f, s, u, al in ((1, 411, .95, .16), (2, 413, .88, .09), (4.5, 415, .84, .045)):
        G1, G2, GI, GX, GY = vor(P, Q, f, s, PX, PY, .85, 1); rr = .2 + .2 * ((GI * 7) % 1); m = (GI > u) * ss(rr, rr * .8, G1 + (fb(6, s, 2) - .5) * .12); H = np.maximum(H, (b * .3 + al * np.sqrt(np.clip(1 - (G1 / rr) ** 2, 0, 1))) * m + H * (1 - m)); c = mz(c, rampa(((GI * 31) % 1) * .6 + .2 + fb(7, s + 1, 2) * .3, ['#1a1818', '#262322', '#34302d', '#443f3a', '#565049']), m[..., None]); tot = np.maximum(tot, m)
    return H, c, .62 - tot * .1 + b * .2
def hueso():
    b = fb(.5, 421, 4); base = b * .22 + fb(3, 423, 3) * .05; H = base.copy(); id_ = np.zeros((N, N)); ti = np.zeros((N, N)); den = np.clip(ss(.3, .6, fb(1, 425, 3)) * .8 + .25, 0, 1); capsulas(9000, 427, .25, .7, .045, .075, H, id_, ti, den, N, base); capsulas(1300, 429, .6, 1.35, .07, .115, H, id_, ti, den, N, base)
    G1, G2, GI, GX, GY = vor(P, Q, 1, 431, PX, PY, .9, 1); r = .26 + .06 * ((GI * 7) % 1); m = (GI > .8) * (G1 < r); cr = base + .1 + np.sqrt(np.clip(r * r - G1 * G1, 0, 1)) * .9; an = GI * 40; wx = (GX + GY) / 2; wz = (GY - GX) / 2; u = wx * np.cos(an) + wz * np.sin(an); v = -wx * np.sin(an) + wz * np.cos(an); ojo = np.minimum(np.hypot(u - .1, v - .055), np.hypot(u - .1, v + .055)) < .042; nar = np.hypot(u - .15, v) < .022; hh = np.where(ojo | nar, cr - .08, cr); m2 = m & (hh > H - .05); H = np.where(m2, hh, H); id_ = np.where(m2, .5 + GI * .4, id_); ti = np.where(m2, 1, ti)
    s = rampa(b * .6 + fb(5, 433, 3) * .35, ['#0f0d0b', '#1a1512', '#271f19', '#352b22', '#43372b']); k = np.clip((H - base) * 3.2, 0, 1); c = rampa(id_ * .5 + k * .42 + fb(6, 435, 2) * .16 - .04, ['#2b231a', '#463a2b', '#64553f', '#837255', '#a08e6d', '#b9a988']); c = np.where((m2 & (ojo | nar))[..., None], np.array([16, 13, 11.]), c); return H, np.where(ti[..., None] > 0, c, s), np.where(ti > 0, .72, .9)
def seda_rayas():   # la de antes del 2 de enero de 2027: hebras tiradas al azar, parecían rayones en un vidrio
    b = fb(.5, 441, 4); H = b * .3; A = np.zeros((N, N)); den = np.clip(ss(.4, .68, fb(1, 443, 4)), .05, 1); hebras(9000, 445, .8, 3.6, H, A, den, N, 1); hebras(700, 447, 2.0, 7.0, H, A, np.ones((N, N)), N, 2); F1, F2, ID, DX, DY = vor(P, Q, 1.5, 449, PX, PY, .9, 1); no = ss(.3, .1, F1) * (ID > .75); H += A * .07 + no * .07; A = np.clip(A + no * .6, 0, 1); s = rampa(b * .6 + fb(5, 451, 3) * .3, ['#0e0b0c', '#181314', '#241c1b', '#322824']); w = rampa(A * .8 + fb(3, 453, 3) * .3 - .08, ['#3c3838', '#59544f', '#78726a', '#979085', '#b4ad9f', '#c9c3b4']); return H, mz(s, w, np.clip(A * 1.15 - .08, 0, 1)[..., None]), .85 - A * .25
def _hilo(A, X, Z, v):
    """una hebra por sus puntos del mundo (x, z): un punto de ancho, con su canto blando, sin salirse de la baldosa (se repite)"""
    p_ = (X - Z) / PX * N; q_ = (X + Z) / PY * N; d = np.maximum(np.abs(np.diff(p_)), np.abs(np.diff(q_))); k = np.concatenate([[0], np.cumsum(np.maximum(d, 1e-4))]); t = np.arange(0, k[-1], .34); a = np.interp(t, k, p_); b = np.interp(t, k, q_); v = np.interp(t, k, v) if np.ndim(v) else np.full(len(t), v)
    for da, db in ((0, 0), (1, 0), (0, 1), (1, 1)):
        ia = np.floor(a).astype(int); ib = np.floor(b).astype(int); fa = a - ia; fb_ = b - ib; w = (fa if da else 1 - fa) * (fb_ if db else 1 - fb_); np.maximum.at(A, ((ib + db) % N, (ia + da) % N), v * np.minimum(1, w * 1.5))
def seda():
    """tela de verdad: cada una con su centro, sus radios tirantes, su espiral de travesaños que ceden, sus roturas y los vientos que la amarran al piso. Debajo, el velo viejo. En una de cada tres el centro es un embudo por donde ella baja"""
    R = np.random.default_rng(451); b = fb(.5, 441, 4); A = np.zeros((N, N)); velo = np.zeros((N, N)); pozo = np.zeros((N, N)); bul = np.zeros((N, N)); C = []
    for k in range(4000):
        x, z = R.uniform(0, 64), R.uniform(0, 64); p0, q0 = (x - z) % PX, (x + z) % PY; r = R.uniform(2.6, 4.7) if len(C) < 11 else R.uniform(1.3, 2.4)
        if all(np.hypot(min(abs(p0 - c[0]), PX - abs(p0 - c[0])), min(abs(q0 - c[1]), PY - abs(q0 - c[1]))) > (r + c[2]) * (.98 if len(C) < 11 else .8) for c in C): C.append((p0, q0, r))
        if len(C) >= 27: break
    for n_, (p0, q0, r) in enumerate(C):
        x0, z0 = (p0 + q0) / 2, (q0 - p0) / 2; n = int(R.integers(9, 15)); an = np.sort((np.arange(n) + R.uniform(-.28, .28, n)) / n * 2 * np.pi); L = r * R.uniform(.62, 1.12, n); cur = R.uniform(-.09, .09, n); T_ = np.linspace(0, 1, 24); emb = n_ % 3 == 0; r0 = .42 if emb else .1
        en = lambda i, t: (x0 + np.cos(an[i % n] + cur[i % n] * np.sin(np.pi * t)) * L[i % n] * t, z0 + np.sin(an[i % n] + cur[i % n] * np.sin(np.pi * t)) * L[i % n] * t)
        for i in range(n):
            e = R.uniform(1.05, 1.5); t = np.linspace(r0 / L[i], e, 30); x, z = en(i, t); _hilo(A, x, z, np.interp(t, [0, 1, 1.02, e], [1, .8, .62, .2]) * R.uniform(.72, 1))
        k = r0 + .1; rota = R.uniform(0, 1, n) < .2; paso = R.uniform(.15, .2)
        while k < r:
            for i in range(n):
                i2 = (i + 1) % n; f = k / L[i]; g = k * (1 + .05 * R.uniform(-1, 1)) / L[i2]
                if f > .97 or g > .97 or (rota[i] and k > r * .45) or R.uniform() < .05 + .12 * (k / r) ** 2: continue
                xa, za = en(i, f); xb, zb = en(i2, g); s_ = R.uniform(.07, .2); xm = (xa + xb) / 2 + (x0 - (xa + xb) / 2) * s_; zm = (za + zb) / 2 + (z0 - (za + zb) / 2) * s_; t = np.linspace(0, 1, 9); _hilo(A, (1 - t) ** 2 * xa + 2 * t * (1 - t) * xm + t * t * xb, (1 - t) ** 2 * za + 2 * t * (1 - t) * zm + t * t * zb, R.uniform(.46, .8))
            k += paso; paso *= 1.05
        dp = (P - p0 + PX / 2) % PX - PX / 2; dq = (Q - q0 + PY / 2) % PY - PY / 2; d = np.hypot(dp, dq) / np.sqrt(2); velo = np.maximum(velo, ss(r * 1.1, r * .12, d) * (.62 if emb else .46))
        if emb: pozo = np.maximum(pozo, ss(.46, .2, d)); velo = np.maximum(velo, ss(.85, .46, d) * .95)
        for _ in range(int(R.integers(0, 3))):   # lo que cayo en ella: un bulto envuelto
            w = R.uniform(0, 6.28); l = r * R.uniform(.35, .8); px_, qx_ = p0 + (np.cos(w) - np.sin(w)) * l, q0 + (np.cos(w) + np.sin(w)) * l; a_ = R.uniform(0, 3.1); dp = (P - px_ + PX / 2) % PX - PX / 2; dq = (Q - qx_ + PY / 2) % PY - PY / 2; X1 = (dp + dq) / 2; Z1 = (dq - dp) / 2; u = X1 * np.cos(a_) + Z1 * np.sin(a_); v_ = -X1 * np.sin(a_) + Z1 * np.cos(a_); bul = np.maximum(bul, np.sqrt(np.clip(1 - (u / R.uniform(.26, .44)) ** 2 - (v_ / .17) ** 2, 0, 1)))
    for _ in range(46):   # los vientos sueltos, que van de una a otra y ceden
        x, z, w, l = R.uniform(0, 64), R.uniform(0, 64), R.uniform(0, 6.28), R.uniform(2.5, 8); t = np.linspace(0, 1, 40); c_ = R.uniform(-.14, .14) * l; _hilo(A, x + np.cos(w) * l * t - np.sin(w) * c_ * np.sin(np.pi * t), z + np.sin(w) * l * t + np.cos(w) * c_ * np.sin(np.pi * t), R.uniform(.25, .6) * np.sin(np.pi * (.08 + .84 * t)) ** .5)
    fi = ruido(P, Q * .35, 9, 455, PX, PY * .35) * .5 + fb(6, 457, 3) * .5; ve = np.clip(velo * (.25 + 1.15 * fi) + (ss(.52, .78, fb(1, 443, 4)) * .34) * (.3 + fi), 0, .92) * (1 - pozo); ma = np.clip(np.maximum(A, bul * 1.0), 0, 1) * (1 - pozo * .9); H = b * .3 + ve * .05 + A * .05 + bul * .2 - pozo * .34
    s = rampa(b * .6 + fb(5, 451, 3) * .3, ['#0e0b0c', '#181314', '#241c1b', '#322824']) * (1 - pozo * .82)[..., None]; w = rampa(ma * .7 + fb(3, 453, 3) * .24, ['#4a4644', '#68625d', '#857e75', '#a19a8e', '#bab3a5', '#cdc7b8']); c = mz(s, rampa(ve * .8 + fi * .2, ['#1e1a1b', '#2f2a2a', '#45403e', '#5d5753', '#767069']), np.clip(ve * 1.1, 0, .86)[..., None]); c = mz(c, w, np.clip(ma * 1.1 - .05, 0, 1)[..., None]); return H, c, .86 - ma * .3 - ve * .12
def roca_cueva():
    w = (fb(.5, 461, 4) - .5) * 2.2; F1, F2, ID, DX, DY = vor(P + (fb(1, 463, 3) - .5) * .9, Q + w, .5, 465, PX, PY, .85, 1); G1, G2, GI, GX, GY = vor(P + (fb(2, 467, 3) - .5) * .6, Q + w * 1.4, 1, 469, PX, PY, .9, 1); e = F2 - F1; g = G2 - G1; bl = ss(.02, .2, e) * .6 + ss(.02, .16, g) * .25; hoy = np.sqrt(np.clip(1 - (G1 / .5) ** 2, 0, 1)) * (GI > .5); cara = (DX * np.cos(ID * 21) + DY * np.sin(ID * 21)) * .8 + (GX * np.cos(GI * 33) + GY * np.sin(GI * 33)) * .3; cor = ruido(P * 1, Q * .06, 3, 471, PX, PY); H = bl * .5 + ID * .4 + cara * .5 - hoy * .17 + fb(3, 473, 4) * .2 + fb(10, 475, 2) * .05 + cor * .08; t = ID * .2 + fb(2, 477, 4) * .5 + bl * .26 - .14 - hoy * .1 + (cor - .5) * .14; c = rampa(t, ['#0d0d0f', '#161617', '#222120', '#312e2b', '#433e38', '#574f46', '#6d6356']); mo = ss(.6, .85, cor) * ss(.45, .7, fb(.5, 479, 3)); return H, c * (1 - .38 * mo)[..., None], .78 - mo * .42
def tierra_mina():
    b = fb(.5, 481, 5); H = b * .2 + fb(3, 483, 3) * .06 + fb(8, 485, 2) * .03; ca = ss(.55, .72, fb(1, 487, 4)); c = rampa(b * .5 + fb(5, 489, 3) * .46, ['#141210', '#1f1b18', '#2d2721', '#3d342b', '#4e4337', '#625546']); c = mz(c, rampa(fb(6, 491, 3), ['#0b0b0c', '#141415', '#1f1f20', '#2b2a2a']), (ca * .75)[..., None]); tot = 0
    for f, s, u, al in ((1.5, 493, .93, .12), (3, 495, .82, .07), (6, 497, .8, .035)):
        G1, G2, GI, GX, GY = vor(P, Q, f, s, PX, PY, .9, 1); rr = .24 + .2 * ((GI * 7) % 1); m = (GI > u) * ss(rr, rr * .82, G1 + (fb(6, s, 2) - .5) * .16); H = np.maximum(H, (b * .2 + al * (np.sqrt(np.clip(1 - (G1 / rr) ** 2, 0, 1)) + (GX * np.cos(GI * 40) + GY * np.sin(GI * 40)) * .8)) * m + H * (1 - m)); c = mz(c, rampa(((GI * 31) % 1) * .7 + .1 + fb(7, s + 1, 2) * .3, ['#1c1b1a', '#2c2a27', '#3f3b36', '#554f47', '#6c6458']), m[..., None]); tot = np.maximum(tot, m)
    return H, c, .84 - tot * .14 - ca * .2
def roca_mina():
    w = (fb(.5, 501, 4) - .5) * 1.6; F1, F2, ID, DX, DY = vor(P + (fb(1, 503, 3) - .5) * .6, Q + w, .5, 505, PX, PY, .8, 1.5); G1, G2, GI, GX, GY = vor(P + (fb(2, 507, 3) - .5) * .4, Q + w, 1.5, 509, PX, PY, .85, 1); e = F2 - F1; g = G2 - G1; bl = ss(.015, .1, e) * .5 + ss(.015, .1, g) * .3; cara = (DX * np.cos(ID * 21) + DY * np.sin(ID * 21)) * 1.0 + (GX * np.cos(GI * 33) + GY * np.sin(GI * 33)) * .55; pk = pica(1, 511, .5, .16) + pica(2, 513, .6, .1); H = bl * .42 + ID * .55 + GI * .2 + cara * .6 + pk + fb(4, 515, 3) * .12; t = ID * .26 + GI * .2 + fb(2, 517, 4) * .4 + bl * .2 - .12 + pk * 1.5; c = rampa(t, ['#12100e', '#1e1a17', '#2d2721', '#3e362d', '#52473b', '#685b4b', '#7f705c']); ve = ss(.03, .008, np.abs(fb(.5, 519, 4) - .52)) * ss(.5, .62, fb(1, 521, 3)); c = mz(c, rampa(fb(8, 523, 2), ['#4a2c18', '#7a4a22', '#a86d30', '#c99448']), (ve * .8)[..., None]); return H, c, .84 - ve * .4
def tablones():
    an = 1.0; k = np.floor(Z_ / an); v = (Z_ / an) % 1; ki = (k % 16).astype(int); idt = np.array([h1(a, 5, 531) for a in range(16)]); I = idt[ki]; lar = 8.0; u = (X_ / lar + I * 3) % 1; kk = np.floor(X_ / lar + I * 3); I2 = np.vectorize(lambda a, b: h1(int(a) % 4, int(b), 533))(kk[::1, ::1] if False else kk, ki) if N < 200 else ((I * 97 + (kk % 4) * .37) % 1); ju = np.minimum(ss(0, .06, v), ss(1, .94, v)) * np.minimum(ss(0, .008, u), ss(1, .992, u)); ve = ruido(P + Q * 0, Q, .5, 535, PX, PY) * 0 + np.sin((Z_ * 19 + fb(1, 537, 3) * 7 + np.sin(X_ * .7 + I * 40) * .8)) * .5 + .5; nu = ss(.1, .03, np.hypot((u - .02) * lar, (v - .5) * an * .6)) + ss(.1, .03, np.hypot((u - .98) * lar, (v - .5) * an * .6)); fal = (I2 > .9) * ss(.4, .6, fb(1, 539, 3)); H = ju * .16 + ve * .025 + I2 * .06 - fal * .3; t = I2 * .34 + ve * .24 + ju * .2 + (fb(2, 541, 3) - .5) * .4 - .06 - nu * .3; c = rampa(t, ['#0d0b09', '#1a1511', '#2a221a', '#3c3126', '#504234', '#655544', '#7a6955']); return H, np.where((fal > .4)[..., None], c * .22, c), .86 - ju * .06
def _losa(ax, az, s, junta=.05, tras=.5):
    """losas derechas con las paredes, trabadas por hiladas"""
    kz = np.floor(Z_ / az); nz = int(round(32 / az)); iz = (kz % nz).astype(int); x = X_ / ax + (iz % 2) * tras; kx = np.floor(x); nx = int(round(32 / ax)); ix = (kx % nx).astype(int); tab = np.array([[h1(a, b, s) for a in range(nx)] for b in range(nz)]); I = tab[iz, ix]; u = (x - kx) * ax; v = Z_ - kz * az; w = (fb(1.5, s + 3, 3) - .5) * .12; d = np.minimum(np.minimum(u, ax - u), np.minimum(v, az - v)) + w * .6; return I, u, v, d, ss(junta * .4, junta * 1.8, d)
def damero():
    s = 2.0; kx = np.floor(X_ / s); kz = np.floor(Z_ / s); par = ((kx + kz) % 2) > .5; ix = (kx % 16).astype(int); iz = (kz % 16).astype(int); tab = np.array([[h1(a, b, 551) for a in range(16)] for b in range(16)]); I = tab[iz, ix]; u = X_ - kx * s; v = Z_ - kz * s; w = (fb(1.5, 553, 3) - .5) * .06; d = np.minimum(np.minimum(u, s - u), np.minimum(v, s - v)) + w; ju = ss(.015, .06, d); rot = np.abs(fb(1, 555, 4) - .5); gr = ss(.016, .004, rot) * (((I * 29) % 1) > .42); ba = np.abs(fb(2, 557, 4) - .5); ve = ss(.05, .0, ba); inc = ((u - 1) * np.cos(I * 17) + (v - 1) * np.sin(I * 17)) * .05 * ((I * 13) % 1); falta = (((I * 71) % 1) > .93) * ss(.0, .1, d); H = ju * .1 + inc + I * .03 - gr * .05 + fb(5, 559, 3) * .025 - falta * .12; cl = rampa(I * .3 + fb(2, 561, 4) * .5 + .14 - ve * .2, ['#3d3a35', '#57534b', '#726d62', '#8c8678', '#a49d8d', '#b8b1a0']); os = rampa(I * .3 + fb(2, 563, 4) * .5 + ve * .5 - .05, ['#0e0f12', '#16171b', '#202227', '#2d2f34', '#3f4146', '#5a5b5e']); c = np.where(par[..., None], cl, os); pol = ss(.44, .72, fb(.5, 565, 5)); c = mz(c, rampa(fb(4, 567, 3), ['#1b1814', '#2a251f', '#3a342b', '#4a4338']), (pol * .62)[..., None]); c = c * (.4 + .6 * ju)[..., None] * (1 - gr * .55)[..., None]; c = np.where((falta > .5)[..., None], rampa(fb(5, 569, 3), ['#14110e', '#221d18', '#322b23']), c); return H, c, .34 + pol * .4 + (1 - ju) * .2 + falta * .3
def alfombra():
    tr = np.sin(X_ * 22) * np.sin(Z_ * 22); b = fb(1, 581, 5); u = ((X_ % 4) - 2) / 2; v = ((Z_ % 4) - 2) / 2; r = np.abs(u) + np.abs(v); mot = ss(.08, .03, np.abs(r - .72)) + ss(.26, .2, np.hypot(u, v)) * ss(.1, .16, np.hypot(u, v)) + ss(.05, .02, np.minimum(np.abs(u), np.abs(v))) * (r < .55); des = ss(.52, .68, b + fb(4, 583, 2) * .12); H = tr * .02 + fb(.5, 585, 3) * .1 + (1 - des) * .05; t = .3 + b * .4 + tr * .12; c = rampa(t, ['#1c0708', '#320c0e', '#4c1214', '#69201d', '#833029']); c = mz(c, rampa(t, ['#3a2a14', '#5e4522', '#866635', '#a9874c']), (np.clip(mot, 0, 1) * .42)[..., None]); mu = rampa(fb(5, 587, 3), ['#171311', '#251f1a', '#342c25']); return H, mz(c, mu, (des * .82)[..., None]), np.full((N, N), .95)
def losa_cripta():
    I, u, v, d, ju = _losa(4.0, 2.0, 601); rot = np.abs(fb(1, 603, 4) - .5); gr = ss(.014, .003, rot) * (((I * 29) % 1) > .5); inc = ((u - 2) * np.cos(I * 17) * .5 + (v - 1) * np.sin(I * 17)) * .07 * ((I * 13) % 1); H = ju * .14 + inc + I * .05 - gr * .06 + fb(5, 605, 3) * .04 + (1 - ju) * fb(5, 607, 2) * .04; hum = ss(.5, .72, fb(.5, 609, 4)); c = rampa(I * .34 + fb(2.5, 611, 4) * .5 + .02 + ju * .1, ['#14161a', '#1f2227', '#2c3035', '#3b3f44', '#4c5053', '#5f6262', '#737470']); c = c * (.42 + .58 * ju)[..., None] * (1 - gr * .5)[..., None] * (1 - hum * .3)[..., None]; mu = ss(.55, .7, fb(1, 613, 4) + (1 - ju) * .16) * .5; c = mz(c, rampa(fb(7, 615, 2), ['#121a14', '#1f2b1e', '#304029']), mu[..., None]); return H, c, .6 - hum * .32
def losa_tumba():
    I, u, v, d, ju = _losa(5.3333, 2.6667, 621, .05, .5); a = 5.3333; b = 2.6667; mr = ss(.2, .26, d) * ss(.36, .3, d); U = u - a / 2; V = v - b / 2; cruz = (((np.abs(V) < .1) & (U > -1.9) & (U < 1.0)) | ((np.abs(U + 1.0) < .1) & (np.abs(V) < .62))) * 1.; letra = ss(.2, .8, ruido(P, Q, 9, 623, PX, PY)) * (np.abs(((V * 3.2) % 1) - .5) < .26) * (U > .1) * (U < 2.0) * (np.abs(V) < .78); ras = ss(.35, .7, fb(2, 625, 3)); letra = letra * (1 - ras * .7); H = ju * .16 + mr * .05 - cruz * .06 - letra * .045 + fb(5, 627, 3) * .03 + I * .06 - ras * (np.abs(U - 1.05) < .95) * (np.abs(V) < .8) * .03; c = rampa(I * .32 + fb(2.5, 629, 4) * .46 + .1 + mr * .08 - cruz * .24 - letra * .2, ['#17181b', '#232529', '#32353a', '#43464a', '#56585a', '#6b6c69', '#807f78']); c = c * (.4 + .6 * ju)[..., None]; mu = ss(.56, .7, fb(1, 631, 4) + (1 - ju) * .2 + cruz * .08) * .55; return H, mz(c, rampa(fb(7, 633, 2), ['#121a14', '#22301f', '#36482d']), mu[..., None]), .7 - ss(.5, .72, fb(.5, 635, 4)) * .25
def _cara(f, s, *a): return ruido(XX / 16, YY / 16, f, s, 32.0, 32.0)
def toba():
    w = (fb(1, 641, 3) - .5) * 5; k = np.abs((((YY + w + fb(3, 643, 2) * 3) / 5.2) % 1) - .5) * 2; di = np.abs((((XX * .5 + YY + w * 1.5) / 4.1) % 1) - .5) * 2; m = ss(.4, .6, fb(1, 645, 3)); ra = mz(k, di, m); b = fb(1, 647, 5); po = vor(P, Q, 3, 649, PX, PY, .9, .5); hoy = ss(.34, .14, po[0]) * (po[2] > .74); H = b * .22 + ra * .07 - hoy * .1 + fb(6, 651, 3) * .05; D, dx, dy, I, u, v = hileras(32, 64, 653, .5); ju = ss(.2, 1.8, D + w * .3); H += ju * .06 + I * .05; t = b * .62 + ra * .14 + I * .12 - hoy * .3 - .06 + ju * .06; c = rampa(t, ['#1a1510', '#2a2219', '#3d3225', '#524533', '#695a43', '#817055', '#988768']); hu = ss(.55, .8, ruido(P, Q * .08, 2, 655, PX, PY)) * .45; return H, c * (1 - hu)[..., None] * (.62 + .38 * ju)[..., None], np.full((N, N), .93)
def toba_piso():
    b = fb(.5, 661, 5); H = b * .22 + fb(3, 663, 4) * .08; I, u, v, d, ju = _losa(8.0, 4.0, 665, .06, .5); H += ju * .05 * ss(.4, .6, fb(.5, 667, 3)); po = ss(.4, .7, fb(1, 669, 4)); t = b * .5 + fb(4, 671, 3) * .4 + .02; c = rampa(t, ['#1c1610', '#2c2319', '#3e3224', '#524331', '#675540', '#7d6a51']); c = mz(c, rampa(fb(6, 673, 3), ['#2e261d', '#463b2d', '#5f523f', '#786a53']), (po * .5)[..., None]); G1, G2, GI, _, _ = vor(P, Q, 5, 675, PX, PY, .9, 1); m = (GI > .86) * ss(.34, .24, G1); H += m * .04; c = mz(c, rampa(GI * 4 - 3.2, ['#4a4032', '#6b5e4a', '#8c7d64']), m[..., None]); return H, c, np.full((N, N), .94)
def osario():
    # calaveras y cabezas de fémur apiladas por hiladas: lo que tapa las paredes de los osarios
    H = np.zeros((N, N)); c = np.zeros((N, N, 3)) + np.array([13, 10, 8.]); asp = np.full((N, N), .85); filas = []; y = 0
    for k, al in enumerate([12, 6, 6, 12, 12, 6, 6, 6, 12, 12, 6, 6, 12, 12, 12, 6, 6, 6, 12, 12, 6, 6, 12, 12, 6, 6, 12, 12, 6, 6, 12, 12, 6, 6, 12, 12, 6, 6, 12, 12, 6, 6, 12, 12, 6, 6, 12, 12, 6, 6, 12, 12, 6, 6, 12, 12]):
        if y + al > 512: break
        filas.append((y, al)); y += al
    if y < 512: filas.append((y, 512 - y))
    for k, (y0, al) in enumerate(filas):
        cr = al >= 10; an = 11.6364 if cr else 5.68889; n = int(round(512 / an)); x = (XX / an + (k % 2) * .5) % n; a = np.floor(x).astype(int) % n; tb = np.array([h1(b, k, 681) for b in range(n)]); tc = np.array([h1(b, k, 683) for b in range(n)]); I = tb[a]; J = tc[a]; u = (x - np.floor(x) - .5) * an + (I - .5) * 1.6; v = YY - y0 - al / 2 + (J - .5) * 1.4; en = (YY >= y0 - 1.5) & (YY < y0 + al + 1.5)
        if cr:
            g = (J - .5) * .5; U = u * np.cos(g) + v * np.sin(g); V = -u * np.sin(g) + v * np.cos(g); r = np.maximum(np.hypot(U / 5.4, (V + 1.4) / 5.0), 0); bo = 1 - r; qu = np.minimum(3.1 - np.abs(U), 3.2 - np.abs(V - 3.6)) / 3.2; e = np.maximum(bo, qu); m = en & (e > 0); h = .34 * np.sqrt(np.clip(1 - (1 - np.clip(e, 0, 1)) ** 2, 0, 1)) + I * .12; oj = np.minimum(np.hypot((U - 2.1) / 1.55, (V - .5) / 1.6), np.hypot((U + 2.1) / 1.55, (V - .5) / 1.6)) < 1; na = (np.abs(U) < .75 * np.clip((V - 1.4) / 1.8, 0, 1)) & (V < 3.4) & (V > 1.4); di = (V > 4.6) & (np.abs(((U * .9) % 1) - .5) > .34) & (np.abs(U) < 2.8); hu = oj | na; t = I * .4 + np.clip(e, 0, 1) * .42 + fb(3, 685 + k, 2) * .22 - .06; q = rampa(t, ['#2a2118', '#46392a', '#66563f', '#877558', '#a59273', '#bfae8f'])
            q = np.where(hu[..., None], np.array([13, 10, 9.]), q); q = np.where((di & ~hu)[..., None], q * .5, q); h = np.where(hu, h - .2, h)
        else:
            d1 = np.hypot((u - 1.15) / 1.9, v / 2.2); d2 = np.hypot((u + 1.15) / 1.9, v / 2.2); e = 1 - np.minimum(d1, d2); m = en & (e > 0); h = .24 * np.sqrt(np.clip(1 - (1 - np.clip(e, 0, 1)) ** 2, 0, 1)) + I * .16; t = I * .42 + np.clip(e, 0, 1) * .4 + fb(4, 687, 2) * .2 - .06; q = rampa(t, ['#2a2118', '#443728', '#62523c', '#807053', '#9b8a6b'])
        g = m & (h > H); H = np.where(g, h, H); c = np.where(g[..., None], q, c); asp = np.where(g, .74, asp)
    te = ss(.62, .8, fb(1, 689, 4)); c = mz(c, rampa(fb(5, 691, 3), ['#1c1611', '#2b231a', '#3b3024']), (te * .55)[..., None]); return H, c, asp
def sillar_abadia():
    w = (fb(1, 701, 3) - .5) * 1.4; D, dx, dy, I, u, v = hileras(23.2727, 46.5455, 703); d = D + w - .5; de = ss(.2, 1.7, d); ro = ss(.66, .76, fb(1.5, 705, 4) + (1 - ss(0, 5, D)) * .12); la = np.abs((((XX * .35 + YY * (1 if True else 0) + I * 40) / 2.6) % 1) - .5) * 2; H = de * (.13 + I * .05) + fb(3, 707, 4) * .06 + la * .012 - ro * .07; t = I * .28 + fb(1.5, 709, 4) * .5 + de * .14 - .02 - ro * .12 + la * .03; c = rampa(t, ['#1e1d1c', '#302e2b', '#454139', '#5b564c', '#726c5f', '#898272', '#9f9785']); ho = ss(.5, .85, ruido(P, Q * .05, 3, 711, PX, PY)) * ss(.42, .66, fb(.5, 713, 3)); c = c * (1 - ho * .55)[..., None] * (.5 + .5 * de)[..., None]; mu = ss(.64, .76, fb(1, 715, 4) + (1 - de) * .08) * .5; return H, mz(c, rampa(fb(8, 717, 2), ['#121811', '#1f2a1a', '#334026']), mu[..., None]), .84 - ho * .1
def ceniza():
    b = fb(.5, 721, 5); H = b * .34 + fb(4, 723, 3) * .06; c = rampa(b * .5 + fb(6, 725, 3) * .5, ['#141212', '#201d1c', '#302c2a', '#45403c', '#5e5852', '#78716a']); G1, G2, GI, GX, GY = vor(P, Q, 2.5, 727, PX, PY, .9, 1); e = G2 - G1; car = (GI > .72) * ss(.4, .3, G1); H += car * .07; cu = ss(.0, .05, np.abs(((GX * 9 + GI * 5) % 1) - .5) * ss(.1, .3, e)); c = mz(c, rampa(cu * .5 + fb(8, 729, 2) * .4, ['#070606', '#0f0d0d', '#1a1716', '#282321']), car[..., None]); bl = ss(.62, .78, fb(1.5, 731, 4)); c = mz(c, rampa(fb(7, 733, 2) * .6 + .3, ['#6a635c', '#8a837a', '#a8a197']), (bl * .5 * (1 - car))[..., None]); return H, c, np.full((N, N), .96)
def losa_quemada():
    H, c, a = losa_cripta(); g = np.abs(fb(1.5, 741, 4) - .5); gr = ss(.02, .004, g); q = ss(.38, .66, fb(.5, 743, 5)); l = (c * np.array([.3, .59, .11])).sum(-1, keepdims=True); c = mz(c * np.array([1.1, .98, .88]), l * np.array([.55, .46, .42]), (q * .85)[..., None]); return H - gr * .09, c * (1 - gr * .75)[..., None], .82 + q * .12
@njit(cache=True)
def hojas(n, s, l0, l1, H, id_, ve, den, NN, base):
    """hojas muertas: cada una con su nervio, sus lóbulos y la punta doblada; la de arriba tapa a la de abajo"""
    dp = 32.0 / NN; dq = 64.0 / NN
    for k in range(n):
        p0 = h1(k, 1, s) * 32; q0 = h1(k, 2, s) * 64; i0 = int(p0 / dp) % NN; j0 = int(q0 / dq) % NN
        if h1(k, 3, s) > den[j0, i0]: continue
        an = h1(k, 4, s) * 6.2832; L = l0 + (l1 - l0) * h1(k, 5, s); W = L * (.26 + .16 * h1(k, 6, s)); ux = np.cos(an); uz = np.sin(an); R = L * .62; gp = int(R * 1.42 / dp) + 1; gq = int(R * 1.42 / dq) + 1; tu = (h1(k, 8, s) - .5) * .5; tv = (h1(k, 9, s) - .5) * .7; do = h1(k, 10, s) * .5; fa = h1(k, 11, s) * 6.28; hb = base[j0, i0] + .02 + h1(k, 12, s) * .07
        for b in range(-gq, gq + 1):
            for a in range(-gp, gp + 1):
                dP = a * dp; dQ = b * dq; x = (dP + dQ) / 2; z = (dQ - dP) / 2; u = (x * ux + z * uz) / (L / 2); v = -x * uz + z * ux
                if u < -1 or u > 1: continue
                w = W * (max(0., 1 - u * u) ** .7) * (1 - .3 * u) * (1 + .22 * np.sin(u * 9 + fa)); d = abs(v)
                if d > w: continue
                J = (j0 + b) % NN; I = (i0 + a) % NN; h = hb + u * L * .5 * tu + v * tv + do * v * v / max(W, .01) + .03 * max(0., u - .5)
                if h > H[J, I]: H[J, I] = h; id_[J, I] = h1(k, 7, s); ve[J, I] = max(0., 1 - d / .016) if u < .8 else 0.
def hojarasca():
    # el piso del bosque: hojas de muchos otoños sobre tierra negra, amontonadas donde las junta el agua, con ramitas y algún hueco de barro
    b = fb(.5, 751, 5); base = b * .34 + fb(3, 753, 3) * .05; H = base.copy(); id_ = np.zeros((N, N)) - 1; ve = np.zeros((N, N)); den = np.clip(ss(.3, .56, fb(.5, 755, 4)) * .9 + .16, 0, 1); hojas(20000, 757, .4, .62, H, id_, ve, den, N, base); hojas(8000, 759, .52, .84, H, id_, ve, den, N, base)
    r2 = np.zeros((N, N)); t2 = np.zeros((N, N)); capsulas(1100, 761, .7, 2.3, .024, .045, H, r2, t2, np.ones((N, N)) * .8, N, base)
    s = rampa(b * .6 + fb(5, 763, 3) * .4 - .04, ['#0c0a09', '#15110d', '#1f1913', '#2a231a', '#373024']); al = np.clip((H - base) * 3.0, 0, 1); f = fb(.5, 765, 4); t = np.clip(((id_ * 7.3) % 1) * .3 + al * .3 + (f - .5) * .55 + .16, 0, 1)
    pa = rampa(t, ['#17120e', '#251c15', '#36291e', '#493829', '#5e4a35', '#756045', '#8c7759']); gr = rampa(t, ['#141311', '#201e1b', '#2e2b26', '#3f3b34', '#534e44', '#696456']); ro = rampa(t, ['#160e0b', '#261713', '#38221a', '#4c2f22', '#5f3d2c', '#73503a']); q = (id_ * 31.7) % 1
    c = np.where((q < .3)[..., None], gr, np.where((q > .88)[..., None], ro, pa)); c = c * (1 - ve * .34)[..., None]; pu = ss(.52, .34, fb(.5, 767, 5)); c = c * (1 - pu * .45)[..., None]; c = np.where((id_ >= 0)[..., None], c, s); ra = rampa(r2 * .5 + al * .4, ['#15110e', '#28211a', '#3e3529', '#564b3b', '#6b5f4d']); c = np.where((t2 > 0)[..., None], ra, c)
    c = c * np.array([.88, 1.0, .98]); # (sin tirar a rojo: la vara de la arcanista ya lo pone)
    return H, c, np.where(id_ >= 0, .6 - pu * .14, .72)
def musgo_sombra():
    # el musgo de lo que nunca ve el sol: cojines apretados, verde negro, con hojas caídas encima
    F1, F2, ID, DX, DY = vor(P, Q, 1.5, 771, PX, PY, .9, 1); G1, G2, GI, _, _ = vor(P, Q, 5, 773, PX, PY, .9, 1); b = fb(.5, 775, 4); al = np.sqrt(np.clip(1 - (F1 / .72) ** 2, 0, 1)); base = al * .26 * (.45 + ID * .75) + .05 * np.sqrt(np.clip(1 - (G1 / .6) ** 2, 0, 1)) + b * .12
    t = al * .42 + GI * .2 + fb(9, 777, 2) * .28 + (b - .5) * .5 - .02; c = mz(rampa(t, ['#0a100c', '#0f1811', '#162216', '#202e1c', '#2d3d25', '#3f502f', '#56663f']), rampa(t, ['#0f100b', '#181a11', '#242618', '#333422', '#46462e', '#5b5a3d']), ss(.44, .66, fb(.5, 779, 4))[..., None])
    H = base.copy(); id_ = np.zeros((N, N)) - 1; ve = np.zeros((N, N)); hojas(2600, 781, .4, .7, H, id_, ve, np.clip(ss(.4, .7, fb(1, 783, 3)), .1, 1), N, base); q = rampa(((id_ * 7.3) % 1) * .6 + .2, ['#1f1812', '#33281d', '#4a3a29', '#645039', '#7d684c']) * (1 - ve * .34)[..., None]; c = np.where((id_ >= 0)[..., None], q, c); return H, c, np.where(id_ >= 0, .62, .9)
CAPAS2 = dict(tierra_cueva=tierra_cueva, hueso=hueso, seda=seda, roca_cueva=roca_cueva, tierra_mina=tierra_mina, roca_mina=roca_mina, tablones=tablones, damero=damero, alfombra=alfombra, losa_cripta=losa_cripta, losa_tumba=losa_tumba, toba=toba, toba_piso=toba_piso, osario=osario, sillar_abadia=sillar_abadia, ceniza=ceniza, losa_quemada=losa_quemada, hojarasca=hojarasca, musgo_sombra=musgo_sombra)
if __name__ == '__main__':
    for k in (sys.argv[2].split(',') if len(sys.argv) > 2 else CAPAS2): H, c, a = CAPAS2[k](); sacar(k, H, c, a)
