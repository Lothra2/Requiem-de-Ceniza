// Lo que delataba el taller y los detalles (revisión de Fable, tanda 3, 19 dic 2026). Cada cosa con su bandera y una general:
// `__movil3Viejo` vuelve a todo lo de antes de una vez.
const W_ = () => globalThis as any;
/** ¿Esta parte va como antes? (su bandera propia o la general de la tanda) */
export const viejo3 = (bandera: string): boolean => !!(W_().__movil3Viejo || W_()[bandera]);
/**
 * ¿Se muestran las cosas del taller (el modo A o B, el GPU, los nombres técnicos)? Solo con `?taller` en la dirección, con la bandera
 * `__taller`, o con `__tallerVisible` (lo de antes, todo a la vista, también con `__movil3Viejo`).
 */
export function taller(): boolean {
  const W = W_();
  if (W.__taller || W.__tallerVisible || W.__movil3Viejo) return true;
  try { return typeof location !== 'undefined' && /[?&]taller\b/.test(location.search); } catch { return false; }
}

// ------------------------------------------------------------------ en el táctil, nada de teclas
/**
 * Las líneas de las fichas y las ayudas que hablan del teclado o del ratón (clic derecho, Shift, la rueda, una tecla): en el táctil
 * dicen el gesto (el botón de la ficha que hace eso) o no salen. `__pistasTecladoViejas` lo de antes.
 */
const GESTOS: [RegExp, string | null, string | null][] = [
  [/^(Clic derecho o 1-4 para beber|Right click or 1-4 to drink)$/, 'Se bebe con «Beber» o desde el cinturón', 'Drink it with «Drink» or from the belt'],
  [/^(Clic derecho: abrirlo y fundir|Right click: open it and melt)/, 'Con «Abrir»: ábrelo y funde lo que tiene adentro', 'With «Open»: open it and melt what is inside'],
  [/^(Clic derecho y luego clic en un objeto|Right click, then click an item)/, 'Con «Identificar»: después toca el objeto', 'With «Identify»: then tap the item'],
  [/^(Clic derecho: apuntar y tirarlo|Right click: aim and throw)/, 'Con «Tirar»: apunta y tíralo. En el cinturón se tira al más cercano', 'With «Throw»: aim and throw it. On the belt it goes at the nearest foe'],
  [/^(Clic derecho: lo enciendes|Right click: light it)/, 'Con «Usar»: lo enciendes y reinicias tus habilidades y atributos', 'With «Use»: light it to reset your skills and attributes'],
  [/^(Clic derecho: reinicia|Right click: resets)/, 'Con «Usar»: reinicia tus habilidades y atributos', 'With «Use»: resets your skills and attributes'],
  [/^(Clic derecho: abre un portal|Right click: opens a portal)/, 'Con «Usar»: abre un portal al campamento', 'With «Use»: opens a portal to camp'],
  [/^(Clic derecho: se lo pones a Thor|Right click: put it on Thor)/, 'Llévalo a una casilla de Thor', 'Move it to one of Thor\'s slots'],
  [/^(Clic derecho: vender por|Right click: sell for) (.*)$/, 'Se vende por $2', 'Sells for $2'],
  [/^(Clic para aprender|Click to learn)$/, 'Tócalo otra vez para aprender', 'Tap it again to learn'],
  [/^(Clic para subir un nivel|Click to raise a level)$/, 'Tócalo otra vez para subir un nivel', 'Tap it again to raise a level'],
  [/^(Rueda del ratón: ver más|Mouse wheel: see more)$/, 'Desliza para ver más', 'Swipe to see more'],
  [/^(Clic derecho mueve entre baúl y bolsa|Right click moves between chest and bag)$/, 'Toca un objeto para pasarlo entre baúl y bolsa', 'Tap an item to move it between chest and bag'],
  [/^(Solo un aura activa: ponla en el botón derecho|One active aura: set it on the right button)$/, 'Solo un aura activa: ponla en «Poder»', 'One active aura: set it on «Skill»'],
  [/^(Solo un aura activa a la vez\. Ponla en el botón derecho para encenderla\.|Only one aura active at a time\. Set it on the right button to light it\.)$/, 'Solo un aura activa a la vez. Ponla en «Poder» para encenderla.', 'Only one aura active at a time. Set it on «Skill» to light it.'],
  // lo que solo es una tecla o un clic sin otra forma en el dedo (la ficha ya trae su botón): no sale
  [/^(Clic derecho o doble clic|Right click or double click|Shift \+ |Clic derecho: cambiar el tipo|Right click: change the type)/, null, null],
];
/** Una línea para el táctil: la misma, la del gesto, o null si no va. */
export function sinTeclas(s: string, tactil: boolean): string | null {
  if (!tactil || viejo3('__pistasTecladoViejas') || !s) return s;
  for (const [re, es, en] of GESTOS) if (re.test(s)) { const ing = /^(Right|Click|Mouse|Shift|One|Only)/.test(s); const r = ing ? en : es; if (r === null) return null; const m = s.match(re)!; return r.replace('$2', m[2] ?? ''); }
  // (lo que queda con una tecla entre paréntesis al final: «Libro de Odrán (J)»)
  return s.replace(/\s*\((J|K|H|I|C|T|Q|Tab|Esc)\)$/, '');
}
/** Las líneas de una ficha para el táctil (las que hablan del teclado cambian o salen). */
export function lineasTactil<L extends [string, string]>(ls: L[], tactil: boolean): L[] {
  if (!tactil || viejo3('__pistasTecladoViejas')) return ls;
  const out: L[] = [];
  for (const l of ls) { const s = sinTeclas(l[0], true); if (s === null) continue; out.push((s === l[0] ? l : [s, l[1]]) as L); }
  return out;
}

// ------------------------------------------------------------------ la ficha: cada propiedad una vez
/** La misma línea (el mismo texto) no sale dos veces en una ficha; las vacías (separadores) sí. `__fichaRepetidaVieja` lo de antes. */
export function unaVez<L extends [string, string]>(ls: L[]): L[] {
  if (viejo3('__fichaRepetidaVieja')) return ls;
  const vistas = new Set<string>(), out: L[] = [];
  for (const l of ls) { const k = (l[0] ?? '').trim(); if (k && vistas.has(k)) continue; if (k) vistas.add(k); out.push(l); }
  return out;
}
