import sys; sys.path.insert(0,'w'); from kit import *
rg=np.random.default_rng(7)
x,y,z=CO.T; ax=abs(x)
ua=np.maximum(W[:,gi['ua_l']],W[:,gi['ua_r']]); la=np.maximum(W[:,gi['la_l']],W[:,gi['la_r']]); ha=np.maximum(W[:,gi['ha_l']],W[:,gi['ha_r']])
def eje(P,b0,b1,lado):
    a=np.array(R[b0+lado][0]); m=np.array(R[b0+lado][1]); c=np.array(R[b1+lado][1])
    P=np.asarray(P); t1=((P-a)@(m-a))/((m-a)@(m-a)); t2=((P-m)@(c-m))/((c-m)@(c-m)); return np.where(t1<1,np.minimum(t1,1),1+np.maximum(t2,0))
esB=armw>.45; tb=np.where(x>0,eje(CO,'ua_','la_','l'),eje(CO,'ua_','la_','r'))   # 0 hombro, 1 codo, 2 muñeca
tb=np.where(esB,tb,np.minimum(tb,0.0)); tp=np.where(x>0,eje(CO,'th_','ca_','l'),eje(CO,'th_','ca_','r'))
TC=Capa(); TC.mas(CO,FA[ft])
def pliegue_brazo(P,lado,am,s):
    """arrugas en anillo torcidas alrededor del codo y tensas arriba"""
    t=eje(P,'ua_','la_',lado); a=np.array(R['ua_'+lado][0]); q=P-a; an=np.arctan2(q[:,1],q[:,2])
    f=np.sin(t*26+2.2*np.sin(an+s)+1.4*ruido(P,14,s))*(.35+.65*ss(.35,.95,t)*(1-ss(1.15,1.5,t))); return am*(f+.35*fbm(P,30,s))
# ------------------------------------------------------------------ piel: cabeza, cuello, escote y antebrazos
m=((z>1.36)&(~esB)&(y<.1))|(z>1.55)|(esB&(tb>.92)&(tb<1.78))
P,F,w,ix,N=concha(m,0.0); 
sobra=(z[ix]<1.6)&(armw[ix]<.4); P=P-N*(.004*sobra)[:,None]
t=.06+.02*fbm(P,60,3); nz=np.exp(-((P[:,0]/.012)**2+((P[:,1]+.17)/.02)**2+((P[:,2]-1.68)/.02)**2)); t+=.10*nz
ojo=np.exp(-(((abs(P[:,0])-.036)/.018)**2+((P[:,2]-1.708)/.011)**2))*(P[:,1]<-.09); t-=.34*ojo
pom=np.exp(-(((abs(P[:,0])-.05)/.016)**2+((P[:,2]-1.672)/.014)**2))*(P[:,1]<-.07); t+=.07*pom
mc=['b_aq_piel']*len(F); cen=np.array([P[f].mean(0) for f in F])
for i,c in enumerate(cen):
    if abs(c[0])<.026 and 1.627<c[2]<1.645 and c[1]<-.135: mc[i]='b_aq_labio'
pon('piel',P,F,'b_aq_piel',t,4,w,mcara=mc)
for o in D['ojos']:
    c=(o[0]+o[1])/2; q,f=torno([(.0,-.0125),(.007,-.0105),(.0115,-.005),(.0125,0),(.0115,.005),(.007,.0105),(0,.0125)],12); pon('ojo',mueve(q,c),f,'cu_hueso',.05,1,'head')
    q,f=torno([(.0056,0),(.004,.002),(0,.0025)],10); pon('iris',mueve(q,c+np.array([0,-.0115,0]),(90,0,0)),f,'negro',.1,1,'head')
# ------------------------------------------------------------------ calzón
m=(z<1.0)&(tp<1.30)&(~esB); P,F,w,ix,N=concha(m,.010,3); T=tp[ix]
fl=np.sin(P[:,2]*62+2.5*ruido(P,9,1)+np.arctan2(P[:,1],abs(P[:,0])-.12)*1.0)*(ss(.75,1,T)*(1-ss(1.25,1.6,T))+.25)
P=P+N*(.006*fl+.010*ss(.7,1.05,T)*(1-ss(1.1,1.5,T))+.004*fbm(P,22,2))[:,None]; pon('calzon',P,F,'b_aq_pantalon',.08*fl+.05*fbm(P,18,5),0,w); PAN=(P,F)
# ------------------------------------------------------------------ camisa gris: el torso con escote y las mangas
esc=(y<-.0)&(ax<np.interp(z,[1.38,1.42,1.5,1.56],[.0,.028,.06,.07])*1.0)&(z>1.38)
m=(z>.98)&(z<np.where(y>0,1.565,1.55))&(ax<.6)&(~esc)&(np.where(esB,tb,0)<1.2)&(legw<.6)
P,F,w,ix,N=concha(m,.007,2); a=np.zeros(len(P))
for s,k in (('l',1),('r',-1)):
    e=(P[:,0]*k>0)*ss(.2,.6,armw[ix]); a+=e*(.006+pliegue_brazo(P,s,.0065,k+2))
f2=np.sin(P[:,0]*70+3*ruido(P,8,4))*ss(1.5,1.2,P[:,2]); P=P+N*(a+.003*f2)[:,None]; fuera=(np.where(esB[ix],tb[ix],0)>.42)|((P[:,1]<0)&(abs(P[:,0])<.118)&(armw[ix]<.4)); TC.mas(P,F); F=[f for f in F if fuera[f].any()]; pon('camisa',P,F,'b_aq_camisa',14*a-.14+.04*f2,0,w)
# el cuello de la camisa: dos puntas abiertas
for k in (1,-1):
    C=curva([(k*.030,-.108,1.435),(k*.052,-.085,1.49),(k*.066,-.045,1.55),(k*.055,.02,1.585),(0,.052,1.59)],22); 
    q,f=tubo(C,np.interp(np.linspace(0,1,22),[0,.2,1],[.006,.017,.014]),8,.35,up=np.array([k*.5,-.7,.5])); pon('cuello_camisa',q,f,'b_aq_camisa',.12,0,'torso')
# la manga enrollada en el codo: tres vueltas torcidas
for s,k in (('l',1),('r',-1)):
    e0=np.array(R['ua_'+s][0]);c0=np.array(R['ua_'+s][1]);w0=np.array(R['la_'+s][1]); d=(w0-c0)/np.linalg.norm(w0-c0)
    for j,(q0,r0,g) in enumerate(((.012,.058,.016),(.038,.057,.015),(.062,.053,.012))):
        an=np.linspace(0,2*math.pi,40,endpoint=False); u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u);v=np.cross(d,u); c=c0+d*q0+np.array([0,.004,0])
        C=np.array([c+(u*math.cos(b)+v*math.sin(b))*(r0*(1+.05*math.sin(3*b+j*2)))+d*.007*math.sin(2*b+j) for b in an]); C=np.vstack([C,C[:1]])
        q,f=tubo(C,g*(1+.18*np.sin(np.linspace(0,40,41)+j)),8,1,up=d,tapa=False); pon('vuelta',q,f,'b_aq_camisa',.16-.06*j,0)
# ------------------------------------------------------------------ abrigo de cuero: cuerpo y mangas rotas
abre=(y<.0)&(ax<np.interp(z,[1.0,1.25,1.5,1.56],[.10,.095,.082,.075]))
m=(z>1.0)&(z<1.545)&(~abre)&(np.where(esB,tb,0)<.86)&(legw<.6)
P,F,w,ix,N=concha(m,.012,6); a=np.zeros(len(P)); 
for s,k in (('l',1),('r',-1)): e=(P[:,0]*k>0)*ss(.2,.6,armw[ix]); a+=e*(.004+.010*ss(.25,.8,eje(P,'ua_','la_',s))+pliegue_brazo(P,s,.0075,k+5))
esp=ss(.02,.06,P[:,1])*(1-ss(.0,.3,armw[ix])); pl=np.sin(abs(P[:,0])*48+P[:,2]*34*np.sign(P[:,0])*np.sign(P[:,0])+2*ruido(P,7,8)); 
a+=esp*.0045*pl*ss(1.45,1.25,P[:,2])+.004*fbm(P,16,9); P=P+N*a[:,None]
costura=np.exp(-(P[:,0]/.0035)**2)*(P[:,1]>0); P=P-N*(.003*costura)[:,None]
T=np.where(esB[ix],tb[ix],0); lim=.70+.13*ruido(np.c_[np.arctan2(P[:,1],P[:,2]-1.3)*3,P[:,0]*20,P[:,2]*30],1.2,3); ok=T<lim
F=[f for f in F if ok[f].all()]
pon('abrigo',P,F,'b_aq_abrigo',.17*fbm(P,9,4)+.09*fbm(P,34,6)+.10*pl*esp-.25*costura+.06*ss(.0,.5,armw[ix])+14*(a-.012)*(armw[ix]>.4),0,w); TC.mas(P,F)
# la hombrera de costura: un ribete donde arranca la manga
# el cuello alto, levantado y abierto
an=np.linspace(-2.55,2.55,60); NV=9; Q=[];tt=[]
for v in range(NV):
    u=v/(NV-1)
    for b in an:   # b=0 atrás
        ab=abs(b)/2.55; r=.076+.016*ab+u*(.012+.034*ab**3); h=1.548-.062*ab**2.4; al=.098*(1-.12*ab)
        dob=.16*u*u*ab; Q.append((math.sin(b)*r*1.0,.012+math.cos(b)*r*.86,h+al*(u-dob)+.004*math.sin(b*9+u*3))); tt.append(.05+.18*ss(.8,1,u)+.05*math.sin(b*7))
Q=np.array(Q); F=rejilla(60,NV); pon('cuello',Q,F,'b_aq_abrigo',tt,0,'chest')
# las solapas que caen del cuello
for k in (1,-1):
    C=curva([(k*.092,-.062,1.515),(k*.098,-.105,1.45),(k*.098,-.150,1.34),(k*.098,-.165,1.22),(k*.105,-.165,1.08)],26); W2=np.interp(np.linspace(0,1,26),[0,.18,.5,1],[.016,.034,.020,.012])
    q,f=tubo(C,W2,8,.28,up=np.array([k*.35,-1,.1])); pon('solapa',q,f,'b_aq_abrigo',.12,0,'torso'); TC.mas(q,f)
# ------------------------------------------------------------------ la falda del abrigo, rota
NU=220;NVF=66; angs=np.linspace(.40,2*math.pi-.40,NU); Zs=np.linspace(1.045,.30,NVF); Q=np.zeros((NVF,NU,3)); tt=np.zeros((NVF,NU))
rc=np.array([max(TC.afuera(1.04,b),.12) for b in angs]); rc=np.convolve(np.r_[rc[:6][::-1],rc,rc[-6:][::-1]],np.ones(13)/13,'valid')
fas=np.cumsum(.65+.7*rg.random(NU))*2*math.pi*10/NU
for j,zz in enumerate(Zs):
    u=j/(NVF-1); el=1/np.sqrt((np.sin(angs)/.300)**2+(np.cos(angs)/.255)**2); r=rc*(1-ss(0,.9,u))+el*ss(0,.9,u)+.006
    f=np.cos(fas+1.2*np.sin(u*3+angs*2))*.5+.5; f=f**1.6; f3=np.cos(fas*2.3+u*2)*.5
    am=.005+.042*u**.9; r=r+am*(f-.5)+am*.35*f3; c=float(yc(1.0))*(1-u)+.02*u
    Q[j]=np.c_[np.sin(angs)*r,c-np.cos(angs)*r,np.full(NU,zz)]; tt[j]=.22*(f-.45)*(.4+.6*u)+.06*f3*u-.02
P=Q.reshape(-1,3); uu=np.repeat(np.linspace(0,1,NVF),NU); aa=np.tile(angs,NVF)
P+=np.c_[np.sin(aa),-np.cos(aa),0*aa]*(.005*fbm(P,14,11))[:,None]
bor=.84+.13*ruido(np.c_[aa*9,aa*0,aa*0+1],1,2)+.10*ruido(np.c_[aa*26,aa*0,aa*0+4],1,5)+.045*ruido(np.c_[aa*70,aa*0,aa*0+4],1,6)
raj=np.exp(-((aa-math.pi)/(.03+.09*np.clip(uu-.4,0,1)))**2)*(uu>.42); hoy=(ruido(np.c_[aa*8,uu*9,0*uu],1.6,9)>.72)&(uu>.45)
ok=(uu<bor)&(raj<.4)&(~hoy); F=[f for f in rejilla(NU,NVF) if ok[f].all()]
t=tt.reshape(-1)+.17*fbm(P,9,14)+.09*fbm(P,34,2)-.16*ss(.6,1,uu)+.10*np.exp(-((bor-uu)/.02)**2)
def wfalda(P):
    o=np.zeros((len(P),W.shape[1])); u=(1.03-P[:,2])/.55; th=.82*ss(0,.75,u); l=ss(-.10,.10,P[:,0]); atr=ss(-.02,.14,P[:,1]); th=th*(1-.22*atr); ca=.0*u
    o[:,gi['pelvis']]=1-th; o[:,gi['th_l']]=th*l; o[:,gi['th_r']]=th*(1-l); return o
pon('falda',P,F,'b_aq_abrigo',t,0,wfalda(P)); TC.mas(P,F)
# ------------------------------------------------------------------ delantal: el peto y el faldón
NU=61;NVP=84
def ancho_del(zz): return np.interp(zz,[.44,.8,1.02,1.08,1.2,1.33,1.40],[.175,.165,.135,.128,.125,.108,.088])
Q=[];tt=[];uv=[]
for j in range(NVP):
    zz=1.40-(1.40-.44)*j/(NVP-1)
    for i in range(NU):
        q=(i/(NU-1)*2-1); xx=q*ancho_del(zz); c=float(yc(zz)); 
        if zz>1.03:
            b=math.atan2(xx,.15); h=TC.bvh().ray_cast(V((xx,-.6,zz)),V((0,1,0)),.9); yy=h[0].y if h[0] else -.15; yy-=.010
        else: yy=None
        Q.append([xx,yy if yy is not None else 0,zz]); uv.append((q,zz))
Q=np.array(Q).reshape(NVP,NU,3); Zp=Q[:,0,2]; jw=int((Zp>1.03).sum())-1
Q[:jw+1,:,1]=suave(np.c_[Q[:jw+1].reshape(-1,3)],rejilla(NU,jw+1),6)[:,1].reshape(jw+1,NU)
for j in range(jw+1,NVP):
    u=(1.03-Zp[j])/.59; q=np.linspace(-1,1,NU); pf=np.cos(q*8.5+.8+1.2*np.sin(u*2.2+q))*.5+.5; pf=pf**1.4
    Q[j,:,1]=Q[jw,:,1]*(1-u)+(-.262+.075*q**2)*u-.030*math.sin(u*math.pi)*.6-(.003+.034*u**.9)*(pf-.5); Q[j,:,0]+=.012*u*np.sin(q*9+1)
P=Q.reshape(-1,3); qq=np.tile(np.linspace(-1,1,NU),NVP); zz=np.repeat(Zp,NU); u=np.clip((1.03-zz)/.59,0,1); P[:,1]-=.004*fbm(P,16,21)
pf=np.cos(qq*8.5+.8+1.2*np.sin(u*2.2+qq))*.5+.5; t=.20*(pf-.5)*ss(0,.3,u)+.17*fbm(P,9,22)+.08*fbm(P,38,23)
borde=.86+.10*ruido(np.c_[qq*5,0*qq,0*qq],1,31)+.09*ruido(np.c_[qq*15,0*qq,0*qq],1,33); ok=u<borde
t+=.14*(abs(qq)>.93)+.13*(zz>1.385)+.12*np.exp(-((borde-u)/.02)**2)
F=[f for f in rejilla(NU,NVP) if ok[f].all()]; cen=np.array([P[f].mean(0) for f in F]); uc=np.clip((1.03-cen[:,2])/.59,0,1)
man=fbm(cen,13,41)+1.1*np.exp(-(((cen[:,0]-.075)/.05)**2+((cen[:,2]-.70)/.10)**2)); gas=fbm(cen,8,51)
mc=['b_aq_sangre' if a>.80 else 'b_aq_gastada' if g>.36 else 'b_aq_delantal' for a,g in zip(man,gas)]
wd=wfalda(P); wt=pesos(P,KT); k=ss(1.0,1.06,zz)[:,None]; pon('delantal',P,F,'b_aq_delantal',t,0,wd*(1-k)+wt*k,mcara=mc); TC.mas(P,F)
# ------------------------------------------------------------------ correas sobre la superficie
def correa(pts,an,gr=.005,mat='b_aq_cinto',to=.05,sep=.003,w='torso',n=44,ida=None):
    C=curva(pts,n); O=[];U=[]
    for p in C:
        loc,no,_,d=TC.bvh().find_nearest(V(p)); c=np.array([0,float(yc(p[2])),p[2]]); dr=np.array(p)-c; dr[2]*=.0 if p[2]<1.48 else 1; dr=dr/np.linalg.norm(dr)
        h=TC.bvh().ray_cast(V(np.array(p)+dr*.25),V(-dr),.4); q=np.array(h[0]) if h[0] else np.array(loc); O.append(q+dr*(sep+gr*.5)); U.append(dr)
    O=np.array(O); O=suave(O,[[i,i+1] for i in range(n-1)],3,.5); U=np.array(U); q,f=tubo(O,an,10,gr/an,up=U)
    # perfil de cinta: canto recto
    e=np.repeat(np.linspace(0,1,n),10); a=np.tile(2*np.pi*np.arange(10)/10,n); t=to+.16*(np.sin(a)>.2)*(abs(np.cos(a))>.75); pon('correa',q,f,mat,t,1,w); return O,U
def hebilla(p,ade,arr,sx=.034,sz=.030,g=.0042,w='torso'):
    M=marco(ade,arr); C=[(-sx/2,0,-sz/2),(sx/2,0,-sz/2),(sx/2,0,sz/2),(-sx/2,0,sz/2),(-sx/2,0,-sz/2)]
    for a,b in zip(C[:-1],C[1:]): q,f=tubo([a,b],g,6); pon('hebilla',mueve(q,np.asarray(p)+np.asarray(ade)*.007,marco=M),f,'b_aq_laton',.18,1,w)
    q,f=tubo([(0,0,-sz/2),(0,-.002,sz/2)],g*.7,6); pon('hebilla',mueve(q,np.asarray(p)+np.asarray(ade)*.007,marco=M),f,'b_aq_laton',.05,1,w)
for k in (1,-1):   # los tirantes del delantal
    O,U=correa([(k*.072,-.17,1.385),(k*.088,-.12,1.46),(k*.10,-.03,1.555),(k*.085,.07,1.50),(k*.02,.13,1.36),(-k*.05,.13,1.24)],.0165,to=.10)
    hebilla(O[5],U[5],O[8]-O[2],.040,.034)
# el cinto ancho y el segundo flojo, ladeado
def cinto(z0,ladeo,cae,an,gr,mat,to,sep):
    n=72; O=[]
    for b in np.linspace(0,2*math.pi,n,endpoint=False): zz=z0+ladeo*math.sin(b)-cae*max(0,math.cos(b)); r=TC.afuera(zz,b)+sep; O.append((math.sin(b)*r,float(yc(zz))-math.cos(b)*r,zz,r))
    O=np.array(O); r=O[:,3]; r=np.maximum(r,np.convolve(np.r_[r[-3:],r,r[:3]],np.ones(7)/7,'valid')); b=np.linspace(0,2*math.pi,n,endpoint=False)
    P=[];t=[]
    for j,(dz,dr,tn) in enumerate(((-an,-.004,-.2),(-an,gr*.7,.10),(-an*.8,gr,.16),(-an*.62,gr*.9,-.06),(an*.62,gr*.9,.0),(an*.8,gr,.2),(an,gr*.7,.14),(an,-.004,0))):
        P+=[(math.sin(q)*(rr+dr),float(yc(o[2]))-math.cos(q)*(rr+dr),o[2]+dz) for q,rr,o in zip(b,r,O)]; t+=[tn+to]*n
    F=rejilla(n,8,True); pon('cinto',P,F,mat,np.array(t)+.05*fbm(np.array(P),30,3),0,'pelvis'); TC.mas(P,F); return lambda q: np.array([math.sin(q)*(np.interp(q%(2*math.pi),b,r)+gr),float(yc(z0))-math.cos(q)*(np.interp(q%(2*math.pi),b,r)+gr),z0+ladeo*math.sin(q)-cae*max(0,math.cos(q))])
C1=cinto(1.055,0,.004,.024,.010,'b_aq_cinto',.04,.004); hebilla(C1(.0),(0,-1,0),(0,0,1),.058,.050,.0055,'pelvis')
C2=cinto(1.002,.016,.012,.013,.008,'b_aq_cinto',.12,.004); hebilla(C2(-.55),(math.sin(-.55),-math.cos(-.55),0),(0,0,1),.034,.030,.004,'pelvis')
for b in np.arange(.35,6.0,.27):   # tachas
    q,f=torno([(.0062,0),(.005,.003),(0,.0045)],8); d=np.array([math.sin(b),-math.cos(b),0]); pon('tacha',mueve(q,C1(b)+d*.0,marco=np.array([np.cross([0,0,1],d),[0,0,1],d])),f,'b_aq_laton',.12,1,'pelvis')
# bolsas
def bolsa(b,z0,sx,sy,sz,lad=0):
    d=np.array([math.sin(b),-math.cos(b),0]); r=TC.afuera(z0,b); c=np.array([0,float(yc(z0)),z0])+d*(r+sy*.42); M=marco(d); G=[]
    q,f=caja(sx,sy,sz,.38); q[:,2]+=.006*np.sin(q[:,0]*60); q*=np.c_[1+.10*ss(.3,-.5,q[:,2]/sz),1+.18*ss(.3,-.5,q[:,2]/sz),1+0*q[:,0]]; p=mueve(q,c,(0,lad,0),M); pon('bolsa',p,f,'b_aq_bolsa',.04+.10*fbm(p,24,b),0,'pelvis'); TC.mas(p,f)
    q,f=caja(sx*1.08,sy*1.16,sz*.46,.34); p=mueve(q,c+np.array([0,0,sz*.30])+d*.003,(0,lad,0),M); pon('tapa',p,f,'b_aq_bolsa',.17+.06*fbm(p,30,b),0,'pelvis')
    for e in (-.27,.27):
        q,f=caja(.011,.005,sz*.62,.3); pon('tira',mueve(q,c+M[0]*e*sx+d*(sy*.60)+[0,0,sz*.17],(0,lad,0),M),f,'b_aq_cinto',-.02,1,'pelvis')
        q,f=caja(.014,.006,.014,.3); pon('broche',mueve(q,c+M[0]*e*sx+d*(sy*.64)-[0,0,sz*.08],(0,lad,0),M),f,'b_aq_laton',.15,1,'pelvis')
bolsa(1.42,.955,.115,.060,.125,3); bolsa(-1.50,.955,.105,.058,.115,-4); bolsa(2.45,.955,.105,.055,.11,2); bolsa(-2.5,.95,.10,.055,.105,-3)
# ------------------------------------------------------------------ la canana del peto con sus frascos
a0=np.array([.098,-.2,1.352]); b0=np.array([-.100,-.2,1.165]); O,U=correa([a0+(a0-b0)*.10,a0,(a0+b0)/2,b0,b0-(a0-b0)*.10],.0135,.006,'b_aq_cinto',.0,.002)
cols=['b_aq_azul','b_aq_naranja','b_aq_verde','b_aq_naranja','b_aq_rojo','b_aq_verde']
for i,c in enumerate(cols):
    u=(i+.5)/6; j=int(4+u*36); p=O[j]; d=U[j]; eje_=np.array([.34,0,.94]); eje_-=d*eje_.dot(d); M=marco(d,eje_); e=M[2]; r=.0150; h=.066
    q,f=torno([(0,-h*.62),(r*.7,-h*.62),(r,-h*.52),(r,h*.18),(r*.9,h*.24),(0,h*.24)],12); pon('frasco',mueve(q,p+d*(r*.92),marco=M),f,c,np.where(q[:,2]>h*.1,.28,.04),3,'chest')
    q,f=torno([(r*.62,h*.2),(r*.62,h*.40)],10); pon('gollete',mueve(q,p+d*(r*.92),marco=M),f,'b_aq_vidrio',.15,1,'chest')
    q,f=torno([(0,h*.36),(r*.95,h*.36),(r*1.0,h*.44),(r*.95,h*.62),(r*.6,h*.66),(0,h*.66)],12); pon('tapon',mueve(q,p+d*(r*.92),marco=M),f,'b_aq_laton',.16,1,'chest')
    q,f=tubo([p+M[0]*r*1.25+d*.002,p+M[0]*r*1.0+d*(r*1.75),p+d*(r*2.05),p-M[0]*r*1.0+d*(r*1.75),p-M[0]*r*1.25+d*.002],.0045,6,1); pon('lazo',q,f,'b_aq_cinto',.10,1,'chest')
# ------------------------------------------------------------------ el frasco de la brasa, colgado del cinto con su cadena
b=-.62; d=np.array([math.sin(b),-math.cos(b),0]); top=C2(b)+d*.012; r=.034; c=top+np.array([0,0,-.150]); rr=TC.afuera(c[2],b); c=np.array([0,float(yc(c[2])),c[2]])+d*(rr+.040)
for k,(p,q_) in enumerate(((0,.3),(.24,.58),(.5,.86))):
    A=top+(c+[0,0,.075]-top)*p; B2=top+(c+[0,0,.075]-top)*q_; mid=(A+B2)/2; s=np.array([.008,0,0]) if k%2 else np.array([0,.008,0]); q,f=tubo(np.vstack([curva([A,mid+s,B2,mid-s,A],16)]),.0026,5,tapa=False); pon('eslabon',q,f,'b_aq_laton',.05,1,'pelvis')
q,f=torno([(0,-.044),(r*.8,-.044),(r,-.034),(r,.004),(r*.86,.022),(r*.42,.040),(r*.36,.058),(r*.36,.064)],16); pon('brasa',mueve(q,c),f,'fuego',np.interp(q[:,2],[-.044,-.02,.02,.06],[.30,.42,.05,-.35]),3,'pelvis')
for h,g in ((-.044,.005),(-.004,.003),(.024,.003),(.062,.006)):
    ra=np.interp(h,[-.044,.004,.022,.040,.062],[r,r,r*.86,r*.45,r*.40]); an=np.linspace(0,2*math.pi,17); q,f=tubo(np.c_[c[0]+np.cos(an)*ra*1.04,c[1]+np.sin(an)*ra*1.04,0*an+c[2]+h],g,6,tapa=False); pon('jaula',q,f,'b_aq_laton',.10,1,'pelvis')
for k in range(4): a=k*math.pi/2+.5; q,f=tubo([c+[math.cos(a)*r*s*1.05,math.sin(a)*r*s*1.05,h] for h,s in ((-.044,1),(.004,1),(.024,.86),(.042,.44))],.0026,5); pon('jaula',q,f,'b_aq_laton',.02,1,'pelvis')
# ------------------------------------------------------------------ guantes: la caña abierta (las manos van aparte, en la T)
for s in 'lr':
    c0=np.array(R['la_'+s][0]);w0=np.array(R['la_'+s][1]); d=(w0-c0)/np.linalg.norm(w0-c0); u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u);v=np.cross(d,u); L=np.linalg.norm(w0-c0); P=[];t=[]
    per=[(.56,.050,-.3),(.55,.060,.1),(.56,.064,.24),(.60,.062,.20),(.64,.056,-.05),(.70,.052,.08),(.76,.049,-.04),(.82,.046,.10),(.88,.043,-.05),(.94,.041,.08),(1.0,.040,-.02),(1.05,.040,.05),(1.12,.040,.05)]
    for h,rr,tn in per:
        for k in range(24): a=2*math.pi*k/24; e=1+.05*math.sin(3*a+h*20)+.03*math.sin(5*a-h*33); P.append(c0+d*(L*h+.006*math.sin(2*a+1))+(u*math.cos(a)*rr*.92+v*math.sin(a)*rr)*e+np.array([0,.0,0])); t.append(tn+.05*math.sin(2*a))
    F=rejilla(24,len(per),True); w=np.zeros((len(P),W.shape[1])); q=np.repeat([p[0] for p in per],24); k=ss(.92,1.1,q); w[:,gi['la_'+s]]=1-k; w[:,gi['ha_'+s]]=k; pon('cana',P,F if s=='l' else F,'b_aq_guante',t,0,w)
# ------------------------------------------------------------------ botas
for s,k in (('l',1),('r',-1)):
    m=(x*k>0)&(tp>1.10)&(legw>.5)&(z>-1); P,F,w,ix,N=concha(m,0.0,0); pie=ss(.13,.07,P[:,2])
    P0=suave(P,F,70,.6); P=P*(1-pie[:,None])+P0*pie[:,None]; N=normales(P,F); N*=np.sign((N*(NO[ix])).sum(1).mean())
    T=tp[ix]; an=np.arctan2(P[:,1]-.05,P[:,0]-k*.18); ar=(.45+.55*ruido(P*[1,1,2],11,3))*np.sin(P[:,2]*88+2.2*np.sin(an+1)+3.2*ruido(P,13,s=='l'))*ss(.44,.36,P[:,2])*ss(.08,.14,P[:,2])
    P=P+N*(.012+.010*ss(.10,.2,P[:,2])+.0055*ar+.010*pie+.003*fbm(P,24,5))[:,None]; P[:,2]=np.maximum(P[:,2],.020); pon('bota',P,F,'b_aq_bota',.10*ar+.08*fbm(P,20,7)+.10*pie*ss(.03,.09,P[:,2]),0,w)
    BB=Capa(); BB.mas(P,F)
    # la suela: el contorno de abajo, ancho, con su tacón
    q=P[P[:,2]<.06][:,:2]; c=q.mean(0); na=48; H=[]
    for a in np.linspace(0,2*math.pi,na,endpoint=False): e=np.array([math.cos(a),math.sin(a)]); dq=q-c; al_=np.degrees(np.arccos(np.clip((dq@e)/(np.linalg.norm(dq,axis=1)+1e-9),-1,1))); H.append(c+e*np.linalg.norm(dq[al_<8],axis=1).max())
    H=np.array(H); H=(np.roll(H,1,0)+H*2+np.roll(H,-1,0))/4; S=[]
    for h,g in ((0,.96),(.004,1.0),(.028,1.005),(.034,.96)): S+=[(*(c+(p-c)*g),h) for p in H]
    S=np.array(S); fz=rejilla(na,4,True); wS=np.zeros((len(S),W.shape[1])); wS[:,gi['fo_'+s]]=1; pon('suela',S,fz,'b_aq_cinto',np.repeat([-.3,-.18,.02,.05],na),0,wS)
    # la vuelta de la caña
    a0=np.array(R['ca_'+s][0]); per=[(.455,.004,-.3),(.448,.016,.16),(.452,.022,.24),(.475,.024,.12),(.50,.026,.02),(.518,.022,.2),(.52,.010,.1),(.50,.002,-.4)]; Q=[];t=[]
    for h,g,tn in per:
        hc=min(h,.465); sl=P[abs(P[:,2]-hc)<.01]; cc=(sl.min(0)+sl.max(0))/2; rx,ry=(sl.max(0)-sl.min(0))[:2]/2
        for j in range(28): a=2*math.pi*j/28; Q.append((cc[0]+math.cos(a)*(rx+g),cc[1]+math.sin(a)*(ry+g),h+.006*math.sin(2*a+k)-.016*math.sin(a)*0)); t.append(tn+.05*math.sin(3*a))
    pon('vuelta_bota',Q,rejilla(28,len(per),True),'b_aq_bota',np.array(t)+.05,0,'ca_'+s)
    for h,incl,an_ in ((.405,.01,.0125),(.125,.030,.0125)):   # correas con hebilla
        sl=P[abs(P[:,2]-h)<.012]; cc=(sl.min(0)+sl.max(0))/2; rx,ry=(sl.max(0)-sl.min(0))[:2]/2; a=np.linspace(0,2*math.pi,33)
        C=np.c_[cc[0]+np.cos(a)*(rx+.004),cc[1]+np.sin(a)*(ry+.004),h+incl*np.sin(a)]; q,f=tubo(C,an_,8,.42,up=np.c_[np.cos(a),np.sin(a),0*a],tapa=False); wb='ca_'+s; pon('correa_bota',q,f,'b_aq_cinto',.10,1,wb)
        ah=-math.pi/2+k*.75; p=np.array([cc[0]+math.cos(ah)*(rx+.006),cc[1]+math.sin(ah)*(ry+.006),h+incl*math.sin(ah)]); hebilla(p,(math.cos(ah),math.sin(ah),0),(0,0,1),.030,.032,.0038,wb)
# ------------------------------------------------------------------ el pelo, peinado atrás y atado
HB=BVHTree.FromPolygons([V(c) for c in CO],[list(map(int,f)) for f in FA[(CO[FA][:,:,2].min(1)>1.56)]])
yb=np.interp(z,[1.60,1.655,1.70,1.75,1.785,1.80],[.02,-.045,-.058,-.088,-.118,-.128]); detras=(z<1.705)&(z>1.60)&(y<.008)&(ax>.066)
cu=(z>1.605)&(y>yb+.004)&(~((z<1.72)&(y<.012)&(ax>.079))); P,F,w,ix,N=concha(cu,.0075,3); P=P+N*(.004*fbm(P,40,1))[:,None]; pon('casquete',P,F,'b_aq_pelo2',-.05+.1*fbm(P,50,2),0,'head')
def sobre(p,h):
    c=V((0,-.045,1.705)); d=(V(p)-c).normalized(); hh=HB.ray_cast(c+d*.3,-d,.4); return np.array(hh[0]+d*h) if hh[0] else np.array(p)
MO=np.array([0,.083,1.735])   # el atado
def mecha(p0,h,r,to,mat='b_aq_pelo',fin=MO,j=.012):
    p0=np.array(p0); C=[sobre(p0,.001)]; n=7
    for i in range(1,n):
        u=i/(n-1); p=p0*(1-u)+(fin+rg.normal(0,j,3))*u; C.append(sobre(p,h*math.sin(math.pi*min(1,u*.9+.12))**.7+.004))
    q,f=tubo(curva(C,18),r*np.interp(np.linspace(0,1,18),[0,.12,.6,1],[.45,1,.9,.55]),6,.62,up=(np.array(C[3])-[0,-.045,1.70])); pon('mecha',q,f,mat,to,0,'head')
for a in np.linspace(-1,1,17):   # de la frente hacia atrás
    xx=.070*a; zz=1.797-.030*a*a; mecha((xx,-.128+.045*a*a,zz),.020*(1-.5*abs(a)),.0105,.10+rg.normal(0,.10),'b_aq_pelo' if rg.random()>.25 else 'b_aq_pelo2')
for k in (1,-1):
    for zz,yy in ((1.765,-.09),(1.748,-.08),(1.732,-.07),(1.716,-.062),(1.735,-.02),(1.75,-.03)): mecha((k*.08,yy,zz),.007,.0095,.02+rg.normal(0,.10),'b_aq_pelo' if rg.random()>.3 else 'b_aq_pelo2')
    for yy in (.03,.045,.06,.075): mecha((k*(.075-.5*(yy-.03)),yy,1.625+.1*(yy-.03)),.006,.0095,-.04+rg.normal(0,.08),'b_aq_pelo2' if rg.random()>.5 else 'b_aq_pelo')
    for j in range(3): C=curva([(k*.066,-.108+j*.012,1.775),(k*.082,-.112+j*.014,1.745),(k*(.088+.004*j),-.098+j*.012,1.70),(k*(.086+.006*j),-.092+j*.016,1.662-.012*j)],12); q,f=tubo(C,np.linspace(.0062,.0015,12),6,.6); pon('suelta',q,f,'b_aq_pelo',.12,0,'head')
for j in range(16):   # el moño corto, revuelto
    a=j*2.399; h=j/16; d=np.array([math.cos(a)*math.sqrt(1-(h*1.6-.6)**2),h*1.6-.6,math.sin(a)*math.sqrt(1-(h*1.6-.6)**2)]); e=np.cross(d,[0,1,0.2]); e/=np.linalg.norm(e); c=MO+np.array([0,.030,.004]); C=curva([c+.026*d-e*.028,c+.036*d,c+.026*d+e*.030,c+.03*d+e*.036+[0,.012,-.01]],10); q,f=tubo(C,np.interp(np.linspace(0,1,10),[0,.4,1],[.007,.012,.003]),6,.7,up=d); pon('mono',q,f,'b_aq_pelo' if j%3 else 'b_aq_pelo2',.08*math.sin(j*2),0,'head')
q,f=tubo(np.c_[.019*np.cos(np.linspace(0,6.283,17)),0*np.linspace(0,1,17)+MO[1]+.004,MO[2]+.019*np.sin(np.linspace(0,6.283,17))],.006,6,tapa=False); pon('atadura',q,f,'b_aq_cinto',.0,1,'head')
# cejas, bigote y barba corta
for k in (1,-1):
    C=[sobre(p,.003) for p in ((k*.014,-.15,1.722),(k*.030,-.145,1.729),(k*.046,-.13,1.727),(k*.058,-.11,1.717))]; q,f=tubo(curva(C,10),np.linspace(.0052,.0022,10),6,.7); pon('ceja',q,f,'b_aq_pelo2',-.05,1,'head')
bar=(z>1.555)&(y<.0)&(W[:,gi['head']]>.3)&(z<np.interp(y,[-.17,-.13,-.09,-.05,-.03],[1.622,1.640,1.652,1.675,1.70]))&(z>np.interp(y,[-.16,-.10,-.04],[1.57,1.575,1.60]))&(~((ax<.021)&(z>1.622)))&(ax<.085)
P,F,w,ix,N=concha(bar,.006,2); P=P+N*(.004+.005*fbm(P,55,3)+.006*np.exp(-((P[:,2]-1.592)/.018)**2)*(P[:,1]<-.1))[:,None]; pon('barba',P,F,'b_aq_pelo',-.10+.22*fbm(P,60,8),0,'head')
for j in range(26):
    a=(j/25*2-1); p=sobre((.062*a*1.05,-.150+.075*a*a,1.600+.022*a*a),.007); q,f=tubo(curva([p+[0,.004,.012],p,p+[.004*math.sin(j*5),.006,-.012-.016*(1-a*a)+.005*math.sin(j*7)]],7),np.array([.004,.007,.0085,.0085,.0075,.0055,.002]),5,.7); pon('barba_m',q,f,'b_aq_pelo' if j%3 else 'b_aq_pelo2',.05*math.sin(j*3),0,'head')
for k in (1,-1):
    C=[sobre(p,.005) for p in ((k*.002,-.175,1.652),(k*.014,-.172,1.651),(k*.027,-.16,1.640),(k*.033,-.15,1.622))]; q,f=tubo(curva(C,10),np.interp(np.linspace(0,1,10),[0,.4,1],[.0045,.0062,.0025]),6,.8); pon('bigote',q,f,'b_aq_pelo',.06,0,'head')
# gafas de latón subidas a la frente
C=[]
for a in np.linspace(0,2*math.pi,41): p=sobre((math.sin(a)*.1,-.045-math.cos(a)*.12,1.792-.040*(1-math.cos(a))/2*1.0+.0),.016); C.append(p)
q,f=tubo(np.array(C),.011,8,.30,up=np.array(C)-[0,-.045,1.76],tapa=False); pon('correa_gafas',q,f,'b_aq_cinto',.06,0,'head')
for k in (1,-1):
    p=sobre((k*.033,-.15,1.802),.010); d=np.array([k*.22,-1,.42]); d/=np.linalg.norm(d); M=np.array([np.cross([0,0,1],d),np.cross(d,np.cross([0,0,1],d)),d]); M/=np.linalg.norm(M,axis=1,keepdims=True); ro=.0255
    q,f=torno([(ro*.95,-.012),(ro,-.010),(ro,.012),(ro*1.12,.013),(ro*1.12,.020),(ro*.96,.022),(ro*.80,.021),(ro*.78,.014)],18); pon('gafa',mueve(q,p,marco=M),f,'b_aq_laton',np.repeat([-.2,-.1,.0,.15,.25,.3,.1,-.2],18),1,'head')
    q,f=torno([(ro*.8,.014),(ro*.5,.018),(0,.019)],18); pon('lente',mueve(q,p,marco=M),f,'b_aq_lente',np.where(mueve(q,(0,0,0),marco=M)[:,2]>.01,.3,-.05),1,'head')
q,f=tubo(curva([sobre((-.012,-.15,1.806),.022),sobre((0,-.15,1.810),.026),sobre((.012,-.15,1.806),.022)],6),.0048,6); pon('puente',q,f,'b_aq_laton',.15,1,'head')
# ------------------------------------------------------------------ a archivo
import pickle; pickle.dump(PIEZAS,open('w/piezas.pkl','wb')); print(len(PIEZAS),sum(len(p['P']) for p in PIEZAS),sum(len(p['F']) for p in PIEZAS))
