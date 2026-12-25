import type { V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido, type Comp } from '../render';
import { G, bloque, calavera, llama } from '../kit_muerte';
import { sillares, tronco } from './monumentos_kit2';
import { ramaM } from './hitos_mayores';
import { racimo, sierpe } from './hitos_dia25';

/**
 * (25 dic 2026) La pirámide de Yhuantl, esculpida de nuevo. La de noviembre tenía por puerta una caja con dos óvalos, un penacho de tubos, diez gradas iguales y un árbol de nubecitas. El canon sigue (ver
 * monumento_yhuantl.ts): la pirámide de la llamada, arriba el santuario de la cresta calada, y se entra por las fauces de la serpiente de plumas. Ahora la serpiente es una cabeza de bulto que asoma al pie
 * de la escalinata con su penacho abierto en tres filas; las gradas son siete, altas, con talud y tablero tallado; la escalinata tiene glifos en los peldaños y la sangre que baja del altar del medio; y la
 * selva se la come: el matapalo que creció en la esquina derecha derrama las raíces grada por grada hasta el piso.
 *
 * Mira a la cámara. Marco F: +x a la derecha, +y hacia la cámara, z arriba.
 */
const TAU = Math.PI * 2, M = MATERIALES;
type O = { mat: string; tono?: number };
const sill = sillares(37, 18, { var: 0.3, manchas: 1.2, pie: 46, junta: 1 });
M.py_piedra = { rampa: ['#0c0e0a', '#191d16', '#282d22', '#393f30', '#4c5341', '#616953', '#777e66', '#8f947b', '#a6a88f'], ruido: 0.18, escala: 0.2, patron: (p, n) => sill(p, n) + (n[2] > 0.7 ? -0.2 : 0.05) };
M.py_lisa = { rampa: ['#0f110c', '#1e2219', '#2f3427', '#434938', '#585f4b', '#6f765f', '#878c73', '#9ea18a', '#b5b6a0'], ruido: 0.22, escala: 0.2, patron: (p, n) => (ruido(p[0] * 0.05, p[1] * 0.05, p[2] * 0.06) - 0.5) * 0.3 + (ruido(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5) > 0.77 ? -0.13 : 0) + (n[2] > 0.7 ? -0.26 : 0.03) };
/** Los peldaños: la cara que mira al que sube lleva su propia luz (la de siempre los dejaba a rayas, una clara y una negra). */
M.py_escalon = { ...M.py_piedra, patron: (p, n) => (n[0] + n[1] > 1.1 ? 0.26 + sill(p, n) * 0.4 + (ruido(p[0] * 0.09, p[1] * 0.09, p[2] * 0.3) - 0.5) * 0.3 : n[2] > 0.7 ? -0.1 + (ruido(p[0] * 0.1, p[1] * 0.1, 1) - 0.5) * 0.2 : 0) };
M.py_talla = { rampa: ['#0a0d0a', '#151b15', '#222b21', '#323d2f', '#445141', '#596754', '#707e69', '#8a9680', '#a4ad98'], ruido: 0.2, escala: 0.26, patron: (p) => (ruido(p[0] * 0.07, p[1] * 0.07, p[2] * 0.07) - 0.5) * 0.28 + (ruido(p[0] * 0.55, p[1] * 0.55, p[2] * 0.55) > 0.78 ? -0.14 : 0) };
M.py_hondo = { rampa: ['#040503', '#0a0c08', '#12150f', '#1c2017', '#282d21', '#363c2d'], ruido: 0.26, escala: 0.3 };
const gasto = (p: V3) => (ruido(p[0] * 0.16, p[1] * 0.16, p[2] * 0.16) > 0.62 ? -0.32 : 0) + (ruido(p[0] * 0.06, p[1] * 0.06, p[2] * 0.06) - 0.5) * 0.34;
M.py_rojo = { rampa: ['#1a0604', '#330d08', '#50170e', '#6f2416', '#8d3420', '#a8482e', '#c06242'], ruido: 0.24, escala: 0.4, patron: gasto };
M.py_turq = { rampa: ['#04130f', '#0a2520', '#123c34', '#1e564b', '#2f7265', '#4a9080', '#70ad9a'], ruido: 0.24, escala: 0.4, patron: gasto };
M.py_crema = { rampa: ['#241f14', '#3f3825', '#5d5439', '#7c7250', '#99906b', '#b4ab87', '#cdc5a4'], ruido: 0.22, escala: 0.4, patron: gasto };
M.py_oro = { rampa: ['#1f1405', '#3a270a', '#5a3f12', '#7d5b1d', '#a07a2c', '#c09a42', '#dcbc66'], ruido: 0.16, escala: 0.3, brillo: 0.5, patron: gasto };
M.py_raiz = { rampa: ['#0f0c08', '#1f1912', '#322a1e', '#483d2c', '#60523d', '#796a51', '#928369', '#ab9d84'], ruido: 0.2, escala: 0.3, patron: (p) => (ruido((p[0] - p[1]) * 0.34, (p[0] + p[1]) * 0.34, p[2] * 0.05) - 0.5) * 0.5 };
M.py_mugre = { rampa: ['#060804', '#0d1108', '#161c0d', '#212914', '#2e381c', '#3d4a26'], ruido: 0.34, escala: 0.4 };
M.py_fuego = { rampa: ['#1a0802', '#3e1404', '#6e2807', '#a4450e', '#d56e1c', '#f39c38', '#ffc868', '#ffeab0'], ruido: 0.5, escala: 0.06, emite: true };
M.py_jade = { rampa: ['#02110a', '#05291a', '#0a4a2f', '#157249', '#2ba06a', '#58cc92', '#9cecbe', '#dcffe8'], ruido: 0.4, escala: 0.1, emite: true };
const PI = 'py_piedra', LI = 'py_lisa', CA = 'py_talla', HO = 'py_hondo', RJ = 'py_rojo', TU = 'py_turq', CR = 'py_crema', OR = 'py_oro', RZ = 'py_raiz', MG = 'py_mugre', FU = 'py_fuego', LU = 'py_jade', J = 'templo_selva_jade', MU = 'templo_selva_musgo', HU = 'mu_hueso', NG = 'negro', H1 = 'templo_selva_follaje', H2 = 'sel2_follaje';

/** Un glifo: el cartucho de cantos redondos con lo suyo adentro (cara, manos, puntos y barras). */
function glifo(g: G, x: number, z: number, s: number, k: number, o: O) {
  g.elip(x, 0.2, z, s * 0.5, 1.7, s * 0.46, o); g.elip(x, 1.5, z, s * 0.36, 0.8, s * 0.32, { mat: HO });
  const q = { ...o, tono: (o.tono ?? 0) + 0.1 };
  if (k % 4 === 0) { g.elip(x - s * 0.08, 2, z + s * 0.05, s * 0.18, 1, s * 0.2, q); g.elip(x + s * 0.18, 2, z - s * 0.06, s * 0.1, 0.8, s * 0.07, q); }
  else if (k % 4 === 1) for (let i = -1; i <= 1; i++) g.elip(x + i * s * 0.19, 2, z + s * 0.12, s * 0.07, 0.9, s * 0.07, q); else if (k % 4 === 2) { g.palo([x - s * 0.22, 2, z - s * 0.1], [x + s * 0.22, 2, z - s * 0.1], s * 0.05, q); g.palo([x - s * 0.22, 2, z + s * 0.08], [x + s * 0.22, 2, z + s * 0.08], s * 0.05, q); }
  else { let p: V3 = [x - s * 0.2, 2, z]; for (let i = 1; i <= 6; i++) { const t = (i / 6) * TAU * 0.9, e: V3 = [x - Math.cos(t) * s * 0.2, 2, z + Math.sin(t) * s * 0.18]; g.palo(p, e, s * 0.05, q); p = e; } }
}
/** Una pluma de piedra pintada: dos aguas con su nervio, las barbas y el ojo cerca de la punta. `t`: el ángulo desde arriba; nace a `r0` del centro. */
function pluma(g: G, t: number, r0: number, L: number, w: number, y: number, mat: string, o: { ojo?: boolean; barbas?: number; tono?: number; cae?: number } = {}) {
  const S = Math.sin(t), C = Math.cos(t), cae = o.cae ?? 0, P = (r: number, d: number, h: number): V3 => { const q = (r / L) ** 2 * cae; return [S * (r0 + r) + C * (d + q), y + h - (r / L) * 2, C * (r0 + r) - S * (d + q)]; };
  const T: [number, number][] = [[0, 0.34], [0.3, 0.78], [0.62, 1], [0.84, 0.86], [1, 0.3]];
  for (let i = 0; i < T.length - 1; i++) for (const e of [-1, 1]) { const [a0, w0] = T[i], [a1, w1] = T[i + 1], r1 = a0 * L, r2 = a1 * L; g.poli([P(r1, 0, -1.6), P(r1, 0, 2.6), P(r1, e * w0 * w, -1.6), P(r1, e * w0 * w, 0), P(r2, 0, -1.6), P(r2, 0, 2.6), P(r2, e * w1 * w, -1.6), P(r2, e * w1 * w, 0)], { mat, tono: (o.tono ?? 0) + i * 0.035 }); }
  g.palo(P(0, 0, 2.6), P(L * 0.94, 0, 2.6), 1, { mat: CR, r1: 0.6, tono: 0.08 }); for (let k = 0; k < (o.barbas ?? 0); k++) for (const e of [-1, 1]) { const r = L * (0.2 + k * 0.17); g.palo(P(r, e, 2.3), P(r + w * 0.7, e * w * 0.86, 0.7), 0.5, { mat: HO }); }
  if (o.ojo) { const c = P(L * 0.76, 0, 2.8); g.elip(c[0], c[1], c[2], w * 0.56, 1.4, w * 0.62, { mat: OR, tono: 0.08 }); g.elip(c[0], c[1] + 1, c[2], w * 0.34, 1.2, w * 0.4, { mat: J, tono: -0.1 }); }
}
/** Helecho: frondas que nacen juntas, suben y se doblan con su propio peso. */
function helecho(g: G, x: number, y: number, w: number, R: number, n = 7) { const a = g.a, g0 = a.r() * TAU, mat = a.r() < 0.5 ? H1 : H2; for (let i = 0; i < n; i++) { const t = g0 + (i / n) * TAU + (a.r() - 0.5) * 0.5, L = R * (0.7 + a.r() * 0.5), C = Math.cos(t), S = Math.sin(t); let p: V3 = [x, y, w]; for (let k = 1; k <= 4; k++) { const q = k / 4, e: V3 = [x + C * L * q, y + S * L * q * 0.8, w + Math.sin(q * 2.5) * L * 0.52]; g.palo(p, e, 0.55, { mat, tono: -0.15 }); const m = (1 - Math.abs(q - 0.45)) * R * 0.2; for (const s of [-1, 1]) g.elip((p[0] + e[0]) / 2 - S * m * s, (p[1] + e[1]) / 2 + C * m * s, (p[2] + e[2]) / 2, m * 0.95, R * 0.075, R * 0.05, { mat, giro: (t * 180) / Math.PI + s * 58, tono: (a.r() - 0.5) * 0.14 + q * 0.08 }); p = e; } } }
/** Bejuco que cuelga y se mece, con sus hojas. */
function bejuco(g: G, p: V3, L: number, r = 0.9) { const a = g.a; let q = p; const n = Math.max(4, Math.round(L / 9)); for (let k = 0; k < n; k++) { const e: V3 = [q[0] + (a.r() - 0.5) * 3, q[1] + 0.7, q[2] - L / n]; g.palo(q, e, r, { mat: 'bor_liana', tono: 0.05 }); if (a.r() < 0.6) g.elip(e[0] + (a.r() - 0.5) * 3, e[1] + 1.2, e[2], 2.8, 1.2, 1.5, { mat: a.r() < 0.5 ? H1 : H2, giro: a.r() * 180, incl: (a.r() - 0.5) * 40 }); q = e; } }
/** Musgo que se junta en una repisa. */
function musgo(g: G, x0: number, x1: number, y0: number, y1: number, w: number, n: number) { const a = g.a; for (let i = 0; i < n; i++) g.elip(x0 + a.r() * (x1 - x0), y0 + a.r() * (y1 - y0), w, 5 + a.r() * 9, 3 + a.r() * 4, 1.5, { mat: a.r() < 0.75 ? MU : MG, giro: (a.r() - 0.5) * 40, tono: (a.r() - 0.5) * 0.16 }); }

export function armarPiramide(F: G, f: number) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, late = 0.5 + 0.5 * Math.sin((f / 4) * TAU);
  const UC = -110, D0 = 170, W0 = 212, N = 7, H = 48, PA = 21, ZT = N * H, AN = 146, UB = 186, UT = -70, NE = 34, pend = (w: number) => UB - (w / ZT) * (UB - UT), fr = (i: number) => UC + D0 - i * PA, wi = (i: number) => W0 - i * PA;
  // ============================================================ las siete gradas: talud, tablero con su talla y cornisa
  for (let i = 0; i < N; i++) {
    const w = wi(i), d = D0 - i * PA, z0 = i * H, y = fr(i), x0 = AN / 2 + 17;
    F.caja(0, UC, z0, (w - 9) * 2, (d - 9) * 2, H, { mat: HO, tono: -0.1 });
    F.poli([[-w, UC - d, z0], [w, UC - d, z0], [-w, y, z0], [w, y, z0], [-w + 1, UC - d, z0 + 18], [w - 1, UC - d, z0 + 18], [-w + 1, y - 7, z0 + 18], [w - 1, y - 7, z0 + 18]], { mat: PI, tono: 0.02 + i * 0.008 });
    F.caja(0, UC, z0 + 19, (w - 1.6) * 2, (d - 1.6) * 2, 3.4, { mat: LI, tono: 0.04 }); F.caja(0, UC, z0 + 22, (w - 7.4) * 2, (d - 7.4) * 2, 19, { mat: [RJ, HO, TU, RJ, HO, TU, RJ][i], tono: -0.12 });
    F.caja(0, UC, z0 + 41, w * 2, d * 2, 7, { mat: LI, tono: 0.06 }); F.caja(0, UC, z0 + 39.6, (w - 2) * 2, (d - 2) * 2, 1.6, { mat: HO });
    // lo que se le fue cayendo a la cornisa
    for (let k = 0; k < 7 - Math.floor(i / 2); k++) { const s = a.r() < 0.5 ? -1 : 1, x = s * (x0 + a.r() * Math.max(6, w - x0 - 8)); F.caja(x, y + 2, z0 + 40, 7 + a.r() * 16, 7 + a.r() * 6, 9, { mat: PI, resta: true, giro: z(9) }); }
    // el tablero, por tramos entre pilastras: cráneos, grecas, la sierpe que ondula, discos de jade
    for (const s of [-1, 1]) {
      const L0 = w - 6 - x0, n = Math.max(1, Math.round(L0 / 37)), paso = L0 / n, C = F.sub(0, y - 7.4, z0 + 31.5);
      for (let k = 0; k <= n; k++) C.caja(s * (x0 + k * paso), 2.6, -9.4, 5.4, 5.4, 19, { mat: LI, tono: 0.05 + z(0.05) });
      for (let k = 0; k < n; k++) { const x = s * (x0 + (k + 0.5) * paso), an = paso - 9; if (a.r() < 0.1) continue;
        if (i % 7 === 0 || i === 4) for (let q = 0; q < 2; q++) calavera(C.sub(x + (q - 0.5) * an * 0.56, -1, -8, 90), Math.min(6.6, an * 0.24), CR, true, -0.02 + z(0.08));
        else if (i === 1 || i === 5) { for (let q = 0; q < 4; q++) C.caja(x + s * (q - 1.6) * 5, 1, -7.6, 5, 2.4, 3.2 + q * 3.1, { mat: CR, tono: z(0.06) }); let p: V3 = [x + s * 12, 1.4, 5]; for (let q = 1; q <= 7; q++) { const t = q * 0.8, r = 5.4 - q * 0.6, e: V3 = [x + s * (8.4 + Math.cos(t) * r), 1.4, 1 + Math.sin(t) * r]; C.palo(p, e, 1.3, { mat: CR, tono: 0.04 }); p = e; } }
        else if (i === 2 || i === 6) { C.cil(x, -0.6, 0, 8.4, 2.6, { mat: LI, eje: [0, 1, 0], tono: 0.06 }); C.cil(x, 1.8, 0, 6, 1.4, { mat: J, eje: [0, 1, 0] }); C.cil(x, 2.9, 0, 2.3, 1.4, { mat: OR, eje: [0, 1, 0] }); for (const e of [-1, 1]) C.poli([[x + e * 9.6, 0, -5], [x + e * 9.6, 0, 5], [x + e * (an / 2), 0, 0], [x + e * 9.6, 2.4, 0]], { mat: RJ, tono: 0.08 }); }
        else { let p: V3 | null = null; for (let q = 0; q <= 8; q++) { const e: V3 = [x - an / 2 + (an * q) / 8, 1.2, Math.sin((q / 8) * TAU + k * TAU * 0.5) * 4.6]; if (p) C.palo(p, e, 3, { mat: q % 2 ? TU : CR, tono: 0.05 }); p = e; } } }
    }
    // el rincón mugriento de la grada de abajo, el musgo de adelante y de los costados, y lo que creció
    if (i < N - 1) { F.caja(0, UC, z0 + H, (wi(i + 1) + 10) * 2, (d - PA + 4.4) * 2, 0.9, { mat: MG, tono: -0.06 }); for (const s of [-1, 1]) for (let k = 0; k < 16; k++) F.elip(s * (wi(i + 1) + 9 + z(3)), UC - d + 24 + ((k + a.r()) / 16) * (d * 2 - 44), z0 + H + 0.4, 4 + a.r() * 5, 8 + a.r() * 9, 1.4, { mat: a.r() < 0.5 ? MU : MG, giro: z(12), tono: z(0.12) }); }
    musgo(F, -w + 5, w - 5, y - 17, y - 1, z0 + H + 0.2, 15 - i); for (const s of [-1, 1]) musgo(F, s * w - s * 18, s * w - s * 2, UC - d + 20, y - 16, z0 + H + 0.2, 26 - i * 3);
    for (let k = 0; k < 6 - Math.floor(i * 0.7); k++) { const s = a.r() < 0.5 ? -1 : 1, lado = a.r() < 0.45, x = lado ? s * (w - 10) : s * (x0 + 4 + a.r() * (w - x0 - 14)), u = lado ? UC - d * 0.6 + a.r() * d * 1.4 : y - 9 + z(4); if (a.r() < 0.62) helecho(F, x, u, z0 + H, 9 + a.r() * 8); else bloque(F, x, u, z0 + H, 7 + a.r() * 8, 6 + a.r() * 5, 4 + a.r() * 6, { mat: PI, giro: a.r() * 90, incl: z(18), b: 1, j: 1, tono: z(0.1) }); }
    for (let k = 0; k < 4 - Math.floor(i / 2); k++) { const s = a.r() < 0.5 ? -1 : 1; bejuco(F, [s * (x0 + 6 + a.r() * (w - x0 - 14)), y + 0.8, z0 + H], 16 + a.r() * 26); }
    // la mugre que baja de la cornisa
    for (let k = 0; k < 9 - i; k++) { const s = a.r() < 0.5 ? -1 : 1, x = s * (x0 + a.r() * (w - x0 - 6)), l = 6 + a.r() * 12, b = 1 + a.r() * 1.6; F.poli([[x - b, y - 6.6, z0 + 18.2], [x + b, y - 6.6, z0 + 18.2], [x - b, y - 6.2, z0 + 18.2], [x + b, y - 6.2, z0 + 18.2], [x - 0.3, y - 6.6 + (l * 7) / 18, z0 + 18 - l], [x + 0.3, y - 6.6 + (l * 7) / 18, z0 + 18 - l], [x, y - 6 + (l * 7) / 18, z0 + 18 - l]], { mat: MG }); }
  }
  // la esquina de adelante a la izquierda se vino abajo: el mordisco, los bloques y el monte que la tapa
  F.poli([[-W0 - 8, fr(0) - 46, 34], [-W0 + 34, fr(0) - 20, 34], [-W0 - 8, fr(0) + 14, 10], [-W0 + 30, fr(0) + 14, 14], [-W0 - 8, fr(0) - 66, 110], [-W0 + 62, fr(0) - 34, 110], [-W0 - 8, fr(0) + 14, 110], [-W0 + 66, fr(0) + 14, 110]], { mat: PI, resta: true });
  for (let k = 0; k < 26; k++) { const t = a.r(), x = -W0 + 2 + a.r() * 58, u = fr(0) - 24 + t * 56; bloque(F, x, u, Math.max(0, 34 - t * 44 + z(6)), 10 + a.r() * 14, 9 + a.r() * 9, 8 + a.r() * 9, { mat: a.r() < 0.8 ? PI : CR, giro: a.r() * 90, incl: z(34), b: 1.2, j: 1.2, tono: z(0.12) }); } for (let k = 0; k < 7; k++) helecho(F, -W0 + a.r() * 60, fr(0) - 6 + a.r() * 40, 2 + a.r() * 18, 13 + a.r() * 9, 8);
  // ============================================================ la escalinata: los peldaños con su glifo, gastados en el medio
  F.poli([[-AN / 2, UT - 8, ZT], [AN / 2, UT - 8, ZT], [-AN / 2, UB - 8, 0], [AN / 2, UB - 8, 0], [-AN / 2, UT - 50, 0], [AN / 2, UT - 50, 0], [-AN / 2, UT - 50, ZT], [AN / 2, UT - 50, ZT]], { mat: HO, tono: 0.1 });
  const HE = ZT / NE; for (let k = 0; k < NE; k++) { const w = k * HE, u = pend(w); let x = -AN / 2, n = 0; while (x < AN / 2 - 3) { const an = Math.min(17 + a.r() * 17, AN / 2 - x), c = x + an / 2, medio = Math.abs(c) < 26, falta = a.r() < 0.045; bloque(F, c, u - 9 + (medio ? -0.8 : 0) + z(0.6), w - 1.4, an, 18, HE + 1.4 - (medio ? 0.9 : 0) - (falta ? 5 + a.r() * 3 : 0), { mat: 'py_escalon', b: 0.7, j: 0.6, tono: z(0.08) + (medio ? 0.07 : 0), incl: falta ? z(9) : 0 }); if (k % 2 && an > 15 && !falta && Math.abs(c) < 64) glifo(F.sub(c, u + 0.4, w + HE * 0.44), 0, 0, 8.4, k * 3 + n, { mat: LI, tono: 0.16 }); x += an; n++; } }
  // las alfardas: el cuerpo de la sierpe de plumas que baja por cada lado, con sus escamas en rombo; al pie, la cabeza
  const inc = (Math.atan((UB - UT) / ZT) * 180) / Math.PI, LA = Math.hypot(UB - UT, ZT); for (const s of [-1, 1]) { const A = F.sub(s * (AN / 2 + 9), UB + 3, 0, 0, inc); A.caja(0, -9, 0, 18, 16, LA + 4, { mat: LI, tono: -0.02 }); A.caja(s * 8, -5, 0, 2.4, 16, LA + 4, { mat: PI });
    for (let k = 0; k < 10; k++) { const cs: Comp[] = []; for (let q = 0; q < 4; q++) { const t0 = (k * 4 + q) / 40, t1 = (k * 4 + q + 1.06) / 40; cs.push(A.hu([Math.sin(t0 * 21) * 2.8, 0.6, t0 * LA], [Math.sin(t1 * 21) * 2.8, 0.6, t1 * LA], 6.4)); } A.masa(cs, { mat: CA, suave: 2, tono: 0.02 }); }
    for (let k = 0; k < 40; k++) { const t = (k + 0.5) / 40, x = Math.sin(t * 21) * 2.8, w = t * LA; if (a.r() < 0.07) continue; A.poli([[x - 6.2, 4.4, w], [x + 6.2, 4.4, w], [x, 7, w - 6], [x, 7, w + 6], [x, 10, w], [x - 3, 8, w], [x + 3, 8, w]], { mat: [TU, CR, RJ, CR][k % 4], tono: 0.02 + z(0.07) }); } sierpe(F.sub(s * (AN / 2 + 9), UB + 13, 0).esc(1.42)); }
  // la sangre que baja del altar del medio: por el centro, gastada, con lo que se abrió a los lados
  for (let k = 1; k < 21; k++) { const w = k * HE, u = pend(w), b = 5 + a.r() * 5 + (k > 16 ? 6 : 0), x = Math.sin(k * 0.9) * 2.4; F.caja(x, u - 5, w + HE - 0.7, b * 2, 9, 0.7, { mat: 'sangre', tono: -0.12 + z(0.08) }); F.caja(x + z(2), u + 0.3, w + 0.4, b * 1.5, 0.9, HE - 0.6, { mat: 'sangre', tono: -0.2 + z(0.1) }); if (a.r() < 0.4) F.caja(x + z(16), u + 0.2, w + 2, 2 + a.r() * 2, 0.8, HE - 3, { mat: 'sangre', tono: -0.26 }); }
  { const w = 21 * HE, u = pend(w), C = F.sub(0, u + 4, w - 2); bloque(C, 0, 0, 0, 46, 30, 13, { mat: LI, b: 1, j: 0.5 }); C.caja(0, 0, 13, 52, 34, 4, { mat: PI, tono: 0.05 }); for (let q = 0; q < 4; q++) calavera(C.sub(-16.5 + q * 11, 13.6, 1.6, 90), 4.6, CR, true, z(0.08)); C.cil(0, 0, 17, 9, 6, { mat: HO, r1: 13, tono: 0.2 }); C.elip(0, 0, 23, 11, 11, 1.8, { mat: 'ext_carbon' }); for (let q = 0; q < 4; q++) llama(C, z(5), z(4), 23, 4.4, 17 + a.r() * 6, f, 4, 40 + q); for (const s of [-1, 1]) { C.elip(s * 18, 4, 17.6, 5, 5, 1.4, { mat: 'sangre', tono: -0.1 }); C.cil(s * 21, -6, 17, 2.4, 9, { mat: 'cera', tono: -0.4 }); } }
  for (let k = 0; k < 15; k++) { const q = 2 + Math.floor(a.r() * 18), w = (q + 1) * HE, u = pend(q * HE) - 5, x = (a.r() < 0.5 ? -1 : 1) * (22 + a.r() * 42); if (k % 3 === 0) calavera(F.sub(x, u, w - 0.4, 90 + z(40)), 3.4, HU, true, -0.12); else if (k % 3 === 1) { F.cil(x, u, w - 0.4, 2.8, 2.4, { mat: 'des2_barro', r1: 3.8 }); F.elip(x, u, w + 1.8, 2.9, 2.9, 0.6, { mat: 'sangre' }); } else helecho(F, x, u, w - 0.4, 7, 5); }
  // los braseros de las gradas, a los lados de la escalinata
  for (const [i, xs] of [[0, [-1, 1]], [2, [-1, 1]], [4, [-1, 1]]] as [number, number[]][]) for (const s of xs) { const x = s * (AN / 2 + 35), u = fr(i) - 11, w = (i + 1) * H; F.cil(x, u, w, 6, 4, { mat: LI, r1: 4 }); F.cil(x, u, w + 4, 3.4, 7, { mat: HO, r1: 5, tono: 0.2 }); F.cil(x, u, w + 11, 5, 5, { mat: HO, r1: 8.6, tono: 0.25 }); F.elip(x, u, w + 16, 7.4, 7.4, 1.4, { mat: 'ext_carbon' }); for (let k = 0; k < 3; k++) llama(F, x + z(3), u + z(3), w + 16, 3.6, 13 + a.r() * 5, f, 4, i * 3 + k + (s > 0 ? 5 : 0)); }
  santuario(F.sub(0, UC + 4, ZT), f, late); cabeza(F, 196, late); { const n0 = F.ps.length; umbral(F.sub(0, 196, 0)); for (let k = n0; k < F.ps.length; k++) (F.ps[k] as unknown as { solo: string }).solo = 'medio'; } matapalo(F, { fr, wi, H, PA });
  return { der: { c: [0, 214, 60] as V3, r: 80 + late * 12, color: '#40ff90' }, izq: { c: [0, 214, 60] as V3, r: 80 + late * 12, color: '#40ff90' }, medio: { c: [0, 214, 60] as V3, r: 80 + late * 12, color: '#40ff90' }, atras: { c: [0, -80, 372] as V3, r: 84 + late * 12, color: '#ff9a40' } };
}

// ================================================================== la puerta: la cabeza de la serpiente de plumas
function cabeza(F: G, u0: number, late: number) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, c = F.sub(0, u0, 0), DOS = [-1, 1];
  // lo que la sostiene: el cuerpo de piedra al pie de la escalinata, con su cornisa
  c.caja(0, -34, 0, 152, 46, 128, { mat: PI }); c.caja(0, -34, 128, 158, 50, 6, { mat: LI, tono: 0.05 }); c.caja(0, -34, 134, 146, 44, 8, { mat: PI, tono: 0.03 });
  // la cabeza: el cráneo ancho, el hocico que asoma, los carrillos que bajan al piso y hacen las jambas
  { const cs: Comp[] = [c.bu([0, -6, 142], [62, 36, 31]), c.bu([0, 22, 129], [45, 28, 21]), c.bu([0, 44, 124], [30, 19, 15])]; for (const s of DOS) cs.push(c.bu([s * 46, 14, 126], [21, 21, 18]), c.bu([s * 28, 34, 109], [17, 18, 13]), c.hu([s * 49, 9, 120], [s * 53, 11, 62], 20, 16), c.hu([s * 53, 11, 62], [s * 53, 16, 2], 16, 20)); c.masa(cs, { mat: CA, suave: 7, tono: 0.02 }); }
  // las fauces
  c.caja(0, 0, 3, 66, 110, 78, { mat: CA, resta: true }); c.elip(0, 0, 80, 32, 56, 17, { mat: CA, resta: true });
  // la garganta: costilla tras costilla, cada vez más hondo, y la luz de jade que sube de abajo
  c.caja(0, -50, 0, 70, 4, 108, { mat: LU, tono: -0.8 }); for (let q = 0; q < 11; q++) c.elip(z(1.6), -47 + q * 0.5, 2 + z(2), 24 - q * 2, 0.5, 44 - q * 3.9 + z(3), { mat: LU, tono: -0.76 + q * 0.055 + late * 0.05 });
  // (lo que cuelga y lo que brota ahí adentro, a contraluz: sin eso el fondo se lee como una ventana cuadrada)
  for (let k = 0; k < 11; k++) { const x = -20 + k * 4 + z(1.2), l = 13 + a.r() * 15 - Math.abs(x) * 0.12; c.palo([x, -34 + z(2), 63 + Math.abs(x) * -0.2], [x + z(2), -33, 63 - l], 2.8, { mat: HO, r1: 0.4, tono: 0.05 }); } for (const s of DOS) for (let k = 0; k < 6; k++) c.palo([s * 21, -33, 8 + k * 9], [s * (9 + a.r() * 5 + k * 0.6), -33, 4 + k * 9], 2.7, { mat: HO, r1: 0.4, tono: 0.05 }); for (let k = 0; k < 7; k++) c.palo([-15 + k * 5, -32, 0], [-15 + k * 5 + z(2), -32, 7 + a.r() * 9], 2.4, { mat: HO, r1: 0.5, tono: 0.02 }); for (let k = 0; k < 3; k++) calavera(c.sub(-13 + k * 13, -24, 2, 90 + z(30)), 4.4, HO, true, 0.1);
  for (let k = 0; k < 4; k++) { const y = 4 - k * 12, r = 30 - k * 4.4, h = 80 - k * 8, cs: Comp[] = []; let p: V3 = [-r, y, 0]; for (let q = 1; q <= 10; q++) { const t = q / 10, e: V3 = t < 0.3 ? [-r, y, (t / 0.3) * h * 0.8] : t > 0.7 ? [r, y, ((1 - t) / 0.3) * h * 0.8] : [-Math.cos(((t - 0.3) / 0.4) * Math.PI) * r, y, h * 0.8 + Math.sin(((t - 0.3) / 0.4) * Math.PI) * h * 0.26]; cs.push(c.hu(p, e, 3.4, 3.4)); p = e; } c.masa(cs, { mat: k % 2 ? CA : RJ, suave: 1.4, tono: -0.1 - k * 0.08 }); }
  for (let k = 0; k < 6; k++) c.caja(0, -4 - k * 7, 5 - k * 2.4, 60 - k * 3, 7.4, 2.6, { mat: LI, tono: -0.16 - k * 0.07 });
  // el labio pintado que rodea la boca, la mandíbula en el umbral y la lengua que sale partida como una alfombra
  for (const s of DOS) c.masa([c.hu([s * 38, 30, 4], [s * 38, 30, 66], 5, 5.6), c.hu([s * 38, 30, 66], [s * 32, 41, 92], 5.6, 6.4), c.hu([s * 32, 41, 92], [s * 17, 55, 106], 6.4, 7), c.hu([s * 17, 55, 106], [0, 60, 109], 7, 7.2)], { mat: RJ, suave: 2.4, tono: 0.04 });
  for (const s of DOS) c.masa([c.hu([s * 52, 24, 4], [s * 49, 46, 4], 10, 9), c.hu([s * 49, 46, 4], [s * 38, 61, 3], 9, 7.4), c.hu([s * 38, 61, 3], [s * 25, 69, 1], 7.4, 4)], { mat: CA, suave: 3, tono: 0.02 });
  c.poli([[-11, -14, 5.4], [11, -14, 5.4], [-12.5, 78, 1.8], [12.5, 78, 1.8], [-11, -14, 7.6], [11, -14, 7.6], [-11, 78, 4], [11, 78, 4], [0, 30, 6.4]], { mat: RJ, tono: -0.24 }); c.palo([0, -10, 7.4], [0, 80, 4.2], 1.1, { mat: HO, tono: -0.1 }); for (const s of DOS) c.poli([[0, 77, 1], [s * 12.5, 77, 1], [0, 84, 1], [s * 20, 98, 0.8], [0, 77, 4], [s * 11, 77, 4], [s * 4, 86, 3.2], [s * 17, 96, 1.6]], { mat: RJ, tono: -0.2 });
  // los dientes: los dos colmillos que cuelgan, los del labio, los de los lados y los que suben de la mandíbula
  const diente = (p: V3, L: number, r: number, dir: V3, corva = 0, tono = 0) => { let q = p; const n = L > 20 ? 5 : 3; for (let k = 1; k <= n; k++) { const t = k / n, e: V3 = [p[0] + dir[0] * L * t, p[1] + dir[1] * L * t - corva * t * t * L * 0.24, p[2] + dir[2] * L * t]; c.palo(q, e, r * (1 - ((k - 1) / n) * 0.86), { mat: HU, r1: r * (1 - (k / n) * 0.86), tono: 0.04 + tono }); q = e; } };
  for (const s of DOS) { diente([s * 23, 52, 104], 42, 5.4, [-s * 0.06, 0.12, -1], 1); diente([s * 11.5, 57, 105], 12, 2.9, [0, 0.05, -1]); diente([s * 33, 41, 90], 18, 3.4, [-s * 0.3, 0.05, -1]); for (const w of [72, 55, 38]) diente([s * 37, 30, w], 10, 2.8, [-s, 0.1, -0.36], 0, -0.06); diente([s * 48, 46, 9], 28, 4.7, [-s * 0.05, 0.05, 1], 0.6); diente([s * 41, 57, 8], 16, 3.4, [0, 0.1, 1]); diente([s * 32, 65, 5], 10, 2.7, [0, 0.1, 1]); } diente([0, 59, 104], 9, 2.4, [0, 0, -1]);
  // el lomo del hocico, las narices con su aro y el disco de jade que le cuelga
  c.masa([c.hu([0, 6, 168], [0, 34, 149], 9, 8.4), c.hu([0, 34, 149], [0, 56, 136], 8.4, 6.6)], { mat: CA, suave: 3, tono: 0.06 }); for (const s of DOS) { c.masa([c.hu([s * 6, 60, 133], [s * 14, 58, 133], 3.4, 3.6), c.hu([s * 14, 58, 133], [s * 18, 55, 126], 3.6, 3)], { mat: CA, suave: 1.6, tono: 0.09 }); c.elip(s * 11, 61, 127, 4.6, 4, 3.8, { mat: NG }); } c.cil(0, 65, 116, 7.6, 3.4, { mat: OR, eje: [0, 1, 0], tono: 0.02 }); c.cil(0, 68, 116, 5.6, 1.6, { mat: J, eje: [0, 1, 0], tono: 0.06 }); c.cil(0, 69.4, 116, 1.8, 1, { mat: NG, eje: [0, 1, 0] });
  // los ojos, hondos bajo la ceja: jade que alumbra, el aro de oro y la rendija
  for (const s of DOS) {
    c.elip(s * 36, 36, 143, 16.4, 13, 11.4, { mat: CA, resta: true }); c.elip(s * 36, 25, 143, 14.4, 6.6, 9.8, { mat: LU, tono: -0.2 + late * 0.12 }); c.elip(s * 35, 29.4, 142.6, 9.4, 4, 6.6, { mat: LU, tono: 0.04 + late * 0.12 }); c.elip(s * 34, 32.6, 142.6, 2.1, 2.2, 8.2, { mat: NG });
    { let p: V3 | null = null; for (let k = 0; k <= 18; k++) { const t = (k / 18) * TAU, e: V3 = [s * 36 + Math.cos(t) * 15.4, 30.4 - Math.abs(Math.cos(t)) * 3, 143 + Math.sin(t) * 10.6]; if (p) c.palo(p, e, 1.5, { mat: OR, tono: 0.08 }); p = e; } }
    // la ceja en cresta, que baja hacia el hocico (la mirada torva), y la voluta de afuera
    c.masa([c.hu([s * 9, 46, 148], [s * 23, 43, 154], 5, 7.6), c.hu([s * 23, 43, 154], [s * 44, 33, 160], 7.6, 7.2), c.hu([s * 44, 33, 160], [s * 64, 13, 156], 7.2, 5)], { mat: TU, suave: 3, tono: 0.05 }); c.masa([c.hu([s * 14, 41, 160], [s * 42, 30, 168], 2.4, 3.2), c.hu([s * 42, 30, 168], [s * 62, 10, 165], 3.2, 2.4)], { mat: CR, suave: 1, tono: 0.06 });
    { let p: V3 | null = null; for (let k = 0; k <= 15; k++) { const t = -0.6 + k * 0.5, r = 13.6 - k * 0.82, e: V3 = [s * (70 + Math.cos(t) * r), 13, 150 + Math.sin(t) * r]; if (p) c.palo(p, e, 3.6 - k * 0.12, { mat: TU, tono: 0.08 }); p = e; } }
    // la orejera: el disco de jade con su aro, y el colgante de cuentas con la borla
    { const E = c.sub(s * 77, 20, 106); E.cil(0, -3, 0, 17, 7, { mat: LI, eje: [0, 1, 0], tono: 0.05 }); E.cil(0, 3, 0, 14.6, 3, { mat: TU, eje: [0, 1, 0], tono: 0.06 }); let p: V3 | null = null; for (let k = 0; k <= 20; k++) { const t = (k / 20) * TAU, e: V3 = [Math.cos(t) * 15.4, 5, Math.sin(t) * 15.4]; if (p) E.palo(p, e, 1.8, { mat: OR, tono: 0.06 }); p = e; } E.cil(0, 5, 0, 8, 2.6, { mat: J, eje: [0, 1, 0], tono: 0.06 }); E.elip(0, 8.6, 0, 3.6, 2.4, 3.6, { mat: OR, tono: 0.12 }); for (let k = 0; k < 4; k++) E.elip(0, 6, -19 - k * 6, 3.6, 3.4, 3.2, { mat: k % 2 ? OR : J, tono: 0.04 }); for (const e of [-1, 0, 1]) pluma(E.sub(0, 5, -40), Math.PI + e * 0.2, 0, 24, 4.4, e ? 0 : 1.4, e ? RJ : TU, { tono: 0.04 }); }
  }
  // la piedra de la frente, engastada en oro, donde se juntan las dos cejas
  c.poli([[-9, 40, 153], [9, 40, 153], [0, 34, 168], [0, 46, 139], [-7.4, 45, 153], [7.4, 45, 153], [0, 40, 165], [0, 50, 142]], { mat: OR, tono: 0.06 }); c.poli([[-5.6, 45, 153], [5.6, 45, 153], [0, 41, 162], [0, 49, 144.6], [0, 49.6, 153]], { mat: LU, tono: -0.3 + late * 0.12 });
  // las escamas: en la frente y en los carrillos, a tresbolillo
  for (let r = 0; r < 5; r++) for (let k = -5; k <= 5; k++) { const x = k * 11 + (r % 2) * 5.5, y = -24 + r * 9, q = 1 - (x / 62) ** 2 - ((y + 6) / 36) ** 2; if (q < 0.12 || (Math.abs(x) < 8 && y > -4) || a.r() < 0.06) continue; c.elip(x, y, 142 + 31 * Math.sqrt(q) + 0.4, 5.6, 4.8, 2.6, { mat: (k + r) % 3 ? CA : TU, tono: 0.08 + z(0.07) }); }
  for (const s of DOS) for (let r = 0; r < 9; r++) for (let k = 0; k < 3; k++) { const x = 45 + k * 9 + (r % 2) * 4.5, w = 12 + r * 10.4, d = x - 53; if (Math.abs(d) > 15 || a.r() < 0.07) continue; c.elip(s * x, 11.5 + Math.sqrt(Math.max(0, 17.4 * 17.4 - d * d)), w, 4.9, 2.4, 5.6, { mat: (k + r) % 4 ? CA : TU, tono: 0.06 + z(0.08) }); }
  // el penacho: tres filas abiertas en abanico, echadas hacia atrás
  { const P = c.sub(0, -22, 146, 0, 27), G1 = 1.5; for (let k = 0; k < 17; k++) { const t = -G1 + (k / 16) * G1 * 2; if (k === 3 || k === 13) { pluma(P, t, 42, 44, 9, -11, TU, { tono: -0.04 }); continue; } pluma(P, t, 42, 104 - Math.abs(t) * 17 + z(4), 9.8, -11 + z(0.6), k % 2 ? J : TU, { ojo: true, barbas: 4, tono: z(0.05), cae: t * 6 }); } for (let k = 0; k < 16; k++) { const t = -G1 + ((k + 0.5) / 16) * G1 * 2; if (k === 10) continue; pluma(P, t, 40, 66 - Math.abs(t) * 8 + z(3), 8.6, -3 + z(0.5), k % 2 ? CR : RJ, { barbas: 3, tono: 0.04 + z(0.06), cae: t * 3 }); } for (let k = 0; k < 17; k++) pluma(P, -G1 + (k / 16) * G1 * 2, 36, 36, 7.2, 5, k % 2 ? TU : J, { tono: 0.06 + z(0.05) }); let p: V3 | null = null; for (let k = 0; k <= 30; k++) { const t = -G1 - 0.06 + (k / 30) * (G1 * 2 + 0.12), e: V3 = [Math.sin(t) * 40, 8, Math.cos(t) * 40]; if (p) P.palo(p, e, 4, { mat: k % 3 ? OR : J, tono: 0.04 }); p = e; } }
  // lo que le hizo la selva: el musgo en lo que mira arriba, los bejucos que le cuelgan sobre una ceja, la rajadura
  for (let k = 0; k < 16; k++) { const x = z(58), y = -30 + a.r() * 26; c.elip(x, y, 142 + 31 * Math.sqrt(Math.max(0, 1 - (x / 62) ** 2 - ((y + 6) / 36) ** 2)) + 1, 5 + a.r() * 7, 4 + a.r() * 3, 2, { mat: MU, tono: z(0.1) }); } for (const [x, y, w, L] of [[44, 34, 166, 46], [53, 28, 163, 78], [-66, 16, 160, 40], [62, 20, 160, 30]] as number[][]) bejuco(c, [x, y, w], L, 1.1); for (let k = 0; k < 5; k++) helecho(c, (k % 2 ? 1 : -1) * (60 + a.r() * 14), -20 + z(8), 140, 11);
  { let p: V3 = [-22, 47, 146]; for (const e of [[-27, 45, 140], [-24, 48, 133], [-31, 46, 126], [-29, 47, 119]] as V3[]) { c.palo(p, e, 0.9, { mat: NG }); p = e; } }
}
/** Las ofrendas del umbral: las velas y los cráneos (las dibuja un solo pedazo: sus llamas van una vez). */
function umbral(c: G) {
  const a = c.a, z = (d: number) => (a.r() - 0.5) * 2 * d;
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const x = s * (64 + z(9)), y = 44 + k * 7 + z(3), h = 5 + a.r() * 7; c.cil(x, y, 0, 1.7, h, { mat: 'cera', tono: -0.4 }); llama(c, x, y, h, 1, 3, 0, 4, k); } for (let k = 0; k < 5; k++) calavera(c.sub((k % 2 ? 1 : -1) * (56 + z(8)), 74 + z(8), 0, 90 + z(50)), 3.6, HU, k % 2 === 0, -0.14);
}

// ================================================================== la cima: el santuario del fuego y su cresta calada
function santuario(T: G, f: number, late: number) {
  const a = T.a, z = (d: number) => (a.r() - 0.5) * 2 * d, DOS = [-1, 1];
  bloque(T, 0, -4, 0, 136, 70, 9, { mat: PI, b: 1, j: 0.6 }); T.caja(0, -8, 9, 122, 56, 48, { mat: PI, tono: 0.02 });
  // las tres puertas con el fuego de adentro, las columnas de sierpe entre ellas
  for (const x of [-37, 0, 37]) { T.caja(x, 14, 9, 24, 26, 37, { mat: PI, resta: true }); T.caja(x, 1.6, 9, 24, 1, 37, { mat: FU, tono: -0.62 }); for (let q = 0; q < 6; q++) T.elip(x, 2.4 + q * 0.4, 13 - q * 0.4, 13 - q * 1.7, 0.4, 32 - q * 4.8, { mat: FU, tono: -0.52 + q * 0.12 + late * 0.05 }); llama(T, x + z(3), 12, 9, 4.6, 19 + a.r() * 5, f, 4, 7 + x); }
  for (const x of [-56, -18.5, 18.5, 56]) { T.cil(x, 21, 9, 7.4, 4, { mat: LI, r1: 6.4 }); T.cil(x, 21, 13, 5.8, 28, { mat: CA, r1: 5.4 }); for (let k = 0; k < 6; k++) for (let q = 0; q < 5; q++) { const t = 0.3 + (q / 4) * 2.5 + (k % 2) * 0.3; T.elip(x + Math.cos(t) * 5.6, 21 + Math.sin(t) * 5.6, 16 + k * 4.4, 1.9, 1.5, 2.3, { mat: (q + k) % 3 ? CA : TU, tono: 0.08 }); } T.cil(x, 21, 41, 6, 6, { mat: LI, r1: 9, tono: 0.05 }); }
  // el dintel y el friso de cráneos, con las narices ganchudas en las esquinas
  T.caja(0, 0, 46, 134, 60, 5, { mat: LI, tono: 0.06 }); T.caja(0, -2, 51, 126, 58, 13, { mat: RJ, tono: -0.06 }); for (let k = 0; k < 9; k++) calavera(T.sub(-52 + k * 13, 27, 52, 90), 5, CR, true, z(0.07)); T.caja(0, 0, 64, 138, 62, 5, { mat: LI, tono: 0.08 });
  for (const s of DOS) { let p: V3 = [s * 63, 30, 54]; for (const e of [[s * 70, 33, 57], [s * 74, 34, 63], [s * 72, 34, 69]] as V3[]) { T.palo(p, e, 4, { mat: TU, r1: 3, tono: 0.06 }); p = e; } }
  // el techo en talud con su greca y la cresta: cuatro pisos calados, con la cara del dios y su abanico de plumas en el medio
  tronco(T, 0, -4, 69, 91, 124, 52, 98, 34, { mat: PI, tono: 0.03 }); for (let k = 0; k < 8; k++) { const x = -45 + k * 12.8; for (let q = 0; q < 3; q++) T.caja(x + q * 3, 20.4 - (5 + q * 4) * 0.42, 72 + q * 4, 3, 1.4, 8 - q * 0, { mat: k % 2 ? CR : TU, tono: z(0.06) }); }
  for (let t = 0; t < 4; t++) { const w = 96 - t * 13, z0 = 91 + t * 23, n = 7 - t; T.caja(0, -6, z0 + 18, w + 5, 13, 5, { mat: LI, tono: 0.07 }); for (let k = 0; k <= n; k++) { if (t === 3 && k === n) continue; T.caja(-w / 2 + 4 + (k / n) * (w - 8), -6, z0, 6.4, 9, 18.4, { mat: k % 2 ? PI : CA, tono: 0.04 + z(0.08) }); } for (let k = 0; k < n; k++) if (a.r() < 0.6) T.caja(-w / 2 + 4 + ((k + 0.5) / n) * (w - 8), -2, z0 + 15, 5, 2, 3, { mat: RJ, tono: 0.05 }); }
  for (let k = 0; k < 5; k++) { if (k === 4) continue; T.poli([[-24 + k * 12 - 4.6, -11, 183], [-24 + k * 12 + 4.6, -11, 183], [-24 + k * 12 - 4.6, -1, 183], [-24 + k * 12 + 4.6, -1, 183], [-24 + k * 12 - 2.4, -6, 194], [-24 + k * 12 + 2.4, -6, 194]], { mat: PI, tono: 0.06 }); }
  { const C = T.sub(0, 4, 132); for (let k = 0; k < 13; k++) { const t = -1.75 + (k / 12) * 3.5; pluma(C.sub(0, -1, 0), t, 15, 33 - Math.abs(t) * 3, 5.4, 0, [TU, RJ, J][k % 3], { barbas: 2, tono: 0.04 + z(0.06) }); } C.masa([C.bu([0, 3, 0], [15, 7, 15]), C.bu([0, 8, -7], [11, 5, 6]), C.bu([0, 8, 7], [13, 4, 4])], { mat: CA, suave: 2.6, tono: 0.08 }); for (const s of DOS) { C.elip(s * 6, 10.4, 2.4, 4, 2, 2.8, { mat: LU, tono: -0.06 + late * 0.12 }); C.palo([s * 4, 12, -8], [s * 4.4, 13, -17], 1.7, { mat: HU, r1: 0.4 }); C.cil(s * 17, 4, 0, 5, 3, { mat: OR, eje: [0, 1, 0] }); } C.elip(0, 12, -8, 6, 1.6, 2, { mat: NG }); }
  // los dos fuegos grandes de la cima, los tambores de la llamada y la empalizada de cráneos
  for (const s of DOS) { const x = s * 78, u = 36; T.cil(x, u, 0, 9, 6, { mat: LI, r1: 7 }); T.cil(x, u, 6, 4.6, 9, { mat: HO, r1: 7, tono: 0.2 }); T.cil(x, u, 15, 7, 7, { mat: HO, r1: 12, tono: 0.25 }); T.elip(x, u, 22, 10.6, 10.6, 1.8, { mat: 'ext_carbon' }); for (let k = 0; k < 4; k++) llama(T, x + z(5), u + z(5), 22, 5, 21 + a.r() * 7, f, 4, k + 20 + s); }
  for (const [x, u, r, h] of [[-47, 38, 9, 22], [-30, 42, 6.4, 14], [48, 40, 7.6, 17]] as number[][]) { T.cil(x, u, 0, r * 0.84, h, { mat: 'hit_huehuetl', r1: r }); T.cil(x, u, h * 0.6, r * 0.96, h * 0.14, { mat: RJ }); T.cil(x, u, h, r * 1.05, 1.4, { mat: 'cuero' }); T.elip(x, u, h + 1.2, r, r, 0.8, { mat: 'cuero', tono: 0.1 }); }
  for (let k = 0; k < 9; k++) helecho(T, z(66), -40 + a.r() * 20, 64 + (k % 3) * 2, 10); for (let k = 0; k < 6; k++) bejuco(T, [(k % 2 ? 1 : -1) * (30 + a.r() * 34), 31, 68], 18 + a.r() * 26); musgo(T, -58, 58, -28, 26, 69.4, 12);
}

// ================================================================== el matapalo: la ceiba que creció en la esquina y derrama las raíces por las gradas
function matapalo(F: G, q: { fr: (i: number) => number; wi: (i: number) => number; H: number; PA: number }) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, { fr, H } = q, NI = 3, B: V3 = [146, fr(NI) + 6, NI * H];
  /** El perfil de la pirámide desde la grada `NI` hasta el piso: por la huella, por el canto y por la cara. */
  const perfil: [number, number][] = []; for (let i = NI - 1; i >= 0; i--) { const y = fr(i), w = (i + 1) * H; perfil.push([y - 9, w + 4], [y + 3.4, w + 0.5], [y + 4.6, w - 11], [y - 1, w - 26], [y + 2.6, w - 40], [y + 5, w - H + 5]); } perfil.push([fr(0) + 15, 2], [fr(0) + 30, 0.6], [fr(0) + 46, -2]);
  const raiz = (x0: number, dx: number, r0: number, hasta: number, mece: number) => { const cs: Comp[] = []; let p: V3 = [B[0] + x0 * 0.4, B[1] - 4, B[2] + 26], x = B[0] + x0; const fase = a.r() * TAU; const n = Math.min(perfil.length, hasta); for (let k = 0; k < n; k++) { x += dx * (0.5 + a.r()) + Math.sin(k * 0.9 + fase) * mece; const [y, w] = perfil[k], e: V3 = [x, y + r0 * 0.2, w], r = (t: number) => r0 * (1 - (t / perfil.length) * 0.72); cs.push(F.hu(p, e, r(k), r(k + 1))); if (a.r() < 0.24 && k > 2 && k < n - 2) { const l = 8 + a.r() * 10, sg = a.r() < 0.5 ? -1 : 1, nx = perfil[Math.min(n - 1, k + 2)]; cs.push(F.hu(e, [x + sg * l, nx[0], nx[1]], r(k) * 0.55, r(k) * 0.3)); } p = e; } for (let k = 0; k < cs.length; k += 5) F.masa(cs.slice(Math.max(0, k - 1), k + 5), { mat: RZ, suave: 2.2, tono: z(0.06) }); };
  // las raíces: unas gruesas que se abren, otras finas que se cuelan, dos que rompen la alfarda y cruzan los peldaños
  for (const [x0, dx, r0, hasta, m] of [[-26, -1.9, 7.6, 99, 2.4], [-17, -0.5, 9.6, 99, 2], [-7, 0.2, 8.4, 99, 2.6], [3, 0.7, 10.6, 99, 1.8], [12, 1.3, 8, 99, 2.2], [20, 2, 9.4, 99, 2], [27, 2.9, 6.6, 99, 2.6], [-33, -3.4, 5.4, 13, 2.8], [-12, -1.2, 4.6, 99, 3.4], [8, 0.1, 4.8, 99, 3.6], [17, 0.9, 4, 14, 3.2], [-22, 0.8, 4, 12, 3]] as number[][]) raiz(x0, dx, r0, hasta, m);
  for (const [w0, w1, r0] of [[132, 96, 5.4], [88, 58, 4]] as number[][]) { const cs: Comp[] = []; let p: V3 = [B[0] - 30, B[1] + 2, w0 + 14]; for (let k = 1; k <= 7; k++) { const t = k / 7, w = w0 + (w1 - w0) * t, x = B[0] - 34 - t * 74 + z(2), u = x < 82 ? 186 - (w / 336) * 256 + 4 : Math.min(fr(Math.max(0, Math.ceil(w / H) - 1)) + 5, 186 - (w / 336) * 256), e: V3 = [x, u, w + Math.sin(t * 9) * 3]; cs.push(F.hu(p, e, r0 * (1 - t * 0.6), r0 * (1 - t * 0.7))); p = e; } F.masa(cs, { mat: RZ, suave: 2 }); }
  // el tronco: un haz de raíces que subieron abrazadas, con sus contrafuertes y los huecos oscuros entre una y otra
  { const T: V3 = [B[0] + 8, B[1] - 14, B[2] + 176]; F.masa([F.hu([B[0], B[1] - 4, B[2] - 2], [B[0] + 2, B[1] - 7, B[2] + 60], 25, 18), F.hu([B[0] + 2, B[1] - 7, B[2] + 60], T, 18, 12)], { mat: HO, suave: 4, tono: 0.05 }); for (let k = 0; k < 13; k++) { const g0 = (k / 13) * TAU, cs: Comp[] = []; let p: V3 | null = null; for (let s = 0; s <= 8; s++) { const t = s / 8, g1 = g0 + t * 1.5 + Math.sin(t * 6 + k) * 0.18, r = 26 * (1 - t) ** 1.6 + 12.6 + Math.sin(t * 5 + k * 2) * 1.2, e: V3 = [B[0] + t * 8 + Math.cos(g1) * r, B[1] - 4 - t * 10 + Math.sin(g1) * r * 0.9, B[2] - 2 + t * 178]; if (p) cs.push(F.hu(p, e, 6.6 - t * 2.4, 6.4 - t * 2.4)); p = e; } F.masa(cs, { mat: RZ, suave: 1.6, tono: z(0.09) }); }
    // las ramas, abiertas en sombrilla, y la copa por pisos: entre ramo y ramo se ve el cielo
    const br: Comp[] = [], ram: V3[][] = []; for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU + 0.2 + z(0.14); ram.push(ramaM(F, br, [T[0], T[1], T[2] - 20 + (i % 3) * 9], [Math.cos(t), Math.sin(t) * 0.74, 0.46], 96 + a.r() * 26, 9, 2.8, 5, 0.3, 0.12)); } for (let i = 0; i < br.length; i += 5) F.masa(br.slice(i, i + 5), { mat: RZ, suave: 2.6, tono: -0.02 });
    for (const r of ram) for (let k = 2; k < r.length; k++) for (let s = 0; s < (k === r.length - 1 ? 3 : 2); s++) { const p = r[k]; racimo(F, [p[0] + z(18), p[1] + z(12), p[2] + 5 + z(6)], 17 + a.r() * 8, a.r() < 0.5 ? H1 : H2, -0.07 + (p[2] - T[2]) * 0.0022); }
    for (let i = 0; i < 17; i++) { const t = a.r() * TAU, d = Math.sqrt(a.r()) * 78; racimo(F, [T[0] + Math.cos(t) * d, T[1] + Math.sin(t) * d * 0.72, T[2] + 50 - d * 0.2 + z(5)], 19 + a.r() * 7, a.r() < 0.4 ? H1 : H2, 0.09); }
    for (let i = 0; i < 15; i++) { const r = ram[i % 9], p = r[2 + (i % 3)]; bejuco(F, [p[0] + z(6), p[1] + 5, p[2]], 46 + a.r() * 86); } }
  // lo que creció al pie de las raíces
  for (let k = 0; k < 12; k++) helecho(F, B[0] - 60 + a.r() * 120, fr(0) + 12 + a.r() * 34, 0, 13 + a.r() * 10, 8); for (let k = 0; k < 9; k++) bloque(F, B[0] - 50 + a.r() * 100, fr(0) + 10 + a.r() * 30, 0, 9 + a.r() * 11, 8 + a.r() * 8, 6 + a.r() * 7, { mat: PI, giro: a.r() * 90, incl: z(26), b: 1.1, j: 1.1, tono: z(0.1) });
}
