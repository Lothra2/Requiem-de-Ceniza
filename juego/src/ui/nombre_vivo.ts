// El nombre del juego (24 dic 2026, Rick: "mejora el nombre del juego para que quede mucho más imponente"). Letras dibujadas a mano y forjadas en hornear/nombre/ (letras.py el
// dibujo, forja.py el relieve): hojas de hierro con la brasa adentro. La R y la M bajan y enmarcan DE CENIZA, la tilde es la brasa que cae y la Q la guarda en el ojo.
// Con tarjeta se pinta vivo dentro de la portada (`pintarNombre`): la luna le corre por el hierro, el relámpago lo revela en lo oscuro, el golpe de la brasa lo pone al blanco y se
// enfría de lo fino a lo grueso, las grietas laten desde la Q (dos golpes, como un corazón) y suelta llamas, chispas y ceniza. Sin tarjeta y en las pantallas de carga va el quieto
// (`nombreFijo`) con lo que arde latiendo encima. `__nombreViejo` vuelve al título de antes. `__nombreReloj` para el latido (las pruebas).
import { ctx, E } from '../nucleo/lienzo';
import { IDI } from './comun';
import { programa, progListo, textura, uni, suelto, pasar, tela, ruido, abrirPintura, cerrarPintura, hayPintura, GLSL, type Pintura, type Prog, type Sueltos, type Rect, type Tela } from './pintura_gl';
import { abrirAire, aireListo, aireMal, apagarAire, pasoAire, resplandor, GLSL_FUEGO, type Aire } from './fuego_fluido';

const G = window as any, RAIZ = './mov/extra/portada/nombre/';
export const nombreNuevo = () => !G.__nombreViejo && !G.__tituloViejo;
interface Datos { w: number; h: number; brasa: [number, number, number]; caja: [number, number, number, number]; unidad: number; puntos: [number, number][] }
export interface Barra { w: number; h: number; canal: [number, number]; hoja: [number, number]; medio: number; alto: number }
let datos: Record<string, Datos> | null = null, pidio = false;
const imgs = new Map<string, HTMLImageElement>();
const pide = (a: string) => { let im = imgs.get(a); if (!im) { im = new Image(); im.decoding = 'async'; im.src = RAIZ + a; imgs.set(a, im); im.decode?.().catch(() => { /* nada */ }); } return im; };
const lista = (a: string) => { const im = pide(a); return im.complete && im.naturalWidth ? im : null; };
/** Pide lo que hace falta: el quieto siempre; `vivo` además lo de la tarjeta. */
export function prepararNombre(idi: string, vivo = false) {
  if (!pidio) { pidio = true; fetch(RAIZ + 'nombre.json').then((r) => r.json()).then((d) => { datos = d; }).catch(() => { pidio = false; }); }
  pide(idi + '.webp'); pide(idi + '_g.webp'); if (vivo) for (const c of 'abc') pide(`${idi}_${c}.webp`);
}

/** Una imagen de la carpeta del nombre (null mientras baja) y las medidas de la barra de carga. */
export const imagenNombre = (a: string) => lista(a);
export const datosBarra = (): Barra | null => { if (!pidio) prepararNombre(IDI ? 'en' : 'es'); return (datos as any)?.barra ?? null; };

// ================================================================== el fuego vivo (Rick: "no olvides el fuego vivo al logo, eso le daba un toque diabólico")
// No es un dibujo: es una llama que se calcula. Cada paso el calor nace en los cantos de las letras (los de arriba, que dan las lenguas que se asoman por detrás, y los de abajo, que lamen
// el hierro), en las grietas, en la tilde y en la brasa de la Q; sube empujado por el viento, se tuerce con remolinos de tres tamaños y se enfría más donde el aire está frío.
const FRAG_CALOR = `#version 300 es
precision highp float;
uniform sampler2D uH,uB,uC; uniform vec2 uG; uniform vec3 uQ; uniform float uT,uDt,uAsp,uPren,uGol,uUni,uViv;
out vec4 o;
${GLSL}
float sq(float x){ return x*x; }
void main(){
  vec2 q=gl_FragCoord.xy/uG, e=1./uG;
  float n1=rR(vec2(q.x*4.6+uT*.05,q.y*1.9+uT*.62)), n2=rR(vec2(q.x*10.+.4,q.y*4.4+uT*1.25)), n3=rR(vec2(q.x*2.4-uT*.06,q.y*1.1+uT*.24)), n4=texture(uRu,vec2(q.x*17.,q.y*7.5+uT*2.1)).g;
  vec2 v=vec2((n1-.5)*.62+(n2-.5)*.44+(n4-.5)*.22+.045,-(.50+.72*n3+.22*n1)), r=q-vec2(v.x/uAsp,v.y)*uDt;
  float mz=min(.5,uDt*9.), h=texture(uH,r).r*(1.-mz)+(texture(uH,r+vec2(e.x,0.)).r+texture(uH,r-vec2(e.x,0.)).r)*mz*.38+(texture(uH,r+vec2(0.,e.y)).r+texture(uH,r-vec2(0.,e.y)).r)*mz*.12; h=max(0.,h-(.95+4.3*rR(vec2(q.x*7.4+uT*.10,q.y*3.0+uT*.95))*(.55+.9*n4)+h*1.1)*uDt);
  float m=texture(uC,q).r, up=texture(uC,q-vec2(0.,e.y*1.7)).r, dn=texture(uC,q+vec2(0.,e.y*1.7)).r, te=clamp((m-up)*1.4,0.,1.), be=clamp((m-dn)*1.4,0.,1.), G=textureLod(uB,q,1.4).g;
  vec2 u=q*vec2(1./uUni,1./(uUni*uAsp)); float dq=distance(u,uQ.xy), tl=mod(uT-dq*.00020,2.7), lat=exp(-sq((tl-.14)/.10))+.62*exp(-sq((tl-.44)/.12)), pren=smoothstep(0.,1.,(uGol*3400.-dq)/520.)*uPren;
  // no arde todo a la vez: el fuego corre por las letras, se apaga en una y prende en la de al lado
  float zo=rR(vec2(q.x*1.45-uT*.040,q.y*.62+uT*.055))*.64+rR(vec2(q.x*4.1+uT*.09,q.y*1.7-uT*.05))*.36, chi=smoothstep(.655,.70,q.y), act=smoothstep(.41,.66,zo+lat*.10+.03)*mix(1.,.58,chi), pa=.50+.62*rR(vec2(q.x*26.,uT*2.6+q.y*4.));
  float s=((te*1.08+be*mix(.80,.52,chi))*act*pa+G*mix(.60,.46,chi)*(.7+.5*pa))*pren*uViv; s=max(s,smoothstep(uQ.z*1.02,uQ.z*.60,dq)*(.78+.20*pa)*pren);
  s=max(s,m*(1.15*exp(-uGol*5.5))*step(0.,uGol)*(.6+.6*pa)*uViv);           // (la bocanada del golpe)
  h=max(h,s); o=vec4(clamp(h+(hs(q*uG+uT)-.5)/255.,0.,1.),0.,0.,1.);
}`;
// (24 dic 2026) El fuego de ahora es un fluido (fuego_fluido.ts): acá solo se dice de dónde nace. r la llama (cuánto dura: 1 alta, 0,3 un lengüetazo), g el calor, b cuánto se hincha (el golpe).
/** Cuánto más alta que la lámina de las letras es la caja del fuego (por arriba): si no, la llama de la tilde se cortaba a regla. */
const ARR = 0.2;
const FRAG_FUENTE = `#version 300 es
precision highp float;
uniform sampler2D uB,uC; uniform vec2 uG; uniform vec3 uQ; uniform float uT,uAsp,uGol,uUni,uViv,uAviva;
out vec4 o;
${GLSL}
float sq(float x){ return x*x; }
void main(){
  vec2 q=gl_FragCoord.xy/uG, e=1./uG; q.y=q.y*${(1 + ARR).toFixed(2)}-${ARR.toFixed(2)}; e.y*=${(1 + ARR).toFixed(2)}; if(q.y<.002){ o=vec4(0.); return; } float m=texture(uC,q).r, up=texture(uC,q-vec2(0.,e.y*1.6)).r, dn=texture(uC,q+vec2(0.,e.y*1.6)).r, te=clamp((m-up)*1.7,0.,1.), be=clamp((m-dn)*1.5,0.,1.), G=textureLod(uB,q,1.2).g;
  vec2 u=q*vec2(1./uUni,1./(uUni*uAsp)); float dq=distance(u,uQ.xy), tl=mod(uT-dq*.00020,2.7), lat=exp(-sq((tl-.14)/.10))+.62*exp(-sq((tl-.44)/.12)), pren=smoothstep(0.,1.,(uGol*3400.-dq)/520.);
  // el fuego corre por las letras: donde manda sale alto, en lo demás apenas lame. Nunca se apaga del todo
  float zo=rR(vec2(q.x*1.30-uT*.050,q.y*.55+uT*.031))*.60+rR(vec2(q.x*3.7+uT*.083,q.y*1.5-uT*.047))*.40, chi=smoothstep(.655,.70,q.y), fu=smoothstep(.36,.68,zo+lat*.09+uAviva*.30);
  float bo=rR(vec2(q.x*15.+uT*.21,uT*.9+q.y*3.)), b2=texture(uRu,vec2(q.x*31.-uT*.4,uT*1.9+q.y*5.)).g, pa=smoothstep(.30,.62,bo*.62+b2*.38+fu*.16);
  float alta=mix(.34,1.,fu)*mix(1.,.62,chi);
  float s=max(te*alta*pa, be*mix(.30,.62,fu)*pa*mix(1.,.7,chi)); s=max(s,G*(.24+.30*fu+.20*lat)*(.4+.6*pa)); s*=pren;
  float ojo=smoothstep(uQ.z*1.02,uQ.z*.62,dq); s=max(s,ojo*(.42+.55*smoothstep(.35,.62,b2*.5+bo*.5)+.14*lat)*pren);
  float boca=step(0.,uGol)*exp(-uGol*7.); s=max(s,m*boca*step(.10,boca)); s*=uViv;
  o=vec4(s,s*1.02+ojo*pren*.25,m*boca*.9+ojo*pren*.02,1.);
}`;
/** El color de la llama a partir del calor: el canto comido por el aire, rojo afuera, naranja, y el blanco solo donde nace. */
const LLAMA = `
vec3 llama(sampler2D H, vec2 q, float t){ vec2 w=(vec2(texture(uRu,vec2(q.x*9.,q.y*4.+t*.9)).g,texture(uRu,vec2(q.y*5.+t*.4,q.x*7.)).g)-.5)*vec2(.0075,.016); float h=texture(H,q+w).r, d=texture(uRu,vec2(q.x*15.,q.y*6.5+t*1.7)).g; float f=smoothstep(.05+.17*d,.86,h); return vec3(smoothstep(0.,.34,f)*1.12,pow(f,1.75)*.86,pow(max(0.,f-.36),2.1)*1.0)*(.92+.16*d); }`;
const FRAG_LLAMA = `#version 300 es
precision highp float; uniform sampler2D uH,uC; uniform vec2 uRes; uniform float uT,uFz; out vec4 o;
${GLSL}
${LLAMA}
void main(){ vec2 q=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes; float m=texture(uC,q).r, b=(texture(uH,q+vec2(0.,.020)).r+texture(uH,q+vec2(.008,.055)).r+texture(uH,q+vec2(-.010,.095)).r)/3.; o=vec4((llama(uH,q,uT)*mix(vec3(1.),vec3(.95,.66,.40)*.55,m)+vec3(1.,.28,.05)*b*mix(.40,.16,m))*uFz,1.); }`;
const FRAG_LLAMA2 = `#version 300 es
precision highp float; uniform sampler2D uH,uV,uHa,uC; uniform vec2 uRes,uTam; uniform float uT,uFz,uAsp; out vec4 o;
${GLSL}${GLSL_FUEGO}
void main(){ vec2 q=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes; float m=texture(uC,vec2(q.x,q.y*${(1 + ARR).toFixed(2)}-${ARR.toFixed(2)})).r; vec3 ha=texture(uHa,q).rgb; vec4 l=fuegoDe(uH,uV,q,uTam,uAsp,uT); o=vec4((l.rgb*mix(vec3(1.),vec3(.95,.74,.55)*.58,m)+ha*mix(vec3(.42,.30,.26),vec3(.26,.15,.09),m))*uFz,1.); }`;
// ================================================================== el pincel
const fragNombre = (fl: boolean) => `#version 300 es
precision highp float;
uniform sampler2D uA,uB,uC,uH; uniform vec2 uRes,uLz; uniform vec4 uCaja; uniform vec3 uQ,uRay; uniform float uT,uUni,uAsp,uGol,uSale,uLl;
out vec4 o;
${GLSL}
${fl ? 'uniform sampler2D uV,uHa; uniform vec2 uTam;\n' + GLSL_FUEGO : LLAMA}
vec2 hh(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
float vor(vec2 p){ vec2 i=floor(p), f=p-i; float a=9.,b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y); float d=length(g+.12+.76*hh(i+g)-f); if(d<a){ b=a; a=d; } else b=min(b,d); } return b-a; }
float sq(float x){ return x*x; }
float esp(vec3 N, vec3 L, float p){ return pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),p); }
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), q=(px-uCaja.xy)/uCaja.zw;
  ${fl ? `vec2 q0=vec2(q.x,(q.y+${ARR.toFixed(2)})/${(1 + ARR).toFixed(2)}); if(uGol>0.){ float ca=min(1.,texture(uH,q0+vec2(0.,.010)).r); q+=(vec2(texture(uRu,vec2(q.x*9.,q.y*4.+uT*.62)).g,texture(uRu,vec2(q.x*7.+.4,q.y*5.+uT*.71)).g)-.5)*ca*vec2(.0021,.0042); }   // (el aire caliente tiembla)` : ''}
  vec2 u=q*vec2(1./uUni,1./(uUni*uAsp));
  vec4 a=texture(uA,q,-.45), b=texture(uB,q,-.45), c=texture(uC,q,-.45); if(q.y<.001){ a=vec4(.5,.5,1.,0.); b=vec4(0.); c=vec4(0.); } float al=clamp((c.b-.035)/.93,0.,1.), m=smoothstep(.05,.14,c.b)*clamp(c.r/max(c.b,.01),0.,1.), fe=b.r, G=b.g, gr=b.b, bajo=al>.5?c.g:.5, alto=1.-bajo;
  vec2 e=u-uQ.xy; float dq=length(e);
  // el corazón: dos golpes que salen de la brasa de la Q y corren por las grietas
  float tl=mod(uT-dq*.00020,2.7), lat=exp(-sq((tl-.14)/.085))+.62*exp(-sq((tl-.44)/.10)), t0=mod(uT,2.7), la0=exp(-sq((t0-.10)/.085))+.62*exp(-sq((t0-.40)/.10));
  // la lumbre prende desde la brasa (y desde la tilde) cuando cae la del cielo
  float pren=uGol<=0.?0.:smoothstep(0.,1.,(uGol*3400.-dq)/520.), arde=(.60+.42*rR(u*.0014+vec2(uT*.045,-uT*.085))+.80*lat)*pren, lum=pren*(.86+.10*sin(uT*7.3+u.x*.002)*sin(uT*2.1)+.16*lat);
  vec3 N=vec3((a.rg*2.-1.)*1.18,0.); N.xy*=min(1.,.985/max(1e-3,length(N.xy))); N.z=sqrt(max(.03,1.-dot(N.xy,N.xy)));
  // el calor de la forja: al blanco en el golpe, y se va primero de lo fino y de los cantos
  float te=uGol<0.?.10*smoothstep(-.7,0.,uGol):1.34*exp(-uGol/mix(.50,2.5,smoothstep(.05,1.,gr)))*(.66+.34*N.z)*(.86+.28*rR(u*.004+uT*.02)); vec3 hot=lumbre(te);
  // la luna, que se corre despacio y hace brillar el hierro; la lumbre de abajo; el incendio de la derecha; el relámpago
  vec3 L1=normalize(vec3(-.50+uLz.x,.74,.46+uLz.y)), L3=normalize(vec3(.10,-.86,.50)), L4=normalize(vec3(.86,.08,.50)); float d1=max(dot(N,L1),0.), baj=pow(bajo,1.4);
  vec3 base=fe*vec3(.93,.96,1.04), k=base*(d1*1.30*(.52+.48*alto)*vec3(.88,.96,1.12)+max(dot(N,L3),0.)*(.10+.52*baj)*lum*vec3(1.5,.52,.16)+max(dot(N,L4),0.)*.26*lum*vec3(1.3,.62,.30)+vec3(.074,.084,.105));
  ${fl ? `// lo que el fuego le pone al hierro: de donde arde más cerca, y se mueve con él
  vec3 ha=texture(uHa,q0).rgb*uLl; vec2 dh=vec2(texture(uHa,q0+vec2(.012,0.)).r-texture(uHa,q0-vec2(.012,0.)).r,texture(uHa,q0-vec2(0.,.030)).r-texture(uHa,q0+vec2(0.,.030)).r)*uLl; vec3 LF=normalize(vec3(dh*4.5,.30+ha.r*.25));
  k+=base*(max(dot(N,LF),0.)*2.6+.16)*ha*vec3(1.35,1.05,.9)+esp(N,LF,11.)*ha*vec3(1.5,1.25,1.0)*(.35+.65*fe);` : `float Hb=(texture(uH,q+vec2(0.,.020)).r+texture(uH,q+vec2(.008,.055)).r+texture(uH,q+vec2(-.010,.095)).r+texture(uH,q+vec2(0.,-.012)).r)*.25*uLl; k+=base*(max(dot(N,L3),0.)*1.5+.34)*Hb*vec3(1.9,.66,.17)+esp(N,L3,12.)*Hb*vec3(1.3,.52,.14)*.8;`}
  k+=esp(N,L1,26.)*(.50+.6*fe)*(.50+.50*alto)*vec3(.80,.88,1.0)*1.45+esp(N,normalize(vec3(-.62,.52,.58)),7.)*.17*vec3(.58,.66,.80)+(esp(N,L3,9.)*(.10+.42*baj)*vec3(1.2,.46,.13)+esp(N,L4,16.)*.24*vec3(1.2,.60,.28))*lum;
  { vec3 LR=normalize(vec3(uRay.xy,.50)); k+=(base*max(dot(N,LR),0.)*2.3+esp(N,LR,16.)*.95)*vec3(.62,.75,1.12)*uRay.z; }
  k*=a.b*.75+.25; k*=1.-.72*G*(1.-min(1.,arde)); k=k/(1.+max(vec3(0.),k-.72)*.62);
  // lo que arde adentro y su resplandor en el hierro
  float g3=textureLod(uB,q,3.).g, g5=textureLod(uB,q,5.).g; k+=lumbre(G*arde*1.28)*1.22+vec3(1.5,.42,.08)*g3*arde*.80+vec3(1.2,.24,.04)*g5*arde*1.1; k=mix(k,hot*1.12,smoothstep(.06,.62,te))+hot*.22;
  // el canto grueso
  float la=max(-N.y,0.); vec3 w=vec3(.030,.032,.040)*(1.+uRay.z*2.)+la*(.05+.55*bajo)*(.35+.65*a.b)*(.12+.88*lum)*vec3(.92,.27,.07)*(.75+.5*fe)+max(-N.x,0.)*.05*vec3(.6,.75,1.)*(1.+3.*uRay.z)+hot*.55; vec3 col=mix(w,k,m);
  // la sombra ancha que lo despega de la noche
  float so=al>.5?1.:pow(c.g,1.5)*.74; float A=1.-(1.-al)*(1.-so);
  col*=al;
  // el fuego vivo: entero por detrás y en los huecos, a media fuerza delante del hierro (se lee la letra y la lamen las llamas)
  ${fl ? `if(uGol>0.){ vec4 ll=fuegoDe(uH,uV,q0,uTam,uAsp/${(1 + ARR).toFixed(2)},uT)*uLl; float dl=.13+.34*bajo+.22*(1.-N.z); col=col*(1.-ll.a*mix(.80,.30*(.4+bajo),m))+ll.rgb*mix(vec3(1.),vec3(1.,.84,.70)*dl,m)+ha*vec3(.42,.30,.26)*(1.-m*.75); A=max(A,ll.a*.55*(1.-m)); }` :
  `if(uGol>0.){ vec3 ll=llama(uH,q,uT)*uLl; float dl=.46+.24*bajo; col=col*(1.-min(.55,ll.r*.34)*m)+ll*mix(vec3(1.10),vec3(1.05,.70,.42)*dl,m)+vec3(1.,.28,.05)*Hb*.42*(1.-m); }`}
  // la brasa en el ojo de la Q: un carbón negro partido que late, y sus lenguas
  float R=uQ.z*(1.+.045*la0*pren), rr=dq/R; float vb=smoothstep(-.5,.0,uGol)*(.25+.75*max(pren,smoothstep(-.4,0.,uGol)*.5));
  if(rr<4.6){ vec2 z=e/R; z.y=-z.y; float bo=rR(z*.11+.31), r2=rr*(1.+(bo-.5)*.42), mb=0.;
    if(r2<1.06){ float zz=sqrt(max(0.,1.-r2*r2)); vec2 wv=z/(.55+.45*zz); wv+=(vec2(rR(wv*.09+uT*.004),rR(wv.yx*.09+.5))-.5)*.9; float v1=abs(fb(wv*.085+.17)-.5), v2=abs(fb(wv.yx*.17+.61)-.5);
      float fg=(1.-smoothstep(.008,.045,v1))*(.92+.50*la0)+(1.-smoothstep(.006,.040,v2))*.55*smoothstep(.35,.75,bo+.12-z.y*.30)+smoothstep(.74,1.,r2)*(.56-.42*z.y)+(1.-smoothstep(.03,.17,v1))*.26;
      vec3 cb=(.03+.22*max(0.,-z.x*.45+z.y*.62+zz*.5)*(.5+bo))*vec3(.95,.80,.78)+lumbre(fg*(.86+.30*la0)*vb)*1.10; mb=smoothstep(1.05,.96,r2); col=mix(col,cb*max(vb,.35),mb); A=max(A,mb); }
    col+=(vec3(1.,.36,.09)*exp(-max(0.,rr-1.)*1.5)*.40*vb*(.8+.5*la0)+vec3(1.,.28,.06)*exp(-rr*.62)*.26*vb*(.8+.4*la0))*(1.-.88*mb); }
  // el fogonazo del golpe
  if(uGol>0.) col+=vec3(1.,.52,.20)*exp(-uGol*7.)*(textureLod(uC,q,5.).b*.8+.10*exp(-dq/1500.));
  o=vec4(col,A)*uSale;
}`;
export interface Fuego { q: Prog; a: Tela; b: Tela; t: number; gol: number; /** el fluido (null: el calor de antes) */ aire: Aire | null }
const ASPECTO = 2.56;
/** `__fuegoLogoViejo` vuelve al de antes. */
export function abrirFuego(P: Pintura): Fuego {
  const aire = G.__fuegoLogoViejo ? null : abrirAire(P, ASPECTO / (1 + ARR), G.__fuegoGh ?? (E.tactil ? 66 : 84), G.__fuegoDh ?? (E.tactil ? 256 : 352), G.__fuegoVueltas ?? 14); if (aire) return { q: programa(P, FRAG_FUENTE), a: aire.D[0], b: aire.D[1], t: -1, gol: -1, aire };
  const w = E.tactil ? 512 : 704, h = Math.round(w / 2.56); return { q: programa(P, FRAG_CALOR), a: tela(P, null, w, h), b: tela(P, null, w, h), t: -1, gol: -1, aire: null }; }
/** Avanza el fuego hasta la hora `t`. Si el reloj saltó (o lo tiene quieto una prueba) corre los pasos que hagan falta para que esté parejo. */
export function pasoFuego(P: Pintura, F: Fuego, N: Nombre, o: { t: number; gol: number; viv: number }) {
  if (F.aire) { pasoFluido(P, F, F.aire, N, o); return; }
  const gl = P.gl, d = datos![N.idi], asp = d.w / d.h, dv = o.t - F.t, salto = F.t < 0 || dv < 0 || dv > 0.6 || Math.abs(o.gol - F.gol - dv) > 0.3; const paso1 = 1.55 / (1.20 * F.a.h); let n = salto ? Math.ceil(0.62 / paso1) : Math.max(1, Math.min(9, Math.ceil(dv / paso1))), dt = salto ? paso1 : Math.min(paso1 * 1.25, dv / n); if (!salto && dv <= 0) { n = 2; dt = paso1; }
  const q0 = [d.brasa[0] / d.unidad, d.brasa[1] / (d.unidad * asp), d.brasa[2] / d.unidad];
  if (salto) for (const x of [F.a, F.b]) { gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  for (let i = 0; i < n; i++) { const atras = (n - 1 - i) * dt; pasar(P, F.q, F.b, F.b.w, F.b.h, [['uH', F.a.t], ['uB', N.tex.get('b')!], ['uC', N.tex.get('c')!], ['uRu', (N as any).ru]], (u) => { gl.uniform2f(u('uG'), F.b.w, F.b.h); gl.uniform3f(u('uQ'), q0[0], q0[1], q0[2]); gl.uniform1f(u('uT'), o.t - atras); gl.uniform1f(u('uDt'), dt); gl.uniform1f(u('uAsp'), asp); gl.uniform1f(u('uPren'), 1); gl.uniform1f(u('uGol'), o.gol - atras); gl.uniform1f(u('uUni'), d.unidad); gl.uniform1f(u('uViv'), o.viv); }); const x = F.a; F.a = F.b; F.b = x; }
  F.t = o.t; F.gol = o.gol;
}
const PASO = 1 / 60;
/** Lo mismo con el fluido: a 60 pasos por segundo pase lo que pase con los cuadros (tres por cuadro como mucho). */
function pasoFluido(P: Pintura, F: Fuego, A: Aire, N: Nombre, o: { t: number; gol: number; viv: number }) {
  const gl = P.gl, d = datos![N.idi], asp = d.w / d.h, dv = o.t - F.t, salto = F.t < 0 || dv < 0 || dv > 0.6 || Math.abs(o.gol - F.gol - dv) > 0.3, ru = (N as any).ru; let n: number;
  if (salto) { apagarAire(P, A); n = Math.min(G.__fuegoPrevios ?? 66, Math.max(2, Math.round(Math.max(0, o.gol) / PASO))); } else { A.resto = Math.min(3.99, A.resto + dv / PASO); n = Math.floor(A.resto); A.resto -= n; }
  const q0 = [d.brasa[0] / d.unidad, d.brasa[1] / (d.unidad * asp), d.brasa[2] / d.unidad], K = G.__fuegoK ?? {}, k1 = 1 + ARR; // (las velocidades van en altos de la caja del fuego, que es más alta que la de las letras)
  for (let i = 0; i < n; i++) {
    const tt = o.t - (n - 1 - i) * PASO, gg = o.gol - (n - 1 - i) * PASO;
    if (!(i & 1)) pasar(P, F.q, A.Fu, A.Fu.w, A.Fu.h, [['uB', N.tex.get('b')!], ['uC', N.tex.get('c')!], ['uRu', ru]], (u) => { gl.uniform2f(u('uG'), A.Fu.w, A.Fu.h); gl.uniform3f(u('uQ'), q0[0], q0[1], q0[2]); gl.uniform1f(u('uT'), tt); gl.uniform1f(u('uAsp'), asp); gl.uniform1f(u('uGol'), gg); gl.uniform1f(u('uUni'), d.unidad); gl.uniform1f(u('uViv'), o.viv); gl.uniform1f(u('uAviva'), avivado); });
    pasoAire(P, A, ru, PASO, { t: tt, viento: (K.viento ?? 0.11) / k1, consumo: (K.consumo ?? 1.95) / (1 + avivado * 0.45), sube: (K.sube ?? 4.2) / k1, rizo: K.rizo ?? 9, hincha: K.hincha ?? 2.2, freno: (K.freno ?? 2.8) * k1, dedo: dedo ?? undefined }); dedo = null; avivado *= 0.985;
  }
  if (n) resplandor(P, A); F.t = o.t; F.gol = o.gol; F.a = A.D[0]; F.b = A.D[1];
}
let avivado = 0, dedo: [number, number, number, number, number] | null = null;
/** El fuego del nombre pega un salto (al elegir en el menú, con el trueno). */
export const avivarNombre = (k = 1) => { avivado = Math.min(1.4, avivado + k); };
let mano: [number, number, number] | null = null;
/** El dedo o el ratón pasan por el fuego y se lo llevan: dónde están ahora, en los puntos de la caja `c` del nombre. La velocidad sale de dónde estaban en el cuadro anterior. */
export function soplarNombre(px: number, py: number, c: [number, number, number, number], t: number) {
  const h = c[3] * (1 + ARR), x = (px - c[0]) / c[2], y = (py - c[1] + ARR * c[3]) / h, a = mano, dt = a ? t - a[2] : 0; mano = [px, py, t]; if (!a || dt <= 0.001 || dt > 0.15 || x < -0.08 || x > 1.08 || y < -0.1 || y > 1.1) return;
  const vx = (px - a[0]) / h / dt, vy = (py - a[1]) / h / dt, m = Math.hypot(vx, vy); if (m < 0.04 || m > 22) return; const k = Math.min(1.5, 0.10 + m * 0.30) / m; dedo = [x, y, vx * k, vy * k, 0.085]; // (un manotazo no la apaga: la empuja)
}
export interface Nombre { q: Prog; tex: Map<string, WebGLTexture>; idi: string; F: Fuego | null }
export const abrirNombre = (P: Pintura): Nombre => { const F = G.__nombreSinFuego ? null : abrirFuego(P); return { q: programa(P, fragNombre(!!F?.aire)), tex: new Map(), idi: '', F }; };
/** Todo abajo y arriba de la tarjeta (sube una textura por llamada). */
export function nombreListo(P: Pintura, N: Nombre, idi: string): boolean {
  prepararNombre(idi, true); if (!datos?.[idi]) return false;
  if (N.idi !== idi) { for (const t of N.tex.values()) P.gl.deleteTexture(t); N.tex.clear(); N.idi = idi; }
  for (const c of 'abc') if (!N.tex.has(c)) { const im = lista(`${idi}_${c}.webp`); if (!im) return false; N.tex.set(c, textura(P, im, { mip: true, crudo: true, k: E.tactil ? 0.75 : 1 })); return false; }
  if (N.F && !N.F.q.ok && !progListo(P, N.F.q)) { if (N.F.q.mal) N.F = null; return false; }
  if (N.F?.aire && !aireListo(P, N.F.aire)) { if (aireMal(N.F.aire)) { G.__fuegoLogoViejo = true; N.F = abrirFuego(P); N.q = programa(P, fragNombre(false)); } return false; }
  return progListo(P, N.q);
}
/** Dónde va, en puntos del lienzo de la pintura: la caja de la textura entera a partir del ancho que se quiere ver. `alto` es hasta dónde puede bajar lo que se ve. */
export function cajaNombre(idi: string, cx: number, arriba: number, ancho: number, alto: number): [number, number, number, number] | null {
  const d = datos?.[idi]; if (!d) return null; const [x0, y0, x1, y1] = d.caja, vis = x1 - x0, asp = d.w / d.h; let w = ancho / vis; const h1 = (w / asp) * (y1 - 0.06); if (h1 > alto) w *= alto / h1; const h = w / asp; void y0; return [cx - w * (x0 + x1) / 2, arriba - h * 0.06, w, h];
}
/** `t` el reloj de la portada, `gol` segundos desde el golpe, `sale` cuánto se ve, `ray` hacia dónde y cuánto alumbra el relámpago. */
export function pintarNombre(P: Pintura, N: Nombre, Wl: number, Hl: number, c: [number, number, number, number], o: { t: number; gol: number; sale: number; ray: [number, number, number] }) {
  const gl = P.gl, d = datos![N.idi], q = N.q, u = (n: string) => uni(P, q, n), x0 = Math.max(0, Math.floor(c[0])), x1 = Math.min(Wl, Math.ceil(c[0] + c[2])), y0 = Math.max(0, Math.floor(c[1] - (N.F?.aire ? ARR * c[3] : 0))), y1 = Math.min(Hl, Math.ceil(c[1] + c[3])); if (x1 <= x0 || y1 <= y0 || o.sale <= 0.003) return;
  const t = G.__nombreReloj ?? o.t; if (N.F && o.gol > 0) pasoFuego(P, N.F, N, { t, gol: o.gol, viv: G.__nombreFuego ?? 1 });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(x0, Hl - y1, x1 - x0, y1 - y0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(q.p); gl.bindVertexArray(P.vacio);
  [['uA', N.tex.get('a')!], ['uB', N.tex.get('b')!], ['uC', N.tex.get('c')!], ['uRu', (N as any).ru], ['uH', N.F ? N.F.a.t : N.tex.get('c')!], ...(N.F?.aire ? [['uV', N.F.aire.V[0].t], ['uHa', N.F.aire.Ha[0].t]] : [])].forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t as WebGLTexture); gl.uniform1i(u(n as string), i); });
  const asp = d.w / d.h; if (N.F?.aire) gl.uniform2f(u('uTam'), N.F.a.w, N.F.a.h); gl.uniform2f(u('uRes'), Wl, Hl); gl.uniform4f(u('uCaja'), c[0], c[1], c[2], c[3]); gl.uniform1f(u('uUni'), d.unidad); gl.uniform1f(u('uAsp'), asp); gl.uniform3f(u('uQ'), d.brasa[0] / d.unidad, d.brasa[1] / (d.unidad * asp), d.brasa[2] / d.unidad);
  gl.uniform1f(u('uT'), t); gl.uniform1f(u('uGol'), o.gol); gl.uniform1f(u('uSale'), o.sale); gl.uniform3f(u('uRay'), o.ray[0], o.ray[1], o.ray[2]); gl.uniform2f(u('uLz'), 0.34 * Math.sin(t * 0.41), 0.10 * Math.sin(t * 0.27 + 1)); gl.uniform1f(u('uLl'), N.F && o.gol > 0 ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
}
const hs = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** Lo que salta y lo que se va: las chispas del martillazo y, después, brasas que suben, se apagan y siguen como ceniza. `r` son los pedazos de la lámina de la portada. */
export function chispasNombre(S: Sueltos, N: Nombre, c: [number, number, number, number], gol: number, t: number, r: { brasa: Rect; luz: Rect; ceniza: Rect[] }) {
  const d = datos?.[N.idi]; if (!d || gol < 0) return; const e = c[2] / 1000, L = d.puntos, tac = E.tactil;
  if (gol < 1.5) for (let i = 0; i < (tac ? 110 : 190); i++) {
    const [px, py] = L[(i * 7) % L.length], du = 0.30 + 0.95 * hs(i + 3) ** 2, g = gol - 0.02 * hs(i + 9); if (g < 0 || g > du) continue; const an = -Math.PI * (0.08 + 0.84 * hs(i + 21)), v = (260 + 880 * hs(i + 33) ** 2.2) * e, fr = 1 - Math.exp(-g * 2.4), X = c[0] + px * c[2] + Math.cos(an) * v * fr / 2.4, Y = c[1] + py * c[3] + Math.sin(an) * v * fr / 2.4 + 420 * e * g * g;
    const vx = Math.cos(an) * v * Math.exp(-g * 2.4), vy = Math.sin(an) * v * Math.exp(-g * 2.4) + 840 * e * g, vm = Math.hypot(vx, vy), w = 1 - g / du, la = Math.min(vm * 0.045, vm * g) + 2.4 * e; suelto(S, X - vx / (vm || 1) * la * 0.5, Y - vy / (vm || 1) * la * 0.5, la, (1.5 + 1.4 * hs(i + 41)) * e * (0.5 + 0.5 * w), r.brasa, [1.5, 0.45 + 0.9 * w, 0.10 + 0.8 * w * w], Math.min(1, w * 1.6), 1, Math.atan2(vy, vx));
  }
  const n = tac ? 34 : 60, k = Math.min(1, Math.max(0, (gol - 0.5) / 1.5)); if (k > 0) for (let i = 0; i < n; i++) {
    const du = 2.6 + 3.6 * hs(i + 51), f = t / du + hs(i + 61), cy = Math.floor(f), w = f - cy, h = hs(cy * 13.7 + i * 3.1), [px, py] = L[Math.floor(h * L.length)], g = w * du, sb = (46 + 60 * hs(i + cy)) * e;
    const X = c[0] + px * c[2] + (g * g * 5.5 + g * 9) * e + Math.sin(g * (1.3 + h) + i) * 7 * e * w, Y = c[1] + py * c[3] - sb * g * (1 - 0.18 * w) - Math.sin(g * 2.1 + i * 2) * 3 * e, viva = Math.max(0, 1 - w * 1.9), a = Math.min(1, w * 9) * (1 - w) * k;
    if (viva > 0.02) { const z = (2.0 + 2.6 * hs(i + 71)) * e * 1.25; suelto(S, X, Y, z, z, r.brasa, [1.4, 0.55 + 0.6 * viva, 0.12 + 0.4 * viva * viva], a * (0.4 + 0.6 * viva) * (0.75 + 0.25 * Math.sin(t * 23 + i * 5)), 1); suelto(S, X, Y, z * 5, z * 5, r.luz, [1, 0.38, 0.10], a * viva * 0.30, 1); }
    const z2 = (3.4 + 3.4 * hs(i + 81)) * e * 1.2, gir = g * (0.8 + 1.8 * h) * (h < 0.5 ? -1 : 1); suelto(S, X, Y, z2, z2 * (0.35 + 0.65 * Math.abs(Math.cos(g * 2.3 + i))), r.ceniza[i % r.ceniza.length], [0.30 + 0.5 * viva, 0.27 + 0.12 * viva, 0.26], a * Math.min(1, w * 2.4) * 0.8, 0, gir);
  }
}

// ---- las llamas solas, para sumarlas encima del quieto (la carga, el final): su propia tarjeta chica, que se suelta sola a los 4 s de no usarse
let FS: { P: Pintura; N: Nombre; mal: boolean; uso: number } | null = null, fsMal = false;
export function soltarFuegoSuelto(ya = false) { if (FS && (ya || performance.now() - FS.uso > 4000)) { cerrarPintura(FS.P); FS = null; } }
/** Las llamas, armadas y listas para prender (una cosa por llamada: así no frena). True cuando ya está todo. */
export function alistaLlamas(idi: string): boolean {
  if (fsMal || !hayPintura() || G.__nombreSinFuego) return false; if (!FS) { const P = abrirPintura(); if (!P) { fsMal = true; return false; } const F0 = abrirFuego(P), N: Nombre = { q: programa(P, F0.aire ? FRAG_LLAMA2 : FRAG_LLAMA), tex: new Map(), idi, F: F0 }; (N as any).ru = ruido(P); FS = { P, N, mal: false, uso: 0 }; setInterval(() => soltarFuegoSuelto(), 2500); }
  const { P, N } = FS; FS.uso = performance.now(); if (P.perdido) { FS = null; return false; } if (N.idi !== idi) { for (const q of N.tex.values()) P.gl.deleteTexture(q); N.tex.clear(); N.idi = idi; }
  for (const c of 'bc') if (!N.tex.has(c)) { const im = lista(`${idi}_${c}.webp`); if (!im) return false; N.tex.set(c, textura(P, im, { mip: true, crudo: true, k: 0.6 })); return false; }
  if (!progListo(P, N.q) || !progListo(P, N.F!.q) || (N.F!.aire && !aireListo(P, N.F!.aire))) { if (N.q.mal || N.F!.q.mal || (N.F!.aire && aireMal(N.F!.aire))) { if (N.F!.aire) G.__fuegoLogoViejo = true; else fsMal = true; soltarFuegoSuelto(true); } return false; }
  return true;
}
function llamasEncima(idi: string, x: number, y: number, w: number, h: number, t: number, alfa: number) {
  if (!alistaLlamas(idi)) return; const { P, N } = FS!, ai = N.F!.aire; if (ai) { y -= ARR * h; h *= 1 + ARR; } const res = Math.abs(ctx.getTransform().a) || 1, cw = Math.max(64, Math.min(E.tactil ? 900 : 1300, Math.round(w * res))), ch = Math.round(cw * h / w), gol = (nacio < 0 ? (nacio = t) : nacio, Math.max(0.02, t - nacio + 0.02)); if (P.cv.width !== cw || P.cv.height !== ch) { P.cv.width = cw; P.cv.height = ch; }
  pasoFuego(P, N.F!, N, { t, gol, viv: G.__nombreFuego ?? 1 }); pasar(P, N.q, null, cw, ch, [['uH', N.F!.a.t], ['uC', N.tex.get('c')!], ['uRu', (N as any).ru], ...(ai ? [['uV', ai.V[0].t], ['uHa', ai.Ha[0].t]] as [string, WebGLTexture][] : [])], (u) => { P.gl.uniform2f(u('uRes'), cw, ch); P.gl.uniform1f(u('uT'), t); P.gl.uniform1f(u('uFz'), 1); if (ai) { P.gl.uniform2f(u('uTam'), N.F!.a.w, N.F!.a.h); P.gl.uniform1f(u('uAsp'), ai.asp); } });
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alfa; ctx.drawImage(P.cv, x, y, w, h);
}
let nacio = -1;
/** Que las llamas vuelvan a nacer desde la brasa la próxima vez que se pinte (la entrada del menú en 3D). */
export const renaceNombre = () => { nacio = -1; if (FS?.N.F) FS.N.F.t = -1; };

// ================================================================== el quieto (sin tarjeta, y las pantallas de carga)
/** El nombre ya pintado, centrado en (cx, cy) y de `ancho` puntos de lo que se ve. Con `t` late: la lumbre de la Q corre por las grietas. False si todavía no llegó. */
export function nombreFijo(idi: string, cx: number, cy: number, ancho: number, alfa = 1, t?: number): boolean {
  prepararNombre(idi); const im = lista(idi + '.webp'), d = datos?.[idi]; if (!im || !d) return false;
  const [x0, y0, x1, y1] = d.caja, w = ancho / (x1 - x0), h = w * im.naturalHeight / im.naturalWidth, x = cx - w * (x0 + x1) / 2, y = cy - h * (y0 + y1) / 2 - h * 0.03; return nombreEn(idi, x, y, w, alfa, t);
}
/** Lo mismo, con la lámina entera puesta en (x, y) y de `w` puntos de ancho. `llama`: cuánto se ven las llamas (sin decirlo, lo que se ve el nombre). */
export function nombreEn(idi: string, x: number, y: number, w: number, alfa = 1, t?: number, llama = alfa): boolean {
  prepararNombre(idi); const im = lista(idi + '.webp'), d = datos?.[idi]; if (!im || !d) return false; const h = w * im.naturalHeight / im.naturalWidth; ctx.save(); const s0 = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha *= alfa; ctx.drawImage(im, x, y, w, h);
  const g = lista(idi + '_g.webp'); if (g && t !== undefined) { const tl = (t % 2.7), la = Math.exp(-(((tl - 0.14) / 0.10) ** 2)) + 0.62 * Math.exp(-(((tl - 0.46) / 0.13) ** 2)); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alfa * (0.10 + 0.10 * Math.sin(t * 1.7) * Math.sin(t * 0.63 + 1) + 0.62 * la); ctx.drawImage(g, x, y, w, h); }
  if (t !== undefined && alfa > 0.3 && llama > 0.01) { try { llamasEncima(idi, x, y, w, h, t, llama); } catch { fsMal = true; } }
  ctx.imageSmoothingEnabled = s0; ctx.restore(); return true;
}
