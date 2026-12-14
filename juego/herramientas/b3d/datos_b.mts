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
Object.assign(mats, {'b_cinto': ['#0f0a07', '#1c120c', '#2d1c13', '#3c2619', '#4a2f22', '#5a3a2a']});
// (templario B13, vuelta 3) el acero de valor medio con mucho rango, la hoja clara, la cruz más viva, la mancha parda y el latón de los ribetes
Object.assign(mats, {'b_acero_martillo': ['#121110', '#1f1d1b', '#2e2b28', '#3e3a36', '#4f4b46', '#625e58', '#77736c', '#8c8984', '#a4a099', '#bdb9b1', '#d6d2c9'], 'b_acero_hoja': ['#2a2926', '#3e3c38', '#57544f', '#716e68', '#8d8a84', '#a8a59e', '#c3c0b8', '#dcd9d1'], 'b_rojo_cruz2': ['#2e0709', '#4d0d11', '#6e1418', '#8c1d22', '#a5282c', '#b83536'], 'b_mancha_parda': ['#1c100c', '#2c1912', '#3e2419', '#523021', '#6d3b34'], 'b_laton_viejo': ['#1a1206', '#2e210c', '#4a3714', '#6a521f', '#8a7340', '#a8915a', '#c4ae7a']});
// (templario B14, el novato) el sobreveste más claro y menos pardo, la capa de lana vino, la cruz en rojo plano y el escudo de madera pintada
Object.assign(mats, {'b_tela_cruzado2': ['#4a4339', '#655c50', '#807669', '#a39787', '#b5aa9b', '#c8bfb0', '#d8d0c2'], 'b_vino_capa2': ['#1a0c0e', '#2a1215', '#3a181c', '#4a1f24', '#5c2529', '#6c2a2f', '#7a2f33'], 'b_rojo_plano': ['#5e2226', '#6c282c', '#7a2f33', '#843539'], 'b_madera_pintada': ['#3a3128', '#564a3d', '#73665a', '#8f8373', '#a89c8b', '#bcb1a0']});
Object.assign(mats, {'b_pelo_canoso': ['#1e1c1a', '#33302c', '#4b4742', '#63605a', '#7c7972', '#94918a'], 'b_vino_capa2': ['#170a0c', '#241013', '#321519', '#401b20', '#4a1f24', '#5a2429', '#6a2a2f']}); // (templario B14) el pelo canoso y la capa más honda
Object.assign(mats, {'b_mancha_ruedo': ['#1e0d0a', '#2e1410', '#41201a', '#5a2a22']}); // (B16) la mancha del ruedo, pardo rojizo hondo
Object.assign(mats, {'b_pelo_oscuro': ['#0e0a08', '#18110d', '#241a14', '#31231b', '#3f2e23', '#4e3a2d']}); // (B17) el pelo castaño muy oscuro del novato
Object.assign(mats, {'b_barba_oscura': ['#1c1714', '#2b241f', '#3a312a', '#4a4038', '#5a4f46'], 'b_pelo_rapado': ['#120e0b', '#1c1612', '#2a211c', '#382d26', '#463931']}); // (B18) la barba de tres días y el pelo al ras casi negro pardo
Object.assign(mats, {'b_malla_cofia': ['#14171a', '#22262a', '#33383e', '#464c53', '#5b626a', '#737b83', '#8e969d', '#aab1b7']}); // (cofia) el gris acero de la cofia de malla
writeFileSync(join(aqui, 'materiales.json'), JSON.stringify(mats));
writeFileSync(join(aqui, 'datos_b.json'), JSON.stringify(out, null, 1));
console.log('héroes', Object.keys(out.heroes).length, 'monstruos', Object.keys(out.monstruos).length, 'gente', Object.keys(out.gente).length);
