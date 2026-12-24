#!/usr/bin/env python3
"""
(24 dic 2026, entrar mas rapido) Cada pieza del mapa en su propio archivo chico. Una zona usa unas 240 piezas regadas en 22 hojas de 2048: bajaba 13 MB y abria 84 millones de puntos para usar 2. Aca se
recorta cada pieza de su hoja (con el borde de su disco de tierra ya fundido, `mov/extra/discos`) y se guarda con sus hermanas del mismo nombre en archivos de unos 200 mil puntos, sin perdida:
`mov/extra/pz/<id>_<n>.<huella>.webp`, y `pz.json` dice donde quedo cada cuadro (por hoja y esquina). El juego arma con eso la lamina de la zona (motor/cuerpos_grandes.ts, `juntarEnLaminas`); lo que no este en
la lista sigue saliendo de su hoja de siempre. Los relieves de la luz avanzada (solo PC) siguen en las suyas.
Uso: python3 juego/hornear/piezas_sueltas.py [procesos]   (despues de hornear piezas nuevas: solo se escriben las que cambiaron)
"""
import json, os, sys, hashlib, io, collections, math
import numpy as np
from PIL import Image
from multiprocessing import Pool
R = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/..'); PUB = R + '/public/assets/'; EXTRA = R + '/public_prueba/mov/extra/'; SALE = EXTRA + 'pz/'; TOPE = 200_000
M = json.load(open(PUB + 'manifiesto.json')); O = M['o']; AT = M['atlas']; DIS = json.load(open(EXTRA + 'discos/discos.json'))
def ruta(f): return next((q for q in (PUB + f, EXTRA + f) if os.path.exists(q)), None)
def grupos():
    ids = collections.defaultdict(list); visto = set(); G = []
    for k in sorted(O): ids[k.split('|')[0]].append(k)
    for i, ks in ids.items():
        act, ac, n = [], 0, 0
        for k in ks:
            rs = []
            for e in O[k]['f'] + (O[k].get('caras') or []):
                t = (e[0], *map(int, e[1:5]))
                if (t[0], t[1], t[2]) not in visto and AT.get(t[0]) and AT[t[0]][0][0] != '#' and t[3] > 0 and t[4] > 0: visto.add((t[0], t[1], t[2])); rs.append(t)
            a = sum(r[3] * r[4] for r in rs)
            if act and ac + a > TOPE: G.append((i, n, act)); n += 1; act, ac = [], 0
            act += rs; ac += a
        if act: G.append((i, n, act))
    return G
_h = collections.OrderedDict()
def hoja(a):
    if a in _h: _h.move_to_end(a); return _h[a]
    im = np.asarray(Image.open(ruta(AT[a][0])).convert('RGBA')); n = DIS.get(a); c = []
    if n: c = [np.asarray(Image.open(f'{EXTRA}discos/{a}{s}.webp').convert('RGBA')) for s in ([''] if n != 2 else ['', '_s'])]
    _h[a] = (im, c)
    while len(_h) > 2: _h.popitem(last=False)
    return _h[a]
def recorte(t):
    """El cuadro, con lo que se borra del borde de su disco y lo que sigue por debajo (las mismas cuentas del lienzo: color ya multiplicado por su alfa, a 8 bits)."""
    im, c = hoja(t[0]); x, y, w, h = t[1:]; s = im[y:y + h, x:x + w]
    if not c or not c[0][y:y + h, x:x + w, 3].any() and (len(c) < 2 or not c[1][y:y + h, x:x + w, 3].any()): return s
    d = lambda v: (v + 127) // 255; A = s[..., 3:4].astype(np.int32); P = d(s[..., :3].astype(np.int32) * A); q = 255 - c[0][y:y + h, x:x + w, 3:4].astype(np.int32); P, A = d(P * q), d(A * q)
    if len(c) > 1: z = c[1][y:y + h, x:x + w].astype(np.int32); za = z[..., 3:4]; k = 255 - A; P, A = P + d(d(z[..., :3] * za) * k), A + d(za * k)
    A = np.minimum(A, 255); return np.concatenate([np.where(A > 0, np.minimum(255, (P * 255 + A // 2) // np.maximum(1, A)), 0), A], -1).astype(np.uint8)
def uno(g):
    i, n, rs = g; orden = sorted(range(len(rs)), key=lambda q: (-rs[q][4], -rs[q][3], q)); area = sum(r[3] * r[4] for r in rs); W = max(max(r[3] for r in rs), math.ceil(math.sqrt(area * 1.05))); rep = []; Y = 0; pos = [None] * len(rs)
    for q in orden:
        w, h = rs[q][3:]; m = None
        for p in rep:
            if p[2] + w <= W and p[1] >= h and (m is None or p[1] < m[1]): m = p
        if m is None: m = [Y, h, 0]; rep.append(m); Y += h
        pos[q] = (m[2], m[0]); m[2] += w
    W = max(p[2] for p in rep); L = np.zeros((Y, W, 4), np.uint8)
    for q, r in enumerate(rs): x, y = pos[q]; L[y:y + r[4], x:x + r[3]] = recorte(r)
    L[L[..., 3] == 0] = 0; nombre = f'{i}_{n}.{hashlib.sha1(L.tobytes() + bytes(str(L.shape), "ascii")).hexdigest()[:8]}'; f = SALE + nombre + '.webp'
    if not os.path.exists(f):
        b = io.BytesIO(); Image.fromarray(L).save(b, 'WEBP', lossless=True, quality=90, method=5); v = np.asarray(Image.open(io.BytesIO(b.getvalue())).convert('RGBA'))
        if not np.array_equal(v[..., 3], L[..., 3]) or not np.array_equal(v[L[..., 3] > 0], L[L[..., 3] > 0]): raise SystemExit('no quedo igual: ' + nombre)
        open(f + '.t', 'wb').write(b.getvalue()); os.replace(f + '.t', f)
    return nombre, [(r[0], r[1], r[2], *pos[q]) for q, r in enumerate(rs)], os.path.getsize(f)
if __name__ == '__main__':
    os.makedirs(SALE, exist_ok=True); G = grupos(); G.sort(key=lambda g: (g[2][0][0], g[0], g[1])); print(len(G), 'archivos', flush=True); t = []
    with Pool(int(sys.argv[1]) if len(sys.argv) > 1 else 2) as P:
        for k, r in enumerate(P.imap(uno, G, chunksize=6)):
            t.append(r)
            if k % 200 == 0: print(k, round(sum(q[2] for q in t) / 1e6, 1), 'MB', flush=True)
    t.sort(key=lambda r: r[0]); A = collections.defaultdict(list)
    for g, r in enumerate(t):
        for a, x, y, x2, y2 in r[1]: A[a] += [x, y, g, x2, y2]
    json.dump({'f': [r[0] for r in t], 'a': dict(sorted(A.items()))}, open(SALE + 'pz.json', 'w'), separators=(',', ':')); quedan = {r[0] + '.webp' for r in t} | {'pz.json'}; viejos = [f for f in os.listdir(SALE) if f not in quedan]
    for f in viejos: os.remove(SALE + f)
    print('listo', len(t), 'archivos', round(sum(r[2] for r in t) / 1e6, 1), 'MB; lista', os.path.getsize(SALE + 'pz.json') // 1024, 'KB; sobraban', len(viejos))
