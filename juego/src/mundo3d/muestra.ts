// Lo propio de la página del acto 1 en 3D mientras las demás tierras se levantan: qué tierras ya se pisan, el aviso de los caminos que todavía no, y dónde se empieza. Las misiones, la gente y el despertar junto al fuego son los del juego.
import { ACTO3D } from '../prueba';
import type { DatosHeroe } from '../juego/heroe';
import { PLANOS3 } from './mapas/lista3';
import { PLANOS4 } from './mapas/lista4';

/** Las tierras que ya se pueden pisar (las que están jugadas de punta a punta). `__todas3d` las abre todas. */
export const ABIERTAS = new Set(['a1_refugio', 'a1_paramo', 'a1_guarida1', 'a1_guarida', 'a1_pastor', 'a1_bosque', 'a1_mina1', 'a1_mina2', 'a1_cementerio', 'a1_cripta', 'a1_abadia1', 'a1_abadia2', 'a1_cata1', 'a1_pozo',
  'a2_oasis', 'a2_dunas', 'a2_escarabajos', 'a2_oasis_muerto', 'a2_nombres1', 'a2_nombres2', 'a2_ruinas', 'a2_sol', 'a2_tumbas1', 'a2_tumbas2']); // (28 dic 2026: el acto 1 entero, y el 2)
const G = globalThis as any, abierta = (id: string) => ABIERTAS.has(id) || !!G.__todas3d || !!PLANOS3[id] || !!PLANOS4[id]; // (las del acto 3, las que ya tienen mapa: mapas/acto3.ts)
/** ¿Ese camino lleva a una tierra que todavía no está en 3D? */
export const caminoCerrado = (_de: string, a: string) => ACTO3D && !abierta(a); G.__aun3d = (a: string) => ACTO3D && !abierta(a); /* (los letreros: escena.ts y el mapa) */
export const AVISO: [string, string] = ['Ese camino todavía se está levantando. Pronto.', 'That road is still being raised. Soon.'];
/** El cierre de siempre, cuando el camino que sigue no existe todavía. */
export const CIERRE: [string, string] = ['El camino que sigue todavía no se abre. Lo que ya ganaste es tuyo: aquí queda mucho que buscar.', 'The road ahead is not open yet. What you won is yours: there is still much to find here.'];
/** Lo mismo, según a dónde iba. En Yhuantl las bocas cerradas hablan solas (bocas_selva.ts): esto es para quien llegue por otro lado. */
export const avisoDe = (a: string): [string, string] => (/^a[12]_/.test(a) ? AVISO : /^a4_/.test(a) ? DICE_BOCA[primera4(a) ?? ''] ?? CIERRE : a === 'a3_muelle' ? ['El río a Yhuantl todavía se está levantando. Velmora y Sahrim quedan abiertas para ti.', 'The river to Yhuantl is still being raised. Velmora and Sahrim stay open to you.'] : DICE_BOCA[a] ?? CIERRE);

// ------------------------------------------------------------------ las tres bocas de la Selva
/** Qué boca de la Selva lleva a cada tierra de más allá. */
export const BOCA_DE: Record<string, string> = { a3_inundadas: 'a3_inundadas', a3_nido: 'a3_nido', a3_pantano: 'a3_pantano', a3_hundida1: 'a3_hundida1', a3_hundida2: 'a3_hundida1', a3_templo1: 'a3_templo1', a3_templo2: 'a3_templo1' };
/** Las dos del fondo del Manglar. Mientras la calzada siga tapada, lo que las cierra es el río; con el Manglar abierto, cada una lo suyo. */ const DEL_FONDO = /^a3_(hundida|templo)/;
/** Lo que dice el héroe al encontrarlas. */
export const DICE_BOCA: Record<string, [string, string]> = { a3_inundadas: ['Suena adentro, debajo de toda esa agua. Así no se entra.', 'It rings inside, beneath all that water. No way in like this.'], a3_nido: ['Este hilo es nuevo. Alguien está cosiendo desde adentro.', 'This thread is new. Someone is sewing from the inside.'], a3_pantano: ['El río se tragó la calzada. Está negro, y corre hacia acá.', 'The river swallowed the causeway. It is black, and it runs this way.'],
  a3_hundida1: ['La escalera baja, y el agua sube por ella. Abajo hay luces prendidas.', 'The stairs go down, and the water comes up them. There are lights burning below.'], a3_templo1: ['Las raíces tienen la puerta agarrada. Cuanto más empujo, más aprietan.', 'The roots are holding the door. The harder I push, the tighter they grip.'] };
/** Y lo que dice de las dos del fondo cuando ya se pasa: qué fue de lo que las cerraba. Una vez (guion_manglar.ts). */
export const ABRE_BOCA: Record<string, [string, string]> = { a3_hundida1: ['El agua se fue escalera abajo. Las luces siguen prendidas, y alguien toca un tambor.', 'The water went back down the stairs. The lights still burn, and someone is beating a drum.'], a3_templo1: ['Las raíces soltaron la puerta. Se abren y se cierran despacio, como si respiraran.', 'The roots let go of the door. They open and close slowly, as if breathing.'] };
/** Por qué no se pasa, para el que ya lo vio: lo dice el rastreador en lugar de mandarlo otra vez. */
const POR_QUE: Record<string, [string, string]> = { a3_inundadas: ['La Garganta está llena de agua hasta el techo', 'The Throat is flooded to the ceiling'], a3_nido: ['La Hondonada está cosida desde adentro', 'The Hollow is sewn shut from within'], a3_pantano: ['El río negro tapa la calzada del Manglar', 'The black river covers the Mangrove causeway'], a3_hundida1: ['La escalera de la torre está llena de agua hasta arriba', 'The tower stairs are flooded to the top'], a3_templo1: ['Las raíces no sueltan la puerta del Templo', 'The roots will not let go of the Temple door'] };
// ------------------------------------------------------------------ las del norte (acto 4)
/** Por dónde se va a cada tierra del norte, empezando por la que sale de los Picos. La que cierra el paso es la primera que todavía no se pisa. */
export const CAMINO4: Record<string, string[]> = { a4_minas1: ['a4_minas1'], a4_minas2: ['a4_minas1', 'a4_minas2'], a4_glaciar: ['a4_glaciar'], a4_barbaro: ['a4_glaciar', 'a4_barbaro'], a4_grieta: ['a4_glaciar', 'a4_grieta'], a4_hielo1: ['a4_glaciar', 'a4_hielo1'], a4_hielo2: ['a4_glaciar', 'a4_hielo1', 'a4_hielo2'] };
/** La primera tierra cerrada en el camino a `a` (nada si se llega). */ export const primera4 = (a: string): string | undefined => CAMINO4[a]?.find((q) => !abierta(q));
Object.assign(DICE_BOCA, { a4_glaciar: ['El viento tapió el paso con nieve dura como piedra. Canta por los huecos.', 'The wind walled up the pass with snow as hard as stone. It sings through the holes.'], a4_minas1: ['La losa está abajo y la soga no cede. Adentro alguien cava. Cuando me acerco, para.', 'The slab is down and the rope will not give. Someone is digging inside. When I come close, it stops.'] } as Record<string, [string, string]>);
Object.assign(POR_QUE, { a4_glaciar: ['El viento tapió el Paso del Glaciar', 'The wind has walled up the Glacier Pass'], a4_minas1: ['La losa de los gigantes cierra las Minas', 'The giants\' slab seals the Mines'] } as Record<string, [string, string]>);
/** Las bocas que este héroe ya encontró cerradas (`bocas3d`, campo opcional de la partida). */
export const bocasVistas = (d: DatosHeroe | undefined): string[] => ((d as any)?.bocas3d as string[] | undefined) ?? [];
/** Lo que dice el rastreador cuando la misión manda a una tierra que todavía no se pisa. En Yhuantl primero te lleva hasta la boca que toca, y recién después de verla dice por qué no se pasa. */
export const pasoCerrado = (a: string): [string, string] | null => { if (!ACTO3D || !a || abierta(a)) return null; if (CAMINO4[a] && PLANOS4.a4_picos) { const b = primera4(a)!; return !POR_QUE[b] ? ['El camino que sigue todavía no se abre', 'The road ahead is not open yet'] : bocasVistas(G.__juego?.()?.heroe.d).includes(b) ? POR_QUE[b] : null; } const b0 = BOCA_DE[a], b = b0 && DEL_FONDO.test(b0) && !abierta('a3_pantano') ? 'a3_pantano' : b0; if (!b || !PLANOS3.a3_selva) return ['Esa tierra todavía se está levantando', 'That land is still being raised']; return bocasVistas(G.__juego?.()?.heroe.d).includes(b) ? POR_QUE[b] : null; };
/** Dónde se empieza: la primera vez, la llegada al Páramo por el arco. Después, junto al fuego del pueblo del acto en que va. */
/** ¿Ya va por Sahrim? (entregó el acto 1 o ya estuvo allá) */
export const enActo2 = (d: DatosHeroe) => ((d as any).acto ?? 1) >= 2 || (d.misiones as any)?.m1_abadesa === 3;
/** ¿Ya va por Yhuantl? (entregó el acto 2, hoy o hace un mes, o ya estuvo allá) */
export const enActo3 = (d: DatosHeroe) => !!PLANOS3.a3_muelle && (((d as any).acto ?? 1) >= 3 || (d.misiones as any)?.m2_rey === 3);
/** ¿Ya va por Hrimgard? (entregó el acto 3, hoy o hace un mes, o ya estuvo allá) */
export const enActo4 = (d: DatosHeroe) => !!PLANOS4.a4_fortin && (((d as any).acto ?? 1) >= 4 || (d.misiones as any)?.m3_madre === 3);
/** Por qué acto va una partida, de los que ya se pisan en 3D. */
export const actoDe = (d: DatosHeroe) => (enActo4(d) ? 4 : enActo3(d) ? 3 : enActo2(d) ? 2 : 1);
/** Al abrir una partida que cerró un acto antes de que hubiera a dónde ir: el pueblo del que sigue entra en sus viajes. No se pierde ni se cambia nada más. */
export function abreActo3(d: DatosHeroe) { for (const [si, id] of [[enActo3(d), 'a3_muelle'], [enActo4(d), 'a4_fortin']] as const) if (si && Array.isArray(d.viajes) && !d.viajes.includes(id)) d.viajes.push(id); }
export function empiezaEn(d: DatosHeroe): { id: string; entrada?: string } { const q = d as any; if (enActo4(d)) return { id: 'a4_fortin' }; if (enActo3(d)) return { id: 'a3_muelle' }; if (enActo2(d)) return { id: 'a2_oasis' }; if (q.llego3d || (globalThis as any).__enRefugio) return { id: 'a1_refugio' }; return { id: 'a1_paramo' }; }
