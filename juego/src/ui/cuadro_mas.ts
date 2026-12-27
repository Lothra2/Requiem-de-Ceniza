// Lo que los cuadros vivos aprendieron para las películas de los actos 2, 3 y 4 (ui/peli_acto2.ts a peli_acto4.ts, 24 dic 2026), aparte de ui/cuadro_vivo.ts para que ese quede como
// está: acá viven las funciones del pincel (`MAS_GLSL`, van antes de su `main`), lo que una toma pide (`k.mas`) y cómo se le pasa a la tarjeta (`ponerMas`). Lo que no se pide no
// cuesta: cada una se salta entera con su cuenta en cero.
//   ojo       un párpado de verdad: la piel de arriba y la de abajo se estiran hasta juntarse sobre el ojo pintado (los de la Madre, los de Hjaldur, el de Vesperio)
//   espejo    el cuadro mira para el otro lado
//   escarcha  el hielo que crece desde los bordes hacia un punto, en agujas, y le gana a lo que hay debajo
//   rio       el color del agua, con un frente que la aclara
//   vaho      el aliento: una nube fría que sale de una boca y se abre
//   sombra    la sombra de alguien en la pared del fondo, que puede irse sin él (pide una lámina _f con su alfa)
//   nevada    la nieve que se va juntando en manchas: del cuadro limpio a su lámina _f, que es el mismo sitio nevado (la tumba de Vigdis, los finales)
//   boca      el cielo que se abre por una raja pintada: los dos labios se separan con su canto y atrás se ve la garganta
import type { V2, V3 } from './cuadro_vivo';

/** Un ojo (o una boca): dónde está, de qué tamaño, cuánto está cerrado, cuánto gira, dónde se juntan los párpados (-1 arriba, 1 abajo) y de cuánta piel sale el de arriba. */
export interface OjoMas { g?: number; m?: number; b?: number; /** Sin la raya oscura donde se juntan (unos labios chicos, un ojo de lejos). */ liso?: boolean }
/** La boca del cielo. `m`: el medio de la raja pintada en doce puntos parejos de `x0` a `x1`; `h`: cuánto se abre para cada lado; `b`: cuánta nube se corre; `dientes`: cuánto muerden. */
export interface BocaMas { x0: number; x1: number; m: number[]; h: number; b?: number; arriba?: number; dientes?: number; fuego?: number; hondo?: number; grito?: number }
export class Mas {
  ojos: number[][] = []; espejo = 0; escarcha: { x: number; y: number; r: number; an?: number; k: number; brillo?: number; /** Cuánto tapa: 0 un velo, 1 una lámina de hielo. */ densa?: number } | null = null;
  rio: { c: V3; k: number; x: number; y: number; r: number; an?: number } | null = null;
  vaho: { x: number; y: number; a: number; l: number; an: number; k: number; b?: number; de?: number; hasta?: number; c?: V3 } | null = null;
  sombra: { dx: number; dy: number; e: number; k: number; x: number; y: number; suave?: number; c?: number } | null = null;
  /** El cuadro tiene su lámina _f y se ve lo que hay detrás: la luz de donde ya no hay nadie es la del fondo, y una llama apagada (con `tope`) deja ver la pared. */ fondo = false; /** Ya no queda nada de él, ni una hebra: todo es la lámina _f (0 a 1). */ vacio = 0;
  /** Cuánta nieve hay (0 el cuadro, 1 su lámina _f): llega y se va por manchas. */ nevada = 0;
  boca: BocaMas | null = null; /** Lo apagado no se tiñe de `muerto`: su brillo se aplasta hasta este tope (0 a 1) y se pierde en lo que lo rodea. Negativo: se tiñe igual, pero aplastado (una llama blanca no deja su fantasma). */ tope = 0;
  ojo(x: number, y: number, rx: number, ry: number, cierre: number, o: OjoMas = {}) { if (this.ojos.length < 16) this.ojos.push([x, y, rx, ry, Math.min(1, Math.max(0, cierre)), o.g ?? 0, o.m ?? 0.42, (o.b ?? 1.2) * (o.liso ? -1 : 1)]); return this; }
}

/** Las funciones del pincel (usan U, D, P0, rR, fb, hs, lz y fue, que ya están definidas arriba). */
export const MAS_GLSL = `
uniform vec4 uOj[16],uOc[16],uEs,uAc,uAd,uVh,uVk,uSo,uBx,uBz,uBy; uniform vec3 uVc,uVf,uSp; uniform int uNo; uniform float uBm[12],uEb,uEn,uEd,uTo,uLf,uVa,uNv;
float gPar=0., gGar=0., gBor=0., gDie=0., gLab=0.; vec3 gBoc=vec3(0.);
// los párpados: arriba baja una banda de piel de alto b, abajo sube otra, y se juntan en m
vec2 parpados(vec2 q){ for(int i=0;i<16;i++){ if(i>=uNo) break; float c=uOc[i].x; if(c<.002) continue; vec2 r=q-uOj[i].xy; float cs=cos(uOc[i].y), sn=sin(uOc[i].y); vec2 e=vec2(cs*r.x+sn*r.y,-sn*r.x+cs*r.y)/uOj[i].zw; if(abs(e.x)>=1.||abs(e.y)>3.2) continue;
  float h=sqrt(1.-e.x*e.x), m=uOc[i].z*h, L=mix(-h,m,c), M=mix(h,m,c), B=abs(uOc[i].w), B2=B*.6, v=e.y; gPar=max(gPar,step(0.,uOc[i].w)*smoothstep(.35,1.,c)*exp(-pow((v-m)/.085,2.))*smoothstep(0.,.35,h));
  if(v<L&&v>-h-B) e.y=-h-B+(v+h+B)*B/max(L+h+B,1e-3); else if(v>M&&v<h+B2) e.y=h+B2-(h+B2-v)*B2/max(h+B2-M,1e-3); vec2 p=e*uOj[i].zw; q=uOj[i].xy+vec2(cs*p.x-sn*p.y,sn*p.x+cs*p.y); } return q; }
// la boca del cielo: el medio de la raja pintada, y cada labio que se corre con su canto y con sus dientes
float medio(float x){ float f=clamp((x-uBx.x)/(uBx.y-uBx.x),0.,1.)*11.; int i=int(min(f,10.)); return mix(uBm[i],uBm[i+1],f-float(i)); }
float diente(float x,float s){ float w=x*.030+rR(vec2(x*.0021,s*.37+.11))*2.6+s*.43, a=1.-abs(2.*fract(w)-1.), n=.35+.95*rR(vec2(floor(w)*.137,s*.61+.23)), w2=x*.071+rR(vec2(x*.0043,s*.29+.6))*2.+s*.7; return pow(a,1.7)*n+.30*pow(1.-abs(2.*fract(w2)-1.),1.5); }
vec2 abreCielo(vec2 q){ if(uBx.z<.05) return q; float u=(q.x-uBx.x)/(uBx.y-uBx.x); if(u<=0.||u>=1.||D(q)>uBy.x) return q; float m=medio(q.x), v=q.y-m, s=v<0.?-1.:1., pe=pow(sin(3.14159*u),.66)*(.84+.32*rR(vec2(q.x*.0021+uT*.012,s*.31+.5))), H=max(uBx.z*pe*(s<0.?uBz.x:1.),.01), h=H*(1.-uBz.y*diente(q.x,s)*smoothstep(.0,.22,pe)), B=uBx.w*(.35+.65*pe), a=abs(v);
  if(a<h){ float e=abs(2.*u-1.), w=a/H; gGar=1.; gBor=h-a; gBoc=vec3(sqrt(e*e+w*w*(1.-e*e)),atan(v/H*sqrt(max(0.,1.-e*e)),2.*u-1.)/6.28319,1.-.72*smoothstep(.55,1.,e)*(1.-w*w*.5)); } else if(a<H){ gDie=1.+a-h; q.y=m+s*(H-a)*1.15; } else { gLab=a-H+.01; if(a<H+B) q.y=m+s*(a-H)*(H+B)/B; } return q; }
// la boca de ahora (27 dic 2026; __bocaVieja es la de antes, con vetas y dientes de papel): los labios son nube rota y lo de adentro es un volumen de verdad, una garganta que se hunde
float altoB(float x,float s){ float u=clamp((x-uBx.x)/(uBx.y-uBx.x),0.,1.); return max(uBx.z*pow(max(sin(3.14159*u),0.),.66)*(.80+.40*rR(vec2(x*.0021+uT*.012,s*.31+.5)))*(s<0.?uBz.x:1.),.01); }
vec2 abreCielo2(vec2 q){ if(uBx.z<.05) return q; float u=(q.x-uBx.x)/(uBx.y-uBx.x); if(u<=0.||u>=1.||D(q)>uBy.x) return q; float m=medio(q.x), v=q.y-m, s=v<0.?-1.:1., H=altoB(q.x,s), a=abs(v), B=uBx.w*(.35+.65*H/max(uBx.z,1.)), ro=(rR(vec2(q.x*.0068,q.y*.0068)+.13)-.5)*.62+(rR(vec2(q.x*.021,q.y*.021)+.4)-.5)*.30, al=1.-smoothstep(.90,1.10,a/H+ro*smoothstep(3.,40.,uBx.z));
  float fi=smoothstep(0.,.07,u)*smoothstep(1.,.93,u); gBoc=vec3(q,H); gGar=al*smoothstep(0.,.012,u)*smoothstep(1.,.988,u); gLab=max(.01,a-H*.92)+90.*(1.-fi); if(a<H+B) q.y=m+s*(1.5+max(0.,(a-H*.78)*(H+B-1.5)/(B+H*.22))); return q; }
// cada paso es un corte de la garganta más adentro: la misma boca, más chica hacia el punto de fuga. Las paredes son volutas que se tapan entre ellas, alumbradas desde el fondo; el grito sube en oleadas de luz
float vol(vec2 p,float z,float lo){ float k=z*11., i=floor(k), f=k-i; f=f*f*(3.-2.*f); vec2 a=vec2(hs(vec2(i,1.1)),hs(vec2(i,2.3))), b=vec2(hs(vec2(i+1.,1.1)),hs(vec2(i+1.,2.3))); return mix(textureLod(uRu,p+a,lo).r,textureLod(uRu,p+b,lo).r,f)*.62+mix(textureLod(uRu,p*2.7+b,lo+1.4).g,textureLod(uRu,p*2.7+a.yx+.5,lo+1.4).g,f)*.30+textureLod(uRu,p*6.4+vec2(z*.9,-uT*.035),lo+2.7).g*.13; }
vec3 garganta2(vec2 q){ float xm=mix(uBx.x,uBx.y,.52), tr=1., j=.30+.40*fract(52.9829189*fract(dot(floor(q*uZ),vec2(.06711056,.00583715)))), re=exp(-uBx.z*.03); vec2 C=vec2(xm+16.*sin(uT*.21),medio(xm)+9.*sin(uT*.17)); vec3 ac=vec3(0.);
  float z=j*.010; for(int i=0;i<52;i++){ if(z>1.||tr<.02) break; float es=mix(1.,.15,pow(z,.60)); vec2 p=C+(q-C)/es; float m=medio(p.x), sg=p.y<m?-1.:1., f=abs(p.y-m)/altoB(p.x,sg), u=(p.x-uBx.x)/(uBx.y-uBx.x); f=mix(f,2.2,smoothstep(.02,-.10,min(u,1.-u))); if(f<.46&&z>.13){ z+=.016+(.46-f)*.055; continue; } // (por el medio no hay nada: ahí se avanza a zancadas, y contra la pared, de a poquito)
    vec2 w=vec2(p.x*.0038,p.y*.0054+uT*.022); float lo=max(0.,log2(1.05/(es*uZ))), zz=z*(1.+.6*z)+uT*.006, n=vol(w,zz,lo), d=smoothstep(.0,.40,f-1.02+(n-.52)*1.7*smoothstep(0.,.10,z+.03));
    // hilos de nube que todavía unen los labios y se van cortando
    if(z<.16){ for(int k=0;k<6;k++){ float fk=float(k), xk=mix(uBx.x,uBx.y,.16+.135*fk+.045*sin(fk*2.7))+9.*sin(uT*.5+fk*1.9)*(1.-f), br=clamp((uBx.z-(22.+9.*hs(vec2(fk,1.7))*8.))/34.,0.,1.), an=mix(1.4,17.,pow(min(f,1.),2.6))*(1.-br*.4); d=max(d,smoothstep(1.,.15,abs(p.x-xk+(n-.5)*14.)/an)*smoothstep(br*1.05-.10,br*1.05+.04,f+.001)*smoothstep(1.3,.9,f)*.85); } }
    if(d>.012){ vec2 hc=normalize(C-p+1e-3)*vec2(.012,.017)*exp2(lo*.7); float n2=vol(w+hc,zz+.012,lo), so=clamp(.34+(n-n2)*9.,0.,1.9), zo=1.-fract(uT*.42), z2=1.-fract(uT*.42+.5), gr=uBy.w*(exp(-pow((z-zo)*6.,2.))*smoothstep(0.,.25,1.-zo+.1)+exp(-pow((z-z2)*6.,2.))), L=exp(-(1.-z)*3.1)+.42*gr*(.35+.65*z);
      float ca=(.055+1.22*L)*so*uBz.z; vec3 co=fue(clamp(ca,0.,1.12))+vec3(.052,.032,.028)*(1.-z)*(1.-z)*(.35+1.3*n)*(.5+so*.6); float a=1.-exp(-d*.21); ac+=tr*a*co; tr*=1.-a; } z+=.0095+.010*z; }
  // el fondo: lo que hay del otro lado, y late
  vec2 e=(q-C)/vec2((uBx.y-uBx.x)*.5,max(uBx.z,8.)); float r=length(e), nf=fb(vec2(atan(e.y,e.x)*.95,log(r+.04)*.55+uT*.15)); ac+=tr*fue(clamp((1.10-r*1.15+(nf-.5)*.9)*uBz.z*(.90+.10*sin(uT*3.1))*(1.-re),0.,1.14)); return ac; }
// la garganta: un túnel con la forma de la boca. Las paredes arden cerca de los labios y se pierden en lo negro, y de adentro sale el grito, en anillos
vec3 garganta(vec2 q){ float r=gBoc.x, an=gBoc.y, lr=log(r+.045); float n1=textureLod(uRu,vec2(an*2.,lr*.24+uT*.085),0.).r, n2=textureLod(uRu,vec2(an*5.+n1*.12,lr*.52+uT*.170+.4),0.).g, n3=1.-textureLod(uRu,vec2(an*3.-n2*.10,lr*.36+uT*.120+.7),0.).a, n=n1*.42+n2*.30+n3*.42;
  float ri=.5+.5*sin(lr*13.+(n1-.5)*7.+uT*1.7), pa=pow(r,2.3)*(.30+.80*ri)*(.35+1.25*n)*gBoc.z, g0=fract(uT*.46), g1=fract(uT*.46+.5), on=exp(-pow((r-g0)*7.,2.))*(1.-g0)*smoothstep(0.,.12,g0)+exp(-pow((r-g1)*7.,2.))*(1.-g1)*smoothstep(0.,.12,g1), ca=(pa*1.02+on*uBy.w*(.18+.50*n)*(.5+.5*ri))*uBz.z;
  vec3 c=fue(clamp(ca,0.,1.1))+vec3(.050,.007,.004)*(.4+n)*uBz.z; return c*mix(.25,1.,smoothstep(0.,3.,gBor)); }
vec2 masAntes(vec2 q){ if(uNo>0) q=parpados(q); return uBy.z>.5?abreCielo2(q):abreCielo(q); }
// el agua: su color y el frente que la aclara. La sombra: la silueta de quien ya no está, sobre el fondo
vec3 masColor(vec3 c,vec2 q,float agua,float fondo){
  if(uNv>.002){ float n=fb(q*.0075+3.)*.50+rR(q*.019+.3)*.26+rR(q*.0021+.6)*.24, m=smoothstep(-.09,.09,uNv*1.36-.18-n); c=mix(c,textureLod(uFo,U(q),0.).rgb,m); c+=vec3(.55,.66,.85)*m*(1.-m)*.30*(.3+lz(c)); }
  if(uAc.a>.002&&agua>.01){ float f=smoothstep(uAd.z-uAd.w,uAd.z+uAd.w,length((q-uAd.xy)*vec2(1.,2.1))+(fb(vec2(q.x*.0052+uT*.010,q.y*.0125-uT*.016))-.5)*uAd.w*3.2), l=lz(c); c=mix(c,uAc.rgb*(l*2.1+.012)+vec3(l*l*.9),clamp(agua*1.25,0.,1.)*uAc.a*f); }
  if(uSo.w>.002&&fondo>.002){ vec2 p=(q-uSp.xy-uSo.xy)/uSo.z+uSp.xy; p+=(vec2(rR(q*.0040+uT*.030),rR(q.yx*.0040-uT*.026))-.5)*22.; float lo=uSp.z, s=0.; for(int i=0;i<5;i++){ float a=float(i)*1.2566+.4; vec2 o=i==0?vec2(0.):vec2(cos(a),sin(a))*(lo*5.); s+=clamp(textureLod(uFo,U(p+o),lo).a*2.-1.,0.,1.); } vec2 b=step(vec2(4.),p)*step(p,uM-4.); c*=1.-uSo.w*fondo*(s/5.)*mix(1.,b.x*b.y,.9); }
  return c; }
// el brillo de más aplastado hasta el tope, con el color de lo que lo rodea
vec3 aplasta(vec3 c,float l,vec2 q){ vec3 b=P0(q,4.6); return mix(c/max(l,1e-3),b/max(lz(b),1e-3),smoothstep(uTo*.6,uTo*1.2,l))*(l<uTo?l:uTo+(l-uTo)*.05); }
// lo que está apagado: de su color (uEm) o, con un tope, lo mismo que lo rodea (el brillo de más se aplasta y la forma se pierde en el fondo)
vec3 apagado(vec3 c,float l,vec2 q){ if(uTo<=0.) return uEm*pow(l<-uTo||uTo==0.?l:-uTo+(l+uTo)*.05,1.1); if(uLf>.5){ vec3 d=vec3(c.r,min(c.g,max(c.r,c.b)*1.04),c.b); d*=min(1.,uTo/max(lz(d),1e-3)); return mix(textureLod(uFo,U(q),0.).rgb,d,quien(q))*uAmb; } return aplasta(c,l,q)*uAmb; }
// cuánto alumbra lo de alrededor (para que una luz levante lo oscuro): donde ya no hay nadie manda el fondo
float brilloDe(vec2 q,float ido){ float a=lz(P0(q,5.)); return uLf>.5?mix(a,lz(textureLod(uFo,U(q),4.).rgb),ido):a; }
// donde ya no hay nadie no queda ni su resplandor ni su relieve, y lo que está apagado y no es él deja ver el fondo también cuando le pega una luz
void masFondo(inout vec3 c,inout vec3 h,inout vec3 halo,vec2 q,float e,float L,float ido){ if(uLf<.5){ c=mix(c,aplasta(c,lz(c),q),e*(1.-clamp(L*1.6,0.,1.))); return; } float a=quien(q), k=max(e*(1.-clamp(L*1.6,0.,1.))*(1.-a),uVa*(1.-ido)); halo*=(1.-ido)*(1.-uVa); h.gb=mix(vec2(.5),h.gb,a*(1.-ido)*(1.-uVa)); if(k>.002) c=mix(c,textureLod(uFo,U(q),0.).rgb,k); }
// un helecho de escarcha: el tallo curvo y sus barbas a 60 grados, más cortas hacia la punta. L, su largo; s, su dado
float helecho(vec2 r,float g,float L,float s){ vec2 d=vec2(cos(g),sin(g)); float u=dot(r,d), t=u/L; if(t<-.03||t>1.) return 0.; float v=dot(r,vec2(-d.y,d.x))+(s-.5)*.60*L*t*t, a=abs(v), W=L*.40*pow(1.-t,.8)*smoothstep(-.03,.16,t); if(a>W) return 0.;
  float b=u-a*.60, p=max(L*.058,2.6/uZ), k=floor(b/p), f=abs(fract(b/p)-.5)*2., h=hs(vec2(k+s*71.,v>0.?3.:9.)), m=W*(.40+.60*h), an=mix(.60,.14,a/max(m,1e-3)), aa=2./(uZ*p), ba=(1.-smoothstep(an-aa*.5,an+aa,f))*(1.-smoothstep(m*.80,m,a)), ta=1.-smoothstep(0.,1.4/uZ,a-L*.010*(1.-t)-.2); return max(ta,ba*(.50+.50*h)); }
// un campo de helechos, uno por cuadro de lado S: nacen afuera y crecen hacia el punto (cada uno a su hora)
float helechos(vec2 q,float S,float s0){ vec2 ce=floor(q/S); float m=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=ce+vec2(x,y); float a=hs(c+s0), b=hs(c+s0+17.3), e=hs(c+s0+41.7); vec2 o=(c+vec2(a,b))*S, al=uEs.xy-o; float cr=clamp((length(al*vec2(1.,.86))-uEs.z)/uEb+(e-.45)*.9,0.,1.); if(cr<.03) continue; m=max(m,helecho(q-o,atan(al.y,al.x)+(b-.5)*3.0,S*(.60+.40*a)*cr,e)*(.55+.45*a)); } return m; }
// la escarcha: una lámina de hielo que deja ver lo de atrás borroso, con sus helechos encima. uEd: cuánto tapa
vec3 escarchaDe(vec3 c,vec2 q){ float gr=textureLod(uRu,q*.017,0.).g, gg=textureLod(uRu,q*.0052+.4,0.).r, d=length((q-uEs.xy)*vec2(1.,.86)), f=smoothstep(0.,.8,(d-uEs.z)/uEb+(gg-.5)*.9+(gr-.5)*.25), cu=clamp(f*uEs.w,0.,1.); vec2 qh=q+(vec2(gg,textureLod(uRu,q.yx*.0052+.1,0.).r)-.5)*16.; float n=max(helechos(qh,132.,3.),max(.86*helechos(qh,66.,31.),.70*helechos(qh,34.,67.)))*uEs.w; if(cu+n<.004) return c;
  float em=clamp(dot(vec2(dFdx(n),dFdy(n)),vec2(-.8,.8)),-1.,1.); vec3 b=P0(q+(vec2(gr,gg)-.5)*vec2(14.,10.),3.2)*uAmb*1.12; float lb=lz(b); vec3 h=mix(vec3(lb)*vec3(.62,.86,1.10),b,.35)*(.62+.55*gg)+vec3(.052,.076,.104)*(.55+.9*gr); c=mix(c,h,cu*mix(.45,.90,uEd));
  float bo=smoothstep(.02,.30,f)*(1.-smoothstep(.35,.95,f)); c+=vec3(.50,.74,.96)*(n*(.055+.075*uEd+lb*.62)*(.62+.5*gr)+max(0.,em)*(.05+lb*.55)+bo*(.02+lb*.22)*gr)*uEs.w; c*=1.-max(0.,-em)*.42;
  vec2 ce=floor(q*.62), re=fract(q*.62)-.5; c+=vec3(.8,.95,1.)*step(.9955,hs(ce))*pow(max(0.,sin(uT*1.5+hs(ce+7.)*40.)),14.)*uEn*cu*exp(-dot(re,re)*9.); return c; }
// el aliento: sale de la boca, se abre y se deshace en volutas
vec3 vahoDe(vec3 c,vec2 q){ vec2 r=q-uVh.xy, d=vec2(cos(uVh.z),sin(uVh.z)); float u=dot(r,d)/uVh.w; if(u<=-.10||u>=1.35) return c; float u1=max(u,0.), la=dot(r,vec2(-d.y,d.x))+(textureLod(uRu,vec2(u*.36-uT*.070,.23),0.).r-.5)*uVk.x*1.5*u1; vec2 to=(vec2(textureLod(uRu,q*.0042+vec2(-uT*.045,uT*.02),0.).r,textureLod(uRu,q.yx*.0042+vec2(uT*.03,-uT*.05),0.).r)-.5)*(20.+90.*u1); la+=to.x; float v=u+to.y/uVh.w, an=uVk.x*(.20+.80*pow(u1,.75));
  float n=textureLod(uRu,vec2(v*.62-uT*.105,la*.0046/(.40+u1)+.3),0.).r*.58+textureLod(uRu,vec2(v*1.5-uT*.190,la*.0118/(.40+u1)+uT*.02),0.).g*.50, k=exp(-la*la/(an*an))*smoothstep(-.10,.14,v)*smoothstep(uVf.y,uVf.y-.34,v)*smoothstep(uVf.x-.22,uVf.x+.08,v)*(1.-smoothstep(.40,1.25,u1))*smoothstep(.26,.92,n+.12); return mix(c,uVc*(.62+.55*n),clamp(k*uVk.y,0.,.88)); }
vec3 masLuz(vec3 c,vec2 q,vec2 s){ if(gPar>.01) c*=1.-.72*gPar; if(uEs.w>.002) c=escarchaDe(c,q); if(uBy.z>.5){ if(gLab>0.) c=c*mix(.42,1.,smoothstep(0.,46.,gLab))+vec3(1.,.30,.085)*exp(-gLab/26.)*.13*uBz.z*smoothstep(4.,30.,uBx.z)*(.5+rR(gBoc.xy*.011)); if(gGar>.003) c=mix(c,garganta2(gBoc.xy),gGar); } else if(gGar>.5) c=garganta(q); else if(gDie>0.) c=c*mix(.16,.62,clamp((gDie-1.)/16.,0.,1.))+fue(.60)*exp(-(gDie-1.)/2.4)*.95*uBz.z; else if(gLab>0.) c=c*mix(.55,1.,smoothstep(0.,10.,gLab))+vec3(1.,.34,.10)*exp(-gLab/16.)*.16*uBz.z*smoothstep(4.,30.,uBx.z); if(uVk.y>.003) c=vahoDe(c,aq(s,uVk.z)); return c; }
`;

type U = (n: string) => WebGLUniformLocation | null;
/** Le pasa a la tarjeta lo que pidió la toma (después de lo de ui/cuadro_vivo.ts, con su mismo programa puesto). */
export function ponerMas(gl: WebGL2RenderingContext, u: U, m: Mas) {
  const n = m.ojos.length; gl.uniform1i(u('uNo'), n); if (n) { const a = new Float32Array(64), b = new Float32Array(64); m.ojos.forEach((o, i) => { a.set(o.slice(0, 4), i * 4); b.set(o.slice(4, 8), i * 4); }); gl.uniform4fv(u('uOj'), a); gl.uniform4fv(u('uOc'), b); }
  gl.uniform1f(u('uEj'), m.espejo); gl.uniform1f(u('uTo'), m.tope); gl.uniform1f(u('uLf'), m.fondo ? 1 : 0); gl.uniform1f(u('uVa'), m.vacio); gl.uniform1f(u('uNv'), m.nevada); const e = m.escarcha; gl.uniform4f(u('uEs'), e?.x ?? 0, e?.y ?? 0, e?.r ?? 0, e?.k ?? 0); gl.uniform1f(u('uEb'), Math.max(1, e?.an ?? 160)); gl.uniform1f(u('uEn'), e?.brillo ?? 0.5); gl.uniform1f(u('uEd'), e?.densa ?? 0.3);
  const r = m.rio; gl.uniform4f(u('uAc'), r?.c[0] ?? 0, r?.c[1] ?? 0, r?.c[2] ?? 0, r?.k ?? 0); gl.uniform4f(u('uAd'), r?.x ?? 0, r?.y ?? 0, r?.r ?? 0, Math.max(1, r?.an ?? 90));
  const v = m.vaho; gl.uniform4f(u('uVh'), v?.x ?? 0, v?.y ?? 0, v?.a ?? 0, Math.max(1, v?.l ?? 1)); gl.uniform4f(u('uVk'), Math.max(1, v?.an ?? 1), v?.k ?? 0, v?.b ?? 0.5, 0); gl.uniform3f(u('uVf'), v?.de ?? -0.3, v?.hasta ?? 2, 0); gl.uniform3f(u('uVc'), ...(v?.c ?? [0.60, 0.72, 0.84] as V3));
  const s = m.sombra; gl.uniform4f(u('uSo'), s?.dx ?? 0, s?.dy ?? 0, s?.e ?? 1, s?.k ?? 0); gl.uniform3f(u('uSp'), s?.x ?? 0, s?.y ?? 0, s?.suave ?? 2.5);
  const b = m.boca; gl.uniform4f(u('uBx'), b?.x0 ?? 0, b?.x1 ?? 1, b?.h ?? 0, b?.b ?? 120); gl.uniform4f(u('uBz'), b?.arriba ?? 1, b?.dientes ?? 0.4, b?.fuego ?? 1, 0); gl.uniform4f(u('uBy'), b?.hondo ?? 0.1, 0.5, (globalThis as any).__bocaVieja ? 0 : 1, b?.grito ?? 0); if (b) gl.uniform1fv(u('uBm'), new Float32Array(b.m));
}
export type { V2 };
