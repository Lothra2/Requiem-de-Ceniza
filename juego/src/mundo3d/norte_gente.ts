// Los vecinos del Fortín de Vel, cuando uno les habla: se los toca, dejan lo suyo, miran y contestan de cerca, con su cara (charla3d.ts, charla_gente.ts). Lo que dicen al saludar es lo mismo que se les oye al pasar, según cómo esté su puesto (`voz`,
// fortin_puestos.ts), una cosa por vez y sin repetir hasta que se acaban; lo de «Cuéntame» es esto de acá. No dan encargos ni venden. Textos nuevos (2 ene 2027): los tiene que leer Rick. `__sinHablarVecinos` los deja como antes, solo al pasar.
import type { DatosHeroe } from '../juego/heroe';
import { NPCS } from '../datos/npcs';
import { DE_LA_PUERTA, lee, voz } from './fortin_puestos';

type Par = [string, string]; const G = globalThis as any, N = (es: string, en: string): Par => [es, en];
const QUIEN: Record<string, { nombre: Par; cuenta: Par }> = {
  halla: { nombre: N('Halla, la que corta hielo', 'Halla, the ice cutter'), cuenta: N('Mi abuela cortó el muro de atrás. Yo, el de adelante. Entre los dos cabe el pueblo.', 'My grandmother cut the back wall. I cut the front one. The village fits in between.') },
  una: { nombre: N('Una, la que cura tripa', 'Una, who cures gut'), cuenta: N('La tripa de foca deja pasar la luz y no el frío. Ojalá la gente fuera así.', 'Seal gut lets the light through and not the cold. If only people were like that.') },
  ketil: { nombre: N('Ketil, el que cura tripa', 'Ketil, who cures gut'), cuenta: N('Hablo poco. Aquí el aire sale caro.', 'I do not talk much. Breath is expensive here.') },
  orm: { nombre: N('Orm, el de los perros', 'Orm, who keeps the dogs'), cuenta: N('Un perro de trineo no ladra mientras trabaja. Y aquí siempre están trabajando.', 'A sled dog does not bark while it works. And here they are always working.') },
  kari: { nombre: N('Kari, el que mira el camino', 'Kari, who watches the road'), cuenta: N('Cuando sea grande, adelante voy yo.', 'When I grow up, I will be the one in front.') },
  asa: { nombre: N('Asa, la que teje', 'Asa, who weaves'), cuenta: N('Cada franja es de alguien. No te acerques tanto: todavía no sé de qué color eres.', 'Each strip belongs to someone. Do not stand so close: I do not know what color you are yet.') },
  ulfar: { nombre: N('Ulfar, el que no se da vuelta', 'Ulfar, who will not turn around'), cuenta: N('Dicen que uno se acostumbra a que lo miren. Yo me acostumbré a que no.', 'They say you get used to being looked at. I got used to not being.') },
  marinero: { nombre: N('Un marinero de Oyá', 'One of Oya\'s sailors'), cuenta: N('Cuatro mantas y dos pares de medias. El río nunca me hizo esto.', 'Four blankets and two pairs of socks. The river never did this to me.') },
};
const VA = new Map<string, number>();
/** Lo siguiente que dice: una línea por vez, en orden, de las que hoy le tocan. */
const sigue = (id: string): Par => { const d = G.__juego?.()?.heroe?.d as DatosHeroe | undefined, L = [...(id === 'kari' && d && !lee(d).norte ? [DE_LA_PUERTA] : []), ...voz(id, d)], i = VA.get(id) ?? 0; VA.set(id, i + 1); return L.length ? L[i % L.length] : QUIEN[id].cuenta; };
if (!G.__sinHablarVecinos) for (const id in QUIEN) NPCS[id] ??= { id, nombre: QUIEN[id].nombre, oficio: 'relato', cuerpo: {}, equipo: {}, get saludo() { return [sigue(id)]; }, get relato() { return QUIEN[id].cuenta; } } as any;
/** ¿A este vecino se le puede hablar? (gente3d.ts) */ G.__hablaVecino3d = (id: string): boolean => !!QUIEN[id] && !G.__sinHablarVecinos;
