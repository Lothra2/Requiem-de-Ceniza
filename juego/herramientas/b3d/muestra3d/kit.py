import bpy
import numpy as np, json, math
from mathutils import Vector as V, Quaternion
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
D=np.load('w/base.npz'); CO=D['co'].astype(float); NO=D['no'].astype(float); FA=D['F']; W=D['W']; GV=list(D['gv']); PJ=json.load(open('w/pose.json')); R=PJ['R']
gi={g:i for i,g in enumerate(GV)}
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
def _h(i): 
    x=np.sin(i@np.array([127.1,311.7,74.7]))*43758.5453; return x-np.floor(x)
def ruido(p,e=1.0,s=0.0):
    p=np.asarray(p,float)*e+s*np.array([3.1,7.7,1.3]); i=np.floor(p); f=p-i; f=f*f*(3-2*f); o=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                o=o+_h(i+np.array([a,b,c]))*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
    return o*2-1
def fbm(p,e=1.0,s=0,n=3): return sum(ruido(p,e*2**k,s+k)*.5**k for k in range(n))/1.75
armw=sum(W[:,gi[k+s]] for k in ('ua_','la_','ha_') for s in 'lr'); legw=sum(W[:,gi[k+s]] for k in ('th_','ca_','fo_') for s in 'lr')
ft=armw[FA].max(1)<.4; TOR=BVHTree.FromPolygons([V(c) for c in CO],[list(map(int,f)) for f in FA[ft]])
CUE=BVHTree.FromPolygons([V(c) for c in CO],[list(map(int,f)) for f in FA])
def kd(ix): 
    k=KDTree(len(ix)); [k.insert(V(CO[i]),int(i)) for i in ix]; k.balance(); return k
KT=kd(np.where(armw<.35)[0]); KA=kd(range(len(CO)))
def pesos(P,k=KA,n=6):
    o=np.zeros((len(P),W.shape[1]))
    for j,p in enumerate(P):
        for (_,i,d) in k.find_n(V(p),n): o[j]+=W[i]/(d+.004)
    return o/o.sum(1,keepdims=True)
def fijo(n,b): o=np.zeros((n,W.shape[1])); o[:,gi[b]]=1; return o
def yc(z): return np.interp(z,[.5,.9,1.05,1.2,1.4,1.55,1.7],[.0,-.01,-.035,-.03,-.0,.0,-.04])
PIEZAS=[]
def normales(P,F):
    n=np.zeros_like(P)
    for f in F:
        a=P[f[0]]; 
        for k in range(1,len(f)-1):
            c=np.cross(P[f[k]]-a,P[f[k+1]]-a)
            for q in (f[0],f[k],f[k+1]): n[q]+=c
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def pon(nom,P,F,mat,tono=0,fl=0,w=None,plano=False,tcara=None,mcara=None):
    P=np.asarray(P,float); F=[list(map(int,f)) for f in F]; tono=np.broadcast_to(np.asarray(tono,float),(len(P),)).copy()
    if w is None: w=pesos(P)
    elif isinstance(w,str): w=pesos(P,KT) if w=='torso' else fijo(len(P),w)
    d=dict(nom=nom,P=P,F=F,mat=mat,t=tono,fl=fl,w=np.asarray(w),plano=plano,N=normales(P,F),mcara=mcara); PIEZAS.append(d); return d
def vecinos(n,F):
    a=[];b=[]
    for f in F:
        m=len(f)
        for k in range(m): a+= [f[k],f[(k+1)%m]]; b+=[f[(k+1)%m],f[k]]
    return np.array(a),np.array(b)
def suave(P,F,it=5,l=.5,mask=None):
    a,b=vecinos(len(P),F); c=np.bincount(a,minlength=len(P)).astype(float)[:,None]; c[c==0]=1
    for _ in range(it):
        s=np.stack([np.bincount(a,P[b,k],minlength=len(P)) for k in range(3)],1)/c; d=(s-P)*l
        P=P+(d if mask is None else d*mask[:,None])
    return P
def concha(mask,of,it=0,extra=None):
    """la piel de una región corrida hacia afuera: devuelve P,F,W,idx"""
    m=mask[FA].all(1); f=FA[m]; ix=np.unique(f); r=-np.ones(len(CO),int); r[ix]=range(len(ix)); F=r[f]
    P=CO[ix]; N=NO[ix]
    if it: P=suave(P,F,it); N=normales(P,F)
    o=of(CO[ix]) if callable(of) else of
    P=P+N*np.reshape(o,(-1,1)) if np.ndim(o) else P+N*o
    return P,F,W[ix],ix,N
def rejilla(nu,nv,cierra=False):
    F=[]
    for v in range(nv-1):
        for u in range(nu if cierra else nu-1): u2=(u+1)%nu; F.append([v*nu+u,v*nu+u2,(v+1)*nu+u2,(v+1)*nu+u])
    return F
def curva(pts,n):
    p=np.asarray(pts,float); m=len(p); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for t in np.linspace(0,m-1-1e-9,n):
        i=int(t); u=t-i; a,b,c,d=q[i],q[i+1],q[i+2],q[i+3]; o.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o)
def tubo(C,r,ns=8,aplasta=1.0,up=None,tapa=True):
    """tubo por la curva C con radio r(t) (número o arreglo); aplasta achica el grueso en la dirección up"""
    C=np.asarray(C,float); n=len(C); r=np.broadcast_to(np.asarray(r,float),(n,)); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; P=[]
    u0=np.array([0,0,1.]) if up is None else None
    for i in range(n):
        u=(up[i] if np.ndim(up)==2 else np.asarray(up,float)) if up is not None else u0
        if abs(np.dot(u,T[i]))>.95 and up is None: u=np.array([0,1.,0])
        u=u-T[i]*np.dot(u,T[i]); u/=np.linalg.norm(u)+1e-9; s=np.cross(T[i],u)
        for k in range(ns): a=2*math.pi*k/ns; P.append(C[i]+r[i]*(math.cos(a)*s+math.sin(a)*u*aplasta))
    F=rejilla(ns,n,True); F=[f[::-1] for f in F]
    if tapa: F+= [list(range(ns)),[ (n-1)*ns+k for k in range(ns)][::-1]]
    return np.array(P),F
def torno(perfil,ns=14):
    """perfil [(r,z)] de abajo arriba"""
    P=[(r*math.cos(2*math.pi*k/ns),r*math.sin(2*math.pi*k/ns),z) for r,z in perfil for k in range(ns)]
    return np.array(P),rejilla(ns,len(perfil),True)
def caja(sx,sy,sz,b=.15,n=5):
    """caja de cantos redondos (superelipsoide)"""
    P=[];nu=20;nv=11
    for v in range(nv):
        f=-math.pi/2+math.pi*v/(nv-1)
        for u in range(nu):
            a=2*math.pi*u/nu; c=lambda x:math.copysign(abs(x)**b,x)
            P.append((sx/2*c(math.cos(f))*c(math.cos(a)),sy/2*c(math.cos(f))*c(math.sin(a)),sz/2*c(math.sin(f))))
    return np.array(P),rejilla(nu,nv,True)
def mueve(P,pos=(0,0,0),rot=(0,0,0),marco=None):
    P=np.asarray(P,float); a,b,c=np.radians(rot); 
    Rx=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);Ry=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]);Rz=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]])
    P=P@(Rz@Ry@Rx).T
    if marco is not None: P=P@np.asarray(marco)   # filas: ejes x,y,z del objeto en el mundo
    return P+np.asarray(pos)
def marco(ade,arr=(0,0,1)):
    """ejes para algo pegado a una superficie: -y del objeto mira a `ade`"""
    y=-np.asarray(ade,float); y/=np.linalg.norm(y); z=np.asarray(arr,float); z=z-y*z.dot(y); z/=np.linalg.norm(z); x=np.cross(y,z); return np.array([x,y,z])
class Capa:
    """superficie contra la que se apoya lo que viene (BVH de lo que ya hay)"""
    def __init__(s): s.P=[];s.F=[];s.b=None
    def mas(s,P,F): k=sum(len(p) for p in s.P); s.P.append(np.asarray(P)); s.F+=[[k+i for i in f] for f in F]; s.b=None
    def bvh(s):
        if s.b is None: s.b=BVHTree.FromPolygons([V(p) for q in s.P for p in q],s.F)
        return s.b
    def afuera(s,z,ang,base=None,lim=.5):
        """radio de lo más afuera que hay a esa altura (ángulo 0 = adelante, + hacia su izquierda)"""
        c=V((0,float(yc(z)),z)); d=V((math.sin(ang),-math.cos(ang),0)); r=0; o=c.copy(); t=0
        for _ in range(12):
            h=s.bvh().ray_cast(o,d,lim-t)
            if h[0] is None: break
            t+=h[3]+1e-4; r=t; o=c+d*t
        return r
