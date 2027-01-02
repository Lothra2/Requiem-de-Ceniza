// La ficha de cada cuerpo (la escribe quien lo esculpe, `cuerpos/<id>.json`): variantes, luces, peso, marchas y qué clip es cada cosa. Acá se lee en cualquiera de sus formas: un nombre, un objeto o una lista mezclada.
const FICHAS = import.meta.glob('./cuerpos/*.json', { eager: true, import: 'default' }) as Record<string, any>;
export const fichaDe = (id: string): any => ((id === 'cazadora' && (globalThis as any).__sinCazadora3d) || (id === 'templario' && (globalThis as any).__sinTemplario3d) ? undefined : FICHAS['./cuerpos/' + (id === 'thor' && (globalThis as any).__thorViejo ? 'thor_viejo' : id === 'bruja' && (globalThis as any).__brujaFlecos ? 'bruja_viejo' : id === 'nahue' && (globalThis as any).__noviaPrimera ? 'nahue_primera' : id) + '.json']) ?? {}; // (`__thorViejo`: el de antes del 31 de diciembre)
/** Un gesto: el clip, en cuánto se mezcla, cada cuántos segundos sale y cuántas veces seguidas (los bucles). */
export interface Gesto { clip: string; mezcla: number; cada: [number, number]; veces: [number, number]; prob: number }
const lee = (q: any): Gesto => (typeof q === 'string' ? { clip: q, mezcla: 0.3, cada: [7, 16], veces: [1, 2], prob: 1 } : { clip: q.clip, mezcla: q.mezcla ?? 0.3, cada: q.cada ?? [7, 16], veces: q.veces ?? [1, 2], prob: q.prob ?? 1 }), C = new Map<string, Gesto[]>();
/** Los clips de una acción de la ficha. */
export function gestosDe(id: string, accion: string, si: string[] = []): Gesto[] { const k = id + '|' + accion; let l = C.get(k); if (!l) { const a = fichaDe(id).acciones?.[accion] ?? si; C.set(k, (l = (Array.isArray(a) ? a : [a]).map(lee).filter((g) => g.clip))); } return l; }
/** Con qué clip se levanta de un bucle (lo dice la ficha en `sale`; si no, `<clip>_sale`). */
export function saleDe(id: string, clip: string): string { const A = fichaDe(id).acciones ?? {}; for (const k in A) for (const g of Array.isArray(A[k]) ? A[k] : [A[k]]) if (g?.clip === clip && g.sale) return g.sale; return clip + '_sale'; }
