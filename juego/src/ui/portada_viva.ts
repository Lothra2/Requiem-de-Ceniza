// La portada viva (23 dic 2026, Rick: "acomoda intro, menu, background para que le haga honor a tu revisión e historia AAA"). La pintura de Santa Oria en alta,
// partida en capas y APAGADA (hornear/portada_ilustrada/vivo.py y recortes.py), que la tarjeta enciende y mueve de verdad: las nubes que vienen hacia uno, la luna
// que se tapa, los relámpagos que alumbran por dentro del cielo (y, a veces, la cara de Aun-Saar), la lluvia, el camino mojado que refleja, los ahorcados, las
// urracas y Vesperio con su vela.
// Abre como el prólogo del juego: todo a oscuras bajo la luna, la brasa cae del cielo y revienta en la nave JUSTO con el martillazo que forja el título
// (2,2 + GOLPE_T). Desde ahí el incendio prende ventana por ventana hasta la puerta y baja por el camino.
// Todo sale del reloj `t` (nada suelto), así una prueba lo para en cualquier segundo con `__portadaReloj`.
// Sin tarjeta de verdad, o si algo falla, queda la ilustrada de antes (portada_ilustrada.ts). `__portadaSinVida` vuelve a ella; `__portadaGL` la fuerza o la apaga.
// Ganchos: `__relampagoYa`, `__monjeEn`, `__portadaS` (puntos del aparato por punto), `__portadaViva` (dónde quedó todo).
import { ctx, E, W, H } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { Sonido } from '../audio/sonido';
import { GOLPE_T } from './titulo_fuego';
import { abrirNombre, nombreListo, nombreNuevo, prepararNombre, cajaNombre, pintarNombre, chispasNombre, soplarNombre, avivarNombre, type Nombre } from './nombre_vivo';
import { IDI } from './comun';
import { hayPintura, abrirPintura, cerrarPintura, programa, progListo, textura, ruido, tela, pasar, abrirSueltos, suelto, cuadro, soltarTodo, GLSL, GLSL_PAL, type Pintura, type Prog, type Tela, type Sueltos, type Rect } from './pintura_gl';

const G = window as any;
const RAIZ = () => (typeof __PRUEBA__ !== 'undefined' && __PRUEBA__ ? './mov/extra/portada/viva/' : './mov/extra/portada/viva/');
/** Cuándo cae la brasa: con el golpe de forja del título. */
export const CAE_T = 2.2 + GOLPE_T;

// ================================================================== los pinceles
const FRAG_ESCENA = `#version 300 es
precision highp float;
uniform sampler2D uLejos,uCat,uCerca,uFue,uGuia,uDios;
uniform vec2 uRes,uO,uCam,uMW,uFoco,uComD,uPts[14],uTecho,uPuerta; uniform float uMs,uT,uAce,uLd,uLc,uIgn,uLat,uDiosK,uTapa; uniform int uNp;
uniform vec4 uBc,uBn,uBf,uRay,uCom,uImp,uDiosB; uniform vec3 uLuna,uVela;
out vec4 o;
${GLSL}
vec2 px;
vec2 S(float par){ vec2 p=(px-uO+uCam*par)/uMs; return uFoco+(p-uFoco)*(1.+uAce*par); }
vec4 capa(sampler2D t, vec4 b, vec2 p, float ld){ vec2 q=(p-b.xy)/b.zw; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return vec4(0.); return textureLod(t,q,ld); }
vec3 fue(float pan, vec2 p, float ld){ vec2 q=(p-uBf.xy)/uBf.zw; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return vec3(0.); return textureLod(uFue, vec2((pan+clamp(q.x,.004,.996))/3.,q.y), ld).rgb; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; float t=clamp(dot(p-a,d)/max(dot(d,d),1e-3),0.,1.); return length(p-a-d*t); }
/* cuánto prendió ya el fuego en un punto: crece desde el techo, con el borde comido por el ruido */
float prende(vec2 p){ float d=distance(p,uTecho)+(rR(p*.009)-.5)*70.; return smoothstep(0.,1.,(uIgn-d)/70.); }
float jiron(vec2 p){ return textureLod(uRu,vec2(p.x*.00155-uT*.0052,p.y*.0050+.13),0.).r*.6+textureLod(uRu,vec2(p.x*.0041-uT*.0094,p.y*.0118+.4),0.).g*.4; }
float banda(vec2 p, float y0, float al, float es, float vel, float sm){ float v=(p.y-y0)/al; float b=exp(-v*v); if(b<.01) return 0.;
  float n=textureLod(uRu,vec2(p.x*.00125*es-uT*vel+sm,p.y*.0040*es+sm*.7+uT*vel*.12),0.).r*.62+textureLod(uRu,vec2(p.x*.0034*es-uT*vel*1.9-sm,p.y*.0098*es-uT*vel*.2),0.).g*.38; return b*smoothstep(.34,.86,n); }
void main(){
  px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  // ------------------------------------------------ el cielo: dos fases que se funden, las nubes vienen desde detrás de la catedral
  vec2 p0=S(.15); vec4 g0=textureLod(uGuia,p0/uMW,0.);
  vec2 d=p0-vec2(1660.,800.); d.y*=1.2; vec2 dir=d/(length(d)+90.); float a=fract(uT/13.), wb=abs(2.*a-1.); vec2 vel=dir*g0.r*58.;
  vec2 rev=(vec2(rR(p0*.0021+uT*.003),rR(p0.yx*.0021-uT*.003))-.5)*g0.r*9.;
  vec3 c=mix(textureLod(uLejos,(p0+rev-vel*(a-.5))/uMW,uLd).rgb, textureLod(uLejos,(p0+rev-vel*(fract(a+.5)-.5))/uMW,uLd).rgb, wb);
  float nub=smoothstep(.03,.40,lz(c))*smoothstep(840.,700.,p0.y);
  // la luna: halo que respira y jirones que le pasan por delante, con el canto de plata
  float dl=distance(p0,uLuna.xy), n0=jiron(p0), n1=jiron(p0+normalize(uLuna.xy-p0+.01)*9.);
  float tapa=smoothstep(.52-uTapa*.42,.80-uTapa*.42,n0)*exp(-dl*dl/(190.*190.)); float halo=exp(-dl/70.)*.07+exp(-dl/240.)*.055;
  c+=vec3(.50,.58,.72)*halo*(.86+.14*sin(uT*.5))*(1.-uTapa*.7);
  c=mix(c,vec3(.058,.066,.088)+c*.10,tapa*.88); c+=vec3(.58,.66,.84)*max(0.,n0-n1)*exp(-dl/95.)*2.2*(1.-uTapa*.6);
  // lo que el incendio le pone a la panza de las nubes
  float dT=distance(p0,uTecho+vec2(20.,-40.)), arde=clamp(uIgn/260.,0.,1.);
  c+=vec3(.95,.34,.09)*(exp(-dT/170.)*.34+exp(-dT/420.)*.12)*(.25+nub)*arde*uLat;
  // el relámpago: enciende la nube por dentro, más donde es gruesa
  if(uRay.z>.002){
    float dr=distance(p0*vec2(1.,.82),uRay.xy*vec2(1.,.82)), f=exp(-dr/300.)*1.35+.20;
    c+=vec3(.47,.57,.86)*uRay.z*f*(nub*1.15+.10); 
    if(uDiosK>.002){ vec2 q=(p0-uDiosB.xy)/uDiosB.zw+(vec2(rR(p0*.004+uT*.02),rR(p0.yx*.004))-.5)*.035; if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){ vec4 di=textureLod(uDios,q,0.); float m=di.a*uDiosK; c=mix(c,c*.42+di.rgb*vec3(.70,.80,1.02)*.92,m); } }
    if(uNp>1){ float dm=1e4; for(int i=1;i<14;i++){ if(i>=uNp) break; dm=min(dm,seg(p0,uPts[i-1],uPts[i])); } float q=dm*uMs; c+=(vec3(.86,.91,1.)*smoothstep(1.7,.4,q)*1.3+vec3(.42,.52,.95)*exp(-dm/7.)*.62+vec3(.30,.38,.80)*exp(-dm/34.)*.26)*uRay.w; }
  }
  // la brasa que cae: la cabeza al blanco, la cola que se deshace y lo que alumbra a su paso
  if(uCom.z>.002){
    vec2 r=p0-uCom.xy; float al=dot(r,uComD), la=dot(r,vec2(-uComD.y,uComD.x)), hd=length(r), z=uCom.w;
    float L=620.*z, u=clamp(al/L,0.,1.), an=mix(4.2,24.,pow(u,.8))*z, nn=fb(vec2(al*.0052-uT*1.9,la*.030/(.35+u)+uT*.3));
    float cola=step(0.,al)*exp(-la*la/(an*an))*pow(1.-u,1.7)*(.30+1.35*nn);
    c+=lumbre(cola*1.15)*uCom.z+vec3(1.,.55,.20)*exp(-hd/(30.*z))*.75*uCom.z+vec3(1.,.36,.10)*exp(-hd/(150.*z))*.34*uCom.z;
    c+=vec3(1.,.93,.74)*exp(-hd*hd/(46.*z*z))*1.7*uCom.z+vec3(1.,.40,.13)*exp(-hd/300.)*(nub*.95+.03)*uCom.z*(1.-.85*exp(-dl/130.));
  }
  // el golpe: el anillo que corre por las nubes
  if(uImp.w>.003){ float di=distance(p0*vec2(1.,1.5),uImp.xy*vec2(1.,1.5)), R=1150.*pow(uImp.z,.62); c+=vec3(1.,.46,.16)*(exp(-(((di-R)/64.)*((di-R)/64.)))*1.1*(nub+.12)+exp(-di/260.)*(nub*1.1+.18))*uImp.w*(1.-.70*exp(-dl/130.)); }
  // el humo del techo: sube, se tuerce con el viento y lleva la lumbre en la panza
  { vec2 q=S(.42)-uTecho; float h=-q.y; if(h>-26.&&arde>.01){ float cx=h*.44+h*h*.00042+17.*sin(h*.0125-uT*.55), w=15.+h*.29; float n=fb(vec2((q.x-cx)*.0072,q.y*.0062+uT*.105)), n2=fb(vec2((q.x-cx)*.017+.3,q.y*.014+uT*.21));
      float ds=smoothstep(.30,.74,n*.7+n2*.42)*exp(-(((q.x-cx)/w)*((q.x-cx)/w))*1.15)*smoothstep(-26.,10.,h)*smoothstep(620.,140.,h)*min(1.,arde*1.4);
      vec3 hu=mix(vec3(.030,.030,.038),vec3(.62,.21,.055)*(.5+n2),exp(-max(h,0.)/62.)*uLat); hu+=vec3(.20,.24,.34)*uRay.z*.8; c=mix(c,hu,ds*.86); } }
  // la niebla de lejos, entre el pueblo y la loma
  { float b=banda(p0,872.,62.,1.,.0072,.0); c=mix(c,vec3(.150,.170,.215)+vec3(.30,.36,.52)*uRay.z*.8+vec3(.55,.20,.06)*uCom.z*.2,b*.42); }
  // ------------------------------------------------ Santa Oria
  vec2 p1=S(.45); vec4 k=capa(uCat,uBc,p1,uLc); float ig=prende(p1);
  if(k.a>.003){
    vec3 q=k.rgb; float lk=lz(q);
    q*=1.+uRay.z*1.9; 
    vec2 aL=normalize((uRay.z>.02?uRay.xy:uCom.z>.02?uCom.xy:uLuna.xy)-p1); float al=capa(uCat,uBc,p1+aL*1.7,uLc).a, canto=k.a*(1.-al)*smoothstep(806.,770.,p1.y)*(.45+.75*rR(p1*.021));
    q+=canto*(vec3(.55,.65,.95)*uRay.z*1.1+vec3(1.,.46,.16)*uCom.z*.8+vec3(.16,.19,.25)*(1.-uTapa*.8));
    q+=k.rgb*vec3(3.6,1.55,.62)*uCom.z*exp(-distance(p1,uCom.xy)/330.)*1.4;
    q+=k.rgb*vec3(6.,2.5,.9)*uImp.w*exp(-distance(p1,uTecho)/170.)*1.2;
    // lo que arde: detrás de los vitrales las llamas suben; donde es más vivo llega al amarillo
    vec3 f=fue(0.,p1,uLc); float lf=lz(f), ll=fb(vec2(p1.x*.0125,p1.y*.0074+uT*.36)), l2=rR(vec2(p1.x*.031-uT*.05,p1.y*.019+uT*.82));
    f*=(.60+.78*ll+.34*l2)*uLat; f+=vec3(.42,.27,.08)*smoothstep(.30,.78,lf)*(ll*1.3-.22);
    // (el momento en que cada ventana prende: un golpe de luz que se calma)
    float br=ig*(1.-ig)*4.; q+=f*(ig+br*1.3);
    c=q+c*(1.-k.a);
  }
  // las lenguas del techo roto
  if(arde>.01){ vec2 q=(p1-uTecho-vec2(0.,6.))/vec2(33.,58.); float yy=-q.y; if(yy>-.35&&yy<1.7&&abs(q.x)<1.6){ float n=fb(vec2(q.x*.34+yy*.10+sin(uT*1.7)*.02,q.y*.20+uT*.62)), n2=rR(vec2(q.x*.9,q.y*.5+uT*1.35)); float f=1.-abs(q.x-yy*.30)*(1.05+yy*.6)-yy*.74+(n-.5)*1.75+(n2-.5)*.55; float fl=smoothstep(.10,.95,f)*smoothstep(-.35,.02,yy); c+=lumbre(fl*(.92+.20*uImp.w))*fl*arde*(.9+.5*uImp.w); } }
  // el resplandor que se derrama (la luz desenfocada)
  { vec3 b=fue(0.,p1,4.4)*.62+fue(0.,p1,5.7)*.85+fue(0.,p1,6.8)*.9; c+=b*ig*uLat*(.85+.4*uImp.w); }
  // la niebla de la loma toma la lumbre de la puerta
  { vec2 p=S(.55); float b=banda(p,934.,64.,1.25,.0125,.31); vec3 nc=vec3(.135,.150,.185)+vec3(.34,.40,.58)*uRay.z*.8+vec3(1.,.40,.12)*(exp(-length((p-uPuerta-vec2(-30.,130.))*vec2(.62,1.2))/120.)*.85*prende(uPuerta)*uLat+uCom.z*.12+uImp.w*.35); c=mix(c,nc,b*.52); }
  // ------------------------------------------------ cerca: la tierra, los árboles y el camino mojado
  vec2 p2=S(1.); vec4 g2=textureLod(uGuia,p2/uMW,0.); vec2 me=vec2(sin(uT*.9+p2.x*.008)*.6+sin(uT*2.3+p2.y*.021+p2.x*.013)*.4,0.)*g2.a*(2.2+3.4*uVela.z*0.); 
  vec4 n=capa(uCerca,uBn,p2-me,uLd);
  if(n.a>.003){
    vec3 q=n.rgb; float ln=lz(q); q*=1.+uRay.z*2.3;
    vec2 aL=normalize((uRay.z>.02?uRay.xy:uCom.z>.02?uCom.xy:uLuna.xy)-p2); float al=capa(uCerca,uBn,p2-me+aL*1.35,uLd).a; q+=n.a*(1.-al)*smoothstep(.03,.16,g2.a)*(.25+1.05*rR(p2*.027))*.62*(vec3(.50,.60,.90)*uRay.z*.95+vec3(1.,.42,.14)*uCom.z*.55+vec3(.10,.12,.16));
    q+=n.rgb*vec3(3.4,1.4,.52)*uCom.z*exp(-abs(p2.x-uCom.x)/520.)*1.1;
    q+=n.rgb*vec3(3.6,1.5,.55)*uImp.w*exp(-distance(p2,uPuerta)/480.)*1.3;
    // la lumbre pintada en el camino y las piedras, y encima el reflejo que se mueve: lo que arde arriba, dado vuelta y estirado, roto por las piedras y las gotas
    float ig2=smoothstep(0.,1.,(uIgn-distance(p2,uTecho)*.86-60.)/170.); q+=fue(1.,p2,uLd)*ig2*(.72+.5*fb(vec2(p2.x*.02,p2.y*.012-uT*.22)))*uLat*1.15;
    float mo=g2.b; if(mo>.01){ float on=(rR(vec2(p2.x*.010+uT*.013,p2.y*.034-uT*.05))-.5)*26.+(textureLod(uRu,vec2(p2.x*.035,p2.y*.09+uT*.11),0.).g-.5)*13.; vec2 e=vec2(uPuerta.x+(p2.x-(uPuerta.x-(p2.y-880.)*.53))*.62+on,uPuerta.y-2.-(p2.y-900.)*.44);
      vec3 re=fue(0.,e,2.6)*.8+fue(0.,e+vec2(0.,-26.),3.6)*.9; float pi=smoothstep(.02,.20,ln); q+=re*mo*ig2*uLat*(.42+2.3*pi);
      q+=vec3(.30,.36,.46)*mo*pi*(exp(-abs(p2.x-1652.)/210.)*.20*(1.-uTapa*.7)+uRay.z*.55);
      // las gotas en el charco: chispas que duran un parpadeo
      vec2 ce=floor(p2*vec2(.26,.40)); float hh=hs(ce+floor(uT*9.+hs(ce)*9.)*.37); q+=step(.986,hh)*mo*(.10+pi*.5+lz(re)*1.6)*vec3(.80,.86,1.); }
    c=q+c*(1.-n.a);
  }
  // la vela de Vesperio en las piedras
  c+=c*vec3(2.2,1.15,.45)*uVela.z*exp(-length((p2-uVela.xy)*vec2(.8,1.6))/38.)+vec3(.20,.09,.025)*uVela.z*exp(-length((p2-uVela.xy)*vec2(.8,1.3))/26.)*.5;
  o=vec4(c,1.);
}`;

const FRAG_FINAL = `#version 300 es
precision highp float;
uniform sampler2D uEsc; uniform vec2 uRes,uO,uCam,uCat; uniform float uMs,uT,uK,uLl,uVert,uVelo; uniform vec4 uRay,uFog; uniform vec3 uFla,uFuego;
out vec4 o;
${GLSL}${GLSL_PAL}
float gota(vec2 p, float cw, float per, float vel, float inc, float sem, float den){ p.x+=p.y*inc; float cx=floor(p.x/cw), h=hs(vec2(cx,sem)); float y=p.y/per-uT*vel*(.85+.3*h)+h*19.; float cy=floor(y), f=1.-fract(y), h2=hs(vec2(cx+sem*7.3,cy)); float dx=abs(fract(p.x/cw)-(.2+.6*h2))*cw; return step(h2,den)*smoothstep(1.05,.25,dx)*smoothstep(0.,.05,f)*smoothstep(.30+.34*h,.02,f)*(.45+.55*h2/den); }
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), uv=gl_FragCoord.xy/uRes, v=px/uRes; vec3 c=texture(uEsc,uv).rgb;
  // la niebla de adelante
  { vec2 p=(px-uO+uCam*1.2)/uMs; float w=(p.y-uFog.x)/uFog.y, b=exp(-w*w); float n=texture(uRu,vec2(p.x*.0011-uT*.017,p.y*.0036+uT*.002)).r*.6+texture(uRu,vec2(p.x*.0031-uT*.031,p.y*.0085)).g*.4; c=mix(c,vec3(.105,.118,.150)+vec3(.30,.36,.52)*uRay.z*.8+vec3(.55,.20,.06)*uFuego.z*exp(-abs(p.x-uFuego.x)/260.),b*smoothstep(.40,.90,n)*uFog.z); }
  // la lluvia en tres hondos: se ve contra lo que alumbra
  if(uLl>.01){ float e=max(1.,uMs*.92), l=lz(c), vi=.16+.05*sin(uT*.31); vec2 q=px/e; float r=gota(q,5.,64.,7.2,vi*.8,1.,.42)*.34+gota(q,9.,120.,8.2,vi,2.,.40)*.55+gota(q,19.,230.,7.6,vi*1.25,3.,.30)*.95;
    c+=(vec3(.23,.27,.34)*(.42+l*1.15)+vec3(.55,.62,.85)*uRay.z*.55+vec3(.8,.32,.10)*uFuego.z*exp(-length(v-uFuego.xy)*4.2)*.0)*r*uLl; }
  c+=uFla;
  // el velo del título y del menú, y las esquinas
  float arr=max(0.,1.-v.y/(uVert>.5?.34:.46))*(uVert>.5?.72:.56)*clamp((uCat.x-px.x)/(uRes.x*.12)+.35,.30,1.), me=uVert>.5?max(0.,(v.y-.60)/.40)*.80:max(0.,1.-v.x/.40)*smoothstep(.34,.62,v.y)*.74;
  float vin=max(0.,length((v-vec2(.5,.48))*vec2(1.6,2.))-.80)/.5; float s=min(.90,max(arr,me)*uVelo+vin*vin*.55); c=mix(c,vec3(.010,.010,.017),s);
  c=clamp(c,0.,1.25); c=c/(1.+max(vec3(0.),c-.82)*.55);                 // (lo que se pasa de claro se dobla: nada quemado de golpe)
  o=vec4(apaleta(c*uK,px),1.);
}`;

// ================================================================== lo que se baja y se arma
const ARCH = ['lejos.webp', 'catedral.webp', 'cerca.webp', 'fuego.webp', 'guia.png', 'lut.png', 'dios.webp'] as const;
let nb: Nombre | null = null, conNombre = true, tNombre = 0;
/** Si la portada lleva el nombre encima (portada.ts lo dice antes de cada cuadro) y dónde quedó la última vez (puntos lógicos; null si no se pintó). */
export const ponerNombre = (v: boolean) => { conNombre = v; };
export let nombrePuesto: [number, number, number, number] | null = null;
const idiN = () => (IDI ? 'en' : 'es');
let tUso = 0, tLlama = 0; // (cuándo se pintó y cuándo se preguntó por última vez)
let esc: any = null, pidio = false, falla = false, P: Pintura | null = null, qA: Prog | null = null, qF: Prog | null = null, S: Sueltos | null = null, te: Tela | null = null, ru: WebGLTexture | null = null, subidas = 0, tPide = 0;
const imgs = new Map<string, HTMLImageElement>(), tex = new Map<string, WebGLTexture>(), suel = new Map<string, Rect>();
const listaIm = (a: string) => { const i = imgs.get(a); return i && i.complete && i.naturalWidth ? i : null; };
const sueltosDe = (m: any): string[] => [...m.colgados.map((c: any) => c.archivo), ...m.urracas.map((u: any) => u.archivo), m.monje.archivo];
export const viva = () => hayPintura() && !G.__portadaSinVida && !falla;
export function prepararViva() {
  if (pidio) { if (esc && !P && !falla) abrir(); return; } pidio = true; tPide = performance.now();
  const pide = (a: string) => { const im = new Image(); im.decoding = 'async'; im.onerror = () => { falla = true; }; im.src = RAIZ() + a; imgs.set(a, im); im.decode?.().catch(() => { /* nada */ }); };
  for (const a of ARCH) pide(a);
  fetch(RAIZ() + 'escena.json').then((r) => { if (!r.ok) throw new Error('sin escena'); return r.json(); }).then((m) => { esc = m; for (const a of sueltosDe(m)) pide(a); }).catch(() => { falla = true; });
  abrir();
}
function abrir() {
  P = abrirPintura(); if (!P) { falla = true; return; }
  P.cv.addEventListener('webglcontextrestored', () => { /* se rehace de cero en el próximo cuadro */ });
  qA = programa(P, FRAG_ESCENA); qF = programa(P, FRAG_FINAL); S = abrirSueltos(P); ru = ruido(P); subidas = 0; if (nombreNuevo()) { prepararNombre(idiN(), true); nb = abrirNombre(P); (nb as any).ru = ru; tNombre = 0; }
}
/** Todo abajo y armado. Sube una textura por llamada: ninguna espera larga. */
export function vivaLista(): boolean {
  if (falla) return false; if (!P) { prepararViva(); return false; }
  if (P.perdido) { soltarViva(); return false; }
  // (y si en 14 s esperándola no terminó, la ilustrada: mejor eso que una portada en negro. Cuenta la espera de verdad: antes contaba desde que se pidió, y
  //  el que miraba la intro entera la primera vez se quedaba sin ella)
  { const a = performance.now(); if (a - tLlama > 1500) tPide = a; tLlama = a; }
  if (performance.now() - tPide > 14000 && subidas <= ARCH.length) { falla = true; soltarViva(); return false; }
  const chico = E.tactil ? 0.62 : 1;
  for (const a of ARCH) if (!tex.has(a)) { const im = listaIm(a); if (!im) return false; tex.set(a, textura(P, im, a === 'lut.png' ? { cerca: true, crudo: true } : a === 'guia.png' ? { crudo: true } : { mip: true, k: a === 'lejos.webp' || a === 'cerca.webp' ? chico : 1 })); subidas++; return false; }
  if (!esc || !sueltosDe(esc).every(listaIm)) return false;
  if (!S!.at) { atlasSueltos(); subidas++; return false; }
  const ok = progListo(P, qA!) && progListo(P, qF!) && progListo(P, S!.q); if (qA!.mal || qF!.mal || S!.q.mal) { falla = true; return false; }
  // (el nombre se espera hasta 6 s más: si no llegó, la portada sale igual y él aparece cuando esté)
  if (ok && nb && !nb.q.mal && !nombreListo(P, nb, idiN())) { if (!tNombre) tNombre = performance.now(); if (performance.now() - tNombre < 6000) return false; }
  return ok;
}
/** Cada cuadro, desde main.ts: con la partida corriendo y 6 s sin pintarla, se suelta (unos 70 MB de la tarjeta, 27 en el teléfono). Al volver al menú se arma sola. */
export function cuidarViva() { if (P && !P.perdido && subidas && performance.now() - Math.max(tUso, tLlama) > 6000) soltarViva(); }
/** Al salir del menú: la tarjeta vuelve a ser toda del juego. */
export function soltarViva() { if (!P) return; cerrarPintura(P); P = null; qA = qF = null; S = null; nb = null; te = null; ru = null; tex.clear(); suel.clear(); tPide = performance.now(); }

/** Los cuerpos, los pájaros, la ceniza y las luces, juntos en una lámina de 512. */
function atlasSueltos() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const q = c.getContext('2d')!; let x = 2, y = 2, al = 0;
  const lugar = (id: string, w: number, h: number): Rect => { if (x + w + 2 > 512) { x = 2; y += al + 2; al = 0; } const r: Rect = [x, y, w, h]; x += w + 2; al = Math.max(al, h); suel.set(id, r); return r; };
  for (const a of sueltosDe(esc)) { const im = listaIm(a)!, r = lugar(a, im.naturalWidth, im.naturalHeight); q.drawImage(im, r[0], r[1]); }
  // el pájaro que vuela, ocho golpes de ala: cuerpo, cola en cuña y las primarias abiertas como dedos
  for (let i = 0; i < 8; i++) {
    const r = lugar('ala' + i, 62, 46), a = Math.cos(i / 8 * Math.PI * 2), X = r[0] + 31, Y = r[1] + 25; q.save(); q.beginPath(); q.rect(r[0], r[1], r[2], r[3]); q.clip();
    const ala = (k: number, dx: number, col: string) => { const t = -a * 19 * k, ex = -4 - Math.abs(a) * 3; q.fillStyle = col; q.beginPath(); q.moveTo(X + 6 + dx, Y - 2); q.quadraticCurveTo(X + 5 + dx, Y + t * 0.62 - 2, X + ex + 5 + dx, Y + t - 1); for (let d = 0; d < 4; d++) { q.lineTo(X + ex + dx - d * 3.1, Y + t * (1 - d * 0.13) + d * 0.7); q.lineTo(X + ex + 1.6 + dx - d * 2.8, Y + t * (0.83 - d * 0.13) + d); } q.quadraticCurveTo(X - 7 + dx, Y + t * 0.25 + 1, X - 6 + dx, Y + 1); q.closePath(); q.fill(); };
    ala(0.8, 2, '#14161c'); q.fillStyle = '#08090c'; q.beginPath(); q.ellipse(X, Y, 11, 3.5, -0.06, 0, 7); q.fill(); q.beginPath(); q.arc(X + 11, Y - 1.8, 3, 0, 7); q.fill(); q.beginPath(); q.moveTo(X + 13, Y - 3); q.lineTo(X + 18.5, Y - 0.6); q.lineTo(X + 13, Y); q.fill();
    q.beginPath(); q.moveTo(X - 8, Y - 1.8); q.lineTo(X - 20, Y - 2.6); q.lineTo(X - 21.5, Y + 1); q.lineTo(X - 19.5, Y + 3.4); q.lineTo(X - 8, Y + 2.2); q.fill(); ala(1, 0, '#0a0b0f'); q.restore();
  }
  const luz = lugar('luz', 96, 96), g = q.createRadialGradient(luz[0] + 48, luz[1] + 48, 0, luz[0] + 48, luz[1] + 48, 48); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(255,255,255,${Math.pow(1 - i / 12, 2.2).toFixed(4)})`); q.fillStyle = g; q.fillRect(luz[0], luz[1], 96, 96);
  const br = lugar('brasa', 16, 16), g2 = q.createRadialGradient(br[0] + 8, br[1] + 8, 0, br[0] + 8, br[1] + 8, 8); g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(0.32, 'rgba(255,255,255,.95)'); g2.addColorStop(0.55, 'rgba(255,255,255,.30)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g2; q.fillRect(br[0], br[1], 16, 16);
  for (let i = 0; i < 3; i++) { const r = lugar('ceniza' + i, 10, 10); q.fillStyle = '#fff'; q.beginPath(); for (let k = 0; k < 7; k++) { const an = k / 7 * 6.283, rr = 2.2 + ((i * 7 + k * 5) % 6) * 0.36; q.lineTo(r[0] + 5 + Math.cos(an) * rr, r[1] + 5 + Math.sin(an) * rr * (0.6 + i * 0.16)); } q.fill(); }
  // la llama de la vela, cuatro cuadros
  for (let i = 0; i < 4; i++) { const r = lugar('llama' + i, 14, 26), cx = r[0] + 7, by = r[1] + 24, ld = [0, 1.2, -0.6, -1.3][i], h = [20, 18, 21, 17][i]; for (const [k, col] of [[1, 'rgba(255,120,30,.55)'], [0.72, 'rgba(255,190,90,.9)'], [0.42, 'rgba(255,248,220,1)']] as [number, string][]) { q.fillStyle = col; q.beginPath(); q.moveTo(cx - 4.4 * k, by - 5); q.quadraticCurveTo(cx - 4.6 * k, by, cx, by); q.quadraticCurveTo(cx + 4.6 * k, by, cx + 4.4 * k, by - 5); q.quadraticCurveTo(cx + 2.6 * k + ld, by - h * k * 0.6, cx + ld, by - h * k); q.quadraticCurveTo(cx - 3 * k + ld * 0.5, by - h * k * 0.55, cx - 4.4 * k, by - 5); q.fill(); } }
  const pt = lugar('punto', 6, 6); q.fillStyle = '#fff'; q.fillRect(pt[0], pt[1], 6, 6); suel.set('punto', [pt[0] + 2, pt[1] + 2, 2, 2]);
  S!.at = textura(P!, c, { mip: true }); S!.aw = 512; S!.ah = 512; c.width = 1;
}

// ================================================================== el reloj de lo que pasa (todo sale de t)
const fr = (x: number) => x - Math.floor(x), hsh = (n: number) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453), sua = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** El viento: ráfagas cada 11 a 20 s. */
function rafaga(t: number): number { let g = 0; const k0 = Math.floor((t - 6) / 15); for (let k = k0 - 2; k <= k0 + 1; k++) { if (k < 0) continue; const u = t - (6 + k * 15 + hsh(k + 3) * 6), f = 0.55 + 0.45 * hsh(k + 11); if (u > 0) g += f * (u < 1.8 ? 0.5 - 0.5 * Math.cos(Math.PI * u / 1.8) : Math.exp(-(u - 1.8) / 3.2)); } return Math.min(1, g); }
interface Rayo { t: number; x: number; y: number; baja: boolean; dios: boolean; n: number }
const rayos: Rayo[] = []; let extra = -99;
/** Los relámpagos: uno antes de la brasa (la cara del dios), otro al rato del golpe y después cada 8 a 17 s. */
function rayosHasta(t: number) {
  if (!rayos.length) rayos.push({ t: 0.72, x: 1500, y: 300, baja: false, dios: true, n: 0 });
  while (rayos[rayos.length - 1].t < t + 1) { const n = rayos.length, u = rayos[n - 1], lado = hsh(n * 3 + 1); const x = lado < 0.55 ? 1290 + hsh(n * 5) * 260 : lado < 0.78 ? 2120 + hsh(n * 7) * 260 : 700 + hsh(n * 9) * 420; rayos.push({ t: (n === 1 ? 9.4 : u.t + 8 + hsh(n * 11) * 9), x, y: 250 + hsh(n * 13) * 190, baja: hsh(n * 17) < 0.62 && lado < 0.78, dios: n % 4 === 3, n }); }
}
function rayoAhora(t: number): { r: Rayo; u: number; f: number } | null {
  if (G.__relampagoYa) { G.__relampagoYa = false; extra = t; }
  rayosHasta(t); let r: Rayo | null = null; for (const q of rayos) if (t >= q.t && t < q.t + 1.4) r = q; if (t >= extra && t < extra + 1.4) r = { t: extra, x: 1430, y: 330, baja: true, dios: !!G.__relampagoDios, n: 77 };
  if (!r) return null; const u = t - r.t, lar = r.dios ? 1.9 : 1;
  const f = Math.max(0, 1 - u / (0.10 * lar)) * (u < 0 ? 0 : 1) + 0.85 * Math.max(0, 1 - Math.abs(u - 0.24 * lar) / (0.09 * lar)) + 0.6 * Math.max(0, 1 - Math.abs(u - 0.50 * lar) / (0.15 * lar)); return { r, u, f };
}
/** El rayo que baja, quebrado (catorce puntos de la nube a los montes). */
function quebrado(r: Rayo): Float32Array { const o = new Float32Array(28), y1 = r.x < 1600 ? 775 : 690; let x = r.x; for (let i = 0; i < 14; i++) { o[i * 2] = x; o[i * 2 + 1] = r.y + (y1 - r.y) * i / 13; x += (hsh(r.n * 31 + i * 7.7) - 0.48) * 46; } return o; }
/** El camino de Vesperio (los pies, en puntos de la maestra) y su tamaño: del camino a la escalinata. */
const CAMINO: [number, number, number][] = [[1628, 1300, 1.62], [1672, 1120, 1.3], [1700, 1010, 1.1], [1708, 953, 1.0], [1738, 905, 0.86], [1768, 850, 0.72], [1800, 796, 0.58]];
function enCamino(u: number): [number, number, number] { const L = CAMINO.slice(1).map((p, i) => Math.hypot(p[0] - CAMINO[i][0], p[1] - CAMINO[i][1])); let d = u * L.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = Math.min(1, d / L[i]), a = CAMINO[i], b = CAMINO[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } d -= L[i]; } return CAMINO[CAMINO.length - 1]; }

/** Al irse de la portada el fondo se apaga solo (la portada late mientras se dibuja). */
function callar() { if (!suena) return; suena = false; Sonido.fondoFuera(1.2); }
let tFon = 0, suena = false, tCalla = 0;
let camX = 0, camY = 0, tPrev = -1, tSon = -1, sMas = 0, lento = 0, cuadros = 0, tReal = 0;
let conRayo = false;
/** Dibuja la escena en el lienzo del juego. Devuelve dónde quedó la puerta (puntos del aparato) y la catedral (puntos lógicos), como la ilustrada. */
export function dibujarViva(t: number, kf: number, sacude: { dx: number; dy: number }): { puerta: [number, number]; catedral: number[] } | null {
  if (!P || !esc || P.perdido || !vivaLista()) return null; tUso = performance.now();
  const DW = ctx.canvas.width, DH = ctx.canvas.height, vertical = DH > DW, tactil = !!E.tactil, gl = P.gl;
  // (si la tarjeta no da: un punto más grueso. Solo sube, a lo sumo dos veces)
  const ya = performance.now(), dR = ya - tReal; tReal = ya; if (dR < 200 && G.__portadaGL !== true) { cuadros++; if (dR > 27) lento++; if (cuadros > 90) { if (lento > 60 && sMas < 2) sMas++; cuadros = lento = 0; } }
  const s: number = G.__portadaS ?? Math.max(1, Math.round((vertical ? DW * 1.2 : DH) / 760) + sMas), Wl = Math.ceil(DW / s), Hl = Math.ceil(DH / s), asp = Wl / Hl;
  // ---- el encuadre: más abierto que antes, para que entren el árbol de los ahorcados y el camino
  const CV = esc.catedral, cw = CV[2] - CV[0], ch = CV[3] - CV[1]; let ms: number, ox: number, oy: number;
  if (vertical) { ms = Math.min(Wl * 0.94 / cw, Hl * 0.42 / ch); ox = Wl / 2 - (CV[0] + cw / 2) * ms; oy = Hl * 0.27 - CV[1] * ms; }
  else { const fc = asp < 1.5 ? 0.42 : asp < 1.9 ? 0.448 : tactil ? 0.47 : 0.48; ms = Hl * fc / ch; ox = Wl * (asp < 1.5 ? 0.97 : 0.955) - CV[2] * ms; oy = Hl * (asp < 1.5 ? 0.27 : 0.222) - CV[1] * ms; }
  const holg = 14; ms = Math.max(ms, (Wl + 2 * holg) / esc.w, (Hl + 2 * holg) / esc.h); ox = Math.min(-holg, Math.max(Wl + holg - esc.w * ms, ox)); oy = Math.min(-holg, Math.max(Hl + holg - esc.h * ms, oy));
  // ---- la cámara: al abrir mira más arriba y más lejos y baja con la brasa; después respira y sigue al ratón
  const dt = tPrev < 0 ? 1 / 60 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
  const mx = E.x / Math.max(1, W) - 0.5, my = E.y / Math.max(1, H) - 0.5, um = ms * 11, k2 = Math.min(1, dt * 2.2);
  camX += ((Number.isFinite(mx) && !tactil ? mx * 2 * um : 0) + Math.sin(t * 2 * Math.PI / 46) * um * 0.35 - camX) * k2; camY += ((Number.isFinite(my) && !tactil ? my * 2 * um * 0.4 : 0) + Math.sin(t * 2 * Math.PI / 61) * um * 0.12 - camY) * k2;
  const abre = 1 - sua(0, CAE_T + 1.4, t), gol = t - CAE_T, tem = acc.temblor ?? 1; let sx = 0, sy = 0; if (gol > 0 && gol < 1.4) { const f = Math.exp(-gol * 4.2) * 7 * ms * tem; sx = Math.sin(gol * 71) * f; sy = Math.sin(gol * 57 + 1) * f * 0.8; }
  const cx = camX + sx, cy = camY - abre * 46 * ms + sy, ace = 0.075 * abre - 0.012 * sua(CAE_T, CAE_T + 40, t);
  // ---- lo que pasa a esta hora
  const TE = esc.techo, PU = esc.puerta, LU = esc.luna, dest = acc.destellos ?? 1, lat = 0.90 + 0.06 * Math.sin(t * 2.3) + 0.07 * Math.sin(t * 6.1 + 1) * Math.sin(t * 0.9 + 2) + 0.03 * Math.sin(t * 13.7);
  const ign = gol <= 0 ? 0 : 46 + gol * 96 + gol * gol * 24;                          // hasta dónde prendió (puntos desde el techo): el rosetón a 1,1 s, las ventanas a 1,5, la puerta a 1,7 y el camino después
  const uc = (t - 0.95) / (CAE_T - 0.95), e = uc <= 0 ? 0 : Math.min(1, Math.pow(uc, 1.55)), c0 = [880, -60], c1 = [TE[0] - 8, TE[1] - 14], comX = c0[0] + (c1[0] - c0[0]) * e, comY = c0[1] + (c1[1] - c0[1]) * (e * 0.82 + e * e * 0.18), comI = uc <= 0 || uc >= 1 ? 0 : sua(0, 0.25, uc), comD = (() => { const x = -(c1[0] - c0[0]), y = -(c1[1] - c0[1]) * (0.82 + 0.36 * e), l = Math.hypot(x, y); return [x / l, y / l]; })();
  const ray = rayoAhora(t), rf = ray ? ray.f * (0.35 + 0.65 * dest) : 0, rz = rf * (ray?.r.dios ? 0.62 : 0.55), imp = gol > 0 ? Math.exp(-gol * 1.7) : 0;
  const tapa = (1 - sua(0.4, 1.9, t)) * 0.85;
  // ---- los que se mueven
  const des = (par: number): [number, number] => [ox - cx * par, oy - cy * par], F = [1800, 700];
  const pun = (x: number, y: number, par: number): [number, number] => { const z = 1 + ace * par, [a, b] = des(par); return [a + (F[0] + (x - F[0]) / z) * ms, b + (F[1] + (y - F[1]) / z) * ms]; }, esq = (par: number) => ms / (1 + ace * par);
  if (P.cv.width !== Wl || P.cv.height !== Hl) { P.cv.width = Wl; P.cv.height = Hl; }
  te = tela(P, te, Wl, Hl); const vela = monje();
  // ================================================================== 1) la escena
  const D = esc.cajas, unid = 1.2 * (tactil ? 0.62 : 1), ld = Math.max(0, Math.log2(unid / ms)), lc = Math.max(0, Math.log2(1.2 / ms));
  pasar(P, qA!, te, Wl, Hl, [['uLejos', tex.get('lejos.webp')!], ['uCat', tex.get('catedral.webp')!], ['uCerca', tex.get('cerca.webp')!], ['uFue', tex.get('fuego.webp')!], ['uGuia', tex.get('guia.png')!], ['uDios', tex.get('dios.webp')!], ['uRu', ru!]], (u) => {
    gl.uniform2f(u('uRes'), Wl, Hl); gl.uniform2f(u('uO'), ox, oy); gl.uniform2f(u('uCam'), cx, cy); gl.uniform2f(u('uMW'), esc.w, esc.h); gl.uniform2f(u('uFoco'), F[0], F[1]); gl.uniform1f(u('uMs'), ms); gl.uniform1f(u('uT'), t); gl.uniform1f(u('uAce'), ace); gl.uniform1f(u('uLd'), ld); gl.uniform1f(u('uLc'), lc);
    gl.uniform4fv(u('uBc'), D.catedral); gl.uniform4fv(u('uBn'), D.cerca); gl.uniform4fv(u('uBf'), D.fuego); gl.uniform2f(u('uTecho'), TE[0], TE[1]); gl.uniform2f(u('uPuerta'), PU[0], PU[1]); gl.uniform1f(u('uIgn'), ign); gl.uniform1f(u('uLat'), lat); gl.uniform1f(u('uTapa'), tapa); gl.uniform3f(u('uLuna'), LU[0], LU[1], LU[2]);
    gl.uniform4f(u('uRay'), ray?.r.x ?? 0, ray?.r.y ?? 0, rz, ray && ray.r.baja && (ray.u < 0.13 || Math.abs(ray.u - 0.24) < 0.06) ? Math.min(1, 0.3 + rf) : 0); gl.uniform1f(u('uDiosK'), ray?.r.dios ? Math.min(1, ray.f * 1.15) : 0); { const [bx, by, bw] = ray && ray.r.n === 0 ? [1150, 228, 470] : [vertical ? 1590 : tactil ? 1385 : 1318, vertical ? 180 : 236, vertical ? 430 : 372]; gl.uniform4f(u('uDiosB'), bx, by, bw, bw * 0.948); }
    gl.uniform1i(u('uNp'), ray?.r.baja ? 14 : 0); if (ray?.r.baja) gl.uniform2fv(u('uPts'), quebrado(ray.r));
    gl.uniform4f(u('uCom'), comX, comY, comI * (0.85 + 0.15 * Math.sin(t * 41)), 0.42 + 0.95 * e); gl.uniform2f(u('uComD'), comD[0], comD[1]); gl.uniform4f(u('uImp'), TE[0], TE[1], Math.max(0, gol), imp * (0.4 + 0.6 * dest)); gl.uniform3f(u('uVela'), vela[0], vela[1], vela[2]);
  });
  // ================================================================== 2) los cuerpos, los pájaros y las brasas
  const aL = 1 + rz * 1.7, luzC: [number, number, number] = [0.92 * aL + comI * 0.5 + imp * 0.9, 0.95 * aL + comI * 0.16 + imp * 0.3, 1.02 * aL];
  bandada(); colgados(); urracas(); dibujarMonje(); brasas(); ceniza();
  soltarTodo(P, S!, te);
  // ================================================================== 3) la niebla de adelante, la lluvia, el velo y la paleta
  const [cx0] = pun(CV[0], 0, 0.45), fl = gol > 0 ? Math.exp(-gol * 6.5) * 0.13 * dest : 0, ff = rz * 0.05 * dest, [pxv, pyv] = pun(PU[0], PU[1], 0.45);
  pasar(P, qF!, null, Wl, Hl, [['uEsc', te.t], ['uRu', ru!], ['uLut', tex.get('lut.png')!]], (u) => {
    gl.uniform2f(u('uRes'), Wl, Hl); gl.uniform2f(u('uO'), ox, oy); gl.uniform2f(u('uCam'), cx, cy); gl.uniform2f(u('uCat'), cx0, 0); gl.uniform1f(u('uMs'), ms); gl.uniform1f(u('uT'), t); gl.uniform1f(u('uK'), 1); gl.uniform1f(u('uLl'), G.__portadaSeca ? 0 : 0.75 + 0.35 * rafaga(t)); gl.uniform1f(u('uVert'), vertical ? 1 : 0); gl.uniform1f(u('uVelo'), 0.45 + 0.55 * sua(CAE_T, CAE_T + 1.5, t));
    gl.uniform4f(u('uRay'), 0, 0, rz, 0); gl.uniform4f(u('uFog'), 1165, 105, 0.62, 0); gl.uniform3f(u('uFla'), fl + ff * 0.55, fl * 0.42 + ff * 0.62, fl * 0.14 + ff * 0.85); gl.uniform3f(u('uFuego'), PU[0], PU[1], Math.min(1, ign / 420) * lat); void pxv; void pyv;
    gl.uniform1f(u('uPal'), G.__portadaPal ?? 0.16); gl.uniform1f(u('uTr'), (G.__portadaTr ?? 5) / 255);
  });
  // ================================================================== 4) el nombre
  nombrePuesto = null;
  if (nb && conNombre && nombreListo(P, nb, idiN())) {
    // (contra dónde queda la catedral con la cámara quieta: el nombre no se corre mientras la cámara baja)
    let iz = Infinity; for (const [py, qx] of esc.perfil) if (oy + py * ms < Hl * 0.42) iz = Math.min(iz, ox + qx * ms); if (!Number.isFinite(iz)) iz = Wl * 0.7;
    const L = Wl * (tactil ? 0.245 : 0.235), Rr = Math.min(iz - Wl * 0.004, Wl * 0.74), c = vertical ? cajaNombre(idiN(), Wl / 2, Hl * 0.052, Wl * 0.92, Hl * 0.24) : cajaNombre(idiN(), (L + Rr) / 2, Hl * 0.030, Math.min(Rr - L, Wl * 0.50), Hl * 0.43);
    if (c) {
      const ap = sua(CAE_T - 0.95, CAE_T - 0.35, t), rv = ray && t < CAE_T ? Math.min(1, ray.f * 1.1) * 0.9 : 0, rx = ray ? (ray.r.x - 1300) / 900 : 0; const sa: [number, number, number, number] = [c[0] + sx * 0.6, c[1] + sy * 0.6, c[2], c[3]];
      soplarNombre((E.x / Math.max(1, W)) * DW / s, (E.y / Math.max(1, H)) * DH / s, sa, t); if (ray && ray.f > 0.55) { if (!conRayo) avivarNombre(0.35); conRayo = true; } else if (!ray) conRayo = false;
      pintarNombre(P, nb, Wl, Hl, sa, { t, gol, sale: Math.max(ap, rv), ray: [Math.max(-1.2, Math.min(1.2, rx)), 0.55, rz * 1.5] });
      chispasNombre(S!, nb, sa, gol, t, { brasa: suel.get('brasa')!, luz: suel.get('luz')!, ceniza: [suel.get('ceniza0')!, suel.get('ceniza1')!, suel.get('ceniza2')!] }); soltarTodo(P, S!, { f: null as any, t: null as any, w: Wl, h: Hl });
      const k9 = Math.abs(ctx.getTransform().a) || 1; nombrePuesto = [(Math.floor((DW - Wl * s) / 2) + c[0] * s) / k9, (Math.floor((DH - Hl * s) / 2) + c[1] * s) / k9, c[2] * s / k9, c[3] * s / k9];
    }
  }
  // ---- al lienzo del juego: puntos enteros, sin suavizar
  const ka = Math.abs(ctx.getTransform().a) || 1, dx = Math.floor((DW - Wl * s) / 2) + Math.round(sacude.dx * ka), dy = Math.floor((DH - Hl * s) / 2) + Math.round(sacude.dy * ka);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, DW, DH); ctx.globalAlpha = Math.min(1, Math.max(0, kf * 1.6));
  // (con el temblor el cuadro se corre unos puntos: por debajo va el mismo cuadro apenas más grande, si no se ve la franja negra del borde)
  if (sacude.dx || sacude.dy) { const m = Math.ceil((Math.abs(sacude.dx) + Math.abs(sacude.dy)) * ka) + s; ctx.drawImage(P.cv, 0, 0, Wl, Hl, -m, -m, DW + 2 * m, DH + 2 * m); }
  ctx.drawImage(P.cv, 0, 0, Wl, Hl, dx, dy, Wl * s, Hl * s); ctx.restore();
  sonar();
  const [a0, b0] = pun(CV[0], CV[1], 0.45), [a1, b1] = pun(CV[2], CV[3], 0.45), [pa, pb] = pun(PU[0], PU[1] - 20, 0.45); let izq = Infinity;
  for (const [py, qx] of esc.perfil) { const [a, b] = pun(qx, py, 0.45); if (b < Hl * 0.5) izq = Math.min(izq, a); } if (!tactil) { const [lx, ly] = pun(LU[0] - LU[2] * 1.5, LU[1] - LU[2], 0.15); if (ly < Hl * 0.5) izq = Math.min(izq, lx); } if (!Number.isFinite(izq)) izq = a0;
  // (el título se acomoda contra dónde queda la catedral cuando la cámara termina de bajar: no se corre mientras baja)
  G.__portadaViva = { s, ms, Wl, Hl, t, ign, rayo: ray?.f ?? 0, sMas };
  return { puerta: [dx + pa * s, dy + pb * s], catedral: [(dx + a0 * s) / ka, (dy + b0 * s) / ka, (dx + a1 * s) / ka, (dy + b1 * s) / ka, (dx + izq * s) / ka] };

  // ------------------------------------------------------------------ cada cosa
  /** Vesperio: mientras cae la brasa canta quieto, con la cara al cielo; después sube al incendio con su vela, entra en la luz y al rato vuelve a aparecer abajo. Da dónde alumbra la vela. */
  function dondeMonje(): { u: number; a: number; anda: boolean } { const CIC = 58, SUBE = 44, u0 = 0.555, tm = Math.max(0, t - CAE_T - 2.4), cic = ((tm / CIC + u0 * SUBE / CIC) % 1) * CIC; const u = G.__monjeEn ?? cic / SUBE; return { u, a: u > 1 ? 0 : Math.min(1, G.__monjeEn !== undefined ? 1 : tm < CIC * 0.4 ? 1 : cic / 2.2, (1 - u) / 0.07), anda: tm > 0 }; }
  function monje(): [number, number, number] { const m = dondeMonje(); if (m.a <= 0.02) return [0, 0, 0]; const [fx, fy, sc] = enCamino(m.u); return [fx + 24 * sc, fy - 6 * sc, m.a * (0.75 + 0.18 * Math.sin(t * 17 + Math.sin(t * 5)) + 0.1 * Math.sin(t * 31)) * Math.min(1.3, sc)]; }
  function dibujarMonje() {
    const q = dondeMonje(); if (q.a <= 0.02) return; const [fx, fy, sc] = enCamino(q.u), m = esc.monje, z = m.k * sc * esq(1), [px, py] = pun(fx, fy, 1), r = suel.get(m.archivo)!, paso = t * 1.75 * Math.PI, an = q.anda ? 1 : 0;
    const w = m.w * z, h = m.h * z, bob = Math.abs(Math.sin(paso)) * 1.6 * sc * ms * an, inc = Math.sin(paso) * 0.013 * an + (an ? 0.012 : -0.006 * Math.sin(t * 0.8)), pX = m.pieX * z, pY = m.pieY * z;
    // (parado en sus pies: gira desde ahí; la sombra, del lado contrario al incendio)
    const cs = Math.cos(inc), sn = Math.sin(inc), P2 = (x: number, y: number) => [px + x * cs - y * sn, py - bob + x * sn + y * cs], e4 = [P2(-pX, -pY), P2(w - pX, -pY), P2(w - pX, h - pY), P2(-pX, h - pY)].flat();
    const so = suel.get('luz')!; suelto(S!, px + 6 * z, py + 2 * z, w * 0.95, h * 0.13, so, [0, 0, 0], 0.62 * q.a);
    const frio = 1 + rz * 1.5, ca = Math.min(1, ign / 420) * 0.35; cuadro(S!, e4, r, [frio + ca + comI * 0.7, frio + ca * 0.45 + comI * 0.25, frio + ca * 0.2], q.a);
    const [vx, vy] = P2((m.vela[0] + 0.5) * z - pX, (m.vela[1] + 9) * z - pY), fl2 = 0.8 + 0.14 * Math.sin(t * 17 + Math.sin(t * 5)) + 0.1 * Math.sin(t * 31), ll = suel.get('llama' + Math.floor(t * 11) % 4)!, ta = 15 * z;
    suelto(S!, vx, vy - ta * 0.3, ta * 0.8, ta * 1.5, ll, [1.1, 1, 0.9], q.a, 1, Math.sin(t * 7) * 0.08); suelto(S!, vx, vy - ta * 0.2, 190 * z * fl2, 190 * z * fl2, so, [0.55, 0.24, 0.07], 0.55 * q.a, 1); suelto(S!, vx, vy - ta * 0.2, 46 * z * fl2, 46 * z * fl2, so, [1, 0.62, 0.26], 0.8 * q.a, 1);
  }
  /** Los tres: cuelgan del nudo, el viento los empuja y giran despacio sobre la soga; el golpe de la brasa los sacude. */
  function colgados() {
    const pt = suel.get('punto')!; esc.colgados.forEach((c: any, i: number) => {
      const Tq = [4.3, 5.1, 4.7][i], r = rafaga(t - i * 0.35), sac = gol > 0.35 ? Math.exp(-(gol - 0.35) * 0.42) * 0.10 * Math.sin((gol - 0.35) * 2 * Math.PI / Tq * 1.15 + i * 0.3) : 0, th = (0.020 + 0.03 * r) * Math.sin(2 * Math.PI * t / Tq + [0.3, 2.2, 4.1][i]) + 0.02 * r + sac;
      const gira = 0.90 + 0.10 * Math.cos(t * [0.31, 0.23, 0.27][i] + i * 2.1), [nx, ny] = pun(c.nudo[0], c.nudo[1], 1), z = esq(1), cs = Math.cos(th), sn = Math.sin(th), R2 = (x: number, y: number) => [nx + (x * cs + y * sn) * z, ny + (-x * sn + y * cs) * z];
      const lx = c.cuello[0] - c.nudo[0], ly = c.cuello[1] - c.nudo[1], x0 = c.x - c.cuello[0], y0 = c.y - c.nudo[1], b = lx * 0;
      const g1 = R2(-0.8, 0), g2 = R2(0.8, 0), g3 = R2(0.8, ly + 2), g4 = R2(-0.8, ly + 2); cuadro(S!, [...g1, ...g2, ...g3, ...g4], pt, [0.055 * aL, 0.052 * aL, 0.06 * aL], 1);
      const q1 = R2(b + x0 * gira, y0), q2 = R2(b + (x0 + c.w) * gira, y0), q3 = R2(b + (x0 + c.w) * gira, y0 + c.h), q4 = R2(b + x0 * gira, y0 + c.h); cuadro(S!, [...q1, ...q2, ...q3, ...q4], suel.get(c.archivo)!, luzC, 1);
    });
  }
  /** Las urracas de la rama: el golpe las espanta; vuelven al rato y cada tanto se va una. */
  function urracas() {
    esc.urracas.forEach((u: any, i: number) => {
      const r = suel.get(u.archivo)!, z = esq(1), DUR = 17; let uu = -1; const huye = CAE_T + 0.12 + i * 0.22; if (t >= huye && t < huye + DUR + i * 2) uu = t - huye; else if (t > 34) { const cic = 41, f = (t - 34 - i * 13.6) % cic; if (t - 34 - i * 13.6 > 0 && f < DUR) uu = f; } const dur = t < huye + DUR + i * 2 ? DUR + i * 2 : DUR;
      if (uu >= 0 && uu < dur) {
        const ida = uu < 4.6, k3 = ida ? uu / 4.6 : uu > dur - 4.6 ? 1 - (uu - (dur - 4.6)) / 4.6 : 1; if (k3 >= 1 && !ida) return; const q = ida ? k3 * k3 * 0.55 + k3 * 0.45 : 1 - (1 - k3) * (1 - k3), lado = i === 1 ? 1 : -1;
        const X = u.pata[0] + lado * (q * 760 + 30 * Math.sin(q * 5)), Y = u.pata[1] - 9 - Math.sin(q * 1.35) * 330 - 12 * Math.sin(q * 15) * q, [px, py] = pun(X, Y, 1), va = ida ? lado : -lado, w = 30 * z * (1 - 0.35 * q), al2 = suel.get('ala' + (Math.floor(t * 13 + i * 3) % 8))!, inc = -0.25 * (1 - q) * va;
        const cc = Math.cos(inc) / 2, ss = Math.sin(inc) / 2, hw = w * va, hh = w * 0.74; cuadro(S!, [px - hw * cc + hh * ss, py - hw * ss - hh * cc, px + hw * cc + hh * ss, py + hw * ss - hh * cc, px + hw * cc - hh * ss, py + hw * ss + hh * cc, px - hw * cc - hh * ss, py - hw * ss + hh * cc], al2, luzC, 1); return;
      }
      const c2 = Math.floor(t / 2.7 + hsh(i) * 7), de = fr(t / 2.7 + hsh(i) * 7), el = hsh(c2 * 13 + i * 7), baja = de < 0.16 ? Math.sin(de / 0.16 * Math.PI) * (el < 0.4 ? -1.4 : el < 0.7 ? 1.6 : 0) : 0, gi = de < 0.2 && el > 0.55 ? Math.sin(de / 0.2 * Math.PI) * 0.10 : 0, [px, py] = pun(u.x + u.w / 2, u.y + u.h / 2 + baja, 1); suelto(S!, px, py, u.w * z, u.h * z, r, luzC, 1, 0, gi);
    });
  }
  /** Los pájaros de las torres: el golpe los echa a volar en abanico y después rondan las agujas. */
  function bandada() {
    for (let i = 0; i < 22; i++) {
      const h1 = hsh(i + 70), h2 = hsh(i + 90), h3 = hsh(i + 110), u = gol - 0.1 - h1 * 0.9; let X: number, Y: number, tam: number, va: number, a = 1;
      if (i < 15) { if (u < 0 || u > 7) continue; const an = -Math.PI * (0.12 + 0.76 * h2), v = 95 + 70 * h3; X = 1760 + h3 * 190 + Math.cos(an) * v * u + Math.sin(u * 3 + i) * 8; Y = 520 - h2 * 60 + Math.sin(an) * v * u * 0.75 + u * u * 4 + Math.sin(u * 5 + i * 2) * 5; tam = 7.5 + h1 * 4 + u * 0.9; va = Math.cos(an) < 0 ? -1 : 1; a = Math.min(1, u * 4, (7 - u) / 1.6); }
      else { if (gol < 5) continue; const w = (0.16 + h1 * 0.10) * (h2 < 0.5 ? 1 : -1), an = t * w + h3 * 6.28; X = 1815 + Math.cos(an) * (130 + h1 * 120); Y = 410 + h2 * 70 + Math.sin(an) * (22 + h3 * 26); tam = (6 + h2 * 3) * (1 + 0.25 * Math.sin(an)); va = -Math.sin(an) * w > 0 ? 1 : -1; a = Math.min(1, (gol - 5) / 3); }
      const [px, py] = pun(X, Y, 0.45), z = esq(0.45), pl = i >= 15 && Math.sin(t * 0.7 + i * 2.1) > 0.25, r = suel.get('ala' + (pl ? 1 : Math.floor(t * (10 + h1 * 5) + i * 3) % 8))!, w2 = tam * 2 * z * va / 2, hh = tam * 0.74 * z; cuadro(S!, [px - w2, py - hh, px + w2, py - hh, px + w2, py + hh, px - w2, py + hh], r, luzC, a * 0.95);
    }
  }
  /** Las chispas del golpe (con su rastro), las que suelta la cola y las que suben siempre del techo y de la puerta. */
  function brasas() {
    const br = suel.get('brasa')!, z = esq(0.45), col = (q: number): [number, number, number] => q < 0.25 ? [1.2, 1.05, 0.72] : q < 0.5 ? [1.2, 0.72, 0.26] : q < 0.75 ? [1.05, 0.40, 0.10] : [0.62, 0.15, 0.04];
    const raya = (x: number, y: number, vx: number, vy: number, g: number, l: number, c: [number, number, number], a: number) => { const n = Math.hypot(vx, vy) || 1, q = l / 2; suelto(S!, x - vx / n * q, y - vy / n * q, l + g, g, br, c, a, 1, Math.atan2(vy, vx)); };
    if (gol > 0 && gol < 3.4) for (let i = 0; i < 150; i++) { const h1 = hsh(i + 200), h2 = hsh(i + 400), h3 = hsh(i + 600), vi = 0.7 + h3 * 2.5; if (gol > vi) continue; const an = -Math.PI * (0.06 + 0.88 * h1), v = (90 + 330 * h2 * h2) * (1 - gol / vi * 0.25), vx = Math.cos(an) * v + 26, vy = Math.sin(an) * v + 250 * gol, X = TE[0] + (Math.cos(an) * v + 13 * gol) * gol, Y = TE[1] - 10 + Math.sin(an) * v * gol + 125 * gol * gol, [px, py] = pun(X, Y, 0.45), q = gol / vi; raya(px, py, vx, vy, (1.5 + h2 * 1.6) * Math.max(1, z), Math.min(26, Math.hypot(vx, vy) * 0.045) * z, col(q), (1 - q * q) * 1.0); }
    if (comI > 0) for (let i = 0; i < 46; i++) { const h1 = hsh(i + 800), h2 = hsh(i + 900), n = t * (1.5 + h1) + h2 * 9, q = fr(n), a = 40 + q * 330 * (0.5 + h1), [px, py] = pun(comX + comD[0] * a + (h2 - 0.5) * (8 + q * 60), comY + comD[1] * a + (hsh(i + 950) - 0.5) * (8 + q * 60) + q * q * 30, 0.15); suelto(S!, px, py, 2.4 * Math.max(1, z), 2.4 * Math.max(1, z), br, col(q), comI * (1 - q) * 0.95, 1); }
    // (las de siempre: salen del techo y de la puerta, cada una con su paso, su tamaño y su vaivén; se enfrían subiendo)
    if (gol > 0.4) for (let i = 0; i < 92; i++) {
      const de = i < 62, h1 = hsh(i + 20), h2 = hsh(i + 40), vi = 2.4 + h1 * 4.2, n = (t + h2 * 20) / vi, k3 = Math.floor(n), q = fr(n); if (t - q * vi < CAE_T + (de ? 0.3 : 2)) continue;
      const g1 = hsh(i * 3 + k3 * 7.1), g2 = hsh(i * 5 + k3 * 3.3), g3 = hsh(i * 7 + k3 * 5.9), ed = q * vi, rr = rafaga(t), sub = (16 + g2 * 46) * (de ? 1.15 : 0.6), der = (de ? 10 + g3 * 38 : 3 + g3 * 8) * (1 + rr * 0.9), va = 4 + g1 * 15;
      const X = (de ? TE[0] + (g1 - 0.5) * 58 : PU[0] + (g1 - 0.5) * 50) + ed * der + Math.sin(ed * (1.6 + g3 * 2) + i) * va * Math.min(1, ed), Y = (de ? TE[1] - 6 - g3 * 16 : PU[1] - 4 - g3 * 14) - ed * sub + Math.sin(ed * 2.3 + i * 2) * va * 0.35, [px, py] = pun(X, Y, 0.45), g = (0.75 + g2 * g2 * 1.5) * Math.max(1, z * 0.9);
      raya(px, py, der + Math.cos(ed * 2 + i) * va * 2, -sub, g * 1.7, g * (0.4 + g3 * 2.6), col(0.22 + q * 0.95), Math.min(1, q * 9) * (1 - q * q) * (0.55 + 0.45 * Math.sin(t * (13 + g1 * 11) + i * 3)));
    }
  }
  /** La ceniza que cae en dos hondos. */
  function ceniza() { for (let i = 0; i < 84; i++) { const h1 = hsh(i + 1200), h2 = hsh(i + 1300), h3 = hsh(i + 1400), ce = i % 3 === 0, vy = (ce ? 30 : 15) + h1 * 16, vx = (ce ? 24 : 12) + h2 * 12, X = fr(h2 + t * vx / 1700 + Math.sin(t * 0.5 + i) * 0.006) * Wl * 1.06 - Wl * 0.03, Y = fr(h3 + t * vy / 900) * Hl * 1.04 - 8, d = (ce ? 3.4 : 1.9) * Math.max(0.8, ms) * (0.7 + h1 * 0.6), g = ce ? 0.34 : 0.22; suelto(S!, X - cx * (ce ? 1.4 : 0.6), Y - cy * (ce ? 1.4 : 0.6), d, d * (0.55 + 0.45 * Math.abs(Math.sin(t * 1.7 + i))), suel.get('ceniza' + (i % 3))!, [g * 1.02 * aL, g * aL, g * 0.95 * aL], ce ? 0.8 : 0.6, 0, t * (0.6 + h1) + i); } }
  /** Todo lo que se oye, a su hora: el viento, la lluvia y el fuego de fondo (con su lado), el canto de Vesperio lejos, la brasa que silba, el golpe, las urracas que se espantan, cada ventana que prende y los truenos con su retraso. */
  function sonar() {
    const ef = (id: string, o: any) => Sonido.efecto(id as any, o); tFon -= dt;
    if (tFon <= 0) { tFon = 0.16; const r = rafaga(t), fg = Math.min(1, ign / 480); if (!suena) { suena = true; Sonido.preparar(['jefe_brasa_cae', 'jefe_quema', 'trueno', 'explosion', 'fuego_lanzar', 's_cuervos', 's_coro', 's_trueno_lejos', 's_campana_lejos', 's_cuervo', 's_lobo', 's_madera', 's_rafaga']); }
      Sonido.lugar('abierto'); Sonido.fondo([{ k: 'p_viento', id: 'viento', v: 0.62 * (0.7 + 0.6 * r) }, { k: 'p_lluvia', id: 'lluvia', v: 0.42 * (0.85 + 0.3 * r) }, { k: 'p_piedra', id: 'lluvia_piedra', v: 0.16, pan: -0.2 }, { k: 'p_fuego', id: 'fuego', v: 0.55 * fg, pan: 0.5, corte: 2600 + 1800 * fg }]);
      clearTimeout(tCalla); tCalla = setTimeout(callar, 700) as unknown as number; }
    if (tSon < 0 || t < tSon || t - tSon > 0.6) { tSon = t; return; } const pasa = (x: number) => tSon < x && t >= x;
    if (pasa(0.25)) ef('s_coro', { vol: 0.8, pan: 0.25, dist: 0.45 });
    if (pasa(1.05)) ef('fuego_lanzar', { vol: 0.35, tono: 0.5, pan: -0.5, dist: 0.5 }); if (pasa(CAE_T - 1.6)) ef('jefe_brasas_aviso', { vol: 0.55, tono: 0.8, pan: -0.1 });
    if (pasa(CAE_T)) { ef('trueno', { vol: 0.62, tono: 0.62 }); ef('explosion', { vol: 0.6, tono: 0.66, pan: 0.45 }); ef('jefe_brasa_cae', { vol: 0.8, tono: 0.7, pan: 0.45 }); }
    if (pasa(CAE_T + 0.22)) ef('s_cuervos', { vol: 0.9, pan: -0.25, dist: 0.15 });
    for (const [d, tn] of [[1.05, 0.9], [1.5, 0.8], [1.95, 0.62]]) if (pasa(CAE_T + d)) ef('fuego_impacto', { vol: 0.26, tono: tn, pan: 0.42, dist: 0.3 });
    if (pasa(CAE_T + 6)) ef('s_campana_lejos', { vol: 0.8, pan: 0.5, dist: 0.4 });
    for (const r of rayos) if (pasa(r.t + (r.dios ? 0.35 : 0.5 + hsh(r.n * 19) * 1.1))) ef(r.baja || r.dios ? 'trueno' : 's_trueno_lejos', { vol: r.dios ? 0.4 : r.baja ? 0.34 : 0.7, tono: r.dios ? 0.72 : 0.88 + 0.2 * hsh(r.n * 29), pan: Math.max(-0.8, Math.min(0.8, (r.x - 1400) / 800)) });
    for (let k = Math.max(0, Math.floor((tSon - 16) / 11)); k <= Math.floor((t - 16) / 11) + 1; k++) if (pasa(16 + k * 11 + hsh(k + 5) * 8)) ef(['s_cuervo', 's_rafaga', 's_madera', 's_campana_lejos', 's_lobo', 's_cuervo', 's_coro'][Math.floor(hsh(k * 7 + 3) * 7)], { vol: 0.7, pan: hsh(k * 3) * 1.4 - 0.7, dist: 0.25 + 0.3 * hsh(k * 9) });
    tSon = t;
  }
}
