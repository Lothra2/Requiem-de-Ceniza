"""La piel de la cara de Hjaldur (2 ene 2027): lo que es demasiado chico para la malla, esculpido y pintado aparte, punto por punto, en una sola lámina de 1024 x 512 (`ui/hjaldur_cara.webp`, y a la mitad para el teléfono, `_m`).
    $PY hjaldur_piel.py [ver]
La cara vista de frente (x de -80 a 80, y de 82 a -128, en milímetros de la cabeza). A la izquierda, su color. A la derecha, para dónde mira cada punto (r, g) y lo hondo que es (b). Sale de la misma función que la malla, así que los párpados, los labios y la nariz tienen el relieve de la cabeza de verdad.
Trescientos inviernos: la frente surcada, con la franja lisa de la corona y su orilla; los dos pliegues de la pena entre las cejas; las patas de gallo; las bolsas de quien no duerme; los cachetes que se hundieron; la nariz gorda, con sus venitas y quemada en la punta; los labios partidos; las manchas de viejo."""
import sys, os, math
os.environ.setdefault('NUMBA_NUM_THREADS', '2'); os.environ.setdefault('TMP3D', '/tmp/w/acto3d/hjaldur/taller')
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
import comun_cuerpos as C, gente_rostro as RS, hjaldur_cara as HC
from comun_cuerpos import rn, sm, mez, u_
from gente_rostro import _linea
L_ = 512; X0, X1, Y0, Y1 = -80.0, 80.0, -128.0, 82.0; c3 = lambda *a: np.array(a, float); cl = np.clip
def frente(q):
    """Cada punto de la cara, visto de frente: dónde está y para dónde mira."""
    a, b, ra, rb = c3(0, -47, -30), c3(0, -170, -48), 46.0, 50.0
    def en(P): P = np.asarray(P, float); d = b - a; t = cl(((P - a) @ d) / (d @ d), 0, 1); cu = np.linalg.norm(P - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t); m = q['en'](P); j = 18.0; return np.minimum(m, cu) - (np.maximum(j - np.abs(m - cu), 0) / j) ** 3 * j / 6
    x = X0 + (np.arange(L_) + .5) / L_ * (X1 - X0); y = Y1 - (np.arange(L_) + .5) / L_ * (Y1 - Y0); X, Y = np.meshgrid(x, y); P = np.stack([X.ravel(), Y.ravel(), np.full(L_ * L_, 128.0)], 1); vivo = np.arange(len(P))
    for _ in range(120):
        d = en(P[vivo]); P[vivo, 2] -= cl(d * .85, -2, 9); vivo = vivo[(np.abs(d) > .03) & (P[vivo, 2] > -45)]
        if not len(vivo): break
    e = .45; return P, u_(np.stack([en(P + c3(*k) * e) - en(P - c3(*k) * e) for k in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], 1)), P[:, 2] > -40
def surcos(x, y, L):
    """Arrugas: [(línea, ancho, hondo[, lado])] en mm, las de un solo lado valen para los dos si no se dice. Da cuánto baja y cuánto oscurece, con el labio de carne que le sale a cada lado."""
    h, o = np.zeros(len(x)), np.zeros(len(x)); n1 = rn(np.stack([x, y, 0 * x], 1), .12, 901, 2); n2 = rn(np.stack([x, y, 0 * x], 1), .45, 902, 2)
    for k, (P, w, hh, *l) in enumerate(L):
        for s in ((l[0],) if l else (1, -1)):
            d, t = _linea(x * (s or 1) + .9 * n1 + s * .7 * math.sin(k * 2.3), y + .9 * n2 + .6 * s * math.cos(k * 1.7), [(a, b) for a, b in P]); lado = np.ones(len(x)) if s == 0 else sm(-1.5, 1.5, x * s); m = cl(5 * t * (1 - t) + .10, 0, 1) * (.72 + .5 * n1) * lado; ww = w * .82 * (.75 + .5 * sm(-.5, .5, n2)); h += hh * m * (.42 * np.exp(-((d - 2.0 * w) / (1.1 * w)) ** 2) - np.exp(-(d / ww) ** 2)); o = np.maximum(o, m * min(1, hh / 1.3) * np.exp(-(d / (.62 * ww)) ** 2))
    return h, o
def hace():
    q = RS.completa({k: v for k, v in HC.rasgos().items() if k in set(RS.RASGOS) | {'ojos', 'nariz', 'boca'}}); RS.arma(q); from scipy.ndimage import map_coordinates; q['Zx'] = lambda a, b: map_coordinates(q['F'], [(np.atleast_1d(b) + 130.0) / RS.PASO, (np.atleast_1d(a) + 76.0) / RS.PASO], order=1, mode='nearest'); S, N0, ok = frente(q); x, y, z = S.T; ax = np.abs(x); g = lambda f, s, o=2: rn(S, f, s, o); yn, yb, yc = q['yn'], q['yb'], q['yc']; la, lb, yl = RS.labios(q, x, y, z); labio = cl(la + lb, 0, 1); nariz = np.exp(-(ax / 17) ** 2 - ((y - yn - 12) / 22) ** 2) * (z > 84); punta = np.exp(-(ax / 15) ** 2 - ((y - yn - 7) / 10) ** 2) * (z > 88); ojo = np.hypot(ax - 32.5, (y + 4) * 1.15); ceno = np.exp(-(ax / 16) ** 2)
    # ---- las arrugas. Las de la frente se cortan en la franja: ahí el hierro no dejó que se hicieran
    fran = sm(39.5, 42, y + 1.2 * g(.10, 11)) * sm(60.5, 58, y + 1.2 * g(.10, 11)); F_ = [([(-44, 34), (-22, 36.5), (0, 33.5), (21, 36), (46, 33)], 1.25, 1.5, 0), ([(-38, 27.5), (-16, 30), (3, 27.5), (24, 29.5), (40, 26)], 1.05, 1.25, 0), ([(-20, 22.5), (-6, 24.5), (6, 24), (19, 22)], .9, .95, 0), ([(-40, 64), (-12, 66), (18, 64.5), (44, 65)], 1.0, .8, 0), ([(-30, 70), (4, 71), (33, 69.5)], .9, .6, 0)]
    F_ += [([(4.6, 6.5), (5.6, 13), (4.4, 21), (7.0, 27)], 1.2, 1.6, 1), ([(5.0, 7.5), (5.4, 13.5), (4.6, 20)], 1.1, 1.35, -1), ([(-3.5, 15), (0, 18.5), (3.8, 15.5)], .9, .9, 0), ([(9, 20.5), (14, 25.5), (22, 27.5)], .95, 1.0)]                   # la pena: dos tajos entre las cejas y el arco que les queda encima
    F_ += [([(49.5, .5), (55, 5.5), (61, 12), (64, 16)], .95, 1.15), ([(50.5, -1.8), (57, .8), (65, 4.5)], .95, 1.2), ([(51, -4.5), (58, -4.5), (67, -4.0)], .95, 1.2), ([(50.5, -7.2), (57, -10), (64.5, -14.5)], .9, 1.1), ([(49, -10), (54, -15), (59.5, -22)], .9, .95), ([(56, .3), (60, -1.8), (66, -.5)], .6, .6), ([(55, -10), (60, -9), (65, -10)], .6, .6)]      # las patas de gallo
    F_ += [([(16.5, -11.5), (25, -17.0), (36, -18.0), (47, -12.0)], 1.05, 1.25), ([(18, -16.5), (27, -24.0), (38, -25.0), (49, -17.5)], 1.35, 1.7), ([(20, -13.5), (28, -14.9), (36, -14.8), (43, -12.5)], .6, .55), ([(22, -20.0), (30, -21.5), (39, -20.5)], .6, .55), ([(23, -28), (33, -32), (45, -29)], 1.0, .7)]      # las bolsas, en dos pisos
    F_ += [([(23.5, yn + 12), (30, yn + 1), (34, yb + 8), (35.5, yb - 7)], 1.7, 1.9), ([(28, yb - 3), (31.5, yb - 14), (29.5, yb - 26)], 1.4, 1.4), ([(44, -30), (49, -45), (47, -63), (41, -80)], 1.5, 1.25), ([(53, -32), (57.5, -47), (55, -64)], 1.3, .85), ([(38, -40), (41, -52), (39, -66)], 1.0, .55)]      # los cachetes, hundidos en pliegues largos
    F_ += [([(a, yb + 8), (a * 1.05, yb + 13), (a * 1.10, yb + 18)], .7, .6) for a in (4, 9.5, 15, 20.5)]; h, os = surcos(x, y, F_); h *= 1 - .88 * fran; os *= 1 - .9 * fran
    h += .9 * np.exp(-((ax - 32) / 13) ** 2 - ((y + 20.5) / 3.6) ** 2) + .7 * np.exp(-((ax - 31) / 11) ** 2 - ((y + 14.2) / 2.2) ** 2); cre = np.exp(-((ojo - 21) / 6) ** 2) * (z > 45) * sm(19, 27, ax) * sm(4, -4, y - .25 * (ax - 32)); h -= .22 * cre * sm(.30, .9, .5 + .5 * np.sin((ax * .55 + y * 1.7) * 1.55 + 2.2 * g(.16, 21)))      # (la piel de papel alrededor de los ojos)
    # la orilla de la corona y la marca de sus siete puntas
    or_ = np.exp(-((y - 40.6 + 1.2 * g(.10, 11)) / 1.0) ** 2) + np.exp(-((y - 59.3 + 1.2 * g(.10, 11)) / 1.0) ** 2); pt = np.exp(-((np.mod(x + 10.5, 21.0) - 10.5) / 2.6) ** 2 - ((y - 63.0) / 3.4) ** 2); h += -.9 * fran * .7 - .95 * or_ - 1.1 * pt + .5 * np.exp(-((y - 37.6) / 1.6) ** 2) * (1 - fran)
    # los poros, grandes en la nariz; los granitos; y el cuero que se descama con el frío
    po = g(.62, 31); h -= (.10 + .26 * nariz) * sm(.18, .55, po) * (1 - labio); h += .22 * g(.055, 32, 3) + .09 * g(.30, 33) + .35 * nariz * g(.16, 34); es_ = sm(.20, .60, g(.085, 35) + .5 * g(.33, 36)) * cl(.9 * punta + .8 * np.exp(-((ax - 44) / 13) ** 2 - ((y + 20) / 10) ** 2) + .5 * np.exp(-(ax / 30) ** 2 - ((y - yb) / 13) ** 2) * (1 - labio), 0, 1); h += .26 * es_
    # los labios, partidos
    ra = .5 + .5 * np.sin(x * 2.35 + 2.6 * g(.11, 41)); h -= labio * (.22 * sm(.45, .95, ra) + .12 * g(.4, 42)); ta = np.zeros(len(x))
    for xx, w, a in ((-3.2, .62, 1.0), (8.4, .50, .8), (-13.5, .46, .7), (15.5, .40, .5)): ta = np.maximum(ta, a * np.exp(-((x - xx - .16 * (y - yb) + .5 * g(.35, 43)) / w) ** 2) * (y < yl + .6) * sm(yb - 13, yb - 8, y))
    ta = np.maximum(ta, .6 * np.exp(-((x - 5.8 - .1 * (y - yb) + .4 * g(.35, 44)) / .45) ** 2) * (y > yl) * (y < yb + 7)) * labio; h -= 1.0 * ta
    # ---- para dónde mira, con todo encima
    R = (S + N0 * h[:, None]).reshape(L_, L_, 3); dx, dy = np.zeros_like(R), np.zeros_like(R); dx[:, 1:-1] = R[:, 2:] - R[:, :-2]; dy[1:-1] = R[:-2] - R[2:]; N = u_(np.cross(dx, dy).reshape(-1, 3) + 1e-9); corte = (np.maximum(np.abs(dx[..., 2]), np.abs(dy[..., 2])) > 9).ravel() | ~ok; N = np.where(corte[:, None], N0, N); N = np.where((N[:, 2] < .02)[:, None], u_(N * [1, 1, 0] + [0, 0, .05]), N)
    Zf = np.where(ok, z, -45.0).reshape(L_, L_); hf = h.reshape(L_, L_); ho = cl((gaussian_filter(hf, 3.0) - hf) / 1.3, 0, 1).ravel(); gr = cl((gaussian_filter(Zf, 6) - Zf) / 3.0, 0, 1).ravel() * (z > 40); hondo = cl(.80 * ho + .55 * gr, 0, 1)
    # ---- el color
    q['rayas'] = [(L, w, hh, ve * .30, l) for L, w, hh, ve, l in q['rayas']]; T_ = HC.PIEL; cej = dict(col=c3(.600, .610, .615), g=1.75, alza=.4, ceno=-1.1, cae=1.3, largo=1.9, arco=1.1, claro=c3(.90, .93, .96), densa=1.0); hu = cl(.5 - .5 * hondo + .25 * cl(h, 0, 1), 0, 1); K, _ = RS.pinta(q, S, N0, hu, T_, 10, False, rubor=.55, ojera=1.45, manchas=.3, venas=.9, labio=c3(.455, .335, .350), ceja=cej); fr = sm(18, 50, z); v3_ = lambda c, m: mez(K, c3(*c), cl(m, 0, 1))
    K = mez(K, K * [.93, .86, .85], .75 * sm(-.15, .55, g(.045, 51, 3)) * fr); K = mez(K, K * [.86, .83, .96], .55 * cl(np.exp(-((ax - 50) / 13) ** 2 - ((y + 50) / 22) ** 2) + .8 * np.exp(-((ax - 58) / 9) ** 2 - ((y - 16) / 16) ** 2), 0, 1))          # (curtida; y morada de frío donde se hundió)
    K = v3_((.345, .185, .170), .50 * os * (1 - labio)); K = mez(K, K * [.70, .56, .55], .46 * hondo * (1 - labio))                                       # lo hondo de cada arruga
    ve_ = cl(1 - np.abs(g(.135, 52, 2) + .35 * g(.33, 53)) / .060, 0, 1) * sm(-.1, .4, g(.05, 54)); ma = cl(1.15 * nariz + .95 * np.exp(-((ax - 41) / 14) ** 2 - ((y + 23) / 11) ** 2), 0, 1); K = v3_((.520, .290, .285), .46 * ma * sm(-.3, .5, g(.06, 55))); K = v3_((.440, .085, .115), .72 * ve_ * ma)      # las venitas que se le rompieron
    qu = cl(1.25 * punta * sm(-.45, .30, g(.10, 56, 3) + .35) + .55 * np.exp(-((ax - 18.5) / 4) ** 2 - ((y - yn - 4) / 6) ** 2) * (z > 70), 0, 1); K = v3_((.345, .215, .235), .70 * qu); K = v3_((.215, .130, .160), .62 * qu * sm(.05, .45, g(.16, 57))); K = v3_((.74, .62, .57), .60 * es_ * (.5 + .5 * g(.5, 58)))      # la punta de la nariz, quemada por el frío, y el cuero que se le pela
    r = np.random.default_rng(19); mn = np.zeros(len(x))
    for _ in range(38):
        a, b = r.uniform(-62, 62), r.choice([r.uniform(24, 80), r.uniform(-34, 30)], p=[.66, .34])
        if abs(a) < 48 and -18 < b < 20: continue
        w = r.uniform(1.0, 4.6) ** 1.0; d = np.hypot((x - a), (y - b) * r.uniform(.8, 1.3)) + 1.3 * g(.28, 60); mn = np.maximum(mn, r.uniform(.45, 1) * sm(w, w * .62, d))
    K = v3_(tuple(T_ * [.60, .43, .33]), .56 * mn * (1 - .6 * fran) * fr)                                                                                 # las manchas de viejo
    K = mez(K, K * [1.04, 1.10, 1.14] + [.045, .060, .070], .88 * fran * fr); K = v3_((.430, .245, .235), cl((.62 * or_ + .60 * pt) * (.45 + .9 * sm(-.4, .4, g(.07, 66))), 0, .8) * fr)                 # la franja de la corona
    K = mez(K, K * [.86, .82, .86], .7 * labio); K = v3_((.66, .58, .56), .55 * labio * sm(.30, .75, g(.22, 61) + .4 * g(.6, 62))); K = v3_((.215, .045, .050), .95 * ta); K = v3_((.36, .12, .12), .45 * labio * sm(.70, 1, ra)); ro_ = np.exp(-((ojo - 15.0) / 2.6) ** 2) * (y < 0) * (z > 55); K = v3_((.500, .175, .165), .50 * ro_)      # labios secos, rajados; y el borde de abajo del ojo, rojo
    ch = sm(.42, .62, g(.42, 63) + .35 * g(.12, 64)) * cl(.9 * np.exp(-((y - 15) / 7) ** 2) * (ax < 58) + .6 * np.exp(-((ojo - 17) / 4) ** 2) + .5 * sm(yn - 6, yb, y) * sm(26, 40, ax) + .25 * np.exp(-((y - 66) / 8) ** 2), 0, 1); K = v3_((.84, .89, .93), .75 * ch); K = cl(K * (1 + .05 * g(.9, 65))[:, None], 0, 1); lu_ = (K @ c3(.3, .59, .11))[:, None]; K = mez(K, lu_ * c3(1.03, .985, .99), .24 + .16 * nariz)          # la escarcha en lo que tiene pelo
    im = lambda a: np.asarray(a).reshape(L_, L_, -1); return q, S, N, ok, im(K), im(np.stack([N[:, 0] * .5 + .5, N[:, 1] * .5 + .5, 1 - hondo], 1))
if __name__ == '__main__':
    q, S, N, ok, K, Q = hace(); A = np.concatenate([K, Q], 1); I = Image.fromarray((cl(A, 0, 1) * 255 + .5).astype('u1')); D = f'{C.RAIZ}/acto1/ui/hjaldur_cara'; I.save(D + '.webp', quality=90, method=6); I.resize((L_, L_ // 2), Image.LANCZOS).save(D + '_m.webp', quality=86, method=6); print({k: os.path.getsize(D + k) // 1024 for k in ('.webp', '_m.webp')}, 'KB')
    if 'ver' in sys.argv:
        l1, l2 = u_(c3(-.75, .45, .50)), u_(c3(.55, .35, .75)); li = lambda c: np.power(c, 2.2); E = (1.25 * cl(N @ l1, 0, 1)[:, None] * [1.0, .95, .88] + .50 * cl(N @ l2, 0, 1)[:, None] * [.75, .88, 1.0] + .16) * (Q[..., 2].reshape(-1, 1) * .6 + .4); o = np.power(cl(li(K.reshape(-1, 3)) * E * 1.5, 0, 1), 1 / 2.2); o[~ok] = .1; Image.fromarray(np.concatenate([(o.reshape(L_, L_, 3) * 255).astype('u1'), (cl(K, 0, 1) * 255).astype('u1')], 1)).save('/tmp/w/acto3d/hjaldur/piel.jpg', quality=90)
