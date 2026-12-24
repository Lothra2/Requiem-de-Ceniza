// De qué está hecho el piso que pisa el héroe: la familia de su baldosa (los pasos suenan a eso y el barro, la nieve o la
// ceniza se le pegan a las botas). Sale del id del piso de la baldosa (z.pisos, 5 x 5 celdas) y del puente si va por
// encima. Nada se guarda.
import type { Zona } from './zona';

export type FamiliaPiso = 'tierra' | 'piedra' | 'madera' | 'nieve' | 'arena' | 'agua' | 'hueso' | 'metal';
export const FAMILIAS_PISO: FamiliaPiso[] = ['tierra', 'piedra', 'madera', 'nieve', 'arena', 'agua', 'hueso', 'metal'];

/**
 * El id de cada piso a su familia, en orden (la primera que calza). Los pisos de cada acto van por su nombre (catálogo en
 * src/engine/gotico/catalogo/*_pisos.ts). Un piso nuevo sin regla cae en `tierra` si se ve blando o en `piedra` (abajo).
 */
const REGLAS: [RegExp, FamiliaPiso][] = [
  // lo que chapotea: el agua, el lodo, el barro mojado y la carne viva
  [/agua|pantano|lodo|barro_orilla|cueva_agua|carne|herida/, 'agua'],
  [/madera|tablas/, 'madera'],
  [/hierro/, 'metal'],
  [/nieve/, 'nieve'],
  [/arena_duna|arena_gris|^arena$/, 'arena'],
  // lo que cruje y se deshace: huesos, ceniza, brasa apagada, el oro reseco y el coral de hueso
  [/hueso|ceniza|tierra_infierno|brasa_viva|a7_sed|pentagrama|coral/, 'hueso'],
  [/pasto|tierra|camino|selva|par_suelo|hojarasca|paja|roida|barro_seco|socavon|^cueva$|quitina|telarana|musgo_oro/, 'tierra'],
  // todo lo duro: lajas, losas, baldosas, adoquines, roca, basalto, mármol, el hielo y las grietas de lava
  [/lajas|losa|baldosa|arenisca|empedrado|ladrillo|arcano|fortaleza|claustro|roca|brasa_caida|escalones|mosaico|veta|basalto|vacio_piedra|adoquin|piedra|plaza|oro_losas|peldanos|relicario|astros|lava|hielo|grieta|escarcha/, 'piedra'],
];
const cache = new Map<string, FamiliaPiso>();
export function familiaPiso(id: string | undefined | null): FamiliaPiso {
  if (!id) return 'piedra';
  let f = cache.get(id);
  if (!f) { f = REGLAS.find((r) => r[0].test(id))?.[1] ?? 'piedra'; cache.set(id, f); }
  return f;
}

/** El id del piso bajo un punto del mundo (en casillas). */
export function pisoBajo(z: Zona, x: number, y: number): string | null {
  const cx = Math.floor(x), cy = Math.floor(y);
  if (cx < 0 || cy < 0 || cx >= z.W || cy >= z.H) return null;
  return z.pisos[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)]?.id ?? null;
}

/** La familia de lo que pisa en (x, y): el puente si va por encima (de tablas o de piedra), si no la baldosa. */
export function familiaEn(z: Zona, x: number, y: number): FamiliaPiso {
  for (const p of z.puentes ?? []) {
    if (Math.abs(y - p.cy) > 1.6 || Math.abs(x - p.cx) > 3.2) continue;
    const o = z.objetos.find((q) => /puente/.test(q.id) && Math.abs(q.cx + 0.5 - p.cx) < 0.6 && Math.abs(q.cy + 0.5 - p.cy) < 0.6);
    return o && /inf2_|piedra/.test(o.id + (o.v ?? '')) ? 'piedra' : 'madera';
  }
  return familiaPiso(pisoBajo(z, x, y));
}
