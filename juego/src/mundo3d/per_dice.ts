// Lo que dice el personaje: los dos renglones de números, y qué te da un punto más en cada cirio. Las cuentas son las de siempre (`calcular`, en juego/heroe.ts, y `aguanteMax`): se hacen con un punto más y se comparan, así nunca mienten.
import { calcular, type Calc, type DatosHeroe } from '../juego/heroe';
import type { Juego } from '../juego/mundo';
import { aguanteDe, aguanteMax } from '../juego/aguante';
import { baseDe, colorObj, type Objeto } from '../juego/objetos';
import { T as TX, TT } from '../ui/comun';
import { APAGADO, BAJA, HUESO, ORO, SUBE, type Dicho } from './inv_lasca';
import { ATR, type Atr } from './per_cirios';

export const NOMBRE: Record<Atr, [string, string]> = { fue: ['Fuerza', 'Strength'], des: ['Destreza', 'Dexterity'], vit: ['Vitalidad', 'Vitality'], ene: ['Energía', 'Energy'] };
/** Qué es cada uno, en una línea: lo dice quien ya lo usó. */
const QUE: Record<Atr, [string, string]> = { fue: ['El golpe, y el hierro que cargas.', 'The blow, and the iron you bear.'], des: ['Acertar, y que ellos no acierten.', 'To hit true, and not be hit.'], vit: ['La sangre que te queda, y el aire.', 'The blood you have left, and breath.'], ene: ['Lo que la Marca presta, y cobra.', 'What the Mark lends, and collects.'] };
/** Un renglón: qué es, cuánto vale ahora y de qué color van sus cifras (los `id` de la piedra). */
export interface Fila { id: string; n: [string, string]; c: number; v: (c: Calc, j: Juego, max: boolean) => string }
const pct = (n: number) => `${Math.round(n)}%`, mas = (n: number) => `${n > 0 ? '+' : ''}${Math.round(n)}%`;
/** La columna de lo que pegas y la de lo que aguantas. Los colores de las cuatro resistencias son los del inventario. */
export const FILAS: [Fila[], Fila[]] = [[
  { id: 'dano', n: ['Daño', 'Damage'], c: 60, v: (c) => `${c.dano[0]}-${c.dano[1]}` }, { id: 'pre', n: ['Precisión', 'Accuracy'], c: 61, v: (c) => String(c.precision) }, { id: 'cri', n: ['Crítico', 'Critical'], c: 62, v: (c) => pct(c.critico) },
  { id: 'rap', n: ['Rapidez', 'Speed'], c: 63, v: (c) => mas(c.vel_ataque) }, { id: 'lan', n: ['Conjuro', 'Casting'], c: 68, v: (c) => mas(c.vel_lanzar) }, { id: 'paso', n: ['Paso', 'Stride'], c: 69, v: (c) => mas(c.vel_mover) }, { id: 'fuego', n: ['Fuego', 'Fire'], c: 64, v: (c) => pct(c.res.fuego) }, { id: 'frio', n: ['Frío', 'Cold'], c: 65, v: (c) => pct(c.res.frio) },
], [
  { id: 'vida', n: ['Vida', 'Life'], c: 75, v: (c, j, m) => (m ? String(c.vidaMax) : `${Math.ceil(j.heroe.vida)}/${c.vidaMax}`) }, { id: 'mana', n: ['Maná', 'Mana'], c: 76, v: (c, j, m) => (m ? String(c.manaMax) : `${Math.floor(j.heroe.mana)}/${c.manaMax}`) }, { id: 'agu', n: ['Aguante', 'Stamina'], c: 77, v: (c, j, m) => { const t = Math.round(70 + j.heroe.d.nivel * 1.2 + c.vit * 0.9); return m ? String(t) : `${Math.round(aguanteDe(j.heroe).v)}/${aguanteMax(j.heroe)}`; } },
  { id: 'def', n: ['Defensa', 'Defense'], c: 78, v: (c) => String(c.def) }, { id: 'blo', n: ['Bloqueo', 'Block'], c: 79, v: (c) => pct(c.bloqueo) }, { id: 'hal', n: ['Hallazgo', 'Magic find'], c: 80, v: (c) => pct(c.hallazgo) }, { id: 'rayo', n: ['Rayo', 'Lightning'], c: 66, v: (c) => pct(c.res.rayo) }, { id: 'veneno', n: ['Veneno', 'Poison'], c: 67, v: (c) => pct(c.res.veneno) },
]];
const TODAS = [...FILAS[0], ...FILAS[1]], bufos = (j: Juego) => { const b: Record<string, number> = {}; for (const q of Object.values(j.heroe.buffs)) for (const [k, v] of Object.entries(q.bonos ?? {})) b[k] = (b[k] ?? 0) + (v as number); return b; };
const con = (j: Juego, k: Atr, n: number): Calc => calcular({ ...j.heroe.d, [k]: (j.heroe.d[k] as number) + n } as DatosHeroe, bufos(j));
export interface Cambio { f: Fila; de: string; a: string }
let guardado: { k: string; L: Cambio[]; n: number } | null = null;
/** Lo que cambia con un punto más, lo que más se siente primero. Si con uno no se mueve nada (la defensa sube cada cuatro), con cuántos sí. */
export function cambios(j: Juego, k: Atr): { L: Cambio[]; n: number } {
  const d = j.heroe.d, cl = `${k}|${ATR.map((q) => d[q]).join()}|${j.heroe.c.fue},${j.heroe.c.des},${j.heroe.c.vit},${j.heroe.c.ene}|${j.heroe.c.dano}|${j.heroe.vidaMax}|${d.nivel}`; if (guardado?.k === cl) return guardado; const c0 = con(j, k, 0); let L: Cambio[] = [], n = 1; for (n of [1, 2, 4]) { const c1 = con(j, k, n); L = TODAS.map((f) => ({ f, de: f.v(c0, j, true), a: f.v(c1, j, true) })).filter((q) => q.de !== q.a); if (L.length) break; } guardado = { k: cl, L, n }; return guardado;
}
/** De lo que llevas en la bolsa, lo que te falta menos para poder ponerte: cuántos puntos y qué es. */
function espera(j: Juego, k: Atr): { o: Objeto; n: number } | null { const d = j.heroe.d, c = j.heroe.c; if (k !== 'fue' && k !== 'des') return null; let m: { o: Objeto; n: number } | null = null; for (const { o } of d.bolsa) { const b = o.tipo === 'equipo' ? baseDe(o) : undefined; if (!b || (b.clase && b.clase !== d.clase)) continue; const red = 1 - (o.stats.find((s) => s[0] === 'reduc_req')?.[1] ?? 0) / 100, f = Math.ceil((b.req[k] ?? 0) * red - c[k]); if (f > 0 && f <= 40 && (!m || f < m.n)) m = { o, n: f }; } return m; }
/** La ficha de un cirio. `tactil`: lo que se puede hacer lo dice el signo de más. */
export function dichoCirio(j: Juego, k: Atr, tactil: boolean): Dicho {
  const d = j.heroe.d, c = j.heroe.c, mio = d[k] as number, pres = c[k] - mio, { L, n } = cambios(j, k), gana: Dicho['gana'] = [], resto: Dicho['resto'] = [], pie: Dicho['pie'] = []; for (const q of L) gana.push([`${TT(q.f.n)}: ${q.a}, ${TX('hoy', 'now')} ${q.de}`, SUBE]); if (!L.length) gana.push([TX('Por ahora no cambia nada más', 'Nothing else changes for now'), APAGADO]);
  resto.push([TT(QUE[k]), HUESO]); if (pres) resto.push([`${mio} ${TX('tuyos', 'yours')}, ${pres > 0 ? '+' : ''}${pres} ${TX('prestados', 'lent')}`, pres > 0 ? '#a9b6f2' : BAJA]); const e = espera(j, k); if (e) resto.push([`${TX('Con', 'With')} ${e.n} ${TX('más te pones', 'more you can wear')}: ${TT(e.o.nombre)}`, colorObj(e.o)]);
  if (!tactil && d.puntosAtrib > 0) pie.push([TX('Clic: sumar. Sostenlo: sigue', 'Click: add. Hold: keep going'), ORO]); return { nombre: [`${TT(NOMBRE[k])} ${c[k]}`, ORO], base: [n === 1 ? TX('Con un punto más', 'With one more point') : `${TX('Con', 'With')} ${n} ${TX('puntos más', 'more points')}`, APAGADO], gana, resto, contra: [], pie };
}
