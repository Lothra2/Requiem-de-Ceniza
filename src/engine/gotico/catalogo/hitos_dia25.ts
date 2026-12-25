import type { Arma, Pieza, V3 } from '../objeto';
import { ruido, type Comp, type Escena } from '../render';
import { MATERIALES } from '../materiales';
import { G, bloque, cadena, cuervo, vela, calaveraSimple, letras, llama, ojiva, punta } from '../kit_muerte';
import { mata } from '../exteriores';
import { ramaM } from './hitos_mayores';
import { aro, derrumbe, sillares, tronco } from './monumentos_kit2';
import { sinCuerpo } from './hitos_gente';
import { rotM, transformar } from '../actos45';
import './templo_selva';
import './monumento_yhuantl';
import './monumento_ysmeral';
import './monumento_escalera';
import './monumento_fragua';

/**
 * (25 dic 2026) Cinco hitos rehechos: eran los que no daban la talla al lado de los demás (la copa de la ceiba en tres óvalos, la Abadesa como un bulto con un hueco, las campanas como tortas con vela, la
 * escalera como un bloque liso y el crisol como un tubo). Se arman en unidades de mundo, con los materiales de los monumentos de su acto, en un marco que mira a la cámara: x a la derecha, y hacia quien
 * mira. `aHito` los pasa a la escala de `acto_hito` (que agranda 2,4). La gente (los peregrinos, los marcados, la doliente, los fundidores y la Abadesa misma) la pone `b3d/empacar_hitos.py` con los cuerpos
 * del modo B.
 */
const M = MATERIALES, TAU = Math.PI * 2; export const K = 2.4;
type Luz = { c: V3; r: number; color: string };
export const aHito = (ps: Pieza[], luz: Luz): Escena => ({ piezas: transformar(ps, rotM(0), [0, 0, 0], 1 / K), resplandor: luz });
export const az = (a: Arma, k = 1) => (a.r() - 0.5) * 2 * k;
/** El marco que mira a la cámara, con su centro en (x, y) del mundo. */
export const frente = (g: G, x = 0, y = 0) => g.sub(x, y, 0, -45);
export const enMundo = (F: G, p: V3): V3 => F.P(...p);

/** Escalón redondo de obra: dovelas con su junta, alguna corrida o partida. */
export function corro(g: G, R: number, r: number, z: number, h: number, n: number, mat: string, tono = 0, falta = 0) { const a = g.a; for (let i = 0; i < n; i++) { if (a.r() < falta) continue; const t0 = (i / n) * TAU + 0.008, t1 = ((i + 1) / n) * TAU - 0.008, dz = az(a, 0.4), q = (t: number, rr: number, zz: number): V3 => [Math.cos(t) * rr, Math.sin(t) * rr, zz], j = az(a, 0.8), m = (t0 + t1) / 2; g.poli([q(t0, r, z), q(t1, r, z), q(t0, R + j, z), q(m, R + j + 0.5, z), q(t1, R + j, z), q(t0, r, z + h + dz), q(t1, r, z + h + dz), q(t0, R + j - 0.9, z + h + dz), q(m, R + j - 0.4, z + h + dz), q(t1, R + j - 0.9, z + h + dz), q(t0, R + j, z + h - 1.2), q(m, R + j + 0.5, z + h - 1.2), q(t1, R + j, z + h - 1.2)], { mat, tono: tono + az(a, 0.045) }); } }

// ================================================================== acto 3
M.hit_huehuetl = { rampa: ['#0f0805', '#1f110a', '#331c10', '#492918', '#613821', '#7a4a2d', '#93603c', '#ab774e'], ruido: 0.22, escala: 0.3, patron: (p) => (ruido((p[0] - p[1]) * 0.4, (p[0] + p[1]) * 0.4, p[2] * 0.03) - 0.5) * 0.34 + (ruido(p[0] * 0.7, p[1] * 0.7, p[2] * 0.2) > 0.76 ? -0.16 : 0) };
const PY = 'mon_yh_piedra', LY = 'mon_yh_lisa', RY = 'mon_yh_rojo', AY = 'mon_yh_azul', JY = 'mon_yh_luz', MU = 'templo_selva_musgo', CO = 'sel2_corteza';
/** Cabeza de sierpe emplumada al pie de una alfarda, mirando a +y: las fauces abiertas, los colmillos, la lengua partida y el penacho. */
export function sierpe(g: G) {
  const c = 'mon_yh_cabeza';
  g.masa([g.bu([0, -5, 13], [8, 9, 8]), g.bu([0, 5, 16], [7, 9, 4.6], { incl: 0 }), g.bu([0, 14, 17.4], [5.2, 5, 3.6]), g.bu([0, 18, 19], [3.6, 2.6, 2.6])], { mat: c, suave: 2.4 });
  g.masa([g.bu([0, -4, 4], [7.4, 9, 4.4]), g.hu([0, 0, 3.4], [0, 15, 2.6], 5, 3.2)], { mat: c, suave: 2, tono: -0.05 });
  g.poli([[-5.4, -2, 6], [5.4, -2, 6], [-4.4, 13, 5], [4.4, 13, 5], [-5.4, -2, 12.6], [5.4, -2, 12.6], [-4.2, 14, 13.6], [4.2, 14, 13.6]], { mat: 'negro' });
  g.poli([[-2.2, 2, 6.2], [2.2, 2, 6.2], [-2.6, 17, 5.4], [2.6, 17, 5.4], [-2, 2, 7.4], [2, 2, 7.4], [-2.4, 17, 6.4], [2.4, 17, 6.4]], { mat: RY, tono: 0.08 }); for (const s of [-1, 1]) g.palo([s * 1.2, 16.6, 6], [s * 4.4, 22, 3.4], 1.1, { mat: RY, r1: 0.4, tono: 0.08 });
  for (const s of [-1, 1]) { g.palo([s * 4.2, 15, 15], [s * 4.6, 16.4, 6.4], 1.5, { mat: 'mu_hueso', r1: 0.3 }); for (let k = 0; k < 4; k++) { g.palo([s * 5, 11 - k * 3.4, 13.6], [s * 5.2, 11.4 - k * 3.4, 10.4], 0.9, { mat: 'mu_hueso', r1: 0.2, tono: -0.08 }); if (k < 3) g.palo([s * 4.4, 11 - k * 3.6, 4.8], [s * 4.4, 11.4 - k * 3.6, 7.6], 0.8, { mat: 'mu_hueso', r1: 0.2, tono: -0.1 }); }
    g.elip(s * 6.4, 2, 20, 2, 3, 2.7, { mat: 'negro' }); g.elip(s * 7, 2.6, 20, 1.5, 2, 1.9, { mat: JY }); g.palo([s * 3, -3, 24], [s * 8.4, 7, 21.6], 1.9, { mat: c, tono: 0.1 }); g.elip(s * 2, 20, 19.6, 0.9, 1.4, 1, { mat: 'negro' }); }
  for (let i = -3; i <= 3; i++) { const t = i * 0.36, L = 17 - Math.abs(i) * 1.2; g.poli([[Math.sin(t) * 6 - 2.6, -9, 15 + Math.cos(t) * 5], [Math.sin(t) * 6 + 2.6, -9, 15 + Math.cos(t) * 5], [Math.sin(t) * 6, -12.5, 14 + Math.cos(t) * 5], [Math.sin(t) * (6 + L) - 1.6, -11, 17 + Math.cos(t) * (4 + L)], [Math.sin(t) * (6 + L) + 1.6, -11, 17 + Math.cos(t) * (4 + L)], [Math.sin(t) * (5 + L), -14.5, 15 + Math.cos(t) * (4 + L)]], { mat: i % 2 ? RY : 'templo_selva_jade', tono: 0.02 }); }
}
/** Ramillete de copa: núcleos desparejos y hojas chatas que salen hacia afuera y le dan el borde dentado. */
export function racimo(g: G, c: V3, R: number, mat: string, tono = 0) {
  const a = g.a, t0 = tono + az(a, 0.05);
  for (let i = 0; i < 2; i++) { const rr = R * (0.44 + a.r() * 0.22); g.elip(c[0] + az(a, R * 0.4), c[1] + az(a, R * 0.4), c[2] + az(a, R * 0.2), rr * 1.15, rr, rr * 0.6, { mat, giro: a.r() * 180, tono: t0 }); }
  const g0 = a.r() * TAU; for (let q = 0; q < 7; q++) { const t = g0 + (q / 7) * TAU + az(a, 0.35), el = -0.3 + a.r() * 0.9, L = R * (0.62 + a.r() * 0.36), ce = Math.cos(el); g.elip(c[0] + Math.cos(t) * ce * L, c[1] + Math.sin(t) * ce * L, c[2] + Math.sin(el) * L * 0.7, R * (0.3 + a.r() * 0.16), R * (0.15 + a.r() * 0.08), R * 0.09, { mat, giro: (t * 180) / Math.PI, incl: az(a, 30), tono: t0 + el * 0.12 + az(a, 0.05) }); }
}
/** El tambor de la llamada: el huehuetl con cara sobre su terraza de tres gradas, con las dos sierpes de la escalinata, los muros de cráneos a los lados y la ceiba que lo abraza por detrás. */
export function tamborLlamada(a: Arma): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), F = frente(g, -10, -10), CY = -16;
  // ---- la ceiba: contrafuertes como aletas, el fuste con sus púas y la sombrilla de hojas en pisos
  { const b: V3 = [8, -66, 0], cs: Comp[] = [F.hu([b[0], b[1], -4], [b[0] + 1, b[1], 70], 21, 14), F.hu([b[0] + 1, b[1], 70], [b[0] - 3, b[1] + 2, 150], 14, 10)];
    for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU + az(a, 0.2), L = 40 + a.r() * 26; cs.push(F.hu([b[0] + Math.cos(t) * 10, b[1] + Math.sin(t) * 9, 44 + a.r() * 18], [b[0] + Math.cos(t) * L * 0.55, b[1] + Math.sin(t) * L * 0.5, 14], 8, 6), F.hu([b[0] + Math.cos(t) * L * 0.55, b[1] + Math.sin(t) * L * 0.5, 14], [b[0] + Math.cos(t) * L, b[1] + Math.sin(t) * L * 0.9, -3], 6, 3)); }
    for (let i = 0; i < cs.length; i += 5) F.masa(cs.slice(Math.max(0, i - 1), i + 5), { mat: CO, suave: 5 });
    // raíces que se trepan a la terraza y la agarran
    { const rs: Comp[] = []; for (const [x0, x1, y1] of [[24, 47, 8], [34, 58, -10], [-12, -40, -2]] as number[][]) { let q: V3 = [x0, -50, 40]; for (let k = 1; k <= 5; k++) { const t = k / 5, n: V3 = [x0 + (x1 - x0) * t + az(a, 3), -50 + (y1 + 50) * t, 40 * (1 - t) + (t < 0.75 ? 10 : 0)]; rs.push(F.hu(q, n, 5.4 - k * 0.6, 4.8 - k * 0.6)); q = n; } } F.masa(rs, { mat: CO, suave: 2, tono: 0.04 }); }
    for (let i = 0; i < 16; i++) { const t = 0.3 + a.r() * 2.5, z = 50 + a.r() * 90, r = 15 - z * 0.04; punta(F.sub(b[0] + Math.cos(t) * r, b[1] + Math.sin(t) * r, z, (t * 180) / Math.PI - 90, -80), 0, 0, 0, 5, 2.4, CO); }
    const br: Comp[] = [], T: V3 = [b[0] - 3, b[1] + 2, 148], ram: V3[][] = []; for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU + 0.25 + az(a, 0.15); ram.push(ramaM(F, br, [T[0], T[1], T[2] - 14 + (i % 3) * 7], [Math.cos(t), Math.sin(t) * 0.7, 0.42], 78 + a.r() * 18, 7, 2.4, 5, 0.3, 0.12)); }
    for (let i = 0; i < br.length; i += 5) F.masa(br.slice(i, i + 5), { mat: CO, suave: 2.4 });
    // la copa por pisos: los de abajo más oscuros, los de arriba con el sol; entre ramo y ramo se ve el cielo
    for (const r of ram) for (let k = 2; k < r.length; k++) for (let q = 0; q < (k === r.length - 1 ? 3 : 2); q++) { const p = r[k]; racimo(F, [p[0] + az(a, 15), p[1] + az(a, 10), p[2] + 4 + az(a, 5)], 14 + a.r() * 6, a.r() < 0.5 ? 'templo_selva_follaje' : 'sel2_follaje', -0.05 + (p[2] - 160) * 0.002); }
    for (let i = 0; i < 12; i++) { const t = a.r() * TAU, d = Math.sqrt(a.r()) * 62; racimo(F, [T[0] + Math.cos(t) * d, T[1] + Math.sin(t) * d * 0.7, T[2] + 40 - d * 0.18 + az(a, 4)], 15 + a.r() * 5, a.r() < 0.4 ? 'templo_selva_follaje' : 'sel2_follaje', 0.09); }
    for (let i = 0; i < 11; i++) { const r = ram[i % 8], p = r[2 + (i % 3)]; let q: V3 = [p[0] + az(a, 5), p[1] + 4, p[2]]; const L = 40 + a.r() * 60; for (let k = 0; k < 7; k++) { const n: V3 = [q[0] + az(a, 2.4), q[1] + 0.8, q[2] - L / 7]; F.palo(q, n, 0.9, { mat: 'bor_liana' }); if (k % 2) F.elip(n[0], n[1] + 1, n[2], 2.6, 1.4, 1.2, { mat: 'templo_selva_follaje', giro: a.r() * 180 }); q = n; } } }
  // ---- la terraza: tres gradas redondas (de frente a la cámara un rectángulo se leía pegado al mundo), en talud, con su pintura que se cae y musgo en cada repisa
  let z = 0; for (const [i, R, h] of [[0, 66, 13], [1, 54, 12], [2, 42, 11]] as number[][]) { const C = F.sub(0, CY, 0);
    C.cil(0, 0, z, R + 2.6, h - 4, { mat: PY, r1: R - 0.6, tono: -0.14 + i * 0.02 }); corro(C, R + 1.6, R - 15, z + h - 4, 4, 24 - i * 3, LY, -0.12, 0.03); C.cil(0, 0, z + h - 4.4, R - 12, 4, { mat: LY, tono: -0.16 });
    for (let k = 0; k < 15 - i * 2; k++) { const t = 0.1 + (k / (14 - i * 2)) * (Math.PI - 0.2), x = Math.cos(t) * R; if (Math.abs(x) < 26) continue; C.sub(x, Math.sin(t) * R, 0, (t * 180) / Math.PI - 90).caja(0, 0.4, z + 2, 8.4, 2.6, h - 7.5, { mat: (k + i) % 2 ? RY : AY, tono: az(a, 0.12) - 0.05 }); }
    for (let k = 0; k < 15; k++) { const t = a.r() * TAU, d = R - 1 + az(a, 2); if (Math.abs(Math.cos(t) * d) < 22 && Math.sin(t) > 0) continue; C.elip(Math.cos(t) * d, Math.sin(t) * d, z + h, 4 + a.r() * 6, 2.6, 1.3, { mat: MU, giro: (t * 180) / Math.PI + 90 + az(a, 14), tono: az(a, 0.1) }); } z += h; }
  // ---- la escalinata entre alfardas, con la sierpe al pie de cada una y lo que le dejaron en los peldaños
  { const y0 = CY + 39, N = 9; for (let i = 0; i < N; i++) bloque(F, 0, y0 + 32 - i * 3.8, 0, 30, 5, (z / N) * (i + 1), { mat: LY, j: 0.35, b: 0.5, tono: -0.2 + (i % 2) * 0.05 });
    for (const s of [-1, 1]) { F.poli([[s * 16, y0 - 4, 0], [s * 23, y0 - 4, 0], [s * 16, y0 + 36, 0], [s * 23, y0 + 36, 0], [s * 16, y0 - 4, z + 3], [s * 23, y0 - 4, z + 3], [s * 16, y0 + 33, 6], [s * 23, y0 + 33, 6]], { mat: PY, tono: -0.1 }); sierpe(F.sub(s * 20, y0 + 40, 0)); }
    for (const [x, i, q] of [[-9, 1, 0], [8, 2, 1], [-7, 4, 1], [10, 5, 0], [-10, 7, 0]] as number[][]) { const y = y0 + 32 - i * 3.8 + 0.6, zz = (z / N) * (i + 1); if (q) calaveraSimple(F.sub(x, y, zz + 2.6, 90 + az(a, 30)), 3, 'mu_hueso', -0.1); else { F.cil(x, y, zz, 2.4, 2.4, { mat: 'mon_yh_roja', r1: 3.8 }); F.elip(x, y, zz + 2.5, 3.2, 3.2, 0.5, { mat: 'sangre', tono: -0.05 }); } }
    for (let i = 0; i < 7; i++) { const x = az(a, 11), y = y0 + 30 - i * 4; F.elip(x, y + 2.6, (z / N) * (i + 1) + 0.4, 2 + a.r() * 2.4, 1.5, 0.3, { mat: 'sangre', tono: -0.2 }); } }
  // ---- el huehuetl: tres patas talladas, la cara del que llama, sus bandas pintadas y el cuero con las manos marcadas
  { const H = F.sub(0, CY, z), R = 20, HU = 'hit_huehuetl'; H.cil(0, 0, 0, R - 1.5, 15, { mat: HU, r1: R - 1, tono: -0.08 }); for (let i = 0; i < 5; i++) { const t = Math.PI / 2 + (i - 2) * 0.72; H.sub(Math.cos(t) * R, Math.sin(t) * R, 0, (t * 180) / Math.PI - 90).poli([[-4.4, 3, -1], [4.4, 3, -1], [-4.4, -4, -1], [4.4, -4, -1], [0, 3, 11], [0, -4, 11]], { mat: HU, resta: true }); }
    H.cil(0, 0, 0.5, R - 7, 14, { mat: 'negro' }); H.cil(0, 0, 15, R - 1, 32, { mat: HU, r1: R + 0.6 });
    for (const [zz, m] of [[14, RY], [41, AY], [44.5, RY]] as [number, string][]) H.cil(0, 0, zz, R + 1, 2.6, { mat: m, tono: -0.02 });
    for (let i = 0; i < 26; i++) { const t = (i / 26) * TAU; H.caja(Math.cos(t) * (R + 1), Math.sin(t) * (R + 1), 17.4 + (i % 2) * 1.4, 2.2, 2.4, 1.6, { mat: i % 2 ? 'sel2_ocre' : 'mu_hueso', giro: (t * 180) / Math.PI, tono: -0.12 }); }
    // la cara: ceño, ojos de jade, nariz, boca abierta con colmillos y las orejeras
    const c = H.sub(0, R - 1.4, 20), Q = 'mon_yh_cabeza'; c.masa([c.bu([0, 0, 11], [13, 4, 10]), c.bu([0, 3, 9.6], [3.6, 3.4, 3.4]), c.bu([-6.6, 2.2, 5], [5, 3, 4]), c.bu([6.6, 2.2, 5], [5, 3, 4])], { mat: HU, suave: 1.6, tono: 0.07 });
    for (const s of [-1, 1]) { c.poli([[s * 1.6, 2, 15.6], [s * 12.4, 1, 18], [s * 1.6, 5.4, 15.2], [s * 12.4, 3, 17.4], [s * 2, 2, 18.6], [s * 12, 1, 21], [s * 2, 4.6, 18], [s * 12, 2.6, 20.4]], { mat: Q, tono: 0.08 }); c.elip(s * 6, 3, 13.4, 3.4, 1.8, 2.3, { mat: 'negro' }); c.elip(s * 5.8, 3.9, 13.3, 1.9, 1.3, 1.6, { mat: JY, tono: 0.05 }); c.sub(s * 15.4, -2, 10, 0, -90).cil(0, 0, 0, 3.6, 2.6, { mat: 'sel2_ocre' }); c.sub(s * 15.4, 0.4, 10, 0, -90).cil(0, 0, 0, 1.5, 0.9, { mat: JY });
      c.palo([s * 4.8, 4.8, 4.2], [s * 5, 6, -2.6], 1.3, { mat: 'mu_hueso', r1: 0.3, tono: -0.05 }); }
    c.elip(0, 3.6, 2.2, 7.2, 2.6, 3.6, { mat: 'negro' }); for (let k = -2; k <= 2; k++) c.palo([k * 2, 5.4, 5], [k * 2, 5.8, 2.6], 0.8, { mat: 'mu_hueso', r1: 0.4, tono: -0.08 });
    // el cuero, sus estacas y el zigzag
    H.cil(0, 0, 47, R + 1.6, 2.4, { mat: 'cuero', tono: -0.06 }); H.elip(0, 0, 49.3, R + 0.8, R + 0.8, 1.6, { mat: 'cuero', tono: 0.1 }); H.elip(0, 1, 50.4, R * 0.5, R * 0.45, 0.6, { mat: 'cuero', tono: -0.06 });
    for (let i = 0; i < 18; i++) { const t0 = (i / 18) * TAU, t1 = ((i + 0.5) / 18) * TAU; H.palo([Math.cos(t0) * (R + 1.6), Math.sin(t0) * (R + 1.6), 47.4], [Math.cos(t1) * (R + 1.3), Math.sin(t1) * (R + 1.3), 38], 0.55, { mat: 'cuerda', tono: -0.15 }); H.palo([Math.cos(t1) * (R + 1.3), Math.sin(t1) * (R + 1.3), 38], [Math.cos(t0 + TAU / 18) * (R + 1.6), Math.sin(t0 + TAU / 18) * (R + 1.6), 47.4], 0.55, { mat: 'cuerda', tono: -0.15 }); H.palo([Math.cos(t1) * R, Math.sin(t1) * R, 36.6], [Math.cos(t1) * (R + 3.4), Math.sin(t1) * (R + 3.4), 39.4], 0.9, { mat: 'mu_hueso', r1: 0.5, tono: -0.1 }); }
    for (const [x, y, gi] of [[-7, 5, 20], [8, 6, -35], [2, -6, 80]]) { H.elip(x, y, 51, 2.6, 2.2, 0.4, { mat: 'sangre', giro: gi }); for (let k = -1.5; k <= 1.5; k++) { const t = ((gi + k * 22) * Math.PI) / 180; H.palo([x, y, 51], [x + Math.cos(t) * 5, y + Math.sin(t) * 5, 51], 0.7, { mat: 'sangre' }); } }
    for (const s of [-1, 1]) { const p: V3 = [-13 * s, 9, 52.6], q: V3 = [13 * s, -7, 55]; H.palo(p, q, 1.3, { mat: 'mu_hueso', tono: -0.06 }); H.esf(p[0], p[1], p[2], 2.6, { mat: 'mu_hueso', tono: -0.1 }); H.esf(q[0], q[1], q[2], 3.8, { mat: 'cuero' }); } }
  // ---- dos tambores chicos y los braseros
  for (const s of [-1, 1]) { const t = F.sub(s * 29, CY + 9, z - 0.2); t.cil(0, 0, 0, 7, 19, { mat: 'hit_huehuetl', r1: 8.6 }); t.cil(0, 0, 6, 8.2, 2.4, { mat: s > 0 ? RY : AY }); t.cil(0, 0, 19, 9.2, 1.6, { mat: 'cuero' }); t.elip(0, 0, 20.6, 8.6, 8.6, 0.8, { mat: 'cuero', tono: 0.1 }); for (let i = 0; i < 12; i++) { const u = (i / 12) * TAU; t.palo([Math.cos(u) * 9, Math.sin(u) * 9, 19.4], [Math.cos(u + 0.26) * 8, Math.sin(u + 0.26) * 8, 11], 0.5, { mat: 'cuerda' }); }
    const b = F.sub(s * 50, CY + 58, 0); for (let k = 0; k < 3; k++) { const u = (k / 3) * TAU + 0.5; b.palo([Math.cos(u) * 7, Math.sin(u) * 7, 0], [Math.cos(u) * 2.4, Math.sin(u) * 2.4, 26], 1.2, { mat: 'mu_hierro' }); } b.cil(0, 0, 25, 4, 6, { mat: 'mon_yh_roja', r1: 9 }); b.cil(0, 0, 30.6, 9.4, 1.6, { mat: LY }); b.elip(0, 0, 31.6, 7.6, 7.6, 1.4, { mat: 'brasa' }); for (let k = 0; k < 3; k++) llama(b, az(a, 3), az(a, 2), 31, 4.6, 19 + a.r() * 7, 0, 8, k + 3); }
  // ---- los muros de cráneos, uno a cada lado, en sus postes pintados
  for (const s of [-1, 1]) { const x0 = s * 49, x1 = s * 80, y = CY - 24 + (s > 0 ? 4 : 0); for (const x of [x0, x1]) { F.cil(x, y, 0, 3, 88 + az(a, 3), { mat: CO, r1: 2.4 }); for (let k = 0; k < 4; k++) F.cil(x, y, 12 + k * 19, 3.4, 4.4, { mat: k % 2 ? 'sel2_ocre' : RY }); punta(F.sub(x, y, 0), 0, 0, 86, 12, 3.6, 'mu_hueso'); }
    for (let f = 0; f < 4; f++) { const zz = 25 + f * 17; F.palo([x0, y, zz], [x1, y, zz + az(a, 1.4)], 1.5, { mat: CO, tono: -0.05 }); for (let k = 0; k < 4; k++) { if (a.r() < 0.1) continue; calaveraSimple(F.sub(x0 + s * (5.4 + k * 6.8), y + 1.4, zz, 90 + az(a, 24), az(a, 12)).esc(1.35), 3.1, 'mu_hueso', -0.04 + az(a, 0.1)); } } }
  // ---- helechos en la falda y el cuervo
  for (let i = 0; i < 16; i++) { const t = a.r() * TAU, p = enMundo(F, [Math.cos(t) * (62 + a.r() * 12), CY + 10 + Math.sin(t) * (46 + a.r() * 10), 0]); mata(a, ps, p[0], p[1], 5 + Math.floor(a.r() * 4), 9 + a.r() * 9, a.r() < 0.5 ? 'sel2_hoja' : 'templo_selva_follaje'); }
  cuervo(F.sub(-80, CY - 24, 98, 60).esc(1.35), 'posado');
  const l = enMundo(F, [0, 40, 40]); return aHito(ps, { c: l, r: 74, color: '#ff9c48' });
}

// ================================================================== acto 5
const HF = 'mon_fr_hierro', OF = 'mon_fr_oxido', BF = 'mon_fr_basalto', LF = 'mon_fr_lava', EF = 'mon_fr_escoria', CF = 'mon_fr_costra';
/** Viga de celosía: dos cordones, los travesaños en zigzag y las cartelas remachadas en los nudos. */
function celosia(g: G, p: V3, q: V3, an: number, n: number, mat: string, tono = 0) {
  const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), u: V3 = [d[0] / l, d[1] / l, d[2] / l], v: V3 = Math.abs(u[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1], P = (t: number, s: number): V3 => [p[0] + d[0] * t + v[0] * s * an, p[1] + d[1] * t + v[1] * s * an, p[2] + d[2] * t + v[2] * s * an];
  for (const s of [-0.5, 0.5]) g.palo(P(0, s), P(1, s), 1.7, { mat, tono: tono + s * 0.06 });
  for (let i = 0; i < n; i++) { const s = i % 2 ? 0.5 : -0.5; g.palo(P(i / n, s), P((i + 1) / n, -s), 1, { mat, tono: tono - 0.06 }); g.esf(...P(i / n, s), 2.1, { mat: OF, tono: 0.04 }); }
}
/** El crisol volcado: el pórtico de celosía con su rueda y su cadena, la olla con aros y remaches colgada de sus muñones, el chorro, la canaleta con sus moldes y la escoria que todavía arde. */
export function crisolVolcado(a: Arma): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), F = frente(g, -8, -8);
  // ---- las zapatas de basalto y el pórtico
  for (const s of [-1, 1]) { for (const y of [-52, -12]) { bloque(F, s * 56, y, 0, 19, 17, 11, { mat: BF, j: 0.8, b: 1.2 }); F.caja(s * 56, y, 11, 12, 11, 2, { mat: HF }); for (const [q, r] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) F.esf(s * 56 + q * 4.6, y + r * 4, 13.2, 1.1, { mat: OF }); }
    celosia(F, [s * 56, -52, 13], [s * 51, -33, 142], 8, 9, HF); celosia(F, [s * 56, -12, 13], [s * 51, -31, 142], 8, 9, HF, 0.03); F.palo([s * 54.6, -45, 58], [s * 54.6, -18, 58], 1.6, { mat: HF }); F.palo([s * 53, -39, 98], [s * 53, -25, 98], 1.4, { mat: HF }); }
  for (const y of [-36, -28]) celosia(F, [-60, y, 146], [60, y, 146], 10, 14, HF, y > -30 ? 0.05 : -0.05); for (const s of [-1, 1]) F.caja(s * 51, -32, 139, 9, 16, 5, { mat: HF, tono: 0.05 });
  // la rueda de izar, con sus dientes, y la cadena que baja a la pata
  { const c = F.sub(37, -24, 146); aro(c, 0, 0, 17, 2.4, HF, 0, TAU, 26, 0, 0.05); for (let i = 0; i < 20; i++) { const t = (i / 20) * TAU; c.caja(Math.cos(t) * 19.6, 0, Math.sin(t) * 19.6 - 1.4, 2.8, 4, 2.8, { mat: HF, tono: 0.02 }); } for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; c.palo([0, 0, 0], [Math.cos(t) * 16, 0, Math.sin(t) * 16], 1.4, { mat: OF }); } c.sub(0, -3, 0, 0, -90).cil(0, 0, 0, 4, 9, { mat: HF, tono: 0.08 }); cadena(c, [17, 2, -2], [20, 14, -126], 3, 'mu_oxido', 2.2); }
  // ---- la olla: el perfil en tramos, los aros con remaches, los muñones en su horquilla, el pico y lo que se le secó en el labio
  { const e: V3 = [0, 0.92, 0.392], dn: V3 = [0, 0.392, -0.92], c0: V3 = [0, -54, 56], Pt = (t: number): V3 => [c0[0], c0[1] + e[1] * t, c0[2] + e[2] * t], per: [number, number][] = [[14, -4], [22, 3], [27, 12], [29.5, 24], [30, 38], [32, 50], [35, 58]];
    for (let i = 0; i < per.length - 1; i++) { const [r0, t0] = per[i], [r1, t1] = per[i + 1], p = Pt(t0); F.cil(p[0], p[1], p[2], r0, t1 - t0 + 0.2, { mat: HF, r1, eje: e, tono: -0.02 + (i % 2) * 0.03 }); }
    for (const [t, r] of [[12, 28.4], [30, 31], [47, 32.6]]) { const p = Pt(t); F.cil(p[0], p[1], p[2], r, 4, { mat: OF, eje: e, tono: 0.03 }); for (let k = 0; k < 22; k++) { const u = (k / 22) * TAU, q = Pt(t + 2), rx = Math.cos(u) * (r + 0.6), ry = Math.sin(u) * (r + 0.6); F.esf(q[0] + rx, q[1] + ry * dn[1], q[2] + ry * dn[2], 1.5, { mat: HF, tono: 0.1 }); } }
    { const p = Pt(57); F.cil(p[0], p[1], p[2], 36.4, 4, { mat: HF, eje: e, tono: 0.08 }); const q = Pt(14); F.cil(q[0], q[1], q[2], 23, 48, { mat: HF, r1: 32, eje: e, resta: true });
      // (lo de adentro va después de cavar: la colada con su costra y las lenguas que suben)
      F.elip(0, -17, 51.6, 27, 19, 1.8, { mat: LF, tono: 0.02 }); F.elip(0, 0, 51.4, 21, 14, 1.8, { mat: LF, tono: 0.1 }); F.elip(0, 9, 51, 11, 9, 1.8, { mat: LF, tono: 0.16 }); for (let k = 0; k < 12; k++) { const t = a.r() * TAU, d = 0.35 + a.r() * 0.55; F.elip(Math.cos(t) * 23 * d, -13 + Math.sin(t) * 17 * d, 53.1, 2.4 + a.r() * 4.6, 1.2 + a.r() * 1.6, 0.7, { mat: CF, giro: az(a, 50) }); } for (const x of [-13, 2, 15]) llama(F, x, -22, 52, 3.2, 15 + a.r() * 6, 0, 8, x + 20); }
    for (const s of [-1, 1]) { const p = Pt(26); F.palo([s * 28, p[1], p[2]], [s * 42, p[1], p[2]], 4.4, { mat: HF, tono: 0.06 }); F.palo([s * 41, p[1], p[2] - 3], [s * 41, -32, 136], 2.6, { mat: OF }); F.esf(s * 41, p[1], p[2], 6, { mat: HF, tono: 0.1 }); }
    F.palo([-43, -32, 137], [43, -32, 137], 3, { mat: HF, tono: 0.04 }); cadena(F, [0, -32, 146], [0, -32, 137], 0, 'mu_oxido', 2.4);
    for (let k = 0; k < 11; k++) { const u = 0.35 + (k / 10) * 2.44, w = Pt(60.4), r = 36; if (Math.abs(u - Math.PI / 2) < 0.24) continue; const x = Math.cos(u) * r, y = w[1] + Math.sin(u) * r * dn[1], zz = w[2] + Math.sin(u) * r * dn[2]; F.palo([x, y + 1, zz], [x + az(a, 1), y + 1.6, zz - 5 - a.r() * 11], 2.6, { mat: k % 4 === 1 ? LF : CF, r1: 0.8 }); }
    { const w = Pt(60.4), y = w[1] + 36 * dn[1], zz = w[2] + 36 * dn[2]; F.poli([[-9, y - 6, zz - 3], [9, y - 6, zz - 3], [-5, y + 9, zz - 1], [5, y + 9, zz - 1], [-10, y - 6, zz + 6], [10, y - 6, zz + 6], [-6.6, y + 10, zz + 4], [6.6, y + 10, zz + 4]], { mat: HF, tono: 0.08 }); F.poli([[-6, y - 10, zz + 3], [6, y - 10, zz + 3], [-4, y + 10.6, zz + 1.6], [4, y + 10.6, zz + 1.6], [-6, y - 10, zz + 7], [6, y - 10, zz + 7], [-4.4, y + 10.6, zz + 5], [4.4, y + 10.6, zz + 5]], { mat: LF, tono: 0.08 }); }
    // el chorro, que se angosta al caer, con su alma blanca
    const b: V3 = [0, Pt(60.4)[1] + 36 * dn[1] + 10, Pt(60.4)[2] + 36 * dn[2] + 3]; let q: V3 = b; for (let k = 1; k <= 7; k++) { const t = k / 7, n: V3 = [0, b[1] + Math.sqrt(t) * 6, b[2] * (1 - t * t) + 5 * t]; F.palo(q, n, 5 - t * 1.4, { mat: LF, r1: 4.8 - t * 1.4, tono: 0.04 }); F.palo([q[0], q[1] + 3, q[2]], [n[0], n[1] + 3, n[2]], 2, { mat: LF, tono: 0.36 }); q = n; } }
  // ---- la canaleta de piedra y los tres moldes: a los lados los lingotes, en el medio el del sello
  { const c = F.sub(0, 34, 0); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bloque(c, s * 9.6, -10 + i * 9, 0, 6.4, 8.8, 9 - i * 0.7, { mat: BF, j: 0.8, b: 1 }); c.caja(0, 3, 2, 13, 40, 3.4, { mat: LF }); for (let i = 0; i < 7; i++) c.elip(az(a, 4), -12 + i * 5.4, 5.4, 3 + a.r() * 2, 1.8, 0.7, { mat: CF, giro: az(a, 40) });
    const m = F.sub(0, 70, 0); bloque(m, 0, 0, 0, 47, 36, 7, { mat: BF, j: 1, b: 1.4 }); m.cil(0, 0, 6.6, 15.4, 1.8, { mat: CF }); m.cil(0, 0, 7.4, 13.6, 1.5, { mat: LF, tono: 0.06 }); m.cil(0, 0, 8, 9, 1.4, { mat: CF }); m.cil(0, 0, 8.2, 7.4, 1.5, { mat: LF, tono: 0.02 }); for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU + Math.PI / 2; m.palo([Math.cos(t) * 1, Math.sin(t) * 1, 9.6], [Math.cos(t) * 13, Math.sin(t) * 13, 9.2], 1, { mat: CF }); }
    for (const s of [-1, 1]) { const l = F.sub(s * 41, 46, 0, s * -8); bloque(l, 0, 0, 0, 27, 28, 6, { mat: BF, j: 1, b: 1.2 }); for (let i = 0; i < 4; i++) { l.caja(0, -9.6 + i * 6.4, 5.4, 20, 3.8, 1.6, { mat: i < 2 - s ? LF : CF, tono: i < 2 - s ? 0 : 0.1 }); } c.palo([s * 7, 6, 5], [s * 30, 14, 4.6], 2.6, { mat: LF }); c.palo([s * 7, 9.4, 5], [s * 30, 17.4, 4.4], 1.8, { mat: BF, tono: 0.05 }); c.palo([s * 7, 2.6, 5.6], [s * 30, 10.6, 5], 1.8, { mat: BF, tono: 0.05 }); } }
  // ---- la escoria: el montón rajado al rojo, el charco que se enfrió y las herramientas
  for (const [x, y, R, H] of [[-74, -26, 25, 20], [78, -44, 21, 15], [-50, 14, 13, 6]] as number[][]) { const cs: Comp[] = []; for (let i = 0; i < 8; i++) { const t = a.r() * TAU, d = a.r() * R * 0.6; cs.push(F.bu([x + Math.cos(t) * d, y + Math.sin(t) * d, H * 0.25 * (1 - d / R)], [R * (0.3 + a.r() * 0.25), R * (0.26 + a.r() * 0.2), H * (0.4 + a.r() * 0.4)])); } F.masa(cs, { mat: EF, suave: 3 });
    for (let i = 0; i < 7; i++) { const t = a.r() * TAU; let q: V3 = [x + Math.cos(t) * R * 0.2, y + Math.sin(t) * R * 0.2, H * 0.92]; for (let k = 1; k < 4; k++) { const n: V3 = [x + Math.cos(t + az(a, 0.3)) * R * (0.2 + k * 0.24), y + Math.sin(t + az(a, 0.3)) * R * (0.2 + k * 0.24), H * (0.92 - k * 0.27)]; F.palo(q, n, 1.1, { mat: LF, tono: -0.05 * k }); q = n; } } derrumbe(F, 7, x, y + R * 0.6, R, 7, 6, EF); }
  for (const [x, y, x1, y1, z1, c] of [[-28, 20, -46, -8, 34, 0], [-34, 26, -50, -10, 30, 1], [32, 22, 50, -10, 32, 1]] as number[][]) { F.palo([x, y, 1.4], [x1, y1, z1], 1.2, { mat: HF, tono: 0.06 }); if (c) F.cil(x, y, 0.4, 4, 4.6, { mat: OF, r1: 6 }); else F.palo([x, y, 1.4], [x + 5, y + 5, 3.4], 1.2, { mat: HF }); }
  for (const [x, y, k] of [[-72, 36, 'fundidor'], [72, 40, 'fundidor']] as [number, number, string][]) { const p = enMundo(F, [x, y, 0]); sinCuerpo([p[0] / K, p[1] / K, 0], k); }
  const l = enMundo(F, [0, 22, 34]); return aHito(ps, { c: l, r: 84, color: '#ff5a1c' });
}

// ================================================================== acto 6
const SI = 'mon_ys_piedra', SS = 'mon_ys_sal', PE = 'mon_ys_percebe', AL = 'mon_ys_alga', CR = 'mon_ys_coral', AN = 'mon_ys_animas', BM = 'hit_bronce_mar', VM = 'hit_verdin_mar';
M.hit_bronce_mar = { rampa: ['#0a0b08', '#15170f', '#232417', '#353221', '#48422b', '#5d5437', '#746845', '#8d7f58', '#a8986e'], ruido: 0.22, escala: 0.3, brillo: 0.35, patron: (p, n) => (n[2] > 0.3 ? 0.08 : -0.06) + (ruido(p[0] * 0.09, p[1] * 0.09, p[2] * 0.03) - 0.5) * 0.34 + (ruido(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5) > 0.72 ? -0.14 : 0) };
M.hit_verdin_mar = { rampa: ['#080c0a', '#101a15', '#1a2a22', '#263c30', '#34503f', '#456650', '#5a7c62', '#739378'], ruido: 0.3, escala: 0.3, brillo: 0.2, patron: (p, n) => (n[2] > 0.3 ? 0.06 : -0.08) + (ruido(p[0] * 0.08, p[1] * 0.08, p[2] * 0.02) - 0.5) * 0.46 + (ruido(p[0] * 0.4, p[1] * 0.4, p[2] * 0.4) > 0.7 ? -0.16 : 0) };
/** Coral ramificado: sale de `p` y se abre. */
function coral(g: G, p: V3, H: number, n: number, mat: string) { const a = g.a; for (let i = 0; i < n; i++) { const t = (i / n) * TAU + az(a, 0.4), L = H * (0.6 + a.r() * 0.5); let q = p, d: V3 = [Math.cos(t) * 0.5, Math.sin(t) * 0.5, 1]; for (let k = 0; k < 4; k++) { d = [d[0] + az(a, 0.35), d[1] + az(a, 0.35), 0.9]; const o: V3 = [q[0] + d[0] * L * 0.27, q[1] + d[1] * L * 0.27, q[2] + d[2] * L * 0.27]; g.palo(q, o, 1.9 - k * 0.35, { mat, r1: 1.6 - k * 0.35, tono: k * 0.05 }); if (k > 0) g.palo(o, [o[0] + az(a, 4), o[1] + az(a, 4), o[2] + 3 + a.r() * 3], 1, { mat, r1: 0.4, tono: 0.12 }); q = o; } } }
/** Percebes en racimo alrededor de un punto. */
export function percebes(g: G, p: V3, R: number, n: number) { const a = g.a; for (let i = 0; i < n; i++) { const x = p[0] + az(a, R), y = p[1] + az(a, R), r = 1.2 + a.r() * 1.8; g.palo([x, y, p[2] - 0.5], [x + az(a, 1), y + az(a, 1), p[2] + r * 1.3], r, { mat: PE, r1: r * 0.6 }); g.elip(x, y, p[2] + r * 1.35, r * 0.45, r * 0.45, 0.4, { mat: 'negro' }); } }
/**
 * Campana de iglesia con su perfil de verdad: la corona con sus asas, el hombro, las dos franjas de letras, el vaso que se abre y el labio grueso. `c` es la corona y `e` hacia dónde mira la boca.
 * Con `alma` la boca alumbra por dentro (las ánimas).
 */
export function campanaVieja(g: G, c: V3, e0: V3, R: number, mat: string, o: { alma?: boolean; badajo?: boolean; raja?: number } = {}) {
  const a = g.a, l0 = Math.hypot(...e0), e: V3 = [e0[0] / l0, e0[1] / l0, e0[2] / l0], L = R * 1.72, P = (t: number): V3 => [c[0] + e[0] * t * L, c[1] + e[1] * t * L, c[2] + e[2] * t * L];
  const perfil: [number, number][] = [[0.34, 0], [0.5, 0.03], [0.58, 0.09], [0.62, 0.18], [0.64, 0.32], [0.67, 0.46], [0.72, 0.6], [0.8, 0.74], [0.91, 0.86], [1.0, 0.95], [1.02, 1.0]];
  for (let i = 0; i < perfil.length - 1; i++) { const [r0, t0] = perfil[i], [r1, t1] = perfil[i + 1], p = P(t0); g.cil(p[0], p[1], p[2], r0 * R, (t1 - t0) * L + 0.1, { mat, r1: r1 * R, eje: e, tono: (i - 4) * 0.008 }); }
  for (const [t, r, h, m] of [[0.15, 0.645, 0.02, 1], [0.24, 0.655, 0.02, 1], [0.7, 0.8, 0.02, 0], [0.74, 0.83, 0.016, 0], [0.92, 1.03, 0.07, 1]] as number[][]) { const p = P(t); g.cil(p[0], p[1], p[2], R * r, L * h, { mat, eje: e, tono: m ? 0.1 : 0.05 }); }
  const u: V3 = Math.abs(e[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], v1: V3 = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]], l1 = Math.hypot(...v1), v: V3 = [v1[0] / l1, v1[1] / l1, v1[2] / l1], w: V3 = [e[1] * v[2] - e[2] * v[1], e[2] * v[0] - e[0] * v[2], e[0] * v[1] - e[1] * v[0]], Q = (t: number, r: number, f: number): V3 => { const p = P(t); return [p[0] + (v[0] * Math.cos(f) + w[0] * Math.sin(f)) * r, p[1] + (v[1] * Math.cos(f) + w[1] * Math.sin(f)) * r, p[2] + (v[2] * Math.cos(f) + w[2] * Math.sin(f)) * r]; };
  for (let i = 0; i < 26; i++) { const f = (i / 26) * TAU; if (a.r() < 0.16) continue; g.palo(Q(0.19, R * 0.65, f), Q(0.225, R * 0.655, f + az(a, 0.05)), R * 0.03 + 0.3, { mat, tono: 0.16 }); }
  if (o.badajo) { const p = P(0.3); g.cil(p[0], p[1], p[2], R * 0.47, L * 0.74, { mat, r1: R * 0.94, eje: e, resta: true }); }
  if (o.alma) {
    const rr = (t: number) => R * (0.47 + ((t - 0.3) / 0.74) * 0.47), f = P(0.3); g.cil(f[0], f[1], f[2], R * 0.46, L * 0.03, { mat: AN, eje: e, tono: 0.04 });
    for (let k = 0; k < 9; k++) { const t = 0.34 + k * 0.062, gr = L * 0.036; for (let i = 0; i < 26; i++) g.palo(Q(t, rr(t) - gr * 0.55, (i / 26) * TAU), Q(t, rr(t) - gr * 0.55, ((i + 1) / 26) * TAU), gr, { mat: AN, tono: -0.06 - k * 0.085 }); }
    for (let k = 0; k < 5; k++) { const f0 = a.r() * TAU, w0 = R * (0.1 + a.r() * 0.25), sube = R * (0.5 + a.r() * 0.7); let q = Q(0.4, w0, f0); for (let i = 1; i <= 9; i++) { const u = i / 9, b0 = Q(0.4 + u * 0.72, w0 * (1 + u * 0.6), f0), n: V3 = [b0[0] + Math.sin(i * 0.9 + k * 2) * R * 0.07, b0[1], b0[2] + u * u * sube]; g.palo(q, n, R * 0.05 * (1 - u * 0.75) + 0.25, { mat: AN, tono: 0.22 - u * 0.2 }); q = n; } }
  }
  if (o.badajo) { const p = P(0.5), q: V3 = [P(0.96)[0] + az(a, 2), P(0.96)[1], P(0.96)[2] - R * 0.56]; g.palo(p, q, R * 0.05 + 0.6, { mat: 'mon_ys_hierro' }); g.esf(q[0], q[1], q[2], R * 0.15 + 0.6, { mat: 'mon_ys_hierro', tono: 0.05 }); }
  // las asas de la corona: cuatro lazos y el del medio
  for (let i = 0; i < 4; i++) { const f = (i / 4) * TAU + 0.4; let q = Q(0.01, R * 0.3, f); for (let k = 1; k <= 5; k++) { const t = (k / 5) * Math.PI, n = Q(0.01 - Math.sin(t) * 0.17, R * (0.3 - (k / 5) * 0.27), f); g.palo(q, n, R * 0.07, { mat, tono: -0.03 }); q = n; } }
  if (o.raja !== undefined) { let q = Q(1.0, R * 1.02, o.raja); for (let k = 1; k <= 5; k++) { const n = Q(1 - k * 0.1, R * (1.03 - k * 0.055), o.raja + az(a, 0.12)); g.palo(q, n, 1.5 - k * 0.2, { mat: 'negro' }); q = n; } }
}
/** Lo que levantó una campana al caer: las losas del piso paradas a su alrededor, con el barro. */
function crater(g: G, x: number, y: number, R: number) { const a = g.a; g.elip(x, y, -0.4, R * 1.3, R * 1.2, 3.4, { mat: 'ahg_lodo', tono: -0.05 }); const n = Math.round(R * 0.5) + 4; for (let i = 0; i < n; i++) { const t = (i / n) * TAU + az(a, 0.2), d = R * (1.22 + a.r() * 0.2), s = g.sub(x + Math.cos(t) * d, y + Math.sin(t) * d, -1.4, (t * 180) / Math.PI - 90, -(16 + a.r() * 26)); bloque(s, 0, 0, 0, 9 + a.r() * 6, 8 + a.r() * 5, 3, { mat: 'ahg_piedra_lisa', j: 1, b: 0.7, tono: az(a, 0.1) - 0.02 }); } }
/** El coro de las campanas: las nueve que cayeron alrededor del yugo vacío, cada una como cayó, con el piso que levantaron; en las que quedaron de boca al aire todavía alumbran las ánimas. */
export function coroAnimas(a: Arma): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), F = frente(g, -8, -8);
  // ---- el yugo: pilar de sillares con zócalo, capitel y el travesaño de donde colgaban
  { const Y = F.sub(0, -18, 0); tronco(Y, 0, 0, 0, 9, 34, 30, 30, 26, { mat: SI, tono: -0.05 }); tronco(Y, 0, 0, 9, 118, 22, 19, 17, 15, { mat: SI }); Y.caja(0, 0, 40, 24, 21, 3.4, { mat: SI, tono: 0.1 }); Y.caja(0, 0, 112, 23, 20, 4, { mat: SI, tono: 0.08 }); tronco(Y, 0, 0, 116, 126, 20, 17, 30, 25, { mat: 'ahg_piedra_lisa' }); Y.caja(0, 0, 126, 32, 27, 4, { mat: 'ahg_piedra_lisa', tono: 0.05 });
    Y.palo([-58, 0, 134], [59, 0, 137], 5, { mat: 'ahg_madera', tono: 0.02 }); for (const s of [-1, 1]) { Y.palo([s * 11, 0, 104], [s * 36, 0, 131], 2.8, { mat: 'ahg_madera', tono: -0.06 }); for (const x of [20, 46]) { Y.sub(s * x, 0, 135, 0, 90, 'y').cil(0, 0, -2.4, 5.9, 4.8, { mat: 'mon_ys_hierro' }); cadena(Y, [s * x, 0, 130], [s * x + az(a, 3), 2, 130 - 14 - a.r() * 34], 0, 'mu_oxido', 2.3); } }
    // la costra de la marea: sal arriba, percebes y algas abajo
    for (let i = 0; i < 16; i++) { const x = az(a, 10), z = 12 + a.r() * 34; Y.elip(x, 10 - z * 0.03, z, 1.6 + a.r() * 1.8, 1.6, 1.6 + a.r(), { mat: PE }); } for (let i = 0; i < 9; i++) { let q: V3 = [az(a, 11), 11, 38 + a.r() * 8]; for (let k = 0; k < 4; k++) { const n: V3 = [q[0] + az(a, 1.6), q[1] + 0.4, q[2] - 5 - a.r() * 3]; Y.palo(q, n, 1.3 - k * 0.2, { mat: AL }); q = n; } }
    letras(Y.sub(0, 9, 0), -7, 7, 0.6, 74, 5, 'negro', 3.2, 2); cuervo(Y.sub(-30, 0, 139, 40).esc(1.5), 'grazna'); cuervo(Y.sub(41, 0, 141, 200).esc(1.4), 'posado'); }
  // ---- el enlosado de la plaza, roto y hundido, con agua que alumbra en las juntas
  for (let i = 0; i < 34; i++) { const t = a.r() * TAU, d = Math.sqrt(a.r()) * 84; bloque(F, Math.cos(t) * d, Math.sin(t) * d * 0.86, -2, 13 + a.r() * 5, 11 + a.r() * 4, 2.8, { mat: 'ahg_piedra_lisa', giro: 45 + az(a, 8), incl: az(a, 5), j: 0.8, b: 0.6, tono: az(a, 0.1) - 0.05 }); }
  for (const [x, y, r] of [[-20, 40, 12], [44, 6, 9], [-52, -20, 11], [16, 62, 8]] as number[][]) F.elip(x, y, 0.2, r * 1.5, r * 0.8, 0.6, { mat: 'mon_ys_agua', giro: az(a, 30), tono: 0.15 });
  // ---- las nueve campanas, cada una como cayó: [x, y, R, alto de la corona, hacia dónde mira la boca, metal, ánima, raja]
  const L: [number, number, number, number, V3, string, boolean, number | undefined][] = [
    [-46, 14, 28, 21, [0.3, 0.94, 0.12], BM, true, 0.5], [47, 30, 24, 33, [-0.34, 0.1, -1], VM, false, undefined], [4, 56, 16, 21, [0.24, -0.14, -1], BM, false, 0.6],
    [-84, -12, 19, 27, [0.3, 0.2, -1], VM, false, undefined], [80, -14, 22, 18, [-0.46, 0.88, 0.08], BM, true, undefined], [-50, -50, 18, 27, [-0.3, 0.24, -1], VM, false, undefined],
    [50, -50, 19, 29, [0.16, 0.3, -1], BM, false, undefined], [-18, -66, 16, 24, [0.1, 0.1, -1], BM, false, undefined], [23, -68, 15, 21, [-0.24, 0.1, -1], VM, false, undefined]];
  for (const [x, y, R, z, e, m, al, raja] of L) { crater(F, x + e[0] * R * 0.7, y + e[1] * R * 0.7, R * (e[2] < -0.8 ? 0.95 : 1.1)); campanaVieja(F, [x, y, z], e, R, m, { alma: al, badajo: al, raja }); percebes(F, [x + e[0] * R, y + e[1] * R + R * 0.8, 1], R * 0.4, 5); }
  // ---- las velas de los que todavía vienen, en corros, y lo que trajo la marea
  for (const [x, y, n] of [[-18, 24, 7], [22, 28, 6], [58, 58, 4], [-66, 44, 5], [30, 8, 4]] as number[][]) for (let i = 0; i < n; i++) vela(F, x + az(a, 7), y + az(a, 5), 0, 4 + a.r() * 9, 1.5 + a.r() * 0.6, 0, 8, i, a.r() < 0.8); for (let i = 0; i < 10; i++) F.elip(az(a, 80), az(a, 66), 0.4, 6, 2, 0.9, { mat: a.r() < 0.6 ? AL : SS, giro: a.r() * 180 });
  { const p = enMundo(F, [-8, 80, 0]); sinCuerpo([p[0] / K, p[1] / K, 0], 'el_que_oye'); }
  const l = enMundo(F, [-6, 34, 16]); return aHito(ps, { c: l, r: 70, color: '#8fe0b0' });
}

M.hit_hueso_mar = { rampa: ['#13171a', '#252b2d', '#3b4242', '#555d59', '#71776d', '#8d9284', '#a9ab9b', '#c3c3af', '#d9d7c4'], ruido: 0.2, escala: 0.4, patron: (p) => (ruido(p[0] * 0.25, p[1] * 0.25, p[2] * 0.05) - 0.5) * 0.3 + (p[2] < 26 ? -0.12 : 0) + (ruido(p[0] * 0.6, p[1] * 0.6, p[2] * 0.6) > 0.8 ? -0.07 : 0) + 0.05 };
M.hit_sal_viva = { rampa: ['#141b1f', '#273136', '#3e4b50', '#5a696c', '#788886', '#97a5a0', '#b5c0b8', '#d0d9cf', '#e9eee4'], ruido: 0.12, escala: 0.35, brillo: 0.25, patron: (p, n) => (n[2] > 0.55 ? 0.05 : 0) + (ruido(p[0] * 0.07, p[1] * 0.07, p[2] * 0.05) - 0.5) * 0.18 };
const SV = 'hit_sal_viva', HM = 'hit_hueso_mar';
/** Cristal de sal: prisma de seis caras con su punta corrida. */
function cristalSal(g: G, p: V3, d0: V3, r: number, L: number, tono = 0) {
  const a = g.a, l = Math.hypot(...d0), d: V3 = [d0[0] / l, d0[1] / l, d0[2] / l], up: V3 = Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], u0: V3 = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]], lu = Math.hypot(...u0), u: V3 = [u0[0] / lu, u0[1] / lu, u0[2] / lu], v: V3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], f0 = a.r() * TAU, pts: V3[] = [];
  const en = (t: number, rr: number, f: number): V3 => [0, 1, 2].map((i) => p[i] + d[i] * t + (u[i] * Math.cos(f) + v[i] * Math.sin(f)) * rr) as V3;
  for (let i = 0; i < 6; i++) { const f = f0 + (i / 6) * TAU; pts.push(en(-1, r * 0.8, f), en(L * (0.68 + a.r() * 0.1), r, f)); } pts.push(en(L, r * 0.16, f0 + a.r() * 3)); g.poli(pts, { mat: SV, tono });
}
/** La Abadesa tallada en sal: el velo que baja de la coronilla al pie, la toca que le enmarca la cara, los ojos cerrados con la sal que les corrió, las manos juntas y el hábito que se le vuelve arrecife. */
function tallaDeSal(g: G) {
  const a = g.a, S = { mat: SV };
  // el hábito: el cuerpo y los pliegues que caen del ceñidor al ruedo
  const cs: Comp[] = [g.hu([0, -1, 2], [0, 0, 74], 20, 11.5), g.hu([0, 0, 74], [0, 0, 104], 11.5, 14), g.bu([0, -1, 110], [19, 11, 8])]; g.masa(cs, { ...S, suave: 5 });
  for (let q = 0; q < 3; q++) { const fs: Comp[] = []; for (let i = q; i < 15; i += 3) { const t = -0.22 + (i / 14) * (Math.PI + 0.44), k = 0.9 + a.r() * 0.22, r = 2.4 + a.r() * 1.3, x0 = Math.cos(t) * 11.4, y0 = Math.sin(t) * 10, x1 = Math.cos(t + az(a, 0.05)) * 19 * k, y1 = Math.sin(t) * 16.5 * k, x2 = Math.cos(t + az(a, 0.07)) * 27 * k, y2 = Math.sin(t) * 23 * k; fs.push(g.hu([x0, y0, 80], [x1, y1, 38], r * 0.62, r), g.hu([x1, y1, 38], [x2, y2, 2], r, r * 1.35)); } g.masa(fs, { ...S, suave: 2.2, tono: q === 1 ? 0.03 : 0 }); }
  // el ceñidor con su cordón de tres nudos
  aro(g.sub(0, 0, 80, 0, 90), 0, 0, 12.6, 1.5, SV, 0, TAU, 22, 0, -0.1); { let c: V3 = [5, 12, 80]; for (let k = 0; k < 9; k++) { const n: V3 = [5 + Math.sin(k * 0.8) * 1.2, 12.4 + k * 0.9, 80 - (k + 1) * 5.4]; g.palo(c, n, 1.3, { ...S, tono: -0.06 }); if (k === 3 || k === 5 || k === 7) g.esf(...n, 2.2, { ...S, tono: 0.02 }); c = n; } }
  // las mangas anchas, los antebrazos y las manos juntas
  for (const s of [-1, 1]) { g.masa([g.hu([s * 18, 0, 111], [s * 23, 6, 92], 7, 5.6), g.hu([s * 23, 6, 92], [s * 8, 18, 98], 5.4, 4)], { ...S, suave: 3, tono: 0.05 });
    for (let q = 0; q < 2; q++) { const fs: Comp[] = []; for (let k = q; k < 7; k += 2) { const u = k / 6, x0 = 23 - u * 15.4, y0 = 8 + u * 10.4, z1 = 60 + u * 23; fs.push(g.hu([s * x0, y0, 94 + u * 2], [s * (x0 + 1.4 - u * 1.2), y0 + 2.4, z1 + 12], 3, 2.8), g.hu([s * (x0 + 1.4 - u * 1.2), y0 + 2.4, z1 + 12], [s * (x0 + 1.8 - u * 0.6), y0 + 3.4, z1], 2.8, 3.1)); } g.masa(fs, { ...S, suave: 2.4, tono: 0.05 - q * 0.06 }); }
    g.masa([g.hu([s * 21, 7, 92], [s * 20.5, 9, 66], 4.4, 5)], { ...S, suave: 2, tono: -0.16 });
    g.masa([g.hu([s * 6.4, 19.4, 99], [s * 1.8, 22.8, 104], 2.5, 2.4), g.hu([s * 1.5, 22.8, 104], [s * 0.8, 25, 116], 2.1, 0.9), g.hu([s * 3, 22, 105], [s * 1.6, 21.4, 111], 1.1, 0.7)], { ...S, suave: 1.1, tono: 0.14 }); }
  // el velo: por detrás, por los hombros y por los dos lados hasta el ruedo, con su orilla
  g.masa([g.bu([0, -9, 112], [23, 9, 14]), g.hu([0, -10, 104], [0, -13, 8], 19, 25)], { ...S, suave: 6, tono: -0.12 });
  for (const s of [-1, 1]) for (let q = 0; q < 4; q++) { const o = q * 3.6, V: V3[] = [[s * (9.4 + q * 0.5), 5.4 - o * 0.9, 133 - q], [s * (15 + q * 2.4), 6 - o, 121 - q * 1.4], [s * (24 + q * 2), 5 - o, 104 - q * 2], [s * (27 + q * 2.2), 5 - o, 72], [s * (28.6 + q * 2.8), 5 - o, 38], [s * (31.5 + q * 3.2), 7 - o, 3]], r = [2.6, 3, 3.2, 3, 3.3, 4]; const vs: Comp[] = []; for (let k = 0; k < 5; k++) vs.push(g.hu(V[k], V[k + 1], r[k], r[k + 1])); g.masa(vs, { ...S, suave: 2.6, tono: 0.05 - q * 0.05 }); }
  // la cabeza: el velo en punta sobre la coronilla, la cara de frente a quien llega
  const h = g.sub(0, 4, 135, 5, 7); h.masa([h.bu([0, -4.2, 1.4], [10, 9.4, 11]), h.hu([0, -5, 11.4], [0, 1.4, 12.4], 1.8, 1.4), h.bu([0, -6, -8], [12, 7, 9])], { ...S, suave: 3, tono: -0.04 });
  // el fondo en sombra entre el velo y la cara, y la cara tallada
  h.elip(0, 1.4, 0.6, 8.6, 4, 10.8, { ...S, tono: -0.42 });
  h.masa([h.bu([0, 2.4, 2.2], [6, 6.6, 7.4]), h.bu([0, 3.8, -4.2], [4.7, 5, 5.4]), h.bu([0, 7.2, -8], [1.9, 1.9, 1.8]), h.bu([-3.4, 5.9, -2], [2.2, 2.8, 2.8]), h.bu([3.4, 5.9, -2], [2.2, 2.8, 2.8]), h.hu([-1.2, 8.8, 2.8], [-4.7, 7.1, 2.9], 0.85, 0.6), h.hu([1.2, 8.8, 2.8], [4.7, 7.1, 2.9], 0.85, 0.6), h.hu([0, 9, 2.4], [0, 11, -1.8], 0.75, 1.1), h.bu([0, 9.6, -2.2], [1.5, 1.1, 0.7])], { ...S, suave: 1.1, tono: 0.24 });
  for (const s of [-1, 1]) { h.elip(s * 2.8, 8, 0.6, 1.6, 1, 1, { ...S, tono: 0.18 }); h.palo([s * 1.4, 9.1, -0.3], [s * 4.3, 8.1, -0.1], 0.4, { ...S, tono: -0.3 }); let c: V3 = [s * 2.9, 8.9, -0.9]; for (let k = 0; k < 5; k++) { const n: V3 = [c[0] + s * 0.06 + az(a, 0.16), c[1] - 0.12 * k, c[2] - 1.6]; h.palo(c, n, 0.42 + k * 0.06, { ...S, tono: 0.46 }); c = n; } }
  h.elip(0, 8.8, -4.3, 1.6, 0.9, 0.55, { ...S, tono: 0.16 }); h.palo([-1.5, 9.1, -4.9], [1.5, 9.1, -4.9], 0.34, { ...S, tono: -0.22 }); h.elip(0, 8.7, -5.6, 1.35, 0.9, 0.65, { ...S, tono: 0.26 });
  // la toca: la banda lisa que le cierra la cara, el cuello y el pechero en vueltas de paño; y la orilla del velo por encima
  { const t: Comp[] = [], N = 20, q = (k: number): V3 => { const f = (k / N) * TAU; return [Math.cos(f) * 7.3, 4 + Math.sin(f) * 0.8 - (Math.sin(f) < 0 ? Math.sin(f) * 1.6 : 0), Math.sin(f) * 9.6 + 0.2]; }; for (let k = 0; k < N; k++) t.push(h.hu(q(k), q(k + 1), 1.5)); h.masa(t, { ...S, suave: 1, tono: 0.3 }); }
  const pa: Comp[] = [g.bu([0, 6, 117], [11, 6, 7])]; for (let k = 0; k < 4; k++) { const c: Comp[] = [], N = 8, R = 7.6 + k * 2.6, q = (u: number): V3 => { const f = 0.12 + (u / N) * (Math.PI - 0.24); return [Math.cos(f) * R, 4.6 + Math.sin(f) * (6.4 + k * 1.1), 123.4 - k * 2.4 - Math.sin(f) * (3.2 + k * 1.5)]; }; for (let u = 0; u < N; u++) c.push(g.hu(q(u), q(u + 1), 2.3)); pa.push(...c); }
  g.masa(pa, { ...S, suave: 2.6, tono: 0.18 });
  { const o: Comp[] = [], N = 16, q = (k: number): V3 => { const f = -0.7 + (k / N) * (Math.PI + 1.4), p = Math.pow(Math.max(0, Math.sin(f)), 6); return [Math.cos(f) * 10, 3.6 + Math.sin(f) * 1.4, Math.sin(f) * 10.8 + 1.4 + p * 1.6]; }; for (let k = 0; k < N; k++) o.push(h.hu(q(k), q(k + 1), 1.25)); h.masa(o, { ...S, suave: 0.8, tono: 0.08 }); }
  // la sal que la sigue comiendo: los racimos del hombro, del codo y del ruedo
  for (const [x, y, z, n, L] of [[23, 5, 113, 5, 15], [-32, 7, 62, 4, 11], [31, 11, 20, 6, 18], [-27, 18, 4, 6, 17], [33, 5, 3, 5, 21]] as number[][]) for (let i = 0; i < n; i++) { const t = (i / n - 0.5) * 2; cristalSal(g, [x + t * 3.4, y + 1, z + az(a, 1.5)], [Math.sign(x) * 0.55 + t * 0.5, 0.5, 0.75 + a.r() * 0.5], 1.5 - Math.abs(t) * 0.4, L * (1 - Math.abs(t) * 0.45) * (0.8 + a.r() * 0.3), -0.02 + a.r() * 0.08); }
}
/** La Abadesa de la Sal: el arrecife que creció bajo sus pies, el pedestal de la catedral, ella, su corona de cristales partida y las costillas de ballena que le hacen de capilla. Los que vinieron a pedirle van encima. */
export function abadesaDeSal(a: Arma): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), F = frente(g, -12, -12), Y0 = -8;
  // ---- el arrecife: peñas en terrazas comidas por el agua, con la costra de sal arriba
  for (const [x, y, rx, ry, h] of [[0, Y0, 50, 38, 15], [-34, Y0 + 14, 26, 18, 10], [36, Y0 + 10, 27, 20, 11], [-58, Y0 - 16, 24, 20, 17], [60, Y0 - 18, 26, 20, 18], [4, Y0 + 30, 34, 14, 6]] as number[][]) { const cs: Comp[] = []; for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU + az(a, 0.3), d = 0.55 + a.r() * 0.25; cs.push(F.bu([x + Math.cos(t) * rx * d, y + Math.sin(t) * ry * d, h * 0.2], [rx * (0.3 + a.r() * 0.16), ry * (0.34 + a.r() * 0.16), h * (0.62 + a.r() * 0.3)], { giro: a.r() * 90 })); } cs.push(F.bu([x, y, h * 0.35], [rx * 0.7, ry * 0.7, h * 0.7])); F.masa(cs, { mat: 'ahg_roca', suave: 3, tono: az(a, 0.05) });
    for (let i = 0; i < 6; i++) F.elip(x + az(a, rx * 0.6), y + az(a, ry * 0.5), h * 0.98, 5 + a.r() * 7, 3 + a.r() * 4, 1.4, { mat: SS, giro: a.r() * 180, tono: -0.05 }); percebes(F, [x + az(a, rx * 0.5), y + ry * 0.7, h * 0.4], 7, 9); }
  // ---- el pedestal de la catedral: zócalo, dado con sus tres nichos de campana y cornisa, con la sal que le chorrea
  const LI = 'ahg_piedra_lisa'; bloque(F, 0, Y0, 7, 78, 58, 7, { mat: LI, b: 1.4, j: 0.8 }); bloque(F, 0, Y0, 14, 70, 50, 4, { mat: LI, b: 1.6, j: 0.5, tono: 0.06, arriba: 0.94 }); F.caja(0, Y0, 18, 60, 42, 18, { mat: SI, tono: -0.04 }); bloque(F, 0, Y0, 35.5, 68, 49, 3.4, { mat: LI, b: 1.2, j: 0.5, tono: 0.1 }); bloque(F, 0, Y0, 38.6, 72, 52, 4, { mat: LI, b: 1, j: 0.9, tono: 0.14 });
  for (const s of [-1, 1]) { F.cil(s * 29, Y0 + 20.6, 18, 2.6, 17.6, { mat: LI, tono: 0.08 }); F.cil(s * 29, Y0 + 20.6, 18, 3.6, 2, { mat: LI, tono: 0.12 }); F.cil(s * 29, Y0 + 20.6, 33, 3, 2.6, { mat: LI, r1: 4, tono: 0.12 }); }
  for (const x of [-17, 0, 17]) { const n = F.sub(x, Y0 + 21, 19.4); n.prisma(ojiva(11, 7, 0.8, 5), -3, 0.35, { mat: 'negro' }); const pt = ojiva(12.4, 7, 0.8, 5); for (let k = 0; k < pt.length - 1; k++) n.palo([pt[k][0], 0.6, pt[k][1]], [pt[k + 1][0], 0.6, pt[k + 1][1]], 0.95, { mat: LI, tono: 0.16 }); n.cil(0, 0.2, 3.6, 3.2, 5, { mat: BM, r1: 1.9 }); n.esf(0, 0.2, 9.2, 1.3, { mat: BM }); n.esf(0, 0.6, 3, 0.9, { mat: BM, tono: -0.1 }); }
  const z = 42; for (let i = 0; i < 26; i++) { const x = az(a, 34), L = 3 + a.r() * a.r() * 15; F.palo([x, Y0 + 26, 41.6], [x + az(a, 0.5), Y0 + 26.4, 41 - L], 1.1 + a.r() * 0.7, { mat: SV, r1: 0.35, tono: 0.04 }); }
  tallaDeSal(F.sub(0, Y0 + 1, z));
  // ---- la corona de cristales detrás de la cabeza, partida a la derecha
  { const c: V3 = [0, Y0 - 15, z + 138]; aro(F.sub(...c), 0, 0, 25, 2.6, SV, 0.5, TAU - 0.35, 28, 0, -0.08); for (let i = 0; i < 38; i++) { const t = 0.55 + (i / 38) * (TAU - 0.95), L = [25, 11, 17, 9][i % 4] * (0.85 + a.r() * 0.35), d: V3 = [Math.cos(t), az(a, 0.22), Math.sin(t)]; cristalSal(F, [c[0] + d[0] * 24, c[1] + az(a, 2), c[2] + d[2] * 24], d, i % 4 === 0 ? 3.1 : 2 + a.r() * 0.8, L, az(a, 0.08) + (i % 2) * 0.05); } for (let i = 0; i < 5; i++) cristalSal(F, [30 + a.r() * 18, Y0 + 8 + a.r() * 12, z + 60 - i * 26 < 12 ? 10 : 12], [az(a, 1), 0.6, 0.3], 2, 8, 0.05); }
  // ---- la capilla de costillas: tres pares que nacen de la roca y se cierran arriba sin tocarse; una quebrada
  for (let p = 0; p < 3; p++) for (const s of [-1, 1]) { const y = Y0 - 30 + p * 17, W = 68 + p * 3, H = 214 - p * 24, rota = p === 2 && s > 0, n = 14, R = 8 - p * 0.5, en = (t: number): V3 => { const an = t * 1.36, c = Math.cos(an); return [s * (W * Math.pow(c, 0.62) * (0.92 + 0.12 * Math.sin(t * Math.PI))), y + Math.sin(t * Math.PI) * 7, 4 + Math.sin(an) * H * 1.02]; }, cs: Comp[] = []; const N = rota ? 7 : n; for (let k = 0; k < N; k++) cs.push(F.hu(en(k / n), en((k + 1) / n), R * (1 - 0.68 * (k / n)), R * (1 - 0.68 * ((k + 1) / n)))); for (let i = 0; i < cs.length; i += 5) F.masa(cs.slice(Math.max(0, i - 1), i + 5), { mat: HM, suave: 1.6, tono: -0.05 * (2 - p) });
    if (rota) { const q = en(N / n); for (let i = 0; i < 5; i++) F.palo([q[0] + az(a, 3), q[1] + az(a, 2), q[2] - 2], [q[0] + az(a, 4), q[1] + az(a, 2), q[2] + 5 + a.r() * 6], 1.7, { mat: HM, r1: 0.4, tono: 0.08 }); }
    percebes(F, [s * W * 0.98, y + 6, 18], 6, 8); for (let i = 0; i < 9; i++) { const q = en(0.1 + a.r() * 0.7), n = 4 + Math.floor(a.r() * 5); let c: V3 = [q[0] + az(a, 4), q[1] + 5, q[2]]; for (let k = 0; k < n; k++) { const w: V3 = [c[0] + Math.sin(k * 1.1 + i) * 1.1, c[1] + 0.2, c[2] - 3 - a.r() * 3]; F.palo(c, w, 1.15 - (k / n) * 0.8, { mat: AL, tono: 0.16 }); c = w; } } }
  // ---- los corales del pie, las velas y las conchas de los que pidieron
  for (const [x, y, h, n, m] of [[-48, Y0 + 26, 24, 6, CR], [52, Y0 + 24, 28, 7, CR], [-70, Y0 + 4, 18, 5, 'ahg_coral'], [74, Y0 + 2, 20, 5, 'ahg_coral'], [32, Y0 + 40, 12, 5, CR], [-32, Y0 + 40, 11, 4, 'ahg_coral']] as [number, number, number, number, string][]) coral(F, [x, y, 4], h, n, m);
  for (let i = 0; i < 14; i++) vela(F, az(a, 30), Y0 + 33 + a.r() * 11, 6, 3 + a.r() * 8, 1.5, 0, 8, i, a.r() < 0.75); for (let i = 0; i < 16; i++) F.elip(az(a, 66), Y0 + 38 + a.r() * 26, 0.6, 2.6, 2, 1.2, { mat: i % 3 ? 'ahg_concha' : 'ahg_nacar', giro: a.r() * 180 }); for (let i = 0; i < 9; i++) F.esf(az(a, 70), Y0 + 36 + a.r() * 30, 1, 1.5, { mat: 'ahg_bio' });
  // ---- los cuatro que se quedaron de rodillas van encima, dos a cada lado: el medio queda para quien llega
  for (const q of [-1.12, -0.62, 0.66, 1.16]) { const t = Math.PI / 2 + q, p = enMundo(F, [Math.cos(t) * 86, Y0 + Math.sin(t) * 74, 0]); sinCuerpo([p[0] / K, p[1] / K, 0], 'sal'); }
  const l = enMundo(F, [0, 46, 14]); return aHito(ps, { c: l, r: 78, color: '#58d0c8' });
}

// ================================================================== acto 7
const MA = 'mon_es_marmol', OR = 'mon_es_oro', OS = 'mon_es_oro_seco';
/** El mármol de obra: sillares grandes con su junta, vetas de oro gris y lo que lloró la lluvia. */
{ const s = sillares(30, 15, { var: 0.16, manchas: 0.9, pie: 26, junta: 1.1 }); M.hit_sillar_marmol = { rampa: M.mon_es_marmol.rampa, ruido: 0.12, escala: 0.16, patron: (p, n) => s(p, n) * 0.9 + (Math.abs(Math.sin(p[0] * 0.03 + p[2] * 0.05 + ruido(p[0] * 0.02, p[1] * 0.02, p[2] * 0.02) * 6)) < 0.05 ? -0.16 : 0) }; }
/** La escalera de los siete: la escalinata de mármol sobre tres arcos abiertos que crecen, la baranda de oro, y arriba el tramo que se deshace en el aire frente al halo partido. */
export function escaleraDeLosSiete(a: Arma): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), E = g.sub(70, -6, 0, 180), W = 'hit_sillar_marmol', N = 14, pa = 10, al = 11.6, an = 50, h = (x: number) => (x / pa) * al;
  // ---- el cuerpo: un macizo por peldaño con tres arcos que lo cruzan de lado a lado
  for (let i = 0; i < N; i++) { const roto = i > N - 3; E.caja(i * pa, 0, 0, pa + 0.05, an - 6 - (roto ? 10 + a.r() * 8 : 0), (i + 1) * al - 3, { mat: W }); }
  const arcos: [number, number, number][] = [[43, 21, 17], [73, 26, 40], [107, 31, 71]];
  for (const [x, w, hr] of arcos) { const s = E.sub(x, 0, 0); s.prisma(ojiva(w, hr, 0.62, 7), -an, an, { mat: W, resta: true });
    for (const q of [-1, 1]) { const y = q * (an / 2 - 2.4), pts = ojiva(w + 2.4, hr, 0.62, 7).slice(2); for (let k = 0; k < pts.length - 1; k++) s.palo([pts[k][0], y, pts[k][1]], [pts[k + 1][0], y, pts[k + 1][1]], 2.2, { mat: MA, tono: 0.06 + (k % 2) * 0.05 }); s.caja(-w / 2 - 2, y, hr - 2, 6.4, 5, 3.4, { mat: OR, tono: -0.05 }); s.caja(w / 2 + 2, y, hr - 2, 6.4, 5, 3.4, { mat: OR, tono: -0.05 }); s.caja(0, y, hr + w * 0.8, 5, 6, 7, { mat: OR }); }
    for (let k = 0; k < 3; k++) s.caja(0, 0, -0.4, w, an - 8, 0.8, { mat: MA, tono: -0.2 }); }
  // las pilastras entre arco y arco, con su basa y su capitel de oro
  for (const x of [27, 58.6, 90]) for (const q of [-1, 1]) { const y = q * (an / 2 - 1.6), H = h(x) - 4; E.caja(x, y, 0, 8.6, 5, 5, { mat: MA, tono: 0.04 }); E.caja(x, y, 5, 6, 3.6, H - 9, { mat: MA, tono: 0.07 }); E.caja(x, y, H - 5, 8.4, 5, 3, { mat: OR, tono: -0.05 }); }
  // ---- los peldaños: la losa que vuela, el filete de oro en el canto y lo que se rompió
  for (let i = 0; i < N; i++) { const roto = i > N - 4, z = (i + 1) * al - 3.4, w = an - (roto ? 6 + (i - (N - 4)) * 7 + a.r() * 5 : 0), x = i * pa - 1, y = roto ? az(a, 4) : 0; bloque(E, x, y, z, pa + 3.4, w, 3.6, { mat: MA, j: roto ? 1.6 : 0.4, b: 0.6, tono: 0.08 - (i % 2) * 0.03, incl: roto ? az(a, 5) : 0 }); if (!roto) E.caja(x - pa / 2 - 1.6, 0, z + 0.7, 0.9, w - 3, 1.7, { mat: OR }); else derrumbe(E.sub(x, y, z + 3), 2, 0, 0, 4, w * 0.3, 3, MA); }
  // ---- la baranda: el pilar del arranque con su copa, balaustres torneados y el pasamanos que se corta
  for (const q of [-1, 1]) { const y = q * (an / 2 - 2.6), M0 = N - 4 - (q > 0 ? 1 : 0); bloque(E, -9, y, 0, 12, 12, 25, { mat: MA, j: 0.5, b: 0.8 }); E.caja(-9, y, 25, 14, 14, 3, { mat: OR, tono: -0.03 }); E.cil(-9, y, 28, 3, 4, { mat: OR, r1: 2 }); E.elip(-9, y, 36, 5.6, 5.6, 5, { mat: OR }); E.cil(-9, y, 40, 1.4, 5, { mat: OR, r1: 0.3 });
    for (let i = 0; i < M0; i++) { const x = i * pa + 1, z = (i + 1) * al; E.cil(x, y, z, 1.9, 3, { mat: MA, r1: 1.3 }); E.elip(x, y, z + 6.4, 2.4, 2.4, 4, { mat: MA, tono: 0.06 }); E.cil(x, y, z + 9.6, 1.1, 5, { mat: MA, r1: 1.7 }); E.esf(x, y, z + 15.6, 1.6, { mat: OR }); } E.palo([-6, y, al + 13], [(M0 - 1) * pa + 4, y, M0 * al + 19], 2.3, { mat: OR }); { let c: V3 = [(M0 - 1) * pa + 4, y, M0 * al + 19]; for (let k = 0; k < 4; k++) { const n: V3 = [c[0] + 3.4, c[1] + q * k * 1.2, c[2] + 4 - k * 4]; E.palo(c, n, 2.1 - k * 0.4, { mat: OR, tono: -0.05 }); c = n; } } }
  // ---- el halo partido, de cara a quien sube, con sus púas y la luz seca del otro lado
  { const X = (N - 0.4) * pa, Z = N * al + 34, c = E.sub(X, 0, 0, 90); aro(c, 0, Z, 46, 4.4, OR, -0.35, 2.05, 30); aro(c, 0, Z, 39, 1.6, OS, -0.2, 1.9, 26); aro(c, 0, Z, 46, 4.2, OR, 2.5, 3.32, 12, 0, -0.04); for (let i = 0; i < 15; i++) { const t = -0.3 + i * 0.262; if (t > 2.05 && t < 2.5) continue; if (t > 3.3) break; const L = i % 2 ? 9 : 19; c.palo([Math.cos(t) * 50, 0, Z + Math.sin(t) * 50], [Math.cos(t) * (50 + L), 0, Z + Math.sin(t) * (50 + L)], 2.2, { mat: OR, r1: 0.4, tono: 0.05 }); }
    for (const [t, r, k] of [[2.2, 52, 1], [2.36, 58, 0.7]] as number[][]) c.sub(Math.cos(t) * r, az(a, 5), Z + Math.sin(t) * r, 0, az(a, 40)).caja(0, 0, 0, 12 * k, 6 * k, 6 * k, { mat: OR, tono: -0.05 }); }
  // ---- lo que se soltó: losas en el aire cada vez más lejos, el polvo de oro y el derrumbe del pie
  for (let i = 0; i < 7; i++) bloque(E, (N + 0.2 + i * 0.62) * pa, az(a, 15), (N + 0.9 + i * 0.95) * al, 9 + a.r() * 7, 11 + a.r() * 14, 3.6, { mat: MA, giro: az(a, 40), incl: az(a, 26), j: 1.6, b: 0.6, tono: 0.04 }); for (let i = 0; i < 26; i++) E.esf((N - 2) * pa + az(a, 24), az(a, 30), N * al + 10 - a.r() * 70, 0.7 + a.r() * 0.5, { mat: 'cel_luz_oro' });
  derrumbe(E, 12, N * pa + 6, 6, 16, 26, 9, MA); derrumbe(E, 5, -22, -28, 14, 10, 6, MA);
  // ---- al pie, lo del que volvió: el bastón apoyado, el manto y su huella en el polvo de oro
  E.palo([-22, -14, 1.4], [-13, -20, 40], 1.5, { mat: 'madera_vieja' }); E.masa([E.bu([-24, 8, 3], [8, 11, 3.4]), E.bu([-20, 13, 4], [6, 5, 3]), E.hu([-28, 3, 2], [-16, 15, 4], 3.4, 2.6)], { mat: 'cu_tela_ceniza', suave: 2 }); for (let i = 0; i < 5; i++) E.elip(-30 - i * 9, 2 + (i % 2) * 7, 0.2, 5, 2.4, 0.4, { mat: OS, giro: az(a, 12), tono: -0.1 });
  for (let i = 0; i < 6; i++) { const st = 1 + i * 2 + (i > 2 ? 1 : 0), p = E.P(st * pa + 1, 0, 0); sinCuerpo([p[0] / K, p[1] / K, ((st + 1) * al + 0.6) / K], 'bebido'); }
  const t = E.P((N - 0.4) * pa, 0, N * al + 34); return aHito(ps, { c: t, r: 86, color: '#ffe2a0' });
}
