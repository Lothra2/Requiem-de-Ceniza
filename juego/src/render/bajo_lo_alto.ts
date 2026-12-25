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
// Lo que rodea un punto (`rodea`: anillos, campanas, lo que gira) se parte en tiras de pantalla cuando hay una pieza alta cerca, cada
// tira con la profundidad del punto del anillo que le toca: la parte que queda delante del muro se ve y la de atrás no. Lo que se
// pinta después de la luz (el rayo, `arcoTapado` en poderes_vivos.ts) y la luz de los poderes (`luzTapada` en escena.ts) se arman en
// un lienzo aparte y se les borra la silueta de las piezas altas que tienen delante (`tapasDe`, `siluetasEn`, `siluetasTramo`).
// Lo que está DENTRO de la huella de una pieza que bloquea cuenta como detrás. `__poderesEncima` vuelve a lo de antes.
//
// (25 dic 2026, Rick en el mundo de hielo: "lancé una bomba con la alquimista y parte del fuego quedó detrás de una estatua") Faltaba la otra mitad: lo que
// nace al COSTADO o DELANTE de una pieza grande. La pieza se ordenaba entera con el número de su punta de adelante, y lo que ardía junto a su cara de
// al lado suma menos: quedaba debajo de ella. Los cuerpos no tenían ese problema porque lo grande se parte en tiras cerca de ellos (orden_piezas.ts). Ahora
// los poderes también la parten (`cajasPoder`: dónde nacieron los del cuadro anterior) y lo que igual quede debajo de una pieza que tiene detrás se SUBE
// justo encima de ella, si en el medio no hay otra que lo tape ni un cuerpo delante. `__poderesEnteros` vuelve a antes de esto.
import { dibujar, type Cuadro } from '../motor/assets';

/** Una pieza de poder (o lo que sea del orden) que sabe dónde nace. */
export interface ConAncla { prof: number; ax?: number; ay?: number }
/** Una pieza alta del cuadro: su huella, su profundidad, su caja en pantalla y con qué pintar su silueta. */
export interface Tapa { x0: number; y0: number; x1: number; y1: number; prof: number; l: number; t: number; r: number; b: number; xy: number; q: Cuadro; px: number; py: number; fa: number; fb: number; fy: number; fy0: number; bl: boolean; i: number; o: object }

export const poderesEncima = (): boolean => !!(window as any).__poderesEncima;
/** (pruebas) Suma a `__bajoLoAltoMs` lo que costó algo de esto fuera de `bajoLoAlto` (la luz tapada, el rayo tapado, las tiras). */
export function costo(t0: number, que = 'otro'): void { const med = (window as any).__bajoLoAltoMs; if (med && t0) { const d = performance.now() - t0; med.ms += d; med[que] = (med[que] ?? 0) + d; } }
export const reloj = (): number => ((window as any).__bajoLoAltoMs ? performance.now() : 0);
/** Lo que la luz tapada y el rayo tapado pueden gastar por cuadro, cada uno (ms). Con tarjeta gráfica de verdad no hay tope (cuesta poco);
 * sin ella (la nube, un equipo sin aceleración) las luces o rayos que no entran se pintan como siempre (las luces más fuertes van
 * primero). `__presupuestoTapado` lo cambia (Infinity: sin tope, las pruebas que sacan fotos). */
const gastado = { luz: 0, arco: 0 }, tipico = { luz: 0, arco: 0 };
export const PRESUPUESTO = (): number => (window as any).__presupuestoTapado ?? ((window as any).__gpu?.ok ? Infinity : 0.25);
/** ¿Entra uno más? Lo que ya se gastó en el cuadro más lo que suele costar uno (lo que costó la última vez; si no entra, se olvida de a
 * poco y cada tanto se vuelve a probar). */
export function quedaTapado(que: 'luz' | 'arco'): boolean {
  const P = PRESUPUESTO(); if (P === Infinity) return true;
  if (gastado[que] + tipico[que] <= P) return true;
  tipico[que] *= 0.9; return false;
}
export function gastarTapado(que: 'luz' | 'arco', t0: number): void { const d = performance.now() - t0; gastado[que] += d; tipico[que] = d; }
/** Cuánto llega a los lados lo que nace en un ancla (puntos de la pantalla del mundo). */
const MARGEN = 110;

/** Pone el ancla a una pieza del orden (y la devuelve). */
export function anclar<T extends { prof: number }>(it: T, x: number, y: number): T { (it as any).ax = x; (it as any).ay = y; return it; }

type ItemObj = { /** medio ancho del dibujo en puntos, si se sabe */ mx?: number; prof: number; draw: () => void; t?: string; o?: any; q?: Cuadro; px?: number; py?: number; fa?: number; fb?: number; fy?: number; fy0?: number; ax?: number; ay?: number; banda?: boolean; rodea?: { r: number; lado: number } };

/** Las piezas altas del último cuadro (las arma bajoLoAlto; las usan el rayo y la luz, que se pintan después). */
let tapas: Tapa[] = [];
let origen: [number, number] = [0, 0];

/** ¿El punto del mundo (bx, by) está del todo detrás de la huella de la pieza? (no en una esquina de lado) */
const detras = (T: Tapa, bx: number, by: number): boolean => (bx < T.x0 || by < T.y0 || T.bl) && !(bx >= T.x1 || by >= T.y1);
/** ¿Y del todo delante (pasada su cara de adelante, sin quedar detrás por el otro lado)? */
const delante = (T: Tapa, bx: number, by: number): boolean => (bx >= T.x1 || by >= T.y1) && !(bx < T.x0 || by < T.y0);

/** Dónde nacieron los poderes del último cuadro (casillas, uno por casilla). */
const nacen = new Map<number, [number, number]>();
/** Suma a las cajas de los cuerpos (escena.ts: lo que tiene una cerca se parte en tiras) las de los poderes del cuadro anterior. */
export function cajasPoder(out: number[], aP: (x: number, y: number) => [number, number], W: number, H: number): void {
  if ((window as any).__poderesEnteros) return;
  for (const [x, y] of nacen.values()) { const [sx, sy] = aP(x, y); if (sx < -80 || sx > W + 80 || sy < -20 || sy > H + 120) continue; out.push(sx - 40, sy - 92, sx + 40, sy + 14); }
}

/**
 * Baja las piezas con ancla que se pintarían encima de una pieza alta que tienen delante. `aP` pasa del mundo a la pantalla,
 * `W` y `H` son la pantalla del mundo (lo de fuera no cuenta).
 */
export function bajoLoAlto(items: ItemObj[], aP: (x: number, y: number) => [number, number], W: number, H: number, ctx: CanvasRenderingContext2D, cuerpos: number[] = []): void {
  losCuerpos = cuerpos; nacen.clear();
  // (`__bajoLoAltoN = 0` cuenta las piezas que se pintaban encima de lo alto, también con `__poderesEncima`, sin bajarlas: pruebas)
  const w = window as any, cuenta = typeof w.__bajoLoAltoN === 'number', solo = poderesEncima();
  tapas = []; pendiente = null; cubre = null; origen = aP(0, 0); gastado.luz = 0; gastado.arco = 0;
  if (solo && !cuenta) return;
  // (`__bajoLoAltoMs = { ms: 0, n: 0 }` suma lo que cuesta por cuadro: pruebas)
  const med = w.__bajoLoAltoMs, t0 = med ? performance.now() : 0;
  const c0 = med?.cuenta ?? 0;
  // (pruebas: `__bajoLoAltoBanco = n` vuelve a correr la cuenta n veces sobre el mismo cuadro y deja lo que tarda cada una, sin el ruido
  // del lienzo: lo que se baja ya está bajo, así que da lo mismo)
  if (w.__bajoLoAltoBanco > 0 && !cuenta) { const n = w.__bajoLoAltoBanco, t1 = performance.now(); for (let k = 0; k < n; k++) { tapas = []; pendiente = null; cubre = null; bajar(items, aP, W, H, w, false, solo, ctx); } (w.__bajoLoAltoBancoMs ??= []).push((performance.now() - t1) / n); }
  try { bajar(items, aP, W, H, w, cuenta, solo, ctx); } finally { if (med) { const d = performance.now() - t0 - ((med.cuenta ?? 0) - c0); med.ms += d; med.bajar = (med.bajar ?? 0) + d; med.n++; } }
}
/** Las piezas altas se arman solo si algo las pide (un poder con ancla, la luz o el rayo que se pintan después) y solo las que caen cerca
 * en pantalla de lo que las pide (`cubre`): sin poderes no cuesta, y con un poder en una esquina no se miran las de la otra. */
/** (de a dos: el número con que se ordena cada cuerpo y su x en la pantalla) */
let losCuerpos: number[] = [];
let pendiente: { items: ItemObj[]; aP: (x: number, y: number) => [number, number]; W: number; H: number } | null = null;
let cubre: [number, number, number, number] | null = null, idTapa = 0;
function armarTapas(items: ItemObj[], aP: (x: number, y: number) => [number, number], W: number, H: number, bb: [number, number, number, number] | null): Tapa[] {
  pendiente = bb ? { items, aP, W, H } : null; cubre = bb; tapas = []; const o0 = origen;
  const L = bb ? bb[0] : -60, T0 = bb ? bb[1] : -260, R = bb ? bb[2] : W + 60, B = bb ? bb[3] : H + 40;
  for (const it of items) {
    const o = it.o, q = it.q; if (!o || !q || it.t !== 'objetos' || it.prof < -1e5 || q.ay < 30) continue;
    let px = it.px, py = it.py; if (px === undefined || py === undefined) [px, py] = aP(o.cx + 0.5, o.cy + 0.5);
    const x0p = px - q.ax, fa = it.fa ?? 0, fb = it.fb ?? q.w, l = x0p + fa, r = x0p + fb, fy0 = it.fy0 ?? 0, fy = it.fy ?? q.h - fy0, t = py - q.ay + fy0, b = t + fy;
    if (r < -60 || l > W + 60 || b < -40 || t > H + 260 || r < L || l > R || b < T0 || t > B) continue;
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    tapas.push({ x0, y0, x1: x0 + o.hw, y1: y0 + o.hh, prof: it.prof, l, t, r, b, xy: ((l + r) / 2 - o0[0]) / 16, q, px, py, fa, fb, fy, fy0, bl: !!o.bloquea, i: idTapa++, o });
  }
  tapas.sort((a, b) => a.prof - b.prof);
  return tapas;
}
function bajar(items: ItemObj[], aP: (x: number, y: number) => [number, number], W: number, H: number, w: any, cuenta: boolean, solo: boolean, ctx: CanvasRenderingContext2D): void {
  // (dónde caen en pantalla las piezas con ancla: las piezas altas se miran solo por ahí, con lo que llega a los lados y para arriba)
  let bl = 1e9, bt = 1e9, br = -1e9, bb = -1e9; const anc: ItemObj[] = [];
  for (const it of items) if (it.ax !== undefined && it.ay !== undefined && it.prof > -1e5 && it.t !== 'objetos') { anc.push(it); const [ex, ey] = aP(it.ax, it.ay); const e = it.rodea ? it.rodea.r * 23 + 40 : 0; bl = Math.min(bl, ex - e); br = Math.max(br, ex + e); bt = Math.min(bt, ey); bb = Math.max(bb, ey); }
  if (bl > br) { if (!solo) pendiente = { items, aP, W, H }; return; }
  for (const it of anc) { if (it.banda || nacen.size >= 40) continue; const k = Math.round(it.ax!) * 4096 + Math.round(it.ay!); if (!nacen.has(k)) nacen.set(k, [it.ax!, it.ay!]); }
  // (con margen para las luces y el rayo de esos mismos poderes, que se piden después: así se arman una vez por cuadro)
  const taps = armarTapas(items, aP, W, H, [bl - MARGEN - 300, bt - 300, br + MARGEN + 300, bb + 400]);
  if (!taps.length) return;
  let ul = 1e9, ut = 1e9, ur = -1e9, ub = -1e9; for (const T of taps) { ul = Math.min(ul, T.l); ut = Math.min(ut, T.t); ur = Math.max(ur, T.r); ub = Math.max(ub, T.b); }
  // lo que rodea un punto: en tiras si alguna pieza alta lo pisa (si no, como estaba: una sola pieza)
  if (!solo) for (const it of anc) if (it.rodea) partirRodea(it, items, taps, aP, ctx);
  // (las piezas altas por columnas de pantalla de 128 puntos, con lo que llega a los lados: cada poder mira solo las de su columna)
  const COL = 128, cols = new Map<number, Tapa[]>();
  for (const T of taps) for (let c = Math.floor((T.l - MARGEN) / COL), c1 = Math.floor((T.r + MARGEN) / COL); c <= c1; c++) { let l = cols.get(c); if (!l) cols.set(c, l = []); l.push(T); }
  const dbg = (window as any).__bajoLoAltoDbg as unknown[] | undefined;
  for (const it of anc) {
    if (it.ax === undefined || it.ay === undefined || (it.rodea && !solo)) continue;
    const ax = it.ax, ay = it.ay; let p = it.prof, [ex, ey] = aP(ax, ay);
    // (lejos en pantalla de toda pieza alta: nada que mirar; las franjas del piso son filas enteras)
    if (!it.banda && (ex < ul - MARGEN || ex > ur + MARGEN || ey < ut || ey > ub + 6)) continue;
    // (solo las piezas con la profundidad entre el ancla menos 9 y la del poder: las de más atrás no pisan en pantalla lo que nace
    // en el ancla, ni las franjas de un muro a más de unas 7 celdas a su costado)
    const ts = it.banda ? taps : cols.get(Math.floor(ex / COL)); if (!ts) continue;
    const lo = ax + ay - 9; let i0 = 0, i1 = ts.length; while (i0 < i1) { const m = (i0 + i1) >> 1; if (ts[m].prof <= lo) i0 = m + 1; else i1 = m; }
    for (let i = i0; i < ts.length; i++) { const T = ts[i];
      if (T.prof >= it.prof) break;
      // el ancla del todo detrás de la huella (no en una esquina de lado: ahí queda como está). Una franja de lo tendido en el piso
      // (`banda`) es una fila entera de la pantalla: se mira el punto del piso de esa fila que cae en la columna de la pieza
      let bx = ax, by = ay; if (it.banda) { const D = ax + ay - 1; bx = (D + T.xy) / 2; by = (D - T.xy) / 2; } // (la fila de arriba de la franja: mide 2 de profundidad)
      if (!detras(T, bx, by)) continue;
      if (ex !== ex) [ex, ey] = aP(ax, ay);
      if (it.banda) { if (ey < T.t || ey > T.b + 6) continue; p = Math.min(p, T.prof - 0.004); continue; }
      // ¿se pisan los dibujos? Lo del poder llega hasta unos 110 puntos a los lados (el fuego del piso, la explosión) y nace del piso
      // hacia arriba. Con el ancla detrás de toda la pieza, bajar lo que no la pisa no cambia nada a la vista
      if (ex < T.l - MARGEN || ex > T.r + MARGEN || ey < T.t || ey > T.b + 6) continue;
      // la MENOR de las que lo tapan: un muro va en tiras y bajarlo solo debajo de la de adelante lo dejaba encima de las de atrás
      p = Math.min(p, T.prof - 0.004);
    }
    if (p === it.prof && !it.banda && !solo && !w.__poderesEnteros) p = subir(ts, i1, it, ax, ay, ex === ex ? ex : aP(ax, ay)[0], ex === ex ? ey : aP(ax, ay)[1]);
    if (p !== it.prof) { if (dbg) dbg.push([ax, ay, it.prof, p]); if (cuenta && solo) w.__bajoLoAltoN++; if (!solo) it.prof = p; }
    // (con la cuenta y sin la bandera: vuelve a mirar con la profundidad que quedó; lo que siga encima de una pieza que tiene delante
    // cuenta, para que la prueba lo vea si algo se escapa)
    const tc = cuenta && !solo && w.__bajoLoAltoMs ? performance.now() : 0;
    if (cuenta && !solo) for (let i = i0; i < ts.length; i++) { const T = ts[i]; if (T.prof >= it.prof) break;
      let bx = ax, by = ay; if (it.banda) { const D = ax + ay - 1; bx = (D + T.xy) / 2; by = (D - T.xy) / 2; }
      if (!detras(T, bx, by)) continue; if (ex !== ex) [ex, ey] = aP(ax, ay); const mg = it.banda ? 1e5 : MARGEN;
      if (ex < T.l - mg || ex > T.r + mg || ey < T.t || ey > T.b + 6) continue; w.__bajoLoAltoN++; break; }
    if (tc) w.__bajoLoAltoMs.cuenta = (w.__bajoLoAltoMs.cuenta ?? 0) + performance.now() - tc;
  }
}

/** Lo que nace delante de una pieza que se iba a pintar después: justo encima de ella, si nada de lo que hay entre medio lo tapa. */
function subir(ts: Tapa[], desde: number, it: ItemObj, ax: number, ay: number, ex: number, ey: number): number {
  const p = it.prof, mx = Math.max(12, it.mx ?? 24); let i0 = desde; while (i0 > 0 && ts[i0 - 1].prof >= p) i0--; while (i0 < ts.length && ts[i0].prof < p) i0++;
  let q = p; for (let i = i0; i < ts.length && ts[i].prof < p + 14; i++) { const T = ts[i]; if (ex < T.l - mx || ex > T.r + mx || ey < T.t || ey > T.b + 40 || !delante(T, ax, ay)) continue; q = T.prof + 0.004; }
  if (q === p) return p;
  for (let i = i0; i < ts.length && ts[i].prof < q; i++) { const T = ts[i]; if (ex >= T.l - mx && ex <= T.r + mx && ey >= T.t && ey <= T.b + 6 && detras(T, ax, ay)) return p; }
  for (let i = 0; i < losCuerpos.length; i += 2) if (losCuerpos[i] > p && losCuerpos[i] <= q && Math.abs(losCuerpos[i + 1] - ex) < mx + 30) return p;
  return q;
}

/** Ancho de las tiras en que se parte lo que rodea un punto (puntos de la pantalla del mundo). */
const TIRA = 20;
/**
 * Lo que rodea un punto (un anillo, la campana, lo que gira, la mitad de atrás o la de adelante según `lado`) en tiras verticales de la
 * pantalla. Cada tira lleva de ancla el punto del anillo que cae en su columna (el de atrás o el de adelante): con el centro detrás de
 * un muro, la parte del anillo que queda delante del muro sigue encima y la de atrás queda debajo.
 */
function partirRodea(it: ItemObj, items: ItemObj[], taps: Tapa[], aP: (x: number, y: number) => [number, number], ctx: CanvasRenderingContext2D): void {
  const cx = it.ax!, cy = it.ay!, r = Math.max(0.3, it.rodea!.r), lado = it.rodea!.lado, [sx, sy] = aP(cx, cy), E = r * 16 * 1.42 + 30, d = cx + cy;
  // ¿alguna pieza alta lo pisa? Las de detrás del centro y también las que caen entre el centro y el borde de adelante del anillo
  // (con el centro detrás de un muro, el muro va DESPUÉS de la mitad de adelante, que tiene la profundidad del centro). Si no, queda
  // entero: no cuesta nada
  let pisa = false;
  for (const T of taps) { if (T.prof > d + r * 1.42 + 1) break; if (T.prof < d - 9 - r) continue; if (T.r < sx - E || T.l > sx + E || T.t > sy + 40 || T.b < sy - 260) continue; pisa = true; break; }
  if (!pisa) return;
  // cada columna de TIRA puntos con su punto del anillo; las columnas vecinas que tienen delante y detrás las mismas piezas altas van
  // juntas en una sola tira (sin piezas encima, una sola: así no se pinta lo mismo muchas veces)
  const dib = it.draw, n = Math.ceil((E * 2) / TIRA), cols: { x0: number; x1: number; key: string; pa: number; baja: number }[] = [];
  for (let k = 0; k < n; k++) {
    const x0 = sx - E + k * TIRA, x1 = x0 + TIRA;
    // el punto del anillo en el medio de la columna: u = coseno menos seno (lo de pantalla), v = coseno más seno (la profundidad)
    const u = Math.max(-1.414, Math.min(1.414, (x0 + TIRA / 2 - sx) / (16 * r))), v = (lado < 0 ? -1 : 1) * Math.sqrt(Math.max(0, 2 - u * u));
    const ax = cx + (r * (u + v)) / 2, ay = cy + (r * (v - u)) / 2;
    // (lo que importa de cada columna: si tiene piezas encima que la tapan, que tiene detrás, o las dos cosas)
    let dd = false, ff = false, baja = Infinity;
    for (const T of taps) { if (T.prof < d - 9 - r || T.prof > d + r * 1.42 + 1) continue; if (T.r < x0 || T.l > x1 || T.t > sy + 40 || T.b < sy - 260) continue;
      if (detras(T, ax, ay)) { dd = true; baja = Math.min(baja, T.prof - 0.004); } else ff = true; }
    const key = dd ? (ff ? 'm' : 'd') : ff ? 'f' : '', c = cols[cols.length - 1];
    if (c && c.key === key) { c.x1 = x1; c.baja = Math.min(c.baja, baja); c.pa = lado < 0 ? Math.min(c.pa, d + r * v) : Math.max(c.pa, d + r * v); }
    else cols.push({ x0, x1, key, pa: d + r * v, baja });
  }
  for (let k = 0; k < cols.length; k++) {
    const c = cols[k], ex0 = k === 0 ? -1e5 : c.x0, ex1 = k === cols.length - 1 ? 1e5 : c.x1;
    // la tira va con la profundidad de su punto del anillo (la de adelante nunca más atrás que la mitad de adelante entera, la de atrás
    // nunca más adelante que la de atrás entera: contra el cuerpo del centro queda como estaba) y debajo de la pieza que la tapa
    const prof = !c.key ? it.prof : Math.min(c.baja, lado < 0 ? Math.min(it.prof, c.pa - 0.05) : Math.max(it.prof, c.pa + 0.05));
    const tira: ItemObj = { prof, draw: cols.length === 1 ? dib : () => { const t0 = k ? reloj() : 0; ctx.save(); ctx.beginPath(); ctx.rect(ex0, -1e5, ex1 - ex0, 2e5); ctx.clip(); dib(); ctx.restore(); costo(t0, 'tiras'); } };
    if (k === 0) { Object.assign(it, tira, { rodea: undefined, ax: undefined, ay: undefined }); } else items.push(tira);
  }
}

/** Las piezas altas de este cuadro que tienen delante el punto del mundo (wx, wy) y pisan la caja de pantalla [x0, y0, x1, y1]. */
export function tapasDe(wx: number, wy: number, caja: [number, number, number, number]): Tapa[] {
  if (poderesEncima()) return [];
  // (lo que pide algo fuera de lo que ya se miró: se vuelven a armar con eso adentro)
  if (pendiente && (!cubre || caja[0] < cubre[0] || caja[1] < cubre[1] || caja[2] > cubre[2] || caja[3] > cubre[3])) {
    // (con lo que ya se miró y un buen margen alrededor de lo que se pide: las luces de un poder caen todas cerca)
    const t0 = reloj(), u: [number, number, number, number] = cubre ? [Math.min(cubre[0], caja[0] - 200), Math.min(cubre[1], caja[1] - 200), Math.max(cubre[2], caja[2] + 200), Math.max(cubre[3], caja[3] + 200)] : [caja[0] - 200, caja[1] - 200, caja[2] + 200, caja[3] + 200];
    armarTapas(pendiente.items, pendiente.aP, pendiente.W, pendiente.H, u); costo(t0, 'armar'); }
  if (!tapas.length) return [];
  const out: Tapa[] = [], d = wx + wy;
  for (const T of tapas) {
    if (T.prof < d - 9 || !detras(T, wx, wy)) continue;
    if (T.r < caja[0] || T.l > caja[2] || T.b < caja[1] || T.t > caja[3]) continue;
    out.push(T);
  }
  return out;
}
/** Pinta en `c` las siluetas de esas piezas (corridas por `ox`, `oy`): con 'destination-out' borran lo que tapan. Las tiras de una misma
 * pieza van juntas en un solo dibujo (lo que abarcan entre todas): una casa partida en sesenta tiras es un drawImage, no sesenta. */
export function siluetasEn(c: CanvasRenderingContext2D, ts: Tapa[], ox: number, oy: number): void {
  for (const T of porPieza(ts).values()) silueta(c, T, ox, oy);
}
function porPieza(ts: Tapa[]): Map<object, Tapa> {
  const por = new Map<object, Tapa>();
  for (const T of ts) { const u = por.get(T.o);
    if (!u) por.set(T.o, { ...T });
    else { const y1 = Math.max(u.fy0 + u.fy, T.fy0 + T.fy); u.fa = Math.min(u.fa, T.fa); u.fb = Math.max(u.fb, T.fb); u.fy0 = Math.min(u.fy0, T.fy0); u.fy = y1 - u.fy0; } }
  return por;
}
function silueta(c: CanvasRenderingContext2D, T: Tapa, ox: number, oy: number): void {
  const q = T.fa === 0 && T.fb === T.q.w && !T.fy0 && T.fy === T.q.h ? T.q : ({ ...T.q, x: T.q.x + T.fa, w: T.fb - T.fa, ax: T.q.ax - T.fa, y: T.q.y + T.fy0, ay: T.q.ay - T.fy0, h: T.fy } as Cuadro);
  dibujar(c, q, T.px - ox, T.py - oy);
}
/**
 * Como `siluetasEn`, para algo que va de A a B en el mundo (el rayo entre dos cuerpos: `pa` y `pb` son sus puntas en la pantalla). Si
 * una punta está detrás de la pieza y la otra no, la silueta borra solo del lado de la de atrás, desde donde la línea cruza a la huella
 * (el tramo de delante del muro se ve aunque caiga sobre su cara).
 */
export function siluetasTramo(c: CanvasRenderingContext2D, ts: Tapa[], ox: number, oy: number, A: [number, number], B: [number, number], pa: [number, number], pb: [number, number]): void {
  const por = porPieza(ts);
  for (const T of por.values()) {
    const ia = detras(T, A[0], A[1]), ib = detras(T, B[0], B[1]);
    if (ia === ib) { if (ia) silueta(c, T, ox, oy); continue; }
    // de la punta de atrás hacia la de adelante: dónde deja de estar detrás
    let u = 1; for (let k = 1; k <= 24; k++) { const f = k / 24, x = ia ? A[0] + (B[0] - A[0]) * f : B[0] + (A[0] - B[0]) * f, y = ia ? A[1] + (B[1] - A[1]) * f : B[1] + (A[1] - B[1]) * f; if (!detras(T, x, y)) { u = f; break; } }
    const P0 = ia ? pa : pb, P1 = ia ? pb : pa, mx = P0[0] + (P1[0] - P0[0]) * u - ox, my = P0[1] + (P1[1] - P0[1]) * u - oy;
    let dx = P1[0] - P0[0], dy = P1[1] - P0[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    // el semiplano del lado de la punta de atrás (lo que queda antes del cruce, mirando de atrás hacia adelante)
    const F = 1e4, nx = -dy, ny = dx;
    c.save(); c.beginPath(); c.moveTo(mx + nx * F, my + ny * F); c.lineTo(mx - nx * F, my - ny * F); c.lineTo(mx - nx * F - dx * F, my - ny * F - dy * F); c.lineTo(mx + nx * F - dx * F, my + ny * F - dy * F); c.closePath(); c.clip();
    silueta(c, T, ox, oy); c.restore();
  }
}
/** El punto del piso del mundo que cae en (sx, sy) de la pantalla del mundo. */
export function pisoDe(sx: number, sy: number): [number, number] {
  const s = (sx - origen[0]) / 16, d = (sy - origen[1]) / 8; return [(d + s) / 2, (d - s) / 2];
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
