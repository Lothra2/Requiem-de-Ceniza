// Qué película cierra cada acto en el mundo en 3D. main.ts solo pregunta acá: el acto 1 es cierre3d.ts, el 2 es cierre_acto2.ts, el 3 es cierre_acto3.ts. Un acto nuevo es una fila más.
import type { Juego, Monstruo } from '../juego/mundo';
import * as uno from './cierre3d';
import * as dos from './cierre_acto2';
import * as tres from './cierre_acto3';

export const cerrando = () => uno.cerrando() || dos.cerrando() || tres.cerrando();
/** ¿El acto se cierra con una película filmada en el mundo? */
export const hayCierre = (acto: number) => (acto === 3 ? tres.hayCierre() : acto === 2 ? dos.hayCierre() : uno.hayCierre(acto));
/** Arranca cuando el jefe ya terminó de caer. `despues`: lo de siempre al volver al juego. */
export const empezarCierre = (j: Juego, cae: Monstruo | null, despues: () => void, acto = 1) => (acto === 3 ? tres : acto === 2 ? dos : uno).empezarCierre(j, cae, despues);
export const pasoCierre = (j: Juego, dt: number): boolean => (tres.cerrando() ? tres : dos.cerrando() ? dos : uno).pasoCierre(j, dt);
/** Desde el Libro (`cinematica`): si ese acto tiene una que se vuelve a ver filmada en el mundo, la corre y dice que sí. Las demás van por la de siempre. */
export const repasaCierre = (j: Juego, acto: number, despues: () => void): boolean => { if (acto !== 3 || !(globalThis as any).__acto3d || !tres.puedeRepasar()) return false; tres.repasaCierre(j, despues); return true; };
export const cartelVivo = () => uno.cartelVivo() || dos.cartelVivo() || tres.cartelVivo();
export const cartelActo = (dt: number, en: boolean) => { uno.cartelActo(dt, en); dos.cartelActo(dt, en); tres.cartelActo(dt, en); };
/** (para las pruebas: `__cierre3d.estado()` contesta por la que esté corriendo, sea la del acto 1 o la del 2) */
{ const G = globalThis as any, q = G.__cierre3d; if (q) { const e = q.estado; q.estado = () => G.__cierre3?.estado() ?? G.__cierre2?.estado() ?? e(); } }
