"""Mirar la ropa de un héroe sin abrir el navegador (28 dic 2026): lee el .c3d del juego, lo mueve con sus clips y lo pinta o lo mide. Solo numpy y Pillow: unos segundos por postura.

    python mira_ropa.py lamina <salida.png> <c3d>:<clip>:<0..1>:<rumbo>:<grupo+grupo+...> ...     una postura por pedido, a 1 cm por punto, con la cámara del juego (rumbo 45: de frente)
    python mira_ropa.py lupa <c3d> <clip,clip,...> [cuadros]       cuánto del paño de arriba se ve atravesado por lo de abajo: media y peor cuadro, sin lo de `TELA_CERCA` (materia.ts) y con eso
    python mira_ropa.py vuelo <c3d...>                             en qué clips una falda queda dada vuelta (el ruedo por encima de la cadera): media, peor cuadro y último cuadro
    python mira_ropa.py igual <antes.c3d> <ahora.c3d>              que los clips sean los mismos: cuántos, cuánto duran y cada hueso que no es de tela

`ALZA` son los mismos números de materia.ts: si cambian allá, cambian acá. Los agujeritos de la lámina son de la lámina (pinta puntos, no triángulos)."""
import sys, json, struct, numpy as np
GR = {n: i for i, n in enumerate('cabeza pelo pelo_bajo propio_torso piel_torso tela camisa cuero tachas malla placas tabardo hueso puas pieles capa propio_piernas calzas quijotes propio_manos piel_manos manos_cuero manos_placas manos_vendas hombreras propio_pies pies_cuero pies_placas propio_cinto cinto_cuero cinto_placas cinto_tela capucha turbante gorro nasal abierto celada gran_yelmo cuernos mascara calavera ciervo corona arma escudo libro orbe talisman arma_2 arma_3 frasco flechas venablo trago correa_a correa_b correa_c lobo lobo_alto lobo_correas cuerno barba'.split())}                     # (`barba`: el pelo de la cabeza que cae sobre la ropa, solo para medir)
ALZA = dict(tela=.08, camisa=.08, cuero=.08, tachas=.08, malla=.08, placas=.02, tabardo=.115, capa=.07, cinto_cuero=.12, cinto_placas=.12, cinto_tela=.12, libro=.12, talisman=.12, cuerno=.12)
COLOR = dict(tela=(110, 70, 150), camisa=(120, 96, 70), cuero=(130, 84, 52), tachas=(170, 170, 175), malla=(120, 130, 140), placas=(170, 180, 200), tabardo=(170, 40, 46), capa=(50, 80, 170), calzas=(90, 80, 60), quijotes=(200, 205, 215), hombreras=(150, 165, 200), pieles=(200, 195, 180), puas=(230, 230, 235), hueso=(220, 212, 180), manos_cuero=(90, 60, 40), manos_placas=(185, 190, 205), manos_vendas=(170, 150, 110), pies_cuero=(70, 48, 34), pies_placas=(150, 155, 170), cinto_cuero=(60, 40, 28), cinto_placas=(230, 180, 70), cinto_tela=(200, 60, 80), capucha=(74, 100, 56), turbante=(150, 50, 40), gorro=(90, 70, 120), nasal=(150, 150, 160), abierto=(140, 120, 90), celada=(150, 155, 170), gran_yelmo=(150, 155, 165), cuernos=(200, 180, 140), mascara=(60, 60, 70), calavera=(205, 192, 156), ciervo=(190, 170, 120), corona=(200, 154, 62), escudo=(60, 90, 130), libro=(120, 40, 30), orbe=(124, 92, 255), talisman=(230, 200, 90))
PARES = [(('calzas',), 'camisa'), (('calzas', 'quijotes'), 'cuero'), (('calzas', 'quijotes'), 'malla'), (('calzas', 'quijotes'), 'placas'), (('calzas',), 'tela'), (('quijotes', 'placas'), 'tabardo'), (('calzas', 'malla'), 'tabardo'), (('hombreras', 'placas'), 'capa'), (('tabardo', 'placas'), 'capa'), (('tela',), 'capa'), (('cuero',), 'capa'), (('malla',), 'capa')]
ELE, K, W, H = np.radians(33.0), 100.0, 240, 240
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def qrot(q, v): u, w = q[..., :3], q[..., 3:]; t = 2 * np.cross(u, v); return v + w * t + np.cross(u, t)
def qmul(a, b): ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0); return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)
def qmat(q): x, y, z, w = np.moveaxis(q, -1, 0); return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1), np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1), np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)
class Ropa:
    """El archivo del juego, listo para moverlo. `deja`: los grupos que hacen falta (los demás no se cargan)."""
    def __init__(s, ruta, deja=None):
        d = __import__('c3d_corto').lee(ruta); n = struct.unpack('<I', d[4:8])[0]; s.J = J = json.loads(d[8:8 + n]); s.B = B = d[8 + n:]; s.H = J['huesos']; s.nh = len(s.H); m, A, po = J['vertices'], J['atr'], J['atr']['position']; u = lambda k, t='u1': np.frombuffer(B, t, m * 4, A[k]['off']).reshape(m, 4); s.i = {h['n']: i for i, h in enumerate(s.H)}
        V = np.frombuffer(B, '<f4', m * 3, po['off']).reshape(m, 3).astype(float) if po['tipo'] == 'f32' else np.frombuffer(B, '<i2', m * 4, po['off']).reshape(m, 4)[:, :3] * np.array(po['esc']) + np.array(po['ori']); l = J['lods'][0]; T = np.frombuffer(B, {'u16': '<u2', 'u32': '<u4'}[l.get('t', 'u16')], l['n'], l['off']).reshape(-1, 3).astype(np.int64); pa = u('parte'); g = pa[T[:, 0], 1]
        if deja is not None: k = np.isin(g, [GR[x] for x in deja]); T, g = T[k], g[k]
        us, inv = np.unique(T, return_inverse=True); s.T, s.g, s.V, s.N, s.I, s.W, s.col, pa = inv.reshape(-1, 3), g, V[us], u('normal', 'i1')[us, :3] / 127., u('skinIndex')[us].astype(int), u('skinWeight')[us] / 255., u('color')[us] / 255., pa[us].astype(float); s.gv = pa[:, 1].astype(int); s.C = {c['n']: c for c in J['clips']}; s.inv = np.frombuffer(B, '<f4', s.nh * 16, J['inv']).reshape(s.nh, 4, 4).transpose(0, 2, 1).astype(float)
        te = np.clip((255 - pa[:, 2]) / 200, 0, 1); s.forro = (s.gv == GR['capa']) & (pa[:, 3] == 31); a = np.zeros(len(us)); y = s.V[:, 1]                       # lo mismo que hace TELA_CERCA
        for n_, q in ALZA.items(): k = s.gv == GR[n_]; a[k] = q * (sm(1.47, 1.30, y[k]) if n_ == 'capa' else sm(.985, .895, y[k]) * (1 if n_.startswith('cinto') or n_ in ('libro', 'talisman', 'cuerno') else sm(0, .1, te[k])))
        s.cola = np.where(s.gv == GR['pelo'], .10 * sm(0, .1, te), 0); s.alza = a * ~s.forro; e = np.linalg.norm(np.stack([s.V[s.T[:, (i + 1) % 3]] - s.V[s.T[:, i]] for i in range(3)], 1), axis=2).max(1); n = np.clip(np.ceil(e / .0075).astype(int), 1, 12); L = []
        for k in np.unique(n): i = np.nonzero(n == k)[0]; b = np.array([(a_ + .33, c + .33) for a_ in range(k) for c in range(k - a_)], float) / k; b = np.c_[b, 1 - b.sum(1)]; L.append((np.repeat(i, len(b)), np.tile(b, (len(i), 1))))
        s.ti, s.b = (np.concatenate(x) for x in zip(*L))
    def pose(s, c, f):
        a = c['off'] + f * (12 + s.nh * 8); r = np.frombuffer(s.B, '<f4', 3, a); q = np.frombuffer(s.B, '<i2', s.nh * 4, a + 12).reshape(s.nh, 4) / 32767.; q = q / np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9); (fj := getattr(s, 'fijo', None)) and q.__setitem__(fj[0], qmul(fj[1], q[fj[0]]) if fj[2] else fj[1]); T, Q = np.zeros((s.nh, 3)), np.zeros((s.nh, 4))
        pi = {s.i[x['hueso']]: np.frombuffer(s.B, '<f4', 3, x['t'] + f * 12) for x in c.get('pistas') or [] if x['hueso'] in s.i}
        for i, h in enumerate(s.H): p = h['p']; t = np.array(h['t']) + pi.get(i, 0); T[i], Q[i] = (t + r, q[i]) if p < 0 else (T[p] + qrot(Q[p], t), qmul(Q[p], q[i]))
        s.mundo = T; M = np.zeros((s.nh, 3, 4)); M[:, :, :3] = qmat(Q); M[:, :, 3] = T; return np.einsum('bij,bjk->bik', M, s.inv)
    def mueve(s, c, f): M = s.pose(c, f)[s.I]; X = np.einsum('vk,vkij,vj->vi', s.W, M, np.c_[s.V, np.ones(len(s.V))]); N = np.einsum('vk,vkij,vj->vi', s.W, M[..., :3], s.N); return X, N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    def mira(s, X, N, rumbo):
        """Cada puntito en la pantalla: x, y, su hondura, y su hondura con TELA_CERCA."""
        a = np.radians(rumbo); d = np.array([np.sin(a) * np.cos(ELE), np.sin(ELE), np.cos(a) * np.cos(ELE)]); r = np.array([np.cos(a), 0, -np.sin(a)]); u = np.cross(d, r); P = np.einsum('pk,pki->pi', s.b, X[s.T[s.ti]]) - [X[:, 0].mean(), .80, X[:, 2].mean()]; z = -(P @ d); al = s.alza + (s.cola if (s.g == GR['capa']).any() else 0); return (P @ r * K + W / 2).astype(int), (H / 2 - P @ u * K).astype(int), z, z - ((al * sm(0, .35, N @ d))[s.T[s.ti]] * s.b).sum(1), d
def cuadros(c, n): return np.unique(np.linspace(0, c['cuadros'] - 1, min(n, c['cuadros'])).astype(int))
def lamina(sal, pedidos):
    from PIL import Image
    O = []; C = {}
    for q in pedidos:
        ru, cl, f, ru_, gs = q.split(':'); k = (ru, gs)
        if k not in C: C[k] = Ropa(ru, {'cabeza', *gs.split('+')})
        s = C[k]; c = s.C[cl]; X, N = s.mueve(c, int(round(float(f) * (c['cuadros'] - 1)))); x, y, _, z, d = s.mira(X, N, float(ru_)); ok = (x >= 0) & (x < W) & (y >= 0) & (y < H); i = np.nonzero(ok)[0]; i = i[np.argsort(-z[i], kind='stable')]; t, b = s.T[s.ti[i]], s.b[i]; n = np.einsum('pk,pki->pi', b, N[t]); n *= np.sign(n @ d)[:, None]; te = np.array([COLOR.get(g, (0, 0, 0)) for g in GR], float) / 255; g = s.g[s.ti[i]]; co = np.einsum('pk,pki->pi', b, (s.col[:, :3] * (.5 + .5 * s.col[:, 3:]))[t]); co = np.where(te[g].any(1)[:, None], co * te[g] * 2.2, co)
        im = np.full((H, W, 3), (58, 52, 50), float); im[y[i], x[i]] = np.clip(co * (.45 + .62 * np.clip(n @ [.45, .75, .48], 0, 1))[:, None], 0, 1) ** (1 / 1.6) * 255; O.append(im.astype('u1'))
    m = min(5, len(O)); O += [np.zeros_like(O[0])] * (-len(O) % m); im = Image.fromarray(np.concatenate([np.concatenate(O[i:i + m], 1) for i in range(0, len(O), m)])); im.resize((im.width * 2, im.height * 2), 0).save(sal); print(sal, len(pedidos), 'posturas')
def lupa(ruta, clips, n=5):
    s = Ropa(ruta, {g for a, b in PARES for g in (*a, b)}); gs = sorted(set(s.g)); de = {g: i for i, g in enumerate(gs)}; gp = np.array([de[g] for g in s.g])[s.ti]; print(ruta.split('/')[-1], '  atravesado, media y peor cuadro: sin / con TELA_CERCA'); vf = s.forro[s.T[s.ti, 0]]
    for cl in clips:
        R = {}; c = s.C[cl]
        for f in cuadros(c, n):
            X, N = s.mueve(c, f); fr = np.cross(X[s.T[:, 1]] - X[s.T[:, 0]], X[s.T[:, 2]] - X[s.T[:, 0]])
            for ru in (45, 135, 225, 315):
                x, y, z, zc, d = s.mira(X, N, ru); ok = (x >= 0) & (x < W) & (y >= 0) & (y < H); ca = ok & ((fr @ d)[s.ti] > 0) & ~vf
                def z_(k, q): Z = np.full((len(gs), H * W), 9.); np.minimum.at(Z, (gp[k], (y * W + x)[k]), q[k]); return Z
                A, Ac, B, Bc = z_(ok, z), z_(ok, zc), z_(ca, z), z_(ca, zc)
                for ab, e in PARES:
                    ia = [de[GR[q]] for q in ab if GR[q] in de]; ib = de.get(GR[e])
                    if ib is None or not ia: continue
                    t = max(1, int((B[ib] < 8).sum())); m = (B[ib] < 8) & (A[ia].min(0) < B[ib] - .003) & (B[ib] - A[ia].min(0) < .12); R.setdefault(('+'.join(ab), e), []).append((m.sum() / t, (m & (Ac[ia].min(0) < Bc[ib] - .0005)).sum() / t))
        print(' ', cl); [print(f'    {a + " > " + b:28s} {q[:, 0].mean():5.1%} {q[:, 0].max():4.0%}  /  {q[:, 1].mean():5.1%} {q[:, 1].max():4.0%}') for (a, b), v in R.items() for q in [np.array(v)]]
def vuelo(ruta, n=14):
    G = [g for g in ('camisa', 'tabardo', 'tela', 'propio_torso')]; s = Ropa(ruta, G); print(ruta.split('/')[-1]); q = {g: np.nonzero((s.gv == GR[g]) & (np.abs(s.V[:, 0]) < .34))[0] for g in G}; q = {g: k[s.V[k, 1] < np.quantile(s.V[k, 1], .12)] for g, k in q.items() if len(k)}; L = []
    for cl, c in s.C.items():
        R = {g: [] for g in q}
        for f in cuadros(c, n): X, _ = s.mueve(c, f); y = s.mundo[s.i['pelvis'], 1] + .05; [R[g].append((X[k, 1] > y).mean()) for g, k in q.items()]
        L.append((max(max(v) for g, v in R.items() if g != 'propio_torso' or len(R) == 1), cl, R))
    for m, cl, R in sorted(L, key=lambda x: -x[0]):
        if m > .10: print(f'  {cl:18s}' + '   '.join(f'{g} {np.mean(v):.0%} peor {max(v):.0%} al final {v[-1]:.0%}' for g, v in R.items()))
def igual(antes, ahora):
    a, b = Ropa(antes, {'cabeza'}), Ropa(ahora, {'cabeza'}); mal = []; no = [h['n'] for h in a.H if h['n'].startswith(('tela_', 'pelo_'))]; fijo = [n for n in a.i if n not in no and n in b.i]; mal += [f'huesos que no están: {sorted(set(a.i) - set(b.i))}'] if set(a.i) - set(b.i) else []; peor = 0.0
    if list(a.C) != list(b.C): mal.append(f'clips: sobran {sorted(set(b.C) - set(a.C))}, faltan {sorted(set(a.C) - set(b.C))}' if set(a.C) != set(b.C) else 'clips en otro orden')
    for n in a.C:
        if n not in b.C: continue
        c, d = a.C[n], b.C[n]
        if (c['cuadros'], c['dur']) != (d['cuadros'], d['dur']): mal.append(f"{n}: {c['cuadros']} cuadros y {c['dur']} s, ahora {d['cuadros']} y {d['dur']}"); continue
        q = lambda s, e: np.stack([np.frombuffer(s.B, '<i2', s.nh * 4, e['off'] + f * (12 + s.nh * 8) + 12).reshape(s.nh, 4)[[s.i[h] for h in fijo]] for f in range(e['cuadros'])]).astype(float); x = np.abs(np.abs((q(a, c) * q(b, d)).sum(-1)) / 32767. ** 2 - 1).max(); peor = max(peor, x)
        if x > 1e-3: mal.append(f'{n}: un hueso del cuerpo cambió')
    print(ahora.split('/')[-1], f'{len(b.C)} clips, {sum(c["cuadros"] for c in b.C.values())} cuadros, {b.nh} huesos, {len(fijo)} comparados:', 'los mismos movimientos' if not mal else 'CAMBIÓ ' + ' | '.join(mal)); return mal
if __name__ == '__main__':
    q, a = sys.argv[1], sys.argv[2:]; {'lamina': lambda: lamina(a[0], a[1:]), 'lupa': lambda: lupa(a[0], a[1].split(','), int(a[2]) if len(a) > 2 else 5), 'vuelo': lambda: [vuelo(r) for r in a], 'igual': lambda: igual(a[0], a[1])}[q]()
