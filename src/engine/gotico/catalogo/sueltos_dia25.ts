import type { Arma, Pieza, V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido, type Comp } from '../render';
import { G, raiz, bajoTierra, bloque, calavera, llama } from '../kit_muerte';
import { aro } from './monumentos_kit2';
import { sinCuerpo } from './hitos_gente';

/**
 * Lo suelto que acompaña a los monumentos, rehecho (25 dic 2026): el altar de las ofrendas de Yhuantl, el último muro de escudos y el trineo de los monjes de Hrimgard,
 * la cuerda de los quemados de la Fragua y lo que dejó el séptimo en la Escalera. Los de antes eran peones de ajedrez de media persona de alto, con copos parados en
 * el aire, y una elipse roja. La gente es la del modo B: `sinCuerpo` anota dónde va cada uno y `b3d/empacar_hitos.py` la pone encima por su altura.
 * `__sueltosDia24` (al hornear) vuelve a los de antes. +y mira a la cámara.
 */
const TAU = Math.PI * 2, az = (g: G, d: number) => (g.a.r() - 0.5) * 2 * d;
export const sueltosViejos = () => !!(globalThis as any).__sueltosDia24;
MATERIALES.su_talla = { rampa: ['#12130f', '#23241d', '#38392e', '#505141', '#696956', '#83826b', '#9d9a81', '#b6b298', '#cfcab0'], ruido: 0.1, escala: 0.3, patron: (p) => (ruido(p[0] * 0.06, p[1] * 0.06, p[2] * 0.06) - 0.5) * 0.22 + (ruido(p[0] * 0.6, p[1] * 0.6, p[2] * 0.6) > 0.82 ? -0.12 : 0) };
MATERIALES.su_manto = { rampa: ['#170305', '#2a060a', '#430a10', '#5f1017', '#7d1a20', '#9a2a2c', '#b5423e', '#cc6458'], ruido: 0.12, escala: 0.5, patron: (p) => (ruido(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) - 0.5) * 0.18 };
MATERIALES.su_escudo_r = { rampa: ['#190605', '#2e0b08', '#48120d', '#651b14', '#84281d', '#a23a2a', '#bb5440'], ruido: 0.16, escala: 0.5, patron: (p) => (Math.abs(Math.sin(p[0] * 0.55 + p[1] * 0.55)) < 0.14 ? -0.3 : 0) };
MATERIALES.su_escudo_a = { rampa: ['#07121c', '#0d2032', '#15324c', '#1f4766', '#2e5f82', '#45799b', '#6596b2'], ruido: 0.16, escala: 0.5, patron: (p) => (Math.abs(Math.sin(p[0] * 0.55 + p[1] * 0.55)) < 0.14 ? -0.3 : 0) };
MATERIALES.su_escudo_o = { rampa: ['#241803', '#3f2a07', '#5e400d', '#805a16', '#a27523', '#c09036', '#d8ac52'], ruido: 0.16, escala: 0.5, patron: (p) => (Math.abs(Math.sin(p[0] * 0.55 + p[1] * 0.55)) < 0.14 ? -0.3 : 0) };
const NI = 'mon_hr_nieve', SE = 'mon_hr_serac', FE = 'mu_hierro', BR = 'mon_hr_bronce', MA = 'mon_hr_madera';

/** Cadena de eslabones de verdad por una línea de puntos: uno de canto y uno de frente. */
export function eslabones(g: G, pts: V3[], r: number, mat: string, tono = 0) {
  let par = 0; for (let k = 0; k < pts.length - 1; k++) { const p = pts[k], q = pts[k + 1], d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...d) || 1, m = Math.max(1, Math.round(L / (r * 6.2))), u: V3 = [d[0] / L, d[1] / L, d[2] / L], hl = Math.hypot(u[0], u[1]) || 1, lado: V3 = [-u[1] / hl, u[0] / hl, 0];
    for (let i = 0; i < m; i++, par ^= 1) { const e = (t: number): V3 => [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t], A = e((i - 0.04) / m), B = e((i + 1.04) / m), o: V3 = par ? [lado[0] * r * 1.5, lado[1] * r * 1.5, 0] : [0, 0, r * 1.35]; for (const s of [-1, 1]) g.palo([A[0] + o[0] * s, A[1] + o[1] * s, A[2] + o[2] * s], [B[0] + o[0] * s, B[1] + o[1] * s, B[2] + o[2] * s], r * 0.72, { mat, tono: tono + (par ? 0.08 : -0.02) }); } }
}
/** Un trozo de hielo: prisma de seis caras con punta. */
function carambano(g: G, x: number, y: number, z: number, dx: number, dy: number, L: number, r: number, tono = 0) { const pts: V3[] = []; for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU + 0.3; pts.push([x + Math.cos(t) * r, y + Math.sin(t) * r, z], [x + dx * L * 0.74 + Math.cos(t) * r * 0.7, y + dy * L * 0.74 + Math.sin(t) * r * 0.7, z + L * 0.74]); } pts.push([x + dx * L, y + dy * L, z + L]); g.poli(pts, { mat: SE, tono }); }
/** Nieve amontonada: varios lomos soldados que se pierden en el borde. */
function ventisca(g: G, cx: number, cy: number, rx: number, ry: number, h: number, n: number) { const cs: Comp[] = []; for (let i = 0; i < n; i++) { const t = (i / n) * TAU + az(g, 0.5), k = 0.35 + g.a.r() * 0.45, hh = h * (0.45 + g.a.r() * 0.6); cs.push(g.bu([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k, -hh * 0.3], [rx * (0.34 + g.a.r() * 0.2), ry * (0.36 + g.a.r() * 0.2), hh])); } g.masa(cs, { mat: NI, suave: Math.min(rx, ry) * 0.3 }); }

// ================================================================== el altar de las ofrendas (acto 3)
/** El echado de piedra: apoyado en los codos, las rodillas en alto, la cara vuelta a quien llega con su tocado y sus orejeras, y el cuenco en el vientre lleno hasta el borde. La sangre baja por los dos canales, el zócalo lleva su friso de calaveras y alrededor lo que trajeron. */
export function altarDeSangre(a: Arma): Pieza[] {
  const { ps, g } = raiz(a, -45), T = 'su_talla', RJ = 'mon_yh_roja', J = 'templo_selva_jade', SG = 'sangre';
  // el zócalo: dos gradas, la losa de arriba que vuela y el friso
  bloque(g, 0, 0, 0, 78, 44, 6, { mat: RJ, b: 1.4, j: 0.8, tono: -0.04 }); g.caja(0, 0, 6, 70, 36, 15, { mat: RJ, tono: -0.02 }); bloque(g, 0, 0, 21, 76, 42, 4.4, { mat: T, b: 1, j: 0.6 });
  for (let i = 0; i < 7; i++) { const x = -29 + i * 9.7; g.caja(x, 18.2, 8, 8.2, 1.4, 11.4, { mat: T, tono: -0.18 }); calavera(g.sub(x, 17.4, 9.6, 90), 4.1, T, true, 0.12); }
  // el cuerpo: pelvis, vientre, pecho alzado sobre los codos, muslos y piernas
  const m = { mat: T }; g.masa([g.bu([-3, -2, 32], [11, 8.4, 6.4]), g.hu([-6, -2, 33], [15, -2, 40], 8, 8.6), g.bu([17, -2, 42], [7.4, 10, 7])], { ...m, suave: 3, tono: 0.02 });
  for (const s of [-1, 1]) { const y = -2 + s * 6.4; g.masa([g.hu([-8, y, 32], [-20, y + s * 0.6, 48], 5, 4.4), g.bu([-20.6, y + s * 0.6, 48.6], [4.6, 4.4, 4.6]), g.hu([-21, y + s * 0.6, 47], [-29, y, 29], 4, 3.2), g.hu([-29, y, 28.4], [-35, y, 27.4], 2.8, 2.4)], { ...m, suave: 1.4, tono: s > 0 ? 0.08 : -0.06 });
    g.masa([g.hu([18, -2 + s * 9.6, 43], [23, -2 + s * 11, 30], 3.7, 3.2), g.hu([23, -2 + s * 11, 29.4], [9, -2 + s * 10.4, 28.4], 3, 2.5)], { ...m, suave: 1, tono: s > 0 ? 0.08 : -0.06 }); g.sub(20.4, -2 + s * 10.2, 36, 0, 0).cil(0, 0, 0, 4.4, 2, { mat: J, eje: [-0.36, 0, 0.93], tono: 0.02 }); g.cil(-28.4, y, 31, 4, 2, { mat: J, eje: [-0.4, 0, -0.9] }); }
  // el faldellín con su nudo, el pectoral de jade
  g.masa([g.hu([-6, 6.6, 33], [6, 7.4, 34], 1.7, 1.7), g.hu([0, 8, 33], [1, 9.4, 25.6], 1.9, 2.6)], { mat: 'mon_yh_rojo', suave: 0.8 }); for (let i = 0; i < 7; i++) { const t = -0.9 + i * 0.3; g.elip(15 + Math.sin(t) * 3.6, 5 + Math.cos(t) * 2.6, 45.5 - Math.cos(t) * 5.4, 1.5, 1.1, 1.7, { mat: J, tono: 0.06 }); }
  // la cabeza, vuelta a la cámara: cara ancha, ojos de concha, boca entreabierta, orejeras y el tocado de plumas
  const h = g.sub(25, 1, 51, -8, 6); h.masa([h.bu([0, 0, 6], [5.8, 5.2, 6.4]), h.bu([0, 2.8, 2.4], [4.4, 3.4, 2.8]), h.bu([-2.8, 3.6, 5.2], [1.9, 1.6, 1.8]), h.bu([2.8, 3.6, 5.2], [1.9, 1.6, 1.8]), h.hu([0, 4.4, 8.4], [0, 6.2, 5], 0.9, 1.5), h.hu([-4, 3.6, 8.8], [4, 3.6, 8.8], 0.9), h.hu([0, -1, 0], [-3, -3, -7], 4, 4.6)], { ...m, suave: 1, tono: 0.2 });
  for (const s of [-1, 1]) { h.elip(s * 2.3, 4.6, 7.1, 1.5, 0.7, 0.9, { mat: 'col_ojo' }); h.esf(s * 2.2, 5.1, 7.1, 0.5, { mat: 'negro' }); h.cil(s * 6, 0.6, 4.4, 2.5, 1.6, { mat: J, eje: [s, 0.2, 0], tono: 0.06 }); h.cil(s * 6.8, 0.7, 4.4, 1.2, 1.4, { mat: 'mon_yh_rojo', eje: [s, 0.2, 0] }); } h.elip(0, 5.6, 2.6, 1.9, 0.9, 0.95, { mat: 'negro' }); h.palo([-2, 5.3, 3.7], [2, 5.3, 3.7], 0.55, { ...m, tono: 0.24 }); h.palo([-1.8, 5.2, 1.5], [1.8, 5.2, 1.5], 0.6, { ...m, tono: 0.2 });
  h.cil(0, -0.4, 10, 6.4, 3.4, { mat: J, r1: 6.8 }); for (let i = 0; i < 9; i++) { const t = -1.15 + i * 0.2875, x = Math.sin(t) * 5.4, L = 12 - Math.abs(i - 4) * 1.1; h.poli([[x - 1.2, -1.6, 12.6], [x + 1.2, -1.6, 12.6], [x * 1.9 - 1.3, -3.4, 12.6 + L * 0.8], [x * 1.9 + 1.3, -3.4, 12.6 + L * 0.8], [x * 2.05, -3.8, 12.6 + L], [x, -2.6, 12.6]], { mat: ['mon_yh_rojo', J, 'mon_yh_azul'][i % 3], tono: 0.05 }); } h.masa([h.bu([0, 5.2, 11.8], [1.8, 1.2, 1.8])], { mat: 'mon_yh_rojo' });
  // el cuenco y lo que desborda: los dos hilos por el costado, los canales de la losa y el charco del pie
  g.cil(-3, -1, 36.6, 6.4, 5.4, { ...m, r1: 8.4, tono: 0.12 }); aro(g.sub(-3, -1, 42, 0, 90), 0, 0, 7.8, 0.9, T, 0, TAU, 20, 0, 0.24); g.elip(-3, -1, 41.6, 7.2, 7.2, 0.9, { mat: SG, tono: 0.14 });
  for (const [x, w] of [[-6, 1.5], [1.4, 1.1]] as number[][]) { g.masa([g.hu([x, 6.6, 41.6], [x - 0.6, 7.6, 34], w * 0.8, w), g.hu([x - 0.6, 7.6, 34], [x, 12.4, 26], w, w * 1.2), g.hu([x, 12.4, 25.8], [x + 0.6, 21, 25.6], w * 1.3, w * 1.5), g.hu([x + 0.6, 21.4, 25.4], [x + 0.4, 21.8, 12], w * 1.1, w * 0.7), g.hu([x + 0.4, 21.8, 12], [x, 22.6, 6.4], w * 0.7, w * 1.2)], { mat: SG, suave: 0.8, tono: 0.02 }); }
  { const cs: Comp[] = []; for (let i = 0; i < 9; i++) cs.push(g.bu([-3 + az(g, 13), 27 + az(g, 6), 0.2], [4 + g.a.r() * 6, 2.6 + g.a.r() * 3, 0.9])); g.masa(cs, { mat: SG, suave: 2.4, tono: -0.12 }); }
  // las ofrendas: calaveras apiladas con su musgo, mazorcas, velas y un cuenco volcado
  for (const [x, y, z, r] of [[-46, 12, 0, 4.6], [-40, 18, 0, 4.4], [-47, 21, 0, 4.2], [-43, 16, 6.4, 4.4], [47, 16, 0, 4.4], [43, 22, 0, 4]] as number[][]) calavera(g.sub(x, y, z, 90 + az(g, 40)), r, 'mu_hueso', g.a.r() < 0.6, -0.04 + az(g, 0.08));
  for (let i = 0; i < 5; i++) { const x = 28 + i * 4.6 + az(g, 1), y = 28 + az(g, 3), L = 5 + g.a.r() * 5; g.cil(x, y, 0, 1.6, L, { mat: 'cera', r1: 1.3, tono: -0.12 }); g.elip(x, y, 0.3, 2.6, 2.2, 0.7, { mat: 'cera', tono: -0.2 }); }
  for (let i = 0; i < 4; i++) g.elip(-24 + i * 5, 29 + az(g, 2), 1.4, 3.6, 1.3, 1.3, { mat: i % 2 ? 'mon_hr_amarillo' : 'mon_yh_rojo', giro: 30 + az(g, 40), tono: 0.1 }); for (let i = 0; i < 14; i++) { const x = az(g, 42), y = 24 + g.a.r() * 8; g.poli([[x, y, 0.4], [x + 3, y + 1, 0.4], [x + 1.4, y + 3.4, 1.4], [x + 1.4, y + 1.4, 1.8]], { mat: i % 3 ? 'mon_yh_rojo' : 'mon_yh_azul', tono: az(g, 0.1) }); }
  bajoTierra(ps); return ps;
}

// ================================================================== el último muro de escudos (acto 4)
const escudo = (g: G, R: number, mats: [string, string]) => {
  g.cil(0, -1.2, 0, R, 2.4, { mat: mats[0], eje: [0, 1, 0] }); for (const q of [0, 1]) { const pts: V3[] = [[0, 1.1, 0], [0, 1.7, 0]]; for (let i = 0; i <= 5; i++) { const t = q * Math.PI + (i / 5) * (Math.PI / 2); pts.push([Math.cos(t) * R * 0.94, 1.1, Math.sin(t) * R * 0.94], [Math.cos(t) * R * 0.94, 1.7, Math.sin(t) * R * 0.94]); } g.poli(pts, { mat: mats[1] }); }
  aro(g, 0, 0, R, 1, FE, 0, TAU, 20, 0.6, 0.16); g.elip(0, 1.6, 0, R * 0.3, 2.6, R * 0.3, { mat: BR, tono: 0.08 }); for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU + 0.2; g.esf(Math.cos(t) * R * 0.72, 1.7, Math.sin(t) * R * 0.72, 0.8, { mat: FE, tono: 0.2 }); } };
/** Los que se quedaron guardando la puerta: tres de pie, hombro con hombro, uno de rodillas y uno caído, con los escudos todavía juntos, el estandarte hecho jirones y el hielo que les subió por las piernas. */
export function muroDeEscudos(a: Arma): Pieza[] {
  const { ps, g } = raiz(a, -45), pon = (x: number, y: number, z: number, q: string) => { const p = g.P(x, y, z); sinCuerpo([p[0], p[1], p[2]], q); };
  ventisca(g, 0, -4, 60, 26, 12, 11); ventisca(g, -34, 14, 26, 14, 6, 6); ventisca(g, 38, 14, 24, 14, 6, 6);
  pon(-27, -4, 0, 'pie'); pon(-3, -6, 0, 'pie'); pon(21, -4, 0, 'pie'); pon(44, 6, 0, 'rodillas'); pon(-22, 26, 0, 'caido');
  // los escudos: tres trabados delante de los que están de pie, uno apoyado, uno tirado
  escudo(g.sub(-29, 12, 27, 4, -8), 13.5, ['su_escudo_r', 'su_escudo_o']); escudo(g.sub(-4.4, 14, 26, -3, -7), 13.5, ['su_escudo_a', 'mon_hr_crudo']); escudo(g.sub(20, 12, 28, -8, -10), 13.5, ['su_escudo_o', 'su_escudo_r']); escudo(g.sub(50, 20, 10, -14, -34), 13, ['su_escudo_r', 'mon_hr_crudo']); escudo(g.sub(16, 35, 2.4, 24, 82), 13, ['su_escudo_a', 'su_escudo_o']);
  for (const [x, y, z, R] of [[-29, 12, 27, 13.5], [-4.4, 14, 26, 13.5], [20, 12, 28, 13.5], [50, 20, 10, 11]] as number[][]) { const cs: Comp[] = []; for (let k = 0; k < 5; k++) { const t = 0.85 + k * 0.36; cs.push(g.bu([x + Math.cos(t) * R, y - 0.8, z + Math.sin(t) * R + 0.4], [2.9, 2.2, 1.3 + g.a.r() * 0.5])); } g.masa(cs, { mat: NI, suave: 1.4 }); }
  // el estandarte de la jarla, con el paño que el viento hizo tiras y se congeló así
  g.palo([-50, -12, 0], [-47, -14, 98], 1.7, { mat: MA, r1: 1.3, tono: 0.1 }); g.palo([-58, -13.6, 90], [-22, -13.4, 91], 1.3, { mat: MA, tono: 0.1 }); g.esf(-47, -14, 100, 2.8, { mat: BR, tono: 0.1 });
  for (let i = 0; i < 6; i++) { const x = -40 + i * 3.3, L = [44, 52, 36, 48, 30, 40][i]; let z = 90, y = -12.6; for (let k = 0; k < 5; k++) { const z1 = 90 - (L * (k + 1)) / 5, y1 = -12.6 + Math.sin(k * 0.9 + i * 0.5) * 2.6 + k * 0.9, x0 = x + k * 0.9, w = 1.75 - (k === 4 ? 0.8 : 0); g.poli([[x0 - w, y, z], [x0 + w, y, z], [x0 - w, y + 0.7, z], [x0 + w, y + 0.7, z], [x0 + 0.9 - w, y1, z1], [x0 + 0.9 + w, y1, z1], [x0 + 0.9 - w, y1 + 0.7, z1], [x0 + 0.9 + w, y1 + 0.7, z1]], { mat: i === 0 || i === 5 ? 'mon_hr_crudo' : 'su_escudo_r', tono: 0.04 + (i % 2) * 0.05 - k * 0.02 }); z = z1; y = y1; } carambano(g, x + 4, y + 0.4, z - 5, 0, 0, 5, 0.5, 0.1); }
  // el hielo que les creció: racimos entre las piernas y carámbanos de los escudos
  for (const [x, y, n, L] of [[-38, 8, 5, 20], [-15, 10, 4, 16], [9, 10, 5, 18], [32, 8, 4, 22], [-2, 26, 4, 10]] as number[][]) for (let i = 0; i < n; i++) carambano(g, x + az(g, 6), y + az(g, 4), -1, az(g, 0.4), az(g, 0.3), L * (0.5 + g.a.r() * 0.6), 2 + g.a.r() * 1.6, az(g, 0.1)); for (const x of [-36, -29, -22, -11, -4, 3, 13, 20, 27]) g.poli([[x - 0.8, 13, 16.4], [x + 0.8, 13, 16.4], [x, 14.6, 16.4], [x, 13.4, 16.4 - 4 - g.a.r() * 5]], { mat: SE, tono: 0.14 });
  // dos yelmos en la nieve y las huellas que ya no van a ninguna parte
  for (const [x, y, gi] of [[34, 28, 30], [-46, 24, -20]] as number[][]) { const c = g.sub(x, y, 2, gi, 24); c.elip(0, 0, 3, 5.4, 5.8, 5.6, { mat: FE, tono: 0.1 }); c.palo([0, 5.6, 4], [0, 6.2, -1], 1, { mat: BR }); c.palo([0, -5.6, 5], [0, 4.8, 6.8], 0.8, { mat: BR, tono: 0.06 }); g.masa([g.bu([x - 3, y - 4, 1.4], [6, 4, 2.4])], { mat: NI }); }
  bajoTierra(ps); return ps;
}

// ================================================================== el trineo de los monjes (acto 4)
/** El trineo que subió el pedazo de brasa: patines curvos, tablas atadas con soga, y el relicario de hierro abierto, vacío, con la escarcha azul donde estuvo. Un monje se quedó de rodillas contra él y el otro no se levantó. */
export function trineoDeLosMonjes(a: Arma): Pieza[] {
  const { ps, g } = raiz(a, -45), pon = (x: number, y: number, z: number, q: string) => { const p = g.P(x, y, z); sinCuerpo([p[0], p[1], p[2]], q); }, T = g.sub(-2, -4, 0, -16, 3, 'y');
  ventisca(g, 0, -10, 56, 24, 8, 9); ventisca(g, -36, 18, 22, 12, 5, 5);
  for (const s of [-1, 1]) { const y = s * 15, c: V3[] = [[-40, y, 3], [-20, y, 2.4], [10, y, 2.4], [32, y, 4], [43, y, 10], [47, y, 19], [43, y, 26]]; for (let k = 0; k < c.length - 1; k++) T.palo(c[k], c[k + 1], 2.2, { mat: MA, tono: 0.12 }); for (const x of [-30, -8, 14, 32]) T.palo([x, y, 3], [x, y * 0.92, 11], 1.9, { mat: MA, tono: 0.04 }); }
  T.palo([44, -15, 25], [44, 15, 25], 1.8, { mat: MA, tono: 0.1 }); for (let i = 0; i < 6; i++) bloque(T, -4, -14.4 + i * 5.8, 11 + az(g, 0.3), 74 + az(g, 6), 5.2, 2.6, { mat: MA, b: 0.5, j: 0.4, tono: 0.06 + az(g, 0.1) }); for (const x of [-34, -12, 20]) { T.caja(x, 0, 13.4, 4, 37, 1.8, { mat: MA, tono: 0.16 }); for (const s of [-1, 1]) T.masa([T.hu([x - 1.6, s * 16, 15], [x + 1.6, s * 17, 9], 1, 1), T.hu([x + 1.6, s * 16, 15], [x - 1.6, s * 17, 9], 1, 1)], { mat: 'cuerda', suave: 0.4, tono: 0.1 }); }
  // el relicario: arca de hierro con pilares, tapa a dos aguas abierta hacia atrás y lo hondo que todavía respira frío
  const R = T.sub(-2, 0, 14.4); bloque(R, 0, 0, 0, 40, 25, 4, { mat: FE, b: 0.6, j: 0.2, tono: 0.06 }); R.caja(0, 0, 4, 36, 21, 17, { mat: FE }); R.caja(0, 0, 10, 30, 15, 12, { mat: FE, resta: true }); R.caja(0, 0, 9.6, 30, 15, 1.4, { mat: 'mon_hr_aliento', tono: 0.16 }); R.elip(0, 0, 11, 9, 5, 2.4, { mat: 'mon_hr_aliento', tono: 0.4 });
  for (const x of [-17.6, -6, 6, 17.6]) { R.cil(x, 10.8, 4, 1.7, 16, { mat: BR, tono: 0.04 }); R.esf(x, 10.8, 21.4, 2, { mat: BR, tono: 0.14 }); } for (const x of [-11.8, 0, 11.8]) { R.caja(x, 10.9, 6.4, 7.6, 1.2, 11.4, { mat: FE, tono: 0.14 }); R.sub(x, 11.8, 12.6).cil(0, 0, 0, 2.6, 0.8, { mat: 'mon_hr_runa', eje: [0, 1, 0], tono: x ? -0.25 : 0.05 }); } bloque(R, 0, 10.6, 20.4, 40, 3, 2, { mat: BR, b: 0.3, j: 0.1 });
  { const t = R.sub(0, -11.6, 21.6, 0, 62); t.poli([[-20, 0, 0], [20, 0, 0], [-20, 25, 0], [20, 25, 0], [-17, 12.5, 10], [17, 12.5, 10]], { mat: FE, tono: 0.08 }); t.palo([-18, 12.5, 10.4], [18, 12.5, 10.4], 1.2, { mat: BR, tono: 0.1 }); }
  for (let i = 0; i < 9; i++) carambano(R, -13 + i * 3.4, az(g, 5), 9, az(g, 0.4), az(g, 0.3), 5 + g.a.r() * 9, 1.4 + g.a.r(), 0.1);
  // las cadenas que lo cerraban, reventadas, y las cuerdas de tiro que se quedaron sin quien tire
  eslabones(g, [[-26, 12, 26], [-34, 20, 12], [-40, 28, 1.6], [-26, 34, 1.6]], 1.1, FE, 0.1); eslabones(g, [[18, 14, 30], [24, 24, 12], [22, 32, 1.6], [36, 36, 1.6]], 1.1, FE, 0.1);
  { let c: V3 = [40, 2, 26]; for (let k = 1; k <= 9; k++) { const n: V3 = [40 + k * 3.4, 2 + k * 3.8 + Math.sin(k) * 2, Math.max(1.2, 26 - k * k * 0.9)]; g.palo(c, n, 1, { mat: 'cuerda', tono: 0.1 }); c = n; } }
  for (const [x, y, z, w] of [[-26, -14, 17, 13], [22, 6, 17, 11], [26, -12, 17, 10]] as number[][]) { const p: V3 = [x, y, z]; T.masa([T.bu(p, [w, 5, 3]), T.bu([x + w * 0.5, y + 2, z - 0.6], [w * 0.6, 4, 2.4])], { mat: NI, suave: 2 }); }
  pon(-40, 20, 0, 'sentado'); pon(30, 36, 0, 'caido');
  // el farol que se les apagó
  { const f = g.sub(8, 34, 2.6, 30, 78); f.cil(0, 0, 0, 3.6, 1.2, { mat: FE, tono: 0.1 }); f.cil(0, 0, 1.2, 2.6, 7, { mat: 'mu_hierro', tono: -0.3 }); for (let k = 0; k < 4; k++) { const t = k * 1.571; f.palo([Math.cos(t) * 3, Math.sin(t) * 3, 1], [Math.cos(t) * 3, Math.sin(t) * 3, 8.4], 0.5, { mat: FE, tono: 0.14 }); } f.cil(0, 0, 8.2, 3.8, 3.4, { mat: FE, r1: 0.8, tono: 0.1 }); }
  bajoTierra(ps); return ps;
}

// ================================================================== la cuerda de los quemados (acto 5)
/** Los que tiraban del mineral: la vagoneta con las ruedas de rayos y la carga que todavía arde, la barra del tiro, y la cadena de los collares que pasa de uno a otro. Cayeron donde los agarró el fuego. */
export function cuerdaDeQuemados(a: Arma): Pieza[] {
  const { ps, g } = raiz(a, -45), HI = 'mon_fr_hierro', OX = 'mon_fr_oxido', ES = 'mon_fr_escoria', BS = 'mon_fr_brasa', pon = (x: number, y: number, z: number, q: string) => { const p = g.P(x, y, z); sinCuerpo([p[0], p[1], p[2]], q); };
  { const cs: Comp[] = []; for (let i = 0; i < 12; i++) cs.push(g.bu([-6 + az(g, 52), 4 + az(g, 18), -0.6], [10 + g.a.r() * 12, 6 + g.a.r() * 6, 1.8 + g.a.r() * 1.6])); g.masa(cs, { mat: 'mon_fr_costra', suave: 5, tono: -0.16 }); } for (let i = 0; i < 16; i++) g.elip(az(g, 54), 4 + az(g, 20), 1.6, 0.9 + g.a.r(), 0.8 + g.a.r() * 0.6, 0.7, { mat: BS, tono: -0.2 + az(g, 0.2) });
  // la vagoneta, vencida sobre la rueda rota
  const C = g.sub(38, -8, 0, 14, -7, 'y'); C.poli([[-17, -13, 13], [17, -13, 13], [-17, 13, 13], [17, 13, 13], [-23, -17, 36], [23, -17, 36], [-23, 17, 36], [23, 17, 36]], { mat: 'madera_vieja', tono: -0.06 }); C.poli([[-19, -13.4, 26], [19, -13.4, 26], [-19, 13.4, 26], [19, 13.4, 26], [-21, -15, 40], [21, -15, 40], [-21, 15, 40], [21, 15, 40]], { mat: 'negro', resta: true });
  for (const [z, k] of [[15, 1], [25, 1.15], [35, 1.3]] as number[][]) { C.caja(0, 13.2 * k * 0.99, z, 35.6 * k, 1.8, 3, { mat: OX, tono: 0.12 }); for (const x of [-15, -5, 5, 15]) C.esf(x * k, 14.2 * k * 0.99, z + 1.5, 0.95, { mat: HI, tono: 0.3 }); } for (const x of [-1, 1]) C.poli([[x * 16.4, 12.6, 12.6], [x * 18.6, 12.6, 12.6], [x * 22, 17.8, 37], [x * 24.2, 17.8, 37], [x * 16.4, 14.6, 12.6], [x * 18.6, 14.6, 12.6], [x * 22, 19.4, 37], [x * 24.2, 19.4, 37]], { mat: HI, tono: 0.1 });
  const rueda = (c: G, R: number, rota: boolean) => { aro(c, 0, 0, R, 1.7, HI, rota ? 0.5 : 0, rota ? 5.3 : TAU, 20, 0, 0.1); for (let k = 0; k < 8; k++) if (!rota || k % 3) { const t = (k / 8) * TAU + 0.2; c.palo([0, 0, 0], [Math.cos(t) * R, 0, Math.sin(t) * R], 1, { mat: 'madera_vieja', tono: 0.06 }); } c.cil(0, -2, 0, 3, 4, { mat: HI, eje: [0, 1, 0], tono: 0.14 }); }; rueda(C.sub(-14, 17, 11.6), 11, false); rueda(C.sub(14, 17, 10.6), 11, true); rueda(C.sub(-14, -15, 11), 11, false);
  C.caja(0, 0, 30, 38, 26, 4, { mat: ES, tono: -0.1 }); for (let i = 0; i < 26; i++) { const t = i / 26, x = az(g, 17), y = az(g, 11), h = 33 + (1 - Math.hypot(x / 19, y / 13)) * 8; bloque(C, x, y, h - 4, 7 + g.a.r() * 5, 6 + g.a.r() * 4, 5 + g.a.r() * 4, { mat: ES, giro: g.a.r() * 180, incl: az(g, 34), b: 1.3, j: 1.8, tono: 0.12 + az(g, 0.1) + t * 0.02 }); if (i % 3 === 0) C.poli([[x - 3.4, y + 1, h + 2], [x + 3.4, y, h + 2.6], [x - 0.6, y + 5, h + 1.4], [x + 0.4, y + 2, h + 8]], { mat: i % 2 ? HI : BS, tono: i % 2 ? 0.3 : 0.02 + az(g, 0.14) }); }
  // el tiro y la cadena con sus collares, tensa hasta el primero y floja entre los demás
  g.palo([18, -4, 16], [2, 2, 8], 2, { mat: 'madera_vieja', tono: 0.06 }); g.caja(2, 2, 6.4, 3.4, 22, 3.4, { mat: OX, tono: 0.1, giro: 12 });
  const cad: V3[] = [[2, 6, 9], [-8, 9, 12], [-14, 11, 14], [-22, 17, 3], [-34, 15, 2.4], [-42, 11, 5], [-52, 18, 2.2], [-60, 25, 2]]; eslabones(g, cad, 1.35, HI, 0.18); eslabones(g, [[2, -4, 9], [-10, -10, 3], [-24, -13, 2.2], [-34, -10, 3]], 1.35, HI, 0.12); for (const [x, y, z] of [[-14, 11, 15], [-42, 11, 5], [-34, -10, 4]] as number[][]) aro(g.sub(x, y, z, 24, 60), 0, 0, 4.8, 1.3, OX, 0, TAU, 14, 0, 0.16);
  pon(-12, 2, 0, 'rodillas'); pon(-48, -14, 0, 'caido'); pon(-50, 20, 0, 'costado'); pon(18, 36, 0, 'arriba');
  // lo que rodó: mineral, el pico partido y una calavera que ya estaba
  for (let i = 0; i < 9; i++) { const x = 14 + az(g, 30), y = 22 + az(g, 12); bloque(g, x, y, -0.4, 4 + g.a.r() * 4, 3.4 + g.a.r() * 3, 2.6 + g.a.r() * 3, { mat: ES, giro: g.a.r() * 180, incl: az(g, 20), b: 0.6, j: 0.8, tono: 0.08 }); } calavera(g.sub(-4, 32, 1.4, 70), 4.2, 'mu_hueso', true, -0.2);
  bajoTierra(ps); return ps;
}

// ================================================================== lo que dejó el séptimo (acto 7)
/** El manto quedó arrodillado sin nadie adentro: la capucha vacía, las mangas adelante con las palmas que ya no están, y los pliegues derramados sobre el mármol. Al lado su bastón, el rastro de oro que dejó al subir y tres velas que alguien le sigue encendiendo. */
export function loDelSeptimo(a: Arma, f: number): Pieza[] {
  const { ps, g } = raiz(a, -45), T = 'su_manto', OR = 'mon_es_oro', m = (tono: number, suave: number) => ({ mat: T, tono, suave });
  // el ruedo derramado en abanico, con sus pliegues
  { const cs: Comp[] = []; for (let i = 0; i < 13; i++) { const t = -0.5 + (i / 12) * (Math.PI + 1), r = 19 + (i % 2) * 5 + az(g, 2); cs.push(g.hu([Math.cos(t) * 5, -6 + Math.sin(t) * 3, 7], [Math.cos(t) * r * 1.3, -4 + Math.sin(t) * r * 0.86, 0.8], 4.2, 2.2)); } g.masa(cs, m(-0.06, 2.2)); } for (let i = 0; i < 9; i++) { const t = -0.2 + (i / 8) * (Math.PI + 0.4), r = 21 + az(g, 3); g.masa([g.hu([Math.cos(t) * 8, -5 + Math.sin(t) * 5, 8.6], [Math.cos(t) * r * 1.2, -4 + Math.sin(t) * r * 0.8, 1.8], 1.5, 0.9)], m(0.16 + az(g, 0.06), 0.6)); }
  // la espalda doblada, los hombros que se hunden y las dos mangas tendidas, vacías
  g.masa([g.hu([0, -9, 9], [0, -1, 17], 9.4, 7.4), g.bu([0, 2, 17.4], [11, 5.6, 4.6])], m(0.03, 3)); for (const s of [-1, 1]) { g.masa([g.hu([s * 9, 3, 16], [s * 11.6, 13, 7], 4, 3.8), g.hu([s * 11.6, 13, 7], [s * 8.4, 23, 3], 3.8, 3.4)], m(0.05, 1.6)); g.elip(s * 8, 26, 2.8, 2.7, 1, 1.9, { mat: 'negro' }); aro(g.sub(s * 8.1, 25.6, 3, s * 8), 0, 0, 2.9, 0.7, OR, 0, TAU, 12, 0, -0.04); for (let k = 0; k < 3; k++) g.masa([g.hu([s * (8 + k * 1.6), 5 + k * 2.6, 17 - k * 2.4], [s * (13.4 - k * 0.6), 11 + k * 4, 5.6 - k], 0.9, 0.6)], m(0.22, 0.3)); }
  // la capucha, caída hacia adelante: por dentro no hay nada
  { const h = g.sub(0, 9, 18, 0, 34); h.masa([h.bu([0, -2, 3.6], [6.6, 6.8, 6.6]), h.hu([0, -7, 6], [0, -10, 3], 3, 1.2)], m(0.1, 1.6)); h.elip(0, 3, 2.6, 4.7, 4.4, 5, { mat: T, resta: true }); h.elip(0, 1.2, 2.6, 4.5, 3, 4.8, { mat: 'negro' }); const N = 14; for (let k = 0; k < N; k++) { const t0 = (k / N) * TAU, t1 = ((k + 1) / N) * TAU, p = (t: number): V3 => [Math.cos(t) * 5, 4 - Math.abs(Math.sin(t)) * 0.4, 2.8 + Math.sin(t) * 5.4]; h.palo(p(t0), p(t1), 0.9, { mat: OR, tono: k % 2 ? -0.1 : 0.04 }); } }
  // la orla de oro del ruedo y el bastón con su remate, entre las mangas
  for (let i = 0; i < 12; i++) { const t = -0.4 + (i / 12) * (Math.PI + 0.8), t1 = t + (Math.PI + 0.8) / 12, p = (u: number): V3 => [Math.cos(u) * (30 + Math.sin(u * 9) * 2), -4 + Math.sin(u) * (19.6 + Math.sin(u * 9) * 1.6), 1.3]; g.palo(p(t), p(t1), 0.8, { mat: 'mon_es_oro_seco', tono: 0.08 + (i % 2) * 0.06 }); }
  g.palo([-34, 25, 1.8], [20, 35, 2.4], 1.7, { mat: 'madera_vieja', r1: 1.5, tono: 0.1 }); for (const t of [0.2, 0.5, 0.8]) g.palo([-34 + 54 * t - 1, 25 + 10 * t, 1.9], [-34 + 54 * t + 1.6, 25.3 + 10 * t, 1.9], 2.3, { mat: OR, tono: -0.02 }); { const c = g.sub(25, 36, 3.6, 10); aro(c.sub(0, 0, 0, 0, 74), 0, 0, 5, 1, OR, 0.5, TAU - 0.4, 16, 0, 0.06); c.esf(0, 0, 0.4, 2, { mat: 'mon_es_luz' }); for (let i = 0; i < 5; i++) { const t = 0.8 + i * 1.1; c.palo([Math.cos(t) * 5, Math.sin(t) * 5, 0.6], [Math.cos(t) * 8.4, Math.sin(t) * 8.4, 0.8], 0.7, { mat: OR, r1: 0.2 }); } }
  // las velas, la cera y el polvo de oro de sus pasos, que se va para la escalera
  for (const [k, x, y, L] of [[0, 34, 10, 8], [1, 40, 15, 5], [2, 38, 4, 10]] as number[][]) { g.masa([g.hu([x, y, 0], [x, y, L], 1.8, 1.5), g.bu([x, y, 0.4], [3.6, 3, 0.8]), g.hu([x + 1.4, y + 0.6, L - 1], [x + 1.9, y + 1, L * 0.4], 0.5, 0.6)], { mat: 'cera', suave: 0.6, tono: -0.1 }); llama(g, x, y, L + 0.6, 1.1, 3.4, f, 4, k, 'mon_es_luz'); }
  for (let i = 0; i < 34; i++) { const t = g.a.r(), x = -10 - t * 34 + az(g, 5), y = -14 - t * 14 + az(g, 4); g.elip(x, y, 0.4, 0.8 + g.a.r() * 0.7, 0.6 + g.a.r() * 0.4, 0.4, { mat: OR, tono: az(g, 0.14) }); }
  bajoTierra(ps); return ps;
}
