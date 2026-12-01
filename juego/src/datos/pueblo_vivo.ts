// Pueblo vivo (1 dic 2026): lo que hace la gente de los campamentos. Solo datos: lo leen el horneador (qué acciones pintar
// a cada PNJ y en qué rumbos) y el juego (`juego/pueblo_vivo.ts`, quién trabaja dónde y quién camina).

/** El taller de cada oficio: la pieza junto a la que trabaja (se busca una del pueblo y, si no hay, se pone una). */
export type Taller = 'yunque' | 'olla' | 'bote';
export interface OficioPnj {
  /** La acción del oficio (`of_*`, catalogo/oficios.ts). */
  acc: string;
  /** Junto a qué trabaja (sin taller, trabaja donde está parado). */
  taller?: Taller;
}

/** El oficio de cada PNJ (por el id del dibujo: Ciro va con el del penitente). Los que no están, se quedan en su reposo. */
export const OFICIO_PNJ: Record<string, OficioPnj> = {
  // herreros: el martillo sobre el yunque (Tarn, el calafate, sobre el casco de un bote)
  brannoc: { acc: 'of_forjar', taller: 'yunque' }, barzin: { acc: 'of_forjar', taller: 'yunque' }, jorun: { acc: 'of_forjar', taller: 'yunque' },
  hakon: { acc: 'of_forjar', taller: 'yunque' }, tarn: { acc: 'of_forjar', taller: 'bote' },
  // curanderas: la olla (Lys reza con su libro)
  nahla: { acc: 'of_remover', taller: 'olla' }, tlalli: { acc: 'of_remover', taller: 'olla' }, vigdis: { acc: 'of_remover', taller: 'olla' },
  lys: { acc: 'of_rezar' }, sor_salitre: { acc: 'of_rezar' }, hollin: { acc: 'of_rezar' },
  // los que leen
  odran: { acc: 'of_leer' }, cartografo: { acc: 'of_leer' },
  // la esfera
  ysolde: { acc: 'of_orbe' }, mira: { acc: 'of_orbe' },
  // la guardia
  hald: { acc: 'of_vigilar' }, sigrun: { acc: 'of_vigilar' }, oya: { acc: 'of_vigilar' },
  // el último cantor
  auren: { acc: 'of_cantar' },
  // Ciro se azota (su dibujo es el del penitente)
  penitente: { acc: 'of_azotar' },
};
/** Rumbos en que se hornea el oficio: hacia la cámara (el PNJ trabaja de frente; para mirar al héroe usa su reposo). */
export const RUMBOS_OFICIO = ['so', 's', 'se'] as const;

/** Quién camina en cada pueblo (entre dos lugares del pueblo, con paradas). Se hornea su `caminar` en los 8 rumbos. */
export const CAMINANTES: Record<number, string[]> = { 1: ['tomas'], 2: ['qadir'], 3: ['ixel'], 4: ['nino_nieve'], 5: ['odran'], 6: ['nerea'], 7: ['eskel'] };
/** Los PNJ (por el id del dibujo) que necesitan `caminar` horneado. */
export const PNJ_CAMINAN = [...new Set(Object.values(CAMINANTES).flat())];
