// El oro (29 dic 2026, Rick: «arregla de una el oro, su animación, cofres y su sonido»). Antes era una calcomanía del juego de pixel. Ahora son monedas de verdad: salen del cuerpo o del cofre, vuelan con su peso,
// rebotan, alguna rueda de canto y tiembla hasta acostarse, y se amontonan según cuánto sea (desde 450, con su copa). Brillan con la luz que tengan cerca, tiran sombra, y cada tanto a una le corre un destello.
// Al recogerlas vuelan al héroe y la cifra sube en oro. El camino de cada una es una cuenta sobre la edad del botín: en cámara lenta va lento y en pausa se queda quieto. Nada se guarda. `__oroViejo` como antes.
import * as T from 'three';
import { sumaGrupo } from '../audio/banco';
import { sonarEn, type Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import { calidad, type Lanza, type Pintor } from './luz';
import { comunes, RUIDO_GLSL, TIPO } from './materia';
import BANCO from './oro_banco.json';

const G = globalThis as any, R = Math.random, PESO = 21.5, RA = 0.2, UP = new T.Vector3(0, 1, 0);
const VERT = /* glsl */ `precision highp float; precision highp int; uniform mat4 viewMatrix, projectionMatrix; in vec3 position, normal; in vec4 iP, iQ, iE; out vec3 vN, vL; flat out float vCl, vSem, vFl;
vec3 gira(vec4 q, vec3 v) { vec3 t = 2. * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
void main() { vL = position; vN = normalize(gira(iQ, normal / max(iE.xyz, vec3(1e-3)))); vCl = iP.w; vSem = floor(iE.w) / 64.; vFl = fract(iE.w) / .98; gl_Position = projectionMatrix * viewMatrix * vec4(iP.xyz + gira(iQ, position * iE.xyz), 1.); }`;
const FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vN, vL; flat in float vCl, vSem, vFl; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${RUIDO_GLSL}
void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float r = rn3(vL * 2.7 + vSem * 43.), met = .7, asp = .2 + .22 * r, ao = 1., br = .012 + vFl * .8; vec3 col = mix(vec3(.80, .42, .085), vec3(1., .69, .25), r * .55 + .45 * step(.5, fract(vSem * 7.3)));
  if (vCl < .5) { /* la moneda: el canto en relieve y la marca acuñada, una llama partida en cruz */ float q = length(vL.xz), a = vSem * 6.283; vec2 p = mat2(cos(a), -sin(a), sin(a), cos(a)) * vL.xz; float cara = step(.45, abs(vL.y)) * step(q, .8), cz = min(max(abs(p.x) - .09, abs(p.y) - .5), max(abs(p.y - .1) - .09, abs(p.x) - .34)), m = smoothstep(.05, -.03, cz) + smoothstep(.06, .02, abs(q - .68)) * .5; col *= mix(1., .74 + .5 * m, cara); ao = mix(1., .8 + .2 * m, cara); if (q > .9) col = min(col * 1.25, vec3(1.)); }
  else if (vCl < 1.5) { col = vec3(.24, .125, .03) * (.7 + .6 * r); met = .4; asp = .55; ao = .6; br = 0.; }
  else { /* la copa: el pie, el nudo y la franja repujada */ float f = smoothstep(.03, .0, abs(vL.y - 1.12)) + smoothstep(.02, .0, abs(vL.y - 1.24)); col *= 1. - .3 * f; ao = vL.y > .8 && length(vL.xz) < .36 ? .35 : 1.; asp = .18 + .14 * r; }
  g0 = vec4(col, asp); g1 = vec4(n * .5 + .5, ao); g2 = vec4(met, 0., br, ${TIPO.pieza}. / 255.); }`;

/** Un torno con cantos vivos: perfil [radio, alto], `n` caras alrededor. */
export function torno(P: [number, number][], n: number): T.BufferGeometry {
  const p: number[] = [], no: number[] = []; for (let j = 0; j + 1 < P.length; j++) { const [r0, y0] = P[j], [r1, y1] = P[j + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y0 - y1) / l, ny = (r1 - r0) / l; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28319, b = ((i + 1) / n) * 6.28319, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), A = [ca * r0, y0, sa * r0], B = [cb * r0, y0, sb * r0], C = [cb * r1, y1, sb * r1], D = [ca * r1, y1, sa * r1], na = [ca * nr, ny, sa * nr], nb = [cb * nr, ny, sb * nr]; if (r0 > 1e-4) { p.push(...A, ...B, ...C); no.push(...na, ...nb, ...nb); } if (r1 > 1e-4) { p.push(...A, ...C, ...D); no.push(...na, ...nb, ...na); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(no), 3)); return g;
}
export const CANTO: [number, number][] = [[0, -0.6], [0.8, -0.6], [0.88, -1], [0.97, -0.9], [1, 0], [0.97, 0.9], [0.88, 1], [0.8, 0.6], [0, 0.6]].map(([r, y]) => [r, -y] as [number, number]);
const COPA: [number, number][] = [[0, 0.82], [0.3, 0.9], [0.44, 1.12], [0.5, 1.36], [0.55, 1.36], [0.5, 1.12], [0.36, 0.86], [0.1, 0.72], [0.17, 0.62], [0.17, 0.55], [0.09, 0.48], [0.09, 0.22], [0.34, 0.09], [0.42, 0.05], [0.42, 0], [0, 0]];

type P3 = [number, number, number];
interface Mon { /** de dónde sale, dónde pega primero, dónde rebota y dónde queda */ o: P3; b: P3; c: P3; f: P3; t0: number; T: number; T2: number; T3: number; eje: T.Vector3; gi: number; q0: T.Quaternion; /** cómo queda: inclinada hacia `az` */ inc: number; az: number; /** segundos rodando de canto (0: no rueda) */ dr: number; cur: number; W: number; th: number; r: number; cl: number; ex: P3; sem: number; fl: number; fin: boolean; p: T.Vector3; q: T.Quaternion; nace: boolean }
interface Monton { L: Mon[]; x: number; z: number; n: number; toca: number; sono: boolean; quieto: boolean }
interface Vuelo { m: Mon; p: T.Vector3; q: T.Quaternion; t: number; dur: number; a: P3; w: T.Vector3 }
const mz = (a: number, b: number, k: number) => a + (b - a) * k, CUANTAS = (o: number) => { const n = o < 12 ? 3 : o < 40 ? 5 : o < 90 ? 8 : o < 200 ? 13 : o < 450 ? 21 : o < 1000 ? 32 : 46; return Math.max(3, Math.round(n * (calidad.movil ? 0.5 : 1))); };

export class Oro3D {
  mallas: T.Mesh[]; L: Lanza[]; private at: T.InstancedBufferAttribute[][] = []; private topes: number[]; private esf = new T.Sphere(); private de = new Map<any, Monton>(); private camas = new Map<any, Mon[]>(); private va: Vuelo[] = []; private prox = 1; private suma = 0; private tSuma = 0; /** de qué cofre sale lo que cae ahora (cofres3d.ts) */ boca: ((x: number, z: number) => [number, number, number, number] | null) | null = null;
  constructor(public M: Mundo3D, raiz: string) {
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...comunes }, side: T.DoubleSide }), s = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT.replace('out vec3 vN, vL; flat out float vCl, vSem, vFl;', 'vec3 vN, vL; float vCl, vSem, vFl;'), fragmentShader: 'precision highp float; out vec4 o; void main() { o = vec4(1.); }', uniforms: { ...comunes }, side: T.DoubleSide, colorWrite: false }); this.topes = calidad.movil ? [300, 6] : [900, 10];
    this.mallas = [torno(CANTO, calidad.movil ? 9 : 14), torno(COPA, calidad.movil ? 9 : 14)].map((b, k) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', b.getAttribute('position')); g.setAttribute('normal', b.getAttribute('normal')); this.at.push(['iP', 'iQ', 'iE'].map((n) => { const a = new T.InstancedBufferAttribute(new Float32Array(this.topes[k] * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; })); g.instanceCount = 0; const q = new T.Mesh(g, m); q.frustumCulled = false; q.visible = false; q.userData.lanza = true; M.escena.add(q); return q; });
    this.L = this.mallas.map((o) => ({ o, m, s, esf: this.esf })) as Lanza[]; void sumaGrupo('oro3', raiz + 'sonido/oro.bin', BANCO as Record<string, number[][]>); G.__oro3 = (j: Juego, s: any) => this.recoge(j, s);
  }
  entra(p: Pintor) { p.lanzan.push(...this.L); G.__oro3 = (j: Juego, s: any) => this.recoge(j, s); }
  /** ¿Ese montón ya lo dibuja esto? (la calcomanía de antes no va) */
  tiene(s: any) { return this.de.has(s); }
  private libre() { let n = this.va.length; for (const m of this.de.values()) n += m.L.length; for (const l of this.camas.values()) n += l.length; return this.topes[0] - n; }
  private una(f: P3, op: Partial<Mon> = {}): Mon { const eje = new T.Vector3(R() - 0.5, (R() - 0.5) * 0.4, R() - 0.5).normalize(); return { o: f, b: f, c: f, f, t0: 0, T: 0.4, T2: 0.2, T3: 0.1, eje, gi: 11 + R() * 16, q0: new T.Quaternion().setFromAxisAngle(UP, R() * 6.28), inc: R() * 0.07, az: R() * 6.28, dr: 0, cur: 0, W: 0.32 + R() * 0.3, th: 0.35 + R() * 0.4, r: RA * (0.92 + R() * 0.16), cl: 0, ex: [1, 1, 1], sem: Math.floor(R() * 63), fl: 0, fin: false, p: new T.Vector3(), q: new T.Quaternion(), nace: false, ...op }; }
  /** Las monedas de un montón: el círculo de abajo primero, la cima al final. */
  private nace(s: any, j: Juego): Monton {
    const M = this.M, n = Math.max(2, Math.min(CUANTAS(s.oro), this.libre())), x = s.x, z = s.y, y = M.altura(x, z), L: Mon[] = [], gira = R() * 6.28, alto = n <= 10 ? 0 : 0.075 * Math.sqrt(n - 8), k = n > 10 ? 0.8 : 1.12, Rm = RA * k * 1.04 * Math.sqrt(n + 0.35);
    const bo = this.boca?.(x, z) ?? null, tarde = bo ? bo[3] : 0; let o: P3 | null = bo ? [bo[0], bo[1], bo[2]] : null; if (!o) { let d = 3.4, q: any = null; for (const m of j.monstruos) if (m.muerto && m.tMuerto < 0.8) { const l = Math.hypot(m.x - x, m.y - z); if (l < d) { d = l; q = m; } } o = q ? [q.x, M.altura(q.x, q.y) + 1.5 * (q.escala ?? 1), q.y] : [x, y + 1.9, z]; }
    const ruedan = Math.min(3, 1 + Math.floor(n / 14)), libre = (X: number, Z: number) => M.z.bloq[Math.floor(Z) * M.z.W + Math.floor(X)] === 0;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + gira, rr = RA * k * 1.04 * Math.sqrt(i + 0.35), u = rr / Rm; let X = x + Math.cos(a) * rr, Z = z + Math.sin(a) * rr; const sube = alto * (1 - u * u), cuesta = alto > 0 ? Math.atan((2 * alto * rr) / (Rm * Rm)) * 0.9 : 0, m = this.una([X, 0, Z]); m.az = a + (R() - 0.5) * 0.7; m.inc = cuesta + (alto > 0 ? R() * 0.3 : R() < 0.15 ? 0.42 : R() * 0.07); m.t0 = tarde + (1 - u) * (n > 10 ? 0.26 : 0.1) + R() * 0.14; m.T = 0.36 + R() * 0.14;
      let bx = mz(o[0], X, 0.74), bz = mz(o[2], Z, 0.74); const cx = mz(o[0], X, 0.94), cz = mz(o[2], Z, 0.94);
      if (i >= n - ruedan) { const l = 0.8 + R() * 0.9, w = a + (R() - 0.5) * 0.9, fx = X + Math.cos(w) * l, fz = Z + Math.sin(w) * l; if (libre(fx, fz) && libre((fx + X) / 2, (fz + Z) / 2)) { bx = X; bz = Z; m.dr = 0.55 + l * 0.32; m.cur = (R() < 0.5 ? -1 : 1) * (0.2 + R() * 0.3); X = fx; Z = fz; m.th = 1.12; m.W = 0.6 + R() * 0.25; m.inc = R() * 0.05; } }
      const alza = m.dr ? 0 : sube + (alto > 0 ? 0 : (i % 3 === 1 ? 0.035 : 0)); m.o = o; m.b = [bx, M.altura(bx, bz) + (m.dr ? 0 : alza * 0.8), bz]; m.c = [cx, M.altura(cx, cz) + alza * 0.95, cz]; m.f = [X, M.altura(X, Z) + alza, Z]; m.T2 = 0.15 + R() * 0.09; m.T3 = 0.08 + R() * 0.05; L.push(m);
    }
    if (n >= (calidad.movil ? 10 : 20)) L.push(this.una([x, y + alto * 0.28, z], { cl: 1, r: 1, ex: [Rm * 0.9, alto * 0.5, Rm * 0.9], inc: 0, t0: tarde + 0.95, T: 0, T2: 0, T3: 0, W: 0, fin: true }));
    if (s.oro >= 450 && this.cuantas(2) < this.topes[1] - 1) { const w = R() * 6.28; L.push(this.una([x + Math.cos(w) * 0.12, y + alto + 0.12, z + Math.sin(w) * 0.12], { o, b: [mz(o[0], x, 0.8), y + alto, mz(o[2], z, 0.8)], c: [x, y + alto + 0.08, z], cl: 2, r: 0.52, t0: tarde + 0.12, T: 0.5, T2: 0.22, T3: 0.12, inc: 1.05, az: w, W: 0.3, th: 1.3, gi: 7 })); }
    const viejo = s.t > 1.2 || (s.t ?? 0) === 0 && !j.monstruos.length && !o; let toca = 9; for (const m of L) { if (m.T) toca = Math.min(toca, m.t0 + m.T); } return { L, x, z, n, toca, sono: viejo, quieto: false };
  }
  private cuantas(cl: number) { let n = 0; for (const q of this.de.values()) for (const m of q.L) if (m.cl === cl) n++; return n; }
  /** Una cama de monedas quieta (lo que se ve adentro de un cofre abierto). `w` y `d` en celdas. */
  cama(id: any, x: number, y: number, z: number, giro: number, w: number, d: number, n: number) { const L: Mon[] = [], c = Math.cos(giro), s = Math.sin(giro); n = Math.min(n, this.libre()); for (let i = 0; i < n; i++) { const u = (R() + R() - 1) * 0.5 * w, v = (R() + R() - 1) * 0.5 * d, m = this.una([x + u * c + v * s, y + (i / n) * 0.1 * Math.min(1, n / 9), z - u * s + v * c], { inc: R() * 0.55 }); this.quieta(m); L.push(m); } this.camas.set(id, L); }
  /** Lo que había adentro salió: quedan dos o tres olvidadas en el fondo. */
  vacia(id: any, y: number, quedan = 2) { const L = this.camas.get(id); if (!L) return; L.length = Math.min(L.length, quedan); for (const m of L) { m.f[1] = y; m.inc = 0.1; this.quieta(m); } }
  quita(id: any) { this.camas.delete(id); }
  private e = new T.Vector3(); private k = new T.Quaternion();
  private quieta(m: Mon) { m.fin = true; m.nace = true; m.p.set(...m.f); m.p.y += m.cl === 2 ? 0.2 : 0.05 + Math.sin(m.inc) * m.r * 0.6; this.inclina(m.q, m.inc, m.az, m.sem); }
  private inclina(q: T.Quaternion, th: number, fi: number, s: number) { const l = Math.sin(th); q.setFromUnitVectors(UP, this.e.set(l * Math.cos(fi), Math.cos(th), l * Math.sin(fi))).multiply(this.k.setFromAxisAngle(UP, s)); }
  /** Dónde está una moneda a los `t` segundos de caer. */
  private pose(m: Mon, t: number) {
    let u = t - m.t0; if (u <= 0) { m.nace = false; return; } m.nace = true; if (m.cl === 1) { this.quieta(m); return; }
    const salto = (a: P3, b: P3, v: number, T0: number, sube?: number) => { const vy = sube === undefined ? (b[1] - a[1] + (PESO * T0 * T0) / 2) / T0 : 0, s = v * T0; m.p.set(mz(a[0], b[0], v), sube === undefined ? a[1] + vy * s - (PESO * s * s) / 2 : mz(a[1], b[1], v) + 4 * sube * v * (1 - v), mz(a[2], b[2], v)); };
    const gira = (w: number) => m.q.setFromAxisAngle(m.eje, w).multiply(m.q0);
    if (u < m.T) { salto(m.o, m.b, u / m.T, m.T); gira(m.gi * u); m.p.y += 0.06; return; } u -= m.T;
    if (m.dr) { // de canto: rueda en curva, cada vez más despacio y más echada
      if (u < m.dr) { const v = u / m.dr, s = 1 - (1 - v) * (1 - v), dx = m.f[0] - m.b[0], dz = m.f[2] - m.b[2], l = Math.hypot(dx, dz), k = Math.sin(s * Math.PI) * m.cur, x = m.b[0] + dx * s - dz * k, z = m.b[2] + dz * s + dx * k, kd = Math.cos(s * Math.PI) * Math.PI * m.cur, vx = dx - dz * kd, vz = dz + dx * kd, ang = Math.atan2(vx, -vz) + (m.cur > 0 ? Math.PI : 0), echa = 0.12 + 0.34 * v * v; m.p.set(x, this.M.altura(x, z) + m.r * Math.cos(echa) + 0.02 + Math.max(0, 0.16 * Math.sin(Math.min(1, u / 0.16) * Math.PI)), z); const giro = ((s * l) / m.r) * (m.cur > 0 ? 1 : -1); const n = Math.PI / 2 - echa; this.inclina(m.q, n, ang, giro); m.az = ang; m.eje.x = giro; return; }
      u -= m.dr; if (u < m.W) { const v = u / m.W, th = m.th * Math.pow(1 - v, 0.62), fi = m.az + 15 * m.W * (v + 1.7 * v * v * v); m.p.set(m.f[0], m.f[1] + m.r * Math.sin(th) + 0.04, m.f[2]); this.inclina(m.q, th, fi, m.eje.x - fi + m.az); return; } this.quieta(m); return;
    }
    if (u < m.T2) { salto(m.b, m.c, u / m.T2, m.T2, (PESO * m.T2 * m.T2) / 8); gira(m.gi * m.T + m.gi * 0.55 * u); m.p.y += 0.06; return; } u -= m.T2; const w1 = m.gi * m.T + m.gi * 0.55 * m.T2;
    if (u < m.T3) { const v = u / m.T3; salto(m.c, m.f, v, m.T3, (PESO * m.T3 * m.T3) / 8); gira(w1); this.inclina(this.kq, m.th, m.az, m.sem); m.q.slerp(this.kq, v); m.p.y += 0.06 + m.r * Math.sin(m.th) * v * 0.8; return; } u -= m.T3;
    if (u < m.W) { const v = u / m.W, th = Math.max(m.inc, m.th * Math.pow(1 - v, 0.62)), fi = m.az + 13 * m.W * (v + 1.5 * v * v * v) * (m.cl === 2 ? 0.1 : 1); m.p.set(m.f[0], m.f[1] + (m.cl === 2 ? 0.2 : m.r * Math.sin(Math.max(0, th - m.inc)) * 0.9 + 0.05 + Math.sin(m.inc) * m.r * 0.6), m.f[2]); this.inclina(m.q, th, mz(fi, m.az, v > 0.7 ? (v - 0.7) / 0.3 : 0), m.sem); return; }
    this.quieta(m);
  }
  private kq = new T.Quaternion();
  /** Se recogió: vuelan al pecho del héroe, una detrás de otra. */
  private recoge(j: Juego, s: any): boolean {
    const q = this.de.get(s); if (!q || G.__oroViejo) return false; this.de.delete(s); let i = 0; for (const m of q.L) { if (m.cl === 1) continue; if (!m.nace) { m.nace = true; m.p.set(...m.o); } const a = R() * 6.28; this.va.push({ m, p: m.p.clone(), q: m.q.clone(), t: -Math.min(0.24, i++ * (q.n > 14 ? 0.009 : 0.022)), dur: 0.3 + R() * 0.13, a: [Math.cos(a) * 0.9, 1.1 + R() * 1.3, Math.sin(a) * 0.9], w: new T.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize() }); /* (un eje nuevo: el suyo guarda cuánto rodó, y sin medir uno las agrandaba) */ }
    this.suma += s.oro; this.tSuma = 0.24; sonarEn(j, q.n >= (calidad.movil ? 10 : 20) ? 'oro3_junta_mucho' : 'oro3_junta', j.heroe.x, j.heroe.y, 1); return true;
  }
  paso(dt: number, j: Juego) {
    const M = this.M, h = j.heroe, viejo = !!G.__oroViejo, vivos = new Set<any>();
    if (!viejo) for (const s of j.suelo as any[]) { if (!s.oro) continue; const d = Math.abs(s.x - h.x) + Math.abs(s.y - h.y); if (d > (this.de.has(s) ? 52 : 44)) continue; vivos.add(s); let q = this.de.get(s); if (!q) this.de.set(s, (q = this.nace(s, j))); if (q.quieto) continue; let hay = false; for (const m of q.L) if (!m.fin || m.cl === 1) { this.pose(m, s.t); if (!m.fin || !m.nace) hay = true; } q.quieto = !hay; if (!q.sono && s.t >= q.toca) { q.sono = true; sonarEn(j, q.n >= (calidad.movil ? 7 : 13) ? 'oro3_lluvia' : 'oro3_cae', q.x, q.z, 0.95); } }
    for (const s of this.de.keys()) if (!vivos.has(s)) this.de.delete(s);
    // las que van al héroe
    if (this.va.length) { const y = M.altura(h.x, h.y) + 1.9; let k = 0; for (const v of this.va) { v.t += dt; const u = v.t / v.dur; if (u >= 1) { if (R() < 0.5) M.motas.echa({ x: h.x + (R() - 0.5) * 0.5, y: y + (R() - 0.5) * 0.7, z: h.y + (R() - 0.5) * 0.5, vx: (R() - 0.5) * 2, vy: 1.5 + R() * 2, vz: (R() - 0.5) * 2, dur: 0.3 + R() * 0.3, r: 7, g: 4.6, b: 1.2, ta: 0.026, gr: 3 }); continue; } if (u > 0) { const e = u * u * (3 - 2 * u), g = 1 - e; v.m.p.set(v.p.x * g * g + 2 * (v.p.x + v.a[0]) * g * e + h.x * e * e, v.p.y * g * g + 2 * (v.p.y + v.a[1]) * g * e + y * e * e, v.p.z * g * g + 2 * (v.p.z + v.a[2]) * g * e + h.y * e * e); v.m.q.setFromAxisAngle(v.w, v.t * 21).multiply(v.q); v.m.fl = 0.3 * e; } this.va[k++] = v; } this.va.length = k; if (!k) M.luz(h.x, y, h.y, 5.5, [7, 4.4, 1.1], 0.3); }
    if (this.suma && (this.tSuma -= dt) <= 0) { j.numeros.push({ x: h.x, y: h.y, z: 74 * ((h as any).escala ?? 1), txt: '+' + this.suma, color: '#ffd45a', t: 0 } as any); this.suma = 0; }
    // cada tanto, a una le corre un destello
    this.prox -= dt; if (this.prox <= 0) { this.prox = 0.45 + R() * 1.3; const Q = [...this.de.values()].filter((q) => q.quieto && Math.hypot(q.x - h.x, q.z - h.y) < 18); if (Q.length) { const q = Q[Math.floor(R() * Q.length)], m = q.L[Math.floor(R() * q.L.length)]; if (m.cl !== 1) { m.fl = 1; M.motas.echa({ x: m.p.x, y: m.p.y + 0.1, z: m.p.z, dur: 0.34, r: 16, g: 11, b: 4.4, ta: 0.05, gr: 0, roce: 0 }); M.motas.echa({ x: m.p.x, y: m.p.y + 0.1, z: m.p.z, vy: 0.5, dur: 0.5, r: 7, g: 4.6, b: 1.4, ta: 0.022, gr: 0, roce: 0 }); } if (this.prox > 1 && q.n > 12) this.prox *= 0.5; } }
    this.sube(dt);
  }
  private sube(dt: number) {
    const n = [0, 0], mn = new T.Vector3(1e9, 1e9, 1e9), mx = new T.Vector3(-1e9, -1e9, -1e9); const pon = (m: Mon, k = 1) => { if (m.fl > 0) m.fl = Math.max(0, m.fl - dt * 3.2); if (!m.nace) return; const g = m.cl === 2 ? 1 : 0; if (n[g] >= this.topes[g]) return; const i = n[g]++ * 4, [P, Q, S] = this.at[g].map((a) => a.array as Float32Array), r = m.r * k; P[i] = m.p.x; P[i + 1] = m.p.y; P[i + 2] = m.p.z; P[i + 3] = m.cl; Q[i] = m.q.x; Q[i + 1] = m.q.y; Q[i + 2] = m.q.z; Q[i + 3] = m.q.w; S[i] = r * m.ex[0]; S[i + 1] = m.cl === 0 ? r * 0.19 : r * m.ex[1]; S[i + 2] = r * m.ex[2]; S[i + 3] = m.sem + Math.min(1, m.fl) * 0.98; mn.min(this.e.copy(m.p).addScalar(-0.6)); mx.max(this.e.copy(m.p).addScalar(0.8)); };
    for (const q of this.de.values()) for (const m of q.L) pon(m); for (const l of this.camas.values()) for (const m of l) pon(m); for (const v of this.va) pon(v.m, 1 - 0.55 * Math.max(0, (v.t / v.dur - 0.7) / 0.3));
    this.mallas.forEach((q, f) => { (q.geometry as T.InstancedBufferGeometry).instanceCount = n[f]; q.visible = n[f] > 0; for (const a of this.at[f]) { a.clearUpdateRanges(); a.addUpdateRange(0, n[f] * 4); a.needsUpdate = true; } }); if (n[0] + n[1]) { this.esf.center.addVectors(mn, mx).multiplyScalar(0.5); this.esf.radius = mn.distanceTo(mx) * 0.5 + 0.3; }
  }
  tira() { for (const m of this.mallas) { this.M.escena.remove(m); m.geometry.dispose(); } ((this.L[0] as any).m as T.Material).dispose(); (this.L[0] as any).s.dispose(); this.de.clear(); this.camas.clear(); this.va.length = 0; if (G.__oro3) G.__oro3 = undefined; }
}
