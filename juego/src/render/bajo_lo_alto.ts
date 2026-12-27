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
import { porProf } from './ordenar';
import { dibujar, type Cuadro } from '../motor/assets';
import CAJAS from './cajas_poder.json';

/** Una pieza de poder (o lo que sea del orden) que sabe dónde nace. */
export interface ConAncla { prof: number; ax?: number; ay?: number }
/** Una pieza alta del cuadro: su huella, su profundidad, su caja en pantalla y con qué pintar su silueta. */
export interface Tapa { x0: number; y0: number; x1: number; y1: number; prof: number; l: number; t: number; r: number; b: number; xy: number; q: Cuadro; px: number; py: number; fa: number; fb: number; fy: number; fy0: number; bl: boolean; i: number; o: object; /** su lugar en el orden (para bajarla) */ it?: { prof: number }; /** (de un cuadro) la marca de `bajarLoAlto` y su número nuevo */ mn?: number; nv?: number }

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
/** Lo más lejos a los lados que se mira una pieza para lo que trae su propia caja (lo que cae en diagonal). */
const ANCHO = 190;

/** Pone el ancla a una pieza del orden (y la devuelve). */
export function anclar<T extends { prof: number }>(it: T, x: number, y: number): T { (it as any).ax = x; (it as any).ay = y; return it; }

type ItemObj = { /** medio ancho del dibujo en puntos, si se sabe */ mx?: number; /** lo que ocupa el dibujo alrededor de donde nace, si pasa de `CAJA0` (izquierda, arriba, derecha, abajo) */ caja?: Caja; prof: number; draw: () => void; t?: string; o?: any; q?: Cuadro; px?: number; py?: number; fa?: number; fb?: number; fy?: number; fy0?: number; ax?: number; ay?: number; banda?: boolean; rodea?: { r: number; lado: number }; /** (pruebas) qué es y de qué módulo, para `__mideCajas` */ que?: string; mo?: string };

/** Las piezas altas del último cuadro (las arma bajoLoAlto; las usan el rayo y la luz, que se pintan después). */
let tapas: Tapa[] = [];
let origen: [number, number] = [0, 0];

/** ¿El punto del mundo (bx, by) está del todo detrás de la huella de la pieza? (no en una esquina de lado) */
const detras = (T: Tapa, bx: number, by: number): boolean => (bx < T.x0 || by < T.y0 || T.bl) && !(bx >= T.x1 || by >= T.y1);
/** ¿Y del todo delante (pasada su cara de adelante, sin quedar detrás por el otro lado)? */
const delante = (T: Tapa, bx: number, by: number): boolean => (bx >= T.x1 || by >= T.y1) && !(bx < T.x0 || by < T.y0);

/** Lo que ocupa el dibujo de un poder alrededor de donde nace (izquierda, arriba, derecha, abajo, en puntos de la pantalla del mundo). Lo que cae del cielo o se levanta más trae la suya (`caja` en
 * su pieza del orden): se midió poder por poder con t5430. Con una caja corta, la pieza alta de al lado se parte solo cerca del piso y el resto le corta el dibujo en rectángulos (los meteoros
 * junto al gigante del Glaciar, 25 dic 2026). `__cajaCorta` lo de antes. */
export type Caja = readonly [number, number, number, number];
export const CAJA0: Caja = [-64, -210, 64, 24];
/** Lo que vuela (con su estela). */
export const CAJA_TIRO: Caja = [-112, -230, 112, 64];
/** Las cajas medidas de los dibujos de cada módulo que pasan de `CAJA0` (cajas_poder.json, lo escribe `ESCRIBE=1 t5430_cajas_poder.cjs`). */
export const cajasDe = (modulo: string): Record<string, Caja | undefined> => (CAJAS as unknown as Record<string, Record<string, Caja>>)[modulo] ?? {};
/** La de algo redondo de radio `R` a `z` de alto. */
export const cajaR = (R: number, z = 0): Caja => [-R - 6, -z - R - 6, R + 6, Math.max(14, R * 0.8 - z)];
const cajaCorta: Caja = [-40, -92, 40, 14];
const cajaDe = (it: ItemObj): Caja => { if ((window as any).__cajaCorta) return cajaCorta; if (it.caja) return it.caja; const m = it.mx ?? 0; return m > 64 ? [-m, -200, m, 24] : CAJA0; };

/** Dónde nacieron los poderes del último cuadro (uno por casilla: x, y y lo que ocupan sus dibujos juntos). */
const nacen = new Map<number, [number, number, number, number, number, number]>();
/** Suma a las cajas de los cuerpos (escena.ts: lo que tiene una cerca se parte en tiras) las de los poderes del cuadro anterior. */
export function cajasPoder(out: number[], aP: (x: number, y: number) => [number, number], W: number, H: number): void {
  if ((window as any).__poderesEnteros) return;
  for (const [x, y, l, t, r, b] of nacen.values()) { const [sx, sy] = aP(x, y); if (sx + r < -40 || sx + l > W + 40 || sy + b < -20 || sy + t > H + 20) continue; out.push(sx + l, sy + t, sx + r, sy + b); }
}

/**
 * Baja las piezas con ancla que se pintarían encima de una pieza alta que tienen delante. `aP` pasa del mundo a la pantalla,
 * `W` y `H` son la pantalla del mundo (lo de fuera no cuenta).
 */
export function bajoLoAlto(items: ItemObj[], aP: (x: number, y: number) => [number, number], W: number, H: number, ctx: CanvasRenderingContext2D, cuerpos: number[] = []): void {
  losCuerpos = cuerpos; nacen.clear();
  // (`__bajoLoAltoN = 0` cuenta las piezas que se pintaban encima de lo alto, también con `__poderesEncima`, sin bajarlas: pruebas)
  const w = window as any, cuenta = typeof w.__bajoLoAltoN === 'number', solo = poderesEncima();
  nFicha = 0; tapas = []; pendiente = null; cubre = null; origen = aP(0, 0); gastado.luz = 0; gastado.arco = 0;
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
const fichas: Tapa[] = []; let nFicha = 0, vuelta = 1; const nuevos: Tapa[] = [];
function armarTapas(items: ItemObj[], aP: (x: number, y: number) => [number, number], W: number, H: number, bb: [number, number, number, number] | null): Tapa[] {
  pendiente = bb ? { items, aP, W, H } : null; cubre = bb; tapas = []; const o0 = origen;
  const L = bb ? bb[0] : -60, T0 = bb ? bb[1] : -260, R = bb ? bb[2] : W + 60, B = bb ? bb[3] : H + 40;
  for (const it of items) {
    const o = it.o, q = it.q; if (!o || !q || it.t !== 'objetos' || it.prof < -1e5 || q.ay < 30) continue;
    let px = it.px, py = it.py; if (px === undefined || py === undefined) [px, py] = aP(o.cx + 0.5, o.cy + 0.5);
    const x0p = px - q.ax, fa = it.fa ?? 0, fb = it.fb ?? q.w, l = x0p + fa, r = x0p + fb, fy0 = it.fy0 ?? 0, fy = it.fy ?? q.h - fy0, t = py - q.ay + fy0, b = t + fy;
    if (r < -60 || l > W + 60 || b < -40 || t > H + 260 || r < L || l > R || b < T0 || t > B) continue;
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    // (27 dic: las mismas fichas de un cuadro al otro; eran unas 400 nuevas por cuadro)
    let T = fichas[nFicha]; if (!T) T = fichas[nFicha] = {} as Tapa; nFicha++; T.x0 = x0; T.y0 = y0; T.x1 = x0 + o.hw; T.y1 = y0 + o.hh; T.prof = it.prof; T.l = l; T.t = t; T.r = r; T.b = b; T.xy = ((l + r) / 2 - o0[0]) / 16; T.q = q; T.px = px; T.py = py; T.fa = fa; T.fb = fb; T.fy = fy; T.fy0 = fy0; T.bl = !!o.bloquea; T.i = idTapa++; T.o = o; T.it = it; T.mn = 0; tapas.push(T);
  }
  porProf(tapas);
  return tapas;
}
function bajar(items: ItemObj[], aP: (x: number, y: number) => [number, number], W: number, H: number, w: any, cuenta: boolean, solo: boolean, ctx: CanvasRenderingContext2D): void {
  // (dónde caen en pantalla las piezas con ancla: las piezas altas se miran solo por ahí, con lo que llega a los lados y para arriba)
  let bl = 1e9, bt = 1e9, br = -1e9, bb = -1e9; const anc: ItemObj[] = [];
  for (const it of items) if (it.ax !== undefined && it.ay !== undefined && it.prof > -1e5 && it.t !== 'objetos') { anc.push(it); const [ex, ey] = aP(it.ax, it.ay); const e = it.rodea ? it.rodea.r * 23 + 40 : 0; bl = Math.min(bl, ex - e); br = Math.max(br, ex + e); bt = Math.min(bt, ey); bb = Math.max(bb, ey); }
  if (bl > br) { if (!solo) pendiente = { items, aP, W, H }; return; }
  for (const it of anc) { if (it.banda) continue; const k = Math.round(it.ax!) * 4096 + Math.round(it.ay!), n = nacen.get(k), c = cajaDe(it);
    if (n) { if (c[0] < n[2]) n[2] = c[0]; if (c[1] < n[3]) n[3] = c[1]; if (c[2] > n[4]) n[4] = c[2]; if (c[3] > n[5]) n[5] = c[3]; } else if (nacen.size < 40 || it.caja) nacen.set(k, [it.ax!, it.ay!, c[0], c[1], c[2], c[3]]); }
  // (con margen para las luces y el rayo de esos mismos poderes, que se piden después: así se arman una vez por cuadro)
  const taps = armarTapas(items, aP, W, H, [bl - MARGEN - 300, bt - 300, br + MARGEN + 300, bb + 400]);
  if (!taps.length) return;
  let ul = 1e9, ut = 1e9, ur = -1e9, ub = -1e9; for (const T of taps) { ul = Math.min(ul, T.l); ut = Math.min(ut, T.t); ur = Math.max(ur, T.r); ub = Math.max(ub, T.b); }
  // lo que rodea un punto: en tiras si alguna pieza alta lo pisa (si no, como estaba: una sola pieza)
  // (las piezas altas por columnas de pantalla de 128 puntos, con lo que llega a los lados: cada poder mira solo las de su columna)
  const COL = 128, cols = new Map<number, Tapa[]>(), porColumnas = () => { cols.clear(); for (const T of taps) for (let c = Math.floor((T.l - ANCHO) / COL), c1 = Math.floor((T.r + ANCHO) / COL); c <= c1; c++) { let l = cols.get(c); if (!l) cols.set(c, l = []); l.push(T); } };
  porColumnas(); if (!solo && !w.__poderesEnteros && !w.__cajaCorta && !w.__altoNoBaja && bajarLoAlto(items, anc, cols, COL, aP)) { porProf(taps); porColumnas(); }
  if (!solo) for (const it of anc) if (it.rodea) partirRodea(it, items, taps, aP, ctx);
  const dbg = (window as any).__bajoLoAltoDbg as unknown[] | undefined, subidos: Subido[] = [], de0 = new Map<ItemObj, number>(); let kk = -1;
  for (const it of anc) { kk++;
    if (it.ax === undefined || it.ay === undefined || (it.rodea && !solo)) continue;
    const ax = it.ax, ay = it.ay; let p = it.prof, [ex, ey] = aP(ax, ay);
    // (lejos en pantalla de toda pieza alta: nada que mirar; las franjas del piso son filas enteras)
    if (!it.banda && (ex < ul - ANCHO || ex > ur + ANCHO || ey < ut || ey + cajaDe(it)[1] > ub + 6)) continue;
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
    if (p > it.prof && !solo) { const [sx, sy] = ex === ex ? [ex, ey] : aP(ax, ay); subidos.push({ p: it.prof, q: p, k: kk, x: sx, y: sy, mx: Math.max(12, it.mx ?? 24) }); de0.set(it, it.prof); }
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
  if (subidos.length) arrastrar(anc, subidos, de0, cols, COL, aP);
}

/** Lo que se subió encima de una pieza: su número de antes, el de ahora, su lugar en el orden y dónde cae en pantalla. */
interface Subido { p: number; q: number; k: number; x: number; y: number; mx: number }
/** (25 dic) Lo que sube arrastra a lo que tenía delante: la nube de la bomba subía encima de la estatua y le pasaba por encima a sus propias llamas, que se quedaban con su número.
 * Cada pieza de poder que iba después de una subida, y la pisa en pantalla, sube con ella y en el mismo orden. `__subidaSola` lo de antes. */
function arrastrar(anc: ItemObj[], subidos: Subido[], de0: Map<ItemObj, number>, cols: Map<number, Tapa[]>, COL: number, aP: (x: number, y: number) => [number, number]): void {
  if ((window as any).__subidaSola) return;
  for (let k = 0; k < anc.length; k++) { const it = anc[k]; if (it.banda || it.rodea || it.ax === undefined || it.ay === undefined) continue; const p = de0.get(it) ?? it.prof, mx = Math.max(12, it.mx ?? 24); let q = it.prof, ex = NaN, ey = NaN;
    for (const s of subidos) { if (s.q <= q - 1e-6 || s.p > p || (s.p === p && s.k >= k)) continue; if (ex !== ex) [ex, ey] = aP(it.ax, it.ay); if (Math.abs(ex - s.x) > mx + s.mx || Math.abs(ey - s.y) > 120) continue; q = Math.max(q, s.q + 0.0004 + (p - s.p) * 1e-4 + (k - s.k) * 1e-7); }
    if (q <= it.prof) continue;
    // (lo mismo que `subir`: si en el medio hay algo que lo tapa o un cuerpo que va delante, se queda donde estaba)
    const ts = cols.get(Math.floor(ex / COL)); let no = false; if (ts) for (const T of ts) if (T.prof >= it.prof && T.prof < q && ex >= T.l - mx && ex <= T.r + mx && ey >= T.t && ey <= T.b + 6 && detras(T, it.ax, it.ay)) { no = true; break; }
    for (let i = 0; !no && i < losCuerpos.length; i += 2) if (losCuerpos[i] > it.prof && losCuerpos[i] <= q && Math.abs(losCuerpos[i + 1] - ex) < mx + 30) no = true;
    if (!no) it.prof = q;
  }
}

/** (25 dic 2026) Lo que nace delante de una pieza alta y pisa con su dibujo un tramo de ella que se iba a pintar después: ese TRAMO baja justo debajo del poder. Antes se subía el poder, y con
 * eso cambiaba de lugar entre su propio humo, sus llamas y los cuerpos: la roca del meteoro quedaba encima de su estela, y con un cuerpo de por medio no se podía subir y el tramo cortaba el
 * dibujo en un rectángulo. Lo que tiene un número mayor que algo parado delante de la pieza también está delante de ella (o al costado), así que pintarla antes no le hace mal a nadie; si hay un
 * cuerpo detrás de una pieza que no es cuadrada, ese tramo no se toca (queda `subir`). `__altoNoBaja` lo de antes. */
function bajarLoAlto(items: ItemObj[], anc: ItemObj[], cols: Map<number, Tapa[]>, COL: number, aP: (x: number, y: number) => [number, number]): boolean {
  let algo = false; nuevos.length = 0; vuelta++;
  for (const it of anc) { if (it.banda || it.rodea || it.prof < -1e5) continue; const ax = it.ax!, ay = it.ay!, [ex, ey] = aP(ax, ay), ts = cols.get(Math.floor(ex / COL)); if (!ts || ts[ts.length - 1].prof < it.prof) continue; const C = cajaDe(it), p = it.prof - 0.002;
    for (let i = ts.length - 1; i >= 0; i--) { const T = ts[i]; if (T.prof < it.prof) break; if (T.prof > it.prof + 14 || ex + C[2] < T.l || ex + C[0] > T.r || ey + C[3] < T.t || ey + C[1] > T.b || !delante(T, ax, ay)) continue; if (T.mn !== vuelta) { T.mn = vuelta; T.nv = p; nuevos.push(T); } else if (p < T.nv!) T.nv = p; } }
  for (const T of nuevos) { const n = T.nv!; if (!T.it) continue; let no = false;
    for (let i = 0; i < losCuerpos.length && !no; i += 2) { const s = losCuerpos[i], sx = losCuerpos[i + 1]; if (s <= n || s >= T.prof || sx < T.l - 20 || sx > T.r + 20) continue; const d = (sx - origen[0]) / 16; if (detras(T, (s + d) / 2, (s - d) / 2)) no = true; }
    // (otra pieza parada detrás de esta, del otro extremo de una casa larga: su número también puede ser mayor que el del poder)
    if (!no && T.x1 - T.x0 !== T.y1 - T.y0) for (const it of items) { const o = it.o, q = it.q; if (!o || !q || o === T.o || it.t !== 'objetos' || it.prof <= n || it.prof >= T.prof || !detras(T, o.cx + 0.5, o.cy + 0.5)) continue; const x = (it.px ?? aP(o.cx + 0.5, o.cy + 0.5)[0]) - q.ax; if (x + (it.fa ?? 0) < T.r && x + (it.fb ?? q.w) > T.l) { no = true; break; } }
    if (no) continue; T.prof = n; T.it.prof = n; algo = true; }
  return algo;
}
/** Lo que nace delante de una pieza que se iba a pintar después: justo encima de ella (de todos los tramos que su dibujo pisa, `cajaDe`). Si en el medio hay algo que lo tapa o un cuerpo que
 * va delante, sube solo hasta debajo de eso. Lo que se sube sobre un mismo tramo queda en el orden que traía. */
function subir(ts: Tapa[], desde: number, it: ItemObj, ax: number, ay: number, ex: number, ey: number): number {
  const p = it.prof, corta = (window as any).__cajaCorta, C = cajaDe(it), mx = Math.max(12, it.mx ?? 24), L = corta ? -mx : C[0], R = corta ? mx : C[2], alto = corta ? 40 : -C[1]; let i0 = desde; while (i0 > 0 && ts[i0 - 1].prof >= p) i0--; while (i0 < ts.length && ts[i0].prof < p) i0++;
  let tope = Infinity, q = p, alguna = false;
  for (let i = i0; i < ts.length && ts[i].prof < p + 14; i++) { const T = ts[i]; if (ex + R < T.l || ex + L > T.r || ey < T.t || ey > T.b + alto || !delante(T, ax, ay)) continue; alguna = true; break; }
  if (!alguna) return p;
  for (let i = i0; i < ts.length && ts[i].prof < p + 14; i++) { const T = ts[i]; if (ex >= T.l - mx && ex <= T.r + mx && ey >= T.t && ey <= T.b + 6 && detras(T, ax, ay)) { tope = T.prof; break; } }
  for (let i = 0; i < losCuerpos.length; i += 2) if (losCuerpos[i] > p && losCuerpos[i] < tope && Math.abs(losCuerpos[i + 1] - ex) < mx + 30) tope = losCuerpos[i];
  if (corta && tope < p + 14) { for (let i = i0; i < ts.length && ts[i].prof < p + 14; i++) { const T = ts[i]; if (!(ex + R < T.l || ex + L > T.r || ey < T.t || ey > T.b + alto || !delante(T, ax, ay)) && T.prof + 0.004 >= tope) return p; } }
  for (let i = i0; i < ts.length && ts[i].prof < p + 14; i++) { const T = ts[i]; if (ex + R < T.l || ex + L > T.r || ey < T.t || ey > T.b + alto || !delante(T, ax, ay)) continue; const n = T.prof + 0.004 + (corta ? 0 : (p - T.prof + 14) * 1e-4); if (n >= tope - 0.002) break; q = n; }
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

/** (pruebas) `__mideCajas = {}`: pinta el cuadro midiendo lo que ocupa de verdad cada pieza de poder alrededor de su ancla (izquierda, arriba, derecha, abajo, en puntos del mundo),
 * por `__mideQue` (el poder que se está tirando) y el texto de su dibujo. */
export function pintarMidiendo(ctx: CanvasRenderingContext2D, items: ItemObj[], aP: (x: number, y: number) => [number, number]): void {
  const w = window as any, M = w.__mideCajas as Record<string, number[]>, c = ctx as any, inv = ctx.getTransform().inverse(); let l = 0, t = 0, r = 0, b = 0;
  const pt = (x: number, y: number) => { const m = inv.multiply(ctx.getTransform()), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; if (X < l) l = X; if (X > r) r = X; if (Y < t) t = Y; if (Y > b) b = Y; };
  const caja = (x: number, y: number, an: number, al: number) => { pt(x, y); pt(x + an, y); pt(x, y + al); pt(x + an, y + al); };
  const N = ['drawImage', 'fillRect', 'moveTo', 'lineTo', 'arc', 'ellipse', 'quadraticCurveTo'], P = CanvasRenderingContext2D.prototype as any;
  const f: Record<string, (...a: any[]) => void> = { drawImage: (...a) => { if (a.length > 5) caja(a[5], a[6], a[7], a[8]); else caja(a[1], a[2], a[3] ?? a[0].width, a[4] ?? a[0].height); }, fillRect: (x, y, an, al) => caja(x, y, an, al), moveTo: pt, lineTo: pt, arc: (x, y, R) => caja(x - R, y - R, 2 * R, 2 * R), ellipse: (x, y, a, d) => caja(x - a, y - d, 2 * a, 2 * d), quadraticCurveTo: (_a, _b, x, y) => pt(x, y) };
  try { for (const it of items) { if (it.ax === undefined || it.ay === undefined || it.t === 'objetos' || it.prof < -1e5 || it.banda) { it.draw(); continue; }
    l = t = 1e9; r = b = -1e9; for (const n of N) c[n] = function (...a: any[]) { if (ctx.globalAlpha > 0.02) f[n](...a); return P[n].apply(ctx, a); };
    try { it.draw(); } finally { for (const n of N) delete c[n]; }
    if (l > r) continue; const [ex, ey] = aP(it.ax, it.ay), C = cajaDe(it), k = it.que ? (it.mo ?? '?') + '.' + it.que : (w.__mideQue ?? '') + '|' + String(it.draw).replace(/\s+/g, ' ').slice(0, 110), q = M[k] ??= [0, 0, 0, 0, 0, 0]; q[0] = Math.min(q[0], l - ex); q[1] = Math.min(q[1], t - ey); q[2] = Math.max(q[2], r - ex); q[3] = Math.max(q[3], b - ey); q[4]++;
    // (cuánto se sale de la caja que declara: lo que la prueba no perdona)
    q[5] = Math.max(q[5], C[0] - (l - ex), C[1] - (t - ey), r - ex - C[2], b - ey - C[3]); } }
  finally { for (const n of N) delete c[n]; }
}
