# palacio_lamina.py <plano.json> <salida.png>: el plano del Palacio Ahogado en una lámina, con las puertas que solo están en el agua, la que solo está arriba, el puente, quién anda y por dónde van los de abajo. El JSON lo escribe palacio_plano.mts. (Los escondidos no salen.)
import json, sys
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); W, H, E = d['W'], d['H'], 9; im = Image.new('RGB', (W * E, H * E), (9, 13, 14)); g = ImageDraw.Draw(im, 'RGBA')
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 17); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
except Exception: F = f = ImageFont.load_default()
TONO = {'escalinata': (92, 110, 108), 'jardin': (66, 100, 78), 'salon': (122, 98, 70), 'cocina': (118, 86, 62), 'bodega': (96, 74, 58), 'galeria': (74, 108, 100), 'nicho': (62, 88, 84), 'vestidor': (120, 92, 104), 'bano': (88, 92, 116), 'rey': (132, 74, 66), 'aljibe': (60, 78, 96), 'trono': (104, 96, 128)}
for y in range(H):
    for x in range(W):
        i = y * W + x; c, s, p = d['cel'][i], d['sala'][i], d['puente'][i]
        if not c: continue
        t = TONO[d['SALAS'][s - 1]['id']] if 0 < s < 100 else (70, 76, 74); a = d['alto'][i]
        col = {1: tuple(min(255, int(v * (1 + a * 0.09))) for v in t), 2: (176, 184, 168), 3: (16, 28, 40), 5: (96, 106, 98)}[c]
        if p: col = (196, 150, 70) if (x + y) % 2 else (150, 110, 50)
        g.rectangle([x * E, y * E, x * E + E - 1, y * E + E - 1], fill=col)
def q(x, y): return (x * E, y * E)
for s in d['sombras']:
    L = [q(*p) for p in s['L']]
    if len(L) > 1: g.line(L, fill=(240, 220, 150, 110), width=2)
g.line([q(*p) for p in d['baile'] + d['baile'][:1]], fill=(250, 246, 230, 200), width=3)
for p in d['PASOS']:
    x0, y0, x1, y1 = p['r']; c = {'reflejo': (255, 204, 96), 'real': (230, 236, 226), 'arriba': (236, 92, 72), 'reja': (160, 170, 176)}[p['que']]
    L = [q(x0, y1), q(x1, y1)] if p['cara'] == 'n' else [q(x1, y0), q(x1, y1)]; g.line(L, fill=c, width=7)
m = d['MENTIRA']['r']; g.line([q(m[0], m[1]), q(m[2], m[1])], fill=(236, 92, 72), width=7); g.ellipse([*q(m[0] + 1, m[1] - 2.6), *q(m[0] + 3, m[1] - .6)], outline=(236, 92, 72), width=3)
for b in d['grupos']:
    x, y = q(b['p'][0] + .5, b['p'][1] + .5); r = 5 + b['n'] * 1.3; g.ellipse([x - r, y - r, x + r, y + r], fill=(255, 204, 96, 150) if b['fiesta'] else (108, 190, 140, 190)); g.text((x, y), str(b['n']), font=f, fill=(20, 16, 10), anchor='mm')
for c in d['COFRES']:
    if c.get('escondido'): continue
    x, y = q(c['p'][0] + .5, c['p'][1] + .5); g.rectangle([x - 6, y - 5, x + 6, y + 5], fill=(214, 160, 64), outline=(40, 24, 10), width=2)
for n in d['NICHOS']: x, y = q(n['x'] + .8, n['y']); g.rectangle([x - 5, y - 8, x + 5, y + 8], outline=(20, 30, 28), width=2, fill=None if n['falta'] else (64, 150, 120))
for s in d['SILLAS']: x, y = q(s['x'], s['y']); g.rectangle([x - 3, y - 3, x + 3, y + 3], fill=(70, 48, 30))
x, y = q(d['COPA']['x'], d['COPA']['y']); g.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(255, 230, 130), outline=(60, 30, 0), width=2); x, y = q(d['OFICIA']['x'], d['OFICIA']['y']); g.ellipse([x - 5, y - 5, x + 5, y + 5], outline=(255, 255, 255), width=3)
ya = set()
for l in d['LUGARES']:
    s = next(s for s in d['SALAS'] if s['id'] == l['id']); x, y = q(l['p'][0], l['p'][1] + 7.4) if l['id'] in ya else q((s['r'][0] + s['r'][2]) / 2, s['r'][1] - 2.1); ya.add(l['id']); w = g.textlength(l['n'][0], font=F); x = max(w / 2 + 4, min(W * E - w / 2 - 4, x)); g.rectangle([x - w / 2 - 5, y - 11, x + w / 2 + 5, y + 11], fill=(9, 13, 14, 215)); g.text((x, y), l['n'][0], font=F, fill=(236, 228, 204), anchor='mm')
L = [((255, 204, 96), 'puerta que solo está en el agua'), ((230, 236, 226), 'abierta arriba y abajo'), ((236, 92, 72), 'la puerta pintada (círculo) y la que el agua no muestra'), ((160, 170, 176), 'la reja del atajo, se abre de adentro'), ((196, 150, 70), 'el puente que en el agua no se cayó'), ((255, 204, 96), 'invitados: solo se ven abajo (cuántos)'), ((108, 190, 140), 'los de siempre (cuántos)'), ((250, 246, 230), 'por donde ella baila')]
for i, (c, t) in enumerate(L): y = H * E - 12 - (len(L) - i) * 19; g.rectangle([12, y, 34, y + 11], fill=c); g.text((42, y + 5), t, font=f, fill=(222, 222, 208), anchor='lm')
im = im.resize((int(W * E * .86), int(H * E * .86)), Image.LANCZOS); im.save(sys.argv[2]); print(im.size)
