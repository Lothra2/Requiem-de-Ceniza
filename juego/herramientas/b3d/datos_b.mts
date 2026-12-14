// Junta lo que el modo B necesita del motor y del juego en datos_b.json: el Cuerpo y el Equipo de cada héroe (con su equipo
// de salida), de cada monstruo humanoide y de la gente, y las claves y cuadros del manifiesto de siempre que hay que igualar.
// Uso: npx tsx juego/herramientas/b3d/datos_b.mts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '../../../src/engine/gotico');
for (const f of readdirSync(join(raiz, 'catalogo'))) await import(join(raiz, 'catalogo', f));
const { HEROES, MONSTRUOS } = await import(join(raiz, 'catalogo/personajes.ts'));
const { ANIM_HEROE } = await import(join(raiz, 'figura.ts'));
const { MATERIALES } = await import(join(raiz, 'materiales.ts'));
const extras = await import('../../src/datos/hornear_extra.ts');
const { NPCS } = await import('../../src/datos/npcs.ts');
const pueblo = await import('../../src/datos/pueblo_vivo.ts');
const juegoHeroe = await import('../../src/juego/heroe.ts');
const man = JSON.parse(readFileSync(join(aqui, '../../public/assets/manifiesto.json'), 'utf8'));

const ACCS = ['quieto', 'caminar', 'correr', 'atacar', 'lanzar', 'herido', 'morir'];
const claves = (grupo: 'h' | 'm', id: string) => {
  const o: Record<string, Record<string, number>> = {};
  for (const [k, v] of Object.entries(man[grupo] as Record<string, unknown[]>)) { const [i, acc, dir] = k.split('/'); if (i !== id || acc.includes('@')) continue; (o[acc] ??= {})[dir] = v.length; }
  return o;
};
const out: any = { heroes: {}, monstruos: {}, gente: {}, anim: {} };
for (const h of HEROES as any[]) {
  out.heroes[h.id] = { cuerpo: h.cuerpo, equipo: juegoHeroe.equipoVisual(juegoHeroe.nuevoHeroe(h.id, 'x')), claves: claves('h', h.id) };
  out.anim[h.id] = ANIM_HEROE[h.id];
}
for (const m of [...MONSTRUOS, ...extras.MONSTRUOS_EXTRA] as any[]) out.monstruos[m.id] = { cuerpo: m.cuerpo, equipo: m.equipo, magia: !!m.magia, jefe: !!m.jefe, claves: claves('m', m.id) };
// los humanoides de los actos 6 y 7 armados a mano (traen Cuerpo y Equipo) y, sin Cuerpo, los jefes y las dos bestias de alas
// que el B arma con el maniquí: su forma sale de disenos_b.json (monstruos.<id>.cuerpo y el resto del equipo)
const { MONSTRUOS67 } = await import(join(raiz, 'catalogo/monstruos67.ts'));
for (const m of MONSTRUOS67 as any[]) if (!out.monstruos[m.id]) out.monstruos[m.id] = { cuerpo: m.cuerpo, equipo: m.equipo, magia: !!m.magia, jefe: false, claves: claves('m', m.id), m67: true };
for (const id of ['jefe_abadesa', 'jefe_aun_saar', 'jefe_campana_ahoga', 'jefe_madre_cienaga', 'jefe_ozmaren', 'jefe_rey_escarcha', 'jefe_rey_sin_sombra', 'jefe_verdugo'])
  out.monstruos[id] = { cuerpo: {}, equipo: {}, magia: true, jefe: true, claves: claves('m', id), aMano: 'jefe' };
for (const id of ['demonio_alado', 'gargola']) out.monstruos[id] = { cuerpo: {}, equipo: {}, magia: false, jefe: false, claves: claves('m', id), aMano: 'bestia' };
for (const n of Object.values(NPCS) as any[]) out.gente[n.id] = { cuerpo: n.cuerpo, equipo: n.equipo, sprite: n.sprite ?? null, oficio: (pueblo.OFICIO_PNJ as any)[n.id] ?? null, claves: claves('m', n.id) };
// las rampas de los materiales (el color de cada punto sale de ahí)
const mats: Record<string, string[]> = {};
for (const [k, v] of Object.entries(MATERIALES as any)) if ((v as any).rampa) mats[k] = (v as any).rampa;
// (arcanista B11) las rampas propias del B que el motor no tiene (la túnica de sangre de buey de la hoja de diseño)
// (12 dic) el hierro viejo del botín en el 3D (la hoja que era la rampa parda de hierro_oxido)
Object.assign(mats, {'b_hierro_viejo': ['#110f0e', '#1f1b19', '#302b28', '#443e3a', '#5a5551', '#726e6a', '#8d8a87', '#aaa8a6']});
// (matriz del equipo, 12 dic) el acero elemental del arsenal (fuego, sangre, veneno) en el 3D: la rampa del motor tiene el metal
// pardo, rojizo o verdoso y lo que mira de lado se leía como un palo de madera; aquí el metal va gris con su brillo del elemento arriba.
// Y el cuero de las calzas que caen, más oscuro que la piel (con la piel tostada la pierna se leía desnuda)
Object.assign(mats, {'b_ar_fuego_1': ['#191616', '#232123', '#2f2e31', '#3c3d42', '#4d4f56', '#60646c', '#767b83', '#90959c', '#aeb1b6', '#e0600e', '#ffa830', '#fff0a0'], 'b_ar_fuego_2': ['#191616', '#232123', '#2f2e31', '#3c3d42', '#4d4f56', '#60646c', '#767b83', '#90959c', '#aeb1b6', '#e0600e', '#ffa830', '#fff0a0'], 'b_ar_sangre_1': ['#1a1113', '#231c20', '#30292f', '#3d3940', '#4e4b54', '#615f69', '#777781', '#91909a', '#afadb3', '#d0201a', '#ff5a40', '#ffc0a8'], 'b_ar_sangre_2': ['#1a1113', '#231c20', '#30292f', '#3d3940', '#4e4b54', '#615f69', '#777781', '#91909a', '#afadb3', '#d0201a', '#ff5a40', '#ffc0a8'], 'b_ar_veneno_1': ['#161a18', '#202525', '#2c3234', '#3a4145', '#4a5359', '#5d686e', '#737f86', '#8d999f', '#abb5b8', '#58c820', '#a0f050', '#e8ffb8'], 'b_ar_veneno_2': ['#161a18', '#202525', '#2c3234', '#3a4145', '#4a5359', '#5d686e', '#737f86', '#8d999f', '#abb5b8', '#58c820', '#a0f050', '#e8ffb8'], 'b_cuero_calzas': ['#100b09', '#1c1410', '#291d17', '#36271e', '#433026', '#503a2e', '#5e4536', '#6c503f']});
Object.assign(mats, {'b_tela_buey': ['#140a0b', '#211012', '#301719', '#3f1e21', '#4f262a', '#5f2f32', '#70383b'], 'b_tela_gris': ['#1c1b19', '#292725', '#363431', '#45423e', '#54504b', '#635e58', '#726c65'], 'b_lana_carbon': ['#111214', '#1b1c1f', '#26272b', '#323338', '#3f4045', '#4c4d52', '#5a5a5f'], 'b_pelo_cobre': ['#170d0a', '#291710', '#3d2217', '#532e1f', '#693b28', '#7f4a33', '#945a40', '#a86c50'], 'b_piel_palida': ['#2a201d', '#45372f', '#625048', '#806a60', '#9c867b', '#b7a297', '#cdbab0', '#e0d2c9']});
// (templario B12, 13 dic) las rampas propias del templario de la hoja: sobreveste blanco sucio, cruz de sangre seca, capa vino, acero gastado, la mancha y la barba gris
Object.assign(mats, {'b_tela_cruzado': ['#241f1a', '#3b342c', '#57503f', '#766a5b', '#978a79', '#b6a995', '#d2c6b2'], 'b_rojo_cruz': ['#2a0e10', '#47181b', '#632529', '#7a2f33', '#8a3a3e', '#9a4448'], 'b_vino_capa': ['#140708', '#250d10', '#3a1519', '#511d23', '#68262d', '#7f3037', '#953b42'], 'b_acero_gastado': ['#0b0a09', '#171513', '#262320', '#3b3835', '#4f4b47', '#67635e', '#7a7671', '#8c8984'], 'b_acero_negro': ['#0a0908', '#141211', '#201e1b', '#2d2a27', '#3b3835', '#4b4743', '#5a5651', '#6a6661'], 'b_mancha_sangre': ['#1a0a08', '#2c100d', '#401814', '#55211b', '#6a2c24'], 'b_malla_oscura': ['#0e0d0c', '#1a1816', '#2a2724', '#3c3834', '#504b46', '#66605a', '#7c766f', '#938d85'], 'b_pelo_gris': ['#2a2725', '#45403c', '#625c56', '#827b73', '#a39c93', '#c2bbb2', '#dcd6ce']});
Object.assign(mats, {'b_oro_viejo': ['#120d05', '#241a0a', '#3b2d12', '#55421a', '#6e5a26', '#8a7340']});
Object.assign(mats, {'b_cinto_tp': ['#0f0a07', '#1c120c', '#2d1c13', '#3c2619', '#4a2f22', '#5a3a2a']});
// (templario B13, vuelta 3) el acero de valor medio con mucho rango, la hoja clara, la cruz más viva, la mancha parda y el latón de los ribetes
Object.assign(mats, {'b_acero_martillo': ['#121110', '#1f1d1b', '#2e2b28', '#3e3a36', '#4f4b46', '#625e58', '#77736c', '#8c8984', '#a4a099', '#bdb9b1', '#d6d2c9'], 'b_acero_hoja': ['#2a2926', '#3e3c38', '#57544f', '#716e68', '#8d8a84', '#a8a59e', '#c3c0b8', '#dcd9d1'], 'b_rojo_cruz2': ['#2e0709', '#4d0d11', '#6e1418', '#8c1d22', '#a5282c', '#b83536'], 'b_mancha_parda': ['#1c100c', '#2c1912', '#3e2419', '#523021', '#6d3b34'], 'b_laton_viejo': ['#1a1206', '#2e210c', '#4a3714', '#6a521f', '#8a7340', '#a8915a', '#c4ae7a']});
// (templario B14, el novato) el sobreveste más claro y menos pardo, la capa de lana vino, la cruz en rojo plano y el escudo de madera pintada
Object.assign(mats, {'b_tela_cruzado2': ['#4a4339', '#655c50', '#807669', '#a39787', '#b5aa9b', '#c8bfb0', '#d8d0c2'], 'b_vino_capa2': ['#1a0c0e', '#2a1215', '#3a181c', '#4a1f24', '#5c2529', '#6c2a2f', '#7a2f33'], 'b_rojo_plano': ['#5e2226', '#6c282c', '#7a2f33', '#843539'], 'b_madera_pintada': ['#3a3128', '#564a3d', '#73665a', '#8f8373', '#a89c8b', '#bcb1a0']});
Object.assign(mats, {'b_pelo_canoso': ['#1e1c1a', '#33302c', '#4b4742', '#63605a', '#7c7972', '#94918a'], 'b_vino_capa2': ['#170a0c', '#241013', '#321519', '#401b20', '#4a1f24', '#5a2429', '#6a2a2f']}); // (templario B14) el pelo canoso y la capa más honda
Object.assign(mats, {'b_mancha_ruedo': ['#1e0d0a', '#2e1410', '#41201a', '#5a2a22']}); // (B16) la mancha del ruedo, pardo rojizo hondo
Object.assign(mats, {'b_pelo_oscuro': ['#0e0a08', '#18110d', '#241a14', '#31231b', '#3f2e23', '#4e3a2d']}); // (B17) el pelo castaño muy oscuro del novato
Object.assign(mats, {'b_barba_oscura': ['#1c1714', '#2b241f', '#3a312a', '#4a4038', '#5a4f46'], 'b_pelo_rapado': ['#120e0b', '#1c1612', '#2a211c', '#382d26', '#463931']}); // (B18) la barba de tres días y el pelo al ras casi negro pardo
Object.assign(mats, {'b_malla_cofia': ['#14171a', '#22262a', '#33383e', '#464c53', '#5b626a', '#737b83', '#8e969d', '#aab1b7']}); // (cofia) el gris acero de la cofia de malla
// (berserker B13, 13 dic) las rampas de la hoja del berserker: la piel de lobo gris, el cuero del jubón y las correas, el hierro del yelmo, el cuerno, el woad, el pelo rubio oscuro y el acero del hacha
Object.assign(mats, {'b_piel_lobo': ['#141415', '#232324', '#363534', '#4b4947', '#625f5b', '#7a7671', '#938e87', '#aaa59c'], 'b_jubon': ['#120d0a', '#21170f', '#352418', '#4b3523', '#64492f', '#7e6040', '#9a7a55'], 'b_correa': ['#0c0807', '#170f0b', '#251913', '#37271c', '#4c3727', '#62493a'], 'b_yelmo': ['#0e0d0d', '#1c1a1a', '#2e2c2b', '#444140', '#5f5b58', '#7d7873', '#9f9a93', '#c6c0b6', '#e2dccf'], 'b_cuerno': ['#221b15', '#382e25', '#54463a', '#76664f', '#9a8a6d', '#bfb08e', '#dcd0b0'], 'b_woad': ['#14233a', '#1f3858', '#2d4f7a', '#406a96'], 'b_pelo_rubio': ['#271c0e', '#3f2d16', '#5c4220', '#7d5d2c', '#a07a3a', '#c29a4d', '#dcb868'], 'b_hacha_acero': ['#12100e', '#201d1a', '#322e2a', '#47423c', '#5d584f', '#756f64', '#8e887b', '#a8a193', '#c2bba9'], 'b_sangre_hacha': ['#1a0807', '#2c0d0b', '#42130f', '#591b15', '#72241c'], 'b_falda': ['#0e0a08', '#191109', '#271b12', '#37271a', '#4a3623', '#5e4730'], 'b_pelo_cabeza': ['#150f08', '#241a0e', '#382918', '#4f3a20', '#684d2a', '#836437', '#9d7d47'], 'b_mango_viejo': ['#0f0a07', '#1c130c', '#2d1f14', '#412e1d', '#58412b', '#725739']});
// (berserker B13, vuelta 2) rampas de la segunda vuelta
Object.assign(mats, {'b_falda_cuero2': ['#120d09', '#1e160f', '#2c2016', '#3b2b1e', '#4b3727', '#5c4531'], 'b_falda_cuero': ['#17110c', '#251b13', '#35271b', '#463424', '#58422e', '#6b5139', '#7e6145'], 'b_falda2': ['#0e0b09', '#181310', '#231b17', '#2e241f', '#3a2e27', '#463830'], 'b_piel_punta': ['#2a2622', '#3c3731', '#4f4942', '#635c54', '#776f66', '#8b8279', '#9e958b'], 'b_brazal': ['#0f0b09', '#1a130f', '#271c16', '#35271e', '#443227', '#533e31'], 'b_cinto': ['#0b0807', '#140e0b', '#1e1611', '#291e17', '#35271e'], 'b_piel_borde': ['#2a2622', '#3e3933', '#544d46', '#6b635a', '#837a70', '#9b9187', '#b2a99f'], 'b_correa_cruz': ['#1a0f08', '#2b190d', '#402513', '#56331a', '#6d4222', '#85532c', '#9c6538'], 'b_pelo_cabeza': ['#0d0907', '#150f0a', '#1e150e', '#281c13', '#322318', '#3d2b1e', '#493424'], 'b_pelo_hondo': ['#070504', '#0b0806', '#100b08', '#150f0a', '#1a120d', '#20160f'], 'b_pelo_claro': ['#130d09', '#1d150e', '#291d14', '#36261a', '#432f21', '#513a28', '#5f4431'], 'b_barba_honda': ['#0a0806', '#110d0a', '#18130e', '#201912', '#281f17', '#302519'], 'b_barba_clara': ['#1d1711', '#2b221a', '#3b2f24', '#4c3d2f', '#5d4b3a', '#6f5a46', '#816a53'], 'b_pelo_rubio': ['#130f0c', '#1e1813', '#2a221b', '#372d24', '#45382d', '#534337', '#614f41'], 'b_piel_lobo': ['#16140f', '#24211c', '#34302a', '#45403a', '#57514a', '#6a635b', '#7d766d', '#918980'], 'b_jubon': ['#16120f', '#241e1a', '#332a25', '#433832', '#544740', '#66574e', '#78685d'], 'b_falda': ['#090706', '#110d0c', '#1a1412', '#241c19', '#2e2420', '#392d28'], 'b_bota': ['#110c08', '#1d150e', '#2c2016', '#3c2c1f', '#4e3a29', '#614a35', '#745a42'], 'b_woad': ['#0f1d38', '#1a3462', '#264d8e', '#3768b4', '#4f86d0'], 'b_hoja_hierro': ['#0b0c0e', '#141619', '#1e2125', '#2a2e33', '#373c42', '#454b52', '#545b63'], 'b_hacha_bisel': ['#1c1f23', '#2b3036', '#3c434a', '#4f575f', '#646d76', '#7b858e', '#939ca4'], 'b_filo_claro': ['#4a5056', '#6a7179', '#8c939a', '#adb3b8', '#ccd0d3'], 'b_mango_viejo': ['#120c08', '#20160e', '#322316', '#463220', '#5c432c', '#735639', '#8a6948']});
// (druida B12, 13 dic) el novato de la hoja: barba gris, piel de lobo gris, lana parda, verde musgo, madera viva y el cinto tejido
Object.assign(mats, {"b_dr_pelo": ["#1a1714", "#2a2521", "#3b352f", "#4d463e", "#5f574d", "#72695d", "#857b6e", "#988d7f", "#aa9f90"], "b_dr_lobo": ["#120f0c", "#1c1713", "#27201a", "#322a22", "#3e342a", "#4b3f33", "#58493c", "#665446", "#745f50"], "b_dr_lana": ["#0f0d0c", "#181514", "#221e1c", "#2d2725", "#38312e", "#433b37", "#504641", "#5c514b"], "b_dr_musgo": ["#0f110c", "#171a12", "#202419", "#2a2e20", "#343a28", "#3f4530", "#4a5139", "#565d43"], "b_dr_madera": ["#110d09", "#1c150e", "#281e14", "#35281b", "#433222", "#523d2a", "#614933", "#70553c"], "b_dr_piel": ["#1c120e", "#2f1f18", "#462e24", "#5d3f31", "#74503f", "#8b624e", "#a1755f", "#b48a72", "#c49f88"], "b_dr_manto": ["#100d0b", "#191512", "#231d19", "#2d2620", "#373028", "#423930", "#4d4339", "#594e43", "#655a4e"], "b_dr_cinto": ["#15100b", "#231a12", "#33261a", "#443323", "#55412c", "#675036", "#7a5f41"], "b_dr_baston": ["#0d0906", "#16100b", "#211810", "#2c2015", "#38291b", "#443221", "#513c28", "#5e4630"], "b_dr_puno": ["#25201b", "#352e27", "#463d34", "#584e43", "#6b6053", "#7e7263", "#908473", "#a09482"]});
writeFileSync(join(aqui, 'materiales.json'), JSON.stringify(mats));
writeFileSync(join(aqui, 'datos_b.json'), JSON.stringify(out, null, 1));
console.log('héroes', Object.keys(out.heroes).length, 'monstruos', Object.keys(out.monstruos).length, 'gente', Object.keys(out.gente).length);
