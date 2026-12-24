# Lámina de paridad: por cada recorte, arriba el de siempre y abajo el B (t2960_paridad.cjs).
# Uso: python3 juego/herramientas/t2960_lamina.py <etiqueta> [grupo:nombres,...] ...  (salida /tmp/requiem-pruebas/paridad/<etiqueta>/lam_<grupo>.png)
import sys, os
from PIL import Image, ImageDraw
et = sys.argv[1]; D = f'/tmp/requiem-pruebas/paridad/{et}'
GR = {
 'heroe': 'limpio,sangre,sangre_n,sangre_e,barro,mojado,nieve,ceniza',
 'vivo': 'golpe_a,golpe_b,cansado_a,cansado_b,desgaste_gastado,desgaste_roto,huellas',
 'gesto': 'gesto_0,gesto_1,gesto_2,gesto_3,muerte_04,muerte_09,muerte_16,muerte_25,cadaver',
 'rumbos': 'rumbo_s,rumbo_so,rumbo_o,rumbo_no,rumbo_n,rumbo_ne,rumbo_e,rumbo_se',
 'cuerpos': 'estados,elites',
 'mmuere': 'mmuere_0,mmuere_1,mmuere_2,mmuere_3',
 'pueblo': 'merc,' + ','.join(sorted(n[:-4] for n in os.listdir(D + '/actual') if n.startswith('pnj_'))) if os.path.isdir(D + '/actual') else 'merc',
}
for a in sys.argv[2:]:
  k, v = a.split(':'); GR = {k: v}
for g, ns in GR.items():
  ns = [n for n in ns.split(',') if os.path.exists(f'{D}/actual/{n}.png') or os.path.exists(f'{D}/b/{n}.png')]
  if not ns: continue
  ims = {m: [Image.open(f'{D}/{m}/{n}.png').convert('RGB') if os.path.exists(f'{D}/{m}/{n}.png') else None for n in ns] for m in ('actual', 'b')}
  w = max(i.width for m in ims for i in ims[m] if i); h = max(i.height for m in ims for i in ims[m] if i)
  L = Image.new('RGB', (w * len(ns), h * 2 + 14), (20, 16, 16)); dr = ImageDraw.Draw(L)
  for r, m in enumerate(('actual', 'b')):
    for c, i in enumerate(ims[m]):
      if i: L.paste(i, (c * w, 14 + r * h))
  for c, n in enumerate(ns): dr.text((c * w + 3, 1), n, fill=(230, 200, 140))
  E = 2 if L.width < 1400 else 1
  L.resize((L.width * E, L.height * E), Image.NEAREST).save(f'{D}/lam_{g}.png'); print(f'{D}/lam_{g}.png')
