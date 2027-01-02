// El farol de los corrales: Orm y los perros están sobre barro oscuro, y a la hora azul no se los veía. Cuelga de una pértiga clavada detrás de la perrera del medio, del lado de la cámara: les alumbra la cara. Es la única luz de ahí.
import { cel, suelo } from './fortin_forma';
import { SIN_ELLOS } from './fortin_esperan';
import type { Manos } from './fortin_casas';
import { en, type Obrero } from './fortin_talla';

const F = { a: 62.4, b: 21.5, al: 2.7, iz: -0.52, ad: -0.34 };
/** `farol`: el de Hrimgard, el mismo de los puestos (fortin_obras.ts). */ export function corral(M: Manos, farol: (k: Obrero, u: number, y: number, v: number, e?: number) => void): void {
  if (SIN_ELLOS) return; const { a, b, al, iz, ad } = F; M.q('farol_orm', a, b, 1650, (k) => { en(k, a, b, suelo(a, b).h, 0); k.palo(1.15); k.sin(() => { k.viga([0.16, -0.1, 0.06], [0, al + 0.5, 0], 0.075, 5); k.viga([0.04, al + 0.42, 0.02], [iz - 0.06, al + 0.56, ad - 0.04], 0.052, 5); k.viga([0.03, al - 0.1, 0.01], [iz * 0.6, al + 0.5, ad * 0.6], 0.036, 4); }); k.amarra(0, al + 0.42, 0, 0.1); farol(k, iz, al + 0.06, ad, 0.95); }, true);
}
/** Lo que alumbra, para el guion (`va` de guion_fortin.ts). */
export function luzCorral(altura: (x: number, z: number) => number, va: (...q: any[]) => void, osc: number): void { if (SIN_ELLOS) return; const [x, z] = cel(F.a + F.iz, F.b + F.ad); va(x, altura(x, z) + F.al, z, 11, 0.82 + 0.3 * osc, 3390, [6.4, 3.5, 1.4], 26); }
