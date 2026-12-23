import { registrar, type Arma, type Pieza, type V3 } from '../objeto';
import type { Escena, Comp } from '../render';
import { G, bloque, ojiva, vela, calavera, huesoLargo, cadena, cuervo, cascotes } from '../kit_muerte';
import { disco } from '../exteriores';
import { esqueletoSentado } from './hitos_mayores';
import { gradaOchavada } from './tronos';
import './abadia_oria';

/**
 * Los otros dos asientos de jefe (23 dic 2026): el de las abadías y las catedrales era un púlpito que parecía un hongo con sombrilla, y el del infierno un cojín con dos cuernos.
 *  - `mon_catedra`: el órgano mayor de Santa Oria, partido, con la cátedra del abad delante. Tres torres de tubos entre pináculos, tubos vencidos, caídos o que faltan, el
 *    organista que nunca se levantó, los candelabros y la sangre que baja la grada. En lo ahogado (`ahogada`) el bronce es verde, cuelgan algas, le crecieron percebes y las
 *    velas son faroles fríos.
 *  - el trono del infierno (`inf2_trono`): un abanico de cuchillas de obsidiana con la lava corriendo por las rajas, sobre un lago de brasas y cráneos; de hueso (las astas de un
 *    demonio) y de carne (el que todavía respira).
 * Miran a +x +y (a la cámara). Una persona mide 75.
 */
const TAU = Math.PI * 2, PI = Math.PI;
const crane = (f: G, x: number, y: number, z: number, k: number, giro = 90, mat = 'mu_hueso', tono = 0) => calavera(f.sub(x, y, z, giro).esc(k), 3.3, mat, true, tono);

export function tronoOrgano(a: Arma, v: string): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), f = g.sub(0, 0, 0, -45), ag = v === 'ahogada', P = ag ? 'mon_piedra' : 'abo_lapida', M = ag ? 'ahg_madera' : 'abo_madera', T = ag ? 'hit_bronce_verdin' : 'cu_laton_viejo', H = 'mu_hierro', O = ag ? 'hit_bronce_verdin' : 'cu_oro', R = 'tela_roja';
  gradaOchavada(f, 38, 0, 5, 4, P); gradaOchavada(f, 31, 4.8, 4.8, 3, P, 0.04);
  // la caja: el mueble de madera con sus paños de arcos y la cornisa partida
  const yc = -15; bloque(f, 0, yc, 9.4, 66, 15, 34, { mat: M, b: 1.2, j: 0.4, tono: -0.04 }); f.caja(0, yc, 43.2, 70, 18, 3, { mat: M, tono: 0.14 }); f.caja(0, yc, 9.4, 70, 18, 3.4, { mat: M, tono: 0.08 });
  for (let i = 0; i < 6; i++) { const x = -27.5 + i * 11, s = f.sub(x, 0, 0); if (Math.abs(x) < 9) continue; s.prisma(ojiva(8.6, 9, 0.9, 5, 13.6), yc + 7.2, yc + 8.3, { mat: M, tono: 0.2 }); s.prisma(ojiva(6.4, 8.2, 0.9, 5, 14.4), yc + 7.2, yc + 8.8, { mat: 'negro', tono: 0.08 }); }
  for (const x of [-34, -12.5, 12.5, 34]) { f.palo([x, yc + 8, 9.4], [x, yc + 8, 46], 2, { mat: M, tono: 0.1 }); f.cil(x, yc + 8, 26, 2.8, 1.6, { mat: O, tono: -0.2 }); }
  // los tubos: tres torres y dos paños entre ellas. Cada uno con su pie, su boca y su canto; algunos vencidos, uno partido y los que ya no están
  const tubo = (x: number, y: number, z: number, r: number, h: number, i: number, incl = 0) => {
    const s = f.sub(x, y, z, 0, incl, 'y'), t = -0.1 + (i % 2) * 0.07 + (a.r() - 0.5) * 0.12; s.cil(0, 0, 0, r * 0.45, r * 2.4, { mat: T, r1: r, tono: t - 0.06 }); s.cil(0, 0, r * 2.4, r, h, { mat: T, tono: t }); s.cil(0, 0, r * 2.4 + h - 0.8, r * 1.14, 1.5, { mat: T, tono: t + 0.16 }); s.elip(0, 0, r * 2.4 + h + 0.4, r * 0.8, r * 0.8, 0.5, { mat: 'negro' });
    s.poli([[-r * 0.72, r * 0.8, r * 2.6], [r * 0.72, r * 0.8, r * 2.6], [0, r * 1.02, r * 6], [-r * 0.5, r * 0.3, r * 2.6], [r * 0.5, r * 0.3, r * 2.6]], { mat: T, tono: t + 0.2 }); s.caja(0, r * 0.98, r * 2.7, r * 1.2, 0.5, r * 0.7, { mat: 'negro' });
  };
  const z0 = 46; let n = 0;
  for (let i = -3; i <= 3; i++) { const h = 78 - Math.abs(i) * 11 - (i === 2 ? 20 : 0); if (i === -2) { tubo(i * 5.2, yc + 5.6 - Math.abs(i) * 1.5, z0, 2.4, 24, n++); continue; } tubo(i * 5.2, yc + 6.4 - Math.abs(i) * 1.5, z0, 2.5, h, n++, i === 3 ? 5 : 0); }
  for (const l of [-1, 1]) { for (let i = -2; i <= 2; i++) { if (l > 0 && i === 1) continue; tubo(l * 28.5 + i * 3.9, yc + 5.4 - Math.abs(i) * 1.2, z0, 1.85, (l > 0 ? 42 : 52) - Math.abs(i) * 8, n++, l > 0 && i === 2 ? 9 : l < 0 && i === -2 ? -4 : 0); } for (let i = 0; i < 3; i++) if (!(l < 0 && i === 1)) tubo(l * (17.6 + i * 2.5), yc + 2.4, z0, 1.2, 20 + i * 4, n++); }
  // los pináculos de la caja y la rosa de arriba, con el ángel que toca la trompeta sin cabeza
  const pina = (x: number, y: number, z: number, h: number, w: number) => { f.caja(x, y, z, w * 1.5, w * 1.5, 3, { mat: M, tono: 0.12 }); f.cil(x, y, z + 3, w * 0.9, h, { mat: M, r1: 0.3, tono: 0.02 }); for (let k = 0; k < 4; k++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]) f.esf(x + dx * w * 0.8 * (1 - k * 0.22), y + dy * w * 0.8 * (1 - k * 0.22), z + 5 + k * h * 0.2, 0.9 - k * 0.12, { mat: O, tono: -0.16 }); f.esf(x, y, z + h + 3.4, 1.3, { mat: O }); };
  for (const x of [-37, 37]) { bloque(f, x, yc, 9.4, 7, 14, 72, { mat: M, b: 0.9, j: 0.3 }); for (const z of [30, 52, 74]) f.caja(x, yc, z, 8.6, 15.6, 1.8, { mat: M, tono: 0.18 }); pina(x, yc + 2, 81, 26, 3.6); }
  for (const x of [-14.6, 14.6]) { f.palo([x, yc + 3, 46], [x, yc + 3, 96], 1.9, { mat: M, tono: 0.06 }); pina(x, yc + 3, 95, 20, 2.8); }
  // la cátedra: el asiento alto con su respaldo en ojiva, la cruz invertida, los brazos y el paño que baja
  bloque(f, 0, 3.4, 9.4, 19, 14, 13, { mat: M, b: 1, j: 0.4, tono: 0.02 }); f.masa([f.bu([0, 3.8, 23.4], [8.6, 6.4, 2]), f.bu([-3, 7, 23.6], [3.6, 2.8, 1.6])], { mat: R, suave: 1.6, tono: ag ? -0.16 : 0 });
  f.prisma(ojiva(22, 26, 0.95, 7, 22), -4.4, -1, { mat: M, tono: 0.1 }); f.prisma(ojiva(16.4, 24, 0.95, 7, 23.4), -1.2, -0.2, { mat: R, tono: ag ? -0.22 : -0.08 }); f.caja(0, 0.1, 38, 2, 0.9, 17, { mat: O, tono: -0.12 }); f.caja(0, 0.1, 42.4, 8.4, 0.9, 2, { mat: O, tono: -0.12 });
  for (const l of [-1, 1]) { f.palo([l * 9.6, 9.4, 9.4], [l * 9.6, 9.4, 30], 1.5, { mat: M, tono: 0.08 }); f.caja(l * 9.6, 3.4, 29.4, 3.6, 14, 2.2, { mat: M, tono: 0.16 }); crane(f, l * 9.6, 10.6, 30.6, 0.86, 90, O, -0.2); f.palo([l * 10.6, -2.6, 22], [l * 10.6, -2.6, 58], 1.5, { mat: M, tono: 0.12 }); f.cil(l * 10.6, -2.6, 58, 1.9, 9, { mat: O, r1: 0.2, tono: -0.1 }); }
  f.palo([0, -2.6, 66], [0, -2.6, 76], 1.2, { mat: O, r1: 0.4, tono: -0.06 });
  for (const [y, z, d, h] of [[13.4, 9.6, 6.4, 0.8], [22.6, 9.5, 14.6, 0.8], [30.6, 4.7, 0.9, 5.4], [34.4, 5, 6.6, 0.8], [38.6, 0, 0.9, 5.6], [43, 0.1, 8, 0.7]] as number[][]) f.caja(0, y, z, 11, d, h, { mat: R, tono: (h > 2 ? -0.14 : -0.02) - (ag ? 0.12 : 0) });
  // el organista: sentado contra la caja, con las manos todavía abiertas sobre las rodillas
  { const s = f.sub(-22, 5, 9.6, 24).esc(1.3), cs: Comp[] = []; esqueletoSentado(s); for (const l of [-1, 1]) cs.push(s.hu([l * 6, -2.4, 20], [l * 8.6, -1.4, 8], 2.6, 3)); cs.push(s.bu([0, -3.6, 20], [7.6, 3, 3.4]), s.hu([0, -4.4, 18], [0, -4.4, 4], 6.6, 8.4)); s.masa(cs, { mat: ag ? 'tela_azul' : 'cu_habito', suave: 1.8, tono: -0.12 }); }
  // el tubo que se cayó, cruzado en la grada, y las hojas de la partitura
  { const s = f.sub(24, 15, 11.6, 0, 82, 'y'); s.cil(0, 0, -16, 2.5, 34, { mat: T, tono: -0.02 }); s.cil(0, 0, 17, 2.9, 1.6, { mat: T, tono: 0.18 }); s.elip(0, 0, 18.8, 2, 2, 0.5, { mat: 'negro' }); }
  for (let i = 0; i < 7; i++) f.caja(8 + a.r() * 20, 12 + a.r() * 16, 9.8 + i * 0.05, 4.2, 5.4, 0.25, { mat: 'mu_hueso', tono: 0.1 - a.r() * 0.2, giro: a.r() * 90 });
  // los candelabros de cinco brazos (o los faroles fríos de los ahogados) y las velas de la grada
  for (const l of [-1, 1]) { const x = l * 22, y = 18, s = f.sub(x, y, 9.6); s.cil(0, 0, 0, 4.4, 1.6, { mat: H, r1: 3.2 }); s.palo([0, 0, 1], [0, 0, 32], 1.1, { mat: H, tono: 0.08 }); for (const z of [9, 20]) s.esf(0, 0, z, 1.9, { mat: O, tono: -0.12 }); for (let i = -2; i <= 2; i++) { const bx = i * 4.6, bz = 34 - Math.abs(i) * 2.6 + (i ? 0 : 3); s.palo([0, 0, 24], [bx, 0, bz - 4], 0.8, { mat: H }); s.palo([bx, 0, bz - 4], [bx, 0, bz], 0.8, { mat: H }); s.cil(bx, 0, bz, 1.8, 0.8, { mat: O, tono: -0.1 }); if (ag) { s.cil(bx, 0, bz + 0.8, 1.3, 3.6, { mat: 'ahg_luz' }); s.cil(bx, 0, bz + 4.4, 1.7, 1, { mat: H, r1: 0.4 }); } else vela(s, bx, 0, bz + 0.6, 4.6 + (i % 2), 0.95, 0, 7, i + 2, !(l > 0 && i === 1)); } }
  for (const [x, y, z, h] of [[-13, 26, 9.6, 5], [-10, 28.4, 9.6, 7.4], [12.4, 27.6, 9.6, 4.6], [-29, 24, 4.8, 6.4], [29.6, 23, 4.8, 5]] as number[][]) if (ag) f.elip(x, y, z + 1, 2, 2, 1.4, { mat: 'ahg_percebe' }); else vela(f.sub(x, y, z), 0, 0, 0, h, 1.25, 0, 8, a.r() * 8, true);
  for (const [x, y, z, k, gi] of [[-28.6, 15, 9.6, 1.15, 100], [31, 9.4, 9.6, 1.1, 60], [-33.6, 21, 4.8, 1.1, 120], [16, 33.6, 4.8, 1.05, 70], [35, 17.4, 4.8, 1, 40]] as number[][]) crane(f, x, y, z, k, gi, 'mu_hueso', -0.06 + a.r() * 0.08);
  huesoLargo(f, [-20, 32.4, 5.8], [-11, 34, 5.9], 1.05); cascotes(f, 9, 14, 6, P, 30, 28, 3.6);
  if (ag) { // el mar: las algas que cuelgan de los tubos, los percebes en la caja y el coral en la grada
    for (let i = 0; i < 26; i++) { const x = -34 + a.r() * 68, zt = 48 + a.r() * 46 * (1 - Math.abs(x) / 60), L = 14 + a.r() * 26, y = yc + 9.4 + a.r(), d = (a.r() - 0.5) * 5; f.palo([x, y, zt], [x + d * 0.5, y + 1.2, zt - L * 0.5], 0.95, { mat: i % 3 ? 'ahg_alga' : 'ahg_alga_parda', r1: 0.8, tono: (a.r() - 0.5) * 0.2 }); f.palo([x + d * 0.5, y + 1.2, zt - L * 0.5], [x + d, y + 0.6, zt - L], 0.8, { mat: i % 3 ? 'ahg_alga' : 'ahg_alga_parda', r1: 0.2, tono: (a.r() - 0.5) * 0.2 }); }
    for (let i = 0; i < 34; i++) { const l = a.r() < 0.5 ? -1 : 1; f.elip(l * (30 + a.r() * 10), yc + 7.4 + a.r() * 1.6, 10 + a.r() * a.r() * 46, 1.1 + a.r(), 0.9, 1.1 + a.r(), { mat: 'ahg_percebe', tono: (a.r() - 0.5) * 0.2 }); }
    for (let i = 0; i < 9; i++) { const x = -34 + a.r() * 12, y = 18 + a.r() * 8; f.palo([x, y, 5], [x + (a.r() - 0.5) * 7, y + (a.r() - 0.5) * 4, 12 + a.r() * 9], 1.3, { mat: 'ahg_coral', r1: 0.7 }); }
  } else { disco(a, ps, ...(f.P(1, 27, 0).slice(0, 2) as [number, number]), 9.7, 7, 4.4, 0.5, 'ext_sangre', { giro: -40, ruido: 0.3 }); f.caja(1.6, 38.9, 0.3, 4.6, 0.8, 4.8, { mat: 'ext_sangre' }); disco(a, ps, ...(f.P(2, 44, 0).slice(0, 2) as [number, number]), 0.8, 8, 4.6, 0.5, 'ext_sangre', { giro: -45, ruido: 0.34 }); cuervo(f.sub(-37, yc + 2, 111, 70).esc(1.4), 'posado'); cuervo(f.sub(20.6, yc + 4, 86, 30).esc(1.3), 'posado'); }
  return { piezas: ps, resplandor: { c: f.P(0, 24, 26), r: ag ? 46 : 58, color: ag ? '#7fe0d0' : '#ffb05a' } } as Escena;
}

export function tronoInfierno(a: Arma, v: string): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), f = g.sub(0, 0, 0, -45), B = 'inf2_basalto', O = 'inf2_obsidiana', L = 'lava', C = 'inf2_carne', K = 'a45_cuerno', hue = v === 'hueso', car = v === 'carne';
  gradaOchavada(f, 31, 0, 5, 3, B); gradaOchavada(f, 24, 4.8, 4.8, 2, B, 0.05);
  // la lava que rezuma entre las gradas y se junta en un charco adelante
  for (let i = 0; i < 22; i++) { const t = (i / 22) * TAU + a.r() * 0.2, R = 24.6 + a.r() * 1.4; f.elip(Math.cos(t) * R, Math.sin(t) * R, 5, 1.6 + a.r() * 2.2, 1.2 + a.r(), 0.7, { mat: L, tono: -0.1 + a.r() * 0.2 }); }
  for (const [x, y0, y1, w] of [[-9, 18, 34, 2.2], [-6.4, 26, 40, 1.6], [8.4, 20, 36, 2]] as number[][]) { f.palo([x, y0, 9.4], [x + 0.8, 24.6, 9], w * 0.7, { mat: L }); f.palo([x + 0.8, 24.8, 8.6], [x + 0.6, 25.4, 5], w * 0.7, { mat: L, tono: 0.05 }); f.palo([x + 0.6, 26, 5.2], [x + 1.2, y1, 4.4], w * 0.7, { mat: L, r1: w * 0.5, tono: -0.05 }); }
  // el asiento: un bloque hendido con la brasa adentro, y los brazos en garra
  const S = car ? C : hue ? 'mu_hueso' : O; bloque(f, 0, -1, 9.4, 25, 20, 14, { mat: car ? C : B, b: 1.6, j: 1, tono: 0.02 }); for (const [x0, z0, x1, z1] of [[-9, 10, -4, 20], [-4, 20, 2, 15], [2, 15, 8, 22]] as number[][]) f.palo([x0, 9.2, z0], [x1, 9.2, z1], 1, { mat: L });
  f.masa([f.bu([0, -1, 24.6], [11, 9, 2.6]), f.bu([-6, 5, 24.6], [4, 3.6, 2.2]), f.bu([6, 5, 24.6], [4, 3.6, 2.2])], { mat: S, suave: 2, tono: 0.06 });
  for (const l of [-1, 1]) { f.palo([l * 13, 8, 9.4], [l * 13.4, 8.4, 32], 2.6, { mat: S, r1: 2.2 }); f.palo([l * 13, -8, 33], [l * 13.4, 9, 33.4], 2.6, { mat: S, r1: 2.2, tono: 0.08 }); for (let i = -1; i <= 1; i++) { f.palo([l * 13.4 + i * 1.9, 9.6, 33.8], [l * 13.6 + i * 2.4, 14.4, 31.6], 1.1, { mat: S, tono: 0.04 }); f.palo([l * 13.6 + i * 2.4, 14.4, 31.6], [l * 13.6 + i * 2.5, 16, 26.8], 0.95, { mat: K, r1: 0.15 }); } }
  // el respaldo
  if (!hue && !car) { // cuchillas de obsidiana en abanico, con la raja encendida al medio de las grandes
    for (let i = 0; i < 13; i++) { const u = i / 12, t = PI * (0.1 + u * 0.8), c = Math.cos(t), s = Math.sin(t), big = i % 2 === 0, h = (big ? 78 : 50) * (0.62 + 0.5 * s) + a.r() * 8, w = (big ? 5.4 : 4) * (0.8 + 0.3 * s), y = -10 - (big ? 0 : 2.6), x0 = c * 11, z0 = 24, x1 = c * (13 + h * 0.62), z1 = 24 + s * h * 0.98; const nx = -(z1 - z0), nz = x1 - x0, l = Math.hypot(nx, nz), ux = (nx / l) * w, uz = (nz / l) * w, mx = x0 + (x1 - x0) * 0.42, mz = z0 + (z1 - z0) * 0.42;
      f.poli([[x0 - ux * 0.7, y, z0 - uz * 0.7], [x0 + ux * 0.7, y, z0 + uz * 0.7], [mx - ux, y, mz - uz], [mx + ux, y, mz + uz], [x1, y - 2, z1], [x0, y + 3, z0], [mx, y + 3.4, mz], [x0, y - 2.6, z0], [mx, y - 3, mz]], { mat: O, tono: big ? 0.02 : -0.08 });
      if (big) { let p: V3 = [x0 + (x1 - x0) * 0.08, y + 3.2, z0 + (z1 - z0) * 0.08]; for (let k = 1; k <= 5; k++) { const q = 0.08 + k * 0.14, j = (a.r() - 0.5) * w * 0.6, r: V3 = [x0 + (x1 - x0) * q + (ux / w) * j, y + 3.4 - k * 0.4, z0 + (z1 - z0) * q + (uz / w) * j]; f.palo(p, r, 0.95 - k * 0.1, { mat: L, r1: 0.85 - k * 0.1, tono: 0.1 - k * 0.05 }); p = r; } } }
    calavera(f.sub(0, -5.4, 46, 90).esc(2.3), 3.3, O, true, 0.1); for (const l of [-1, 1]) f.esf(l * 3.2, 1.2, 55, 1.5, { mat: L, tono: 0.2 });
  } else if (hue) { // las astas de un demonio y su cráneo, con el espinazo que las sostiene
    for (let i = 0; i < 8; i++) { const z = 24 + i * 6.4; f.elip(0, -9.4 - Math.sin(i * 0.4) * 2, z, 4.2 - i * 0.12, 3.4, 2.6, { mat: 'mu_hueso', tono: i % 2 ? 0 : -0.08 }); for (const l of [-1, 1]) { const w = 17 - Math.abs(i - 3) * 1.8; f.palo([l * 3, -9, z], [l * w, -7, z + 4], 1.5, { mat: 'mu_hueso', r1: 1.2, tono: -0.04 }); f.palo([l * w, -7, z + 4], [l * (w - 1), 0.6, z + 9], 1.2, { mat: 'mu_hueso', r1: 0.4 }); } }
    calavera(f.sub(0, -3, 74, 90).esc(3), 3.3, 'mu_hueso', true, 0.04); for (const l of [-1, 1]) { f.esf(l * 4.1, 5.8, 86, 1.7, { mat: L, tono: 0.1 }); let p: V3 = [l * 7, -4, 88]; for (let k = 1; k <= 9; k++) { const t = k / 9, q: V3 = [l * (7 + 27 * Math.sin(t * PI * 0.72)), -4 - 5 * Math.sin(t * PI) + t * 6, 88 + 42 * t ** 1.1]; f.palo(p, q, 4 * (1 - t) + 1.1, { mat: K, r1: 4 * (1 - t - 0.1) + 0.7, tono: k % 2 ? 0.05 : -0.05 }); p = q; } }
  } else { // la carne que se arma de respaldo: costillas, venas y la boca que respira
    const cs: Comp[] = [f.hu([0, -10, 22], [0, -12, 74], 13, 9), f.bu([-8, -9, 44], [6, 5, 14]), f.bu([8, -9, 40], [6, 5, 13]), f.bu([0, -11, 82], [9, 6, 8])]; for (let i = 0; i < 9; i++) cs.push(f.bu([(a.r() - 0.5) * 22, -6 + a.r() * 2, 28 + a.r() * 46], [3 + a.r() * 2.6, 2.6, 3 + a.r() * 3])); f.masa(cs, { mat: C, suave: 3.4, tono: -0.02 });
    for (let i = 0; i < 6; i++) for (const l of [-1, 1]) { const z = 32 + i * 8; f.palo([l * 3, -3.4, z], [l * 12, -2, z + 3], 1.5, { mat: 'mu_hueso', r1: 1.2 }); f.palo([l * 12, -2, z + 3], [l * 17, -7, z + 8], 1.2, { mat: 'mu_hueso', r1: 0.5 }); } for (let i = 0; i < 9; i++) { let p: V3 = [(a.r() - 0.5) * 16, -2.6, 24]; for (let k = 0; k < 5; k++) { const q: V3 = [p[0] + (a.r() - 0.5) * 7, -3 + a.r(), p[2] + 9 + a.r() * 3]; f.palo(p, q, 0.95, { mat: 'inf2_vena', r1: 0.8 }); p = q; } }
    f.elip(0, -3.2, 62, 5.4, 2.6, 8.6, { mat: 'negro' }); f.elip(0, -2.2, 60, 3.4, 1.8, 5.6, { mat: L, tono: -0.2 }); for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; f.palo([Math.cos(t) * 5.6, -1.6, 62 + Math.sin(t) * 8.8], [Math.cos(t) * 2.8, -0.2, 62 + Math.sin(t) * 5], 1, { mat: 'mu_hueso', r1: 0.15 }); }
    for (const l of [-1, 1]) { let p: V3 = [l * 8, -11, 82]; for (let k = 1; k <= 7; k++) { const t = k / 7, q: V3 = [l * (8 + 20 * Math.sin(t * PI * 0.6)), -11 + t * 5, 82 + 34 * t]; f.palo(p, q, 3.6 * (1 - t) + 1, { mat: K, r1: 3.6 * (1 - t - 0.12) + 0.8 }); p = q; } }
  }
  // las cadenas con sus grilletes, los cráneos que se queman y los pilones de brasa
  for (const l of [-1, 1]) { const x = l * 24, y = 15; f.cil(x, y, 4.8, 4.4, 11, { mat: B, r1: 3.4, tono: 0.04 }); f.cil(x, y, 15.6, 5.4, 3.4, { mat: 'inf2_hierro', r1: 6.4, tono: 0.08 }); f.elip(x, y, 19, 5.2, 5.2, 1.6, { mat: L }); for (let i = 0; i < 5; i++) { const t = i * 1.3 + l; f.cil(x + Math.cos(t) * 2.4, y + Math.sin(t) * 2.4, 19, 1.7, 6 + a.r() * 7, { mat: 'fuego', r1: 0.2, tono: a.r() * 0.2 }); } cadena(f, [l * 13.4, 10, 33], [l * 21, 18, 9.6], 5, 'inf2_hierro', 1.3); }
  for (const [x, y, z, k, gi] of [[-17, 17.6, 9.6, 1.2, 90], [16, 19, 9.6, 1.1, 70], [-27, 20.6, 4.8, 1.2, 120], [28, 7, 4.8, 1.1, 40], [-13, 31, 0.4, 1.15, 100], [19, 30, 0.4, 1.2, 70], [-31, 13, 0.4, 1.1, 140]] as number[][]) crane(f, x, y, z, k, gi, a.r() < 0.4 ? 'hollin' : 'mu_hueso', -0.1 + a.r() * 0.1);
  huesoLargo(f, [-24, 27, 1.4], [-15, 31, 1.6], 1.1); huesoLargo(f, [25, 25, 1.4], [33, 19, 1.4], 1.1); cascotes(f, 12, 14, 8, B, 0, 32, 4);
  return { piezas: ps, resplandor: { c: f.P(0, 18, 30), r: car ? 40 : 54, color: '#ff7a2a' } } as Escena;
}

// (tema propio: ningún riego la toma, solo el asiento del jefe)
registrar({ id: 'mon_catedra', nombre: ['Cátedra del órgano', 'Organ throne'], tema: 'asiento' as any, variantes: ['abadia', 'ahogada'], huella: [4, 4], bloquea: true, armar: (v, _f, a) => tronoOrgano(a, v) });
