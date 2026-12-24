// Las formas de los objetos para sus íconos pintados (24 dic 2026, Rick: "que las imágenes de los objetos y poderes quiero también queden AAA"): cada forma se pinta UNA vez, con
// colores neutros, y el juego le pone los de cada pieza (ui/oleo_objetos.ts). Aquí solo qué forma es cada ícono: la misma descripción 3D sin colores. La usan el horneador
// (hornear/iconos/objetos.mts) y el juego, así que no toca el DOM.
const GRIS = '#8d8781', PLANO = '#9a948c';
/** La misma pieza en neutro: tela y cuero grises, metal de acero, gemas claras. Lo que tiene su color propio y nada más (pociones, runas, pergaminos) queda como está. */
export function canonica(d: any): any {
  if (d.arma) { const a = d.arma, c: any = { tipo: a.tipo, mat: 'cu_placa', mango: 'cu_cuero' }; if (a.nivel) c.nivel = a.nivel; if (a.gema) c.gema = '#c8c8d0'; return { arma: c }; }
  const c: any = {}; for (const k of ['pieza', 'linea', 'nivel', 'variante', 'pelo'] as const) if (d[k] !== undefined) c[k] = d[k];
  if (d.pieza === 'pocion' || d.pieza === 'runa' || d.pieza === 'pergamino' || d.pieza === 'llave' || d.pieza === 'oro' || d.pieza === 'talisman') return c;
  if (d.pieza === 'gema') { if (c.variante !== 'skull') c.variante = /^#/.test(String(c.variante)) ? 'diamond' : c.variante; return c; }
  if (d.color) c.color = GRIS; if (d.ribete) c.ribete = String(d.ribete).startsWith('#') ? PLANO : 'acero'; if (d.tabardo) c.tabardo = GRIS; if (d.gema) c.gema = '#c8c8d0';
  if (d.metal && (d.pieza === 'anillo' || d.pieza === 'amuleto')) c.metal = '#c9c4ba';
  return c;
}
export const claveForma = (d: any): string => { const c = canonica(d); if (c.arma) return ['arma', c.arma.tipo, c.arma.nivel ?? 0, c.arma.gema ? 'G' : ''].join('_'); return [c.pieza, c.linea ?? '', c.nivel ?? '', String(c.variante ?? '').replace('#', ''), c.pelo ?? '', c.ribete ? (c.ribete === 'acero' ? 'R' : 'r') : '', c.tabardo ? 'T' : '', c.gema ? 'G' : ''].join('_'); };
