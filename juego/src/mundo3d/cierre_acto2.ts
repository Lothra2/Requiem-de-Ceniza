// El final del acto 2, filmado en el mundo (khamer lo está escribiendo: mientras no esté, `hayCierre` dice que no y main.ts pasa la película de siempre).
import type { Juego, Monstruo } from '../juego/mundo';
export const cerrando = () => false;
export const hayCierre = () => false;
export function empezarCierre(_j: Juego, _cae: Monstruo | null, despues: () => void) { despues(); }
export function pasoCierre(_j: Juego, _dt: number): boolean { return false; }
export const cartelVivo = () => false;
export function cartelActo(_dt: number, _en: boolean) { /* nada todavía */ }
