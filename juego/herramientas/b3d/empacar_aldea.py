# Empaca la gente y los animales de las aldeas (hornear_b.cjs con ALDEA_B=1 y hornear_bestias.cjs con lo de aldea_bichos.mts) ENCIMA del paquete del B
# (juego/public_prueba/mov/b) sin tocar lo que ya estaba: un atlas por cuerpo (al_<id>, con su relieve; el teléfono baja solo el de quien vive en ese pueblo) y claves
# nuevas en `m`. A los que tienen nombre se les suma lo que les faltaba (caminar, calentarse las manos, conversar, descansar) en su atlas aparte (aln_<id>).
# El paso (caminar y correr) va en un atlas aparte (`alp_<id>`): son 16 cuadros por rumbo y solo hacen falta mientras alguien anda; el teléfono lo suelta cuando se queda en lo suyo.
# El reposo del pueblo de los que tienen nombre (`p_quieto`) también va solo (`alq_<id>`): es lo que más se ve, y con él no hace falta tener a mano todos sus gestos.
# Los que ya caminaban con 8 cuadros en su atlas de siempre (`b_<id>`, que no se toca) llevan el paso nuevo como `p_caminar`.
# El manifiesto se lee recién al final y se escribe de una vez: si otra sesión lo cambió mientras tanto, no se pierde nada. Imprime las claves de antes y de ahora.
# Uso: python3 juego/herramientas/b3d/empacar_aldea.py [carpeta de gente] [carpeta de animales] [ids]   (SAL_B=<copia de mov/b> para ensayar sin tocar lo publicado)
import hashlib, json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alto_sano import guarda_alto  # (el alto siempre sin pérdida)
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.realpath(os.environ.get('SAL_B') or os.path.join(AQUI, '../../public_prueba/mov/b')); ANCHO = 1024; REL_Q = 80
GENTE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/w/aldea_c'; BICHOS = sys.argv[2] if len(sys.argv) > 2 else '/tmp/w/bichos_c'; SOLO = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
hecho = {}; peso = 0; pix = 0
def guarda(img, nom, suf, **kw):
    global peso
    t = os.path.join(SAL, nom + suf + '.tmp.webp'); guarda_alto(img, t) if suf == '_h' else img.save(t, 'WEBP', **kw); arch = f'{nom}{suf}.{hashlib.md5(open(t, "rb").read()).hexdigest()[:8]}.webp'; os.replace(t, os.path.join(SAL, arch)); peso += os.path.getsize(os.path.join(SAL, arch)); return [arch, img.width, img.height]
def empaca(base, id_, nom, items):
    """Los cuadros pedidos en hojas de ANCHO, con su relieve. Devuelve (atlas, relieve, claves de `m`)."""
    global pix
    ims, rels, igual = {}, {}, {}
    for (a, d, i, f) in items:
        if not f['f']: continue
        p = os.path.join(base, id_, f['f']); ims[(a, d, i)] = Image.open(p).convert('RGBA'); fn, fh = p[:-4] + '_n.png', p[:-4] + '_h.png'
        if os.path.exists(fn) and os.path.exists(fh): rels[(a, d, i)] = (Image.open(fn).convert('RGBA'), Image.open(fh).convert('RGBA'))
    # los cuadros iguales (los bucles que vuelven sobre sí) van una sola vez
    vis = {}
    for k, im in ims.items():
        h = (im.size, hashlib.md5(im.tobytes()).hexdigest()); igual[k] = vis.setdefault(h, k)
    its = sorted({v for v in igual.values()}, key=lambda k: (-ims[k].height, k[1])); hojas = []; hoja = []; x = y = fila = 0; pos = {}
    for k in its:
        im = ims[k]
        if x + im.width > ANCHO: x = 0; y += fila + 1; fila = 0
        if y + im.height > 2048: hojas.append((hoja, y + fila)); hoja = []; x = y = fila = 0
        pos[k] = (len(hojas), x, y); hoja.append((im, x, y, rels.get(k))); x += im.width + 1; fila = max(fila, im.height)
    if hoja: hojas.append((hoja, y + fila))
    nombres = []; at, re_ = {}, {}
    for q, (hoja, alto) in enumerate(hojas):
        n = f'{nom}_{q}'; ancho = max(xx + im.width for im, xx, _, _ in hoja); a = Image.new('RGBA', (ancho, alto + 1), (0, 0, 0, 0)); pix += ancho * (alto + 1)
        for im, xx, yy, _ in hoja: a.paste(im, (xx, yy))
        at[n] = guarda(a, n, '', lossless=True, method=4); nombres.append(n)
        for suf, ii in (('_n', 0), ('_h', 1)):
            gr = Image.new('RGBA', (ancho, alto + 1), (0, 0, 0, 0))
            for im, xx, yy, r in hoja:
                if r: gr.paste(r[ii], (xx, yy))
            re_[n + suf] = guarda(gr, n, suf, quality=REL_Q, method=6, alpha_quality=60)
    ms = {}; por = {}
    for (a, d, i, f) in items: por.setdefault((a, d), {})[i] = f
    for (a, d), frs in por.items():
        l = []
        for i in sorted(frs):
            f = frs[i]; k = igual.get((a, d, i))
            if k is None: l.append([nombres[0], 0, 0, 1, 1, 0, 0]); continue
            q, xx, yy = pos[k]; l.append([nombres[q], xx, yy, f['w'], f['h'], f['ax'], f['ay']])
        ms[f'{id_}/{a}/{d}'] = l
    return at, re_, ms
for base, tipo in ((GENTE, 'g'), (BICHOS, 'b')):
    for id_ in sorted(os.listdir(base)):
        mf = os.path.join(base, id_, 'meta.json')
        if not os.path.exists(mf) or (SOLO and id_ not in SOLO): continue
        M = json.load(open(mf)); base_nom = (id_[3:] if id_.startswith('al_') else id_); nom_ = ('al_' if id_.startswith('al') else 'aln_') + base_nom; at_t, re_t, ms_t, ncu = {}, {}, {}, 0
        de = lambda acc: 'alp_' if acc in ('caminar', 'correr') else 'alq_' if acc == 'p_quieto' else ''
        for grupo in (('', 'alp_', 'alq_') if tipo == 'g' else (None,)):
          nom = grupo + base_nom if grupo else nom_; items = []
          for acc, dirs in M['acc'].items():
            if grupo is not None and de(acc) != grupo: continue
            for d, frs in dirs.items():
                for i, f in enumerate(frs): items.append((acc, d, i, f))
          if not items: continue
          AT, RE, MS = empaca(base, id_, nom, items); at_t.update(AT); re_t.update(RE); ms_t.update(MS); ncu += len(items)
        hecho[id_] = {'atlas': at_t, 'rel': re_t, 'm': ms_t, 'zb': M.get('zb'), 'pies': M.get('pies'), 'tipo': tipo, 'pref': [nom_ + '_', 'alp_' + base_nom + '_', 'alq_' + base_nom + '_'], 'mpx': round(sum(v[1] * v[2] for v in at_t.values()) / 1e6, 2)}
        print(id_, 'atlas', len(at_t), 'cuadros', ncu, 'Mpx', hecho[id_]['mpx'])

MAN = os.path.join(SAL, 'manifiesto.json'); man = json.load(open(MAN)); antes = {k: len(v) for k, v in man.items() if isinstance(v, (dict, list))}
viejos = []
for id_, h in hecho.items():
    for k in [k for k in man['atlas'] if any(k.startswith(q) and k[len(q):].isdigit() for q in h['pref'])]:
        for t, q in (('atlas', k), ('rel', k + '_n'), ('rel', k + '_h')):
            if q in man[t]: viejos.append(man[t][q][0]); del man[t][q]
    if h['tipo'] == 'g' and not id_.startswith('al'):
        # (los que tienen nombre: solo lo que no tenían; lo de una corrida anterior de aquí se cambia. El paso de los que ya caminaban va con su propio nombre)
        q = man['m'].get(f'{id_}/caminar/s'); suyo = q and not str(q[0][0]).startswith(('aln_', 'alp_', 'alq_'))
        if suyo:
            h['m'] = {k.replace('/caminar/', '/p_caminar/'): l for k, l in h['m'].items()}
            for d in (h['zb'], h['pies'], (h['pies'] or {}).get('firme')):
                if d and 'caminar' in d: d['p_caminar'] = d.pop('caminar')
        choca = [k for k in h['m'] if k in man['m'] and not str(man['m'][k][0][0]).startswith(('aln_', 'alp_', 'alq_'))]
        if choca: print('OJO, ya lo tenía y no se toca:', id_, sorted({k.split('/')[1] for k in choca}))
        for k in choca: del h['m'][k]
    else:
        for k in [k for k in man['m'] if k.startswith(id_ + '/')]: del man['m'][k]
    man['atlas'].update(h['atlas']); man['rel'].update(h['rel']); man['m'].update(h['m'])
    for c in ('zb', 'pies'):
        if h[c]:
            v = man.setdefault(c, {}).setdefault(id_, {})
            for a, q in h[c].items():
                if id_.startswith('al') or a not in v or a in ('quieto', 'firme') or f'{id_}/{a}/s' in h['m']: v[a] = q
en = {v[0] for t in ('atlas', 'rel') for v in man[t].values()}
json.dump(man, open(MAN + '.tmp', 'w'), separators=(',', ':')); os.replace(MAN + '.tmp', MAN)
for v in viejos:
    if v not in en and os.path.exists(os.path.join(SAL, v)): os.remove(os.path.join(SAL, v))
print('antes', antes); print('ahora', {k: len(v) for k, v in man.items() if isinstance(v, (dict, list))}); print(len(hecho), 'cuerpos,', round(peso / 1e6, 1), 'MB en disco,', round(pix * 4 / 1e6, 1), 'MB abiertos todos')
