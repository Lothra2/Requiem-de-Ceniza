// Los dos cantos de los avisos de los jefes, hechos en la tarjeta (25 dic 2026).
//
// `capaAvisos` (jefes_mundo.ts) le pone a cada aviso del piso un canto oscuro y, por fuera, un filo de un color que no hay en la sala. Lo armaba con números: leer la capa entera, crecerla tres veces y
// volver a subirla, en cada cuadro. En un PC con tarjeta esa lectura para el juego hasta que la tarjeta vacía su cola, justo cuando hay que esquivar. Acá lo mismo lo hace un programa de la tarjeta: de cada
// punto se busca a qué distancia (en cuadrado) queda lo pintado con fuerza (alfa de 115 o más) y según eso va nada, el canto oscuro o el filo. Son dos pasadas (por filas y por columnas: 18 miradas por
// punto en vez de 81). Da los mismos puntos que la cuenta de siempre (`__filoCompara`).
// Devuelve `null` si no hay WebGL2 o se perdió: quien llama usa la cuenta de siempre. `__filoCPU` la fuerza.
const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
// por filas: a cuántas celdas queda lo pintado más cercano de su misma fila
const FS1 = `#version 300 es
precision highp float; uniform sampler2D capa; uniform vec2 tam; uniform float sc, alto; uniform int radio; out vec4 sal;
bool hay(vec2 c) { vec2 q = c * sc; return c.x > 0. && q.x < tam.x && q.y < tam.y && texture(capa, q / vec2(textureSize(capa, 0))).a >= 114.5 / 255.; }
void main() { vec2 c = vec2(gl_FragCoord.x, alto - gl_FragCoord.y); int d = 255; for (int x = -radio; x <= radio; x++) if (abs(x) < d && hay(c + vec2(x, 0))) d = abs(x); sal = vec4(float(d) / 255., 0., 0., 1.); }`;
// por columnas: la distancia en cuadrado y su color
const FS2 = `#version 300 es
precision highp float; precision highp int; uniform highp sampler2D paso; uniform int base, filas; uniform ivec3 r; uniform vec3 filo; out vec4 sal;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) - ivec2(0, base); int d = 255;
  for (int y = -r.z; y <= r.z; y++) { int f = p.y + y; if (f < 0 || f >= filas) continue; int e = int(texelFetch(paso, ivec2(p.x, f), 0).r * 255. + .5); d = min(d, max(e, abs(y))); }
  if (d <= r.x || d > r.z) { sal = vec4(0.); return; }
  sal = d <= r.y ? vec4(vec3(5., 3., 2.) / 255. * (230. / 255.), 230. / 255.) : vec4(filo * (215. / 255.), 215. / 255.);
}`;
type Us = Record<string, WebGLUniformLocation | null>;
interface Taller { cv: HTMLCanvasElement; gl: WebGL2RenderingContext; capa: WebGLTexture; paso: WebGLTexture; fb: WebGLFramebuffer; pw: number; ph: number; p1: WebGLProgram; p2: WebGLProgram; u1: Us; u2: Us }
let T: Taller | null | undefined;
function taller(): Taller | null {
  if (T !== undefined) return T; const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null; if (!gl) return (T = null);
  const programa = (fs: string, us: string[]): [WebGLProgram, Us] | null => { const pr = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]] as const) { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); }
    gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('filo de los avisos:', gl.getProgramInfoLog(pr)); return null; } return [pr, Object.fromEntries(us.map((n) => [n, gl.getUniformLocation(pr, n)]))]; };
  const a = programa(FS1, ['capa', 'tam', 'sc', 'alto', 'radio']), b = programa(FS2, ['paso', 'base', 'filas', 'r', 'filo']); if (!a || !b) return (T = null);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const textura = (f: number) => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.disable(gl.BLEND);
  cv.addEventListener('webglcontextlost', () => { T = null; }); // (la cuenta de siempre toma su lugar)
  return (T = { cv, gl, capa: textura(gl.LINEAR), paso: textura(gl.NEAREST), fb: gl.createFramebuffer()!, pw: 0, ph: 0, p1: a[0], p2: b[0], u1: a[1], u2: b[1] });
}
/**
 * Los cantos de lo que hay pintado en `src` (su rectángulo de arriba a la izquierda, `w` x `h`), en una grilla de `gw` x `gh` celdas de `sc` puntos: sin nada hasta `cierre` celdas de lo pintado, oscuro
 * hasta `cierre + k` y del color `rgb` hasta `cierre + k + kf`. El resultado queda en la esquina de arriba a la izquierda del lienzo que devuelve.
 */
export function filoEnTarjeta(src: HTMLCanvasElement, w: number, h: number, gw: number, gh: number, sc: number, cierre: number, k: number, kf: number, rgb: [number, number, number]): HTMLCanvasElement | null {
  const t = taller(); if (!t || t.gl.isContextLost()) return null; const { gl, cv, u1, u2 } = t;
  if (cv.width < gw || cv.height < gh) { cv.width = Math.max(cv.width, gw); cv.height = Math.max(cv.height, gh); }
  if (t.pw < gw || t.ph < gh) { t.pw = Math.max(t.pw, gw); t.ph = Math.max(t.ph, gh); gl.bindTexture(gl.TEXTURE_2D, t.paso); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, t.pw, t.ph, 0, gl.RED, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.paso, 0); }
  gl.enable(gl.SCISSOR_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, gw, gh); gl.scissor(0, 0, gw, gh); gl.useProgram(t.p1); gl.bindTexture(gl.TEXTURE_2D, t.capa); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.uniform1i(u1.capa!, 0); gl.uniform2f(u1.tam!, w, h); gl.uniform1f(u1.sc!, sc); gl.uniform1f(u1.alto!, gh); gl.uniform1i(u1.radio!, cierre + k + kf); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const base = cv.height - gh; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, base, gw, gh); gl.scissor(0, base, gw, gh); gl.useProgram(t.p2); gl.bindTexture(gl.TEXTURE_2D, t.paso);
  gl.uniform1i(u2.paso!, 0); gl.uniform1i(u2.base!, base); gl.uniform1i(u2.filas!, gh); gl.uniform3i(u2.r!, cierre, cierre + k, cierre + k + kf); gl.uniform3f(u2.filo!, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
}
