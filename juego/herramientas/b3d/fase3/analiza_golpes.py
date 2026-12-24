import json,sys,collections
def runs(seq):
    out=[];cur=None
    for k,x in enumerate(seq):
        if cur and cur[0]==x: cur[2]+=1
        else: cur=[x,k,1]; out.append(cur)
    return out
for fn in sys.argv[1:]:
    d=json.load(open(fn)); print('=====',fn.split('/')[-1])
    for fase,q,o in [('heroe_pega','m','h'),('monstruo_pega','h','m')]:
        f=[x for x in d if x['fase']==fase]
        # víctima q: reacciones
        acc=[x[q]['acc'] for x in f]; tr=runs(acc)
        her=[t for t in tr if t[0]=='herido']
        ata=[x[o]['acc'] for x in f]; ta=[t for t in runs(ata) if t[0]=='atacar']
        # golpes que conectan: contar ataques del agresor
        print(fase,'| ataques del agresor:',len(ta),'dur cuadros',[t[2] for t in ta[:4]],'| reacciones herido de la víctima:',len(her),'dur',[t[2] for t in her[:4]])
        cg=[x['cong'] for x in f]; print('   congelado: cuadros con >0:',sum(1 for c in cg if c>0),'máx %.3f'%max(cg),'veces',sum(1 for i in range(1,len(cg)) if cg[i]>0 and cg[i-1]==0))
        # vida bajada de la víctima: nº de golpes
        vv=[x[q]['vida'] for x in f]; gol=sum(1 for i in range(1,len(vv)) if vv[i]<vv[i-1]); print('   golpes recibidos (bajas de vida):',gol)
        # desplazamiento de la víctima (empuje)
        xs=[(x[q]['x'],x[q]['y']) for x in f]; mx=max(((a[0]-xs[0][0])**2+(a[1]-xs[0][1])**2)**.5 for a in xs); print('   desplazamiento máx de la víctima: %.2f casillas'%mx)
        # cuadros distintos vistos del herido
        print('   v herido:',[ (x[q]['v'][1],x[q]['v'][4]) for x in f if x[q]['acc']=='herido'][:14])
