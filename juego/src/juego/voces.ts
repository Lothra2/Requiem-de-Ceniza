// Las voces de los monstruos y el golpe de cada arma (23 dic 2026, Rick: "todo el audio y efectos de sonido"). Antes un zombi, un lobo y un gigante hacían el mismo gruñido y casi siempre
// callaban. Ahora cada cuerpo tiene su familia (grabaciones: audio/banco.ts), su tono, y cada bicho el suyo propio un poco corrido: avisa cuando te ve, jadea al pegar, se queja, muere, y
// mientras no te vio gruñe solo de vez en cuando. `__vocesViejas` vuelve a lo de antes.
import type { Juego, Monstruo } from './mundo';
import { enBanco } from '../audio/banco';
import { Sonido } from '../audio/sonido';
const G = globalThis as any;
/** Cuerpo: [familia, tono]. */
const FAM: Record<string, [string, number]> = {
  zombi: ['zombi', 1], necrofago: ['zombi', 0.86], penitente: ['hombre', 0.82], esqueleto: ['hueso', 1], esqueleto_arquero: ['hueso', 1.1], ahogado: ['zombi', 0.74], monja_hueca: ['espectro', 1.12], cultista: ['hombre', 0.92], caballero_muerto: ['metal', 0.92],
  jefe_verdugo: ['bruto', 0.82], jefe_abadesa: ['espectro', 0.92], saqueador: ['hombre', 1.02], momia: ['zombi', 0.7], chacal: ['bestia', 1.12], satiro: ['bestia', 0.92], jefe_rey_sin_sombra: ['espectro', 0.72], cazacabezas: ['hombre', 1.1], hombre_cienaga: ['lodo', 0.95], bruja: ['espectro', 1.22],
  diablillo: ['demonio', 1.5], brujo_diablillo: ['demonio', 1.32], jefe_madre_cienaga: ['lodo', 0.66], escarchado: ['zombi', 0.92], espectro: ['espectro', 1], ogro: ['bruto', 0.95], jefe_rey_escarcha: ['bruto', 0.72], carcelero: ['bruto', 1.04], caballero_abismo: ['metal', 0.82], lich: ['espectro', 0.8],
  jefe_ozmaren: ['demonio', 0.62], sacerdote_caido: ['hombre', 0.78], vesperio: ['hombre', 0.92], lobo_sombrio: ['bestia', 1.02], jabali_demonio: ['bestia', 0.68], perro_infernal: ['bestia', 0.86], arana_cueva: ['bicho', 1.22], arana_reina: ['bicho', 0.68], escorpion_gigante: ['bicho', 0.82], gusano_de_arena: ['lodo', 0.58],
  golem_de_piedra: ['bruto', 0.62], gargola: ['alado', 0.76], murcielago_gigante: ['alado', 1.25], demonio_alado: ['demonio', 0.94], dragon_oseo: ['bruto', 0.56], cangrejo_cripta: ['bicho', 0.74], desollado: ['zombi', 1.24], sin_rostro: ['espectro', 0.84], aparecida: ['espectro', 1.16], bandido: ['hombre', 1],
  ballestero_oscuro: ['hombre', 0.9], gigante_helado: ['bruto', 0.78], guardia_corrupto: ['metal', 1.02], segador: ['espectro', 0.74], trol_pantano: ['bruto', 0.88], hechicera_sangre: ['espectro', 1.06], caballero_espectral: ['metal', 0.72], ahogado_campanero: ['zombi', 0.7], angel_sediento: ['alado', 0.86], cangrejo_relicario: ['bicho', 0.72], guardian_halo: ['metal', 0.86], mano_dorada: ['bicho', 0.94], marinero_percebe: ['zombi', 0.84], sacerdote_marea: ['hombre', 0.75], sediento: ['zombi', 1.08], sirena_hueca: ['espectro', 1.2], suplicante_animado: ['bruto', 0.86],
  jefe_campana_ahoga: ['espectro', 0.66], jefe_aun_saar: ['espectro', 0.58],
};
export const familiaVoz = (m: Monstruo): [string, number] => FAM[m.def.sprite] ?? FAM[m.def.id] ?? (m.def.sonido === 'hueso' ? ['hueso', 1] : m.def.sonido === 'metal' ? ['metal', 1] : ['zombi', 1]);
export const vocesNuevas = () => !G.__vocesViejas && !G.__sonidoViejo && enBanco('v_zombi_alerta');
const ID: Record<string, Record<string, string>> = { hueso: { muerte: 'muerte_esqueleto', ataque: '', dolor: '' }, metal: { ataque: '', dolor: '' } };
type Momento = 'alerta' | 'ataque' | 'dolor' | 'muerte' | 'ocio';
const PROB: Record<Momento, number> = { alerta: 1, ataque: 0.42, dolor: 0.34, muerte: 1, ocio: 1 }, ESPERA: Record<Momento, number> = { alerta: 0.22, ataque: 0.5, dolor: 0.38, muerte: 0.05, ocio: 1.6 }, VOL: Record<Momento, number> = { alerta: 0.8, ataque: 0.62, dolor: 0.6, muerte: 0.85, ocio: 0.36 };
const ult: Record<string, number> = {}; const lim = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
/** Dice algo. Devuelve false si no tenía voz para eso (y suena lo de siempre). */
export function vozMonstruo(j: Juego, m: Monstruo, q: Momento, vol = 1): boolean {
  if (!vocesNuevas()) return false; const [f, t0] = familiaVoz(m), que = q === 'ocio' ? 'alerta' : q, id = ID[f]?.[que] ?? `v_${f}_${que}`; if (!id) return true; if (!enBanco(id)) return false;
  if (Math.random() > PROB[q]) return true; const k = q; if (j.t - (ult[k] ?? -9) < ESPERA[q] && j.t >= (ult[k] ?? -9)) return true; const h = j.heroe, d = Math.hypot(m.x - h.x, m.y - h.y); if (d > 24) return true; ult[k] = j.t;
  const n = Number(String((m as any).id ?? 0).replace(/\D/g, '')) || 0, propio = 1 + (((n * 37) % 19) - 9) * 0.011, esc = Math.pow(1 / Math.max(0.6, m.escala ?? 1), 0.45), cal = m.calidad >= 1 ? 0.9 : 1; // (cada bicho con lo suyo, y los grandes y los de élite más graves)
  Sonido.efecto(id, { pan: lim(((m.x - m.y) - (h.x - h.y)) / 14, -1, 1), dist: lim(d / 22, 0, 1), vol: VOL[q] * vol * (m.calidad >= 1 && q !== 'ocio' ? 1.15 : 1), tono: t0 * propio * esc * cal * (q === 'ocio' ? 0.9 : 1) }); return true;
}
/** El arma del héroe corta el aire según lo que pesa: puños y garras, un filo, o algo de dos manos. */
export function tajoHeroe(tipo: string | undefined, dosManos: boolean): [string, number] { if (G.__sonidoViejo) return ['tajo', 1]; const t = tipo ?? ''; if (!t || /garra|puno|puño|guante|vend/.test(t)) return ['tajo_puno', 1]; if (dosManos || /hacha|maza|martillo|mandoble|guadana|alabarda|lanza|baculo|baston|mangual/.test(t)) return ['tajo_pesado', dosManos ? 0.94 : 1.06]; return ['tajo', /daga|cuchillo/.test(t) ? 1.14 : 1]; }
/** Lo que conviene tener listo en esta zona: las voces de sus cuerpos, sus pisos y los del jefe. */
export function sonidosDeZona(j: Juego): string[] {
  const l = new Set<string>(['golpe_carne', 'golpe_critico', 'golpe_hueso', 'golpe_metal', 'tajo', 'tajo_pesado', 'tajo_puno', 'desgarro', 'chapoteo', 'bloqueo', 'p_tierra', 'p_piedra', 'p_agua', 'dolor_heroe', 'pocion', 'oro', 'objeto_cae', 'reventon', 'hueso_cruje']); const f = new Set<string>();
  for (const m of j.monstruos) if (!m.dueno) f.add(familiaVoz(m)[0]); for (const x of f) for (const q of ['alerta', 'ataque', 'dolor', 'muerte']) { const id = ID[x]?.[q] ?? `v_${x}_${q}`; if (id) l.add(id); }
  for (const m of j.monstruos) if (m.def.jefe) { l.add('rugido_jefe'); for (const x of GRUPO_JEFE[m.def.id] ?? []) l.add(x); } return [...l];
}
/** El grupo de sonidos de cada jefe de acto. */
export const GRUPO_JEFE: Record<string, string[]> = {
  abadesa: ['jefe_manto', 'jefe_apaga', 'jefe_rosario_aviso', 'jefe_cuenta', 'jefe_incensario_aviso', 'jefe_incensario', 'jefe_brasas_aviso', 'jefe_brasa_cae', 'jefe_canto', 'jefe_nova', 'jefe_fase', 'jefe_barrido_aviso', 'jefe_barrido', 'jefe_salto_aviso', 'jefe_salto'],
  rey_sin_sombra: ['jefe_cetro_aviso', 'jefe_cetro', 'jefe_sombra_aviso', 'jefe_sombra', 'jefe_hora', 'jefe_hora_cae', 'jefe_oro_quiebra', 'jefe_fase_rey'],
  madre_cienaga: ['jefe_tambor_aviso', 'jefe_tambor', 'jefe_puesta', 'jefe_huevo_cae', 'jefe_huevo_rompe', 'jefe_huevo_nace', 'jefe_escupe', 'jefe_barro_cae', 'jefe_nana', 'jefe_mordida', 'jefe_fase_madre'],
  rey_escarcha: ['jefe_aliento_aviso', 'jefe_aliento', 'jefe_hachazo_aviso', 'jefe_hachazo', 'jefe_hielo_forma', 'jefe_quiebre_aviso', 'jefe_quiebre', 'jefe_arrodilla', 'jefe_fase_hjaldur'],
  campana_ahoga: ['jefe_ola_aviso', 'jefe_ola', 'jefe_ancla_aviso', 'jefe_ancla', 'jefe_cadena', 'jefe_ahogo', 'jefe_bolsa_vuelve', 'jefe_tanido_aviso', 'jefe_tanido', 'jefe_fase_campana'],
  aun_saar: ['jefe_halos_aviso', 'jefe_halos', 'jefe_dedo_aviso', 'jefe_dedo', 'jefe_escalera_aviso', 'jefe_losa', 'jefe_trago_aviso', 'jefe_trago', 'jefe_copa_vuelca', 'jefe_fase_aun', 'jefe_dios_arma', 'jefe_dios_cae', 'golpe_marmol'],
  senor_demonio: ['jefe_bebe', 'jefe_aliento_oz_aviso', 'jefe_aliento_oz', 'jefe_martillo_aviso', 'jefe_martillo', 'jefe_grieta', 'jefe_sed_aviso', 'jefe_sed', 'jefe_fase_ozmaren'],
};
