# t3200_heroe_tapado.py: ¿alguna pieza tapa al héroe sin estar delante de él? (7 dic 2026, Rick en el iPhone: la arcanista
# debajo del disco de tierra de la carpa redonda del pueblo grande).
#
# Sin navegador, con las máscaras y el alto horneado de los atlas. Para cada zona (las vuelca t3200_zonas.mjs) y cada celda que
# se pisa a 3 o menos de una pieza, pone al héroe (su cuadro quieto mirando al sur, el del B y el de siempre) y emula el orden de
# escena.ts: la pieza entera con su número, las franjas de los muros y, con lo de ahora, las tiras por diagonal y lo plano aparte
# (orden_piezas.ts); y el número del héroe con la corrección de profHeroe. Un punto del cuerpo queda MAL TAPADO si lo cubre un
# punto de una pieza que se pinta después y cuya superficie está detrás del héroe: con el alto de ese punto (canal rojo del _h)
# se sabe en qué celda de la diagonal de vista cae (x + y = (y_pantalla + alto * KZ) / 8). Margen: 0,75 de celda.
# Un caso es una celda con 3 puntos o más mal tapados. También cuenta lo contrario (el héroe encima de algo que está delante).
#
# Uso: python3 juego/herramientas/t3200_heroe_tapado.py <zonas.json> <antes|ahora> [b|actual] [FOTOS=n]
import json, os, sys, base64, math, re
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(R, 'public/assets/')
man = json.load(open(A + 'manifiesto.json'))
manB = json.load(open(os.path.join(R, 'public_prueba/mov/b/manifiesto.json')))
SUELO = json.load(open(os.path.join(R, 'src/mundo/suelo_sprite.json')))
CAPAS = {} if os.environ.get('SIN_CAPAS') else json.load(open(os.path.join(R, 'src/mundo/capas_sprite.json')))
zonas = json.load(open(sys.argv[1]))
MODO = sys.argv[2]
HEROE = sys.argv[3] if len(sys.argv) > 3 else 'b'
NFOTOS = int(os.environ.get('FOTOS', '0'))
KZ = math.sqrt(1.5)
jround = lambda v: math.floor(v + 0.5)  # (como Math.round de JS: el round de Python redondea .5 al par)
B64 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
FUEGOS = set(zonas['fuegos'])
MECE = re.compile(r'^(arb_(roble|sauce|pino_alto|pino_bajo|abeto|cipres|palmera|arbol_selva|arbol_seco|arbusto|helecho|pasto_alto|flores|juncos)|[a-z0-9]+_estandarte|des2?_(palmera|arbusto)|des_toldo|nie2?_pino|sel2?_(arbol|palmera|helecho|planta|planta_hojas)|par_(juncos_orilla|pasto)|dec_planta|cem_flores_secas|cel_arbol_oro)$')
MECE_MAS = re.compile(r'telar|liana|alga|helecho|pasto|hierba|junco|flor|cardo|planta|zarza|brote|trapo|vela_raida|cortina|mortaja|estandarte|bandera')
ES_FUEGO = re.compile(r'fogata|hoguera|brasero|pira|antorcha|fuego|caldero|hogar')
CUELGA = re.compile(r'^(abi_cadena\|colgante|cri_telarana\|colgante|cat2_raices\|colgantes(_der)?)$')
TECHO = re.compile(r'toldo|pabellon|carpa|tienda|lona|dosel|porche|puesto|mercado')

cache = {}
def atlas(n, base=A, m=man):
    k = base + n
    if k not in cache:
        f = (m['atlas'].get(n) or m['rel'].get(n))
        cache[k] = np.asarray(Image.open(base + f[0]).convert('RGBA')) if f else None
    return cache[k]
def cuadro(m, key, base):
    fr = m[key][0]; a, x, y, w, h, ax, ay = fr[:7]
    im = atlas(a, base, man if base == A else manB)
    return im[y:y + h, x:x + w], ax, ay
# el héroe: el más alto del B (la arcanista) o el templario de siempre
if HEROE == 'b':
    hq, hax, hay = cuadro(manB['h'], 'arcanista/quieto/s', os.path.join(R, 'public_prueba/mov/b/'))
    hq = hq if hq is not None else None
else:
    hq, hax, hay = cuadro(man['h'], 'templario/quieto/s', A)
HM = hq[:, :, 3] > 40
HH, HW = HM.shape

def meta(id, v):
    return man['o'].get(id + '|' + v)
pzc = {}
def pieza(id, v):
    k = id + '|' + v
    if k in pzc: return pzc[k]
    m = meta(id, v)
    if not m or not m.get('f'): pzc[k] = None; return None
    fr = m['f'][0]; a, x, y, w, h, ax, ay = fr[:7]
    im = atlas(a); hi = atlas(a + '_h')
    rgba = im[y:y + h, x:x + w]
    alto = (hi[y:y + h, x:x + w, 0].astype(np.float32) + hi[y:y + h, x:x + w, 1] / 255.0) if hi is not None else None
    cols = None
    s = SUELO.get(k)
    if s: cols = [B64.index(s[2 * i]) * 64 + B64.index(s[2 * i + 1]) - 1 for i in range(len(s) // 2)]
    pzc[k] = dict(m=m, a=rgba[:, :, 3] > 40, alto=alto, w=w, h=h, ax=ax, ay=ay, cols=cols, luz=bool(m.get('luz')), plano=bool(m.get('plano')))
    return pzc[k]

def franjas(o, P, prof):
    hw, hh = o['hw'], o['hh']; L, C = max(hw, hh), min(hw, hh)
    if L < 3 or C * 2 > L: return None
    enX = hw > hh; a0 = jround(o['cx'] - (hw - 1) / 2) if enX else jround(o['cy'] - (hh - 1) / 2); out = []
    for k in range(L):
        c = P['ax'] + (a0 + k - o['cx']) * 16 if enX else P['ax'] + (o['cy'] - a0 - k) * 16
        izq = k == 0 if enX else k == L - 1; der = k == L - 1 if enX else k == 0
        a = 0 if izq else max(0, jround(c - 8)); b = P['w'] if der else min(P['w'], jround(c + 8))
        if b <= a: continue
        out.append((a, b, (a0 + k + o['cy'] + (1 + hh) / 2 if enX else o['cx'] + a0 + k + (hw + 1) / 2) - 1 - 0.1, P['h']))
    return out if len(out) > 1 else None

def partes(o, P):
    hw, hh = o['hw'], o['hh']
    cap = CAPAS.get(o['id'] + '|' + o['v']); banda = cap[0] % 1000 if cap else 8; sw = (cap[0] // 1000 if cap else 0) or 4; crudas = []
    if hw * hh < 2 and not cap: return None
    jr = lambda v: math.floor(v + 0.5)
    x0 = jr(o['cx'] - (hw - 1) / 2); y0 = jr(o['cy'] - (hh - 1) / 2); x1 = x0 + hw - 1; y1 = y0 + hh - 1
    dc = o['cx'] - o['cy']; dmin = x0 - y1; dmax = x1 - y0
    def frente(d):
        if d < dmin or d > dmax: return -1e9
        x = min(x1, y1 + d); return x + (x - d)
    tiras, suelo = [], []
    K = math.ceil(P['w'] / 16) + 1; tir = []
    for d in range(dmin - 1 - K, dmax + 2 + K):
        c = P['ax'] + (d - dc) * 16
        a = max(0, jr(c - 8)); b = min(P['w'], jr(c + 8))
        if b <= a: continue
        tir.append([d, a, b])
    if tir: tir[0][1] = 0; tir[-1][2] = P['w']
    for d, a, b in tir:
        p = max(frente(d - 1), frente(d), frente(d + 1))
        if p < -1e8: p = frente(dmin if d < dmin else dmax)
        L = P['h'] - 1
        if P['cols'] is not None:
            L = -1
            for k in range(a // 8, (b - 1) // 8 + 1):
                if k < len(P['cols']): L = max(L, P['cols'][k])
        y1r = L + 1
        crudas.append((a, b, p, y1r))
    for i, (a, b, p, y1r) in enumerate(crudas):
        tr = cap[1 + i] if cap and len(cap) - 1 == len(crudas) else None
        if y1r > 0 and tr:
            subs = tr.split('/')
            for si, u in enumerate(subs):
                sa = a if len(subs) == 1 else a + si * sw; sb = b if len(subs) == 1 or si == len(subs) - 1 else min(b, a + (si + 1) * sw)
                if sb <= sa: continue
                if not u: tiras.append((sa, sb, p - 0.1, y1r, 0)); continue
                runs = []
                for k in range(0, len(u) - 3, 4):
                    y = (B64.index(u[k]) * 64 + B64.index(u[k + 1])) * banda
                    pp = None if u[k + 2:k + 4] == '__' else (B64.index(u[k + 2]) * 64 + B64.index(u[k + 3]) - 2048) / 4
                    runs.append((y, pp))
                for k, (y, pp) in enumerate(runs):
                    ya = 0 if k == 0 else y; yb = min(y1r, runs[k + 1][0] if k + 1 < len(runs) else y1r)
                    if yb <= ya: continue
                    tiras.append((sa, sb, p - 0.1 if pp is None else min(p - 0.1, o['cx'] + o['cy'] + pp), yb, ya))
        elif y1r > 0: tiras.append((a, b, p - 0.1, y1r, 0))
        if y1r < P['h']: suelo.append((a, b, y1r))
    return tiras, suelo

def pisable(z, o):
    if TECHO.search(o['id']): return False
    if o['hw'] * o['hh'] < 12: return False
    x0 = jround(o['cx'] - (o['hw'] - 1) / 2); y0 = jround(o['cy'] - (o['hh'] - 1) / 2)
    tot = lib = 0
    for y in range(y0, y0 + o['hh']):
        for x in range(x0, x0 + o['hw']):
            tot += 1
            if 0 <= x < z['W'] and 0 <= y < z['H'] and z['bloq'][y * z['W'] + x] == 0: lib += 1
    return tot > 0 and lib / tot > 0.33

def orden(z, o, P):
    """Las partes de una pieza: lista de (a, b, y0, y1, prof) en puntos del cuadro."""
    id, v = o['id'], o['v']; idv = id + '|' + v
    if P['plano'] or id in ('par_arroyo', 'inf2_rio_lava'): return [(0, P['w'], 0, P['h'], -1e6)], False
    pis = pisable(z, o)
    prof = o['cx'] + o['cy'] - (o['hw'] + o['hh']) / 2 + 1 if pis else o['cx'] + o['cy'] + (o['hw'] + o['hh']) / 2 - 1
    mece = bool(MECE.search(id) or MECE_MAS.search(idv)); arde = bool(idv in FUEGOS or (P['luz'] and ES_FUEGO.search(id)))
    no = bool(pis or CUELGA.search(idv))
    if MODO == 'antes' and pis: no = True
    if MODO == 'antes' and (o['ancla'] or mece or arde): no = True
    fr = None if (no or o['ancla'] or mece or arde or (MODO == 'ahora' and min(o['hw'], o['hh']) >= 2)) else franjas(o, P, prof)
    if fr:
        if MODO == 'antes' or P['cols'] is None: return [(a, b, 0, h, p) for a, b, p, h in fr], False
        out = []
        for a, b, p, h in fr:
            L = max([P['cols'][k] for k in range(a // 8, (b - 1) // 8 + 1) if k < len(P['cols'])] or [-1]); y1 = L + 1
            if y1 > 0: out.append((a, b, 0, y1, p))
            if y1 < P['h']: out.append((a, b, y1, P['h'], -1e6))
        return out, False
    if MODO == 'ahora' and not no:
        pp = partes(o, P)
        if pp:
            t, s = pp
            return [(a, b, y0, y1, p) for a, b, p, y1, y0 in t] + [(a, b, y0, P['h'], -1e6) for a, b, y0 in s], True
    return [(0, P['w'], 0, P['h'], prof)], False

def prof_heroe(z, objs, ex, ey, entiras):
    base = ex + ey; lo, hi = -1e18, 1e18
    for o in objs:
        if abs(o['cx'] - ex) > o['hw'] / 2 + 4 or abs(o['cy'] - ey) > o['hh'] / 2 + 4: continue
        P = o['P']
        if P is None or P['plano'] or o['id'] in ('par_arroyo', 'inf2_rio_lava'): continue
        if MODO == 'ahora' and id(o) in entiras: continue
        x0 = jround(o['cx'] - (o['hw'] - 1) / 2); y0 = jround(o['cy'] - (o['hh'] - 1) / 2); x1 = x0 + o['hw']; y1 = y0 + o['hh']
        delante = ex >= x1 or ey >= y1; detras = ex < x0 or ey < y0
        if delante == detras: continue
        px = (o['cx'] - o['cy']) * 16; py = (o['cx'] + o['cy'] + 1) * 8
        c = (px - P['ax'], py - P['ay'], px - P['ax'] + P['w'], py - P['ay'] + P['h'])
        hx = (ex - ey) * 16; hy = (ex + ey) * 8
        if P['ay'] < 30 or min(c[2], hx + 12) - max(c[0], hx - 12) <= 2 or min(c[3], hy) - max(c[1], hy - 56) <= 4: continue
        pr = o['cx'] + o['cy'] - (o['hw'] + o['hh']) / 2 + 1 if o['pis'] else o['cx'] + o['cy'] + (o['hw'] + o['hh']) / 2 - 1
        if delante: lo = max(lo, pr + 0.02)
        elif not o['pis'] or MODO == 'antes': hi = min(hi, pr - 0.02)
    p = base
    if lo > p: p = min(lo, base + 4.5)
    if hi < p: p = max(hi, base - 3)
    return p

total_casos = total_pos = 0; peores = []; PUNTOS = {}
SOLO = [s for s in os.environ.get('SOLO', '').split(',') if s]
for zid, z in zonas['zonas'].items():
    if SOLO and zid not in SOLO: continue
    z['bloq'] = np.frombuffer(base64.b64decode(z['bloq']), dtype=np.uint8)
    W, H = z['W'], z['H']
    objs = []
    for id_, v, cx, cy, hw, hh, bl, an in z['objetos']:
        o = dict(id=id_, v=v, cx=cx, cy=cy, hw=hw, hh=hh, bl=bl, ancla=an)
        o['P'] = pieza(id_, v)
        if o['P'] is None: continue
        o['pis'] = pisable(z, o)
        o['partes'], o['tiras'] = orden(z, o, o['P'])
        objs.append(o)
    entiras = set(id(o) for o in objs if o['tiras'])
    # rejilla de pantalla para encontrar rápido lo que se cruza con el héroe
    G = 64; grid = {}
    for o in objs:
        P = o['P']; px = (o['cx'] - o['cy']) * 16; py = (o['cx'] + o['cy'] + 1) * 8
        o['r'] = (px - P['ax'], py - P['ay'], px - P['ax'] + P['w'], py - P['ay'] + P['h'])
        for gx in range(int(o['r'][0] // G), int(o['r'][2] // G) + 1):
            for gy in range(int(o['r'][1] // G), int(o['r'][3] // G) + 1): grid.setdefault((gx, gy), []).append(o)
    # las celdas que se pisan a 3 o menos de una pieza con algo alto
    cerca = np.zeros(W * H, bool)
    for o in objs:
        if o['P']['plano'] or o['P']['h'] < 20: continue
        x0 = jround(o['cx'] - (o['hw'] - 1) / 2); y0 = jround(o['cy'] - (o['hh'] - 1) / 2)
        for y in range(max(0, y0 - 3), min(H, y0 + o['hh'] + 3)):
            cerca[y * W + max(0, x0 - 3): y * W + min(W, x0 + o['hw'] + 3)] = True
    pos = [i for i in np.nonzero(cerca)[0] if z['bloq'][i] in (0, 3)]
    casos = 0; encima = 0
    for i in pos:
        cx, cy = i % W, i // W; ex, ey = cx + 0.5, cy + 0.5
        hp = prof_heroe(z, objs, ex, ey, entiras) if MODO == 'antes' or True else ex + ey
        hx = (ex - ey) * 16; hy = (ex + ey) * 8
        rx0, ry0 = hx - hax, hy - hay
        cand = set()
        for gx in range(int(rx0 // G), int((rx0 + HW) // G) + 1):
            for gy in range(int(ry0 // G), int((ry0 + HH) // G) + 1):
                for o in grid.get((gx, gy), []): cand.add(id(o))
        mal = 0; ok_enc = 0; quien = None
        # (lo que se ve: un punto mal tapado no cuenta si encima, después, lo tapa de verdad una pieza que está delante del héroe.
        #  `legit` guarda por punto del héroe el número más alto de lo que lo tapa con razón; `SIN_VISTO=1` cuenta todo como antes)
        legit = np.full((HH, HW), -1e18); malos = []; puntos = []
        for o in objs:
            if id(o) not in cand: continue
            r = o['r']
            if r[2] <= rx0 or r[0] >= rx0 + HW or r[3] <= ry0 or r[1] >= ry0 + HH: continue
            P = o['P']
            # ¿la pieza está de verdad entre el héroe y la cámara? Solo entonces puede taparlo: su huella tiene que llegar a la
            # fila Y a la columna del héroe (alguna celda con x >= la del héroe y y >= la suya). Si está al lado o detrás y
            # aun así le pinta encima, ese es el error que vio Rick.
            fx0 = jround(o['cx'] - (o['hw'] - 1) / 2); fy0 = jround(o['cy'] - (o['hh'] - 1) / 2)
            delante = fx0 + o['hw'] - 1 >= int(ex) and fy0 + o['hh'] - 1 >= int(ey)
            for a, b, ya, yb, pr in o['partes']:
                if pr <= hp: continue  # se pinta antes que el héroe
                # el rectángulo de la parte en pantalla contra el del héroe
                X0 = max(r[0] + a, rx0); X1 = min(r[0] + b, rx0 + HW); Y0 = max(r[1] + ya, ry0); Y1 = min(r[1] + yb, ry0 + HH)
                if X1 <= X0 or Y1 <= Y0: continue
                ox0, oy0 = int(X0 - r[0]), int(Y0 - r[1]); w, h = int(X1 - X0), int(Y1 - Y0)
                hx0, hy0 = int(X0 - rx0), int(Y0 - ry0)
                tapa = P['a'][oy0:oy0 + h, ox0:ox0 + w] & HM[hy0:hy0 + h, hx0:hx0 + w]
                if not tapa.any(): continue
                if delante:
                    sub = legit[hy0:hy0 + h, hx0:hx0 + w]; sub[tapa] = np.maximum(sub[tapa], pr); continue
                if P['alto'] is None: continue
                al = P['alto'][oy0:oy0 + h, ox0:ox0 + w]
                filas = (np.arange(h)[:, None] + Y0)
                prof_pt = (filas + al * KZ) / 8.0
                malo = tapa & (prof_pt < ex + ey - 0.75)
                if malo.any(): malos.append((hy0, hx0, malo, pr, o['id'] + '|' + o['v'] + ('|A' if o['ancla'] else '') + ('|P' if o['pis'] else '') + ('|T' if o['tiras'] else '')))
        for hy0, hx0, malo, pr, nom in malos:
            h, w = malo.shape
            visto = malo if os.environ.get('SIN_VISTO') else malo & (legit[hy0:hy0 + h, hx0:hx0 + w] <= pr)
            n = int(visto.sum())
            if n: mal += n; quien = nom; ys, xs = np.nonzero(visto); puntos.extend(zip((xs + hx0 - hax).tolist(), (ys + hy0 - hay).tolist()))
        total_pos += 1
        if mal >= 3:
            casos += 1; peores.append((mal, zid, cx, cy, quien)); PUNTOS[f'{zid}|{cx}|{cy}'] = puntos
    total_casos += casos
    print(f'{zid:14s} posiciones {len(pos):6d} casos {casos:5d}', flush=True)
peores.sort(reverse=True)
print('TOTAL', MODO, HEROE, 'posiciones', total_pos, 'casos', total_casos)
for p in peores[:12]: print('  ', p)
json.dump([[int(a), b, int(c), int(d), e] for a, b, c, d, e in peores], open(f'/tmp/requiem-pruebas/pueblo/v3_t3200_{MODO}_{HEROE}.json', 'w'))
# (los puntos mal tapados de cada caso, respecto del pie del héroe: t3205_visto.cjs mira en el juego si de verdad se ven tapados)
json.dump(PUNTOS, open(f'/tmp/requiem-pruebas/pueblo/v3_t3200_{MODO}_{HEROE}_puntos.json', 'w'))
