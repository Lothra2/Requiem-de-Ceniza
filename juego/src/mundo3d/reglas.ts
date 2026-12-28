// Qué piezas del catálogo se dibujan tal cual y cuáles hace el mundo en 3D por su cuenta (hierba, rocas del borde, árboles, charcos, sangre, senderos: todo eso sale del terreno o de su propio taller).
export const VA_SOLO = /^(par_decal|sendero_paso|par_charco_suelo|par_arroyo|dec_escalon|bor_risco|arb_macizo|par_juncos_orilla|dec_planta|gore_|cri_sangre_seca|par_pasto|arb_pasto_alto|arb_juncos|cue_escombros|campo_escombros|mis_ojos|mon_[a-z_]+_quieto|arb_paramo|par_brezo|par_matorral|arb_helecho|arb_flores|tie_escombros|par_roca|campo_roca|par_penasco|par_arbol_ahorcados|arb_arbol_quemado|arb_raices|arb_hongos|gore|arb_tronco_seco|par_cadaver|sed_cuerpo_seco|dec_ruina|hor_empalado|campo_espantapajaros)/;
/** Árboles: dónde van los del taller nuevo (`arboles.ts`). */
export const ARBOL = /^(arb_macizo|arb_paramo|par_arbol_ahorcados|arb_arbol_quemado)$/;
export const ROCA = /^(bor_risco|par_roca|campo_roca|par_penasco)$/;
export const MATA = /^(par_brezo|par_matorral|arb_helecho|dec_planta|arb_flores|par_pasto|arb_pasto_alto|arb_juncos|par_juncos_orilla)$/;
