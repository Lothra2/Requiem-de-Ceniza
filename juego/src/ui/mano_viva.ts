// La mano que sostiene la Brasa y se cierra (24 dic 2026, la elección del acto 5: "cierras la mano y aprietas hasta que la Brasa deja de latir"). No está pintada: es una mano
// de verdad, hecha de huesos redondos (palma, cuatro dedos de tres falanges, pulgar y antebrazo), que la tarjeta mira desde adelante y un poco arriba. La alumbra la Brasa que
// tiene adentro, así la luz se le escapa entre los dedos mientras se cierran, y el carbón pintado queda entre la palma y los dedos. Cada clase lleva lo suyo: guante de cuero,
// piel, vendas o guantelete. Se pinta encima del cuadro vivo (ui/cuadro_vivo.ts, `k.mano`). Medidas en milímetros: x hacia el costado, y hacia arriba de la palma, z hacia los dedos.
import { programa, type Pintura, type Prog, type Tela, type Rect, GLSL } from './pintura_gl';

export type Tela3 = 'cuero' | 'piel' | 'vendas' | 'placa' | 'oro';
export interface Mano {
  /** Dónde queda la Brasa en el cuadro, cuánto mide un milímetro en unidades del cuadro y cuánto gira. */ x: number; y: number; e: number; gira?: number;
  /** Cuánto se cerró cada dedo (índice, medio, anular, meñique) y el pulgar, de 0 a 1. */ dedos: [number, number, number, number]; pulgar: number;
  /** La luz de la Brasa (0 apagada) y cuánto carbón queda. */ luz: number; carbon: number; piel?: Tela3; a?: number; espejo?: boolean; /** Desde qué alto se la mira, en grados. */ alto?: number; /** De qué color es la luz de adentro y la que le da de arriba. */ color?: [number, number, number]; arriba?: [number, number, number]; /** De dónde viene la de arriba. */ desde?: [number, number, number]; /** Cuántos milímetros le falta para llegar a la Brasa (sube desde abajo). */ baja?: number;
}
const FRAG = `#version 300 es
precision highp float;
uniform vec4 uF[16],uT[4],uC0,uC1,uC2,uC3; uniform vec2 uRes,uPo,uAt; uniform float uSc,uGi,uLu,uCa,uA,uTi,uEs,uEl,uBa; uniform int uMt; uniform vec3 uCl,uKc,uKd; uniform sampler2D uSu; out vec4 o;
${GLSL}
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float cd(vec3 p,vec3 a,vec3 b,float ra,float rb){ vec3 q=p-a,c=b-a; float h=clamp(dot(q,c)/dot(c,c),0.,1.); return length(q-c*h)-mix(ra,rb,h)+1.15*sin(h*3.1416); }
float cp(vec3 p,vec3 a,vec3 b,float ra,float rb){ vec3 q=p-a,c=b-a; float h=clamp(dot(q,c)/dot(c,c),0.,1.); return length(q-c*h)-mix(ra,rb,h); }
const vec3 LP0=vec3(0.,36.,13.); vec3 LP;
float palma(vec3 p){ float d=cp(p,vec3(-15.,-3.,-52.),uF[0].xyz,14.5,uF[0].w+2.); d=sm(d,cp(p,vec3(-5.,-3.,-55.),uF[4].xyz,14.5,uF[4].w+2.),9.); d=sm(d,cp(p,vec3(6.,-3.,-55.),uF[8].xyz,14.5,uF[8].w+2.),9.); d=sm(d,cp(p,vec3(16.,-3.,-52.),uF[12].xyz,14.,uF[12].w+2.),9.);
  d=sm(d,cp(p,vec3(-18.,-1.,-46.),uT[0].xyz,18.,14.5),12.); d=sm(d,cp(p,vec3(23.,0.,-44.),vec3(34.,2.,20.),15.5,12.),10.); d=sm(d,cp(p,vec3(0.,-6.,-60.),vec3(-34.,-66.,-190.),24.,33.),16.);
  float pu=cp(p,vec3(-7.,-20.,-90.),vec3(-15.,-34.,-122.),32.,37.); return min(d,pu); }
float dedo(vec3 p,int i){ vec4 a=uF[i*4],b=uF[i*4+1],c=uF[i*4+2],e=uF[i*4+3]; float d=cd(p,a.xyz,b.xyz,a.w,b.w); d=sm(d,cd(p,b.xyz,c.xyz,b.w,c.w),2.2); d=sm(d,cd(p,c.xyz,e.xyz,c.w,e.w),2.2); return d; }
float pulg(vec3 p){ float d=cp(p,uT[0].xyz,uT[1].xyz,uT[0].w,uT[1].w); d=sm(d,cd(p,uT[1].xyz,uT[2].xyz,uT[1].w,uT[2].w),2.6); return sm(d,cd(p,uT[2].xyz,uT[3].xyz,uT[2].w,uT[3].w),2.4); }
float mp(vec3 p){ float d=palma(p), r=d; for(int i=0;i<4;i++) r=min(r,sm(d,dedo(p,i),7.)); return min(r,sm(d,pulg(p),9.)); }
// en qué hueso está el punto: cuál dedo, a qué altura y de qué lado
vec3 hueso(vec3 p){ float m=1e4; vec3 r=vec3(-1.,0.,0.); for(int i=0;i<5;i++) for(int j=0;j<3;j++){ vec4 a=i<4?uF[i*4+j]:uT[j], b=i<4?uF[i*4+j+1]:uT[j+1]; vec3 q=p-a.xyz,c=b.xyz-a.xyz; float h=clamp(dot(q,c)/dot(c,c),0.,1.); vec3 w=q-c*h; float d=length(w)-mix(a.w,b.w,h); if(d<m){ m=d; vec3 nn=normalize(cross(vec3(1.,0.,0.),c)); r=vec3(float(i),float(j)+h,atan(w.x,dot(w,nn))); } } float pa=palma(p); if(pa<m-1.) r.x=-1.; return r; }
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), v=(px-uPo)/uSc; v.y=-v.y; float cg=cos(uGi), sg=sin(uGi); v=vec2(cg*v.x-sg*v.y,sg*v.x+cg*v.y); v.x*=uEs; if(length((v+vec2(0.,uBa))*vec2(1.,.8)-vec2(-10.,-26.))>158.&&max(abs(v.x),abs(v.y))>60.){ discard; }
  float ce=cos(uEl), se=sin(uEl); vec3 di=vec3(0.,-se,-ce), up=vec3(0.,ce,-se); LP=LP0+up*uBa; vec3 ro=LP-di*620., rd=normalize(di*620.+vec3(v.x,0.,0.)+up*v.y);
  // el carbón: de frente, abombado
  float tc=1e5, ca=0.; vec4 cc=vec4(0.); if(uCa>.01){ vec2 r=(v+vec2(0.,(1.-uCa)*20.))/(44.*uCa); if(max(abs(r.x),abs(r.y))<.98){ vec2 q=vec2(r.x*uEs*.5+.5,.5-r.y*.5/(uC0.w/uC0.z)); if(q.y>0.&&q.y<1.){ vec4 k=texture(uSu,(uC0.xy+q*uC0.zw)/uAt); float f0=.42+.95*uLu; vec3 g=texture(uSu,(uC1.xy+q*uC1.zw)/uAt).rgb*(f0+.26*sin(uTi*3.))+texture(uSu,(uC2.xy+q*uC2.zw)/uAt).rgb*(f0+.26*sin(uTi*3.7+2.))+texture(uSu,(uC3.xy+q*uC3.zw)/uAt).rgb*(f0+.26*sin(uTi*4.4+4.)); cc=vec4(k.rgb*.9+g*min(1.,uLu*2.),k.a); if(k.a>.4) tc=620.-22.*uCa*sqrt(max(0.,1.-dot(r,r)*1.2)); } } }
  float t=430., md=1e4, tm=t, d=0.; bool hay=false; if(length((v+vec2(0.,uBa))*vec2(1.,.8)-vec2(-10.,-26.))<158.) for(int i=0;i<56;i++){ d=mp(ro+rd*t); if(d<md){ md=d; tm=t; } if(d<.12){ hay=true; break; } t+=d*.92; if(t>880.) break; }
  float ah=hay?1.:clamp(1.-md*uSc*.9,0.,1.); if(!hay) t=tm;
  vec4 r=vec4(0.); if(ah>.004){ vec3 p=ro+rd*t; vec2 e=vec2(.45,-.45); vec3 n=normalize(e.xyy*mp(p+e.xyy)+e.yyx*mp(p+e.yyx)+e.yxy*mp(p+e.yxy)+e.xxx*mp(p+e.xxx)), H=hueso(p); bool pal=H.x<-.5; vec2 uv=pal?p.xz*.012:vec2(H.y*.30+H.x*.37,H.z*.16);
    float gr=fb(uv*vec2(1.,3.)), gf=rR(uv*7.+.3), ju=pal?1.:min(abs(H.y-1.),abs(H.y-2.)), brillo=.35, duro=14., pasa=0.; vec3 b;
    float bul=(gr-.5)*.55+(gf-.5)*.35; 
    bool des=(uMt==2||uMt==0)&&!pal&&(H.x<3.5?H.y>1.28:H.y>2.12); float bo=pal||uMt==1||uMt>=3?0.:smoothstep(.055,.0,abs(H.y-(H.x<3.5?1.28:2.12)));
    if(uMt==0&&!des){ b=mix(vec3(.130,.086,.058),vec3(.270,.182,.120),gr)*(.75+.5*gf); float ar=pal?rR(p.xz*vec2(.010,.034)):rR(vec2(H.y*1.7+H.x,H.z*.10)); b*=mix(1.,.50,smoothstep(.60,.74,ar)*(pal?.7:smoothstep(.34,.05,ju)+.25)); if(!pal){ float co=smoothstep(.10,.03,abs(abs(H.z)-1.62)); b*=1.-.55*co; b+=vec3(.10,.07,.045)*co*step(.5,fract(H.y*7.)); } brillo=.55; duro=18.; }
    else if(uMt==1||des){ b=mix(vec3(.30,.165,.105),vec3(.46,.29,.20),gr)*(.82+.36*gf); if(!pal){ float ar=sin((ju)*70.)*.5+.5; b*=1.-.34*smoothstep(.16,.02,ju)*ar; float un=smoothstep(2.62,2.70,H.y)*smoothstep(.95,.70,abs(H.z)); b=mix(b,vec3(.44,.33,.26),un*.7); brillo=mix(.28,.6,un); } b*=mix(1.,.55,smoothstep(.62,.80,rR(uv*2.3+.6))*.8); pasa=1.; }
    else if(uMt==2){ float s=pal?dot(p.xz,vec2(.045,.105)):H.y*2.6+H.z*.16+H.x*.4, f=fract(s); b=mix(vec3(.25,.205,.150),vec3(.42,.355,.265),gr)*(.70+.6*gf); b*=mix(.34,1.,smoothstep(0.,.16,f))*mix(1.,.80,smoothstep(.55,1.,f)); b*=mix(1.,.45,smoothstep(.62,.78,rR(uv*1.7+.2))); brillo=.12; }
    else if(uMt==4){ float od=rR(uv*2.3+.13), ca=rR(vec2(uv.x*1.9+.2,uv.y*1.4)), cr=smoothstep(.030,.0,abs(ca-.50))*(.4+.6*od), gr2=rR(vec2(uv.x*.9,uv.y*9.)); b=mix(vec3(.20,.140,.052),vec3(.70,.535,.255),gr*gr*1.25)*(.50+.70*gf+.55*(gr2-.5)); b*=1.-.85*cr; b*=mix(.80,1.,smoothstep(.36,.62,rR(uv*vec2(3.1,1.7)+.71))); b*=mix(.55,1.,pal?1.:smoothstep(.0,.16,ju)); n=normalize(n+vec3(gr2-.5,ca-.5,gf-.5)*.55); brillo=2.1*(1.-cr); duro=20.; }
    else { float s=pal?p.z*.050+.3:H.y*2.0+.5, f=fract(s), ca=smoothstep(.0,.055,f)*smoothstep(1.,.93,f), re=pal?0.:smoothstep(.16,.07,length(vec2((f-.86)*1.3,(abs(H.z)-.62)*.55))), od=rR(uv*2.1+.13), ra=rR(vec2(uv.x*1.3,uv.y*11.)); b=mix(vec3(.135,.138,.148),vec3(.30,.302,.31),gr)*(.70+.45*gf+.28*(ra-.5)); b=mix(b,vec3(.17,.085,.040),smoothstep(.56,.80,od)*.62); b*=mix(.16,1.,ca)*(1.+.55*smoothstep(.055,.10,f)*smoothstep(.20,.12,f)); b=mix(b,vec3(.34,.30,.24),re*.8);
      n=normalize(n+(pal?vec3(0.,0.,1.):normalize(uF[1].xyz-uF[0].xyz))*(smoothstep(.12,0.,f)*.9-smoothstep(.90,1.,f)*.5)); brillo=1.25*(1.-smoothstep(.56,.80,od)*.7); duro=26.; }
    b*=1.-.78*bo;
    n=normalize(n+vec3(rR(uv*5.)-.5,rR(uv*5.+.31)-.5,rR(uv*5.+.67)-.5)*(uMt>=3?.22:.42));
    vec3 l=LP-p; float D=length(l); l/=D; float at=1./(1.+(D*D)/(46.*46.)), nl=max(dot(n,l),0.), sh=1., st=2.4; for(int i=0;i<9;i++){ if(st>D-20.) break; float q=mp(p+n*1.2+l*st); sh=min(sh,7.*q/st); st+=max(q,1.6); if(sh<.02) break; } sh=clamp(sh,0.,1.);
    float fin=pasa*smoothstep(-7.,4.,mp(p+l*9.))*at; vec3 R=reflect(rd,n), lu=uCl*uLu*9.5;
    float ao=clamp(.35+.65*mp(p+n*7.)/7.,0.,1.); vec3 kl=normalize(uKd*vec3(uEs,1.,1.)); float fr=pow(1.-max(0.,-dot(rd,n)),3.);
    float ra=smoothstep(.05,.95,1.-max(0.,-dot(rd,n)))*smoothstep(-.55,.35,dot(n,l)); vec3 c=b*lu*at*(nl*sh+.05*ao)+uCl*vec3(1.,.75,.67)*uLu*at*ra*(uMt==3?.55:.34)*mix(.35,1.,sh)+lu*at*sh*pow(max(dot(R,l),0.),duro)*brillo*.22+vec3(1.,.13,.035)*fin*uLu*1.15;
    c+=b*(uKc*max(dot(n,kl),0.)*1.15+uKc*.22)*ao+uKc*1.1*pow(max(dot(R,kl),0.),duro)*brillo*.26*ao+uKc*.40*fr*ao*.70;
    // lo que la luz le hace al aire en las rendijas
    float le=smoothstep(-205.,-70.,p.z); c*=mix(.10,1.,le); r=vec4(c,1.)*ah*mix(smoothstep(-215.,-185.,p.z),1.,le); }
  if(cc.a>.004){ if(tc<t||ah<.02) r=vec4(cc.rgb,cc.a)+r*(1.-cc.a); else r=r+vec4(cc.rgb,cc.a)*(1.-r.a); }
  o=r*uA;
}`;
let q: Prog | null = null, dueno: Pintura | null = null;
export const progMano = (P: Pintura): Prog => { if (!q || dueno !== P) { q = programa(P, FRAG); dueno = P; } return q; };
const R = Math.PI / 180, mz = (a: number, b: number, k: number) => a + (b - a) * k;
/** Los huesos de la mano según cuánto se cerró cada dedo. */
export function huesos(d: [number, number, number, number], pu: number): [Float32Array, Float32Array] {
  const F = new Float32Array(64), T = new Float32Array(16), X = [-33, -11, 11.5, 31.5], Z = [48, 53, 49, 39], L = [[41, 25, 20], [46, 29, 21], [42, 27, 21], [33, 20, 18]], G = [[10.4, 9.8, 8.9, 7.2], [10.8, 10.2, 9.2, 7.5], [10.2, 9.7, 8.8, 7.1], [9.2, 8.5, 7.8, 6.3]], S = [-0.13, -0.03, 0.06, 0.17];
  for (let i = 0; i < 4; i++) { const c = d[i], g = [10 + 63 * c, 24 + 71 * c, 16 + 46 * c]; let a = 0, x = X[i], y = 2, z = Z[i]; const ab = S[i] * (1 - c * 0.85); F.set([x, y, z, G[i][0]], i * 16); for (let j = 0; j < 3; j++) { a += g[j] * R; const l = L[i][j]; x += Math.sin(ab) * l * Math.abs(Math.cos(a)); y += Math.sin(a) * l; z += Math.cos(a) * l * Math.cos(ab); F.set([x, y, z, G[i][j + 1]], i * 16 + (j + 1) * 4); } }
  const A = [[-44, 7, -6], [-63, 21, 20], [-70, 38, 44], [-68, 52, 62]], B = [[-44, 9, -4], [-49, 29, 35], [-29, 45, 82], [-1, 50, 89]], r = [14, 11.6, 10.6, 8.2], arco = Math.sin(pu * Math.PI);
  for (let j = 0; j < 4; j++) T.set([mz(A[j][0], B[j][0], pu) - 6 * arco * (j / 3), mz(A[j][1], B[j][1], pu) + 8 * arco * (j / 3), mz(A[j][2], B[j][2], pu) + 14 * arco * (j / 3), r[j]], j * 4); return [F, T];
}
/** La pinta sobre `destino`, con la Brasa en el punto `p` de la pantalla y `s` puntos por milímetro. */
export function pintarMano(P: Pintura, destino: Tela, m: Mano, p: [number, number], s: number, t: number, at: WebGLTexture, aw: number, ah: number, ru: WebGLTexture, rect: (id: string) => Rect | undefined) {
  const gl = P.gl, Q = progMano(P), u = (n: string) => { if (!Q.u.has(n)) Q.u.set(n, gl.getUniformLocation(Q.p, n)); return Q.u.get(n)!; }, [F, T] = huesos(m.dedos, m.pulgar), r = Math.ceil(205 * s), x0 = Math.max(0, Math.floor(p[0] - r)), y0 = Math.max(0, Math.floor(p[1] - r)), x1 = Math.min(destino.w, Math.ceil(p[0] + r)), y1 = Math.min(destino.h, Math.ceil(p[1] + r + (m.baja ?? 0) * s)); if (x1 <= x0 || y1 <= y0) return;
  gl.bindFramebuffer(gl.FRAMEBUFFER, destino.f); gl.viewport(0, 0, destino.w, destino.h); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, destino.h - y1, x1 - x0, y1 - y0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(Q.p); gl.bindVertexArray(P.vacio);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ru); gl.uniform1i(u('uRu'), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, at); gl.uniform1i(u('uSu'), 1); gl.uniform2f(u('uAt'), aw, ah);
  gl.uniform4fv(u('uF'), F); gl.uniform4fv(u('uT'), T); gl.uniform2f(u('uRes'), destino.w, destino.h); gl.uniform2f(u('uPo'), p[0], p[1]); gl.uniform1f(u('uSc'), s); gl.uniform1f(u('uGi'), m.gira ?? 0); gl.uniform1f(u('uLu'), m.luz); gl.uniform1f(u('uA'), m.a ?? 1); gl.uniform1f(u('uTi'), t); gl.uniform1f(u('uEs'), m.espejo ? -1 : 1); gl.uniform1f(u('uEl'), (m.alto ?? 30) * R); gl.uniform1f(u('uBa'), m.baja ?? 0); gl.uniform1i(u('uMt'), ['cuero', 'piel', 'vendas', 'placa', 'oro'].indexOf(m.piel ?? 'cuero')); gl.uniform3f(u('uCl'), ...(m.color ?? [1, 0.40, 0.12] as [number, number, number])); gl.uniform3f(u('uKd'), ...(m.desde ?? [-0.55, 0.72, 0.42] as [number, number, number])); gl.uniform3f(u('uKc'), ...(m.arriba ?? [0.30, 0.38, 0.52] as [number, number, number]));
  const c0 = rect('carbon0'); gl.uniform1f(u('uCa'), c0 ? m.carbon : 0); for (let i = 0; i < 4; i++) { const c = rect('carbon' + i) ?? [0, 0, 1, 1]; gl.uniform4f(u('uC' + i), c[0], c[1], c[2], c[3]); }
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
}
