// Las marcas del piso de las peleas de jefe, pintadas por la tarjeta (27 dic 2026). Al lado de los jefes esculpidos (render/jefe3d.ts), los avisos hechos de puntos y trama se veían como dibujos de otro
// juego: un tablero de ajedrez transparente encima de medio cuerpo. Acá cada aviso es una marca del piso con la materia de quien la hace: brasa que se abre en grietas (la Abadesa), sol grabado (Khamer-Ul),
// pantano que tiembla con el tambor (la Madre), escarcha que cuaja (Hjaldur), piso que bebe (Ozmaren), mar con su luz (la Campana) y oro que sangra (Aun-Saar).
//
// Cómo se usa. Quien dibuja sigue llamando a lo de siempre (`aro`, `rellena`, `trazo`, `cheuron`...): mientras se graba (`conMarcas`), en vez de pintar puntos dejan acá su pedido y al final salen todos
// juntos en dos hojas: lo que tapa (tinta, sombra, materia) y lo que suma luz. Los tamaños, los tiempos y los colores son los mismos: la pelea no cambia y se lee igual o mejor. Los pedidos:
//   disco(x, y, r, col, a)                     un relleno redondo                 region(x, y, r0, r, a0, a1, col, a)   un anillo o un sector relleno
//   curva(x, y, r, col, a, g, giro, hueco, a0, a1)  la línea de un círculo       recta(x0, y0, x1, y1, col, a, g, aura) una línea
//   franja(x, y, ang, s0, s1, w, col, a)       una banda recta (la del cetro)     flecha(x, y, ang, col, a)              un cheurón
//   materia(que, x, y, r0, r, a0, a1, a, k)    una placa de verdad: hielo, barro, agua, brasas o sangre, con la orilla irregular
// Todo en casillas del mundo; `g` en puntos. Va al grano del mundo (un punto por punto), como el cuerpo del jefe. Sin WebGL2, o con `__avisosDePuntos`, queda lo de antes.
const G = globalThis as any, TAU = Math.PI * 2;
type AP = (x: number, y: number) => [number, number];
export type Que = 'hielo' | 'barro' | 'agua' | 'brasas' | 'sangre' | 'sombra';
const QUE: Record<Que, number> = { hielo: 0, barro: 1, agua: 2, brasas: 3, sangre: 4, sombra: 5 };
/** El dibujo de cada jefe adentro de sus marcas y el color de su aura (uno que no hay en su sala: se lee sobre lo claro y sobre lo oscuro). */
export const ESTILO: Record<string, { e: number; filo: string }> = {
  abadesa: { e: 0, filo: '#38e8ff' }, rey_sin_sombra: { e: 1, filo: '#38f0ff' }, madre_cienaga: { e: 2, filo: '#ff48d8' }, rey_escarcha: { e: 3, filo: '#ff2a3c' }, senor_demonio: { e: 4, filo: '#40f4ff' }, campana_ahoga: { e: 5, filo: '#ffb028' }, aun_saar: { e: 6, filo: '#ff1a52' },
};
const N = 20; // (números por pedido: cinco cuartetos)
interface Op { d: number[]; caja: [number, number, number, number]; linea: boolean }
let graba: Op[] | null = null, enC: CanvasRenderingContext2D | null = null, P: AP = (x, y) => [x, y];
/** ¿Se está grabando para este lienzo? Entonces `aro`, `rellena` y compañía dejan su pedido en vez de pintar puntos. (Lo que se hornea en un lienzo propio sigue a puntos.) */
export const grabando = (c: CanvasRenderingContext2D) => graba !== null && c === enC;
const colores = new Map<string, [number, number, number]>(); let lector: CanvasRenderingContext2D | null = null;
function rgb(c: string): [number, number, number] {
  let v = colores.get(c); if (v) return v;
  if (/^#[0-9a-f]{6}$/i.test(c)) v = [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];
  else { const m = /^rgba?\(([^)]+)\)/.exec(c); if (m) { const q = m[1]!.split(',').map(Number); v = [q[0]! / 255, q[1]! / 255, q[2]! / 255]; } else { lector ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })!; lector.fillStyle = c; const s = lector.fillStyle as string; v = /^#[0-9a-f]{6}$/i.test(s) ? rgb(s) : [1, 1, 1]; } }
  colores.set(c, v); return v;
}
const ell = (x: number, y: number, r: number, m: number): [number, number, number, number] => { const [a, b] = P(x, y); return [a - r * 22.7 - m, b - r * 11.4 - m, a + r * 22.7 + m, b + r * 11.4 + m]; };
function op(tipo: number, x: number, y: number, r: number, r0: number, a0: number, a1: number, g: number, col: string | [number, number, number], a: number, giro: number, hueco: number, x1: number, y1: number, sem: number, k: number, caja: [number, number, number, number], linea: boolean, aura = 0) {
  if (!graba || a <= 0.004) return; const c = typeof col === 'string' ? rgb(col) : col; graba.push({ d: [tipo, x, y, r, r0, a0, a1, g, c[0], c[1], c[2], Math.min(1, a), giro, hueco, x1, y1, sem, k, aura, 0], caja, linea });
}
const semilla = (x: number, y: number) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
export function region(x: number, y: number, r0: number, r: number, a0: number, a1: number, col: string, a: number) { if (r > 0.02) op(0, x, y, r, Math.max(0, r0), a0, a1, 0, col, a, 0, 0, 0, 0, semilla(x, y), 0, ell(x, y, r, 3), false); }
export const disco = (x: number, y: number, r: number, col: string, a: number) => region(x, y, 0, r, 0, TAU, col, a);
export function curva(x: number, y: number, r: number, col: string, a: number, g = 2, giro = 0, hueco = 0, a0 = 0, a1 = TAU) { if (r > 0.02) op(1, x, y, r, 0, a0 + giro, a1 + giro, g, col, a, giro, hueco, 0, 0, semilla(x, y), 0, ell(x, y, r, 16), true, hueco ? 0 : 1); }
/** Una línea recta. `aura`: es el canto de un aviso (lleva por fuera el color que no hay en la sala). */
export function recta(x0: number, y0: number, x1: number, y1: number, col: string, a: number, g = 2, aura = false) { const [ax, ay] = P(x0, y0), [bx, by] = P(x1, y1); op(2, x0, y0, 0, 0, 0, 0, g, col, a, 0, 0, x1, y1, semilla(x0, y1), 0, [Math.min(ax, bx) - 16, Math.min(ay, by) - 16, Math.max(ax, bx) + 16, Math.max(ay, by) + 16], true, aura ? 1 : 0); }
/** `suave`: 1 o -1 deshace en el piso el costado de ese lado y la punta (el agua que va a pasar, sin canto de regla). */
export function franja(x: number, y: number, ang: number, s0: number, s1: number, w: number, col: string, a: number, suave = 0) {
  const ux = Math.cos(ang), uy = Math.sin(ang), e: [number, number][] = [[s0, -w], [s0, w], [s1, -w], [s1, w]].map(([s, q]) => P(x + ux * s! - uy * q!, y + uy * s! + ux * q!));
  op(3, x + ux * s0, y + uy * s0, w, 0, 0, 0, 0, col, a, suave, 0, x + ux * s1, y + uy * s1, semilla(x, y), 0, [Math.min(...e.map((q) => q[0])) - 3, Math.min(...e.map((q) => q[1])) - 3, Math.max(...e.map((q) => q[0])) + 3, Math.max(...e.map((q) => q[1])) + 3], false);
}
/** Un cheurón (la punta de una flecha) que señala el rumbo `an`. `t` su tamaño (1 el de siempre). */
export function flecha(x: number, y: number, an: number, col: string, a: number, t = 1) {
  const px = x + Math.cos(an) * 0.45 * t, py = y + Math.sin(an) * 0.45 * t; for (const s of [-1, 1]) recta(px, py, x + Math.cos(an) * 0.03 * t - Math.sin(an) * s * 0.6 * t, y + Math.sin(an) * 0.03 * t + Math.cos(an) * s * 0.6 * t, col, a, 3);
}
/** Una placa de materia en el piso. `k` (0 a 1) es lo suyo: el hielo que se quiebra, las brasas que se avivan, el barro que hierve. */
export function materia(que: Que, x: number, y: number, r0: number, r: number, a0: number, a1: number, a: number, k = 0, sem = semilla(x, y)) { if (r > 0.02) op(4, x, y, r, Math.max(0, r0), a0, a1, QUE[que], [1, 1, 1], a, 0, 0, 0, 0, sem, k, ell(x, y, r * 1.12, 4), false); }

// ------------------------------------------------------------------ el pincel
const VS = `#version 300 es
precision highp float; layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2; layout(location=3) in vec4 a3; layout(location=4) in vec4 a4; layout(location=5) in vec4 aB;
uniform vec2 uTam; flat out vec4 A, B, C, D, E;
void main() { A = a0; B = a1; C = a2; D = a3; E = a4; vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)), p = mix(aB.xy, aB.zw, q); gl_Position = vec4(p.x / uTam.x * 2.0 - 1.0, 1.0 - p.y / uTam.y * 2.0, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRef, uOri, uPane; uniform float uT, uAlto, uFino; uniform int uCual, uEst; uniform vec3 uFilo;
flat in vec4 A, B, C, D, E; out vec4 o;
const float PI = 3.14159265, TAU = 6.2831853;
float h1(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return s / 0.9375; }
/* celdas: x la distancia al borde entre dos celdas, y un azar de la celda, z la distancia al centro */
vec3 ce(vec2 p) { vec2 n = floor(p), f = fract(p), mr = vec2(0.0), mg = vec2(0.0); float md = 8.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), q = n + g, r = g + vec2(h2(q), h2(q + 31.7)) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  float me = 8.0; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(float(i), float(j)), q = n + g, r = g + vec2(h2(q), h2(q + 31.7)) - f; vec2 d = r - mr; if (dot(d, d) > 1e-5) me = min(me, dot(0.5 * (mr + r), normalize(d))); } return vec3(me, h2(n + mg + 5.1), sqrt(md)); }
float vuelta(float a) { return a - TAU * floor((a + PI) / TAU); }
/* de casillas a puntos: cuántas casillas cambia la distancia al centro por punto de pantalla, hacia donde queda q */
float porPunto(vec2 q, float l) { return length(vec2((q.x - q.y) / 32.0, (q.x + q.y) / 16.0)) / max(l, 1e-4); }
float gris(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
/* el dibujo de adentro de un relleno según de quién es la marca: 0 a 1,6 */
float dibujo(vec2 w, vec2 q, float l, float an, float r) {
  if (uEst == 0) { vec3 v = ce(w * 1.35 + 0.35 * fb(w * 2.0)); float la = 0.55 + 0.45 * sin(uT * 3.0 + v.y * 9.0 + l * 2.0); return 0.28 + 1.25 * smoothstep(0.11, 0.0, v.x) * la + 0.35 * fb(w * 2.6 - uT * 0.35); }
  if (uEst == 1) { float ray = pow(0.5 + 0.5 * sin(an * 18.0 + 0.8 * sin(l * 2.0)), 3.0), ci = smoothstep(0.10, 0.02, abs(fract(l * 1.4 - uT * 0.22) - 0.5)); return 0.36 + 0.55 * ray * smoothstep(0.2, 1.4, l) + 0.6 * ci + 0.25 * fb(w * 4.0 + uT * 0.4); }
  if (uEst == 2) { float on = 0.5 + 0.5 * sin(l * 11.0 - uT * 7.0 + 1.6 * fb(w * 1.2)); return 0.22 + 0.85 * pow(on, 3.0) + 0.55 * fb(w * 2.2 + vec2(uT * 0.12, -uT * 0.09)); }
  if (uEst == 3) { vec3 v = ce(w * 1.7); float fa = 0.35 + 0.5 * v.y; return fa + 0.95 * smoothstep(0.05, 0.0, v.x) + 1.1 * step(0.985, h2(floor(w * 16.0) + floor(uT * 3.0 + v.y * 5.0))); }
  if (uEst == 4) { float ve = fb(vec2(an * 2.6 + 2.0 * fb(w * 0.7), l * 1.3 + uT * 1.25)); return 0.18 + 1.5 * smoothstep(0.16, 0.02, abs(ve - 0.52)) + 0.35 * fb(w * 3.0); }
  if (uEst == 5) { float c1 = ce(w * 1.05 + vec2(uT * 0.23, -uT * 0.17)).x, c2 = ce(w * 1.4 - vec2(uT * 0.19, uT * 0.26) + 4.0).x; return 0.30 + 1.15 * pow(1.0 - clamp(min(c1, c2) * 3.2, 0.0, 1.0), 4.0) + 0.3 * fb(w * 1.8 + uT * 0.2); }
  float ro = pow(abs(sin(an * 7.0 + 0.6 * sin(l * 5.0 - uT))), 10.0), an2 = smoothstep(0.09, 0.0, abs(fract(l * 1.1) - 0.5)); vec3 v = ce(w * 0.9); return 0.26 + 0.7 * ro * smoothstep(0.3, 1.2, l) + 0.75 * an2 + 0.8 * smoothstep(0.05, 0.0, v.x) * (0.5 + 0.5 * sin(uT * 2.2 + v.y * 9.0));
}
void linea(float d, float g, float s, float vis, out vec4 tapa, out vec3 luz) {
  /* d: distancia en puntos a la línea; s: lugar a lo largo, en casillas. El canto oscuro por fuera, el cuerpo que respira de grueso, brasas que corren y su resplandor */
  float n = vn(vec2(s * 2.3, uT * 1.6 + E.x * 9.0)), w = (g * (0.72 + 0.5 * n) + uFino) * 0.5, ad = abs(d), al = C.w * vis, cu = smoothstep(w + 0.55, w - 0.35, ad), os = smoothstep(w + 2.4, w + 0.9, ad); vec3 col = C.rgb; float cl = gris(col);
  float br = pow(vn(vec2(s * 1.2 - uT * 1.5, E.x * 31.0)), 5.0) * 1.6; tapa = vec4(vec3(0.030, 0.018, 0.016) * os * 0.80 * al, os * 0.80 * al); vec3 cc = col * (0.80 + 0.35 * n); tapa = vec4(cc * cu * al, cu * al) + tapa * (1.0 - cu * al);
  luz = col * al * (exp(-ad / 2.4) * 0.38 + exp(-ad / 7.5) * 0.20 + cu * br * 0.7) * smoothstep(0.02, 0.35, cl) + uFilo * al * al * exp(-max(d - w - 1.0, 0.0) / 3.6) * step(0.0, d) * 0.30 * E.z;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x - uPane.x, uAlto - (gl_FragCoord.y - uPane.y)) - uOri, w = uRef + vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0); vec4 tapa = vec4(0.0); vec3 luz = vec3(0.0);
  int tipo = int(A.x + 0.5); vec2 c = A.yz; float r = A.w, r0 = B.x, a0 = B.y, a1 = B.z, g = B.w; vec2 q = w - c; float l = length(q), an = atan(q.y, q.x), pp = porPunto(q, l); bool todo = a1 - a0 > TAU - 0.02; float mid = 0.5 * (a0 + a1), me = 0.5 * (a1 - a0), fa = todo ? -9.0 : (abs(vuelta(an - mid)) - me) * l * 19.0;
  if (tipo == 0 || tipo == 3) { /* un relleno: de, los puntos hacia adentro del borde más cercano */
    float de, sua = 1.0; if (tipo == 0) { de = min((r - l) / pp, r0 > 0.01 ? (l - r0) / pp : 1e3); if (!todo) de = min(de, -fa); } else { vec2 e = D.zw - c; float L = length(e); vec2 u = e / max(L, 1e-4), v = vec2(-u.y, u.x); float s = dot(q, u), t = dot(q, v), ps = length(vec2((u.x - u.y) / 32.0, (u.x + u.y) / 16.0)), pt = length(vec2((v.x - v.y) / 32.0, (v.x + v.y) / 16.0)); de = min(min(s, L - s) / ps, (r - abs(t)) / pt); an = t * 2.0; l = s; if (abs(D.x) > 0.5) { float on = (vn(w * 1.1 + uT * 0.5) - 0.5) * 1.6; sua = smoothstep(0.1, 2.6, (D.x > 0.0 ? r - t : r + t) + on) * smoothstep(0.1, 2.4, L - s + on); } }
    float cu = smoothstep(-0.6, 0.9, de) * sua; if (cu <= 0.0) { discard; } vec3 col = C.rgb; float a = C.w * cu, L = gris(col), os = smoothstep(0.17, 0.05, L);
    float d = dibujo(w, q, l, an, r), bo = exp(-max(de, 0.0) / 6.5); if (tipo == 3) d = 0.30 + 1.1 * pow(0.5 + 0.5 * sin(l * 5.0 - uT * 9.0), 6.0) + 0.4 * fb(w * 3.0);
    float ta = mix(0.24 + 0.16 * min(d, 1.4) + 0.22 * bo, 0.50 + 0.22 * fb(w * 2.4) + 0.12 * bo, os); tapa = vec4(col * mix(0.72, 1.0, os), 1.0) * a * ta; luz = col * a * (0.16 * d + 0.26 * bo * (0.7 + 0.5 * vn(w * 6.0 + uT))) * (1.0 - os);
  } else if (tipo == 1) { /* la línea de un círculo */
    float d = (l - r) / pp, vis = todo ? 1.0 : smoothstep(1.2, -0.6, fa); if (abs(d) > 24.0 || vis <= 0.0) discard; if (D.y > 0.5) { float u = fract((an - a0) / max(1e-3, a1 - a0)) * D.y; u = fract(u); vis *= smoothstep(0.36, 0.46, u) * smoothstep(1.0, 0.94, u); }
    linea(d, g, (an + PI) * r, vis, tapa, luz);
  } else if (tipo == 2) { /* una recta, medida en la pantalla */
    vec2 e = D.zw - c, sp = vec2((q.x - q.y) * 16.0, (q.x + q.y) * 8.0), se = vec2((e.x - e.y) * 16.0, (e.x + e.y) * 8.0); float h = clamp(dot(sp, se) / max(1e-4, dot(se, se)), 0.0, 1.0), d = length(sp - se * h); if (d > 24.0) discard; linea(d, g, h * length(e) + E.x * 7.0, 1.0, tapa, luz);
  } else { /* una placa de materia, con la orilla que no es un círculo */
    int que = int(g + 0.5); float k = E.y, sm = E.x * 40.0, on = (fb(w * 1.5 + sm) - 0.5) * (que == 0 ? 0.20 : 0.42), de = min((r * (1.0 + on * min(1.0, 1.4 / r)) - l) / pp, r0 > 0.01 ? (l - r0) / pp : 1e3); if (!todo) de = min(de, -fa + on * 14.0); float cu = smoothstep(-0.7, 1.1, de), a = C.w * cu; if (a <= 0.002) discard; float bo = exp(-max(de, 0.0) / 5.0);
    if (que == 0) { vec3 v = ce(w * 1.15 + sm), v2 = ce(w * 3.4 + sm); float f = fb(w * 2.2 + sm), gr = smoothstep(0.035 + 0.05 * k, 0.0, v.x), fi = smoothstep(0.03, 0.0, v2.x) * 0.4, ho = smoothstep(0.35, 0.8, f); vec3 cc = mix(vec3(0.10, 0.24, 0.38), vec3(0.42, 0.64, 0.80), 0.25 + 0.5 * v.y * ho + 0.25 * f); cc = mix(cc, vec3(0.86, 0.95, 1.0), clamp(gr * (0.55 + 0.45 * k) + fi * (0.4 + 0.6 * f) + bo * (0.55 + 0.45 * vn(w * 9.0)), 0.0, 1.0)); float ta = a * (0.62 + 0.16 * f + 0.2 * bo + 0.15 * k); tapa = vec4(cc, 1.0) * min(ta, 1.0);
      float lu = pow(max(0.0, sin((w.x + w.y * 0.35) * 1.3 - uT * 0.9 + f * 3.0)), 24.0); luz = vec3(0.62, 0.85, 1.0) * a * (0.22 * lu + 0.5 * k * gr + 0.9 * step(0.992, h2(floor(w * 15.0) + floor(uT * 2.0 + v.y * 7.0))) + 0.10 * bo); }
    else if (que == 1) { float f = fb(w * 1.8 + sm + vec2(uT * 0.05, 0.0)), bu = 0.0, br = 0.0; for (int i = 0; i < 6; i++) { float fi = float(i), ci = uT * (0.55 + 0.25 * h1(fi + sm)) + h1(fi * 3.1 + sm), n = floor(ci), u = fract(ci), an2 = h1(n * 7.0 + fi) * TAU, rr = sqrt(h1(n * 3.0 + fi * 5.0)) * r * 0.78, d = length(q - vec2(cos(an2), sin(an2)) * rr), R = (0.10 + 0.16 * h1(n + fi)) * smoothstep(0.0, 0.6, u); bu = max(bu, smoothstep(0.035, 0.0, abs(d - R)) * step(u, 0.92)); br = max(br, smoothstep(0.05, 0.0, length(q - vec2(cos(an2), sin(an2)) * rr + vec2(0.05, 0.05) * R * 6.0)) * step(u, 0.9)); }
      vec3 cc = mix(vec3(0.055, 0.052, 0.018), vec3(0.23, 0.22, 0.075), smoothstep(0.3, 0.75, f)); cc = mix(cc, vec3(0.42, 0.42, 0.17), bu * 0.8); tapa = vec4(cc, 1.0) * a * (0.86 + 0.1 * bo); float br2 = pow(smoothstep(0.52, 0.66, fb(w * 3.1 + vec2(uT * 0.10, sm))), 3.0); luz = vec3(0.62, 0.68, 0.34) * a * (0.20 * br2 + 0.5 * br) + vec3(0.55, 0.62, 0.20) * a * bo * 0.10; }
    else if (que == 2) { float c1 = ce(w * 0.95 + vec2(uT * 0.21, -uT * 0.16)).x, c2 = ce(w * 1.3 - vec2(uT * 0.18, uT * 0.23) + 4.0).x, ca = pow(1.0 - clamp(min(c1, c2) * 3.0, 0.0, 1.0), 5.0), es = smoothstep(0.55, 0.75, fb(w * 4.0 + uT * 0.4)) * bo * 1.5; vec3 cc = mix(vec3(0.020, 0.085, 0.095), vec3(0.055, 0.24, 0.25), fb(w * 0.8 + uT * 0.07)); cc = mix(cc, vec3(0.80, 0.94, 0.90), clamp(es, 0.0, 0.9)); tapa = vec4(cc, 1.0) * a * 0.80; luz = vec3(0.36, 0.80, 0.76) * a * (0.42 * ca + 0.10 * bo); }
    else if (que == 3) { vec3 v = ce(w * 2.1 + sm); float f = fb(w * 3.0 + sm), la = 0.6 + 0.4 * sin(uT * 2.6 + v.y * 11.0), gr = smoothstep(0.16, 0.0, v.x) * la, ca = clamp(k * 1.2 - v.z * 0.5 + 0.25 * f, 0.0, 1.0); vec3 cc = mix(vec3(0.045, 0.030, 0.026), vec3(0.13, 0.085, 0.070), v.y * f); cc = mix(cc, vec3(0.62, 0.13, 0.02), gr * (0.4 + 0.6 * k)); tapa = vec4(cc, 1.0) * a * 0.90; luz = (vec3(1.0, 0.36, 0.06) * gr * (0.25 + 0.75 * k) + vec3(1.0, 0.72, 0.34) * smoothstep(0.05, 0.0, v.x) * la * k * 0.8 + vec3(1.0, 0.30, 0.05) * ca * 0.30) * a * 0.85; }
    else if (que == 4) { float f = fb(w * 1.7 + sm), br = pow(smoothstep(0.50, 0.68, fb(w * 2.6 + vec2(uT * 0.06, sm))), 3.0); vec3 cc = mix(vec3(0.085, 0.006, 0.010), vec3(0.30, 0.020, 0.024), f); tapa = vec4(cc, 1.0) * a * 0.92; luz = vec3(1.0, 0.42, 0.34) * a * (0.26 * br + 0.10 * bo + 0.18 * k * f); }
    else { float f = fb(vec2(an * 2.0, l * 1.6 - uT * 0.7) + sm), de2 = smoothstep(0.35, 0.75, f); tapa = vec4(vec3(0.012, 0.006, 0.022), 1.0) * a * (0.74 + 0.24 * de2); luz = vec3(0.50, 0.30, 0.95) * a * (bo * 0.30 + 0.16 * smoothstep(0.06, 0.0, abs(f - 0.5))); }
  }
  if (uCual == 0) o = min(tapa, vec4(1.0)); else { luz = max(luz, vec3(0.0)); o = vec4(luz, max(luz.r, max(luz.g, luz.b))); }
}`;
interface Pincel { cv: HTMLCanvasElement; gl: WebGL2RenderingContext; pr: WebGLProgram; u: Record<string, WebGLUniformLocation | null>; vao: WebGLVertexArrayObject; vb: WebGLBuffer; dat: Float32Array; lista: boolean; par: any }
let T: Pincel | null | undefined; const medida = { ms: 0, n: 0 };
function pincel(): Pincel | null {
  if (T !== undefined) return T; const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null; if (!gl) return (T = null);
  const pr = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); (pr as any)[t === gl.VERTEX_SHADER ? 'v' : 'f'] = o; } gl.linkProgram(pr);
  const vao = gl.createVertexArray()!, vb = gl.createBuffer()!; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); const PASO = (N + 4) * 4; for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, PASO, i * 16); gl.vertexAttribDivisor(i, 1); }
  cv.addEventListener('webglcontextlost', () => { T = null; }); // (quedan los puntos de siempre)
  return (T = { cv, gl, pr, u: {}, vao, vb, dat: new Float32Array(64 * (N + 4)), lista: false, par: gl.getExtension('KHR_parallel_shader_compile') });
}
/** ¿El pincel está listo? Compila sin frenar: hasta que termina, quien llama sigue con los puntos. */
export function marcas3(): boolean {
  if (G.__avisosDePuntos) return false; const t = pincel(); if (!t || t.gl.isContextLost()) return false; if (t.lista) return true; const { gl, pr } = t;
  if (t.par && !gl.getProgramParameter(pr, t.par.COMPLETION_STATUS_KHR)) return false;
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('marcas del piso:', gl.getShaderInfoLog((pr as any).v), gl.getShaderInfoLog((pr as any).f), gl.getProgramInfoLog(pr)); T = null; return false; }
  for (const n of ['uRef', 'uOri', 'uPane', 'uT', 'uAlto', 'uFino', 'uCual', 'uEst', 'uFilo', 'uTam']) t.u[n] = gl.getUniformLocation(pr, n); return (t.lista = true);
}
/** Pinta los pedidos en `c` (que lleva puesta la vista del mundo). */
function pintar(c: CanvasRenderingContext2D, aP: AP, L: Op[], jefe: string, t: number, alfa: number, fino: number): boolean {
  const Z = pincel(); if (!Z || !L.length) return false; const t0 = performance.now(), { gl, cv, u } = Z, M = c.getTransform(), es = ESTILO[jefe] ?? ESTILO.abadesa!; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const q of L) { x0 = Math.min(x0, q.caja[0]); y0 = Math.min(y0, q.caja[1]); x1 = Math.max(x1, q.caja[2]); y1 = Math.max(y1, q.caja[3]); }
  // (solo lo que se ve: la hoja de adonde va, pasada a puntos del mundo)
  x0 = Math.floor(Math.max(x0, -M.e / M.a - 1)); y0 = Math.floor(Math.max(y0, -M.f / M.d - 1)); x1 = Math.ceil(Math.min(x1, (c.canvas.width - M.e) / M.a + 1)); y1 = Math.ceil(Math.min(y1, (c.canvas.height - M.f) / M.d + 1)); const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return true;
  if (cv.width < w * 2 || cv.height < h) { cv.width = Math.max(cv.width, Math.ceil(w / 64) * 128); cv.height = Math.max(cv.height, Math.ceil(h / 64) * 64); }
  const n = L.length, S = N + 4; if (Z.dat.length < n * S) Z.dat = new Float32Array(n * S * 2); const D = Z.dat; L.forEach((q, i) => { D.set(q.d, i * S); D[i * S + N] = Math.max(0, Math.floor(q.caja[0] - x0)); D[i * S + N + 1] = Math.max(0, Math.floor(q.caja[1] - y0)); D[i * S + N + 2] = Math.min(w, Math.ceil(q.caja[2] - x0)); D[i * S + N + 3] = Math.min(h, Math.ceil(q.caja[3] - y0)); });
  // (el punto del mundo que hace de referencia: el primero de la lista, clavado a un punto entero de la pantalla para que nada titile al andar la cámara)
  const rx = Math.round(L[0]!.d[1]!), ry = Math.round(L[0]!.d[2]!), [ox, oy] = aP(rx, ry), f = es.filo;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(Z.pr); gl.bindVertexArray(Z.vao); gl.bindBuffer(gl.ARRAY_BUFFER, Z.vb); gl.bufferData(gl.ARRAY_BUFFER, D.subarray(0, n * S), gl.DYNAMIC_DRAW); gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0); const base = cv.height - h;
  gl.uniform2f(u.uTam!, w, h); gl.uniform2f(u.uRef!, rx, ry); gl.uniform2f(u.uOri!, Math.round(ox) - x0, Math.round(oy) - y0); gl.uniform1f(u.uT!, t % 600); gl.uniform1f(u.uAlto!, h); gl.uniform1f(u.uFino!, fino); gl.uniform1i(u.uEst!, es.e); gl.uniform3f(u.uFilo!, ...rgb(f));
  for (let i = 0; i < 2; i++) { gl.viewport(i * w, base, w, h); gl.scissor(i * w, base, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.uPane!, i * w, base); gl.uniform1i(u.uCual!, i); if (i) gl.blendFunc(gl.ONE, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  gl.bindVertexArray(null); c.save(); c.imageSmoothingEnabled = false; c.globalAlpha *= alfa; c.globalCompositeOperation = 'source-over'; c.drawImage(cv, 0, 0, w, h, x0, y0, w, h); c.globalCompositeOperation = 'lighter'; c.drawImage(cv, w, 0, w, h, x0, y0, w, h); c.restore(); medida.ms += performance.now() - t0; medida.n++; return true;
}
/** Corre `dibuja` grabando: lo que pida con las funciones de arriba sale al final en `c`, todo junto. `soloLineas`: sin rellenos (para lo que se pinta encima de un cuerpo). `fino`: puntos de más de grueso (el teléfono). */
export function conMarcas(c: CanvasRenderingContext2D, aP: AP, jefe: string, t: number, dibuja: () => void, o: { alfa?: number; soloLineas?: boolean; fino?: number } = {}) {
  if (graba || !marcas3()) { dibuja(); return; } const L: Op[] = (graba = []), P0 = P; P = aP; enC = c; try { dibuja(); } finally { graba = null; enC = null; P = P0; } const Q = o.soloLineas ? L.filter((q) => q.linea) : L; if (Q.length) pintar(c, aP, Q, jefe, t, o.alfa ?? 1, o.fino ?? 0);
}
G.__marcas3 = () => { const r = { lista: !!T?.lista, ms: medida.n ? medida.ms / medida.n : 0, n: medida.n }; medida.ms = medida.n = 0; return r; };
