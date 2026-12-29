// Lo que se ve en la sangre y arriba no está: Santa Oria ardiendo al revés y el de la máscara clavada (clavado3d.ts; con `__paradoViejo`, el de antes, parado3d.ts). Es otra escena, con su cámara (a la altura de su cara: por eso, por más que se acerque, la cabeza queda siempre
// en el mismo sitio, mirando), pintada en una lámina que después la sangre deforma con sus ondas.
import * as T from 'three';
import { RUIDO_GLSL } from './materia';
import { METRO } from './medidas';
import { CAB, pleno, Pases } from './sangre3d';
import { Catedral3D } from './catedral3d';
import { OJOS, Parado } from './parado3d';
import { Clavado, type Suena } from './clavado3d';
import { calidad } from './luz';
import type { Altar } from './altar3d';

const F_LUZ = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uG0, uG1, uG2, uD; uniform float uT, uAsp, uArde, uAura; uniform vec4 uMarco; /* centro x, horizonte, alto de la pila en el cuadro, corrimiento */
${RUIDO_GLSL}
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; }
float lanceta(vec2 v, float k) { float an = .054, d = v.y < .20 ? abs(v.x) - an : length(vec2(abs(v.x) + an * .9, v.y - .20)) - an * 1.9; float si = smoothstep(.003, -.003, max(d, -v.y)); vec2 ce = vec2(step(0., v.x), floor(v.y / .058)); float h = h12(ce + k * 3.7); return si * step(.0075, abs(v.x)) * step(.13, fract(v.y / .058)) * (h < .34 ? .06 : .45 + .75 * h); }
/* el cielo que arde, colgado del borde de allá: el resplandor detrás de la catedral, el humo que se lo come y las brasas que caen hacia lo hondo */
vec3 cielo(vec2 u) { float y = (uMarco.y - u.y) / uMarco.z, x = (u.x - uMarco.x) * uAsp / uMarco.z; float t = uT; vec2 q = vec2(x * .8, y * 1.5); float n = fb(q * 1.25 + vec2(t * .021, -t * .045)), m = fb(q * 3.3 + vec2(-t * .03, -t * .08) + n * 2.4); float X = x + .56, g = exp(-X * X * 1.5 - max(y - .1, 0.) * 1.9), l = .86 + .14 * rn(vec2(t * 2.7, 4.)) + .08 * rn(vec2(t * 8.1, 9.));
  vec3 c = vec3(.66, .105, .012) * g * (.05 + 3.2 * n * n * n) * l + vec3(.10, .005, .002) * exp(-x * x * .20 - max(y, 0.) * 1.7) * (.05 + m * m); c *= 1. - .55 * smoothstep(.45, .75, m) * smoothstep(.05, .5, y);
  if (uAura > .003) { /* el incendio se le para detrás: contra eso se recorta */ vec2 k = vec2(x, y - .52); float d = length(k * vec2(1., 1.15)), len = fb(vec2(atan(k.x, -k.y) * 3.2 + 9., d * 2.6 + t * .55)), au = exp(-d * d * 5.5) * (.35 + 1.5 * len * len) + exp(-pow((d - .40) / .16, 2.)) * smoothstep(.42, .78, len) * .9; c += mix(vec3(.62, .050, .006), vec3(1.25, .30, .03), smoothstep(.3, .9, au)) * au * uAura * l * .85; }
  c += vec3(.085, .215, .42) * (lanceta(vec2(x + 1.26 + (y - .5) * .20, y - .34), 1.) + lanceta(vec2(x + 1.125 + (y - .5) * .20, y - .34), 5.)); /* la ventana rota de allá arriba: el brillo frío que llevan todos los ojos */
  vec2 e = vec2(x * 13., y * 15. - t * .55 + x * 1.7), i = floor(e), f = fract(e) - .5; float h = h12(i); if (h > .952) { vec2 k = f - (vec2(h12(i + 3.), h12(i + 7.)) - .5) * .7; c += vec3(3.6, 1.05, .14) * exp(-dot(k, k) * 60.) * exp(-y * 1.4) * (.4 + .6 * rn(vec2(t * 4. + h * 90., 1.))); } return c * uArde; }
void main() { ivec2 px = ivec2(gl_FragCoord.xy); float d = texelFetch(uD, px, 0).r; vec3 c = cielo(vUv);
  if (d < 1.) { /* la catedral trae pintado su propio incendio; los vitrales, a esta distancia, son brasa y nada más */ vec4 A = texelFetch(uG0, px, 0), C = texelFetch(uG2, px, 0); vec3 a = lin(A.rgb); float br = C.b, vi = max(step(.5, max(A.r, max(A.g, A.b))) * step(.18, br), step(A.g * 1.4, A.b) * step(.08, br)); vec3 fu = mix(vec3(1., .22, .02), vec3(1., .62, .16), smoothstep(.2, .6, br)); c = (mix(a * (br * 5.2), fu * (.35 + br * 4.2), vi) + a * vec3(.05, .025, .03)) * uArde; }
  o = vec4(max(c, 0.), 1.); }`;

export class Espejo {
  salida: { value: T.Texture | null } = { value: null }; private g!: T.WebGLRenderTarget; private h!: T.WebGLRenderTarget; private m: T.RawShaderMaterial; private P = new Pases(); private esc = new T.Scene(); private brillo = new T.Scene(); cam = new T.PerspectiveCamera(34, 16 / 9, 0.3, 900); cat: Catedral3D | null = null; el: Parado; private w = 0; private al = 0; private yo = 0; private fuegos: T.Mesh | null = null; private gf: T.InstancedBufferGeometry | null = null;
  /** dónde está él: 0 nadie; 1 lejos ... 5 encima. Lo que se ve persigue esto solo cuando la sangre está movida */ etapa = 0; private z = 60; private gx = 0; private gy = 0; private qx = 0; private qy = 0; /** hacia dónde mira: se vuelve muy despacio */ mira(x: number, y: number) { this.qx = x; this.qy = y; } /** cuánto hace que está ahí */ private ahi = 0; /** cuánto arde lo de allá */ arde = 1;
  /** el de la máscara clavada (nada: el de antes) */ cl: Clavado | null = null;
  constructor(uT: { value: number }, private altar: Altar, suena: Suena = () => {}) {
    this.m = pleno(F_LUZ, { uG0: { value: null }, uG1: { value: null }, uG2: { value: null }, uD: { value: null }, uT, uAsp: { value: 1.78 }, uArde: { value: 1 }, uAura: { value: 0 }, uMarco: { value: new T.Vector4(0.5, 0.65, 0.54, 0) } }); this.brillo.add(altar.llamasE, altar.ceraE); this.esc.matrixWorldAutoUpdate = false; this.el = new Parado(this.P, uT, this.m.uniforms.uArde as any); if (!(globalThis as any).__paradoViejo) this.cl = new Clavado(this.P, uT, this.m.uniforms.uArde as any, calidad.movil, suena);
  }
  materiales() { return [this.m]; } get escena() { return this.esc; }
  /** Trae lo que falta: la catedral (51 KB). Entra cuando llega. */
  async trae(raiz: string) { try { const c = await Catedral3D.trae(raiz + 'catedral.bin', 0, 0, 0, 1, 0); this.cat = c; c.o.matrixAutoUpdate = false; this.esc.add(c.o); this.encuadra(); this.prende(); } catch (e) { console.warn('sin catedral', e); } }
  mide(w: number, h: number, marco: { cx: number; hor: number; alto: number }) {
    if (w !== this.w || h !== this.al) { this.w = w; this.al = h; this.g?.dispose(); this.h?.dispose(); const o = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false } as const; this.g = new T.WebGLRenderTarget(w, h, { ...o, count: 3, type: T.UnsignedByteType, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }); this.h = new T.WebGLRenderTarget(w, h, { ...o, minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType, depthBuffer: false }); const u = this.m.uniforms; u.uG0.value = this.g.textures[0]; u.uG1.value = this.g.textures[1]; u.uG2.value = this.g.textures[2]; u.uD.value = this.g.depthTexture; this.salida.value = this.h.texture; if (!this.cl) this.el.mide(w, h); }
    const u = this.m.uniforms; u.uAsp.value = w / h; u.uMarco.value.set(marco.cx, marco.hor, marco.alto, 0); this.marco = marco; if (this.cl) { /* (fuera de la pila no se ve nada: no se pinta) */ const m = marco.alto * 0.14, y0 = Math.max(0, Math.floor((marco.hor - marco.alto - m) * h)), y1 = Math.min(h, Math.ceil((marco.hor + m) * h)); for (const t of [this.g, this.h]) { t.scissor.set(0, y0, w, y1 - y0); t.scissorTest = true; } } this.encuadra();
  }
  /** Al hundirse la vista se ve todo lo de allá, no solo lo que cabe en la pila. */
  entero(si: boolean) { if (this.cl && this.g) this.g.scissorTest = this.h.scissorTest = !si; }
  get altoPila() { return this.marco.alto; }
  private marco = { cx: 0.5, hor: 0.65, alto: 0.54 };
  /** La cámara de allá: a la altura de sus ojos, con el horizonte puesto donde va la cara. Y la catedral, colgada del borde. */
  private encuadra() {
    const c = this.cam, M = this.marco; c.fov = 34; c.aspect = this.w / Math.max(1, this.al); c.near = 0.3; c.far = 900; c.position.set(0, OJOS * METRO, 0); c.rotation.set(0, 0, 0); c.updateProjectionMatrix(); const cara = M.hor - M.alto * 0.47; c.projectionMatrix.elements[9] = -(cara * 2 - 1); c.projectionMatrix.elements[8] = -(M.cx * 2 - 1); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(true);
    if (this.cat) { const D = 330, pu = Math.tan((17 * Math.PI) / 180) * D * 2, al = pu * M.alto * 0.76, k = al / 92, y0 = c.position.y + ((M.hor - 0.125 * M.alto - 0.5) * 2 - (cara * 2 - 1)) * pu * 0.5; /* (dada vuelta y colgada: el pie debajo del borde de allá, las torres hacia lo hondo; corrida a un lado para que él no la tape) */ const m = new T.Matrix4().makeTranslation(-pu * M.alto * 0.56, y0, -D).multiply(new T.Matrix4().makeScale(k, -k, k)).multiply(new T.Matrix4().makeRotationY(-0.30)).multiply(new T.Matrix4().makeTranslation(3, 0, 22)); this.cat.o.matrix.copy(m); this.cat.o.matrixWorld.copy(m); for (const q of this.cat.o.children) { q.updateMatrix(); q.matrixWorld.multiplyMatrices(m, q.matrix); } this.kc = k; this.prende(); }
  }
  private kc = 0.3;
  /** Las llamas que se la comen (las del juego, dadas vuelta). */
  private prende() {
    if (!this.cat) return; if (!this.gf) { const g = (this.gf = new T.InstancedBufferGeometry()); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1)); g.setAttribute('sitio', new T.InstancedBufferAttribute(new Float32Array(FUEGOS.length * 4), 4)); g.setAttribute('cual', new T.InstancedBufferAttribute(new Float32Array(FUEGOS.length * 4), 4)); g.instanceCount = FUEGOS.length; const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_FUEGO, fragmentShader: F_FUEGO, uniforms: { uT: this.m.uniforms.uT, uArde: this.m.uniforms.uArde }, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }); this.fuegos = new T.Mesh(g, m); this.fuegos.frustumCulled = false; }
    const a = this.gf.getAttribute('sitio') as T.InstancedBufferAttribute, b = this.gf.getAttribute('cual') as T.InstancedBufferAttribute; FUEGOS.forEach(([x, y, z, r], i) => { const p = this.cat!.punto(x, y, z); a.setXYZW(i, p.x, p.y, p.z, r * this.kc); b.setXYZW(i, (i * 0.37) % 1, 0, 1, 0); }); a.needsUpdate = b.needsUpdate = true;
  }
  private uf = new T.Scene();
  /** Un paso. `calma`: 0 recién movida, 1 un espejo. Él nunca se mueve a la vista: cambia de sitio cuando las ondas lo tapan. */
  paso(dt: number, calma: number) { if (this.cl) { const c = this.cl; c.etapa = this.etapa; c.mira(this.qx, this.qy); c.paso(dt, calma < 0.42); this.m.uniforms.uArde.value = this.arde; this.m.uniforms.uAura.value = c.peso; return; } this.ahi += dt; this.yo += dt; const E = [60, 19, 13.5, 8.2, 5.2, 3.6], z = E[Math.max(0, Math.min(5, this.etapa))]; if ((calma < 0.42 || this.etapa === 0) && z !== this.z) { this.z = z; this.ahi = 0; this.gx = this.gy = 0; } { const v = 0.11 * dt, a = this.qx - this.gx, b = this.qy - this.gy; this.gx += Math.max(-v, Math.min(v, a * dt * 0.9)); this.gy += Math.max(-v, Math.min(v, b * dt * 0.9)); } this.m.uniforms.uArde.value = this.arde; }
  pinta(r: T.WebGLRenderer, camReal: T.Camera) {
    r.setRenderTarget(this.g); r.setClearColor(0x000000, 0); r.clear(true, true); r.render(this.esc, this.cam); this.P.lleno(r, this.m, this.h); r.setRenderTarget(this.h); if (this.fuegos && this.arde > 0.02) { if (this.fuegos.parent !== this.uf) this.uf.add(this.fuegos); r.render(this.uf, this.cam); }
    if (this.cl) { if (!this.listoEl) { this.listoEl = true; this.cl.alista(r, this.h); } this.cl.pinta(r, this.h, this.cam, this.al, this.marco.alto); } else if (this.z < 50) this.el.pinta(r, this.h, this.cam, this.z, { lejos: Math.min(0.9, Math.max(0, (this.z - 5) / 30)), raja: Math.max(0.16, Math.min(1, 1.18 - this.z / 11)), baja: Math.min(1, this.ahi / 7), giro: this.gx, alza: this.gy, aire: Math.sin(this.yo * 1.35) }); else if (!this.listoEl) { this.listoEl = true; this.el.alista(r); }
    r.setRenderTarget(this.h); r.render(this.brillo, camReal); r.setRenderTarget(null);
  }
  private listoEl = false;
  /** (el laboratorio: la lámina sola, sin sangre) */ ver(r: T.WebGLRenderer) { const m = pleno(`${CAB} layout(location = 0) out vec4 o; uniform sampler2D uH; void main() { vec3 c = texture(uH, vUv).rgb; o = vec4(pow(c / (1. + c * .6), vec3(1. / 2.2)), 1.); }`, { uH: { value: this.h.texture } }); this.P.lleno(r, m, null); m.dispose(); }
  tira() { this.g?.dispose(); this.h?.dispose(); this.m.dispose(); this.gf?.dispose(); (this.fuegos?.material as T.Material | undefined)?.dispose(); if (this.cat) { for (const q of this.cat.o.children) (q as T.Mesh).geometry.dispose(); } this.el.tira(); this.cl?.tira(); void this.altar; }
}
/** Por dónde arde (metros de la portada: a lo ancho, a lo alto, hacia el fondo; y el tamaño). */
const FUEGOS: [number, number, number, number][] = [[-10.6, 63, 4.6, 11], [-8, 62, 6, 7], [-13.4, 62, 3, 6], [0, 37, 20, 8], [-3, 37, 29, 10], [2, 37, 38, 9], [-1, 37, 49, 8], [3, 37, 12, 5], [-6, 30, 12, 5], [0, 1, -3, 5]];
const V_FUEGO = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in vec4 sitio, cual; out vec2 vU; flat out vec4 vQ; void main() { vU = position.xy; vQ = cual; vec3 w = sitio.xyz + vec3(position.x * sitio.w * .62, -position.y * sitio.w * 1.5, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const F_FUEGO = /* glsl */ `precision highp float; in vec2 vU; flat in vec4 vQ; uniform float uT, uArde; layout(location = 0) out vec4 o;
${RUIDO_GLSL}
void main() { float t = uT, f = vQ.x * 31.; vec2 u = vU; float n = rn(vec2(u.x * 2.3 + f, u.y * 2.6 - t * 2.1)) * .6 + rn(vec2(u.x * 5.3 + f, u.y * 5.1 - t * 4.1)) * .4, mz = (rn(vec2(u.y * 2.4 + f, t * 1.7)) - .5) * .9 * u.y, an = 1. - abs(u.x + mz) * (1. + .6 * u.y); float k = an * 1.1 - u.y * 1.05 + (n - .5) * 1.5 * (.25 + u.y) + .08; k *= smoothstep(1., .78, abs(u.x)) * smoothstep(-.02, .08, u.y); if (k < .12) discard; vec3 c = mix(vec3(.9, .10, .01), vec3(2.6, .82, .09), smoothstep(.12, .45, k)); c = mix(c, vec3(3.6, 2.2, .7), smoothstep(.45, .85, k)); float a = smoothstep(.12, .3, k); o = vec4(c * a * uArde, a); }`;
