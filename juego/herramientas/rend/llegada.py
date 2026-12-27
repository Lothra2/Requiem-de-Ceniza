# llegada.py <perfil.json> [ms=60] [filas=16]: los cuadros largos recién llegado a una zona (`viajes.cjs` con LLEGADA y MIRA=llegada_marca.js), en orden, con lo que gasta cada uno
import json,sys,collections
P=json.load(open(sys.argv[1])); MS=float(sys.argv[2]) if len(sys.argv)>2 else 60; FIL=int(sys.argv[3]) if len(sys.argv)>3 else 16; N={n['id']:n for n in P['nodes']}; pad={}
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
F=[];act=None;k=0
for s,d in zip(P['samples'],P['timeDeltas']):
    c=cadena(s); j=any(x.startswith('cuadroJugando') for x in c)
    if j:
        if act is None: act=[0,collections.Counter(),collections.Counter(),k]; k+=1
        act[0]+=d
        for n in c: act[1][n]+=d
        act[2][nom(s)]+=d
    elif act is not None: F.append(act); act=None
F=[f for f in F if f[0]>1500]
print('cuadros jugando',len(F),'largos',sum(1 for f in F if f[0]>MS*1000))
fuera=('cuadroJugando','cuadroSeguro','cuadro ','paso ','(root)','anon llegada_marca','anon :','medir ','anon ')
for i,f in enumerate(F):
    if f[0]<MS*1000: continue
    print('--- cuadro %d: %.0f ms'%(i,f[0]/1000)); L=[(v,n) for n,v in f[1].most_common() if not n.startswith(fuera)][:FIL]
    for v,n in L: print('   %6.1f (propio %5.1f) %s'%(v/1000,f[2][n]/1000,n))
