# Láminas del pueblo vivo: por pueblo, una fila por PNJ con 12 cuadros seguidos (cada 0,14 s) de lo que hace, y la vista
# del pueblo. Uso: python3 juego/herramientas/t2500_lamina.py <etiqueta_vista>  (p. ej. v2_pc)
import sys, glob, os, re
from PIL import Image, ImageDraw
et = sys.argv[1] if len(sys.argv) > 1 else 'ahora_pc'
D = f'/tmp/requiem-pruebas/dinamica/pueblo/{et}'
zonas = sorted({re.match(r'tira_(a\d_[a-z0-9]+)_', os.path.basename(f)).group(1) for f in glob.glob(f'{D}/tira_*.png')})
for z in zonas:
    ids = sorted({re.match(rf'tira_{z}_(.+)_\d\d\.png', os.path.basename(f)).group(1) for f in glob.glob(f'{D}/tira_{z}_*.png')})
    cw, ch = 140 * 2, 150 * 2
    L = Image.new('RGB', (cw * 12 + 160, ch * len(ids)), (20, 18, 16)); dr = ImageDraw.Draw(L)
    for r, i in enumerate(ids):
        dr.text((8, r * ch + ch // 2), i, fill=(230, 210, 170))
        for k in range(12):
            f = f'{D}/tira_{z}_{i}_{k:02d}.png'
            if os.path.exists(f): L.paste(Image.open(f).convert('RGB').resize((cw, ch), Image.NEAREST), (160 + k * cw, r * ch))
    L.save(f'{D}/lamina_{z}.png'); print(f'{D}/lamina_{z}.png', len(ids))
