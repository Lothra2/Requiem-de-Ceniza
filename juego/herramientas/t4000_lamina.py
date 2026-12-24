# Lámina de t4000_forja_b.cjs: una fila por familia, los cinco niveles, el antes arriba y el ahora abajo. t4000_lamina.py <antes> <ahora> [familias] [K]
import sys, os
from PIL import Image, ImageDraw
R = '/tmp/requiem-pruebas/forja'; A, B = sys.argv[1:3]; F = (sys.argv[3] if len(sys.argv) > 3 else 'espada,mandoble,hacha,gran_hacha,maza,guadana,baculo,ballesta').split(','); K = int(sys.argv[4]) if len(sys.argv) > 4 else 2
Q = [1, 3, 2]; ims = {}
for e in (A, B):
    for f in F:
        for n in range(1, 6):
            for q in Q:
                p = f'{R}/{e}/{f}_{n}__{q}.png'
                if os.path.exists(p): im = Image.open(p).convert('RGBA'); ims[e, f, n, q] = im.crop(im.getbbox() or (0, 0, 1, 1))
for f in F:
    v = [i for k, i in ims.items() if k[1] == f]
    if not v: continue
    H = max(i.height for i in v) * K + 6; W = {q: max(i.width for k, i in ims.items() if k[1] == f and k[3] == q) * K + 6 for q in Q}; CW = sum(W.values()) + 8
    L = Image.new('RGB', (CW * 5, H * 2 + 20), (58, 54, 50)); d = ImageDraw.Draw(L)
    for j, e in enumerate((A, B)):
        for n in range(1, 6):
            x = (n - 1) * CW; y = j * (H + 10); d.rectangle([x, y, x + CW - 6, y + H + 6], fill=(66, 52, 48) if j == 0 else (54, 58, 52)); d.text((x + 3, y + 2), f'{f} nivel {n} ' + ('ANTES' if j == 0 else 'AHORA'), fill=(240, 225, 190))
            for q in Q:
                i = ims.get((e, f, n, q))
                if i: g = i.resize((i.width * K, i.height * K), Image.NEAREST); L.paste(g, (x + (W[q] - g.width) // 2, y + H - g.height), g)
                x += W[q]
    L.save(f'{R}/lam_{A}_{B}_{f}.png'); print(f, L.size)
