// Qué zonas del acto 1 tienen mapa dibujado a mano, y de dónde lo toma la lógica (juego/mundo.ts pregunta por `__plano3d` antes de generar una zona).
import type { DefZona, Zona } from '../../mundo/zona';
import type { Plano } from './plano';
import { guarida1, guarida2, pastor } from './cuevas';
import { cripta } from './criptas';
import { refugio } from './refugio';
import { mina1, mina2 } from './minas';
import { abadia1, abadia2 } from './abadias';
import { cata1, pozo } from './hondo';
import { bosque } from './bosque';
import { camposanto } from './camposanto';
import { paramo } from './paramo';
import { fogata } from './fogata';
import { PLANOS2 } from './acto2';
import { PLANOS3 } from './acto3';
import './poblar3d';
const G = globalThis as any;
export const PLANOS: Record<string, (def: DefZona, semilla: number) => Plano> = { a1_refugio: refugio, a1_paramo: paramo, a1_guarida1: guarida1, a1_guarida: guarida2, a1_pastor: pastor, a1_cripta: cripta, a1_mina1: mina1, a1_mina2: mina2, a1_abadia1: abadia1, a1_abadia2: abadia2, a1_cata1: cata1, a1_pozo: pozo, a1_bosque: bosque, a1_cementerio: camposanto, a0_fogata: fogata, ...PLANOS2, ...(G.__acto3 ? PLANOS3 : {}) }; // (el acto 3 se está levantando: sin `__acto3`, puesto antes de abrir la página, el juego no se entera)
export const planoDe = (z: Zona | null | undefined): Plano | null => ((z as any)?.plano as Plano) ?? null;
/** La zona dibujada, o nada si esa tierra se genera como siempre. */
export function zonaDibujada(def: DefZona, semilla: number): Zona | null { const f = PLANOS[def.id]; if (!f || G.__sinPlanos || (def.id === 'a1_paramo' && G.__paramoChico)) return null; /* (`__paramoChico`: el de la primera entrega, sorteado) */ const p = f(def, semilla), z = p.zona(); if (import.meta.env?.DEV) { const q = f(def, semilla).revisa(); if (q.length) console.warn('plano ' + def.id + ': ' + q.join(' · ')); } return z; }
G.__plano3d = (def: DefZona, semilla: number) => (G.__acto3d ? zonaDibujada(def, semilla) : null);
