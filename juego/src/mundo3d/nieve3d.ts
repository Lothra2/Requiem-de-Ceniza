// El invierno de Hrimgard (acto 4): lo que hace que una tierra esté nevada y viva. Las huellas de todos, que se quedan (rastro3d.ts); los copos; la nieve que el viento corre a ras del piso y la que se vuela de los filos; lo que se derrite
// alrededor de cada fuego; la que se junta en los hombros del que se queda quieto y va tapando a los muertos; y el aliento de los que respiran.
// Cómo es cada tierra lo dice su tema (`nieve`, temas3d.ts) y su plano (`extra.nieve`: lo mismo, para cambiar algo; `extra.rastros`: lo caminado antes de que llegues). Cómo se ve, nieve_glsl.ts.
import * as T from 'three';
import type { Juego } from '../juego/mundo';
import type { Actor, Suceso } from './actores';
import type { Mundo3D } from './escena3d';
import { Velos } from './desierto3d';
import { calidad, type Pintor } from './luz';
import { comunes } from './materia';
import { PISA, Rastro } from './rastro3d';
import type { DeNieve, Tema3D } from './temas3d';
import { NUBE, polvoCl } from './volumen';

const G = globalThis as any, lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), RAD = Math.PI / 180, R = Math.random, rnd = (a: number, b: number) => a + (b - a) * R();

/** Quién echa vapor por la boca con este frío, y de qué hueso le sale. (No contárselo a Rick: los muertos no respiran. El que juega tampoco, ni el niño de la nieve. Nadie lo dice nunca; ver «El aliento» en notas/acto4_3d.md.) */
const VIVO = /^(bandido|saqueador|ballestero|lobo|oso|jabali|perro|thor|trol|cazacabezas|rata|cultista|guardia_corrupto)/, SIN = /nino_nieve|fantasma|espectro|aparec|recuerdo|estatua/;
export function respira(a: Actor): string | null { const e = a.e as any; if (a.muerto || e.d || SIN.test(a.id)) return null; if (e.tipo === 'monstruo' ? !VIVO.test(a.id) : !(e.tipo === 'npc' || e.vecino || VIVO.test(a.id))) return null; const ix = a.c.md.ix; for (const h of ['quijada', 'Head', 'cabeza', 'hocico']) if (ix.has(h)) return h; return null; }

// ------------------------------------------------------------------ los copos
/** Caen lentos y cada uno a su modo: los chicos derechos, los grandes meciéndose. Una sola llamada, y los mueve la tarjeta. */
export class Copos {
  malla: T.Mesh; u: Record<string, { value: any }>; n: number;
  constructor() {
    const n = (this.n = calidad.movil ? 420 : calidad.puede ? 2200 : 1300), g = new T.InstancedBufferGeometry(), s = new Float32Array(n * 4); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (let i = 0; i < n * 4; i++) s[i] = Math.abs((Math.sin(i * 91.7 + 47.3) * 43758.5453) % 1); g.setAttribute('semilla', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
    this.u = { uT: comunes.uT, uRumbo: comunes.uRumbo, uCaja: { value: new T.Vector4(0, 0, 0, 27) }, uCae: { value: 1 }, uFz: { value: 0.3 }, uTono: { value: new T.Color(0.5, 0.6, 0.72) }, uHe: { value: new T.Vector4(0, 0, 0, 0) }, uOlaV: comunes.uOlaV, uOlaD: comunes.uOlaD, uAlza: comunes.uAlza };
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform vec4 uCaja, uHe, uOlaV, uOlaD, uAlza; uniform vec2 uRumbo; uniform float uT, uCae, uFz; in vec3 position; in vec4 semilla; out vec2 vP; out float vA; out float vC;
void main() { vP = position.xy; if (semilla.w > uCae) { gl_Position = vec4(2., 2., 2., 1.); return; } float L = uCaja.w, g = step(.94, fract(semilla.w * 17.3)), vel = mix(1.3, 3.1, fract(semilla.w * 7.7)) * (1. - .35 * g), alto = 17.; float y = alto - mod(uT * vel + semilla.z * alto, alto);
  vec2 me = vec2(sin(uT * (.7 + semilla.x) + semilla.y * 41.), cos(uT * (.6 + semilla.y) + semilla.x * 37.)) * (.28 + .5 * g); vec2 dr = uRumbo * (uT * (.7 + uFz * 7. * (.55 + .9 * fract(semilla.w * 3.1))) - (alto - y) * .0);
  vec2 p = mod(semilla.xy * 2. * L + dr + me - uCaja.xz + L, 2. * L) - L + uCaja.xz; vec3 w = vec3(p.x, uCaja.y + y - 3., p.y); vec3 Rr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Uu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float ta = mix(.030, .058, fract(semilla.w * 5.9)) * (1. + 1.5 * g); vec2 q = position.xy * ta; q.x += q.y * uFz * .5; if (uOlaV.w != 0.) { /* (la voz del berserker) */ vec2 g = w.xz - uOlaV.xy; float r = length(g), x = (r - uOlaV.z) * .6; w.xz += g / (r + .05) * uOlaV.w * (uOlaD.z > 0. ? mix(1., smoothstep(-.25, .75, dot(g, uOlaD.xy) / (r + .05)), uOlaD.z) : 1.) * exp(-x * x) * 1.3; } if (uAlza.w > 0.) w.y += uAlza.w * .6 * (1. - smoothstep(uAlza.z * .35, uAlza.z, length(w.xz - uAlza.xy)));
  vA = smoothstep(0., 1.4, y) * smoothstep(alto, alto - 3., y) * (g > .5 ? .5 : .88); vec3 d = w - uHe.xyz; vC = uHe.w / (1. + dot(d, d) * .09); gl_Position = projectionMatrix * viewMatrix * vec4(w + Rr * q.x + Uu * q.y, 1.); }`,
      fragmentShader: /* glsl */ `precision highp float; in vec2 vP; in float vA; in float vC; uniform vec3 uTono; layout(location = 0) out vec4 o; void main() { float r = dot(vP, vP), a = vA * smoothstep(1.1, .35, r); if (a < .03) discard; o = vec4((uTono + vec3(1., .78, .5) * vC) * a, a); }` });
    this.malla = new T.Mesh(g, m); this.malla.frustumCulled = false; this.malla.renderOrder = 8;
  }
  tira() { this.malla.geometry.dispose(); (this.malla.material as T.Material).dispose(); }
}

// ------------------------------------------------------------------ todo junto
/** Lo que alguien caminó antes: por dónde, con qué pie, cada cuánto y cuánto pesa. `donde` a una se le puede decir que no (el viento ya la borró). */
export interface Caminata { /** por dónde va, en celdas */ por: [number, number][]; /** de quién es el pie (PISA) */ forma?: number; /** medio ancho y medio largo del pie */ an?: number; la?: number; /** lo que avanza cada paso y lo que separa los pies */ paso?: number; abre?: number; /** cuánto hunde (0 a 1) */ hondo?: number; /** camina para atrás */ alreves?: boolean; /** se tambalea */ borracho?: number; semilla?: number }

/** `__huellasParejas`, antes de cargar: todos los pasos iguales, como antes. */ const PAREJAS = !!(globalThis as any).__huellasParejas, mz2 = (a: number, b: number, t: number) => a + (b - a) * t, suave = (x: number, y: number) => { const h = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mz2(mz2(h(i, j), h(i + 1, j), a), mz2(h(i, j + 1), h(i + 1, j + 1), a), b); };

export class Nieve3D {
  rastro: Rastro; copos = new Copos(); velos = new Velos(); rv = new T.Vector2(1, 0); /** cuánto sopla ahora (1 lo de siempre) */ fuerza = 1; /** cuánta cae ahora */ cae: number; racha = 0; private P: Pintor | null = null; private d: DeNieve; private hombros = new WeakMap<Actor, number>(); private soplo = new WeakMap<Actor, number>(); private dado = 0; private bits = 0; private hiela = 0; private derretido = false;
  constructor(public M: Mundo3D, p: Pintor, T3: Tema3D, extra: Record<string, any>) {
    this.d = { ...T3.nieve!, ...(extra.nieve ?? {}) }; const d = this.d, a = d.viento * RAD; this.rv.set(Math.cos(a), Math.sin(a)); M.rumboViento = [this.rv.x, this.rv.y]; this.cae = d.cae ?? 0.5; for (const c of d.capas) this.bits |= 1 << c; for (const c of d.hielo ?? []) this.hiela |= 1 << c; this.rastro = new Rastro(M.z.id);
    (extra.rastros as Caminata[] | undefined)?.length && this.rastro.siembra('plano', () => { for (const c of extra.rastros as Caminata[]) this.camina(c); }); void p;
  }
  /** Deja en la nieve lo que alguien caminó. */
  camina(c: Caminata): void {
    let s = (c.semilla ?? 7) * 9301; const az = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }, P = c.por, paso = c.paso ?? 0.78, abre = c.abre ?? 0.13, bo = c.borracho ?? 0.05; let resto = 0, lado = 1;
    for (let i = 0; i + 1 < P.length; i++) { const [x0, z0] = P[i], [x1, z1] = P[i + 1], l = Math.hypot(x1 - x0, z1 - z0); if (l < 1e-6) continue; const ux = (x1 - x0) / l, uz = (z1 - z0) / l; for (let d = resto, n = 0; d < l; n++) { const q = (az() - 0.5) * 2 * bo, x = x0 + ux * d - uz * (abre * lado + q), z = z0 + uz * d + ux * (abre * lado + q), gi = Math.atan2(ux, uz) + (c.alreves ? Math.PI : 0), fo = c.forma ?? PISA.bota;
      if (PAREJAS) { this.rastro.pon(x, z, gi + (az() - 0.5) * 0.24, c.an ?? 0.115, c.la ?? 0.215, (c.hondo ?? 0.8) * (0.86 + az() * 0.2), fo); d += paso; }
      else { /* ningún paso es igual a otro: uno largo y uno corto, el talón que arrastra, el que se hundió hasta la canilla y el que apenas marcó; y a trechos el viento ya rellenó casi todo */ const ho = (c.hondo ?? 0.8) * mz2(0.52, 1, suave(x * 0.13 + z * 0.09 + (c.semilla ?? 7), z * 0.11 - x * 0.07)) * (0.74 + az() * 0.42), bota = fo === PISA.bota, e = 0.86 + az() * 0.3; this.rastro.pon(x, z, gi + lado * (bota ? 0.13 : 0) + (az() - 0.5) * 0.44, (c.an ?? 0.115) * (0.9 + az() * 0.24), (c.la ?? 0.215) * e, ho, fo); if (bota && !c.alreves && az() < 0.3) { const a = 0.24 + az() * 0.2; this.rastro.pon(x - ux * a, z - uz * a, gi + (az() - 0.5) * 0.5, (c.an ?? 0.115) * 0.62, (c.la ?? 0.215) * (0.7 + az() * 0.6), ho * 0.42, PISA.surco); } d += paso * (0.8 + az() * 0.4); }
      lado = -lado; resto = d - l; } resto = Math.max(0, resto % paso); }
  }
  entra(p: Pintor) { this.P = p; this.M.luzDia = this.d.mia ?? 0.42; /* (la nieve devuelve la luz que uno lleva: con la de siempre quedaba un charco blanco alrededor) */ p.humo.add(this.velos.malla, this.copos.malla); comunes.uRumbo.value.copy(this.rv); comunes.uHuella.value = this.rastro.rt.texture; polvoCl.value.set(0.30, 0.345, 0.40); this.rastro.olvida(); this.pone(); }
  sale() { comunes.uNieve.value.set(0, 0, 0, 0); comunes.uNieveB.value.set(0, 0, 0, 1); comunes.uNevada.value.set(0, 0.5, 0, 0); comunes.uHuella.value = null; polvoCl.value.set(0.16, 0.125, 0.09); }
  private pone() { const d = this.d; comunes.uNieve.value.set(this.bits, d.placas ?? 0.3, d.destella ?? 0.5, G.__sinHuellas ? 0 : 1); comunes.uNieveB.value.set(d.bajo, (d.corre ?? 0.5) * (0.5 + 0.7 * this.racha) * this.fuerza, this.hiela, d.adentro ?? 1); comunes.uNevada.value.set(G.__sinNevada ? 0 : d.posa ?? 0.9, d.desde ?? 0.46, d.pega ?? 0.5, 0); }
  /** ¿Hay nieve en este punto? (de 0 a 1, sin contar lo derretido) */
  hay(x: number, z: number): number { let s = 0; for (const c of this.d.capas) s += this.M.t.peso(x, z, c); return s; }
  enNieve(x: number, z: number): boolean { return this.hay(x, z) > 0.3 && this.M.altura(x, z) - this.M.t.altura(x, z) < 0.06; }
  /** Una marca a mano (un golpe, un arrastre, lo que sale de abajo). */ marca(x: number, z: number, giro: number, an: number, la: number, f = 1, forma: number = PISA.surco) { if (this.enNieve(x, z)) this.rastro.pon(x, z, giro, an, la, f, forma); }
  /** Salta nieve de un sitio. */
  salpica(x: number, z: number, n: number, v: number, dx = 0, dz = 0) { const M = this.M, y = M.altura(x, z); for (let i = 0, N = Math.ceil(n * (calidad.movil ? 0.5 : 1)); i < N; i++) { const a = R() * 6.283, u = v * rnd(0.3, 1); M.motas.echa({ x: x + Math.cos(a) * 0.08, y: y + 0.05, z: z + Math.sin(a) * 0.08, vx: Math.cos(a) * u * 0.6 + dx, vy: u * rnd(0.7, 1.5), vz: Math.sin(a) * u * 0.6 + dz, dur: rnd(0.35, 0.75), r: 0.62, g: 0.69, b: 0.78, ta: rnd(0.018, 0.036), gr: 7, roce: 1.4, rebota: 0 }); } }
  suceso(s: Suceso) {
    if (!this.enNieve(s.x, s.z)) return; const a = s.a, ta = a.c.md.alto * a.c.talla, g = a.giro;
    if (s.tipo === 'pisa') { const la = s.x > a.x ? 1 : -1, bes = !!(a as any).bestia || /lobo|perro|thor|escarabajo|chacal|necrofago|oso|jabali/.test(a.id), ni = /nino/.test(a.id), pe = /zuna|jabali|cabra|ciervo/.test(a.id), ab = 0.1 * ta, x = a.x + Math.cos(g) * la * ab, z = a.z - Math.sin(g) * la * ab; this.rastro.pon(x, z, g + rnd(-0.06, 0.06), bes ? 0.15 * ta : 0.112 * ta, bes ? 0.17 * ta : 0.215 * ta, (ni ? 0.22 : 0.62 + 0.38 * s.f) * (bes ? 0.85 : 1), pe ? PISA.pezuna : bes ? PISA.pata : ni ? PISA.pie : PISA.bota); if (!ni && (a.v > 2.6 || s.f > 0.9)) this.salpica(x, z, 1 + 3 * s.f, 0.8 + 0.9 * s.f, Math.sin(g) * 0.5, Math.cos(g) * 0.5); }
    else if (s.tipo === 'cae') { this.rastro.pon(s.x, s.z, g, 0.42 * ta, 0.62 * ta, 0.9, PISA.surco); this.salpica(s.x, s.z, 16, 1.9); this.P && this.M.poder?.nubes.echa({ x: s.x, y: this.M.altura(s.x, s.z) + 0.3, z: s.z, r: 0.5 * ta, dur: 1.1, cl: NUBE.polvo, k: 0.7, crece: 1.5, vy: 0.5 }); }
  }
  /** Alrededor de cada fuego no hay nieve: piso mojado, y el borde en aguanieve. Una vez, con los fuegos del mapa. */
  private derrite() { if (this.derretido || !this.M.estado) return; this.derretido = true; const E = this.M.estado as any; for (const f of this.M.pz.focos as { x: number; z: number; r?: number }[]) if (this.hay(f.x, f.z) > 0.2) { const r = lim(1.1, 3.4, (f.r ?? 8) * 0.26); E.marchita(f.x, f.z, r, 1); E.marchita(f.x + rnd(-0.4, 0.4) * r, f.z + rnd(-0.4, 0.4) * r, r * 0.8, 0.9); for (const q of this.M.pz.puestas) if (Math.hypot(q.x - f.x, q.z - f.z) < 1.1) this.M.pz.pon(q.n, 3, 0.4); } }
  paso(dt: number, j: Juego) {
    const p = this.P; if (!p) return; const M = this.M, H = j.heroe, t = M.tiempo, d = this.d; this.derrite(); this.racha = lim(0, 1.2, (Math.sin(t * 0.31) * 0.6 + Math.sin(t * 0.77 + 1.3) * 0.4) * 0.7 + 0.35); M.fuerzaViento = this.fuerza * (0.8 + 0.5 * this.racha); this.pone(); this.rastro.paso(p.r, H.x, H.y);
    const y = M.altura(H.x, H.y), u = this.copos.u, A = p.amb; (u.uCaja.value as T.Vector4).set(H.x, y, H.y, calidad.movil ? 20 : Math.max(24, M.w / 26)); u.uCae.value = G.__sinCopos ? 0 : lim(0, 1, this.cae); u.uFz.value = lim(0, 2, (d.corre ?? 0.5) * this.fuerza * (0.35 + 0.6 * this.racha)); (u.uTono.value as T.Color).setRGB(0.10 + A.cielo.r * 1.1 + A.lunaC.r * 0.13, 0.12 + A.cielo.g * 1.1 + A.lunaC.g * 0.13, 0.15 + A.cielo.b * 1.1 + A.lunaC.b * 0.13); (u.uHe.value as T.Vector4).set(H.x, y + 1.4, H.y, 0.34 * M.luzDia);
    (this.velos.u.uC.value as T.Color).setRGB(0.14 + A.cielo.r * 0.9 + A.lunaC.r * 0.10, 0.17 + A.cielo.g * 0.9 + A.lunaC.g * 0.10, 0.21 + A.cielo.b * 0.9 + A.lunaC.b * 0.10); this.velos.paso(dt, M, H, this.rv, this.racha * (d.corre ?? 0.5) * this.fuerza, Math.max(16, M.w / 34), lim(0, 1, (this.fuerza - 1.4) * 0.5));
    // los hombros: al que se queda quieto se le va juntando, y la pierde al moverse. A los muertos los va tapando
    for (const a of M.actores.values()) { const U = (a.c.u as any).uNevado; if (!U) continue; const k0 = this.hombros.get(a) ?? (a.muerto ? 0.3 : a.v < 0.1 && a.e.tipo === 'monstruo' ? 0.62 : 0), he = (a.e as any) === H, tope = a.muerto ? 1 : he ? 0.42 : 0.66, k = lim(0, tope, k0 + (a.muerto ? dt / 70 : a.v < 0.12 ? (dt / 55) * (0.3 + this.cae) : -dt * (0.25 + a.v * 0.22))); this.hombros.set(a, k); U.value = k;
      const dx = a.x - H.x, dz = a.z - H.y; if (dx * dx + dz * dz > (calidad.movil ? 196 : 620)) continue; const q = (this.soplo.get(a) ?? R() * 3) - dt * (1 + lim(0, 1.4, a.v * 0.3)); if (q > 0) { this.soplo.set(a, q); continue; } this.soplo.set(a, rnd(2.5, 3.5)); const h = respira(a); if (!h || G.__sinAliento) continue; const b = a.c.hueso(h), s = a.c.talla * Math.min(1.5, a.c.md.alto / 1.8), sx = Math.sin(a.giro), cz = Math.cos(a.giro); for (let i = 0; i < 2; i++) M.poder?.nubes.echa({ x: b.x + sx * 0.22 * s, y: b.y + 0.02, z: b.z + cz * 0.22 * s, r: (0.10 + 0.05 * i) * s, dur: 1.25 + 0.3 * i, cl: NUBE.vapor, k: 0.62, crece: 2.3, vx: sx * (0.62 - 0.16 * i) + this.rv.x * 0.34 * this.fuerza, vy: 0.11, vz: cz * (0.62 - 0.16 * i) + this.rv.y * 0.34 * this.fuerza, lento: 1.1 } as any); }
    // de los filos se vuela: donde la cuesta cae a favor del viento
    this.dado -= dt; if (this.dado <= 0) { this.dado = calidad.movil ? 0.2 : 0.07; for (let i = 0; i < 3; i++) { const x = H.x + (R() - 0.5) * 50, z = H.y + (R() - 0.5) * 50, h0 = M.t.altura(x, z), h1 = M.t.altura(x + this.rv.x * 1.2, z + this.rv.y * 1.2), h2 = M.t.altura(x - this.rv.x * 1.2, z - this.rv.y * 1.2); if (h0 - h1 > 0.35 && h0 > h2 - 0.15 && this.hay(x, z) > 0.3) for (let e = 0; e < 3; e++) M.motas.echa({ x: x + rnd(-0.3, 0.3), y: h0 + 0.05, z: z + rnd(-0.3, 0.3), vx: this.rv.x * rnd(3, 6), vy: rnd(0.3, 1.1), vz: this.rv.y * rnd(3, 6), dur: rnd(0.6, 1.2), r: 0.55, g: 0.62, b: 0.72, ta: rnd(0.016, 0.03), gr: 1.2, roce: 0.3, rebota: 0 }); } }
  }
  tira() { this.sale(); this.rastro.tira(); this.velos.tira(); this.copos.tira(); }
}
