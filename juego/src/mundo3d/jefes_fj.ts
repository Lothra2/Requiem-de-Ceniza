// Los jefes de la fragua que viven en el mundo en 3D: en qué tierra manda cada uno, qué hay que traer antes de armarla y quién los mueve. escena3d.ts solo pregunta acá. Un jefe nuevo es una fila más.
import type { Mundo3D } from './escena3d';
import { ZONAS } from '../mundo/actos';
import { Abadesa3D, conAbadesa3d, pedirAbadesa } from './abadesa3d';
import { conKhamer3d, Khamer3D, pedirKhamer } from './khamer3d';

export interface JefeFj { /** su bandera de prueba: lo mete en cualquier tierra */ fuerza: string; /** ¿está prendido? */ con(): boolean; /** su cuerpo (se trae con la pantalla de carga puesta) */ pide(): Promise<unknown>; /** quién lo mueve (va antes que los poderes: lo que suelta él lo dibuja él) */ hace(M: Mundo3D): { paso(dt: number, j: any, M: Mundo3D): void } }
/** Por el jefe de la tierra (mundo/actos.ts, `jefe`). */
export const JEFES_FJ: Record<string, JefeFj> = {
  abadesa: { fuerza: '__conAbadesa3d', con: conAbadesa3d, pide: pedirAbadesa, hace: (M) => new Abadesa3D(M) },
  rey_sin_sombra: { fuerza: '__conKhamer3d', con: conKhamer3d, pide: pedirKhamer, hace: (M) => new Khamer3D(M) },
};
/** Los que tocan en esta tierra. */
export const jefesDe = (zona: string): JefeFj[] => Object.entries(JEFES_FJ).filter(([id, q]) => q.con() && (ZONAS[zona]?.jefe === id || !!(globalThis as any)[q.fuerza])).map(([, q]) => q);
