// La materia de los cuerpos 3D (27 dic 2026): cada material se calcula en la tarjeta, punto por punto, con ruido en tres dimensiones pegado al cuerpo. No hay
// imágenes que se vean borrosas de cerca ni que haya que bajar: la porcelana se cuartea, la tela se deshace en brasa y el hierro se oxida igual a 200 puntos de
// alto en la pelea que a pantalla llena en la película. La luz es física (GGX), con oclusión horneada, sombra de verdad y un entorno chico para los metales.
// (sin comillas invertidas adentro de los pinceles)

/** El ruido de todo: una textura de 64 x 64 x 64 que se repite. r y g manchas (dos familias), b celdas (distancia), a filo entre celdas. La pinta la tarjeta. */
export const F_RUIDO = `#version 300 es
precision highp float; precision highp int; uniform float uZ; layout(location=0) out vec4 o;
uint H(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v.x ^ (v.y << 7u) ^ v.z; }
vec3 g3(ivec3 c, int P, uint s) { c = ((c % P) + P) % P; uint h = H(uvec3(c) + uvec3(s * 131u, s * 17u, s)); float a = float(h & 0xffffu) / 65535.0 * 6.2831853, b = float(h >> 16u) / 65535.0 * 2.0 - 1.0, k = sqrt(max(0.0, 1.0 - b * b)); return vec3(cos(a) * k, sin(a) * k, b); }
float per(vec3 p, int P, uint s) { p *= float(P); ivec3 i = ivec3(floor(p)); vec3 f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float r = 0.0;
  for (int k = 0; k < 8; k++) { ivec3 d = ivec3(k & 1, (k >> 1) & 1, k >> 2); vec3 w = mix(1.0 - u, u, vec3(d)); r += w.x * w.y * w.z * dot(g3(i + d, P, s), f - vec3(d)); } return r * 1.55; }
void main() { vec3 p = vec3(gl_FragCoord.xy / 64.0, uZ); float a = per(p, 8, 1u) * 0.56 + per(p, 16, 2u) * 0.29 + per(p, 32, 3u) * 0.15, b = per(p, 4, 5u) * 0.55 + per(p, 8, 6u) * 0.3 + per(p, 16, 7u) * 0.15;
  vec3 q = p * 8.0; ivec3 c = ivec3(floor(q)); float d1 = 9.0, d2 = 9.0; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { ivec3 k = c + ivec3(x, y, z), m = ((k % 8) + 8) % 8; uint h = H(uvec3(m) + 977u);
    vec3 s = vec3(k) + vec3(float(h & 1023u), float((h >> 10u) & 1023u), float((h >> 20u) & 1023u)) / 1023.0 - q; float d = length(s); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  o = vec4(clamp(0.5 + a, 0.0, 1.0), clamp(0.5 + b, 0.0, 1.0), clamp(d1 / 1.1, 0.0, 1.0), clamp((d2 - d1) * 1.6, 0.0, 1.0)); }`;
/** Las grietas finas: 4 celdas por lado en 96 x 96 x 96, con la distancia exacta al borde (r, en medias celdas) y el azar de cada celda (g). Con esto una veta de 2 mm sale entera y del mismo grueso
 *  (el filo de tRu tiene 8 puntos por celda: sirve para lo ancho). Solo se arma si alguna materia usa gr(). */
export const F_GRIETA = `#version 300 es
precision highp float; precision highp int; uniform float uZ; layout(location=0) out vec4 o;
uint H(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v.x ^ (v.y << 7u) ^ v.z; }
vec3 pun(ivec3 k, vec3 p, out uint h) { ivec3 m = ((k % 4) + 4) % 4; h = H(uvec3(m) + 4177u); return vec3(k) + vec3(float(h & 1023u), float((h >> 10u) & 1023u), float((h >> 20u) & 1023u)) / 1023.0 - p; }
void main() { vec3 p = vec3(gl_FragCoord.xy / 96.0, uZ) * 4.0, a = vec3(9.0); ivec3 c = ivec3(floor(p)); float d1 = 99.0; uint h, id = 0u; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 s = pun(c + ivec3(x, y, z), p, h); float d = dot(s, s); if (d < d1) { d1 = d; a = s; id = h; } }
  float e = 9.0; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 s = pun(c + ivec3(x, y, z), p, h), q = s - a; if (dot(q, q) > 1e-4) e = min(e, dot(0.5 * (a + s), normalize(q))); } o = vec4(clamp(e * 2.0, 0.0, 1.0), float(id & 255u) / 255.0, 0.0, 1.0); }`;
export const V_PLENO = `#version 300 es
out vec2 v; void main() { v = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0); gl_Position = vec4(v * 2.0 - 1.0, 0.0, 1.0); }`;

/** Lo que mueve cada punto con sus huesos (tH: fila 0 ahora, fila 1 el cuadro anterior; tres puntos por hueso). */
export const PIEL = `uniform highp sampler2D tH; uniform float uFija; uniform vec4 uF0, uF1, uF2;
void huesos(uvec4 b, vec4 w, int f, out vec4 r0, out vec4 r1, out vec4 r2) { if (uFija > 0.5) { r0 = uF0; r1 = uF1; r2 = uF2; return; } /* (27 dic 2026: el corte iba en 0.004 y un peso de 1/255 vale 0.0039: se lo saltaba, los pesos no sumaban 1 y el punto se corria hacia el origen del mundo: dientes y flecos en las uniones) */ float s = 0.0; r0 = r1 = r2 = vec4(0.0); for (int i = 0; i < 4; i++) { if (w[i] < 0.002) continue; int x = int(b[i]) * 3; s += w[i]; r0 += w[i] * texelFetch(tH, ivec2(x, f), 0); r1 += w[i] * texelFetch(tH, ivec2(x + 1, f), 0); r2 += w[i] * texelFetch(tH, ivec2(x + 2, f), 0); } s = s > 0.0 ? 1.0 / s : 1.0; r0 *= s; r1 *= s; r2 *= s; }
`;
export const V_CUERPO = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec3 aP; layout(location=1) in float aM; layout(location=2) in vec2 aN; layout(location=3) in uvec4 aB; layout(location=4) in vec4 aW; layout(location=5) in vec4 aX; layout(location=6) in vec2 aU;
uniform mat4 uVP, uVPa; uniform vec4 uC; uniform vec4 uUv; ${PIEL}
out vec3 vW, vN, vR; out vec2 vU; out vec4 vX, vCl, vAn; flat out int vM;
void main() { vec3 p = aP * uC.w + uC.xyz; vec3 n = vec3(aN, 1.0 - abs(aN.x) - abs(aN.y)); if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0); n = normalize(n);
  vec4 a, b, c, q = vec4(p, 1.0); huesos(aB, aW, 0, a, b, c); vW = vec3(dot(a, q), dot(b, q), dot(c, q)); vN = vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n)); huesos(aB, aW, 1, a, b, c); vec3 w = vec3(dot(a, q), dot(b, q), dot(c, q));
  vR = p; vU = aU * uUv.zw + uUv.xy; vX = aX; vM = int(aM + 0.5); vCl = uVP * vec4(vW, 1.0); vAn = uVPa * vec4(w, 1.0); gl_Position = vCl; }`;
/** La sombra: el mismo cuerpo visto desde la luz (la tela rota deja pasar). */
export const V_SOMBRA = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec3 aP; layout(location=1) in float aM; layout(location=3) in uvec4 aB; layout(location=4) in vec4 aW; layout(location=5) in vec4 aX; layout(location=6) in vec2 aU;
uniform mat4 uVP; uniform vec4 uC, uUv; ${PIEL}out vec2 vU; out vec4 vX; flat out int vM; out vec3 vR; void main() { vec4 a, b, c, q = vec4(aP * uC.w + uC.xyz, 1.0); huesos(aB, aW, 0, a, b, c); vR = q.xyz; vU = aU * uUv.zw + uUv.xy; vX = aX; vM = int(aM + 0.5); gl_Position = uVP * vec4(dot(a, q), dot(b, q), dot(c, q), 1.0); }`;

/** Lo que comparten todos los pinceles de materia. */
export const COMUN = `precision highp float; precision highp int; uniform highp sampler3D tRu, tGr; uniform float uT, uHuella, uJ;
#define ru(p) texture(tRu, p)
#define gr(p) texture(tGr, p)
float sm(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
/** El calor de la brasa: de negro a rojo hondo, naranja y casi blanco. */
vec3 brasa(float h) { h = max(h, 0.0); return vec3(1.0, 0.10, 0.012) * min(h, 1.0) * h * 1.5 + vec3(1.0, 0.40, 0.055) * pow(max(h - 0.32, 0.0), 1.4) * 4.6 + vec3(1.0, 0.78, 0.42) * pow(max(h - 0.95, 0.0), 1.6) * 6.0; }
/** La tela que se deshace: cuánto falta para el borde (menos de 0: no hay tela). u: metros, h: 0 firme a 1 deshecha. */
float jiron(vec2 u, float h, float s) { vec4 a = ru(vec3(u * vec2(1.15, 0.16), s)), b = ru(vec3(u * vec2(4.6, 0.62), s + 0.31)), c = ru(vec3(u * vec2(21.0, 3.4), s + 0.62)); float f = sm(0.012, 0.003, uHuella), n = a.r * 0.52 + mix(0.5, b.r, 0.35 + 0.65 * sm(0.03, 0.008, uHuella)) * 0.34 + mix(0.5, c.r, f) * 0.14; return 0.5 + (n - 0.5) * 3.1 + 0.16 - h * 1.12; }
`;
/** La biblioteca de materiales: color, aspereza, metal, luz propia, tela (vello), cera (luz que la atraviesa) y su relieve fino (metros). Cada jefe elige los suyos
 *  (Materia.hace) y puede traer otros. R: el punto en el cuerpo quieto (metros), u: metros sobre la tela, x: calor, oclusión, filo (0,5 es plano) y azar o borde. */
const SUP = `struct Sup { vec3 c; float a, m; vec3 e; float v, s, h; };
uniform float uFuria, uCalor;
`;
export const BIBLIOTECA = `
// tela negra quemada: el borde se deshace en brasa y le suben grietas encendidas
void m_tela_quemada(inout Sup s, vec3 R, vec2 u, vec4 x, float cer) { float ca = x.x, cu = x.z, va = x.w; vec4 a = ru(vec3(u * vec2(1.1, 0.22), 0.11)), b = ru(vec3(u * vec2(5.2, 1.1), 0.47)), f = ru(vec3(u * vec2(26.0, 7.0), 0.83)); float j = jiron(u, va, 0.21), pol = sm(0.50, 0.72, a.r * 0.6 + b.r * 0.4) * 0.8 + sm(0.55, 0.95, cu) * 0.7;
  s.c = mix(vec3(0.030, 0.029, 0.035), vec3(0.150, 0.142, 0.142), clamp(pol, 0.0, 1.0) * 0.72) * (0.72 + 0.56 * f.r); s.a = 0.82; s.v = 0.9; s.h = (b.r - 0.5) * 0.010 + (f.r - 0.5) * 0.0022;
  vec2 k = u * 900.0; float tr = sin(k.x) * sin(k.y); s.h += tr * 0.00010 * cer; s.c *= 1.0 + 0.22 * tr * cer;
  float t = uT * 0.25, fi = exp(-max(j, 0.0) * 13.0) * sm(0.05, 0.45, va), q = ru(vec3(u * vec2(1.9, 0.52), 0.66)).a, q2 = ru(vec3(u * vec2(5.5, 1.7), 0.18)).a, la = 0.55 + 0.45 * sin(uT * 1.7 + a.g * 21.0 + u.y * 3.0) * (0.6 + 0.4 * b.g), z = ca * (0.8 + 0.6 * uCalor);
  float br = (sm(0.085, 0.0, q) * 0.9 + sm(0.06, 0.0, q2) * 0.45) * sm(0.40, 0.62, a.g + z * 0.20) * z; br = br * la + fi * (0.18 + 0.80 * z) * (0.45 + 0.8 * ru(vec3(u * vec2(3.0, 1.0), t)).r); s.e = brasa(br); s.c *= 1.0 - 0.75 * clamp(fi + br, 0.0, 1.0); }
// lino viejo
void m_lino(inout Sup s, vec3 R, vec2 u, vec4 x, float cer) { float ao = x.y; vec4 a = ru(R * 1.7), b = ru(R * 8.0), g = ru(R * 26.0); // las arrugas finas corren a lo ancho y se juntan de a varias
  float w1 = ru(vec3(R.xy * 1.3 + a.rg * 0.10, R.z * 4.6 + a.b * 0.45)).r, w2 = ru(vec3(R.xy * 2.6 + b.rg * 0.05, R.z * 10.0 + a.r * 0.9)).g, ar = 1.0 - abs(w1 * 2.0 - 1.0) * 1.7, a2 = 1.0 - abs(w2 * 2.0 - 1.0) * 1.8, hon = clamp(sm(0.55, 1.0, ar) * 0.7 + sm(0.5, 1.0, a2) * 0.45, 0.0, 1.0);
  s.c = mix(vec3(0.56, 0.525, 0.47), vec3(0.25, 0.215, 0.175), clamp(sm(0.42, 0.75, a.r) * 0.55 + (1.0 - ao) * 0.6 + hon * 0.16, 0.0, 1.0)) * (0.84 + 0.24 * b.r + 0.12 * g.r); s.a = 0.92; s.v = 0.35; s.h = (b.r - 0.5) * 0.0012 - ar * 0.0013 - a2 * 0.0005 + (g.r - 0.5) * 0.0004; vec2 k = u * 1100.0; float tr = sin(k.x) * sin(k.y); s.h += tr * 0.00009 * cer; s.c *= 1.0 + 0.16 * tr * cer; }
// hueso con piel seca; las puntas (calor) arden
void m_hueso(inout Sup s, vec3 R, vec2 u, vec4 x, float cer) { float ca = x.x, ao = x.y, cu = x.z; vec4 a = ru(R * 3.0), b = ru(R * vec3(16.0, 16.0, 5.0)); float ho = 1.0 - sm(0.25, 0.85, ao), q = sm(0.10, 0.45, ca) * (1.0 - sm(0.45, 0.8, ca) * 0.5); s.c = mix(vec3(0.50, 0.435, 0.345), vec3(0.20, 0.145, 0.105), clamp(ho * 0.8 + sm(0.5, 0.78, a.g) * 0.55 + sm(0.42, 0.12, cu) * 0.5, 0.0, 1.0)) * (0.8 + 0.4 * b.r); s.c = mix(s.c, vec3(0.035, 0.022, 0.018), q * 0.85); s.a = 0.5; s.s = 0.4; s.h = (b.r - 0.5) * 0.0011;
  s.e = brasa(pow(ca, 1.9) * (1.05 + 0.5 * uFuria) * (0.82 + 0.25 * sin(uT * 5.0 + R.x * 60.0)) + sm(0.07, 0.0, b.a) * sm(0.12, 0.5, ca) * 0.7); }
// hierro forjado con óxido
void m_hierro(inout Sup s, vec3 R, vec2 u, vec4 x, float cer) { vec4 a = ru(R * 4.0), b = ru(R * 15.0); float ox = sm(0.45, 0.7, a.r); s.c = mix(vec3(0.115, 0.105, 0.10), vec3(0.085, 0.040, 0.020), ox); s.m = 0.85 * (1.0 - ox * 0.8); s.a = 0.42 + 0.35 * ox + 0.1 * b.r; s.h = (b.r - 0.5) * 0.0018; }
// plata dorada con mugre en lo hondo
void m_plata(inout Sup s, vec3 R, vec2 u, vec4 x, float cer) { float ao = x.y, cu = x.z; vec4 a = ru(R * 4.0), b = ru(R * 19.0); float mu = clamp((1.0 - sm(0.2, 0.75, ao)) * 0.9 + sm(0.40, 0.15, cu) * 0.6 + sm(0.55, 0.8, a.r) * 0.4, 0.0, 1.0); s.c = mix(vec3(0.60, 0.475, 0.30), vec3(0.055, 0.040, 0.028), mu); s.m = 1.0 - mu * 0.6; s.a = mix(0.24, 0.7, mu) + 0.16 * (b.r - 0.5); s.h = (b.r - 0.5) * 0.0005; }
// carbón encendido
void m_carbon(inout Sup s, vec3 R, vec2 u, vec4 x, float cer) { vec4 a = ru(R * 4.5 + vec3(0.0, 0.0, -uT * 0.02)), b = ru(R * 11.0); float f = 0.55 + 0.45 * sin(uT * 1.9 + a.g * 16.0); s.c = vec3(0.022, 0.018, 0.017); s.a = 0.95; s.h = (b.r - 0.5) * 0.003; s.e = brasa((sm(0.32, 0.0, a.a) * 0.95 + sm(0.22, 0.0, b.a) * 0.4 + 0.22) * x.x * (0.75 + 0.55 * f) * (1.0 + 0.5 * uCalor)); }
`;
/** Lo que un cuerpo trae de suyo: `falta` (GLSL, el cuerpo de float falta(int m, vec3 R, vec2 u, vec4 x): menos de 0 no se pinta, para telas y membranas rotas; ahí también se lee uDes, de 0 a 1 mientras se deshace), `mas` (funciones propias) y `hace` (el cuerpo de la elección: llena `s` según `m`). */
export interface Materia { id: string; falta?: string; mas?: string; hace: string; /** usa uDes a su manera en `falta` (la nieve que se derrite): no se la come la brasa */ derrite?: boolean; /** el cuerpo de `vec3 polvo(float de, vec3 R)`: la luz del borde cuando se deshace al morir (sin él, brasa) */ polvo?: string }
/** Cápsulas que le tapan la luz a los puntos (los dedos que se cierran sobre una brasa, los barrotes de un farol): cuánta llega de Q hasta P. Lo pegado a P no cuenta, para que nada se tape a sí mismo. */
export const TAPAN = `uniform vec4 uCa[22], uCb[22]; uniform int uCn;
float tapan(vec3 P, vec3 Q) { float s = 1.0; vec3 u = Q - P; float a = max(dot(u, u), 1e-6), l = sqrt(a); for (int i = 0; i < uCn; i++) { vec3 v = uCb[i].xyz - uCa[i].xyz, w = P - uCa[i].xyz; float b = dot(u, v), c = max(dot(v, v), 1e-6), d = dot(u, w), e = dot(v, w), D = a * c - b * b, sc = D < 1e-7 ? 0.0 : clamp((b * e - c * d) / D, 0.0, 1.0), tc = clamp((b * sc + e) / c, 0.0, 1.0); sc = clamp((b * tc - d) / a, 0.0, 1.0); float r = uCa[i].w, q = length(w + u * sc - v * tc) - r; s *= mix(1.0, sm(-r * 0.55, r * 0.75, q), sm(r * 0.25, r * 1.1, sc * l)); if (s < 0.004) return 0.0; } return s; }
`;
/** La luz: una principal con sombra, una de atrás que recorta, hasta seis puntos (velas, brasas, fogatas), el cielo y el piso, y un entorno para los brillos. */
export const LUZ = `${TAPAN}uniform vec3 uLd, uLc, uRd, uRc, uCi, uPi; uniform vec4 uPu[6], uPc[6]; uniform int uNp; uniform highp sampler2DShadow tSo; uniform mat4 uSo; uniform vec4 uSoP; uniform vec3 uOjo; uniform float uOrto; uniform float uRecorte;
float D_(float nh, float a) { float q = a * a, d = nh * nh * (q - 1.0) + 1.0; return q / (3.14159 * d * d + 1e-6); }
float G_(float nv, float nl, float a) { float q = a * a; return 0.5 / (nl * sqrt(nv * nv * (1.0 - q) + q) + nv * sqrt(nl * nl * (1.0 - q) + q) + 1e-5); }
vec3 F_(vec3 f0, float u) { float k = pow(1.0 - u, 5.0); return f0 + (1.0 - f0) * k; }
float sombra(vec3 P, vec3 N, vec2 fr) { if (uSoP.x < 0.5) return 1.0; vec4 q = uSo * vec4(P + N * uSoP.z, 1.0); vec3 s = q.xyz / q.w * 0.5 + 0.5; if (any(lessThan(s, vec3(0.0))) || any(greaterThan(s, vec3(1.0)))) return 1.0; s.z -= uSoP.w; float an = fract(52.9829189 * fract(dot(fr, vec2(0.06711056, 0.00583715)))) * 6.2831853, r = 0.0, c = cos(an), n = sin(an);
  for (int i = 0; i < 9; i++) { float k = float(i) + 0.5, d = sqrt(k / 9.0) * uSoP.y, t = k * 2.399963; vec2 o = vec2(cos(t), sin(t)) * d; o = vec2(o.x * c - o.y * n, o.x * n + o.y * c); r += texture(tSo, vec3(s.xy + o, s.z)); } return r / 9.0; }
vec3 entorno(vec3 d, float a) { float z = d.z * 0.5 + 0.5; vec3 c = mix(uPi, uCi, sm(0.15, 0.9, z)); float p = mix(90.0, 2.5, sqrt(a)); return c + uLc * pow(max(dot(d, uLd), 0.0), p) * mix(1.5, 0.16, sqrt(a)) + uRc * pow(max(dot(d, uRd), 0.0), p * 0.7) * mix(1.1, 0.14, sqrt(a)); }
vec3 una(Sup s, vec3 N, vec3 V, vec3 L, vec3 f0, float nv, float en) { float nl = dot(N, L), w = s.s * 0.5, di = max((nl + w) / ((1.0 + w) * (1.0 + w)), 0.0); nl = max(nl, 0.0); vec3 H = normalize(L + V); float nh = max(dot(N, H), 0.0), vh = max(dot(V, H), 0.0), al = max(s.a * s.a, 0.02); vec3 F = F_(f0, vh), sp = D_(nh, al) * G_(nv, nl, al) * F * nl; vec3 r = s.c * (1.0 - s.m) * (1.0 - F * 0.6) * di / 3.14159 * mix(1.0, en, 0.6) + sp; r += s.c * s.v * pow(1.0 - vh, 4.0) * nl * 1.6; return r; }
vec3 alumbra(Sup s, vec3 P, vec3 N, vec3 V, float ao, float so) { float nv = max(dot(N, V), 0.02); vec3 f0 = mix(vec3(0.04), s.c, s.m), c = una(s, N, V, uLd, f0, nv, 1.0) * uLc * 3.14159 * so; float ra = max(dot(N, uRd), 0.0);
  c += una(s, N, V, uRd, f0, nv, 1.0) * uRc * 3.14159 * mix(1.0, sm(0.05, 0.6, ao), 0.7); c += uRc * uRecorte * pow(1.0 - nv, 3.0) * sm(-0.25, 0.6, dot(N, uRd)) * (0.05 + s.c * 0.9) * sm(0.05, 0.5, ao);
  for (int i = 0; i < uNp; i++) { vec3 d = uPu[i].xyz - P; float q = dot(d, d), r = uPu[i].w, k = clamp(1.0 - q * q / (r * r * r * r), 0.0, 1.0); k = k * k / (q + 0.012); if (uCn > 0 && i == 0) k *= tapan(P, uPu[0].xyz); if (k < 0.001) continue; c += una(s, N, V, d * inversesqrt(q), f0, nv, 1.0) * uPc[i].rgb * k * mix(1.0, ao, uPc[i].w); }
  vec3 am = mix(uPi, uCi, sm(-0.75, 0.9, N.z)); c += s.c * (1.0 - s.m) * am * ao * ao; vec3 Rr = reflect(-V, N); float so2 = sm(0.0, 0.7, ao); vec3 F = F_(f0, nv) ; F = f0 + (max(vec3(1.0 - s.a), f0) - f0) * pow(1.0 - nv, 5.0); c += entorno(Rr, s.a * s.a) * F * so2 * (1.0 - 0.55 * s.a) * 1.15; return c; }
`;
const FALTA = (m: Materia) => `uniform float uDes; float falta(int m, vec3 R, vec2 u, vec4 x) { ${m.falta ?? 'return 1.0;'} }
`;
export const pincelCuerpo = (q: Materia) => `#version 300 es
${COMUN}${SUP}in vec3 vW, vN, vR; in vec2 vU; in vec4 vX, vCl, vAn; flat in int vM; uniform vec4 uTinte; uniform vec2 uRes, uZs; uniform float uObt; layout(location=0) out vec4 oC; layout(location=1) out vec4 oV;
${LUZ}
/** Hacia el ojo desde este punto (lo que hace falta para ver adentro de un cristal). */
vec3 haciaOjo() { return uOrto > 0.5 ? uOjo : normalize(uOjo - vW); }
${BIBLIOTECA}${FALTA(q)}${q.mas ?? ''}
vec3 polvo(float de, vec3 R) { ${q.polvo ?? 'return brasa(de * 1.4);'} }
Sup materia(int m, vec3 R, vec2 u, vec4 x, vec3 N, float cer) { Sup s; s.c = vec3(0.2); s.a = 0.7; s.m = 0.0; s.e = vec3(0.0); s.v = 0.0; s.s = 0.0; s.h = 0.0; ${q.hace} return s; }
vec3 bache(vec3 P, vec3 N, float h) { vec3 dx = dFdx(P), dy = dFdy(P), a = cross(dy, N), b = cross(N, dx); float d = dot(dx, a); vec3 g = sign(d) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(d) * N - g); }
void main() { vec3 V = uOrto > 0.5 ? uOjo : normalize(uOjo - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N; if (falta(vM, vR, vU, vX) < 0.0) discard;
  // al deshacerse (la muerte) se la come la brasa de abajo hacia arriba
  float de = 0.0; if (uDes > 0.0 && ${q.derrite ? 'false' : 'true'}) { float n = ru(vR * 0.9).r * 0.7 + ru(vR * 3.4).r * 0.3, z = uDes * 1.9 - 0.45 - (vR.z - uZs.x) * uZs.y * 0.86 + (n - 0.5) * 1.1; if (z > 0.0) discard; de = exp(z * 16.0); }
  float px = length(fwidth(vR)), cer = sm(0.0016, 0.0005, px); Sup s = materia(vM, vR, vU, vX, N, cer); float fh = sm(0.012, 0.002, px); vec3 M = normalize(mix(N, bache(vW, N, s.h), fh * 0.95 + 0.05)); if (dot(M, V) < 0.02) M = normalize(M + V * (0.03 - dot(M, V)));
  ${(globalThis as any).__brilloCrudo ? '' : `/* donde la normal cambia mucho de un punto al vecino (grietas, filigrana, el canto de la silueta) el brillo se abre en vez de prenderse en puntitos sueltos que titilan */
  vec3 n1 = dFdx(M), n2 = dFdy(M); s.a = pow(clamp(s.a * s.a * s.a * s.a + min(0.32 * (dot(n1, n1) + dot(n2, n2)), 0.18), 0.0, 1.0), 0.25);`}
  s.e += polvo(de, vR); s.c *= 1.0 - de; float so = sombra(vW, N, gl_FragCoord.xy + uJ); vec3 c = alumbra(s, vW, M, V, vX.y, so) + s.e; c = mix(c, uTinte.rgb, uTinte.a); oC = vec4(min(c, vec3(60.0)), 1.0);
  vec2 v = (vCl.xy / vCl.w - vAn.xy / vAn.w) * 0.5 * uRes * uObt; oV = vec4(v, uOrto > 0.5 ? gl_FragCoord.z : distance(uOjo, vW), 1.0); }`;
/** Para el mapa de sombra. */
export const pincelSombra = (q: Materia) => `#version 300 es
${COMUN}${FALTA(q)}in vec2 vU; in vec4 vX; flat in int vM; in vec3 vR; void main() { if (falta(vM, vR, vU, vX) < 0.0) discard; }`;
/** La silueta negra que se tiende en el piso. */
export const pincelNegro = (q: Materia) => `#version 300 es
${COMUN}${FALTA(q)}in vec2 vU; in vec4 vX; flat in int vM; in vec3 vR; layout(location=0) out vec4 o; void main() { if (falta(vM, vR, vU, vX) < 0.0) discard; o = vec4(1.0); }`;
