#!/usr/bin/env python3
"""Mete los fuegos horneados (hornear.mts, /tmp/w/lumbre) en sus propios atlas `o_lumbre_*`, con su relieve, y los anota en los dos manifiestos (el del juego y el de la prueba).
A las piezas de siempre les pone lo mismo que tienen las demás: la piel (textura/enriquecer.py) y el pie sin el plato de tierra (herramientas/disolver_discos.py).
Escribe juego/src/datos/lumbre_focos.ts: de qué fuego es cada pieza, dónde nace cada llama y de qué tamaño.
   python3 juego/hornear/lumbre/empacar.py [lamina salida.png id,id...]      (lamina: solo mira, no escribe nada)"""
import glob, hashlib, json, os, re, sys, time
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../..')); A = os.path.join(RAIZ, 'juego/public/assets/'); X = os.path.join(RAIZ, 'juego/public_prueba/mov/extra/'); D = '/tmp/w/lumbre/'
sys.path[:0] = [os.path.join(RAIZ, 'juego/hornear/textura'), os.path.join(RAIZ, 'juego/herramientas')]
_a, sys.argv = sys.argv, sys.argv[:1]
import enriquecer as EN, disolver_discos as DI
sys.argv = _a
M = {}
for f in sorted(glob.glob(D + 'meta_*.json')): M.update(json.load(open(f)))
USO = json.load(open('/tmp/w/uso.json')) if os.path.exists('/tmp/w/uso.json') else {}
def leer(k, q): b = D + k.replace('|', '__'); return tuple(np.fromfile(b + s, np.uint8).reshape(q['h'], q['w'], 4) for s in ('.c', '.n', '.a'))
def tizna(c, k):
    """La leña y las piedras de las fogatas rehechas van más oscuras (en el juego las alumbra su propio fuego); la brasa queda como está."""
    c = c.copy(); r = c[..., :3].astype(float); M = r.max(-1); m = r.min(-1); viva = (M > 150) & ((M - m) / np.maximum(M, 1) > 0.55) & (r[..., 0] >= r[..., 1]); q = (c[..., 3] > 0) & ~viva; r[q] *= k; c[..., :3] = r.astype(np.uint8); return c
COSTRA = re.compile(r'^(sed_brasa|arb_arbol_quemado|inf_forja)\|')
_CR = np.array([[16, 8, 7], [34, 13, 9], [62, 20, 10], [104, 30, 9], [156, 46, 10], [206, 74, 14], [240, 116, 26], [255, 164, 54], [255, 206, 104]], float)
def _ruido(h, w, paso, sem):
    g = np.random.default_rng(sem).random((h // paso + 3, w // paso + 3)); y, x = np.mgrid[0:h, 0:w] / paso; i, j = y.astype(int), x.astype(int); u, v = y - i, x - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return g[i, j] * (1 - u) * (1 - v) + g[i, j + 1] * (1 - u) * v + g[i + 1, j] * u * (1 - v) + g[i + 1, j + 1] * u * v
def costra(c, sem, mini=5):
    """La brasa que era una mancha lisa: costra negra con las grietas encendidas, más viva en el medio y apagada en el canto."""
    from scipy import ndimage as nd
    c = c.copy(); r = c[..., :3].astype(float); M = r.max(-1); m = r.min(-1); g = (c[..., 3] > 0) & (M > 140) & ((M - m) / np.maximum(M, 1) > 0.42) & (r[..., 0] >= r[..., 1]) & (r[..., 1] >= r[..., 2]); lab, n = nd.label(g, np.ones((3, 3)))
    h, w = g.shape; A, B = _ruido(h, w, 3, sem), _ruido(h, w, 7, sem + 1); grieta = 1 - np.abs(A * 2 - 1) * 1.9
    for i in range(1, n + 1):
        q = lab == i; k = int(q.sum())
        if k < mini: r[q] = r[q] * (0.8 if mini < 9 else 1); continue
        d = nd.distance_transform_edt(q); d /= max(1.6, d.max()); t = 0.18 + 0.42 * d + 0.5 * np.clip(grieta, 0, 1) * (0.45 + 0.55 * d) + (B - 0.5) * 0.45; t = np.clip(t, 0, 0.999)[q] * (len(_CR) - 1); r[q] = _CR[np.floor(t + 0.5).astype(int)]
    c[..., :3] = np.clip(r, 0, 255).astype(np.uint8); return c
def cera(c, ax, ay, F):
    """La cera bajo cada mecha va más apagada: con su propia llama al lado el juego la alumbra hasta el blanco y la llama se perdía en su vela."""
    c = c.copy(); r = c[..., :3].astype(float); V = r.max(-1); m = r.min(-1); S = (V - m) / np.maximum(V, 1); q = (c[..., 3] > 0) & (V > 128) & (S > 0.07) & (S < 0.62) & (r[..., 0] >= r[..., 1]) & (r[..., 1] >= r[..., 2]); Y, X = np.mgrid[0:c.shape[0], 0:c.shape[1]]; z = np.zeros_like(q)
    for f in F:
        if f[2]: continue
        dx, dy = X - ax - f[0], Y - ay - f[1]; z |= (np.abs(dx) <= 6) & (dy >= -1) & (dy <= 26)
    q &= z; k = (128 + (V - 128) * 0.42) / np.maximum(V, 1); r[q] = (r * k[..., None] * np.array([1, 0.965, 0.9]))[q]; c[..., :3] = np.clip(r, 0, 255).astype(np.uint8); return c
def adelante(c, n, a, cd, ox, oy, dx, dy, focos):
    """Lo que va delante de la llama es lo que se VE ahi en la pieza entera (con su piel), y solo hasta donde llega una llama. El motor pinta esa capa sin lo de atras, y lo que una pieza lleva adentro
    quedaba a la vista (25 dic 2026: la escalinata de la piramide del acto 3 salia en el juego como el muro de ladrillos que tiene por dentro, y la casa de la herreria igual)."""
    h, w = cd.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; bx, by = X + ox, Y + oy; den = (bx >= 0) & (bx < c.shape[1]) & (by >= 0) & (by < c.shape[0]); bx = np.clip(bx, 0, c.shape[1] - 1); by = np.clip(by, 0, c.shape[0] - 1); cerca = np.zeros((h, w), bool)
    for f in focos:
        if f[4] != 1: continue
        ex, ey = X - dx - f[0], Y - dy - f[1]; cerca |= (np.abs(ex) <= max(6, f[2]) * 0.8 + 16) & (ey <= 12) & (ey >= -(f[3] * 1.8 + 18))
    si = (cd[..., 3] > 0) & den & (c[by, bx, 3] > 200) & cerca
    if not si.any(): return None
    r = [np.where(si[..., None], q[by, bx], 0).astype(np.uint8) for q in (c, n, a)]; ys, xs = np.nonzero(si); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return tuple(q[y0:y1, x0:x1].copy() for q in r), dx - x0, dy - y0
def lista(k, m):
    """La pieza lista: (capas, ax, ay) de la base y de lo de adelante."""
    q = m['base']; c, n, a = leer('lu_' + k, q); ax, ay = q['ax'], q['ay']; cr = c
    if m['nueva']: c = tizna(c, 0.68)
    if not m['nueva']:
        e = EN.cuadro(k, c, n, a, ax, ay)
        if e is not None: c = e
    if any(not f[2] for f in m['f']): c = cera(c, ax, ay, m['f'])
    if COSTRA.match(k): c = costra(c, sum(map(ord, k)), 60 if k.startswith('inf_forja') else 5)
    d = None
    if m['d']:
        qd = m['d']; cd, nd_, ad = leer('lu_' + k + '_d', qd); cd = cd.copy(); ox, oy = ax - qd['ax'], ay - qd['ay']
        if m['nueva']: d = ((tizna(cd, 0.52), nd_, ad), qd['ax'], qd['ay'])
        else:
            d = adelante(c, n, a, cd, ox, oy, qd['ax'], qd['ay'], m['f'])
            if d is None: m['d'] = None
    if not m['nueva'] and not DI.FUERA.match(k.split('|')[0]):
        r = DI.disolver(c, n, a, sum(map(ord, k)))
        if r and r[3] >= 80 and r[3] >= 0.07 * (c[..., 3] > 200).sum(): p, dx, dy = DI.recortar(r[:3]); c, n, a = p; ax -= dx; ay -= dy
    return ((c, n, a), ax, ay), d and ((d[0][0], d[0][1], d[0][2]), d[1], d[2]) # (el relieve y el alto con su transparencia: sin ella, con la luz avanzada cada fuego llevaba un rectangulo oscuro)
VAPOR = {'camp_asador|con_olla': (0, -29), 'nie2_hoguera|caldero': (0, -31), 'par_fogata_bandidos|olla': (0, -28), 'des2_fogata|tetera': (1, -9), 'for2_caldero_aceite|hirviendo': (0, -33), 'mue_fogon|con_olla': None, 'com_santuario_caldero|activo': None}
def grupo(k):
    z = {}
    for zona, n in (USO.get(k) or {'z': {}})['z'].items(): c = zona[1] if zona[0] == 'a' and zona[1].isdigit() else 'x'; z[c] = z.get(c, 0) + n
    i = k.split('|')[0]
    # lo enorme (los asientos de los jefes, la boca de la mina, el molino) va en su propio atlas: solo se abre donde está
    t = {'cat_trono_angel': 't1', 'des_trono_sol': 't2', 'sel_cabeza_idolo': 't3', 'hie2_trono': 't4', 'for2_trono': 't5', 'cel_trono_respaldo': 't7', 'mis_trono_huesos': 'th', 'cue_entrada': 'tm', 'par_molino': 'tp'}.get(i)
    if t: return t
    if re.match(r'acto_hito|mon_(yh|hr|es|fr|sol|ys|escalera)', i): return 'h' + (max(z, key=z.get) if z else 'x')
    if re.match(r'(camp|pue|nie2|nie|par|des2|sel2|campo)_(fogata|asador|hoguera|rescoldos|fogata\w*)', i) or i == 'camp_fragua': return 'lena'
    if len(z) >= 3 or not z: return 'velas' if re.search(r'vela|candel|altar|mesa|mesita|comoda|estante|escritorio|barril|atril|hornacina', i) else 'comun' if z else 'raro'
    return 'a' + max(z, key=z.get)
if len(sys.argv) > 1 and sys.argv[1] == 'lamina':
    T = DI.Atlas(); ids = sys.argv[3].split(','); L = [k for k in M if k in ids or k.split('|')[0] in ids]; Z = 3; cw = 130; im = Image.new('RGB', (cw * 3 * Z * 2, (len(L) + 1) // 2 * cw * Z), (58, 52, 46))
    for i, k in enumerate(L):
        b, d = lista(k, M[k]); f = T.m['o'][k]['f'][0]; viejo = T.cuadro(f) if f[0] + '_n' in T.m['rel'] else None
        for j, s in enumerate((viejo and viejo[0], b[0][0], d and d[0][0])):
            if s is None: continue
            s = Image.fromarray(s); e = min(1, cw * .98 / s.width, cw * .98 / s.height); s = s.resize((max(1, int(s.width * e)), max(1, int(s.height * e))), 0 if e == 1 else Image.LANCZOS); s = s.resize((s.width * Z, s.height * Z), 0); im.paste(s, (((i % 2) * 3 + j) * cw * Z + (cw * Z - s.width) // 2, (i // 2 + 1) * cw * Z - s.height), s)
    im.save(sys.argv[2]); print(len(L), im.size); sys.exit()
previos = {}
for q in sorted(glob.glob(A + 'o_lumbre_*.webp')):
    f = os.path.basename(q); r = re.search(r'(_[nh])\.webp$', f); v = np.asarray(Image.open(q).convert('RGBA'))
    if os.path.exists(X + f): previos[(hashlib.sha1(v.tobytes() + bytes(str(v.shape), 'ascii')).hexdigest(), r.group(1) if r else '')] = f
LADO = 1024; G = {}; F = {}; area = 0
for k in sorted(M):
    b, d = lista(k, M[k]); g = grupo(k); L = G.setdefault(g, []); L.append((k, 'lu_', '', *b)); 
    if d: L.append((k, 'lu_', '_d', *d))
hechos = {}; atlas = {}; rel = {}; peso = 0
for g, L in sorted(G.items()):
    lado = max(min(LADO, sum(q[3][0].shape[1] + 1 for q in L)), max(q[3][0].shape[1] for q in L) + 1); hojas = [0]; x = y = alto = 0; pos = {}
    for i in sorted(range(len(L)), key=lambda i: -L[i][3][0].shape[0]):
        h, w = L[i][3][0].shape[:2]
        if x + w + 1 > lado: x = 0; y += alto + 1; alto = 0
        if y + h + 1 > 1100 and y: hojas.append(0); x = y = alto = 0
        pos[i] = (len(hojas) - 1, x, y); alto = max(alto, h); x += w + 1; hojas[-1] = max(hojas[-1], y + h)
    for n, hh in enumerate(hojas):
        for q, suf in enumerate(('', '_n', '_h')):
            im = np.zeros((hh, lado, 4), np.uint8)
            for i, p in enumerate(L):
                hn, px, py = pos[i]
                if hn == n: s = p[3][q]; im[py:py + s.shape[0], px:px + s.shape[1]] = s
            nom = f'o_lumbre_{g}{n}'
            if suf == '_h': im[..., 2] = 0
            if q: im[im[..., 3] == 0] = 0
            hu = hashlib.sha1(im.tobytes() + bytes(str(im.shape), 'ascii')).hexdigest(); f = previos.get((hu, suf))  # (25 dic: la hoja igual punto por punto conserva su archivo, no se sube otra vez)
            if not f:
                f = f'{nom}_{hu[:8]}{suf}.webp'; print('  nueva', f)
                for R in (A, X): Image.fromarray(im).save(R + f, lossless=True, quality=100, method=5, exact=not q)
            (rel if suf else atlas)[nom + suf] = [f, lado, hh]; peso += os.path.getsize(A + f)
    for i, p in enumerate(L): n, px, py = pos[i]; s = p[3][0].shape; hechos[p[1] + p[0].replace('|', p[2] + '|')] = (p[0], [f'o_lumbre_{g}{n}', px, py, s[1], s[0], int(p[4]), int(p[5])])
    print('grupo', g, len(L), 'cuadros', [f'{lado}x{h}' for h in hojas])
def anotar(R):
    m = json.load(open(R + 'manifiesto.json')); antes = {k: len(v) for k, v in m.items() if hasattr(v, '__len__')}; viejos = set()
    for t in ('atlas', 'rel'):
        for n in [n for n in m[t] if n.startswith('o_lumbre_')]: viejos.add(m[t].pop(n)[0])
    for k in [k for k in m['o'] if k.startswith('lu_')]: del m['o'][k]
    base = {k: len(m[k]) for k in ('atlas', 'rel', 'o')}; m['atlas'].update(atlas); m['rel'].update(rel); orig = json.load(open(A + 'manifiesto.json'))['o']
    for k, (de, f) in hechos.items(): o = orig.get(de) or {}; m['o'][k] = {'f': [f], 't': 1, 'hu': o.get('hu', [1, 1]), 'b': o.get('b', 0), 'tema': 'lumbre', 'luz': 0, 'plano': o.get('plano', 0)}
    json.dump(m, open(R + 'manifiesto.json', 'w'), separators=(',', ':')); print(R[-22:], 'antes', antes, 'sin lo mío', base, 'ahora', {k: len(m[k]) for k in ('atlas', 'rel', 'o', 'm', 'h')if k in m}); nuevos = {v[0] for v in [*atlas.values(), *rel.values()]}
    for f in viejos - nuevos: os.path.exists(R + f) and os.remove(R + f)
for R in (A, X): anotar(R)
print(len(M), 'piezas', round(peso / 1e6, 2), 'MB', round(sum(v[1] * v[2] * 4 for v in atlas.values()) / 1e6, 1), 'MB abiertos de color')
# ---- los focos, para el juego
def limpia(k, F):
    """Sin llamas repetidas en el mismo sitio, y la antorcha con una sola llama con cuerpo (la suya era de cuatro puntitos)."""
    G = []
    for q in F:
        if any(abs(q[0] - p[0]) <= 2 and abs(q[1] - p[1]) <= 2 and abs(q[2] - p[2]) <= 1 and abs(q[3] - p[3]) <= 3 for p in G): continue
        G.append(list(q))
    if re.search('antorch', k) and not re.search('jaula|estacas', k):
        H = []
        for q in sorted(G, key=lambda q: -q[2] * q[3]):
            p = next((p for p in H if abs(p[0] - q[0]) <= 5 and abs(p[1] - q[1]) <= 5), None)
            if p: p[2] = max(p[2], q[2]); p[3] = max(p[3], q[3])
            else: H.append(q)
        for p in H:
            if p[2] < 7: p[2] = 7; p[3] = max(p[3], 15); p[1] += 1
        G = H
    return G
def fila(k, m):
    f = limpia(k, m['f']); ar = sum(max(3, q[2]) * q[3] for q in f if q[2]); alto = max([q[3] for q in f], default=0); fu = m['pal'] if m['tipo'] == 'llama' else ('vela' if m['pal'] in ('fuego', 'vela') else m['pal']); fu = 'celeste' if fu == 'blanco' and k.startswith('for_') else fu; d = {'s': 'lu_' + k.split('|')[0], 'p': fu, 'f': [int(x) for q in f for x in q]}
    if m['d']: d['d'] = 1
    if m['tipo'] == 'llama' and f: d['g'] = round(min(2.2, (ar / 420) ** 0.7), 2)
    if alto >= 34 and m['pal'] == 'fuego' and m['tipo'] == 'llama': d['h'] = 1
    if VAPOR.get(k): d['v'] = list(VAPOR[k])
    return d
with open(os.path.join(RAIZ, 'juego/src/datos/lumbre_focos.ts'), 'w') as s:
    s.write('// Generado por juego/hornear/lumbre/empacar.py: no editar a mano. De cada pieza con fuego: `s` su gemela sin llama, `p` de qué fuego es, `f` los focos de a cinco (x, y desde el\n// ancla, ancho de la boca con 0 para una vela, alto, y la capa: 1 entre la pieza y lo de adelante, 2 por delante), `d` si tiene capa de adelante, `g` cuánta chispa, `h` humo, `v` de dónde sale vapor.\nexport interface Lumbre { s: string; p: string; f: number[]; d?: 1; g?: number; h?: 1; v?: [number, number] }\nexport const LUMBRE: Record<string, Lumbre> = {\n')
    for k in sorted(M): s.write(f"  '{k}': " + re.sub(r'"(\w+)":', r'\1:', json.dumps(fila(k, M[k]), separators=(',', ':'))).replace('"', "'") + ',\n')
    s.write('};\n')
