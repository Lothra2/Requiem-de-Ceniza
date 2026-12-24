// Quiénes son los muertos del mapa y cómo quedaron (lo usa hornear_muertos.cjs).
const X = 'x', Y = 'y', Z = 'z', BOCA_ARRIBA = [[X, -90]], BOCA_ABAJO = [[X, 90]];
/** Brazos y piernas de un tirón: cada valor es adónde apunta el hueso (x a la izquierda del cuerpo, y arriba, z adelante). */
const m = (br, ar, bl, al, mr, pr, ml, pl, pies) => ({ upperarm_r: br, lowerarm_r: ar, upperarm_l: bl, lowerarm_l: al, thigh_r: mr, calf_r: pr, thigh_l: ml, calf_l: pl, ...(pies ? { foot_r: pies[0], foot_l: pies[1] } : {}) });
const POSES = {
  // ---- tendidos boca arriba (la cabeza queda hacia -z y las piernas hacia +z)
  arriba_a: { porte: { tumba: BOCA_ARRIBA, ladeo: 4, mira: 38, cabeza: -6, apunta: m([-1, -0.12, -0.35], [-0.75, 0.02, -0.7], [0.55, 0.05, 0.85], [-0.75, 0.42, 0.35], [-0.22, 0.02, 1], [-0.1, -0.04, 1], [0.34, 0.5, 0.86], [0.1, -0.62, 0.72], [[-0.75, 0.55, 0.5], [0.2, 0.3, 1]]), piso: 1 } },
  arriba_b: { porte: { tumba: BOCA_ARRIBA, mira: -44, cabeza: -10, apunta: m([-0.85, -0.05, -0.72], [-0.2, 0.02, -1], [1, -0.1, 0.12], [0.8, 0.02, -0.6], [-0.42, 0.02, 1], [-0.3, -0.04, 1], [0.32, 0.02, 1], [0.52, -0.04, 0.9], [[-0.8, 0.5, 0.5], [0.85, 0.45, 0.4]]), piso: 1 } },
  arriba_c: { porte: { tumba: [[X, -90], [Z, 14]], mira: 30, ladeoCab: 12, apunta: m([-0.5, 0.18, 0.95], [0.55, 0.5, 0.62], [0.42, 0.1, 0.95], [-0.62, 0.52, 0.5], [-0.12, 0.02, 1], [-0.2, -0.04, 1], [0.2, 0.05, 1], [0.05, -0.05, 1], [[-0.6, 0.6, 0.5], [0.6, 0.6, 0.5]]), piso: 1 } },
  // ---- boca abajo (la cabeza hacia +z)
  abajo_a: { porte: { tumba: BOCA_ABAJO, mira: 62, cabeza: -22, apunta: m([-0.6, 0.05, 0.95], [-0.05, -0.12, 1], [1, 0, -0.1], [0.7, -0.1, 0.75], [-0.18, 0.02, -1], [-0.1, 0.02, -1], [0.72, 0.04, -0.72], [0.1, 0.02, -1], [[-0.4, 0, -1], [0.5, 0, -0.9]]), piso: 1 } },
  abajo_b: { porte: { tumba: BOCA_ABAJO, mira: -66, cabeza: -18, apunta: m([-0.7, 0.02, -0.75], [-0.4, -0.05, -0.95], [0.75, 0.05, 0.7], [-0.3, -0.12, 1], [-0.4, 0.02, -1], [-0.25, 0.02, -1], [0.2, 0.02, -1], [0.36, 0.02, -1], [[-0.7, 0, -0.8], [0.7, 0, -0.8]]), piso: 1 } },
  // ---- de costado, hecho un ovillo
costado: { porte: { tumba: [[X, -90], [Z, 82]], apunta: { spine_02: [-0.16, 0, -1], spine_03: [-0.34, 0, -0.94], neck_01: [-0.6, -0.04, -0.8], ...m([-0.72, -0.1, 0.5], [-0.62, -0.16, -0.62], [-0.86, 0.05, 0.3], [0.42, 0.02, 0.85], [-0.88, -0.06, 0.46], [0.5, -0.06, 0.85], [-0.6, -0.02, 0.8], [0.62, 0, 0.78], [[-0.55, 0, 0.8], [-0.4, 0, 0.9]]) }, piso: 1 } },
  // ---- sentado contra algo, con la cabeza vencida
  sentado: { porte: { tumba: [[X, -17]], pecho: 13, cuello: 14, cabeza: 26, ladeoCab: 15, apunta: m([-0.35, -0.9, 0.25], [-0.3, -0.62, 0.78], [0.42, -0.9, 0.12], [0.55, -0.72, 0.5], [-0.3, 0.02, 1], [-0.2, -0.12, 1], [0.38, 0.52, 0.86], [0.2, -0.95, 0.34], [[-0.5, 0.7, 0.5], [0.3, 0.05, 1]]), piso: 1 } },
  // ---- de rodillas: la sed (la cabeza al cielo) y el vencido
  rodillas_sed: { porte: { tumba: [[X, 3]], pecho: -16, cuello: -14, cabeza: -34, apunta: m([-0.62, -0.72, 0.42], [-0.35, 0.18, 0.95], [0.62, -0.72, 0.42], [0.35, 0.18, 0.95], [-0.24, -1, 0.12], [-0.1, -0.1, -1], [0.24, -1, 0.12], [0.1, -0.1, -1], [[0, -0.15, -1], [0, -0.15, -1]]), piso: 1 } },
  rodillas_vencido: { porte: { tumba: [[X, 24]], pecho: 26, cuello: 14, cabeza: 24, ladeoCab: -8, apunta: m([-0.3, -0.95, 0.1], [-0.12, -0.95, 0.3], [0.3, -0.95, 0.05], [0.2, -0.95, 0.25], [-0.22, -0.72, 0.72], [-0.1, -0.22, -1], [0.22, -0.72, 0.72], [0.1, -0.22, -1], [[0, -0.15, -1], [0, -0.15, -1]]), piso: 1 } },
  // ---- colgados: de la soga, de los pies, en la cruz y en la estaca
  ahorcado: { porte: { cuello: -4, cabeza: 10, ladeoCab: 38, hombros: -8, apunta: m([-0.12, -1, 0.03], [-0.04, -1, 0.14], [0.12, -1, 0.03], [0.05, -1, 0.12], [-0.05, -1, 0.02], [-0.03, -1, -0.08], [0.05, -1, 0.05], [0.02, -1, -0.03], [[-0.15, -0.95, 0.4], [0.15, -0.95, 0.42]]), piso: 0.01 } },
  de_los_pies: { porte: { tumba: [[Z, 180]], cabeza: -14, apunta: m([0.42, -1, 0.05], [0.2, -1, 0.12], [-0.36, -1, 0.02], [-0.3, -1, 0.1], [0.08, 1, 0.02], [0.03, 1, 0], [-0.08, 1, 0.02], [-0.03, 1, 0], [[0.05, 1, 0.3], [-0.05, 1, 0.3]]), piso: 0.01 } },
  en_la_cruz: { porte: { pecho: 9, cuello: 12, cabeza: 30, ladeoCab: 14, apunta: m([-1, 0.26, -0.04], [-1, 0.2, 0.02], [1, 0.26, -0.04], [1, 0.2, 0.02], [-0.1, -1, 0.26], [0.06, -1, -0.24], [0.02, -1, 0.3], [-0.06, -1, -0.24], [[0, -0.8, 0.6], [0, -0.8, 0.6]]), piso: 0.01 } },
  en_la_estaca: { porte: { tumba: [[X, -98]], pecho: -24, cuello: -20, cabeza: -28, apunta: m([-0.5, -0.9, -0.3], [-0.2, -1, -0.1], [0.55, -0.88, -0.2], [0.25, -1, 0], [-0.24, -0.35, 1], [-0.1, -1, 0.28], [0.26, -0.45, 0.95], [0.1, -1, 0.2], [[0, -0.8, 0.6], [0, -0.8, 0.6]]), piso: 0.01 } },
  // ---- de pie dentro del hielo: el que golpeó hasta el final, el que se abrazó y el que buscaba salir por arriba
  atrapado_a: { porte: { tumba: [[X, 5]], pecho: 4, cabeza: -16, ladeoCab: 8, apunta: m([-0.55, 0.3, 0.8], [-0.12, 0.92, 0.35], [0.62, -0.25, 0.72], [0.3, 0.86, 0.4], [-0.26, -1, 0.3], [-0.14, -1, -0.22], [0.3, -1, -0.12], [0.2, -1, -0.2], [[-0.2, -0.5, 1], [0.25, -0.5, 1]]), piso: 1 } },
  atrapado_b: { porte: { pecho: 14, cuello: 10, cabeza: 24, ladeoCab: -10, apunta: m([-0.42, -0.86, 0.42], [0.86, 0.22, 0.5], [0.42, -0.86, 0.36], [-0.86, 0.1, 0.52], [-0.14, -1, 0.14], [-0.04, -1, -0.16], [0.16, -1, 0.02], [0.02, -1, -0.12], [[-0.1, -0.5, 1], [0.15, -0.5, 1]]), piso: 1 } },
  atrapado_c: { porte: { tumba: [[X, -6]], pecho: -8, cuello: -10, cabeza: -26, apunta: m([-0.42, 0.95, 0.12], [0.02, 1, 0.22], [0.7, -0.62, 0.3], [0.55, -0.3, 0.78], [-0.2, -1, 0.26], [-0.12, -1, -0.24], [0.32, -1, -0.2], [0.24, -1, -0.3], [[-0.1, -0.6, 1], [0.3, -0.7, 0.8]]), piso: 1 } },
};
const TENDIDO = ['arriba_a', 'arriba_b', 'arriba_c', 'abajo_a', 'abajo_b', 'costado'];
// la piel de los muertos: sin sangre, tirando a ceniza (la livida de siempre salía morada en las manos)
const MATERIALES = {
  mx_piel: ['#0d0b0b', '#1a1615', '#292320', '#39322d', '#4a423b', '#5c5349', '#6f6558', '#837868', '#978c7a', '#aaa08e'],
  mx_piel_morena: ['#0b0807', '#17100d', '#251a15', '#34261e', '#443328', '#554133', '#66503f', '#77604c', '#87705b'],
  mx_malla: ['#080808', '#101011', '#1a1b1c', '#252627', '#323334', '#404242', '#505251', '#626462'],
  mx_ceniza: ['#0f0e0d', '#1d1b19', '#2d2a27', '#3e3a36', '#504b45', '#635d56', '#777068', '#8b847b'],
  mx_lana: ['#120d0a', '#211812', '#32251b', '#443325', '#574330', '#6b543d', '#7f664c'],
  mx_lino: ['#1b1813', '#312c23', '#4a4335', '#635a48', '#7d725d', '#968a73', '#ada18a'],
  mx_ocre: ['#15100b', '#271d14', '#3a2c1f', '#4e3d2c', '#624f3b', '#77634c', '#8c785f'],
  mx_paja: ['#17120b', '#2a2115', '#403322', '#574731', '#6e5c42', '#857256', '#9c896c'],
  mx_cobre: ['#140a07', '#27130d', '#3b1e15', '#502b1f', '#653a2b', '#7a4b39', '#8e5e4a'],
  mx_castano: ['#0d0907', '#1a120d', '#291d15', '#392a1f', '#4a382a', '#5b4737', '#6c5745'],
  mx_azul: ['#0c0e10', '#171b1e', '#24292e', '#32393f', '#424a50', '#545c62', '#676f74'],
  mx_vino: ['#12080a', '#231013', '#35191d', '#482428', '#5b3134', '#6e4042'],
  mx_cuero: ['#0d0907', '#1a120d', '#291c14', '#39281c', '#4a3526', '#5c4431', '#6e543e'],
  mx_pellejo: ['#130f0c', '#251d17', '#392e24', '#4e4033', '#635343', '#796754', '#8f7c67'],
  mx_seca: ['#15110d', '#272019', '#3b3126', '#504335', '#665646', '#7c6a57', '#92806a', '#a7957e'],
  mx_carne: ['#130607', '#240c0d', '#381415', '#4d1e1d', '#632a27', '#793933', '#8e4c43', '#a26456'],
  mx_hueso: ['#1a1610', '#302a1f', '#494131', '#635945', '#7d725a', '#968b71', '#ada38a'],
};
const PELO = { corto: { peinado: 'corto' }, largo: { peinado: 'largo' }, melena: { peinado: 'melena' }, calvo: { peinado: 'calvo' } };
const hombre = (o = {}) => ({ piel: 'mx_piel', pelo: 'mx_castano', peinado: 'corto', barba: 'corta', musculo: 0.25, heridas: true, ...o });
const BOTAS = { tipo: 'botas', mat: 'mx_cuero' }, CALZA = { tipo: 'pantalon', mat: 'mx_cuero' };
const DISENOS = {
  // ---- el acto 1: la gente del valle y los soldados de Santa Oria
  campesino: { cuerpo: hombre(), equipo: { torso: { tipo: 'camisa', mat: 'mx_lana' }, prendas: [{ tipo: 'faja', mat: 'mx_vino' }], piernas: CALZA, pies: BOTAS, cinturon: { mat: 'cu_cuero_negro' } }, poses: [...TENDIDO, 'sentado', 'ahorcado', 'de_los_pies', 'en_la_cruz', 'en_la_estaca'] },
  viejo: { cuerpo: hombre({ pelo: 'cu_pelo_blanco', peinado: 'calvo', barba: 'larga', musculo: 0 }), equipo: { torso: { tipo: 'camisa', mat: 'mx_azul' }, piernas: { tipo: 'pantalon', mat: 'mx_ceniza' }, pies: { tipo: 'vendas', mat: 'mx_lino' }, cinturon: { mat: 'cuerda' } }, poses: [...TENDIDO, 'sentado', 'ahorcado', 'rodillas_vencido'] },
  pastora: { cuerpo: { genero: 'm', piel: 'mx_piel', pelo: 'mx_castano', peinado: 'largo', musculo: 0, heridas: true }, equipo: { torso: { tipo: 'vestido', mat: 'mx_ocre' }, pies: BOTAS, cinturon: { mat: 'mx_cuero' } }, poses: ['arriba_a', 'arriba_b', 'abajo_b', 'costado', 'ahorcado'] },
  soldado: { cuerpo: hombre({ pelo: 'cu_pelo_negro', musculo: 0.5 }), equipo: { torso: { tipo: 'malla', mat: 'mx_malla' }, piernas: CALZA, pies: BOTAS, cofia: { mat: 'mx_malla' }, tabardo: { mat: 'mx_ceniza' }, manos: { tipo: 'guantes', mat: 'mx_cuero' }, cinturon: { mat: 'cu_cuero_negro', hebilla: 'hierro' } }, poses: ['atrapado_a', 'atrapado_b', 'atrapado_c', ...TENDIDO, 'sentado', 'ahorcado', 'en_la_estaca', 'rodillas_vencido'] },
  soldado_b: { cuerpo: hombre({ pelo: 'mx_paja', musculo: 0.5 }), equipo: { torso: { tipo: 'cuero', mat: 'mx_cuero' }, piernas: { tipo: 'pantalon', mat: 'mx_lana' }, pies: BOTAS, tabardo: { mat: 'mx_vino' }, hombros: { tipo: 'laminas', mat: 'mx_malla' }, manos: { tipo: 'guantes', mat: 'mx_cuero' }, cinturon: { mat: 'cu_cuero_negro' } }, poses: TENDIDO },
  minero: { cuerpo: hombre({ pelo: 'cu_pelo_negro' }), equipo: { torso: { tipo: 'camisa', mat: 'mx_lino' }, piernas: { tipo: 'pantalon', mat: 'mx_cuero' }, pies: BOTAS, cabeza: { tipo: 'capucha', mat: 'mx_cuero' }, cinturon: { mat: 'cu_cuero_negro' } }, poses: TENDIDO },
  // ---- los que alguien tuvo presos: en harapos, flacos
  preso: { cuerpo: hombre({ demacrado: true, musculo: 0, barba: 'larga', peinado: 'largo' }), equipo: { torso: { tipo: 'harapos', mat: 'mx_lino' }, piernas: { tipo: 'taparrabo', mat: 'mx_lino' } }, poses: [...TENDIDO, 'sentado', 'ahorcado', 'de_los_pies', 'en_la_cruz', 'en_la_estaca', 'rodillas_vencido'] },
  desnudo: { cuerpo: hombre({ demacrado: true, musculo: 0.1, barba: null, peinado: 'calvo' }), equipo: { piernas: { tipo: 'taparrabo', mat: 'mx_ceniza' } }, poses: [...TENDIDO, 'de_los_pies', 'en_la_cruz', 'en_la_estaca'] },
  // ---- la arena
  nomada: { cuerpo: hombre({ piel: 'mx_piel_morena', pelo: 'cu_pelo_negro' }), equipo: { torso: { tipo: 'tunica_larga', manga: 'larga', mat: 'mx_lino' }, piernas: { tipo: 'pantalon', mat: 'mx_ocre' }, pies: { tipo: 'sandalias', mat: 'mx_cuero' }, cabeza: { tipo: 'turbante', mat: 'mx_ocre' }, prendas: [{ tipo: 'faja', mat: 'mx_vino' }] }, poses: [...TENDIDO, 'sentado'] },
  // ---- la selva
  tribal: { cuerpo: hombre({ piel: 'mx_piel_morena', pelo: 'cu_pelo_negro', barba: null, musculo: 0.6, peinado: 'cresta' }), equipo: { piernas: { tipo: 'taparrabo', mat: 'mx_vino' }, pies: { tipo: 'sandalias', mat: 'mx_cuero' }, extras: { collar: 'mx_hueso' } }, poses: TENDIDO },
  explorador: { cuerpo: hombre({ pelo: 'mx_paja' }), equipo: { torso: { tipo: 'camisa', mat: 'mx_lino' }, piernas: { tipo: 'pantalon', mat: 'mx_ocre' }, pies: BOTAS, cinturon: { mat: 'mx_cuero' }, prendas: [{ tipo: 'tahali', mat: 'mx_cuero' }] }, poses: ['atrapado_a', 'atrapado_b', 'atrapado_c', ...TENDIDO, 'sentado'] },
  // ---- el norte
  barbaro: { cuerpo: hombre({ pelo: 'mx_cobre', peinado: 'melena', barba: 'larga', musculo: 0.8, ancho: 1.08 }), equipo: { torso: { tipo: 'cuero', mat: 'mx_pellejo' }, piernas: { tipo: 'pantalon', mat: 'mx_cuero' }, pies: { tipo: 'botas', mat: 'mx_pellejo' }, hombros: { tipo: 'pieles', mat: 'mx_pellejo' }, manos: { tipo: 'brazales', mat: 'mx_cuero' }, cinturon: { mat: 'mx_cuero', hebilla: 'hierro' } }, poses: ['atrapado_a', 'atrapado_b', 'atrapado_c', ...TENDIDO, 'sentado', 'rodillas_vencido', 'ahorcado'] },
  barbara: { cuerpo: { genero: 'm', piel: 'mx_piel', pelo: 'mx_paja', peinado: 'largo', musculo: 0.4, heridas: true }, equipo: { torso: { tipo: 'cuero', mat: 'mx_pellejo' }, piernas: { tipo: 'pantalon', mat: 'mx_lana' }, pies: { tipo: 'botas', mat: 'mx_pellejo' }, hombros: { tipo: 'pieles', mat: 'mx_ceniza' }, cinturon: { mat: 'mx_cuero' } }, poses: ['ahorcado', 'atrapado_a', 'atrapado_b', 'atrapado_c', 'arriba_a', 'arriba_b', 'costado', 'sentado', 'rodillas_vencido'] },
  // ---- el fuego
  desollado: { cuerpo: hombre({ piel: 'mx_carne', musculo: 0.8, barba: null, peinado: 'calvo', demacrado: true }), equipo: { piernas: { tipo: 'taparrabo', mat: 'mx_cuero' } }, poses: [...TENDIDO, 'de_los_pies', 'en_la_estaca'] },
  quemado: { cuerpo: hombre({ piel: 'gore_piel_quemada', musculo: 0.1, barba: null, peinado: 'calvo', demacrado: true, heridas: false }), equipo: { torso: { tipo: 'harapos', mat: 'a45_carbon' }, piernas: { tipo: 'taparrabo', mat: 'a45_carbon' } }, poses: [...TENDIDO, 'sentado', 'rodillas_vencido', 'en_la_estaca'], sangre: null },
  // ---- el mar
  marino: { cuerpo: hombre({ piel: 'm67_piel_ahogada', pelo: 'cu_pelo_negro', peinado: 'largo', grasa: 0.4, heridas: false }), equipo: { torso: { tipo: 'camisa', mat: 'mx_azul' }, piernas: { tipo: 'pantalon', mat: 'mx_ceniza' }, cinturon: { mat: 'cuerda' }, extras: { algas: 'cu_alga' } }, poses: [...TENDIDO, 'sentado'], sangre: null },
  // ---- los que bebió el dios: secos, con la boca abierta al cielo
  bebido: { cuerpo: { piel: 'mx_seca', pelo: 'cu_pelo_blanco', peinado: 'calvo', musculo: 0, ancho: 0.82, demacrado: true, boca: 'fauces', cuencas: true }, equipo: { torso: { tipo: 'harapos', mat: 'mx_ceniza' }, piernas: { tipo: 'taparrabo', mat: 'mx_ceniza' } }, poses: [...TENDIDO, 'sentado', 'rodillas_sed', 'rodillas_vencido'], sangre: null },
  bebida: { cuerpo: { genero: 'm', piel: 'mx_seca', pelo: 'cu_pelo_blanco', peinado: 'largo', musculo: 0, ancho: 0.84, demacrado: true, boca: 'fauces', cuencas: true }, equipo: { torso: { tipo: 'vestido', mat: 'mx_ceniza' } }, poses: ['arriba_a', 'arriba_b', 'costado', 'sentado', 'rodillas_sed', 'rodillas_vencido'], sangre: null },
  // ---- los de hace mucho
  huesos: { cuerpo: { oseo: true, fino: 0.85, cuencas: true, piel: 'mx_hueso', ojos: 'cu_cuero_negro', ancho: 0.95 }, equipo: { torso: { tipo: 'harapos', mat: 'mx_cuero' } }, poses: [...TENDIDO, 'sentado', 'ahorcado', 'en_la_estaca', 'rodillas_vencido'], sangre: null },
};
module.exports = { POSES, DISENOS, MATERIALES };
