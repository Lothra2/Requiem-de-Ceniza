// (25 dic 2026) Las estatuas de los mapas: quién es cada una y cómo está parada. Lo usa hornear_muertos.cjs (DATOS=./estatuas_datos.cjs SAL=/tmp/w/estatuas/cuadros). Eran muñecos
// del motor viejo pintados de piedra (cabezas de huevo y hombros de bola). Todo va de un mismo gris: `empacar_estatuas.py` pasa esa luz a la piedra, el hielo o el mármol de cada tierra.
const X = 'x', Y = 'y', Z = 'z';
const m = (br, ar, bl, al, mr, pr, ml, pl, pies) => ({ upperarm_r: br, lowerarm_r: ar, upperarm_l: bl, lowerarm_l: al, thigh_r: mr, calf_r: pr, thigh_l: ml, calf_l: pl, ...(pies ? { foot_r: pies[0], foot_l: pies[1] } : {}) });
const PIE = [[-0.16, -1, 0.05], [-0.07, -1, -0.05], [0.18, -1, 0.0], [0.08, -1, -0.06], [[-0.28, -0.35, 1], [0.3, -0.35, 1]]], PIE2 = [[-0.12, -1, 0.16], [-0.05, -1, -0.1], [0.2, -1, -0.06], [0.1, -1, -0.12], [[-0.1, -0.35, 1], [0.5, -0.35, 0.9]]];
const de = (br, ar, bl, al, o = {}, pie = PIE) => ({ porte: { ...o, apunta: m(br, ar, bl, al, ...pie), piso: 1 } });
const ROD = [[-0.22, -0.8, 0.6], [-0.1, -0.2, -1], [0.22, -0.8, 0.6], [0.1, -0.2, -1], [[0, -0.15, -1], [0, -0.15, -1]]];
const POSES = {
  // las dos manos sobre el pomo de la espada clavada delante
  guardia: de([-0.3, -0.92, 0.3], [0.62, -0.42, 0.66], [0.3, -0.92, 0.3], [-0.62, -0.42, 0.66], { pecho: 2, cabeza: 6 }),
  guardia_vencida: de([-0.3, -0.92, 0.34], [0.62, -0.46, 0.64], [0.3, -0.92, 0.34], [-0.62, -0.46, 0.64], { pecho: 9, cuello: 10, cabeza: 24, ladeoCab: 6 }),
  // las manos juntas al pecho
  ora: de([-0.24, -0.9, 0.36], [0.5, 0.42, 0.76], [0.24, -0.9, 0.36], [-0.5, 0.42, 0.76], { pecho: 4, cuello: 9, cabeza: 20 }),
  // la cara entre las manos
  llora: de([-0.3, -0.62, 0.72], [0.36, 0.92, 0.0], [0.3, -0.58, 0.74], [-0.36, 0.92, 0.02], { pecho: 10, cuello: 14, cabeza: 26, ladeoCab: 5 }),
  // la mano que bendice y el libro contra el pecho
  bendice: de([-0.62, -0.66, 0.42], [-0.02, 0.92, 0.42], [0.26, -0.94, 0.2], [-0.6, 0.12, 0.8], { cabeza: 6, mira: -6 }),
  // un brazo al cielo
  llama: de([-0.42, 0.8, 0.28], [-0.1, 1, 0.12], [0.24, -0.92, 0.28], [-0.62, 0.3, 0.7], { pecho: -5, cuello: -6, cabeza: -16, mira: -10 }, PIE2),
  // los dos brazos al cielo: el que pide
  alza: de([-0.44, 0.72, 0.42], [0.1, 0.98, 0.18], [0.5, 0.62, 0.42], [0.02, 0.98, 0.22], { pecho: -9, cuello: -10, cabeza: -28 }, PIE2),
  // el que tiende la mano y se agarra el pecho
  tiende: de([-0.16, -0.02, 1], [0.02, 0.24, 0.97], [0.3, -0.88, 0.36], [-0.72, 0.4, 0.55], { pecho: 8, cuello: -4, cabeza: -10, mira: -6 }, PIE2),
  // el que se tapa la cabeza
  encogido: de([-0.5, 0.42, 0.66], [0.66, 0.62, -0.18], [0.5, 0.36, 0.7], [-0.66, 0.62, -0.14], { pecho: 28, cuello: 16, cabeza: 26 }),
  // de rodillas rezando, y de rodillas con los brazos arriba
  rodillas_ora: { porte: { tumba: [[X, 6]], pecho: 8, cuello: 10, cabeza: 22, apunta: m([-0.24, -0.86, 0.44], [0.5, 0.42, 0.76], [0.24, -0.86, 0.44], [-0.5, 0.42, 0.76], ...ROD), piso: 1 } },
  rodillas_alza: { porte: { tumba: [[X, 2]], pecho: -14, cuello: -12, cabeza: -32, apunta: m([-0.5, 0.62, 0.5], [0.08, 0.98, 0.2], [0.44, 0.7, 0.42], [-0.02, 1, 0.12], ...ROD), piso: 1 } },
  // la cara contra el piso, los brazos adelante
  postrado: { porte: { tumba: [[X, 74]], pecho: 10, cuello: -6, cabeza: -6, apunta: m([-0.34, -0.3, 1], [-0.1, -0.12, 1], [0.34, -0.3, 1], [0.12, -0.12, 1], [-0.24, -0.92, 0.42], [-0.12, -0.1, -1], [0.24, -0.92, 0.42], [0.12, -0.1, -1], [[0, -0.1, -1], [0, -0.1, -1]]), piso: 1 } },
  // la asta plantada al costado, el otro brazo con el escudo
  lanza: de([-0.6, -0.68, 0.32], [-0.18, 0.66, 0.72], [0.32, -0.92, 0.16], [0.1, -0.35, 0.92], { cabeza: 3, mira: 8 }),
  // el cetro cruzado al pecho y la otra mano en la cintura
  cetro: de([-0.3, -0.9, 0.3], [0.5, 0.4, 0.76], [0.62, -0.72, 0.02], [-0.72, -0.42, 0.5], { cabeza: 2, mira: 10 }, PIE2),
  // los brazos cruzados sobre el pecho (los reyes de la arena)
  cruzados: de([-0.3, -0.92, 0.2], [0.72, 0.5, 0.46], [0.3, -0.92, 0.2], [-0.72, 0.5, 0.46], { cabeza: 0 }, [[-0.09, -1, 0.02], [-0.03, -1, -0.02], [0.09, -1, 0.02], [0.03, -1, -0.02], [[-0.05, -0.3, 1], [0.05, -0.3, 1]]]),
  // el farol en alto
  farol: de([-0.4, 0.2, 0.88], [-0.05, 0.8, 0.6], [0.28, -0.94, 0.14], [0.1, -0.72, 0.68], { pecho: 3, cabeza: 2, mira: -14 }, PIE2),
  // la garra en alto, agachado
  acecha: de([-0.72, 0.2, 0.6], [-0.3, 0.55, 0.8], [0.8, -0.5, 0.36], [0.45, -0.3, 0.85], { pecho: 16, cuello: -8, cabeza: -6, mira: -12 }, [[-0.42, -0.8, 0.5], [-0.3, -0.86, -0.42], [0.44, -0.82, 0.3], [0.36, -0.82, -0.5], [[-0.4, -0.35, 0.9], [0.5, -0.35, 0.8]]]),
  // tendido sobre la losa con las manos en el pecho
  yacente: { porte: { tumba: [[X, -90]], cabeza: -4, apunta: m([-0.42, 0.12, 0.9], [0.74, 0.5, 0.16], [0.42, 0.12, 0.9], [-0.74, 0.44, 0.1], [-0.09, 0.02, 1], [-0.03, 0, 1], [0.09, 0.02, 1], [0.03, 0, 1], [[-0.12, 0.95, 0.35], [0.12, 0.95, 0.35]]), piso: 1 } },
  // caído de cara, vencido de rodillas y sentado contra lo que sea (los del cielo, con sus alas)
  caido: { porte: { tumba: [[X, 90]], mira: 58, cabeza: -20, apunta: m([-0.55, 0.05, 0.95], [-0.05, -0.12, 1], [1, 0, -0.15], [0.72, -0.1, 0.72], [-0.2, 0.02, -1], [-0.1, 0.02, -1], [0.62, 0.04, -0.8], [0.1, 0.02, -1], [[-0.4, 0, -1], [0.5, 0, -0.9]]), piso: 1 } },
  vencido: { porte: { tumba: [[X, 22]], pecho: 24, cuello: 14, cabeza: 26, ladeoCab: -8, apunta: m([-0.3, -0.95, 0.12], [-0.1, -0.95, 0.32], [0.3, -0.95, 0.08], [0.18, -0.95, 0.28], [-0.22, -0.72, 0.72], [-0.1, -0.22, -1], [0.22, -0.72, 0.72], [0.1, -0.22, -1], [[0, -0.15, -1], [0, -0.15, -1]]), piso: 1 } },
  sentado: { porte: { tumba: [[X, -10]], pecho: 14, cuello: 14, cabeza: 24, ladeoCab: 12, apunta: m([-0.35, -0.9, 0.25], [-0.2, -0.5, 0.84], [0.42, -0.86, 0.26], [0.2, -0.3, 0.92], [-0.28, 0.02, 1], [-0.2, -0.12, 1], [0.34, 0.55, 0.84], [0.18, -0.95, 0.34], [[-0.3, 0.75, 0.5], [0.3, 0.05, 1]]), piso: 1 } },
};
const G = 'est_base', H = 'est_hondo';
const MATERIALES = { est_base: ['#1c1c1c', '#2f2f2f', '#444444', '#5a5a5a', '#717171', '#888888', '#9f9f9f', '#b5b5b5', '#cacaca', '#dedede'], est_hondo: ['#121212', '#1f1f1f', '#2d2d2d', '#3d3d3d', '#4e4e4e', '#606060', '#737373', '#868686', '#999999', '#acacac'] };
const varon = (o = {}) => ({ piel: G, pelo: H, peinado: 'corto', barba: 'corta', musculo: 0.4, sinOjos: true, caraEstatua: true, ...o }), mujer = (o = {}) => ({ genero: 'm', piel: G, pelo: H, peinado: 'largo', musculo: 0, sinOjos: true, caraEstatua: true, ...o });
const PLACAS = { torso: { tipo: 'placas', mat: G, mat2: H }, piernas: { tipo: 'grebas', mat: G, mat2: H }, pies: { tipo: 'sabatones', mat: G }, manos: { tipo: 'guanteletes', mat: G }, hombros: { tipo: 'placas', mat: G, ribete: H }, gorguera: G, codales: G, rodilleras: G, cinturon: { mat: H, hebilla: G } };
const DISENOS = {
  // los guardianes de Santa Oria y de las murallas
  caballero: { cuerpo: varon({ musculo: 0.6 }), equipo: { ...PLACAS, cabeza: { tipo: 'gran_yelmo', forma: 'cerrado', mat: G, mat2: H }, tabardo: { mat: H }, capa: { mat: G } }, poses: ['guardia', 'guardia_vencida', 'yacente'] },
  rey: { cuerpo: varon({ peinado: 'melena', barba: 'larga', musculo: 0.5 }), equipo: { ...PLACAS, cabeza: { tipo: 'corona', mat: G, mat2: H }, capa: { mat: G }, sobretodo: { mat: H, borde: G, largo: 0.3 } }, poses: ['guardia', 'cetro', 'yacente'] },
  santo: { cuerpo: varon({ peinado: 'calvo', barba: 'larga', musculo: 0 }), equipo: { torso: { tipo: 'tunica', manga: 'ancha', mat: G }, piernas: { tipo: 'tunica_larga', mat: G }, pies: { tipo: 'sandalias', mat: H }, cinturon: { mat: H }, capa: { mat: G } }, poses: ['bendice', 'ora'] },
  monje: { cuerpo: varon({ barba: null, musculo: 0 }), equipo: { torso: { tipo: 'tunica', manga: 'ancha', mat: G }, piernas: { tipo: 'tunica_larga', mat: G }, cabeza: { tipo: 'capucha', mat: G }, pies: { tipo: 'sandalias', mat: H }, cinturon: { mat: H } }, poses: ['ora', 'bendice', 'rodillas_ora', 'llora'] },
  // las que lloran
  doliente: { cuerpo: mujer(), equipo: { torso: { tipo: 'tunica', manga: 'ancha', mat: G }, piernas: { tipo: 'tunica_larga', mat: G }, cabeza: { tipo: 'capucha', mat: G }, capa: { mat: G }, cinturon: { mat: H } }, poses: ['llora', 'ora', 'rodillas_ora', 'farol'] },
  // los del cielo
  angel: { cuerpo: mujer(), equipo: { torso: { tipo: 'tunica', manga: 'ancha', mat: G }, piernas: { tipo: 'tunica_larga', mat: G }, cinturon: { mat: H }, alas: { tipo: 'plumas', mat: G, mat2: H, env: 1.05, reposo: 0.35, alza: 0.25 } }, poses: ['ora', 'llora', 'llama', 'guardia', 'vencido', 'sentado', 'caido'] },
  angel_roto: { cuerpo: mujer(), equipo: { torso: { tipo: 'tunica', manga: 'ancha', mat: G }, piernas: { tipo: 'tunica_larga', mat: G }, cinturon: { mat: H }, alas: { tipo: 'plumas', mat: G, mat2: H, env: 1.0, reposo: 0.35, alza: 0.2, rotas: -1 } }, poses: ['llora', 'llama', 'caido'] },
  // los que piden
  pide_h: { cuerpo: varon({ barba: null, peinado: 'calvo', musculo: 0.1, demacrado: true }), equipo: { torso: { tipo: 'harapos', mat: G }, piernas: { tipo: 'tunica_larga', mat: G } }, poses: ['alza', 'tiende', 'encogido', 'rodillas_alza', 'postrado'] },
  pide_m: { cuerpo: mujer({ demacrado: true }), equipo: { torso: { tipo: 'tunica', manga: 'ancha', mat: G }, piernas: { tipo: 'tunica_larga', mat: G } }, poses: ['alza', 'tiende', 'encogido', 'rodillas_alza', 'postrado', 'rodillas_ora'] },
  // el norte
  jarl: { cuerpo: varon({ peinado: 'melena', barba: 'larga', musculo: 0.9, ancho: 1.08 }), equipo: { torso: { tipo: 'malla', mat: G }, piernas: { tipo: 'pantalon', mat: H }, pies: { tipo: 'botas', mat: G }, hombros: { tipo: 'pieles', mat: G }, manos: { tipo: 'brazales', mat: G }, cinturon: { mat: H, hebilla: G }, capa: { mat: G }, cabeza: { tipo: 'casco', mat: G, cuernos: H } }, poses: ['guardia', 'yacente'] },
  escudera: { cuerpo: mujer({ musculo: 0.4, peinado: 'trenza' }), equipo: { torso: { tipo: 'malla', mat: G }, piernas: { tipo: 'faldon', mat: H }, pies: { tipo: 'botas_altas', mat: G }, hombros: { tipo: 'pieles', mat: G }, manos: { tipo: 'brazales', mat: G }, cinturon: { mat: H, hebilla: G }, capa: { mat: G }, cabeza: { tipo: 'casco', mat: G }, izq: { tipo: 'escudo_redondo', mat: G, mat2: H } }, poses: ['lanza', 'guardia'] },
  // la arena
  faraon: { cuerpo: varon({ peinado: 'calvo', barba: null, musculo: 0.7 }), equipo: { piernas: { tipo: 'faldon', mat: G }, pies: { tipo: 'sandalias', mat: H }, manos: { tipo: 'brazales', mat: H }, cabeza: { tipo: 'chacal', mat: G, mat2: H }, extras: { collar: H }, cinturon: { mat: H } }, poses: ['cruzados', 'lanza'] },
  // la selva
  guerrero: { cuerpo: varon({ peinado: 'cresta', barba: null, musculo: 0.9 }), equipo: { piernas: { tipo: 'taparrabo', mat: G }, pies: { tipo: 'sandalias', mat: H }, manos: { tipo: 'brazales', mat: H }, cabeza: { tipo: 'mascara', mat: G, mat2: H }, extras: { collar: H }, capa: { mat: G } }, poses: ['cruzados', 'lanza', 'acecha'] },
  // el infierno
  demonio: { cuerpo: varon({ peinado: 'calvo', barba: null, musculo: 1, ancho: 1.12, cuernos: H, garras: true, boca: 'fauces' }), equipo: { piernas: { tipo: 'taparrabo', mat: H }, manos: { tipo: 'brazales', mat: H }, alas: { tipo: 'murcielago', mat: G, mat2: H, env: 1.05, reposo: 0.3, alza: 0.25 } }, poses: ['acecha', 'cruzados'] },
};
// (cuánto más grandes que una persona; ESC=0.8 para las chicas, las de una casilla)
const ESC = { caballero: 1.28, rey: 1.28, santo: 1.24, monje: 1.18, doliente: 1.2, angel: 1.26, angel_roto: 1.26, pide_h: 1.12, pide_m: 1.12, jarl: 1.34, escudera: 1.28, faraon: 1.36, guerrero: 1.3, demonio: 1.34 };
for (const [k, d] of Object.entries(DISENOS)) { d.sangre = null; d.escala = +((ESC[k] || 1.2) * +(process.env.ESC || 1)).toFixed(3); } // (nadie sangra: son de piedra)
module.exports = { POSES, DISENOS, MATERIALES };
