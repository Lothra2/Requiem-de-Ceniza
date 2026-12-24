# Reempaca el paquete del B agrupado por rumbo SIN volver a hornear ni a comprimir con pérdida (rama movimiento, 5 dic 2026).
# Cada cuadro (color y sus gemelos de relieve _n y _h) se recorta del atlas de ahora YA DECODIFICADO y se pega en el atlas nuevo, que va
# sin pérdida (exact): lo que el juego decodifica de cada cuadro sale idéntico punto por punto, también el relieve que hoy va con pérdida
# (se guarda tal cual quedó). Solo cambia dónde está cada cuadro: los de un mismo rumbo (todas las acciones) juntos, así un monstruo
# grande que camina y pega hacia un lado toca 1 o 2 atlas en vez de 6 a 16 (ver "El B en el iPhone" en CLAUDE.md, AGRUPAR_B en empacar_b.py).
# Arma el paquete en otra carpeta (SAL, por omisión mov/b_nuevo) con todo lo demás igual (versionB, recetas, pies...); los cuerpos de un
# solo atlas se dejan como estaban (enlace duro). `CAMBIAR=1` al final cambia mov/b por el nuevo de golpe (renameat2 con intercambio) y
# deja el de antes en mov/b_viejo. Uso: python3 juego/herramientas/b3d/reempacar_b.py   (HILOS=3)
import ctypes, hashlib, json, os, sys, collections, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
MOV = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov')
VIEJO = os.path.join(MOV, 'b'); SAL = os.environ.get('SAL', os.path.join(MOV, 'b_nuevo'))
ANCHO = 2048
M = json.load(open(os.path.join(VIEJO, 'manifiesto.json')))

def grupo_de(resto):
    # 'acc/dir' -> dir ; 'acc@3~' -> '@3~'
    if '/' in resto: return resto.split('/', 1)[1]
    i = resto.find('@'); return resto[i:] if i >= 0 else resto

def cuerpos():
    por = collections.defaultdict(list)  # id -> [(g, clave, i, frame)]
    for g in ('h', 'm'):
        for k, v in M[g].items():
            cid, resto = k.split('/', 1) if '/' in k else (k, '')
            for i, e in enumerate(v): por[cid].append((g, k, resto, i, e))
    return por

def empacar(cid, filas):
    atl = sorted(set(e[0] for (_, _, _, _, e) in filas if e[3] > 1))
    if len(atl) <= 1: return cid, None
    # cuadros únicos por rectángulo
    rect = {}
    for (_, _, resto, _, e) in filas:
        if e[3] <= 1: continue
        r = (e[0], e[1], e[2], e[3], e[4])
        if r not in rect: rect[r] = grupo_de(resto)
    alto = collections.defaultdict(int)
    for r, gr in rect.items(): alto[gr] = max(alto[gr], r[4])
    orden = sorted(rect, key=lambda r: (-alto[rect[r]], rect[r], -r[4], r))
    hojas, pos = [], {}
    x = y = fila = 0; hoja = []
    for r in orden:
        w, h = r[3], r[4]
        if x + w > ANCHO: x = 0; y += fila + 1; fila = 0
        if y + h > ANCHO: hojas.append((hoja, y + fila)); hoja = []; x = y = fila = 0
        pos[r] = (len(hojas), x, y); hoja.append((r, x, y)); x += w + 1; fila = max(fila, h)
    hojas.append((hoja, y + fila))
    # decodificar los atlas de ahora (color y relieves)
    dec = {}
    for a in atl:
        dec[a] = Image.open(os.path.join(VIEJO, M['atlas'][a][0])).convert('RGBA')
        for suf in ('_n', '_h'):
            if a + suf in M.get('rel', {}): dec[a + suf] = Image.open(os.path.join(VIEJO, M['rel'][a + suf][0])).convert('RGBA')
    nuevos_atlas, nuevos_rel, nombres = {}, {}, []
    for k, (hoja, alto_h) in enumerate(hojas):
        ancho = max(xx + r[3] for r, xx, yy in hoja)
        nom = f'b_{cid}_{k}'; nombres.append(nom)
        for suf in ('', '_n', '_h'):
            if suf and not all((r[0] + suf) in dec for r, _, _ in hoja): continue
            im = Image.new('RGBA', (ancho, alto_h + 1), (0, 0, 0, 0))
            for r, xx, yy in hoja: im.paste(dec[r[0] + suf].crop((r[1], r[2], r[1] + r[3], r[2] + r[4])), (xx, yy))
            tmp = os.path.join(SAL, nom + suf + '.tmp.webp')
            im.save(tmp, 'WEBP', lossless=True, method=4, exact=True)
            arch = f'{nom}{suf}.{hashlib.md5(open(tmp, "rb").read()).hexdigest()[:8]}.webp'; os.replace(tmp, os.path.join(SAL, arch))
            (nuevos_rel if suf else nuevos_atlas)[nom + suf] = [arch, im.width, im.height]
    nuevo_frame = {}
    for r, (k, xx, yy) in pos.items(): nuevo_frame[r] = (nombres[k], xx, yy)
    return cid, (atl, nuevos_atlas, nuevos_rel, nuevo_frame, nombres[0])

if __name__ == '__main__':
    if os.path.exists(SAL): shutil.rmtree(SAL)
    os.makedirs(SAL)
    por = cuerpos()
    n = int(os.environ.get('HILOS', '3'))
    with ProcessPoolExecutor(n) as ex: res = dict(ex.map(empacar, por.keys(), por.values()))
    man = json.loads(json.dumps(M))
    usados = set()
    for cid, r in res.items():
        if not r: continue
        atl, na, nr, nf, primero = r
        for a in atl:
            man['atlas'].pop(a, None); man.get('rel', {}).pop(a + '_n', None); man.get('rel', {}).pop(a + '_h', None)
        man['atlas'].update(na); man.setdefault('rel', {}).update(nr)
        for (g, k, resto, i, e) in por[cid]:
            f = man[g][k][i]
            if e[3] <= 1: f[0] = primero; continue
            nom, xx, yy = nf[(e[0], e[1], e[2], e[3], e[4])]; f[0] = nom; f[1] = xx; f[2] = yy
    # lo que no cambió: enlace duro desde el paquete de ahora (mismo archivo)
    for d in (man['atlas'], man.get('rel', {})):
        for nom, v in d.items():
            dst = os.path.join(SAL, v[0])
            if not os.path.exists(dst): os.link(os.path.join(VIEJO, v[0]), dst)
    for f in os.listdir(VIEJO):
        if not f.endswith('.webp') and f != 'manifiesto.json': shutil.copy2(os.path.join(VIEJO, f), os.path.join(SAL, f))
    tmp = os.path.join(SAL, 'manifiesto.json.tmp'); json.dump(man, open(tmp, 'w'), separators=(',', ':')); os.replace(tmp, os.path.join(SAL, 'manifiesto.json'))
    peso = lambda d: sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d))
    print('cuerpos reempacados', sum(1 for r in res.values() if r), 'atlas', len(M['atlas']), '->', len(man['atlas']), f'peso {peso(VIEJO)/1e6:.1f} -> {peso(SAL)/1e6:.1f} MB')
    if os.environ.get('CAMBIAR') == '1':
        libc = ctypes.CDLL(None, use_errno=True); AT = -100
        if libc.renameat2(AT, SAL.encode(), AT, VIEJO.encode(), 2) != 0: sys.exit('renameat2: ' + os.strerror(ctypes.get_errno()))
        os.rename(SAL, os.path.join(MOV, 'b_viejo')); print('cambiado: mov/b es el nuevo, el de antes en mov/b_viejo')
