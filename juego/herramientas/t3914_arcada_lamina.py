# La arcada (HUD del teléfono, dic 2026): láminas antes (el Rosetón táctil de antes, a la izquierda) y ahora (a la derecha) en el teléfono.
#   python3 juego/herramientas/t3914_arcada_lamina.py      (lee /tmp/requiem-pruebas/hudmovil/{antes,ahora}/ de t3910 con SIN_PISTA=1 y
#   /tmp/requiem-pruebas/hudmovil/t955/{antes,ahora}_movil_*.png de t955; escribe /tmp/requiem-pruebas/hudmovil/lamina_<escena>.png)
from PIL import Image, ImageDraw
import os
B = '/tmp/requiem-pruebas/hudmovil'
ESC = [('pelea', 'antes/pelea/actual.png', 'ahora/pelea/actual.png'), ('jefe', 'antes/jefe/actual.png', 'ahora/jefe/actual.png'),
       ('vida_baja', 't955/antes_movil_02_vida_12.png', 't955/ahora_movil_02_vida_12.png'), ('sin_mana', 't955/antes_movil_03_mana_00.png', 't955/ahora_movil_03_mana_00.png'),
       ('pueblo', 't955/antes_movil_11_pueblo.png', 't955/ahora_movil_11_pueblo.png'), ('panel_registro', 't955/antes_movil_09_registro.png', 't955/ahora_movil_09_registro.png'),
       ('muerto', 't955/antes_movil_12_muerto.png', 't955/ahora_movil_12_muerto.png'), ('jefe_ceniza', 't955/antes_movil_10_jefe_ceniza.png', 't955/ahora_movil_10_jefe_ceniza.png')]
for n, a, b in ESC:
    if not (os.path.exists(f'{B}/{a}') and os.path.exists(f'{B}/{b}')): print('falta', n); continue
    ims = [Image.open(f'{B}/{x}').convert('RGB').resize((844, 390), Image.NEAREST) for x in (a, b)]
    o = Image.new('RGB', (844 * 2 + 8, 390 + 24), (14, 12, 10)); d = ImageDraw.Draw(o)
    for i, (im, t) in enumerate(zip(ims, ['Antes: el Rosetón táctil', 'Ahora: La arcada'])): o.paste(im, (i * 852, 24)); d.text((i * 852 + 6, 5), f'{t} ({n})', fill=(240, 210, 140))
    o.save(f'{B}/lamina_{n}.png'); print('lamina', n)
