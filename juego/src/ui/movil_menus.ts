// El teléfono, menús (revisión de Fable, tanda 2, 19 dic 2026). La revisión vio en el teléfono acostado (844 x 390) el inventario, la
// tienda y el baúl diminutos (casillas de 22,6 pt, pestañas de 28 x 8, la tienda una pared de frascos sin nombre ni precio), el Libro de
// Odrán roto (la guarda encimada, el índice con «El…» y «La…») y el mapa grande con el HUD encima y los nombres del pueblo pisados.
// Acá viven las decisiones; el dibujo está en juego_ui.ts (paneles y mapa), main.ts (el HUD con el mapa abierto) y libro.ts.
// Nada se guarda. `__movil2Viejo` vuelve a todo lo de antes; cada parte tiene además su bandera:
//  - `__menusMovilViejo`: el inventario, la tienda y el baúl como antes (paneles chicos con el mundo detrás);
//  - `__mapaHudViejo`: el HUD táctil encima del mapa grande;
//  - `__etiquetasMapaViejas`: las etiquetas del mapa sin apartarse de los signos;
//  - `__libroMovilViejo`: la guarda y el índice del libro como antes.
import { esTelefono } from './movil_pelea';
import { viejo4 } from './movil4';

const G = globalThis as any;
export const movil2Viejo = () => !!G.__movil2Viejo;
const bandera = (b: string) => movil2Viejo() || !!G[b];
/** El táctil de verdad (puntero grueso), teléfono o iPad. */
export const tactilFino = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** ¿El mapa grande va sin el HUD táctil encima? (teléfono e iPad: en el PC el mapa ya va en lo que deja libre el panel) */
export const mapaSinHud = () => tactilFino() && !bandera('__mapaHudViejo');
/** ¿Las etiquetas del mapa se apartan también de los signos de la gente, del héroe y del portal? (en todo aparato) */
export const etiquetasMapaNuevas = () => !bandera('__etiquetasMapaViejas');
/** ¿El inventario, la tienda y el baúl van a pantalla entera? (el teléfono; desde la tanda 4 también el iPad, donde las casillas del
 *  panel de siempre medían 34,8 pt: a pantalla entera miden 44 o más. `__inventarioIpadViejo` deja el iPad como antes) */
export const menusMovil = () => (esTelefono() || (tactilFino() && !viejo4('__inventarioIpadViejo'))) && !bandera('__menusMovilViejo');
/** ¿La guarda y el índice del libro con los arreglos del teléfono? (en todo aparato: en el PC no cambia nada que se vea) */
export const libroMovil = () => !bandera('__libroMovilViejo');
