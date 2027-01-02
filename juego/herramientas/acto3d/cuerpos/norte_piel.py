"""La piel de la cara de los vecinos del Fortín, de cerca (2 ene 2027): lo que es demasiado chico para su malla (un triángulo de la cara mide 8 mm), pintado y esculpido aparte, punto por punto. Una lámina chica por persona, 512 x 256 (`ui/cara_<quién>.webp`, de 15 a 25 KB), que solo se pide cuando uno le habla (norte_cerca_glsl.ts).
    $PY norte_piel.py orm,ulfar,kari [ver=/tmp/x.jpg]
Es el oficio de hjaldur_piel.py para cualquiera: los rasgos salen de gente_cabezas.py (lo que esa persona le pide a la cara), así que si se le cambia la nariz hay que volver a hornear su piel. La cara vista de frente (x de -80 a 80, y de 82 a -128, en milímetros de la cabeza): a la izquierda el color, a la derecha para dónde mira cada punto (r, g) y lo hondo (b).
Lo de cada uno, en `SUYO`: el cuero que se le pela a Orm, la cicatriz y las noches sin dormir de Ulfar, el viento en los cachetes de Kari, la ceniza del frío en la piel oscura del marinero, las manzanas de Una, las canaletas de Ketil."""
import sys, os, math
os.environ.setdefault('NUMBA_NUM_THREADS', '2'); os.environ.setdefault('TMP3D', '/tmp/w/acto3d/norte_ojos/taller')
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
import comun_cuerpos as C, gente_rostro as RS, gente_cabezas as CAB
from comun_cuerpos import rn, sm, mez, u_
from gente_rostro import _linea
L_ = 512; X0, X1, Y0, Y1 = -80.0, 80.0, -128.0, 82.0; c3 = lambda *a: np.array(a, float); cl = np.clip
class _Basta(Exception): pass
def pedido(quien):
    """Lo que esa persona le pide a la cara (su tono y sus rasgos), sin armarla."""
    v, W = RS.cara, {}
    def toma(p, tono, **k): W.update(tono=np.asarray(tono, float), k=k); raise _Basta
    RS.cara = toma
    try: getattr(CAB, quien)(None)
    except _Basta: pass
    finally: RS.cara = v
    return W['tono'], W['k']
def frente(q):
    """Cada punto de la cara, visto de frente: dónde está y para dónde mira."""
    a, b, ra, rb = c3(0, -47, -30), c3(0, -170, -48), 46.0 * min(1.1, q.get('cuello', 1)), 50.0 * min(1.1, q.get('cuello', 1))
    def en(P): P = np.asarray(P, float); d = b - a; t = cl(((P - a) @ d) / (d @ d), 0, 1); cu = np.linalg.norm(P - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t); m = q['en'](P); j = 18.0; return np.minimum(m, cu) - (np.maximum(j - np.abs(m - cu), 0) / j) ** 3 * j / 6
    x = X0 + (np.arange(L_) + .5) / L_ * (X1 - X0); y = Y1 - (np.arange(L_) + .5) / L_ * (Y1 - Y0); X, Y = np.meshgrid(x, y); P = np.stack([X.ravel(), Y.ravel(), np.full(L_ * L_, 128.0)], 1); vivo = np.arange(len(P))
    for _ in range(110):
        d = en(P[vivo]); P[vivo, 2] -= cl(d * .85, -2, 9); vivo = vivo[(np.abs(d) > .04) & (P[vivo, 2] > -45)]
        if not len(vivo): break
    e = .6; return P, u_(np.stack([en(P + c3(*k) * e) - en(P - c3(*k) * e) for k in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], 1)), P[:, 2] > -40
def surcos(x, y, L):
    """Arrugas: [(línea, ancho, hondo[, lado])] en mm. Da cuánto baja y cuánto oscurece, con el labio de carne que le sale a cada lado."""
    h, o = np.zeros(len(x)), np.zeros(len(x)); n1 = rn(np.stack([x, y, 0 * x], 1), .12, 901, 2); n2 = rn(np.stack([x, y, 0 * x], 1), .45, 902, 2)
    for k, (P, w, hh, *l) in enumerate(L):
        if hh < .12: continue
        for s in ((l[0],) if l else (1, -1)):
            d, t = _linea(x * (s or 1) + 1.1 * n1 + s * .8 * math.sin(k * 2.3), y + .9 * n2 + .7 * s * math.cos(k * 1.7), [(a, b) for a, b in P]); lado = np.ones(len(x)) if s == 0 else sm(-1.5, 1.5, x * s); m = cl(5 * t * (1 - t) + .10, 0, 1) * (.72 + .5 * n1) * lado; ww = w * (.75 + .5 * sm(-.5, .5, n2)); h += hh * m * (.50 * np.exp(-((d - 2.1 * w) / (1.2 * w)) ** 2) - np.exp(-(d / ww) ** 2)); o = np.maximum(o, m * min(1, hh / 1.2) * np.exp(-(d / (.80 * ww)) ** 2))
    return h, o
# ---------------------------------------------------------------- lo de cada uno. `g` el ruido, `m` las zonas; da el color y lo que sube
def _orm(K, h, v, g, m):
    pe = sm(.10, .48, g(.075, 71) + .45 * g(.30, 72)) * m['nariz_alta']; K = v(K, (.640, .330, .265), .62 * cl(m['punta'] * .9 + .75 * m['pomulo'], 0, 1) * sm(-.5, .3, g(.05, 73) + .2)); K = v(K, (.860, .700, .610), .78 * pe * sm(.0, .3, g(.5, 74) + .15)); K = mez(K, K * [.90, .84, .78], .5 * sm(6, 30, m['y']) + .25 * m['frente']); return K, h + .45 * pe      # (el sol de la nieve lo quemó y se le pela; la frente, curtida)
def _ulfar(K, h, v, g, m):
    K = mez(K, K * [.92, .93, .90], .8); K = v(K, (.335, .215, .290), .60 * m['bolsa']); d, t = _linea(m['x'] + .8 * g(.2, 81), m['y'] + .6 * g(.3, 82), [(-23, 9), (-9, 2), (6, -7), (21, -11), (33, -23)]); ci = np.exp(-(d / 1.35) ** 2) * cl(6 * t * (1 - t) + .2, 0, 1); K = v(K, (.800, .640, .590), .82 * ci); K = v(K, (.420, .220, .220), .55 * np.exp(-((d - 2.6) / 1.1) ** 2) * cl(6 * t * (1 - t), 0, 1)); return K, h - 1.3 * ci + .5 * np.exp(-((d - 2.6) / 1.2) ** 2)      # (de otros tiempos: el tajo que le partió la nariz)
def _kari(K, h, v, g, m):
    vi = cl(.9 * m['manzana'] + 1.0 * m['punta'], 0, 1); K = v(K, (.800, .430, .370), .30 * vi * sm(-.6, .35, g(.05, 91) + .15)); r_ = np.random.default_rng(5); pk = np.zeros(len(m['x']))
    for _ in range(150): a_, b_ = r_.normal(0, 30), r_.normal(-17, 13); w_ = r_.uniform(.8, 1.9); pk = np.maximum(pk, r_.uniform(.35, 1) * sm(w_, w_ * .5, np.hypot(m['x'] - a_, (m['y'] - b_) * 1.1)))
    K = v(K, (.500, .290, .190), .62 * pk); ra = sm(.25, .60, g(.16, 93) + .4 * g(.5, 94)) * m['labio']; K = v(K, (.800, .620, .560), .55 * ra); K = v(K, (.380, .110, .100), .9 * np.exp(-((m['x'] - 2.5) / .8) ** 2) * m['labio'] * (m['y'] < m['yl'])); return K, h + .25 * ra      # (pecas, la punta de la nariz fría, y los labios partidos de silbar. Los cachetes quemados lo hacían grande)
def _marinero(K, h, v, g, m):
    ce = cl(.95 * m['punta'] + .9 * m['pomulo'] + .55 * m['barbilla'] + .35 * m['frente'] + .6 * m['arco'], 0, 1) * sm(-.25, .45, g(.07, 101) + .35 * g(.28, 102)); K = v(K, (.600, .520, .500), .48 * ce); K = mez(K, K * [1.10, .92, .88], .5 * m['manzana']); ra = sm(.20, .55, g(.14, 103) + .4 * g(.5, 104)) * m['labio']; K = v(K, (.640, .520, .490), .62 * ra); return K, h + .22 * ce * sm(.1, .5, g(.4, 105)) + .25 * ra      # (la piel oscura con frío no se pone roja: se pone ceniza)
def _una(K, h, v, g, m):
    re = cl(1 - np.abs(g(.15, 111, 2) + .35 * g(.36, 112)) / .075, 0, 1) * sm(-.2, .3, g(.05, 113)); K = v(K, (.760, .345, .290), .66 * m['manzana'] * sm(-.7, .2, g(.05, 114) + .25)); K = v(K, (.520, .120, .130), .55 * re * cl(m['manzana'] + .6 * m['punta'], 0, 1)); K = v(K, (.740, .360, .310), .50 * m['punta']); return K, h
def _ketil(K, h, v, g, m):
    K = v(K, (.700, .300, .270), .62 * m['punta'] * sm(-.6, .2, g(.10, 121) + .2)); K = mez(K, K * [.84, .80, .88], .55 * m['hueco']); return K, h
SUYO = dict(orm=_orm, ulfar=_ulfar, kari=_kari, marinero=_marinero, una=_una, ketil=_ketil)
def hace(quien):
    T_, k = pedido(quien); K0 = set(RS.RASGOS) | {'ojos', 'nariz', 'boca'}; NO = {'meta', 'fina', 'piso', 'iris', 'blanco', 'mira', 'ciego', 'ceja', 'pestanas', 'dientes', 'nube', 'mas', 'pesos', 'baja'}; qp = {a: b for a, b in k.items() if a not in K0 | NO}; q = RS.completa({a: b for a, b in k.items() if a in K0}); RS.arma(q); q['Zx'] = lambda a, b: map_coordinates(q['F'], [(np.atleast_1d(b) + 130.0) / RS.PASO, (np.atleast_1d(a) + 76.0) / RS.PASO], order=1, mode='nearest')
    S, N0, ok = frente(q); x, y, z = S.T; ax = np.abs(x); g = lambda f, s, o=2: rn(S, f, s, o); yn, yb, yc, al = q['yn'], q['yb'], q['yc'], q['nariz']['aleta']; la, lb, yl = RS.labios(q, x, y, z); labio = cl(la + lb, 0, 1); ojo = np.hypot(ax - 32.5, (y + 4) * 1.15); E = lambda cx, cy, rx, ry, zz=40: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) * (z > zz)
    A, B, Su = q['arruga'], q['bolsa'], q['surco']; ce = k.get('ceja') or {}; ira = max(0.0, ce.get('ceno', 0)); nariz = E(0, yn + 12, 17, 22, 84); punta = E(0, yn + 7, 15, 10, 88); m = dict(x=x, y=y, yl=yl, labio=labio, punta=punta, nariz_alta=cl(1.2 * E(0, yn + 14, 13, 17, 84) + .55 * E(40, -22, 13, 8), 0, 1), pomulo=E(43, -20, 15, 9), manzana=E(38, -31, 16, 13), barbilla=E(0, yc + 10, 15, 10), frente=sm(24, 34, y), bolsa=E(32, -18, 16, 7), arco=E(34, 20, 18, 6), hueco=E(48, -50, 12, 20))
    # ---- las arrugas, tantas como años
    F_ = [([(-44, 34), (-22, 36.5), (0, 33.5), (21, 36), (46, 33)], 1.5, 1.45 * A, 0), ([(-36, 46), (-14, 48.5), (6, 46), (26, 48), (42, 45)], 1.5, 1.25 * A, 0), ([(-34, 58), (-8, 60), (16, 58), (36, 59)], 1.3, .8 * A, 0), ([(-24, 25), (-8, 27), (8, 26.5), (22, 24.5)], 1.1, .8 * A, 0), ([(4.8, 5.5), (6.0, 13), (5.0, 21), (7.6, 27)], 1.5, .9 * A + 1.3 * ira, 1), ([(5.2, 6.5), (5.6, 14), (4.8, 21)], 1.4, .75 * A + 1.1 * ira, -1)]
    F_ += [([(50, .5), (56, 5.5), (62, 12), (65, 16)], 1.2, 1.15 * A), ([(51, -2.0), (58, .4), (66, 3.5)], 1.2, 1.25 * A), ([(51, -5), (59, -5.5), (67, -6.0)], 1.2, 1.25 * A), ([(50.5, -8.0), (57, -11), (64.5, -16)], 1.1, 1.05 * A), ([(49, -11), (54, -16), (59, -23)], 1.1, .8 * A)]
    F_ += [([(16.5, -12.0), (25, -17.5), (36, -18.5), (47, -12.5)], 1.3, .55 * B + .45 * A), ([(18, -17.5), (27, -24.5), (38, -25.5), (49, -18.5)], 1.5, .85 * B), ([(23, -29), (33, -33), (45, -30)], 1.2, .45 * B * A)]
    F_ += [([(al + 3.5, yn + 11), (al + 9.5, yn + 1), (al + 14, yb + 9), (al + 15.5, yb - 6)], 1.9, 1.45 * Su), ([(q['boca']['medio'] + 3, yb - 2), (q['boca']['medio'] + 6.5, yb - 12), (q['boca']['medio'] + 5, yb - 23)], 1.5, .9 * A * Su), ([(46, -32), (50, -46), (47, -62), (41, -76)], 1.6, (1.1 if q['hueco'] > 1.5 else .35) * A), ([(54, -33), (58, -47), (55, -62)], 1.4, (.7 if q['hueco'] > 1.5 else .2) * A)]; F_ += [([(a, yb + 8), (a * 1.05, yb + 12.5), (a * 1.10, yb + 17)], .9, .55 * A) for a in (4, 9.5, 15, 20.5)]; h, os_ = surcos(x, y, F_)
    h += .7 * B * np.exp(-((ax - 32) / 13) ** 2 - ((y + 20.5) / 3.6) ** 2); cre = np.exp(-((ojo - 21) / 6) ** 2) * (z > 45) * sm(19, 27, ax) * sm(4, -4, y - .25 * (ax - 32)); h -= .25 * A * cre * sm(.30, .9, .5 + .5 * np.sin((ax * .55 + y * 1.7) * 1.45 + 2.2 * g(.16, 21))); ru = q['rugoso']; po = g(.50, 31); h -= (.10 + .28 * nariz) * (.5 + ru) * sm(.14, .55, po) * (1 - labio); h += (.14 + .30 * ru) * g(.060, 32, 3) + .12 * ru * g(.28, 33); ra = .5 + .5 * np.sin(x * 2.0 + 2.6 * g(.11, 41)); h -= labio * .24 * sm(.45, .95, ra)
    # ---- lo hondo y el color de siempre (gente_rostro.pinta), y encima lo que de lejos no cabe
    hf = h.reshape(L_, L_); Zf = np.where(ok, z, -45.0).reshape(L_, L_); ho = cl((gaussian_filter(hf, 3.5) - hf) / 1.2, 0, 1).ravel(); gr = cl((gaussian_filter(Zf, 6) - Zf) / 3.0, 0, 1).ravel() * (z > 40); hondo = cl(.85 * ho + .55 * gr, 0, 1); hu = cl(.5 - .5 * hondo + .22 * cl(h, 0, 1), 0, 1); K, _ = RS.pinta(q, S, N0, hu, T_, 10, False, ceja=k.get('ceja'), **qp); v = lambda K, c, w: mez(K, c3(*c), cl(w, 0, 1)); fr = sm(18, 50, z)
    K = mez(K, K * [.90, .83, .80], .70 * sm(-.10, .45, g(.050, 51, 3)) * fr); K = mez(K, K * [1.07, 1.04, 1.0], .55 * sm(.0, .5, g(.085, 52, 3)) * fr); K = K * (1 + .10 * g(.24, 53) * fr + .06 * g(.55, 54) * fr)[:, None]; os2 = os_ * (1 - labio); K = mez(K, K * [.56, .44, .42], .78 * os2); K = mez(K, K * [.66, .54, .54], .50 * hondo * (1 - labio)); K = mez(K, K * 1.10 + .012, .55 * cl(h, 0, 1) * fr)
    sombra = np.exp(-((ojo - 13.5) / 3.2) ** 2) * (z > 50); K = mez(K, K * [.74, .62, .62], .55 * sombra); K, h = SUYO[quien](K, h, v, g, m); K = mez(K, K * [.72, .62, .62], .50 * labio * sm(.62, 1, ra))
    R = (S + N0 * h[:, None]).reshape(L_, L_, 3); dx, dy = np.zeros_like(R), np.zeros_like(R); dx[:, 1:-1] = R[:, 2:] - R[:, :-2]; dy[1:-1] = R[:-2] - R[2:]; N = u_(np.cross(dx, dy).reshape(-1, 3) + 1e-9); corte = (np.maximum(np.abs(dx[..., 2]), np.abs(dy[..., 2])) > 9).ravel() | ~ok; N = np.where(corte[:, None], N0, N); N = np.where((N[:, 2] < .02)[:, None], u_(N * [1, 1, 0] + [0, 0, .05]), N)
    im = lambda a: np.asarray(a).reshape(L_, L_, -1); return N, ok, im(cl(K, 0, 1)), im(np.stack([N[:, 0] * .5 + .5, N[:, 1] * .5 + .5, 1 - hondo], 1))
if __name__ == '__main__':
    V_ = []; ver = next((a[4:] for a in sys.argv if a.startswith('ver=')), None)
    for quien in sys.argv[1].split(','):
        N, ok, K, Q = hace(quien); I = Image.fromarray((cl(np.concatenate([K, Q], 1), 0, 1) * 255 + .5).astype('u1')).resize((L_, L_ // 2), Image.LANCZOS); f = f'{C.RAIZ}/acto1/ui/cara_{quien}.webp'; I.save(f, quality=90, method=6); print(quien, os.path.getsize(f) // 1024, 'KB', flush=True)
        if ver:
            l1, l2 = u_(c3(.75, .40, .55)), u_(c3(-.65, .35, .45)); li = lambda c: np.power(c, 2.2); E = (1.25 * cl(N @ l1, 0, 1)[:, None] * [1.0, .86, .68] + .42 * cl(N @ l2, 0, 1)[:, None] * [.70, .86, 1.0] + .15) * (Q[..., 2].reshape(-1, 1) * .6 + .4); o = np.power(cl(li(K.reshape(-1, 3)) * E * 1.5, 0, 1), 1 / 2.2); o[~ok] = .1; V_.append((o.reshape(L_, L_, 3) * 255).astype('u1')[:, 40:-40][::2, ::2])
    if ver: Image.fromarray(np.concatenate(V_, 1)).save(ver, quality=92)
