# Medidas de t3400_legible.cjs (12 dic 2026) y láminas antes / ahora.
#   python3 juego/herramientas/t3400_legible.py <etiqueta> [pc|pc1080]   (antes y ahora salen de la misma corrida)
# PELEA: "visto" = puntos donde la foto con el héroe y sin su cuerpo difieren en más de 28 en algún canal (lo que se ve del héroe);
#   "legible" = visto con los 8 zombis / visto solo (sin zombis); "contraste" = la diferencia media en esos puntos.
# FUEGO: puntos quemados (los tres canales >= 245) en el recorte alrededor del fuego, y el brillo medio de un anillo de 120 a 200
#   puntos del fuego (cuánto cae hacia lo oscuro).
import sys, os, json
import numpy as np
from PIL import Image
B = '/tmp/requiem-pruebas/legible'
E = sys.argv[1]; v = sys.argv[2] if len(sys.argv) > 2 else 'pc'; a, b = 'antes', 'ahora'
ld = lambda et, n: np.asarray(Image.open(f'{B}/{E}/{v}/{et}_{n}.png').convert('RGB')).astype(int)
def visto(et, n, pre=''):
  try: c, s = ld(et, f'{n}_{pre}con'), ld(et, f'{n}_{pre}sin')
  except FileNotFoundError: return None
  d = np.abs(c - s).max(axis=2); m = d > 28
  return int(m.sum()), float(d[m].mean()) if m.any() else 0.0
filas = []
for n in ['paramo_dia', 'paramo_noche', 'cripta']:
  for et in (a, b):
    pv, so = visto(et, n), visto(et, n, 'solo_')
    if pv and so: filas.append(f'{n:14s} {et:8s} visto {pv[0]:6d} solo {so[0]:6d} legible {pv[0] / max(1, so[0]):.2f} contraste {pv[1]:.1f}')
def fuego(et, n):
  try: im = ld(et, n)
  except FileNotFoundError: return None
  h, w, _ = im.shape; q = (im >= 245).all(axis=2)
  yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot(xx - w / 2, (yy - h / 2) * 2)
  cerca = r < 120; anillo = (r >= 120) & (r < 220); lejos = r >= 260
  lum = im @ np.array([0.299, 0.587, 0.114])
  return q.mean() * 100, q[cerca].mean() * 100, lum[cerca].mean(), lum[anillo].mean(), lum[lejos].mean() if lejos.any() else 0, np.percentile(lum[cerca], 99)
for n in ['f_paramo', 'f_refugio', 'f_cripta']:
  for m in ['clasica', 'avanzada']:
    for et in (a, b):
      f = fuego(et, f'{n}_{m}')
      if f: filas.append(f'{n:10s} {m:8s} {et:8s} quemado {f[0]:5.2f} % (cerca {f[1]:5.2f} %)  brillo cerca {f[2]:5.1f} anillo {f[3]:5.1f} lejos {f[4]:5.1f} p99 {f[5]:5.1f}')
print('\n'.join(filas))
# láminas: antes arriba, ahora abajo
def lamina(nombres, sal, k=2):
  ims = [[Image.open(f'{B}/{E}/{v}/{et}_{n}.png').convert('RGB') for n in nombres if os.path.exists(f'{B}/{E}/{v}/{et}_{n}.png')] for et in (a, b)]
  if not ims[0] or len(ims[0]) != len(ims[1]): return
  w, h = ims[0][0].size; L = Image.new('RGB', (w * len(ims[0]) * k, h * 2 * k + 6), (90, 0, 0))
  for r, fila in enumerate(ims):
    for i, im in enumerate(fila): L.paste(im.resize((w * k, h * k), Image.NEAREST), (i * w * k, r * (h * k + 6)))
  L.save(f'{B}/{sal}'); print('lámina', f'{B}/{sal}')
lamina(['paramo_dia_con', 'paramo_noche_con', 'cripta_con'], f'{E}_pelea_{v}.png', 1 if v == 'pc1080' else 2)
lamina(['f_paramo_clasica', 'f_refugio_clasica', 'f_cripta_clasica'], f'{E}_fuego_clasica_{v}.png', 1)
lamina(['f_paramo_avanzada', 'f_refugio_avanzada', 'f_cripta_avanzada'], f'{E}_fuego_avanzada_{v}.png', 1)
