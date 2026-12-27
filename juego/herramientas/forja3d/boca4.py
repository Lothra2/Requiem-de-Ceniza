"""El volcán de la Herida, visto desde el pie (ui/escenas3d/a4_boca.ts): un cono con su cráter desportillado por delante, el borde en picos, los barrancos que le abrió el agua (erosión de verdad: gota
por gota) y las coladas de lava que bajan por ellos. Todo en metros del mundo de la toma: la cámara está en el origen y mira hacia +x.   $PY boca4.py   (escribe set_t4_volcan.fj)"""
import sys, os, math, numpy as np
from numba import njit
import forja as f, exportar as ex
from forja import Pieza
CX, CY, RC = 412.0, 130.0, 60.0                                                    # el cráter: dónde está y el radio de su borde
H, X0, Y0 = 1.5, 40.0, -330.0; NX, NY = 330, 460                                    # la rejilla del terreno
dado = np.random.default_rng(44); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
@njit(cache=True, fastmath=True)
def _ru(P):
    o = np.empty(len(P))
    for i in range(len(P)): o[i] = f.ruido(P[i, 0], P[i, 1], P[i, 2])
    return o
def RU(x, y, z): x, y, z = np.broadcast_arrays(np.asarray(x, float), y, z); return _ru(np.stack([x.ravel(), y.ravel(), z.ravel()], 1)).reshape(x.shape)
def cresta(x, y, e, o, s):
    """Ruido de crestas: filos arriba, valles redondos abajo (0 a 1)."""
    a, q, t, w = np.zeros(np.shape(x)), 1.0, 0.0, 1.0
    for k in range(o): n = 1 - np.abs(RU(x / e * 2 ** k, y / e * 2 ** k, s + k * 7.3)) * 1.55; n = np.clip(n, 0, 1) ** 2 * w; a += n * q; t += q; w = np.clip(n * 1.6, 0, 1); q *= 0.52
    return a / t
@njit(cache=True, fastmath=True)
def gotas(Z, n, sem, H):
    """La erosión: cada gota baja por donde más cae, se lleva tierra mientras corre y la suelta cuando se frena."""
    np.random.seed(sem); A, B = Z.shape
    for _ in range(n):
        x, y = np.random.random() * (A - 3) + 1, np.random.random() * (B - 3) + 1; dx = dy = 0.0; v, ag, ca = 1.0, 1.0, 0.0
        for _s in range(70):
            i, j = int(x), int(y); u, w = x - i, y - j; a, b, c, d = Z[i, j], Z[i + 1, j], Z[i, j + 1], Z[i + 1, j + 1]; gx = (b - a) * (1 - w) + (d - c) * w; gy = (c - a) * (1 - u) + (d - b) * u; h = a * (1 - u) * (1 - w) + b * u * (1 - w) + c * (1 - u) * w + d * u * w
            dx = dx * .10 - gx * .90; dy = dy * .10 - gy * .90; l = math.sqrt(dx * dx + dy * dy)
            if l < 1e-6: break
            dx /= l; dy /= l; x2, y2 = x + dx, y + dy
            if x2 < 1 or y2 < 1 or x2 >= A - 2 or y2 >= B - 2: break
            p, q = int(x2), int(y2); r, s = x2 - p, y2 - q; h2 = Z[p, q] * (1 - r) * (1 - s) + Z[p + 1, q] * r * (1 - s) + Z[p, q + 1] * (1 - r) * s + Z[p + 1, q + 1] * r * s; dh = h2 - h; cap = max(-dh, .02) * v * ag * 5.0
            if ca > cap or dh > 0: m = min(dh, ca) if dh > 0 else (ca - cap) * .25; ca -= m
            else: m = -min((cap - ca) * .28, -dh * .8); ca -= m
            Z[i, j] += m * (1 - u) * (1 - w); Z[i + 1, j] += m * u * (1 - w); Z[i, j + 1] += m * (1 - u) * w; Z[i + 1, j + 1] += m * u * w; v = math.sqrt(max(v * v - dh * 1.2, .05)); ag *= .985; x, y = x2, y2
    return Z
def borra(Z, s):
    from scipy.ndimage import gaussian_filter; return gaussian_filter(Z, s / H, mode='nearest')
# ------------------------------------------------------------------ el terreno
x = X0 + np.arange(NX) * H; y = Y0 + np.arange(NY) * H; X, Y = np.meshgrid(x, y, indexing='ij'); dx, dy = X - CX, Y - CY; r = np.hypot(dx, dy); an = np.arctan2(dy, -dx)   # an = 0: hacia la cámara
r2 = r * (1 + .10 * RU(np.cos(an) * 1.6, np.sin(an) * 1.6, .3) + .05 * RU(np.cos(an) * 5, np.sin(an) * 5, 2.3))
# el borde: dos cuernos altos a los costados, el de atrás más alto, y por delante el portillo por donde sale la lava
co = lambda a, w: np.exp(-(((an - a + np.pi) % (2 * np.pi) - np.pi) / w) ** 2)
borde = 196 + 48 * co(-1.32, .42) + 32 * co(.88, .46) + 44 * co(2.75, .8) + 16 * co(-2.4, .5) - 46 * co(-.27, .32) + 9 * RU(np.cos(an) * 3.1, np.sin(an) * 3.1, 5.1) + 7 * RU(np.cos(an) * 8, np.sin(an) * 8, 1.1)
b, L = 46.0, 196.0; fuera = (borde + b) * np.exp(-np.maximum(r2 - RC, 0) / L) - b; dentro = borde - 78 * np.clip(1 - (r2 / RC) ** 2, 0, 1) ** .62; Z = np.where(r2 > RC, fuera, dentro)
cerca = np.exp(-((r2 - RC) / 46) ** 2); lejos = sm(420, 120, r)
Z += (cresta(X, Y, 62, 5, 3.0) - .35) * (12 * lejos + 26 * cerca)                                           # peñas
rad = cresta(an * 60 + 12 * RU(X / 70, Y / 70, 9.0), r * .06, 30, 2, 8.0); Z += (rad - .40) * 26 * sm(RC, RC + 40, r2) * sm(380, 200, r)      # costillas que bajan del borde
for k in range(26):                                                                  # agujas: lo duro que quedó parado en el filo
    a = dado.uniform(-2.6, 2.6); d = RC + dado.normal(4, 9); w = dado.uniform(3.0, 7.0); al = dado.uniform(8, 24) * (1 - .85 * math.exp(-((a + .27) / .45) ** 2)); px, py = CX - math.cos(a) * d, CY + math.sin(a) * d; q = np.hypot((X - px) * dado.uniform(.7, 1.3), (Y - py) * dado.uniform(.7, 1.3)) / w; Z += al * np.clip(1 - q, 0, 1) ** 1.25
Z = gotas(np.ascontiguousarray(Z), 240000, 5, H); q = sm(30, 95, r2 - RC); Z = borra(Z, 1.1) * (1 - q) + borra(Z, 2.6) * q; Z += (cresta(X, Y, 13, 3, 6.0) - .4) * (2.2 + 5.0 * cerca)
Z0 = Z.copy()
# ------------------------------------------------------------------ la lava: baja por donde más cae, con algo de porfía, y se abre en brazos
def baja(px, py, an0, n, w0, w1):
    Zs = borra(Z0, 5.0); P = [(px, py)]; d = np.array([math.cos(an0), math.sin(an0)])
    for k in range(n):
        i, j = (px - X0) / H, (py - Y0) / H
        if not (2 < i < NX - 3 and 2 < j < NY - 3): break
        i, j = int(i), int(j); g = np.array([Zs[i + 1, j] - Zs[i - 1, j], Zs[i, j + 1] - Zs[i, j - 1]]); g = -g / (np.linalg.norm(g) + 1e-9); d = d * .62 + g * .38; d /= np.linalg.norm(d); px += d[0] * 1.6; py += d[1] * 1.6; P.append((px, py))
    P = np.array(P); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return P, s, np.linspace(w0, w1, len(P))
BA = -.27; q = np.linspace(30, RC + 7, 24); boca_ = np.stack([CX - math.cos(BA) * q, CY + math.sin(BA) * q], 1); p_, s_, w_ = baja(*boca_[-1], math.pi - BA, 190, 4.8, 3.0); p_ = np.concatenate([boca_[:-1], p_]); BR = [(p_, np.r_[0, np.cumsum(np.linalg.norm(np.diff(p_, axis=0), axis=1))], np.r_[np.full(23, 4.8), w_])]
def brazo(i, k, an0, n, w0, w1, s0): P, s, w = baja(*BR[i][0][min(k, len(BR[i][0]) - 1)], an0, n, w0, w1); BR.append((P, s + s0 + BR[i][1][min(k, len(BR[i][0]) - 1)], w))
for k, a0, n, w0, w1 in ((30, 1.25, 150, 3.2, 1.8), (48, -1.2, 150, 3.4, 1.8), (76, 1.0, 100, 2.8, 1.5), (92, -1.0, 100, 2.6, 1.4)): brazo(0, k, math.pi - BA + a0, n, w0, w1, 0)
for a0, d, n, w0, w1 in ((-1.02, 9, 120, 1.9, 1.0), (.52, 7, 130, 2.1, 1.1), (-.62, 26, 110, 1.6, .9)): P_, s_, w_ = baja(CX - math.cos(a0) * (RC + d), CY + math.sin(a0) * (RC + d), math.pi - a0, n, w0, w1); BR.append((P_, s_ + 40, w_))      # y tres hilos sueltos que se le escapan por el borde
from scipy.spatial import cKDTree
PT = np.concatenate([b_[0] for b_ in BR]); ST = np.concatenate([b_[1] for b_ in BR]); WT = np.concatenate([b_[2] for b_ in BR]); TT = np.concatenate([np.gradient(b_[0], axis=0) for b_ in BR]); TT /= np.linalg.norm(TT, axis=1)[:, None] + 1e-9; KD = cKDTree(PT)
def lava(px, py):
    """Qué tan adentro de una colada (1 en el medio, 0,5 en la orilla, 0 lejos), a cuántos metros del cráter y a cuántos del medio."""
    q = np.stack([px, py], 1); d, i = KD.query(q, k=3); w = WT[i] * (1 + .25 * RU(px / 9, py / 9, 4.0))[:, None]; u = d / w; j = u.argmin(1); a = np.arange(len(q)); i = i[a, j]; e = q - PT[i]; la = e[:, 0] * -TT[i][:, 1] + e[:, 1] * TT[i][:, 0]; return np.clip(1 - .5 * u[a, j], 0, 1), ST[i] + (e * TT[i]).sum(1), la
c, s, la = (q.reshape(X.shape) for q in lava(X.ravel(), Y.ravel())); Z -= 3.4 * sm(.35, .75, c); Z += 1.3 * np.exp(-((c - .33) / .10) ** 2)          # se hunde en su cauce y le crecen bordes
charca = sm(RC * .72, RC * .52, r2); Z = np.where(charca > 0, Z * (1 - charca) + charca * np.maximum(Z, 142), Z)                                     # el lago del cráter
# ------------------------------------------------------------------ la malla: densa donde el ojo la ve (rayos desde la cámara), y después aligerada
from scipy.ndimage import map_coordinates
de = lambda A, px, py: map_coordinates(A, [(np.asarray(px) - X0) / H, (np.asarray(py) - Y0) / H], order=1, mode='nearest')
NA, NR = 470, 330; ang = np.linspace(-46, 50, NA) * math.pi / 180; ro = 62 + (505 - 62) * np.linspace(0, 1, NR) ** .85; A, RO = np.meshgrid(ang, ro, indexing='ij'); GX, GY = RO * np.cos(A), RO * np.sin(A); ok = (GX > X0 + 2) & (GX < X0 + (NX - 2) * H) & (GY > Y0 + 2) & (GY < Y0 + (NY - 2) * H); GZ = de(Z, GX, GY)
V = np.stack([GX, GY, GZ], -1).reshape(-1, 3); ij = np.arange(NA * NR).reshape(NA, NR); a, b_, c_, d = ij[:-1, :-1], ij[1:, :-1], ij[:-1, 1:], ij[1:, 1:]; T = np.concatenate([np.stack([a, b_, c_], -1).reshape(-1, 3), np.stack([b_, d, c_], -1).reshape(-1, 3)]); T = T[ok.ravel()[T].all(1)]
# lo que ningún ojo de la toma alcanza a ver (detrás de una loma) no hace falta
el = np.arctan2(GZ - 2.0, RO); tope = np.maximum.accumulate(el, 1); ve = (el > tope - .022).ravel(); T = T[ve[T].any(1)]
import fast_simplification as fs
u = np.unique(T); m = np.zeros(len(V), int); m[u] = np.arange(len(u)); V, T = V[u], m[T]; K = V.copy(); ro = np.linalg.norm(V[:, :2], axis=1)[:, None]; K = K / ro ** .75                                # (más cerca, más fino)
v, t = fs.simplify(K.astype(np.float32), T.astype(np.int32), 1 - 66000 / len(T), agg=4); _, i = cKDTree(K).query(v); V = V[i]; T = t; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
gx, gy = np.gradient(Z, H); n = np.stack([-de(gx, V[:, 0], V[:, 1]), -de(gy, V[:, 0], V[:, 1]), np.ones(len(V))], 1); N = n / np.linalg.norm(n, axis=1)[:, None]
q = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = np.where((q[:, 2] < 0)[:, None], T[:, ::-1], T)
c, s, la = lava(V[:, 0], V[:, 1]); lago = de(charca, V[:, 0], V[:, 1]); c = np.maximum(c, lago); P = Pieza('monte', V, N, T, 1, uv=np.stack([s, la], 1), calor=c, var=np.clip(s / 260, 0, 1))
P.ao = np.clip(.62 + (de(Z - borra(Z, 7), V[:, 0], V[:, 1])) / 9 + (de(Z - borra(Z, 22), V[:, 0], V[:, 1])) / 40, .04, 1); P.curva = np.clip(.5 + de(Z - borra(Z, 3), V[:, 0], V[:, 1]) / 5, 0, 1)
# ------------------------------------------------------------------ lo de cerca: basalto en columnas partidas, a los dos lados del cuadro
def columnas(cx, cy, n, a0, al, ra, la, sem):
    """Un manojo de prismas de seis lados, cada uno partido a su alto y un poco ladeado."""
    g = np.random.default_rng(sem); VV, NN, TT_, o = [], [], [], 0
    for k in range(n):
        q = math.sqrt((k + .5) / n); t = k * 2.39996; px, py = cx + math.cos(t) * q * la, cy + math.sin(t) * q * la; R = ra * g.uniform(.8, 1.15); h = al * (1 - .72 * q ** 1.4) * g.uniform(.62, 1.15) + a0; ti = g.normal(0, .05, 2); gi = g.uniform(0, 1.05); tx, ty = g.normal(0, .45, 2); P6 = [(math.cos(gi + i * math.pi / 3) * R * g.uniform(.9, 1.08), math.sin(gi + i * math.pi / 3) * R * g.uniform(.9, 1.08)) for i in range(6)]; niv = [-1.0, *np.sort(g.uniform(.1, .95, 3)) * h, h]
        eje = lambda z: np.array([px + ti[0] * z, py + ti[1] * z]); base = o
        for i in range(6):
            a, b = P6[i], P6[(i + 1) % 6]; nn = np.array([a[1] - b[1], b[0] - a[0], 0.0]) * -1; nn /= np.linalg.norm(nn)
            for z in niv:
                for p in (a, b): zz = z + (tx * p[0] + ty * p[1] if z == h else 0); e = eje(z); k_ = 1 + .05 * math.sin(z * 7 + i); VV.append((e[0] + p[0] * k_, e[1] + p[1] * k_, zz)); NN.append(nn)
            m_ = len(niv); o0 = base + i * m_ * 2
            for z in range(m_ - 1): q0 = o0 + z * 2; TT_ += [(q0, q0 + 1, q0 + 2), (q0 + 1, q0 + 3, q0 + 2)]
        o = len(VV); e = eje(h); nn = np.array([-tx, -ty, 1.0]); nn /= np.linalg.norm(nn); VV.append((e[0], e[1], h)); NN.append(nn)
        for p in P6: VV.append((e[0] + p[0], e[1] + p[1], h + tx * p[0] + ty * p[1])); NN.append(nn)
        TT_ += [(o, o + 1 + i, o + 1 + (i + 1) % 6) for i in range(6)]; o = len(VV)
    VV, NN, TT_ = np.array(VV), np.array(NN), np.array(TT_); q = np.cross(VV[TT_[:, 1]] - VV[TT_[:, 0]], VV[TT_[:, 2]] - VV[TT_[:, 0]]); mal = (q * NN[TT_[:, 0]]).sum(1) < 0; TT_[mal] = TT_[mal][:, ::-1]; return VV, NN, TT_
L_ = [columnas(17.5, -14.6, 34, 1.4, 11.2, .62, 4.2, 3), columnas(26, 21.5, 30, 1.4, 13.0, .80, 4.6, 8), columnas(38, -36, 26, 1.4, 19.0, 1.1, 6.0, 5)]; o = 0; VV, NN, TT_ = [], [], []
for a, b_, c_ in L_: VV.append(a); NN.append(b_); TT_.append(c_ + o); o += len(a)
VV = np.concatenate(VV); C = Pieza('cerca', VV, np.concatenate(NN), np.concatenate(TT_), 2, uv=np.stack([np.arctan2(VV[:, 1], VV[:, 0]) * 20, VV[:, 2]], 1)); C.poca = 1
for q in (P, C): q.huesos = np.zeros((len(q.V), 4), int); q.pesos = np.tile([1.0, 0, 0, 0], (len(q.V), 1))
if __name__ == '__main__':
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/set_t4_volcan.fj'), [P, C], [dict(n='raiz', p=[0, 0, 0], a=-1)])
    if len(sys.argv) > 1:                                                             # un vistazo sin la tarjeta: lo que ve la cámara, con la luz de la boca
        from PIL import Image
        W, Hh = 1280, 720; pi, t = math.radians(35), math.tan(math.radians(26)); fw, up = np.array([math.cos(pi), 0, math.sin(pi)]), np.array([-math.sin(pi), 0, math.cos(pi)]); I = np.zeros((Hh, W, 3)); zb = np.full((Hh, W), 1e9); Ld = np.array([.72, .12, .68]); Ld /= np.linalg.norm(Ld)
        for q in (P, C):
            e = q.V - [0, 0, 2.0]; zz = e @ fw; sx = W / 2 + e[:, 1] / zz / t * Hh / 2; sy = Hh / 2 - (e @ up) / zz / t * Hh / 2; co_ = np.clip(q.N @ Ld, 0, 1)[:, None] * np.array([1, .45, .2]) * .8 * q.ao[:, None] + .06 + (q.calor[:, None] > .5) * np.array([1., .35, .05]) * (1 if q is P else 0)
            for a, b_, c_ in q.T:
                X_, Y_ = sx[[a, b_, c_]], sy[[a, b_, c_]]
                if zz[[a, b_, c_]].min() < 1 or X_.max() < 0 or X_.min() > W or Y_.max() < 0 or Y_.min() > Hh: continue
                x0, x1, y0, y1 = max(int(X_.min()), 0), min(int(X_.max()) + 2, W), max(int(Y_.min()), 0), min(int(Y_.max()) + 2, Hh); gx_, gy_ = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); D = (Y_[1] - Y_[2]) * (X_[0] - X_[2]) + (X_[2] - X_[1]) * (Y_[0] - Y_[2])
                if abs(D) < 1e-9: continue
                l0 = ((Y_[1] - Y_[2]) * (gx_ - X_[2]) + (X_[2] - X_[1]) * (gy_ - Y_[2])) / D; l1 = ((Y_[2] - Y_[0]) * (gx_ - X_[2]) + (X_[0] - X_[2]) * (gy_ - Y_[2])) / D; l2 = 1 - l0 - l1; zq = l0 * zz[a] + l1 * zz[b_] + l2 * zz[c_]; m_ = (l0 >= -.01) & (l1 >= -.01) & (l2 >= -.01) & (zq < zb[y0:y1, x0:x1]); zb[y0:y1, x0:x1][m_] = zq[m_]; I[y0:y1, x0:x1][m_] = (l0[..., None] * co_[a] + l1[..., None] * co_[b_] + l2[..., None] * co_[c_])[m_]
        Image.fromarray((np.clip(I, 0, 1) ** (1 / 1.9) * 255).astype(np.uint8)).save(sys.argv[1])
