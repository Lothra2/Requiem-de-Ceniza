// Las tiras que no tienen nada de por medio se pintan juntas (27 dic 2026, Rick: «no es fluido ni en el PC»).
//
// Cada pieza que toca un cuerpo se parte en tiras de 16 puntos con su propio número, para que tape solo a quien está detrás de verdad (orden_piezas.ts). En una pelea son unas 300 tiras por cuadro, y
// casi todas terminan pintándose una detrás de otra sin que nadie se meta en el medio. Aquí, ya ordenado todo, cada tira se arrima a la anterior de su misma pieza si nada de lo que se pinta entre las
// dos la toca: el dibujo es el mismo y son la quinta parte de las llamadas. Lo de abajo de cada tira termina en su propia fila (ahí empieza su piso), así que las juntas salen de una copia de la pieza
// a la que ya se le quitó el piso (`corte`), y el piso de otra que solo lo tiene a él. `__tirasSueltas` lo de antes.
import { dibujar, imagenViva, relieveDe, siSePierdeLaTarjeta, type Cuadro } from '../motor/assets';
import { memoriaJusta } from '../motor/memoria_tactil';

export interface Franja { a: number; b: number; y1: number }
export interface ItemJ { prof: number; draw: () => void; t?: string; o?: object; q?: Cuadro; fa?: number; fb?: number; fy?: number; fy0?: number; px?: number; py?: number; lisa?: { br: HTMLCanvasElement | null; rel: boolean; pb: Franja[] | null }; cj?: [number, number, number, number]; gr?: Grupo }
interface Grupo { it: ItemJ; pos: number; r: number[]; x0: number; y0: number; x1: number; y1: number }

/** Dónde termina cada columna de la pieza y empieza su piso, de sus partes completas (las tiras y el piso de `partesPieza` o `cortarFranjas`). */
export function corteDe(pp: { suelo: { a: number; b: number; y0: number }[] }, w: number, h: number): Franja[] {
  const r: Franja[] = []; let x = 0; for (const s of [...pp.suelo].sort((p, q) => p.a - q.a)) { if (s.a > x) r.push({ a: x, b: s.a, y1: h }); r.push({ a: s.a, b: s.b, y1: s.y0 }); x = s.b; } if (x < w) r.push({ a: x, b: w, y1: h }); return r;
}
const abiertos = new Map<object, Grupo>(); export const cuentaTiras = { tiras: 0, grupos: 0, llamadas: 0, copias: 0, mb: 0 }; (globalThis as any).__tirasJuntas = cuentaTiras;
/** Devuelve la lista (ya ordenada) con las tiras seguidas de cada pieza en un solo dibujo. */
export function juntarTiras(items: ItemJ[]): ItemJ[] {
  if ((globalThis as any).__tirasSueltas) return items; const out: ItemJ[] = []; abiertos.clear(); cuadro++; hechas = 0; cuentaTiras.tiras = cuentaTiras.grupos = 0; let tapon = -1; // (`tapon`: lo último que no se sabe cuánto ocupa; nada se arrima por encima de eso)
  for (const it of items) {
    const L = it.lisa; if (!L) { if (!it.cj && !(it.o && it.q && it.px !== undefined)) tapon = out.length; out.push(it); continue; }
    const q = it.q!, X = Math.round(it.px! - q.ax), Y = Math.round(it.py! - q.ay), x0 = X + it.fa!, x1 = X + it.fb!, y0 = Y + it.fy0!, y1 = y0 + it.fy!; cuentaTiras.tiras++; const g = abiertos.get(it.o!);
    if (g && g.pos > tapon && libre(out, g.pos + 1, x0, y0, x1, y1)) { g.r.push(it.fa!, it.fb!, it.fy0!, it.fy0! + it.fy!); if (x0 < g.x0) g.x0 = x0; if (x1 > g.x1) g.x1 = x1; if (y0 < g.y0) g.y0 = y0; if (y1 > g.y1) g.y1 = y1; continue; }
    const n: Grupo = { it, pos: out.length, r: [it.fa!, it.fb!, it.fy0!, it.fy0! + it.fy!], x0, y0, x1, y1 }; it.gr = n; abiertos.set(it.o!, n); out.push(it); cuentaTiras.grupos++;
  }
  if (cuadro % 90 === 0) limpiar(); return out;
}
let ctxDe!: CanvasRenderingContext2D; export const empezarTiras = (c: CanvasRenderingContext2D) => { ctxDe = c; };
/** El dibujo de una tira que quedó a la cabeza de su grupo (uno solo para todas: se llama como `it.draw()`). */
export function dibGrupo(this: ItemJ | void) { const g = (this as ItemJ).gr; if (g) pintaGrupo(ctxDe, g); }
/** ¿Nada de lo que ya se pinta desde `i` toca ese pedazo de pantalla? */
function libre(out: ItemJ[], i: number, x0: number, y0: number, x1: number, y1: number): boolean {
  for (let k = out.length - 1; k >= i; k--) { const it = out[k]!, g = it.gr; let a: number, b: number, c: number, d: number;
    if (g) { a = g.x0; b = g.y0; c = g.x1; d = g.y1; } else if (it.cj) { [a, b, c, d] = it.cj; } else { const q = it.q!; a = it.px! - q.ax - 24; b = it.py! - q.ay - 40; c = a + q.w + 48; d = b + q.h + 44; }
    if (a >= x1 || c <= x0 || b >= y1 || d <= y0) continue; if (!g) return false;
    const r = g.r, X = Math.round(it.px! - it.q!.ax), Y = Math.round(it.py! - it.q!.ay); for (let n = 0; n < r.length; n += 4) if (X + r[n]! < x1 && X + r[n + 1]! > x0 && Y + r[n + 2]! < y1 && Y + r[n + 3]! > y0) return false;
  }
  return true;
}
type Col = { a: number; b: number; y0: number; y1: number };
/** Una sola tira: como siempre. */
function solo(ctx: CanvasRenderingContext2D, it: ItemJ, q: Cuadro, L: NonNullable<ItemJ['lisa']>, r: number[], im: CanvasImageSource) {
  const a = r[0]!, w = r[1]! - a, y = r[2]!, h = r[3]! - y, sub = { ...q, x: q.x + a, w, ax: q.ax - a, y: q.y + y, ay: q.ay - y, h } as Cuadro; cuentaTiras.llamadas++;
  if (L.br) { ctx.drawImage(im, a, y, w, h, Math.round(it.px! - q.ax) + a, Math.round(it.py! - q.ay) + y, w, h); if (L.rel) relieveDe(ctx, sub, it.px!, it.py!); } else dibujar(ctx, sub, it.px!, it.py!);
}
function pintaGrupo(ctx: CanvasRenderingContext2D, g: Grupo) {
  const { it } = g, q = it.q!, L = it.lisa!, r = g.r, im = L.br ?? imagenViva(q); if (r.length === 4 && im) { solo(ctx, it, q, L, r, im); return; } if (!im) { if (!L.br) dibujar(ctx, q, it.px!, it.py!); return; }
  // en vertical: los tramos seguidos de una misma columna; después, columnas pegadas con el mismo techo
  const cs: Col[] = []; for (let i = 0; i < r.length; i += 4) cs.push({ a: r[i]!, b: r[i + 1]!, y0: r[i + 2]!, y1: r[i + 3]! }); cs.sort((x, y) => x.a - y.a || x.b - y.b || x.y0 - y.y0);
  const v: Col[] = []; for (const c of cs) { const u = v[v.length - 1]; if (u && u.a === c.a && u.b === c.b && u.y1 === c.y0) u.y1 = c.y1; else v.push(c); }
  v.sort((x, y) => x.y0 - y.y0 || x.a - y.a); const X = Math.round(it.px! - q.ax), Y = Math.round(it.py! - q.ay), nx = q.x, ny = q.y, dx = L.br ? 0 : nx, dy = L.br ? 0 : ny;
  const relieve = (c: Col) => { if (L.rel) relieveDe(ctx, { ...q, x: nx + c.a, w: c.b - c.a, ax: q.ax - c.a, y: ny + c.y0, ay: q.ay - c.y0, h: c.y1 - c.y0 } as Cuadro, it.px!, it.py!); };
  const pega = (c: Col) => { ctx.drawImage(im, dx + c.a, dy + c.y0, c.b - c.a, c.y1 - c.y0, X + c.a, Y + c.y0, c.b - c.a, c.y1 - c.y0); relieve(c); cuentaTiras.llamadas++; };
  for (let i = 0; i < v.length; ) {
    let j = i + 1; const c = v[i]!; let igual = true, alto = c.y1; while (j < v.length && v[j]!.a === v[j - 1]!.b && v[j]!.y0 === c.y0) { if (v[j]!.y1 !== c.y1) igual = false; alto = Math.max(alto, v[j]!.y1); j++; }
    if (j === i + 1) pega(c); else if (igual) pega({ a: c.a, b: v[j - 1]!.b, y0: c.y0, y1: c.y1 });
    else { // (terminan en filas distintas: de la copia sin piso, si esas filas son las de su corte; si no, por tramos iguales)
      const cc = L.pb && corte(im, q, dx, dy, L.pb, v, i, j, true); if (cc) { const a = c.a, b = v[j - 1]!.b; ctx.drawImage(cc, a, c.y0, b - a, alto - c.y0, X + a, Y + c.y0, b - a, alto - c.y0); cuentaTiras.llamadas++; for (let k = i; k < j; k++) relieve(v[k]!); }
      else for (let k = i; k < j; ) { let m = k + 1; while (m < j && v[m]!.y1 === v[k]!.y1) m++; pega({ a: v[k]!.a, b: v[m - 1]!.b, y0: c.y0, y1: v[k]!.y1 }); k = m; }
    }
    i = j;
  }
}
/** El piso de una pieza (`sl`: columnas con la fila donde empieza), en un solo dibujo si son las de su corte. Devuelve false si hay que pintarlo como siempre. */
export function pintaPiso(ctx: CanvasRenderingContext2D, q: Cuadro, px: number, py: number, sl: { a: number; b: number; y0: number }[], pb: Franja[] | null): boolean {
  if ((globalThis as any).__tirasSueltas || !pb || sl.length < 2) return false; const im = imagenViva(q); if (!im) return false; const X = Math.round(px - q.ax), Y = Math.round(py - q.ay);
  for (let i = 0; i < sl.length; ) { let j = i + 1, techo = sl[i]!.y0; while (j < sl.length && sl[j]!.a === sl[j - 1]!.b) { techo = Math.min(techo, sl[j]!.y0); j++; }
    const cc = j > i + 1 ? corte(im, q, q.x, q.y, pb, sl.map((s) => ({ a: s.a, b: s.b, y0: 0, y1: s.y0 })), i, j, false) : null;
    if (cc) { const a = sl[i]!.a, b = sl[j - 1]!.b; ctx.drawImage(cc, a, techo, b - a, q.h - techo, X + a, Y + techo, b - a, q.h - techo); for (let k = i; k < j; k++) { const r = sl[k]!; relieveDe(ctx, { ...q, x: q.x + r.a, w: r.b - r.a, ax: q.ax - r.a, y: q.y + r.y0, h: q.h - r.y0, ay: q.ay - r.y0 } as Cuadro, px, py); } }
    else for (let k = i; k < j; k++) { const r = sl[k]!; dibujar(ctx, { ...q, x: q.x + r.a, w: r.b - r.a, ax: q.ax - r.a, y: q.y + r.y0, h: q.h - r.y0, ay: q.ay - r.y0 } as Cuadro, px, py); }
    i = j; }
  return true;
}

// ------------------------------------------------------------------ la pieza sin su piso, y el piso solo
interface Copia { cv: HTMLCanvasElement; us: number; b: number }
const copias = new WeakMap<object, Map<string, Copia>>(), vivas: { m: Map<string, Copia>; k: string; c: Copia }[] = []; let cuadro = 0, hechas = 0, bytes = 0;
/** La copia de la pieza cortada por las filas de `pb` (arriba: sin piso; si no, solo el piso). Null si las columnas pedidas no terminan ahí o si en este cuadro ya se armaron dos. */
function corte(im: CanvasImageSource, q: Cuadro, sx: number, sy: number, pb: Franja[], v: Col[], i: number, j: number, arriba: boolean): HTMLCanvasElement | null {
  for (let k = i, n = 0; k < j; k++) { const c = v[k]!; while (n < pb.length && pb[n]!.b <= c.a) n++; for (let m = n; m < pb.length && pb[m]!.a < c.b; m++) if (pb[m]!.y1 !== c.y1) return null; if (n >= pb.length) return null; }
  let m = copias.get(im as object); if (!m) copias.set(im as object, (m = new Map())); const k = `${sx},${sy},${q.w},${q.h},${arriba ? 1 : 0}`; let c = m.get(k); if (c) { c.us = cuadro; return c.cv; }
  if (hechas >= 2 || q.w * q.h > (memoriaJusta() ? 60000 : 900000)) return null; hechas++; const cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; const g = cv.getContext('2d')!; g.imageSmoothingEnabled = false;
  for (let n = 0; n < pb.length; ) { let e = n + 1; while (e < pb.length && pb[e]!.a === pb[e - 1]!.b && pb[e]!.y1 === pb[n]!.y1) e++; const a = pb[n]!.a, w = pb[e - 1]!.b - a, y0 = arriba ? 0 : pb[n]!.y1, h = arriba ? pb[n]!.y1 : q.h - y0; if (w > 0 && h > 0) g.drawImage(im, sx + a, sy + y0, w, h, a, y0, w, h); n = e; }
  c = { cv, us: cuadro, b: q.w * q.h * 4 }; m.set(k, c); vivas.push({ m, k, c }); bytes += c.b; cuentaTiras.copias = vivas.length; cuentaTiras.mb = Math.round(bytes / 1048576); return cv;
}
function limpiar() { const tope = (memoriaJusta() ? 14 : 90) * 1048576; vivas.sort((a, b) => a.c.us - b.c.us); while (vivas.length && (bytes > tope || cuadro - vivas[0]!.c.us > 900)) { const v = vivas.shift()!; v.m.delete(v.k); bytes -= v.c.b; v.c.cv.width = v.c.cv.height = 0; } cuentaTiras.copias = vivas.length; }
export function vaciarCopias() { for (const v of vivas) { v.m.delete(v.k); v.c.cv.width = v.c.cv.height = 0; } vivas.length = 0; bytes = 0; }
siSePierdeLaTarjeta(vaciarCopias);
