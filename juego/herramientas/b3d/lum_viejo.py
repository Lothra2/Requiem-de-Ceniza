# La luz media del sprite de siempre de cada bestia (su reposo, cuadro 0, en los 8 rumbos): hornear_bestias.cjs ajusta la
# exposición del B a esa luz. Uso: python3 juego/herramientas/b3d/lum_viejo.py  (escribe lum_viejo.json al lado)
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from viejo import man, R
from PIL import Image
IDS = 'thor_0 thor_1 thor_2 thor_3 thor_4 thor_5 lobo_sombrio lobo_druida oso_pardo perro_infernal jabali_demonio arana_cueva arana_reina escorpion_gigante cangrejo_cripta cangrejo_relicario gusano_de_arena murcielago_gigante dragon_oseo mano_dorada golem_de_piedra gargola'.split()
m = man(); out = {}
for i in IDS:
    s = n = 0
    for d in ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e']:
        f = m['m'][f'{i}/quieto/{d}'][0]; a = m['atlas'][f[0]]; im = Image.open(R + a[0]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
        L = [0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b, al in im.getdata() if al > 200]; s += sum(L) / len(L); n += 1
    out[i] = round(s / n, 2)
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'lum_viejo.json'), 'w'), indent=1); print(out)
