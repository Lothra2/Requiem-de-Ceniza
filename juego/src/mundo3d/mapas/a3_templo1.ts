// Los Escalones Hundidos: el templo cuenta contigo. De cada rellano bajan varias escaleras y una sola baja de verdad: la que tiene un escalón más que la última (escalones_forma.ts, con la ley entera y todas las medidas). Las otras dan la vuelta por debajo y suben al mismo rellano.
// Lo que pasa está en guion_escalones.ts; lo que se ve en gris, en escalones_gris.ts; la ficha para quien lo vista, en notas/acto3_3d.md.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { adentroDe, capasCon } from '../temas3d';
import { alReves, ANTESALE, CUARTOS, escalones, FIJAS, gira, H, LLEGA, LLEGADA, PASOS, PIEDRA, PILARES, RELLANOS, SALE, sobre, voltea, VUELTAS, W, ce, type P2, type R4 } from '../escalones_forma';
import { anotaEscalones } from '../guion_escalones';
import { Plano } from './plano';

/** En gris: losa en los rellanos, piedra oscura en las que bajan, tierra con hueso en las vueltas, y en el último el barro rojo que ya no es piedra. Adentro, de noche, y la luz la ponen los braseros. */
export const TEMA: Tema3D = { forma: 'roca', capas: capasCon({ 0: 'losa_cripta', 1: 'tierra_cueva', 3: 'barro_rojo', 4: 'toba_piso', 6: 'cascajo', 7: 'roca_cueva' }), pisos: [[[0, 1], [6, 0.2, 1]], [[1, 1], [4, 0.4, 1]], [[1, 1], [6, 0.5, 1]], [[3, 1], [1, 0.75, 1]], [[0, 1], [3, 0.45, 1]]], sube: 7, hondo: 6, deshace: 2.4, charcos: 0, libro: 'cueva', mojado: 0.4,
  amb: (A) => { adentroDe(A, { luna: 0.62, c: [1, 0.9, 0.76], cielo: 1.5, niebla: 0.006, nc: [0.03, 0.02, 0.018], exp: 1.5 }); A.vin = 0.6; A.espejo = 0.06; A.bajo.set(-40, -58, 0); } };
/** En obra: solo con `__acto3`. Quien lo vista lo quita. */ export const gris = true;
const N = (es: string, en: string): [string, string] => [es, en], q2 = (p: readonly number[]): P2 => [Math.floor(p[0]), Math.floor(p[1])], de = (x: number, y: number): P2 => q2(gira(x, y));

export function plano(def: DefZona, semilla: number): Plano {
  const d = ((globalThis as any).__banco?.j ?? (globalThis as any).__juego?.() ?? (globalThis as any).__jNodo)?.heroe?.d; voltea((globalThis as any).__temploReves ?? ((d?.escalones3d?.cuarenta ?? 0) % 2 === 1)); /* (al que ya contó cuarenta, la próxima vez lo espera dado vuelta) */
  const p = new Plano(def, 'a3_templo1', '', semilla, { W, H }), C = escalones(); anotaEscalones(); p.extra.sobre = sobre; p.extra.escalones = C; p.extra.gris = true; p.extra.alReves = alReves(); p.extra.parejo = 0.3; p.extra.terrazas = 9; p.extra.vano = { hondo: 11, negro: [9, 20], liso: 1 };
  for (let i = 0; i < W * H; i++) { p.cel[i] = C.cel[i]; p.mat[i] = C.mat[i]; } p.extra.altura = (x: number, y: number) => C.alto[y * W + x];
  // ------------------------------------------------------------------ por dónde se llega y por dónde se sigue
  p.punto('1', ...q2(LLEGA)).salida('a3_pantano', '1', 'sube', gira(1, 0), 6); p.punto('2', ...q2(SALE)).salida('a3_templo2', '2', 'baja', gira(0, -1), 7); p.entrada('arriba', q2(LLEGADA)).entrada('abajo', q2(ANTESALE)).entrada('portal', [PIEDRA[0], PIEDRA[1] + 3]).entrada('centro', [PIEDRA[0], PIEDRA[1] + 3]); p.viaje(q2(PIEDRA));
  const medio = (r: R4): P2 => q2([(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]); RELLANOS.forEach((q, i) => p.punto(String.fromCharCode(65 + i), ...medio(q.r)));
  // ------------------------------------------------------------------ los lugares
  const [u, a, f, c, v, l] = RELLANOS.map((q) => medio(q.r)), [v1, v2, v3, v4] = VUELTAS.map((q) => q2(q.rincon.p));
  p.lugar(u, 11, N('El Umbral Mojado', 'The Wet Threshold'), N('El aire sale tibio. Después entra.', 'The air comes out warm. Then it goes in.'), 'hito').lugar(a, 15, N('Las Tres Bajadas', 'The Three Descents'), N('La piedra está gastada igual en las tres.', 'The stone is worn the same on all three.'), 'hito')
    .lugar(f, 15, N('El Fuelle', 'The Bellows'), N('Las llamas se inclinan todas juntas, para un lado y después para el otro.', 'The flames all lean together, one way and then the other.'), 'hito').lugar(c, 15, N('El Que Cuenta', 'The One Who Counts'), N('Alguien cuenta en voz baja. Se equivoca siempre en el mismo sitio.', 'Someone is counting under his breath. He always slips in the same place.'), 'hito')
    .lugar(v, 15, N('Las Varas', 'The Staves'), N('Varas de piedra, curvas, de pared a pared. Nadie sabe qué sostenían.', 'Curved stone staves, wall to wall. No one knows what they held up.'), 'hito').lugar(l, 16, N('El Último Rellano', 'The Last Landing'), N('La pared está tibia.', 'The wall is warm.'), 'hito')
    .lugar(medio(CUARTOS[0].r), 5, N('El Cuarto del Huésped', 'The Guest Room'), N('Una estera, un plato y una jarra. El agua es de hoy.', 'A mat, a plate, a jug. The water is from today.'), 'desvio').lugar(v1, 6, N('El Que Contó de Memoria', 'The One Who Counted from Memory'), N('Sentado, con una soga de nudos en la mano. Le sobra uno.', 'Sitting down, a knotted rope in his hand. One knot too many.'), 'desvio')
    .lugar(v2, 6, N('La Fila', 'The Line'), N('Bajaron tomados de la mano para no perderse. Se perdieron juntos.', 'They went down holding hands so as not to get lost. They got lost together.'), 'desvio').lugar(v3, 6, N('La Guía', 'The Guide'), N('Cobraba por enseñar el camino. Tiene las bolsas llenas.', 'She charged to show the way. Her purses are full.'), 'desvio')
    .lugar(v4, 6, N('La Cama de Raíces', 'The Bed of Roots'), N('Un día dejó de contar y se hizo una casa.', 'One day he stopped counting and made himself a home.'), 'desvio');
  // (los dos cuartos escondidos: no contárselo a Rick. Uno se abre en el noveno golpe; el otro es la misma ley, una vez más)
  p.lugar(medio(CUARTOS[1].r), 4, N('El Noveno', 'The Ninth'), N('Un hábito de novicio, doblado con cuidado. Es de niño.', 'A novice\'s habit, folded with care. A child\'s size.'), 'desvio').lugar(medio(CUARTOS[2].r), 8, N('Los Que Subieron', 'Those Who Went Up'), N('Siete nombres raspados en la piedra, y al lado un sitio liso.', 'Seven names scratched in the stone, and beside them, a smooth space.'), 'desvio');
  /* el mapa grande: el hueso de un color y las costillas de otro. Recién con todo abierto se ve qué es */
  p.extra.mapaTinte = (x: number, y: number): [number, number, number] | null => { const q = C.que[ce(x, y)]; return !q ? null : q >= 20 && q < 26 ? [1.5, 0.62, 0.5] : q >= 50 ? [1.2, 0.5, 0.42] : q === 6 ? [1.7, 0.7, 0.55] : [1.35, 1.22, 0.98]; };
  // ------------------------------------------------------------------ lo que hace algo: lo lleva todo un solo guion, porque todo late junto
  const celdas = (r: R4) => { const L: number[] = []; for (let y = r[1]; y < r[3]; y++) for (let x = r[0]; x < r[2]; x++) if (C.cel[ce(x, y)] === 1) L.push(ce(x, y)); return L; };
  p.mec('es_escalones', 'A', { id: 'escalones' }); for (const q of PASOS) p.mec('es_paso', medio(q.r), { id: q.id, celdas: celdas(q.r), dato: q }); FIJAS.forEach((q, i) => p.mec('es_raiz', medio(q.r), { id: 'raiz' + i, celdas: celdas(q.r), dato: { deja: true } })); for (const q of PILARES) p.mec('es_raiz', q2([q.x, q.y]), { id: `pilar${q.x}_${q.y}`, celdas: celdas([Math.floor(q.x - q.r + 0.3), Math.floor(q.y - q.r + 0.3), Math.ceil(q.x + q.r - 0.3), Math.ceil(q.y + q.r - 0.3)]), dato: {} });
  // ------------------------------------------------------------------ los rincones
  p.cofre(de(21, 10), 'cerrado', { id: 'com_cofre' }); [['com_cofre', 2, 0], ['com_cofre_herrado', 0, 2], ['com_cofre_herrado', 2, 0], ['cofre_noble', 2, 0]].forEach(([id, dx, dy], i) => p.cofre(q2([VUELTAS[i].rincon.p[0] + (dx as number), VUELTAS[i].rincon.p[1] + (dy as number)]), 'cerrado', { id: id as string }));
  p.cofre(de(182, 95), 'cerrado', { id: 'com_cofre_herrado', escondido: true }); p.cofre(de(197, 200), 'cerrado', { id: 'cofre_noble', escondido: true });
  // ------------------------------------------------------------------ quién anda. Los del templo son del barro y de la fronda; los de las vueltas contaron mal
  const esq = (q: readonly number[], n: number, r = 2.4, op: object = {}) => p.pelea(q2(q), [['esqueleto', n]], { r, hace: 'huesos', surge: 'huesos', vista: 6, ...op });
  p.pelea(de(50, 33), [['hombre_cienaga', 2]], { r: 1.6, surge: 'piso', vista: 7 });
  p.pelea(de(67, 41), [['hombre_cienaga', 4]], { r: 2.6, surge: 'piso', vista: 8 }); p.pelea(de(88, 38), [['diablillo', 5], ['brujo_diablillo', 1]], { r: 3.6, hace: 'reza' }); p.pelea(de(90, 25), [['hombre_cienaga', 3]], { r: 2.4, hace: 'quieto' }); esq(de(118, 55), 4); esq(de(125, 40), 3);
  p.pelea(de(72, 77), [['diablillo', 5]], { r: 2.6, surge: 'techo', vista: 8 }); p.pelea(de(78, 97), [['hombre_cienaga', 1], ['hombre_cienaga', 4]], { r: 3.4, calidad: 1 }); p.pelea(de(91, 91), [['diablillo', 3], ['brujo_diablillo', 1]], { r: 2.6, hace: 'fuego' }); esq(de(114, 114), 4); esq(de(92, 132), 3);
  p.pelea(de(128, 101), [['hombre_cienaga', 4]], { r: 2.8, surge: 'piso', vista: 8 }); p.pelea(de(146, 92), [['diablillo', 4], ['brujo_diablillo', 2]], { r: 3.4, hace: 'reza' }); esq(de(180, 118), 4); esq(de(193, 95), 2, 2); p.pelea(de(188, 88), [['esqueleto_arquero', 2]], { r: 2, hace: 'quieto' });
  p.pelea(de(133, 139), [['diablillo', 6]], { r: 3, surge: 'techo', vista: 8 }); p.pelea(de(146, 157), [['trol_pantano', 1], ['hombre_cienaga', 4]], { r: 4, calidad: 1, hace: 'come' }); esq(de(174, 181), 4); esq(de(150, 192), 3); p.pelea(de(137, 189), [['esqueleto_arquero', 2]], { r: 2, hace: 'quieto' });
  p.pelea(de(209, 149), [['hombre_cienaga', 1], ['hombre_cienaga', 6]], { r: 6, calidad: 2, hace: 'duerme', id: 'dormidos', nombre: N('El Que Hace de Puerta', 'He Who Serves as the Door') }); p.extra.cuerpos = ['esqueleto', 'vesperio'];
  return p;
}
