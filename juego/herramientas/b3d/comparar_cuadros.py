# (monstruos del acto 1, fase 2) Compara dos horneados del B cuadro a cuadro (los PNG sueltos y su meta.json) y dice cuántos difieren.
#   python3 comparar_cuadros.py <dir_a> <dir_b> [ids|todos] [-ids_fuera]
# Sale 1 si algún cuerpo difiere. Los PNG se comparan por sus puntos (no por los bytes); el meta.json por su contenido.
import sys, os, json
from PIL import Image, ImageChops
A, B = sys.argv[1], sys.argv[2]
sel = sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].startswith('-') else 'todos'
fuera = set(sys.argv[-1][1:].split(',')) if sys.argv[-1].startswith('-') else set()
ids = sorted(set(os.listdir(A)) & set(os.listdir(B))) if sel == 'todos' else sel.split(',')
ids = [i for i in ids if i not in fuera and os.path.isdir(os.path.join(A, i))]
solo = sorted((set(os.listdir(A)) ^ set(os.listdir(B))) - fuera)
malos = 0; tot = 0
for i in ids:
    fa, fb = set(os.listdir(os.path.join(A, i))), set(os.listdir(os.path.join(B, i)))
    dif = []
    if fa != fb: dif.append(f'archivos distintos ({len(fa ^ fb)})')
    for f in sorted(fa & fb):
        pa, pb = os.path.join(A, i, f), os.path.join(B, i, f)
        if f.endswith('.json'):
            ja, jb = json.load(open(pa)), json.load(open(pb))
            if ja != jb: dif.append(f)
        elif f.endswith('.png'):
            tot += 1
            if open(pa, 'rb').read() == open(pb, 'rb').read(): continue
            ia, ib = Image.open(pa).convert('RGBA'), Image.open(pb).convert('RGBA')
            if ia.size != ib.size or ImageChops.difference(ia, ib).getbbox(): dif.append(f)
    if dif: malos += 1; print('DISTINTO', i, len(dif), dif[:4])
print(f'{len(ids)} cuerpos, {tot} cuadros, {malos} distintos' + (f'; solo en uno: {solo}' if solo else ''))
sys.exit(1 if malos else 0)
