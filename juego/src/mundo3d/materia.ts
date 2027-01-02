// La materia del mundo en 3D: todo (piezas, terreno, hierba, cuerpos) escribe lo mismo en tres láminas (color, normal, respuesta) y la luz se calcula después, por punto del dibujo (luz.ts).
//   lámina 0: color sin luz (sRGB) y aspereza · lámina 1: normal del mundo y oclusión · lámina 2: metal, cuánto deja pasar la luz, cuánto brilla solo y qué es (TIPO)
import * as T from 'three';
import { CRECE_FM, CRECE_VD, CRECE_VM, abreCopas } from './crece_glsl';
import { ARMA_FD, ARMA_FM, ARMA_VD, ARMA_VM } from './armas3d_glsl';
import { PELO_FD, PELO_FM, PELO_MOJA, PELO_VD, PELO_VM, uFuria, uHierro, uSangreM } from './pelaje_glsl';
import { PUNTO_FD, PUNTO_FM, PUNTO_VD, PUNTO_VM } from './punto_glsl';
import { CAZA_FD, CAZA_VD, CAZA_VM, HERIDA_FM, PLUMA_FM } from './caza_glsl';
import { SANGRE_CUERPO_FD, SANGRE_CUERPO_FM, SANGRE_CUERPO_VD, SANGRE_CUERPO_VIEJA, SANGRE_CUERPO_VM, SANGRE_VIEJA } from './sangre_glsl';
import { SEDA_FM } from './seda_glsl';
import { FANGO_FM } from './fango_glsl'; import { BARRO_VIVO_FD, BARRO_VIVO_FM, barroV } from './barro_vivo_glsl';
import { COTA_FD, COTA_FM } from './cota_glsl';
import { NEVADA_FD, NEVADA_PIEZA } from './nieve_glsl';
import { RECUERDO, RECUERDO_FD, RECUERDO_FM, RECUERDO_GLSL, RECUERDO_VD, RECUERDO_VM } from './recuerdo_glsl';

export const TIPO = { pieza: 0, suelo: 40, hierba: 80, agua: 120, cuerpo: 160, heroe: 200 } as const;

/** Cómo es la tierra que se está armando: con nieve, sus programas llevan lo de nieve_glsl.ts (las demás no se enteran). Lo pone escena3d.ts antes de hacer nada. */ export const clima = { nieva: false, /** la montaña también se abre para dejar ver al que juega (tapadas.ts) */ ventana: false };
const NADA = (() => { const t = new T.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; })();
/** Lo que comparten todos los programas: el reloj, el viento, el estado del mundo (quemado, hielo, sangre, agua) y el tamaño del mapa. */
export const comunes = {
  uT: { value: 0 }, /** el pulso de la Madre en el barro de su casa (barro_vivo_glsl.ts) */ uBarroV: barroV, /** cuánto es de día (0 a 1, lo pone luz.ts): a pleno sol el acero oscurece el canto (cota_glsl.ts) */ uClaro: { value: 0 }, uViento: { value: new T.Vector4(0.7, 0.3, 0.5, 0) }, uEstado: { value: null as T.Texture | null }, uMapa: { value: new T.Vector4(1, 1, 0, 0) }, uAlto: { value: null as T.Texture | null }, uAtlas: { value: null as T.Texture | null }, uAtlasT: { value: new T.Vector2(1, 1) },
  /** lo alto que se corta delante del que juega: desde qué altura, qué tan cerca de uno (x + z) y si se corta */ uCorta: { value: new T.Vector3(1e6, 0, 0) }, uRuido: { value: null as T.Texture | null }, uSC: { value: null as T.Texture | null }, uSN: { value: null as T.Texture | null }, /** la ventana: el héroe (punto del mundo dibujado x, y; hondura) y qué tan abierta */ uVentana: { value: new T.Vector4(0, 0, 0, 0) }, /** medio ancho y medio alto de la ventana, en puntos del dibujo */ uVentanaR: { value: new T.Vector2(46, 60) }, /** cuánto musgo cría la roca (nada bajo tierra) */ uMusgo: { value: 1 }, /** la cámara de cine: su lugar, y 1 si está a ras del piso */ uOjo: { value: new T.Vector4(0, 0, 0, 0) }, uPisa: { value: Array.from({ length: 12 }, () => new T.Vector4(0, -99, 0, 0)) },
  /** el desierto (desierto3d.ts): qué huecos son arena (bits), cuánto corre, cuánto destella y si hay huellas; hacia dónde sopla; y la lámina de las huellas */ uArena: { value: new T.Vector4(0, 0, 0, 0) }, uRumbo: { value: new T.Vector2(1, 0) }, uHuella: { value: null as T.Texture | null }, /** la sangre del piso (sangre_piso3d.ts) */ uSangreP: { value: NADA as T.Texture }, /** ¿hay algo pintado en ella cerca del que juega? Si no, el piso ni la lee */ uHaySangre: { value: 0 },
  /** el agua de la tierra (agua3d.ts): a cuánto está, hasta dónde mojó, hasta dónde llega el verdín viejo y si va subiendo; y en qué rectángulo */ uAguaN: { value: new T.Vector4(-99, -99, -99, 0) }, uAguaR: { value: new T.Vector4(0, 0, 0, 0) }, /** las rayas de cal que deja el agua en la roca (inundadas_luz.ts): a qué tres alturas, y cuánto se ven */ uRayas: { value: new T.Vector4(0, 0, 0, 0) },
  /** la nieve y el hielo del acto 4 (nieve_glsl.ts) */ uNieve: { value: new T.Vector4(0, 0, 0, 0) }, uNieveB: { value: new T.Vector4(0, 0, 0, 1) }, uNevada: { value: new T.Vector4(0, 0.5, 0, 0) }, /** la pizarra de los Picos (picos_glsl.ts) */ uPizarra: { value: new T.Vector4(0, 0, 0, 0) },
  /** el recuerdo (recuerdo_glsl.ts): de dónde sale la tinta y hasta dónde llegó, lo que lavó el agua, y la ola */ ...RECUERDO,
  /** el aura del templario (poderes_templario3d_b.ts): dónde (x, z), hasta dónde, y cuánto calma el aire; y hacia dónde lo empuja */ uAura: { value: new T.Vector4(0, 0, 0, 0) }, uAuraV: { value: new T.Vector4(0, 0, 0, 0) }, /** la campanada que pasa (poderes_templario3d_c.ts): desde dónde (x, z), por dónde va y con qué fuerza */ uOlaV: { value: new T.Vector4(0, 0, 0, 0) }, /** la voz del berserker (poderes_berserker3d_b.ts): hacia dónde va esa ola y cuánto se cierra su abanico; y dónde levanta la lluvia, hasta dónde y cuánto */ uOlaD: { value: new T.Vector4(0, 0, 0, 0) }, uAlza: { value: new T.Vector4(0, 0, 1, 0) }, /** el tifón del monje (tifon3d.ts): dónde (x, z), con qué fuerza gira y hasta dónde */ uTifon: { value: new T.Vector4(0, 0, 0, 0) }, /** su vigilia le limpia la ropa: desde dónde y hasta dónde va (0, nada) */ uLimpia: { value: new T.Vector4(0, 0, 0, 0) },
};

export const RUIDO_GLSL = /* glsl */ `
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float h13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float rn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), f.x), f.y); }
float rn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h13(i), h13(i + vec3(1, 0, 0)), f.x), mix(h13(i + vec3(0, 1, 0)), h13(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h13(i + vec3(0, 0, 1)), h13(i + vec3(1, 0, 1)), f.x), mix(h13(i + vec3(0, 1, 1)), h13(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fb(vec2 p) { return rn(p) * .55 + rn(p * 2.13 + 7.1) * .29 + rn(p * 4.31 + 3.7) * .16; }
float fb3(vec3 p) { return rn3(p) * .6 + rn3(p * 2.1 + 5.3) * .28 + rn3(p * 4.3 + 1.7) * .12; }
`;
/** El viento en un lugar: una ráfaga que cruza el campo (uViento: rumbo x, rumbo z, fuerza, racha). */
export const VIENTO_GLSL = /* glsl */ `
uniform vec4 uViento, uAura, uAuraV, uOlaV, uOlaD, uTifon;
vec2 olaV(vec2 p) { if (uOlaV.w == 0.) return vec2(0.); vec2 g = p - uOlaV.xy; float r = length(g), x = (r - uOlaV.z) * (uOlaD.w > 0. ? uOlaD.w : .85); return g / (r + .05) * uOlaV.w * (uOlaD.z > 0. ? mix(1., smoothstep(-.25, .75, dot(g, uOlaD.xy) / (r + .05)), uOlaD.z) : uOlaD.z < 0. ? .28 + 1.3 * rn(g / (r + .05) * 1.7 + uOlaV.xy * .31) : 1.) * (exp(-x * x) - .55 * exp(-(x + 1.9) * (x + 1.9))); }
vec2 vientoEn(vec2 p, float t) { vec2 d = normalize(uViento.xy); float o = rn(p * .055 - d * t * .9) , r = rn(p * .21 - d * t * 2.3 + 11.), au = uAura.z > 0. ? 1. - smoothstep(uAura.z - 1.1, uAura.z + .2, length(p - uAura.xy)) : 0.; vec2 v = olaV(p) + uAuraV.xy * au * (.75 + .5 * r) + (1. - au * uAura.w) * (d * (uViento.z * (.35 + 1.3 * o * o) + uViento.w * r) + vec2(-d.y, d.x) * (r - .5) * .35 * (uViento.z + uViento.w)); if (uTifon.w > 0.) { /* (adentro del ojo, nada; en la pared, todo gira) */ vec2 g = p - uTifon.xy; float l = length(g), k = 1. - smoothstep(uTifon.w * .70, uTifon.w * 1.12, l); v = v * (1. - k) + (vec2(-g.y, g.x) - g * .22) / (l + .05) * uTifon.z * k * smoothstep(1.5, 3.1, l) * (.72 + .56 * r); } return v; }
`;

/** Lo que moja el agua de la tierra: x, mojado (se seca de arriba abajo); y, el verdín que cría lo que pasa meses abajo; z, la raya clara que deja arriba. */
export const MOJA_GLSL = /* glsl */ `
uniform vec4 uAguaN, uAguaR, uRayas;
/** Las rayas de cal: una gorda donde el agua se queda, dos finas de los años secos, y lo que escurre. Lo plano no las lleva. */
float rayasDe(vec3 p, float ny) { if (uRayas.w <= 0. || ny > .9) return 0.; float q = p.x * .9 - p.z * 1.1, r = rn(vec2(q * .5, 3.)) * .26 + rn(vec2(q * 2.3, p.y * .7)) * .2 - .23, k = 0.; for (int i = 0; i < 3; i++) { float h = i == 0 ? uRayas.x : i == 1 ? uRayas.y : uRayas.z, d = p.y - h - r * .55; if (abs(d) > 1.7) continue; float e = rn(vec2(q * 4.7, float(i) * 9. + 2.)), po = .55 + .45 * rn(vec2(q * 7.1, p.y * 5.)); k = max(k, smoothstep(.2, .08, abs(d)) * po); k = max(k, .5 * smoothstep(.07, .015, abs(d + .42)) * po); k = max(k, .32 * smoothstep(.055, .01, abs(d + .72)) * po); k = max(k, .62 * step(.55, e) * smoothstep(-.15 - (e - .5) * 2.9, 0., d) * step(d, 0.) * po); } return k * uRayas.w * smoothstep(.9, .62, ny); }
vec3 mojaDe(vec3 p) { if (uAguaR.z <= uAguaR.x || p.x < uAguaR.x || p.z < uAguaR.y || p.x > uAguaR.z || p.z > uAguaR.w) return vec3(0.); float al = max(uAguaN.y, uAguaN.z); if (p.y > al + .5) return vec3(0.); float r = rn(vec2(p.x * 1.9 + p.z * 1.3, p.y * 1.1 + p.z * .5)), t = uAguaN.y + .08 + r * .2, v = uAguaN.z + (r - .4) * .34; return vec3(smoothstep(t + .03, t - .07, p.y), uAguaN.z < -90. ? 0. : smoothstep(v + .02, v - .5, p.y), uAguaN.z < -90. ? 0. : 1. - smoothstep(.02, .07, abs(p.y - v - .05))); }
${RECUERDO_GLSL}`;

const VERT = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uT;
in vec3 position; in vec3 normal; out vec3 vN, vW; out vec4 vC, vM;
#ifdef CON_COLOR
in vec4 color; in vec4 mat;
#endif
#ifdef CON_UV
in vec2 uv; out vec2 vUv;
#endif
#ifdef PIEZA
#ifdef COPIAS
in vec4 copia, copia2; /* un molde repetido (arboleda3d.ts): dónde va y cuánto gira; su talla, su nº de objeto y para dónde se inclina */
#endif
in vec4 dato; /* x: cuánto se mece, y: nº de objeto, z: libre */ uniform sampler2D uObjetos; flat out vec4 vObj; flat out float vClase; out float vNegro; /* w: cuánto se perdió en lo negro */
#endif
#ifdef PIEL
in vec4 skinIndex, skinWeight; uniform mat4 bindMatrix, bindMatrixInverse; uniform highp sampler2D boneTexture;
mat4 hueso(float i) { int s = textureSize(boneTexture, 0).x, j = int(i) * 4, x = j % s, y = j / s; return mat4(texelFetch(boneTexture, ivec2(x, y), 0), texelFetch(boneTexture, ivec2(x + 1, y), 0), texelFetch(boneTexture, ivec2(x + 2, y), 0), texelFetch(boneTexture, ivec2(x + 3, y), 0)); }
#endif
#ifdef PARTES
in vec4 parte; uniform uint uGrupos, uGrupos2, uCortes; flat out float vParte, vPrende;
#ifdef ROPA
flat out int vZona;
#endif
#ifdef TRAMA
out vec3 vRe, vRn; /* el lugar y la normal de cada punto en su reposo: la trama sale de ahí y va pegada a la tela */
#endif
#endif
${RUIDO_GLSL}
${VIENTO_GLSL}
${RECUERDO_VD}${CRECE_VD}${ARMA_VD}${PELO_VD}${PUNTO_VD}${CAZA_VD}${SANGRE_CUERPO_VD}#ifdef SOMBRA
out float vLejos;
#endif
void main() {
  vec3 p = position, n = normal; vC = vec4(1.); vM = vec4(.8, 0., 0., 0.);
#ifdef TRAMA
  vRe = position; vRn = normal;
#endif
#ifdef CON_COLOR
  vC = color; vM = mat;
#endif
#ifdef CON_UV
  vUv = uv;
#endif
  bool fuera = false;
${PELO_VM}${PUNTO_VM}${CAZA_VM}${SANGRE_CUERPO_VM}#ifdef COPIAS
  { float c = cos(copia.w), e = sin(copia.w); p.xz += copia2.zw * p.y; p = vec3(p.x * c + p.z * e, p.y, p.z * c - p.x * e) * copia2.x + copia.xyz; n = vec3(n.x * c + n.z * e, n.y, n.z * c - n.x * e); }
#endif
#ifdef PARTES
  { int q = int(parte.x + .5), g = int(parte.y + .5); vParte = parte.x; vPrende = step(191., parte.w); if (g > 0 && ((g < 32 ? uGrupos : uGrupos2) & (1u << uint(g & 31))) == 0u) fuera = true; if (q >= 100) { if ((uCortes & (1u << uint(q - 100))) == 0u) fuera = true; } else if ((uCortes & (1u << uint(q))) != 0u) fuera = true; }
#ifdef ROPA
  vZona = vPrende > .5 ? 0 : int(parte.w + .5);
#endif
#endif
#ifdef PIEL
  mat4 m = hueso(skinIndex.x) * skinWeight.x + hueso(skinIndex.y) * skinWeight.y + hueso(skinIndex.z) * skinWeight.z + hueso(skinIndex.w) * skinWeight.w; m = bindMatrixInverse * m * bindMatrix; p = (m * vec4(p, 1.)).xyz; n = mat3(m) * n;
#endif
#ifdef PIEZA
  float cual = dato.y;
#ifdef COPIAS
  cual = copia2.y;
#endif
  vClase = dato.z; vNegro = dato.w / 255.; vObj = texelFetch(uObjetos, ivec2(int(cual) % 256, int(cual) / 256), 0); if (vObj.w > .5) fuera = true; /* (se rompió: ya no está) */
#endif
  vec4 w = modelMatrix * vec4(p, 1.); vN = normalize(mat3(modelMatrix) * n);
#ifdef PIEZA
#ifdef CRECE
  if (dato.y < 256.)
#endif
  if (dato.x > 0.) { vec2 v = vientoEn(w.xz, uT); float k = dato.x / 255.; w.xz += v * k * k * 1.6 * (1. - vObj.x * .7); w.y -= dot(v, v) * k * k * .25; }
#endif
${CRECE_VM}${RECUERDO_VM}  vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
#ifdef TELA_CERCA
  /* lo que cuelga se dibuja un pelo más cerca de uno (solo su profundidad, ni un punto se corre): el muslo que empuja una falda o un tabardo al correr no los atraviesa, y la capa queda por fuera de lo que lleva en la espalda. El forro, las mangas, lo suyo y lo que mira para otro lado, no */
  { int g = int(parte.y + .5); float al = 0.; if (g == 15) al = vZona == 31 ? 0. : .07 * (1. - smoothstep(1.30, 1.47, position.y)); else if (g > 4 && g < 12) al = (g == 11 ? .115 : g == 10 ? .02 : .08) * smoothstep(0., .1, (255. - parte.z) / 200.); else if ((g > 28 && g < 32) || g == 46 || g == 48 || g == 61) al = g > 31 && (uGrupos & 32768u) != 0u ? .05 : .12; /* (el libro y el talismán, debajo de la capa si la lleva: con 12 cm salían dibujados encima de ella) */ if (g != 15) al *= 1. - smoothstep(.895, .985, position.y); if (g == 1 && (uGrupos & 32768u) != 0u) al = .10 * smoothstep(0., .1, (255. - parte.z) / 200.); /* (la cola del pelo cae por fuera de la capa) */
    if (al > 0.) { vec3 ha = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); vec4 q = projectionMatrix * viewMatrix * vec4(vW + ha * al * smoothstep(0., .35, dot(vN, ha)), 1.); gl_Position.z = q.z / q.w * gl_Position.w; } }
#endif
${ARMA_VM}  if (fuera) gl_Position = vec4(2., 2., 2., 1.);
}`;

const FRAG = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D;
in vec3 vN, vW; in vec4 vC, vM; uniform float uTipo, uT, uMojado; uniform sampler2D uEstado; uniform vec4 uMapa;
#ifdef CON_UV
in vec2 vUv; uniform sampler2D uAtlas; uniform vec2 uAtlasT;
#endif
#ifdef PIEZA
flat in vec4 vObj; flat in float vClase; in float vNegro; precision highp sampler2DArray; uniform sampler2DArray uSC, uSN; uniform vec4 uVentana; uniform vec2 uVentanaR; uniform float uMusgo; uniform vec3 uCorta;
#endif
#ifdef CRECE
in float vTecho;
#endif
#ifdef PARTES
flat in float vParte, vPrende; uniform float uPrende; uniform vec4 uPrendeC; /* el cristal de la vara: apagado hasta que lo enciende (y de qué color, si no es el suyo: las vendas del monje) */
#endif
#ifdef CUERPO
uniform vec4 uBano; /* color que baña (golpe, veneno) y cuánto */ uniform vec4 uEstados, uLimpia; /* quemado, hielo, mojado, sangre */ uniform vec2 uMojaY; /* hasta qué altura del mundo lo mojó el agua, y cuánto le queda (agua3d.ts) */ uniform float uDeshace, uEspectro; uniform vec3 uQuemaC; /* (de qué color se quema el borde de lo que se deshace) */ /* cuánto se ve a través (las aparecidas) */ uniform vec3 uTinte;
#endif
#ifdef ROPA
flat in int vZona; uniform vec4 uTela[32]; /* de qué color está teñida cada zona de la ropa (rgb) y si se tiñe (a) */
#endif
#ifdef TRAMA
in vec3 vRe, vRn; uniform vec2 uTrama; /* lo que mide un hilo (m) y cuánto se nota */
/* Un pedazo de sarga, hilo por hilo: dos por arriba y dos por abajo, corrida uno en cada pasada (por eso se lee en diagonal). Da cuánto sube por cada lado (xy), lo alto que está (z) y el tono de ese hilo (w). Los hilos del telar van con y (de arriba abajo). */
vec4 sarga(vec2 p) {
  vec2 c = floor(p), f = p - c - .5; float d = mod(c.x + c.y, 4.); bool urde = d < 2.; vec2 q = urde ? f : f.yx; float largo = urde ? (d < 1. ? q.y - .5 : q.y + .5) : (d < 3. ? q.y - .5 : q.y + .5), a = cos(3.14159 * q.x), b = .62 + .38 * cos(1.5708 * largo), h = a * b; vec2 g = vec2(-3.14159 * sin(3.14159 * q.x) * b, -a * .597 * sin(1.5708 * largo));
  float hilo = urde ? c.x * 1.37 : c.y * 2.11 + 40.; return vec4(urde ? g : g.yx, h, fract(sin(hilo * 12.9898) * 43758.5453) - .5); }
#endif
layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${RUIDO_GLSL}${MOJA_GLSL}
${ARMA_FD}${PELO_FD}${PUNTO_FD}${CAZA_FD}${SANGRE_CUERPO_FD}${COTA_FD}${RECUERDO_FD}${BARRO_VIVO_FD}${NEVADA_FD}void main() {
  vec4 c = vC, m = vM; vec3 n = normalize(vN); float ao = c.a;
#ifdef PARTES
  m.w *= mix(1., uPrende, vPrende); c.rgb = mix(c.rgb, uPrendeC.rgb, vPrende * uPrendeC.a);
#endif
${ARMA_FM}#ifdef CON_UV
  if (vClase < .5) { vec2 a = vUv / uAtlasT * vec2(1., .5); c.rgb *= texture(uAtlas, a).rgb; ao *= texture(uAtlas, a + vec2(0., .5)).r; } /* (arriba el color, abajo la oclusión: sin transparencia, Safari no la toca) */
#endif
  if (!gl_FrontFacing) n = -n;
${PELO_FM}${PLUMA_FM}${CRECE_FM}#ifdef PIEZA
  { vec2 iso = vec2((vW.x - vW.z) * 16., (vW.x + vW.z) * 8. - vW.y * 19.5959);
    /* lo alto que tapa al héroe se abre: un óvalo tramado, solo en lo que está más cerca que él */
    if (uVentana.w > 0.) { vec2 e = (iso - uVentana.xy) / uVentanaR; float r = dot(e, e); if (r < 1. && dot(vW, vec3(.61237, .5, .61237)) > uVentana.z + 1.6) { ivec2 q = ivec2(floor(iso)) & 3; float B = float((q.x ^ q.y) & 1) * .5 + float(((q.x >> 1) ^ (q.y >> 1)) & 1) * .125 + float(q.y & 1) * .25 + float((q.y >> 1) & 1) * .0625 + .03; if (B < uVentana.w * smoothstep(1., .45, r)) discard; } }
    /* lo muy alto que queda delante se deshace en trama (la Selva, uCorta: a qué altura del mundo y desde qué suelo). En una tierra a oscuras (uCorta.z en 2) se va a jirones, como tragado por la niebla (fango_glsl.ts lo apaga antes) */ if (uCorta.z > .5 && vW.y > uCorta.x - 2.) { float de = smoothstep(-1., 2.5, vW.x + vW.z - uCorta.y); if (uCorta.z > 1.5) { if (rn3(vec3(vW.x * 1.1, vW.y * .55, vW.z * 1.1)) * .72 + rn3(vW * vec3(2.9, 1.5, 2.9) + 7.) * .28 < (smoothstep(uCorta.x - 2., uCorta.x + 2.6, vW.y) * 1.16 - .1) * de) discard; } else if (vW.y > uCorta.x) { ivec2 q = ivec2(gl_FragCoord.xy) & 3; if (float((q.x ^ q.y) & 1) * .5 + float(((q.x >> 1) ^ (q.y >> 1)) & 1) * .125 + float(q.y & 1) * .25 + float((q.y >> 1) & 1) * .0625 + .03 < smoothstep(uCorta.x, uCorta.x + 4., vW.y) * de) discard; } }
    int cl = int(vClase + .5); if (cl > 0 && cl < 9) /* (9: sin pintura, su color tal cual) */ { ivec2 k = cl == 2 ? ivec2(floor(iso)) & 511 : ivec2(floor(vUv)) & 511; int capa = cl == 2 ? 7 : cl + (cl > 2 ? 6 : 7); vec4 A = texelFetch(uSC, ivec3(k, capa), 0), Bn = texelFetch(uSN, ivec3(k, capa), 0); vec2 pe = Bn.xy * 2. - 1.; pe /= sqrt(max(1. - dot(pe, pe), .05)); float hp = -(pe.x - pe.y) * .5, hq = -(pe.x + pe.y) * .5; c.rgb = vC.rgb * A.rgb * 2.; ao *= Bn.w; m.x = Bn.z;
      if (cl == 2) { vec3 R = vec3(.7071, 0., -.7071), U = normalize(vec3(-.25, 1., -.25)); n = normalize(n * 1.2 - R * hp * .7 + U * hq * .7); float mu = smoothstep(.45, .8, n.y + (A.a - .5) * .5 + (rn3(vW * .7) - .5) * .7); vec4 M = texelFetch(uSC, ivec3(k, 3), 0); c.rgb = mix(c.rgb, M.rgb * vec3(.85, .95, .8), mu * .85 * uMusgo); }
      else { vec3 dx = dFdx(vW), dy = dFdy(vW); vec2 ux = dFdx(vUv), uy = dFdy(vUv); float de = ux.x * uy.y - ux.y * uy.x; if (abs(de) > 1e-6) { vec3 Tg = normalize((dx * uy.y - dy * ux.y) / de), Bg = normalize((dy * ux.x - dx * uy.x) / de); n = normalize(n - Tg * hp * .8 - Bg * hq * .8); } } } }
#endif
${SEDA_FM}${FANGO_FM}${BARRO_VIVO_FM}${RECUERDO_FM}  float mece = 0.;
#ifdef PIEZA
  if (vClase < 9.5) { /* nada sale de un pote de pintura: el azul y el rojo puros de las piezas de antes se apagan hasta parecer algo que estuvo años bajo la lluvia */
    if (c.g > c.r * 1.12 && c.g > c.b * 1.25) { float r = rn3(vW * vec3(7., 9., 7.)), q = rn3(vW * 2.3), k = smoothstep(1.12, 1.6, c.g / max(c.r, .002)); c.rgb = mix(c.rgb, mix(vec3(.05, .056, .026), vec3(.15, .16, .068), r * .75 + q * .35), .97 * k * (1. - m.w)); n = normalize(n + (vec3(r, rn3(vW * 6. + 9.), rn3(vW * 6. + 21.)) - .5) * .9 * k); } /* (el musgo es una alfombra dispareja, no un plato verde) */
    float mx = max(c.r, max(c.g, c.b)), sa = (mx - min(c.r, min(c.g, c.b))) / max(mx, .004), u = c.b >= mx ? clamp((sa - .26) * 2.3, 0., .9) : clamp((sa - .9) * 8., 0., .78); if (c.r >= mx) c.rgb = mix(c.rgb, vec3(.105, .012, .01), .88 * (1. - m.w) * smoothstep(.62, .86, sa) * smoothstep(.06, .2, c.r)); /* (la sangre vieja es casi negra) */ c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(.3, .59, .11))) * vec3(1.06, 1., .92), u * (1. - m.w)); }
  /* lo que le pasó a este objeto: x quemado, y escarcha, z sangre */
  { float q = vObj.x * (.75 + .5 * rn3(vW * 3.)), e = vObj.y, L = dot(c.rgb, vec3(.3, .59, .11)); /* (lo que se quema queda tostado, con su ceniza donde mira para arriba: no un bulto negro) */ c.rgb = mix(c.rgb, ${(globalThis as any).__quemadoNegro ? 'vec3(.055, .045, .042) + L * .1' : 'mix(c.rgb * .36 + vec3(.044, .036, .033), vec3(.27, .255, .24), smoothstep(.5, .78, rn3(vW * vec3(5.2, 2.6, 5.2) + 3.)) * (.25 + .6 * max(n.y, 0.)))'}, clamp(q, 0., 1.) * .93); m.w = max(m.w, smoothstep(.55, .95, vObj.x) * step(.72, rn3(vW * vec3(2.6, 1.6, 2.6) + vec3(0., -uT * .15, 0.))) * .5 * (1. - smoothstep(.96, 1., vObj.x)));
    float hi = e * smoothstep(-.1, .75, n.y + (rn3(vW * 4.) - .25) * .75); c.rgb = mix(c.rgb, vec3(.4, .53, .64) + L * .15, hi * .82); m.x = mix(m.x, .25, hi); }
#endif
#ifdef TRAMA
  /* lo tejido (áspero, sin metal y que deja pasar apenas la luz: lana, lino, vendas; ni el cuero mate, ni la seda, ni las pieles) se ve hilo por hilo de cerca; donde un hilo mide menos de un punto y medio del dibujo no hay nada que ver, y se apaga */
  { float te = smoothstep(.83, .885, m.x) * (1. - smoothstep(.02, .1, m.y)) * smoothstep(.022, .038, m.z) * (1. - smoothstep(.105, .135, m.z)) * (vZona == 29 ? 0. : 1.) * (1. - vPrende) * uTrama.y; vec3 rx = dFdx(vRe), ry = dFdy(vRe); te *= smoothstep(1.5, 3.1, uTrama.x / max(max(length(rx), length(ry)), 1e-6));
    if (te > .01) { vec3 a = pow(abs(vRn), vec3(9.)) + 1e-5; a /= a.x + a.y + a.z; vec3 q = vRe / uTrama.x + (vec3(rn3(vRe * 41.), rn3(vRe * 37. + 7.), rn3(vRe * 43. + 19.)) - .5) * 1.5; /* (hilado a mano: ningún hilo va derecho) */ vec4 X = a.x > .03 ? sarga(q.zy) : vec4(0.), Y = a.y > .03 ? sarga(q.xz) : vec4(0.), Z = a.z > .03 ? sarga(q.xy) : vec4(0.);
      vec3 g = vec3(0., X.y, X.x) * a.x + vec3(Y.x, 0., Y.y) * a.y + vec3(Z.xy, 0.) * a.z; float h = X.z * a.x + Y.z * a.y + Z.z * a.z, tono = X.w * a.x + Y.w * a.y + Z.w * a.z;
      vec3 wx = dFdx(vW), wy = dFdy(vW), r1 = cross(wy, n), r2 = cross(n, wx); float de = dot(wx, r1); n = normalize(abs(de) * n - sign(de) * (dot(g, rx) * r1 + dot(g, ry) * r2) * .21 * te * (length(wx) + length(wy)) / max(length(rx) + length(ry), 1e-6) * .5); /* (el relieve, del lado del mundo) */
      c.rgb *= 1. + te * ((h - .52) * .36 + tono * .24); ao *= 1. - .22 * te * (1. - h); } }
#endif
${COTA_FM}${PUNTO_FM}#ifdef ROPA
  if (vZona > 0 && vZona < 32) { vec4 q = uTela[vZona]; if (q.a > 0.) { float mx = max(c.r, max(c.g, c.b)), sa = (mx - min(c.r, min(c.g, c.b))) / max(mx, .02); vec3 t = c.rgb * q.rgb * 2.; t = mix(t, vec3(dot(t, vec3(.3, .59, .11))), .12 * smoothstep(.62, .85, dot(c.rgb, vec3(.333)))); c.rgb = mix(c.rgb, t, q.a * (1. - smoothstep(.34, .60, sa))); } } /* (lo pintado en gris toma el color de la prenda; el barro, la sangre y el cuero que vienen con color se quedan como están) */
#endif
#ifdef CUERPO
  c.rgb *= uTinte; { float r = rn3(vW * 6.); c.rgb = mix(c.rgb, vec3(.05, .042, .04), uEstados.x * smoothstep(.2, .7, r + uEstados.x * .5)); float hi = uEstados.y * smoothstep(-.1, .7, n.y + r * .7); c.rgb = mix(c.rgb, mix(vec3(.74, .79, .83) * (.74 + .5 * step(.5, rn3(vW * 31.))), vec3(.6, .78, .92), smoothstep(.62, .95, uEstados.y)), hi * .85); /* (con frío, escarcha blanca a granos; el celeste es del que quedó congelado) */ m.x = mix(m.x, .2, hi); c.rgb = mix(c.rgb, vec3(.24, .018, .016), uEstados.w * ${SANGRE_CUERPO_VIEJA} * (uLimpia.w > 0. && uTipo > 185. ? smoothstep(uLimpia.w - .3, uLimpia.w + .15, distance(vW, uLimpia.xyz) + (r - .5) * .5) : 1.)); }
${SANGRE_CUERPO_FM}  if (uLimpia.w > 0. && uTipo > 185.) { /* y el lino, blanco de verdad */ float q = 1. - smoothstep(uLimpia.w - .3, uLimpia.w + .1, distance(vW, uLimpia.xyz)), l = max(c.r, max(c.g, c.b)), li = smoothstep(.40, .62, l) * smoothstep(.48, .26, (l - min(c.r, min(c.g, c.b))) / max(l, .01)) * (1. - smoothstep(.15, .4, m.y)); float se = step(abs(m.x - .6667), .003) * step(abs(m.z - .02745), .0012) * step(m.y, .02), pa = smoothstep(.70, .82, m.x) * (1. - li) * (1. - smoothstep(.10, .25, m.y)); /* (se: la sangre vieja de su ropa lleva su marca, heroe_templario_acero.py; pa: lo que sea de paño, con cualquier prenda, queda como recién lavado) */ c.rgb = mix(c.rgb, vec3(.80, .78, .72), se * q); c.rgb = mix(c.rgb, min(c.rgb * 1.24 + .010, vec3(.90)), pa * q); c.rgb = mix(c.rgb, min(c.rgb * 1.16 + vec3(.035, .045, .060), vec3(.90)), li * (1. - se) * q); }
  c.rgb = mix(c.rgb, uBano.rgb, uBano.a); m.w = max(m.w, uBano.a * .1);
  if (uEspectro > 0.) { ivec2 q = ivec2(gl_FragCoord.xy) & 3; float B = float((q.x ^ q.y) & 1) * .5 + float(((q.x >> 1) ^ (q.y >> 1)) & 1) * .125 + float(q.y & 1) * .25 + float((q.y >> 1) & 1) * .0625 + .03; float v = uEspectro + (rn3(vW * vec3(1.7, 1.1, 1.7) + vec3(0., -uT * .9, 0.)) - .5) * .5 * (1. - uEspectro); if (B < v) discard; float bo = 1. - abs(dot(n, vec3(.61237, .5, .61237))); c.rgb = mix(c.rgb, vec3(.36, .5, .62), .3 * uEspectro); m.w = max(m.w, (.035 + bo * bo * .34) * min(1., uEspectro * 1.6)); }
  if (uDeshace > 0.) { float r = fb3(vW * 3.2); if (r < uDeshace * 1.15 - .08) discard; float b = smoothstep(uDeshace * 1.15 + .06, uDeshace * 1.15 - .08, r); c.rgb = mix(c.rgb, uQuemaC, b); m.w = max(m.w, b); }
#endif
${HERIDA_FM}#ifdef CUERPO
  if (uMojaY.y > 0.) { float w = smoothstep(.07, -.07, vW.y - uMojaY.x - (rn3(vW * vec3(6., 2.2, 6.)) - .5) * .34) * uMojaY.y; c.rgb = max(mix(vec3(dot(c.rgb, vec3(.3, .59, .11))), c.rgb, 1. + .3 * w), 0.) * (1. - .16 * w); m.x = mix(m.x, .16, w * .8); } /* (el que salió del agua: oscuro y con brillo hasta donde le llegó) */
#else
  { vec3 a = mojaDe(vW); if (a.x + a.y + a.z > 0.) { float L = dot(c.rgb, vec3(.3, .59, .11)); c.rgb = mix(c.rgb, vec3(.05, .062, .028) + L * vec3(.42, .5, .3), a.y * mix(.3, .9, smoothstep(.3, .7, rn(vW.xz * 1.3 + vW.y * 1.9) * .6 + rn(vW.zx * 4.1 - vW.y * 3.3) * .4))); c.rgb = mix(c.rgb, c.rgb * 1.35 + .02, a.z * .55 * (1. - a.x)); c.rgb *= 1. - .42 * a.x; m.x = mix(m.x, .38, a.x * (.6 + .25 * n.y)); } float ry = rayasDe(vW, n.y); if (ry > 0.) c.rgb = mix(c.rgb, vec3(.66, .64, .53), ry); } /* (lo que estuvo bajo el agua: verdín, la raya, y mojado hasta que se seca) */
#endif
${NEVADA_PIEZA}  /* la lluvia: lo que mira arriba se moja, se oscurece y brilla */
  float moja = uMojado * poroso * (1. - m.y) * (.45 + .55 * smoothstep(-.2, .7, n.y)); c.rgb *= 1. - .3 * moja * m.x; m.x = mix(m.x, m.x * .42 + .05, moja * (.6 + .4 * rn3(vW * 1.7)));
${PELO_MOJA}  g0 = vec4(c.rgb, m.x); g1 = vec4(n * .5 + .5, ao); float tipo = uTipo;
#ifdef PIEZA
  if (olaAgua > .5) tipo = 120.;
  tipo += floor(vNegro * 28.);
#endif
  g2 = vec4(m.y, m.z, m.w, tipo / 255.);
}`;

/** La sombra: solo la distancia. */
const FRAG_SOMBRA = /* glsl */ `precision highp float; out vec4 o; void main() { o = vec4(1.); }`;

export interface OpMateria { /** la lana con su punto (punto_glsl.ts) */ punto?: boolean; /** pelo corto peinado, o 3: el largo, por mechones (pelaje_glsl.ts) */ pelaje?: boolean | 3; /** las plumas del halcón y la marca de presa (caza_glsl.ts) */ plumaje?: boolean; herida?: boolean; uv?: boolean; color?: boolean; pieza?: boolean; /** un molde repetido muchas veces */ copias?: boolean; /** árboles que crecen (crece_glsl.ts): su viento, sus hojas y la copa que se abre */ crece?: boolean; piel?: boolean; partes?: boolean; cuerpo?: boolean; /** lleva ropa que se cambia y se tiñe (los héroes) */ ropa?: boolean; /** es un arma puesta (armas3d.ts) */ arma?: boolean; tipo?: number; dos?: boolean; uniforms?: Record<string, { value: any }> }
/** El material de las láminas y su gemelo para las sombras (comparten los datos propios). */
export function materia(o: OpMateria): { m: T.RawShaderMaterial; s: T.RawShaderMaterial } {
  const defs: Record<string, any> = {}; if (clima.nieva) defs.NIEVA = 1; if (o.uv) defs.CON_UV = 1; if (o.color !== false) defs.CON_COLOR = 1; if (o.pieza) defs.PIEZA = 1; if (o.copias) defs.COPIAS = 1; if (o.crece) { defs.CRECE = 1; defs.PISAN = (globalThis as any).__m3dMovil ?? (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) ? 5 : 12; } if (o.piel) defs.PIEL = 1; if (o.partes) defs.PARTES = 1; if (o.cuerpo) defs.CUERPO = 1; if (o.arma) defs.ARMA = 1; if (o.pelaje) defs.PELAJE = o.pelaje === 3 ? 3 : (globalThis as any).__pelajeLiso ? 1 : 2; /* (`__pelajeLiso`: de lejos, un color parejo) */ if (o.plumaje) defs.PLUMAJE = 1; if (o.punto && !(globalThis as any).__sinPunto) defs.PUNTO = 1; if (o.herida) defs.HERIDA = 1; if (o.ropa) { defs.ROPA = 1; if (!(globalThis as any).__telaVieja) defs.TELA_CERCA = 1; if (!(globalThis as any).__tramaVieja) defs.TRAMA = 1; if (defs.TRAMA && !(globalThis as any).__cotaVieja) defs.COTA = 1; }
  const u: Record<string, { value: any }> = { ...comunes, uMojado: mojado, uTipo: { value: o.tipo ?? TIPO.pieza }, ...(o.pieza ? { uObjetos: { value: null } } : {}), ...(o.crece ? abreCopas : {}), ...(o.partes ? { uGrupos: { value: 0xffffffff }, uGrupos2: { value: 0xffffffff }, uCortes: { value: 0 }, uPrendeC: { value: new T.Vector4(1, 1, 1, 0) }, uPrende: { value: 1 } } : {}), ...(o.cuerpo ? { uBano: { value: new T.Vector4(0, 0, 0, 0) }, uMojaY: { value: new T.Vector2(-99, 0) }, uEstados: { value: new T.Vector4(0, 0, 0, 0) }, ...(SANGRE_VIEJA ? {} : { uSan: { value: [0, 1, 2, 3, 4].map(() => new T.Vector4()) }, uSanD: { value: [0, 1, 2, 3, 4].map(() => new T.Vector4()) }, uSanN: { value: 0 }, uClaroS: comunes.uClaro }), uDeshace: { value: 0 }, uQuemaC: { value: new T.Vector3(1, 0.36, 0.08) }, uEspectro: { value: 0 }, ...(clima.nieva ? { uNevado: { value: 0 } } : {}), uTinte: { value: new T.Vector3(1, 1, 1) } } : {}), ...(o.piel ? { bindMatrix: { value: new T.Matrix4() }, bindMatrixInverse: { value: new T.Matrix4() }, boneTexture: { value: null } } : {}), ...(o.pelaje ? { uCrin: { value: 0 }, uFuria, uHierro, uSangreM } : {}), ...(o.ropa ? { uTrama: { value: new T.Vector2(0.0046, 1) } } : {}), ...(o.uniforms ?? {}) };
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, defines: o.crece ? { ...defs, ABRE: 1 } : defs, uniforms: u, side: o.dos ? T.DoubleSide : T.FrontSide });
  const s = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT.replace('out vec3 vN, vW; out vec4 vC, vM;', 'vec3 vN, vW; vec4 vC, vM;').replace('in vec2 uv; out vec2 vUv;', 'in vec2 uv; vec2 vUv;').replace('flat out vec4 vObj; flat out float vClase; out float vNegro;', 'vec4 vObj; float vClase, vNegro;').replace('flat out float vParte, vPrende;', 'float vParte, vPrende;').replace('flat out int vZona;', 'int vZona;'), fragmentShader: FRAG_SOMBRA, defines: { ...defs, TELA_CERCA: false, TRAMA: false, COTA: false, PELAJE: false, PLUMAJE: false, HERIDA: false }, uniforms: u, side: T.DoubleSide, colorWrite: false });
  return { m, s };
}
export const mojado = { value: 0.8 };
