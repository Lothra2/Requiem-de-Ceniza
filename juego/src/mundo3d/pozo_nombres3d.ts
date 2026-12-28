// Lo tallado de las dos tierras del pozo. Arriba (El Pozo de los Nombres), una pirámide de escaleras al revés: las paredes que sostienen cada terraza con sus nombres cortados, los pares de tramos que bajan cruzados desde cada
// descanso, los cantos de losa, los postes con su candil, los nichos escalonados y la gran pared de la boca con los canteros que siguen colgados de sus sogas. Dónde va cada terraza lo dicen las cuentas de abajo.
import type { P2, Plano } from './mapas/plano';
import { Obra, OBRAS, PAÑOS, SUELTAN, type PañoDe, type Tramo } from './obra3d';
import { Cantero, marco, nor, type V3 } from './moldes3d';
import { trazos } from './cripta3d';

// ------------------------------------------------------------------ las medidas del pozo (el mapa, la obra y el guion preguntan acá)
const RA = Math.SQRT1_2, R2 = Math.SQRT2;
/** De dónde viene el sol (hacia él), sin medir. */
export const SOL: [number, number, number] = [0.58, 0.82, 0.12];

/** Las medidas del pozo: dónde empieza, cuánto se corta la esquina del fondo, cuánto baja cada terraza, dónde arranca cada una (contando desde la pared de la boca) y dónde se corta la obra. */
export const PN = { x0: 10, z0: 10, c: 31, ht: 3.2, n: 7, d: [0, 9.5, 15.5, 24.5, 30.5, 39.5, 45.5, 54.5], xe: 100, zs: 100, /** lo hondo de la franja de escaleras, y medio descanso */ ban: 2.5, des: 1.15, /** largo de un tramo */ tra: 4.5, /** cada cuánto va un par de tramos */ paso: 13 };
export const altoT = (k: number) => (PN.n - k) * PN.ht;
/** Los tres flancos, de izquierda a derecha de la pantalla: el del oeste, el del fondo y el del norte. */
export type Fl = 0 | 1 | 2;
export interface Lado { f: Fl; k: number; /** la punta izquierda, a ras de la pared */ x: number; z: number; /** hacia dónde corre (izquierda a derecha) y hacia dónde da la cara */ t: P2; n: P2; L: number }
/** La pared de la terraza `k` en un flanco (la 0 es la de la boca; las demás sostienen a la de arriba). */
export function lado(f: Fl, k: number, d = PN.d[k]): Lado {
  const j = (PN.c + d) * R2 - d; // (dónde dobla)
  if (f === 0) return { f, k, x: PN.x0 + d, z: PN.zs, t: [0, -1], n: [1, 0], L: PN.zs - PN.z0 - j };
  if (f === 1) return { f, k, x: PN.x0 + d, z: PN.z0 + j, t: [RA, -RA], n: [RA, RA], L: 2 * PN.c - 0.828427 * d };
  return { f, k, x: PN.x0 + j, z: PN.z0 + d, t: [1, 0], n: [0, 1], L: PN.xe - PN.x0 - j };
}
/** Un punto a tanto de la punta izquierda y a tanto de la pared. */
export const enLado = (q: Lado, u: number, e: number): [number, number] => [q.x + q.t[0] * u + q.n[0] * e, q.z + q.t[1] * u + q.n[1] * e];
/** Los pares de tramos que cuelgan de una pared: dónde va su descanso y cómo está cada lado (entero, roto o sin hacer). */
export interface Par { u: number; izq: Como; der: Como }
export type Como = 'entero' | 'roto' | 'no';
/** Lo que no está entero: flanco, terraza, cuál, y de qué lado. */
const ROTOS: Record<string, [Como, Como]> = {};
const PARES = new Map<string, Par[]>();
export function pares(f: Fl, k: number): Par[] {
  const c = f + ',' + k; let L = PARES.get(c); if (L) return L; const q = lado(f, k), n = Math.max(1, Math.floor((q.L - 1.2) / PN.paso)), w = q.L / n; L = [];
  for (let i = 0; i < n; i++) { const r = ROTOS[`${f},${k},${i}`] ?? ['entero', 'entero']; L.push({ u: (i + 0.5) * w, izq: r[0], der: r[1] }); } PARES.set(c, L); return L;
}
export interface EnPozo { f: Fl; k: number; /** cuánto falta desde la pared de la boca, y desde la pared de su terraza */ d: number; e: number }
/** En qué flanco y terraza cae un punto (nada: afuera). */
export function enPozo(x: number, z: number): EnPozo | null {
  if (x > PN.xe || z > PN.zs) return null; const a = x - PN.x0, b = z - PN.z0, dn = b, dw = a, db = (a + b) * RA - PN.c, d = Math.min(dn, dw, db); if (d < 0) return null;
  let k = PN.n; while (k > 0 && PN.d[k] > d) k--; return { f: db <= dw && db <= dn ? 1 : dw < dn ? 0 : 2, k, d, e: d - PN.d[k] };
}
/** A cuánto de la punta izquierda de una pared cae un punto. */
export const aLoLargo = (q: Lado, x: number, z: number) => (x - q.x) * q.t[0] + (z - q.z) * q.t[1];
/** Qué hay en un punto del pozo: a qué alto se pisa, si se pisa, y si es escalera. */
export function celdaPozo(x: number, z: number): { h: number; pisa: boolean; rampa: boolean } | null {
  const p = enPozo(x, z); if (!p) return null; const { f, k, d, e } = p, H = altoT(k);
  if (k < PN.n) { // el canto: lo último de la terraza es de losas y no se pisa, menos donde sale una escalera
    const falta = PN.d[k + 1] - d; if (falta < 0.75) { const q = lado(f, k + 1), u = aLoLargo(q, x, z); for (const r of pares(f, k + 1)) if (Math.abs(u - r.u) <= PN.des && (r.izq === 'entero' || r.der === 'entero')) return { h: H, pisa: true, rampa: false }; return { h: H - PN.ht, pisa: false, rampa: false }; } }
  if (k > 0) {
    const q = lado(f, k), u = aLoLargo(q, x, z); for (const r of pares(f, k)) { const a = u - r.u, s = Math.abs(a), como = a < 0 ? r.izq : r.der, hay = r.izq === 'entero' || r.der === 'entero'; if (s > PN.des + PN.tra + 0.05 || e > 2.75) continue;
      if (s <= PN.des) return hay || true ? (e <= PN.ban ? { h: H + PN.ht, pisa: hay && e <= 1.95, rampa: false } : { h: H, pisa: false, rampa: false }) : null;
      if (como === 'no') continue; const ba = (s - PN.des) / PN.tra; if (como === 'roto') return { h: H + (ba < 0.3 && e <= PN.ban ? PN.ht * (1 - ba) : 0), pisa: false, rampa: ba < 0.3 };
      if (e <= PN.ban) return { h: H + PN.ht * (1 - ba), pisa: e <= 1.95 || ba > 0.92, rampa: true }; if (s < PN.des + PN.tra * 0.9) return { h: H, pisa: false, rampa: false }; }
  }
  return { h: H, pisa: e >= 0.25, rampa: false };
}


/** El pasadizo de los olvidados: su cuarto (arriba, a la altura de la segunda terraza), la galería que baja en tres tandas de escalones, y dónde termina. */
export const PASADIZO = { x0: 24, z0: 104, w: 16, h: 14, fin: 69, y: altoT(2), rampa: (x: number) => (x > 42 && x < 49) || (x > 52 && x < 59) || (x > 62 && x < 69), alto: (x: number) => { let h = altoT(2); const b = altoT(2) / 3; for (const a of [42, 52, 62]) h -= b * Math.max(0, Math.min(1, (x - a) / 7)); return h; } };
/** Las que se tapan la cara (y la única que no: la testigo). Hacia dónde miran. */
export const ESTATUAS: { x: number; z: number; nx: number; nz: number; testigo?: boolean }[] = [{ x: 24.9, z: 107.4, nx: 1, nz: 0 }, { x: 24.9, z: 111.2, nx: 1, nz: 0 }, { x: 24.9, z: 115, nx: 1, nz: 0 }, { x: 35.2, z: 104.9, nx: 0, nz: 1 }, { x: 38.4, z: 104.9, nx: 0, nz: 1 }, { x: 31.4, z: 109, nx: RA, nz: RA, testigo: true }];
/** La soga con el cubo: de la boca (a) al fondo (b). Los puntos son las celdas; `ya` y `yb`, a qué alto pasa la soga en cada punta. */
export const TIROLESA = { a: [16, 95] as P2, b: [70, 95] as P2, ya: altoT(0) + 3.3, yb: 3.3, comba: 1.5 };
/** Por dónde va la soga (0 arriba, 1 abajo). */
export const enSoga = (f: number): V3 => { const A = TIROLESA.a, B = TIROLESA.b; return [A[0] + 0.5 + (B[0] - A[0]) * f, TIROLESA.ya + (TIROLESA.yb - TIROLESA.ya) * f - Math.sin(f * Math.PI) * TIROLESA.comba, A[1] + 0.5 + (B[1] - A[1]) * f]; };

/** Los huecos de pintura: las hiladas con nombres (11), la piedra labrada (12), los relieves (13), la madera (10) y la arenisca (9). */
export const SILLAR = 5, PIEDRA = 6, RELIEVE = 7, MADERA = 4, ARENISCA = 3;
export const por = (c: V3, q: number): V3 => [Math.min(252, c[0] * q), Math.min(252, c[1] * q), Math.min(252, c[2] * q)];
/** Los tonos de la obra: la piedra de las hiladas, la labrada, la gastada por los pies y lo oscuro de adentro. */
export const T_HIL: V3 = [132, 130, 128], T_LAB: V3 = [210, 186, 148], T_PIE: V3 = [236, 208, 164], NEGRO: V3 = [8, 8, 12];
/** Los que están anotados acá (sin los que ella ya borró). */
export const NOMBRES_S = ['SAMIRA', 'ZAHRA', 'IDRIS', 'NADIRA', 'TARIQ', 'LAILA', 'KHALID', 'AMINA', 'RASHID', 'DUNYA', 'FARID', 'SALMA', 'JALIL', 'NUR', 'BASIM', 'HALA', 'MUNIR', 'TALIB', 'IMAN', 'SAFIYA', 'KARIM', 'LUBNA', 'YASIR', 'HANA', 'QASIM', 'ABLA', 'ZAID', 'RIMA', 'HARUN', 'SUHA', 'ADIL', 'NAIMA', 'BADR', 'FATIN', 'ILYAS', 'MAHA', 'RAFIQ', 'SORAYA', 'TAMIM', 'USAMA', 'YUMNA', 'ZAKI'];

// ------------------------------------------------------------------ lo que se repite
/** Un nicho escalonado (las mismas gradas del pozo, cabeza abajo) en una cara: el paño alrededor, las jambas y el fondo. `an`: ancho abajo; `al`: alto; `gr`: cuántas gradas arriba. */
export function nichoGradas(k: Cantero, u0: number, u1: number, y0: number, y1: number, e: number, c: number, an: number, al: number, hondo: number, op: { gr?: number; ti?: V3; cl?: number; fondo?: V3; clF?: number; base?: number; labio?: V3 } = {}) {
  const gr = op.gr ?? 3, ti = op.ti ?? T_HIL, cl = op.cl ?? SILLAR, base = y0 + (op.base ?? 0), h0 = al * 0.56, hs = (al - h0) / gr, S = k.sombra; const F: [number, number, number][] = [[an / 2, base, base + h0]]; for (let i = 0; i < gr; i++) F.push([(an / 2) * (1 - (i + 1) / (gr + 1)), base + h0 + i * hs, base + h0 + (i + 1) * hs]); const top = base + al, co = k.corre;
  k.usa(cl, ti); const ca = (a: number, b: number, c0: number, d: number, ao: number | number[] = 1) => { if (b - a > 0.01 && d - c0 > 0.01) k.cara([[a, c0, e], [b, c0, e], [b, d, e], [a, d, e]], [0, 0, 1], ao); }; if (base > y0) ca(u0, u1, y0, base, [0.7, 0.7, 1, 1]); for (const [w, a, b] of F) { ca(u0, c - w, a, b); ca(c + w, u1, a, b); } ca(u0, u1, top, y1);
  // las jambas y las gradas del dintel
  k.usa(PIEDRA, por(T_LAB, 0.9)); k.corre = [0, 0]; for (let i = 0; i < F.length; i++) { const [w, a, b] = F[i], sig = F[i + 1]?.[0] ?? 0; for (const s of [-1, 1]) { k.cara([[c + s * w, a, e], [c + s * w, a, e - hondo], [c + s * w, b, e - hondo], [c + s * w, b, e]], [-s, 0, 0], [1, 0.4, 0.4, 1]); k.cara([[c + s * w, b, e], [c + s * sig, b, e], [c + s * sig, b, e - hondo], [c + s * w, b, e - hondo]], [0, -1, 0], 0.5); } }
  k.cara([[c - an / 2, base, e], [c + an / 2, base, e], [c + an / 2, base, e - hondo], [c - an / 2, base, e - hondo]], [0, 1, 0], [1, 1, 0.5, 0.5]);
  k.sombra = false; k.usa(op.clF ?? 0, op.fondo ?? NEGRO); if (!(op.clF ?? 0)) k.asp = 250; for (const [w, a, b] of F) k.cara([[c - w, a, e - hondo], [c + w, a, e - hondo], [c + w, b, e - hondo], [c - w, b, e - hondo]], [0, 0, 1], 0.7); k.asp = 210;
  // un filete que sigue las gradas por fuera
  if (op.labio) { k.usa(PIEDRA, op.labio); for (const [w, a, b] of F) for (const s of [-1, 1]) k.cara([[c + s * w, a, e + 0.05], [c + s * (w + 0.13), a, e + 0.05], [c + s * (w + 0.13), b + 0.1, e + 0.05], [c + s * w, b + 0.1, e + 0.05]], [0, 0, 1]); } k.sombra = S; k.corre = co; k.usa(cl, ti);
}
/** Los trazos que la luz va a prender (cuatro puntos del mundo por trazo, y a qué grupo van): los llena la obra y los pinta el guion. */
export const TRAZOS: { P: number[]; g: number[] } = { P: [], g: [] }; SUELTAN.push(() => { TRAZOS.P = []; TRAZOS.g = []; });
/** Escribe un texto que solo se ve con luz (sin tocar la piedra). Devuelve lo ancho. */
export function escribe(k: Cantero, texto: string, u: number, y: number, e: number, alto: number, op: { max?: number; g?: number; gr?: number; al?: 'c' | 'i' } = {}): number { let q = trazos(texto, alto); if (op.max && q.ancho > op.max) { alto *= op.max / q.ancho; q = trazos(texto, alto); } const g = (op.g ?? Math.max(0.045, alto * 0.11)) / 2, d = op.al === 'i' ? q.ancho / 2 : 0; for (const r of q.L) { const dx = r.b[0] - r.a[0], dy = r.b[1] - r.a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * g, ny = (dx / l) * g, ex = (dx / l) * g * 0.6, ey = (dy / l) * g * 0.6; for (const [a, b] of [[r.a[0] - ex - nx, r.a[1] - ey - ny], [r.b[0] + ex - nx, r.b[1] + ey - ny], [r.b[0] + ex + nx, r.b[1] + ey + ny], [r.a[0] - ex + nx, r.a[1] - ey + ny]]) TRAZOS.P.push(...k.lleva([u + d + a, y + b, e])); TRAZOS.g.push(op.gr ?? 0); } return q.ancho; }
/** Letras cortadas a cincel: el surco y el canto que da la luz. Devuelve lo ancho. */
export function corta(k: Cantero, texto: string, u: number, y: number, e: number, alto: number, op: { max?: number; ti?: V3; claro?: V3; g?: number; viejo?: number; muda?: boolean } = {}): number {
  if (!op.viejo && !op.muda) escribe(k, texto, u, y, e + 0.03, alto, { max: op.max });
  let q = trazos(texto, alto); if (op.max && q.ancho > op.max) { alto *= op.max / q.ancho; q = trazos(texto, alto); } const g = op.g ?? Math.max(0.045, alto * 0.1), S = k.sombra, v = [k.cl, k.ti, k.asp] as const; k.sombra = false; k.cl = 0; k.asp = 235;
  for (const r of q.L) { if (op.viejo && k.R() < op.viejo) continue; const dx = r.b[0] - r.a[0], dy = r.b[1] - r.a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * g * 0.5, ny = (dx / l) * g * 0.5, ex = (dx / l) * g * 0.3, ey = (dy / l) * g * 0.3, P = (a: number, b: number, d: number): V3 => [u + a, y + b, e + d]; k.ti = op.ti ?? [26, 26, 34]; k.cara([P(r.a[0] - ex - nx, r.a[1] - ey - ny, 0.012), P(r.b[0] + ex - nx, r.b[1] + ey - ny, 0.012), P(r.b[0] + ex + nx, r.b[1] + ey + ny, 0.012), P(r.a[0] - ex + nx, r.a[1] - ey + ny, 0.012)], [0, 0, 1]); const lx = Math.abs(nx) + 0.012, ly = -Math.abs(ny) - 0.012; k.ti = op.claro ?? [150, 150, 158]; k.cara([P(r.a[0] + lx, r.a[1] + ly, 0.008), P(r.b[0] + lx, r.b[1] + ly, 0.008), P(r.b[0] + lx * 1.6, r.b[1] + ly * 1.6, 0.008), P(r.a[0] + lx * 1.6, r.a[1] + ly * 1.6, 0.008)], [0, 0, 1]); }
  k.sombra = S; [k.cl, k.ti, k.asp] = v; return q.ancho;
}
/** Un candil de barro: el cuenco con su pico. Devuelve dónde va la llama. */
export function candil(k: Cantero, u: number, y: number, e: number, r = 0.2): V3 { const v = [k.cl, k.ti, k.asp] as const; k.usa(0, [116, 66, 40]); k.asp = 190; k.torno(u, y, e, [[r * 0.55, 0], [r, r * 0.34], [r * 1.02, r * 0.62], [r * 0.7, r * 0.66]], 8, { liso: true, tapa: false }); k.bola([u + r * 0.95, y + r * 0.5, e + r * 0.3], [r * 0.42, r * 0.2, r * 0.26], 5); [k.cl, k.ti, k.asp] = v; return k.lleva([u + r * 1.05, y + r * 1.1, e + r * 0.34]); }

/** Hasta dónde llega el agua al empezar (la rueda de la cámara la baja), y dónde queda. */
export const AGUA_P = { alta: 8.7, baja: 0.05 };
export interface Llamita { x: number; y: number; z: number; r: number }

// ------------------------------------------------------------------ los paños de los cuartos (las paredes derechas las arma la obra de siempre)
/** Una lista de nombres, en columnas. */
PAÑOS.pn_lista = (k, d) => { d.macizo(); const w = d.u1 - d.u0 - 1.4, y1 = Math.min(d.h - 0.7, 4.6); k.usa(PIEDRA, T_LAB); k.caja(d.c - w / 2, 1.1, 0, d.c + w / 2, y1, 0.12, { b: 0.05 }); for (let f = 0; f * 0.62 < y1 - 2; f++) corta(k, NOMBRES_S[(d.sem * 7 + f * 5) % NOMBRES_S.length], d.c, y1 - 0.62 - f * 0.62, 0.12, 0.36, { max: w - 0.5 }); };
PAÑOS.pn_liso = (k, d) => { d.macizo(); };
PAÑOS.pn_nicho = (k, d) => { nichoGradas(k, d.u0, d.u1, 0, Math.max(3.9, d.h * 0.5), 0, d.c, 1.7, 2.7, 0.9, { base: 1, ti: d.ti, labio: T_LAB }); };
PAÑOS.pn_manos = (k, d) => { d.macizo(); tapado(k, d.c, 0.9, 0.05, Math.min(1, (d.h - 1.4) / 4.4), por(T_LAB, 1.1)); };

/** El que se tapa la cara: una figura de pie contra la pared, envuelta de los hombros a los pies, con las dos manos abiertas sobre la cara y la corona alta de placas. `e`: 1 mide 4,4. */
export function tapado(k: Cantero, c: number, y: number, z: number, e: number, ti: V3) {
  const S = k.sombra, p = (u: number, v: number, w: number): V3 => [c + u * e, y + v * e, z + w * e]; k.usa(PIEDRA, por(ti, 0.94)); k.caja(c - 0.86 * e, y, z, c + 0.86 * e, y + 0.24 * e, z + 0.86 * e, { b: 0.05 * e });
  k.usa(PIEDRA, ti); k.torno(c, y + 0.24 * e, z + 0.2 * e, [[0.62, 0], [0.56, 0.5], [0.5, 1.3], [0.54, 1.9], [0.66, 2.35], [0.6, 2.62], [0.26, 2.8]].map(([a, b]) => [a * e, b * e] as [number, number]), 12, { liso: true, aplasta: 0.62, tapa: false, ao: (v) => 0.6 + 0.4 * Math.min(1, v / e) });
  // las vueltas de tela atadas con cuerda
  k.sombra = false; for (let i = 0; i < 7; i++) { const h = 0.55 + i * 0.3, r = (h < 1.3 ? 0.56 - (h - 0.5) * 0.075 : 0.5 + (h - 1.3) * 0.06) + 0.02; k.usa(PIEDRA, por(ti, i % 2 ? 0.7 : 1.12)); k.tubo(Array.from({ length: 7 }, (_, j) => { const a = -1.35 + (j / 6) * 2.7; return p(Math.sin(a) * r, h + 0.24 + Math.sin(a * 2 + i) * 0.05, 0.2 + Math.cos(a) * r * 0.62); }), 0.035 * e, 3); }
  k.sombra = S; k.usa(PIEDRA, por(ti, 1.06)); k.bola(p(0, 3.18, 0.24), [0.33 * e, 0.4 * e, 0.32 * e], 10); // la cabeza, y las manos encima
  for (const s of [-1, 1]) { k.tubo([p(s * 0.56, 2.56, 0.2), p(s * 0.74, 2.3, 0.52), p(s * 0.3, 2.86, 0.62)], [0.17 * e, 0.17 * e, 0.11 * e], 6); k.caja(c + (s > 0 ? 0.02 : -0.3) * e, y + 2.88 * e, z + 0.52 * e, c + (s > 0 ? 0.3 : -0.02) * e, y + 3.18 * e, z + 0.64 * e, { b: 0.05 * e }); k.sombra = false; for (let i = 0; i < 4; i++) k.tubo([p(s * (0.055 + i * 0.075), 3.14, 0.59), p(s * (0.05 + i * 0.07), 3.34, 0.585), p(s * (0.045 + i * 0.062), 3.5 - Math.abs(i - 1.4) * 0.05, 0.53)], [0.04 * e, 0.038 * e, 0.026 * e], 4); k.sombra = S; }
  k.usa(PIEDRA, por(ti, 0.98)); for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, h = 0.62 - Math.abs(i - 2) * 0.1; k.caja(c + (Math.sin(a) * 0.3 - 0.075) * e, y + 3.44 * e, z + (0.18 + Math.cos(a) * 0.14 - 0.05) * e, c + (Math.sin(a) * 0.3 + 0.075) * e, y + (3.44 + h) * e, z + (0.18 + Math.cos(a) * 0.14 + 0.05) * e, { b: 0.025 * e }); } k.torno(c, y + 3.4 * e, z + 0.18 * e, [[0.36 * e, 0], [0.37 * e, 0.12 * e]], 10, { liso: true, aplasta: 0.8, tapa: true });
}

/** La misma, con las manos bajas: la cabeza lisa, sin nada adentro de la cara. `trae`: las tiene por delante, con las palmas arriba. */
export function destapado(k: Cantero, c: number, y: number, z: number, e: number, ti: V3, trae = false) {
  const S = k.sombra, p = (u: number, v: number, w: number): V3 => [c + u * e, y + v * e, z + w * e]; k.usa(PIEDRA, por(ti, 0.94)); k.caja(c - 0.86 * e, y, z, c + 0.86 * e, y + 0.24 * e, z + 0.86 * e, { b: 0.05 * e });
  k.usa(PIEDRA, ti); k.torno(c, y + 0.24 * e, z + 0.2 * e, [[0.62, 0], [0.56, 0.5], [0.5, 1.3], [0.54, 1.9], [0.66, 2.35], [0.6, 2.62], [0.26, 2.8]].map(([a, b]) => [a * e, b * e] as [number, number]), 12, { liso: true, aplasta: 0.62, tapa: false, ao: (v) => 0.6 + 0.4 * Math.min(1, v / e) });
  k.sombra = false; for (let i = 0; i < 7; i++) { const h = 0.55 + i * 0.3, r = (h < 1.3 ? 0.56 - (h - 0.5) * 0.075 : 0.5 + (h - 1.3) * 0.06) + 0.02; k.usa(PIEDRA, por(ti, i % 2 ? 0.7 : 1.12)); k.tubo(Array.from({ length: 7 }, (_, j) => { const a = -1.35 + (j / 6) * 2.7; return p(Math.sin(a) * r, h + 0.24 + Math.sin(a * 2 + i) * 0.05, 0.2 + Math.cos(a) * r * 0.62); }), 0.035 * e, 3); }
  k.sombra = S; k.usa(PIEDRA, por(ti, 1.2)); k.asp = 120; k.bola(p(0, 3.2, 0.26), [0.34 * e, 0.43 * e, 0.35 * e], 12); k.asp = 210; k.usa(PIEDRA, por(ti, 1.06));
  for (const s of [-1, 1]) { if (trae) { k.tubo([p(s * 0.56, 2.56, 0.2), p(s * 0.72, 2.0, 0.42), p(s * 0.42, 2.02, 0.96)], [0.17 * e, 0.16 * e, 0.1 * e], 6); k.caja(c + (s > 0 ? 0.2 : -0.56) * e, y + 1.94 * e, z + 0.86 * e, c + (s > 0 ? 0.56 : -0.2) * e, y + 2.02 * e, z + 1.24 * e, { b: 0.03 * e }); } else { k.tubo([p(s * 0.56, 2.56, 0.2), p(s * 0.76, 1.9, 0.3), p(s * 0.7, 1.24, 0.5)], [0.17 * e, 0.15 * e, 0.1 * e], 6); for (let i = 0; i < 4; i++) k.tubo([p(s * (0.6 + i * 0.065), 1.22, 0.54), p(s * (0.6 + i * 0.07), 0.94, 0.6)], [0.04 * e, 0.024 * e], 4); } }
  k.usa(PIEDRA, por(ti, 0.98)); for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, h = 0.62 - Math.abs(i - 2) * 0.1; k.caja(c + (Math.sin(a) * 0.3 - 0.075) * e, y + 3.44 * e, z + (0.18 + Math.cos(a) * 0.14 - 0.05) * e, c + (Math.sin(a) * 0.3 + 0.075) * e, y + (3.44 + h) * e, z + (0.18 + Math.cos(a) * 0.14 + 0.05) * e, { b: 0.025 * e }); } k.torno(c, y + 3.4 * e, z + 0.18 * e, [[0.36 * e, 0], [0.37 * e, 0.12 * e]], 10, { liso: true, aplasta: 0.8, tapa: true });
}

/** Lo que queda de uno, sentado: la cadera en (0, y, 0), mirando hacia d, con las manos donde digan. */
export function huesosDe(k: Cantero, y: number, m: [V3, V3], op: { ropa?: V3; cab?: number; pies?: number } = {}) {
  const S = k.sombra; k.bola([0, y + 0.08, 0], [0.2, 0.12, 0.13], 6); for (const s of [-1, 1]) { k.hueso([s * 0.12, y + 0.06, 0.02], [s * 0.17, y + 0.02, 0.5], 0.05); k.hueso([s * 0.17, y + 0.02, 0.5], [s * 0.16, y - (op.pies ?? 0.5), 0.56], 0.042); k.bola([s * 0.16, y - (op.pies ?? 0.5) - 0.03, 0.64], [0.05, 0.035, 0.12], 4); const co: V3 = [s * 0.42, y + 0.42, 0.22]; k.hueso([s * 0.26, y + 0.74, 0.02], co, 0.04); k.hueso(co, m[s < 0 ? 0 : 1], 0.034); }
  k.usa(0, [158, 140, 112]); k.tubo([[0, y + 0.1, 0], [0, y + 0.45, -0.05], [0, y + 0.85, 0.04]], 0.055, 5); k.tubo([[-0.28, y + 0.76, 0.02], [0, y + 0.8, 0.06], [0.28, y + 0.76, 0.02]], 0.035, 4); k.sombra = false; for (let i = 0; i < 4; i++) { const h = y + 0.36 + i * 0.11, r = 0.15 + i * 0.022; k.tubo(Array.from({ length: 7 }, (_, j) => { const a = -2.5 + (j / 6) * 5; return [Math.sin(a) * r, h - Math.cos(a) * 0.03, Math.cos(a) * r * 0.7] as V3; }), 0.02, 3); }
  if (op.ropa) { k.usa(0, op.ropa); k.asp = 240; k.pasa = 60; for (const s of [-1, 1]) k.cara([[s * 0.02, y + 0.8, 0.1], [s * 0.34, y + 0.76, 0.04], [s * 0.36, y - 0.1, 0.24], [s * 0.05, y - 0.02, 0.42]], [0, 0.2, 1], [1, 1, 0.6, 0.6]); k.cara([[-0.32, y + 0.8, -0.03], [0.32, y + 0.8, -0.03], [0.3, y - 0.2, -0.16], [-0.3, y - 0.2, -0.16]], [0, 0, -1], 0.7); k.pasa = 0; k.asp = 210; } k.sombra = S; k.calavera([0, y + 0.84, 0.08], 0.36, op.cab ?? 0);
}

/** El ojo que cuida la lista, en medio de la pared de la boca (del ancho de dos tramos), en tres partes: lo que no se mueve, el párpado y lo que hay detrás. */
export const OJO = (() => { const q = lado(1, 0), n = Math.round(q.L / 6.6), u = (Math.floor(n / 2)) * (q.L / n), [x, z] = enLado(q, u, 0); return { x, z, y: 9.2 }; })();
export function ojoGrande(k: Cantero, que: 'marco' | 'parpado' | 'pupila') {
  const y = que === 'marco' ? OJO.y : 0, par = (s: number, al: number, e: number, w = 5.4): V3[] => Array.from({ length: 17 }, (_, i) => { const t = -1 + i / 8; return [t * w, y + al * (1 - t * t) * s, e] as V3; });
  if (que === 'marco') { k.usa(PIEDRA, por(T_LAB, 1.02)); for (const [al, e, r] of [[1.95, 0.34, 0.26], [2.55, 0.2, 0.2]] as const) k.tubo(par(1, al, e), r, 7); k.usa(PIEDRA, por(T_LAB, 1.1)); k.tubo(par(-1, 1.16, 0.44, 5.2), [0.12, 0.24, 0.27, 0.28, 0.3, 0.32, 0.32, 0.33, 0.33, 0.33, 0.32, 0.32, 0.3, 0.28, 0.27, 0.24, 0.12], 7); /* las pestañas son rayos de sol que caen */ for (let i = 0; i < 13; i++) { const t = -0.9 + i * 0.15, x = t * 5.2, y0 = y - 1.16 * (1 - t * t) - 0.16, l = 1.15 - Math.abs(t) * 0.45 + (i % 2 ? 0 : 0.3); k.usa(PIEDRA, por(T_LAB, i % 2 ? 0.98 : 1.1)); k.tubo([[x, y0, 0.32], [x + t * 0.34, y0 - l * 0.55, 0.26], [x + t * 0.6, y0 - l, 0.1]], [0.17, 0.12, 0.03], 5); } return; }
  if (que === 'parpado') { k.usa(PIEDRA, por(T_LAB, 1)); k.bola([0, 0.22, 0.02], [4.7, 1.62, 0.7], 18); k.usa(PIEDRA, por(T_LAB, 0.8)); k.sombra = false; for (const al of [0.5, 1.0]) k.tubo(par(1, al, 0.66 - al * 0.14, 4.3), 0.05, 4); k.usa(PIEDRA, por(T_LAB, 1.14)); k.tubo(par(-1, 0.98, 0.52, 4.7), [0.08, 0.16, 0.2, 0.22, 0.24, 0.25, 0.26, 0.26, 0.26, 0.26, 0.26, 0.25, 0.24, 0.22, 0.2, 0.16, 0.08], 6); k.sombra = true; return; }
  k.usa(PIEDRA, por(T_LAB, 0.5)); k.asp = 60; k.bola([0, 0.2, -0.22], [4.8, 1.7, 0.5], 18); k.sombra = false; k.usa(0, [255, 150, 46]); k.brilla = 150; for (const r of [1.16, 0.86]) k.tubo(Array.from({ length: 25 }, (_, i) => [Math.cos((i / 24) * 6.283) * r, -0.08 + Math.sin((i / 24) * 6.283) * r, 0.3] as V3), 0.07, 4); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; k.tubo([[Math.cos(a) * 0.36, -0.08 + Math.sin(a) * 0.36, 0.33], [Math.cos(a) * 0.8, -0.08 + Math.sin(a) * 0.8, 0.31]], [0.05, 0.02], 3); } k.brilla = 0; k.usa(0, [4, 3, 6]); k.bola([0, -0.08, 0.26], [0.36, 0.36, 0.1], 10); k.sombra = true; k.asp = 210;
}

// ------------------------------------------------------------------ la obra
/** Las puertas de Sahrim: dos pies derechos atados con cuerda y el dintel que se cierra en gradas. La sirven las dos tierras. */
export class ObraNombres extends Obra {
  /** ¿Arriba de la escalera está el día? */ protected arriba = true;
  /** Las gradas que le comen las esquinas al vano. */
  protected gradas(k: Cantero, c: number, m: number, h0: number, z: number, g: number, ti: V3) { const P: [number, number, number][] = [[1, h0 - 0.1, h0 + 0.42], [0.76, h0 + 0.42, h0 + 0.84], [0.5, h0 + 0.84, h0 + 1.24], [0.24, h0 + 1.24, h0 + 1.6]]; k.usa(PIEDRA, ti); for (const [f, a, b] of P) for (const s of [-1, 1]) { const u = c + s * m * f, v = c + s * (m + 0.62); k.caja(Math.min(u, v), a, z - g, Math.max(u, v), b, z, { b: 0.04 }); } k.caja(c - m - 0.72, h0 + 1.6, z - g, c + m + 0.72, h0 + 2.06, z + 0.08, { b: 0.06 }); k.caja(c - m - 0.56, h0 + 2.06, z - g, c + m + 0.56, h0 + 2.3, z + 0.02, { b: 0.05 }); }
  protected atado(k: Cantero, u: number, w: number, y0: number, y1: number, z0: number, z1: number, ti: V3) { k.usa(PIEDRA, ti); k.caja(u - w - 0.1, y0, z0 - 0.06, u + w + 0.1, y0 + 0.4, z1 + 0.1, { b: 0.06, pie: 0.6 }); k.caja(u - w, y0 + 0.4, z0, u + w, y1, z1, { b: 0.08 }); const S = k.sombra; k.sombra = false; k.usa(PIEDRA, por(ti, 0.62)); for (const h of [0.95, 1.07, 1.19, y1 - y0 - 0.62, y1 - y0 - 0.5]) k.caja(u - w - 0.035, y0 + h, z0 - 0.035, u + w + 0.035, y0 + h + 0.09, z1 + 0.04, { b: 0.03 }); k.sombra = S; }
  protected boca(k: Cantero, v: string, c: number, hueco: (m: number, h0: number, ap: number, base: number, hondo: number, fondo: number, tf: V3, labra?: boolean) => number) {
    const L = this.luz, n0 = k.m.c.length, cara = k.cara; /* (arriba es de día: lo que baja por la escalera es sol, no luna; debajo del Pozo no baja casi nada) */ if (v === 'sube') this.luz = (x, y, z, r, q) => L(x, y, z, r, q[2] > q[0] ? (this.arriba ? [q[2] * 0.95, q[1] * 0.78, q[0] * 0.9] : [q[0] * 0.3, q[1] * 0.32, q[2] * 0.36]) : q); /* (la claridad del fondo está ocho celdas atrás: no se ve por el arco, se asomaba por encima de la pared) */ (k as any).cara = function (this: Cantero, ...q: Parameters<Cantero['cara']>) { if (k.brilla < 20) cara.apply(k, q); }; super.boca(k, v, c, (_m, h0, _ap, ba, ho, fo, tf) => hueco(1.75, h0 + 0.2, 0, ba, ho, fo, tf, false)); delete (k as any).cara; this.luz = L; if (v === 'sube') { const C = k.m.c; for (let i = n0; i < C.length; i += 4) if (C[i + 2] > C[i] + 8) { const r = C[i]; C[i] = C[i + 2]; C[i + 1] *= 0.86; C[i + 2] = r * 0.8; } }
    const N = k.noche; k.noche = null; for (const s of [-1, 1]) this.atado(k, c + s * 2.16, 0.42, 0, 2.9, -0.2, 0.5, por(T_LAB, 1.06)); this.gradas(k, c, 1.75, 2.95, 0.42, 0.7, por(T_LAB, 1.1)); k.noche = N;
  }
  /** La puerta entre dos cuartos, suelta. */
  portada(x: number, y: number, z: number, nx: number, nz: number, an: number, _noche: boolean, sem: number) { const k = new Cantero(sem + 17), m = an / 2 - 0.35; k.en(marco(x, y, z, nx, nz)); for (const s of [-1, 1]) this.atado(k, s * (m + 0.36), 0.42, 0, 3.0, -0.42, 0.42, por(T_LAB, 1.02)); this.gradas(k, 0, m, 3.0, 0.4, 0.8, por(T_LAB, 1.06)); this.pon(k, x, z, 'arco'); }
  /** Una columna de aquí: un haz de cañas de piedra atado con cuerda, sobre su basa en gradas. */
  columna(x: number, y: number, z: number, r: number, v: string, i: number) {
    if (v === 'propia') return; const k = new Cantero(this.z.semilla + i * 37 + 11), roto = /rota/.test(v) || (!v && k.R() < 0.14), al = roto ? 1.5 + k.R() * 2.4 : this.E.alto * 0.82; k.en(marco(x, y, z, RA, RA)); k.usa(PIEDRA, por(T_LAB, 0.94)); k.caja(-1.02 * r, -0.1, -1.02 * r, 1.02 * r, 0.24, 1.02 * r, { b: 0.06, pie: 0.6 }); k.caja(-0.86 * r, 0.24, -0.86 * r, 0.86 * r, 0.5, 0.86 * r, { b: 0.05 });
    for (let e = 0; e < 7; e++) { const a = (e / 7) * 6.283, q = 0.42 * r, h = roto ? al * (0.8 + k.R() * 0.25) : al; k.usa(PIEDRA, por(T_LAB, 0.94 + (e % 3) * 0.07)); k.tubo([[Math.cos(a) * q, 0.5, Math.sin(a) * q], [Math.cos(a) * q * 0.94, h * 0.6, Math.sin(a) * q * 0.94], [Math.cos(a) * q * 0.88, h, Math.sin(a) * q * 0.88]], [0.27 * r, 0.25 * r, 0.24 * r], 7, { tapa: roto }); } const S = k.sombra; k.sombra = false; k.usa(PIEDRA, por(T_LAB, 0.6)); for (const h of [0.95, 1.07, 1.19, al * 0.62, al * 0.62 + 0.12]) if (h < al - 0.2) k.torno(0, h, 0, [[0.67 * r, 0], [0.72 * r, 0.05], [0.67 * r, 0.1]], 12, { liso: true, tapa: false }); k.sombra = S; if (!roto) { k.usa(PIEDRA, por(T_LAB, 1.04)); k.caja(-0.8 * r, al, -0.8 * r, 0.8 * r, al + 0.3, 0.8 * r, { b: 0.05, ab: true }); k.caja(-1.02 * r, al + 0.3, -1.02 * r, 1.02 * r, al + 0.7, 1.02 * r, { b: 0.05, ab: true }); } this.pon(k, x, z, 'columna');
  }
}
export class PozoNombres extends ObraNombres {
  P = (this.z as any).plano as Plano; velas: Llamita[] = []; private n = 0;
  arma() { TRAZOS.P = []; TRAZOS.g = []; const L = super.arma(); for (const v of this.velas) if (L.length) this.pz.fuegos.push({ ...v, mat: 'vela', n: L[0].n! }); return L; }
  private adentro(T: Tramo) { const x = T.x + (T.nz ? T.L / 2 : 0), z = T.z + (T.nx ? T.L / 2 : 0), s = T.atras ? 1 : -1; return !!enPozo(x + T.nx * 0.5 * s, z + T.nz * 0.5 * s); }
  // (en el pozo cada pared va por su cuenta, entera y con sus tramos: la grilla solo dice dónde se pisa)
  protected muro(T: Tramo, i: number) { if (this.adentro(T)) return; super.muro(T, i); }
  protected frente(T: Tramo, i: number) { if (T.que === 1 && this.adentro(T)) return; super.frente(T, i); }
  protected escaleras() { const R = this.P.ramp, g = R.slice(), W = this.z.W; for (let i = 0; i < R.length; i++) if (R[i] && enPozo((i % W) + 0.5, Math.floor(i / W) + 0.5)) R[i] = 0; super.escaleras(); R.set(g); }
  protected fosos() { super.fosos(); this.cuartos(); for (const f of [0, 1, 2] as Fl[]) this.boca0(lado(f, 0)); this.puntas(); for (let k = 1; k <= PN.n; k++) for (const f of [0, 1, 2] as Fl[]) this.sosten(lado(f, k)); }
  private can() { return new Cantero(this.z.semilla * 7 + ++this.n * 131); }
  private va(k: Cantero, q: Lado, u: number, e = 0.5, id = 'muro') { const [x, z] = enLado(q, u, e); return this.pon(k, x, z, id); }
  private luz1(k: Cantero, u: number, y: number, e: number, r = 0.2) { const w = candil(k, u, y, e, r); if (w[1] > AGUA_P.alta) this.velas.push({ x: w[0], y: w[1], z: w[2], r: 0.1 }); /* (los de abajo estuvieron mil años en el agua) */ }
  /** Lo que estuvo debajo del agua: negro verdoso y con brillo de mojado, hasta donde llegaba. */
  private moja(k: Cantero) { const P = k.m.p, C = k.m.c, M = k.m.mt; for (let i = 0; i * 3 < P.length; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y > AGUA_P.alta + 0.02) continue; const h = 0.52 + 0.1 * Math.sin(x * 1.7 + z * 2.3 + y * 1.1); C[i * 4] *= h * 0.9; C[i * 4 + 1] *= h * 1.02; C[i * 4 + 2] *= h; M[i * 4] = Math.min(M[i * 4], 92); } }
  protected pon(k: Cantero, x: number, z: number, id = 'muro') { if (enPozo(x, z)) this.moja(k); return super.pon(k, x, z, id); }

  /** La gran pared de la boca: lo primero que se escribió acá. Tramos entre pilastras, con sus listas, sus nichos, los que se tapan la cara, una faja de relieves y, arriba, lo que ya no alcanza ninguna escalera. */
  private boca0(q: Lado) {
    const n = Math.round(q.L / 6.6), w = q.L / n, F = marco(q.x, altoT(0), q.z, q.n[0], q.n[1]), H = 15.5, sem0 = q.f * 7 + 3, ojo = q.f === 1 ? [Math.floor(n / 2) - 1, Math.floor(n / 2)] : [];
    for (let i = 0; i < n; i++) {
      const u0 = i * w, u1 = u0 + w, c = (u0 + u1) / 2, k = this.can(), a = u0 + (i ? 0.52 : 0), b = u1 - (i < n - 1 ? 0.52 : 0), S = k.sombra, que = (i * 2 + q.f + (i > n / 2 ? 1 : 0)) % 4, co: [number, number] = [((i * 7 + sem0) % 25) * 20, ((i * 5) % 24) * 21.33]; k.en(F); k.noche = [altoT(0) + 8.6, altoT(0) + 15];
      k.usa(PIEDRA, por(T_LAB, 0.86)); k.caja(u0, -0.1, 0, u1, 0.86, 0.5, { b: 0.08, pie: 0.6 }); k.usa(SILLAR, T_HIL); k.corre = co; const pla = (x0: number, y0: number, x1: number, y1: number, ao: number | number[] = 1) => k.cara([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], [0, 0, 1], ao);
      if (que === 0 && !ojo.includes(i)) { nichoGradas(k, a, b, 0.86, 5.1, 0, c, 2.6, 3.5, 1.3, { gr: 4, labio: por(T_LAB, 1.12) }); for (let e = 0; e < 5; e++) if ((i + e) % 4) this.luz1(k, c - 1 + e * 0.48, 0.88, -0.35 - (e % 2) * 0.4, 0.15 + (e % 3) * 0.03); }
      else { pla(a, 0.86, b, 5.1, [0.7, 0.7, 1, 1]); if (que === 2 && !ojo.includes(i)) tapado(k, c, 0.86, 0.12, 0.93, por(T_LAB, 1.04)); else { k.usa(PIEDRA, por(T_LAB, 1.04)); k.caja(a + 0.42, 1.25, 0, b - 0.42, 4.86, 0.13, { b: 0.06 }); const an = (b - a - 1.3) / 2; for (let f = 0; f < 6; f++) for (const s of [0, 1]) corta(k, NOMBRES_S[(i * 13 + f * 5 + s * 17 + q.f * 9) % NOMBRES_S.length], a + 0.65 + an * (s + 0.5), 4.32 - f * 0.54, 0.13, 0.37, { max: an - 0.24, viejo: (i + f + s) % 5 === 0 ? 0.35 : 0 }); } }
      // la faja de relieves entre dos molduras
      k.usa(PIEDRA, por(T_LAB, 1.02)); k.caja(u0, 5.1, 0, u1, 5.36, 0.3, { b: 0.06 }); k.caja(u0, 6.98, 0, u1, 7.2, 0.34, { b: 0.06 }); k.usa(RELIEVE, [150, 142, 130]); k.corre = [((i * 3) % 6) * 80, 0]; k.cara([[u0, 5.36, 0.02], [u1, 5.36, 0.02], [u1, 6.98, 0.02], [u0, 6.98, 0.02]], [0, 0, 1]);
      // arriba: nombres más grandes, y el nicho vacío de alguno
      k.usa(SILLAR, T_HIL); k.corre = co; if (ojo.includes(i)) pla(u0, 7.2, u1, H); else if (i % 3 === 1) { nichoGradas(k, u0, u1, 7.2, H, 0, c, 2.9, 3.7, 1, { gr: 4, labio: por(T_LAB, 1.05), base: 0.3 }); } else { pla(u0, 7.2, u1, H); for (let f = 0; f < 3; f++) corta(k, NOMBRES_S[(i * 7 + f * 11 + q.f * 5 + 3) % NOMBRES_S.length], c, 9.6 - f * 0.92, 0, 0.66, { max: w - 2 }); }
      // las pilastras: haz de tres cañas atadas con cuerda
      if (i) { k.usa(PIEDRA, por(T_LAB, 0.98)); k.caja(u0 - 0.62, 0.8, 0, u0 + 0.62, 1.3, 0.62, { b: 0.07 }); for (const s of [-1, 0, 1]) k.tubo([[u0 + s * 0.34, 1.3, 0.2 + (s ? 0 : 0.14)], [u0 + s * 0.31, 7.4, 0.18 + (s ? 0 : 0.14)], [u0 + s * 0.3, H, 0.16 + (s ? 0 : 0.12)]], 0.29, 8); k.sombra = false; k.usa(PIEDRA, por(T_LAB, 0.66)); for (const y of [2.1, 2.24, 2.38, 4.4, 4.54, 8.1, 8.24, 8.38]) k.tubo(Array.from({ length: 9 }, (_, e) => { const t = -1 + e / 4; return [u0 + t * 0.66, y, 0.2 + Math.cos(t * 1.5) * 0.33] as V3; }), 0.055, 4); k.sombra = S; }
      this.va(k, q, c);
    }
  }
  /** Lo de los cuartos: las sandalias de las que bajaron, el taller de los canteros y las sillas de soga de los que grababan la pared. */
  private cuartos() {
    const top = altoT(0);
    // las sandalias: bajaban descalzas, y las dejaban en fila. Las que siguen ahí son de las que no subieron
    { const k = this.can(), R = k.R, SU: V3[] = [[132, 92, 58], [106, 72, 48], [150, 112, 74], [92, 60, 52], [120, 96, 78]], fila = (F: ReturnType<typeof marco>, n: number, u0: number, d: number) => { for (let i = 0; i < n; i++) { if ((i * 7) % 11 === 3) continue; const u = u0 + i * 0.86 + (R() - 0.5) * 0.12, nena = (i * 5) % 13 === 4, l = nena ? 0.2 : 0.31 + R() * 0.04, c = SU[Math.floor(R() * SU.length)]; k.en(F); for (const s of [-1, 1]) { const x = u + s * 0.17, z = d + (R() - 0.5) * 0.1; k.usa(0, c); k.asp = 235; k.bola([x, 0.05, z], [l * 0.42, 0.05, l], 7); k.usa(0, por(c, 0.6)); k.sombra = false; k.tubo([[x - l * 0.38, 0.06, z + l * 0.1], [x, 0.2, z + l * 0.35], [x + l * 0.38, 0.06, z + l * 0.1]], 0.035, 3); k.sombra = true; } } }; fila(marco(9.0, top, 115.4, 1, 0), 8, 0.4, 0.62); fila(marco(9.0, top, 106.6, 1, 0), 5, 0.4, 0.62); fila(marco(18.4, top, 103, 0, 1), 6, 0.2, 0.62); this.pon(k, 11, 110, 'sandalias'); }
    // las mesas de los canteros, con el nombre a medias
    const MESAS: [number, number, number, string][] = [[110, 15, 0.2, 'SAFI'], [116, 20.5, -0.3, 'KAR'], [122.4, 16.6, 0.15, 'HA'], [112.5, 21.5, 0.6, '']]; MESAS.forEach(([x, z, g, t], i) => { const k = this.can(), R = k.R, F = marco(x, top, z, Math.sin(Math.PI / 4 + g), Math.cos(Math.PI / 4 + g)); k.en(F); for (const s of [-1, 1]) { k.usa(PIEDRA, por(T_LAB, 0.8)); k.caja(s * 0.95 - 0.3, -0.05, -0.55, s * 0.95 + 0.3, 0.72, 0.55, { b: 0.08, pie: 0.6 }); } k.usa(PIEDRA, por(T_LAB, 0.92)); k.caja(-1.6, 0.72, -0.8, 1.6, 0.96, 0.8, { b: 0.07 });
      if (t) { k.usa(PIEDRA, por(T_LAB, 1.22)); k.caja(-0.95, 0.96, -0.5, 0.95, 1.16, 0.45, { b: 0.05 }); k.sombra = false; /* (acostada: las letras miran al techo) */ k.usa(0, [30, 28, 34]); for (const r of trazos(t, 0.46).L) { const dx = r.b[0] - r.a[0], dy = r.b[1] - r.a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * 0.03, ny = (dx / l) * 0.03, P = (a: number, b: number): V3 => [a - 0.3, 1.17, 0.18 - b]; k.cara([P(r.a[0] - nx, r.a[1] - ny), P(r.b[0] - nx, r.b[1] - ny), P(r.b[0] + nx, r.b[1] + ny), P(r.a[0] + nx, r.a[1] + ny)], [0, 1, 0]); } /* las dos rayas de almagre que guían la mano */ k.usa(0, [150, 52, 34]); for (const w of [0.22, -0.34]) k.cara([[-0.85, 1.168, w - 0.012], [0.85, 1.168, w - 0.012], [0.85, 1.168, w + 0.012], [-0.85, 1.168, w + 0.012]], [0, 1, 0]); k.sombra = true; }
      /* el cincel, el mazo, el candil y las esquirlas */ k.usa(MADERA, [150, 116, 84]); k.tubo([[1.15, 1.02, -0.3], [1.3, 1.0, 0.25]], 0.045, 5); k.usa(PIEDRA, por(T_LAB, 0.7)); k.tubo([[1.02, 1.08, -0.34], [1.3, 1.08, -0.26]], 0.13, 7, { tapa: true }); k.usa(0, [96, 88, 82]); k.metal = 170; k.asp = 110; k.tubo([[-1.3, 0.99, 0.3], [-1.12, 0.99, -0.1]], 0.03, 4); k.metal = 0; k.asp = 210; if (i !== 2) this.luz1(k, -1.25, 0.96, -0.45, 0.19); k.sombra = false; for (let e = 0; e < 26; e++) { const a = R() * 6.283, r = 0.7 + R() * 1.6, w = 0.03 + R() * 0.07; k.usa(PIEDRA, por(T_LAB, 1 + R() * 0.2)); k.bola([Math.cos(a) * r * 1.2, 0.02, Math.sin(a) * r], [w * 1.4, w * 0.6, w], 4); } k.sombra = true;
      if (i === 1) { k.en(marco(x - 0.4, top, z - 1.75, 0.4, 0.92)); k.usa(PIEDRA, por(T_LAB, 0.76)); k.caja(-0.4, 0, -0.35, 0.4, 0.5, 0.35, { b: 0.06 }); huesosDe(k, 0.5, [[-0.3, 1.05, 0.95], [0.32, 1.06, 0.9]], { ropa: [92, 66, 46], cab: 0.3 }); } this.pon(k, x, z, 'mesa'); });
    // las lápidas contra la pared: cada una se quedó en una letra distinta
    ['SAM', 'ID', '', 'NAD', 'T', 'LAI', '', 'F', 'ZA'].forEach((t, i) => { const x = 107.6 + i * 2.15; if (i === 6) return; const k = this.can(), h = 1.7 + ((i * 7) % 5) * 0.16, w = 0.56 + ((i * 3) % 4) * 0.05, cae = 0.17; k.en(marco(x, top, 8.62, 0, 1)); const P = (u: number, y: number, d: number): V3 => [u, y, 0.42 - y * cae + d]; k.usa(PIEDRA, por(T_LAB, 1.06 + (i % 3) * 0.06)); k.corre = [Math.floor(k.R() * 500), Math.floor(k.R() * 500)]; k.cara([P(-w, 0, 0.16), P(w, 0, 0.16), P(w, h, 0.16), P(-w, h, 0.16)], [0, 0.16, 1], [0.6, 0.6, 1, 1]); k.cara([P(-w, h, 0.16), P(w, h, 0.16), P(w, h, -0.08), P(-w, h, -0.08)], [0, 1, 0]); for (const s of [-1, 1]) k.cara([P(s * w, 0, 0.16), P(s * w, 0, -0.08), P(s * w, h, -0.08), P(s * w, h, 0.16)], [s, 0, 0], [0.6, 0.5, 0.8, 1]); k.sombra = false; k.usa(0, [150, 52, 34]); for (const y of [h - 0.32, h - 0.74]) k.cara([P(-w + 0.08, y, 0.166), P(w - 0.08, y, 0.166), P(w - 0.08, y + 0.022, 0.166), P(-w + 0.08, y + 0.022, 0.166)], [0, 0.16, 1]); const q = trazos(t, 0.36), u0 = -w + 0.14 + q.ancho / 2, y0 = h - 0.7; k.usa(0, [26, 25, 32]); for (const r of q.L) { const dx = r.b[0] - r.a[0], dy = r.b[1] - r.a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * 0.024, ny = (dx / l) * 0.024; k.cara([P(u0 + r.a[0] - nx, y0 + r.a[1] - ny, 0.17), P(u0 + r.b[0] - nx, y0 + r.b[1] - ny, 0.17), P(u0 + r.b[0] + nx, y0 + r.b[1] + ny, 0.17), P(u0 + r.a[0] + nx, y0 + r.a[1] + ny, 0.17)], [0, 0.16, 1]); } k.sombra = true; this.pon(k, x, 9, 'lapida'); });
    { const k = this.can(); k.en(marco(121.5, top, 8.9, 0, 1)); k.usa(PIEDRA, por(T_LAB, 0.84)); k.caja(-0.9, -0.05, -0.5, 0.9, 0.92, 0.36, { b: 0.08, pie: 0.6 }); this.pon(k, 121.5, 9, 'poyo'); }
    // el trípode con el bloque que nunca bajaron, y los que esperan su turno
    { const k = this.can(); k.en(marco(108.4, top, 21, RA, RA)); k.usa(MADERA, [178, 146, 110]); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; k.tubo([[Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5], [Math.cos(a) * 0.1, 3.7, Math.sin(a) * 0.1]], 0.1, 5); } k.usa(0, [150, 122, 84]); k.tubo([[0, 3.6, 0], [0.02, 1.62, 0]], 0.045, 4); for (const s of [-1, 1]) k.tubo([[0.02, 1.62, 0], [s * 0.42, 1.14, 0.0]], 0.035, 4); k.usa(PIEDRA, por(T_LAB, 1.02)); k.caja(-0.5, 0.5, -0.34, 0.5, 1.14, 0.34, { b: 0.06, ab: true }); this.pon(k, 108.4, 21, 'tripode'); }
    { const k = this.can(); for (const [x, z, y, g] of [[126.2, 20.6, 0, 0.2], [127.4, 21.6, 0, -0.3], [126.7, 21, 0.72, 0.5], [125.4, 22.4, 0, 0.9]]) { k.en(marco(x, top + y, z, Math.sin(g), Math.cos(g))); k.usa(PIEDRA, por(T_LAB, 0.9 + k.R() * 0.2)); k.caja(-0.6, 0, -0.42, 0.6, 0.72, 0.42, { b: 0.07, pie: 0.7 }); } this.pon(k, 126.5, 21.4, 'bloques'); }
    // los que grababan la pared, colgados de su silla de soga: nadie los bajó
    for (const [f, u, y, c] of [[0, 0.43, 6.3, 0.5], [1, 0.2, 8.1, -0.4], [1, 0.82, 5.7, 0.3], [2, 0.52, 7.2, -0.6], [2, 0.86, 4.6, 0.2]] as [Fl, number, number, number][]) { const q = lado(f, 0), k = this.can(), [x, z] = enLado(q, u * q.L, 1.05); k.en(marco(x, top, z, -q.n[0], -q.n[1])); k.noche = [top + 8.6, top + 15]; k.usa(MADERA, [142, 112, 82]); k.caja(-0.52, y - 0.07, -0.2, 0.52, y, 0.24, { b: 0.02, ab: true }); k.usa(0, [150, 122, 84]); k.asp = 235; for (const s of [-1, 1]) for (const w of [-0.16, 0.2]) k.tubo([[s * 0.48, y, w], [s * 0.2, y + 2.6, 0.02], [s * 0.12, y + 11, 0.02]], 0.032, 3); k.asp = 210; huesosDe(k, y, [[-0.34, y + 0.5, 0.72], [0.3, y + 0.74, 0.8]], { ropa: [104, 78, 54], cab: c }); k.usa(0, [96, 88, 82]); k.metal = 170; k.asp = 110; k.tubo([[0.28, y + 0.72, 0.68], [0.32, y + 0.78, 0.98]], 0.026, 4); k.metal = 0; k.asp = 210; this.pon(k, x, z, 'colgado'); }
  }
  /** Donde la obra se corta: un pretil bajo en la punta de cada terraza, menos donde sigue el camino. */
  private puntas() {
    for (const f of [0, 2] as Fl[]) for (let k = 0; k < PN.n; k++) { const a = PN.d[k] + 0.1, b = PN.d[k + 1] - 0.06, L: [number, number][] = f === 0 && k === 0 ? [[a, 2.1], [7.9, b]] : f === 0 && k === 2 ? [[a, 17.1], [22.9, b]] : f === 2 && k === 0 ? [[a, 2.1], [7.9, b]] : f === 2 && k === 4 ? [[a, 31.9], [38.1, b]] : [[a, b]];
      for (const [d0, d1] of L) { if (d1 - d0 < 0.4) continue; const c = this.can(), m = (d0 + d1) / 2, F = f === 0 ? marco(PN.x0 + d0, altoT(k), PN.zs - 0.12, 0, 1) : marco(PN.xe - 0.12, altoT(k), PN.z0 + d1, 1, 0); c.en(F); const l = d1 - d0; c.usa(PIEDRA, por(T_LAB, 0.94)); c.caja(0, 0, -0.5, l, 0.82, 0.02, { b: 0.06, pie: 0.6 }); c.usa(PIEDRA, por(T_LAB, 1.08)); c.caja(-0.06, 0.82, -0.6, l + 0.06, 1, 0.12, { b: 0.05 }); for (const u of [0.2, l - 0.2]) { c.usa(PIEDRA, T_LAB); c.caja(u - 0.3, 0, -0.62, u + 0.3, 1.3, 0.14, { b: 0.07 }); if ((k + f) % 2 === 0) this.luz1(c, u - 0.08, 1.3, -0.26, 0.18); } if (f === 0) this.pon(c, PN.x0 + m, PN.zs - 0.5, 'borde'); else this.pon(c, PN.xe - 0.5, PN.z0 + m, 'borde'); } }
  }

  /** La pared que sostiene una terraza: el paño con sus nichos, el canto de losas de arriba, y sus pares de tramos. */
  private sosten(q: Lado) {
    const H = PN.ht, y = altoT(q.k), F = marco(q.x, y, q.z, q.n[0], q.n[1]), B = PN.ban, D = PN.des, TR = PN.tra, P = pares(q.f, q.k), sem = this.z.semilla * 3 + q.f * 71 + q.k * 17, co: [number, number] = [((q.f * 131 + q.k * 77) % 25) * 20, ((q.k * 53) % 24) * 21.33];
    // el canto de arriba: dos hileras de losas que vuelan un poco
    for (let a = 0; a < q.L; a += 8) { const k = this.can(), b = Math.min(q.L, a + 8), R = k.R; k.en(F); for (const [e0, e1, w] of [[-1.95, -0.98, 1.9], [-0.95, 0.1, 1.45]] as const) { let u = a; while (u < b - 0.02) { let v = Math.min(b, u + w * (0.75 + R() * 0.5)); if (b - v < 0.5) v = b; const t = 0.86 + R() * 0.24, h = H + 0.05 + R() * 0.03; k.usa(PIEDRA, por(T_LAB, t)); k.corre = [Math.floor(R() * 500), Math.floor(R() * 500)]; k.cara([[u + 0.02, h, e0], [v - 0.02, h, e0], [v - 0.02, h, e1], [u + 0.02, h, e1]], [0, 1, 0]); if (e1 > 0) { k.cara([[u + 0.02, H - 0.2, e1], [v - 0.02, H - 0.2, e1], [v - 0.02, h, e1], [u + 0.02, h, e1]], [0, 0, 1], [0.8, 0.8, 1, 1]); k.cara([[u, H - 0.2, 0], [v, H - 0.2, 0], [v, H - 0.2, e1], [u, H - 0.2, e1]], [0, -1, 0], 0.4); } u = v; } } this.va(k, q, (a + b) / 2, -0.6, 'borde'); }
    // el paño, de a pedazos: lo que queda detrás de los tramos va corrido; lo libre lleva lo suyo
    const cor = [0, ...P.flatMap((r) => [Math.max(0, r.u - D - TR), Math.min(q.L, r.u + D + TR)]), q.L]; for (let i = 0; i + 1 < cor.length; i++) { const a = cor[i], b = cor[i + 1]; if (b - a < 0.05) continue; const k = this.can(); k.en(F); k.corre = co; k.usa(SILLAR, T_HIL); if (i % 2) { for (let u = a; u < b - 0.01; u += 4) { const v = Math.min(b, u + 4); k.cara([[u, 0, 0], [v, 0, 0], [v, H, 0], [u, H, 0]], [0, 0, 1], [0.3, 0.3, 0.8, 0.8]); } } else this.libre(k, q, a, b, sem + i, co); this.va(k, q, (a + b) / 2); }
    // la marca del agua: una costra de sal a todo lo largo, despareja
    if (y < AGUA_P.alta && y + H > AGUA_P.alta) for (let u0 = 0; u0 < q.L; u0 += 9) { const k = this.can(), R = k.R, h0 = AGUA_P.alta - y; k.en(F); k.sombra = false; k.asp = 240; for (let u = u0; u < Math.min(q.L, u0 + 9) - 0.05; ) { const v = Math.min(q.L, u + 0.5 + R() * 1.1), a = h0 + 0.05 + R() * 0.09, b = h0 - 0.05 - R() * 0.1; k.usa(0, [176 + R() * 22, 170 + R() * 18, 150 + R() * 16]); k.cara([[u, b, 0.02], [v, b + (R() - 0.5) * 0.06, 0.02], [v, a, 0.02], [u, a + (R() - 0.5) * 0.06, 0.02]], [0, 0, 1], [0.7, 0.7, 1, 1]); for (let e = 0; e < 2; e++) if (R() < 0.45) { const w = u + R() * (v - u), l = 0.12 + R() * 0.5; k.usa(0, [140, 138, 122]); k.cara([[w, b - l, 0.022], [w + 0.05, b - l, 0.022], [w + 0.11, b + 0.02, 0.022], [w - 0.05, b + 0.02, 0.022]], [0, 0, 1], [0.4, 0.4, 0.9, 0.9]); } u = v; } this.va(k, q, Math.min(q.L, u0 + 4.5)); }
    P.forEach((r, i) => { this.descanso(q, F, r.u, sem + i * 5); this.tramo(q, F, r.u, -1, r.izq === 'roto', r.izq === 'no'); this.tramo(q, F, r.u, 1, r.der === 'roto', r.der === 'no'); }); void B;
  }
  /** Un pedazo de pared sin escalera: lo que alguien dejó ahí. */
  private libre(k: Cantero, q: Lado, a: number, b: number, sem: number, co: [number, number]) {
    const H = PN.ht, w = b - a, c = (a + b) / 2, S = k.sombra, plano0 = () => { k.usa(SILLAR, T_HIL); k.corre = co; k.cara([[a, 0, 0], [b, 0, 0], [b, H, 0], [a, H, 0]], [0, 0, 1], [0.6, 0.6, 1, 1]); };
    if (w < 1.5) plano0(); else if (w < 3.4) { nichoGradas(k, a, b, 0, H, 0, c, Math.min(1.15, w - 0.6), 1.7, 0.8, { base: 0.62, labio: por(T_LAB, 1.1) }); if (sem % 3) this.luz1(k, c - 0.1, 0.64, -0.3, 0.17); }
    else { const n = Math.max(1, Math.floor(w / 4.4)), s = w / n; for (let i = 0; i < n; i++) { const u0 = a + i * s, u1 = u0 + s, m = (u0 + u1) / 2, que = (sem + i * 3) % 4; if (que === 0) { nichoGradas(k, u0, u1, 0, H, 0, m, 1.9, 2.4, 1.1, { base: 0.3, labio: por(T_LAB, 1.1) }); this.luz1(k, m - 0.4, 0.32, -0.4); this.luz1(k, m + 0.3, 0.32, -0.55, 0.16); } else { k.usa(SILLAR, T_HIL); k.corre = co; k.cara([[u0, 0, 0], [u1, 0, 0], [u1, H, 0], [u0, H, 0]], [0, 0, 1], [0.6, 0.6, 1, 1]); if (que === 1) tapado(k, m, 0.05, 0, 0.66, T_LAB); else { k.usa(PIEDRA, por(T_LAB, 1.08)); k.caja(m - 1.5, 0.55, 0, m + 1.5, H - 0.5, 0.1, { b: 0.05 }); for (let f = 0; f < 4; f++) corta(k, NOMBRES_S[(sem * 5 + i * 11 + f * 7) % NOMBRES_S.length], m, H - 0.95 - f * 0.5, 0.1, 0.34, { max: 2.6 }); } } } }
    k.usa(PIEDRA, por(T_LAB, 0.92)); k.caja(a, -0.1, 0, b, 0.24, 0.42, { b: 0.06, pie: 0.6 }); k.sombra = S;
  }
  /** El descanso: un cubo de piedra pegado a la pared, con su nicho de frente y dos postes con candil donde nace la escalera. */
  private descanso(q: Lado, F: ReturnType<typeof marco>, c: number, sem: number) {
    const H = PN.ht, B = PN.ban, D = PN.des, k = this.can(); k.en(F); k.corre = [(sem % 25) * 20, 0]; nichoGradas(k, c - D, c + D, 0, H - 0.18, B, c, 1.3, 2.05, 0.75, { base: 0.42, labio: por(T_LAB, 1.12) }); if (sem % 4 === 1) this.luz1(k, c - 0.1, 0.44, B - 0.4, 0.17); k.usa(PIEDRA, por(T_LAB, 1.02)); k.caja(c - D - 0.03, H - 0.2, -0.05, c + D + 0.03, H + 0.06, B + 0.1, { b: 0.05 }); k.usa(PIEDRA, por(T_LAB, 0.9)); k.caja(c - D, -0.1, B, c + D, 0.2, B + 0.2, { b: 0.05 });
    /* por dónde se baja: el descanso está gastado al medio y el canto del primer peldaño, comido y pulido por los pies */ k.sombra = false; k.usa(PIEDRA, por(T_PIE, 0.98)); k.asp = 120; k.cara([[c - D + 0.3, H + 0.066, -0.6], [c + D - 0.34, H + 0.066, -0.6], [c + D - 0.16, H + 0.066, 0.6], [c - D + 0.2, H + 0.066, 0.7]], [0, 1, 0]); for (const s of [-1, 1]) { const P = Array.from({ length: 8 }, (_, i) => 0.24 + i * 0.27), an = (i: number) => 0.09 + 0.15 * Math.sin(((i + 0.6) / 8) * Math.PI) * (0.8 + k.R() * 0.4); k.cara([[c + s * (D - 0.5), H + 0.067, 0.5], [c + s * (D - 0.1), H + 0.067, 0.4], [c + s * (D - 0.1), H + 0.067, 2.0], [c + s * (D - 0.6), H + 0.067, 1.7]], [0, 1, 0]); k.usa(PIEDRA, por(T_PIE, 1.07)); let w = an(0); for (let i = 0; i + 1 < P.length; i++) { const v = an(i + 1); k.cara([[c + s * (D + 0.03), H + 0.072, P[i]], [c + s * (D + 0.03 - w), H + 0.072, P[i]], [c + s * (D + 0.03 - v), H + 0.072, P[i + 1]], [c + s * (D + 0.03), H + 0.072, P[i + 1]]], [0, 1, 0]); w = v; } k.usa(PIEDRA, por(T_PIE, 0.98)); } k.asp = 210; k.sombra = true;
    for (const s of [-1, 1]) { const u = c + s * (D + 0.34); k.usa(PIEDRA, por(T_LAB, 1.06)); k.caja(u - 0.24, H - 0.02, -0.74, u + 0.24, H + 0.72, -0.26, { b: 0.06 }); k.caja(u - 0.3, H + 0.72, -0.8, u + 0.3, H + 0.86, -0.2, { b: 0.05 }); if ((sem + (s > 0 ? 1 : 0)) % 3) this.luz1(k, u - 0.08, H + 0.86, -0.5, 0.18); } this.va(k, q, c, 1.2);
  }
  /** Un tramo: doce peldaños que bajan pegados a la pared. `s`: hacia qué lado. */
  private tramo(q: Lado, F: ReturnType<typeof marco>, c: number, s: number, roto: boolean, no: boolean) {
    if (no) return; const H = PN.ht, B = PN.ban, n = 12, p = PN.tra / n, k = this.can(), R = k.R, S = k.sombra; k.en(F); const hasta = roto ? 3 : n;
    for (let j = 0; j < hasta; j++) { const a = c + s * (PN.des + j * p), b = a + s * p, h = H * (1 - j / n), y1 = h - H / n, f = 0.9 + R() * 0.2; const u0 = Math.min(a, b), u1 = Math.max(a, b);
      k.usa(PIEDRA, por(T_LAB, 1.02 * f)); k.corre = [Math.floor(R() * 500), Math.floor(R() * 500)]; k.cara([[u0, h, 0], [u1, h, 0], [u1, h, B], [u0, h, B]], [0, 1, 0], [0.75, 0.75, 1, 1]); k.usa(SILLAR, por(T_HIL, 1.05 * f)); k.corre = [Math.floor(R() * 25) * 20, Math.floor(R() * 24) * 21.33 + 3]; k.cara([[b, y1, 0], [b, y1, B], [b, h, B], [b, h, 0]], [s, 0, 0], [0.55, 0.7, 1, 0.9]);
      k.usa(SILLAR, por(T_HIL, 1.5)); k.corre = [(q.k * 7) % 25 * 20, 0]; k.cara([[u0, 0, B], [u1, 0, B], [u1, h, B], [u0, h, B]], [0, 0, 1], [0.85, 0.85, 1, 1]);
      /* lo gastado por los pies, y el canto que quedó claro */ k.sombra = false; k.usa(PIEDRA, por(T_PIE, 1.1 * f)); k.asp = 130; k.cara([[u0, h + 0.006, 0.55], [u1, h + 0.006, 0.5 + R() * 0.1], [u1, h + 0.006, 1.8 + R() * 0.14], [u0, h + 0.006, 1.86]], [0, 1, 0]); k.asp = 210; k.sombra = S; }
    // los nombres: en hiladas por la cara de afuera, y uno en cada contrahuella que da a la vista
    if (!roto) { let v = q.f * 5 + q.k * 11 + Math.round(c * 3) + (s > 0 ? 7 : 0); const nom = () => NOMBRES_S[(v += 5) % NOMBRES_S.length]; for (let f = 0; f < 5; f++) { const y = 0.24 + f * 0.533, l = PN.tra * (1 - (y + 0.42) / H) - 0.25; let u = 0.14; for (let e = 0; e < 5 && u < l - 0.7; e++) { const t = nom(), w = trazos(t, 0.3).ancho; if (u + w > l) break; const x0 = c + s * (PN.des + u), i0 = s > 0 ? x0 : x0 - w; if ((v * 7 + f) % 9) escribe(k, t, i0, y, B + 0.02, 0.3, { al: 'i' }); u += w + 0.32; } }
      if ((q.f === 0 && s < 0) || (q.f === 2 && s > 0)) { const G0 = k.F; for (let j = 0; j < n; j++) { const b = c + s * (PN.des + (j + 1) * p), h = H * (1 - (j + 1) / n); k.F = G0; const o0 = k.lleva([b, h, B / 2]); k.F = marco(o0[0], o0[1], o0[2], F.t[0] * s, F.t[2] * s); escribe(k, nom(), 0, 0.05, 0.02, 0.17, { max: B - 0.5, g: 0.038 }); } k.F = G0; } }
    if (roto) for (let i = 0; i < 9; i++) { const u = c + s * (PN.des + 1.2 + R() * 3.4), e = 0.4 + R() * 2, r = 0.24 + R() * 0.42; k.usa(PIEDRA, por(T_LAB, 0.8 + R() * 0.3)); k.bola([u, r * 0.5, e], [r * 1.2, r * 0.7, r], 5); } this.va(k, q, c + s * 3.2, 1.2, 'escalera');
  }
}
OBRAS.a2_nombres1 = PozoNombres;
void nor; void (0 as any as PañoDe);

// ------------------------------------------------------------------ Los Nombres Borrados: doce cuartos con agua negra, sin sol, donde la única luz son los nombres de las paredes
export interface Cuarto { c: number; f: number; x: number; z: number; w: number; h: number }
export interface Paso { a: number; b: number; x: number; z: number; w: number; h: number }
/** Los cuartos (cuatro por fila), los pasos entre ellos (el laberinto los abre y los cierra), la sala de ella y las cuatro piedras lisas. */
export const BORRA = {
  W: 100, H: 105, cuartos: ([[8, 9, 14, 13], [28, 8, 15, 15], [49, 8, 16, 15], [71, 9, 14, 14], [8, 29, 15, 15], [29, 30, 14, 13], [49, 29, 16, 16], [71, 30, 14, 14], [9, 51, 14, 13], [28, 50, 16, 14], [49, 51, 16, 12], [71, 50, 14, 14]] as const).map(([x, z, w, h], i): Cuarto => ({ c: i % 4, f: Math.floor(i / 4), x, z, w, h })),
  sala: { x: 57, z: 85, r: 14.5 }, puerta: { x: 57, z: 66, an: 6 }, lisas: [{ q: 3, x: 78, z: 14 }, { q: 8, x: 15, z: 57 }, { q: 11, x: 78, z: 56 }, { q: 2, x: 57, z: 16 }], pasos: [] as Paso[],
};
{ const Q = BORRA.cuartos, H = [[17, 13, 18], [36, 39, 35], [57, 58, 56]], V = [[16, 34, 58, 77], [14, 38, 54, 79]]; for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) { const a = f * 4 + c, b = a + 1; BORRA.pasos.push({ a, b, x: Q[a].x + Q[a].w, z: H[f][c] - 2, w: Q[b].x - Q[a].x - Q[a].w, h: 5 }); } for (let f = 0; f < 2; f++) for (let c = 0; c < 4; c++) { const a = f * 4 + c, b = a + 4; BORRA.pasos.push({ a, b, x: V[f][c] - 2, z: Q[a].z + Q[a].h, w: 5, h: Q[b].z - Q[a].z - Q[a].h }); } }
/** En qué cuarto cae un punto (12: la sala de ella; -1: en un paso o afuera). `g`: cuánto se estira hacia las paredes. */
export function cuartoEn(x: number, z: number, g = 0): number { const Q = BORRA.cuartos; for (let i = 0; i < Q.length; i++) { const q = Q[i]; if (x >= q.x - g && x < q.x + q.w + g && z >= q.z - g && z < q.z + q.h + g) return i; } const S = BORRA.sala; return Math.hypot(x - S.x, z - S.z) < S.r + g ? 12 : -1; }
/** A qué cuarto le toca una pared: el más cercano. */
export function cuartoDe(x: number, z: number): number { let me = -1, md = 1e9; BORRA.cuartos.forEach((q, i) => { const dx = Math.max(q.x - x, 0, x - q.x - q.w), dz = Math.max(q.z - z, 0, z - q.z - q.h), d = Math.hypot(dx, dz); if (d < md) { md = d; me = i; } }); const S = BORRA.sala, d = Math.hypot(x - S.x, z - S.z) - S.r; return d < md ? 12 : me; }
/** Una pared con su lista, que solo se ve si está prendida: apagada, la piedra es lisa. */
PAÑOS.pn_borra = (k, d) => { d.macizo(); const w = d.u1 - d.u0, y1 = Math.min(d.h - 0.75, 5.3); if (w < 1.6 || y1 < 1.2) return; const dos = w > 4.6, an = dos ? w / 2 - 1.1 : w - 1.9; for (let f = 0; y1 - f * 0.64 > 0.9; f++) for (const s of dos ? [-1, 1] : [0]) { if ((d.sem * 5 + f * 3 + s) % 7 === 0) continue; escribe(k, NOMBRES_S[(((d.sem * 11 + f * 7 + s * 5) % NOMBRES_S.length) + NOMBRES_S.length) % NOMBRES_S.length], d.c + s * (w / 4 - 0.12), y1 - f * 0.64, 0.05, 0.42, { max: Math.max(0.9, an) }); } };
export class Borrados extends ObraNombres {
  protected arriba = false; velas: Llamita[] = []; private n = 0;
  arma() { TRAZOS.P = []; TRAZOS.g = []; const L = super.arma(); for (const v of this.velas) if (L.length) this.pz.fuegos.push({ ...v, mat: 'vela', n: L[0].n! }); return L; }
  private can() { return new Cantero(this.z.semilla * 5 + ++this.n * 173); }
  protected fosos() {
    super.fosos(); const T1 = por(T_LAB, 0.86);
    // al pie de la pared redonda de su sala: el piso va por celdas y ella no, y por las rendijas se veía lo negro
    { const S = BORRA.sala, n = 72; for (let q = 0; q < 8; q++) { const k = this.can(); k.sombra = false; k.asp = 62; for (let e = 0; e < n / 8; e++) { const a0 = ((q * n) / 8 + e) / n * 6.2832, a1 = a0 + 6.2832 / n, P = (a: number, r: number): V3 => [S.x + Math.cos(a) * r, -0.04, S.z + Math.sin(a) * r]; k.usa(PIEDRA, por(T_LAB, 0.3 + (e % 3) * 0.03)); k.cara([P(a0, S.r - 2.2), P(a0, S.r + 0.9), P(a1, S.r + 0.9), P(a1, S.r - 2.2)], [0, 1, 0]); } const m = ((q + 0.5) / 8) * 6.2832; this.pon(k, S.x + Math.cos(m) * S.r, S.z + Math.sin(m) * S.r, 'aro'); } }
    // los que se tapan la cara, más grandes que uno y con el agua por las rodillas
    for (const [x, z, nx, nz, e] of [[9.6, 11.4, 1, 0, 1.35], [9.6, 16.6, 1, 0, 1.2], [13, 10.6, 0, 1, 1.45], [18.4, 10.6, 0, 1, 1.25]] as const) { const k = this.can(); k.en(marco(x, -1.1 * e, z, nx, nz)); tapado(k, 0, 0, 0, e, T1); this.pon(k, x, z, 'estatua'); }
    // la cara hundida: alguien la talló de cuerpo entero y el agua se llevó el resto
    { const k = this.can(); k.en(marco(57, -1.5, 11.2, 0, 1)); k.usa(PIEDRA, por(T_LAB, 0.98)); k.bola([0, 3.0, -0.6], [3.5, 3.9, 2.5], 20, { deforma: (q) => 1 - Math.max(0, -q[1]) * 0.12 }); k.bola([0, 4.7, 1.0], [2.7, 0.62, 0.7], 12); for (const s of [-1, 1]) { k.bola([s * 1.3, 3.75, 1.45], [0.92, 0.5, 0.5], 12); k.tubo([[s * 0.5, 3.52, 1.85], [s * 1.3, 3.38, 2.0], [s * 2.15, 3.6, 1.55]], [0.05, 0.1, 0.05], 5); k.tubo([[s * 0.35, 4.5, 1.7], [s * 1.35, 4.72, 1.75], [s * 2.5, 4.36, 1.1]], [0.12, 0.2, 0.08], 6); k.bola([s * 1.9, 2.5, 1.0], [0.9, 0.9, 0.7], 9); k.bola([s * 0.42, 2.34, 2.0], [0.3, 0.24, 0.3], 7); } k.tubo([[0, 4.5, 1.75], [0, 3.4, 2.2], [0, 2.5, 2.42]], [0.26, 0.34, 0.46], 8); k.usa(PIEDRA, por(T_LAB, 0.8)); k.tubo([[-0.9, 1.72, 1.8], [-0.3, 1.86, 2.1], [0, 1.8, 2.15], [0.3, 1.86, 2.1], [0.9, 1.72, 1.8]], [0.06, 0.2, 0.2, 0.2, 0.06], 7); /* la corona de placas, con las que faltan */ for (let i = 0; i < 9; i++) { if (i === 2 || i === 6) continue; const a = -1.3 + i * 0.325; k.usa(PIEDRA, por(T_LAB, 0.9 + (i % 2) * 0.12)); k.caja(Math.sin(a) * 3.0 - 0.36, 5.3, -0.7 + Math.cos(a) * 1.7 - 0.2, Math.sin(a) * 3.0 + 0.36, 7.2 + (i % 3) * 0.4, -0.7 + Math.cos(a) * 1.7 + 0.2, { b: 0.08 }); } this.pon(k, 57, 11, 'cara'); }
    // el bote, con el que lo llevaba
    { const k = this.can(), F = marco(36.5, 0.0, 36.8, 0.5, 0.86); k.en(F); const N0 = 9, W0: V3 = [128, 100, 74], co = (i: number, s: number, h: number): V3 => { const t = i / N0, a = Math.sin(t * Math.PI) ** 0.7; return [-3.4 + t * 6.8, 0.05 + h * 0.8 + (Math.abs(t - 0.5) * 2) ** 3 * 0.9, s * (0.15 + a * (0.72 + h * 0.22))]; }; for (let i = 0; i < N0; i++) for (const s of [-1, 1]) for (let e = 0; e < 3; e++) { k.usa(MADERA, por(W0, 0.8 + ((i + e * 2) % 3) * 0.14)); const h0 = e / 3, h1 = (e + 1) / 3; k.cara([co(i, s, h0), co(i + 1, s, h0), co(i + 1, s, h1), co(i, s, h1)], [0, 0.1, s]); k.cara([co(i, s, h0), co(i + 1, s, h0), co(i + 1, s, h1), co(i, s, h1)].map((p) => [p[0], p[1], p[2] - s * 0.07] as V3), [0, 0.1, -s], 0.55); } for (const s of [-1, 1]) k.tubo(Array.from({ length: N0 + 1 }, (_, i) => co(i, s, 1)), 0.075, 5); k.usa(MADERA, por(W0, 0.7)); for (const x of [-1.6, 0.2, 1.7]) k.caja(x - 0.16, 0.5, -0.86, x + 0.16, 0.6, 0.86, { b: 0.02, ab: true }); k.usa(MADERA, W0); k.tubo([[0.6, 0.9, 0.9], [2.6, 0.2, 2.9]], 0.05, 5); k.caja(2.3, 0.1, 2.6, 2.9, 0.18, 3.3, { b: 0.02 }); const G = k.lleva([-1.6, 0.0, 0]); k.en(marco(G[0], G[1], G[2], F.t[0], F.t[2])); huesosDe(k, 0.6, [[-0.44, 0.94, 0.7], [0.5, 0.98, 0.62]], { ropa: [70, 60, 58], cab: -0.4, pies: 0.42 }); this.pon(k, 36.5, 36.8, 'bote'); }
    // el pozo del medio: un brocal en gradas y, adentro, nada
    { const k = this.can(); k.en(marco(57, 0, 37, RA, RA)); for (const [r, h, t] of [[3.1, 0.28, 0.8], [2.6, 0.56, 0.9], [2.15, 0.95, 1.02]] as const) { k.usa(PIEDRA, por(T_LAB, t)); for (const s of [-1, 1]) { k.caja(-r, -0.2, s > 0 ? r - 0.62 : -r, r, h, s > 0 ? r : -r + 0.62, { b: 0.06, pie: 0.6 }); k.caja(s > 0 ? r - 0.62 : -r, -0.2, -r, s > 0 ? r : -r + 0.62, h, r, { b: 0.06, pie: 0.6 }); } } k.sombra = false; k.usa(0, [2, 2, 4]); k.asp = 255; k.cara([[-1.6, 0.3, -1.6], [1.6, 0.3, -1.6], [1.6, 0.3, 1.6], [-1.6, 0.3, 1.6]], [0, 1, 0]); k.asp = 210; k.sombra = true; this.pon(k, 57, 37, 'brocal'); }
    // las lápidas que ella ya dejó lisas, en un montón
    { const k = this.can(), R = k.R; for (let i = 0; i < 26; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 2.6, h = (1 - d / 2.8) * 1.9 * R(); k.en(marco(82 + Math.cos(a) * d, h, 60.6 + Math.sin(a) * d, Math.sin(i * 2.4), Math.cos(i * 2.4))); const cae = 0.3 + R() * 1.1, w = 0.42 + R() * 0.2, l = 1 + R() * 0.6, c = Math.cos(cae), s = Math.sin(cae), P = (u: number, y: number, e: number): V3 => [u, y * c + e * s, -y * s + e * c]; k.usa(PIEDRA, por(T_LAB, 0.9 + R() * 0.34)); k.asp = 110; k.cara([P(-w, 0, 0.09), P(w, 0, 0.09), P(w, l, 0.09), P(-w, l, 0.09)], [0, s, c]); k.cara([P(-w, l, 0.09), P(w, l, 0.09), P(w, l, -0.09), P(-w, l, -0.09)], [0, c, -s]); for (const g of [-1, 1]) k.cara([P(g * w, 0, 0.09), P(g * w, 0, -0.09), P(g * w, l, -0.09), P(g * w, l, 0.09)], [g, 0, 0]); } k.asp = 210; this.pon(k, 82, 60.6, 'lapidas'); }
    // los candiles que ya nadie prende, flotando
    { const k = this.can(), R = k.R; for (let i = 0; i < 26; i++) { const x = 10 + R() * 12, z = 52 + R() * 11.4; if (Math.hypot(x - 15, z - 57) < 3) continue; k.en(marco(x, 0.0, z, Math.sin(i), Math.cos(i))); candil(k, 0, 0, 0, 0.22 + R() * 0.08); } this.pon(k, 15, 57, 'candiles'); }
    // la puerta de ella, del lado de adentro: el dintel con el ojo cerrado, que se ve al darse vuelta
    { const k = this.can(); k.en(marco(57, 0, 70.6, 0, 1)); for (const s of [-1, 1]) this.atado(k, s * 3.5, 0.5, 0, 3.4, -0.5, 0.5, por(T_LAB, 0.92)); this.pon(k, 57, 71, 'jambas'); }
  }
}
OBRAS.a2_nombres2 = Borrados;
