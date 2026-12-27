// El cielo que se rompe, de verdad (27 dic 2026; antes ui/vidrio.ts: una telaraña de rayas de oro y polígonos planos con borde de línea). Una fractura de impacto como la del vidrio: dagas que salen
// del golpe, se abren y se parten a distinta altura cada una (nada de anillos). Mientras aguanta, cada pedazo queda mirando apenas a otro lado, así que la pintura se quiebra en cada raja como en un
// espejo roto, y por las rajas la luz de atrás sale en rayos. Al reventar, cada pedazo es un vidrio con grueso: gira en 3D, muestra su trozo de cielo, agarra el oro en la cara y en el canto, pasa
// por detrás de la iglesia y se hunde en el mar (se compara con la hondura de la pintura), con obturador (varios instantes por cuadro) y desenfoque de lo que viene hacia la cámara. Y miles de astillas
// que destellan, movidas en la tarjeta. Todo sale del tiempo: se puede saltar a cualquier segundo. `__vidrioViejo` vuelve al de antes.
import { GLSL, programa, progListo, tela, uni, type Pintura, type Prog, type Tela } from './pintura_gl';
import type { Vidrio } from './vidrio';

type V2 = [number, number]; type V3 = [number, number, number];
const h = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const RM = 520;
/** Una raja que sale del golpe: su recorrido, quebrado cada tanto. */
interface Raya { r: number[]; p: V2[] }
interface Trozo { p: V2[]; c: V2; r: number; ar: number }
interface Raja { a: V2; b: V2; r: number; s: number; g: number; l: number }
function fractura(X: number, Y: number) {
  let sem = 1; const al = () => h(sem++ * 1.731 + X * 0.013), T: Trozo[] = [], L: Raja[] = [], P = (a: number, r: number): V2 => [X + Math.cos(a) * r * 1.16, Y + Math.sin(a) * r * 0.94];
  const raya = (a: number, r0: number, p0: V2, luz: number, g: number): Raya => {
    const r = [r0], p = [p0]; let an = a, q = r0, d = (al() - 0.5) * 0.10; while (q < RM) { q += 16 + q * 0.07 + 12 * al(); d = d * 0.55 + (al() - 0.5) * 0.115; an += d * Math.min(1, 40 / (q + 20)) + (al() - 0.5) * 0.030; r.push(q); p.push(P(an, q)); }
    // (no todas dejan pasar luz: unas arden, otras apenas son un pelo)
    for (let i = 1; i < p.length; i++) L.push({ a: p[i - 1], b: p[i], r: r[i - 1], s: r[i] - r[i - 1], g: g * (1.25 - 0.75 * Math.min(1, r[i] / 330)), l: luz * (0.25 + 1.0 * al()) * (1 - 0.55 * Math.min(1, r[i] / RM)) }); return { r, p };
  };
  const en = (R: Raya, r: number): V2 => { let i = 1; while (i < R.r.length - 1 && R.r[i] < r) i++; const u = Math.min(1, Math.max(0, (r - R.r[i - 1]) / (R.r[i] - R.r[i - 1]))); return [R.p[i - 1][0] + (R.p[i][0] - R.p[i - 1][0]) * u, R.p[i - 1][1] + (R.p[i][1] - R.p[i - 1][1]) * u]; };
  const entre = (R: Raya, a: number, b: number): V2[] => R.r.flatMap((r, i) => (r > a + 0.5 && r < b - 0.5 ? [R.p[i]] : []));
  const de = (p: V2) => Math.hypot((p[0] - X) / 1.16, (p[1] - Y) / 0.94), N = 13, L0: Raya[] = [];
  for (let i = 0; i < N; i++) L0.push(raya((i + (al() - 0.5) * 0.80) / N * Math.PI * 2, 0, [X, Y], al() < 0.55 ? 1 : 0.35, 1));
  type Hueco = { A: Raya; B: Raya; a: number; b: number; in: V2[] }; const cola: Hueco[] = L0.map((A, i) => ({ A, B: L0[(i + 1) % N], a: 0, b: 0, in: [[X, Y] as V2] }));
  while (cola.length && T.length < 420) {
    const q = cola.shift()!, r0 = (q.a + q.b) / 2, an0 = Math.hypot(en(q.A, q.a + 12)[0] - en(q.B, q.b + 12)[0], en(q.A, q.a + 12)[1] - en(q.B, q.b + 12)[1]), lar = Math.min(150, Math.max(15, 13 + an0 * (0.75 + 1.9 * al() ** 1.6))), fin = r0 + lar > RM - 30;
    const a2 = fin ? RM : q.a + lar * (0.72 + 0.56 * al()), b2 = fin ? RM : q.b + lar * (0.72 + 0.56 * al()), pa = en(q.A, a2), pb = en(q.B, b2), u = 0.32 + 0.36 * al(), dx = pb[0] - pa[0], dy = pb[1] - pa[1], f = (al() - 0.5) * 0.34, M: V2 = [pa[0] + dx * u - dy * f, pa[1] + dy * u + dx * f], an = Math.hypot(dx, dy);
    const poli: V2[] = [...q.in, ...entre(q.B, q.b, b2), pb, M, pa, ...entre(q.A, q.a, a2).reverse()];
    let ar = 0, cx = 0, cy = 0; for (let i = 0; i < poli.length; i++) { const [x0, y0] = poli[i], [x1, y1] = poli[(i + 1) % poli.length], k = x0 * y1 - x1 * y0; ar += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k; } ar /= 2; if (Math.abs(ar) > 2) T.push({ p: poli, c: [cx / (6 * ar), cy / (6 * ar)], r: r0 + lar * 0.45, ar: Math.abs(ar) });
    if (fin) continue; const rm = de(M), lu = al() < 0.30 ? 0.8 : 0.22, gg = 0.62; L.push({ a: pa, b: M, r: Math.min(a2, rm) + 10 + 26 * al(), s: 22, g: gg, l: lu }, { a: M, b: pb, r: Math.min(b2, rm) + 26 + 26 * al(), s: 22, g: gg, l: lu });
    if (an > 40 + r0 * 0.10 + 26 * al()) { const C = raya(Math.atan2((M[1] - Y) / 0.94, (M[0] - X) / 1.16), rm, M, al() < 0.4 ? 0.8 : 0.25, 0.8); cola.push({ A: q.A, B: C, a: a2, b: rm, in: [pa, M] }, { A: C, B: q.B, a: rm, b: b2, in: [M, pb] }); }
    else cola.push({ A: q.A, B: q.B, a: a2, b: b2, in: [pa, M, pb] });
  }
  // las que no llegaron a separar nada: pelos que nacen de otra raja y se apagan
  for (let i = 0, n = L.length; i < n; i++) if (al() < 0.42) { const e = L[i], u = al(), a: V2 = [e.a[0] + (e.b[0] - e.a[0]) * u, e.a[1] + (e.b[1] - e.a[1]) * u], g = Math.atan2(e.b[1] - e.a[1], e.b[0] - e.a[0]) + (al() < 0.5 ? -1 : 1) * (0.35 + 0.8 * al()), z = 7 + 30 * al() ** 1.8; L.push({ a, b: [a[0] + Math.cos(g) * z, a[1] + Math.sin(g) * z], r: e.r + 20, s: 24, g: 0.34, l: 0.14 }); }
  return { T, L };
}

const V_POLI = `#version 300 es
layout(location=0) in vec2 aP; layout(location=1) in vec4 aD; uniform vec2 uM; uniform float uG,uRa; out vec2 vD;
void main(){ vD=vec2(step(aD.x,uG), aD.y*step(aD.z,uRa)); gl_Position=vec4(aP/uM*2.-1.,0.,1.); }`, F_POLI = `#version 300 es
precision highp float; in vec2 vD; out vec4 o; void main(){ o=vec4(vD.x,0.,0.,vD.y); }`;
const V_RAJA = `#version 300 es
layout(location=0) in vec4 aS; layout(location=1) in vec2 aQ; layout(location=2) in vec4 aD; uniform vec2 uM; uniform float uRa,uAn; out vec3 vD;
void main(){ vec2 a=aS.xy, b=aS.zw, d=b-a; float l=max(length(d),1e-3); d/=l; vec2 n=vec2(-d.y,d.x); float u=clamp((uRa-aD.x)/aD.y,0.,1.), w=aD.z*uAn; vec2 p=a+d*l*aQ.x*u+n*aQ.y*w+d*(aQ.x*2.-1.)*w*.35*step(.001,u); vD=vec3(aQ.y,aD.w*step(.001,u),aQ.x*u); gl_Position=vec4(p/uM*2.-1.,0.,1.); }`, F_RAJA = `#version 300 es
precision highp float; in vec3 vD; uniform float uCa; out vec4 o; void main(){ float s=1.-abs(vD.x); o=uCa<.5?vec4(0.,smoothstep(0.,.55,s)*(.07+.93*vD.y*vD.y),0.,0.):vec4(0.,0.,s*s*s*vD.y*vD.y*.62,0.); }`;
const CAM = `uniform vec2 uC,uRes,uM; uniform float uZ,uRot,uD,uG;
// de la pantalla al cuadro (sin paralaje)
vec2 alCuadro(vec2 f){ vec2 p=vec2(f.x,uRes.y-f.y), s=(p-uRes*.5)/uZ; float c=cos(uRot), n=sin(uRot); return uC+vec2(c*s.x+n*s.y,-n*s.x+c*s.y); }`;
const V_CAM = `uniform vec2 uLe,uJi; uniform float uTo;
vec4 ver(vec3 p){ vec2 e=p.xy-uC; float c=cos(uRot), n=sin(uRot), w=(uD-p.z)/uD, co=min(uTo,max(0.,p.z/uD-.34)*uZ*13.); e=vec2(e.x*c-e.y*n,e.x*n+e.y*c)*uZ; vec2 q=(e+(uLe*co+uJi)*w)/(uRes*.5); return vec4(q.x,-q.y,(w*1.66-.192)/1.54,w); }
vec3 vuela(vec2 c,vec3 v,float g){ float k=.50; return vec3(c,0.)+v*(1.-exp(-k*g))/k+vec3(0.,118.*g*g/(1.+.10*g),0.); }`;
const V_TROZO = `#version 300 es
precision highp float; layout(location=0) in vec3 aL; layout(location=1) in vec3 aN; layout(location=2) in vec4 aU; layout(location=3) in vec4 aC; layout(location=4) in vec4 aV; layout(location=5) in vec4 aE;
${CAM}
${V_CAM}
out vec3 vN,vP; out vec4 vU; out vec2 vI;
void main(){ float g=uG-aC.z; if(g<=0.||g>5.5){ gl_Position=vec4(3.,3.,3.,1.); return; }
  float a=aV.w*g*g/(g+.30), c=cos(a), s=sin(a), k=1.-c; vec3 e=aE.xyz; mat3 R=mat3(c+e.x*e.x*k,e.y*e.x*k+e.z*s,e.z*e.x*k-e.y*s, e.x*e.y*k-e.z*s,c+e.y*e.y*k,e.z*e.y*k+e.x*s, e.x*e.z*k+e.y*s,e.y*e.z*k-e.x*s,c+e.z*e.z*k);
  vec3 p=vuela(aC.xy,aV.xyz,g)+R*aL; vN=R*aN; vP=p; vU=aU; vI=vec2(aE.w,g); gl_Position=ver(p); }`;
const F_TROZO = `#version 300 es
precision highp float; precision highp sampler2D; uniform sampler2D uP,uH,uTe; in vec3 vN,vP; in vec4 vU; in vec2 vI; out vec4 o;
${GLSL}
${CAM}
uniform vec3 uOr,uAm; uniform vec2 uCe; uniform float uLu;
void main(){ vec2 q=alCuadro(gl_FragCoord.xy); float mia=.075+vP.z/uD*.92; if(textureLod(uH,clamp(q/uM,.001,.999),0.).r>mia+.015) discard;
  vec3 N=normalize(vN), V=normalize(vec3(uC-vP.xy,uD-vP.z)); float ca=step(1.5,vU.w); if(dot(N,V)<0.) N=-N;
  // el borde quebrado: ondas de la fractura que se apagan hacia adentro, y el bisel que agarra la luz
  float bo=vU.z, on=sin(bo*1.9+7.*rR(vU.xy*.021))*exp(-bo*.16); vec2 ru=vec2(rR(vU.xy*.013)-.5,rR(vU.yx*.013+.3)-.5); N=normalize(N+vec3(ru*.10+on*.13*(rR(vU.xy*.05+.6)*2.-1.),0.)); float bi=exp(-bo*bo*.35)*(1.-ca);
  vec3 Lg=normalize(vec3(uCe,-150.)-vP), Rf=reflect(-V,N); float nv=clamp(abs(dot(N,V)),0.,1.), fr=.05+.95*pow(1.-nv,5.);
  // la cara: al soltarse todavía trae su trozo de cielo; después es vidrio, y lo de atrás se ve torcido a través de él, con los colores apenas separados
  vec3 ci=textureLod(uP,clamp(vU.xy/uM,.002,.998),0.).rgb*uAm; ci=ci*(.62+.62*nv)*1.18; vec2 su=gl_FragCoord.xy/uRes, de=vec2(N.x,-N.y)*(.050+.030*vP.z/uD); vec3 re=vec3(textureLod(uTe,su+de*.94,0.).r,textureLod(uTe,su+de,0.).g,textureLod(uTe,su+de*1.07,0.).b)*mix(vec3(.62,.86,.80),vec3(.90,.98,.94),nv);
  float pa=mix(.10,.80,smoothstep(.10,1.5,vI.y+.9*fract(vI.x*17.3)))*(1.-fr*.55), es=pow(max(dot(Rf,Lg),0.),48.), an=pow(max(dot(Rf,Lg),0.),5.), tr=pow(max(dot(-V,Lg),0.),6.), ra=smoothstep(.62,.86,rR(vU.xy*vec2(.011,.034)+vI.x*3.))*.5;
  vec3 c=mix(ci,re,pa)+uOr*uLu*(es*(3.6+ra*3.)+an*.22+fr*.42+tr*.12*(1.-nv*.6)+bi*(.16+1.5*pow(max(dot(normalize(Rf+vec3(ru*1.2,0.)),Lg),0.),3.)));
  // el canto: el grueso del vidrio, verde hondo, con el oro que le corre por adentro
  if(ca>.5){ float ve=rR(vec2((vU.x+vU.y)*.0130,vU.z*.012+vI.x*7.)), v2=rR(vec2((vU.x-vU.y)*.0047+.3,vI.x*3.)), me=1.-abs(vU.z)/3.4; vec3 vi=mix(vec3(.10,.27,.21),uOr,smoothstep(.30,.80,ve*.6+v2*.5)); c=vi*uLu*(.14+.62*ve*v2*2.+1.35*pow(max(dot(N,Lg),0.),2.)*v2)*(.62+.38*me)+re*.22; }
  c*=1.-(.30+.45*ca)*smoothstep(.45,.88,vP.z/uD);
  // lejos, el aire de oro se lo come
  float le=1.-smoothstep(.0,.42,vP.z/uD); c=mix(c,uOr*.34*uLu+ci*.5,le*.40*smoothstep(.2,1.6,vI.y)); o=vec4(c,1.); }`;
const V_POLVO = `#version 300 es
precision highp float; ${CAM}
${V_CAM}
uniform vec2 uCe; uniform float uOb; out vec2 vQ; out vec4 vC; out float vZ;
float hh(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
void main(){ int i=gl_VertexID/6, v=gl_VertexID%6; vec2 q=vec2(v==1||v==2||v==4?1.:-1., v==2||v==4||v==5?1.:-1.); float n=float(i), a=hh(n+.3)*6.2832, r=pow(hh(n+.7),.62)*430., te=r/520.*.72+hh(n+1.1)*(.5+2.2*step(.72,hh(n+9.))), g=uG-te; if(g<=0.||g>5.){ gl_Position=vec4(3.); return; }
  vec2 c=uCe+vec2(cos(a)*r*1.16,sin(a)*r*.94); vec3 ve=vec3(vec2(cos(a),sin(a)*.6)*(24.+150.*hh(n+2.)*hh(n+3.)),60.+620.*pow(hh(n+4.),2.2)); ve.y-=40.*hh(n+5.); float ae=.35+.65*hh(n+6.); vec3 p=vuela(c,ve,g*ae), p0=vuela(c,ve,max(0.,(g-uOb))*ae); p.x+=sin(g*(1.+2.*hh(n+7.))+n)*9.*(1.-ae); p0.x+=sin((g-uOb)*(1.+2.*hh(n+7.))+n)*9.*(1.-ae); vec4 A=ver(p), B=ver(p0);
  if(A.w<.09||B.w<.09){ gl_Position=vec4(3.); return; } vec2 sa=A.xy/A.w*uRes*.5, sb=B.xy/B.w*uRes*.5, d=sa-sb; float l=length(d), w=max(.55,(.32+.85*pow(hh(n+8.),3.))*uZ/A.w)*(1.+2.2*max(0.,p.z/uD-.45)); vec2 t=l>.001?d/l:vec2(1.,0.), m=vec2(-t.y,t.x);
  float de=pow(abs(sin(g*(3.+9.*hh(n+10.))+n*1.7)),18.), al=smoothstep(0.,.08,g)*(1.-smoothstep(3.4,5.,g))*w/(w+l*.45); vec2 s=mix(sb,sa,q.x*.5+.5)+t*q.x*w+m*q.y*w; vQ=q; vZ=p.z; vC=vec4(mix(vec3(.55,.72,.68),vec3(1.,.80,.46),hh(n+11.))*(.30+5.6*de)*al,1.); gl_Position=vec4(s/(uRes*.5),A.z/A.w,1.); }`;
const F_POLVO = `#version 300 es
precision highp float; uniform sampler2D uH; ${CAM}
in vec2 vQ; in vec4 vC; in float vZ; uniform float uLu; out vec4 o;
void main(){ vec2 q=alCuadro(gl_FragCoord.xy); if(textureLod(uH,clamp(q/uM,.001,.999),0.).r>.09+vZ/uD*.92) discard; float a=max(0.,1.-dot(vQ,vQ)*.92); o=vec4(vC.rgb*a*uLu,0.); }`;
// la luz que sale por las rajas y por el hueco, en rayos: desde cada punto hacia el golpe, cuánta raja abierta se cruza
const F_RAYOS = `#version 300 es
precision highp float; uniform sampler2D uMs,uFo,uH; out vec4 o;
${GLSL}
${CAM}
uniform vec2 uCe; uniform float uF,uT,uAb; uniform int uN;
void main(){ vec2 q=alCuadro(gl_FragCoord.xy), d=uCe-q; float l=length(d), j=(hs(gl_FragCoord.xy)-.5)*.5, s=0., a=0., N=float(uN), pa=min(l,400.)/N, ca=exp(-3.2/N), w=1.; vec2 u=d/max(l,1e-3); for(int i=0;i<uN;i++){ vec2 e=(q+u*pa*(float(i)+.5+j))/uM; if(e.x>0.&&e.y>0.&&e.x<1.&&e.y<1.){ vec4 m=textureLod(uMs,e,3.), f=textureLod(uFo,e,3.); float ci=clamp(f.a*2.-1.,0.,1.)*w; s+=(m.g*1.3+m.b*.30)*(1.-m.r)*ci; a+=m.r*smoothstep(.34,.95,lz(f.rgb))*ci; } w*=ca; }
  float D=textureLod(uH,clamp(q/uM,.001,.999),0.).r, he=.62+.72*rR(vec2(atan(d.y,d.x)*1.9,l*.0007-uT*.012)); s=(s*.060+a*uAb*.013)*pa*he*(1.-.70*smoothstep(.14,.70,D))*exp(-l*.0016); o=vec4(vec3(1.-exp(-s*uF)),1.); }`;
const F_PEGA = `#version 300 es
precision highp float; uniform sampler2D uA; uniform vec2 uRes; uniform vec3 uOr; out vec4 o; void main(){ float a=texture(uA,gl_FragCoord.xy/uRes).r; o=vec4(uOr*a,0.); }`;
const F_COPIA = `#version 300 es
precision highp float; uniform sampler2D uA; uniform float uK; out vec4 o; void main(){ o=texelFetch(uA,ivec2(gl_FragCoord.xy),0)*uK; }`;

interface Malla { v: WebGLVertexArrayObject; n: number }
interface Taller { P: Pintura; qo: Prog; ra: Prog; tr: Prog; po: Prog; ry: Prog; pe: Prog; co: Prog; m: Map<string, { poli: Malla; rajas: Malla; vuelo: Malla }>; ms: Tela | null; cu: Tela | null; su: Tela | null; ra2: Tela | null; dep: WebGLRenderbuffer | null; hdr: boolean }
let W3: Taller | null = null;
function taller(P: Pintura): Taller {
  if (W3 && W3.P === P) return W3; const gl = P.gl, hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  return (W3 = { P, qo: programa(P, F_POLI, V_POLI), ra: programa(P, F_RAJA, V_RAJA), tr: programa(P, F_TROZO, V_TROZO), po: programa(P, F_POLVO, V_POLVO), ry: programa(P, F_RAYOS), pe: programa(P, F_PEGA), co: programa(P, F_COPIA), m: new Map(), ms: null, cu: null, su: null, ra2: null, dep: null, hdr });
}
/** ¿Ya está todo compilado? (se pide antes de la toma, así nunca frena) */
export const vidrio3Listo = (P: Pintura) => { const K = taller(P); return [K.qo, K.ra, K.tr, K.po, K.ry, K.pe, K.co].every((q) => progListo(P, q)); };
function mallas(K: Taller, x: number, y: number) {
  const k = x + ',' + y, ya = K.m.get(k); if (ya) return ya; const gl = K.P.gl, { T, L } = fractura(x, y), pol: number[] = [], raj: number[] = [], vue: number[] = [];
  const malla = (d: number[], ps: number[]): Malla => { const v = gl.createVertexArray()!, b = gl.createBuffer()!, pa = ps.reduce((a, n) => a + n, 0); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); let o = 0; ps.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, pa * 4, o * 4); o += n; }); gl.bindVertexArray(null); return { v, n: d.length / pa }; };
  T.forEach((t, i) => {
    const z = i * 13.7 + 3, R = Math.hypot(t.c[0] - x, t.c[1] - y) || 1, dx = (t.c[0] - x) / R, dy = (t.c[1] - y) / R, chico = Math.min(1, 26 / Math.sqrt(t.ar + 1)), lejos = t.r / RM;
    // cuándo se suelta: la onda corre desde el golpe; unos pocos de la orilla se quedan colgando y caen después, de a uno
    const tarde = lejos > 0.36 && h(z + 40) < 0.26 ? 0.9 + 3.4 * h(z + 41) : 0, q = lejos * 0.62 + 0.30 * h(z) ** 2 + tarde, id = (1 + (i * 37) % 251) / 255, fu = (1 - lejos * 0.75) * (tarde ? 0.12 : 1);
    const v: V3 = [dx * (40 + 170 * h(z + 1)) * fu + 26 * (h(z + 2) - 0.5), dy * (30 + 90 * h(z + 3)) * fu - 34 * h(z + 4) * fu, (50 + 520 * h(z + 5) ** 1.9) * (0.35 + 0.65 * fu) + 30], e: V3 = [h(z + 6) - 0.5, h(z + 7) - 0.5, (h(z + 8) - 0.5) * 0.45], m = Math.hypot(...e) || 1, w = (0.55 + 1.9 * h(z + 9) + 2.6 * chico * h(z + 10)) * (h(z + 11) < 0.5 ? -1 : 1), gr = 2.4 + Math.min(4.2, Math.sqrt(t.ar) * 0.055);
    const c = t.c, n = t.p.length, fijo = [c[0], c[1], q, t.r, v[0], v[1], v[2], w, e[0] / m, e[1] / m, e[2] / m, id];
    // cuánto mide hacia adentro (para el bisel y las ondas del borde): la distancia de verdad al borde más cercano
    let den = 1e9; for (let a = 0; a < n; a++) { const [ax, ay] = t.p[a], [bx, by] = t.p[(a + 1) % n], ex = bx - ax, ey = by - ay, l2 = ex * ex + ey * ey || 1, u = Math.min(1, Math.max(0, ((c[0] - ax) * ex + (c[1] - ay) * ey) / l2)); den = Math.min(den, Math.hypot(ax + ex * u - c[0], ay + ey * u - c[1])); }
    for (let a = 0; a < n; a++) {
      const A = t.p[a], B = t.p[(a + 1) % n], ex = B[0] - A[0], ey = B[1] - A[1], l = Math.hypot(ex, ey) || 1; let nx = ey / l, ny = -ex / l; if ((A[0] + ex / 2 - c[0]) * nx + (A[1] + ey / 2 - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
      for (const p of [c, A, B]) pol.push(p[0], p[1], q, id, t.r * 0.96, 0);
      for (const s of [1, -1]) for (const [p, b] of [[c, den], [A, 0], [B, 0]] as [V2, number][]) vue.push(p[0] - c[0], p[1] - c[1], s * gr / 2, 0, 0, s, p[0], p[1], b, s > 0 ? 0 : 1, ...fijo);
      for (const [p, s] of [[A, 1], [B, 1], [B, -1], [A, 1], [B, -1], [A, -1]] as [V2, number][]) vue.push(p[0] - c[0], p[1] - c[1], s * gr / 2, nx, ny, 0, p[0], p[1], s * gr, 2, ...fijo);
    }
  });
  for (const e of L) for (const [u, s] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) raj.push(...e.a, ...e.b, u, s, e.r, e.s, e.g, e.l);
  const o = { poli: malla(pol, [2, 4]), rajas: malla(raj, [4, 2, 4]), vuelo: malla(vue, [3, 3, 4, 4, 4, 4]) }; K.m.set(k, o); return o;
}
/** La máscara de ahora, en las coordenadas del cuadro: R lo que ya se soltó, G la raja, B su resplandor, A quién es cada pedazo (para que mire a su lado). */
export function mascara3(P: Pintura, v: Vidrio, U: number): Tela {
  const K = taller(P), gl = P.gl, M = mallas(K, v.x, v.y), w = 1600, hh = Math.round(w * U / 1000); K.ms = tela(P, K.ms, w, hh); gl.bindFramebuffer(gl.FRAMEBUFFER, K.ms.f); gl.viewport(0, 0, w, hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND);
  gl.useProgram(K.qo.p); gl.uniform2f(uni(P, K.qo, 'uM'), 1000, U); gl.uniform1f(uni(P, K.qo, 'uG'), v.rompe); gl.uniform1f(uni(P, K.qo, 'uRa'), v.raja); gl.bindVertexArray(M.poli.v); gl.drawArrays(gl.TRIANGLES, 0, M.poli.n);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(K.ra.p); gl.uniform2f(uni(P, K.ra, 'uM'), 1000, U); gl.uniform1f(uni(P, K.ra, 'uRa'), v.raja); gl.bindVertexArray(M.rajas.v); for (const [c, a] of [[0, 0.86], [1, 11]]) { gl.uniform1f(uni(P, K.ra, 'uCa'), c); gl.uniform1f(uni(P, K.ra, 'uAn'), a); gl.drawArrays(gl.TRIANGLES, 0, M.rajas.n); }
  gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.bindTexture(gl.TEXTURE_2D, K.ms.t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return K.ms;
}
export interface Ve { cx: number; cy: number; Z: number; rot: number; w: number; h: number; t: number; U: number; amb: V3; tactil: boolean }
/** Sobre el cuadro ya pintado: los rayos, los pedazos que vuelan y las astillas. `pin`, `hon` y `fon` son la pintura, su hondura y lo de atrás. */
export function volar3(P: Pintura, destino: Tela, v: Vidrio, e: Ve, pin: WebGLTexture, hon: WebGLTexture, fon: WebGLTexture, ru: WebGLTexture) {
  const K = taller(P), gl = P.gl, M = mallas(K, v.x, v.y), c = v.c ?? [1, 0.76, 0.38], D = 1000, w = e.w, hh = e.h;
  const cam = (q: Prog, u: (n: string) => WebGLUniformLocation | null) => { void q; gl.uniform2f(u('uC'), e.cx, e.cy); gl.uniform2f(u('uRes'), w, hh); gl.uniform2f(u('uM'), 1000, e.U); gl.uniform1f(u('uZ'), e.Z); gl.uniform1f(u('uRot'), e.rot); gl.uniform1f(u('uD'), D); gl.uniform2f(u('uCe'), v.x, v.y); gl.uniform3f(u('uOr'), c[0], c[1], c[2]); };
  const tex = (q: Prog, L: [string, WebGLTexture][]) => L.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(uni(P, q, n), i); });
  if (v.raja > 1 && K.ms) {
    // (los rayos van a media tela: son suaves y así cuestan un cuarto)
    const q = K.ry, u = (n: string) => uni(P, q, n), w2 = Math.ceil(w / 2), h2 = Math.ceil(hh / 2); K.ra2 = tela(P, K.ra2, w2, h2); gl.bindFramebuffer(gl.FRAMEBUFFER, K.ra2.f); gl.viewport(0, 0, w2, h2); gl.disable(gl.BLEND); gl.useProgram(q.p); gl.bindVertexArray(P.vacio); tex(q, [['uMs', K.ms.t], ['uFo', fon], ['uH', hon], ['uRu', ru]]); cam(q, u); gl.uniform2f(u('uRes'), w2, h2); gl.uniform1f(u('uZ'), e.Z / 2);
    gl.uniform1f(u('uF'), v.luz); gl.uniform1f(u('uT'), e.t); gl.uniform1f(u('uAb'), Math.min(1, Math.max(0, v.rompe * 0.8))); gl.uniform1i(u('uN'), e.tactil ? 26 : 44); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, destino.f); gl.viewport(0, 0, w, hh); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.useProgram(K.pe.p); tex(K.pe, [['uA', K.ra2.t]]); gl.uniform2f(uni(P, K.pe, 'uRes'), w, hh); gl.uniform3f(uni(P, K.pe, 'uOr'), c[0], c[1], c[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
  }
  if (v.rompe < 0) return; const N = K.hdr ? (e.tactil ? 5 : 10) : 1, ob = 0.017, fa = (e.t * 61.8) % 1;
  if (v.rompe < 9.5) {
    // cada instante del obturador se pinta entero (con su hondura) y se junta en una tela de punto flotante
    const nueva = (q: Tela | null, pro: boolean): Tela => { if (q && q.w === w && q.h === hh) return q; const n = tela(P, q, w, hh); gl.bindTexture(gl.TEXTURE_2D, n.t); if (K.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, hh, 0, gl.RGBA, gl.HALF_FLOAT, null); if (pro) { if (K.dep) gl.deleteRenderbuffer(K.dep); K.dep = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, K.dep); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, hh); gl.bindFramebuffer(gl.FRAMEBUFFER, n.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, K.dep); } return n; };
    K.cu = nueva(K.cu, true); K.su = nueva(K.su, false); gl.bindFramebuffer(gl.FRAMEBUFFER, K.su.f); gl.viewport(0, 0, w, hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let i = 0; i < N; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, K.cu.f); gl.viewport(0, 0, w, hh); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); const q = K.tr, u = (n: string) => uni(P, q, n); gl.useProgram(q.p); tex(q, [['uP', pin], ['uH', hon], ['uRu', ru], ['uTe', destino.t]]); cam(q, u);
      const a = i * 2.39996, r = N > 1 ? Math.sqrt((i + 0.5) / N) : 0; gl.uniform1f(u('uTo'), N * 0.62); gl.uniform2f(u('uLe'), Math.cos(a) * r, Math.sin(a) * r); gl.uniform2f(u('uJi'), N > 1 ? ((i * 0.618) % 1) - 0.5 : 0, N > 1 ? ((i * 0.755) % 1) - 0.5 : 0); gl.uniform1f(u('uG'), v.rompe - ob * (N > 1 ? (i + fa) / N : 0)); gl.uniform3f(u('uAm'), e.amb[0], e.amb[1], e.amb[2]); gl.uniform1f(u('uLu'), v.luz);
      gl.bindVertexArray(M.vuelo.v); gl.drawArrays(gl.TRIANGLES, 0, M.vuelo.n); gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, K.su.f); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(K.co.p); tex(K.co, [['uA', K.cu.t]]); gl.uniform1f(uni(P, K.co, 'uK'), 1 / N); gl.bindVertexArray(P.vacio); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, destino.f); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(K.co.p); tex(K.co, [['uA', K.su.t]]); gl.uniform1f(uni(P, K.co, 'uK'), 1); gl.bindVertexArray(P.vacio); gl.drawArrays(gl.TRIANGLES, 0, 3);
    { const q = K.po, u = (n: string) => uni(P, q, n); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(q.p); tex(q, [['uH', hon]]); cam(q, u); gl.uniform1f(u('uTo'), 0); gl.uniform2f(u('uLe'), 0, 0); gl.uniform2f(u('uJi'), 0, 0); gl.uniform1f(u('uG'), v.rompe); gl.uniform1f(u('uOb'), ob); gl.uniform1f(u('uLu'), v.luz); gl.drawArrays(gl.TRIANGLES, 0, 6 * (e.tactil ? 1100 : 2600)); }
    gl.disable(gl.BLEND);
  }
  gl.bindVertexArray(null);
}
