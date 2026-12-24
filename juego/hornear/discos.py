# discos.py: los discos de tierra de las piezas dejan de leerse como platos (23 dic 2026).
# Casi todas las piezas de afuera traen horneado debajo un disco de tierra o pasto de borde limpio. Sobre el piso de antes pasaba;
# sobre el piso nuevo (suelo_vivo.ts) se lee como un plato puesto encima. Acá se busca, con el alto horneado (el canal rojo del gemelo
# _h), qué puntos son esa tierra (bajos, del color que domina en el disco) y se borran los del borde a puntos, con un borde
# comido por ruido y trama de Bayer: la pieza se funde con lo que tenga debajo. Lo que apoya encima (un barril, un brazo) no se toca.
# Lo que está hecho a propósito con borde (alfombras, losas, plataformas, agua, puentes) queda como está.
# Escribe una máscara por atlas en juego/public_prueba/mov/extra/discos/<atlas>.webp (el alfa es lo que se borra) y discos.json. El juego
# la aplica al bajar el atlas (motor/assets.ts, `__discosEnteros` lo de antes).
# Uso: python3 juego/hornear/discos.py [LAMINA=/tmp/x.png con ids en LISTA=]
import json, os, re, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = os.path.join(R, 'public/assets/'); D = os.path.join(R, 'public_prueba/mov/extra/discos/')
man = json.load(open(A + 'manifiesto.json'))
BAYER = np.array([[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22], [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]]) / 64 + 1 / 128
# lo que lleva su borde a propósito
NO = re.compile(r'alfombra|tapete|circulo|sello|runa|losa|plataforma|baldosa|mosaico|puente|muelle|barca|bote|fosa|charco|agua|estanque|lago|canal|rio|arroyo|escalinata|escalera|isla|abi_|borde|muro|pared|torre_|nave|celestial|^cel_|^mon_es|hielo|^sendero|^trampa|^par_roca|trono|altar|^gore|sangre|^cat_|^cri_|^tum_|^tem_|tablon|cubierta|^mis_|^ves_|^sv_|estrado|grada|^inf2_|^inf_|^abo_catedral|^rv_|roca_|^cue|^mon_[a-z]+_(atras|medio|izq|der|frente)|pasarela|movedizas|charca|falua|cascada|^min_|^fx|portal|alfombr|^sed_|^a7_|^a5_|^muro|^arma_|^gema|^pocion|^oro|^piso|^dec_|^com_santuario|^com_piedra', re.I)
# (la arena amontonada sube apenas toca el piso: ahí el borde llega más alto)
ARENA = re.compile(r'duna|coloso|a2_obelisco|a2_pozo|monticulo', re.I)
rng = np.random.default_rng(11)
def ruido(n, k): z = rng.random((n // k + 3, n // k + 3)); return nd.zoom(z, k, order=1)[:n, :n]
N = 1100; RU = 0.55 * ruido(N, 11) + 0.3 * ruido(N, 5) + 0.15 * rng.random((N, N))
RU = (RU - RU.mean()) / RU.std() * 0.5
cache = {}
def im(n, rel):
    q = (n, rel)
    if q not in cache:
        f = (man['rel'] if rel else man['atlas']).get(n + '_h' if rel else n); cache[q] = np.asarray(Image.open(A + f[0]).convert('RGBA')) if f else None
    return cache[q]
def mascara(k, i=0):
    m = man['o'][k]; a, x, y, w, h = m['f'][i][:5]; C = im(a, False); H = im(a, True)
    if C is None or H is None: return None
    c = C[y:y + h, x:x + w].astype(np.float32); hh = H[y:y + h, x:x + w].astype(np.float32); al = c[..., 3]; op = al > 200; z = hh[..., 0] + hh[..., 1] / 255
    bajo = op & (z < (5.5 if ARENA.search(k) else 3.4))
    if bajo.sum() < 180: return None
    # el color que domina en lo bajo del borde: la tierra del disco
    fuera = nd.distance_transform_edt(np.pad(op, 26), sampling=(2, 1))[26:-26, 26:-26]
    s = c[..., :3].sum(-1) + 24; cr = np.stack([(c[..., 0] + 8) / s, (c[..., 1] + 8) / s], -1)
    rim = bajo & (fuera < 14)
    if rim.sum() < 60: return None
    med = np.median(cr[rim], 0); lum = c[..., :3].mean(-1); ml = np.median(lum[rim])
    tierra = bajo & (np.abs(cr - med).max(-1) < 0.055) & (np.abs(lum - ml) < 46)
    if tierra.sum() < 160 or tierra[rim].mean() < 0.4: return None
    # el canto del disco (1,6 de grueso, otro tono) es disco también: si no, quedaba la rayita del borde flotando
    tierra |= bajo & (z < 1.8) & (fuera < 5) & nd.maximum_filter(tierra, 9)
    ancho = float(np.clip(0.3 * np.sqrt(tierra.sum()), 7, 12 if ARENA.search(k) else 30))
    yy, xx = np.mgrid[0:h, 0:w]; sem = sum(map(ord, k.split('|')[0])) % 97
    r = RU[(yy * 2 + sem) % N, (xx + sem * 5) % N]
    t = np.clip((fuera - 1) / ancho + r * 0.62, 0, 1); t = t * t * (3 - 2 * t)
    borra = tierra & (t <= BAYER[(yy + y) % 8, (xx + x) % 8])
    # las manchas de pasto chatas del pie (elipses de borde limpio): lo mismo, desde su propio borde
    R0, G0, B0 = c[..., 0], c[..., 1], c[..., 2]; pasto = bajo & (z < 2.4) & ~tierra & (G0 > R0 * 1.06) & (G0 > B0 * 1.12)
    if pasto.sum() > 40:
        d2 = nd.distance_transform_edt(np.pad(pasto, 4), sampling=(2, 1))[4:-4, 4:-4]; t2 = np.clip(d2 / 9 + r * 0.6, 0, 1)
        borra |= pasto & (t2 <= BAYER[(yy + y) % 8, (xx + x) % 8])
    # (al lado de la sombra horneada lo borrado no queda claro: la sombra sigue por debajo, con el alfa del punto de afuera más cercano)
    _, ii = nd.distance_transform_edt(np.pad(op, 1), return_indices=True); som = np.pad(np.where(op, 0, al), 1)[ii[0], ii[1]]
    som = nd.uniform_filter(som, 5)[1:-1, 1:-1]; som = np.where(borra & (som > 18), np.minimum(som, 170), 0).astype(np.uint8)
    return borra, c.astype(np.uint8), som
if __name__ == '__main__':
    if os.environ.get('LAMINA'):
        ks = os.environ['LISTA'].split(','); CW, CH, COL = 300, 230, 5; fil = (len(ks) + COL - 1) // COL; W, HH = CW * COL, CH * 2 * fil
        base = np.array([[74, 60, 44]]) + (RU[:, :, None] * 9); F = np.tile(base, (HH // N + 1, W // N + 1, 1))[:HH, :W].copy()
        for n, k in enumerate(ks):
            q = mascara(k)
            if q is None: print('sin', k); continue
            b, c, som = q
            for v in (0, 1):
                g = c.copy(); 
                if v: g[..., 3] = np.where(b, som, g[..., 3]); g[..., :3] = np.where(b[..., None], np.array([8, 6, 12], np.uint8), g[..., :3])
                h, w = g.shape[:2]; ox, oy = (n % COL) * CW, (n // COL) * CH * 2 + v * CH; x0, y0 = ox + (CW - w) // 2, oy + CH - h - 4
                xa, xb = max(0, ox - x0), min(w, ox + CW - x0); ya = max(0, oy - y0); al = g[ya:, xa:xb, 3:4] / 255.
                F[y0 + ya:y0 + h, x0 + xa:x0 + xb] = F[y0 + ya:y0 + h, x0 + xa:x0 + xb] * (1 - al) + g[ya:, xa:xb, :3] * al
        Image.fromarray(F.clip(0, 255).astype(np.uint8)).resize((W * 2, HH * 2), Image.NEAREST).save(os.environ['LAMINA']); sys.exit()
    os.makedirs(D, exist_ok=True); M = {}; SO = {}; hechas = {}; n = 0
    for k, m in man['o'].items():
        if m.get('plano') or not m.get('f') or NO.search(k.split('|')[0]): continue
        if (m.get('hu') or [1, 1])[0] < 1: continue
        for i, f in enumerate(m['f']):
            a, x, y, w, h = f[:5]; cl = (a, x, y)
            if cl in hechas: continue
            hechas[cl] = 1; q = mascara(k, i)
            if q is None: break
            if a not in M: _, AW, AH = man['atlas'][a][:3]; M[a] = np.zeros((AH, AW), np.uint8); SO[a] = np.zeros((AH, AW), np.uint8)
            M[a][y:y + h, x:x + w][q[0]] = 255; SO[a][y:y + h, x:x + w][q[0]] = q[2][q[0]]; n += 1
    peso = 0; lista = {}
    for f in os.listdir(D): os.remove(D + f)
    for a, g in M.items():
        o = np.zeros(g.shape + (4,), np.uint8); o[..., 3] = g; Image.fromarray(o).save(D + a + '.webp', lossless=True, method=6, exact=False); peso += os.path.getsize(D + a + '.webp'); lista[a] = 1
        if (SO[a] > 0).sum() > 40:
            o = np.zeros(g.shape + (4,), np.uint8); o[..., :3] = (8, 6, 12); o[..., 3] = (SO[a] // 10) * 10; o[o[..., 3] == 0] = 0; Image.fromarray(o).save(D + a + '_s.webp', lossless=True, method=6); peso += os.path.getsize(D + a + '_s.webp'); lista[a] = 2
    json.dump(dict(sorted(lista.items())), open(D + 'discos.json', 'w'), separators=(',', ':')); print('cuadros', n, 'atlas', len(M), 'KB', peso // 1024)
