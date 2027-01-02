// El primer paso (2 ene 2027). Rick: «No quiero que los personajes patinen, que si corren sean proporcional a sus zancadas. Por favor quiero perfección».
// Andando ya no patinaban. Al echar a andar, al dar media vuelta y al girar parados, sí: la mezcla de un movimiento a otro arrastraba los dos pies mientras el cuerpo ya iba a toda velocidad. Acá los pies los manda el MUNDO y no la mezcla:
//   - **Arrancar**: al primer cuadro se busca en qué momento de su marcha calzan los pies que tiene puestos (`encaja`). El que empuja se queda clavado donde estaba, el otro sale ya hacia donde cae el paso que viene, y el ciclo entra por ahí. Cuál sale: el que quedó más atrás, o el del lado al que dobla.
//   - **Media vuelta** y **cambio de marcha**: lo mismo, desde donde estén los pies (también el que va en el aire).
//   - **Parado**: el que quedó lejos de su sitio, o torcido porque el cuerpo giró, da un pasito. De a uno. Mientras, el otro pivota sobre la bola.
//   - El cuerpo no espera a nadie: dónde está el héroe y a cuánto va lo dice la lógica, igual que antes. Lo que cambia es dónde van los pies, y que se echa hacia adelante antes que ellos, cada uno a su manera (`COMO`).
// Golpes y poderes siguen con `Clavos` (pies_clavados3d.ts) y la guardia pisa por su cuenta (guardia_cuerpo.ts): al pasar de uno a otro se sigue desde donde están los pies de verdad. Sirve para todo el que tenga muslo, pantorrilla, pie y bola. `__arranqueViejo` vuelve a lo de antes.
import { METRO } from './medidas';
import type { Actor } from './actores';
import type { Clip, Cuerpo, Modelo } from './cuerpo';
import { Clavos } from './pies_clavados3d';
import type { Terreno } from './terreno';

type A = Float32Array;
const V = [0, 0, 0], RO = [0, 0, 0, 1], QT = [0, 0, 0, 1];
const G = globalThis as any, lim = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sua = (x: number) => { x = lim(x); return x * x * (3 - 2 * x); }, ang = (x: number) => Math.atan2(Math.sin(x), Math.cos(x)), frac = (x: number) => x - Math.floor(x);

// ------------------------------------------------------------------ cómo pisa cada marcha
/** Por dónde va la bola de un pie en una vuelta del movimiento (metros, parado en el origen mirando a +z), hacia dónde apunta, cuándo está apoyado y cuánto falta (en vueltas) para que eso cambie, yendo para adelante y para atrás. */
interface Huella { x: A; y: A; z: A; w: A; g: Uint8Array; fa: A; fb: A; /** el medio de su apoyo */ bx: number; bz: number; /** lo más bajo que llega */ piso: number; /** qué parte de la vuelta pisa */ parte: number }
export interface Marcha { n: number; /** celdas por vuelta, con talla 1 */ Z: number; /** hacia dónde avanza, respecto de su frente */ ru: number; pie: [Huella, Huella] }
const TABLAS = new WeakMap<Clip, Marcha | null>(), P3 = new Float32Array(600), Q4 = new Float32Array(800);
/** Hacia dónde queda el costado de cada pie, en el marco de su hueso. De ahí sale hacia dónde apunta: con el pie parado de punta (en el aire, corriendo) medirlo del tobillo a la bola da cualquier cosa. */
const COSTADOS = new WeakMap<object, [number[], number[]]>();
function costados(md: Modelo): [number[], number[]] { let R = COSTADOS.get(md.huesos); if (R) return R; const H = md.huesos, Q: number[][] = [], P: number[][] = []; for (const h of H) { if (h.p < 0) { Q.push([...h.q]); P.push([...h.t]); continue; } const a = Q[h.p], b = h.q; gira(a, h.t[0], h.t[1], h.t[2]); P.push([P[h.p][0] + V[0], P[h.p][1] + V[1], P[h.p][2] + V[2]]); Q.push([a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]); }
  R = ['l', 'r'].map((l) => { const f = md.ix.get('foot_' + l)!, b = md.ix.get('ball_' + l)!, w = Math.atan2(P[b][0] - P[f][0], P[b][2] - P[f][2]), q = Q[f]; gira([-q[0], -q[1], -q[2], q[3]], Math.cos(w), 0, -Math.sin(w)); return [V[0], V[1], V[2]]; }) as [number[], number[]]; COSTADOS.set(md.huesos, R); return R; }
const apunta = (Q: A, h: number, l: number[]) => { const k = h * 4; QT[0] = Q[k]; QT[1] = Q[k + 1]; QT[2] = Q[k + 2]; QT[3] = Q[k + 3]; gira(QT, l[0], l[1], l[2]); return Math.atan2(-V[2], V[0]); };
/** La tabla de un movimiento. Se hace una vez por cuerpo (solo los huesos de las piernas: 0,2 ms) y sirve para todos los que lo llevan. */
export function marchaDe(md: Modelo, k: Clip): Marcha | null {
  const ya = TABLAS.get(k); if (ya !== undefined) return ya; TABLAS.set(k, null); const H = md.huesos, N = H.length, bo = ['ball_l', 'ball_r'].map((n) => md.ix.get(n)), fo = ['foot_l', 'foot_r'].map((n) => md.ix.get(n)); if (bo.includes(undefined) || fo.includes(undefined) || N * 4 > Q4.length) return null;
  const CO = costados(md), cad = new Set<number>(); for (const b of bo) for (let i = b!; i >= 0; i = H[i].p) cad.add(i); const L = [...cad].sort((a, b) => a - b), pis = new Map((k.pistas ?? []).filter((p) => p.t).map((p) => [p.hueso, p.t!])), n = k.bucle && k.cuadros > 2 ? k.cuadros - 1 : k.cuadros, f32 = () => new Float32Array(n), nueva = (): Huella => ({ x: f32(), y: f32(), z: f32(), w: f32(), g: new Uint8Array(n).fill(1), fa: f32().fill(1), fb: f32().fill(1), bx: 0, bz: 0, piso: 9, parte: 1 }), pie: [Huella, Huella] = [nueva(), nueva()];
  for (let f = 0; f < n; f++) {
    for (const i of L) { const h = H[i], o = (f * N + i) * 4, p = h.p, q = i * 4, lx = k.q[o] / 32767, ly = k.q[o + 1] / 32767, lz = k.q[o + 2] / 32767, lw = k.q[o + 3] / 32767, pt = pis.get(i); let tx = h.t[0], ty = h.t[1], tz = h.t[2]; if (pt) { tx += pt[f * 3]; ty += pt[f * 3 + 1]; tz += pt[f * 3 + 2]; } if (h.n === 'pelvis' || (p < 0 && h.n !== 'root')) { tx += k.raiz[f * 3]; ty += k.raiz[f * 3 + 1]; tz += k.raiz[f * 3 + 2]; }
      if (p < 0) { Q4[q] = lx; Q4[q + 1] = ly; Q4[q + 2] = lz; Q4[q + 3] = lw; P3[i * 3] = tx; P3[i * 3 + 1] = ty; P3[i * 3 + 2] = tz; continue; } const a = p * 4, ax = Q4[a], ay = Q4[a + 1], az = Q4[a + 2], aw = Q4[a + 3], cx = 2 * (ay * tz - az * ty), cy = 2 * (az * tx - ax * tz), cz = 2 * (ax * ty - ay * tx);
      P3[i * 3] = P3[p * 3] + tx + aw * cx + ay * cz - az * cy; P3[i * 3 + 1] = P3[p * 3 + 1] + ty + aw * cy + az * cx - ax * cz; P3[i * 3 + 2] = P3[p * 3 + 2] + tz + aw * cz + ax * cy - ay * cx; Q4[q] = aw * lx + ax * lw + ay * lz - az * ly; Q4[q + 1] = aw * ly - ax * lz + ay * lw + az * lx; Q4[q + 2] = aw * lz + ax * ly - ay * lx + az * lw; Q4[q + 3] = aw * lw - ax * lx - ay * ly - az * lz; }
    for (const s of [0, 1]) { const b = bo[s]! * 3, a = fo[s]! * 3, h = pie[s]; h.x[f] = P3[b]; h.y[f] = P3[b + 1]; h.z[f] = P3[b + 2]; h.w[f] = apunta(Q4, fo[s]!, CO[s]); void a; if (P3[b + 1] < h.piso) h.piso = P3[b + 1]; }
  }
  const M: Marcha = { n, Z: k.zancada, ru: 0, pie }, Z = k.zancada / METRO, vel = (h: Huella, f: number): [number, number] => { const a = (f + n - 1) % n, b = (f + 1) % n; return [((h.x[b] - h.x[a]) * n) / 2, ((h.z[b] - h.z[a]) * n) / 2]; };
  if (Z > 0) { // hacia dónde va: al revés de como retroceden los pies apoyados. Y apoyado es: bajo, y a la velocidad del piso. El talón llega antes que la bola: desde ahí ya no se mueve
    let sx = 0, sz = 0, c = 0; for (const h of pie) for (let f = 0; f < n; f++) if (h.y[f] < h.piso + 0.012) { const v = vel(h, f); sx -= v[0]; sz -= v[1]; c++; } const S = Math.hypot(sx, sz) / Math.max(1, c), bien = S > Z * 0.3; M.ru = bien ? Math.atan2(sx, sz) : 0; const Sv = bien ? S : Z, ux = Math.sin(M.ru) * Sv, uz = Math.cos(M.ru) * Sv;
    for (const h of pie) { const q = f32(); for (let f = 0; f < n; f++) { const v = vel(h, f); q[f] = Math.hypot(v[0] + ux, v[1] + uz) / Sv; h.g[f] = h.y[f] < h.piso + 0.022 && q[f] < 0.5 ? 1 : 0; } for (let v = 0; v < 3; v++) for (let f = 0; f < n; f++) { const b = (f + 1) % n; if (!h.g[f] && h.g[b] && q[f] < 0.33 && h.y[f] < h.piso + 0.1) h.g[f] = 1; } const corto = Math.max(1, Math.round(n * 0.045)); for (const que of [0, 1]) for (let f = 0; f < n; f++) { if (h.g[f] !== que || h.g[(f + n - 1) % n] === que) continue; let l = 1; while (l < n && h.g[(f + l) % n] === que) l++; if (l <= corto && l < n) for (let i = 0; i < l; i++) h.g[(f + i) % n] = que ? 0 : 1; }
      let m = 0; for (let f = 0; f < n; f++) if (h.g[f]) { h.bx += h.x[f]; h.bz += h.z[f]; m++; } h.parte = m / n; h.bx /= m || 1; h.bz /= m || 1; for (let f = 0; f < n; f++) { let l = 1; while (l < n && h.g[(f + l) % n] === h.g[f]) l++; h.fa[f] = l / n; l = 1; while (l < n && h.g[(f - l + n) % n] === h.g[f]) l++; h.fb[f] = l / n; } }
    if (pie.some((h) => h.parte < 0.12 || h.parte > 0.92)) return null; /* (gatea, flota o arrastra los dos: esto no es para él) */
  }
  TABLAS.set(k, M); return M;
}
/** ¿Pisa, a esa altura de la vuelta? Y cuánto falta (en vueltas) para que cambie. `sg`: -1 si la marcha va al revés. */
function estado(M: Marcha, s: number, fi: number, sg: number, o: { pisa: boolean; falta: number }) { const h = M.pie[s], n = M.n, f = frac(fi) * n, i = Math.min(n - 1, Math.floor(f)), e = f - i; if (sg > 0) { o.pisa = !!h.g[i]; o.falta = Math.max(0, h.fa[i] - e / n); } else { const j = e > 1e-6 ? (i + 1) % n : i; o.pisa = !!h.g[j]; o.falta = Math.max(0, h.fb[j] - (e > 1e-6 ? 1 - e : 0) / n); } return o; }
interface Lugar { x: number; y: number; z: number; w: number }
function lugar(M: Marcha, s: number, fi: number, o: Lugar) { const h = M.pie[s], n = M.n, f = frac(fi) * n, i = Math.min(n - 1, Math.floor(f)), j = (i + 1) % n, e = f - i; o.x = h.x[i] + (h.x[j] - h.x[i]) * e; o.y = h.y[i] + (h.y[j] - h.y[i]) * e; o.z = h.z[i] + (h.z[j] - h.z[i]) * e; o.w = h.w[i] + ang(h.w[j] - h.w[i]) * e; return o; }

// ------------------------------------------------------------------ cada uno a su manera
/** Al arrancar: cuánto se echa adelante (radianes) y en cuánto (s), cuánto baja la cadera (m), cuánto empuja con los hombros (radianes) y cuánto los tuerce. Al acomodarse parado: cuánto tarda un pasito y cuánto levanta el pie. Y a cuánto gira: andando y parado (radianes por segundo). */
interface Como { echa: number; en: number; baja: number; hombros: number; tuerce: number; paso: number; alza: number; gira: [number, number] }
const COMO: Record<string, Como> = {
  /** Liviana: se va como si la llevaran del pecho. */ arcanista: { echa: 0.06, en: 0.07, baja: 0.012, hombros: 0.02, tuerce: 0.05, paso: 1, alza: 1, gira: [15, 8.5] },
  /** La cadera pareja, como si llevara agua en la cabeza: baja un poco y va. */ monje: { echa: 0.045, en: 0.08, baja: 0.035, hombros: 0.03, tuerce: 0.04, paso: 1, alza: 0.6, gira: [16, 8.5] },
  /** El conejo: se encoge y salta. */ alquimista: { echa: 0.095, en: 0.055, baja: 0.045, hombros: 0.09, tuerce: 0.10, paso: 0.88, alza: 1.35, gira: [15, 9.5] },
  /** Sale baja, como un gato. */ cazadora: { echa: 0.10, en: 0.065, baja: 0.085, hombros: 0.08, tuerce: 0.06, paso: 0.95, alza: 0.8, gira: [16, 9] },
  /** Pesa: primero carga el peso y después va. */ templario: { echa: 0.075, en: 0.12, baja: 0.05, hombros: 0.06, tuerce: 0.07, paso: 1.18, alza: 0.9, gira: [13, 6.5] },
  /** Empuja con los hombros, como contra una puerta. */ berserker: { echa: 0.07, en: 0.09, baja: 0.055, hombros: 0.20, tuerce: 0.17, paso: 1.12, alza: 1.05, gira: [13.5, 7] },
};
const OTRO: Como = { echa: 0, en: 0.1, baja: 0, hombros: 0, tuerce: 0, paso: 1.1, alza: 1, gira: [0, 0] };

// ------------------------------------------------------------------ los dos pies de alguien
interface Pie { th: number; ca: number; fo: number; bo: number; aire: boolean; /** la bola en el mundo (celdas), su alto sobre el piso (m) y hacia dónde apunta */ x: number; z: number; y: number; r: number; /** desde cuándo está apoyado (s) */ en: number; /** de dónde salió */ x0: number; z0: number; y0: number; r0: number; /** lo que faltaba al salir (vueltas), o cuánto dura (s) si va por reloj */ f0: number; t: number; /** va derecho a donde cae (1), o sigue la marcha con lo que le sobra (0) */ derecho: boolean; /** lo soltó antes de que la marcha lo levantara */ antes: boolean; /** cuánto gira en esta zancada (9: todavía no se sabe), y lo que le falta bajar al que pisó de apuro (m) */ dr: number; h: number; /** su costado, en el marco de su hueso */ co: number[] }
const PIE = (md: Modelo, l: string): Pie => ({ th: md.ix.get('thigh_' + l)!, ca: md.ix.get('calf_' + l)!, fo: md.ix.get('foot_' + l)!, bo: md.ix.get('ball_' + l)!, aire: false, x: 0, z: 0, y: 0, r: 0, en: 1, x0: 0, z0: 0, y0: 0, r0: 0, f0: 1, t: 0, derecho: false, antes: false, dr: 9, h: 0, co: costados(md)[l === 'l' ? 0 : 1] });
type Modo = 'nada' | 'marcha' | 'reposo' | 'otro' | 'ajeno';
const E1 = { pisa: false, falta: 0 }, E2 = { pisa: false, falta: 0 }, L1: Lugar = { x: 0, y: 0, z: 0, w: 0 }, L2: Lugar = { x: 0, y: 0, z: 0, w: 0 }, XZ = [0, 0], /** lo que puede torcerse un pie respecto de su cadera antes de pivotar */ TORCE = 0.66;

export class Pisadas {
  pies: [Pie, Pie]; clavos: Clavos | null; modo: Modo = 'nada'; como: Como; private c: Cuerpo; private M: Marcha | null = null; private k: Clip | null = null; private sg = 1; /** hacia dónde va, y hacia dónde se acostumbró a ir */ private di = 0; private ref = 0; private gF = 0; private w = 0; /** la marcha con que arrancó y cuánto la sostiene (s) */ private n = ''; private dura = 0; private acc = ''; private pide = false; private px = 0; private pz = 0; /** desde que arrancó, y con cuánta fuerza */ private tA = 9; private fu = 0; private lado = 1; private empuja = false; alt: (x: number, z: number) => number = () => 0; private T: Terreno | null = null;
  constructor(public a: Actor, heroe: boolean) { const c = (this.c = a.c), md = c.md; this.pies = [PIE(md, 'l'), PIE(md, 'r')]; this.clavos = heroe ? new Clavos(c) : null; this.como = (heroe && COMO[a.id]) || OTRO; this.px = a.x; this.pz = a.z; }
  get heroe() { return !!this.clavos; }
  /** Sobre qué tierra pisa. */ piso(t: Terreno) { if (this.T !== t) { this.T = t; this.alt = (x, z) => t.altura(x, z); } }

  /** La marcha de este cuadro (la llama `anima` en actores.ts cuando ya eligió cuál). Devuelve cuál va, y deja la fase del actor donde calza con los pies que tiene puestos. */
  anda(n: string, atras: boolean, d: number, dt: number): string {
    if (this.modo === 'nada' && this.c.gp[this.pies[0].fo * 3 + 1]) { this.recuerda(this.c); this.px = this.c.x; this.pz = this.c.z; this.modo = 'otro'; } /* (el que recién da su primer paso: los pies están donde quedaron en el cuadro anterior) */
    const a = this.a as any, c = this.c, md = c.md, dx = a.x - this.px, dz = a.z - this.pz, anduvo = Math.hypot(dx, dz), di = anduvo > 1e-3 && anduvo < 2 ? Math.atan2(dx, dz) : this.modo === 'marcha' ? this.di : a.giro, ya = this.modo === 'marcha', acc = a.e.acc as string; let nuevo = false, otro = false, da = false;
    if (!ya) { if (a.andaba !== n || c.arriba.c.n !== n) { nuevo = true; /* (con la marcha a la que va, no con la que pide la velocidad del primer cuadro: la lógica sale al 40 % y llega en una décima) */ if (this.heroe) { if (acc === 'correr' && md.clips.has('correr')) n = 'correr'; else if (md.clips.has('caminar')) n = 'caminar'; } else if (a.e.impulso < 1 && !atras && !a.deLado) { const v = (dt > 0 ? d / dt : 0) / Math.max(0.4, a.e.impulso); n = this.marcha(v, n); } } }
    else if (this.dura > 0 && acc === this.acc && !atras) n = this.n; this.dura -= dt;
    const k = md.clips.get(n), M = k ? marchaDe(md, k) : null; if (!k || !M || G.__arranqueViejo) { this.pide = false; return n; } const sg = atras && n === 'caminar' ? -1 : 1;
    if (ya && (k !== this.k || sg !== this.sg)) otro = true; if (ya && Math.abs(ang(di - this.ref)) > 1.0) { otro = da = true; } this.di = di; if (nuevo || otro || !ya) this.ref = di; else this.ref = ang(this.ref + lim(ang(di - this.ref), -6 * dt, 6 * dt));
    this.gF = a.meta; this.w = ang(di - this.gF - M.ru - (sg < 0 ? Math.PI : 0)); if (Math.abs(this.w) < 0.05) this.w = 0; this.k = k; this.M = M; this.sg = sg; this.n = n;
    if (nuevo || otro) {
      const fi = this.encaja(M); a.fase = a.pisoL = fi; this.empuja = true;
      if (nuevo) { this.acc = acc; this.dura = 0.3; if (this.heroe) { a.v = Math.max(a.v, (k.zancada * c.talla) / k.dur); this.fu = 1; this.tA = 0; this.lado = this.primero; } else a.v = Math.max(a.v, (dt > 0 ? d / dt : 0) / Math.max(0.4, a.e.impulso ?? 1)); } else if (da && this.heroe) { this.fu = 0.7; this.tA = 0; this.lado = this.primero; }
      if (otro && c.arriba.c === k) { c.capas.push({ c: k, t: fi * k.dur, vel: 0, w: 0, sube: 1 / 0.16 }); if (c.capas.length > 4) c.capas.splice(0, c.capas.length - 4); }
    }
    if (this.tA < 0.5) this.cuerpo(nuevo || da ? 0 : dt); this.pide = true; return n;
  }
  /** La que mejor le queda a una velocidad. */ private marcha(v: number, n: string): string { const md = this.c.md; let m = 9; for (const q of ['caminar', 'correr']) { const k = md.clips.get(q); if (!k?.zancada) continue; const r = Math.abs(Math.log(Math.max(0.2, v) / ((k.zancada * this.c.talla) / k.dur))); if (r < m) { m = r; n = q; } } return n; }

  /** En qué momento de la marcha calzan los pies que tiene puestos, yendo hacia `di`: el que pisa, donde está. El que va en el aire, con lugar para llegar a donde cae. Devuelve la fase y deja en `primero` cuál sale (0 el izquierdo). */
  private primero = 0;
  private encaja(M: Marcha): number {
    const c = this.c, e = METRO * c.talla, sg = this.sg, Zm = M.Z / METRO, t = ang(this.di - this.gF), ux = Math.sin(t), uz = Math.cos(t), sn = Math.sin(this.gF), cs = Math.cos(this.gF), P = this.pies.map((p) => { const x = (p.x - (this.a as any).x) / e, z = (p.z - (this.a as any).z) / e, lx = x * cs - z * sn, lz = x * sn + z * cs; return { a: lx * ux + lz * uz, l: lx * uz - lz * ux }; }), giro = ang(this.gF - c.giro);
    // quién sale: si dobla, el de ese lado. Si va derecho, el que quedó más atrás
    const q = Math.abs(giro) > 0.5 ? (giro > 0 ? 0 : 1) : P[0].a < P[1].a ? 0 : 1, aqui = (s: number, f: number, o: Lugar) => { lugar(M, s, f, o); this.tuerce(M, s, o); return o; }; let mejor = 1e9, fi = 0, sale = q;
    for (let i = 0; i < M.n; i++) { const f = i / M.n; let co = 0, pisan = 0, va = -1; for (let s = 0; s < 2; s++) { const h = M.pie[s], p = this.pies[s], R = P[s], b = aqui(s, f, L1), al = b.x * ux + b.z * uz, la = b.x * uz - b.z * ux; estado(M, s, f, sg, E1);
        if (E1.pisa) { pisan++; const dA = R.a - al, dL = R.l - la; if (!p.aire) co += 6 * dA * dA + 0.8 * dL * dL + (E1.falta * Zm < 0.1 ? 0.12 : 0); else co += 6 * dA * dA + 0.8 * dL * dL + 0.04 + Math.max(0, p.y - b.y) * 1.2; continue; }
        va = s; const D = E1.falta * Zm, o = aqui(s, f + sg * E1.falta, L2), La = D + o.x * ux + o.z * uz - R.a, Ll = o.x * uz - o.z * ux - R.l, r = Math.hypot(La, Ll) / Math.max(0.05, D), suya = 1 / Math.max(0.15, 1 - h.parte); co += 0.10 * Math.max(0, r - 1.3 * suya) ** 2 + 9 * Math.max(0, 0.26 - D) ** 2 + (La < 0.04 ? 0.08 : 0) + (p.aire ? 0.25 * Math.abs(p.y - b.y) + 0.12 * Math.hypot(R.a - (b.x * ux + b.z * uz), R.l - la) : 0.01); }
      if (!pisan) co += 0.3; else if (pisan === 1 && va !== q && !this.pies[va].aire && !this.pies[1 - va].aire) co += Math.abs(giro) > 0.5 ? 0.16 : 0.05; else if (pisan === 2) co += 0.05; if (co < mejor) { mejor = co; fi = f; sale = va < 0 ? q : va; } }
    this.primero = sale; return fi;
  }
  /** Si va de costado o en diagonal a como mira, los pies avanzan hacia donde va el cuerpo y no hacia su frente. */
  private tuerce(M: Marcha, s: number, o: Lugar) { const w = this.w; if (!w) return; const h = M.pie[s], x = o.x - h.bx, z = o.z - h.bz, c = Math.cos(w), q = Math.sin(w); o.x = h.bx + x * c + z * q; o.z = h.bz + z * c - x * q; }

  /** El cuerpo se adelanta a los pies. */
  private cuerpo(dt: number) {
    const c = this.c, F = this.como, f = this.fu, t = (this.tA += dt); if (t < F.en + 1e-4) c.inclina += (F.echa * f * Math.max(dt, 1 / 120)) / F.en; const sube = sua(t / 0.09), b = sube * (1 - sua((t - 0.13) / 0.25)) * f; c.hunde = b * F.baja * METRO * c.talla;
    if (F.hombros + F.tuerce > 0) { if (b > 0.01) { const k = b * (this.lado ? -1 : 1) * F.tuerce, m = (c.mas ??= new Map()); for (const [n, w] of [['spine_02', 0.5], ['spine_03', 0.5], ['neck_01', -0.35], ['Head', -0.45]] as [string, number][]) { const i = c.md.ix.get(n); if (i !== undefined) m.set(i, [k * w, -b * F.hombros * w]); } } else c.mas = null; }
    if (t >= 0.5) { c.hunde = 0; c.mas = null; }
  }

  // ---------------------------------------------------------------- cada cuadro, con el cuerpo ya armado
  /** `ajeno`: los pies los lleva otro (la guardia, una película): solo mira dónde quedan. */
  paso(c: Cuerpo, dt: number, alt: (x: number, z: number) => number, ajeno = false) {
    this.alt = alt; if (dt <= 0) return; const va = this.pide, an = this.modo; this.pide = false; if (!va && this.tA < 0.5) this.cuerpo(dt); this.giros(va, ajeno);
    if (G.__arranqueViejo) { if (this.clavos) { this.clavos.ajeno = ajeno; this.clavos.paso(c, dt, alt); } this.modo = 'nada'; this.recuerda(c); return; }
    const m: Modo = ajeno || c.muneco ? 'ajeno' : va ? 'marcha' : c.arriba.c.n === 'quieto' && !(G.__piesSueltos && this.clavos) ? 'reposo' : 'otro'; this.modo = m; if (an === 'nada') { this.recuerda(c); return; }
    if (m === 'marcha') this.enMarcha(c, dt, an); else if (m === 'reposo') this.enReposo(c, dt, an); else if (this.clavos) { const K = this.clavos; K.ajeno = ajeno; if (m === 'otro' && (an === 'marcha' || an === 'reposo')) this.pies.forEach((p, i) => { const q = K.pies[i], x = c.gp[p.bo * 3], z = c.gp[p.bo * 3 + 2]; q.listo = true; q.ax = x; q.az = z; q.x = p.x; q.z = p.z; q.que = p.aire ? 'libre' : 'clavado'; q.t = 0; q.dx = p.x - x; q.dz = p.z - z; }); K.paso(c, dt, alt); } else if (m === 'otro') this.suelta(c, dt, an);
    this.recuerda(c);
  }
  /** A cuánto se da vuelta: lo que le dan los pies. */ private giros(va: boolean, ajeno: boolean) { if (!this.heroe) return; const e = this.a.e, [an, pa] = this.como.gira; (this.a as any).giraMax = G.__arranqueViejo || ajeno ? 0 : va ? an : e.acc === 'quieto' ? pa : 0; }
  private recuerda(c: Cuerpo) { const gp = c.gp, e = METRO * c.talla; for (const p of this.pies) { const b = p.bo * 3, f = p.fo * 3; p.x = gp[b]; p.z = gp[b + 2]; p.y = (gp[b + 1] - this.alt(p.x, p.z)) / e; p.r = apunta(c.gq, p.fo, p.co); void f; } this.px = (this.a as any).x; this.pz = (this.a as any).z; }
  /** Dónde cae en el mundo un punto de la tabla, con el cuerpo en `X, Z` mirando a `g`. */
  private mundo(o: Lugar, X: number, Z: number, g: number, e: number) { const s = Math.sin(g), c = Math.cos(g); XZ[0] = X + (o.x * c + o.z * s) * e; XZ[1] = Z + (o.z * c - o.x * s) * e; }
  private sale(p: Pie, f0: number) { p.aire = true; p.x0 = p.x; p.z0 = p.z; p.y0 = p.y; p.r0 = p.r; p.f0 = Math.max(1e-3, f0); p.t = 0; p.h = 0; p.dr = 9; p.antes = false; p.derecho = true; }
  private libre: [number, number] = [0, 0];
  private enMarcha(c: Cuerpo, dt: number, an: Modo) {
    const M = this.M!, e = METRO * c.talla, fi = (this.a as any).fase as number, sg = this.sg, ca = M.Z * c.talla, nueva = this.empuja, viene = an !== 'marcha'; this.empuja = false;
    for (let s = 0; s < 2; s++) { const p = this.pies[s], h = M.pie[s]; estado(M, s, fi, sg, E1); const pisa = E1.pisa, falta = E1.falta; p.en += dt; lugar(M, s, fi, L1); const yc = L1.y, wc = L1.w;
      if (nueva || viene) { /* desde donde está: el que va en el aire sigue hasta donde cae, o baja ahí mismo si en esta marcha ya le toca pisar */ p.antes = false; p.aire = p.y > h.piso + 0.03 && !pisa; p.h = p.aire ? 0 : Math.max(0, p.y - yc); if (!p.aire) p.en = p.h > 0.012 ? 0 : Math.max(p.en, 0.1); else if (nueva) this.sale(p, falta); else this.parte(M, p, s, c, fi, falta); }
      if (!p.aire && !pisa) this.parte(M, p, s, c, fi, falta);
      if (!p.aire) { // clavado donde bajó. Si la cadera se dio vuelta más de lo que da un tobillo, pivota sobre la bola
        const g = c.giro + wc, q = ang(p.r - g); if (Math.abs(q) > TORCE) p.r = g + Math.sign(q) * TORCE; p.h *= Math.exp(-dt * 30); if (this.lleva(c, p, p.x, this.alt(p.x, p.z) + (yc + p.h) * e, p.z, p.r, 1.0)) continue; this.sale(p, this.faltaAire(M, s, fi)); p.antes = true; }
      // en el aire, hasta que la marcha diga que pisa
      if (!pisa) p.antes = false; const fa = pisa ? (p.antes ? this.faltaAire(M, s, fi) : 0) : falta; if (fa > p.f0) p.f0 = fa; this.vuela(M, p, s, c, fi, fa, lim(1 - fa / p.f0), yc, wc, ca, e); if (pisa && !p.antes) { p.aire = false; p.en = p.h = 0; }
    }
  }
  /** Lo que falta para que vuelva a pisar el que levantó antes de tiempo. */ private faltaAire(M: Marcha, s: number, fi: number) { estado(M, s, fi, this.sg, E2); const a = E2.falta; if (!E2.pisa) return a; estado(M, s, fi + this.sg * (a + 0.5 / M.n), this.sg, E2); return a + E2.falta; }
  /** Levanta un pie: si lo levanta cuando la marcha y cerca de por donde ella va, la sigue; si no, derecho a donde cae. */
  private parte(M: Marcha, p: Pie, s: number, c: Cuerpo, fi: number, fa: number) { const e = METRO * c.talla; this.sale(p, fa); lugar(M, s, fi, L2); this.tuerce(M, s, L2); this.mundo(L2, c.x, c.z, c.giro, e); const ox = p.x - XZ[0], oz = p.z - XZ[1]; estado(M, s, fi, -this.sg, E2); if (Math.hypot(ox, oz) < 0.13 * e && E2.falta < 0.25 * (E2.falta + fa)) { p.derecho = false; p.x0 = ox; p.z0 = oz; p.y0 = p.y - L2.y; p.r0 = ang(p.r - c.giro - L2.w); } }
  /** Un pie en el aire: `u` cuánto va de la zancada (0 a 1). Donde queda con `u` = 1 es donde pisa. */
  private vuela(M: Marcha, p: Pie, s: number, c: Cuerpo, fi: number, fa: number, u: number, yc: number, wc: number, ca: number, e: number) {
    let y: number; if (p.derecho) { lugar(M, s, fi + this.sg * fa, L2); this.tuerce(M, s, L2); const l = fa * ca; this.mundo(L2, c.x + Math.sin(this.di) * l, c.z + Math.cos(this.di) * l, this.gF, e); let X = XZ[0] - p.x0, Z = XZ[1] - p.z0; const L = Math.hypot(X, Z), to = 4.2 * p.f0 * ca + 0.1 * e; if (L > to) { X *= to / L; Z *= to / L; } /* (no le da el tiempo: pisa antes, más corto) */
      const q = sua(u), a = sua(u / 0.3), m = ang(this.gF + L2.w - p.r0), g = ang(this.gF - c.giro); /* (gira para el mismo lado que el cuerpo) */ if (p.dr === 9) p.dr = Math.abs(m) > 1.8 && Math.abs(g) > 0.9 && m * g < 0 ? m - Math.sign(m) * 2 * Math.PI : m; else p.dr += ang(m - p.dr);
      p.x = p.x0 + X * q; p.z = p.z0 + Z * q; y = p.y0 * (1 - a) + Math.max(yc, Math.min(0.12, 0.035 + (0.11 * L) / e) * Math.sin(Math.PI * Math.min(1, u * 1.04))) * a; p.r = p.r0 + p.dr * sua(u * 1.15); }
    else { lugar(M, s, fi, L2); this.tuerce(M, s, L2); this.mundo(L2, c.x, c.z, c.giro, e); const q = 1 - sua(u); p.x = XZ[0] + p.x0 * q; p.z = XZ[1] + p.z0 * q; y = yc + p.y0 * q; p.r = c.giro + wc + p.r0 * q; }
    this.lleva(c, p, p.x, this.alt(p.x, p.z) + Math.max(M.pie[s].piso, y) * e, p.z, p.r, 0);
  }
  /** De pie. El que estaba en el aire baja, y el que quedó lejos de su sitio o torcido se acomoda con un pasito: de a uno. */
  private enReposo(c: Cuerpo, dt: number, an: Modo) {
    const k = c.arriba.c, M = marchaDe(c.md, k); if (!M) return; const e = METRO * c.talla, fi = k.bucle ? frac(c.arriba.t / k.dur) : lim(c.arriba.t / k.dur) * 0.999, F = this.como, P = this.pies, gv = (this.a as any).vGira as number, fal = ang((this.a as any).meta - c.giro), g = c.giro + lim(fal, -1.9, 1.9), ma: number[] = [0, 0], T = [[0, 0, 0, 0], [0, 0, 0, 0]];
    for (let s = 0; s < 2; s++) { const p = P[s]; lugar(M, s, fi, L1); this.mundo(L1, c.x, c.z, g, e); T[s][0] = XZ[0]; T[s][1] = XZ[1]; T[s][2] = L1.y; T[s][3] = g + L1.w; if (an !== 'reposo' && an !== 'nada') { const sube = p.y > L1.y + 0.02; p.en = sube ? 0 : 1; if (sube) { this.sale(p, lim(0.09 + (0.16 * Math.hypot(T[s][0] - p.x, T[s][1] - p.z)) / e, 0.1, 0.2) * F.paso); } else p.aire = false; } p.en += dt; if (!p.aire) ma[s] = Math.hypot(T[s][0] - p.x, T[s][1] - p.z) / e / 0.10 + Math.abs(ang(p.r - T[s][3])) / 0.5 + (fal * (s ? -1 : 1) > 0.15 ? 0.25 : 0); } void gv;
    if (!P[0].aire && !P[1].aire && Math.min(P[0].en, P[1].en) > 0.02) { const s = ma[0] >= ma[1] ? 0 : 1; if (ma[s] > 1) this.sale(P[s], (0.15 + 0.2 * Math.min(0.4, Math.hypot(T[s][0] - P[s].x, T[s][1] - P[s].z) / e)) * F.paso); }
    for (let s = 0; s < 2; s++) { const p = P[s], t = T[s]; if (p.aire) { p.t += dt; const u = lim(p.t / p.f0), q = sua(u), lar = Math.hypot(t[0] - p.x0, t[1] - p.z0) / e, x = p.x0 + (t[0] - p.x0) * q, z = p.z0 + (t[1] - p.z0) * q, y = t[2] + Math.max(0, p.y0 - t[2]) * (1 - u) ** 1.4 + (0.022 + 0.13 * Math.min(0.35, lar)) * F.alza * Math.sin(Math.PI * u) * (p.y0 > 0.06 ? 0.3 : 1); if (u >= 1) { p.aire = false; p.en = 0; } const m = ang(t[3] - p.r0); if (p.dr === 9) p.dr = Math.abs(m) > 1.8 && Math.abs(fal) > 0.5 && m * fal < 0 ? m - Math.sign(m) * 2 * Math.PI : m; else p.dr += ang(m - p.dr); this.lleva(c, p, x, this.alt(x, z) + y * e, z, p.r0 + p.dr * sua(u * 1.1), 0); continue; }
      const gp = c.giro + t[3] - g, q = ang(p.r - gp); if (Math.abs(q) > TORCE) p.r = gp + Math.sign(q) * TORCE; if (Math.hypot(p.x - c.gp[p.bo * 3], p.z - c.gp[p.bo * 3 + 2]) < 0.004 * e && Math.abs(q) < 0.012) continue; this.lleva(c, p, p.x, this.alt(p.x, p.z) + t[2] * e, p.z, p.r, 0.8); }
  }
  /** Los que no llevan clavos (los enemigos) al pasar a otra cosa: lo que les sobraba a los pies se va yendo. */
  private suelta(c: Cuerpo, dt: number, an: Modo) { if (an !== 'otro') { this.pies.forEach((p, i) => { this.libre[i] = 1; const b = p.bo * 3; p.x0 = p.x - c.gp[b]; p.z0 = p.z - c.gp[b + 2]; }); } this.pies.forEach((p, i) => { const q = (this.libre[i] *= Math.exp(-dt * 13)); if (q < 0.03) return; const b = p.bo * 3, x = c.gp[b] + p.x0 * q, z = c.gp[b + 2] + p.z0 * q; if (Math.hypot(p.x0, p.z0) * q > 0.006) this.lleva(c, p, x, c.gp[b + 1], z, apunta(c.gq, p.fo, p.co), 0); }); }

  /** La bola del pie va a ese lugar del mundo y el pie apunta a `yaw`. La rodilla se dobla sola, y si la pierna no alcanza sube el talón (hasta `tal` radianes) con los dedos en su sitio. `false`: ni así llega. */
  private lleva(c: Cuerpo, p: Pie, X: number, Y: number, Z: number, yaw: number, tal: number): boolean {
    const gp = c.gp, gq = c.gq, a = p.th * 3, b = p.ca * 3, f = p.fo * 3, B = p.bo * 3, hx = gp[a], hy = gp[a + 1], hz = gp[a + 2], kx = gp[b] - hx, ky = gp[b + 1] - hy, kz = gp[b + 2] - hz, l1 = Math.hypot(kx, ky, kz), cx = gp[f] - gp[b], cy = gp[f + 1] - gp[b + 1], cz = gp[f + 2] - gp[b + 2], l2 = Math.hypot(cx, cy, cz); let vx = gp[f] - gp[B], vy = gp[f + 1] - gp[B + 1], vz = gp[f + 2] - gp[B + 2];
    // el pie, sin lo que se echa el cuerpo entero (si no, hunde la punta)
    if (Math.abs(c.inclina) + Math.abs(c.ladeo) > 0.008) { const li = c.inclina / 2, la = c.ladeo / 2, ax = Math.sin(li), aw = Math.cos(li), bz = Math.sin(la), bw = Math.cos(la), sg = Math.sin(c.giro), cg = Math.cos(c.giro), qx = -ax * bw, qy = ax * bz, qz = -aw * bz; RO[0] = qx * cg + qz * sg; RO[1] = qy; RO[2] = qz * cg - qx * sg; RO[3] = aw * bw; pre(gq, p.fo, RO); pre(gq, p.bo, RO); gira(RO, vx, vy, vz); vx = V[0]; vy = V[1]; vz = V[2]; }
    const g = ang(yaw - apunta(gq, p.fo, p.co)); if (Math.abs(g) > 0.002) { const s = Math.sin(g), q = Math.cos(g), x = vx; vx = x * q + vz * s; vz = vz * q - x * s; RO[0] = 0; RO[1] = Math.sin(g / 2); RO[2] = 0; RO[3] = Math.cos(g / 2); pre(gq, p.fo, RO); pre(gq, p.bo, RO); }
    const l = l1 + l2, L = l * 0.985; let tx = X + vx - hx, ty = Y + vy - hy, tz = Z + vz - hz, d = Math.hypot(tx, ty, tz), llega = true;
    if (d > L && tal > 0) { const h = Math.hypot(vx, vz) || 1e-4, fx = -vx / h, fz = -vz / h, r = Math.hypot(h, vy), f0 = Math.atan2(vy, h), en = (x: number) => { const q = -Math.cos(f0 + x) * r; V[0] = X + fx * q - hx; V[1] = Y + Math.sin(f0 + x) * r - hy; V[2] = Z + fz * q - hz; return Math.hypot(V[0], V[1], V[2]); }, top = Math.min(tal, Math.max(0, 1.45 - f0)); let x0 = 0, x1 = top; if (en(top) > L) x0 = x1 = top; else for (let i = 0; i < 9; i++) { const m = (x0 + x1) / 2; if (en(m) > L) x0 = m; else x1 = m; } d = en(x1); tx = V[0]; ty = V[1]; tz = V[2]; RO[0] = fz * Math.sin(x1 / 2); RO[1] = 0; RO[2] = -fx * Math.sin(x1 / 2); RO[3] = Math.cos(x1 / 2); pre(gq, p.fo, RO); llega = d <= l * 1.012; }
    const ba = [X - hx - tx, Y - hy - ty, Z - hz - tz]; { /* (casi estirada, cede de a poco: si se la lleva de golpe al tope, la rodilla pega un tirón) */ const d1 = 0.965 * l, hol = 0.033 * l; if (d > d1) { const dn = d1 + hol * (1 - Math.exp(-(d - d1) / hol)), q = dn / d; tx *= q; ty *= q; tz *= q; d = dn; } }
    // hacia dónde va la rodilla: la pierna entera gira de donde la traía el movimiento a donde tiene que ir, y la rodilla con ella (medirla contra la dirección nueva la daba vuelta para el costado cuando el pie quedaba lejos del suyo)
    const ux = tx / d, uy = ty / d, uz = tz / d, o0 = Math.hypot(kx + cx, ky + cy, kz + cz) || 1e-4, ox = (kx + cx) / o0, oy = (ky + cy) / o0, oz = (kz + cz) / o0, pr = kx * ox + ky * oy + kz * oz; let nx = kx - ox * pr, ny = ky - oy * pr, nz = kz - oz * pr, ln = Math.hypot(nx, ny, nz); { const s = Math.sin(c.giro), q = Math.cos(c.giro), m = lim(1 - ln / (l1 * 0.16)) * l1 * 0.16; nx += s * m; nz += q * m; /* (casi derecha no se sabe para dónde dobla: para adelante) */ } giroDe(ox, oy, oz, ux, uy, uz); gira(AR, nx, ny, nz); nx = V[0]; ny = V[1]; nz = V[2]; { const o = nx * ux + ny * uy + nz * uz; nx -= ux * o; ny -= uy * o; nz -= uz * o; ln = Math.hypot(nx, ny, nz) || 1e-4; } if (Math.abs(g) > 0.05) { /* (la rodilla acompaña al pie) */ const q = g * 0.45, s = Math.sin(q), w = Math.cos(q), x = nx; nx = x * w + nz * s; nz = nz * w - x * s; const o = nx * ux + ny * uy + nz * uz; nx -= ux * o; ny -= uy * o; nz -= uz * o; ln = Math.hypot(nx, ny, nz) || 1; }
    const co = lim((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), hh = (l1 * Math.sqrt(1 - co * co)) / ln, Kx = ux * l1 * co + nx * hh, Ky = uy * l1 * co + ny * hh, Kz = uz * l1 * co + nz * hh; arco(gq, p.th, kx, ky, kz, Kx, Ky, Kz); arco(gq, p.ca, cx, cy, cz, tx - Kx, ty - Ky, tz - Kz);
    gp[b] = hx + Kx; gp[b + 1] = hy + Ky; gp[b + 2] = hz + Kz; gp[f] = hx + tx; gp[f + 1] = hy + ty; gp[f + 2] = hz + tz; gp[B] = gp[f] + ba[0]; gp[B + 1] = gp[f + 1] + ba[1]; gp[B + 2] = gp[f + 2] + ba[2]; return llega;
  }
}
function gira(q: number[], x: number, y: number, z: number) { const tx = 2 * (q[1] * z - q[2] * y), ty = 2 * (q[2] * x - q[0] * z), tz = 2 * (q[0] * y - q[1] * x); V[0] = x + q[3] * tx + q[1] * tz - q[2] * ty; V[1] = y + q[3] * ty + q[2] * tx - q[0] * tz; V[2] = z + q[3] * tz + q[0] * ty - q[1] * tx; }
const pre = (gq: A, h: number, q: number[]) => { const g = h * 4, X = gq[g], Y = gq[g + 1], Z = gq[g + 2], W = gq[g + 3], [x, y, z, w] = q; gq[g] = w * X + x * W + y * Z - z * Y; gq[g + 1] = w * Y - x * Z + y * W + z * X; gq[g + 2] = w * Z + x * Y - y * X + z * W; gq[g + 3] = w * W - x * X - y * Y - z * Z; };
const AR = [0, 0, 0, 1];
/** El giro más corto de `a` a `b`, en `AR`. */
function giroDe(ax: number, ay: number, az: number, bx: number, by: number, bz: number) { const la = Math.hypot(ax, ay, az) || 1, lb = Math.hypot(bx, by, bz) || 1; ax /= la; ay /= la; az /= la; bx /= lb; by /= lb; bz /= lb; const w = Math.max(1e-3, 1 + ax * bx + ay * by + az * bz), x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, n = 1 / Math.hypot(x, y, z, w); AR[0] = x * n; AR[1] = y * n; AR[2] = z * n; AR[3] = w * n; }
function arco(gq: A, h: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number) { giroDe(ax, ay, az, bx, by, bz); pre(gq, h, AR); }

// ------------------------------------------------------------------ de quién son
const DE = new WeakMap<Actor, Pisadas | null>();
/** Las pisadas de un actor (o nada, si no tiene piernas de estas o ya las lleva otro). A los héroes se las pide la guardia (guardia3d.ts), a los demás su primer paso. */
export function pisadasDe(a: Actor, t: Terreno | null = null): Pisadas | null {
  let P = DE.get(a); if (P !== undefined) { if (t && P) P.piso(t); return P; } const heroe = a.e.tipo === 'heroe'; const c = a.c, md = c.md, ix = md.ix; P = null; if (['thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'].every((n) => ix.has(n)) && (heroe || (!c.choca && a.id !== 'hjaldur'))) { P = new Pisadas(a, heroe); if (!heroe) { const Q = P; c.choca = { paso: (q, dt) => Q.paso(q, dt, Q.alt) }; if (t) Q.piso(t); } } DE.set(a, P); return P;
}
