// El puente entre las tomas 3D (escenas3d) y el director de las películas: cada una entra en lugar de la que había y, si la tarjeta no puede o no llegó a bajar, sale la de antes.
// Qué tomas van en 3D se decide una sola vez, cuando la película llega a cada una (`alLlegar`): así nunca falta ninguna de las dos ni salen las dos, y la última de la cola tiene toda la película para terminar de
// bajar (antes se decidía por todas al arrancar, y con una sola a medio compilar se quedaban todas afuera). `__tomas3dDecideAntes` vuelve a decidirlas todas al arrancar.
import { E } from '../../nucleo/lienzo';
import type { DatosHeroe } from '../../juego/heroe';
import type { EstadoToma, Guion, Toma } from '../director';
import { TALLER, pintarToma3, type Toma3 } from './taller';
const G = globalThis as any;
/** Cuánto espera la película a que bajen (ms): lo demás del cierre del acto ya está bajando a la vez. */
const PACIENCIA = 16000;
const fijas = new Map<string, boolean>(); let decidido = false, t0 = 0, llega = false;
const puede = () => !G.__tomas3dViejas && !TALLER.mal && (G.__tomas3dSiempre || G.__gpu?.ok !== false || E.tactil), apagada = (q: Toma3) => !puede() || G.__toma3dVieja === q.id;
/** ¿Sale la de 3D? Mientras la película no llega, según lo que hay en este momento. Al llegar la respuesta queda: la nueva, la que reemplaza y las de al lado que cambian con ella tienen que oír lo mismo. */
export const va = (q: Toma3): boolean => { const f = fijas.get(q.id); if (f !== undefined) return f; const r = !apagada(q) && TALLER.lista(q); if (llega) fijas.set(q.id, r); return r; };
/** La película llegó a esta toma: lo que se pregunte ahora es la respuesta de verdad (y si trae una 3D adentro, como la mano del acto 5, también se decide). */
export function alLlegar(tm: Toma, pregunta: () => boolean): boolean { const antes = llega; llega = true; try { const r = pregunta(), q = (tm as any).forja as Toma3 | undefined; if (!r && q) va(q); return r; } finally { llega = antes; } }
/** Las 3D de una película (se piden al prepararla). */
export const tomas3De = (L: Toma[]): Toma3[] => [...new Set(L.flatMap((t) => ((t as any).forja ? [(t as any).forja as Toma3] : [])))];
export function pedirTomas3(L: Toma[]) { fijas.clear(); decidido = false; anticipo = false; t0 = performance.now(); const q = tomas3De(L).filter((x) => !apagada(x)); TALLER.otraVez(q); if (q.length) void TALLER.pedir(q); }
/**
 * (27 dic 2026) Mientras se pelea con el jefe se trae la película de su acto: los cuerpos y los escenarios bajan y los pinceles compilan en paralelo, sin dibujar ni subir nada a la tarjeta. Los pinceles son lo que más
 * tarda, y pidiéndolos recién cuando el jefe caía la película arrancaba con un negro largo. En el teléfono, por la memoria, solo la primera toma. Si el aparato no compila en paralelo no se hace: frenaría la pelea.
 * Si el héroe se va sin matarlo, `soltarAnticipo` lo cierra. `__sinAnticipo3` lo de antes, `__anticipo3` lo prende en las pruebas.
 */
let anticipo = false;
export function anticipar3(L: Toma[]) { if (G.__sinAnticipo3 || !(G.__anticipo3 || G.__gpu?.paralelo)) return; const q = tomas3De(L).filter((x) => !apagada(x)); if (!q.length) return; anticipo = true; void TALLER.pedir(E.tactil ? q.slice(0, 1) : q); }
export function soltarAnticipo() { if (anticipo) { anticipo = false; soltarTomas3(); } }
/** ¿Se puede arrancar? (todas listas o sabiendo que no van a salir, o ya se esperó bastante: las que falten tienen hasta que les toque) */
export function fijarTomas3(L: Toma[]): boolean {
  if (decidido) return true; const T = tomas3De(L), ok = T.every((q) => apagada(q) || TALLER.lista(q) || TALLER.malas.has(q.id)); if (!ok && !TALLER.mal && performance.now() - t0 < PACIENCIA) return false;
  if (G.__tomas3dDecideAntes || !TALLER.deAPoco) { for (const q of T) fijas.set(q.id, !apagada(q) && TALLER.lista(q)); if (!ok) TALLER.basta(); } decidido = true; return true;
}
export function soltarTomas3() { fijas.clear(); decidido = false; TALLER.cerrar(); }
/** Una toma 3D y, si se da, la que sale cuando no se puede. `datos`: lo que la escena necesita del héroe. */
export function tomaForja(q: Toma3, o: Partial<Toma> & { encima?: (e: EstadoToma, tl: number) => void; datos?: (d: DatosHeroe) => any } = {}, vieja?: Toma | Toma[]): Toma[] {
  const { encima, datos, omitir, ...r } = o, V = vieja ? (Array.isArray(vieja) ? vieja : [vieja]) : []; let ult = '';
  const nueva = { id: q.id, dur: q.dur, entra: 0.5, sale: 0.5, ...r, forja: q, entera3: true, datos3: datos, omitir: (e: EstadoToma) => (V.length > 0 && !va(q)) || !!omitir?.(e), pantalla: (e: EstadoToma, tl: number) => { if (!pintarToma3(q, tl, datos?.(e.heroe)) && ult !== q.id) { ult = q.id; console.warn('la toma 3D', q.id, 'no pintó:', TALLER.mal || G.__forjaMal || '¿apagada?'); } encima?.(e, tl); } } as Toma;
  return [nueva, ...V.map((v) => ({ ...v, omitir: (e: EstadoToma) => va(q) || !!(omitir ?? v.omitir)?.(e) }))];
}
/** Cuánto se trabaja por cuadro para la que viene (ms): con la película a la vista, y en el negro del arranque. */
const POCO = 7, NEGRO = 40;
/** Arma de a poco la próxima 3D mientras se ve una pintura (con otra 3D en pantalla no: comparten piezas). La mano del acto 5 va adentro de una pintura: se arma en la toma de antes y, si no alcanzó, en su primer segundo. */
export function adelantar3(tm: Toma, sigue: Toma[], d: DatosHeroe) { if ((tm as any).entera3 || G.__sinAdelanto3) return; for (const t of [tm, ...sigue]) { const q = (t as any).forja as Toma3 | undefined; if (q && va(q) && !TALLER.adelanta(q, (t as any).datos3?.(d), POCO)) return; } }
/** Para `peli()`: lo que se suma al preparar, al esperar, a cada cuadro y al terminar. */
export const con3D = (g: Guion): Guion => { const { prepara, espera, alTerminar } = g; if (!tomas3De(g.tomas).length) return g; let de: DatosHeroe | null = null, tA = 0;
  // (en el negro, antes de que corra: la que abre la película se arma entera y las demás que ya bajaron suben sus piezas y sus cuerpos a la tarjeta. 4 s como mucho. En el teléfono las demás suben recién cuando les
  //  va a tocar: en el acto 4 son 35 MB, justo cuando todavía está en memoria la zona del jefe)
  const armada = () => { if (G.__sinAdelanto3) return true; tA ||= performance.now(); if (performance.now() - tA > 4000) return true; const t = g.tomas[0] as any, q0 = t?.entera3 ? (t.forja as Toma3) : null; if (q0 && va(q0) && !TALLER.adelanta(q0, de ? t.datos3?.(de) : undefined, NEGRO)) return false; return E.tactil || tomas3De(g.tomas).every((q) => q === q0 || !va(q) || TALLER.adelanta(q, undefined, NEGRO, true)); };
  return { ...g, prepara: (d) => { prepara?.(d); de = d; tA = 0; pedirTomas3(g.tomas); }, espera: () => { const a = espera?.() ?? true; return fijarTomas3(g.tomas) && a && armada(); }, adelanta: adelantar3, alTerminar: () => { alTerminar?.(); soltarTomas3(); }, alLlegar }; };
