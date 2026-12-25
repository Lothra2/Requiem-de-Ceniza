# t3202_capas_sprite.py: lo de atrás dentro de cada tira (7 dic 2026). Las tiras por diagonal (orden_piezas.ts) ordenan cada pieza
# con la celda de más adelante de su huella en esa diagonal; pero lo que el dibujo echa fuera de la huella (el halo y las losas de la
# Escalera, el ala de una carpa, la copa de un árbol) o lo que queda bien atrás dentro de la misma columna de pantalla va mucho más
# atrás que esa celda, y tapaba al que estaba entre medio. Con el alto horneado (canal rojo del _h) cada punto sabe en qué diagonal
# de vista cae: x + y = (y_pantalla + alto * KZ) / 8. Aquí, para cada tira (la misma cuenta que partesPieza, con la pieza en una celda
# entera) y cada banda de 8 filas de lo alto, la más adelante de sus puntos; si una banda queda más de media celda detrás del número
# de la tira, va con el suyo. Solo se escriben las piezas donde eso pasa.
# Escribe juego/src/mundo/capas_sprite.json: { "id|v": [banda, null | "rrpp rrpp...", ...] } un texto por tira cruda (la misma
# cantidad y orden que el bucle de partesPieza, de dmin - 1 a dmax + 1): por tramo, la banda donde empieza (dos letras en base 64)
# y su número relativo a cx + cy, por 4 y más 2048 (dos letras; '__' es el número de la tira).
# Uso: python3 juego/herramientas/t3202_capas_sprite.py   (después de t3201_suelo_sprite.py)
import json, os, math
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(R, 'public/assets/')
man = json.load(open(A + 'manifiesto.json'))
SUELO = json.load(open(os.path.join(R, 'src/mundo/suelo_sprite.json')))
B64 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
KZ = math.sqrt(1.5); BANDA = int(os.environ.get('BANDA', '8')); UMBRAL = float(os.environ.get('UMBRAL', '0.75')); FINAS_TODAS = bool(os.environ.get('FINAS_TODAS'))
# (las piezas con superficies oblicuas a la tira dentro de una misma banda de 8 filas, que t3200 encontró: bandas de 2 filas)
FINAS = {'mon_escalera_medio': 1, 'mon_sol_disco': (1, 2), 'mon_fr_yunque': 1, 'acto_hito': 1, 'arb_arbol_jaula': 1, 'mon_sol_coloso': 1, 'mon_sol_medio': 1, 'mon_hrim_medio': 1, 'mon_hrim_der': 1, 'mon_fragua_medio': 1, 'mon_fragua_der': 1, 'bor_risco|desierto_alta_b': 1}
jsr = lambda v: math.floor(v + 0.5)
cache = {}
def img(n, rel):
    if n not in cache:
        f = (man['rel'] if rel else man['atlas']).get(n)
        cache[n] = np.asarray(Image.open(A + f[0]).convert('RGBA')) if f else None
    return cache[n]
out = {}; n_tiras = 0; finas = {}
def cuadros():  # (25 dic 2026: y cada cara con los suyos, `id|v~n`)
    for k, m in man['o'].items():
        if m.get('plano') or not m.get('f'): continue
        yield k, m, m['f'][0]
        for i, c in enumerate(m.get('caras') or []):
            if i % (m.get('cn') or 1) == 0: yield f'{k}~{i}', m, c
for k, m, fr in cuadros():
    hu = m.get('hu') or [1, 1]; hw, hh = hu[0], hu[1]
    a, x, y, w, h, ax, ay = fr[:7]
    H = img(a + '_h', True); C = img(a, False)
    if H is None or C is None: continue
    al = C[y:y + h, x:x + w, 3] > 40
    alto = H[y:y + h, x:x + w, 0].astype(np.float32) + H[y:y + h, x:x + w, 1] / 255.0
    rel = 1 + (np.arange(h, dtype=np.float32)[:, None] - ay + alto * KZ) / 8
    rel = np.where(al, rel, -1e9)
    s = SUELO.get(k); cols = [B64.index(s[2 * i]) * 64 + B64.index(s[2 * i + 1]) - 1 for i in range(len(s) // 2)] if s else None
    cx = cy = 0
    x0 = jsr(cx - (hw - 1) / 2); y0 = jsr(cy - (hh - 1) / 2); x1 = x0 + hw - 1; y1c = y0 + hh - 1
    dc = cx - cy; dmin = x0 - y1c; dmax = x1 - y0
    def frente(d):
        if d < dmin or d > dmax: return -1e18
        xx = min(x1, y1c + d); return xx + (xx - d)
    K = math.ceil(w / 16) + 1; tir = []
    for d in range(dmin - 1 - K, dmax + 2 + K):
        c = ax + (d - dc) * 16
        aa = max(0, jsr(c - 8)); bb = min(w, jsr(c + 8))
        if bb <= aa: continue
        tir.append([d, aa, bb])
    if tir: tir[0][1] = 0; tir[-1][2] = w
    def armar(banda, sub=False):
        """Las tiras con bandas de `banda` filas. Devuelve (lista, alguna, mezcla): mezcla es lo más que una banda tiene detrás de su número."""
        lista = []; alguna = False; mezcla = 0.0
        for d, aa, bb in tir:
            tp = max(frente(d - 1), frente(d), frente(d + 1))
            if tp < -1e17: tp = frente(dmin if d < dmin else dmax)
            tp -= 0.1
            L = h - 1
            if cols is not None:
                L = -1
                for kk in range(aa // 8, (bb - 1) // 8 + 1):
                    if kk < len(cols): L = max(L, cols[kk])
            ylim = L + 1
            # (en las piezas finas, además, la tira se parte en columnas de 4 puntos: una losa oblicua junta lo de adelante y lo de
            #  atrás en la misma fila de 16 puntos; cada columna lleva sus tramos y se separan con '/')
            subs = [(aa, bb)] if not sub else [(x, min(bb, x + sub)) for x in range(aa, bb, sub)]
            textos = []; cambia_t = False
            for sa, sb in subs:
                runs = []; cambia = False
                for r0 in range(0, ylim, banda):
                    blk = rel[r0:min(ylim, r0 + banda), sa:sb]
                    mx = float(blk.max()) if ylim > r0 and blk.size else -1e9
                    if mx < -1e8: continue  # vacía: sigue con la de arriba
                    p = min(tp, mx - 0.1)
                    pq = math.floor(p * 4) / 4 if p < tp - UMBRAL else None  # (None: el número de la tira)
                    mn = float(blk[blk > -1e8].min())
                    mezcla = max(mezcla, (tp if pq is None else pq) - mn)
                    if pq is not None: cambia = True
                    if not runs or runs[-1][1] != pq: runs.append([r0, pq])
                cambia_t = cambia_t or cambia
                textos.append(''.join(B64[(r // banda) // 64] + B64[(r // banda) % 64] + ('__' if p is None else B64[(int(round(p * 4)) + 2048) // 64] + B64[(int(round(p * 4)) + 2048) % 64]) for r, p in runs) if cambia else '')
            if cambia_t:
                alguna = True
                lista.append('/'.join(textos))
            else: lista.append(None)
        return lista, alguna, mezcla
    fina = FINAS.get(k, FINAS.get(k.split('|')[0])) if not FINAS_TODAS else 1
    banda, sw = (fina if isinstance(fina, tuple) else (fina, 4)) if fina else (BANDA, 0)
    lista, alguna, mezcla = armar(banda, sw)
    if banda < BANDA: finas[banda] = finas.get(banda, 0) + 1
    n_tiras += sum(1 for t in lista if t)
    if alguna: out[k] = [banda + 1000 * sw] + lista  # (el primero: filas por banda, y mil veces el ancho de las columnas)
f = os.path.join(R, 'src/mundo/capas_sprite.json')
json.dump(out, open(f, 'w'), separators=(',', ':'))
print('piezas', len(out), 'tiras', n_tiras, 'bandas finas', finas, 'bytes', os.path.getsize(f))
