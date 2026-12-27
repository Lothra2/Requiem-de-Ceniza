// La capa de las sombras, pintada en la tarjeta de dos golpes (27 dic 2026, Rick: «no es fluido ni en el PC»).
//
// Cada sombra necesitaba su silueta teñida en un lienzo aparte, y la llama que la echa parpadea: en una pelea se armaban unos quince lienzos por cuadro, y después cada una se mezclaba con «la más
// oscura gana», que en Windows obliga a la tarjeta a copiar lo de abajo antes de cada pegada. Aquí van todas juntas en el mismo viaje que ya hace el relieve (relieve_lote.ts, los mismos dibujos ya
// subidos): primero el roce de los pies y después las siluetas con la mezcla MIN, que es «la más oscura gana» hecha por la tarjeta. La cuenta es la de capa_sombras.ts. `__sombrasLienzo` lo de antes.
import { alfaLote, nuevoPrograma, tarjetaLote } from './relieve_lote';
import type { Cuadro } from '../motor/assets';

export interface Silueta { q: Cuadro; im: any; px: number; py: number; ax: number; ay: number; cx: number; cy: number; esc: number; a: number }
export interface Mota { x: number; y: number; rx: number; ry: number; a: number }
const VS = `#version 300 es
layout(location=0) in vec2 pos; layout(location=1) in vec2 uv; layout(location=2) in vec4 caja; layout(location=3) in vec4 dat; out vec2 vT; flat out vec4 vC; flat out vec3 vD; out float vG;
void main() { vT = uv; vC = caja; vD = vec3(dat.x, dat.y, dat.w); vG = dat.z; gl_Position = vec4(pos, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float; precision highp int; in vec2 vT; flat in vec4 vC; flat in vec3 vD; in float vG; uniform sampler2D T[16]; out vec4 o;
vec4 lee(int u, ivec2 p) {
  switch (u) {
    case 0: return texelFetch(T[0], p, 0); case 1: return texelFetch(T[1], p, 0); case 2: return texelFetch(T[2], p, 0); case 3: return texelFetch(T[3], p, 0);
    case 4: return texelFetch(T[4], p, 0); case 5: return texelFetch(T[5], p, 0); case 6: return texelFetch(T[6], p, 0); case 7: return texelFetch(T[7], p, 0);
    case 8: return texelFetch(T[8], p, 0); case 9: return texelFetch(T[9], p, 0); case 10: return texelFetch(T[10], p, 0); case 11: return texelFetch(T[11], p, 0);
    case 12: return texelFetch(T[12], p, 0); case 13: return texelFetch(T[13], p, 0); case 14: return texelFetch(T[14], p, 0); default: return texelFetch(T[15], p, 0);
  }
}
void main() {
  int k = int(vD.y + 0.5);
  if (k >= 64) { float r = length(vT) * 32.0, t = clamp((r - 2.0) / 30.0, 0.0, 1.0), al = (t < 0.45 ? mix(1.0, 0.72, t / 0.45) : mix(0.72, 0.0, (t - 0.45) / 0.55)) * vD.x * step(r, 32.0); o = vec4(vec3(6.0, 6.0, 14.0) / 255.0 * al, al); return; } // (el roce de los pies)
  int u = k & 15; bool alfa = (k & 16) != 0; vec2 p = vT - 0.5, f = fract(p); ivec2 b = ivec2(floor(p)); float s = 0.0;
  for (int i = 0; i < 4; i++) { ivec2 d = ivec2(i & 1, i >> 1), q = b + d; if (float(q.x) < vC.x || float(q.y) < vC.y || float(q.x) >= vC.z || float(q.y) >= vC.w) continue; vec4 c = lee(u, q); s += (alfa ? c.a : c.r) * (d.x == 1 ? f.x : 1.0 - f.x) * (d.y == 1 ? f.y : 1.0 - f.y); }
  float g = clamp(vG, 0.0, 1.0), a = vD.x * (g < 0.35 ? 1.0 - 0.08 * g / 0.35 : 0.92 - 0.42 * (g - 0.35) / 0.65); // (honda en los pies, más clara hacia la cabeza)
  o = vec4(1.0 - s * a * vec3(1.0, 0.985, 0.93), 1.0);
}`;
const N = 400, V = 12, dat = new Float32Array(N * 4 * V); let de: WebGL2RenderingContext | null = null, pr: WebGLProgram | null = null, vao: WebGLVertexArrayObject | null = null, vb: WebGLBuffer | null = null, mala = false;
export const cuentaSombras = { lote: 0, lienzo: 0, siluetas: 0, tandas: 0 }; (globalThis as any).__sombrasLote = cuentaSombras;
function armar(gl: WebGL2RenderingContext) {
  if (de === gl && pr) return; pr = nuevoPrograma(VS, FS); vao = gl.createVertexArray()!; vb = gl.createBuffer()!; const ib = gl.createBuffer()!, s = V * 4; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, dat.byteLength, gl.STREAM_DRAW);
  [[0, 2, 0], [1, 2, 8], [2, 4, 16], [3, 4, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l!); gl.vertexAttribPointer(l!, n!, gl.FLOAT, false, s, o!); });
  const ix = new Uint16Array(N * 6); for (let i = 0; i < N; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null);
  gl.useProgram(pr); gl.uniform1iv(gl.getUniformLocation(pr, 'T[0]'), Array.from({ length: 16 }, (_, i) => i)); de = gl;
}
/** Pinta la capa (blanca donde no hay sombra) en la esquina de arriba a la izquierda del lienzo de la tarjeta y lo devuelve, o null si no se puede: entonces va por el camino de siempre. */
export function sombrasEnLote(P: Silueta[], R: Mota[], w: number, h: number, x0: number, y0: number, x1: number, y1: number): HTMLCanvasElement | null {
  if (mala || (globalThis as any).__sombrasLienzo) return null; const gl = tarjetaLote(); if (!gl || gl.isContextLost()) return null; const cv = gl.canvas as HTMLCanvasElement; if (cv.width < w || cv.height < h || P.length + R.length > N) { cuentaSombras.lienzo++; return null; }
  try {
    armar(gl); let v = 0; const kx = 2 / w, ky = 2 / h;
    const pone = (X: number, Y: number, U: number, W: number, c0: number, c1: number, c2: number, c3: number, a: number, k: number, g: number) => { dat[v++] = X * kx - 1; dat[v++] = 1 - Y * ky; dat[v++] = U; dat[v++] = W; dat[v++] = c0; dat[v++] = c1; dat[v++] = c2; dat[v++] = c3; dat[v++] = a; dat[v++] = k; dat[v++] = g; dat[v++] = 0; };
    for (const m of R) for (let e = 0; e < 4; e++) { const sx = e & 1 ? 1 : -1, sy = e & 2 ? 1 : -1; pone(m.x + sx * m.rx, m.y + sy * m.ry, sx, sy, 0, 0, 0, 0, m.a, 64, 0); }
    // (las tomas: 16 dibujos por tanda)
    const cortes: number[] = [0], tomas: WebGLTexture[][] = [[]]; let T = tomas[0]!, n = 0; const ya = new Map<any, number>(), sube = new Map<any, { t: WebGLTexture; canal: 0 | 3 } | null>();
    for (const s of P) {
      let f = sube.get(s.im); if (f === undefined) sube.set(s.im, (f = alfaLote(s.im))); if (!f) continue; // (su lámina espera turno para subir: esa sombra llega un cuadro después)
      let u = ya.get(s.im); if (u === undefined) { if (T.length === 16) { cortes.push(n); tomas.push((T = [])); ya.clear(); } u = T.length; T.push(f.t); ya.set(s.im, u); }
      const q = s.q, k = u | (f.canal === 3 ? 16 : 0), pie = Math.min(q.h, q.ay + 4), fin = Math.max(0, pie - Math.max(40, q.h * 0.8)), lg = Math.max(1e-3, pie - fin);
      for (let e = 0; e < 4; e++) { const lx = e & 1 ? q.w + 1 : -1, ly = e & 2 ? q.h + 1 : -1, a = lx - q.ax, b = ly - q.ay; pone(s.px + (s.ax * a + s.cx * b) * s.esc, s.py + (s.ay * a + s.cy * b) * s.esc, q.x + lx, q.y + ly, q.x, q.y, q.x + q.w, q.y + q.h, s.a, k, (pie - ly) / lg); } n++;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, cv.height - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, cv.height - y1, x1 - x0, y1 - y0); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pr); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dat.subarray(0, v)); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (R.length) gl.drawElements(gl.TRIANGLES, R.length * 6, gl.UNSIGNED_SHORT, 0);
    gl.blendEquation(gl.MIN); for (let k = 0; k < cortes.length; k++) { const i0 = cortes[k]!, i1 = k + 1 < cortes.length ? cortes[k + 1]! : n; if (i1 <= i0) continue; tomas[k]!.forEach((t, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.drawElements(gl.TRIANGLES, (i1 - i0) * 6, gl.UNSIGNED_SHORT, (R.length + i0) * 12); }
    gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); cuentaSombras.lote++; cuentaSombras.siluetas = n; cuentaSombras.tandas = cortes.length; return cv;
  } catch (e) { mala = true; console.warn('sombras en la tarjeta:', String((e as any)?.message ?? e).slice(0, 300)); return null; }
}
