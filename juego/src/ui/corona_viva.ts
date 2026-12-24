// La Corona de Aun-Saar (24 dic 2026, el cierre del acto 7 y los cuatro finales: "rueda hasta tus pies, todavía está tibia"). Es su aro partido: una banda de oro batido con dos
// zarcillos de espinas que la abrazan, siete púas (las dos más largas a los lados de la rotura) y siete brasas engastadas. Está en volumen y la tarjeta la mira desde donde haga
// falta, así puede rodar de canto, tambalearse, echarse en el piso con su sombra, ir puesta en la cabeza (una mitad por delante y la otra por detrás) o encenderse detrás como el aro
// del dios: ahí las púas se abren como rayos. Va encima de un cuadro vivo (ui/cuadro_vivo.ts, `k.corona`). Medidas en milímetros: el aro mide 100 de radio, el eje es la y (hacia donde
// apuntan las púas cerradas) y la rotura cae en -x. En el mundo, x es la derecha, y arriba y z hacia el que mira.
import { programa, type Pintura, type Prog, type Tela, GLSL } from './pintura_gl';

type V3 = [number, number, number];
export interface Corona {
  /** El centro del aro en el cuadro y cuánto mide un milímetro en unidades del cuadro (de lado a lado, 200). */ x: number; y: number; e: number;
  /** Hacia dónde apunta su eje (y arriba, z hacia el que mira) y cuánto giró sobre él. */ n: V3; gi: number;
  /** Las púas: 0 cerradas, de corona; 1 abiertas, de rayos. */ abre?: number; /** Cuánto arde por las grietas y las siete brasas. */ calor?: number; /** Cuántas de las siete ya prendieron (0 a 7). */ prende?: number; /** Las llamas del aro. */ fuego?: number; /** La escarcha. */ hielo?: number;
  a?: number; /** Desde qué alto se la mira, en grados, y a cuántos milímetros. */ alto?: number; lejos?: number; /** A cuántos milímetros bajo su centro está el piso (con esto le echa sombra). */ piso?: number; sombra?: number;
  /** Solo la mitad de adelante (1) o la de atrás (-1). */ parte?: number; /** Va por detrás de quien está en el cuadro (lo que tenga más cerca que `k.hondo`). */ atras?: boolean; /** A qué hondura se mueve con la cámara. */ b?: number;
  /** La luz que manda (de dónde y de qué color), la de atrás y la del aire. */ de?: V3; luz?: V3; deAtras?: V3; atrasLuz?: V3; aire?: V3; /** De qué color es lo que arde. */ brasa?: V3;
}
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes,uPo; uniform float uSc,uA,uTi,uEl,uDi,uAb,uCa,uPr,uEc,uFu,uPi,uSo,uPa; uniform mat3 uMo; uniform vec3 uKd,uKc,uRd,uRc,uAi,uBr; out vec4 o;
${GLSL}
const float R=100., T=6.2831853;
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float h1(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
vec3 fue(float t){ t=max(t,0.); return vec3(1.42*pow(t,1.15),.74*pow(t,2.05),.27*pow(t,3.7)); }
// cuánto mide cada púa: las dos de la rotura son las más largas, y una está quebrada
float largo(float i){ float a=abs(i); return i==-2.?31.:(a>2.5?84.:a>1.5?62.:a>.5?51.:58.); }
struct Pie { float a,id,al; vec2 g; };
float banda(vec2 g,float a,out float hb){ float u=a/T, n1=rR(vec2(u*3.,.21)), n2=rR(vec2(u*8.+.3,.63)); hb=9.2+4.6*(n1-.5)+2.6*(n2-.5); vec2 q=abs(g-vec2((n2-.5)*1.4,0.))-vec2(1.5,hb); float d=length(max(q,0.))+min(max(q.x,q.y),0.)-2.1;
  // las placas batidas, montadas una sobre otra
  float s=fract(u*26.+.12*sin(g.y*.24+u*40.)); d-=1.25*(s*s)*smoothstep(0.,.10,1.-s); return d; }
float zarza(vec2 g,float a,float hb){ float f=a*7.+.5*sin(a*3.), n=rR(vec2(a/T*5.,.87)); vec2 e=vec2(cos(f)*6.2,sin(f)*(hb+2.6)); return min(length(g-e),length(g+e))*.80-(1.35+1.5*n); }
float puas(vec3 p,float a,float r,float id,float al){ float th=mix(.13+.05*sin(id*2.),1.44,uAb), L=largo(id); vec3 q=vec3(r*cos(al)-R,p.y,r*sin(al)), b=vec3(mix(.5,1.,uAb),mix(2.,0.,uAb),0.), d0=normalize(vec3(sin(th),cos(th),(h1(id+9.)-.5)*.30)); vec3 w=q-b; float h=clamp(dot(w,d0)/L,0.,1.); vec2 pe=vec2(d0.y,-d0.x);
  vec3 k=w-d0*h*L; k.xy+=pe*h*(1.-h)*L*(id<0.?.20:.15); k.z-=h*(1.-h)*L*(h1(id+19.)-.5)*.46; float ra=id==-2.?mix(7.4,4.6,h)+1.4*rR(vec2(q.z*.05,h*.7)):mix(7.6,.22,pow(h,.80)); float ti=h*1.1*(h1(id+29.)-.5), cz=cos(ti), sz=sin(ti), x=dot(k.xy,pe); vec2 f=vec2(cz*x-sz*k.z,sz*x+cz*k.z); return (abs(f.x)*.60+abs(f.y)*.82+max(0.,abs(dot(k.xy,d0.xy))-.2)*.8-ra*.80)*.90; }
// la brasa, con su engaste
vec2 gema(vec3 p,float r,float al){ vec3 q=vec3(r*cos(al)-R-4.2,p.y,r*sin(al)); float y=length(q.yz*vec2(.74,1.)); return vec2((length(q*vec3(1.05,.74,1.))-4.7)*.9,length(vec2(y-5.0,q.x+.4))-1.35); }
float espinas(vec3 p,float a,float r){ float s=T/22., i=floor(a/s), al=a-(i+.5)*s, h=h1(i+3.); vec3 q=vec3(r*cos(al)-R,p.y,r*sin(al)), d=normalize(vec3(.95,(h-.5)*2.6,(h1(i+13.)-.5)*1.3)), b=vec3(2.4,(h-.5)*11.,0.); float L=8.+8.*h1(i+23.); vec3 w=q-b; float k=clamp(dot(w,d)/L,0.,1.); return (length(w-d*k*L)-mix(2.1,.2,k))*.9; }
float mp(vec3 p,out vec4 m){ float r=length(p.xz), a=atan(p.z,p.x), s=T/7., id=clamp(floor(a/s+.5),-3.,3.), al=a-id*s, hb; vec2 g=vec2(r-R,p.y); float d=banda(g,a,hb), z=zarza(g,a,hb), pu=puas(p,a,r,id,al), e=espinas(p,a,r), ge; vec2 gg=gema(p,r,al); ge=gg.x;
  float bo=(3.14159-abs(a))*R-(6.+13.*rR(vec2(p.y*.040+sign(a)*.3,(r-R)*.03+.4))+5.*rR(vec2(p.y*.17,.7))+sign(a)*p.y*.22); d=max(d,-bo); z=max(z,-bo-3.); m=vec4(id,al,ge,bo); float o2=sm(min(d,z),pu,3.4); o2=min(o2,max(e,-bo)); o2=sm(o2,gg.y,1.2); return min(o2,ge); }
float mq(vec3 w){ vec4 m; float d=mp(w*uMo,m); if(uPa!=0.) d=max(d,-w.z*uPa); return d; }
vec3 aire(vec3 r){ float u=r.y*.5+.5; vec3 c=mix(uAi*.95*vec3(1.,.82,.60),uAi*1.7,smoothstep(.25,.80,u)); c*=mix(1.,.16,exp(-pow((r.y-.08)/.22,2.))); float k=max(dot(r,normalize(uKd)),0.), l=max(dot(r,normalize(uRd)),0.); c+=uKc*(pow(k,5.)*.85+pow(k,30.)*2.2+pow(k,120.)*4.); c+=uRc*(pow(l,5.)*.9+pow(l,34.)*2.8); return c; }
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), v=(px-uPo)/uSc; v.y=-v.y; float B=mix(150.,196.,uAb), le=length(v); bool cu=le<B*1.12; if(!cu&&uFu<=0.&&uPi<=0.) discard;
  float ce=cos(uEl), se=sin(uEl); vec3 di=vec3(0.,-se,-ce), up=vec3(0.,ce,-se), ro=-di*uDi, rd=normalize(di*uDi+vec3(v.x,0.,0.)+up*v.y); vec4 m; vec4 r=vec4(0.);
  float t=uDi-B, md=1e4, tm=t, d; bool hay=false; if(cu) for(int i=0;i<72;i++){ d=mq(ro+rd*t); if(d<md){ md=d; tm=t; } if(d<.10){ hay=true; break; } t+=d*.86; if(t>uDi+B) break; }
  float ah=hay?1.:cu?clamp(1.-md*uSc*.9,0.,1.):0.; if(!hay) t=tm; vec3 kl=normalize(uKd);
  // el piso: su sombra, lo que toca y lo tibio que deja
  if(uPi>0.&&ah<.99&&rd.y<-.002){ float tf=(-uPi-ro.y)/rd.y; vec3 f=ro+rd*tf; float di2=length(f.xz); if(di2<460.&&tf>0.){ float sh=1., st=2.+3.*hs(px); for(int i=0;i<13;i++){ float q=mq(f+kl*st+vec3(0.,.6,0.)); sh=min(sh,7.*q/st); st+=clamp(q,3.,60.); if(st>430.||sh<.02) break; } sh=clamp(sh,0.,1.); float a1=max(mq(f+vec3(0.,2.5,0.)),0.), oc=exp(-a1/8.)*.62+exp(-a1/34.)*.22, bo=1.-smoothstep(250.,430.,di2); float al=(1.-(1.-(1.-sh)*.62)*(1.-oc))*uSo*bo; r=vec4(uBr*uCa*(exp(-a1/15.)*.30+exp(-a1/60.)*.10)*bo,al); } }
  if(ah>.004){ vec3 w=ro+rd*t; vec2 e=vec2(.35,-.35); vec3 n=normalize(e.xyy*mq(w+e.xyy)+e.yyx*mq(w+e.yyx)+e.yxy*mq(w+e.yxy)+e.xxx*mq(w+e.xxx)); vec3 p=w*uMo; float dd=mp(p,m); float rr=length(p.xz), a=atan(p.z,p.x), u=a/T;
    vec2 uv=vec2(u*9.,p.y*.017+(rr-R)*.013); if(abs(p.y)>17.||rr>R+15.) uv=vec2(m.x*.37+m.y*3.,length(vec2(p.y,rr-R))*.011);
    float gr=fb(uv*vec2(2.,1.)), gf=rR(uv*5.+.3), gl=rR(vec2(uv.x*.8,uv.y*8.)), ca=rR(uv*vec2(1.7,2.6)+.17), ro2=rR(uv*2.3+.61); vec3 nw=normalize(n+vec3(gf-.5,gl-.5,ro2-.5)*.40+vec3(gr-.5,.5-gr,ca-.5)*.30);
    float ao=clamp(.30+.70*mq(w+n*6.)/6.,0.,1.)*clamp(.45+.55*mq(w+n*16.)/16.,0.,1.), sh=1., st=2.; for(int i=0;i<9;i++){ float q=mq(w+n*.8+kl*st); sh=min(sh,8.*q/st); st+=clamp(q,1.6,30.); if(sh<.02||st>170.) break; } sh=clamp(sh,0.,1.);
    vec3 F=mix(vec3(.66,.41,.115),vec3(1.,.78,.36),smoothstep(.15,.75,gr*.65+gf*.35)), ref=reflect(rd,nw); float fr=pow(1.-max(0.,-dot(rd,n)),4.), mu=smoothstep(.66,.90,ro2)*.62; // (la mugre de mil inviernos)
    float mira=max(0.,-dot(rd,n)), cr=texture(uRu,uv*vec2(.55,.80)+.13).a*.62+texture(uRu,uv*vec2(1.3,1.9)+.41).a*.38, ab2=mix(.90,.815,clamp(uCa,0.,1.)), gri=smoothstep(ab2,ab2+.115,cr)*smoothstep(.10,.42,mira), gan=smoothstep(.70,.86,cr); if(rr>R+15.||abs(p.y)>17.) gri*=.7; gri=max(gri,smoothstep(5.5,.2,m.w)*(.30+.85*gf));
    vec3 al=F*(.075+.10*gf); al=mix(al,vec3(.028,.020,.014),mu); vec3 c=al*(uKc*max(dot(nw,kl),0.)*sh*2.3+uAi*1.5*ao+uRc*max(dot(nw,normalize(uRd)),0.)*1.4); vec3 en=aire(ref); en=mix(aire(n),en,.72); c+=mix(F,vec3(1.,.93,.80),fr*.7)*en*mix(1.,.20,mu)*mix(.35,1.,sh*.6+.4)*ao*1.15; c*=mix(1.,.55,gan); c*=1.-.94*smoothstep(0.,.35,gri);
    // la escarcha: se le sube a lo que mira arriba y a los cantos
    float hi=0.; if(uEc>0.){ float ma=rR(uv*3.1+.2)*.50+rR(uv*vec2(9.,7.))*.50; hi=smoothstep(.90,.52,ma+(1.-uEc)*1.10-.40*n.y-.22*fr+.30*(1.-ao)); vec3 ice=mix(vec3(.40,.47,.55),vec3(.96,.99,1.),smoothstep(.25,.75,rR(uv*13.)*.6+.4*gl)); c=mix(c,ice*(uKc*max(dot(nw,kl),0.)*sh*.9+uAi*2.2*ao+uRc*.5*max(dot(nw,normalize(uRd)),0.))+vec3(.75,.88,1.)*pow(max(dot(ref,kl),0.),22.)*lz(uKc)*.8,hi*.88); }
    // lo que arde: las siete brasas (cada una prende a su turno) y las grietas
    float tu=clamp(uPr-(abs(m.x)<.5?0.:abs(m.x)*2.-(m.x>0.?1.:0.)),0.,1.), la=.80+.20*sin(uTi*(2.3+abs(m.x)*.4)+m.x*1.7); if(m.z<dd+.35){ vec3 q=vec3(rr*cos(m.y)-R-4.6,p.y,rr*sin(m.y)); float nu=max(0.,-dot(rd,n)); float cb=texture(uRu,q.yz*.030+m.x*.31).a*.6+texture(uRu,q.yz*.074+m.x*.17).a*.4; vec3 g0=vec3(.034,.022,.022)*(.5+gf)+.10*en; float ar=uCa*tu; c=g0+(fue((smoothstep(.52,.95,cb)*1.05+.34*pow(nu,3.))*la)*mix(vec3(1.),uBr*1.3,.45))*min(1.4,ar*1.5); c+=.8*pow(max(dot(ref,kl),0.),40.)*uKc*(1.-hi); if(uEc>0.) c=mix(c,vec3(.30,.44,.60)*(.4+.8*nu),uEc*.75*(1.-min(1.,uCa*tu))); }
    else { float on=smoothstep(.2,1.,tu)*uCa*(1.-hi), pul=.72+.28*rR(vec2(u*5.-uTi*.12,p.y*.012+uTi*.07)); vec3 lv=fue(gri*on*pul*1.20); c+=mix(lv,uBr*lz(lv)*1.9,.30)*1.15; c+=uBr*on*.36*exp(-max(m.z,0.)/5.)*ao; c+=uBr*on*.10*smoothstep(.2,1.,fr); }
    float ho=smoothstep(R+20.,R+80.,rr)+smoothstep(18.,70.,abs(p.y)); c+=uBr*uCa*uFu*.35*ho*fr; r=vec4(c,1.)*ah+r*(1.-ah); }
  // las llamas: nacen del aro, se estiran hacia arriba y ondean
  if(uFu>0.){ vec3 ej=uMo[1]; float de=dot(rd,ej); if(abs(de)>.10){ float tp=-dot(ro,ej)/de; vec3 q=(ro+rd*tp)*uMo, ar=vec3(0.,1.,0.)*uMo; vec2 pp=q.xz, au=normalize(ar.xz+1e-4)*min(1.,length(ar.xz)*1.4); vec2 la2=vec2(-au.y,au.x); float ac=0., ji=hs(px+fract(uTi)*31.); for(int i=0;i<13;i++){ float s=(float(i)+ji)/13., H=96.*(.30+1.25*rR(vec2(dot(pp,la2)*.0052+.2,uTi*.13))); vec2 b=pp-au*s*H; b+=la2*(rR(vec2(dot(pp,au)*.0058-uTi*.58,dot(pp,la2)*.0090+s*.12))-.5)*(14.+40.*s); float rb=length(b), an=atan(b.y,b.x), qd=abs(rb-R), vi=smoothstep(.02,.13,(3.14159-abs(an))-.05), he=rR(vec2(an/T*11.,dot(b,au)*.0040-uTi*.95))*.62+rR(vec2(an/T*27.+.3,dot(b,au)*.0095-uTi*1.7))*.38; float f=smoothstep(12.,2.,qd)*smoothstep(-.10,.30,he*1.15-s*.82-.16)*(1.-s*.72)*vi; ac=max(ac,f); } vec3 f=fue(clamp(ac*1.06,0.,1.1)); f=mix(f,uBr*lz(f)*1.7,.25); float ca=ac; float ta=r.a*.62; r.rgb+=f*uFu*(1.-ta); r.a=max(r.a,min(.45,ca*.4)*uFu); } }
  o=r*uA;
}`;
let q: Prog | null = null, dueno: Pintura | null = null;
export const progCorona = (P: Pintura): Prog => { if (!q || dueno !== P) { q = programa(P, FRAG); dueno = P; } return q; };
const uno = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Lleva la y a `n` por el camino más corto y antes gira `gi` sobre su eje (por columnas). */
export function giroCorona(n0: V3, gi: number): Float32Array {
  const n = uno(n0), c = n[1], v: V3 = [n[2], 0, -n[0]], k = 1 / Math.max(1e-4, 1 + c), R = (w: V3): V3 => { const d = (v[0] * w[0] + v[2] * w[2]) * k; return [w[0] * c + (v[1] * w[2] - v[2] * w[1]) + v[0] * d, w[1] * c + (v[2] * w[0] - v[0] * w[2]), w[2] * c + (v[0] * w[1] - v[1] * w[0]) + v[2] * d]; }, s = Math.sin(gi), o = Math.cos(gi);
  return new Float32Array([...R([o, 0, -s]), ...R([0, 1, 0]), ...R([s, 0, o])]);
}
/** La pinta sobre `destino` con el centro en el punto `p` de la pantalla y `s` puntos por milímetro. */
export function pintarCorona(P: Pintura, destino: Tela, c: Corona, p: [number, number], s: number, t: number, ru: WebGLTexture) {
  const gl = P.gl, Q = progCorona(P), u = (n: string) => { if (!Q.u.has(n)) Q.u.set(n, gl.getUniformLocation(Q.p, n)); return Q.u.get(n)!; }, ab = c.abre ?? 0, r = Math.ceil((c.piso ? 470 : (c.fuego ?? 0) > 0 ? 270 : 156 + 66 * ab) * s), x0 = Math.max(0, Math.floor(p[0] - r)), y0 = Math.max(0, Math.floor(p[1] - r)), x1 = Math.min(destino.w, Math.ceil(p[0] + r)), y1 = Math.min(destino.h, Math.ceil(p[1] + r)); if (x1 <= x0 || y1 <= y0 || (c.a ?? 1) <= 0.003) return;
  gl.bindFramebuffer(gl.FRAMEBUFFER, destino.f); gl.viewport(0, 0, destino.w, destino.h); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, destino.h - y1, x1 - x0, y1 - y0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(Q.p); gl.bindVertexArray(P.vacio);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ru); gl.uniform1i(u('uRu'), 0); const v3 = (n: string, v: V3) => gl.uniform3f(u(n), v[0], v[1], v[2]), f1 = (n: string, v: number) => gl.uniform1f(u(n), v);
  gl.uniform2f(u('uRes'), destino.w, destino.h); gl.uniform2f(u('uPo'), p[0], p[1]); f1('uSc', s); f1('uA', c.a ?? 1); f1('uTi', t); f1('uEl', (c.alto ?? 0) * Math.PI / 180); f1('uDi', c.lejos ?? 900); f1('uAb', ab); f1('uCa', c.calor ?? 0); f1('uPr', c.prende ?? 7); f1('uEc', c.hielo ?? 0); f1('uFu', c.fuego ?? 0); f1('uPi', c.piso ?? 0); f1('uSo', c.sombra ?? 1); f1('uPa', c.parte ?? 0);
  gl.uniformMatrix3fv(u('uMo'), false, giroCorona(c.n, c.gi)); v3('uKd', c.de ?? [-0.5, 0.8, 0.5]); v3('uKc', c.luz ?? [1, 0.9, 0.74]); v3('uRd', c.deAtras ?? [0.8, 0.35, -0.6]); v3('uRc', c.atrasLuz ?? [0.25, 0.32, 0.45]); v3('uAi', c.aire ?? [0.16, 0.15, 0.15]); v3('uBr', c.brasa ?? [1, 0.36, 0.10]);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
}
