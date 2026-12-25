# Empaca UN cuerpo del B dentro del paquete que ya está (juego/public_prueba/mov/b) sin rehacer los demás: borra los atlas de ese
# cuerpo, arma los nuevos desde sus cuadros sueltos (como empacar_b.py, agrupados por rumbo como reempacar_b.py) y cambia en el
# manifiesto solo sus claves (h o m, zb, pies, recetas); los diseños, la página del pintor en vivo (mov/b3d) y versionB van al día.
# Uso: python3 juego/herramientas/b3d/empacar_uno.py <id> [<id>...]   (arcanista B11, 12 dic 2026: empacar_b.py rehace todo, ~20 min)
import hashlib, json, os, sys, time, shutil
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alto_sano import guarda_alto  # (el alto siempre sin pérdida)
Image.MAX_IMAGE_PIXELS = None
AQUI = os.path.dirname(os.path.abspath(__file__))
CUADROS = os.environ.get('CUADROS_B', '/tmp/requiem-pruebas/b/cuadros')
SAL = os.path.join(AQUI, '../../public_prueba/mov/b'); R = os.path.join(SAL, '..', 'b3d')
ANCHO = 2048; REL_Q = int(os.environ.get('REL_Q', '80'))
man = json.load(open(os.path.join(SAL, 'manifiesto.json')))
for id_ in sys.argv[1:]:
    meta = json.load(open(os.path.join(CUADROS, id_, 'meta.json'))); g = meta['grupo']
    # fuera lo de antes de este cuerpo
    for k in [k for k in man['atlas'] if k.startswith(f'b_{id_}_') and k[len(f'b_{id_}_'):].isdigit()]:
        if os.path.exists(os.path.join(SAL, man['atlas'][k][0])): os.remove(os.path.join(SAL, man['atlas'][k][0]))  # (tras juntar ramas el manifiesto puede nombrar atlas que ya no están)
        del man['atlas'][k]
        for suf in ('_n', '_h'):
            if k + suf in man['rel']:
                if os.path.exists(os.path.join(SAL, man['rel'][k + suf][0])): os.remove(os.path.join(SAL, man['rel'][k + suf][0]))
                del man['rel'][k + suf]
    for gg in ('h', 'm'):
        for k in [k for k in man[gg] if k.startswith(id_ + '/')]: del man[gg][k]
    items = [(acc, d, i, c) for acc, dirs in meta['acc'].items() for d, frs in dirs.items() for i, c in enumerate(frs)]
    imgs, rels = {}, {}
    for (acc, d, i, c) in items:
        if not c['f']: continue
        imgs[(acc, d, i)] = Image.open(os.path.join(CUADROS, id_, c['f'])).convert('RGBA')
        fn, fh = (os.path.join(CUADROS, id_, c['f'][:-4] + suf + '.png') for suf in ('_n', '_h'))
        if os.path.exists(fn) and os.path.exists(fh): rels[(acc, d, i)] = (Image.open(fn).convert('RGBA'), Image.open(fh).convert('RGBA'))
    alto = {}
    for it in items: alto[it[1]] = max(alto.get(it[1], 0), it[3]['h'] or 0)
    orden = sorted(items, key=lambda it: (-alto[it[1]], it[1], -(it[3]['h'] or 0)))
    hojas = []; pos = {}; x = y = fila = 0; hoja = []
    for it in orden:
        im = imgs.get(it[:3])
        if im is None: continue
        w, h = im.size
        if x + w > ANCHO: x = 0; y += fila + 1; fila = 0
        if y + h > ANCHO: hojas.append((hoja, y + fila)); hoja = []; x = y = fila = 0
        pos[it[:3]] = (len(hojas), x, y); hoja.append((im, x, y, rels.get(it[:3]))); x += w + 1; fila = max(fila, h)
    hojas.append((hoja, y + fila)); nombres = []
    for k, (hoja, alto_) in enumerate(hojas):
        ancho = max(xx + im.width for im, xx, yy, _ in hoja)
        a = Image.new('RGBA', (ancho, alto_ + 1), (0, 0, 0, 0))
        for im, xx, yy, _ in hoja: a.paste(im, (xx, yy))
        nom = f'b_{id_}_{k}'
        if any(r for _, _, _, r in hoja):
            for suf, ii in (('_n', 0), ('_h', 1)):
                gr = Image.new('RGBA', (ancho, alto_ + 1), (0, 0, 0, 0))
                for im, xx, yy, r in hoja:
                    if r: gr.paste(r[ii], (xx, yy))
                t2 = os.path.join(SAL, nom + suf + '.tmp.webp'); guarda_alto(gr, t2) if suf == '_h' else gr.save(t2, 'WEBP', **({'quality': REL_Q, 'method': 6, 'alpha_quality': 60} if REL_Q else {'lossless': True, 'method': 4, 'exact': True}))
                arch2 = f'{nom}{suf}.{hashlib.md5(open(t2, "rb").read()).hexdigest()[:8]}.webp'; os.replace(t2, os.path.join(SAL, arch2)); man['rel'][nom + suf] = [arch2, gr.width, gr.height]
        tmp = os.path.join(SAL, nom + '.tmp.webp'); a.save(tmp, 'WEBP', lossless=True, method=4)
        arch = f'{nom}.{hashlib.md5(open(tmp, "rb").read()).hexdigest()[:8]}.webp'; os.replace(tmp, os.path.join(SAL, arch))
        man['atlas'][nom] = [arch, a.width, a.height]; nombres.append(nom)
    n = 0
    for acc, dirs in meta['acc'].items():
        for d, frs in dirs.items():
            lista = []
            for i, c in enumerate(frs):
                if (acc, d, i) not in pos: lista.append([nombres[0], 0, 0, 1, 1, 0, 0]); continue
                k, xx, yy = pos[(acc, d, i)]; f = [nombres[k], xx, yy, c['w'], c['h'], c['ax'], c['ay']]
                if c.get('hoja'): f += c['hoja']
                lista.append(f)
            man[g][f'{id_}/{acc}{d}' if d.startswith('@') else f'{id_}/{acc}/{d}'] = lista; n += len(lista)
    for key in ('zb', 'pies', 'recetas'):
        if meta.get(key): man.setdefault(key, {})[id_] = meta[key]
    print(id_, 'cuadros', n, 'atlas', len(nombres))
# el pintor en vivo: la página y los materiales al día (con el importmap a lib3/, como empacar_b.py), los diseños y la versión
for f in ['pintar_b.html', 'materiales.json']: shutil.copy(os.path.join(AQUI, f), os.path.join(R, f))
_pag = os.path.join(R, 'pintar_b.html'); _txt = open(_pag, encoding='utf-8').read().replace('./node_modules/three/', './lib3/') # (leer antes de abrir para escribir: si no, el archivo queda vacío)
open(_pag, 'w', encoding='utf-8').write(_txt)
dis = json.load(open(os.path.join(AQUI, 'disenos_b.json')))
man['disenos'] = {k: v for k, v in dis.items() if not k.startswith('_') and k != 'monstruos'}
man['versionB'] = time.strftime('%Y%m%d%H%M%S')
json.dump(man, open(os.path.join(SAL, 'manifiesto.json'), 'w'), separators=(',', ':'))
