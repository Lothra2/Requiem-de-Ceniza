// Sentarse (2 ene 2027): el verbo del acto 4 es quedarse, y el que se queda junto a un banco se sienta. No sale ningún letrero: se sienta solo cuando uno se queda quieto a menos de un paso mirándolo, o al tocarlo. Con enemigos que ya lo vieron, no.
//   - **Arrimarse**: da los pasos que hagan falta y se da vuelta, cada pie clavado en el mundo hasta que le toca (`Pasos`). Después `sentarse`, `sentado` (un bucle) y `pararse`, que son de cada héroe (herramientas/acto3d/cuerpos/sentarse_como.py) y vienen sueltos en cuerpos/sentarse/<heroe>.bin.
//   - **Nunca frena al que juega**: la lógica no se entera. Si toca para andar, el héroe ya se está yendo mientras se endereza.
//   - **El alto del asiento es un número** (metros): la cadera baja o sube lo que falte, las rodillas se acomodan y los pies no se mueven (`ajusta`). Lo que está apoyado en el piso (la espada, el hacha) se inclina hasta que la punta toca, mida lo que mida.
//   - Sentado la vida vuelve un poco más rápido, la cámara baja despacio y se queda, Thor viene y le apoya la cabeza en la rodilla (thor_rodilla.ts), y al rato se oye algo del sitio que de pie no se oye (sentarse_oye.ts).
// Quién lo usa: `M.asientos.pon({ id, x, z, giro, alto, fondo })` desde el guion de una tierra (el Fortín), o solos los bancos y poyos que miran a un fuego (`BUSCA`). Un trono es lo mismo con `trono: true`: los pies no llegan al piso. `__deSiempreDePie` lo apaga todo.
import { Sonido } from '../audio/sonido';
import type { Juego, Monstruo } from '../juego/mundo';
import type { Actor, Suceso } from './actores';
import type { Clip, Cuerpo, Modelo } from './cuerpo';
import type { Mundo3D } from './escena3d';
import { guardiaDe } from './guardia3d';
import { METRO } from './medidas';
import { SIENTA, type Apoyo3 } from './sentarse_que';
import { sienta as thorSeArrima, suelta as thorSeVa } from './thor_rodilla';
import { oye } from './sentarse_oye';

const G = globalThis as any, TAU = Math.PI * 2, lim = (a: number, b: number, x: number) => (x < a ? a : x > b ? b : x), sua = (x: number) => { x = lim(0, 1, x); return x * x * (3 - 2 * x); }, ss = (a: number, b: number, x: number) => sua((x - a) / (b - a)), vuelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
type A = Float32Array;
export interface Asiento {
  id: string; /** el medio del asiento, en celdas */ x: number; z: number; /** hacia dónde mira el que se sienta */ giro: number; /** su alto sobre el piso de adelante, en metros */ alto: number; /** del medio al borde de adelante, en celdas */ fondo: number; /** la mitad de lo ancho, en celdas */ ancho?: number; /** de alguien dos veces y media más grande */ trono?: boolean;
  /** ¿se puede ahora? */ si?: (j: Juego) => boolean; /** uno se sentó (true) o se paró */ al?: (sentado: boolean, j: Juego) => void; /** de qué está hecho, para lo que suena */ de?: 'madera' | 'piedra' | 'barro'; /** lo encontró solo: hay un fuego al que mirar */ solo?: boolean;
}
// ------------------------------------------------------------------ los movimientos, sueltos
interface Suelto extends Clip { /** cuánto del alto del asiento lleva la cadera, por cuadro: 0 parado, 1 sentado */ asi: Float32Array }
const SUELTOS = new Map<string, { L: Map<string, { n: string; d: number; f: number; c: number; b: boolean; e: Record<string, number>; r: number; va: number[]; fijo: number; q: number; p?: [string, number][] }>; H: string[]; B: ArrayBuffer; b0: number } | null>(), PIDE = new Map<string, Promise<void>>();
/** Los trae una sola vez (unos 200 KB por héroe) y se los suma a su cuerpo. */
export function trae(id: string, raiz: string): Promise<void> {
  let p = PIDE.get(id); if (!p) PIDE.set(id, (p = fetch(`${raiz}sentarse/${id}.bin`).then(async (r) => { if (!r.ok) throw new Error(String(r.status)); const b = await r.arrayBuffer(), dv = new DataView(b); if (dv.getUint32(0, true) !== 0x31443353) throw new Error('no es un archivo de sentarse'); const n = dv.getUint32(4, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))); SUELTOS.set(id, { L: new Map(j.clips.map((c: any) => [c.n, c])), H: j.huesos, B: b, b0: 8 + n }); }).catch((e) => { console.warn('sin sentarse', id, String(e).slice(0, 80)); SUELTOS.set(id, null); PIDE.delete(id); }))); return p;
}
const lee = (b: ArrayBuffer, T: any, o: number, n: number) => new T(b.slice(o, o + n * T.BYTES_PER_ELEMENT));
/** Los suma a los movimientos de su cuerpo (si ya llegaron). El hueso que el archivo no conozca queda como en `quieto`. */
function mete(md: Modelo): boolean {
  if (md.clips.has('sentado')) return true; const S = SUELTOS.get(md.id), g = md.clips.get('quieto'); if (!S || !g) return false; const nh = md.huesos.length, ix = S.H.map((h) => md.ix.get(h) ?? -1), igual = S.H.length === nh && ix.every((h, i) => h === i), n0 = S.H.length, alto = (k: Clip, f: number) => k.raiz[f * 3 + 1];
  for (const c of S.L.values()) {
    const fi = lee(S.B, Int16Array, S.b0 + c.fijo, n0 * 4) as Int16Array, de = lee(S.B, Int16Array, S.b0 + c.q, c.c * c.va.length * 4) as Int16Array, q = new Int16Array(c.c * nh * 4);
    for (let f = 0; f < c.c; f++) { const o = f * nh * 4; if (igual) q.set(fi, o); else { q.set(g.q.subarray(0, nh * 4), o); ix.forEach((h, i) => { if (h >= 0) for (let e = 0; e < 4; e++) q[o + h * 4 + e] = fi[i * 4 + e]; }); } c.va.forEach((h0, i) => { const h = ix[h0]; if (h >= 0) for (let e = 0; e < 4; e++) q[o + h * 4 + e] = de[(f * c.va.length + i) * 4 + e]; }); }
    const k: Suelto = { n: c.n, dur: c.d, fps: c.f, cuadros: c.c, bucle: c.b, ev: { ...c.e }, zancada: 0, raiz: lee(S.B, Float32Array, S.b0 + c.r, c.c * 3), q, asi: new Float32Array(c.c) }; if (c.p) k.pistas = c.p.filter(([h]) => md.ix.has(h)).map(([h, o]) => ({ hueso: md.ix.get(h)!, t: lee(S.B, Float32Array, S.b0 + o, c.c * 3) })); md.clips.set(c.n, k);
  }
  for (const [a, b] of [['sentarse', 'pararse'], ['trono_sube', 'trono_baja']]) { const k = md.clips.get(a) as Suelto | undefined, l = md.clips.get(b) as Suelto | undefined, m = md.clips.get(a === 'sentarse' ? 'sentado' : 'trono') as Suelto | undefined; m?.asi.fill(1); if (!k || !l) continue; const arr = alto(k, 0), ab = alto(k, k.cuadros - 1); for (const q of [k, l]) for (let f = 0; f < q.cuadros; f++) q.asi[f] = lim(0, 1, (alto(q, f) - arr) / (ab - arr || 1)); }
  return true;
}
// ------------------------------------------------------------------ dónde queda un pie
interface Pierna { th: number; ca: number; fo: number; bo: number; hijos: number[] }
const piernas = (md: Modelo): Pierna[] => ['l', 'r'].map((l) => { const ix = (n: string) => md.ix.get(n + l)!, fo = ix('foot_'), de = new Set([fo]), hijos: number[] = []; md.huesos.forEach((h, i) => { if (!de.has(i) && de.has(h.p)) { de.add(i); hijos.push(i); } }); return { th: ix('thigh_'), ca: ix('calf_'), fo, bo: ix('ball_'), hijos }; });
const qv = (q: A | number[], i: number, x: number, y: number, z: number): [number, number, number] => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); return [x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx]; };
/** Los huesos de un cuadro, parado en el origen y mirando a +Z (metros): dónde y cómo. */
function arma(md: Modelo, k: Clip, f: number): { P: A; Q: A } {
  const H = md.huesos, n = H.length, P = new Float32Array(n * 3), Q = new Float32Array(n * 4), pi = new Map((k.pistas ?? []).map((p) => [p.hueso, p.t])); for (let i = 0; i < n; i++) { const o = (f * n + i) * 4, l = [0, 1, 2, 3].map((e) => k.q[o + e] / 32767), h = H[i], t = [h.t[0], h.t[1], h.t[2]], pt = pi.get(i); if (pt) for (let e = 0; e < 3; e++) t[e] += pt[f * 3 + e]; if (h.p < 0 || h.n === 'pelvis') for (let e = 0; e < 3; e++) t[e] += k.raiz[f * 3 + e]; if (h.p < 0) { Q.set(l, i * 4); P.set(t, i * 3); continue; } const a = h.p * 4, [x, y, z] = qv(Q, a, t[0], t[1], t[2]); P[i * 3] = P[h.p * 3] + x; P[i * 3 + 1] = P[h.p * 3 + 1] + y; P[i * 3 + 2] = P[h.p * 3 + 2] + z; const [ax, ay, az, aw] = [Q[a], Q[a + 1], Q[a + 2], Q[a + 3]], [bx, by, bz, bw] = l; Q[i * 4] = aw * bx + ax * bw + ay * bz - az * by; Q[i * 4 + 1] = aw * by - ax * bz + ay * bw + az * bx; Q[i * 4 + 2] = aw * bz + ax * by - ay * bx + az * bw; Q[i * 4 + 3] = aw * bw - ax * bx - ay * by - az * bz; } return { P, Q };
}
/** Gira un hueso con lo más corto que lleva `a` hasta `b`. */
function arco(gq: A, h: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number): void { const la = Math.hypot(ax, ay, az) || 1, lb = Math.hypot(bx, by, bz) || 1; ax /= la; ay /= la; az /= la; bx /= lb; by /= lb; bz /= lb; const w = 1 + ax * bx + ay * by + az * bz; if (w < 1e-3) return; const ln = 1 / Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx, w); pre(gq, h, (ay * bz - az * by) * ln, (az * bx - ax * bz) * ln, (ax * by - ay * bx) * ln, w * ln); }
const pre = (gq: A, h: number, qx: number, qy: number, qz: number, qw: number): void => { const g = h * 4, X = gq[g], Y = gq[g + 1], Z = gq[g + 2], W = gq[g + 3]; gq[g] = qw * X + qx * W + qy * Z - qz * Y; gq[g + 1] = qw * Y - qx * Z + qy * W + qz * X; gq[g + 2] = qw * Z + qx * Y - qy * X + qz * W; gq[g + 3] = qw * W - qx * X - qy * Y - qz * Z; };
/** El tobillo va a ese lugar del mundo y la rodilla se dobla sola. `yaw` (opcional): hacia dónde mira el pie. */
function pisa(c: Cuerpo, p: Pierna, X: number, Y: number, Z: number, yaw?: number): void {
  const { gp, gq } = c as { gp: A; gq: A }, a = p.th * 3, b = p.ca * 3, q = p.fo * 3, ax = gp[a], ay = gp[a + 1], az = gp[a + 2], bx = gp[b] - ax, by = gp[b + 1] - ay, bz = gp[b + 2] - az, l1 = Math.hypot(bx, by, bz), l2 = Math.hypot(gp[q] - gp[b], gp[q + 1] - gp[b + 1], gp[q + 2] - gp[b + 2]); let tx = X - ax, ty = Y - ay, tz = Z - az, d = Math.hypot(tx, ty, tz) || 1e-3; const dm = (l1 + l2) * 0.998; if (d > dm) { const k = dm / d; tx *= k; ty *= k; tz *= k; d = dm; }
  const ux = tx / d, uy = ty / d, uz = tz / d, pr = bx * ux + by * uy + bz * uz; let nx = bx - ux * pr, ny = by - uy * pr, nz = bz - uz * pr, ln = Math.hypot(nx, ny, nz); if (ln < l1 * 0.03) { nx = Math.sin(c.giro); ny = 0; nz = Math.cos(c.giro); ln = 1; } const co = lim(-1, 1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), hh = (l1 * Math.sqrt(1 - co * co)) / ln, kx = ux * l1 * co + nx * hh, ky = uy * l1 * co + ny * hh, kz = uz * l1 * co + nz * hh, ox = gp[q], oy = gp[q + 1], oz = gp[q + 2];
  arco(gq, p.th, bx, by, bz, kx, ky, kz); arco(gq, p.ca, ox - gp[b], oy - gp[b + 1], oz - gp[b + 2], tx - kx, ty - ky, tz - kz); gp[b] = ax + kx; gp[b + 1] = ay + ky; gp[b + 2] = az + kz; gp[q] = ax + tx; gp[q + 1] = ay + ty; gp[q + 2] = az + tz; let s = 0, cc = 1; if (yaw !== undefined) { const bo = p.bo * 3, v = Math.atan2(gp[bo] - ox, gp[bo + 2] - oz), g = vuelta(yaw - v); s = Math.sin(g); cc = Math.cos(g); pre(gq, p.fo, 0, Math.sin(g / 2), 0, Math.cos(g / 2)); for (const h of p.hijos) pre(gq, h, 0, Math.sin(g / 2), 0, Math.cos(g / 2)); }
  for (const h of p.hijos) { const v = h * 3, x = gp[v] - ox, z = gp[v + 2] - oz; gp[v] = gp[q] + x * cc + z * s; gp[v + 1] += gp[q + 1] - oy; gp[v + 2] = gp[q + 2] - x * s + z * cc; }
}
// ------------------------------------------------------------------ arrimarse: los pasos que hagan falta
interface Planta { x: number; z: number; yaw: number }
class Pasos {
  t = 0; dur: number; private L: { pie: number; t0: number; t1: number; de: Planta; a: Planta }[] = []; en: Planta[]; x: number; z: number; giro: number; private x0: number; private z0: number; private g0: number; private dg: number; /** el pie que está en el aire, y cuánto */ alza = [0, 0]; private sono = -1;
  constructor(c: Cuerpo, P: Pierna[], private pos: { x: number; z: number; yaw: number }[], x0: number, z0: number, g0: number, private x1: number, private z1: number, g1: number) {
    const { gp } = c as { gp: A }; this.x = this.x0 = x0; this.z = this.z0 = z0; this.giro = this.g0 = g0; this.dg = vuelta(g1 - g0); this.en = P.map((p) => { const f = p.fo * 3, b = p.bo * 3; return { x: gp[f], z: gp[f + 2], yaw: Math.atan2(gp[b] - gp[f], gp[b + 2] - gp[f + 2]) }; });
    const d = Math.hypot(x1 - x0, z1 - z0) / METRO, n = Math.max(2, Math.min(5, 1 + Math.ceil(Math.max(d / 0.36, Math.abs(this.dg) / 1.15)))), T = 0.265, fin = [0, 1].map((i) => this.planta(i, 1)), lejos = fin.map((q, i) => Math.hypot(q.x - this.en[i].x, q.z - this.en[i].z)); let pie = Math.abs(this.dg) > 0.5 ? (this.dg > 0 ? 0 : 1) : lejos[0] > lejos[1] ? 0 : 1; /* (al darse vuelta sale primero el de ese lado) */ const ult = this.en.map((q) => ({ ...q })); this.dur = n * T + 0.10;
    for (let i = 0; i < n; i++) { const a = i >= n - 2 ? fin[pie] : this.planta(pie, Math.min(1, (i + 1.35) / n)); if (i >= n - 2 && Math.hypot(a.x - ult[pie].x, a.z - ult[pie].z) < 0.05 && Math.abs(vuelta(a.yaw - ult[pie].yaw)) < 0.12) { pie ^= 1; continue; } this.L.push({ pie, t0: i * T, t1: i * T + T * 1.02, de: ult[pie], a }); ult[pie] = a; pie ^= 1; }
  }
  private cuerpo(u: number): [number, number, number] { return [this.x0 + (this.x1 - this.x0) * u, this.z0 + (this.z1 - this.z0) * u, this.g0 + this.dg * u]; }
  /** Dónde cae un pie con el cuerpo a `u` del camino. */
  private planta(i: number, u: number): Planta { const [x, z, g] = this.cuerpo(u), q = this.pos[i], s = Math.sin(g), c = Math.cos(g); return { x: x + q.x * c + q.z * s, z: z - q.x * s + q.z * c, yaw: g + q.yaw }; }
  /** Un cuadro. Devuelve el pie que acaba de pisar, o -1. */
  paso(dt: number): number { this.t += dt; const u = ss(0.02, this.dur - 0.06, this.t); [this.x, this.z, this.giro] = this.cuerpo(u); this.alza = [0, 0]; let p = -1; this.L.forEach((q, i) => { if (this.t < q.t0) return; const k = lim(0, 1, (this.t - q.t0) / (q.t1 - q.t0)), w = sua(k), e = this.en[q.pie]; e.x = q.de.x + (q.a.x - q.de.x) * w; e.z = q.de.z + (q.a.z - q.de.z) * w; e.yaw = q.de.yaw + vuelta(q.a.yaw - q.de.yaw) * w; if (k < 1) this.alza[q.pie] = Math.sin(Math.PI * k) * Math.min(0.085, 0.03 + Math.hypot(q.a.x - q.de.x, q.a.z - q.de.z) * 0.06); else if (i > this.sono) { this.sono = i; p = q.pie; } }); return p; }
  get fin() { return this.t >= this.dur; }
}
// ------------------------------------------------------------------ lo que está apoyado en el piso
/** De cada héroe: qué deja con la punta en el piso mientras está sentado, a qué altura lo agarra (metros a lo largo del arma, hacia la punta) y cuánto mide de ahí a la punta. */
const APOYA: Record<string, { h: string; agarre: number; punta: number } | undefined> = { templario: { h: 'arma', agarre: -0.15, punta: 1.066 } };
/** Cuánto manda cada movimiento de sentarse en lo que se ve ahora, sumando las capas: [cuánto del alto del asiento, cuánto está sentado]. */
function manda(c: Cuerpo): [number, number] { let a = 0, s = 0; c.capas.forEach((q, i) => { const w = i ? q.w * q.w * (3 - 2 * q.w) : 1, k = q.c as Suelto; let v = 0, e = 0; if (k.asi) { const n = k.cuadros - 1, f = lim(0, n, k.bucle ? ((((q.t / k.dur) % 1) + 1) % 1) * n : (q.t / k.dur) * n), i0 = Math.floor(f); v = k.asi[i0] + ((k.asi[i0 + 1] ?? k.asi[i0]) - k.asi[i0]) * (f - i0); e = k.n === 'sentado' || k.n === 'trono' ? 1 : v; } a += (v - a) * w; s += (e - s) * w; }); return [a, s]; }

// ------------------------------------------------------------------ quién se sienta y dónde
type Fase = 'nada' | 'arrima' | 'baja' | 'sentado' | 'sube';
const NOMINAL = 0.5, NOMINAL_TRONO = 1.12, BORDE = 0.17, CERCA = 1.35, FRENTE = 65 * (Math.PI / 180);
let YO: Asientos3D | null = null;
/** Lo que se sienta solo: un banco o un poyo con un fuego adelante. Su alto en celdas (del piso a la tabla), su medio fondo y su medio largo. */
const BUSCA: Record<string, (op: any) => { alto: number; fondo: number; ancho: number; de: Asiento['de'] }> = { banco: (o) => ({ alto: 1.02, fondo: 0.52, ancho: (o.l ?? 4.6) / 2, de: 'madera' }), sah_poyo: (o) => ({ alto: 1.16, fondo: 0.55, ancho: (o.a ?? 4) / 2, de: 'barro' }) };
export class Asientos3D {
  L: Asiento[] = []; fase: Fase = 'nada'; s: Asiento | null = null; /** segundos sentado */ t = 0; /** cuánto lleva quieto cerca de uno */ private quieto = 0; private px = 0; private pz = 0; private pasos: Pasos | null = null; /** el que acaba de dejar: no se vuelve a sentar hasta que se aparte o lo toque */ private dejo: Asiento | null = null; /** el que tocó */ private toco: Asiento | null = null; private dest: unknown = null; /** dónde va parado (celdas) */ private X = 0; private Z = 0; /** lo que falta o sobra de alto (metros) */ private dif = 0; private tS = 0; private vel = 1; private mir = false; private evT = 0; private evC: unknown = null; private hecho = false; private gv = 0; /** las pruebas: cuántas veces */ n = 0;
  constructor(public M: Mundo3D, private raiz: string) { YO = this; G.__asientos3 = this; }
  /** Un asiento más. Con el mismo `id` cambia el que había. */
  pon(s: Asiento): Asiento { const i = this.L.findIndex((q) => q.id === s.id); if (i >= 0) this.L[i] = s; else this.L.push(s); return s; }
  saca(id: string): void { this.L = this.L.filter((q) => q.id !== id); }
  /** ¿Está sentado (o sentándose)? */ get esta(): boolean { return this.fase !== 'nada'; }
  /** Los bancos de la tierra que miran a un fuego. */
  private halla(): void {
    const M = this.M, O = M.z.objetos as any[], F: [number, number][] = []; for (const o of O) { const q = o.dato?.enser?.que as string | undefined; if (/hoguera|fogon|fogata|brasero|sah_te|sah_fuego/.test(q ?? '') || /fogata|hoguera|brasero/.test(o.id)) F.push([o.cx + 0.5, o.cy + 0.5]); }
    for (const o of O) { const q = o.dato?.enser as { que: string; giro: number; op: any } | undefined, b = q && BUSCA[q.que]; if (!q || !b) continue; const m = b(q.op), x = o.cx + 0.5, z = o.cy + 0.5, f = F.filter(([a, c]) => Math.hypot(a - x, c - z) < 13 && Math.abs(vuelta(Math.atan2(a - x, c - z) - q.giro)) < 1.1); if (!f.length) continue; const n = Math.max(1, Math.min(2, Math.floor(m.ancho / 1.1))); for (let i = 0; i < n; i++) { const u = n > 1 ? (i - 0.5) * m.ancho * 0.95 : 0; this.pon({ id: `${q.que}_${o.cx}_${o.cy}_${i}`, x: x + Math.cos(q.giro) * u, z: z - Math.sin(q.giro) * u, giro: q.giro, alto: m.alto / METRO, fondo: m.fondo, ancho: 0.9, de: m.de, solo: true }); } }
  }
  entra(): void { if (this.hecho) return; this.hecho = true; try { this.halla(); } catch (e) { console.warn('asientos', e); } }
  /** ¿Puede sentarse ahora? */
  private puede(j: Juego): boolean { const h = j.heroe as any; return !G.__deSiempreDePie && !h.muerto && h.vida > 0 && h.acc === 'quieto' && !h.camino?.length && !h.hablar && !h.usar && !h.recoger && !h.salto && !(h.congelado > 0) && !(h.aturdido > 0) && !(j as any).cine && !h.enCine && !this.M.heroe?.actua && !(G.__camCine?.on && !G.__camCine.mio) && !this.pelea(j, 15); }
  private pelea(j: Juego, r: number): boolean { const h = j.heroe; return (j.monstruos as Monstruo[]).some((m) => !m.muerto && !m.dueno && (m as any).estado === 'perseguir' && Math.hypot(m.x - h.x, m.y - h.y) < r); }
  /** El lugar donde quedan los pies del que se sienta ahí. Un asiento alto lo pide más al borde. */
  private sitio(s: Asiento): [number, number] { const d = s.fondo + (BORDE + (s.trono ? 0 : Math.max(0, s.alto - NOMINAL) * 0.55)) * METRO; return [s.x + Math.sin(s.giro) * d, s.z + Math.cos(s.giro) * d]; }
  private pasable(x: number, z: number): boolean { const q = this.M.z; return x > 1 && z > 1 && x < q.W - 1 && z < q.H - 1 && !q.bloq[Math.floor(z) * q.W + Math.floor(x)]; }
  paso(dt: number, j: Juego): void {
    if (YO !== this || dt <= 0) return; const h = j.heroe as any; if (!this.hecho) this.entra(); if (!this.L.length) return; if (this.L.some((s) => Math.hypot(s.x - h.x, s.z - h.y) < 22)) void trae(this.M.heroe?.id ?? '', this.raiz);
    if (h.destino && h.destino !== this.dest) { this.dest = h.destino; this.toco = this.tocado(h.destino, j); } // (tocó un banco: va hasta ahí y se sienta)
    if (this.fase !== 'nada') return; const m = Math.hypot(h.x - this.px, h.y - this.pz) > 0.02; this.px = h.x; this.pz = h.y; if (this.dejo && Math.hypot(this.dejo.x - h.x, this.dejo.z - h.y) > 2.6) this.dejo = null; this.quieto = m || !this.puede(j) ? 0 : this.quieto + dt; if (this.quieto < 0.35) return;
    let b: Asiento | null = null, bd = 99; for (const s of this.L) { const [x, z] = this.sitio(s), d = Math.hypot(x - h.x, z - h.y), qui = this.toco === s; if (d > (qui ? 2.4 : CERCA) || d > bd || (s.si && !s.si(j))) continue; const fr = (h.x - s.x) * Math.sin(s.giro) + (h.y - s.z) * Math.cos(s.giro); if (fr < 0.15) continue; /* (de atrás del banco no) */ if (!qui) { if (s === this.dejo || this.quieto < 0.75) continue; const gi = this.M.heroe?.giro ?? 0; if (Math.abs(vuelta(Math.atan2(s.x - h.x, s.z - h.y) - gi)) > FRENTE) continue; } b = s; bd = d; }
    if (b) this.empieza(b, j);
  }
  /** ¿Ese toque cayó en un asiento? La tabla está en alto: se mira el piso y lo que se ve desde la cámara a esa altura. */
  private tocado(d: [number, number], j: Juego): Asiento | null { for (const s of this.L) { if (s.si && !s.si(j)) continue; const a = s.alto * METRO, sg = Math.sin(s.giro), cg = Math.cos(s.giro); for (const k of [0, 0.5, 1]) { const x = d[0] + a * k * 1.2247 - s.x, z = d[1] + a * k * 1.2247 - s.z, u = x * cg - z * sg, v = x * sg + z * cg; if (Math.abs(u) < (s.ancho ?? 1) + 0.15 && Math.abs(v) < s.fondo + 0.2) return s; } } return null; }
  /** Las pruebas y los guiones: que se siente ahí, ya. */
  sienta(s: Asiento, j: Juego): boolean { if (!this.M.heroe || this.fase !== 'nada' || !mete(this.M.heroe.c.md)) return false; this.empieza(s, j); return (this.fase as Fase) !== 'nada'; }
  private empieza(s: Asiento, j: Juego): void {
    const a = this.M.heroe; if (!a || !mete(a.c.md)) return; const md = a.c.md, ent = md.clips.get(s.trono && md.clips.has('trono_sube') ? 'trono_sube' : 'sentarse')!, P = piernas(md), { P: q0 } = arma(md, ent, 0), e = METRO * a.c.talla, [x, z] = this.sitio(s), po = (j.heroe as any).posada3d as [number, number] | undefined;
    const pos = P.map((p) => ({ x: q0[p.fo * 3] * e, z: q0[p.fo * 3 + 2] * e, yaw: Math.atan2(q0[p.bo * 3] - q0[p.fo * 3], q0[p.bo * 3 + 2] - q0[p.fo * 3 + 2]) })); this.cuelga(a, P, q0); this.X = x; this.Z = z; this.dif = s.alto - (s.trono ? NOMINAL_TRONO : NOMINAL); this.pasos = new Pasos(a.c, P, pos, a.x + (po?.[0] ?? 0), a.z + (po?.[1] ?? 0), a.giro, x, z, s.giro);
    if (!md.clips.has('arrima')) md.clips.set('arrima', { n: 'arrima', dur: 1, fps: 1, cuadros: 1, bucle: false, ev: {}, zancada: 0, raiz: md.clips.get('sentarse')!.raiz.slice(0, 3), q: md.clips.get('sentarse')!.q.slice(0, md.huesos.length * 4), pistas: md.clips.get('sentarse')!.pistas?.map((p) => ({ hueso: p.hueso, t: p.t?.slice(0, 3) })) });
    this.s = s; this.fase = 'arrima'; this.t = 0; this.toco = null; this.dejo = s; this.quieto = 0; this.n++; a.c.pon('arrima', 0.22); const E = guardiaDe(a); if (E) E.para = 0;
  }
  // ---------------- lo que se le pide al cuerpo
  private P: Pierna[] = []; private tob = [0, 0]; private cu: Cuerpo | null = null;
  /** Se cuelga de su cuerpo una sola vez: antes de armar los huesos, el alto del asiento. Después, los pies donde pisan y la punta en el piso. */
  private cuelga(a: Actor, P: Pierna[], q0: A): void {
    this.P = P; this.tob = P.map((p) => q0[p.fo * 3 + 1]); const c = a.c; if (this.cu === c) return; this.cu = c; const t0 = c.toca, ch = c.choca, yo = this; let baja = 0;
    c.toca = (L, dt) => { t0?.(L, dt); baja = 0; if (YO !== yo || (yo.fase === 'nada' && !c.capas.some((q) => (q.c as Suelto).asi))) return; baja = manda(c)[0] * yo.dif; if (baja) (c as any).raiz[1] += baja; };
    c.choca = { paso: (q, dt) => { if (YO === yo) { yo.apoya(q); const e = METRO * q.talla, gp = (q as any).gp as A; if (baja && !yo.s?.trono) for (const p of yo.P) pisa(q, p, gp[p.fo * 3], gp[p.fo * 3 + 1] - baja * e, gp[p.fo * 3 + 2]); if (yo.fase === 'arrima' && yo.pasos) { const w = q.arriba.w, S = yo.pasos; yo.P.forEach((p, i) => { const k = S.en[i], y = yo.M.altura(k.x, k.z) + yo.tob[i] * e + S.alza[i] * METRO; pisa(q, p, k.x, y, k.z, k.yaw); void w; }); } else if (yo.fase !== 'nada') yo.clava(q, e); } ch?.paso(q, dt); } };
  }
  /** El escudo de los que lo llevan prestado en el brazo (todos menos el templario): a su izquierda, de pie contra la pierna. */
  private apoya(c: Cuerpo): void {
    const w = c.arma3d as any; if (!w || (this.fase === 'nada' && !(c as any).apoyo3)) return; const k = c.arriba, f = k.t / k.c.dur, v = this.fase === 'sentado' ? 1 : this.fase === 'baja' ? ss(0.12, 0.42, f) : this.fase === 'sube' ? 1 - ss(0, 0.45, f) : 0; if (v <= 0) { (c as any).apoyo3 = undefined; return; }
    const e = METRO * c.talla, s = this.s, g = s?.giro ?? c.giro, sg = Math.sin(g), cg = Math.cos(g), x = 0.43, z = 0.04, X = this.X + (x * cg + z * sg) * e, Z = this.Z + (-x * sg + z * cg) * e, yaw = g + 1.15, la = -0.16, ro = 0.10, a = Math.sin(yaw / 2), b = Math.cos(yaw / 2), p = Math.sin(la / 2), q = Math.cos(la / 2), r = Math.sin(ro / 2), t = Math.cos(ro / 2), m = [b * p, a * q, -a * p, b * q]; (c as any).apoyo3 = { w: v, p: [X, this.M.altura(X, Z) + 0.44 * e, Z], q: [m[0] * t + m[1] * r, m[1] * t - m[0] * r, m[2] * t + m[3] * r, m[3] * t - m[2] * r] } as Apoyo3;
  }
  /** La punta de lo que está apoyado toca el piso, mida lo que mida el arma y sea el asiento alto o bajo: gira sobre la mano. */
  private clava(c: Cuerpo, e: number): void {
    const q = APOYA[c.md.id]; if (!q || this.s?.trono) return; const k = manda(c)[1]; if (k < 0.02) return; const i = c.md.ix.get(q.h); if (i === undefined) return; const gp = (c as any).gp as A, gq = (c as any).gq as A, w = c.arma3d as any, pu = w && !w.suya && w.h?.punta ? Math.max(0.3, Math.abs(w.h.punta[1])) : q.punta, [dx, dy, dz] = qv(gq, i * 4, 0, 1, 0), ax = gp[i * 3] + dx * q.agarre * e, ay = gp[i * 3 + 1] + dy * q.agarre * e, az = gp[i * 3 + 2] + dz * q.agarre * e, l = (pu - q.agarre) * e; const hz = Math.hypot(dx, dz) || 1e-3, piso = this.M.altura(ax + dx * l, az + dz * l) + 0.02, ny = lim(-0.995, -0.15, (piso - ay) / l), nh = Math.sqrt(1 - ny * ny), v = [(dx / hz) * nh, ny, (dz / hz) * nh]; const b = [dx + (v[0] - dx) * k, dy + (v[1] - dy) * k, dz + (v[2] - dz) * k]; arco(gq, i, dx, dy, dz, b[0], b[1], b[2]); const [nx, n2, nz] = qv(gq, i * 4, 0, 1, 0); gp[i * 3] = ax - nx * q.agarre * e; gp[i * 3 + 1] = ay - n2 * q.agarre * e; gp[i * 3 + 2] = az - nz * q.agarre * e;
  }
  /** Lo que suena en cada momento del movimiento. */
  private momentos(a: Actor, sale: Suceso[]): void { const k = a.c.arriba; if (this.evC !== k.c) { this.evC = k.c; this.evT = -1e-3; } const t0 = this.evT, t1 = k.t; this.evT = t1; for (const q in k.c.ev) { const u = k.c.ev[q]; if (k.c.bucle ? Math.floor((t1 - u) / k.c.dur) > Math.floor((t0 - u) / k.c.dur) : t0 < u && t1 >= u) { sale.push({ tipo: 'gesto', x: a.x, y: a.y, z: a.z, f: 1, a, ev: q }); suena(q, a.id, this.s); } } }
  /** Hacia dónde mira mientras manda la silla, o nada. */
  frente(a: Actor, dt: number): number | null { if (YO !== this || a !== this.M.heroe || this.fase === 'nada' || !this.s) return null; if (this.fase === 'arrima') return (a.giro = this.pasos!.giro); if (this.fase !== 'sube') return (a.giro = this.s.giro); this.gv += dt; return this.gv < 0.1 ? a.giro : null; }
  /** El movimiento del héroe. `true` si ya decidió. */
  anima(a: Actor, dt: number, j: Juego, sale: Suceso[]): boolean {
    if (this.fase === 'nada') return false; const c = a.c, h = j.heroe as any, E = guardiaDe(a), suyo = SIENTA.test(c.arriba.c.n); if (G.__deSiempreDePie || h.muerto || a.actua || !this.s || !suyo) { this.suelta(j); return false; } this.tS += dt; c.ladeo = c.inclina = 0; const anda = h.acc === 'caminar' || h.acc === 'correr', otra = !anda && h.acc !== 'quieto', s = this.s;
    if (this.fase !== 'sube' && (anda || otra || h.camino?.length || h.hablar || h.congelado > 0 || h.aturdido > 0 || this.pelea(j, this.fase === 'sentado' ? 17 : 15))) { // se va: si camina ya se está yendo mientras se endereza
      const ba = c.arriba.c.n, lle = ba === 'arrima' ? 0 : manda(c)[0]; if (otra || this.fase === 'arrima' || lle < 0.25) { this.suelta(j); return false; } this.fase = 'sube'; this.tS = 0; this.gv = 0; this.vel = anda ? 1.9 : 1; const n = s.trono && c.md.clips.has('trono_baja') ? 'trono_baja' : 'pararse', k = c.md.clips.get(n)! as Suelto; let d = 0; while (d < k.cuadros - 1 && k.asi[d] > lle + 0.02) d++; /* (si lo apuran a mitad de camino, entra por donde iba) */ c.pon(n, anda ? 0.09 : 0.12, (d / (k.cuadros - 1)) * k.dur, this.vel); this.alPararse(j); if (anda) suena('apura', a.id, s);
    }
    if (this.fase === 'arrima') { const S = this.pasos!, p = S.paso(dt); if (p >= 0) sale.push({ tipo: 'pisa', x: S.en[p].x, y: a.y, z: S.en[p].z, f: 0.35, a }); this.lleva(j, S.x, S.z); if (S.fin) { if (E) E.para = -1; this.fase = 'baja'; this.tS = 0; c.pon(s.trono && c.md.clips.has('trono_sube') ? 'trono_sube' : 'sentarse', 0.1); if (this.M.calor || !G.__sinArrimo) this.camara(j, a); } return true; }
    if (E) E.para = -1; this.lleva(j, this.X, this.Z); this.momentos(a, sale);
    if (this.fase === 'baja') { if (c.acabo) { this.fase = 'sentado'; this.tS = this.t = 0; c.pon(s.trono && c.md.clips.has('trono') ? 'trono' : 'sentado', 0); s.al?.(true, j); } return true; }
    if (this.fase === 'sentado') { this.t += dt; { const C = G.__camCine, va = !!C?.on; if (va && this.mir) { (this.M.gracia as any)?.baja?.(); this.mir = false; } else if (!va && !this.mir && this.t > 1.2 && !G.__sinArrimo) this.camara(j, a); } /* (la mirada que sube a la empalizada manda; después vuelve a bajar y se queda) */ if (this.t > 1 && !(this.M.calor as any)?.que && h.vida < h.vidaMax) h.vida = Math.min(h.vidaMax, h.vida + h.vidaMax * 0.012 * dt); thorSeArrima(this.M, j, s, this.t, dt); oye(this.M, j, s, this.t, dt); return true; }
    // parándose
    const k = c.arriba.c; if (anda && this.tS > 0.15) { this.suelta(j); return false; } if (c.arriba.t >= k.dur - 0.02) { this.suelta(j); if (h.acc === 'quieto') c.pon('quieto', 0.28); return h.acc === 'quieto'; } return true;
  }
  /** El cuerpo va parado en `x, z`. El héroe de la lógica va con él mientras ahí se pueda pisar; si no, se queda en la última celda libre y el cuerpo se dibuja corrido. */
  private lleva(j: Juego, x: number, z: number): void { const h = j.heroe as any; if (this.pasable(x, z)) { h.x = x; h.y = z; h.posada3d = undefined; } else h.posada3d = [x - h.x, z - h.y]; this.px = h.x; this.pz = h.y; const a = this.M.heroe as any; if (a) { a.rx = h.x; a.rz = h.y; } }
  private camara(j: Juego, a: Actor): void { const s = this.s!; this.mir = !!(this.M.gracia as any)?.posa?.(j, this.X + Math.sin(s.giro) * 0.3, a.y + (s.trono ? 3.6 : 2.1), this.Z + Math.cos(s.giro) * 0.3, s.trono ? 1.45 : 1.62, 4.2); }
  private alPararse(j: Juego): void { if (this.mir) { (this.M.gracia as any)?.baja?.(); this.mir = false; } if (this.s) this.s.al?.(false, j); thorSeVa(j); }
  private suelta(j: Juego): void { const a = this.M.heroe, E = a && guardiaDe(a); if (E) E.para = -1; if (this.fase !== 'sube' && this.fase !== 'nada') this.alPararse(j); this.fase = 'nada'; this.pasos = null; this.quieto = 0; this.dejo = this.s; this.s = null; const h = j.heroe as any; if (h.posada3d) { const p = h.posada3d as [number, number]; this.cola = { p, t: 0 }; } }
  /** lo corrido que iba el cuerpo se va yendo */ private cola: { p: [number, number]; t: number } | null = null;
  sigue(dt: number, j: Juego): void { const q = this.cola, h = j.heroe as any; if (!q) return; q.t += dt; const k = 1 - sua(q.t / 0.3); if (k <= 0 || this.fase !== 'nada') { if (this.fase === 'nada') h.posada3d = undefined; this.cola = null; return; } h.posada3d = [q.p[0] * k, q.p[1] * k]; }
  tira(): void { if (YO === this) YO = null; if (G.__asientos3 === this) G.__asientos3 = undefined; const j = (G.__banco?.j ?? G.__juego?.()) as Juego | undefined; if (j) { if (this.fase !== 'nada') this.suelta(j); (j.heroe as any).posada3d = undefined; thorSeVa(j); } this.L.length = 0; this.cu = null; this.s = this.dejo = this.toco = null; }
}
// ------------------------------------------------------------------ lo que suena
const R = Math.random, rnd = (a: number, b: number) => a + (b - a) * R();
function suena(q: string, id: string, s: Asiento | null): void {
  const E = (n: string, vol: number, tono = 1) => Sonido.efecto(n, { vol, tono: tono * rnd(0.95, 1.05) }), ma = (s?.de ?? 'madera') === 'madera', pesa = id === 'berserker' ? 1 : id === 'templario' ? 0.85 : id === 'arcanista' || id === 'cazadora' ? 0.35 : 0.55;
  if (q === 'sienta') { if (ma) E('s_madera', 0.16 + 0.3 * pesa, 1.25 - 0.45 * pesa); else E('s_piedra', 0.1 + 0.12 * pesa, 0.8); if (id === 'templario') E('placas', 0.28, 0.8); } else if (q === 'clava') E('espada_suelo', 0.3, 0.9); else if (q === 'escudo') E('placas', 0.22, 0.7); else if (q === 'traba') E('placas', 0.14, 1.1); else if (q === 'falda') E('tela', 0.18, 1); else if (q === 'vara') E('s_madera', 0.1, 1.6); else if (q === 'cruje' && ma) E('s_madera', 0.34, 0.62); else if (q === 'apura' && ma && pesa > 0.5) E('s_madera', 0.18, 0.9);
}
// ------------------------------------------------------------------ los ganchos del actor (actores.ts)
/** Hacia dónde mira el héroe si manda una silla. */
export const frenteDeSilla = (a: Actor, dt: number): number | null => YO?.frente(a, dt) ?? null;
/** El movimiento del héroe si manda una silla: `true`, ya decidió. */
export function seSienta(a: Actor, dt: number, j: Juego, sale: Suceso[]): boolean { if (!YO || a !== YO.M.heroe) return false; YO.sigue(dt, j); return YO.anima(a, dt, j, sale); }
void TAU;
