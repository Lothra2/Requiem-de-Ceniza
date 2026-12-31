// Lo que el héroe lleva puesto, en 3D. Cada casilla del inventario prende una prenda de la malla (grupos fijos, iguales en todos los héroes) y la tiñe con el color, el metal y el ribete de ESA pieza: lo mismo que dice su ícono.
// Quien decide qué es cada objeto sigue siendo el juego de siempre (`equipoVisual`): acá solo se traduce a grupos y a tintes. Lo que no está en el inventario sale con el traje propio de la clase.
import { equipoVisual, type DatosHeroe } from '../juego/heroe';
import { formaCasco } from '../../../src/engine/gotico/iconos3d';
import { fichaDe } from './fichas';
import { recetaDe, type Receta } from './armas3d';

/** Los grupos de la malla (`parte.g`). Los números son un contrato con quien esculpe (notas/acto1_3d_heroes.md): no se cambian. */
export const GR = {
  pelo: 1, pelo_bajo: 2, propio_torso: 3, piel_torso: 4, tela: 5, camisa: 6, cuero: 7, tachas: 8, malla: 9, placas: 10, tabardo: 11, hueso: 12, puas: 13, pieles: 14, capa: 15, propio_piernas: 16, calzas: 17, quijotes: 18,
  propio_manos: 19, piel_manos: 20, manos_cuero: 21, manos_placas: 22, manos_vendas: 23, hombreras: 24, propio_pies: 25, pies_cuero: 26, pies_placas: 27, propio_cinto: 28, cinto_cuero: 29, cinto_placas: 30, cinto_tela: 31,
  capucha: 32, turbante: 33, gorro: 34, nasal: 35, abierto: 36, celada: 37, gran_yelmo: 38, cuernos: 39, mascara: 40, calavera: 41, ciervo: 42, corona: 43, arma: 44, escudo: 45, libro: 46, orbe: 47, talisman: 48, arma_2: 49, arma_3: 50, /** lo que se toma y se suelta con la mano a mitad de un movimiento (el frasco de Lavit): lo prende actores.ts en los clips que dice la ficha (`enMano`) */ frasco: 51,
} as const;
export type Grupo = keyof typeof GR;
/** Las zonas que se tiñen (`parte.a`): casilla x 4 + cuál. Lo de la mano izquierda usa las tres que sobran de la 0. */
export const ZO = { izq: 0, torso: 4, cabeza: 8, manos: 12, pies: 16, cinto: 20, arma: 24, capa: 28 } as const; const PAÑO = 0, OTRO = 1, METAL = 2, RIBETE = 3;

type RGB = [number, number, number]; const hx = (h: string): RGB => { const n = parseInt(h.replace('#', ''), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
/** Los materiales del motor de siempre, en un color (sRGB). */
const MAT: Record<string, string> = {
  cu_tela_azul: '#2f4f9a', cu_tela_roja: '#7a2626', cu_tela_verde: '#2f6a34', cu_tela_morada: '#4a2f62', cu_tela_negra: '#26232a', cu_tela_blanca: '#c8c2b4', cu_tela_parda: '#5a4a36', cu_venda: '#8a7e62', cuerda: '#6a5a40', cu_cuero: '#6b452e', cu_cuero_negro: '#332b27', cu_escama: '#4a5638',
  cu_pelaje: '#6a5238', cu_pelaje_gris: '#77746e', cu_placa: '#8b8f98', cu_placa_pieza: '#8e929a', acero: '#969aa4', cu_malla: '#747a82', hierro: '#63646a', hierro_oxido: '#6a5548', cu_placa_oscura: '#3c3d45', negro: '#33343c', cu_oro: '#c79a3e', cu_oro_pieza: '#c79a3e', cu_oro_blanco: '#dfd2a4', oro: '#c79a3e', bronce: '#93683a', cu_bronce: '#93683a', cu_bronce_pieza: '#93683a',
  cu_bronce_ahogado: '#5b8a78', cu_laton_viejo: '#a0854a', cu_laton: '#ab8d4c', cu_plata_vieja: '#aeb3bb', cu_plata_elfica: '#b9c7c4', cu_hueso: '#cdc09c', madera: '#6e4f33', cu_escama_dragon: '#7b3120', cu_draco: '#5d231a', cu_percebe: '#9a937e', magia: '#7c5cff', fuego: '#ff7a24', hielo: '#8fd0ff', fuego_verde: '#8fe04a', cristal: '#9fd8ff',
};
export const colorDe = (m: string | undefined, si = '#6a5a48'): RGB => { if (!m) return hx(si); if (m.startsWith('#')) return hx(m); const t = /_([0-9a-f]{6})$/.exec(m); return hx(t ? t[1] : MAT[m] ?? si); };
/** Las líneas épicas del motor (placas con su metal, su forro y su adorno). */
const EPICA: Record<string, { hombros?: Grupo; mas?: Grupo[] }> = { escamas: {}, draconica: { mas: ['puas'] }, elfica: {}, demoniaca: { mas: ['puas'] }, celestial: { mas: ['tabardo'] }, ahogada: {} };

export interface Vestido { grupos: number; grupos2: number; tintes: Float32Array; firma: string; /** lo que lleva en la mano, si ya tiene su forma (null: lo de antes, la de su clase) */ arma?: Receta | null }
/** Lo que lleva encima la pieza que es solo aspecto: `traje3d: 'propio'` en el objeto (lo de salida de la clase) o `d.traje3d === 'mio'` (el botón del inventario: se queda con su traje aunque lleve otra cosa). */
const esPropio = (d: any, o: any) => !o || d.traje3d === 'mio' || o.traje3d === 'propio';
export function vestirHeroe(d: DatosHeroe, cuerpo: string): Vestido {
  const q = d as any, L = (d.equipo ?? {}) as any, e = equipoVisual(d) as any, S = new Set<Grupo>(), T = new Float32Array(128), hay = (fichaDe(cuerpo).ropa?.grupos ?? null) as string[] | null;
  const tinta = (casilla: keyof typeof ZO, cual: number, c: RGB | undefined) => { if (!c) return; const i = (ZO[casilla] + cual) * 4; T[i] = c[0]; T[i + 1] = c[1]; T[i + 2] = c[2]; T[i + 3] = 1; };
  // ---- el pecho manda en las piernas y los hombros
  const pecho = e.torso?.tipo as string | undefined, propio = esPropio(q, L.torso);
  if (propio) { S.add('propio_torso').add('propio_piernas').add('piel_torso'); } else {
    const mat = colorDe(e.torso?.mat), epi = e.torso?.linea ?? (/escama_dragon|draco/.test(e.torso?.mat ?? '') ? 'draconica' : /ahogad/.test(e.torso?.mat ?? '') ? 'ahogada' : /elfic/.test(e.torso?.mat ?? '') ? 'elfica' : /oro_blanco/.test(e.torso?.mat ?? '') ? 'celestial' : /oscura|demon/.test(e.torso?.mat ?? '') && e.hombros?.tipo === 'puas' ? 'demoniaca' : '');
    const rib = e.torso?.ribete ?? e.torso?.adorno; let piernas: Grupo = 'calzas';
    if (pecho === 'camisa') S.add('camisa'); else if (pecho === 'tunica' && !/tunica_larga/.test(e.piernas?.tipo ?? '')) S.add('camisa'); else if (pecho === 'tunica' || pecho === 'vestido' || pecho === 'harapos') S.add('tela');
    else if (pecho === 'cuero' || pecho === 'cuero_tachonado') { S.add('cuero'); if (pecho === 'cuero_tachonado') S.add('tachas'); }
    else if (pecho === 'malla') S.add('malla');
    else { const hueso = /hueso/.test(e.torso?.mat ?? ''); if (hueso) { S.add('cuero').add('hueso'); } else S.add('placas'); piernas = 'quijotes'; for (const g of EPICA[epi]?.mas ?? []) S.add(g); }
    S.add(piernas); const metal = pecho === 'malla' || S.has('placas');
    tinta('torso', PAÑO, S.has('hueso') ? colorDe(e.torso?.mat2, '#332b27') : metal ? colorDe(e.torso?.mat2 && !/malla/.test(e.torso.mat2) ? e.torso.mat2 : e.piernas?.mat2 && /tela|cuero/.test(e.piernas.mat2) ? e.piernas.mat2 : '#4a4038') : mat);
    tinta('torso', OTRO, e.tabardo ? colorDe(e.tabardo.mat) : metal ? mat : mat.map((v) => v * 0.7) as RGB); tinta('torso', METAL, metal ? mat : S.has('hueso') ? colorDe('cu_hueso') : colorDe(e.torso?.mat2, '#8a8478')); tinta('torso', RIBETE, colorDe(rib ?? e.tabardo?.borde, metal ? '#8a7a52' : '#8a7a5c')); if (e.tabardo) S.add('tabardo');
    const ho = e.hombros?.tipo as string | undefined; if (ho === 'pieles') { S.add('pieles'); tinta('capa', OTRO, colorDe(e.hombros.mat, '#6a5238')); } else if (ho === 'puas') S.add('hombreras').add('puas'); else if (ho && ho !== 'cuero' && ho !== 'huesos') { S.add('hombreras'); if (!metal) tinta('torso', METAL, colorDe(e.hombros.mat)); }
  }
  if (e.capa && !propio) { S.add('capa'); tinta('capa', PAÑO, colorDe(e.capa.mat)); tinta('capa', RIBETE, colorDe(e.capa.forro, '#8a7a5c')); }
  // ---- manos, pies y cintura (con mangas anchas se le ve el antebrazo; el pantalón va pintado en la zona de los pies)
  if (!propio) { if (esPropio(q, L.manos) || e.manos?.tipo === 'vendas') S.add('piel_manos'); tinta('pies', OTRO, colorDe(e.piernas?.mat && !/placa|malla|oro|bronce|acero|hierro/.test(e.piernas.mat) ? e.piernas.mat : e.piernas?.mat2 && /tela|cuero/.test(e.piernas.mat2) ? e.piernas.mat2 : undefined, '#4a4038')); if (S.has('puas')) S.add('hombreras'); }
  if (esPropio(q, L.manos)) S.add('propio_manos'); else { const m = e.manos ?? {}, t = m.tipo as string; const g: Grupo = t === 'vendas' ? 'manos_vendas' : t === 'guantes' || !t ? 'manos_cuero' : 'manos_placas'; S.add(g); if (g === 'manos_vendas') S.add('piel_manos'); const c = colorDe(m.mat, '#6b452e'); tinta('manos', PAÑO, g === 'manos_placas' ? colorDe('cu_cuero_negro') : c); tinta('manos', METAL, g === 'manos_placas' ? c : colorDe('hierro')); tinta('manos', RIBETE, colorDe(m.ribete, '#8a7a5c')); }
  if (esPropio(q, L.pies)) S.add('propio_pies'); else { const p = e.pies ?? {}, g: Grupo = p.tipo === 'sabatones' ? 'pies_placas' : 'pies_cuero', c = colorDe(p.mat, '#5e3a24'); S.add(g); tinta('pies', PAÑO, g === 'pies_placas' ? colorDe('cu_cuero_negro') : c); tinta('pies', METAL, g === 'pies_placas' ? c : colorDe('hierro')); tinta('pies', RIBETE, colorDe(p.ribete, '#8a7a5c')); }
  if (esPropio(q, L.cinturon)) { if (propio) S.add('propio_cinto'); else { S.add('cinto_cuero'); tinta('cinto', PAÑO, colorDe('cu_cuero_negro')); tinta('cinto', METAL, colorDe('hierro')); } }
  else { const c = e.cinturon ?? {}, tela = /tela/.test(c.mat ?? ''), dura = /placa|malla|bronce|oro|escama|draco|elfic/.test(c.mat ?? '') || (/cuero_negro/.test(c.mat ?? '') && !/hierro|cuero/.test(c.hebilla ?? 'hierro')); S.add(tela ? 'cinto_tela' : dura ? 'cinto_placas' : 'cinto_cuero'); tinta('cinto', PAÑO, colorDe(c.mat, '#332b27')); tinta('cinto', METAL, colorDe(c.hebilla, '#8b8f98')); tinta('cinto', RIBETE, colorDe(c.hebilla, '#8a7a5c')); }
  // ---- la cabeza: el casco cerrado tapa el pelo, el abierto y la capucha dejan ver lo que asoma
  if (esPropio(q, L.cabeza)) S.add('pelo'); else {
    const c = e.cabeza ?? {}, f = (c.icono ? formaCasco(c.icono) : null) ?? (c.tipo === 'corona' ? 'corona' : c.tipo === 'gran_yelmo' ? 'gran_yelmo' : c.tipo === 'yelmo' ? 'celada' : c.tipo === 'calavera' ? 'calavera' : c.tipo === 'capucha' ? 'capucha' : c.tipo === 'mascara' ? 'mascara' : 'nasal') as string;
    const G: Record<string, Grupo[]> = { capucha: ['capucha', 'pelo_bajo'], turbante: ['turbante', 'pelo_bajo'], gorro: ['gorro', 'pelo_bajo'], cofia: ['gorro', 'pelo_bajo'], nasal: ['nasal', 'pelo_bajo'], abierto: ['abierto', 'pelo_bajo'], celada: ['celada'], bacinete: ['celada'], gran_yelmo: ['gran_yelmo'], astado: ['gran_yelmo', 'cuernos'], mascara: ['mascara', 'pelo'], calavera: ['calavera', 'pelo_bajo'], ciervo: ['calavera', 'ciervo', 'pelo_bajo'], corona: ['corona', 'pelo'] };
    for (const g of G[f] ?? G.nasal) S.add(g); const m = colorDe(c.mat, '#8b8f98'); tinta('cabeza', PAÑO, m); tinta('cabeza', METAL, m); tinta('cabeza', OTRO, colorDe('cu_cuero_negro')); tinta('cabeza', RIBETE, colorDe(c.mat2 ?? c.icono?.ribete, /tela|cuero/.test(c.mat ?? '') ? '#8a7a5c' : '#a0854a'));
  }
  // ---- lo de las manos: el arma de la clase con la madera, el metal y la gema de la que lleva, y lo de la izquierda
  const suya = recetaDe(L.arma, cuerpo, L.izq); if (!suya || (suya.fam === 'vacia' && cuerpo !== 'arcanista')) S.add('arma'); /* (lo que lleva en la mano es lo que equipó, también con su traje puesto: armas3d.ts) */ { const o = L.arma, a = e.arma ?? {}; if (o && q.traje3d !== 'mio' && /unico|legendario|conjunto|raro/.test(o.rareza ?? '')) { if (a.mango) tinta('arma', PAÑO, colorDe(a.mango)); if (a.mat && !/madera/.test(a.mat)) tinta('arma', METAL, colorDe(a.mat)); if (a.gema) tinta('arma', RIBETE, colorDe(a.gema)); } if (!suya && (a.tipo === 'garras' || a.tipo === 'cestus')) S.add('arma_2'); }
  if (L.izq && q.traje3d !== 'mio') { const i = e.izq ?? {}, t = String(i.tipo ?? ''); if (suya?.izq) { /* (el escudo que lleva: armas3d_astas.ts) */ } else if (/escudo|rodela/.test(t) && t !== 'escudo_calavera') { S.add('escudo'); tinta('izq', 1, colorDe(i.mat, '#7a5a36')); tinta('izq', 2, colorDe(i.mat2, '#8b8f98')); tinta('izq', 3, colorDe(i.mat2, '#8b8f98')); } else if (t === 'libro') { S.add('libro'); tinta('izq', 1, colorDe(i.mat, '#5a2416')); tinta('izq', 2, colorDe(i.mat2, '#a0854a')); } else if (t === 'orbe') { S.add('orbe'); tinta('izq', 3, colorDe('magia')); } else if (t) { S.add('talisman'); tinta('izq', 1, colorDe('cu_hueso')); } }
  // ---- lo que ese cuerpo todavía no tiene esculpido cae a lo propio (nunca queda desnudo)
  if (hay) { const no = (g: Grupo) => !hay.includes(g), cae = (L2: Grupo[], a: Grupo[]) => { if (L2.some((g) => S.has(g) && no(g))) { for (const g of L2) S.delete(g); for (const g of a) S.add(g); } }; cae(['tela', 'camisa', 'cuero', 'tachas', 'malla', 'placas', 'calzas', 'quijotes'], ['propio_torso', 'propio_piernas', 'piel_torso']); cae(['manos_cuero', 'manos_placas', 'manos_vendas'], ['propio_manos']); cae(['pies_cuero', 'pies_placas'], ['propio_pies']); cae(['cinto_cuero', 'cinto_placas', 'cinto_tela'], S.has('propio_torso') ? ['propio_cinto'] : []); cae(['capucha', 'turbante', 'gorro', 'nasal', 'abierto', 'celada', 'gran_yelmo', 'mascara', 'calavera', 'corona', 'pelo_bajo'], ['pelo']); if (S.has('propio_torso')) for (const g of ['tabardo', 'hueso', 'puas', 'pieles', 'hombreras', 'capa'] as Grupo[]) S.delete(g); }
  if (!S.has('propio_torso')) S.add('arma_3'); /* (lo que cuelga de su traje y no se saca nunca: la bandolera y el farol de Lavit, encima de lo que lleve) */
  let a = 1, b = 0; for (const g of S) { const n = GR[g]; if (n > 31) b |= 1 << (n & 31); else a |= 1 << n; }
  return { grupos: a >>> 0, grupos2: b >>> 0, tintes: T, firma: [...S].join() + '|' + Array.from(T, (v) => Math.round(v * 99)).join('') + (suya?.k ?? ''), arma: suya };
}
/** Solo para mirar: un vestido armado a mano por nombres de grupos (`['malla', 'tabardo', 'gran_yelmo']`) y tintes `{ torso: ['#a08050', '#702020', '#909090', '#c0a040'] }`. */
export function vestidoDe(grupos: Grupo[], tintes: Partial<Record<keyof typeof ZO, (string | null)[]>> = {}): Vestido { let a = 1, b = 0; for (const g of grupos) { const n = GR[g]; if (n > 31) b |= 1 << (n & 31); else a |= 1 << n; } const T = new Float32Array(128); for (const k in tintes) (tintes as any)[k].forEach((c: string | null, i: number) => { if (!c) return; const r = hx(c), o = (ZO[k as keyof typeof ZO] + i) * 4; T.set([...r, 1], o); }); return { grupos: a >>> 0, grupos2: b >>> 0, tintes: T, firma: '' }; }
