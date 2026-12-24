// Las formas de los objetos para sus íconos pintados (24 dic 2026, Rick: "que las imágenes de los objetos y poderes quiero también queden AAA"): cada forma se pinta UNA vez, con
// colores neutros, y el juego le pone los de cada pieza (ui/oleo_objetos.ts). Aquí solo qué forma es cada ícono: la misma descripción 3D sin colores. La usan el horneador
// (hornear/iconos/objetos.mts) y el juego, así que no toca el DOM.
export const GRIS = '#8d8781', PLANO = '#9a948c', PALIDA = '#c8c8d0';
/** Los materiales neutros de las armas del molde: acero claro (con el de siempre, casi negro, el pintor no veía la hoja), madera, cuero y una gema pálida. Son los que se cambian por los de cada arma. */
export const RAMPA_MOLDE: Record<string, string[]> = {
  cu_molde_acero: ['#1a1d22', '#353b43', '#555d67', '#78818c', '#9ba4ae', '#bcc4cc', '#dadfe4', '#f6f8fa'],
  cu_molde_madera: ['#170d07', '#2c1a0e', '#452a17', '#5f3c22', '#7a5030', '#946642', '#ae7f58', '#c79b75'],
  cu_molde_cuero: ['#120c09', '#241812', '#38271c', '#4e3728', '#654936', '#7d5d46', '#957359', '#af8d71'],
  cu_molde_gema: ['#2c323a', '#4e5660', '#747e8a', '#9ca6b2', '#c2cad4', '#e2e8ee', '#ffffff'],
};
/** De qué es cada arma: el cuerpo de las lisas (las del arsenal, con nivel, son de metal) y el asta o la empuñadura. */
const DE_MADERA = new Set(['arco', 'arco_corto', 'arco_largo', 'baculo', 'gran_baculo', 'ballesta', 'varita']), ASTA = new Set([...DE_MADERA, 'alabarda', 'lanza', 'guadana', 'martillo', 'jabalina', 'tridente', 'lanza_dragon', 'hoz', 'mangual', 'orbe_mano', 'cetro', 'maza']);
export const neutroArma = (a: { tipo: string; nivel?: number }) => ({ mat: DE_MADERA.has(a.tipo) && !a.nivel ? 'cu_molde_madera' : 'cu_molde_acero', mango: ASTA.has(a.tipo) ? 'cu_molde_madera' : 'cu_molde_cuero' });
const JOYA = (p: string) => p === 'anillo' || p === 'amuleto' || p === 'corona';
/** La misma pieza en neutro: tela y cuero grises, metal de acero, gemas claras. Lo que tiene su color propio y nada más (pociones, runas, pergaminos) queda como está. */
export function canonica(d: any): any {
  if (d.arma) { const a = d.arma, c: any = { tipo: a.tipo, ...neutroArma(a) }; if (a.nivel) c.nivel = a.nivel; if (a.gema) c.gema = 'cu_molde_gema'; return { arma: c }; }
  const c: any = {}; for (const k of ['pieza', 'linea', 'nivel', 'variante', 'pelo'] as const) if (d[k] !== undefined) c[k] = d[k];
  if (d.pieza === 'pocion' || d.pieza === 'runa' || d.pieza === 'pergamino' || d.pieza === 'llave' || d.pieza === 'oro' || d.pieza === 'talisman') return c;
  if (d.pieza === 'gema') { if (c.variante !== 'skull') c.variante = /^#/.test(String(c.variante)) ? 'diamond' : c.variante; return c; }
  if (d.color) c.color = GRIS; if (d.ribete) c.ribete = String(d.ribete).startsWith('#') ? PLANO : 'acero'; if (d.tabardo) c.tabardo = GRIS; if (d.gema) c.gema = PALIDA;
  if (d.metal) c.metal = JOYA(d.pieza) ? '#c9c4ba' : 'acero'; // (con metal propio la pieza se arma distinto: el canto y los remaches lo siguen, y la cota ya no lleva sobreveste)
  return c;
}
export const claveForma = (d: any): string => { const c = canonica(d); if (c.arma) return ['arma', c.arma.tipo, c.arma.nivel ?? 0, c.arma.gema ? 'G' : ''].join('_'); return [c.pieza, c.linea ?? '', c.nivel ?? '', String(c.variante ?? '').replace('#', ''), c.pelo ?? '', (c.ribete ? (c.ribete === 'acero' ? 'R' : 'r') : '') + (c.metal ? 'm' : ''), c.tabardo ? 'T' : '', c.gema ? 'G' : ''].join('_'); };
/** Las zonas de la pintura que cambian de color, en el orden en que van escritas en el mapa de cada una (0 es lo que no cambia). */
export const ZONAS = ['nada', 'color', 'ribete', 'tabardo', 'gema', 'metal'] as const;
