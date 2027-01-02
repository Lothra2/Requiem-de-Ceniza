#!/usr/bin/env python3
# fortin_lamina.py <plano.json> <salida.png>: el plano del Fortín como se ve en pantalla (arriba la montaña, abajo el puerto), con las dos calles, los diez puestos, la gente y los rincones. El json sale de fortin_plano.mts.
import json, math, sys
from PIL import Image, ImageDraw, ImageFont
D = json.load(open(sys.argv[1])); W, H, CX, CY = D['W'], D['H'], D['CX'], D['CY']; S = 14; A0, A1, B0, B1 = -76, 76, -74, 90; IW, IH = int((A1 - A0) * S), int((B1 - B0) * S); S2 = math.sqrt(.5)
F = lambda n, g=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if g else ''), n)
im = Image.new('RGB', (IW, IH), (14, 16, 22)); px = im.load(); pisa, alto, mat = D['pisa'], D['alto'], D['mat']
COL = {0: (196, 208, 226), 1: (168, 166, 166), 2: (92, 92, 104), 3: (134, 118, 98), 4: (150, 148, 156), 5: (150, 190, 204)}
def cel(a, b): return CX + (a + b) * S2, CY + (b - a) * S2
for j in range(0, IH, 2):
    for i in range(0, IW, 2):
        x, y = cel(A0 + i / S, B0 + j / S); X, Y = int(math.floor(x)), int(math.floor(y))
        if not (1 <= X < W - 2 and 1 <= Y < H - 2): continue
        o = Y * W + X; h = alto[o]; c = COL[mat[o]]; l = h - alto[o + 1 + W]; k = max(.45, min(1.25, 1 - l * .12)) * (.66 + .03 * min(14, h)) * (1 if pisa[o] else .5); c = tuple(int(max(0, min(255, v * k))) for v in c)
        for u in (0, 1):
            for v in (0, 1): px[i + u, j + v] = c
d = ImageDraw.Draw(im, 'RGBA'); P = lambda a, b: ((a - A0) * S, (b - B0) * S)
def caja(r, **k): d.rounded_rectangle([*P(r[0], r[1]), *P(r[2], r[3])], radius=10, **k)
def letra(a, b, t, n=24, c=(255, 250, 235), g=False, an='mm'): x, y = P(a, b); d.text((x, y), t, font=F(n, g), fill=c, anchor=an, stroke_width=4, stroke_fill=(10, 12, 18))
NC = {'halla': 'casa de Halla', 'sellada': 'casa sellada', 'deposito': 'depósito', 'una': 'casa de Una y Ketil', 'aceite': 'la casa del aceite', 'kari': 'casa de Kari, vacía', 'tejedora': 'casa de Asa', 'vigdis': 'casa de Vigdis', 'sala': 'LA SALA LARGA', 'fragua': 'la fragua', 'hakon': 'casa de Hakon', 'orm': 'choza de Orm', 'huespedes': 'huéspedes'}
for x, y, r, _, kk, gg in D['ROCAS']: d.polygon([P(x + math.cos(t) * r * kk * math.cos(gg) - math.sin(t) * r * math.sin(gg), y + math.cos(t) * r * kk * math.sin(gg) + math.sin(t) * r * math.cos(gg)) for t in [i * math.pi / 12 for i in range(24)]], fill=(34, 36, 46, 255))
q = D['REDIL']; d.arc([*P(q['a'] - q['r'], q['b'] - q['r']), *P(q['a'] + q['r'], q['b'] + q['r'])], math.degrees(q['boca']) + 24, math.degrees(q['boca']) + 336, fill=(120, 116, 120, 255), width=14)
for q in D['BULTOS']:
    c, s = math.cos(q.get('giro') or 0), math.sin(q.get('giro') or 0); pts = [P(q['a'] + u * c - v * s, q['b'] + u * s + v * c) for u, v in ((-q['an'], -q['fo']), (q['an'], -q['fo']), (q['an'], q['fo']), (-q['an'], q['fo']))]
    d.polygon(pts, fill={'pila': (132, 178, 196, 255), 'fuego': (255, 132, 40, 255), 'hoyo': (12, 30, 44, 255), 'bloque': (186, 230, 244, 255), 'barda': (96, 78, 60, 255), 'tripa': (226, 200, 160, 230)}.get(q['q'], (104, 82, 62, 255)), outline=(16, 16, 20, 255))
for a, b, h in D['TUMBAS']: d.rectangle([*P(a - .7, b - .35), *P(a + .7, b + .35)], fill=(60, 62, 74, 255))
d.polygon([P(-15, 82.6), P(-12, 79.6), P(13, 79.6), P(17, 82.8), P(13, 86), P(-12, 86)], outline=(214, 176, 128, 255), width=5)
for c in D['CASAS']: caja(c['r'], fill=(70, 58, 50, 130 if c.get('abre') else 255), outline=(206, 170, 128, 255) if c.get('abre') else (30, 26, 24, 255), width=4)
E0 = D['EMPALIZADA']
for s in (-1, 1): d.line([P(s * E0['puerta'], E0['b']), P(s * 31, E0['b'])], fill=(58, 44, 36, 255), width=12)
def via(L, c, w, raya=0):
    Q = []
    for (a0, b0), (a1, b1) in zip(L, L[1:]):
        n = max(1, int(math.hypot(a1 - a0, b1 - b0) * 2)); Q += [P(a0 + (a1 - a0) * i / n, b0 + (b1 - b0) * i / n) for i in range(n)]
    for i in range(len(Q) - 1):
        if not raya or (i // raya) % 2 == 0: d.line([Q[i], Q[i + 1]], fill=c, width=w)
via([(-4, 79), (-4, 62), (-4, 50), (36, 50), (49.5, 45), (52, 36.6), (48.6, 28), (44, 14), (0, 13.4), (-48, 13.6), (-60.5, 9), (-62, 0), (-55, -6.4), (-36, -7.6)], (255, 176, 84, 220), 7)
via([(-4, 50), (-22.5, 48), (-22.5, 34.4), (-12, 32.8), (26, 32.8), (47.6, 34.8), (50, 28), (51, 11), (51, -3.6), (44, -8), (28, -8), (0, -9), (-27, -8)], (120, 196, 255, 230), 6, 3); via([(0, -9), (0, -44), (.5, -52), (3, -60), (4.6, -68)], (120, 196, 255, 230), 6, 3); via([(-19.3, 11), (-19.3, -5)], (190, 240, 255, 255), 6, 1)
luz = Image.new('RGBA', im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(luz)
NP = {'gemela': '1', 'guante': '2', 'perro': '3', 'familia': '4', 'sigrid': '5', 'siete': '6', 'eirik': '7', 'padre': '8', 'ulfar': '9', 'tuya': '10'}
for q in D['PUESTOS']:
    for (a, b) in [q['luz']] + ([(q['gancho'], E0['b'] - .2)] if q['gancho'] is not None and q['id'] not in ('tuya',) else []):
        if q['id'] == 'ulfar': continue
        x, y = P(a, b)
        for r in range(56, 8, -8): ld.ellipse([x - r, y - r, x + r, y + r], fill=(255, 190, 90, 16))
im = Image.alpha_composite(im.convert('RGBA'), luz); d = ImageDraw.Draw(im, 'RGBA')
for q in D['PUESTOS']:
    x0, y0 = P(q['a'] - q['an'] / 2, q['b'] - .45); x1, y1 = P(q['a'] + q['an'] / 2, q['b'] + .45); d.rectangle([x0, y0, x1, y1], fill=(206, 150, 90, 255) if q['id'] != 'ulfar' else (90, 70, 56, 255), outline=(20, 16, 12, 255), width=2)
    for i in range(q['platos']): x, y = P(q['a'] + (i - (q['platos'] - 1) / 2) * (q['an'] / (q['platos'] + .2)), q['b']); d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=(250, 246, 232, 255) if q['id'] != 'ulfar' else (40, 34, 30, 255))
    x, y = P(*q['luz']); d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(255, 214, 120, 255) if q['id'] != 'ulfar' else (50, 50, 60, 255))
    if q['gancho'] is not None: x, y = P(q['gancho'], E0['b'] - .2); d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=(255, 214, 120, 255) if q['id'] not in ('ulfar', 'tuya') else (50, 50, 60, 255), outline=(20, 16, 12, 255))
    x, y = P(q['a'], q['b'] + (-2.3 if q['mira'] == 'monte' else 2.6)); d.ellipse([x - 19, y - 19, x + 19, y + 19], fill=(132, 30, 34, 255), outline=(255, 236, 210, 255), width=3); d.text((x, y), NP[q['id']], font=F(23, True), fill=(255, 244, 226), anchor='mm')
for c in D['CASAS']: letra((c['r'][0] + c['r'][2]) / 2, (c['r'][1] + c['r'][3]) / 2 + (2.6 if c['id'] == 'sala' else 0), NC[c['id']], 20 if c['id'] != 'sala' else 27, (246, 226, 198), c['id'] == 'sala')
for g in D['GENTE']: x, y = P(*g['en']); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(104, 196, 120, 255), outline=(10, 20, 12, 255), width=2); letra(g['en'][0], g['en'][1] + 1.7, g['id'].replace('nino_nieve', 'el niño').replace('marinero', 'marinero').capitalize(), 18, (196, 240, 200))
for t, a, b, n in [('LA MONTAÑA', 0, -71.4, 30), ('a los Picos', 14, -64, 22), ('LA PUERTA NORTE', 12.6, -50.6, 22), ('LA EMPALIZADA, NUEVE GANCHOS Y UNO CORTO', -27, -50.4, 19), ('EL CAMPOSANTO', -41, -38.4, 24), ('LA LADERA', 47, -31.4, 22), ('LOS CORRALES', 63, 27.6, 22), ('EL PATIO DE LA JARLA', 0, 26.8, 24), ('EL PUERTO CHICO', -24, 79.4, 24), ('LA CANTERA', 27, 62.4, 20), ('EL BARRIO DE ABAJO', -52, 50, 22), ('el barco de Oyá', 2, 88, 20)]: letra(a, b, t, n, (255, 232, 180), True)
for k, (a, b) in enumerate([(-.9, 60.4), (34.4, 73.6), (-26.4, 65), (-16.4, 31.4), (23, 36.4), (-63, 24.6), (-34.8, .2), (19.2, 2), (-46.4, -18.2), (-19.3, 3), (24.2, -44.6), (-38.6, -43.4), (43.6, -14.6), (-64, 2.4)]): x, y = P(a, b); d.rounded_rectangle([x - 16, y - 16, x + 16, y + 16], radius=6, fill=(38, 74, 104, 255), outline=(206, 232, 250, 255), width=2); d.text((x, y), 'abcdefghijklmn'[k], font=F(21, True), fill=(236, 246, 255), anchor='mm')
ley = [('La calle de adelante', (255, 176, 84)), ('La calle de atrás', (120, 196, 255)), ('La escalera de hielo', (190, 240, 255)), ('Puestos', (200, 60, 64)), ('Rincones', (110, 168, 210)), ('Gente', (104, 196, 120))]; BX = Image.new('RGB', (im.width, 250), (14, 16, 22)); bd = ImageDraw.Draw(BX)
T = ['1 Halla a su gemela · 2 Una y Ketil a su hija · 3 Orm a su perra · 4 Hakon a los suyos · 5 Hakon a Sigrid · 6 Sigrun a los siete · 7 Vigdis a Eirik · 8 Kari a su papá · 9 Ulfar, volcado · 10 el que mira al mar', 'a el petirrojo · b el bloque con algo adentro · c la barca boca abajo · d lo que queda de un puesto · e las diez jarras · f los muñecos de nieve', 'g el trineo viejo y su cascabel · h el carbón, sin salida · i la tumba abierta desde adentro · j la escalera helada · k la torre de Kari · l el banco de piedra · m el redil vacío · n palos de más', 'Alturas: hielo 0 · barrio de abajo 2,6 · su calle de atrás 5 · patio 7,4 · lo alto 12,2 · la subida a los Picos hasta 18. Un cuadro del mapa: 150 x 140 celdas.']
bd.text((im.width - 30, 30), 'Cuenta sorpresas: a Rick no', font=F(24, True), fill=(255, 120, 110), anchor='rm'); x = 30
for t, c in ley: bd.rectangle([x, 20, x + 34, 40], fill=c); bd.text((x + 44, 30), t, font=F(24), fill=(236, 232, 224), anchor='lm'); x += 74 + bd.textlength(t, font=F(24))
for k, t in enumerate(T): bd.text((30, 78 + k * 44), t, font=F(21), fill=(222, 218, 208), anchor='lm')
out = Image.new('RGB', (im.width, im.height + BX.height)); out.paste(im.convert('RGB'), (0, 0)); out.paste(BX, (0, im.height)); w = int(sys.argv[3]) if len(sys.argv) > 3 else 1800; out = out.resize((w, int(out.height * w / out.width)), Image.LANCZOS); out.save(sys.argv[2]); print(out.size)
