// El puente entre las tomas 3D (escenas3d) y el director de las películas: cada una entra en lugar de la que había y, si la tarjeta no puede o no llegó a bajar, sale la de antes.
// Qué tomas van en 3D se decide una sola vez, cuando la película arranca (`fijarTomas3`): así nunca falta ninguna de las dos ni salen las dos.
import { E } from '../../nucleo/lienzo';
import type { DatosHeroe } from '../../juego/heroe';
import type { EstadoToma, Guion, Toma } from '../director';
import { TALLER, pintarToma3, type Toma3 } from './taller';
const G = globalThis as any;
/** Cuánto espera la película a que bajen (ms): lo demás del cierre del acto ya está bajando a la vez. */
const PACIENCIA = 16000;
const fijas = new Map<string, boolean>(); let decidido = false, t0 = 0;
const puede = () => !G.__tomas3dViejas && !TALLER.mal && (G.__tomas3dSiempre || G.__gpu?.ok !== false || E.tactil), apagada = (q: Toma3) => !puede() || G.__toma3dVieja === q.id;
export const va = (q: Toma3) => fijas.get(q.id) ?? (!apagada(q) && TALLER.lista(q));
/** Las 3D de una película (se piden al prepararla). */
export const tomas3De = (L: Toma[]): Toma3[] => [...new Set(L.flatMap((t) => ((t as any).forja ? [(t as any).forja as Toma3] : [])))];
export function pedirTomas3(L: Toma[]) { fijas.clear(); decidido = false; t0 = performance.now(); const q = tomas3De(L).filter((x) => !apagada(x)); if (q.length) void TALLER.pedir(q); }
/** ¿Se puede arrancar? (todas listas, o ya se esperó bastante) */
export function fijarTomas3(L: Toma[]): boolean {
  if (decidido) return true; const T = tomas3De(L), ok = T.every((q) => apagada(q) || TALLER.lista(q)); if (!ok && !TALLER.mal && performance.now() - t0 < PACIENCIA) return false;
  for (const q of T) fijas.set(q.id, !apagada(q) && TALLER.lista(q)); decidido = true; return true;
}
export function soltarTomas3() { fijas.clear(); decidido = false; TALLER.cerrar(); }
/** Una toma 3D y, si se da, la que sale cuando no se puede. `datos`: lo que la escena necesita del héroe. */
export function tomaForja(q: Toma3, o: Partial<Toma> & { encima?: (e: EstadoToma, tl: number) => void; datos?: (d: DatosHeroe) => any } = {}, vieja?: Toma | Toma[]): Toma[] {
  const { encima, datos, omitir, ...r } = o, V = vieja ? (Array.isArray(vieja) ? vieja : [vieja]) : []; let ult = '';
  const nueva = { id: q.id, dur: q.dur, entra: 0.5, sale: 0.5, ...r, forja: q, omitir: (e: EstadoToma) => (V.length > 0 && !va(q)) || !!omitir?.(e), pantalla: (e: EstadoToma, tl: number) => { if (!pintarToma3(q, tl, datos?.(e.heroe)) && ult !== q.id) { ult = q.id; console.warn('la toma 3D', q.id, 'no pintó:', TALLER.mal || G.__forjaMal || '¿apagada?'); } encima?.(e, tl); } } as Toma;
  return [nueva, ...V.map((v) => ({ ...v, omitir: (e: EstadoToma) => va(q) || !!(omitir ?? v.omitir)?.(e) }))];
}
/** Para `peli()`: lo que se suma al preparar, al esperar y al terminar. */
export const con3D = (g: Guion): Guion => { const { prepara, espera, alTerminar } = g; if (!tomas3De(g.tomas).length) return g; return { ...g, prepara: (d) => { prepara?.(d); pedirTomas3(g.tomas); }, espera: () => { const a = espera?.() ?? true; return fijarTomas3(g.tomas) && a; }, alTerminar: () => { alTerminar?.(); soltarTomas3(); } }; };
