# hundida_lamina.py <plano.json> <salida.png> [baja|alta|noche|doble]: el plano de las Calles, como se ve en la pantalla (girado 45 grados). `baja` y `alta`, lo que se pisa con cada agua; `noche`, los caminos de los de esa noche: en rojo donde a cada uno lo para lo suyo,
# en claro por donde siguen cuando se les quita. `doble` pone las dos aguas una al lado de la otra.
import json, sys, math
from PIL import Image, ImageDraw, ImageFont
D = json.load(open(sys.argv[1])); W, H = D['W'], D['H']; K = 4.2
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
OX, OY = H * K * 0.7071 + 10, 26; AN, AL = int((W + H) * K * 0.7071 + 20), int((W + H) * K * 0.7071 * 0.62 + 60)
def P(x, y, h=0): return ((x - y) * K * 0.7071 + OX, (x + y) * K * 0.7071 * 0.62 + OY - h * K * 0.62)
def pinta(q):
    im = Image.new('RGB', (AN, AL), (9, 12, 15)); d = ImageDraw.Draw(im); alta = q == 'alta'
    agua = lambda k: (18, int(44 + 20 * k), int(52 + 26 * k))
    for s in range(W + H):
        for x in range(max(0, s - H + 1), min(W, s + 1)):
            y = s - x; i = y * W + x; u = D['que'][i]
            if not u: continue
            su, al, ar = D['suelo'][i], D['alto'][i], D['arco'][i]; ve = D['a'][i] if alta else D['b'][i]
            if u in (2, 4): h = al if u == 2 else al; c = (150, 138, 118) if u == 2 else (74, 66, 70)
            elif u == 5: h = al; c = (196, 170, 120)
            elif u == 6 and alta: h = ar; c = (172, 150, 118)
            elif u == 8: h = ar; c = (150, 110, 60)
            elif u == 7: h = su + 1; c = (88, 76, 66)
            else: h = su; c = (92, 88, 92) if su > -0.1 and su < 4 else (86, 74, 60) if su > -1 else (128, 120, 110) if su >= 4 else (40, 44, 46)
            if u == 6 and not alta: c = (70, 60, 74)
            niv = 4.2 if alta else -1.3
            if h < niv: k = min(1, (niv - h) / 5); c = tuple(int(a * 0.3 * (1 - k * 0.6) + b) for a, b in zip(c, agua(1 - k))); h = niv
            elif not ve and u not in (4, 7): c = tuple(int(a * 0.62) for a in c)
            X, Y = P(x, y, h); r = K * 0.7071; z = r * 0.62
            if h > su + 0.5 and h > niv + 0.5: d.polygon([(X - r, Y + z), (X, Y + 2 * z), (X + r, Y + z), (X + r, Y + z + (h - max(su, niv)) * K * 0.62), (X, Y + 2 * z + (h - max(su, niv)) * K * 0.62), (X - r, Y + z + (h - max(su, niv)) * K * 0.62)], fill=tuple(int(a * 0.5) for a in c))
            d.polygon([(X, Y), (X + r, Y + z), (X, Y + 2 * z), (X - r, Y + z)], fill=c)
    for f in D['flotan']:
        a = math.radians(f['g']); c, s = math.cos(a), math.sin(a); h = 4.55 if alta else (0.55 if f['que'] == 'canoa' else -0.95)
        if f['id'] == 'barca' and not alta: continue
        L = [P(f['x'] + c * u * f['l'] / 2 - s * v * f['an'] / 2, f['y'] + s * u * f['l'] / 2 + c * v * f['an'] / 2, h) for u, v in ((-1, 0), (-0.8, -1), (0.8, -1), (1, 0), (0.8, 1), (-0.8, 1))]; d.polygon(L, fill=(206, 164, 92) if alta else (120, 92, 58), outline=(60, 40, 22))
    f11, f14 = F(11), F(14)
    def punto(x, y, h, c, r=4): X, Y = P(x, y, h); d.ellipse((X - r, Y - r, X + r, Y + r), fill=c, outline=(0, 0, 0))
    if q != 'noche':
        for t in D['toldos']: a, b = t['L'][0], t['L'][2]; d.line([P(*a), P(*b)], fill=(226, 92, 70), width=2)
        for x, y, q1, n, al in D['peleas']: punto(x, y, 4.6 if al else 0, (214, 70, 60) if al else (120, 190, 200), 3)
        for c in D['cofres']: punto(c['x'], c['y'], 4.8 if c.get('alto') else 0.2, (250, 214, 90), 4)
        for c in D['chicos']: punto(c['x'], c['y'], 4.8, (255, 140, 60), 4)
        for k, c in D['cosas'].items():
            if 'y' in c: punto(c['x'], c['y'], 0.3 if k not in ('palma',) else 9, (255, 60, 200), 5)
        for x, y in D['faroles']: punto(x, y, 2, (255, 230, 150), 3)
        if not alta:
            for x, y, n in D['lugares']: X, Y = P(x, y, 5); f = F(13); w = d.textlength(n, font=f); d.text((min(max(4, X - w / 2), AN - w - 4), Y - 16), n, fill=(250, 240, 214), font=f, stroke_width=3, stroke_fill=(0, 0, 0))
    else:
        COL = dict(novia=(255, 255, 255), perro=(255, 190, 90), mujer=(255, 130, 170), nino=(255, 170, 200), guardia=(130, 170, 255), preso=(200, 130, 255), barquero=(90, 220, 220), nina=(255, 240, 120), tamborilero=(255, 120, 60), sacerdote=(150, 255, 150), farolera=(255, 220, 60), ladron=(190, 190, 190))
        for cual, an in (('casi', 2), ('nada', 3)):
            for k, t in D[cual].items():
                L = [P(x, y, 1) for x, y in t['L']]; c = COL[k]; c = c if cual == 'nada' else tuple(int(v * 0.72) for v in c)
                if cual == 'nada': d.line(L, fill=c, width=an)
                else: [d.line(L[i:i + 2], fill=c, width=an) for i in range(0, len(L) - 1, 2)]
        puestos = []
        for k, t in D['nada'].items():
            x, y = t['L'][-1]; punto(x, y, 1, (230, 30, 30), 6); X, Y = P(x, y, 1); Y -= 6
            while any(abs(X - a) < 70 and abs(Y - b) < 13 for a, b in puestos): Y += 13
            puestos.append((X, Y)); d.text((X + 9, Y), k, fill=COL[k], font=f14, stroke_width=3, stroke_fill=(0, 0, 0))
    d.text((12, 6), {'baja': 'el agua abajo: las calles', 'alta': 'el agua arriba: las azoteas', 'noche': 'esa noche: lo que paró a cada uno (rojo), y por dónde sigue si se le quita (a trazos)'}[q], fill=(240, 232, 214), font=F(20)); return im
q = sys.argv[3] if len(sys.argv) > 3 else 'baja'
if q == 'doble': a, b = pinta('baja'), pinta('alta'); im = Image.new('RGB', (a.width, a.height * 2)); im.paste(a, (0, 0)); im.paste(b, (0, a.height))
else: im = pinta(q)
if len(sys.argv) > 4: an = int(sys.argv[4]); im = im.resize((an, int(im.height * an / im.width)), Image.LANCZOS)
im.save(sys.argv[2])
