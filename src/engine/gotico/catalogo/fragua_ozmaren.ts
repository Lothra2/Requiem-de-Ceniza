import type { V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido, type Comp } from '../render';
import { G, bloque, calavera, llama } from '../kit_muerte';
import { aro } from './monumentos_kit2';

/**
 * (25 dic 2026) La Fragua de Ozmaren, esculpida de nuevo. La de noviembre era un cono de prismas iguales (se leía como piezas de encastre) con dos cintas naranjas planas y una boca chica. El canon sigue (ver
 * monumento_fragua.ts): un volcán de columnas de basalto, la brasa clavada en el cráter y dos coladas que bajan. Ahora las columnas son celdas de verdad (cada una con sus vecinas, de cuatro a ocho caras) que
 * suben inclinadas y se quiebran a distinta altura, la lava son hilos trenzados con su costra, y de la falda sale el ídolo de hierro que los suyos le levantaron a Ozmaren: los cuernos rugosos, los hombros
 * en llamas y las costillas con la brasa adentro que se le ven al jefe. Se entra por el horno que lleva en el pecho; en las palmas junta el metal que chorrea.
 *
 * Mira a la cámara. Marco F: +x a la derecha, +y hacia la cámara, z arriba.
 */
const TAU = Math.PI * 2, M = MATERIALES;
type P2 = [number, number];
const frac = (x: number) => x - Math.floor(x);
M.fo_basalto = {
  rampa: ['#060606', '#0f0e0f', '#1a1819', '#282526', '#393535', '#4d4746', '#635c59', '#7c746e', '#978e86'], ruido: 0.18, escala: 0.3,
  patron: (p, n) => (n[2] > 0.6 ? -0.14 + (ruido(p[0] * 0.05, p[1] * 0.05, 4) - 0.5) * 0.36 + (ruido(p[0] * 0.3, p[1] * 0.3, 1) - 0.5) * 0.2 : (frac(p[2] / 24 + ruido(Math.floor(p[0] / 13) * 3.7, Math.floor(p[1] / 13) * 3.7, 2) * 5) < 0.06 ? -0.2 : 0) + (ruido(p[0] * 0.035, p[1] * 0.035, p[2] * 0.03) - 0.5) * 0.4 + (ruido(p[0] * 0.5, p[1] * 0.5, p[2] * 0.04) - 0.5) * 0.18),
};
M.fo_quemado = { rampa: ['#070302', '#120705', '#200d08', '#33150d', '#4a2013', '#66301c', '#85452a'], ruido: 0.34, escala: 0.22, patron: (p, n) => (n[2] > 0.6 ? -0.06 : 0) + (ruido(p[0] * 0.07, p[1] * 0.07, p[2] * 0.07) - 0.5) * 0.4 };
/** La roca que la lava calienta: parda abajo, roja donde la toca. */
M.fo_rescoldo = { rampa: ['#0a0403', '#180806', '#2a0e08', '#40160b', '#5c200e', '#7c2f13', '#9e441b', '#c06428'], ruido: 0.5, escala: 0.12, patron: (p, n) => (n[2] > 0.6 ? -0.16 : 0) + (ruido(p[0] * 0.09, p[1] * 0.09, p[2] * 0.05) - 0.5) * 0.6 };
M.fo_lava = { rampa: ['#1a0402', '#420a02', '#781603', '#b02b05', '#de520b', '#f9861a', '#ffbb45', '#ffe28c', '#fff7d4'], ruido: 0.36, escala: 0.09, emite: true };
M.fo_costra = { rampa: ['#060404', '#0f0a09', '#1b1311', '#2a1e1a', '#3c2c26', '#523d34', '#6c5346'], ruido: 0.5, escala: 0.3, patron: (p, n) => (n[2] > 0.6 ? 0.02 : -0.1) + (ruido(p[0] * 0.2, p[1] * 0.2, p[2] * 0.2) > 0.7 ? -0.16 : 0) };
const oxido = (p: V3) => (ruido(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) - 0.5) * 0.36 + (ruido(p[0] * 0.7, p[1] * 0.7, p[2] * 0.7) > 0.74 ? -0.07 : 0) + (ruido((p[0] - p[1]) * 0.26, (p[0] + p[1]) * 0.26, p[2] * 0.03) > 0.68 ? -0.13 : 0);
/** El hierro del ídolo: rojo de óxido y de calor, como la piel del jefe. */
M.fo_hierro = { rampa: ['#0a0403', '#190906', '#2d110b', '#461b11', '#632919', '#833b25', '#a45236', '#c4724e', '#e29d76'], ruido: 0.2, escala: 0.34, brillo: 0.4, patron: oxido };
/** El mismo hierro en chapas remachadas (las medidas dividen lo que se corre cada pieza del monumento: las juntas siguen de una a la otra). */
const PV = 33.941, PH = 22.627, chapas = (p: V3, n: V3) => {
  const v = (p[0] - p[1]) * 0.70711, w = n[2] > 0.74 ? (p[0] + p[1]) * 0.70711 : p[2], fila = Math.floor(w / PH), x = frac(v / PV + (fila & 1 ? 0.5 : 0)), dv = Math.min(x, 1 - x) * PV, y = frac(w / PH), dw = Math.min(y, 1 - y) * PH, d = Math.min(dv, dw);
  if (d < 0.85) return -0.4; const rem = Math.min(Math.hypot(dw - 4, (frac(v / 8.485) - 0.5) * 8.485), Math.hypot(dv - 4, (frac(w / 7.542) - 0.5) * 7.542)), tono = (ruido(Math.floor(v / PV + (fila & 1 ? 0.5 : 0)) * 5.3, fila * 5.3, 6) - 0.5) * 0.16;
  return oxido(p) * 0.8 + tono + (rem < 1.35 ? 0.26 : rem < 2.1 ? -0.12 : 0) + (d < 2 ? 0.07 : 0);
};
M.fo_chapa = { ...M.fo_hierro, patron: chapas };
/** El hierro negro de las chapas, los aros y las cadenas. */
M.fo_negro = { rampa: ['#050505', '#0d0c0c', '#181615', '#262220', '#37312d', '#4b433d', '#635950', '#81756a'], ruido: 0.2, escala: 0.4, brillo: 0.42, patron: oxido };
M.fo_bronce = { rampa: ['#140b04', '#28190a', '#402a11', '#5d3f1a', '#7c5725', '#9b7133', '#b98d47', '#d5ab62', '#edca8a'], ruido: 0.18, escala: 0.3, brillo: 0.6, patron: oxido };
M.fo_cuerno = { rampa: ['#0c0907', '#1b1611', '#2e261e', '#44392d', '#5c4e3e', '#776652', '#938169', '#b09e84', '#cbbb9f'], ruido: 0.26, escala: 0.4, patron: (p) => (ruido(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5) > 0.7 ? -0.18 : 0) + (ruido(p[0] * 0.09, p[1] * 0.09, p[2] * 0.09) - 0.5) * 0.36 };
const BA = 'fo_basalto', QU = 'fo_quemado', RE = 'fo_rescoldo', LA = 'fo_lava', CO = 'fo_costra', HI = 'fo_hierro', CH = 'fo_chapa', NE = 'fo_negro', BR = 'fo_bronce', CU = 'fo_cuerno', NG = 'negro';
const DOS = [-1, 1];

// ================================================================== el monte
const UC = -70, R = 214, CR = 46, ZC = 436;
/** Las columnas se juntan hacia arriba: cuánto se achica la planta a la altura z. */
const junta = (z: number) => 1 - 0.00098 * z;
/** El radio del monte a la altura z. */
const radio = (z: number) => CR + (R - CR) * Math.max(0, 1 - (z - 22) / (ZC - 22)) ** 1.14;
const altoDe = (rb: number) => { let z = ZC; while (z > 8 && radio(z) / junta(z) < rb) z -= 4; return z; };
/** El rumbo de cada colada a la altura z (serpentea). */
const rumbo = (k: number, z: number) => { const t = 0.32 + 0.52 * Math.min(1, z / 400) + Math.sin(z * 0.022 + k * 2.4) * 0.08 * Math.min(1, (ZC - z) / 90); return k ? Math.PI - t : t; };
/** El pedazo de plano que le toca a una columna: lo que queda más cerca de ella que de sus vecinas. */
function celda(p: P2, vec: P2[], L: number, aire: number): P2[] {
  let q: P2[] = [[p[0] - L, p[1] - L], [p[0] + L, p[1] - L], [p[0] + L, p[1] + L], [p[0] - L, p[1] + L]];
  for (const o of vec) {
    const dx = o[0] - p[0], dy = o[1] - p[1], d = Math.hypot(dx, dy); if (!d || d > L * 2.9) continue;
    const nx = dx / d, ny = dy / d, c = nx * (p[0] + o[0]) / 2 + ny * (p[1] + o[1]) / 2 - aire, s: P2[] = [];
    for (let i = 0; i < q.length; i++) { const A = q[i], B = q[(i + 1) % q.length], da = nx * A[0] + ny * A[1] - c, db = nx * B[0] + ny * B[1] - c; if (da <= 0) s.push(A); if (da < 0 !== db < 0) { const t = da / (da - db); s.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } }
    q = s; if (q.length < 3) return [];
  }
  return q;
}
function columna(F: G, q: P2[], z0: number, z1: number, o: { mat: string; tono: number; ix?: number; iy?: number }) {
  const cx = q.reduce((s, p) => s + p[0], 0) / q.length, cy = q.reduce((s, p) => s + p[1], 0) / q.length, ix = o.ix ?? 0, iy = o.iy ?? 0, pts: V3[] = [];
  const an = (z: number, k: number, incl: boolean) => { for (const [x, y] of q) { const X = cx + (x - cx) * k, Y = cy + (y - cy) * k, w = z + (incl ? (x - cx) * ix + (y - cy) * iy : 0), s = junta(w); pts.push([X * s, UC + (Y - UC) * s, w]); } };
  an(z0, 1, false); an(z1 - 1.8, 1, true); an(z1, 0.82, true); F.poli(pts, { mat: o.mat, tono: o.tono });
}
function monte(F: G) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, S = 16.2, sem: P2[] = [];
  for (let i = -17; i <= 17; i++) for (let j = -15; j <= 15; j++) sem.push([j * S + (i & 1 ? S / 2 : 0) + z(4.2), UC + i * S * 0.866 + z(4.2)]);
  const cuad = new Map<string, P2[]>(), K = (x: number, y: number) => `${Math.floor(x / 24)},${Math.floor(y / 24)}`; for (const s of sem) { const k = K(s[0], s[1]); (cuad.get(k) ?? cuad.set(k, []).get(k)!).push(s); }
  for (const s of sem) {
    const [v, u] = s, r = Math.hypot(v, u - UC), t = Math.atan2(u - UC, v), rb = r / (1 + 0.07 * Math.sin(t * 5 + 1) + 0.05 * Math.sin(t * 9 + 4)); if (rb > R + 8 || u > 300 - Math.abs(v) || u < -480 + Math.abs(v)) continue;
    // por delante va el ídolo: detrás de los hombros las columnas llegan a su espalda, a los lados quedan los muñones
    const av = Math.abs(v), idolo = u > 40 && av < 176 - (u - 40) * 0.12, espalda = idolo && u < 92 && av < 128; if (idolo && u > 150) continue;
    let h = altoDe(rb), mat = BA, tono = z(0.05);
    const gr = ruido(v * 0.02 + 5, u * 0.02, 7), gf = ruido(v * 0.05, u * 0.05, 3);
    if (rb > 84) { h *= 0.7 + gr * 0.6; h = Math.min(ZC + 6, Math.max(9, Math.floor(h / 31 + gf * 1.5) * 31 + a.r() * 6)); } else h = rb < 60 ? 396 : ZC - 8 + gr * 44 + (a.r() < 0.4 ? 18 : 0);
    if (espalda) h = 150 + gr * 60 + a.r() * 8; else if (idolo) h = 8 + gf * 44 * Math.max(0.25, 1 - (u - 40) / 130);
    const rota = a.r() < 0.12 && rb > 90 && !idolo; if (rota) h -= 10 + a.r() * 30; else if (a.r() < 0.05 && rb > 90 && !idolo) h += 14 + a.r() * 16;
    // el cauce de las coladas: hundido y quemado, y la roca de al lado al rojo
    let cerca = 99; for (const k of [0, 1]) { const zz = Math.min(ZC - 4, Math.max(6, h)), q = rumbo(k, zz); let dt = Math.abs(t - q); if (dt > Math.PI) dt = TAU - dt; cerca = Math.min(cerca, dt * radio(zz)); }
    if (rb > 58 && cerca < 21) { h = Math.max(4, h * 0.8 - 26); mat = QU; } else if (rb > 58 && cerca < 34) { mat = RE; tono += -0.02 - (cerca - 21) * 0.012; h = Math.max(6, h * 0.93 - 8); } else if (cerca < 44 || rb < 80) mat = a.r() < 0.5 ? QU : BA;
    const [cx, cy] = [Math.floor(v / 24), Math.floor(u / 24)], vec: P2[] = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of cuad.get(`${cx + i},${cy + j}`) ?? []) if (o !== s) vec.push(o);
    const q = celda(s, vec, S * 0.95, 0.42); if (q.length < 3) continue; const inc = rota ? 0.5 + a.r() * 0.4 : 0.05 + a.r() * 0.1, g = a.r() * TAU; columna(F, q, 0, Math.max(5, h), { mat, tono, ix: Math.cos(g) * inc, iy: Math.sin(g) * inc });
    // la lava que rezuma entre columna y columna, cerca de la boca
    if (u > UC + 10 && av > 34 && rb > 76 && rb < 122 && !idolo && a.r() < 0.16) { const E = (w: number, e: number): V3 => { const k = junta(w); return [(v + 7 + e) * k, UC + (u + 4 - UC) * k + 3, w]; }; let w = h - 5 - a.r() * 10, e = 0; for (let q = 0; q < 3; q++) { const w1 = w - 7 - a.r() * 9, e1 = z(3.4); F.palo(E(w, e), E(w1, e1), 2 - q * 0.5, { mat: LA, r1: 1.5 - q * 0.5, tono: -0.26 - q * 0.1 + z(0.08) }); w = w1; e = e1; } }
    // lo que se quebró y quedó encima, y la ceniza de las repisas
    if (rb > 96 && !idolo && a.r() < 0.1) { const s1 = junta(h); bloque(F, v * s1 + z(3), UC + (u - UC) * s1 + z(3), h - 1, 5 + a.r() * 6, 4 + a.r() * 5, 3 + a.r() * 5, { mat, giro: a.r() * 90, incl: z(20), b: 1, j: 1, tono: z(0.08) }); }
  }
}
/** Una placa de costra sobre la lava (P da el punto a lo largo `s` y de costado `l`). */
function placa(F: G, P: (s: number, l: number) => V3, s: number, l: number, ds: number, dl: number, n3: V3, alto = 1.6, tono = 0) {
  const a = F.a, n = 5 + Math.floor(a.r() * 2), g0 = a.r() * TAU, q = Array.from({ length: n }, (_, i) => { const g = g0 + (i / n) * TAU, k = 0.7 + a.r() * 0.45; return P(s + Math.cos(g) * ds * k, l + Math.sin(g) * dl * k); });
  F.poli([...q.map(([x, y, w]) => [x, y, w] as V3), ...q.map(([x, y, w]) => [x + n3[0] * alto, y + n3[1] * alto, w + n3[2] * alto] as V3)], { mat: CO, tono: tono + (a.r() - 0.5) * 0.16 });
}
/** Las coladas: del labio del cráter al piso, hilos que se trenzan, al blanco por el medio y con la costra en los bordes. */
function coladas(F: G) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d;
  for (const k of [0, 1]) {
    const N = 46, zq = (q: number) => 3 + 425 * Math.max(0, 1 - q) ** 1.08, W = (q: number) => 11 + q * 9 + Math.sin(q * 17 + k) * 2.4;
    const P = (q: number, l: number): V3 => { const w = zq(q), t = rumbo(k, w), rr = radio(w) + 1 - 3 * Math.sin(Math.min(1, q * 1.4) * Math.PI) + Math.abs(l) * 0.2; return [Math.cos(t) * rr - Math.sin(t) * l, UC + Math.sin(t) * rr + Math.cos(t) * l, w]; };
    const fuera: V3 = [Math.cos(rumbo(k, 230)) * 0.9, Math.sin(rumbo(k, 230)) * 0.9, 0.42];
    // el lecho al rojo y los hilos encima
    for (let i = 0; i < N; i++) { const q0 = i / N, q1 = (i + 1.25) / N, w = W(q0); for (const l of [-0.62, 0, 0.62]) F.palo(P(q0, l * w), P(q1, l * w), w * 0.5, { mat: LA, tono: -0.5 + z(0.06) }); }
    for (let h = 0; h < 9; h++) { const l0 = (h - 4) / 4; for (let i = 0; i < N; i++) { const q0 = i / N, q1 = (i + 1.12) / N, on = (q: number) => l0 * W(q) * 0.8 + Math.sin(q * 31 + h * 2.1) * 2.2 + Math.sin(q * 13 + h * 4) * 1.6, c = Math.abs(l0), fr = ruido(h * 3.1 + k * 9, q0 * 16, 2); if (c > 0.6 && fr < 0.36) continue; F.palo([P(q0, on(q0))[0] + fuera[0] * 3.4, P(q0, on(q0))[1] + fuera[1] * 3.4, P(q0, on(q0))[2] + 1], [P(q1, on(q1))[0] + fuera[0] * 3.4, P(q1, on(q1))[1] + fuera[1] * 3.4, P(q1, on(q1))[2] + 1], 3 - c * 0.7 + z(0.5), { mat: LA, tono: 0.1 - c * 0.36 + (fr - 0.5) * 0.5 - q0 * 0.04 }); } }
    for (let i = 0; i < 230; i++) { const q = a.r(), b = a.r() < 0.62, l = b ? (a.r() < 0.5 ? -1 : 1) * W(q) * (0.72 + a.r() * 0.36) : (a.r() < 0.5 ? -1 : 1) * W(q) * (0.16 + a.r() * 0.5), O = (s: number, m: number): V3 => { const e = P(s, m); return [e[0] + fuera[0] * 5, e[1] + fuera[1] * 5, e[2] + 1]; }; placa(F, O, q, l, 0.012 + a.r() * 0.012, b ? 2.6 + a.r() * 1.8 : 1.4 + a.r(), fuera, b ? 2.6 : 1.4); }
    // las orillas: la lava que se enfrió amontonada
    for (let i = 0; i < 64; i++) { const q = 0.03 + a.r() * 0.95, s = a.r() < 0.5 ? -1 : 1, e = P(q, s * (W(q) * 1.08 + a.r() * 4)); bloque(F, e[0] + fuera[0] * 2, e[1] + fuera[1] * 2, e[2] - 5, 6 + a.r() * 7, 6 + a.r() * 6, 6 + a.r() * 9, { mat: a.r() < 0.4 ? RE : CO, giro: a.r() * 90, incl: z(30), b: 1.4, j: 1.6, tono: z(0.08) }); }
    // el charco del pie
    const t = rumbo(k, 3), pv = Math.cos(t) * (R + 20), pu = UC + Math.sin(t) * (R + 20), C = F.sub(pv, pu, 0, (t * 180) / Math.PI);
    C.elip(0, 0, 0.3, 46, 34, 2, { mat: QU }); C.elip(-3, 0, 0.8, 36, 25, 2.4, { mat: LA, tono: -0.44 }); C.elip(-8, 0, 1.4, 25, 14, 2.6, { mat: LA, tono: -0.18 }); C.elip(-14, 0, 2, 15, 8, 2.6, { mat: LA, tono: 0.04 });
    for (let i = 0; i < 90; i++) { const g = a.r() * TAU, d = Math.sqrt(a.r()), x = -3 + Math.cos(g) * 36 * d, y = Math.sin(g) * 25 * d; if (d < 0.62 && a.r() < 0.55) continue; placa(C, (s, l) => [x + s, y + l, 2.4], 0, 0, 2.6 + d * 2.4, 2.4 + d * 2, [0, 0, 1], 1 + d * 1.2); }
  }
}
/** Un cristal de brasa con sus caras: cada una con su propia luz (lo que emite no toma sombra). */
function cristal(g: G, x: number, y: number, z: number, r: number, h: number, ix: number, iy: number, tono: number) {
  const n = 6, giro = g.a.r() * TAU, w = h * 0.7, A = (i: number, k: number, zz: number): V3 => { const t = giro + (i / n) * TAU; return [x + Math.cos(t) * r * k + ix * zz, y + Math.sin(t) * r * k + iy * zz, z + zz]; };
  for (let i = 0; i < n; i++) { const t = giro + ((i + 0.5) / n) * TAU, luz = Math.cos(t - 1.15), T = tono + luz * 0.24 + (g.a.r() - 0.5) * 0.1; { const p0 = A(i, 1.02, 0), p1 = A(i, 0.84, w), p2: V3 = [x + ix * h * 1.08, y + iy * h * 1.08, z + h]; g.palo(p0, p1, r * 0.055, { mat: LA, tono: T + 0.3 }); g.palo(p1, p2, r * 0.055, { mat: LA, r1: r * 0.03, tono: T + 0.4 }); } g.poli([[x, y, z], [x + ix * w, y + iy * w, z + w], A(i, 1, 0), A(i + 1, 1, 0), A(i, 0.82, w), A(i + 1, 0.82, w)], { mat: LA, tono: T }); g.poli([[x + ix * w, y + iy * w, z + w - 1], A(i, 0.82, w), A(i + 1, 0.82, w), [x + ix * h * 1.08, y + iy * h * 1.08, z + h]], { mat: LA, tono: T + 0.14 }); }
}
function crater(F: G) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d;
  F.cil(0, UC, 398, 39, 12, { mat: LA, tono: -0.4 }); F.cil(0, UC, 401, 27, 10.4, { mat: LA, tono: -0.1 });
  for (let i = 0; i < 46; i++) { const g = a.r() * TAU, d = 13 + a.r() * 24; placa(F, (s, l) => [Math.cos(g) * d + s, UC + Math.sin(g) * d + l, 411], 0, 0, 4.4, 3.6, [0, 0, 1], 1.8); }
  for (let i = 0; i < 40; i++) { const t = (i / 40) * TAU + z(0.05), d = 41 + z(3), w = 9 + a.r() * 9; bloque(F, Math.cos(t) * d, UC + Math.sin(t) * d, 386, w, w * 0.9, 24 + a.r() * 14 - (Math.sin(t) > 0.3 ? 5 : 0), { mat: a.r() < 0.45 ? QU : a.r() < 0.5 ? RE : BA, giro: a.r() * 90, incl: z(12), b: 1.6, j: 1.8, tono: z(0.08) }); }
  cristal(F, 0, UC + 4, 404, 17, 128, 0.02, 0.02, -0.34); for (const [x, y, r, h, ix, iy] of [[-19, 6, 10, 74, -0.26, 0.06], [18, 9, 9, 64, 0.3, 0.1], [-6, 21, 8, 48, -0.1, 0.34], [10, -14, 9, 84, 0.12, -0.14], [27, -4, 6, 40, 0.42, 0], [-28, -8, 7, 50, -0.4, -0.1]]) cristal(F, x, UC + y, 406, r, h, ix, iy, -0.42 + z(0.06));
}

// ================================================================== el ídolo
/** Una tira de remaches entre dos puntos. */
const remaches = (g: G, p: V3, q: V3, n: number, r: number, mat = BR) => { for (let i = 0; i <= n; i++) { const t = i / n; g.esf(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, { mat, tono: 0.06 }); } };
/** Una cadena de eslabones de verdad: cada uno cruzado con el que sigue. `cae`: cuánto cuelga por el medio. */
function eslabones(g: G, p: V3, q: V3, t: number, mat: string, cae = 0) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) + cae, n = Math.max(2, Math.round(L / (t * 2.5))), E = (k: number): V3 => { const u = k / n; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u - Math.sin(u * Math.PI) * cae]; };
  for (let k = 0; k < n; k++) { const A = E(k), B = E(k + 1), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d) || 1, e = d.map((x) => x / l), h0: V3 = Math.abs(e[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], s1: V3 = [e[1] * h0[2] - e[2] * h0[1], e[2] * h0[0] - e[0] * h0[2], e[0] * h0[1] - e[1] * h0[0]], m = Math.hypot(...s1) || 1, s2 = s1.map((x) => x / m), w = k & 1 ? h0 : s2, C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], V = (i: number): V3 => { const r = (i / 8) * TAU, a = Math.cos(r) * (l * 0.5 + t * 0.42), b = Math.sin(r) * t * (k & 1 ? 0.55 : 0.95); return [C[0] + e[0] * a + w[0] * b, C[1] + e[1] * a + w[1] * b, C[2] + e[2] * a + w[2] * b]; }; for (let i = 0; i < 8; i++) g.palo(V(i), V(i + 1), t * 0.34, { mat, tono: k & 1 ? -0.04 : 0.08 }); }
}
/** Una curva por sus puntos (Catmull-Rom). */
function curva(P: V3[], n: number): V3[] { const s: V3[] = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; s.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t)) as V3); } } s.push(P[P.length - 1]); return s; }
function cabeza(F: G, f: number, late: number) {
  const a = F.a, c = F.sub(0, 178, 262, 0, -10).esc(1.16);
  // el cráneo, la frente de ceño cerrado, los pómulos, la nariz de gancho y las quijadas, de una sola masa
  const cs: Comp[] = [c.bu([0, -10, 14], [37, 35, 36]), c.bu([0, 12, 22], [30, 18, 17]), c.hu([0, 29, 8], [0, 40, -11], 5.6, 7.6), c.bu([0, 20, -17], [21, 16, 11])];
  for (const s of DOS) cs.push(c.hu([s * 5, 30, 11], [s * 34, 17, 29], 7.4, 6), c.bu([s * 25, 18, -7], [12, 12, 9.4]), c.bu([s * 7, 34, -13], [5.4, 5.6, 4.4]), c.hu([s * 31, 0, -4], [s * 26, 9, -40], 9.2, 7.8), c.hu([s * 26, 9, -40], [0, 26, -52], 7.8, 8.6));
  c.masa(cs, { mat: HI, suave: 4.6, tono: 0.05 });
  // las cuencas y los ojos encendidos, la boca abierta con la brasa en la garganta y los colmillos
  for (const s of DOS) { c.elip(s * 16, 31, 5.4, 10.4, 9, 6, { mat: NG, resta: true, incl: s * 17, inclEje: 'y' }); c.elip(s * 16, 23.5, 5, 10.6, 6, 6.2, { mat: NG }); c.elip(s * 16.2, 26.6, 5, 8.2, 3.6, 3.8, { mat: LA, tono: -0.12 + late * 0.05, incl: s * 17, inclEje: 'y' }); c.elip(s * 15.4, 28.8, 5, 4.4, 2.4, 2.4, { mat: LA, tono: 0.14, incl: s * 17, inclEje: 'y' }); }
  c.elip(0, 33, -33, 19, 19, 11.4, { mat: NG, resta: true }); c.elip(0, 20, -33, 19, 5, 13, { mat: LA, tono: -0.5 }); c.elip(0, 23, -34, 14, 4, 8.6, { mat: LA, tono: -0.24 }); c.elip(0, 25, -35.6, 8.6, 3.4, 4.6, { mat: LA, tono: 0.04 + late * 0.05 });
  c.masa([c.hu([-16, 32, -21], [-7, 39, -19], 3, 3.6), c.hu([-7, 39, -19], [0, 41.6, -20.6], 3.6, 4), c.hu([16, 32, -21], [7, 39, -19], 3, 3.6), c.hu([7, 39, -19], [0, 41.6, -20.6], 3.6, 4)], { mat: HI, suave: 2, tono: 0.03 }); c.masa([c.hu([0, 29, 10], [0, 40.4, -10.6], 6, 8), c.bu([7.4, 34.4, -12.6], [5.8, 6, 4.8]), c.bu([-7.4, 34.4, -12.6], [5.8, 6, 4.8])], { mat: HI, suave: 3.4, tono: 0.06 }); for (const s of DOS) c.elip(s * 6.6, 39.4, -15, 2.6, 2, 1.8, { mat: NG });
  for (const s of DOS) { for (const [x, y, w, r, h] of [[3.6, 37, -23, 1.6, -7], [10.4, 34.6, -23, 2.5, -16], [15.6, 29.8, -23.6, 1.5, -7]]) c.palo([s * x, y, w + 2], [s * x * 1.04, y + 1.6, w + h], r, { mat: CU, r1: 0.4, tono: 0.2 }); for (const [x, y, w, r, h] of [[5.4, 35, -44, 1.6, 6], [13.4, 31, -43, 2.4, 14]]) c.palo([s * x, y, w - 2], [s * x * 1.08, y + 1.4, w + h], r, { mat: CU, r1: 0.4, tono: 0.18 }); }
  // las orejas de chapa y los carrillos remachados
  for (const s of DOS) { c.poli([[s * 33, -4, 4], [s * 35, 4, -8], [s * 33, 6, 8], [s * 62, -10, 2], [s * 35, -6, -2]], { mat: HI, tono: -0.04 }); remaches(c, [s * 33, 9, -2], [s * 28, 17, -34], 5, 1.5); remaches(c, [s * 9, 35.6, 17.6], [s * 31, 22.6, 33.6], 4, 1.5); }
  // la corona de púas, con la llama en el medio
  for (let k = -3; k <= 3; k++) { const h = 32 - Math.abs(k) * 6; c.palo([k * 8.6, 8 - Math.abs(k) * 3.4, 38 - Math.abs(k) * 1.8], [k * 11.4, 6 - Math.abs(k) * 4, 44 + h], 4.4, { mat: CU, r1: 0.5, tono: -0.04 }); c.cil(k * 8.7, 8 - Math.abs(k) * 3.4, 39 - Math.abs(k) * 1.8, 5.2, 4, { mat: BR, r1: 4.6 }); }
  for (let k = 0; k < 3; k++) llama(c, (k - 1) * 9, -8, 46, 6.4, 40 + a.r() * 8 - Math.abs(k - 1) * 10, f, 4, k);
  // la barba: el hierro que se le escurrió y se enfrió colgando
  for (let k = -5; k <= 5; k++) { const L = 30 - Math.abs(k) * 2.6 + a.r() * 9, x = k * 4.7; c.palo([x, 27 - Math.abs(k) * 2.3, -50 + Math.abs(k) * 1.4], [x * 1.06, 28 - Math.abs(k) * 2.3, -52 - L], 3.8, { mat: k % 2 ? HI : NE, r1: 0.7, tono: 0.02 }); if (k % 3 === 0) c.elip(x * 1.06, 28.4 - Math.abs(k) * 2.3, -51 - L, 1.6, 1.6, 3.4, { mat: LA, tono: -0.2 }); }
  // los cuernos: rugosos, salen de lado, suben y se cierran
  for (const s of DOS) { const Q = curva([[s * 24, -4, 34], [s * 52, -4, 42], [s * 86, 2, 66], [s * 104, 8, 104], [s * 98, 14, 144]], 6), n = Q.length - 1; for (let i = 0; i < n; i++) { const t = i / n, r = 17.5 * (1 - t) ** 0.72 + 1.2, r1 = 17.5 * (1 - (i + 1) / n) ** 0.72 + 1.2; c.palo(Q[i], Q[i + 1], r, { mat: CU, r1, tono: -0.06 + t * 0.2 }); if (i % 2 && i < n - 3) { const d: V3 = [Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1], Q[i + 1][2] - Q[i][2]]; c.cil(...Q[i], r * 1.13, 3.4, { mat: CU, r1: r * 1.02, eje: d.map((e) => e / Math.hypot(...d)) as V3, tono: 0.04 + t * 0.14 }); } } const d: V3 = [Q[2][0] - Q[1][0], Q[2][1] - Q[1][1], Q[2][2] - Q[1][2]], e = d.map((q) => q / Math.hypot(...d)) as V3; c.cil(...Q[1], 19.6, 9, { mat: BR, eje: e, r1: 18.6 }); c.cil(...Q[1], 20.6, 2.4, { mat: BR, eje: e, tono: 0.1 }); }
}
function brazo(F: G, s: number, f: number, late: number) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, H: V3 = [s * 122, 174, 62], C: V3 = [s * 166, 100, 112], W: V3 = [s * 128, 156, 66];
  F.masa([F.hu([s * 126, 116, 196], [s * 160, 102, 124], 30, 23), F.bu([s * 146, 114, 162], [23, 25, 30], { incl: s * -22, inclEje: 'y' }), F.bu(C, [23, 23, 22]), F.hu([s * 164, 106, 108], W, 22, 15), F.bu([s * 152, 124, 94], [20, 22, 18])], { mat: CH, suave: 6, tono: 0.02 });
  // la codera con su púa y las chapas del antebrazo, con el grillete
  F.elip(s * 176, 94, 114, 16, 19, 19, { mat: NE, tono: 0.05 }); F.palo([s * 182, 90, 116], [s * 204, 74, 130], 8, { mat: CU, r1: 0.6 });
  const D: V3 = [W[0] - s * 164, W[1] - 106, W[2] - 108], L = Math.hypot(...D), e = D.map((q) => q / L) as V3; for (const [t, r, h, m] of [[0.3, 23.6, 9, NE], [0.5, 21.4, 8, NE], [0.68, 19.6, 7, NE], [0.86, 19.6, 11, BR]] as [number, number, number, string][]) { const p: V3 = [s * 164 + D[0] * t, 106 + D[1] * t, 108 + D[2] * t]; F.cil(...p, r, h, { mat: m, eje: e, r1: r - 1.6 }); }
  // la hombrera: la piedra rugosa del jefe, con su aro de hierro y el cuenco donde arde
  { const o = F.sub(s * 126, 112, 206, 0, s * 14, 'y'), cs: Comp[] = [o.bu([0, 0, 0], [50, 46, 30])]; for (let k = 0; k < 16; k++) { const g = a.r() * TAU, d = 0.35 + a.r() * 0.55; cs.push(o.bu([Math.cos(g) * 46 * d, Math.sin(g) * 42 * d, 30 * Math.sqrt(1 - d * d) - 1], [7 + a.r() * 7, 7 + a.r() * 6, 5 + a.r() * 4])); } o.masa(cs, { mat: CU, suave: 4, tono: -0.05 }); for (let k = 0; k < 26; k++) { const t = (k / 26) * TAU, t1 = ((k + 1.1) / 26) * TAU; o.palo([Math.cos(t) * 50, Math.sin(t) * 46, -5], [Math.cos(t1) * 50, Math.sin(t1) * 46, -5], 5.4, { mat: NE, tono: 0.04 }); if (k % 2) o.esf(Math.cos(t) * 54, Math.sin(t) * 50, -4, 2.2, { mat: BR, tono: 0.08 }); }
    for (const [g, l] of [[-0.5, 26], [0.25, 32], [1, 24]]) { const t = s > 0 ? g : Math.PI - g; o.palo([Math.cos(t) * 40, Math.sin(t) * 36, 12], [Math.cos(t) * (52 + l), Math.sin(t) * (46 + l), 26], 9, { mat: CU, r1: 0.6, tono: 0.05 }); o.cil(Math.cos(t) * 41, Math.sin(t) * 37, 11, 10.4, 6, { mat: NE, eje: [Math.cos(t) * 0.92, Math.sin(t) * 0.92, 0.38], r1: 9.4 }); } }
  F.cil(s * 122, 108, 230, 16, 9, { mat: NE, r1: 24 }); F.cil(s * 122, 108, 239, 25, 3, { mat: BR }); F.cil(s * 122, 108, 239, 21.6, 3.4, { mat: LA, tono: -0.3 }); for (let k = 0; k < 14; k++) { const g = a.r() * TAU, d = Math.sqrt(a.r()) * 18; bloque(F, s * 122 + Math.cos(g) * d, 108 + Math.sin(g) * d, 240, 7 + a.r() * 4, 6 + a.r() * 3, 4 + a.r() * 3, { mat: a.r() < 0.5 ? CO : RE, giro: a.r() * 90, incl: z(24), b: 1, j: 1 }); }
  // la mano abierta: el metal que junta en la palma y se le escurre entre los dedos
  const h = F.sub(H[0], H[1], H[2], s * 14, -6), ms: Comp[] = [h.bu([0, 2, -2], [24, 20, 10]), h.bu([0, -15, 0], [19, 13, 11])]; for (let k = 0; k < 4; k++) { const x = -17 + k * 11.4, l = [0.9, 1.04, 1, 0.86][k]; ms.push(h.hu([x, 14, -1], [x * 1.12, 26 * l, 0], 6.6, 6), h.hu([x * 1.12, 26 * l, 0], [x * 1.16, 32 * l, 11], 6, 5.2), h.hu([x * 1.16, 32 * l, 11], [x * 1.08, 29 * l, 21], 5.2, 3.8)); h.cil(x * 1.12, 26 * l - 3, -0.4, 7.2, 5, { mat: NE, eje: [0, 1, 0], r1: 6.8 }); h.cil(x * 1.15, 31 * l, 8, 6, 4.4, { mat: NE, r1: 5.6 }); h.palo([x * 1.08, 29 * l, 20], [x * 1.02, 23 * l, 32], 3.8, { mat: CU, r1: 0.4, tono: 0.16 }); }
  ms.push(h.hu([s * 20, -10, 0], [s * 31, 2, 5], 7, 6.2), h.hu([s * 31, 2, 5], [s * 29, 11, 17], 6.2, 4.4)); h.palo([s * 29, 11, 16], [s * 25, 13, 28], 4, { mat: CU, r1: 0.4, tono: 0.16 }); h.masa(ms, { mat: HI, suave: 2.6, tono: 0.11 });
  h.elip(0, 1, 11, 19, 16, 9, { mat: HI, resta: true }); h.elip(0, 1, 3.4, 19, 16, 3, { mat: LA, tono: -0.3 }); h.elip(0, 0, 4.4, 13, 10, 2.8, { mat: LA, tono: -0.02 + late * 0.05 }); for (let k = 0; k < 12; k++) { const g = a.r() * TAU, d = 9 + a.r() * 8; placa(h, (q, l) => [Math.cos(g) * d + q, 1 + Math.sin(g) * d * 0.8 + l, 6], 0, 0, 3, 2.4, [0, 0, 1], 1.2); }
  for (let k = 0; k < 4; k++) llama(h, -9 + k * 6, z(4), 6, 5.6, 30 + a.r() * 12, f, 4, k + (s > 0 ? 8 : 4));
  for (const [x, l] of [[-12, 60], [-0.4, 60], [11, 60], [s * 23, 34]]) { const b = h.P(x, 19, -3); let q: V3 = b; const fin = b[2] - l; for (let k = 1; k <= 7; k++) { const p: V3 = [b[0] + z(0.7), b[1] + z(0.7), b[2] + (Math.max(1, fin) - b[2]) * (k / 7)]; if (k > 5 && x > 0) break; F.ps.push(F.a.palo(q, p, 2.5 - k * 0.14 + (a.r() - 0.5) * 0.8, { mat: LA, tono: -0.02 - k * 0.035 + z(0.08) }) as never); q = p; } }
  { const p = F.sub(H[0], H[1] + 16, 0); p.elip(0, 0, 0.6, 22, 13, 1.6, { mat: LA, tono: -0.4 }); p.elip(-1, 0, 1, 13, 7, 1.8, { mat: LA, tono: -0.12 }); for (let k = 0; k < 30; k++) { const g = a.r() * TAU, d = 0.55 + a.r() * 0.5; placa(p, (q, l) => [Math.cos(g) * 20 * d + q, Math.sin(g) * 12 * d + l, 1.8], 0, 0, 3, 2.6, [0, 0, 1], 1.4); } }
  // la cadena del grillete al piso y la que lo ata al monte
  eslabones(F, [s * 140, 154, 56], [s * 160, 134, 5], 7, NE, 6); F.cil(s * 158, 132, 0, 9, 5, { mat: NE, r1: 7 }); eslabones(F, [s * 58, 104, 236], [s * 84, -4, 322], 10, NE, 14); { const o = F.sub(s * 84, -4, 322); o.cil(0, 0, -8, 11, 6, { mat: NE, eje: [0, 1, 0] }); aro(o, 0, 0, 11, 3.4, BR, 0, TAU, 12, 4); }
}
function pecho(F: G, f: number, late: number) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, UF = 214, AR = 44, ZA = 92; void f;
  F.masa([F.bu([0, 128, 156], [98, 60, 50]), F.bu([0, 126, 92], [90, 62, 84]), F.hu([-104, 118, 194], [104, 118, 194], 33, 33), F.hu([0, 128, 196], [0, 152, 244], 36, 32), F.bu([-50, 168, 164], [44, 24, 30]), F.bu([50, 168, 164], [44, 24, 30])], { mat: CH, suave: 9, tono: 0 });
  // la brasa entre las costillas: el hueco, el fuego de adentro y las costillas de hierro que lo cierran
  for (const s of DOS) {
    F.elip(s * 78, 178, 84, 30, 34, 58, { mat: NG, resta: true }); F.elip(s * 72, 156, 82, 34, 18, 60, { mat: LA, tono: -0.46 }); for (let k = 0; k < 26; k++) { const w = 32 + a.r() * 96, x = s * (54 + a.r() * 36); F.elip(x, 170 + z(2), w, 5 + a.r() * 7, 4, 6 + a.r() * 12, { mat: LA, tono: -0.2 + (1 - Math.abs(w - 74) / 60) * 0.26 + z(0.12) }); }
    for (let k = 0; k < 5; k++) { const w = 38 + k * 22, Q = curva([[s * 52, 207, w - 13], [s * 67, 204, w - 7], [s * 84, 188, w + 3], [s * 93, 160, w + 11], [s * 88, 134, w + 15]], 4); for (let i = 0; i < Q.length - 1; i++) { const t = i / Q.length; F.palo(Q[i], Q[i + 1], 5 - t * 1.2, { mat: NE, r1: 5 - (t + 0.06) * 1.2, tono: 0.1 }); } F.esf(...Q[0], 6, { mat: BR, tono: 0.02 }); }
  }
  // el esternón y el collar: chapas de bronce remachadas
  for (let k = -4; k <= 4; k++) { const t = k * 0.2, x = Math.sin(t) * 92, y = 141 + Math.cos(t) * 50, w = 172 + k * k * 1.15, C = F.sub(x, y, w, (-t * 180) / Math.PI, 20 + Math.abs(k) * 3), o = { mat: k % 2 ? BR : NE, tono: 0.02 + z(0.04) }; C.poli([[-10, -4, 22], [10, -4, 22], [-11, 3, 21], [11, 3, 21], [-11, 4, 4], [11, 4, 4], [-10, -3, 4], [10, -3, 4], [0, 4, -7 - (k % 2 ? 0 : 4)], [0, -2, -7]], o); C.elip(0, 4.4, 11, 4, 2.4, 4, { mat: k % 2 ? NE : BR, tono: 0.1 }); if (k === 0) C.elip(0, 6, 11, 2.6, 2, 2.6, { mat: LA, tono: -0.1 }); }
  { let q: V3 | null = null; for (let k = -46; k <= 46; k += 4) { const t = k * 0.02, e: V3 = [Math.sin(t) * 91, 139 + Math.cos(t) * 50, 195 + (k / 10) ** 2 * 1.15]; if (q) F.palo(q, e, 5.4, { mat: NE, tono: 0.06 }); if (k % 8 === 2) F.esf(e[0], e[1] + 4.6, e[2], 2, { mat: BR, tono: 0.1 }); q = e; } }
  // el horno: el hueco, tres aros de chapa que avanzan, los remaches y los dientes del arco
  F.caja(0, UF - 46, 0, AR * 2, 120, ZA, { mat: QU, resta: true }); F.sub(0, UF - 46, ZA, 0, 90, 'x').cil(0, 0, -60, AR, 120, { mat: QU, resta: true });
  for (let r = 0; r < 4; r++) { const R0 = AR + 5 + r * 9, u = UF - 1 - r * 9, m = [NE, BR, NE, HI][r]; for (const s of DOS) F.caja(s * R0, u - 4, 0, 9.4, 14, ZA, { mat: m, tono: -r * 0.02 }); const n = 22; for (let k = 0; k < n; k++) { const t0 = (k / n) * Math.PI, t1 = ((k + 1.04) / n) * Math.PI, q = (t: number, e: number, y: number): V3 => [Math.cos(t) * (R0 + e), u + y, ZA + Math.sin(t) * (R0 + e)]; F.poli([q(t0, -4.7, -11), q(t0, 4.7, -11), q(t1, -4.7, -11), q(t1, 4.7, -11), q(t0, -4.7, 3), q(t0, 4.7, 3), q(t1, -4.7, 3), q(t1, 4.7, 3)], { mat: m, tono: z(0.05) - r * 0.02 }); }
    if (r % 2 === 0) { for (let k = 0; k <= 12; k++) { const t = (k / 12) * Math.PI; F.esf(Math.cos(t) * R0, u + 3.4, ZA + Math.sin(t) * R0, 2, { mat: BR, tono: 0.1 }); } for (const s of DOS) remaches(F, [s * R0, u + 3.4, 10], [s * R0, u + 3.4, ZA - 12], 5, 2); } }
  for (let k = 0; k < 9; k++) { const t = 0.32 + (k / 8) * (Math.PI - 0.64), c = Math.cos(t), s = Math.sin(t), L = 17 + (k % 2) * 7; F.palo([c * (AR + 3), UF - 6, ZA + s * (AR + 3)], [c * (AR - L), UF - 3, ZA + s * (AR - L) - 3], 5, { mat: CU, r1: 0.5, tono: 0.1 }); }
  // adentro: los aros de la garganta, cada vez más al rojo, el crisol colgado que vuelca y el fondo encendido
  for (let i = 0; i < 5; i++) { const u = UF - 20 - i * 15, r = AR - 2 - i * 2.6, m = i < 1 ? NE : i < 3 ? RE : LA, tt = i < 3 ? -0.1 + i * 0.1 : -0.46 + (i - 3) * 0.12; for (const s of DOS) F.caja(s * r, u, 0, 5, 6, ZA, { mat: m, tono: tt }); aro(F.sub(0, u, 0), 0, ZA, r, 3, m, 0, Math.PI, 28, 0, tt); }
  const UB = UF - 100; { const w = AR * 2, n = 26, H = ZA + AR; F.caja(0, UB - 3, 0, w, 3, H, { mat: LA, tono: -0.6 }); for (let i = 0; i < n; i++) { const x = -w / 2 + ((i + 0.5) / n) * w; let y = 0; while (y < H) { const dz = 9 + a.r() * 16, q = y / H; F.caja(x + z(0.6), UB + z(1), y, w / n + 0.7, 2.4, Math.min(dz, H - y) + 0.6, { mat: LA, tono: 0.02 - q * 0.6 - Math.abs(x) * 0.004 + z(0.13) }); y += dz; } } }
  for (const [x, l] of [[-24, 52], [20, 38], [31, 66]]) { eslabones(F, [x, UB + 22, ZA + 40], [x, UB + 22, ZA + 40 - l], 3.4, NE); let q: V3 = [x, UB + 22, ZA + 40 - l]; for (let k = 1; k <= 6; k++) { const t = k * 0.62, p: V3 = [x + Math.sin(t) * 5.4, UB + 22, ZA + 40 - l - 7 + Math.cos(t) * 6 - 5]; F.palo(q, p, 1.7 - k * 0.16, { mat: NE }); q = p; } }
  for (let k = 0; k < 26; k++) { const x = z(38); bloque(F, x, UB + 14 + a.r() * 16, 2 + Math.max(0, 16 - Math.abs(x) * 0.5) * a.r(), 7 + a.r() * 9, 6 + a.r() * 7, 5 + a.r() * 8, { mat: a.r() < 0.6 ? CO : RE, giro: a.r() * 90, incl: z(30), b: 1.2, j: 1.4 }); } for (const [x, w] of [[-13, 15], [9, 18], [25, 9]]) calavera(F.sub(x, UB + 33, w, 90 + z(30)), 4.4, CO, true, 0.1);
  // el piso del horno: la parrilla, con la lava debajo
  F.caja(0, UF - 46, 0.4, AR * 2 - 2, 112, 1.4, { mat: LA, tono: -0.34 }); F.caja(0, UF - 60, 0.6, AR * 1.2, 84, 1.6, { mat: LA, tono: -0.12 }); for (let k = 0; k < 11; k++) F.palo([-AR + 2, UF + 6 - k * 10, 3.6], [AR - 2, UF + 6 - k * 10, 3.6], 1.7, { mat: NE, tono: 0.02 }); for (const x of [-26, 0, 26]) F.palo([x, UF + 8, 4.4], [x, UF - 100, 4.4], 2, { mat: NE, tono: 0.04 }); bloque(F, 0, UF + 9, 0, AR * 2 + 34, 9, 5, { mat: NE, b: 1, j: 0.6 });
  // el zócalo: sillares de basalto a los lados, con lo que quedó de los que echaron adentro
  for (const s of DOS) { for (let k = 0; k < 4; k++) bloque(F, s * (70 + k * 13), 196 - k * 9, 0, 14, 22, 20 - k * 3 + z(2), { mat: BA, b: 1.4, j: 1, tono: z(0.08) - 0.04 }); for (let k = 0; k < 5; k++) calavera(F.sub(s * (62 + a.r() * 40), 212 - a.r() * 8 - k * 2, 0, 90 + z(50)), 4.2 + a.r(), 'mu_hueso', a.r() < 0.6, -0.22 + z(0.08)); }
  void late;
}
/** El andamio de los que lo limpian: escaleras de mano, tablones y faroles, para que se vea de qué tamaño es. */
function andamio(F: G) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, g = F.sub(-196, 30, 0, 16), H = [44, 88, 132, 176];
  for (const [x, y] of [[-15, -12], [15, -12], [-15, 12], [15, 12]]) g.palo([x, y, 0], [x + z(1.4), y, 190 + z(8)], 1.9, { mat: 'madera_vieja', tono: -0.05 });
  H.forEach((h, i) => { for (let k = 0; k < 4; k++) g.caja(z(1.6), -10 + k * 6.8, h, 40 + z(5), 6, 1.6, { mat: 'madera_vieja', tono: z(0.1) }); g.palo([-15, 12, h - 40], [15, 12, h - 4], 1.2, { mat: 'madera_vieja', tono: -0.1 }); const s = i % 2 ? 1 : -1; for (const e of [-1, 1]) g.palo([s * 9 + e * 4.6, 15, h - 44], [s * 5 + e * 4.6, 12, h + 9], 1, { mat: 'madera_vieja' }); for (let k = 0; k < 7; k++) g.palo([s * (8.8 - k * 0.55) - 4.6, 14.9 - k * 0.4, h - 40 + k * 7], [s * (8.8 - k * 0.55) + 4.6, 14.9 - k * 0.4, h - 40 + k * 7], 0.8, { mat: 'madera_vieja', tono: 0.06 }); });
  for (const [h, s] of [[88, 1], [176, -1]]) { g.palo([s * 15, 12, h + 26], [s * 22, 15, h + 26], 1, { mat: NE }); g.palo([s * 22, 15, h + 26], [s * 22, 15, h + 20], 0.5, { mat: NE }); g.cil(s * 22, 15, h + 11, 3.2, 9, { mat: 'luz_vela', tono: -0.1 }); g.cil(s * 22, 15, h + 9.6, 4, 1.8, { mat: NE }); g.cil(s * 22, 15, h + 19.4, 4.2, 3, { mat: NE, r1: 0.8 }); }
}

export function armarFragua(F: G, f: number): Record<string, { c: V3; r: number; color: string }> {
  const late = 0.5 + 0.5 * Math.sin((f / 4) * TAU);
  monte(F); coladas(F); crater(F); pecho(F, f, late); cabeza(F, f, late); for (const s of DOS) brazo(F, s, f, late); andamio(F);
  const p = late;
  return {
    der: { c: [122, 176, 84], r: 88 + p * 12, color: '#ff8a30' }, izq: { c: [-122, 176, 84], r: 88 + p * 12, color: '#ff8a30' }, medio: { c: [0, 206, 60], r: 130 + p * 14, color: '#ff7a24' },
    atras: { c: [0, UC, 440], r: 150 + p * 20, color: '#ff5a1c' }, atras_i: { c: [-122, 112, 262], r: 132 + p * 14, color: '#ff8a34' }, atras_d: { c: [122, 112, 262], r: 132 + p * 14, color: '#ff8a34' },
  };
}
