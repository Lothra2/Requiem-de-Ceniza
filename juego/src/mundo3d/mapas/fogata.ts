// La última fogata: el sitio donde se elige con quién se juega (elige3d.ts). No es una tierra del acto: nadie camina por ella, no tiene salidas ni enemigos y no se guarda.
import type { DefZona } from '../../mundo/zona';
import { Plano, PISO } from './plano';

export const FOGATA: DefZona = { id: 'a0_fogata', nombre: ['La última fogata', 'The Last Campfire'], acto: 1, nivel: 1, tipo: 'pueblo', tema: 'paramo', tam: [12, 12], lluvia: false, salidas: [] } as any;
/** Dónde está cada uno respecto del fuego: hacia el fondo, a la derecha, y hacia dónde mira (grados desde la cámara: positivo, hacia su izquierda del cuadro). */
export const SITIOS: Record<string, { f: number; d: number; mira: number }> = { arcanista: { f: 1, d: -4.9, mira: -26 }, monje: { f: 2.6, d: -0.7, mira: -8 }, alquimista: { f: 0.6, d: 5, mira: 30 } };
/** La rama donde se para el halcón de la cazadora: dónde, y hacia dónde da. */
export const RAMA = { f: 1.9, d: -4.55, mira: [1, 0.72] as [number, number] };
// (1 ene 2027: ya son cuatro. La arcanista se corre hacia sus velas y la cazadora se agacha entre ella y Rick, con el halcón en su rama; `__sinCazadora3d` los tres de antes, cada uno en su sitio)
const CUATRO = !(globalThis as any).__sinCazadora3d; if (CUATRO) { SITIOS.arcanista = { f: 1, d: -6.35, mira: -30 }; SITIOS.cazadora = { f: 0.5, d: -3.05, mira: -14 }; }
// (el mismo día, más tarde: son cinco. El templario vela sus armas a la derecha de Lavit, un paso más atrás que los otros: es el que cierra la ronda, y detrás de él, hacia lo oscuro, las espadas de los hermanos que enterró. Para que respiren, la arcanista
// y Lavit ceden un poco, la mesa se arrima a él y el carromato se va. `__sinTemplario3d` los cuatro de antes, cada cosa en su sitio)
const CINCO = CUATRO && !(globalThis as any).__sinTemplario3d; if (!(globalThis as any).__sinTemplario3d) { SITIOS.templario = { f: 1.5, d: 8.15, mira: 34 }; if (CUATRO) { SITIOS.arcanista.d = -6.45; SITIOS.cazadora.d = -3.1; SITIOS.alquimista = { f: 0.6, d: 4.9, mira: 29 }; } }
// (2 ene 2027: y con él, seis. El berserker es el único que tiene hambre: se sienta pegado al fuego, a su izquierda, y asa una pierna en la punta del hacha. Para eso Rick se sienta a su lado, hombro con hombro, y mira la carne. Thor, echado a los pies de los dos, también.
// La arcanista y la cazadora ceden hacia su orilla con lo suyo: las velas de una, la rama del halcón de la otra. `__sinBerserker3d`, los cinco de siempre, cada cosa en su sitio)
const SEIS = CINCO && !(globalThis as any).__sinBerserker3d; if (!(globalThis as any).__sinBerserker3d) { SITIOS.berserker = SEIS ? { f: 1.35, d: -0.75, mira: -26 } : { f: 1.9, d: -9.7, mira: -40 }; if (SEIS) { SITIOS.monje = { f: 0.85, d: -3.2, mira: -38 }; SITIOS.cazadora.d = -5.55; SITIOS.arcanista.d = -8.6; RAMA.d = -6.95; } }
/** Dónde se echa Thor. (3 ene: delante de los dos le tapaba medio cuerpo y el hacha al berserker. Ahora, del lado de Rick, mirando la carne) */ export const ECHADO = SEIS ? ((globalThis as any).__thorDelante ? { f: -2.1, d: -1.5, gira: 1.2 } : { f: -1.0, d: -4.5, gira: 1.35 }) : { f: -1.5, d: 0.3, gira: -0.55 };
/** Las espadas de su orden: dónde está cada una. */ const HERMANOS: [number, number][] = [[1.6, 10.3], [2.9, 12.1], [4.2, 13.9], [5.6, 15.7]];
/**
 * Un alto del páramo, afuera de todo: lo que quedó de una capilla de camino a la izquierda, el carromato a la derecha y, en medio, la loma que cae y deja ver a Santa Oria ardiendo del otro lado del valle. El fuego va en el
 * medio, y cada uno tiene su rincón con lo suyo: ella, contra el arco roto, con sus velas; Rick, delante del vacío, con la cruz de los que no bajaron; Lavit, junto a la mesa donde mezcla.
 */
export function fogata(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'monte', '', semilla, { W: 90, H: 90 }), F: [number, number] = [45, 45], en = (f: number, d: number): [number, number] => [Math.round(F[0] - 0.7071 * f + 0.7071 * d), Math.round(F[1] - 0.7071 * f - 0.7071 * d)];
  p.camara('F', F[0], F[1], 19, 0); p.roer(1.1); p.extra.hierba = [0.9, 0.1, 0.05, 0, 0.05]; p.extra.cuerpos = Object.keys(SITIOS); const Q = en(0.6, 2.4); /* (el fuego, corrido a un lado: en medio tapaba a Rick) */
  p.disco('F', 11, PISO, 1); p.disco(Q, 7, PISO, 2); p.disco(Q, 4.2, PISO, 3); p.entrada('centro', en(-9, 0));
  p.enser('hoguera', Q, { h: [4, 4], r: 1.7, llama: 0.8 }); p.extra.fuego = Q;
  // la izquierda: el arco y el ábside de la capilla, con las velas de ella
  p.pon('cem2_capilla_ruinas', 'abside', en(13, -13)); p.pon('dec_ruina', 'paramo_arco', en(7, -14)); p.pon('cem2_velas_tumba', 'altarcito', CUATRO ? en(3, SEIS ? -11.1 : -9) : en(4.6, -8.2)); p.pon('cem_velas', 'muchas', CUATRO ? en(0.4, SEIS ? -10.45 : -8.3) : en(2.4, -8)); p.pon('cem2_velas_tumba', 'en_calavera', en(-1.8, SEIS ? -9.6 : -7.4));
  if (SEIS) p.disco(en(0.6, -3.4), 3.1, PISO, 2); /* (donde se sienta Rick, la tierra pisada: la hierba alta le tapaba las manos) */
  if (CUATRO) { const r = en(RAMA.f, RAMA.d); p.enser('alcandara', r, { mira: RAMA.mira, pasa: true, h: [1, 1] }); p.extra.rama = r; }
  // el fondo: la cruz de los que no bajaron y un farol
  p.pon('cem2_cruz_madera', 'con_trapo', en(9.4, 3.4)); p.pon('cem2_cruz_madera', 'torcida', en(10.6, 6.6)); p.pon('cem2_velas_tumba', 'derretidas', en(8, 4.4)); p.pon('par_farol', 'encendido', en(8, -4));
  // la derecha: el carromato, la mesa donde mezcla y sus barriles
  if (!CINCO) p.pon('camp_carreta_g', 'cubierta', en(7, 12.6)); /* (su lona clara quedaba justo detrás del templario y de las espadas: a esos los recorta lo oscuro) */ p.enser('mesa', CINCO ? en(3.7, 6.2) : en(3.6, 7.6), { mira: [0.2, 1], v: 'escriba', a: 4.6 }); p.enser('barriles', CINCO ? en(5.4, 8.6) : en(-0.8, 9.2), { n: CINCO ? 2 : 3 });
  if (CINCO) HERMANOS.forEach(([f, d], v) => { p.disco(en(f + 0.6, d), 2.4, PISO, 2); /* (la tierra que él removió: ahí no creció la hierba) */ p.enser('hermano', en(f, d), { v, mira: [0.9, 1], pasa: true, h: [1, 1] }); }); p.pon('camp_cajas_g', 'rota', en(-3.6, 9.4)); p.pon('camp_lena_g', 'con_hacha', en(-3.4, CUATRO ? -9.6 : -8)); p.enser('banco', en(-2.6, 4.6), { mira: [-1, 0.2], l: 3.4 });
  return p;
}
