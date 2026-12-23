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

export const N_TROZO = 256;
const TW = 640, TH = 160;

export interface TexSuelo {
  id: string; ton: Int16Array; alt: Uint8Array; mat: Uint8Array; lut: Uint32Array; emi: Uint8Array; hayEmi: boolean;
  dura: boolean; dx: Int8Array | null; dy: Int8Array | null; pid: Uint8Array | null; nx: Int8Array; ny: Int8Array; esc: number;
}
export interface MetaSuelos { p: Record<string, { m: string[]; a: number; b: number; d?: 1 }>; r: Record<string, string>; e: string[] }

/** De los puntos de la imagen a lo que usa el pintor: tono en dieciseisavos de los 64 de la rampa, alto 0 a 127, material, y la inclinación. */
export function armarTex(id: string, px: Uint8ClampedArray | Uint8Array, meta: MetaSuelos): TexSuelo {
  const m = meta.p[id], n = TW * TH, ton = new Int16Array(n), alt = new Uint8Array(n), mat = new Uint8Array(n), nx = new Int8Array(n), ny = new Int8Array(n), dura = !!m.d;
  for (let i = 0, o = 0; i < n; i++, o += 4) { ton[i] = Math.round((px[o] / 254 * 1.25 - 0.15) * 63 * 16); alt[i] = px[o + 1] >> 1; mat[i] = (px[o + 2] + 8) >> 5; }
  let dx: Int8Array | null = null, dy: Int8Array | null = null, pid: Uint8Array | null = null;
  if (dura) { dx = new Int8Array(n); dy = new Int8Array(n); pid = new Uint8Array(n); for (let i = 0, o = n * 4; i < n; i++, o += 4) { dx[i] = px[o] - 128; dy[i] = px[o + 1] - 128; pid[i] = px[o + 2]; } }
  // la inclinación en las coordenadas del piso (para la luz que raspa el relieve): el dibujo se repite corrido, bajar 160 corre 320
  const esc = (m.b - m.a) / 127, val = (x: number, y: number) => { if (y < 0) { y += TH; x += 320; } else if (y >= TH) { y -= TH; x -= 320; } x = ((x % TW) + TW) % TW; return alt[y * TW + x]; };
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const hx = (val(x + 1, y) - val(x - 1, y)) * 0.5 * esc, hy = (val(x, y + 1) - val(x, y - 1)) * 0.5 * esc, hu = hx + hy * 0.5, hv = -hx + hy * 0.5, l = 1 / Math.sqrt(hu * hu + hv * hv + 1.6);
    nx[y * TW + x] = Math.round(-hu * l * 127); ny[y * TW + x] = Math.round(-hv * l * 127);
  }
  const lut = new Uint32Array(m.m.length * 64), emi = new Uint8Array(8); let hayEmi = false;
  m.m.forEach((q, k) => { const b = de64(meta.r[q]); for (let i = 0; i < 64; i++) lut[k * 64 + i] = (0xff000000 | (b[i * 3 + 2] << 16) | (b[i * 3 + 1] << 8) | b[i * 3]) >>> 0; if (meta.e.includes(q)) { emi[k] = 1; hayEmi = true; } });
  return { id, ton, alt, mat, lut, emi, hayEmi, dura, dx, dy, pid, nx, ny, esc };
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
  /** El tipo que es un líquido vivo (-1 ninguno) y cuál. */ liq: number; liquido: '' | 'agua' | 'pantano' | 'lava';
  /** Islas sobre el vacío: el canto de la losa se ve. */ isla: boolean;
  /** Fuegos quietos: x, y (celdas), alto (puntos), radio (puntos), fuerza; de a cinco. */ fuegos: Float32Array;
  /** Por celda: 1 si tapa la luz (muros, roca, columnas). */ tapa: Uint8Array;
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
}
function distancia(GW: number, GH: number, f: (i: number, j: number) => boolean, tope: number): Float32Array {
  const D = new Float32Array(GW * GH).fill(tope), a = 8, b = 11.3;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (f(i, j)) D[j * GW + i] = 0;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const o = j * GW + i; let v = D[o]; if (!v) continue; if (i) v = Math.min(v, D[o - 1] + a); if (j) { v = Math.min(v, D[o - GW] + a); if (i) v = Math.min(v, D[o - GW - 1] + b); if (i < GW - 1) v = Math.min(v, D[o - GW + 1] + b); } D[o] = v; }
  for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--) { const o = j * GW + i; let v = D[o]; if (!v) continue; if (i < GW - 1) v = Math.min(v, D[o + 1] + a); if (j < GH - 1) { v = Math.min(v, D[o + GW] + a); if (i < GW - 1) v = Math.min(v, D[o + GW + 1] + b); if (i) v = Math.min(v, D[o + GW - 1] + b); } D[o] = v; }
  return D;
}
export function armarCampo(d: DatosSuelo, tex: (TexSuelo | null)[]): Campo {
  const GW = d.W * 2 + 1, GH = d.H * 2 + 1, nT = d.tipos.length, n = GW * GH, S = d.semilla | 0, NW = d.tw * 2 + 1, NH = d.th * 2 + 1;
  const w = d.tipos.map(() => new Float32Array(n)), fase = new Float32Array(n), ton = new Float32Array(n), osc = new Float32Array(n), cal = new Float32Array(n);
  const cel = (i: number, j: number, q: (v: number) => boolean, arr: Uint8Array) => { const x1 = i >> 1, y1 = j >> 1, x0 = i & 1 ? x1 : x1 - 1, y0 = j & 1 ? y1 : y1 - 1; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < d.W && y < d.H && q(arr[y * d.W + x])) return true; return false; };
  const dMuro = distancia(GW, GH, (i, j) => cel(i, j, (v) => v === 1, d.muro) || cel(i, j, (v) => v === 1, d.cel), 200), dCosa = distancia(GW, GH, (i, j) => cel(i, j, (v) => v === 2, d.muro), 200);
  const LZ = [1, 0, 0.4, 0]; // cuánta luz lleva cada clase de celda
  const luzCel = (x: number, y: number) => (x < 0 || y < 0 || x >= d.W || y >= d.H ? 0 : LZ[d.cel[y * d.W + x]]);
  const pesos = new Float32Array(nT), ext = d.relieve > 0;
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
    for (let t = 0; t < nT; t++) { let q = (pesos[t] / tot) * (1 - g); if (t === d.mugre) q += g; w[t][o] = q; }
    // dos fases del mismo dibujo que se turnan por zonas de varias baldosas
    fase[o] = Math.max(0, Math.min(1, 0.5 + (vn(u / 250 + 7, v / 250, S + 21) - 0.5) * 3.4 + (vn(u / 90, v / 90, S + 22) - 0.5) * 0.9));
    // el tono: manchas grandes y medianas, el medio gastado, la sombra de contacto y las lomas
    const m1 = vn(u / 330, v / 330, S + 31), m2 = vn(u / 120, v / 120, S + 32), m3 = vn(u / 44, v / 44, S + 33);
    let t = (m1 - 0.5) * 0.15 + (m2 - 0.5) * 0.10 + (m3 - 0.5) * 0.05;
    t -= 0.24 * Math.exp(-D / 7) + 0.13 * Math.exp(-D / 26) + 0.17 * Math.exp(-Dc / 5) + 0.06 * Math.exp(-Dc / 16);
    if (d.alturas) { const x = Math.min(d.W - 1, i >> 1), y = Math.min(d.H - 1, j >> 1), a0 = d.alturas[y * d.W + x], ax = d.alturas[y * d.W + Math.min(d.W - 1, x + 1)] - a0, ay = d.alturas[Math.min(d.H - 1, y + 1) * d.W + x] - a0; t += Math.max(-0.07, Math.min(0.055, -(ax * 1.1 + ay * 1.6) * 1.35)) * d.relieve; }
    ton[o] = t * 63 * 16; cal[o] = (vn(u / 260, v / 260 + 5, S + 41) - 0.5) * 2;
    // la luz: la roca negra y el vacío se comen el borde en menos de una celda, el relleno queda en penumbra
    const lu = (i + (vn(u / 19, v / 19, S + 51) - 0.5) * 1.5) / 2 - 0.5, lv = (j + (vn(u / 19, v / 19, S + 52) - 0.5) * 1.5) / 2 - 0.5, fx = Math.floor(lu), fy = Math.floor(lv), a = lu - fx, b = lv - fy;
    osc[o] = (luzCel(fx, fy) * (1 - a) + luzCel(fx + 1, fy) * a) * (1 - b) + (luzCel(fx, fy + 1) * (1 - a) + luzCel(fx + 1, fy + 1) * a) * b;
  }
  // (el relieve crudo de las lomas viene por celda: se suaviza una vez para que no se lea la grilla)
  if (d.alturas) suavizar(ton, GW, GH);
  const lx = new Float32Array(n), ly = new Float32Array(n); rasparFuegos(d, GW, GH, lx, ly);
  return { d, tex, GW, GH, w, fase, ton, osc, cal, lx, ly };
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
export interface TrozoSuelo { px: Uint32Array; alto: Uint8Array; rel: Uint32Array | null; alt: Uint32Array | null; bri: Uint32Array | null; liq: boolean; vacio: boolean }
const BAY = Int8Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]); // (0 a 15: la trama entre un tono y el siguiente)
/** La segunda fase del dibujo: corrido un número entero de baldosas (así los dameros siguen parejos). */
const F2X = 80, F2Y = 200;
const NS = N_TROZO / 8 + 1, MC = 16;
const filaW: Float32Array[] = [], filaF = new Float32Array(NS), filaT = new Float32Array(NS), filaO = new Float32Array(NS), filaC = new Float32Array(NS), filaX = new Float32Array(NS), filaY = new Float32Array(NS);
// los candidatos de un tramo de 8 puntos, en arreglos sueltos (nada de objetos por punto)
const cT = new Int32Array(MC), cF = new Int32Array(MC), cB = new Int32Array(MC), cR = new Int32Array(MC), cW = new Float32Array(MC), cDW = new Float32Array(MC), cP = new Float32Array(MC), cDP = new Float32Array(MC), cX: (TexSuelo | null)[] = new Array(MC).fill(null);

export function pintarTrozo(C: Campo, X0: number, Y0: number, conRel: boolean): TrozoSuelo {
  const N = N_TROZO, { d, tex, GW, GH } = C, nT = d.tipos.length, px = new Uint32Array(N * N), alto = new Uint8Array(N * N), FN = fino();
  const rel = conRel ? new Uint32Array(N * N) : null, alt = conRel ? new Uint32Array(N * N) : null, hayEmi = tex.some((t) => t?.hayEmi), bri = hayEmi ? new Uint32Array(N * N) : null;
  while (filaW.length < nT) filaW.push(new Float32Array(NS));
  const JU = d.junta, liq = d.liq, lava = d.liquido === 'lava', mxU = GW - 1.001, mxV = GH - 1.001, fase = C.fase, raspa = conRel ? 0 : 1; let hayLiq = false, algo = false, hayBri = false;
  // qué tipos pesan algo en este trozo (en una zona de seis pisos, un trozo suele tener dos o tres)
  const vivos: number[] = []; {
    const us = [X0, X0 + N], vs = [Y0, Y0 + N]; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const X of us) for (const Y of vs) { const u = (Y + X / 2) / 8, v = (Y - X / 2) / 8; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const a0 = Math.max(0, Math.floor(u0) - 4), a1 = Math.min(GW - 1, Math.ceil(u1) + 4), b0 = Math.max(0, Math.floor(v0) - 4), b1 = Math.min(GH - 1, Math.ceil(v1) + 4); if (a1 < a0 || b1 < b0) return { px, alto, rel, alt, bri: null, liq: false, vacio: true };
    for (let t = 0; t < nT; t++) { if (t !== liq && !tex[t]) continue; const W = C.w[t]; let si = false; for (let j = b0; j <= b1 && !si; j++) for (let i = a0; i <= a1; i++) if (W[j * GW + i] >= 0.03) { si = true; break; } if (si) vivos.push(t); }
  }
  const nV = vivos.length;
  for (let y = 0; y < N; y++) {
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
      const dt = (filaT[s + 1] - filaT[s]) / 8, dO = (o1 - o0) / 8, dc = (filaC[s + 1] - filaC[s]) / 8, dX = (filaX[s + 1] - filaX[s]) / 8, dY = (filaY[s + 1] - filaY[s]) / 8; let T = filaT[s], O = o0, K = filaC[s], LX = filaX[s], LY = filaY[s]; const at0 = y * N + xs;
      if (nc === 1 && cX[0]) {
        // un piso solo (casi todo el mundo): copiar con su tono
        const X = cX[0]!, ton = X.ton, mat = X.mat, lut = X.lut, emi = X.emi, nx = X.nx, ny = X.ny, al = X.alt, R0 = cR[0]; let x = cB[0];
        for (let i = 0; i < 8; i++, T += dt, O += dO, K += dc, LX += dX, LY += dY) {
          const id = R0 + x; if (++x >= TW) x = 0; if (O <= 0.004) continue; const at = at0 + i, m = mat[id], em = emi[m]; let q = ((em ? ton[id] : ton[id] + T + nx[id] * LX + ny[id] * LY) + BAY[by | (i & 3)]) >> 4; q = q < 0 ? 0 : q > 63 ? 63 : q;
          const col = lut[(m << 6) | q]; let R = col & 255, G = (col >> 8) & 255, B = (col >> 16) & 255; if (em) { if (q > 20) { bri![at] = col; hayBri = true; } } else { R = R * (1 + K * 0.055); B = B * (1 - K * 0.075); }
          if (O < 0.995) { R *= O; G *= O; B *= O; } px[at] = (0xff000000 | ((B > 255 ? 255 : B) << 16) | (G << 8) | (R > 255 ? 255 : R)) >>> 0; alto[at] = al[id];
          if (rel) { const a = nx[id], b = ny[id], c = Math.sqrt(Math.max(0, 16129 - a * a - b * b)); rel[at] = (0xff000000 | ((c + 128) << 16) | ((b + 128) << 8) | (a + 128)) >>> 0; alt![at] = (0xff000000 | Math.max(0, Math.min(6, Math.round(al[id] * X.esc)))) >>> 0; }
        }
        continue;
      }
      // varios pisos (o dos fases): gana el que asoma más; las piezas duras están enteras o no están
      for (let i = 0; i < 8; i++, T += dt, O += dO, K += dc, LX += dX, LY += dY) {
        if (O <= 0.004) continue; const at = at0 + i, PX = PXs + i, r = FN[fn | (PX & 255)] / 250; let mejor = -9, seg = -9, mC = -1, mI = 0, rell = -1, rellW = 0, hubo = false, wl = 0;
        for (let c = 0; c < nc; c++) {
          const w = cW[c] + cDW[c] * i, X = cX[c];
          if (!X) { wl = w; const sc = w * 1.55 - 0.42 + r * 0.10; if (sc > mejor) { seg = mejor; mejor = sc; mC = c; } else if (sc > seg) seg = sc; continue; }
          let x = cB[c] + i; if (x >= TW) x -= TW; const I = cR[c] + x, h = X.alt[I] * 0.007874; let sc: number;
          if (X.dura) {
            // el centro de la pieza decide: con su propio azar, para que el borde no sea una línea
            if (w > rellW) { rellW = w; rell = c; } if (hubo) continue;
            let iu = ((PY + PX / 2 + X.dx![I]) / 8 + 0.5) | 0, iv = ((PY - PX / 2 + X.dy![I]) / 8 + 0.5) | 0; iu = iu < 0 ? 0 : iu >= GW ? GW - 1 : iu; iv = iv < 0 ? 0 : iv >= GH ? GH - 1 : iv; const oc = iv * GW + iu;
            if (C.w[cT[c]][oc] + (X.pid![I] * 0.00392 - 0.5) * 0.36 <= 0.46 || (fase[oc] >= 0.5) !== (cF[c] === 1)) continue; hubo = true; sc = 0.28 + h * 1.12; // (la primera pieza que está manda: la de otro piso queda cortada por ella, no a pedazos)
          } else { const pf = cP[c] + cDP[c] * i; sc = w * pf * 1.5 + (h - 0.5) * 0.5 + r * 0.42 - (pf < 0.02 ? 1 : 0); }
          if (sc > mejor) { seg = mejor; mejor = sc; mC = c; mI = I; } else if (sc > seg) seg = sc;
        }
        let X: TexSuelo | null = mC >= 0 ? cX[mC] : null, extra = 0;
        if (mejor < 0.2 && rell >= 0) { // entre pieza y pieza no quedó nada: lo que hay debajo
          const j = JU[cT[rell]], J = j >= 0 ? tex[j] : null; let x: number; if (J) { x = (((PX + dx1) % TW) + TW) % TW; X = J; mI = fb1 + x; extra = -70; } else { x = cB[rell] + i; if (x >= TW) x -= TW; X = cX[rell]; mI = cR[rell] + x; }
        } else if (mC < 0) { let k = 0; while (k < nc - 1 && !cX[k]) k++; if (!cX[k]) continue; let x = cB[k] + i; if (x >= TW) x -= TW; X = cX[k]; mI = cR[k] + x; }
        if (!X) {
          // el líquido: un agujero con su hondura encima, más claro y con espuma contra la orilla
          hayLiq = true; const m = mejor - seg; let a: number, R: number, G: number, B: number;
          if (lava) { if (m < 0.10) { a = 0.75; R = 22; G = 8; B = 5; } else { a = Math.max(0, 0.35 - m) * 0.9; R = 30; G = 8; B = 4; } }
          else if (m < 0.055 && r > -0.18) { a = 0.55; R = 150; G = 168; B = 164; } else if (m < 0.16) { a = 0.34; R = 46; G = 60; B = 58; } else { a = Math.min(0.5, Math.max(0, (wl - 0.6) * 1.1)) + Math.max(0, -T / 1008) * 1.2; R = 2; G = 5; B = 8; }
          a = 1 - (1 - Math.min(0.92, a)) * Math.min(1, O * 1.15); if (O < 0.97 && a > 0.5) { R *= O; G *= O; B *= O; }
          px[at] = ((Math.round(a * 255) << 24) | (B << 16) | (G << 8) | R) >>> 0; alto[at] = 255; continue;
        }
        // junto a un líquido, la tierra va mojada (o quemada)
        if (wl > 0.12 && mejor - seg < 0.30) extra -= 150 * (1 - (mejor - seg) / 0.30);
        const id = mI, m = X.mat[id], em = X.emi[m]; let q = ((em ? X.ton[id] : X.ton[id] + T + extra + X.nx[id] * LX + X.ny[id] * LY) + BAY[by | (i & 3)]) >> 4; q = q < 0 ? 0 : q > 63 ? 63 : q;
        const col = X.lut[(m << 6) | q]; let R = col & 255, G = (col >> 8) & 255, B = (col >> 16) & 255; if (em) { if (q > 20) { bri![at] = col; hayBri = true; } } else { R = R * (1 + K * 0.055); B = B * (1 - K * 0.075); }
        if (O < 0.995) { R *= O; G *= O; B *= O; } px[at] = (0xff000000 | ((B > 255 ? 255 : B) << 16) | (G << 8) | (R > 255 ? 255 : R)) >>> 0; alto[at] = X.alt[id];
        if (rel) { const a = X.nx[id], b = X.ny[id], c = Math.sqrt(Math.max(0, 16129 - a * a - b * b)); rel[at] = (0xff000000 | ((c + 128) << 16) | ((b + 128) << 8) | (a + 128)) >>> 0; alt![at] = (0xff000000 | Math.max(0, Math.min(6, Math.round(X.alt[id] * X.esc)))) >>> 0; }
      }
    }
  }
  if (d.isla) { if (cantoIsla(C, X0, Y0, px, alto)) algo = true; }
  return { px, alto, rel, alt, bri: hayBri ? bri : null, liq: hayLiq, vacio: !algo };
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
