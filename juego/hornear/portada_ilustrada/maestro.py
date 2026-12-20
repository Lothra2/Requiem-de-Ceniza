"""La portada ilustrada, paso 1: arma la placa maestra a partir de la ilustración elegida (grok_a_0) y sus extensiones.

Fuentes (no se suben, viven en FUENTE=/tmp/requiem-pruebas/portada_ia):
  grok_a_0.png               la ilustración elegida (2816 x 1584)
  montaje/out_grok_0.png     la misma extendida a 4:3 (cielo arriba, tierra abajo, bosque a los lados)
  montaje/out_ancho_0.png    la de 4:3 extendida a 2:1 (más bosque a la izquierda y lomas a la derecha)
  montaje/out_sinmonje_0.png el recorte del camino sin el monje (crop_monje: x 1440..2240, y 1000..1584 de la original)
Cada extensión vuelve a pintar el medio: se busca dónde quedó la de adentro (matchTemplate con escala) y se pega encima con
un borde fundido, así lo que se ve de la ilustración es la original y lo de afuera es la extensión.
Sale MAESTRO (png, la original a H0 de alto) y maestro.json (dónde quedó la original en la maestra) en SALIDA.
"""
import os, json
import numpy as np, cv2

FUENTE = os.environ.get('FUENTE', '/tmp/requiem-pruebas/portada_ia')
SALIDA = os.environ.get('SALIDA', '/tmp/requiem-ilustrada')
H0 = int(os.environ.get('H0', '600'))  # alto de la ilustración original en la maestra
os.makedirs(SALIDA, exist_ok=True)
lee = lambda p: cv2.imread(os.path.join(FUENTE, p), cv2.IMREAD_COLOR).astype(np.float32)


def ubicar(grande, chica, esc0, xy0, rad=160):
    """Dónde y a qué escala está `chica` dentro de `grande` (aprox esc0 y xy0, en px de grande). Devuelve (esc, x, y)."""
    g = cv2.cvtColor(grande, cv2.COLOR_BGR2GRAY); c = cv2.cvtColor(chica, cv2.COLOR_BGR2GRAY)
    mejor = None
    for d in (4, 1):
        escs = np.linspace(0.86, 1.14, 57) * esc0 if d == 4 else np.linspace(-0.004, 0.004, 9) + mejor[0]
        cx, cy = (xy0 if d == 4 else (mejor[1], mejor[2]))
        r = rad if d == 4 else 6
        for e in escs:
            w, h = int(round(c.shape[1] * e / d)), int(round(c.shape[0] * e / d))
            # (se usa el medio de la chica: los bordes de la extensión son los que más cambian)
            cc = cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA)[h // 6: h * 5 // 6, w // 6: w * 5 // 6]
            x0 = int(max(0, (cx - r) / d + w // 6)); y0 = int(max(0, (cy - r) / d + h // 6))
            x1 = int(min(g.shape[1] / d, (cx + r) / d + w // 6 + cc.shape[1])); y1 = int(min(g.shape[0] / d, (cy + r) / d + h // 6 + cc.shape[0]))
            gg = cv2.resize(g, (int(g.shape[1] / d), int(g.shape[0] / d)), interpolation=cv2.INTER_AREA)[y0:y1, x0:x1]
            if gg.shape[0] < cc.shape[0] or gg.shape[1] < cc.shape[1]: continue
            res = cv2.matchTemplate(gg, cc, cv2.TM_CCOEFF_NORMED); _, v, _, p = cv2.minMaxLoc(res)
            x = (x0 + p[0] - w // 6) * d; y = (y0 + p[1] - h // 6) * d
            if mejor is None or v > mejor[3] or (d == 1 and mejor[4] == 4): mejor = (e, x, y, v, d)
        print('  ubicar d', d, 'esc %.4f x %.1f y %.1f corr %.3f' % mejor[:4])
    return mejor[:3]


def pegar(fondo, img, esc, x, y, borde):
    """Pega img (escalada por esc, en x, y de fondo) con un borde fundido de `borde` px hacia adentro."""
    w, h = int(round(img.shape[1] * esc)), int(round(img.shape[0] * esc))
    im = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA if esc < 1 else cv2.INTER_CUBIC)
    a = np.ones((h, w), np.float32)
    for i in range(borde):
        k = (i + 0.5) / borde; k = k * k * (3 - 2 * k)
        a[i, :] = np.minimum(a[i, :], k); a[h - 1 - i, :] = np.minimum(a[h - 1 - i, :], k)
        a[:, i] = np.minimum(a[:, i], k); a[:, w - 1 - i] = np.minimum(a[:, w - 1 - i], k)
    X, Y = int(round(x)), int(round(y))
    xa, ya, xb, yb = max(0, X), max(0, Y), min(fondo.shape[1], X + w), min(fondo.shape[0], Y + h)
    sub = im[ya - Y: yb - Y, xa - X: xb - X]; al = a[ya - Y: yb - Y, xa - X: xb - X, None]
    fondo[ya:yb, xa:xb] = fondo[ya:yb, xa:xb] * (1 - al) + sub * al
    return (X, Y, w, h)


orig = lee('grok_a_0.png')
# 1) el camino sin el monje dentro de la original (para el monje que camina)
crop = orig[1000:1584, 1440:2240]
sinm = lee('montaje/out_sinmonje_0.png')
e, x, y = ubicar(sinm, crop, sinm.shape[1] / 800, (0, 0), rad=30)
# la parte de sinm que corresponde al recorte, llevada a sus px (sinm(u) = crop((u - xy) / e))
inv = 1 / e
A = np.float32([[e, 0, x], [0, e, y]])
parche = cv2.warpAffine(sinm, A, (800, 584), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
# solo donde estaba el monje (y su vela y su reflejo), fundido: lo demás queda de la original
dif = np.abs(parche - crop).sum(2)
m = (cv2.GaussianBlur(dif, (0, 0), 3) > 60).astype(np.uint8)
m[:, :200] = 0; m[:, 520:] = 0; m[:150] = 0
m = cv2.dilate(m, np.ones((15, 15), np.uint8))
nl, lab, st, _ = cv2.connectedComponentsWithStats(m)
k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
mm = (lab == k).astype(np.float32)
mm = cv2.GaussianBlur(cv2.dilate(mm, np.ones((21, 21), np.uint8)), (0, 0), 6)[..., None]
limpia = orig.copy()
limpia[1000:1584, 1440:2240] = crop * (1 - mm) + parche * mm
cv2.imwrite(os.path.join(SALIDA, 'original_limpia.png'), limpia.astype(np.uint8))
# el monje solo (para el sprite): la original donde la máscara del monje, con su rect
ys, xs = np.where(lab == k)
cajam = [int(xs.min()) + 1440, int(ys.min()) + 1000, int(xs.max()) + 1441, int(ys.max()) + 1001]
print('monje', cajam)

# 2) la de 4:3 y la de 2:1, y la maestra
c43 = lee('montaje/out_grok_0.png'); c21 = lee('montaje/out_ancho_0.png')
ea, xa, ya = ubicar(c43, orig, 1508 / 2816, (679, 650))
eb, xb, yb = ubicar(c21, c43, 1456 / 1776, (485, 0))
m = H0 / 1584  # px de la maestra por px de la original
f21 = m / (ea * eb)
M = cv2.resize(c21, (int(round(c21.shape[1] * f21)), int(round(c21.shape[0] * f21))), interpolation=cv2.INTER_AREA)
r43 = pegar(M, c43, m / ea, xb * f21, yb * f21, int(H0 * 0.08))
ro = pegar(M, limpia, m, (xb + xa * eb) * f21, (yb + ya * eb) * f21, int(H0 * 0.05))
cv2.imwrite(os.path.join(SALIDA, 'maestro.png'), np.clip(M, 0, 255).astype(np.uint8))
# la original con el monje, a la escala de la maestra, para recortar el monje
ox, oy = ro[0], ro[1]
json.dump({'w': M.shape[1], 'h': M.shape[0], 'orig': list(ro), 'r43': list(r43), 'm': m,
           'monje': [ox + cajam[0] * m, oy + cajam[1] * m, ox + cajam[2] * m, oy + cajam[3] * m]},
          open(os.path.join(SALIDA, 'maestro.json'), 'w'), indent=1)
cv2.imwrite(os.path.join(SALIDA, 'original_m.png'), cv2.resize(orig, (ro[2], ro[3]), interpolation=cv2.INTER_AREA).astype(np.uint8))
cv2.imwrite(os.path.join(SALIDA, 'limpia_m.png'), cv2.resize(limpia, (ro[2], ro[3]), interpolation=cv2.INTER_AREA).astype(np.uint8))
print('maestra', M.shape[1], 'x', M.shape[0], 'original en', ro, '4:3 en', r43)
