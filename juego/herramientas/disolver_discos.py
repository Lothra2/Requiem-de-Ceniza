#!/usr/bin/env python3
# Quita el plato de debajo de las cosas. Casi todas las piezas del catálogo venían paradas sobre una elipse lisa de tierra, arena o nieve
# (la mancha de suelo con que se armaban) y en el mundo se leía como juguete con su base. Acá se toma lo ya horneado, se reconoce ese plato
# por el relieve (casi en el piso, mirando arriba, pegado al borde del dibujo y de un solo color) y se deshace: queda la pieza, su sombra
# sobre el piso de verdad y un resto de tierra desparejo pegado al pie. No hace falta volver a hornear nada.
#   python3 juego/herramientas/disolver_discos.py lamina salida.png "id|var,id2,..." [Z]   antes y después, sin tocar nada
#   python3 juego/herramientas/disolver_discos.py hornear uso.json                         escribe los atlas nuevos y el manifiesto (uso.json: t4620_uso.mjs)
# Después de hornear piezas del catálogo hay que volver a pasarlo (lo que ya no tiene plato no cambia). Los cuadros de antes quedan en
# `public_prueba/mov/discos_viejos.json`: `__discosViejos` en la página los vuelve a poner.
from concurrent.futures import ThreadPoolExecutor
import glob, hashlib, json, os, re, sys, time
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets') + os.sep
VIEJOS = os.path.join(R, '..', '..', 'public_prueba', 'mov', 'discos_viejos.json')
# lo que es suelo de verdad, orilla, isla, agua, muro o monumento: ahí el piso de la pieza es la pieza
FUERA = re.compile(r'^(abo_|hie2_portal|abi_(borde|isla|puente|escalones|estrellas|niebla|espiral|tentaculos|cadena)|cel_isla|cel_nube|bor_|riscos?|roca_|arb_macizo|muro_|dec_muro|dec_escalon|mon_|\w*_muro|\w*_pared|com_(escalera|cueva|portal|santuario)|trampa_|sendero|acto_hito|tum_entrada|\w*entrada|\w*puente|\w*charca|\w*charco|\w*agua|\w*lava|\w*pozo|\w*oasis|\w*fuente|\w*piso|\w*alfombra|cri_sangre|gore_|sangre|hor_foso|for2_muralla|\w*piscina|\w*muelle|cine_|cat2_gotera|min_riel|min_via|\w*rieles|ves_rastro|trono|\w*_duna$|casa_int)')
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
def ruido(h, w, esc, sem):
    r = np.random.RandomState(sem); g = r.rand(h // esc + 3, w // esc + 3); return nd.zoom(g, esc, order=1)[:h, :w]
def disolver(A, N, H, sem):
    M = 3; r = _disolver(*(np.pad(q, ((M, M), (M, M), (0, 0))) for q in (A, N, H)), sem); return r and (*(q[M:-M, M:-M] for q in r[:3]), r[3])
def _disolver(A, N, H, sem):
    """Devuelve (A, N, H, cuántos puntos se fueron) o None si no hay plato."""
    h, w = A.shape[:2]; a = A[..., 3]; op = a >= 250; n = N.astype(float) / 127.5 - 1; z = H[..., 0] + H[..., 1] / 255.0
    bajo = op & (z < 2.4) & (n[..., 2] > 0.72)
    if bajo.sum() < 40: return None
    afuera = ~op; lab, c = nd.label(bajo, np.ones((3, 3))); ids = np.unique(lab[nd.binary_dilation(afuera, np.ones((3, 3))) & bajo]); bajo = np.isin(lab, ids[ids > 0])
    borde = nd.binary_dilation(afuera, iterations=4) & bajo
    if borde.sum() < 16: return None
    rgb = A[..., :3].astype(float); L = rgb @ [0.3, 0.59, 0.11]; s = rgb.sum(-1, keepdims=True) + 6; cr = rgb / s; med = np.median(cr[borde], 0); claro = np.percentile(L[borde], 78)
    pl = bajo & (np.abs(cr - med).sum(-1) < 0.115) & (L < claro * 1.6 + 14); pl = nd.binary_closing(pl, np.ones((3, 3))) & bajo
    lab, c = nd.label(pl); 
    if not c: return None
    tam = nd.sum(pl, lab, range(1, c + 1)); pl = np.isin(lab, 1 + np.flatnonzero(tam >= 14))
    if pl.sum() < 40: return None
    # el canto de adelante del plato: mira de costado, es más oscuro y quedaba como una raya suelta
    cerca = nd.distance_transform_edt(op) <= 4.5; canto = op & ~pl & (z < 3) & cerca & (np.abs(cr - med).sum(-1) < 0.2) & nd.binary_dilation(pl, np.ones((3, 3)), iterations=3); pl = pl | canto
    cosa = op & ~pl; lab, c = nd.label(cosa); 
    if c: tam = nd.sum(cosa, lab, range(1, c + 1)); cosa = np.isin(lab, 1 + np.flatnonzero(tam >= 5)); pl = op & ~cosa & (z < 3.2)
    d = nd.distance_transform_edt(~cosa) if cosa.any() else np.full((h, w), 99.0)
    alc = float(np.clip(np.sqrt(cosa.sum()) * 0.09, 2.2, 6.5)); q = 1.08 - d / alc + (ruido(h, w, 5, sem) - 0.5) * 1.1 + (ruido(h, w, 2, sem + 1) - 0.5) * 0.35
    yy, xx = np.mgrid[0:h, 0:w]; queda = pl & (q > B4[yy % 4, xx % 4]); va = pl & ~queda
    # la sombra que caía sobre el plato pasa a ser sombra sobre el piso (la referencia es lo más claro del plato: a veces está casi todo a la sombra)
    claro = max(claro, np.percentile(L[pl], 95))
    Lm = nd.median_filter(np.where(pl, L, claro), 3); osc = np.clip((1 - Lm / max(claro, 1) - 0.24) / 0.34, 0, 1); som = (a > 0) & (a < 250); fu = float(np.percentile(a[som], 80)) if som.sum() > 30 else 165.0
    A2, N2, H2 = A.copy(), N.copy(), H.copy(); A2[va] = 0; k = va & (osc > 0.12); A2[k, 0] = 8; A2[k, 1] = 6; A2[k, 2] = 12; A2[k, 3] = (np.clip(osc[k], 0, 1) * fu).astype(np.uint8)
    # el contacto: un punto de sombra al pie de lo que queda, para que no flote
    pie = va & (d <= 1.5) & (A2[..., 3] < fu * 0.7); A2[pie, 0] = 8; A2[pie, 1] = 6; A2[pie, 2] = 12; A2[pie, 3] = int(fu * 0.62)
    N2[va] = 0; H2[va] = 0
    # la sombra que echaba el propio plato (un aro alrededor) se va con él; la de la pieza queda
    dv, (iy, ix) = nd.distance_transform_edt(~va, return_indices=True); aro = som & (dv <= 4.5) & (osc[iy, ix] < 0.3); A2[aro, 3] = (A2[aro, 3] * np.clip((dv[aro] - 3) / 1.5, 0, 1) * 0.6).astype(np.uint8)
    return A2, N2, H2, int(va.sum())
class Atlas:
    def __init__(s): s.m = json.load(open(R + 'manifiesto.json')); s.c = {}
    def capa(s, at, suf):
        k = at + suf
        if k not in s.c:
            if len(s.c) > 30: s.c.pop(next(iter(s.c)))
            f = (s.m['atlas'][at] if not suf else s.m['rel'][k])[0]; im = Image.open(R + f); s.c[k] = np.asarray(im.convert('RGBA')) # (el relieve y el alto llevan su transparencia: 255 la pieza, 128 lo que arde, 0 el resto)
        return s.c[k]
    def cuadro(s, f): at, x, y, w, h = f[:5]; return tuple(s.capa(at, q)[y:y + h, x:x + w].copy() for q in ('', '_n', '_h'))
def elegidas(T, ids=None):
    for k, d in T.m['o'].items():
        i = k.split('|')[0]
        if d.get('plano') or FUERA.match(i): continue
        if ids is None or k in ids or i in ids: yield k, d
def lamina(sal, ids, Z=2):
    T = Atlas(); L = []; 
    for k, d in elegidas(T, set(ids)):
        f = d['f'][0]
        if f[0] + '_n' not in T.m['rel']: continue
        a = T.cuadro(f); r = disolver(*a, hash(k) % 9999); L.append((k, a[0], r[0] if r else None, r[3] if r else 0))
    cw = 130; ch = 110; col = 6; filas = (len(L) + col - 1) // col; im = Image.new('RGB', (cw * 2 * col * Z // 1, filas * (ch * Z + 12)), (72, 68, 60)); dr = ImageDraw.Draw(im)
    for n, (k, a, b, q) in enumerate(L):
        for j, s in enumerate((a, b)):
            if s is None: continue
            s = Image.fromarray(s); e = min(1, cw * .98 / s.width, ch * .98 / s.height); s = s.resize((max(1, int(s.width * e)), max(1, int(s.height * e))), 0 if e == 1 else Image.LANCZOS); s = s.resize((s.width * Z, s.height * Z), 0); x = ((n % col) * 2 + j) * cw * Z; y = (n // col) * (ch * Z + 12) + 12; im.paste(s, (x + (cw * Z - s.width) // 2, y + ch * Z - s.height), s)
        dr.text(((n % col) * 2 * cw * Z + 3, (n // col) * (ch * Z + 12)), f'{k[:32]} -{q}', fill=(235, 225, 205))
    im.save(sal); print(len(L), im.size)
def recortar(p):
    """Sin los márgenes vacíos que deja el plato al irse: (capas, corrimiento x, y)."""
    ys, xs = np.nonzero(p[0][..., 3] > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; return tuple(q[y0:y1, x0:x1] for q in p), int(x0), int(y0)
def hornear(uso):
    """`uso`: {id|var: {n, z: {zona: veces}}} (dónde sale cada pieza). Solo lo que se usa, y solo donde el plato pesa: cada atlas se baja entero, así que van por acto."""
    T = Atlas(); m = T.m; viejo = {}; G = {}; saldo = []
    # se empieza siempre de lo horneado: lo que ya se había deshecho vuelve a sus cuadros de antes (salvo lo que se horneó de nuevo después)
    if os.path.exists(VIEJOS):
        for k, v in json.load(open(VIEJOS)).items():
            if k in m['o'] and m['o'][k]['f'][0][0].startswith('o_sueltos_'): m['o'][k].update(v)
        for t in ('atlas', 'rel'):
            for n in [n for n in m[t] if n.startswith('o_sueltos_')]: m[t].pop(n)
    # (25 dic) la hoja que sale igual punto por punto se queda con su archivo de antes: no se sube otra vez al repo. Ojo: siempre con el uso ENTERO (lo que no esta en la lista vuelve a tener su plato)
    if len(uso) < 2500: raise SystemExit(f'el uso trae {len(uso)} piezas: tiene que ser el entero (t4640_uso.mjs), si no las demas vuelven a tener el plato')
    huella = lambda im: hashlib.sha1(im.tobytes() + bytes(str(im.shape), 'ascii')).hexdigest(); previos = {}
    for f in sorted(os.path.basename(q) for q in glob.glob(R + 'o_sueltos_*.webp')): previos[(huella(np.asarray(Image.open(R + f).convert('RGBA'))), f.rsplit('.', 1)[0][-2:] if re.search(r'_[nh]\.webp$', f) else '')] = f
    # el gemelo sin llama (el que se ve cuando el fuego es vivo) sale donde sale su pieza
    for k in list(m['o']):
        i, _, v = k.partition('|')
        if i.endswith('_sin_llama') and k not in uso and f'{i[:-10]}|{v}' in uso: uso[k] = uso[f'{i[:-10]}|{v}']
    for k, d in sorted(elegidas(T, set(uso)), key=lambda t: t[1]['f'][0][0]):
        if k not in uso or any(f[0] + '_n' not in m['rel'] or f[0].startswith('o_sueltos_') for f in [*d['f'], *(d.get('caras') or [])]): continue
        a0 = T.cuadro(d['f'][0]); sem = sum(map(ord, k)); r0 = disolver(*a0, sem)
        if not r0: continue
        todos = {tuple(f): 1 for f in [*d['f'], *(d.get('caras') or [])]}; op = int((a0[0][..., 3] > 200).sum()); costo = sum(f[3] * f[4] for f in todos); va = r0[3]
        if va < 80 or va < 0.07 * op or (len(todos) > 1 and not d.get('caras') and (va < 0.13 * op or costo > 260000)): continue
        z = {}; 
        for zona, n in uso[k]['z'].items(): c = zona[1] if zona[0] == 'a' and zona[1].isdigit() else 'x'; z[c] = z.get(c, 0) + n
        g = 'c' if len(z) >= 3 else max(z, key=z.get); viejo[k] = {'f': d['f'], **({'caras': d['caras']} if d.get('caras') else {})}; L = G.setdefault(g, []); hechos = {}
        for f in todos:
            a = T.cuadro(f); r = disolver(*a, sem) or (*a, 0); p, dx, dy = recortar(r[:3]); hechos[f] = (g, len(L), f[5] - dx, f[6] - dy, *f[7:]); L.append(p)
        saldo.append((k, g, hechos)); 
    LADO = 1536; pos = {}; ex = ThreadPoolExecutor(3); guarda = []; hojas_f = [] # (comprimir sin perdida es lo lento, y suelta el candado de Python: tres hojas a la vez)
    for g, L in sorted(G.items()):
        hojas = [0]; x = y = alto = 0
        for i in sorted(range(len(L)), key=lambda i: -L[i][0].shape[0]):
            h, w = L[i][0].shape[:2]
            if x + w + 1 > LADO: x = 0; y += alto + 1; alto = 0
            if y + h + 1 > LADO: hojas.append(0); x = y = alto = 0
            pos[(g, i)] = (len(hojas) - 1, x, y); alto = max(alto, h); x += w + 1; hojas[-1] = max(hojas[-1], y + h)
        for n, hh in enumerate(hojas):
            for q, suf in enumerate(('', '_n', '_h')):
                im = np.zeros((hh, LADO, 4), np.uint8)
                for i, p in enumerate(L):
                    hn, px, py = pos[(g, i)]
                    if hn == n: im[py:py + p[q].shape[0], px:px + p[q].shape[1]] = p[q]
                if q: im[im[..., 3] == 0] = 0 # (25 dic: iban sin transparencia y con la luz avanzada cada pieza llevaba un rectangulo oscuro)
                nom = f'o_sueltos_{g}{n}'; hu = huella(im); f = previos.get((hu, suf))
                if not f: f = f'{nom}_{hu[:8]}{suf}.webp'; guarda.append(ex.submit(Image.fromarray(im).save, R + f, lossless=True, quality=100, method=5, exact=not q)); print('  nueva', f)
                (m['rel'] if suf else m['atlas'])[nom + suf] = [f, LADO, hh]; hojas_f.append(f)
        print('acto', g, len(L), 'cuadros', [f'{LADO}x{h}' for h in hojas])
    for q in guarda: q.result()
    ex.shutdown(); total = sum(os.path.getsize(R + f) for f in hojas_f)
    for k, g, hechos in saldo:
        def fin(f): q = hechos[tuple(f)]; n, x, y = pos[(q[0], q[1])]; p = G[q[0]][q[1]][0]; return [f'o_sueltos_{q[0]}{n}', x, y, p.shape[1], p.shape[0], *q[2:]]
        d = m['o'][k]; d['f'] = [fin(f) for f in d['f']]
        if d.get('caras'): d['caras'] = [fin(f) for f in d['caras']]
    usan = {v[0] for t in ('atlas', 'rel') for v in m[t].values()}
    for q in glob.glob(R + 'o_sueltos_*.webp'): os.path.basename(q) in usan or os.remove(q)
    json.dump(m, open(R + 'manifiesto.json', 'w'), separators=(',', ':')); json.dump(viejo, open(VIEJOS, 'w'), separators=(',', ':')); print(len(viejo), 'piezas', sum(map(len, G.values())), 'cuadros', round(total / 1e6, 1), 'MB')
if __name__ == '__main__':
    if sys.argv[1] == 'lamina': lamina(sys.argv[2], sys.argv[3].split(','), int(sys.argv[4]) if len(sys.argv) > 4 else 2)
    else: hornear(json.load(open(sys.argv[2])))
