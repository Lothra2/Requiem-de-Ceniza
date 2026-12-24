#!/usr/bin/env python3
"""Tabla de t3100_tapado_b por clase: piezas montadas (antes con __poderesEncima, ahora), la medida visual de la pieza (media y peor),
la luz que la aclara (peor) y lo que cuesta por cuadro (`ms`: lo de bajo_lo_alto más lo que la luz tapada cuesta de más).
Uso: python3 t3102_tabla.py <escenario> <etiqueta>   (los json de /tmp/requiem-pruebas/tapado_b/<clase>_<escenario>_<etiqueta>.json)"""
import sys, json, glob, statistics as st
B = '/tmp/requiem-pruebas/tapado_b'
esc, et = sys.argv[1], sys.argv[2]
print(f'| clase | poderes | montadas antes | montadas ahora | (nada) antes/ahora | medida media antes/ahora | peor antes/ahora | luz peor antes/ahora | ms mediana / peor |')
print('|---|---|---|---|---|---|---|---|---|')
for f in sorted(glob.glob(f'{B}/*_{esc}_{et}.json')):
    d = json.load(open(f)); r = [x for x in d['res'] if x['id'] != '(nada)']; n0 = next((x for x in d['res'] if x['id'] == '(nada)'), {})
    g = lambda k: [x[k] for x in r if x.get(k) is not None]
    ms = g('ms')
    def peor(k):
        v = g(k); return max(v) if v else '-'
    def media(k):
        v = g(k); return round(st.mean(v), 1) if v else '-'
    pa = max(r, key=lambda x: x.get('antes', 0)) if g('antes') else None
    pn = max(r, key=lambda x: x.get('ahora', 0))
    print(f"| {d['clase']} | {len(r)} | {sum(g('na'))} | {sum(g('nn'))} | {n0.get('antes', '-')} / {n0.get('ahora', '-')} | {media('antes')} / {media('ahora')} | "
          f"{(str(pa['antes']) + ' ' + pa['id']) if pa else '-'} / {pn['ahora']} {pn['id']} | {peor('la')} / {peor('ln')} | "
          f"{round(st.median(ms), 2) if ms else '-'} / {max(ms) if ms else '-'} |")
