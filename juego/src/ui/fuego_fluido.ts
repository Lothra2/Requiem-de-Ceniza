// El fuego como lo que es: un fluido (24 dic 2026, Rick: "revisa si el fuego que pusiste al nombre del juego es el mejor que puedes poner o que, revisa bien amigo"). No era el mejor: el
// calor subía por un viento dibujado con ruido y salían lenguas planas. Acá la tarjeta resuelve el aire: la velocidad se arrastra a sí misma, lo caliente empuja para arriba, el gas que
// arde se hincha, la presión lo reparte y los remolinos se cuidan (si no, la cuenta los borra). La llama viaja en ese aire con su reloj: nace en 1, se consume, y donde llega a 0 se
// corta: por eso tiene cuerpo, se enrosca, se parte y suelta pedazos. Encima, el grano fino corre con la misma corriente.
// No sabe de qué arde: quien lo usa le da una lámina con dónde nace el fuego (r la llama, g el calor, b cuánto se hincha, a libre). Hoy: las letras del nombre (nombre_vivo.ts).
// Necesita lienzos de medio flotante en la tarjeta (todos los teléfonos desde el iPhone 8 los tienen); si no hay, `abrirAire` da null y queda el fuego de antes.
import { programa, progListo, pasar, uni, GLSL, type Pintura, type Prog, type Tela } from './pintura_gl';

export interface Aire { asp: number; V: [Tela, Tela]; Pr: [Tela, Tela]; Dv: Tela; D: [Tela, Tela]; Fu: Tela; Ha: [Tela, Tela]; qV: Prog; qDv: Prog; qPr: Prog; qGr: Prog; qD: Prog; qHa: Prog; vueltas: number; t: number; resto: number }
/** Lo que se le puede mover. Las velocidades van en altos de la caja por segundo. */
export interface Soplo { /** el reloj (para el ruido) */ t: number; /** viento de lado */ viento: number; /** cuánto tarda la llama en consumirse (1/s): más, más corta */ consumo: number; /** el empuje de lo caliente */ sube: number; /** cuánto se cuidan los remolinos */ rizo: number; /** cuánto se hincha lo que arde */ hincha: number; /** el freno del aire quieto de alrededor (con la velocidad al cuadrado) */ freno: number; /** el dedo o el ratón: dónde (0..1), hacia dónde y su tamaño */ dedo?: [number, number, number, number, number] }

const CAB = `#version 300 es
precision highp float; precision highp sampler2D;
out vec4 o;
uniform vec2 uE; uniform float uAsp,uDt;
`;
/** Catmull-Rom en cinco lecturas: no come el detalle como la lineal. */
const CUB = `
vec4 cub(sampler2D t, vec2 uv, vec2 tam){
  vec2 p=uv*tam, c=floor(p-.5)+.5, f=p-c, f2=f*f, f3=f2*f;
  vec2 w0=-.5*f3+f2-.5*f, w1=1.5*f3-2.5*f2+1., w2=-1.5*f3+2.*f2+.5*f, w3=.5*f3-.5*f2, w12=w1+w2, a0=(c-1.)/tam, a3=(c+2.)/tam, a12=(c+w2/w12)/tam;
  vec4 r=texture(t,vec2(a12.x,a0.y))*w12.x*w0.y+texture(t,vec2(a0.x,a12.y))*w0.x*w12.y+texture(t,a12)*w12.x*w12.y+texture(t,vec2(a3.x,a12.y))*w3.x*w12.y+texture(t,vec2(a12.x,a3.y))*w12.x*w3.y;
  return r/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y); }`;
// 1) el aire se arrastra a sí mismo, lo caliente lo empuja y los remolinos se cuidan
const FRAG_V = CAB + `uniform sampler2D uV,uD; uniform float uT,uVi,uSube,uRizo,uFre; uniform float uDedoR; uniform vec4 uDedo;
${GLSL}
vec2 vel(vec2 q){ return texture(uV,q).xy; }
float rot(vec2 q){ return (vel(q+vec2(uE.x,0.)).y-vel(q-vec2(uE.x,0.)).y-vel(q+vec2(0.,uE.y)).x+vel(q-vec2(0.,uE.y)).x)*.5/uE.y; }
void main(){ vec2 q=gl_FragCoord.xy*uE, a=vec2(uAsp,1.), v0=vel(q), v=vel(q-vel(q-v0*.5*uDt/a)*uDt/a); vec4 d=texture(uD,q); float h=uE.y;
  float w=rot(q); vec2 N=vec2(abs(rot(q+vec2(uE.x,0.)))-abs(rot(q-vec2(uE.x,0.))),abs(rot(q+vec2(0.,uE.y)))-abs(rot(q-vec2(0.,uE.y)))); N/=length(N)+.02/h*.1; 
  v+=uRizo*h*vec2(N.y*w,-N.x*w)*uDt;
  float cal=min(1.4,d.r); v.y-=uSube*cal*uDt;
  // el viento de afuera manda donde no arde; adentro, el soplo desparejo que hace titubear la llama
  float r1=rR(vec2(q.x*2.1-uT*.07,q.y*1.0+uT*.11)), r2=rR(vec2(q.x*5.3+uT*.19,q.y*2.6+uT*.47)), r3=texture(uRu,vec2(q.x*11.-uT*.31,q.y*5.+uT*.83)).g;
  v.x+=((uVi*(.4+1.2*r1)-v.x)*.9*(1.-.7*min(1.,cal))+((r2-.5)*3.4+(r3-.5)*3.2)*min(1.,cal*1.6))*uDt; v.y+=((r3-.5)*2.6*min(1.,cal*1.6)-v.y*.25*(1.-min(1.,cal)))*uDt;
  if(uDedoR>0.){ vec2 e=(q-uDedo.xy)*a/uDedoR; v+=uDedo.zw*exp(-dot(e,e)); }
  v/=1.+uFre*length(v)*uDt;                                    // (el aire de alrededor frena: sin esto la columna acelera sin fin)
  o=vec4(clamp(v,-3.,3.),0.,1.); }`;
// 2) cuánto sobra en cada punto (lo que arde se hincha: eso es a propósito)
const FRAG_DV = CAB + `uniform sampler2D uV,uD; uniform float uHin;
void main(){ vec2 q=gl_FragCoord.xy*uE; float h=uE.y; vec4 d=texture(uD,q); float hin=uHin*smoothstep(.55,1.,d.g)*(1.+d.a*6.);
  o=vec4(.5*h*(texture(uV,q+vec2(uE.x,0.)).x-texture(uV,q-vec2(uE.x,0.)).x+texture(uV,q+vec2(0.,uE.y)).y-texture(uV,q-vec2(0.,uE.y)).y)-h*h*hin,0.,0.,1.); }`;
// 3) la presión que lo reparte (la de antes de salida: con pocas vueltas alcanza)
const FRAG_PR = CAB + `uniform sampler2D uP,uDv;
void main(){ vec2 q=gl_FragCoord.xy*uE; if(q.x<uE.x||q.y<uE.y||q.x>1.-uE.x||q.y>1.-uE.y){ o=vec4(0.,0.,0.,1.); return; }
  o=vec4((texture(uP,q+vec2(uE.x,0.)).x+texture(uP,q-vec2(uE.x,0.)).x+texture(uP,q+vec2(0.,uE.y)).x+texture(uP,q-vec2(0.,uE.y)).x-texture(uDv,q).x)*.25,0.,0.,1.); }`;
const FRAG_GR = CAB + `uniform sampler2D uP,uV;
void main(){ vec2 q=gl_FragCoord.xy*uE; float h=uE.y; o=vec4(texture(uV,q).xy-.5*vec2(texture(uP,q+vec2(uE.x,0.)).x-texture(uP,q-vec2(uE.x,0.)).x,texture(uP,q+vec2(0.,uE.y)).x-texture(uP,q-vec2(0.,uE.y)).x)/h,0.,1.); }`;
// 4) la llama, el calor y el humo viajan en ese aire, se consumen y vuelven a nacer donde hay de qué arder
const FRAG_D = CAB + `uniform sampler2D uV,uD,uF; uniform float uT,uCon; uniform vec2 uTam;
${GLSL}${CUB}
void main(){ vec2 q=gl_FragCoord.xy*uE, a=vec2(uAsp,1.); vec2 r=q-texture(uV,q-texture(uV,q).xy*.5*uDt/a).xy*uDt/a;
  vec4 d=cub(uD,r,uTam), m0=texture(uD,r+uE*vec2(.5,.5)), m1=texture(uD,r+uE*vec2(-.5,.5)), m2=texture(uD,r+uE*vec2(.5,-.5)), m3=texture(uD,r-uE*.5); d=clamp(d,min(min(m0,m1),min(m2,m3)),max(max(m0,m1),max(m2,m3)));
  if(r.y>1.||r.x<0.||r.x>1.) d=vec4(0.);
  float n=rR(vec2(q.x*6.1+uT*.13,q.y*2.6+uT*.55)), n2=texture(uRu,vec2(q.x*15.,q.y*6.5+uT*1.1)).g;
  float Y=max(0.,d.g-uCon*(.35+.75*n+.55*n2)*uDt*(1.75-.95*d.g)), hu=d.b*exp(-uDt*.75)+smoothstep(.30,.02,Y)*step(.004,d.g)*uDt*2.6;
  float T=max(d.r*exp(-uDt*2.1)-uDt*.05,Y*1.05); vec4 f=texture(uF,q); vec2 pa=(r-q)*.2; for(int i=1;i<5;i++) f=max(f,texture(uF,q+pa*float(i))*(1.-.006*float(i)));   // (lo que nació en el camino de este paso: si no, la llama sale a rayas)
  o=vec4(max(T,max(f.g,f.r)),max(Y,f.r),min(hu,1.2),max(d.a*exp(-uDt*7.),f.b)); }`;
// 5) el resplandor: el fuego muy desenfocado (alumbra el hierro y el aire). rgb la luz, en dos pasadas a un octavo
const FRAG_HA = CAB + `uniform sampler2D uD; uniform vec2 uPaso; uniform float uPrim;
vec3 luz(vec2 q){ vec4 d=texture(uD,q); if(uPrim<.5) return d.rgb; float y=smoothstep(.02,.95,d.g); return vec3(y*1.05,pow(y,1.8)*.62,pow(y,3.2)*.30); }
void main(){ vec2 q=gl_FragCoord.xy*uE; vec3 s=vec3(0.); float k=0.; for(int i=-7;i<=7;i++){ float x=float(i), w=exp(-x*x/20.); s+=luz(q+uPaso*x)*w; k+=w; } o=vec4(s/k,1.); }`;

function telaF(P: Pintura, w: number, h: number, canales: 1 | 2 | 4): Tela | null {
  const gl = P.gl, t = gl.createTexture()!, f = gl.createFramebuffer()!, [fi, fo] = canales === 1 ? [gl.R16F, gl.RED] : canales === 2 ? [gl.RG16F, gl.RG] : [gl.RGBA16F, gl.RGBA];
  gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fi, w, h, 0, fo, gl.HALF_FLOAT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (ok) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!ok) { gl.deleteTexture(t); gl.deleteFramebuffer(f); return null; } return { t, f, w, h };
}
/** `gh` renglones del aire y `dh` de la llama (el ancho sale de `asp`). */
export function abrirAire(P: Pintura, asp: number, gh: number, dh: number, vueltas = 14): Aire | null {
  const gl = P.gl; if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null; gl.getExtension('OES_texture_float_linear');
  const gw = Math.round(gh * asp), dw = Math.round(dh * asp), hw = Math.max(24, Math.round(dw / 7)), hh = Math.max(10, Math.round(dh / 7)), L: (Tela | null)[] = [];
  const te = (w: number, h: number, c: 1 | 2 | 4) => { const x = telaF(P, w, h, c); L.push(x); return x!; };
  const A = { asp, V: [te(gw, gh, 2), te(gw, gh, 2)], Pr: [te(gw, gh, 1), te(gw, gh, 1)], Dv: te(gw, gh, 1), D: [te(dw, dh, 4), te(dw, dh, 4)], Fu: te(dw, dh, 4), Ha: [te(hw, hh, 4), te(hw, hh, 4)], vueltas, t: -1, resto: 0 } as unknown as Aire;
  if (L.some((x) => !x)) { for (const x of L) if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } return null; }
  A.qV = programa(P, FRAG_V); A.qDv = programa(P, FRAG_DV); A.qPr = programa(P, FRAG_PR); A.qGr = programa(P, FRAG_GR); A.qD = programa(P, FRAG_D); A.qHa = programa(P, FRAG_HA); return A;
}
const progs = (A: Aire) => [A.qV, A.qDv, A.qPr, A.qGr, A.qD, A.qHa];
/** true cuando la tarjeta terminó de compilar; `aireMal` si algo no le gustó. */
export const aireListo = (P: Pintura, A: Aire) => progs(A).every((q) => progListo(P, q));
export const aireMal = (A: Aire) => progs(A).some((q) => !!q.mal);
export function apagarAire(P: Pintura, A: Aire) { const gl = P.gl; for (const x of [...A.V, ...A.Pr, A.Dv, ...A.D, A.Fu, ...A.Ha]) { gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); A.resto = 0; }
const comun = (P: Pintura, q: Prog, T: Tela, A: Aire, dt: number) => { P.gl.uniform2f(uni(P, q, 'uE'), 1 / T.w, 1 / T.h); P.gl.uniform1f(uni(P, q, 'uAsp'), A.asp); P.gl.uniform1f(uni(P, q, 'uDt'), dt); };
/** Un paso del aire y de la llama (la lámina `A.Fu` dice dónde nace). `ru` el ruido de pintura_gl. */
export function pasoAire(P: Pintura, A: Aire, ru: WebGLTexture, dt: number, s: Soplo) {
  const gl = P.gl, [V0, V1] = A.V, d = s.dedo;
  pasar(P, A.qV, V1, V1.w, V1.h, [['uV', V0.t], ['uD', A.D[0].t], ['uRu', ru]], (u) => { comun(P, A.qV, V1, A, dt); gl.uniform1f(u('uT'), s.t); gl.uniform1f(u('uVi'), s.viento); gl.uniform1f(u('uSube'), s.sube); gl.uniform1f(u('uRizo'), s.rizo); gl.uniform1f(u('uFre'), s.freno); gl.uniform1f(u('uDedoR'), d ? d[4] : 0); if (d) gl.uniform4f(u('uDedo'), d[0], d[1], d[2], d[3]); });
  pasar(P, A.qDv, A.Dv, A.Dv.w, A.Dv.h, [['uV', V1.t], ['uD', A.D[0].t]], (u) => { comun(P, A.qDv, A.Dv, A, dt); gl.uniform1f(u('uHin'), s.hincha); });
  for (let i = 0; i < A.vueltas; i++) { pasar(P, A.qPr, A.Pr[1], A.Dv.w, A.Dv.h, [['uP', A.Pr[0].t], ['uDv', A.Dv.t]], () => { if (!i) comun(P, A.qPr, A.Dv, A, dt); }); A.Pr.reverse(); }
  pasar(P, A.qGr, V0, V0.w, V0.h, [['uP', A.Pr[0].t], ['uV', V1.t]], () => comun(P, A.qGr, V0, A, dt));
  pasar(P, A.qD, A.D[1], A.D[1].w, A.D[1].h, [['uV', V0.t], ['uD', A.D[0].t], ['uF', A.Fu.t], ['uRu', ru]], (u) => { comun(P, A.qD, A.D[1], A, dt); gl.uniform1f(u('uT'), s.t); gl.uniform1f(u('uCon'), s.consumo); gl.uniform2f(u('uTam'), A.D[0].w, A.D[0].h); }); A.D.reverse();
}
/** El resplandor de lo que arde ahora (queda en `A.Ha[0]`). */
export function resplandor(P: Pintura, A: Aire) {
  const gl = P.gl, H = A.Ha; for (let i = 0; i < 2; i++) pasar(P, A.qHa, H[1 - i], H[0].w, H[0].h, [['uD', i ? H[1].t : A.D[0].t]], (u) => { comun(P, A.qHa, H[0], A, 0); gl.uniform1f(u('uPrim'), i ? 0 : 1); gl.uniform2f(u('uPaso'), i ? 0 : 1.05 / H[0].w, i ? 1.05 / H[0].h : 0); });
}
/** Cómo se ve: `fuegoDe(uD, uV, q, t)` da el color (se suma) y en a cuánto tapa. El grano corre con la corriente: dos fases que se funden (si no, resbala sobre la llama). */
export const GLSL_FUEGO = CUB + `
vec4 fuegoDe(sampler2D D, sampler2D V, vec2 q, vec2 tam, float asp, float t){
  vec4 d=cub(D,q,tam); if(d.g<.003&&d.b<.004) return vec4(0.); vec2 v=texture(V,q).xy/vec2(asp,1.);
  float f1=fract(t*2.6), f2=fract(t*2.6+.5), k=abs(f1*2.-1.); vec2 p1=(q-v*f1/2.6)*vec2(asp,1.)*5.2+floor(t*2.6)*.37, p2=(q-v*f2/2.6)*vec2(asp,1.)*5.2+floor(t*2.6+.5)*.37+.19;
  float g=mix(texture(uRu,p1).g,texture(uRu,p2).g,k), g2=mix(texture(uRu,p1*2.3).r,texture(uRu,p2*2.3).r,k);
  float y=d.g+((g-.5)*.34+(g2-.5)*.16)*(1.15-d.g)*smoothstep(0.,.10,d.g), a=smoothstep(.045,.24,y);
  vec3 c=vec3(1.05,.13,.012)*smoothstep(.03,.22,y)+vec3(.55,.42,.045)*smoothstep(.15,.46,y)+vec3(.32,.52,.16)*smoothstep(.40,.84,y)+vec3(.25,.45,.50)*smoothstep(.80,1.04,y); 
  c*=a*(.70+.46*g); float hu=clamp(d.b,0.,1.)*(1.-a); return vec4(c,a*.62+hu*.22); }`;
