// Cuerpos 3D en vivo dentro del pixel art (Aun-Saar, 24 dic 2026). Rick: "Aun-Saar metele dinámicas al cuerpo, si tiene fuego que sea vivo,
// hazlo el más increíble de todos". Un cuadro horneado no se puede mover por dentro; esto dibuja las piezas (public_prueba/mov/vivo, las saca
// juego/herramientas/b3d/exportar_vivo.cjs) con la tarjeta y las arma en pixel art con las mismas pasadas que hornean todo el modo B (moda del
// material, bandas con damero, contorno selectivo y puntos sueltos, ver `componerGPU` en pintar_b.html): se ve igual que un cuadro horneado,
// pero en cada cuadro se puede poner cada pieza donde sea. Las piezas de mármol son cáscaras huecas: lo que se ve por dentro es fuego.
// Quien decide la pose es render/aun_vivo.ts. Si la tarjeta no puede, `pintorVivo()` da null y queda el cuerpo horneado de siempre.

export interface MallaV { i0: number; ni: number; nv: number; huesos: string[] }
export interface ModeloV { escala: number; nv: number; ni: number; esc: number; mats: { n: string; rampa: number[][]; bits: number }[]; mallas: Record<string, MallaV>; piv: Record<string, number[]>; [k: string]: any; bin: ArrayBuffer }
/** Un dibujo: la malla y, por hueso, 16 números (las tres filas de su matriz a unidades del juego y sus parámetros: fuego de adentro, calor, 0, 0). */
export interface DibV { malla: string; huesos: Float32Array; espejo?: boolean; hueco?: boolean; luz?: number; oculta?: number }
export interface LuzV { a: number[]; b: number[]; r: number; k: number; s: number; c: number[]; /** El resplandor del piso: cuánto alumbra lo que mira para abajo (0 a 1) y hasta qué alto llega. */ reb?: number; rebZ?: number }

/** El fuego que se le sale (24 dic 2026): `puntos` son x, y (puntos del cuadro), fuerza y capa (0 delante del cuerpo, 1 detrás). Lo que ya se ve arder
 *  por las grietas prende solo. `sx`, `sy`: lo que se corrió el cuerpo en la pantalla desde el cuadro anterior (el fuego se queda en el mundo). */
export interface FuegoV { puntos: Float32Array; n: number; sx: number; sy: number; pasos: number; frente: number; atras: number; viento: number; k: number; limpia?: boolean }

const SS = 3, MAXH = 40;
const VS = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aB;
uniform vec4 uH[${MAXH * 4}]; uniform vec4 uV; uniform float uEs; out vec3 vN; out vec3 vC; out vec3 vW; out vec2 vPar;
void main() { int a = int(aB.x + 0.5) * 4, b = int(aB.y + 0.5) * 4; float w = aB.z / 255.0; vec4 p = vec4(aP * uEs, 1.0), r0 = mix(uH[a], uH[b], w), r1 = mix(uH[a + 1], uH[b + 1], w), r2 = mix(uH[a + 2], uH[b + 2], w);
  vW = vec3(dot(r0, p), dot(r1, p), dot(r2, p)); vN = vec3(dot(r0.xyz, aN), dot(r1.xyz, aN), dot(r2.xyz, aN)); vC = aC; vPar = mix(uH[a + 3], uH[b + 3], w).xy;
  float sx = vW.x - vW.y, sy = 1.2247449 * vW.z - 0.5 * (vW.x + vW.y), d = 0.6123724 * (vW.x + vW.y) + 0.5 * vW.z;
  gl_Position = vec4((sx + uV.x) / uV.z * 2.0 - 1.0, 1.0 - (uV.y - sy) / uV.z * 2.0, -d / 700.0, 1.0); }`;
const FS = `#version 300 es
precision highp float; precision highp int; in vec3 vN; in vec3 vC; in vec3 vW; in vec2 vPar; uniform float uT0, uEspejo, uHueco, uVr, uVk; uniform vec2 uReb; uniform vec3 uVa, uVb; uniform vec4 uMt;
layout(location=0) out vec4 gId; layout(location=1) out vec4 gLuz; layout(location=2) out vec4 gHo; layout(location=3) out vec4 gNr;
float h1(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h1(i), h1(i + vec3(1, 0, 0)), f.x), mix(h1(i + vec3(0, 1, 0)), h1(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h1(i + vec3(0, 0, 1)), h1(i + vec3(1, 0, 1)), f.x), mix(h1(i + vec3(0, 1, 1)), h1(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
void main() { vec3 n = normalize(vN); bool fr = gl_FrontFacing == (uEspejo < 0.5); if (!fr) n = -n; float m = vC.x, t = vC.y / 255.0, fl = vC.z;
  bool den = !fr && uHueco > 0.5, fu = abs(m - uMt.x) < 0.5;
  if (den || fu) { // el fuego de adentro: sube y se tuerce; por las grietas se ve arder
    float k = vPar.x; vec3 q = vec3(vW.xy, vW.z - uT0 * 58.0) / 13.0; float w = vn(q + vec3(0.0, 0.0, 1.7 * vn(q * 0.5 + uT0 * 0.4))), r = 0.62 * w + 0.38 * vn(q * 2.3 + vec3(3.0, 7.0, -uT0 * 2.2));
    float v = den ? k * (0.1 + 1.05 * r) : t * (0.2 + 0.95 * k) + 0.24 * (r - 0.5) * min(1.0, k * 1.4);
    if (k < 0.03) { m = uMt.y; t = 0.42; fl = 0.0; } else { m = uMt.x; t = clamp(v, 0.02, 1.0); fl = 18.0; } }
  else if (abs(m - uMt.z) < 0.5) t = clamp(t + (vPar.y - 0.4) * 0.5, 0.0, 1.0);
  float L = min(1.0, max(dot(n, vec3(-0.4463867, 0.2975911, 0.8431749)), 0.0) * 0.85 + max(dot(n, vec3(0.6123724, 0.6123724, 0.5)), 0.0) * 0.28 + uReb.x * 0.55 * clamp(0.5 - n.z * 0.7, 0.0, 1.0) * (1.0 - smoothstep(uReb.y * 0.3, uReb.y * 1.15, vW.z)));
  float rim = max(dot(n, vec3(-0.6666667, -0.6666667, 0.3333333)), 0.0), sp = pow(max(dot(n, vec3(0.1005, 0.5510, 0.8135)), 0.0), 22.0);
  float vv = 0.0; if (uVr > 0.0) { vec3 ab = uVb - uVa, l = uVa + ab * clamp(dot(vW - uVa, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0) - vW; float d = length(l); vv = uVk * pow(clamp(1.0 - d / uVr, 0.0, 1.0), 1.1) * (0.1 + 0.9 * max(0.0, dot(n, l / max(d, 1e-3)))); }
  vv = max(vv, uReb.x * clamp(-0.45 - n.z * 1.7, 0.0, 1.0) * (1.0 - smoothstep(uReb.y * 0.35, uReb.y, vW.z)));
  float d = 0.6123724 * (vW.x + vW.y) + 0.5 * vW.z;
  gId = vec4(m / 255.0, t, fl / 255.0, 1.0); gLuz = vec4(L, rim, sp, 1.0); gHo = vec4(clamp(0.5 + d / 700.0, 0.0, 1.0), clamp(vv, 0.0, 1.0), 0.0, 1.0); gNr = vec4(n * 0.5 + 0.5, clamp(vW.z / 512.0, 0.0, 1.0)); }`;
const VQ = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0); }`;
const COMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define SS ${SS}
#define NN ${SS * SS}
uniform int uT; ivec4 B(vec4 v) { return ivec4(v * 255.0 + 0.5); }
float D16(vec2 v) { ivec2 b = ivec2(v * 255.0 + 0.5); return float(b.x * 256 + b.y) / 65535.0; }
vec2 P16(float f) { int i = int(clamp(f, 0.0, 1.0) * 65535.0 + 0.5); return vec2(float(i / 256), float(i - (i / 256) * 256)) / 255.0; }
bool fuera(ivec2 q) { return q.x < 0 || q.y < 0 || q.x >= uT || q.y >= uT; }
`;
// las mismas pasadas del horno (pintar_b.html): 1 de SS x SS a un punto con la moda del material
const F_BAJAR = `uniform sampler2D tId, tLuz, tHo; layout(location=0) out vec4 oA; layout(location=1) out vec4 oB; layout(location=2) out vec4 oC;
void main() { int x = int(gl_FragCoord.x) * SS, y = (uT - 1 - int(gl_FragCoord.y)) * SS; ivec3 s[NN]; bool ok[NN]; ivec2 ps[NN]; int cubre = 0, fino = -1, finoN = 0, k = 0;
  for (int sy = 0; sy < SS; sy++) for (int sx = 0; sx < SS; sx++) { ivec2 p = ivec2(x + sx, y + SS - 1 - sy); ivec4 c = B(texelFetch(tId, p, 0)); ps[k] = p; ok[k] = c.a >= 128; s[k] = c.rgb; if (ok[k]) { cubre++; if ((c.b & 1) == 1 && (fino < 0 || c.r == fino)) { fino = c.r; finoN++; } } k++; }
  int el = -1; if (fino >= 0 && finoN >= 2) el = fino; else if (cubre >= (NN + 1) / 2) { int bn = -1; for (int i = 0; i < NN; i++) { if (!ok[i]) continue; bool antes = false; int n = 0; for (int j = 0; j < NN; j++) if (ok[j] && s[j].r == s[i].r) { if (j < i) antes = true; n++; } if (!antes && n > bn) { bn = n; el = s[i].r; } } }
  if (el < 0) { oA = oB = oC = vec4(0.0); return; } int n = 0, kk = 0, rr = 0, sp = 0, tt = 0, dd = 0, vv = 0, fl = -1;
  for (int i = 0; i < NN; i++) if (ok[i] && s[i].r == el) { ivec4 l = B(texelFetch(tLuz, ps[i], 0)); ivec2 h = B(texelFetch(tHo, ps[i], 0)).rg; vv += h.g; if (fl < 0) fl = s[i].b; n++; kk += l.r; rr += l.g; sp = max(sp, l.b); tt += s[i].g; dd = max(dd, h.r); }
  float q = float(n) * 255.0; oA = vec4(float(el), float(fl), float(dd), 255.0) / 255.0; oB = vec4(P16(float(kk) / q), P16(float(rr) / q)); oC = vec4(P16(float(tt) / q), float(sp) / 255.0, float(vv) / q); }`;
const F_SUAVE = `uniform sampler2D tA, tB, tC; layout(location=0) out vec4 oT;
void main() { ivec2 p = ivec2(gl_FragCoord.xy); ivec4 a = B(texelFetch(tA, p, 0)); if (a.a == 0) { oT = vec4(0.0); return; } float t0 = D16(texelFetch(tC, p, 0).rg), k0 = D16(texelFetch(tB, p, 0).rg), st = 0.0, sk = 0.0, nt = 0.0, nk = 0.0;
  for (int dy = -2; dy <= 2; dy++) for (int dx = -2; dx <= 2; dx++) { ivec2 q = p + ivec2(dx, dy); if (fuera(q)) continue; ivec4 b = B(texelFetch(tA, q, 0)); if (b.a == 0 || b.r != a.r) continue; float t = D16(texelFetch(tC, q, 0).rg); if (abs(t - t0) <= 0.14) { st += t; nt += 1.0; } if (abs(dx) <= 1 && abs(dy) <= 1) { float k = D16(texelFetch(tB, q, 0).rg); if (abs(k - k0) <= 0.14) { sk += k; nk += 1.0; } } }
  oT = vec4(P16(st / nt), P16(sk / nk)); }`;
const F_COLOR = `uniform sampler2D tA, tB, tC, tT, tMat, tRam; uniform vec4 uPal; uniform vec2 uEx; uniform vec4 uVc; layout(location=0) out vec4 oO;
void main() { ivec2 p = ivec2(gl_FragCoord.xy); ivec4 a = B(texelFetch(tA, p, 0)); if (a.a == 0) { oO = vec4(0.0); return; }
  int m = a.r, fl = a.g; float dep = float(a.b); ivec4 mt = B(texelFetch(tMat, ivec2(m, 0), 0)); int n = mt.r; bool metal = (mt.g & 1) != 0, brilla = (fl & 2) != 0;
  vec4 T = texelFetch(tT, p, 0); float ton = D16(T.rg) - 0.5, key = D16(T.ba), rim = D16(texelFetch(tB, p, 0).ba), spe = float(B(texelFetch(tC, p, 0)).b) / 255.0;
  if ((fl & 16) != 0) { float f = (ton + 0.5) * float(n - 1), ff = floor(f), fr = f - ff; int ix = clamp(fr < 0.36 ? int(ff) : fr > 0.64 ? int(ff) + 1 : (((p.x + p.y) & 1) == 1 ? int(ff) + 1 : int(ff)), 0, n - 1); oO = vec4(texelFetch(tRam, ivec2(ix, m), 0).rgb, 1.0); return; }
  float L = uPal.x + (uPal.y - uPal.x) * pow(key, uPal.z) + ton * 0.6; if (!brilla) L = uPal.x + (L - uPal.x) * uEx.x; else L = 0.7 + 0.3 * key + ton * 0.5;
  bool canto = false, hb = false; float sd = 0.0; int nd = 0;
  for (int dy = -2; dy <= 2; dy++) for (int dx = -2; dx <= 2; dx++) { ivec2 q = p + ivec2(dx, dy); if (fuera(q)) { canto = true; continue; } ivec4 b = B(texelFetch(tA, q, 0)); if (b.a == 0) { canto = true; continue; } sd += float(b.b); nd++; if (abs(dx) + abs(dy) == 1 && float(b.b) - dep > 2.2 && (b.g & 16) == 0) hb = true; }
  float cr = rim > 0.25 && canto ? uPal.w * (rim - 0.25) : 0.0; L += cr * 0.35; bool ao = !brilla && nd > 6 && sd / float(nd) - dep > 2.2;
  if (metal) L = 0.12 + 0.8 * pow(key, 1.25) * uEx.y + ton * 0.6;
  float f = (L - 0.025) * float(n - 1), ff = floor(f), fr = f - ff; int ix = clamp(fr < 0.4 ? int(ff) : fr > 0.6 ? int(ff) + 1 : (((p.x + p.y) & 1) == 1 ? int(ff) + 1 : int(ff)), 0, n - 1);
  if (!brilla && key > 0.55 && ((p.x > 0 && B(texelFetch(tA, p - ivec2(1, 0), 0)).a == 0) || (p.y > 0 && B(texelFetch(tA, p - ivec2(0, 1), 0)).a == 0))) ix = min(n - 1, ix + 1);
  if (hb) ix = max(0, ix - 2); else if (ao) ix = max(0, ix - 1);
  float br = metal ? spe : spe * 0.25; if (!brilla && br > 0.45) ix = min(n - 1, ix + (br > 0.7 ? 3 : 2));
  vec3 c = vec3(B(texelFetch(tRam, ivec2(ix, m), 0)).rgb);
  if (cr > 0.06 && !brilla) { float k = cr > 0.2 ? 0.4 : 0.22; c = c * (1.0 - k) + vec3(120.0, 146.0, 190.0) * k; }
  if (metal && br > 0.85 && !brilla) c = min(vec3(255.0), c * 0.5 + vec3(128.0, 126.0, 120.0));
  if (!brilla) { float e = texelFetch(tC, p, 0).a * 3.0, fe = floor(e), re = e - fe; float k = min(3.0, fe + (re > 0.62 || (re > 0.36 && ((p.x + p.y) & 1) == 0) ? 1.0 : 0.0)) / 3.0;
    if (k > 0.0) { vec3 al = texelFetch(tRam, ivec2(min(n - 1, max(ix + 1, n / 2)), m), 0).rgb; c = min(c * (1.0 - uVc.w * k) + uVc.rgb * (0.2 + 0.8 * al) * k, vec3(255.0)); } }
  oO = vec4(floor(c + 0.5) / 255.0, 1.0); }`;
const F_CONTORNO = `uniform sampler2D tA, tO, tRam; layout(location=0) out vec4 oO; bool M(ivec2 q) { return !fuera(q) && B(texelFetch(tA, q, 0)).a != 0; }
void main() { ivec2 p = ivec2(gl_FragCoord.xy); if (M(p)) { oO = texelFetch(tO, p, 0); return; } bool de = M(p + ivec2(1, 0)), ab = M(p + ivec2(0, 1)), iz = M(p - ivec2(1, 0)), ar = M(p - ivec2(0, 1)); if (!de && !ab && !iz && !ar) { oO = vec4(0.0); return; }
  bool luz = de || ab; ivec2 q = de ? p + ivec2(1, 0) : ab ? p + ivec2(0, 1) : iz ? p - ivec2(1, 0) : p - ivec2(0, 1); vec3 c; ivec4 b = B(texelFetch(tA, q, 0));
  if ((b.g & 16) != 0) { oO = vec4(0.0); return; } // (el fuego no lleva contorno)
  if ((iz && de) || (ar && ab)) { vec3 r = vec3(B(texelFetch(tRam, ivec2(0, b.r), 0)).rgb); c = vec3(r.r * 0.62, r.g * 0.6, r.b * 0.7 + 4.0); } else { vec3 o = vec3(B(texelFetch(tO, q, 0)).rgb); c = o + (vec3(10.0, 8.0, 16.0) - o) * (luz ? 0.22 : 0.66); }
  oO = vec4(floor(min(c, vec3(255.0)) + 0.5) / 255.0, 1.0); }`;
const F_SUELTOS = `uniform sampler2D tA, tO; uniform ivec2 uGira; layout(location=0) out vec4 oO;
void main() { ivec2 p = ivec2(gl_FragCoord.xy); if (uGira.x == 1) { p.y -= uGira.y; p.y = uT - 1 - p.y; } vec4 c0 = texelFetch(tO, p, 0); if (c0.a < 0.5) { oO = vec4(0.0); return; }
  ivec4 aj = B(texelFetch(tA, p, 0)); int gj = aj.a != 0 ? aj.r : -2; if (aj.a != 0 && (aj.g & 16) != 0) { oO = c0; return; } ivec3 cj = B(c0).rgb; ivec3 c[8]; int g[8]; int k = 0;
  for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { if (dx == 0 && dy == 0) continue; ivec2 q = p + ivec2(dx, dy); g[k] = -1; if (!fuera(q)) { vec4 o = texelFetch(tO, q, 0); if (o.a >= 0.5) { ivec4 b = B(texelFetch(tA, q, 0)); g[k] = b.a != 0 ? b.r : -2; c[k] = B(o).rgb; if (c[k] == cj) { oO = c0; return; } } } k++; }
  int mejor = -1, bn = 1; bool hay = false; for (int i = 0; i < 8; i++) { if (g[i] != gj) continue; hay = true; int n = 0; for (int j = 0; j < 8; j++) if (g[j] == gj && c[j] == c[i]) n++; if (n > bn) { bn = n; mejor = i; } }
  if (mejor < 0 && !hay && gj >= 0 && (aj.g & 2) == 0) { bn = 2; for (int i = 0; i < 8; i++) { if (g[i] < 0) continue; int n = 0; for (int j = 0; j < 8; j++) if (g[j] >= 0 && c[j] == c[i]) n++; if (n > bn) { bn = n; mejor = i; } } }
  oO = mejor < 0 ? c0 : vec4(vec3(c[mejor]) / 255.0, 1.0); }`;
// el relieve y el alto para la luz avanzada (los gemelos _n y _h de los atlas), al lado del color
const F_RELIEVE = () => `uniform sampler2D tA, tId, tNr, tO; uniform ivec3 uQ; uniform float uFg; layout(location=0) out vec4 oO;
${FUEGO_COL}void main() { ivec2 p = ivec2(gl_FragCoord.xy) - uQ.yz; p.y = uT - 1 - p.y;
  if (uFg > 0.5) { vec2 h = calor(p / 2); if (h.x > 0.2 || (h.y > 0.075 && texelFetch(tO, p, 0).a < 0.5)) { oO = uQ.x == 0 ? vec4(vec3(0.5, 0.5, 1.0) * 0.502, 0.502) : vec4(0.0, 0.0, 0.0, 1.0); return; } }
  if (texelFetch(tO, p, 0).a < 0.5) { oO = vec4(0.0); return; } ivec4 a = B(texelFetch(tA, p, 0));
  if (a.a == 0) { ivec2 d[8] = ivec2[8](ivec2(1, 0), ivec2(0, 1), ivec2(-1, 0), ivec2(0, -1), ivec2(1, 1), ivec2(-1, -1), ivec2(1, -1), ivec2(-1, 1)); bool si = false; for (int i = 0; i < 8; i++) { ivec2 q = p + d[i]; if (fuera(q)) continue; ivec4 b = B(texelFetch(tA, q, 0)); if (b.a != 0) { a = b; p = q; si = true; break; } } if (!si) { oO = vec4(0.0); return; } }
  int bx = p.x * SS, by = (uT - 1 - p.y) * SS; vec3 s = vec3(0.0); float z = 0.0, n = 0.0; for (int i = 0; i < NN; i++) { ivec2 q = ivec2(bx + i % SS, by + i / SS); ivec4 c = B(texelFetch(tId, q, 0)); if (c.a < 128 || c.r != a.r) continue; vec4 v = floor(texelFetch(tNr, q, 0) * 255.0 + 0.5); s += v.rgb - 127.5; z += v.a; n += 1.0; }
  if (uQ.x == 0) { float l = length(s); if (l == 0.0) l = 1.0; float al = (a.g & 2) != 0 ? 128.0 / 255.0 : 1.0; oO = vec4(floor((s / l * 0.5 + 0.5) * 255.0 + 0.5) / 255.0 * al, al); }
  else { float h = clamp(z / max(1.0, n) / 255.0 * 512.0, 0.0, 255.99); oO = vec4(floor(h) / 255.0, floor(fract(h) * 255.0 + 0.5) / 255.0, 0.0, 1.0); } }`;

// ------------------------------------------------------------------ el fuego: un autómata en la tarjeta (celdas de 2 x 2), dos capas en una textura
const F_FUENTE = `uniform sampler2D tA, tC; uniform float uK; layout(location=0) out vec4 oO;
void main() { ivec2 c = ivec2(gl_FragCoord.xy) * 2; float h = 0.0; for (int i = 0; i < 4; i++) { ivec2 q = c + ivec2(i & 1, i >> 1); if (fuera(q)) continue; ivec4 a = B(texelFetch(tA, q, 0)); if (a.a != 0 && (a.g & 16) != 0) h = max(h, D16(texelFetch(tC, q, 0).rg)); } oO = vec4(h > 0.2 ? h * uK : 0.0, 0.0, 0.0, 1.0); }`;
const V_PUNTOS = `#version 300 es
precision highp float; layout(location=0) in vec4 aF; uniform float uT; out vec2 vK; void main() { gl_Position = vec4(aF.xy / uT * 2.0 - 1.0, 0.0, 1.0); gl_PointSize = 2.0; vK = aF.w < 0.5 ? vec2(aF.z, 0.0) : vec2(0.0, aF.z); }`;
const F_PUNTOS = `#version 300 es
precision highp float; in vec2 vK; layout(location=0) out vec4 oO; void main() { oO = vec4(vK, 0.0, 1.0); }`;
const RUIDO = `float hs(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn2(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(vec3(i, 1.0)), hs(vec3(i + vec2(1, 0), 1.0)), f.x), mix(hs(vec3(i + vec2(0, 1), 1.0)), hs(vec3(i + vec2(1, 1), 1.0)), f.x), f.y); }
`;
const F_PASO = `uniform sampler2D tF, tX; uniform ivec2 uSh; uniform vec4 uEn; layout(location=0) out vec4 oO;
${RUIDO}vec2 F(ivec2 q) { if (fuera(q)) return vec2(0.0); vec4 v = texelFetch(tF, q, 0); return vec2(D16(v.rg), D16(v.ba)); }
void main() { ivec2 p = ivec2(gl_FragCoord.xy); float t = uEn.w, n = hs(vec3(vec2(p), floor(t * 60.0))), m = hs(vec3(vec2(p) + 91.7, floor(t * 60.0)));
  float o = sin(float(p.y) * 0.15 + t * 4.6 + float(p.x) * 0.05) * 0.5 + (vn2(vec2(p) * 0.1 + vec2(0.0, t * 2.6)) - 0.5) * 2.4, x = float(p.x + uSh.x) + uEn.z + o * 0.62 + (n - 0.5) * 1.3; int x0 = int(floor(x)), y = p.y + uSh.y + 1 + (m > 0.6 ? 1 : 0);
  vec2 h = mix(F(ivec2(x0, y)), F(ivec2(x0 + 1, y)), fract(x)); float w = vn2(vec2(p) * vec2(0.19, 0.11) + vec2(3.0, t * 4.2)); h -= uEn.xy * (0.2 + 2.1 * w * w + 0.35 * n);
  vec2 s = texelFetch(tX, p, 0).rg; h = max(max(h, 0.0), s * (0.66 + 0.34 * m)); oO = vec4(P16(h.x), P16(h.y)); }`;
/** El fuego sobre el dibujo: en bandas de la rampa con trama, lo frío casi transparente. */
const FUEGO_COL = `uniform sampler2D tF, tRam; uniform float uFila; const float BA[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
vec2 calor(ivec2 c) { vec2 s = vec2(0.0); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { ivec2 q = c + ivec2(i, j); if (q.x < 0 || q.y < 0 || q.x >= uT / 2 || q.y >= uT / 2) continue; vec4 v = texelFetch(tF, q, 0); s += vec2(D16(v.rg), D16(v.ba)) * (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0); } return s / 16.0; }
vec4 llama(float h, ivec2 c) { if (h < 0.075) return vec4(0.0); float f = 1.0 + 8.4 * pow(h, 0.82) + (BA[(c.y & 3) * 4 + (c.x & 3)] / 16.0 - 0.47) * 0.8; int i = clamp(int(f + 0.5), 1, 9); float a = h < 0.13 ? 0.34 : h < 0.21 ? 0.62 : h < 0.32 ? 0.84 : 0.96; return vec4(texelFetch(tRam, ivec2(i, int(uFila + 0.5)), 0).rgb, a); }
`;
const F_FINAL = `uniform sampler2D tO; uniform ivec2 uGira; layout(location=0) out vec4 oO;
${FUEGO_COL}void main() { ivec2 p = ivec2(gl_FragCoord.xy); p.y -= uGira.y; p.y = uT - 1 - p.y; vec4 o = texelFetch(tO, p, 0); vec2 h = calor(p / 2); vec4 a = llama(h.y, p / 2), d = llama(h.x, p / 2 + 1); vec4 r = vec4(a.rgb * a.a, a.a); if (o.a > 0.5) r = vec4(o.rgb, 1.0); d.a *= o.a > 0.5 ? 0.74 : 1.0; r = vec4(d.rgb * d.a + r.rgb * (1.0 - d.a), d.a + r.a * (1.0 - d.a)); oO = r; }`;

interface Prog { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
interface Blancos { T: number; G: WebGLFramebuffer; g: WebGLTexture[]; z: WebGLRenderbuffer; A: WebGLFramebuffer; a: WebGLTexture[]; S: WebGLFramebuffer; s: WebGLTexture; O1: WebGLFramebuffer; o1: WebGLTexture; O2: WebGLFramebuffer; o2: WebGLTexture; uso: number; fu?: { X: WebGLFramebuffer; x: WebGLTexture; F: WebGLFramebuffer[]; f: WebGLTexture[]; i: number; t: number } }
/** El pintor de un modelo: su lienzo de WebGL, sus sombreadores y los blancos por medida. */
export class PintorVivo {
  readonly lienzo: HTMLCanvasElement; private gl: WebGL2RenderingContext; roto = ''; private pr: Record<string, Prog> = {}; private vao!: WebGLVertexArrayObject; private vaoP!: WebGLVertexArrayObject; private vb!: WebGLBuffer; private tMat!: WebGLTexture; private tRam!: WebGLTexture; private B = new Map<number, Blancos>(); private nu = 0; private iM: Record<string, number> = {};
  ms = { n: 0, cpu: 0 };
  constructor(readonly M: ModeloV) {
    this.lienzo = document.createElement('canvas'); this.lienzo.width = this.lienzo.height = 16;
    const gl = this.lienzo.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null; if (!gl) throw new Error('sin WebGL2'); this.gl = gl;
    this.lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.roto = 'contexto perdido'; });
    if (gl.getParameter(gl.MAX_DRAW_BUFFERS) < 4 || gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) < MAXH * 4 + 8) throw new Error('la tarjeta no alcanza');
    const hace = (n: string, vs: string, fs: string, us: string[]) => { const s = (tp: number, src: string) => { const q = gl.createShader(tp)!; gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(n + ': ' + gl.getShaderInfoLog(q)); return q; }; const p = gl.createProgram()!; gl.attachShader(p, s(gl.VERTEX_SHADER, vs)); gl.attachShader(p, s(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(n + ': ' + gl.getProgramInfoLog(p)); this.pr[n] = { p, u: Object.fromEntries(us.map((k) => [k, gl.getUniformLocation(p, k)])) }; };
    hace('cuerpo', VS, FS, ['uH', 'uV', 'uEs', 'uT0', 'uEspejo', 'uHueco', 'uVr', 'uVk', 'uVa', 'uVb', 'uMt', 'uReb']);
    hace('bajar', VQ, COMUN + F_BAJAR, ['uT', 'tId', 'tLuz', 'tHo']); hace('suave', VQ, COMUN + F_SUAVE, ['uT', 'tA', 'tB', 'tC']); hace('color', VQ, COMUN + F_COLOR, ['uT', 'tA', 'tB', 'tC', 'tT', 'tMat', 'tRam', 'uPal', 'uEx', 'uVc']);
    hace('contorno', VQ, COMUN + F_CONTORNO, ['uT', 'tA', 'tO', 'tRam']); hace('sueltos', VQ, COMUN + F_SUELTOS, ['uT', 'tA', 'tO', 'uGira']); hace('relieve', VQ, COMUN + F_RELIEVE(), ['uT', 'tA', 'tId', 'tNr', 'tO', 'uQ', 'tF', 'tRam', 'uFila', 'uFg']);
    hace('fuente', VQ, COMUN + F_FUENTE, ['uT', 'tA', 'tC', 'uK']); hace('puntos', V_PUNTOS, F_PUNTOS, ['uT']); hace('paso', VQ, COMUN + F_PASO, ['uT', 'tF', 'tX', 'uSh', 'uEn']); hace('final', VQ, COMUN + F_FINAL, ['uT', 'tO', 'tF', 'tRam', 'uFila', 'uGira']);
    this.vb = gl.createBuffer()!; this.vaoP = gl.createVertexArray()!; gl.bindVertexArray(this.vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, 4096 * 16, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(0); gl.bindVertexArray(null);
    const vb = gl.createBuffer(), ib = gl.createBuffer(); this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(M.bin, 0, M.nv * 16), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(M.bin, M.nv * 16, M.ni * 4), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.SHORT, true, 16, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 16, 6); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, false, 16, 9); gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, false, 16, 12); for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i); gl.bindVertexArray(null);
    const a = new Uint8Array(256 * 4), b = new Uint8Array(32 * 256 * 4); M.mats.forEach((m, i) => { this.iM[m.n] = i; a[i * 4] = m.rampa.length; a[i * 4 + 1] = m.bits; a[i * 4 + 3] = 255; m.rampa.forEach((c, k) => { const o = (i * 32 + k) * 4; b[o] = c[0]!; b[o + 1] = c[1]!; b[o + 2] = c[2]!; b[o + 3] = 255; }); });
    this.tMat = this.textura(256, 1, a); this.tRam = this.textura(32, 256, b);
  }
  private textura(w: number, h: number, d: Uint8Array | null = null) { const gl = this.gl, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as [number, number][]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  private marco(ts: WebGLTexture[], z?: WebGLRenderbuffer) { const gl = this.gl, f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); if (z) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('blanco incompleto'); return f; }
  private blancos(T: number): Blancos { let q = this.B.get(T); if (!q) { const gl = this.gl, N = T * SS, z = gl.createRenderbuffer()!; gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, N, N); const g = [0, 1, 2, 3].map(() => this.textura(N, N)), a = [0, 1, 2].map(() => this.textura(T, T)), s = this.textura(T, T), o1 = this.textura(T, T), o2 = this.textura(T, T);
    q = { T, G: this.marco(g, z), g, z, A: this.marco(a), a, S: this.marco([s]), s, O1: this.marco([o1]), o1, O2: this.marco([o2]), o2, uso: 0 }; this.B.set(T, q); } q.uso = ++this.nu; return q; }
  private uso(n: string, T: number, tx: Record<string, WebGLTexture>) { const gl = this.gl, P = this.pr[n]!; gl.useProgram(P.p); gl.uniform1i(P.u.uT!, T); let i = 0; for (const [k, t] of Object.entries(tx)) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[k]!, i++); } return P.u; }
  private tri(f: WebGLFramebuffer | null, x: number, y: number, T: number) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(x, y, T, T); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /** Pinta los dibujos en un cuadro de T x T con el pie en (ox, oy). El resultado queda arriba a la izquierda del lienzo (el relieve y el alto, a su derecha). */
  pintar(T: number, ox: number, oy: number, dibs: DibV[], t: number, o: { luz?: LuzV | null; relieve?: boolean; pal?: [number, number, number, number]; expo?: number; fuego?: FuegoV | null } = {}): boolean {
    if (this.roto) return false; const gl = this.gl, t0 = performance.now(), Q = this.blancos(T), w = o.relieve ? T * 3 : T, cv = this.lienzo; if (cv.width < w || cv.height < T) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, T); } const yb = cv.height - T;
    gl.bindFramebuffer(gl.FRAMEBUFFER, Q.G); gl.viewport(0, 0, T * SS, T * SS); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const P = this.pr.cuerpo!; gl.useProgram(P.p); gl.bindVertexArray(this.vao); gl.uniform4f(P.u.uV!, ox, oy, T, 0); gl.uniform1f(P.u.uEs!, this.M.escala); gl.uniform1f(P.u.uT0!, t % 512); gl.uniform4f(P.u.uMt!, this.iM.au_fuego ?? 250, this.iM.negro ?? 251, this.iM.au_luz ?? 252, 0);
    const L = o.luz; gl.uniform1f(P.u.uVr!, L ? L.r : 0); gl.uniform2f(P.u.uReb!, L?.reb ?? 0, L?.rebZ ?? 1); if (L) { gl.uniform3f(P.u.uVa!, L.a[0]!, L.a[1]!, L.a[2]!); gl.uniform3f(P.u.uVb!, L.b[0]!, L.b[1]!, L.b[2]!); }
    for (const d of dibs) { const m = this.M.mallas[d.malla]!; gl.uniform4fv(P.u.uH!, d.huesos); gl.uniform1f(P.u.uEspejo!, d.espejo ? 1 : 0); gl.uniform1f(P.u.uHueco!, d.hueco ? 1 : 0); gl.uniform1f(P.u.uVk!, L ? L.k * (d.luz ?? 0) : 0); gl.drawElements(gl.TRIANGLES, m.ni, gl.UNSIGNED_INT, m.i0 * 4); }
    gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST); gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
    this.uso('bajar', T, { tId: Q.g[0]!, tLuz: Q.g[1]!, tHo: Q.g[2]! }); this.tri(Q.A, 0, 0, T); this.uso('suave', T, { tA: Q.a[0]!, tB: Q.a[1]!, tC: Q.a[2]! }); this.tri(Q.S, 0, 0, T);
    let u = this.uso('color', T, { tA: Q.a[0]!, tB: Q.a[1]!, tC: Q.a[2]!, tT: Q.s, tMat: this.tMat, tRam: this.tRam }); const pl = o.pal ?? [0.1, 0.8, 1.15, 0.5], ex = o.expo ?? 1.229; gl.uniform4f(u.uPal!, pl[0], pl[1], pl[2], pl[3]); gl.uniform2f(u.uEx!, ex, ex); gl.uniform4f(u.uVc!, L ? L.c[0]! : 0, L ? L.c[1]! : 0, L ? L.c[2]! : 0, L ? L.s : 0); this.tri(Q.O1, 0, 0, T);
    this.uso('contorno', T, { tA: Q.a[0]!, tO: Q.o1, tRam: this.tRam }); this.tri(Q.O2, 0, 0, T); u = this.uso('sueltos', T, { tA: Q.a[0]!, tO: Q.o2 }); gl.uniform2i(u.uGira!, 0, 0); this.tri(Q.O1, 0, 0, T);
    const fu = o.fuego ? this.arder(Q, o.fuego, t) : null;
    if (fu) { u = this.uso('sueltos', T, { tA: Q.a[0]!, tO: Q.o1 }); gl.uniform2i(u.uGira!, 0, 0); this.tri(Q.O2, 0, 0, T); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
    if (fu) { u = this.uso('final', T, { tO: Q.o2, tF: fu, tRam: this.tRam }); gl.uniform1f(u.uFila!, this.iM.au_fuego ?? 0); gl.uniform2i(u.uGira!, 1, yb); this.tri(null, 0, yb, T); }
    else { u = this.uso('sueltos', T, { tA: Q.a[0]!, tO: Q.o1 }); gl.uniform2i(u.uGira!, 1, yb); this.tri(null, 0, yb, T); }
    if (o.relieve) for (const q of [0, 1]) { u = this.uso('relieve', T, { tA: Q.a[0]!, tId: Q.g[0]!, tNr: Q.g[3]!, tO: fu ? Q.o2 : Q.o1, tF: fu ?? this.tMat, tRam: this.tRam }); gl.uniform1f(u.uFila!, this.iM.au_fuego ?? 0); gl.uniform1f(u.uFg!, fu ? 1 : 0); gl.uniform3i(u.uQ!, q, T * (q + 1), yb); this.tri(null, T * (q + 1), yb, T); }
    this.ms.n++; this.ms.cpu += performance.now() - t0; return !gl.isContextLost();
  }
  /** Un paso (o dos) del fuego: prende con lo que se ve arder y con los puntos, sube, se tuerce y se enfría. Devuelve la textura del calor. */
  private arder(Q: Blancos, F: FuegoV, t: number): WebGLTexture {
    const gl = this.gl, N = Q.T >> 1; if (!Q.fu) { const x = this.textura(N, N), f = [this.textura(N, N), this.textura(N, N)]; Q.fu = { X: this.marco([x]), x, F: f.map((q) => this.marco([q])), f, i: 0, t: 0 }; F.limpia = true; } const q = Q.fu;
    if (F.limpia) for (const b of q.F) { gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    let u = this.uso('fuente', Q.T, { tA: Q.a[0]!, tC: Q.a[2]! }); gl.uniform1f(u.uK!, F.k); this.tri(q.X, 0, 0, N);
    if (F.n > 0) { gl.useProgram(this.pr.puntos!.p); gl.uniform1f(this.pr.puntos!.u.uT!, Q.T); gl.bindVertexArray(this.vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); const n = Math.min(4096, F.n); gl.bufferSubData(gl.ARRAY_BUFFER, 0, F.puntos, 0, n * 4); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.bindVertexArray(null); }
    for (let k = 0; k < Math.max(1, F.pasos); k++) { const a = q.i, b = 1 - a; u = this.uso('paso', N, { tF: q.f[a]!, tX: q.x }); gl.uniform2i(u.uSh!, k ? 0 : F.sx, k ? 0 : F.sy); gl.uniform4f(u.uEn!, F.frente, F.atras, F.viento, (t + k * 0.017) % 97); this.tri(q.F[b]!, 0, 0, N); q.i = b; }
    return q.f[q.i]!;
  }
  /** Suelta los blancos que no se usan (los halos y el dedo gigante llevan los suyos) o todo. */
  soltar(todo = false) { const gl = this.gl; for (const [T, q] of [...this.B]) { if (!todo && this.nu - q.uso < 240) continue; for (const t of [...q.g, ...q.a, q.s, q.o1, q.o2]) gl.deleteTexture(t); for (const f of [q.G, q.A, q.S, q.O1, q.O2]) gl.deleteFramebuffer(f); if (q.fu) { for (const t of [q.fu.x, ...q.fu.f]) gl.deleteTexture(t); for (const f of [q.fu.X, ...q.fu.F]) gl.deleteFramebuffer(f); } gl.deleteRenderbuffer(q.z); this.B.delete(T); } if (todo) { this.roto = 'soltado'; gl.getExtension('WEBGL_lose_context')?.loseContext(); } }
}

const MODELOS = new Map<string, { m: ModeloV | null; p: PintorVivo | null; pide: Promise<void> | null; mal: string }>();
/** El pintor del modelo `id` (lo pide si falta: null mientras baja o si no se puede). */
export function pintorVivo(id: string): PintorVivo | null {
  let q = MODELOS.get(id); if (!q) { q = { m: null, p: null, pide: null, mal: '' }; MODELOS.set(id, q); } if (q.p && !q.p.roto) return q.p; if (q.mal) return null;
  if (q.p?.roto && q.p.roto !== 'soltado') { q.mal = q.p.roto; return null; }
  if (q.m) { try { q.p = new PintorVivo(q.m); return q.p; } catch (e) { q.mal = String((e as Error)?.message ?? e); console.warn('vivo3d', q.mal); return null; } }
  if (!q.pide) { const r = q, base = ((import.meta as any).env?.BASE_URL ?? './') + 'mov/vivo/' + id; r.pide = Promise.all([fetch(base + '.json').then((x) => { if (!x.ok) throw new Error('json ' + x.status); return x.json(); }), fetch(base + '.bin').then((x) => { if (!x.ok) throw new Error('bin ' + x.status); return x.arrayBuffer(); })]).then(([m, bin]) => { r.m = { ...m, bin }; }).catch((e) => { r.mal = String(e?.message ?? e); }); }
  return null;
}
export const pedirModeloVivo = (id: string) => { pintorVivo(id); };
export const modeloVivo = (id: string) => MODELOS.get(id)?.m ?? null;
export const malVivo = (id: string) => MODELOS.get(id)?.mal ?? '';
/** Al irse de la zona: suelta la tarjeta (el modelo queda bajado, son 2 MB). */
export function soltarVivo(id: string) { const q = MODELOS.get(id); if (q?.p) { q.p.soltar(true); q.p = null; } }
(globalThis as any).__vivo3d = () => [...MODELOS].map(([k, q]) => ({ k, listo: !!q.p, mal: q.mal, ms: q.p?.ms }));
