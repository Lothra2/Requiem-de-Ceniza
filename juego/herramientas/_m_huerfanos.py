# Saca del manifiesto y borra los atlas SIN SEGUIMIENTO de git (de un horneado con SOLO) que ninguna pieza usa. Los que ya están en git no se tocan.
import subprocess, os, re, json
R='/home/user/requiem-mov/'; P=R+'juego/public/assets/manifiesto.json'; m=json.load(open(P)); usados=set()
def busca(o):
    if isinstance(o,str): usados.add(o)
    elif isinstance(o,dict):
        for v in o.values(): busca(v)
    elif isinstance(o,list):
        for v in o: busca(v)
for k,v in m.items():
    if k not in ('atlas','rel'): busca(v)
busca(json.load(open(R+'juego/public_prueba/mov/discos_viejos.json')))
nuevos=subprocess.run(['git','ls-files','-o','--exclude-standard','juego/public/assets'],cwd=R,capture_output=True,text=True).stdout.split('\n'); fuera=set()
for f in nuevos:
    b=os.path.basename(f)
    if re.match(r'o\w+\.webp$',b): 
        base=re.sub(r'(_n|_h)?\.webp$','',b)
        if base not in usados: fuera.add(base)
for b in fuera:
    m['atlas'].pop(b,None)
    if isinstance(m['rel'],dict): m['rel'].pop(b,None)
    else: m['rel']=[x for x in m['rel'] if (x if isinstance(x,str) else x[0])!=b]
    for s in ('','_n','_h'):
        for d in ('juego/public/assets/','juego/public_prueba/mov/extra/'):
            q=R+d+b+s+'.webp'
            if os.path.exists(q): os.remove(q)
if fuera: json.dump(m,open(P,'w'),separators=(',',':'),ensure_ascii=False)
print('huerfanos',sorted(fuera))
