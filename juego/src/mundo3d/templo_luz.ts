// La luz del Templo, compuesta antes que nada, y es una sola bajada: **arriba el día entra por la puerta rota y es frío; abajo no entra nada, y lo que alumbra es de ella.** Entre una y otra, cada rellano tiene una sola llama, puesta para mostrar algo.
//   Casi toda está pintada en una lámina (`CampoT`, 256 x 256), hecha al cargar con los focos de abajo y la roca que les tapa el paso, como en las Inundadas, el Nido y el Manglar. No cuesta ni una luz ni un dibujo y es igual en el teléfono. **Mover una luz es cambiar su renglón.**
//   Las escaleras de un mismo rellano reciben todas la misma: ninguna se ve más que otra (`ESCALERAS_K`). La buena no se distingue por la luz.
//   `__temploGris = true` antes de cargar deja las dos tierras en gris, con la luz y las obras de antes.
import * as T from 'three';
import type { Ambiente } from './luz';
import { adentroDe } from './temas3d';
import * as E from './escalones_forma';
import * as V from './vientre_forma';

export const enGris = () => !!(globalThis as any).__temploGris;
const lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v));
type C3 = [number, number, number];
/** De qué es cada luz. */
export const TINTA: Record<'dia' | 'frio' | 'hueso' | 'llama' | 'ambar' | 'nacar' | 'musgo' | 'agua', C3> = { /* (el nácar y el musgo son lo que da el sitio; el ámbar, lo que da ella) */ dia: [0.70, 0.96, 0.84], frio: [0.40, 0.56, 0.54], hueso: [0.92, 0.88, 0.70], llama: [1, 0.64, 0.32], ambar: [1, 0.76, 0.43], nacar: [0.56, 0.86, 0.74], musgo: [0.34, 0.54, 0.40], agua: [0.30, 0.78, 0.68] };
/** x, y, a qué altura arde (sobre ese piso), hasta dónde llega, de qué es, cuánto. */
export type Foco = [number, number, number, number, keyof typeof TINTA, number];
/** Cuánto recibe cada escalera, de las que bajan y de las que no. */ export const ESCALERAS_K = 0.62;
export const FOCOS_E: Foco[] = [
  /* (detrás de la pared tibia: lo que hay adentro también tiene luz) */ [201, 130.2, 5, 7, 'ambar', 0.55], [212, 130.2, 5, 7, 'ambar', 0.45],
  // el umbral: el día de costado, las seis caras, y los seis escalones
  [15, 33, 4.4, 16, 'dia', 0.8], [22, 33, 2.4, 8, 'dia', 0.34], [33, 26, 5.6, 10, 'dia', 0.5], [26, 27, 4, 7, 'dia', 0.24], [21, 12, 4, 8, 'hueso', 0.5],
  // la que cuenta con los dedos: la luz le sube desde la ofrenda
  [67, 34, 5, 10, 'frio', 0.55], [86.5, 27, 3, 15, 'hueso', 0.42], [86.5, 23.4, 2, 8, 'llama', 0.24], [88, 40, 6, 13, 'frio', 0.46],
  // el fuelle: lo que hay adentro, y nada más
  [82, 78, 5, 10, 'frio', 0.5], [70, 95.5, 3, 12, 'ambar', 0.75], [87, 94, 6, 13, 'frio', 0.45],
  // el que cuenta: la pared con todas las veces
  [128, 92, 5, 10, 'frio', 0.45], [147, 82, 4, 14, 'hueso', 0.72], [157, 96, 3, 7, 'llama', 0.42], [147, 98, 6, 12, 'nacar', 0.34],
  // las varas: el nácar, desde abajo
  [143, 138, 4, 10, 'nacar', 0.4], [128, 156, 3, 11, 'ambar', 0.5], [143, 157, 3, 14, 'nacar', 0.5], [158, 138, 3, 8, 'ambar', 0.34],
  // el último: la pared tibia
  [207, 140, 3, 16, 'ambar', 0.62], [207, 156, 5, 15, 'nacar', 0.34], [207, 168, 1, 7, 'ambar', 0.6],
  // las gargantas
  [54, 33, 4, 9, 'frio', 0.5], [82, 65, 4, 9, 'frio', 0.45], [116, 91, 4, 10, 'nacar', 0.42], [143, 126, 4, 9, 'nacar', 0.42], [182, 152, 4, 10, 'ambar', 0.5],
  // las vueltas: apenas, y una llama en cada rincón, la de alguien que se sentó ahí
  [97, 61, 4, 9, 'musgo', 0.5], [113, 58, 4, 9, 'musgo', 0.45], [127, 45, 4, 9, 'musgo', 0.5], [120, 31, 4, 9, 'musgo', 0.45], [138, 50, 2, 8, 'llama', 0.75], [115, 110, 4, 9, 'musgo', 0.5], [107, 126, 4, 9, 'musgo', 0.45], [92, 132, 4, 9, 'musgo', 0.5], [77, 128, 4, 9, 'musgo', 0.45], [102, 142, 2, 8, 'llama', 0.75],
  [160, 122, 4, 9, 'musgo', 0.5], [177, 119, 4, 9, 'musgo', 0.45], [191, 107, 4, 9, 'musgo', 0.5], [192, 91, 4, 9, 'musgo', 0.45], [178, 83, 4, 8, 'musgo', 0.5], [205, 106, 2, 8, 'llama', 0.75], [178, 172, 4, 9, 'musgo', 0.5], [168, 187, 4, 9, 'musgo', 0.45], [148, 191, 4, 9, 'musgo', 0.5], [136, 189, 4, 8, 'musgo', 0.45], [165, 200, 2, 8, 'llama', 0.75],
  [180, 96, 3, 6, 'llama', 0.6], [198, 197, 3, 11, 'hueso', 0.6],
];
/** El Vientre: cada bolsa con luz de la pared (`x, y` en el piso, al pie), y lo demás. */
export const FOCOS_V: Foco[] = [
  // la bajada tibia: el último resto de afuera entra con uno
  [11, 30, 5, 13, 'dia', 0.6], [22, 24, 3, 8, 'llama', 0.5], [24, 32, 6, 11, 'hueso', 0.34], [38, 36, 4, 6.88, 'ambar', 0.25],
  [48, 30, 4, 10.32, 'ambar', 0.46], [49, 40, 6, 12, 'nacar', 0.53], [57, 30, 3, 6.02, 'ambar', 0.31], [56, 52, 3, 7.74, 'ambar', 0.28],
  // los que duermen: una luz de noche para cada uno, y el cuarto en penumbra
  [61, 75, 7, 17, 'nacar', 0.53], [64, 65, 3, 7.74, 'ambar', 0.37], [50, 68, 3, 6.88, 'ambar', 0.34], [75, 70, 3, 6.88, 'ambar', 0.34], [56, 82, 3, 6.02, 'ambar', 0.22], [83, 83, 3, 6.88, 'ambar', 0.28], [92, 78, 3, 8, 'nacar', 0.50],
  [104, 68, 7, 18, 'agua', 0.66], [116, 74, 5, 10, 'agua', 0.34], [93, 70, 5, 9, 'agua', 0.30], [92, 60, 3, 7.74, 'ambar', 0.38], [109, 56, 3, 7.74, 'ambar', 0.38], [120, 64, 3, 7.74, 'ambar', 0.37], [101, 81, 3, 6.02, 'ambar', 0.22], [112, 84, 3, 7.74, 'ambar', 0.28],
  [103, 90, 5, 8, 'nacar', 0.52], [100, 97, 5, 8, 'nacar', 0.56], [97.5, 104, 5, 8, 'nacar', 0.58], [99, 111, 5, 8, 'nacar', 0.58], [103, 117, 5, 8, 'nacar', 0.56], [109, 120, 5, 8, 'nacar', 0.50], [106, 94, 3, 7.74, 'ambar', 0.31], [95, 105, 3, 7.74, 'ambar', 0.31], [98, 118, 3, 7.74, 'ambar', 0.31], [110, 125, 3, 7.74, 'ambar', 0.34], [27, 91, 3, 8.6, 'ambar', 0.34], [24, 86, 3, 7, 'nacar', 0.62], [124, 39, 3, 9.46, 'ambar', 0.37], [113, 49, 3, 7, 'nacar', 0.44], [40, 87, 3, 7, 'nacar', 0.44], [83, 99, 3, 7, 'hueso', 0.5], [93, 41, 3, 6.88, 'ambar', 0.46],
  // su sala: la luz es de ella y corre por el piso. En la orilla, bolsas vacías
  [146, 124, 5, 19, 'ambar', 0.42], [146, 109, 5, 13, 'nacar', 0.62], [131, 108, 3, 10.32, 'ambar', 0.34], [161, 108, 3, 10.32, 'ambar', 0.34], [121, 120, 3, 9.46, 'ambar', 0.31], [171, 118, 3, 9.46, 'ambar', 0.28], [146, 138, 7, 20, 'nacar', 0.56], [126, 134, 4, 12, 'agua', 0.52], [166, 136, 4, 12, 'agua', 0.52], [124, 110, 4, 9, 'agua', 0.34], [168, 126, 4, 9, 'agua', 0.34],
];

const TAM = 256, LADO = 262, ORI = -8;
/** La lámina. Cada foco llega hasta donde la roca lo deja. `alt`: la altura de lo que se pisa (99 la roca). `base`: la claridad que tiene siempre. */
export class CampoT {
  t: T.DataTexture; m = new T.Vector4(ORI, ORI, 1 / LADO, 2);
  constructor(alt: (x: number, y: number) => number, hueco: (x: number, y: number) => boolean, focos: { x: number; y: number; h: number; r: number; c: C3; k: number }[], base: (x: number, y: number, h: number) => C3) {
    const n = TAM, paso = LADO / n, B = new Float32Array(n * n * 3); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ORI + (i + 0.5) * paso, y = ORI + (j + 0.5) * paso, h = alt(x, y); if (h > 50) continue; const q = base(x, y, h), o = (j * n + i) * 3; B[o] = q[0]; B[o + 1] = q[1]; B[o + 2] = q[2]; }
    { const A0 = B.slice(), rr = 4; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 3; if (A0[o + 1] > 0) continue; let me = 99, mo = -1; for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= n || y >= n) continue; const q = (y * n + x) * 3, d = Math.hypot(a, b); if (A0[q + 1] > 0 && d < me) { me = d; mo = q; } } if (mo >= 0) { const k = 0.85 * (1 - (me - 1) / (rr + 0.5)); if (k > 0) for (let e = 0; e < 3; e++) B[o + e] = A0[mo + e] * k; } } }
    for (const q of focos) { const i0 = Math.max(0, Math.floor((q.x - q.r - ORI) / paso)), i1 = Math.min(n - 1, Math.ceil((q.x + q.r - ORI) / paso)), j0 = Math.max(0, Math.floor((q.y - q.r - ORI) / paso)), j1 = Math.min(n - 1, Math.ceil((q.y + q.r - ORI) / paso)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = ORI + (i + 0.5) * paso, y = ORI + (j + 0.5) * paso, d = Math.hypot(x - q.x, y - q.y); if (d >= q.r) continue; let a = alt(x, y), pa = 1; if (a > 50) a = q.h; if (hueco(x, y)) pa = 0.35; const m = Math.ceil(d * 1.1); for (let k = 1; k < m; k++) { const t = k / m, h = alt(q.x + (x - q.x) * t, q.y + (y - q.y) * t), r = q.h + (a + 0.9 - q.h) * t; if (h > 50) { if ((1 - t) * d > 1.8) pa *= 0.42; } else if (h > r + 0.3) pa *= 0.62; if (pa < 0.03) break; }
      const u = 1 - d / q.r, v = q.k * u * u * (3 - 2 * u) * pa, o = (j * n + i) * 3; B[o] += q.c[0] * v; B[o + 1] += q.c[1] * v; B[o + 2] += q.c[2] * v; } }
    const A = new Uint8Array(n * n * 4), K = [1, 2, 1]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = [0, 0, 0]; let w = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= n || y >= n) continue; const k = K[a + 1] * K[b + 1], o = (y * n + x) * 3; w += k; for (let e = 0; e < 3; e++) s[e] += B[o + e] * k; } const o = (j * n + i) * 4, l = (s[0] * 0.3 + s[1] * 0.55 + s[2] * 0.15) / w; for (let e = 0; e < 3; e++) A[o + e] = Math.min(255, Math.sqrt(s[e] / w / 1.25) * 255); A[o + 3] = Math.min(255, Math.sqrt(l / 1.1) * 255); }
    this.t = new T.DataTexture(A, n, n, T.RGBAFormat, T.UnsignedByteType); this.t.minFilter = this.t.magFilter = T.LinearFilter; this.t.needsUpdate = true;
  }
  tira() { this.t.dispose(); }
}
const mezcla = (a: C3, b: C3, t: number): C3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function campoE(): CampoT { const C = E.escalones(), W = E.W, H = E.H, en = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : Math.floor(y) * W + Math.floor(x)), F = FOCOS_E.map(([x, y, h, r, q, k]) => { const [a, b] = E.gira(x, y); return { x: a, y: b, h, r, q, k }; }); for (const q of E.TRAMOS) if (q.que !== 'once') { const [x, y] = E.ptTramo(q, q.n * E.FONDO * 0.5); F.push({ x, y, h: 2.6, r: 4 + q.n * 0.62, q: 'hueso', k: ESCALERAS_K }); } for (const q of E.HOYOS) F.push({ x: (q.r[0] + q.r[2]) / 2, y: (q.r[1] + q.r[3]) / 2, h: -5, r: 11, q: 'ambar', k: 0.7 * q.k });
  const alt = (x: number, y: number) => { const i = en(x, y); return i < 0 || !C.que[i] ? (i >= 0 && C.cel[i] === 3 ? -30 : 99) : C.alto[i]; }, hueco = (x: number, y: number) => { const i = en(x, y); return i >= 0 && C.cel[i] === 3; }; return new CampoT(alt, hueco, F.map((q) => { const a = alt(q.x, q.y); return { x: q.x, y: q.y, h: (a > 50 || a < -29 ? 0 : a) + q.h, r: q.r, c: TINTA[q.q], k: q.k }; }), (_x, _y, h) => { const t = lim(0, 1, -h / 27), c = mezcla([0.56, 0.78, 0.72], [0.60, 0.72, 0.52], t), k = h < -29 ? 0.03 : 0.145 - 0.02 * t; return [c[0] * k, c[1] * k, c[2] * k]; }); }
function campoV(): CampoT { const C = V.vientre(), en = (x: number, y: number) => (x < 0 || y < 0 || x >= V.W || y >= V.H ? -1 : V.ce(x, y)), alt = (x: number, y: number) => { const i = en(x, y); return i < 0 || !C.que[i] ? 99 : C.alto[i]; }; return new CampoT(alt, () => false, FOCOS_V.map(([x, y, h, r, q, k]) => { const a = alt(x, y); return { x, y, h: (a > 50 ? 0 : a) + h, r, c: TINTA[q], k }; }), (_x, _y, h) => { const t = lim(0, 1, -h / 9), c = mezcla([0.52, 0.76, 0.66], [0.46, 0.72, 0.56], t), k = 0.17; return [c[0] * k, c[1] * k, c[2] * k]; }); }

const REB = { c: new T.Color(4, 4, 4), cuerpo: new T.Color(0.66, 0.70, 0.60), calma: new T.Vector2(0.070, 0.55), t: null as T.Texture | null, m: new T.Vector4() }, CUEVA = new T.Vector4(-99, 0, 1.25, 0), FILO = new T.Color(0.92, 1.02, 0.94), HOYO = new T.Vector4(0, 0, 0.001, 0); let puerta: [number, number, number] = [-0.86, 0.50, 0.06];
/** El aire de las dos: lo que no alumbra nada es casi negro y verdoso. La luz de lejos entra por un solo sitio: la puerta rota (arriba), o el techo que se abre (abajo). */
export function aire(A: Ambiente, abajo: boolean) {
  adentroDe(A, { luna: 0.3, c: [1, 1, 0.9], cielo: 0.5, niebla: 0.012, nc: [0.012, 0.016, 0.012], exp: 1.5, obra: !abajo, roca: abajo ? 0.22 : 0.8 }); if (abajo) { A.lunaD.set(-0.32, 1, -0.10).normalize(); A.lunaC.setRGB(0, 0, 0); } else { A.lunaD.set(...puerta).normalize(); A.lunaC.setRGB(5.2, 6.4, 5.6); }
  if (abajo) { A.cielo.setRGB(0.064, 0.082, 0.074); A.suelo.setRGB(0.036, 0.036, 0.026); A.relleno.setRGB(0.120, 0.152, 0.132); } else { A.cielo.setRGB(0.082, 0.098, 0.082); A.suelo.setRGB(0.046, 0.044, 0.031); A.relleno.setRGB(0.158, 0.184, 0.150); } A.niebla.den = abajo ? 0.016 : 0.013; A.niebla.alto = abajo ? 5 : 6; A.niebla.luna = abajo ? 0.5 : 0.62; A.niebla.ruido = 0.75; if (abajo) A.niebla.c.setRGB(0.020, 0.019, 0.011); else A.niebla.c.setRGB(0.012, 0.017, 0.013); A.niebla.abre = 5; A.brumaH = 0.3;
  { const q = A.macizo; if (q) A.macizo = abajo ? [2.1, 2.5, 0.42, 0] : [1.6, 3.5, 0.5, 1]; } A.exp = abajo ? 1.56 : 1.68; A.vin = 0.5; A.sat = 1.06; A.espejo = abajo ? 0.26 : 0.16; A.negro = 0.008; A.somb.setRGB(-0.003, 0.004, 0.002); A.altas.setRGB(0.014, 0.009, -0.005); A.bajo.set(abajo ? -40 : -44, abajo ? -60 : -62, 0); A.alcance = 60; A.largoAire = 24;
  A.rebote = REB; A.filo = FILO; A.cueva = CUEVA; A.hoyo = HOYO;
}
let campo: CampoT | null = null;
export const luzTemplo = { HOYO, REB,
  pon(abajo: boolean) { campo?.tira(); campo = abajo ? campoV() : campoE(); REB.t = campo.t; REB.m.copy(campo.m); REB.c.setRGB(4, 4, 4); if (abajo) HOYO.set(0, 0, 0.001, 0); else { const [x, z] = E.gira(20.6, 33), q = E.alReves(); puerta = q ? [0.06, 0.50, -0.86] : [-0.86, 0.50, 0.06]; HOYO.set(x, z, 2.9, 0); } },
  /** Cuánto de todo lo pintado se ve ahora (el cuarenta lo apaga un momento, el río lo lava). */ apaga(k: number) { REB.c.setRGB(4 * k, 4 * k, 4 * k); },
  quita() { campo?.tira(); campo = null; REB.t = null; HOYO.set(0, 0, 0.001, 0); }, get campo() { return campo; }, get puerta() { return puerta; } };
