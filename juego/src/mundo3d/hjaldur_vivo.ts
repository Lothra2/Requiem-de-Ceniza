// Hjaldur, el Rey de Escarcha, vivo. Su pelea es la de siempre (juego/jefe_hjaldur.ts) y acá no se decide nada: se mira en qué anda y se le pone el cuerpo (cuerpos/hjaldur.c3d, tallado en herramientas/acto3d/cuerpos/hjaldur.py) con el reloj
// de cada ataque y no con el del clip, así que el aviso termina justo cuando pega. Andar, esperar y lo que le duele lo lleva el actor, como a todos.
// Lo que los clips no traen está acá: los pies que se quedan donde pisan (y el piso que se escarcha debajo), las placas que se le caen y quedan en el piso con su peso, lo que le golpea adentro a destiempo, cuándo tirita y cuándo deja de tiritar,
// las rajas que se le encienden antes de pegar, el aire que junta y el que suelta, y su muerte, que es un camino: suelta el hacha donde cayó, va hasta su trono y se sienta. `__hjaldurPrestado` antes de cargar vuelve al cuerpo prestado.
// Para usarlo en su sala (notas/acto4_3d.md, «Hjaldur»): `new TronoHjaldur(M, x, z, giro)` pone el trono, y `hjaldurDe(M)` da al que está vivo: `.sentado()`, `.levanta()`, `.trono`, `.muerte`, `.punto('Head')`.
import * as T from 'three';
import { sonarEn, type Juego, type Monstruo } from '../juego/mundo';
import { estadoDe, type Estado } from '../juego/jefes';
import { buscarCamino } from '../mundo/zona';
import type { Actor } from './actores';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import { mundo3dDe, pintor, RAIZ, type Mundo3D } from './escena3d';
import { fichaDe } from './fichas';
import { pielHjaldur, laCara, type VivoHjaldur } from './hjaldur_glsl';
import { calidad, type Lanza } from './luz';
import { METRO } from './medidas';
import { Clavos } from './pies_clavados3d';
import { NUBE } from './volumen';

interface Colgante { h: number[]; P: V3[]; V: V3[]; listo: boolean }
type V3 = [number, number, number]; type Q4 = [number, number, number, number]; type A = Float32Array;
const G = globalThis as any, TAU = Math.PI * 2, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), ss = (a: number, b: number, v: number) => { const t = lim(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); }, vuelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const qm = (a: Q4, b: Q4): Q4 => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], qe = (x: number, y: number, z: number, a: number): Q4 => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const qv = (q: Q4, v: V3): V3 => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; }, qn = (q: Q4): Q4 => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
const arco = (a: V3, b: V3): Q4 => { const w = 1 + a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return w < 1e-4 ? [1, 0, 0, 0] : qn([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0], w]); };

/** A cuántas celdas detrás de donde se para le queda el asiento (debajo de sus caderas): las del clip de sentarse. */ export const TRAS = 2.3;
/** Qué se le cae la primera vez que se le quiebra el hielo (queda el hombre) y qué la segunda (queda lo que late): la del pecho se la arranca de adentro lo que tiene ahí. */ const CAE: readonly RegExp[] = [/^placa_(pecho_r|panza_l|panza_r|flanco|hombro_l|brazo_l|ante_l|ante_r|falda_l|falda_c)$/, /^placa_(pecho_l|silla|hombro_r|brazo_r|ante_r2|falda_r|falda_d)$/];
/** Cuánto dura cada aviso de los suyos: lo que miden sus clips. */ const AVISO: Record<string, [string, number, number]> = { aliento: ['aliento', 0.95, 0.14], hachazo: ['hachazo', 1.15, 0.12], juraron: ['llamar', 0.95, 0.14], quiebre: ['quiebre', 3, 0.16] };
interface Gesto { n: string; t: number; mez: number }
interface Caida { i: number; P: V3; Q: Q4; v: V3; w: V3; n: V3; quieta: boolean; t: number; toca: boolean }
interface Guardado { fase: number; suelta: Caida[] }
export type Muerte = 'cae' | 'anda' | 'sienta' | 'sentado';

export class HjaldurVivo {
  v: VivoHjaldur; /** dónde está su trono: el medio del asiento en el piso, y hacia dónde mira. Lo pone TronoHjaldur; si nadie lo puso, se sienta donde nació */ trono: { x: number; z: number; giro: number } | null = null; /** por dónde va su muerte, y cuánto lleva ahí */ muerte: { en: Muerte; t: number } | null = null; /** se le abrió la mano */ alAbrir: (() => void) | null = null;
  private t = 0; private luz: any = null; private sin: number[] = []; private caidas: Caida[] = []; private clavos: Clavos; private pies: any; private e: Ent3 | null = null; private j: Juego | null = null; fase = 0; private faseV = 0; private cola: Gesto | null = null; private asiento: 'no' | 'sentado' | 'levanta' = 'no'; private tA = 0;
  private raja = 0; private duele = 0; private la = 0; private vaho = 0; private pulso = 1.4; private vida = -1; private nieva = 0; private carbon = 0; private yaLatio = false; /** el reloj de lo que tiene adentro */ private hondo = 0; private mojado = 0; private evC: unknown = null; private evT = 0; private mez: { t: number; dur: number; P: A; Q: A } | null = null; private sopla = 0; private junta = 0; private camino: [number, number][] = []; private va = 0; private hacha: { P: V3; Q: Q4 } | null = null; private X = 0; private Z = 0; private gi = 0; private placas: Map<string, number>; private anda = 0; private luzMano: any = null; private barba: Colgante[] = []; private tapa: Apoyo | null = null; private frente: V3 = [0, 0, 1]; private huella: [number, number][] = [[1e9, 0], [1e9, 0]];
  constructor(private M: Mundo3D, private a: Actor | null, private c: Cuerpo, o: { fase?: number; raja?: number; late?: number; vaho?: number; carbon?: number; muere?: number; /** sin estas placas */ sin?: string; luz?: number } = {}) {
    this.v = pielHjaldur(c.o); void laCara(); this.v.a.set(o.fase ?? 0, o.raja ?? 0, 0, 0); this.v.b.set(o.late ?? 0, o.vaho ?? 0, 0, o.muere ?? 0); this.v.c.x = o.carbon ?? 0; this.placas = new Map(c.md.huesos.map((h, i) => [h.n, i] as [string, number]).filter(([n]) => n.startsWith('placa_')));
    if (o.sin) { const q = new RegExp(o.sin); for (const [n, i] of this.placas) if (q.test(n)) this.sin.push(i); } { /* la barba pesa y cuelga: acá, y no con el resorte de todos, que la dejaba tiesa contra el pecho */ for (const n of ['barba_m', 'barba_l', 'barba_r']) { const h = [1, 2, 3].map((i) => c.md.ix.get(`${n}_${i}`) ?? -1); if (h[0] >= 0 && h[2] >= 0) this.barba.push({ h, P: [], V: [], listo: false }); } for (const q of c.md.cadenas as any[]) if (this.barba.some((b) => b.h[0] === q.h[0])) q.fija = true; const i = c.md.ix.get('spine_03')! * 16, I = c.md.inv; this.frente = [I[i + 8], I[i + 9], I[i + 10]]; const l = Math.hypot(...this.frente) || 1; this.frente = [this.frente[0] / l, this.frente[1] / l, this.frente[2] / l]; } if ((M as any).nieve) c.hunde = 0.1; this.clavos = new Clavos(c); this.pies = Object.create(c, { talla: { value: 2.5 } }); (c as any).choca = { paso: (q: Cuerpo, dt: number) => this.peina(q as any, dt) }; const antes = c.toca; c.toca = (L, dt) => { antes?.(L, dt); if (this.a) this.mueve(L); };
    if (a) { const im = new Image(); im.onload = () => (((globalThis as any).__retratos3d ??= {}).rey_escarcha = im); im.src = RAIZ + 'ui/jefe_hjaldur.webp'; /* (el de su presentación) */ }
    if (a) { /* (a alguien tan grande el baño blanco de cada golpe lo lavaba entero: lo que le duele se le ve en el cuerpo) */ const B = c.u.uBano.value as { set: (x: number, y: number, z: number, w: number) => unknown }, pone = B.set.bind(B); B.set = (x, y, z, w) => pone(x, y, z, w * 0.16); }
    if (o.luz !== 0) { this.luz = (M as any).luz(0, 0, 0, 7.5, [3.0, 2.5, 2.1].map((x) => x * (o.luz ?? 1)), 1e9, 0); this.luz.baile = 0; } if (!G.__sinPesoHjaldur) this.tapa = new Apoyo(3); if (a) { const de = a.malla.bind(a), k = calidad.movil ? 1 : 0; (a as any).malla = (n: number) => de(n === 2 ? 2 : k); de(k); }
  }
  /** Un punto de un hueso suyo, en el mundo. */ punto(n: string): V3 { const p = this.c.hueso(n); return [p.x, p.y, p.z]; }
  /** Lo sienta en su trono, quieto, hasta que alguien lo despierte. */ sentado() { this.asiento = 'sentado'; this.tA = 0; }
  /** Se levanta: 5,2 s. Da cuánto tarda. */ levanta(): number { if (this.asiento !== 'levanta') { this.asiento = 'levanta'; this.tA = 0; } return this.c.md.clips.get('levantarse')?.dur ?? 5.2; }
  /** ¿Está en el trono, o parándose? (mientras tanto no pelea) */ get enTrono() { return this.asiento !== 'no'; }
  // ------------------------------------------------------------------ en qué anda
  private que(m: Monstruo, e: Estado | null, dt: number): Gesto | null {
    const at = e?.at as any, c = this.c, sigue = (n: string, t: number, mez: number): Gesto => (this.cola = { n, t, mez });
    if (this.muerte) return this.muere(dt);
    if (this.asiento === 'sentado') { this.tA += dt; return { n: 'sentado', t: this.tA, mez: 0.5 }; } if (this.asiento === 'levanta') { this.tA += dt; const k = c.md.clips.get('levantarse')!; if (this.tA < k.dur) return { n: 'levantarse', t: this.tA, mez: 0.3 }; this.asiento = 'no'; }
    if (e?.trans) { const n = (e.trans.f as any).entra < 0.5 ? 'fase_3' : 'fase_2', k = c.md.clips.get(n)!; return sigue(n, (e.trans.t / Math.max(0.2, e.trans.dur)) * k.dur, 0.12); }
    if (at) { const q = AVISO[at.def.id as string]; if (q) { const [n, av, mez] = q, tt = at.fase === 'aviso' ? (at.t / at.aviso) * av : at.fase === 'accion' ? av + at.t : av + (at.accion ?? at.def.accion) + at.t; return sigue(n, tt, mez); } }
    if (m.aturdido > 0 && (m as any).congelado <= 0) { this.cola = null; return { n: 'rodillas', t: this.t, mez: 0.3 }; }
    if (this.cola) { this.cola.t += dt; const k = c.md.clips.get(this.cola.n); if (k && this.cola.t < k.dur - 0.05 && this.a!.v < 0.6 && m.acc !== 'atacar') return this.cola; this.cola = null; }
    return null;
  }
  /** Su muerte, paso a paso. El hacha se queda donde cayó; él no. */
  private muere(dt: number): Gesto {
    const M = this.M, D = this.muerte!, k = (n: string) => this.c.md.clips.get(n)!; D.t += dt;
    if (D.en === 'cae') { if (D.t < k('morir_cae').dur) return { n: 'morir_cae', t: D.t, mez: 0.12 }; { const i = this.c.md.ix.get('hacha')!, g = this.c as any; this.hacha = { P: [g.gp[i * 3], g.gp[i * 3 + 1], g.gp[i * 3 + 2]], Q: [g.gq[i * 4], g.gq[i * 4 + 1], g.gq[i * 4 + 2], g.gq[i * 4 + 3]] }; } const q = this.trono!, fx = Math.sin(q.giro), fz = Math.cos(q.giro), x = q.x + fx * TRAS, z = q.z + fz * TRAS, antes: [number, number] = [x + fx * 2.6, z + fz * 2.6]; this.camino = (buscarCamino(M.z, this.X, this.Z, antes[0], antes[1]) ?? [antes]).slice(0, 60).concat([[x, z]]); D.en = 'anda'; D.t = 0; }
    if (D.en === 'anda') {
      let d = 0; { let a = this.X, b = this.Z; for (const [u, w] of this.camino) { d += Math.hypot(u - a, w - b); a = u; b = w; } } const cl = k('caminar_sin'), paso = ((cl as any).zancada ?? 4.38) / cl.dur, v = paso * lim(0.9, 1.45, 0.75 + d / 22) * ss(0, 0.5, D.t); let da = v * dt; this.anda += da / ((cl as any).zancada ?? 4.38);
      while (da > 0 && this.camino.length) { const [u, w] = this.camino[0], l = Math.hypot(u - this.X, w - this.Z); if (l <= da + 1e-4) { this.X = u; this.Z = w; da -= l; this.camino.shift(); } else { this.X += ((u - this.X) / l) * da; this.Z += ((w - this.Z) / l) * da; this.va = Math.atan2(u - this.X, w - this.Z); da = 0; } } const gT = this.camino.length ? this.va : vuelta(this.trono!.giro + Math.PI); this.gi = vuelta(this.gi + lim(-1.9 * dt, 1.9 * dt, vuelta(gT - this.gi)));
      if (this.camino.length || Math.abs(vuelta(gT - this.gi)) > 0.06) return { n: 'caminar_sin', t: this.anda * cl.dur, mez: 0.45 }; this.agarra(0.55); this.gi = this.trono!.giro; D.en = 'sienta'; D.t = 0; /* (el clip ya arranca de cara al trono: se pasa de uno a otro por donde están las cosas en el mundo) */
    }
    if (D.en === 'sienta' && D.t >= k('morir_1').dur) { D.en = 'sentado'; D.t = 0; } return { n: 'morir_1', t: D.en === 'sentado' ? k('morir_1').dur : D.t, mez: 0 };
  }
  /** Lo que sigue arranca desde donde está cada hueso ahora, en el mundo. */ private agarra(dur: number) { const g = this.c as any; this.mez = { t: 0, dur, P: g.gp.slice(), Q: g.gq.slice() }; }
  // ------------------------------------------------------------------ cada cuadro
  /** Corre antes de que el actor se mueva (actores.ts). */
  paso(j: Juego, dt: number) {
    const a = this.a!, m = a.e as Monstruo, c = this.c, e = estadoDe(m), y = m as any; this.j = j; this.t += dt; if (!this.e) this.nace(y); this.e = y; if (dt <= 0) return;
    if (m.muerto && !this.muerte) { this.muerte = { en: 'cae', t: 0 }; this.X = a.x; this.Z = a.z; this.gi = a.giro; a.muerto = true; a.tMuerto = 0; y.durCaida ??= 3.2; this.trono ??= { x: m.ox - Math.sin(a.giro) * TRAS, z: m.oy - Math.cos(a.giro) * TRAS, giro: a.giro }; this.cola = null; this.asiento = 'no'; this.golpea(1); this.nieva = 0; }
    if (e) { if (e.trans) { const f = (e.trans.f as any).entra < 0.5 ? 2 : 1; if (this.fase < f - 1) this.cambia(f - 1); } else if (e.fase > this.fase) this.cambia(e.fase); }
    if (this.vida >= 0 && m.vida < this.vida - m.vidaMax * 0.002) this.duele = Math.min(1, this.duele + 0.25 + (8 * (this.vida - m.vida)) / m.vidaMax); this.vida = m.vida; this.duele *= Math.exp(-dt * 3.4);
    const g = this.que(m, e, dt); if (g) { const k = c.md.clips.get(g.n)!, t = k.bucle ? ((g.t % k.dur) + k.dur) % k.dur : lim(0, k.dur - 1e-3, g.t); if (c.arriba.c !== k) c.pon(g.n, g.mez); if (!this.muerte && !this.enTrono) this.gira(a, m, e, j, dt); else if (this.enTrono && this.trono) { this.gi = this.trono.giro; this.X = this.trono.x + Math.sin(this.gi) * TRAS; this.Z = this.trono.z + Math.cos(this.gi) * TRAS; m.x = this.X; m.y = this.Z; /* (sentado o parándose no camina: que la pelea lo tenga donde se lo ve) */ } a.actua = { clip: g.n, t, giro: this.gi }; if (this.muerte || (this.enTrono && this.trono)) { a.x = this.X; a.z = this.Z; } } else { a.actua = null; this.gi = a.giro; }
    this.mandos(m, e, g, dt); this.momentos(); this.soplos(dt); a.visible = true;
  }
  /** Hacia dónde mira mientras pega: a donde va a caer el golpe, y de ahí no se mueve. */ private gira(a: Actor, m: Monstruo, e: Estado | null, j: Juego, dt: number) { const at = e?.at as any, id = at?.def.id, an = at?.d?.ang as number | undefined, h = (m.objetivo ?? j.heroe) as { x: number; y: number }; let g = this.gi; if (an !== undefined && (id === 'aliento' || id === 'hachazo')) g = Math.atan2(Math.cos(an), Math.sin(an)); else if (at && at.fase === 'aviso' && at.t < 0.5) g = Math.atan2(h.x - a.x, h.y - a.z); this.gi = vuelta(this.gi + vuelta(g - this.gi) * (1 - Math.exp(-dt * 6))); }
  private nace(y: any) { const q = y.hj3d as Guardado | undefined; /* (si el cuerpo se soltó y volvió, lo que ya se le cayó sigue en el piso) */ if (q) { this.fase = this.faseV = q.fase; this.caidas = q.suelta; } else y.hj3d = { fase: 0, suelta: this.caidas } as Guardado; if (G.__hjaldurSentado) this.sentado(); }
  /** Se le quiebra lo que llevaba encima hasta la fase `f`. */
  private cambia(f: number) { for (let k = this.fase; k < f; k++) this.pendiente = k + 1; this.fase = f; (this.e as any).hj3d.fase = f; if (!(estadoDe(this.a!.e as Monstruo)?.trans)) this.suelta(f); }
  private pendiente = 0;
  private suelta(f: number) {
    this.pendiente = 0; const g = this.c as any, o = this.c.hueso('spine_02'), ya = new Set(this.caidas.map((q) => q.i)), F = fichaDe('hjaldur').placas ?? {};
    for (let k = 0; k < f; k++) for (const [n, i] of this.placas) { if (ya.has(i) || !CAE[k].test(n)) continue; const P: V3 = [g.gp[i * 3], g.gp[i * 3 + 1], g.gp[i * 3 + 2]], dx = P[0] - o.x, dz = P[2] - o.z, l = Math.hypot(dx, dz) || 1, fu = n === 'placa_pecho_l' ? 1.9 : n === 'placa_silla' ? 0.35 : rnd(0.6, 1.25); this.caidas.push({ i, P, Q: [g.gq[i * 4], g.gq[i * 4 + 1], g.gq[i * 4 + 2], g.gq[i * 4 + 3]], v: [(dx / l) * 3.6 * fu + rnd(-0.6, 0.6), rnd(1.5, 4) * Math.min(1.2, fu), (dz / l) * 3.6 * fu + rnd(-0.6, 0.6)], w: [rnd(-5, 5), rnd(-3, 3), rnd(-5, 5)], n: (F[n.slice(6)]?.n as V3) ?? [0, 0, 1], quieta: false, t: 0, toca: false }); this.astillas(P, 5, 2.2); }
  }
  private astillas(P: V3, n: number, f: number) { for (let i = 0, N = Math.ceil(n * (calidad.movil ? 0.5 : 1)); i < N; i++) { const b = R() * TAU, v = rnd(0.3, 1) * f; this.M.motas.echa({ x: P[0], y: P[1], z: P[2], vx: Math.cos(b) * v, vy: rnd(0.4, 1.6) * f, vz: Math.sin(b) * v, dur: rnd(0.5, 1.1), r: 0.62, g: 0.78, b: 0.82, ta: rnd(0.018, 0.05), gr: 15, roce: 0.4, rebota: 0.2 } as any); } }
  /** Lo que le golpea adentro. */ private golpea(k: number) { this.la = Math.max(this.la, k); this.vaho = Math.min(1, this.vaho + 0.4 * k); if (this.fase > 1 && this.j) { const p = this.c.hueso('spine_03'); sonarEn(this.j, 'paso', p.x, p.z, 0.2 * k, 0.34); } }
  // ------------------------------------------------------------------ los mandos de su materia, sus luces
  private mandos(m: Monstruo, e: Estado | null, g: Gesto | null, dt: number) {
    const at = this.enTrono ? null : (e?.at as any), D = this.muerte, carga = this.asiento === 'levanta' ? ss(0.9, 1.5, this.tA) * (1 - ss(2.6, 3.2, this.tA)) : at && at.fase === 'aviso' ? ss(0.05, 1, at.t / at.aviso) * (at.def.id === 'juraron' ? 0.55 : 1) : at && at.fase === 'accion' ? 1 : e?.trans ? 0.8 : 0; this.raja += (carga - this.raja) * (1 - Math.exp(-dt * (carga > this.raja ? 9 : 2.6))); this.faseV += lim(-dt * 2.5, dt * 2.5, (this.pendiente ? this.fase - 1 : this.fase) - this.faseV);
    if (this.fase > 1 && !this.pendiente && !D && !e?.trans) { this.pulso -= dt; if (this.pulso < 0) { this.golpea(rnd(0.55, 1)); this.pulso = R() < 0.32 ? rnd(0.2, 0.34) : rnd(0.7, 2.1); } } this.la *= Math.exp(-dt * 5.5); this.vaho = Math.max(0, this.vaho - dt * 0.34); { const s = D && (D.en === 'sienta' || D.en === 'sentado') ? (D.en === 'sentado' ? 99 : D.t) : 0; this.hondo += dt * (0.4 + (this.fase > 1 ? 0.5 : 0) + 1.7 * this.la) * (1 - ss(2.5, 5.2, s)); if (s) this.vaho = Math.max(this.vaho, ss(5.2, 9.5, s)); } void m;
    if (D && (D.en === 'sentado' || (D.en === 'sienta' && D.t > 13.8))) this.nieva = Math.min(1, this.nieva + dt / 11); this.mojado = Math.min(1, this.mojado + dt * 0.02);
    if (D && !this.yaLatio && (D.en === 'sentado' || (D.en === 'sienta' && D.t > 12.1)) && this.j && !this.j.heroe.muerto) { const p = this.c.hueso('hand_l'), h = this.j.heroe; if (Math.hypot(h.x - p.x, h.y - p.z) < 4.2) { this.yaLatio = true; this.carbon = 1e-3; this.tC = 0; sonarEn(this.j, 'paso', p.x, p.z, 0.1, 0.5); } } if (this.carbon > 0) { this.tC += dt; this.carbon = this.tC > 2.6 ? 0 : Math.max(1e-4, ss(0, 0.16, this.tC) * (1 - ss(0.3, 2.5, this.tC))); }
    const k = this.v; k.a.set(this.faseV, this.raja, this.duele, this.t); k.b.set(Math.min(1, this.la), this.vaho, 0, this.nieva); k.c.x = this.carbon; k.c.y = this.hondo; k.c.z = 1; void g;
  } private tC = 0;
  // ------------------------------------------------------------------ el cuerpo, encima de lo que dice el clip
  private gr(L: A, n: string, x: number, y: number, z: number) { const i = this.c.md.ix.get(n); if (i === undefined) return; const k = i * 4; let q: Q4 = [L[k], L[k + 1], L[k + 2], L[k + 3]]; if (z) q = qm(q, qe(0, 0, 1, z)); if (y) q = qm(q, qe(0, 1, 0, y)); if (x) q = qm(q, qe(1, 0, 0, x)); L[k] = q[0]; L[k + 1] = q[1]; L[k + 2] = q[2]; L[k + 3] = q[3]; }
  private mueve(L: A) {
    const t = this.t, n = this.c.arriba.c.n, mi = this.c.mira; if (mi) mi.w *= n === 'hachazo' ? 1 - ss(0.9, 1.05, this.c.arriba.t) : /^(llamar|quiebre|fase_|rodillas|levantarse|sentado)/.test(n) ? 0.12 : 1;
    if (this.la > 0.01) { const k = this.la; this.gr(L, 'spine_03', -0.085 * k, 0, 0.03 * k); this.gr(L, 'clavicle_l', 0, 0, 0.10 * k); this.gr(L, 'clavicle_r', 0, 0, -0.06 * k); this.gr(L, 'Head', 0.05 * k, 0, 0); }
    if (this.fase === 1 && !this.muerte) { /* (el que salió de abajo del hielo tiene frío) */ const r = Math.max(0, Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1)) * 0.022 + 0.0035; this.gr(L, 'spine_03', r * Math.sin(t * 53), 0, r * 0.7 * Math.sin(t * 47 + 1)); this.gr(L, 'clavicle_r', 0, 0, r * Math.sin(t * 59 + 2)); this.gr(L, 'clavicle_l', 0, 0, -r * Math.sin(t * 61)); this.gr(L, 'quijada', r * 1.6 * Math.max(0, Math.sin(t * 66)), 0, 0); }
    if (this.duele > 0.02) this.gr(L, 'ceja_l', 0, 0, 0);
  }
  /** Ya con los huesos en el mundo: las placas que se le cayeron, el hacha que quedó tirada y los pies que no se corren. */
  private peina(c: { gp: A; gq: A }, dt: number) {
    for (const i of this.sin) c.gp[i * 3 + 1] = -60; const M = this.M, pon = (i: number, P: V3, Q: Q4) => { c.gp[i * 3] = P[0]; c.gp[i * 3 + 1] = P[1]; c.gp[i * 3 + 2] = P[2]; c.gq[i * 4] = Q[0]; c.gq[i * 4 + 1] = Q[1]; c.gq[i * 4 + 2] = Q[2]; c.gq[i * 4 + 3] = Q[3]; };
    if (this.mez) { const q = this.mez; q.t += dt; const s = ss(0, 1, q.t / q.dur); if (s >= 1) this.mez = null; else for (let i = 0, n = c.gp.length / 3; i < n; i++) { const a = i * 3, b = i * 4; for (let k = 0; k < 3; k++) c.gp[a + k] = q.P[a + k] * (1 - s) + c.gp[a + k] * s; const u = q.Q, d = u[b] * c.gq[b] + u[b + 1] * c.gq[b + 1] + u[b + 2] * c.gq[b + 2] + u[b + 3] * c.gq[b + 3] < 0 ? -1 : 1, w = qn([u[b] * (1 - s) * d + c.gq[b] * s, u[b + 1] * (1 - s) * d + c.gq[b + 1] * s, u[b + 2] * (1 - s) * d + c.gq[b + 2] * s, u[b + 3] * (1 - s) * d + c.gq[b + 3] * s]); for (let k = 0; k < 4; k++) c.gq[b + k] = w[k]; } }
    this.cuelga(c, dt); { const i = this.c.md.ix.get('carbon'), k = this.c.arriba, s = 1 + 0.62 * (k.c.n === 'morir_1' ? ss(9.9, 11.3, k.t) : 0); if (i !== undefined) (this.c as any).pistaE.set(i, [s, s, s]); /* (cerrada, no le cabe más grande) */ }
    if (dt > 0) { this.clavos.paso(this.pies, dt * 0.5, (x, z) => M.altura(x, z) - this.c.hunde); this.marca(c); }
    if (this.hacha) pon(this.c.md.ix.get('hacha')!, this.hacha.P, this.hacha.Q);
    for (const q of this.caidas) { if (!q.quieta && dt > 0) this.rueda(q, Math.min(dt, 0.05)); pon(q.i, q.P, q.Q); }
  }
  /** La huella de cada pie, de su tamaño, donde se clavó. */
  private marca(c: { gp: A }) { const ra = (this.M as any).nieve?.rastro; if (!ra) return; this.clavos.pies.forEach((q, f) => { if (q.que !== 'clavado') return; const a = q.c * 3, b = q.bola * 3, dx = c.gp[b] - c.gp[a], dz = c.gp[b + 2] - c.gp[a + 2], l = Math.hypot(dx, dz) || 1, x = (c.gp[a] + c.gp[b]) / 2 + (dx / l) * 0.16, z = (c.gp[a + 2] + c.gp[b + 2]) / 2 + (dz / l) * 0.16, u = this.huella[f]; if (Math.hypot(x - u[0], z - u[1]) < 0.3) return; u[0] = x; u[1] = z; ra.pon(x, z, Math.atan2(dx, dz), 0.40, 0.92, 1, 0); }); }
  /** La barba: agua helada, que pesa. Cuelga a plomo, se mueve tarde, y se apoya en el pecho: nunca más adentro que donde la puso el movimiento. */
  private cuelga(c: { gp: A; gq: A }, dt: number) {
    const gp = c.gp, gq = c.gq, po = (i: number): V3 => [gp[i * 3], gp[i * 3 + 1], gp[i * 3 + 2]], re = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], un = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, e3 = this.c.md.ix.get('spine_03')!, q3: Q4 = [gq[e3 * 4], gq[e3 * 4 + 1], gq[e3 * 4 + 2], gq[e3 * 4 + 3]], F = qv(q3, this.frente), hondo = (p: V3) => p[0] * F[0] + p[1] * F[1] + p[2] * F[2];
    for (const b of this.barba) {
      const A0 = po(b.h[0]), A1 = po(b.h[1]), A2 = po(b.h[2]), L = [Math.hypot(...re(A1, A0)), Math.hypot(...re(A2, A1)), 0]; L[2] = L[1] * 0.95; const u = un(re(A2, A1)), T: V3[] = [A1, A2, [A2[0] + u[0] * L[2], A2[1] + u[1] * L[2], A2[2] + u[2] * L[2]]]; if (!b.listo || Math.hypot(...re(b.P[0], A1)) > 2.5) { b.P = T.map((q) => [...q] as V3); b.V = T.map(() => [0, 0, 0] as V3); b.listo = true; }
      if (dt > 0) for (let s = 0; s < 2; s++) { const h = Math.min(dt, 0.05) / 2; let a = A0; for (let k = 0; k < 3; k++) { const P = b.P[k], V = b.V[k], cu = [0.5, 0.8, 0.9][k], g: V3 = [T[k][0] + (a[0] - T[k][0]) * cu, T[k][1] + (a[1] - L[k] - T[k][1]) * cu, T[k][2] + (a[2] - T[k][2]) * cu]; for (let i = 0; i < 3; i++) { V[i] += ((g[i] - P[i]) * 52 - V[i] * 5.4) * h; P[i] += V[i] * h; } const d = re(P, a), l = L[k] / (Math.hypot(...d) || 1); for (let i = 0; i < 3; i++) P[i] = a[i] + d[i] * l; const f = hondo(T[k]) - 0.03 - hondo(P); if (f > 0) for (let i = 0; i < 3; i++) { P[i] += F[i] * f; V[i] *= 0.92; } a = P; } }
      const S0 = [re(A1, A0), re(A2, A1), re(T[2], A2)], S1 = [re(b.P[0], A0), re(b.P[1], b.P[0]), re(b.P[2], b.P[1])]; for (let k = 0; k < 3; k++) { const i = b.h[k], q = qn(qm(arco(un(S0[k]), un(S1[k])), [gq[i * 4], gq[i * 4 + 1], gq[i * 4 + 2], gq[i * 4 + 3]])); for (let n = 0; n < 4; n++) gq[i * 4 + n] = q[n]; if (k) for (let n = 0; n < 3; n++) gp[i * 3 + n] = b.P[k - 1][n]; }
    }
  }
  /** Una placa que cae: pesa, pega, se acuesta y ahí se queda. */
  private rueda(q: Caida, dt: number) {
    const M = this.M; q.t += dt; q.v[1] -= 21 * dt; for (let k = 0; k < 3; k++) q.P[k] += q.v[k] * dt; const w = Math.hypot(...q.w); if (w > 0.01) q.Q = qn(qm(qe(q.w[0] / w, q.w[1] / w, q.w[2] / w, w * dt), q.Q)); const y = M.altura(q.P[0], q.P[2]) + 0.07, N = qv(q.Q, q.n), baja = q.P[1] - y; if (baja > 0.02) return;
    if (!q.toca && this.j) { q.toca = true; sonarEn(this.j, 'jefe_hielo_forma', q.P[0], q.P[2], 0.22, rnd(0.55, 0.9)); this.astillas(q.P, 3, 1.3); M.estado.hiela(q.P[0], q.P[2], 0.6, 0.5); } q.P[1] = y; q.v[1] = q.v[1] < -2.5 ? q.v[1] * -0.2 : 0; const f = Math.exp(-dt * 9); q.v[0] *= f; q.v[2] *= f; for (let k = 0; k < 3; k++) q.w[k] *= Math.exp(-dt * 14);
    const s = N[1] >= 0 ? 1 : -1, a = arco(N, [0, s, 0]), u = 1 - Math.exp(-dt * 10); q.Q = qn(qm(qn([a[0] * u, a[1] * u, a[2] * u, 1 - u + a[3] * u]), q.Q)); if (Math.abs(N[1]) > 0.995 && Math.hypot(q.v[0], q.v[2]) < 0.05 && q.t > 0.8) q.quieta = true;
  }
  // ------------------------------------------------------------------ lo que pasa en cada momento de un movimiento
  private momentos() { const k = this.c.arriba, a = this.evC === k.c ? this.evT : k.t - 1e-3, b = k.t; this.evC = k.c; this.evT = b; if (b <= a && !k.c.bucle) return; for (const q in k.c.ev) { const u = k.c.ev[q]; if (b >= a ? u > a && u <= b : u > a || u <= b) this.pasa(q); } }
  private pasa(q: string) {
    const M = this.M, j = this.j!, c = this.c, h = j.heroe, son = (n: string, p: V3, v: number, t = 1) => sonarEn(j, n, p[0], p[2], v, t), tiembla = (k: number, p: V3) => (j.sacudida = Math.max(j.sacudida, k * Math.max(0, 1 - Math.hypot(p[0] - h.x, p[2] - h.y) / 20))), P = (n: string) => this.punto(n);
    if (q === 'pisa_l' || q === 'pisa_r' || q === 'planta') { const r = q !== 'pisa_l', p = P(r ? 'ball_r' : 'ball_l'); M.estado.hiela(p[0], p[2], r ? 1.25 : 0.95, 0.95); son('paso', p, 0.36, rnd(0.4, 0.48)); son('jefe_hielo_forma', p, r ? 0.13 : 0.07, rnd(1.2, 1.5)); tiembla(q === 'planta' ? 0.16 : 0.06, p); M.poder.nubes.echa({ x: p[0], y: M.altura(p[0], p[2]) + 0.18, z: p[2], r: 0.7, dur: 0.9, cl: NUBE.frio, k: 0.4, crece: 1.1, vy: 0.25 }); if (q === 'planta') this.astillas(p, 9, 1.8); }
    else if (q === 'baston' || q === 'toca') { const i = c.md.ix.get('hacha')!, g = c as any, p: V3 = [g.gp[i * 3], g.gp[i * 3 + 1], g.gp[i * 3 + 2]]; son('paso', p, q === 'toca' ? 0.3 : 0.16, 0.75); M.estado.hiela(p[0], p[2], 0.5, 0.6); if (q === 'toca') tiembla(0.07, p); }
    else if (q === 'gota') { const p = P('barba_m_3'); son('jefe_hielo_forma', p, 0.05, 1.9); } else if (q === 'cruje') { const p = P('pelvis'); if (c.arriba.c.n === 'levantarse') { son('jefe_quiebre_aviso', p, 0.5, 0.8); tiembla(0.1, p); this.astillas(p, 12, 1.6); } else son('hueso_cruje', p, 0.3, 0.6); }
    else if (q === 'arranca' || q === 'piso') { const p = P(q === 'piso' ? 'foot_r' : 'spine_02'); son('jefe_quiebre', p, q === 'piso' ? 0.35 : 0.7, q === 'piso' ? 1.2 : 0.85); tiembla(q === 'piso' ? 0.12 : 0.3, p); this.astillas(p, q === 'piso' ? 9 : 22, 2.6); if (q === 'arranca') M.poder.revientaFrio(p[0], p[2], 1.6, p[1]); }
    else if (q === 'tira' || q === 'tira_2' || q === 'suelta' || q === 'clava' || q === 'saca') { if (q === 'suelta' && c.arriba.c.n === 'fase_3') { this.quiebra(); return; } const p = P('hacha'), u = this.filo(); son('jefe_hielo_forma', u, 0.24, 0.6); this.astillas(u, q === 'clava' ? 14 : 6, 1.8); if (q === 'clava') { M.estado.hiela(u[0], u[2], 1.6, 1); tiembla(0.16, u); son('jefe_hachazo', u, 0.4, 0.9); } void p; }
    else if (q === 'golpe') { const u = this.filo(), n = c.arriba.c.n; if (n === 'hachazo') { M.estado.hiela(u[0], u[2], 2.1, 1); this.astillas(u, 22, 3); (M as any).nieve?.rastro?.pon(u[0], u[2], this.gi + 0.2, 0.22, 1.15, 1, 2); /* (el tajo) */ } else if (n === 'quiebre') this.astillas(u, 26, 3.4); }
    else if (q === 'quiebra') this.quiebra(); else if (q.startsWith('late_')) this.golpea(q === 'late_3' ? 1.2 : q === 'late_2' ? 0.85 : 0.6); else if (q === 'sopla') { this.sopla = 0.42; } else if (q === 'junta') this.junta = 0.72;
    else if (q === 'cae_hacha') { const p = this.filo(); son('jefe_hachazo', p, 0.55, 0.8); tiembla(0.2, p); this.astillas(p, 10, 1.6); M.estado.hiela(p[0], p[2], 1.5, 0.8); } else if (q === 'apoya') son('hueso_cruje', P('hand_r'), 0.16, 0.9); else if (q === 'asienta') { const p = P('pelvis'); son('hueso_cruje', p, 0.4, 0.5); tiembla(0.08, p); this.golpea(0.3); this.astillas(p, 6, 0.9); } else if (q === 'capa') son('jefe_hielo_forma', P('hand_r'), 0.14, 0.7); else if (q === 'abre') this.alAbrir?.();
  }
  /** Donde está el filo del hacha. */ private filo(): V3 { const i = this.c.md.ix.get('hacha')!, g = this.c as any, u = qv([g.gq[i * 4], g.gq[i * 4 + 1], g.gq[i * 4 + 2], g.gq[i * 4 + 3]], [0.22 * 2.5 * METRO, 1.34 * 2.5 * METRO, 0]); return [g.gp[i * 3] + u[0], Math.max(this.M.altura(g.gp[i * 3] + u[0], g.gp[i * 3 + 2] + u[2]) + 0.05, g.gp[i * 3 + 1] + u[1]), g.gp[i * 3 + 2] + u[2]]; }
  private quiebra() { const p = this.punto('spine_03'), j = this.j!; sonarEn(j, 'jefe_quiebre', p[0], p[2], 0.8, 1); j.sacudida = Math.max(j.sacudida, 0.35); this.M.poder.revientaFrio(p[0], p[2], 2.2, p[1] - 0.6); this.suelta(this.fase); }
  /** El aire que junta, y el que suelta. */
  private soplos(dt: number) {
    const M = this.M, b = this.punto('quijada'), s = Math.sin(this.gi), z = Math.cos(this.gi), k = calidad.movil ? 0.5 : 1; this.pu += dt;
    if (this.junta > 0) { this.junta -= dt; while (this.pu > 0.022 / k) { this.pu -= 0.022 / k; const a = this.gi + rnd(-1.1, 1.1), d = rnd(1.6, 4.2), y = rnd(-4.5, 1.5), x0 = b[0] + Math.sin(a) * d, z0 = b[2] + Math.cos(a) * d, y0 = Math.max(M.altura(x0, z0) + 0.1, b[1] + y), T1 = rnd(0.28, 0.46); M.motas.echa({ x: x0, y: y0, z: z0, vx: (b[0] - x0) / T1, vy: (b[1] - y0) / T1, vz: (b[2] - z0) / T1, dur: T1, r: 0.72, g: 0.84, b: 0.9, ta: rnd(0.016, 0.034), gr: 0, roce: 0, rebota: 0 } as any); } }
    else if (this.sopla > 0) { this.sopla -= dt; while (this.pu > 0.015 / k) { this.pu -= 0.015 / k; const a = this.gi + rnd(-0.34, 0.34), v = rnd(9, 14), baja = (b[1] - M.altura(b[0], b[2])) / 0.55; M.poder.nubes.echa({ x: b[0] + s * 0.5, y: b[1] - 0.15, z: b[2] + z * 0.5, r: rnd(0.35, 0.6), dur: rnd(0.5, 0.85), cl: R() < 0.6 ? NUBE.frio : NUBE.vapor, k: 0.75, crece: 3.1, vx: Math.sin(a) * v, vy: -baja * rnd(0.55, 1), vz: Math.cos(a) * v, lento: 1.5 } as any); } } else this.pu = 0;
  } private pu = 0;
  // ------------------------------------------------------------------ de taller (herramientas/acto3d/hjaldur_mira.cjs): un cuerpo suelto, sin pelea
  antes(dt: number, _t = 0) { this.t += dt; this.v.a.w = this.t; this.v.c.y = this.t * 0.9; }
  despues(_dt: number) { this.alumbra(); }
  /** Lo que alumbra lo que tiene en la mano: chico, desde abajo de los dedos. */
  private brasa() { const k = this.v.c.x, q = this.luzMano; if (k > 0) { const i = this.c.md.ix.get('carbon'), g = (this.c as any).gp as A; if (i === undefined) return; if (!q) { this.luzMano = (this.M as any).luz(g[i * 3], g[i * 3 + 1] + 0.5, g[i * 3 + 2], 5.5, [3.4, 1.15, 0.3], 1e9, 0); this.luzMano.baile = 0; return; } q.x = g[i * 3]; q.y = g[i * 3 + 1] + 0.42; q.z = g[i * 3 + 2]; q.vive = 0; for (let n = 0; n < 3; n++) q.c[n] = [3.4, 1.15, 0.3][n] * k * 2.6; } else if (q) { q.dura = 0; this.luzMano = null; } }
  /** Una luz baja que le busca la cara, del lado de quien mira. */
  alumbra() { this.brasa(); if (this.tapa) { const g = (this.c as any).gp as A, M = this.M; this.clavos.pies.forEach((p, f) => { const a = p.c * 3, b = p.bola * 3, x = (g[a] + g[b]) / 2, z = (g[a + 2] + g[b + 2]) / 2, y = M.altura(x, z), al = lim(0, 1, 1 - (Math.min(g[a + 1] - 0.5, g[b + 1]) - y) / 0.9); this.tapa!.pon(f, x, y, z, Math.atan2(g[b] - g[a], g[b + 2] - g[a + 2]), 1.05, 1.75, 0.86 * al); }); const q = this.c.hueso('pelvis'), y = M.altura(q.x, q.z); this.tapa.pon(2, q.x, y, q.z, this.c.giro, 2.9, 2.5, 0.52); } const c = this.c as any, h = this.c.hueso('Head'), g = c.giro; if (this.luz) { this.luz.x = h.x + Math.sin(g) * 4.2 + Math.cos(g) * 2.0; this.luz.y = h.y + 1.6; this.luz.z = h.z + Math.cos(g) * 4.2 - Math.sin(g) * 2.0; this.luz.vive = 0; } }
  tira() { this.tapa?.tira(); if (this.luz) this.luz.dura = 0; if (this.luzMano) this.luzMano.dura = 0; }
}
interface Ent3 { hj3d?: Guardado }
/** El piso oscuro donde algo muy pesado apoya: óvalos que tapan la luz, después de alumbrar y debajo de todo. */
class Apoyo {
  private u = { uQ: { value: [] as T.Vector4[] }, uR: { value: [] as T.Vector4[] } }; private o: T.Mesh;
  constructor(n: number) {
    const p: number[] = [], ix: number[] = []; for (let i = 0; i < n; i++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push(x, y, i); const k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); this.u.uQ.value.push(new T.Vector4(0, -99, 0, 0)); this.u.uR.value.push(new T.Vector4(1, 1, 0, 0)); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    this.o = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.u, transparent: true, depthTest: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform vec4 uQ[${n}], uR[${n}]; in vec3 position; out vec2 vP; out float vA; void main() { int i = int(position.z + .5); vec4 q = uQ[i], r = uR[i]; vP = position.xy; vA = r.z; vec2 d = position.xy * r.xy; float s = sin(q.w), c = cos(q.w); gl_Position = projectionMatrix * viewMatrix * vec4(q.x + d.x * c + d.y * s, q.y + .035, q.z - d.x * s + d.y * c, 1.); }`,
      fragmentShader: /* glsl */ `precision highp float; in vec2 vP; in float vA; layout(location = 0) out vec4 o; void main() { float d = length(vP), a = 1. - smoothstep(.12, 1., d); o = vec4(0., 0., 0., a * sqrt(a) * vA); }` })); this.o.frustumCulled = false; this.o.renderOrder = -5; pintor().humo.add(this.o);
  }
  pon(i: number, x: number, y: number, z: number, giro: number, rx: number, rz: number, a: number) { this.u.uQ.value[i].set(x, y, z, giro); this.u.uR.value[i].set(rx, rz, a, 0); }
  tira() { pintor().humo.remove(this.o); this.o.geometry.dispose(); (this.o.material as T.Material).dispose(); }
}
// ------------------------------------------------------------------ el trono, y dónde se enganchan
/** Su trono (cuerpos/trono_hjaldur.c3d): `x`, `z` es el medio del asiento en el piso y `giro` hacia dónde mira el que se sienta. Para sentarse uno: `M.asientos.pon({ id: 'trono', x, z, giro, alto: 1.12, fondo: 1.6, ancho: 1.2, trono: true, de: 'madera' })`. */
export class TronoHjaldur {
  private c: Cuerpo | null = null; private L: Lanza | null = null; private fuera = false; private tapa: Apoyo | null = null;
  constructor(private M: Mundo3D, public x: number, public z: number, public giro: number, pide: (id: string) => Promise<Modelo | null>) { TRONOS.set(M, this); M.extra.push({ paso() { /* (no se mueve) */ }, tira: () => this.tira() } as any); void pide('trono_hjaldur').then((md) => { if (!md || this.fuera) return; const c = (this.c = new Cuerpo(md, {})); c.x = x; c.z = z; c.y = M.altura(x, z); c.giro = giro; pielHjaldur(c.o); if (calidad.movil) c.o.geometry = vestida(md, 1, 0xffffffff); c.pon('quieto', 0); c.paso(0.01, {} as any); (c.o as any).boundingSphere = c.esf; M.escena.add(c.o); this.L = { o: c.o, m: c.m, s: c.s, g: md.lods[0], gs: md.lods[1] ?? md.lods[0], esf: c.esf } as any; pintor().lanzan.push(this.L!); this.tapa = new Apoyo(1); this.tapa.pon(0, x, c.y, z, giro, 3.3, 2.8, 0.55); }); }
  tira() { if (this.fuera) return; this.fuera = true; this.tapa?.tira(); TRONOS.delete(this.M); const c = this.c; if (c) { this.M.escena.remove(c.o); const P = pintor(), i = P.lanzan.indexOf(this.L!); if (i >= 0) P.lanzan.splice(i, 1); c.tira(); } this.c = null; }
}
const TRONOS = new WeakMap<Mundo3D, TronoHjaldur>(), VIDAS = new WeakMap<Actor, HjaldurVivo>(), ESTE = new WeakMap<Mundo3D, HjaldurVivo>();
/** El que está vivo en esta tierra (o el que quedó sentado). */ export const hjaldurDe = (M: Mundo3D): HjaldurVivo | null => ESTE.get(M) ?? null;
/** Una vez por cuadro, antes de que el actor se mueva (actores.ts). */
export function vidaHjaldur(a: Actor, j: Juego, dt: number): void { let v = VIDAS.get(a); const M = mundo3dDe(j.zona); if (!M) return; if (!v) { v = new HjaldurVivo(M, a, a.c, { luz: 0.7 }); VIDAS.set(a, v); ESTE.set(M, v); const tira = a.tira.bind(a); a.tira = () => { v!.tira(); tira(); }; } const t = TRONOS.get(M); if (t && !v.trono) v.trono = { x: t.x, z: t.z, giro: t.giro }; v.paso(j, dt); v.alumbra(); }
