// Qué se ve y qué tapa un muro, preguntado a la tarjeta y sin esperarla (31 dic 2026). Para que alguien se asome de verdad por el borde de una columna hay que saber qué lo tapa de lo que hay en pantalla, sea columna, estatua, puerta o
// roca, y eso no lo sabe ninguna lista: lo sabe la hondura del cuadro que se acaba de pintar. Acá se achica esa lámina, se pide sin frenar nada (llega unos cuadros después) y se le pregunta por puntos del mundo.
// La usa el que te estudia (estudia3d.ts). Sirve igual para cualquiera que se esconda. Con la tarjeta reiniciada o sin respuesta, `d` queda en null y quien pregunta espera.
import * as T from 'three';
import type { Pintor } from './luz';

/** Cada cuántos puntos del dibujo se toma uno. */ const PASO = 4;
const VS = 'precision highp float; in vec3 position; void main() { gl_Position = vec4(position.xy, 0., 1.); }', FS = `precision highp float; precision highp int; uniform highp sampler2D uD; uniform float uK; layout(location = 0) out vec4 o;
void main() { ivec2 t = textureSize(uD, 0), p = min(ivec2(gl_FragCoord.xy * uK), t - 1); float d = min(texelFetch(uD, p, 0).r, .9999999); vec4 e = fract(d * vec4(1., 255., 65025., 16581375.)); o = e - e.yzww * vec4(1. / 255., 1. / 255., 1. / 255., 0.); }`;

export class Tapa3D {
  /** lo último que contestó: los puntos, su medida, la cámara con que se pintó y a qué hora del mundo (lo quieto no se mueve: mientras la vista no se corra mucho, sigue valiendo) */ d: { px: Uint8Array; w: number; h: number; vp: Float32Array; lejos: number; t: number; /** dónde estaba la vista */ cx: number; cy: number } | null = null; pidiendo = false;
  private rt: T.WebGLRenderTarget | null = null; private m: T.RawShaderMaterial | null = null; private esc = new T.Scene(); private cam = new T.Camera(); private muerta = false;
  /** Pide lo que se ve en el último cuadro pintado. */
  pide(p: Pintor, t: number, cx = 0, cy = 0): void {
    const u = (p as any).u, tex = u?.uD?.value as T.Texture | undefined; if (this.pidiendo || this.muerta || !tex || !p.w) return; const k = PASO * Math.max(1, p.fino), w = Math.max(8, Math.floor(p.w / k)), h = Math.max(8, Math.floor(p.h / k));
    if (!this.m) { this.m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: FS, uniforms: { uD: { value: null }, uK: { value: k } }, depthTest: false, depthWrite: false }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const q = new T.Mesh(g, this.m); q.frustumCulled = false; this.esc.add(q); }
    if (!this.rt || this.rt.width !== w || this.rt.height !== h) { this.rt?.dispose(); this.rt = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false, depthBuffer: false }); }
    const r = p.r, vp = new Float32Array(((p as any).vp as T.Matrix4).elements), n = u.uNF.value as T.Vector2; this.m.uniforms.uD.value = tex; this.m.uniforms.uK.value = k; r.setRenderTarget(this.rt); r.render(this.esc, this.cam); r.setRenderTarget(null); this.m.uniforms.uD.value = null;
    const px = new Uint8Array(w * h * 4); this.pidiendo = true; r.readRenderTargetPixelsAsync(this.rt, 0, 0, w, h, px).then(() => { if (!this.muerta) this.d = { px, w, h, vp, lejos: Math.max(1, n.y - n.x), t, cx, cy }; }).catch(() => { /* la tarjeta se reinició: ya se volverá a pedir */ }).finally(() => { this.pidiendo = false; });
  }
  /** Un punto del mundo: -1 fuera de la pantalla, 0 se ve, y si algo lo tapa, a cuántas celdas por delante está. */
  ve(x: number, y: number, z: number): number {
    const d = this.d; if (!d) return -1; const m = d.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15], X = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, Y = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, Z = ((m[2] * x + m[6] * y + m[10] * z + m[14]) / w) * 0.5 + 0.5; if (X <= -1 || X >= 1 || Y <= -1 || Y >= 1) return -1;
    const o = (Math.min(d.h - 1, Math.floor((Y * 0.5 + 0.5) * d.h)) * d.w + Math.min(d.w - 1, Math.floor((X * 0.5 + 0.5) * d.w))) * 4, q = (d.px[o] + d.px[o + 1] / 255 + d.px[o + 2] / 65025 + d.px[o + 3] / 16581375) / 255, g = (Z - q) * d.lejos; return g > 0.55 ? g : 0;
  }
  /** Un cuerpo de pie en (x, z) con el piso en `y`: qué parte se ve (0 a 1; 2 si se sale de la pantalla) y a cuántas celdas, por lo común, está lo que lo tapa. `alto` y `ancho` en celdas. */
  cuerpo(x: number, y: number, z: number, alto = 4, ancho = 0.42): [number, number] { let ven = 0, n = 0, s = 0; for (let i = 0; i < 5; i++) for (const e of [-1, -0.5, 0, 0.5, 1]) { const g = this.ve(x + e * ancho * 0.7071, y + alto * (0.1 + i * 0.2), z - e * ancho * 0.7071); if (g < 0) return [2, 0]; n++; if (g === 0) ven++; else s += g; } return [ven / n, n > ven ? s / (n - ven) : 0]; }
  tira(): void { this.muerta = true; this.d = null; this.rt?.dispose(); this.m?.dispose(); this.rt = null; }
}
