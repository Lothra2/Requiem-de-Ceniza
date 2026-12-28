// Lo que anuncia la Abadesa en el piso (juego/jefes.ts, KITS.abadesa). No son dibujos pegados: la losa misma se calienta. Cada zona que va a pegar se raja y se enciende desde el medio hasta su borde, justo en lo que dura el aviso; el borde
// es un canto claro con su contorno negro, y no pasa ni un palmo de lo que pega. Va en las mismas tres láminas que el piso (se mezcla con él), así la alumbran los fuegos de la sala y lo que está parado encima la tapa.
import * as T from 'three';
import type { Mundo3D } from './escena3d';
import { comunes } from './materia';
import { calidad } from './luz';

/** La losa partida, una sola vez y que se repite cada doce celdas: cuánto falta para la raja grande y para la chica, el número de cada pedazo y una mancha. La pinta la tarjeta. */
const F_LOSAS = /* glsl */ `precision highp float; precision highp int; precision highp sampler3D; uniform sampler3D tRu; layout(location = 0) out vec4 o;
vec2 h22(vec2 p) { vec3 a = fract(vec3(p.xyx) * vec3(.1031, .103, .0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }
vec3 pedazo(vec2 p, float N, float s) { vec2 i = floor(p), f = p - i, mr = vec2(0.), mg = vec2(0.); float m = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)), r = g + h22(mod(i + g, N) + s) * .84 + .08 - f; float d = dot(r, r); if (d < m) { m = d; mr = r; mg = g; } } m = 9.; for (int y = -2; y < 3; y++) for (int x = -2; x < 3; x++) { vec2 g = mg + vec2(float(x), float(y)), r = g + h22(mod(i + g, N) + s) * .84 + .08 - f, e = r - mr; if (dot(e, e) > 1e-4) m = min(m, dot(.5 * (mr + r), normalize(e))); } return vec3(m, h22(mod(i + mg, N) + s + 7.)); }
void main() { vec2 u = gl_FragCoord.xy / 512.; vec4 a = texture(tRu, vec3(u * 2., .31)), b = texture(tRu, vec3(u * 5., .77)); vec2 w = (a.rg - .5) * .34 + (b.rg - .5) * .1; vec3 g = pedazo(u * 9. + w, 9., 3.), c = pedazo(u * 23. + w * 2.6, 23., 41.); o = vec4(clamp(g.x * 2., 0., 1.), clamp(c.x * 2., 0., 1.), g.y, a.b * .6 + b.r * .4); }`;
const losas = new WeakMap<T.WebGLRenderer, T.WebGLRenderTarget>();
function losasDe(r: T.WebGLRenderer, ruido: T.Texture): T.Texture { let c = losas.get(r); if (c) return c.texture; c = new T.WebGLRenderTarget(512, 512, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, depthBuffer: false, generateMipmaps: true }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'in vec3 position; void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: F_LOSAS, uniforms: { tRu: { value: ruido } }, depthTest: false, depthWrite: false }), q = new T.Mesh(g, m), e = new T.Scene(), t0 = r.getRenderTarget(); q.frustumCulled = false; e.add(q); r.setRenderTarget(c); r.render(e, new T.Camera()); r.setRenderTarget(t0); g.dispose(); m.dispose(); losas.set(r, c); return c.texture; }

/** Cómo es cada redondel: la cuenta del rosario, la sombra de lo que cae, el ruedo del incensario, el llamado, el rescoldo que queda. */
export const EST = { cuenta: 0, sombra: 1, incienso: 2, llamado: 3, rescoldo: 4 } as const;
const ND = 14;
const VERT = /* glsl */ `precision highp float; precision highp int; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; out vec3 vW; void main() { vW = position; vec4 v = viewMatrix * vec4(position, 1.), a = projectionMatrix * v, b = projectionMatrix * (v + vec4(0., 0., .34, 0.)); a.z = b.z / b.w * a.w; gl_Position = a; }`; // (un poco hacia la cámara: pasa por encima de la grava, no de los pies)
const FRAG = /* glsl */ `precision highp float; precision highp int; precision highp sampler3D; in vec3 vW; uniform float uT, uFino, uBrillo; uniform sampler3D tRu; uniform sampler2D uLosas; uniform int uDn; uniform vec4 uDi[${ND}], uDk[${ND}], uSe, uSa, uSb, uNo, uNb, uPo, uVu; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
const vec3 ORO = vec3(1., .8, .42), FUEGO = vec3(1., .47, .1), ROJO = vec3(.8, .13, .03), NEGRO = vec3(.022, .014, .012), BLANCO = vec3(1., .95, .84), FRIO = vec3(.45, .76, 1.), HUESO = vec3(.93, .86, .7), LILA = vec3(.76, .64, 1.); const float PI = 3.14159265;
vec3 C = vec3(0.), N = vec3(0., 1., 0.); float E = 0., A = 0., Na = 0.;
void pon(vec3 c, float e, float a) { a = clamp(a, 0., 1.); C = c * a + C * (1. - a); E = e * a + E * (1. - a); A = a + A * (1. - a); }
float sm(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
/* cuántos puntos del dibujo mide una celda yendo hacia allá (el piso se ve de costado: a lo hondo, la mitad) */
float puntos(vec2 n) { return uFino / max(length(vec2((n.x - n.y) / 32., (n.x + n.y) / 16.)), 1e-4); }
float dif(float a, float b) { return mod(a - b + PI, 2. * PI) - PI; }
/* la losa partida: raja grande, raja chica, número del pedazo y mancha */
vec4 losa(vec2 q) { return texture(uLosas, q / 12.); }
/* el fuego por debajo: las losas se chamuscan, las rajas se abren (más con más calor) y dejan ver la brasa */
void brasero(vec2 q, float s, float calor, float a) { vec4 g = losa(q + s * 7.3); float an = mix(.012, .13, calor), r1 = sm(an + .035, an * .35, g.r), r2 = sm(an * .8 + .03, an * .2, g.g) * sm(.25, .8, calor + g.a * .3), ra = max(r1, r2 * .8), ha = exp(-g.r * mix(16., 5.5, calor)) * calor; pon(NEGRO, 0., a * (.4 + .3 * calor)); pon(ROJO, .1 + .5 * calor, a * clamp(ha * .85 + calor * calor * g.a * .3, 0., .9)); pon(mix(ROJO, FUEGO, calor), .3 + .6 * calor, a * ra * sm(.02, .2, calor)); pon(ORO, 1.2, a * sm(.55, 1., ra) * sm(.35, .9, calor)); }
void canto(float b, vec3 c, float e, float a, float fin, float an) { pon(mix(c, BLANCO, fin), mix(e, .95, fin), a * clamp(an + .5 - abs(b - an * .5), 0., 1.)); }
void disco(vec2 q, vec4 d, vec4 k) {
  vec2 v = q - d.xy; float r = length(v), R = d.z, u = r / R, p = k.x, fin = k.y, al = k.z, s = k.w; int est = int(d.w + .5); if (r > (est == 1 ? R * 1.75 : R + .4)) return; vec2 n = v / max(r, 1e-3); float pc = puntos(n), b = (R - r) * pc, an = atan(v.y, v.x);
  if (est == 1) { /* algo cae: la sombra se junta y el anillo se cierra sobre lo que va a pegar */ float q1 = r / (R * mix(.5, 1.02, p)); pon(vec3(.004, .003, .004), 0., al * (.3 + .55 * p) * sm(1.15, .35, q1)); float ra = R * mix(1.7, 1., p), x = (ra - r) * pc; pon(FUEGO, .3 + .35 * p, al * (.35 + .5 * p) * clamp(1.6 - abs(x), 0., 1.)); }
  if (b < 0.) { pon(NEGRO, 0., al * .8 * clamp(b + 3.2, 0., 1.)); return; }
  float d1 = sm(p + .03, p - .1, u), fr = exp(-abs(u - p) * R * 5.) * step(.02, p);
  if (est == 4) { /* el rescoldo: costra negra que se abre y hierve */ vec4 l = losa(q + s * 5.1 + .02 * sin(uT * 1.3 + q.yx * 3.)); vec2 g = vec2(max(sm(.17, .03, l.r), .7 * sm(.12, .02, l.g)), l.a); float o = .5 + .5 * sin(uT * 2.1 + g.y * 19.), h = (g.x * .85 + .28 * o * g.y) * p; pon(vec3(.05, .018, .012), .02, al * .92); pon(mix(ROJO, FUEGO, sm(.2, .75, h)), .1 + .5 * h, al * clamp(h * 1.5, 0., 1.)); pon(ORO, .75, al * sm(.66, .95, h)); canto(b, FUEGO, .5, al * p, 0., 1.5); return; }
  if (est == 2) { /* el ruedo del incensario: ceniza que da vueltas con él */ float w = sin(an * 4. - u * 7.5 + uT * 7. + texture(tRu, vec3(q * .1, s)).r * 9.); pon(NEGRO, 0., al * .34); pon(vec3(.5, .44, .34), .035, al * d1 * (.28 + .4 * sm(.1, .95, w))); pon(HUESO, .3, al * d1 * .6 * sm(.86, .99, w)); pon(ORO, .5, al * fr * .8); canto(b, HUESO, .34 + .3 * p, al, fin, 1.8); return; }
  if (est == 3) { /* por acá sube una hermana: la losa se levanta y sale frío */ vec4 l = losa(q + s); vec2 g = vec2(max(sm(.12, .02, l.r), sm(.09, .02, l.g)), l.a); pon(NEGRO, 0., al * .55); pon(LILA, .1 + .35 * g.x, al * d1 * (.12 + .8 * g.x)); pon(LILA, .5, al * fr * .7); canto(b, LILA, .4, al, fin, 1.4); return; }
  if (est == 1) { brasero(q, s, sm(.45, 1., p) * .8, al * sm(1., .4, u) * p); canto(b, mix(FUEGO, ORO, p), .35 + .4 * p, al, fin, 1.7); return; }
  /* la cuenta del rosario: arde del medio hacia afuera y a la vuelta se prenden diez cuentas, una por una */
  brasero(q, s, d1 * (.5 + .5 * p) + fr * .5, al); pon(ORO, .6, al * fr * .85);
  { float se = 2. * PI / 10., a0 = (floor(an / se) + .5) * se, i = mod(floor(an / se) + 5., 10.); vec2 c = vec2(cos(a0), sin(a0)) * R * .78, w = v - c; float x = length(vec2((w.x - w.y) * 16., (w.x + w.y) * 8.)) * uFino, on = step((i + .5) / 10., p); pon(NEGRO, 0., al * .9 * clamp(3.4 * uFino - x, 0., 1.)); pon(mix(vec3(.32, .12, .06), ORO, on), .05 + .6 * on, al * clamp(2.3 * uFino - x, 0., 1.)); }
  { vec2 w = abs(vec2(v.x - v.y, v.x + v.y)) * .7071; float x = min(w.x, w.y), y = max(w.x, w.y); pon(ORO, .2 + .4 * p, al * (.3 + .5 * p) * step(y, R * .42) * sm(.075 + y * .09, .03 + y * .07, x)); }
  canto(b, mix(FUEGO, ORO, p), .32 + .45 * p, al, fin, 1.7);
}
/* el arco que barre con la brasa: por dónde va y qué ya quemó */
void barrido(vec2 q) { vec2 v = q - uSe.xy; float r = length(v); if (r > uSe.z + .5 || r < uSb.z - .4) return; float an = atan(v.y, v.x), w = (uSa.y - uSa.x) * .5, da = dif(an, uSa.x + w); vec2 n = v / max(r, 1e-3); float pn = puntos(n), pt = puntos(vec2(-n.y, n.x)), b = min(min((uSe.z - r) * pn, (r - uSb.z) * pn), (w - abs(da)) * r * pt), al = uSb.y, p = uSa.z; if (b < 0.) { pon(NEGRO, 0., al * .8 * clamp(b + 3.2, 0., 1.)); return; }
  float s = uSb.w, d1 = sm(p + .02, p - .12, r / uSe.z), fr = exp(-abs(r / uSe.z - p) * uSe.z * 3.5) * step(p, .995);
  if (uSe.w < 1.5) { brasero(q, .23, d1 * (.32 + .5 * p) + fr * .5, al); pon(ORO, .5, al * fr * .7); float f = fract((da / w * .5 + .5) * 5. * s - uT * 1.5 + abs(fract(r * .42) - .5) * .9); pon(mix(FUEGO, ORO, p), .3 + .4 * p, al * (.25 + .6 * p) * sm(.24, .13, abs(f - .5)) * sm(.6, 1.6, r)); }
  else { float x = dif(an, uSa.w) * s; vec4 lo = losa(q + 1.7); vec2 g = vec2(max(sm(.16, .03, lo.r), .7 * sm(.12, .02, lo.g)), lo.a); if (x > 0.) brasero(q, .23, .55, al); else { float h = exp(x * 1.7); pon(vec3(.045, .015, .01), .02, al * .85); pon(mix(ROJO, FUEGO, h), .08 + .6 * h * (.35 + .65 * g.x), al * clamp(h * (.55 + g.x) + g.x * .3, 0., 1.)); pon(ORO, .85, al * sm(.6, .95, h) * (.35 + .65 * g.x)); } float y = abs(x) * r * pt; pon(BLANCO, 1., al * clamp(3.4 - y, 0., 1.)); pon(ORO, .85, al * clamp(1. - y / 9., 0., 1.) * .8); }
  canto(b, mix(FUEGO, ORO, p), .34 + .4 * p, al, uSb.x, 1.7); }
/* el canto: arde la sala entera menos la porción que queda fría */
void canto_(vec2 q) { vec2 v = q - uNo.xy; float r = length(v), R = uNo.z, al = uNb.y, p = uNo.w; if (r > R + .5) return; float an = atan(v.y, v.x), w = (uSa.y - uSa.x) * .5, da = dif(an, uSa.x + w); vec2 n = v / max(r, 1e-3); float pn = puntos(n), pt = puntos(vec2(-n.y, n.x)), b = (R - r) * pn, l = (w - abs(da)) * r * pt; bool fria = l > 0. && r > .7; if (b < 0.) { pon(NEGRO, 0., al * .8 * clamp(b + 3.2, 0., 1.)); return; }
  if (!fria) { float o = sm(.72, 1., sin(r * 1.55 + uT * (4. + 7. * p))), fre = uNb.z; float h = p * (.42 + .5 * o * p); if (fre >= 0.) { float x = fre - r; h = x > 0. ? .35 + .9 * exp(-x * .5) : .6; } brasero(q, .61, h, al * sm(0., 2.6, r) * (.5 + .5 * p)); pon(FUEGO, .3 + .3 * p, al * o * p * .3); }
  else { float k = sm(0., 5., l), f = fract(r * .3 + uT * .8 - abs(da / w) * .42); pon(vec3(.3, .4, .5), .035, al * .5); pon(FRIO, .3, al * .5 * sm(.17, .08, abs(f - .5)) * sm(1.4, 3., r) * k); }
  if (r > .7) { pon(NEGRO, 0., al * .7 * clamp(3.6 - abs(l + 2.6), 0., 1.)); pon(mix(FRIO, BLANCO, .5), .55 + .3 * uNb.x, al * clamp(2. - abs(l - 1.), 0., 1.)); } canto(b, fria ? FRIO : mix(ROJO, FUEGO, p), .35 + .4 * p, al, fria ? 0. : uNb.x, 1.8); }
/* el pozo: el piso se parte en losas, se separan y abajo se ve lo que arde (con su hondura de verdad: la pared de cada losa se corre al mirarla de costado) */
float abre(vec2 q, out vec4 g) { g = losa(q); float d = length(q - uPo.xy) / uPo.z + (g.b - .5) * .22, k = uPo.w, a = k * sm(1.25, .25, d) * sm(d * .8 - .12, d * .8 + .2, k); return d < .42 && k > .7 ? 2. : a * .5; }
void pozo(vec2 q) { float d = length(q - uPo.xy) / uPo.z; if (d > 1.5) return; vec4 a; float k = uPo.w, hu = abre(q, a), ca = uVu.w, tr = fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25))) * .5; pon(NEGRO, 0., .75 * k * sm(1.45, .5, d)); if (hu < .01) return; Na = .75 * step(hu, a.r) * step(.03, hu); N = normalize(vec3((a.b - .5) * .8 * hu, 1., (fract(a.b * 7.) - .5) * .8 * hu));
  if (a.r < hu) { float hondo = 2.2; for (int i = 1; i < 9; i++) { float h = (float(i) - tr) * .17; vec4 b; if (abre(q - 1.2247 * h, b) < b.r) { hondo = h; break; } } vec2 p2 = q - 1.2247 * min(hondo, 1.35); float n = texture(tRu, vec3(p2 * .08 + vec2(uT * .013, -uT * .021), uT * .017)).r, m = texture(tRu, vec3(p2 * .19 - vec2(uT * .025, 0.), uT * .026)).r;
    if (hondo < 2.) { float z = sm(.05, 1.25, hondo); pon(mix(vec3(.045, .02, .014), vec3(.62, .13, .03), z * z), .02 + 1.1 * ca * z * z, 1.); } else { float t = clamp((n - .32) * 1.7 + (m - .5) * .9, 0., 1.) * (.55 + .45 * ca); pon(mix(vec3(.16, .02, .008), mix(ROJO, FUEGO, sm(.35, .75, t)), sm(.08, .4, t)), .5 + 1.5 * t * ca, 1.); pon(ORO, 2.3 * ca, sm(.66, .92, t)); } }
  else pon(mix(ROJO, FUEGO, sm(.1, 0., a.r - hu)), .3 + 1.5 * ca * sm(.12, .0, a.r - hu), sm(.2, .01, a.r - hu) * min(1., hu * 6.)); }
/* AHORA se le pega: un ruedo de oro partido en tres que se gasta con el tiempo que queda */
uniform vec4 uVa; void abierta(vec2 q) { vec2 v = q - uVa.xy; float r = length(v), R = uVa.z; if (r > R + .4 || r < R - .9 || uVa.w <= 0.) return; vec2 n = v / r; float pn = puntos(n), an = atan(v.y, v.x) + uT * .9, b = (R - r) * pn, x = mod(an, 2. * PI / 3.) / (2. * PI / 3.), on = step(x, uVa.w * .86) * step(.02, x); pon(NEGRO, 0., .75 * on * clamp(4.4 - abs(b - 1.), 0., 1.)); pon(mix(ORO, BLANCO, .35 + .35 * sin(uT * 11.)), .8, on * clamp(2.6 - abs(b - 1.), 0., 1.)); float f = abs(fract(an * 9. / (2. * PI)) - .5), y = (R - .34 - r) * pn; pon(ORO, .7, on * step(abs(y), 3.5) * sm(.34 - abs(y) * .05, .22 - abs(y) * .05, f)); }
void main() { vec2 q = vW.xz; if (uPo.w > .01) pozo(q); for (int i = 0; i < ${ND}; i++) { if (i >= uDn) break; disco(q, uDi[i], uDk[i]); } if (uNo.z > 0.) canto_(q); if (uSe.w > .5) barrido(q); abierta(q); if (A < .008) discard; g0 = vec4(C / A, A); g1 = vec4(N * .5 + .5, Na); g2 = vec4(0., 0., clamp(E / A * uBrillo, 0., 1.), A); }`;

export class AvisosPiso {
  malla: T.Mesh; u: Record<string, { value: any }>; private n = 0; private usa = false;
  constructor(public M: Mundo3D, public cx: number, public cz: number, ruido: T.Texture, r: T.WebGLRenderer, R = 14) {
    const v4 = () => new T.Vector4(0, 0, 0, 0); this.u = { uT: comunes.uT, uFino: { value: 1 }, uBrillo: { value: 0.4 }, tRu: { value: ruido }, uLosas: { value: losasDe(r, ruido) }, uDn: { value: 0 }, uDi: { value: Array.from({ length: ND }, v4) }, uDk: { value: Array.from({ length: ND }, v4) }, uSe: { value: v4() }, uSa: { value: v4() }, uSb: { value: v4() }, uNo: { value: v4() }, uNb: { value: v4() }, uPo: { value: v4() }, uVu: { value: v4() }, uVa: { value: v4() } };
    // una sábana que sigue el piso, con los mismos escalones de medio paso que el terreno
    const x0 = Math.floor((cx - R) * 2) / 2, z0 = Math.floor((cz - R) * 2) / 2, n = Math.ceil(R * 4) + 1, P = new Float32Array(n * n * 3), I = new Uint16Array((n - 1) * (n - 1) * 6); let c = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + i / 2, z = z0 + j / 2, o = (j * n + i) * 3; P[o] = x; P[o + 1] = M.altura(x, z) + 0.01; P[o + 2] = z; if (i && j) { const a = j * n + i; I.set([a - n - 1, a - 1, a - n, a - n, a - 1, a], c); c += 6; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere();
    // (la mezcla deja quieto lo que el piso guarda en el cuarto canal de cada lámina: aspereza, oclusión y qué es)
    this.malla = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); this.malla.visible = false; this.malla.renderOrder = 2; M.escena.add(this.malla);
  }
  empieza(fino: number) { const u = this.u; this.n = 0; this.usa = false; u.uFino.value = fino; u.uSe.value.w = 0; u.uNo.value.z = 0; u.uPo.value.w = 0; u.uVa.value.w = 0; }
  disco(x: number, z: number, r: number, est: number, k: number, fin = 0, al = 1, s = 0) { if (this.n >= ND || al <= 0.01) return; const i = this.n++; (this.u.uDi.value[i] as T.Vector4).set(x, z, r, est); (this.u.uDk.value[i] as T.Vector4).set(Math.max(0, Math.min(1, k)), fin, al, s); }
  /** El arco del barrido: `th` es por dónde va el rayo (sin él, todavía avisa). */
  arco(x: number, z: number, r: number, a0: number, a1: number, k: number, fin: number, al: number, r0: number, sentido: number, th: number | null) { const u = this.u; u.uSe.value.set(x, z, r, th === null ? 1 : 2); u.uSa.value.set(a0, a1, k, th ?? 0); u.uSb.value.set(fin, al, r0, sentido); this.usa = true; }
  /** El canto: todo arde menos entre a0 y a1. `frente`: hasta dónde llegó la ola (menos de 0, todavía canta). */
  canto(x: number, z: number, r: number, a0: number, a1: number, k: number, fin: number, al: number, frente: number) { const u = this.u; u.uNo.value.set(x, z, r, k); u.uNb.value.set(fin, al, frente, 0); u.uSa.value.set(a0, a1, 0, 0); this.usa = true; }
  /** El pozo que se abre en el medio: cuánto (0 a 1) y cuánto arde abajo. */
  pozo(x: number, z: number, r: number, k: number, calor: number) { if (k <= 0.01) return; this.u.uPo.value.set(x, z, r, k); this.u.uVu.value.w = calor; this.usa = true; }
  /** Se le pega de más: el ruedo de oro y lo que le queda (1 a 0). */
  abierta(x: number, z: number, r: number, k: number) { if (k <= 0) return; this.u.uVa.value.set(x, z, r, k); this.usa = true; }
  termina() { this.u.uDn.value = this.n; this.malla.visible = this.usa || this.n > 0; }
  tira() { this.M.escena.remove(this.malla); this.malla.geometry.dispose(); (this.malla.material as T.Material).dispose(); }
}
void calidad;
