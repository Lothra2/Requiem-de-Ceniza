// El piso vivo: de la zona a lo que el pintor necesita (23 dic 2026; sin DOM, lo usan el juego y el laboratorio t4110). Acá se decide qué textura lleva cada
// baldosa, de qué se llena el hueco de una pieza que falta y qué se junta al pie de los muros en cada tierra.
import type { Zona } from '../mundo/zona';
import { ZONAS } from '../mundo/actos';
import type { DatosSuelo, MetaSuelos } from './suelo_pintor';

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
const MURO = /muro|pared|roca_|risco|penasco|macizo|derrumbe|casa_|_casa|torre|catedral|monumento|^mon_(sol|yh|yhuantl|hr|hrim|fr|fragua|ys|ysmeral|es|escalera)_|empalizada|barranco|acantilado|escombro/, NO_MURO = /candel|antorcha|cadena|momia|placa|hornacina_|estandarte|farol|vela/;

export const esMuro = (id: string) => MURO.test(id) && !NO_MURO.test(id), esAlto = (id: string) => ALTO.test(id);
export const claveSuelo = (z: Zona) => `${z.id}:${z.semilla}`;
const ALTO = /columna|pilar|obelisco|monolito|torre|arbol|roble|ceiba|macizo|sarcofago_pie|estatua|coloso/;
export function datosDe(z: Zona, m: MetaSuelos, fuegos: Float32Array = new Float32Array(0)): DatosSuelo {
  const def = ZONAS[z.id] as any, tipos: string[] = [], de = (id: string) => { let i = tipos.indexOf(id); if (i < 0) { i = tipos.length; tipos.push(id); } return i; };
  const { tw, th, W: ZW, H: ZH } = z, NW = tw * 2 + 1, NH = th * 2 + 1, nodos = new Int8Array(NW * NH).fill(-1), h = (x: number, y: number) => { const q = Math.sin(x * 127.1 + y * 311.7 + z.semilla * 0.37) * 43758.5453; return q - Math.floor(q); };
  let liq = -1, liquido: DatosSuelo['liquido'] = '';
  const hayTex = (id: string) => (m.p[id] ? id : 'tierra');
  const PAR = ['par_seco', 'par_tierra', 'par_barro'];
  /** El tipo de la baldosa visto desde una esquina suya (ex, ey: 0, 1 o 0,5 el centro). */
  const tipoDe = (bx: number, by: number, ex: number, ey: number): number => {
    if (bx < 0 || by < 0 || bx >= tw || by >= th) return -1; const p = z.pisos[by * tw + bx];
    if (!p) { if (!z.relleno || !z.rellenoPiso) return -1; for (let y = by * 5; y < by * 5 + 5; y++) for (let x = bx * 5; x < bx * 5 + 5; x++) if (z.relleno[y * ZW + x]) return de(z.rellenoPiso === 'par_suelo' ? 'par_seco' : hayTex(z.rellenoPiso)); return -1; }
    if (p.id === 'par_suelo') { const e = [p.v % 3, Math.floor(p.v / 3) % 3, Math.floor(p.v / 9) % 3, Math.floor(p.v / 27) % 3], q = ex === 0.5 && ey === 0.5 ? e[Math.floor(h(bx, by) * 4)] : ex === 0.5 ? e[(h(bx, by + ey) < 0.5 ? 0 : 1) + (ey ? 2 : 0)] : ey === 0.5 ? e[(ex ? 1 : 0) + (h(bx + ex, by) < 0.5 ? 0 : 2)] : e[(ex ? 1 : 0) + (ey ? 2 : 0)]; return de(PAR[q]); }
    if (p.id === 'agua' || p.id === 'pantano') { liquido = p.id; return (liq = de('~' + p.id)); }
    if (p.id === 'lava' || (p.id === 'lava_grietas' && z.bloq[(by * 5 + 2) * ZW + bx * 5 + 2] === 1)) { liquido = 'lava'; return (liq = de('~lava')); }
    return de(hayTex(p.id));
  };
  for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) {
    const ex = i & 1 ? 0.5 : 0, ey = j & 1 ? 0.5 : 0, bx = i >> 1, by = j >> 1, op: number[] = [];
    if (ex && ey) op.push(tipoDe(bx, by, 0.5, 0.5)); else if (ex) op.push(tipoDe(bx, by - 1, 0.5, 1), tipoDe(bx, by, 0.5, 0)); else if (ey) op.push(tipoDe(bx - 1, by, 1, 0.5), tipoDe(bx, by, 0, 0.5)); else op.push(tipoDe(bx - 1, by - 1, 1, 1), tipoDe(bx, by - 1, 0, 1), tipoDe(bx - 1, by, 1, 0), tipoDe(bx, by, 0, 0));
    const si = op.filter((t) => t >= 0); nodos[j * NW + i] = si.length ? si[Math.floor(h(i * 1.7, j * 2.3) * si.length)] : -1;
  }
  const cel = new Uint8Array(ZW * ZH), muro = new Uint8Array(ZW * ZH);
  for (let y = 0; y < ZH; y++) for (let x = 0; x < ZW; x++) { const o = y * ZW + x, p = z.pisos[Math.floor(y / 5) * tw + Math.floor(x / 5)]; cel[o] = z.relleno?.[o] && !(globalThis as any).__sinRelleno ? 2 : z.hueco?.[o] ? 1 : p ? 0 : 3; if (z.bloq[o] === 1) muro[o] = 2; }
  const tapa = new Uint8Array(ZW * ZH); for (let o = 0; o < cel.length; o++) if (cel[o] === 1 || cel[o] === 3) tapa[o] = 1;
  for (const o of z.objetos) if (esMuro(o.id) || esAlto(o.id)) { const esM = esMuro(o.id); const hw = o.hw ?? 1, hh = o.hh ?? 1, x0 = Math.round(o.cx - (hw - 1) / 2), y0 = Math.round(o.cy - (hh - 1) / 2); for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) if (x >= 0 && y >= 0 && x < ZW && y < ZH && z.bloq[y * ZW + x] === 1) { if (esM) muro[y * ZW + x] = 1; tapa[y * ZW + x] = 1; } }
  const casa = !!def?.casa, mg = MUGRE[z.id.split('~')[0]] && !casa ? MUGRE[z.id.split('~')[0]] : MUGRE[casa ? 'casa' : def?.tema ?? ''] ?? ['tierra', 0.7], mugre = m.p[mg[0]] ? de(mg[0]) : -1;
  const junta: number[] = []; for (let k = 0; k < tipos.length; k++) { const q = JUNTA[tipos[k]]; junta.push(q && m.p[q] ? de(q) : m.p[tipos[k]]?.d ? de('tierra') : -1); }
  return { clave: claveSuelo(z), tw, th, W: ZW, H: ZH, semilla: z.semilla, tipos, nodos, cel, muro, alturas: z.alturas ?? null, relieve: z.tipo === 'mazmorra' ? 0 : z.tipo === 'pueblo' ? 0.6 : 1, mugre, mugreK: mg[1], junta, liq, liquido, isla: !z.relleno || !z.relleno.some((v) => v), fuegos, tapa };
}

