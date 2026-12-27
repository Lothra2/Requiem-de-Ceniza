import json,collections,sys
T=json.load(open(sys.argv[1])); hil={}
for e in T:
    if e.get('ph')=='M' and e['name']=='thread_name': hil[(e['pid'],e['tid'])]=e['args']['name']
cu=collections.Counter(e['pid'] for e in T if e.get('ph')=='X' and e['name']=='FireAnimationFrame'); pid=cu.most_common(1)[0][0]
n=sum(1 for e in T if e.get('ph')=='X' and e['pid']==pid and e['name']=='FireAnimationFrame' and e.get('tdur',0)>800)
L=[e for e in T if e.get('ph')=='X' and hil.get((e['pid'],e['tid']))==sys.argv[2]]; L.sort(key=lambda e:(e['ts'],-e['dur']))
tot=collections.Counter(); cnt=collections.Counter(); pila=[]; prop=collections.Counter()
for e in L:
    while pila and pila[-1]['ts']+pila[-1]['dur']<=e['ts']: pila.pop()
    if pila: prop[pila[-1]['name']]-=e.get('tdur',0)
    prop[e['name']]+=e.get('tdur',0); tot[e['name']]+=e.get('tdur',0); cnt[e['name']]+=1; pila.append(e)
print('cuadros',n, sys.argv[2])
for k,v in prop.most_common(int(sys.argv[3])): print(f'{v/1000/n:7.2f} propio {tot[k]/1000/n:7.2f} total  x{cnt[k]/n:6.1f} {k}')
