# socavon_lamina.py <plano.json> <salida.png> [tres|arriba|nivel|abajo]: el plano de los Socavones visto desde arriba, con la balanza en cada posición (`tres`, las tres juntas). El json lo hace socavon_plano.mts.
# Más claro es más alto: dorado la mesa, verde el medio, azul el piso de su cuarto, rojo el hoyo. Con borde blanco lo que cuelga; en verde vivo por dónde se entra; los círculos, hasta dónde alumbra cada farol con la balanza así.
import json, sys
from PIL import Image, ImageDraw, ImageFont
P = json.load(open(sys.argv[1])); sal = sys.argv[2]; modo = sys.argv[3] if len(sys.argv) > 3 else 'tres'; W, H = P['W'], P['H']; E = 6 if modo != 'tres' else 4
def letra(t, negra=False):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if negra else ''), t)
    except OSError: return ImageFont.load_default()
CO = [(-16.5, (150, 44, 34)), (-10, (44, 54, 92)), (-8, (62, 84, 130)), (-5, (84, 104, 142)), (0, (92, 124, 88)), (4, (140, 130, 80)), (8, (190, 158, 92)), (9, (200, 168, 100))]
def tono(h):
    for (a, p), (b, q) in zip(CO, CO[1:]):
        if h <= b: t = max(0, min(1, (h - a) / (b - a))); return tuple(int(p[i] + (q[i] - p[i]) * t) for i in range(3))
    return CO[-1][1]
NOM = {'sale': 'los Picos', 'balde': 'el balde', 'puesto': 'el que se sienta', 'mesa': 'la mesa', 'balcon': 'el balcón', 'andamio': 'los tres', 'banco': 'el banco', 'agua': 'el agua', 'cuentas': 'las cuentas', 'pozo': 'el hierro y ella', 'pesas': 'las pesas', 'cama': 'la cama', 'sigrid': 'Sigrid', 'guante': 'el guante', 'lobos': 'los lobos', 'cava': 'donde cavaban', 'U': 'el último', 'baja': 'la Veta', 'farolB': 'el farol'}
def panel(pos):
    im = Image.new('RGB', (W * E, H * E), (12, 12, 15)); d = ImageDraw.Draw(im, 'RGBA'); Q = P['pos'][pos]; h = Q['h']; pie = set(P['pie'])
    for i, c in enumerate(P['cel']):
        x, y = (i % W) * E, (i // W) * E
        if c == 1: k = tono(P['alto'][i]); k = tuple(int(v * 0.55) for v in k) if i in pie else k; d.rectangle([x, y, x + E - 1, y + E - 1], fill=k)
        elif c == 3: d.rectangle([x, y, x + E - 1, y + E - 1], fill=(26, 12, 14))
    for f in P['faroles']:
        al = h.get(f.get('de'), 0) if f.get('de') not in (None, 'puerta') else 0; r = f['r'] * E; c = (255, 200, 110) if f.get('id') not in ('veta', 'dia', 'agua') else ((255, 60, 40) if f['id'] == 'veta' else (130, 180, 255)); cx, cy = f['x'] * E, f['y'] * E; d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=c + (150,), width=2); d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=c)
    for b in P['bultos']:
        x0, y0, x1, y1 = [v * E for v in b['r']]; d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=(70, 58, 48) if not b.get('pasa') else None, outline=(36, 30, 26))
    for k, r in P['platos'].items():
        x0, y0, x1, y1 = [v * E for v in r]; d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=tono(h[k]), outline=(250, 246, 230), width=2)
        if k in ('A', 'B'): d.text(((x0 + x1) / 2, (y0 + y1) / 2), {'A': 'OESTE', 'B': 'ESTE'}[k] + '\n' + {8: 'arriba', 0: 'a media altura', -8: 'abajo'}[h[k]], fill=(20, 16, 12), font=letra(E * 3, True), anchor='mm', align='center')
    x0, y0, x1, y1 = [v * E for v in P['lengua']]; d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=tono(h['A']), outline=(250, 246, 230))
    for m in P['muelles']:
        x0, y0, x1, y1 = [v * E for v in m['r']]; va = abs(h[m['de']] - m['h']) < 0.8; d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=(60, 255, 120) if va else (150, 40, 30))
    x0, y0, x1, y1 = [v * E for v in P['puerta']]; d.rectangle([x0, y0, x1 - 1, y1 - 1], outline=(255, 240, 120), width=2)
    for k, n in NOM.items():
        x, y = P['sitios'][k]; d.text((x * E, y * E), n, fill=(255, 255, 255), font=letra(int(E * 2.5)), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0))
    return im
if modo != 'tres': panel(modo).save(sal)
else:
    T = [('arriba', 'Como se la encuentra. El del oeste arriba, pegado por el hielo'), ('nivel', 'A la misma altura: los dos se tocan y se cruza'), ('abajo', 'Con siete encima: el del este sube con su gente')]; L = [panel(k) for k, _ in T]; w, a = L[0].size; im = Image.new('RGB', (w * 3 + 40, a + 46), (8, 8, 10)); d = ImageDraw.Draw(im)
    for i, (k, t) in enumerate(T): im.paste(L[i], (i * (w + 20), 46)); d.text((i * (w + 20) + 8, 10), t, fill=(240, 226, 190), font=letra(20, True))
    im.save(sal)
