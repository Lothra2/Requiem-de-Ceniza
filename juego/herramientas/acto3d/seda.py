# la seda de la tarjeta, en numpy, para verla en el acto: seda.py <salida.png> [ppc]
import sys, numpy as np
from PIL import Image
fl=np.floor
def fr(a): return a-np.floor(a)
def h12(px,py):
    q0=fr(px*.1031); q1=fr(py*.1031); q2=fr(px*.1031); d=q0*(q1+33.33)+q1*(q2+33.33)+q2*(q0+33.33); q0=q0+d;q1=q1+d;q2=q2+d; return fr((q0+q1)*q2)
def rn(px,py):
    ix=fl(px);iy=fl(py);fx=px-ix;fy=py-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy); m=lambda a,b,t:a+(b-a)*t
    return m(m(h12(ix,iy),h12(ix+1,iy),fx),m(h12(ix,iy+1),h12(ix+1,iy+1),fx),fy)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def seda(qx,qy,hu,c,px,bx,by2):
    wx=rn(qx*.42+3,qy*.26+3)-.5; wy=rn(qx*.34+17,qy*.6+17)-.5
    x=(qx+wx*1.7)*1.5; y=qy+wy*.9
    ix=fl(x); pos=lambda i: i+.1+.8*h12(i,1.7+0*i); lado=(x>=pos(ix)).astype(float); iz=ix-1+lado; pi=pos(iz); pd=pos(iz+1); tr=np.clip((x-pi)/(pd-pi),0,1)
    cual=np.where(tr<.5,iz,iz+1); ds=np.where(tr<.5,x-pi,x-pd)/1.5; z1=h12(cual,5.3+0*cual); r1=np.maximum(.014+.05*z1**3,px*.62); a1=1-abs(ds)/r1
    sg=4*tr*(1-tr)*(.1+.34*h12(iz,8.1+0*iz)); yy=(y-sg)*1.55+h12(iz,9.1+0*iz)*7; iy=fl(yy); z2=h12(iy,iz*3.1+2); dc=(yy-iy-.15-.7*z2)/1.55; r2=np.maximum(.01+.018*z2,px*.5); a2=np.where(h12(iy*1.7,iz+40)>.34-.2*hu,1-abs(dc)/r2,-1)
    fi=rn(x*7.5+40,y*.62+40)*.56+rn(x*17+9,y*1.5+9)*.44; de=rn(qx*.36+50,qy*.22+50); en=rn(qx*.85+7,qy*.3+7)*.7+rn(qx*2.3+31,qy*.8+31)*.3
    co=1.12-hu*1.15+(fi-.5)*1.25+(de-.5)*.75+.3*ss(.16,0,abs(ds)); f=hu*.8+.14; hueco=ss(.05,0,en-f); ori=ss(.1,.02,en-f)*(1-hueco)
    b0=bx.astype(int)&3; b1=by2.astype(int)&3; by=((b0^b1)&1)*.5+(((b0>>1)^(b1>>1))&1)*.125+(b1&1)*.25+((b1>>1)&1)*.0625+.03
    co=co*(1-hueco)+.5*ori; a1=np.where((hueco>.5)&(z1>.72),-1,a1); fuera=(a1<0)&(a2<0)&(co<.46+(by-.5)*.34)
    urde=(a1>0)&(a1>a2); trav=(~urde)&(a2>0); al=np.where(urde,np.clip(a1,0,1),np.where(trav,np.clip(a2,0,1),0)); la=np.where(urde,ds/r1,np.where(trav,dc/r2,(fi-.5)*1.6))
    po=rn(qx*.7+50,qy*.7+50); velo=(.3+.46*fi)*(.72+.5*po); hilo=(1.02+.34*z1)*(.55+.5*np.sqrt(al)); v=np.where(urde|trav,hilo*np.where(trav,.86,1),velo)+.3*ori
    cr=ss(.07,.02,np.hypot(ds,dc))*(z2>.5); v=v*(1-.25*la)+cr*.3
    return v,fuera
if __name__=='__main__':
    PPC=float(sys.argv[2]) if len(sys.argv)>2 else 20; filas=[]
    for hu in (.12,.2,.3,.45):
        w,h=int(14*PPC),int(5.4*PPC); X,Y=np.meshgrid(np.arange(w),np.arange(h)); qx=X/PPC+hu*900; qy=Y/PPC+hu*333; v,fu=seda(qx,qy,hu,None,1/PPC,X,Y); col=np.array([134,128,140])/255*1.0; im=np.clip(v[...,None]*col*1.0,0,1); im[fu]=[.07,.065,.075]; filas.append(im); filas.append(np.zeros((6,w,3)))
    im=np.concatenate(filas); z=3 if PPC<=20 else 2; Image.fromarray((im**(1/1.1)*255).astype('uint8')).resize((im.shape[1]*z,im.shape[0]*z),Image.NEAREST).save(sys.argv[1])
