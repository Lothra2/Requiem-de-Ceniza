# (E3) La luz media y el contraste (p90 - p10) del reposo del sprite de siempre (cuadro 0, 8 rumbos) de los enemigos comunes del
# maniquí, como lum_viejo.py para los jefes: hornear_b.cjs los calibra contra esto (CAL_COMUNES=0 lo apaga).
# Uso: python3 juego/herramientas/b3d/lum_comunes.py   (escribe lum_comunes.json al lado: { id: [luz, contraste] })
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from viejo import man, R
from PIL import Image
D = json.load(open(os.path.join(os.path.dirname(__file__), 'datos_b.json')))
JEFES = set(json.load(open(os.path.join(os.path.dirname(__file__), 'lum_viejo.json'))))
m = man(); out = {}
for i in D['monstruos']:
    if i in JEFES or i.startswith('cine_') or f'{i}/quieto/s' not in m['m']: continue
    s = c = n = 0
    for d in ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e']:
        f = m['m'][f'{i}/quieto/{d}'][0]; a = m['atlas'][f[0]]; im = Image.open(R + a[0]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
        L = sorted(0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b, al in im.getdata() if al > 200); s += sum(L) / len(L); n += 1; c += L[int(len(L) * 0.9)] - L[int(len(L) * 0.1)]
    out[i] = [round(s / n, 2), round(c / n, 2)]
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'lum_comunes.json'), 'w'), indent=0); print(len(out), out)
