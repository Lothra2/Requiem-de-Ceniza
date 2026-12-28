"""La arcanista con su ropero (28 dic 2026): toma el `.c3d` que ya está publicado (lo escribe ../heroina.py), reparte lo suyo en los grupos del contrato (notas/acto1_3d_heroes.md) y le suma todas las prendas de `ropero.py`,
cortadas a su medida. Lo suyo no se vuelve a esculpir ni a escribir: cada punto, cada peso y cada cuadro de sus clips son los mismos; lo único que cambia de un punto suyo es a qué grupo pertenece.

    python heroe_arcanista.py [de.c3d] [salida.c3d] [--ficha]        (sin nada: vuelve a coserle la ropa a la publicada)

- `heroe_arcanista_piezas.json`: qué pieza es cada tramo de puntos, por nivel, en el orden en que las escribe heroina.py. Si se vuelve a correr heroina.py hay que rehacerla: `python heroe_arcanista.py --piezas <base.c3d> <salida.c3d>`.
- El pelo que asoma con un casco abierto (`pelo_bajo`) es el suyo, recortado con `ropero.bajo_casco`, sin la cola: por atrás se metería en la capucha.
- Las prendas traen sus cadenas: ocho para lo que cuelga de la cintura (`tela_ropa_a..h`) y tres para la capa (`tela_capa_a..c`). Son 34 huesos más, contando la luz del orbe."""
import os, sys, json, struct, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, q) for q in (AQUI, os.path.dirname(AQUI)) if q not in sys.path]
import gente as G, gente_cara as CA, gente_ropa as R, ropero as RO
from gente import C, cu, u_, qmat, qmul, qinv, qrot, qnor, sm, campo_de, dice
import heroina_base as HB, heroina_tela as HT
n3 = lambda *a: np.array(a, float); ID = 'arcanista'; TABLA = f'{AQUI}/heroe_arcanista_piezas.json'
GRUPO = dict(cabeza=0, ojos=0, pelo=1, lazo=1, vestido=3, chaqueta=3, ribete=3, grieta=3, cuello=3, capa=3, capucha=3, rayo=3, broche=3, abrigo=3, paño=3, manga=3, vendas=3, plumas=3, mano=19, cintura=3, libro=28, bolsa=28, estuche=28, cordon=28, muslo=16, bota=25, correas=25, vara=44)
ALTO, KC, KM = 1.72, 1.10, 1.18
def marco(c, kc):
    """Su cabeza está más abajo del hueso que la de los demás: el mismo marco de `gente_cara`, con los ojos y la nariz donde ella los tiene."""
    o, R_, k = c.w('Head', (0, 1.644, .015)), c.giro_w('Head'), kc * c.e; return (lambda p, s=1: o + (np.asarray(p, float) * np.array([s, 1, 1]) * k) @ R_.T), R_, k, (lambda V: (V - o) @ R_ / k)
CA.marco = marco; R.MANDA = {**R.MANDA, 'correr': 4.0, 'canalizar': 2.0}                                    # (lo que más se le ve hacer: ahí la ropa no puede atravesar nada)

class Crudo:
    """El archivo tal cual: el JSON, los bytes y cada tabla de puntos. Si ya tiene puesto el ropero, se queda con lo de ella: se le puede volver a coser la ropa encima del archivo publicado."""
    def __init__(s, ruta):
        b = open(ruta, 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; s.J = json.loads(b[8:8 + n]); s.B = b[8 + n:]; m = s.J['vertices']; A = s.J['atr']; s.A = {k: np.frombuffer(s.B, {'i16': '<i2', 'i8': 'i1', 'u8': 'u1', 'u16': '<u2', 'f32': '<f4'}[a['tipo']], m * a.get('n', 4), a['off']).reshape(m, -1).copy() for k, a in A.items()}; s.lods = [np.frombuffer(s.B, {'u16': '<u2', 'u32': '<u4'}[l.get('t', 'u16')], l['n'], l['off']).reshape(-1, 3).astype(np.int64) for l in s.J['lods']]
        if 'propio' in s.J: s.pela(**s.J.pop('propio'))
        s.m = s.J['vertices']; po = A['position']; s.V = s.A['position'][:, :3] * np.array(po.get('esc', (1, 1, 1))) + np.array(po.get('ori', (0, 0, 0))); s.N = u_(s.A['normal'][:, :3] / 127.0)
    def pela(s, vertices, huesos):
        """Le quita el ropero: sus puntos y sus huesos van siempre primero."""
        J, nh = s.J, len(s.J['huesos']); s.A = {k: v[:vertices] for k, v in s.A.items()}; s.A['parte'][:, 1] = 0; s.lods = [t[(t < vertices).all(1)] for t in s.lods]; b = bytearray()
        def pon(x): a = len(b); b.extend(x); return a
        J['inv'] = pon(s.B[J['inv']:J['inv'] + huesos * 64])
        for c in J['clips']:
            z = np.frombuffer(s.B, dtype=[('r', '<f4', 3), ('q', '<i2', (nh, 4))], count=c['cuadros'], offset=c['off']); y = np.zeros(len(z), dtype=[('r', '<f4', 3), ('q', '<i2', (huesos, 4))]); y['r'], y['q'] = z['r'], z['q'][:, :huesos]; c['off'] = pon(y.tobytes())
            for p in c.get('pistas', []): p.update({q: pon(s.B[p[q]:p[q] + c['cuadros'] * 12]) for q in 'te' if q in p})
        J['vertices'] = vertices; J['huesos'] = J['huesos'][:huesos]; J['cadenas'] = [k for k in J['cadenas'] if not k['n'].startswith(('tela_ropa', 'tela_capa'))]; s.B = bytes(b)
class Huesos(cu.Esq):
    """Su esqueleto. La falda de las prendas trae sus propias cadenas (`tela_ropa_a..h`): las suyas (`tela_falda_`) ya vienen movidas con su abrigo, que es abierto y pesado, y una túnica atada a ellas se apartaba 13 cm de como cae."""
    def cadena(s, nombre, padre, puntos): return super().cadena(nombre.replace('tela_falda', 'tela_ropa'), padre, puntos)

# ================================================================ su cuerpo de debajo de la ropa (en el lugar en que está esculpida: parada, los brazos caídos)
class Cuerpo:
    def __init__(s, b): s.b = b; b.TS = b.T0; s.t = HT.solido(b, brazos=False, piernas=False)
    def talle(s, c): c.L += [tuple(q) for q in s.t.L]; c.nc = max(c.nc, 1)
    def brazo(s, c, l): m = c.m; c.huevo(m('upperarm', (.002, .06, 0), l), n3(.046, .070, .048), c.giro_m('upperarm', l), k=.03); c.cap(m('upperarm', (0, .03, 0), l), m('upperarm', (0, 1, 0), l), .0420, .0345, k=.03); c.huevo(m('lowerarm', (0, 0, -.003), l), n3(.0355, .042, .0365), c.giro_m('lowerarm', l), k=.02); c.cap(m('lowerarm', (0, 0, 0), l), m('lowerarm', (0, 1, 0), l), .0350, .0235, k=.03); c.huevo(m('lowerarm', (.003, .26, .003), l), n3(.0385, .070, .0375), c.giro_m('lowerarm', l), k=.03)
    def pierna(s, c, l): m = c.m; c.cap(m('thigh', (.002, .03, -.012), l), m('thigh', (0, 1, .002), l), .0700, .0445, k=.05); c.huevo(m('thigh', (.006, .30, .008), l), n3(.0660, .150, .0640), c.giro_m('thigh', l), k=.04); c.huevo(m('calf', (0, 0, .008), l), n3(.0415, .048, .0440), c.giro_m('calf', l), k=.03); c.cap(m('calf', (0, 0, 0), l), m('calf', (0, 1, -.002), l), .0385, .0290, k=.04); c.huevo(m('calf', (.002, .27, -.017), l), n3(.0360, .096, .0380), c.giro_m('calf', l), k=.035)

class Ella(G.Persona):
    """Lo que el ropero le pide a una Persona, sobre un cuerpo que ya existe."""
    fina = 1.0; cinto_mas = .012                                                                        # (el corsé de su traje mide más que una cintura: el cinto que encuentre va por fuera)
    def __init__(s, crudo):
        s.id, s.kc, s.km, s.alto, s.e, s.s0 = ID, KC, KM, ALTO, ALTO / 1.83, 77000; s.D = f'{C.TMP}/{ID}_ropero'; os.makedirs(s.D, exist_ok=True); H = crudo.J['huesos']; s.base = cu.esqueleto_ual(); s.post = Huesos([h['n'] for h in H], [h['p'] for h in H], [h['t'] for h in H], [h['q'] for h in H]); s.esq = Huesos(s.post.n, s.post.p, s.post.t.copy(), s.post.q.copy()); s.c = C.Carne(s.post, s.base, s.e); s.Tp, s.Qp = s.post.mundo(); s.L, s.manos, s.panos, s.cuelgan, s.rasgos = [], {}, {}, {}, {}
    def pesa_mano(s, V, l):
        """Un guante lleva los pesos de la mano que tiene adentro."""
        from scipy.spatial import cKDTree
        P, W = s.piel[l]; d, j = cKDTree(P).query(V, k=5); w = 1 / (d + .003) ** 2; w /= w.sum(1, keepdims=True); return np.pad(np.einsum('pk,pkb->pb', w, W[j]), ((0, 0), (0, s.nb - W.shape[1])))

def tramos(crudo, tabla):
    """{nivel: [(pieza, desde, hasta)]}: qué puntos son de cada pieza."""
    O, o = {}, 0
    for k in ('0', '1', '2'):
        O[int(k)] = []
        for n, m in tabla[k]: O[int(k)].append((n, o, o + m)); o += m
    assert o == crudo.m, ('la tabla de piezas no es de este archivo', o, crudo.m); return O
def ella(crudo, tr):
    """Arma a la persona: su cuerpo, sus manos y su pelo, como los necesita el ropero."""
    p = Ella(crudo); b = HB.Base.__new__(HB.Base); b.n, b.p, b.i = p.post.n, p.post.p, p.post.i; b.T0, b.Q0 = p.Tp, p.Qp; q = Cuerpo(b); cu_ = dict(talle=q.talle, brazo=q.brazo, pierna=q.pierna); nb = len(p.post.n); I, W = crudo.A['skinIndex'].astype(int), crudo.A['skinWeight'] / 255.0; X = np.zeros((crudo.m, nb)); [np.add.at(X, (np.arange(crudo.m), I[:, k]), W[:, k]) for k in range(4)]; p.piel = {}
    de = lambda n, nv: next((a, b_) for m, a, b_ in tr[nv] if m == n)
    for l in 'lr': a, z = de(f'mano_{l}', 2); p.piel[l] = (crudo.V[a:z], X[a:z])
    import heroina_piezas as HP
    b.TS, b.QS = p.Tp, p.Qp; Q0 = p.base.mundo()[1]; b.RS = np.stack([qmat(qmul(p.Qp[i], qinv(Q0[p.base.i[n]]))) if n in p.base.i else np.eye(3) for n, i in p.post.i.items()])
    for l in 'lr': _, _, _, _, _, D, Pu = HP.mano(b, l, .0034); p.manos[l] = [np.array(x) for x in D] + [np.array(Pu)]
    a, z = de('pelo', 0); h, Rk, k, loc = CA.marco(p.c, p.kc); Vp = crudo.V[a:z]; qp = loc(Vp); alto = Vp[qp[:, 1] > -.030]; p.pelo_alto = alto
    def cabeza(c):
        """Su pelo de la frente para arriba, como bolitas gordas: lo que la corona y la correa de la máscara tienen que rodear."""
        P = alto[::max(1, len(alto) // 260)]; [c.huevo(x, .0085, k=.012) for x in P]
    cu_['cabeza'] = cabeza; return p, cu_
def movidos(crudo, p):
    """Sus clips, como los pide gente_ropa.mueve: los mismos cuadros, con lugar para los huesos nuevos."""
    nh = len(p.post.n); O = []
    for c in crudo.J['clips']:
        z = np.frombuffer(crudo.B, dtype=[('r', '<f4', 3), ('q', '<i2', (nh, 4))], count=c['cuadros'], offset=c['off']); q = qnor(z['q'].astype(float) / 32767); q = np.concatenate([q, np.broadcast_to(p.esq.q[None, nh:], (len(q), len(p.esq.n) - nh, 4))], 1); O.append(dict(n=c['n'], q=q, r=z['r'].astype(float), fps=float(c.get('fps') or (c['cuadros'] - 1) / c['dur']), dur=float(c['dur']), bucle=bool(c.get('bucle')), **({'zancada': c['zancada']} if c.get('zancada') else {}), crudo=z, de=c))
    return O

# ================================================================ el archivo: lo suyo tal cual y, detrás, lo nuevo
def escribe(crudo, tr, p, K, ruta):
    gr = np.zeros(crudo.m, int); A = {k: v.copy() for k, v in crudo.A.items()}
    for nv, L in tr.items():
        for n, a, b in L: gr[a:b] = GRUPO[n.split('_')[0]]
    A['parte'][:, 1] = gr; A['position'] = crudo.V.astype('<f4')                                        # (los cascos y la capa no caben en la caja de sus enteros: va en decimales, los mismos que el juego saca al leerla)
    S = {k: [v] for k, v in A.items()}; T_ = [[t] for t in crudo.lods]; P_ = [[A['parte'][t[:, 0], 0].astype(int) * 1000 + gr[t[:, 0]]] for t in crudo.lods]; o = crudo.m; tela = np.array([n.startswith(('tela_', 'pelo_')) for n in p.esq.n]); u8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype('u1')
    def copia(us, grupo): nonlocal o; [S[k].append(A[k][us]) for k in S]; S['parte'][-1] = S['parte'][-1].copy(); S['parte'][-1][:, 1] = grupo; a = o; o += len(us); return a
    # ---- sus manos, otra vez, para las prendas que las dejan desnudas; y el pelo que asoma
    _, _, _, loc = CA.marco(p.c, p.kc)
    for nv, t in enumerate(crudo.lods):
        for n, a, b in tr[nv]:
            g = 20 if n.startswith('mano_') else 2 if n == 'pelo' else None
            if g is None: continue
            q = t[(t[:, 0] >= a) & (t[:, 0] < b)]
            if g == 2: v = loc(crudo.V); W = crudo.A['skinIndex'][:, 0]; cola = np.isin(W, [p.post.i[f'pelo_cola_{i}'] for i in (1, 2, 3, 4)]); ok = (RO.bajo_casco(v) > 0) & ~cola & (v[:, 2] > -.110); q = q[ok[q].all(1)]
            if not len(q): continue
            us, inv = np.unique(q, return_inverse=True); d = copia(us, g); T_[nv].append(inv.reshape(-1, 3) + d); P_[nv].append(np.full(len(q), int(A['parte'][q[0, 0], 0]) * 1000 + g))
    # ---- las prendas
    for m in p.L:
        v, N, t, pa, Kc, M, ao, I, W, r = m.j; I = np.asarray(I, int); z = m.zj; t1, p1 = (t, pa) if m.liviana >= 1 else C.liviana_de(v, t, pa, max(4, int(len(t) * m.liviana)))
        for k in np.unique(pa):
            x0, x1 = t[pa == k] if m.nivel != 1 else t[:0], t1[p1 == k] if m.nivel != 0 else t[:0]; us = np.unique(np.concatenate([x0.ravel(), x1.ravel()])); g = np.full(len(v), -1); g[us] = np.arange(len(us)) + o; n = len(us); S['position'].append(v[us].astype('<f4')); no = np.zeros((n, 4), 'i1'); no[:, :3] = np.round(u_(N[us]) * 127); S['normal'].append(no); S['color'].append(u8(np.concatenate([Kc[us], np.asarray(ao)[us, None]], 1))); S['mat'].append(u8(M[us])); w = np.round(W[us] / W[us].sum(1, keepdims=True) * 255).astype(int); w[np.arange(n), w.argmax(1)] += 255 - w.sum(1); S['skinIndex'].append(np.where(w > 0, I[us], 0).astype('u1')); S['skinWeight'].append(w.astype('u1')); S['parte'].append(np.stack([np.full(n, k // 1000), np.full(n, k % 1000), 255 - np.round((W[us] * tela[I[us]]).sum(1) * 200), z[us]], 1).astype('u1')); o += n
            for nv, x in ((0, x0), (1, x1), (2, x0)):
                if len(x): T_[nv].append(g[x]); P_[nv].append(np.full(len(x), int(k)))
    F = {k: np.concatenate(v) for k, v in S.items()}; n = len(F['position']); ti = ('<u4', 'u32') if n >= 65536 else ('<u2', 'u16'); b = bytearray(); at = {}
    def pon(x):
        while len(b) % 4: b.append(0)
        a = len(b); b.extend(x); return a
    for k in ('position', 'normal', 'color', 'mat', 'skinIndex', 'skinWeight', 'parte'): at[k] = {**crudo.J['atr'][k], 'off': pon(F[k].tobytes())} if k != 'position' else dict(tipo='f32', n=3, off=pon(F[k].tobytes()))
    lods = []
    for T, P in zip(T_, P_):
        T, P = np.concatenate(T), np.concatenate(P); k = np.argsort(P, kind='stable'); T, P = T[k], P[k]; off = pon(T.astype(ti[0]).tobytes()); r = []
        for z in np.unique(P): i = np.nonzero(P == z)[0]; r.append(dict(off=int(i[0] * 3), n=int(len(i) * 3), parte=int(z // 1000), grupo=int(z % 1000)))
        lods.append(dict(off=off, n=int(T.size), t=ti[1], rangos=r))
    TT, QQ = p.esq.mundo(); Rm = qmat(QQ); nh, n0 = len(p.esq.n), len(p.post.n); inv = np.zeros((nh, 4, 4)); inv[:, :3, :3] = Rm.transpose(0, 2, 1); inv[:, :3, 3] = -np.einsum('bji,bj->bi', Rm, TT); inv[:, 3, 3] = 1; iv = inv.transpose(0, 2, 1).astype('<f4').tobytes(); viejo = crudo.B[crudo.J['inv']:crudo.J['inv'] + n0 * 64]; oi = pon(viejo + iv[n0 * 64:]); clips = []
    for c in K:
        d = c['de']; z = np.zeros(d['cuadros'], dtype=[('r', '<f4', 3), ('q', '<i2', (nh, 4))]); z['r'] = c['crudo']['r']; z['q'][:, :n0] = c['crudo']['q']; z['q'][:, n0:] = np.round(cu.qseguido(qnor(c['q'][:, n0:])) * 32767); k = {q: v for q, v in d.items() if q not in ('off', 'pistas')}; k['off'] = pon(z.tobytes())
        if d.get('pistas'): k['pistas'] = [{**{q: v for q, v in x.items() if q not in 'te'}, **{q: pon(crudo.B[x[q]:x[q] + d['cuadros'] * 12]) for q in 'te' if q in x}} for x in d['pistas']]
        clips.append(k)
    cad = [dict(n=f'tela_{n}_{a}', huesos=[f'tela_{n}_{a}_{k}' for k in (1, 2, 3)], padre=pa, rigidez=60, radio=.024, choca=[], punta=.24, fija=True) for n, L_, pa in (('ropa', 'abcdefgh', 'pelvis'), ('capa', 'abc', 'spine_03')) for a in L_]
    J = {**{k: v for k, v in crudo.J.items() if k not in ('vertices', 'atr', 'lods', 'huesos', 'inv', 'clips')}, 'vertices': n, 'atr': at, 'lods': lods, 'huesos': crudo.J['huesos'] + [dict(n=a, p=int(q), t=[round(float(x), 6) for x in t], q=[round(float(x), 7) for x in k]) for a, q, t, k in zip(p.esq.n[n0:], p.esq.p[n0:], p.esq.t[n0:], qnor(p.esq.q[n0:]))], 'inv': oi, 'clips': clips, 'propio': dict(vertices=crudo.m, huesos=n0)}; J['cadenas'] = J['cadenas'] + cad; j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4)
    while len(b) % 4: b.append(0)
    os.makedirs(os.path.dirname(os.path.abspath(ruta)), exist_ok=True); open(ruta, 'wb').write(b'C3D1' + struct.pack('<I', len(j)) + j + bytes(b)); dice(f'{ruta}: {n} puntos ({crudo.m} suyos), triángulos {[l["n"] // 3 for l in lods]}, {nh} huesos, {(len(j) + len(b) + 8) / 1024:.0f} KB'); return J
def ficha(ruta, J, p):
    import re
    r = f'{C.RAIZ}/src/mundo3d/cuerpos/{ID}.json'; F = json.load(open(r)); F.update(nota='La escriben herramientas/acto3d/exportar_heroe.cjs (esqueleto y clips), heroina.py (la malla y la tela) y cuerpos/heroe_arcanista.py (los grupos y el ropero): no tocar a mano.', bytes=os.path.getsize(ruta), triangulos=[l['n'] // 3 for l in J['lods']], cadenas=J['cadenas'], ropa=RO.ropa_de(p, ['pelo', 'pelo_bajo', 'propio_torso', 'propio_piernas', 'propio_manos', 'piel_manos', 'propio_pies', 'propio_cinto', 'arma'])); F.setdefault('luces', {})['luz_orbe'] = dict(color=[1.3, .8, 3.2], alcance=4.5, grupo=47)
    s = re.sub(r'\[\s+([^\[\]{}]+?)\s+\]', lambda m: '[' + re.sub(r'\s+', ' ', m[1]) + ']', json.dumps(F, ensure_ascii=False, indent=1)); assert json.loads(s) == F; open(r, 'w').write(s + '\n'); print(r, F['triangulos'], flush=True)
def igual(antes, ahora):
    """Lo suyo, punto por punto: con todos sus grupos prendidos es el mismo archivo de antes. Da la lista de lo que cambió (vacía si está bien)."""
    a, b = Crudo(antes), Crudo(ahora); mal = [k for k in a.A if k not in ('parte', 'position') and not np.array_equal(a.A[k], b.A[k][:a.m])]; mal += [] if np.array_equal(a.V.astype('<f4'), b.V[:a.m].astype('<f4')) else ['position']; mal += [] if np.array_equal(a.A['parte'][:, [0, 2, 3]], b.A['parte'][:a.m][:, [0, 2, 3]]) else ['parte']; clave = lambda T: np.unique(T[:, 0] * 10 ** 12 + T[:, 1] * 10 ** 6 + T[:, 2]); n0 = len(a.J['huesos'])
    for i, (x, y) in enumerate(zip(a.lods, b.lods)): mal += [] if np.array_equal(clave(x), clave(y[(y < a.m).all(1)])) else [f'triángulos del nivel {i}']
    mal += [] if b.J['huesos'][:n0] == a.J['huesos'] else ['huesos']; na = len(b.J['huesos'])
    for c, d in zip(a.J['clips'], b.J['clips']):
        x = np.frombuffer(a.B, dtype=[('r', '<f4', 3), ('q', '<i2', (n0, 4))], count=c['cuadros'], offset=c['off']); y = np.frombuffer(b.B, dtype=[('r', '<f4', 3), ('q', '<i2', (na, 4))], count=d['cuadros'], offset=d['off']); mal += [] if c['n'] == d['n'] and np.array_equal(x['r'], y['r']) and np.array_equal(x['q'], y['q'][:, :n0]) else [f"clip {c['n']}"]
        for u, v in zip(c.get('pistas', []), d.get('pistas', [])): mal += [] if all(a.B[u[q]:u[q] + c['cuadros'] * 12] == b.B[v[q]:v[q] + c['cuadros'] * 12] for q in 'te' if q in u) else [f"pista de {c['n']}"]
    return mal
def arma(base, solo=None): c = Crudo(base); tr = tramos(c, json.load(open(TABLA))); p, q = ella(c, tr); RO.viste(p, q, solo); return c, tr, p, q
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if '--piezas' in sys.argv:
        import heroina as HE; h, O, J = HE.todo(a[0], a[1]); json.dump({str(k): [[m.nombre, int(len(np.unique(m.j[2])))] for m in O[k]] for k in sorted(O)}, open(TABLA, 'w')); sys.exit()
    pub = f'{C.RAIZ}/acto1/cuerpos/{ID}.c3d'; de, sal = a[0] if a else pub, a[1] if len(a) > 1 else pub; c, tr, p, _ = arma(de); K = R.mueve(p, movidos(c, p)); J = escribe(c, tr, p, K, sal + '.nuevo'); mal = igual(de, sal + '.nuevo')
    if not mal: os.replace(sal + '.nuevo', sal)                                                        # (lo publicado se cambia de una sola vez, y solo si lo suyo quedó igual)
    dice('lo suyo, punto por punto:', 'IGUAL' if not mal else ('CAMBIÓ', mal))
    if '--ficha' in sys.argv: ficha(sal, J, p)
