// La fila de las descargas (24 dic 2026). Al entrar a la partida por primera vez bajaban a la vez el mundo y todos los sonidos (16 MB), las voces y los ambientes: con la red del teléfono el mundo tardaba el doble
// en abrir. Mientras se abre una zona (main.ts, `irAZona`) lo que no hace falta para verla espera acá, y sale apenas se puede jugar. `__sinFila` lo de antes.
let abierto = true, seguro: ReturnType<typeof setTimeout> | null = null; const esperan: (() => void)[] = [];
/** Lo que no es del mundo espera (a lo sumo 25 s, por si algo falla). */
export function cerrarPaso() { if ((globalThis as any).__sinFila) return; abierto = false; if (seguro) clearTimeout(seguro); seguro = setTimeout(abrirPaso, 25000); }
export function abrirPaso() { abierto = true; if (seguro) { clearTimeout(seguro); seguro = null; } for (const f of esperan.splice(0)) f(); }
/** Se cumple cuando la red ya no es toda del mundo. */
export const paso = (): Promise<void> => (abierto ? Promise.resolve() : new Promise((ok) => { esperan.push(ok); }));
/** Para lo que va detrás de los dibujos en la fila del navegador (Chrome, Safari 17.2 en adelante; los demás lo ignoran). */
export const SIN_APURO = { priority: 'low' } as RequestInit;
