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
// (druida B12, 13 dic) el novato de la hoja: barba gris, piel de lobo gris, lana parda, verde musgo, madera viva y el cinto tejido
Object.assign(mats, {"b_dr_pelo": ["#1f1c19", "#322e2a", "#47423c", "#5e5850", "#766f66", "#8f877d", "#a89f95", "#c0b8ad", "#d6cfc5"], "b_dr_lobo": ["#14120f", "#201b17", "#2c2520", "#39302a", "#473c34", "#56493f", "#66574b", "#776657", "#887563"], "b_dr_lana": ["#0f0d0c", "#181514", "#221e1c", "#2d2725", "#38312e", "#433b37", "#504641", "#5c514b"], "b_dr_musgo": ["#0d1109", "#141b0e", "#1c2614", "#26321a", "#313f21", "#3d4d29", "#4a5c32", "#586b3b"], "b_dr_madera": ["#100f0c", "#1a1813", "#24221b", "#2f2c23", "#3b372c", "#474235", "#544e3f", "#615a49"], "b_dr_piel": ["#1c120e", "#2f1f18", "#462e24", "#5d3f31", "#74503f", "#8b624e", "#a1755f", "#b48a72", "#c49f88"], "b_dr_cinto": ["#15100b", "#231a12", "#33261a", "#443323", "#55412c", "#675036", "#7a5f41"]});
writeFileSync(join(aqui, 'materiales.json'), JSON.stringify(mats));
writeFileSync(join(aqui, 'datos_b.json'), JSON.stringify(out, null, 1));
console.log('héroes', Object.keys(out.heroes).length, 'monstruos', Object.keys(out.monstruos).length, 'gente', Object.keys(out.gente).length);
