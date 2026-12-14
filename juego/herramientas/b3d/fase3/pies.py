import json,sys,statistics as st
B=json.load(open('juego/public_prueba/mov/b/manifiesto.json'))
def medir(id,acc):
    fr=B['pies'][id][acc]; n=len(fr)
    # cada cuadro: lista de pies [x0,y0,z0,x,y,z]
    nf=len(fr[0])
    X=[[f[k][3] for k in range(nf)] for f in fr]; Z=[[f[k][5] for k in range(nf)] for f in fr]
    bajos=sorted(min(z) for z in Z); tope=bajos[n//4]+1.3
    plant=[]
    for i in range(n):
        s=set()
        for k in range(nf):
            if Z[i][k]<=tope: s.add(k)
        plant.append(s)
    d=[]
    for i in range(n):
        j=(i+1)%n; c=[X[i][k]-X[j][k] for k in plant[i]&plant[j]]
        d.append(c[0] if c else None)
    v=[x for x in d if x is not None and x>0]
    media=sum(v)/len(v); stride=sum(max(0,x) if x is not None else media for x in d)
    vb=stride/n
    desl=[abs((x if x is not None else media)-vb) for x in d]
    sin=sum(1 for x in d if x is None)
    return n,stride,vb,max(desl)/vb,sum(desl)/len(desl)/vb,sin
print('cuerpo accion cuadros zancada(u) ritmo medio(u/cuadro) deslizMax% deslizMedio% cuadrosSinPie')
for id in ['templario','berserker','arcanista','zombi','esqueleto','diablillo']:
    if id not in B['pies']: print(id,'sin pies'); continue
    for acc in B['pies'][id]:
        try:
            n,s,vb,mx,me,sn=medir(id,acc); print(id,acc,n,round(s,1),round(vb,2),round(mx*100),round(me*100),sn)
        except Exception as e: print(id,acc,'err',e)
