# arbol.py <perfil.json> <raiz> <prof> <min%>: el árbol de llamadas desde una función, juntando nodos iguales, en % del tiempo ocupado
import json,sys,collections
P=json.load(open(sys.argv[1])); raiz=sys.argv[2]; prof=int(sys.argv[3]); mn=float(sys.argv[4])
N={n['id']:n for n in P['nodes']}; t=collections.Counter()
for s,d in zip(P['samples'],P['timeDeltas']): t[s]+=d
T=sum(v for k,v in t.items() if N[k]['callFrame']['functionName']!='(idle)')
def nom(n):
    c=n['callFrame']; return (c['functionName'] or 'anon')+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)
sys.setrecursionlimit(100000); tot={}
def suma(i):
    v=t.get(i,0)+sum(suma(c) for c in N[i].get('children',[])); tot[i]=v; return v
suma(P['nodes'][0]['id'])
def ver(ids,niv):
    g=collections.defaultdict(list)
    for i in ids:
        for c in N[i].get('children',[]): g[nom(N[c])].append(c)
    prop=sum(t.get(i,0) for i in ids)
    L=sorted(((sum(tot[c] for c in cs),k,cs) for k,cs in g.items()),reverse=True)
    if 100*prop/T>=mn: print('  '*niv+f'{100*prop/T:5.2f}% (propio)')
    for v,k,cs in L:
        if 100*v/T<mn: break
        print('  '*niv+f'{100*v/T:5.2f}% {k}')
        if niv<prof: ver(cs,niv+1)
R=[i for i,n in N.items() if n['callFrame']['functionName']==raiz]
print(f'ocupado {T/1000:.0f} ms, {raiz}: {100*sum(tot[i] for i in R)/T:.1f}%'); ver(R,1)
