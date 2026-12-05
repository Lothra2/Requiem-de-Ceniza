# Láminas de t2984 (los poderes del monje en el modo B): por cada poder tres cuadros alrededor del golpe, el antes y el ahora.
# Uso: python3 t2988_lamina.py <antes> <ahora> [pc|movil] [por_hoja 6]   -> /tmp/requiem-pruebas/monje/lamina_<vista>_<n>.png
#      CERCA=ids python3 t2988_lamina.py <antes> <ahora> pc            -> cerca_<vista>.png (al doble, cinco cuadros, solo el ahora y el antes)
#      python3 t2988_lamina.py blanco <et> [pc|movil]                  -> % de puntos casi blancos en la caja del héroe y del blanco (peor cuadro)
import glob, json, os, sys
from PIL import Image, ImageDraw
B = os.environ.get('DIR', '/tmp/requiem-pruebas/monje')

def golpe(datos):
    for k, d in enumerate(datos):
        if k >= 3 and d.get('golpeo') and d.get('acc') != 'quieto':
            return k
    return 8

if sys.argv[1] == 'blanco':
    et = sys.argv[2]; vista = sys.argv[3] if len(sys.argv) > 3 else 'pc'; D = f'{B}/{et}/{vista}'
    U = int(os.environ.get('UMBRAL', 225))
    def caja(im, c, w=24, arr=88, aba=6):
        x0, y0 = max(0, int(c[0] - w)), max(0, int(c[1] - arr)); x1, y1 = min(im.width, int(c[0] + w)), min(im.height, int(c[1] + aba))
        px = list(im.crop((x0, y0, x1, y1)).getdata()); n = len(px) or 1
        return 100 * sum(1 for p in px if min(p[:3]) >= U) / n
    peor = 0
    for f in sorted(glob.glob(D + '/*_pos.json')):
        pid = os.path.basename(f)[:-9]; P = json.load(open(f))
        fs = sorted(glob.glob(f'{D}/{pid}_[0-9][0-9][0-9].png'))[3:]
        h = [caja(Image.open(x).convert('RGB'), P['heroe']) for x in fs]
        b = [caja(Image.open(x).convert('RGB'), P['blanco']) for x in fs] if P.get('blanco') else [0]
        peor = max(peor, max(h), max(b))
        print(f'{vista:>6} {et:>8} {pid:>20}  héroe peor {max(h):5.1f} %  media {sum(h)/len(h):5.1f} %   blanco peor {max(b):5.1f} %  media {sum(b)/len(b):5.1f} %')
    print('peor de todos', round(peor, 1))
    sys.exit(0)

antes, ahora = sys.argv[1], sys.argv[2]
vista = sys.argv[3] if len(sys.argv) > 3 else 'pc'
por = int(sys.argv[4]) if len(sys.argv) > 4 else 6
cerca = os.environ.get('CERCA')

def cuadros(et, pid, ks_rel):
    D = f'{B}/{et}/{vista}'
    try:
        js = json.load(open(f'{D}/datos.json'))
    except Exception:
        return None
    dd = js['todos'].get(pid)
    if not dd:
        return None
    g = golpe(dd)
    out = []
    for r in ks_rel:
        k = min(len(dd) - 1, g + r)
        f = f'{D}/{pid}_{k:03d}.png'
        out.append(Image.open(f).convert('RGB') if os.path.exists(f) else None)
    return out

ids = None
try:
    ids = json.load(open(f'{B}/{ahora}/{vista}/datos.json'))['ids']
except Exception:
    pass
if os.environ.get('SOLO'):
    ids = os.environ['SOLO'].split(',')
if cerca:
    ids = cerca.split(',')
LARGO = {'puno_dios': [1, 6, 16], 'ojo_tifon': [2, 10, 26], 'ascenso_espiritu': [2, 12, 30], 'mil_palmas': [3, 8, 16], 'ciclon': [2, 6, 16], 'campana_interior': [2, 6, 16], 'loto_dorado': [2, 8, 20], 'cortina_viento': [2, 8, 18], 'mantra_piedra': [2, 8, 22], 'grulla': [2, 6, 16], 'palma_serena': [2, 8, 18], 'patada_voladora': [-4, 2, 12], 'paso_viento': [-3, 2, 10], 'rafaga_golpes': [1, 4, 10], 'puno_vendaval': [2, 6, 12], 'ola_escarcha': [2, 6, 12], 'navaja_viento': [2, 6, 12], 'lanza_espiritu': [2, 5, 10]}
if vista == 'movil':
    CX, CY, CW, CH = 222, 25, 400, 320
else:
    CX, CY, CW, CH = 70, 20, 380, 330
rel_cerca = [1, 3, 6, 10, 16]
esc = 2 if cerca else 1
tw, th = CW * esc, CH * esc
ncol = len(rel_cerca) if cerca else 3
hojas = [ids] if cerca else [ids[i:i + por] for i in range(0, len(ids), por)]
for n, grupo in enumerate(hojas):
    W = 2 * ncol * tw + 6 + 120
    H = len(grupo) * (th + 4) + 22
    im = Image.new('RGB', (W, H), (20, 18, 22))
    dr = ImageDraw.Draw(im)
    for ei, et in enumerate([antes, ahora]):
        dr.text((120 + ei * (ncol * tw + 6) + 4, 4), f'B {"antes" if ei == 0 else "ahora"} ({vista})', fill=(230, 210, 150))
    for r, pid in enumerate(grupo):
        y = 22 + r * (th + 4)
        dr.text((4, y + th // 2), pid, fill=(230, 230, 230))
        CERCA_REL = {'puno_dios': [0, 2, 4, 8, 14], 'ojo_tifon': [2, 6, 12, 20, 30], 'ascenso_espiritu': [2, 6, 12, 20, 30], 'campana_interior': [1, 3, 6, 10, 16], 'mil_palmas': [2, 4, 7, 10, 14], 'rodilla_volcan': [0, 2, 5, 9, 16], 'palma_dragon': [0, 2, 5, 9, 16]}
        rel = CERCA_REL.get(pid, rel_cerca) if cerca else LARGO.get(pid, [2, 8, 18])
        for ei, et in enumerate([antes, ahora]):
            cs = cuadros(et, pid, rel) or [None] * ncol
            for c, img in enumerate(cs):
                if img is None:
                    continue
                rec = img.crop((CX, CY, CX + CW, CY + CH)).resize((tw, th), Image.NEAREST)
                im.paste(rec, (120 + ei * (ncol * tw + 6) + c * tw, y))
    nombre = f'{B}/cerca_{vista}.png' if cerca else f'{B}/lamina_{vista}_{n + 1}.png'
    im.save(nombre)
    print(nombre, im.size)
