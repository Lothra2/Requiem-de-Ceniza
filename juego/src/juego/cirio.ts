// El Cirio del Primer Abad (30 nov 2026): el objeto que reinicia habilidades y atributos y su receta del Relicario de Santa
// Oria. Aparte de reinicio.ts para no meter el mundo en la cadena de importaciones de objetos_d2.ts.
// ------------------------------------------------------------------ el Cirio del Primer Abad (el objeto)
export const CIRIO = 'cirio_abad';
export const esCirio = (o?: { base?: string } | null) => !!o && o.base === CIRIO;
export const esOlvido = (o?: { base?: string } | null) => !!o && (o.base === 'pergamino_olvido' || o.base === CIRIO);
export function crearCirio(nuevoUid: () => number): any {
  return { uid: nuevoUid(), tipo: 'pergamino', base: CIRIO, rareza: 'unico', nombre: ['Cirio del Primer Abad', 'Taper of the First Abbot'], nivel: 1, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w: 1, h: 1, precio: 9000,
    lore: ['Lo encendían los hermanos de Santa Oria la noche antes de los votos, para olvidar quiénes habían sido. Arde una sola vez.', 'The brothers of Santa Oria lit it the night before their vows, to forget who they had been. It burns only once.'] };
}

// ------------------------------------------------------------------ la receta del Relicario
/** Un diamante perfecto, una calavera perfecta y una runa alta (de Thessa en adelante): el Cirio del Primer Abad. */
export const RECETA_CIRIO = { id: 'cirio', nombre: ['El cirio del abad', 'The abbot\'s taper'] as [string, string], que: ['Un diamante perfecto, una calavera perfecta y una runa de Thessa en adelante: el Cirio del Primer Abad (reinicia habilidades y atributos)', 'A perfect diamond, a perfect skull and a rune from Thessa up: the Taper of the First Abbot (resets skills and attributes)'] as [string, string] };
export const RUNA_MIN_CIRIO = 17;
/** Prueba la receta con lo que hay adentro: el cirio, un aviso de que falta algo, o null si no es esta receta. */
export function recetaCirio(dentro: { tipo: string; base: string; cantidad?: number }[], gemas: { id: string; calidad: number }[], runas: { id: string; orden: number }[], uid: () => number):
  { ok: true; receta: string; sale: any[] } | { ok: false; msg: [string, string] } | null {
  if ((globalThis as any).__sinCirio || dentro.length !== 3 || dentro.some((o) => (o.cantidad ?? 1) > 1)) return null;
  const gs = dentro.filter((o) => o.tipo === 'gema'), rs = dentro.filter((o) => o.tipo === 'runa');
  if (gs.length !== 2 || rs.length !== 1) return null;
  const tipos = gs.map((g) => g.base.split('_')[0]).sort().join(',');
  if (tipos !== 'calavera,diamante') return null;
  const perfectas = gs.every((g) => gemas.find((x) => x.id === g.base)?.calidad === 4), runa = runas.find((x) => x.id === rs[0].base);
  if (!perfectas || !runa || runa.orden < RUNA_MIN_CIRIO) return { ok: false, msg: ['La cera se ablanda y no prende. El cirio pide gemas perfectas y una runa más honda.', 'The wax softens and will not catch. The taper asks for perfect gems and a deeper rune.'] };
  return { ok: true, receta: 'cirio', sale: [crearCirio(uid)] };
}
