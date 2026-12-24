// La vida y el maná como líquido de verdad (23 dic 2026, Rick: "que la vida y maná también tengan más vida en el HUD, más dinámico"). Una esfera de vidrio pintada
// con la tarjeta: el líquido se mece cuando el héroe arranca, frena o dobla, salpica con el golpe, deja su película en el vidrio cuando baja (y escurre), hace
// remolino con el trago y con el poder que se lanza, late con poca vida y se ensucia de veneno, escarcha o brasas. Adentro corren las hebras encendidas del concepto.
// Sin tarjeta van los cuadros de siempre (forja_orbe.ts). `__orbeViejo` vuelve a ellos, `__orbeGL = true` lo fuerza (pruebas en la nube).
import { infoGPU } from '../render/luz_gpu';
import { ruido, programa, progListo, uni, GLSL, type Pintura, type Prog } from './pintura_gl';

const G = window as any;
export const conOrbeGL = () => !G.__orbeViejo && !falla && (typeof G.__orbeGL === 'boolean' ? G.__orbeGL : infoGPU.ok);

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uC; uniform float uR,uAlto,uT,uK,uPel,uPk,uTi,uVe,uOla,uGi,uRem,uGol,uLat,uSeco,uIn; uniform vec3 uE; uniform int uM; out vec4 o;
${GLSL}
mat2 gira(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
void main(){
  vec2 p=(vec2(gl_FragCoord.x,uAlto-gl_FragCoord.y)-uC)/uR; p.y=-p.y; float r=length(p), aa=1.2/uR; if(r>1.+aa*2.){ o=vec4(0.); return; }
  float z=sqrt(max(0.,1.-r*r)); vec2 q=p*(1.-.12*z)*(1.-.025*uLat);
  vec3 HON=uM==0?vec3(.085,.002,.008):vec3(.006,.016,.085), MED=uM==0?vec3(.46,.012,.020):vec3(.030,.12,.56), VIV=uM==0?vec3(1.02,.105,.055):vec3(.14,.52,1.12), ALM=uM==0?vec3(1.10,.44,.22):vec3(.66,.92,1.15);
  // la superficie: se inclina con el envión, se riza con el golpe, y el remolino la hunde en el medio
  float Y=mix(-1.02,.89,uK), me=sqrt(max(.02,1.-min(Y*Y,.98))), ex=clamp(p.x/me,-1.,1.), cv=sqrt(1.-ex*ex)*me*.17, hu=-uRem*.24*exp(-p.x*p.x*9.)*min(1.,uK*2.5);
  float riz=.0075*sin(p.x*8.+uT*1.9)+.0055*sin(p.x*15.-uT*2.7), o1=uTi*p.x+uVe*.05*(1.-2.*ex*ex)+uOla*(.50*sin(p.x*5.3+uT*7.1)+.32*sin(p.x*9.7-uT*9.3)+.18*sin(p.x*17.+uT*13.))+riz, o2=uTi*p.x*.92+uVe*.05*(1.-2.*ex*ex)+uOla*(.44*sin(p.x*4.6+uT*7.1+1.1)+.28*sin(p.x*8.9-uT*9.3+.7))-riz;
  float yF=Y+o1+hu-cv, yB=Y+o2+hu*.45+cv, dF=(p.y-yF)*uR, dB=(p.y-yB)*uR, lleno=smoothstep(.0,.03,uK);
  vec3 c;
  // ---- el vidrio vacío: aire oscuro, el humo de lo que se fue y la película que escurre
  { float h=fb(q*.22+vec2(uT*.010,-uT*.020)); c=mix(vec3(.020,.018,.022),vec3(.070,.064,.076),smoothstep(-.9,1.,p.y+.5*p.x*-1.)*.7)+HON*.7*h; float yP=mix(-1.02,.89,uPk);
    if(uPel>.01&&p.y<yP){ float wx=q.x+(rR(q*.30+4.1)-.5)*.16, c1=rR(vec2(wx*.92+.13,.31)), c2=rR(vec2(wx*2.7+.41,.63)), lar=.10+1.25*c1*c1+.55*pow(c2,3.), cae=smoothstep(.42,.80,c1*.55+c2*.45), yT=yP-.10*rR(vec2(wx*1.7,.9)), dl=(yT-p.y)/lar, al=smoothstep(-.02,.05,yT-p.y)*(1.-smoothstep(.55,1.,dl)); c=mix(c,MED*(.34+.60*cae),uPel*al*(.30+.62*cae)); float gota=exp(-(((dl-.93)/.07)*((dl-.93)/.07)))*smoothstep(.62,.86,c1); c+=(MED*.8+VIV*.25)*gota*uPel; } }
  // ---- la cara de arriba, vista de canto: refleja y se riza en anillos
  if(uK>.004&&p.y<yB+aa*2.){ float yc=(p.y-(yF+yB)*.5)/max(cv,.004), d2=length(vec2(ex*1.0,yc)); float an=.5+.5*sin(d2*(8.+uRem*16.)-uT*(1.5+uRem*16.)+rR(q*.3+uT*.02)*4.); vec3 s=mix(MED*.58,VIV*.62,an*(.13+.9*uOla*4.+uRem*.55))+ALM*.12*smoothstep(.4,1.,-ex*.6+yc*.5); s*=1.-.75*uRem*exp(-d2*d2*7.); c=mix(c,s,smoothstep(aa*uR,-aa*uR,dB)*lleno); c+=VIV*exp(-pow(dB/1.1,2.))*.35*lleno; }
  // ---- el cuerpo del líquido
  if(p.y<yF+aa*2.){ float hond=clamp((yF-p.y)/1.6,0.,1.), rr=length(q); vec2 w=gira(uGi*(.55+.65*exp(-rr*1.6)))*q; vec2 dw=(vec2(rR(w*.23+uT*.012),rR(w.yx*.23+7.3-uT*.012))-.5);
    vec2 u=w+dw*(.55+.35*uRem); float a=atan(u.y,u.x), ru=length(u);
    // la hebra en S que gira, sus chispazos y las vetas finas
    float s=sin(a-ru*3.1+1.1)*ru, S1=exp(-s*s*(60.-34.*uLat))*smoothstep(.98,.30,ru)*(.35+.65*smoothstep(.0,.22,ru)), n1=1.-abs(2.*fb(u*.62+vec2(.11,uT*.010))-1.), v1=pow(n1,9.), n2=1.-abs(2.*fb(u*1.25+vec2(uT*.016,.43))-1.), v2=pow(n2,12.);
    float en=(S1*(.40+1.25*n1*n1)+v1*.42+v2*.30)*(.72+.55*uLat+.9*uRem+.6*uGol)*(1.-.55*uSeco), nub=fb(u*.34-vec2(0.,uT*.02));
    vec3 b=mix(HON,MED,(.26+.62*z)*(.55+.75*nub)*(1.-.42*hond)); b+=MED*.40*uLat+MED*.7*uGol; b=mix(b,VIV,clamp(en*.95,0.,1.)); b+=ALM*pow(clamp(en,0.,1.45),3.2)*(uM==0?.36:.46);
    // chispas que suben y burbujas
    for(int i=0;i<2;i++){ float N=i==0?5.5:9.; vec2 g=(q+dw*.10)*N+vec2(float(i)*3.7,-uT*(.35+.5*float(i)+uRem*1.8)), id=floor(g), f=fract(g)-.5; float h=hs(id+float(i)*31.); vec2 of=(vec2(hs(id+7.1),hs(id+3.3))-.5)*.7; float d=length(f-of)/N*uR, k=step(h,.30+.35*uRem+.3*uGol)*(.5+.5*sin(uT*(2.+h*5.)+h*40.)); b+=ALM*k*exp(-d*d/(i==0?2.2:1.1))*.95*(1.-.7*uSeco); }
    // lo que se le mete a la sangre: el veneno en nubes, la brasa que hierve
    if(uE.x>.01){ float vn=smoothstep(.36,.72,fb(u*.42+vec2(uT*.03,-uT*.02))); b=mix(b,mix(vec3(.05,.13,.015),vec3(.32,.72,.10),vn*vn)*(.6+.8*z),uE.x*(.45+.5*vn)); }
    if(uE.z>.01){ float fu=fb(vec2(q.x*.7,q.y*.5-uT*.16)); b+=vec3(1.,.40,.08)*uE.z*smoothstep(.42,.86,fu)*smoothstep(.55,0.,hond)*1.1; }
    b*=mix(.50,1.12,smoothstep(1.02,.35,rr)); b+=VIV*exp(-pow(dF/2.6,2.))*.30;
    c=mix(c,b,smoothstep(aa*uR,-aa*uR,dF)*lleno); c+=ALM*exp(-pow(dF/1.05,2.))*(.55+.8*uOla*4.)*lleno*(.5+.5*z); }
  // la onda del golpe
  if(uGol>.01){ float rg=.10+(1.-uGol)*1.35, bj=step(p.y,yF); c+=VIV*exp(-(((r-rg)/.16)*((r-rg)/.16)))*uGol*uGol*(.18+.62*bj); }
  // la escarcha que entra por el canto
  if(uE.y>.01){ float cr=1.-abs(2.*fb(p*1.1+3.)-1.), es=smoothstep(.98-.40*uE.y,1.04,r+(cr-.5)*.46); c=mix(c,vec3(.50,.70,.90)*(.40+.75*cr*cr),es*.72*uE.y); c=mix(c,c.bgr*vec3(.8,.95,1.25),uE.y*.22); }
  // ---- el vidrio: el canto grueso, la luz de la ventana arriba a la izquierda, la media luna de abajo y las rayas del uso
  c*=mix(1.,.30,smoothstep(.72,1.,r)); { float an=atan(p.y,p.x), ri=exp(-(((r-.955)/.022)*((r-.955)/.022))); c+=ri*(vec3(.36,.38,.44)*smoothstep(.2,1.,cos(an-2.25))+ (uM==0?vec3(.44,.10,.05):vec3(.08,.22,.50))*smoothstep(.1,1.,cos(an+.85)))*uIn; float mc=exp(-(((r-.84)/.075)*((r-.84)/.075)))*smoothstep(.35,1.,cos(an+1.0)); c+=VIV*mc*.42*(.35+.65*uK)*uIn;
    vec2 v=gira(.62)*(p-vec2(-.36,.50)); float vt=smoothstep(1.,.35,length(v/vec2(.36,.175)))*(.62+.55*rR(p*vec2(1.4,.5)+.2)); c+=vec3(.80,.83,.90)*vt*.46*uIn; vec2 v2=p-vec2(-.60,.16); c+=vec3(.7,.75,.85)*exp(-dot(v2*vec2(1.,.55),v2*vec2(1.,.55))/.0042)*.20*uIn; vec2 v3=p-vec2(.47,-.52); c+=vec3(1.)*exp(-dot(v3,v3)/.0040)*.13*uIn; }
  c=c/(1.+max(vec3(0.),c-.85)*.5); float al=smoothstep(1.+aa,1.-aa,r); o=vec4(clamp(c,0.,1.)*al,al);
}`;

let P: Pintura | null = null, q: Prog | null = null, ru: WebGLTexture | null = null, falla = false, abierto = false, nacio = 0;
function abrir() {
  abierto = true; nacio = performance.now();
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 4;
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }); if (!gl) { falla = true; return; }
    P = { gl, cv, perdido: false, vacio: gl.createVertexArray()! }; cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (P) P.perdido = true; }); cv.addEventListener('webglcontextrestored', () => { P = null; q = null; ru = null; abierto = false; });
    gl.getExtension('KHR_parallel_shader_compile'); q = programa(P, FRAG); ru = ruido(P);
  } catch { falla = true; }
}
/** ¿Listo para pintar? La primera vez lo arma (la tarjeta compila en paralelo: mientras, los cuadros de siempre). */
export function orbeListo(): boolean {
  if (!conOrbeGL()) return false; if (!abierto) { abrir(); return false; } if (!P || !q || P.perdido) return false;
  if (!progListo(P, q)) { if (q.mal || performance.now() - nacio > 12000) falla = true; return false; } return true;
}

// ------------------------------------------------------------------ cómo se mueve
export interface Liquido { k: number; kv: number; pk: number; pel: number; ti: number; tv: number; ve: number; vv: number; ola: number; gi: number; rem: number; gol: number; ant: number; vxa: number; seco: number; ven: number; frio: number; fue: number; t: number }
export const liquidoNuevo = (k = 1): Liquido => ({ k, kv: 0, pk: k, pel: 0, ti: 0, tv: 0, ve: 0, vv: 0, ola: 0, gi: 0, rem: 0, gol: 0, ant: k, vxa: 0, seco: 0, ven: 0, frio: 0, fue: 0, t: -1 });
export interface Empuje { /** cuánto hay (0 a 1) */ k: number; /** hacia dónde va el héroe en la pantalla (casillas por segundo) */ vx: number; vy: number; /** en marcha */ anda: boolean; /** un trago o un poder lanzado en este cuadro */ remolino?: number; ven?: number; frio?: number; fue?: number; seco?: number }
/** Un paso del líquido: un péndulo con el envión del héroe, los golpes que lo rizan y la película que deja al bajar. */
export function moverLiquido(L: Liquido, e: Empuje, t: number) {
  const dt = L.t < 0 || t < L.t ? 0 : Math.min(0.05, t - L.t); L.t = t; const k = Math.min(1, Math.max(0, e.k)), d = k - L.ant; L.ant = k;
  if (d < -0.012) { const f = Math.min(1, -d * 5); L.gol = Math.max(L.gol, 0.35 + f * 0.65); L.ola = Math.min(0.17, L.ola + 0.035 + f * 0.10); L.tv += (L.tv >= 0 ? 1 : -1) * (0.7 + f * 2.2); L.vv -= 0.8 + f * 2; if (L.pel < 0.35 || L.pk < L.k) L.pk = Math.max(L.k, L.pk * (L.pel > 0.35 ? 1 : 0)); L.pel = 1; }
  if (d > 0.02) { L.rem = Math.min(1, L.rem + d * 2.4); L.ola = Math.min(0.12, L.ola + d * 0.25); }
  if (e.remolino) { L.rem = Math.min(1, Math.max(L.rem, e.remolino)); L.ola = Math.min(0.14, L.ola + e.remolino * 0.03); }
  if (dt <= 0) { L.k = k; return; }
  // el nivel llega con peso: pasa un pelo de largo y vuelve
  L.kv += ((k - L.k) * 95 - L.kv * 15) * dt; L.k = Math.min(1, Math.max(0, L.k + L.kv * dt));
  // el envión: arrancar, frenar y doblar lo inclinan
  const ax = (e.vx - L.vxa) / Math.max(dt, 0.008); L.vxa += (e.vx - L.vxa) * Math.min(1, dt * 14); L.tv += (-L.ti * 52 - L.tv * 1.7 - Math.max(-60, Math.min(60, ax)) * 0.115) * dt; L.ti = Math.max(-0.42, Math.min(0.42, L.ti + L.tv * dt));
  if (e.anda) { L.vv += Math.sin(t * 11.5) * 6 * dt; L.ola = Math.max(L.ola, 0.012); }
  L.vv += (-L.ve * 90 - L.vv * 2.4) * dt; L.ve = Math.max(-1.4, Math.min(1.4, L.ve + L.vv * dt));
  L.ola *= Math.exp(-dt * 1.35); L.gol = Math.max(0, L.gol - dt * 2.3); L.rem = Math.max(0, L.rem - dt * 0.75); L.gi += dt * (0.32 + L.rem * 6.5); L.pel = Math.max(0, L.pel - dt * 0.30); if (L.pel > 0) L.pk = Math.max(L.k, L.pk - dt * 0.055);
  const va = (a: number, b: number, v: number) => a + (b - a) * Math.min(1, dt * v); L.ven = va(L.ven, e.ven ?? 0, 3); L.frio = va(L.frio, e.frio ?? 0, 2.4); L.fue = va(L.fue, e.fue ?? 0, 4); L.seco = va(L.seco, e.seco ?? 0, 4);
}

/** Pinta los orbes pedidos (radio en puntos del aparato) en el lienzo de la tarjeta, uno al lado del otro. Devuelve el lienzo y dónde quedó cada centro. */
export function pintarOrbes(R: number, lista: { m: 0 | 1; L: Liquido; lat: number }[], t: number): { cv: HTMLCanvasElement; lado: number } | null {
  if (!orbeListo()) return null; const gl = P!.gl, lado = Math.ceil(R * 2 + 4), w = lado * lista.length;
  if (P!.cv.width !== w || P!.cv.height !== lado) { P!.cv.width = w; P!.cv.height = lado; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.useProgram(q!.p); gl.bindVertexArray(P!.vacio); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ru!); const u = (n: string) => uni(P!, q!, n); gl.uniform1i(u('uRu'), 0); gl.enable(gl.SCISSOR_TEST);
  lista.forEach(({ m, L, lat }, i) => {
    gl.viewport(i * lado, 0, lado, lado); gl.scissor(i * lado, 0, lado, lado); gl.uniform2f(u('uC'), i * lado + lado / 2, lado / 2); gl.uniform1f(u('uR'), R); gl.uniform1f(u('uAlto'), lado); gl.uniform1f(u('uT'), (t % 600) + m * 37); gl.uniform1i(u('uM'), m);
    gl.uniform1f(u('uK'), L.k); gl.uniform1f(u('uPel'), L.pel); gl.uniform1f(u('uPk'), L.pk); gl.uniform1f(u('uTi'), L.ti); gl.uniform1f(u('uVe'), L.ve); gl.uniform1f(u('uOla'), L.ola); gl.uniform1f(u('uGi'), L.gi); gl.uniform1f(u('uRem'), L.rem); gl.uniform1f(u('uGol'), L.gol); gl.uniform1f(u('uLat'), lat); gl.uniform1f(u('uSeco'), L.seco); gl.uniform1f(u('uIn'), 1); gl.uniform3f(u('uE'), L.ven, L.frio, L.fue);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  gl.disable(gl.SCISSOR_TEST); return { cv: P!.cv, lado };
}
