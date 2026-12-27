// Lo que cada jefe 3D sabe del juego y lo que le devuelve a la tarjeta (27 dic 2026).
import type { Ambiente, Familia, Llama } from '../../motor/forja/tarjeta';
export interface Entrada { t: number; dt: number; /** lugar en metros del mundo */ x: number; y: number; /** rumbo en grados (0 = x+) */ g: number; acc: string; /** avance de la acción, 0 a 1 */ u: number; ta: number; dur: number; golpeEn: number; fase: number; vida: number; at: { id: string; fase: 'aviso' | 'accion' | 'recupera' | 'ir'; t: number; dur: number } | null; trans: number; vul: number; rodillas: boolean; golpe: { dx: number; dy: number; k: number } | null; muerto: boolean; tm: number; alto: number; hx: number | null; hy: number | null; cine?: boolean; libre?: boolean }
export interface Salida { ab: Ambiente; familias: Familia[]; llamas: Llama[]; furia: number; calor: number; deshace: number; centro: number[]; radio: number; /** alto de la cabeza en metros del mundo */ cima: number; /** a dónde quedó cada cosa que el juego usa */ sitio: Record<string, number[]>; /** lo que le alumbra a la sala: lugar (metros), radio en puntos, color, fuerza y si tiende sombras */ luces: { p: number[]; r: number; c: [number, number, number]; k: number; sombra?: boolean }[] }
/** Un metro del mundo en puntos (una persona de 1,75 mide unos 75 puntos de alto). */
export const PM = 35;
/** De casillas a metros. */
export const AM = 16 / PM;
