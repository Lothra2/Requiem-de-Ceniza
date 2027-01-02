#!/usr/bin/env python3
# suelos_hrimgard.py: las pinturas del norte (acto 4). Mismo oficio que suelos.py: cada capa sale de una altura de verdad (las lajas de pizarra, los panes de turba, los bloques que cortan del lago).
#   python suelos_hrimgard.py <salida> [capa,...]   y después  python empacar_suelos.py <salida> juego/acto1/suelos capa,...
import sys, numpy as np
from suelos import *
from suelos import P, Q, PX, PY, N, T, SS, h1, fb, vor, ss, mz, rampa, ruido, sacar, hileras, losas, XX, YY
TAU = 2 * np.pi; X_ = (P + Q) / 2; Z_ = (Q - P) / 2
hx = lambda s: ['#' + q for q in s.split()]
PIZARRA = hx('0b0d11 14171d 1e232a 2a3038 39414a 4b545d 626c74'); NIEVE = hx('8fa3bd a9bbd0 c2d0e0 d6e0eb e6edf4 f4f8fb'); TURBA = hx('120d09 1e1610 2e2218 413224 574532 6f5a42'); PAJA = hx('4a3c22 6b5730 8f7742 b39a5c cdb77c')
def grano(s, k=.1): return (ruido(P, Q, 24, s, PX, PY) - .5) * k + (ruido(P, Q, 12, s + 1, PX, PY) - .5) * k * .8
def escarcha(H, c, a, s, cuanto=.5, hondo=True):
    """la nieve que se metió: llena lo hondo, se junta a manchas y deja afuera los cantos"""
    h = np.clip((H - np.percentile(H, 3)) / (np.percentile(H, 97) - np.percentile(H, 3) + 1e-6), 0, 1); m = ss(.5, .6, fb(1.5, s, 4) * .7 + (1 - h if hondo else h) * .42 + cuanto - .62); t = .5 + (fb(3, s + 3, 3) - .5) * .5 + grano(s + 5, .12); return mz(H, np.percentile(H, 62) + fb(2, s + 7, 3) * .03, m), mz(c, rampa(t, NIEVE), m[..., None]), mz(a, .9, m)
def nieve():
    # el polvo: casi lo pinta entera nieve_glsl.ts; de acá salen el grano y el relieve con que se muerde con lo de al lado
    b = fb(.5, 2001, 4); H = b * .2 + fb(2, 2003, 3) * .05 + grano(2005, .012); return H, rampa(.62 + (b - .5) * .5 + grano(2007, .1), NIEVE), np.full((N, N), .9)
def nieve_sucia():
    # por donde pasa la gente: apretada, gris, con barro en el medio, paja de los trineos, pasos viejos vueltos a helar y algún charquito de hielo
    b = fb(.5, 2021, 5); H = b * .16; F1, F2, ID, DX, DY = vor(P, Q, .75, 2023, PX, PY, .95, 1); an = ID * TAU; u = (DX * np.cos(an) + DY * np.sin(an)) / .55; v = (-DX * np.sin(an) + DY * np.cos(an)) / .55
    for l in (-1, 1): pie = np.hypot((u + l * .28) / .17, (v - l * .30) / .36); on = ID > .45; H = H - on * .06 * (1 - ss(.5, 1.1, pie)) + on * .02 * np.exp(-((pie - 1.25) / .24) ** 2)
    k = np.clip((H - np.percentile(H, 2)) / (np.percentile(H, 98) - np.percentile(H, 2)), 0, 1); su = ss(.3, .8, fb(.5, 2027, 5) * .8 + (1 - k) * .3 + (fb(3, 2028, 3) - .5) * .2); c = mz(rampa(.12 + k * .5 + grano(2029, .12), hx('7f8b9a 97a4b4 b0bdcb c8d3de dfe7ee')), rampa(.3 + fb(4, 2031, 3) * .6, hx('4a4038 62564a 7b6e5f 94887a aaa094')), (su * .74)[..., None])
    rng = np.random.RandomState(2033); o = np.zeros((N, N)); n = 1100; x = rng.rand(n) * N; y = rng.rand(n) * N; g = rng.rand(n) * TAU; l = (6 + rng.rand(n) * 12) * SS
    for q in range(n): i = np.arange(int(l[q])); o[(y[q] + np.sin(g[q]) * i * .6).astype(int) % N, (x[q] + np.cos(g[q]) * i).astype(int) % N] = 1
    o = np.maximum(o, np.roll(o, 1, 1)) * (su > .4); c = mz(c, rampa(fb(6, 2035, 2), PAJA), (o * .7)[..., None]); hi = ss(.70, .78, (1 - k) * .8 + (fb(2, 2037, 3) - .5) * .4); c = mz(c, rampa(.3 + fb(3, 2039, 3) * .4, hx('4a5866 667682 8796a0 a8b6be')), (hi * .6)[..., None]); return H + o * .015, c, .86 - hi * .6
def pizarra():
    # el monte pelado: lajas negras acostadas, unas encima de otras, con el canto deshojado
    H = np.zeros((N, N)); c = np.zeros((N, N, 3)); a = np.full((N, N), .62); alto = np.zeros((N, N))
    for f, s, al in ((.5, 2051, .0), (.75, 2053, .09), (1, 2055, .15)):
        w = (fb(1, s + 2, 3) - .5) * .7; F1, F2, ID, DX, DY = vor(P + w, Q + w * .7, f, s, PX, PY, .95, 1); e = F2 - F1; on = ss(.02, .05, e) * ((ID * 7 % 1) < (1 if al == 0 else .5)); inc = (DX * np.cos(ID * 40) + DY * np.sin(ID * 40)) * .16; h = al + ID * .07 + inc; ho = np.floor((h + fb(4, s + 5, 2) * .012) * 60) / 60
        m = on > .5 if al else np.ones((N, N), bool); m &= (h > alto) | (al == 0); t = .24 + ID * .34 + (fb(3, s + 7, 4) - .5) * .5 + grano(s + 9, .12) - (1 - ss(.02, .2, e)) * .16; H = np.where(m, h * .6 + ho * .4 + fb(5, s + 11, 3) * .02, H); c = np.where(m[..., None], rampa(t, PIZARRA), c); alto = np.where(m, h, alto)
    gr = ss(.012, .003, np.abs(fb(1.5, 2061, 4) - .5)); H -= gr * .05; c *= (1 - gr * .55)[..., None]; li = ss(.62, .8, fb(1, 2063, 5)); c = mz(c, rampa(fb(5, 2065, 3), hx('4a4f38 6c6f4c 8f9068 a9a784')), (li * ss(.5, .7, fb(4, 2067, 3)) * .6)[..., None]); return escarcha(H, c, a, 2069, .44)
def turba_helada():
    # el suelo del norte sin nieve: turba negra apretada y matas amarillas peinadas por el viento, con la punta blanca
    b = fb(1, 2081, 5); H = b * .18 + fb(4, 2083, 3) * .05; c = rampa(.2 + b * .5 + grano(2085, .14), TURBA); rng = np.random.RandomState(2087); hl = np.zeros((N, N)); tt = np.zeros((N, N)); pu = np.zeros((N, N)); den = ss(.42, .66, fb(1, 2089, 4)); n = 30000; x = rng.rand(n) * N; y = rng.rand(n) * N; L = (8 + rng.rand(n) * 16) * SS
    for q in range(n):
        xi, yi = int(x[q]), int(y[q])
        if rng.rand() > den[yi, xi]: continue
        m = int(L[q]); i = np.arange(m); f = i / m; X = (x[q] + i * .92 + f * f * 6).astype(int) % N; Y = (y[q] - np.sin(f * 1.7) * L[q] * .32 + i * .12).astype(int) % N; h = .08 + .14 * np.sin(f * 2.2); w = h > hl[Y, X]; hl[Y[w], X[w]] = h[w]; tt[Y[w], X[w]] = (.2 + rng.rand() * .6 + f[w] * .2); pu[Y[w], X[w]] = (f[w] > .78)
    on = hl > 0; on |= np.roll(on, 1, 0) & (np.roll(hl, 1, 0) > hl); hh = np.maximum(hl, np.roll(hl, 1, 0)); t2 = np.where(hl > 0, tt, np.roll(tt, 1, 0)); p2 = np.where(hl > 0, pu, np.roll(pu, 1, 0)); c = np.where(on[..., None], rampa(t2, PAJA), c); c = mz(c, rampa(np.full((N, N), .8), NIEVE), (on * p2 * .7)[..., None]); return escarcha(H + hh, c, np.full((N, N), .93), 2091, .2)
def lajas_vel():
    # la calle del Fortín: pizarra puesta a mano, cantos gastados por el trineo, la junta llena de nieve vieja
    H, c, a = losas(.75, 2101, .075, .12, 1, PIZARRA[1:], 0, .1, .2)[:3]; return escarcha(H, c, a, 2103, .40)
def hielo():
    # el hielo lo pinta nieve_glsl.ts; de acá salen los rayones y el relieve
    b = fb(.5, 2121, 4); r = ss(.02, .004, np.abs(fb(1, 2123, 4) - .5)); return b * .05 - r * .03, rampa(.3 + b * .4 + r * .3, hx('0f2a33 1c414b 2f5e68 4d8088 7ba7ac')), np.full((N, N), .12)
def roca_pizarra():
    # el farallón de frente: bancos de pizarra partidos a plomo, cada uno deshojado; una repisa de nieve espesa donde un banco sale más que el de arriba, y el hielo que chorrea de ella en colmillos. v baja por la pared
    L = T / 19.6; V = YY / 19.6; w = (fb(.5, 2141, 4) - .5) * 2.0 + (fb(2, 2143, 3) - .5) * .24; n = 14; an_ = np.array([.9 + 1.5 * h1(q, 3, 2145) for q in range(n)]); bo = np.concatenate([[0], np.cumsum(an_ / an_.sum() * L)]); y = (V + w) % L; k = np.clip(np.searchsorted(bo, y, 'right') - 1, 0, n - 1); a0 = bo[k]; al = bo[k + 1] - a0; f = (y - a0) / al
    ton = np.array([h1(q, 7, 2145) for q in range(n)])[k]; sa = np.array([h1(q, 5, 2145) for q in range(n)]); sale = sa[k]; arr = np.roll(sa, 1)[k]
    nb = 8; des = np.array([h1(q, 9, 2145) for q in range(n)])[k]; PW = P + (fb(1.5, 2147, 4) - .5) * .9 + f * al * .22; u = (PW / PX + des) % 1; cor = np.array([[(b + .8 * (h1(q, b, 2149) - .5)) / nb for b in range(nb)] for q in range(n)]); C = cor[k]; du = np.abs(u[..., None] - C); du = np.minimum(du, 1 - du) * PX; dj = du.min(-1); m = (u[..., None] >= C).sum(-1) % nb; I = np.array([[h1(q, b, 2151) for b in range(nb)] for q in range(n)])[k, m]; I2 = np.array([[h1(q, b, 2153) for b in range(nb)] for q in range(n)])[k, m]
    ju = ss(.02, .22, dj); ho = np.sin((V * 4.4 + w * 1.5 + I * 5 + P * (I2 - .5) * .9 + fb(1, 2155, 3) * 2) * TAU) * .5 + .5; gra = fb(7, 2157, 3); techo = ss(0, .34, f * al); H = sale * .34 + (I - .5) * .22 * ju + ju * .13 + ho * .035 + fb(2, 2159, 4) * .16 + gra * .05 + techo * .05
    t = .14 + ton * .14 + I * .3 + (fb(1.5, 2161, 4) - .5) * .44 + (ho - .5) * .1 + (gra - .5) * .14; c = rampa(t, PIZARRA) * (.42 + .58 * ju)[..., None] * (.5 + .5 * techo)[..., None]; a = np.full((N, N), .64)
    # el hielo: cuelga del canto de arriba de cada banco y se afina al bajar
    an = ruido(P + (fb(3, 2163, 2) - .5) * .12, Q * 0 + 3, 3, 2165, PX, PY) * .62 + ruido(P, Q * 0 + 5, 8, 2167, PX, PY) * .38; lar = ss(.46, .86, an + (arr - .5) * .2) * 1.9 * ss(.3, .55, fb(.5, 2169, 3)); ch = ss(0, .05, lar - f * al) * (lar > .06); c = mz(c, rampa(.25 + (1 - f * al / (lar + .01)).clip(0, 1) * .4 + (ruido(P, Q * .1, 12, 2171, PX, PY) - .5) * .4, hx('1b3a42 356069 628f94 96bcbe cfe3e3')), (ch * .84)[..., None]); H = mz(H, H + .07, ch); a = mz(a, .14, ch)
    # la repisa: nieve donde este banco sale más que el de arriba, gruesa y con la panza en sombra
    gr = (.10 + .30 * ss(-.1, .5, sale - arr + (fb(1, 2173, 3) - .5) * .9)) * ss(.28, .5, fb(1, 2175, 4)); g2 = gr + (fb(3, 2177, 3) - .5) * .12; re = ss(0, .05, g2 - f * al) * (gr > .03); so = ss(.5, 1, f * al / (g2 + .01)); c = mz(c, rampa(.75 - so * .5 + grano(2179, .1), NIEVE), re[..., None]); H = mz(H, H + .11 - so * .05, re); return H, c, mz(a, .9, re)
def turba_muro():
    # la pared de las casas: panes de turba apilados, panzones, con las raíces a la vista y el pasto de afuera que cuelga helado
    D, dx, dy, I, u, v = hileras(14.2222, 34.1333, 2181, .5, 1.); w = (fb(1, 2183, 3) - .5) * 3.; de = ss(-.5, 3.2, D + w); H = de * (.2 + I * .08) + fb(3, 2185, 4) * .09; ra = ruido(P + (fb(2, 2186, 2) - .5) * .4, Q * .3, 10, 2187, PX, PY); c = rampa(.12 + I * .34 + (fb(2, 2189, 4) - .5) * .5 + (ra - .5) * .34, TURBA) * (.34 + .66 * de)[..., None]
    rng = np.random.RandomState(2191); o = np.zeros((N, N)); n = 9000; x = rng.rand(n) * N; y = rng.rand(n) * N; l = (4 + rng.rand(n) * 11) * SS
    for q in range(n):
        if D[int(y[q]), int(x[q])] > 1.6 or v[int(y[q]), int(x[q])] > 7: continue
        m = int(l[q]); i = np.arange(m); f = i / m; o[(y[q] + i).astype(int) % N, (x[q] + np.sin(f * 2 + q) * 4 + f * 6).astype(int) % N] = .25 + rng.rand() * .55
    o = np.maximum(o, np.roll(o, 1, 1)); c = np.where((o > 0)[..., None], rampa(o, PAJA), c); H += (o > 0) * .05; return escarcha(H, c, np.full((N, N), .95), 2193, .2, False)
def tablas_negras():
    # tablones embreados, hendidos por el frío, con escarcha en la veta
    nt = 8; x = P / PX * nt; k = np.floor(x); f = x - k; I = np.vectorize(lambda a: h1(int(a) % nt, 5, 2201))(k[::SS, ::SS].astype(int)).repeat(SS, 0).repeat(SS, 1); y = Q / PY * 2 + I * 7; ky = np.floor(y); ju = ss(.0, .045, np.minimum(f, 1 - f)) * ss(0, .012, np.minimum(y - ky, 1 - (y - ky))); ve = ruido(P + (fb(1, 2203, 3) - .5) * .5 + I * 9, Q * .05, 12, 2205, PX, PY) * .6 + ruido(P + I * 5, Q * .03, 24, 2207, PX, PY) * .4; hen = ss(.03, .006, np.abs(f - .5 - (fb(1, 2209, 3) - .5) * .5)) * ss(.55, .7, fb(.5, 2211, 3))
    H = ju * .14 + I * .04 + ve * .045 - hen * .09; t = .12 + I * .24 + ve * .36 + (fb(1, 2213, 4) - .5) * .4; c = rampa(t, hx('0c0a09 171311 251e1a 372d26 4d4036 675747')) * (.3 + .7 * ju)[..., None] * (1 - hen * .6)[..., None]; es = ss(.60, .80, (1 - ju) * .34 + (1 - ve) * .34 + fb(1, 2215, 4) * .5); c = mz(c, rampa(.25 + ve * .5, NIEVE), (es * .62)[..., None]); return H, c, .7 + es * .2
def hielo_cortado():
    # los muros del Fortín: bloques que sierran del lago, verdes y turbios, con la marca de la sierra, burbujas en hilera y la junta pegada con nieve
    D, dx, dy, I, u, v = hileras(25.6, 42.6667, 2221, .5, 1.2); w = (fb(1, 2223, 3) - .5) * 1.4; de = ss(-.2, 1.6, D + w); si = np.sin((u * .9 + v * .28 + I * 20) * .9) * .5 + .5; bu = (ruido(P, Q, 16, 2225, PX, PY) > .87) * ss(.5, .62, fb(1, 2227, 3)); ra = ss(.016, .004, np.abs(fb(1, 2229, 4) - .5)) * ss(.3, .5, I); H = de * (.16 + I * .06) + si * .012 - ra * .03
    t = .2 + I * .28 + (fb(1.5, 2231, 4) - .5) * .6 + bu * .2 + ra * .3 + (v / 25.6) * .1; c = rampa(t, hx('173a3c 24565a 3a777a 5b9a9a 88bdb8 bfe0da')); a = mz(.9, .16, de); ne = 1 - ss(.0, .9, D + w * .8); c = mz(c, rampa(.5 + fb(4, 2233, 3) * .4, NIEVE), ne[..., None]); es = ss(.42, .95, fb(1, 2235, 5) * .8 + (1 - v / 25.6) * .3); return H, mz(c, rampa(.45 + grano(2237, .2), NIEVE), (es * .5)[..., None]), mz(a, .7, es * .7)
def piedra_seca():
    # lo que levantaban los jarls: pizarra sin argamasa, ninguna igual, acostadas, con cuñas en los huecos y nieve metida
    w = (fb(1.5, 2241, 3) - .5) * .5; F1, F2, ID, DX, DY = vor(P + w, Q + w * .4, 1, 2243, PX, PY, .8, 1.5); e = F2 - F1; G1, G2, GI, GX, GY = vor(P + w, Q, 2, 2245, PX, PY, .8, 1.5); g = G2 - G1; ch = ID < .3; ju = np.where(ch, ss(.03, .16, g), ss(.03, .2, e)); I = np.where(ch, GI, ID); ho = np.sin((Q * 5 + I * 9 + fb(2, 2247, 3) * 2) * TAU) * .5 + .5
    H = ju * (.13 + I * .15) + np.where(ch, GX, DX) * (I - .5) * .3 + ho * .02 + fb(4, 2249, 3) * .05; t = .14 + I * .46 + (fb(3, 2251, 4) - .5) * .44 + (ho - .5) * .1 + grano(2253, .1); c = rampa(t, PIZARRA) * (.2 + .8 * ju)[..., None]; return escarcha(H, c, np.full((N, N), .7), 2255, .36)
def cuero_foca():
    # el toldo y la puerta: pieles cosidas con tripa, a parches, engrasadas
    F1, F2, ID, DX, DY = vor(P + (fb(1, 2261, 3) - .5) * .5, Q, .375, 2263, PX, PY, .8, 1); e = F2 - F1; co = ss(.10, .02, np.abs(e - .06)) ; pu = (np.sin((DX * 3 + DY * 5) * 9) > .1) * ss(.14, .04, e); pe = ruido(P + Q * .2, Q * .2, 16, 2265, PX, PY); ma = ss(.5, .62, fb(2, 2267, 3)); H = ss(0, .1, e) * .08 + pe * .02 + fb(1, 2269, 3) * .1 + pu * .05; t = .24 + ID * .3 + (fb(1, 2271, 4) - .5) * .4 + pe * .14 - ma * .14; c = rampa(t, hx('1a1512 2c241d 43382c 5d4f3e 7a6a54 96866c')) * (.5 + .5 * ss(0, .06, e))[..., None]; c = mz(c, rampa(np.full((N, N), .7), hx('5a4a34 8c7856 b9a780')), (pu * co)[..., None]); return H, c, .5 + ma * .2
TODAS = dict(nieve=nieve, nieve_sucia=nieve_sucia, pizarra=pizarra, turba_helada=turba_helada, lajas_vel=lajas_vel, hielo=hielo, roca_pizarra=roca_pizarra, turba_muro=turba_muro, tablas_negras=tablas_negras, hielo_cortado=hielo_cortado, piedra_seca=piedra_seca, cuero_foca=cuero_foca)
if __name__ == '__main__':
    solo = sys.argv[2].split(',') if len(sys.argv) > 2 else list(TODAS)
    for k in solo: H, c, a = TODAS[k](); sacar(k, H, c, a if hasattr(a, 'shape') else np.full((N, N), a))
