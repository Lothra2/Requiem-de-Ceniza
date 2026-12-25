#!/usr/bin/env python3
"""
(25 dic 2026) Los hitos de los mundos con su gente de verdad. La obra la pinta el motor sin los cuerpos (`muertos_extra.mts`, con HITOS= y `puerta_jarls`) y aca se le ponen encima los del modo B
(los de `hornear_muertos.cjs`), punto por punto por la altura, con las mismas herramientas de `empacar_muertos.py` (sangre, nieve, escarcha) y dos mas: volverlos marmol o sal.
  HITOS=a4_gigante,a6_abadesa,a6_campana,a7_escalera,a7_caliz npx tsx juego/herramientas/b3d/muertos_extra.mts puerta_jarls
  python3 juego/herramientas/b3d/empacar_hitos.py lamina <png> [ids]      |      hornear [ids]
Despues: disolver_discos no los toca; `t1013_cajas.mjs` y `piezas_sueltas.py`.
"""
import os, sys, json, time
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(AQUI, 'empacar_muertos.py')).read().replace('N0 = 176', 'N0 = 420').replace('for t in (0.0, 0.35, 0.7, 1.0):', 'for t in np.linspace(0, 1, 72):').split("if __name__ == '__main__':")[0]
g = {'__name__': 'muertos', '__file__': os.path.join(AQUI, 'empacar_muertos.py')}; exec(compile(src, 'empacar_muertos.py', 'exec'), g)
Hoja, X, A, N0, ALTO, S, rampa, ruido, hexa, sx, sy = (g[k] for k in ('Hoja', 'X', 'A', 'N0', 'ALTO', 'S', 'rampa', 'ruido', 'hexa', 'sx', 'sy'))
SAL = hexa(['#23282a', '#3b4245', '#596164', '#798183', '#9aa1a0', '#bcc0bc', '#dadcd4']); SAL2 = hexa(['#141b1f', '#273136', '#3e4b50', '#5a696c', '#788886', '#97a5a0', '#b5c0b8', '#d0d9cf', '#e9eee4']); MARMOL = hexa(['#2b2a2b', '#454345', '#615e5f', '#7f7b79', '#9d9893', '#bbb5ac', '#d6d0c4'])
def sitios(v): return json.load(open(X + 'hito_' + v + '.json'))['sitios']
def px(q): return (q[0] - q[1], (q[0] + q[1]) / 2, q[2])  # unidades del mundo a puntos del dibujo, y el alto
def junta(s, h, dx, dy, dz=0.0): s.pegar(h.c, h.n, h.z, N0, N0, dx, dy, dz); return s
def piedra(h, R, sem, grano=0.2, vetas=0.0, medio=0.5, dur=150):
    """El cuerpo vuelto estatua: su luz pasa a la rampa de la piedra, con grano, vetas y lo hondo mas oscuro."""
    q = h.c[..., 3] > 200; L = (h.c[..., 0] * 0.3 + h.c[..., 1] * 0.59 + h.c[..., 2] * 0.11); m = L[q].mean(); v = medio + (L - m) / dur + (ruido(sem, 3, sx, sy) - 0.5) * grano + (h.n[..., 2] / 127.5 - 1.55) * 0.22
    if vetas: v = v - np.where(np.abs(ruido(sem + 1, 19, sx, sy) - 0.5) < 0.02, vetas, 0)
    h.c[q, :3] = rampa(R, np.clip(v, 0.03, 0.97))[q]; return h
def B(dis, pose, d):
    """Un cuerpo suelto; si esa pose no se horneo mirando a ese lado, el rumbo mas cercano que haya."""
    m = g['meta'](dis); R = ['e', 'se', 's', 'so', 'o', 'no', 'n', 'ne']; i = R.index(d); d = next(q for k in range(5) for q in (R[(i + k) % 8], R[(i - k) % 8]) if f'{pose}_{q}' in m); return Hoja().cuerpo(dis, pose, d)
BASE = {}  # (al rehacer el gemelo sin llama de un hito, su obra sale de lumbre/hornear.mts en vez de la de siempre)
def obra(nom): s = Hoja(); return s.pegar(*BASE[nom]) or s if nom in BASE else s.extra(nom)
def puerta():
    s = Hoja().extra('puerta_jarls'); h = B('barbaro', 'rodillas_vencido', 's').escarcha(901, 0.5, 0.93); return junta(s, h, -4, 33)
def gigante():
    s = obra('hito_a4_gigante'); q = px(sitios('a4_gigante')[0]); h = B('barbaro', 'abajo_a', 'e').escarcha(902, 0.3, 0.92).nieve(903, 3.0, 0.4, 1.4).roja(904, 0.9, (6, 0)); return junta(s, h, q[0], q[1] + 4)
RUMBO = ['e', 'se', 's', 'so', 'o', 'no', 'n', 'ne']
def hacia(q, c=(0, 0)):
    """El rumbo del que mira desde q al centro."""
    a, b = px(q), px((*c, 0)); return RUMBO[int(round(np.arctan2((b[1] - a[1]) * 2, b[0] - a[0]) / (np.pi / 4))) % 8]
def caliz():
    """Los que pidieron de beber, vueltos marmol. Sus cuerpos: ESC=0.92 GRANO=0.25 DATOS=./estatuas_datos.cjs SAL=<dir> hornear_muertos.cjs pide_h,pide_m, copiados con su nombre."""
    s = obra('hito_a7_caliz')
    for i, q in enumerate(sitios('a7_caliz')): x, y, z = px(q); h = piedra(B(('pide_h', 'pide_m')[i % 2], ('rodillas_alza', 'rodillas_alza', 'encogido', 'rodillas_alza', 'tiende', 'rodillas_alza')[i % 6], hacia(q, CEN['a7_caliz'])), MARMOL, 910 + i, 0.08, 0.16, medio=0.55, dur=190); junta(s, h, x, y, z)
    return s
def abadesa():
    """Los que vinieron a pedirle y se volvieron sal. Sus cuerpos: ESC=0.84 GRANO=0.25 DATOS=./estatuas_datos.cjs SAL=<dir> hornear_muertos.cjs doliente,monje rodillas_ora, copiados como peregrina y peregrino."""
    s = obra('hito_a6_abadesa')
    for i, q in enumerate(sitios('a6_abadesa')): x, y, z = px(q); h = piedra(B(('peregrina', 'peregrino')[i % 2], 'rodillas_ora', hacia(q, CEN['a6_abadesa'])), SAL2, 920 + i, 0.1, medio=0.41, dur=190); junta(s, h, x, y, z)
    return s
def campana():
    s = obra('hito_a6_campana'); q = px(sitios('a6_campana')[0]); return junta(s, B('marino', 'abajo_b', 'se').agua(930, 0.9), q[0], q[1])
def escalera():
    s = obra('hito_a7_escalera'); P = [('bebido', 'abajo_a', 'no'), ('bebida', 'costado', 'no'), ('bebido', 'rodillas_vencido', 'no'), ('bebida', 'arriba_a', 'no'), ('bebido', 'sentado', 'se'), ('bebida', 'rodillas_sed', 'no')]
    for i, q in enumerate(sitios('a7_escalera')): x, y, z = px(q); junta(s, B(*P[i % 6]), x + (3 if i % 2 else -3), y, z + 1)
    return s
def crisol():
    """Los dos fundidores que no se apartaron a tiempo."""
    s = obra('hito_a5_crisol'); P = [('quemado', 'rodillas_vencido', 'e'), ('quemado', 'abajo_a', 'se')]
    for i, q in enumerate(sitios('a5_crisol')): x, y, z = px(q); junta(s, B(*P[i % 2]), x, y, z)
    return s
def coro():
    """El que vino a oir a los suyos y se quedo de rodillas delante de la campana."""
    s = obra('hito_a6_coro'); q = px(sitios('a6_coro')[0]); return junta(s, B('viejo', 'rodillas_vencido', 'no').agua(940, 0.5), q[0], q[1])
def obelisco():
    s = obra('hito_a2_obelisco'); q = px(sitios('a2_obelisco')[0]); return junta(s, B('nomada', 'sentado', 'so'), q[0], q[1])
def pozo():
    s = obra('hito_a2_pozo'); a, b, c = (px(q) for q in sitios('a2_pozo')); junta(s, B('nomada', 'sentado', 's'), a[0], a[1]); junta(s, B('nomada', 'abajo_b', 'e'), b[0], b[1]); return junta(s, Hoja().extra('camello_b'), c[0], c[1])
def campanario():
    s = obra('hito_a6_campanario'); q = px(sitios('a6_campanario')[0]); return junta(s, B('marino', 'sentado', 'so').agua(950, 0.6), q[0], q[1])
def ascuas(h, sem, k=1.0):
    """El quemado que todavia arde por dentro: un paso mas claro que el piso de la fragua y las grietas al rojo."""
    q = h.c[..., 3] > 200; h.c[q, :3] = np.clip(h.c[q, :3] * 1.5 + 12, 0, 255); n = np.abs(ruido(sem, 6, sx, sy) - 0.5); d = ruido(sem + 1, 13, sx, sy) - 0.53; m = q & (n < 0.02 * k) & (d > 0); f = np.clip(d[m] * 5.5, 0, 1)[:, None]
    h.c[m, :3] = np.array([96, 20, 8]) * (1 - f) + np.array([244, 128, 44]) * f; return h
# (25 dic) lo suelto de los monumentos (catalogo/sueltos_dia25.ts): HITOS='mon_hr_escudos|helado,mon_hr_trineo|vacio,mon_fr_cadena|tirando'
def muro():
    """Los que guardaron la puerta: tres de pie detras de sus escudos, uno de rodillas y una tendida, con la escarcha encima."""
    s = obra('hito_mon_hr_escudos'); P = [('barbaro', 'atrapado_b', 's'), ('barbara', 'atrapado_b', 'so'), ('barbaro', 'atrapado_a', 's'), ('barbaro', 'rodillas_vencido', 'so'), ('barbara', 'arriba_a', 'e')]
    for i, q in enumerate(sitios('mon_hr_escudos')): x, y, z = px(q); h = B(*P[i]).escarcha(960 + i, 0.2, 0.95); junta(s, h.nieve(970 + i, 2.6, 0.4, 1.2) if i > 2 else h, x, y, z)
    return s
def trineo():
    s = obra('hito_mon_hr_trineo'); a, b = (px(q) for q in sitios('mon_hr_trineo')); junta(s, B('viejo', 'sentado', 'se').escarcha(980, 0.2, 0.95), *a); return junta(s, B('viejo', 'abajo_a', 'e').escarcha(981, 0.18, 0.95).nieve(982, 2.2, 0.4, 1.2), *b)
def cadena():
    s = obra('hito_mon_fr_cadena'); P = [('quemado', 'rodillas_vencido', 'o'), ('quemado', 'abajo_a', 'o'), ('quemado', 'costado', 'no'), ('quemado', 'arriba_a', 'se')]
    for i, q in enumerate(sitios('mon_fr_cadena')): junta(s, ascuas(B(*P[i]), 990 + i * 3), *px(q))
    return s
CEN = {'a7_caliz': (-12, -12), 'a6_abadesa': (-18, -18)}
RECETAS = {'acto_hito|a4_puerta': puerta, 'mon_hr_escudos|helado': muro, 'mon_hr_trineo|vacio': trineo, 'mon_fr_cadena|tirando': cadena, 'acto_hito|a4_gigante': gigante, 'acto_hito|a7_caliz': caliz, 'acto_hito|a6_abadesa': abadesa, 'acto_hito|a6_campana': campana, 'acto_hito|a7_escalera': escalera, 'acto_hito|a5_crisol': crisol, 'acto_hito|a6_coro': coro, 'acto_hito|a2_obelisco': obelisco, 'acto_hito|a2_pozo': pozo, 'acto_hito|a6_campanario': campanario}

def lumbre():
    """El hito que alumbra tiene un gemelo sin llama (`lu_acto_hito`): la misma gente encima. Antes: META=9 SIN_CUERPOS=1 npx tsx juego/hornear/lumbre/hornear.mts 0/1 acto_hito; despues: lumbre/empacar.py"""
    D = '/tmp/w/lumbre/'; f = D + 'meta_' + os.environ.get('META', '9') + '.json'; M = json.load(open(f))
    for k in RECETAS:
        if k not in M or k == 'acto_hito|a4_puerta': continue
        q = M[k]['base']; b = D + 'lu_' + k.replace('|', '__'); c, n, z = (np.fromfile(b + s, np.uint8).reshape(q['h'], q['w'], 4).astype(float) for s in ('.c', '.n', '.a'))
        BASE['hito_' + k.split('|')[1]] = (c, n, z[..., 0] + z[..., 1] / 255, q['ax'], q['ay']); r = RECETAS[k]().fin(); h, w = r['c'].shape[:2]
        for t, s in (('c', '.c'), ('n', '.n'), ('h', '.a')): r[t].astype(np.uint8).tofile(b + s)
        M[k]['base'] = {'w': w, 'h': h, 'ax': int(r['ax']), 'ay': int(r['ay'])}; print('sin llama', k, w, h)
    json.dump(M, open(f, 'w'))
if __name__ == '__main__':
    if sys.argv[1] == 'lumbre': lumbre(); sys.exit()
    ids = [k for k in RECETAS if len(sys.argv) < 4 - (sys.argv[1] == 'hornear') or k.split('|')[1] in sys.argv[3 - (sys.argv[1] == 'hornear')].split(',')]; L = [(k, RECETAS[k]().fin()) for k in ids]
    if sys.argv[1] == 'lamina':
        W = sum(q['c'].shape[1] + 12 for _, q in L); H = max(q['c'].shape[0] for _, q in L); o = Image.new('RGB', (W, H), tuple(int(v) for v in os.environ.get('FONDO', '82,88,96').split(','))); x = 0
        for k, q in L: im = Image.fromarray(q['c'], 'RGBA'); o.paste(im, (x, H - im.height), im); print(k, im.size, q['ax'], q['ay']); x += im.width + 12
        o.save(sys.argv[2])
    if sys.argv[1] == 'hornear':
        f = os.path.join(A, 'manifiesto.json'); man = json.load(open(f)); sello = time.strftime('%d%H%M')
        for k, q in L:
            nom = 'o_hito_' + k.split('|')[k.startswith('acto_hito')]; h, w = q['c'].shape[:2]
            for t, suf, tabla in (('c', '', 'atlas'), ('n', '_n', 'rel'), ('h', '_h', 'rel')):
                v = man[tabla].get(nom + suf)
                if v and os.path.exists(os.path.join(A, v[0])): os.remove(os.path.join(A, v[0]))
                a = f'{nom}_{sello}{suf}.webp'; Image.fromarray(q[t], 'RGBA').save(os.path.join(A, a), 'WEBP', lossless=True, method=6); man[tabla][nom + suf] = [a, w, h]
            man['o'][k]['f'] = [[nom, 0, 0, w, h, q['ax'], q['ay']]]; print(k, w, h, os.path.getsize(os.path.join(A, man['atlas'][nom][0])) // 1024, 'KB')
        json.dump(man, open(f, 'w'), separators=(',', ':'))
