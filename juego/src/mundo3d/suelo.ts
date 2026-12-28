// Cómo se pinta el suelo: ocho capas de pixel art (suelos.py) elegidas por punto según su peso y su propio relieve (la piedra asoma entre el barro, la hierba muerde el camino), charcos en lo hondo,
// y encima lo que le pasó al mundo: quemado, escarcha, sangre. Cada punto de la textura es un punto del dibujo, clavado al mundo: al caminar no hierve.
import * as T from 'three';
import { comunes, mojado, RUIDO_GLSL, TIPO } from './materia';
import { trozosDe, cintaRio, type Terreno } from './terreno';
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
  if (E.z > .02) { float s = smoothstep(.5 - E.z * .5, .62 - E.z * .5, bn * .7 + (1. - A.a) * .4); col = mix(col, vec3(.2, .012, .012) * (.6 + A.a * .8), s * .92); asp = mix(asp, .22, s); }
  float hielo = smoothstep(.25, .6, E.y + (bn - .5) * .3 * step(.02, E.y));
  if (agua > .5) { tipo = ${TIPO.agua}.; float hondo = clamp((nivel - A.a) * 3., 0., 1.); col = mix(col * .6, vec3(.028, .032, .03), hondo * .85); if (E.z > .1) col = mix(col, vec3(.16, .01, .01), E.z * .7); n = vec3(0., 1., 0.); asp = .06; ao = 1.; metal = hielo; pasa = 0.; if (hielo > 0.) { float gr = smoothstep(.06, .0, abs(rn(vec2(q) * .13) - .5)) * .5 + smoothstep(.05, .0, abs(rn(vec2(q) * .31 + 9.) - .5)) * .3; col = mix(col, vec3(.3, .46, .56) + gr * .5, hielo * .82); } }
  else { float L = uMojado; col *= 1. - .3 * L * asp; asp = mix(asp, asp * .55 + .14, L * (.4 + .6 * step(A.a, .5))); if (hielo > 0.) { float f = hielo * smoothstep(-.1, .75, n.y + (A.a - .5) * .9); col = mix(col, vec3(.55, .7, .8) * (.75 + A.a * .35), f * .8); asp = mix(asp, .3, f); } }
  g0 = vec4(col, asp); g1 = vec4(n * .5 + .5, ao); g2 = vec4(metal, pasa, brilla, tipo / 255.);
}`;
const VRIO = /* glsl */ `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; in vec4 flujo; out vec3 vW; out vec4 vF; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vF = flujo; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRIO = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec3 vW; in vec4 vF; uniform float uT; uniform sampler2D uEstado; uniform vec4 uMapa; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${RUIDO_GLSL}
void main() { vec4 E = texture(uEstado, (vW.xz + uMapa.zw) * uMapa.xy); float hielo = smoothstep(.3, .55, E.y); vec2 f = vec2(vF.w * .9 - uT * 1.5 * (1. - hielo), vF.z * 1.2); vec2 c = vec2(dot(vW.xz, vec2(-vF.y, vF.x)), 0.); float esp = smoothstep(.66, .8, rn(vec2(f.x * 1.3, c.x * 3.4)) * .6 + rn(vec2(f.x * 3.7, c.x * 7.) + 9.) * .4 + smoothstep(.62, 1., vF.z) * .16) * (1. - hielo);
  vec3 col = mix(vec3(.022, .034, .036), vec3(.36, .42, .43), esp); if (E.z > .05) col = mix(col, vec3(.2, .01, .01), E.z * .6); if (hielo > 0.) col = mix(col, vec3(.34, .5, .6) + step(.93, rn(vW.xz * 5.)) * .3, hielo * .85); vec3 n = normalize(vec3((rn(vec2(f.x * 1.7, c.x * 3.)) - .5) * .5, 1., (rn(vec2(f.x * 2.1 + 7., c.x * 2.6)) - .5) * .5) * vec3(1. - hielo * .8, 1., 1. - hielo * .8)); g0 = vec4(col, .08 + esp * .4); g1 = vec4(n * .5 + .5, 1.); g2 = vec4(hielo, .8 * (1. - hielo), 0., (esp > .5 ? ${TIPO.suelo}. : ${TIPO.agua}.) / 255.); }`;

export interface Suelo { grupo: T.Group; mallas: T.Mesh[]; m: T.RawShaderMaterial; s: T.RawShaderMaterial; rio: T.Mesh | null; suelta(): void }
const leer = async (u: string): Promise<Uint8Array> => { const b = await createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const c = new OffscreenCanvas(b.width, b.height), x = c.getContext('webgl2', { premultipliedAlpha: false }) as WebGL2RenderingContext | null; if (x) { const t = x.createTexture(), f = x.createFramebuffer(); x.bindTexture(x.TEXTURE_2D, t); x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); x.pixelStorei(x.UNPACK_COLORSPACE_CONVERSION_WEBGL, x.NONE); x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, x.RGBA, x.UNSIGNED_BYTE, b); x.bindFramebuffer(x.FRAMEBUFFER, f); x.framebufferTexture2D(x.FRAMEBUFFER, x.COLOR_ATTACHMENT0, x.TEXTURE_2D, t, 0); const o = new Uint8Array(b.width * b.height * 4); x.readPixels(0, 0, b.width, b.height, x.RGBA, x.UNSIGNED_BYTE, o); x.getExtension('WEBGL_lose_context')?.loseContext(); b.close(); return o; } const d = c.getContext('2d', { willReadFrequently: true })!; d.drawImage(b, 0, 0); return new Uint8Array(d.getImageData(0, 0, b.width, b.height).data.buffer); };
let capas: Promise<[T.DataArrayTexture, T.DataArrayTexture]> | null = null;
/** Las capas del suelo, en dos pilas de texturas (color y forma). `raiz`: la carpeta de `suelos.py`. */
export function cargarCapas(raiz: string): Promise<[T.DataArrayTexture, T.DataArrayTexture]> { return (capas ??= (async () => { const pila = async (l: string) => { const L = await Promise.all(CAPAS.map((c) => leer(`${raiz}/${c}_${l}.webp`))), n = 512, d = new Uint8Array(n * n * 4 * CAPAS.length); L.forEach((q, i) => d.set(q, i * n * n * 4)); const t = new T.DataArrayTexture(d, n, n, CAPAS.length); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.NearestFilter; t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = false; t.needsUpdate = true; return t; }; return [await pila('c'), await pila('n')] as [T.DataArrayTexture, T.DataArrayTexture]; })()); }
export function hacerSuelo(t: Terreno, tex: [T.DataArrayTexture, T.DataArrayTexture]): Suelo {
  comunes.uSC.value = tex[0]; comunes.uSN.value = tex[1]; const u = { ...comunes, uMojado: mojado, uSC: comunes.uSC, uSN: comunes.uSN }, m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: u }), s = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; void main() { gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }', fragmentShader: 'precision highp float; out vec4 o; void main() { o = vec4(1.); }', side: T.DoubleSide, colorWrite: false });
  const grupo = new T.Group(), mallas = trozosDe(t).map(({ g }) => { const q = new T.Mesh(g, m); q.matrixAutoUpdate = false; q.userData.lanza = true; grupo.add(q); return q; }); const gr = cintaRio(t); let rio: T.Mesh | null = null; if (gr) { rio = new T.Mesh(gr, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VRIO, fragmentShader: FRIO, uniforms: { ...comunes } })); rio.matrixAutoUpdate = false; grupo.add(rio); }
  return { grupo, mallas, m, s, rio, suelta() { for (const q of mallas) q.geometry.dispose(); gr?.dispose(); m.dispose(); s.dispose(); } };
}
