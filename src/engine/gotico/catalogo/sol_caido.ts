import type { V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido } from '../render';
import { G, bloque, huesos, calavera } from '../kit_muerte';
import { signo } from './templo_sol';
import { duna } from './hitos_mayores';

/**
 * (25 dic 2026) El sol caído, esculpido de nuevo. El de noviembre se partía con un hueco que le comía el cuerpo a la otra mitad (se leía como un tazón) y la grieta era una tira naranja encima. Ahora es
 * el sol que falta en el anillo del templo, a su medida: canto de dovelas con signos, esmalte azul, rayos de oro en caballete, la corona de llamas y en el medio el engaste donde iba la brasa, con sus
 * garras. Se partió al pegar: la mitad derecha resbaló, el metal junto a la raja sigue al rojo y el oro chorreó y se enfrió. Al lado, el pedazo de anillo que se trajo.
 *
 * Marco de la cara (D): x a la derecha, z hacia arriba por el disco, +y hacia la cámara.
 */
const TAU = Math.PI * 2, M = MATERIALES;
type P2 = [number, number]; type O = { mat: string; tono?: number };
M.sc_oro = { rampa: ['#1a0f03', '#362106', '#57380b', '#7c5413', '#a2751f', '#c69736', '#e2bb58', '#f6dd90'], ruido: 0.16, escala: 0.3, brillo: 0.6, patron: (p) => (ruido(p[0] * 0.09, p[1] * 0.09, p[2] * 0.09) - 0.5) * 0.34 + (ruido(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5) > 0.74 ? -0.2 : 0) };
M.sc_bronce = { rampa: ['#0d0804', '#1d1308', '#32220f', '#4a3418', '#644824', '#7f5f33', '#9b7a48'], ruido: 0.22, escala: 0.26, brillo: 0.45, patron: (p) => (ruido(p[0] * 0.07, p[1] * 0.07, p[2] * 0.07) - 0.5) * 0.36 };
M.sc_verdin = { rampa: ['#08140f', '#10261c', '#1b3a2c', '#2a523f', '#3e6d55', '#588a6f'], ruido: 0.34, escala: 0.4 };
M.sc_ascua = { rampa: ['#1c0401', '#3c0a02', '#6a1504', '#a02a08', '#d04c10', '#ee7c22', '#ffb04a', '#ffe09a', '#fff6d8'], ruido: 0.34, escala: 0.16, emite: true };
M.sc_costra = { rampa: ['#050302', '#0d0705', '#1a0e09', '#2a170f', '#3c2217', '#503023'], ruido: 0.36, escala: 0.4 };
const OR = 'sc_oro', BR = 'sc_bronce', AS = 'sc_ascua', CO = 'sc_costra', VD = 'sc_verdin', AZ = 'ts_azul', RJ = 'ts_rojo', TA = 'ts_talla', RO = 'ts_rosa', HO = 'ts_hondo', AR = 'mon_sol_arena', QM = 'mon_sol_quemada', MV = 'madera_vieja';

/** Medio plano n·p <= d de un polígono convexo. */
const semi = (p: P2[], nx: number, nz: number, d: number): P2[] => { const o: P2[] = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = a[0] * nx + a[1] * nz - d, db = b[0] * nx + b[1] * nz - d; if (da <= 0) o.push(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
const area = (p: P2[]) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
/** La raja, de arriba abajo por la cara. */
const RAJA: P2[] = [[46, 116], [41, 92], [44, 84], [37, 71], [40, 60], [32, 49], [34, 40], [28, 31], [33, 17], [30, 8], [35, -3], [30, -14], [31, -25], [23, -37], [26, -47], [20, -58], [22, -70], [14, -84], [12, -116]];
const enRaja = (z: number) => { for (let i = 0; i < RAJA.length - 1; i++) { const a = RAJA[i], b = RAJA[i + 1]; if (z <= a[1] && z >= b[1]) return a[0] + ((a[1] - z) / (a[1] - b[1])) * (b[0] - a[0]); } return 30; };
/** Un polígono de la cara, cortado por la raja: lo que queda del lado `s`, y lo caliente que está según lo cerca (0 frío, 1 rojo, 2 vivo). */
function partir(p: P2[], s: number, hueco: number): { p: P2[]; c: number }[] {
  const lejos = p.map(([x, z]) => (x - enRaja(z)) * s); if (Math.min(...lejos) > 26) return [{ p, c: 0 }]; if (Math.max(...lejos) < -26) return [];
  const o: { p: P2[]; c: number }[] = [];
  for (let i = 0; i < RAJA.length - 1; i++) {
    const a = RAJA[i], b = RAJA[i + 1], m = (b[0] - a[0]) / (b[1] - a[1]), L = Math.hypot(1, m), nx = -s / L, nz = (s * m) / L, d0 = nx * a[0] + nz * a[1];
    const tira = semi(semi(p, 0, 1, a[1]), 0, -1, -b[1]); if (tira.length < 3) continue;
    const corte = (g0: number, g1: number, c: number) => { let q = semi(tira, nx, nz, d0 - g0); if (g1 < 900) q = semi(q, -nx, -nz, -(d0 - g1)); if (q.length >= 3 && area(q) > 0.35) o.push({ p: q, c }); };
    corte(hueco, hueco + 1.5, 2); corte(hueco + 1.5, hueco + 3.7, 1); corte(hueco + 3.7, 999, 0);
  }
  return o;
}

export function armarSolCaido(g: G, f: number) {
  const a = g.a, z = (d: number) => (a.r() - 0.5) * 2 * d, late = 0.5 + 0.5 * Math.sin((f / 4) * TAU), F = g.sub(0, 0, 0, -45);
  const R = 84, CZ = 62, ROL = -0.2, H = 1.7;
  const mitad = (s: number, D: G) => {
    // una losa de la cara (con su caballete si lo pide), partida por la raja y al rojo cerca de ella
    const losa = (p: P2[], y0: number, y1: number, o: O) => { for (const q of partir(p, s, H)) D.poli(q.p.flatMap(([x, w]) => [[x, y0, w], [x, y1, w]] as V3[]), q.c === 2 ? { mat: AS, tono: -0.4 + late * 0.1 + z(0.05) } : q.c === 1 ? { mat: AS, tono: -0.6 + late * 0.05 + z(0.04) } : o); };
    const E = (r: number, t: number, d = 0): P2 => [Math.cos(t + ROL) * r - Math.sin(t + ROL) * d, Math.sin(t + ROL) * r + Math.cos(t + ROL) * d];
    const rueda = (r: number, n: number): P2[] => Array.from({ length: n }, (_, k) => E(r, (k / n) * TAU));
    // el cuerpo de bronce, el esmalte y el canto de dovelas con los signos
    losa(rueda(R, 44), -12, 0, { mat: BR, tono: -0.05 }); losa(rueda(R - 9, 40), 0, 1.4, { mat: AZ, tono: 0.02 });
    for (let k = 0; k < 36; k++) { const t0 = ((k + 0.04) / 36) * TAU, t1 = ((k + 0.96) / 36) * TAU, tm = (t0 + t1) / 2; losa([E(R - 10, t0), E(R, t0), E(R, t1), E(R - 10, t1)], 0, 5.4 + z(0.5), { mat: k % 3 === 1 ? RO : OR, tono: z(0.07) }); const c = E(R - 5, tm); if (k % 3 !== 1 && (c[0] - enRaja(c[1])) * s > 14) signo(D.sub(c[0], 5.2, c[1]), 0, 0, 7.4, k * 7 + 3, { mat: HO }); }
    // los filetes: dos aros finos de oro
    for (const [r, y, w] of [[R - 10.4, 5.6, 1.5], [R - 0.8, 4.6, 1.7]] as number[][]) for (let k = 0; k < 64; k++) { const p = E(r, (k / 64) * TAU), q = E(r, ((k + 1) / 64) * TAU); if ((p[0] - enRaja(p[1])) * s < 4 || (q[0] - enRaja(q[1])) * s < 4) continue; D.palo([p[0], y, p[1]], [q[0], y, q[1]], w, { mat: OR, tono: 0.1 }); }
    // los rayos en caballete: oro largo y rojo corto, con las gotas de oro entre punta y punta
    for (let k = 0; k < 32; k++) { const t = (k / 32) * TAU, oro = k % 2 === 0, b = oro ? 6.6 : 3.6, r0 = 40, r1 = oro ? R - 13 : R - 27, m = { mat: oro ? OR : RJ, tono: oro ? 0.05 : 0.08 }; for (const e of [-1, 1]) for (const q of partir([E(r0, t), E(r0 + 3, t, e * b), E(r1, t)], s, H)) { if (q.c) { D.poli(q.p.flatMap(([x, w]) => [[x, 1, w], [x, 3, w]] as V3[]), { mat: AS, tono: q.c === 2 ? -0.36 + late * 0.1 : -0.58 + late * 0.05 }); continue; } const eje = (x: number, w: number) => Math.abs(x * -Math.sin(t + ROL) + w * Math.cos(t + ROL)); D.poli(q.p.flatMap(([x, w]) => [[x, 1, w], [x, 1.5 + Math.max(0, 1 - eje(x, w) / b) * (oro ? 6 : 3.4), w]] as V3[]), m); } if (!oro) { const c = E(R - 18, t); if ((c[0] - enRaja(c[1])) * s > 6) D.elip(c[0], 2, c[1], 2.5, 1.9, 2.5, { mat: OR, tono: 0.12 }); } }
    // el rosetón de pétalos alrededor del engaste y su collar de cuentas
    for (let k = 0; k < 18; k++) { const t = ((k + 0.5) / 18) * TAU, n = (Math.PI / 18) * 0.94; for (const e of [-1, 1]) for (const q of partir([E(25, t), E(25, t + e * n), E(38, t + e * n * 0.86), E(43, t)], s, H)) { if (q.c) { D.poli(q.p.flatMap(([x, w]) => [[x, 1, w], [x, 6, w]] as V3[]), { mat: AS, tono: q.c === 2 ? -0.34 + late * 0.1 : -0.56 + late * 0.05 }); continue; } const eje = (x: number, w: number) => Math.abs(x * -Math.sin(t + ROL) + w * Math.cos(t + ROL)); D.poli(q.p.flatMap(([x, w]) => [[x, 1, w], [x, 4 + Math.max(0, 1 - eje(x, w) / 7) * 6, w]] as V3[]), { mat: k % 3 ? OR : BR, tono: 0.04 + z(0.05) }); } }
    for (let k = 0; k < 40; k++) { const c = E(44.5, (k / 40) * TAU); if ((c[0] - enRaja(c[1])) * s > 4.5) D.elip(c[0], 2.6, c[1], 1.9, 2, 1.9, { mat: k % 4 ? OR : 'mu_hueso', tono: 0.06 }); }
    // la corona de llamas: lenguas de oro que giran todas para el mismo lado, alguna partida o doblada
    for (let k = 0; k < 26; k++) {
      const t = (k / 26) * TAU, p = E(R, t); if ((p[0] - enRaja(p[1])) * s < 7 || Math.sin(t + ROL) < -0.62) continue; const larga = k % 2 === 0, l = larga ? 34 : 19, w = larga ? 8.6 : 6, rota = [4, 9, 12, 19].includes(k), m = { mat: larga ? OR : BR, tono: larga ? 0.04 : 0.1 }, y = z(1.4);
      const A = (r: number, d: number): P2 => E(R - 1 + r, t, d), q = (pts: [P2, number][]) => D.poli(pts.flatMap(([c, h]) => [[c[0], -4 + y, c[1]], [c[0], -4 + y + h, c[1]]] as V3[]), m);
      if (rota) { q([[A(0, -w), 6], [A(0, w), 6], [A(l * 0.3, -w * 0.5), 5], [A(l * 0.16, w * 0.7), 5]]); continue; }
      for (const e of [-1, 1]) { q([[A(0, 0), 9.4], [A(0, e * w), 4], [A(l * 0.42, e * w * 0.72 + 2.4), 4], [A(l * 0.42, 2.4), 8.6]]); q([[A(l * 0.42, 2.4), 8.6], [A(l * 0.42, e * w * 0.72 + 2.4), 4], [A(l * 0.76, e * w * 0.3 + 0.2), 4], [A(l * 0.76, 0.2), 7]]); } q([[A(l * 0.76, 2.6), 5], [A(l * 0.76, -2.2), 5], [A(l, -5.4), 5.4]]);
    }
    // golpes, verdín en lo bajo y arena que quedó en las repisas
    for (let k = 0; k < 16; k++) { const c = E(20 + a.r() * 58, a.r() * TAU); if ((c[0] - enRaja(c[1])) * s < 10 || c[1] > 6) continue; D.elip(c[0], 1.6 + a.r() * 2, c[1], 4 + a.r() * 6, 1.4, 2.4 + a.r() * 3, { mat: VD, giro: 0, tono: z(0.1) }); }
    for (let k = 0; k < 12; k++) { const t = -Math.PI / 2 + z(1.1), c = E(R - 11.5, t); if ((c[0] - enRaja(c[1])) * s < 6) continue; D.elip(c[0], 5.4, c[1] + 1.4, 8 + a.r() * 5, 4, 2.6, { mat: AR, tono: z(0.06) }); }
    return { E, losa };
  };
  // ------------------------------------------------------------ lo que arde detrás de la raja (se ve por el hueco) y las dos mitades
  const I = F.sub(-3, 0, CZ, 0, 17), D = F.sub(4.5, -6, CZ - 8, 5, 23);
  { const an = RAJA.map(() => 0.55 + a.r() * 0.75), borde = (w: number) => Math.sqrt(Math.max(0, 80 * 80 - w * w)), tira = (w0: (k: number) => number, w1: (k: number) => number, y: number, tono: number) => { for (let i = 0; i < RAJA.length - 1; i++) { let p = RAJA[i], q = RAJA[i + 1]; if (q[1] > 72 || p[1] < -84) continue; if (p[1] > 72) p = [enRaja(72), 72]; if (q[1] < -84) q = [enRaja(-84), -84]; I.poli(([[p, i], [q, i + 1]] as [P2, number][]).flatMap(([c, k]) => { const b0 = Math.min(c[0] - w0(k), borde(c[1])), b1 = Math.min(c[0] + w1(k), borde(c[1]) + 0.6); return [[b0, y - 1, c[1]], [b1, y - 1, c[1]], [b0, y, c[1]], [b1, y, c[1]]] as V3[]; }), { mat: AS, tono: tono + z(0.05) }); } };
    tira(() => 6, () => 19, -10, -0.72 + late * 0.05); tira((k) => 1 + an[k] * 2.4, (k) => 2 + an[k] * 4, -9.2, -0.46 + late * 0.12); tira((k) => an[k] * 1.4, (k) => an[k] * 2.2, -8.6, -0.16 + late * 0.14); tira((k) => an[k] * 0.4, (k) => an[k] * 1, -8, 0.08 + late * 0.12); }
  mitad(-1, I);
  // ------------------------------------------------------------ el engaste: el hueco con lo que quedó ardiendo, en costras, y las garras que lo agarraban
  { I.cil(0, 12, 0, 24, 21, { mat: BR, resta: true, eje: [0, -1, 0] }); const y0 = -8.6; for (const [r, y, t] of [[25, 0, -0.5], [19, 0.6, -0.3], [13, 1.1, -0.12], [7.5, 1.5, 0.04]] as number[][]) I.elip(z(1.4), y0 + y, z(1.4), r, 0.9, r, { mat: AS, tono: t + late * 0.12 });
    const pl: P2[] = []; for (let k = 0; k < 400 && pl.length < 30; k++) { const t = a.r() * TAU, r = Math.sqrt(a.r()) * 23, p: P2 = [Math.cos(t) * r, Math.sin(t) * r], m = k < 60 ? 9.4 : k < 180 ? 6.4 : 4.4; if (pl.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > m)) pl.push(p); }
    for (const p of pl) { let c: P2[] = Array.from({ length: 9 }, (_, k) => [p[0] + Math.cos((k / 9) * TAU + p[0]) * (6.4 + a.r() * 3), p[1] + Math.sin((k / 9) * TAU + p[0]) * (6.4 + a.r() * 3)] as P2); for (const q of pl) { if (q === p) continue; const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); c = semi(c, dx / L, dz / L, (p[0] * dx + p[1] * dz) / L + L / 2 - 0.42 - a.r() * 0.36); } if (c.length < 3) continue; const lejos = Math.hypot(...p) / 24; I.poli([...c.map(([x, w]) => [x, y0 + 0.6, w] as V3), ...c.map(([x, w]) => [p[0] + (x - p[0]) * 0.72, y0 + 6.4 - lejos * 3.4 + z(1.1), p[1] + (w - p[1]) * 0.72] as V3)], a.r() < 0.16 ? { mat: AS, tono: -0.62 + late * 0.08 } : { mat: CO, tono: 0.06 - lejos * 0.1 + z(0.12) }); }
    for (let k = 0; k < 6; k++) { const t = (k / 6) * TAU + 0.3, C = Math.cos(t), N = Math.sin(t), P = (r: number, y: number): V3 => [C * r, y, N * r], rota = k === 1 || k === 4; if (C * 27 > enRaja(N * 27) - 5) continue; I.palo(P(27, 6), P(28, 13), 3.2, { mat: BR, r1: 2.8, tono: 0.08 }); if (rota) { I.palo(P(28, 13), P(26.6, 17), 2.8, { mat: BR, r1: 1.8, tono: 0.1 }); continue; } I.palo(P(28, 13), P(24, 19), 2.8, { mat: BR, r1: 2.3, tono: 0.1 }); I.palo(P(24, 19), P(15, 20.6), 2.3, { mat: OR, r1: 0.7, tono: 0.08 }); } }
  // la raja corta que va del engaste a la grande y las finas que salen de él
  for (const [t0, l, w] of [[0.06, 1, 1.3], [1.9, 0.62, 0.9], [2.9, 0.8, 0.8], [4.1, 0.7, 0.9]] as number[][]) { let q: V3 = [Math.cos(t0) * 24, 8.4, Math.sin(t0) * 24]; const n = 6; for (let k = 1; k <= n; k++) { const r = 24 + (k / n) * 52 * l; if (t0 < 0.1 && r > 33) break; const e: V3 = [Math.cos(t0 + z(0.09)) * r, k > 2 ? 4.4 : 7, Math.sin(t0 + z(0.09)) * r], g1 = w * (1 - k / (n + 2)); I.palo(q, e, g1 + 1.2, { mat: CO, tono: -0.1 }); I.palo([q[0], q[1] + 1.1, q[2]], [e[0], e[1] + 1.1, e[2]], g1 * 0.8, { mat: AS, tono: 0.1 - (k / n) * 0.5 + late * 0.12 }); q = e; } }
  mitad(1, D);
  // ------------------------------------------------------------ el oro que chorreó del engaste y se enfrió, con un hilo que todavía corre
  for (const [x, l, w] of [[-9, 46, 2.5], [-1, 60, 3.2], [8, 34, 2.1]] as number[][]) { let q: V3 = [x, 9.4, -23]; const n = 7; for (let k = 1; k <= n; k++) { const e: V3 = [x + Math.sin(k * 1.7 + x) * 1.9, 9 - k * 0.5, -23 - (l * k) / n]; I.palo(q, e, w * (1 - (k / n) * 0.3), { mat: OR, tono: 0.16 }); if (w > 3 && k < 6) I.palo([q[0], q[1] + 2.4, q[2]], [e[0], e[1] + 2.3, e[2]], 0.9, { mat: AS, tono: 0.14 - k * 0.09 + late * 0.1 }); q = e; } I.elip(q[0], q[1] + 0.6, q[2] - 0.6, w * 1.35, w * 1.1, w * 1.5, { mat: OR, tono: 0.2 }); }
  // ------------------------------------------------------------ donde pegó: la arena vidriada en astillas, con lo que arde entre ellas, y el médano que se lo traga
  for (let i = 0; i < 26; i++) { const t = a.r() * TAU, d = Math.sqrt(a.r()); F.elip(18 + Math.cos(t) * d * 66, 32 + Math.sin(t) * d * 24, 0.1, 6 + a.r() * 12, 3 + a.r() * 6, 0.8, { mat: a.r() < 0.6 ? QM : CO, giro: z(50), tono: 0.05 + z(0.14) }); }
  for (let i = 0; i < 26; i++) { const t = Math.PI * (0.06 + a.r() * 0.88), r = 26 + a.r() * 46, x = Math.cos(t) * r * 1.25, y = 14 + Math.sin(t) * r * 0.62, l = 5 + a.r() * 9; F.poli([[x - 2.4, y - 1.4, 0], [x + 2.4, y - 1, 0], [x, y + 2.6, 0], [x + Math.cos(t) * l * 0.5, y + Math.sin(t) * l * 0.3, l * 0.8]], { mat: i % 4 ? CO : QM, tono: 0.14 + z(0.1) }); if (i % 5 === 0) F.elip(x, y, 0.5, 5, 2.6, 0.7, { mat: AS, tono: -0.42 + late * 0.08 }); }
  duna(F, [-52, 14, 0], 96, 40, 27, 9, 6, AR); duna(F, [-78, 34, 0], 60, 30, 9, -14, 4, AR); duna(F, [18, 20, 0], 70, 26, 13, -8, 5, AR); duna(F, [66, 6, 0], 74, 34, 24, 14, 5, AR); duna(F, [40, 40, 0], 66, 20, 5, 6, 4, AR); for (let k = 0; k < 9; k++) F.elip(-70 + k * 17 + z(8), 30 + z(14), 0, 17 + a.r() * 12, 8 + a.r() * 6, 2.4 + a.r() * 2, { mat: AR, giro: z(26), tono: z(0.06) });
  // ------------------------------------------------------------ el pedazo de anillo que se trajo: tres dovelas con su aro de oro y sus dos rayos, clavado en la arena
  { const C = F.sub(-80, 50, -58, 12, 30), R0 = 74, R1 = 100, T = Math.PI / 2 + 0.34; for (let k = -1; k <= 1; k++) { const p = T + (k - 0.47) * 0.185, q = T + (k + 0.47) * 0.185, pts: V3[] = []; for (const y of [-12, 12]) for (const t of [p, q]) for (const r of [R0, R1 - (k === 1 ? 5 : 0)]) pts.push([Math.cos(t) * r, y, Math.sin(t) * r]); C.poli(pts, { mat: k ? TA : RO, tono: 0.06 + z(0.06) }); if (k) signo(C.sub(Math.cos((p + q) / 2) * 87, 12.2, Math.sin((p + q) / 2) * 87), 0, 0, 12, k + 6, { mat: HO }); C.palo([Math.cos(p) * (R1 - 2), 12.4, Math.sin(p) * (R1 - 2)], [Math.cos(q) * (R1 - 2), 12.4, Math.sin(q) * (R1 - 2)], 2.3, { mat: OR, tono: 0.08 }); }
    for (const [t, l] of [[T + 0.1, 20], [T - 0.2, 16]] as number[][]) { const P = (r: number, d: number, y: number): V3 => [Math.cos(t) * r - Math.sin(t) * d, y, Math.sin(t) * r + Math.cos(t) * d], w = 8; if (l < 30) C.poli([P(R1 - 2, -w, -5), P(R1 - 2, w, -5), P(R1 - 2, -w, 5), P(R1 - 2, w, 5), P(R1 + l * 0.6, -3, -3), P(R1 + l * 0.3, 5, -3), P(R1 + l * 0.6, -3, 3), P(R1 + l * 0.3, 5, 3)], { mat: TA }); else { C.poli([P(R1 - 2, -w, -5), P(R1 - 2, w, -5), P(R1 - 2, -w, 5), P(R1 - 2, w, 5), P(R1 + l * 0.72, -3.2, 0), P(R1 + l * 0.72, 3.2, 0), P(R1 + l * 0.68, 0, 3.4)], { mat: RO, tono: 0.08 }); C.poli([P(R1 + l * 0.68, -3.8, -1.8), P(R1 + l * 0.68, 3.8, -1.8), P(R1 + l * 0.68, -3.8, 2.6), P(R1 + l * 0.68, 3.8, 2.6), P(R1 + l, 0, 0)], { mat: OR, tono: 0.1 }); } } }
  { const c = F.sub(-46, 58, 2.4, 24, 76), w = 8.4; c.poli([[-w, -3, 0], [w, -3, 0], [-w, 3, 0], [w, 3, 0], [-3.4, 0, 34], [3.4, 0, 34], [0, 4.4, 2], [0, 3, 33]], { mat: RO, tono: 0.08 }); c.poli([[-4, -1.8, 33], [4, -1.8, 33], [-4, 2.4, 33], [4, 2.4, 33], [0, 3.6, 34], [0, 0, 49]], { mat: OR, tono: 0.1 }); }
  for (const [x, y, gi, inc] of [[-20, 50, 40, 74], [34, 48, -30, 80], [58, 40, 100, 70]] as number[][]) { const c = F.sub(x, y, 1, gi, inc); for (const e of [-1, 1]) c.poli([[0, 0, 0], [e * 5, 0, 0], [e * 3, 0, 15], [-3, 0, 25], [0, 2.4, 0], [0, 2, 15]], { mat: OR, tono: 0.04 }); }
  andamio(g); return { c: [0, 0, CZ] as V3, r: 58 + late * 14, color: '#ff7a28' };
}

/** Un punto del marco que mira a la cámara, en las celdas de la pieza. */
const F_ = (_g: G, v: number, u: number, w: number): V3 => [(v + u) * Math.SQRT1_2, (u - v) * Math.SQRT1_2, w];
/** El andamio de los saqueadores: postes, tablados, la grúa con su polea y las sogas que bajan al sol, la escala, el trineo y los que quedaron debajo. */
function andamio(g: G) {
  const a = g.a, X = 74, Y = -44, z = (d: number) => (a.r() - 0.5) * 2 * d, m = { mat: MV };
  for (const [x, y] of [[X, Y - 28], [X, Y + 28], [X + 36, Y - 28], [X + 36, Y + 28]] as number[][]) { g.palo([x, y, -4], [x + z(2), y, 176], 2.6, m); g.cil(x, y, 0, 5, 3, { mat: QM, r1: 3.6 }); }
  for (const w of [62, 122, 172]) { for (const y of [Y - 28, Y + 28]) g.palo([X - 5, y, w], [X + 41, y, w], 1.8, { mat: MV, tono: z(0.08) }); for (const x of [X, X + 36]) g.palo([x, Y - 33, w], [x, Y + 33, w], 1.8, { mat: MV, tono: z(0.08) }); for (const x of [X, X + 36]) for (const y of [Y - 28, Y + 28]) for (let k = 0; k < 3; k++) g.palo([x - 3, y - 2.6, w - 2 + k * 2], [x + 3, y + 2.6, w - 2 + k * 2], 0.8, { mat: 'cuerda', tono: 0.05 }); }
  for (const w of [62, 122]) for (let i = 0; i < 5; i++) if (!(w === 122 && i === 3)) g.caja(X + 18 + z(2), Y - 23 + i * 11.6, w + 1.8, 44, 10.2, 2.4, { mat: MV, tono: z(0.16), giro: z(3) });
  g.palo([X, Y + 28, 0], [X + 36, Y + 28, 62], 1.4, m); g.palo([X + 36, Y + 28, 62], [X, Y + 28, 122], 1.4, m); g.palo([X, Y - 28, 122], [X, Y + 28, 172], 1.4, m);
  // la grúa y sus sogas: una tirante al sol, la otra cortada
  { const P = F_(g, -18, -8, 210), B: V3 = [X + 18, Y, 170]; g.palo(B, P, 3, { mat: MV, tono: 0.05 }); g.palo([X, Y + 4, 122], [B[0] + (P[0] - B[0]) * 0.5, B[1] + (P[1] - B[1]) * 0.5, 188], 2.1, m); const c = F_(g, -16, -6, 199); g.cil(c[0], c[1], c[2], 6.4, 4, { mat: 'mu_hierro', eje: [0.707, 0.707, 0] }); g.cil(c[0] + 1, c[1] + 1, c[2], 3, 5, { mat: MV, eje: [0.707, 0.707, 0] });
    const p1 = F_(g, -24, -24, 138), p2 = F_(g, -9, -2, 168); g.palo(F_(g, -21, -5, 199), p1, 1, { mat: 'cuerda', tono: 0.1 }); g.palo(F_(g, -10, -5, 199), p2, 1, { mat: 'cuerda' }); for (let q = 0; q < 4; q++) g.palo(p2, [p2[0] + z(5), p2[1] + z(4), p2[2] - 9 + z(3)], 0.5, { mat: 'cuerda', tono: 0.2 }); g.palo([c[0], c[1], c[2] + 6], [X + 20, Y + 2, 176], 0.8, { mat: 'cuerda' }); g.palo([X + 20, Y + 2, 176], [X + 20, Y + 4, 64], 0.8, { mat: 'cuerda' }); }
  // la escala y lo que dejaron arriba: una espuerta y un farol muerto
  for (const y of [Y - 8, Y + 8]) g.palo([X + 43, y, 0], [X + 39, y, 128], 1.5, m); for (let i = 0; i < 11; i++) g.palo([X + 43 - i * 0.35, Y - 9, 8 + i * 11], [X + 43 - i * 0.35, Y + 9, 8 + i * 11], 1.1, { mat: MV, tono: z(0.1) });
  g.cil(X + 10, Y - 14, 126.4, 5.4, 8, { mat: 'cuerda', r1: 7, tono: -0.1 }); g.elip(X + 10, Y - 14, 134, 5.8, 5.8, 1.6, { mat: 'mon_sol_arena' });
  // el trineo con sus rodillos y los que quedaron debajo
  { const t = g.sub(22, 98, 0, -38); for (let i = 0; i < 4; i++) t.cil(-40 + i * 26, -22, 3.4, 3.4, 44, { mat: MV, eje: [0, 1, 0], tono: -0.12 }); for (const y of [-14, 14]) t.poli([[-56, y - 3, 6.8], [50, y - 3, 6.8], [-56, y + 3, 6.8], [50, y + 3, 6.8], [-66, y - 3, 15], [50, y - 3, 13], [-66, y + 3, 15], [50, y + 3, 13]], { mat: MV, tono: 0.04 }); for (let i = 0; i < 7; i++) if (i !== 3) t.caja(-44 + i * 15, z(1), 13, 11, 40, 3, { mat: MV, giro: z(4), tono: z(0.14) }); t.palo([-62, -14, 14], [-92, -4, 1], 1, { mat: 'cuerda' }); t.palo([-92, -4, 1], [-118, 8, 0.8], 1, { mat: 'cuerda' }); }
  huesos(g, 6, 40, 12, 9, 40, 0.9, 0.4); calavera(g.sub(20, 52, 2, 200), 4, 'mu_hueso', true, -0.2); calavera(g.sub(-22, 58, 1.5, 70), 4, 'mu_hueso', false, -0.25); for (let i = 0; i < 3; i++) bloque(g, -34 + i * 14, 66 + z(5), 0, 9, 7, 6, { mat: TA, giro: i * 50, incl: 14, b: 0.8, j: 0.8 });
  for (let i = 0; i < 2; i++) g.sub(-2 + i * 13, 54 + i * 3, 3).palo([0, 0, 0], [10, 6, 20], 1.3, { mat: 'mu_hueso', tono: -0.18 });
}
