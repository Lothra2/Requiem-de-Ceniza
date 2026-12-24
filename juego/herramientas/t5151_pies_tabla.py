# La tabla de los pies de las aldeas, antes y ahora (24 dic 2026): por cada persona y animal, en los 8 rumbos, cuánto se corre en el piso el pie apoyado. Lee lo que deja
# t5150_pies_aldea.mts en /tmp/requiem-pruebas/aldeas/pies y escribe `tabla.csv` (una fila por cuerpo, marcha y rumbo), `tabla.txt` (una por cuerpo) y la lámina `tabla.png`.
# Uso: python3 juego/herramientas/t5151_pies_tabla.py [antes] [ahora]
import csv, json, sys
from PIL import Image, ImageDraw, ImageFont
D = '/tmp/requiem-pruebas/aldeas/pies'; A, B = (sys.argv[1:] + ['antes', 'ahora'])[:2]
a, b = [json.load(open(f'{D}/{x}.json'))['tabla'] for x in (A, B)]; R = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e']; QUE = ['camina', 'corre']; OTRAS = ['corto', 'gira', 'rodea', 'empuja', 'cambia', 'huye', 'pueblo']
ids = sorted({k.split('|')[0] for k in list(a) + list(b) if not k.startswith('*')}, key=lambda i: (i.startswith('al_'), not i.startswith('al'), i))
with open(f'{D}/tabla.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['cuerpo', 'marcha', 'rumbo', 'antes: puntos por cuadro', 'antes: puntos en el apoyo', 'antes: % de la zancada', 'ahora: puntos por cuadro', 'ahora: puntos en el apoyo', 'ahora: % de la zancada'])
    for i in ids:
        for q in QUE:
            for r in R:
                k = f'{i}|{q}|{r}'; x, y = a.get(k), b.get(k)
                if x or y: w.writerow([i, q, r] + [('' if not s else f'{s[c]:.2f}') for s in (x, y) for c in ('paso', 'max', 'pc')])
def peor(t, i, q, c): l = [v[c] for k, v in t.items() if k.split('|')[0] == i and k.split('|')[1] == q]; return max(l) if l else None
def media(t, i, q): l = [v for k, v in t.items() if k.split('|')[0] == i and k.split('|')[1] == q]; n = sum(v['n'] for v in l); return sum(v['sumPc'] for v in l) / n if n else None
n2 = lambda x, d=2: '   -  ' if x is None else f'{x:6.{d}f}'
L = [f'{"cuerpo":16} {"marcha":7}  ANTES px/cuadro  apoyo px  % zancada   AHORA px/cuadro  apoyo px  % zancada']
for i in ids:
    for q in QUE:
        if peor(a, i, q, 'pc') is None and peor(b, i, q, 'pc') is None: continue
        L.append(f'{i:16} {q:7}      {n2(peor(a, i, q, "paso"))}      {n2(peor(a, i, q, "max"))}    {n2(peor(a, i, q, "pc"), 1)}          {n2(peor(b, i, q, "paso"))}      {n2(peor(b, i, q, "max"))}    {n2(peor(b, i, q, "pc"), 1)}')
L += ['', f'{"todos juntos":16} {"caso":7}  apoyos   peor px/cuadro   peor px   peor %   media %   fuera de meta']
for q in QUE + OTRAS:
    for n, t in ((A, a), (B, b)):
        s = t.get(f'*|{q}|')
        if s: L.append(f'{n:16} {q:7} {s["n"]:6d}   {s["paso"]:10.2f}   {s["max"]:10.2f}  {s["pc"]:6.1f}    {s["sumPc"] / s["n"]:5.2f}    {s["mal"]} ({100 * s["mal"] / s["n"]:.1f} %)')
open(f'{D}/tabla.txt', 'w').write('\n'.join(L) + '\n'); print('\n'.join(L[-(2 * len(QUE + OTRAS) + 1):]))
# la lámina: cada casilla es un cuerpo en un rumbo, con su peor % de la zancada (caminando), del verde (nada) al rojo (20 % o más)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'; fu = lambda s, g='': ImageFont.truetype(F % g, s); fil, cw, x0, y0, col = 17, 46, 168, 92, 2
def tono(v): u = min(1, v / 20); c = [(58, 122, 74), (150, 140, 58), (168, 58, 44)]; k = u * 2; i = min(1, int(k)); f = k - i; return tuple(int(c[i][q] + (c[i + 1][q] - c[i][q]) * f) for q in range(3))
filas = [(i, q) for i in ids for q in QUE if peor(b, i, q, 'pc') is not None or peor(a, i, q, 'pc') is not None]; mitad = (len(filas) + 1) // 2; W1 = x0 + cw * 17 + 24; im = Image.new('RGB', (W1 * 2, y0 + fil * mitad + 24), (18, 17, 20)); d = ImageDraw.Draw(im)
d.text((16, 14), 'Cuánto se corre en el piso el pie apoyado, en % de la zancada (el peor de cada cuerpo en cada rumbo)', font=fu(19, '-Bold'), fill=(226, 214, 186)); d.text((16, 42), 'Meta: 4 % o menos. A la izquierda ANTES, a la derecha AHORA.', font=fu(14), fill=(168, 158, 138))
for m in (0, 1):
    X = m * W1
    for g, t in enumerate(('ANTES', 'AHORA')): d.text((X + x0 + g * cw * 8.5 + 4, 62), t, font=fu(12, '-Bold'), fill=(212, 178, 112)); [d.text((X + x0 + (g * 8.5 + r) * cw + 14, 76), R[r], font=fu(11), fill=(150, 142, 126)) for r in range(8)]
    for n, (i, q) in enumerate(filas[m * mitad:(m + 1) * mitad]):
        Y = y0 + n * fil; d.text((X + 14, Y + 1), i + (' (corre)' if q == 'corre' else ''), font=fu(11), fill=(206, 200, 186))
        for g, t in enumerate((a, b)):
            for r in range(8):
                v = t.get(f'{i}|{q}|{R[r]}'); xx = X + x0 + (g * 8.5 + r) * cw
                if v: d.rectangle([xx, Y, xx + cw - 2, Y + fil - 2], fill=tono(v['pc'])); d.text((xx + 10, Y + 1), f'{v["pc"]:.1f}', font=fu(11), fill=(238, 232, 216))
im.save(f'{D}/tabla.png'); print('->', f'{D}/tabla.csv', f'{D}/tabla.txt', f'{D}/tabla.png')
