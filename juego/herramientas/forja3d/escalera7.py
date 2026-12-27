"""La Escalera al Trono, apagada (los finales: ui/escenas3d/fin_baja.ts): un tramo curvo de ocho escalones de mármol gastado con su pretil roto, un trozo labrado y un tambor de columna que flotan.
    $PY escalera7.py <tramo|trozo|tambor>[,...] [foto]
El tramo va en coordenadas de su arco: el centro en (0, 0), arranca en (RC, 0) hacia +y y baja HU por escalón."""
import sys, math, numpy as np
from numba import njit
import forja as f, escenarios as e
from forja import une, quita, bola, huevo, hueso, caja, suave, giro, fbm, ruido, celdas, malla_sdf, Pieza
from escenarios import h1, tubo, junta
RC, HU, PA, N, AN = 5.2, 0.165, 0.38, 8, 2.15                                                                                      # radio del medio, contrahuella, huella, escalones y medio ancho
@njit(cache=True, fastmath=True)
def _polar(x, y): r = math.sqrt(x * x + y * y); return r, math.atan2(y, x) * RC
@njit(cache=True, fastmath=True)
def tramo(x, y, z):
    r, s = _polar(x, y); q = r - RC; L = N * PA; d = 9.0; k0 = math.floor(s / PA)
    roe = 0.050 * fbm(x * 2.2, y * 2.2, z * 2.2, 4); gas = 0.022 * suave(1.35, 0.0, abs(q)) * (0.6 + 0.8 * (ruido(q * 1.3, s * 0.4, 3.0) + 0.5))      # gastado por donde se pisa
    for j in range(-1, 3):
        k = k0 + j
        if k < 0 or k >= N: continue
        i = int(k) + 40; zt = -HU * (k + 1) + 0.012 * (h1(i) - 0.5); a, b = s - (k * PA - 0.035), (k + 1) * PA + 0.20 - s; w = AN + 0.05 * (h1(i + 9) - 0.5)
        la = 0.92 + 0.5 * h1(i + 17); u = q / la + h1(i + 3); m = math.floor(u); ju = (0.5 - abs(u - m - 0.5)) * la                                  # las losas de cada escalón y su junta
        h = zt - gas - 0.018 * (h1(i * 13 + int(m)) - 0.5) - 0.020 * suave(0.012, 0.0, ju); c = max(-a, -b, z - h, zt - 0.52 - z, abs(q) - w); e1, e2 = max(-a + 0.030, 0.0), max(z - h + 0.030, 0.0); c = max(c, math.sqrt(e1 * e1 + e2 * e2) - 0.030)
        c1, c2, p = celdas(q * 1.9 + 7, s * 1.9, z * 1.5 + k * 3, 4); ro = suave(0.16, 0.0, a + 0.75 * (h - z)) * suave(0.56, 0.80, h1(p % 211)) * 0.16; c = max(c, -(max(a, 0.0) + max(h - z, 0.0)) * 0.7 + ro)   # cantos rotos
        d = min(d, c)
    zs = -HU * (s / PA + 0.5)
    # lo de abajo: la obra arrancada del suelo, con su cascajo colgando
    pa = 0.50 + 0.55 * (1 - (q / AN) ** 2) * (0.5 + 1.1 * (fbm(x * 0.9, y * 0.9, 2.0, 3) + 0.4)); c1, c2, p = celdas(x * 2.3, y * 2.3, z * 2.3, 6); ba = max(abs(q) - AN + 0.10 + 0.25 * suave(-0.4, -1.3, z - zs), zs - pa - z, z - zs + 0.26, -s, s - L) + 0.10 - 0.16 * suave(0.0, 0.40, c2 - c1); d = min(d, max(ba, z - zs + 0.18))
    # el pretil: zócalo, cuerpo calado con arquitos y su pasamanos; roto a tramos
    for sg in (-1.0, 1.0):
        w = q - sg * (AN + 0.02); t = z - zs; g = max(abs(w) - 0.130, t - 0.44, -0.75 - t, -s, s - L); g = min(g, max(abs(w) - 0.175, abs(t - 0.44) - 0.055, -s, s - L), max(abs(w) - 0.165, abs(t - 0.02) - 0.050, -s, s - L)); u = (s / 0.38) % 1.0 - 0.5
        ar = max(abs(u) * 0.38 - 0.110, abs(t - 0.20) - 0.115) if t < 0.25 else math.sqrt((u * 0.38) ** 2 + (t - 0.25) ** 2) - 0.110; g = max(g, -max(ar, 0.045 - abs(w) * sg * 0.0 - abs(w) + 0.0)); fa = 0.62 * (ruido(s * 0.55 + sg * 3.7, 1.0, sg * 5) + 0.5) + 0.16 * ruido(s * 3.1, t * 3.1, sg * 2.0); g = max(g, (t - 0.10 - 0.62 * suave(0.62, 0.36, fa)) * 0.7); d = min(d, g)
    return d + 0.010 * fbm(x * 9, y * 9, z * 9, 3) + 0.5 * max(0.0, roe - 0.012)
@njit(cache=True, fastmath=True)
def trozo(x, y, z):                                                                                                                # un pedazo de cornisa con su moldura
    d = caja(x, y, z, 0, 0, 0, 0.62, 0.30, 0.22, 0.015); d = min(d, max(math.sqrt((y + 0.30) ** 2 + (z - 0.13) ** 2) - 0.075, abs(x) - 0.62)); d = quita(d, max(math.sqrt((y + 0.33) ** 2 + (z + 0.05) ** 2) - 0.085, abs(x) - 0.7), 0.01); u = (x / 0.15) % 1.0 - 0.5; d = quita(d, max(abs(u) * 0.15 - 0.045, abs(z + 0.17) - 0.05, y + 0.26), 0.006)
    c1, c2, p = celdas(x * 1.6 + 3, y * 1.6, z * 1.6, 9); d = max(d, (x * 0.86 + y * 0.35 + z * 0.36) - 0.36 - 0.14 * suave(0.0, 0.5, c2 - c1)); d = max(d, (-x * 0.80 + y * 0.5 - z * 0.33) - 0.44 - 0.12 * suave(0.0, 0.5, c2 - c1)); return d + 0.012 * fbm(x * 6, y * 6, z * 6, 4)
@njit(cache=True, fastmath=True)
def tambor(x, y, z):
    a = math.atan2(y, x); r = math.sqrt(x * x + y * y); u = (a / 6.28318 * 20) % 1.0 - 0.5; R = 0.43 - 0.040 * (1 - (2 * u) ** 2); c1, c2, p = celdas(x * 2.0, y * 2.0, z * 1.4 + 4, 3); d = max(r - R, abs(z) - 0.58); d = max(d, (z * 0.82 + x * 0.57) - 0.42 - 0.16 * suave(0.0, 0.5, c2 - c1)); return d + 0.010 * fbm(x * 7, y * 7, z * 7, 4)
def hacer(n):
    if n == 'tramo':
        A = N * PA / RC; V, M, T = malla_sdf(tramo, ((2.55 * math.cos(A) - 0.3, -0.04, -2.75), (7.75, 7.75 * math.sin(A) + 0.1, 0.42)), 0.0235, 95000, L=1.6); r = np.hypot(V[:, 0], V[:, 1]); s = np.arctan2(V[:, 1], V[:, 0]) * RC; q = r - RC; t = V[:, 2] + HU * (s / PA + 0.5); oro = np.clip(1 - np.abs(t - 0.435) / 0.022, 0, 1) * (np.abs(np.abs(q) - AN) > 0.10) * (np.abs(q) < AN + 0.3)
        return [Pieza('marmol', V, M, T, 17, uv=np.stack([q, s], 1), calor=oro)]
    if n == 'trozo': V, M, T = malla_sdf(trozo, ((-0.75, -0.48, -0.36), (0.75, 0.40, 0.34)), 0.0125, 22000); return [Pieza('trozo', V, M, T, 17, uv=V[:, [0, 2]])]
    if n == 'tambor': V, M, T = malla_sdf(tambor, ((-0.5, -0.5, -0.66), (0.5, 0.5, 0.66)), 0.0115, 22000); return [Pieza('tambor', V, M, T, 17, uv=V[:, [0, 2]])]
    raise SystemExit('no conozco ' + n)
e_hacer = e.hacer; e.hacer = lambda n: hacer(n[3:]) if n.startswith('v7_') else e_hacer(n)
VISTAS = {'tramo': ((9.5, 6.8, 2.2), (4.6, 1.5, -0.9)), 'trozo': ((-0.8, -2.2, 0.9), (0, 0, 0)), 'tambor': ((1.2, -2.4, 0.9), (0, 0, 0))}
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        L = e.guardar('v7_' + n); print(n, sum(len(p.V) for p in L), flush=True)
        if len(sys.argv) > 2: e.foto(L, 'v7_' + n, *VISTAS[n])
