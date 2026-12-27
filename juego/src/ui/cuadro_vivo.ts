// Los cuadros vivos: el lenguaje de las películas de acto (24 dic 2026, Rick: "revisa la de cada acto porque no estaban AAA"). Los óleos grandes de los siete mundos, los
// siete jefes, Vesperio y las ocho clases (hornear/cuadros_vivos.py), pintados con la tarjeta y con vida adentro. Cada cuadro trae lo cerca que está cada punto y hacia
// dónde mira, así la cámara se mete en la pintura de verdad (lo de adelante tapa a lo de atrás), una luz que se mueve la modela y le echa sombra, el fondo se desenfoca, la
// niebla se queda lejos, y encima corren las nubes, el agua, la tela, el fuego (que se enciende y se apaga por pedazos), el polvo en que se deshace alguien y lo que vuela.
// Un cuadro es una función del tiempo (`Vida`): en cada instante dice dónde está la cámara y qué arde, y nada se integra, así se puede saltar a cualquier segundo.
// Sin tarjeta va la misma cámara sobre la versión de pixel de siempre (cuadroQuieto). `__cuadrosQuietos` la fuerza.
import { ctx, W, H, RES, E } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { imagenPortada } from './portada';
import { pintarMano, progMano, type Mano } from './mano_viva';
import { pintarCorona, progCorona, type Corona } from './corona_viva';
import { mascaraVidrio, volarVidrio, type Vidrio } from './vidrio';
import { mascara3, vidrio3Listo, volar3 } from './vidrio3';
import { Mas, MAS_GLSL, ponerMas } from './cuadro_mas';
import { hayPintura, abrirPintura, cerrarPintura, programa, progListo, textura, ruido, tela, pasar, abrirSueltos, suelto, cuadro as quad, soltarTodo, GLSL, type Pintura, type Prog, type Tela, type Sueltos, type Rect } from './pintura_gl';

const G = window as any, RAIZ = './mov/extra/portada/pelis/', HOJAS = './mov/extra/portada/prologo/';
export type V2 = [number, number]; export type V3 = [number, number, number];

// ------------------------------------------------------------------ los pinceles
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uP,uH,uG,uW,uB,uFo,uMs,uTr;
uniform vec2 uM,uRes,uC,uPar,uDir,uDof,uEt,uDw,uCo,uCd; uniform vec4 uTk; uniform float uZ,uRot,uPiv,uDol,uT,uAn,uVi,uE0,uGl,uAl,uFi,uDi,uFl,uAg,uAb,uHa,uCk,uCs,uTx,uCor,uCl,uNu,uLi;
uniform vec3 uDh; uniform vec4 uHu,uRj,uRk,uVd; uniform vec4 uBo[3],uBp[3]; uniform int uNb; uniform vec4 uWa[8],uWb[8],uS[16],uL[6],uLc[6],uEr,uNi,uDd; uniform vec2 uWp[8]; uniform int uNw,uNs,uNl; uniform vec3 uEm,uAmb,uDc,uFlc,uNd,uCt,uHc;
out vec4 o;
${GLSL}
// el fuego por su calor: hollín, sangre, naranja, amarillo y casi blanco (cada escalón más fuerte que el de abajo: el rojo solo nunca encandila)
vec3 fue(float t){ t=max(t,0.); return vec3(1.42*pow(t,1.15),.74*pow(t,2.05),.27*pow(t,3.7)); }
uniform float uEj; vec2 U(vec2 q){ vec2 u=clamp(q/uM,.0015,.9985); return vec2(abs(uEj-u.x),u.y); } // (uEj: el cuadro mirando para el otro lado)
float D(vec2 q){ return textureLod(uH,U(q),0.).r; }
vec2 aq(vec2 s,float d){ float e=d-uPiv; return uC+s/(1.+uDol*e)-uPar*e; }
vec3 P0(vec2 q,float l){ return textureLod(uP,U(q),l).rgb; }
// quién se va, sube o se deshace: el alfa de la lámina _f, de medio a entero (sin él, todo)
float quien(vec2 q){ return uDh.y>.5?clamp(textureLod(uFo,U(q),0.).a*2.-1.,0.,1.):1.; }
// lo que queda detrás de quien se deshace
vec3 F0(vec2 q,float l){ return textureLod(uFo,U(q),l).rgb; }
vec3 P2(vec2 q,float r){ float l=max(0.,log2(max(r,1.)*.60)); vec3 c=textureLod(uFo,U(q),l).rgb; if(r>=.7){ for(int i=0;i<4;i++){ float a=float(i)*1.5708+.6; c+=textureLod(uFo,U(q+vec2(cos(a),sin(a))*r),l).rgb; } c*=.2; } return c; }
// (y un pelo más allá: el canto pintado de quien falta no puede quedar dibujado en el cielo)
float quienA(vec2 q){ float m=quien(q); for(int i=0;i<8;i++){ float a=float(i)*.7854; m=max(m,quien(q+vec2(cos(a),sin(a))*4.6)); } return smoothstep(0.,.55,m); }
// la pintura con su desenfoque: un disco de siete puntos
vec3 P(vec2 q,float r){ if(r<.7) return P0(q,0.); float l=max(0.,log2(r*uTx*.55)); vec3 c=P0(q,l); for(int i=0;i<6;i++){ float a=float(i)*1.0472+.3; c+=P0(q+vec2(cos(a),sin(a))*r,l); } return c/7.; }
float umbra0(vec2 q){ vec2 w=normalize(uDw+1e-4), e=vec2(dot(q,w),dot(q,vec2(-w.y,w.x))); return dot((q-uDd.xy)/uM.x,uDd.zw)+(fb(q*.0042)-.5)*.26+(rR(vec2(e.x*.0042,e.y*.0210))-.5)*.30+(rR(vec2(e.x*.018,e.y*.050)+.3)-.5)*.11; }
float umbral(vec2 q){ return umbra0(q)+(1.-smoothstep(uDh.x-.04,uDh.x+.02,D(q)))*9.*step(0.,uDh.x)+(1.-quien(q))*9.; }
${MAS_GLSL}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), s=(px-uRes*.5)/uZ; float cr=cos(uRot), sr=sin(uRot); s=vec2(cr*s.x+sr*s.y,-sr*s.x+cr*s.y);
  // la cámara adentro del cuadro: de lo más cerca a lo más lejos, el primer punto que tapa
  vec2 q=aq(s,uPiv); float d=0.;
  if(abs(uPar.x)+abs(uPar.y)+abs(uDol)*40.>.02){ float t=1., tp=1., st=1./16., dq; q=aq(s,1.); dq=D(q); for(int i=0;i<16;i++){ if(dq>=t) break; tp=t; t-=st; q=aq(s,max(t,0.)); dq=D(q); } t=max(t,0.); for(int i=0;i<5;i++){ float tm=(tp+t)*.5; vec2 qm=aq(s,tm); if(D(qm)>=tm){ t=tm; q=qm; } else tp=tm; } }
  // lo que se mueve de a pedazos: el pecho que respira, el farol que se mece, la boca
  for(int i=0;i<8;i++){ if(i>=uNw) break; vec2 e=(q-uWa[i].xy)/uWa[i].zw; float w=max(0.,1.-dot(e,e)); w*=w; if(w>0.){ float a=-uWb[i].z*w, cs=cos(a), sn=sin(a); vec2 r=q-uWp[i]; q=uWp[i]+vec2(cs*r.x-sn*r.y,sn*r.x+cs*r.y)/(1.+uWb[i].w*w)-uWb[i].xy*w; } }
  q=masAntes(q); // (ui/cuadro_mas.ts: los párpados y la boca del cielo)
  // el cielo rajado: cada pedazo de vidrio quedó mirando apenas a otro lado, y la pintura se quiebra en cada raja como en un espejo roto
  vec2 qr=q; float vto=0., vbi=0.; if(uVd.a>1.001){ vec4 m0=textureLod(uMs,U(q),0.); if(m0.a>.002&&m0.r<.5){ float ci0=quien(q), id=floor(m0.a*255.+.5), b1=textureLod(uMs,U(q+vec2(1.1,1.3)),0.).a; vec2 ti=vec2(hs(vec2(id,1.3)),hs(vec2(id,7.7)))-.5, q2=q+ti*2.*(uVd.a-1.); vbi=sign(m0.a-b1)*step(.003,abs(m0.a-b1))*step(.002,b1)*ci0; vto=(hs(vec2(id,3.1))-.5)*ci0*min(1.,(uVd.a-1.)*.25); if(quien(q2)>.5) q=mix(q,q2,ci0); } }
  // lo que sube del agua: ella, corrida hacia abajo y cortada por la línea del mar; donde todavía no está se ve la lámina _f
  float hun=0., esp=0., mia=0.; if(uHu.z>.5){ float li=uHu.x+(rR(vec2(q.x*.0045+uT*.050,uT*.035))-.5)*20.+(rR(vec2(q.x*.019-uT*.11,uT*.06+.3))-.5)*8.; vec2 qm=q-vec2(0.,uHu.y); float on=step(0.,qm.y)*quien(qm)*step(q.y,li); hun=quienA(q);
    float qe=0.; for(int i=-3;i<4;i++) qe+=quien(vec2(q.x+float(i)*13.,li-uHu.y-4.)); esp=smoothstep(.08,.80,qe/7.)*step(4.,li-uHu.y)*exp(-pow((q.y-li-3.)/((4.+11.*uHu.w)*(.45+1.1*fb(vec2(q.x*.011+uT*.09,uT*.13)))),2.)); if(on>.5){ q=qm; hun=0.; mia=1.; } }
  vec3 g=textureLod(uG,U(q),0.).rgb; vec2 wa=textureLod(uW,U(q),0.).rg; vec3 h=textureLod(uH,U(q),0.).rgb; if(hun>0.){ float cl=smoothstep(uRk.w-12.,uRk.w+6.,q.y); g=mix(g,vec3(1.-cl,0.,0.),hun); wa=mix(wa,vec2(cl*.9,0.),hun); h=mix(h,vec3(mix(.06,.44,smoothstep(uRk.w,uRk.w+60.,q.y)),.5,.5),hun); } d=h.r;
  if(uEj>.5) h.g=1.-h.g;
  q+=g.g*uVi*vec2(sin(uT*3.1+q.y*.045+q.x*.02)*2.6+sin(uT*5.3+q.y*.09)*1.1, sin(uT*2.4+q.x*.055)*1.9);
  float ola=0.; if(wa.r>.01){ float f=mix(2.7,.85,smoothstep(.10,.85,d)), n1=rR(vec2(q.x*.0030*f+uT*.019,q.y*.0135*f-uT*.030)), n2=rR(vec2(q.x*.0054*f-uT*.016,q.y*.0250*f-uT*.047)+.41); q+=vec2(n1-.5,(n2-.5)*.75)*uAg*wa.r*(.35+d*1.5); ola=smoothstep(.50,.80,n1*.52+n2*.56); }
  float rf=uDof.y*abs(d-uDof.x);
  // las nubes y el humo corren en dos fases
  vec3 c; if(g.r>.01&&uAn>0.){ float a=fract(uT/7.), wb=abs(2.*a-1.); vec2 v=uDir*g.r+(vec2(rR(q*.0035+uT*.012),rR(q.yx*.0035-uT*.012))-.5)*g.r*uAn*.55; c=mix(P(q-v*(a-.5),rf),P(q-v*(fract(a+.5)-.5),rf),wb); } else c=P(q,rf);
  if(uFi>0.&&rf<.7) c=max(vec3(0.),c+(c-P0(q,1.8))*uFi);
  if(hun>.002){ vec3 fo; if(g.r>.01&&uAn>0.){ float fa=fract(uT/7.), wb=abs(2.*fa-1.); vec2 v=uDir*g.r+(vec2(rR(q*.0035+uT*.012),rR(q.yx*.0035-uT*.012))-.5)*g.r*uAn*.55; fo=mix(P2(q-v*(fa-.5),rf),P2(q-v*(fract(fa+.5)-.5),rf),wb); } else fo=P2(q,rf); c=mix(c,fo,hun); }
  float ido=0.; if(uDi>-.5){ float a=uDi-umbra0(q); vec2 wn=normalize(uDw+1e-4); float he=rR(vec2(dot(q,wn)*.0060-uT*.05,dot(q,vec2(-wn.y,wn.x))*.034)); ido=smoothstep(-.13,.09,a+(he-.5)*.20)*quien(q); if(ido>.002){ vec2 q2=d>uDh.x-.04?aq(s,max(0.,uDh.x-.08)):q; float rf2=uDof.y*abs(uDh.x-.08-uDof.x); vec3 fo=vec3(0.); if(uDh.y>.5){ if(g.r>.01&&uAn>0.){ float fa=fract(uT/7.), wb=abs(2.*fa-1.); vec2 v=uDir*g.r+(vec2(rR(q*.0035+uT*.012),rR(q.yx*.0035-uT*.012))-.5)*g.r*uAn*.55; fo=mix(P2(q2-v*(fa-.5),rf2),P2(q2-v*(fract(fa+.5)-.5),rf2),wb); } else fo=P2(q2,rf2); } c=mix(c,fo*(1.+uDh.z),ido); h=mix(h,vec3(max(0.,uDh.x-.08),.5,.5),ido); g.b*=1.-ido; d=h.r; } }
  // el cielo roto: por donde ya no hay vidrio se ve lo de atrás (con su propia luz), y por las rajas se escapa
  float vh=0.; vec3 vl=vec3(0.); if(uVd.a>.5){ float ci=quien(qr); if(ci>.002){ vec3 ms=textureLod(uMs,U(qr),0.).rgb; c=max(vec3(0.),c*(1.+vto*.62)+vbi*(.020+.26*c)); vh=ms.r*ci; vec3 fo=F0(q,rf>.7?log2(rf*.6):0.); fo+=(fo-F0(q,1.8))*uFi*.8; c=mix(c,fo,vh); float ti=.80+.30*rR(vec2(q.x*.010-uT*.21,q.y*.012+uT*.17)); vl=uVd.rgb*(1.-vh)*ci*(ms.g*2.6+ms.b*.62)*ti+uVd.rgb*vh*lz(fo)*.30*(ti-.95); } }
  if(wa.r>.01) c*=1.+wa.r*uAb*(ola*2.4-.55);
  if(uAc.a>.002||uSo.w>.002||uNv>.002) c=masColor(c,q,wa.r,max(ido,1.-quien(q)));
  float l=lz(c), e=smoothstep(uEt.x,uEt.y,dot(c,uEr.rgb))*g.b;
  // cuánto arde cada cosa
  float sw=0., sl=0.; for(int i=0;i<16;i++){ if(i>=uNs) break; vec2 r=(q-uS[i].xy)/uS[i].z; float w=exp(-dot(r,r)); sw+=w; sl+=w*uS[i].w; } float L=mix(uE0,sl/max(sw,1e-4),clamp(sw*1.6,0.,1.));
  float fl=mix(1.,.74+.34*fb(vec2(q.x*.012,q.y*.010+uT*.28))+.22*rR(vec2(q.x*.035+uT*.09,q.y*.03+uT*.55)),uEr.a);
  vec3 vi=c*fl*max(L,0.)+c*l*max(0.,L-1.)*1.3; vec3 lu=vec3(0.), halo=textureLod(uB,U(q),0.).rgb*max(L,0.)*uGl; if(uLf>.5||uTo>0.) masFondo(c,h,halo,q,e,L,ido);
  // las luces: con la forma del cuadro, y la primera con su sombra
  vec3 n=normalize(vec3(h.gb*2.-1.,.62)); { bool at=hun>.5; float l1=lz(at?F0(q+vec2(2.,0.),1.):P0(q+vec2(1.6,0.),1.)), l2=lz(at?F0(q-vec2(2.,0.),1.):P0(q-vec2(1.6,0.),1.)), l3=lz(at?F0(q+vec2(0.,2.),1.):P0(q+vec2(0.,1.6),1.)), l4=lz(at?F0(q-vec2(0.,2.),1.):P0(q-vec2(0.,1.6),1.)); n=normalize(n+vec3(l2-l1,l4-l3,0.)*2.2*(1.-ido)); n=normalize(mix(n,vec3(0.,0.,1.),smoothstep(2.5,11.,rf)*.92)); } // (lo desenfocado no tiene relieve: si no, el fondo parecía tallado)
  vec3 A=vec3(q,d*uAl);
  for(int i=0;i<6;i++){ if(i>=uNl) break; vec3 v=uL[i].xyz-A; float D2=dot(v,v), at=1./(1.+D2/(uL[i].w*uL[i].w)); at*=at; float df=max(0.,dot(n,v/sqrt(D2+1e-3)))*.86+.14, so=1.;
    if(i==0){ float j=hs(px+uT)*.09; for(int m=1;m<9;m++){ float u=(float(m)-.5)/9.+j; vec3 w=A+v*u*.9; so=min(so,1.-smoothstep(1.,16.,D(w.xy)*uAl-w.z-5.)); if(so<.02) break; } so=mix(1.,so,uLc[0].a>0.?.82*smoothstep(.05,.15,d):0.); }
    lu+=uLc[i].rgb*abs(uLc[i].a)*at*df*so; }
  vec3 al=c*min(3.2,.62/(.17+(hun>.5?lz(F0(q,4.)):brilloDe(q,ido)))); al=mix(al,vec3(lz(al)),uNu); vec3 base=mix(c*mix(uAmb,vec3(1.04),vh),mix(apagado(c,l,q),vi,clamp(L*1.6,0.,1.)),e); c=base+mix(mix(c,vec3(lz(c)),uNu),al,.6)*lu*(1.-vh*.94)+halo*(1.-vh)+vl;
  // el agua que le chorrea al subir, y la espuma donde corta el mar
  if(mia>.5&&uHu.w>.002){ float ca=smoothstep(.50,.86,rR(vec2(q.x*.034,q.y*.0042-uT*.62))*.62+rR(vec2(q.x*.083+.4,q.y*.0100-uT*1.05))*.46); c=mix(c,(vec3(.24,.34,.33)+lu*.6)*(.45+.9*lz(al)),ca*uHu.w*.66); }
  if(esp>.002){ float e1=fb(vec2(q.x*.020+uT*.10,q.y*.036-uT*.42)), e2=fb(vec2(q.x*.062-uT*.22,q.y*.105-uT*.95)), es=esp*1.25+(e1-.5)*.85+(e2-.5)*.45; c=mix(c,vec3(.42,.53,.51)*(.42+lz(lu)*.85)*(.62+.62*e2),clamp(smoothstep(.30,.92,es)*min(1.,esp*3.),0.,.88)); }
  // el mar que se parte: una zanja que se abre desde el horizonte. El piso, negro y con la luz que sale del fondo; las dos paredes, agua que cae
  if(uRj.w>.002&&wa.r>.02){ float v=(q.y-uRk.x)/(uRk.y-uRk.x); if(v>0.){ v=min(v,1.4); float ex=mix(uRj.x,uRj.y,pow(v,.75))+(fb(vec2(q.y*.013,3.1))-.5)*64.*v, an=uRj.z*uRj.w*(.010+pow(v,1.12)), a=(q.x-ex)/max(an,.5), aa=abs(a), sg=a<0.?0.:.37, bo=(rR(vec2(q.y*.045,sg+uT*.12))-.5)*.20+(rR(vec2(q.y*.150,sg+.2-uT*.30))-.5)*.10;
    float den=1.-smoothstep(.94+bo,1.02+bo,aa), pa=clamp((aa-.44)/.56,0.,1.), le=exp(-v*2.3), la=log(abs(q.x-ex)+4.), ba=1./max(aa,.30), hi=rR(vec2(la*.42+sg,ba*.10-uT*.115)), hj=rR(vec2(la*1.35+sg*2.,ba*.21-uT*.26)), hk=rR(vec2(la*3.6+sg*3.,ba*.42-uT*.52)), ca=smoothstep(.40,.82,hi*.46+hj*.36+hk*.24);
    vec3 pr=mix(vec3(.012,.046,.046),vec3(.40,.56,.53),ca*(.16+.84*pa*pa))*(.26+.74*pa)+vec3(.24,.60,.48)*uRk.z*le*(.16+.62*ca)*(.5+.5*pa), pi=vec3(.003,.008,.009)+vec3(.46,.95,.78)*uRk.z*le*le*1.25*exp(-aa*aa*5.)*(.45+.8*fb(vec2(q.x*.020,q.y*.030+uT*.25)));
    float nb=fb(vec2(q.x*.022+uT*.10,q.y*.040+uT*.20)); vec3 ag=mix(pi,pr,smoothstep(.38,.52,aa+(nb-.5)*.14)); ag=mix(ag,vec3(.36,.47,.45)*(.5+.6*nb),exp(-pow((aa-.45)/.11,2.))*smoothstep(.30,.75,nb+.12)*.80);
    float es=(1.-smoothstep(1.0,1.20+.12/(v+.15),aa))*smoothstep(.26,.76,fb(vec2(q.x*.035,q.y*.050-uT*.8))+.28), m=smoothstep(.02,.30,wa.r)*smoothstep(.03,.34,uRj.w); c=mix(c,vec3(.58,.70,.68)*(.42+lz(lu)*.55),es*(1.-den)*m*.92); c=mix(c,ag*(.60+lz(lu)*.45),den*m); } }
  if(gPar>.01||gGar>.003||gDie>0.||gLab>0.||uEs.w>.002||uVk.y>.003) c=masLuz(c,q,s);
  // el haz con sus hebras
  if(wa.g>.01&&uHa>0.){ float he=textureLod(uRu,vec2((q.x*uHc.x-q.y*uHc.y)*.0075,q.y*.0010-uT*.010),0.).r; c+=vec3(.62,.70,.74)*wa.g*uHa*(smoothstep(.32,.86,he)*.30+.03); }
  // la niebla que se queda lejos
  if(uNi.a>0.){ float f=smoothstep(uNd.x,uNd.y,1.-d)*(.38+.95*fb(q*.0021+vec2(uT*uNd.z,-uT*.006)))*uNi.a*(1.-vh*.9); c=mix(c,uNi.rgb*(1.+halo*2.),clamp(f,0.,.97)); }
  // lo que se deshace: por dónde ya pasó no queda nada, el canto arde y el polvo se va con el viento
  if(uDi>-.5){ float aw=0., al=0.; vec2 wn=normalize(uDw+1e-4), wp=vec2(-wn.y,wn.x); vec3 ac=vec3(0.); vec2 qv=aq(s,uPiv);
    for(int i=0;i<16;i++){ float u=(float(i)+hs(px+fract(uT)*37.))/16.; vec2 b=qv-uDw*u*(26.+210.*u); b+=wp*(rR(vec2(qv.x*.0036-uT*.07,qv.y*.0046+u*.22))-.5)*104.*u; float a2=uDi-umbral(b), m=smoothstep(-.17,.02,a2)*(1.-smoothstep(.02,.44,a2)); if(m>.004){ float he=smoothstep(.26,.72,rR(vec2(dot(b,wn)*.0044-uT*.050,dot(b,wp)*.0300))), w=m*(.10+.90*he)*pow(1.-u,1.3); ac+=P0(b,1.+u*3.)*w; aw+=w; } }
    al=1.-exp(-aw*.50); vec3 hu=ac/max(aw,1e-3); c=mix(c,hu*uAmb*1.18+uDc*(.10+.5*lz(hu)),al*.92); }
  // lo que va por detrás de quien está en el cuadro (el aro que se le enciende detrás de la cabeza)
  if(uTk.y>.5){ vec4 a=texture(uTr,gl_FragCoord.xy/uRes); c=mix(c,c*(1.-a.a)+a.rgb,(1.-smoothstep(uTk.x-uTk.w,uTk.x+uTk.w,d))*(1.-smoothstep(uTk.z-50.,uTk.z+50.,q.y))); }
  // las bolas de fuego: ruedan, se abren y se vuelven humo
  for(int i=0;i<3;i++){ if(i>=uNb) break; vec2 r=(q-uBo[i].xy)/uBo[i].z; float ra=length(r); if(ra>1.9) continue; float e=uBo[i].w, se=uBp[i].w; vec2 w=vec2(fb(r*.15+vec2(se,-uT*.040)),fb(r.yx*.15+vec2(se+3.1,uT*.034)))-.5;
    vec2 p1=(r+w*1.5)*.115+vec2(se*.7,uT*.050), p2=(r+w*1.9)*.27+vec2(se,uT*.085), p3=(r+w*2.)*.66+vec2(se*1.7,uT*.14); float b1=1.-texture(uRu,p1).a, b2=1.-texture(uRu,p2).a, b3=rR(p3), bo=b1*.55+b2*.32+b3*.22, f=1.12-ra*1.15+(bo-.52)*1.25, de=smoothstep(.0,.62,f)*uBp[i].z*(1.-smoothstep(uBp[i].x,uBp[i].x+.08,d));
    if(de>.003){ float ca=1.18-e*2.5-ra*.42+(.50-bo)*1.05+(b3-.5)*.30, lu2=.5-.5*clamp(r.y*.9+(b1-.5)*.9,-1.,1.); vec3 hu=mix(vec3(.020,.018,.021),vec3(.168,.150,.146),lu2*(.35+.65*bo)); hu+=vec3(.62,.20,.055)*smoothstep(-.1,.95,r.y)*(1.-e)*uBp[i].y*(.35+.65*bo); c=mix(c,hu,de*(1.-smoothstep(.50,1.,e)*.45)); c+=fue(clamp(ca,0.,1.12))*de*uBp[i].y*smoothstep(-.05,.25,ca); } }
  // la brasa que vuela
  if(uCk>.003){ vec2 r=q-uCo; float av=dot(r,uCd), la=dot(r,vec2(-uCd.y,uCd.x)), hd=length(r), z=uCs, u=clamp(av/uCl,0.,1.); la+=(rR(vec2(av*.0050/z-uT*.60,.37))-.5)*20.*z*u; float an=mix(2.1,12.5,pow(u,.72))*z, ta=smoothstep(uCor,uCor+.05,1.-d);
    float he=rR(vec2(av*.0060/z-uT*1.25,la*.020/(z*(.42+u)))), n2=fb(vec2(av*.013/z-uT*2.1,la*.050/z+uT*.2)), co=step(0.,av)*exp(-la*la/(an*an))*pow(1.-u,1.35), ca=co*(.42+1.05*he)*(.55+.85*n2)*1.55;
    c=mix(c,c*.45,step(0.,av)*exp(-la*la/(an*an*5.))*smoothstep(.02,.30,u)*pow(1.-u,.8)*n2*.7*ta*uCk); c+=((fue(ca)+vec3(1.,.93,.74)*exp(-hd*hd/(9.*z*z))*1.7+vec3(1.,.50,.17)*exp(-hd/(13.*z))*.62)*ta+vec3(1.,.38,.12)*exp(-hd/(64.*z))*.24)*uCk*uCt; }
  // (más allá de la tela, con la cámara libre, no hay nada: si no, el canto se estiraba en rayas)
  { vec2 b0=mix(vec2(-30.),vec2(-6.),uLi), b1=mix(vec2(-1.),vec2(120.,30.),uLi); vec2 b=smoothstep(b0,b1,q)*smoothstep(b0,b1,uM-q); float bb=b.x*b.y; c*=bb;
    // (lo de atrás sigue más allá de la tela: el resplandor del aro se cortaba en un rectángulo)
    if(uTk.y>.5&&bb<1.){ vec4 a=texture(uTr,gl_FragCoord.xy/uRes); c+=a.rgb*(1.-bb)*(1.-smoothstep(uTk.z-50.,uTk.z+50.,q.y)); } }
  c*=1.+uFl*uFlc*1.6; c+=uFlc*uFl*.10; c=max(vec3(0.),c);
  // el hombro de la película: lo que se pasa de luz se dobla sin perder el color (y solo lo muy fuerte se va a blanco)
  float m=max(c.r,max(c.g,c.b)); if(m>.62){ float f2=.62+.38*(1.-exp(-(m-.62)/.52)); c=mix(c*f2/m,vec3(f2),smoothstep(1.4,6.,m)*.42); } o=vec4(c,1.);
}`;
/** El resplandor propio del cuadro: solo lo que arde, achicado y difuso (una vez por cuadro). */
const HALO = `#version 300 es
precision highp float; uniform sampler2D uP,uG; uniform vec2 uRes,uEt; uniform vec4 uEr; out vec4 o;
void main(){ vec2 v=gl_FragCoord.xy/uRes; vec3 s=vec3(0.); float t=0.; for(int y=-4;y<=4;y++) for(int x=-4;x<=4;x++){ vec2 e=vec2(x,y)*vec2(.0125,.0125*uRes.x/uRes.y); float w=exp(-float(x*x+y*y)/9.); vec3 c=textureLod(uP,v+e,4.).rgb; float m=smoothstep(uEt.x*.6,uEt.y*.8,dot(c,uEr.rgb))*textureLod(uG,v+e,0.).b; s+=c*m*w; t+=w; } o=vec4(s/t,1.); }`;
/** Lo que brilla, y su desenfoque en dos pasadas. */
const BRILLO = `#version 300 es
precision highp float; uniform sampler2D uA; uniform vec2 uRes; uniform float uCo2; out vec4 o; void main(){ vec2 v=gl_FragCoord.xy/uRes, e=.5/uRes; vec3 c=(texture(uA,v+e).rgb+texture(uA,v-e).rgb+texture(uA,v+vec2(e.x,-e.y)).rgb+texture(uA,v+vec2(-e.x,e.y)).rgb)*.25; float m=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(uCo2,uCo2+.38,m),1.); }`;
const DIFUSO = `#version 300 es
precision highp float; uniform sampler2D uA; uniform vec2 uRes,uPa; out vec4 o; void main(){ vec2 v=gl_FragCoord.xy/uRes, e=uPa/uRes; vec3 c=texture(uA,v).rgb*.227; c+=(texture(uA,v+e*1.385).rgb+texture(uA,v-e*1.385).rgb)*.316; c+=(texture(uA,v+e*3.231).rgb+texture(uA,v-e*3.231).rgb)*.0703; o=vec4(c,1.); }`;
/** El revelado: el resplandor, los tonos, la viñeta, el grano de película y un pelo de lente en los bordes. */
const FINAL = `#version 300 es
precision highp float; uniform sampler2D uA,uB1,uB2; uniform vec2 uRes; uniform float uT,uSat,uVn,uNe,uBl,uCt2; uniform vec3 uTs,uTl; out vec4 o; float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ vec2 v=gl_FragCoord.xy/uRes, d=v-.5; float r2=dot(d,d); vec2 ca=d*r2*.0055; vec3 c=vec3(texture(uA,v-ca).r,texture(uA,v).g,texture(uA,v+ca).b); c+=(texture(uB1,v).rgb*.55+texture(uB2,v).rgb*.75)*uBl;
  c=max(vec3(0.),c); float m=max(c.r,max(c.g,c.b)); if(m>.80){ float f=.80+.20*(1.-exp(-(m-.80)/.30)); c=mix(c*f/m,vec3(f),smoothstep(1.1,2.6,m)*.5); } float l=dot(c,vec3(.3,.59,.11)); c=clamp(mix(vec3(l),c,uSat),0.,1.); c=min(c*mix(uTs,uTl,smoothstep(.02,.55,l)),vec3(1.)); c=mix(c,c*c*(3.-2.*c),uCt2); c*=1.-smoothstep(.26,.84,length(d*vec2(1.10,1.)))*uVn; c+=(hs(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022*(1.-l*.6); c*=1.-uNe; o=vec4(clamp(c,0.,1.),1.); }`;

// ------------------------------------------------------------------ el pincel: lo que una toma dice en cada instante
export const sua = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a || 1e-6))); return t * t * (3 - 2 * t); };
export const mez = (a: number, b: number, k: number) => a + (b - a) * k;
export const fr = (x: number) => x - Math.floor(x);
export const h1 = (n: number) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);
/** Un golpe que nace en `t0` y se va (`c` por segundo). */
export const golpe = (t: number, t0: number, c = 3) => (t < t0 ? 0 : Math.exp(-(t - t0) * c));
/** El latido: lub-dub cada 1,1 s, de 0 a 1. */
export const lub = (t: number) => { if (t < 0) return 0; const u = fr(t / 1.1) * 1.1; return Math.min(1, Math.exp(-(((u - 0.10) / 0.055) ** 2)) + 0.62 * Math.exp(-(((u - 0.36) / 0.07) ** 2))); };
/** Claves [segundo, valor] con curva suave entre una y otra. */
export function claves(c: [number, number][], t: number): number { if (t <= c[0][0]) return c[0][1]; for (let i = 1; i < c.length; i++) if (t <= c[i][0]) return mez(c[i - 1][1], c[i][1], sua(c[i - 1][0], c[i][0], t)); return c[c.length - 1][1]; }
/** Las de la cámara: [segundo, x, y, acercamiento, giro en grados]. Suaviza de punta a punta y no frena en las del medio. */
export type ClaveCam = [number, number, number, number, number?];
function camino(c: ClaveCam[], t: number): [number, number, number, number] {
  const n = c.length; if (n === 1) return [c[0][1], c[0][2], c[0][3], c[0][4] ?? 0]; let i = 0; while (i < n - 2 && t > c[i + 1][0]) i++; const a = c[i], b = c[i + 1], T = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / T)), pre = c[i - 1], pos = c[i + 2];
  const uno = (k: number) => { const f = (q?: ClaveCam) => (q?.[k] ?? 0) as number, va = pre ? (f(b) - f(pre)) / (b[0] - pre[0]) * T : 0, vb = pos ? (f(pos) - f(a)) / (pos[0] - a[0]) * T : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * f(a) + (u3 - 2 * u2 + u) * va + (-2 * u3 + 3 * u2) * f(b) + (u3 - u2) * vb; };
  return [uno(1), uno(2), uno(3), uno(4)];
}
export class Pincel {
  t = 0; dur = 1; U = 562.5; tactil = E.tactil;
  x = 500; y = 281; z = 1; rot = 0; /** Cuánto se corre lo de adelante respecto de `piv` (en unidades del cuadro) y cuánto se mete la cámara. */ px = 0; py = 0; piv = 0.35; dol = 0; libre = false;
  /** Vida del cuadro: nubes (rumbo y tamaño), viento en la tela, agua (cuánto se mueve y cuánto brilla). */ nube: V2 = [14, -6]; anNube = 30; viento = 1; agua = 0; brilloAgua = 0.5; haz = 0; hazDir: V2 = [1, 0.42];
  /** Lo que arde: cuánto (1 como está pintado), cuánto titila, su resplandor y de qué color queda apagado. */ arde = 1; titila = 1; halo = 0.9; muerto: V3 = [0.16, 0.17, 0.21]; arco: [number, number, number, number, number] = [1, 0, -1.05, 0.05, 0.24]; fuentes: number[][] = [];
  /** La luz: cuánto queda de la pintada y las que se suman [x, y, alto, alcance, r, g, b, fuerza]; la primera echa sombra (con fuerza negativa no). */ amb: V3 = [1, 1, 1]; luces: number[][] = []; relieve = 170; /** Cuánto deja la luz su propio color en vez de teñirse con el de la pintura (el oro sobre lo verde salía limón). */ neutro = 0;
  mueve: number[][] = []; niebla: [V3, number] = [[0, 0, 0], 0]; nieblaDe: V3 = [0.5, 1, 0.012]; foco = 0.5; desenfoque = 0; filo = 0.28;
  deshace = -1; deshaceDe: [number, number, number, number] = [500, 0, 0, 1]; deshaceV: V2 = [1, -0.25]; deshaceC: V3 = [0, 0, 0]; /** Solo se deshace lo que está más cerca que esto (atrás queda la lámina _f del cuadro, o negro si no trae). */ deshaceHondo = -1; /** Cuánto más claro (o más oscuro) queda el fondo donde ya no hay nadie. */ deshaceLuz = 0;
  /** La brasa que vuela. `largo`: hasta dónde llega su cola (recién nacida no puede ser más larga que lo que voló). `tras`: cuánto de cerca la tapa. */ cometa: { x: number; y: number; dx: number; dy: number; k: number; s: number; tinte?: V3; tras?: number; largo?: number } | null = null;
  flash = 0; flashC: V3 = [1, 0.6, 0.34]; sacude = 0; sat = 1; sombras: V3 = [1, 1, 1]; claros: V3 = [1, 1, 1]; vineta = 0.62; negro = 0; brillo = 0.8; umbral = 0.55; contraste = 0.12;
  /** Lo que sube del agua (lo que dice `quien` en la lámina _f): corrido `dy` hacia abajo y cortado por el mar en `y`; `cae`: cuánta agua le chorrea; `hor`: dónde está el horizonte. */ sube: { y: number; dy: number; cae?: number; hor?: number } | null = null;
  /** El mar que se parte: de (x0, y0) en el horizonte a (x1, y1) abajo, `an` de medio ancho abajo, `k` cuánto se abrió, `luz` la que sale del fondo. */ zanja: { x0: number; x1: number; y0: number; y1: number; an: number; k: number; luz?: number } | null = null;
  /** El cielo que se rompe (ui/vidrio.ts): lo de atrás es la lámina _f. */ vidrio: Vidrio | null = null;
  /** La mano que sostiene la Brasa (ui/mano_viva.ts) y lo que va por delante de ella. */ mano: Mano | null = null; manos: Mano[] = []; encima: ((q: Pinta) => void)[] = [];
  /** La Corona de Aun-Saar (ui/corona_viva.ts). Lo que va `atras` (y lo que pinta `detras`) lo tapa todo lo que esté más cerca que `hondo`. */ coronas: Corona[] = []; hondo = 0.32; /** De este alto para abajo no se ve nada de lo de atrás (el pecho a veces es tan hondo como el fondo). */ hondoY = 1e4; detras: ((q: Pinta) => void)[] = [];
  corona(c: Corona) { this.coronas.push(c); return this; }
  cola: ((q: Pinta) => void)[] = [];
  /** Lo de los actos 2, 3 y 4: párpados, espejo, escarcha, el color del río, el vaho, la sombra sola y la boca del cielo (ui/cuadro_mas.ts). */ mas = new Mas();
  /** La cámara por claves. `tel`: el encuadre del teléfono, si el de siempre deja una cabeza fuera (allá la franja que se ve es una cuarta parte más baja). */
  camara(c: ClaveCam[], tel?: ClaveCam[]) { const [x, y, z, r] = camino(tel && W / H > 1.95 ? tel : c, this.t); this.x = x; this.y = y; this.z = z; this.rot = r * Math.PI / 180; return this; }
  /** Una fuente que arde en (x, y) de radio r: `k` 0 apagada, 1 como está pintada, más de 1 avivada. */
  fuente(x: number, y: number, r: number, k: number) { if (this.fuentes.length < 16) this.fuentes.push([x, y, r, k]); return this; }
  luz(x: number, y: number, z: number, r: number, c: V3, k: number, sombra = false) { if (this.luces.length < 6 && k > 0.002) this.luces.push([x, y, z, r, c[0], c[1], c[2], sombra ? k : -k]); return this; }
  /** Mueve un pedazo (óvalo rx, ry alrededor de x, y): lo corre, lo gira alrededor de (gx, gy) y lo agranda. */
  pedazo(x: number, y: number, rx: number, ry: number, o: { dx?: number; dy?: number; g?: number; e?: number; gx?: number; gy?: number }) { if (this.mueve.length < 8) this.mueve.push([x, y, rx, ry, o.dx ?? 0, o.dy ?? 0, o.g ?? 0, o.e ?? 0, o.gx ?? x, o.gy ?? y]); return this; }
  bolas: number[][] = [];
  /** Una bola de fuego que nace en `t0`, rueda hasta el radio `r` y se va en humo en `dura` segundos (`b`: lo que esté más cerca que eso la tapa). */
  bola(t0: number, x: number, y: number, r: number, o: { dura?: number; b?: number; sube?: number; a?: number; fuego?: number; sem?: number } = {}) { const g = this.t - t0, D = o.dura ?? 3.2; if (g < 0 || g > D || this.bolas.length > 2) return this; const e = g / D, cr = 1 - Math.exp(-g * 5.5); this.bolas.push([x, y - (o.sube ?? 26) * g * (1 - e * 0.35), r * (0.18 + 0.72 * cr + 0.55 * e), e, o.b ?? 0.5, o.fuego ?? 1, (o.a ?? 1) * Math.min(1, g * 14) * (1 - sua(0.55, 1, e)), o.sem ?? 0]); return this; }
  dibuja(f: (q: Pinta) => void, delante = false) { (delante ? this.encima : this.cola).push(f); return this; }
}
export type Vida = (k: Pincel, t: number, dur: number) => void;
/** Lo que vuela encima: `X` e `Y` llevan un punto del cuadro (a la hondura `b`) a la pantalla; `u` es cuántos puntos mide una unidad. */
export interface Pinta { S: Sueltos; X: (x: number, y: number, b?: number) => V2; u: number; t: number; w: number; h: number; r: (id: string) => Rect; tactil: boolean }

// ------------------------------------------------------------------ las cosas que vuelan (todas salen del tiempo)
const RAMPA = (u: number): V3 => u < 0.25 ? [1.2, 1.02, 0.7] : u < 0.5 ? [1.2, 0.68, 0.24] : u < 0.75 ? [1.05, 0.38, 0.1] : [0.6, 0.14, 0.04];
const tin = (c: V3, t?: V3): V3 => t ? [c[0] * t[0], c[1] * t[1], c[2] * t[2]] : c;
const raya = (q: Pinta, x: number, y: number, vx: number, vy: number, g: number, l: number, c: V3, a: number) => { const m = Math.hypot(vx, vy) || 1; suelto(q.S, x - vx / m * l / 2, y - vy / m * l / 2, l + g, g, q.r('brasa'), c, a, 1, Math.atan2(vy, vx)); };
/** Brasas que suben de un sitio. */
export const suben = (k: Pincel, x: number, y: number, n: number, ancho: number, alto: number, o: { b?: number; sem?: number; a?: number; viento?: number; tinte?: V3; g?: number } = {}) => k.dibuja((q) => {
  const sem = o.sem ?? 0, b = o.b ?? 0.5; if (q.tactil) n = Math.ceil(n * 0.6);
  for (let i = 0; i < n; i++) { const e = h1(i + sem), vi = 1.6 + e * 2.6, N = (q.t + h1(i + sem + 50) * 9) / vi, u = fr(N), f = Math.floor(N), a = h1(i * 3 + f * 7.1 + sem), c = h1(i * 5 + f * 3.7 + sem), p = q.X(x + (a - 0.5) * ancho + Math.sin(u * 6 + i) * 7 * u + (o.viento ?? 0) * u, y - u * alto * (0.5 + c * 0.8), b), g = (o.g ?? 1) * (0.9 + c * 1.5) * q.u; suelto(q.S, p[0], p[1], g * 2.0, g * 2.0, q.r('brasa'), tin(RAMPA(u), o.tinte), (1 - u) * Math.min(1, u * 8) * 0.95 * (o.a ?? 1), 1); }
});
/** Un puñado de chispas que salta de (x, y) en t0. */
export const chispas = (k: Pincel, t0: number, x: number, y: number, n: number, f: number, o: { b?: number; sem?: number; abre?: number; rumbo?: number; tinte?: V3; /** Un color parejo (agua) en vez del que se enfría. */ c?: V3; a?: number; cae?: number; dura?: number; g?: number; ancho?: number; delante?: boolean } = {}) => k.dibuja((q) => {
  const g0 = q.t - t0, D = o.dura ?? 1.6; if (g0 < 0 || g0 > D * 1.4 + 0.3) return; const sem = o.sem ?? 0; if (q.tactil) n = Math.ceil(n * 0.6);
  for (let i = 0; i < n; i++) { const a = h1(i + sem), c = h1(i + sem + 300), e = h1(i + sem + 600), vi = D * (0.3 + e), g = g0 - h1(i + sem + 1500) * (o.ancho ? 0.22 : 0.05); if (g < 0 || g > vi) continue; const an = (o.rumbo ?? -Math.PI / 2) + (a - 0.5) * Math.PI * (o.abre ?? 0.92), v = f * (0.16 + 1.25 * c ** 2.4), fre = 0.9 + 1.7 * h1(i + sem + 900), ro = 1 - Math.exp(-g * fre), vx = Math.cos(an) * v, vy = Math.sin(an) * v, ca = o.cae ?? 120, p = q.X(x + (h1(i + sem + 1200) - 0.5) * (o.ancho ?? 0) + vx * ro / fre, y + (h1(i + sem + 1800) - 0.5) * (o.ancho ?? 0) * 0.3 + vy * ro / fre + ca * g * g * 0.5, o.b ?? 0.5), u = g / vi, m = Math.exp(-g * fre); raya(q, p[0], p[1], vx * m, vy * m + ca * g, (o.g ?? 1) * (1.6 + e) * q.u, Math.min(Math.hypot(vx * m, vy * m + ca * g) * 0.045, Math.hypot(vx, vy) * ro / fre * 0.7) * q.u, o.c ?? tin(RAMPA(u * 0.95), o.tinte), (1 - u * u) * (o.a ?? 1)); }
}, o.delante);
/** Nieve, ceniza o polvo que llena el aire, con hondura: lo de cerca grande y rápido. */
export const nieve = (k: Pincel, n: number, o: { vx?: number; vy?: number; c?: V3; a?: number; g?: number; sem?: number; suma?: number; vaiven?: number; raya?: number } = {}) => k.dibuja((q) => {
  if (q.tactil) n = Math.ceil(n * 0.6); const c = o.c ?? [0.72, 0.78, 0.9], sem = o.sem ?? 0, vx = o.vx ?? 14, vy = o.vy ?? 34;
  for (let i = 0; i < n; i++) { const b = 0.12 + h1(i + 7 + sem) ** 1.6 * 1.25, x = fr(h1(i + 40 + sem) + q.t * vx * (0.4 + b) / q.w * q.u) * (q.w + 80) - 40 + Math.sin(q.t * (0.7 + h1(i + sem)) + i) * (o.vaiven ?? 7) * b * q.u, y = fr(h1(i + 90 + sem) + q.t * vy * (0.4 + b) / q.h * q.u) * (q.h + 80) - 40, g = (0.7 + b * 1.9) * (o.g ?? 1) * q.u, a = (0.16 + b * 0.34) * (o.a ?? 1); if (o.raya) raya(q, x, y, vx, vy, g, o.raya * b * q.u, c, a); else suelto(q.S, x, y, g * 1.6, g * 1.6, q.r(b > 1.0 ? 'luz' : 'copo'), c, a * (b > 1.0 ? 0.6 : 1), o.suma ?? 0.4); }
});
/** Motas quietas que se prenden al cruzar la luz. */
export const motas = (k: Pincel, x: number, y: number, rx: number, ry: number, n: number, c: V3, o: { a?: number; b?: number; sem?: number; sube?: number; g?: number } = {}) => k.dibuja((q) => {
  const sem = o.sem ?? 0; if (q.tactil) n = Math.ceil(n * 0.6); for (let i = 0; i < n; i++) { const v = (o.sube ?? 4) * (0.4 + h1(i + sem)), px = x + (h1(i + 11 + sem) - 0.5) * 2 * rx + Math.sin(q.t * (0.3 + h1(i + 21 + sem) * 0.5) + i) * 9, py = y + (fr(h1(i + 31 + sem) - q.t * v / (ry * 2)) - 0.5) * 2 * ry, br = Math.max(0, Math.sin(q.t * (0.9 + h1(i + 51 + sem)) + i * 2.4)) ** 2, p = q.X(px, py, o.b ?? 0.5), g = (o.g ?? 1) * (1.1 + h1(i + 61 + sem) * 1.4) * q.u; suelto(q.S, p[0], p[1], g * 1.7, g * 1.7, q.r('brasa'), c, br * (o.a ?? 0.6), 1); }
});
/** Lluvia de lado, con lo de cerca más largo. */
export const lluvia = (k: Pincel, n: number, o: { vx?: number; a?: number; c?: V3; sem?: number } = {}) => k.dibuja((q) => { if (q.tactil) n = Math.ceil(n * 0.6); const vx = o.vx ?? -0.22, c = o.c ?? [0.62, 0.70, 0.82]; for (let i = 0; i < n; i++) { const b = 0.2 + h1(i + (o.sem ?? 0)) * 1.1, v = 620 + b * 760, y = fr(h1(i + 60) + q.t * v / (q.h / q.u + 200)) * (q.h + 200 * q.u) - 100 * q.u, x = fr(h1(i + 30) + (y / q.h) * vx * 0.6 + Math.floor(q.t * v / (q.h / q.u + 200) + h1(i + 60)) * 0.37) * (q.w + 100) - 50; raya(q, x, y, vx, 1, (0.5 + b * 0.5) * q.u, (12 + 26 * b) * q.u, c, (0.05 + 0.13 * b) * (o.a ?? 1)); } });
/** Arena o nieve a ras que corre de lado en hebras. */
export const arena = (k: Pincel, n: number, c: V3, o: { v?: number; y?: V2; a?: number; sem?: number; sube?: number } = {}) => k.dibuja((q) => { if (q.tactil) n = Math.ceil(n * 0.6); const [y0, y1] = o.y ?? [0.35, 1]; for (let i = 0; i < n; i++) { const b = 0.2 + h1(i + 5 + (o.sem ?? 0)) * 1.1, v = (o.v ?? 260) * (0.4 + b), u = fr(h1(i + 15) + q.t * v / 1250), x = (u * 1.2 - 0.1) * q.w, y = mez(y0, y1, h1(i + 25 + (o.sem ?? 0)) ** (0.9)) * q.h - Math.sin(u * 7 + i) * 9 * q.u - (o.sube ?? 0) * u * q.u, a = Math.sin(u * Math.PI) * (0.10 + 0.26 * b) * (o.a ?? 1); raya(q, x, y, Math.sign(o.v ?? 1) || 1, -0.06 + Math.sin(u * 9 + i) * 0.08, (0.6 + b * 0.9) * q.u, (10 + 46 * b * h1(i + 35)) * q.u, c, a); } });
/** Una bandada: nace en (x, y) en t0 y se va hacia (dx, dy). */
export const cuervos = (k: Pincel, t0: number, x: number, y: number, dx: number, dy: number, n: number, o: { b?: number; g?: number; sem?: number; c?: V3; abre?: number } = {}) => k.dibuja((q) => { for (let i = 0; i < n; i++) { const e = h1(i + (o.sem ?? 3)), g = q.t - t0 - e * 0.7; if (g < 0) continue; const f = 1 - Math.exp(-g * 0.9), ab = (o.abre ?? 60), px = x + dx * g * (0.7 + e * 0.6) + (h1(i + 13) - 0.5) * ab * f * 2 + Math.sin(g * 1.7 + i) * 8, py = y + dy * g * (0.7 + h1(i + 23) * 0.6) + (h1(i + 33) - 0.5) * ab * f + Math.sin(g * 2.3 + i * 2) * 6, p = q.X(px, py, o.b ?? 0.5), an = (o.g ?? 1) * (10 + 9 * h1(i + 43)) * q.u, r = q.r('ave' + (Math.floor(g * (9 + e * 4) + i) & 3)), s = dx < 0 ? -1 : 1, a = Math.min(1, g * 5); quad(q.S, [p[0] - an * s, p[1] - an * 0.62, p[0] + an * s, p[1] - an * 0.62, p[0] + an * s, p[1] + an * 0.62, p[0] - an * s, p[1] + an * 0.62], r, o.c ?? [0.05, 0.05, 0.06], a, 0); } });
/** Las hojas de la partitura de Vesperio al viento. */
export const hojas = (k: Pincel, n: number, o: { a?: number; b?: number; e?: number; v?: number; y?: V2; sube?: number } = {}) => k.dibuja((q) => { for (let i = 0; i < n; i++) { const r = q.r('hoja' + (i % 5)); if (!r) return; const vi = 6.5 + h1(i) * 3, u = fr((q.t * (o.v ?? 1) + h1(i + 9) * 9) / vi), b = 0.4 + h1(i + 3) * 0.8, x = -90 + u * 1200 + Math.sin(u * 7 + i) * 40, y = (o.y?.[0] ?? 120) + h1(i + 19) * ((o.y?.[1] ?? 540) - (o.y?.[0] ?? 120)) - u * (o.sube ?? 190) + Math.sin(u * 11 + i * 2) * 34, p = q.X(x, y, b), g = Math.sin(q.t * 1.7 + i * 1.9) * 0.5 + u * 1.4 - 0.7, vo = Math.cos(q.t * (2.1 + h1(i)) + i * 2), ww = r[2] * (o.e ?? 0.8) * q.u * (0.6 + b * 0.6), hh = r[3] * (o.e ?? 0.8) * q.u * (0.6 + b * 0.6) * (0.35 + 0.65 * Math.abs(vo)), l = 0.42 + 0.3 * Math.max(0, vo); suelto(q.S, p[0], p[1], ww, hh, r, [l, l, l * 1.12], Math.sin(u * Math.PI) * (o.a ?? 1), 0, g); } });
/** Una luz blanda en el aire (el halo de una luna, el fogonazo de un farol). */
export const resplandor = (k: Pincel, x: number, y: number, r: number, c: V3, a: number, b = 0.3) => k.dibuja((q) => { const p = q.X(x, y, b); suelto(q.S, p[0], p[1], r * 2 * q.u, r * 2 * q.u, q.r('luz'), c, a, 1); });

// ------------------------------------------------------------------ las pinturas: pedirlas, subirlas, soltarlas
const ALTO: Record<string, number> = { a3r: 561.1, a5b: 992.5, gt: 465.1, t1: 666.7, t2: 666.7, t3: 666.7, es: 619, co: 619, in: 619, la: 619, cd: 619, au: 619, mi: 619, fu: 619, od: 619, ct: 1375 }; const alto = (id: string) => ALTO[id] ?? (/^[jc]/.test(id) ? 1500 : 562.5);
let P: Pintura | null = null, qF: Prog | null = null, qH: Prog | null = null, qB: Prog | null = null, qD: Prog | null = null, qZ: Prog | null = null, S: Sueltos | null = null, ru: WebGLTexture | null = null, nada: WebGLTexture | null = null, falla = false, orden: string[] = [], pidio = 0;
let tA: Tela | null = null, tC: Tela | null = null, t1: Tela | null = null, t2: Tela | null = null, t3: Tela | null = null, t4: Tela | null = null;
interface Lienzo { p: WebGLTexture; h: WebGLTexture; g: WebGLTexture; w: WebGLTexture | null; f: WebGLTexture | null; b: Tela | null; tx: number; arco: string }
const imgs = new Map<string, HTMLImageElement>(), subidos = new Map<string, Lienzo>(), rec = new Map<string, Rect>();
export const conCuadros = () => hayPintura() && !G.__cuadrosQuietos && !falla;
const im = (a: string) => { const i = imgs.get(a); return i && i.complete && i.naturalWidth ? i : null; };
const CON_AGUA = /^(a1|a3|a3r|a5|a5b|a6|a7|j3|j6|l5|n6|r6|in|co)$/, CON_FONDO = /^(v|j2|a6|r6|g1|t1|la|cd)$/;
/** r6 es el mismo cuadro que a6 con otra cosa detrás. */ const BASE = (id: string) => (id === 'r6' ? 'a6' : id);
/** Pide las pinturas de una película, en el orden en que salen (la siguiente se sube mientras corre la de ahora). */
export function pedirCuadros(ids: string[], sueltas: string[] = []) {
  orden = ids; if (!conCuadros()) return; if (!P) { P = abrirPintura(); if (!P) { falla = true; return; } qF = programa(P, FRAG); qH = programa(P, HALO); qB = programa(P, BRILLO); qD = programa(P, DIFUSO); qZ = programa(P, FINAL); S = abrirSueltos(P); S.d = new Float32Array(8 * 6 * 2600); ru = ruido(P); const c = document.createElement('canvas'); c.width = c.height = 2; const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, 2, 2); nada = textura(P, c, { crudo: true }); }
  if (sueltas.includes('carbon') || sueltas.includes('mano')) progMano(P); if (sueltas.includes('corona')) progCorona(P); pidio = performance.now(); const pide = (a: string, r = RAIZ) => { if (imgs.has(a)) return; const i = new Image(); i.decoding = 'async'; i.src = r + a; imgs.set(a, i); i.decode?.().catch(() => { /* nada */ }); };
  for (const id of new Set(ids)) { for (const e of ['', '_h', '_g']) pide(BASE(id) + e + '.webp'); if (CON_AGUA.test(id)) pide(BASE(id) + '_w.webp'); if (CON_FONDO.test(id)) pide(id + '_f.webp'); } if (ids.some((i) => i === 'v' || i === 'l4')) for (let i = 0; i < 5; i++) pide(`hoja${i}.webp`, HOJAS); for (const a of sueltas) if (a !== 'mano' && a !== 'corona') pide(a + '.webp');
}
/** Una figura suelta con su alfa (`<id>.webp`, de hasta unos 370 puntos de alto) que se va a poder pintar con `figura` (ui/pelis_efectos.ts): se pide después de `pedirCuadros`. */
const figs = new Set<string>(); export function pedirFigura(id: string) { if (!P || !conCuadros()) return; figs.add(id); if (imgs.has(id + '.webp')) return; const i = new Image(); i.decoding = 'async'; i.src = RAIZ + id + '.webp'; imgs.set(id + '.webp', i); i.decode?.().catch(() => { /* nada */ }); }
export function soltarCuadros() { if (!P) return; figs.clear(); cerrarPintura(P); P = null; qF = qH = qB = qD = qZ = null; S = null; ru = nada = null; tA = tC = t1 = t2 = t3 = t4 = null; subidos.clear(); for (const m of medias.values()) for (const b of m.bm) b.close(); medias.clear(); rec.clear(); imgs.clear(); orden = []; usaV3 = false; }
/** ¿Se puede arrancar? Los pinceles y el primer cuadro, o ya se esperó bastante (entonces va lo de pixel). */
export const cuadrosListos = (n = 1): boolean => !conCuadros() || !P || performance.now() - pidio > 9000 || (pinceles() && orden.slice(0, n).every((id) => bajado(id)));
const bajado = (id: string) => !!im(BASE(id) + '.webp') && !!im(BASE(id) + '_h.webp') && !!im(BASE(id) + '_g.webp') && (!CON_AGUA.test(id) || !!im(BASE(id) + '_w.webp')) && (!CON_FONDO.test(id) || !!im(id + '_f.webp'));
function pinceles(): boolean { if (!P || P.perdido || falla) return false; let ok = true; for (const q of [qF!, qH!, qB!, qD!, qZ!, S!.q]) if (!progListo(P, q)) { if (q.mal) falla = true; ok = false; } if (ok && !S!.at) atlas(); return ok; }
/** Una pintura a medio subir: sus texturas, una por paso. Un paso con `ya` en false puede contestar que todavía espera (la imagen se está abriendo en otro hilo); con true sube como sea. */
interface Media { L: Lienzo; pasos: ((ya: boolean) => boolean)[]; bm: ImageBitmap[] }
const medias = new Map<string, Media>();
function empezar(id: string): Media {
  const k = E.tactil && id[0] !== 'c' && id[0] !== 'n' && !(id in QUIETO_FIN) ? 0.74 : 1, b = BASE(id), m: Media = { L: { p: null!, h: null!, g: null!, w: null, f: null, b: null, tx: im(b + '.webp')!.naturalWidth * k / 1000, arco: '' }, pasos: [], bm: [] };
  const pon = (de: 'p' | 'h' | 'g' | 'w' | 'f', a: string, o: Parameters<typeof textura>[2]) => {
    // (subirla desde la imagen la descomprime otra vez, entera y frenando: se abre en otro hilo, que solo se puede desde el archivo, y acá se copia. Sin eso, o si ya le toca, sube como siempre)
    let bm: ImageBitmap | null | undefined, pedida = false; const abre = () => { fetch(im(a)!.src).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((q) => createImageBitmap(q, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then((q) => { if (medias.get(id) === m) { bm = q; m.bm.push(q); } else q.close(); }).catch(() => { bm = null; }); };
    m.pasos.push((ya) => { if (!ya && !pedida) { pedida = true; abre(); return false; } if (!ya && bm === undefined) return false; m.L[de] = textura(P!, bm ?? im(a)!, o); if (bm) { bm.close(); m.bm.splice(m.bm.indexOf(bm), 1); } return true; });
  };
  pon('p', b + '.webp', { mip: true, crudo: true, k }); pon('h', b + '_h.webp', { crudo: true }); pon('g', b + '_g.webp', { crudo: true }); if (CON_AGUA.test(id)) pon('w', b + '_w.webp', { crudo: true }); if (CON_FONDO.test(id)) pon('f', id + '_f.webp', { mip: true, crudo: true });
  medias.set(id, m); return m;
}
function subir(id: string): Lienzo | null {
  const ya = subidos.get(id); if (ya) return ya; if (!bajado(id)) return null; const m = medias.get(id) ?? empezar(id); for (const f of m.pasos.splice(0)) f(true); medias.delete(id); subidos.set(id, m.L); return m.L;
}
/** (27 dic 2026) La pintura que viene, de a una textura por llamada y sin frenar, mientras se ve la toma de antes: subirla entera en su primer cuadro era un tirón en el corte. Devuelve si ya está arriba. */
export function adelantarCuadro(id: string): boolean {
  if (!P || P.perdido || !conCuadros() || !pinceles()) return false; if (subidos.has(id)) return true; if (!bajado(id)) return false;
  const m = medias.get(id) ?? empezar(id); if (m.pasos[0]?.(false)) m.pasos.shift(); if (m.pasos.length) return false; medias.delete(id); subidos.set(id, m.L); return true;
}
function bajarDe(id: string) { const L = subidos.get(id); if (!L || !P) return; for (const t of [L.p, L.h, L.g, L.w, L.f]) if (t) P.gl.deleteTexture(t); if (L.b) { P.gl.deleteTexture(L.b.t); P.gl.deleteFramebuffer(L.b.f); } subidos.delete(id); }
function atlas() {
  const N = 1024, HA = im('farol.webp') || figs.size ? 1024 : 512, c = document.createElement('canvas'); c.width = N; c.height = HA; const g = c.getContext('2d')!; let x = 2, y = 2, al = 0; const lugar = (id: string, w: number, h: number): Rect => { if (x + w + 2 > N) { x = 2; y += al + 2; al = 0; } const r: Rect = [x, y, w, h]; x += w + 2; al = Math.max(al, h); rec.set(id, r); return r; };
  const red = (id: string, n: number, e: number) => { const r = lugar(id, n, n), z = g.createRadialGradient(r[0] + n / 2, r[1] + n / 2, 0, r[0] + n / 2, r[1] + n / 2, n / 2); for (let i = 0; i <= 10; i++) z.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, e).toFixed(4)})`); g.fillStyle = z; g.fillRect(r[0], r[1], n, n); }; red('luz', 128, 2.1); red('copo', 16, 1.1);
  { const b = lugar('brasa', 16, 16), z = g.createRadialGradient(b[0] + 8, b[1] + 8, 0, b[0] + 8, b[1] + 8, 8); z.addColorStop(0, 'rgba(255,255,255,1)'); z.addColorStop(0.32, 'rgba(255,255,255,.95)'); z.addColorStop(0.55, 'rgba(255,255,255,.3)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(b[0], b[1], 16, 16); }
  // el cuervo en cuatro aleteos: el cuerpo de costado y las dos alas
  for (let f = 0; f < 4; f++) { const r = lugar('ave' + f, 64, 40), cx = r[0] + 32, cy = r[1] + 21, a = [-0.95, -0.25, 0.55, -0.1][f]; g.save(); g.beginPath(); g.rect(r[0], r[1], 64, 40); g.clip(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, cy, 11, 3.6, -0.05, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx + 9, cy - 2.4); g.lineTo(cx + 17, cy - 1.2); g.lineTo(cx + 9, cy + 1.6); g.fill(); g.beginPath(); g.moveTo(cx - 9, cy); g.lineTo(cx - 21, cy - 2.6); g.lineTo(cx - 20, cy + 3); g.lineTo(cx - 8, cy + 2.4); g.fill(); for (const [s, l, d] of [[1, 24, 0], [0.8, 19, 4]] as V3[]) { const an = -Math.PI / 2 - a * s * 1.0, ex = cx - 3 - d + Math.cos(an - 0.55) * l, ey = cy + Math.sin(an - 0.55) * l * 0.82 * (a > 0 ? 1 : 1), fx = a > 0.3 ? -1 : 1; g.beginPath(); g.moveTo(cx + 5 - d, cy - 1); g.quadraticCurveTo(cx + 3 - d, (cy + ey * 1) / 2, ex, ey * fx + (fx < 0 ? cy * 2 : 0)); g.lineTo(ex - 5, (ey + 5) * fx + (fx < 0 ? cy * 2 : 0)); g.quadraticCurveTo(cx - 9 - d, cy + 1, cx - 7 - d, cy + 1.5); g.closePath(); g.fill(); } g.restore(); }
  for (let i = 0; i < 5; i++) { const m = im(`hoja${i}.webp`); if (m) { const r = lugar('hoja' + i, m.naturalWidth, m.naturalHeight); g.drawImage(m, r[0], r[1]); } }
  { const m = im('carbon.webp'); if (m) for (let i = 0, a = m.naturalWidth / 4, b = m.naturalHeight; i < 4; i++) { const r = lugar('carbon' + i, a, b); g.drawImage(m, i * a, 0, a, b, r[0], r[1], a, b); } }
  { const m = im('farol.webp'); if (m) for (let i = 0, a = m.naturalWidth / 2, b = m.naturalHeight; i < 2; i++) { const r = lugar('farol' + i, a, b); g.drawImage(m, i * a, 0, a, b, r[0], r[1], a, b); } }
  for (const id of figs) { const m = im(id + '.webp'); if (m) { const r = lugar(id, m.naturalWidth, m.naturalHeight); g.drawImage(m, r[0], r[1]); } }
  S!.at = textura(P!, c, { mip: true }); S!.aw = N; S!.ah = HA; c.width = 1;
}

// ------------------------------------------------------------------ pintar
let grueso = 0, antes = 0, media = 20, desde = 0, usaV3 = false;
/** Mira cuánto tarda de cuadro a cuadro: si va a menos de unos 22 por segundo sostenido, pinta a puntos más gruesos (hasta dos pasos). */
function ritmo() { const n = performance.now(), d = n - antes; antes = n; if (d > 400 || d < 1) { media = 20; desde = n; return; } media += (d - media) * 0.08; if (media > 45 && n - desde > 1200 && grueso < 2) { grueso++; media = 20; desde = n; G.__cuadroGrueso = grueso; } }
/** Pinta el cuadro `id` en el instante t de su toma. Siempre pinta algo: con la tarjeta el vivo, si no la misma cámara sobre el de pixel. */
export function dibujarCuadro(id: string, t: number, dur: number, vida: Vida) {
  const k = new Pincel(); k.t = t; k.dur = dur; k.U = alto(id); vida(k, t, dur);
  if (!conCuadros() || !pinceles()) return cuadroQuieto(id, k); if ((im('hoja4.webp') && !rec.has('hoja4')) || (im('carbon.webp') && !rec.has('carbon0')) || (im('farol.webp') && !rec.has('farol0'))) atlasOtraVez();
  for (const f of figs) if (S!.at && !rec.has(f) && im(f + '.webp')) { atlasOtraVez(); break; }
  const L = subir(id); if (!L) return cuadroQuieto(id, k);
  { const i = orden.indexOf(id); if (i >= 0) { if (t > dur * 0.45) { const s = orden.slice(i + 1).find((o) => o !== id); if (s) { if (G.__sinAdelanto3) subir(s); else adelantarCuadro(s); } } for (const o of [...subidos.keys()]) if (o !== id && orden.lastIndexOf(o) < i) bajarDe(o); } }
  ritmo(); const gl = P!.gl, Wd = Math.round(W * RES), Hd = Math.round(H * RES), s: number = G.__portadaS ?? Math.max(1, Math.round(Hd / 760)) + grueso, w = Math.ceil(Wd / s), h = Math.ceil(Hd / s), U = k.U, { cx, cy, Z } = camaraDe(k, w, h);
  if (P!.cv.width !== w || P!.cv.height !== h) { P!.cv.width = w; P!.cv.height = h; } tA = tela(P!, tA, w, h); const w4 = Math.ceil(w / 4), h4 = Math.ceil(h / 4), w12 = Math.ceil(w / 14), h12 = Math.ceil(h / 14); t1 = tela(P!, t1, w4, h4); t2 = tela(P!, t2, w4, h4); t3 = tela(P!, t3, w12, h12); t4 = tela(P!, t4, w12, h12);
  const ar = k.arco.join(); if (L.arco !== ar) { L.arco = ar; L.b = tela(P!, L.b, 192, Math.round(192 * U / 1000)); pasar(P!, qH!, L.b, L.b.w, L.b.h, [['uP', L.p], ['uG', L.g]], (u) => { gl.uniform2f(u('uRes'), L.b!.w, L.b!.h); gl.uniform2f(u('uEt'), k.arco[3], k.arco[4]); gl.uniform4f(u('uEr'), k.arco[0], k.arco[1], k.arco[2], 1); }); }
  const lista = (a: number[][], n: number, m: number, de = 0) => { const f = new Float32Array(n * m); a.slice(0, n).forEach((v, i) => { for (let j = 0; j < m; j++) f[i * m + j] = v[de + j] ?? 0; }); return f; };
  if (k.vidrio && L.f && !usaV3 && !G.__vidrioViejo) usaV3 = vidrio3Listo(P!); const v3 = usaV3 && !G.__vidrioViejo;
  const lleno: Rect = (() => { const b = rec.get('brasa')!; return [b[0] + 6, b[1] + 6, 4, 4]; })(), mascara = k.vidrio && L.f ? (v3 ? mascara3(P!, k.vidrio, U) : mascaraVidrio(P!, S!, k.vidrio, U, lleno, rec.get('luz')!)) : null, vc = k.vidrio?.c ?? [1, 0.78, 0.40];
  const cr = Math.cos(k.rot), sr = Math.sin(k.rot), X = (x: number, y: number, b = k.piv): V2 => { const e = b - k.piv, f = 1 + k.dol * e, dx = (x - cx + k.px * e) * f * Z, dy = (y - cy + k.py * e) * f * Z; return [dx * cr - dy * sr + w / 2, dx * sr + dy * cr + h / 2]; };
  const q: Pinta = { S: S!, X, u: Math.max(0.6, Z), t, w, h, r: (i) => rec.get(i)!, tactil: E.tactil };
  const conCorona = k.coronas.length > 0 && progListo(P!, progCorona(P!)), corona = (a: Tela, atras: boolean) => { if (conCorona) for (const c of k.coronas) if (!!c.atras === atras) pintarCorona(P!, a, c, X(c.x, c.y, c.b ?? (atras ? k.hondo : 0.9)), Z * c.e, t, ru!); }, hayAtras = k.detras.length > 0 || (conCorona && k.coronas.some((c) => c.atras));
  if (hayAtras) { tC = tela(P!, tC, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, tC.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); for (const f of k.detras) f(q); soltarTodo(P!, S!, tC); corona(tC, true); }
  pasar(P!, qF!, tA, w, h, [['uP', L.p], ['uH', L.h], ['uG', L.g], ['uW', L.w ?? nada!], ['uB', L.b!.t], ['uRu', ru!], ['uFo', L.f ?? nada!], ['uMs', mascara?.t ?? nada!], ['uTr', hayAtras ? tC!.t : nada!]], (u) => {
    gl.uniform4f(u('uTk'), k.hondo, hayAtras ? 1 : 0, k.hondoY, Math.min(0.035, k.hondo * 0.2));
    gl.uniform4f(u('uVd'), vc[0] * (k.vidrio?.luz ?? 0), vc[1] * (k.vidrio?.luz ?? 0), vc[2] * (k.vidrio?.luz ?? 0), mascara ? 1 + (v3 ? k.vidrio!.tuerce ?? 0 : 0) : 0);
    gl.uniform2f(u('uM'), 1000, U); gl.uniform2f(u('uRes'), w, h); gl.uniform2f(u('uC'), cx, cy); gl.uniform2f(u('uPar'), k.px, k.py); gl.uniform1f(u('uZ'), Z); gl.uniform1f(u('uRot'), k.rot); gl.uniform1f(u('uPiv'), k.piv); gl.uniform1f(u('uDol'), k.dol); gl.uniform1f(u('uT'), t + (id.charCodeAt(0) * 7 + (id.charCodeAt(1) || 0) * 3) % 50); gl.uniform1f(u('uTx'), L.tx);
    gl.uniform2f(u('uDir'), k.nube[0], k.nube[1]); gl.uniform1f(u('uAn'), k.anNube); gl.uniform1f(u('uVi'), k.viento); gl.uniform1f(u('uAg'), k.agua); gl.uniform1f(u('uAb'), k.brilloAgua); gl.uniform1f(u('uHa'), k.haz); gl.uniform3f(u('uHc'), k.hazDir[0], k.hazDir[1], 0);
    gl.uniform1i(u('uNw'), k.mueve.length); gl.uniform4fv(u('uWa'), lista(k.mueve, 8, 4)); gl.uniform4fv(u('uWb'), lista(k.mueve, 8, 4, 4)); gl.uniform2fv(u('uWp'), lista(k.mueve, 8, 2, 8));
    gl.uniform4f(u('uEr'), k.arco[0], k.arco[1], k.arco[2], k.titila); gl.uniform2f(u('uEt'), k.arco[3], k.arco[4]); gl.uniform3f(u('uEm'), ...k.muerto); gl.uniform1f(u('uE0'), k.arde); gl.uniform1f(u('uGl'), k.halo); gl.uniform1i(u('uNs'), k.fuentes.length); gl.uniform4fv(u('uS'), lista(k.fuentes, 16, 4));
    gl.uniform3f(u('uAmb'), ...k.amb); gl.uniform1f(u('uAl'), k.relieve); gl.uniform1f(u('uNu'), k.neutro); gl.uniform1f(u('uLi'), k.libre ? 1 : 0); gl.uniform1i(u('uNl'), k.luces.length); gl.uniform4fv(u('uL'), lista(k.luces, 6, 4)); gl.uniform4fv(u('uLc'), lista(k.luces, 6, 4, 4));
    gl.uniform4f(u('uNi'), k.niebla[0][0], k.niebla[0][1], k.niebla[0][2], k.niebla[1]); gl.uniform3f(u('uNd'), ...k.nieblaDe); gl.uniform2f(u('uDof'), k.foco, k.desenfoque); gl.uniform1f(u('uFi'), k.filo);
    gl.uniform1f(u('uDi'), k.deshace); gl.uniform4f(u('uDd'), ...k.deshaceDe); gl.uniform2f(u('uDw'), ...k.deshaceV); gl.uniform3f(u('uDc'), ...k.deshaceC); gl.uniform3f(u('uDh'), k.deshaceHondo, L.f ? 1 : 0, k.deshaceLuz);
    gl.uniform4f(u('uHu'), k.sube?.y ?? 0, k.sube?.dy ?? 0, k.sube && L.f ? 1 : 0, k.sube?.cae ?? 0); gl.uniform4f(u('uRj'), k.zanja?.x0 ?? 0, k.zanja?.x1 ?? 0, k.zanja?.an ?? 0, k.zanja?.k ?? 0); gl.uniform4f(u('uRk'), k.zanja?.y0 ?? 345, k.zanja?.y1 ?? 562, k.zanja?.luz ?? 0, k.sube?.hor ?? 345);
    gl.uniform1i(u('uNb'), k.bolas.length); gl.uniform4fv(u('uBo'), lista(k.bolas, 3, 4)); gl.uniform4fv(u('uBp'), lista(k.bolas, 3, 4, 4));
    const c = k.cometa, m = c ? Math.hypot(c.dx, c.dy) || 1 : 1; gl.uniform1f(u('uCk'), c?.k ?? 0); gl.uniform1f(u('uCs'), c?.s ?? 1); gl.uniform1f(u('uCl'), Math.max(4, Math.min(250 * (c?.s ?? 1), c?.largo ?? 1e4))); gl.uniform2f(u('uCo'), c?.x ?? 0, c?.y ?? 0); gl.uniform2f(u('uCd'), -(c?.dx ?? 1) / m, -(c?.dy ?? 0) / m); gl.uniform3f(u('uCt'), ...(c?.tinte ?? [1, 1, 1] as V3)); gl.uniform1f(u('uCor'), c?.tras === undefined ? -1 : 1 - c.tras);
    gl.uniform1f(u('uFl'), k.flash * acc.destellos); gl.uniform3f(u('uFlc'), ...k.flashC); ponerMas(gl, u, k.mas);
  });
  for (const f of k.cola) f(q); soltarTodo(P!, S!, tA); if (mascara && v3) volar3(P!, tA, k.vidrio!, { cx, cy, Z, rot: k.rot, w, h, t, U, amb: k.amb, tactil: E.tactil }, L.p, L.h, L.f!, ru!); else if (mascara) volarVidrio(P!, S!, tA, k.vidrio!, L.p, U, (x, y) => X(x, y, 0.9), q.u, k.amb, lleno);
  { const ms = k.mano ? [k.mano, ...k.manos] : k.manos; if (ms.length && S!.at && progListo(P!, progMano(P!))) for (const m of ms) pintarMano(P!, tA, m, X(m.x, m.y, 1.05), Z * m.e, t, S!.at, S!.aw, S!.ah, ru!, (i) => rec.get(i)); } corona(tA, false); if (k.encima.length) { for (const f of k.encima) f(q); soltarTodo(P!, S!, tA); }
  const res = (n: Tela) => (u: (s: string) => WebGLUniformLocation | null) => gl.uniform2f(u('uRes'), n.w, n.h), dif = (de: Tela, a: Tela, x: number, y: number) => pasar(P!, qD!, a, a.w, a.h, [['uA', de.t]], (u) => { res(a)(u); gl.uniform2f(u('uPa'), x, y); });
  pasar(P!, qB!, t1, w4, h4, [['uA', tA.t]], (u) => { res(t1!)(u); gl.uniform1f(u('uCo2'), k.umbral); }); dif(t1, t2, 1, 0); dif(t2, t1, 0, 1); dif(t1, t2, 2, 0); dif(t2, t1, 0, 2); dif(t1, t3, 1, 0); dif(t3, t4, 0, 1); dif(t4, t3, 2, 0); dif(t3, t4, 0, 2);
  pasar(P!, qZ!, null, w, h, [['uA', tA.t], ['uB1', t1.t], ['uB2', t4.t]], (u) => { gl.uniform2f(u('uRes'), w, h); gl.uniform1f(u('uT'), t); gl.uniform1f(u('uSat'), k.sat); gl.uniform1f(u('uVn'), k.vineta); gl.uniform1f(u('uNe'), k.negro); gl.uniform1f(u('uBl'), k.brillo); gl.uniform1f(u('uCt2'), k.contraste); gl.uniform3f(u('uTs'), ...k.sombras); gl.uniform3f(u('uTl'), ...k.claros); });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(P!.cv, 0, 0, w, h, 0, 0, w * s, h * s); ctx.restore();
  G.__cuadroVivo = { id, t: +t.toFixed(2), x: +cx.toFixed(1), y: +cy.toFixed(1), Z: +Z.toFixed(3), w, h };
}
function atlasOtraVez() { if (S?.at) { P!.gl.deleteTexture(S.at); S.at = null; rec.clear(); atlas(); } }
/** Dónde cae la cámara de verdad: acercamiento 1 es el ancho entero del cuadro (o lo que haga falta para llenar el alto), y nunca se sale de él. Respira apenas. */
function camaraDe(k: Pincel, w: number, h: number) {
  const fra = h * 0.105, hIn = h - 2 * fra, Z = Math.max(w / 1000, hIn / k.U) * k.z, te = acc.temblor ?? 1, t = k.t; let x = k.x + (Math.sin(t * 0.41) * 1.6 + Math.sin(t * 0.17 + 2) * 1.2) / k.z, y = k.y + (Math.cos(t * 0.33) * 1.3) / k.z; if (k.sacude > 0.01) { x += Math.sin(t * 71) * k.sacude * te; y += Math.sin(t * 57 + 1) * k.sacude * te; }
  if (!k.libre) { const g = Math.abs(k.rot), mx = Math.abs(k.px) * 0.4 + 3, my = Math.abs(k.py) * 0.4 + 3, lx = w / 2 / Z + mx + g * h / 2 / Z, ly = hIn / 2 / Z + my + g * w / 2 / Z; x = lx * 2 >= 1000 ? 500 : Math.min(1000 - lx, Math.max(lx, x)); y = ly * 2 >= k.U ? k.U / 2 : Math.min(k.U - ly, Math.max(ly, y)); }
  return { cx: x, cy: y, Z };
}

// ------------------------------------------------------------------ sin tarjeta: la misma cámara sobre la versión de pixel
const JEFES = ['', 'abadesa', 'rey_sin_sombra', 'madre_cienaga', 'rey_escarcha', 'senor_demonio', 'campana_ahoga', 'aun_saar'];
/** Los de los finales no tienen su versión de pixel: va la de su tierra. */
const QUIETO_FIN: Record<string, string> = { gt: 'carga/acto_1', in: 'carga/acto_1', es: 'intro/lamina_1', t1: 'carga/acto_4', t2: 'carga/acto_4', t3: 'carga/acto_4', la: 'carga/acto_4', co: 'carga/acto_4', fu: 'carga/acto_4', od: 'carga/acto_1', cd: 'carga/acto_7', au: 'carga/acto_7', mi: 'carga/acto_7', ct: 'jefes/rey_escarcha' };
const QUIETO = (id: string) => QUIETO_FIN[id] ? QUIETO_FIN[id] + '.webp' : id[0] === 'a' || id[0] === 'n' || id === 'r6' ? `carga/acto_${id[1]}.webp` : id[0] === 'j' ? `jefes/${JEFES[+id[1]]}.webp` : id[0] === 'l' ? `intro/lamina_${id[1]}.webp` : id === 'v' ? 'intro/lamina_4.webp' : id === 'g1' ? 'intro/lamina_1.webp' : `clases/${id.slice(2)}.webp`;
function cuadroQuieto(id: string, k: Pincel) {
  const m = imagenPortada(QUIETO(id)), Wd = Math.round(W * RES), Hd = Math.round(H * RES), { cx, cy, Z } = camaraDe(k, Wd, Hd); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, Wd, Hd);
  if (m) { const v = id === 'v', iw = m.naturalWidth, an = (v ? 1000 / 0.48 : 1000) * Z, al = an * m.naturalHeight / iw, x = Wd / 2 - (cx + (v ? 262 / 0.48 : 0)) * Z, y = Hd / 2 - (cy + (v ? 108 / 0.48 : 0)) * Z; ctx.drawImage(m, Math.round(x), Math.round(y), Math.round(an), Math.round(al)); const o = Math.min(1, k.negro + 0.35 * Math.max(0, 1 - (k.amb[0] + k.amb[1] + k.amb[2]) / 3)); if (o > 0.01) { ctx.globalAlpha = o; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, Wd, Hd); } }
  ctx.restore(); G.__cuadroVivo = { id, quieto: 1, t: k.t };
}
/** Las pide también (pesan poco): son la red por si la tarjeta falla. */
export const pedirQuietos = (ids: string[]) => { for (const id of new Set(ids)) imagenPortada(QUIETO(id)); };
