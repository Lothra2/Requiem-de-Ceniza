// Los poderes de cada clase sobre el mundo en 3D. `poderes3d.ts` trae las materias (fuego, hielo, rayos, pedazos, chispas, ondas, cráteres) y los poderes de la arcanista; lo propio de cada héroe va en su módulo y se
// engancha por acá. Cada gancho recibe lo que la lógica ya decidió (daño, alcance y tiempos son de mundo.ts) y solo lo vuelve materia. El que devuelve `true` dice «esto ya lo pinté yo»: lo común no se dibuja encima.
import type { Pintor } from './luz';
import type { Ent, Juego } from '../juego/mundo';
import type { Poderes3D, Vuelo, Zona3 } from './poderes3d';
import type { Suceso } from './actores';

/** Un golpe que conectó con un poder (`j.golpesPoder`): dónde, con qué, hacia dónde y si mata. */
export interface GolpePoder { x: number; y: number; hab: string; area?: boolean; elem: string; crit: boolean; mata: boolean; ux: number; uy: number; alto: number; f: number; hueso?: boolean }
export interface PoderesDeClase {
  /** La tierra se vuelve la que se ve: lo suyo entra a la escena (así sus programas se arman en la carga y no con el primer golpe). */
  entra?(p: Pintor): void;
  /** Lo que la lógica anuncia una sola vez (`j.efectos`: id, x, y, hab, escala, dir). */
  efecto?(e: any, j: Juego): boolean;
  /** Un proyectil suyo que nace (`v.hab`, `v.el`, `v.p` el de la lógica). Con `true` lo lleva este módulo: `vuela` en cada cuadro y `termina` al final. */
  nace?(v: Vuelo, j: Juego): boolean;
  vuela?(v: Vuelo, dt: number, j: Juego): void;
  termina?(v: Vuelo, j: Juego): void;
  /** Un área suya (`q.hab`, `q.r`, `q.a` la de la lógica): lo que se ve antes de que pegue, cuando pega y mientras dura. */
  anuncia?(q: Zona3, j: Juego): boolean;
  cae?(q: Zona3, j: Juego): boolean;
  sigue?(q: Zona3, dt: number, j: Juego, y: number): boolean;
  /** Cada cuadro, con el héroe ya movido: lo que lleva encima, la carga de un golpe, las estelas, las mejoras, lo que gira alrededor. */
  heroe?(dt: number, j: Juego): void;
  /** Cada golpe que conectó con un poder suyo, una vez. */
  golpe?(g: GolpePoder, j: Juego): void;
  /** Un momento de su clip (pisada, golpe en el aire, gesto). */
  suceso?(s: Suceso, j: Juego): void;
  /** Al salir de la tierra: todo lo que guardó afuera se suelta. */
  tira?(): void;
}
type Hace = (P: Poderes3D) => PoderesDeClase;
const CLASES: Record<string, () => Promise<Hace>> = {
  monje: () => import('./poderes_monje3d').then((m) => m.poderesMonje),
  ...(!(globalThis as any).__sinBerserker3d && !(globalThis as any).__berserkerPoderesViejos ? { berserker: () => Promise.all([import('./poderes_berserker3d'), import('./poderes_berserker3d_b'), (globalThis as any).__sangreVieja ? null : import('./poderes_berserker3d_c')]).then(([m]) => m.poderesBerserker) } : {}),
  alquimista: () => import('./poderes_alquimista3d').then((m) => m.poderesAlquimista),
  ...(!(globalThis as any).__sinCazadora3d && !(globalThis as any).__cazadoraPoderesViejos ? { cazadora: () => Promise.all([import('./poderes_cazadora3d'), (globalThis as any).__lanzaVieja ? null : import('./poderes_cazadora3d_b'), import('./poderes_cazadora3d_c')]).then(([m]) => m.poderesCazadora) } : {}),
  ...(!(globalThis as any).__sinTemplario3d && !(globalThis as any).__templarioPoderesViejos ? { templario: () => Promise.all([import('./poderes_templario3d'), (globalThis as any).__aurasViejas ? null : import('./poderes_templario3d_b')]).then(async ([m]) => { if (!(globalThis as any).__feVieja) await ((globalThis as any).__fePalida ? import('./poderes_templario3d_c_palida') : (globalThis as any).__feCalcomania ? import('./poderes_templario3d_c_calcomania') : (globalThis as any).__feTercera ? import('./poderes_templario3d_c_tercera') : import('./poderes_templario3d_c')); /* (la fe va después: su cielo manda sobre el aire del aura) */ return m.poderesTemplario; }) } : {}),
};
const hechos = new Map<string, Hace>();
/** Trae el módulo de la clase (al armar la tierra, con la pantalla del viaje puesta). */
export async function traePoderes(clase: string) { if (!CLASES[clase] || hechos.has(clase)) return; try { hechos.set(clase, await CLASES[clase]()); } catch (e) { console.warn('sin poderes de ' + clase, e); } }
export const poderesDe = (clase: string, P: Poderes3D): PoderesDeClase | null => hechos.get(clase)?.(P) ?? null;
export type { Ent };
