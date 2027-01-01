// El sonido de cada lugar (23 dic 2026, Rick: "lluvia, sonidos e iluminación", "llevarlo a AAA todo"). Tres cosas que un juego de verdad tiene y este no tenía:
//  · el fondo de cada tierra, grabado y en los dos lados (viento, cueva, selva, mar, abismo...), con su propio eco (mezcla.ts);
//  · lo que suena desde donde está: la fogata a la derecha, el río que se acerca, el portal que zumba, el mar que rompe;
//  · lo suelto, de vez en cuando y de algún lado: un cuervo, una cadena, un trueno lejos, algo que gruñe antes de verte.
// La lluvia va por capas y sigue a las ráfagas que mueven las gotas (render/lluvia.ts). Todo baja en plena pelea. `__sonidoViejo` vuelve al ambiente de antes.
import type { Juego, Monstruo } from '../juego/mundo';
import { ZONAS } from '../mundo/actos';
import { objetoMeta } from '../motor/assets';
import { aguaEn } from '../render/suelo_vivo';
import { lumbreDe, lumbreViva } from '../render/lumbre_viva';
import { pisoBajo } from '../mundo/pisos_familia';
import { viento } from '../render/lluvia';
import { vozMonstruo, sonidosDeZona } from '../juego/voces';
import { hayBucle, bancoVivo } from './banco';
import { Sonido } from './sonido';
import { limpiarBucles, type Fondo } from './mezcla';

const G = globalThis as any, R = Math.random, lim = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
/** `base`: [bucle, volumen, corte de agudos, tono]. `suelto`: [efecto, cuánto pesa]. `cada`: entre cuántos segundos sale algo. `agua`: cómo suena el agua de cerca. */
interface Lugar { eco: string; base: [string, number, number?, number?][]; suelto: [string, number][]; cada: [number, number]; agua?: 'rio' | 'mar' | null }
const L = (eco: string, base: Lugar['base'], suelto: Lugar['suelto'], cada: [number, number], agua: Lugar['agua'] = null): Lugar => ({ eco, base, suelto, cada, agua });
const TEMA: Record<string, Lugar> = {
  paramo: L('abierto', [['viento', 1.25]], [['s_cuervo', 3], ['s_rafaga', 3], ['s_campana_lejos', 1], ['s_lobo', 1.3], ['s_madera', 1], ['s_hojas', 1.6], ['s_gemido', 0.6]], [5, 13], 'rio'),
  cementerio: L('abierto', [['viento', 1.2], ['noche', 0.45]], [['s_cuervo', 3], ['s_campana_lejos', 2], ['s_gemido', 1], ['s_lobo', 1.2], ['s_madera', 1], ['s_hojas', 1.4], ['s_coro', 0.5], ['s_rafaga', 2]], [5, 13], 'rio'),
  cueva: L('cueva', [['cueva', 1.25]], [['s_gota', 5], ['s_piedritas', 2.4], ['s_gemido', 0.7], ['s_respiro', 0.6]], [2.6, 7]),
  mina: L('mina', [['cueva', 1.05, 5200]], [['s_madera', 3], ['s_piedritas', 3], ['s_martillo', 1.1], ['s_gota', 2.4], ['s_cadena', 1.2], ['s_gemido', 0.4]], [3, 8]),
  cripta: L('cripta', [['cripta', 1.2]], [['s_gota', 2.4], ['s_cadena', 1.8], ['s_portazo', 1.5], ['s_gemido', 1], ['s_respiro', 0.9], ['s_coro', 0.5], ['s_piedritas', 1.2]], [4, 10]),
  abadia: L('catedral', [['cripta', 0.75], ['viento', 0.6, 800]], [['s_coro', 2.2], ['s_portazo', 1.6], ['s_cadena', 1.2], ['s_madera', 1.6], ['s_respiro', 0.8], ['s_campana_lejos', 1], ['s_gota', 1]], [4, 11]),
  catacumbas: L('cripta', [['cripta', 1.3]], [['s_gota', 2.6], ['s_gemido', 1.8], ['s_cadena', 1.6], ['s_respiro', 1.2], ['s_piedritas', 1.6], ['s_portazo', 1]], [3.6, 9]),
  desierto: L('abierto', [['viento_arena', 1.3]], [['s_rafaga', 4], ['s_cuervo', 1], ['s_tambor', 0.5], ['s_gemido', 0.6], ['s_piedritas', 0.6]], [5, 13]),
  tumba: L('cripta', [['cripta', 1.0], ['viento_arena', 0.4, 700]], [['s_piedritas', 3], ['s_gemido', 1.2], ['s_respiro', 1.3], ['s_portazo', 1.6], ['s_coro', 0.4]], [4, 10]),
  selva: L('bosque', [['selva', 1.25]], [['s_ave', 3.4], ['s_rana', 2], ['s_bicho', 2.2], ['s_tambor', 1], ['s_madera', 1.4], ['s_hojas', 1.6]], [3, 8], 'rio'),
  templo: L('cripta', [['hondo_mar', 0.75], ['cripta', 0.6]], [['s_gota', 4], ['s_piedritas', 1.6], ['s_tambor', 1.6], ['s_gemido', 1], ['s_portazo', 0.8]], [3, 8]),
  nieve: L('nieve', [['viento_fuerte', 1.3]], [['s_rafaga', 5], ['s_lobo', 2], ['s_hielo', 1.4], ['s_cuervo', 0.6]], [5, 12]),
  hielo: L('cueva', [['viento_hondo', 1.2]], [['s_hielo', 4.5], ['s_gota', 2], ['s_rafaga', 1.5], ['s_gemido', 0.6]], [3.4, 9]),
  infierno: L('abierto', [['lava', 0.95], ['viento_hondo', 0.75]], [['s_grito', 1.8], ['s_gemido', 2], ['s_burbuja', 1], ['s_trueno_lejos', 1.4], ['s_cadena', 0.8], ['s_piedritas', 1]], [4, 11]),
  abismo: L('vacio', [['abismo', 1.4]], [['s_gemido', 3], ['s_respiro', 2], ['s_grito', 0.9], ['s_risa', 0.9], ['s_coro', 0.8]], [5, 12]),
  santuario: L('catedral', [['lava', 0.8], ['cripta', 0.5]], [['s_grito', 1.6], ['s_cadena', 1.6], ['s_gemido', 1.6], ['s_piedritas', 1], ['s_burbuja', 1]], [4, 10]),
  ahogada: L('abierto', [['mar', 1.15], ['viento', 0.6]], [['s_gaviota', 3], ['s_ola', 3], ['s_madera', 1.2], ['s_campana_lejos', 1.2], ['s_rafaga', 1.6]], [4, 10], 'mar'),
  catedral_ahogada: L('catedral', [['hondo_mar', 1.25]], [['s_gota', 4], ['s_cadena', 1.3], ['s_campana_lejos', 1.4], ['s_coro', 1], ['s_burbuja', 1.4], ['s_gemido', 0.8]], [3, 8]),
  celestial: L('vacio', [['cielo', 1.2], ['viento_hondo', 0.45]], [['s_coro', 2.4], ['s_rafaga', 2.4], ['s_piedritas', 1.2], ['s_campana_lejos', 0.6]], [5, 12]),
  celestial_islas: L('vacio', [['cielo', 1.1], ['viento_hondo', 0.65]], [['s_coro', 1.8], ['s_rafaga', 3], ['s_piedritas', 1.6]], [5, 12]),
  celestial_interior: L('catedral', [['cielo', 0.95], ['cripta', 0.3]], [['s_coro', 3], ['s_respiro', 1], ['s_piedritas', 1], ['s_portazo', 0.7]], [5, 12]),
};
const ZONA: Record<string, Partial<Lugar>> = {
  a1_refugio: { base: [['viento', 0.7], ['noche', 0.3]], suelto: [['s_campana_lejos', 1.4], ['s_cuervo', 1.6], ['s_madera', 1.4], ['s_hojas', 1], ['s_lobo', 0.6]], cada: [7, 17] },
  a1_bosque: { eco: 'bosque', base: [['viento', 0.8], ['noche', 0.75]], suelto: [['s_cuervos', 1], ['s_cuervo', 2], ['s_ave', 2.4], ['s_madera', 3], ['s_lobo', 1.6], ['s_hojas', 2.6], ['s_gemido', 1]] },
  a1_guarida1: { base: [['cueva', 1.1], ['carne', 0.35]] }, a1_guarida: { base: [['cueva', 0.9], ['carne', 0.7]], suelto: [['s_gota', 3], ['s_burbuja', 2], ['s_gemido', 1.6], ['s_piedritas', 1.4], ['s_respiro', 1]] },
  a1_pozo: { eco: 'catedral', base: [['cripta', 0.9], ['abismo', 0.6]], suelto: [['s_gemido', 2], ['s_coro', 1.6], ['s_respiro', 1.4], ['s_cadena', 1], ['s_piedritas', 1]] },
  a2_oasis: { base: [['viento_arena', 0.65], ['noche', 0.55]], suelto: [['s_ave', 1.6], ['s_rana', 1.4], ['s_tambor', 0.9], ['s_rafaga', 1.6]], cada: [7, 16], agua: 'rio' },
  a2_escarabajos: { base: [['cueva', 0.9]], suelto: [['s_bicho', 4], ['s_piedritas', 2.4], ['s_gota', 1.4]] }, a2_nombres1: { base: [['cripta', 0.8], ['hondo_mar', 0.5]], suelto: [['s_gota', 5], ['s_respiro', 1.4], ['s_gemido', 1.4], ['s_piedritas', 1.4]] },
  a2_nombres2: { base: [['cripta', 0.6], ['hondo_mar', 0.8]], suelto: [['s_gota', 5], ['s_burbuja', 1.6], ['s_respiro', 1.6], ['s_gemido', 1.6]] }, a2_sol: { eco: 'catedral', suelto: [['s_piedritas', 2.4], ['s_coro', 1.6], ['s_portazo', 1.4], ['s_gemido', 1]] }, a2_tumbas2: { eco: 'catedral' },
  /* (sin tambores sueltos: en la Selva cada tambor dice algo. Y cuando te cazan, los pájaros se callan: selva_vida.ts) */ a3_selva: { suelto: [['s_ave', 3.8], ['s_rana', 1.5], ['s_bicho', 2.6], ['s_madera', 1.1], ['s_hojas', 1.8]], cada: [2.2, 6.5] },
  a3_muelle: { base: [['selva', 0.7], ['pantano', 0.55]], suelto: [['s_ave', 2.4], ['s_rana', 2], ['s_chapuzon', 1.6], ['s_madera', 2], ['s_tambor', 0.8]], cada: [6, 14] },
  a3_hundida1: { base: [['cueva', 0.45]], suelto: [['s_gota', 3], ['s_burbuja', 2.6], ['s_chapuzon', 1.8], ['s_madera', 1.8], ['s_gemido', 0.6], ['s_cadena', 0.5]], cada: [3.4, 8], agua: 'rio' },
  a3_pantano: { base: [['pantano', 1.35]], suelto: [['s_rana', 3], ['s_burbuja', 3.4], ['s_chapuzon', 2], ['s_bicho', 2], ['s_gemido', 1], ['s_ave', 1]], cada: [2.8, 7] },
  a3_inundadas: { suelto: [['s_gota', 6], ['s_chapuzon', 1.4], ['s_burbuja', 1.4], ['s_piedritas', 1.4], ['s_gemido', 0.6]], agua: 'rio' }, a3_nido: { base: [['cueva', 0.75]], suelto: [['s_bicho', 5], ['s_madera', 1.4], ['s_gota', 1.4], ['s_respiro', 1]] },
  a3_templo1: { base: [['cripta', 0.9], ['selva', 0.25, 1200]], suelto: [['s_tambor', 2.6], ['s_piedritas', 1.8], ['s_gota', 2], ['s_gemido', 1]] }, a3_templo2: { eco: 'carne', base: [['carne', 1.35]], suelto: [['s_burbuja', 3.4], ['s_gemido', 2.2], ['s_tambor', 1.4], ['s_respiro', 1.4]], cada: [2.6, 7] },
  a4_fortin: { base: [['viento_fuerte', 0.7]], suelto: [['s_rafaga', 2.4], ['s_lobo', 1.2], ['s_madera', 2], ['s_cuervo', 0.6]], cada: [7, 16] }, a4_glaciar: { base: [['viento_fuerte', 1.1], ['viento_hondo', 0.4]], suelto: [['s_hielo', 4], ['s_rafaga', 3.4], ['s_lobo', 1]] },
  a4_barbaro: { base: [['cripta', 0.9], ['viento_fuerte', 0.4, 520]], suelto: [['s_madera', 2.4], ['s_portazo', 1.6], ['s_respiro', 1.2], ['s_coro', 0.9], ['s_piedritas', 1]] }, a4_hielo2: { eco: 'catedral', base: [['viento_hondo', 1], ['viento_fuerte', 0.3, 600]], suelto: [['s_hielo', 4], ['s_madera', 1.6], ['s_rafaga', 1.4], ['s_gemido', 0.8]] },
  a5_bastion: { base: [['lava', 0.5], ['viento_hondo', 0.6]], cada: [7, 16] }, a5_rio: { base: [['lava', 1.4], ['viento_hondo', 0.5]] }, a5_fragua: { eco: 'metal', base: [['fragua', 1.15], ['lava', 0.45]], suelto: [['s_martillo', 5], ['s_cadena', 2.4], ['s_portazo', 1.2], ['s_grito', 1]], cada: [2.8, 7] },
  a5_santuario1: { eco: 'carne', base: [['carne', 1.1], ['lava', 0.45]], suelto: [['s_gemido', 2.4], ['s_burbuja', 2.4], ['s_grito', 1.4], ['s_respiro', 1.4]] }, a5_santuario2: { base: [['lava', 0.9], ['carne', 0.7]], suelto: [['s_grito', 1.6], ['s_coro', 1.4], ['s_gemido', 1.6], ['s_piedritas', 1.4]] },
  a6_barco: { base: [['mar', 0.8], ['viento', 0.45]], suelto: [['s_madera', 3], ['s_gaviota', 2.4], ['s_ola', 1.6], ['s_campana_lejos', 0.8]], cada: [6, 14] }, a6_barrio1: { base: [['mar', 0.55, 1500], ['viento', 0.55]], suelto: [['s_campana_lejos', 2], ['s_gota', 2], ['s_madera', 1.8], ['s_gaviota', 1], ['s_gemido', 1.2], ['s_portazo', 1]] },
  a6_barrio2: { base: [['mar', 0.5, 1300], ['viento', 0.55]], suelto: [['s_campana_lejos', 3], ['s_coro', 1], ['s_gota', 1.6], ['s_madera', 1.4], ['s_gemido', 1.4]] }, a6_faro: { eco: 'cripta', base: [['mar', 0.6, 750], ['viento_fuerte', 0.45, 1300]], suelto: [['s_madera', 3], ['s_cadena', 1.6], ['s_gota', 2], ['s_rafaga', 1.6]] },
  a7_campamento: { base: [['cielo', 0.8], ['viento_hondo', 0.3]], cada: [8, 18] }, a7_trono: { base: [['cielo', 0.5], ['abismo', 0.6], ['carne', 0.4]], suelto: [['s_coro', 2.4], ['s_respiro', 2], ['s_gemido', 1.6]] },
  zs_sueno: { eco: 'vacio', base: [['abismo', 1.2]], suelto: [['s_coro', 3.4], ['s_campana_lejos', 2], ['s_risa', 1.4], ['s_respiro', 1.4]] },
};
function lugarDe(id: string): Lugar {
  const z: any = ZONAS[id]; const t = TEMA[z?.tema] ?? TEMA.cripta, q = { ...t, ...(ZONA[id] ?? {}) }; if (z?.casa) return { ...q, eco: 'casa', base: [['viento', 0.5, 650]], suelto: [['s_madera', 4], ['s_respiro', 1], ['s_portazo', 1.4], ['s_rafaga', 1.4]], cada: [4, 10], agua: null }; return q;
}
/** Qué eco tiene una zona (para armarlo antes de llegar). */
export const ecoDeZona = (id: string) => lugarDe(id).eco;
// ------------------------------------------------------------------ lo que suena desde un sitio
// (todo lo que arde suena según el tamaño de su llama: el asador, el fogón, los tambores, la torre. Una vela no se oye)
const FUEGO = /fogata|hoguera|columna_fuego|geiser|brasero|antorcha|pira|horno|fragua|forja|caldero|incensario|candelabro_grande|trampa_brasero/; const quietos = new WeakMap<object, { n: number; f: [number, number, number][] }>();
function fuegosDe(z: Juego['zona']) { let q = quietos.get(z); if (q && q.n === z.objetos.length) return q.f; const f: [number, number, number][] = []; for (const o of z.objetos) { const d = lumbreViva() ? lumbreDe(o) : null; if (d) { let a = (d.auto ?? 0) * 25; for (let i = 2; i < d.f.length; i += 5) a += d.f[i] * d.f[i + 1]; if (d.p !== 'vela' && a >= 60) f.push([o.cx, o.cy, lim(0.3 + 0.028 * Math.sqrt(a), 0.45, 1.15)]); } else if (FUEGO.test(o.id + '|' + o.v) && objetoMeta(o.id, o.v)?.luz) f.push([o.cx, o.cy, /fogata|hoguera|pira|horno|fragua|forja/.test(o.id + o.v) ? 1.15 : /antorcha/.test(o.id) ? 0.55 : 0.75]); } quietos.set(z, (q = { n: z.objetos.length, f })); return f; }
const lado = (dx: number, dy: number) => lim((dx - dy) / 11, -0.92, 0.92);
/** Cuánta agua hay cerca y hacia dónde queda (mira la que ya está pintada: el piso vivo). Los charcos de la lluvia y los del piso no cuentan: no corren. */
function aguaCerca(z: Juego['zona'], x: number, y: number, mar: boolean): { k: number; pan: number; d: number } | null {
  const deVerdad = (a: number, b: number) => { const id = a < 0 || b < 0 || a >= z.W || b >= z.H ? null : pisoBajo(z, a, b); return mar ? !id || /agua|mar|orilla|marea/.test(id) : !!id && /arroyo|agua|(^|_)rio|oasis|laguna|canal/.test(id); };
  let s = 0, sx = 0, sy = 0, m = 99; for (const r of [0, 1.6, 3.4, 5.6, 8.4]) for (let a = 0; a < (r ? 12 : 1); a++) { const dx = Math.cos((a * Math.PI) / 6) * r, dy = Math.sin((a * Math.PI) / 6) * r; if (!aguaEn(x + dx, y + dy) || !deVerdad(x + dx, y + dy)) continue; const w = 1 / (1 + r * 0.55); s += w; sx += dx * w; sy += dy * w; m = Math.min(m, r); }
  return s ? { k: Math.min(1, (s / 7) * (m < 2 ? 1.15 : 1)), pan: lado(sx / s, sy / s), d: m } : null;
}
// ------------------------------------------------------------------ cada cuadro
let zona = '', q: Lugar | null = null, tFondo = 0, tSuelto = 6, tOcio = 5, tOla = 3, pelea = 0, agua: ReturnType<typeof aguaCerca> = null, listo = false, ultSuelto = '', apagado = true;
const elige = (l: [string, number][]) => { let s = 0; for (const [id, w] of l) if (id !== ultSuelto) s += w; let r = R() * s; for (const [id, w] of l) { if (id === ultSuelto) continue; r -= w; if (r <= 0) return id; } return l[0][0]; };
/** Fondos que pone otra parte del juego (la tormenta de arena, el agua que sube): se mezclan con el de la tierra mientras estén. Se quitan con `null`. */
const EXTRA = new Map<string, Fondo[]>();
export function fondoExtra(quien: string, l: Fondo[] | null) { if (l && l.length) EXTRA.set(quien, l); else EXTRA.delete(quien); }
/** `k`: 1 jugando, menos con un panel o la pausa. */
export function entorno(j: Juego, dt: number, k = 1) {
  if (!bancoVivo()) return; const z = j.zona, h = j.heroe; if (!h) return; dt = Math.min(dt, 0.1);
  if (z.id !== zona || !q) { zona = z.id; q = lugarDe(z.id); tFondo = 0; tSuelto = 3 + R() * 4; listo = false; agua = null; Sonido.preparar(sonidosDeZona(j)); setTimeout(limpiarBucles, 6000); }
  apagado = false; tFondo -= dt; if (tFondo <= 0) {
    tFondo = 0.16; if (!hayBucle(q.base[0][0])) return; if (!listo) { listo = true; Sonido.lugar(q.eco); Sonido.ambiente('nada'); }
    let n = 0; for (const m of j.monstruos) if (!m.muerto && !m.dueno && m.estado === 'perseguir' && Math.abs(m.x - h.x) + Math.abs(m.y - h.y) < 14) n++; pelea += ((n ? Math.min(1, 0.4 + n * 0.12) : 0) - pelea) * 0.12; const baja = (1 - 0.38 * pelea) * k * (h.muerto ? 0.25 : 1);
    const l: Fondo[] = q.base.map(([id, v, corte, tono], i) => ({ k: 'base' + i, id, v: v * baja * (/viento/.test(id) ? 0.75 + 0.5 * viento.r : 1), corte, tono }));
    const llueve = !!z.lluvia && !(ZONAS[z.id] as any)?.casa; if (llueve) { const r = viento.r; l.push({ k: 'lluvia', id: 'lluvia', v: 1.05 * baja * (0.8 + 0.35 * r), corte: q.eco === 'bosque' ? 7000 : undefined }, { k: 'lluvia2', id: 'lluvia_fuerte', v: 1.0 * baja * Math.max(0, r * 1.25 - 0.18) }, { k: 'gotas', id: 'lluvia_piedra', v: 0.62 * baja }); for (const f of l) if (/^base/.test(f.k)) f.v *= 0.7; }
    { let b: [number, number, number] | null = null, m = 0; for (const f of fuegosDe(z)) { const d = Math.hypot(f[0] + 0.5 - h.x, f[1] + 0.5 - h.y); if (d > 13) continue; const v = f[2] / (1 + (d * d) / 11); if (v > m) { m = v; b = f; } } if (b) { const dx = b[0] + 0.5 - h.x, dy = b[1] + 0.5 - h.y, d = Math.hypot(dx, dy); l.push({ k: 'fuego', id: 'fuego', v: m * 1.5 * baja * (llueve ? 0.8 : 1), pan: lado(dx, dy) * Math.min(1, d / 2.5), corte: 14000 - Math.min(11000, d * 950) }); } }
    if (q.agua) { agua = aguaCerca(z, h.x, h.y, q.agua === 'mar'); if (agua) l.push({ k: 'agua', id: q.agua === 'mar' ? 'mar' : 'rio', v: agua.k * (q.agua === 'mar' ? 1.2 : 1.25) * baja, pan: agua.pan * Math.min(1, agua.d / 3), corte: 15000 - Math.min(12000, agua.d * 1300), tono: q.agua === 'mar' ? 1.06 : 1 }); }
    { let m = 0, bx = 0, by = 0; const ve = (x: number, y: number, s: number) => { const d = Math.hypot(x - h.x, y - h.y), v = s / (1 + (d * d) / 9); if (d < 10 && v > m) { m = v; bx = x - h.x; by = y - h.y; } }; for (const s of z.salidas as any[]) ve(s.x, s.y, 0.6); const p = j.portal; if (p) { if (z.tipo === 'pueblo') { if (z.entradas.portal) ve(z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1, 0.95); } else if ((j as any).portalZona === z.id) ve(p.x, p.y, 0.95); } if (m > 0.02) l.push({ k: 'portal', id: 'portal', v: m * 1.1 * k, pan: lado(bx, by), corte: 5200 }); }
    for (const e of EXTRA.values()) for (const f of e) if (f.v > 0.004) l.push({ ...f, v: f.v * baja });
    if ((globalThis as any).__callaSelva) for (const f of l) if (f.id === 'selva') f.v *= 0.28;
    { const c = (globalThis as any).__callaManglar as number | undefined; if (c) for (const f of l) f.v *= 1 - c * (/lluvia/.test(f.id) ? 0.74 : 0.95); } /* (guion_manglar.ts: cuando ella está encima se calla todo, hasta la lluvia) */
    Sonido.fondo(l);
  }
  if (!listo || k < 0.9 || h.muerto) return;
  tSuelto -= dt * (1 - 0.75 * pelea); if (tSuelto <= 0) { tSuelto = q.cada[0] + R() * (q.cada[1] - q.cada[0]); const id = elige(q.suelto); ultSuelto = id; if ((globalThis as any).__callaSelva && /ave|rana|bicho/.test(id)) return; const cerca = /gota|burbuja|hojas|bicho|chapuzon|piedritas/.test(id), d = cerca ? 0.1 + R() * 0.45 : 0.2 + R() * 0.6; Sonido.efecto(id, { pan: (R() < 0.5 ? -1 : 1) * (0.25 + R() * 0.7), dist: d * 0.6, vol: (0.65 + R() * 0.45) * (1 - 0.5 * pelea), tono: 0.92 + R() * 0.16 }); }
  if (q.agua === 'mar' && agua && agua.d < 7) { tOla -= dt; if (tOla <= 0) { tOla = 4 + R() * 6; Sonido.efecto('s_ola', { pan: agua.pan, dist: Math.min(0.7, agua.d / 14), vol: 0.75 * (1 - 0.4 * pelea) }); } }
  tOcio -= dt; if (tOcio <= 0) { tOcio = 3.5 + R() * 6; const l: Monstruo[] = []; for (const m of j.monstruos) if (!m.muerto && !m.dueno && (m.estado === 'dormido' || m.estado === 'deambular')) { const d = Math.hypot(m.x - h.x, m.y - h.y); if (d > 5 && d < 17) l.push(m); } if (l.length) vozMonstruo(j, l[Math.floor(R() * l.length)], 'ocio'); }
}
/** Fuera del juego (el menú, una película, el viaje): todo se va apagando. */
export function entornoFuera(seg = 1.4) { if (apagado) return; apagado = true; zona = ''; q = null; Sonido.fondoFuera(seg); }
G.__entorno = () => ({ zona, eco: q?.eco, listo, pelea: +pelea.toFixed(2), agua, tSuelto: +tSuelto.toFixed(1) });
