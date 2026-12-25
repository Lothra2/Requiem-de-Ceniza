# Cambia UNA acción de unos cuerpos dentro del paquete del B que ya está (juego/public_prueba/mov/b), sin tener los cuadros sueltos de lo demás: lo que no cambia se recorta de sus atlas (el color va sin pérdida: queda
# igual punto por punto) y se vuelve a acomodar junto con los cuadros nuevos (los de hornear_b.cjs con ACCS=<acción>), agrupado por rumbo como empacar_uno.py. Cambia en el manifiesto sus claves, `zb` y `pies` de esa acción.
# Uso: CUADROS_B=/tmp/w/firmeB python3 juego/herramientas/b3d/cambiar_accion.py correr <id> [<id>...]     (24 dic 2026, la carrera con el pie clavado)   PRUEBA=1 no toca nada y dice cuánto pesaría
import hashlib, json, os, sys, time
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alto_sano import guarda_alto  # (el alto siempre sin pérdida)
Image.MAX_IMAGE_PIXELS = None
AQUI = os.path.dirname(os.path.abspath(__file__)); CUADROS = os.environ['CUADROS_B']; SAL = os.environ.get('SAL_B') or os.path.join(AQUI, '../../public_prueba/mov/b'); ANCHO = 2048; REL_Q = int(os.environ.get('REL_Q', '90')); PRUEBA = bool(os.environ.get('PRUEBA'))
acc_ = sys.argv[1]; manF = os.path.join(SAL, 'manifiesto.json'); man = json.load(open(manF))
def clave(id_, acc, d): return f'{id_}/{acc}{d}' if d.startswith('@') else f'{id_}/{acc}/{d}'
for id_ in sys.argv[2:]:
    meta = json.load(open(os.path.join(CUADROS, id_, 'meta.json'))); g = 'h' if any(k.startswith(id_ + '/') for k in man['h']) else 'm'; t0 = time.time()
    viejos = [k for k in man['atlas'] if k.startswith(f'b_{id_}_') and k[len(f'b_{id_}_'):].isdigit()]
    for gg in ('h', 'm'):
        for k, l in man[gg].items():
            if not k.startswith(id_ + '/') and any(f[0] in viejos for f in l): sys.exit(f'{k} usa un atlas de {id_}: no se toca')
    abre = lambda n, q='atlas': Image.open(os.path.join(SAL, man[q][n][0])).convert('RGBA')
    hoj = {n: abre(n) for n in viejos}; rel = {n: (abre(n + '_n', 'rel'), abre(n + '_h', 'rel')) for n in viejos if n + '_n' in man['rel'] and n + '_h' in man['rel']}
    pega, de, ajenas = {}, {}, set()  # recorte -> (imagen, relieve, rumbo); clave -> lista de (recorte, lo demás); las que viven en otros atlas (bv_: lo que hacen cuando no pelean) quedan como están
    for k in [k for k in man[g] if k.startswith(id_ + '/')]:
        resto = k[len(id_) + 1:]; a = resto.split('/')[0].split('@')[0]
        if a == acc_: continue
        if not any(f[0] in viejos for f in man[g][k]): ajenas.add(k); continue
        L = []
        for f in man[g][k]:
            r = ('v', f[0], f[1], f[2], f[3], f[4])
            if r not in pega: c = (f[1], f[2], f[1] + f[3], f[2] + f[4]); pega[r] = (hoj[f[0]].crop(c), tuple(x.crop(c) for x in rel[f[0]]) if f[0] in rel else None, resto.split('/')[-1] if '/' in resto else '@' + resto.split('@')[1])
            L.append((r, f[3:]))
        de[k] = L
    n = 0
    for d, frs in meta['acc'][acc_].items():
        L = []
        for i, c in enumerate(frs):
            if not c['f']: L.append(None); continue
            r = ('n', d, i); p = os.path.join(CUADROS, id_, c['f']); fn, fh = p[:-4] + '_n.png', p[:-4] + '_h.png'
            pega[r] = (Image.open(p).convert('RGBA'), (Image.open(fn).convert('RGBA'), Image.open(fh).convert('RGBA')) if os.path.exists(fn) and os.path.exists(fh) else None, d); L.append((r, [c['w'], c['h'], c['ax'], c['ay']] + (c['hoja'] or []))); n += 1
        de[clave(id_, acc_, d)] = L
    alto = {}
    for r, (im, _, d) in pega.items(): alto[d] = max(alto.get(d, 0), im.height)
    orden = sorted(pega, key=lambda r: (-alto[pega[r][2]], pega[r][2], -pega[r][0].height, str(r))); hojas, pos, hoja, x, y, fila = [], {}, [], 0, 0, 0
    for r in orden:
        w, h = pega[r][0].size
        if x + w > ANCHO: x = 0; y += fila + 1; fila = 0
        if y + h > ANCHO: hojas.append((hoja, y + fila)); hoja = []; x = y = fila = 0
        pos[r] = (len(hojas), x, y); hoja.append((r, x, y)); x += w + 1; fila = max(fila, h)
    hojas.append((hoja, y + fila)); nuevos, antes, ahora = [], 0, 0
    for n0 in viejos: antes += sum(os.path.getsize(os.path.join(SAL, man[q][m][0])) for q, m in (('atlas', n0), ('rel', n0 + '_n'), ('rel', n0 + '_h')) if m in man[q])
    escribir = []
    for k, (hoja, al) in enumerate(hojas):
        an = max(xx + pega[r][0].width for r, xx, yy in hoja); nom = f'b_{id_}_{k}'; a = Image.new('RGBA', (an, al + 1), (0, 0, 0, 0))
        for r, xx, yy in hoja: a.paste(pega[r][0], (xx, yy))
        tmp = os.path.join(SAL, nom + '.tmp.webp'); a.save(tmp, 'WEBP', lossless=True, method=4); escribir.append(('atlas', nom, tmp, a.size))
        if any(pega[r][1] for r, _, _ in hoja):
            for suf, ii in (('_n', 0), ('_h', 1)):
                gr = Image.new('RGBA', (an, al + 1), (0, 0, 0, 0))
                for r, xx, yy in hoja:
                    if pega[r][1]: gr.paste(pega[r][1][ii], (xx, yy))
                t2 = os.path.join(SAL, nom + suf + '.tmp.webp'); guarda_alto(gr, t2) if suf == '_h' else gr.save(t2, 'WEBP', quality=REL_Q, method=6, alpha_quality=80); escribir.append(('rel', nom + suf, t2, gr.size))
    ahora = sum(os.path.getsize(e[2]) for e in escribir)
    if PRUEBA:
        for e in escribir: os.remove(e[2])
        print(id_, 'pesaría', ahora // 1024, 'KB, hoy', antes // 1024); continue
    for n0 in viejos:
        for q, m in (('atlas', n0), ('rel', n0 + '_n'), ('rel', n0 + '_h')):
            if m in man[q]:
                f = os.path.join(SAL, man[q][m][0]); del man[q][m]
                if os.path.exists(f): os.remove(f)
    for q, nom, tmp, tam in escribir: arch = f'{nom}.{hashlib.md5(open(tmp, "rb").read()).hexdigest()[:8]}.webp'; os.replace(tmp, os.path.join(SAL, arch)); man[q][nom] = [arch, *tam]
    for k in [k for k in man[g] if k.startswith(id_ + '/')]:
        if k not in de and k not in ajenas: del man[g][k]
    for k, L in de.items(): man[g][k] = [[f'b_{id_}_0', 0, 0, 1, 1, 0, 0] if q is None else [f'b_{id_}_{pos[q[0]][0]}', pos[q[0]][1], pos[q[0]][2], *q[1]] for q in L]
    for key in ('zb', 'pies'):
        if meta.get(key, {}).get(acc_) is not None: man.setdefault(key, {}).setdefault(id_, {})[acc_] = meta[key][acc_]
    man['versionB'] = time.strftime('%Y%m%d%H%M%S'); tmp = manF + '.tmp'; json.dump(man, open(tmp, 'w'), separators=(',', ':')); os.replace(tmp, manF)
    print(id_, acc_, n, 'cuadros nuevos,', len(pega), 'en total,', len(hojas), 'atlas,', antes // 1024, '->', ahora // 1024, 'KB,', round(time.time() - t0), 's', flush=True)
