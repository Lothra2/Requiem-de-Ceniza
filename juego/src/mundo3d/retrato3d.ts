// Un cuerpo del mundo en 3D pintado aparte, de cerca y con luz de retrato: el muñeco del inventario (muneco3d.ts) y los héroes de la pantalla de elegir. Es el mismo modelo, con la misma ropa y los mismos movimientos que en el
// juego, vivo: gira de a poco, respira, hace lo suyo. Se pinta chico en la misma tarjeta del mundo y se trae al lienzo sin esperarla (lectura en diferido), así nunca frena el cuadro.
import * as T from 'three';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import type { Vestido } from './ropa3d';
import { empuna } from './armas3d';
import { comunes } from './materia';

const TRI = new T.BufferGeometry(); TRI.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const V = /* glsl */ `precision highp float; in vec3 position; out vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
/** La luz: una llama grande arriba a la izquierda (con su sombra), un filo frío atrás a la derecha, un relleno bajo, y un cuarto en penumbra que el metal refleja. Al final, pocos tonos con trama, como el mundo. */
const F = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow; in vec2 vUv; layout(location = 0) out vec4 o;
uniform sampler2D uG0, uG1, uG2, uD; uniform sampler2DShadow uS; uniform mat4 uSM, uInv; uniform vec3 uV, uLk, uCk, uLr, uCr, uLf, uCf; uniform vec2 uTam; uniform float uExp, uLat, uTrama;
const float B4[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.); float trama(ivec2 q) { q &= 3; return (B4[q.y * 4 + q.x] + .5) / 16.; }
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; } float ggx(float nh, float a) { float q = nh * nh * (a * a - 1.) + 1.; return a * a / (3.1416 * q * q); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
vec3 lugar(vec2 uv, float d) { vec4 q = uInv * vec4(vec3(uv, d) * 2. - 1., 1.); return q.xyz / q.w; }
float sombra(vec3 P, vec3 n, float tr) { vec4 q = uSM * vec4(P + n * .05, 1.); vec3 c = q.xyz * .5 + .5; float s = 0., a = tr * 6.2831; for (int i = 0; i < 6; i++) { float r = (float(i) + .5) / 6., an = a + float(i) * 2.399; s += textureLod(uS, vec3(c.xy + vec2(cos(an), sin(an)) * sqrt(r) * .0065, c.z - .0016), 0.); } return s / 6.; }
/* el cuarto: lo que un metal ve alrededor */
vec3 cuarto(vec3 R, float asp) { float s = mix(26., 3., asp); vec3 c = mix(vec3(.030, .026, .026), vec3(.075, .072, .082), R.y * .5 + .5); c += uCk * .30 * pow(max(dot(R, uLk), 0.), s); c += uCr * .34 * pow(max(dot(R, uLr), 0.), s * .7); c += uCf * .22 * pow(max(dot(R, uLf), 0.), s * .5); return c; }
vec3 acaba(vec3 c, ivec2 px) { c = pow(aces(c * uExp), vec3(1. / 2.2)); float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, 1.07); c = mix(c, c * c * (3. - 2. * c), .32); c = max(c - .010, 0.) / .990; if (uTrama > 0.) { float t = trama(px) - .5, L = max(max(c.r, c.g), c.b), q = floor(L * 30. + t * uTrama + .5) / 30.; c *= L > .001 ? q / L : 0.; } return clamp(c, 0., 1.); }
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy); float d = texelFetch(uD, px, 0).r, tr = trama(px); vec3 brillo = vec3(0.);
  /* lo que brilla (la gema, el farol, los frascos) deja su halo alrededor */
  for (int i = 0; i < 20; i++) { float r = sqrt((float(i) + .5) / 20.), an = float(i) * 2.399 + tr * .9; ivec2 q = clamp(px + ivec2(vec2(cos(an), sin(an)) * r * uTam.y * .055), ivec2(0), ivec2(uTam) - 1); if (texelFetch(uD, q, 0).r < 1.) { float e = texelFetch(uG2, q, 0).b; if (e > .08) brillo += lin(texelFetch(uG0, q, 0).rgb) * e * (1. - r) * (1. - r); } }
  brillo *= .62 * uLat;
  if (d >= 1.) { vec3 c = acaba(brillo, px); float a = max(c.r, max(c.g, c.b)); o = a > .03 ? vec4(c / max(a, .001), a) : vec4(0.); return; }
  vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0); vec3 n = normalize(B.xyz * 2. - 1.), P = lugar(vUv, d), alb = lin(A.rgb); alb /= 1. + max(alb.r, max(alb.g, alb.b)) * .45; float asp = clamp(A.a, .08, 1.), metal = C.r, pasa = C.g, ao = B.a, al = asp * asp;
  { float oc = 0.; for (int i = 0; i < 8; i++) { float r = (float(i) + .6) / 8., an = tr * 6.2831 + float(i) * 2.399; ivec2 q = clamp(px + ivec2(vec2(cos(an), sin(an)) * r * uTam.y * .030), ivec2(0), ivec2(uTam) - 1); vec3 Q = lugar((vec2(q) + .5) / uTam, texelFetch(uD, q, 0).r) - P; float l = length(Q); oc += max(dot(Q / max(l, .01), n) - .12, 0.) * smoothstep(1.2, .1, l); } ao *= 1. - clamp(oc / 8. * 2.2, 0., .75); }
  vec3 f0 = mix(vec3(.040), alb, metal), dif = alb * (1. - metal), E = mix(vec3(.050, .042, .040), vec3(.115, .120, .145), n.y * .5 + .5) * ao, S = vec3(0.); float s = sombra(P, n, tr);
  { float nl = dot(n, uLk), k = max(nl * .92 + .08, 0.) + pasa * max(-nl * .5 + .15, 0.); E += uCk * k * s; vec3 H = normalize(uLk + uV); S += uCk * s * max(nl, 0.) * min(ggx(max(dot(n, H), 0.), max(al, .014)) * .25, 5.) * (f0 + (1. - f0) * pow(1. - max(dot(uV, H), 0.), 5.)); }
  { float nl = dot(n, uLr), k = max(nl, 0.); E += uCr * k * ao; vec3 H = normalize(uLr + uV); S += uCr * k * min(ggx(max(dot(n, H), 0.), max(al, .02)) * .25, 5.) * (f0 + (1. - f0) * pow(1. - max(dot(uV, H), 0.), 5.)); }
  E += uCf * max(dot(n, uLf) * .7 + .3, 0.) * ao;
  { vec3 R = reflect(-uV, n); float fr = pow(1. - max(dot(n, uV), 0.), 5.); S += cuarto(R, asp) * (f0 + (max(vec3(1. - asp), f0) - f0) * fr) * mix(.55, 2.6, metal) * ao; }
  vec3 col = dif * E + S; col += alb * C.b * 6. * uLat + brillo; o = vec4(acaba(col, px), 1.);
}`;

const dir = (az: number, el: number) => new T.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
export class Retrato3D {
  cv = document.createElement('canvas'); c: Cuerpo; /** hacia dónde mira (45° de frente) y hacia dónde va girando */ giro = Math.PI / 4; meta = Math.PI / 4; /** dónde quedan los pies en el lienzo */ ax = 0; ay = 0; K = 2; listo = false; /** lo que brilla: 0 apagado */ late = 1;
  private x: CanvasRenderingContext2D; private esc = new T.Scene(); private escS = new T.Scene(); private cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 90); private camS = new T.OrthographicCamera(-3.4, 3.4, 3.4, -3.4, 1, 60); private g: T.WebGLRenderTarget | null = null; private sal: T.WebGLRenderTarget | null = null; private som: T.WebGLRenderTarget; private m: T.RawShaderMaterial; private pleno = new T.Scene(); private cam0 = new T.Camera(); private gem: T.Mesh; private w = 0; private h = 0; private leyendo = false; private buf = new Uint8Array(0); private reposo = 6; private gesto = ''; private reloj = 0; private nivel: number;
  constructor(private r: T.WebGLRenderer, md: Modelo, op: { ropa?: boolean; talla?: number; nivel?: number } = {}) {
    this.x = this.cv.getContext('2d')!; this.c = new Cuerpo(md, { ropa: op.ropa, talla: op.talla ?? 1 }); this.nivel = op.nivel ?? 2; this.c.o.frustumCulled = false; this.c.o.geometry = vestida(md, this.nivel, 0xffffffff); this.esc.add(this.c.o); this.esc.matrixWorldAutoUpdate = false; this.gem = new T.Mesh(this.c.o.geometry, this.c.s); this.gem.frustumCulled = false; this.gem.matrixAutoUpdate = false; this.escS.add(this.gem); this.escS.matrixWorldAutoUpdate = false;
    const d = new T.DepthTexture(1024, 1024, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; this.som = new T.WebGLRenderTarget(1024, 1024, { format: T.RedFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false, depthTexture: d });
    const a = Math.PI / 4, e = 0.16, v = dir(a, e), Lk = dir(a - 0.78, 0.72); this.m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V, fragmentShader: F, depthTest: false, depthWrite: false, uniforms: { uG0: { value: null }, uG1: { value: null }, uG2: { value: null }, uD: { value: null }, uS: { value: d }, uSM: { value: new T.Matrix4() }, uInv: { value: new T.Matrix4() }, uV: { value: v }, uLk: { value: Lk }, uCk: { value: new T.Vector3(2.55, 1.84, 1.2) }, uLr: { value: dir(a + 2.35, 0.42) }, uCr: { value: new T.Vector3(1.15, 1.75, 2.9) }, uLf: { value: dir(a + 0.7, -0.05) }, uCf: { value: new T.Vector3(0.30, 0.24, 0.23) }, uTam: { value: new T.Vector2(1, 1) }, uExp: { value: 1.22 }, uLat: { value: 1 }, uTrama: { value: 1 } } });
    const p = new T.Mesh(TRI, this.m); p.frustumCulled = false; this.pleno.add(p); this.pleno.matrixWorldAutoUpdate = false;
    this.cam.position.copy(v).multiplyScalar(45); this.camS.position.copy(Lk).multiplyScalar(30);
  }
  get u() { return this.m.uniforms; }
  viste(v: Vestido) { const c = this.c, md = c.md; c.u.uGrupos.value = v.grupos; c.u.uGrupos2.value = v.grupos2; if (c.u.uTela) for (let i = 0; i < 32; i++) c.u.uTela.value[i].fromArray(v.tintes, i * 4); this.gem.geometry = c.o.geometry = vestida(md, this.nivel, v.grupos, v.grupos2); const a = empuna(c, v.arma, this.nivel); if (a !== this.arm) { this.gemA?.removeFromParent(); this.gemA = null; this.arm = a; if (a) { this.gemA = new T.Mesh(a.L.gs, c.s); this.gemA.frustumCulled = false; this.gemA.matrixAutoUpdate = false; this.escS.add(this.gemA); a.o.frustumCulled = false; a.sola(); } } }
  /** lo que lleva en la mano (armas3d.ts) y su sombra */ arm: ReturnType<typeof empuna> = null; private gemA: T.Mesh | null = null; private uT0 = -1;
  /** `K`: cuántos puntos del dibujo por cada punto de su tamaño en el juego. `w` y `h`, el cuadro; `pie`, cuánto queda debajo de los pies. */
  tamano(K: number, w: number, h: number, pie: number) {
    w = Math.max(8, Math.round(w)); h = Math.max(8, Math.round(h)); const e = 1 / (19.596 * K), mw = (w / 2) * e, mh = (h / 2) * e, cy = mh - pie * e, C = this.cam; C.left = -mw; C.right = mw; C.top = mh; C.bottom = -mh; const v = this.m.uniforms.uV.value as T.Vector3; C.position.set(v.x * 45, v.y * 45 + cy, v.z * 45); C.lookAt(0, cy, 0); C.updateProjectionMatrix(); C.updateMatrixWorld(true); const S = this.camS, L = this.m.uniforms.uLk.value as T.Vector3; S.position.set(L.x * 30, L.y * 30 + 2, L.z * 30); S.lookAt(0, 2, 0); S.updateMatrixWorld(true); S.updateProjectionMatrix();
    this.K = K; this.ax = Math.round(w / 2); this.ay = h - Math.round(pie); if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.g?.dispose(); this.sal?.dispose(); this.cv.width = w; this.cv.height = h; this.listo = false; this.buf = new Uint8Array(w * h * 4);
    const o = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false } as const; this.g = new T.WebGLRenderTarget(w, h, { ...o, count: 3, type: T.UnsignedByteType, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }); this.sal = new T.WebGLRenderTarget(w, h, { ...o, type: T.UnsignedByteType, depthBuffer: false }); const u = this.m.uniforms; u.uG0.value = this.g.textures[0]; u.uG1.value = this.g.textures[1]; u.uG2.value = this.g.textures[2]; u.uD.value = this.g.depthTexture; u.uTam.value.set(w, h);
  }
  /** Avanza lo suyo (respira, y cada tanto un gesto) y gira de a poco hacia `meta`. */
  vive(dt: number) {
    const c = this.c, md = c.md; let f = this.meta - this.giro; f = Math.atan2(Math.sin(f), Math.cos(f)); this.giro += f * (1 - Math.exp(-9 * dt)); c.giro = this.giro; this.reloj += dt; if (comunes.uT.value === this.uT0) comunes.uT.value += dt; this.uT0 = comunes.uT.value; /* (con el mundo quieto detrás del panel, lo que arde sigue ardiendo) */
    if (this.manda) this.manda(dt); else if (this.gesto) { if (c.acabo) { this.gesto = ''; c.pon('quieto', 0.35); } } else if (this.reposo > 0 && (this.reposo -= dt) <= 0) { const L = ['quieto_2', 'quieto_3', 'quieto_4'].filter((n) => md.clips.has(n)); this.reposo = 9 + Math.random() * 7; if (L.length) { this.gesto = L[Math.floor(Math.random() * L.length)]; c.pon(this.gesto, 0.3); } }
    this.encima?.(dt); c.paso(Math.min(dt, 0.05), { viento: [0.35 + 0.25 * Math.sin(this.reloj * 1.3), 0.2 * Math.sin(this.reloj * 0.9)] });
  }
  /** quién decide qué hace (Thor: inv_amigos.ts), en vez de respirar y cada tanto un gesto. `encima`: lo que se le suma a cualquier movimiento (se mira las manos, sigue con los ojos lo que llevas: inv_gestos.ts) */ manda: ((dt: number) => void) | null = null; encima: ((dt: number) => void) | null = null; get ocupado() { return !!this.gesto; }
  /** Hace un gesto ahora (al ponerse algo, al elegirlo). */
  hace(n: string, mez = 0.2) { if (!this.c.md.clips.has(n)) return false; this.gesto = n; this.c.pon(n, mez); return true; }
  /** Solo los planos, sin luz: los alumbra quien lo llama (la mesa del inventario, con sus cirios). `inversa`: de la pantalla al cuerpo. */
  inversa = new T.Matrix4(); planos(): boolean { if (!this.g) return false; const r = this.r, de = r.getRenderTarget(), orden = r.sortObjects; r.sortObjects = false; this.inversa.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse).invert(); r.setRenderTarget(this.g); r.setClearColor(0x000000, 0); r.clear(true, true); r.render(this.esc, this.cam); r.setRenderTarget(de); r.sortObjects = orden; return (this.listo = true); }
  /** Lo pinta. El lienzo se pone al día cuando la tarjeta termina (uno o dos cuadros después). */
  pinta(/** falso: se queda en la tarjeta (la mesa del inventario lo toma de ahí) */ trae = true): boolean {
    if (!this.g || !this.sal || this.leyendo) return false; const r = this.r, antes = r.getRenderTarget(), orden = r.sortObjects, u = this.m.uniforms; r.sortObjects = false; u.uLat.value = this.late; u.uInv.value.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse).invert(); u.uSM.value.multiplyMatrices(this.camS.projectionMatrix, this.camS.matrixWorldInverse);
    r.setRenderTarget(this.som); r.clear(true, true); r.render(this.escS, this.camS); r.setRenderTarget(this.g); r.setClearColor(0x000000, 0); r.clear(true, true); r.render(this.esc, this.cam); r.setRenderTarget(this.sal); r.render(this.pleno, this.cam0); r.setRenderTarget(antes); r.sortObjects = orden; if (!trae) return (this.listo = true);
    this.leyendo = true; const w = this.w, h = this.h, B = this.buf; const pone = () => { this.leyendo = false; if (w !== this.w || h !== this.h) return; const I = this.x.createImageData(w, h), D = I.data; for (let y = 0; y < h; y++) D.set(B.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); this.x.putImageData(I, 0, 0); this.listo = true; };
    r.readRenderTargetPixelsAsync(this.sal, 0, 0, w, h, B).then(pone).catch(() => { this.leyendo = false; }); return true;
  }
  tira() { this.g?.dispose(); this.sal?.dispose(); this.som.dispose(); this.m.dispose(); this.c.tira(); }
}
