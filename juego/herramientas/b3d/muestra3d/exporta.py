# oclusión por vértice, pose T del juego y archivo para el pintor
import bpy,pickle,sys,json; sys.path.insert(0,'w'); from kit import *
ps=pickle.load(open('w/piezas.pkl','rb')); AO=float(sys.argv[1]) if len(sys.argv)>1 else .30
tot=np.vstack([p['P'] for p in ps]); k=0; F=[]
for p in ps: F+=[[k+i for i in f] for f in p['F']]; p['k']=k; k+=len(p['P'])
b=BVHTree.FromPolygons([V(q) for q in tot],F); N=np.vstack([p['N'] for p in ps])
rg=np.random.default_rng(3); d=rg.normal(size=(18,3)); d/=np.linalg.norm(d,axis=1)[:,None]; oc=np.zeros(len(tot))
for i,(p,n) in enumerate(zip(tot,N)):
    h=0; q=d+n*1.05; q/=np.linalg.norm(q,axis=1)[:,None]; o=V(p+n*.004)
    for e in q:
        r=b.ray_cast(o,V(e),.16)
        if r[0] is not None: h+=1-r[3]/.16*.7
    oc[i]=h/len(q)
np.save('w/ao.npy',oc); print('ao',oc.mean(),np.percentile(oc,[10,50,90]))
# manos del maniquí, engrosadas en guante
M=np.load('w/man.npz',allow_pickle=True); G=list(M['G']); hm=[i for i,g in enumerate(G) if any(g.startswith(q) for q in('hand_','index','middle','ring','pinky','thumb'))]
mk=M['W'][:,hm].sum(1)>.5; f=[list(q) for q in M['F'] if mk[list(q)].all()]; ix=np.unique([i for q in f for i in q]); re_={i:j for j,i in enumerate(ix)}; f=[[re_[i] for i in q] for q in f]; P=M['co'][ix]; Nn=normales(P,f)
P=suave(P,f,2,.4); MP=P+Nn*.0065; MN=normales(MP,f)
MA={'pelvis':'pelvis','chest':'spine_03','neck':'neck_01','head':'Head','ua_':'upperarm_','la_':'lowerarm_','ha_':'hand_','th_':'thigh_','ca_':'calf_','fo_':'foot_'}
HU=G[:]; POS=np.array([PJ['pose'][g] for g in GV]); out=[]
for g in ('spine_01','spine_02'): assert g in HU
def huesos(w,P):
    o=np.zeros((len(P),len(HU)))
    for i,g in enumerate(GV):
        if g=='spine': u=ss(1.08,1.30,P[:,2]); o[:,HU.index('spine_01')]+=w[:,i]*(1-u); o[:,HU.index('spine_02')]+=w[:,i]*u; continue
        n=MA.get(g) or MA[g[:3]]+g[3:]; 
        if n.startswith('foot'): u=ss(-.05,-.10,P[:,1]); o[:,HU.index(n)]+=w[:,i]*(1-u); o[:,HU.index('ball_'+n[-1])]+=w[:,i]*u; continue
        o[:,HU.index(n)]+=w[:,i]
    return o
mats=[];vP=[];vN=[];vM=[];vT=[];vL=[];vI=[];vW=[]
def mete(P,N,F,mc,t,fl,H):
    ii=np.argsort(-H,1)[:,:4]; ww=np.take_along_axis(H,ii,1); ww/=ww.sum(1,keepdims=True)
    for f,m in zip(F,mc):
        if m not in mats: mats.append(m)
        for a in range(1,len(f)-1):
            for q in (f[0],f[a],f[a+1]): vP.append(P[q]);vN.append(N[q]);vM.append(mats.index(m));vT.append(t[q]);vL.append(fl);vI.append(ii[q]);vW.append(ww[q])
for p in ps:
    oq=oc[p['k']:p['k']+len(p['P'])]; tap=[oq[f].min()>.995 for f in p['F']]; p['mcara']=[m for m,q in zip(p['mcara'] or [p['mat']]*len(p['F']),tap) if not q]; p['F']=[f for f,q in zip(p['F'],tap) if not q]; X=(p['w']@POS.reshape(len(GV),16)).reshape(-1,4,4); P=np.einsum('nij,nj->ni',X[:,:3,:3],p['P'])+X[:,:3,3]; Nr=np.einsum('nij,nj->ni',X[:,:3,:3],p['N']); Nr/=np.linalg.norm(Nr,axis=1,keepdims=True)+1e-9
    t=p['t']-(0 if p['fl']&2 else AO)*(oc[p['k']:p['k']+len(P)]-.35); mete(P,Nr,p['F'],p['mcara'] or [p['mat']]*len(p['F']),t,p['fl'],huesos(p['w'],p['P']))
wh=M['W'][ix]; dn=np.array([0,0,1.]); t=.05+.09*fbm(MP,60,3)-.10*ss(.2,-.5,MN[:,2]); mete(MP,MN,f,['b_aq_guante']*len(f),t,0,wh)
P=np.array(vP);N=np.array(vN); z=lambda a:np.c_[a[:,0],a[:,2],-a[:,1]]  # blender → three
json.dump({'mats':mats,'huesos':HU,'n':len(P)},open('w/alquimista3d.json','w'))
with open('w/alquimista3d.bin','wb') as fh:
    for a,ty in ((z(P),'f4'),(z(N),'f4'),(vW,'f4'),(vT,'f4'),(vI,'u2'),(vM,'u1'),(vL,'u1')): fh.write(np.asarray(a).astype(ty).tobytes())
print(len(P)//3,'triángulos',mats)
