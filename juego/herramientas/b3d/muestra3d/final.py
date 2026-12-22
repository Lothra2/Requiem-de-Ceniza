import sys,os; sys.path.insert(0,'w'); from compara import *; from PIL import ImageFont
F=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
def rot(im,t,n=22): d=ImageDraw.Draw(im); d.text((12,8),t,font=F(n),fill=(226,206,160)); return im
ds=['s','so','o','n']; W=1600
z=[rot(fila(D,'quieto',ds,400,410),t) for D,t in (('antes4','AHORA EN EL JUEGO (de cerca, x4)'),('z_3','MUESTRA MODELADA EN 3D (de cerca, x4)'))]
d8=['s','so','o','no','n','ne','e','se']
g=[rot(fila(D,'quieto',d8,100,118,14,0,2),t,18) for D,t in (('antes','Ahora, tamaño de juego (x2)'),('a_3','Muestra, tamaño de juego (x2)'))]
apila(z+g).convert('RGB').save(S+'/lamina_muestra3d.png')
seq=[('caminar','so',12,3),('correr','so',12,3),('atacar','se',12,2),('morir','s',22,1)]
fr=[]
for acc,d,n,rep in seq:
    for i in list(range(n))*rep+([n-1]*10 if acc=='morir' else []):
        o=Image.new('RGBA',(960,560),(52,50,56,255))
        for k,(D,t) in enumerate((('antes','Ahora'),('a_3','Muestra 3D'))):
            o.paste(rot(fila(D,acc,[(d,i)],120,140,30,0,4),t),(k*480,0))
        fr.append(o.convert('RGB'))
os.makedirs('fr',exist_ok=True); [f.save(f'fr/{i:04d}.png') for i,f in enumerate(fr)]
apila([fila(D,acc,[(d,i) for i in range(0,n,max(1,n//8))][:8],100,118,14,0,2) for acc,d,n in (('caminar','so',12),('correr','so',12),('atacar','se',12),('morir','s',22)) for D in ('antes','a_3')]).save('mov.png')
