import json,sys,math,collections
f=sys.argv[1]; d=json.load(open(f))['datos']
H=[x['h'] for x in d]
print('cuadros de video',len(d))
# tramos por acción (visto)
def runs(seq):
    out=[];cur=None
    for k,x in enumerate(seq):
        if cur and cur[0]==x: cur[2]+=1
        else: cur=[x,k,1]; out.append(cur)
    return out
acc=[(h['v'][0] if h['v'] else h['acc']) for h in H]
tr=runs(acc)
print('tramos (acción visto, desde, cuadros):',[(a[0][:5],a[1],a[2]) for a in tr])
# por acción: n de cuadros en el atlas y velocidad de cuadros mostrados
cnt=collections.defaultdict(lambda:[0,0,set()])
for h in H:
    if h['v']:
        a=h['v'][0]; cnt[a][0]+=1; cnt[a][1]=h['v'][2]; cnt[a][2].add(h['v'][1])
for a,(n,tot,s) in cnt.items(): print(a,'cuadros de video',n,'n atlas',tot,'distintos vistos',len(s))
# velocidad real en casillas/s al caminar / correr y cambios de cuadro por segundo
for A in ['caminar','correr']:
    seg=[(i,h) for i,h in enumerate(H) if h['v'] and h['v'][0]==A]
    if len(seg)<10: continue
    dist=sum(math.hypot(seg[k][1]['x']-seg[k-1][1]['x'],seg[k][1]['y']-seg[k-1][1]['y']) for k in range(1,len(seg)) if seg[k][0]-seg[k-1][0]==1)
    tt=sum(1 for k in range(1,len(seg)) if seg[k][0]-seg[k-1][0]==1)/25
    cam=sum(1 for k in range(1,len(seg)) if seg[k][0]-seg[k-1][0]==1 and seg[k][1]['v'][1]!=seg[k-1][1]['v'][1])
    rep=[]; run=1
    for k in range(1,len(seg)):
        if seg[k][0]-seg[k-1][0]==1 and seg[k][1]['v'][1]==seg[k-1][1]['v'][1]: run+=1
        else:
            if run>1: rep.append(run)
            run=1
    print(A,'vel %.2f casillas/s'%(dist/tt),'cambios de cuadro/s %.1f'%(cam/tt),'repeticiones >2 cuadros:',sum(1 for r in rep if r>2),'máx repetido',max(rep) if rep else 1)
# rumbos vistos al caminar
ds=collections.Counter(h['dir'] for h in H if h['v'] and h['v'][0] in('caminar','correr'))
print('rumbos (dir 8):',dict(ds))
