// Lo propio de la página del acto 1 en 3D mientras las demás tierras se levantan: qué tierras ya se pisan, el aviso de los caminos que todavía no, y dónde se empieza. Las misiones, la gente y el despertar junto al fuego son los del juego.
import { ACTO3D } from '../prueba';
import type { DatosHeroe } from '../juego/heroe';

/** Las tierras que ya se pueden pisar (las que están jugadas de punta a punta). `__todas3d` las abre todas. */
export const ABIERTAS = new Set(['a1_refugio', 'a1_paramo', 'a1_guarida1', 'a1_guarida', 'a1_pastor', 'a1_bosque', 'a1_mina1', 'a1_mina2', 'a1_cementerio', 'a1_cripta', 'a1_abadia1', 'a1_abadia2', 'a1_cata1', 'a1_pozo']); // (28 dic 2026: el acto 1 entero)
const abierta = (id: string) => ABIERTAS.has(id) || !!(globalThis as any).__todas3d;
/** ¿Ese camino lleva a una tierra que todavía no está en 3D? */
export const caminoCerrado = (_de: string, a: string) => ACTO3D && !abierta(a);
export const AVISO: [string, string] = ['Ese camino todavía se está levantando. Pronto.', 'That road is still being raised. Soon.'];
/** Lo mismo, según a dónde iba: al entregar la última misión del acto, Odrán manda a Sahrim y esa tierra es del acto que viene. */
export const avisoDe = (a: string): [string, string] => (a.startsWith('a1_') ? AVISO : ['El camino a Sahrim todavía se está levantando. Velmora queda abierta para ti.', 'The road to Sahrim is still being raised. Velmora stays open to you.']);
/** Lo que dice el rastreador cuando la misión manda a una tierra que todavía no se pisa. */
export const pasoCerrado = (a: string): [string, string] | null => (ACTO3D && a && !abierta(a) ? ['Esa tierra todavía se está levantando', 'That land is still being raised'] : null);
/** Dónde se empieza: la primera vez, la llegada al Páramo por el arco. Después, junto al fuego del Refugio. */
export function empiezaEn(d: DatosHeroe): { id: string; entrada?: string } { const q = d as any; if (q.llego3d || (globalThis as any).__enRefugio) return { id: 'a1_refugio' }; return { id: 'a1_paramo' }; }
