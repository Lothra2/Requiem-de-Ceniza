# Láminas del giro y del equipo nuevo (rama dinamica-giro, 1 dic 2026).
#   python3 juego/herramientas/t2400_lamina.py giro <antes> <ahora> [ids]   -> giro_lamina_<n>.png: por cada monstruo, el tramo
#       de 16 cuadros (25 por segundo) con el giro más grande de cada corrida (el rumbo dibujado en grados debajo de cada cuadro)
#   python3 juego/herramientas/t2400_lamina.py equipo <antes> <ahora> [pc,movil]  -> equipo_lamina.png: la línea de tiempo (verde el
#       equipo nuevo, gris el viejo) y las fotos a 1, 3, 5, 8, 12, 20, 30 y 45 s
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
D = '/tmp/requiem-pruebas/dinamica/giro'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()

def ventana(datos):
    # el tramo de 16 cuadros donde más gira el rumbo dibujado (suma de saltos), con el salto más grande de desempate
    best, bi = -1, 0
    for i in range(0, len(datos) - 16):
        s, m = 0, 0
        for k in range(i + 1, i + 16):
            a, c = datos[k - 1]['k'], datos[k]['k']
            if a < 0 or c < 0: continue
            dd = abs(((c - a + 24) % 16) - 8); s += dd; m = max(m, dd)
        v = m * 100 + s
        if v > best: best, bi = v, i
    return bi

def giro(antes, ahora, ids):
    A = json.load(open(f'{D}/{antes}.json')); B = json.load(open(f'{D}/{ahora}.json'))
    ids = ids or [i for i in A if i in B]
    W, CW = 16, 104
    por = 6
    for n in range(0, len(ids), por):
        grupo = ids[n:n + por]
        img = Image.new('RGB', (130 + W * CW, len(grupo) * 2 * (CW + 18) + 10), (18, 16, 20)); dr = ImageDraw.Draw(img)
        y = 6
        for id in grupo:
            for et, R in ((antes, A), (ahora, B)):
                datos = R[id]['datos']; i0 = ventana(datos)
                dr.text((6, y + 30), id, fill=(230, 210, 160), font=F); dr.text((6, y + 48), et, fill=(160, 160, 160), font=F)
                dr.text((6, y + 66), f"saltos>=67°: {R[id].get('saltos67', '?')}", fill=(200, 120, 110), font=F)
                for k in range(W):
                    f = f'{D}/{et}/{id}/f{i0 + k:04d}.jpg'
                    if os.path.exists(f):
                        im = Image.open(f).crop((20, 20, 140, 140)).resize((CW, CW), Image.NEAREST); img.paste(im, (130 + k * CW, y))
                    kk = datos[i0 + k]['k']
                    prev = datos[i0 + k - 1]['k'] if i0 + k > 0 else kk
                    dd = abs(((kk - prev + 24) % 16) - 8)
                    col = (240, 90, 80) if dd >= 3 else (230, 200, 90) if dd == 2 else (170, 200, 170)
                    dr.text((130 + k * CW + 4, y + CW + 1), f'{kk * 22.5:g}° {datos[i0 + k]["acc"][:4]}', fill=col, font=F)
                y += CW + 18
        out = f'{D}/giro_lamina_{n // por + 1}.png'; img.save(out); print(out)

def equipo(antes, ahora, vistas):
    filas = [(v, et) for v in vistas for et in (antes, ahora)]
    FT = [1, 3, 5, 8, 12, 20, 30, 45]
    CW, TL = 120, 900
    img = Image.new('RGB', (150 + max(TL, len(FT) * CW) + 20, len(filas) * (CW + 70) + 10), (18, 16, 20)); dr = ImageDraw.Draw(img)
    y = 6
    for v, et in filas:
        f = f'{D}/equipo_{et}_{v}.json'
        if not os.path.exists(f): continue
        R = json.load(open(f)); L = R['log']; fin = R['fin'] or 90
        dr.text((6, y + 4), f'{v} {et}', fill=(230, 210, 160), font=F)
        dr.text((6, y + 22), f"1.º {R['primero']} s", fill=(170, 220, 170), font=F)
        dr.text((6, y + 40), f"90 %: {R['t90']} s", fill=(170, 220, 170), font=F)
        dr.text((6, y + 58), f"fin {round(fin, 1)} s", fill=(170, 170, 170), font=F)
        dr.text((6, y + 76), f"vueltas {R['vueltas']}", fill=(220, 140, 120), font=F)
        T = 100.0; sx = TL / T
        for t, n, acc, d in L:
            if t < 0 or t > T: continue
            x = 150 + int(t * sx); dr.line([(x, y + 4), (x, y + 30)], fill=(90, 200, 110) if n else (110, 100, 100))
        for s in range(0, 101, 10): dr.text((150 + int(s * sx), y + 32), f'{s}s', fill=(140, 140, 140), font=F)
        for i, s in enumerate(FT):
            p = f'{D}/equipo_{et}_{v}/t{s:03d}.jpg'
            if os.path.exists(p): img.paste(Image.open(p).crop((30, 20, 150, 140)), (150 + i * CW, y + 50))
            dr.text((150 + i * CW + 4, y + 50), f'{s}s', fill=(255, 255, 255), font=F)
        y += CW + 70
    out = f'{D}/equipo_lamina.png'; img.save(out); print(out)

if __name__ == '__main__':
    m = sys.argv[1]
    if m == 'giro': giro(sys.argv[2], sys.argv[3], sys.argv[4].split(',') if len(sys.argv) > 4 else None)
    else: equipo(sys.argv[2], sys.argv[3], (sys.argv[4] if len(sys.argv) > 4 else 'pc,movil').split(','))
