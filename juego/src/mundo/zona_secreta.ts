// El nivel secreto (objetos de Diablo 2, 29 nov 2026): el Sueño de Vesperio. Solo se entra por la herida roja que abre el
// Relicario de Santa Oria en el Refugio con los trofeos de tres guardianes (juego/objetos_d2.ts, receta 'sueno').
//
// Canon: Vesperio canta de noche y lo que canta lo sueña. En su sueño la abadía de Santa Oria no se quema: se cae, para
// siempre, en pedazos sobre la nada, y la gente que él ablandó sigue en el coro con la boca abierta. Es el abismo de las islas
// con la gente de la abadía (penitentes, monjas huecas, los sin rostro, las aparecidas, los ahogados y los cultistas),
// muchos y apretados, y al fondo el que dirige el coro. No mueve ninguna zona de antes: se suma al final (una zona más en
// t370 y en conectividad).
import type { DefZona } from './zona';
import { ZONAS, POBL_ZONA, ENTRADA_ZONA, FRASE_JEFE_ZONA } from './actos';
import { POBLACION } from '../datos/monstruos';
import { VARIANTE_ZONA } from './zonas_propias';

export const ZONA_SUENO = 'zs_sueno';
const z: DefZona = {
  id: ZONA_SUENO, nombre: ['El Sueño de Vesperio', 'Vesperio\'s Dream'], acto: 1, nivel: 30, tipo: 'mazmorra', tema: 'abismo', tam: [20, 20],
  jefe: 'sacerdote_caido', islaJefe: 7, oscuridad: 0.84, densidad: 2.2, lateral: true,
  salidas: [{ destino: 'a1_refugio', entrada: 'herida', lado: 'arriba', nombre: ['El Refugio', 'The Refuge'] }],
};
ZONAS[ZONA_SUENO] = z;
POBLACION.sueno_vesperio = ['monja_hueca', 'penitente', 'sin_rostro', 'aparecida', 'ahogado', 'cultista'];
POBL_ZONA[ZONA_SUENO] = 'sueno_vesperio';
ENTRADA_ZONA[ZONA_SUENO] = ['La abadía cae. No termina de caer. Los bancos del coro flotan sobre la nada y en cada uno hay alguien cantando con la boca demasiado abierta.', 'The abbey falls. It never finishes falling. The choir pews float over nothing, and on each one someone is singing with their mouth open too wide.'];
FRASE_JEFE_ZONA[ZONA_SUENO] = ['«Más alto. Más alto. Él no oye si no sangra la garganta.» El que dirige el coro tiene la cara de Auren, pero los ojos no.', '"Louder. Louder. He does not hear unless the throat bleeds." The one leading the choir has Auren\'s face, but not his eyes.'];

// Lo propio del Sueño encima del abismo (zonas_propias.ts): el piso de la nave de Santa Oria sobre las islas, los bancos, las
// estatuas, las campanas y el púlpito de la abadía regados entre las runas del vacío, y la oscuridad roja de lo que se sueña.
VARIANTE_ZONA[ZONA_SUENO] = {
  piso: 'baldosa_catedral', parches: ['baldosa_catedral', 'a1_claustro', 'baldosa_catedral'],
  // (pulido visual, 30 nov 2026: piezas propias del sueño, catalogo/sueno.ts; `__suenoViejo` vuelve a lo de la abadía sola)
  // (lo del sueño va tres veces en la lista: el riego elige parejo entre todas las piezas que encuentra, y la abadía y el
  //  abismo traen muchas; así lo propio es la mitad de lo que se ve)
  disperso: [...Array(3).fill({ t: ['sueno' as any], p: ['sv_banco_coro', 'sv_atril', 'sv_vitral'] }), { t: ['monasterio'], p: ['estatua', 'pulpito', 'pila', 'charco'] }, { t: ['abismo'], p: ['abi_almas', 'abi_runa', 'abi_ojos'] }],
  grande: [...Array(2).fill({ t: ['sueno' as any], p: ['sv_campana_congelada', 'sv_banco_coro'] }), { t: ['abismo'], p: ['abi_torre_invertida', 'abi_estatua'] }],
  luces: [{ t: ['monasterio'], p: ['brasero', 'antorcha'] }, { t: ['sueno' as any], p: ['sv_atril'] }],
  tinta: [24, 3, 6], haz: { c: '255,96,70', dens: 0.004 }, motas: 'brasa',
};
/** Lo de antes: el abismo vestido con la abadía (sin las piezas del sueño). */
const VIEJA = {
  disperso: [{ t: ['monasterio'], p: ['banco', 'estatua', 'campana', 'pulpito', 'pila', 'charco'] }, { t: ['abismo'], p: ['abi_campana', 'abi_almas', 'abi_runa', 'abi_ojos'] }],
  grande: [{ t: ['monasterio'], p: ['mon_estatua', 'mon_pilar'] }, { t: ['abismo'], p: ['abi_torre_invertida', 'abi_estatua'] }],
  luces: [{ t: ['monasterio'], p: ['brasero', 'antorcha'] }],
};
const NUEVA = { disperso: VARIANTE_ZONA[ZONA_SUENO].disperso, grande: VARIANTE_ZONA[ZONA_SUENO].grande, luces: VARIANTE_ZONA[ZONA_SUENO].luces };
for (const k of ['disperso', 'grande', 'luces'] as const) Object.defineProperty(VARIANTE_ZONA[ZONA_SUENO], k, { get: () => ((globalThis as any).__suenoViejo ? VIEJA : NUEVA)[k] as any, enumerable: true, configurable: true });
