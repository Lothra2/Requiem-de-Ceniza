// Lo que pasa en el Bosque de los Ahorcados: los que cuelgan de verdad, con su soga y su peso, y a veces se descuelgan; lo que hace el roble; el sendero que no sale; el pino que se tumba sobre el barranco; la tranca, los ojos, la
// carbonera, la fila, las campanillas y el agua que esconde. Lo tallado y quieto está en guion_bosque.ts; acá se mueve. Se suma a `HACE` de guion3d.ts.
import * as T from 'three';
import { msg, type Ent, type Juego } from '../juego/mundo';
import { libreCerca, pasable } from '../mundo/zona';
import { Actor, cuerpoDeMonstruo, modeloDe } from './actores';
import type { Cuerpo } from './cuerpo';
import { llama, type Oculto } from './acecho3d';
import type { Mundo3D } from './escena3d';
import type { Terreno } from './terreno';
import { calidad, type Pintor } from './luz';
import { NUBE } from './volumen';
import { DE } from './solidos';
import { azar, sumarMoldes, tubo, type Molde, type Sitio } from './taller';
import { Cantero, marco, type V3 } from './moldes3d';
import { HACE } from './registro3d';
import { type Cosa, type Guion3D, type Movil } from './guion3d';
import { viga } from './guion_mina';
import { bosqueDe, lazo, soga } from './guion_bosque';
import { junta, musgoso, tocon } from './arboleda3d';
import { PISO, type P2, type Plano } from './mapas/plano';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), mz = (a: number, b: number, k: number) => a + (b - a) * k, lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), ss = (a: number, b: number, x: number) => { const t = lim(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lejosDe = (j: Juego, x: number, z: number) => Math.hypot(j.heroe.x - x, j.heroe.y - z), esperan = (j: Juego, id: string) => (j.monstruos as Oculto[]).filter((m) => m.espera3d === id), vivos = (j: Juego, id: string) => esperan(j, id).filter((m) => !m.muerto).length;
const SOGA: V3 = [98, 82, 60], MADERA: V3 = [118, 104, 86], VIEJA: V3 = [92, 83, 72], CLARA: V3 = [142, 124, 98], HIERRO: V3 = [58, 53, 50], tono = (k: Cantero, t: V3, v = 0.12): V3 => { const q = 1 + (k.R() - 0.5) * 2 * v; return [t[0] * q, t[1] * q, t[2] * q]; };
/** Las hojas y la tierra que saltan donde algo cae. */
function hojarasca(M: Mundo3D, x: number, y: number, z: number, n: number, f = 1, r = 0.5) { for (let i = 0; i < (calidad.movil ? n * 0.5 : n); i++) { const a = R() * 6.283, v = f * rnd(0.5, 2.8), q = R(); M.motas.echa({ x: x + Math.cos(a) * r * R(), y: y + rnd(0.05, 0.4), z: z + Math.sin(a) * r * R(), vx: Math.cos(a) * v, vy: rnd(1.4, 4.4) * f, vz: Math.sin(a) * v, dur: rnd(1.4, 3), r: 0.1 + q * 0.12, g: 0.055 + q * 0.05, b: 0.03, ta: rnd(0.04, 0.085), gr: 4.4, roce: 1.7, rebota: 0.08 }); } }
/** Lleva una malla que nace en el origen y cuelga hacia abajo a que vaya de a hacia b. */
function tensa(q: Movil, a: V3, b: V3) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1; q.pon(a[0], a[1], a[2], 0, Math.atan2(-dz, -dy), Math.asin(lim(-1, 1, dx / l))); }

// ------------------------------------------------------------------ los que cuelgan de verdad
/** La soga entera: el nudo de la rama, el cabo y, abajo, la vuelta con su rollo. */
function sogaMolde(l: number, sem: number): Molde { const k = new Cantero(sem); k.cl = 0; k.asp = 238; k.ti = SOGA; k.torno(0, -0.1, 0, [[0.13, 0], [0.17, 0.1], [0.13, 0.22]], 6); soga(k, [0, 0, 0], [0, -l + 0.3, 0], { n: 4 }); for (let i = 0; i < 5; i++) k.torno(0.05, -l + 0.06 + i * 0.08, -0.12, [[0.08, 0], [0.115, 0.038], [0.08, 0.075]], 6, { tapa: false }); const L: V3[] = []; for (let i = 0; i <= 9; i++) { const a = (i / 9) * 6.283; L.push([Math.sin(a) * 0.24, -l + 0.02 - Math.cos(a) * 0.09, Math.cos(a) * 0.24 + 0.05]); } k.tubo(L, 0.05, 4); return k.m; }
/** Lo que se queda en la rama cuando se corta. */
function restoMolde(l: number, sem: number): Molde { const k = new Cantero(sem); lazo(k, [0, 0, 0], l, true); return k.m; }
/** Lo que se lleva puesto el que cayó: la vuelta al cuello y un cabo que le baja por el pecho. */
function collarMolde(sem: number): Molde { const k = new Cantero(sem); k.cl = 0; k.asp = 238; k.ti = SOGA; const L: V3[] = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * 6.283; L.push([Math.sin(a) * 0.25, 0.06 - Math.cos(a) * 0.1, Math.cos(a) * 0.25]); } k.tubo(L, 0.055, 4); for (let i = 0; i < 4; i++) k.torno(0.14, -0.3 + i * 0.075, 0.3, [[0.075, 0], [0.11, 0.035], [0.075, 0.07]], 6, { tapa: false }); k.tubo([[0.14, -0.28, 0.31], [0.2, -0.62, 0.42], [0.17, -1.05, 0.42], [0.24, -1.4, 0.34]], [0.05, 0.05, 0.045, 0.03], 4); return k.m; }
/** Con qué movimiento se levanta cada cuerpo, y cuánto tarda desde que empieza a moverse. */
const LEVANTA: Record<string, [string, number]> = { zombi: ['comer_sale', 1.35], penitente: ['rezar_sale', 1.3], esqueleto: ['surgir', 1.5] };
/** Uno que cuelga de su soga con todos sus huesos. Con `m` es un enemigo que espera; sin él, uno más: colgados son iguales y nadie sabe cuál es cuál. */
export class Colgante {
  a: Actor; c: Cuerpo; largo = 3; fase: 'cuelga' | 'cruje' | 'cae' | 'alza' | 'fin' = 'cuelga'; t = 0; private tic = rnd(2, 9); private susto = false; private pasoCerca = 99; private toco = 0; private entera: Movil; private resto: Movil; private collar: Movil | null = null; private nk = 0; private q0 = new Float32Array(0); private p0 = new Float32Array(0); private qr = new T.Quaternion(); private bam = 0; suelo: number;
  constructor(public g: Guion3D, public p: V3, public m: Oculto | null, id: string, n: number, public grupo = '') {
    const M = g.M, md = modeloDe(id)!, e = (m ?? { id: 7100 + n * 13, x: p[0], y: p[2], dir: 'se', tipo: 'monstruo', calidad: 0 }) as Ent; this.a = new Actor(e, id, md, m && m.calidad >= 1 ? { talla: 1.08 + m.calidad * 0.05 } : {}); const c = (this.c = this.a.c), k = md.ix.get('neck_01')! * 3, k3 = md.ix.get('spine_03')! * 4; M.escena.add(c.o); this.suelo = M.altura(p[0], p[2]);
    c.giro = 0; c.x = p[0]; c.y = 0; c.z = p[2]; c.paso(0, { t: null, tela: false }); this.qr.set(c.gq[k3], c.gq[k3 + 1], c.gq[k3 + 2], c.gq[k3 + 3]).invert(); c.giro = Math.PI / 4 + rnd(-1.1, 1.1); c.paso(0, { t: null, tela: false });
    // del cuello, con los pies a un palmo o a un metro del piso; el muñeco se deja caer hasta que la soga lo para
    this.largo = lim(0.8, 6.5, p[1] - this.suelo - rnd(1, 2) - c.gp[k + 1]); c.x += p[0] - c.gp[k]; c.z += p[2] - c.gp[k + 2]; c.y = p[1] - this.largo - c.gp[k + 1]; c.paso(0, { t: null, tela: false }); c.suelta(0, 0, 0, null); this.nk = md.nudos.findIndex((q) => q.h === md.ix.get('neck_01')); { const h = md.nudos.findIndex((q) => q.h === md.ix.get('Head')), a = c.giro + rnd(-1, 1); if (h >= 0) { c.muneco!.a[h * 3] -= Math.sin(a) * 0.05; c.muneco!.a[h * 3 + 2] -= Math.cos(a) * 0.05; } } for (let i = 0; i < 130; i++) { c.muneco!.quieto = 0; c.muneco!.paso(1 / 60, null); this.ata(0.955); } c.muneco!.quieto = 0; c.paso(1 / 60, { t: null, tela: true });
    this.entera = g.movil(sogaMolde(this.largo, 40 + (n % 7))); this.resto = g.movil(restoMolde(this.largo * rnd(0.35, 0.55), 60 + (n % 7))); this.resto.pon(p[0], p[1], p[2]); this.resto.o.visible = false; this.cuelga(); const P0 = G.__pintor3d as Pintor | undefined; if (P0) this.entra(P0); if (m) { m.x = m.ox = p[0]; m.y = m.oy = p[2]; }
  }
  entra(p: Pintor) { if (this.fase !== 'alza' && this.fase !== 'fin' && !p.lanzan.includes(this.a.L)) p.lanzan.push(this.a.L); }
  /** La soga manda sobre el cuello: a lo sumo a su largo de la rama. `k`: cuánto conserva del vaivén. */
  private ata(k: number) { const mu = this.c.muneco!, P = mu.p, B = mu.a, o = this.nk * 3, p = this.p, dx = P[o] - p[0], dy = P[o + 1] - p[1], dz = P[o + 2] - p[2], d = Math.hypot(dx, dy, dz) || 1; if (d > this.largo) { const f = this.largo / d; P[o] = p[0] + dx * f; P[o + 1] = p[1] + dy * f; P[o + 2] = p[2] + dz * f; } for (let i = 0; i < P.length; i++) B[i] = P[i] - (P[i] - B[i]) * k; }
  private cuelga() { const k = this.c.md.ix.get('neck_01')! * 3, gp = this.c.gp; tensa(this.entera, this.p, [gp[k], gp[k + 1], gp[k + 2]]); }
  /** Un tirón en todo el cuerpo (o en un miembro). */
  tiron(f: number, uno = false) { const B = this.c.muneco?.a; if (!B) return; const n = B.length / 3, i0 = uno ? Math.floor(R() * n) : -1; for (let i = 0; i < n; i++) if (i0 < 0 || i === i0) { B[i * 3] -= rnd(-1, 1) * f * 0.016; B[i * 3 + 1] -= rnd(0, 1.2) * f * 0.016; B[i * 3 + 2] -= rnd(-1, 1) * f * 0.016; } }
  /** Lo que sopla o empuja desde un sitio. */
  empuja(x: number, z: number, r: number, f: number) { const mu = this.c.muneco; if (!mu) return; for (let i = 0; i < mu.p.length; i += 3) { const dx = mu.p[i] - x, dz = mu.p[i + 2] - z, d = Math.hypot(dx, dz) || 1, k = Math.max(0, 1 - d / r) * f * 0.016; mu.a[i] -= (dx / d) * k; mu.a[i + 2] -= (dz / d) * k; } }
  /** Empieza a caerse (`t` negativo: cuánto espera todavía). */
  llama(t = 0) { if (this.fase !== 'cuelga' || !this.m) return; this.fase = 'cruje'; this.t = -t; }
  /** La soga se corta. */
  corta(f = 0) { if (this.fase !== 'cuelga' && this.fase !== 'cruje') return; this.fase = 'cae'; this.t = 0; this.toco = 0; this.entera.o.visible = false; this.resto.o.visible = true; this.bam = rnd(0.4, 0.7) * (R() < 0.5 ? -1 : 1); const p = this.p; this.g.suena('bo_corta', p[0], p[2], 0.9, rnd(0.9, 1.15)); this.tiron(1 + f); const mu = this.c.muneco!; mu.t = 0; mu.quieto = 0; if (!this.collar) this.collar = this.g.movil(collarMolde(80)); const P0 = G.__pintor3d as Pintor | undefined; if (P0 && !P0.lanzan.includes(this.collar.L)) P0.lanzan.push(this.collar.L); }
  private piso(): Terreno { return { ...this.g.M.t, altura: this.g.M.altura } as Terreno; }
  /** Ya abajo: se levanta donde quedó. Desde acá es un enemigo como cualquiera y lo lleva la escena; solo falta que del muñeco pase a sus pies. */
  private alza(j: Juego) {
    const M = this.g.M, m = this.m!, a = this.a, c = this.c, h = j.heroe, v = c.hueso('pelvis'); let x = v.x, z = v.z; if (!pasable(j.zona, x, z)) { const q = libreCerca(j.zona, x, z); x = q[0] + 0.5; z = q[1] + 0.5; } const [clip, tarda] = LEVANTA[a.id] ?? ['quieto', 0.6]; this.q0 = c.gq.slice(); this.p0 = c.gp.slice(); c.muneco = null; m.x = m.ox = x; m.y = m.oy = z; m.estado = 'perseguir'; m.objetivo = h; m.acc = 'quieto'; m.t = 0; m.cd = Math.max(m.cd, 0.4 + R() * 0.4); m.surgiendo = m.surgeT = tarda; m.nace3d = clip; m.surgeDe = 'nada'; (m as any).qh = undefined;
    a.x = x; a.z = z; a.y = M.altura(x, z); a.giro = Math.atan2(h.x - x, h.y - z); Object.assign(a as any, { rx: x, rz: z, nacio: true }); c.pon(clip, 0); M.actores.set(m, a); this.fase = 'alza'; this.t = 0; this.g.suena(a.id === 'esqueleto' ? 'huesos_arman' : 'grunido', x, z, 0.8, rnd(0.85, 1.05));
  }
  paso(dt: number, j: Juego) {
    const M = this.g.M, h = j.heroe, p = this.p, c = this.c, dx = h.x - p[0], dz = h.y - p[2], d = Math.hypot(dx, dz); this.t += dt;
    if (this.fase === 'fin' || this.fase === 'alza') {
      const m = this.m!, va = M.actores.get(m) === this.a;
      if (this.fase === 'alza') { const k = this.t / 0.6; if (k < 1 && va && !m.muerto) { const s = k * k * (3 - 2 * k), Q = c.gq, P = c.gp, q0 = this.q0, p0 = this.p0; for (let i = 0; i < Q.length; i += 4) { const e = q0[i] * Q[i] + q0[i + 1] * Q[i + 1] + q0[i + 2] * Q[i + 2] + q0[i + 3] * Q[i + 3] < 0 ? -1 : 1; let l = 0; for (let w = 0; w < 4; w++) { Q[i + w] = q0[i + w] * (1 - s) * e + Q[i + w] * s; l += Q[i + w] ** 2; } l = Math.sqrt(l) || 1; for (let w = 0; w < 4; w++) Q[i + w] /= l; } for (let i = 0; i < P.length; i++) P[i] = p0[i] + (P[i] - p0[i]) * s; (c as any).subeHuesos(); } else if (k >= 1) this.fase = 'fin'; }
      this.puesta(va && c.o.visible); this.meneo(d); return;
    }
    const cerca = Math.abs(dx) + Math.abs(dz) < (M.vistaCine ? 60 : 31); c.o.visible = cerca; if (this.fase !== 'cae') this.entera.o.visible = cerca; if (!cerca && this.fase === 'cuelga') return;
    const vi = M.vientoAhora, op = { viento: [vi[0] * 2, vi[1] * 2] as [number, number], tela: d < (calidad.movil ? 14 : 24), t: null as Terreno | null };
    if (this.fase === 'cae') {
      op.t = this.piso(); c.paso(dt, op); this.puesta(true); this.meneo(d); const v = c.hueso('pelvis'), y = M.altura(v.x, v.z);
      if (!this.toco && v.y - y < 0.9) { this.toco = this.t; this.g.suena('golpe_carne', v.x, v.z, 1, 0.62); this.g.suena('objeto_cae', v.x, v.z, 0.5, 0.6); this.g.polvo(v.x, y + 0.1, v.z, calidad.movil ? 2 : 4, 0.8); hojarasca(M, v.x, y, v.z, 26, 1, 1.2); M.poder.onda(v.x, y + 0.2, v.z, 2.6, 1.4, 0.24); }
      if ((this.toco && this.t - this.toco > 0.62 + this.tic * 0.05) || this.t > 2.6) this.alza(j); return;
    }
    if (this.fase === 'cruje') { if (this.t > 0) { if (this.t - dt <= 0) { this.g.suena('bo_soga', p[0], p[2], 1, 1.25); this.g.suena('hueso_cruje', p[0], p[2], 0.8, 0.8); } if (R() < dt * 15) this.tiron(1.15); if (this.t > 0.46) { this.corta(); return; } } }
    else {
      this.tic -= dt; if (this.tic <= 0) { this.tic = rnd(4, 13); this.tiron(rnd(1.2, 3), true); }
      // al pasar por debajo: alguno se sacude y nada más; el que esperaba cae ahí mismo, o cuando ya le diste la espalda
      if (d < 3.7 && !this.susto) { this.susto = true; if (!this.m && R() < 0.5) { this.tiron(4); this.g.suena('bo_soga', p[0], p[2], 0.8, 1.1); this.g.suena('hueso_cruje', p[0], p[2], 0.4, 0.9); } } this.pasoCerca = Math.min(this.pasoCerca, d);
      if (this.m && /^d/.test(this.grupo) && !h.muerto && !G.__ciegos) { const espalda = this.m.id % 2 === 1; if (espalda ? this.pasoCerca < 5 && d > this.pasoCerca + 1.7 && d < 7.5 : d < 3.4) this.llama(); }
      if (d < 3.2) { const y0 = Math.min(...[0, 1, 2].map((e) => c.gp[(c.md.ix.get(['foot_l', 'foot_r', 'pelvis'][e]) ?? 0) * 3 + 1])); if (y0 - this.suelo < 3.6) this.empuja(h.x, h.y, 1.25, 11 * dt); }
    }
    const B = c.muneco!.a, w = dt * dt * 0.55; for (let i = 0; i < B.length; i += 3) { B[i] -= vi[0] * w * (1 + 0.6 * Math.sin(M.tiempo * 1.1 + p[0])); B[i + 2] -= vi[1] * w * (1 + 0.6 * Math.sin(M.tiempo * 0.9 + p[2])); }
    for (const s of M.poder.soplos) if (s.t < 0.06) this.empuja(s.x, s.z, s.r * 1.6, 5); c.muneco!.quieto = 0; c.paso(Math.min(dt, 0.066), op); this.ata(0.994); this.cuelga();
  }
  /** La vuelta que le quedó al cuello va con él hasta el final. */
  private puesta(si: boolean) { const q = this.collar; if (!q) return; q.o.visible = si; if (!si) return; const c = this.c, k = c.md.ix.get('neck_01')! * 3, i = c.md.ix.get('spine_03')! * 4, Q = c.gq; q.o.matrix.compose(new T.Vector3(c.gp[k], c.gp[k + 1], c.gp[k + 2]), new T.Quaternion(Q[i], Q[i + 1], Q[i + 2], Q[i + 3]).multiply(this.qr), UNO); q.o.matrixWorld.copy(q.o.matrix); q.o.matrixWorldNeedsUpdate = false; }
  /** El pedazo de arriba se queda bailando. */
  private meneo(d: number) { const q = this.resto; q.o.visible = d < 32; const f = Math.exp(-this.t * (this.fase === 'cae' ? 0.7 : 0.16)); q.pon(this.p[0], this.p[1], this.p[2], 0, Math.cos(this.g.M.tiempo * 3.1) * this.bam * f * 0.5, Math.sin(this.g.M.tiempo * 3.1) * this.bam * f); }
  /** El fuego: se prende y cae; el que no esperaba nada, solo se quema. */
  arde(x: number, z: number, r: number) { if (this.fase !== 'cuelga' || Math.hypot(x - this.p[0], z - this.p[2]) > r + 1.2) return; this.a.quema = Math.max(this.a.quema, 0.45); this.c.u.uEstados.value.x = this.a.quema; if (this.m) this.corta(1); else this.tiron(2.5); }
  tira() { if (this.g.M.actores.get(this.m as any) === this.a) return; this.g.M.escena.remove(this.c.o); const P0 = G.__pintor3d as Pintor | undefined; if (P0) P0.lanzan = P0.lanzan.filter((l) => l !== this.a.L); this.a.tira(); }
}
const UNO = new T.Vector3(1, 1, 1);
/** Arma y lleva a todos los que cuelgan con sus huesos: los del camino (el plano dice en qué horca y en qué punto) y los del roble. `(g as any).cuelga.suelta(grupo)` los hace caer. */
HACE.colgantes = (g, m): Cosa => {
  const M = g.M; let L: Colgante[] | null = null, cru = 2.5;
  const arma = (j: Juego): Colgante[] => {
    const V = bosqueDe(M)!, o: Colgante[] = []; let n = 0; const uno = (p: V3, q: string) => { const e = q === 'otro' ? null : esperan(j, q).find((x) => !o.some((c) => c.m === x)); if (q !== 'otro' && (!e || e.muerto || e.estado !== 'surgir')) { if (e || q !== 'otro') { const r = g.movil(restoMolde(rnd(1, 1.8), 61)); r.pon(p[0], p[1], p[2]); } return; } const id = e ? cuerpoDeMonstruo(e) : n % 2 ? 'penitente' : 'zombi'; if (!modeloDe(id)?.ix.has('neck_01')) return; o.push(new Colgante(g, p, e ?? null, id, n++, q)); };
    for (const h of V.horcas) h.puntos.forEach((p, i) => { const q = h.a.cuelga?.[i]; if (q && /^(otro|[dr]\d+)$/.test(q)) uno(p, q); }); const ro = (V as any).caen as { p: V3; q: string }[] | undefined; for (const q of ro ?? []) uno(q.p, q.q); return o;
  };
  M.extra.push({ paso() { /* (los lleva el guion) */ }, entra(p: Pintor) { for (const q of L ?? []) q.entra(p); }, tira() { for (const q of L ?? []) q.tira(); } } as any);
  (g as any).cuelga = { suelta(id: string, cada = 0.28) { const A = (L ?? []).filter((q) => q.grupo === id && q.m && !q.m.muerto).sort(() => R() - 0.5); A.forEach((q, i) => q.llama(i * cada + R() * 0.2)); return A.length; }, agita(f: number, x: number, z: number, r: number) { for (const q of L ?? []) if (Math.hypot(q.p[0] - x, q.p[2] - z) < r) q.tiron(f); for (const q of M.muertos.colgados) if (Math.hypot(q.x - x, q.z - z) < r) { q.v[0] += rnd(-1, 1) * f * 0.22; q.v[1] += rnd(-1, 1) * f * 0.22; } }, get todos() { return L ?? []; } };
  return { m, paso(dt, j) {
    L ??= arma(j); for (const q of L) q.paso(dt, j); const h = j.heroe;
    // los otros, los de siempre, también se apartan cuando les pasas por el lado
    let cer: [number, number] | null = null, cd = 11; for (const q of M.muertos.colgados) { if (!q.c.o.visible) continue; const fx = q.x + Math.sin(q.a[0]) * q.largo * 0.8, fz = q.z + Math.sin(q.a[1]) * q.largo * 0.8, dx = fx - h.x, dz = fz - h.y, d = Math.hypot(dx, dz) || 1; if (d < 1.3 && q.y - q.largo - M.altura(fx, fz) < 3.4) { const k = ((1.3 - d) * 7 * dt) / d; q.v[0] += dx * k; q.v[1] += dz * k; } if (d < cd) { cd = d; cer = [q.x, q.z]; } }
    for (const q of L) if (q.fase === 'cuelga') { const d = lejosDe(j, q.p[0], q.p[2]); if (d < cd) { cd = d; cer = [q.p[0], q.p[2]]; } } cru -= dt; if (cru <= 0) { cru = rnd(1.6, 5); if (cer) g.suena('bo_soga', cer[0], cer[1], 0.5 * (1 - cd / 13), rnd(0.75, 1.05)); }
  }, quema(x, z, r) { for (const q of L ?? []) q.arde(x, z, r); }, golpe(x, z, r, f) { for (const q of L ?? []) { if (Math.hypot(q.p[0] - x, q.p[2] - z) > r + 2) continue; q.empuja(x, z, r + 3, f * 1.5); if (q.m && f > 3 && R() < 0.6) q.corta(1); } } };
};

// ------------------------------------------------------------------ el que solo escucha
/** Los que te esperan a los lados: cuando entras en su radio salen todos, corriendo desde los árboles. `dato`: { r, llama, suena: [qué, cuánto, tono] } */
HACE.acecho = (g, m): Cosa => {
  const M = g.M, x = m.cx + 0.5, z = m.cy + 0.5, D = m.dato ?? {}; let L: { e: any; d: P2 }[] = [];
  return { m, paso(_, j) {
    for (let i = L.length - 1; i >= 0; i--) { const { e, d } = L[i]; if (e.surgiendo > 0) { const k = Math.min(1, e.surgiendo / Math.max(0.2, e.surgeT)) * 5.2; e.posada3d = [d[0] * k, d[1] * k]; const a = M.actores.get(e); if (a) a.giro = Math.atan2(-d[0], -d[1]); } else if (e.estado !== 'surgir') { e.posada3d = undefined; L.splice(i, 1); } }
    if (m.e || j.heroe.muerto || G.__ciegos || lejosDe(j, x, z) > (D.r ?? 6)) return; for (const e of esperan(j, D.llama) as any[]) { if (e.muerto || e.estado !== 'surgir') continue; const l = Math.hypot(e.x - x, e.y - z) || 1; e.surgeDe = 'correr'; L.push({ e, d: [(e.x - x) / l, (e.y - z) / l] }); } if (D.suena) g.suena(D.suena[0], x, z, D.suena[1], D.suena[2]); g.hecho(m);
  } };
};

// ------------------------------------------------------------------ lo que cuelga y baja: un cofre en el aire
/** Un cofre del plano que todavía no llegó al piso: se ve colgado (la misma pieza, suelta en el aire) y al caer es el de siempre. */
class EnElAire {
  o: any; pu: any; malla: T.Mesh | null = null; y = 0; vy = 0; x: number; z: number; suelo: number; soga: Movil; private cuerda: Movil; /** de qué rama cuelga, y qué largo le quedó a la soga cuando se cortó */ private rama: V3; suelta = -1; private gi = 0; private va = 0; private L: any = null; private w = new T.Vector3();
  /** `top`: a qué alto está (sin dato, pegado a la rama). */
  constructor(public g: Guion3D, o: any, public top: number | undefined, sem: number) {
    const M = g.M, pz = M.pz, V = bosqueDe(M); this.o = o; this.x = o.cx + 0.5; this.z = o.cy + 0.5; this.suelo = M.altura(this.x, this.z); this.pu = pz.puestas.find((q) => q.o === o); if (this.pu) pz.pon(this.pu.n, 3, 1); o.tag = undefined; const i = o.cy * M.z.W + o.cx; if (M.z.bloq[i] === 1) M.z.bloq[i] = 0;
    const k = new Cantero(sem); k.cl = 0; k.asp = 238; k.ti = SOGA; for (const [a, b] of [[-0.85, -0.6], [0.85, -0.6], [0.85, 0.6], [-0.85, 0.6]]) { soga(k, [a, 0.1, b], [a * 0.9, 1.35, b * 0.9], { r: 0.05, n: 2 }); soga(k, [a * 0.9, 1.35, b * 0.9], [0, 2.7, 0], { r: 0.05, n: 3, cae: -0.12 }); } for (const [a, b, c, d] of [[-0.85, -0.6, 0.85, -0.6], [0.85, -0.6, 0.85, 0.6], [0.85, 0.6, -0.85, 0.6], [-0.85, 0.6, -0.85, -0.6]]) soga(k, [a, 0.06, b], [c, 0.06, d], { r: 0.05, n: 3, cae: 0.07 }); for (let e = 0; e < 5; e++) k.torno(0, 2.62 + e * 0.09, 0, [[0.1, 0], [0.14, 0.045], [0.1, 0.09]], 6, { tapa: false }); this.soga = g.movil(k.m); const u = new Cantero(sem + 1); soga(u, [0, 0, 0], [0, -1, 0], { r: 0.06, n: 1 }); this.cuerda = g.movil(u.m);
    const H = [...(V?.roble?.cuelga ?? []), ...(V?.horcas ?? []).flatMap((h) => h.puntos)].map((p) => ({ p, d: Math.hypot(p[0] - this.x, p[2] - this.z) })).sort((a, b) => a.d - b.d)[0]; this.rama = H && H.d < 2.4 ? [H.p[0], H.p[1], H.p[2]] : [this.x, this.suelo + 17, this.z]; this.top = top ??= Math.max(3.4, this.rama[1] - this.suelo - 3.3);
    const ge = this.pu ? pz.suelta1(this.pu.k) : null; if (ge) { this.malla = new T.Mesh(ge, pz.m); this.malla.matrixAutoUpdate = false; this.malla.userData.lanza = true; M.escena.add(this.malla); this.L = { o: this.malla, m: pz.m, s: pz.s, gs: ge.userData.sombra }; M.extra.push({ paso() { /* (lo lleva su mecanismo) */ }, entra: (p: Pintor) => { if (this.malla?.visible && !p.lanzan.includes(this.L)) p.lanzan.push(this.L); }, tira: () => { if (this.malla) { M.escena.remove(this.malla); this.malla.geometry.dispose(); } } } as any); } this.y = top; this.pon(0);
  }
  /** Cuelga de su rama como un péndulo; cortada, la soga se viene abajo con él. */
  pon(dt: number, me = 1) {
    this.va += dt; this.gi = Math.sin(this.va * 0.5) * 0.35 * me; const y = this.suelo + this.y, a = Math.sin(this.va * 1.1) * 0.03 * me, b = Math.cos(this.va * 0.83) * 0.03 * me, l = Math.max(0.3, this.rama[1] - y - 2.7); this.soga.pon(this.x + b * l, y, this.z - a * l, this.gi, a, b); const w = this.w.set(0, 2.66, 0).applyMatrix4(this.soga.o.matrix), r: V3 = this.suelta < 0 ? this.rama : [w.x, w.y + this.suelta, w.z], d: V3 = [w.x - r[0], w.y - r[1], w.z - r[2]], n = Math.max(0.05, Math.hypot(d[0], d[1], d[2])); ((this.cuerda as any).s as T.Vector3).set(1, n, 1); this.cuerda.pon(r[0], r[1], r[2], 0, Math.atan2(-d[2], -d[1]), Math.asin(lim(-1, 1, d[0] / n))); if (this.malla) { this.malla.matrix.copy(this.soga.o.matrix); this.malla.matrixWorld.copy(this.malla.matrix); this.malla.matrixWorldNeedsUpdate = false; } }
  /** Se cortó: lo que quedaba de soga cae con lo que colgaba. */
  corta() { if (this.suelta < 0) this.suelta = Math.max(0.05, this.rama[1] - this.suelo - this.y - 2.7); }
  ve(si: boolean) { this.soga.o.visible = this.cuerda.o.visible = si; if (this.malla) this.malla.visible = si; if (si) { const p = G.__pintor3d as Pintor | undefined; if (p && this.L && !p.lanzan.includes(this.L)) p.lanzan.push(this.L); } }
  /** Llegó: es el cofre de verdad, y nadie queda debajo. */
  posa(j: Juego | null, f = 1) { const M = this.g.M, { x, z, suelo: y } = this; this.y = 0; this.ve(false); if (this.pu) M.pz.pon(this.pu.n, 3, 0); this.o.tag = 'cofre'; M.z.bloq[this.o.cy * M.z.W + this.o.cx] = 1; if (!j) return; this.g.suena('objeto_cae', x, z, 0.6 + f * 0.4, 0.55); this.g.suena('golpe_metal', x, z, 0.5 * f, 0.6); this.g.polvo(x, y + 0.2, z, 3 + f * 3, 1.1); hojarasca(M, x, y, z, 20 + f * 20, 1, 1); M.poder.onda(x, y + 0.2, z, 3, 1.4 * f, 0.26); j.sacudida = Math.max(j.sacudida, 0.22 * f); for (const e of [j.heroe, ...j.monstruos]) if (Math.abs(e.x - x) < 1.1 && Math.abs(e.y - z) < 1.1) { e.x = x + (e.x < x ? -1.3 : 1.3); e.y = z + 1; } }
}
/** El bulto que alguien subió para que no se lo llevaran: con la mano o con fuego se corta la soga, y cae. `dato`: { cofre, alto } */
HACE.arca = (g, m): Cosa => {
  const D = m.dato, x = D.cofre.cx + 0.5, z = D.cofre.cy + 0.5; if (m.e) return { m }; const q = new EnElAire(g, D.cofre, D.alto ?? 3.4, 311), o = g.tocable(m, x, z, m.dato?.nombre ?? ['Un bulto que cuelga', 'A hanging bundle'], [-26, -140, 26, 4], 1); let cae = false; const corta = () => { if (cae || m.e) return; cae = true; q.corta(); o.tag = undefined; g.suena('bo_corta', x, z, 1, 0.9); };
  return { m, toca: corta, quema(a, b, r) { if (Math.hypot(a - x, b - z) < r + 1.4) corta(); }, golpe(a, b, r, f) { if (f > 2 && Math.hypot(a - x, b - z) < r + 1.4) corta(); }, paso(dt, j) { if (m.e) return; if (cae) { q.vy -= 21 * dt; q.y += q.vy * dt; if (q.y <= 0) { q.posa(j, 1); g.hecho(m); return; } } if (cae || lejosDe(j, x, z) < 34) q.pon(dt); } };
};

// ------------------------------------------------------------------ el roble de las sogas
/** Entras debajo y suena la campana; el rayo los muestra a todos y caen, de a tandas; el último sale del hueco, donde estaban las velas. Cuando no queda ninguno, la rama baja lo que guardaba. `dato`: { r, tandas, cofre } */
HACE.roble = (g, m): Cosa => {
  const M = g.M, x = m.cx + 0.5, z = m.cy + 0.5, D = m.dato, q = m.e ? null : new EnElAire(g, D.cofre, undefined, 312), cu = () => (g as any).cuelga; let f = m.e ? 9 : 0, t = 0, son = 0; const velas = () => { const h = bosqueDe(M)?.roble?.hueco; return h ? M.pz.fuegos.filter((e) => Math.hypot(e.x - h[0], e.z - h[2]) < 1.3) : []; };
  const cae = (j: Juego, id: string) => { const L = cu().todos as Colgante[], sin = esperan(j, id).filter((e) => !e.muerto && e.estado === 'surgir' && !L.some((c) => c.m === e)); cu().suelta(id, 0.3); sin.forEach((e, i) => { e.surgeDe = 'piso'; e.despierta3d = j.t + 0.8 + i * 0.4; }); };
  return { m, paso(dt, j) {
    if (f === 9) return; t += dt; const h = j.heroe; if (f < 6 && lejosDe(j, x, z) < 34) q!.pon(dt); if (f === 0) { if (h.muerto || G.__ciegos || lejosDe(j, x, z) > D.r) return; f = 1; t = son = 0; g.suena('campana', x - 6, z - 8, 1, 0.5); cu().agita(1.4, x, z, 40); g.di(['Suena una campana. Aquí no hay ninguna.', 'A bell tolls. There is none here.'], '#c8a878'); return; }
    if (f === 1) { if (!son && t > 1.25) { son = 1; M.relampago(1); g.suena('trueno', x, z, 1, 0.8); cu().agita(3.2, x, z, 40); } if (t > 1.85) { cae(j, D.tandas[0]); f = 2; t = 0; } return; }
    if (f === 2) { if (t > 4 && (vivos(j, D.tandas[0]) <= 1 || t > 17)) { f = 3; t = 0; M.relampago(0.9); g.suena('campana', x - 6, z - 8, 0.9, 0.5); g.suena('trueno', x, z, 0.8, 0.9); cae(j, D.tandas[1]); } return; }
    if (f === 3) { if (t > 4 && (vivos(j, D.tandas[0]) + vivos(j, D.tandas[1]) <= 1 || t > 19)) { f = 4; t = son = 0; } return; }
    if (f === 4) { // las velas del hueco se apagan de a una; de ahí sale el que los ordena
      const V = velas(); if (son < V.length && t > 0.35 + son * 0.4) { const e = V[son++]; g.apagados.add(e.n); g.suena('s_respiro', e.x, e.z, 0.5, 1.2); M.poder.nubes.echa({ x: e.x, y: e.y + 0.2, z: e.z, r: 0.12, dur: 1.4, cl: NUBE.humo, k: 0.5, crece: 0.8, vy: 1 }); }
      if (t > 1 + V.length * 0.4) { f = 5; t = 0; const b = bosqueDe(M)!.roble!.hueco, L = esperan(j, D.tandas[2]).filter((e) => !e.muerto && e.estado === 'surgir'); L.forEach((e, i) => { if (e.calidad === 2) { const c = libreCerca(j.zona, b[0] + 0.6, b[2] + 2.4); e.x = e.ox = c[0] + 0.5; e.y = e.oy = c[1] + 0.5; e.estado = 'perseguir'; e.objetivo = h; e.acc = 'quieto'; e.t = 0; e.nace3d = 'caminar'; e.surgiendo = e.surgeT = 2.1; (e as any).posada3d = [b[0] - e.x, b[2] - e.y]; (e as any).sale3d = 2.1; } else { e.surgeDe = 'piso'; e.despierta3d = j.t + 1.4 + i * 0.35; } }); g.suena('s_gemido', b[0], b[2], 1, 0.7); g.suena('campana', x - 6, z - 8, 0.8, 0.42); M.relampago(0.7); } return; }
    if (f === 5) { for (const e of esperan(j, D.tandas[2]) as any[]) if (e.sale3d > 0) { e.sale3d -= dt; const b = bosqueDe(M)!.roble!.hueco, k = Math.max(0, e.sale3d / 2.1); e.posada3d = k > 0 ? [(b[0] - e.x) * k, (b[2] - e.y) * k] : undefined; const a = M.actores.get(e); if (a && k > 0) a.giro = Math.atan2(e.x - b[0], e.y - b[2]); } if (t > 4 && D.tandas.every((id: string) => !vivos(j, id))) { f = 6; t = son = 0; } return; }
    if (f === 6) { if (t < 1.6) return; if (!son) { son = 1; g.suena('s_madera', q!.x, q!.z, 1, 0.6); hojarasca(M, q!.x, q!.suelo + q!.y + 3, q!.z, 26, 1.6, 0.4); g.di(['La rama cede. Algo baja despacio.', 'The branch gives. Something comes down slowly.'], '#c8a878'); } q!.y = Math.max(0, q!.y - dt * mz(1.1, 1.9, ss(5, 1.6, q!.y))); q!.pon(dt, lim(0, 1, q!.y / 3)); if (R() < dt * 2.2) g.suena('bo_soga', q!.x, q!.z, 0.8, rnd(0.7, 0.9)); if (q!.y <= 0.02) { q!.posa(j, 0.5); f = 9; for (const e of velas()) g.apagados.delete(e.n); g.hecho(m); } }
  } };
};

// ------------------------------------------------------------------ el sendero que no sale
/** Un tramo de niebla con tres claros iguales. El que toma un camino errado la ve cerrarse y sale otra vez en el primero, él y los suyos. `dato`: { inicio, fin: [x, y][], sigue: { p, dice }[], llama } */
HACE.sendero = (g, m): Cosa => {
  const M = g.M, D = m.dato as { inicio: P2; fin: P2[]; sigue: { p: P2; dice: [string, string] }[]; llama?: string }, vistos = new Set<number>(); let t = -1, veces = 0, fue = false;
  const DICE: [string, string][] = [['Ya pasaste por aquí. La misma piedra, la misma cinta.', 'You have been here before. The same stone, the same ribbon.'], ['Otra vez la misma piedra. Alguien más respira en la niebla.', 'The same stone again. Someone else is breathing in the fog.'], ['Las blancas las ataron las madres. Ellas sí querían que volvieran.', 'The white ones were tied by mothers. They did want them to come back.'], ['Tus propias huellas, todavía llenas de agua.', 'Your own footprints, still filling with water.']];
  return { m, paso(dt, j) {
    const h = j.heroe, F = M.ambiente.fundido; if (t < 0) {
      if (h.muerto) return; D.sigue.forEach((q, i) => { if (!vistos.has(i) && lejosDe(j, q.p[0] + 0.5, q.p[1] + 0.5) < 4.6) { vistos.add(i); g.di(q.dice); g.suena('bo_esquila', q.p[0] - 6, q.p[1] - 6, 0.35, 0.7); } });
      if (D.fin.some((q) => lejosDe(j, q[0] + 0.5, q[1] + 0.5) < 4.4)) { t = 0; fue = false; veces++; g.suena('s_rafaga', h.x, h.y, 1, 0.65); g.suena('s_campana_lejos', h.x, h.y, 0.9, 0.8); } return;
    }
    t += dt; F.set(0.27, 0.325, 0.37, t < 0.62 ? ss(0, 0.62, t) : 1 - ss(1, 2, t));
    if (t > 0.64 && !fue) { fue = true; const [x, y] = D.inicio, pone = (e: any, dx: number, dy: number) => { const q = libreCerca(j.zona, x + dx, y + dy); e.x = q[0] + 0.5; e.y = q[1] + 0.5; e.camino = null; }; pone(h, 0, 0); h.destino = null; h.objetivo = null; j.monstruos.filter((e) => e.dueno && !e.muerto).forEach((e, i) => pone(e, [1.6, -1.6, 0, 2][i % 4], [0.4, 0.8, 1.8, 1.8][i % 4])); g.di(DICE[veces <= 3 ? veces - 1 : 3]); if (veces >= 2 && D.llama) llama(j, D.llama); }
    if (t > 2) { t = -1; F.w = 0; }
  } };
};

// ------------------------------------------------------------------ el pino a medio cortar
/** El pino de la muesca para arriba, con la herida clara abajo y sin ramas por donde después se pisa. Nace en su bisagra y sube por +y; al caer, lo que miraba a -z queda arriba. */
function pinoMolde(sem: number, H: number, r: number): Molde {
  const A = azar(sem), m: Molde = { p: [], n: [], uv: [], c: [], d: [], i: [], s: [], alto: H }, ti: V3 = [106, 96, 86], N = 16, eje = (h: number): V3 => [Math.sin(h * 0.42) * 0.12 * Math.min(1, h / 3), h, Math.cos(h * 0.31) * 0.09 * Math.min(1, h / 3)], ra = (h: number) => r * (1 - (h / H) * 0.4) * (1 + 0.14 * Math.exp(-h * 0.8)); tubo(m, Array.from({ length: N + 1 }, (_, k) => ({ p: eje((k / N) * H), r: ra((k / N) * H) })), calidad.movil ? 9 : 14, ti, [0, 0], 0.09, 3);
  for (let k = 0; k < 30; k++) { const h = 3.2 + (k / 30) * (H - 3.6), f = h / H, a = (A() * 1.16 - 0.08) * Math.PI, c = eje(h), dx = Math.cos(a), dz = Math.sin(a), l = ra(h) + 0.4 + A() * (f > 0.66 ? 3 : 0.9), w = 0.2 * (1 - f * 0.4); tubo(m, [0, 1, 2, 3].map((i) => ({ p: [c[0] + dx * l * (i / 3), c[1] - (i / 3) * l * 0.3, c[2] + dz * l * (i / 3)] as V3, r: w * (1 - i * 0.26) })), 4, ti, [0, 6], 0.05, 1); }
  // el corte: la madera viva, la cuña del hacha y las astillas donde va a ceder
  const K = new Cantero(sem); K.cl = 0; K.asp = 225; K.ti = [186, 150, 104]; K.torno(0, -0.04, 0, [[0.001, 0], [ra(0) * 1.0, 0.02]], 14, { tapa: false }); for (let i = 0; i < 9; i++) { const a = A() * 6.283, d = ra(0) * A() * 0.85; K.ti = tono(K, [196, 160, 112]); K.torno(Math.cos(a) * d, -0.05 - A() * 0.1, Math.sin(a) * d, [[0.02, -0.4 * A()], [0.12, 0]], 4, { tapa: false }); } for (let i = 0; i < 7; i++) { const a = A() * 6.283, d = ra(H) * A() * 0.8, p = eje(H); K.ti = tono(K, [168, 134, 94]); K.torno(p[0] + Math.cos(a) * d, H - 0.1, p[2] + Math.sin(a) * d, [[ra(H) * 0.34, 0], [0.02, 0.5 + A() * 1.5]], 5, { tapa: false }); }
  musgoso(m, sem, 0.55, 5, [66, 84, 46]); junta(m, K.m); return m;
}
/** El leñador lo dejó a medio cortar, inclinado sobre el barranco: con un empujón cae de orilla a orilla y se puede cruzar. `dato`: { eje: la x del tronco, orilla: donde apoya la punta, largo } */
HACE.tala = (g, m): Cosa => {
  const M = g.M, W = M.z.W, D = m.dato as { eje: number; orilla: number; largo: number }, x = D.eje, z0 = m.cy + 0.5, H = D.largo, r = 1.12, y0 = M.t.altura(x, z0), bis: V3 = [x, y0 + 1.15, z0 + 0.3], za = z0 + 2.1, zb = D.orilla, ya = M.t.altura(x, za) + 0.42, yb = M.t.altura(x, zb) + 0.36, fin = Math.atan2(zb - za, yb - ya), S = 431; const F = g.movil(pinoMolde(S, H, r)); let c = 0.035, w = 0, t = -1, fase: 'pie' | 'cruje' | 'cae' | 'asienta' | 'listo' = m.e ? 'listo' : 'pie', bot = 0;
  sumarMoldes(M.pz, [{ m: tocon(S + 1, { alto: 1.15, r: r * 1.06, hachazo: true }), x, y: y0 - 0.1, z: z0, giro: 1.57, talla: 1, id: 'tocon' }]); const cel: number[] = []; for (let y = m.cy + 1; y < zb + 1; y++) for (const X of [Math.floor(x - 1), Math.floor(x)]) cel.push(y * W + X); m.celdas = cel.filter((i) => M.z.bloq[i]);
  const altoEn = (X: number, Z: number) => { const k = (Z - za) / (zb - za), h = k * (zb - za), ry = r * (1 - (Math.max(0, h) / H) * 0.4), dx = X - x, s = Math.sqrt(Math.max(0, ry * ry - dx * dx * 0.8)); return mz(ya, yb, k) + s * 0.97; };
  const abre = () => { g.abre(m); (g as any).pisos?.push((X: number, Z: number) => { if (Math.abs(X - x) > 1.3 || Z < za - 1.9 || Z > zb + 2.2) return -99; const k = Math.min(ss(za - 1.9, za - 0.1, Z), 1 - ss(zb + 0.4, zb + 2.2, Z)), s = M.t.altura(X, Z); return mz(s, altoEn(X, lim(za, zb + 0.5, Z)), k); }); }, tumbado = () => F.pon(x, ya, za - 0.4, 0, fin); if (m.e) { tumbado(); abre(); return { m }; } F.pon(bis[0], bis[1], bis[2], 0, c);
  const o = g.tocable(m, x, z0 - 0.4, ['Pino a medio cortar', 'Half-cut pine'], [-34, -150, 34, 10], 2), arb: Sitio = { m: { p: [], n: [], uv: [], c: [], d: [], i: [], s: [], alto: 20 }, x, y: y0, z: z0, giro: 0, talla: 0.55, id: 'arbol' }; M.arboles.push(arb);
  return { m, toca(j) { if (fase !== 'pie') return; if (j.heroe.y > (za + zb) / 2) { msg(j, ['Está del otro lado. Se cae hacia acá, si alguien lo empuja.', 'It stands on the far side. It would fall this way, if someone pushed it.'], '#d8c8a0'); return; } fase = 'cruje'; t = 0; o.tag = undefined; g.suena('s_madera', x, z0, 1, 0.6); g.suena('bo_tronco', x, z0, 1, 0.85); g.di(['Le falta un empujón.', 'It only needs a push.']); },
    quema() { /* (está empapado) */ }, golpe(X, Z, ra, f) { if (fase === 'pie' && f > 4 && Math.hypot(X - x, Z - z0) < ra + 1.5) { fase = 'cruje'; t = 0; o.tag = undefined; g.suena('bo_tronco', x, z0, 1, 0.85); } },
    paso(dt, j) {
      if (fase === 'pie' || fase === 'listo') return; t += dt; if (fase === 'cruje') { c = 0.035 + ss(0, 1.5, t) * 0.05 + Math.sin(t * 26) * 0.0025; if (R() < dt * 16) hojarasca(M, x + rnd(-2, 2), y0 + rnd(4, 9), z0 + rnd(-1, 2), 2, 0.4); if (t > 1.5) { fase = 'cae'; t = 0; w = 0.06; } }
      else if (fase === 'cae') { w += 1.9 * Math.sin(c) * dt; c += w * dt; const c1 = fin + 0.03; if (c >= c1) { c = c1; if (!bot) { golpe(j); fase = 'asienta'; t = 0; } } }
      else { const k = ss(0, 0.34, t), b = Math.exp(-t * 5) * Math.abs(Math.sin(t * 13)) * 0.05; F.pon(x, mz(bis[1], ya, k) + b * 3, mz(bis[2], za - 0.4, k), 0, c + (fin - c) * k - b * 0.25); if (t > 1.6) { fase = 'listo'; tumbado(); } return; }
      F.pon(bis[0], bis[1], bis[2], 0, c);
    } };
  function golpe(j: Juego) { bot = 1; g.suena('bo_derrumba', x, zb - 2, 1, 0.85); g.suena('trueno', x, zb, 0.5, 0.7); j.sacudida = Math.max(j.sacudida, 0.9); const i = M.arboles.indexOf(arb); if (i >= 0) M.arboles.splice(i, 1); for (const [Z, n] of [[za, 0.6], [zb, 1], [zb + 1.6, 1]] as const) { const y = M.t.altura(x, Z); g.polvo(x, y + 0.2, Z, calidad.movil ? 5 : 11, 2.2); hojarasca(M, x, y, Z, 60 * n, 1.5, 2.4); M.poder.sol.revienta(x, y + 0.4, Z, calidad.movil ? 5 : 11, DE.madera, 5, 0.1, { dur: 26 }); } M.poder.onda(x, yb + 0.4, zb, 7, 4, 0.45); abre(); g.hecho(m); }
};

// ------------------------------------------------------------------ la tranca de los que cobran el paso
/** Una hoja de la empalizada: troncos con punta, dos travesaños del lado de adentro. Va de su gozne hacia +x; `lado`: hacia qué z da lo de adentro. */
function hojaMolde(w: number, lado: 1 | -1, sem: number): Molde { const k = new Cantero(sem), n = Math.max(3, Math.round(w / 0.56)); for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n) * w, h = 4.3 + k.R() * 0.7, r = 0.27 + k.R() * 0.03; k.cl = 1; k.asp = 225; k.ti = tono(k, [112, 98, 82], 0.14); k.torno(u, 0.12, 0, [[r * 1.04, 0], [r, h * 0.5], [r * 0.94, h - 0.5]], 7, { tapa: false }); k.cl = 0; k.asp = 236; k.ti = tono(k, [84, 68, 50], 0.16); k.torno(u, h - 0.4, 0, [[r * 0.95, 0], [r * 0.6, 0.3], [0.03, 0.92 + k.R() * 0.3]], 6, { tapa: false }); } for (const y of [1.15, 3.3]) { k.cl = 4; k.asp = 205; k.ti = tono(k, VIEJA); viga(k, [0.05, y, lado * 0.36], [w - 0.1, y, lado * 0.36], 0.22, 0.34); k.cl = 0; k.metal = 170; k.ti = HIERRO; for (let i = 0; i < n; i++) k.bola([((i + 0.5) / n) * w, y, lado * 0.49], 0.06, 5); k.metal = 0; } k.cl = 0; k.metal = 170; k.asp = 130; k.ti = HIERRO; k.caja(w - 0.75, 1.95, lado > 0 ? 0.28 : -0.62, w - 0.45, 2.4, lado > 0 ? 0.62 : -0.28, { b: 0.04, ab: true }); k.metal = 0; return k.m; }
/** La puerta del campamento: por fuera no cede; por dentro se le quita la tranca y se abre sola. Queda abierta. */
HACE.tranca = (g, m): Cosa => {
  const M = g.M, p = g.paño(m), an = p.an + 0.4, w = an / 2 - 0.05, S = 471, y = p.y; { const k = new Cantero(S); for (const s of [-1, 1]) { const Z = p.z + s * (an / 2 + 0.36), Y = M.t.altura(p.x, Z); k.cl = 1; k.asp = 225; k.ti = tono(k, [104, 92, 78]); k.torno(p.x, Y - 0.5, Z, [[0.5, 0], [0.44, 3], [0.4, 6.4]], 9); k.cl = 0; k.calavera([p.x, Y + 5.86, Z], 0.62, 1.1 * s); for (let i = 1; i < 6; i++) { const z = Z + s * i * 0.6, h = 4 + k.R() * 1.1 - i * 0.12, Y1 = M.t.altura(p.x, z); k.cl = 1; k.ti = tono(k, [108, 95, 80], 0.14); k.torno(p.x + (k.R() - 0.5) * 0.3, Y1 - 0.4, z, [[0.3, 0], [0.27, h - 0.5], [0.02, h + 0.4]], 7, { tapa: false }); } } k.cl = 4; k.ti = MADERA; viga(k, [p.x, y + 5.3, p.z - an / 2 - 1], [p.x, y + 5.36, p.z + an / 2 + 1], 0.5, 0.52); k.cl = 0; k.asp = 238; for (let i = 0; i < 4; i++) { const z = p.z + (i / 3 - 0.5) * an * 0.7; if (i === 1) lazo(k, [p.x, y + 5.1, z], 1.1); else soga(k, [p.x, y + 5.1, z], [p.x, y + 4.2 - k.R() * 0.5, z], { n: 2, m1: 40 }); } sumarMoldes(M.pz, [{ m: k.m, x: 0, y: 0, z: 0, giro: 0, talla: 1, id: 'm3_tranca', en: [p.x, p.z] }]); }
  const A = g.movil(hojaMolde(w, -1, S + 1)), B = g.movil(hojaMolde(w, 1, S + 2)), T1 = (() => { const k = new Cantero(S + 3); k.cl = 4; k.asp = 205; k.ti = CLARA; viga(k, [-2.1, 0, 0], [2.1, 0.03, 0], 0.32, 0.36); return g.movil(k.m); })(); let t = m.e ? 99 : -1; const pone = (f: number, s: number) => { const e = f * f * (3 - 2 * f); A.pon(p.x, y, p.z - an / 2, -Math.PI / 2 - e * 1.42); B.pon(p.x, y, p.z + an / 2, Math.PI / 2 + e * 1.5); const q = lim(0, 1, s), c = Math.max(0, s - 1); T1.pon(p.x + 0.5 + c * 1.25, y + Math.max(0.2, 2.17 + ss(0, 1, q) * 0.7 - c * c * 6), p.z + c * 0.4, Math.PI / 2 + c * 0.35, 0, Math.sin(Math.min(1, c * 1.6) * 3.1) * 0.25); }; pone(m.e ? 1 : 0, m.e ? 2 : 0); if (m.e) { g.abre(m); return { m }; } const o = g.tocable(m, p.x, p.z, ['Empalizada', 'Palisade'], [-70, -104, 70, 40], 3);
  return { m, frena: true, toca(j) { if (t >= 0) return; if (j.heroe.x < p.x) { g.suena('cerrado', p.x, p.z, 0.9, 0.6); msg(j, ['Tiene la tranca puesta por dentro.', 'It is barred from the inside.'], '#c8b088'); return; } t = 0; o.tag = undefined; g.suena('llave', p.x, p.z, 0.7, 0.5); g.suena('s_madera', p.x, p.z, 1, 0.9); },
    paso(dt) { if (t < 0 || t > 90) return; const a = t; t += dt; if (a < 0.95 && t >= 0.95) g.suena('objeto_cae', p.x + 1, p.z, 0.9, 0.7); if (a < 1.2 && t >= 1.2) { g.suena('puerta', p.x, p.z, 1, 0.55); g.suena('s_madera', p.x, p.z, 1, 0.5); } pone(lim(0, 1, (t - 1.2) / 1.7), lim(0, 2, t / 0.55)); if (t > 1.7 && !m.e) { g.abre(m); g.hecho(m); } if (t > 3.2) { t = 99; pone(1, 2); g.polvo(p.x - 2, y + 0.1, p.z, 3, 1.6); } } };
};

// ------------------------------------------------------------------ las zarzas y los cueros
/** Un paso tapado a propósito: zarzas trenzadas y dos cueros viejos. Con fuego se va; a mano, tres tirones. */
HACE.zarzal = (g, m): Cosa => {
  const M = g.M, p = g.paño(m), al = 4; if (m.e) return { m }; const A = azar(m.cx * 7 + m.cy), S = 7, K = Array.from({ length: S }, (_, i) => { const k = new Cantero(900 + i); k.en(marco(p.x, p.y, p.z, p.nx, p.nz)); return k; }), an = p.an + 1.4, de = (u: number) => K[lim(0, S - 1, Math.floor(((u + an / 2) / an) * S))];
  for (let i = 0; i < (calidad.movil ? 60 : 92); i++) { const u = (A() - 0.5) * an, k = de(u), L: V3[] = []; let q: V3 = [u, -0.1, (A() - 0.5) * 1.7], a = A() * 6.283, el = 1.1 + A() * 0.4; const n = 7, l = 0.62 + A() * 0.5; for (let e = 0; e < n; e++) { L.push(q); a += (A() - 0.5) * 0.9; el -= 0.24 + A() * 0.2; q = [q[0] + Math.cos(a) * Math.cos(el) * l * 0.7, q[1] + Math.sin(el) * l, q[2] + Math.sin(a) * Math.cos(el) * l * 0.4]; } k.cl = 0; k.asp = 220; k.mece = 14; k.ti = A() < 0.3 ? tono(k, [70, 74, 44], 0.2) : tono(k, [72, 52, 42], 0.24); k.tubo(L, L.map((_, e) => 0.1 * (1 - e / 9)), 4); k.ti = [118, 92, 70]; for (const c of L.slice(1)) for (let e = 0; e < 2; e++) { const b = A() * 6.283; k.tubo([c, [c[0] + Math.cos(b) * 0.16, c[1] + (A() - 0.3) * 0.16, c[2] + Math.sin(b) * 0.16]], [0.026, 0.004], 3); } }
  // un cuero viejo atado encima, comido por los bordes, y las ramas que lo sostienen
  for (let i = 0; i < 9; i++) { const u = (i / 8 - 0.5) * an, k = de(u); k.cl = 1; k.asp = 225; k.mece = 0; k.ti = tono(k, [84, 72, 62], 0.2); k.tubo([[u, -0.2, 0.3], [u + (A() - 0.5) * 0.5, 2 + A(), 0.2], [u + (A() - 0.5) * 1.4, 3.6 + A() * 0.9, 0.1]], [0.11, 0.08, 0.03], 5); }
  for (const [u0, w, h] of [[-an * 0.16, 2.5, 3.2], [an * 0.27, 1.5, 2.3]]) for (let i = 0; i < 8; i++) { const f0 = i / 8, f1 = (i + 1) / 8, k = de(u0 + (f0 - 0.5) * w), ca = (f: number) => 0.68 + 0.3 * Math.sin(f * 11 + u0 * 3) ** 2 + (f < 0.16 || f > 0.84 ? 0.3 : 0), P = (f: number, v: number): V3 => [u0 + (f - 0.5) * w * (1 + v * 0.12) + Math.sin(v * 5 + f * 4) * 0.06, h - v * ca(f) * h * 0.8 - Math.sin(f * Math.PI) * 0.34 * (1 - v), 0.62 + Math.sin(f * 7 + v * 3) * 0.13]; k.cl = 0; k.asp = 232; k.mece = 10; for (let e = 0; e < 4; e++) { k.ti = tono(k, [52, 39, 30], 0.22); k.cara([P(f0, e / 4), P(f1, e / 4), P(f1, (e + 1) / 4), P(f0, (e + 1) / 4)], [0, 0.1, 1], [0.75, 0.75, 0.95, 0.95]); } }
  const L: Sitio[] = K.map((k) => ({ m: k.m, x: 0, y: 0, z: 0, giro: 0, talla: 1, id: 'm3_zarza', en: [p.x, p.z] as [number, number] })); sumarMoldes(M.pz, L); const Q = L.map((q, i) => { const u = -an / 2 + ((i + 0.5) / S) * an; return { n: q.n!, x: p.x + p.nz * u, z: p.z - p.nx * u, t: -1 }; }); const o = g.tocable(m, p.x, p.z, ['Cueros y zarzas (con fuego se abre)', 'Hides and brambles (fire opens it)'], [-60, -92, 60, 14]); let tir = 0, arde = 0;
  const prende = (x: number, z: number) => { if (arde || m.e) return; arde = 1; o.tag = undefined; Q.forEach((q) => { q.t = 0.1 + Math.hypot(q.x - x, q.z - z) * 0.16 + R() * 0.1; }); g.suena('fuego_lanzar', p.x, p.z, 1, 0.9); M.luz(p.x, p.y + 2, p.z, 15, [15, 6, 1.4], 2.6, 7); };
  return { m, quema(x, z, r) { if (Math.min(...Q.map((q) => Math.hypot(q.x - x, q.z - z))) < r + 1.1) prende(x, z); }, toca(j) { if (m.e || arde) return; tir++; g.suena('s_hojas', p.x, p.z, 1, 0.8); hojarasca(M, p.x, p.y + 1, p.z, 12, 0.8, 1.6); if (tir < 3) { g.di(tir === 1 ? ['Las espinas están puestas a propósito. Detrás huele a humo viejo.', 'The thorns were set there on purpose. It smells of old smoke behind them.'] : ['Ceden. Un tirón más.', 'They give. One more pull.']); if (tir === 1) j.heroe.vida = Math.max(1, j.heroe.vida - j.heroe.vidaMax * 0.02); return; } for (const q of Q) M.pz.pon(q.n, 3, 1); arde = 2; o.tag = undefined; g.abre(m); g.hecho(m); },
    paso(dt) { if (arde !== 1) return; let v = 0; for (const q of Q) { if (q.t === -9) continue; v++; const a = q.t; q.t -= dt; if (a > 0 && q.t <= 0) { M.pz.pon(q.n, 0, 0.85); M.poder.chispas(q.x, p.y + rnd(1, 2.6), q.z, 14, 3.2, [6, 2.4, 0.6], { dur: 0.9, gr: 2 }); } if (q.t < 0) { for (let y = 0.2; y < al - 0.6; y += 0.7) M.llamas.pon(q.x + rnd(-0.15, 0.15), p.y + y, q.z + rnd(-0.1, 0.1), 0.42, (q.n * 0.37 + y) % 1, 0, 1); if (R() < dt * 7) M.poder.nubes.echa({ x: q.x, y: p.y + 2.6, z: q.z, r: 0.4, dur: 1.4, cl: NUBE.humo, k: 0.6, crece: 1, vy: 1.7 }); } if (q.t < -1.15) { q.t = -9; M.pz.pon(q.n, 3, 1); g.polvo(q.x, p.y + 0.3, q.z, 1, 0.4); } } if (!v) { arde = 2; g.abre(m); g.hecho(m); } } };
};

// ------------------------------------------------------------------ la carbonera
/** La carbonera sigue ardiendo por dentro. Cuando te arrimas, cruje, revienta la costra y salen los que la atendían. `dato`: { r, llama } */
HACE.horno = (g, m): Cosa => {
  const M = g.M, x = m.cx + 0.5, z = m.cy + 0.5, y = M.t.altura(x, z), D = m.dato, bx = x + 2.9, bz = z + 3.1; let t = m.e ? 99 : -1, br = 0; const chis = (n: number, f: number) => { const a = rnd(0, 6.283), d = rnd(1, 4.6), h = Math.max(0.4, 4.4 * Math.sqrt(Math.max(0, 1 - (d / 5.2) ** 2))); M.poder.chispas(x + Math.cos(a) * d, y + h, z + Math.sin(a) * d, n, f, [7, 2.6, 0.6], { dur: 1, gr: 3 }); };
  return { m, luces(L, hx, hz) { if (Math.hypot(x - hx, z - hz) > 36) return; const k = t >= 0 && t < 6 ? Math.min(1, t * 0.8) * (1 - ss(2.6, 6, t)) : 0; if (k > 0.02) L.push({ x: bx, y: y + 2, z: bz, r: 11 + k * 5, c: [9 * k, 3 * k, 0.5 * k], sombra: 4, baile: 0.7, id: 1931 }); },
    paso(dt, j) {
      for (const e of esperan(j, D.llama)) { if (e.estado === 'surgir') continue; const a = M.actores.get(e); if (a && a.quema < 0.5) a.quema = 0.52; if (!e.muerto && R() < dt * 7) M.motas.echa({ x: e.x + rnd(-0.4, 0.4), y: M.altura(e.x, e.y) + rnd(0.6, 3.2), z: e.y + rnd(-0.4, 0.4), vx: rnd(-0.3, 0.3), vy: rnd(0.8, 2), vz: rnd(-0.3, 0.3), dur: rnd(0.6, 1.4), r: 5, g: 1.5, b: 0.3, ta: 0.026, gr: -0.7, roce: 0.7 }); }
      if (t > 90) return; const d = lejosDe(j, x, z); if (t < 0) { if (d < 26 && R() < dt * 1.2) chis(3, 1.6); if (!j.heroe.muerto && !G.__ciegos && d < D.r) { t = 0; g.suena('hueso_cruje', x, z, 0.9, 0.5); g.suena('bo_tronco', x, z, 0.5, 1.2); } return; }
      t += dt; if (t < 1.5) { br -= dt; if (br <= 0) { br = 0.1; chis(6, 2.6); } return; } if (!m.e) { g.suena('explosion', x, z, 0.8, 0.7); g.suena('fuego_lanzar', x, z, 1, 0.6); j.sacudida = Math.max(j.sacudida, 0.42); M.poder.sol.revienta(bx, y + 1.8, bz, calidad.movil ? 12 : 28, DE.tierra, 6, 0.17, { vx: 2, vz: 2.4, alto: 2, dur: 24 }); M.poder.sol.revienta(bx, y + 1.4, bz, calidad.movil ? 5 : 12, DE.carbon, 6, 0.13, { vx: 2, vz: 2, alto: 1.4, dur: 24 }); for (let i = 0; i < (calidad.movil ? 5 : 10); i++) M.poder.nubes.echa({ x: bx + rnd(-1, 1), y: y + rnd(0.8, 3), z: bz + rnd(-1, 1), r: rnd(0.5, 1), dur: rnd(0.5, 0.9), cl: i % 3 ? NUBE.fuego : NUBE.humo, k: 1.1, crece: 1, vx: rnd(0.5, 3), vy: rnd(0.8, 2.4), vz: rnd(0.5, 3) }); M.poder.chispas(bx, y + 1.6, bz, 60, 7, [7, 2.8, 0.7], { dur: 1.5, gr: 3 }); M.poder.onda(bx, y + 1, bz, 6, 4, 0.4); M.luz(bx, y + 2, bz, 20, [30, 12, 3], 1.1, 9); g.hecho(m); } if (t > 8) t = 99;
    } };
};

// ------------------------------------------------------------------ los ojos entre los troncos
/** Un par de ojos: nada más que eso, encendidos. */
function ojosMolde(): Molde { const k = new Cantero(9); k.sombra = false; k.cl = 0; k.asp = 60; k.ti = [255, 190, 70]; k.brilla = 120; for (const s of [-1, 1]) k.bola([s * 0.2, 0, 0], [0.105, 0.075, 0.07], 6); return k.m; }
/** Primero uno, después siete: te siguen por el borde de los árboles, parpadean, se apagan todos juntos. Y entran. `dato`: { r: a qué distancia del medio se apagan, n, lejos, llama } */
HACE.ojos = (g, m): Cosa => {
  const M = g.M, D = m.dato, x = m.cx + 0.5, z = m.cy + 0.5; if (m.e) return { m }; const P = g.P as Plano, borde: number[] = []; for (let i = 0; i < 72; i++) { const a = (i / 72) * 6.283; let r = 4; for (; r < 26; r += 0.5) { const X = Math.floor(x + Math.cos(a) * r), Y = Math.floor(z + Math.sin(a) * r); if (P.cel[Y * P.W + X] !== PISO) break; } borde.push(r); }
  const L = Array.from({ length: D.n }, (_, i) => ({ q: g.movil(ojosMolde()), a: 3.3 + (i / D.n) * 6.283 + rnd(-0.2, 0.2), v: 0, va: 0, pes: rnd(1, 4), h: rnd(0.9, 1.35), on: false })); let t = -1, nada = 0; const en = (a: number) => { const k = ((a / 6.283) % 1 + 1) % 1 * 72, i = Math.floor(k); return mz(borde[i % 72], borde[(i + 1) % 72], k - i); };
  return { m, paso(dt, j) {
    if (t > 90) return; const h = j.heroe, d = lejosDe(j, x, z); if (t < 0) {
      const n = h.muerto ? 0 : Math.ceil(lim(0, 1, (25 - d) / 15) * D.n); nada -= dt; if (nada <= 0 && n) { nada = rnd(3.5, 8); g.suena('grunido', x + rnd(-8, 8), z + rnd(-8, 8), 0.35, 1.5); }
      L.forEach((e, i) => { e.pes -= dt; if (e.pes < 0) { e.pes = rnd(1.6, 5); if (R() < 0.6) e.va = rnd(-0.22, 0.22); } e.v += (e.va - e.v) * Math.min(1, dt * 2); e.a += e.v * dt; const r = en(e.a), ve = i < n && r < 24.5 && !(e.pes < 0.13) && !(e.pes > 1.2 && e.pes < 1.29); e.q.o.visible = ve; if (!ve) return; const X = x + Math.cos(e.a) * (r + 0.9), Z = z + Math.sin(e.a) * (r + 0.9); e.q.pon(X, M.t.altura(X, Z) + e.h + Math.sin(M.tiempo * 1.3 + i) * 0.04, Z, Math.atan2(h.x - X, h.y - Z)); });
      if (d < D.r && !h.muerto && !G.__ciegos) { t = 0; for (const e of L) e.q.o.visible = false; g.suena('s_rafaga', x, z, 0.8, 0.6); } return;
    }
    const a = t; t += dt; if (a < 0.9 && t >= 0.9) g.suena('aullido_manada', x, z, 1, 1); if (t > 1.7 && !m.e) { const E = esperan(j, D.llama).filter((e) => !e.muerto && e.estado === 'surgir'); E.forEach((e, i) => { const an = L[(i * 3) % L.length].a + rnd(-0.1, 0.1), r = en(an), q = libreCerca(j.zona, x + Math.cos(an) * (r - 1.4), z + Math.sin(an) * (r - 1.4)); e.x = e.ox = q[0] + 0.5; e.y = e.oy = q[1] + 0.5; e.surgeDe = 'salto'; (e as any).salta3d = [Math.cos(an), Math.sin(an)]; }); g.hecho(m); for (const e of L) e.q.o.visible = false; }
    if (m.e) { let n = 0; for (const e of esperan(j, D.llama) as any[]) { if (!e.salta3d) continue; n++; if (e.surgiendo > 0) { const k = Math.min(1, e.surgiendo / Math.max(0.2, e.surgeT)) ** 1.6 * 3.2; e.posada3d = [e.salta3d[0] * k, e.salta3d[1] * k]; const q = M.actores.get(e); if (q) q.giro = Math.atan2(-e.salta3d[0], -e.salta3d[1]); } else if (e.estado !== 'surgir') { e.posada3d = undefined; e.salta3d = undefined; } } if (!n && t > 4) t = 99; }
  } };
};

// ------------------------------------------------------------------ las campanillas
/** Suenan solas mientras te acercas, cada vez más, y se callan todas a la vez. Entonces viene la dueña. `dato`: { r, llama } */
HACE.campanillas = (g, m): Cosa => {
  const M = g.M, D = m.dato, x = m.cx + 0.5, z = m.cy + 0.5; let t = m.e ? 99 : -1, son = 0;
  return { m, paso(dt, j) { if (t > 90) return; const d = lejosDe(j, x, z), E = bosqueDe(M)?.esquilas ?? []; if (t < 0) { son -= dt; if (son <= 0 && d < 24 && E.length) { const k = ss(24, 6, d), e = E[Math.floor(R() * E.length)]; son = mz(1.5, 0.07, k) * rnd(0.5, 1.5); g.suena('bo_esquila', e[0], e[2], mz(0.12, 0.42, k), rnd(0.72, 1.5)); } if (d < D.r && !j.heroe.muerto && !G.__ciegos) { t = 0; g.di(['Se callaron todas.', 'They all went quiet.'], '#c8a878'); } return; } t += dt; if (t > 1.9 && !m.e) { g.suena('s_gemido', x, z, 1, 1.2); g.suena('bo_esquila', x, z, 0.9, 0.5); M.relampago(0.6); g.hecho(m); t = 99; } } };
};

// ------------------------------------------------------------------ la fila
/** Están de rodillas, en orden, esperando su turno. El que se salta la fila hasta la soga los hace levantarse, de a uno, del último al primero. `dato`: { r, de: dónde rezan, cerca } */
HACE.fila = (g, m): Cosa => {
  const M = g.M, x = m.cx + 0.5, z = m.cy + 0.5, D = m.dato as { r: number; de: P2; cerca: number }; if (m.e) return { m }; const o = g.tocable(m, x, z, ['La soga de la fila', 'The rope at the end of the queue'], [-20, -170, 20, -40], 1); let t = -1, L: any[] = [], n = 0; const alza = (j: Juego) => { if (t >= 0) return; t = 0; o.tag = undefined; L = (j.monstruos as any[]).filter((e) => !e.muerto && e.qh && Math.hypot(e.x - D.de[0], e.y - D.de[1]) < D.cerca).sort((a, b) => Math.hypot(b.x - x, b.y - z) - Math.hypot(a.x - x, a.y - z)); g.suena('campana', x, z, 0.6, 0.7); g.di(['La soga está tibia. Detrás de ti alguien se pone de pie.', 'The rope is warm. Behind you, someone gets to their feet.'], '#c8a878'); };
  return { m, toca: alza, paso(dt, j) { if (t > 90) return; if (t < 0) { if (!j.heroe.muerto && !G.__ciegos && lejosDe(j, x, z) < D.r) alza(j); return; } t += dt; while (n < L.length && t > 0.5 + n * 0.55) { const e = L[n++]; if (!e.muerto && e.estado !== 'perseguir') { e.estado = 'perseguir'; e.objetivo = j.heroe; g.suena('hueso_cruje', e.x, e.y, 0.6, 0.7); } } if (n >= L.length) { t = 99; g.hecho(m); } void M; } };
};

// ------------------------------------------------------------------ el agua que cae
/** Hebras de agua que bajan sin fin: se repiten cada `P` celdas, y la malla baja y vuelve a empezar detrás del labio de piedra. */
function aguaMolde(sem: number, w: number, H: number, P: number, n: number, fondo = false): Molde { const k = new Cantero(sem), A = k.R; k.sombra = false; k.cl = 0; k.asp = 96; if (fondo) { k.ti = [22, 34, 42]; for (let i = 0; i < 6; i++) { const u0 = (i / 6 - 0.5) * w, u1 = ((i + 1) / 6 - 0.5) * w; k.cara([[u0, 0, -0.2], [u1, 0, -0.2], [u1, H + P, -0.2], [u0, H + P, -0.2]], [0, 0.2, 1]); } } for (let i = 0; i < n; i++) { const u = (A() - 0.5) * w, an = 0.03 + A() * A() * 0.13, l = P * (0.45 + A() * 0.9), y0 = A() * P, c = A() ** 1.7, z = (A() - 0.5) * 0.3; k.ti = [mz(36, 128, c), mz(54, 152, c), mz(64, 162, c)]; for (let y = y0; y + l < H + P; y += P) k.cara([[u - an, y, z], [u + an, y, z], [u + an * 0.4, y + l, z], [u - an * 0.4, y + l, z]], [0, 0.25, 1]); } return k.m; }
/** La cascada: dos cortinas a distinto paso, la espuma, el rocío y su ruido. */
HACE.cascada = (g, m): Cosa => {
  const M = g.M, x = m.cx + 0.5, z = m.cy + 0.78, y = M.t.altura(x, z + 1.4) - 0.2, P0 = 1.6, H = 6.6, mo = calidad.movil, C = [g.movil(aguaMolde(1, 5.8, H, P0, mo ? 44 : 84, true)), g.movil(aguaMolde(2, 5.4, H, P0, mo ? 20 : 40))]; let a = 0, b = 0, son = 0, es = 0;
  return { m, paso(dt, j) { const d = lejosDe(j, x, z), ve = d < 40; for (const c of C) c.o.visible = ve; if (!ve) return; a = (a + dt * 7.2) % P0; b = (b + dt * 5.4) % P0; C[0].pon(x, y - a, z, 0); C[1].pon(x, y - b, z + 0.32, 0); son -= dt; if (son <= 0) { son = 2.1; if (d < 26) g.suena('bo_cascada', x, z, 0.9 * (1 - d / 30), 1); } es -= dt; if (es <= 0 && d < 28) { es = mo ? 0.14 : 0.06; const u = rnd(-2.6, 2.6); M.motas.echa({ x: x + u, y: y + 0.5, z: z + rnd(0.1, 0.6), vx: rnd(-0.8, 0.8), vy: rnd(1.4, 3.6), vz: rnd(0.4, 2.2), dur: rnd(0.4, 0.9), r: 0.42, g: 0.5, b: 0.55, ta: rnd(0.03, 0.06), gr: 9, roce: 0.3, rebota: 0 }); if (R() < (mo ? 0.2 : 0.3)) M.poder.nubes.echa({ x: x + u, y: y + rnd(0.2, 0.7), z: z + rnd(0.5, 1.2), r: rnd(0.22, 0.46), dur: rnd(0.9, 1.6), cl: NUBE.vapor, k: 0.2, crece: 1.2, vx: rnd(-0.3, 0.3), vy: rnd(0.2, 0.7), vz: rnd(0.3, 1) }); } } };
};

