// La Abadesa del pozo, viva en el mundo en 3D (jefe de a1_pozo). El cuerpo y sus gestos son los de la fragua (render/jefes3d/abadesa.ts); acá se paran en la sala: la alumbran sus fuegos, tira sombra, lleva su propia luz, se le nota dónde
// le pegan y se muere como se tiene que morir. Lo que anuncia y lo que suelta cada ataque está en avisos_abadesa.ts. La pelea (juego/jefes.ts, KITS.abadesa) no cambia. `__abadesa3dVieja` vuelve al cuerpo que la suplía.
import * as T from 'three';
import type { Juego, Monstruo } from '../juego/mundo';
import { estadoDe } from '../juego/jefes';
import { MATERIA, Viva } from '../render/jefes3d/abadesa';
import { AM, type Entrada, type Salida } from '../render/jefes3d/tipos';
import type { Mundo3D } from './escena3d';
import { abrirFj, CuerpoFj, ruidoFragua, type Molde3 } from './cuerpo_fj';
import { calidad, type Luz, type Pintor } from './luz';
import { PUNTOS_ALTO } from './medidas';
import { RAIZ_CUERPOS } from './actores';
import { SueltaAbadesa } from './suelta_abadesa';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Celdas por metro de la fragua, y su piso en el mundo. */
const PM3 = 1 / AM, D8: Record<string, number> = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
type V3 = [number, number, number];
let molde: Promise<Molde3> | null = null;
/** Su cuerpo (1,5 MB): se trae al entrar a su zona y se suelta al salir. */
export const pedirAbadesa = (): Promise<Molde3> => (molde ??= abrirFj(RAIZ_CUERPOS + 'abadesa.fj').catch((e) => { molde = null; throw e; }));
export const conAbadesa3d = () => !G.__abadesa3dVieja;

export class Abadesa3D {
  A: Viva | null = null; c: CuerpoFj | null = null; S: Salida | null = null; m: Monstruo | null = null; md: Molde3 | null = null; private P: Pintor | null = null; private fuera = false; private g = 225; private vida = 0; private sac: unknown = null; private t0 = -1; /** segundos (de verdad) desde que cayó */ tm = 0; piso = 0; private L: Record<string, Luz & { vive: number; dura: number; c0: V3 }> = {}; private nums: Record<string, number> = {}; private semillas: { p: V3; h: number }[][] = [[], [], [], []]; private debe = [0, 0, 0, 0]; private gol: { p: V3; k: number }[] = []; private abierta = 0; private manto = 0; furia = 0; ruido: T.Texture | null = null; suelta: SueltaAbadesa; /** segundos que las velas de la corona siguen apagadas */ sinVelas = 0;
  constructor(public M: Mundo3D) { this.suelta = new SueltaAbadesa(M, this); void this.arma(); }
  private async arma() { try { const md = await pedirAbadesa(); if (this.fuera) return; this.md = md; this.A = new Viva(md.m); this.siembra(md); if (this.P) this.viste(this.P); } catch (e) { console.warn('abadesa3d', String(e).slice(0, 200)); } }
  private viste(P: Pintor) { if (this.c || !this.A || !this.md) return; this.ruido = ruidoFragua(P.r); this.c = new CuerpoFj(this.md, MATERIA, this.A.c.H, this.ruido, calidad.movil ? 1 : 0, PM3); this.c.o.visible = false; this.c.u.uTono.value = [0.23, 0.62, 0.36, 0.55, 0.7, 0.8, 0.6, 1]; /* (en la sala hay muchas más luces que en la fragua: el hábito quemado tiene que seguir negro) */ this.M.escena.add(this.c.o); P.lanzan.push(this.c.L); }
  entra(P: Pintor) { this.P = P; this.suelta.entra(P); if (this.c) { if (!P.lanzan.includes(this.c.L)) P.lanzan.push(this.c.L); } else this.viste(P); }
  tira() { this.fuera = true; this.suelta.tira(); if (this.c) { this.M.escena.remove(this.c.o); this.c.tira(); } if (this.md) for (const g of this.md.lods) g.dispose(); molde = null; }
  /** De dónde le salen las brasas: el ruedo quemado, los dedos, el carbón del incensario y la grieta de la cara. */
  private siembra(md: Molde3) { const v = md.v, c = md.cab; for (let i = 0; i < md.n; i += 3) { const o = i * 32, mt = v.getInt16(o + 6, true), ca = v.getUint8(o + 24) / 255, va = v.getUint8(o + 27) / 255, k = mt === 0 ? (va > 0.1 && va < 0.72 && ca > 0.05 ? 0 : -1) : mt === 3 ? (ca > 0.55 ? 1 : -1) : mt === 7 ? (ca > 0.7 ? 2 : -1) : mt === 1 ? (ca > 0.5 ? 3 : -1) : -1; if (k < 0) continue; let h = 0, w = -1; for (let q = 0; q < 4; q++) if (v.getUint8(o + 20 + q) > w) { w = v.getUint8(o + 20 + q); h = v.getUint16(o + 12 + q * 2, true); } this.semillas[k].push({ p: [0, 1, 2].map((q) => (v.getInt16(o + q * 2, true) / 32767) * c.e + c.c[q]) as V3, h }); } }
  /** Un punto suyo (metros de la fragua) en el mundo. */
  aqui(p: ArrayLike<number>): V3 { return [p[0] * PM3, this.piso + p[2] * PM3, p[1] * PM3]; }
  sitio(n: string): V3 | null { const p = this.S?.sitio[n]; return p ? this.aqui(p) : null; }
  hueso(n: string, d: V3 = [0, 0, 0]): V3 | null { const A = this.A; if (!A) return null; const h = A.c.ix[n], r = A.c.r[h]; return this.aqui(A.c.punto(h, [r[0] + d[0], r[1] + d[1], r[2] + d[2]])); }
  // ------------------------------------------------------------------ un cuadro
  paso(dt: number, j: Juego, M: Mundo3D) {
    if (!this.m || !j.monstruos.includes(this.m)) { this.m = j.monstruos.find((q) => q.def.id === 'abadesa' && !q.dueno) ?? null; this.t0 = -1; this.tm = 0; } const m = this.m, c = this.c, A = this.A; if (!m || !c || !A || !conAbadesa3d()) { if (m) (m as any).suyo3d = false; if (c) c.o.visible = false; return; }
    const y = m as any; y.suyo3d = y.en3d = true; const e = this.entrada(j, m, dt), S = (this.S = A.paso(e)); this.piso = M.altura(m.x, m.y); const u = c.u, X = m.x, Z = m.y; c.o.visible = !(m.muerto && this.tm > 5.5); u.uDonde.value.x = this.piso; c.sube(X, this.piso + S.centro[2] * PM3, Z, 5.4); y.alto3d = (S.cima - 0.25) * PM3 * PUNTOS_ALTO;
    u.uFuria.value = S.furia; u.uCalor.value = S.calor; u.uDes.value = S.deshace; this.furia = S.furia; const k = estadoDe(m); this.abierta += ((!m.muerto && (k?.vul ?? 0) > 0 ? 1 : 0) - this.abierta) * Math.min(1, dt * 8); this.manto += ((!m.muerto && (k?.manto ?? 0) > 0 ? 1 : 0) - this.manto) * Math.min(1, dt * 7); u.uAbierta.value = this.abierta; u.uManto.value = this.manto; (u.uBano.value as T.Vector4).w = m.muerto ? 0 : cl((m.destello - 0.05) / 0.07) * 0.1;
    for (let i = 0; i < 8; i++) { const q = this.gol[i], v = u.uGolpes.value[i] as T.Vector4; if (q) { q.k = Math.max(0.12, q.k - dt * 0.45); v.set(q.p[0], q.p[1], q.p[2], q.k); } else v.w = 0; }
    this.sinVelas = Math.max(0, this.sinVelas - dt); this.fuegos(S); this.brasas(S, dt); this.suelta.paso(dt, j, m, k); this.luces(S, j); this.barre();
  }
  /** Lo que sabe del juego en este instante (lo mismo que arma render/jefe3d.ts). */
  private entrada(j: Juego, m: Monstruo, dt: number): Entrada {
    const k = estadoDe(m), a = k?.at ?? null, muerto = !!m.muerto, h = j.heroe && !j.heroe.muerto ? j.heroe : null, corto = this.t0 < 0; if (corto) { this.vida = m.vida; this.sac = m.sacud; this.g = D8[m.dir] ?? 45; this.A!.reiniciar(); } this.t0 = j.t; const dr = G.__caeJefe ? dt / 0.22 : dt; this.tm = muerto ? this.tm + dr : 0;
    let g = D8[m.dir] ?? 45; const ru = (m as any).rumbo as number | undefined, anda = m.acc === 'caminar' || (m.acc as string) === 'correr', cerca = (q: number) => Math.abs(((q - g + 540) % 360) - 180) < 50; if (anda && ru !== undefined) { const q = ((ru * 180) / Math.PI + 360) % 360; if (cerca(q)) g = q; } else if (h && !muerto && m.estado === 'perseguir') { const q = ((Math.atan2(h.y - m.y, h.x - m.x) * 180) / Math.PI + 360) % 360; if (cerca(q) && Math.hypot(h.x - m.x, h.y - m.y) > 0.6) g = q; } if (muerto) g = this.g; this.g = g;
    let golpe: Entrada['golpe'] = null; const sc = m.sacud as any, quita = this.vida - m.vida; if (!muerto && ((sc && sc !== this.sac) || quita > m.vidaMax * 0.0012)) { golpe = { dx: sc?.dx ?? (h ? m.x - h.x : 1), dy: sc?.dy ?? (h ? m.y - h.y : 0), k: cl(0.22 + (quita / m.vidaMax) * 60, 0.2, 1) }; if (quita > 0) this.hiere(j, m, golpe.k, golpe.dx, golpe.dy); } this.sac = sc; this.vida = m.vida;
    return { t: j.t, dt: corto ? 1 / 60 : cl(muerto ? dr : dt, 0, 0.1), x: m.x * AM, y: m.y * AM, g, acc: m.acc, u: m.dur > 0 ? cl(m.t / m.dur) : 0, ta: m.t, dur: m.dur, golpeEn: m.golpeEn ?? 0, fase: k?.fase ?? 0, vida: m.vida / Math.max(1, m.vidaMax), at: a ? { id: a.def.id, fase: a.fase, t: a.t, dur: a.fase === 'aviso' ? a.aviso : a.fase === 'accion' ? a.accion : a.recupera } : null, trans: k?.trans ? cl(k.trans.t / k.trans.dur, 0.001, 1) : 0, vul: muerto ? 0 : k?.vul ?? 0, rodillas: !!(a?.def.rodillas && a.fase === 'recupera'), golpe, muerto, tm: this.tm, alto: ((m as any).alto ?? 0) / (1.2247449 * 35), hx: h ? h.x * AM : null, hy: h ? h.y * AM : null };
  }
  /** Le pegaron: en su lugar se abre una herida al rojo, saltan pedazos de porcelana y tela encendida. */
  private hiere(j: Juego, m: Monstruo, k: number, dx: number, dz: number) {
    const A = this.A!, M = this.M, l = Math.hypot(dx, dz) || 1, al = this.piso + rnd(2.2, 5.4), px = m.x - (dx / l) * 0.7, pz = m.y - (dz / l) * 0.7; let mejor: { p: V3; h: number } | null = null, bd = 1e9, bq: V3 = [px, al, pz]; const L = this.semillas[0]; for (let i = 0; i < 70; i++) { const s = R() < 0.75 ? L[Math.floor(R() * L.length)] : this.semillas[3][Math.floor(R() * this.semillas[3].length)]; if (!s) continue; const q = this.aqui(A.c.punto(s.h, s.p)), d = Math.hypot(q[0] - px, (q[1] - al) * 0.8, q[2] - pz); if (d < bd) { bd = d; mejor = s; bq = q; } }
    if (mejor) { this.gol.unshift({ p: mejor.p, k: 0.5 + k * 0.7 }); this.gol.length = Math.min(8, this.gol.length); } M.poder.chispas(bq[0], bq[1], bq[2], 5 + k * 12, 3.4 + k * 2.5, [6, 2.4, 0.6], { dx: (-dx / l) * 1.5, dz: (-dz / l) * 1.5, dur: 0.6 }); void j;
  }
  /** Las velas de la corona y el carbón del incensario arden con el fuego del mundo. */
  private fuegos(S: Salida) { const ll = this.M.llamas; for (const [i, f] of S.llamas.entries()) { if (this.sinVelas > 0 && i < 9) continue; const p = this.aqui(f.p); ll.pon(p[0], p[1] - 0.03, p[2], (f.h * PM3) / 2.1, f.s % 1, 3, cl(f.luz * 0.62, 0, 1.15)); } }
  private brasas(S: Salida, dt: number) {
    const N = calidad.movil ? 16 : calidad.tope ? 62 : 40, M = this.M, A = this.A!; [1, 0.35, 0.45, 0.22].forEach((q, k) => { const L = this.semillas[k], f = S.familias[k]; if (!L.length || !f) return; this.debe[k] = Math.min(8, this.debe[k] + dt * N * q * f.k * (S.deshace > 0 && k === 0 ? 5 : 1)); while (this.debe[k] >= 1) { this.debe[k]--; const s = L[Math.floor(R() * L.length)], p = this.aqui(A.c.punto(s.h, s.p)), v = f.sube * PM3; M.motas.echa({ x: p[0], y: p[1], z: p[2], vx: rnd(-1, 1) * f.abre * PM3 * 2, vy: v * rnd(0.7, 1.5), vz: rnd(-1, 1) * f.abre * PM3 * 2, dur: rnd(f.vida[0], f.vida[1]), r: 5, g: 1.7, b: 0.35, ta: rnd(0.018, 0.034), gr: -0.35, roce: 0.7 }); } });
  }
  /** Una luz suya que no se apaga sola. */
  luz(id: string, p: V3, r: number, c: V3, sombra = 0, baile = 0.6) { this.usadas.add(id); let l = this.L[id]; if (!l || !this.M.luces.includes(l as any)) { l = this.L[id] = this.M.luz(p[0], p[1], p[2], r, c, 1e9, sombra) as any; l.id = 7000 + (this.nums[id] ??= Object.keys(this.nums).length); } l.x = p[0]; l.y = p[1]; l.z = p[2]; l.r = r; l.c0 = c; l.vive = 0; l.sombra = sombra; l.baile = baile; return l; }
  /** Las que nadie pidió en este cuadro se apagan. */
  private usadas = new Set<string>(); private barre() { for (const id in this.L) if (!this.usadas.has(id)) { this.L[id].vive = 2e9; delete this.L[id]; } this.usadas.clear(); }
  private luces(S: Salida, j: Juego) {
    const c = this.c!, q = 1 - S.deshace, f = S.furia, lat = 0.9 + 0.1 * Math.sin(j.t * 11.3) + 0.06 * Math.sin(j.t * 23.7), I = this.sitio('incensario')!, cb = this.hueso('cabeza', [0, -0.34, -0.12])!, co = this.hueso('corona', [0, 0, 0.45])!; const k = (0.6 + 0.55 * f) * lat * q;
    const b = this.suelta.brasa; { const l = this.luz('grieta', cb, 13 + 4 * f, [5.4 * k, 1.9 * k, 0.38 * k], b ? 0 : 8); (l as any).sin = c.sinSombra; } if (b) { const l = this.luz('brasa', [b[0] + 0.9, b[1] + 0.35, b[2] + 0.9], 18, [8.5 * lat, 3 * lat, 0.6 * lat], 9, 1); /* (un paso delante de ella: pegada a la tela la quemaba) */ (l as any).sin = c.sinSombra; } { const a = (0.55 + 0.5 * f) * lat * q; this.luz('incensario', [I[0], I[1] + 0.2, I[2]], 7.5, [2.9 * a, 1.1 * a, 0.23 * a], 0, 1); } this.luz('corona', co, 7, [1.5 * q, 0.82 * q, 0.34 * q], 0, 0.5);
  }
}
