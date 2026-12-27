"""La sala del Trono del acto 7 (ui/escenas3d/a7_cae.ts): el piso de losas de mármol rajado con el oro en las juntas, y las gradas anchas del trono, rotas.
    $PY trono7.py <piso|gradas>[,...] [foto]"""
import sys, math, numpy as np
from numba import njit
import forja as f, escenarios as e
from forja import une, quita, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza
from escenarios import h1
R_PISO = 9.2
@njit(cache=True, fastmath=True)
def losas(x, y):
    """Alto del piso y cuánto falta para la junta: placas grandes que se hundieron, se ladearon o se partieron otra vez."""
    a, b = x + .42 * ruido(x * .55, y * .55, 1.0), y + .42 * ruido(x * .55, y * .55, 9.0); c1, c2, p = celdas(a * .82, b * .82, .5, 21); q = int(p * 9973) % 997; ju = (c2 - c1) / .82
    f1, f2, p2 = celdas(a * 2.3 + 4, b * 2.3, .5, 33); rota = h1(q + 5) > .52; j2 = (f2 - f1) / 2.3 if rota else 9.0; r = math.sqrt(x * x + y * y)
    h = .075 * (h1(q) - .62) + (x * (h1(q + 1) - .5) + y * (h1(q + 2) - .5)) * .012; h += .030 * (h1(int(p2 * 9973) % 991) - .5) if rota else 0.0; h -= .10 * suave(R_PISO - 2.6, R_PISO, r) + .055 * suave(.13, 0.0, ju) + .034 * suave(.055, 0.0, j2)
    return h + .010 * fbm(x * 2.6, y * 2.6, 2.0, 3) + .0045 * fbm(x * 11, y * 11, 5.0, 3), min(ju, j2 * 1.6)
@njit(cache=True, fastmath=True)
def piso(x, y, z): h, j = losas(x, y); r = math.sqrt(x * x + y * y); return max((z - h) * .80, -.34 - z, r - R_PISO + .55 * ruido(x * .7, y * .7, 3.0))
@njit(cache=True, fastmath=True)
def gradas(x, y, z):
    """Seis escalones anchos (suben hacia -y), gastados en el medio y mordidos en los cantos."""
    d = 9.0
    for k in range(6):
        an = 3.35 - .22 * k; y0 = -.52 * k; h = .20 * (k + 1); w = x / .92 + h1(k + 3); m = math.floor(w); ju = (.5 - abs(w - m - .5)) * .92; i = int(m) + 40 + 17 * k
        zt = h - .016 * (h1(i) - .3) - .030 * suave(1.5, 0.0, abs(x)) - .020 * suave(.016, 0.0, ju); c = max(abs(x) - an + .10 * ruido(z * 3, k * 2.0, x), y - y0, z - zt, -.05 - z); e1, e2 = max(y - y0 + .028, 0.0), max(z - zt + .028, 0.0); c = max(c, math.sqrt(e1 * e1 + e2 * e2) - .028)
        c1, c2, p = celdas(x * 1.7 + 3, y * 1.7 + k * 5, z * 1.7, 14); ro = suave(.24, 0.0, (y0 - y) + (zt - z)) * suave(.52, .78, h1(int(p * 9973) % 211)) * .20; c = max(c, -((y0 - y) + (zt - z)) * .7 + ro); d = min(d, c)
    return max(d, y - .1, -4.1 - y) + .008 * fbm(x * 8, y * 8, z * 8, 3)
def hacer(n):
    if n == 'piso':
        V, M, T = malla_sdf(piso, ((-R_PISO - .1, -R_PISO - .1, -.36), (R_PISO + .1, R_PISO + .1, .16)), .034, 120000, L=1.6); L = np.array([losas(x, y)[1] for x, y, _ in V]); r = np.hypot(V[:, 0], V[:, 1]); an = np.arctan2(V[:, 1], V[:, 0]); ray = np.abs(np.sin(an * 3.5 + .8 * np.sin(r * .9))) ** .5
        return [Pieza('piso', V, M, T, 17, uv=V[:, :2], calor=np.clip(1 - L / .060, 0, 1) * np.clip(1.25 - ray, 0, 1) * np.clip((R_PISO - 1.5 - r) / 3, 0, 1))]
    if n == 'gradas': V, M, T = malla_sdf(gradas, ((-3.6, -3.9, -.06), (3.6, .12, 1.34)), .024, 60000, L=1.5); return [Pieza('gradas', V, M, T, 17, uv=V[:, [0, 2]])]
    raise SystemExit('no conozco ' + n)
e_hacer = e.hacer; e.hacer = lambda n: hacer(n[3:]) if n.startswith('t7_') else e_hacer(n)
VISTAS = {'piso': ((3.5, -7.5, 3.4), (0, 0, 0)), 'gradas': ((3.0, 7.0, 2.6), (0, -1.4, .5))}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = e.guardar('t7_' + n); print(n, sum(len(p.V) for p in L), flush=True)
        if len(sys.argv) > 2: e.foto(L, 't7_' + n, *VISTAS[n])
