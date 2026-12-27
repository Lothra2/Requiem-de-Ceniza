# exceso.py <perfil.json> [pct=10] [filas=45]: junta los cuadros más largos (el pct % de arriba) y dice qué funciones gastan en ellos MÁS que en un cuadro normal, en ms por cuadro (y cuánto es propio)
import json,sys,collections
P=json.load(open(sys.argv[1])); PCT=float(sys.argv[2]) if len(sys.argv)>2 else 10; FIL=int(sys.argv[3]) if len(sys.argv)>3 else 45; N={n['id']:n for n in P['nodes']}; pad={}
for n in P['nodes']:
    for c in n.get('children',[]): pad[c]=n['id']
def nom(i): c=N[i]['callFrame']; return (c['functionName'] or 'anon')+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)
cad={}
def cadena(i):
    if i in cad: return cad[i]
    r=[];p=i;v=set()
    while p:
        n=nom(p)
        if n not in v: v.add(n); r.append(n)
        p=pad.get(p)
    cad[i]=r; return r
raiz={i for i,n in N.items() if n['callFrame']['functionName']=='cuadroSeguro'}; dentro={}
def en(i):
    if i in dentro: return dentro[i]
    p=i;r=False
    while p:
        if p in raiz: r=True;break
        p=pad.get(p)
    dentro[i]=r; return r
F=[];act=None
for s,d in zip(P['samples'],P['timeDeltas']):
    if en(s):
        if act is None: act=[0,collections.Counter(),collections.Counter()]
        act[0]+=d
        for n in cadena(s): act[1][n]+=d
        act[2][nom(s)]+=d
    elif act is not None: F.append(act); act=None
F=[f for f in F if f[0]>1500]; F.sort(key=lambda f:f[0]); n=len(F); largos=F[int(n*(1-PCT/100)):]; medio=F[n//4:3*n//4]
print('cuadros',n,'mediana %.1f p90 %.1f p95 %.1f p99 %.1f'%tuple(F[min(n-1,int(n*q))][0]/1000 for q in (.5,.9,.95,.99)),'| largos',len(largos),'media %.1f contra %.1f'%(sum(f[0] for f in largos)/len(largos)/1000,sum(f[0] for f in medio)/len(medio)/1000))
def junta(L,k):
    c=collections.Counter()
    for f in L:
        for a,b in f[k].items(): c[a]+=b
    return c
T1,T0=junta(largos,1),junta(medio,1); S1,S0=junta(largos,2),junta(medio,2); R=[]
for k,v in T1.items():
    e=(v/len(largos)-T0[k]/len(medio))/1000; p=(S1[k]/len(largos)-S0[k]/len(medio))/1000
    R.append((e,p,v/len(largos)/1000,k))
R.sort(reverse=True); print('  más   propio  total  función'); 
for e,p,t,k in R[:FIL]: print('%6.2f %6.2f %6.2f  %s'%(e,p,t,k))
