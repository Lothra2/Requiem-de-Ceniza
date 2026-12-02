// Hornea las hojas de sprites del modo B: el maniquí con movimiento capturado (Quaternius, CC0) vestido con el Cuerpo y el
// Equipo del motor, pintado por pintar_b.html, en las mismas claves y con la misma cantidad de cuadros que el manifiesto de
// siempre. Deja los cuadros sueltos en /tmp/requiem-pruebas/b/cuadros/<id>/ y su meta; empacar_b.py los junta en atlas.
//
//   NODE_PATH=$(npm root -g) node juego/herramientas/b3d/hornear_b.cjs [todo|heroes|monstruos|gente|id,id...]
//   HILOS=3 (navegadores a la vez)  ACCS=atacar,lanzar (solo esas acciones)  FORZAR=1 (rehace aunque ya estén)
//
// Antes: npx tsx juego/herramientas/b3d/datos_b.mts (datos_b.json y materiales.json).
const fs = require('fs'), path = require('path');
const { abrir } = require('./navegador.cjs');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos_b.json'), 'utf8'));
/** Cada héroe con su diseño propio (en el modo B no sigue el equipo): disenos_b.json. DISENO=0 vuelve al equipo de salida. */
const DISENO = process.env.DISENO === '0' ? {} : JSON.parse(fs.readFileSync(path.join(__dirname, 'disenos_b.json'), 'utf8'));
const ZOOM = +(process.env.ZOOM_B || 0) || undefined;
/** El héroe del B al alto del de siempre (la cabeza grande y el yelmo lo hacían un 5 % más alto). */
const ESCALA_HEROE = +(process.env.ESCALA_HEROE || 0.95); // para las vistas de cerca (no para el juego)
const MATS = JSON.parse(fs.readFileSync(path.join(__dirname, 'materiales.json'), 'utf8'));
const SALIDA = process.env.CUADROS_B || '/tmp/requiem-pruebas/b/cuadros';
const RUMBO = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
const ACCS_SOLO = process.env.ACCS ? process.env.ACCS.split(',') : null;

// ------------------------------------------------------------------ qué cuerpos van y cuáles no
/** Humanoides que no van: alas (el maniquí no las tiene) y el señor demonio de 2,6 de alto con alas y cola. */
/** (B5: el maniquí ya tiene alas; el señor demonio, la abadesa y Auren entran) */
const FUERA = { gargola: 'va con la versión de bestia (hornear_bestias.cjs)' };
const ZOMBIS = new Set(['zombi', 'momia', 'ahogado', 'necrofago', 'desollado', 'hombre_cienaga']);
/** Oficios de la gente: el clip que más se le parece. */
const OFICIO_CLIP = { of_forjar: 'TreeChopping_Loop', of_vigilar: 'Idle_FoldArms_Loop', of_orbe: 'Spell_Simple_Idle_Loop', of_cantar: 'Idle_Talking_Loop', of_leer: 'Idle_Lantern_Loop', of_rezar: 'Idle_Rail_Call', of_remover: 'Idle_Rail_Loop', of_azotar: 'Sword_Regular_A' };

function entradas(sel) {
  const o = [];
  const quiere = (id, g) => sel === 'todo' || sel === g || sel.split(',').includes(id);
  for (const [id, d] of Object.entries(D.heroes)) if (quiere(id, 'heroes')) o.push({ id, grupo: 'h', def: { ...d, cuerpo: d.cuerpo, equipo: DISENO[id] || d.equipo, claves: { ...d.claves, gesto: Object.fromEntries(Object.keys(d.claves.quieto).map((k) => [k, 24])), morir: Object.fromEntries(Object.keys(d.claves.morir).map((k) => [k, 22])) } }, heroe: true });
  // el diseño de cada enemigo va encima de su equipo (y desde B5, si trae `cuerpo`, también encima de su cuerpo)
  const conDiseno = (d, ds) => { if (!ds) return d; const { cuerpo, ...eq } = ds; return { ...d, cuerpo: cuerpo ? { ...(d.cuerpo || {}), ...cuerpo } : d.cuerpo, equipo: { ...(d.equipo || {}), ...eq } }; };
  for (const [id, d] of Object.entries(D.monstruos)) if (quiere(id, 'monstruos') && !FUERA[id]) o.push({ id, grupo: 'm', def: conDiseno(d, (DISENO.monstruos || {})[id]) });
  for (const [id, d] of Object.entries(D.gente)) if (quiere(id, 'gente') && !d.sprite && !FUERA[id]) o.push({ id, grupo: 'm', def: conDiseno(d, (DISENO.gente || {})[id]), gente: true });
  return o;
}

// ------------------------------------------------------------------ qué clip va con cada acción
const tipoArma = (eq) => eq.arma?.tipo || 'nada';
// ------------------------------------------------------------------ el movimiento propio (B3)
/**
 * Cada héroe se mueve distinto y cada familia de enemigos también: el clip de cada acción y el porte encima (grados: pecho
 * adelante, cabeza gacha, hombros, piernas abiertas, rodillas dobladas). Una entrada: un clip ('Clip' o ['Clip', desde,
 * hasta]; desde > hasta va al revés), o { tiro: 'Pistol_Aim_Up' }, { hachazo: 'Sword_Heavy_Combo' }, { herido: 'Hit_Head' }.
 * Las muertes salen de una lista y cada cuerpo toma la suya por su nombre (no caen todos igual).
 */
const MUERTE = { atras: ['Death01', 0.5, 1.45], vuela: ['Hit_Knockback', 0.05, 0.83], desploma: ['LayToIdle', 1.0, 0.0] };
/** La gente: cada uno con su cuerpo de siempre (el viejo encorvado, el soldado plantado, la que reza con la cabeza baja) y su andar. */
const MOV_GENTE = {
  odran: { porte: { '*': { pecho: 10, cabeza: 8, agacha: 5, hombros: 4, inclina: 3 } }, quieto: 'Idle_Lantern_Loop', caminar: 'Walk_Formal_Loop' },
  eskel: { porte: { '*': { pecho: 14, cabeza: 10, agacha: 6, hombros: 6 } }, quieto: 'Idle_Loop', caminar: 'Walk_Formal_Loop' },
  cartografo: { porte: { '*': { pecho: 8, cabeza: -6, agacha: 3 } }, quieto: 'Idle_Lantern_Loop' },
  lys: { porte: { '*': { cabeza: 9, hombros: 3, codos: -3 } }, quieto: 'Idle_Loop' },
  sor_salitre: { porte: { '*': { cabeza: 8, pecho: 4, hombros: 3 } }, quieto: 'Idle_Loop' },
  hollin: { porte: { '*': { cabeza: 7, pecho: 5 } }, quieto: 'Idle_Loop' },
  brannoc: { porte: { '*': { pecho: -4, abre: 6, hombros: -5, codos: 6 } }, quieto: 'Idle_FoldArms_Loop' },
  barzin: { porte: { '*': { pecho: 4, abre: 5, codos: 5 } }, quieto: 'Idle_FoldArms_Loop' },
  jorun: { porte: { '*': { pecho: -3, abre: 7, hombros: -6, codos: 6 } }, quieto: 'Idle_FoldArms_Loop' },
  hakon: { porte: { '*': { pecho: -5, abre: 8, hombros: -6, codos: 7 } }, quieto: 'Idle_FoldArms_Loop' },
  tarn: { porte: { '*': { pecho: 3, abre: 5, ladeo: 3 } }, quieto: 'Idle_FoldArms_Loop' },
  hald: { porte: { '*': { pecho: -5, abre: 6, cabeza: -3 } }, quieto: 'Idle_Shield_Loop' },
  sigrun: { porte: { '*': { pecho: -6, abre: 5, cabeza: -4 } }, quieto: 'Idle_Shield_Loop' },
  oya: { porte: { '*': { pecho: -3, abre: 4, ladeo: 3 } }, quieto: 'Idle_FoldArms_Loop' },
  qadir: { porte: { '*': { pecho: 3, ladeo: 2, codos: 4 } }, quieto: 'Idle_Talking_Loop', caminar: { mezcla: [['Walk_Carry_Loop', 0.45], ['Walk_Loop', 0.55]] } },
  nahla: { porte: { '*': { cabeza: 4, ladeo: -3 } }, quieto: 'Idle_Talking_Loop' },
  tlalli: { porte: { '*': { pecho: 6, cabeza: 5, agacha: 3 } }, quieto: 'Idle_Loop' },
  vigdis: { porte: { '*': { cabeza: 3, ladeo: 2 } }, quieto: 'Idle_Loop' },
  ysolde: { porte: { '*': { pecho: -4, cabeza: -5 } }, quieto: 'Spell_Simple_Idle_Loop' },
  mira: { porte: { '*': { cabeza: -6, ladeoCab: 4 } }, quieto: 'Idle_Loop' },
  ixel: { porte: { '*': { pecho: -3, cabeza: -2, codos: -3 } }, quieto: 'Idle_Loop', caminar: 'Walk_Formal_Loop' },
  tomas: { porte: { '*': { pecho: 2, ladeoCab: -3 } }, quieto: 'Idle_No_Loop', caminar: 'Walk_Loop' },
  nino_nieve: { porte: { '*': { pecho: 4, cabeza: 5, hombros: 5, codos: -4 } }, quieto: 'Idle_Loop', caminar: 'Walk_Loop' },
  nerea: { porte: { '*': { cabeza: 3, ladeo: -3 } }, quieto: 'Idle_Loop', caminar: 'Walk_Loop' },
};
const MOV_HEROE = {
  berserker: { porte: { '*': { pecho: 12, abre: 7, agacha: 8, hombros: -6, cabeza: -4 }, correr: { pecho: 18 } },
    quieto: 'Idle_Loop', caminar: 'Walk_Loop', correr: 'Sprint_Loop', atacar: { hachazo: 'Sword_Heavy_Combo' }, lanzar: ['Idle_Rail_Call', 0.2, 1.7],
    herido: { herido: 'Hit_Knockback' }, morir: MUERTE.vuela },
  templario: { porte: { '*': { pecho: -3, cabeza: -5 } },
    quieto: 'Idle_Shield_Loop', caminar: 'Walk_Formal_Loop', correr: 'Jog_Fwd_Loop', atacar: { hachazo: 'Sword_Regular_A' }, lanzar: ['Sword_Block', 0.05, 1.1],
    herido: { herido: 'Hit_Chest' }, morir: MUERTE.atras },
  arcanista: { porte: { '*': { cabeza: -3, codos: 4 } },
    quieto: 'Idle_Lantern_Loop', caminar: 'Walk_Formal_Loop', correr: 'Jog_Fwd_Loop', atacar: [['Sword_Regular_B', 0, undefined, 'g'], ['Sword_Regular_B_Rec', 0, 0.7]], lanzar: [['Spell_Simple_Enter', 0.1], ['Spell_Simple_Shoot', 0, undefined, 'g'], ['Spell_Simple_Exit']],
    herido: { herido: 'Hit_Head' }, morir: MUERTE.desploma },
  cazadora: { porte: { '*': { agacha: 4, pecho: 6 }, quieto: { agacha: 0, pecho: 4 }, correr: { pecho: 14, agacha: 0 } },
    quieto: 'Crouch_Idle_Loop', caminar: 'Walk_Loop', correr: 'Sprint_Loop', atacar: { tiro: 'Pistol_Aim_Neutral' }, lanzar: { tiro: 'Pistol_Aim_Up' },
    herido: { herido: 'Hit_Chest' }, morir: MUERTE.atras },
  nigromante: { porte: { '*': { pecho: 10, cuello: 8, cabeza: 6, hombros: 5 } },
    quieto: 'Spell_Simple_Idle_Loop', caminar: 'Walk_Formal_Loop', correr: 'Jog_Fwd_Loop', atacar: [['Sword_Attack', 0.2, undefined, 'g']], lanzar: ['Push_Loop', 0.0, 1.3],
    herido: { herido: 'Hit_Head' }, morir: MUERTE.desploma },
  monje: { porte: { '*': { abre: 5 }, caminar: { pecho: 4 } },
    quieto: 'Idle_FoldArms_Loop', caminar: 'Walk_Loop', correr: 'Sprint_Loop', atacar: [['Melee_Hook', 0, undefined, 'g'], ['Melee_Hook_Rec', 0, 0.5]], lanzar: ['Shield_Dash', 0.0, 1.1],
    herido: { herido: 'Hit_Chest' }, morir: MUERTE.vuela },
  druida: { porte: { '*': { pecho: 5, abre: 4, cabeza: 3 } },
    quieto: 'Idle_Loop', caminar: 'Walk_Loop', correr: 'Jog_Fwd_Loop', atacar: [['Sword_Attack', 0.15, undefined, 'g']], lanzar: ['Farm_PlantSeed', 0.3, 2.6],
    herido: { herido: 'Hit_Knockback' }, morir: MUERTE.atras },
  alquimista: { porte: { '*': { pecho: 4, cabeza: 4 } },
    quieto: 'Idle_Lantern_Loop', caminar: 'Walk_Carry_Loop', correr: 'Jog_Fwd_Loop', atacar: { tiro: 'Pistol_Aim_Neutral' }, lanzar: ['OverhandThrow', 0.1, 1.2],
    herido: { herido: 'Hit_Head' }, morir: MUERTE.desploma },
};
/** La familia de un enemigo: por su cuerpo, su arma y su magia. */
function familia(e) {
  const cu = e.def.cuerpo || {}, eq = e.def.equipo || {}, a = tipoArma(eq), id = e.id;
  if (ZOMBIS.has(id)) return 'zombi';
  if (cu.flota) return 'flota';
  if (a === 'arco' || a === 'ballesta') return 'tirador';
  if ((cu.alto ?? 1) >= 1.4) return 'bruto';
  if (cu.oseo) return 'hueso';
  if (e.def.magia) return 'brujo';
  if (/escudo/.test(eq.izq?.tipo || '') || /mandoble/.test(a)) return 'caballero';
  if (/cimitarra|lanza|daga|garras/.test(a) || (cu.alto ?? 1) < 0.8) return 'rapido';
  return 'soldado';
}
const MOV_FAMILIA = {
  zombi: { porte: {}, muertes: ['vuela', 'desploma'] },
  flota: { porte: { '*': { pecho: 8, cabeza: 6 } }, quieto: 'Spell_Simple_Idle_Loop', caminar: 'Walk_Formal_Loop', muertes: ['desploma'] },
  tirador: { porte: { '*': { pecho: 6, agacha: 4 } }, muertes: ['atras', 'vuela'] },
  bruto: { porte: { '*': { pecho: 14, abre: 9, agacha: 9, hombros: -5 } }, caminar: 'Walk_Carry_Loop', atacar: { hachazo: 'Sword_Heavy_Combo' }, herido: { herido: 'Hit_Knockback' }, muertes: ['vuela', 'atras'] },
  hueso: { porte: { '*': { pecho: 6, cabeza: 8, hombros: 6 } }, caminar: 'Walk_Formal_Loop', atacar: [['Sword_Regular_C', 0.25, undefined, 'g']], muertes: ['desploma', 'atras'] },
  brujo: { porte: { '*': { pecho: 9, cuello: 6, hombros: 4 } }, quieto: 'Spell_Simple_Idle_Loop', caminar: 'Walk_Formal_Loop', lanzar: ['Push_Loop', 0.0, 1.3], muertes: ['desploma', 'atras'] },
  caballero: { porte: { '*': { pecho: -2, abre: 4 } }, caminar: 'Walk_Formal_Loop', atacar: { hachazo: 'Sword_Heavy_Combo' }, muertes: ['atras', 'vuela'] },
  rapido: { porte: { '*': { agacha: 9, pecho: 10 } }, correr: 'Sprint_Loop', atacar: [['Sword_Regular_B', 0, undefined, 'g'], ['Sword_Regular_B_Rec', 0, 0.7]], muertes: ['vuela', 'atras', 'desploma'] },
  soldado: { porte: { '*': { pecho: 4, abre: 4 } }, atacar: [['Sword_Regular_C', 0.25, undefined, 'g']], muertes: ['atras', 'vuela', 'desploma'] },
};
/** Lo de cada enemigo encima de su familia: su reposo, su andar (a veces mezcla de dos: el esqueleto traquetea entre la marcha y
 *  el arrastre, la bruja cojea) y su porte. Así no hay dos que se paren ni caminen igual. */
const Z = 'Zombie_Walk_Fwd_Loop', WF = 'Walk_Formal_Loop', WL = 'Walk_Loop', WC = 'Walk_Carry_Loop';
const mez = (...l) => ({ mezcla: l });
const MOV_ENEMIGO = {
  esqueleto: { quieto: 'Idle_Shield_Loop', caminar: mez([WF, 0.6], [Z, 0.4]), porte: { '*': { pecho: 4, cabeza: 10, hombros: 8, ladeoCab: 6 } } },
  esqueleto_arquero: { quieto: 'Pistol_Idle_Loop', caminar: mez([WF, 0.7], [Z, 0.3]), porte: { '*': { pecho: 8, cabeza: 6, hombros: 6 } } },
  zombi: { porte: { '*': { cabeza: 14, ladeoCab: 14, adelante: 18, inclina: 4 } } },
  necrofago: { quieto: 'Crouch_Idle_Loop', caminar: 'Crouch_Fwd_Loop', correr: 'Sprint_Loop', porte: { '*': { pecho: 18, cabeza: -14, adelante: 10 }, correr: { pecho: 28, cabeza: -18 } } },
  diablillo: { quieto: 'Idle_Loop', caminar: WL, correr: 'Sprint_Loop', porte: { '*': { agacha: 12, abre: 10, pecho: 12, cabeza: -6 } } },
  brujo_diablillo: { quieto: 'Spell_Simple_Idle_Loop', caminar: WF, porte: { '*': { pecho: 16, cuello: 10, agacha: 6 } } },
  satiro: { quieto: 'Idle_Loop', caminar: WL, porte: { '*': { pecho: -6, abre: 10, agacha: 7, cabeza: -6 } } },
  momia: { quieto: 'Zombie_Idle_Loop', caminar: mez([Z, 0.7], [WF, 0.3]), porte: { '*': { adelante: 55, cabeza: 6, pecho: 4 } } },
  caballero_muerto: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -4, abre: 7, cabeza: -4 } } },
  espectro: { quieto: 'Spell_Simple_Idle_Loop', porte: { '*': { pecho: 14, cabeza: 10, adelante: 30 } } },
  cultista: { quieto: 'Idle_Talking_Loop', caminar: WF, porte: { '*': { pecho: 8, cabeza: 14, cuello: 6 } } },
  bruja: { quieto: 'Idle_Lantern_Loop', caminar: mez([WF, 0.5], [Z, 0.5]), porte: { '*': { pecho: 24, cuello: 14, cabeza: -8, inclina: 5 } } },
  desollado: { quieto: 'Zombie_Idle_Loop', caminar: WL, correr: 'Sprint_Loop', porte: { '*': { pecho: 16, agacha: 8, abre: 8, adelante: 12 } } },
  sin_rostro: { quieto: 'Idle_No_Loop', caminar: WF, porte: { '*': { cabeza: 12, ladeoCab: 16, hombros: 10 } } },
  penitente: { quieto: 'Idle_Rail_Loop', caminar: mez([Z, 0.5], [WF, 0.5]), porte: { '*': { pecho: 26, cuello: 10 } } },
  aparecida: { quieto: 'Idle_Loop', porte: { '*': { cabeza: 18, ladeoCab: 16, adelante: 12 } } },
  bandido: { quieto: 'Sword_Idle', caminar: WL, porte: { '*': { agacha: 5, pecho: 6 }, quieto: { agacha: 3 } } },
  ballestero_oscuro: { quieto: 'Pistol_Idle_Loop', caminar: WF, porte: { '*': { pecho: 3 } } },
  gigante_helado: { caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 10, abre: 12, agacha: 6, hombros: -6 } } },
  guardia_corrupto: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -3, abre: 5, cabeza: -4 } } },
  sacerdote_caido: { quieto: 'Idle_Talking_Loop', caminar: WF, porte: { '*': { pecho: -4, cabeza: -8 } } },
  segador: { quieto: 'Spell_Simple_Idle_Loop', porte: { '*': { pecho: 16, cabeza: 14, hombros: 8 } } },
  trol_pantano: { caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 26, abre: 14, agacha: 12, adelante: 22, cabeza: -12 } } },
  hechicera_sangre: { quieto: 'Idle_Lantern_Loop', caminar: WF, porte: { '*': { pecho: -4, cabeza: -4, ladeoCab: -6 } } },
  caballero_espectral: { quieto: 'Idle_Shield_Loop', porte: { '*': { pecho: -3, abre: 4 } } },
  carcelero: { quieto: 'Idle_Torch_Loop', caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 12, abre: 9, hombros: -4 } } },
  lich: { quieto: 'Spell_Simple_Idle_Loop', caminar: WF, porte: { '*': { pecho: -6, cabeza: -8 } } },
  verdugo: { quieto: 'Idle_Loop', caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 6, abre: 12, hombros: -6, agacha: 5 } } },
  ogro: { caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 18, abre: 14, agacha: 10, adelante: 15, cabeza: -10 } } },
  caballero_abismo: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -4, abre: 10, hombros: -4 } } },
  monja_hueca: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: 10, cabeza: 20, adelante: 18 } } },
  ahogado: { quieto: 'Zombie_Idle_Loop', caminar: mez([Z, 0.5], [WL, 0.5]), porte: { '*': { ladeoCab: 12, cabeza: 10, inclina: -5, adelante: 8 } } },
  saqueador: { quieto: 'Idle_Loop', caminar: WL, porte: { '*': { agacha: 6, pecho: 8, abre: 4 } } },
  chacal: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -6, cabeza: -6 } } },
  rey_sin_sombra: { quieto: 'Idle_Loop', caminar: mez([WF, 0.7], [Z, 0.3]), porte: { '*': { pecho: -4, cabeza: -6 } } },
  cazacabezas: { quieto: 'Crouch_Idle_Loop', caminar: 'Crouch_Fwd_Loop', correr: 'Sprint_Loop', porte: { '*': { pecho: 4 }, correr: { pecho: 18 } } },
  hombre_cienaga: { caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 20, adelante: 15, abre: 8, ladeoCab: 8 } } },
  madre_cienaga: { quieto: 'Idle_Lantern_Loop', caminar: mez([WF, 0.5], [Z, 0.5]), porte: { '*': { pecho: 24, cuello: 14 } } },
  escarchado: { quieto: 'Idle_Loop', caminar: WL, porte: { '*': { pecho: 6, hombros: -4, abre: 6 } } },
  rey_escarcha: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -5, abre: 8, cabeza: -5 } } },
};
// B5: los de alas, los de los actos 6 y 7 y los jefes. `especial` es la acción propia de cada jefe; `morir` fija su muerte;
// `estPorte` y `morirPorte` doblan el cuerpo cuadro a cuadro (rugir, abrir el pecho, la campana que se vence).
const ZS = 'Zombie_Scratch', HZ = 'Sword_Heavy_Combo';
const ESPELL = [['Spell_Simple_Enter', 0.1], ['Spell_Simple_Shoot', 0, undefined, 'g'], ['Spell_Simple_Exit']];
Object.assign(MOV_ENEMIGO, {
  abadesa: { quieto: 'Idle_Lantern_Loop', caminar: WF, atacar: [['Punch_Jab', 0.05, undefined, 'g']], porte: { '*': { pecho: 4, cabeza: -4 } } },
  senor_demonio: { quieto: 'Idle_Loop', caminar: mez([WC, 0.6], [WL, 0.4]), atacar: { hachazo: HZ }, porte: { '*': { pecho: 16, abre: 12, agacha: 8, hombros: -8, cabeza: -8 } } },
  demonio_alado: { quieto: 'Idle_Loop', caminar: mez([WC, 0.6], [WL, 0.4]), atacar: [['Punch_Cross', 0.05, undefined, 'g'], ['Punch_Cross', 0.5, 0.95]], especial: [['Idle_Loop', 0, 1.6]], estPorte: { especial: { pecho: -26, cabeza: -30, hombros: -14, codos: 85 } },
    porte: { '*': { pecho: 22, abre: 12, agacha: 10, hombros: -8, adelante: 12, cabeza: -12 } }, morir: MUERTE.vuela },
  gargola: { quieto: 'Crouch_Idle_Loop', caminar: 'Crouch_Fwd_Loop', atacar: [[ZS, 0.2, 1.5]], porte: { '*': { pecho: 26, adelante: 30, cabeza: -22, abre: 14, agacha: 6 }, atacar: { agacha: 48, pecho: 34, abre: 20 }, herido: { agacha: 52, pecho: 30, abre: 18 } }, morir: MUERTE.atras },
  angel_sediento: { quieto: 'Idle_Loop', caminar: WF, correr: WF, atacar: [['Punch_Cross', 0.05, undefined, 'g'], ['Punch_Cross', 0.5, 0.95]], porte: { '*': { pecho: 10, adelante: 12, cabeza: 6 }, correr: { pecho: 22 } }, morir: MUERTE.atras },
  guardian_halo: { quieto: 'Idle_Loop', caminar: WF, correr: 'Jog_Fwd_Loop', atacar: { hachazo: 'Sword_Regular_A' }, // (B con su _Rec daba un latigazo de la lanza al cambiar de clip)
    porte: { '*': { pecho: -3, abre: 5, cabeza: -3 } }, morir: MUERTE.atras },
  ahogado_campanero: { quieto: 'Idle_Loop', caminar: mez([Z, 0.4], [WL, 0.6]), correr: 'Jog_Fwd_Loop', atacar: { hachazo: 'Sword_Regular_A' }, porte: { '*': { ladeoCab: 12, cabeza: -10, cuello: -6, pecho: 2, adelante: 6, abre: 6 } }, morir: MUERTE.vuela },
  marinero_percebe: { atacar: { hachazo: 'Sword_Regular_A' }, morir: MUERTE.atras, quieto: 'Idle_Loop', caminar: mez([WF, 0.6], [Z, 0.4]), porte: { '*': { pecho: 8, cabeza: 10, ladeoCab: -8, hombros: 6 } } },
  sacerdote_marea: { quieto: 'Idle_Lantern_Loop', caminar: mez([WF, 0.6], [Z, 0.4]), correr: 'Jog_Fwd_Loop', lanzar: ['Idle_Rail_Call', 0.2, 1.9], porte: { '*': { pecho: 6, cuello: 2, cabeza: -6 } }, morir: MUERTE.atras },
  sediento: { quieto: 'Zombie_Idle_Loop', caminar: mez([Z, 0.5], [WL, 0.5]), correr: 'Sprint_Loop', atacar: [[ZS, 0.2, 1.5]], porte: { '*': { pecho: 12, cuello: 0, cabeza: -24, adelante: 12 }, correr: { pecho: 24, cabeza: -30 } }, morir: MUERTE.vuela },
  suplicante_animado: { quieto: 'Idle_Loop', caminar: mez([WF, 0.5], [Z, 0.5]), correr: WF, atacar: { hachazo: 'Sword_Regular_A' }, porte: { '*': { pecho: 8, cabeza: -10, adelante: 15 } }, morir: MUERTE.atras },
  sirena_hueca: { quieto: 'Idle_Loop', caminar: 'Idle_Loop', correr: 'Idle_Loop', atacar: [[ZS, 0.2, 1.5]], lanzar: ['Idle_Rail_Call', 0.2, 1.9], porte: { '*': { pecho: 6, cabeza: -4, adelante: 14, codos: 10 }, caminar: { pecho: 14 }, correr: { pecho: 22 } }, morir: MUERTE.atras },
  jefe_verdugo: { quieto: 'Idle_Loop', caminar: mez([WC, 0.55], [WL, 0.45]), atacar: { hachazo: HZ }, lanzar: ['OverhandThrow', 0.1, 1.2], especial: 'Idle_Torch_Loop',
    herido: { herido: 'Hit_Knockback' }, porte: { '*': { pecho: 3, abre: 11, agacha: 4, hombros: -10, cabeza: -6 } }, morir: MUERTE.vuela },
  jefe_rey_escarcha: { quieto: 'Idle_Loop', caminar: mez([WF, 0.6], [WC, 0.4]), atacar: { hachazo: HZ }, especial: ['Jump_Land', 0, 1.27], herido: { herido: 'Hit_Knockback' },
    porte: { '*': { pecho: -4, abre: 9, cabeza: -6, hombros: -4 } }, morir: MUERTE.atras },
  jefe_rey_sin_sombra: { quieto: 'Idle_Loop', caminar: mez([WF, 0.7], [Z, 0.3]), atacar: { hachazo: 'Sword_Regular_A' }, especial: ['Push_Loop', 0.0, 1.3], porte: { '*': { pecho: -4, cabeza: -6 } }, morir: MUERTE.atras },
  jefe_abadesa: { quieto: 'Idle_Loop', caminar: WF, atacar: [[ZS, 0.2, 1.5]], especial: ['Idle_Rail_Call', 0.2, 1.9], estPorte: { especial: { cabeza: -20, pecho: -8 } },
    porte: { '*': { pecho: 8, cabeza: 10, adelante: 10 } }, morir: MUERTE.atras },
  jefe_campana_ahoga: { quieto: 'Zombie_Idle_Loop', caminar: 'Idle_Talking_Loop', atacar: [[ZS, 0.2, 1.5]], especial: [['Idle_Loop', 0, 1.6]], estPorte: { especial: { cabeza: -26, pecho: -12, codos: 80, hombros: -10 } },
    porte: { '*': { pecho: 2, cabeza: -6, codos: 38 } }, morir: [['Zombie_Idle_Loop', 0, 1.2]], morirPorte: { pecho: 22, cabeza: 26, adelante: 40, codos: -20 } },
  jefe_madre_cienaga: { quieto: 'Zombie_Idle_Loop', caminar: 'Zombie_Idle_Loop', atacar: [[ZS, 0.2, 1.5]], especial: ['Idle_Rail_Call', 0.2, 1.9], estPorte: { especial: { pecho: -26, cabeza: -30 } },
    porte: { '*': { pecho: 16, cuello: 0, cabeza: -32, hombros: 10, adelante: 38, codos: 18 } }, morir: [['Zombie_Idle_Loop', 0, 1.2]], morirPorte: { adelante: 70, cabeza: -10, pecho: -32, codos: 15 } },
  jefe_ozmaren: { quieto: 'Idle_Loop', caminar: mez([WC, 0.6], [WL, 0.4]), atacar: { hachazo: HZ }, especial: [['Idle_Loop', 0, 1.6]], estPorte: { especial: { pecho: -24, cabeza: -26, hombros: -12, codos: 80 } },
    herido: { herido: 'Hit_Knockback' }, porte: { '*': { pecho: 20, abre: 18, agacha: 14, hombros: -8, cabeza: -14, codos: 12 } }, morir: MUERTE.atras },
  jefe_aun_saar: { quieto: 'Idle_Loop', caminar: 'Idle_Loop', atacar: ESPELL, especial: [['Idle_Loop', 0, 1.6]], estPorte: { especial: { pecho: -16, cabeza: -22 } },
    porte: { '*': { pecho: -6, cabeza: -6, codos: 40, hombros: -6 } }, morir: [['Idle_Loop', 0, 1.2]], morirPorte: { pecho: 24, cabeza: 22, codos: 30 }, morirCurva: 'peso' },
});
// ------------------------------------------------------------------ los 40 humanoides comunes, pulidos (B7)
/** Con la mezcla arreglada, su propio reposo en las transiciones y el golpe recibido parejo (como los de B5), y un golpe que se
 *  lee: anticipación arriba, el tajo y la vuelta. Antes cada familia tenía un clip de combo (Sword_Regular_C, _B con su
 *  recuperación, Sword_Heavy_Combo) que en 8 cuadros se veía como un salto, un giro o el cuerpo tendido en el piso.
 *  `HUM_VIEJO=1` los deja como estaban. */
const PULIDO = new Set(process.env.HUM_VIEJO === '1' ? [] : ['esqueleto', 'esqueleto_arquero', 'zombi', 'necrofago', 'diablillo', 'brujo_diablillo', 'satiro', 'momia', 'caballero_muerto', 'espectro', 'cultista', 'bruja', 'desollado', 'sin_rostro', 'penitente', 'aparecida', 'bandido', 'ballestero_oscuro', 'gigante_helado', 'guardia_corrupto', 'sacerdote_caido', 'segador', 'trol_pantano', 'hechicera_sangre', 'caballero_espectral', 'carcelero', 'lich', 'verdugo', 'ogro', 'caballero_abismo', 'monja_hueca', 'ahogado', 'saqueador', 'chacal', 'rey_sin_sombra', 'cazacabezas', 'hombre_cienaga', 'madre_cienaga', 'escarchado', 'rey_escarcha']);
/** El golpe de un humanoide pulido según lo que lleva en la mano (si su entrada no trae `atacar`). */
function ataquePulido(e) {
  const a = tipoArma(e.def.equipo || {}), cu = e.def.cuerpo || {};
  if (ZOMBIS.has(e.id) || a === 'garras' || (a === 'nada' && cu.garras)) return [['Zombie_Scratch', 0.2, 1.5]];
  if (a === 'nada' || a === 'puno') return [['Punch_Cross', 0.05, 0.95]];
  if (a === 'arco' || a === 'ballesta') return { tiro: true };
  if (/lanza|alabarda|daga|varita/.test(a)) return [['Sword_Regular_B', 0, undefined, 'g'], ['Sword_Regular_B_Rec', 0, 0.55]];
  return { hachazo: 'Sword_Regular_A' }; // espadas, hachas, mazas, mayales, mandobles, cetros, báculos y la guadaña: de arriba abajo
}
/** El estado de las alas en cada cuadro: `a` abre, `b` alza (el aleteo), `c` barre atrás. Lo que vuela aletea despacio al caminar. */
function alaDe(acc, u, uk, vuela, rep = 0.06, alz = 0, bat = 1) {
  const S = Math.sin, sv = suave;
  switch (acc) {
    case 'quieto': return vuela ? { a: 0.55, b: alz + 0.3 * S(TAU * u) } : { a: rep + 0.04 * S(TAU * u), b: alz + 0.06 * S(TAU * u) };
    case 'caminar': return vuela ? { a: 0.72, b: alz * 0.6 + 0.55 * S(TAU * u) } : { a: Math.max(0.12, rep * 0.85), b: alz + 0.08 * S(2 * TAU * u) };
    case 'correr': return vuela ? { a: 0.85, b: 0.6 * S(2 * TAU * u), c: 0.25 } : { a: 0.25, b: 0.15 * S(2 * TAU * u), c: 0.5 };
    case 'atacar': { // en el golpe las alas quedan abiertas y dan un batido hacia atrás y arriba que acompaña el golpe (entra y sale
      // con curva suave a lo largo del golpe, nunca de un cuadro al siguiente); ALA_RECOGE las encoge un poco si tapan
      const r0 = vuela ? { a: 0.55, b: alz } : { a: rep, b: alz }, k = Math.pow(Math.sin(Math.PI * u), 2), kr = Math.sqrt(Math.sin(Math.PI * u)) * (ALA_RECOGE || 1);
      return { a: r0.a + 0.12 * k * bat, b: r0.b + 0.32 * k * bat, c: 0.3 * k * bat, r: kr }; }
    case 'lanzar': case 'especial': { const a = sv(u / 0.3) * (1 - 0.75 * sv((u - 0.82) / 0.18)); return { a: Math.max(0.08, a), b: (acc === 'especial' ? 0.5 : 0.3) * S(2 * TAU * u) * a }; }
    case 'herido': return { a: 0.12 + 0.45 * S(Math.PI * u), b: -0.4 * S(Math.PI * u), c: 0.3 };
    case 'morir': return { a: Math.min(1, u / 0.22) * (1 - 0.2 * sv((u - 0.6) / 0.4)), b: 0.4 - 1.0 * sv((u - 0.2) / 0.6) };
  }
  return { a: 0.06, b: 0 };
}
const TAU = Math.PI * 2;
const ALA_RECOGE = +(process.env.ALA_RECOGE ?? 0);
/** Lo de cada cuadro para pintar_b (alas, porte que cambia, cuánto baja lo que flota al morir). Null si el cuerpo no lo usa. */
function estDe(e, acc, n) {
  const cu = e.def.cuerpo || {}, eq = e.def.equipo || {}, mv = movDe(e);
  const alas = !!(eq.alas || cu.alas), elev = cu.elevar ?? (cu.flota ? 5 : 0);
  if (!alas && !eq.forma && !mv.estPorte && !mv.morirPorte && !cu.elevar) return null; // (null: los de antes se pintan igual que antes)
  const ki = e.heroe ? D.anim[e.id][acc]?.impacto ?? 4 : 4, bucle = acc === 'quieto' || acc === 'caminar' || acc === 'correr' || acc.startsWith('of_');
  const por = (p, k) => Object.fromEntries(Object.entries(p).map(([kk, v]) => [kk, v * k]));
  return Array.from({ length: n }, (_, i) => {
    const u = bucle ? i / n : i / Math.max(1, n - 1), o = { u };
    if (alas) o.ala = alaDe(acc.startsWith('of_') ? 'quieto' : acc, u, ki / Math.max(1, n - 1), !!cu.vuela, (eq.alas || {}).reposo, (eq.alas || {}).alza, (eq.alas || {}).batido ?? 1);
    const ep = mv.estPorte?.[acc]; if (ep) o.porte = por(ep, Math.sin(Math.PI * Math.min(1, u * 1.15)));
    if (acc === 'morir') { // 'peso': tiembla quieto, cae con la gravedad (se acelera), golpea el piso y rebota una vez
      const kc = mv.morirCurva === 'peso' ? (u < 0.28 ? 0 : u < 0.62 ? Math.pow((u - 0.28) / 0.34, 2) : 1 - 0.1 * Math.max(0, Math.sin(Math.PI * (u - 0.62) / 0.16)) * (u < 0.78 ? 1 : 0)) : suave(u * 1.25);
      if (mv.morirPorte) o.porte = por(mv.morirPorte, kc); if (mv.morirCurva === 'peso' && u < 0.3) o.porte = { ...(o.porte || {}), ladeo: 3 * Math.sin(u * 70) * (u / 0.3) };
      if (cu.elevar && !cu.vuelco) o.baja = elev * 0.917 / 31 * (mv.morirCurva === 'peso' ? kc : suave((u - 0.1) / 0.6)); } // (solo los de B5: lo que ya flotaba muere como antes)
    return o;
  });
}
/** Los cuerpos de B5 (alas, jefes y los de los actos 6 y 7): con la mezcla arreglada y su propio reposo en las transiciones. */
const B5 = new Set(['abadesa', 'auren', 'senor_demonio', 'demonio_alado', 'angel_sediento', 'guardian_halo', 'jefe_abadesa', 'jefe_aun_saar', 'jefe_campana_ahoga', 'jefe_madre_cienaga', 'jefe_ozmaren', 'jefe_rey_escarcha', 'jefe_rey_sin_sombra', 'jefe_verdugo', 'ahogado_campanero', 'marinero_percebe', 'sacerdote_marea', 'sediento', 'suplicante_animado', 'sirena_hueca']);
for (const id of PULIDO) B5.add(id); // (los pulidos van con todo lo de B5: mezcla, reposo propio y golpe recibido)
const esB5 = (e) => B5.has(e.id) || process.env.MEZCLA_FIX === '1';
/** El reposo del que sale y al que vuelve cada acción (B5: el quieto propio; antes, siempre Idle_Loop). */
function reposoDe(e) { if (B5.has(e.id)) { const q = movDe(e).quieto; if (typeof q === 'string') return q; } return ZOMBIS.has(e.id) ? 'Zombie_Idle_Loop' : 'Idle_Loop'; }
const hashId = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** El movimiento de un cuerpo: { porte, spec por acción } (los héroes por clase, los enemigos por familia). */
function movDe(e) {
  if (e.heroe) return MOV_HEROE[e.id] || {};
  if (e.gente) return MOV_GENTE[e.id] || { porte: {} };
  const f = MOV_FAMILIA[familia(e)] || {}, pe = MOV_ENEMIGO[e.id] || {}; const m = { ...f, ...pe };
  const lista = f.muertes || ['atras']; m.morir = pe.morir || MUERTE[lista[hashId(e.id) % lista.length]];
  if (PULIDO.has(e.id) && !pe.atacar) m.atacar = ataquePulido(e);
  return m;
}
/** El gesto del reposo (24 cuadros a 8 por segundo): cada clase el suyo, sale del reposo y vuelve. */
const GESTO_HEROE = {
  berserker: [['Idle_Shield_Break', 0.1]], // se estira, sacude el brazo y rueda los hombros
  templario: [['Fixing_Kneeling']], // la vela de armas: hinca la rodilla, la cabeza gacha, y se levanta
  arcanista: [['Spell_Simple_Enter'], ['Spell_Simple_Idle_Loop', 0, 1.0], ['Spell_Simple_Exit']], // alza la mano y la mira arder
  nigromante: [['Farm_PlantSeed']], // se encorva sobre la tierra y tira de algo de abajo
  cazadora: [['Idle_TalkingPhone_Loop', 0, 2.6]], // la mano de visera y otea
  monje: [['Punch_Jab', 0.05], ['Punch_Cross', 0.05]], // la forma lenta: dos golpes al aire en cámara lenta, plantado y abierto
  druida: [['Farm_Watering', 0.1]], // le habla a la tierra: la mano baja y riega lo que no se ve
  alquimista: [['Consume']], // alza el frasco a los ojos y lo agita
};
for (const [k, g] of Object.entries(GESTO_HEROE)) if (MOV_HEROE[k]) MOV_HEROE[k].gesto = g;
// el monje erguido (sin esto el clip lo encoge), la cazadora sale de su reposo agachado y vuelve a él
MOV_HEROE.monje.porte.gesto = { abre: 9, agacha: 7, pecho: -4, cabeza: -3 };
/** Una entrada de la tabla a la forma de tramosDe. */
function specATramos(sp, bucle) {
  if (typeof sp === 'string') return { tramos: [[sp]], bucle };
  if (Array.isArray(sp) && typeof sp[0] === 'string') return { tramos: [sp] };
  if (Array.isArray(sp)) return { tramos: sp };
  return sp;
}
function tramosDe(e, acc) {
  if (process.env.MOV !== '0' && !acc.startsWith('of_')) { const m = movDe(e); const sp = m[acc];
    if (sp && !(acc === 'atacar' && /arco|ballesta/.test(tipoArma(e.def.equipo || {})) && !sp.tiro)) return specATramos(sp, acc === 'quieto' || acc === 'caminar' || acc === 'correr'); }
  return tramosViejo(e, acc);
}
function tramosViejo(e, acc) {
  const cu = e.def.cuerpo, eq = e.def.equipo || {}, a = tipoArma(eq), id = e.id, zombi = ZOMBIS.has(id);
  const escudo = /escudo/.test(eq.izq?.tipo || ''), antorcha = eq.izq?.tipo === 'antorcha';
  const casa = /baculo|cetro|varita/.test(a), tiro = a === 'arco' || a === 'ballesta';
  const pesada = /hacha_doble|martillo|mandoble/.test(a) || (a === 'maza' && (cu.alto ?? 1) >= 1.3) || (a === 'hacha' && e.heroe);
  if (acc.startsWith('of_')) return { tramos: [[OFICIO_CLIP[acc] || 'Idle_Loop']], bucle: true };
  switch (acc) {
    case 'quieto': return { tramos: [[zombi ? 'Zombie_Idle_Loop' : antorcha ? 'Idle_Torch_Loop' : escudo ? 'Idle_Shield_Loop' : 'Idle_Loop']], bucle: true };
    case 'caminar': return { tramos: [[zombi ? 'Zombie_Walk_Fwd_Loop' : 'Walk_Loop']], bucle: true };
    case 'correr': return { tramos: [['Jog_Fwd_Loop']], bucle: true };
    case 'herido': return { herido: true };
    case 'morir': return { tramos: [['Death01', 0.5, 1.45]] };
    case 'atacar':
      if (zombi || (a === 'nada' && cu.garras) || (a === 'garras' && !e.heroe)) return { tramos: [['Zombie_Scratch', 0.2, 1.5]] };
      if (a === 'nada' || a === 'garras' || a === 'puno') return { tramos: [['Punch_Cross', 0.05, 0.95]] };
      if (tiro) return { tiro: true };
      if (/lanza|alabarda|daga|varita/.test(a)) return { tramos: [['Sword_Regular_B', 0, undefined, 'g'], ['Sword_Regular_B_Rec', 0, 0.7]] };
      if (/guadana/.test(a)) return { tramos: [['Sword_Regular_A', 0, undefined, 'g'], ['Sword_Regular_A_Rec', 0, 0.7]] };
      return { hachazo: true }; // espadas, hachas, mazas, martillos, mayales y varas: de arriba abajo
    case 'especial':
    case 'lanzar':
      if (e.heroe && cu.presentacion === 'frasco') return { tramos: [['OverhandThrow', 0.1, 1.2]] };
      if (e.heroe && tiro) return { tiro: true };
      return { tramos: [['Spell_Simple_Enter', 0.1], ['Spell_Simple_Shoot', 0, undefined, 'g'], ['Spell_Simple_Exit']] };
  }
  return { tramos: [['Idle_Loop']], bucle: true };
}
/** Los cuadros [clip, segundo]: los ciclos parejos, lo demás de punta a punta con el golpe en el cuadro del juego. */
const suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** Tirar con arco o ballesta: del reposo a apuntar (mezcla), el tiro en el cuadro del golpe y de vuelta. */
function tiroDe(e, acc, n, durs, apunta = 'Pistol_Aim_Neutral') {
  const ki = e.heroe ? D.anim[e.id][acc].impacto : 4, uk = ki / (n - 1), D0 = durs.Pistol_Shoot;
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    if (u < uk) { const s = suave(u / uk * 1.25); return [[['Idle_Loop', 0, 1 - s], [apunta, 0, s]], 0]; }
    const v = (u - uk) / (1 - uk);
    if (v < 0.6) return apunta === 'Pistol_Aim_Neutral' ? ['Pistol_Shoot', Math.min(D0, v / 0.6 * D0)] : [[['Pistol_Shoot', Math.min(D0, v / 0.6 * D0), 0.5], [apunta, 0, 0.5]], 0];
    const s = suave((v - 0.6) / 0.4); return [[['Pistol_Shoot', D0, 1 - s], ['Idle_Loop', 0, s]], 0];
  });
}
/** El hachazo de arriba abajo: del reposo al arma en alto (el final de Sword_Regular_A), el tajo al revés del clip hasta
 *  abajo en el cuadro del golpe y de vuelta al reposo. */
async function hachazoDe(p, e, acc, n, durs, clip = 'Sword_Regular_A') {
  const R0 = B5.has(e.id) ? reposoDe(e) : 'Idle_Loop';
  // el arma en lo más alto del clip y el punto más bajo al que llega después (medidos en la mano del arma)
  let A = durs.Sword_Regular_A, bajo = 0.15;
  if (clip !== 'Sword_Regular_A') { const r = await p.evaluate(([c]) => window.__arribaAbajo(c), [clip]); A = r[0]; bajo = r[1]; }
  const ki = e.heroe ? D.anim[e.id][acc].impacto : 4, uk = ki / (n - 1), dl = 2 / (n - 1);
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    if (u < uk - dl) { const s = suave(u / (uk - dl)); return [[[R0, 0, 1 - s], [clip, A, s]], 0]; }
    if (u <= uk) return [clip, A + (u - (uk - dl)) / dl * (bajo - A)];
    const s = suave((u - uk) / (1 - uk) * 1.1); return [[[clip, bajo, 1 - s], [R0, 0, s]], 0];
  });
}
/** El golpe recibido: el pecho que se va atrás (el clip de cada uno con un poco del empujón de Hit_Knockback) y vuelve al reposo. */
const HERIDO_K = { 4: (process.env.HERIDO_K || '0.45,0.8,0.8,0.35').split(',').map(Number), 6: [0.4, 0.75, 0.9, 0.65, 0.38, 0.15] };
const HERIDO_CLIP = process.env.HERIDO_CLIP || 'Hit_Chest', HERIDO_KB = +(process.env.HERIDO_KB ?? 0.15);
function heridoDe(e, n, clip = 'Hit_Chest') {
  const reposo = reposoDe(e), ini = clip === 'Hit_Knockback' ? 0.05 : 0.08;
  // los jefes y alados de la segunda tanda (B5): el golpe entra y sale parejo y el arma no se va lejos (el Hit_Knockback tiraba el
  // brazo del arma 90° y volvía de un cuadro al siguiente)
  if (B5.has(e.id)) { const kb = HERIDO_K[n] || [0.45, 0.8, 0.8, 0.35]; const ck = HERIDO_CLIP;
    return Array.from({ length: n }, (_, i) => { const w = kb[Math.min(i, kb.length - 1)]; return [[[reposo, 0, 1 - w], [ck, 0.08 + 0.04 * Math.min(1, i / 2), w * (1 - HERIDO_KB)], ['Hit_Knockback', 0.07, w * HERIDO_KB]], 0]; }); }
  const k = n >= 6 ? [0.55, 1, 0.85, 0.55, 0.28, 0.08] : [0.7, 1, 0.5, 0.15];
  return Array.from({ length: n }, (_, i) => { const w = k[Math.min(i, k.length - 1)]; return [[[reposo, 0, 1 - w], [clip, ini + 0.05 * Math.min(1, i / 2), w * 0.65], ['Hit_Knockback', 0.1, w * 0.35]], 0]; });
}
async function cuadrosDe(p, e, acc, n, durs) {
  const tt = tramosDe(e, acc); if (tt.tiro) return tiroDe(e, acc, n, durs, tt.tiro === true ? undefined : tt.tiro); if (tt.hachazo) return hachazoDe(p, e, acc, n, durs, tt.hachazo === true ? undefined : tt.hachazo); if (tt.herido) return heridoDe(e, n, tt.herido === true ? undefined : tt.herido);
  if (tt.mezcla) return Array.from({ length: n }, (_, i) => [tt.mezcla.map(([c, w]) => [c, durs[c] * i / n, w]), 0]);
  const { tramos, bucle } = tt;
  const tr = tramos.map(([c, a = 0, b, g]) => [c, a, b ?? durs[c], g]);
  // (un tramo con desde > hasta va al revés: LayToIdle de 1 a 0 es echarse)
  const T = tr.reduce((s, [, a, b]) => s + Math.abs(b - a), 0);
  const en = (g) => { for (const [c, a, b] of tr) { const L = Math.abs(b - a); if (g <= L + 1e-9) return [c, a + Math.sign(b - a) * g]; g -= L; } const u = tr[tr.length - 1]; return [u[0], u[2]]; };
  if (bucle) return Array.from({ length: n }, (_, i) => en(T * i / n));
  let us = Array.from({ length: n }, (_, i) => i / (n - 1));
  if (acc === 'atacar' || acc === 'lanzar' || acc === 'especial') {
    const ki = e.heroe ? D.anim[e.id][acc].impacto : 4;
    const mano = (acc === 'atacar' && tipoArma(e.def.equipo || {}) === 'arco') ? 'hand_r' : 'hand_r';
    // el golpe: el segundo de más velocidad de la mano dentro del primer tramo
    const gi = Math.max(0, tr.findIndex((x) => x[3] === 'g')); const [c0, a0, b0] = tr[gi]; const antes = tr.slice(0, gi).reduce((s, [, a, b]) => s + (b - a), 0);
    const tp = antes + (await p.evaluate(([c, a, b, m]) => window.__pico(c, a, b, m), [c0, a0, b0, mano])) - a0;
    const up = Math.max(0.05, Math.min(0.95, tp / T)), uk = ki / (n - 1);
    us = us.map((u) => (u <= uk ? (u / uk) * up : up + ((u - uk) / (1 - uk)) * (1 - up)));
  }
  const lista = us.map((u) => en(u * T));
  // que arranque y termine cerca del reposo (el juego pasa de quieto a la acción y de vuelta)
  // la caída empieza de pie: los primeros cuadros salen del reposo (si no, el primer cuadro ya está agachado o en el aire)
  if (acc === 'morir' && process.env.MORIR_SECO !== '1') {
    const q = movDe(e).quieto, reposo = typeof q === 'string' ? q : ZOMBIS.has(e.id) ? 'Zombie_Idle_Loop' : 'Idle_Loop', m = Math.max(2, Math.round(n * 0.18));
    for (let i = 0; i < m; i++) { const w = 1 - suave((i + 0.6) / (m + 0.6)); const [c, t] = lista[i]; if (Array.isArray(c)) continue; lista[i] = [[[c, t, 1 - w], [reposo, 0, w]], 0]; }
  }
  if (acc === 'atacar' || acc === 'lanzar' || acc === 'especial' || acc === 'gesto') {
    const q = acc === 'gesto' || B5.has(e.id) ? movDe(e).quieto : null, reposo = typeof q === 'string' ? q : ZOMBIS.has(e.id) ? 'Zombie_Idle_Loop' : 'Idle_Loop';
    const mez = (i, w) => { const [c, t] = lista[i]; lista[i] = [[[c, t, 1 - w], [reposo, 0, w]], 0]; };
    if (acc === 'gesto') { const m = Math.min(5, n >> 2); for (let i = 0; i < m; i++) { mez(i, 1 - suave((i + 0.5) / m)); mez(n - 1 - i, 1 - suave((i + 0.5) / m)); } }
    else { mez(0, 0.75); if (n > 6) mez(1, 0.3); mez(n - 1, 0.6); if (n > 6) mez(n - 2, 0.25); }
  }
  return lista;
}

/** Cuánto se tensa el arco por cuadro: crece mientras apunta, suelta en el cuadro del tiro (y en el reposo queda floja). */
function tensaDe(e, acc, n) {
  if (tipoArma(e.def.equipo || {}) !== 'arco' || (acc !== 'atacar' && acc !== 'lanzar')) return null;
  const tt = tramosDe(e, acc); if (!tt.tiro) return null;
  const ki = e.heroe ? D.anim[e.id][acc]?.impacto ?? 4 : 4, uk = ki / Math.max(1, n - 1);
  return Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1); return u < uk ? suave(u / uk * 1.15) : 0; });
}
/** La sangre por cuadro: al recibir un golpe, el chorro; al morir, el chorro, las heridas que se abren y el charco que crece. */
function sangreDe(acc, n, e) {
  if (process.env.SANGRE === '0') return null;
  // uno de cada tres enemigos de carne pierde la cabeza al morir (y los esqueletos el cráneo); los héroes y lo que flota, nunca
  const deg = e && !e.heroe && !e.gente && !(e.def.cuerpo || {}).flota && !e.def.jefe && !e.def.aMano && !(e.def.cuerpo || {}).astillas && !(e.def.cuerpo || {}).quitar && hashId(e.id + 'cabeza') % 3 === 0 && process.env.GORE !== '0';
  if (acc === 'morir' && deg) return Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1); return { h: suave((u - 0.15) / 0.5) * 0.7, c: suave((u - 0.4) / 0.6), g: u < 0.75 ? u / 0.75 : -1, d: u > 0.18 ? (u - 0.18) / 0.82 : 0 }; });
  if (acc === 'herido') return Array.from({ length: n }, (_, i) => ({ h: 0, c: 0, g: i / Math.max(1, n - 1) * 1.05 }));
  if (acc === 'morir') return Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1); return { h: suave((u - 0.1) / 0.45), c: suave((u - 0.5) / 0.5), g: u < 0.55 ? u / 0.55 : -1 }; });
  return null;
}
// ------------------------------------------------------------------ hornear un cuerpo
async function hornear(p, e, durs) {
  const dir = path.join(SALIDA, e.id); fs.mkdirSync(dir, { recursive: true });
  const metaF = path.join(dir, 'meta.json');
  // con ACCS se rehacen solo esas acciones: lo demás del meta se guarda aunque vaya FORZAR
  const meta = fs.existsSync(metaF) && (!process.env.FORZAR || ACCS_SOLO) ? JSON.parse(fs.readFileSync(metaF, 'utf8')) : { grupo: e.grupo, acc: {} };
  const cu = e.def.cuerpo || {};
  const r = await p.evaluate((d) => window.__armar(d), { cuerpo: cu, equipo: e.def.equipo || {}, liso: true, semilla: [...e.id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) & 0xffff });
  const alto = cu.alto ?? 1;
  const mov = movDe(e), escala = e.heroe ? ESCALA_HEROE : 1;
  for (const [acc, dirs0] of Object.entries(e.def.claves)) {
    if (ACCS_SOLO && !ACCS_SOLO.includes(acc)) continue;
    if (meta.acc[acc] && !ACCS_SOLO) continue;
    const n = Object.values(dirs0)[0];
    let lista = await cuadrosDe(p, e, acc, n, durs);
    // el héroe camina y corre en 16 rumbos (@1, @3...) y con los medios cuadros (@k~): 24 por ciclo, como el de siempre
    const dirs = { ...dirs0 }; const fino = e.heroe && (acc === 'caminar' || acc === 'correr') && process.env.FINO !== '0';
    if (fino) for (let k = 0; k < 16; k++) { if (k % 2) dirs['@' + k] = n; dirs['@' + k + '~'] = n; }
    const rumbos = Object.fromEntries(Object.keys(dirs).map((d) => [d, d.startsWith('@') ? parseInt(d.slice(1)) * 22.5 : RUMBO[d] ?? +d.slice(1)]));
    if (acc === 'caminar' || acc === 'correr') { const ciclo = lista; meta.zb = meta.zb || {}; meta.zb[acc] = cu.desliza ? 0 : +(await p.evaluate(([c, k]) => window.__zancada(c, k), [ciclo, escala])).toFixed(2); // (lo que se desliza no pisa: el juego usa su zancada de siempre)
      // los medios cuadros: el mismo ciclo corrido medio cuadro
      if (fino) { const tt = tramosDe(e, acc); const tr = tt.tramos.map(([c, a = 0, b]) => [c, a, b ?? durs[c]]); const [c, a, b] = tr[0]; lista = lista.concat(lista.map((_, i) => [c, a + (b - a) * (i + 0.5) / n])); } }
    let tam = Math.ceil(200 * Math.max(1, alto) * (ZOOM || 1) / 2) * 2, res;
    for (let intento = 0; intento < 3; intento++) {
      res = await p.evaluate((pd) => window.__cuadros(pd), { cuadros: lista, sangre: sangreDe(acc, lista.length, e), rumbos, medios: fino ? n : 0, porte: process.env.MOV === '0' ? null : mov.porte, acc, escala, tam, ss: 3, zoom: ZOOM, cabeza: e.heroe ? 1.25 : (cu.cabeza ?? 1) * 1.12, joroba: ZOMBIS.has(e.id) ? 0 : Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.elevar ?? (cu.flota ? 5 : 0), est: estDe(e, acc, lista.length), tensa: tensaDe(e, acc, lista.length), clonarMezcla: esB5(e), medirAlas: process.env.MEDIR_ALAS === '1' });
      if (!res.some((c) => c.toca)) break; tam = Math.ceil(tam * 1.4 / 2) * 2;
    }
    // la receta: lo mismo que se le pidió a la página, para que el juego repinte al héroe con su equipo y su aspecto (pintor_b.ts)
    if (e.heroe) { meta.recetas = meta.recetas || {}; meta.recetas[acc] = { cuadros: lista, n, medios: fino ? n : 0, rumbos: Object.fromEntries(Object.keys(dirs0).map((d) => [d, RUMBO[d]])), sangre: sangreDe(acc, lista.length, e), tensa: tensaDe(e, acc, lista.length), porte: process.env.MOV === '0' ? null : mov.porte, acc, escala, tam, cabeza: 1.25 }; }
    const fr = {};
    if (acc === 'caminar' || acc === 'correr') { meta.pies = meta.pies || {}; meta.pies[acc] = res.filter((c) => c.dir === Object.keys(dirs0)[0]).map((c) => c.pies); }
    res.forEach((c) => { const k = (fr[c.dir] ??= []).length; const f = `${acc}_${c.dir}_${k}.png`; if (c.png) fs.writeFileSync(path.join(dir, f), Buffer.from(c.png.split(',')[1], 'base64')); fr[c.dir].push({ f: c.png ? f : null, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hoja: c.hoja, ...(c.tapa !== undefined ? { tapa: c.tapa } : {}) }); });
    meta.acc[acc] = fr; meta.clips = meta.clips || {}; meta.clips[acc] = lista.map(([c, t]) => (Array.isArray(c) ? c.map((x) => x[0] + '@' + x[1].toFixed(2) + '*' + x[2].toFixed(2)).join('+') : c + '@' + t.toFixed(3)));
    fs.writeFileSync(metaF, JSON.stringify(meta));
  }
  // el héroe de cerca para el inventario (y la vigilia): el reposo en 8 rumbos a 1,4 y 2,1 veces, nítido en vez de agrandado
  if (e.heroe && process.env.CERCA !== '0') for (const [acc, z] of [['muneco14', 1.4], ['muneco21', 2.1], ['muneco26', 2.6]]) {
    if (meta.acc[acc] && !process.env.FORZAR && !ACCS_SOLO) continue; if (ACCS_SOLO && !ACCS_SOLO.includes(acc)) continue;
    const n = 8, lista = await cuadrosDe(p, e, 'quieto', n, durs), dirs = acc === 'muneco26' ? ['so', 's'] : ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
    const res = await p.evaluate((pd) => window.__cuadros(pd), { cuadros: lista, rumbos: Object.fromEntries(dirs.map((d) => [d, RUMBO[d]])), porte: mov.porte, acc: 'quieto', escala, tam: Math.ceil(220 * z / 2) * 2, ss: 3, zoom: z, cabeza: 1.25 });
    const fr = {}; res.forEach((c) => { const k = (fr[c.dir] ??= []).length; const f = `${acc}_${c.dir}_${k}.png`; if (c.png) fs.writeFileSync(path.join(dir, f), Buffer.from(c.png.split(',')[1], 'base64')); fr[c.dir].push({ f: c.png ? f : null, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hoja: c.hoja }); });
    meta.acc[acc] = fr; meta.recetas = meta.recetas || {}; meta.recetas[acc] = { cuadros: lista, n, rumbos: Object.fromEntries(dirs.map((d) => [d, RUMBO[d]])), porte: mov.porte, acc: 'quieto', escala, tam: Math.ceil(220 * z / 2) * 2, zoom: z, cabeza: 1.25 }; fs.writeFileSync(metaF, JSON.stringify(meta));
  }
  return r;
}

(async () => {
  const sel = process.argv[2] || 'todo';
  const cola = entradas(sel); const hilos = Math.max(1, +(process.env.HILOS || 3)); const t0 = Date.now();
  console.log('cuerpos', cola.length, 'fuera', Object.keys(FUERA).join(', '));
  await Promise.all(Array.from({ length: Math.min(hilos, cola.length) }, async () => {
    const { b, p } = await abrir('pintar_b.html'); await p.waitForFunction(() => window.__listo, null, { timeout: 180000 });
    await p.evaluate((m) => window.__preparar(m), MATS); const durs = await p.evaluate(() => window.__clips());
    for (let e; (e = cola.shift());) { const t1 = Date.now(); try { await hornear(p, e, durs); console.log('listo', e.id, ((Date.now() - t1) / 1000).toFixed(0) + ' s'); } catch (err) { console.log('FALLO', e.id, err.message); } }
    await b.close();
  }));
  console.log('todo en', ((Date.now() - t0) / 60000).toFixed(1), 'min');
})();
