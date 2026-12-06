import type { Zona } from '../mundo/zona';

/**
 * El pueblo a la altura de la gente (6 dic 2026, Rick: "en el campamento las tiendas y casas y demás no son proporcionales al
 * tamaño de los jugadores, lo comparo con los héroes que tengo y el tamaño de las puertas y no tiene sentido").
 *
 * Medido: el héroe del B mide de 77 a 90 puntos (la gente del pueblo de 80 a 94), y las puertas de las carpas medían 40 (la
 * redonda), 51 (la de dos aguas) y 56 (el pabellón), la de la casa de arenisca 66, la boca de la tienda beduina 39 y el toldo
 * del puesto 57 adelante. En el B, al entrar a un pueblo, cada una se cambia por su gemela alta (`<id>_alta` en el catálogo:
 * la misma huella, el mismo bloqueo y las mismas variantes, con la puerta de unos 100 puntos). Nada de la generación cambia:
 * el pueblo sale igual y solo se cambia el dibujo (la zona viva no se guarda). El modo de siempre no lo usa.
 * `__puebloViejo` vuelve a lo de antes.
 */
const ALTAS = new Set(['camp_carpa', 'camp_carpa_grande', 'camp_pabellon', 'des2_tienda', 'des_casa', 'des_puesto']);

export function puebloAlto(z: Zona) {
  const w = globalThis as any;
  if (w.__puebloViejo || w.__modoAnim !== 'b' || z.tipo !== 'pueblo') return;
  for (const o of z.objetos) if (ALTAS.has(o.id)) o.id += '_alta';
}
