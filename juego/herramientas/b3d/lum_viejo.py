# La luz media del sprite de siempre de cada bestia (su reposo, cuadro 0, en los 8 rumbos): hornear_bestias.cjs ajusta la
# exposición del B a esa luz. (jefes4) También el contraste (p90 - p10 de la luz, media de los 8 rumbos) en con_viejo.json,
# para la clave dura (meta.duro), y de los jefes y alados del maniquí. Uso: python3 juego/herramientas/b3d/lum_viejo.py  (escribe lum_viejo.json al lado)
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from viejo import man, R
from PIL import Image
IDS = 'thor_0 thor_1 thor_2 thor_3 thor_4 thor_5 lobo_sombrio lobo_druida oso_pardo perro_infernal jabali_demonio arana_cueva arana_reina escorpion_gigante cangrejo_cripta cangrejo_relicario gusano_de_arena murcielago_gigante dragon_oseo mano_dorada golem_de_piedra gargola'.split()
JEFES = 'senor_demonio demonio_alado abadesa auren angel_sediento guardian_halo jefe_abadesa jefe_aun_saar jefe_campana_ahoga jefe_madre_cienaga jefe_ozmaren jefe_rey_escarcha jefe_rey_sin_sombra jefe_verdugo'.split()
m = man(); out = {}; con = {}
for i in IDS + JEFES:
    s = n = 0; c = 0
    for d in ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e']:
        f = m['m'][f'{i}/quieto/{d}'][0]; a = m['atlas'][f[0]]; im = Image.open(R + a[0]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
        L = sorted(0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b, al in im.getdata() if al > 200); s += sum(L) / len(L); n += 1; c += L[int(len(L) * 0.9)] - L[int(len(L) * 0.1)]
    out[i] = round(s / n, 2); con[i] = round(c / n, 2)
json.dump(con, open(os.path.join(os.path.dirname(__file__), 'con_viejo.json'), 'w'), indent=1); print(con)
out = {k: v for k, v in out.items() if k in IDS}
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'lum_viejo.json'), 'w'), indent=1); print(out)
