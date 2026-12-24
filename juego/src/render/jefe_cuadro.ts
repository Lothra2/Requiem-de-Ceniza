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
import { imagenViva, cargarAtlas, cuadrosMonstruo, tenerAMano, manifiesto } from '../motor/assets';
import { esGrande, atlasGrande } from '../motor/cuerpos_grandes';
import { E } from '../nucleo/lienzo';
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
  // (los cuerpos por rumbos: mientras se arma el rumbo nuevo, el mismo momento del paso visto desde el rumbo de al lado, así nunca se congela)
  const v = q ? delLado(e, q) : undefined; if (v) { e.__motivoFalta = 'vecino'; return v; }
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
// ------------------------------------------------------------------ los cuerpos grandes, por rumbos (24 dic 2026, motor/cuerpos_grandes.ts)
const D8 = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
/** El rumbo k de 16 (de 22,5 grados, 0 = se) como lo nombra el manifiesto: 'se', 'r22.5', 's'... */
const RUMBO16 = Array.from({ length: 16 }, (_, k) => (k % 2 ? 'r' + k * 22.5 : D8[k / 2]!));
/** El cuadro `q` de un cuerpo grande visto desde el rumbo armado más cercano (el mismo cuadro del paso o del golpe). */
function delLado(e: any, q: Cuadro): Cuadro | undefined {
  const sp = e.def?.sprite as string | undefined; if (!esGrande(sp)) return undefined; const m = (manifiesto() as any).m, a = /~(\w+)~([\w.]+)$/.exec(q.atlas); if (!a) return undefined;
  const dir = a[2]!, k0 = RUMBO16.indexOf(dir); if (k0 < 0) return undefined;
  for (const acc of a[1] === 'base' ? [e.accVis ?? e.acc, e.acc, 'quieto', 'atacar', 'lanzar', 'especial', 'herido'] : [a[1]!]) { const fs = cuadrosMonstruo(sp!, acc, dir), i = fs.indexOf(q); if (i < 0) continue; for (const dk of [1, -1, 2, -2, 3, -3, 4, -4]) { const d = RUMBO16[(k0 + dk + 16) % 16]!; if (!m[`${sp}/${acc}/${d}`]) continue; const v = cuadrosMonstruo(sp!, acc, d)[i]; if (v && vivo(v)) return v; } }
  return undefined;
}
/** Los atlas por rumbo que conviene tener de este cuerpo: lo de pelear hacia donde mira y hacia el héroe (y los de al lado), el andar y la carrera de los rumbos por donde puede venir, y la caída cuando le queda poca vida. */
export function aManoGrande(m: any, h: { x: number; y: number }, cuanto: number): string[] {
  const sp = m.def.sprite as string, M = (manifiesto() as any).atlas, s = new Set<string>(), mete = (acc: string, k: number) => { const n = atlasGrande(sp, acc, RUMBO16[(k + 32) % 16]!); if (M[n]) s.add(n); };
  const g = ((Math.atan2(h.y - m.y, h.x - m.x) / (Math.PI * 2)) * 16 + 16) % 16, kh = Math.round(g) % 16, kb = (Math.round(g / 2) % 8) * 2, km = Math.max(0, D8.indexOf(m.dir)) * 2, ru = m.rumbo as number | undefined, kr = ru === undefined ? km : Math.round(((ru / (Math.PI * 2)) * 16 + 32) % 16) % 16;
  mete('quieto', km); mete('caminar', kr); mete('correr', kr); mete('quieto', kb); mete('caminar', kh); mete('correr', kh); if (m.vida < m.vidaMax * 0.4 || m.muerto) mete('morir', km);
  // (en el teléfono, `cuanto` 0,5: solo el vecino del lado hacia donde se está yendo el héroe)
  const l = g > kh ? 1 : -1, lb = g > kb ? 2 : -2; for (let i = 1; i <= Math.ceil(cuanto); i++) { for (const q of cuanto < 1 ? [l * i] : [l * i, -l * i]) { mete('caminar', kh + q); mete('correr', kh + q); } mete('quieto', kb + lb * i); if (cuanto > 1) mete('quieto', kb - lb * i); }
  return [...s];
}
let tGra = -9;
function precargarGrandes(j: Juego) {
  if (j.t - tGra < 0.4 && j.t >= tGra) return; tGra = j.t; const h = j.heroe;
  for (const m of j.monstruos as any[]) {
    if (m.dueno || m.cine || !esGrande(m.def?.sprite) || (m.muerto && m.t > 3)) continue; const jefe = m.def.jefe || m.calidad >= 3 || m.jefeZona, d = Math.hypot(m.x - h.x, m.y - h.y); if (d > (jefe ? 30 : m.estado === 'dormido' ? 13 : 18)) continue;
    tenerAMano(aManoGrande(m, h, E.tactil ? 0.5 : jefe ? 2 : 1));
  }
}
export function precargarJefes(j: Juego) {
  if (!viejo4('__jefeSinCuadroViejo')) precargarGrandes(j);
  if (viejo4('__jefeSinCuadroViejo') || j.t - tPre < 2) return; tPre = j.t;
  const h = j.heroe;
  for (const m of j.monstruos as any[]) {
    if (m.muerto || m.dueno || m.cine /* (en las películas lo pide el director) */ || esGrande(m.def?.sprite) || !(m.def?.jefe || m.calidad >= 3 || m.jefeZona) || Math.hypot(m.x - h.x, m.y - h.y) > 30) continue;
    const ns = new Set<string>();
    for (const acc of ['quieto', 'caminar', 'correr', 'atacar']) for (const d of ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se', ...[1, 3, 5, 7, 9, 11, 13, 15].map((k) => 'r' + k * 22.5)]) for (const q of cuadrosMonstruo(m.def.sprite, acc, d)) if (q.atlas) ns.add(q.atlas);
    tenerAMano(ns);
  }
}
