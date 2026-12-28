// La Abadía de Santa Oria: la Nave del Silencio y el Claustro Profanado.
import type { DefZona } from '../../mundo/zona';
import { Plano } from './plano';

const MUESTRA: [string, string][] = ([
  ['mon_banco', 'izq'], ['mon_banco', 'roto'], ['mue_banco_iglesia', 'entero'], ['mue_banco_iglesia', 'viejo'], ['mue_banco_iglesia', 'roto'], ['mon_altar', 'tela_roja'], ['mon_altar', 'tela_morada'], ['mon_altar', 'profanado'],
  ['mon_pulpito', 'madera'], ['mon_pulpito', 'piedra'], ['mon_pila_bautismal', 'agua'], ['mon_pila_bautismal', 'sangre'], ['mon_campana', 'caida'], ['for2_campana', 'caida'], ['ahg_campana_caida', 'rajada'], ['abi_campana', 'rajada'],
  ['mon_estatua', 'monje'], ['mon_estatua', 'caballero'], ['mon_estatua', 'monje_roto'], ['mon_estatua', 'caballero_roto'], ['ahg_estatua_santo', 'orante'], ['ahg_estatua_santo', 'con_libro'], ['ahg_estatua_santo', 'bendice'], ['ahg_estatua_santo', 'con_llave'],
  ['ahg_estatua_santo', 'decapitado'], ['for_estatua_angel', 'orando'], ['for_estatua_angel', 'espada'], ['for_estatua_angel', 'rota'], ['cri_estatua_guardian', 'espada'], ['cem2_doliente', 'velada'], ['cem2_doliente', 'arrodillada'], ['cem2_doliente', 'monje'],
  ['mis_estatua_doliente', 'marmol'], ['cem_angel', 'intacta'], ['cem2_lapida_angel', 'intacta'], ['cel_estatua_angel', 'llorando'], ['cel_estatua_suplica', 'rodillas'], ['mon_catedra', 'abadia'], ['mon_brasero', 'tripode'], ['mon_brasero', 'pedestal'],
  ['mon_brasero', 'jaula'], ['mon_brasero', 'cuenco_grande'], ['mon_brasero', 'fuego_azul'], ['cri_candelabro', 'tres'], ['cri_candelabro', 'siete'], ['cri_candelabro', 'corona'], ['cri_candelabro', 'caido'], ['cri_candelabro', 'goteado'],
  ['cri_lampara_aceite', 'triple'], ['mue_candelabro', 'hierro'], ['mue_velas', 'grupo'], ['mue_velas', 'derretidas'], ['cem_velas', 'muchas'], ['cem2_velas_tumba', 'altarcito'], ['cem2_velas_tumba', 'farolillos'], ['cri_sarcofago_caballero', 'intacto'],
  ['cri_sarcofago_obispo', 'con_velas'], ['cri_sarcofago_obispo', 'dorado'], ['cem_sarcofago', 'efigie'], ['for2_tumba', 'efigie'], ['cri_sello_suelo', 'roto'], ['cri_lapida_suelo', 'bronce'], ['cri_relicario', 'dorado'], ['cri_crucifijo', 'madera'],
  ['cri_crucifijo', 'invertido'], ['cri_pila_agua', 'agua'], ['cri_atril', 'abierto'], ['cri_estandarte', 'morado'], ['cri_escalera_caracol', 'sube'], ['cri_escalera_caracol', 'baja'], ['cri_escalera_caracol', 'rota'], ['ves_rastro', 'partitura'],
  ['ves_rastro', 'atril'], ['sv_atril', 'abierto'], ['sv_vitral', 'rosa'], ['hor_escritura_sangre', 'palabras'], ['mis_libro_maldito', 'atril'], ['abo_derrumbe', 'traceria'], ['abo_derrumbe', 'pinaculo'], ['abo_derrumbe', 'gargola'],
  ['abo_derrumbe', 'sillares'], ['cat2_columna_derrumbada', 'tambores'], ['cat2_columna_derrumbada', 'capitel'], ['cat2_escombro', 'con_viga'], ['campo_escombros', 'con_vigas'], ['com_urna', 'alta'], ['com_santuario_estela', 'activo'], ['com_pozo_vida', 'lleno'],
  ['mon_tapiz', 'rojo'], ['mon_antorcha', 'izq'], ['cel_candelabro_oro', 'siete'], ['cel_candelabro_oro', 'caido'], ['cri_cuerpo_amortajado', 'con_velas'], ['cri_jaula_colgante', 'con_esqueleto'], ['hor_colgados', 'pies'], ['cem_flores_secas', 'corona'],
  ['mue_estante_libros', 'lleno'], ['mue_estante_libros_y', 'medio'], ['mue_estante_caido', 'libros'], ['mue_atril', 'libro'], ['mue_escritorio', 'pergaminos'], ['mue_mesa_banquete', 'restos'], ['mue_fogon', 'con_olla'], ['mue_catre', 'con_manta'],
  ['mue_armario', 'abierto'], ['mue_repisa_frascos', 'llena'], ['mue_silla', 'respaldo_alto'], ['mue_silla', 'volcada'], ['arb_cipres', 'viejo'], ['campo_pozo', 'roto'], ['cem2_tumba_nino', 'cordero'], ['cem2_cruz_madera', 'con_rosario'],
  ['mue_caldero', 'agua'], ['mue_barril_mesa', 'vela'], ['mis_reliquia', 'oro'], ['cat2_hornacina_velas', 'con_virgen'], ['cri_fresco', 'santo'], ['cri_candelabro_pared', 'tres'], ['par_cadaver', 'campesino'], ['cat2_momias_pared', 'monjes'],
] as [string, string][]);
export function abadia1(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'abadia', '', semilla, { W: 170, H: 135 }); p.sala('A', 8, 8, 150, 118, 0).punto('S', 14, 120); p.salida('a1_cementerio', 'S', 'camino', [1, 0], 4);
  MUESTRA.forEach(([id, v], i) => p.pon(id, v, [16 + (i % 16) * 9, 16 + Math.floor(i / 16) * 11]));
  return p;
}
export function abadia2(def: DefZona, semilla: number): Plano { const p = new Plano(def, 'claustro', '', semilla, { W: 60, H: 60 }); p.sala('A', 8, 8, 40, 40, 0).punto('S', 14, 30); p.salida('a1_abadia1', 'S', 'camino', [1, 0], 4); return p; }
