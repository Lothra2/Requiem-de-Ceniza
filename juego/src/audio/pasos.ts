// Los pasos del héroe según el piso (héroe vivo, 29 nov 2026). La tabla de familia a sonido: hoy cada familia se sintetiza
// (PASO_SINT en audio/sonido.ts), y para cambiarla por grabaciones alcanza con poner sus archivos en `archivos` (rutas de
// juego/public, por ejemplo 'sonidos/pasos/piedra_1.ogg'): sale uno al azar en cada paso, con el tono y el volumen corridos
// un poco. Mientras un archivo baja, suena la síntesis. `vol` iguala lo fuerte de cada familia.
import type { FamiliaPiso } from '../mundo/pisos_familia';
import { Sonido } from './sonido';

export interface SonidoPaso {
  /** La síntesis de respaldo (una clave de PASO_SINT). */
  sintesis: FamiliaPiso;
  /** Grabaciones de esta familia (vacío: solo síntesis). */
  archivos: string[];
  /** Volumen propio de la familia (1 lo de siempre). */
  vol: number;
}

export const PASOS: Record<FamiliaPiso, SonidoPaso> = {
  tierra: { sintesis: 'tierra', archivos: [], vol: 1 },
  piedra: { sintesis: 'piedra', archivos: [], vol: 0.9 },
  madera: { sintesis: 'madera', archivos: [], vol: 0.85 },
  nieve: { sintesis: 'nieve', archivos: [], vol: 1 },
  arena: { sintesis: 'arena', archivos: [], vol: 1.1 },
  agua: { sintesis: 'agua', archivos: [], vol: 0.85 },
  hueso: { sintesis: 'hueso', archivos: [], vol: 0.9 },
  metal: { sintesis: 'metal', archivos: [], vol: 0.7 },
};

/** Suena una pisada de esa familia. `k` la fuerza (1 caminando), `eco` bajo tierra (0 a 1). */
export function sonarPaso(fam: FamiliaPiso, o: { vol: number; k?: number; eco?: number; pan?: number; tono?: number }) {
  const s = PASOS[fam] ?? PASOS.tierra, base = (window as any).__pasosBase as string | undefined;
  Sonido.paso(s.sintesis, { ...o, vol: o.vol * s.vol, archivos: s.archivos.map((a) => (base ?? '') + a) });
}
