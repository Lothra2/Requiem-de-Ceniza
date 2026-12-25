#!/usr/bin/env python3
"""La piel de los objetos del mundo: ver enriquecer.cpp. Lee los atlas de objetos ya horneados (color, normales y alto), le devuelve a cada punto su material (los
colores del motor son exactos) y le corre el escalón de la rampa con lo que le hizo el tiempo.

  npx tsx juego/hornear/textura/rampas.mts /tmp/rampas.json
  g++ -O3 -march=x86-64-v2 -shared -fPIC -o /tmp/enriquecer.so juego/hornear/textura/enriquecer.cpp
  python3 juego/hornear/textura/enriquecer.py lab salida.png "acto_hito|a1_cruz" "casa_dos_pisos|abandonada" ...      (antes y ahora, al doble)
  python3 juego/hornear/textura/enriquecer.py todo <carpeta con los atlas originales> [procesos]      (reescribe los atlas `o` en juego/public/assets)
"""
import ctypes, json, os, re, sys, zlib
import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
ASSETS = os.path.join(RAIZ, 'juego/public/assets')
RAMPAS = os.environ.get('RAMPAS', '/tmp/rampas.json')
SO = os.environ.get('SO', '/tmp/enriquecer.so')
NADA, PIEDRA, MADERA, TEJA, PIZARRA, REVOQUE, METAL, TIERRA, HOJA, NIEVE, LADRILLO, TELA, HUESO, PAJA, ORO, HIELO = range(16)
REGLAS = [
    (NADA, r'^(cu_|ic_|ar_|be_|fx_|a45_)'), (TEJA, r'^teja$'), (PIZARRA, r'^pizarra$'),
    (LADRILLO, r'ladrillo|bloques|sillar|adoquin|losa'), (PIEDRA, r'piedra_musgo|lapida_musgo'),
    (NADA, r'(^|_)(luz|fuego|llama|brasa|chispa|lava|runa|ojo|estrella|humo|niebla|agua|charco|charca|espuma|vidrio|vitral|cristal|cera|sangre|carne|magia|portal|haz|destello|rayo|alma|vacio|hueco|negro|fondo|reflejo|lenteja|gema|rubi|zafiro|esmeralda|amatista|topacio|diamante|bio|telarana|seda|baba|piel|pelo|pluma|hongo|flor|pez|tentaculo|ventosa|vena|resina|huevo|membrana|vapor|nube|ascua|herida|rosa|rata|sello|icor|nucleo|lazo|cielo|luna|vino|esmalte|halo|agua\w*)(_|$)|_luz|luz_'),
    (REVOQUE, r'revoque|_cal$|adobe|estuco|fresco|yeso|encalado'),
    (NIEVE, r'nieve(?!_roca)|escarcha|(^|_)sal(_|$)'), (HIELO, r'hielo|serac|glaciar|caramb'),
    (PAJA, r'paja|heno|palma_seca'),
    (HOJA, r'hoja|follaje|pasto|musgo|hiedra|liana|maleza|alga|liquen|brezo|aulaga|agujas|acebo|helecho|cacto|zarza|otono|barba|moho|_palma$|pino$|sauce|tallo'),
    (MADERA, r'madera|(^|_)mad_|tabla|corteza|tronco|roble|haya|abedul|raiz|rama|viga|baobab|corcho|lena'),
    (ORO, r'oro|dorado'), (METAL, r'hierro|oxido|acero|bronce|laton|plomo|plata|cobre|hollin|metal'),
    (HUESO, r'hueso|osario|calavera|cuerno|concha|percebe|coral|nacar|quitina|craneo'),
    (TELA, r'tela|venda|mortaja|(^|_)vela|alfombra|terciopelo|cuerda|soga|lana|arpillera|cuero|lino|escudo|cinta'),
    (TIERRA, r'tierra|barro|arena|lodo|ceniza|carbon|polvo|grava|cascajo'),
    (PIEDRA, r'piedra|roca|marmol|granito|caliza|toba|basalto|obsidiana|porfido|arenisca|lapida|estatua|labra|estratos|glifos|estrias|^bor_|^cem_|jade|lapis|pizarra|liso|pulid|yunque|cantera|rv_|mu_|dec_'),
]
def clase(n):
    for c, r in REGLAS:
        if re.search(r, n): return c
    return NADA
#            musgo mugre griet chorr desg  seco  escar algas
HUMEDO, TEMA = [.55, .6, .6, .7, .85, .0, .0, .0], {}
for t in 'paramo cementerio cripta catacumbas monasterio campo casas pueblo pueblo_b campamento acto1 arboles sueno puente_solo'.split(): TEMA[t] = (HUMEDO, 'ext_musgo', 'tierra')
for t in 'desierto acto2 tumba'.split(): TEMA[t] = ([.0, .62, .7, .25, 1, .34, 0, 0], None, 'des2_arena')
for t in 'selva templo_selva acto3'.split(): TEMA[t] = ([1, .5, .5, .8, .8, 0, 0, .25], 'bor_musgo', 'tierra')
for t in 'nieve hielo acto4'.split(): TEMA[t] = ([.12, .3, .7, .5, .8, 0, .4, 0], 'abo_musgo', 'tierra')
for t in 'infierno acto5 fortaleza'.split(): TEMA[t] = ([0, .7, .9, .5, 1, .5, 0, 0], None, 'campo_carbon')
for t in 'ahogada acto6 cloaca'.split(): TEMA[t] = ([.55, .5, .5, 1, .8, 0, 0, .7], 'ahg_alga', 'ahg_lodo')
for t in 'celestial acto7 arcano'.split(): TEMA[t] = ([0, .15, .55, .35, .7, .1, 0, 0], None, 'cel_ceniza')
for t in 'cueva mina'.split(): TEMA[t] = ([.3, .7, .7, .7, .9, 0, 0, 0], 'ext_musgo', 'tierra')
for t in 'comun misterio muebles'.split(): TEMA[t] = ([.22, .4, .5, .4, .8, 0, 0, 0], 'ext_musgo', 'tierra')
TEMA['abismo'] = ([0, .1, .7, .2, .8, 0, 0, 0], None, 'abi_roca')
SIN = {'monstruos', 'armas', 'personajes', 'cine'}
# (lo que no lleva la piel: portales, luces, agua, comida, sangre y lo que ya trae su textura propia de punta a punta)
NO = set('portal gore sangre fogata antorcha velas charco agua niebla humo trampa sello telarana telaranas gema orbe llama fuego brasa partitura libro pocion monedas pie luz luces'.split())

D = json.load(open(RAMPAS)); MATS = list(D['mat']); IM = {n: i for i, n in enumerate(MATS)}
CLASE = np.array([NADA if D['mat'][n]['e'] else clase(n) for n in MATS], np.int32); NLEV = np.zeros(len(MATS), np.int32); TABLA = np.zeros((len(MATS), 64, 3), np.uint8); DE = {}
for i, n in enumerate(MATS):
    R = np.array([[int(h[k:k + 2], 16) for k in (1, 3, 5)] for h in D['mat'][n]['r']], float); nl = min(64, (len(R) - 1) * 3 + 1); NLEV[i] = nl
    for k in range(nl):
        a, f = divmod(k, 3); c = R[a] + (R[min(len(R) - 1, a + 1)] - R[a]) * (f / 3); c = np.floor(c + 0.5).astype(int); TABLA[i, k] = c; DE.setdefault((c[0] << 16) | (c[1] << 8) | c[2], []).append((i, k))
L = ctypes.CDLL(SO); P = lambda a, t: a.ctypes.data_as(ctypes.POINTER(t))

def materiales(rgba):
    """El material y el escalón de cada punto: los colores del cuadro se reparten entre los materiales que mejor los explican."""
    a = rgba[..., 3] > 199; key = (rgba[..., 0].astype(np.int32) << 16) | (rgba[..., 1].astype(np.int32) << 8) | rgba[..., 2]; key[~a] = -1
    u, inv, n = np.unique(key, return_inverse=True, return_counts=True); cand = {int(k): DE.get(int(k), []) for k in u if k >= 0}; pes = {int(k): int(c) for k, c in zip(u, n)}; libres = {k for k in cand if cand[k]}; asig = {}
    while libres:
        s, q = {}, {}
        for k in libres:
            for m, _ in cand[k]: s[m] = s.get(m, 0) + pes[k]; q[m] = q.get(m, 0) + 1
        m = max(s, key=lambda x: s[x] * min(6, q[x]) ** 1.5); vistos = {}
        for k in list(libres):
            for mm, lv in cand[k]:
                if mm == m: asig[k] = (m, lv); libres.discard(k); break
    mt = np.full(len(u), -1, np.int32); lv = np.zeros(len(u), np.uint8)
    for i, k in enumerate(u):
        if int(k) in asig: mt[i], lv[i] = asig[int(k)]
    return mt[inv].reshape(a.shape), lv[inv].reshape(a.shape)

ACTOS = {'1': 'paramo', '2': 'desierto', '3': 'selva', '4': 'nieve', '5': 'infierno', '6': 'ahogada', '7': 'celestial'}
def tema_de(idv):
    oid, _, v = idv.partition('|'); t = D['tema'].get(oid)
    if t in ('comun', None):  # (lo común lleva la tierra en la variante: `bor_risco|nieve_alta_a`, `acto_hito|a3_tambor`)
        q = re.match(r'(paramo|cementerio|desierto|nieve|selva|infierno|ahogada|celestial|cueva|mina|cripta)_', v); a = re.match(r'a([1-7])_', v)
        if q: return q.group(1)
        if a: return ACTOS[a.group(1)]
    return t
def cuadro(idv, rgba, nr, al, ax, ay, fuerza=1.0):
    oid = idv.split('|')[0]; t = tema_de(idv)
    if t in SIN or t is None or NO & set(oid.split('_')): return None
    T, mus, mug = TEMA.get(t, TEMA['comun'])
    if idv.startswith('roca_penasco|c_'): T = [.5] + list(T[1:])  # (25 dic: la roca de las cuevas húmedas lleva su musgo acá, ya no en matas sueltas)
    rgba, nr, al = (np.ascontiguousarray(q) for q in (rgba, nr, al)); m, l = materiales(rgba); m = np.ascontiguousarray(m); l = np.ascontiguousarray(l)
    fuerza *= min(1.0, max(0.5, (max(rgba.shape[:2]) - 40) / 110)); ex = np.array([IM.get(mus, -1) if mus else -1, IM.get(mug, -1), IM['ladrillo'], IM.get('hierro_oxido', -1), IM['nieve']], np.int32); out = np.empty_like(rgba); h, w = rgba.shape[:2]
    L.enriquecer(w, h, P(rgba, ctypes.c_uint8), P(nr, ctypes.c_uint8), P(al, ctypes.c_uint8), ctypes.c_float(ax), ctypes.c_float(ay), P(m, ctypes.c_int32), P(l, ctypes.c_uint8), P(CLASE, ctypes.c_int32), P(NLEV, ctypes.c_int32), P(TABLA, ctypes.c_uint8), P(np.array(T, np.float32), ctypes.c_float), P(ex, ctypes.c_int32), ctypes.c_uint32(zlib.crc32(idv.encode()) & 0xffff), ctypes.c_float(fuerza), P(out, ctypes.c_uint8))
    return out

def archivo(m, sec, a, base):
    f = m[sec].get(a); f = f[0] if isinstance(f, list) else f
    return os.path.join(base, f) if f else None
def abrir(p): return np.array(Image.open(p).convert('RGBA'))

if __name__ == '__main__':
    M = json.load(open(os.path.join(ASSETS, 'manifiesto.json')))
    if sys.argv[1] == 'lab':
        base = os.environ.get('BASE', ASSETS); esc = int(os.environ.get('ESC', '2')); filas = []; cache = {}
        for idv in sys.argv[3:]:
            e = M['o'][idv]['f'][0]; at, x, y, w, h, ax, ay = e[:7]
            if at not in cache: cache[at] = [abrir(archivo(M, 'atlas', at, base)), abrir(archivo(M, 'rel', at + '_n', base)), abrir(archivo(M, 'rel', at + '_h', base))]
            c, n, a = (q[y:y + h, x:x + w] for q in cache[at]); o = cuadro(idv, c, n, a, ax, ay)
            if o is None: print('no lleva', idv); continue
            mt, _ = materiales(c); k = mt[mt >= 0]; print(idv, w, h, 'sin material', round(float(((mt < 0) & (c[..., 3] > 199)).sum() / max(1, (c[..., 3] > 199).sum())), 3), [(MATS[i], int(q), int(CLASE[i])) for i, q in sorted(zip(*np.unique(k, return_counts=True)), key=lambda z: -z[1])[:9]])
            filas.append((c, o))
        if os.environ.get('REJA'):  # muchas piezas en una reja: cada una con su antes y su ahora pegados
            CW, CH, N = (int(q) for q in os.environ['REJA'].split(',')); nf = (len(filas) + N - 1) // N; S = Image.new('RGBA', (CW * N, CH * nf), (52, 49, 44, 255))
            for k, (c, o) in enumerate(filas):
                ys, xs = np.where(c[..., 3] > 199); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; g = min(1.0, (CW / 2 - 4) / (x1 - x0), (CH - 4) / (y1 - y0))
                for i, q in enumerate((c, o)):
                    im = Image.fromarray(q[y0:y1, x0:x1]); im = im if g >= 1 else im.resize((max(1, int((x1 - x0) * g)), max(1, int((y1 - y0) * g))), Image.LANCZOS); S.alpha_composite(im, ((k % N) * CW + i * CW // 2 + 2, (k // N) * CH + 2))
            S.resize((S.size[0] * esc, S.size[1] * esc), Image.NEAREST).convert('RGB').save(sys.argv[2]); print(S.size); sys.exit()
        W = max(c.shape[1] for c, _ in filas) * 2 + 12; Hh = sum(c.shape[0] + 6 for c, _ in filas); S = Image.new('RGBA', (W, Hh), (52, 49, 44, 255)); y = 0
        for c, o in filas:
            for i, q in enumerate((c, o)): im = Image.fromarray(q); S.alpha_composite(im, (i * (W // 2) + 2, y + 2))
            y += c.shape[0] + 6
        S.resize((W * esc, Hh * esc), Image.NEAREST).convert('RGB').save(sys.argv[2]); print(S.size)
    elif sys.argv[1] == 'todo':
        # (los originales: una carpeta aparte con los atlas sin piel; `hechos.json` anota la huella de cada atlas ya vestido para no pasarle dos veces encima)
        import hashlib; from concurrent.futures import ProcessPoolExecutor
        orig = sys.argv[2]; proc = int(sys.argv[3]) if len(sys.argv) > 3 else 2; HECHOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hechos.json')
        hechos = json.load(open(HECHOS)) if os.path.exists(HECHOS) else {}; huella = lambda p: hashlib.sha1(open(p, 'rb').read()).hexdigest()[:12]
        por = {}
        for k, v in M['o'].items():
            for e in v['f']: por.setdefault(e[0], {}).setdefault(tuple(e[1:5]), (k, e))
        def uno(at):
            f = archivo(M, 'atlas', at, orig); d = archivo(M, 'atlas', at, ASSETS)
            if not os.path.exists(f): f = d
            if f == d and hechos.get(at) == huella(d): return at, 0, 0, 'ya'
            pn, ph = archivo(M, 'rel', at + '_n', ASSETS), archivo(M, 'rel', at + '_h', ASSETS)
            if not pn or not ph or not os.path.exists(pn): return at, 0, 0, 'sin relieve'
            c, n, a = abrir(f), abrir(pn), abrir(ph); s = c.copy(); q = 0
            for (x, y, w, h), (k, e) in por[at].items():
                o = cuadro(k, c[y:y + h, x:x + w], n[y:y + h, x:x + w], a[y:y + h, x:x + w], e[5], e[6])
                if o is not None: s[y:y + h, x:x + w] = o; q += 1
            if not q: return at, 0, 0, 'nada'
            antes = os.path.getsize(f); Image.fromarray(s).save(d, 'WEBP', lossless=True, method=4); return at, antes, os.path.getsize(d), q
        import multiprocessing as mp; mp.set_start_method('fork', force=True); globals()['uno'] = uno
        A = B = 0; solo = set(os.environ['SOLO'].split(',')) if os.environ.get('SOLO') else None
        with mp.Pool(proc) as pool:
            for at, a, b, q in pool.imap_unordered(uno, [k for k in por if not solo or k in solo]):
                A += a; B += b; print(at, a // 1000, b // 1000, q, flush=True)
                if b: hechos[at] = huella(archivo(M, 'atlas', at, ASSETS))
        json.dump(hechos, open(HECHOS, 'w'), indent=0, sort_keys=True); print('MB', round(A / 1e6, 1), '->', round(B / 1e6, 1), len(hechos), 'atlas vestidos')
