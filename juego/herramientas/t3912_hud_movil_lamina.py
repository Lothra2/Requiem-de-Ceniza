# Láminas de las propuestas del HUD del teléfono (t3911): una por propuesta (pelea y jefe, al doble) y la comparativa con el de ahora.
#   python3 juego/herramientas/t3912_hud_movil_lamina.py     (en /tmp/requiem-pruebas/visual5/hud_movil/)
import json
from PIL import Image, ImageDraw, ImageFont
B = '/tmp/requiem-pruebas/visual5/hud_movil'
med = json.load(open(f'{B}/medidas.json'))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
except Exception: F = f2 = ImageFont.load_default()
PROPS = ['p1_arcada', 'p2_rueda', 'p3_torres']
def doble(p): im = Image.open(p).convert('RGB'); return im.resize((im.width * 2, im.height * 2), Image.NEAREST)
def pct(v): return f'{v * 100:.1f} %'
for pid in PROPS:
  txt = open(f'{B}/{pid}.txt').read().strip().split('\n')
  a, b = doble(f'{B}/{pid}_pelea.png'), doble(f'{B}/{pid}_jefe.png')
  cab = 30 + 24 * len(txt) + 20; o = Image.new('RGB', (a.width, cab + a.height * 2 + 60), (14, 12, 12)); d = ImageDraw.Draw(o)
  d.text((16, 10), txt[0], fill=(240, 210, 150), font=F)
  for i, l in enumerate(txt[1:]): d.text((16, 44 + 24 * i), l, fill=(200, 200, 200), font=f2)
  m = med['pelea'][pid]; d.text((16, cab - 26), f"Tapa {pct(m['total'])} de la pantalla en pelea (el de ahora {pct(med['pelea']['actual']['total'])}); toques de menos de 44 pt: {len(m['toquesChicos'])}; zona del pulgar tapada: {pct(m['zonaPulgarTapada'])}", fill=(170, 220, 170), font=f2)
  o.paste(a, (0, cab)); d.text((16, cab + a.height + 4), 'Pelea con jefe (la Abadesa):', fill=(240, 210, 150), font=f2); o.paste(b, (0, cab + a.height + 30))
  o.save(f'{B}/lamina_{pid}.png')
# la comparativa: el de ahora y las tres, en pelea, a 1x en una rejilla de 2 x 2, y la fila del jefe aparte
for esc in ['pelea', 'jefe']:
  tiles = [('El de ahora (Rosetón táctil)', f'{B}/fotos/{esc}/actual.png', med[esc]['actual']['total'])] + [(open(f'{B}/{p}.txt').read().split('\n')[0], f'{B}/{p}_{esc}.png', med[esc][p]['total']) for p in PROPS]
  w, h = 844, 390; o = Image.new('RGB', (w * 2 + 12, (h + 34) * 2 + 8), (14, 12, 12)); d = ImageDraw.Draw(o)
  for i, (t, p, v) in enumerate(tiles):
    x, y = (i % 2) * (w + 12), (i // 2) * (h + 34); d.text((x + 8, y + 6), f'{t}: tapa {pct(v)}' + (' (medida con ruido: la luz de la sala parpadea)' if esc == 'jefe' and i == 0 else ''), fill=(240, 210, 150), font=f2); o.paste(Image.open(p).convert('RGB'), (x, y + 32))
  o.save(f'{B}/comparativa_{esc}.png')
print('listo')
