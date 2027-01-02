// Las huellas que no se borran (acto 4): todo lo que pisa la nieve queda marcado en la tierra entera, no solo en lo que se ve. La lámina cubre las 64 celdas de alrededor y se repite (como la de la arena, desierto3d.ts), partida en baldosas
// de 8. Cada baldosa guarda su lista de huellas: cuando el que juega se acerca a una que no estaba en la lámina, se limpia y se vuelven a estampar las suyas. Así se camina una hora, se vuelve, y el rastro sigue ahí (y el de los demás).
// Hacia abajo lo hundido (negativo), hacia arriba el labio de nieve que empuja el pie.
import * as T from 'three';
import { calidad } from './luz';

/** bota: suela y taco, con lo que arrastra al salir · pata: redonda con dedos · surco: lo que se arrastró · pie: descalzo, sin hundirse casi · mano: los que gatean */
export const PISA = { bota: 0, pata: 1, surco: 2, pie: 3, mano: 4, pezuna: 5 } as const;
const CEL = 64, LADO = 8, NT = CEL / LADO, TOPE = 760, NADA = -2147483648, clave = (i: number, j: number) => (j + 1024) * 4096 + (i + 1024);
type Libro = Map<number, number[]>;
/** Lo caminado en cada tierra, mientras dure la visita al juego: se sale, se vuelve y está. */
const guardado = new Map<string, Libro>();

export class Rastro {
  static CEL = CEL; rt: T.WebGLRenderTarget; private duenos = new Int32Array(NT * NT).fill(NADA); private esc = new T.Scene(); private cam = new T.Camera(); private g = new T.InstancedBufferGeometry(); private a = new Float32Array(TOPE * 4); private b = new Float32Array(TOPE * 4); private nuevas: number[] = []; private N: number; L: Libro; /** cuántas lleva puestas (las pruebas) */ total = 0;
  constructor(id: string) {
    this.L = guardado.get(id) ?? new Map(); guardado.set(id, this.L); const N = (this.N = calidad.movil ? 1024 : 1536); this.rt = new T.WebGLRenderTarget(N, N, { format: T.RedFormat, type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, generateMipmaps: false, depthBuffer: false });
    this.g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); this.g.setIndex([0, 1, 2, 0, 2, 3]); this.g.setAttribute('va', new T.InstancedBufferAttribute(this.a, 4).setUsage(T.DynamicDrawUsage)); this.g.setAttribute('vb', new T.InstancedBufferAttribute(this.b, 4).setUsage(T.DynamicDrawUsage)); this.g.instanceCount = 0;
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `precision highp float; in vec3 position; in vec4 va, vb; out vec2 vP; flat out vec3 vQ; flat out float vH; void main() { vH = fract(sin(dot(va.xy, vec2(12.9898, 78.233))) * 43758.5453); float c = cos(va.z), s = sin(va.z); vP = position.xy * 1.9; vec2 p = vec2(vP.x * vb.x, vP.y * vb.y); p = vec2(p.x * c + p.y * s, p.y * c - p.x * s); vQ = vec3(va.w, vb.z, vb.w); gl_Position = vec4((va.xy + p) / ${CEL}. * 2. - 1., 0., 1.); }`,
      fragmentShader: /* glsl */ `precision highp float; in vec2 vP; flat in vec3 vQ; flat in float vH; layout(location = 0) out vec4 o;
float el(vec2 p, vec2 c, vec2 r) { return length((p - c) / r); }
void main() { vec2 p = vP; int f = int(vQ.y + .5); float d, cola = 0., h2 = fract(vH * 7.31); p += vec2(sin(p.y * 4.3 + vH * 40.), sin(p.x * 5.1 + h2 * 37.)) * .11; /* (la nieve se desmorona en la orilla: ninguna es un molde) */
  if (f == 0) { d = min(el(p, vec2(.04, .36), vec2(.78 + .16 * vH, .54 + .16 * h2)), el(p, vec2(0., -.58), vec2(.56 + .18 * h2, .36 + .12 * vH))); cola = smoothstep(1.7, .2, el(p, vec2(.3 * (h2 - .5), -1.0 - .3 * vH), vec2(.52 + .2 * h2, .55 + .6 * vH))) * (.16 + .34 * vH); } /* al salir, la punta arrastra un poco de nieve */
  else if (f == 1) { d = el(p, vec2(0., -.28), vec2(.66, .56)); for (int i = 0; i < 4; i++) { float a = (float(i) - 1.5) * .62; d = min(d, el(p, vec2(sin(a) * .74, .18 + cos(a) * .5), vec2(.3, .34))); } }
  else if (f == 2) { vec2 q = abs(p) - vec2(.6, .74); d = length(max(q, 0.)) / .42 + min(max(q.x, q.y), 0.) + .62; }
  else if (f == 3) { d = min(el(p, vec2(.06, .28), vec2(.78, .5)), el(p, vec2(-.02, -.62), vec2(.56, .38))); d = min(d, el(p, vec2(-.1, -.14), vec2(.42, .6))); for (int i = 0; i < 5; i++) { float x = float(i); d = min(d, el(p, vec2(-.62 + x * .32, .98 - x * .1 * x * .22), vec2(i == 0 ? .24 : .16, i == 0 ? .26 : .18))); } }
  else if (f == 4) { d = el(p, vec2(0., -.4), vec2(.7, .6)); for (int i = 0; i < 4; i++) { float a = (float(i) - 1.5) * .36; vec2 u = vec2(sin(a), cos(a)); float l = clamp(dot(p - vec2(0., -.2), u), 0., 1.25); d = min(d, length(p - vec2(0., -.2) - u * l) / .17); } }
  else d = min(el(p, vec2(-.42, .05), vec2(.36, .82)), el(p, vec2(.42, .05), vec2(.36, .82)));
  float hoyo = smoothstep(1.06, .66, d), labio = smoothstep(1.62, 1.16, d) * (1. - hoyo), a = max(hoyo, max(labio * .7, cola)); if (a < .01) discard;
  float v = hoyo > .01 ? mix(.34 * labio, -1., hoyo) : labio > .02 ? .34 : -.3; if (cola > hoyo && cola > labio * .7) v = -.34; o = vec4(v * vQ.x * a, 0., 0., a * min(1., vQ.x * 1.6 + .2)); }` });
    const q = new T.Mesh(this.g, m); q.frustumCulled = false; this.esc.add(q);
  }
  /** Una huella: dónde, hacia dónde (0 mira a +z), medio ancho y medio largo en celdas, cuánto se hunde (0 a 1) y de quién es. */
  pon(x: number, z: number, giro: number, an: number, la: number, f: number, forma = 0): void {
    const r = Math.max(an, la) * 1.9, i0 = Math.floor((x - r) / LADO), i1 = Math.floor((x + r) / LADO), j0 = Math.floor((z - r) / LADO), j1 = Math.floor((z + r) / LADO); this.total++;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = clave(i, j); let l = this.L.get(k); if (!l) this.L.set(k, (l = [])); if (l.length >= TOPE * 7) l.splice(0, 70 * 7); /* (donde se pelea mucho, lo más viejo ya está revuelto) */ l.push(x, z, giro, f, an, la, forma); }
    if (this.nuevas.length < 128 * 7) this.nuevas.push(x, z, giro, f, an, la, forma);
  }
  /** Lo que ya estaba cuando llegaste: se siembra una sola vez por visita (`marca` lo anota). */
  siembra(marca: string, f: () => void): void { const M = this.L as any; M.hechas ??= new Set<string>(); if (M.hechas.has(marca)) return; M.hechas.add(marca); f(); this.nuevas.length = 0; this.duenos.fill(NADA); }
  /** El viento o una nevada tapan lo que había alrededor de un punto. */
  barre(x: number, z: number, r: number, si?: (x: number, z: number) => boolean): void {
    for (let j = Math.floor((z - r) / LADO); j <= Math.floor((z + r) / LADO); j++) for (let i = Math.floor((x - r) / LADO); i <= Math.floor((x + r) / LADO); i++) { const k = clave(i, j), l = this.L.get(k); if (!l?.length) continue; const q: number[] = []; for (let o = 0; o < l.length; o += 7) if (Math.hypot(l[o] - x, l[o + 1] - z) > r || (si && !si(l[o], l[o + 1]))) for (let e = 0; e < 7; e++) q.push(l[o + e]); if (q.length !== l.length) { this.L.set(k, q); const s = ((((j % NT) + NT) % NT) * NT + (((i % NT) + NT) % NT)); if (this.duenos[s] === k) this.duenos[s] = NADA; } }
  }
  /** Las huellas que pasan a menos de `r` de un punto (el que lee rastros, las pruebas): [x, z, giro, hondo, ancho, largo, forma]. */
  cerca(x: number, z: number, r: number): number[][] { const R: number[][] = [], vi = new Set<string>(); for (let j = Math.floor((z - r) / LADO); j <= Math.floor((z + r) / LADO); j++) for (let i = Math.floor((x - r) / LADO); i <= Math.floor((x + r) / LADO); i++) { const l = this.L.get(clave(i, j)); if (l) for (let o = 0; o < l.length; o += 7) if (Math.hypot(l[o] - x, l[o + 1] - z) <= r) { const k = l[o].toFixed(3) + l[o + 1].toFixed(3); if (!vi.has(k)) { vi.add(k); R.push(l.slice(o, o + 7)); } } } return R; }
  private carga(l: number[], de: number, n: number): void { const C = CEL; for (let k = 0; k < n; k++) { const o = (de + k) * 7, i = k * 4; this.a[i] = ((l[o] % C) + C) % C; this.a[i + 1] = ((l[o + 1] % C) + C) % C; this.a[i + 2] = l[o + 2]; this.a[i + 3] = l[o + 3]; this.b[i] = l[o + 4]; this.b[i + 1] = l[o + 5]; this.b[i + 2] = l[o + 6]; this.b[i + 3] = 0; } }
  private pinta(r: T.WebGLRenderer, n: number): void { this.g.instanceCount = n; (this.g.getAttribute('va') as T.BufferAttribute).needsUpdate = true; (this.g.getAttribute('vb') as T.BufferAttribute).needsUpdate = true; r.render(this.esc, this.cam); }
  /** Trae a la lámina las baldosas que faltan alrededor de quien mira (unas pocas por cuadro, las de más cerca primero) y estampa lo nuevo. */
  paso(r: T.WebGLRenderer, hx: number, hz: number): void {
    const falta: [number, number, number, number][] = []; for (let b = 0; b < NT; b++) for (let a = 0; a < NT; a++) { const i = a + NT * Math.round((hx / LADO - 0.5 - a) / NT), j = b + NT * Math.round((hz / LADO - 0.5 - b) / NT), k = clave(i, j); if (this.duenos[b * NT + a] !== k) falta.push([Math.hypot((i + 0.5) * LADO - hx, (j + 0.5) * LADO - hz), i, j, b * NT + a]); }
    if (!falta.length && !this.nuevas.length) return; falta.sort((p, q) => p[0] - q[0]); const antes = r.getRenderTarget(), auto = r.autoClear, rt = this.rt, px = this.N / NT, tope = calidad.movil ? 6 : 12; r.autoClear = false; r.setClearColor(0, 0);
    for (const [, i, j, s] of falta.slice(0, falta.length > 40 ? 64 : tope)) { const a = s % NT, b = Math.floor(s / NT), l = this.L.get(clave(i, j)); rt.scissorTest = true; rt.scissor.set(a * px, b * px, px, px); r.setRenderTarget(rt); r.clear(true, false); this.duenos[s] = clave(i, j); if (!l?.length) continue; const n = Math.min(TOPE, l.length / 7); this.carga(l, l.length / 7 - n, n); /* (las que pisan el borde de la lámina se dan la vuelta: se corren para este lado) */ for (let k = 0; k < n; k++) { const o = k * 4; if (this.a[o] - a * LADO > CEL / 2) this.a[o] -= CEL; else if (a * LADO - this.a[o] > CEL / 2) this.a[o] += CEL; if (this.a[o + 1] - b * LADO > CEL / 2) this.a[o + 1] -= CEL; else if (b * LADO - this.a[o + 1] > CEL / 2) this.a[o + 1] += CEL; } this.pinta(r, n); }
    rt.scissorTest = false; rt.scissor.set(0, 0, this.N, this.N); r.setRenderTarget(rt);
    if (this.nuevas.length) { const Q: number[] = [], l = this.nuevas, C = CEL; for (let o = 0; o < l.length; o += 7) { const i = Math.floor(l[o] / LADO), j = Math.floor(l[o + 1] / LADO), s = (((j % NT) + NT) % NT) * NT + (((i % NT) + NT) % NT); if (this.duenos[s] !== clave(i, j)) continue; const X = ((l[o] % C) + C) % C, Z = ((l[o + 1] % C) + C) % C, R = Math.max(l[o + 4], l[o + 5]) * 1.9; for (const dx of X < R ? [0, C] : X > C - R ? [0, -C] : [0]) for (const dz of Z < R ? [0, C] : Z > C - R ? [0, -C] : [0]) Q.push(X + dx, Z + dz, l[o + 2], l[o + 3], l[o + 4], l[o + 5], l[o + 6]); } this.nuevas.length = 0; const n = Math.min(TOPE, Q.length / 7); if (n) { for (let k = 0; k < n; k++) { const o = k * 7, i = k * 4; this.a[i] = Q[o]; this.a[i + 1] = Q[o + 1]; this.a[i + 2] = Q[o + 2]; this.a[i + 3] = Q[o + 3]; this.b[i] = Q[o + 4]; this.b[i + 1] = Q[o + 5]; this.b[i + 2] = Q[o + 6]; this.b[i + 3] = 0; } this.pinta(r, n); } }
    r.setRenderTarget(antes); r.autoClear = auto;
  }
  /** La tarjeta se reinició: la lámina está vacía y hay que volver a estampar todo. */ olvida(): void { this.duenos.fill(NADA); }
  tira(): void { this.rt.dispose(); this.g.dispose(); ((this.esc.children[0] as T.Mesh).material as T.Material).dispose(); }
}
