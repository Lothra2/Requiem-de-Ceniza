// Los héroes que ya tienen cuerpo en 3D. El cuerpo se llama como la clase (`acto1/cuerpos/<clase>.c3d` y su ficha); los que faltan salen con el de la arcanista hasta que se esculpan.
import type { DatosHeroe } from '../juego/heroe';
export interface Heroe3D { clase: string; nombre: string; talla: number; /** el cuerpo que no es el de siempre de su clase (Lavit es hombre) */ genero?: 'h' | 'm'; /** en la página del acto: con quién se puede empezar */ elige: [string, string] }
export const HEROES3D: Heroe3D[] = [
  { clase: 'arcanista', nombre: 'Arcanista', talla: 1.08, elige: ['La arcanista', 'The arcanist'] },
  { clase: 'monje', nombre: 'Rick', talla: 1.1, elige: ['Rick, el monje', 'Rick, the monk'] },
  { clase: 'alquimista', nombre: 'Lavit', talla: 1.09, genero: 'h', elige: ['Lavit, el alquimista', 'Lavit, the alchemist'] },
];
const DE = new Map(HEROES3D.map((h) => [h.clase, h]));
export const heroe3d = (d: Pick<DatosHeroe, 'clase'> | string): Heroe3D => DE.get(typeof d === 'string' ? d : d.clase) ?? HEROES3D[0];
/** Con quién se está jugando (lo pone main.ts antes de armar cada tierra): su cuerpo y sus poderes se piden con la tierra. */
let AHORA = 'arcanista'; export const ponHeroe3d = (clase: string) => { AHORA = heroe3d(clase).clase; }; export const heroeAhora = () => AHORA;
export const cuerpoHeroe = (d: Pick<DatosHeroe, 'clase'>) => heroe3d(d).clase;
