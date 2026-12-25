#!/usr/bin/env python3
"""(25 dic 2026) La sombra de lo que flota, encima de la pieza vecina. Un monumento se hornea en pedazos y cada uno trae su sombra de piso: la de una losa que flota sobre la Escalera del acto 7 caía,
en el dibujo del pedazo de la izquierda, encima de la puerta de oro (que es de otro pedazo): una mancha parda en el aire. Acá se borra: solo puntos de sombra (el color exacto que pone render.ts), solo
manchas sueltas (que no tocan nada de la pieza) y solo dentro del recuadro anotado. Repetirlo no cambia nada. Lo llama despues.sh.
  python3 juego/hornear/sombras_sueltas.py [ver]"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets'); M = json.load(open(os.path.join(A, 'manifiesto.json')))
SUELTAS = {'mon_escalera_izq|entera': [(284, 432, 352, 474)], 'mon_sol_medio|entera': [(518, 535, 538, 549)]}
for k, cajas in SUELTAS.items():
    if k not in M['o']: continue
    for q in M['o'][k]['f']:
        f = os.path.join(A, M['atlas'][q[0]][0]); hoja = np.array(Image.open(f).convert('RGBA')); a = hoja[q[2]:q[2] + q[4], q[1]:q[1] + q[3]]; al = a[..., 3]
        S = (al > 0) & (al <= 200) & (a[..., 0] == 8) & (a[..., 1] == 6) & (a[..., 2] == 12); cuerpo = nd.binary_dilation((al > 0) & ~S, iterations=2); lab, n = nd.label(S, np.ones((3, 3))); toca = set(np.unique(lab[cuerpo & S])); b = 0
        for j, sl in enumerate(nd.find_objects(lab), 1):
            if j in toca or not any(sl[1].start >= x0 and sl[0].start >= y0 and sl[1].stop <= x1 and sl[0].stop <= y1 for x0, y0, x1, y1 in cajas): continue
            p = lab == j; b += int(p.sum()); a[p] = 0
        print(k, 'borrados', b)
        if b and sys.argv[1:] != ['ver']: Image.fromarray(hoja, 'RGBA').save(f, 'WEBP', lossless=True, exact=True, method=6)
