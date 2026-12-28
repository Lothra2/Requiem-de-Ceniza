// Cómo se pinta el suelo: ocho capas de pixel art (suelos.py) elegidas por punto según su peso y su propio relieve (la piedra asoma entre el barro, la hierba muerde el camino), charcos en lo hondo,
// y encima lo que le pasó al mundo: quemado, escarcha, sangre. Cada punto de la textura es un punto del dibujo, clavado al mundo: al caminar no hierve.
import * as T from 'three';
import { comunes, mojado, RUIDO_GLSL, TIPO } from './materia';
import { trozosDe, cintaRio, MARGEN, R2, type Terreno } from './terreno';
import { lamina } from './piezas';
export const CAPAS = ['pasto', 'turba', 'tierra', 'musgo', 'lajas', 'empedrado', 'grava', 'roca', 'corteza', 'paja', 'tablas', 'sillar', 'piedra', 'revoque', 'teja'];

const VERT = /* glsl */ `
precision highp float; precision highp int; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; in vec3 normal; in vec4 pesos, pesos2, extra; out vec3 vW, vN; out vec4 vA, vB, vE;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normal; vA = pesos; vB = pesos2; vE = extra; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; in vec3 vW, vN; in vec4 vA, vB, vE; uniform sampler2DArray uSC, uSN; uniform sampler2D uEstado; uniform vec4 uMapa; uniform float uT, uMojado;
layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${RUIDO_GLSL}
void main() {
  vec3 N = normalize(vN); vec2 iso = vec2((vW.x - vW.z) * 16., (vW.x + vW.z) * 8. - vW.y * 19.5959); ivec2 q = ivec2(floor(iso)); ivec2 k = ivec2(q.x & 511, q.y & 511);
  float w[8] = float[8](vA.x, vA.y, vA.z, vA.w, vB.x, vB.y, vB.z, vB.w); float mejor = -9., seg = -9.; int c = 0; float hm = 0.; float borde = rn(vec2(q) * .09) * .16 + rn(vec2(q) * .37) * .1;
  for (int i = 0; i < 8; i++) { if (w[i] < .015) continue; ivec2 kk = i == 7 ? k : k; float h = texelFetch(uSC, ivec3(kk, i), 0).a; float s = w[i] * 1.5 + h * .42 + (i == 0 || i == 3 ? borde : -borde) * .5; if (s > mejor) { seg = mejor; mejor = s; c = i; hm = h; } else if (s > seg) seg = s; }
  vec4 A = texelFetch(uSC, ivec3(k, c), 0), B = texelFetch(uSN, ivec3(k, c), 0); vec3 col = A.rgb; float asp = B.z, ao = B.w; float junto = clamp((mejor - seg) * 7., 0., 1.); ao *= .62 + .38 * junto; /* donde una capa muerde a otra queda una sombra fina */
  vec2 d = B.xy * 2. - 1.; float dy = sqrt(max(1. - dot(d, d), .05)); vec2 pe = d / dy; vec3 n;
  if (c == 7) { float hp = -(pe.x - pe.y) * .5, hq = -(pe.x + pe.y) * .5; vec3 R = vec3(.7071, 0., -.7071), U = normalize(vec3(-.25, 1., -.25)); n = normalize(N * 1.05 - R * hp * .8 + U * hq * .8); } else { vec2 s = N.xz / max(N.y, .15); n = normalize(vec3(s.x + pe.x, 1., s.y + pe.y)); }
  float tipo = ${TIPO.suelo}., metal = 0., brilla = 0., pasa = c == 0 ? .25 : 0.;
  /* lo que le pasó al mundo: x quemado, y escarcha, z sangre, w brasa viva */
  vec4 E = texture(uEstado, (vW.xz + uMapa.zw) * uMapa.xy); float bn = rn(vec2(q) * .21);
  float quema = smoothstep(.12, .6, E.x + (bn - .5) * .45 * step(.02, E.x));
  if (quema > 0.) { vec3 ceniza = mix(vec3(.05, .045, .043), vec3(.2, .19, .185), pow(rn(vec2(q) * vec2(.33, .5)), 3.) * .8 + A.a * .12); col = mix(col, ceniza, quema * (c > 3 ? .72 : .94)); asp = mix(asp, .95, quema); pasa *= 1. - quema; n = normalize(mix(n, N, quema * .35)); }
  if (E.w > .01) { float r = rn3(vec3(vec2(q) * .16, uT * .7)), g = smoothstep(1. - E.w * .75, 1., r * .7 + bn * .45); brilla = g * .9; col = mix(col, vec3(1., .3, .06), g); }
  /* el charco: el agua llena lo hondo de la capa */
  float nivel = vE.x * 1.25 - .22 - quema * .1, agua = step(A.a, nivel) * step(.3, N.y), orilla = smoothstep(nivel + .28, nivel, A.a) * step(.05, vE.x);
  col *= 1. - .38 * orilla; asp = mix(asp, asp * .5, orilla * .8);
  if (E.z > .02) { float s = smoothstep(.5 - E.z * .5, .62 - E.z * .5, bn * .7 + (1. - A.a) * .4); col = mix(col, vec3(.105, .007, .008) * (.6 + A.a * .9), s * .92); asp = mix(asp, .2, s); }
  float hielo = smoothstep(.25, .6, E.y + (bn - .5) * .3 * step(.02, E.y));
  if (agua > .5) { tipo = ${TIPO.agua}.; float hondo = clamp((nivel - A.a) * 3., 0., 1.); col = mix(col * .6, vec3(.028, .032, .03), hondo * .85); if (E.z > .1) col = mix(col, vec3(.16, .01, .01), E.z * .7); n = vec3(0., 1., 0.); asp = .06; ao = 1.; metal = hielo; pasa = 0.; if (hielo > 0.) { float gr = smoothstep(.06, .0, abs(rn(vec2(q) * .13) - .5)) * .5 + smoothstep(.05, .0, abs(rn(vec2(q) * .31 + 9.) - .5)) * .3; col = mix(col, vec3(.17, .29, .37) + gr * .34, hielo * .85); } }
  else { float L = uMojado; col *= 1. - .3 * L * asp; asp = mix(asp, asp * .55 + .14, L * (.4 + .6 * step(A.a, .5))); if (hielo > 0.) { float f = hielo * smoothstep(-.1, .75, n.y + (A.a - .5) * .9); col = mix(col, vec3(.26, .35, .42) * (.55 + A.a * .7), f * .86); asp = mix(asp, .34, f); } }
  g0 = vec4(col, asp); g1 = vec4(n * .5 + .5, ao); g2 = vec4(metal, pasa, brilla, tipo / 255.);
}`;
const VRIO = /* glsl */ `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; in vec4 flujo; out vec3 vW; out vec4 vF; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vF = flujo; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRIO = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec3 vW; in vec4 vF; uniform float uT; uniform sampler2D uEstado; uniform vec4 uMapa; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${RUIDO_GLSL}
void main() { vec4 E = texture(uEstado, (vW.xz + uMapa.zw) * uMapa.xy); float hielo = smoothstep(.3, .55, E.y); vec2 f = vec2(vF.w * .9 - uT * 1.5 * (1. - hielo), vF.z * 1.2); vec2 c = vec2(dot(vW.xz, vec2(-vF.y, vF.x)), 0.); float esp = smoothstep(.66, .8, rn(vec2(f.x * 1.3, c.x * 3.4)) * .6 + rn(vec2(f.x * 3.7, c.x * 7.) + 9.) * .4 + smoothstep(.62, 1., vF.z) * .16) * (1. - hielo);
  vec3 col = mix(vec3(.022, .034, .036), vec3(.36, .42, .43), esp); if (E.z > .05) col = mix(col, vec3(.2, .01, .01), E.z * .6); if (hielo > 0.) col = mix(col, vec3(.34, .5, .6) + step(.93, rn(vW.xz * 5.)) * .3, hielo * .85); vec3 n = normalize(vec3((rn(vec2(f.x * 1.7, c.x * 3.)) - .5) * .5, 1., (rn(vec2(f.x * 2.1 + 7., c.x * 2.6)) - .5) * .5) * vec3(1. - hielo * .8, 1., 1. - hielo * .8)); g0 = vec4(col, .08 + esp * .4); g1 = vec4(n * .5 + .5, 1.); g2 = vec4(hielo, .8 * (1. - hielo), 0., (esp > .5 ? ${TIPO.suelo}. : ${TIPO.agua}.) / 255.); }`;

export interface Suelo { grupo: T.Group; mallas: T.Mesh[]; m: T.RawShaderMaterial; s: T.RawShaderMaterial; rio: T.Mesh | null; /** hunde el terreno de verdad (un cráter con su labio) */ cava(t: Terreno, x: number, z: number, r: number, h: number): void; suelta(): void }
let capas: Promise<[T.Texture, T.Texture]> | null = null; /** la tarjeta se reinició: hay que volver a subirlas */ export const olvidaCapas = () => { capas = null; };
/** Las capas del suelo, en dos pilas de texturas (color con su alto, y forma). Cada archivo trae sus tres láminas sin transparencia (empacar_suelos.py) y la tarjeta las reparte: nada pasa por el procesador. */
export function cargarCapas(raiz: string, r: T.WebGLRenderer): Promise<[T.Texture, T.Texture]> {
  return (capas ??= (async () => {
    const L = await Promise.all(CAPAS.map((c) => lamina(`${raiz}/${c}.webp`))), n = 512, pila = () => new T.WebGLArrayRenderTarget(n, n, CAPAS.length, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, generateMipmaps: false, depthBuffer: false, type: T.UnsignedByteType, format: T.RGBAFormat }), A = pila(), B = pila();
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const mat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { uL: { value: null }, uB: { value: 0 } }, vertexShader: 'in vec3 position; void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; precision highp int; uniform sampler2D uL; uniform int uB; layout(location = 0) out vec4 o; void main() { ivec2 p = ivec2(gl_FragCoord.xy); vec3 a = texelFetch(uL, p, 0).rgb, b = texelFetch(uL, p + ivec2(${n}, 0), 0).rgb, c = texelFetch(uL, p + ivec2(${2 * n}, 0), 0).rgb; o = uB == 0 ? vec4(a, b.r) : vec4(b.g, b.b, c.r, c.g); }` }), q = new T.Mesh(g, mat), e = new T.Scene(), cam = new T.Camera(); q.frustumCulled = false; e.add(q); const auto = r.autoClear; r.autoClear = false;
    for (let i = 0; i < L.length; i++) { mat.uniforms.uL.value = L[i]; mat.uniforms.uB.value = 0; r.setRenderTarget(A, i); r.render(e, cam); mat.uniforms.uB.value = 1; r.setRenderTarget(B, i); r.render(e, cam); L[i].dispose(); (L[i].image as any)?.close?.(); } r.setRenderTarget(null); r.autoClear = auto; g.dispose(); mat.dispose(); return [A.texture, B.texture] as [T.Texture, T.Texture];
  })());
}
export function hacerSuelo(t: Terreno, tex: [T.Texture, T.Texture]): Suelo {
  comunes.uSC.value = tex[0]; comunes.uSN.value = tex[1]; const u = { ...comunes, uMojado: mojado, uSC: comunes.uSC, uSN: comunes.uSN }, m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: u }), s = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; void main() { gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }', fragmentShader: 'precision highp float; out vec4 o; void main() { o = vec4(1.); }', side: T.DoubleSide, colorWrite: false });
  const grupo = new T.Group(), mallas = trozosDe(t).map(({ g }) => { const q = new T.Mesh(g, m); q.matrixAutoUpdate = false; q.userData.lanza = true; grupo.add(q); return q; }); const gr = cintaRio(t); let rio: T.Mesh | null = null; if (gr) { rio = new T.Mesh(gr, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VRIO, fragmentShader: FRIO, uniforms: { ...comunes } })); rio.matrixAutoUpdate = false; grupo.add(rio); }
  const cava = (t: Terreno, x: number, z: number, r: number, h: number) => {
    const R = r * 1.75, g0 = Math.max(1, Math.floor((x - R + MARGEN) * R2)), g1 = Math.min(t.GW - 2, Math.ceil((x + R + MARGEN) * R2)), k0 = Math.max(1, Math.floor((z - R + MARGEN) * R2)), k1 = Math.min(t.GH - 2, Math.ceil((z + R + MARGEN) * R2));
    for (let j = k0; j <= k1; j++) for (let i = g0; i <= g1; i++) { const X = i / R2 - MARGEN, Z = j / R2 - MARGEN, a = Math.atan2(Z - z, X - x), q = Math.hypot(X - x, Z - z) / (r * (1 + 0.12 * Math.sin(a * 3 + x) + 0.08 * Math.sin(a * 5 + z))); let d = q < 1 ? -h * (1 - q * q) ** 1.1 : 0; d += h * 0.34 * Math.exp(-(((q - 1.12) / 0.2) ** 2)); if (d) t.alto[j * t.GW + i] += d; }
    for (const q of mallas) { const P = q.geometry.getAttribute('position') as T.BufferAttribute, N = q.geometry.getAttribute('normal') as T.BufferAttribute, b = q.geometry.boundingBox!; if (b.min.x > x + R + 1 || b.max.x < x - R - 1 || b.min.z > z + R + 1 || b.max.z < z - R - 1) continue; const p = P.array as Float32Array, n = N.array as Int8Array; for (let v = 0; v < P.count; v++) { const X = p[v * 3], Z = p[v * 3 + 2]; if (Math.abs(X - x) > R + 1 || Math.abs(Z - z) > R + 1) continue; const i = Math.round((X + MARGEN) * R2), j = Math.round((Z + MARGEN) * R2), o = j * t.GW + i; p[v * 3 + 1] = t.alto[o]; const l = t.alto[j * t.GW + Math.max(0, i - 1)], d = t.alto[j * t.GW + Math.min(t.GW - 1, i + 1)], a = t.alto[Math.max(0, j - 1) * t.GW + i], c = t.alto[Math.min(t.GH - 1, j + 1) * t.GW + i], nx = -(d - l) * (R2 / 2), nz = -(c - a) * (R2 / 2), le = Math.hypot(nx, 1, nz); n[v * 4] = (nx / le) * 127; n[v * 4 + 1] = 127 / le; n[v * 4 + 2] = (nz / le) * 127; } P.needsUpdate = true; N.needsUpdate = true; }
  };
  return { grupo, mallas, m, s, rio, cava, suelta() { for (const q of mallas) q.geometry.dispose(); gr?.dispose(); m.dispose(); s.dispose(); } };
}
