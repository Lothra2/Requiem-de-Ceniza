# Láminas de la dinámica del golpe (t2301): por cada golpe una tira de cuadros seguidos recortada alrededor del cuerpo, el antes
# arriba y el ahora abajo, al doble. También mide cuánto se corre la silueta (el centro de masa de lo que cambia) en cada golpe.
# Uso: python3 juego/herramientas/t2301_lamina.py <antes> <ahora> <clip> [cuadros por tira]
# Sale en /tmp/requiem-pruebas/dinamica/golpe/lamina_<clip>.png (y _secuencia para el clip del héroe: caminar, atacar, quieto).
import sys, os, json, glob
from PIL import Image, ImageDraw
import numpy as np
BASE = '/tmp/requiem-pruebas/dinamica/golpe'
antes, ahora, clip = sys.argv[1], sys.argv[2], sys.argv[3]
N = int(sys.argv[4]) if len(sys.argv) > 4 else 10
LADO = (120, 150); Z = 2

def carga(et):
    d = json.load(open(f'{BASE}/{et}/{clip}.json')); fs = sorted(glob.glob(f'{BASE}/{et}/{clip}/*.jpg'))
    return d, fs
def recorte(d, fs, k):
    q = d['datos'][k]['s']; caja = d['caja']; cx = q['p'][0] - caja['x']; cy = q['p'][1] - caja['y']
    im = Image.open(fs[k]).convert('RGB'); w, h = LADO
    return im.crop((int(cx - w / 2), int(cy - h * 0.8), int(cx + w / 2), int(cy + h * 0.2))).resize((w * Z, h * Z), Image.NEAREST)
def tiras(eventos, nombre, titulo):
    filas = []
    for et in (antes, ahora):
        d, fs = carga(et)
        for k0, txt in eventos(d):
            filas.append((et, txt, [recorte(d, fs, k) for k in range(k0, min(len(fs), k0 + N))], [d['datos'][k]['s']['v'] for k in range(k0, min(len(fs), k0 + N))]))
    w, h = LADO[0] * Z, LADO[1] * Z
    # antes y ahora del mismo evento juntos
    n = len(filas) // 2; orden = []
    for i in range(n): orden += [filas[i], filas[n + i]]
    L = Image.new('RGB', (N * w + 4, len(orden) * (h + 16)), (12, 12, 14)); dr = ImageDraw.Draw(L)
    for r, (et, txt, ims, vs) in enumerate(orden):
        y = r * (h + 16); dr.text((4, y + 2), f'{et}: {txt}', fill=(255, 220, 120) if et == ahora else (170, 170, 190))
        for c, im in enumerate(ims):
            L.paste(im, (c * w, y + 16)); v = vs[c]
            if v: dr.text((c * w + 3, y + 18), f'{v[0][:4]}{v[1]}' + (' P' if len(v) > 3 and v[3] else '') + (' R' if len(v) > 4 and v[4] else ''), fill=(120, 255, 160) if (len(v) > 3 and (v[3] or v[4])) else (220, 220, 220))
    L.save(f'{BASE}/lamina_{nombre}.png'); print('lamina', f'{BASE}/lamina_{nombre}.png')

def golpes(d):
    out = []
    for k, x in enumerate(d['datos']):
        if x.get('ev') and isinstance(x['ev'], dict) and 'tipo' in x['ev']:
            e = x['ev']; out.append((max(0, k - 1), f"golpe {e['tipo']} desde ({e['rx']},{e['ry']})"))
    return out
def cambios(d):
    out = []; ds = d['datos']
    for k in range(1, len(ds)):
        a, b = ds[k - 1]['s'], ds[k]['s']
        if a and b and a['v'] and b['v'] and a['v'][0] != b['v'][0] and b['v'][0] != 'herido' and a['v'][0] != 'herido':
            out.append((max(0, k - 3), f"{a['v'][0]} > {b['v'][0]} (cuadro {k})"))
    return out[:8]
tiras(golpes, clip, 'golpes')
if clip.startswith('heroe'): tiras(cambios, clip + '_secuencia', 'secuencia')

# cuánto se mueve lo de arriba del cuerpo en los 8 cuadros después de cada golpe (desplazamiento horizontal del centro de la
# mitad de arriba de la silueta, contra el fondo del cuadro de antes del golpe)
def corrimiento(et):
    d, fs = carga(et); res = []
    for k0, txt in golpes(d):
        base = np.asarray(recorte(d, fs, k0).convert('L'), dtype=np.float32)
        mx = 0
        for k in range(k0 + 1, min(len(fs), k0 + 10)):
            im = np.asarray(recorte(d, fs, k).convert('L'), dtype=np.float32)
            mx = max(mx, float(np.mean(np.abs(im - base))))
        res.append((txt, round(mx, 2)))
    return res
for et in (antes, ahora):
    r = corrimiento(et); print(et, 'cambio máximo tras el golpe (media de la diferencia):', ' '.join(f'{v}' for _, v in r))
