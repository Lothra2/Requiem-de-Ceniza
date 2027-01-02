# retiene.py <foto.heapsnapshot> [clase]: por dónde sigue vivo cada objeto de esa clase (Mundo3D). Busca el camino más corto desde la raíz, corta el último eslabón de módulo y vuelve a buscar, hasta que no quede ninguno
import sys, json, re, numpy as np
from collections import deque
F=sys.argv[1]; CL=sys.argv[2] if len(sys.argv)>2 else 'Mundo3D'
b=open(F,'rb').read(); i=b.index(b'"nodes":['); meta=json.loads(b[:i].rstrip().rstrip(b',')+b'}')['snapshot']['meta']
def nums(tag,des):
    a=b.index(tag,des)+len(tag); z=b.index(b']',a); return np.fromstring(b[a:z].replace(b'\n',b''),dtype=np.int64,sep=','),z
N,z=nums(b'"nodes":[',i-1); E,z=nums(b'"edges":[',z); s=b.index(b'"strings":[',z); S=json.loads(b[s+10:b.rindex(b']')+1]); del b
nf=meta['node_fields']; ef=meta['edge_fields']; nt=meta['node_types'][0]; et=meta['edge_types'][0]; n=len(nf); e=len(ef); N=N.reshape(-1,n); E=E.reshape(-1,e); print('nodos',len(N),'aristas',len(E))
iT,iN,iC,iS=nf.index('type'),nf.index('name'),nf.index('edge_count'),nf.index('self_size'); ini=np.concatenate([[0],np.cumsum(N[:,iC])]); to=E[:,2]//n
debil=et.index('weak'); obj=nt.index('object'); metas=[k for k in range(len(N)) if N[k,iT]==obj and S[N[k,iN]]==CL]; print(CL,'vivos:',len(metas))
cort=set()
def zona(k):
    for a in range(ini[k],ini[k+1]):
        if et[E[a,0]]=='property' and S[E[a,1]]=='z':
            q=to[a]
            for c in range(ini[q],ini[q+1]):
                if et[E[c,0]]=='property' and S[E[c,1]]=='id': return S[N[to[c],iN]]
    return '?'
Z={k:zona(k) for k in metas}; print(list(Z.values()))
def nom(a): t=et[E[a,0]]; return ('['+str(E[a,1])+']') if t in('element','hidden') else S[E[a,1]]
import numba as nb
@nb.njit(cache=True)
def bfs(nn,ini,to,tipo,debil,cortada,pad,ari):
    pad[:]=-1; q=np.empty(nn,np.int64); h=0; t=1; q[0]=0; pad[0]=0
    while h<t:
        u=q[h]; h+=1
        for a in range(ini[u],ini[u+1]):
            if tipo[a]==debil or cortada[a]: continue
            v=to[a]
            if pad[v]<0: pad[v]=u; ari[v]=a; q[t]=v; t+=1
    return t
pad=np.empty(len(N),np.int64); ari=np.zeros(len(N),np.int64); cortada=np.zeros(len(E),np.bool_); ahora=sys.argv[3] if len(sys.argv)>3 else None
for vuelta in range(60):
    bfs(len(N),ini,to,E[:,0].copy(),debil,cortada,pad,ari); vivos=[k for k in metas if pad[k]>=0 and Z[k]!=ahora]
    if not vivos: print('ya no queda ninguno'); break
    # el más corto de todos
    mejor=None
    for k in vivos:
        c=[]; u=k
        while u!=0: c.append(ari[u]); u=pad[u]
        c.reverse()
        if mejor is None or len(c)<len(mejor[1]): mejor=(k,c)
    k,c=mejor; txt=[]; corte=None
    for a in c:
        v=to[a]; txt.append(f"{nom(a)}:{S[N[v,iN]][:40]}")
    # el eslabón que se corta: la última arista de contexto (variable de módulo) antes de llegar; si no hay, la última
    for a in c:
        t=et[E[a,0]]
        if t=='context': corte=a
    if corte is None: corte=c[-1]
    print(f"{vuelta+1:2d}. {Z[k]:12s} por «{nom(corte)}»   {' > '.join(txt[-9:])}"); cortada[corte]=True
