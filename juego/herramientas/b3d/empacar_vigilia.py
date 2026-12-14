# (vigilia B, 14 dic 2026) Empaca el héroe de la vigilia del B (munecoV*, munecoVg*, munecoVc14 de `VIGILIA_B=1 hornear_b.cjs`) en sus
# propios atlas (`bv_<clase>_<k>`), sin tocar los atlas del mundo: en el manifiesto cambian solo esas claves (h, recetas) y versionB.
# Uso: python3 juego/herramientas/b3d/empacar_vigilia.py [clase ...]   (CUADROS_B=/tmp/requiem-pruebas/b/vigilia por omisión)
import hashlib, json, os, sys, time
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__))
CUADROS = os.environ.get('CUADROS_B', '/tmp/requiem-pruebas/b/vigilia')
SAL = os.path.join(AQUI, '../../public_prueba/mov/b')
ANCHO = 2048
man = json.load(open(os.path.join(SAL, 'manifiesto.json')))
ids = sys.argv[1:] or sorted(d for d in os.listdir(CUADROS) if os.path.exists(os.path.join(CUADROS, d, 'meta.json')))
for id_ in ids:
    meta = json.load(open(os.path.join(CUADROS, id_, 'meta.json')))
    for k in [k for k in man['atlas'] if k.startswith(f'bv_{id_}_')]:
        if os.path.exists(os.path.join(SAL, man['atlas'][k][0])): os.remove(os.path.join(SAL, man['atlas'][k][0]))
        del man['atlas'][k]
    accs = [a for a in meta['acc'] if a.startswith('munecoV')]
    for k in [k for k in man['h'] if k.split('/')[0] == id_ and k.split('/')[1].startswith('munecoV')]: del man['h'][k]
    items = [(acc, d, i, c) for acc in accs for d, frs in meta['acc'][acc].items() for i, c in enumerate(frs)]
    imgs = {it[:3]: Image.open(os.path.join(CUADROS, id_, it[3]['f'])).convert('RGBA') for it in items if it[3]['f']}
    # por acción y del más alto al más bajo: la vigilia de cada tamaño cae en sus atlas (no se baja lo del otro tamaño)
    orden = sorted(items, key=lambda it: (it[0].rstrip('0123456789').replace('munecoVg', 'munecoV'), -int(''.join(ch for ch in it[0] if ch.isdigit()) or 0), -(it[3]['h'] or 0)))
    hojas = []; pos = {}; x = y = fila = 0; hoja = []; grupo = None
    for it in orden:
        im = imgs.get(it[:3])
        if im is None: continue
        g = ''.join(ch for ch in it[0] if ch.isdigit())
        if grupo is not None and g != grupo and hoja: hojas.append((hoja, y + fila)); hoja = []; x = y = fila = 0
        grupo = g
        w, h = im.size
        if x + w > ANCHO: x = 0; y += fila + 1; fila = 0
        if y + h > ANCHO: hojas.append((hoja, y + fila)); hoja = []; x = y = fila = 0
        pos[it[:3]] = (len(hojas), x, y); hoja.append((im, x, y)); x += w + 1; fila = max(fila, h)
    if hoja: hojas.append((hoja, y + fila))
    nombres = []
    for k, (hoja, alto) in enumerate(hojas):
        ancho = max(xx + im.width for im, xx, yy in hoja)
        a = Image.new('RGBA', (ancho, alto + 1), (0, 0, 0, 0))
        for im, xx, yy in hoja: a.paste(im, (xx, yy))
        nom = f'bv_{id_}_{k}'; tmp = os.path.join(SAL, nom + '.tmp.webp'); a.save(tmp, 'WEBP', lossless=True, method=6)
        arch = f'{nom}.{hashlib.md5(open(tmp, "rb").read()).hexdigest()[:8]}.webp'; os.replace(tmp, os.path.join(SAL, arch))
        man['atlas'][nom] = [arch, a.width, a.height]; nombres.append(nom)
    for acc in accs:
        for d, frs in meta['acc'][acc].items():
            lista = []
            for i, c in enumerate(frs):
                if (acc, d, i) not in pos: lista.append([nombres[0], 0, 0, 1, 1, 0, 0]); continue
                k, xx, yy = pos[(acc, d, i)]; f = [nombres[k], xx, yy, c['w'], c['h'], c['ax'], c['ay']]
                if c.get('hoja'): f += c['hoja']
                lista.append(f)
            man['h'][f'{id_}/{acc}/{d}'] = lista
        man['recetas'].setdefault(id_, {})[acc] = meta['recetas'][acc]
    print(id_, len(items), 'cuadros', len(nombres), 'atlas', sum(os.path.getsize(os.path.join(SAL, man['atlas'][n][0])) for n in nombres) // 1024, 'KB')
man['versionB'] = time.strftime('%Y%m%d%H%M%S')
json.dump(man, open(os.path.join(SAL, 'manifiesto.json'), 'w'), separators=(',', ':'))
