// Lo propio de la página del acto 1 en 3D mientras las demás tierras se levantan: qué tierras ya se pisan, el aviso de los caminos que todavía no, y dónde se empieza. Las misiones, la gente y el despertar junto al fuego son los del juego.
import { ACTO3D } from '../prueba';
import type { DatosHeroe } from '../juego/heroe';

/** Las tierras que ya se pueden pisar (las que están jugadas de punta a punta). `__todas3d` las abre todas. */
export const ABIERTAS = new Set(['a1_refugio', 'a1_paramo', 'a1_guarida1', 'a1_guarida', 'a1_pastor', 'a1_bosque', 'a1_mina1', 'a1_mina2', 'a1_cementerio', 'a1_cripta', 'a1_abadia1', 'a1_abadia2', 'a1_cata1', 'a1_pozo',
  'a2_oasis', 'a2_dunas', 'a2_escarabajos', 'a2_oasis_muerto', 'a2_nombres1', 'a2_nombres2', 'a2_ruinas', 'a2_sol', 'a2_tumbas1', 'a2_tumbas2']); // (28 dic 2026: el acto 1 entero, y el 2)
const abierta = (id: string) => ABIERTAS.has(id) || !!(globalThis as any).__todas3d || (!!(globalThis as any).__acto3 && (id === 'a3_muelle' || id === 'a3_selva'));
/** ¿Ese camino lleva a una tierra que todavía no está en 3D? */
export const caminoCerrado = (_de: string, a: string) => ACTO3D && !abierta(a);
export const AVISO: [string, string] = ['Ese camino todavía se está levantando. Pronto.', 'That road is still being raised. Soon.'];
/** Lo mismo, según a dónde iba: al entregar la última misión del acto 2, Qadir manda a Yhuantl y esa tierra es del acto que viene. */
export const avisoDe = (a: string): [string, string] => (/^a[12]_/.test(a) ? AVISO : ['El río a Yhuantl todavía se está levantando. Velmora y Sahrim quedan abiertas para ti.', 'The river to Yhuantl is still being raised. Velmora and Sahrim stay open to you.']);
/** Lo que dice el rastreador cuando la misión manda a una tierra que todavía no se pisa. */
export const pasoCerrado = (a: string): [string, string] | null => (ACTO3D && a && !abierta(a) ? ['Esa tierra todavía se está levantando', 'That land is still being raised'] : null);
/** Dónde se empieza: la primera vez, la llegada al Páramo por el arco. Después, junto al fuego del pueblo del acto en que va. */
/** ¿Ya va por Sahrim? (entregó el acto 1 o ya estuvo allá) */
export const enActo2 = (d: DatosHeroe) => ((d as any).acto ?? 1) >= 2 || (d.misiones as any)?.m1_abadesa === 3;
export function empiezaEn(d: DatosHeroe): { id: string; entrada?: string } { const q = d as any; if (enActo2(d)) return { id: 'a2_oasis' }; if (q.llego3d || (globalThis as any).__enRefugio) return { id: 'a1_refugio' }; return { id: 'a1_paramo' }; }
