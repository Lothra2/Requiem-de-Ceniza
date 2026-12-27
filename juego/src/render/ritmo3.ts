// La vigilancia de los jefes en 3D (27 dic 2026): nadie pudo medirlos en un iPhone ni con una tarjeta de verdad, así que se miden solos mientras se pelea. Si el aparato no llega a unos 40 cuadros por
// segundo durante un par de segundos, el cuerpo se aligera: primero con menos muestras por punto (casi no se nota) y, si no alcanza, pintándose un cuadro sí y uno no (el mundo sigue a su paso).
// Baja de a un escalón con dos segundos de calma en medio y no sube dentro de la misma pelea: subir y bajar se vería. `__jefes3dEntero` la apaga, `__jefes3dVigila` la prende también en las pruebas.
const G = globalThis as any;
export const RITMO3 = { nivel: 0, ms: 16, calma: 0 };
const vigila = () => !G.__jefes3dEntero && !G.__aunEntero && (G.__jefes3dVigila || (G.__gpu?.ok !== false && !G.__jefes3dSiempre));
/** Un cuadro de la pelea duró `real` milésimas de reloj. */
export function medirRitmo(real: number, ahora: number) {
  if (!(real > 0 && real < 250) || !vigila()) return; const R = RITMO3; R.ms += (real - R.ms) * 0.025; if (R.ms > 25 && R.nivel < 2 && ahora > R.calma) { R.nivel++; R.ms = 18; R.calma = ahora + 2000; }
}
/** Otra pelea: se prueba un escalón más arriba, con un respiro mientras la sala termina de aparecer. */
export const ritmoNuevo = () => { RITMO3.nivel = Math.max(0, RITMO3.nivel - 1); RITMO3.ms = 16; RITMO3.calma = performance.now() + 2500; };
/** Muestras por punto que le tocan ahora. */
export const muestras3 = (tactil: boolean) => (tactil ? (RITMO3.nivel ? 1.5 : 2) : RITMO3.nivel ? 2 : 3);
G.__ritmo3 = () => ({ ...RITMO3 });
