#!/usr/bin/env python3
"""Resumen de una corrida de t3500 (jefes): mediana de la pelea, razón entre la clase más lenta y la más rápida (media de sus semillas),
lo que avisa del daño recibido, pociones, muertes, vida mínima y el golpe medio de cada ataque del kit.
  python3 juego/herramientas/t3562_sim_resumen.py archivo.json [otro.json ...]
"""
import json, sys, statistics as st
for ruta in sys.argv[1:]:
    R = json.load(open(ruta))
    if not R:
        print(ruta, 'vacío'); continue
    por = {}
    for r in R: por.setdefault(r['clase'], []).append(r)
    medias = {c: st.mean(x['t'] for x in v) for c, v in por.items()}
    ts = [r['t'] for r in R]
    tot = sum(sum(r['fuente'].values()) for r in R); av = sum(v for r in R for k, v in r['fuente'].items() if 'maniobra' in k)
    golpes = {}
    for r in R:
        for k, q in r['golpes'].items():
            if not k.startswith('kit '): continue
            g = golpes.setdefault(k[4:], [0, 0.0, 0.0]); g[0] += q['n']; g[1] += q['s']; g[2] = max(g[2], q['mx'])
    print(f"{ruta}: n {len(R)} gana {sum(r['gano'] for r in R)} mediana {st.median(ts):.0f}s razón {max(medias.values())/min(medias.values()):.1f} avisa {100*av/max(tot,1e-9):.0f}% pociones {sum(r['pociones'] for r in R)} muertes {sum(r['muertes'] for r in R)} vmin {min(r['vidaMin'] for r in R):.2f} fases<3 {sum(1 for r in R if r['fases']<2)}")
    print('   por clase:', ', '.join(f'{c} {m:.0f}' for c, m in sorted(medias.items(), key=lambda q: q[1])))
    if golpes: print('   golpe medio:', ', '.join(f'{k} {100*g[1]/g[0]:.0f}% (máx {100*g[2]:.0f}, {g[0]})' for k, g in sorted(golpes.items())))
