# Mide los saltos entre acciones en un clip de t770 (o t2301): cuánto cambia el dibujo del sujeto de un cuadro al siguiente
# cuando cambia la acción (caminar a atacar, atacar a quieto...) contra lo que cambia dentro de una misma acción.
# Uso: VID=<carpeta> python3 juego/herramientas/t2300_saltos.py <clip> [h|m]
# Imprime por tipo de cambio la mediana del salto, y el cociente contra la mediana de los cambios de cuadro dentro de la acción
# (1 = tan suave como un cuadro más de la animación; 3 = se ve un tirón). Si el clip trae la distancia de pose que anota el
# juego (render/dinamica.ts, `distanciaPose`: silueta y luz, sin el fondo) usa esa; si no, o con IMAGEN=1, la diferencia de imagen.
import sys, os, json, glob
import numpy as np
from PIL import Image
DIR = os.environ.get('VID', '/tmp/requiem-pruebas/vid')

def medir(nombre, quien='h', lado=(110, 150)):
    d = json.load(open(f'{DIR}/{nombre}.json')); caja = d['caja']; dat = d['datos']
    fs = sorted(glob.glob(f'{DIR}/{nombre}/*.jpg'))
    W, H = lado
    def recorte(k):
        q = dat[k][quien]
        if not q: return None
        cx = q['p'][0] - caja['x']; cy = q['p'][1] - caja['y']
        im = Image.open(fs[k]).convert('L')
        return np.asarray(im.crop((int(cx - W / 2), int(cy - H * 0.85), int(cx + W / 2), int(cy + H * 0.15))), dtype=np.float32)
    dentro, cambios, filas = [], {}, []
    POSE = any(x[quien] and x[quien].get('v') and len(x[quien]['v']) > 5 for x in dat) and not os.environ.get('IMAGEN')
    prev = recorte(0)
    for k in range(1, len(dat)):
        a, b = dat[k - 1][quien], dat[k][quien]
        cur = recorte(k)
        if a is None or b is None or prev is None or cur is None or a.get('muerto') or b.get('muerto') or not a.get('v') or not b.get('v'):
            prev = cur; continue
        va, vb = a['v'], b['v']
        if POSE:
            # (la distancia de pose que anota el juego: silueta y luz del cuadro, sin el fondo; 0 si es el mismo cuadro)
            if len(vb) < 6 or vb[5] is None: prev = cur; continue
            D = float(vb[5]) * 100
        else: D = float(np.mean(np.abs(cur - prev)))
        if va[0] != vb[0]:
            cambios.setdefault(f'{va[0]}>{vb[0]}', []).append(D); filas.append((k, f'{va[0]}{va[1]}/{va[2]}>{vb[0]}{vb[1]}/{vb[2]}', round(D, 2)))
        elif va[1] != vb[1]:
            dentro.append(D)
        prev = cur
    md = float(np.median(dentro)) if dentro else 1
    print(f'{nombre} [{quien}] {"pose" if POSE else "imagen"} dentro de la acción: mediana {md:.2f}  p90 {np.percentile(dentro, 90) if dentro else 0:.2f}  (n {len(dentro)})')
    res = {'clip': nombre, 'dentro': md, 'cambios': {}}
    for t, v in sorted(cambios.items()):
        m = float(np.median(v)); res['cambios'][t] = {'n': len(v), 'mediana': round(m, 2), 'x': round(m / md, 2), 'max': round(max(v) / md, 2)}
        print(f'  {t:22s} n {len(v):3d}  salto {m:6.2f}  x{m / md:4.2f}  peor x{max(v) / md:4.2f}')
    if os.environ.get('FILAS'):
        for f in filas: print('   ', f)
    return res

if __name__ == '__main__':
    r = medir(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'h')
    os.makedirs(f'{DIR}/medidas', exist_ok=True); json.dump(r, open(f'{DIR}/medidas/{sys.argv[1]}_{sys.argv[2] if len(sys.argv) > 2 else "h"}.json', 'w'), indent=1)
