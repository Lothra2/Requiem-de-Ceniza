# tirones.py <perfil.json> <K>: los cuadros más largos, y qué funciones gastan en ellos MÁS de lo que gastan en un cuadro normal
import json,sys,collections
P=json.load(open(sys.argv[1])); K=int(sys.argv[2]); N={n['id']:n for n in P['nodes']}; pad={}
for n in P['nodes']:
    for c in n.get('children',[]): pad[c]=n['id']
def nom(i): c=N[i]['callFrame']; return (c['functionName'] or 'anon')+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)
cad={}
def cadena(i):
    if i in cad: return cad[i]
    r=[];p=i
    while p: r.append(p); p=pad.get(p)
    cad[i]=r; return r
raiz={i for i,n in N.items() if n['callFrame']['functionName']=='cuadroSeguro'}
t=P['startTime']; F=[]; act=None; ult=0
for s,d in zip(P['samples'],P['timeDeltas']):
    t+=d; c=cadena(s); en=any(x in raiz for x in c)
    if en:
        if act is None: act=[t,0,collections.Counter()]
        act[1]+=d; seen=set()
        for x in c:
            n=nom(x)
            if n not in seen: seen.add(n); act[2][n]+=d
    elif act is not None and (N[s]['callFrame']['functionName'] in ('(program)','(idle)') or True):
        F.append(act); act=None
F=[f for f in F if f[1]>1500]; F.sort(key=lambda f:f[1]); n=len(F); med=F[n//2][1]; print('cuadros',n,'mediana %.1f p95 %.1f p99 %.1f peor %.1f'%(med/1000,F[int(n*.95)][1]/1000,F[int(n*.99)][1]/1000,F[-1][1]/1000))
norm=collections.Counter()
for f in F[n//4:3*n//4]:
    for k,v in f[2].items(): norm[k]+=v
m=len(F[n//4:3*n//4])
ex=collections.Counter()
for f in F[-K:][::-1]:
    L=sorted(((v-norm[k]/m,k) for k,v in f[2].items()),reverse=True)
    print('%.0f ms: '%(f[1]/1000)+' | '.join('%s +%.0f'%(k,v/1000) for v,k in L if not k.startswith(('cuadroSeguro','cuadro ','paso ','medir','enMundo','anon main','dibujarMundo','(root)','anon :')) and v>2500)[:420])
