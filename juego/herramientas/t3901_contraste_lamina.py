# Láminas de t3900 (lo leve del B): por zona, la fila de monstruos antes (izquierda) y ahora (derecha), y de cerca al triple los cuerpos
# que llevan contorno (`lamina_contraste_<grupo>.png` y `lamina_contraste_cerca_<grupo>.png`).
#   python3 juego/herramientas/t3901_contraste_lamina.py <etiqueta> [vista]   (en /tmp/requiem-pruebas/visual5/)
import json, sys
from PIL import Image, ImageDraw, ImageFont
et = sys.argv[1] if len(sys.argv) > 1 else 'final'; vista = sys.argv[2] if len(sys.argv) > 2 else 'pc'
D = f'/tmp/requiem-pruebas/visual5/contraste/{et}/{vista}'; med = json.load(open(f'{D}/medidas.json'))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
except Exception: F = ImageFont.load_default()
def media(xs, k): return sum(x[k] for x in xs) / len(xs) if xs else 0
grupos = {'acto4': [z for z in med if z.startswith('a4_')], 'acto7': [z for z in med if z.startswith('a7_')], 'control': [z for z in med if not z.startswith(('a4_', 'a7_'))]}
for nombre, zonas in grupos.items():
  filas, cerca = [], []
  for z in zonas:
    hecha = False
    for i, p in enumerate(med[z]):
      if not p['antes'] or not p['pos']: continue
      A = Image.open(f'{D}/{z}_{i}_antes.png').convert('RGB'); B = Image.open(f'{D}/{z}_{i}_ahora.png').convert('RGB')
      if not hecha:
        ys = [q[2] for q in p['pos']]; y0 = max(0, min(ys) - 190); y1 = min(560, max(ys) + 30)
        filas.append((f"{z} #{i}: borde {media(p['antes'], 'borde'):.0f} → {media(p['ahora'], 'borde'):.0f}", A.crop((160, y0, 1120, y1)), B.crop((160, y0, 1120, y1)))); hecha = True
      ks = p.get('ks') or {}
      for q in p['pos']:
        sp, x, y = q
        k = max([v['k'] for v in ks.values() if v['sp'] == sp] or [0])
        if k >= 0.5 and len([c for c in cerca if c[0].startswith(z)]) < 2:
          box = (max(0, x - 90), max(0, y - 200), min(1280, x + 90), min(720, y + 40))
          cerca.append((f'{z} {sp} k{k:.2f}', A.crop(box).resize((360, 480), Image.NEAREST), B.crop(box).resize((360, 480), Image.NEAREST)))
  if filas:
    W = 960; H = sum(26 + a.height + 6 for _, a, _ in filas); o = Image.new('RGB', (W * 2 + 10, H), (14, 12, 12)); d = ImageDraw.Draw(o); y = 0
    for t, a, b in filas:
      d.text((8, y + 4), t + '   (izquierda antes, derecha ahora)', fill=(240, 210, 150), font=F); y += 26; o.paste(a, (0, y)); o.paste(b, (W + 10, y)); y += a.height + 6
    o.save(f'/tmp/requiem-pruebas/visual5/lamina_contraste_{nombre}.png')
  if cerca:
    n = len(cerca); cols = 3; filas_c = (n + cols - 1) // cols; o = Image.new('RGB', (cols * 740, filas_c * 510), (14, 12, 12)); d = ImageDraw.Draw(o)
    for j, (t, a, b) in enumerate(cerca):
      x, y = (j % cols) * 740, (j // cols) * 510; d.text((x + 6, y + 4), t + ' (antes | ahora)', fill=(240, 210, 150), font=F); o.paste(a, (x, y + 26)); o.paste(b, (x + 370, y + 26))
    o.save(f'/tmp/requiem-pruebas/visual5/lamina_contraste_cerca_{nombre}.png')
  print(nombre, len(filas), len(cerca))
