# Láminas del HUD Rosetón para Rick: el concepto elegido, el forjado de hoy y el Rosetón, uno debajo del otro.
# Uso: python3 juego/herramientas/t3701_lamina.py <salida.png> <titulo> <captura_forjado> <captura_roseton> [abajo=0.42] [ancho=1600]
#   abajo: qué fracción de abajo de cada captura entra (1 = la pantalla entera). Con '-' en una captura, esa fila no va.
# El concepto (juego/herramientas/b3d/referencias/hud/concepto_2.jpg) va recortado a su HUD, y al lado la gárgola y la
# doliente de concepto_0.jpg.
import sys, os
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(AQUI, 'b3d', 'referencias', 'hud')
sal, titulo, f_forj, f_ros = sys.argv[1:5]
abajo = float(sys.argv[5]) if len(sys.argv) > 5 else 0.42
W = int(sys.argv[6]) if len(sys.argv) > 6 else 1600
try: fuente = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: fuente = ImageFont.load_default()
def fila(img, rot):
    h = img.height + 34; f = Image.new('RGB', (W, h), (14, 12, 11)); f.paste(img, ((W - img.width) // 2, 34))
    ImageDraw.Draw(f).text((12, 6), rot, fill=(230, 210, 170), font=fuente); return f
def ajustar(img, w): return img.resize((w, round(img.height * w / img.width)), Image.LANCZOS if img.width > w else Image.NEAREST)
filas = []
c2 = Image.open(os.path.join(REF, 'concepto_2.jpg')).convert('RGB'); c2 = c2.crop((0, int(c2.height * 0.42), c2.width, c2.height))
c0 = Image.open(os.path.join(REF, 'concepto_0.jpg')).convert('RGB')
g = c0.crop((0, 0, int(c0.width * 0.24), int(c0.height * 0.72))); d = c0.crop((int(c0.width * 0.76), 0, c0.width, int(c0.height * 0.72)))
cw = int(W * 0.72); c2r = ajustar(c2, cw); gh = c2r.height
gr = g.resize((round(g.width * gh / g.height), gh)); dr = d.resize((round(d.width * gh / d.height), gh))
con = Image.new('RGB', (cw + gr.width + dr.width + 16, gh), (14, 12, 11)); con.paste(gr, (0, 0)); con.paste(c2r, (gr.width + 8, 0)); con.paste(dr, (gr.width + cw + 16, 0))
filas.append(fila(ajustar(con, W - 20) if con.width > W - 20 else con, 'Concepto elegido (concepto_2) con la gárgola y la doliente de concepto_0'))
for rot, f in (('Forjado de hoy (opciones.hud = forjado)', f_forj), ('Rosetón, el nuevo (por omisión)', f_ros)):
    if f == '-' or not os.path.exists(f): continue
    im = Image.open(f).convert('RGB'); im = im.crop((0, int(im.height * (1 - abajo)), im.width, im.height))
    filas.append(fila(ajustar(im, W - 20), rot))
H = sum(x.height for x in filas) + 46
out = Image.new('RGB', (W, H), (8, 7, 6)); ImageDraw.Draw(out).text((12, 10), titulo, fill=(255, 190, 110), font=fuente)
y = 46
for x in filas: out.paste(x, (0, y)); y += x.height
os.makedirs(os.path.dirname(sal) or '.', exist_ok=True); out.save(sal); print(sal, out.size)
