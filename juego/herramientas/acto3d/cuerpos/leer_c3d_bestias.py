"""Vuelve a abrir un cuerpo `.c3d` como lo abre el juego, comprueba todo lo que pide FORMATO.md y le saca fotos con el esqueleto ya puesto. Lo que no pasa por acá no está entregado.
    $PY leer_c3d_bestias.py <id> [comprobar|fotos|clip:<nombre>|todo] [variante]
"""
import sys, os, re, json, struct, math, numpy as np
import comun_bestias as cb, marchas as ma
FIJOS = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2']
BESTIA = ['pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cabeza', 'quijada'] + [f'cola_{i}' for i in range(1, 6)] + [f'pata_{p}_{i}' for p in ('dl', 'dr', 'tl', 'tr') for i in (1, 2, 3, 4)]
HUMANO = 'pelvis spine_01 spine_02 spine_03 neck_01 Head'.split() + [f'{n}_{l}' for l in 'lr' for n in 'clavicle upperarm lowerarm hand thigh calf foot ball'.split()]
# (los que no pelean: qué clips y qué huesos les pide el juego, y cuánto pueden ir clavados en el piso)
ESPECIAL = dict(espantapajaros=(['quieto', 'sacudon'], ['root', 'pelvis', 'cruz', 'cuello', 'cabeza', 'sombrero', 'tela_s0_2', 'tela_s3_2', 'tela_s6_1', 'cuelga_mano_l_1', 'cuelga_mano_r_1', 'cuelga_hoz_1'], .09), cuervo=(['posado', 'picotea', 'grazna', 'despega', 'volar', 'planear', 'aterriza'], ['root', 'pelvis', 'cuello_1', 'cuello_2', 'cabeza', 'quijada', 'ala_l_1', 'ala_r_1', 'timon'], .02))
# (la escenografía quieta: un hueso, un cuadro, y cuántos triángulos puede llevar cada variante de cerca y en su sombra)
QUIETA = dict(calaveras=dict(monton=(3500, 1000), dispersos=(2500, 800), estacas=(2500, 800), estaca=(900, 300), vela=(900, 300)), cruz_paramo=dict(entera=(16000, 3000)), estatua=dict(caida=(3000, 800), velada=(3000, 800)))
SIN_MUNECO = re.compile(r'^(tela|pelo|cola|cuelga|luz|index|middle|ring|pinky|thumb|dedo|garra|arma|quijada|mandibula|oreja|ojo|ball|root|raiz$)', re.I)   # (el mismo filtro de cuerpo.ts)
def leer(ruta):
    b = open(ruta, 'rb').read(); assert b[:4] == b'C3D1', 'firma'; n = struct.unpack('<I', b[4:8])[0]; assert n % 4 == 0, 'el JSON no va a múltiplo de 4'; j = json.loads(b[8:8 + n]); B = b[8 + n:]; nv = j['vertices']; A = j['atr']
    def at(k, t, c): o = A[k]['off']; assert o % 4 == 0, k; return np.frombuffer(B, t, nv * c, o).reshape(nv, c)
    p = at('position', '<i2', 4)[:, :3] * np.array(A['position']['esc']) + np.array(A['position']['ori']); N = at('normal', np.int8, 4)[:, :3] / 127.0; col = at('color', np.uint8, 4) / 255.0; mat = at('mat', np.uint8, 4) / 255.0; H = at('skinIndex', np.uint8, 4).astype(int); Wi = at('skinWeight', np.uint8, 4).astype(int); par = at('parte', np.uint8, 4).astype(int)
    T = [np.frombuffer(B, '<u2' if l['t'] == 'u16' else '<u4', l['n'], l['off']).reshape(-1, 3).astype(np.int32) for l in j['lods']]; nh = len(j['huesos']); inv = np.frombuffer(B, '<f4', nh * 16, j['inv']).reshape(nh, 4, 4)
    E = cb.Esqueleto()
    for i, h in enumerate(j['huesos']): q = h['p']; assert q < i, ('padre después del hijo', h['n']); E.n.append(h['n']); E.p.append(q); E.a.append(np.array(h['t'], float) + (E.a[q] if q >= 0 else 0)); E.fin.append(None); E.forma.append([])   # (el reposo de las bestias va sin giro)
    E.A = np.array(E.a); C = {}
    for c in j['clips']:
        f = c['cuadros']; paso = 12 + 8 * nh; D = np.frombuffer(B, np.uint8, f * paso, c['off']).reshape(f, paso); C[c['n']] = dict(c, raiz=np.frombuffer(D[:, :12].tobytes(), '<f4').reshape(f, 3).astype(float), q=np.frombuffer(D[:, 12:].tobytes(), '<i2').reshape(f, nh, 4) / 32767.0)
    P = cb.Trozo(p, N, T[0], col[:, :3], mat, H, Wi / 255.0, par[:, 0], par[:, 1], par[:, 2] / 255.0, col[:, 3], T[1]); return j, P, E, C, dict(Wi=Wi, inv=inv, T=T, bytes=len(b), N=N)
def comprobar(ident, ruta, fijos=FIJOS):
    fi = f'{cb.FICHAS}/{ident}.json'; F = json.load(open(fi)) if os.path.exists(fi) else None; prim = [0] + (F['variantes'][0]['grupos'] if F else [])      # (se mide la primera variante: lo que va siempre puede ser solo los ojos y los dientes)
    j, P, E, C, X = leer(ruta); suyo = np.isin(P.grupo.astype(int), prim) & (P.parte < 100); mal = []; ok = lambda c, t: mal.append(t) if not c else None; nv = len(P.V)
    ok((X['Wi'].sum(1) == 255).all(), 'hay puntos cuyos pesos no suman 255'); ok(P.H.max() < len(E), 'un peso apunta a un hueso que no existe'); ok(len(E) <= 80, 'más de 80 huesos'); ok(len(set(E.n)) == len(E), 'huesos repetidos')
    for i, t in enumerate(X['T']): ok(t.max() < nv, f'lod {i}: índice fuera de rango'); ok(((t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])).all(), f'lod {i}: triángulos vacíos'); r = j['lods'][i].get('rangos'); ok(r and sum(q['n'] for q in r) == t.size, f'lod {i}: los rangos no cubren todo'); [ok((P.parte[t.ravel()[q['off']:q['off'] + q['n']]][::3] == q['parte']).all(), f'lod {i}: rango con otra parte') for q in r or []]
    l = np.linalg.norm(X['N'], axis=1); ok(abs(l - 1).max() < .03, f'normales que no miden 1 (peor {abs(l - 1).max():.3f})'); ok(np.isfinite(P.V).all(), 'puntos rotos')
    M = np.tile(np.eye(4), (len(E), 1, 1)); M[:, 3, :3] = -E.A; ok(abs(X['inv'] - M).max() < 1e-4, 'las inversas no son las del reposo')
    es = ESPECIAL.get(ident); fijos = es[0] if es else fijos; faltan = [n for n in (es[1] if es else HUMANO if 'Head' in E.n else BESTIA) if n not in E.n]; ok(not faltan, f'faltan huesos {faltan}'); faltan = [c for c in fijos if c not in C]; ok(not faltan, f'faltan clips {faltan}')
    # (las dos trampas del motor, cuerpo.ts: el corrimiento del clip va al hueso sin padre y además a `pelvis` y `lomo_1`; y al morir los huesos que no son del muñeco siguen a su padre, así que un hueso con piel sin nadie de quien colgar se queda clavado)
    corre = [n for i, n in enumerate(E.n) if (E.p[i] < 0 and n != 'root') or (E.p[i] >= 0 and n in ('pelvis', 'lomo_1'))]; ok(len(corre) == 1, f'el motor le sumaría el corrimiento a {corre}'); suelto = [i for i, n in enumerate(E.n) if E.p[i] < 0 and SIN_MUNECO.search(n)]; ok(ident == 'espantapajaros' or not suelto or P.W[np.isin(P.H, suelto)].sum() < 1e-6, f'al morir la piel de {[E.n[i] for i in suelto]} se queda clavada')
    y = P.V[suyo, 1]; ok(-(es[2] if es else .02) < y.min() < .02, f'las patas no están en y = 0 ({y.min():.3f})'); ok(P.V[P.parte < 100, 2].max() > -P.V[P.parte < 100, 2].min() * .8, 'no mira a +Z')
    em = P.mat[:, 3]; luz = [float((np.linalg.norm(np.cross(P.V[t[:, 1]] - P.V[t[:, 0]], P.V[t[:, 2]] - P.V[t[:, 0]]), axis=1) * em[t].mean(1) * (em[t] > .05).any(1) * (P.parte[t[:, 0]] == 1)).sum()) for t in (P.T, P.T2)]; ok(luz[1] >= .4 * luz[0], f'la liviana se come lo que alumbra (los ojos): {luz[1]:.5f} de {luz[0]:.5f}')
    peor = 0
    for n, c in C.items():
        nq = np.linalg.norm(c['q'], axis=-1); ok(abs(nq - 1).max() < 2e-3, f'{n}: giros que no miden 1'); ok(abs((c['cuadros'] - 1) / c['fps'] - c['dur']) < 1.5e-3, f'{n}: la duración no da con los cuadros ({c["dur"]} contra {(c["cuadros"] - 1) / c["fps"]:.4f})')
        if c['bucle']: d = np.abs(np.abs((c['q'][0] * c['q'][-1]).sum(-1)) - 1).max(); ok(d < 1e-3 and abs(c['raiz'][0] - c['raiz'][-1]).max() < 1e-4, f'{n}: el bucle no cierra')
        dot = (c['q'][1:] * c['q'][:-1]).sum(-1); ok((dot > -.01).all(), f'{n}: un hueso da la vuelta larga entre dos cuadros'); a = np.degrees(2 * np.arccos(np.clip(np.abs(dot), 0, 1))) * c['fps'] / 30; k = np.unravel_index(a.argmax(), a.shape); peor = max(peor, a.max())
        [ok(0 <= v <= c['dur'] + 1e-6, f'{n}: evento {e} fuera del clip') for e, v in c['ev'].items()]
        if n.startswith('atacar'): ok('golpe' in c['ev'], f'{n}: sin evento golpe')
        if n in ('caminar', 'correr', 'galopar', 'trotar', 'acechar', 'olfatear'): ok(c.get('zancada', 0) > 0, f'{n}: sin zancada')
        hu = min(ma.hondura_piso(E, P, c, max(1, c['cuadros'] // 14), prim))
        if hu[0] < -.03: print(f'  aviso: {n} se hunde {-hu[0] * 1000:.0f} mm ({hu[1]})')
    g = {int(k): int(((P.grupo[P.T[:, 0]] == k) & (P.parte[P.T[:, 0]] < 100)).sum()) for k in np.unique(P.grupo)}; tam = {k: round(float(x), 3) for k, x in zip('xyz', P.V[suyo].max(0) - P.V[suyo].min(0))}
    print(f'{ident}: {nv} puntos, {len(P.T)} triángulos (liviana {len(P.T2)}), por grupo {g}, {len(E)} huesos, {len(C)} clips en {sum(c["dur"] for c in C.values()):.1f} s, {X["bytes"] / 1024:.0f} KB, mide {tam}'); ok(X['bytes'] < 900 * 1024, f'pesa más de 900 KB ({X["bytes"] / 1024:.0f})')
    ok(F is not None, 'sin ficha')
    if F:
        gs = set(np.unique(P.grupo).astype(int)); [ok(set(v['grupos']) <= gs, f'variante {v["n"]}: grupo que no existe') for v in F['variantes']]; [ok(all(h in E.n for h in q['huesos']), f'cadena con huesos que no existen {q["huesos"]}') for q in F['cadenas']]
        def cl(o): return [o['clip']] if isinstance(o, dict) and 'clip' in o else sum([cl(q) for q in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else [])], [])
        [ok(q in C, f'la ficha nombra un clip que no está: {q}') for q in cl(F['acciones']) + cl(F.get('marchas', [])) + [q['sale'] for q in F['acciones'].values() if isinstance(q, dict) and 'sale' in q]]
    if F: print('  se dibujan', {v['n']: int((np.isin(P.grupo[P.T[:, 0]].astype(int), [0] + v['grupos']) & (P.parte[P.T[:, 0]] < 100)).sum()) for v in F['variantes']}, 'y en la liviana', {v['n']: int((np.isin(P.grupo[P.T2[:, 0]].astype(int), [0] + v['grupos']) & (P.parte[P.T2[:, 0]] < 100)).sum()) for v in F['variantes']})
    print('  TODO BIEN' if not mal else '  MAL:\n   ' + '\n   '.join(mal)); return not mal
def quieta(ident, ruta):
    """Lo que tiene que cumplir una escultura para entrar al libro de piezas."""
    F = json.load(open(f'{cb.FICHAS}/{ident}.json')); j, P, E, C, X = leer(ruta); mal = []; ok = lambda c, t: mal.append(t) if not c else None; nv = len(P.V); ok(E.n == ['root'], f'huesos {E.n}'); ok(list(C) == ['quieto'] and abs(C['quieto']['raiz']).max() == 0, f'clips {list(C)}'); ok((X['Wi'].sum(1) == 255).all() and P.H.max() == 0, 'pesos'); ok(np.isfinite(P.V).all() and nv < 65536, 'puntos'); l = np.linalg.norm(X['N'], axis=1); ok(abs(l - 1).max() < .03, 'normales que no miden 1'); ok(F.get('id') == ident, 'la ficha no trae su id'); ok(P.mat[:, 2:].max() < 1e-6, 'deja pasar la luz o emite: el libro de piezas no lo lleva')
    for i, t in enumerate(X['T']): ok(t.max() < nv, f'lod {i}: índice fuera de rango'); ok(((t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])).all(), f'lod {i}: triángulos vacíos'); ok(sum(q['n'] for q in j['lods'][i]['rangos']) == t.size, f'lod {i}: los rangos no cubren todo'); ok((P.grupo[t] == P.grupo[t[:, :1]]).all(), f'lod {i}: un triángulo entre dos variantes')
    q = lambda T, g: T[np.isin(P.grupo[T[:, 0]].astype(int), [0] + g)]; print(f'{ident}: {nv} puntos, {len(P.T)} triángulos (liviana {len(P.T2)}), {X["bytes"] / 1024:.0f} KB'); ok(set(v['n'] for v in F['variantes']) == set(QUIETA[ident]), 'variantes')
    for v in F['variantes']:
        a, b = q(P.T, v['grupos']), q(P.T2, v['grupos']); W = P.V[np.unique(a)]; c = P.col[np.unique(a)]; ta, tb = QUIETA[ident][v['n']]; ok(len(a) <= ta, f'{v["n"]}: {len(a)} triángulos, el tope es {ta}'); ok(len(b) <= tb, f'{v["n"]}: la liviana lleva {len(b)}, el tope es {tb}'); ok(-.125 < W[:, 1].min() < -.045, f'{v["n"]}: se hunde {-W[:, 1].min():.3f} m'); g = np.cross(P.V[a[:, 1]] - P.V[a[:, 0]], P.V[a[:, 2]] - P.V[a[:, 0]]); al = (g * P.N[a].sum(1)).sum(1) < 0; fu = [f for f in F.get('fuegos', []) if f.get('variante', v['n']) == v['n']]; d = [np.linalg.norm(W - np.array(f['p']), axis=1).min() for f in fu]; ok(all(x < .02 for x in d), f'{v["n"]}: una mecha en el aire {np.round(d, 3)}'); ok(len(fu) <= 14, 'más de 14 mechas'); ok(np.percentile(c.max(1), 99) < .78, f'{v["n"]}: color demasiado claro ({np.percentile(c.max(1), 99):.2f})')
        print(f'  {v["n"]}: {len(a)} triángulos ({len(b)} la sombra), de {np.round(W.min(0), 2)} a {np.round(W.max(0), 2)} m, {len(fu)} mechas, claro {np.percentile(c.max(1), 99):.2f}, normales al revés {al.mean() * 100:.1f} %')
    ok(X['bytes'] < 900 * 1024, 'pesa más de 900 KB'); print('  TODO BIEN' if not mal else '  MAL:\n   ' + '\n   '.join(mal)); return not mal
def fotos(ident, ruta, cual='todo', variante=None, sal=None):
    j, P, E, C, X = leer(ruta); fi = f'{cb.FICHAS}/{ident}.json'; F = json.load(open(fi)) if os.path.exists(fi) else {}; V = {v['n']: v['grupos'] for v in F.get('variantes', [])}; g = V.get(variante) or (list(V.values())[0] if V else None); sal = sal or cb.TMP; al = j['alto']; ce = (0, al * .45, .06)
    if cual in ('fotos', 'todo'): cb.guardar(cb.pegar([cb.foto(P, az, el, 620, (700, 640), ce, 2, 'taller', grupos=g) for az, el in ((60, 12), (30, 30), (180, 30))], 3), f'{sal}/leida_{ident}.png')
    for n in ([cual[5:]] if cual.startswith('clip:') else list(C) if cual == 'todo' else []): c = C[n]; m = c['cuadros'] - 1; k = 10 if c['bucle'] else 12; cb.guardar(cb.pegar([cb.tira(P, E, c, [int(round(i * m / (k if c['bucle'] else k - 1))) for i in range(k)], az=60, el=20, ppm=190, tam=(250, 200), centro=ce, col=6, grupos=g)], 1), f'{sal}/leida_{ident}_{n}.png')
if __name__ == '__main__':
    i = sys.argv[1]; q = sys.argv[2] if len(sys.argv) > 2 else 'comprobar'; r = i if i.endswith('.c3d') else f'{cb.SALIDA}/{i}.c3d'; i = os.path.basename(r)[:-4]; bien = quieta(i, r) if i in QUIETA else comprobar(i, r)
    if q != 'comprobar': fotos(i, r, q, sys.argv[3] if len(sys.argv) > 3 else None)
    sys.exit(0 if bien else 1)
