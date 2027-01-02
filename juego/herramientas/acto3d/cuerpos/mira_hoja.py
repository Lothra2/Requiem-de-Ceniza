"""mira_hoja.py <héroe> <salida.png> [nivel]: el cuerpo al lado de su hoja de diseño, de frente, de lado y de atrás, a la misma altura y sin perspectiva. Sin navegador: tarda tres segundos después de `armar`, así que se mira antes de pulir nada.

Nació con el templario (1 ene 2027): a la cazadora hubo que hacerla dos veces porque nadie la puso al lado de su hoja hasta el final. Un héroe nuevo es un renglón en HOJAS: los tres recortes de la hoja (de dónde a dónde, a lo ancho), por dónde le pasa el eje del cuerpo en cada uno,
la altura de los pies y cuántos puntos mide un metro (sale de medir hasta los ojos). Los colores son los del taller, no los del juego: acá se mira la forma."""
import sys, os, math, importlib, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.dirname(AQUI)]
HOJAS = dict(templario=dict(modulo='heroe_templario', hoja='templario_hoja.jpg', ancho=2576, cortes=((95, 905), (1045, 1560), (1700, 2390)), ejes=(504, 1262, 2040), y=(35, 1390), pies=1345, metro=689, rumbos=(0, -90, 180), grupos=(0, 1, 3, 4, 16, 19, 25, 28, 44, 45)),
             berserker=dict(modulo='heroe_berserker', hoja='berserker_hoja.jpg', ancho=2576, cortes=((30, 930), (1040, 1600), (1680, 2420)), ejes=(553, 1262, 2045), y=(30, 1400), pies=1372, metro=689, rumbos=(0, -90, 180), grupos=(0, 1, 3, 4, 16, 19, 25, 28, 44)))
def junta(L, nivel, grupos):
    """Las piezas de un nivel (0 jugar, 1 liviano, 2 de cerca) en una sola malla."""
    V, N, T, K, M, o = [], [], [], [], [], 0
    for m in L:
        if (m.nivel == 1) != (nivel == 1) and m.nivel is not None or (m.nivel == 2 and nivel != 2): continue
        v, n, t, pa, c, mm, ao = (m.jf if nivel == 2 and getattr(m, 'jf', None) is not None else m.j)[:7]; k = np.isin(pa % 1000, grupos); V.append(v); N.append(n); T.append(t[k] + o); K.append(np.concatenate([c, np.asarray(ao)[:, None]], 1)); M.append(mm); o += len(v)
    return tuple(np.concatenate(x) for x in (V, N, T, K, M))
def toma(C, X, az, caja, alto, el=0.0, ss=2):
    """Una foto derecha: `caja` (x0, x1, y0, y1) en metros, `alto` en puntos."""
    from PIL import Image
    e = math.radians(el); u = C.u_; C._F = np.array([0, -math.sin(e), -math.cos(e)]); C._R = u(np.cross(C._F, [0, 1.0, 0])); C._U = np.cross(C._R, C._F); luz = dict(clave=(u(np.array([-.55, .75, .70])), (1.20, 1.14, 1.06), 1.75), canto=(u(np.array([.9, .45, -.25])), (.75, .85, 1.0), 1.0), heroe=((-1.0, 1.9, 2.2), (1.1, 1.0, .9), 1.3), cielo=(.46, .47, .50), piso=(.20, .19, .18), fondo=(.075, .073, .070))
    x0, x1, y0, y1 = caja; V, N, T, K, M = X; im = Image.fromarray(C.pinta(V, N, K, M, T, az, alto / ((y1 - y0) * C.PXM) * ss, ((x1 - x0) * C.PXM, (y1 - y0) * C.PXM), (-x0 * C.PXM, y1 * C.PXM), luz=luz, piso=False, expo=.92)); return im.resize((round(im.width / ss), round(im.height / ss)), Image.LANCZOS)
def main(quien, sal, nivel=0, alto=420):
    from PIL import Image
    q = HOJAS[quien]; H = importlib.import_module(q['modulo']); p = H.vuelve(); C = H.C; X = junta(p.L, nivel, q['grupos']); im = Image.open(f'{AQUI}/../../b3d/referencias/{q["hoja"]}'); k = im.width / q['ancho']; y0, y1 = q['y']; F = []
    for (a, b), c, az in zip(q['cortes'], q['ejes'], q['rumbos']): h = im.crop(tuple(int(z * k) for z in (a, y0, b, y1))); F += [h.resize((round(h.width * alto / h.height), alto), Image.LANCZOS), toma(C, X, az, ((a - c) / q['metro'], (b - c) / q['metro'], (q['pies'] - y1) / q['metro'], (q['pies'] - y0) / q['metro']), alto)]
    W = Image.new('RGB', (sum(f.width for f in F) + 4 * (len(F) - 1), alto)); x = 0
    for f in F: W.paste(f, (x, 0)); x += f.width + 4
    W.save(sal); print(sal, W.size)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 0)
