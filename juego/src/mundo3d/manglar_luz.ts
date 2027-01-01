// La luz del Manglar Negro, compuesta antes que nada. Es una idea, no un ambiente: **la luz son ellas**. Cada rana tiene sus luciérnagas, las luciérnagas alumbran el piso, y donde se callan se apagan las dos cosas juntas: lo que queda es oscuridad de verdad.
//   Hay dos luces y no se confunden. La amarilla verdosa y viva, que parpadea en oleadas, está donde canta alguien: encima de lo feo que sostiene. La de nácar, pareja y quieta, que no es de nadie, está en el barro liso: es lo más lindo del mapa, y ahí no canta ninguna.
//   Va pintada en una lámina chica que anda con el héroe (96 x 96 celdas, una por punto) y se rehace en cada cuadro: lo fijo (nácar, antorchas, el fuego del Templo) más lo de ellas por lo que dejan los huecos. No cuesta ni una luz ni un dibujo, y es igual en el teléfono.
//   **Mover una luz es cambiar su renglón en `FOCOS`.** `__manglarGris = true` antes de cargar deja la de antes.
import * as T from 'three';
import type { Ambiente } from './luz';
import { ru } from './manglar_ruido';
import { cel, H, MANGLES, mapa, MARINEROS, QUE, SENTADOS, W, type Coro } from './manglar_forma';

const G = globalThis as any, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v));
export const enGris = () => !!G.__manglarGris;
type C3 = [number, number, number];
/** De qué es cada luz fija. */
export const TINTA: Record<'nacar' | 'farol' | 'fuego' | 'hundida' | 'hueso' | 'jade' | 'barro', C3> = { nacar: [1, 0.93, 0.8], farol: [1, 0.55, 0.21], fuego: [1, 0.42, 0.13], hundida: [0.14, 0.66, 0.66], hueso: [0.86, 0.92, 0.82], jade: [0.12, 0.52, 0.4], barro: [1, 0.8, 0.6] };
/** (a, b) en la pantalla, hasta dónde llega, de qué es, cuánto. Estas no se apagan con nadie. */
export const FOCOS: [number, number, number, keyof typeof TINTA, number][] = [
  // por dónde se entra: el último farol de la calzada. De ahí para allá, ellas
  [-163, -5.4, 9, 'farol', 0.62],
  // el embarcadero de los que esperaban: la antorcha sigue prendida
  [-24, 90, 11, 'fuego', 0.8],
  // el barco: lo que queda prendido en la cabina, y la claridad del cielo en la cubierta
  [-25, -50.6, 7, 'farol', 0.62], [-5, -49.5, 15, 'hueso', 0.2], [12, -47.5, 10, 'hueso', 0.18], /* (y la del agua, que le sube por el casco) */ [-23, -35, 11, 'nacar', 0.36], [-8, -33.5, 12, 'nacar', 0.34], [7, -34.5, 11, 'nacar', 0.3], [18, -38, 9, 'nacar', 0.26],
  // los que contestaron: una claridad que no es de nadie, en el agua que miran
  [-29, 10, 20, 'nacar', 0.1],
  // las dos bocas: el Templo arde, la Ciudad alumbra desde abajo
  [113, 64, 15, 'fuego', 0.72], [107, 69.5, 9, 'fuego', 0.5], [118, -66, 17, 'hundida', 0.9], [110, -66, 10, 'hundida', 0.5],
  // el Último Seco: las botas en fila y lo que dejaron
  [72.4, -7.6, 7, 'nacar', 0.24], [62.6, -6.4, 7, 'nacar', 0.14],
  // el Espejo: una claridad de nada, para que se lea quién está parado en él
  [121, 0, 30, 'nacar', 0.13],
];
const ORI = -10, NS = 296, n = 96, /** cuánto alumbran sobre el piso */ VIVA: C3 = [0.82, 1, 0.24];
/** Lo que alumbra siempre (tres colores) y cuánto alumbran ellas en cada celda. */
let F: Float32Array | null = null, D: Float32Array | null = null;
function pinta(C: Coro) {
  const M = mapa(), N = NS * NS; F = new Float32Array(N * 3); D = new Float32Array(N); const B: Record<number, [C3, number]> = { [QUE.isla]: [[0.5, 0.74, 0.62], 0.075], [QUE.raiz]: [[0.74, 0.78, 0.6], 0.1], [QUE.fango]: [TINTA.barro, 0.19], [QUE.vado]: [TINTA.jade, 0.16], [QUE.barco]: [TINTA.hueso, 0.13], [QUE.tabla]: [TINTA.hueso, 0.13], [QUE.calzada]: [[0.66, 0.74, 0.62], 0.1], [QUE.espejo]: [TINTA.jade, 0.06], [QUE.choza]: [[0.5, 0.7, 0.6], 0.06] };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x, q = M.traga[o] ? [TINTA.barro, 0.25] as [C3, number] : B[M.que[o]] ?? [TINTA.jade, 0.03], e = ((y - ORI) * NS + x - ORI) * 3; for (let c = 0; c < 3; c++) F[e + c] = q[0][c] * q[1]; }
  // (el nácar no termina en raya: se va de a poco hacia el agua)
  for (let k = 0; k < 2; k++) { const A = F.slice(); for (let y = 1; y < NS - 1; y++) for (let x = 1; x < NS - 1; x++) for (let c = 0; c < 3; c++) { const o = (y * NS + x) * 3 + c; F[o] = (A[o] * 4 + (A[o - 3] + A[o + 3] + A[o - NS * 3] + A[o + NS * 3]) * 2) / 12; } }
  const echa = (X: number, Y: number, r: number, f: (k: number, o: number) => void) => { for (let y = Math.max(0, Math.floor(Y - r - ORI)); y <= Math.min(NS - 1, Math.ceil(Y + r - ORI)); y++) for (let x = Math.max(0, Math.floor(X - r - ORI)); x <= Math.min(NS - 1, Math.ceil(X + r - ORI)); x++) { const d = Math.hypot(x + ORI + 0.5 - X, y + ORI + 0.5 - Y) / r; if (d < 1) f((1 - d * d) ** 2, y * NS + x); } };
  for (const [a, b, r, q, k] of FOCOS) { const [x, y] = cel(a, b), c = TINTA[q]; echa(x, y, r, (f, o) => { for (let e = 0; e < 3; e++) F![o * 3 + e] += c[e] * k * f; }); }
  for (const [a, b] of [...SENTADOS, ...MARINEROS.map((q) => [q.a, q.b])]) { const [x, y] = cel(a, b); echa(x, y, 4, (f, o) => { for (let e = 0; e < 3; e++) F![o * 3 + e] += TINTA.nacar[e] * 0.42 * f; }); } /* (a los que se sientan les queda una claridad que no es de nadie) */
  for (let i = 0; i < C.n; i++) echa(C.x[i], C.y[i], 3.9, (f, o) => { D![o] += f * 0.3; }); for (const [a, b] of MANGLES) { const [x, y] = cel(a, b); echa(x, y, 6.4, (f, o) => { D![o] += f * 0.3; }); } for (let o = 0; o < N; o++) { const x = o % NS, y = Math.floor(o / NS); D[o] = 0.9 * (1 - Math.exp(-D[o] * 1.25)) * (0.3 + 1.16 * ru(x * 0.085 + 3, y * 0.085)); } /* (a charcos: unas ranas tienen más luciérnagas que otras) */ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x; if (M.traga[o] || M.que[o] === QUE.fango) D[(y - ORI) * NS + x - ORI] *= 0.12; } /* (en el barro liso no cae ni la luz de ellas: las dos no se mezclan) */
}
const REB = { c: new T.Color(4.3, 4.3, 4.3), cuerpo: new T.Color(0.6, 0.72, 0.62), calma: new T.Vector2(0.1, 0.5), t: null as T.Texture | null, m: new T.Vector4(0, 0, 1 / n, 2) }, CUEVA = new T.Vector4(0, 0.5, 2.5, G.__turbaSeca ? 0 : 0.8), FILO = new T.Color(0.95, 1.16, 0.9);
/** El aire: casi negro, verde y mojado. El relámpago es lo único que alumbra todo. */
export function aire(A: Ambiente) {
  A.lunaD.set(0.5, 0.8, -0.34).normalize(); A.lunaC.setRGB(0.32, 0.47, 0.46); A.cielo.setRGB(0.052, 0.098, 0.086); A.suelo.setRGB(0.03, 0.045, 0.036); A.relleno.setRGB(0.13, 0.19, 0.18); A.niebla.den = 0.0115; A.niebla.alto = 5; A.niebla.ruido = 0.55; A.niebla.c.setRGB(0.011, 0.022, 0.022); A.niebla.luna = 0.2; A.niebla.abre = 6; A.brumaH = 0.25; A.vin = 0.5; A.espejo = 0.4; A.exp = 1.32; A.sat = 1.05;
  A.rebote = REB; A.filo = FILO; A.cueva = CUEVA;
}
const SEN = Float32Array.from({ length: 1024 }, (_, i) => Math.sin((i / 1024) * Math.PI * 2)), RAIZ2 = Uint8Array.from({ length: 2049 }, (_, i) => Math.round(Math.sqrt(i / 2048) * 255));
/** La lámina que anda con uno. */
export class Lamina {
  A = new Uint8Array(n * n * 4); S = new Float32Array(n * n); CO = new Float32Array(n); t: T.DataTexture; private k = 0; /** qué tanto cantan hoy (1 todas) */ gen = 1;
  constructor(C: Coro) { pinta(C); this.t = new T.DataTexture(this.A, n, n, T.RGBAFormat, T.UnsignedByteType); this.t.minFilter = this.t.magFilter = T.LinearFilter; REB.t = this.t; }
  paso(hx: number, hz: number, t: number, Hu: { x: number; y: number; r: number; k: number }[], nivel: number) {
    CUEVA.x = nivel; if (this.k++ & 1) return; /* (treinta veces por segundo alcanza: lo que se mueve despacio no lo nota nadie) */ const ox = Math.round(hx) - n / 2, oz = Math.round(hz) - n / 2, { A, S, CO } = this, g = this.gen; S.fill(1);
    for (const h of Hu) { if (h.k < 0.01) continue; const r1 = h.r * 1.16 + 0.6, r0 = h.r * 0.7; for (let j = Math.max(0, Math.floor(h.y - r1 - oz)); j <= Math.min(n - 1, Math.ceil(h.y + r1 - oz)); j++) for (let i = Math.max(0, Math.floor(h.x - r1 - ox)); i <= Math.min(n - 1, Math.ceil(h.x + r1 - ox)); i++) { const d = Math.hypot(ox + i + 0.5 - h.x, oz + j + 0.5 - h.y); if (d >= r1) continue; const u = lim(0, 1, (d - r0) / (r1 - r0)); S[j * n + i] *= 1 - h.k * (1 - u * u * (3 - 2 * u)); } }
    for (let i = 0; i < n; i++) CO[i] = (t * 0.9 - (ox + i + 0.5) * 0.11 + Math.sin((ox + i + 0.5) * 0.07) * 2) * 162.97 + 1024 * 64; const K = 2048 / 1.25, KL = 2048 / 1.1;
    const lar = G.__mirador3d ? 99 : 34; /* (solo lo que entra en la pantalla, que es un rombo) */ for (let j = 0; j < n; j++) { const gy = oz + j - ORI, fz = (oz + j + 0.5) * 0.11 * 162.97, v0 = j - n / 2, i0 = Math.max(0, n / 2 - lar * 1.42 + Math.abs(v0) | 0), i1 = Math.min(n, n / 2 + lar * 1.42 - Math.abs(v0) | 0); for (let i = i0; i < i1; i++) { const o = j * n + i, e = o * 4, gx = ox + i - ORI; if (gx < 0 || gy < 0 || gx >= NS || gy >= NS) { A[e] = A[e + 1] = A[e + 2] = A[e + 3] = 0; continue; } const q = gy * NS + gx, v = D![q] * S[o] * g * (0.66 + 0.4 * (0.5 + 0.5 * SEN[((CO[i] - fz) | 0) & 1023])), ql = 0.26 + 0.74 * S[o] /* (donde alguien calla se va también lo que no era de ellas) */, r = F![q * 3] * ql + VIVA[0] * v, gr = F![q * 3 + 1] * ql + VIVA[1] * v, b = F![q * 3 + 2] * ql + VIVA[2] * v; A[e] = RAIZ2[Math.min(2048, (r * K) | 0)]; A[e + 1] = RAIZ2[Math.min(2048, (gr * K) | 0)]; A[e + 2] = RAIZ2[Math.min(2048, (b * K) | 0)]; A[e + 3] = RAIZ2[Math.min(2048, ((r * 0.3 + gr * 0.55 + b * 0.15) * KL) | 0)]; } }
    REB.m.set(ox, oz, 1 / n, 2); this.t.needsUpdate = true;
  }
  tira() { this.t.dispose(); if (REB.t === this.t) REB.t = null; F = D = null; }
}
export const luzManglar = { REB, CUEVA, FILO };
