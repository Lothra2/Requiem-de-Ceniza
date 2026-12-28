// El cuerpo de Khamer-Ul (khamer.fj) en las tres láminas del mundo en 3D: las mismas materias de la fragua (render/jefes3d/khamer.ts) escritas para que lo alumbren los fuegos de su sala. El mismo molde sirve dos veces: él, y la sombra
// que vendió, que en la tercera parte de la pelea camina suelta (`sombra`). Lo suyo: el polvo de mil años encima mientras duerme, el oro que se le raja por dentro, la máscara que se suelta y el manto que se queda sin nadie.
import * as T from 'three';
import { COMUN } from '../motor/forja/materia';
import { MATERIA } from '../render/jefes3d/khamer';
import { comunes, TIPO } from './materia';
import type { Lanza } from './luz';
import type { Molde3 } from './cuerpo_fj';

const VERT = (mapa: boolean, piso = false) => /* glsl */ `precision highp float; precision highp int; uniform highp sampler2D uHu; uniform vec4 uC, uUv, uDonde; uniform mat4 viewMatrix, projectionMatrix; uniform float uParte, uCae; uniform mat4 uMasc; uniform vec4 uLecho, uLas; /* el manto en el piso: su medio (metros de la fragua), cuánto se abre y su semilla · acostado: hacia dónde (x, z), cuánto, y qué tan largo */
in vec4 position, aB, aW, aX; in vec2 aN, aU; ${mapa ? 'vec3 vN; float vTela, vCi;' : 'out vec3 vN; out float vTela, vCi;'} out vec3 vW, vR; out vec2 vU; out vec4 vX; flat out int vM; uniform float uCinta;
void main() { vec3 p = position.xyz / 32767. * uC.w + uC.xyz, n = vec3(aN, 1. - abs(aN.x) - abs(aN.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x >= 0. ? 1. : -1., n.y >= 0. ? 1. : -1.); n = normalize(n); vM = int(position.w + .5); vR = p; vU = aU * uUv.zw + uUv.xy; vX = aX; vTela = 0.; vCi = step(uCinta - .5, aB.x);
  vec4 a = vec4(0.), b = a, c = a, q = vec4(p, 1.); float s = 0.; for (int i = 0; i < 4; i++) { if (aW[i] < .002) continue; int x = int(aB[i] + .5) * 3; s += aW[i]; a += aW[i] * texelFetch(uHu, ivec2(x, 0), 0); b += aW[i] * texelFetch(uHu, ivec2(x + 1, 0), 0); c += aW[i] * texelFetch(uHu, ivec2(x + 2, 0), 0); } s = 1. / max(s, .001); a *= s; b *= s; c *= s; vec3 w = vec3(dot(a, q), dot(b, q), dot(c, q)), v = vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n));
  if (uParte > .5 && vM == 8) { w = (uMasc * q).xyz; v = mat3(uMasc) * n; }
  /* el manto vacío: sin nadie adentro, el lino se viene abajo y queda en pliegues alrededor de donde estaba */
  if (uCae > 0. && (vM == 6 || (vM == 7 && vU.y < 5.))) { float k = clamp(uCae * 1.5 - .5 * smoothstep(.1, 1.6, w.z), 0., 1.); k *= k; vec2 d = w.xy - uLecho.xy; float r = length(d), an = atan(d.y, d.x), pl = .5 + .5 * sin(an * 5. + uLecho.w + r * 9.), p2 = .5 + .5 * sin(an * 11. - r * 17. + uLecho.w * 2.); vec3 f = vec3(uLecho.xy + d * (uLecho.z + .3 * pl * smoothstep(.15, .5, r)), .035 + (.17 * pl + .08 * p2) * smoothstep(.95, .2, r) + .05 * w.z); w = mix(w, f, k); vTela = k; }
  if (uLas.z > 0.) { float g = uLas.z * 1.5708, h = max(w.z, 0.); w = vec3(w.xy + uLas.xy * h * sin(g) * uLas.w, h * cos(g) + .014 * sin(g)); }
  vW = vec3(w.x, w.z, w.y) * uDonde.y + vec3(0., uDonde.x, 0.); vN = vec3(v.x, v.z, v.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); ${piso ? 'vec4 z = viewMatrix * vec4(vW, 1.), y = projectionMatrix * (z + vec4(0., 0., .4, 0.)); gl_Position.z = y.z / y.w * gl_Position.w;' : ''} }`;
/** Lo que se comparte entre el color y la sombra: qué falta (telas rotas), qué se deshizo ya (de arriba hacia abajo, como arena) y qué todavía no salió del piso. */
const CABEZA = /* glsl */ `${COMUN}in vec3 vW, vR; in vec2 vU; in vec4 vX; flat in int vM; uniform float uDes; uniform vec2 uZs, uCorta;
float falta(int m, vec3 R, vec2 u, vec4 x) { ${MATERIA.falta} }
/* la corona de lapislázuli, la máscara, el cetro y el manto no se hacen polvo */
bool dura(int m, vec2 u) { return m == 4 || m == 6 || m == 8 || m == 9 || (m == 7 && u.y < 5.); }
float comida(vec3 R) { float n = ru(R * .9).r * .65 + ru(R * 3.4).r * .35; return uDes * 1.95 - .45 - (1. - (R.z - uZs.x) * uZs.y) * .88 + (n - .5) * 1.1; }
`;
const FRAG = (lejos: string) => /* glsl */ `${CABEZA}struct Sup { vec3 c; float a, m; vec3 e; float v, s, h; };
uniform float uFuria, uCalor, uAbierta, uManto, uLuzK, uQuiebra, uPolvo, uSombra, uTono[12]; uniform vec3 uLd; uniform vec4 uBano, uOjo, uDonde, uGolpes[8], uVent; in vec3 vN; in float vTela, vCi; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
#define uOrto (uOjo.w > .5 ? 0. : 1.)
/* (las materias piensan con Z para arriba) */
vec3 haciaOjo() { vec3 v = uOjo.w > .5 ? normalize(uOjo.xyz - vW) : vec3(.61237, .5, .61237); return v.xzy; }
${MATERIA.mas}
Sup materia(int m, vec3 R, vec2 u, vec4 x, vec3 N, float cer) { Sup s; s.c = vec3(.2); s.a = .7; s.m = 0.; s.e = vec3(0.); s.v = 0.; s.s = 0.; s.h = 0.; ${MATERIA.hace} return s; }
vec3 bache(vec3 P, vec3 N, float h) { vec3 dx = dFdx(P), dy = dFdy(P), a = cross(dy, N), b = cross(N, dx); float d = dot(dx, a); vec3 g = sign(d) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(d) * N - g + 1e-9); }
/* el oro partido: por las rajas se le sale el sol que se tragó */
float rajas(vec3 R, float an) { vec3 w = (ru(R * 1.7 + .3).rgb - .5) * .12; vec4 q = ru(R * .55 + w), p = ru(R * 1.15 + w * 1.7 + .5); return max(sm(an, an * .3, q.a), .75 * sm(an * .8, an * .2, p.a) * sm(.52, .66, q.g)); }
void main() { if (uCorta.y > .5 && vW.y < uCorta.x) discard; if (falta(vM, vR, vU, vX) < 0.) discard;
  if (uVent.w > 0.) { vec2 iso = vec2((vW.x - vW.z) * 16., (vW.x + vW.z) * 8. - vW.y * 19.5959), e = (iso - uVent.xy) / vec2(29., 54.); float r = dot(e, e); if (r < 1. && dot(vW, vec3(.61237, .5, .61237)) > uVent.z + .7) { ivec2 q = ivec2(floor(iso)) & 3; float B = float((q.x ^ q.y) & 1) * .5 + float(((q.x >> 1) ^ (q.y >> 1)) & 1) * .125 + float(q.y & 1) * .25 + float((q.y >> 1) & 1) * .0625 + .03; if (B < uVent.w * smoothstep(1., .5, r)) discard; } }
  vec3 V = uOjo.w > .5 ? normalize(uOjo.xyz - vW) : vec3(.61237, .5, .61237), N = normalize(vN); if (vTela > .02) { vec3 q = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(q, V) < 0.) q = -q; N = normalize(mix(N, q, vTela)); } if (dot(N, V) < 0.) N = -N;
  float de = 0.; if (uDes > 0. && !dura(vM, vU)) { float z = comida(vR); if (z > 0.) discard; de = exp(z * 15.); }
  float px = length(fwidth(vR)), cer = sm(.0016, .0005, px), bo = 1. - max(dot(N, V), 0.);
  if (uSombra > .5) { /* la que vendió: ni oro ni lino, un hueco con su forma. El canto le humea violeta y los ojos son dos monedas */
    float n = ru(vec3(vR.xy * 1.3, vR.z * .9 + uT * .16)).r, k = ru(vec3(vR.xy * 4.2, vR.z * 2.4 + uT * .42)).g; if (vM != 8 && (vM == 0 || vM == 6 || vM == 11) && k > .74 - .2 * bo) discard; if (uDes > 0.) { if (n * .7 + k * .3 < uDes * 1.05 - .02) discard; de = sm(uDes * 1.05 + .09, uDes * 1.05 - .02, n * .7 + k * .3); }
    float fi = pow(bo, 2.7) * (.25 + 1.3 * n), al = max(dot(N, normalize(vec3(-.35, .75, .1))), 0.); vec3 c = vec3(.0045, .003, .009) + vec3(.008, .005, .02) * al * al, e = vec3(.21, .11, .56) * (fi * .42 + de * 1.5) + vec3(.05, .025, .13) * al * al * k * .14;
    if (vM == 8) { vec2 q = vec2(abs(vU.x) - .0495, vU.y - .0235) / vec2(max(.017, px * 1.05), max(.0105, px * .85)); float o = exp(-dot(q, q) * 1.1); e += vec3(1., .74, .3) * o * 2.6 + vec3(.5, .3, .1) * exp(-dot(q, q) * .22) * .3; } if (vM == 5) e += vec3(.4, .24, .9) * .35;
    float E = max(e.r, max(e.g, e.b)), q = E / (E + .05); c = mix(c, e / max(E, 1e-4) * clamp(E * .5, .02, 1.), q); float mx = max(c.r, max(c.g, c.b)); g0 = vec4(pow(clamp(c, 0., 1.), vec3(.4545)), .95); g1 = vec4(N * .5 + .5, .35); g2 = vec4(0., 0., clamp(E / (7. * mx / (1. + mx * .75) + .01), 0., 1.), ${TIPO.cuerpo}. / 255.); return; }
  Sup s = materia(vM, vR, vU, vX, N.xzy, cer); s.c *= uTono[vM]; ${lejos}
  float fh = sm(.02, .003, px); vec3 M = normalize(mix(N, bache(vW, N, s.h * uDonde.y), (fh * .95 + .05) * (1. - vTela * .6))); if (dot(M, V) < .02) M = normalize(M + V * (.03 - dot(M, V))); bo = 1. - max(dot(M, V), 0.); bool oro = vM == 1 || vM == 3 || vM == 4 || vM == 8 || vM == 9 || vM == 7;
  /* mil años de arena encima, hasta que se mueve */
  if (uPolvo > 0.) { float n = ru(vR * 3.1).r, k = uPolvo * sm(.02, .62, N.y + (n - .5) * .7 + .12 * vX.y); s.c = mix(s.c * (1. - .45 * uPolvo), vec3(.215, .158, .094) * (.62 + .75 * ru(vR * 9.).g), k * .93); s.m *= 1. - max(k, .6 * uPolvo); s.a = mix(s.a, .96, max(k, .5 * uPolvo)); s.e *= 1. - k; }
  /* por el oro rajado se le sale la luz */
  if (uQuiebra > 0.) { float an = mix(.035, .1, uQuiebra) + px * .9, r = rajas(vR, an) * (oro ? 1. : .7), o = rajas(vR, an * 2.6); s.c *= 1. - .8 * o * uQuiebra; s.e *= 1. - .6 * uQuiebra; s.e += (vec3(1., .56, .16) * r * 2.1 + vec3(1., .92, .7) * r * r * 1.4) * uQuiebra; }
  /* donde le pegaron: el lino se abre, la ceniza cae y adentro hay sol viejo */
  for (int i = 0; i < 8; i++) { float k = uGolpes[i].w; if (k <= 0.) continue; float r = length(vR - uGolpes[i].xyz), n = ru(vR * 5. + float(i) * .37).r, f = sm(.13, .02, r + (n - .5) * .13); s.e += vec3(1., .56, .16) * f * f * k * 1.9; s.c *= 1. - .82 * f * min(1., k * 1.5 + .35); s.m *= 1. - f; }
  /* ¡oro que no cede!: placas que le cierran encima, de los pies a la cara */
  if (uManto > 0.) { vec4 q = ru(vec3(vR.xy * 1.05, vR.z * 1.3) + .7); float su = sm(-.12, .12, uManto * 1.35 - (vR.z - uZs.x) * uZs.y - .18 * q.r), li = sm(.12, .03, q.a), f = su; s.c = mix(s.c, mix(vec3(.86, .58, .2), vec3(.2, .11, .03), li), f * .92); s.m = mix(s.m, 1., f * .9); s.a = mix(s.a, .34, f); s.e = mix(s.e, vec3(1., .6, .2) * (.05 + .5 * bo * bo * bo + .26 * li), f) + vec3(1., .8, .42) * su * sm(.5, 0., abs(uManto * 1.35 - (vR.z - uZs.x) * uZs.y - .18 * q.r)) * (1. - sm(.75, 1., uManto)) * .7; }
  if (uAbierta > 0.) { float f = sm(.62, .97, 1. - max(dot(N, V), 0.)); s.e += vec3(1., .78, .4) * f * uAbierta * (.7 + .3 * sin(uT * 9.)); }
  s.e = s.e * uLuzK + (vec3(1., .62, .2) * 1.6 + vec3(.1, .9, .3) * sm(.5, .7, ru(vR * 6.).r) * .7) * de * de; s.c = mix(s.c, vec3(.33, .23, .12), de * .8); s.e += uBano.rgb * uBano.a * (.07 + 1.5 * bo * bo * bo);
  float E = max(s.e.r, max(s.e.g, s.e.b)), k = E / (E + .16); vec3 c = mix(s.c, s.e / max(E, 1e-4) * clamp(E * .22, .035, 1.), k); float mx = max(c.r, max(c.g, c.b)); g0 = vec4(pow(clamp(c, 0., 1.), vec3(.4545)), clamp(s.a, .06, 1.)); g1 = vec4(M * .5 + .5, mix(1., vX.y, .92 * (1. - vTela))); /* (las vendas que flotan son dos puntos de ancho: con el contorno de los cuerpos parecían cables) */ g2 = vec4(s.m, min(1., s.s * .5), clamp(E / (7. * mx / (vCi > .5 ? 1. : 1. + mx * .75) + .01), 0., 1.), vCi > .5 ? 0. : ${TIPO.cuerpo}. / 255.); }`;
/** Acostada en el piso ya no tiene cuerpo: es una mancha con su forma. */
const FRAG_PISO = /* glsl */ `${CABEZA}uniform float uK; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2; void main() { if (falta(vM, vR, vU, vX) < 0.) discard; float n = ru(vec3(vW.xz * .13, uT * .035)).r, k = ru(vec3(vW.xz * .41, uT * .06)).g; if (n * .7 + k * .3 < uDes * 1.05 - .02) discard; vec3 c = vec3(.005, .0035, .011); float e = .03 * sm(.55, .8, n); g0 = vec4(pow(c + vec3(.02, .011, .05) * e * 8., vec3(.4545)), .94 * uK); g1 = vec4(.5, 1., .5, .5 * uK); g2 = vec4(0., 0., e, uK); }`;
const FRAG_MAPA = /* glsl */ `${CABEZA}out vec4 o; void main() { if (uCorta.y > .5 && vW.y < uCorta.x) discard; if (falta(vM, vR, vU, vX) < 0.) discard; if (uDes > 0. && !dura(vM, vU) && comida(vR) > 0.) discard; o = vec4(1.); }`;

/** Un Khamer-Ul puesto en el mundo: `H` son los huesos de su `Viva` (metros del plano del juego, Z para arriba) y `piso`, la altura de donde está parado. `L` es lo que tiraría de sombra: él no la tiene, así que nadie la mete en la lista
 *  hasta que se le devuelve (final_khamer.ts). */
export class CuerpoKhamer {
  o: T.Mesh; /** la mancha en el piso (solo la sombra) */ piso: T.Mesh | null = null; L: Lanza; u: Record<string, { value: any }>; esf = new T.Sphere(new T.Vector3(), 9); private th: T.DataTexture;
  constructor(public md: Molde3, H: Float32Array, ruido: T.Texture, lod: number, porMetro: number, op: { sombra?: boolean; lejos?: string } = {}) {
    const c = md.cab; this.th = new T.DataTexture(H as any, H.length / 4, 1, T.RGBAFormat, T.FloatType); this.th.minFilter = this.th.magFilter = T.NearestFilter; this.th.needsUpdate = true; const v4 = (x = 0, y = 0, z = 0, w = 0) => new T.Vector4(x, y, z, w);
    this.u = { uT: comunes.uT, uOjo: comunes.uOjo, tRu: { value: ruido }, tGr: { value: ruido }, uHuella: { value: 0.01135 }, uJ: { value: 0 }, uHu: { value: this.th }, uC: { value: v4(c.c[0], c.c[1], c.c[2], c.e) }, uUv: { value: v4(c.ua[0], c.ua[1], c.ue[0], c.ue[1]) }, uZs: { value: new T.Vector2(c.zz?.[0] ?? 0, 1 / Math.max(0.1, (c.zz?.[1] ?? 2) - (c.zz?.[0] ?? 0))) }, uDonde: { value: v4(0, porMetro) }, uCinta: { value: Math.min(...((c as any).cintas as { base: number }[]).map((q) => q.base)) }, uParte: { value: 0 }, uMasc: { value: new T.Matrix4() }, uCae: { value: 0 }, uLecho: { value: v4(0, 0, 1.2, 0) }, uLas: { value: v4(0, 0, 0, 1) }, uK: { value: 1 }, uCorta: { value: new T.Vector2(0, 0) }, uDes: { value: 0 }, uFuria: { value: 0 }, uCalor: { value: 0 }, uAbierta: { value: 0 }, uManto: { value: 0 }, uLuzK: { value: 1 }, uQuiebra: { value: 0 }, uPolvo: { value: 0 }, uSombra: { value: op.sombra ? 1 : 0 }, uTono: { value: Array(12).fill(1) }, uLd: { value: new T.Vector3(-0.14, 0.62, 0.77) }, uBano: { value: v4(1, 0.86, 0.6, 0) }, uVent: { value: v4() }, uGolpes: { value: Array.from({ length: 8 }, () => v4()) } };
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT(false), fragmentShader: FRAG(op.lejos ?? ''), uniforms: this.u, side: T.DoubleSide }), s = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT(true), fragmentShader: FRAG_MAPA, uniforms: this.u, side: T.DoubleSide, colorWrite: false });
    this.o = new T.Mesh(md.lods[Math.min(lod, md.lods.length - 1)], m); this.o.matrixAutoUpdate = false; (this.o as any).boundingSphere = this.esf; this.L = { o: this.o, m, s, gs: md.lods[md.lods.length - 1], esf: this.esf } as Lanza;
    if (op.sombra) { this.piso = new T.Mesh(md.lods[md.lods.length - 1], new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT(false, true), fragmentShader: FRAG_PISO, uniforms: this.u, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); this.piso.matrixAutoUpdate = false; this.piso.frustumCulled = false; this.piso.visible = false; this.piso.renderOrder = 3; }
  }
  sube(x: number, y: number, z: number, r: number) { this.th.needsUpdate = true; this.esf.center.set(x, y, z); this.esf.radius = r; }
  tira() { if (this.piso) { this.piso.parent?.remove(this.piso); (this.piso.material as T.Material).dispose(); } this.th.dispose(); (this.o.material as T.Material).dispose(); (this.L.s as T.Material).dispose(); }
}
