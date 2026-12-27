# quien.py <perfil.json> <funcion> [top]: quién llama a esa función y cuánto pesa cada camino, en % del total
import json,sys,collections
P=json.load(open(sys.argv[1])); f=sys.argv[2]; top=int(sys.argv[3]) if len(sys.argv)>3 else 25
N={n['id']:n for n in P['nodes']}; pad={}
for n in P['nodes']:
    for c in n.get('children',[]): pad[c]=n['id']
t=collections.Counter(); 
for s,d in zip(P['samples'],P['timeDeltas']): t[s]+=d
T=sum(t.values()); idle=sum(v for k,v in t.items() if N[k]['callFrame']['functionName'] in('(idle)',)); T-=idle
def nom(i):
    c=N[i]['callFrame']; return (c['functionName'] or 'anon')+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)
r=collections.Counter()
for i,v in t.items():
    if N[i]['callFrame']['functionName']!=f: continue
    p=pad.get(i); cam=[]
    while p and len(cam)<3:
        n=nom(p); 
        if 'imagen_cerrada' not in n and 'luz_gpu.ts' not in n or len(cam)==0 and False: cam.append(n)
        p=pad.get(p)
    r[' < '.join(cam)]+=v
print('total ocupado ms',T/1000)
for k,v in r.most_common(top): print(f'{100*v/T:6.2f}% {k}')
