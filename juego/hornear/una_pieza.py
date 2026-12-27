#!/usr/bin/env python3
"""
(27 dic 2026) Lleva a la capa del B (`mov/extra`) unas pocas piezas del mapa recien horneadas, sin tocar nada de lo demas. `despues.sh` rehace la capa entera (cajas, siluetas, discos, sombras, 5.800 piezas) y
sirve cuando cambio mucho; esto es para una pieza PLANA o una que no cambio de huella ni de alto: copia sus hojas con su relieve, pone su renglon en `mov/extra/manifiesto.json` y la recorta en su archivo
chico (`mov/extra/pz`, las mismas cuentas de piezas_sueltas.py: `pz.json` queda igual al que saldria corriendo todo).
Uso: RELIEVE=1 GRUPOS=o SOLO=<id> npx tsx juego/hornear/hornear.mts && python3 juego/hornear/atlas_webp.py && python3 juego/hornear/una_pieza.py <id> [<id>...]
"""
import json, os, sys, shutil, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import piezas_sueltas as P
ids = sys.argv[1:]
if not ids: raise SystemExit(__doc__)
claves = [k for k in P.O if k.split('|')[0] in ids]
if {k.split('|')[0] for k in claves} != set(ids): raise SystemExit('no estan en el manifiesto: ' + ', '.join(set(ids) - {k.split('|')[0] for k in claves}))
# 1. la capa: el renglon de cada variante, sus hojas y los relieves de esas hojas
f = P.EXTRA + 'manifiesto.json'; X = json.load(open(f)); hojas = sorted({e[0] for k in claves for e in P.O[k]['f'] + (P.O[k].get('caras') or [])}); copiados = []
for k in claves: X['o'][k] = P.O[k]
for a in hojas:
    for tabla, n in (('atlas', a), ('rel', a + '_n'), ('rel', a + '_h')):
        v = P.M.get(tabla, {}).get(n)
        if not v or v[0][0] == '#' or not os.path.exists(P.PUB + v[0]): continue
        X[tabla][n] = v; shutil.copy2(P.PUB + v[0], P.EXTRA + v[0]); copiados.append(v[0])
json.dump(X, open(f, 'w'), separators=(',', ':'))
# 2. su archivo chico: se sacan los grupos viejos de esas piezas y entran los nuevos, ordenados por nombre como los deja piezas_sueltas.py
L = json.load(open(P.SALE + 'pz.json')); de = collections.defaultdict(list)
for a, l in L['a'].items():
    for i in range(0, len(l), 5): de[l[i + 2]].append((a, l[i], l[i + 1], l[i + 3], l[i + 4]))
es = lambda n: n.rsplit('.', 1)[0].rsplit('_', 1)[0] in ids
viejos = [n for n in L['f'] if es(n)]; t = [(n, de[g]) for g, n in enumerate(L['f']) if not es(n)]; nuevos = []
for g in P.grupos():
    if g[0] in ids: n, rs, _ = P.uno(g); t.append((n, rs)); nuevos.append(n)
t.sort(key=lambda r: r[0]); A = collections.defaultdict(list)
for g, (_, rs) in enumerate(t):
    for a, x, y, x2, y2 in rs: A[a] += [x, y, g, x2, y2]
json.dump({'f': [r[0] for r in t], 'a': dict(sorted(A.items()))}, open(P.SALE + 'pz.json', 'w'), separators=(',', ':'))
for n in viejos:
    if n not in nuevos and os.path.exists(P.SALE + n + '.webp'): os.remove(P.SALE + n + '.webp')
print(len(claves), 'variantes; hojas', copiados, '; sueltos', nuevos, '(antes', viejos, ')')
