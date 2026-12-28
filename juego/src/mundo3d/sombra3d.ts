// La sombra del héroe cuando deja de ser solo luz tapada: en las tumbas de Sahrim se despega de los pies, se queda, se para y pega (guion_sombra.ts, la antecámara; suelta_khamer.ts, «Tu sombra servirá»). Es su mismo cuerpo con lo que
// lleva puesto, hecho negro: acostada en el piso hacia un rumbo o de pie, copiando la postura de quien la perdió o con los movimientos de su propia clase. `sinSombra` le quita la de verdad a quien la perdió, con todas las luces.
import * as T from 'three';
import type { Mundo3D } from './escena3d';
import type { Actor } from './actores';
import { Cuerpo } from './cuerpo';
import { comunes, RUIDO_GLSL, TIPO } from './materia';

const VERT = (piso: boolean) => /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; uniform mat4 viewMatrix, projectionMatrix; uniform highp sampler2D boneTexture; uniform uint uGrupos, uGrupos2, uCortes; uniform vec4 uDe, uA, uLas; /* de dónde se copió (y su giro) · dónde está (y su giro) · acostada: hacia dónde (x, z), cuánto, y qué tan larga */ in vec3 position, normal; in vec4 skinIndex, skinWeight, parte; out vec3 vW, vN, vP;
mat4 hueso(float i) { int s = textureSize(boneTexture, 0).x, j = int(i) * 4, x = j % s, y = j / s; return mat4(texelFetch(boneTexture, ivec2(x, y), 0), texelFetch(boneTexture, ivec2(x + 1, y), 0), texelFetch(boneTexture, ivec2(x + 2, y), 0), texelFetch(boneTexture, ivec2(x + 3, y), 0)); }
void main() { bool fuera = false; { int q = int(parte.x + .5), g = int(parte.y + .5); if (g > 0 && ((g < 32 ? uGrupos : uGrupos2) & (1u << uint(g & 31))) == 0u) fuera = true; if (q >= 100) { if ((uCortes & (1u << uint(q - 100))) == 0u) fuera = true; } else if ((uCortes & (1u << uint(q))) != 0u) fuera = true; }
  mat4 m = hueso(skinIndex.x) * skinWeight.x + hueso(skinIndex.y) * skinWeight.y + hueso(skinIndex.z) * skinWeight.z + hueso(skinIndex.w) * skinWeight.w; vec3 o = (m * vec4(position, 1.)).xyz - uDe.xyz, n = mat3(m) * normal; float g = uA.w - uDe.w, c = cos(g), s = sin(g); o = vec3(o.x * c + o.z * s, o.y, o.z * c - o.x * s); n = vec3(n.x * c + n.z * s, n.y, n.z * c - n.x * s); vP = o;
  float a = uLas.z * 1.5708, h = max(o.y, 0.), se = sin(a), co = cos(a); vec3 w = uA.xyz + vec3(o.x + uLas.x * h * se * uLas.w, h * co + .03 * se, o.z + uLas.y * h * se * uLas.w); vW = w; vN = n; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); ${piso ? 'vec4 v = viewMatrix * vec4(w, 1.), b = projectionMatrix * (v + vec4(0., 0., .4, 0.)); gl_Position.z = b.z / b.w * gl_Position.w;' : ''} if (fuera) gl_Position = vec4(2., 2., 2., 1.); }`;
const FRAG = (piso: boolean) => /* glsl */ `precision highp float; precision highp int; in vec3 vW, vN, vP; uniform float uT, uQuema, uK; uniform vec4 uOjo; uniform vec3 uCanto; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${RUIDO_GLSL}
void main() { float n = rn3(vP * 2.1 + vec3(0., -uT * .5, 0.)) * .65 + rn3(vP * 5.3 + vec3(uT * .3, 0., 0.)) * .35, q = 0.; if (uQuema > 0.) { float z = n - (uQuema * 1.12 - .06); if (z < 0.) discard; q = smoothstep(.12, 0., z); } if (uK < .995) { ivec2 p = ivec2(gl_FragCoord.xy) & 3; float B = float((p.x ^ p.y) & 1) * .5 + float(((p.x >> 1) ^ (p.y >> 1)) & 1) * .125 + float(p.y & 1) * .25 + float((p.y >> 1) & 1) * .0625 + .03; if (B > uK) discard; }
  vec3 c = vec3(.004, .003, .009), e = vec3(0.);
  ${piso ? 'e = uCanto * .02 * smoothstep(.55, .8, n);' : 'vec3 V = uOjo.w > .5 ? normalize(uOjo.xyz - vW) : vec3(.61237, .5, .61237), N = normalize(vN); float b = 1. - abs(dot(N, V)); e = uCanto * (pow(b, 2.) * (.3 + 1.1 * n) * .75); c += uCanto * .012 * max(dot(N, normalize(vec3(-.4, .8, .1))), 0.);'}
  e = mix(e, vec3(1., .86, .6) * 3., q); float E = max(e.r, max(e.g, e.b)), k = E / (E + .05); c = mix(c, e / max(E, 1e-4) * clamp(E * .5, .02, 1.), k); float mx = max(c.r, max(c.g, c.b)), br = clamp(E / (7. * mx / (1. + mx * .75) + .01), 0., 1.);
  ${piso ? 'g0 = vec4(pow(c, vec3(.4545)), .94); g1 = vec4(.5, 1., .5, .4); g2 = vec4(0., 0., br, 1.);' : `g0 = vec4(pow(c, vec3(.4545)), .95); g1 = vec4(N * .5 + .5, .35); g2 = vec4(0., 0., br, ${TIPO.cuerpo}. / 255.);`} }`;

/** Cómo está en este cuadro. */
export interface PonSombra { x: number; z: number; /** la altura del piso (sin esto, la del terreno) */ y?: number; /** hacia dónde mira (radianes, como `Actor.giro`); sin esto, como quien la perdió */ giro?: number; /** 0 parada, 1 acostada en el piso */ tiende?: number; /** hacia dónde queda acostada: el rumbo al que apunta la cabeza (radianes: atan2(dx, dz)) */ rumbo?: number; /** cuánto se estira acostada (1: tan larga como alta) */ largo?: number; /** 0 a 1: la luz se la come */ quema?: number; /** 0 a 1: cuánto se ve */ k?: number; /** su propio movimiento: un clip de su clase y en qué segundo va (sin `t`, corre solo). Sin esto, la postura copiada */ clip?: string; t?: number }

export class SombraHeroe {
  private pie: T.Mesh; private piso: T.Mesh; private u: Record<string, { value: any }>; private bt: T.DataTexture | null = null; private suyo: Cuerpo | null = null; private de: Actor | null = null; private clip = ''; /** el color del canto: violeta */ canto = new T.Vector3(0.62, 0.38, 1.35);
  constructor(public M: Mundo3D) {
    const v4 = () => new T.Vector4(0, 0, 0, 0); this.u = { uT: comunes.uT, uOjo: comunes.uOjo, boneTexture: { value: null }, uGrupos: { value: 0xffffffff }, uGrupos2: { value: 0xffffffff }, uCortes: { value: 0 }, uDe: { value: v4() }, uA: { value: v4() }, uLas: { value: v4() }, uQuema: { value: 0 }, uK: { value: 1 }, uCanto: { value: this.canto } };
    const g = new T.BufferGeometry(), op = { glslVersion: T.GLSL3, uniforms: this.u, side: T.DoubleSide } as const; this.pie = new T.Mesh(g, new T.RawShaderMaterial({ ...op, vertexShader: VERT(false), fragmentShader: FRAG(false) })); this.piso = new T.Mesh(g, new T.RawShaderMaterial({ ...op, vertexShader: VERT(true), fragmentShader: FRAG(true), transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); this.piso.renderOrder = 3; for (const q of [this.pie, this.piso]) { q.matrixAutoUpdate = false; q.frustumCulled = false; q.visible = false; M.escena.add(q); }
  }
  /** Toma el cuerpo, la ropa y la postura de alguien. Con `sigue`, la de cada cuadro (pegada a sus pies); sin eso, se queda como estaba en ese instante. */
  copia(a: Actor, sigue = true) {
    const c = a.c, u = this.u, cu = c.u; if (this.de !== a) { this.suyo?.tira?.(); this.suyo = null; } this.de = a; u.uGrupos.value = cu.uGrupos.value; u.uGrupos2.value = cu.uGrupos2.value; u.uCortes.value = cu.uCortes.value; if (c.o.geometry.getAttribute('skinIndex')) this.pie.geometry = this.piso.geometry = c.o.geometry; const q = cu.boneTexture.value as T.DataTexture; if (sigue) { u.boneTexture.value = q; u.uDe.value.set(c.x, c.y, c.z, c.giro); this.fija = false; } else if (!this.fija) { this.fija = true; const d = (q.image.data as Float32Array).slice(); if (!this.bt || this.bt.image.width !== q.image.width || this.bt.image.height !== q.image.height) { this.bt?.dispose(); this.bt = new T.DataTexture(d as any, q.image.width, q.image.height, T.RGBAFormat, T.FloatType); this.bt.minFilter = this.bt.magFilter = T.NearestFilter; } else (this.bt.image as any).data = d; this.bt.needsUpdate = true; u.boneTexture.value = this.bt; u.uDe.value.set(c.x, c.y, c.z, c.giro); }
  }
  private fija = false;
  /** Un cuadro. Hay que llamarla en cada uno: lo que no se pide no se ve (`esconde`). */
  pon(o: PonSombra, dt: number) {
    const M = this.M, a = this.de ?? M.heroe; if (!a) return; if (!this.de) this.copia(a); const u = this.u, y = o.y ?? M.altura(o.x, o.z), ti = Math.max(0, Math.min(1, o.tiende ?? 0)), ru = o.rumbo ?? 0;
    if (o.clip) { let c = this.suyo; if (!c || c.md !== a.c.md) { c?.tira?.(); c = this.suyo = new Cuerpo(a.c.md, { grupos: a.c.u.uGrupos.value, grupos2: a.c.u.uGrupos2.value, ropa: false, talla: a.c.talla }); this.clip = ''; } if (this.clip !== o.clip) { c.pon(o.clip, this.clip ? 0.12 : 0); this.clip = o.clip; } if (o.t !== undefined) { c.arriba.vel = 0; c.arriba.t = Math.min(c.arriba.c.dur - 1e-3, Math.max(0, o.t)); } c.x = o.x; c.y = y; c.z = o.z; c.giro = o.giro ?? c.giro; c.paso(dt, {}); u.boneTexture.value = c.u.boneTexture.value; u.uDe.value.set(c.x, c.y, c.z, c.giro); this.pie.geometry = this.piso.geometry = a.c.o.geometry; this.fija = false; } else if (this.clip) { this.clip = ''; this.copia(a); }
    u.uA.value.set(o.x, y, o.z, o.giro ?? u.uDe.value.w); u.uLas.value.set(Math.sin(ru), Math.cos(ru), ti, o.largo ?? 1); u.uQuema.value = o.quema ?? 0; u.uK.value = o.k ?? 1; const ve = (o.k ?? 1) > 0.02 && (o.quema ?? 0) < 0.995; this.pie.visible = ve && ti < 0.93; this.piso.visible = ve && ti >= 0.93;
  }
  get visible() { return this.pie.visible || this.piso.visible; }
  esconde() { this.pie.visible = this.piso.visible = false; this.fija = false; }
  /** La tarjeta arma sus programas mientras carga (un cuadro debajo del piso). */
  tira() { for (const q of [this.pie, this.piso]) { this.M.escena.remove(q); (q.material as T.Material).dispose(); } this.bt?.dispose(); this.suyo?.tira?.(); this.suyo = null; }
}

const guardas = new WeakMap<Mundo3D, { si: boolean }>();
/** Le quita a quien se juega su sombra de verdad (la de todas las luces) o se la devuelve. Aguanta el cambio de ropa y de cuerpo. */
export function sinSombra(M: Mundo3D, si: boolean) {
  let g = guardas.get(M); const vigila = () => { const P = (globalThis as any).__pintor3d as { lanzan: any[] } | undefined, L = M.heroe?.L; if (!P || !L) return; const i = P.lanzan.indexOf(L); if (g!.si && i >= 0) P.lanzan.splice(i, 1); else if (!g!.si && i < 0 && [...M.actores.values()].includes(M.heroe!)) P.lanzan.push(L); };
  if (!g) { if (!si) return; g = { si }; guardas.set(M, g); M.extra.push({ paso: () => { if (g!.si) vigila(); }, entra: vigila, tira: () => guardas.delete(M) } as any); } g.si = si; vigila();
}
