"""La Herida del medio de la sala de Ozmaren (desde su fase 2): una raja en la roca abierta como carne, con la brasa viva en el fondo. Está dibujada con la mirada del juego (dos a uno, 22,63 puntos por casilla
a lo largo de la pantalla) y con su hondo de verdad: la pared de atrás se ve, el labio de adelante la tapa.
    $PY ozmaren_herida.py [foto]      sale a public_prueba/mov/forja/herida_oz.webp y herida_oz.json
Son dos capas por cuadro: lo que tapa (la roca y la carne con la luz de la sala) y lo que suma (la brasa y lo que ella alumbra), así el juego la hace latir. Cuadros: `abre` (de cerrada a abierta, en el cambio
de fase), `late` (la que respira) y `blanca` (la de la fase 3, con el corazón al blanco)."""
import sys, os, math, json, numpy as np
from numba import njit, prange
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQUI, '../../public_prueba/mov/forja'); TMP = '/tmp/w/forja/ozmaren'
ANCHO, ALTO, MX, MY = 288, 136, 144, 74           # el cuadro y dónde cae el medio de la sala
SX, SQ, SZ = 22.627, 11.314, 19.6                  # puntos por casilla: a lo largo, hacia la cámara y de alto
L, W, HONDO = 3.25, 1.70, 0.92                     # medio largo, medio ancho y cuánto baja (casillas)
@njit(cache=True, fastmath=True)
def h1(i): v = math.sin(i * 127.1 + 311.7) * 43758.5453; return v - math.floor(v)
@njit(cache=True, fastmath=True)
def h2(i, j, s): return h1(i * 57.0 + j * 113.0 + s * 19.0 + 4000.0)
@njit(cache=True, fastmath=True)
def ru(x, y, s):
    i, j = math.floor(x), math.floor(y); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); a, b, c, d = h2(i, j, s), h2(i + 1, j, s), h2(i, j + 1, s), h2(i + 1, j + 1, s); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1
@njit(cache=True, fastmath=True)
def fb(x, y, s, n=4):
    a, t, r = 0.5, 0.0, 0.0
    for k in range(n): t += a * ru(x, y, s + k * 3.0); r += a; x, y, a = 1.6 * x + 1.2 * y + 7.3, 1.6 * y - 1.2 * x + 3.1, a * 0.5
    return t / r
@njit(cache=True, fastmath=True)
def ss(a, b, x): t = min(1.0, max(0.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
@njit(cache=True, fastmath=True)
def celda(x, y, s):
    """Distancia al borde de la placa, su azar y su medio."""
    ix, iy = math.floor(x), math.floor(y); b, mx, my, gi, gj = 99.0, 0.0, 0.0, 0.0, 0.0
    for i in range(-1, 2):
        for j in range(-1, 2):
            a, c = ix + i, iy + j; px, py = a + 0.1 + 0.8 * h2(a, c, s), c + 0.1 + 0.8 * h2(a, c, s + 1); d = (px - x) ** 2 + (py - y) ** 2
            if d < b: b, mx, my, gi, gj = d, px, py, a, c
    e = 9.0
    for i in range(-2, 3):
        for j in range(-2, 3):
            if i == 0 and j == 0: continue
            a, c = gi + i, gj + j; px, py = a + 0.1 + 0.8 * h2(a, c, s), c + 0.1 + 0.8 * h2(a, c, s + 1); nx, ny = px - mx, py - my; l = math.sqrt(nx * nx + ny * ny) + 1e-9; e = min(e, ((mx + px) * 0.5 - x) * nx / l + ((my + py) * 0.5 - y) * ny / l)
    return e, h2(gi, gj, s + 2), mx, my
@njit(cache=True, fastmath=True)
def eje(s): return 0.20 * math.sin(s * 1.25 + 0.6) + 0.09 * math.sin(s * 3.1 + 2.0)
@njit(cache=True, fastmath=True)
def ancho(s, lado, ab):
    """Medio ancho de la boca a la altura s, hacia atrás (lado -1) o hacia la cámara (1): a dentelladas, nunca un huso liso."""
    u = abs(s) / (L * (0.55 + 0.45 * ab))
    if u >= 1: return 0.0
    return W * ab * (1 - u ** 2.2) ** 0.85 * (1 + 0.20 * ru(s * 1.5, lado * 7.0, 1.0) + 0.16 * ru(s * 3.6, lado * 5.0 + 2, 4.0) + 0.10 * abs(ru(s * 8.0, lado * 3.0 + 5, 7.0)))
@njit(cache=True, fastmath=True)
def fuera(s, q, ab):
    """Cuánto falta para la boca (casillas, negativo adentro)."""
    d = q - eje(s); la = 1.0 if d > 0 else -1.0; w = ancho(s, la, ab); a = abs(d) - w; e = max(0.0, abs(s) - L * (0.55 + 0.45 * ab)); return math.sqrt(max(a, 0.0) ** 2 + e * e) if (a > 0 or e > 0) else a
@njit(cache=True, fastmath=True)
def terreno(s, q, ab, t):
    """Alto del piso (casillas), de qué es (0 roca, 1 carne, 2 brasa) y cuánto arde su grieta."""
    d = fuera(s, q, ab); o1, o2 = 0.30 * ru(s * 0.9, q * 0.9, 3.0) + 0.07 * ru(s * 4.0, q * 4.0, 5.0), 0.30 * ru(s * 0.9 + 5, q * 0.9, 3.0) + 0.07 * ru(s * 4.0 + 5, q * 4.0, 5.0); e, az, mx, my = celda(s * 0.72 + o1, q * 0.80 + o2, 2.0); e /= 0.76
    if d > 0:                                                                                                        # la roca: placas que la herida levantó y dejó torcidas, más cuanto más cerca
        k = math.exp(-d / 0.55); inc = (0.30 + 0.30 * az) * k; z = 0.10 * k + inc * (0.6 - 0.5 * min(1.0, d / 0.5)) + 0.06 * (az - 0.4) * math.exp(-d / 1.4) + 0.018 * fb(s * 6, q * 6, 9.0, 3); gr = 0.022 + 0.055 * math.exp(-d / 0.7); z -= 0.34 * ss(gr, -0.012, e) * math.exp(-d / 1.7) + 0.03 * ss(0.12, 0.0, e)
        if d < 0.9: e2, az2, _, _ = celda(s * 2.1 + o1, q * 2.1 + o2, 41.0); e2 /= 2.1; k2 = ss(0.9, 0.25, d) * ss(0.25, 0.6, az2 + 0.35 * az); z += 0.16 * (az2 - 0.45) * k * k2 - 0.16 * ss(0.030, 0.0, e2) * k2; e = min(e, e2 + 0.05 * (1 - k2) + (1 - k2) * 0.2)
        ar = ss(gr * 0.8, 0.0, e) * math.exp(-d / 0.95); return z, 0.0, ar
    p = -d; w = max(0.05, ancho(s, 1.0 if q > eje(s) else -1.0, ab)); fo = HONDO * (0.35 + 0.65 * min(1.0, w / 1.0)); u = p / max(0.12, 0.30 * min(1.0, w)); cae = 1 - math.exp(-u * 1.8)                       # la pared baja empinada
    pli = 0.075 * math.sin((cae * fo * 11.0) + 2.6 * ru(s * 1.8, q * 1.8, 5.0) + s * 1.3) * ss(0.02, 0.3, cae) * ss(1.0, 0.75, cae); fi = 0.030 * ru(s * 13.0, cae * 3.0, 8.0) + 0.020 * ru(s * 27.0, cae * 4.0, 6.0); z = 0.14 + 0.12 * ru(s * 4.0, 2.0, 3.0) * math.exp(-u * 3) - fo * cae + pli + fi
    ni = -fo * 0.84 + 0.030 * math.sin(s * 5.0 + t * 2.0) + 0.05 * fb(s * 2.2, q * 2.2 + 0.4 * math.sin(t), 2.0, 3)
    if z < ni: return ni, 2.0, 1.0
    return z, 1.0, 0.0
NT = 11
@njit(cache=True, fastmath=True)
def tendon(s, q, z, ab, t):
    """Las fibras que cruzan de labio a labio: colgadas, gordas donde agarran y finas al medio. Algunas se cortaron y cuelgan."""
    m, cu = 9.0, 0.0
    for i in range(NT):
        sa = -L * 0.80 + (i + 0.5 * h1(i + 3.0)) * (L * 1.6 / NT); sb = sa + 0.55 * (h1(i + 11.0) - 0.5)
        if abs(s - sa) > 0.75: continue
        wa, wb = ancho(sa, -1.0, ab), ancho(sb, 1.0, ab)
        if wa < 0.12 or wb < 0.12: continue
        roto = i % 4 == 2; qa, qb = eje(sa) - wa * 1.02, eje(sb) + wb * 1.02; za, zb = 0.02, -0.06; cu_ = (0.20 + 0.25 * h1(i + 5.0)) * (0.8 + 0.2 * math.sin(t + i)); g = 0.085 + 0.075 * h1(i + 8.0) ** 1.5; px, py, pz = sa, qa, za; n = 9
        for k in range(1, n + 1):
            u = k / n
            if roto and u > 0.46: break
            x, y, w_ = sa + (sb - sa) * u + 0.05 * math.sin(u * 7 + i), qa + (qb - qa) * u, za + (zb - za) * u - cu_ * 4 * u * (1 - u)
            if roto: y, w_ = qa + (qb - qa) * u * 0.55, za - 1.9 * u * u * HONDO
            dx, dy, dz = x - px, y - py, w_ - pz; ex, ey, ez = s - px, q - py, z - pz; h = min(1.0, max(0.0, (ex * dx + ey * dy + ez * dz) / (dx * dx + dy * dy + dz * dz + 1e-9))); v = u - (1 - h) / n; r = g * (0.62 + 2.6 * abs(v - 0.5) ** 2.0) if not roto else g * (1.2 - 1.5 * v); d = math.sqrt((ex - dx * h) ** 2 + (ey - dy * h) ** 2 + (ez - dz * h) ** 2) - max(0.030, r)
            if d < m: m, cu = d, float(i)
            px, py, pz = x, y, w_
    return m, cu
@njit(cache=True, fastmath=True)
def calor(k):
    """De brasa muerta a blanco, en luz lineal."""
    return (min(1.6, 1.9 * k ** 1.1), 0.95 * max(0.0, k - 0.12) ** 1.9, 0.62 * max(0.0, k - 0.45) ** 2.4)
@njit(parallel=True, fastmath=True)
def cuadro(ab, t, blanca, N):
    T, G = np.zeros((ALTO, ANCHO, 4)), np.zeros((ALTO, ANCHO, 3)); cy, sy = SQ / SX, SZ / SX          # (mirada: baja 30 grados)
    for Y in prange(ALTO):
        for X in range(ANCHO):
            r0, g0, b0, a0, r1, g1, b1 = 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0
            for m in range(N * N):
                s = (X + (m % N + 0.5) / N - MX) / SX; Yq = (Y + (m // N + 0.5) / N - MY)
                if fuera(s, Yq / SQ, ab) > 3.6: continue
                z, dz, que, ar, ten = 0.62, 0.016, -1.0, 0.0, 0.0; q = 0.0
                za = z
                while z > -1.35:
                    q = (Yq + SZ * z) / SQ; h, que, ar = terreno(s, q, ab, t); di = 9.0
                    if ab > 0.35 and z < 0.12 and z > -1.0 and fuera(s, q, ab) < 0.12: di, ten = tendon(s, q, z, ab, t)
                    if di < 0.004: que = 3.0; break
                    if z <= h: break
                    za = z; z -= max(0.006, min(dz * 2.2, min((z - h) * 0.35, di * 0.5)))
                if que != 3.0 and za > z:
                    lo, hi = z, za
                    for _ in range(7):
                        z = 0.5 * (lo + hi); q = (Yq + SZ * z) / SQ
                        if z <= terreno(s, q, ab, t)[0]: lo = z
                        else: hi = z
                    z = lo; q = (Yq + SZ * z) / SQ; _, que, ar = terreno(s, q, ab, t)
                d = fuera(s, q, ab); al = ss(2.75, 1.25, d + 0.35 * fb(s * 1.7, q * 1.7, 12.0, 3))
                if al <= 0: continue
                e = 0.02
                if que == 3.0:
                    c0 = tendon(s, q, z, ab, t)[0]; nx, ny, nz = tendon(s + e, q, z, ab, t)[0] - c0, tendon(s, q + e, z, ab, t)[0] - c0, tendon(s, q, z + e, ab, t)[0] - c0
                else: h0 = terreno(s, q, ab, t)[0]; nx, ny, nz = h0 - terreno(s + e, q, ab, t)[0], h0 - terreno(s, q + e, ab, t)[0], e
                ln = math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9; nx, ny, nz = nx / ln, ny / ln, nz / ln
                # la luz de la sala: brasas por todos lados y algo de arriba a la izquierda
                hu = 1.0 if d > 0 else math.exp(-(-d) * 1.6 - max(0.0, -z) * 0.9); k1 = max(0.0, -0.52 * nx - 0.40 * ny + 0.75 * nz); am = (0.20 + 0.22 * nz) * hu; kl = 0.72 * k1 * hu
                v1 = fb(s * 3.0, q * 3.0, 21.0); v2 = ru(s * 14.0, (z * 9.0 if que == 1.0 else q * 14.0), 23.0)
                if que == 0.0: b = 0.5 + 0.5 * v1; cr, cg, cb = 0.0100 + 0.0160 * b, 0.0084 + 0.0125 * b, 0.0092 + 0.0122 * b; cz = ss(0.2, 1.0, nz) * ss(0.25, 0.7, v1 + 0.2); cr += 0.014 * cz; cg += 0.012 * cz; cb += 0.012 * cz; br, ro = 0.10, 14.0
                elif que == 1.0:
                    f = 0.5 + 0.5 * v2; gra = ss(0.16, 0.05, -z) * ss(0.0, 0.14, -d + 0.05); fo_ = 0.35 + 0.65 * ss(-0.5, 0.6, ru(s * 5.0 + 0.6 * v2, z * 2.0, 27.0)); cr, cg, cb = (0.085 + 0.095 * f) * fo_, (0.0085 + 0.012 * f) * fo_, (0.0100 + 0.011 * f) * fo_; cr, cg, cb = cr + (0.34 - cr) * 0.60 * gra, cg + (0.17 - cg) * 0.60 * gra, cb + (0.12 - cb) * 0.60 * gra; br, ro = 0.95, 52.0
                elif que == 3.0: f = 0.5 + 0.5 * ru(s * 20.0, q * 5.0, 25.0); cr, cg, cb = 0.26 + 0.14 * f, 0.055 + 0.055 * f, 0.044 + 0.040 * f; br, ro = 1.0, 40.0
                else: cr, cg, cb, br, ro = 0.02, 0.006, 0.005, 0.0, 10.0
                # la brasa del fondo alumbra lo que la mira
                zl = -HONDO * 0.78; vy, vz = eje(s) - q, zl - z; l2 = vy * vy + vz * vz; ll = math.sqrt(l2) + 1e-6; mira = max(0.0, (ny * vy + nz * vz) / ll) * 0.75 + 0.25 * (1.0 if d < 0.05 else math.exp(-d * 3.0)); fu = 0.19 * ab * mira / (0.09 + l2 * 1.25) * (1.0 if d < 0 else math.exp(-d * 1.4)); wl = min(1.0, ancho(s, 1.0, ab) + ancho(s, -1.0, ab)); fu *= wl
                lr, lg, lb = (1.0, 0.70, 0.40) if blanca else (1.0, 0.30, 0.085)
                # el brillo de lo mojado: la mira viene de adelante y arriba (q +, z +)
                hx, hy, hz = -0.52, -0.40 + 0.866, 0.75 + 0.5; hl = math.sqrt(hx * hx + hy * hy + hz * hz); e1 = max(0.0, (nx * hx + ny * hy + nz * hz) / hl) ** ro * br * hu; gy, gz = vy / ll + 0.866, vz / ll + 0.5; gl_ = math.sqrt(gy * gy + gz * gz) + 1e-6; e2 = max(0.0, (ny * gy + nz * gz) / gl_) ** (ro * 0.6) * br * fu
                R0, G0, B0 = cr * (kl * 1.0 + am * 1.0) * 2.4 + e1 * 0.30, cg * (kl * 0.72 + am * 0.62) * 2.4 + e1 * 0.24, cb * (kl * 0.52 + am * 0.50) * 2.4 + e1 * 0.22
                R1, G1, B1 = (cr * 3.6 + e2 * 1.1) * fu * lr, (cg * 3.6 + 0.02 + e2 * 0.8) * fu * lg, (cb * 3.6 + 0.01 + e2 * 0.7) * fu * lb
                if que == 1.0 or que == 3.0: R1 += 0.10 * fu * ss(-0.2, -0.9, z)                                       # (la carne deja pasar la luz)
                if que == 2.0:
                    e_, az_, _, _ = celda(s * 2.3 + 0.35 * math.sin(t + q * 2.0), q * 2.6 + 0.15 * math.sin(t * 1.0 + s * 3.0), 31.0); f = fb(s * 2.6, q * 2.6 + 0.3 * math.sin(t), 33.0); bo = ss(0.0, 0.42, -d) * wl; k = 0.30 + 0.28 * f + 0.62 * ss(0.20, 0.0, e_) + 0.34 * bo; k *= 0.55 + 0.45 * bo
                    if blanca: k = k * 1.22 + 0.12
                    R1, G1, B1 = calor(max(0.0, k))
                    if blanca: G1 *= 1.5; B1 *= 2.3
                    R0, G0, B0 = 0.012, 0.003, 0.002
                if ar > 0: k = ar * (0.80 if blanca else 0.62) * (0.6 + 0.4 * ab) * ab; c = calor(k); R1 += c[0]; G1 += c[1] * (1.4 if blanca else 1.0); B1 += c[2]
                r0 += R0 * al; g0 += G0 * al; b0 += B0 * al; a0 += al; r1 += R1 * al; g1 += G1 * al; b1 += B1 * al
            n = N * N; T[Y, X, 0], T[Y, X, 1], T[Y, X, 2], T[Y, X, 3] = r0, g0, b0, a0 / n
            if a0 > 0: T[Y, X, 0] /= a0; T[Y, X, 1] /= a0; T[Y, X, 2] /= a0
            G[Y, X, 0], G[Y, X, 1], G[Y, X, 2] = r1 / n, g1 / n, b1 / n
    return T, G
def rev(x): x = np.maximum(x, 0); x = x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14); return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.clip(x, 0, 1) ** (1 / 2.4) - 0.055)
def listo(T, G):
    a = np.dstack([rev(T[..., :3] * 1.15), np.clip(T[..., 3], 0, 1)]); a[..., 3][a[..., 3] < 0.02] = 0; g = rev(G * 1.0); g = np.clip(g - 0.012, 0, 1); return (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8), (np.clip(g, 0, 1) * 255 + 0.5).astype(np.uint8)
def hoja(N=3):
    AB = [0.10, 0.24, 0.40, 0.57, 0.74, 0.89]; RE = 6; Q = [(ab, 0.0, 0) for ab in AB] + [(1.0 + 0.055 * math.sin(i / RE * 2 * math.pi), i / RE * 2 * math.pi, 0) for i in range(RE)] + [(1.0 + 0.055 * math.sin(i / RE * 2 * math.pi), i / RE * 2 * math.pi, 1) for i in range(RE)]
    F = [listo(*cuadro(ab, t, b, N)) for ab, t, b in Q]; C = 6; o = np.zeros((ALTO * 6, ANCHO * C, 4), np.uint8)
    for i, (a, g) in enumerate(F):
        x, y = (i % C) * ANCHO, (i // C) * 2 * ALTO; o[y:y + ALTO, x:x + ANCHO] = a; o[y + ALTO:y + 2 * ALTO, x:x + ANCHO, :3] = g; o[y + ALTO:y + 2 * ALTO, x:x + ANCHO, 3] = 255
    return o, F
def foto(F, sal):
    try: fo = Image.open('/tmp/w/forja/ozmaren/piso_sala.png').convert('RGB')
    except Exception: fo = Image.new('RGB', (ANCHO, ALTO), (46, 34, 32))
    fo = np.asarray(fo.resize((ANCHO, ALTO)) if fo.size != (ANCHO, ALTO) else fo).astype(float) / 255; L_ = []
    for a, g in F: al = a[..., 3:] / 255; L_.append(np.clip(fo * (1 - al) + a[..., :3] / 255 * al + g / 255, 0, 1))
    c = min(len(L_), 3); H = -(-len(L_) // c); o = np.zeros((H * ALTO, c * ANCHO, 3))
    for i, im in enumerate(L_): o[(i // c) * ALTO:(i // c + 1) * ALTO, (i % c) * ANCHO:(i % c + 1) * ANCHO] = im
    Image.fromarray((o * 255).astype(np.uint8)).resize((c * ANCHO * 2, H * ALTO * 2), Image.NEAREST).save(sal); print(sal)
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'prueba': foto([listo(*cuadro(ab, 0.8, b, 2)) for ab, b in [(1.0, 0), (1.0, 1), (0.40, 0)]], TMP + '/herida.png'); raise SystemExit
    o, F = hoja(); im = Image.fromarray(o); im.save(os.path.join(SAL, 'herida_oz.webp'), lossless=True, quality=100, method=6, exact=False); print(im.size, os.path.getsize(os.path.join(SAL, 'herida_oz.webp')) // 1024, 'KB')
    json.dump(dict(w=ANCHO, h=ALTO, ax=MX, ay=MY, abre=[0, 6], late=[6, 6], blanca=[12, 6], por=6), open(os.path.join(SAL, 'herida_oz.json'), 'w'))
    if len(sys.argv) > 1: foto(F, TMP + '/herida.png')
