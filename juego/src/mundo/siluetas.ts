// Qué tapa a qué, para la generación (23 dic 2026, Rick: "hay un mundo donde el portal del nivel inicial aparece detrás de una tienda"). La silueta de cada pieza
// alta en cuadros de 12 puntos (siluetas.json, hornear/siluetas.py) puesta en su sitio de la pantalla: con esto se sabe cuánto de una salida, de una cripta o de un
// monumento queda detrás de otra cosa sin cargar ningún dibujo.
import DATOS from './siluetas.json';
import BAJAS from './siluetas_bajas.json';
type Obj = { id: string; v: string; cx: number; cy: number; hw: number; hh: number };
interface Sil { x0: number; y0: number; w: number; h: number; b: Uint8Array; n: number }
const P = 12, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', VAL = new Uint8Array(128); for (let i = 0; i < 64; i++) VAL[ABC.charCodeAt(i)] = i;
const cache = new Map<string, Sil | null>();
/** (lo bajo de cuatro celdas o más, dunas y escombros: solo para el orden contra los muros, orden_muros.ts. La generación no lo mira) */
export const siluetaToda = (id: string, v: string): Sil | null => silueta(id, v) ?? silueta(id, v, true);
export function silueta(id: string, v: string, baja = false): Sil | null {
  const k = (baja ? '~' : '') + id + '|' + v; let s = cache.get(k); if (s !== undefined) return s; const d = ((baja ? BAJAS : DATOS) as unknown as Record<string, [number, number, number, string]>)[id + '|' + v]; if (!d) { cache.set(k, null); return null; }
  const [x0, y0, w, t] = d, tot = t.length * 6, h = Math.floor(tot / w), b = new Uint8Array(w * h); let n = 0; for (let i = 0; i < b.length; i++) if ((VAL[t.charCodeAt((i / 6) | 0)] >> (5 - (i % 6))) & 1) { b[i] = 1; n++; } s = { x0, y0, w, h, b, n }; cache.set(k, s); return s;
}
/** Una región de la pantalla: puntos (X, Y) del mundo en puntos de dibujo. */
export type Region = { x: Float32Array; y: Float32Array; x0: number; x1: number; y0: number; y1: number };
const cerrar = (xs: number[], ys: number[]): Region => ({ x: Float32Array.from(xs), y: Float32Array.from(ys), x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
/** La ojiva de una salida o de un portal parado en (wx, wy) celdas. */
export function regionPortal(wx: number, wy: number, arco = false): Region { if (arco) { const X = (wx - wy) * 16, Y = (wx + wy) * 8, xs: number[] = [], ys: number[] = []; for (let y = -108; y <= -4; y += 6) for (let x = -42; x <= 42; x += 6) { const w = y > -62 ? 42 : 42 * Math.sqrt(Math.max(0, 1 - ((y + 62) / 50) ** 2)); if (Math.abs(x) <= w) { xs.push(X + x); ys.push(Y + y); } } return cerrar(xs, ys); } // (el arco en ruina entero, con sus jambas)
  const X = (wx - wy) * 16, Y = (wx + wy) * 8, xs: number[] = [], ys: number[] = []; for (let y = -96; y <= -4; y += 6) for (let x = -24; x <= 24; x += 6) { const w = y > -58 ? 25 : 25 * Math.sqrt(Math.max(0, 1 - ((y + 58) / 42) ** 2)); if (Math.abs(x) <= w) { xs.push(X + x); ys.push(Y + y); } } return cerrar(xs, ys); }
/** Lo bajo que tiene paso (una escalera al ras) y no trae silueta: el rombo de su huella y lo que se alza un poco. */
const regionBaja = (cx: number, cy: number): Region => { const X = (cx - cy) * 16, Y = (cx + cy + 1) * 8, xs: number[] = [], ys: number[] = []; for (let y = -42; y <= 12; y += 6) for (let x = -30; x <= 30; x += 6) { xs.push(X + x); ys.push(Y + y); } return cerrar(xs, ys); };
/** El héroe parado en un punto (donde aparece al llegar): nada grande delante de él. */
export function regionCuerpo(wx: number, wy: number): Region { const X = (wx - wy) * 16, Y = (wx + wy) * 8, xs: number[] = [], ys: number[] = []; for (let y = -58; y <= 0; y += 5) for (let x = -12; x <= 12; x += 6) { xs.push(X + x); ys.push(Y + y); } return { x: Float32Array.from(xs), y: Float32Array.from(ys), x0: X - 12, y0: Y - 58, x1: X + 12, y1: Y } as Region; }
/** El dibujo de una pieza puesta en (cx, cy). */
export function regionPieza(id: string, v: string, cx: number, cy: number): Region | null { const s = silueta(id, v); if (!s || !s.n) return /escalera|entrada|boca|trampilla|pozo/.test(id) ? regionBaja(cx, cy) : null; const X = (cx - cy) * 16, Y = (cx + cy + 1) * 8, xs: number[] = [], ys: number[] = []; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.b[j * s.w + i]) { xs.push(X + (s.x0 + i + 0.5) * P); ys.push(Y + (s.y0 + j + 0.5) * P); } return cerrar(xs, ys); }
/** Marca en `m` los puntos de la región que tapa la pieza puesta en (cx, cy) y devuelve cuántos tapa. */
export function tapa(o: { id: string; v: string }, cx: number, cy: number, r: Region, m?: Uint8Array): number {
  const s = silueta(o.id, o.v); if (!s) return 0; const X = (cx - cy) * 16 + s.x0 * P, Y = (cx + cy + 1) * 8 + s.y0 * P; if (X > r.x1 || Y > r.y1 || X + s.w * P < r.x0 || Y + s.h * P < r.y0) return 0; let n = 0;
  for (let k = 0; k < r.x.length; k++) { const i = Math.floor((r.x[k] - X) / P), j = Math.floor((r.y[k] - Y) / P); if (i >= 0 && j >= 0 && i < s.w && j < s.h && s.b[j * s.w + i]) { n++; if (m) m[k] = 1; } } return n;
}
/** El número con que se ordena una pieza al pintar (el de su celda de adelante, como escena.ts). */
export const profDe = (o: Obj) => o.cx + o.cy + (o.hw + o.hh) / 2 - 1;
/** Cuánto de la región (0 a 1) queda detrás de las piezas que se pintan después de `prof`. */
export function cubierta(r: Region, prof: number, os: Iterable<Obj>, no: (o: Obj) => boolean): number { const m = new Uint8Array(r.x.length); for (const o of os) if (profDe(o) > prof && !no(o)) tapa(o, o.cx, o.cy, r, m); let n = 0; for (const v of m) n += v; return n / m.length; }
