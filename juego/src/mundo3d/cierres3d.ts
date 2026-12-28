// Qué película cierra cada acto en el mundo en 3D. main.ts solo pregunta acá: el acto 1 es cierre3d.ts, el 2 es cierre_acto2.ts. Un acto nuevo es una fila más.
import type { Juego, Monstruo } from '../juego/mundo';
import * as uno from './cierre3d';
import * as dos from './cierre_acto2';

export const cerrando = () => uno.cerrando() || dos.cerrando();
/** ¿El acto se cierra con una película filmada en el mundo? */
export const hayCierre = (acto: number) => (acto === 2 ? dos.hayCierre() : uno.hayCierre(acto));
/** Arranca cuando el jefe ya terminó de caer. `despues`: lo de siempre al volver al juego. */
export const empezarCierre = (j: Juego, cae: Monstruo | null, despues: () => void, acto = 1) => (acto === 2 ? dos : uno).empezarCierre(j, cae, despues);
export const pasoCierre = (j: Juego, dt: number): boolean => (dos.cerrando() ? dos : uno).pasoCierre(j, dt);
export const cartelVivo = () => uno.cartelVivo() || dos.cartelVivo();
export const cartelActo = (dt: number, en: boolean) => { uno.cartelActo(dt, en); dos.cartelActo(dt, en); };
/** (para las pruebas: `__cierre3d.estado()` contesta por la que esté corriendo, sea la del acto 1 o la del 2) */
{ const G = globalThis as any, q = G.__cierre3d; if (q) { const e = q.estado; q.estado = () => G.__cierre2?.estado() ?? e(); } }
