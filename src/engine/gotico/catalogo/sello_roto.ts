// La losa del sello roto (`sed_sello_roto`), donde pelean los guardianes de los actos 1 a 5 (27 dic 2026). Era un disco gris claro y liso de cajas, y con los jefes esculpidos asomaba por detrás de cada
// uno como una luna. Ahora es lo que cuentan las láminas del prólogo (ui/intro_laminas.ts, la 2 y la 3) y el lomo del Libro de Odrán: una piedra redonda y gruesa metida en el piso, con los cinco pedazos de
// la brasa tallados alrededor del hueco, el aro de letras y las siete copas de las voces (una vacía: la que se cansó), y reventada desde abajo. El pedazo que guardaba este sello (uno por acto) ya no está:
// de su hueco sale todo, los trozos se levantaron y se corrieron, y en el fondo queda la brasa casi apagada.
// Se esculpe como un mapa de alturas (en unidades del mundo, 16 por celda), se parte en trozos de verdad (cada uno con su canto grueso, su giro y su inclinación) y se mira con la cámara y la luz de
// render.ts, con la misma cuenta de tonos, las rampas y la trama de las demás piezas. Da también su relieve y su alto para la luz avanzada. Al hornear, `__selloViejo` vuelve al disco de antes.
import { createRaster } from '../../core/raster';
import { KZ, LUZ, fbm, ruido, trama, type Render, type V3 } from '../render';

type RGB = [number, number, number];
const TAU = Math.PI * 2, hexa = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)], R_ = (...c: string[]) => c.map(hexa);
const cl = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v), sm = (a: number, b: number, v: number) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mz = (a: number, b: number, t: number) => a + (b - a) * t;
/** Qué hay en cada punto del mapa. */
const NADA = 0, LOSA = 1, MARCO = 2, PEDAZO = 3, METAL = 4, POLVO = 5, CARNE = 6, FOSA = 7, ROTO = 8, CERA = 9;
/** La piedra de cada sala y lo que esa tierra le hizo. Oscuras: en el piso el tono que manda es el sexto de los ocho, y ninguna pasa de lo que mide el piso de su sala. */
interface Tierra { losa: RGB[]; marco: RGB[]; roto: RGB[]; polvo: RGB[]; metal?: RGB[]; carne?: RGB[]; brillo: number; brasa: number; hollin: number; polvoK: number; vetas?: number; escarcha?: number; cera?: boolean }
const PEDAZOS = R_('#040203', '#0a0506', '#140a0a', '#20100e', '#301612', '#442018', '#5e2d20', '#87482f'), FONDO = R_('#010101', '#030202', '#060404', '#0b0706', '#120b09', '#1a110d', '#251812', '#33221a');
const TIERRAS: Tierra[] = [
  // el pozo de Santa Oria: caliza de abadía chamuscada, con la cera de las siete velas
  { losa: R_('#070707', '#111010', '#1e1c1b', '#2c2926', '#3c3733', '#4b4640', '#615951', '#7d7369'), marco: R_('#070707', '#100e0e', '#1b1a18', '#262522', '#35302d', '#443e39', '#575048', '#70665c'), roto: R_('#070707', '#121110', '#221f1c', '#352f2b', '#4a433c', '#635950', '#807366', '#a0917e'), polvo: R_('#151210', '#25211c', '#37322c', '#4b443c', '#61584d', '#776c5f', '#8f8373', '#aa9b88'), brillo: 0.12, brasa: 1, hollin: 1, polvoK: 0.55, cera: true },
  // la cámara del rey: basalto pulido, los surcos con lo que queda del oro y la arena que entró
  { losa: R_('#050508', '#0d0d12', '#17171e', '#22222b', '#2e2e39', '#3a3a49', '#4d4d5f', '#68687c'), marco: R_('#060506', '#110c0e', '#1d1519', '#2a1e23', '#38282f', '#48343e', '#5a444f', '#725a67'), roto: R_('#060609', '#111117', '#1e1e27', '#2e2e39', '#40404e', '#565667', '#707082', '#8f8fa1'), polvo: R_('#1a120a', '#2c1f12', '#412f1b', '#574026', '#6e5333', '#876841', '#a07d51', '#b99363'), metal: R_('#0e0803', '#1e1206', '#33200b', '#4b3110', '#664617', '#835d20', '#a2782d', '#c49a44'), brillo: 0.34, brasa: 0.85, hollin: 0.75, polvoK: 0.7 },
  // el Vientre: la piedra negra del templo que la carne se está comiendo
  { losa: R_('#050605', '#0c0e0c', '#151814', '#1e231c', '#292e25', '#343b30', '#434b3d', '#596351'), marco: R_('#060503', '#0f0c08', '#1b150e', '#271f15', '#352b1c', '#443825', '#574832', '#6e5d42'), roto: R_('#060605', '#0f100d', '#1c1d16', '#2a2c22', '#3a3d2e', '#4e523f', '#656a51', '#7e8367'), polvo: R_('#0d0706', '#1a0d0a', '#271410', '#371c17', '#47251e', '#583127', '#6c3f33', '#824f41'), carne: R_('#090203', '#130506', '#1f0809', '#2d0c0e', '#3d1213', '#4e1919', '#642422', '#823a33'), brillo: 0.26, brasa: 0.8, hollin: 0.7, polvoK: 0.4 },
  // el trono de Hjaldur: pizarra con escarcha en lo tallado, la brasa a punto de apagarse
  { losa: R_('#050608', '#0c0e13', '#161920', '#1f242e', '#2a303c', '#363d4c', '#464f60', '#5e6a7d'), marco: R_('#06070a', '#0d1014', '#171a22', '#222630', '#2e343e', '#3b424f', '#4c5565', '#657183'), roto: R_('#06080c', '#10141a', '#1c232c', '#2a3441', '#3b4858', '#4f6072', '#677c8f', '#859caf'), polvo: R_('#18222e', '#263443', '#38495b', '#4d6177', '#657c92', '#7f97ad', '#9cb4c7', '#bcd3e3'), brillo: 0.3, brasa: 0.5, hollin: 0.6, polvoK: 0.35, escarcha: 1 },
  // el Corazón de la Brasa: obsidiana, con las vetas todavía tibias
  { losa: R_('#040404', '#0a080a', '#121113', '#1c191d', '#252328', '#312e34', '#413c43', '#5a545e'), marco: R_('#050404', '#0d0a0a', '#171110', '#221917', '#2e231f', '#3b2e29', '#4c3c36', '#625048'), roto: R_('#050505', '#0d0c0e', '#18161a', '#252229', '#35303a', '#48424e', '#605967', '#7d7484'), polvo: R_('#110e0d', '#1e1a18', '#2c2824', '#3c3631', '#4d4640', '#5f564f', '#726860', '#867c73'), brillo: 0.55, brasa: 1.35, hollin: 0.55, polvoK: 0.45, vetas: 1 },
];
const ASCUA = R_('#1e0603', '#3c0c05', '#661807', '#942c0b', '#c04a14', '#e27426', '#f7a848');

// ------------------------------------------------------------------ el dibujo tallado (en la losa entera, antes de partirse)
const N_PED = 5, R0 = 47, RHUECO = 8.6;
/** Hacia dónde va cada pedazo: el primero de frente a la cámara y los demás dando la vuelta por la izquierda. */
const ang = (i: number) => Math.PI / 4 + (i / N_PED) * TAU;
/** Distancia (con signo, negativa adentro) al contorno de un pedazo: una lasca de cinco lados con la punta hacia el hueco. */
const LASCA: [number, number][] = [[12.4, 0], [20.5, -5.6], [29.5, -4.6], [34.2, 0.8], [27.5, 5.8], [18.5, 4.4]];
function lasca(x: number, y: number): number {
  let d = 1e9, dentro = false; for (let i = 0, j = LASCA.length - 1; i < LASCA.length; j = i++) {
    const [ax, ay] = LASCA[i], [bx, by] = LASCA[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey)), qx = wx - ex * t, qy = wy - ey * t; d = Math.min(d, qx * qx + qy * qy); if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) dentro = !dentro;
  } return (dentro ? -1 : 1) * Math.sqrt(d);
}
/** Las letras del aro: palotes de verdad, cada una con dos a cuatro trazos (u: a lo largo del aro, v: hacia afuera, de -1 a 1). */
const TRAZOS: [number, number, number, number][][] = [
  [[-0.6, -1, -0.6, 1], [-0.6, 1, 0.6, 0.2], [-0.6, -0.1, 0.6, -0.9]], [[0, -1, 0, 1], [0, 0.4, 0.7, 1], [0, 0.4, -0.7, 1]], [[-0.6, -1, 0.6, 1], [-0.6, 1, 0.6, -1]], [[-0.5, -1, -0.5, 1], [0.5, -1, 0.5, 1], [-0.5, 0.5, 0.5, -0.4]],
  [[0, -1, 0, 1], [0, 1, 0.7, 0.4], [0, 0.3, 0.7, -0.3]], [[-0.6, -1, 0, 1], [0, 1, 0.6, -1]], [[-0.6, 0.9, 0.6, 0.9], [0, 0.9, 0, -1], [0, -0.2, 0.6, -0.7]], [[-0.5, -1, -0.5, 1], [-0.5, 1, 0.6, 0], [0.6, 0, -0.5, -1]], [[0, -1, 0, 1], [-0.7, 0.2, 0.7, -0.4]],
];
const seg = (x: number, y: number, a: [number, number, number, number], sx: number, sy: number) => { const ax = a[0] * sx, ay = a[1] * sy, ex = a[2] * sx - ax, ey = a[3] * sy - ay, t = cl(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)); return Math.hypot(x - ax - ex * t, y - ay - ey * t); };
/** Lo tallado en (x, y) de la losa entera: cuánto baja, qué materia es y si ahí va oro. `falta`: el pedazo que ya no está. */
function talla(x: number, y: number, falta: number, T: Tierra): [number, number, number] {
  const r = Math.hypot(x, y), t = Math.atan2(y, x); let h = 0, m = LOSA, oro = 0;
  const surco = (d: number, an: number, ho: number) => { if (d < an) { const k = 1 - d / an; h -= ho * Math.min(1, k * 1.7); if (k > 0.3) oro = Math.max(oro, k); } };
  surco(Math.abs(r - 36.2), 0.85, 0.95); surco(Math.abs(r - 45.0), 0.7, 0.8); surco(Math.abs(r - 11.0), 0.65, 0.8);
  if (r > 35 && r < 46.4) h -= 0.25; // (la banda de las letras, un pelo hundida)
  // las siete copas de las voces, y entre una y otra las letras
  if (r > 36.8 && r < 44.6) {
    let copa = 9; for (let i = 0; i < 7; i++) { const a = ang(0) + ((i + 0.5) / 7) * TAU, d = Math.hypot(x - Math.cos(a) * 40.6, y - Math.sin(a) * 40.6); if (d < copa) { copa = d; if (d < 3.5) { h -= 1.7 * sm(3.3, 2.1, d) - 0.3 * sm(3.5, 3.2, d) * sm(2.9, 3.2, d); if (d < 2 && i !== 4 && T.cera) { m = CERA; h += 1.7 * sm(2, 0.7, d); } } } }
    if (copa > 4.2) { const n = 49, k = ((t - ang(0)) / TAU) * n + n * 4, i = Math.floor(k), u = (k - i - 0.5) * ((40.6 * TAU) / n), v = r - 40.6, L = TRAZOS[Math.floor(ruido(i * 7.31, 3.7, 1.9) * 997) % TRAZOS.length]!; let d = 9; for (const q of L) d = Math.min(d, seg(u, v, q, 1.75, 2.6)); surco(d, 0.62, 0.75); }
  }
  // los cinco pedazos: cada uno en su nicho, como una lasca de vidrio con sus caras. El de este sello ya no está
  if (r > 11.6 && r < 35.6) for (let i = 0; i < N_PED; i++) {
    const a = ang(i), c = Math.cos(a), s = Math.sin(a), u = x * c + y * s, v = -x * s + y * c; if (u < 10 || Math.abs(v) > 9) continue; const d = -lasca(u, v); if (d < -0.9) continue;
    if (d < 0) { h += 0.35 * (1 + d / 0.9); continue; } if (i === falta) { h -= 2.6 * sm(0, 0.8, d); m = FOSA; continue; }
    if (d < 0.95) { h -= 1.25; oro = 0; continue; } m = PEDAZO; h += -0.75 + 0.42 * (d - 0.95) + 0.06 * Math.sin(u * 2.1 + v * 3.3); // (las caras salen de la distancia al filo: el lomo queda en el medio)
  }
  // y entre pedazo y pedazo, dos rayas
  if (r > 12 && r < 35.4) for (let i = 0; i < N_PED; i++) { const a = ang(i + 0.5), u = x * Math.cos(a) + y * Math.sin(a), v = Math.abs(-x * Math.sin(a) + y * Math.cos(a)); if (u > 12) surco(Math.abs(v - 1.0), 0.42, 0.55); }
  return [h, m, oro];
}

// ------------------------------------------------------------------ la losa partida
interface Trozo { cx: number; cy: number; c: number; s: number; dx: number; dy: number; dz: number; gx: number; gy: number; k: number }
const azar = (n: number) => { let s = (n * 7919 + 17) >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
const cache = new Map<string, Render>();
/** La pinta: `v` es uno de los cinco sellos ('uno' a 'cinco'), el pedazo que falta y la piedra de su sala. */
export function pintarSello(v: string): Render {
  const ya = cache.get(v); if (ya) return ya; const falta = Math.max(0, ['uno', 'dos', 'tres', 'cuatro', 'cinco'].indexOf(v)), T = TIERRAS[falta]!, r = azar(falta * 131 + 5), az = (k: number) => (r() - 0.5) * 2 * k;
  const E = 0.16, L = 70, N = Math.round((2 * L) / E), I = (x: number, y: number) => { const i = Math.floor((x + L) / E), j = Math.floor((y + L) / E); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
  const aF = ang(falta), BX = Math.cos(aF) * 13, BY = Math.sin(aF) * 13; // (de dónde reventó: el nicho del pedazo que falta, casi en el hueco)
  // 1. las rajas: celdas alrededor de unas semillas, con los bordes torcidos por el ruido
  const S: [number, number][] = []; for (let i = 0; i < 5; i++) { const a = ang(i + (i === falta ? 0 : az(0.12))), d = 20 + az(2.5); S.push([Math.cos(a) * d, Math.sin(a) * d]); } for (let i = 0; i < 8; i++) { const a = aF + ((i + 0.5 + az(0.22)) / 8) * TAU, d = 38 + az(4); S.push([Math.cos(a) * d, Math.sin(a) * d]); }
  for (const [a, d] of [[0.5, 30], [-0.46, 31], [0.02, 23]] as const) S.push([Math.cos(aF + a) * d + az(1.6), Math.sin(aF + a) * d + az(1.6)]); // (cerca de donde reventó, trozos más chicos: el último, el del pedazo que falta, voló)
  const id = new Int8Array(N * N).fill(-1), borde = new Float32Array(N * N), tal = new Float32Array(N * N), mat = new Uint8Array(N * N), oro = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * E - L, y = (j + 0.5) * E - L, rr = Math.hypot(x, y); if (rr > R0 + 1) continue; const q = j * N + i;
    const wx = x + (fbm(x * 0.1 + 11, y * 0.1, falta * 9.1) - 0.5) * 13 + (ruido(x * 0.55, y * 0.55, 3.3 + falta) - 0.5) * 2.2, wy = y + (fbm(x * 0.1, y * 0.1 + 23, falta * 5.7) - 0.5) * 13 + (ruido(x * 0.55 + 40, y * 0.55, 8.1 + falta) - 0.5) * 2.2;
    let a = 1e9, b = 1e9, k = 0; for (let n = 0; n < S.length; n++) { const d = Math.hypot(wx - S[n]![0], wy - S[n]![1]); if (d < a) { b = a; a = d; k = n; } else if (d < b) b = d; }
    const canto = R0 - 0.7 * ruido(x * 0.5, y * 0.5, 5.5) - rr, hueco = rr - RHUECO - 1.6 * ruido(x * 0.4, y * 0.4, 2.2 + falta); if (canto < 0 || hueco < 0) continue;
    id[q] = k; borde[q] = Math.min((b - a) * 0.5, canto, hueco); const [h, m, o] = talla(x, y, falta, T); tal[q] = h; mat[q] = m; oro[q] = o;
  }
  // 2. cada trozo con lo que le pasó: cerca de donde reventó se levanta por adentro, se corre y gira. Lejos, apenas se movió
  const caido = S.map(([x, y], k) => [Math.hypot(x - BX, y - BY), k] as const).filter(([, k]) => k !== falta && k < S.length - 1).sort((a, b) => a[0] - b[0])[1 + Math.floor(r() * 2)]![1]; // (uno se fue para adentro)
  const trozos: Trozo[] = S.map(([cx, cy], k) => {
    // (los cinco de adentro se abren como pétalos alrededor del hueco, más los vecinos del que falta: así se lee que la rompieron desde abajo)
    const petalo = k < N_PED, ex = petalo ? cx : cx - BX, ey = petalo ? cy : cy - BY, d = Math.hypot(ex, ey) || 1, dB = Math.hypot(cx - BX, cy - BY), f = Math.exp(-((dB / 21) ** 2)), a = az(0.03) + az(0.16) * f, inc = petalo ? 0.2 + 0.3 * Math.exp(-((dB / 27) ** 2)) + az(0.05) : 0.5 * f + az(0.03), vuelta = k === caido ? -0.45 : 1;
    return { cx, cy, c: Math.cos(a), s: Math.sin(a), dx: (ex / d) * (petalo ? 1.2 + 1.8 * f : 3.4 * f) + az(0.3), dy: (ey / d) * (petalo ? 1.2 + 1.8 * f : 3.4 * f) + az(0.3), dz: (vuelta > 0 ? (petalo ? 1.4 + 2.6 * f : 3.2 * f) : -3) + az(0.5) - 0.3, gx: (-ex / d) * inc * vuelta, gy: (-ey / d) * inc * vuelta, k };
  });
  const H = new Float32Array(N * N), M = new Uint8Array(N * N), O = new Float32Array(N * N), W = new Float32Array(N * N), B = new Float32Array(N * N);
  const lejos = (x: number, y: number) => Math.hypot(x - BX, y - BY);
  // 3. el piso de alrededor (nada: lo pone la sala), la fosa y el aro de piedras del marco
  const NM = 17, marcoZ: number[] = [], marcoG: number[] = [], marcoF: boolean[] = []; for (let i = 0; i < NM; i++) { const a = ((i + 0.5) / NM) * TAU, c = Math.cos(a - aF); marcoZ.push(0.7 + az(0.45) + (c > 0.86 ? 1.6 * r() : 0)); marcoG.push(az(0.03) + (c > 0.86 ? 0.1 : 0)); marcoF.push(c > 0.2 ? r() < 0.16 : r() < 0.08); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * E - L, y = (j + 0.5) * E - L, rr = Math.hypot(x, y), q = j * N + i, dB = lejos(x, y); H[q] = 0; M[q] = NADA;
    if (rr < R0 + 1.9) { const n = fbm(x * 0.32, y * 0.32, 7 + falta), g = ruido(x * 0.8, y * 0.8, 1 + falta); H[q] = -7.4 - 7.5 * Math.exp(-((dB / 15) ** 2)) + (n - 0.5) * 5 + sm(0.62, 0.8, g) * 1.6; M[q] = FOSA; continue; }
    const w = fbm(x * 0.16, y * 0.16, 31 + falta), fuera = 54.6 + (w - 0.5) * 6.5 + (ruido(x * 0.7, y * 0.7, 4.4) - 0.5) * 1.6; if (rr > fuera) continue;
    const a = Math.atan2(y, x), k = ((((a / TAU) * NM) % NM) + NM + (ruido(rr * 0.3, a * 9, 2) - 0.5) * 0.12) % NM, n = Math.floor(k) % NM, junta = Math.min(k - Math.floor(k), 1 - (k - Math.floor(k))) * ((TAU * rr) / NM), bo = Math.min(junta - 0.35, rr - R0 - 1.9, fuera - rr); if (bo < 0) { H[q] = -1.4; M[q] = FOSA; continue; } if (marcoF[n]) { H[q] = -0.9 + (fbm(x * 0.5, y * 0.5, 3) - 0.5) * 1.8; M[q] = ROTO; continue; }
    H[q] = marcoZ[n]! + marcoG[n]! * (rr - 51) + (fbm(x * 0.45, y * 0.45, 12 + n) - 0.5) * 0.9 - (bo < 1.5 ? (1.5 - bo) ** 2 * (0.25 + 0.5 * ruido(x * 0.9, y * 0.9, 6)) : 0); M[q] = MARCO; B[q] = bo;
  }
  for (const t of trozos) {
    if (t.k === S.length - 1) continue;
    const ox = t.cx + t.dx, oy = t.cy + t.dy, i0 = Math.max(0, Math.floor((ox - 33 + L) / E)), i1 = Math.min(N - 1, Math.ceil((ox + 33 + L) / E)), j0 = Math.max(0, Math.floor((oy - 33 + L) / E)), j1 = Math.min(N - 1, Math.ceil((oy + 33 + L) / E)), cerca = Math.exp(-((Math.hypot(t.cx - BX, t.cy - BY) / 24) ** 2)), medio = 0.34 + 0.45 * cerca;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) * E - L, y = (j + 0.5) * E - L, px = x - ox, py = y - oy, X = px * t.c + py * t.s + t.cx, Y = -px * t.s + py * t.c + t.cy, p = I(X, Y); if (p < 0 || id[p] !== t.k) continue; const al = X * Math.cos(aF) + Y * Math.sin(aF), la = -X * Math.sin(aF) + Y * Math.cos(aF), b = borde[p]! - (medio + (al > 14 ? 1.15 * Math.exp(-((la / 5) ** 2)) * sm(50, 26, al) : 0)) * (0.6 + 0.8 * ruido(X * 0.6, Y * 0.6, 9)); if (b < 0) continue; // (la raja grande va del hueco al borde, hacia donde salió)
      const an = 0.7 + 1.9 * ruido(X * 0.33, Y * 0.33, 14 + t.k), salta = b < an ? ((an - b) / an) ** 2 * (0.25 + 1.5 * ruido(X * 0.45, Y * 0.45, 21)) : 0; // (el filo saltado, en unas partes más que en otras)
      const z = -0.5 + t.dz + t.gx * px + t.gy * py + tal[p]! - salta + (fbm(X * 0.5, Y * 0.5, 2) - 0.5) * 0.55 + (ruido(X * 1.7, Y * 1.7, 5) - 0.5) * 0.16, q = j * N + i; if (z <= H[q]!) continue; H[q] = z; M[q] = salta > 0.35 ? ROTO : mat[p]!; O[q] = salta > 0.2 ? 0 : oro[p]!; B[q] = b;
    }
  }
  // 4. cascotes: los grandes que saltaron afuera y los chicos por todos lados. Cada uno, un bulto de caras planas
  const piedra = (x: number, y: number, ra: number, al: number, m: number) => {
    const n = 5 + Math.floor(r() * 3), f = r() * TAU, C: [number, number, number][] = []; for (let i = 0; i < n; i++) { const a = f + ((i + az(0.25)) / n) * TAU; C.push([Math.cos(a), Math.sin(a), ra * (0.72 + 0.4 * r())]); } const gx = az(0.35), gy = az(0.35), c0 = I(x, y); if (c0 < 0) return; const base = Math.max(H[c0]!, M[c0] === FOSA ? H[c0]! : -0.2);
    for (let j = Math.floor((y - ra * 1.3 + L) / E); j <= (y + ra * 1.3 + L) / E; j++) for (let i = Math.floor((x - ra * 1.3 + L) / E); i <= (x + ra * 1.3 + L) / E; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const px = (i + 0.5) * E - L - x, py = (j + 0.5) * E - L - y; let d = 1e9; for (const [cx, cy, d0] of C) d = Math.min(d, d0 - px * cx - py * cy); if (d < 0) continue; const z = base + Math.min(al, 0.25 + d * 1.5) + gx * px + gy * py + (ruido(px * 1.3 + x, py * 1.3 + y, 3) - 0.5) * 0.3, q = j * N + i; if (z > H[q]!) { H[q] = z; M[q] = m; O[q] = 0; B[q] = 9; } }
  };
  for (let i = 0; i < 6; i++) { const a = aF + az(0.95), d = 46 + 15 * r(); piedra(Math.cos(a) * d, Math.sin(a) * d, 2.2 + 2.2 * r(), 2 + 1.6 * r(), r() < 0.5 ? LOSA : ROTO); }
  for (let i = 0; i < 90; i++) { const a = aF + az(1) * az(1) * 3.3, d = 8 + 54 * Math.sqrt(r()); piedra(Math.cos(a) * d, Math.sin(a) * d, 0.45 + 1.15 * r() * r(), 0.5 + 0.7 * r(), r() < 0.6 ? ROTO : LOSA); }
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 13 * Math.sqrt(r()); piedra(BX * 0.7 + Math.cos(a) * d, BY * 0.7 + Math.sin(a) * d, 0.9 + 1.9 * r(), 1 + 1.5 * r(), r() < 0.7 ? FOSA : ROTO); }
  // 5. la carne del Vientre, que la abraza desde afuera
  if (T.carne) {
    const H0 = H.slice(); // (cada vena se apoya en la piedra, no en las otras)
    const vena = (x: number, y: number, g: number, ra: number, pasos: number, w: number, hijas: number) => {
      for (let s = 0; s < pasos; s++) {
        const u = s / pasos, al = Math.atan2(BY - y, BX - x); let vira = al - g; vira -= Math.round(vira / TAU) * TAU; g += (ruido(s * 0.055, w, 2) - 0.5) * 0.42 + vira * 0.012; x += Math.cos(g) * 0.5; y += Math.sin(g) * 0.5; if (lejos(x, y) < 15 || Math.hypot(x, y) > 63) break;
        if (hijas && r() < 0.03) vena(x, y, g + (r() < 0.5 ? 1 : -1) * (0.5 + 0.5 * r()), ra * (1 - 0.75 * u) * 0.62, Math.floor((pasos - s) * 0.6), w + s, hijas - 1);
        const rr = Math.max(0.5, ra * (1 - 0.75 * u) * (0.85 + 0.3 * ruido(s * 0.17, w, 7))), c0 = I(x, y); if (c0 < 0) break; const b0 = Math.max(H0[c0]!, -1.6);
        for (let j = Math.floor((y - rr * 1.6 + L) / E); j <= (y + rr * 1.6 + L) / E; j++) for (let i = Math.floor((x - rr * 1.6 + L) / E); i <= (x + rr * 1.6 + L) / E; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const px = (i + 0.5) * E - L - x, py = (j + 0.5) * E - L - y, d = Math.hypot(px, py) / rr; if (d > 1.6) continue; const z = b0 + rr * (d < 1 ? 0.18 + 0.5 * Math.sqrt(1 - d * d) : 0.18 * (1.6 - d) / 0.6) - 0.06, q = j * N + i; if (z > H[q]!) { H[q] = z; M[q] = CARNE; O[q] = 0; B[q] = 9; } } // (con su falda: la piel se le pega a la piedra)
      }
    };
    for (let n = 0; n < 15; n++) { const a = aF + Math.PI + ((n - 7) / 15) * TAU * 0.9 + az(0.12); vena(Math.cos(a) * 60.5, Math.sin(a) * 60.5, a + Math.PI + az(0.7), 1.3 + 1.7 * r(), 60 + Math.floor(r() * 60), r() * 90, 2); }
  }
  // 6. lo que se posó: polvo (o escarcha) en lo hondo de lo tallado y contra los cantos, y el hollín que salió del hueco en lenguas
  const suma = new Float64Array((N + 1) * (N + 1)); const blando = (ra: number) => { for (let j = 0; j < N; j++) { let f = 0; for (let i = 0; i < N; i++) { f += Math.max(-9, H[j * N + i]!); suma[(j + 1) * (N + 1) + i + 1] = suma[j * (N + 1) + i + 1]! + f; } } const k = Math.max(1, Math.round(ra / E)), S2 = new Float32Array(N * N); for (let j = 0; j < N; j++) { const a = Math.max(0, j - k), b = Math.min(N, j + k + 1); for (let i = 0; i < N; i++) { const c = Math.max(0, i - k), d = Math.min(N, i + k + 1); S2[j * N + i] = (suma[b * (N + 1) + d]! - suma[a * (N + 1) + d]! - suma[b * (N + 1) + c]! + suma[a * (N + 1) + c]!) / ((b - a) * (d - c)); } } return S2; };
  const b1 = blando(0.8), b3 = blando(2.6), b8 = blando(7), HOLLIN = new Float32Array(N * N), AO = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const q = j * N + i, x = (i + 0.5) * E - L, y = (j + 0.5) * E - L, h = H[q]!, a = Math.atan2(y - BY, x - BX), d = lejos(x, y), u = ruido(Math.cos(a) * 3.1 + 7, Math.sin(a) * 3.1, 4 + falta) * 0.65 + ruido(Math.cos(a) * 9 + 3, Math.sin(a) * 9, 9 + falta) * 0.35, lar = 20 + 46 * u;
    HOLLIN[q] = cl(sm(lar, lar * 0.25, d) * (0.62 + 0.6 * fbm(x * 0.22, y * 0.22, 15)), 0, 1) * T.hollin; AO[q] = cl(Math.max(0, b1[q]! - h) * 0.55 + Math.max(0, b3[q]! - h) * 0.24 + Math.max(0, b8[q]! - h) * 0.1);
    if (M[q] === LOSA || M[q] === MARCO || M[q] === ROTO) { const hondo = Math.max(0, b1[q]! - h), k = hondo * 1.25 * T.polvoK + (fbm(x * 0.13 + 5, y * 0.13, 44 + falta) - 0.55) * (T.escarcha ? 1.5 : 1.1) - HOLLIN[q]! * 0.7 - (d < 24 ? 0.3 : 0) + (T.escarcha ? 0.85 * sm(37, 55, Math.hypot(x, y)) - 0.12 : 0); W[q] = cl(k * 1.6); } // (la nieve entró por los bordes y tapa medio marco)
  }
  // 7. las normales, y la sombra que se echan los trozos
  const NX = new Float32Array(N * N), NY = new Float32Array(N * N), NZ = new Float32Array(N * N), SOL = new Float32Array(N * N).fill(1);
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const q = j * N + i, gx = cl((H[q + 1]! - H[q - 1]!) / (2 * E), -6, 6), gy = cl((H[q + N]! - H[q - N]!) / (2 * E), -6, 6), l = 1 / Math.hypot(gx, gy, 1); NX[q] = -gx * l; NY[q] = -gy * l; NZ[q] = l; }
  { const pa = 0.5, lx = (LUZ[0] / LUZ[2]) * pa, ly = (LUZ[1] / LUZ[2]) * pa; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, x = (i + 0.5) * E - L, y = (j + 0.5) * E - L; let z = H[q]! + 0.12, lz = 1; for (let s = 1; s < 34 && z < 24; s++) { z += pa; const p = I(x + lx * s, y + ly * s); if (p < 0) break; const f = (H[p]! - z) / (0.25 + 0.05 * s); if (f > 0) { lz = Math.min(lz, 1 - f); if (lz <= 0) { lz = 0; break; } } } SOL[q] = lz; } }
  /** Cuánta brasa queda en ese punto (0 a 1): en el fondo, hacia donde reventó, a pedazos. */
  const ascua = (x: number, y: number, z: number) => { const d = lejos(x, y), n = ruido(x * 0.42 + 3, y * 0.42, z * 0.42 + falta), f = ruido(x * 1.3, y * 1.3, z * 1.3 + 5); const al = x * Math.cos(aF) + y * Math.sin(aF), la = -x * Math.sin(aF) + y * Math.cos(aF); return cl(Math.exp(-((d / 15) ** 2)) * sm(0.4, 0.86, n * 0.6 + f * 0.4) * 0.92 + Math.exp(-((d / 36) ** 2)) * sm(0.6, 0.84, n * 0.6 + f * 0.4) * 0.42 + (al > 10 ? Math.exp(-((la / 3.4) ** 2)) * sm(52, 22, al) * sm(0.3, 0.7, n) * 0.7 : 0)) * sm(-2.2, -6.5, z) * T.brasa; };
  // 8. la foto: la cámara de siempre, 16 muestras por punto
  const X0 = -92, Y0 = -56, ANCHO = 184, ALTO = 110, SS = 4, img = createRaster(ANCHO, ALTO), rel = createRaster(ANCHO, ALTO), alt = createRaster(ANCHO, ALTO), ZT = 22, PZ = 0.1, medio: V3 = (() => { const a = LUZ[0] + 1, b = LUZ[1] + 1, c = LUZ[2] + 1 / KZ, l = Math.hypot(a, b, c); return [a / l, b / l, c / l]; })();
  const rampaDe = (m: number): RGB[] => (m === LOSA ? T.losa : m === MARCO ? T.marco : m === PEDAZO ? PEDAZOS : m === METAL ? T.metal! : m === POLVO ? T.polvo : m === CARNE ? T.carne! : m === ROTO ? T.roto : m === CERA ? T.polvo : FONDO);
  const cu = new Float32Array(10), su = new Float32Array(10);
  for (let py = 0; py < ALTO; py++) for (let px = 0; px < ANCHO; px++) {
    cu.fill(0); su.fill(0); let nada = 0, som = 0, br = 0, nx = 0, ny = 0, nz = 0, zz = 0, c = 0;
    for (let k = 0; k < SS * SS; k++) {
      const D = X0 + px + ((k % SS) + 0.5) / SS, F = Y0 + py + (Math.floor(k / SS) + 0.5) / SS; let q = -1, z = ZT; for (; z > -17; z -= PZ) { const w = F + KZ * z; q = I(w + D / 2, w - D / 2); if (q >= 0 && H[q]! >= z) break; }
      if (q < 0 || z <= -17) { nada++; continue; } const w = F + KZ * z, x = w + D / 2, y = w - D / 2; let m = M[q]!, hondo = H[q]! - z;
      if (m === NADA) { nada++; const d = lejos(x, y); som += cl(HOLLIN[q]! * 0.62 * sm(74, 50, Math.hypot(x, y)) + AO[q]! * 0.75 + (1 - SOL[q]!) * 0.4 + sm(62, 52, Math.hypot(x, y)) * 0.22 * (d < 60 ? 1 : 0.7), 0, 0.8); continue; }
      let s: number, ax = NX[q]!, ay = NY[q]!, a3 = NZ[q]!; const e = ascua(x, y, z);
      if (hondo > 0.4 && m !== CARNE) { // el canto de un trozo: piedra partida, con sus capas, y más abajo del grueso ya no hay nada
        const l = Math.hypot(b1[q - 1]! - b1[q + 1]!, b1[q - N]! - b1[q + N]!) || 1; ax = (b1[q - 1]! - b1[q + 1]!) / l; ay = (b1[q - N]! - b1[q + N]!) / l; const n = fbm(x * 0.55, y * 0.55, z * 1.1 + 3), t = ruido(x * 1.5, y * 1.5, z * 1.7); ax += (n - 0.5) * 0.9; ay += (t - 0.5) * 0.7; a3 = 0.25 + (ruido(x * 0.4, y * 0.4, z * 2.2) - 0.5) * 0.9; const l2 = Math.hypot(ax, ay, a3); ax /= l2; ay /= l2; a3 /= l2;
        const vacio = sm(5.4, 7.2, hondo + (n - 0.5) * 2.5), di = Math.max(0, ax * LUZ[0] + ay * LUZ[1] + a3 * LUZ[2]); s = 0.36 + 0.5 * di + 0.1 * Math.max(0, a3) + (n - 0.5) * 0.42 + (t - 0.5) * 0.16 - sm(0.5, 8, hondo) * 0.24; m = m === FOSA ? FOSA : ROTO; if (vacio > 0.5) { m = FOSA; s = 0.06 + 0.1 * n; } s *= 1 - 0.3 * HOLLIN[q]!;
        const calor = Math.exp(-((lejos(x, y) / 17) ** 2)) * sm(1.5, 9, hondo) * T.brasa; br += Math.max(vacio > 0.5 ? e * 0.7 : 0, calor * 0.2 * (0.4 + n)); // (la lumbre del fondo le pega por debajo)
      } else {
        const di = Math.max(0, ax * LUZ[0] + ay * LUZ[1] + a3 * LUZ[2]), lz = SOL[q]!; s = 0.17 + 0.64 * di * (0.22 + 0.78 * lz) + 0.12 * Math.max(0, a3); const es = Math.pow(Math.max(0, ax * medio[0] + ay * medio[1] + a3 * medio[2]), 14) * lz, g = fbm(x * 0.24, y * 0.24, z * 0.2 + 8) - 0.5, f = ruido(x * 1.1, y * 1.1, z + 4) - 0.5; let bri = T.brillo;
        if (m === FOSA) { s = s * 0.75 - 0.05; br += e; bri = 0; } else if (m === CARNE) { bri = 0.75; s += (ruido(x * 0.35, y * 0.35, 6) - 0.5) * 0.34 - 0.08; } else if (m === PEDAZO) { bri = 0.6; s += g * 0.2; br += 0.045 * T.brasa * sm(0.62, 0.85, ruido(x * 0.5, y * 0.5, 17)); }
        else if (m === CERA) { s += 0.12; bri = 0.2; } else { s += g * 0.34 + f * 0.12 - (B[q]! > 8 ? 0.12 : 0); if (W[q]! > 0.42 + f * 0.5) { m = POLVO; bri = 0.05; s -= 0.08; } else if (T.metal && O[q]! > 0.3 && m === LOSA && fbm(x * 0.07, y * 0.07, 51) > 0.5) { m = METAL; bri = 0.7; s += 0.05; } }
        if (T.vetas && m === LOSA) { const n = Math.abs(fbm(x * 0.11 + 5, y * 0.11, 61) - 0.5), zo = ruido(x * 0.05, y * 0.05, 71); br += sm(0.02, 0.004, n) * sm(0.45, 0.7, zo) * 0.42; }
        s += (es - 0.25) * bri * 0.55; s = s * (1 - 0.6 * AO[q]!) - HOLLIN[q]! * (m === FOSA ? 0 : 0.36) * (0.5 + s);
      }
      cu[m] += m === METAL ? 2.2 : 1; su[m] += s * (m === METAL ? 2.2 : 1); nx += ax; ny += ay; nz += a3; zz += z; c++;
    }
    const o = (py * ANCHO + px) * 4;
    if (c * 2 < SS * SS) { const a = nada ? (som / nada) * (nada / (SS * SS)) + (c / (SS * SS)) * 0.5 : 0, A = Math.round(a * 255); if (A > 6) { img.data[o] = 7; img.data[o + 1] = 5; img.data[o + 2] = 6; img.data[o + 3] = Math.min(200, A); } continue; }
    let m = 1; for (let k = 1; k < 10; k++) if (cu[k]! > cu[m]!) m = k; const R = rampaDe(m), s = su[m]! / cu[m]!, tr = trama(px, py) - 0.5, SUB = 3, pos = Math.round(cl(cl(s, 0, 0.999) * (R.length - 1) * SUB + tr * 0.8, 0, (R.length - 1) * SUB)), k0 = Math.min(R.length - 2, Math.floor(pos / SUB)), f = pos / SUB - k0; let K: RGB = [0, 1, 2].map((t) => mz(R[k0]![t]!, R[k0 + 1]![t]!, f)) as RGB;
    const e = br / c; if (e > 0.035) { const v = cl(e * 1.05, 0, 0.999), pe = Math.round(cl(v * (ASCUA.length - 1) * SUB + tr * 0.8, 0, (ASCUA.length - 1) * SUB)), k1 = Math.min(ASCUA.length - 2, Math.floor(pe / SUB)), g = pe / SUB - k1, C = [0, 1, 2].map((t) => mz(ASCUA[k1]![t]!, ASCUA[k1 + 1]![t]!, g)), w = sm(0.02, 0.2, e); K = K.map((a, t) => Math.max(a, mz(a, C[t]!, w))) as RGB; }
    img.data[o] = K[0]; img.data[o + 1] = K[1]; img.data[o + 2] = K[2]; img.data[o + 3] = 255; const l = Math.hypot(nx, ny, nz) || 1; rel.data[o] = (nx / l * 0.5 + 0.5) * 255; rel.data[o + 1] = (ny / l * 0.5 + 0.5) * 255; rel.data[o + 2] = (nz / l * 0.5 + 0.5) * 255; rel.data[o + 3] = e > 0.3 ? 128 : 255; const zf = cl(zz / c, 0, 255.9); alt.data[o] = Math.floor(zf); alt.data[o + 1] = Math.floor((zf % 1) * 255); alt.data[o + 3] = 255;
  }
  const R: Render = (globalThis as any).__relieve ? { img, ancla: [-X0, -Y0], rel, alt } : { img, ancla: [-X0, -Y0] }; cache.set(v, R); return R;
}
