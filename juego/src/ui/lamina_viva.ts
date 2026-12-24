// El prólogo vivo (23 dic 2026, Rick: "acomoda intro, menu, background para que le haga honor a tu revisión e historia AAA"). Los cinco óleos de la intro en alta
// (hornear/laminas_vivas.py) pintados con la tarjeta y contados en movimiento, cada uno con lo que dice su texto:
//  1. la grieta se abre en la cara de Aun-Saar de arriba abajo y la brasa sale de ella y cae al valle;
//  2. el martillazo, y los cinco sellos prenden uno por uno;
//  3. las siete voces: a medida que cantan la grieta se calma, hasta que una se cansa y vuelve a arder;
//  4. Vesperio canta con el manto al viento, las hojas vuelan, el cielo se raja y baja la segunda brasa;
//  5. la astilla baja por el haz de luz hasta el que duerme, se le mete en el pecho y empieza a latir.
// La cámara tiene hondura (la guía de cada lámina trae lo cerca que está cada cosa). Sin tarjeta, o si algo falla, van las láminas de pixel de siempre
// (intro_laminas.ts). `__laminasQuietas` vuelve a ellas.
import { ctx, W, H, RES, E } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { hayPintura, abrirPintura, cerrarPintura, programa, progListo, textura, ruido, tela, pasar, abrirSueltos, suelto, cuadro, soltarTodo, GLSL, type Pintura, type Prog, type Tela, type Sueltos, type Rect } from './pintura_gl';

const G = window as any, RAIZ = './mov/extra/portada/prologo/';
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uP,uG,uQ; uniform vec4 uLu[2]; uniform vec3 uLc; uniform vec2 uRes,uC,uCam,uL[8],uCo,uCd,uDir; uniform float uZ,uT,uPro,uFl,uLod,uL0,uCk,uCs,uAn; uniform int uN,uNs,uNl; uniform vec4 uS[9]; uniform vec3 uGo;
out vec4 o;
${GLSL}
const vec2 M=vec2(1000.,562.5);
vec3 pt(vec2 q,float l){ return textureLod(uP,clamp(q/M,.001,.999),l).rgb; }
float seg(vec2 p, vec2 a, vec2 b, out float t){ vec2 d=b-a; t=clamp(dot(p-a,d)/max(dot(d,d),1e-3),0.,1.); return length(p-a-d*t); }
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), p=uC+(px-uRes*.5)/uZ, q=p; vec4 g=vec4(0.);
  for(int i=0;i<3;i++){ g=textureLod(uG,clamp(q/M,.002,.998),0.); q=p-uCam*(g.b-.35); }
  // la tela al viento y el pecho que respira
  if(uN==5){ float re=sin(uT*1.35)*.5+.5; q.y+=g.g*(1.6*re-.8)*1.5; }
  else q+=g.g*vec2(sin(uT*3.1+q.y*.045+q.x*.02)*2.6+sin(uT*5.3+q.y*.09)*1.1, sin(uT*2.4+q.x*.055)*1.9);
  // las nubes y el humo corren en dos fases
  float a=fract(uT/7.), wb=abs(2.*a-1.); vec2 di=uDir; if(uN==1||uN==4){ vec2 d=q-(uN==1?vec2(560.,150.):vec2(640.,120.)); di=normalize(d+vec2(.01))*vec2(1.,.6)*uAn; } vec2 v=di*g.r+(vec2(rR(q*.0035+uT*.012),rR(q.yx*.0035-uT*.012))-.5)*g.r*uAn*.55;
  vec3 c=mix(pt(q-v*(a-.5),uLod),pt(q-v*(fract(a+.5)-.5),uLod),wb);
  // (la lámina 1 tiene su versión cerrada: la cara entera en las nubes. La grieta la abre por su camino)
  float L=uL0, ab=1.; if(uNl>1){ float dm=1e5, tm=0., ac=0., tot=0.; for(int i=1;i<8;i++){ if(i>=uNl) break; tot+=distance(uL[i-1],uL[i]); } for(int i=1;i<8;i++){ if(i>=uNl) break; float t, d=seg(q,uL[i-1],uL[i],t), le=distance(uL[i-1],uL[i]); if(d<dm){ dm=d; tm=(ac+t*le)/tot; } ac+=le; }
    float ce=exp(-dm*dm/(150.*150.)), fr=smoothstep(uPro+.015,uPro-.05,tm+(rR(q*.02)-.5)*.05+(uN==1?dm*.00035:0.)), pu=exp(-(((tm-uPro)/.05)*((tm-uPro)/.05))); if(uN==1||uN==4){ ab=mix(1.,fr,smoothstep(.005,.10,ce)); c=mix(mix(textureLod(uQ,(q-v*(a-.5))/M,0.).rgb,textureLod(uQ,(q-v*(fract(a+.5)-.5))/M,0.).rgb,wb),c,ab); fr=1.; } L=mix(L,fr*uGo.x+pu*uGo.y,clamp(ce*1.5,0.,1.)); }
  float l=lz(c), ca=smoothstep(.05,.24,c.r-c.b*(uN==4?.92:1.05))*smoothstep(.07,.22,c.r);
  // cuánto arde: las fuentes sueltas y la grieta, que se abre por su camino
  float sw=0., sl=0.; for(int i=0;i<9;i++){ if(i>=uNs) break; float w=exp(-dot(q-uS[i].xy,q-uS[i].xy)/(uS[i].z*uS[i].z)); sw+=w; sl+=w*uS[i].w; } L=mix(L,sl/max(sw,1e-4),clamp(sw*1.6,0.,1.));
  float fl=.74+.34*fb(vec2(q.x*.012,q.y*.010+uT*.28))+.22*rR(vec2(q.x*.035+uT*.09,q.y*.03+uT*.55));
  vec3 fr=vec3(.26,.285,.34)*pow(l,1.12)*(uN==4?.8:.62), vi=c*fl*max(L,0.)+vec3(.42,.20,.05)*smoothstep(.45,.95,l)*max(0.,L-1.);
  c=mix(c,mix(fr,vi,clamp(L*1.6,0.,1.)),ca);
  // el resplandor que se derrama de lo que arde
  { vec3 b=pt(q,4.6)*.6+pt(q,6.)*.7; float w=max(0.,b.r-b.b*(uN==4?.95:1.08))*ab; c+=vec3(1.,uN==4?.20:.42,uN==4?.16:.11)*w*L*.62*uGo.z; }
  // la luz que echan sobre lo que tienen cerca: la brasa que cae, el martillazo, el pecho
  { float w=0.; for(int i=0;i<2;i++){ vec2 r=(q-uLu[i].xy)*vec2(1.,1.15)/max(uLu[i].z,1.); w+=uLu[i].w*exp(-dot(r,r)); } w*=1.-.62*smoothstep(.30,.85,lz(c)); c*=max(vec3(0.),1.+uLc*w); }
  // el haz con sus hebras
  if(g.a>.01&&uN==5){ float he=textureLod(uRu,vec2((q.x-q.y*.42)*.0085,q.y*.0012-uT*.012),0.).r; c+=vec3(.40,.50,.66)*g.a*(smoothstep(.30,.85,he)*.17+.02)*smoothstep(330.,40.,q.y); }
  // la brasa que cae
  if(uCk>.003){ vec2 r=q-uCo; float al=dot(r,uCd), la=dot(r,vec2(-uCd.y,uCd.x)), hd=length(r), z=uCs, u=clamp(al/(250.*z),0.,1.), an=mix(2.2,11.,pow(u,.8))*z, nn=fb(vec2(al*.011-uT*1.9,la*.06/(.35+u)+uT*.3)); vec3 T=uN==4?vec3(1.,.55,.50):vec3(1.);
    float co=step(0.,al)*exp(-la*la/(an*an))*pow(1.-u,1.7)*(.30+1.35*nn); c+=(lumbre(co*1.1)+vec3(1.,.55,.20)*exp(-hd/(14.*z))*.7+vec3(1.,.36,.10)*exp(-hd/(64.*z))*.30+vec3(1.,.93,.74)*exp(-hd*hd/(9.*z*z))*1.6)*uCk*T; }
  c*=1.+uFl*vec3(1.7,.95,.55); c+=vec3(.95,.42,.13)*uFl*.10;
  vec2 v2=px/uRes-.5; c*=1.-smoothstep(.30,.86,length(v2*vec2(1.12,1.)))*.62; c+=(hs(px+fract(uT)*61.)-.5)*.016; c=clamp(c,0.,1.3); c=c/(1.+max(vec3(0.),c-.82)*.55); o=vec4(c,1.);
}`;
const COPIA = `#version 300 es
precision highp float; uniform sampler2D uP; uniform vec2 uRes; out vec4 o; void main(){ o=vec4(texture(uP,gl_FragCoord.xy/uRes).rgb,1.); }`;

type V2 = [number, number];
/** La cámara de cada lámina: [x, y, acercamiento] al empezar y al terminar (sobre 1000 x 562), cuánta hondura y hacia dónde corre lo que corre. */
interface Plano { de: [number, number, number]; a: [number, number, number]; hondo: V2; dir: V2; an: number }
const PLANO: Plano[] = [
  { de: [500, 175, 1.16], a: [560, 330, 1.07], hondo: [16, -22], dir: [0, 0], an: 34 },
  { de: [500, 262, 1.06], a: [502, 318, 1.17], hondo: [-14, 16], dir: [6, -46], an: 40 },
  { de: [500, 236, 1.07], a: [504, 330, 1.20], hondo: [10, 18], dir: [16, -20], an: 26 },
  { de: [470, 300, 1.12], a: [560, 262, 1.05], hondo: [26, 8], dir: [0, 0], an: 40 },
  { de: [455, 200, 1.06], a: [512, 316, 1.24], hondo: [-10, 14], dir: [14, -34], an: 30 },
];
const GRIETA1: V2[] = [[528, 0], [585, 60], [607, 118], [604, 165], [596, 232], [640, 308], [672, 366], [701, 424]], GRIETA3: V2[] = [[470, 350], [496, 366], [510, 385], [507, 408], [530, 432], [532, 470], [531, 516]], GRIETA4: V2[] = [[512, 24], [560, 52], [592, 78], [634, 98], [636, 122], [668, 142], [690, 158], [722, 186]];
const SELLOS: V2[] = [[320, 338], [690, 338], [310, 415], [710, 415], [505, 460]], PRENDE = [1.55, 2.0, 2.45, 2.9, 3.45], BOCAS: V2[] = [[158, 184], [268, 186], [380, 197], [505, 190], [632, 193], [752, 196], [848, 188]];
const GOLPE = 0.9, HOJAS: [number, number, number, number][] = [[335, 215, 0, 0.0], [557, 262, 1, 1.3], [610, 297, 2, 2.6], [545, 335, 3, 3.9], [640, 358, 4, 5.1], [420, 120, 1, 6.6], [300, 330, 3, 8.2], [700, 230, 0, 9.4]];

let P: Pintura | null = null, q: Prog | null = null, qc: Prog | null = null, S: Sueltos | null = null, ru: WebGLTexture | null = null, te: Tela | null = null, falla = false, pidio = 0;
const imgs = new Map<string, HTMLImageElement>(), tex = new Map<string, WebGLTexture>(), suel = new Map<string, Rect>();
export const conVivas = () => hayPintura() && !G.__laminasQuietas && !falla;
/** Pide las cinco y arma los pinceles (al preparar la intro). */
export function pedirVivas() {
  if (!conVivas() || pidio) return; pidio = performance.now(); const pide = (a: string) => { const im = new Image(); im.decoding = 'async'; im.onerror = () => { falla = true; }; im.src = RAIZ + a; imgs.set(a, im); im.decode?.().catch(() => { /* nada */ }); };
  for (let n = 1; n <= 5; n++) { pide(`p${n}.webp`); pide(`g${n}.png`); } pide('c1.webp'); pide('c4.webp'); for (let i = 0; i < 5; i++) pide(`hoja${i}.webp`);
  P = abrirPintura(); if (!P) { falla = true; return; } q = programa(P, FRAG); qc = programa(P, COPIA); S = abrirSueltos(P); ru = ruido(P);
}
const im = (a: string) => { const i = imgs.get(a); return i && i.complete && i.naturalWidth ? i : null; };
export function soltarVivas() { if (!pidio) return; cerrarPintura(P); P = null; q = qc = null; S = null; te = null; ru = null; tex.clear(); suel.clear(); imgs.clear(); pidio = 0; }
/** ¿Se puede arrancar? La primera lámina armada, o ya se esperó 5 s (entonces van las de pixel). */
export const vivasListas = (): boolean => !conVivas() || !pidio || listo(1) || performance.now() - pidio > 5000;
/** Sube lo de una lámina (la que sigue, mientras corre la de ahora: así no se traba al entrar). */
function subir(n: number) { for (const [a, o] of [[`p${n}.webp`, { mip: true, crudo: true, k: E.tactil ? 0.72 : 1 }], [`g${n}.png`, { crudo: true }], ...(n === 1 || n === 4 ? [[`c${n}.webp`, { crudo: true }]] : [])] as [string, any][]) if (!tex.has(a) && im(a)) tex.set(a, textura(P!, im(a)!, o)); }
function listo(n: number): boolean {
  if (!P || P.perdido || falla) return false; for (const a of [`p${n}.webp`, `g${n}.png`, 'c1.webp', 'c4.webp']) if (!im(a)) return false; for (let i = 0; i < 5; i++) if (!im(`hoja${i}.webp`)) return false;
  if (!progListo(P, q!) || !progListo(P, qc!) || !progListo(P, S!.q)) { if (q!.mal || qc!.mal || S!.q.mal) falla = true; return false; }
  subir(n);
  for (const k of [...tex.keys()]) if (+k[1] < n) { P.gl.deleteTexture(tex.get(k)!); tex.delete(k); } // (las que ya pasaron se sueltan)
  if (!S!.at) atlas(); return true;
}
function atlas() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!; let x = 2, y = 2, al = 0; const lugar = (id: string, w: number, h: number): Rect => { if (x + w + 2 > 512) { x = 2; y += al + 2; al = 0; } const r: Rect = [x, y, w, h]; x += w + 2; al = Math.max(al, h); suel.set(id, r); return r; };
  for (let i = 0; i < 5; i++) { const m = im(`hoja${i}.webp`)!, r = lugar('hoja' + i, m.naturalWidth, m.naturalHeight); g.drawImage(m, r[0], r[1]); }
  const red = (id: string, n: number, e: number) => { const r = lugar(id, n, n), z = g.createRadialGradient(r[0] + n / 2, r[1] + n / 2, 0, r[0] + n / 2, r[1] + n / 2, n / 2); for (let i = 0; i <= 10; i++) z.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, e).toFixed(4)})`); g.fillStyle = z; g.fillRect(r[0], r[1], n, n); }; red('luz', 96, 2.1); red('copo', 16, 1.1);
  const b = lugar('brasa', 16, 16), z = g.createRadialGradient(b[0] + 8, b[1] + 8, 0, b[0] + 8, b[1] + 8, 8); z.addColorStop(0, 'rgba(255,255,255,1)'); z.addColorStop(0.32, 'rgba(255,255,255,.95)'); z.addColorStop(0.55, 'rgba(255,255,255,.3)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(b[0], b[1], 16, 16);
  S!.at = textura(P!, c, { mip: true }); S!.aw = S!.ah = 512; c.width = 1;
}
const fr = (x: number) => x - Math.floor(x), h1 = (n: number) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453), sua = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Un punto del camino a la fracción `u` de su largo, y hacia dónde viene. */
function en(c: V2[], u: number): { p: V2; d: V2 } { const L = c.slice(1).map((p, i) => Math.hypot(p[0] - c[i][0], p[1] - c[i][1])), tot = L.reduce((a, b) => a + b, 0); let r = Math.min(1, Math.max(0, u)) * tot, i = 0; while (i < L.length - 1 && r > L[i]) r -= L[i++]; const k = Math.min(1, r / L[i]), a = c[i], b = c[i + 1]; return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], d: [(a[0] - b[0]) / L[i], (a[1] - b[1]) / L[i]] }; }
/** Por dónde baja la astilla: del agujero del techo al pecho, derivando como una pluma. */
const deAst = (v: number): V2 => [398 + (523 - 398) * Math.pow(v, 1.15) + Math.sin(v * 13) * 20 * (1 - v), 6 + (322 - 6) * v];
/** El latido: lub-dub. */
const latido = (t: number) => { const u = fr(t / 1.1) * 1.1; return Math.exp(-Math.pow((u - 0.10) / 0.055, 2)) + 0.62 * Math.exp(-Math.pow((u - 0.36) / 0.07, 2)); };
const col = (u: number): [number, number, number] => u < 0.25 ? [1.2, 1.02, 0.7] : u < 0.5 ? [1.2, 0.68, 0.24] : u < 0.75 ? [1.05, 0.38, 0.1] : [0.6, 0.14, 0.04];

/** Pinta la lámina n (1 a 5) en el instante tl de su toma. false: todavía no está o no hay tarjeta (van las de pixel). */
export function dibujarLaminaViva(n: number, tl: number, dur: number): boolean {
  if (!conVivas() || !listo(n)) return false; if (n < 5 && tl > dur * 0.6) subir(n + 1); const gl = P!.gl, Wd = Math.round(W * RES), Hd = Math.round(H * RES), s: number = G.__portadaS ?? Math.max(1, Math.round(Hd / 760)), w = Math.ceil(Wd / s), h = Math.ceil(Hd / s), fra = Math.round(H * 0.105) * RES / s, hIn = h - 2 * fra;
  const pl = PLANO[n - 1], k = sua(0, 1, Math.min(1, tl / dur)) * 0.72 + Math.min(1, tl / dur) * 0.28, mz = (a: number, b: number) => a + (b - a) * k, z = Math.max(w / 1000, hIn / 562.5) * mz(pl.de[2], pl.a[2]), mg = 7;
  const lx = w / 2 / z + mg, ly = hIn / 2 / z + mg, clx = (v: number) => Math.min(1000 - lx, Math.max(lx, v)), cly = (v: number) => Math.min(562.5 - ly, Math.max(ly, v)), tem = acc.temblor ?? 1, dst = acc.destellos ?? 1;
  let cx = clx(mz(pl.de[0], pl.a[0])), cy = cly(mz(pl.de[1], pl.a[1])); const hx = pl.hondo[0] * (k - 0.5) * 2 + Math.sin(tl * 0.7) * 1.2, hy = pl.hondo[1] * (k - 0.5) * 2 + Math.sin(tl * 0.53) * 0.8, lat = 0.92 + 0.08 * Math.sin(tl * 2.7) + 0.06 * Math.sin(tl * 7.3 + 1);
  // ---- lo que pasa en cada una
  let lu1: [number, number, number, number] = [0, 0, 1, 0], lu2: [number, number, number, number] = [0, 0, 1, 0], lc: [number, number, number] = [1.7, 0.72, -0.06];
  const src: number[][] = []; let cam: V2[] = [], pro = 0, L0 = 1, flash = 0, sac = 0, go: [number, number, number] = [1, 0, 1], co: { p: V2; d: V2; k: number; s: number } | null = null; 
  const T = (a: number, t0: number, c = 3) => (tl < t0 ? 0 : a * Math.exp(-(tl - t0) * c)), llega = dur * 0.70;
  if (n === 1) { cam = GRIETA1; pro = tl < 2.1 ? 0.52 * sua(0.5, 2.1, tl) : 0.52 + 0.48 * Math.pow(Math.min(1, (tl - 2.1) / (llega - 2.1)), 1.5); L0 = 0.28 + 0.5 * pro; const pega = Math.max(0, tl - llega); if (pega > 0) pro = 1 + 0.14 * sua(0, 0.22, pega); go = [1.05 * lat + T(0.5, llega, 1.4), 1.5 * (pro < 1 ? 1 : 0), 1 + T(1.2, llega, 1.2)]; flash = T(0.62 * dst, llega, 2.6); sac = T(3.2, llega, 4); if (pro > 0.5 && pega < 0.02) { const e = en(cam, pro); co = { ...e, k: sua(0.5, 0.6, pro), s: 0.55 + 0.6 * pro }; } src.push([701, 430, 96, 1.12 * lat + T(1.4, llega, 1.6)]); if (co) lu1 = [co.p[0], co.p[1], 150, 1.1 * co.k]; lu2 = [705, 440, 330, pega > 0 ? 0.55 * lat + T(2.1, llega, 1.6) : 0]; }
  if (n === 2) { const g = tl - GOLPE; L0 = 0.62; src.push([505, 262, 92, 0.55 * lat + T(2.4, GOLPE, 2.4) + (g > 0 ? 0.35 : 0)]); SELLOS.forEach((p, i) => src.push([p[0], p[1], 66, tl < PRENDE[i] ? 0 : 1.08 * (0.9 + 0.12 * Math.sin(tl * 3 + i * 2) + 0.07 * Math.sin(tl * 9 + i)) + T(1.5, PRENDE[i], 3)])); src.push([25, 275, 60, lat], [955, 262, 60, 0.9 + 0.12 * Math.sin(tl * 5)]); flash = T(0.5 * dst, GOLPE, 5) + PRENDE.reduce((a, p) => a + T(0.10 * dst, p, 5), 0); sac = T(4.2, GOLPE, 5.5); go = [0, 0, 0.9]; lu1 = [505, 258, 250, T(2.6, GOLPE, 2.6) + 0.16 * lat]; lu2 = [505, 415, 300, PRENDE.reduce((a, p) => a + (tl > p ? 0.10 : 0) + T(0.35, p, 3), 0) * lat]; }
  const calla = dur * 0.74;
  if (n === 3) { cam = GRIETA3; const calma = sua(0.3, 3.2, tl) * (1 - sua(calla, calla + 0.7, tl)); const ar = 1.32 - 0.92 * calma + (tl > calla ? 0.55 * latido(tl - calla) : 0); pro = 1.2; go = [ar * (0.92 + 0.1 * Math.sin(tl * 5)), 0, 0.6 + ar * 0.5]; L0 = 0.35 + 0.65 * ar; src.push([25, 240, 60, lat], [970, 246, 60, 0.95 + 0.1 * Math.sin(tl * 6)]); flash = tl > calla ? 0.10 * latido(tl - calla) * dst : 0; lu1 = [520, 440, 260, Math.max(0, ar - 0.35) * 0.85]; }
  if (n === 4) { cam = GRIETA4; pro = sua(0.7, 2.7, tl) * 1.1 - 0.06; go = [1.1 * (0.85 + 0.2 * Math.sin(tl * 9) * Math.sin(tl * 2.3) + T(0.7, 2.6, 1.5)), 1.8 * (pro < 1 ? 1 : 0), 1.1]; L0 = 0.8; src.push([325, 450, 70, 0.96 + 0.10 * Math.sin(tl * 7) + 0.07 * Math.sin(tl * 17)], [860, 480, 130, 0.9]); const u = (tl - 2.5) / (dur * 0.98 - 2.5); if (u > 0) { const e = Math.pow(Math.min(1, u), 1.25), a: V2 = [918, 150], b: V2 = [776, 392], d = Math.hypot(a[0] - b[0], a[1] - b[1]); co = { p: [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e], d: [(a[0] - b[0]) / d, (a[1] - b[1]) / d], k: sua(0, 0.12, u), s: 0.42 + 0.34 * e }; } flash = T(0.16 * dst, 2.6, 2.4); lc = [1.5, 0.30, 0.22]; if (co) lu1 = [co.p[0], co.p[1], 170, 0.8 * co.k]; lu2 = [640, 120, 210, 0.30 * go[0] * sua(0.7, 2.7, tl) + T(0.5, 2.6, 1.8)]; }
  const entra = dur * 0.56;
  if (n === 5) { const g = tl - entra; L0 = 0.4; src.push([522, 326, 58, g < 0 ? 0 : 0.62 + 0.75 * latido(g) + T(1.8, entra, 2)]); flash = T(0.42 * dst, entra, 3.4) + (g > 0 ? 0.05 * latido(g) * dst : 0); go = [0, 0, g < 0 ? 0 : 1.1]; sac = T(1.6, entra, 5); lu2 = [523, 318, 190, g < 0 ? 0 : 0.35 + 0.85 * latido(g) + T(2.2, entra, 2.2)]; const u = (tl - 0.45) / (entra - 0.45); if (u > 0 && u < 1) { const c = deAst(u * u * 0.35 + u * 0.65); lu1 = [c[0], c[1], 130, 1.35 * (0.9 + 0.1 * Math.sin(tl * 23))]; } }
  if (sac > 0.02) { cx += Math.sin(tl * 71) * sac * tem; cy += Math.sin(tl * 57 + 1) * sac * tem; }
  if (P!.cv.width !== w || P!.cv.height !== h) { P!.cv.width = w; P!.cv.height = h; } te = tela(P!, te, w, h);
  const plS = new Float32Array(36); src.slice(0, 9).forEach((v, i) => plS.set(v, i * 4)); const plL = new Float32Array(16); cam.slice(0, 8).forEach((v, i) => plL.set(v, i * 2));
  pasar(P!, q!, te, w, h, [['uP', tex.get(`p${n}.webp`)!], ['uG', tex.get(`g${n}.png`)!], ['uRu', ru!], ['uQ', tex.get(`c${n}.webp`) ?? tex.get(`p${n}.webp`)!]], (u) => {
    gl.uniform4fv(u('uLu'), [...lu1, ...lu2]); gl.uniform3f(u('uLc'), lc[0], lc[1], lc[2]);
    gl.uniform2f(u('uRes'), w, h); gl.uniform2f(u('uC'), cx, cy); gl.uniform2f(u('uCam'), hx, hy); gl.uniform1f(u('uZ'), z); gl.uniform1f(u('uT'), tl + n * 13); gl.uniform1i(u('uN'), n); gl.uniform1f(u('uLod'), Math.max(0, Math.log2((E.tactil ? 1.152 : 1.6) / z))); gl.uniform1f(u('uL0'), L0); gl.uniform1f(u('uPro'), pro); gl.uniform1f(u('uFl'), flash); gl.uniform1f(u('uAn'), pl.an); gl.uniform2f(u('uDir'), pl.dir[0], pl.dir[1]);
    gl.uniform1i(u('uNs'), Math.min(9, src.length)); gl.uniform4fv(u('uS'), plS); gl.uniform1i(u('uNl'), cam.length); gl.uniform2fv(u('uL'), plL); gl.uniform3f(u('uGo'), go[0], go[1], go[2]); gl.uniform2f(u('uCo'), co?.p[0] ?? 0, co?.p[1] ?? 0); gl.uniform2f(u('uCd'), co?.d[0] ?? 1, co?.d[1] ?? 0); gl.uniform1f(u('uCk'), co?.k ?? 0); gl.uniform1f(u('uCs'), co?.s ?? 1);
  });
  // ---- lo suelto
  const X = (x: number, b = 0.35): number => (x + hx * (b - 0.35) - cx) * z + w / 2, Y = (y: number, b = 0.35): number => (y + hy * (b - 0.35) - cy) * z + h / 2, br = suel.get('brasa')!, lu = suel.get('luz')!, cp = suel.get('copo')!, g1 = Math.max(1, z);
  const raya = (x: number, y: number, vx: number, vy: number, g: number, l: number, c: [number, number, number], a: number) => { const m = Math.hypot(vx, vy) || 1; suelto(S!, x - vx / m * l / 2, y - vy / m * l / 2, l + g, g, br, c, a, 1, Math.atan2(vy, vx)); };
  /** Un puñado de chispas que salta de (x, y) en t0. */
  const salta = (x: number, y: number, t0: number, m: number, f: number, b: number, sem: number, arr = 1) => { const g = tl - t0; if (g < 0 || g > 2.2) return; for (let i = 0; i < m; i++) { const a = h1(i + sem), c = h1(i + sem + 300), e = h1(i + sem + 600), vi = 0.5 + e * 1.6; if (g > vi) continue; const an = -Math.PI * (0.5 + (a - 0.5) * (arr > 0.9 ? 0.92 : 1.9)), v = f * (0.3 + c * 0.9), vx = Math.cos(an) * v, vy = Math.sin(an) * v + 190 * g, u = g / vi; raya(X(x + Math.cos(an) * v * g, b), Y(y + Math.sin(an) * v * g + 95 * g * g, b), vx, vy, (0.9 + e * 1.2) * g1, Math.min(18, Math.hypot(vx, vy) * 0.04) * z, col(u), (1 - u * u)); } };
  /** Brasas que suben de un sitio, siempre. */
  const suben = (x: number, y: number, m: number, an: number, al: number, b: number, sem: number, a0 = 1, viento = 0) => { for (let i = 0; i < m; i++) { const e = h1(i + sem), vi = 1.6 + e * 2.6, N = (tl + h1(i + sem + 50) * 9) / vi, u = fr(N), f = Math.floor(N), a = h1(i * 3 + f * 7.1 + sem), c = h1(i * 5 + f * 3.7 + sem); suelto(S!, X(x + (a - 0.5) * an + Math.sin(u * 6 + i) * 7 * u + viento * u, b), Y(y - u * al * (0.5 + c * 0.7), b), (0.9 + c) * 2 * g1, (0.9 + c) * 2 * g1, br, col(0.1 + u * 0.95), a0 * Math.min(1, u * 8) * (1 - u) * (0.6 + 0.4 * Math.sin(tl * 17 + i * 3)), 1); } };
  if (n === 1) {
    for (let i = 0; i < 190; i++) { const b = 0.15 + h1(i + 7) * 1.15, v = 16 + b * 34, x = fr(h1(i + 40) + tl * (6 + b * 9) / 1100) * 1100 - 50 + Math.sin(tl * (0.7 + h1(i)) + i) * 7 * b, y = fr(h1(i + 90) + tl * v / 640) * 640 - 30, d = (0.8 + b * 1.7) * g1; suelto(S!, X(x, b), Y(y, b), d * 1.5, d * 1.5, cp, [0.72, 0.78, 0.9], 0.16 + b * 0.30); }
    if (co) for (let i = 0; i < 40; i++) { const u = fr(tl * (1.2 + h1(i)) + h1(i + 60)), a = 12 + u * 150, e = 3 + u * 26; suelto(S!, X(co.p[0] + co.d[0] * a + (h1(i + 80) - 0.5) * e), Y(co.p[1] + co.d[1] * a + (h1(i + 90) - 0.5) * e + u * u * 12), 2.2 * g1, 2.2 * g1, br, col(u), (1 - u) * 0.9 * co.k, 1); }
    salta(701, 428, llega, 110, 210, 0.35, 500); suben(700, 430, tl > llega ? 26 : 0, 60, 120, 0.35, 700, 1); suben(600, 190, 14, 50, 90, 0.2, 760, Math.min(1, pro * 2));
  } else if (n === 2) { salta(505, 252, GOLPE, 170, 330, 0.56, 100); salta(505, 252, GOLPE + 0.03, 60, 190, 0.56, 1200, 0); suben(505, 252, 14, 90, 110, 0.56, 300, 0.7, 14); SELLOS.forEach((p, i) => { if (tl > PRENDE[i]) { salta(p[0], p[1] - 6, PRENDE[i], 34, 130, p[1] / 540, 1500 + i * 97); suben(p[0], p[1] - 8, 7, 40, 74, p[1] / 540, 1900 + i * 41, sua(0, 0.6, tl - PRENDE[i])); } }); }
  else if (n === 3) {
    // el aliento de cada voz: entran de a una, y la tercera se cansa
    BOCAS.forEach((b, i) => { const t0 = 0.25 + [3, 1, 0, 2, 4, 5, 6][i] * 0.30, per = 2.7, lado = i < 3 ? 1 : i > 3 ? -1 : 0; for (let j = 0; j < 9; j++) { const N = (tl - t0 - j * per / 9) / per; if (N < 0) continue; const nace = tl - fr(N) * per; if (i === 2 && nace > calla - 0.2) continue; if (fr((nace - t0) / per) > 0.66) continue; const u = fr(N), e = h1(j * 7 + Math.floor(N) * 3 + i); suelto(S!, X(b[0] + lado * (6 + u * 46) + (lado ? 0 : Math.sin(u * 4 + j) * 9), 0.45), Y(b[1] - u * (13 + e * 16), 0.45), (11 + u * 40) * z, (8 + u * 25) * z, lu, [0.62, 0.70, 0.84], 0.20 * Math.min(1, u * 7) * Math.pow(1 - u, 1.5), 0.35, u + e * 6); } });
    suben(531, 500, 22, 110, 90, 0.8, 80, go[0]); suben(505, 385, 10, 30, 70, 0.7, 160, go[0]); if (tl > calla) salta(530, 480, calla + 0.1, 70, 150, 0.8, 900);
  } else if (n === 4) {
    HOJAS.forEach(([x0, y0, f, fa], i) => { const r = suel.get('hoja' + f)!, vi = 7.5, u = fr((tl + fa) / vi), b = 0.55 + h1(i + 3) * 0.7, x = x0 - 190 + u * 620 + Math.sin(u * 7 + i) * 26, y = y0 + 60 - u * 130 + Math.sin(u * 11 + i * 2) * 22, gi = Math.sin(tl * 1.7 + i * 1.9) * 0.5 + u * 1.4 - 0.7, vo = Math.cos(tl * (2.1 + h1(i)) + i * 2), ww = r[2] * 0.62 * z / 1.6 * (0.75 + b * 0.5), hh = r[3] * 0.62 * z / 1.6 * (0.75 + b * 0.5) * (0.35 + 0.65 * Math.abs(vo)), px = X(x, b), py = Y(y, b), cs = Math.cos(gi), sn = Math.sin(gi), q4 = (a: number, d: number) => [px + a * cs - d * sn, py + a * sn + d * cs], do2 = ww * 0.12 * vo, a = Math.min(1, u * 9, (1 - u) * 9), lz = 1.05 + 0.35 * vo; cuadro(S!, [...q4(-ww / 2, -hh / 2 + do2), ...q4(ww / 2, -hh / 2 - do2), ...q4(ww / 2, hh / 2 - do2), ...q4(-ww / 2, hh / 2 + do2)], r, [lz, lz * 0.97, lz * 1.04], a); });
    if (co) for (let i = 0; i < 26; i++) { const u = fr(tl * (0.9 + h1(i)) + h1(i + 60)), a = 8 + u * 90; suelto(S!, X(co.p[0] + co.d[0] * a + (h1(i + 80) - 0.5) * 16 * u, 0.2), Y(co.p[1] + co.d[1] * a + (h1(i + 90) - 0.5) * 16 * u, 0.2), 1.8 * g1, 1.8 * g1, br, [1.1, 0.42, 0.34], (1 - u) * 0.85 * co.k, 1); }
    suben(325, 440, 9, 16, 60, 0.9, 40, 0.8, 24);
  } else if (n === 5) {
    // el polvo del haz, y la astilla que baja girando
    for (let i = 0; i < 120; i++) { const u = fr(h1(i + 11) + tl * (0.018 + h1(i + 21) * 0.03)), a = (h1(i + 31) - 0.5), y = u * 300, cxh = 402 + y * 0.46, an = 78 + y * 0.24, x = cxh + a * an + Math.sin(tl * (0.4 + h1(i + 41)) + i) * 7, br2 = Math.pow(Math.max(0, Math.sin(tl * (1.1 + h1(i + 51)) + i * 2.4)), 2) * (1 - Math.abs(a) * 1.4); suelto(S!, X(x, 0.4), Y(y, 0.4), (1.1 + h1(i + 61) * 1.4) * g1 * 1.3, (1.1 + h1(i + 61) * 1.4) * g1 * 1.3, cp, [0.72, 0.84, 1.05], 0.5 * br2, 0.8); }
    const u = (tl - 0.45) / (entra - 0.45); if (u > 0 && u < 1) { const e = u * u * 0.35 + u * 0.65, de = deAst, c = de(e); for (let i = 0; i < 34; i++) { const v = e - i * 0.0085, v2 = v - 0.0085; if (v2 < 0) break; const d = de(v), d2 = de(v2), t2 = i / 34, ax = X(d[0], 0.5), ay = Y(d[1], 0.5), bx = X(d2[0], 0.5), by = Y(d2[1], 0.5), L2 = Math.hypot(bx - ax, by - ay), g2 = Math.atan2(by - ay, bx - ax), cc = col(t2 * 0.9); suelto(S!, (ax + bx) / 2, (ay + by) / 2, L2 * 2.3, (9 - t2 * 6) * g1 * 0.9, lu, [cc[0] * 0.8, cc[1] * 0.8, cc[2] * 0.8], (1 - t2) * 0.62, 1, g2); suelto(S!, (ax + bx) / 2, (ay + by) / 2, L2 * 1.9, (3 - t2 * 2) * g1 * 0.9, lu, [1.2, 0.9, 0.55], (1 - t2) * (1 - t2), 1, g2); if (h1(i * 3.1 + Math.floor(tl * 9)) > 0.8) suelto(S!, ax + (h1(i + 5) - 0.5) * 14 * t2 * z, ay + t2 * 8 * z, 1.7 * g1, 1.7 * g1, br, col(0.3 + t2 * 0.6), (1 - t2) * 0.9, 1); } const px = X(c[0], 0.5), py = Y(c[1], 0.5), gi = 0.94 + 0.06 * Math.sin(tl * 23); suelto(S!, px, py, 120 * z * gi, 120 * z * gi, lu, [0.62, 0.24, 0.07], 0.55, 1); suelto(S!, px, py, 34 * z, 34 * z, lu, [1, 0.62, 0.26], 0.8, 1); suelto(S!, px, py - 3 * z, 4.2 * z, 15 * z, br, [1.2, 1.0, 0.72], 1, 1, Math.sin(tl * 2.6) * 0.5); }
    salta(523, 320, entra, 80, 130, 0.6, 700); if (tl > entra) suben(523, 322, 20, 34, 96, 0.6, 820, 0.8 + 0.5 * latido(tl - entra));
  }
  soltarTodo(P!, S!, te);
  pasar(P!, qc!, null, w, h, [['uP', te.t]], (u) => gl.uniform2f(u('uRes'), w, h));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(P!.cv, 0, 0, w, h, 0, 0, w * s, h * s); ctx.restore();
  G.__laminaViva = { n, tl: +tl.toFixed(2), z: +z.toFixed(3), w, h }; return true;
}
/** Los golpes de sonido de la versión viva (los demás siguen siendo los de intro_laminas.ts). */
export const SONIDO_VIVO = (n: number, dur: number): { t: number; id: string; vol: number; tono?: number; cine?: boolean }[] => n === 1 ? [{ t: 0.55, id: 'desgarro', vol: 0.35, tono: 0.5 }, { t: 2.1, id: 'fuego_lanzar', vol: 0.5, tono: 0.55 }, { t: dur * 0.70, id: 'explosion', vol: 0.55, tono: 0.6 }, { t: dur * 0.70 + 0.05, id: 'trueno', vol: 0.4, tono: 0.7 }]
  : n === 2 ? [{ t: GOLPE, id: 'golpe_metal', vol: 0.8, tono: 0.5 }, ...PRENDE.map((t, i) => ({ t, id: 'fuego_impacto', vol: 0.34, tono: 0.72 + i * 0.09 }))]
  : n === 3 ? [{ t: dur * 0.74, id: 'fuego_lanzar', vol: 0.45, tono: 0.55 }, { t: dur * 0.74 + 0.1, id: 'latido', vol: 0.9, cine: true }]
  : n === 4 ? [{ t: 0.75, id: 'rayo', vol: 0.4, tono: 0.55 }, { t: 2.5, id: 'fuego_lanzar', vol: 0.4, tono: 0.5 }]
  : [{ t: dur * 0.56, id: 'fuego_impacto', vol: 0.6, tono: 0.62 }, ...[0.1, 1.2, 2.3].map((d, i) => ({ t: dur * 0.56 + d, id: 'latido', vol: 0.85 + i * 0.08, cine: true }))];
