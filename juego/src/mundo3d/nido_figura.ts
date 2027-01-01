// La que te está tejiendo. Del primer hilo que se pisa se queda uno pegado, y desde ahí se lo arrastra por todo el Nido: en la otra punta hay una figura de seda a medio hacer que hace lo que uno hace. La primera es un bulto que se mece cuando uno se mueve. La segunda
// tiene la altura y gira cuando uno gira. La tercera lleva el arma y la ropa de hoy, y repite cada gesto un instante después. La última está con ella (nido_sala.ts) y pelea con los golpes que le vio dar a uno: no son clips, son los huesos del héroe, grabados mientras peleaba.
// Nadie la nombra, ni un cartel. Cortarle el hilo que la une a uno la deja caer, y lo que esa aprendió no lo sabe la última. `__sinCopia3d` las quita.
import * as T from 'three';
import type { Heroe, Juego } from '../juego/mundo';
import { Actor } from './actores';
import type { Cuerpo } from './cuerpo';
import type { Mundo3D } from './escena3d';
import type { Pintor } from './luz';
import { vestirHeroe } from './ropa3d';
import type { Terreno } from './terreno';
import type { Hilos3D } from './nido_hilos';
import { FIGURAS, type P3 } from './nido_forma';

const G = globalThis as any, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), gira = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** La piel de seda: el mismo cuerpo y la misma ropa, sin color y sin brillo de metal. (Quien la vista le pone sus hebras.) */
const SEDA_GLSL = 'float seL = dot(c.rgb, vec3(.33)); c.rgb = mix(vec3(.43, .415, .47) * (.66 + 1.1 * seL), c.rgb, .06); m.x = .8; m.y = 0.; c.rgb *= uTinte;';
export function deSeda(o: T.Object3D) { o.traverse((q) => { const m = (q as T.Mesh).material as any; for (const e of Array.isArray(m) ? m : m ? [m] : []) if (e.fragmentShader?.includes('c.rgb *= uTinte;') && !e.userData.seda) { e.fragmentShader = e.fragmentShader.replace('c.rgb *= uTinte;', SEDA_GLSL); e.userData.seda = true; e.needsUpdate = true; } }); }

/** Un pedazo de lo que hizo uno: los giros de todos los huesos, cuadro por cuadro, a 30 por segundo. */ export type Trozo = Float32Array[];
/** Lo que se le vio hacer: los últimos dos segundos, y de ahí, cómo se para, cómo corre y cómo pega. */
export class Memoria {
  private N = 72; private T = new Float64Array(this.N).fill(-99); private Q: Float32Array[] = []; private gi = new Float32Array(this.N); private n = 0; private ult = -99; private md: unknown = null; private gp: Trozo = []; private gc: Trozo = [];
  quieto: Trozo = []; corre: Trozo = []; pega: Trozo[] = [];
  anota(t: number, a: Actor, h: Heroe) {
    if (t - this.ult < 1 / 31) return; this.ult = t; const c = a.c as any, lq = c.lq as Float32Array; if (this.md !== c.md) { this.md = c.md; this.Q = Array.from({ length: this.N }, () => new Float32Array(lq.length)); this.T.fill(-99); this.quieto = []; this.corre = []; this.pega = []; this.gp = []; this.gc = []; }
    const k = this.n++ % this.N; this.T[k] = t; this.Q[k].set(lq); this.gi[k] = c.giro; const ac = h.acc as string;
    if (ac === 'atacar' || ac === 'lanzar') { if (this.gp.length < 24) this.gp.push(lq.slice()); } else if (this.gp.length) { if (this.gp.length > 7) { this.pega.push(this.gp); if (this.pega.length > 3) this.pega.shift(); } this.gp = []; }
    if (ac === 'caminar' || ac === 'correr') { if (this.corre.length < 12 || this.n % 900 < 30) { this.gc.push(lq.slice()); if (this.gc.length >= 30) { /* (donde mejor cierra la vuelta) */ let me = 1e9, b = 20; for (let i = 14; i < 30; i++) { let s = 0; for (let e = 0; e < lq.length; e += 4) { let d = 0; for (let q = 0; q < 4; q++) d += this.gc[0][e + q] * this.gc[i][e + q]; s += 1 - Math.abs(d); } if (s < me) { me = s; b = i; } } this.corre = this.gc.slice(0, b); this.gc = []; } } } else { this.gc = []; if (ac === 'quieto' && !this.quieto.length && (h as any).quieto !== 0) this.quieto = [lq.slice()]; }
  }
  /** Cómo estaba uno hace un rato: los huesos y hacia dónde miraba. */ hace(t: number): { q: Float32Array; g: number } | null { let k = -1, m = 1e9; for (let i = 0; i < this.N; i++) { const d = Math.abs(this.T[i] - t); if (d < m) { m = d; k = i; } } return k < 0 || m > 0.4 ? null : { q: this.Q[k], g: this.gi[k] }; }
}

export type Parte = 'arma' | 'otra' | 'piernas' | 'cabeza';
/** El cuerpo del héroe con piel de seda (el mismo molde ya cargado). */
export class Doble {
  a: Actor; c: Cuerpo; x = 0; y = 0; z = 0; giro = 0; q: Float32Array | null = null; private q0: Float32Array | null = null; private mz = 1; /** lo que le cortaron */ sin = new Set<Parte>(); trapo = false; private ix: Record<Parte, number[]>; private va: Pintor | null = null; visto = true; private base: Float32Array | null = null;
  constructor(private M: Mundo3D, de: Actor, h: Heroe, paso: 2 | 3 | 4) {
    const e = { id: 7900 + paso, x: 0, y: 0, dir: 'se', tipo: 'monstruo', calidad: 0 } as any, id = de.id; this.a = new Actor(e, id, (de.c as any).md, { talla: (de.c as any).talla, ropa: true, tinte: [1, 1, 1] }); this.c = this.a.c; try { const v = vestirHeroe((paso === 2 ? { ...h.d, equipo: {} } : h.d) as any, id); this.a.viste(v.grupos, v.grupos2, v.tintes, paso === 2 ? null : v.arma); } catch (x) { console.warn('la copia, sin vestir', x); } M.escena.add(this.c.o); deSeda(this.c.o);
    const ix = (this.c as any).md.ix as Map<string, number>, de2 = (r: RegExp) => [...ix].filter(([n]) => r.test(n)).map(([, i]) => i), br = '(clavicle|upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)'; this.ix = { arma: de2(new RegExp('^' + br + '.*_r$')), otra: de2(new RegExp('^' + br + '.*_l$')), piernas: de2(/^(thigh|calf|foot|ball).*_[lr]$/), cabeza: de2(/^(neck_01|Head)$/) };
    (this.c as any).toca = (L: Float32Array) => { const q = this.q; if (!this.base) this.base = L.slice(); if (!q || this.trapo) return; const w = this.mz, q0 = this.q0; for (let i = 0; i < L.length; i += 4) { let s = 1; if (q0 && w < 1) { let d = 0; for (let e = 0; e < 4; e++) d += q0[i + e] * q[i + e]; s = d < 0 ? -1 : 1; } let l = 0; for (let e = 0; e < 4; e++) { L[i + e] = q0 && w < 1 ? q0[i + e] * s * (1 - w) + q[i + e] * w : q[i + e]; l += L[i + e] ** 2; } l = 1 / (Math.sqrt(l) || 1); for (let e = 0; e < 4; e++) L[i + e] *= l; }
      /* (lo que ya nadie sostiene, cuelga como quedó en reposo; la cabeza se le vence) */ for (const p of this.sin) { if (p === 'cabeza') { for (const i of this.ix.cabeza) { const a = 0.42, s = Math.sin(a), co = Math.cos(a), [x, y, z, v] = [L[i * 4], L[i * 4 + 1], L[i * 4 + 2], L[i * 4 + 3]]; L[i * 4] = x * co + v * s; L[i * 4 + 1] = y * co + z * s; L[i * 4 + 2] = z * co - y * s; L[i * 4 + 3] = v * co - x * s; } continue; } for (const i of this.ix[p]) for (let e = 0; e < 4; e++) L[i * 4 + e] = this.base![i * 4 + e]; } };
  }
  /** Cambia de postura sin saltar. */ mezcla(w = 0) { const c = this.c as any; this.q0 = (c.lq as Float32Array).slice(); this.mz = w; }
  /** Dónde tiene un hueso. */ hueso(n: string): P3 { const c = this.c as any, i = c.md.ix.get(n); if (i === undefined || !this.visto) return [this.x, this.z, this.y + 2]; return [c.gp[i * 3], c.gp[i * 3 + 2], c.gp[i * 3 + 1]]; }
  cae(vx = 0, vz = 0) { if (this.trapo) return; this.trapo = true; this.c.suelta(vx, 0.5, vz, null); } alza() { this.trapo = false; (this.c as any).muneco = null; }
  paso(dt: number) { const c = this.c as any; this.mz = Math.min(1, this.mz + dt * 7); c.o.visible = this.visto; if (!this.visto) return; if (!this.trapo) { c.x = this.x; c.y = this.y; c.z = this.z; c.giro = this.giro; } c.paso(Math.min(dt, 0.05), { t: { ...this.M.t, altura: this.M.altura } as Terreno, tela: false }); const k = this.a.malla as any; k.call(this.a, 1); }
  entra(p: Pintor) { this.va = p; if (!p.lanzan.includes(this.a.L)) p.lanzan.push(this.a.L); } tira() { if (this.va) this.va.lanzan = this.va.lanzan.filter((q) => q !== this.a.L); this.c.o.removeFromParent(); this.a.tira(); }
}

/** El hilo que uno arrastra, las tres del camino, y lo que las une. */
export class Figuras {
  mem = new Memoria(); E = FIGURAS.map((q) => ({ q, est: 'viva' as 'viva' | 'cae' | 'no', d: null as Doble | null, t: 0, ix: 0, iz: 0, vx: 0, vz: 0, y: 0, /** la tercera: cuánto hace que uno está quieto delante, y por dónde va lo que hace sola */ mira: 0, sola: -1 })); private huella: P3[] = []; pegado = false; private P: Pintor | null = null; private ult = { x: 0, y: 0 };
  constructor(private M: Mundo3D, private H: Hilos3D, private bulto: { pon(x: number, y: number, z: number, g?: number, c?: number, l?: number): void; o: T.Object3D }, piso: (x: number, z: number) => number, private i: { estela: number; lazo: number; arriba: number[] }, private solo?: (x: number, y: number) => void) { for (const e of this.E) e.y = piso(e.q.x, e.q.y); }
  get cortadas() { return this.E.filter((e) => e.est !== 'viva').length; }
  /** Se le corta el hilo que la une a uno. */
  corta(id: string, j: Juego) { const e = this.E.find((q) => q.q.id === id); if (!e || e.est !== 'viva') return false; e.est = 'cae'; e.t = 0; this.huella.length = 0; this.pegado = false; const h = j.heroe, a = Math.atan2(h.y - e.q.y, h.x - e.q.x); if (e.d) e.d.cae(Math.cos(a) * 0.6, Math.sin(a) * 0.6); return true; }
  private heroeA(): Actor | null { return ((this.M as any).heroe as Actor | null) ?? null; }
  paso(dt: number, j: Juego, y: number) {
    const M = this.M, h = j.heroe, A = this.heroeA(), t = M.tiempo; if (G.__sinCopia3d || !A) return; this.mem.anota(t, A, h); const vx = (h.x - this.ult.x) / Math.max(dt, 1e-3), vz = (h.y - this.ult.y) / Math.max(dt, 1e-3); this.ult = { x: h.x, y: h.y };
    // el hilo que se arrastra: por donde uno pasó
    const U = this.huella; if (this.pegado) { const l = U[U.length - 1]; if (!l || Math.hypot(l[0] - h.x, l[1] - h.y) > 1.1) { if (l && Math.hypot(l[0] - h.x, l[1] - h.y) > 6) U.length = 0; U.push([h.x, h.y, y + 0.07]); if (U.length > 34) U.shift(); } const es: P3 = [h.x - Math.sin(A.c.giro) * 0.3, h.y - Math.cos(A.c.giro) * 0.3, y + 2.1]; this.H.fija(this.H.libre(this.i.estela), U.length > 2 ? [...U.slice(0, -1), es] : null, 0, 0, 0.6); } else this.H.fija(this.H.libre(this.i.estela), null);
    let lazo = false, arr = false; for (const e of this.E) { const d = Math.hypot(h.x - e.q.x, h.y - e.q.y); if (e.est === 'no') continue; e.t += dt; if (d > 46) { if (e.d && d > 60) { e.d.tira(); e.d = null; } continue; }
      if (e.q.paso === 1) { if (e.est === 'viva') { e.vx += ((lim(-7, 7, vx) * 0.045 - e.ix) * 26 - e.vx * 2.2) * dt; e.vz += ((lim(-7, 7, vz) * 0.045 - e.iz) * 26 - e.vz * 2.2) * dt; e.ix += e.vx * dt; e.iz += e.vz * dt; this.bulto.pon(e.q.x + e.ix * 1.2, e.y + 0.5, e.q.y + e.iz * 1.2, 0.4, e.iz * 0.7, -e.ix * 0.7); } else { const f = Math.min(1, e.t * 2.6); this.bulto.pon(e.q.x, e.y + 0.5 * (1 - f) - 0.1 * f, e.q.y, 0.4 + f * 0.5, 1.35 * f * f, 0.2 * f); } }
      else { if (!e.d && d < 42) { e.d = new Doble(M, A, h, e.q.paso as 2 | 3); e.d.x = e.q.x; e.d.z = e.q.y; e.d.y = e.y + 0.05; e.d.giro = Math.PI / 4; if (this.P) e.d.entra(this.P); if (e.est !== 'viva') e.d.cae(); } const q = e.d; if (q) { if (e.est === 'viva') { const dos = e.q.paso === 2, w = this.mem.hace(t - (dos ? 1.1 : 0.45)); if (w) { q.giro += gira(q.giro, w.g) * Math.min(1, dt * (dos ? 2 : 8)); q.q = dos ? this.mem.quieto[0] ?? w.q : w.q; if (!dos) { /* (una sola vez: uno está quieto delante de ella, y ella hace despacio un golpe que uno no dio) */ const qu = h.acc === 'quieto' && Math.hypot(vx, vz) < 0.4 && d < 9.5 && !h.muerto; e.mira = qu ? e.mira + dt : 0; if (e.sola === -1 && e.mira > 3.6 && this.mem.pega.length) { e.sola = 0; q.mezcla(); this.solo?.(e.q.x, e.q.y); } if (e.sola >= 0) { const T = this.mem.pega[this.mem.pega.length - 1], k = Math.floor(e.sola * 9); e.sola += dt; if (!T || k >= T.length) { e.sola = -2; q.mezcla(); } else q.q = T[k]; } } } q.y = e.y + 0.05 + 0.04 * Math.sin(t * 1.3); } q.paso(dt); } }
      // los hilos de arriba, y el que va de su pecho a la espalda de uno
      if (e.est === 'viva' && d < 30 && !arr) { arr = true; const q = e.d, top = e.y + 8.6, L: [P3, P3][] = q ? [[[e.q.x - 0.5, e.q.y - 1, top], q.hueso('Head')], [[e.q.x - 1.5, e.q.y - 0.2, top], q.hueso('hand_l')], [[e.q.x + 0.5, e.q.y - 1.8, top], q.hueso('hand_r')]] : [[[e.q.x - 0.3, e.q.y - 0.9, top], [e.q.x + e.ix, e.q.y + e.iz, e.y + 4.2]], [[e.q.x - 1.3, e.q.y - 0.3, top], [e.q.x - 0.4 + e.ix, e.q.y + e.iz, e.y + 3.8]], [[e.q.x + 0.5, e.q.y - 1.5, top], [e.q.x + 0.3 + e.ix, e.q.y - 0.3 + e.iz, e.y + 3.8]]]; this.i.arriba.forEach((k, n) => this.H.fija(this.H.libre(k), L[n] ?? null, 0)); }
      if (e.est === 'viva' && this.pegado && d < 17 && !lazo) { lazo = true; const p: P3 = e.d ? e.d.hueso('spine_03') : [e.q.x + e.ix, e.q.y + e.iz, e.y + 2.4], b: P3 = [h.x - Math.sin(A.c.giro) * 0.25, h.y - Math.cos(A.c.giro) * 0.25, y + 2.2]; this.H.fija(this.H.libre(this.i.lazo), [p, b], lim(0, 1.7, (13 - d) * 0.16), Math.hypot(vx, vz) > 1 ? 0.03 : 0); } }
    if (!lazo) this.H.fija(this.H.libre(this.i.lazo), null); if (!arr) for (const k of this.i.arriba) this.H.fija(this.H.libre(k), null);
  }
  entra(p: Pintor) { this.P = p; for (const e of this.E) e.d?.entra(p); } tira() { for (const e of this.E) { e.d?.tira(); e.d = null; } }
}
