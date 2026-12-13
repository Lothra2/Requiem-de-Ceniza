#!/usr/bin/env python3
"""Fase 0: junta las medidas (med/*.json) con las notas de mirada (t3500_notas.py) y los pesos por cuánto se ve en pantalla.
Escribe /tmp/requiem-pruebas/fase0/medidas.json y ranking.md."""
import json, glob, os, sys, statistics as st
sys.path.insert(0, os.path.dirname(__file__))
from t3500_notas import N, H
R = '/tmp/requiem-pruebas/fase0'
info = {x['id']: x for x in json.load(open(f'{R}/_mons.json'))['out']}
JEFES = {'abadesa', 'rey_sin_sombra', 'madre_cienaga', 'rey_escarcha', 'senor_demonio', 'campana_ahoga', 'aun_saar'}


def peso_mon(i):
    if i in JEFES:
        return 2, 'jefe de acto'
    a = info[i]['actos']
    if not a:
        return 1, 'sin zona'
    m = min(a)
    return (3 if m == 1 else 2 if m in (2, 3) else 1), f'acto {m}'


def clamp(x, a, b):
    return max(a, min(b, x))


def escala(x, lo, hi):
    return clamp(1 + 4 * (x - lo) / (hi - lo), 1, 5)


def nota_auto(m):
    pc = m['vistas'].get('pc', {})
    cb = [pc[p]['contraste_borde'] for p in ('claro', 'oscuro') if pc.get(p) and pc[p].get('contraste_borde') is not None]
    co = [pc[p]['colores90'] for p in ('claro', 'oscuro') if pc.get(p) and pc[p].get('colores90') is not None]
    # (el grupo de los monstruos del piso claro se tomó con el código que los dejaba en 'surgir', tendidos: solo vale el del piso oscuro)
    gr = [pc[p]['grupo'] for p in (('oscuro',) if m.get('id') in info else ('claro', 'oscuro')) if pc.get(p) and pc[p].get('grupo')]
    partes = []
    if cb:
        partes.append(escala(st.mean(cb), 0.10, 0.25))
    if co:
        partes.append(escala(st.mean(co), 8, 28))
    vis = [g['heroe_visible'] for g in gr if g.get('heroe_visible') is not None]
    sol = [1 - g['solapamiento'] for g in gr if g.get('solapamiento') is not None]
    if sol:
        partes.append(escala(st.mean(sol), 0.3, 0.8))
    elif vis:
        partes.append(escala(st.mean(vis), 0.5, 0.95))
    return round(st.mean(partes), 2) if partes else None


def gtxt(x):
    g = x['grupo_oscuro'] if x['tipo'] == 'monstruo' else (x['grupo_claro'] or x['grupo_oscuro'])
    if not g:
        return '-'
    v = g.get('heroe_visible'); so = g.get('solapamiento')
    return f"{round(v * 100) if v is not None else '-'} % / {round((1 - so) * 100) if so is not None else '-'} %"


filas = []
for f in sorted(glob.glob(f'{R}/med/*.json')):
    m = json.load(open(f)); i = m['id']
    if i.startswith('heroe') or ':' in i:
        clase = m['clase']; nota = H[clase]; peso = 5; motivo = 'héroe'; tipo = 'heroe'; nombre = f"{clase} ({'él' if m['gen'] == 'h' else 'ella'})"
    else:
        nota = N[i]; peso, motivo = peso_mon(i); tipo = 'monstruo'; nombre = i
    man = st.mean(nota[:4]); au = nota_auto(m)
    cal = round(0.7 * man + 0.3 * au, 2) if au else round(man, 2)
    pc = m['vistas'].get('pc', {}); hd = m['vistas'].get('pc1080', {})
    sel = lambda d, k: [d[p][k] for p in ('claro', 'oscuro') if d.get(p) and d[p].get(k) is not None]
    fila = dict(id=i, nombre=nombre, tipo=tipo, peso=peso, motivo=motivo,
                alto_720=round(st.mean(sel(pc, 'alto_quieto')), 0) if sel(pc, 'alto_quieto') else None,
                alto_1080_claro=hd.get('claro', {}).get('alto_quieto') if hd.get('claro') else None,
                contraste_claro=pc.get('claro', {}).get('contraste_borde'), contraste_oscuro=pc.get('oscuro', {}).get('contraste_borde'),
                luminancia_sujeto_claro=pc.get('claro', {}).get('lum_sujeto'), luminancia_piso_claro=pc.get('claro', {}).get('lum_piso'),
                luminancia_sujeto_oscuro=pc.get('oscuro', {}).get('lum_sujeto'), luminancia_piso_oscuro=pc.get('oscuro', {}).get('lum_piso'),
                colores90=round(st.mean(sel(pc, 'colores90')), 1) if sel(pc, 'colores90') else None,
                grupo_claro=None if tipo == 'monstruo' else pc.get('claro', {}).get('grupo'), grupo_oscuro=pc.get('oscuro', {}).get('grupo'),
                nota=dict(silueta=nota[0], color=nota[1], cara_manos=nota[2], arma_garras=nota[3], porque=nota[4]),
                nota_mirada=round(man, 2), nota_numeros=au, calidad=cal, prioridad=round(peso * (5 - cal), 2),
                fuera_del_juego=bool(m.get('lab')), rumbos_sin_dibujo=sel(pc, 'rumbos_sin_dibujo') and [x for x in (pc.get('claro', {}).get('rumbos_sin_dibujo') or []) + (pc.get('oscuro', {}).get('rumbos_sin_dibujo') or [])])
    filas.append(fila)
json.dump(filas, open(f'{R}/medidas.json', 'w'), indent=1, ensure_ascii=False)
orden = sorted(filas, key=lambda x: -x['prioridad'])
L = ['# Fase 0: la foto de partida del modo B', '',
     'Foto en el juego (`?modo=b`) a 720 y 1080, 8 rumbos, quieto, caminar, atacar, golpeado y morir, sobre un piso claro (a2_dunas) y uno oscuro (a1_cripta, con la oscuridad en 0,5 para que la fila se vea). '
     'Cada sujeto tiene su lámina en `laminas/`. Los números salen de comparar la toma con el sujeto contra la misma sin él.', '',
     '**Prioridad = peso x (5 - calidad)**; calidad = 0,7 x nota mirada (promedio de silueta, color, cara y manos, arma o garras, de 1 a 5) + 0,3 x nota de números. '
     'Pesos: héroe 5; monstruo del acto 1 pesa 3, de los actos 2 y 3 pesa 2, del resto 1; jefe de acto 2.', '',
     '| # | sujeto | peso | calidad | sil | col | cara | arma | alto 720 | alto 1080 | contraste borde (claro / oscuro) | colores 90 % | grupo de 8: lo que se ve del héroe / del sujeto | por qué |', '|--|--|--|--|--|--|--|--|--|--|--|--|--|--|']
for k, x in enumerate(orden, 1):
    n = x['nota']
    L.append(f"| {k} | {x['nombre']}{' (3D fuera del juego)' if x['fuera_del_juego'] else ''} | {x['peso']} | {x['calidad']} | {n['silueta']} | {n['color']} | {n['cara_manos']} | {n['arma_garras']} | {x['alto_720']:.0f} | {x['alto_1080_claro'] if x['alto_1080_claro'] is None else round(x['alto_1080_claro'])} | {x['contraste_claro']} / {x['contraste_oscuro']} | {x['colores90']} | {gtxt(x)} | {n['porque']} |")
L += ['', '## Lo que no se pudo medir y las trampas de la medida', '',
      '- **Héroes pintados fuera del juego** (los marcados): arcanista él, cazadora él, alquimista él, nigromante ella, monje ella y druida ella son el cuerpo con el género que no es el de la clase; el 3D los pinta en vivo y con la nube cargada la página moría antes de terminar. Se pintaron con el mismo camino del juego (`equipoParaB`, `cuerpoDe`, `pintarSueltoB`), a la escala del juego, y se pegaron sobre el piso del otro género. No llevan la luz del juego ni el grupo de 8.',
      '- **Monstruos a 1080 en el piso oscuro**: no quedó completo (la nube se caía); el alto a 1080 sale del piso claro. A 720 están los 68 en los dos pisos.',
      '- **Grupo de 8 de los monstruos**: el del piso claro se tomó con un código que los dejaba tendidos; vale solo el del oscuro. Se mide cuánto del héroe sigue a la vista con 8 encima y qué parte de lo que ocuparían 8 sueltos se ve (el resto lo tapan entre sí). Es un grupo quieto en pose de ataque, no una pelea real.',
      '- **Piso oscuro**: la cripta con la oscuridad en 0,5; con la de verdad (0,88) los monstruos a 5 casillas de la lámpara salían negros.',
      '- **Máscara** = lo que cambia al poner al sujeto; sombra del piso, motas y hilos del ambiente se descartan por color y apertura, pero un sujeto del color de la arena (bandido, jabalí, cangrejo, satiro, berserker en las dunas) sale con la máscara rota: el alto y los colores salen de menos y eso es parte del bajo contraste. El alto incluye lo que sobresale del cuerpo (aura, polvo del jefe final y del señor demonio).',
      '- **Templario él en el piso claro**: el gesto del reposo (la vela de armas) se coló en el quieto y el alto baja a unos 126 (en el piso oscuro y ella da 172).',
      '- **Las notas de silueta, color, cara y manos, arma o garras** las puse mirando láminas a escala de juego a 720; no hubo revisor ciego. La fluidez en un PC con tarjeta y los sonidos no se miden aquí.']
open(f'{R}/ranking.md', 'w').write('\n'.join(L) + '\n')
print(len(filas), 'sujetos'); [print(x['nombre'], x['calidad'], x['peso'], x['prioridad']) for x in orden[:25]]
