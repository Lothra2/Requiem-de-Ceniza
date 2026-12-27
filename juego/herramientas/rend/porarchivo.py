# porarchivo.py <perfil.json> [top] [top_func]: % del tiempo ocupado por archivo y por función (lo nativo se le carga a la función de JS que lo llamó)
import json,sys,collections
P=json.load(open(sys.argv[1])); top=int(sys.argv[2]) if len(sys.argv)>2 else 30; tf=int(sys.argv[3]) if len(sys.argv)>3 else 40
N={n['id']:n for n in P['nodes']}; pad={}
for n in P['nodes']:
    for c in n.get('children',[]): pad[c]=n['id']
t=collections.Counter()
for s,d in zip(P['samples'],P['timeDeltas']): t[s]+=d
T=sum(v for k,v in t.items() if N[k]['callFrame']['functionName']!='(idle)')
A=collections.Counter(); F=collections.Counter()
for i,v in t.items():
    if N[i]['callFrame']['functionName']=='(idle)': continue
    p=i
    while p and (not N[p]['callFrame']['url'] or 'imagen_cerrada' in N[p]['callFrame']['url'] or 'luz_gpu' in N[p]['callFrame']['url'] and N[p]['callFrame']['functionName'] in('x.restore','x.save','x.setTransform')): p=pad.get(p)
    if not p: A[N[i]['callFrame']['functionName']]+=v; F[N[i]['callFrame']['functionName']]+=v; continue
    c=N[p]['callFrame']; f=c['url'].split('/')[-1].split('?')[0]; A[f]+=v; F[(c['functionName'] or 'anon')+' '+f+':'+str(c['lineNumber']+1)]+=v
print(f'ocupado {T/1000:.0f} ms'); 
a=[f'{100*v/T:5.2f}% {k}' for k,v in A.most_common(top)]; b=[f'{100*v/T:5.2f}% {k}' for k,v in F.most_common(tf)]
for i in range(max(len(a),len(b))): print((a[i] if i<len(a) else '').ljust(40), b[i] if i<len(b) else '')
