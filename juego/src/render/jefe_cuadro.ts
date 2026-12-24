// El jefe que faltaba uno o dos cuadros (tanda 4 de la revisión de Fable, 19 dic 2026). Las fotos de la tanda 1 mostraron a Hjaldur y a
// Ozmaren sin dibujar un cuadro o dos. La causa: cada acción de un cuerpo vive en su atlas (el ataque, el especial, la muerte), y cuando el
// cuerpo pasa a una acción cuyo atlas no está en memoria (la primera vez, o en el teléfono después de que el cuidado de la memoria lo
// soltó por no usarse en 4 s) `dibujar` lo pide y devuelve false: mientras baja y se decodifica (uno a tres cuadros) el cuerpo no se
// pintaba. Ahora, si el cuadro que toca no tiene su imagen todavía, se pinta el último cuadro que se vio de ese cuerpo (como mucho 4 s, y si nunca se vio, su reposo) y
// se pide el atlas: el cuerpo nunca desaparece. Vale para todo monstruo e invocado, no solo los jefes. `__jefeSinCuadroViejo` (o
// `__movil4Viejo`) lo de antes. `__contarJefe = { cuadros: 0, sin: 0, motivos: {} }` cuenta, cuadro a cuadro del mundo, si el jefe vivo
// y en pantalla se pintó (t3840).
import type { Juego } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { imagenViva, cargarAtlas, cuadrosMonstruo, tenerAMano } from '../motor/assets';
import { viejo4 } from '../ui/movil4';

let cuadroN = 0;
/** cuánto se sostiene el último cuadro visto mientras baja el atlas (s): un atlas grande del B tarda más de 1 s en la nube */
const HOLD = 4;
/** Al empezar el pase de los cuerpos de un cuadro del mundo. */
export function nuevoCuadroCuerpos() { cuadroN++; }
const vivo = (q: Cuadro | undefined | null): boolean => !!q && (!q.atlas ? !!q.img : !!imagenViva(q));

/**
 * El cuadro que se pinta del cuerpo `e`: `q` si su imagen está, si no el último que se vio de ese cuerpo (hasta 4 s; si no, el reposo de ese rumbo) mientras baja el atlas.
 * `fs` vacío (sin cuadros) también cae al último que se vio.
 */
export function cuadroSeguro(e: any, q: Cuadro | undefined, t: number): Cuadro | undefined {
  if (viejo4('__jefeSinCuadroViejo') || (e.tipo !== 'monstruo' && e.tipo !== 'invocado')) return q;
  if (q && vivo(q)) return q;
  if (q && q.atlas) void cargarAtlas(q.atlas);
  const u = e.__qVisto as { q: Cuadro; t: number } | undefined;
  if (u && t - u.t < HOLD && vivo(u.q)) { e.__motivoFalta = q ? 'atlas' : 'sinCuadros'; return u.q; }
  // (si nunca se vio, o pasó mucho: el reposo de ese rumbo si está en memoria)
  const sp = e.def?.sprite as string | undefined, r = sp && !e.muerto ? cuadrosMonstruo(sp, 'quieto', e.dir)[0] : undefined;
  if (r && vivo(r)) { e.__motivoFalta = 'reposo'; return r; }
  e.__dbgCS = [q ? q.atlas : '-', u ? +(t - u.t).toFixed(2) : -1, u ? vivo(u.q) : null, r ? r.atlas : '-']; // (t3840: por qué faltó)
  return q;
}
/** Anota que el cuerpo se pintó (o no) en este cuadro. */
export function anotarPintado(e: any, q: Cuadro | undefined, ok: boolean, t: number) {
  if (ok && q) { if (!e.__motivoFalta) e.__qVisto = { q, t }; e.__motivoFalta = undefined; e.__pintadoN = cuadroN; }
}
/** Por qué no se pintó un cuerpo que se iba a pintar (lo anota escena.ts en los `return` de antes del cuerpo). */
export function faltaPor(e: any, motivo: string) { e.__motivoNo = motivo; }
/** (t3840) Después de pintar los cuerpos: ¿el jefe vivo y en pantalla se pintó en este cuadro? */
export function contarJefe(j: Juego, aPant: (x: number, y: number) => [number, number], W: number, H: number) {
  const c = (globalThis as any).__contarJefe; if (!c) return;
  const jf = j.jefe as any; if (!jf || jf.muerto || !j.monstruos.includes(jf)) return;
  const [x, y] = aPant(jf.x, jf.y); if (x < 0 || x > W || y < 0 || y > H + 40) return;
  c.cuadros++;
  if (jf.__pintadoN !== cuadroN) { c.sin++; const m = jf.__motivoNo ?? 'atlas'; c.motivos[m] = (c.motivos[m] ?? 0) + 1; (c.lista ??= []).push([+(performance.now() / 1000).toFixed(2), m, jf.acc, jf.__dbgCS]); }
  else if (jf.__motivoFalta) { c.sostenidos = (c.sostenidos ?? 0) + 1; }
  jf.__motivoNo = undefined;
}

/**
 * (tanda 4) La primera vez que un jefe entra en la pantalla del teléfono su atlas no estaba (en el táctil la zona no baja los monstruos de
 * entrada y el cuidado de la memoria suelta lo que no se dibuja): no había último cuadro ni reposo que mostrar y faltaba medio segundo. Cada
 * 2 s, los jefes y únicos vivos a menos de 30 casillas piden su reposo, andar, carrera y ataque de los 8 rumbos (y los finos), y
 * los que ya están cuentan como usados (el cuidado de la memoria no los suelta mientras el jefe esté cerca).
 */
let tPre = -9;
export function precargarJefes(j: Juego) {
  if (viejo4('__jefeSinCuadroViejo') || j.t - tPre < 2) return; tPre = j.t;
  const h = j.heroe;
  for (const m of j.monstruos as any[]) {
    if (m.muerto || m.dueno || m.cine /* (en las películas lo pide el director) */ || !(m.def?.jefe || m.calidad >= 3 || m.jefeZona) || Math.hypot(m.x - h.x, m.y - h.y) > 30) continue;
    const ns = new Set<string>();
    for (const acc of ['quieto', 'caminar', 'correr', 'atacar']) for (const d of ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se', ...[1, 3, 5, 7, 9, 11, 13, 15].map((k) => 'r' + k * 22.5)]) for (const q of cuadrosMonstruo(m.def.sprite, acc, d)) if (q.atlas) ns.add(q.atlas);
    tenerAMano(ns);
  }
}
