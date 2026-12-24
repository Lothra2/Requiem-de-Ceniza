"""Las hojas de los íconos pintados de los poderes (ui/iconos_oleo.ts): una por clase, 6 x 5 cuadros de 192 puntos, en mov/extra/iconos, con su índice.
Uso: python3 juego/hornear/iconos/atlas_poderes.py [clase,...]     (los cuadros, en CUADROS=/tmp/sd/poderes, uno o varios por poder: <id>_<b70|b80|t>_<semilla>.png; `elegidos.json` al lado de este archivo dice
cuál va cuando no es el primero y, si hace falta, qué pedazo: {"tajo_salvaje": ["b80_2", x, y, lado]} en puntos de 512). Una clase entra al índice cuando tiene los suyos completos (PARCIAL=1 la deja entrar igual: lo que falta sigue con el dibujo de siempre)."""
import glob, hashlib, json, os, re, sys
import numpy as np
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)); C = os.environ.get('CUADROS', '/tmp/sd/poderes'); SAL = os.path.join(R, '../../public_prueba/mov/extra/iconos'); os.makedirs(SAL, exist_ok=True); L, COL = 192, 6; _y, _x = np.mgrid[0:L, 0:L] / (L - 1.) * 2 - 1; OV = np.clip(1.15 - np.hypot(_x, _y), 0, 1)
src = open(os.path.join(R, '../../src/datos/clases.ts'), encoding='utf-8').read(); src = src[src.index('export const HABILIDADES'):]; por = {}
for m in re.finditer(r"H\(\{ id: '(\w+)', nombre:.*?clase: '(\w+)'", src): por.setdefault(m[2], []).append(m[1])
el = json.load(open(f'{R}/elegidos.json')) if os.path.exists(f'{R}/elegidos.json') else {}; ix = json.load(open(f'{SAL}/poderes.json')) if os.path.exists(f'{SAL}/poderes.json') else {'lado': L, 'col': COL, 'hojas': {}}
def de(id):
    e = el.get(id); e = [e] if isinstance(e, str) else e; f = f'{C}/{id}_{e[0]}.png' if e else next((q for p in ('b70_1', 'b80_2', 't_11', 't_12') for q in [f'{C}/{id}_{p}.png'] if os.path.exists(q)), None) or next(iter(sorted(glob.glob(f'{C}/{id}_*.png'))), None)
    if not f or not os.path.exists(f): return None
    im = Image.open(f).convert('RGB'); x, y, l = e[1:4] if e and len(e) > 3 else (24, 24, im.width - 48); im = im.crop((x, y, x + l, y + l)).resize((L, L), Image.LANCZOS)
    # (los oscuros suben: lo claro llega a claro y el medio del cuadro no baja de un cuarto: a 26 puntos lo oscuro no se lee)
    a = np.asarray(im, np.float32) / 255; v = a.max(2); a = a * np.clip(.93 / max(.05, np.percentile(v, 98)), 1, 1.7); m = float((np.minimum(a.max(2), 1) * OV).sum() / OV.sum()); a = np.clip(a, 0, 1) ** np.clip(np.log(.27) / np.log(max(.03, min(.9, m))), .62, 1)
    return Image.fromarray((a * 255 + .5).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.1, 45, 1))
for cl, ids in por.items():
    if len(sys.argv) > 1 and cl not in sys.argv[1].split(','): continue
    ims = [(i, de(i)) for i in ids]; falta = [i for i, q in ims if q is None]
    if falta and not os.environ.get('PARCIAL'): print(cl, 'faltan', len(falta), falta[:6]); continue
    hay = [(i, q) for i, q in ims if q is not None]; h = Image.new('RGB', (L * COL, L * ((len(hay) + COL - 1) // COL)))
    for n, (_, q) in enumerate(hay): h.paste(q, ((n % COL) * L, (n // COL) * L))
    t = f'{SAL}/{cl}.tmp.webp'; h.save(t, quality=93, method=6); f = f'{cl}.{hashlib.md5(open(t, "rb").read()).hexdigest()[:8]}.webp'; os.replace(t, f'{SAL}/{f}')
    v = ix['hojas'].get(cl, {}).get('f'); ix['hojas'][cl] = {'f': f, 'ids': [i for i, _ in hay]}
    if v and v != f and os.path.exists(f'{SAL}/{v}'): os.remove(f'{SAL}/{v}')
    print(cl, len(hay), 'de', len(ids), os.path.getsize(f'{SAL}/{f}') // 1024, 'KB')
json.dump(ix, open(f'{SAL}/poderes.json', 'w'), separators=(',', ':'))
