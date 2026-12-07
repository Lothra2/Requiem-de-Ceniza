// Los poderes no se montan sobre lo alto (Rick, 6 dic 2026: "cuando estoy en batalla detrás de alguna casa o edificación, algunas
// veces he notado que los poderes que lanzo se montan sobre las casas").
//
// Lo de los poderes entra en el orden del mundo con la profundidad de donde está (x + y), pero muchas piezas llevan un poco más
// (0,3 a 1,3) para pintarse delante de los cuerpos que tienen pegados: el impacto sobre el blanco, la estrella del golpe, la nube
// que cae, lo que gira alrededor del héroe. Contra un cuerpo está bien. Contra un muro que está a media celda delante (las franjas
// del muro van con la profundidad de su celda menos 0,1) ese poco de más lo pasaba por delante del muro y se pintaba encima.
//
// Arreglo: cada pieza de poder dice dónde nace en el mundo (`ax`, `ay`, su ancla). Si el ancla queda DETRÁS de una pieza alta del
// mundo (su huella del todo delante del ancla, como en `profHeroe` de escena.ts), los dibujos se pisan en pantalla y la pieza de
// poder iba a pintarse después de la del mundo, baja justo antes de ella: lo que la tapa, la tapa. Contra los cuerpos sigue igual.
// Sin lecturas del lienzo ni lienzos nuevos: unas comparaciones por pieza. `__poderesEncima` vuelve a lo de antes.

/** Una pieza de poder (o lo que sea del orden) que sabe dónde nace. */
export interface ConAncla { prof: number; ax?: number; ay?: number }
interface Tapa { x0: number; y0: number; x1: number; y1: number; prof: number; l: number; t: number; r: number; b: number; xy: number }

export const poderesEncima = (): boolean => !!(window as any).__poderesEncima;
/** Cuánto llega a los lados lo que nace en un ancla (puntos de la pantalla del mundo). */
const MARGEN = 110;

/** Pone el ancla a una pieza del orden (y la devuelve). */
export function anclar<T extends { prof: number }>(it: T, x: number, y: number): T { (it as any).ax = x; (it as any).ay = y; return it; }

/** Con `__bajoLoAltoDbg = []` anota cada pieza que bajó (pruebas). */
type ItemObj = { prof: number; t?: string; o?: any; q?: { ax: number; ay: number; w: number; h: number }; fa?: number; fb?: number; ax?: number; ay?: number; banda?: boolean };

/**
 * Baja las piezas con ancla que se pintarían encima de una pieza alta que tienen delante. `aP` pasa del mundo a la pantalla,
 * `W` y `H` son la pantalla del mundo (lo de fuera no cuenta).
 */
export function bajoLoAlto(items: ItemObj[], aP: (x: number, y: number) => [number, number], W: number, H: number): void {
  // (`__bajoLoAltoN = 0` cuenta las piezas que se pintaban encima de lo alto, también con `__poderesEncima`, sin bajarlas: pruebas)
  const w = window as any, cuenta = typeof w.__bajoLoAltoN === 'number', solo = poderesEncima();
  if (solo && !cuenta) return;
  // (`__bajoLoAltoMs = { ms: 0, n: 0 }` suma lo que cuesta por cuadro: pruebas)
  const med = w.__bajoLoAltoMs, t0 = med ? performance.now() : 0;
  try { bajar(items, aP, W, H, w, cuenta, solo); } finally { if (med) { med.ms += performance.now() - t0; med.n++; } }
}
function bajar(items: ItemObj[], aP: (x: number, y: number) => [number, number], W: number, H: number, w: any, cuenta: boolean, solo: boolean): void {
  let hay = false; for (const it of items) if (it.ax !== undefined && it.prof > -1e5) { hay = true; break; }
  if (!hay) return;
  const taps: Tapa[] = [], o0 = aP(0, 0);
  for (const it of items) {
    const o = it.o, q = it.q; if (!o || !q || it.t !== 'objetos' || it.prof < -1e5 || q.ay < 30) continue;
    const [px, py] = aP(o.cx + 0.5, o.cy + 0.5), x0p = px - q.ax, l = x0p + (it.fa ?? 0), r = x0p + (it.fb ?? q.w), t = py - q.ay, b = t + q.h;
    if (r < -60 || l > W + 60 || b < -40 || t > H + 260) continue;
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    taps.push({ x0, y0, x1: x0 + o.hw, y1: y0 + o.hh, prof: it.prof, l, t, r, b, xy: ((l + r) / 2 - o0[0]) / 16 });
  }
  if (!taps.length) return;
  taps.sort((a, b) => a.prof - b.prof);
  const dbg = (window as any).__bajoLoAltoDbg as unknown[] | undefined;
  for (const it of items) {
    if (it.ax === undefined || it.ay === undefined || it.prof < -1e5 || it.t === 'objetos') continue;
    const ax = it.ax, ay = it.ay; let ex = NaN, ey = NaN, p = it.prof;
    // (solo las piezas con la profundidad entre el ancla menos 9 y la del poder: las de más atrás no pisan en pantalla lo que nace
    // en el ancla, ni las franjas de un muro a más de unas 7 celdas a su costado)
    const lo = ax + ay - 9; let i0 = 0, i1 = taps.length; while (i0 < i1) { const m = (i0 + i1) >> 1; if (taps[m].prof <= lo) i0 = m + 1; else i1 = m; }
    for (let i = i0; i < taps.length; i++) { const T = taps[i];
      if (T.prof >= it.prof) break;
      // el ancla del todo detrás de la huella (no en una esquina de lado: ahí queda como está). Una franja de lo tendido en el piso
      // (`banda`) es una fila entera de la pantalla: se mira el punto del piso de esa fila que cae en la columna de la pieza
      let bx = ax, by = ay; if (it.banda) { const D = ax + ay - 1; bx = (D + T.xy) / 2; by = (D - T.xy) / 2; } // (la fila de arriba de la franja: mide 2 de profundidad)
      if (!((bx < T.x0 || by < T.y0) && !(bx >= T.x1 || by >= T.y1))) continue;
      if (ex !== ex) [ex, ey] = aP(ax, ay);
      if (it.banda) { if (ey < T.t || ey > T.b + 6) continue; p = T.prof - 0.004; continue; }
      // ¿se pisan los dibujos? Lo del poder llega hasta unos 110 puntos a los lados (el fuego del piso, la explosión) y nace del piso
      // hacia arriba. Con el ancla detrás de toda la pieza, bajar lo que no la pisa no cambia nada a la vista
      if (ex < T.l - MARGEN || ex > T.r + MARGEN || ey < T.t || ey > T.b + 6) continue;
      p = T.prof - 0.004;
    }
    if (p !== it.prof) { if (dbg) dbg.push([ax, ay, it.prof, p]); if (cuenta) w.__bajoLoAltoN++; if (!solo) it.prof = p; }
  }
}

/**
 * Lo que está regado alrededor de un punto (púas, lenguas, cristales: `pts` con su corrimiento [dx, dy, ...] en el mundo) en piezas
 * del orden por cubetas de media celda de profundidad, cada una con la profundidad y el ancla de donde nace. `mk` arma el dibujo de
 * una cubeta (los índices de lo que lleva).
 */
export function cubetasPts(x: number, y: number, pts: number[][], out: { prof: number; draw: () => void; ax?: number; ay?: number }[], mk: (s: Set<number>) => () => void, mas = 0.05): void {
  const cub = new Map<number, { x: number; y: number; s: Set<number> }>();
  pts.forEach((q, i) => { const k = Math.round((q[0] + q[1]) * 2) * 1000 + Math.round((q[0] - q[1]) * 0.7); let c = cub.get(k); if (!c) cub.set(k, c = { x: x + q[0], y: y + q[1], s: new Set() }); c.s.add(i); });
  for (const c of cub.values()) out.push({ ax: c.x, ay: c.y, prof: c.x + c.y + mas, draw: mk(c.s) });
}
