// El equipo nuevo mientras se pinta (rama dinamica-giro, 1 dic 2026). El pintor (motor/pintor.ts) cambiaba cada acción al equipo
// nuevo recién con sus 8 rumbos listos: con el orden de antes, atacar quedaba de las últimas y peleando se veía el equipo viejo
// de 40 a 90 s. Ahora cada rumbo se muestra apenas está, desde que el reposo y lo que hacía al pedirlo están listos hacia donde
// miraba (`__puertaAncha`: y sus dos vecinos). Lo que falta de una acción, si el rumbo de al lado ya está, va con ese (a 45° de
// más un momento, con el equipo nuevo, para que al girar un poco no salte al viejo); si no, con el viejo.
// `__pintorEnBloque` vuelve a lo de antes, `__equipoSinVecino` no toma el rumbo de al lado.
import { cuadrosDeFirma, progresoPintura } from '../motor/pintor';
import type { Cuadro } from '../motor/assets';
import { orden, RUMBOS } from '../motor/pintor_orden';

const W_ = () => globalThis as any;
let abierta = '';
/** ¿Ya se puede mostrar el equipo nuevo de esta firma? (el reposo y la acción pedida, hacia donde miraba y sus vecinos) */
function puerta(firma: string): boolean {
  if (abierta === firma) return true;
  if (orden.firma !== firma) return false;
  const i0 = RUMBOS.indexOf(orden.dir);
  for (const acc of new Set(['quieto', orden.acc])) for (const k of (W_().__puertaAncha ? [0, 1, 7] : [0])) if (!cuadrosDeFirma(firma, acc, RUMBOS[(i0 + k) % 8])) return false;
  abierta = firma; (globalThis as any).__puertaEquipo = { firma, t: performance.now() / 1000 - orden.t0 };
  return true;
}
/** Los cuadros del equipo nuevo para esta acción y rumbo, si conviene mostrarlos ya (si no, null: va lo de siempre). */
export function equipoNuevo(firma: string, acc: string, dir: string): Cuadro[] | null {
  const W = globalThis as any;
  if (W.__pintorEnBloque || firma === 'base' || progresoPintura >= 1 || !puerta(firma)) return null;
  const f = cuadrosDeFirma(firma, acc, dir); if (f && f.length) return f;
  // (23 dic 2026, video de Rick: "va como de lado") en el B nunca el rumbo de al lado: heroe_veraz.ts pone otra acción de este mismo rumbo. `__vecinoVeraz` lo de antes
  if (W.__equipoSinVecino || (W.__modoAnim === 'b' && !W.__vecinoVeraz)) return null;
  const i = RUMBOS.indexOf(dir); if (i < 0) return null;
  for (const k of [1, 7]) { const v = cuadrosDeFirma(firma, acc, RUMBOS[(i + k) % 8]); if (v && v.length) return v; }
  return null;
}
/** Para las pruebas: ¿estos cuadros son del equipo de esta firma? */
export function esDeFirma(firma: string, acc: string, fs: Cuadro[]): boolean {
  if (!fs.length) return false;
  if (firma === 'base') return !!fs[0].atlas;
  if (fs[0].atlas) return false;
  for (const d of RUMBOS) { const v = cuadrosDeFirma(firma, acc, d); if (v && v.includes(fs[0])) return true; }
  // (el paso fino y los medios cuadros solo están cuando la firma ya se pintó entera: el pintor los borra al empezar otra)
  return progresoPintura >= 1 && !!cuadrosDeFirma(firma, 'quieto', 's');
}
