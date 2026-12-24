// El peso de los poderes (4 dic 2026, Rick en el modo B: "los poderes dejan mucho que desear", "smooth movements").
// Solo de lo que se ve (y un respiro de cámara al soltar): no cambia daño, alcance ni el momento del golpe.
// - La mano de verdad: el punto del cuadro que se ve más adelantado hacia donde se lanza, a la altura del pecho y los brazos
//   (sirve igual para el sprite de siempre y para el del 3D, que tiene otras proporciones). Lo lanzado nace ahí y en unos 0,16 s
//   se funde con su vuelo de siempre (antes nacía a media casilla, a 34 puntos del piso: en el B a la altura de la cadera).
// - La carga: mientras el cuerpo se recoge, motas del color del poder acuden a la mano y se aprieta un núcleo que crece.
// - El golpe al soltar: fogonazo de pixel en la mano, un aro que se rompe y chispas en cono hacia el blanco, del tamaño del
//   poder (las definitivas el doble). En los golpes de poder cuerpo a cuerpo la hoja se carga del color del poder.
// - El arma que luce: la estela y el impacto del arma crecen y toman el color de su rareza y su nivel (`lujoArma`).
// `__poderesPlanos` vuelve a todo lo de antes.
import type { Juego, Ent } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { mascaraDe } from './electro';
import { HABILIDADES } from '../datos/clases';
import { acc as accesible } from '../nucleo/accesible';
import { inclinar } from './dinamica';
import { cargaMano, cargaViva, destelloMano, sueltaMano, type ElCarga } from './carga';

export const pesoPlano = () => !!(globalThis as any).__poderesPlanos;

// ---------------------------------------------------------------- la mano
const manos = new WeakMap<object, Map<number, [number, number] | null>>();
/** La mano del cuadro hacia (sx, sy) de pantalla, relativa al ancla y sin escala. null si el cuadro todavía no se pudo leer. */
export function manoDe(q: Cuadro, sx: number, sy: number): [number, number] | null {
  let m = manos.get(q); if (!m) { m = new Map(); manos.set(q, m); }
  const k = Math.round(Math.atan2(sy, sx) / (Math.PI / 8)) & 15;
  if (m.has(k)) return m.get(k)!;
  // (el héroe al vuelo: las manos salen de los huesos; la que más se adelanta hacia el blanco)
  { const mv = (q as any).manos as { r: number[]; l: number[] } | undefined; if (mv) { const an = k * (Math.PI / 8), ux = Math.cos(an), uy = Math.sin(an), v = (p: number[]) => p[0] * ux + (p[1] + q.ay * 0.55) * uy * 0.55, x = v(mv.r) >= v(mv.l) ? mv.r : mv.l, r: [number, number] = [x[0], x[1]]; m.set(k, r); return r; } }
  const mk = mascaraDe(q); if (!mk) return null;
  const alto = Math.max(8, mk.abajo - mk.arriba), y0 = mk.arriba + Math.round(alto * 0.1), y1 = mk.arriba + Math.round(alto * 0.62);
  const an = k * (Math.PI / 8), ux = Math.cos(an), uy = Math.sin(an);
  let mejor = -1e9, bx = 0, by = 0;
  // el pecho: lo que sale de ahí hacia el blanco (con poco peso en lo vertical: la mano alzada no es la que lanza)
  const cx = q.ax, cy = mk.arriba + alto * 0.32;
  for (let y = y0; y <= y1; y++) for (let x = 0; x < mk.w; x++) {
    if (!mk.a[y * mk.w + x]) continue;
    const v = (x - cx) * ux + (y - cy) * uy * 0.55;
    if (v > mejor) { mejor = v; bx = x; by = y; }
  }
  const r: [number, number] = [bx - q.ax, by - q.ay];
  m.set(k, r); return r;
}

interface Mano { x: number; y: number; t: number; lanza: number; acc: string }
let manoVista: Mano | null = null;
let puntaVista: { x: number; y: number; t: number; esc: number } | null = null;
/** La mano que conjura en el último cuadro (pantalla) y la punta del arma (render/arcanista.ts). */
export const manoAhora = () => manoVista;
export const puntaAhora = () => puntaVista;
/** Rumbo de pantalla del lanzamiento: hacia el blanco que se pidió (o hacia donde mira). */
function rumboPant(j: Juego, e: Ent): [number, number] {
  const h = j.heroe as any; let dx = (h.tx ?? e.x + 1) - e.x, dy = (h.ty ?? e.y) - e.y;
  if (Math.hypot(dx, dy) < 0.05) { dx = 1; dy = 0; }
  const sx = (dx - dy) * 16, sy = (dx + dy) * 8, l = Math.hypot(sx, sy) || 1; return [sx / l, sy / l];
}

// ---------------------------------------------------------------- el poder que se lanza
interface Golpe { x: number; y: number; t: number; col: [number, number, number]; peso: number; ux: number; uy: number; chispas: number[][]; aro: boolean }
const golpes: Golpe[] = [];
let soltada = -1;
const hex = (c: string): [number, number, number] => { const s = (c || '#ffd080').replace('#', ''); const n = parseInt(s.length === 3 ? s.split('').map((x) => x + x).join('') : s.slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const habDe = (id: string | undefined) => (id ? HABILIDADES.find((x) => x.id === id) : undefined);
/** Lo que pesa un poder: 1 el común, hasta 2,2 las definitivas y los caros. */
export function pesoHab(id: string | undefined): number {
  const hb = habDe(id); if (!hb) return 0.7;
  let k = 1 + Math.min(0.5, (hb.mana?.[0] ?? 0) / 40) + (hb.recarga ? Math.min(0.4, hb.recarga / 40) : 0);
  if (hb.definitiva) k += 0.6;
  if (hb.tipo === 'buff' || hb.tipo === 'aura' || hb.tipo === 'maldicion') k *= 0.75;
  return Math.min(2.2, k);
}
(globalThis as any).__pesoDeVuelo = (j: Juego) => { const h = j.heroe as any; return !h.habActual || h.habActual === 'ataque' ? 0.7 : Math.min(1.7, pesoHab(h.habActual)); };
const azar = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Por cada cuadro del héroe (dibujarEnt0, después del cuerpo): anota la mano y dibuja la carga y el golpe al soltar.
 * px, py: el punto del piso en pantalla; esc: la escala del cuerpo.
 */
export function pesoHeroe(ctx: CanvasRenderingContext2D, j: Juego, e: Ent, q: Cuadro, px: number, py: number, esc: number) {
  if (pesoPlano() || e.muerto) { manoVista = null; puntaVista = null; return; }
  // (la punta del arma, la gema del báculo de la arcanista: render/arcanista.ts la enciende del elemento que conjura)
  puntaVista = q.hoja ? { x: px + q.hoja[2] * esc, y: py + q.hoja[3] * esc, t: j.t, esc } : null;
  if (j.heroe.d.clase === 'cazadora') (globalThis as any).__arcoVisto = q.hoja ? { x: px + q.hoja[0] * esc, y: py + q.hoja[1] * esc, x2: px + q.hoja[2] * esc, y2: py + q.hoja[3] * esc, t: j.t, f: (() => { const [sx, sy] = rumboPant(j, e), mn = manoDe(q, sx, sy); return mn ? [px + mn[0] * esc, py + mn[1] * esc] : null; })() } : null; // (el arco de la cazadora: la flecha nace en el puño del arco, render/cazadora.ts)
  const h = j.heroe as any, accion = e.acc as string;
  const lanza = accion === 'lanzar' || (accion === 'atacar' && (j.heroe.c.distancia || (h.habActual && h.habActual !== 'ataque' && habDe(h.habActual)?.anim === 'lanzar')));
  // (el golpe con el arma de rareza o nivel alto también se carga y suelta su chispa: el arma que luce)
  const lujo = accion === 'atacar' && !lanza && (!h.habActual || h.habActual === 'ataque') ? lujoArma(j) : null;
  const poderMelee = accion === 'atacar' && !lanza && ((h.habActual && h.habActual !== 'ataque') || (lujo && lujo.k >= 0.2));
  if (!lanza && !poderMelee) { manoVista = null; return; }
  const [sx, sy] = rumboPant(j, e), id = Math.round((j.t - e.t) * 1000);
  let mx: number, my: number;
  // (el templario conjura con la espada en alto: lo suyo nace en la punta de la hoja; los demás, en la mano que se adelanta)
  const hjL = q.hoja, porHoja = lanza && accion === 'lanzar' && j.heroe.d.clase === 'templario' && hjL && Math.hypot(hjL[2] - hjL[0], hjL[3] - hjL[1]) > 12;
  // (lo que nace en el cuerpo, gritos, novas, auras, mejoras e invocaciones: en el pecho, no en la mano ni en el hacha)
  const hbO = habDe(h.habActual), enCuerpo = lanza && !!hbO && (hbO.enHeroe || (cargaViva() ? /^(nova|buff|aura|invocar|grito)$/ : /^(nova|buff|aura|maldicion|invocar|grito)$/).test(hbO.tipo)); // (la maldición se señala con la mano)
  if (enCuerpo) { mx = px; my = py - ((q as any).manos ? 46 : q.ay * 0.58) * esc; } // (al vuelo el cuadro llega hasta la punta del arma alzada: la fracción del alto caía en la cara)
  else if (porHoja) { mx = px + hjL![2] * esc; my = py + hjL![3] * esc; }
  else if (lanza) { const mn = manoDe(q, sx, sy); if (!mn) return; mx = px + mn[0] * esc; my = py + mn[1] * esc; }
  else { const hj = q.hoja; if (!hj) return; mx = px + hj[2] * esc; my = py + hj[3] * esc; }
  manoVista = { x: mx, y: my, t: j.t, lanza: id, acc: accion };
  (globalThis as any).__manoVista = [Math.round(mx - px), Math.round(my - py)];
  // (la arcanista: el color de su elemento, no el del poder: la Edad del hielo, la Tempestad y la Furia traían casi blanco)
  const hb = habDe(h.habActual), arcaC = j.heroe.d.clase === 'arcanista' && !(globalThis as any).__arcanistaVieja && hb ? ({ fuego: '#ff7418', frio: '#78c4f4', rayo: '#6c8cff' } as Record<string, string>)[hb.elem] : undefined;
  const col: [number, number, number] = lujo ? (lujo.rgb.split(',').map(Number) as [number, number, number]) : hex(arcaC ?? hb?.color ?? '#ffd890');
  (globalThis as any).__tinteBerserker?.(j, h.habActual, col); // (el berserker: sus gritos traían el color del poder casi blanco y lavaban el pecho, render/berserker.ts)
  (globalThis as any).__tinteCazadora?.(j, h.habActual, col); // (la cazadora: el color de sus poderes más hondo, render/cazadora.ts)
  (globalThis as any).__tinteMonje?.(j, h.habActual, col); // (el monje: el color de sus poderes más hondo, render/monje.ts)
  (globalThis as any).__tinteDruida?.(j, h.habActual, col); // (el druida: el color de sus poderes más hondo, render/druida.ts)
  (globalThis as any).__tinteAlquimista?.(j, h.habActual, col); // (el alquimista: el color de sus poderes más hondo, render/alquimista.ts)
  const t7 = (globalThis as any).__tinte7?.(h.habActual) as [number, number, number] | undefined; if (t7) { col[0] = t7[0]; col[1] = t7[1]; col[2] = t7[2]; } // (18 dic: los siete de render/poderes7.ts, su color hondo; la vértebra y la coraza traían casi blanco)
  // (lo que pesa: el del poder, más lo que luce el arma; el golpe común solo con lo del arma)
  const la = lujoArma(j)?.k ?? 0, w = lujo ? 0.35 + 0.6 * lujo.k : pesoHab(h.habActual) + (lanza ? 0 : 0.5 * la);
  const u = e.dur > 0 ? Math.min(1, e.t / e.dur) : 1, g = e.dur > 0 ? Math.max(0.05, Math.min(0.95, e.golpeEn / e.dur)) : 0.5;
  // (23 dic 2026: cada elemento se junta como es, render/carga.ts; `__cargaVieja` el disco de antes)
  if (cargaViva()) {
    const el = (lujo ? (vivoDe(j) ?? 'fisico') : hb?.elem ?? 'fisico') as ElCarga, tira = hb?.tipo === 'bomba', grita = enCuerpo && (el === 'fisico' || j.heroe.d.clase === 'alquimista'), melee = !lanza || tira; // (el frasco ya va pintado en la izquierda: nada de llamas en la mano; y lo que se bebe, tampoco)
    if (tira) { const ml = (q as any).manos?.l; if (ml) { mx = px + ml[0] * esc; my = py + ml[1] * esc; } }
    if (!h.golpeo && u < g) { const x = u / g; if (!grita) { ctx.save(); cargaMano(ctx, el, mx, my, x, w, j.t, esc, id % 9973, melee); ctx.restore(); } if (poderMelee) cargarHoja(ctx, q, px, py, esc, col, x); }
    if (h.golpeo && soltada !== id) { soltada = id; if (!grita) { golpes.push({ x: mx - px, y: my - py, t: 0, col, peso: w, ux: sx, uy: sy, chispas: [], aro: false, el, melee, sem: id % 9973, ent: e } as any); if (golpes.length > 6) golpes.shift(); if (!enCuerpo) sueltaMano(el, e.x, e.y, mx - px, my - py, w, melee); } }
    return;
  }
  // la carga: hasta el golpe
  if (!h.golpeo && u < g) {
    const x = u / g, n = Math.round((4 + 6 * w) * (0.3 + 0.7 * x)), P = Math.max(1, Math.round(esc));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const s = id * 0.013 + i * 7.31, a = azar(s) * Math.PI * 2, f = (x * (1.4 + azar(s + 1)) + azar(s + 2)) % 1, r = (1 - f) * (14 + 10 * w) * esc;
      const ax = Math.round(mx + Math.cos(a) * r), ay = Math.round(my + Math.sin(a) * r * 0.75), al = 0.35 + 0.6 * f;
      ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${al})`; ctx.fillRect(ax, ay, P, P);
      if (f > 0.6 && !t7 && !(arcaC && !(globalThis as any).__arcanistaVieja2)) { ctx.fillStyle = `rgba(255,250,235,${al * 0.7})`; ctx.fillRect(ax, ay, 1, 1); }
    }
    // el núcleo que se aprieta en la mano
    const rr = Math.round((1.5 + 3 * w * x ** 1.5) * esc);
    // un halo de pixel alrededor (rombo de cuatro escalones), que late
    if (lanza) { const H = rr * 2 + Math.round(2 * esc), al = (0.12 + 0.18 * x) * (0.8 + 0.2 * Math.sin(j.t * 40));
      for (let k = -H; k <= H; k++) { const ww = H - Math.abs(k); ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${al})`; ctx.fillRect(Math.round(mx) - ww, Math.round(my) + Math.round(k * 0.8), ww * 2 + 1, 1); } }
    // (la arcanista: el centro del color de su elemento aclarado, no blanco: sus cargas de rayo y escarcha dejaban la mano en blanco)
    const cb = t7 ? `${(col[0] + 150) >> 1},${(col[1] + 150) >> 1},${(col[2] + 150) >> 1}` : j.heroe.d.clase === 'arcanista' && !(globalThis as any).__arcanistaVieja ? `${(col[0] + 200) >> 1},${(col[1] + 200) >> 1},${(col[2] + 200) >> 1}` : '255,248,230';
    // (segunda pasada de la arcanista: el núcleo tapa en vez de sumarse; sumado sobre el halo y la luz quedaba blanco en la mano)
    const tapaA = !!t7 || (j.heroe.d.clase === 'arcanista' && !(globalThis as any).__arcanistaVieja && !(globalThis as any).__arcanistaVieja2); if (tapaA) ctx.globalCompositeOperation = 'source-over';
    if ((globalThis as any).__tinteBerserker?.(j, h.habActual, null)) ctx.globalCompositeOperation = 'source-over'; // (render/berserker.ts: el núcleo tapa)
    if ((globalThis as any).__tinteCazadora?.(j, h.habActual, null)) ctx.globalCompositeOperation = 'source-over'; // (render/cazadora.ts: el núcleo tapa)
    if ((globalThis as any).__tinteMonje?.(j, h.habActual, null)) ctx.globalCompositeOperation = 'source-over'; // (render/monje.ts: el núcleo tapa)
    if ((globalThis as any).__tinteDruida?.(j, h.habActual, null)) ctx.globalCompositeOperation = 'source-over'; // (render/druida.ts: el núcleo tapa)
    if ((globalThis as any).__tinteAlquimista?.(j, h.habActual, null)) ctx.globalCompositeOperation = 'source-over'; // (render/alquimista.ts: el núcleo tapa)
    if (rr >= 1) { disco(ctx, Math.round(mx), Math.round(my), rr, `rgba(${col[0]},${col[1]},${col[2]},${0.35 + 0.4 * x})`);
      disco(ctx, Math.round(mx), Math.round(my), Math.max(1, rr >> 1), `rgba(${cb},${0.5 + 0.4 * x})`); }
    if (rr >= 1 && (globalThis as any).__tinteCazadora?.(j, h.habActual, null)) disco(ctx, Math.round(mx), Math.round(my), Math.max(1, rr >> 1), `rgba(${Math.min(255, col[0] + 30)},${Math.min(255, col[1] + 30)},${Math.min(255, col[2] + 20)},${0.6 + 0.3 * x})`); // (la cazadora: el centro del color de su poder, no blanco, render/cazadora.ts)
    if (rr >= 1 && (globalThis as any).__tinteBerserker?.(j, h.habActual, null)) disco(ctx, Math.round(mx), Math.round(my), Math.max(1, rr >> 1), `rgba(${Math.min(255, col[0] + 30)},${Math.min(255, col[1] + 30)},${Math.min(255, col[2] + 20)},${0.6 + 0.3 * x})`); // (el berserker: el centro de su color, no blanco, render/berserker.ts)
    if (rr >= 1 && (globalThis as any).__tinteMonje?.(j, h.habActual, null)) disco(ctx, Math.round(mx), Math.round(my), Math.max(1, rr >> 1), `rgba(${Math.min(255, col[0] + 30)},${Math.min(255, col[1] + 30)},${Math.min(255, col[2] + 20)},${0.6 + 0.3 * x})`); // (el monje: el centro del color de su poder, no blanco, render/monje.ts)
    if (rr >= 1 && (globalThis as any).__tinteDruida?.(j, h.habActual, null)) disco(ctx, Math.round(mx), Math.round(my), Math.max(1, rr >> 1), `rgba(${Math.min(255, col[0] + 30)},${Math.min(255, col[1] + 30)},${Math.min(255, col[2] + 20)},${0.6 + 0.3 * x})`); // (el druida: el centro del color de su poder, no blanco, render/druida.ts)
    if (rr >= 1 && (globalThis as any).__tinteAlquimista?.(j, h.habActual, null)) disco(ctx, Math.round(mx), Math.round(my), Math.max(1, rr >> 1), `rgba(${Math.min(255, col[0] + 30)},${Math.min(255, col[1] + 30)},${Math.min(255, col[2] + 20)},${0.6 + 0.3 * x})`); // (el alquimista: el centro de su color, no blanco, render/alquimista.ts)
    ctx.restore();
    if (poderMelee) cargarHoja(ctx, q, px, py, esc, col, x);
  }
  // el golpe al soltar: una vez por lanzamiento
  if (h.golpeo && soltada !== id) {
    soltada = id;
    const n = Math.round(8 + 8 * w), ch: number[][] = [];
    const an0 = Math.atan2(sy, sx);
    for (let i = 0; i < n; i++) { const s = id + i * 3.7, a = an0 + (azar(s) - 0.5) * (lanza ? 1.5 : 2.6), v = (60 + 120 * azar(s + 1)) * (0.8 + 0.3 * w); ch.push([Math.cos(a) * v, Math.sin(a) * v * 0.7, 0.12 + 0.18 * azar(s + 2)]); }
    golpes.push({ x: mx - px, y: my - py, t: 0, col, peso: w, ux: sx, uy: sy, chispas: ch, aro: true, ...(j.heroe.d.clase === 'arcanista' && !(globalThis as any).__arcanistaVieja ? { arca: true } : {}) } as Golpe);
    if ((globalThis as any).__tinteBerserker?.(j, h.habActual, null)) (golpes[golpes.length - 1] as any).arca = true; // (el berserker: el fogonazo del pecho a 0,6 y el centro tapa, como el de la arcanista; sumado le lavaba la túnica clara, render/berserker.ts)
    if ((globalThis as any).__tinteBerserker?.(j, h.habActual, null)) (golpes[golpes.length - 1] as any).chispas = []; // (el berserker: sin el cono de chispas de punta blanca; sus gritos y golpes traen lo suyo, render/berserker.ts)
    (golpes[golpes.length - 1] as any).ent = e; if (golpes.length > 6) golpes.shift();
    if ((globalThis as any).__tinteCazadora?.(j, h.habActual, null)) (golpes[golpes.length - 1] as any).arca = true; // (la cazadora: el fogonazo de la mano tapa a 0,6, como el de la arcanista; sumado le lavaba el pecho, render/cazadora.ts)
    if ((globalThis as any).__tinteMonje?.(j, h.habActual, null)) (golpes[golpes.length - 1] as any).arca = true; // (el monje: el fogonazo tapa a 0,6, render/monje.ts)
    if ((globalThis as any).__tinteDruida?.(j, h.habActual, null)) (golpes[golpes.length - 1] as any).arca = true; // (el druida: el fogonazo tapa a 0,6, render/druida.ts)
    if ((globalThis as any).__tinteAlquimista?.(j, h.habActual, null)) (golpes[golpes.length - 1] as any).arca = true; // (el alquimista: el fogonazo tapa a 0,6, render/alquimista.ts)
  }

}

/** El elemento del arma viva que se lleva (para la chispa del golpe común). */
function vivoDe(j: Juego): string | null { const v = (j.heroe as any).c?.vivo ?? (j.heroe as any).vivo ?? null; const e = typeof v === 'string' ? v : v?.elem ?? v?.el ?? null; return e && /^(fuego|frio|rayo|veneno|sombra|luz|sangre)$/.test(e) ? e : null; }
/** Un disco de pixel (filas enteras). */
function disco(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) {
  ctx.fillStyle = c; for (let k = -r; k <= r; k++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - k * k))); ctx.fillRect(x - w, y + k, w * 2 + 1, 1); }
}
/** La hoja del golpe de poder se carga del color del poder mientras se alza. */
function cargarHoja(ctx: CanvasRenderingContext2D, q: Cuadro, px: number, py: number, esc: number, col: [number, number, number], x: number) {
  const hj = q.hoja; if (!hj) return;
  const n = 12; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i <= n; i++) { const u = i / n, ax = Math.round(px + (hj[0] + (hj[2] - hj[0]) * u) * esc), ay = Math.round(py + (hj[1] + (hj[3] - hj[1]) * u) * esc);
    ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(0.25 + 0.55 * u) * x})`; ctx.fillRect(ax - 1, ay - 1, 3, 3); }
  ctx.restore();
}

/** Los golpes al soltar, encima del cuerpo (siguen al héroe: van relativos a su punto del piso). */
export function dibujarGolpesPoder(ctx: CanvasRenderingContext2D, px: number, py: number, dt: number, esc: number) {
  if (pesoPlano() || !golpes.length) return;
  const P = Math.max(1, Math.round(esc)), dest = accesible.destellos ?? 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = golpes.length - 1; i >= 0; i--) {
    const g = golpes[i]; g.t += dt; const T = 0.16 + 0.1 * g.peso; if (g.t > T + 0.2) { golpes.splice(i, 1); continue; }
    const x0 = Math.round(px + g.x), y0 = Math.round(py + g.y), u = Math.min(1, g.t / T), [r, gg, b] = g.col;
    if ((g as any).el) { if (u < 1) { ctx.globalCompositeOperation = 'source-over'; destelloMano(ctx, (g as any).el, x0, y0, u, g.peso, g.ux, g.uy, (g as any).sem, (g as any).melee, dest); ctx.globalCompositeOperation = 'lighter'; } continue; }
    // fogonazo: un disco de pixel que nace grande y se encoge (dos tonos: el color y el centro blanco)
    if (u < 1) { const R = Math.round((3 + 4.5 * g.peso) * (1 - u * 0.7) * P), al = (1 - u) * (0.55 + 0.25 * dest) * ((g as any).arca && !(globalThis as any).__arcanistaVieja2 ? 0.6 : 1); // (la arcanista: el fogonazo de la mano a 0,6, sumado sobre la carga quedaba blanco)
      for (let yy = -R; yy <= R; yy += P) { const ww = Math.round(Math.sqrt(Math.max(0, R * R - yy * yy)) / P) * P; ctx.fillStyle = `rgba(${r},${gg},${b},${al})`; ctx.fillRect(x0 - ww, y0 + yy, ww * 2 + P, P); }
      const R2 = Math.max(P, Math.round(R * 0.45)); ctx.fillStyle = (g as any).arca ? `rgba(${(r + 200) >> 1},${(gg + 200) >> 1},${(b + 200) >> 1},${al})` : `rgba(255,252,240,${al})`;
      // (la arcanista: el centro tapa, no se suma al disco)
      if ((g as any).arca && !(globalThis as any).__arcanistaVieja2) { ctx.globalCompositeOperation = 'source-over'; ctx.fillRect(x0 - R2, y0 - R2, R2 * 2, R2 * 2); ctx.globalCompositeOperation = 'lighter'; } else ctx.fillRect(x0 - R2, y0 - R2, R2 * 2, R2 * 2);
      // el aro que se abre y se rompe en trazos
      const A = Math.round((4 + (10 + 10 * g.peso) * u) * P), seg = 14;
      for (let k = 0; k < seg; k++) { if ((k + Math.floor(u * 5)) % 3 === 0) continue; const a = (k / seg) * Math.PI * 2; ctx.fillStyle = `rgba(${r},${gg},${b},${(1 - u) * 0.8})`; ctx.fillRect(Math.round(x0 + Math.cos(a) * A), Math.round(y0 + Math.sin(a) * A * 0.6), P, P); }
    }
    // chispas en cono hacia el blanco, con su raya
    for (const c of g.chispas) { if (g.t > c[2]) continue; const f = g.t / c[2], sx = x0 + c[0] * g.t, sy = y0 + c[1] * g.t + 90 * g.t * g.t;
      ctx.fillStyle = `rgba(${r},${gg},${b},${0.9 * (1 - f)})`; ctx.fillRect(Math.round(sx - c[0] * 0.02), Math.round(sy - c[1] * 0.02), P, P);
      ctx.fillStyle = `rgba(255,250,230,${1 - f})`; ctx.fillRect(Math.round(sx), Math.round(sy), P, P); }
  }
  ctx.restore();
}

/** Lo lanzado nace en la mano: cuánto correr el dibujo del proyectil (en pantalla) mientras se funde con su vuelo. */
const desvios = new WeakMap<object, [number, number]>();
export function desdeMano(j: Juego, p: any, px: number, py: number): [number, number] {
  if (pesoPlano() || !p.deHeroe || p.t > 0.2 || p.arco) return [px, py];
  let d = desvios.get(p);
  if (!d) {
    if (!manoVista || j.t - manoVista.t > 0.15 || p.t > 0.06) { desvios.set(p, [0, 0]); return [px, py]; }
    // el dibujo del proyectil va a 34 puntos del piso (cometa) y a media casilla: lo que falta hasta la mano
    d = [manoVista.x - px, manoVista.y - (py - 34)];
    // (lo que nace lejos del héroe, la lluvia de flechas o los que caen del cielo, no)
    if (Math.hypot(d[0], d[1]) > 110) d = [0, 0];
    desvios.set(p, d);
  }
  const k = 1 - Math.min(1, p.t / 0.16), s = k * k * (3 - 2 * k);
  return [px + d[0] * s, py + d[1] * s];
}

/** El respiro al soltar un poder (lo llama mundo.ts al resolver): empujón de cámara hacia el blanco y, si pesa, un congelado corto. */
export function soltarPoder(j: Juego) {
  if (pesoPlano()) return;
  const h = j.heroe as any, w = pesoHab(h.habActual); if (h.habActual === 'ataque' || !h.habActual) return;
  let dx = (h.tx ?? h.x + 1) - h.x, dy = (h.ty ?? h.y) - h.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  (j as any).patada = { dx: (dx - dy) * 0.71, dy: (dx + dy) * 0.35, k: 1.2 + 1.6 * w, t: performance.now() };
  if (w >= 1.45) j.congela = Math.max(j.congela ?? 0, Math.min(0.08, 0.02 + 0.03 * (w - 1.2)));
}

// ---------------------------------------------------------------- el arma que luce
/** Cuánto luce el arma que se lleva: k de 0 (común de nivel bajo) a 1 (legendaria de nivel alto) y el color de su rareza. */
export function lujoArma(j: Juego): { k: number; rgb: string } | null {
  if (pesoPlano()) return null;
  const a = (j.heroe.d.equipo as any).arma as { rareza?: string; nivel?: number } | undefined; if (!a) return null;
  const R: Record<string, [number, string]> = { normal: [0, '235,240,255'], gris: [0, '210,210,210'], magico: [0.25, '150,180,255'], raro: [0.45, '255,236,120'], conjunto: [0.65, '120,255,120'], unico: [0.8, '235,190,100'], legendario: [1, '255,140,50'] };
  const [kr, rgb] = R[a.rareza ?? 'normal'] ?? R.normal;
  const kn = Math.min(1, Math.max(0, ((a.nivel ?? 1) - 1) / 70));
  return { k: Math.min(1, kr * 0.75 + kn * 0.35), rgb };
}

/** Lanzando: lo de arriba del cuerpo se echa atrás en la carga y sale hacia el blanco al soltar (franjas enteras, los pies quietos). */
export function posturaPoder(j: Juego, e: Ent, q: Cuadro): Cuadro {
  if (pesoPlano() || e.muerto || !(e.dur > 0) || (q as any).vuelo) return q; // (al vuelo el cuerpo se echa de verdad, render/heroe_vuelo.ts)
  const h = j.heroe as any, accion = e.acc as string;
  if (!(accion === 'lanzar' || (accion === 'atacar' && j.heroe.c.distancia))) return q;
  const [sx] = rumboPant(j, e); if (Math.abs(sx) < 0.3) return q;
  const w = pesoHab(h.habActual), g = e.golpeEn;
  let c = 0;
  if (!h.golpeo && e.t < g) { const x = e.t / Math.max(0.01, g); c = x < 0.45 ? 0 : -(((x - 0.45) / 0.55) ** 2); }
  else { const ed = e.t - g; c = ed < 0.06 ? 1 : Math.max(0, 1 - (ed - 0.06) / 0.18); }
  // (a lo sumo 2 puntos: cada inclinación es un lienzo que se arma una vez por cuadro, y con más variantes el primer paso costaba)
  const n = Math.round(c * Math.min(2, 0.8 + 1.1 * w) * Math.sign(sx));
  if (!n) return q;
  return inclinar(q, n, 0) ?? q;
}

/** Lo que nace en anillo alrededor del héroe (las espadas votivas, las saetas en círculo) entra de a poco: juntos, sus halos tapaban de
 *  blanco al héroe justo en el cuadro del golpe. 1 para todo lo demás. */
export function alfaNacer(p: any): number {
  if (pesoPlano() || !p.deHeroe || !p.hab?.circulo || p.t > 0.3) return 1;
  return 0.25 + 0.75 * Math.min(1, p.t / 0.3);
}
