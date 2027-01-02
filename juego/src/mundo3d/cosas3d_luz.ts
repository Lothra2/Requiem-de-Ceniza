// La luz de las cosas (cosas3d.ts): lo que hace la tarjeta para sacarle la foto a un objeto. Primero la materia (la misma del mundo, materia.ts, con dos clases de más: la piedra tallada y el líquido), después una vela que entra
// de la izquierda con su sombra, un filo frío del otro lado y un cuarto en penumbra que el metal refleja, y al final se achica al tamaño justo. Aparte sale lo que la cosa le hace a lo que tiene debajo: su sombra y, si no es
// común, la luz de su rareza derramada alrededor.
// La segunda pasada (LUZ2, MESA2, con cosas3d_anos.ts): la vela está cerca y se cae rápido, lo que sobresale se gasta y lo hondo junta mugre según de qué sea, y alrededor de la silueta no queda nada. Con `__cosasNuevas1`, la primera.
import * as T from 'three';
import { materia } from './materia';
import { CLA } from './armas3d_glsl';
import { ANOS_FD, ANOS_VD, ANOS_VM, DESGASTE } from './cosas3d_anos';

/** Las clases de más: la piedra tallada (la luz entra, rebota en las caras de atrás y sale) y lo que lleva adentro un frasco. */
export const CLC = { talla: 12, liquido: 13 } as const;

const VERT = /* glsl */ `
precision highp float; precision highp int;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uT;
in vec3 position, normal; in vec4 color, mat, parte; out vec3 vN, vW; out vec4 vC, vM; flat out float vParte, vPrende;
#ifdef ROPA
flat out int vZona;
#endif
#ifdef ARMA
out vec3 vLp; flat out float vMk; out float vVe; uniform vec4 uVivaD, uMece; uniform float uGordo; /* cuánto engorda lo fino (un filo, una cuerda) para leerse en una casilla */
#endif
${ANOS_VD}void main() {
  vec3 p = position; vC = color; vM = mat; vParte = parte.x; vPrende = 0.;
#ifdef ROPA
  vPrende = step(191., parte.w); vZona = vPrende > .5 ? 0 : int(parte.w + .5);
#endif
#ifdef ARMA
  vLp = position; vMk = parte.z; vVe = parte.w / 255.; if (vMk < 10.5) p += normal * uGordo; if (vMk > 12.5) p.y += (dot(p.xz, uMece.xy) + sin(p.x * 60. + uT * 9.) * uMece.z) * vVe;
#endif
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w;
${ANOS_VM}#ifdef ARMA
  if (vMk > 10.5 && vMk < 11.5) { /* la llama: una carta de cara a quien mira (la misma cuenta de ARMA_VM) */ vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), F = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); float b = uVivaD.y * color.g; vW += R * (normal.x * b * .85 + (color.b * 2. - 1.) * uVivaD.z) + U * (normal.y * 2.5 - .40) * b + F * normal.z * uVivaD.w; vN = F; vLp = vec3(normal.xy, color.r * 31.); vVe = b; gl_Position = b <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(vW, 1.); }
#endif
#ifdef SOMBRA
#ifdef ARMA
  if ((vMk > 6.5 && vMk < 7.5) || (vMk > 10.5 && vMk < 11.5)) gl_Position = vec4(2., 2., 2., 1.); /* (el vidrio y la llama no tapan la luz) */
#endif
#endif
}`;
/** La llama de cerca: la misma cuenta del motor, sin sus cuadros (a este tamaño se veían tres bloques). */
const LLAMA = /* glsl */ `void llamaFina(inout vec4 c, inout vec4 m, inout float ao) { float t = uT, fa = vLp.z; vec2 u = vLp.xy; float la = rn(vec2(u.x * 2.1 + fa, u.y * 2.6 - t * 2.9)) * .55 + rn(vec2(u.x * 5.1 + fa, u.y * 5.0 - t * 5.3)) * .45, mez = (rn(vec2(u.y * 2.6 + fa, t * 2.4)) - .5) * .8 * u.y, an = 1. - abs(u.x + mez) * (1.35 + 1.5 * u.y), len = .42 + .66 * rn(vec2(u.x * 3.1 + fa * 2., t * 2.7)) * (1. - .45 * abs(u.x));
  float cal = (an * 1.05 - u.y / len * .80 + (la - .5) * 1.15 * (.25 + u.y * 1.1) + .06) * smoothstep(-.02, .10, u.y); ivec2 q = ivec2(gl_FragCoord.xy) & 3; float B = float((q.x ^ q.y) & 1) * .5 + float(((q.x >> 1) ^ (q.y >> 1)) & 1) * .125 + float(q.y & 1) * .25 + float((q.y >> 1) & 1) * .0625 + .03; if (cal < .03 + B * .30) discard; cal = clamp(cal, 0., 1.);
  vec3 k = uViva.x > 4.5 ? mix(mix(vec3(.62, .22, 1.), vec3(.22, .05, .50), smoothstep(.14, .40, cal)), vec3(.035, .008, .08), smoothstep(.36, .62, cal)) : mix(mix(vec3(1., .16, .02), vec3(1., .50, .07), smoothstep(.16, .46, cal)), vec3(1., .88, .50), smoothstep(.46, .86, cal)); c = vec4(k, 1.); ao = 1.; m = vec4(1., 0., 0., uViva.x > 4.5 ? .20 : .22 + .34 * cal); }
`;
/** Lo que se le suma a la materia de las armas: la piedra tallada y el líquido. */
const MAS = /* glsl */ `else if (k == 12) {
    /* la piedra tallada: cada cara es una ventana. Lo que se ve adentro son las caras de atrás, y cada una trae su pedazo del cuarto (la vela, la ventana, lo negro) */
    vec3 r = refract(-V, normalize(n), .57); float fr = 2. + vVe * 60.; vec3 q = vLp * fr + r * uTalla.x + uViva.w * 5.; float a = h13(floor(vec3(dot(q, vec3(.94, .30, .16)), dot(q, vec3(-.36, .90, .24)), 1.7) * 1.7 + 40.)), b = h13(floor(vec3(dot(q, vec3(.24, -.52, .82)), dot(q, vec3(.77, .22, -.60)), 5.1) * 2.6 + 40.)), l = a * .62 + b * .38;
    float cara = clamp(.5 + .62 * dot(n, normalize(vec3(-.52, .60, .60))), 0., 1.), sale = pow(max(dot(n, normalize(vec3(.56, -.52, .55))), 0.), 1.6); vec3 tono = pow(c.rgb, vec3(1.55)), claro = mix(c.rgb, vec3(1.), .66), dentro = tono * (.07 + 1.55 * pow(l, 2.5)) * (.40 + .80 * cara) + c.rgb * sale * .34;
    float rota = smoothstep(.80, .97, grieta(vLp * fr * .62 + 3.)) * uTalla.y, turbia = uTalla.z; dentro = mix(dentro, tono * (.18 + .55 * cara) * (.60 + .7 * rn3(vLp * fr * 2.2)), turbia); dentro += claro * smoothstep(.80, .97, l) * (1. - turbia) * .62 * cara; dentro = mix(dentro, tono * .5 + .16, rota * .75);
    c.rgb = clamp(dentro + claro * bo * bo * bo * .22, 0., 1.); m.w = clamp(.05 + .10 * l * uTalla.w, 0., .22); m.x = mix(.07, .50, turbia); m.y = 1.; m.z = 0.; }
  else if (k == 13) {
    /* lo de adentro del frasco: hondo de un lado y encendido del otro, por donde la vela sale después de cruzarlo. Arriba, su raya de luz */
    float sale = pow(clamp(dot(n, normalize(vec3(.60, -.55, .48))) * .5 + .5, 0., 1.), 3.4), f = fb3(vLp * 26. + vec3(0., -uT * .16, uViva.w * 9.)), bu = step(.80, h13(floor(vLp * 95. + vec3(0., -uT * 1.6, 0.)))) * smoothstep(.42, .60, f); vec3 tono = pow(c.rgb, vec3(1.35)); float ras = smoothstep(.90, 1., vVe);
    c.rgb = tono * (.16 + 1.25 * sale + .46 * (f - .42)); c.rgb = clamp(mix(c.rgb, mix(tono, vec3(1.), .42), clamp(ras * .42 + bu * .45, 0., 1.)), 0., 1.); m.w = clamp((.04 + .22 * sale) * m.w * 2., 0., .5); m.x = .10; m.y = 1.; m.z = 0.; }
  else if (k == 5) {`;
let _avisado = false;
/** Lo que la luz de la segunda pasada le pide a la materia: en vez del grano de las armas (pensado para verse de lejos), el de los años. Son cuatro renglones cambiados por texto: si alguien los toca, sale un aviso y quedan lisas. */
function conAnos(F: string): string {
  const fuera = new Set([2, 3, 5, 6, 9]), L = F.split('\n').map((l) => { const q = /^\s*(else )?if \(k == (\d+)\) \{/.exec(l); if (!q) return l; if (+q[2] === 1) return '  if (k < 0) {}'; return fuera.has(+q[2]) ? '' : l; }).join('\n');
  const R = L.replace('void main() {', () => ANOS_FD + 'void main() {').replace('g0 = vec4(c.rgb, m.x);', 'float cla = anos(c, m, n, ao); g0 = vec4(c.rgb, m.x);').replace('m.w, tipo / 255.)', 'm.w, cla / 255.)'); if (!_avisado && (!R.includes('float cla = anos(') || !R.includes('cla / 255.'))) { _avisado = true; console.warn('cosas3d: la materia cambió y las cosas salen sin sus años'); } return R;
}
/** La materia de una cosa (o de una prenda) y la de su sombra. `anos`: la segunda pasada. */
export function materiaCosa(ropa: boolean, anos = false, uniforms: Record<string, { value: any }> = {}): { m: T.RawShaderMaterial; s: T.RawShaderMaterial } {
  const q = materia({ partes: true, cuerpo: true, dos: true, ropa, arma: !ropa, uniforms: ropa ? { uTela: { value: Array.from({ length: 32 }, () => new T.Vector4()) }, ...uniforms } : { uVivaD: { value: new T.Vector4() }, uViva: { value: new T.Vector4() }, uGema: { value: new T.Vector4(1, 1, 1, 0) }, uMece: { value: new T.Vector4() }, uGordo: { value: 0 }, uTalla: { value: new T.Vector4(1.4, 0, 0, 1) }, ...uniforms } }), u = q.m.uniforms; u.uMojado = { value: 0 }; u.uT = { value: 7.3 };
  let F = q.m.fragmentShader; if (!ropa) { const F0 = F; F = F.replace('else if (k == 5) {', () => MAS).replace('if (vMk > 10.5) { llamaDe', 'if (vMk > 10.5 && vMk < 11.5) { llamaFina').replace('void deArma(', () => LLAMA + 'void deArma(').replace('if (B > .16 + bo * bo * 1.1 + br * 1.5) discard;', 'if (B > .035 + bo * bo * .92 + br * 1.5) discard;').replace('k != 8 && k != 10)', 'k != 8 && k != 10 && k < 12)').replace('uniform vec4 uGema;', 'uniform vec4 uTalla; /* cuánto se hunde la vista, cuánto está rota, cuánto está turbia, cuánto prende */ uniform vec4 uGema;'); if (!_avisado && (F === F0 || !F.includes('k == 12') || !F.includes('vMk < 11.5) { llamaFina') || !F.includes('uTalla;'))) { _avisado = true; console.warn('cosas3d: la materia de las armas cambió y las piedras talladas salen lisas'); } }
  const defs: Record<string, any> = { ...q.m.defines }; delete defs.TELA_CERCA; delete defs.TRAMA; defs.SIN_REPOSO = 1; if (anos) { F = conAnos(F); Object.assign(u, { uCosa: { value: new T.Vector4(0.005, 0, 0, 1) }, uEsc: { value: 1 }, uPin: { value: 0 }, uLeg: { value: new T.Vector4() }, ...(ropa ? { uCl: { value: Array.from({ length: 8 }, () => new T.Vector4()) } } : {}) }); } const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: F, defines: anos ? { ...defs, ANOS: 1 } : defs, uniforms: u, side: T.DoubleSide }), s = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT.replace('out vec3 vN, vW; out vec4 vC, vM; flat out float vParte, vPrende;', 'vec3 vN, vW; vec4 vC, vM; float vParte, vPrende;').replace('flat out int vZona;', 'int vZona;').replace('out vec3 vLp; flat out float vMk; out float vVe;', 'vec3 vLp; float vMk, vVe;'), fragmentShader: 'precision highp float; out vec4 o; void main() { o = vec4(1.); }', defines: { ...defs, SOMBRA: 1 }, uniforms: u, side: T.DoubleSide, colorWrite: false });
  q.m.dispose(); q.s.dispose(); return { m, s };
}
void CLA;

const V2 = /* glsl */ `precision highp float; in vec3 position; out vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
/** Lo que comparten la luz y la mesa: de la hondura al lugar, y cuánto de la vela llega. */
const COMUN = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv; layout(location = 0) out vec4 o;
uniform sampler2D uD, uS; uniform mat4 uSM, uInv; uniform vec3 uOjo, uLk; uniform vec2 uUV; /* qué pedazo de las láminas es de esta foto */ uniform vec4 uQ; /* el color de su rareza y cuánto */ uniform float uR; /* medio cuerpo */
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 lugar(vec2 uv, float d) { vec4 q = uInv * vec4(vec3(uv, d) * 2. - 1., 1.); return q.xyz / q.w; }
float tapa(vec2 uv, float z) { return uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1. ? 0. : step(textureLod(uS, uv, 0.).r + .0016, z); }
`;
/** La luz sobre la cosa. */
const LUZ = COMUN + /* glsl */ `
uniform sampler2D uG0, uG1, uG2; uniform vec3 uCk, uLr, uCr, uCf; uniform vec2 uTam; uniform float uExp, uLat;
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; } float ggx(float nh, float a) { float q = nh * nh * (a * a - 1.) + 1.; return a * a / (3.1416 * q * q); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
float sombra(vec3 P, vec3 n, float tr) { vec4 q = uSM * vec4(P + n * uR * .03, 1.); vec3 c = q.xyz * .5 + .5; float s = 0., a = tr * 6.2831; for (int i = 0; i < 9; i++) { float r = sqrt((float(i) + .5) / 9.) * .016, an = a + float(i) * 2.399; s += tapa(c.xy + vec2(cos(an), sin(an)) * r, c.z); } return 1. - s / 9.; }
/* el cuarto donde está: la vela grande, otra más lejos, la ventana fría, la mesa tibia por debajo y lo negro. Es lo que hace que el metal parezca metal */
vec3 cuarto(vec3 R, float asp) { float s = mix(60., 3., sqrt(asp)); vec3 c = mix(vec3(.055, .036, .024), vec3(.040, .044, .060), smoothstep(-.5, .8, R.y)); c += uCk * (.62 * pow(max(dot(R, uLk), 0.), s) * (1. + s * .05) + .10 * pow(max(dot(R, uLk), 0.), 3.)); c += uCr * (.55 * pow(max(dot(R, normalize(vec3(.90, .20, .34))), 0.), s * .8) * (1. + s * .03)); c += vec3(1., .62, .30) * .30 * pow(max(dot(R, normalize(vec3(-.12, -.80, .58))), 0.), max(3., s * .3)); c += uQ.rgb * uQ.a * .55 * pow(max(dot(R, normalize(vec3(.40, -.72, .30))), 0.), max(2.5, s * .25)); return c; }
/* (el tono se guarda: cada color por su cuenta hacía del oro viejo un amarillo limón) */
vec3 acaba(vec3 c) { vec3 x = c * uExp; float M = max(x.r, max(x.g, x.b)); c = pow(mix(aces(x), x * (aces(vec3(M)).r / max(M, 1e-4)), .62), vec3(1. / 2.2)); float l = dot(c, vec3(.299, .587, .114)), mx = max(c.r, max(c.g, c.b)), sa = (mx - min(c.r, min(c.g, c.b))) / max(mx, .01); c = max(mix(vec3(l), c, 1.02 - .28 * smoothstep(.50, .95, sa) * smoothstep(.35, .9, mx)), 0.); /* (nada sale de un pote de pintura) */ return mix(c, c * c * (3. - 2. * c), .38); }
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy); ivec2 tope = ivec2(uTam) - 1; float d = texelFetch(uD, px, 0).r, tr = h2(gl_FragCoord.xy); vec3 brillo = vec3(0.); float lado = max(uTam.x, uTam.y) * .5 + min(uTam.x, uTam.y) * .5;
  /* lo que brilla deja su halo alrededor */
  for (int i = 0; i < 22; i++) { float r = sqrt((float(i) + .5) / 22.), an = float(i) * 2.399 + tr * .9; ivec2 q = px + ivec2(vec2(cos(an), sin(an)) * r * lado * .085); if (q.x < 0 || q.y < 0 || q.x > tope.x || q.y > tope.y) continue; if (texelFetch(uD, q, 0).r < 1.) { float e = texelFetch(uG2, q, 0).b; if (e > .10) brillo += lin(texelFetch(uG0, q, 0).rgb) * (e - .06) * (1. - r * .85) * .16; } }
  brillo *= uLat;
  if (d >= 1.) { vec3 c = acaba(brillo * 1.1); float a = max(c.r, max(c.g, c.b)); a = max(0., a - .10) / .90; { vec2 b = min(gl_FragCoord.xy, uTam - gl_FragCoord.xy); a *= smoothstep(0., lado * .07, min(b.x, b.y)); } /* (el halo se apaga antes del canto: nada sale cortado a regla) */ o = vec4(c / max(max(c.r, max(c.g, c.b)), .001) * a, a); return; }
  vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0); vec3 n = normalize(B.xyz * 2. - 1.), P = lugar(vUv, d), V = normalize(uOjo - P), alb = lin(A.rgb); alb /= 1. + max(alb.r, max(alb.g, alb.b)) * .50; if (dot(n, V) < 0.) n = normalize(n - V * dot(n, V) * 1.02);
  float asp = clamp(A.a, .07, 1.), metal = C.r, pasa = C.g, al = asp * asp, ao = B.w;
  { float oc = 0.; for (int i = 0; i < 10; i++) { float r = (float(i) + .6) / 10., an = tr * 6.2831 + float(i) * 2.399; ivec2 q = clamp(px + ivec2(vec2(cos(an), sin(an)) * r * lado * .055), ivec2(0), tope); float dq = texelFetch(uD, q, 0).r; if (dq >= 1.) continue; vec3 Q = lugar((vec2(q) + .5) / uTam, dq) - P; float l = length(Q); oc += max(dot(Q, n) / (l + 1e-4) - .12, 0.) * smoothstep(uR * .55, uR * .05, l); } ao *= 1. - min(oc / 10. * 2.1, .80); }
  vec3 f0 = mix(vec3(.042), alb, metal), dif = alb * (1. - metal * .92), E = mix(vec3(.072, .056, .048), vec3(.118, .120, .145), n.y * .5 + .5) * ao, S = vec3(0.); float s = sombra(P, n, tr), nv = max(dot(n, V), 0.);
  { float nl = dot(n, uLk), k = max(nl * .90 + .10, 0.) + pasa * max(-nl * .5 + .2, 0.); E += uCk * k * s; vec3 H = normalize(uLk + V); S += uCk * s * max(nl, 0.) * min(ggx(max(dot(n, H), 0.), max(al, .012)) * .25, 5.) * (f0 + (1. - f0) * pow(1. - max(dot(V, H), 0.), 5.)); }
  /* el filo frío: roza el borde del otro lado. Lo que no es común lo lleva de su color */
  vec3 cr = mix(uCr, uQ.rgb * 3.4, min(uQ.a * 1.15, .92)); { float ro = pow(1. - nv, 2.2) * smoothstep(-.25, .55, dot(n, normalize(vec3(uLr.xy, 0.)))); float k = max(dot(n, uLr), 0.); E += cr * k * .55 * (.4 + .6 * ao); S += cr * ro * (.30 + .70 * ao) * mix(alb * 1.4 + .10, vec3(.42), .35 + .4 * metal); }
  E += uCf * max(dot(n, vec3(0., .22, .975)) * .75 + .25, 0.) * ao;
  { vec3 R = reflect(-V, n); float fr = pow(1. - nv, 5.); S += cuarto(R, asp) * (f0 + (max(vec3(1. - asp), f0) - f0) * fr) * mix(.60, 2.15, metal) * mix(ao, 1., .25) * (.55 + .45 * s); }
  vec3 col = dif * E + S; /* lo que se alumbra por dentro (la piedra, el líquido) ya trae su luz hecha: solo le falta el brillo de encima */ if (pasa > .97) col = lin(A.rgb) * 1.9 * mix(.50, 1., s) * mix(.6, 1., ao) + S * 1.25; col += lin(A.rgb) * C.b * 4.4 * uLat + brillo * .55; o = vec4(acaba(col), 1.);
}`;
/** La mesa: lo que la cosa le hace a lo que tiene debajo. Negro donde tapa la vela, y del color de su rareza donde derrama luz. */
const MESA = COMUN + /* glsl */ `
uniform vec4 uCaja; /* el pedazo de mesa que se mira (en uv de la foto): esquina y tamaño */ uniform float uFondo; /* a qué altura está la mesa */ uniform vec4 uVi; /* de qué color sale la vela después de cruzarla (el frasco, la piedra) */ uniform vec2 uTam;
void main() {
  vec2 uv = uCaja.xy + vUv * uCaja.zw; vec3 a = lugar(uv, 0.), b = lugar(uv, 1.), P = mix(a, b, (uFondo - a.z) / (b.z - a.z)); float tr = h2(gl_FragCoord.xy + 3.) * 6.2831; vec4 q = uSM * vec4(P, 1.); vec3 c = q.xyz * .5 + .5; float n = 0., lejos = 0.;
  for (int i = 0; i < 16; i++) { float r = sqrt((float(i) + .5) / 16.) * .13, an = tr + float(i) * 2.399; vec2 w = c.xy + vec2(cos(an), sin(an)) * r; if (tapa(w, c.z) > 0.) { n += 1.; lejos += c.z - textureLod(uS, w, 0.).r; } }
  float s = 0.; if (n > 0.) { float w = clamp(lejos / n * .34, .010, .085); for (int i = 0; i < 28; i++) { float r = sqrt((float(i) + .5) / 28.) * w, an = tr + float(i) * 2.399; s += tapa(c.xy + vec2(cos(an), sin(an)) * r, c.z); } s /= 28.; }
  /* cuánto de la cosa hay cerca: bien pegado apaga la luz del cuarto, y un poco más lejos es hasta donde llega la suya */
  float cer = 0., lar = 0., asp = uTam.x / uTam.y; vec2 e = asp > 1. ? vec2(1. / asp, 1.) : vec2(1., asp); for (int i = 0; i < 40; i++) { float r = sqrt((float(i) + .5) / 40.), an = tr + float(i) * 2.399; vec2 u = vec2(cos(an), sin(an)) * r * e, w = uv + u * .34; if (w.x > 0. && w.y > 0. && w.x < 1. && w.y < 1. && textureLod(uD, w * uUV, 0.).r < 1.) lar += 1. - r * .7; if (i < 14) { w = uv + u * .13; if (w.x > 0. && w.y > 0. && w.x < 1. && w.y < 1. && textureLod(uD, w * uUV, 0.).r < 1.) cer += 1.; } }
  vec2 bo = min(vUv, 1. - vUv); float marco = smoothstep(0., .10, min(bo.x, bo.y)); cer /= 14.; lar = smoothstep(.02, .62, lar / 40. * 1.55); s = min(.80 * s + .34 * cer, .90) * marco; float l = min(uQ.a * lar * 1.32, .92) * marco * (1. - s * .40), vi = uVi.a * s * s * s * 1.1 * marco; vec3 cl = pow(uQ.rgb, vec3(1. / 2.2)), cv = pow(uVi.rgb, vec3(1. / 2.2)); float al = l + (1. - l) * vi, A = al + (1. - al) * s; o = vec4(cl * l + cv * vi * (1. - l), A);
}`;
// ------------------------------------------------------------------ la segunda pasada
/** Lo que comparten: de la hondura al lugar (sin matrices, que se pregunta veinte veces por punto) y cuánto de la vela llega. */
const COMUN2 = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv; layout(location = 0) out vec4 o;
uniform sampler2D uD, uS; uniform mat4 uSM; uniform vec3 uOjo, uLk; uniform vec4 uCam; uniform vec2 uZ, uUV, uTam; uniform vec4 uQ; uniform float uR;
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float hasta(float d) { return uZ.y / (d * 2. - 1. + uZ.x); }
vec3 lugar(vec2 uv, float d) { float z = hasta(d); return vec3((uv * 2. - 1. + uCam.xy) * uCam.zw * z, uOjo.z - z); }
float tapa(vec2 uv, float z) { return uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1. ? 0. : step(textureLod(uS, uv, 0.).r + .0016, z); }
`;
/** La vela cerca y de un lado, el filo frío del otro, y lo que la forma le hizo a la materia. Afuera de la silueta, nada. */
const LUZ2 = COMUN2 + /* glsl */ `
uniform sampler2D uG0, uG1, uG2; uniform vec3 uCk, uLr, uCr, uCf, uVela; uniform vec4 uFilo[17], uHondo[17], uMas[17], uLeg; uniform vec2 uVo[10], uRu[8]; uniform float uExp, uLat, uArde, uFin, uCose; uniform mat4 uAl;
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; } float ggx(float nh, float a) { float q = nh * nh * (a * a - 1.) + 1.; return a * a / (3.1416 * q * q); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
/* el cuarto donde está, casi todo negro: la vela con su resplandor, la mesa tibia por debajo del horizonte (la raya que parte al metal en dos) y la ventana fría. El metal es lo que refleja */
vec3 cuarto(vec3 R, vec3 lk, float asp) { float s = mix(64., 2.6, sqrt(asp)), v = max(dot(R, lk), 0.); vec3 c = mix(vec3(.030, .021, .015), vec3(.030, .034, .048), smoothstep(-.4, .7, R.y)); c += vec3(.30, .175, .085) * smoothstep(.10 + asp * .6, -.16 - asp * .6, R.y) * smoothstep(-1.15, -.30, R.y) * (.35 + .65 * smoothstep(.9, -.6, R.x)); c += uCk * (.66 * pow(v, s) * (1. + s * .05) + .13 * pow(v, 3.2)); c += uCr * .50 * pow(max(dot(R, normalize(vec3(.92, .16, .30))), 0.), s * .7) * (1. + s * .03); c += uQ.rgb * uQ.a * .50 * pow(max(dot(R, normalize(vec3(.42, -.74, .26))), 0.), max(2.2, s * .22)); return c; }
vec3 acaba(vec3 c) { vec3 x = c * uExp; float M = max(x.r, max(x.g, x.b)); c = pow(mix(aces(x), x * (aces(vec3(M)).r / max(M, 1e-4)), .62), vec3(1. / 2.2)); float l = dot(c, vec3(.299, .587, .114)), mx = max(c.r, max(c.g, c.b)), sa = (mx - min(c.r, min(c.g, c.b))) / max(mx, .01); c = max(mix(vec3(l), c, 1. - .24 * smoothstep(.55, .98, sa) * smoothstep(.35, .9, mx)), 0.); c = mix(c, c * c * (3. - 2. * c), .42); return vec3(.046, .040, .044) + c * vec3(.954, .960, .956); /* (lo más hondo es humo, no negro) */ }
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy), tope = ivec2(uTam) - 1; float d = texelFetch(uD, px, 0).r; if (d >= 1.) { o = vec4(0.); return; }
  float tr = h2(gl_FragCoord.xy), lado = (uTam.x + uTam.y) * .5, sn = sin(tr * 6.2831), cs = cos(tr * 6.2831); mat2 gi = mat2(cs, sn, -sn, cs); vec3 brillo = vec3(0.);
  if (uArde > 0.) { for (int i = 0; i < 10; i++) { vec2 v = gi * uVo[i]; ivec2 q = px + ivec2(v * lado * .075); if (q.x < 0 || q.y < 0 || q.x > tope.x || q.y > tope.y) continue; float e = texelFetch(uG2, q, 0).b; if (e > .10 && texelFetch(uD, q, 0).r < 1.) brillo += lin(texelFetch(uG0, q, 0).rgb) * (e - .06) * (1. - length(v) * .85) * .34; } brillo *= uLat; }
  vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0); int k = int(C.a * 255. + .5); vec3 n = normalize(B.xyz * 2. - 1.), P = lugar(vUv, d), V = normalize(uOjo - P), alb = lin(A.rgb); alb /= 1. + max(alb.r, max(alb.g, alb.b)) * .50; if (dot(n, V) < 0.) n = normalize(n - V * dot(n, V) * 1.02);
  float asp = clamp(A.a, .07, 1.), metal = C.r, pasa = k == 0 ? C.g : k == 8 || k == 9 ? .07 : 0., gas = k == 0 ? 0. : C.g, ao = B.w, fil = 0., hon = 0., sesgo = 0.;
  { float oc = 0.; for (int i = 0; i < 10; i++) { ivec2 q = clamp(px + ivec2(gi * uVo[i] * lado * .060), ivec2(0), tope); float dq = texelFetch(uD, q, 0).r; if (dq >= 1.) continue; vec3 Q = lugar((vec2(q) + .5) / uTam, dq) - P; float l = length(Q); oc += max(dot(Q, n) / (l + 1e-4) - .10, 0.) * smoothstep(uR * .55, uR * .05, l); } ao *= 1. - min(oc / 10. * 2.5, .88); }
  if (k > 0) { /* ---- lo que la forma le hizo: qué sobresale, qué está hondo y dónde se junta con otra cosa */
    float cu = 0., cae = 0., mete = 0., jun = 0., cose = 0.; vec2 mm = 2. * uCam.zw * hasta(d) / uTam, pe = -n.xy / max(n.z, .25) * mm;
    for (int i = 0; i < 8; i++) { vec2 e = uRu[i] * uFin; ivec2 q = px + ivec2(floor(e + .5)); if (q.x < 0 || q.y < 0 || q.x > tope.x || q.y > tope.y) continue; float dq = texelFetch(uD, q, 0).r; if (dq >= 1.) { cae += .6; continue; } float dz = uOjo.z - hasta(dq) - P.z - dot(pe, e), um = length(e * mm) * 1.7; if (dz > um) mete += 1.; else if (dz < -um) cae += 1.; else { cu += dot((texelFetch(uG1, q, 0).xy - B.xy) * 2., uRu[i]); if (texelFetch(uG2, q, 0).a > C.a + .0019) jun += 1.; } }
    if (uCose > 0. && (k == 7 || k == 8) && jun < .5) { for (int i = 0; i < 8; i++) { ivec2 q = clamp(px + ivec2(uRu[i] * uCose), ivec2(0), tope); float c2 = texelFetch(uG2, q, 0).a; if (texelFetch(uD, q, 0).r < 1. && abs(c2 - C.a) > .0019 && c2 > 0.) cose += 1.; } }
    hon = clamp(smoothstep(.40, 1.8, -cu) * .85 + smoothstep(.5, 4., mete) * .60 + smoothstep(0., 3., jun) * .55 + smoothstep(.22, .78, 1. - ao) * .60, 0., 1.); fil = clamp(smoothstep(.42, 1.9, cu) + smoothstep(1.2, 4.5, cae) * .60, 0., 1.) * (1. - .7 * hon); fil *= smoothstep(.10, .60, gas + fil * .25);
    vec4 F = uFilo[k], H = uHondo[k], M = uMas[k]; float f = fil * F.a, w = hon * H.a; sesgo = M.w; alb = mix(alb, F.rgb + alb * M.x, f); asp = mix(asp, M.y, f); if (k == 5 || k == 6) metal = mix(metal, .9, f); alb = mix(alb, H.rgb + alb * .15, w); asp = mix(asp, .88, w * .8); metal *= 1. - .5 * w;
    if (cose > 0.) { vec3 O = (uAl * vec4(P, 1.)).xyz; float pu = fract(dot(O, vec3(1., 1.27, .81)) / .0125), hi = smoothstep(.06, .16, pu) * smoothstep(.70, .58, pu), ba = smoothstep(0., 1.5, cose) * smoothstep(4.6, 3., cose); alb = mix(alb * (1. - .45 * ba), vec3(.30, .225, .14), hi * ba * .78); } /* (la costura: puntadas de hilo claro a la orilla) */
  }
  asp = clamp(asp, .07, 1.); float al = asp * asp, nv = max(dot(n, V), 0.); vec3 f0 = mix(vec3(.042), alb, metal), dif = alb * (1. - metal * .92), S = vec3(0.), Lv = uVela - P; float r2 = dot(Lv, Lv), cae2 = clamp(dot(uVela, uVela) / r2, .26, 2.7), s = 0.; vec3 lk = Lv * inversesqrt(r2);
  { vec4 q = uSM * vec4(P + n * uR * .03, 1.); vec3 c = q.xyz * .5 + .5; for (int i = 0; i < 9; i++) s += tapa(c.xy + gi * uVo[i] * .017, c.z); s = 1. - s / 9.; }
  vec3 E = mix(vec3(.050, .038, .032), vec3(.064, .068, .090), n.y * .5 + .5) * ao + uCf * max(n.z * .8 + .2, 0.) * ao; float nl = dot(n, lk), za = mix(.50, 1., ao);
  { E += uCk * cae2 * (max(nl * .95 + .05, 0.) * s * za + pasa * max(-nl * .5 + .2, 0.)); vec3 Hm = normalize(lk + V); S += uCk * cae2 * s * za * max(nl, 0.) * min(ggx(max(dot(n, Hm), 0.), max(al, .012)) * .25, 6.) * (f0 + (1. - f0) * pow(1. - max(dot(V, Hm), 0.), 5.)); }
  { float ro = pow(1. - nv, 2.3) * smoothstep(-.05, .62, dot(n, normalize(vec3(uLr.xy, 0.)))), kr = max(dot(n, uLr), 0.); E += uCr * kr * .46 * (.3 + .7 * ao); S += uCr * ro * (.22 + .78 * ao) * mix(alb * 1.3 + .07, vec3(.38), .30 + .45 * metal); } /* (el filo frío, del otro lado: el mismo para todas) */
  { vec3 R = reflect(-V, n); float fr = pow(1. - nv, 5.); S += cuarto(R, lk, asp) * (f0 + (max(vec3(1. - asp), f0) - f0) * fr) * mix(.55, 2.6, metal) * mix(ao, 1., .12) * (.34 + .66 * s) * mix(1., cae2, .55); }
  if (sesgo > 0.) S += alb * sesgo * pow(1. - nv, 2.1) * (E * 1.5 + .10); /* (el terciopelo se aclara al sesgo) */
  vec3 col = dif * E + S; if (pasa > .97) col = lin(A.rgb) * 1.8 * mix(.42, 1., s) * mix(.5, 1., ao) * mix(1., cae2, .35) + S * 1.25; col += lin(A.rgb) * C.b * 4.4 * uLat + brillo * .6 + uLeg.rgb * uLeg.a * fil * smoothstep(.45, .85, gas) * 1.25 * uLat; o = vec4(acaba(col), 1.);
}`;
/** La mesa de la segunda pasada: solo la sombra (y lo que la vela deja al cruzar un vidrio). La luz de la rareza va aparte: la hace cosas3d.ts con la misma foto, que es una mancha ancha y no necesita tarjeta. */
const MESA2 = COMUN2 + /* glsl */ `
uniform vec4 uCaja; uniform float uFondo; uniform vec4 uVi;
void main() {
  vec2 uv = uCaja.xy + vUv * uCaja.zw; float z = uOjo.z - uFondo, tr = h2(gl_FragCoord.xy + 3.) * 6.2831; vec3 P = vec3((uv * 2. - 1. + uCam.xy) * uCam.zw * z, uFondo); vec4 q = uSM * vec4(P, 1.); vec3 c = q.xyz * .5 + .5; float n = 0., lejos = 0.;
  for (int i = 0; i < 14; i++) { float r = sqrt((float(i) + .5) / 14.) * .13, an = tr + float(i) * 2.399; vec2 w = c.xy + vec2(cos(an), sin(an)) * r; if (tapa(w, c.z) > 0.) { n += 1.; lejos += c.z - textureLod(uS, w, 0.).r; } }
  float s = 0.; if (n > 0.) { float w = clamp(lejos / n * .36, .010, .090); for (int i = 0; i < 26; i++) { float r = sqrt((float(i) + .5) / 26.) * w, an = tr + float(i) * 2.399; s += tapa(c.xy + vec2(cos(an), sin(an)) * r, c.z); } s *= mix(1., .50, smoothstep(.06, .26, lejos / n)) / 26.; /* (lo que está alzado deja una sombra más floja) */ }
  float cer = 0., asp = uTam.x / uTam.y; vec2 e = asp > 1. ? vec2(1. / asp, 1.) : vec2(1., asp); for (int i = 0; i < 14; i++) { float r = sqrt((float(i) + .5) / 14.), an = tr + float(i) * 2.399; vec2 w = uv + vec2(cos(an), sin(an)) * r * e * .12; if (w.x > 0. && w.y > 0. && w.x < 1. && w.y < 1. && textureLod(uD, w * uUV, 0.).r < 1.) cer += 1.; }
  vec2 bo = min(vUv, 1. - vUv); float marco = smoothstep(0., .10, min(bo.x, bo.y)); s = min(.84 * s + .36 * cer / 14., .92) * marco; float vi = uVi.a * s * s * s * 1.1 * marco; o = vec4(pow(uVi.rgb, vec3(1. / 2.2)) * vi, vi + (1. - vi) * s);
}`;
/** Al tamaño justo: cada punto de la foto junta los suyos con un filtro que no la ablanda. */
const JUNTA = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; layout(location = 0) out vec4 o; uniform sampler2D uL; uniform int uK; uniform vec2 uTam; uniform vec2 uDe;
void main() { ivec2 b = ivec2(gl_FragCoord.xy - uDe) * uK, T = ivec2(uTam) - 1; float k = float(uK); vec4 s = vec4(0.), l = vec4(0.); float ws = 0., wl = 0.; int m = max(1, (uK + 1) / 2); for (int y = -m; y < uK + m; y++) for (int x = -m; x < uK + m; x++) { ivec2 q = b + ivec2(x, y); vec4 c = q.x < 0 || q.y < 0 || q.x > T.x || q.y > T.y ? vec4(0.) : texelFetch(uL, q, 0); vec2 d = abs((vec2(x, y) + .5) / k - .5); float r = length(d), w = smoothstep(.86, .28, r), v = smoothstep(1.05, .2, r); s += c * w; ws += w; l += c * v; wl += v; } s /= ws; l /= wl; vec4 c = s + (s - l) * .85; c.a = clamp(s.a, 0., 1.); c.rgb = clamp(c.rgb, 0., c.a); o = c; }`;
const SOL = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; layout(location = 0) out vec4 o; uniform sampler2D uL; uniform vec2 uDe; uniform vec2 uTam; void main() { ivec2 b = ivec2(gl_FragCoord.xy - uDe), T = ivec2(uTam) - 1; vec4 s = vec4(0.); float ws = 0.; for (int y = -2; y < 3; y++) for (int x = -2; x < 3; x++) { float w = exp(-float(x * x + y * y) * .28); s += texelFetch(uL, clamp(b + ivec2(x, y), ivec2(0), T), 0) * w; ws += w; } o = s / ws; }`;
export const TRI = new T.BufferGeometry(); TRI.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const pase = (f: string, u: Record<string, { value: any }>, mas: Partial<T.ShaderMaterialParameters> = {}) => { const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V2, fragmentShader: f, depthTest: false, depthWrite: false, uniforms: u, ...mas }), e = new T.Scene(), o = new T.Mesh(TRI, m); o.frustumCulled = false; e.add(o); e.matrixWorldAutoUpdate = false; return { m, e, u }; };
const vogel = (n: number) => Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + 0.5) / n), a = i * 2.399; return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r); }), v4 = (a: number[]) => new T.Vector4(a[0], a[1], a[2], a[3]);
/** Los de la segunda pasada. */
export const pases2 = () => { const c = { uD: { value: null as any }, uS: { value: null as any }, uSM: { value: new T.Matrix4() }, uInv: { value: new T.Matrix4() }, uOjo: { value: new T.Vector3() }, uLk: { value: new T.Vector3(-0.66, 0.50, 0.56).normalize() }, uUV: { value: new T.Vector2(1, 1) }, uQ: { value: new T.Vector4() }, uR: { value: 1 }, uTam: { value: new T.Vector2() }, uCam: { value: new T.Vector4() }, uZ: { value: new T.Vector2() } }; return {
  luz: pase(LUZ2, { ...c, uG0: { value: null }, uG1: { value: null }, uG2: { value: null }, uCk: { value: new T.Vector3(3.75, 2.66, 1.68) }, uLr: { value: new T.Vector3(0.90, 0.08, -0.16).normalize() }, uCr: { value: new T.Vector3(1.00, 1.40, 2.05) }, uCf: { value: new T.Vector3(0.115, 0.104, 0.112) }, uExp: { value: 1.12 }, uLat: { value: 1 }, uVela: { value: new T.Vector3() }, uLeg: { value: new T.Vector4() }, uArde: { value: 0 }, uFin: { value: 2 }, uCose: { value: 0 }, uAl: { value: new T.Matrix4() }, uVo: { value: vogel(10) }, uRu: { value: Array.from({ length: 8 }, (_, i) => new T.Vector2(Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4))) },
    uFilo: { value: DESGASTE.map((q) => v4(q.filo)) }, uHondo: { value: DESGASTE.map((q) => v4(q.hondo)) }, uMas: { value: DESGASTE.map((q) => new T.Vector4(q.claro, q.liso, 0, q.sesgo)) } }),
  mesa: pase(MESA2, { ...c, uCaja: { value: new T.Vector4() }, uFondo: { value: 0 }, uVi: { value: new T.Vector4() } }), junta: pase(JUNTA, { uL: { value: null }, uK: { value: 2 }, uTam: c.uTam, uDe: { value: new T.Vector2() } }), sol: pase(SOL, { uL: { value: null }, uDe: { value: new T.Vector2() }, uTam: { value: new T.Vector2() } }), c }; };
export const pases = () => { const c = { uD: { value: null as any }, uS: { value: null as any }, uSM: { value: new T.Matrix4() }, uInv: { value: new T.Matrix4() }, uOjo: { value: new T.Vector3() }, uLk: { value: new T.Vector3(-0.50, 0.50, 0.71).normalize() }, uUV: { value: new T.Vector2(1, 1) }, uQ: { value: new T.Vector4() }, uR: { value: 1 }, uTam: { value: new T.Vector2() } }; return {
  luz: pase(LUZ, { ...c, uG0: { value: null }, uG1: { value: null }, uG2: { value: null }, uCk: { value: new T.Vector3(2.95, 2.14, 1.40) }, uLr: { value: new T.Vector3(0.86, 0.10, -0.22).normalize() }, uCr: { value: new T.Vector3(1.00, 1.48, 2.35) }, uCf: { value: new T.Vector3(0.30, 0.27, 0.28) }, uExp: { value: 1.08 }, uLat: { value: 1 } }),
  mesa: pase(MESA, { ...c, uCaja: { value: new T.Vector4() }, uFondo: { value: 0 }, uVi: { value: new T.Vector4() } }), junta: pase(JUNTA, { uL: { value: null }, uK: { value: 2 }, uTam: c.uTam, uDe: { value: new T.Vector2() } }), sol: pase(SOL, { uL: { value: null }, uDe: { value: new T.Vector2() }, uTam: { value: new T.Vector2() } }), c }; };
