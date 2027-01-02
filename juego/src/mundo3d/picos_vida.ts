// Lo que se mueve en los Picos sin que nadie lo toque: la nieve que el viento se lleva de los filos (picos_viento.ts; los hilos de acá abajo son los de la primera mano, con `__picosPi1`), dos cuervos que saben dónde están los que faltan, el vapor del oso y la sombra de una nube que cruza la montaña entera. Nada de esto cambia la lógica.
// `__sinHilosP`, `__sinCuervosP`, `__sinNubeP`. La nube vive en luz.ts (`uNubeS`) y se suelta al salir.
import * as T from 'three';
import type { Juego } from '../juego/mundo';
import { pedirModelo } from './actores';
import { Cuerpo, vestida } from './cuerpo';
import { pintor } from './escena3d';
import { fichaDe } from './fichas';
import type { Guion3D } from './guion3d';
import { calidad } from './luz';
import { comunes, TIPO } from './materia';
import { POLEA } from './picos_cosas';
import { cel, CORNISA, CUMBRE, F1, F2, lim, mz, pant, PENAS, SITIOS, ss, suelo, TIRAS, VIGIA } from './picos_forma';
import { Velos } from './picos_viento';
import { NUBE } from './volumen';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), S2 = Math.SQRT1_2;
// ------------------------------------------------------------------ los hilos
/** De dónde se vuela la nieve: la punta de cada peña, los dos filos, la cresta y lo alto de la polea. [x, y, z, cuánto]. */
function puntas(): number[][] {
  const L: number[][] = [], pon = (a: number, b: number, y: number, k: number) => { const [x, z] = cel(a, b); L.push([x, y, z, k]); }; for (const [u, v, r, h] of PENAS) pon(u + r * 0.3, v - r * 0.1, suelo(u, v).h - 0.1, 0.7 + h * 0.04); const enT = (a: number, b: number) => TIRAS.some((q) => q.L.some((p) => Math.hypot(p[0] - a, p[1] - b) < 8));
  for (const F of [F1, F2]) for (let a = -96; a < 100; a += 4.6) { const b = F(a); if (enT(a, b)) continue; const s = suelo(a, b - 2.5), p = suelo(a, b + 2.5); if (s.h - p.h > 4) pon(a, b - 0.2, s.h + 0.3, F === F2 && a > CORNISA.a0 && a < CORNISA.a1 ? 1.3 : 1); } for (let i = 0; i < 7; i++) { const t = (i / 6) * Math.PI; pon(CUMBRE.a + Math.cos(t) * CUMBRE.r, CUMBRE.b + Math.sin(t) * CUMBRE.r, CUMBRE.y + 0.2, 1.5); pon(VIGIA.a + Math.cos(t) * VIGIA.r, VIGIA.b + Math.sin(t) * VIGIA.r, VIGIA.y + 0.2, 1); } for (const q of [POLEA.p, POLEA.q]) pon(q.a, q.b, POLEA.y + 24.6, 1.2); return L;
}
class Hilos {
  malla: T.Mesh; private n = calidad.movil ? 16 : 46; private P = puntas(); private V: { p: number; t: number; T: number; l: number; w: number; s: number; k: number }[] = []; private a: Float32Array; private b: Float32Array; private g = new T.InstancedBufferGeometry();
  constructor() {
    const N = calidad.movil ? 9 : 16, po: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { po.push(i / N, -1, 0, i / N, 1, 0); if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = this.g; g.setAttribute('position', new T.BufferAttribute(new Float32Array(po), 3)); g.setIndex(ix); this.a = new Float32Array(this.n * 4); this.b = new Float32Array(this.n * 4); g.setAttribute('va', new T.InstancedBufferAttribute(this.a, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('vb', new T.InstancedBufferAttribute(this.b, 4).setUsage(T.DynamicDrawUsage));
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { uT: comunes.uT, uRumbo: comunes.uRumbo }, transparent: true, depthTest: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform vec2 uRumbo; uniform float uT; in vec3 position; in vec4 va, vb; out vec3 vP; flat out vec2 vQ;
void main() { float s = position.x, e = va.w; vec3 r = vec3(uRumbo.x, 0., uRumbo.y), d = normalize(vec3(.62, .70, -.35)); vec3 p = va.xyz + r * s * vb.x; p.y += sin(s * 4.2 + e * 9. - uT * 1.9) * .8 * s + sin(s * 9. + e * 31. - uT * 3.7) * .26 * s - s * s * vb.x * .10; p += vec3(r.z, 0., -r.x) * (sin(s * 5.1 + e * 17. - uT * 1.4) * .95 * s + sin(s * 11. + e * 5. - uT * 2.9) * .22 * s); p += d * position.y * vb.y * mix(.10, 1., pow(s, .75)); vP = vec3(s * vb.x, position.y, s); vQ = vec2(e, vb.z); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: /* glsl */ `precision highp float; uniform float uT; in vec3 vP; flat in vec2 vQ; layout(location = 0) out vec4 o; float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float rn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void main() { float n = rn(vec2(vP.x * .5 - uT * 3.1, vP.y * 4.6 + vQ.x * 37.)) * .46 + rn(vec2(vP.x * 1.3 - uT * 5.6, vP.y * 11. + vQ.x * 91.)) * .54, a = min(.62, smoothstep(.42, .90, n) * pow(max(0., 1. - vP.y * vP.y), 1.5) * pow(1. - vP.z, 1.35) * smoothstep(0., .07, vP.z) * vQ.y); if (a < .012) discard; vec3 c = mix(vec3(.90, .80, .76), vec3(.60, .68, .86), smoothstep(.06, .55, vP.z)); o = vec4(c * a, a); }` }); /* (arriba la agarra el sol; al caer entra en la sombra) */
    this.malla = new T.Mesh(g, m); this.malla.frustumCulled = false; for (let i = 0; i < this.n; i++) this.V.push({ p: 0, t: 9, T: 0, l: 1, w: 1, s: R(), k: 0 });
  }
  paso(dt: number, hx: number, hz: number, fuerza: number, lejos: boolean) {
    { const hu = (pintor() as any).humo as T.Group; if (this.malla.parent !== hu) hu.add(this.malla); } /* (el pintor suelta lo suyo cada vez que toma una tierra) */
    const RA = lejos ? 130 : calidad.movil ? 27 : 34, cerca = this.P.filter((q) => Math.hypot(q[0] - hx, q[2] - hz) < RA); let n = 0; for (const v of this.V) { v.t += dt; if (v.t >= v.T) { v.T = 0; if (!cerca.length || R() > dt * (0.5 + fuerza * 0.9)) continue; const q = cerca[Math.floor(R() * cerca.length)]; v.p = this.P.indexOf(q); v.t = 0; v.T = rnd(2.6, 5.4); v.l = rnd(5, 10) * (0.75 + 0.3 * fuerza) * (lejos ? 2 : 1); v.w = rnd(0.34, 0.8) * (0.8 + 0.25 * fuerza) * (lejos ? 2 : 1); v.s = R(); v.k = q[3] * rnd(0.5, 0.9) * Math.min(1.35, 0.6 + 0.3 * fuerza); } const q = this.P[v.p], o = n * 4, f = v.t / v.T; this.a[o] = q[0]; this.a[o + 1] = q[1]; this.a[o + 2] = q[2]; this.a[o + 3] = v.s; this.b[o] = v.l * (0.35 + 0.65 * ss(0, 0.3, f)); this.b[o + 1] = v.w; this.b[o + 2] = v.k * ss(0, 0.22, f) * (1 - ss(0.6, 1, f)); n++; }
    this.g.instanceCount = n; this.malla.visible = n > 0; (this.g.getAttribute('va') as T.BufferAttribute).needsUpdate = true; (this.g.getAttribute('vb') as T.BufferAttribute).needsUpdate = true;
  }
  tira() { this.g.dispose(); (this.malla.material as T.Material).dispose(); this.malla.removeFromParent(); }
}
// ------------------------------------------------------------------ los dos cuervos
/** Dónde se paran mientras ese no aparezca: [a, b, alto sobre el piso, hacia dónde miran (a, b)]. El 8 es la cumbre: ahí no se van. */
const PERCHAS: Record<number, [number, number, number, number, number][]> = { 1: [[3.5, 103.4, 0, 5.3, 105.5], [7.3, 107.5, 0, 5.3, 105.5]], 2: [[57.4, 59, 0, 54, 60.6], [50.9, 58.6, 0, 54, 60.6]], 3: [[-30.4, 39.8, 0, -35, 31], [-37.8, 39.4, 0, -35, 31]], 4: [[-41.4, -5.4, 0, -39, -6.4], [-36.6, -8.6, 0, -39, -6.4]], 5: [[-23.4, -17.4, 0, -21.3, -19.3], [-19.2, -21.4, 0, -21.3, -19.3]], 6: [[12.2, -45.2, 0, 9, -47], [6.2, -44.6, 0, 9, -47]], 7: [[52.8, -11.8, 1.62, 50.9, -11.8], [47.4, -9.8, 0, 49, -11.8]], 8: [[-12.2, -126.8, 0, -10, -129.6], [-7.9, -126.4, 0, -10, -129.6]] };
interface Cuervo { c: Cuerpo; L: any; e: 'posa' | 'vuela'; t: number; T: number; p0: T.Vector3; p1: T.Vector3; n: number; giro: number; g1: number; sig: number; baja: boolean }
class Dos {
  L: Cuervo[] = []; private va = -1; private fuera = false; private t = 0;
  constructor(private g: Guion3D) { void this.arma(); }
  private async arma() { const md = await pedirModelo('cuervo'); if (!md || this.fuera) return; const V = (fichaDe('cuervo').variantes ?? []) as any[]; for (let i = 0; i < 2; i++) { const v = V[i ? 1 : 0]; let b = 1; for (const q of (v?.grupos ?? []) as number[]) b |= 1 << q; const c = new Cuerpo(md, { tipo: TIPO.cuerpo, grupos: V.length ? b >>> 0 : 0xffffffff, talla: (v?.talla ?? 1) * 1.06 }); c.o.geometry = vestida(md, 0, b); const L = { o: c.o, m: c.m, s: c.s, gs: vestida(md, 1, b), esf: c.esf }; this.g.M.escena.add(c.o); pintor().lanzan.push(L as any); c.pon('posado', 0, R() * 3, 1); this.L.push({ c, L, e: 'posa', t: 0, T: 1, p0: new T.Vector3(), p1: new T.Vector3(0, -60, 0), n: -1, giro: 0, g1: 0, sig: rnd(2, 6), baja: false }); } }
  private percha(n: number, i: number): [T.Vector3, number] { const [a, b, y, da, db] = PERCHAS[n][i], [x, z] = cel(a, b), [tx, tz] = cel(da, db); return [new T.Vector3(x, this.g.M.altura(x, z) + y + 0.03, z), Math.atan2(tx - x, tz - z)]; }
  /** `faltan`: los que todavía no encontró. Van al que le queda más cerca y lo miran. Cuando uno llega, se corren al siguiente. */
  paso(dt: number, j: Juego, faltan: number[], quietos: boolean) {
    if (!this.L.length) return; { const P = pintor().lanzan; for (const q of this.L) if (!P.includes(q.L)) P.push(q.L); } this.t += dt; const h = j.heroe, [a, b] = pant(h.x, h.y), D = (n: number) => Math.hypot(PERCHAS[n][0][0] - a, PERCHAS[n][0][1] - b); let n = this.va; if (n < 0 || (n !== 8 && !faltan.includes(n)) || (this.t > 1.5 && n !== 8 && D(n) < 4.4) || D(n) > 90) { const C = faltan.filter((e) => e !== n || D(e) > 9).sort((p, q) => D(p) - D(q)); n = b < -96 ? 8 : C[0] ?? 8; } if (n !== this.va) { const primera = this.va < 0; this.va = n; this.t = 0; this.L.forEach((q, i) => this.vuela(q, n, i, primera)); }
    this.L.forEach((q, i) => { const c = q.c, lejos = Math.hypot(c.x - h.x, c.z - h.y) > 48; c.o.visible = !lejos || q.e === 'vuela'; if (q.e === 'vuela') { q.t += dt; const f = lim(0, 1, q.t / q.T), u = f * f * (3 - 2 * f), al = Math.min(13, 4 + q.p0.distanceTo(q.p1) * 0.16), x = mz(q.p0.x, q.p1.x, u) + Math.sin(f * Math.PI * 2 + i * 2) * 2.4 * Math.sin(f * Math.PI), z = mz(q.p0.z, q.p1.z, u) + Math.cos(f * Math.PI * 2.6 + i) * 2.4 * Math.sin(f * Math.PI), y = mz(q.p0.y, q.p1.y, u) + Math.sin(Math.PI * Math.min(1, f * 1.02)) * al; const gi = Math.atan2(x - c.x, z - c.z); if (f < 0.94) q.giro += lim(-5 * dt, 5 * dt, Math.atan2(Math.sin(gi - q.giro), Math.cos(gi - q.giro))); else q.giro += lim(-6 * dt, 6 * dt, Math.atan2(Math.sin(q.g1 - q.giro), Math.cos(q.g1 - q.giro))); c.x = x; c.y = y; c.z = z; if (!q.baja && q.T - q.t < 0.55) { q.baja = true; c.pon('aterriza', 0.12, 0, 0.9); } if (f >= 1) { q.e = 'posa'; c.x = q.p1.x; c.y = q.p1.y; c.z = q.p1.z; q.giro = q.g1; c.pon('posado', 0.16, 0, 1); q.sig = rnd(3, 8); } }
      else { /* quietos: miran a donde está el otro. De a ratos te miran a ti */ const aT = Math.atan2(h.x - c.x, h.y - c.z), va = Math.sin(this.t * 0.42 + i * 1.9) > 0.35 || quietos ? aT : q.g1; q.giro += lim(-2.6 * dt, 2.6 * dt, Math.atan2(Math.sin(va - q.giro), Math.cos(va - q.giro))) * (Math.sin(this.t * 1.7 + i) > 0.2 ? 1 : 0); if ((q.sig -= dt) <= 0) { q.sig = rnd(6, 16); if (!quietos && !lejos && R() < 0.5) this.g.suena('cuervo', c.x, c.z, 0.3, 0.8 + R() * 0.14); } } c.giro = q.giro; if (c.o.visible) c.paso(dt, {}); });
  }
  private vuela(q: Cuervo, n: number, i: number, ya: boolean) { const [p, g1] = this.percha(n, i), c = q.c; q.n = n; q.p1.copy(p); q.g1 = g1; q.baja = false; if (ya) { c.x = p.x; c.y = p.y; c.z = p.z; q.giro = g1; q.e = 'posa'; return; } q.p0.set(c.x, c.y, c.z); const d = q.p0.distanceTo(p); q.e = 'vuela'; q.t = -i * 0.28; q.T = lim(2.2, 9, d / 9 + 1.2); c.pon(d > 1 ? 'volar' : 'despega', 0.1, R(), 1.05); this.g.suena('alas', c.x, c.z, 0.4, 1.1); }
  tira() { this.fuera = true; const P = pintor().lanzan; for (const q of this.L) { const i = P.indexOf(q.L); if (i >= 0) P.splice(i, 1); q.c.o.removeFromParent(); q.c.tira(); } this.L = []; }
}
// ------------------------------------------------------------------ todo junto
export interface Vida { paso(dt: number, j: Juego, e: { mira: number; hallados: number[]; fuerza: number; duerme: boolean }): void; tira(): void; nubeYa(): void; readonly hilos: T.Object3D | undefined }
export function vidaPicos(g: Guion3D): Vida {
  const M = g.M as any, H = G.__sinHilosP || !G.__picosPi1 ? null : new Hilos(), Ve = G.__sinHilosP || G.__picosPi1 ? null : new Velos(M), C = G.__sinCuervosP ? null : new Dos(g);  const nu = () => (pintor() as any).u.uNubeS?.value as T.Vector4 | undefined; let tN = rnd(16, 30), pN = -1, tO = 1, cx = 0, cz = 0; const r = comunes.uRumbo.value as T.Vector2, LARGO = 250, VEL = 9.5;
  return {
    get hilos() { return H?.malla ?? Ve?.malla; }, nubeYa() { tN = 0; },
    paso(dt, j, e) {
      const h = j.heroe, lejos = e.mira >= 0; H?.paso(dt, h.x, h.y, e.fuerza, lejos); Ve?.paso(e.fuerza); C?.paso(dt, j, [1, 2, 3, 4, 5, 6, 7].filter((n) => !e.hallados.includes(n)), lejos);
      /* la nube: cruza la montaña de punta a punta, a favor del viento, y por un rato el sol se va y todo queda azul. Arriba no: ahí el cielo está abierto */ const v = nu(); if (v && !G.__sinNubeP) { if (pN < 0) { tN -= dt; if (tN <= 0 && !lejos) { pN = 0; const de = rnd(-16, 16); cx = h.x - r.x * LARGO * 0.5 - r.y * de; cz = h.y - r.y * LARGO * 0.5 + r.x * de; } } else { pN += (dt * VEL) / LARGO; if (pN >= 1) { pN = -1; tN = rnd(44, 80); } } v.set(cx + r.x * LARGO * Math.max(0, pN), cz + r.y * LARGO * Math.max(0, pN), 1 / 34, pN < 0 || lejos ? 0 : 0.88 * ss(0, 0.08, pN) * (1 - ss(0.92, 1, pN))); }
      /* el oso respira */ if (e.duerme && (tO -= dt) <= 0) { tO = 3.5; const [a, b] = SITIOS.oso, [x, z] = cel(a, b); if (Math.hypot(x - h.x, z - h.y) < 24) for (let i = 0; i < 3; i++) M.poder?.nubes.echa({ x: x - 1.5 - i * 0.1, y: M.altura(x, z) + 0.6, z: z + 1.5 + i * 0.1, r: 0.16 + i * 0.07, dur: 1.9, cl: NUBE.vapor, k: 0.55, crece: 2, vx: -S2 * 0.3, vy: 0.3, vz: S2 * 0.5 }); }
    },
    tira() { H?.tira(); Ve?.tira(); C?.tira(); nu()?.set(0, 0, 0, 0); },
  };
}
