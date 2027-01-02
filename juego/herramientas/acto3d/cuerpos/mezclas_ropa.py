"""Las mezclas de prendas de un héroe, sin abrir el navegador (1 ene 2027): lee el .c3d del juego, lo mueve con sus clips y lo pinta con triángulos de verdad, o cuenta los puntos que atraviesan y los huecos. Corre con el python del taller (numba).

    python mezclas_ropa.py mide <c3d> [n=12] [cuadros=5] [clip,clip,...]       n mezclas al azar (siempre las mismas: SEM=) en todos sus clips, desde los cuatro costados: cuánto atraviesa por clip, qué atraviesa a qué y por dónde
    python mezclas_ropa.py prendas <c3d> [clip,clip,...]                       lo mismo prenda por prenda, cada una sobre lo que le toca: para saber cuál hay que arreglar
    python mezclas_ropa.py sueltas <c3d> [clip,clip,...]                       lo que se pone suelto encima de su propio traje (un casco, unos guantes, un cinto)
    python mezclas_ropa.py hoyos <c3d> <mezcla> [mezcla ...]                   lo que se sale por una capa: lo que se ve con capa a los cuatro lados, cuánto y en qué lugar del cuerpo (el promedio de `mide` no lo delata)
    python mezclas_ropa.py escudo|atras <c3d> [clip,clip|todos] [cuadros=9]    el escudo del templario contra cada prenda: cuántos cm le salen por la cara, en el brazo o en la espalda
    python mezclas_ropa.py lamina <sale.png> <c3d> <cols> <puntos por metro> <pedido> ...      pedido: clip:0..1:rumbo:alza:mezcla   (rumbo 0 de frente, 180 de atrás; alza, grados de la cámara por encima; mezcla: grupos con + o un número, la mezcla al azar que sea)
    python mezclas_ropa.py ropero <sale.png> <c3d> [clip:0..1]                 las 38, de frente y de atrás, cada una con lo que la acompaña
    python mezclas_ropa.py lista <prendas|n|i,i,...>                           las mismas prendas o mezclas, en JSON, para retratarlas en el juego con herramientas/acto3d/ropero.cjs
    RECORTA=alto0,alto1 (m) acerca las láminas a esa franja y ANCHO=(m) las angosta. MARCA=1 pinta de rojo lo que atraviesa y de azul el revés de lo que va cerrado

Atraviesa: lo de adentro asoma por delante de lo de afuera, en la misma parte del cuerpo (o el muslo por la falda, la espalda por la capa) y a menos de 7 cm. `TELA_CERCA` de materia.ts va contado, como en el juego."""
import os, sys, math, numpy as np; os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import mira_ropa as MR, comun_cuerpos as C
from mira_ropa import GR, sm, cuadros; from numba import njit
ZO = dict(izq=0, torso=4, cabeza=8, manos=12, pies=16, cinto=20, arma=24, capa=28); INV = {v: k for k, v in GR.items()}
# de adentro hacia afuera: quién va debajo de quién. En la cabeza el pelo y la capucha van debajo de lo que se ponga; en el cuerpo, la trenza y el ruedo de la capucha van por encima de la ropa
RANGO = {**{k: 0 for k in 'cabeza piel_torso piel_manos'.split()}, **dict(calzas=1, propio_piernas=1, propio_torso=2, quijotes=1.6, camisa=2, tela=2, cuero=2, malla=2, placas=2.4, tachas=2.6, hueso=7, manos_cuero=3, manos_vendas=3, manos_placas=3, propio_manos=3, pies_cuero=2, pies_placas=2.2, propio_pies=2, propio_cinto=4, cinto_cuero=4, cinto_placas=4, cinto_tela=4, libro=6, talisman=6, tabardo=5, hombreras=6, pieles=7, puas=8, pelo_bajo=8, pelo=8, capa=9, arma_3=10), **{k: 3 for k in 'capucha turbante gorro nasal abierto celada gran_yelmo mascara calavera corona'.split()}, 'cuernos': 4, 'ciervo': 4, 'correa_a': 7.5, 'correa_b': 7.5, 'correa_c': 7.5}
CABEZA = dict(pelo_bajo=1, pelo=1.6)
ES = os.environ.get('HEROE', '') + ' '.join(sys.argv[2:4]); OSO = 'berserker' in ES
if 'templario' in ES: RANGO.pop('piel_torso')      # (el suyo es el cuello de su capa, que va encima de todo)
if OSO: RANGO.update(lobo=8.5, lobo_alto=9.5, lobo_correas=6.5, cuerno=6.5, barba=7.5)                  # (la piel, la barba y el cuerno van por encima de todo lo que se ponga)
def _familia(n):
    l = '_l' if '_l' in n else '_r' if '_r' in n else ''
    if n.startswith(('tela_capa', 'tela_tira', 'tela_lobo')): return 'capa'
    if n.startswith('cuelga_') and OSO: return 'torso' if 'barba' in n or 'panza' in n else 'falda'
    if n.startswith('tela_'): return 'falda'
    if n.startswith(('thigh', 'calf')): return 'pierna' + l
    if n.startswith(('foot', 'ball')): return 'pie' + l
    if n.startswith(('upperarm', 'lowerarm')): return 'brazo' + l
    if l and n.startswith(('hand', 'dedo', 'pulgar', 'thumb', 'index', 'middle', 'ring', 'pinky')): return 'mano' + l
    if n.startswith(('Head', 'pelo', 'parpado', 'ojo')): return 'cabeza'
    if n.startswith(('pelvis', 'spine', 'clavicle', 'neck')): return 'torso'
    return 'otra'
FAM = 'capa falda pierna_l pierna_r pie_l pie_r brazo_l brazo_r mano_l mano_r cabeza torso otra'.split()
VALE = {(a, a) for a in FAM if a != 'otra'} | {('pierna_l', 'falda'), ('pierna_r', 'falda'), ('torso', 'falda'), ('falda', 'torso'), ('falda', 'capa'), ('torso', 'capa'), ('capa', 'torso'), ('pie_l', 'pierna_l'), ('pie_r', 'pierna_r'), ('pierna_l', 'pie_l'), ('pierna_r', 'pie_r')} | {(f'{a}_{l}', 'capa') for a in ('brazo', 'mano', 'pierna', 'pie') for l in 'lr'}
VALE = np.array([[(a, b) in VALE for b in FAM] for a in FAM]); R_MAX = .07
NO = np.zeros((64, 64), np.bool_); [NO.__setitem__((GR[a], GR[b]), True) for a, b in (('cabeza', 'pelo'), ('pelo_bajo', 'pelo'), ('cabeza', 'capucha'), ('pelo_bajo', 'capucha'), ('cabeza', 'calavera'), ('pelo_bajo', 'calavera'), ('cuero', 'hueso'), ('cuero', 'tachas'), ('hombreras', 'hueso'), ('hombreras', 'puas'), ('pieles', 'pelo'), ('pelo', 'pieles'), ('pieles', 'correa_c'), ('pelo', 'mascara'), ('pelo', 'capa'), ('pelo_bajo', 'capa'), *[(f'cinto_{k}', 'tabardo') for k in ('cuero', 'placas', 'tela')], ('piel_manos', 'propio_manos'), ('piel_manos', 'manos_vendas'), *[(a, b) for a in ('tela', 'camisa') for b in ('manos_cuero', 'manos_placas', 'manos_vendas', 'propio_manos')])]      # lo que se ve por delante porque así es: la cara en la capucha, la manga ancha sobre el guante, los dedos sobre la palma, la tacha y la calavera clavadas en lo suyo
if OSO: CABEZA['barba'] = 1; [NO.__setitem__((GR[a], GR[b]), True) for a, b in (('pelo_bajo', 'barba'), ('barba', 'pelo_bajo'), ('barba', 'mascara'), ('barba', 'capucha'), ('barba', 'calavera'), ('barba', 'lobo_alto'), ('barba', 'lobo'), ('cabeza', 'barba'), ('pieles', 'lobo'), ('pieles', 'lobo_alto'), ('hueso', 'lobo_alto'), ('lobo_alto', 'lobo'), ('lobo', 'lobo_alto'))]      # (la barba cae sobre la piel, la capa sobre el lomo, y el pelo con el pelo no se atraviesa)
# los grupos que son una hoja suelta: verles el revés no es un hueco
HOJA = {GR[k] for k in 'lobo lobo_alto barba cuerno capa tabardo cinto_tela tela camisa propio_torso arma_3 pieles malla pelo pelo_bajo capucha turbante'.split()}
class Mezcla(MR.Ropa):
    def __init__(s, ruta, deja=None):
        super().__init__(ruta, deja); import json, struct; fi = f"{ruta.split('/acto1/cuerpos/')[0]}/src/mundo3d/cuerpos/{os.path.basename(ruta)[:-4]}.json"; s.de = (json.load(open(fi)).get('descansa') if os.path.exists(fi) else None); s.de = s.de if s.de and s.de['hueso'] in s.i else None; s.cual = None; s.H0 = [dict(h) for h in s.H]
        if s.de: i = s.i[s.de['hueso']]; cae = {i}; [cae.add(k) for k, h in enumerate(s.H) if h['p'] in cae]; s.cae = np.isin(s.I, list(cae)).any(1)
        d = __import__('c3d_corto').lee(ruta); n = struct.unpack('<I', d[4:8])[0]; J, B = s.J, s.B; m = J['vertices']; l = J['lods'][0]; T = np.frombuffer(B, {'u16': '<u2', 'u32': '<u4'}[l.get('t', 'u16')], l['n'], l['off']).reshape(-1, 3).astype(np.int64); u = lambda k: np.frombuffer(B, 'u1', m * 4, J['atr'][k]['off']).reshape(m, 4); g = u('parte')[T[:, 0], 1]
        if deja is not None: T = T[np.isin(g, [GR[x] for x in deja])]
        us = np.unique(T); pa = u('parte')[us]
        if OSO: k = (pa[:, 0] == 12) & (pa[:, 1] == 0); s.gv = np.where(k, GR['barba'], s.gv); s.g = np.where(k[s.T[:, 0]], GR['barba'], s.g)
        s.zona = np.where(pa[:, 3] >= 191, 0, pa[:, 3]); s.mat = u('mat')[us] / 255.; s.hay = [h for h in GR if GR[h] in set(s.g)]; W = s.W; fam = np.array([FAM.index(_familia(h['n'])) for h in s.H]); F = np.zeros((len(us), len(FAM))); [np.add.at(F, (np.arange(len(us)), fam[s.I[:, k]]), W[:, k]) for k in range(4)]; s.fv = F.argmax(1); s.ft = s.fv[s.T[:, 0]]
        r = np.full((2, 64), -1.0); [r.__setitem__((slice(None), GR[k]), v) for k, v in RANGO.items()]; [r.__setitem__((1, GR[k]), v) for k, v in CABEZA.items()]; s.ri = np.array([RANGOS.index(x) if x >= 0 else -1 for x in r[(s.ft == FAM.index('cabeza')).astype(int), s.g]], np.int64); s.ri[(s.g == GR['capa']) & (s.zona[s.T[:, 0]] == 31)] = -1; s.hoja = np.isin(s.g, list(HOJA)) | (s.ft == FAM.index('falda'))
    def boca(s):
        """Por dónde se entra a una bota o a un guante: esa tapa mira para arriba y no es lo de afuera de nada."""
        if getattr(s, 'rs', None) is None: n = np.cross(s.V[s.T[:, 1]] - s.V[s.T[:, 0]], s.V[s.T[:, 2]] - s.V[s.T[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); s.rs = np.where(np.isin(s.g, [GR[k] for k in ('pies_cuero', 'pies_placas', 'propio_pies', 'manos_cuero', 'manos_placas', 'propio_manos', 'manos_vendas')]) & (n[:, 1] > .45) & (s.V[s.T[:, 0], 1] > .20), -1, s.ri)
        return s.rs
    def apoya(s, X, N, c, f, grupos):
        """Lo que descansa sobre la ropa (el carcaj de la cazadora), en su lugar para esa mezcla: lo mismo que hace cuerpo.ts."""
        if OSO:
            d = empuje(s.V, s.gv, grupos); k = np.abs(d).sum(1) > 1e-5
            if k.any(): q = (c['n'], int(f)); s._ap = s._ap if q in s._ap else {q: s.pose(c, f)[..., :3]}; X = X.copy(); X[k] += np.einsum('vk,vkij,vj->vi', s.W[k], s._ap[q][s.I[k]], d[k])
        if not s.de: return X, N
        g = {GR[k] for k in grupos if k in GR}; q = None if s.de['suyo'] in g else next((x for x in s.de['sobre'] if not x['con'] or g & set(x['con'])), None); k = (c['n'], int(f), q and q['de'])
        if q is None: return X, N
        if k not in s._ap:
            if len(s._ap) > 8: s._ap.clear()
            i = s.i[s.de['hueso']]; h = s.H[i]; t0 = h['t']; h['t'] = q['t']; s.fijo = (i, np.array(q['q']), q.get('va', False)); M = s.pose(c, f)[s.I[s.cae]]; h['t'] = t0; s.fijo = None; V, W = s.V[s.cae], s.W[s.cae]; s._ap[k] = (np.einsum('vk,vkij,vj->vi', W, M, np.c_[V, np.ones(len(V))]), np.einsum('vk,vkij,vj->vi', W, M[..., :3], s.N[s.cae]))
        x, n = s._ap[k]; X, N = X.copy(), N.copy(); X[s.cae] = x; N[s.cae] = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); return X, N
    _ap = {}
def camara(rumbo, alza=30.0):
    """La del juego (30 grados por encima). Da hacia la cámara, derecha y arriba."""
    a, e = np.radians(rumbo), np.radians(alza); d = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); r = np.array([np.cos(a), 0, -np.sin(a)]); return d, r, np.cross(d, r)
def _mira(s, X, N, q, rumbo, k=220, w=420, h=460, alza=30.0, pie=.16):
    """Qué triángulo se ve en cada punto, y el más cercano de cada rango: (Z, I) de todo, con lo de TELA_CERCA."""
    d, r, u = camara(rumbo, alza); o = X - [X[s._v, 0].mean(), 0, X[s._v, 2].mean()]; zz = -(o @ d); al = s.alza + (s.cola if (s._g == GR['capa']).any() else 0); al = np.where(np.isin(s.gv, [GR['libro'], GR['talisman']]), np.minimum(al, .05), al) if (s._g == GR['capa']).any() else al; zz = zz - al * sm(0, .35, N @ d); P = np.stack([o @ r * k + w / 2, h * (1 - pie) - o @ u * k, zz], 1); return P, d
def _ve(P, T, w, h, vale): Z = np.full((h, w), 1e9); I = np.full((h, w), -1, np.int32); B = np.zeros((h, w, 2)); C._raster(P, T, w, h, Z, I, B, vale); return Z, I, B
@njit(fastmath=True, cache=True)
def _capas(P, T, w, h, G, F, H, R, S, fr, VALE, NO, D, E, Z, I, ZR, IR, Q):
    """Una sola pasada: lo que se ve en cada punto y, por cada rango, su cara de adelante más cercana. Suma en D[de adentro, de afuera, parte] lo que atraviesa y en E[grupo, parte] el revés de lo cerrado."""
    NR = ZR.shape[2]; Z[:] = 1e9; I[:] = -1; ZR[:] = 1e9; IR[:] = -1
    for t in range(T.shape[0]):
        a, b, c = T[t, 0], T[t, 1], T[t, 2]; ax, ay, bx, by, cx, cy = P[a, 0], P[a, 1], P[b, 0], P[b, 1], P[c, 0], P[c, 1]; D_ = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
        if abs(D_) < 1e-9: continue
        x0, x1 = max(0, int(math.floor(min(ax, bx, cx) - .5))), min(w - 1, int(math.ceil(max(ax, bx, cx)))); y0, y1 = max(0, int(math.floor(min(ay, by, cy) - .5))), min(h - 1, int(math.ceil(max(ay, by, cy)))); r = S[t]; cara = fr[t] > .10
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px, py = x + .5, y + .5; v = ((px - ax) * (cy - ay) - (py - ay) * (cx - ax)) / D_; q = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / D_; u = 1 - v - q
                if u < 0 or v < 0 or q < 0: continue
                z = u * P[a, 2] + v * P[b, 2] + q * P[c, 2]
                if z < Z[y, x]: Z[y, x] = z; I[y, x] = t
                if cara and r >= 0 and z < ZR[y, x, r]: ZR[y, x, r] = z; IR[y, x, r] = t
    tot = 0; mal = 0; rev = 0; Q[:] = 0
    for y in range(h):
        for x in range(w):
            i = I[y, x]
            if i < 0: continue
            tot += 1
            if fr[i] < -.15 and not H[i]: rev += 1; E[G[i], F[i]] += 1; Q[y, x] = 2
            if R[i] < 0 or fr[i] <= 0: continue
            for r in range(R[i] + 1, NR):
                j = IR[y, x, r]
                if j >= 0 and Z[y, x] < ZR[y, x, r] - .003 and ZR[y, x, r] - Z[y, x] < R_MAX and VALE[F[i], F[j]] and not NO[G[i], G[j]]: mal += 1; D[G[i], G[j], F[j]] += 1; Q[y, x] = 1; break
    return tot, mal, rev
RANGOS = sorted({*RANGO.values(), *CABEZA.values()}); _MESA = {}
def _mesa(w, h):
    if (w, h) not in _MESA: n = len(RANGOS); _MESA[w, h] = (np.zeros((h, w), np.float32), np.zeros((h, w), np.int32), np.zeros((h, w, n), np.float32), np.zeros((h, w, n), np.int32), np.zeros((h, w), np.uint8))
    return _MESA[w, h]
def atraviesa(s, X, N, grupos, rumbos=(45, 135, 225, 315), k=220, w=420, h=460, D=None, E=None):
    """Puntos de la silueta, puntos que atraviesan y puntos por donde se ve el revés de algo cerrado (un hueco). `D` y `E` juntan quién atraviesa a quién."""
    q = np.isin(s.g, [0] + [GR[g] for g in grupos if g in GR]); T = s.T[q].astype(np.int64); s._g = s.g[q]; s._v = np.unique(T); D = np.zeros((64, 64, len(FAM)), np.int64) if D is None else D; E = np.zeros((64, len(FAM)), np.int64) if E is None else E; S = np.zeros(3); G3 = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); G3 /= np.maximum(np.linalg.norm(G3, axis=1, keepdims=True), 1e-12)
    for ru in rumbos: P, d = _mira(s, X, N, q, ru, k, w, h); S += _capas(P, T, w, h, s._g.astype(np.int64), s.ft[q].astype(np.int64), s.hoja[q], s.ri[q], s.boca()[q], G3 @ d, VALE, NO, D, E, *_mesa(w, h))
    return S
# ================================================================ las mezclas, como las arma ropa3d.ts
TORSOS = [('camisa', 'calzas'), ('tela', 'calzas'), ('cuero', 'calzas'), ('cuero', 'tachas', 'calzas'), ('malla', 'calzas'), ('placas', 'quijotes'), ('cuero', 'hueso', 'quijotes')]
CASCOS = [('pelo',), ('capucha', 'pelo_bajo'), ('turbante', 'pelo_bajo'), ('gorro', 'pelo_bajo'), ('nasal', 'pelo_bajo'), ('abierto', 'pelo_bajo'), ('celada',), ('gran_yelmo',), ('gran_yelmo', 'cuernos'), ('mascara', 'pelo'), ('calavera', 'pelo_bajo'), ('calavera', 'ciervo', 'pelo_bajo'), ('corona', 'pelo')]
MANOS = [('propio_manos', 'piel_manos'), ('manos_vendas', 'piel_manos'), ('manos_cuero',), ('manos_placas',)]; PIES = [('propio_pies',), ('pies_cuero',), ('pies_placas',)]; CINTOS = [('cinto_cuero',), ('cinto_placas',), ('cinto_tela',)]; HOMBROS = [(), ('hombreras',), ('hombreras', 'puas'), ('pieles',)]; IZQ = [(), (), ('escudo',), ('libro',), ('orbe',), ('talisman',)]
TINTES = [dict(torso=['#4a4038', '#7a1f22', '#8b8f98', '#a0854a'], capa=['#3a3f52', '#6a5238', None, '#8a7a5c'], cabeza=['#8b8f98', '#332b27', '#8b8f98', '#a0854a'], manos=['#332b27', None, '#8b8f98', '#8a7a5c'], pies=['#5e3a24', '#4a4038', '#8b8f98', '#8a7a5c'], cinto=['#332b27', None, '#8b8f98', '#8a7a5c'], izq=[None, '#5a2416', '#a0854a', '#7c5cff']),
          dict(torso=['#6b452e', '#4a301f', '#8a8478', '#8a7a5c'], capa=['#5a2a24', '#77746e', None, '#a0854a'], cabeza=['#6b452e', '#332b27', '#93683a', '#8a7a5c'], manos=['#6b452e', None, '#63646a', '#8a7a5c'], pies=['#332b27', '#5a4a36', '#93683a', '#8a7a5c'], cinto=['#6b452e', None, '#93683a', '#8a7a5c'], izq=[None, '#7a5a36', '#8b8f98', '#8b8f98']),
          dict(torso=['#77706a', '#3b4a63', '#a9adb4', '#c79a3e'], capa=['#4a5638', '#6a5238', None, '#8a7a5c'], cabeza=['#aeb3bb', '#332b27', '#aeb3bb', '#c79a3e'], manos=['#4a4038', None, '#aeb3bb', '#c79a3e'], pies=['#4a4038', '#4a4038', '#aeb3bb', '#c79a3e'], cinto=['#7a2626', None, '#c79a3e', '#c79a3e'], izq=[None, '#3b4a63', '#aeb3bb', '#c79a3e'])]
def del_oso(L):
    """El berserker (ropa3d.ts): la piel, la barba y el cuerno siempre; con una capa de verdad el lomo queda debajo; sobre placas la piel va atada."""
    L = ['pelo_bajo' if k == 'pelo' and 'propio_torso' not in L else k for k in L if k != 'arma_3' and not k.startswith('correa_')]; return list(dict.fromkeys(L + ['lobo_alto', 'cuerno', 'barba', 'arma'] + ([] if 'capa' in L else ['lobo']) + (['lobo_correas'] if 'placas' in L and 'tabardo' not in L else [])))
def empuje(V, gv, grupos):
    """Cuánto sale la piel (y la barba y la melena que caen encima) para quedar por fuera de lo que lleve, en la figura en reposo. Lo mismo que `PELO_VM` en pelaje_glsl.ts."""
    g = set(grupos); s = np.zeros(len(V)) + (.018 if 'placas' in g else .008 if 'malla' in g else 0); s = np.maximum(s, .018 if 'tabardo' in g else 0); s = np.maximum(s, .030 if 'pieles' in g else 0); x, y = np.abs(V[:, 0]), V[:, 1]
    if 'capa' in g: s = np.maximum(s, .010) + .028
    if 'hombreras' in g: s = s + .024 * sm(.10, .20, x) * sm(1.30, 1.42, y)
    s = s * np.where(gv == GR['barba'], sm(1.56, 1.44, y), 1) * np.isin(gv, [GR[k] for k in ('lobo', 'lobo_alto', 'barba')]); d = (V - [0, 1.24, -.04]) * [11., 9., 26.]; d = d / np.linalg.norm(d, axis=1, keepdims=True) * s[:, None]; k = gv == GR['cuerno']
    if k.any() and 'propio_torso' not in g: h = (V[k] - [0, 0, -.03]) * [1, 0, 1]; d[k] = h / np.linalg.norm(h, axis=1, keepdims=True) * (-.018 if 'capa' in g else .026 if g & {'cuero', 'placas'} else .012)
    k = gv == GR['barba']
    if g & {'turbante', 'gorro', 'nasal', 'abierto', 'celada', 'gran_yelmo'}: q = V[k]; h = sm(1.57, 1.64, q[:, 1]); d[k] += np.stack([-(q[:, 0] - np.clip(q[:, 0], -.104, .104)) * h, 0 * h, np.maximum(0, -.096 - q[:, 2]) * h], 1)
    return d
def suyo(L):
    """Lo de cada uno, como lo arma ropa3d.ts. El templario: su escudo va siempre (con un libro, un orbe o un talismán en la izquierda, no) y la máscara y la corona se las pone sobre el pelo corto, no sobre el yelmo. Se sabe por la ruta del .c3d, o con HEROE=templario."""
    if OSO: return del_oso(L)
    if 'templario' not in ES: return L
    L = ['pelo_bajo' if k == 'pelo' and {'mascara', 'corona'} & set(L) else k for k in L]; return list(dict.fromkeys([k for k in L if k not in ('arma_3', 'puas' if 'capa' in L else '')] + ['arma'] + ([] if {'libro', 'orbe', 'talisman'} & set(L) else ['escudo'])))
def con_correa(L): return suyo(L if OSO else _con_correa(L))
def _con_correa(L): return L if 'propio_torso' in L else [k for k in L if not k.startswith('correa_')] + ['correa_c' if {'tabardo', 'pieles'} & set(L) else 'correa_b' if {'placas', 'hombreras'} & set(L) else 'correa_a']      # (ropa3d.ts)
def mezcla(i, sem=7):
    """La mezcla nº i: siempre la misma. Ningún pecho se repite hasta que pasaron los siete, y lo mismo con los cascos."""
    r = np.random.default_rng(1000 * sem + i); b = lambda k, L: L[np.random.default_rng(77 * sem + k + 13 * (i // len(L))).permutation(len(L))[i % len(L)]]; t = b(1, TORSOS); L = [*t, 'arma_3', *b(2, CASCOS), *b(3, MANOS), *b(4, PIES), *b(5, CINTOS), *b(6, HOMBROS), *IZQ[r.integers(len(IZQ))]]
    if t[0] in ('malla', 'placas') and r.random() < .55: L.append('tabardo')
    if r.random() < .62: L = [k for k in L if k != 'puas'] + ['capa']                                   # (con la capa, las púas de la cazadora no van: ropa3d.ts)
    return con_correa(list(dict.fromkeys(L)))
ACOMPAÑA = dict(tela=['tela', 'calzas'], camisa=['camisa', 'calzas'], cuero=['cuero', 'calzas'], tachas=['cuero', 'tachas', 'calzas'], malla=['malla', 'calzas'], placas=['placas', 'quijotes'], tabardo=['malla', 'tabardo', 'calzas'], hueso=['cuero', 'hueso', 'quijotes'], puas=['placas', 'hombreras', 'puas', 'quijotes'], pieles=['cuero', 'pieles', 'calzas'], capa=['placas', 'capa', 'quijotes'], calzas=['camisa', 'calzas'], quijotes=['placas', 'quijotes'], hombreras=['placas', 'hombreras', 'quijotes'])
def sola(k):
    """Una prenda con lo que siempre la acompaña, para mirarla o medirla."""
    L = list(ACOMPAÑA.get(k, ['cuero', 'calzas'])); L += ['arma_3']; L += {'manos_vendas': ['manos_vendas', 'piel_manos'], 'manos_cuero': ['manos_cuero'], 'manos_placas': ['manos_placas']}.get(k, ['propio_manos', 'piel_manos'] if k not in ('placas', 'quijotes', 'hombreras', 'puas') else ['manos_placas']); L += [k] if k.startswith('pies') else ['pies_placas'] if k in ('placas', 'quijotes', 'hombreras', 'puas') else ['pies_cuero'] if k not in ('tela', 'calzas') else ['propio_pies']; L += [k] if k.startswith('cinto') else ['cinto_cuero']
    c = next((list(q) for q in CASCOS if k in q and k not in ('pelo', 'pelo_bajo')), ['pelo']); L += c if k != 'cuernos' else ['gran_yelmo', 'cuernos']; L += [k] if k in ('escudo', 'libro', 'orbe', 'talisman') else []; return con_correa(list(dict.fromkeys(L)))
def con_su_traje(k):
    """Una pieza suelta encima de lo suyo (el casco, los guantes, las botas o el cinto que encontró, con el pecho que trae): lo que más se ve en las primeras horas."""
    L = ['propio_torso', 'propio_piernas', 'piel_torso'] + {'manos_vendas': ['manos_vendas', 'piel_manos']}.get(k, [k] if k.startswith('manos') else ['propio_manos', 'piel_manos']) + ([k] if k.startswith('pies') else ['propio_pies']) + ([k] if k.startswith('cinto') else ['propio_cinto']); c = next((list(q) for q in CASCOS if k in q and k not in ('pelo', 'pelo_bajo')), ['pelo'])
    return suyo(list(dict.fromkeys(L + (c if k != 'cuernos' else ['gran_yelmo', 'cuernos']) + ([k] if k in ('libro', 'orbe', 'talisman') else []) ))) if k != 'capucha' else [x for x in suyo(L + ['capucha', 'pelo_bajo']) if x != 'piel_torso']      # (el cuello de la capa del templario va en `piel_torso`: con una capucha se guarda debajo)
SUELTAS = 'manos_cuero manos_placas manos_vendas pies_cuero pies_placas cinto_cuero cinto_placas cinto_tela capucha turbante gorro nasal abierto celada gran_yelmo cuernos mascara calavera ciervo corona libro talisman'.split()
PRENDAS = 'tela camisa cuero tachas malla placas tabardo hueso puas pieles capa calzas quijotes manos_cuero manos_placas manos_vendas hombreras pies_cuero pies_placas cinto_cuero cinto_placas cinto_tela capucha turbante gorro nasal abierto celada gran_yelmo cuernos mascara calavera ciervo corona escudo libro orbe talisman'.split()
def _lista(x): return mezcla(int(x), int(os.environ.get('SEM', 7))) if x.isdigit() else con_correa(x.split('+')) if 'arma_3' in x else x.split('+')
# ================================================================ medir
def mide(ruta, mezclas, clips=None, n=5, dice=True):
    s = Mezcla(ruta); L = []; D = np.zeros((64, 64, len(FAM)), np.int64); E = np.zeros((64, len(FAM)), np.int64)
    for cl in clips or list(s.C):
        c = s.C[cl]; cu = cuadros(c, n); A = np.zeros((len(mezclas), 3)); peor = (0, '')
        for f in cu:
            X, N = s.mueve(c, f)
            for i, (nom, gs) in enumerate(mezclas): r = atraviesa(s, *s.apoya(X, N, c, f, gs), gs, D=D, E=E); A[i] += r; peor = max(peor, (r[1] / r[0], f'{nom} en {f}'))
        v = len(mezclas) * 4 * len(cu); L.append((cl, A[:, 1].sum() / A[:, 0].sum(), A[:, 1].sum() / v, peor, A[:, 2].sum() / A[:, 0].sum(), A)); dice and print(f'{cl:16s} atraviesa {L[-1][1]:6.2%} ({L[-1][2]:5.0f} puntos de {A[:, 0].sum() / v:.0f})   lo peor {peor[0]:5.1%} {peor[1]:26s} el revés {L[-1][4]:6.2%}', flush=True)
    A = sum(l[5] for l in L); T = A[:, 0].sum(); print(f'EN TOTAL atraviesa {A[:, 1].sum() / T:.2%}, el revés {A[:, 2].sum() / T:.2%}'); [print(f'   {nom:14s} {a[1] / a[0]:6.2%}  revés {a[2] / a[0]:6.2%}  ' + '+'.join(gs)) for (nom, gs), a in sorted(zip(mezclas, A), key=lambda q: -q[1][1] / q[1][0])[:int(os.environ.get('FILAS', 14))]]
    print('quién (de toda la silueta):'); [print(f'   {INV[a]} > {INV[b]} ({FAM[f]}) {D[a, b, f] / T:.3%}') for a, b, f in sorted(zip(*np.nonzero(D)), key=lambda q: -D[q])[:int(os.environ.get('QUIEN', 20))]]; print('revés:', ', '.join(f'{INV[a]} ({FAM[f]}) {E[a, f] / T:.3%}' for a, f in sorted(zip(*np.nonzero(E)), key=lambda q: -E[q])[:10])); return L, D
def hoyos(ruta, mezclas, clips=('quieto', 'caminar', 'correr', 'atacar_1', 'atacar_2')):
    s = Mezcla(ruta); cp = GR['capa']; C4 = s.V[s.T].mean(1); k = 240
    for m in mezclas:
        gs = _lista(m); gs = del_oso(gs) if OSO else gs; vale = np.isin(s.g, [GR[q] for q in gs if q in GR] + [0]); print(m[:110])
        for cl in clips:
            c = s.C[cl]; D = {}; tot = 0
            for f in cuadros(c, 4):
                X, N = s.apoya(*s.mueve(c, f), c, f, gs)
                for ru in (160, 196, 230):
                    d, r, u = camara(ru, 20); Z, I, B = _ve(np.stack([(X @ r) * k + 200, 200 - (X @ u - 1.0) * k, -(X @ d)], 1), s.T.astype(np.int64), 400, 420, vale); g = np.where(I >= 0, s.g.astype(int)[np.maximum(I, 0)], -1); es = g == cp; ac = np.maximum.accumulate; h = ac(es, 1) & ac(es[:, ::-1], 1)[:, ::-1] & ac(es, 0) & ac(es[::-1], 0)[::-1] & ~es & (g >= 0); tot += es.sum()
                    for a in np.unique(g[h]): q = (g == a) & h; x = D.setdefault(INV[a], [0, 0]); x[0] += int(q.sum()); x[1] = x[1] + C4[I[q]].sum(0)
            print('  ', cl, {a: f'{n / max(tot, 1):.2%} en {np.round(x / n, 2).tolist()}' for a, (n, x) in sorted(D.items(), key=lambda q: -q[1][0])[:5]}, flush=True)
def escudo(ruta, clips=None, n=9, atras=False, grupos=None, cuantas=22):
    """El escudo del templario contra lo que lleva puesto, exacto: cuántos centímetros mide el corte de cada prenda con su cara, en cada movimiento (lo que entra en la tabla por detrás y no sale no se ve y no cuenta). `atras`: el que va a la espalda con un arma de dos manos (`escudoAtras`, templario3d.ts)."""
    import heroe_templario_acero as AC
    s = Mezcla(ruta); i, e = s.i['escudo'], s.i['spine_03']; inv = lambda M: np.c_[M[:3, :3].T, -M[:3, :3].T @ M[:3, 3]]; por = lambda M, X: X @ M[:3, :3].T + M[:3, 3]; vale = ~np.isin(s.g, [GR['escudo'], GR['arma']]); T, gt = s.T[vale], s.g[vale].astype(int) * 100 + s.ft[vale]; R = {}
    if atras: c, q = np.cos, np.sin; Ry, Rz, Rx = np.diag([-1., 1, -1]), np.array([[c(.24), -q(.24), 0], [q(.24), c(.24), 0], [0, 0, 1]]), np.array([[1, 0, 0], [0, c(-.18), -q(-.18)], [0, q(-.18), c(-.18)]]); Wr = np.c_[Ry @ Rz @ Rx, inv(s.inv[e])[:, 3] + ATRAS]
    for cl in clips or list(s.C):
        for f in cuadros(s.C[cl], n):
            M = s.pose(s.C[cl], f); X, _ = s.mueve(s.C[cl], f); L = por(inv(Wr), por(inv(M[e]), X)) if atras else por(s.inv[i], por(inv(M[i]), X)); h = L[:, 2] - AC.esc_z(np.clip(L[:, 0], -.23, .23), L[:, 1]) - .003; H = h[T]; k = (H.min(1) < 0) & (H.max(1) > 0) & (np.abs(L[T][:, :, 0]).min(1) < .24) & (L[T][:, :, 1].min(1) < .2) & (L[T][:, :, 1].max(1) > -.58); P, H, g = L[T[k]], H[k], gt[k]; C_ = []
            for a, b in ((0, 1), (1, 2), (2, 0)): t = H[:, a] / np.where(H[:, a] == H[:, b], 1, H[:, a] - H[:, b]); C_.append(np.where(((H[:, a] < 0) != (H[:, b] < 0))[:, None], P[:, a] + (P[:, b] - P[:, a]) * t[:, None], np.nan))
            C_ = np.stack(C_, 1); m = np.nanmean(C_, 1); la = np.linalg.norm(np.nanmax(C_, 1) - np.nanmin(C_, 1), axis=1) * 100; d = (np.abs(m[:, 0]) < AC.esc_ancho(m[:, 1]) - .004) & (m[:, 1] > AC.ESC_T) & (m[:, 1] < AC.ESC_A + (AC.ESC_P - AC.ESC_A) * (1 - np.abs(m[:, 0]) / AC.ESC_W))
            for x in np.unique(g[d]): v = R.setdefault((INV[x // 100] + ' ' + FAM[x % 100], cl), []); v.append((float(la[d & (g == x)].sum()), int(f)))
    O = {}; [O.setdefault(g, []).append((sum(x for x, _ in v) / n, max(v), cl)) for (g, cl), v in R.items() if (grupos is None or g.split()[0] in grupos) and max(v)[0] >= 1]
    for g, L in sorted(O.items(), key=lambda q: -sum(x[0] for x in q[1]))[:cuantas]: L.sort(reverse=True); print(f'{g:22s} {sum(x[0] for x in L) / len(clips or s.C):5.1f} cm de media, {len(L):2d} mov.  ' + '  '.join(f'{cl} {m:.0f} ({p:.0f} en {f})' for m, (p, f), cl in L[:3]))
ATRAS = np.array([.02, .02, -.285])      # el lugar del escudo en la espalda: el mismo de `escudoAtras`
# ================================================================ pintar
def tinta(s, K, tintes):
    K = K.copy()
    for cas, L in (tintes or {}).items():
        for i, c in enumerate(L):
            if not c: continue
            q = np.array([int(c[1 + 2 * a:3 + 2 * a], 16) / 255 for a in range(3)]); k = s.zona == ZO[cas] + i
            if k.any(): x = K[k]; mx = x.max(1); sa = (mx - x.min(1)) / np.maximum(mx, .02); w = (1 - sm(.34, .60, sa))[:, None]; K[k] = x * (1 - w) + np.clip(x * q * 2, 0, 1) * w
    return K
LUZ = (np.array([-.55, .78, .62]), np.array([.75, .35, -.55]))
def foto(s, clip, f_, rumbo, alza, grupos, k=260, w=None, h=None, tintes=None, franja=(-.06, 1.98), fondo=(46, 44, 46), marca=False, ss=2):
    """La vista pintada con sus triángulos, suavizada, con una luz clara que deja ver lo que atraviesa (no es la del juego: para eso, foto.cjs)."""
    c = s.C[clip]; X, N = s.apoya(*s.mueve(c, int(round(f_ * (c['cuadros'] - 1)))), c, int(round(f_ * (c['cuadros'] - 1))), grupos); q = np.isin(s.g, [0] + [GR[g] for g in grupos if g in GR]); T = s.T[q].astype(np.int32); s._g = s.g[q]; s._v = np.unique(T); K = k * ss; h_ = int((franja[1] - franja[0]) * np.cos(np.radians(alza)) * k + .36 * k * np.sin(np.radians(alza))) * ss; w_ = (w or int(1.06 * k)) * ss
    d, r, u = camara(rumbo, alza); o = X - [s.mundo[s.i['pelvis'], 0], 0, s.mundo[s.i['pelvis'], 2]]; al = s.alza + (s.cola if (s._g == GR['capa']).any() else 0); z = -(o @ d) - al * sm(0, .35, N @ d); ba = franja[0] * np.cos(np.radians(alza)) - .18 * np.sin(np.radians(alza)); P = np.stack([o @ r * K + w_ / 2, h_ - (o @ u - ba) * K, z], 1); Z, I, B = _ve(P, T, w_, h_, np.ones(len(T), np.bool_)); ve = I >= 0; t = T[np.maximum(I, 0)]; b = np.stack([1 - B[..., 0] - B[..., 1], B[..., 0], B[..., 1]], -1); col = tinta(s, s.col[:, :3], tintes); m = np.einsum('yxk,yxki->yxi', b, N[t]); m /= np.maximum(np.linalg.norm(m, axis=-1, keepdims=True), 1e-9); m *= np.where((m @ d) < 0, -1, 1)[..., None]
    co = np.einsum('yxk,yxki->yxi', b, col[t]); ao = np.einsum('yxk,yxk->yx', b, s.col[:, 3][t]); me = np.einsum('yxk,yxk->yx', b, s.mat[:, 1][t]); L1, L2 = [v / np.linalg.norm(v) for v in LUZ]; H = L1 + d; H /= np.linalg.norm(H); l = .40 + .62 * np.clip(m @ L1, 0, 1) + .26 * np.clip(m @ L2, 0, 1); im = co ** 1.25 * (l * (.35 + .65 * ao))[..., None] * 1.30 + ((np.clip(m @ H, 0, 1) ** 24) * me * .5)[..., None]; im = np.clip(im, 0, 1) ** (1 / 1.35) * 255
    if marca:
        G3 = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); G3 /= np.maximum(np.linalg.norm(G3, axis=1, keepdims=True), 1e-12); ms = _mesa(w_, h_); _capas(P, T.astype(np.int64), w_, h_, s._g.astype(np.int64), s.ft[q].astype(np.int64), s.hoja[q], s.ri[q], s.boca()[q], G3 @ d, VALE, NO, np.zeros((64, 64, len(FAM)), np.int64), np.zeros((64, len(FAM)), np.int64), *ms); im = np.where((ms[4] == 1)[..., None], [255, 30, 30], np.where((ms[4] == 2)[..., None], [60, 120, 255], im))
    O = np.where(ve[..., None], im, np.array(fondo, float)); return O.reshape(h_ // ss, ss, w_ // ss, ss, 3).mean((1, 3)).astype('u1')
def _franja(): r = os.environ.get('RECORTA'); return tuple(map(float, r.split(','))) if r else (-.06, 1.98)
def junta(F, sal, cols, nombres=None):
    from PIL import Image, ImageDraw
    w = max(f.shape[1] for f in F); h = max(f.shape[0] for f in F); O = Image.new('RGB', (cols * (w + 3), -(-len(F) // cols) * (h + 3)), (14, 14, 16)); d = ImageDraw.Draw(O)
    for i, f in enumerate(F): x, y = (i % cols) * (w + 3), (i // cols) * (h + 3); O.paste(Image.fromarray(f), (x, y)); nombres and d.text((x + 4, y + 2), nombres[i], fill=(235, 222, 170))
    O.save(sal); print(sal, O.size, len(F))
def lamina(sal, ruta, cols, k, pedidos):
    s = Mezcla(ruta); F = []; n = []
    for q in pedidos: cl, f, ru, al, g = q.split(':'); i = int(g) if g.isdigit() else len(F); F.append(foto(s, cl, float(f), float(ru), float(al), _lista(g), k, w=int(float(os.environ.get('ANCHO', 1.06)) * k), tintes=TINTES[i % 3], franja=_franja(), marca='MARCA' in os.environ)); n.append(f'{g if g.isdigit() else ""} {cl}')
    junta(F, sal, cols, n)
def ropero(sal, ruta, cu='quieto:.3', k=100, solo=None, cols=12):
    s = Mezcla(ruta); cl, f = cu.split(':'); F = []; n = []
    for i, g in enumerate(solo or PRENDAS): [(F.append(foto(s, cl, float(f), ru, 14, sola(g), k, w=int(k * .72), tintes=TINTES[i % 3], franja=(-.06, 2.02))), n.append(g if ru < 90 else '')) for ru in (25, 205)]
    junta(F, sal, cols, n)
if __name__ == '__main__':
    q, a = sys.argv[1], sys.argv[2:]; sem = int(os.environ.get('SEM', 7))
    if q == 'mide': mide(a[0], [(f'mezcla {i}', mezcla(i, sem)) for i in range(int(a[1]) if len(a) > 1 else 12)], a[3].split(',') if len(a) > 3 else None, int(a[2]) if len(a) > 2 else 5)
    elif q == 'prendas': mide(a[0], [(g, sola(g)) for g in PRENDAS], a[1].split(',') if len(a) > 1 else ['quieto', 'caminar', 'correr', 'atacar_1', 'rodar'], 4)
    elif q == 'sueltas': mide(a[0], [(g, con_su_traje(g)) for g in SUELTAS], a[1].split(',') if len(a) > 1 else ['quieto', 'caminar', 'correr', 'atacar_1', 'rodar'], 4)
    elif q == 'hoyos': hoyos(a[0], a[1:])
    elif q in ('escudo', 'atras'): escudo(a[0], a[1].split(',') if len(a) > 1 and a[1] != 'todos' else None, int(a[2]) if len(a) > 2 else 9, q == 'atras', a[3].split(',') if len(a) > 3 else None)
    elif q == 'lamina': lamina(a[0], a[1], int(a[2]), int(a[3]), a[4:])
    elif q == 'ropero': ropero(a[0], a[1], *(a[2:3] or ['quieto:.3']))
    elif q == 'lista': import json; L = [(k, sola(k)) for k in PRENDAS] if a[0] == 'prendas' else [(f'{i}', [k for k in mezcla(i, sem) if k not in (('orbe', 'arma') if os.environ.get('HEROE') == 'templario' else ('escudo', 'orbe', 'arma', 'barba'))] + ['arma']) for i in (range(int(a[0])) if a[0].isdigit() else map(int, a[0].split(',')))]; print(json.dumps([dict(n=k, g=g, t={c: x for c, x in TINTES[i % 3].items()}) for i, (k, g) in enumerate(L)], ensure_ascii=False))
