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
const CZ_VIEJA = process.env.CAZADORA_VIEJA === '1' || /__cazadoraVieja/.test(process.env.BANDERAS || ''); // (cazadora B, 14 dic) lo de antes
const AQ_VIEJA = process.env.ALQUIMISTA_VIEJA === '1' || /__alquimistaVieja/.test(process.env.BANDERAS || ''); // (alquimista B, 17 dic) lo de antes
const MJ_VIEJO = process.env.MONJE_VIEJO === '1' || /__monjeViejo/.test(process.env.BANDERAS || ''); // (monje B, 14 dic) lo de antes
const DISENO = process.env.DISENO === '0' ? {} : JSON.parse(fs.readFileSync(path.join(__dirname, 'disenos_b.json'), 'utf8'));
const ZOOM = +(process.env.ZOOM_B || 0) || undefined;
/** (monstruos del acto 1, tanda 1, 18 dic 2026) los diseños de antes (disenos_viejos_b.json): con `BANDERAS=__<id>Viejo` ese monstruo sale como
 *  antes; si no, el diseño nuevo lleva el de antes en `equipo.antesMon` para que la página lo use con `__<id>Viejo`. */
const VIEJOS_M = JSON.parse(fs.readFileSync(path.join(__dirname, 'disenos_viejos_b.json'), 'utf8')).monstruos;
const MON_VIEJO = (id) => !!VIEJOS_M[id] && new RegExp('(^|,)__' + id + 'Viejo(=|,|$)').test(process.env.BANDERAS || '');
/** El héroe del B al alto del de siempre (la cabeza grande y el yelmo lo hacían un 5 % más alto). */
const ESCALA_HEROE = +(process.env.ESCALA_HEROE || 0.95); // para las vistas de cerca (no para el juego)
const MATS = JSON.parse(fs.readFileSync(path.join(__dirname, 'materiales.json'), 'utf8'));
const SALIDA = process.env.CUADROS_B || '/tmp/requiem-pruebas/b/cuadros';
const RUMBO = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
const ACCS_SOLO = process.env.ACCS ? process.env.ACCS.split(',') : null;
/** (vigilia B, gestos, 17 dic 2026) `BANDERAS=__gestosVigiliaViejos`: el gesto de la vigilia de antes en las siete clases (la arcanista no cambia). */
const GV_VIEJOS = /__gestosVigiliaViejos/.test(process.env.BANDERAS || '');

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
  for (const [id, d] of Object.entries(D.heroes)) if (quiere(id, 'heroes')) o.push({ id, grupo: 'h', def: { ...d, clase: id, cuerpo: d.cuerpo, equipo: DISENO[id] || d.equipo, claves: { ...d.claves, gesto: Object.fromEntries(Object.keys(d.claves.quieto).map((k) => [k, 24])), morir: Object.fromEntries(Object.keys(d.claves.morir).map((k) => [k, 22])) } }, heroe: true });
  // el diseño de cada enemigo va encima de su equipo (y desde B5, si trae `cuerpo`, también encima de su cuerpo)
  const conDiseno = (d, ds) => { if (!ds) return d; const { cuerpo, ...eq } = ds; return { ...d, cuerpo: cuerpo ? { ...(d.cuerpo || {}), ...cuerpo } : d.cuerpo, equipo: { ...(d.equipo || {}), ...eq } }; };
  for (const [id, d] of Object.entries(D.monstruos)) if (quiere(id, 'monstruos') && !FUERA[id]) { const def = conDiseno(d, MON_VIEJO(id) ? VIEJOS_M[id] : (DISENO.monstruos || {})[id]); if (VIEJOS_M[id] && !MON_VIEJO(id)) { const v = conDiseno(d, VIEJOS_M[id]); def.equipo = { ...def.equipo, antesMon: { id, cuerpo: v.cuerpo, equipo: v.equipo } }; } if (CORRER_TODOS && CORRER_ENEMIGO[id] && d.claves.caminar) def.claves = { ...d.claves, correr: { ...d.claves.caminar } }; o.push({ id, grupo: 'm', def }); } // (hornear2) la carrera con los mismos rumbos que el andar
  if (VIDA) { for (const e of o) e.def = { ...e.def, claves: vidaClaves(e.id), equipo: vidaEquipo(e) }; return o.filter((e) => Object.keys(e.def.claves).length); }
  for (const [id, d] of Object.entries(D.gente)) if (quiere(id, 'gente') && !d.sprite && !FUERA[id]) o.push({ id, grupo: 'm', def: conDiseno(d, (DISENO.gente || {})[id]), gente: true });
  return o;
}

// ------------------------------------------------------------------ qué clip va con cada acción
const tipoArma = (eq) => eq.arma?.tipo || 'nada';
// ------------------------------------------------------------------ la vida antes de la pelea (23 dic 2026)
// Rick: "dinámica de monstruos". Los monstruos esperaban parados. VIDA_B=1 hornea lo que hacen mientras no te ven, en acciones nuevas (nadie las
// tenía): comer de rodillas, rezar, charlar, calentarse en cuclillas, dormir echado y despertar, y la ronda con la antorcha en alto. Va a su propia
// carpeta (CUADROS_B) y se empaca aparte (empacar_vida.py): lo que ya estaba horneado no se toca. Lo usa el juego en juego/vida_monstruos.ts.
const VIDA = process.env.VIDA_B === '1', VIDA_RONDA = process.env.VIDA_RONDA === '1', D8 = (process.env.VIDA_DIRS || 'se,s,so,o,no,n,ne,e').split(',');
const VIDA_COME = ['zombi', 'necrofago', 'desollado', 'ahogado', 'momia', 'hombre_cienaga', 'sediento', 'marinero_percebe', 'cazacabezas', 'ahogado_campanero'], VIDA_REZA = ['cultista', 'penitente', 'monja_hueca', 'sacerdote_caido', 'chacal', 'sacerdote_marea', 'suplicante_animado', 'hechicera_sangre', 'sin_rostro', 'brujo_diablillo', 'bruja'];
const VIDA_CHARLA = ['bandido', 'saqueador', 'guardia_corrupto', 'ballestero_oscuro', 'marinero_percebe', 'cazacabezas', 'diablillo', 'satiro', 'escarchado', 'carcelero'], VIDA_DUERME = ['ogro', 'trol_pantano', 'gigante_helado', 'satiro', 'bandido', 'saqueador', 'carcelero', 'hombre_cienaga'], VIDA_RONDAN = ['guardia_corrupto', 'bandido', 'saqueador', 'cultista', 'ballestero_oscuro', 'escarchado', 'carcelero', 'marinero_percebe', 'cazacabezas', 'esqueleto'];
function vidaClaves(id) {
  const c = {}, pon = (a, n) => { c[a] = Object.fromEntries(D8.map((d) => [d, n])); }; if (process.env.VIDA_TEST) { c.of_prueba = { se: +(process.env.VIDA_N || 14), so: +(process.env.VIDA_N || 14) }; return c; }
  if (VIDA_RONDA) { if (VIDA_RONDAN.includes(id)) for (const a of ['caminar', 'quieto']) c[a] = Object.fromEntries(Object.entries(D.monstruos[id].claves[a]).filter(([d]) => D8.includes(d))); return c; } // (sale con la clave `caminar` para que el pie clave igual; empacar_vida.py la pasa a `v_ronda`)
  if (VIDA_COME.includes(id)) { pon('of_comer', 8); pon('v_alza', 6); } if (VIDA_REZA.includes(id)) { pon('of_rezo', 8); pon('v_alza', 6); } if (VIDA_CHARLA.includes(id)) { pon('of_charla', 10); pon('of_cuclillas', 6); pon('v_alza', 6); } if (VIDA_DUERME.includes(id)) { pon('v_despierta', 9); pon('v_duerme', 6); }
  if (process.env.VIDA_ACC) for (const a of Object.keys(c)) if (!process.env.VIDA_ACC.split(',').includes(a)) delete c[a]; // (hornear solo unas)
  return c;
}
const vidaEquipo = (e) => (VIDA_RONDA ? { ...e.def.equipo, izq: { tipo: 'antorcha', parada: true } } : e.def.equipo);
const VIDA_SP = {
  of_comer: { tramos: [['Fixing_Kneeling', 1.0, 2.2], ['Fixing_Kneeling', 2.2, 1.0]], bucle: true }, of_rezo: { tramos: [['Fixing_Kneeling', 1.0, 1.01]], bucle: true }, of_charla: { tramos: [['Idle_Talking_Loop']], bucle: true }, of_cuclillas: { tramos: [['Crouch_Idle_Loop']], bucle: true },
  v_alza: { tramos: [['Fixing_Kneeling', 4.05, 5.15]] }, v_despierta: { tramos: [['LayToIdle', 0, 1.45]] }, v_duerme: { tramos: [['LayToIdle', 0, 0.01]], bucle: true }, of_prueba: { tramos: [[process.env.VIDA_TEST || 'Idle_Loop']], bucle: true },
};
/** Lo que se arma encima del clip: la boca que baja a la carne, las manos juntas del que reza, las manos al fuego, la antorcha en alto. */
const VIDA_EST = {
  of_comer: (u) => { const m = Math.sin(u * Math.PI * 4); return { pecho: 9 + 4 * m, cabeza: 10 + 8 * m, ladeoCab: 6 * Math.sin(u * Math.PI * 2) }; },
  of_rezo: (u) => { const r = Math.pow(Math.sin(Math.PI * u), 2); return { pecho: -46 + 22 * r, cabeza: -8 + 20 * r, apunta: { upperarm_r: [0.12, -0.72, 0.62], lowerarm_r: [0.52, 0.62, 0.6], upperarm_l: [-0.12, -0.72, 0.62], lowerarm_l: [-0.52, 0.62, 0.6] } }; },
  of_cuclillas: (u) => ({ pecho: -30, cabeza: -10 + 4 * Math.sin(u * Math.PI * 2), apunta: { upperarm_r: [-0.1, -0.55, 0.85], lowerarm_r: [0.2, 0.05 + 0.08 * Math.sin(u * Math.PI * 2), 1], upperarm_l: [0.1, -0.55, 0.85], lowerarm_l: [-0.2, 0.05 - 0.08 * Math.sin(u * Math.PI * 2), 1] } }),
  v_duerme: (u) => ({ pecho: 5 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2)), hombros: 3 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2)) }), // (el que duerme respira: el pecho sube)
  caminar: () => ({ apunta: { upperarm_l: [0.95, -0.42, 0.3], lowerarm_l: [0.72, 0.5, 0.55] } }),
  quieto: () => ({ apunta: { upperarm_l: [0.95, -0.42, 0.3], lowerarm_l: [0.72, 0.5, 0.55] } }),
};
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
  // (gente, segunda vuelta) los que llevan algo en la mano lo llevan como el de siempre (el báculo parado, el martillo colgando,
  // la espada al costado): Idle_Loop; el oficio con su clip propio (`LEER`, `REZAR`, `FORJA`, `VIGILA`) y su porte encima.
  odran: { porte: { '*': { pecho: 10, cabeza: 8, agacha: 5, hombros: 4, inclina: 3 }, of_leer: { cabeza: 22, pecho: 12 } }, quieto: 'Idle_Loop', caminar: 'Walk_Formal_Loop', of_leer: 'LEER' },
  eskel: { porte: { '*': { pecho: 14, cabeza: 10, agacha: 6, hombros: 6 } }, quieto: 'Idle_Loop', caminar: 'Walk_Formal_Loop' },
  cartografo: { porte: { '*': { pecho: 8, cabeza: -6, agacha: 3 }, of_leer: { pecho: 10, cabeza: 6 } }, quieto: 'Idle_Loop', of_leer: 'LEER' },
  lys: { porte: { '*': { cabeza: 9, hombros: 3, codos: -3 }, of_rezar: { pecho: 12, cabeza: 20, codos: 0 } }, quieto: 'Idle_Loop', of_rezar: 'REZAR' },
  sor_salitre: { porte: { '*': { cabeza: 8, pecho: 4, hombros: 3 }, of_rezar: { pecho: 14, cabeza: 20 } }, quieto: 'Idle_Loop', of_rezar: 'REZAR' },
  hollin: { porte: { '*': { cabeza: 7, pecho: 5 }, of_rezar: { pecho: 16, cabeza: 18 } }, quieto: 'Idle_Loop', of_rezar: 'REZAR' },
  brannoc: { porte: { '*': { pecho: -4, abre: 6, hombros: -5 }, of_forjar: { pecho: 8, cabeza: 14, abre: 7 } }, quieto: 'Idle_Loop', of_forjar: 'FORJA' },
  barzin: { porte: { '*': { pecho: 4, abre: 5 }, of_forjar: { pecho: 10, cabeza: 14, abre: 6 } }, quieto: 'Idle_Loop', of_forjar: 'FORJA' },
  jorun: { porte: { '*': { pecho: -3, abre: 7, hombros: -6 }, of_forjar: { pecho: 8, cabeza: 14, abre: 7 } }, quieto: 'Idle_Loop', of_forjar: 'FORJA' },
  hakon: { porte: { '*': { pecho: -5, abre: 8, hombros: -6 }, of_forjar: { pecho: 8, cabeza: 14, abre: 8 } }, quieto: 'Idle_Loop', of_forjar: 'FORJA' },
  tarn: { porte: { '*': { pecho: 3, abre: 5, ladeo: 3 }, of_forjar: { pecho: 12, cabeza: 16, abre: 6, ladeo: 0 } }, quieto: 'Idle_Loop', of_forjar: 'FORJA' },
  hald: { porte: { '*': { pecho: -5, abre: 6, cabeza: -3 } }, quieto: 'Idle_Loop', of_vigilar: 'Idle_No_Loop' },
  sigrun: { porte: { '*': { pecho: -6, abre: 5, cabeza: -4 } }, quieto: 'Idle_Shield_Loop', of_vigilar: { mezcla: [['Idle_Shield_Loop', 0.6], ['Idle_No_Loop', 0.4]] } },
  oya: { porte: { '*': { pecho: -3, abre: 4, ladeo: 3 } }, quieto: 'Idle_Loop', of_vigilar: 'Idle_No_Loop' },
  qadir: { porte: { '*': { pecho: 3, ladeo: 2 } }, quieto: 'Idle_Loop', caminar: 'Walk_Loop' }, // (con la mezcla de cargar, el báculo le cruzaba el cuerpo)
  nahla: { porte: { '*': { cabeza: 4, ladeo: -3 }, of_remover: { pecho: 24, cabeza: 12, ladeo: 0, abre: 4 } }, quieto: 'Idle_Talking_Loop' },
  tlalli: { porte: { '*': { pecho: 6, cabeza: 5, agacha: 3 }, of_remover: { pecho: 24, cabeza: 10, abre: 4 } }, quieto: 'Idle_Loop' },
  vigdis: { porte: { '*': { cabeza: 3, ladeo: 2 }, of_remover: { pecho: 24, cabeza: 12, ladeo: 0, abre: 4 } }, quieto: 'Idle_Loop' },
  ysolde: { porte: { '*': { pecho: -4, cabeza: -5 } }, quieto: 'Spell_Simple_Idle_Loop' },
  mira: { porte: { '*': { cabeza: -6, ladeoCab: 4 } }, quieto: 'Idle_Loop' },
  ixel: { porte: { '*': { pecho: -3, cabeza: -2, codos: -3 } }, quieto: 'Idle_Loop', caminar: 'Walk_Formal_Loop' },
  tomas: { porte: { '*': { pecho: 2, ladeoCab: -3 } }, quieto: 'Idle_No_Loop', caminar: 'Walk_Loop' },
  nino_nieve: { porte: { '*': { pecho: 4, cabeza: 5, hombros: 5, codos: -4 } }, quieto: 'Idle_Loop', caminar: 'Walk_Loop' },
  nerea: { porte: { '*': { cabeza: 3, ladeo: -3 } }, quieto: 'Idle_Loop', caminar: 'Walk_Loop' },
};
/** (gente) Los oficios con nombre: leer (el libro sube al pecho y la cabeza baja, ida y vuelta), rezar (las manos juntas
 *  delante y la reverencia del porte), y el martillo del herrero (sube, cae en el cuadro del golpe del juego y vuelve). */
const OFICIO_GENTE = {
  LEER: { tramos: [['Idle_Loop']], bucle: true }, // (segunda vuelta: el libro lo pone `EST_GENTE.leer` delante del pecho)
  REZAR: { tramos: [['Idle_Rail_Loop']], bucle: true },
  FORJA: { tramos: [['Idle_Loop']], bucle: true }, // (segunda vuelta: el martillo lo arma `EST_GENTE.forjar` a mano)
  REMOVER: { tramos: [['Idle_Loop']], bucle: true },
};
/** (gente, segunda vuelta) Los oficios armados a mano encima del reposo: por cuadro, adónde apunta cada hueso del brazo
 *  (`apunta` de pintar_b: x a la izquierda del cuerpo, y arriba, z adelante; el cuarto número mezcla desde el clip). */
const mezV = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const tramoK = (u, ks) => { for (let i = 0; i < ks.length - 1; i++) { const [u0, v0] = ks[i], [u1, v1] = ks[i + 1]; if (u >= u0 && u <= u1) { const t = (u - u0) / Math.max(1e-6, u1 - u0); return v0.map((x, j) => (Array.isArray(x) ? mezV(x, v1[j], t) : x + (v1[j] - x) * t)); } } return ks[ks.length - 1][1]; };
const EST_GENTE = {
  // el martillo: pausa sobre el yunque, alza corto (3 cuadros), cae en uno, golpe en el 7 de 12, rebote chico y vuelve a posarse
  forjar: (u) => {
    const POSA = [[-0.22, -0.5, 0.82], [-0.03, -0.7, 0.7]], ARRIBA = [[-0.25, 0.75, 0.35], [-0.08, 0.92, -0.3]], GOLPE = [[-0.2, -0.35, 0.9], [0, -0.82, 0.58]], REBOTE = [[-0.24, -0.3, 0.9], [-0.04, -0.4, 0.9]];
    const [b, a] = tramoK(u, [[0, POSA], [0.2, POSA], [0.33, [[-0.28, 0.15, 0.6], [-0.08, 0.3, 0.1]]], [0.42, ARRIBA], [0.5, ARRIBA], [7 / 12, GOLPE], [0.667, REBOTE], [0.78, POSA], [1, POSA]]);
    const pulso = Math.max(0, 1 - Math.abs(u - 7 / 12) / 0.09);
    return { pecho: 3 * pulso - 2 * Math.max(0, 1 - Math.abs(u - 0.46) / 0.1), apunta: { upperarm_r: b, lowerarm_r: a, upperarm_l: [0.2, -0.72, 0.65], lowerarm_l: [-0.25, -0.3, 1] } };
  },
  // la cuchara: las dos manos juntas sobre la olla dan dos vueltas por bucle
  remover: (u) => {
    const an = u * Math.PI * 4, c = Math.cos(an), sn = Math.sin(an), cx = 0.55 * c, cz = 0.45 * sn;
    return { ladeo: 5 * c, pecho: 2 * sn, apunta: { upperarm_r: [0.3 + 0.22 * c, -0.45, 0.9 + 0.2 * sn], lowerarm_r: [0.45 + cx, -0.45, 1 + cz], upperarm_l: [-0.3 + 0.22 * c, -0.45, 0.9 + 0.2 * sn], lowerarm_l: [-0.45 + cx, -0.45, 1 + cz] } }; // (las manos se juntan al medio: los brazos van hacia adentro)
  },
  // Tlalli: la vara queda parada en la derecha y la izquierda revuelve sola
  removerVara: (u) => { const o = EST_GENTE.remover(u); delete o.apunta.upperarm_r; delete o.apunta.lowerarm_r; o.apunta.upperarm_l = [-0.15 + 0.22 * Math.cos(u * Math.PI * 4), -0.45, 0.9]; return o; },
  // a mitad del ciclo alza el arma delante de la cara y le mira el filo (como el de siempre), después la baja y sigue mirando
  vigilar: (u) => {
    const k = Math.max(0, Math.min(1, (u - 0.4) / 0.08)) * (1 - Math.max(0, Math.min(1, (u - 0.62) / 0.1)));
    return k > 0 ? { cabeza: 8 * k, apunta: { upperarm_r: [-0.25, -0.55, 0.8, k], lowerarm_r: [0.4, 0.55, 0.75, k] } } : {};
  },
  // el libro delante del pecho, abierto hacia la cara; la cabeza sigue los renglones
  leer: (u) => ({ ladeoCab: 4 * Math.sin(u * Math.PI * 6), apunta: { upperarm_l: [0.08, -0.55, 0.8], lowerarm_l: [-0.65, 0.45, 0.75] } }),
  // el ciego pasa la hoja con la mano libre
  leerPasa: (u) => { const k = Math.max(0, Math.min(1, (u - 0.68) / 0.06)) * (1 - Math.max(0, Math.min(1, (u - 0.86) / 0.06)));
    return { ladeoCab: 4 * Math.sin(u * Math.PI * 6), apunta: { upperarm_l: [0.08, -0.55, 0.8], lowerarm_l: [-0.65, 0.45, 0.75], ...(k > 0 ? { upperarm_r: [-0.12, -0.8, 0.45, k], lowerarm_r: [0.45 - 0.5 * Math.sin((u - 0.68) / 0.18 * Math.PI), 0.3, 1, k] } : {}) } }; },
};
for (const id of ['brannoc', 'barzin', 'jorun', 'hakon', 'tarn']) MOV_GENTE[id].estFn = { of_forjar: EST_GENTE.forjar };
for (const id of ['nahla', 'tlalli', 'vigdis']) Object.assign(MOV_GENTE[id], { of_remover: 'REMOVER', estFn: { of_remover: EST_GENTE.remover } });
MOV_GENTE.tlalli.estFn = { of_remover: EST_GENTE.removerVara };
for (const id of ['hald', 'oya', 'sigrun']) MOV_GENTE[id].estFn = { of_vigilar: EST_GENTE.vigilar };
MOV_GENTE.odran.estFn = { of_leer: EST_GENTE.leer }; MOV_GENTE.cartografo.estFn = { of_leer: EST_GENTE.leerPasa };
// (aldeas vivas, 24 dic 2026) ALDEA_B=1: la gente sin nombre y lo que les faltaba hacer a los que tienen nombre (aldea_datos.cjs)
if (process.env.ALDEA_B === '1') require('./aldea_datos.cjs').instalar({ D, MATS, DISENO, MOV_GENTE, OFICIO_GENTE, EST_GENTE, mezV, tramoK });
// (HB) La cabeza de los héroes va alzada (`cabeza` negativo en el porte): la cámara mira desde arriba y con la cabeza a plomo o gacha
// se veía solo la coronilla, el pelo como un tazón sobre los ojos.
const MOV_HEROE = {
  berserker: { porte: { '*': { pecho: 12, abre: 7, agacha: 8, hombros: -6, cabeza: -16 }, correr: { pecho: 9, agacha: 3 }, atacar: { pecho: 16, giro: process.env.BERS_GIRO === '1' ? 0.6 : 0.25 }, lanzar: { giro: 0.8 } }, // (vuelta 4: el torso gira más al bajar el hacha; BERS_GIRO=1 lo de antes)
    // (HB) el hachazo a dos manos de arriba abajo, de frente (Sword_Heavy_Combo daba media vuelta y se abría de piernas); el grito de
    // guerra con el pecho afuera y los brazos abiertos (Jump_Start sin despegar)
    quieto: 'Idle_Loop', caminar: 'Walk_Loop', correr: 'Sprint_Loop', atacar: { hachazo: 'TreeChopping_Loop', arriba: 0, abajo: 0.3, arco: 0.5 }, lanzar: { claves: [[0, 'R', 0], [3, 'Jump_Start', 0.14], [6, 'R', 0.6], [11, 'R', 1.4]] },
    estPorte: { lanzar: { pecho: -26, cabeza: -30, hombros: -16, codos: 70, abre: 4 } },
    herido: { herido: 'Hit_Knockback' }, morir: process.env.BERS_VUELA === '1' ? MUERTE.vuela : MUERTE.atras }, // (vuelta 2: cae de espaldas; con Hit_Knockback quedaba sentado y en escorzo, casi de cabeza. BERS_VUELA=1 lo de antes)
  templario: { porte: { '*': { pecho: -3, cabeza: process.env.TEMPLARIO_B15 === '1' ? -5 : -13 /* (templario B16) la cabeza alzada: de perfil se veía gacha */ }, ...(process.env.TEMPLARIO_B12 === '1' ? {} : { quieto: { guardia: 1 }, caminar: { guardia: 1, cabeza: process.env.TEMPLARIO_B15 === '1' ? -5 : -20 }, correr: { guardia: 1 }, herido: { guardia: 1 }, gesto: { guardia: 1 } }) /* (templario B13) el escudo en guardia al costado en todo; TEMPLARIO_B12=1 la vuelta 2 */, atacar: { pecho: -9, cabeza: -10, giro: 1, giroPecho: 0.8, guardia: 1 }, lanzar: { giro: 1, guardia: process.env.TEMPLARIO_B12 === '1' ? 0.8 : 1 } },
    quieto: process.env.ESCUDO_ALTO === '1' ? 'Idle_Shield_Loop' : 'Idle_Loop' /* (B12 vuelta 2) el escudo al costado, el brazo abajo */, caminar: process.env.TEMPLARIO_B12 === '1' ? 'Walk_Formal_Loop' : 'Walk_Loop' /* (templario B13) el andar con más paso entre cuadros */, correr: 'Jog_Fwd_Loop', atacar: process.env.TEMPLARIO_B17 === '1' ? { hachazo: 'Sword_Attack', arriba: 0.33, abajo: 0.405 } : { hachazo: 'TreeChopping_Loop', arriba: 0, abajo: 0.3 } /* (templario B18) el golpe que se lee de arriba abajo, sin el brazo tieso adelante; TEMPLARIO_B17=1 el de antes */, // (HB2: el tajo termina a la altura de la cadera, no doblado) (HB) la espada en alto y el tajo de frente con el escudo en guardia
    lanzar: { claves: [[0, 'R', 0], [3, 'Sword_Regular_A', 0.36], [5, 'Sword_Regular_A', 0.43, 'lin'], [8, 'Sword_Regular_A', 0.43], [11, 'R', 0]] }, // (HB) alza la espada al cielo (con Sword_Block el escudo quedaba de canto)
    herido: { herido: 'Hit_Chest' }, morir: MUERTE.atras },
  arcanista: { porte: { '*': { cabeza: -10, codos: 4 }, quieto: process.env.ARC_TORCH === '1' ? {} : { abre: -3.5, codos: -9 }, atacar: { giro: 1, giroPecho: 0.5, codos: 0 } },
    // (HB) el báculo alzado a dos manos que baja de frente (Sword_Regular_B la echaba al suelo con el vestido en disco); en el reposo
    // el báculo parado en la mano y la otra mano encendida (con Idle_Lantern_Loop el báculo le quedaba acostado sobre los hombros)
    // y corre con el paso más corto (el trote entero le abría el vestido en dos perneras y lo arrastraba en disco)
    quieto: process.env.ARC_TORCH === '1' ? 'Idle_Torch_Loop' : 'Idle_Loop' /* (arcanista B11, vuelta 2) los dos brazos caídos como en la hoja; ARC_TORCH=1 la mano en alto de antes */, caminar: 'Walk_Formal_Loop', correr: { mezcla: [['Jog_Fwd_Loop', 0.62], ['Walk_Formal_Loop', 0.38]] }, atacar: { hachazo: 'TreeChopping_Loop', arriba: 0, abajo: 0.3 }, lanzar: [['Spell_Simple_Enter', 0.1], ['Spell_Simple_Shoot', 0, undefined, 'g'], ['Spell_Simple_Exit']],
    estPorte: { lanzar: { pecho: -16, cabeza: -22, codos: 70, hombros: -16 } }, // (HB2) el conjuro con el cuerpo: arquea el pecho y abre los brazos
    herido: { herido: 'Hit_Head' }, morir: MUERTE.atras /* (HB) sentada con las rodillas arriba el vestido se veía como un tubo hueco */ },
  cazadora: { porte: { '*': { agacha: 4, pecho: 6, cabeza: -8 }, quieto: { agacha: 0, pecho: 4 }, correr: { pecho: 6, agacha: 0 } },
    quieto: CZ_VIEJA ? 'Pistol_Idle_Loop' : 'Idle_Loop' /* (cazadora B, 14 dic) de pie con el arco bajo al costado, como en la hoja; CAZADORA_VIEJA=1 o BANDERAS=__cazadoraVieja el arco alzado de antes */, caminar: 'Walk_Loop', correr: 'Jog_Fwd_Loop', atacar: { tiro: 'Pistol_Aim_Neutral' }, lanzar: { tiro: 'Pistol_Aim_Up' }, // (HB) de pie con el arco listo: agachada en el reposo se leía tirada en el piso
    estPorte: { gesto: { cabeza: 10 } },
    herido: { herido: 'Hit_Chest' }, morir: MUERTE.atras },
  nigromante: { porte: { '*': { pecho: 9, cuello: 2, cabeza: -10, hombros: 5 }, atacar: { giro: 1, giroPecho: 0.6, pecho: 6 }, lanzar: { giro: 1, pecho: -4, cuello: -4, cabeza: -18 } },
    // (HB) la cabeza menos gacha: con cuello 8 y cabeza 6 desde arriba se veía solo la coronilla blanca, una bola gris sin cara
    // (HB) la estocada con el báculo (Punch_Jab) y la invocación con el báculo en alto (Idle_Rail_Call); Push_Loop lo dejaba empujando
    quieto: 'Spell_Simple_Idle_Loop', caminar: 'Walk_Formal_Loop', correr: 'Jog_Fwd_Loop', atacar: { claves: [[0, 'R', 0], [3, 'Punch_Cross', 0.14], [7, 'Punch_Cross', 0.29, 'in'], [9, 'Punch_Cross', 0.42], [11, 'R', 0]] },
    // (HB3) la invocación erguido: alza el báculo y abre la garra hacia el piso donde se levantan los muertos (con Idle_Rail_Call se
    // doblaba en dos sobre el báculo de través y la capa quedaba tiesa como una tabla); LANZAR_NIGRO_VIEJO=1 lo de antes
    lanzar: process.env.LANZAR_NIGRO_VIEJO === '1' ? ['Idle_Rail_Call', 0.2, 1.7] : { claves: [[0, 'R', 0], [4, 'Spell_Simple_Enter', 0.53], [7, 'Spell_Simple_Shoot', 0.25], [8, 'Spell_Simple_Shoot', 0.4], [11, 'R', 0]] },
    herido: { herido: 'Hit_Head' }, morir: MUERTE.vuela /* (HB) la túnica larga, sentado, era un tubo hueco */ },
  monje: { porte: { '*': { abre: 5, cabeza: -8 }, caminar: { pecho: 4 }, atacar: { giro: 1, giroPecho: 0.4, agacha: 4 }, lanzar: { giro: 1 } },
    // (HB) los tres golpes del juego (golpes 2, 5 y 8): directo, cruzado y directo, de frente (Melee_Hook lo tiraba al piso de espaldas)
    quieto: MJ_VIEJO ? 'Idle_FoldArms_Loop' : 'Idle_Loop' /* (monje B, 14 dic) de pie con los puños vendados a los costados, como en la hoja; MONJE_VIEJO=1 o BANDERAS=__monjeViejo los brazos cruzados de antes */, caminar: 'Walk_Loop', correr: 'Sprint_Loop', atacar: { claves: [[0, 'R', 0], [1, 'Punch_Jab', 0.14], [2, 'Punch_Jab', 0.22], [3, 'Punch_Jab', 0.45], [4, 'Punch_Cross', 0.17], [5, 'Punch_Cross', 0.27], [6, 'Punch_Cross', 0.55], [7, 'Punch_Jab', 0.15], [8, 'Punch_Jab', 0.21], [9, 'Punch_Jab', 0.42], [11, 'R', 0]] },
    // (HB3) el poder: planta los pies abiertos, junta el aire y suelta las palmas adelante (Shield_Dash lo tiraba de rodillas, y erguido
    // a la fuerza quedaba doblado en dos); LANZAR_MONJE_VIEJO=1 lo de antes
    lanzar: process.env.LANZAR_MONJE_VIEJO === '1' ? ['Shield_Dash', 0.0, 1.1] : { claves: [[0, 'R', 0], [4, 'Spell_Simple_Enter', 0.5], [6, 'Spell_Simple_Shoot', 0.22, 'in'], [8, 'Spell_Simple_Shoot', 0.42], [11, 'R', 0]] }, estPorte: { lanzar: { abre: 9, agacha: 7, pecho: 3, cabeza: -6 } },
    herido: { herido: 'Hit_Chest' }, morir: MUERTE.vuela },
  druida: { porte: { '*': { pecho: 5, abre: 4, cabeza: -12 }, atacar: { giro: 1, giroPecho: 0.6, pecho: 10 }, lanzar: { giro: 1, giroPecho: 0.8 } }, // (druida B12, vuelta 2) giroPecho al lanzar: el brazo del conjuro hacia el blanco, no de lado
    // (HB) el báculo en alto, de través, que baja y golpea de frente (el Sword_Attack entero lo abría de piernas en el suelo); el poder
    // con el báculo parado delante (Farm_PlantSeed lo doblaba de espaldas a la cámara)
    quieto: 'Idle_Loop', caminar: 'Walk_Loop', correr: 'Jog_Fwd_Loop', atacar: { hachazo: 'Sword_Attack', arriba: 0.31, abajo: 0.41 }, lanzar: { claves: [[0, 'R', 0], [4, 'Spell_Simple_Enter', 0.53], [7, 'Spell_Simple_Shoot', 0.25], [8, 'Spell_Simple_Shoot', 0.4], [11, 'R', 0]] }, // (HB2) erguido, la mano libre que llama y suelta, la cara arriba
    estPorte: { lanzar: { pecho: -6, cabeza: -18, codos: 16 }, gesto: { cabeza: -24, pecho: -8 } },
    herido: { herido: 'Hit_Knockback' }, morir: MUERTE.atras },
  alquimista: { porte: { '*': { pecho: 4, cabeza: -8 }, lanzar: { giro: 1, giroPecho: 0.5 } },
    quieto: AQ_VIEJA ? 'Idle_Lantern_Loop' : 'Idle_Loop' /* (alquimista B, 17 dic) de pie con la ballesta colgando de la mano, como en la hoja; ALQUIMISTA_VIEJA=1 o BANDERAS=__alquimistaVieja la mano en alto de antes */, caminar: AQ_VIEJA ? 'Walk_Carry_Loop' : 'Walk_Loop', correr: 'Jog_Fwd_Loop', atacar: { tiro: 'Pistol_Aim_Neutral' }, lanzar: { claves: [[0, 'R', 0], [3, 'Punch_Jab', 0.12], [5, 'Punch_Jab', 0.15], [6, 'Punch_Jab', 0.21, 'in'], [8, 'Punch_Jab', 0.33], [11, 'R', 0]] }, // (HB2) el frasco con la mano libre: OverhandThrow tiraba con la de la ballesta
    estPorte: { atacar: { pecho: -9, ladeo: -12, adelante: 14, cabeza: -3 }, lanzar: { ladeo: -20, pecho: 4 } }, estCurva: { atacar: 'retroceso', lanzar: 'lanza' },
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
  esqueleto: { quieto: 'Idle_Shield_Loop', caminar: mez([WF, 0.6], [Z, 0.4]), porte: { '*': { pecho: 4, cabeza: 0, hombros: 8, ladeoCab: 8 } } },
  esqueleto_arquero: { quieto: 'Pistol_Idle_Loop', caminar: mez([WF, 0.7], [Z, 0.3]), porte: { '*': { pecho: 8, cabeza: 6, hombros: 6 } } },
  zombi: { porte: { '*': { cabeza: 14, ladeoCab: 14, adelante: 18, inclina: 4 } } },
  necrofago: { quieto: 'Idle_Loop', caminar: mez([WL, 0.5], [Z, 0.5]), correr: 'Sprint_Loop', porte: { '*': MON_VIEJO('necrofago') ? { pecho: 16, cabeza: -12, adelante: 14, agacha: 7, hombros: 6 } : { pecho: 20, cabeza: -14, adelante: 15, agacha: 7, hombros: 9 } /* (tanda 2) más echado adelante, la sierra del espinazo arriba */, correr: { pecho: 26, cabeza: -18, agacha: 0 } } }, // (B7: agachado del todo era una bola gris)
  diablillo: { quieto: 'Idle_Loop', caminar: WL, correr: 'Sprint_Loop', porte: { '*': { agacha: 12, abre: 10, pecho: 12, cabeza: -6 } } },
  brujo_diablillo: { quieto: 'Spell_Simple_Idle_Loop', caminar: WF, porte: { '*': { pecho: 16, cuello: 10, agacha: 6 } } },
  satiro: { quieto: 'Idle_Loop', caminar: WL, porte: { '*': { pecho: -6, abre: 10, agacha: 7, cabeza: -6 } } },
  momia: { quieto: 'Zombie_Idle_Loop', caminar: mez([Z, 0.7], [WF, 0.3]), porte: { '*': { adelante: 38, cabeza: 4, pecho: -2 } } },
  caballero_muerto: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -4, abre: 7, cabeza: -4 } } },
  espectro: { quieto: 'Spell_Simple_Idle_Loop', porte: { '*': { pecho: 14, cabeza: 10, adelante: 30 } } },
  cultista: { quieto: 'Idle_Talking_Loop', caminar: WF, porte: { '*': { pecho: 8, cabeza: 14, cuello: 6 } } },
  bruja: { quieto: 'Idle_Loop', caminar: mez([WF, 0.5], [Z, 0.5]), porte: { '*': { pecho: 10, cuello: -4, cabeza: -6, inclina: 5 } } }, // (B7: con la joroba y el pecho a 24 la cabeza quedaba tendida hacia adelante)
  desollado: { quieto: 'Idle_Loop', caminar: WL, correr: 'Sprint_Loop', porte: { '*': { pecho: 12, agacha: 5, abre: 7, adelante: 14, cabeza: -6 } } },
  sin_rostro: { quieto: 'Idle_No_Loop', caminar: WF, porte: { '*': { cabeza: 12, ladeoCab: 16, hombros: 10 } } },
  penitente: { quieto: MON_VIEJO('penitente') ? 'Idle_Rail_Loop' : 'Idle_Loop', caminar: mez([Z, 0.5], [WF, 0.5]), porte: { '*': MON_VIEJO('penitente') ? { pecho: 15, cuello: 8, cabeza: 6 } : { pecho: 9, cuello: 2, cabeza: -6, hombros: 5 } } }, // (monstruos del acto 1) la cabeza del saco levantada: gacha solo se veía la coronilla
  aparecida: { quieto: 'Idle_Loop', porte: { '*': { cabeza: 18, ladeoCab: 16, adelante: 12 } } },
  bandido: { quieto: 'Sword_Idle', caminar: WL, porte: { '*': { agacha: 5, pecho: 6 }, quieto: { agacha: 3 } } },
  ballestero_oscuro: { quieto: 'Pistol_Idle_Loop', caminar: WF, porte: { '*': { pecho: 3 } } },
  gigante_helado: { caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 10, abre: 12, agacha: 6, hombros: -6 } } },
  guardia_corrupto: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -3, abre: 5, cabeza: -4 } } },
  sacerdote_caido: { quieto: 'Idle_Talking_Loop', caminar: WF, porte: { '*': { pecho: -4, cabeza: -8 } } },
  // (Vesperio, 23 dic) camina derecho con la vela delante del pecho, como en la procesión; al cantar abre los dos brazos y echa la cabeza al cielo
  vesperio: { quieto: 'Idle_Loop', caminar: WF, lanzar: { claves: [[0, 'R', 0], [4, 'Spell_Simple_Enter', 0.5], [7, 'Spell_Simple_Shoot', 0.3], [11, 'R', 0]] }, porte: { '*': { pecho: -3, cabeza: -5 } }, muertes: ['desploma'],
    estFn: (() => { const s = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, vela = (k = 1, a = 0) => ({ upperarm_l: [0.62, -0.7 + 0.02 * a, 0.5 * k], lowerarm_l: [-0.12, 0.46 + 0.03 * a, 0.95 * k] }), cielo = (k) => ({ upperarm_r: [-0.78, 0.34 * k - 0.6 * (1 - k), 0.42], lowerarm_r: [-0.42, 0.88 * k - 0.5 * (1 - k), 0.36], upperarm_l: [0.62 + 0.16 * k, -0.7 + 0.86 * k, 0.5 - 0.08 * k], lowerarm_l: [-0.12 + 0.5 * k, 0.46 + 0.4 * k, 0.95 - 0.6 * k] });
      return { quieto: (u) => { const o = Math.sin(u * Math.PI * 2); return { pecho: 1.2 * o, cabeza: 2 * Math.sin(u * Math.PI * 2 - 0.6), ladeo: 1.2 * Math.sin(u * Math.PI * 2 + 0.8), apunta: vela(1, o) }; }, caminar: (u) => ({ apunta: vela(1, Math.sin(u * Math.PI * 4)) }), herido: () => ({ apunta: vela(0.8) }),
        lanzar: (u) => { const k = s(u / 0.42) * (1 - s((u - 0.8) / 0.2)); return { pecho: -13 * k, cabeza: -22 * k, apunta: cielo(k) }; } }; })() },
  segador: { quieto: 'Spell_Simple_Idle_Loop', porte: { '*': { pecho: 16, cabeza: 14, hombros: 8 } } },
  trol_pantano: { caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 18, abre: 13, agacha: 8, adelante: 14, cabeza: -10 } } },
  hechicera_sangre: { quieto: 'Idle_Lantern_Loop', caminar: WF, porte: { '*': { pecho: -4, cabeza: -4, ladeoCab: -6 } } },
  caballero_espectral: { quieto: 'Idle_Shield_Loop', porte: { '*': { pecho: -3, abre: 4 } } },
  carcelero: { quieto: 'Idle_Torch_Loop', caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 12, abre: 9, hombros: -4 } } },
  lich: { quieto: 'Spell_Simple_Idle_Loop', caminar: WF, porte: { '*': { pecho: -6, cabeza: -8 } } },
  verdugo: { quieto: 'Idle_Loop', caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 6, abre: 12, hombros: -6, agacha: 5 } } },
  ogro: { caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 18, abre: 14, agacha: 10, adelante: 15, cabeza: -10 } } },
  caballero_abismo: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -4, abre: 10, hombros: -4 } } },
  monja_hueca: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: 10, cabeza: 20, adelante: 18 } } },
  ahogado: { quieto: 'Idle_Loop', caminar: mez([Z, 0.5], [WL, 0.5]), porte: { '*': { ladeoCab: 14, cabeza: 14, inclina: -5, adelante: 8, pecho: 8, hombros: 7 } } }, // (B7: de pie y vencido, chorreando; agachado era una bola azul)
  saqueador: { quieto: 'Idle_Loop', caminar: WL, porte: { '*': { agacha: 6, pecho: 8, abre: 4 } } },
  chacal: { quieto: 'Idle_Loop', caminar: WF, porte: { '*': { pecho: -6, cabeza: -6 } } },
  rey_sin_sombra: { quieto: 'Idle_Loop', caminar: mez([WF, 0.7], [Z, 0.3]), porte: { '*': { pecho: -4, cabeza: -6 } } },
  cazacabezas: { quieto: 'Idle_Loop', caminar: WL, correr: 'Sprint_Loop', porte: { '*': { pecho: 9, agacha: 7, abre: 6 }, correr: { pecho: 18, agacha: 2 } } }, // (B7: el acecho agachado lo dejaba de 0,7 del alto)
  hombre_cienaga: { quieto: 'Idle_Loop', caminar: mez([WC, 0.55], [WL, 0.45]), porte: { '*': { pecho: 13, adelante: 11, abre: 8, ladeoCab: 8 } } },
  madre_cienaga: { quieto: 'Idle_Lantern_Loop', caminar: mez([WF, 0.5], [Z, 0.5]), porte: { '*': { pecho: 16, cuello: -6, cabeza: -18 } } }, // (B7: la cara de la vieja a la vista; antes la cúpula del pelo)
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
  angel_sediento: { quieto: 'Idle_Loop', caminar: WF, correr: WF, atacar: [['Punch_Cross', 0.05, undefined, 'g'], ['Punch_Cross', 0.5, 0.95]], porte: { '*': { pecho: 10, adelante: 12, cabeza: process.env.ANGEL_B9 === '1' ? 6 : -22 }, correr: { pecho: 22 } }, morir: MUERTE.atras }, // (B10: la cabeza alzada, que la cara se vea desde arriba; ANGEL_B9=1 la gacha)
  guardian_halo: { quieto: 'Idle_Loop', caminar: WF, correr: 'Jog_Fwd_Loop', atacar: { hachazo: 'Sword_Regular_A' }, // (B con su _Rec daba un latigazo de la lanza al cambiar de clip)
    porte: { '*': { pecho: -3, abre: 5, cabeza: -3 }, atacar: process.env.GUARDIAN_GIRA === '1' ? {} : { giro: 0.9, giroPecho: 0.7 } }, morir: MUERTE.atras }, // (E3: sin el giro daba la espalda en `so` dos cuadros del golpe)
  ahogado_campanero: { quieto: 'Idle_Loop', caminar: mez([Z, 0.4], [WL, 0.6]), correr: 'Jog_Fwd_Loop', atacar: { hachazo: 'Sword_Regular_A' }, porte: { '*': { ladeoCab: 12, cabeza: -10, cuello: -6, pecho: 2, adelante: 6, abre: 6 } }, morir: MUERTE.vuela },
  marinero_percebe: { atacar: { hachazo: 'Sword_Regular_A' }, morir: MUERTE.atras, quieto: 'Idle_Loop', caminar: mez([WF, 0.6], [Z, 0.4]), porte: { '*': { pecho: 8, cabeza: 10, ladeoCab: -8, hombros: 6 } } },
  sacerdote_marea: { quieto: 'Idle_Lantern_Loop', caminar: mez([WF, 0.6], [Z, 0.4]), correr: 'Jog_Fwd_Loop', lanzar: ['Idle_Rail_Call', 0.2, 1.9], porte: { '*': { pecho: 6, cuello: 2, cabeza: -6 } }, morir: MUERTE.atras },
  sediento: { quieto: process.env.SEDIENTO_B9 === '1' ? 'Zombie_Idle_Loop' : 'Idle_Loop', caminar: mez([Z, 0.5], [WL, 0.5]), correr: 'Sprint_Loop', atacar: [[ZS, 0.2, 1.5]], porte: { '*': process.env.SEDIENTO_B9 === '1' ? { pecho: 12, cuello: 0, cabeza: -24, adelante: 12 } : { pecho: 5, cuello: 0, cabeza: -16, adelante: 4 }, correr: { pecho: 24, cabeza: -30 } }, morir: MUERTE.vuela }, // (B10: más erguido y con la piel seca clara del sprite; SEDIENTO_B9=1 el doblado de antes)
  suplicante_animado: { quieto: 'Idle_Loop', caminar: mez([WF, 0.5], [Z, 0.5]), correr: WF, atacar: { hachazo: 'Sword_Regular_A' }, porte: { '*': { pecho: 8, cabeza: -10, adelante: 15 } }, morir: MUERTE.atras },
  sirena_hueca: { quieto: 'Idle_Loop', caminar: 'Idle_Loop', correr: 'Idle_Loop', atacar: [[ZS, 0.2, 1.5]], lanzar: ['Idle_Rail_Call', 0.2, 1.9], porte: { '*': { pecho: 6, cabeza: -4, adelante: 14, codos: 10 }, caminar: { pecho: 14 }, correr: { pecho: 22 } }, morir: MUERTE.atras },
  jefe_verdugo: { quieto: 'Idle_Loop', caminar: mez([WC, 0.55], [WL, 0.45]), atacar: { hachazo: 'Sword_Regular_A' } /* (jefes4: el tajo de HZ lo doblaba hasta el piso y la cuchilla saltaba de la cara al suelo) */, lanzar: ['OverhandThrow', 0.1, 1.2], especial: 'Idle_Torch_Loop',
    herido: { herido: 'Hit_Knockback' }, porte: { '*': { pecho: 3, abre: 11, agacha: 4, hombros: -10, cabeza: -6 } }, morir: MUERTE.vuela },
  jefe_rey_escarcha: { quieto: 'Idle_Loop', caminar: mez([WF, 0.6], [WC, 0.4]), atacar: { hachazo: 'Sword_Regular_A' }, // (jefes4: con HZ se tendía casi horizontal)
    especial: ['Jump_Land', 0, 1.27], herido: { herido: 'Hit_Knockback' },
    porte: { '*': { pecho: -4, abre: 9, cabeza: -6, hombros: -4 } }, morir: MUERTE.atras },
  jefe_rey_sin_sombra: { quieto: 'Idle_Loop', caminar: mez([WF, 0.7], [Z, 0.3]), atacar: { hachazo: 'Sword_Regular_A' }, especial: ['Push_Loop', 0.0, 1.3], porte: { '*': { pecho: -4, cabeza: -15 } }, morir: MUERTE.atras },
  jefe_abadesa: { quieto: 'Idle_Loop', caminar: WF, atacar: [[ZS, 0.2, 1.5]], especial: ['Idle_Rail_Call', 0.2, 1.9], estPorte: { especial: { cabeza: -20, pecho: -8 } },
    porte: { '*': { pecho: 8, cabeza: 10, adelante: 10 } }, morir: MUERTE.atras },
  jefe_campana_ahoga: { quieto: 'Idle_Loop', caminar: 'Idle_Loop', atacar: [[ZS, 0.2, 1.5]], especial: [['Idle_Loop', 0, 1.6]], estPorte: { especial: { cabeza: -26, pecho: -12, codos: 80, hombros: -10 } }, // (jefes como su retrato, 24 dic 2026) la cara al cielo y los brazos abiertos a los lados de la campana
    porte: { '*': { pecho: 0, cuello: -4, cabeza: -20, abre: 24, codos: 8 } }, morir: [['Zombie_Idle_Loop', 0, 1.2]], morirPorte: { pecho: 22, cabeza: 26, adelante: 40, codos: -20 } },
  jefe_madre_cienaga: { quieto: 'Idle_Loop', caminar: 'Idle_Loop', atacar: [[ZS, 0.2, 1.5]], especial: ['Idle_Rail_Call', 0.2, 1.9], estPorte: { especial: { pecho: -16, cabeza: -22 } }, // (jefes como su retrato, 24 dic 2026) erguida sobre el buche: encorvada sobre él (Zombie_Idle_Loop con el pecho a 16) solo se le veía el pelo
    porte: { '*': { pecho: 4, cuello: 4, cabeza: -20, hombros: 6, adelante: 30, codos: 26 } }, morir: [['Idle_Loop', 0, 1.2]], morirPorte: { adelante: 70, cabeza: -10, pecho: -32, codos: 15 } },
  jefe_ozmaren: { quieto: 'Idle_Loop', caminar: mez([WC, 0.6], [WL, 0.4]), atacar: { hachazo: HZ }, especial: [['Idle_Loop', 0, 1.6]], estPorte: { especial: { pecho: -24, cabeza: -26, hombros: -12, codos: 80 } },
    herido: { herido: 'Hit_Knockback' }, porte: { '*': process.env.OZ_B9 === '1' ? { pecho: 20, abre: 18, agacha: 14, hombros: -8, cabeza: -14, codos: 12 } : (process.env.OZ_B10 === '1' ? { pecho: 4, abre: 9, agacha: 2, hombros: -2, cabeza: -18, codos: 40 } : { pecho: 13, abre: 10, agacha: 6, hombros: 8, cuello: -8, cabeza: -34, codos: 16, adelante: 14 } /* (jefes como su retrato, 24 dic 2026) la cara a la vista: con el pecho a 26 y la cabeza gacha solo se veía la coronilla */) }, morir: MUERTE.atras }, /* (B10 cuarta: la joroba del sprite, los hombros arriba y los brazos colgando; OZ_B10=1 la tercera) */ // (B10: erguido como el sprite, las piernas largas a la vista; OZ_B9=1 el agazapado de antes)
  jefe_aun_saar: { quieto: 'Idle_Loop', caminar: 'Idle_Loop', atacar: ESPELL, especial: [['Idle_Loop', 0, 1.6]], estPorte: { especial: { pecho: -16, cabeza: -22 } },
    porte: { '*': { pecho: -8, cuello: -4, cabeza: -18, codos: 14, abre: 12, hombros: -4 } }, morir: [['Idle_Loop', 0, 1.2]], morirPorte: { pecho: 24, cabeza: 22, codos: 30 }, morirCurva: 'peso' }, // (jefes como su retrato, 24 dic 2026) el pecho abierto y la cara sin cara mirando a la cámara
});
// (B10) El conjuro sale del reposo y vuelve a él (claves con 'R'): con Push_Loop la bruja y los suyos se doblaban hasta el piso y
// terminaban agachados, y el Spell_Simple de siempre terminaba con la mano arriba (el cuadro siguiente saltaba al reposo).
// LANZAR_B9=1 lo de antes.
if (process.env.LANZAR_B9 !== '1') {
  const LANZA8 = { claves: [[0, 'R', 0], [3, 'Spell_Simple_Enter', 0.53], [4, 'Spell_Simple_Shoot', 0.25], [5, 'Spell_Simple_Shoot', 0.42], [6, 'Spell_Simple_Exit', 0.35], [7, 'R', 0]] }; // (la vuelta por el Exit: mezclar el tiro con el reposo de golpe llevaba la mano de lado)
  for (const id of ['bruja', 'cultista', 'brujo_diablillo', 'hechicera_sangre', 'abadesa']) MOV_ENEMIGO[id].lanzar = LANZA8;
  MOV_ENEMIGO.cine_mira = { ...(MOV_ENEMIGO.cine_mira || {}), lanzar: LANZA8, porte: { '*': { cabeza: -6, ladeoCab: 4 } } }; // (la cara alzada como Mira: gacha se veía la coronilla)
}
// (B10) El verdugo jefe alza la cuchilla con el brazo abierto al costado y el codo doblado, como el sprite: con el brazo del clip
// colgando, la cuchilla alzada quedaba delante de la cara y el brazo se perdía detrás del torso. En el golpe, el lanzar y el especial
// sale de ahí y vuelve; al morir se suelta. VERDUGO_B9=1 lo de antes.
if (process.env.VERDUGO_B9 !== '1') {
  const BR = (k) => (k > 0.001 ? { apunta: { upperarm_r: [-0.95, -0.25, 0.08, k], lowerarm_r: [-0.7, 0.62, 0.25, k] } } : {});
  const sost = (u) => BR(1), ida = (u) => BR(Math.max(1 - suave((u - 0.2) / 0.3), suave((u - 0.72) / 0.28))), cae = (u) => BR(1 - suave(u / 0.3));
  MOV_ENEMIGO.jefe_verdugo.estFn = { quieto: sost, caminar: sost, correr: sost, herido: sost, atacar: ida, lanzar: sost, especial: sost, morir: cae };
  MOV_ENEMIGO.jefe_verdugo.sostener = ['lanzar', 'especial']; MOV_ENEMIGO.jefe_verdugo.topeEn = ['lanzar']; MOV_ENEMIGO.jefe_verdugo.calmar = { lanzar: [0, 0.45, 0.6, 0.45, 0.15] }; // (con la cuchilla alzada, el tiro doblado hasta el piso la barría de arriba abajo) // (la cadena va en la izquierda: la cuchilla sigue alzada)
}
// (hornear2, 5 dic 2026) Ozmaren con las manos a la rodilla, como el sprite: con el brazo del reposo (el codo doblado, el brazo
// adelante y abierto) las muñecas quedaban a la altura de la cadera y las garras a medio muslo. `estira` (el codo recto) alzaba las
// manos porque el brazo apuntaba adelante. Ahora brazo y antebrazo cuelgan (`apunta`, por cuadro en `est`, así va encima del porte):
// enteros en el reposo, a OZ_K_ANDA al andar y correr (queda algo del vaivén), y en el golpe, el conjuro y el especial salen de ahí y
// vuelven (al golpe no se le toca el medio). OZ_MANOS_B10=1 lo de antes; OZ_APUNTA='{"u":[x,y,z],"l":[x,y,z]}' para probar.
/** (hornear2) Ozmaren: brazo y antebrazo más largos (la mano sin agrandar), para que colgando lleguen a la rodilla. */
const BRAZO_LARGO = process.env.OZ_MANOS_B10 === '1' ? {} : { jefe_ozmaren: process.env.OZ_BRAZO ? JSON.parse(process.env.OZ_BRAZO) : { upperarm: 1.25, lowerarm: 1.4, hand: 0.83 } };
function brazoLargo(id, cu) { const b = BRAZO_LARGO[id]; if (!b) return cu; const eh = { ...(cu.escalaHueso || {}) }; // (los valores van tal cual: upperarm 1,1 y lowerarm 1,32 eran los de B10)
  for (const s of ['l', 'r']) for (const [h, k] of Object.entries(b)) eh[h + '_' + s] = k;
  return { ...cu, escalaHueso: eh }; }
if (process.env.OZ_MANOS_B10 !== '1') {
  const A = process.env.OZ_APUNTA ? JSON.parse(process.env.OZ_APUNTA) : { u: [0.62, -1, 0.12], l: [0.28, -1, 0.22] }, KA = +(process.env.OZ_K_ANDA || 0.8);
  const ap = (k) => (k > 0.001 ? { apunta: { upperarm_l: [A.u[0], A.u[1], A.u[2], k], upperarm_r: [-A.u[0], A.u[1], A.u[2], k], lowerarm_l: [A.l[0], A.l[1], A.l[2], k], lowerarm_r: [-A.l[0], A.l[1], A.l[2], k] } } : {});
  const sale = (u) => ap(Math.max(1 - suave(u / 0.3), suave((u - 0.75) / 0.25)));
  MOV_ENEMIGO.jefe_ozmaren.estFn = { quieto: () => ap(1), caminar: () => ap(KA), correr: () => ap(KA), herido: () => ap(0.85), atacar: sale, lanzar: sale, especial: sale, morir: (u) => ap(1 - suave(u / 0.35)) };
}
// ------------------------------------------------------------------ los 40 humanoides comunes, pulidos (B7)
/** Con la mezcla arreglada, su propio reposo en las transiciones y el golpe recibido parejo (como los de B5), y un golpe que se
 *  lee: anticipación arriba, el tajo y la vuelta. Antes cada familia tenía un clip de combo (Sword_Regular_C, _B con su
 *  recuperación, Sword_Heavy_Combo) que en 8 cuadros se veía como un salto, un giro o el cuerpo tendido en el piso.
 *  `HUM_VIEJO=1` los deja como estaban. */
const PULIDO = new Set(process.env.HUM_VIEJO === '1' ? [] : ['esqueleto', 'esqueleto_arquero', 'zombi', 'necrofago', 'diablillo', 'brujo_diablillo', 'satiro', 'momia', 'caballero_muerto', 'espectro', 'cultista', 'bruja', 'desollado', 'sin_rostro', 'penitente', 'aparecida', 'bandido', 'ballestero_oscuro', 'gigante_helado', 'guardia_corrupto', 'sacerdote_caido', 'vesperio', 'segador', 'trol_pantano', 'hechicera_sangre', 'caballero_espectral', 'carcelero', 'lich', 'verdugo', 'ogro', 'caballero_abismo', 'monja_hueca', 'ahogado', 'saqueador', 'chacal', 'rey_sin_sombra', 'cazacabezas', 'hombre_cienaga', 'madre_cienaga', 'escarchado', 'rey_escarcha']);
/** El golpe de un humanoide pulido según lo que lleva en la mano (si su entrada no trae `atacar`). */
function ataquePulido(e) {
  const a = tipoArma(e.def.equipo || {}), cu = e.def.cuerpo || {};
  if (ZOMBIS.has(e.id) || a === 'garras' || (a === 'nada' && cu.garras)) return [['Zombie_Scratch', 0.2, 1.5]];
  if (a === 'nada' || a === 'puno') return [['Punch_Cross', 0.05, 0.95]];
  if (a === 'arco' || a === 'ballesta') return { tiro: true };
  // la daga y la varita: la puñalada recta (el Sword_Regular_B tendía el cuerpo en el piso y la túnica se volvía un disco)
  if (/daga|varita/.test(a)) return [['Punch_Cross', 0.05, 0.95]];
  // espadas, hachas, mazas, mayales, mandobles, cetros, báculos, lanzas, alabardas y la guadaña: de arriba abajo
  return { hachazo: 'Sword_Regular_A' };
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
    // (jefes4) lanzar, especial, herido y morir salen del reposo y vuelven a él: antes arrancaban con el ala plegada (0,08) y el que
    // reposa con las alas abiertas (Ozmaren 0,6, lo que vuela 0,55) las cerraba y abría de un cuadro al siguiente
    case 'lanzar': case 'especial': { const r0 = vuela ? { a: 0.55, b: alz } : { a: rep, b: alz }, k = sv(u / 0.3) * (1 - sv((u - 0.8) / 0.2)), a = r0.a + (Math.max(r0.a, 1) - r0.a) * k;
      return { a, b: r0.b * (1 - k) + (acc === 'especial' ? 0.5 : 0.3) * S(2 * TAU * u) * k }; }
    case 'herido': { const r0 = vuela ? { a: 0.55, b: alz } : { a: rep, b: alz }, k = S(Math.PI * u); return { a: Math.max(r0.a, 0.12) + 0.35 * k, b: r0.b - 0.4 * k, c: 0.3 * k }; }
    case 'morir': { const r0 = vuela ? { a: 0.55, b: alz } : { a: rep, b: alz }, k = sv(u / 0.22); return { a: (r0.a + (1 - r0.a) * k) * (1 - 0.2 * sv((u - 0.6) / 0.4)), b: r0.b * (1 - k) + k * (0.15 - 0.75 * sv((u - 0.2) / 0.6)) }; } // (no se alzan de punta al caer: tapaban el cuerpo como una losa)
  }
  return { a: 0.06, b: 0 };
}
const TAU = Math.PI * 2;
const ALA_RECOGE = +(process.env.ALA_RECOGE ?? 0);
/** (jefes4) Los que se calibran contra la luz del sprite de siempre (ver hornear). */
const CALIBRAR = new Set(['senor_demonio', 'demonio_alado', 'abadesa', 'angel_sediento', 'guardian_halo', 'jefe_abadesa', 'jefe_aun_saar', 'jefe_campana_ahoga', 'jefe_madre_cienaga', 'jefe_ozmaren', 'jefe_rey_escarcha', 'jefe_rey_sin_sombra', 'jefe_verdugo']);
/** (E3) el tope de la clave dura por cuerpo: el mármol del ángel no llegaba al contraste del sprite con 2,2 (105 contra 141). */
/** (B9) los rehechos que pesan más el contraste al calibrarse contra el sprite (y la clave dura sube hasta 4,5): salían planos. CAL_B8=1 lo de antes. */
/** (B9) la luz a la que se calibra, respecto del sprite: el caballero del abismo tiene menos lava a la vista que el sprite y, para llegar a su luz, la armadura se aclaraba a gris. */
const LUZ_K = process.env.CAL_B9 === '1' ? { caballero_abismo: 0.82 } : {}; // (B10: con el yugo y la hoja de lava la luz del sprite se alcanza sin apagar; CAL_B9=1 lo de antes)
const PESO_CON = process.env.CAL_B8 === '1' ? {} : { caballero_abismo: process.env.CAL_B9 === '1' ? 2.5 : 1.6, caballero_espectral: 2, gigante_helado: 2, verdugo: 2.5, sin_rostro: 2, ...(process.env.CAL_B9 === '1' ? {} : { sediento: 2, marinero_percebe: 2, esqueleto: 1.5, esqueleto_arquero: 1.5, saqueador: 1.5, rey_escarcha: 1.5, cine_mira: 2, cine_vigdis: 2 }) }; // (B10: los que quedaban 10 % o más bajo el contraste del sprite)
const DURO_MAX = { jefe_rey_sin_sombra: process.env.CAL_B8 === '1' ? 2.2 : 3.6, angel_sediento: process.env.ANGEL_B8 === '1' ? 3.4 : 4.6, jefe_ozmaren: process.env.OZ_B8 === '1' ? 3.2 : 5, ...(process.env.CAL_B9 === '1' ? {} : { lys: 3.4, mira: 3.4, ysolde: 3.4, abadesa: 3.4, guardian_halo: 3.4 }) }; // (B9: con el músculo esculpido la clave dura puede abrir más sin ensuciar; OZ_B8=1 el tope de antes)
/** (E3) el pivote más alto y la exposición sin bajar: así la luz media baja con lo hondo, no apagando lo claro (la exposición baja
 *  aplasta el contraste hacia lo oscuro). */
const CALIB_EXTRA = { angel_sediento: { pivMas: 0.16, expoMin: process.env.ANGEL_B8 === '1' ? 0.95 : 0.78 }, // (B9: el ángel salía 9 puntos más claro que el sprite; ANGEL_B8=1 lo de antes)
  jefe_ozmaren: process.env.OZ_B10 === '1' ? { pivMas: 0.14, expoMin: 0.95 } : { pivMas: 0.14, expoMin: process.env.OZ_B8 === '1' ? 0.95 : process.env.OZ_B9 === '1' ? 0.8 : 1.0 }, /* (B10 tercera: la piel al rojo vivo del sprite, mas clara; OZ_B10=1 la segunda vuelta) */ jefe_rey_escarcha: { expoMin: 0.6 } };

const leerJ = (f) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch { return {}; } };
const LUM_VIEJO = leerJ('lum_viejo.json'), CON_VIEJO = leerJ('con_viejo.json');
/** (gente, segunda vuelta) La luz y el contraste del sprite de siempre de cada persona (lum_gente.py): la gente sale calibrada igual que los jefes. */
/** (E3) los enemigos comunes también con la luz y el contraste del sprite de siempre (lum_comunes.py): salían más claros y planos
 *  (el caballero del abismo 73 de contraste contra 170, el escarchado 89 contra 153, el esqueleto 21 de luz de más). Se calibra
 *  moviendo el pivote (lo de abajo se hunde, lo claro queda) y la clave dura, con la exposición cerca de 1. `CAL_COMUNES=0` lo apaga. */
const LUM_COMUNES = process.env.CAL_COMUNES === '0' ? {} : leerJ('lum_comunes.json');
/** (monstruos del acto 1, tanda 1) la luz fija de los rehechos ({ expo, duro, piv }): la clave del diseño, no la del sprite de siempre. */
const LUZ_MON1 = {};
/** (B10) La luz del caído: tendido quedaba 10 a 75 % más oscuro que el sprite aunque se saque el charco (luz_morir.json: luz del último
 *  cuadro del sprite sobre la del B sin lo rojo, tope 1,4); se abre de a poco a lo largo de la muerte. MUERTE_B9=1 lo apaga. */
const LUZ_MORIR = leerJ('luz_morir.json');
const LUM_GENTE = leerJ('lum_gente.json'); for (const [id, [l, c]] of Object.entries(LUM_GENTE)) { LUM_VIEJO[id] ??= l; CON_VIEJO[id] ??= c; }
/** Lo de cada cuadro para pintar_b (alas, porte que cambia, cuánto baja lo que flota al morir). Null si el cuerpo no lo usa. */
function estDe(e, acc, n) {
  const cu = e.def.cuerpo || {}, eq = e.def.equipo || {}, mv = movDe(e);
  const alas = !!(eq.alas || cu.alas), elev = cu.elevar ?? (cu.flota ? 5 : 0);
  if (!(VIDA && VIDA_EST[acc]) && !alas && !eq.forma && !mv.estPorte && !mv.morirPorte && !cu.elevar && !mv.estFn?.[acc] && !ikDe(e, acc, 0, n) && !e.piernas?.[acc]) return null; // (null: los de antes se pintan igual que antes)
  const ki = e.heroe ? D.anim[e.id][acc]?.impacto ?? 4 : 4, bucle = acc === 'quieto' || acc === 'caminar' || acc === 'correr' || acc.startsWith('of_');
  const por = (p, k) => Object.fromEntries(Object.entries(p).map(([kk, v]) => [kk, v * k]));
  return Array.from({ length: n }, (_, i) => {
    const u = bucle ? i / n : i / Math.max(1, n - 1), o = { u };
    if (alas) o.ala = alaDe(acc.startsWith('of_') ? 'quieto' : acc === 'correr' && CORRER_TODOS && !cu.vuela ? 'caminar' : acc, /* (hornear2: corriendo, las alas como al andar; con las de correr se mecían de canto como un balancín) */ u, ki / Math.max(1, n - 1), !!cu.vuela, (eq.alas || {}).reposo, (eq.alas || {}).alza, (eq.alas || {}).batido ?? 1);
    const ep = mv.estPorte?.[acc], cv = mv.estCurva?.[acc], uk = ki / Math.max(1, n - 1); // (HB2) 'retroceso': la patada del arma justo después del tiro y vuelve
    // 'lanza': el hombro se va atrás mientras se carga (el porte al revés) y en el tiro se va adelante y vuelve
    if (ep) o.porte = por(ep, cv === 'retroceso' ? (u < uk - 1e-6 ? 0 : Math.exp(-(u - uk) / 0.16)) : cv === 'lanza' ? (u < uk ? -Math.sin(Math.PI * Math.min(1, u / uk * 0.75)) : Math.exp(-(u - uk) / 0.2)) : Math.sin(Math.PI * Math.min(1, u * 1.15)));
    if (VIDA && VIDA_EST[acc] && (!/^(caminar|quieto)$/.test(acc) || VIDA_RONDA)) o.porte = { ...(o.porte || {}), ...VIDA_EST[acc](u) };
    const ef = mv.estFn?.[acc]; if (ef) o.porte = { ...(o.porte || {}), ...ef(u) }; // (gente: el oficio armado a mano)
    { const ik = ikDe(e, acc, bucle ? i % n : i, bucle ? n : n); if (ik) Object.assign(o, ik); } // (HB3) brazos por IK
    if (e.piernas?.[acc]?.[i]) o.piernas = e.piernas[acc][i]; // (HB3) el tope de agachado: las piernas hacia el reposo
    if (acc === 'morir') { // 'peso': tiembla quieto, cae con la gravedad (se acelera), golpea el piso y rebota una vez
      const kc = mv.morirCurva === 'peso' ? (u < 0.28 ? 0 : u < 0.62 ? Math.pow((u - 0.28) / 0.34, 2) : 1 - 0.1 * Math.max(0, Math.sin(Math.PI * (u - 0.62) / 0.16)) * (u < 0.78 ? 1 : 0)) : suave(u * 1.25);
      if (mv.morirPorte) o.porte = por(mv.morirPorte, kc); if (mv.morirCurva === 'peso' && u < 0.3) o.porte = { ...(o.porte || {}), ladeo: 3 * Math.sin(u * 70) * (u / 0.3) };
      if (cu.elevar && !cu.vuelco) o.baja = elev * 0.917 / 31 * (mv.morirCurva === 'peso' ? kc : suave((u - 0.1) / 0.6)); } // (solo los de B5: lo que ya flotaba muere como antes)
    return o;
  });
}
/** (HB3) Los brazos por IK de los héroes (pintar_b.html, brazosB): el arco tendido con la cuerda a la cara, el arco bajo al correr y
 *  el frasco que se lanza por delante. Va en `est` (la receta lo lleva al pintor en vivo). IK=0 lo apaga. */
const ALQ_TIRO = [ // [cuadro, x, y, z, w] la mano libre respecto del hombro, en largos de brazo (x hacia afuera del cuerpo)
  [0, 0.2, -0.7, 0.2, 0], [2, 0.35, 0.05, -0.1, 0.8], [3, 0.38, 0.5, -0.22, 1], [4, 0.32, 0.6, -0.2, 1], [5, 0.15, 0.5, 0.35, 1],
  [6, 0.0, 0.18, 0.92, 1], [7, -0.05, -0.12, 0.85, 1], [8, 0.0, -0.4, 0.6, 0.8], [10, 0.15, -0.65, 0.3, 0.3], [11, 0.2, -0.7, 0.2, 0]];
function claveIK(K, i) { let k = K.findIndex((x, j) => j < K.length - 1 && i >= x[0] && i <= K[j + 1][0]); if (k < 0) k = i < K[0][0] ? 0 : K.length - 2;
  const a = K[k], b = K[k + 1], u = b[0] > a[0] ? suave((i - a[0]) / (b[0] - a[0])) : 0; return a.slice(1).map((v, j) => +(v + (b[j + 1] - v) * u).toFixed(3)); }
function ikDe(e, acc, i, n) {
  if (!e.heroe || process.env.IK === '0') return null;
  const o = ikDe0(e, acc, i, n);
  // el hachazo del héroe: si se pone un asta (lanza, báculo, guadaña), sube por detrás y cae adelante como espada (agarrarAsta, `hz`);
  // con la del diseño no cambia nada (la página solo lo usa con astas). Antes la lanza del berserker cruzaba la cabeza en el golpe.
  if (acc === 'atacar' && tramosDe(e, acc).hachazo) { const ki = D.anim[e.id][acc]?.impacto ?? 6, u = i / Math.max(1, n - 1), uk = ki / Math.max(1, n - 1), dl = 2 / Math.max(1, n - 1);
    const hz = u <= uk ? suave(u / Math.max(0.05, uk - dl)) : 1 - suave((u - uk) / (1 - uk) * 1.25); return { ...(o || {}), hz: +hz.toFixed(3) }; }
  return o;
}
function ikDe0(e, acc, i, n) {
  const a = tipoArma(e.def.equipo || {}), ki = D.anim[e.id][acc]?.impacto ?? Math.round(n / 2);
  if (a === 'arco' && (acc === 'atacar' || acc === 'lanzar')) {
    const A = Math.min(suave(i / Math.max(1, ki - 3)), 1 - suave((i - (ki + 2)) / Math.max(1, n - 1 - (ki + 2))));
    const t = i < ki ? suave((i - 1) / Math.max(1, ki - 1.5)) : 0, sl = i >= ki ? Math.exp(-(i - ki) / 2.5) * A : 0;
    return { arco: { a: +A.toFixed(3), t: +t.toFixed(3), s: +sl.toFixed(3), alza: acc === 'lanzar' ? 20 : 0 } };
  }
  if (a === 'arco' && (acc === 'correr' || acc === 'caminar')) return { arcoBajo: acc === 'correr' ? 1 : 0.7 };
  if (a === 'arco' && acc === 'quieto' && DISENO[e.id]?.arma?.bajoQuieto && !CZ_VIEJA) return { arcoBajo: 0.85, arcoAbre: 0.2 }; // (cazadora B) quieta, el arco bajo en la mano del costado // (no `baja`: es lo que baja lo que flota al morir)
  if (e.id === 'alquimista' && acc === 'lanzar' && n === 12) { const [x, y, z, w] = claveIK(ALQ_TIRO, i);
    return { ik: { l: [x, y, z, w, 1, -0.6, -0.4], r: [-0.12, -0.72, 0.38, i >= 1 && i <= 10 ? 0.85 : i === 0 || i === 11 ? 0.3 : 0, -0.3, -1, -0.6] }, frasco: i < ki ? 1 : 0 }; }
  return null;
}
/** Los cuerpos de B5 (alas, jefes y los de los actos 6 y 7): con la mezcla arreglada y su propio reposo en las transiciones. */
const B5 = new Set(['abadesa', 'auren', 'senor_demonio', 'demonio_alado', 'angel_sediento', 'guardian_halo', 'jefe_abadesa', 'jefe_aun_saar', 'jefe_campana_ahoga', 'jefe_madre_cienaga', 'jefe_ozmaren', 'jefe_rey_escarcha', 'jefe_rey_sin_sombra', 'jefe_verdugo', 'ahogado_campanero', 'marinero_percebe', 'sacerdote_marea', 'sediento', 'suplicante_animado', 'sirena_hueca']);
for (const id of PULIDO) B5.add(id); // (los pulidos van con todo lo de B5: mezcla, reposo propio y golpe recibido)
const esB5 = (e) => B5.has(e.id) || process.env.MEZCLA_FIX === '1';
/** El reposo del que sale y al que vuelve cada acción (B5: el quieto propio; antes, siempre Idle_Loop). */
function reposoDe(e, forzar) { if (B5.has(e.id) || forzar || e.heroe) { const q = movDe(e).quieto; if (typeof q === 'string') return q; } return ZOMBIS.has(e.id) ? 'Zombie_Idle_Loop' : 'Idle_Loop'; }
const hashId = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** El movimiento de un cuerpo: { porte, spec por acción } (los héroes por clase, los enemigos por familia). */
/** (hornear2, 5 dic 2026) La carrera de cada humanoide que corre en el juego (los que llegan a 2,6 de paso, también de campeón
 *  rápido o de jefe enfurecido): antes solo nueve tenían carrera propia y los demás corrían con su andar. [clip o mezcla, lo que se
 *  le suma al porte de siempre al correr]. Los pesados trotan pesado (el trote mezclado con el andar cargado), los ligeros esprintan,
 *  los soldados trotan firmes, los de túnica apuran el paso y lo que flota se echa adelante con su mismo andar ('anda'). Solo con
 *  CORRER_TODOS=1 (y entonces a 32 cuadros por ciclo, como CORRER_DOBLE). Lo que se desliza sin pasos (Aun-Saar, la Campana, la
 *  Madre Ciénaga, la sirena) no va: no tiene paso que correr. */
const CORRER_TODOS = process.env.CORRER_TODOS === '1';
/** (hornear2) El paso corto de la carrera. El trote y el esprint del maniquí van a unas 10 casillas por segundo: con los pies clavados, un
 *  monstruo que corre a 3 o 4 casillas por segundo los pasaba en cámara lenta (un ciclo de 32 cuadros tardaba 2 a 4 s, la zancada larga y
 *  flotando). Las piernas se acercan al reposo (`piernas` en est, `piernasDe` de pintar_b: la zancada y el vuelo más cortos, el pecho y
 *  los brazos del trote enteros) lo que haga falta para que el ciclo dure CORRER_CICLO s (0,9) a su paso de carrera, con tope
 *  CORRER_WMAX (0,72). Lo que flota o se desliza no. CORRER_CORTO_B=0 lo apaga (la zancada entera del clip). */
const VEL_CORRER = { necrofago: 3.4, diablillo: 3.8, cazacabezas: 3.2, sediento: 4.6, guardian_halo: 2.6, ahogado_campanero: 2.0, sacerdote_marea: 2.2, suplicante_animado: 2.0, chacal: 2.6,
  ogro: 1.9, trol_pantano: 2.2, gigante_helado: 2.0, carcelero: 2.2, hombre_cienaga: 1.8, demonio_alado: 3.2, bandido: 3.2, saqueador: 3.2, desollado: 3.2, satiro: 2.9, guardia_corrupto: 2.6,
  escarchado: 2.6, ballestero_oscuro: 2.8, caballero_abismo: 2.4, caballero_muerto: 2.0, esqueleto: 2.4, esqueleto_arquero: 2.4, marinero_percebe: 2.4, monja_hueca: 2.6, sin_rostro: 2.6,
  cultista: 2.6, sacerdote_caido: 2.6, vesperio: 2.6, hechicera_sangre: 2.6, lich: 2.4, brujo_diablillo: 2.8, bruja: 2.4, penitente: 2.2, jefe_verdugo: 2.1 };
const VEL_JEFE = { jefe_ozmaren: 2.6, jefe_rey_escarcha: 2.4, jefe_rey_sin_sombra: 2.4 }; // (los jefes de acto corren al enfurecerse: x1,15 y x1,32)
const velCorrer = (id) => (VEL_JEFE[id] ? VEL_JEFE[id] * 1.15 : VEL_CORRER[id] >= 2.6 ? VEL_CORRER[id] : (VEL_CORRER[id] ?? 2.6) * 1.5); // (los de menos de 2,6 corren de campeón rápido)
/**
 * (24 dic 2026, nadie patina) La zancada de la carrera de cada enemigo. Rick: "que si corren sea proporcional a sus zancadas". A la velocidad con que corre en el juego (`velCorrer`, casillas de 16 unidades) y con las
 * piernas que tiene: a igual movimiento, unas piernas el doble de largas van 1,4 veces más despacio de cadencia y con el doble de zancada (el número de Froude). A 3 casillas por segundo no es un esprint sino un trote:
 * el pie pasa más tiempo en el piso y casi no hay vuelo. `ESTILO_CORRER`: cómo corre cada familia. */
const ESTILO_CORRER = { pesado: { b: 1.08, bote: 1.35, agacho: 1.1, empuje: 44, alza: 1 }, ligero: { b: 0.95, bote: 1, agacho: 1.2, empuje: 54, alza: 1.05 }, soldado: { b: 1, bote: 1, agacho: 0.5, empuje: 50, alza: 1 }, blindado: { b: 1.05, bote: 1.05, agacho: 0.5, empuje: 46, alza: 0.95 }, tunica: { b: 1, bote: 0.8, agacho: 0.6, empuje: 48, alza: 1.1 }, tieso: { b: 1.06, bote: 0.85, agacho: 0.7, empuje: 36, alza: 0.95 } };
const ESTILO_DE = (id) => (/ogro|trol|gigante|carcelero|cienaga|ozmaren|verdugo|escarcha$|demonio_alado/.test(id) ? 'pesado' : /bandido|saqueador|desollado|satiro|necrofago|diablillo$|cazacabezas|sediento/.test(id) ? 'ligero' : /caballero|sin_sombra|guardian_halo/.test(id) ? 'blindado' : /esqueleto|marinero|bruja|penitente|ahogado|suplicante/.test(id) ? 'tieso' : /guardia_corrupto|escarchado|ballestero|chacal/.test(id) ? 'soldado' : 'tunica');
/** Los que el juego pinta más chicos o más grandes que su sprite (`escala` de datos/monstruos.ts): la velocidad en unidades del sprite es otra. */
const ESCALA_JUEGO = { jefe_ozmaren: 0.55, sacerdote_caido: 1.3 };
function pasoFirmeDe(e, cu) { const K = 31 * (cu.alto ?? 1) * (cu.escalaB10 || 1) * (cu.piernasK || 1) / 31, v = velCorrer(e.id) * 16 / (ESCALA_JUEGO[e.id] ?? 1), k = v / (86 * Math.sqrt(K)), E = ESTILO_CORRER[ESTILO_DE(e.id)], f = 1.32 / Math.sqrt(K) * Math.pow(k, 0.35) * +(process.env.CADENCIA || 1);
  return { v: +v.toFixed(1), z: v / f, beta: Math.max(0.28, Math.min(0.56, 0.37 * Math.pow(k, -0.5) * E.b)), bote: 3.2 * K * Math.pow(k, 0.25) * E.bote, agacho: E.agacho * K, empuje: E.empuje * Math.max(0.8, Math.min(1.1, Math.pow(k, 0.25))), alza: E.alza * Math.max(0.72, Math.min(1.1, Math.pow(k, 0.4))), corre: -0.5 * K, estilo: ESTILO_DE(e.id) }; }
/** Lo que avanza un ciclo con los pies clavados: la misma cuenta que `armar` de render/pies_clavados.ts. */
function zCiclo(frames) { const n = frames.length; const fr = frames.map((f) => new Map(f.map((c) => [c[0], c])));
  const bajos = frames.map((f) => Math.min(...f.map((c) => c[3]))).sort((a, b) => a - b); const tope = bajos[Math.floor(n * 0.25)] + 1.3;
  const al = new Map(); for (const f of frames) for (const c of f) { if (!al.has(c[0])) al.set(c[0], []); al.get(c[0]).push(c[3]); } const pr = new Map(); for (const [k, a] of al) { a.sort((x, y) => x - y); pr.set(k, a[Math.floor(a.length * 0.25)]); }
  const plant = frames.map((f, k) => new Set(f.filter((c) => { if (c[3] > Math.min(tope, pr.get(c[0]) + 0.35)) return false; const a = fr[(k + n - 1) % n].get(c[0]), b = fr[(k + 1) % n].get(c[0]); return !(a && b && b[1] - a[1] > 0.4); }).map((c) => c[0])));
  const d = []; for (let k = 0; k < n; k++) { const k1 = (k + 1) % n; let v = NaN; for (const i of plant[k]) if (plant[k1].has(i)) { v = fr[k].get(i)[1] - fr[k1].get(i)[1]; break; } d.push(v); }
  const vale = d.filter((x) => x > 0); if (!vale.length) return 0; const medio = vale.reduce((a, b) => a + b, 0) / vale.length; return d.map((x) => (Number.isFinite(x) ? Math.max(0, x) : medio)).reduce((a, b) => a + b, 0); }
const CORRER_ENEMIGO = (() => { const J = 'Jog_Fwd_Loop', SP = 'Sprint_Loop', WCa = 'Walk_Carry_Loop', WFo = 'Walk_Formal_Loop', ZW = 'Zombie_Walk_Fwd_Loop', m = (...l) => ({ mezcla: l }), o = {};
  const pesado = [m([J, 0.5], [WCa, 0.5]), { pecho: 6, agacha: 2 }], soldado = [J, { pecho: 6 }], blindado = [m([J, 0.7], [WFo, 0.3]), { pecho: 5 }], tunica = [m([J, 0.65], [WFo, 0.35]), { pecho: 8 }];
  for (const id of ['ogro', 'trol_pantano', 'gigante_helado', 'carcelero', 'hombre_cienaga', 'jefe_ozmaren', 'jefe_verdugo', 'jefe_rey_escarcha', 'demonio_alado']) o[id] = pesado;
  for (const id of ['bandido', 'saqueador', 'desollado', 'satiro']) o[id] = [SP, { pecho: 8 }];
  // (la gárgola va con su versión de bestia, FUERA: corre con su andar del motor)
  for (const id of ['guardia_corrupto', 'escarchado', 'ballestero_oscuro', 'chacal']) o[id] = soldado;
  for (const id of ['caballero_abismo', 'caballero_muerto', 'jefe_rey_sin_sombra']) o[id] = blindado;
  o.esqueleto = [m([J, 0.75], [ZW, 0.25]), { pecho: 5 }]; o.esqueleto_arquero = [m([J, 0.8], [ZW, 0.2]), { pecho: 5 }]; o.marinero_percebe = [m([J, 0.75], [ZW, 0.25]), { pecho: 6 }];
  for (const id of ['monja_hueca', 'sin_rostro', 'cultista', 'sacerdote_caido', 'vesperio', 'hechicera_sangre', 'lich', 'brujo_diablillo', 'suplicante_animado']) o[id] = tunica; // (el suplicante corría con su andar formal)
  o.bruja = [m([J, 0.55], [ZW, 0.45]), { pecho: 8 }]; o.penitente = [m([J, 0.6], [ZW, 0.4]), { pecho: 7 }];
  for (const id of ['espectro', 'aparecida', 'segador', 'caballero_espectral', 'jefe_abadesa']) o[id] = ['anda', { pecho: 14 }];
  return o; })();
if (process.env.ALDEA_B === '1') require('./aldea_datos.cjs').ciro(MOV_ENEMIGO, D.monstruos.penitente?.cuerpo?.alto);
function movDe(e) {
  if (e.heroe) return MOV_HEROE[e.id] || {};
  if (e.gente) return MOV_GENTE[e.id] || { porte: {} };
  const f = MOV_FAMILIA[familia(e)] || {}, pe = MOV_ENEMIGO[e.id] || {}; const m = { ...f, ...pe };
  const lista = f.muertes || ['atras']; m.morir = pe.morir || MUERTE[lista[hashId(e.id) % lista.length]];
  if (CORRER_TODOS && CORRER_ENEMIGO[e.id]) { const [sp, dt] = CORRER_ENEMIGO[e.id], g = (m.porte || {})['*'] || {}; // (hornear2) la carrera propia de cada uno
    m.correr = sp === 'anda' ? (m.caminar || 'Walk_Formal_Loop') : sp; const pc = { ...g, ...((m.porte || {}).correr || {}) }; for (const [k, v] of Object.entries(dt)) pc[k] = (pc[k] || 0) + v; m.porte = { ...(m.porte || {}), correr: pc }; }
  if (PULIDO.has(e.id)) { if (!pe.atacar) m.atacar = ataquePulido(e);
    // el que salía volando (Hit_Knockback) terminaba sentado, con el pecho alzado: no se leía muerto. Cae de espaldas o se desploma
    if (!pe.morir && m.morir === MUERTE.vuela) m.morir = hashId(e.id + 'muere') % 2 ? MUERTE.atras : MUERTE.desploma;
    // Death01 hasta 1,45 s dejaba el pecho y las rodillas alzados (recostado): sigue hasta que queda plano en el piso
    // LayToIdle al revés (se desploma) también terminaba recostado en los codos con las rodillas alzadas
    if (!pe.morir && process.env.MORIR_RECOSTADO !== '1' && (m.morir === MUERTE.atras || m.morir === MUERTE.desploma)) m.morir = ['Death01', 0.5, 2.3];
    // la cara a la vista: con la cámara desde arriba, la cabeza gacha dejaba ver solo la coronilla (un huevo calvo, la capucha o
    // la cúpula del pelo); el sprite de siempre muestra la cara de todos
    if (process.env.CABEZA_GACHA !== '1') { const pt = { ...(m.porte || {}) }; if (!pt['*']) pt['*'] = {}; for (const k of Object.keys(pt)) pt[k] = { ...pt[k], cabeza: Math.min(pt[k].cabeza ?? 0, 4) - CABEZA_ALZA }; m.porte = pt; }
    // en el golpe el porte encorvado se afloja: encima del agachado del clip lo tendía en el piso
    const g = (m.porte || {})['*'] || {}; if (!(m.porte || {}).atacar) m.porte = { ...(m.porte || {}), atacar: { ...g, agacha: (g.agacha || 0) * 0.25, pecho: (g.pecho || 0) * 0.4, cuello: (g.cuello || 0) * 0.5, adelante: 0, inclina: 0 } }; }
  return m;
}
/** El gesto del reposo (24 cuadros a 8 por segundo): cada clase el suyo, sale del reposo y vuelve. */
const GESTO_HEROE = {
  berserker: [['Idle_Shield_Break', 0.1]], // se estira, sacude el brazo y rueda los hombros
  templario: [['Fixing_Kneeling']], // la vela de armas: hinca la rodilla, la cabeza gacha, y se levanta
  arcanista: [['Spell_Simple_Enter'], ['Spell_Simple_Idle_Loop', 0, 1.0], ['Spell_Simple_Exit']], // alza la mano y la mira arder
  nigromante: [['Farm_PlantSeed']], // se encorva sobre la tierra y tira de algo de abajo
  cazadora: [['Pistol_Reload', 0.05, 1.6]], // (HB2) alza el arco parado y prueba la cuerda (la visera no se leía a 1:1)
  monje: [['Punch_Jab', 0.05], ['Punch_Cross', 0.05]], // la forma lenta: dos golpes al aire en cámara lenta, plantado y abierto
  druida: [['Idle_Rail_Call', 0.2, 2.3]], // (HB2) alza la cara y llama a las bestias con el báculo cruzado (antes se doblaba a la tierra)
  alquimista: [['Consume']], // alza el frasco a los ojos y lo agita
};
for (const [k, g] of Object.entries(GESTO_HEROE)) if (MOV_HEROE[k]) MOV_HEROE[k].gesto = g;
/** (HB2) Correr erguido, como el sprite de siempre: el trote y el sprint de los clips van casi a gatas (rodillas arriba y el pecho
 *  adelante); mezclados con el paso del mismo largo quedan erguidos y con el paso corto. El porte de correr endereza el pecho. */
const CORRER_HEROE = {
  berserker: [['Sprint_Loop', 0.55], ['Walk_Loop', 0.45], { pecho: 4, agacha: 2, abre: 5 }],
  templario: [['Jog_Fwd_Loop', 0.5], ['Walk_Formal_Loop', 0.5], { pecho: -4 }],
  arcanista: [['Jog_Fwd_Loop', 0.5], ['Walk_Formal_Loop', 0.5], { pecho: -2 }],
  nigromante: [['Jog_Fwd_Loop', 0.5], ['Walk_Formal_Loop', 0.5], { pecho: 2, cuello: 0, hombros: 3 }],
  cazadora: [['Jog_Fwd_Loop', 0.42], ['Walk_Loop', 0.58], { pecho: -2, agacha: 0 }],
  monje: [['Sprint_Loop', 0.5], ['Walk_Loop', 0.5], { pecho: 0 }],
  druida: [['Jog_Fwd_Loop', 0.5], ['Walk_Loop', 0.5], { pecho: 0 }],
  alquimista: [['Jog_Fwd_Loop', 0.5], ['Walk_Loop', 0.5], { pecho: -2 }],
};
if (process.env.CORRER_VIEJO !== '1') for (const [k, [a, b, pt]] of Object.entries(CORRER_HEROE)) if (MOV_HEROE[k]) { MOV_HEROE[k].correr = { mezcla: [a, b] }; MOV_HEROE[k].porte.correr = { ...(MOV_HEROE[k].porte.correr || {}), ...pt }; }
// el monje erguido (sin esto el clip lo encoge), la cazadora sale de su reposo agachado y vuelve a él
MOV_HEROE.monje.porte.gesto = { abre: 9, agacha: 7, pecho: -4, cabeza: -3 };
// ------------------------------------------------------------------ (PODER_B, 4 dic 2026) el peso de los poderes de los héroes
// Rick: "los poderes dejan mucho que desear". Lanzar y los golpes de poder iban de una pose a otra parejo y sin cuerpo: el templario
// alzaba la espada y la sostenía, el conjuro salía con el pecho quieto. Acá cada clase carga (el peso atrás, el hombro que se
// recoge), suelta hacia el blanco en el cuadro del golpe (el pecho y el hombro que se van adelante) y vuelve. El cuerpo lo da la
// curva 'lanza' de estDe (el porte al revés mientras carga, adelante al soltar y se apaga). PODER_B=0 vuelve a lo de antes.
const PODER_B = process.env.PODER_B !== '0';
if (PODER_B) {
  const H = MOV_HEROE, curva = (id, acc) => { (H[id].estCurva ||= {})[acc] = 'lanza'; };
  // templario: el castigo de lo alto. Alza la espada recogiendo el peso atrás, la sostiene un instante arriba y la descarga hacia el
  // blanco de un golpe seco en el cuadro del golpe (6), la sigue un poco más abajo y vuelve a la guardia
  H.templario.lanzar = { claves: [[0, 'R', 0], [4, 'Sword_Attack', 0.33], [5, 'Sword_Attack', 0.31, 'in'], [6, 'Sword_Attack', 0.405, 'out'], [8, 'Sword_Attack', 0.43], [11, 'R', 0]] };
  (H.templario.estPorte ||= {}).lanzar = { pecho: 10, agacha: 5, hombros: 6, cabeza: 4 }; curva('templario', 'lanzar');
  H.templario.estPorte.atacar = { pecho: 12, agacha: 6, hombros: 5 }; curva('templario', 'atacar');
  // berserker: el grito con el pecho echado adelante al cargar y abierto atrás al soltar (el porte que ya tenía, con su curva)
  curva('berserker', 'lanzar'); (H.berserker.estPorte ||= {}).atacar = { pecho: 14, agacha: 7 }; curva('berserker', 'atacar');
  // arcanista: recoge el brazo y el pecho, suelta con el pecho y el brazo hacia adelante
  // (su porte del conjuro, al revés en la carga, la doblaba hacia adelante con la cabeza gacha: va con la curva de siempre)
  H.arcanista.estPorte.atacar = { pecho: 12, agacha: 5 }; curva('arcanista', 'atacar');
  // los que conjuran con la mano libre (arcanista, nigromante, druida): su reposo ya tiene el brazo afuera y el conjuro de siempre lo
  // dejaba ahí de punta a punta. Ahora la mano se recoge al hombro (el jab armado), se sostiene y sale de golpe hacia el blanco en el
  // cuadro del golpe (Spell_Simple_Shoot), con el remate y la vuelta
  const mano = (ki) => ({ claves: [[0, 'R', 0], [3, 'Punch_Jab', 0.1], [ki - 1, 'Punch_Jab', 0.15, 'in'], [ki, 'Spell_Simple_Shoot', 0.3, 'out'], [ki + 1, 'Spell_Simple_Shoot', 0.42], [11, 'R', 0]] });
  H.arcanista.lanzar = mano(7); H.druida.lanzar = mano(7); H.nigromante.lanzar = mano(8);
  // nigromante: se encorva sobre la garra al cargar y la empuja hacia el blanco al soltar
  (H.nigromante.estPorte ||= {}).lanzar = { pecho: 12, hombros: 8, agacha: 6, codos: 30 }; curva('nigromante', 'lanzar');
  // monje y druida: el cuerpo entero detrás de las palmas y del báculo
  curva('monje', 'lanzar'); H.druida.estPorte.atacar = { pecho: 12, agacha: 6 }; curva('druida', 'atacar');
}
/** Una entrada de la tabla a la forma de tramosDe. */
function specATramos(sp, bucle) {
  if (typeof sp === 'string') return { tramos: [[sp]], bucle };
  if (Array.isArray(sp) && typeof sp[0] === 'string') return { tramos: [sp] };
  if (Array.isArray(sp)) return { tramos: sp };
  return sp;
}
function tramosDe(e, acc) {
  if (VIDA && VIDA_SP[acc]) return VIDA_SP[acc];
  if (process.env.MOV !== '0' && (!acc.startsWith('of_') || e.gente)) { const m = movDe(e); let sp = m[acc]; if (typeof sp === 'string' && OFICIO_GENTE[sp]) sp = OFICIO_GENTE[sp];
    if (sp && !(acc === 'atacar' && /arco|ballesta/.test(tipoArma(e.def.equipo || {})) && !sp.tiro)) return specATramos(sp, acc === 'quieto' || acc === 'caminar' || acc === 'correr' || acc.startsWith('of_')); }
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
  const R0 = e.heroe ? reposoDe(e) : 'Idle_Loop', ki = e.heroe ? D.anim[e.id][acc].impacto : 4, uk = ki / (n - 1), D0 = durs.Pistol_Shoot;
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    if (u < uk) { const s = suave(u / uk * 1.25); return [[[R0, 0, 1 - s], [apunta, 0, s]], 0]; }
    const v = (u - uk) / (1 - uk);
    if (v < 0.6) return apunta === 'Pistol_Aim_Neutral' ? ['Pistol_Shoot', Math.min(D0, v / 0.6 * D0)] : [[['Pistol_Shoot', Math.min(D0, v / 0.6 * D0), 0.5], [apunta, 0, 0.5]], 0];
    const s = suave((v - 0.6) / 0.4); return [[['Pistol_Shoot', D0, 1 - s], [R0, 0, s]], 0];
  });
}
/** El hachazo de arriba abajo: del reposo al arma en alto (el final de Sword_Regular_A), el tajo al revés del clip hasta
 *  abajo en el cuadro del golpe y de vuelta al reposo. */
async function hachazoDe(p, e, acc, n, durs, clip = 'Sword_Regular_A', tt = {}) {
  // (PODER_B) los héroes: el arma llega arriba, se sostiene un cuadro (la anticipación), baja de un golpe seco en un solo cuadro hasta el
  // cuadro del golpe, sigue un poco más abajo (el remate) y recién después vuelve al reposo. Antes subía y bajaba parejo en dos cuadros.
  if (PODER_B && e.heroe) {
    const R0 = reposoDe(e, tt.reposo); let A = durs.Sword_Regular_A, bajo = 0.15;
    if (clip !== 'Sword_Regular_A') { const r = await p.evaluate(([c]) => window.__arribaAbajo(c), [clip]); A = r[0]; bajo = r[1]; }
    if (tt.arriba !== undefined) A = tt.arriba; if (tt.abajo !== undefined) bajo = tt.abajo;
    const ki = D.anim[e.id][acc].impacto, sube = Math.max(1, ki - 2), remate = bajo + (bajo - A) * 0.18;
    return Array.from({ length: n }, (_, i) => {
      if (i <= sube) { const s = suave(i / sube); return s >= 0.999 ? [clip, A] : [[[R0, 0, 1 - s], [clip, A, s]], 0]; }
      if (tt.arco && i === ki - 1 && process.env.ARCO_B !== '0') return [clip, A + (bajo - A) * tt.arco]; // (vuelta 5 del berserker) el cuadro de antes del golpe va a media bajada: se ve el arco y no salta de arriba a abajo; ARCO_B=0 lo de antes
      if (i < ki) return [clip, A - (bajo - A) * 0.06]; // (arriba, un poco más atrás: se carga)
      if (i === ki) return [clip, bajo];
      if (i === ki + 1) return [clip, remate];
      const s = suave((i - ki - 1) / Math.max(1, n - 1 - ki - 1)); return [[[clip, remate, 1 - s], [R0, 0, s]], 0];
    });
  }
  const R0 = B5.has(e.id) || tt.reposo || e.heroe ? reposoDe(e, tt.reposo) : 'Idle_Loop';
  // el arma en lo más alto del clip y el punto más bajo al que llega después (medidos en la mano del arma)
  let A = durs.Sword_Regular_A, bajo = 0.15;
  if (clip !== 'Sword_Regular_A') { const r = await p.evaluate(([c]) => window.__arribaAbajo(c), [clip]); A = r[0]; bajo = r[1]; }
  if (tt.arriba !== undefined) A = tt.arriba; if (tt.abajo !== undefined) bajo = tt.abajo; // (héroes: el alto y el bajo a mano)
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
/** Un combo de varios golpes (el monje): cada tramo [clip, desde, golpe, hasta] con su golpe en el cuadro del juego (`golpes` del
 *  juego, o los que trae), y de un tramo al otro se pasa a la mitad entre golpes; arranca y termina mezclado con el reposo. */
/** (HB) Por claves: [[cuadro, clip, segundo], ...] ('R' es el reposo de cada uno). Entre dos claves del mismo clip corre el tiempo,
 *  entre clips distintos se mezcla con curva suave. Para los golpes y poderes de los héroes, con la anticipación, el golpe y la vuelta
 *  donde los pide el juego. Una clave puede llevar un cuarto valor: la curva del tramo que empieza ('in' acelera, 'out' frena, 'lin'). */
function clavesDe(e, n, K) {
  const R0 = reposoDe(e, true), cl = (c) => (c === 'R' ? R0 : c);
  return Array.from({ length: n }, (_, i) => {
    let k = K.findIndex((x, j) => j < K.length - 1 && i >= x[0] && i <= K[j + 1][0]); if (k < 0) k = i < K[0][0] ? 0 : K.length - 2;
    const [i0, c0, t0, cur] = K[k], [i1, c1, t1] = K[Math.min(k + 1, K.length - 1)];
    let u = i1 > i0 ? Math.max(0, Math.min(1, (i - i0) / (i1 - i0))) : 0; u = cur === 'in' ? u * u : cur === 'out' ? 1 - (1 - u) * (1 - u) : cur === 'lin' ? u : suave(u);
    if (cl(c0) === cl(c1)) return [cl(c0), t0 + (t1 - t0) * u];
    if (u <= 0.001) return [cl(c0), t0]; if (u >= 0.999) return [cl(c1), t1];
    return [[[cl(c0), t0, 1 - u], [cl(c1), t1, u]], 0];
  });
}
function comboDe(e, acc, n, tt) {
  const g = tt.golpes || D.anim[e.id]?.[acc]?.golpes || [Math.round(n / 2)], T = tt.combo, R0 = reposoDe(e, true);
  const ini = g.map((x, k) => (k === 0 ? 0 : Math.round((g[k - 1] + x) / 2) + 1)), fin = g.map((x, k) => (k === g.length - 1 ? n - 1 : Math.round((x + g[k + 1]) / 2)));
  return Array.from({ length: n }, (_, i) => {
    const k = Math.max(0, ini.findIndex((a, j) => i >= a && i <= fin[j])); const [c, t0, th, t1] = T[k];
    const t = i <= g[k] ? t0 + (th - t0) * (i - ini[k]) / Math.max(1, g[k] - ini[k]) : th + (t1 - th) * (i - g[k]) / Math.max(1, fin[k] - g[k]);
    const w = i === 0 ? 0.6 : i === n - 1 ? 0.55 : i === n - 2 ? 0.2 : 0;
    return w ? [[[c, t, 1 - w], [R0, 0, w]], 0] : [c, t];
  });
}
/** (E3) La caída con peso: el tambaleo del clip al paso de siempre, la caída en unos cinco cuadros cada vez más rápida hasta el golpe
 *  contra el piso (al 74 %), un rebote chico y se asienta. Con la caída pareja (B7) a 0,8 s se
 *  leía seca: 15 cuadros de 22 al mismo paso. `MORIR_B7=1` vuelve a la de antes. */
const caidaPeso = (k) => (u) => {
  const U = 0.74;
  if (u < U) { const x = u / U; const f = x < 0.5 ? 0.53 * x / 0.5 : 0.53 + 0.47 * Math.pow((x - 0.5) / 0.5, 1.4); return f * k; } // (la primera mitad del clip ya es el tambaleo)
  const y = (u - U) / (1 - U); const reb = 0.06 * Math.sin(Math.PI * Math.min(1, y / 0.35)) * (y < 0.35 ? 1 : 0);
  return Math.max(0, k - reb * k * 0.5 + (1 - k) * suave(y));
};
async function cuadrosDe(p, e, acc, n, durs) {
  const tt = tramosDe(e, acc); if (tt.tiro) return tiroDe(e, acc, n, durs, tt.tiro === true ? undefined : tt.tiro); if (tt.hachazo) return hachazoDe(p, e, acc, n, durs, tt.hachazo === true ? undefined : tt.hachazo, tt); if (tt.combo) return comboDe(e, acc, n, tt); if (tt.claves) return clavesDe(e, n, tt.claves); if (tt.herido) return heridoDe(e, n, tt.herido === true ? undefined : tt.herido);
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
  // (B7) la caída hasta quedar plano: el 68 % de los cuadros para caer (hasta 1,45 s del clip) y el resto para asentarse en el piso
  if (acc === 'morir' && PULIDO.has(e.id) && tr.length === 1 && tr[0][0] === 'Death01' && tr[0][2] > 2) { const k = (1.45 - tr[0][1]) / (tr[0][2] - tr[0][1]); us = process.env.MORIR_B7 === '1' ? us.map((u) => (u < 0.68 ? u / 0.68 * k : k + (u - 0.68) / 0.32 * (1 - k))) : us.map(caidaPeso(k)); }
  const lista = us.map((u) => en(u * T));
  // que arranque y termine cerca del reposo (el juego pasa de quieto a la acción y de vuelta)
  // la caída empieza de pie: los primeros cuadros salen del reposo (si no, el primer cuadro ya está agachado o en el aire)
  if (acc === 'morir' && process.env.MORIR_SECO !== '1') {
    const q = movDe(e).quieto, reposo = typeof q === 'string' ? q : ZOMBIS.has(e.id) ? 'Zombie_Idle_Loop' : 'Idle_Loop', m = Math.max(2, Math.round(n * 0.18));
    for (let i = 0; i < m; i++) { const w = 1 - suave((i + 0.6) / (m + 0.6)); const [c, t] = lista[i]; if (Array.isArray(c)) continue; lista[i] = [[[c, t, 1 - w], [reposo, 0, w]], 0]; }
  }
  if (acc === 'atacar' || acc === 'lanzar' || acc === 'especial' || acc === 'gesto') {
    const q = acc === 'gesto' || B5.has(e.id) || e.heroe ? movDe(e).quieto : null, reposo = typeof q === 'string' ? q : ZOMBIS.has(e.id) ? 'Zombie_Idle_Loop' : 'Idle_Loop';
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
  if (e.heroe && process.env.IK !== '0') return Array.from({ length: n }, (_, i) => ikDe(e, acc, i, n)?.arco?.t ?? 0);
  return Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1); return u < uk ? suave(u / uk * 1.15) : 0; });
}
/** (B7) En el golpe de arriba abajo, el asta de los enemigos pulidos se toma como espada: sube por detrás y cae adelante (de
 *  pie va parada a lo largo del brazo y en el hachazo quedaba apuntando al cielo justo en el tajo). */
function agarreDe(e, acc, n) {
  const a = tipoArma(e.def.equipo || {});
  // (templario B12) la espada de la hoja va colgando de la mano con la punta al piso (de pie, al andar, correr, herido y en el gesto) y
  // se suelta del agarre para el golpe y el poder: sube con el brazo y vuelve. `ESPADA_CUELGA=0` lo de antes.
  if (/espada/.test(a) && e.heroe && DISENO[e.id]?.arma?.cuelga && process.env.ESPADA_CUELGA !== '0') {
    if (/quieto|caminar|correr|herido|gesto|muneco/.test(acc)) return Array(n).fill(1);
    if (/lanzar/.test(acc)) return Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1); return Math.min(1, (1 - suave(u / 0.16)) + suave((u - 0.8) / 0.2)); });
    // el tajo: la hoja cae de arriba abajo delante del escudo (a medias hacia el piso en el golpe, no una estocada horizontal)
    if (/atacar/.test(acc)) return Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1); const A = (process.env.TAJO_ABAJO ? +process.env.TAJO_ABAJO : process.env.TEMPLARIO_B17 === '1' ? 0.8 : 0.35); /* (templario B18) la hoja sigue al brazo en el tajo: colgando a medias se leía como un brazo apuntando */ return Math.min(1, (1 - suave(u / 0.16)) + A * suave((u - 0.28) / 0.17) * (1 - suave((u - 0.72) / 0.18)) + suave((u - 0.8) / 0.2)); });
  }
  // (arcanista, vuelta 4) el báculo alto de diseño (`arma.alta`) al lanzar y en el gesto se queda parado en el mundo (agarrarAsta en pintar_b.html) y vuelve a
  // parado: parado y con el brazo adelante barría como una pértiga de dos metros. `VARA_LANZA=0` lo de antes.
  if (/baculo/.test(a) && (acc === 'lanzar' || acc === 'gesto') && e.heroe && (DISENO[e.id]?.arma?.alta || (DISENO[e.id]?.arma?.corta && acc === 'lanzar')) && process.env.VARA_LANZA !== '0') return Array.from({ length: n }, (_, i) => Math.min(suave(i / Math.max(1, n - 1) / 0.12), 1 - suave((i / Math.max(1, n - 1) - 0.8) / 0.2)));
  // (arcanista, vuelta 5) la vara corta en el golpe: el brazo hace el hachazo y la vara se inclina a medias hacia el blanco (alzada de
  // punta al cielo se leía como una antorcha); `VARA_LANZA=0` lo de antes
  // (druida B12) el bastón de madera viva se lleva de pie, apoyado, en todo menos el golpe: ahí el brazo hace el hachazo y el bastón sigue al
  // puño (sale de parado y vuelve). `VARA_LANZA=0` lo de antes
  // (vuelta 2) en el golpe de pie hasta el impacto y sigue al brazo solo alrededor de él (antes pasaba de lado como un remo)
  if (/baculo/.test(a) && e.heroe && DISENO[e.id]?.arma?.raiz && process.env.VARA_LANZA !== '0') { if (acc === 'atacar') { const uk = (D.anim[e.id]?.atacar?.impacto ?? Math.round(n / 2)) / Math.max(1, n - 1); return Array.from({ length: n }, (_, i) => Math.pow(Math.min(1, Math.abs(i / Math.max(1, n - 1) - uk) / 0.3), 1.3)); } if (acc !== 'morir') return Array(n).fill(1); }
  if (/baculo/.test(a) && /quieto|caminar|correr|herido|gesto/.test(acc) && e.heroe && DISENO[e.id]?.arma?.corta && process.env.VARA_LANZA !== '0') return Array(n).fill(0.85); // y de pie la lleva como en la hoja
  if (/baculo/.test(a) && acc === 'atacar' && e.heroe && DISENO[e.id]?.arma?.corta && process.env.VARA_LANZA !== '0') return Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1); return 0.85 * suave(u / 0.2) * (1 - suave((u - 0.7) / 0.3)); });
  if ((!PULIDO.has(e.id) && !((e.def.cuerpo || {}).hojaAlta && process.env.CAL_B8 !== '1')) || /nada|garras|puno|arco|ballesta/.test(a)) return null; // (B9) hojaAlta: la hoja alzada también en los jefes
  const asta = /baculo|lanza|alabarda|guadana/.test(a), u = (i) => i / Math.max(1, n - 1);
  if (asta) { if (acc !== 'atacar' || !tramosDe(e, acc).hachazo) return null;
    const uk = 4 / (n - 1), dl = 2 / (n - 1);
    return Array.from({ length: n }, (_, i) => (u(i) <= uk ? suave(u(i) / Math.max(0.05, uk - dl)) : 1 - suave((u(i) - uk) / (1 - uk) * 1.25))); }
  // la hoja colgando: de pie, al andar y al recibir el golpe; en el golpe sale de ahí y vuelve
  const K = AGARRE_CUELGA;
  if (acc === 'quieto' || acc === 'caminar' || acc === 'correr' || acc === 'herido') return Array(n).fill(K);
  if ((acc === 'atacar' || acc === 'lanzar' || acc === 'morir') && (e.def.cuerpo || {}).hojaAlta && process.env.CAL_B8 !== '1' && process.env.HOJA_B9 === '1') return null; // (B9) con la hoja alzada el golpe y la muerte siguen al clip: mezclar la alzada dejaba picos en la punta
  const alta = (e.def.cuerpo || {}).hojaAlta && process.env.HOJA_B9 !== '1';
  if (alta && movDe(e).sostener?.includes(acc)) return Array(n).fill(K); // (B10) lo que se hace con la otra mano: la hoja sigue alzada
  if (alta && acc === 'atacar') return Array.from({ length: n }, (_, i) => K * Math.max(1 - suave((u(i) - 0.2) / 0.3), suave((u(i) - 0.72) / 0.28))); // (B10) la alzada se sostiene hasta arriba del tajo (al soltarla antes pasaba por abajo: un pico)
  if (acc === 'atacar' || acc === 'lanzar' || (acc === 'especial' && alta)) return Array.from({ length: n }, (_, i) => K * Math.max(1 - suave(u(i) / 0.28), suave((u(i) - 0.72) / 0.28))); // (B10: el especial de los de hoja alzada también sale y vuelve a la alzada)
  if (acc === 'morir') return Array.from({ length: n }, (_, i) => K * (1 - suave(u(i) / 0.3)));
  return null;
}
/** (B7) El golpe no baja la cabeza más que TOPE_AGACHA del alto del reposo (el hachazo de Sword_Regular_A con el porte encorvado
 *  dejaba a medio alto al esqueleto, al gigante, al bandido; el zarpazo doblaba en dos a la aparecida): en el cuadro que se pasa
 *  se mezcla lo justo del reposo. TOPE_AGACHA=1 lo apaga. */
const TOPE_AGACHA = +(process.env.TOPE_AGACHA ?? 0.86);
const TOPE_HEROE = +(process.env.TOPE_HEROE ?? 0.9); // (HB3) los héroes también: el templario en so bajaba a media altura al pegar
async function topeAgacha(p, e, acc, lista, porte) {
  const R0 = ZOMBIS.has(e.id) || e.heroe ? reposoDe(e) : 'Idle_Loop', jor = ZOMBIS.has(e.id) ? 0 : Math.max(0, ((e.def.cuerpo || {}).joroba ?? 0) - 0.2);
  const alto = (l) => p.evaluate(([l, po, a, j]) => window.__altoCabeza(l, po, a, j), [l, porte || null, acc, jor]);
  const [ref] = await alto([[R0, 0]]); const hs = await alto(lista);
  const mezcla = ([cn, t], w) => (Array.isArray(cn) ? [[...cn.map(([c, tt, ww]) => [c, tt, ww * (1 - w)]), [R0, 0, w]], 0] : [[[cn, t, 1 - w], [R0, 0, w]], 0]);
  const out = lista.slice();
  const desde = e.heroe ? Math.max(1, (D.anim[e.id][acc]?.impacto ?? 6) - 1) : Math.max(0, Math.round(4 * (lista.length - 1) / 7)); // (solo del tajo en adelante: la carga arriba queda entera)
  const tope = e.heroe ? TOPE_HEROE : TOPE_AGACHA;
  for (let i = desde; i < lista.length; i++) { if (hs[i] >= ref * tope) continue;
    const ws = [0.15, 0.3, 0.42, 0.55, 0.68, 0.8, 0.9], cand = ws.map((w) => mezcla(lista[i], w)); const hc = await alto(cand);
    const k = hc.findIndex((h) => h >= ref * tope); out[i] = cand[k >= 0 ? k : ws.length - 1]; }
  return out;
}
/** (HB3) El tope de agachado de los héroes: en el cuadro que baja la cabeza de más, solo las piernas y la cadera vuelven hacia el reposo
 *  (pintar_b.html, piernasDe): el tajo y la espada en alto quedan como venían. Devuelve por cuadro [reposo, w] o null. */
async function topePiernas(p, e, acc, lista, porte) {
  const R0 = reposoDe(e), alto = (l, pi) => p.evaluate(([l, po, a, pi]) => window.__altoCabeza(l, po, a, 0, pi), [l, porte || null, acc, pi || null]);
  const [ref] = await alto([[R0, 0]]); const hs = await alto(lista); const out = lista.map(() => null);
  for (let i = 1; i < lista.length; i++) { if (hs[i] >= ref * TOPE_HEROE) continue;
    const ws = [0.2, 0.4, 0.6, 0.8, 1]; const hc = await alto(ws.map(() => lista[i]), ws.map((w) => [R0, w])); const k = hc.findIndex((h) => h >= ref * TOPE_HEROE); out[i] = [R0, ws[k >= 0 ? k : ws.length - 1]]; }
  // que entre y salga parejo (sin saltos de un cuadro al siguiente)
  const w = out.map((x) => x?.[1] ?? 0), ws = w.map((x, i) => Math.max(x, 0.6 * (w[i - 1] ?? 0), 0.6 * (w[i + 1] ?? 0)));
  if (process.env.LOG_TOPE) console.log('   tope', e.id, acc, ws.map((x) => x.toFixed(1)).join(' '));
  return ws.map((x) => (x > 0.01 ? [R0, +x.toFixed(2)] : null));
}
/** (arcanista B11) la cabeza de los héroes a 1,25 (se lee a la escala del juego); el diseño puede pedir otra (`figura.cabeza`). */
const CAB = (e) => ((MJ_VIEJO && e.def.equipo?.antesMj ? e.def.equipo.antesMj : AQ_VIEJA && e.def.equipo?.antesAq ? e.def.equipo.antesAq : e.def.equipo)?.figura?.cabeza ?? 1.25); // (alquimista B) con __alquimistaVieja también // (monje B) con __monjeViejo la cabeza de antes
const CABEZA_ALZA = +(process.env.CABEZA_ALZA ?? 7);
const AGARRE_CUELGA = +(process.env.AGARRE_CUELGA ?? 0.85); // (B7: ahora apunta la hoja al piso en el mundo; `__cuelgaVieja` en la página vuelve al agarre de antes)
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
/** Un punto de la receta entre el cuadro i y su medio (f 0,5: el cuarto; 1,5: los tres cuartos). Igual que carrera_fina.ts. */
function entreReceta(a, b, f) {
  if (typeof a[0] === 'string') return [a[0], a[1] + (b[1] - a[1]) * f];
  return [a[0].map((c, ci) => [c[0], c[1] + (b[0][ci][1] - c[1]) * f, c[2]]), a[1]];
}
// ------------------------------------------------------------------ (vigilia B, 14 dic 2026) el héroe de la vigilia
// Rick en el iPhone: en la pantalla de elegir héroe la arcanista "tiene solo dos frames, se ve MUY chimbo". La vigilia del B tomaba unos cuadros
// del reposo de cerca (muneco26/muneco14, 8 cuadros). VIGILIA_B=1 hornea solo eso, hacia la fogata ('so'), en su propia acción:
//   munecoV<z>  el reposo vivo: 48 cuadros (4 s a 12 por segundo) del clip de reposo de la clase, con el peso que pasa de un pie al otro, la
//               cabeza que se ladea al revés, una mirada a un lado y una inspiración más honda encima (`est`)
//   munecoVg<z> el gesto de la clase: 32 cuadros (2,7 s) del gesto del B (GESTO_HEROE), que sale del primer cuadro del reposo y vuelve a él
//               (el porte del gesto se mezcla con el del reposo en las puntas: no salta)
//   munecoVc14  la carta: el reposo vivo a 1,4 en 24 cuadros
// <z> es el zoom por diez (VIG_Z=2.6,2 por omisión: el teléfono y el PC de 720 van a 2,6, el de 1080 a 2). Se empaca aparte
// (empacar_vigilia.py): los atlas del mundo no se tocan.
const VIG_N = +(process.env.VIG_N || 48), VIG_NG = +(process.env.VIG_NG || 32), VIG_NC = +(process.env.VIG_NC || 24);
const VIG_Z = (process.env.VIG_Z || '2.6,2').split(',').map(Number);
/** La capa viva del reposo (grados, suma al porte de la clase) en u de 0 a 1 (vuelve a 0 en 1: el bucle empalma). */
function vidaReposo(u, k = 1) {
  const S = Math.sin, PI2 = Math.PI * 2, bump = (a, b) => (u <= a || u >= b ? 0 : Math.pow(Math.sin(Math.PI * (u - a) / (b - a)), 2));
  const peso = S(PI2 * u), mira = bump(0.3, 0.72);
  return { inclina: 2.4 * peso * k, ladeoCab: -2.2 * peso * k, mira: -24 * mira * k, cabeza: 3.5 * bump(0.38, 0.66) * k, pecho: -1.6 * bump(0.02, 0.3) * k, hombros: 1.8 * bump(0.02, 0.3) * k, ladeo: 2 * peso * k };
}
/** Lo que cada clase le suma a su gesto en la vigilia (porte por cuadro, u de 0 a 1): más grande y con intención que el gesto del mundo. */
const env = (u, a, b, c, d) => (u <= a || u >= d ? 0 : u < b ? suave((u - a) / (b - a)) : u <= c ? 1 : 1 - suave((u - c) / (d - c)));
const GESTO_VIG = {
  // la arcanista alza la mano libre a la altura de la cara, la mira (ahí nace la luz arcana, ui/vigilia.ts) y la suelta hacia adelante
  arcanista: (u) => { const alza = env(u, 0.1, 0.32, 0.62, 0.8), suelta = env(u, 0.6, 0.7, 0.76, 0.92), late = Math.sin(u * Math.PI * 9) * env(u, 0.32, 0.4, 0.58, 0.64);
    return { apunta: { upperarm_l: [0.5, 0.05 + 0.25 * suelta, 0.86, 0.85 * Math.max(alza, suelta)], lowerarm_l: [0.05 + 0.4 * suelta, 0.85 - 0.6 * suelta + 0.06 * late, 0.5 + 0.4 * suelta, 0.9 * Math.max(alza, suelta)] }, cabeza: 7 * alza - 4 * suelta, mira: 14 * alza, pecho: -3 * alza + 4 * suelta }; },
};
/** (vigilia B, gestos) Claves por u: [[u, v0, v1, ...], ...] con curva suave entre claves (antes de la primera y después de la última, quieto). */
const kv = (K, u) => { if (u <= K[0][0]) return K[0].slice(1); if (u >= K[K.length - 1][0]) return K[K.length - 1].slice(1);
  const k = K.findIndex((x, j) => j < K.length - 1 && u >= x[0] && u <= K[j + 1][0]), a = K[k], b = K[k + 1], t = suave((u - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * t); };
/** IK de un brazo desde claves: [x, y, z] (respecto del hombro, en largos de brazo; x a la izquierda del cuerpo) con su peso w y el codo hacia p. */
const ikK = (K, u, w, p) => { const [x, y, z] = kv(K, u); return [+x.toFixed(3), +y.toFixed(3), +z.toFixed(3), +w.toFixed(3), ...p]; };
/**
 * (vigilia B, gestos, 17 dic 2026) El gesto de la vigilia de las siete clases que no son la arcanista (Rick: "algo más bacano y profesional,
 * con más movimientos"; el de antes salía del gesto del mundo: el hacha del berserker se volteaba sola, la daga del nigromante le cruzaba el
 * cuerpo, el frasco de la alquimista no se veía y el templario se arrodillaba con la capa como una tabla). Cada uno: f(u) da por cuadro el
 * porte que se suma al del reposo, los brazos por IK (`ik`), el arma guiada (`arma`, `manoArma`: pintar_b.html, gestoArma) y lo demás del
 * reposo que se apaga mientras dura (`arcoBajo`). Todo es 0 en las puntas: sale del cuadro 0 del reposo y vuelve a él.
 * `BANDERAS=__gestosVigiliaViejos` el de antes (y en la página, `__gestosVigiliaViejos`).
 */
const GESTO_VIG2 = {
  // el grito: se encoge un instante juntando la rabia, alza el hacha al cielo con el brazo entero (sube por afuera, de cara a la cámara, sin
  // girar sola), saca el pecho con el otro brazo en garra, echa la cabeza atrás y ruge temblando, y la baja por el mismo camino
  berserker: { f: (u) => {
    const junta = env(u, 0.0, 0.1, 0.12, 0.24), sube = env(u, 0.1, 0.32, 0.74, 0.94), grito = env(u, 0.26, 0.38, 0.72, 0.86), ag = env(u, 0.1, 0.18, 0.8, 0.99);
    const tiembla = grito * Math.sin(u * Math.PI * 2 * 11) * 0.018;
    const r = ikK([[0.1, -0.32, -0.62, 0.22], [0.2, -0.75, -0.2, 0.25], [0.3, -0.25, 0.92, 0.12], [0.74, -0.22, 0.95, 0.1], [0.84, -0.75, -0.2, 0.25], [0.94, -0.32, -0.62, 0.22]], u, sube, [-1, -0.2, -0.3]); r[0] = +(r[0] + tiembla).toFixed(3);
    const l = ikK([[0, 0.55, 0.05, 0.25], [1, 0.55, 0.05, 0.25]], u, grito, [0.4, -1, -0.3]);
    const d = kv([[0.12, -0.25, -1, 0.25], [0.22, -1, -0.15, 0.2], [0.3, -0.12, 1, 0.05], [0.74, -0.12, 1, 0.05], [0.82, -1, -0.15, 0.2], [0.88, -0.35, -1, 0.2], [0.96, 0.3, -0.85, 0.45]], u);
    return { porte: { agacha: 9 * junta, pecho: 7 * junta - 16 * grito, cabeza: 10 * junta - 26 * grito, hombros: 4 * junta - 8 * grito, abre: 5 * grito, inclina: -3 * grito }, ik: { r, l }, arma: [...d.map((x) => +x.toFixed(3)), +ag.toFixed(3), 0, 0, 1] };
  } },
  // la vela de armas de pie: alza la espada al cielo por delante con la cruz en alto, la baja y la clava de punta en el piso delante de él,
  // se inclina sobre el pomo con la cabeza gacha (reza un momento), la arranca y la deja colgar; el escudo sigue en guardia
  templario: { f: (u) => {
    const ag = env(u, 0.04, 0.16, 0.84, 0.97), alza = env(u, 0.12, 0.24, 0.36, 0.46), reza = env(u, 0.46, 0.56, 0.78, 0.88), w = env(u, 0.04, 0.16, 0.84, 0.96);
    const r = ikK([[0.04, -0.3, -0.7, 0.15], [0.14, -0.22, -0.2, 0.55], [0.24, -0.08, 0.82, 0.42], [0.36, -0.08, 0.85, 0.4], [0.44, -0.02, 0.15, 0.68], [0.49, 0.02, -0.45, 0.6], [0.56, 0.06, -0.86, 0.36], [0.8, 0.06, -0.86, 0.36], [0.9, -0.25, -0.7, 0.3], [0.97, -0.3, -0.7, 0.15]], u, w, [-0.8, -1, -0.2]);
    const d = kv([[0.06, -0.15, -1, 0.35], [0.14, -0.1, -0.2, 1], [0.24, 0, 1, 0.12], [0.36, 0, 1, 0.12], [0.46, 0, 0.1, 1], [0.54, 0.02, -1, 0.08], [0.8, 0.02, -1, 0.08], [0.9, -0.15, -1, 0.3]], u);
    return { porte: { cabeza: -12 * alza + 24 * reza, cuello: 8 * reza, pecho: -5 * alza + 14 * reza, agacha: 9 * reza, hombros: -3 * alza }, ik: { r }, arma: [...d.map((x) => +x.toFixed(3)), +ag.toFixed(3), -1, 0, 0] };
  } },
  // la llamada: se encorva sobre la tierra con la garra abierta hacia el piso, tira de algo de abajo y lo sube despacio, temblando, hasta
  // por encima de la cabeza, que lo sigue; la daga de hueso queda baja y afuera, con la punta al piso (no le cruza el cuerpo)
  nigromante: { f: (u) => {
    const w = env(u, 0.04, 0.18, 0.84, 0.97), baja = env(u, 0.06, 0.24, 0.34, 0.52), sube = env(u, 0.34, 0.66, 0.76, 0.92), tira = Math.max(0, Math.min(1, (u - 0.34) / 0.32));
    const tiembla = env(u, 0.3, 0.4, 0.74, 0.8) * Math.sin(u * Math.PI * 2 * 9) * 0.03;
    const l = ikK([[0.04, 0.45, -0.2, 0.5], [0.24, 0.15, -0.88, 0.42], [0.34, 0.15, -0.9, 0.4], [0.66, 0.28, 0.72, 0.38], [0.76, 0.28, 0.75, 0.36], [0.97, 0.45, -0.2, 0.5]], u, w, [1, -0.4, -0.4]); l[0] = +(l[0] + tiembla).toFixed(3); l[1] = +(l[1] + tiembla).toFixed(3);
    const r = ikK([[0, -0.32, -0.82, 0.12], [1, -0.32, -0.82, 0.12]], u, w, [-0.8, -0.6, -0.6]);
    return { porte: { agacha: 20 * baja, pecho: 24 * baja - 9 * sube, cabeza: 18 * baja - 22 * sube * tira, ladeoCab: 9 * baja, hombros: 4 * baja - 4 * sube }, ik: { l, r }, arma: [-0.25, -1, 0.15, +w.toFixed(3), -1, 0, 0] };
  } },
  // la flecha al aire: saca una flecha del carcaj por encima del hombro, la monta, alza el arco, tensa despacio apuntando lejos (más allá de
  // la fogata), sostiene la puntería y afloja sin tirar, y devuelve la flecha al carcaj
  cazadora: { f: (u, q0) => {
    const a = env(u, 0.2, 0.34, 0.74, 0.86), t = env(u, 0.36, 0.56, 0.68, 0.8), carcaj = Math.max(env(u, 0.03, 0.12, 0.18, 0.28), env(u, 0.8, 0.86, 0.9, 0.98));
    const mira = env(u, 0.03, 0.1, 0.2, 0.3);
    return { porte: { mira: 25 * mira, cabeza: -4 * a }, arco: { a: +a.toFixed(3), t: +t.toFixed(3), s: 0, alza: 9 }, arcoBajo: +((q0.arcoBajo || 0) * (1 - a)).toFixed(3),
      ik: { l: ikK([[0, -0.3, 0.32, -0.38], [1, -0.3, 0.32, -0.38]], u, carcaj, [0.6, 0.6, -0.2]) }, flecha: u > 0.12 && u < 0.88 ? 1 : 0, tensa: a > 0.01 && u > 0.12 && u < 0.88 ? Math.max(0.03, t) : 0 };
  } },
  // la forma: junta las palmas delante del pecho y se inclina (el saludo), abre las piernas y se asienta bajo, recoge los puños a la cadera,
  // suelta una palma abierta adelante y después la otra (el aire que se empuja), y vuelve a juntar las palmas y a inclinarse antes de soltarse
  monje: { f: (u) => {
    const w = env(u, 0.03, 0.13, 0.87, 0.97), sal = Math.max(env(u, 0.06, 0.14, 0.22, 0.3), env(u, 0.76, 0.82, 0.87, 0.94)), base = env(u, 0.26, 0.36, 0.7, 0.8), g1 = env(u, 0.4, 0.46, 0.5, 0.56), g2 = env(u, 0.54, 0.6, 0.64, 0.7);
    const junta = [[0.13, 0.36, -0.12, 0.45], [0.26, 0.36, -0.12, 0.45]], junta2 = [[0.8, 0.36, -0.12, 0.45], [0.87, 0.36, -0.12, 0.45]];
    const r = ikK([[0.03, -0.3, -0.85, 0.15], ...junta, [0.36, -0.12, -0.55, -0.1], [0.4, -0.12, -0.55, -0.1], [0.46, -0.28, 0.32, 0.9], [0.5, -0.28, 0.32, 0.9], [0.56, -0.12, -0.55, -0.1], [0.7, -0.12, -0.55, -0.1], ...junta2, [0.97, -0.3, -0.85, 0.15]], u, w, [-1, -0.6, -0.2]);
    const l = ikK([[0.03, 0.3, -0.85, 0.15], ...junta.map(([t, x, y, z]) => [t, -x, y, z]), [0.36, 0.12, -0.55, -0.1], [0.54, 0.12, -0.55, -0.1], [0.6, 0.06, -0.08, 0.98], [0.64, 0.06, -0.08, 0.98], [0.7, 0.12, -0.55, -0.1], ...junta2.map(([t, x, y, z]) => [t, -x, y, z]), [0.97, 0.3, -0.85, 0.15]], u, w, [1, -0.6, -0.2]);
    return { porte: { pecho: 15 * sal - 3 * (g1 + g2), cabeza: 18 * sal - 5 * base, agacha: 18 * base, abre: 10 * base, ladeo: 16 * g1 - 14 * g2 }, ik: { r, l } };
  } },
  // la llamada al bosque: alza el bastón de raíz con la mano (sigue de pie) y lo hunde de un golpe en la tierra, se agacha con la otra mano
  // abierta sobre el piso como sintiendo lo que despierta, y la sube despacio al cielo con la cara arriba; después la baja y se apoya
  druida: { f: (u) => {
    const w = env(u, 0.03, 0.12, 0.86, 0.97), toca = env(u, 0.32, 0.4, 0.46, 0.54), cielo = env(u, 0.5, 0.64, 0.76, 0.88);
    const alza = env(u, 0.04, 0.16, 0.22, 0.29), r = ikK([[0, -0.72, -0.22, 0.1], [1, -0.72, -0.2, 0.12]], u, alza, [-0.9, -0.8, -0.2]);
    const l = ikK([[0.03, 0.3, -0.85, 0.15], [0.32, 0.25, -0.95, 0.5], [0.46, 0.25, -0.95, 0.5], [0.62, 0.3, 0.78, 0.35], [0.76, 0.3, 0.8, 0.33], [0.97, 0.3, -0.85, 0.15]], u, w, [1, -0.5, -0.3]);
    const golpe = Math.max(0, 1 - Math.abs(u - 0.29) / 0.05);
    return { porte: { agacha: 18 * toca + 5 * golpe, pecho: 18 * toca - 8 * cielo + 4 * golpe, cabeza: 14 * toca - 26 * cielo, hombros: -5 * cielo }, ik: { r, l } };
  } },
  // a contraluz: saca un frasco del cinto, lo alza delante de los ojos contra la luz de la fogata, lo agita, ladea la cabeza mirando lo que
  // brilla adentro, asiente y lo guarda; la ballesta sigue colgando de la otra mano
  alquimista: { f: (u) => {
    const w = env(u, 0.04, 0.14, 0.84, 0.96), mira = env(u, 0.24, 0.34, 0.72, 0.82), agita = env(u, 0.4, 0.44, 0.58, 0.62), asiente = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.66) / 0.08))));
    const sac = Math.sin(u * Math.PI * 2 * 7) * 0.07 * agita;
    const l = ikK([[0.04, 0.2, -0.85, 0.12], [0.14, 0.05, -0.8, 0.2], [0.2, 0.05, -0.8, 0.22], [0.32, -0.08, 0.38, 0.6], [0.72, -0.08, 0.38, 0.6], [0.84, 0.05, -0.8, 0.22], [0.96, 0.2, -0.85, 0.12]], u, w, [1, -0.6, -0.4]); l[1] = +(l[1] + sac).toFixed(3); l[0] = +(l[0] + sac * 0.4).toFixed(3);
    return { porte: { cabeza: 6 * mira + 8 * asiente, ladeoCab: 12 * mira * (1 - agita) - 6 * agita, mira: 14 * mira, pecho: 3 * mira }, ik: { l }, frasco: u > 0.17 && u < 0.86 ? 1 : 0, frascoK: 1.5 };
  } },
};
const sumaPorte = (a, b) => { const o = { ...(a || {}) }; for (const [k, v] of Object.entries(b || {})) if (typeof v === 'number') o[k] = (o[k] || 0) + v; return o; };
async function vigiliaRecetas(p, e, durs) {
  const mov = movDe(e), R0 = reposoDe(e), D = durs[R0] || 2.5, L = Math.max(1, Math.floor(4.4 / D));
  const reposo = (n) => {
    const base = estDe(e, 'quieto', n), ag = agarreDe(e, 'quieto', n);
    return { cuadros: Array.from({ length: n }, (_, i) => [R0, (D * L * i / n) % D]), n, est: Array.from({ length: n }, (_, i) => { const u = i / n, b = base?.[i] || {}; return { ...b, u, porte: sumaPorte(b.porte, vidaReposo(u)) }; }), agarre: ag || undefined, acc: 'quieto' };
  };
  // (vigilia B, gestos) el gesto propio de cada clase (GESTO_VIG2): se arma encima del reposo mismo (acc 'quieto', el porte y el agarre del
  // reposo), con el clip del reposo que sigue corriendo debajo, el porte, los brazos por IK y el arma guiada por cuadro; el primer y el
  // último cuadro son el reposo en su cuadro 0 (no salta)
  const gestoNuevo = (n) => {
    const G2 = GESTO_VIG2[e.id], q0 = { ...(estDe(e, 'quieto', VIG_N)?.[0] || {}) }, agQ = agarreDe(e, 'quieto', 1)?.[0]; delete q0.u;
    const xs = Array.from({ length: n }, (_, i) => G2.f(i / Math.max(1, n - 1), q0));
    const cuadros = Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1), t = (D * u) % D; return G2.clip ? G2.clip(u, R0, t) : [R0, i === n - 1 ? 0 : t]; });
    const est = xs.map((x, i) => { const { porte, agarre, ...resto } = x, po = sumaPorte(q0.porte, porte); if (porte?.apunta) po.apunta = porte.apunta; return { ...q0, ...resto, u: i / Math.max(1, n - 1), porte: po }; });
    const ag = agQ != null || xs.some((x) => x.agarre != null) ? xs.map((x) => +(x.agarre ?? agQ ?? 0).toFixed(3)) : undefined;
    const tensa = xs.some((x) => x.tensa != null) ? xs.map((x) => +(x.tensa ?? 0).toFixed(3)) : undefined;
    return { cuadros, n, est: est.map((o) => { const { tensa: _t, ...r } = o; return r; }), agarre: ag, tensa, acc: 'quieto' };
  };
  const gesto = async (n, viejo) => {
    if (!viejo && !GV_VIEJOS && GESTO_VIG2[e.id] && !process.env.GESTO_VIG_CLIP) return gestoNuevo(n);
    const lista = await cuadrosDe(p, e, 'gesto', n, durs), base = estDe(e, 'gesto', n), ag = agarreDe(e, 'gesto', n);
    // el porte del reposo menos el del gesto, entero en las puntas y nada en el medio (las puntas son el reposo)
    const pt = mov.porte || {}, Q = { ...(pt['*'] || {}), ...(pt.quieto || {}) }, G = { ...(pt['*'] || {}), ...(pt.gesto || {}) }, dif = {};
    for (const k of new Set([...Object.keys(Q), ...Object.keys(G)])) { const d = (Q[k] || 0) - (G[k] || 0); if (typeof d === 'number' && d && !['giro', 'giroPecho', 'guardia'].includes(k)) dif[k] = d; }
    const m = Math.min(6, n >> 2), w = (i) => Math.max(i < m ? 1 - suave((i + 0.5) / m) : 0, i > n - 1 - m ? 1 - suave((n - 1 - i + 0.5) / m) : 0);
    const agQ = agarreDe(e, 'quieto', 1)?.[0];
    return { cuadros: lista, n, est: Array.from({ length: n }, (_, i) => { const b = base?.[i] || {}; const u = i / Math.max(1, n - 1), xv = !process.env.GESTO_VIG_CLIP && GESTO_VIG[e.id] ? GESTO_VIG[e.id](u) : {}, { apunta, ...xn } = xv; const po = sumaPorte(sumaPorte(b.porte, Object.fromEntries(Object.entries(dif).map(([k, v]) => [k, v * w(i)]))), xn); if (apunta) po.apunta = apunta; return { ...b, u, porte: po }; }), agarre: ag ? ag.map((x, i) => (agQ != null ? x + (agQ - x) * w(i) : x)) : undefined, acc: 'gesto' };
  };
  return { reposo, gesto };
}
async function vigiliaB(p, e, meta, dir, metaF, durs) {
  const mov = movDe(e), cu = e.def.cuerpo || {}, alto = cu.alto ?? 1, rv = await vigiliaRecetas(p, e, durs);
  const trabajos = [];
  // (gestos) con el gesto nuevo, el de antes va al lado (munecoVgx, para `__gestosVigiliaViejos` en la página) y en su lugar de siempre en
  // la cola: el pintor no queda igual después de cada gesto y el reposo y la carta de siempre salen pintados detrás del gesto viejo (así
  // salen idénticos); el nuevo va al final
  const nuevo = !!GESTO_VIG2[e.id] && !GV_VIEJOS && !process.env.GESTO_VIG_CLIP, alFinal = [];
  for (const z of VIG_Z) { const s = String(Math.round(z * 10)); trabajos.push(['munecoV' + s, z, rv.reposo(VIG_N)], [(nuevo ? 'munecoVgx' : 'munecoVg') + s, z, await rv.gesto(VIG_NG, true)]); if (nuevo) alFinal.push(...(alFinal.length ? [['_calienta', VIG_Z[0], await rv.gesto(VIG_NG, true)]] : []), ['munecoVg' + s, z, await rv.gesto(VIG_NG)]); }
  trabajos.push(['munecoVc14', 1.4, rv.reposo(VIG_NC)], ...alFinal);
  for (const [acc, z, rc] of trabajos) {
    if (ACCS_SOLO && !ACCS_SOLO.includes(acc)) continue;
    const tam = Math.ceil(220 * z * Math.max(1, alto) / 2) * 2;
    const pd = { cuadros: rc.cuadros, rumbos: { so: RUMBO.so }, porte: mov.porte, acc: rc.acc, escala: ESCALA_HEROE, tam, ss: 3, zoom: z, cabeza: CAB(e), est: rc.est, agarre: rc.agarre, ...(rc.tensa ? { tensa: rc.tensa } : {}), relieve: false, medirManoL: true };
    const res = await p.evaluate((pd) => window.__cuadros(pd), pd);
    if (acc.startsWith('_')) continue; // (lo que solo deja al pintor como lo dejaba el gesto viejo antes del reposo de 2: no se guarda)
    const fr = { so: [] }; res.forEach((c, k) => { const f = `${acc}_so_${k}.png`; if (c.png) fs.writeFileSync(path.join(dir, f), Buffer.from(c.png.split(',')[1], 'base64')); fr.so.push({ f: c.png ? f : null, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hoja: c.hoja }); });
    meta.acc[acc] = fr; meta.recetas = meta.recetas || {};
    const { medirManoL, ...rec } = pd; meta.recetas[acc] = { ...rec, n: rc.cuadros.length, manoL: res.map((c) => c.manoL ?? null) };
    fs.writeFileSync(metaF, JSON.stringify(meta)); console.log('  ', e.id, acc, res.length, 'cuadros');
  }
}
async function correr48(p, e, meta, dir, metaF, cu) {
  const rc = meta.recetas?.correr; if (!rc?.medios) { console.log('  ', e.id, 'sin receta de correr con medios'); return; }
  const n = rc.n ?? 12, fr = meta.acc.correr ||= {};
  for (const parte of ['a', 'b']) {
    const f = parte === 'a' ? 0.5 : 1.5, cuadros = Array.from({ length: n }, (_, i) => entreReceta(rc.cuadros[i], rc.cuadros[n + i], f));
    const rumbos = Object.fromEntries(Array.from({ length: 16 }, (_, k) => ['@' + k + parte, k * 22.5]));
    const ag = agarreDe(e, 'correr', 2 * n);
    const res = await p.evaluate((pd) => window.__cuadros(pd), { cuadros, sangre: rc.sangre ? rc.sangre.slice(0, n) : null, rumbos, medios: 0, porte: rc.porte, acc: 'correr', escala: rc.escala, tam: rc.tam, ss: 3, zoom: ZOOM, cabeza: CAB(e), joroba: Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.elevar ?? (cu.flota ? 5 : 0), est: rc.est ? rc.est.slice(0, n) : undefined, tensa: rc.tensa ? rc.tensa.slice(0, n) : null, agarre: ag ? ag.slice(0, n) : null, clonarMezcla: esB5(e), relieve: process.env.RELIEVE_B !== '0', contornoDuro: process.env.CONTORNO_B === 'duro' });
    for (const k of Object.keys(rumbos)) delete fr[k];
    res.forEach((c) => { const i = (fr[c.dir] ??= []).length; const fn = `correr_${c.dir}_${i}.png`; if (c.png) fs.writeFileSync(path.join(dir, fn), Buffer.from(c.png.split(',')[1], 'base64'));
      for (const [suf, u] of [['_n', c.rel], ['_h', c.alt]]) { const g = path.join(dir, fn.replace(/\.png$/, suf + '.png')); if (c.png && u) fs.writeFileSync(g, Buffer.from(u.split(',')[1], 'base64')); else if (fs.existsSync(g)) fs.unlinkSync(g); }
      fr[c.dir].push({ f: c.png ? fn : null, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hoja: c.hoja }); });
  }
  fs.writeFileSync(metaF, JSON.stringify(meta));
}

async function hornear(p, e, durs) {
  const dir = path.join(SALIDA, e.id); fs.mkdirSync(dir, { recursive: true });
  const metaF = path.join(dir, 'meta.json');
  // con ACCS se rehacen solo esas acciones: lo demás del meta se guarda aunque vaya FORZAR
  const meta = fs.existsSync(metaF) && (!process.env.FORZAR || ACCS_SOLO) ? JSON.parse(fs.readFileSync(metaF, 'utf8')) : { grupo: e.grupo, acc: {} };
  const cu = e.def.cuerpo || {};
  const r = await p.evaluate((d) => window.__armar(d), { cuerpo: e.gente ? { ...cu, gente: 1 } : PULIDO.has(e.id) && process.env.CABEZA_GACHA !== '1' ? { frente: 1, pulido: 1, ...cu } : brazoLargo(e.id, cu), equipo: e.def.equipo || {}, granoTodo: !e.heroe && process.env.GRANO_B9 !== '1' ? +(process.env.GRANO_TODO || cu.grano || 1.1) : 0 /* (B10) el grano del sprite en la ropa y la piel; GRANO_B9=1 lo apaga */, liso: true, semilla: [...e.id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) & 0xffff });
  if (process.env.ALDEA_B === '1') await p.evaluate((L) => window.__trastos(L), e.def.trastos || []); // (aldeas vivas)
  const diagPiezas = async (cu0) => { if (process.env.DIAG_PIEZAS) console.log(cu0 + '\n' + await p.evaluate(() => { const T = window.__taller, H = T.cuerpo(), L = [], v = T.V(); H.raiz.updateMatrixWorld(true); H.raiz.traverse((o) => { if (!o.isMesh || !o.visible) return; const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], q0 = o.geometry.attributes.position; for (let i = 0; i < q0.count; i += Math.max(1, q0.count >> 9)) { v.fromBufferAttribute(q0, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); const w = [v.x, v.y, v.z]; for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], w[k]); b[k] = Math.max(b[k], w[k]); } } let q = o; while (q && !q.isBone) q = q.parent; const f = (x) => x.map((y) => +y.toFixed(2)).join(','); L.push(`${o.isSkinnedMesh ? 'piel' : q?.name} n${q0.count} [${f(a)}] [${f(b)}]`); }); return L.join('\n'); })); }; await diagPiezas('ARMADO'); // (jefes como su retrato) DIAG_PIEZAS=1: cada malla con su hueso y su caja, armado y después de posar
  const alto = cu.alto ?? 1;
  const mov = movDe(e), escala = e.heroe ? ESCALA_HEROE : 1;
  // (carrera de 48, 4 dic 2026) CORRER48=1: solo el cuarto y los tres cuartos del paso de correr del héroe, en los 16 rumbos
  // (`@ka`, `@kb`), con la receta con que se horneó la carrera (la misma cuenta que el juego en render/carrera_fina.ts). Lo demás
  // del meta no se toca. Sin CORRER48, lo de siempre.
  if (process.env.CORRER48 === '1') { if (e.heroe) await correr48(p, e, meta, dir, metaF, cu); return r; }
  if (process.env.VIGILIA_B === '1') { if (e.heroe) await vigiliaB(p, e, meta, dir, metaF, durs); return r; } // (vigilia B) solo el héroe de la vigilia
  // (jefes4) la luz de los jefes y alados: la luz media y el contraste del reposo (8 rumbos) iguales a los del sprite de siempre
  // (lum_viejo.json, con_viejo.json de lum_viejo.py): salían más oscuros y parejos (el señor demonio 33 contra 48 de luz y la mitad
  // de contraste). pd.duro abre la luz alrededor del medio (el grano no se agranda) y pd.expo la sube. LUZ_JEFE=0 lo apaga.
  let luzJ = {}; if (cu.luzMeta) { [LUM_VIEJO[e.id], CON_VIEJO[e.id]] = cu.luzMeta; if (cu.luzMeta[2]) DURO_MAX[e.id] = cu.luzMeta[2]; delete CALIB_EXTRA[e.id]; LUZ_MORIR[e.id] = 1.1; } // (jefes como su retrato, 24 dic 2026) `luzMeta: [luz, contraste, tope de la clave dura]`: la luz del diseño, no la del sprite de siempre
  const comun = !e.heroe && !e.gente && !CALIBRAR.has(e.id) && LUM_COMUNES[e.id] && !e.def.equipo?.mon1 && !e.def.equipo?.mon2; // (tanda 2: también mon2) // (monstruos del acto 1) los rehechos no se calibran contra el sprite de siempre: su paleta es otra (LUZ_MON1 abajo)
  if ((e.def.equipo?.mon1 || e.def.equipo?.mon2) && LUZ_MON1[e.id]) { luzJ = LUZ_MON1[e.id]; meta.luz = luzJ; }
  if (comun) {
    if (meta.luz && ACCS_SOLO && !process.env.RECALIBRAR) luzJ = meta.luz;
    else { const LT = LUM_COMUNES[e.id][0] * (process.env.CAL_B8 === '1' ? 1 : LUZ_K[e.id] ?? 1), CT = LUM_COMUNES[e.id][1] * (PESO_CON[e.id] ? 1.2 : 1); /* (B9: la medida de la calibración da un 20 % más de contraste que el cuadro recortado) */ const q = (await cuadrosDe(p, e, 'quieto', 4, durs))[0];
      const base = { cuadros: [q], rumbos: { ...RUMBO }, porte: process.env.MOV === '0' ? null : mov.porte, acc: 'quieto', escala, tam: Math.ceil((PESO_CON[e.id] ? 200 : 280) * Math.max(1, alto) / 2) * 2, ss: 3, cabeza: (cu.cabeza ?? 1) * 1.12, joroba: ZOMBIS.has(e.id) ? 0 : Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.elevar ?? (cu.flota ? 5 : 0), est: (estDe(e, 'quieto', 4) || null)?.slice(0, 1) ?? null, clonarMezcla: esB5(e), medirLuz: true, agarre: cu.hojaAlta && process.env.CAL_B8 !== '1' ? agarreDe(e, 'quieto', 4)?.slice(0, 1) : undefined }; // (B9) con la hoja alzada la calibración la mide alzada
      const r0 = await p.evaluate((pd) => window.__cuadros(pd), { ...base }); let piv = r0.reduce((a, c) => a + c.kmed, 0) / r0.length, duro = 1, expo = 1, mejor = null;
      for (let k = 0; k < (PESO_CON[e.id] ? 9 : 6); k++) { const r = await p.evaluate((pd) => window.__cuadros(pd), { ...base, expo, duro, piv });
        const l = r.reduce((a, c) => a + c.lum, 0) / r.length, c = r.reduce((a, c) => a + c.con, 0) / r.length; const err = Math.abs(l - LT) / LT + (PESO_CON[e.id] ?? 1) * Math.abs(c - CT) / CT;
        console.log('    ', e.id, 'luz', l.toFixed(1), '/', LT, 'contraste', c.toFixed(1), '/', CT); if (!mejor || err < mejor.err) mejor = { err, expo, duro, piv };
        duro = Math.max(1, Math.min(PESO_CON[e.id] ? 4.5 : 3, duro * Math.pow(CT / c, 0.9))); piv = Math.max(0.15, Math.min(0.9, piv + (l - LT) / 230));
        if (piv >= 0.9 || piv <= 0.15) expo = Math.max(0.75, Math.min(1.35, expo * Math.pow(LT / l, 0.8))); }
      luzJ = { expo: +mejor.expo.toFixed(3), duro: +mejor.duro.toFixed(3), piv: +mejor.piv.toFixed(3) }; console.log('  ', e.id, 'luz', JSON.stringify(luzJ), 'error', mejor.err.toFixed(3)); }
    meta.luz = luzJ;
  }
  if ((CALIBRAR.has(e.id) || (e.gente && LUM_GENTE[e.id] && process.env.LUZ_GENTE !== '0')) && process.env.LUZ_JEFE !== '0' && LUM_VIEJO[e.id] && CON_VIEJO[e.id]) {
    if (meta.luz && ACCS_SOLO && !process.env.RECALIBRAR) luzJ = meta.luz;
    else { const q = (await cuadrosDe(p, e, 'quieto', 4, durs))[0]; let expo = 1, duro = 1;
      const base = { cuadros: [q], rumbos: { ...RUMBO }, porte: process.env.MOV === '0' ? null : mov.porte, acc: 'quieto', escala, tam: Math.ceil((PESO_CON[e.id] ? 200 : 280) * Math.max(1, alto) / 2) * 2, ss: 3, cabeza: (cu.cabeza ?? 1) * 1.12, joroba: ZOMBIS.has(e.id) ? 0 : Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.elevar ?? (cu.flota ? 5 : 0), est: (estDe(e, 'quieto', 4) || null)?.slice(0, 1) ?? null, clonarMezcla: esB5(e), medirLuz: true, agarre: cu.hojaAlta && process.env.CAL_B8 !== '1' ? agarreDe(e, 'quieto', 4)?.slice(0, 1) : undefined }; // (B9) con la hoja alzada la calibración la mide alzada
      // (la luz se abre alrededor de la mediana del cuerpo: si no, en un cuerpo oscuro lo de abajo se iba al negro y el contraste bajaba)
      const r0 = await p.evaluate((pd) => window.__cuadros(pd), { ...base }); const piv = +(r0.reduce((a, c) => a + c.kmed, 0) / r0.length + (CALIB_EXTRA[e.id]?.pivMas ?? 0)).toFixed(3);
      for (let k = 0; k < (process.env.ITER_JEFE ? +process.env.ITER_JEFE : 4); k++) { const r = await p.evaluate((pd) => window.__cuadros(pd), { ...base, expo, duro, piv });
        const l = r.reduce((a, c) => a + c.lum, 0) / r.length, c = r.reduce((a, c) => a + c.con, 0) / r.length; console.log('    ', e.id, 'luz', l.toFixed(1), '/', LUM_VIEJO[e.id], 'contraste', c.toFixed(1), '/', CON_VIEJO[e.id]);
        duro = Math.max(1, Math.min(DURO_MAX[e.id] ?? 2.2, duro * Math.pow(CON_VIEJO[e.id] / c, 0.9))); expo = Math.max(CALIB_EXTRA[e.id]?.expoMin ?? +(process.env.EXPO_MIN || 0.85), Math.min(1.4, expo * Math.pow(LUM_VIEJO[e.id] / l, 1.1))); }
      luzJ = { expo: +expo.toFixed(3), duro: +duro.toFixed(3), piv }; console.log('  ', e.id, 'luz', JSON.stringify(luzJ)); }
    meta.luz = luzJ;
  }
  // (aldeas vivas) dónde tiene los pies parado: el que se detiene termina el paso en esos mismos (juego/pasos.ts)
  if (process.env.ALDEA_B === '1' || process.env.SOLO_PIES === '1') { const aq = e.def.claves.p_quieto ? 'p_quieto' : 'quieto', nq = e.def.claves[aq] ? Object.values(e.def.claves[aq])[0] : 4, r = await p.evaluate((pd) => window.__cuadros(pd), { cuadros: await cuadrosDe(p, e, aq, nq, durs), rumbos: { se: 0 }, porte: mov.porte, acc: aq, escala, tam: 200, ss: 1, cabeza: (cu.cabeza ?? 1) * 1.12, joroba: 0, elevar: cu.elevar ?? 0, est: estDe(e, aq, nq), clonarMezcla: esB5(e), relieve: false }); (meta.pies ||= {}).quieto = r.map((c) => c.pies); if (process.env.SOLO_PIES === '1') { console.log('PIES', e.id, JSON.stringify(meta.pies.quieto)); return; } } // (SOLO_PIES=1: solo decir dónde los tiene)
  for (const [acc, dirs0] of Object.entries(e.def.claves)) {
    if (ACCS_SOLO && !ACCS_SOLO.includes(acc)) continue;
    if (meta.acc[acc] && !ACCS_SOLO) continue;
    let n = Object.values(dirs0)[0];
    if ((process.env.CORRER_DOBLE === '1' || CORRER_TODOS) && !e.heroe && acc === 'correr') n *= 2; // (carrera fluida, 4 dic 2026: los monstruos corren con el doble de cuadros; sin CORRER_DOBLE, lo de siempre)
    let lista = await cuadrosDe(p, e, acc, n, durs);
    if (((PULIDO.has(e.id) && acc === 'atacar') || (mov.topeEn?.includes(acc) && process.env.VERDUGO_B9 !== '1')) && TOPE_AGACHA < 1) lista = await topeAgacha(p, e, acc, lista, mov.porte); // (B10) `topeEn`: también en esas acciones
    if (mov.calmar?.[acc] && process.env.VERDUGO_B9 !== '1') { const R0 = reposoDe(e, true); // (B10) `calmar`: esos cuadros mezclados con el reposo (el amague que mecía la cuchilla alzada)
      lista = lista.map((x, i) => { const w = mov.calmar[acc][i] || 0; if (!w) return x; const [cn, t] = x; return Array.isArray(cn) ? [[...cn.map(([c, tt, ww]) => [c, tt, ww * (1 - w)]), [R0, 0, w]], 0] : [[[cn, t, 1 - w], [R0, 0, w]], 0]; }); }
    else if (e.heroe && (acc === 'atacar' || acc === 'lanzar') && TOPE_HEROE < 1) { (e.piernas ||= {})[acc] = await topePiernas(p, e, acc, lista, mov.porte); }
    // el héroe camina y corre en 16 rumbos (@1, @3...) y con los medios cuadros (@k~): 24 por ciclo, como el de siempre
    const dirs = { ...dirs0 }; const fino = e.heroe && (acc === 'caminar' || acc === 'correr') && process.env.FINO !== '0';
    if (fino) for (let k = 0; k < 16; k++) { if (k % 2) dirs['@' + k] = n; dirs['@' + k + '~'] = n; }
    const rumbos = Object.fromEntries(Object.keys(dirs).map((d) => [d, d.startsWith('@') ? parseInt(d.slice(1)) * 22.5 : RUMBO[d] ?? +d.slice(1)]));
    if (acc === 'caminar' || acc === 'correr') { const ciclo = lista; meta.zb = meta.zb || {}; meta.zb[acc] = cu.desliza ? 0 : +(await p.evaluate(([c, k]) => window.__zancada(c, k), [ciclo, escala])).toFixed(2); // (lo que se desliza no pisa: el juego usa su zancada de siempre)
      // los medios cuadros: el mismo ciclo corrido medio cuadro
      if (fino && tramosDe(e, acc).mezcla) { const mz = tramosDe(e, acc).mezcla; lista = lista.concat(lista.map((_, i) => [mz.map(([c, w]) => [c, durs[c] * (i + 0.5) / n, w]), 0])); } // (HB: la mezcla también lleva sus medios cuadros)
      else if (fino) { const tt = tramosDe(e, acc); const tr = tt.tramos.map(([c, a = 0, b]) => [c, a, b ?? durs[c]]); const [c, a, b] = tr[0]; lista = lista.concat(lista.map((_, i) => [c, a + (b - a) * (i + 0.5) / n])); } }
    let tam = Math.ceil(200 * Math.max(1, alto) * (ZOOM || 1) / 2) * 2, res;
    let estAcc = estDe(e, acc, lista.length);
    // (aldeas vivas, "que nadie patine") el paso firme: el pie que pisa barre exactamente lo que avanza el cuerpo (`__pasoFirme` de pintar_b.html, con la zancada de aldea_datos.cjs)
    const firA = process.env.ALDEA_B === '1' && mov.firme?.[acc];
    if (firA) { const rc = { cuadros: lista, est: estAcc || lista.map((_, i) => ({ u: i / lista.length })), porte: mov.porte, acc, escala, tam, cabeza: (cu.cabeza ?? 1) * 1.12, joroba: Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.elevar ?? 0 }, r = await p.evaluate(([rc, o]) => { const q = window.__pasoFirme(rc, o); return q && { q, est: rc.est }; }, [rc, firA]); if (!r) throw new Error('sin piernas para el paso firme'); estAcc = r.est; const fr1 = (x) => ((x % 1) + 1) % 1, dm = fr1(r.q.mid[1] - r.q.mid[0]) - 0.5; firA.m = [fr1(r.q.mid[0] + dm / 2), fr1(r.q.mid[1] - dm / 2)]; (meta.firmeQ ||= {})[acc] = r.q; }
    const firmeB = !firA && acc === 'correr' && CORRER_TODOS && !e.heroe && !cu.flota && !cu.desliza && CORRER_ENEMIGO[e.id]?.[0] !== 'anda' && process.env.PASO_FIRME !== '0';
    if (firmeB) { // (24 dic 2026, nadie patina) la carrera con el pie clavado: el pie que pisa barre lo que avanza el cuerpo a la velocidad del juego (`__pasoFirme` de pintar_b.html). PASO_FIRME=0 el paso corto de antes
      const o = pasoFirmeDe(e, cu), rc = { cuadros: lista, est: estAcc || lista.map((_, i) => ({ u: i / lista.length })), porte: process.env.MOV === '0' ? null : mov.porte, acc, escala, tam, cabeza: (cu.cabeza ?? 1) * 1.12, joroba: ZOMBIS.has(e.id) ? 0 : Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.elevar ?? 0, tensa: tensaDe(e, acc, lista.length), agarre: agarreDe(e, acc, lista.length) };
      const r = await p.evaluate(([rc, o]) => { const q = window.__pasoFirme(rc, o); return q && { q, est: rc.est }; }, [rc, o]); if (!r) throw new Error('sin piernas para el paso firme');
      estAcc = r.est; meta.correrCorto = undefined; meta.firme = { ...o, ...r.q, ciclos: +(o.v / o.z).toFixed(2) }; meta.zb.correr = +o.z.toFixed(2); console.log('  ', e.id, 'paso firme', JSON.stringify(meta.firme)); }
    if (!firmeB && !firA && acc === 'correr' && CORRER_TODOS && !e.heroe && !cu.flota && !cu.desliza && process.env.CORRER_CORTO_B !== '0') { // (hornear2) el paso corto
      const base = { cuadros: lista, rumbos: { se: 0 }, porte: process.env.MOV === '0' ? null : mov.porte, acc, escala, tam, ss: 1, cabeza: (cu.cabeza ?? 1) * 1.12, joroba: ZOMBIS.has(e.id) ? 0 : Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.elevar ?? 0, clonarMezcla: esB5(e), relieve: false };
      const conP = (w) => (estAcc || lista.map((_, i) => ({ u: i / lista.length }))).map((o) => (w > 0 ? { ...o, piernas: [reposoDe(e, true), w] } : o));
      const zDe = async (w) => zCiclo((await p.evaluate((pd) => window.__cuadros(pd), { ...base, est: conP(w) })).map((c) => c.pies.map((q, k) => [k, q[3], q[4], q[5]])));
      const z0 = await zDe(0), z5 = await zDe(0.5), Zt = velCorrer(e.id) * 16 * +(process.env.CORRER_CICLO || 0.9), WMAX = +(process.env.CORRER_WMAX || 0.72);
      let w = z0 > Zt && z0 > z5 ? Math.max(0, Math.min(WMAX, (z0 - Zt) / ((z0 - z5) / 0.5))) : 0; w = +w.toFixed(3);
      const zw = w ? await zDe(w) : z0; meta.correrCorto = { w, z0: +z0.toFixed(1), z: +zw.toFixed(1), meta: +Zt.toFixed(1), vel: velCorrer(e.id) };
      console.log('  ', e.id, 'paso corto', JSON.stringify(meta.correrCorto), 'ciclo', (zw / 16 / velCorrer(e.id)).toFixed(2) + ' s');
      if (w) { estAcc = conP(w); if (meta.zb?.correr && z0 > 0) meta.zb.correr = +(meta.zb.correr * zw / z0).toFixed(2); } }
    for (let intento = 0; intento < 3; intento++) {
      if (process.env.MEDIR_VARA) await p.evaluate(() => { window.__varaPies = []; });
      res = await p.evaluate((pd) => window.__cuadros(pd), { luzMorir: acc === 'morir' && process.env.MUERTE_B9 !== '1' ? LUZ_MORIR[e.id] : undefined, cuadros: lista, sangre: sangreDe(acc, lista.length, e), rumbos, medios: fino ? n : 0, porte: process.env.MOV === '0' ? null : mov.porte, acc, escala, tam, ss: 3, zoom: ZOOM, cabeza: e.heroe ? CAB(e) : (cu.cabeza ?? 1) * 1.12, joroba: ZOMBIS.has(e.id) ? 0 : Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.elevar ?? (cu.flota ? 5 : 0), est: estAcc, tensa: tensaDe(e, acc, lista.length), agarre: agarreDe(e, acc, lista.length), clonarMezcla: esB5(e), medirAlas: process.env.MEDIR_ALAS === '1', medirManos: process.env.MEDIR_MANOS === '1', relieve: process.env.RELIEVE_B !== '0', contornoDuro: process.env.CONTORNO_B === 'duro', lumMat: process.env.LUMMAT === '1', medirEscudo: process.env.MEDIR_ESCUDO ? +process.env.MEDIR_ESCUDO : 0, color: process.env.COLOR_B ? JSON.parse(process.env.COLOR_B) : undefined, ...luzJ });
      if (process.env.MEDIR_ESCUDO) { const por = {}; for (const c of res) if (c.escudoCara != null) por[c.dir] = Array.isArray(c.escudoCara) ? c.escudoCara : Math.max(por[c.dir] ?? 0, c.escudoCara); console.log('escudoCara', e.id, acc, JSON.stringify(por)); }
      if (process.env.LUMMAT === '1') { const T = await p.evaluate(() => { const T = window.__lumMatAcc || {}; window.__lumMatAcc = {}; return T; }); console.log('lum', e.id, acc, Object.entries(T).sort((a, b) => b[1][1] - a[1][1]).map(([k, [s, n]]) => k + ':' + (s / n).toFixed(0) + '(' + n + ')').join(' ')); }
      if (process.env.MEDIR_VARA) { const vp = await p.evaluate(() => window.__varaPies); const m = vp.reduce((a, r) => (r[2] < a[2] ? r : a), [0, 0, 1e9]), mt = vp.reduce((a, r) => (r[4] < a[4] ? r : a), [0, 0, 1e9, 0, 1e9]); console.log('vara', e.id, acc, 'pie más bajo', JSON.stringify(m), 'punta más baja', JSON.stringify(mt), 'de', vp.length, JSON.stringify(vp[0])); }
      if (!res.some((c) => c.toca)) break; tam = Math.ceil(tam * 1.4 / 2) * 2;
    }
    if (process.env.MEDIR_MANOS === '1') for (const c of res) if (c.manos && (c.dir === 'se' || c.dir === 's')) console.log('  MANOS', e.id, acc, c.dir, JSON.stringify(c.manos), 'mano/rodilla', ((c.manos.mano_r - c.manos.pie) / Math.max(1e-3, c.manos.rodilla - c.manos.pie)).toFixed(2)); // (hornear2) Ozmaren: a qué altura llegan las manos
    // la receta: lo mismo que se le pidió a la página, para que el juego repinte al héroe con su equipo y su aspecto (pintor_b.ts)
    if (e.heroe) { meta.recetas = meta.recetas || {}; meta.recetas[acc] = { ...(DISENO[e.id]?.arma?.cuelga ? { agarreEsp: 1 } : {}) /* (templario B12) el agarre es de la espada: con asta no va */, cuadros: lista, n, medios: fino ? n : 0, rumbos: Object.fromEntries(Object.keys(dirs0).map((d) => [d, RUMBO[d]])), sangre: sangreDe(acc, lista.length, e), est: estDe(e, acc, lista.length) || (acc === 'morir' ? lista.map((_, i) => ({ u: i / Math.max(1, lista.length - 1) })) : undefined), tensa: tensaDe(e, acc, lista.length), agarre: agarreDe(e, acc, lista.length) || undefined /* (arcanista, vuelta 4) el báculo parado al lanzar, también en vivo */, porte: process.env.MOV === '0' ? null : mov.porte, acc, escala, tam, cabeza: CAB(e) }; }
    const fr = {};
    if (acc === 'caminar' || acc === 'correr') { meta.pies = meta.pies || {}; meta.pies[acc] = res.filter((c) => c.dir === Object.keys(dirs0)[0]).map((c) => c.pies); }
    if (firA) { // dónde pisa cada pie, para juego/pasos.ts: [zancada, parte del ciclo apoyado, medio del apoyo (0 y 1), dónde cae (adelante, derecha) en el medio del apoyo, y lo que dura el ciclo en segundos]
      const P = meta.pies[acc], N = P.length, med = (l) => l.sort((x, y) => x - y)[l.length >> 1], o = [firA.z, firA.beta, ...firA.m]; for (const q of [0, 1]) { const ad = [], de = []; P.forEach((f, k) => { const d = ((((k / N - firA.m[q] + 0.5) % 1) + 1) % 1) - 0.5; if (Math.abs(d) < firA.beta * 0.24) { ad.push(f[q][3] + firA.z * d); de.push(f[q][4]); } }); o.push(+med(ad).toFixed(3), +med(de).toFixed(3)); if (Math.max(...ad) - Math.min(...ad) > 0.35) console.log('   OJO', e.id, acc, 'el pie', q, 'no barre parejo', ad.map((x) => x.toFixed(2)).join(' ')); } o.push(firA.t ?? 0); (meta.pies.firme ||= {})[acc] = o.map((x) => +(+x).toFixed(4)); meta.zb[acc] = firA.z; }
    res.forEach((c) => { const k = (fr[c.dir] ??= []).length; const f = `${acc}_${c.dir}_${k}.png`; if (c.png) fs.writeFileSync(path.join(dir, f), Buffer.from(c.png.split(',')[1], 'base64')); // (relieve: los gemelos _n y _h del cuadro)
      for (const [suf, u] of [['_n', c.rel], ['_h', c.alt]]) { const g = path.join(dir, f.replace(/\.png$/, suf + '.png')); if (c.png && u) fs.writeFileSync(g, Buffer.from(u.split(',')[1], 'base64')); else if (fs.existsSync(g)) fs.unlinkSync(g); } fr[c.dir].push({ f: c.png ? f : null, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hoja: c.hoja, ...(c.tapa !== undefined ? { tapa: c.tapa } : {}) }); });
    meta.acc[acc] = fr; meta.clips = meta.clips || {}; meta.clips[acc] = lista.map(([c, t]) => (Array.isArray(c) ? c.map((x) => x[0] + '@' + x[1].toFixed(2) + '*' + x[2].toFixed(2)).join('+') : c + '@' + t.toFixed(3)));
    fs.writeFileSync(metaF, JSON.stringify(meta));
  }
  await diagPiezas('POSADO');
  // el héroe de cerca para el inventario (y la vigilia): el reposo en 8 rumbos a 1,4 y 2,1 veces, nítido en vez de agrandado
  if (e.heroe && process.env.CERCA !== '0') for (const [acc, z] of [['muneco14', 1.4], ['muneco21', 2.1], ['muneco26', 2.6]]) {
    if (meta.acc[acc] && !process.env.FORZAR && !ACCS_SOLO) continue; if (ACCS_SOLO && !ACCS_SOLO.includes(acc)) continue;
    const n = 8, lista = await cuadrosDe(p, e, 'quieto', n, durs), dirs = acc === 'muneco26' ? ['so', 's'] : ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
    const res = await p.evaluate((pd) => window.__cuadros(pd), { cuadros: lista, rumbos: Object.fromEntries(dirs.map((d) => [d, RUMBO[d]])), porte: mov.porte, acc: 'quieto', escala, tam: Math.ceil(220 * z / 2) * 2, ss: 3, zoom: z, cabeza: CAB(e), agarre: DISENO[e.id]?.arma?.cuelga ? agarreDe(e, 'muneco', n) : undefined /* (templario B12) la espada colgando */ });
    const fr = {}; res.forEach((c) => { const k = (fr[c.dir] ??= []).length; const f = `${acc}_${c.dir}_${k}.png`; if (c.png) fs.writeFileSync(path.join(dir, f), Buffer.from(c.png.split(',')[1], 'base64')); fr[c.dir].push({ f: c.png ? f : null, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hoja: c.hoja }); });
    meta.acc[acc] = fr; meta.recetas = meta.recetas || {}; meta.recetas[acc] = { ...(DISENO[e.id]?.arma?.cuelga ? { agarreEsp: 1 } : {}) /* (templario B12) el agarre es de la espada: con asta no va */, cuadros: lista, n, rumbos: Object.fromEntries(dirs.map((d) => [d, RUMBO[d]])), porte: mov.porte, acc: 'quieto', escala, tam: Math.ceil(220 * z / 2) * 2, zoom: z, cabeza: CAB(e), ...(DISENO[e.id]?.arma?.cuelga ? { agarre: agarreDe(e, 'muneco', n) } : {}) }; fs.writeFileSync(metaF, JSON.stringify(meta));
  }
  return r;
}

(async () => {
  const sel = process.argv[2] || 'todo';
  const cola = entradas(sel); const hilos = Math.max(1, +(process.env.HILOS || 3)); const t0 = Date.now();
  console.log('cuerpos', cola.length, 'fuera', Object.keys(FUERA).join(', '));
  await Promise.all(Array.from({ length: Math.min(hilos, cola.length) }, async () => {
    const { b, p } = await abrir('pintar_b.html'); await p.waitForFunction(() => window.__listo, null, { timeout: 180000 });
    await p.evaluate((m) => window.__preparar(m), MATS); await p.evaluate(() => window.__cargarJefes?.()); if (process.env.ALDEA_B === '1') await p.evaluate(async () => { (await import('./aldea_trastos.js')).instalar(window.__taller); }); /* (jefes como su retrato) */ const durs = await p.evaluate(() => window.__clips());
    for (let e; (e = cola.shift());) { const t1 = Date.now(); try { await hornear(p, e, durs); console.log('listo', e.id, ((Date.now() - t1) / 1000).toFixed(0) + ' s'); } catch (err) { console.log('FALLO', e.id, err.message); } }
    await b.close();
  }));
  console.log('todo en', ((Date.now() - t0) / 60000).toFixed(1), 'min');
})();
