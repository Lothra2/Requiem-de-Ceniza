# Empaca "la vida antes de la pelea" (hornear_b.cjs con VIDA_B=1) ENCIMA del paquete del B (juego/public_prueba/mov/b) sin tocar lo que ya
# estaba: atlas aparte (bv_<id>_<k>, con su relieve) y claves nuevas en `m` (of_comer, of_rezo, of_charla, of_cuclillas, v_alza, v_despierta,
# v_duerme, y de la ronda con antorcha v_ronda y v_vela). En `llama` queda, por cuadro de la ronda, dónde arde la antorcha respecto del ancla
# (null si la tapa el cuerpo): el juego le pone el fuego vivo y la luz (juego/vida_monstruos.ts, render/luces.ts).
# Uso: python3 juego/herramientas/b3d/empacar_vida.py <carpeta de poses> <carpeta de la ronda> [<carpeta extra>...]
import hashlib, json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alto_sano import guarda_alto  # (el alto siempre sin pérdida)
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQUI, '../../public_prueba/mov/b'); ANCHO = 2048; REL_Q = 80
CARP = sys.argv[1:]; RONDA = CARP[1]
man = json.load(open(os.path.join(SAL, 'manifiesto.json')))
NUEVAS = {'of_comer', 'of_rezo', 'of_charla', 'of_cuclillas', 'v_alza', 'v_despierta', 'v_duerme', 'v_ronda', 'v_vela'}
# fuera lo de una corrida anterior (de los monstruos: los heroes de la pantalla de elegir usan el mismo prefijo, `bv_<clase>_<k>` de empacar_vigilia.py, y el 23 dic esta linea se los llevo: nadie se veia en esa pantalla)
HEROES = {'berserker', 'templario', 'arcanista', 'cazadora', 'nigromante', 'monje', 'druida', 'alquimista'}
for k in [k for k in man['atlas'] if k.startswith('bv_') and k[3:].rsplit('_', 1)[0] not in HEROES]:
    for t, q in (('atlas', k), ('rel', k + '_n'), ('rel', k + '_h')):
        if q in man[t]:
            p = os.path.join(SAL, man[t][q][0]); os.path.exists(p) and os.remove(p); del man[t][q]
VIVAS = json.load(open(os.path.join(AQUI, 'datos_b.json')))['monstruos']
for k in [k for k in man['m'] if k.split('/')[1] in NUEVAS and k.split('/')[0] in VIVAS and man['m'][k] and str(man['m'][k][0][0]).startswith('bv_')]: del man['m'][k]
man['llama'] = {}
def llama(im, ax, ay):
    """El centro de la llama horneada (lo amarillo encendido), respecto del ancla; None si no se ve."""
    px = im.load(); xs = ys = n = 0; top = None
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a > 200 and r > 228 and g > 150 and b < 175 and r - b > 80: xs += x; ys += y; n += 1; top = y if top is None else top
    return [round(xs / n - ax, 1), round(ys / n - ay, 1)] if n >= 6 else None
ids = sorted({i for c in CARP for i in os.listdir(c) if os.path.exists(os.path.join(c, i, 'meta.json'))}); total = 0; peso = 0
for id_ in ids:
    items = []
    for c in CARP:
        mf = os.path.join(c, id_, 'meta.json')
        if not os.path.exists(mf): continue
        for acc, dirs in json.load(open(mf))['acc'].items():
            nom = {'caminar': 'v_ronda', 'quieto': 'v_vela'}.get(acc, acc) if c == RONDA else acc
            for d, frs in dirs.items():
                for i, f in enumerate(frs): items.append((nom, d, i, f, c))
    ims, rels = {}, {}
    for (a, d, i, f, c) in items:
        if not f['f']: continue
        p = os.path.join(c, id_, f['f']); ims[(a, d, i)] = Image.open(p).convert('RGBA'); fn, fh = p[:-4] + '_n.png', p[:-4] + '_h.png'
        if os.path.exists(fn) and os.path.exists(fh): rels[(a, d, i)] = (Image.open(fn).convert('RGBA'), Image.open(fh).convert('RGBA'))
    # cada acción en su atlas (el teléfono baja solo lo que ese grupo está haciendo); lo que se hace junto va junto
    GRUPO = {'of_comer': 0, 'of_rezo': 0, 'v_alza': 0, 'of_charla': 1, 'of_cuclillas': 1, 'v_despierta': 2, 'v_duerme': 2, 'v_ronda': 3, 'v_vela': 3}
    hojas = []; pos = {}
    for g in range(4):
        its = sorted([it for it in items if GRUPO[it[0]] == g and it[:3] in ims], key=lambda it: (-ims[it[:3]].height, it[1])); hoja = []; x = y = fila = 0
        for it in its:
            im = ims[it[:3]]
            if x + im.width > ANCHO: x = 0; y += fila + 1; fila = 0
            if y + im.height > ANCHO: hojas.append((hoja, y + fila)); hoja = []; x = y = fila = 0
            pos[it[:3]] = (len(hojas), x, y); hoja.append((im, x, y, rels.get(it[:3]))); x += im.width + 1; fila = max(fila, im.height)
        if hoja: hojas.append((hoja, y + fila))
    nombres = []
    for k, (hoja, alto) in enumerate(hojas):
        ancho = max(xx + im.width for im, xx, _, _ in hoja); nom = f'bv_{id_}_{k}'
        def guarda(img, suf, **kw):
            global peso
            t = os.path.join(SAL, nom + suf + '.tmp.webp'); guarda_alto(img, t) if suf == '_h' else img.save(t, 'WEBP', **kw); arch = f'{nom}{suf}.{hashlib.md5(open(t, "rb").read()).hexdigest()[:8]}.webp'; os.replace(t, os.path.join(SAL, arch)); peso += os.path.getsize(os.path.join(SAL, arch)); return [arch, img.width, img.height]
        a = Image.new('RGBA', (ancho, alto + 1), (0, 0, 0, 0))
        for im, xx, yy, _ in hoja: a.paste(im, (xx, yy))
        man['atlas'][nom] = guarda(a, '', lossless=True, method=4); nombres.append(nom)
        for suf, ii in (('_n', 0), ('_h', 1)):
            gr = Image.new('RGBA', (ancho, alto + 1), (0, 0, 0, 0))
            for im, xx, yy, r in hoja:
                if r: gr.paste(r[ii], (xx, yy))
            man['rel'][nom + suf] = guarda(gr, suf, quality=REL_Q, method=6, alpha_quality=60)
    por = {}
    for (a, d, i, f, c) in items: por.setdefault((a, d), {})[i] = f
    for (a, d), frs in por.items():
        lista, ll = [], []
        for i in sorted(frs):
            f = frs[i]
            if (a, d, i) not in pos: lista.append([nombres[0], 0, 0, 1, 1, 0, 0]); ll.append(None); continue
            k, xx, yy = pos[(a, d, i)]; q = [nombres[k], xx, yy, f['w'], f['h'], f['ax'], f['ay']] + (f['hoja'] if f.get('hoja') else []); lista.append(q); ll.append(llama(ims[(a, d, i)], f['ax'], f['ay']) if a in ('v_ronda', 'v_vela') else None)
        man['m'][f'{id_}/{a}/{d}'] = lista; total += len(lista)
        if a in ('v_ronda', 'v_vela'): man['llama'][f'{id_}/{a}/{d}'] = ll
    print(id_, 'atlas', len(nombres), 'cuadros', sum(len(v) for v in por.values()))
json.dump(man, open(os.path.join(SAL, 'manifiesto.json'), 'w'), separators=(',', ':'))
print('total', total, 'cuadros,', round(peso / 1e6, 1), 'MB')
