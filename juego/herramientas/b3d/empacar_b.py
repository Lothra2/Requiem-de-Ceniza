# Junta los cuadros sueltos de hornear_b.cjs en atlas webp y escribe juego/public_prueba/mov/b/manifiesto.json con el
# mismo formato del manifiesto de siempre: { atlas: { nombre: [archivo, w, h] }, h: {...}, m: {...} }.
# Cada cuadro: [atlas, x, y, w, h, ax, ay(, hx1, hy1, hx2, hy2)]. Uso: python3 juego/herramientas/b3d/empacar_b.py [calidad]
import hashlib, json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alto_sano import guarda_alto  # (el alto siempre sin pérdida)
CUADROS = os.environ.get('CUADROS_B', '/tmp/requiem-pruebas/b/cuadros')
SAL = os.path.join(os.path.dirname(__file__), '../../public_prueba/mov/b')
# sin pérdida por omisión: con tan pocos colores (unos 750 por atlas) pesa menos que con pérdida 85 y no lava el pixel;
# `python3 empacar_b.py 85` lo hace con pérdida
Q = int(sys.argv[1]) if len(sys.argv) > 1 else 0
ANCHO = 2048
os.makedirs(SAL, exist_ok=True)
for f in os.listdir(SAL):
    if f.endswith('.webp') or f == 'manifiesto.json': os.remove(os.path.join(SAL, f))
man = {'atlas': {}, 'rel': {}, 'h': {}, 'm': {}}
# (relieve) los gemelos _n y _h de cada cuadro, si el horneado los trae (RELIEVE_B): mismos lugares en atlas gemelos, como los de siempre
SIN_REL = os.environ.get('RELIEVE_B') == '0'
# el relieve sin pérdida pesaba unos 800 MB: va con pérdida (REL_Q=0 lo deja sin pérdida)
REL_Q = int(os.environ.get('REL_Q', '80'))
total = 0
for id_ in sorted(os.listdir(CUADROS)):
    mf = os.path.join(CUADROS, id_, 'meta.json')
    if not os.path.exists(mf): continue
    meta = json.load(open(mf)); g = meta['grupo']
    # todos los cuadros del cuerpo, del más alto al más bajo, en estantes
    items = []
    for acc, dirs in meta['acc'].items():
        for d, frs in dirs.items():
            for i, c in enumerate(frs): items.append((acc, d, i, c))
    imgs = {}
    for (acc, d, i, c) in items:
        if c['f']: imgs[(acc, d, i)] = Image.open(os.path.join(CUADROS, id_, c['f'])).convert('RGBA')
    rels = {}
    if not SIN_REL:
        for (acc, d, i, c) in items:
            if not c['f']: continue
            fn, fh = (os.path.join(CUADROS, id_, c['f'][:-4] + suf + '.png') for suf in ('_n', '_h'))
            if os.path.exists(fn) and os.path.exists(fh): rels[(acc, d, i)] = (Image.open(fn).convert('RGBA'), Image.open(fh).convert('RGBA'))
    orden = sorted(items, key=lambda it: -(it[3]['h'] or 0))
    # (teléfono, 5 dic 2026) AGRUPAR_B=rumbo: los cuadros de un mismo rumbo (todas las acciones) juntos, los grupos del más alto al más bajo.
    # Con todo mezclado por alto, un monstruo grande que camina y pega hacia un lado tocaba 6 a 16 atlas de 2048 (el demonio alado unos
    # 240 MB decodificados por rumbo; 30 MB agrupado) y en el teléfono no se podía soltar nada en una pelea. Ocupa un 6 a 8 % más de atlas.
    # Los cuadros salen iguales (el color va sin pérdida), pero el relieve con pérdida se vuelve a comprimir en otro lugar: cambia un poco.
    # Sin la variable, lo de siempre. Simulado con el manifiesto de ahora: scratchpad de la sesión, iph/simpack.py
    if os.environ.get('AGRUPAR_B') == 'rumbo':
        alto = {}
        for it in items: alto[it[1]] = max(alto.get(it[1], 0), it[3]['h'] or 0)
        orden = sorted(items, key=lambda it: (-alto[it[1]], it[1], -(it[3]['h'] or 0)))
    hojas = []; pos = {}
    x = y = fila = 0; hoja = []
    for it in orden:
        im = imgs.get(it[:3])
        if im is None: continue
        w, h = im.size
        if x + w > ANCHO: x = 0; y += fila + 1; fila = 0
        if y + h > ANCHO: hojas.append((hoja, y + fila)); hoja = []; x = y = fila = 0
        pos[it[:3]] = (len(hojas), x, y); hoja.append((im, x, y, rels.get(it[:3]))); x += w + 1; fila = max(fila, h)
    hojas.append((hoja, y + fila))
    nombres = []
    for k, (hoja, alto) in enumerate(hojas):
        ancho = max(xx + im.width for im, xx, yy, _ in hoja)
        a = Image.new('RGBA', (ancho, alto + 1), (0, 0, 0, 0))
        for im, xx, yy, _ in hoja: a.paste(im, (xx, yy))
        nom = f'b_{id_}_{k}'; tmp = os.path.join(SAL, nom + '.tmp.webp')
        if any(r for _, _, _, r in hoja):
            for suf, ii in (('_n', 0), ('_h', 1)):
                gr = Image.new('RGBA', (ancho, alto + 1), (0, 0, 0, 0))
                for im, xx, yy, r in hoja:
                    if r: gr.paste(r[ii], (xx, yy))
                t2 = os.path.join(SAL, nom + suf + '.tmp.webp'); guarda_alto(gr, t2) if suf == '_h' else gr.save(t2, 'WEBP', **({'quality': REL_Q, 'method': 6, 'alpha_quality': 60} if REL_Q else {'lossless': True, 'method': 4, 'exact': True}))
                arch2 = f'{nom}{suf}.{hashlib.md5(open(t2, "rb").read()).hexdigest()[:8]}.webp'; os.replace(t2, os.path.join(SAL, arch2))
                man['rel'][nom + suf] = [arch2, gr.width, gr.height]
        a.save(tmp, 'WEBP', **({'quality': Q, 'method': 6, 'alpha_quality': 100} if Q else {'lossless': True, 'method': 4}))
        # la huella en el nombre: el navegador y GitHub Pages guardan 10 min, y un atlas viejo con el manifiesto nuevo se rompe
        arch = f'{nom}.{hashlib.md5(open(tmp, "rb").read()).hexdigest()[:8]}.webp'; os.replace(tmp, os.path.join(SAL, arch))
        man['atlas'][nom] = [arch, a.width, a.height]; nombres.append(nom)
    for acc, dirs in meta['acc'].items():
        for d, frs in dirs.items():
            lista = []
            for i, c in enumerate(frs):
                if (acc, d, i) not in pos: lista.append([nombres[0], 0, 0, 1, 1, 0, 0]); continue
                k, xx, yy = pos[(acc, d, i)]
                f = [nombres[k], xx, yy, c['w'], c['h'], c['ax'], c['ay']]
                if c.get('hoja'): f += c['hoja']
                lista.append(f)
            man[g][f'{id_}/{acc}{d}' if d.startswith('@') else f'{id_}/{acc}/{d}'] = lista; total += len(lista)
    if meta.get('zb'): man.setdefault('zb', {})[id_] = meta['zb']
    if meta.get('pies'): man.setdefault('pies', {})[id_] = meta['pies']
    if meta.get('recetas'): man.setdefault('recetas', {})[id_] = meta['recetas']
# el pintor en vivo del juego (pintor_b.ts): la página, three.js, los modelos y los materiales, y las recetas y diseños de los héroes
import shutil, time
BASE3D = os.environ.get('B3D_BASE', '/home/user/b3d_base'); R = os.path.join(SAL, '..', 'b3d')
# (three.js va en lib3/, no en node_modules/: git ignora node_modules y en /prueba el pintor no cargaba; la página publicada apunta
# su importmap a ./lib3/)
# (24 dic 2026: UAL1 y UAL2 ya no viajan con el juego: sus movimientos van apretados, empacar_clips.py. Los originales están en fuentes/)
for rel in ['node_modules/three/build/three.module.js', 'node_modules/three/examples/jsm/loaders/GLTFLoader.js', 'node_modules/three/examples/jsm/utils/SkeletonUtils.js', 'node_modules/three/examples/jsm/utils/BufferGeometryUtils.js', 'Mannequin_F.glb', 'UAL_License.txt']:
    dst = os.path.join(R, rel.replace('node_modules/three/', 'lib3/'))
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy(os.path.join(BASE3D, rel), dst)
shutil.rmtree(os.path.join(R, 'node_modules'), ignore_errors=True)
for f in ['pintar_b.html', 'materiales.json']: shutil.copy(os.path.join(os.path.dirname(__file__), f), os.path.join(R, f))
_pag = os.path.join(R, 'pintar_b.html'); _t = open(_pag, encoding='utf-8').read().replace('./node_modules/three/', './lib3/')
open(_pag, 'w', encoding='utf-8').write(_t)
dis = json.load(open(os.path.join(os.path.dirname(__file__), 'disenos_b.json')))
man['disenos'] = {k: v for k, v in dis.items() if not k.startswith('_') and k != 'monstruos'}
man['versionB'] = time.strftime('%Y%m%d%H%M%S')
json.dump(man, open(os.path.join(SAL, 'manifiesto.json'), 'w'), separators=(',', ':'))
peso = sum(os.path.getsize(os.path.join(SAL, f)) for f in os.listdir(SAL))
print('cuadros', total, 'claves h', len(man['h']), 'm', len(man['m']), 'atlas', len(man['atlas']), f'{peso / 1e6:.1f} MB')
