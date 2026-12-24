# Pies sin deslizar: la tabla del banco (t2910_pies.cjs). Por cuerpo y acción: cuánto se mueve en la pantalla (puntos a 720
# de alto) cada pie mientras sigue apoyado, el peor y el 95 %, y cuánto se corrige el cuerpo al aterrizar un pie.
# Uso: python3 juego/herramientas/t2910_tabla.py <log.json> [otro_log.json ...]   (con dos: antes y después lado a lado)
import json, sys, math
from collections import defaultdict
S = 720 / 540
def medir(ruta):
    d = json.load(open(ruta)); res = defaultdict(lambda: {'runs': [], 'pasos': [], 'cuadros': 0})
    for bloque in d['casos']:
        casos = bloque['casos']; por = defaultdict(list)
        for r in bloque['log']: por[r['caso']].append(r)
        for ci, L in por.items():
            c = casos[ci]; clave = (c.get('clase') or c['cu'], c['acc'])
            R = res[clave]; runs = {}; prev = None
            for r in L:
                R['cuadros'] += 1
                if prev is not None and (abs(r['ex'] - prev['ex']) > 1 or abs(r['ey'] - prev['ey']) > 1 or r['n'] != prev['n'] or r['acc'] != prev['acc']):
                    for v in runs.values(): R['runs'].append(v[2])
                    runs = {}; prev = None
                ux, uy = math.cos(r['a']), math.sin(r['a']); k = r['esc'] / 16
                pos = {}
                for (i, f, l) in r['apo']:
                    wx = r['x'] + (f * ux - l * uy) * k; wy = r['y'] + (f * uy + l * ux) * k
                    pos[i] = ((wx - wy) * 16 * S, (wx + wy) * 8 * S)
                nuevos = {}
                gira = prev is not None and abs(r['a'] - prev['a']) > 1e-3
                if gira: R['giros'] = R.get('giros', 0) + 1
                for i, p in pos.items():
                    if prev is not None and i in prevpos and gira:
                        # (al girar de rumbo el cuerpo pivota sobre el pie clavado o, si se iría lejos, sobre sí mismo: se cuenta aparte)
                        q = prevpos[i]; R.setdefault('giro', []).append(math.hypot(p[0] - q[0], p[1] - q[1]))
                        if i in runs: R['runs'].append(runs[i][2])
                        nuevos[i] = [p, p, 0.0]
                    elif prev is not None and i in prevpos:
                        st = runs.get(i)
                        if st is None: st = [prevpos[i], prevpos[i], 0.0]
                        q = prevpos[i]; R['pasos'].append(math.hypot(p[0] - q[0], p[1] - q[1]))
                        st[2] = max(st[2], math.hypot(p[0] - st[0][0], p[1] - st[0][1]))
                        nuevos[i] = st
                    elif i in runs: nuevos[i] = runs[i]
                for i, v in runs.items():
                    if i not in nuevos: R['runs'].append(v[2])
                runs = nuevos; prev = r; prevpos = pos
            for v in runs.values(): R['runs'].append(v[2])
    out = {}
    for k, R in res.items():
        rs = sorted(R['runs']) or [0]
        g = sorted(R.get('giro', [])) or [0]
        out[k] = {'max': rs[-1], 'p95': rs[int(0.95 * (len(rs) - 1))], 'med': rs[len(rs) // 2], 'n': len(rs), 'cuadros': R['cuadros'], 'giro': g[-1], 'ngiro': len(R.get('giro', []))}
    return out
tabs = [medir(r) for r in sys.argv[1:]]
claves = sorted(set().union(*[t.keys() for t in tabs]))
print('%-22s %-8s ' % ('cuerpo', 'acción') + '  '.join('máx    p95   (apoyos) giro' for _ in tabs))
peor = [0] * len(tabs)
for k in claves:
    fila = '%-22s %-8s ' % k
    for i, t in enumerate(tabs):
        v = t.get(k)
        if v: fila += '%5.1f %5.1f (%3d) %4.1f    ' % (v['max'], v['p95'], v['n'], v['giro']); peor[i] = max(peor[i], v['max'])
        else: fila += '   -     -                '
    print(fila)
print('peor:', ['%.2f' % x for x in peor])
json.dump({' '.join(k): v for k, v in tabs[-1].items()}, open(sys.argv[-1].replace('.json', '_tabla.json'), 'w'), indent=1)
