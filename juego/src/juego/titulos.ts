// Los títulos del héroe (30 nov 2026): lo que se gana al vencer a Aun-Saar, el jefe del último acto, en Pesadilla y en
// Infierno, y los propios del héroe de una sola vida. Van junto al nombre en la vigilia, la carta, la ficha del personaje y
// la pista del rosetón del HUD. No se guarda nada: sale de lo que ya está en la partida (dificultad, ciclo, actos hechos y
// `extremo`). `volverAEmpezar` sube la dificultad y vacía los actos hechos, así que "venció el Infierno" es estar en el
// Infierno con el acto 7 hecho o haberlo vuelto a empezar (ciclo 3 o más).
//
// Canon: al héroe nadie le dice hijo ni hija; los títulos no tienen género. La Marca, la ceniza, la brasa.
import type { DatosHeroe } from './heroe';

export interface Titulo { id: 'brasa_fria' | 'sin_dueno' | 'una_llama' | 'sin_ceniza'; n: [string, string]; por: [string, string] }
export const TITULOS: Record<Titulo['id'], Titulo> = {
  // Pesadilla: tuvo la brasa en la mano y no lo quemó
  brasa_fria: { id: 'brasa_fria', n: ['Brasa Fría', 'Cold Ember'], por: ['Venció a Aun-Saar en Pesadilla.', 'Defeated Aun-Saar in Nightmare.'] },
  // Infierno: la voz de la Marca cambia de dueño en los actos 6 y 7; después del Infierno no es de nadie
  sin_dueno: { id: 'sin_dueno', n: ['Marca sin Dueño', 'Masterless Mark'], por: ['Venció a Aun-Saar en el Infierno.', 'Defeated Aun-Saar in Hell.'] },
  // una sola vida: llegó al final sin apagarse
  una_llama: { id: 'una_llama', n: ['Una Sola Llama', 'One Flame'], por: ['Venció a Aun-Saar con una sola vida.', 'Defeated Aun-Saar with a single life.'] },
  // una sola vida y el Infierno: ardió hasta el fondo y no dejó ceniza
  sin_ceniza: { id: 'sin_ceniza', n: ['Llama sin Ceniza', 'Ashless Flame'], por: ['Venció a Aun-Saar en el Infierno con una sola vida.', 'Defeated Aun-Saar in Hell with a single life.'] },
};
/** `__titulosViejos`: sin títulos (como antes). */
const apagados = () => !!(globalThis as any).__titulosViejos;

/** Hasta qué dificultad venció al jefe final: -1 ninguna, 0 Normal, 1 Pesadilla, 2 Infierno. */
export function vencioHasta(d: Pick<DatosHeroe, 'dificultad' | 'ciclo' | 'actosHechos'>): number {
  const dif = d.dificultad ?? 0, siete = (d.actosHechos ?? []).includes(7);
  if (dif >= 2) return siete || (d.ciclo ?? 0) >= 3 ? 2 : 1;
  if (dif === 1) return siete ? 1 : 0;
  return siete ? 0 : -1;
}
/** El título que lleva (el más alto que ganó), o null. */
export function tituloDe(d: Pick<DatosHeroe, 'dificultad' | 'ciclo' | 'actosHechos' | 'extremo'>): Titulo | null {
  if (apagados() || !d) return null;
  const v = vencioHasta(d);
  if (d.extremo) return v >= 2 ? TITULOS.sin_ceniza : v >= 0 ? TITULOS.una_llama : null;
  return v >= 2 ? TITULOS.sin_dueno : v >= 1 ? TITULOS.brasa_fria : null;
}
/** El nombre con su título («Aldric, Brasa Fría»), en el idioma `idi` (0 o 1). */
export function nombreConTitulo(d: DatosHeroe, idi: number): string {
  const t = tituloDe(d); return t ? `${d.nombre}, ${t.n[idi]}` : d.nombre;
}
const visto = new WeakMap<object, string>();
/** Anota el título de ahora sin avisar (al entrar a una zona). */
export function notarTitulo(d: DatosHeroe) { visto.set(d, tituloDe(d)?.id ?? ''); }
/** Si ganó un título desde la última vez, lo devuelve (una sola vez). */
export function tituloNuevo(d: DatosHeroe): Titulo | null {
  const t = tituloDe(d), a = visto.get(d);
  visto.set(d, t?.id ?? '');
  return a !== undefined && t && t.id !== a ? t : null;
}
