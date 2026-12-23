// El cuerpo que se enciende (23 dic 2026). Pedir una mejora (un grito, un mantra, un elixir, la piel de hierro...) soltaba su efecto alrededor pero al héroe no le pasaba nada. Ahora la
// fuerza le entra al cuerpo: su color le trepa de los pies a la cabeza en un parpadeo y después se enfría de abajo hacia arriba, sobre la pose que tenga en ese momento.
// Una maldición hace lo mismo en violeta. Solo se ve: no cambia nada del juego. `__cuerpoBuffViejo` lo apaga.
import { HABILIDADES } from '../datos/clases';
import type { Juego } from '../juego/mundo';
import { cuerpoEnLuz, hayBestias } from './bestias_luz';
const G = globalThis as any, HAB = new Map(HABILIDADES.map((h) => [h.id, h]));
const RAMPA: Record<string, string> = { grito_guerra: 'fuego', piel_hierro: 'viento', canto_remero: 'animas', cuerno_ancestros: 'oro', pacto_herida: 'sangre', armadura_escarcha: 'hielo', armadura_hueso: 'hueso', mantra_piedra: 'chi', cortina_viento: 'viento', grulla: 'viento', loto_dorado: 'oro', palma_serena: 'jade',
  piel_corteza: 'verde', roble_sabio: 'verde', savia_bosque: 'verde', caceria_salvaje: 'animas', elixir: 'sangre', tonico_hierro: 'viento', panacea_negra: 'verde', egida_alba: 'oro', juramento_renovado: 'oro' };
const ELEM: Record<string, string> = { fuego: 'fuego', frio: 'hielo', rayo: 'azul', luz: 'oro', sombra: 'violeta', veneno: 'verde', sangre: 'sangre', fisico: 'chi' };
const SUBE = 0.24, BAJA = 0.42; let vistos = new Set<string>(), duenno: object | null = null, t0 = -99, rampa = 'oro';
/** Una vez por cuadro: ¿entró una mejora nueva? */
export function seguirCuerpoBuff(j: Juego) {
  const h = j.heroe as any, b = h.buffs ?? {}; if (duenno !== h) { duenno = h; vistos = new Set(Object.keys(b)); t0 = -99; return; } if (t0 > j.t) t0 = -99;
  for (const k in b) if (!vistos.has(k)) { vistos.add(k); if (/^forma_/.test(k) || b[k]?.t < 1.2) continue; const mal = /^mal_/.test(k), r = mal ? 'violeta' : RAMPA[k] ?? (HAB.has(k) ? ELEM[HAB.get(k)!.elem as string] : null); if (r && j.t - t0 > 0.3) { t0 = j.t; rampa = r; } } if (vistos.size) for (const k of vistos) if (!(k in b)) vistos.delete(k);
}
/** Encima del cuerpo ya pintado del héroe. */
export function pintarCuerpoBuff(ctx: CanvasRenderingContext2D, j: Juego, q: any, px: number, py: number, esc: number) {
  const t = j.t - t0; if (t < 0 || t >= SUBE + BAJA || G.__cuerpoBuffViejo || !hayBestias()) return; const s = t < SUBE; cuerpoEnLuz(ctx, q, px, py, esc, s ? t / SUBE : (t - SUBE) / BAJA, !s, j.t, rampa);
}
