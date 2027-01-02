// El desenfoque de una toma de película: lo que está a la distancia del foco se ve nítido, lo de más cerca y lo de más lejos se va. Es lo último que se pinta de lo que flota (`humo`): copia el cuadro a la mitad, lee la hondura de la escena y junta puntos en espiral donde
// toca. Lo nítido no se toca (sale tal cual), así que el acabado de siempre queda entero en quien importa. Dos láminas. Nada de esto corre jugando.
//   const e = enfoca(); e.pon(pintor, camara, celdas, cuanto);   en cada cuadro de la toma.   e.quita() al terminar.   `__sinFoco3` lo apaga.
import * as T from 'three';
import { calidad, type Pintor } from './luz';

const V = /* glsl */ `in vec3 position; out vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
const F = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 v; out vec4 o; uniform sampler2D uC, uD; uniform vec4 uF; /* foco, cuanto, radio en puntos, alto */ uniform vec2 uZ, uP;
float lejos(vec2 q) { float d = texture(uD, q).r * 2. - 1.; return uZ.x / (d + uZ.y); }
/* cuanto se va cada punto: negativo lo de cerca, positivo lo de lejos */ float cir(float d) { return clamp((d - uF.x) / max(d, .3) * uF.y, -1., 1.); }
void main() {
  float c0 = cir(lejos(v)), a0 = smoothstep(.10, .55, abs(c0)); vec3 s = texture(uC, v).rgb; float w = 1., cerca = 0.; float az = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * .3;
  for (int i = 1; i <= TAPS; i++) { float r = sqrt(float(i) / float(TAPS)), a = float(i) * 2.39996 + az; vec2 q = v + vec2(cos(a), sin(a)) * r * uF.z * uP; float c = cir(lejos(q)), m = c < 0. ? smoothstep(r - .25, r + .05, -c * 1.15) : smoothstep(r - .25, r + .05, min(abs(c), max(abs(c0), .0)) * 1.15 + step(.98, abs(c0)) * .0); vec3 k = min(texture(uC, q).rgb, vec3(24.)); s += k * m; w += m; if (c < 0.) cerca += m; }
  float al = max(a0, smoothstep(.12, .5, cerca / float(TAPS) * 1.6)); if (al < .01) discard; o = vec4(s / w, al);
}`;
const TRI = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
export class Enfoque {
  private m: T.Mesh; private copia: T.WebGLRenderTarget | null = null; private u = { uC: { value: null as T.Texture | null }, uD: { value: null as T.Texture | null }, uF: { value: new T.Vector4(10, 0, 8, 1) }, uZ: { value: new T.Vector2() }, uP: { value: new T.Vector2() } };
  constructor() {
    this.m = new T.Mesh(TRI, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V, fragmentShader: F, defines: { TAPS: calidad.movil ? 14 : 26 }, uniforms: this.u as any, depthTest: false, depthWrite: false, transparent: true })); this.m.frustumCulled = false; this.m.renderOrder = 9990;
    this.m.onBeforeRender = (r) => {
      const rt = r.getRenderTarget() as T.WebGLRenderTarget | null; if (!rt) return; const w = Math.max(2, rt.width >> 1), h = Math.max(2, rt.height >> 1); if (!this.copia || this.copia.width !== w || this.copia.height !== h) { this.copia?.dispose(); this.copia = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, generateMipmaps: false }); r.initRenderTarget(this.copia); }
      const gl = r.getContext() as WebGL2RenderingContext, pr = r.properties as any, a = pr.get(rt).__webglFramebuffer, b = pr.get(this.copia).__webglFramebuffer; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b); gl.blitFramebuffer(0, 0, rt.width, rt.height, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, a); this.u.uC.value = this.copia.texture; (this.m.material as T.RawShaderMaterial).uniformsNeedUpdate = true;
    };
  }
  pon(P: Pintor, cam: T.PerspectiveCamera, foco: number, cuanto: number) { const g = (P as any).g as T.WebGLRenderTarget | undefined, si = !!g?.depthTexture && cuanto > 0.01 && !(globalThis as any).__sinFoco3; this.m.visible = si; if (!si) return; if (this.m.parent !== P.humo) P.humo.add(this.m); const e = cam.projectionMatrix.elements; this.u.uD.value = g!.depthTexture; this.u.uZ.value.set(e[14], e[10]); this.u.uP.value.set(1 / P.w, 1 / P.h); this.u.uF.value.set(foco, 2.1 * cuanto, Math.max(3, P.h * 0.017), P.h); }
  quita() { this.m.parent?.remove(this.m); (this.m.material as T.Material).dispose(); this.copia?.dispose(); this.copia = null; }
}
export const enfoca = () => new Enfoque();
