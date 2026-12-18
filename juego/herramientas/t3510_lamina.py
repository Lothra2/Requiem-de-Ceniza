#!/usr/bin/env python3
"""Arma las láminas de revisión de la Abadesa a partir de los cuadros de t3510_abadesa_fotos.cjs: una por ataque (cinco momentos:
empieza el aviso, a la mitad, el último tramo, el golpe y la recuperación) y una por fase (seis cuadros repartidos). Sin texto.
  python3 juego/herramientas/t3510_lamina.py [etiqueta] [salida]
"""
import json, os, sys
from PIL import Image

etq = sys.argv[1] if len(sys.argv) > 1 else 'ahora'
base = os.environ.get('DIR', '/tmp/requiem-pruebas/abadesa/frames') + '/' + etq
sal = sys.argv[2] if len(sys.argv) > 2 else '/tmp/requiem-pruebas/abadesa/revision'
os.makedirs(sal, exist_ok=True)
ATAQUES = os.environ.get('ATAQUES', 'rosario,incensario,llamada,canto,brasas,barrido,salto').split(',')
FASES = os.environ.get('FASES', 'fase1,fase2,fase3,manto').split(',')  # (Khamer-Ul: ATAQUES=cetro,sombra,durmientes,hora,cetro3 FASES=fase2,fase3,acecho)


def cargar(n):
    d = os.path.join(base, n)
    if not os.path.isdir(d):
        return None, None
    return json.load(open(os.path.join(d, 'datos.json'))), d


def primero(datos, cond, desde=0):
    for i in range(desde, len(datos)):
        if cond(datos[i]):
            return i
    return None


def hoja(ims, cols, esc, ruta):
    w, h = ims[0].size
    W, H = int(w * esc), int(h * esc)
    filas = (len(ims) + cols - 1) // cols
    s = Image.new('RGB', (W * cols, H * filas), (8, 6, 5))
    for k, im in enumerate(ims):
        s.paste(im.resize((W, H), Image.LANCZOS), ((k % cols) * W, (k // cols) * H))
    s.save(ruta)
    print(ruta)


for n in ATAQUES:
    datos, d = cargar(n)
    if not datos:
        continue
    at = lambda x, f: x['at'] and x['at']['f'] == f
    idx = []
    # canto y brasas tienen su propio ritmo: el aviso del canto dura 2,6 s
    if n == 'brasas':
        con = [i for i, x in enumerate(datos) if x['hijos'] > 0]
        if not con:
            continue
        a, b = con[0], con[-1]
        idx = [a, a + (b - a) // 5, a + 2 * (b - a) // 5, a + 3 * (b - a) // 5, a + 4 * (b - a) // 5, b]
    else:
        i0 = primero(datos, lambda x: at(x, 'aviso') and x['at']['t'] >= 0.1)
        if i0 is None:
            continue
        av = datos[i0]['at']['av']
        i1 = primero(datos, lambda x: at(x, 'aviso') and x['at']['t'] >= av * 0.5, i0)
        i2 = primero(datos, lambda x: at(x, 'aviso') and x['at']['t'] >= av - 0.22, i0)
        i3 = primero(datos, lambda x: at(x, 'accion') and x['at']['t'] >= 0.04, i0)
        i4 = primero(datos, lambda x: at(x, 'recupera') and x['at']['t'] >= 0.3, i0)
        idx = [i for i in (i0, i1, i2, i3, i4) if i is not None]
        if i4 is not None:
            idx.append(min(len(datos) - 1, i4 + 18))
    ims = [Image.open(f'{d}/f{i:04d}.jpg') for i in idx]
    hoja(ims, 3, 0.62, f'{sal}/ataque_{n}.png')

for n in FASES:
    datos, d = cargar(n)
    if not datos:
        continue
    L = len(datos)
    idx = [int(L * u) for u in (0.04, 0.2, 0.38, 0.56, 0.74, 0.92)]
    ims = [Image.open(f'{d}/f{i:04d}.jpg') for i in idx]
    hoja(ims, 3, 0.62, f'{sal}/{n}.png')
