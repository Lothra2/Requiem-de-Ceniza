// La prueba de movimiento (rama `movimiento`): se publica aparte en /prueba/ y no toca la partida de verdad.
// - La partida: toda clave `marca.*` de localStorage se lee y se escribe como `prueba.marca.*`. La primera vez se copia la
//   partida de verdad a esas claves (la de verdad no se vuelve a escribir desde aquí).
// - Las bases de IndexedDB (héroes pintados, muñeco, vigilia...) llevan el prefijo `prueba_`: el caché de la página de
//   siempre no se poda ni se pisa.
// - El modo de animación (Actual, A, B) vive en `prueba.modo` (fuera de la partida).
// Este módulo va primero en main.ts: los demás leen la partida al cargar.
import { unirPartidas } from './nucleo/unir_partidas';
export const PRUEBA: boolean = typeof __PRUEBA__ !== 'undefined' && __PRUEBA__;
export type ModoAnim = 'actual' | 'a' | 'b';

/** (28 dic 2026) El acto 1 en 3D se juega en su propia dirección, con su propia partida: ni la lee ni la toca. */
export const ACTO3D = !!(globalThis as any).__acto3d;
const PRE = ACTO3D ? 'acto1.' : 'prueba.';
/** Borra una clave tal cual, sin el prefijo de esta partida (las copias de la página de antes, si falta lugar para guardar). */
export let quitarCruda: (k: string) => void = (k) => localStorage.removeItem(k);
if (PRUEBA || ACTO3D) {
  const S = Storage.prototype, get = S.getItem, set = S.setItem, rem = S.removeItem; quitarCruda = (k) => rem.call(localStorage, k);
  const cambia = (k: string) => (typeof k === 'string' && k.startsWith('marca.') ? PRE + k : k);
  try {
    if (!ACTO3D && !get.call(localStorage, PRE + 'copiada')) {
      // (los nombres se juntan antes de escribir: en Safari el orden cambia al sumar claves y alguna se podía saltar)
      const ks: string[] = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('marca.')) ks.push(k); }
      for (const k of ks) { const v = get.call(localStorage, k); if (v !== null) set.call(localStorage, PRE + k, v); }
      set.call(localStorage, PRE + 'copiada', String(Date.now()));
    }
  } catch { /* sin almacenamiento */ }
  // (26 dic 2026) la dirección principal abre este mismo juego: los héroes que solo vivían en la partida de la página de antes se suman a esta (no se reemplaza ni se borra nada)
  if (!ACTO3D) try { unirPartidas((k) => get.call(localStorage, k), (k, v) => set.call(localStorage, k, v)); } catch { /* sin almacenamiento */ }
  S.getItem = function (this: Storage, k: string) { return get.call(this, cambia(k)); };
  S.setItem = function (this: Storage, k: string, v: string) { return set.call(this, cambia(k), v); };
  S.removeItem = function (this: Storage, k: string) { return rem.call(this, cambia(k)); };
  const abrir = IDBFactory.prototype.open;
  IDBFactory.prototype.open = function (this: IDBFactory, n: string, v?: number) { return abrir.call(this, (ACTO3D ? 'acto1_' : 'prueba_') + modoAnim() + '_' + n, v as number); } as typeof abrir;
}

/** El modo de animación elegido en Opciones (en la página de siempre, siempre 'actual'). `?modo=a` en la dirección manda. */
export function modoAnim(): ModoAnim {
  if (ACTO3D) return 'b';
  if (!PRUEBA && !import.meta.env.DEV) return 'actual';
  // (lo que viene en la dirección queda guardado: si el juego recarga solo por una versión nueva, o abre la app instalada, sigue en ese modo)
  // (23 dic 2026: el modo A ya no va, sus atlas salieron de la publicación (79 MB); quien lo tenía pasa al B. Y en /prueba/ sin nada elegido manda el B, que es el juego de ahora)
  const vale = (q: string | null): ModoAnim | null => (q === 'a' ? 'b' : q === 'b' || q === 'actual' ? q : null);
  try { const q = vale(new URLSearchParams(location.search).get('modo')); if (q) { if (PRUEBA) localStorage.setItem(PRE + 'modo', q); return q; } } catch { /* nada */ }
  try { const m = vale(localStorage.getItem(PRE + 'modo')); if (m) return m; } catch { /* nada */ }
  return PRUEBA ? 'b' : 'actual';
}
export function fijarModoAnim(m: ModoAnim) { try { localStorage.setItem(PRE + 'modo', m); } catch { /* nada */ } }

// el motor lee el modo al pintar (mocap.ts); va antes de que se importe nada más
(globalThis as { __modoAnim?: string }).__modoAnim = modoAnim();

// en B el héroe sale entero del modelo horneado: la muerte con intermedios del motor se apaga (si no se mezclaba el cuerpo de
// siempre con el del modelo). El gesto del reposo sí va: es el del 3D (heroe_cuadros.ts, `pedir`)
if ((globalThis as { __modoAnim?: string }).__modoAnim === 'b' && typeof window !== 'undefined') {
  const w = window as unknown as Record<string, boolean>;
  w.__morirSinPrecalentar = true; w.__morirSaltos = true; w.__morirSinArmar = true;
}
