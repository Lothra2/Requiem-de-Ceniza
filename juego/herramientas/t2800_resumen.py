# Resumen de t2800_coherencia: por zona y modo, la mediana de cada medida de los cuerpos contra lo de alrededor.
# Uso: python3 juego/herramientas/t2800_resumen.py <etiqueta> [modos: actual,b] [otra_etiqueta:modo ...]
#   luz - fondo, luz / fondo, canto (salto de luz en el borde), borde / luz (lo oscuro del contorno), sat - fsat, calidez (r-b) - fondo
import json, sys, os, statistics as st
D = '/tmp/requiem-pruebas/coherencia'
cols = sys.argv[2].split(',') if len(sys.argv) > 2 else ['actual', 'b']
fuentes = [(c, f'{D}/{sys.argv[1]}/{c}/datos.json') if ':' not in c else (c, f'{D}/{c.split(":")[0]}/{c.split(":")[1]}/datos.json') for c in cols]
datos = {c: json.load(open(f)) for c, f in fuentes if os.path.exists(f)}
med = lambda xs: st.median(xs) if xs else float('nan')
M = [('dL', lambda c: c['luz'] - c['fondo']), ('L/F', lambda c: c['luz'] / max(1, c['fondo'])), ('canto', lambda c: c['canto']), ('borde/L', lambda c: c['borde'] / max(1, c['luz'])), ('dSat', lambda c: c['sat'] - c['fsat']), ('dCal', lambda c: c['rb'] - c['frb'])]
zonas = []
for d in datos.values():
    for z in d:
        if z not in zonas: zonas.append(z)
print(f"{'zona':18} " + ' '.join(f"{n:>17}" for n, _ in M))
print(f"{'':18} " + ' '.join(f"{'  '.join(c[:6] for c in datos):>17}" for _ in M))
tot = {c: {n: [] for n, _ in M} for c in datos}
for z in zonas:
    fila = []
    for n, f in M:
        vs = []
        for c, d in datos.items():
            cs = d.get(z, {}).get('med', [])
            v = med([f(x) for x in cs]); vs.append(v); tot[c][n] += [f(x) for x in cs]
        fila.append(' '.join(f"{v:6.2f}" if abs(v) < 10 else f"{v:6.1f}" for v in vs))
    print(f"{z:18} " + ' '.join(f"{x:>17}" for x in fila))
print(f"{'TODAS':18} " + ' '.join(f"{' '.join(f'{med(tot[c][n]):6.2f}' for c in datos):>17}" for n, _ in M))
