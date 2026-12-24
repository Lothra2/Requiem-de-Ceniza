# La luz media y el contraste del sprite de siempre de cada persona de los pueblos (reposo, cuadro 0, 8 rumbos), como lum_viejo.py
# para las bestias y los jefes: hornear_b.cjs ajusta la exposición (expo) y la clave dura (duro) del B de la gente a eso.
# Uso: python3 juego/herramientas/b3d/lum_gente.py  (escribe lum_gente.json al lado: {id: [luz, contraste]})
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from viejo import man, R
from PIL import Image
D = json.load(open(os.path.join(os.path.dirname(__file__), 'datos_b.json')))
m = man(); out = {}
for i, d in D['gente'].items():
    if d.get('sprite'): continue
    s = c = n = 0
    for di in ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e']:
        f = m['m'][f'{i}/quieto/{di}'][0]; a = m['atlas'][f[0]]; im = Image.open(R + a[0]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
        L = sorted(0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b, al in im.get_flattened_data() if al > 200) if hasattr(im, 'get_flattened_data') else sorted(0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b, al in im.getdata() if al > 200)
        s += sum(L) / len(L); c += L[int(len(L) * 0.9)] - L[int(len(L) * 0.1)]; n += 1
    out[i] = [round(s / n, 2), round(c / n, 2)]
if '--corregir' not in sys.argv: json.dump(out, open(os.path.join(os.path.dirname(__file__), 'lum_gente.json'), 'w'), indent=1); print(out)

# --corregir <carpeta de cuadros>: la medida de pintar_b (antes de bajar a pixel, sin el borde) no es la del sprite ya hecho. Después
# de un horneado se mide el B ya hecho igual que el viejo y se corre el blanco de cada uno lo que falte (se puede repetir).
if len(sys.argv) > 2 and sys.argv[1] == '--corregir':
    C = sys.argv[2]; prev = json.load(open(os.path.join(os.path.dirname(__file__), 'lum_gente.json')))
    def medir(i):
        meta = json.load(open(f'{C}/{i}/meta.json')); s = c = n = 0
        for di, fr in meta['acc']['quieto'].items():
            im = Image.open(f'{C}/{i}/{fr[0]["f"]}').convert('RGBA')
            L = sorted(0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b, al in im.getdata() if al > 200); s += sum(L) / len(L); c += L[int(len(L) * 0.9)] - L[int(len(L) * 0.1)]; n += 1
        return s / n, c / n
    for i in out:
        bl, bc = medir(i); pl, pc = prev[i][:2]
        prev[i] = [round(pl * out[i][0] / bl, 2), round(pc * out[i][1] / bc, 2)]
        print(i, 'viejo', out[i], 'B', round(bl, 1), round(bc, 1), 'blanco', prev[i])
    json.dump(prev, open(os.path.join(os.path.dirname(__file__), 'lum_gente.json'), 'w'), indent=1)
