#!/usr/bin/env python3
# (PODER_B, 4 dic 2026) Junta las recetas de atacar y lanzar de los héroes horneadas con PODER_B (hornear_b.cjs con CUADROS_B=<carpeta>
# y ACCS=atacar,lanzar) en juego/public_prueba/mov/b/poses_poder.json. El juego las pone encima de las del manifiesto del B
# (motor/assets.ts) sin tocar el empaque: el héroe con su equipo se pinta en vivo con ellas y el de salida se repinta solo esas dos
# acciones (render/poses_b.ts). Uso: python3 poses_poder.py [carpeta] [clases]
import json, os, sys
C = sys.argv[1] if len(sys.argv) > 1 else '/tmp/requiem-pruebas/poderes_b/cuadros_b'
CLASES = (sys.argv[2] if len(sys.argv) > 2 else 'templario,berserker,arcanista,cazadora,nigromante,monje,druida,alquimista').split(',')
SAL = os.path.join(os.path.dirname(__file__), '..', '..', 'public_prueba', 'mov', 'b', 'poses_poder.json')
out = json.load(open(SAL)) if os.path.exists(SAL) else {'v': 1, 'recetas': {}}
for c in CLASES:
    f = os.path.join(C, c, 'meta.json')
    if not os.path.exists(f): continue
    rc = json.load(open(f)).get('recetas', {})
    for acc in ('atacar', 'lanzar'):
        if acc in rc: out['recetas'].setdefault(c, {})[acc] = rc[acc]
out['v'] = out.get('v', 1) + 1
json.dump(out, open(SAL, 'w'), separators=(',', ':'))
print('poses', {c: list(v.keys()) for c, v in out['recetas'].items()}, 'v', out['v'])
