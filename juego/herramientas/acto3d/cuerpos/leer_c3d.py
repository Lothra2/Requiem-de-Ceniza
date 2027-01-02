"""Vuelve a abrir un .c3d, comprueba lo que promete FORMATO.md y lo retrata ya con el esqueleto puesto. Lo que no pasa por acá no está entregado.

    $PY leer_c3d.py <id|ruta>                       comprueba y saca la hoja del reposo (grande y a la medida del juego)
    $PY leer_c3d.py <id> clips [nombre,...]         una tira por clip (V=<variante> R=<rumbo> N=<cuadros> K=<ampliación>)
    $PY leer_c3d.py <id> grande [clip:segundo] sal  un retrato grande (Cycles)"""
import sys, os, json, struct, math
import numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, qmat, qmul, qrot
T_ = {'i16': '<i2', 'i8': 'i1', 'u8': 'u1', 'u16': '<u2', 'u32': '<u4'}
CLIPS_FIJOS = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2']
class Cuerpo:
    def __init__(s, ruta):
        if not os.path.exists(ruta): ruta = f'{C.RAIZ}/acto1/cuerpos/{ruta}.c3d'
        d = __import__('c3d_corto').lee(ruta); assert d[:4] == b'C3D1', 'la firma'; n = struct.unpack('<I', d[4:8])[0]; assert n % 4 == 0, 'el JSON no está rellenado a 4'; s.j = j = json.loads(d[8:8 + n]); s.b = b = d[8 + n:]; s.peso = len(d); s.ruta = ruta; N = j['vertices']; s.a = {}
        for k, a in j['atr'].items(): assert a['off'] % 4 == 0, k; s.a[k] = np.frombuffer(b, T_[a['tipo']], N * 4, a['off']).reshape(N, 4)
        p = j['atr']['position']; s.V = s.a['position'][:, :3] * np.array(p['esc']) + np.array(p['ori']); s.N = s.a['normal'][:, :3] / 127.0; s.C = s.a['color'] / 255.0; s.M = s.a['mat'] / 255.0; s.I = s.a['skinIndex'].astype(int); s.W = s.a['skinWeight'] / 255.0; s.P = s.a['parte']; s.lods = [np.frombuffer(b, T_[l['t']], l['n'], l['off']).reshape(-1, 3).astype(np.int32) for l in j['lods']]; s.largos(j); H = j['huesos']; nb = len(H)
        s.esq = cu.Esq([h['n'] for h in H], [h['p'] for h in H], [h['t'] for h in H], [h['q'] for h in H]); s.inv = np.frombuffer(b, '<f4', nb * 16, j['inv']).reshape(nb, 4, 4).transpose(0, 2, 1).astype(float); s.clips = {}
        for c in j['clips']: z = np.frombuffer(b, np.dtype([('r', '<f4', 3), ('q', '<i2', (nb, 4))]), c['cuadros'], c['off']); s.clips[c['n']] = (c, z['r'].astype(float), z['q'] / 32767.0)
    def pose(s, q=None, r=None):
        """Los puntos y las normales con el esqueleto en esa postura (sin nada, el reposo)."""
        T, Q = s.esq.mundo(None if q is None else cu.qnor(q), r); A = np.zeros((len(T), 4, 4)); A[:, :3, :3] = qmat(Q); A[:, :3, 3] = T; A[:, 3, 3] = 1; A = A @ s.inv; X = np.einsum('vkij,vk->vij', A[s.I], s.W); return np.einsum('vij,vj->vi', X[:, :3, :3], s.V) + X[:, :3, 3], C.u_(np.einsum('vij,vj->vi', X[:, :3, :3], s.N))
    def cuadro(s, clip, t): c, r, q = s.clips[clip]; x = min(max(t * c['fps'], 0), c['cuadros'] - 1); i = min(int(x), c['cuadros'] - 2); w = x - i; return s.pose(cu.qslerp(cu.qnor(q[i]), cu.qnor(q[i + 1]), np.full(len(q[i]), w)), r[i] + (r[i + 1] - r[i]) * w)
    def vale(s, lod=0, grupos=None, cortes=()):
        """Qué triángulos se ven: los grupos prendidos, sin las partes cortadas y con la tapa de cada corte."""
        p, g = s.P[:, 0].astype(int), s.P[:, 1].astype(int); T = s.lods[lod][:, 0]; k = (g[T] == 0) | np.isin(g[T], list(grupos) if grupos is not None else np.unique(g)); q = p[T]; return k & np.where(q >= 100, np.isin(q - 100, list(cortes)), ~np.isin(q, list(cortes)))
def _largos(s, j):
    """El nivel de cerca que vino corto (`base`, gente.escribe con `p.aprieta`), entero: lo suyo y lo que copia del de jugar. Lo mismo que hace cuerpo.ts."""
    for i, l in enumerate(j['lods']):
        if 'base' not in l: continue
        O, R, k = [], [], 0
        for r in l['rangos']: a = s.lods[i][r['off'] // 3:(r['off'] + r['n']) // 3] + l['base']; c = r.get('c'); a = np.concatenate([a, s.lods[0][c[0] // 3:(c[0] + c[1]) // 3]]) if c else a; O.append(a); R.append(dict(off=k, n=int(a.size), parte=r['parte'], grupo=r['grupo'])); k += int(a.size)
        s.lods[i] = np.concatenate(O); l['rangos'] = R
Cuerpo.largos = _largos
def revisa(c, fijos=True):
    adorno = bool(c.j.get('adorno')); fijos = fijos and not adorno; j, mal, nb = c.j, [], len(c.j['huesos']); N = j['vertices']; ok = lambda x, q: mal.append(q) if not x else None
    ok(c.a['skinWeight'].sum(1).min() == 255 and c.a['skinWeight'].sum(1).max() == 255, 'hay pesos que no suman 255'); ok(c.I.max() < nb, 'un punto usa un hueso que no existe'); ok(nb <= 80, f'{nb} huesos (tope 80)'); ok(N < 65536 or all(l['t'] == 'u32' or 'base' in l or t.max() < 65536 for l, t in zip(j['lods'], c.lods)), 'demasiados puntos para u16')
    for i, h in enumerate(j['huesos']): ok(h['p'] < i, f"{h['n']}: el padre va después"); ok(abs(np.linalg.norm(h['q']) - 1) < 1e-3, f"{h['n']}: giro sin normalizar")
    ok(j['huesos'][0]['n'] == 'pelvis' and j['huesos'][0]['p'] == -1, 'la raíz no es la pelvis')
    for n in cu.NUCLEO: ok(n in c.esq.i, f'falta el hueso {n}')
    T, Q = c.esq.mundo(); A = np.zeros((nb, 4, 4)); A[:, :3, :3] = qmat(Q); A[:, :3, 3] = T; A[:, 3, 3] = 1; ok(np.abs(A @ c.inv - np.eye(4)).max() < 1e-3, 'las inversas no deshacen el reposo'); V, _ = c.pose(); ok(np.abs(V - c.V).max() < 2e-3, 'el reposo no devuelve la malla')
    ln = np.linalg.norm(c.N, axis=1); ok(ln.min() > .9 and ln.max() < 1.1, f'normales fuera de medida ({ln.min():.2f} a {ln.max():.2f})'); ok(adorno or -.03 < c.V[:, 1].min() < .05, f'los pies no están en el piso ({c.V[:, 1].min():.3f})')
    for i, (l, t) in enumerate(zip(j['lods'], c.lods)):
        ok(t.max() < N, f'lod {i}: índice fuera'); p = c.P[t]; ok((p[:, 0, :2] == p[:, 1, :2]).all() and (p[:, 0, :2] == p[:, 2, :2]).all(), f'lod {i}: un triángulo a caballo de dos partes'); m = np.zeros(len(t), bool)
        for r in l.get('rangos', []): q = p[r['off'] // 3:(r['off'] + r['n']) // 3]; ok((q[:, :, 0] == r['parte']).all() and (q[:, :, 1] == r['grupo']).all(), f'lod {i}: el rango {r} miente'); m[r['off'] // 3:(r['off'] + r['n']) // 3] = True
        ok(m.all() or not l.get('rangos'), f'lod {i}: rangos incompletos')
        a = np.linalg.norm(np.cross(c.V[t[:, 1]] - c.V[t[:, 0]], c.V[t[:, 2]] - c.V[t[:, 0]]), axis=1); ok((a < 1e-9).mean() < .01, f'lod {i}: {(a < 1e-9).sum()} triángulos sin área')
    ps = set(c.P[:, 0].tolist())
    for k in range(1, 10) if not adorno else (): ok(k in ps, f'no hay parte {k}'); ok(100 + k in ps, f'falta la tapa del corte {k}')
    if fijos:
        for n in CLIPS_FIJOS: ok(n in c.clips, f'falta el clip {n}')
    for n, (k, r, q) in c.clips.items():
        ok(len(r) == k['cuadros'] and abs((k['cuadros'] - 1) / k['fps'] - k['dur']) < .02, f'{n}: los cuadros no dan la duración'); l = np.linalg.norm(q, axis=-1); ok(abs(l - 1).max() < .002, f'{n}: giros sin normalizar'); ok(((q[1:] * q[:-1]).sum(-1) > 0).all(), f'{n}: un giro cambia de signo'); ok(np.isfinite(r).all(), f'{n}: raíz rota')
        if k['bucle']: ok(np.abs(r[0] - r[-1]).max() < 1e-4 and np.minimum(np.abs(q[0] - q[-1]).max(-1), np.abs(q[0] + q[-1]).max(-1)).max() < 1e-3, f'{n}: el bucle no cierra')
        for e, t in k['ev'].items(): ok(0 <= t <= k['dur'], f'{n}: el evento {e} cae fuera')
        if n.startswith('atacar'): ok('golpe' in k['ev'], f'{n}: sin evento golpe')
        if n in ('caminar', 'correr'): ok('zancada' in k, f'{n}: sin zancada')
    if adorno and 'mecer' in c.clips: ok(abs(c.V[:, 1].max()) < .12, f'el adorno colgado no nace en el origen ({c.V[:, 1].max():.3f})')
    elif adorno:                                                                                       # los muertos tendidos: cada postura apoyada en el piso, ni flotando ni enterrada
        ar = np.array([h['n'].startswith('arma_') for h in j['huesos']])[c.I[:, 0]]
        for n in c.clips: V, _ = c.cuadro(n, 0); V = V[~(ar & (V[:, 1] < -1))]; y = np.percentile(V[:, 1], [1, 5]); ok(y[0] > -.16 and y[1] < .06, f'{n}: no está apoyado en el piso ({y[0]:.3f}, {y[1]:.3f})'); ok(np.abs(V[:, [0, 2]].mean(0)).max() < .25, f'{n}: no está centrado')
    tope = j.get('tope', 300) if adorno else 900; ok(c.peso < tope * 1024, f'pesa {c.peso / 1024:.0f} KB (tope {tope})'); return mal
def variantes(c):
    f_ = f"{C.RAIZ}/src/mundo3d/cuerpos/{c.j['id']}.json"
    return {v['n']: v['grupos'] for v in json.load(open(f_))['variantes']} if os.path.exists(f_) else {'todo': None}
def hoja_reposo(c, sal, grupos, k=5, clip='quieto', t=0.0, tam=(84, 100), pie=(40, 88), cortes=()):
    from PIL import Image
    V, N = c.cuadro(clip, t) if clip in c.clips else c.pose(); H = []
    if c.j.get('adorno'): V = V - [0, V[:, 1].min() - .05, 0]; tam, pie, k = (84, 168), (42, 156), 4
    for l in (0, 1): va = c.vale(l, grupos, cortes); T = c.lods[l]; H += [C.hoja([C.pinta(V, N, c.C, c.M, T, r, k, tam, luz=C.DIA, pie=pie, vale=va) for r in (45, 0, -45, 135, 180, -90)], 6, 1)] if l == 0 else []; H += [C.hoja([C.juega(V, N, c.C, c.M, T, r * 45 + 45, 1, tam, pie, z, va) for r in range(8)], 8, 3) for z in ((C.JUEGO, C.FUEGO) if l == 0 else (C.FUEGO,))]
    O = Image.new('RGB', (max(a.width for a in H), sum(a.height for a in H)), (8, 9, 11)); y = 0
    for a in H: O.paste(a, (0, y)); y += a.height
    O.save(sal)
def tiras(c, nombres, sal, grupos, rumbos=(45,), n=10, k=2, tam=(100, 104), pie=(50, 88), luz=None, vista='pinta', lod=0):
    """Una fila por clip y rumbo. Lo que camina se ve en el sitio."""
    L, tit = [], []; va = c.vale(lod, grupos)
    for m in nombres:
        d = c.clips[m][0]
        for r in rumbos:
            for i in range(n):
                t = d['dur'] * i / (n if d['bucle'] else n - 1); V, N = c.cuadro(m, t); L.append(C.pinta(V, N, c.C, c.M, c.lods[lod], r, k, tam, luz=luz or C.DIA, pie=pie, vale=va) if vista == 'pinta' else C.juega(V, N, c.C, c.M, c.lods[lod], r, 1, tam, pie, luz or C.FUEGO, va)); e = [x for x, y in d['ev'].items() if abs(y - t) <= d['dur'] / n / 2]; tit.append(f'{m} {t:.2f} {" ".join(e).upper()}')
    C.hoja(L, n, 1 if vista == 'pinta' else k, sal, titulos=tit)
if __name__ == '__main__':
    q = sys.argv[1]; c = Cuerpo(q); id_ = c.j['id']; D = f'{C.TMP}/{id_}'; os.makedirs(D, exist_ok=True); v = variantes(c); g = v.get(os.environ.get('V') or next(iter(v)), None); que = sys.argv[2] if len(sys.argv) > 2 else 'reposo'
    if que == 'reposo':
        mal = revisa(c); print(f"{c.ruta}: {c.peso / 1024:.0f} KB, {c.j['vertices']} puntos, {len(c.lods[0])} y {len(c.lods[1])} triángulos, {len(c.j['huesos'])} huesos, {sum(k['dur'] for k, _, _ in c.clips.values()):.1f} s de clips")
        for n, gr in v.items(): print(f'  {n}: {c.vale(0, gr).sum()} triángulos ({c.vale(1, gr).sum()} la liviana)'); hoja_reposo(c, f'{D}/leido_{n}.png', gr)
        print('MAL:\n  ' + '\n  '.join(mal) if mal else 'todo en regla')
    if que == 'clips': nn = sys.argv[3].split(',') if len(sys.argv) > 3 else list(c.clips); tiras(c, nn, sys.argv[4] if len(sys.argv) > 4 else f'{D}/clips.png', g, [float(x) for x in os.environ.get('R', '45').split(',')], int(os.environ.get('N', 10)), int(os.environ.get('K', 2)), vista=os.environ.get('VISTA', 'pinta'))
    if que == 'grande':
        import ver; m, t = (sys.argv[3].split(':') + ['0'])[:2] if len(sys.argv) > 3 else ('quieto', '0'); V, N = c.cuadro(m, float(t)); T = c.lods[0][c.vale(0, g)]; lin = lambda x: np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4); ver.foto([(C.a_bl(V), C.a_bl(N), T, np.concatenate([lin(c.C[:, :3]) * (.35 + .65 * c.C[:, 3:]), c.M[:, 3:]], 1), 0, .55)], sys.argv[4] if len(sys.argv) > 4 else f'{D}/grande.png', ojo=(1.6, -3.2, 2.2), mira=(0.05, 0, .80), tam=(900, 1100), lente=62, muestras=40)
