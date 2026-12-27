// El mar de la Campana que Ahoga (27 dic 2026). Rick: "hay cosas horribles y mal hechas". El mar que entra a su sala era un tapete de rombos tramados con rayitas, y la ola que la cruza, un murito de
// cuadros sin espalda. Acá el mar se calcula punto por punto en la tarjeta y al grano del mundo:
//  - EL MAR: el fondo se ve donde es playo y se hunde en lo hondo; la red de luz que baja al piso; la espuma en encaje que se junta contra los muros, contra el aire de cada campana y alrededor del que
//    está parado; y cada fuego de la sala con su columna de luz temblando abajo (las luces son las del juego, `luces`).
//  - LA OLA: una loma de agua de verdad. Cada punto de la pantalla busca dónde toca la superficie (el rayo baja por la altura hasta el agua), y ahí se alumbra: la cara empinada que se pone verde
//    cerca de la cresta porque la luz la atraviesa, las vetas que suben, la cresta que se deshace y la espalda con su baba. Va en rebanadas, cada una con su lugar en el orden del mundo: tapa al que
//    está detrás y la tapa el que está delante.
// Los números de la pelea no cambian (juego/jefe_campana.ts): el mar llega hasta R_MAR, el aire mide lo mismo, la ola va donde iba y su hueco también. Sin WebGL2 o con `__avisosDePuntos`, lo de antes.
import type { Juego } from '../juego/mundo';
import { luces } from './luces';
import { RITMO3 } from './ritmo3';
const G = globalThis as any, NT = 256, LADO = 46, PORC = 5; // (LADO: casillas que mide el mapa de la sala; PORC: puntos por casilla)
type AP = (x: number, y: number) => [number, number];
export interface OlaMar { x: number; y: number; ang: number; s: number; qg: number; hw: number; ancho: number; alto: number; a: number }
export interface PideMar { cx: number; cy: number; r: number; nivel: number; hondo: number; aire: [number, number, number, number][]; cuerpos: [number, number, number][]; olas: OlaMar[] }

// ------------------------------------------------------------------ la tabla de ruido (se repite): pendiente en x y en y de una marejada, la red de luz y un ruido suave
function tabla(): Uint8Array {
  const D = new Uint8Array(NT * NT * 4), H = new Float32Array(NT * NT), h = (x: number, y: number, s: number) => { let n = Math.imul(x + s * 131, 374761393) ^ Math.imul(y + s * 57, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (u: number, v: number, p: number, s: number) => { const x = u * p, y = v * p, xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, fx = a * a * a * (a * (a * 6 - 15) + 10), fy = b * b * b * (b * (b * 6 - 15) + 10), m = (q: number) => ((q % p) + p) % p, g = (i: number, k: number) => h(m(xi + i), m(yi + k), s + p); return (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy; };
  const P = 9, px = new Float32Array(P * P), py = new Float32Array(P * P); for (let i = 0; i < P * P; i++) { px[i] = h(i, 3, 77); py[i] = h(i, 9, 78); }
  for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) {
    const u = x / NT, v = y / NT; H[y * NT + x] = vn(u, v, 7, 1) * 0.50 + vn(u, v, 15, 2) * 0.27 + vn(u, v, 31, 3) * 0.15 + vn(u, v, 63, 4) * 0.08; const f = vn(u, v, 5, 5) * 0.5 + vn(u, v, 11, 6) * 0.27 + vn(u, v, 23, 7) * 0.15 + vn(u, v, 47, 8) * 0.08;
    const wx = u * P + (vn(u, v, 12, 9) - 0.5) * 0.55, wy = v * P + (vn(u, v, 12, 10) - 0.5) * 0.55, cx = Math.floor(wx), cy = Math.floor(wy); let d1 = 9, d2 = 9; for (let k = -1; k <= 1; k++) for (let i = -1; i <= 1; i++) { const a = (((cy + k) % P) + P) % P, b = (((cx + i) % P) + P) % P, q = a * P + b, dx = cx + i + px[q]! - wx, dy = cy + k + py[q]! - wy, d = Math.sqrt(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const red = Math.max(0, 1 - (d2 - d1) * 2.6); D[(y * NT + x) * 4 + 2] = Math.round(255 * red); D[(y * NT + x) * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (f - 0.22) / 0.56)));
  }
  for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) { const a = (q: number, w: number) => H[(((w % NT) + NT) % NT) * NT + (((q % NT) + NT) % NT)]!, k = (y * NT + x) * 4, gx = (a(x + 2, y) - a(x - 2, y)) * 3.4, gy = (a(x, y + 2) - a(x, y - 2)) * 3.4; D[k] = Math.round(Math.max(0, Math.min(1, gx + 0.5)) * 255); D[k + 1] = Math.round(Math.max(0, Math.min(1, gy + 0.5)) * 255); }
  return D;
}
// ------------------------------------------------------------------ el mapa de la sala: a cuánto queda el muro o el borde del piso (0 a 4 casillas)
function salaDe(z: Juego['zona'], cx: number, cy: number): Uint8Array {
  const n = LADO * PORC, d = new Float32Array(n * n), x0 = cx - LADO / 2, y0 = cy - LADO / 2, INF = 1e4;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const wx = Math.floor(x0 + (x + 0.5) / PORC), wy = Math.floor(y0 + (y + 0.5) / PORC), bx = Math.floor(wx / 5), by = Math.floor(wy / 5), i = wy * z.W + wx; d[y * n + x] = wx >= 0 && wy >= 0 && wx < z.W && wy < z.H && z.pisos[by * z.tw + bx] && z.bloq[i] !== 2 && !z.hueco?.[i] ? INF : 0; }
  // (distancia de chaflán en dos pasadas)
  const A = 1, B = 1.4142; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (!d[i]) continue; let v = d[i]!; v = Math.min(v, x ? d[i - 1]! + A : A, y ? d[i - n]! + A : A, x && y ? d[i - n - 1]! + B : B, x < n - 1 && y ? d[i - n + 1]! + B : B); d[i] = v; }
  const O = new Uint8Array(n * n); for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) { const i = y * n + x; if (d[i]) { let v = d[i]!; v = Math.min(v, x < n - 1 ? d[i + 1]! + A : A, y < n - 1 ? d[i + n]! + A : A, x < n - 1 && y < n - 1 ? d[i + n + 1]! + B : B, x && y < n - 1 ? d[i + n - 1]! + B : B); d[i] = v; } O[i] = Math.min(255, Math.round((d[i]! / PORC / 4) * 255)); }
  return O;
}
// ------------------------------------------------------------------ el pincel
const VS = `#version 300 es
precision highp float; layout(location=0) in vec4 aB; layout(location=1) in vec4 aO; uniform vec2 uTam; flat out vec4 vB; flat out vec4 vO;
void main() { vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)), p = aO.xy + q * (aB.zw - aB.xy); vB = aB; vO = aO; gl_Position = vec4(p.x / uTam.x * 2.0 - 1.0, 1.0 - p.y / uTam.y * 2.0, 0.0, 1.0); }`;
const COMUN = `#version 300 es
precision highp float; precision highp int; flat in vec4 vB; flat in vec4 vO; out vec4 o;
uniform sampler2D uRuido, uSala; uniform vec2 uRef, uOri, uCen; uniform float uT, uAlto, uR, uNivel, uHondo; uniform vec4 uAire[4], uCue[6], uLuz[8], uLuc[8], uOlaA[2], uOlaB[2]; uniform int uNA, uNC, uNL, uNO;
vec4 nz(vec2 p) { return texture(uRuido, p); }
float sala(vec2 w) { return texture(uSala, (w - uCen) / ${LADO.toFixed(1)} + 0.5).r * 4.0; }
/* el mundo de una ola: x lo que falta para el frente (positivo delante), y el lugar a lo ancho */
vec2 enOla(int i, vec2 w) { vec2 u = vec2(cos(uOlaA[i].z), sin(uOlaA[i].z)), d = w - uOlaA[i].xy; return vec2(dot(d, u) - uOlaA[i].w, dot(d, vec2(-u.y, u.x))); }
float anchoOla(int i, float q) { float h = abs(q - uOlaB[i].x); return smoothstep(uOlaB[i].y - 0.05, uOlaB[i].y + 0.55, h) * sqrt(max(0.0, 1.0 - smoothstep(uOlaB[i].z - 3.2, uOlaB[i].z, abs(q)))); }
vec2 punto() { return vec2(gl_FragCoord.x, uAlto - gl_FragCoord.y) - vO.xy + vB.xy; }`;
const FS_MAR = COMUN + `
void main() {
  vec2 p = punto(), pr = p - uOri, w = uRef + vec2(pr.x / 32.0 + pr.y / 16.0, pr.y / 16.0 - pr.x / 32.0); vec4 lento = nz(w * 0.031 + vec2(uT * 0.004, -uT * 0.003)); float ds = sala(w), f0 = lento.a;
  float l = length(w - uCen), d = min(ds, uR - l + (nz(w * 0.09).a - 0.5) * 1.1), aire = 1.0; for (int i = 0; i < uNA; i++) { float b = length(w - uAire[i].xy) - uAire[i].z * uAire[i].w; d = min(d, b); }
  /* la baba que deja la ola detrás (también en seco) */
  float baba = 0.0, pie = 0.0; for (int i = 0; i < uNO; i++) { vec2 e = enOla(i, w); pie = max(pie, smoothstep(1.7, 0.45, e.x) * step(0.0, e.x) * anchoOla(i, e.y) * uOlaB[i].w); baba = max(baba, smoothstep(-3.6, -0.3, e.x) * step(e.x, 0.2) * anchoOla(i, e.y) * uOlaB[i].w * smoothstep(0.0, 0.3, ds)); }
  float mar = smoothstep(-0.02, 0.10, d) * uNivel, hay = max(mar, baba * 0.72); if (hay <= 0.004) discard;
  vec4 a = nz(w * 0.105 + vec2(uT * 0.021, uT * 0.013)), b = nz(w * 0.23 + vec2(-uT * 0.031, uT * 0.022) + 0.37); vec2 g = (a.rg - 0.5) * 1.15 + (b.rg - 0.5) * 0.85; float cuerpo = 0.0;
  for (int i = 0; i < uNC; i++) { vec2 q = w - uCue[i].xy; float r = length(q), on = sin(r * 8.5 - uT * 7.0) * exp(-r * 1.25) * uCue[i].z; g += q / max(r, 0.05) * on * 0.55; cuerpo = max(cuerpo, smoothstep(0.13, 0.0, abs(r - 0.52 - 0.10 * (b.a - 0.5))) + 0.55 * smoothstep(0.10, 0.0, abs(r - 0.52 - fract(uT * 0.55) * 1.5)) * (1.0 - fract(uT * 0.55)) * uCue[i].z); }
  float ho = smoothstep(0.05, 2.6, max(d, 0.0)) * mar, red = min(nz(w * 0.115 + vec2(uT * 0.017, -uT * 0.011) + g * 0.012).b, nz(w * 0.094 - vec2(uT * 0.013, uT * 0.018) + 0.5 - g * 0.012).b), cau = pow(red, 2.2) * 2.4;
  /* lo que tapa: el agua se traga el piso según lo hondo */
  vec3 hondo = mix(vec3(0.012, 0.046, 0.056), vec3(0.020, 0.105, 0.112), f0), playo = vec3(0.050, 0.205, 0.200), col = mix(playo, hondo, ho); float al = mix(0.36, mix(0.82, 0.93, uHondo), ho); col *= 0.72 + 0.62 * a.a;
  /* la luz que baja al fondo y la que devuelve la cara de la ola que mira arriba */
  vec3 N = normalize(vec3(-g * 1.35, 1.0)), V = vec3(0.612, 0.612, 0.5); float fr = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0), lomo = smoothstep(0.10, 0.42, g.x * 0.55 + g.y * 0.75); vec3 luz = vec3(0.24, 0.66, 0.60) * cau * mix(0.62, 0.20, ho) + vec3(0.20, 0.42, 0.44) * (fr * 0.55 + lomo * 0.20) * (0.4 + 0.9 * f0);
  /* cada fuego de la sala, cabeza abajo y temblando */
  for (int i = 0; i < uNL; i++) { vec2 q = p - vec2(uLuz[i].x, uLuz[i].y + uLuz[i].z); q += vec2(g.x - g.y, (g.x + g.y) * 0.5) * vec2(30.0, 22.0); float an = 5.0 + 0.045 * abs(q.y); luz += uLuc[i].rgb * exp(-q.x * q.x / (an * an) - q.y * q.y / (uLuz[i].w * uLuz[i].w)) * 0.95; }
  /* la espuma: encaje que se junta en la orilla, la línea que lame y la que va suelta */
  float enc = nz(w * 0.19 + vec2(uT * 0.008, 0.0) + g * 0.02).b * 0.62 + nz(w * 0.43 - vec2(0.0, uT * 0.013)).b * 0.46, or = max(d, 0.0), la = fract(or * 0.85 + uT * 0.24 + f0 * 1.3), es = smoothstep(0.62, 0.02, or + (b.a - 0.5) * 0.34) * 1.25;
  es = max(es, smoothstep(0.16, 0.0, abs(la - 0.5)) * smoothstep(1.9, 0.25, or) * 0.80); es = max(es, smoothstep(0.58, 0.90, nz(w * 0.047 + vec2(uT * 0.006, uT * 0.004)).a) * 0.56); es = max(es * mar, max(baba * 1.15, cuerpo * mar)); float esp = clamp(smoothstep(1.02 - es * 0.92, 1.30 - es * 0.80, enc + es * 0.42), 0.0, 1.0);
  float nieve = esp * (0.55 + 0.55 * smoothstep(0.35, 0.95, enc + 0.35 * (b.a - 0.5))); col = mix(col, vec3(0.60, 0.76, 0.73), min(1.0, nieve) * 0.88); col *= 1.0 - 0.45 * pie * (1.0 - esp); al = max(max(al, nieve * 0.86), pie * 0.5); luz *= 1.0 - esp * 0.8; al *= hay; vec3 c = col * al + luz * hay; o = vec4(c, max(al, max(c.r, max(c.g, c.b)))); }`;
const FS_OLA = COMUN + `
float loma(int i, vec2 w, out vec2 e) { e = enOla(i, w); float n = nz(vec2(e.y * 0.035 + float(i) * 0.31, uT * 0.05)).a, m = nz(vec2(e.y * 0.11, uT * 0.11 + 0.4)).a; e.x += (n - 0.5) * 0.42; float at = smoothstep(-2.7, -0.12, e.x), ad = 1.0 - smoothstep(-0.02, 0.62, e.x); return uOlaA[i].w < -90.0 ? 0.0 : uAltoOla(i) * pow(at, 2.6) * ad * (0.66 + 0.46 * n + 0.30 * (m - 0.5)) * anchoOla(i, e.y) * smoothstep(0.0, 0.45, sala(w)); }
void main() {
  int i = int(vO.z + 0.5); vec2 p = punto(), pr = p - uOri, w0 = uRef + vec2(pr.x / 32.0 + pr.y / 16.0, pr.y / 16.0 - pr.x / 32.0), e, w = w0; float H = uAltoOla(i) * 1.12, ho = 0.0, hi = H; bool toca = false;
  for (int k = 0; k < 18; k++) { float h = H * (1.0 - (float(k) + 0.5) / 18.0); w = w0 + h / 16.0; if (loma(i, w, e) > h) { ho = h; hi = h + H / 18.0; toca = true; break; } } if (!toca) discard; for (int k = 0; k < 4; k++) { float h = 0.5 * (ho + hi); if (loma(i, w0 + h / 16.0, e) > h) ho = h; else hi = h; }
  w = w0 + ho / 16.0; float h0 = loma(i, w, e); if (h0 < 1.2 || e.y < vO.w || e.y >= vO.w + 1.0) discard; vec2 e2; float hx = loma(i, w + vec2(0.07, 0.0), e2) - h0, hy = loma(i, w + vec2(0.0, 0.07), e2) - h0; vec4 ve = nz(vec2(e.y * 0.16 + 0.1 * e.x, ho * 0.010 - uT * 0.23)), v2 = nz(vec2(e.y * 0.40, ho * 0.021 - uT * 0.36) + 0.3); vec2 gr = vec2(hx, hy) / 0.07 * 1.155 / 22.6 + (ve.rg - 0.5) * 0.9 + (v2.rg - 0.5) * 0.55;
  vec3 N = normalize(vec3(-gr, 1.0)), V = vec3(0.612, 0.612, 0.5), L = normalize(vec3(-0.45, 0.10, 0.85)); float al = ho / max(1.0, uAltoOla(i)), nl = clamp(dot(N, L), 0.0, 1.0), fr = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0), fino = smoothstep(0.30, 0.95, al) * smoothstep(-0.9, 0.05, e.x);
  vec3 col = mix(vec3(0.010, 0.048, 0.058), vec3(0.030, 0.150, 0.155), nl * 0.8 + 0.3 * ve.a); col += vec3(0.075, 0.40, 0.33) * fino * (0.45 + 0.75 * ve.a) + vec3(0.10, 0.34, 0.30) * pow(ve.b, 2.0) * smoothstep(0.1, 0.7, al) * 0.55; col += vec3(0.30, 0.50, 0.50) * fr * 0.55 + vec3(0.75, 0.95, 0.92) * pow(clamp(dot(N, normalize(L + V)), 0.0, 1.0), 48.0) * 0.8;
  float enc = nz(vec2(e.y * 0.21, e.x * 0.16 + ho * 0.007 - uT * 0.05)).b * 0.6 + v2.b * 0.5, es = smoothstep(0.66, 1.0, al + (ve.a - 0.5) * 0.42) * 1.25; es = max(es, smoothstep(0.30, 0.0, al) * smoothstep(-0.2, 0.35, e.x) * 1.2); es = max(es, smoothstep(-0.25, -1.4, e.x) * 0.78); es = max(es, smoothstep(0.56, 0.80, v2.a) * 0.55 * smoothstep(0.2, 0.9, al)); float esp = clamp(smoothstep(1.0 - es * 0.92, 1.28 - es * 0.80, enc + es * 0.42), 0.0, 1.0);
  col = mix(col, vec3(0.66, 0.83, 0.80) * (0.62 + 0.55 * nl), esp * 0.93); float a = smoothstep(1.2, 5.0, h0) * uOlaB[i].w * (al > 0.86 ? 1.0 - 0.75 * smoothstep(0.90, 1.08, al + (v2.a - 0.5) * 0.35) : 1.0); a *= mix(0.95, 1.0, esp); o = vec4(col * a, a);
}`.replace(/uAltoOla\(i\)/g, 'uAltos[i]').replace('float loma(', 'uniform float uAltos[2];\nfloat loma(');
interface Prog { pr: WebGLProgram; u: Map<string, WebGLUniformLocation | null>; vf: [WebGLShader, WebGLShader] }
interface Mar { cv: HTMLCanvasElement; gl: WebGL2RenderingContext; mar: Prog; ola: Prog; vao: WebGLVertexArrayObject; vb: WebGLBuffer; ruido: WebGLTexture; sala: WebGLTexture; clave: string; lista: boolean; par: any }
let T: Mar | null | undefined; const medida = { ms: 0, n: 0 };
function programa(gl: WebGL2RenderingContext, fs: string): Prog { const pr = gl.createProgram()!, vf = [VS, fs].map((s, i) => { const x = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); return x; }) as [WebGLShader, WebGLShader]; gl.linkProgram(pr); return { pr, u: new Map(), vf }; }
function crear(): Mar | null {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null; if (!gl) return null;
  const mar = programa(gl, FS_MAR), ola = programa(gl, FS_OLA), vao = gl.createVertexArray()!, vb = gl.createBuffer()!; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
  const ruido = gl.createTexture()!, sala = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, ruido); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NT, NT, 0, gl.RGBA, gl.UNSIGNED_BYTE, tabla()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  cv.addEventListener('webglcontextlost', () => { T = null; }); return { cv, gl, mar, ola, vao, vb, ruido, sala, clave: '', lista: false, par: gl.getExtension('KHR_parallel_shader_compile') };
}
/** ¿El mar está listo? Compila sin frenar; mientras, queda el de antes. */
export function mar3(): boolean {
  if (G.__avisosDePuntos || G.__marDePuntos) return false; if (T === undefined) T = crear(); const t = T; if (!t || t.gl.isContextLost()) return false; if (t.lista) return true; const { gl } = t;
  for (const q of [t.mar, t.ola]) { if (t.par && !gl.getProgramParameter(q.pr, t.par.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(q.pr, gl.LINK_STATUS)) { console.warn('el mar de la Campana:', gl.getShaderInfoLog(q.vf[0]), gl.getShaderInfoLog(q.vf[1]), gl.getProgramInfoLog(q.pr)); T = null; return false; } }
  return (t.lista = true);
}
const N_REB = 16; interface Pedazo { cx: number; cy: number; X: number; Y: number; w: number; h: number; ox: number; oy: number }
// (un aparato que no alcanza, ritmo3.ts nivel 2: el mar se calcula un cuadro sí y uno no, y el otro repite el de antes corrido con la cámara)
let copiaMar: HTMLCanvasElement | null = null, guarda: { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number; ox: number; oy: number; t: number } | null = null;
/** Pinta el mar (o la baba de la ola, si la sala está en seco) en el piso, sobre `c` (con la vista del mundo puesta). */
export function pintarMar(c: CanvasRenderingContext2D, aP: AP, j: Juego, q: PideMar, t: number): boolean {
  if (!mar3()) return false; const [cx, cy] = aP(q.cx, q.cy); if (RITMO3.nivel > 1 && guarda && t > guarda.t && t - guarda.t < 0.12) { const g = guarda; guarda = null; c.save(); c.imageSmoothingEnabled = false; c.drawImage(g.cv, 0, 0, g.w, g.h, g.x + Math.round(cx - g.ox), g.y + Math.round(cy - g.oy), g.w, g.h); c.restore(); copiaMar = g.cv; return true; } let x0: number, y0: number, x1: number, y1: number;
  if (q.nivel > 0.004) { const r = q.r + 1; x0 = cx - r * 22.7; x1 = cx + r * 22.7; y0 = cy - r * 11.4; y1 = cy + r * 11.4; } else { x0 = y0 = 1e9; x1 = y1 = -1e9; for (const k of q.olas) for (const [s, a] of [[k.s + 0.4, -k.ancho], [k.s + 0.4, k.ancho], [k.s - 3.8, -k.ancho], [k.s - 3.8, k.ancho]] as const) { const [X, Y] = aP(k.x + Math.cos(k.ang) * s - Math.sin(k.ang) * a, k.y + Math.sin(k.ang) * s + Math.cos(k.ang) * a); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } }
  const M = c.getTransform(); x0 = Math.floor(Math.max(x0, -M.e / M.a - 1)); y0 = Math.floor(Math.max(y0, -M.f / M.d - 1)); x1 = Math.ceil(Math.min(x1, (c.canvas.width - M.e) / M.a + 1)); y1 = Math.ceil(Math.min(y1, (c.canvas.height - M.f) / M.d + 1)); const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return true;
  correr(T!.mar, aP, j, q, t, [{ cx: 0, cy: 0, X: x0, Y: y0, w, h, ox: 0, oy: 0 }], w, h); c.save(); c.imageSmoothingEnabled = false; c.drawImage(T!.cv, 0, 0, w, h, x0, y0, w, h); c.restore();
  if (RITMO3.nivel > 1) { copiaMar ??= document.createElement('canvas'); if (copiaMar.width < w || copiaMar.height < h) { copiaMar.width = Math.max(copiaMar.width, w); copiaMar.height = Math.max(copiaMar.height, h); } const k = copiaMar.getContext('2d')!; k.globalCompositeOperation = 'copy'; k.drawImage(T!.cv, 0, 0, w, h, 0, 0, w, h); guarda = { cv: copiaMar, x: x0, y: y0, w, h, ox: cx, oy: cy, t }; } return true;
}
/** La ola en rebanadas: cada una con su lugar en el piso (para el orden del mundo). Se pintan todas juntas la primera vez que se pide una. */
export function pedazosOla(c: CanvasRenderingContext2D, aP: AP, j: Juego, q: PideMar, t: number): { x: number; y: number; draw: () => void }[] {
  if (!mar3() || !q.olas.length) return []; const out: { x: number; y: number; draw: () => void }[] = [], L: (Pedazo & { i: number; k: number })[] = []; let hecho = false, AW = 0, AH = 0;
  q.olas.slice(0, 2).forEach((o, i) => { const ux = Math.cos(o.ang), uy = Math.sin(o.ang), n = Math.ceil(o.ancho * 2); if (o.alto < 2) return;
    for (let k = 0; k < Math.min(n, N_REB); k++) { const q0 = -o.ancho + k, wx = o.x + ux * o.s - uy * (q0 + 0.5), wy = o.y + uy * o.s + ux * (q0 + 0.5); if (Math.abs(q0 - o.qg) < o.hw && Math.abs(q0 + 1 - o.qg) < o.hw) continue; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of [o.s - 2.5, o.s + 1]) for (const a of [q0, q0 + 1]) { const [X, Y] = aP(o.x + ux * s - uy * a, o.y + uy * s + ux * a); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const P: Pedazo & { i: number; k: number } = { cx: wx, cy: wy, X: Math.floor(x0) - 1, Y: Math.floor(y0 - o.alto * 1.15) - 2, w: Math.ceil(x1 - x0) + 3, h: Math.ceil(y1 - y0 + o.alto * 1.15) + 5, ox: 0, oy: 0, i, k: q0 }; L.push(P); out.push({ x: wx, y: wy, draw: () => { if (!hecho) { hecho = true; let X = 0, Y = 0, F = 0; for (const z of L) { if (X + z.w > 1024) { X = 0; Y += F; F = 0; } z.ox = X; z.oy = Y; X += z.w; F = Math.max(F, z.h); AW = Math.max(AW, X); } AH = Y + F; correr(T!.ola, aP, j, q, t, L, AW, AH, L); } c.save(); c.imageSmoothingEnabled = false; c.drawImage(T!.cv, P.ox, P.oy, P.w, P.h, P.X, P.Y, P.w, P.h); c.restore(); } }); }
  }); return out;
}
const DAT = new Float32Array(8 * 40), V4 = new Float32Array(32), V4b = new Float32Array(32);
function correr(pr: Prog, aP: AP, j: Juego, q: PideMar, t: number, L: Pedazo[], w: number, h: number, reb?: { i: number; k: number }[]) {
  const Z = T!, { gl, cv } = Z, t0 = performance.now(); if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, Math.ceil(w / 64) * 64); cv.height = Math.max(cv.height, Math.ceil(h / 64) * 64); }
  const U = (n: string) => { let l = pr.u.get(n); if (l === undefined) pr.u.set(n, (l = gl.getUniformLocation(pr.pr, n))); return l; }, clave = j.zona.id + '|' + j.zona.semilla + '|' + q.cx.toFixed(2) + '|' + q.cy.toFixed(2); gl.useProgram(pr.pr); gl.bindVertexArray(Z.vao);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, Z.sala); if (Z.clave !== clave) { Z.clave = clave; const n = LADO * PORC; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, salaDe(j.zona, q.cx, q.cy)); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, a, b); }
  gl.uniform1i(U('uSala'), 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, Z.ruido); gl.uniform1i(U('uRuido'), 0);
  L.forEach((z, i) => { DAT.set([z.X, z.Y, z.X + z.w, z.Y + z.h, z.ox, z.oy, reb ? reb[i]!.i : 0, reb ? reb[i]!.k : 0], i * 8); }); gl.bindBuffer(gl.ARRAY_BUFFER, Z.vb); gl.bufferData(gl.ARRAY_BUFFER, DAT.subarray(0, L.length * 8), gl.DYNAMIC_DRAW);
  // (el punto del mundo que hace de referencia, clavado a un punto entero: nada titila al andar la cámara)
  const rx = Math.round(q.cx), ry = Math.round(q.cy), [ox, oy] = aP(rx, ry); gl.uniform2f(U('uTam'), cv.width, cv.height); gl.uniform1f(U('uAlto'), cv.height); gl.uniform2f(U('uRef'), rx, ry); gl.uniform2f(U('uOri'), Math.round(ox), Math.round(oy)); gl.uniform2f(U('uCen'), q.cx, q.cy); gl.uniform1f(U('uT'), t % 900); gl.uniform1f(U('uR'), q.r); gl.uniform1f(U('uNivel'), q.nivel); gl.uniform1f(U('uHondo'), q.hondo);
  const pon = (n: string, A: readonly (readonly number[])[], max: number, B: Float32Array = V4) => { const k = Math.min(max, A.length); for (let i = 0; i < k; i++) for (let e = 0; e < 4; e++) B[i * 4 + e] = A[i]![e] ?? 0; if (k) gl.uniform4fv(U(n), B.subarray(0, k * 4)); return k; };
  gl.uniform1i(U('uNA'), pon('uAire[0]', q.aire, 4)); gl.uniform1i(U('uNC'), pon('uCue[0]', q.cuerpos, 6)); const O = q.olas.slice(0, 2); gl.uniform1i(U('uNO'), pon('uOlaA[0]', O.map((o) => [o.x, o.y, o.ang, o.s]), 2)); pon('uOlaB[0]', O.map((o) => [o.qg, o.hw, o.ancho, o.a]), 2); if (reb) gl.uniform1fv(U('uAltos[0]'), O.map((o) => o.alto));
  if (!reb) { const F = luces.filter((l) => !l.blanca && l.h > 4 && l.k > 0.12 && l.r > 40).sort((a, b) => b.k * b.r - a.k * a.r).slice(0, 8); pon('uLuz[0]', F.map((l) => [l.x, l.y, l.h, 18 + l.h * 0.7]), 8); gl.uniform1i(U('uNL'), pon('uLuc[0]', F.map((l) => [(l.c[0] / 255) * l.k, (l.c[1] / 255) * l.k, (l.c[2] / 255) * l.k]), 8, V4b)); }
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.length); gl.bindVertexArray(null); medida.ms += performance.now() - t0; medida.n++;
}
G.__mar3 = () => ({ listo: !!T?.lista, mal: T === null, ms: medida.n ? +(medida.ms / medida.n).toFixed(2) : 0, n: medida.n });
