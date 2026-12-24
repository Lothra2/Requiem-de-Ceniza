// El piso vivo, el pintor (23 dic 2026; sin DOM: corre en su propio hilo, suelo.worker.ts, y en las pruebas sin navegador).
//
// Rick: "¿puedes mejorar las texturas en mundos? Luces y demás". El piso de antes eran 3 o 4 baldosas por tema que se repetían cada dos, los bordes
// entre un piso y otro cortados como con molde, y ninguna pieza apoyada: ni mugre ni sombra al pie de los muros. Ahora cada piso es una textura
// esculpida de cuatro baldosas (juego/hornear/suelos) con su tono, su alto y su material por punto, y el mundo se compone acá:
//  - los pisos se mezclan POR ALTO: el pasto entra por las juntas de las losas, la arena llena lo hondo, y las losas quedan enteras (cada punto
//    sabe dónde está el centro de su pieza: o está la pieza completa o no está);
//  - cada piso lleva dos fases que se turnan por zonas grandes: el dibujo no se repite a la vista;
//  - la mugre de cada tierra se junta al pie de los muros, con su sombra de contacto; el medio va gastado y limpio;
//  - manchas grandes de tono y de temperatura, las lomas de los mundos abiertos, la roca negra de las cuevas que se pierde en lo oscuro;
//  - el agua, el pantano y la lava son agujeros: debajo corre el líquido vivo, y encima va la hondura, la orilla mojada y la espuma.
// Un trozo son 256 x 256 puntos del mundo (los mismos puntos de los sprites): se pinta una vez y se copia.

import { alLargo, sueltoDe, vueltas } from '../mundo/rios';
import { BORR, M_AGUA, PALETAS, juntarAgua, type AguaTrozo, type EstiloAgua } from './agua_pintor';
export const N_TROZO = 256;
const JUNTA_RAYADA = !!(globalThis as any).__juntaRayada;
const TW = 640, TH = 160;

export interface TexSuelo {
  id: string; ton: Int16Array; alt: Uint8Array; mat: Uint8Array; lut: Uint32Array; emi: Uint8Array; hayEmi: boolean;
  dura: boolean; /** Del punto al centro de su pieza, en medios puntos (un mismo centro para toda la pieza: ver centros). */ dx: Int16Array | null; dy: Int16Array | null; pid: Uint8Array | null; nx: Int8Array; ny: Int8Array; esc: number;
  /** Los materiales de la textura que son agua (0 no, si no 1 + paleta + estilo * 32), qué tan adentro del charco cae cada punto y la escala del reflejo. */ agua: Uint8Array | null; hon: Uint8Array | null; ea: number;
}
// los charcos esculpidos de las texturas son agua de verdad (agua_pintor.ts): con qué colores en cada una. El segundo número es la escala del reflejo (2 los charcos chicos)
const AGUA_TEX: Record<string, [string, number]> = { par_barro: ['barro', 2], a1_roca_honda: ['cueva', 2], a2_agua_negra: ['negra', 1], a2_losa_pozo: ['negra', 2], a3_agua_negra: ['pantano', 1], a3_cueva_agua: ['cueva', 1], a3_lodo: ['pantano', 2], a3_mosaico: ['cueva', 2], a4_socavon: ['negra', 2], a6_adoquin: ['mar', 2], a6_arena_gris: ['mar', 2], a6_plaza: ['mar', 2], a6_agua_cripta: ['cripta', 1], a6_coral: ['oasis', 2] };
const AGUA_MAT = /^(charco|a3_agua_negra|a3_reflejo|verdin_agua|a6_charca)$/;
/** Qué tan adentro del agua cae cada punto de la textura (0 a 255 a unos 22 puntos de la orilla; hacia abajo cuenta doble: el piso se ve escorzado). */
function hondura(es: Uint8Array, mat: Uint8Array): Uint8Array {
  const n = TW * TH, D = new Uint8Array(n), at = (x: number, y: number) => { if (y < 0) { y += TH; x += 320; } else if (y >= TH) { y -= TH; x -= 320; } return y * TW + (((x % TW) + TW) % TW); };
  for (let i = 0; i < n; i++) D[i] = es[mat[i]] ? 23 : 0;
  for (let v = 0; v < 2; v++) { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const o = y * TW + x; if (D[o]) D[o] = Math.min(D[o], D[at(x - 1, y)] + 1, D[at(x, y - 1)] + 2); } for (let y = TH - 1; y >= 0; y--) for (let x = TW - 1; x >= 0; x--) { const o = y * TW + x; if (D[o]) D[o] = Math.min(D[o], D[at(x + 1, y)] + 1, D[at(x, y + 1)] + 2); } }
  for (let i = 0; i < n; i++) D[i] = Math.min(255, D[i] * 11); return D;
}
export interface MetaSuelos { p: Record<string, { m: string[]; a: number; b: number; d?: 1 }>; r: Record<string, string>; e: string[] }

/**
 * Un solo centro para cada pieza (23 dic 2026). El centro va guardado redondeado al nodo (8 puntos), y dos columnas vecinas de la misma losa podían redondear a nodos distintos: una decía que la losa
 * estaba y la de al lado que no, y la losa salía a rayitas negras (junto al musgo, la arena y la ceniza, en todos los mundos). Acá las vecinas se ponen de acuerdo. `__juntaRayada` lo de antes.
 */
function centros(dx: Int16Array, dy: Int16Array, pid: Uint8Array) {
  const n = TW * TH, U = new Int16Array(n), V = new Int16Array(n); for (let y = 0, i = 0; y < TH; y++) for (let x = 0; x < TW; x++, i++) { U[i] = 2 * y + x + dx[i]; V[i] = 2 * y - x + dy[i]; }
  // (el dibujo se repite: a lo ancho corre 640 y a lo alto baja 160 y corre 320)
  const con = (i: number, x: number, y: number) => { let du = 0, dv = 0; if (y < 0) { y += TH; x += 320; du = 640; } else if (y >= TH) { y -= TH; x -= 320; du = -640; } if (x < 0) { x += TW; du += 640; dv -= 640; } else if (x >= TW) { x -= TW; du -= 640; dv += 640; } const j = y * TW + x; if (pid[j] !== pid[i]) return; const a = U[j] - du, b = V[j] - dv; if (Math.abs(a - U[i]) > 19 || Math.abs(b - V[i]) > 19) return; if (a < U[i]) U[i] = a; if (b < V[i]) V[i] = b; };
  for (let k = 0; k < 3; k++) { for (let y = 0, i = 0; y < TH; y++) for (let x = 0; x < TW; x++, i++) { con(i, x - 1, y); con(i, x, y - 1); } for (let y = TH - 1, i = n - 1; y >= 0; y--) for (let x = TW - 1; x >= 0; x--, i--) { con(i, x + 1, y); con(i, x, y + 1); } }
  for (let y = 0, i = 0; y < TH; y++) for (let x = 0; x < TW; x++, i++) { dx[i] = U[i] - 2 * y - x; dy[i] = V[i] - 2 * y + x; }
}
/** De los puntos de la imagen a lo que usa el pintor: tono en dieciseisavos de los 64 de la rampa, alto 0 a 127, material, y la inclinación. */
export function armarTex(id: string, px: Uint8ClampedArray | Uint8Array, meta: MetaSuelos): TexSuelo {
  const m = meta.p[id], n = TW * TH, ton = new Int16Array(n), alt = new Uint8Array(n), mat = new Uint8Array(n), nx = new Int8Array(n), ny = new Int8Array(n), dura = !!m.d;
  for (let i = 0, o = 0; i < n; i++, o += 4) { ton[i] = Math.round((px[o] / 254 * 1.25 - 0.15) * 63 * 16); alt[i] = px[o + 1] >> 1; mat[i] = (px[o + 2] + 8) >> 5; }
  let dx: Int16Array | null = null, dy: Int16Array | null = null, pid: Uint8Array | null = null;
  if (dura) { dx = new Int16Array(n); dy = new Int16Array(n); pid = new Uint8Array(n); for (let i = 0, o = n * 4; i < n; i++, o += 4) { dx[i] = (px[o] - 128) * 2; dy[i] = (px[o + 1] - 128) * 2; pid[i] = px[o + 2]; } if (!JUNTA_RAYADA) centros(dx, dy, pid); }
  // la inclinación en las coordenadas del piso (para la luz que raspa el relieve): el dibujo se repite corrido, bajar 160 corre 320
  const esc = (m.b - m.a) / 127, val = (x: number, y: number) => { if (y < 0) { y += TH; x += 320; } else if (y >= TH) { y -= TH; x -= 320; } x = ((x % TW) + TW) % TW; return alt[y * TW + x]; };
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const hx = (val(x + 1, y) - val(x - 1, y)) * 0.5 * esc, hy = (val(x, y + 1) - val(x, y - 1)) * 0.5 * esc, hu = hx + hy * 0.5, hv = -hx + hy * 0.5, l = 1 / Math.sqrt(hu * hu + hv * hv + 1.6);
    nx[y * TW + x] = Math.round(-hu * l * 127); ny[y * TW + x] = Math.round(-hv * l * 127);
  }
  const lut = new Uint32Array(m.m.length * 64), emi = new Uint8Array(8); let hayEmi = false;
  m.m.forEach((q, k) => { const b = de64(meta.r[q]); for (let i = 0; i < 64; i++) lut[k * 64 + i] = (0xff000000 | (b[i * 3 + 2] << 16) | (b[i * 3 + 1] << 8) | b[i * 3]) >>> 0; if (meta.e.includes(q)) { emi[k] = 1; hayEmi = true; } });
  let agua: Uint8Array | null = null, hon: Uint8Array | null = null; const at = AGUA_TEX[id];
  if (at) { agua = new Uint8Array(8); m.m.forEach((q, k) => { if (AGUA_MAT.test(q)) agua![k] = 1 + PALETAS.indexOf(at[0]) + 2 * 32; }); if (agua.some((v) => v)) hon = hondura(agua, mat); else agua = null; }
  return { id, ton, alt, mat, lut, emi, hayEmi, dura, dx, dy, pid, nx, ny, esc, agua, hon, ea: at?.[1] ?? 1 };
}
function de64(s: string): Uint8Array { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

/** Lo que el juego le pasa de una zona. Los tipos son texturas (o un líquido); el nodo es media baldosa. */
export interface DatosSuelo {
  clave: string; tw: number; th: number; W: number; H: number; semilla: number;
  /** Textura de cada tipo. */ tipos: string[];
  /** Tipo de cada nodo ((2tw+1) x (2th+1)): centros, medios de lado y esquinas de baldosa; -1 vacío. */ nodos: Int8Array;
  /** Por celda: 0 piso, 1 roca negra (hueco), 2 relleno en penumbra, 3 vacío. */ cel: Uint8Array;
  /** Por celda: 1 muro o roca, 2 otra cosa que bloquea. */ muro: Uint8Array;
  alturas: Float32Array | null; relieve: number;
  /** Tipo que se junta al pie de los muros (-1 ninguno) y cuánto. */ mugre: number; mugreK: number;
  /** De qué se llenan los huecos entre piezas de cada tipo (tipo). */ junta: number[];
  /** El tipo que es un líquido vivo (-1 ninguno) y cuál. */ liq: number; liquido: '' | 'agua' | 'pantano' | 'lava' | 'rio';
  /** Llueve (0 a 1): la piedra se oscurece y brilla en los cantos, y el agua se junta en lo hondo. */ moja: number;
  /** Celdas de más por lado que lleva la zona (el mar que la rodea): sus coordenadas van corridas eso. */ mx: number;
  /** El agua viva (false: el dibujo de antes, `__aguaVieja`); cómo es la de la zona: estilo, paleta y cuánto queda por debajo de la orilla (puntos). */ viva: boolean; /** La lava también se pinta viva (lava_pintor.ts; `__lavaVieja` el dibujo en mosaico de antes), y sus charcas: el medio (u, v), el radio y el azar de cada una. */ lavaViva?: boolean; charcas?: Float32Array | null; aguaEst: EstiloAgua; aguaPal: number; cara: number;
  /** El cauce del río: el medio en unidades del piso (u, v) de donde nace a donde se va; los puentes, igual. */ cauce: Float32Array | null; puentes: Float32Array | null;
  /** El color de cada fuego quieto (r, g, b), para su reflejo en el agua. */ fuegoCol: Uint8Array | null;
  /** Islas sobre el vacío: el canto de la losa se ve. */ isla: boolean;
  /** Fuegos quietos: x, y (celdas), alto (puntos), radio (puntos), fuerza; de a cinco. */ fuegos: Float32Array;
  /** Por celda: 1 si tapa la luz (muros, roca, columnas). */ tapa: Uint8Array;
  /** El sendero que lleva al rincón escondido: sus puntos (x, y en celdas) y de qué piso es lo pisado (-1 no hay). */ senda: Float32Array | null; sendaT: number; /** Cuánto manda lo pisado sobre lo de abajo (menos en la nieve: la tierra asoma a retazos). */ sendaK?: number;
}

// ------------------------------------------------------------------ azar suave
const hash2 = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vn(x: number, y: number, s: number): number {
  const ix = Math.floor(x), iy = Math.floor(y); let u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s); return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
}
const paso = (a: number, b: number, v: number) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
/** Ruido fino que se repite cada 256 (para que el borde entre dos pisos salga deshilachado y no a molde). */
let FINO: Int8Array | null = null;
function fino(): Int8Array {
  if (FINO) return FINO; FINO = new Int8Array(65536);
  const oct = (x: number, y: number, c: number, s: number) => { const f = c / 256, X = x * f, Y = y * f, ix = Math.floor(X), iy = Math.floor(Y); let u = X - ix, v = Y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a: number, b: number) => hash2(((a % c) + c) % c, ((b % c) + c) % c, s); return (h(ix, iy) * (1 - u) + h(ix + 1, iy) * u) * (1 - v) + (h(ix, iy + 1) * (1 - u) + h(ix + 1, iy + 1) * u) * v; };
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) FINO[y * 256 + x] = Math.round((oct(x, y * 2 % 256, 16, 3) * 0.45 + oct(x, y * 2 % 256, 48, 5) * 0.35 + oct(x, y, 128, 9) * 0.2 - 0.5) * 250);
  return FINO;
}

// ------------------------------------------------------------------ los campos de la zona (una muestra cada media celda)
export interface Campo {
  d: DatosSuelo; tex: (TexSuelo | null)[]; GW: number; GH: number;
  /** Peso de cada tipo (0 a 1). */ w: Float32Array[];
  /** Fase (0 a 1), tono de más (en dieciseisavos), luz (0 a 1) y temperatura (-1 a 1). */ fase: Float32Array; ton: Float32Array; osc: Float32Array; cal: Float32Array;
  /** Hacia dónde y cuánto tiran los fuegos quietos (la luz que raspa el relieve): multiplica la inclinación de cada punto. */ lx: Float32Array; ly: Float32Array;
  /** El agua: cuánto adentro (unidades, negativo en tierra), y en el río lo que lleva corrido y a qué lado del medio cae. */ sd: Float32Array | null; la: Float32Array | null; lt: Float32Array | null; /** Las piedras del arroyo. */ pie: Float32Array; /** Hasta qué alto llega el charco de la lluvia (0 seco; sobre el alto de la textura, 0 a 1). */ ch: Float32Array | null; /** Qué tan grande es el agua de ahí (lo más adentro que se llega): en un charco no hay olas. */ tam: Float32Array | null; /** Qué nodos son de una charca de lava (quieta) y no del río. */ qui?: Uint8Array | null;
}
function distancia(GW: number, GH: number, f: (i: number, j: number) => boolean, tope: number): Float32Array {
  const D = new Float32Array(GW * GH).fill(tope), a = 8, b = 11.3;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (f(i, j)) D[j * GW + i] = 0;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const o = j * GW + i; let v = D[o]; if (!v) continue; if (i) v = Math.min(v, D[o - 1] + a); if (j) { v = Math.min(v, D[o - GW] + a); if (i) v = Math.min(v, D[o - GW - 1] + b); if (i < GW - 1) v = Math.min(v, D[o - GW + 1] + b); } D[o] = v; }
  for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--) { const o = j * GW + i; let v = D[o]; if (!v) continue; if (i < GW - 1) v = Math.min(v, D[o + 1] + a); if (j < GH - 1) { v = Math.min(v, D[o + GW] + a); if (i < GW - 1) v = Math.min(v, D[o + GW + 1] + b); if (i) v = Math.min(v, D[o + GW - 1] + b); } D[o] = v; }
  return D;
}
/** Distancia de cada nodo (medias celdas, 8 unidades) a una línea quebrada; 999 lejos de ella. */
function cercaDe(p: Float32Array, GW: number, GH: number): Float32Array { const D = new Float32Array(GW * GH).fill(999), R = 4; for (let k = 0; k + 3 < p.length; k += 2) { const ax = p[k] * 16, ay = p[k + 1] * 16, bx = p[k + 2] * 16, by = p[k + 3] * 16, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1; if (L > 9000) continue; for (let j = Math.max(0, Math.floor(Math.min(ay, by) / 8) - R); j <= Math.min(GH - 1, Math.ceil(Math.max(ay, by) / 8) + R); j++) for (let i = Math.max(0, Math.floor(Math.min(ax, bx) / 8) - R); i <= Math.min(GW - 1, Math.ceil(Math.max(ax, bx) / 8) + R); i++) { const x = i * 8, y = j * 8, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)), q = Math.hypot(x - ax - dx * t, y - ay - dy * t), o = j * GW + i; if (q < D[o]) D[o] = q; } } return D; }
export function armarCampo(d: DatosSuelo, tex: (TexSuelo | null)[]): Campo {
  const GW = d.W * 2 + 1, GH = d.H * 2 + 1, nT = d.tipos.length, n = GW * GH, S = d.semilla | 0, NW = d.tw * 2 + 1, NH = d.th * 2 + 1;
  const w = d.tipos.map(() => new Float32Array(n)), fase = new Float32Array(n), ton = new Float32Array(n), osc = new Float32Array(n), cal = new Float32Array(n);
  const cel = (i: number, j: number, q: (v: number) => boolean, arr: Uint8Array) => { const x1 = i >> 1, y1 = j >> 1, x0 = i & 1 ? x1 : x1 - 1, y0 = j & 1 ? y1 : y1 - 1; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < d.W && y < d.H && q(arr[y * d.W + x])) return true; return false; };
  const dMuro = distancia(GW, GH, (i, j) => cel(i, j, (v) => v === 1, d.muro) || cel(i, j, (v) => v === 1, d.cel), 200), dCosa = distancia(GW, GH, (i, j) => cel(i, j, (v) => v === 2, d.muro), 200);
  const LZ = [1, 0, 0.4, 0]; // cuánta luz lleva cada clase de celda
  const luzCel = (x: number, y: number) => (x < 0 || y < 0 || x >= d.W || y >= d.H ? 0 : LZ[d.cel[y * d.W + x]]);
  const pesos = new Float32Array(nT), ext = d.relieve > 0, dSenda = d.senda && d.sendaT >= 0 ? cercaDe(d.senda, GW, GH) : null;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const o = j * GW + i, u = i * 8, v = j * 8;
    // el corrimiento: los bordes entre pisos serpentean (unas 14 unidades, casi una celda) y no siguen la cuadrícula
    const wu = (vn(u / 74, v / 74, S + 1) - 0.5) * 34 + (vn(u / 27, v / 27, S + 2) - 0.5) * 15, wv = (vn(u / 74, v / 74, S + 3) - 0.5) * 34 + (vn(u / 27, v / 27, S + 4) - 0.5) * 15;
    const nu = (u + wu) / 40, nv = (v + wv) / 40, i0 = Math.max(0, Math.ceil(nu - 1.4)), i1 = Math.min(NW - 1, Math.floor(nu + 1.4)), j0 = Math.max(0, Math.ceil(nv - 1.4)), j1 = Math.min(NH - 1, Math.floor(nv + 1.4));
    pesos.fill(0); let tot = 0;
    for (let b = j0; b <= j1; b++) for (let a = i0; a <= i1; a++) { const t = d.nodos[b * NW + a]; if (t < 0) continue; const q = 1 - ((a - nu) * (a - nu) + (b - nv) * (b - nv)) / 1.96; if (q <= 0) continue; pesos[t] += q * q; tot += q * q; }
    if (tot <= 0) { // lejos de todo piso: el nodo más cercano, para que el borde no quede sin tipo
      let mj = 1e9, mt = 0; for (let b = Math.max(0, Math.floor(nv) - 2); b <= Math.min(NH - 1, Math.floor(nv) + 3); b++) for (let a = Math.max(0, Math.floor(nu) - 2); a <= Math.min(NW - 1, Math.floor(nu) + 3); a++) { const t = d.nodos[b * NW + a]; if (t < 0) continue; const q = (a - nu) ** 2 + (b - nv) ** 2; if (q < mj) { mj = q; mt = t; } } pesos[mt] = 1; tot = 1;
    }
    // la mugre al pie de los muros: más en los rincones, a retazos
    const D = dMuro[o], Dc = dCosa[o]; let g = 0;
    if (d.mugre >= 0 && d.mugreK > 0) { const r = vn(u / 52, v / 52, S + 11) * 0.65 + vn(u / 17, v / 17, S + 12) * 0.35; g = d.mugreK * Math.max(paso(46, 2, D) * paso(0.30, 0.66, r + paso(26, 0, D) * 0.34), (ext ? 0.9 : 0.5) * paso(26, 2, Dc) * paso(0.40, 0.72, r + 0.16)); if (d.liq >= 0) g *= 1 - Math.min(1, pesos[d.liq] / tot * 1.5); }
    // el sendero: lo pisado se abre entre lo demás, con el borde comido y más angosto de a ratos
    const sd = dSenda ? paso(17, 6, dSenda[o] + (vn(u / 31, v / 31, S + 71) - 0.5) * 13 + (vn(u / 11, v / 11, S + 72) - 0.5) * 6) * (d.sendaK ?? 0.94) : 0;
    for (let t = 0; t < nT; t++) { let q = (pesos[t] / tot) * (1 - g); if (t === d.mugre) q += g; if (sd > 0) q = q * (1 - sd) + (t === d.sendaT ? sd : 0); w[t][o] = q; }
    // dos fases del mismo dibujo que se turnan por zonas de varias baldosas
    fase[o] = Math.max(0, Math.min(1, 0.5 + (vn(u / 250 + 7, v / 250, S + 21) - 0.5) * 3.4 + (vn(u / 90, v / 90, S + 22) - 0.5) * 0.9));
    // el tono: manchas grandes y medianas, el medio gastado, la sombra de contacto y las lomas
    const m1 = vn(u / 330, v / 330, S + 31), m2 = vn(u / 120, v / 120, S + 32), m3 = vn(u / 44, v / 44, S + 33);
    let t = (m1 - 0.5) * 0.15 + (m2 - 0.5) * 0.10 + (m3 - 0.5) * 0.05;
    t -= 0.24 * Math.exp(-D / 7) + 0.13 * Math.exp(-D / 26) + 0.17 * Math.exp(-Dc / 5) + 0.06 * Math.exp(-Dc / 16);
    if (sd > 0) t -= 0.05 * sd - 0.05 * Math.exp(-(((sd - 0.4) / 0.2) ** 2));
    if (d.alturas) { const x = Math.min(d.W - 1, i >> 1), y = Math.min(d.H - 1, j >> 1), a0 = d.alturas[y * d.W + x], ax = d.alturas[y * d.W + Math.min(d.W - 1, x + 1)] - a0, ay = d.alturas[Math.min(d.H - 1, y + 1) * d.W + x] - a0; t += Math.max(-0.07, Math.min(0.055, -(ax * 1.1 + ay * 1.6) * 1.35)) * d.relieve; }
    ton[o] = t * 63 * 16; cal[o] = (vn(u / 260, v / 260 + 5, S + 41) - 0.5) * 2;
    // la luz: la roca negra y el vacío se comen el borde en menos de una celda, el relleno queda en penumbra
    const lu = (i + (vn(u / 19, v / 19, S + 51) - 0.5) * 1.5) / 2 - 0.5, lv = (j + (vn(u / 19, v / 19, S + 52) - 0.5) * 1.5) / 2 - 0.5, fx = Math.floor(lu), fy = Math.floor(lv), a = lu - fx, b = lv - fy;
    osc[o] = (luzCel(fx, fy) * (1 - a) + luzCel(fx + 1, fy) * a) * (1 - b) + (luzCel(fx, fy + 1) * (1 - a) + luzCel(fx + 1, fy + 1) * a) * b;
  }
  const { sd, la, lt, tam, qui } = d.viva && d.liq >= 0 && (d.liquido !== 'lava' || d.lavaViva) ? campoAgua(d, GW, GH, w, osc) : { sd: null, la: null, lt: null, tam: null, qui: null };
  // (el relieve crudo de las lomas viene por celda: se suaviza una vez para que no se lea la grilla)
  if (d.alturas) suavizar(ton, GW, GH);
  const lx = new Float32Array(n), ly = new Float32Array(n); rasparFuegos(d, GW, GH, lx, ly);
  return { d, tex, GW, GH, w, fase, ton, osc, cal, lx, ly, sd, la, lt, pie: piedrasRio(d), tam, qui, ch: d.moja > 0 && d.viva ? charcosLluvia(d, GW, GH, dMuro, dCosa, w) : null };
}
/** Dónde está el agua: la distancia a la orilla en lo quieto y en el mar; en el río, el cauce con sus vueltas (y ahí mismo se abre su lecho entre los pisos). */
function campoAgua(d: DatosSuelo, GW: number, GH: number, w: Float32Array[], osc: Float32Array): { sd: Float32Array; la: Float32Array | null; lt: Float32Array | null; tam: Float32Array | null; qui?: Uint8Array | null } {
  const n = GW * GH, S = d.semilla | 0, L = w[d.liq], sd = new Float32Array(n);
  if (!d.cauce) {
    const a = distancia(GW, GH, (i, j) => L[j * GW + i] < 0.5, 900), b = distancia(GW, GH, (i, j) => L[j * GW + i] >= 0.5, 60), tam = new Float32Array(n), vis = new Uint8Array(n);
    // cada agua con su tamaño (lo más adentro que se llega): en el mar hay olas, en un charco no
    for (let o0 = 0; o0 < n; o0++) { if (vis[o0] || a[o0] <= 0) continue; const cola = [o0]; vis[o0] = 1; let m = 0; for (let c = 0; c < cola.length; c++) { const o = cola[c], i = o % GW, j = (o - i) / GW; if (a[o] > m) m = a[o]; if (i && !vis[o - 1] && a[o - 1] > 0) { vis[o - 1] = 1; cola.push(o - 1); } if (i < GW - 1 && !vis[o + 1] && a[o + 1] > 0) { vis[o + 1] = 1; cola.push(o + 1); } if (j && !vis[o - GW] && a[o - GW] > 0) { vis[o - GW] = 1; cola.push(o - GW); } if (j < GH - 1 && !vis[o + GW] && a[o + GW] > 0) { vis[o + GW] = 1; cola.push(o + GW); } } for (const o of cola) tam[o] = m; }
    for (let k = 0; k < 4; k++) { const t0 = tam.slice(); for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { const o = j * GW + i; if (!t0[o]) tam[o] = Math.max(t0[o - 1], t0[o + 1], t0[o - GW], t0[o + GW]); } }
    for (let o = 0; o < n; o++) { sd[o] = a[o] - b[o]; if (d.mx && a[o] > 150) osc[o] *= 1 - paso(150, 600, a[o] + (vn((o % GW) / 21, Math.floor(o / GW) / 21, S + 97) - 0.5) * 160); } // (mar adentro se pierde en la noche)
    for (let k = 0; k < 3; k++) suavizar(sd, GW, GH); const qui = charcasLava(d, GW, GH, w, sd, null, null); return { sd, la: null, lt: null, tam, qui };
  }
  const RAD = d.lavaViva ? 84 : 56, CAJ = RAD - 4; sd.fill(-99); const la = new Float32Array(n), lt = new Float32Array(n), C = d.cauce, P = d.puentes ?? new Float32Array(0), barro = d.tipos.indexOf('par_barro'); let largo = 0;
  for (let k = 0; k + 3 < C.length; k += 2) {
    const ax = C[k], ay = C[k + 1], dx = C[k + 2] - ax, dy = C[k + 3] - ay, len = Math.hypot(dx, dy); if (len < 0.01) continue; const tx = dx / len, ty = dy / len;
const q = sueltoDe(P, ax, ay); // (junto a un puente corre derecho y con su ancho justo)
    const i0 = Math.max(0, Math.floor((Math.min(ax, ax + dx) - CAJ) / 8)), i1 = Math.min(GW - 1, Math.ceil((Math.max(ax, ax + dx) + CAJ) / 8)), j0 = Math.max(0, Math.floor((Math.min(ay, ay + dy) - CAJ) / 8)), j1 = Math.min(GH - 1, Math.ceil((Math.max(ay, ay + dy) + CAJ) / 8));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const u = i * 8 - ax, v = j * 8 - ay, le = u * tx + v * ty, e = Math.max(0, Math.min(len, le)), al = largo + e; if (Math.hypot(u - tx * e, v - ty * e) > RAD) continue;
      // (lo que pasa de la punta del tramo también aleja: sin esto un punto tomaba el tramo más ancho de los de cerca, y a lo largo del río el agua se repetía en hilachas)
      const [me, an] = vueltas(al, q, S, d.liquido === 'lava' ? 27 : 22), s = -u * ty + v * tx - me, D = an - Math.hypot(s, le - e), o = j * GW + i;
      if (D > sd[o]) { sd[o] = D; la[o] = al; lt[o] = s; }
    }
    largo += len;
  }
  for (let o = 0; o < n; o++) { const D = sd[o]; if (D < -40) continue; const q = paso(-5, 5, D), b = barro >= 0 ? paso(-26, -3, D) * 0.75 * (1 - q) : 0; for (let t = 0; t < w.length; t++) w[t][o] *= 1 - q - b; L[o] += q; if (barro >= 0) w[barro][o] += b; }
  return { sd, la, lt, tam: null, qui: charcasLava(d, GW, GH, w, sd, la, lt) };
}
/** Las charcas de lava se abren entre los pisos como el río: un borde que serpentea y, adentro, lava quieta (devuelve qué nodos son de una charca). */
function charcasLava(d: DatosSuelo, GW: number, GH: number, w: Float32Array[], sd: Float32Array, la: Float32Array | null, lt: Float32Array | null): Uint8Array | null {
  const Q = d.charcas; if (!Q?.length) return null; const qui = new Uint8Array(GW * GH), L = w[d.liq];
  for (let k = 0; k + 3 < Q.length; k += 4) {
    const cu = Q[k], cv = Q[k + 1], R = Q[k + 2], S = Q[k + 3] | 0, i0 = Math.max(0, Math.floor((cu - R - 52) / 8)), i1 = Math.min(GW - 1, Math.ceil((cu + R + 52) / 8)), j0 = Math.max(0, Math.floor((cv - R - 52) / 8)), j1 = Math.min(GH - 1, Math.ceil((cv + R + 52) / 8));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const u = i * 8 - cu, v = j * 8 - cv, D = R * (0.86 + (vn(u / 21 + 9, v / 21, S) - 0.5) * 0.5 + (vn(u / 9 + 9, v / 9, S + 3) - 0.5) * 0.2) - Math.hypot(u, v), o = j * GW + i; if (D <= sd[o]) continue; sd[o] = D; if (la) { la[o] = i * 8; lt![o] = j * 8; } if (D < -30) continue; qui[o] = 1;
      const q = paso(-5, 5, D); if (q > 0) { for (let t = 0; t < w.length; t++) w[t][o] *= 1 - q; L[o] += q; }
    }
  }
  return qui;
}
/** Las piedras que asoman en el arroyo (en puntos del mundo): x, y, medio ancho, alto, semilla. Sueltas o de a tres, más hacia la orilla. */
function piedrasRio(d: DatosSuelo): Float32Array {
  if (!d.cauce || d.liquido === 'lava') return new Float32Array(0); const S = d.semilla | 0, o: number[] = [];
  alLargo({ pts: d.cauce, puentes: d.puentes ?? new Float32Array(0), lava: false }, S, 29).forEach((p, k) => {
    if (p.q < 0.3 || hash2(k, 1, S) > 0.55) return; const n = hash2(k, 2, S) < 0.35 ? 3 : 1, l0 = (hash2(k, 3, S) * 2 - 1) * (p.an - 3);
    for (let i = 0; i < n; i++) { const l = l0 + (i ? (hash2(k, 10 + i, S) - 0.5) * 16 : 0), e = i ? (hash2(k, 20 + i, S) - 0.5) * 22 : 0, u = p.u - p.ty * l + p.tx * e, v = p.v + p.tx * l + p.ty * e, r = (i ? 2.5 : 4) + hash2(k, 30 + i, S) * (i ? 3 : 5); o.push(u - v, (u + v) / 2, r * 1.15, r * (0.55 + hash2(k, 40 + i, S) * 0.5), hash2(k, 50 + i, S)); }
  });
  return Float32Array.from(o);
}
/** Dónde se junta la lluvia: en lo bajo, a retazos, lejos del pie de los muros y de las cosas y nunca en cuesta. */
function charcosLluvia(d: DatosSuelo, GW: number, GH: number, dMuro: Float32Array, dCosa: Float32Array, w: Float32Array[]): Float32Array {
  const n = GW * GH, o0 = new Float32Array(n), S = d.semilla | 0, L = d.liq >= 0 ? w[d.liq] : null;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const o = j * GW + i, u = i * 8, v = j * 8; let q = vn(u / 58, v / 58, S + 101) * 0.62 + vn(u / 23, v / 23, S + 102) * 0.38; q = (q - 0.565) * 4.2; if (q <= 0) continue;
    if (d.alturas) { const x = Math.min(d.W - 2, i >> 1), y = Math.min(d.H - 2, j >> 1), a = d.alturas[y * d.W + x]; q -= (Math.abs(d.alturas[y * d.W + x + 1] - a) + Math.abs(d.alturas[(y + 1) * d.W + x] - a)) * 7; }
    q *= paso(6, 26, dMuro[o]) * paso(3, 16, dCosa[o]); if (L && L[o] > 0.2) q = 0; o0[o] = Math.max(0, Math.min(0.92, q)) * d.moja;
  }
  return o0;
}
/** ¿Se ve una celda desde otra? (los muros y lo alto tapan; se camina la línea de a media celda) */
function seVe(d: DatosSuelo, x0: number, y0: number, x1: number, y1: number): boolean {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L * 2); for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; if (d.tapa[Math.floor(y) * d.W + Math.floor(x)] && Math.hypot(x - x0, y - y0) > 0.9 && Math.hypot(x - x1, y - y1) > 0.6) return false; } return true;
}
/** Cada fuego quieto tira de la inclinación del piso hacia él: el canto de la losa que lo mira se enciende y el de atrás se hunde. */
function rasparFuegos(d: DatosSuelo, GW: number, GH: number, lx: Float32Array, ly: Float32Array) {
  const F = d.fuegos; for (let k = 0; k + 4 < F.length; k += 5) {
    const x = F[k], y = F[k + 1], h = F[k + 2] / 16, r = F[k + 3] / 16 * 0.8, f = F[k + 4], i0 = Math.max(0, Math.floor((x - r) * 2)), i1 = Math.min(GW - 1, Math.ceil((x + r) * 2)), j0 = Math.max(0, Math.floor((y - r) * 2)), j1 = Math.min(GH - 1, Math.ceil((y + r) * 2));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x - i / 2, dy = y - j / 2, D = Math.hypot(dx, dy); if (D > r || D < 0.25) continue; const a = (1 - D / r) ** 1.4; if (a < 0.03 || !seVe(d, x, y, i / 2, j / 2)) continue; const q = (f * a * 2.6) / Math.sqrt(D * D + h * h * 0.6 + 0.3), o = j * GW + i; lx[o] += dx * q; ly[o] += dy * q; }
  }
  for (let o = 0; o < lx.length; o++) { const m = Math.hypot(lx[o], ly[o]); if (m > 3.2) { lx[o] *= 3.2 / m; ly[o] *= 3.2 / m; } }
}
function suavizar(a: Float32Array, W: number, H: number) { const b = a.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; a[o] = b[o] * 0.4 + (b[o - 1] + b[o + 1] + b[o - W] + b[o + W]) * 0.15; } }

// ------------------------------------------------------------------ un trozo
export interface TrozoSuelo { px: Uint32Array; alto: Uint8Array; rel: Uint32Array | null; alt: Uint32Array | null; bri: Uint32Array | null; liq: boolean; vacio: boolean; /** Los puntos de agua del trozo (son agujeros en `px`): los pinta agua_pintor.ts por debajo, varias veces por segundo. */ agua: AguaTrozo | null }
const BAY = Int8Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]); // (0 a 15: la trama entre un tono y el siguiente)
/** La segunda fase del dibujo: corrido un número entero de baldosas (así los dameros siguen parejos). */
const F2X = 80, F2Y = 200;
const NS = N_TROZO / 8 + 1, MC = 16;
const filaW: Float32Array[] = [], filaF = new Float32Array(NS), filaT = new Float32Array(NS), filaO = new Float32Array(NS), filaC = new Float32Array(NS), filaX = new Float32Array(NS), filaY = new Float32Array(NS), filaD = new Float32Array(NS), filaL = new Float32Array(NS), filaS = new Float32Array(NS), filaH = new Float32Array(NS);
// los candidatos de un tramo de 8 puntos, en arreglos sueltos (nada de objetos por punto)
const cT = new Int32Array(MC), cF = new Int32Array(MC), cB = new Int32Array(MC), cR = new Int32Array(MC), cW = new Float32Array(MC), cDW = new Float32Array(MC), cP = new Float32Array(MC), cDP = new Float32Array(MC), cX: (TexSuelo | null)[] = new Array(MC).fill(null);

export function pintarTrozo(C: Campo, X0: number, Y0: number, conRel: boolean): TrozoSuelo {
  Y0 += C.d.mx * 16;
  const N = N_TROZO, { d, tex, GW, GH } = C, nT = d.tipos.length, FN = fino(), hayEmi = tex.some((t) => t?.hayEmi);
  while (filaW.length < nT) filaW.push(new Float32Array(NS));
  const JU = d.junta, liq = d.liq, LAVA = d.liquido === 'lava' && !!d.lavaViva, lava = d.liquido === 'lava' && !LAVA, QUI = C.qui, mxU = GW - 1.001, mxV = GH - 1.001, fase = C.fase, raspa = conRel ? 0 : 1, viva = d.viva && !lava, esRio = !!C.la, TAM = C.tam, mj = d.moja > 0; let hayLiq = false, algo = false, hayBri = false;
  // qué tipos pesan algo en este trozo (en una zona de seis pisos, un trozo suele tener dos o tres)
  const vivos: number[] = []; {
    const us = [X0, X0 + N], vs = [Y0, Y0 + N]; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const X of us) for (const Y of vs) { const u = (Y + X / 2) / 8, v = (Y - X / 2) / 8; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const a0 = Math.max(0, Math.floor(u0) - 4), a1 = Math.min(GW - 1, Math.ceil(u1) + 4), b0 = Math.max(0, Math.floor(v0) - 4), b1 = Math.min(GH - 1, Math.ceil(v1) + 4); if (a1 < a0 || b1 < b0) return { px: new Uint32Array(0), alto: new Uint8Array(0), rel: null, alt: null, bri: null, liq: false, vacio: true, agua: null };
    for (let t = 0; t < nT; t++) { if (t !== liq && !tex[t]) continue; const W = C.w[t]; let si = false; for (let j = b0; j <= b1 && !si; j++) for (let i = a0; i <= a1; i++) if (W[j * GW + i] >= 0.03) { si = true; break; } if (si) vivos.push(t); }
  }
  const nV = vivos.length, CH = C.ch, conAgua = d.viva && (!!CH || vivos.some((t) => (t === liq ? !lava : tex[t]?.agua))), M = conAgua ? M_AGUA : 0, NN = N * (N + M); if (conAgua) BORR.q.fill(0);
  let px = new Uint32Array(NN), alto = new Uint8Array(NN), rel = conRel ? new Uint32Array(NN) : null, alt = conRel ? new Uint32Array(NN) : null, bri = hayEmi ? new Uint32Array(NN) : null;
  const liqV = viva && liq >= 0 ? vivos.indexOf(liq) : -1, BR = LAVA && liqV >= 0, SD = C.sd, LA = C.la, LT = C.lt;
  for (let y = -M; y < N; y++) {
    const PY = Y0 + y; let suma = 0;
    // las muestras de la fila, cada 8 puntos
    for (let s = 0; s < NS; s++) {
      const PX = X0 + s * 8; let gu = (PY + PX / 2) / 8, gv = (PY - PX / 2) / 8; const fuera = gu < -1 || gv < -1 || gu > GW || gv > GH;
      gu = gu < 0 ? 0 : gu > mxU ? mxU : gu; gv = gv < 0 ? 0 : gv > mxV ? mxV : gv; const iu = gu | 0, iv = gv | 0, a = gu - iu, b = gv - iv, o = iv * GW + iu, o2 = o + GW, k00 = (1 - a) * (1 - b), k10 = a * (1 - b), k01 = (1 - a) * b, k11 = a * b;
      const O = fuera ? 0 : C.osc[o] * k00 + C.osc[o + 1] * k10 + C.osc[o2] * k01 + C.osc[o2 + 1] * k11; filaO[s] = O; suma += O;
      for (let q = 0; q < nV; q++) { const W = C.w[vivos[q]]; filaW[q][s] = W[o] * k00 + W[o + 1] * k10 + W[o2] * k01 + W[o2 + 1] * k11; }
      filaF[s] = fase[o] * k00 + fase[o + 1] * k10 + fase[o2] * k01 + fase[o2 + 1] * k11;
      filaT[s] = C.ton[o] * k00 + C.ton[o + 1] * k10 + C.ton[o2] * k01 + C.ton[o2 + 1] * k11;
      filaC[s] = C.cal[o] * k00 + C.cal[o + 1] * k10 + C.cal[o2] * k01 + C.cal[o2 + 1] * k11;
      if (raspa) { filaX[s] = C.lx[o] * k00 + C.lx[o + 1] * k10 + C.lx[o2] * k01 + C.lx[o2 + 1] * k11; filaY[s] = C.ly[o] * k00 + C.ly[o + 1] * k10 + C.ly[o2] * k01 + C.ly[o2 + 1] * k11; } else filaX[s] = filaY[s] = 0;
      filaH[s] = CH ? CH[o] * k00 + CH[o + 1] * k10 + CH[o2] * k01 + CH[o2 + 1] * k11 : 0;
      if (liqV >= 0) { filaD[s] = SD![o] * k00 + SD![o + 1] * k10 + SD![o2] * k01 + SD![o2 + 1] * k11; if (esRio) {
        // (lejos del cauce no hay largo que valga: se toma el de las esquinas que sí lo tienen, para que la corriente no dé un salto en la orilla)
        let q = 0, l = 0, t = 0; if (SD![o] > -60) { q += k00; l += LA![o] * k00; t += LT![o] * k00; } if (SD![o + 1] > -60) { q += k10; l += LA![o + 1] * k10; t += LT![o + 1] * k10; } if (SD![o2] > -60) { q += k01; l += LA![o2] * k01; t += LT![o2] * k01; } if (SD![o2 + 1] > -60) { q += k11; l += LA![o2 + 1] * k11; t += LT![o2 + 1] * k11; }
        filaL[s] = q > 0 ? l / q : 0; filaS[s] = q > 0 ? t / q : 0; } }
    }
    if (suma <= 0.001) continue; algo = true;
    // dónde cae la fila en la textura (fase 1 y fase 2)
    let ty1 = ((PY % 320) + 320) % 320, dx1 = 0; if (ty1 >= 160) { ty1 -= 160; dx1 = -320; } let ty2 = (((PY + F2Y) % 320) + 320) % 320, dx2 = F2X; if (ty2 >= 160) { ty2 -= 160; dx2 -= 320; }
    const fb1 = ty1 * TW, fb2 = ty2 * TW, by = (PY & 3) * 4, fn = (PY & 255) << 8;
    for (let s = 0; s < NS - 1; s++) {
      const o0 = filaO[s], o1 = filaO[s + 1]; if (o0 <= 0.004 && o1 <= 0.004) continue;
      const f0 = filaF[s], f1 = filaF[s + 1], xs = s * 8, PXs = X0 + xs; let nc = 0;
      for (let q = 0; q < nV; q++) {
        const a = filaW[q][s], b = filaW[q][s + 1]; if (a < 0.03 && b < 0.03) continue; const t = vivos[q];
        if (t === liq) { cT[nc] = t; cX[nc] = null; cW[nc] = a; cDW[nc] = (b - a) / 8; nc++; continue; }
        const X = tex[t]!, dura = X.dura, mA = dura ? 0.72 : 0.60, mB = dura ? 0.28 : 0.40;
        for (let F = 0; F < 2; F++) {
          if (F ? !(f0 > mB || f1 > mB) : !(f0 < mA || f1 < mA)) continue; cT[nc] = t; cF[nc] = F; cX[nc] = X; cW[nc] = a; cDW[nc] = (b - a) / 8; cR[nc] = F ? fb2 : fb1; cB[nc] = (((PXs + (F ? dx2 : dx1)) % TW) + TW) % TW;
          let p0 = 1, p1 = 1; if (!dura) { p0 = paso(0.36, 0.64, f0); p1 = paso(0.36, 0.64, f1); if (!F) { p0 = 1 - p0; p1 = 1 - p1; } } cP[nc] = p0; cDP[nc] = (p1 - p0) / 8; nc++;
        }
      }
      if (!nc) continue;
      let est = d.aguaEst; if (est === 1 && TAM) { let iu = ((PY + PXs / 2) / 8 + 0.5) | 0, iv = ((PY - PXs / 2) / 8 + 0.5) | 0; iu = iu < 0 ? 0 : iu >= GW ? GW - 1 : iu; iv = iv < 0 ? 0 : iv >= GH ? GH - 1 : iv; if (TAM[iv * GW + iu] < 100) est = 2; } else if (LAVA && est === 0 && QUI) { let iu = ((PY + PXs / 2 + 2) / 8 + 0.5) | 0, iv = ((PY - PXs / 2 - 2) / 8 + 0.5) | 0; iu = iu < 0 ? 0 : iu >= GW ? GW - 1 : iu; iv = iv < 0 ? 0 : iv >= GH ? GH - 1 : iv; if (QUI[iv * GW + iu]) est = 2; } const qLiq = 129 + d.aguaPal + est * 32;
      const dt = (filaT[s + 1] - filaT[s]) / 8, dO = (o1 - o0) / 8, dc = (filaC[s + 1] - filaC[s]) / 8, dX = (filaX[s + 1] - filaX[s]) / 8, dY = (filaY[s + 1] - filaY[s]) / 8; let T = filaT[s], O = o0, K = filaC[s], LX = filaX[s], LY = filaY[s]; const at0 = (y + M) * N + xs;
      if (nc === 1 && cX[0]) {
        // un piso solo (casi todo el mundo): copiar con su tono
        const h0 = filaH[s], dh = (filaH[s + 1] - h0) / 8;
        const br0 = BR ? filaD[s] : -99, brd = BR ? (filaD[s + 1] - br0) * 0.125 : 0, conBr = BR && (br0 > -44 || filaD[s + 1] > -44);
        const X = cX[0]!, ton = X.ton, mat = X.mat, lut = X.lut, emi = X.emi, nx = X.nx, ny = X.ny, al = X.alt, R0 = cR[0], agV = d.viva ? X.agua : null; let x = cB[0];
        for (let i = 0; i < 8; i++, T += dt, O += dO, K += dc, LX += dX, LY += dY) {
          const id = R0 + x; if (++x >= TW) x = 0; if (O <= 0.004) continue; const at = at0 + i, m = mat[id], em = emi[m];
          if (h0 + dh * i > al[id] * 0.007874 && !em) { charcoLluvia(X, id, at, PXs + i, PY, T, O, h0 + dh * i); alto[at] = 255; continue; }
          if (agV && agV[m]) { charcoTex(X, id, at, PXs + i, PY, T, O); alto[at] = 255; continue; } let q = ((em ? ton[id] : ton[id] + T + nx[id] * LX + ny[id] * LY + (mj ? moja(nx[id], ny[id], al[id], h0 + dh * i, LX, LY) : 0)) + BAY[by | (i & 3)]) >> 4; q = q < 0 ? 0 : q > 63 ? 63 : q;
          const col = lut[(m << 6) | q]; let R = col & 255, G = (col >> 8) & 255, B = (col >> 16) & 255; if (em) { if (q > 20) { bri![at] = col; hayBri = true; } } else { R = R * (1 + K * 0.055); B = B * (1 - K * 0.075); }
          if (conBr) { let v = (br0 + brd * i + 44) / 48; if (v > 0) { v = v > 1 ? 1 : v * v; R = R * (1 + v * 1.05) + v * 24; G = G * (1 + v * 0.12) + v * 4; B *= 1 - v * 0.38; } }
          if (O < 0.995) { R *= O; G *= O; B *= O; } px[at] = (0xff000000 | ((B > 255 ? 255 : B) << 16) | ((G > 255 ? 255 : G) << 8) | (R > 255 ? 255 : R)) >>> 0; alto[at] = al[id];
          if (rel) { const a = nx[id], b = ny[id], c = Math.sqrt(Math.max(0, 16129 - a * a - b * b)); rel[at] = (0xff000000 | ((c + 128) << 16) | ((b + 128) << 8) | (a + 128)) >>> 0; alt![at] = (0xff000000 | Math.max(0, Math.min(6, Math.round(al[id] * X.esc)))) >>> 0; }
        }
        continue;
      }
      // varios pisos (o dos fases): gana el que asoma más; las piezas duras están enteras o no están
      for (let i = 0; i < 8; i++, T += dt, O += dO, K += dc, LX += dX, LY += dY) {
        if (O <= 0.004) continue; const at = at0 + i, PX = PXs + i, r = FN[fn | (PX & 255)] / 250; let mejor = -9, seg = -9, mC = -1, mI = 0, mN = 0, rell = -1, rellW = 0, hubo = false, wl = 0, sl = -9, tS = -9, tC = -1, tI = 0;
        for (let c = 0; c < nc; c++) {
          const w = cW[c] + cDW[c] * i, X = cX[c];
          if (!X) { wl = w; const sc = w * 1.55 - 0.42 + r * 0.10; sl = sc; if (sc > mejor) { seg = mejor; mejor = sc; mC = c; } else if (sc > seg) seg = sc; continue; }
          let x = cB[c] + i; if (x >= TW) x -= TW; const I = cR[c] + x, h = X.alt[I] * 0.007874; let sc: number;
          if (X.dura) {
            // el centro de la pieza decide: con su propio azar, para que el borde no sea una línea
            if (w > rellW) { rellW = w; rell = c; } if (hubo) continue;
            let iu = ((2 * PY + PX + X.dx![I]) / 16 + 0.5) | 0, iv = ((2 * PY - PX + X.dy![I]) / 16 + 0.5) | 0; iu = iu < 0 ? 0 : iu >= GW ? GW - 1 : iu; iv = iv < 0 ? 0 : iv >= GH ? GH - 1 : iv; const oc = iv * GW + iu;
            if (C.w[cT[c]][oc] + (X.pid![I] * 0.00392 - 0.5) * 0.36 <= 0.46 || (fase[oc] >= 0.5) !== (cF[c] === 1)) continue; hubo = true; sc = 0.28 + h * 1.12; // (la primera pieza que está manda: la de otro piso queda cortada por ella, no a pedazos)
          } else { const pf = cP[c] + cDP[c] * i; sc = w * pf * 1.5 + (h - 0.5) * 0.5 + r * 0.42 - (pf < 0.02 ? 1 : 0); }
          if (sc > tS) { tS = sc; tC = c; tI = I; }
          if (sc > mejor) { seg = mejor; mejor = sc; mC = c; mI = I; mN = X.dura ? 0 : r * 0.36; } else if (sc > seg) seg = sc;
        }
        let X: TexSuelo | null = mC >= 0 ? cX[mC] : null, extra = 0;
        if (mejor - (JUNTA_RAYADA ? 0 : mN) < 0.2 && rell >= 0) { // entre pieza y pieza no quedó nada: lo que hay debajo (sin el grano fino: decidía punto por punto y dejaba rayitas negras en las losas junto al musgo o la arena, 23 dic 2026, `__juntaRayada`)
          const j = JU[cT[rell]], J = j >= 0 ? tex[j] : null; let x: number; if (J) { x = (((PX + dx1) % TW) + TW) % TW; X = J; mI = fb1 + x; extra = -70; } else { x = cB[rell] + i; if (x >= TW) x -= TW; X = cX[rell]; mI = cR[rell] + x; }
        } else if (mC < 0) { let k = 0; while (k < nc - 1 && !cX[k]) k++; if (!cX[k]) continue; let x = cB[k] + i; if (x >= TW) x -= TW; X = cX[k]; mI = cR[k] + x; }
        if (!X && viva) {
          // el agua viva: qué hondo, por dónde corre y qué fondo se ve
          const D = filaD[s] + (filaD[s + 1] - filaD[s]) * i * 0.125, mg = mejor - tS; let fon = 0, dep: number, a1: number, a2: number, b1: number, b2: number;
          let F: TexSuelo | null = tC >= 0 ? cX[tC] : null, fI = tI; if (!F && rell >= 0) { const j = JU[cT[rell]]; F = j >= 0 ? tex[j] : null; let x = (((PX + dx1) % TW) + TW) % TW; fI = fb1 + x; }
          if (LAVA) { const l = esRio ? filaL[s] + (filaL[s + 1] - filaL[s]) * i * 0.125 : PY + PX / 2, t = esRio ? filaS[s] + (filaS[s + 1] - filaS[s]) * i * 0.125 : PY - PX / 2; dep = Math.min(D * 11, mg * 170); a1 = l * 1.4; b1 = t * 1.4 + 128; a2 = l * 0.9; b2 = t * 0.9 + 40; }
          else if (esRio) { const l = filaL[s] + (filaL[s + 1] - filaL[s]) * i * 0.125, t = filaS[s] + (filaS[s + 1] - filaS[s]) * i * 0.125; dep = Math.min(D * 17, mg * 170); a1 = l * 0.9; b1 = t * 2.4 + 128; a2 = l * 0.6 + 70; b2 = t * 1.5 + 40; }
          else if (est === 1) { dep = Math.min(D * 1.55, mg * 200); a1 = D * 1.15; b1 = PX * 0.30 + PY * 0.55; a2 = PX * 0.9 + 37; b2 = PY * 2.1 + 91; }
          else { dep = Math.min(D * 7, mg * 170); a1 = PX * 0.55; b1 = PY * 1.5; a2 = PX * 0.9 + 37; b2 = PY * 2.1 + 91; }
          if (F && dep < 110 && !LAVA) { let q = (F.ton[fI] + T) >> 4; q = q < 0 ? 0 : q > 63 ? 63 : q; fon = F.lut[(F.mat[fI] << 6) | q]; }
          const L = O * (1 + (T < 0 ? T * 0.0011 : 0)) * 255; BORR.q[at] = qLiq; BORR.dep[at] = dep < 0 ? 0 : dep > 255 ? 255 : dep; BORR.c1[at] = (Math.floor(a1) & 255) | ((Math.floor(b1) & 255) << 8); BORR.c2[at] = (Math.floor(a2) & 255) | ((Math.floor(b2) & 255) << 8); BORR.fon[at] = fon; BORR.luz[at] = L < 0 ? 0 : L > 255 ? 255 : L; alto[at] = 255; continue;
        }
        if (!X) {
          // el líquido: un agujero con su hondura encima, más claro y con espuma contra la orilla
          hayLiq = true; const m = mejor - seg; let a: number, R: number, G: number, B: number;
          if (lava) { if (m < 0.10) { a = 0.75; R = 22; G = 8; B = 5; } else { a = Math.max(0, 0.35 - m) * 0.9; R = 30; G = 8; B = 4; } }
          else if (m < 0.055 && r > -0.18) { a = 0.55; R = 150; G = 168; B = 164; } else if (m < 0.16) { a = 0.34; R = 46; G = 60; B = 58; } else { a = Math.min(0.5, Math.max(0, (wl - 0.6) * 1.1)) + Math.max(0, -T / 1008) * 1.2; R = 2; G = 5; B = 8; }
          a = 1 - (1 - Math.min(0.92, a)) * Math.min(1, O * 1.15); if (O < 0.97 && a > 0.5) { R *= O; G *= O; B *= O; }
          px[at] = ((Math.round(a * 255) << 24) | (B << 16) | (G << 8) | R) >>> 0; alto[at] = 255; continue;
        }
        // junto a un líquido, la tierra va mojada (o quemada)
        const u = viva ? mejor - sl : mejor - seg; if (wl > 0.12 && u < 0.30) extra -= 150 * (1 - u / 0.30);
        const id = mI, m = X.mat[id], em = X.emi[m];
        const hC = CH ? filaH[s] + (filaH[s + 1] - filaH[s]) * i * 0.125 : 0; if (hC > X.alt[id] * 0.007874 && !em && wl < 0.05) { charcoLluvia(X, id, at, PX, PY, T, O, hC); alto[at] = 255; continue; }
        if (d.viva && X.agua && X.agua[m]) { charcoTex(X, id, at, PX, PY, T, O); alto[at] = 255; continue; } let q = ((em ? X.ton[id] : X.ton[id] + T + extra + X.nx[id] * LX + X.ny[id] * LY + (mj ? moja(X.nx[id], X.ny[id], X.alt[id], hC, LX, LY) : 0)) + BAY[by | (i & 3)]) >> 4; q = q < 0 ? 0 : q > 63 ? 63 : q;
        const col = X.lut[(m << 6) | q]; let R = col & 255, G = (col >> 8) & 255, B = (col >> 16) & 255; if (em) { if (q > 20) { bri![at] = col; hayBri = true; } } else { R = R * (1 + K * 0.055); B = B * (1 - K * 0.075); }
        if (BR) { let v = (filaD[s] + (filaD[s + 1] - filaD[s]) * i * 0.125 + 44) / 48; if (v > 0) { v = v > 1 ? 1 : v * v; R = R * (1 + v * 1.05) + v * 24; G = G * (1 + v * 0.12) + v * 4; B *= 1 - v * 0.38; } } // (la lava enciende la piedra de al lado)
        if (O < 0.995) { R *= O; G *= O; B *= O; } px[at] = (0xff000000 | ((B > 255 ? 255 : B) << 16) | ((G > 255 ? 255 : G) << 8) | (R > 255 ? 255 : R)) >>> 0; alto[at] = X.alt[id];
        if (rel) { const a = X.nx[id], b = X.ny[id], c = Math.sqrt(Math.max(0, 16129 - a * a - b * b)); rel[at] = (0xff000000 | ((c + 128) << 16) | ((b + 128) << 8) | (a + 128)) >>> 0; alt![at] = (0xff000000 | Math.max(0, Math.min(6, Math.round(X.alt[id] * X.esc)))) >>> 0; }
        // la arena que lame el mar: la ola sube y baja por encima (el punto pasa a ser del agua, con su arena de fondo)
        if (wl > 0.05 && est === 1 && viva && u < 0.55 && !em) { BORR.q[at] = 129 + d.aguaPal + 3 * 32; BORR.dep[at] = Math.min(255, u * 464); BORR.c1[at] = (Math.floor(PX * 0.30 + PY * 0.55) & 255) << 8; BORR.c2[at] = (Math.floor(PX * 0.9 + 37) & 255) | ((Math.floor(PY * 2.1 + 91) & 255) << 8); BORR.fon[at] = px[at]; BORR.luz[at] = 255; px[at] = 0; alto[at] = 255; if (rel) rel[at] = alt![at] = 0; }
      }
    }
  }
  let agua: AguaTrozo | null = null;
  if (conAgua) { orillas(d, px, X0, LAVA); if (C.pie.length) piedras(C, X0, Y0, px, alto); agua = juntarAgua(px, fuegosEn(d, X0, Y0), tibioDe(d, X0, Y0), (X0 / N) * 31 + Y0 / N); const c = M * N; px = px.slice(c); alto = alto.slice(c); if (rel) { rel = rel.slice(c); alt = alt!.slice(c); } if (bri) bri = bri.slice(c); }
  if (d.isla) { if (cantoIsla(C, X0, Y0, px, alto)) algo = true; }
  return { px, alto, rel, alt, bri: hayBri ? bri : null, liq: hayLiq, vacio: !algo, agua };
}
/** Lo mojado: todo más oscuro (la piedra bebe), con un brillo frío y fino en los cantos que miran al cielo y la orilla del charco empapada. */
function moja(nx: number, ny: number, al: number, h: number, LX: number, LY: number): number { const b = -nx * 0.35 - ny - 52, c = nx * LX + ny * LY - 60; return -62 + (b > 0 ? b * 3.1 * (al > 60 ? 1 : 0.35) : 0) + (c > 0 ? Math.min(420, c * 2.6) : 0) - (h > 0 ? Math.max(0, 1 - (al * 0.007874 - h) * 6) * 110 : 0); }
/** Un punto de charco de lluvia: el agua llenó lo hondo de la textura y el piso se ve abajo. */
function charcoLluvia(X: TexSuelo, id: number, at: number, PX: number, PY: number, T: number, O: number, h: number) {
  let q = (X.ton[id] + T - 40) >> 4; q = q < 0 ? 0 : q > 63 ? 63 : q; const L = O * (1 + (T < 0 ? T * 0.0011 : 0)) * 255, dep = 14 + (h - X.alt[id] * 0.007874) * 250;
  BORR.q[at] = P_LLUVIA; BORR.dep[at] = dep > 235 ? 235 : dep; BORR.c1[at] = ((PX * 141) >> 8 & 255) | (((PY * 384) >> 8 & 255) << 8); BORR.c2[at] = (((PX * 230) >> 8) + 37 & 255) | ((((PY * 538) >> 8) + 91 & 255) << 8); BORR.fon[at] = X.lut[(X.mat[id] << 6) | q]; BORR.luz[at] = L < 0 ? 0 : L > 255 ? 255 : L;
}
const P_LLUVIA = 1 + PALETAS.indexOf('arroyo') + 2 * 32;
/** Un punto de charco de la textura: espejo quieto, con lo hondo que cae y su barro en el fondo. */
function charcoTex(X: TexSuelo, id: number, at: number, PX: number, PY: number, T: number, O: number) {
  const m = X.mat[id], e = X.ea, h = X.hon![id]; let q = (X.ton[id] + T) >> 4; q = q < 0 ? 0 : q > 63 ? 63 : q; const L = O * (1 + (T < 0 ? T * 0.0011 : 0)) * 255;
  BORR.q[at] = X.agua![m]; BORR.dep[at] = h; BORR.c1[at] = ((PX * 141 * e) >> 8 & 255) | (((PY * (e > 1 ? 560 : 384)) >> 8 & 255) << 8); BORR.c2[at] = (((PX * 230 * e) >> 8) + 37 & 255) | ((((PY * (e > 1 ? 760 : 538)) >> 8) + 91 & 255) << 8); BORR.fon[at] = X.lut[(m << 6) | q]; BORR.luz[at] = L < 0 ? 0 : L > 255 ? 255 : L;
}
/** Estampa las piedras del arroyo: medio huevo mojado con su luz de arriba a la izquierda, la línea oscura del agua al pie y la espuma que deja río abajo. */
function piedras(C: Campo, X0: number, Y0: number, px: Uint32Array, alto: Uint8Array) {
  const N = N_TROZO, P = C.pie, { q, dep, luz } = BORR, g = C.tex.find((t) => t?.id === 'lajas_musgo') ?? C.tex.find((t) => t?.id === 'empedrado') ?? C.tex.find((t) => t) ?? null; if (!g) return; const lut = g.lut;
  for (let k = 0; k < P.length; k += 5) {
    const cx = P[k] - X0, cy = P[k + 1] - Y0 + M_AGUA, rx = P[k + 2], h = P[k + 3], sm = P[k + 4]; if (cx < -30 || cy < -20 || cx > N + 30 || cy > N + M_AGUA + 30) continue; const ry = rx * 0.5;
    // la espuma: la corriente baja hacia la izquierda y abajo; donde la piedra la parte se junta y detrás deja una cola
    for (let y = Math.max(0, Math.floor(cy - ry - 3)); y < Math.min(N + M_AGUA, cy + ry + 14); y++) for (let x = Math.max(0, Math.floor(cx - rx - 26)); x < Math.min(N, cx + rx + 4); x++) { const at = y * N + x; if (!q[at]) continue; const dx = (x - cx) / rx, dy = (y - cy) / ry, D = Math.hypot(dx, dy), lar = -(x - cx) * 0.89 + (y - cy) * 0.45, anc = Math.abs((x - cx) * 0.45 + (y - cy) * 0.89); if (D < 1.45) { dep[at] = Math.min(dep[at], (D - 1) * 60); if (D < 1.2 && dy > 0) luz[at] *= 0.6; } else if (lar > 0 && lar < 24 && Math.abs(anc - rx * 0.55) < 1.6 + lar * 0.06) dep[at] = Math.min(dep[at], 8 + lar * 2.4); }
    for (let y = Math.max(0, Math.floor(cy - ry - h - 1)); y < Math.min(N + M_AGUA, cy + ry + 1); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(N, cx + rx + 1); x++) {
      // (nada de medias pelotas: el contorno se quiebra en caras, cada cara con su luz, y al pie queda la franja mojada)
      const dx = (x - cx) / rx, w = 1 - dx * dx; if (w <= 0) continue; const qb = Math.floor((dx + 1) * 2.2 + sm * 3), sal = 0.80 + hash2(qb, k, 5) * 0.34, b = cy + ry * Math.sqrt(w), a = cy - (ry * 0.65 + h * sal) * Math.pow(w, 0.36); if (y < a || y > b) continue; const at = y * N + x; if (!q[at] && !px[at]) continue;
      const e = (y - a) / (b - a), tapa = e < 0.42 - dx * 0.16; let lu = (tapa ? 0.60 : 0.30) - dx * 0.17 + (hash2(qb, k, 11) - 0.5) * 0.14 + (hash2(Math.floor(x / 2), y, 7) - 0.5) * 0.13; if (e > 0.74) lu *= 0.55; if (y - a < 1.2 && dx < 0.35) lu += 0.16; let t = Math.round((lu * 0.80 + (sm - 0.5) * 0.08) * 63 + BAY[((y & 3) * 4) | (x & 3)] / 16 - 0.5); t = t < 0 ? 0 : t > 63 ? 63 : t; px[at] = lut[t]; q[at] = 0; alto[at] = 120;
    }
  }
}
/** Las orillas: el agua queda más abajo que la tierra. Contra la orilla de arriba se ve el corte (la tierra mojada y en sombra) y el agua de abajo va oscura. */
function orillas(d: DatosSuelo, px: Uint32Array, X0: number, lava = false) {
  const N = N_TROZO, F = N + M_AGUA, { q, luz, ori } = BORR, S = d.semilla | 0;
  for (let x = 0; x < N; x++) {
    let k = 99, tierra = 0, H = 0, nl = 99; const alto = d.cara > 0 ? d.cara + Math.round((vn((X0 + x) / 9, 5, S + 95) - 0.5) * 2.6) : 0;
    for (let y = 0; y < F; y++) {
      const at = y * N + x, w = q[at];
      // (la orilla de acá, contra la lava: el canto de la piedra se enciende)
      if (!w) { const c = px[at]; if (c) { tierra = c; k = 0; if (lava && nl < 3) { const f = nl === 0 ? 0.58 : nl === 1 ? 0.26 : 0.1; px[at] = (0xff000000 | (Math.round(((c >> 16) & 255) * (1 - f) + 22 * f) << 16) | (Math.round(((c >> 8) & 255) * (1 - f) + 92 * f) << 8) | Math.round((c & 255) * (1 - f) + 232 * f)) >>> 0; } nl++; } else { k = 99; nl = 99; } continue; } nl = 0;
      if (k > 30) { ori[at] = 0; continue; } k++; H = w & 128 ? (((w - 129) >> 5) === 3 ? 0 : alto) : 1;
      if (lava) { // (el corte de la orilla de allá, alumbrado desde abajo)
        if (k <= H && tierra) { const e = k / H, f = 0.10 + 0.52 * e * e, v = 0.44 * (0.80 + hash2(((X0 + x) / 3) | 0, k >> 1, 19) * 0.34); px[at] = (0xff000000 | (Math.round(((tierra >> 16) & 255) * v + 8 * f) << 16) | (Math.round(((tierra >> 8) & 255) * v + 74 * f) << 8) | Math.min(255, Math.round((tierra & 255) * v + 214 * f))) >>> 0; q[at] = 0; } continue;
      }
      if (k <= H && tierra) { const v = (k === 1 ? 0.62 : 0.42) * (0.86 + ((x * 7 + y * 3) % 5) * 0.05); px[at] = (0xff000000 | (Math.round(((tierra >> 16) & 255) * v * 0.92) << 16) | (Math.round(((tierra >> 8) & 255) * v * 0.95) << 8) | Math.round((tierra & 255) * v)) >>> 0; q[at] = 0; }
      else { const v = k - H; if (v <= 3) luz[at] = luz[at] * (0.5 + v * 0.14); ori[at] = H < 2 ? (v < 9 ? 26 - v : 0) : v < 26 ? 38 - Math.round((v * 20) / (4 + H * 3)) : 0; if (ori[at] > 200) ori[at] = 0; }
    }
  }
}
/** Los fuegos quietos que pueden reflejarse en el agua de este trozo: x, y del pie, hasta dónde baja la columna y su fuerza. */
function fuegosEn(d: DatosSuelo, X0: number, Y0: number): [number, number, number, number][] {
  const o: [number, number, number, number][] = [], F = d.fuegos; for (let k = 0; k + 4 < F.length; k += 5) { const x = (F[k] - F[k + 1]) * 16 - X0, y = (F[k] + F[k + 1]) * 8 - Y0, al = Math.min(130, F[k + 2] * 2.2 + 24); if (x < -170 || x > 426 || y > 350 || y + al < 0) continue; o.push([x, y, al, F[k + 4]]); } return o;
}
/** El color del fuego más cercano al medio del trozo. */
function tibioDe(d: DatosSuelo, X0: number, Y0: number): [number, number, number] {
  let m = 1e9, r: [number, number, number] = [255, 150, 60]; const F = d.fuegos, c = d.fuegoCol; if (!c) return r;
  for (let k = 0, i = 0; k + 4 < F.length; k += 5, i += 3) { const D = Math.hypot((F[k] - F[k + 1]) * 16 - X0 - 128, ((F[k] + F[k + 1]) * 8 - Y0 - 128) * 1.6); if (D < m) { m = D; r = [c[i], c[i + 1], c[i + 2]]; } } return r;
}

// ------------------------------------------------------------------ las islas: el canto de la losa sobre el vacío
/** Hay piso en ese punto (con el borde comido por el tiempo) y hacia qué lado se acaba. */
function bordeIsla(d: DatosSuelo, u: number, v: number): number {
  const bx = Math.floor(u / 80), by = Math.floor(v / 80), NW = d.tw * 2 + 1, hay = (x: number, y: number) => x >= 0 && y >= 0 && x < d.tw && y < d.th && d.nodos[(y * 2 + 1) * NW + x * 2 + 1] >= 0;
  if (!hay(bx, by)) return -1; const a = u - bx * 80, b = v - by * 80; let e = 99;
  if (!hay(bx - 1, by)) e = Math.min(e, a); if (!hay(bx + 1, by)) e = Math.min(e, 80 - a); if (!hay(bx, by - 1)) e = Math.min(e, b); if (!hay(bx, by + 1)) e = Math.min(e, 80 - b);
  if (e > 12) { if (!hay(bx - 1, by - 1)) e = Math.min(e, Math.hypot(a, b)); if (!hay(bx + 1, by - 1)) e = Math.min(e, Math.hypot(80 - a, b)); if (!hay(bx - 1, by + 1)) e = Math.min(e, Math.hypot(a, 80 - b)); if (!hay(bx + 1, by + 1)) e = Math.min(e, Math.hypot(80 - a, 80 - b)); }
  return e;
}
const come = (u: number, v: number, S: number) => Math.max(0, (vn(u / 11, v / 11, S + 61) - 0.42) * 9 + (vn(u / 4, v / 4, S + 62) - 0.5) * 3);
function cantoIsla(C: Campo, X0: number, Y0: number, px: Uint32Array, alto: Uint8Array): boolean {
  const N = N_TROZO, { d } = C, S = d.semilla | 0, ALTO = 58; let hubo = false;
  // la primera pasada borra lo que quedó del otro lado del borde comido; la segunda cuelga el canto
  const t0 = C.tex.find((t, k) => t && k !== d.mugre) ?? null; if (!t0) return false;
  for (let x = 0; x < N; x++) {
    const PX = X0 + x; let ult = -9999, lado = 0, hc = 0, su = 0;
    for (let y = -ALTO; y < N; y++) {
      const PY = Y0 + y, u = PY + PX / 2 + 0.5, v = PY - PX / 2 + 0.5, e = bordeIsla(d, u, v), hay = e >= 0 && e > come(u, v, S);
      if (hay) { ult = PY; const mu = 80 - (((u % 80) + 80) % 80), mv = 80 - (((v % 80) + 80) % 80); lado = mu < mv ? 1 : 0; su = lado ? v : u; hc = 20 + vn(su / 26, 3 + lado * 9, S + 71) * 30 + (vn(su / 7, 8, S + 72) - 0.5) * 12; if (y >= 0 && e < 3.2 + come(u, v, S)) { const at = y * N + x, c = px[at]; if (c) { const k = lado ? 0.72 : 1.16; px[at] = (0xff000000 | (Math.min(255, ((c >> 16) & 255) * k) << 16) | (Math.min(255, ((c >> 8) & 255) * k) << 8) | Math.min(255, (c & 255) * k)) >>> 0; } } hubo ||= y >= 0; continue; }
      if (y < 0) continue; const at = y * N + x, h = PY - ult;
      if (h > hc || ult < -9000) { px[at] = 0; alto[at] = 0; continue; }
      // la cara: hiladas de roca con sus grietas, clara la que mira a la izquierda y en sombra la otra, y se pierde abajo
      const est = vn(su / 40, h / 5.5, S + 81), gr = vn(su / 5, h / 9, S + 82), k = h / hc; let t = (lado ? 0.24 : 0.44) + (est - 0.5) * 0.34 + (gr - 0.5) * 0.22 - k * 0.34; if (h < 2) t += lado ? 0.05 : 0.16; if (Math.abs(vn(su / 13, h / 30, S + 83) - 0.5) < 0.035) t -= 0.18;
      let q = (Math.round(t * 1008) + BAY[((PY & 3) * 4) | (at & 3)]) >> 4; q = q < 0 ? 0 : q > 63 ? 63 : q; const c = t0.lut[q], m = 1 - k * 0.75; px[at] = (0xff000000 | ((((c >> 16) & 255) * m) << 16) | ((((c >> 8) & 255) * m) << 8) | ((c & 255) * m)) >>> 0; alto[at] = 0; hubo = true;
    }
  }
  return hubo;
}
