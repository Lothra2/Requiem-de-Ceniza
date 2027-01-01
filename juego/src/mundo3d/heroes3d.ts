// Los héroes que ya tienen cuerpo en 3D. El cuerpo se llama como la clase (`acto1/cuerpos/<clase>.c3d` y su ficha); los que faltan salen con el de la arcanista hasta que se esculpan.
import type { DatosHeroe } from '../juego/heroe';
export interface Heroe3D { clase: string; nombre: string; talla: number; /** el cuerpo que no es el de siempre de su clase (Lavit es hombre) */ genero?: 'h' | 'm'; /** en la página del acto: con quién se puede empezar */ elige: [string, string]; /** la luz que lleva encima (la vara de ella, la brasa de los puños de Rick, el farol de Lavit) y de qué hueso sale, sin él del pecho */ luz: [number, number, number] }
export const HEROES3D: Heroe3D[] = [
  { clase: 'arcanista', nombre: 'Arcanista', talla: 1.08, elige: ['La arcanista', 'The arcanist'], luz: [6.4, 5, 6.6] },
  { clase: 'monje', nombre: 'Rick', talla: 1.1, elige: ['Rick, el monje', 'Rick, the monk'], luz: [7.6, 5.2, 3.4] },
  { clase: 'alquimista', nombre: 'Lavit', talla: 1.09, genero: 'h', elige: ['Lavit, el alquimista', 'Lavit, the alchemist'], luz: [7, 5.8, 3.3] },
  /* (1 ene 2027: la cuarta. `window.__sinCazadora3d` antes de que cargue la página la quita: quedan los otros tres y una partida suya espera guardada, ver `sinCuerpo3d`) */
  ...(!(globalThis as any).__sinCazadora3d ? [{ clase: 'cazadora', nombre: 'Cazadora', talla: 1.08, elige: ['La cazadora', 'The huntress'], luz: [9.0, 6.9, 4.7] } as Heroe3D] : []),
  /* (el quinto, mientras se termina: `window.__templario3d = true` antes de que cargue la página) */
  ...((globalThis as any).__templario3d ? [{ clase: 'templario', nombre: 'Templario', talla: 1.09, elige: ['El templario', 'The templar'], luz: [7.6, 6.0, 4.2] } as Heroe3D] : []),
];
const DE = new Map(HEROES3D.map((h) => [h.clase, h]));
export const heroe3d = (d: Pick<DatosHeroe, 'clase'> | string): Heroe3D => DE.get(typeof d === 'string' ? d : d.clase) ?? HEROES3D[0];
/** Una partida de la cazadora con ella quitada (`__sinCazadora3d`): no se abre con el cuerpo de otra, se queda guardada y se ofrece a los demás. */
export const sinCuerpo3d = (d?: Pick<DatosHeroe, 'clase'> | null) => d?.clase === 'cazadora' && !DE.has('cazadora');
/** Cómo se llama el de una partida. */ export const nombre3d = (d: Pick<DatosHeroe, 'clase'>) => (sinCuerpo3d(d) ? 'Cazadora' : heroe3d(d).nombre);
/** Con quién se está jugando (lo pone main.ts antes de armar cada tierra): su cuerpo y sus poderes se piden con la tierra. */
let AHORA = 'arcanista'; export const ponHeroe3d = (clase: string) => { AHORA = heroe3d(clase).clase; }; export const heroeAhora = () => AHORA;
export const cuerpoHeroe = (d: Pick<DatosHeroe, 'clase'>) => heroe3d(d).clase;
