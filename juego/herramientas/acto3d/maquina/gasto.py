import sys,re,os,glob,json,collections
# gasto.py <yo|ellos> <desde> <hasta>   (UTC, 2027-01-01T20 2027-01-02T00): en qué se van los créditos, estimado con los pesos de siempre (escribir 1,25, releer 0,1, contestar 5). Correr los dos modos a la vez, tarda menos de un minuto
R=max(glob.glob('/root/.claude/projects/-home-user/*.jsonl'),key=os.path.getsize)[:-6]
D0,D1=sys.argv[2],sys.argv[3]
ts=re.compile(rb'"timestamp":"(2026-[0-9T:\-]+)'); mid=re.compile(rb'"id":"(msg_[A-Za-z0-9]+)"'); us=re.compile(rb'"usage":\{')
def num(b,k):
    m=re.search(rb'"'+k+rb'":(\d+)',b); return int(m.group(1)) if m else 0
def lee(f,desde=0):
    U={}
    with open(f,'rb',buffering=1<<22) as h:
        if desde: h.seek(desde); h.readline()
        for l in h:
            if b'"type":"assistant"' not in l or b'"usage":{' not in l: continue
            t=ts.search(l[-4000:]) or ts.search(l[:4000]) or ts.search(l)
            if not t: continue
            t=t.group(1).decode()
            if t<D0 or t>D1: continue
            i=mid.search(l); i=i.group(1) if i else l[:80]
            b=l[us.search(l).start():][:900]
            v=(num(b,b'input_tokens'),num(b,b'cache_creation_input_tokens'),num(b,b'cache_read_input_tokens'),num(b,b'output_tokens'))
            if i not in U or v[3]>=U[i][3]: U[i]=v
    return U
modo=sys.argv[1]
if modo=='yo':
    f=R+'.jsonl'; n=os.path.getsize(f); fs=[(f,max(0,n-2200*1024*1024))]
else: fs=[(f,0) for f in glob.glob(R+'/subagents/**/*.jsonl',recursive=True) ]
T=[0,0,0,0]; N=0; filas=[]
for f,d in fs:
    U=lee(f,d); s=[sum(v[k] for v in U.values()) for k in range(4)]
    if not U: continue
    for k in range(4): T[k]+=s[k]
    N+=len(U); filas.append((s[0]+1.25*s[1]+0.1*s[2]+5*s[3],len(U),s,os.path.basename(f)))
peso=[T[0],1.25*T[1],0.1*T[2],5*T[3]]; tot=sum(peso) or 1
print(modo,'archivos',len(filas),'mensajes',N,'millones entrada/escribe/lee/salida',[round(x/1e6,1) for x in T],'peso %',[round(100*x/tot) for x in peso],'total ponderado',round(tot/1e6,1))
if modo!='yo':
    filas.sort(reverse=True); a=[x[0] for x in filas]; print('mayor',round(a[0]/1e6,1),'mediana',round(a[len(a)//2]/1e6,2),'los 10 mayores suman %',round(100*sum(a[:10])/tot), 'mensajes por ayudante mediana',sorted(x[1] for x in filas)[len(filas)//2])
