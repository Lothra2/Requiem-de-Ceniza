// El taller de las pinturas vivas (dic 2026): la portada (portada_viva.ts) y las láminas del prólogo (lamina_viva.ts) se pintan con la tarjeta sobre un
// lienzo propio que después se pega en el del juego a puntos enteros. Acá va lo que comparten: el contexto, los programas, las texturas, el ruido que se
// repite sin costura y los dibujos sueltos (cuerpos, brasas, ceniza) en un solo envío.
// Sin tarjeta de verdad no se usa (`hayPintura`): queda la portada ilustrada de siempre. `__portadaGL = true` la fuerza (las pruebas en la nube, que pintan por
// software), `__portadaGL = false` la apaga.
import { infoGPU } from '../render/luz_gpu';

export const hayPintura = (): boolean => { const f = (window as any).__portadaGL; return typeof f === 'boolean' ? f : infoGPU.ok; };

export interface Pintura { gl: WebGL2RenderingContext; cv: HTMLCanvasElement; perdido: boolean; vacio: WebGLVertexArrayObject }
export function abrirPintura(): Pintura | null {
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 4;
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const p: Pintura = { gl, cv, perdido: false, vacio: gl.createVertexArray()! };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); p.perdido = true; });
    gl.getExtension('KHR_parallel_shader_compile');
    return p;
  } catch { return null; }
}
/** Suelta la tarjeta (al salir del menú): las texturas de la portada pesan unos 70 MB. */
export function cerrarPintura(p: Pintura | null) { if (!p) return; p.perdido = true; try { p.gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* ya estaba */ } p.cv.width = p.cv.height = 1; }

const VERT = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); gl_Position = vec4(p*2.-1.,0.,1.); }`;
export interface Prog { p: WebGLProgram; v: WebGLShader; f: WebGLShader; u: Map<string, WebGLUniformLocation | null>; ok: boolean; mal: string }
/** Arma un programa sin esperar (la tarjeta lo compila en paralelo si puede): `progListo` dice cuándo se puede usar. */
export function programa(P: Pintura, frag: string, vert = VERT): Prog {
  const gl = P.gl, sh = (t: number, s: string) => { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); return h; };
  const v = sh(gl.VERTEX_SHADER, vert), f = sh(gl.FRAGMENT_SHADER, frag), p = gl.createProgram()!; gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
  return { p, v, f, u: new Map(), ok: false, mal: '' };
}
export function progListo(P: Pintura, q: Prog): boolean {
  if (q.ok) return true; if (q.mal) return false; const gl = P.gl, ex = gl.getExtension('KHR_parallel_shader_compile');
  if (ex && !gl.getProgramParameter(q.p, 0x91B1)) return false;
  if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { q.mal = (gl.getShaderInfoLog(q.f) || '') + (gl.getShaderInfoLog(q.v) || '') + (gl.getProgramInfoLog(q.p) || '') || 'no enlaza'; (window as any).__pinturaMal = q.mal; console.warn('pintura', q.mal); return false; }
  q.ok = true; return true;
}
export const uni = (P: Pintura, q: Prog, n: string) => { if (!q.u.has(n)) q.u.set(n, P.gl.getUniformLocation(q.p, n)); return q.u.get(n)!; };

/** Sube una imagen (con su alfa ya multiplicado), achicada a `k` si la memoria aprieta. */
export function textura(P: Pintura, im: TexImageSource & { width?: number; height?: number }, o: { mip?: boolean; repite?: boolean; cerca?: boolean; crudo?: boolean; k?: number } = {}): WebGLTexture {
  const gl = P.gl, t = gl.createTexture()!; let src: TexImageSource = im;
  if (o.k && o.k < 1) { const w = (im as HTMLImageElement).naturalWidth || (im as any).width, h = (im as HTMLImageElement).naturalHeight || (im as any).height, c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * o.k)); c.height = Math.max(1, Math.round(h * o.k)); const q = c.getContext('2d')!; q.imageSmoothingQuality = 'high'; q.drawImage(im as CanvasImageSource, 0, 0, c.width, c.height); src = c; }
  gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !o.crudo); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  const rep = o.repite ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep);
  if (o.mip) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.cerca ? gl.NEAREST : o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, o.cerca ? gl.NEAREST : gl.LINEAR);
  if (src !== im) (src as HTMLCanvasElement).width = 1;
  return t;
}
/** El ruido de 256 x 256 que se repite sin costura: R nubes gruesas, G nubes finas, B blanco, A crestas. */
export function ruido(P: Pintura): WebGLTexture {
  const n = 256, d = new Uint8Array(n * n * 4); let s = 12345; const al = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
  const capa = (per: number) => { const g = new Float32Array(per * per); for (let i = 0; i < g.length; i++) g[i] = al(); const out = new Float32Array(n * n), k = per / n;
    for (let y = 0; y < n; y++) { const fy = y * k, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), y0 = iy % per, y1 = (iy + 1) % per;
      for (let x = 0; x < n; x++) { const fx = x * k, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), x0 = ix % per, x1 = (ix + 1) % per, a = g[y0 * per + x0], b = g[y0 * per + x1], c = g[y1 * per + x0], e = g[y1 * per + x1]; out[y * n + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + e) * sx * sy; } } return out; };
  const suma = (ps: number[]) => { const r = new Float32Array(n * n); let a = 0.5, tot = 0; for (const p of ps) { const c = capa(p); for (let i = 0; i < r.length; i++) r[i] += c[i] * a; tot += a; a *= 0.52; } let mi = 9, ma = -9; for (const v of r) { if (v < mi) mi = v; if (v > ma) ma = v; } for (let i = 0; i < r.length; i++) r[i] = (r[i] - mi) / (ma - mi); void tot; return r; };
  const A = suma([4, 8, 16, 32, 64]), B = suma([8, 16, 32, 64, 128]), C = suma([6, 12, 24, 48]);
  for (let i = 0; i < n * n; i++) { d[i * 4] = A[i] * 255; d[i * 4 + 1] = B[i] * 255; d[i * 4 + 2] = al() * 255; d[i * 4 + 3] = (1 - Math.abs(C[i] * 2 - 1)) * 255; }
  const gl = P.gl, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}
export interface Tela { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }
/** El lienzo intermedio (se rehace si cambia el tamaño). */
export function tela(P: Pintura, q: Tela | null, w: number, h: number): Tela {
  if (q && q.w === w && q.h === h) return q; const gl = P.gl; if (q) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }
  const t = gl.createTexture()!, f = gl.createFramebuffer()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
}
/** Pone el programa y sus texturas y pinta la pantalla entera (o la tela). */
export function pasar(P: Pintura, q: Prog, destino: Tela | null, w: number, h: number, tex: [string, WebGLTexture][], poner: (u: (n: string) => WebGLUniformLocation | null) => void) {
  const gl = P.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, destino ? destino.f : null); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.useProgram(q.p); gl.bindVertexArray(P.vacio);
  tex.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(uni(P, q, n), i); });
  poner((n) => uni(P, q, n)); gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ------------------------------------------------------------------ los dibujos sueltos: una sola textura con todo y un solo envío. El color va multiplicado por su alfa: con alfa 0 suma (luz) y con alfa 1 tapa.
const VERT_D = `#version 300 es
layout(location=0) in vec2 aP; layout(location=1) in vec2 aU; layout(location=2) in vec4 aC; uniform vec2 uRes; out vec2 vU; out vec4 vC;
void main(){ vU=aU; vC=aC; gl_Position=vec4(aP.x/uRes.x*2.-1., 1.-aP.y/uRes.y*2., 0., 1.); }`;
const FRAG_D = `#version 300 es
precision mediump float; uniform sampler2D uA; in vec2 vU; in vec4 vC; out vec4 o;
void main(){ vec4 c = texture(uA, vU); o = vec4(c.rgb*vC.rgb, c.a*vC.a); }`;
export interface Sueltos { q: Prog; vao: WebGLVertexArrayObject; vb: WebGLBuffer; d: Float32Array; n: number; at: WebGLTexture | null; aw: number; ah: number }
export function abrirSueltos(P: Pintura): Sueltos {
  const gl = P.gl, vao = gl.createVertexArray()!, vb = gl.createBuffer()!; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 8); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
  return { q: programa(P, FRAG_D, VERT_D), vao, vb, d: new Float32Array(8 * 6 * 700), n: 0, at: null, aw: 1, ah: 1 };
}
export type Rect = [number, number, number, number];
/** Un cuadrilátero con sus cuatro esquinas (arriba izquierda, arriba derecha, abajo derecha, abajo izquierda), su pedazo de la textura y su color. `suma` 1 es luz, 0 tapa. */
export function cuadro(S: Sueltos, e: number[], r: Rect, c: [number, number, number], a: number, suma = 0) {
  if (a <= 0.003) return; if ((S.n + 6) * 8 > S.d.length) return;
  const u0 = r[0] / S.aw, v0 = r[1] / S.ah, u1 = (r[0] + r[2]) / S.aw, v1 = (r[1] + r[3]) / S.ah, uv = [u0, v0, u1, v0, u1, v1, u0, v1], al = a * (1 - suma);
  for (const i of [0, 1, 2, 0, 2, 3]) { const k = S.n++ * 8, d = S.d; d[k] = e[i * 2]; d[k + 1] = e[i * 2 + 1]; d[k + 2] = uv[i * 2]; d[k + 3] = uv[i * 2 + 1]; d[k + 4] = c[0] * a; d[k + 5] = c[1] * a; d[k + 6] = c[2] * a; d[k + 7] = al; }
}
/** Un triángulo suelto, con el pedazo de la textura punto por punto (los vidrios). */
export function triangulo(S: Sueltos, e: number[], uv: number[], c: [number, number, number], a: number, suma = 0) {
  if (a <= 0.003 || (S.n + 3) * 8 > S.d.length) return; const al = a * (1 - suma); for (let i = 0; i < 3; i++) { const k = S.n++ * 8, d = S.d; d[k] = e[i * 2]; d[k + 1] = e[i * 2 + 1]; d[k + 2] = uv[i * 2] / S.aw; d[k + 3] = uv[i * 2 + 1] / S.ah; d[k + 4] = c[0] * a; d[k + 5] = c[1] * a; d[k + 6] = c[2] * a; d[k + 7] = al; }
}
/** Derecho, centrado en (x, y), de w x h y girado `g`. */
export function suelto(S: Sueltos, x: number, y: number, w: number, h: number, r: Rect, c: [number, number, number], a: number, suma = 0, g = 0) {
  const cs = Math.cos(g) / 2, sn = Math.sin(g) / 2, ax = w * cs, ay = w * sn, bx = -h * sn, by = h * cs;
  cuadro(S, [x - ax - bx, y - ay - by, x + ax - bx, y + ay - by, x + ax + bx, y + ay + by, x - ax + bx, y - ay + by], r, c, a, suma);
}
export function soltarTodo(P: Pintura, S: Sueltos, destino: Tela) {
  if (!S.n || !S.at) { S.n = 0; return; } const gl = P.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, destino.f); gl.viewport(0, 0, destino.w, destino.h); gl.useProgram(S.q.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.at); gl.uniform1i(uni(P, S.q, 'uA'), 0); gl.uniform2f(uni(P, S.q, 'uRes'), destino.w, destino.h);
  gl.bindVertexArray(S.vao); gl.bindBuffer(gl.ARRAY_BUFFER, S.vb); gl.bufferData(gl.ARRAY_BUFFER, S.d.subarray(0, S.n * 8), gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES, 0, S.n); gl.disable(gl.BLEND); S.n = 0;
}

// ------------------------------------------------------------------ lo que comparten los pinceles
/** Ruido, fuego y la paleta con su trama (la misma tabla de 64 x 64 x 64 que hornea vivo.py). */
export const GLSL = `
uniform sampler2D uRu;
float rR(vec2 p){ return texture(uRu,p).r; }
float fb(vec2 p){ return texture(uRu,p).r*.64 + texture(uRu,p*2.63+.37).g*.36; }
float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 lumbre(float t){ t=clamp(t,0.,1.3); return vec3(smoothstep(0.,.42,t)*1.02, pow(clamp(t,0.,1.3),1.9)*.86, pow(clamp(t-.28,0.,1.),2.3)*.86); }
float lz(vec3 c){ return dot(c,vec3(.3,.59,.11)); }`;
export const GLSL_PAL = `
uniform sampler2D uLut; uniform float uPal, uTr;
float bayer(vec2 p){ ivec2 q=ivec2(p)&7; int x=q.x^q.y, y=q.y; int v=((x&1)<<5)|((y&1)<<4)|((x&2)<<2)|((y&2)<<1)|((x&4)>>1)|((y&4)>>2); return (float(v)+.5)/64.-.5; }
vec3 apaleta(vec3 c, vec2 px){ vec3 d=clamp(c+bayer(px)*uTr,0.,1.); vec3 i=floor(sqrt(d)*63.+.5); vec3 q=texelFetch(uLut, ivec2(int(i.b)%8*64+int(i.r), int(i.b)/8*64+int(i.g)), 0).rgb; return mix(clamp(c+bayer(px)*.009,0.,1.),q,uPal); }`;
