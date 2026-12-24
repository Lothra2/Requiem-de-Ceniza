// El piso vivo: de la zona a lo que el pintor necesita (23 dic 2026; sin DOM, lo usan el juego y el laboratorio t4110). Acá se decide qué textura lleva cada
// baldosa, de qué se llena el hueco de una pieza que falta y qué se junta al pie de los muros en cada tierra.
import type { Zona } from '../mundo/zona';
import { ZONAS } from '../mundo/actos';
import type { DatosSuelo, MetaSuelos } from './suelo_pintor';
import { PALETAS, type EstiloAgua } from './agua_pintor';
import { cauceDe } from '../mundo/rios';

/** De qué se llena el hueco de una pieza que falta (y la mugre del pie de los muros cuando la zona no dice otra cosa). */
const JUNTA: Record<string, string> = {
  lajas: 'tierra', lajas_musgo: 'tierra', empedrado: 'par_tierra', baldosa_catedral: 'tierra', a1_claustro: 'pasto', a1_brasa_caida: 'tierra', madera: 'tierra', arenisca: 'arena', ladrillo_cloaca: 'tierra', fortaleza: 'tierra', arcano: 'tierra', pentagrama: 'a5_ceniza',
  a2_losa_calle: 'arena', a2_losa_pozo: 'cueva', a2_losa_sol: 'arena', a2_losa_dormidos: 'arena', a2_losa_rey: 'arena', a3_mosaico: 'a3_lodo', a3_escalones: 'a3_lodo', a4_losas_tumulo: 'tierra', a4_tablas_heladas: 'nieve', a5_basalto: 'a5_ceniza', a5_vacio_piedra: 'a5_ceniza', a5_hierro: 'a5_ceniza', a5_brasa_viva: 'a5_ceniza',
  a6_adoquin: 'a6_arena_gris', a6_plaza: 'a6_arena_gris', a6_agua_cripta: 'a6_arena_gris', a6_tablas: 'a6_arena_gris', a6_piedra_faro: 'a6_arena_gris', a7_astros: 'a7_ceniza_marmol', a7_relicario: 'a7_ceniza_marmol', a7_peldanos: 'a7_ceniza_marmol', a7_sed: 'a7_ceniza_marmol', a7_oro_losas: 'a7_ceniza_marmol', a7_losas_ceniza: 'a7_ceniza_marmol',
};
/** Lo que se junta al pie de muros, rocas y árboles: por zona o por tema. */
const MUGRE: Record<string, [string, number]> = {
  paramo: ['pasto_seco', 0.9], cementerio: ['pasto', 0.9], a1_bosque: ['a1_hojarasca', 1], desierto: ['a2_arena_duna', 1], a2_oasis: ['arena', 0.8], selva: ['a3_hojarasca', 1], a3_pantano: ['a3_lodo', 0.9], nieve: ['nieve', 1], infierno: ['a5_ceniza', 1], ahogada: ['a6_arena_gris', 0.9], celestial: ['a7_musgo_oro', 0.9],
  cripta: ['tierra', 0.85], abadia: ['tierra', 0.8], a1_abadia2: ['pasto', 0.9], catacumbas: ['tierra', 0.9], cueva: ['tierra', 0.7], a1_pastor: ['a1_paja', 0.8], mina: ['cueva', 0.8], tumba: ['arena', 1], a2_nombres1: ['cueva', 0.8], a2_nombres2: ['cueva', 0.8], a2_escarabajos: ['arena', 1], a3_nido: ['a3_telarana', 0.8], a3_inundadas: ['cueva', 0.8],
  templo: ['a3_hojarasca', 0.9], a3_templo2: ['a3_carne', 0.9], hielo: ['nieve', 1], a4_barbaro: ['tierra', 0.8], a4_hielo2: ['nieve', 1], santuario: ['a5_ceniza', 0.9], abismo: ['a5_ceniza', 0.6], zs_sueno: ['a5_ceniza', 0.6], catedral_ahogada: ['a6_arena_gris', 0.9], celestial_interior: ['a7_ceniza_marmol', 0.8], celestial_islas: ['a7_ceniza_marmol', 0.5], casa: ['tierra', 0.6],
};
/** El agua de cada zona (las baldosas de agua o pantano y el arroyo): cómo se mueve (0 río, 1 mar, 2 quieta), con qué colores y cuántos puntos queda por debajo de la orilla. */
const AGUA: Record<string, [EstiloAgua, string, number]> = {
  a2_oasis: [2, 'oasis', 2], a6_costa: [1, 'mar', 0], a6_arrecife: [1, 'oasis', 0], a6_barco: [1, 'mar', 0], a6_barrio1: [2, 'mar', 6], a6_barrio2: [2, 'mar', 6], a3_muelle: [2, 'pantano', 3], a6_catedral1: [2, 'cripta', 5], a6_catedral2: [2, 'cripta', 5], a3_pantano: [2, 'pantano', 2], a3_hundida2: [2, 'cueva', 5], a3_templo2: [2, 'pantano', 4],
};
/** Los mundos que terminan en el agua: donde había un borde negro, el mar (o el pantano) sigue hasta perderse en la noche. `__bordeNegro` lo de antes. */
export const MAR: Record<string, 'agua' | 'pantano'> = { a6_costa: 'agua', a6_arrecife: 'agua', a6_barrio1: 'agua', a6_barrio2: 'agua', a6_barco: 'agua', a3_muelle: 'pantano', a3_pantano: 'pantano' };
export const marDe = (id: string): 'agua' | 'pantano' | null => ((globalThis as any).__aguaVieja || (globalThis as any).__bordeNegro || (globalThis as any).__sueloViejo ? null : MAR[id.split('~')[0]] ?? null);
/** Baldosas de más por lado (el mar sigue más allá del mapa). */
const M_MAR = 8;
const MURO = /muro|pared|roca_|risco|penasco|macizo|derrumbe|casa_|_casa|torre|catedral|monumento|^mon_(sol|yh|yhuantl|hr|hrim|fr|fragua|ys|ysmeral|es|escalera)_|empalizada|barranco|acantilado|escombro/, NO_MURO = /candel|antorcha|cadena|momia|placa|hornacina_|estandarte|farol|vela/;

export const esMuro = (id: string) => MURO.test(id) && !NO_MURO.test(id), esAlto = (id: string) => ALTO.test(id);
/** De qué es lo pisado en el sendero de los rincones escondidos de cada mundo (23 dic 2026: antes eran tramos horneados pegados encima, un cierre en el piso). `__senderoPegado` vuelve a ellos. */
const SENDA: Record<string, string> = { a1_paramo: 'tierra', a1_bosque: 'tierra', a1_cementerio: 'tierra', a2_dunas: 'arena', a2_oasis: 'tierra', a2_ruinas: 'a2_losa_calle', a3_selva: 'tierra', a3_pantano: 'tierra', a4_picos: 'a4_escarcha_roca', a4_glaciar: 'a4_nieve_pizarra', a5_llanuras: 'a5_basalto', a5_rio: 'a5_ceniza', a6_costa: 'a6_adoquin', a6_arrecife: 'a6_arena_gris', a6_barrio1: 'lajas_musgo', a6_barrio2: 'lajas_musgo', a7_cielo: 'a7_oro_losas', a7_jardin: 'a7_ceniza_marmol' };
/** En la nieve lo pisado no llega a tierra pelada: asoma a retazos entre la nieve apretada. */
const SENDA_K: Record<string, number> = { a4_picos: 0.8, a4_glaciar: 0.7, a7_jardin: 0.8 };
export const senderoVivo = (z: { id: string }) => !(globalThis as any).__senderoPegado && !!SENDA[z.id.split('~')[0]];
export const claveSuelo = (z: Zona) => `${z.id}:${z.semilla}`;
const ALTO = /columna|pilar|obelisco|monolito|torre|arbol|roble|ceiba|macizo|sarcofago_pie|estatua|coloso/;
export function datosDe(z: Zona, m: MetaSuelos, fuegos: Float32Array = new Float32Array(0), fuegoCol: Uint8Array | null = null): DatosSuelo {
  const def = ZONAS[z.id] as any, tipos: string[] = [], de = (id: string) => { let i = tipos.indexOf(id); if (i < 0) { i = tipos.length; tipos.push(id); } return i; };
  const { tw, th, W: ZW, H: ZH } = z, NW = tw * 2 + 1, NH = th * 2 + 1, nodos = new Int8Array(NW * NH).fill(-1), h = (x: number, y: number) => { const q = Math.sin(x * 127.1 + y * 311.7 + z.semilla * 0.37) * 43758.5453; return q - Math.floor(q); };
  let liq = -1, liquido: DatosSuelo['liquido'] = ''; const mar = marDe(z.id);
  // la lava viva (24 dic 2026, lava_pintor.ts; `__lavaVieja` la de antes): el río sale de sus piezas como el arroyo, y las charcas también
  const lavaV = lavaViva(z), rioL = lavaV ? cauceDe(z) : null, lavaR = !!rioL?.lava, enRio = new Set<number>(); if (lavaV) for (const o of z.objetos) if (LAVA_PIEZA.test(o.id)) enRio.add(Math.floor((o.cy + 0.5) / 5) * tw + Math.floor((o.cx + 0.5) / 5));
  const bajoLava = (() => { const c = new Map<string, number>(); for (const p of z.pisos) if (p && !/^(lava|lava_grietas)$/.test(p.id)) c.set(p.id, (c.get(p.id) ?? 0) + 1); return [...c].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'tierra'; })();
  const hayTex = (id: string) => (m.p[id] ? id : 'tierra');
  const PAR = ['par_seco', 'par_tierra', 'par_barro'];
  /** El tipo de la baldosa visto desde una esquina suya (ex, ey: 0, 1 o 0,5 el centro). */
  const tipoDe = (bx: number, by: number, ex: number, ey: number): number => {
    if (bx < 0 || by < 0 || bx >= tw || by >= th) return -1; const p = z.pisos[by * tw + bx];
    if (!p) { if (mar) { liquido = mar; return (liq = de('~' + mar)); } if (!z.relleno || !z.rellenoPiso) return -1; for (let y = by * 5; y < by * 5 + 5; y++) for (let x = bx * 5; x < bx * 5 + 5; x++) if (z.relleno[y * ZW + x]) return de(z.rellenoPiso === 'par_suelo' ? 'par_seco' : hayTex(z.rellenoPiso)); return -1; }
    if (p.id === 'par_suelo') { const e = [p.v % 3, Math.floor(p.v / 3) % 3, Math.floor(p.v / 9) % 3, Math.floor(p.v / 27) % 3], q = ex === 0.5 && ey === 0.5 ? e[Math.floor(h(bx, by) * 4)] : ex === 0.5 ? e[(h(bx, by + ey) < 0.5 ? 0 : 1) + (ey ? 2 : 0)] : ey === 0.5 ? e[(ex ? 1 : 0) + (h(bx + ex, by) < 0.5 ? 0 : 2)] : e[(ex ? 1 : 0) + (ey ? 2 : 0)]; return de(PAR[q]); }
    if (p.id === 'agua' || p.id === 'pantano') { liquido = p.id; return (liq = de('~' + p.id)); }
    if (p.id === 'lava' || (p.id === 'lava_grietas' && z.bloq[(by * 5 + 2) * ZW + bx * 5 + 2] === 1)) {
      if (lavaR) return de(hayTex(bajoLava)); // (con el cauce de lava viva la baldosa del río es la piedra de al lado: el río se abre en ella)
      if (lavaV && p.id === 'lava_grietas' && !enRio.has(by * tw + bx)) return de(p.id); // (una columna parada en la piedra agrietada no la vuelve un pozo)
      liquido = 'lava'; return (liq = de('~lava'));
    }
    return de(hayTex(p.id));
  };
  for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) {
    const ex = i & 1 ? 0.5 : 0, ey = j & 1 ? 0.5 : 0, bx = i >> 1, by = j >> 1, op: number[] = [];
    if (ex && ey) op.push(tipoDe(bx, by, 0.5, 0.5)); else if (ex) op.push(tipoDe(bx, by - 1, 0.5, 1), tipoDe(bx, by, 0.5, 0)); else if (ey) op.push(tipoDe(bx - 1, by, 1, 0.5), tipoDe(bx, by, 0, 0.5)); else op.push(tipoDe(bx - 1, by - 1, 1, 1), tipoDe(bx, by - 1, 0, 1), tipoDe(bx - 1, by, 1, 0), tipoDe(bx, by, 0, 0));
    const si = op.filter((t) => t >= 0); nodos[j * NW + i] = si.length ? si[Math.floor(h(i * 1.7, j * 2.3) * si.length)] : -1;
  }
  // el arroyo: no hay baldosa de agua, el cauce sale de sus piezas (que con el piso nuevo ya no se dibujan) y se abre entre los pisos
  const viva = !(globalThis as any).__aguaVieja, rio0 = viva && liq < 0 ? cauceDe(z) : null, rio = rio0 && (!rio0.lava || lavaR) ? rio0 : null; if (rio?.lava) { liquido = 'lava'; liq = de('~lava'); } else if (rio) { liquido = 'rio'; liq = de('~rio'); if (m.p.par_barro) de('par_barro'); }
  const charcas = lavaV ? charcasDe(z) : null; if (charcas && liq < 0) { liquido = 'lava'; liq = de('~lava'); }
  const ag = lavaV && (liquido as string) === 'lava' ? ([rio ? 0 : 2, 'lava', 6] as [EstiloAgua, string, number]) : rio ? ([0, 'arroyo', 4] as [EstiloAgua, string, number]) : AGUA[z.id.split('~')[0]] ?? ([2, (liquido as string) === 'pantano' ? 'pantano' : 'mar', 3] as [EstiloAgua, string, number]);
  const cel = new Uint8Array(ZW * ZH), muro = new Uint8Array(ZW * ZH);
  for (let y = 0; y < ZH; y++) for (let x = 0; x < ZW; x++) { const o = y * ZW + x, p = z.pisos[Math.floor(y / 5) * tw + Math.floor(x / 5)]; cel[o] = z.relleno?.[o] && !(globalThis as any).__sinRelleno ? 2 : z.hueco?.[o] ? 1 : p ? 0 : 3; if (z.bloq[o] === 1) muro[o] = 2; }
  const tapa = new Uint8Array(ZW * ZH); for (let o = 0; o < cel.length; o++) if (cel[o] === 1 || cel[o] === 3) tapa[o] = 1;
  for (const o of z.objetos) if (esMuro(o.id) || esAlto(o.id)) { const esM = esMuro(o.id); const hw = o.hw ?? 1, hh = o.hh ?? 1, x0 = Math.round(o.cx - (hw - 1) / 2), y0 = Math.round(o.cy - (hh - 1) / 2); for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) if (x >= 0 && y >= 0 && x < ZW && y < ZH && z.bloq[y * ZW + x] === 1) { if (esM) muro[y * ZW + x] = 1; tapa[y * ZW + x] = 1; } }
  const casa = !!def?.casa, mg = MUGRE[z.id.split('~')[0]] && !casa ? MUGRE[z.id.split('~')[0]] : MUGRE[casa ? 'casa' : def?.tema ?? ''] ?? ['tierra', 0.7], mugre = m.p[mg[0]] ? de(mg[0]) : -1;
  const pasos = senderoVivo(z) ? z.objetos.filter((o) => o.id === 'sendero_paso' && !/piedras/.test(o.v)) : [], ts = SENDA[z.id.split('~')[0]], sendaT = pasos.length > 1 && m.p[ts] ? de(ts) : -1, senda = sendaT >= 0 ? Float32Array.from(pasos.flatMap((o) => [o.cx + 0.5, o.cy + 0.5])) : null;
  const junta: number[] = []; for (let k = 0; k < tipos.length; k++) { const q = JUNTA[tipos[k]]; junta.push(q && m.p[q] ? de(q) : m.p[tipos[k]]?.d ? de('tierra') : -1); }
  const d: DatosSuelo = { clave: claveSuelo(z), tw, th, W: ZW, H: ZH, semilla: z.semilla, tipos, nodos, cel, muro, alturas: z.alturas ?? null, relieve: z.tipo === 'mazmorra' ? 0 : z.tipo === 'pueblo' ? 0.6 : 1, mugre, mugreK: mg[1], junta, liq, liquido, viva, lavaViva: lavaV, charcas: (liquido as string) === 'lava' ? charcas : null, aguaEst: ag[0], aguaPal: PALETAS.indexOf(ag[1]), cara: ag[2], cauce: rio?.pts ?? null, puentes: rio?.puentes ?? null, fuegoCol, isla: !mar && (!z.relleno || !z.relleno.some((v) => v)), fuegos, tapa, senda, sendaT, sendaK: SENDA_K[z.id.split('~')[0]] ?? 0.94, mx: 0, moja: (z as any).lluvia && z.tipo !== 'mazmorra' && !casa && !(globalThis as any).__lluviaVieja ? 1 : 0 };
  return mar ? conMar(d) : d;
}
/** ¿La lava de la zona se pinta viva en el piso? (los tramos del río y las charcas horneadas ya no se dibujan) */
export const lavaViva = (z: Zona) => !(globalThis as any).__lavaVieja && !(globalThis as any).__aguaVieja && !(globalThis as any).__sueloViejo && !marDe(z.id);
export const LAVA_PIEZA = /^inf2_(rio_lava|charca_lava)$/;
/** Las charcas de lava de la zona: medio (u, v), radio y azar. Nunca más grandes que las celdas que bloquean. */
function charcasDe(z: Zona): Float32Array | null {
  const q: number[] = []; for (const o of z.objetos) if (o.id === 'inf2_charca_lava') q.push((o.cx - (o.hw - 1) / 2 + o.hw / 2) * 16, (o.cy - (o.hh - 1) / 2 + o.hh / 2) * 16, Math.min(o.hw, o.hh) * 8 * (o.v === 'chica' ? 0.86 : 1.04), 1 + ((o.cx * 31 + o.cy * 57) & 1023)); return q.length ? Float32Array.from(q) : null;
}
/** La misma zona con agua alrededor: todos sus campos corridos M_MAR baldosas (el pintor corre las coordenadas igual, `mx`). */
function conMar(d: DatosSuelo): DatosSuelo {
  const M = M_MAR, C = M * 5, tw = d.tw + M * 2, th = d.th + M * 2, W = tw * 5, H = th * 5, NW = tw * 2 + 1, nodos = new Int8Array(NW * (th * 2 + 1)).fill(d.liq), w0 = d.tw * 2 + 1;
  for (let j = 0; j <= d.th * 2; j++) for (let i = 0; i < w0; i++) { const t = d.nodos[j * w0 + i]; if (t >= 0) nodos[(j + M * 2) * NW + i + M * 2] = t; }
  const cel = new Uint8Array(W * H), muro = new Uint8Array(W * H), tapa = new Uint8Array(W * H), alturas = d.alturas ? new Float32Array(W * H) : null;
  for (let y = 0; y < d.H; y++) for (let x = 0; x < d.W; x++) { const a = y * d.W + x, b = (y + C) * W + x + C, v = d.cel[a] === 3; cel[b] = v ? 0 : d.cel[a]; muro[b] = d.muro[a]; tapa[b] = v ? 0 : d.tapa[a]; if (alturas) alturas[b] = d.alturas![a]; }
  const fuegos = d.fuegos.slice(); for (let k = 0; k + 4 < fuegos.length; k += 5) { fuegos[k] += C; fuegos[k + 1] += C; }
  return { ...d, tw, th, W, H, nodos, cel, muro, tapa, alturas, fuegos, senda: d.senda ? d.senda.map((v) => v + C) : null, mx: C };
}

