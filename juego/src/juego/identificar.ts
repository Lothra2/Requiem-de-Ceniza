// Sin identificar (objetos de Diablo 2, 29 nov 2026). Lo raro, lo único, lo legendario y los conjuntos caen al mundo sin
// identificar: se ve la base en el color de su rareza y "Sin identificar", no se leen sus propiedades, no suman al
// ponérselos (solo lo de la base: daño, defensa y requisitos) y se venden barato. Se identifican con un pergamino, con el
// tomo o hablando con el sabio del campamento.
//
// La partida no se toca: el campo es `identificado` (ya existía en el tipo, sin usar) y solo cuenta como sin identificar
// cuando vale `false`. Un objeto guardado de antes no lo trae: está identificado. `__sinIdViejo` vuelve a lo de antes
// (nada cae sin identificar y lo que ya está sin identificar se lee y suma entero).
// Este módulo no importa la interfaz ni el mundo: lo usa heroe.ts para el cálculo de los números.
import { baseDe, type Objeto } from './objetos';

const viejo = () => !!(globalThis as any).__sinIdViejo;
/** Las rarezas que caen sin identificar. */
const RAREZAS_SIN_ID = new Set(['raro', 'unico', 'legendario', 'conjunto']);

/** Si el objeto está sin identificar (solo `identificado === false`; lo viejo sin el campo está identificado). */
export const sinIdentificar = (o?: Objeto | null): boolean => !!o && o.tipo === 'equipo' && o.identificado === false && !viejo();

/** Lo que cae al mundo: si es de una rareza que esconde lo suyo, cae sin identificar. Devuelve el mismo objeto. */
export function marcarSinIdentificar(o: Objeto): Objeto {
  if (viejo() || o.tipo !== 'equipo' || !RAREZAS_SIN_ID.has(o.rareza) || o.identificado !== undefined) return o;
  // (las armas del arsenal de Thor y las legendarias de misión no caen al mundo: solo lo que pasa por `soltar`)
  o.identificado = false;
  return o;
}

/** Identifica: borra el campo (queda como un objeto de siempre). Devuelve true si estaba sin identificar. */
export function identificar(o: Objeto): boolean {
  if (o.identificado !== false) return false;
  delete o.identificado;
  return true;
}

/**
 * Lo que de verdad da un objeto puesto: sin identificar, solo su base (el daño de la base con su piso, la defensa más baja
 * de la base) y nada de sus propiedades, conjunto, elemento vivo ni efecto. Identificado, el objeto tal cual.
 */
export function efectivo<T extends Objeto | undefined>(o: T): T {
  if (!o || !sinIdentificar(o)) return o;
  const b = baseDe(o), k = o.kDano ?? 1;
  return {
    ...o, stats: [], conjunto: undefined, vivo: undefined, efecto: undefined, palabra: undefined,
    dano: b?.dano ? [Math.round(b.dano[0] * k), Math.round(b.dano[1] * k)] : undefined,
    def: b?.def ? b.def[0] : undefined,
  } as T;
}

/** El nombre que se lee: sin identificar, el de la base. */
export function nombreVisto(o: Objeto): [string, string] {
  if (!sinIdentificar(o)) return o.nombre;
  const b = baseDe(o);
  return b ? b.nombre : o.nombre;
}

/** Lo que vale para la tienda: sin identificar, poco más que la base (en Diablo 2 se paga la base). */
export function precioVisto(o: Objeto): number {
  if (!sinIdentificar(o)) return o.precio;
  const b = baseDe(o);
  return Math.max(1, Math.round((b?.precio ?? o.precio) * 1.5 + o.nivel * 2));
}

/** Los renglones de la ficha de un objeto sin identificar, en los dos idiomas (la interfaz elige con `idi`). */
export function lineasSinId(o: Objeto, idi: 0 | 1, color: string, h?: { nivel: number; fue: number; des: number }): [string, string][] {
  const b = baseDe(o), T = (es: string, en: string) => (idi ? en : es), out: [string, string][] = [];
  const e = efectivo(o);
  out.push([(b?.nombre ?? o.nombre)[idi], color]);
  out.push([T('Sin identificar', 'Unidentified'), '#ff4a3a']);
  if (e.dano) out.push([`${b?.dosManos ? T('Daño a dos manos', 'Two-hand damage') : T('Daño', 'Damage')}: ${e.dano[0]} ${T('a', 'to')} ${e.dano[1]}`, '#e8e0d0']);
  if (e.def) out.push([`${T('Defensa', 'Defense')}: ${e.def}`, '#e8e0d0']);
  if (b?.bloqueo) out.push([`${T('Bloqueo', 'Block')}: ${b.bloqueo}%`, '#e8e0d0']);
  if (o.durabMax > 0) out.push([`${T('Durabilidad', 'Durability')}: ${Math.ceil(o.durab)} ${T('de', 'of')} ${o.durabMax}`, o.durab <= 0 ? '#ff4040' : '#e8e0d0']);
  if (b?.req.fue) out.push([`${T('Fuerza necesaria', 'Required Strength')}: ${b.req.fue}`, h && h.fue < b.req.fue ? '#ff4040' : '#e8e0d0']);
  if (b?.req.des) out.push([`${T('Destreza necesaria', 'Required Dexterity')}: ${b.req.des}`, h && h.des < b.req.des ? '#ff4040' : '#e8e0d0']);
  out.push([T('Lo que esconde no se lee: no suma hasta que lo identifiques.', 'What it hides cannot be read: it adds nothing until identified.'), '#a08868']);
  out.push([T('Un pergamino de identificar, el tomo o el sabio del campamento.', 'A scroll of identify, the tome, or the camp\'s sage.'), '#a08868']);
  return out;
}
