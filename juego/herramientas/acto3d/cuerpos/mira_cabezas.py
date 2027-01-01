"""Las caras de la gente sin armar el cuerpo ni abrir el navegador, con la luz de la charla (la vela a la derecha, lo frío de atrás): PY mira_cabezas.py <salida.png> brannoc,ysolde [vistas=0,38] [niveles=2] [K=356] [mag=3] [col=6] [abre=0] [cierra=0] [viejo=1]
`K`: puntos del dibujo por metro (356 es un PC a 1920). `K` más alto y `mag=1`, para ver el detalle. Con un `.c3d` o `viejo=1`, el cuerpo ya escrito."""
import os, sys, math, importlib
os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
from PIL import Image
import gente as G, comun_cuerpos as C, leer_c3d as LC
from comun_cuerpos import qmat, qmul, qeje, u_
lin = lambda c: c * c * (c * .305306 + .682171) + c * .012523; aces = lambda x: np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)
B4 = np.array([[((((((x ^ y) & 1) << 3) | ((y & 1) << 2) | ((x ^ y) & 2) | ((y & 2) >> 1)) + .5) / 16) for x in range(4)] for y in range(4)])
def luz(V, N, K_, M, ao, T, yaw=0.0, pit=0.0, K=356.0, w=110, h=130, cy=.43, tono=1, fondo=(.115, .135, .150)):
    """Un busto ya en el sentido de la cabeza (metros, los ojos en 0) alumbrado como en mesa_piedra.ts (F_HEROE y F_FIN)."""
    a, b, c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)), math.cos(math.radians(pit)), math.sin(math.radians(pit)); Rt = np.array([[1, 0, 0], [0, c, -s], [0, s, c]]) @ np.array([[a, 0, b], [0, 1, 0], [-b, 0, a]]); L, Nl = V @ Rt.T, N @ Rt.T; D = 2.92; f = D / (D - L[:, 2]); P = np.stack([w / 2 + L[:, 0] * f * K, h * cy - L[:, 1] * f * K, -L[:, 2] * 1000], 1); T = T[(L[T][:, :, 1] > -.46).any(1)]
    def ras(P, T, w, h): Z = np.full((h, w), 1e9); I = np.full((h, w), -1, np.int64); B = np.zeros((h, w, 2)); C._raster(P, T, w, h, Z, I, B, np.ones(len(T), bool)); return Z, I, B
    Z, I, B = ras(P, T, w, h); y, x = np.nonzero(I >= 0); t = T[I[y, x]]; b = B[y, x]; W = np.stack([1 - b[:, 0] - b[:, 1], b[:, 0], b[:, 1]], 1); z = lambda A: np.einsum('pk,pkc->pc', W, A[t]) if A.ndim == 2 else np.einsum('pk,pk->p', W, A[t])
    g = np.cross(L[t[:, 1]] - L[t[:, 0]], L[t[:, 2]] - L[t[:, 0]]); n = u_(z(Nl)); p = z(L); v = u_(np.array([0, 0, D]) - p); n = np.where(((g * v).sum(1) < 0)[:, None], -n, n); co = np.round(np.clip(z(K_), 0, 1) * 255) / 255; m = z(M); a = z(ao)
    alb = lin(co); alb /= (1 + alb.max(1) * .40)[:, None]; asp, met, pas, bri = np.clip(m[:, 0], .08, 1), m[:, 1], m[:, 2], m[:, 3]; al = asp * asp; UM = 1 / .0393; f0 = .04 * (1 - met)[:, None] + alb * met[:, None]; dif = alb * (1 - met)[:, None]; c0 = np.array([.24, .33, .50]); rel, lunaC = np.array([.13, .10, .08]) + .09 * c0, .85 * c0; ciel, suel = np.array([.090, .102, .134]), np.array([.060, .042, .036])
    E = (suel + (ciel - suel) * (n[:, 1] * .5 + .5)[:, None]) * (1.10 * a)[:, None] + rel * ((np.maximum((n * v).sum(1), 0) * .65 + .35) * a)[:, None]; S = np.zeros_like(E); uCol = np.array([3.0, 1.62, .76])
    for lu, fu, som in ((np.array([11.4, -4.5, 6.4]), 1.62, True), (np.array([14.6, -4.1, 15.9]), .80, False)):
        q = lu - p * UM; l2 = (q ** 2).sum(1); Ln = q / np.sqrt(l2)[:, None]; kk = fu / (1 + l2 / 128); nl = (n * Ln).sum(1); s = np.ones(len(p))
        if som:
            d = u_(lu); xx = u_(np.cross([0, 1, 0], d)); yy = np.cross(d, xx); s_ = 620; Q = np.stack([L @ xx * 1500 + s_ / 2, -(L @ yy) * 1500 + s_ / 2, -(L @ d) * 1000], 1); Zs = ras(Q, T, s_, s_)[0]; pp = p + n * .0035; qx, qy, qz = pp @ xx * 1500 + s_ / 2, -(pp @ yy) * 1500 + s_ / 2, -(pp @ d) * 1000; s = np.zeros(len(p)); tr = B4[y % 4, x % 4] * 6.283
            for i in range(9): r = math.sqrt((i + .5) / 9) * 5.5; an = tr + i * 2.399; s += Zs[np.clip((qy + np.sin(an) * r).astype(int), 0, s_ - 1), np.clip((qx + np.cos(an) * r).astype(int), 0, s_ - 1)] > qz - 2.0
            s /= 9
        k2 = (np.maximum(nl * .90 + .10, 0) + pas * np.maximum(-nl * .5 + .15, 0)) * (.16 + .84 * s); E += uCol * (kk * k2 * (.5 + .5 * a) * .80)[:, None]; H = u_(Ln + v); nh = np.maximum((n * H).sum(1), 0); a2 = np.maximum(al, .016); gg = a2 * a2 / (math.pi * (nh * nh * (a2 * a2 - 1) + 1) ** 2); S += uCol * (kk * s * np.maximum(nl, 0) * np.minimum(gg * .25, 4))[:, None] * (f0 + (1 - f0) * ((1 - np.maximum((v * H).sum(1), 0)) ** 5)[:, None]); R = 2 * (n * v).sum(1)[:, None] * n - v; S += uCol * (kk * .16 * np.maximum((R * Ln).sum(1), 0) ** (22 - 19 * asp) * (.5 + 1.9 * met) * a)[:, None] * f0
    nl = np.maximum(n @ u_(np.array([.46, .52, .42])), 0); fr = (1 - np.maximum((n * v).sum(1), 0)) ** 2.4; E += lunaC * (nl * a * 1.1)[:, None]; S += lunaC * (fr * (.35 + nl) * 1.5 * a)[:, None]; E *= (1.18 / (1 + E.max(1) * .20))[:, None]; c = dif * E + S + f0 * met[:, None] * E * .55 + alb * (bri * 6)[:, None]
    c = aces(c * 1.15) ** (1 / 2.2); c = c + (c * c * (3 - 2 * c) - c) * .40; c = np.maximum(c - .010, 0) / .990; t_ = B4[y % 4, x % 4] - .5; Lm = c.max(1)
    if tono: c = np.floor(c * np.where(Lm > .001, np.floor(Lm * 26 + t_ + .5) / 26 / np.maximum(Lm, 1e-6), 0)[:, None] * 48 + (t_ * .55 + .5)[:, None]) / 48
    im = np.tile(np.array(fondo), (h, w, 1)); im[y, x] = np.clip(c, 0, 1); return (im * 255).astype('u1')
def nueva(id_, nivel=2, grupos=(1,)):
    """La cabeza recién esculpida (gente_cabezas.py), con el gorro que le ponga su archivo (`gorro(p, q)`)."""
    m = importlib.import_module(id_); import gente_cabezas as CZ; p = m.persona(); p.cuelgan = {}; q = getattr(CZ, id_)(p); getattr(m, 'gorro', lambda p, q: 0)(p, q); p.cuaja(); return p, q
def busto(p, q, nivel=2, abre=0.0, cierra=0.0):
    V, N, T, K, M, ao, o = [], [], [], [], [], [], 0; i = p.esq.i; h, R, k = q['h'], q['R'], q['k']
    for m in p.L:
        if m.nivel not in ((None, 0, 2) if nivel == 2 else (None, nivel)): continue
        j = m.jf if nivel == 2 and getattr(m, 'jf', None) is not None else m.j; v, n, t = j[0], j[1], j[2]; t = C.liviana_de(v, t, j[3], max(4, int(len(t) * m.liviana)))[0] if nivel == 1 and m.nivel is None and m.liviana < 1 else t
        for hu, a, ori in (('quijada', abre, h(np.array([0, -.014, -.004]))), ('parpado_l', cierra, h(np.array([.0325, -.004, .0652]))), ('parpado_r', cierra, h(np.array([.0325, -.004, .0652]), -1))):
            if a: w = (j[8] * (j[7] == i[hu])).sum(1)[:, None]; c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); g = R @ np.array([[1, 0, 0], [0, c, -s], [0, s, c]]) @ R.T; v = v * (1 - w) + ((v - ori) @ g.T + ori) * w; n = n * (1 - w) + (n @ g.T) * w
        V.append(v); N.append(n); T.append(t + o); K.append(j[4]); M.append(j[5]); ao.append(j[6]); o += len(v)
    V, N, T, K, M, ao = (np.concatenate(x) for x in (V, N, T, K, M, ao)); return (V - h(np.zeros(3))) @ R / 1.0, N @ R, K, M, ao, T
def escrito(ruta, nivel=2, abre=0.0, cierra=0.0, grupos=(1,)):
    """La cara de un `.c3d` ya escrito, en su reposo."""
    c = LC.Cuerpo(ruta); H = [x['n'] for x in c.j['huesos']]; nv = nivel if nivel < 2 else (2 if len(c.lods) > 2 else 0); T = c.lods[nv][c.vale(nv, grupos)]; P, Q = c.esq.mundo(); R = qmat(Q); a, b = P[H.index('parpado_l')], P[H.index('parpado_r')]; Gq = R[H.index('quijada')]; k = np.linalg.norm(a - b) / .065; o = (a + b) / 2 + Gq[:, 1] * .0040 * k - Gq[:, 2] * .0652 * k; q = c.esq.q.copy()
    for h, x in (('quijada', abre), ('parpado_l', cierra), ('parpado_r', cierra)):
        if x: i = H.index(h); q[i] = qmul(q[i], qeje(np.array([1.0, 0, 0]), math.radians(x)))
    V, N = c.pose(q); return (V - o) @ Gq, N @ Gq, c.C[:, :3], c.M, c.C[:, 3], T
if __name__ == '__main__':
    sal, ids = sys.argv[1], sys.argv[2].split(','); o = dict(x.split('=') for x in sys.argv[3:]); F = lambda k, d: [float(x) for x in o.get(k, d).split(',')]; vis, niv, K, mag, w, h, col = F('vistas', '0,38'), [int(x) for x in F('niveles', '2')], float(o.get('K', 356)), int(o.get('mag', 3)), int(o.get('an', 100)), int(o.get('al', 125)), int(o.get('col', 6)); H = []
    for i in ids:
        if not (i.endswith('.c3d') or o.get('viejo')): p, q = nueva(i)
        for n in niv:
            B = escrito(i, n, *(float(o.get(k, 0)) for k in ('abre', 'cierra'))) if i.endswith('.c3d') or o.get('viejo') else busto(p, q, n, *(float(o.get(k, 0)) for k in ('abre', 'cierra')))
            for v in vis: im = Image.fromarray(luz(*B, yaw=v, K=K, w=w, h=h, tono=int(o.get('tono', 1)), cy=float(o.get('cy', .43)))); H.append(im.resize((w * mag, h * mag), Image.NEAREST))
    S = Image.new('RGB', (col * (w * mag + 3), ((len(H) + col - 1) // col) * (h * mag + 3)))
    for k, im in enumerate(H): S.paste(im, ((k % col) * (w * mag + 3), (k // col) * (h * mag + 3)))
    S.save(sal); print(sal, S.size)
