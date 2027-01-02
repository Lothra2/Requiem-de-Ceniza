// El Vientre de la Madre: lo que matas, ella lo vuelve a parir, y te espera abajo (vientre_forma.ts, con la ley entera y todas las medidas). La piedra se vuelve carne a medida que se baja y no hay una línea donde empiece.
// Lo que pasa está en guion_vientre.ts; lo que se ve en gris, en vientre_gris.ts; la ficha para quien lo vista, en notas/acto3_3d.md. La pelea es la de siempre (juego/jefe_madre.ts).
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { adentroDe, capasCon } from '../temas3d';
import { CAMINOS, ce, cuarto, CUARTOS, H, HIJOS, LLEGA, LLEGADA, MADRE, queEs, RUEDO, TELAS, vientre, W, type P2 } from '../vientre_forma';
import { anotaVientre } from '../guion_vientre'; import { aire, enGris } from '../templo_luz';
import { Plano } from './plano';

/** En gris: la losa de arriba y el barro rojo, cada vez más, y al final con hebras claras, como la carne. Sin luna: lo que alumbra es de ella. */
const GRIS: Tema3D = { forma: 'roca', capas: capasCon({ 0: 'losa_cripta', 1: 'barro_rojo', 3: 'seda', 4: 'tierra_cueva', 6: 'cascajo', 7: 'roca_cueva' }), pisos: [[[0, 1], [6, 0.3, 1]], [[0, 1], [1, 0.62, 1]], [[1, 1], [0, 0.5, 1]], [[1, 1], [4, 0.4, 1]], [[1, 1], [3, 0.3, 1]]], sube: 8, hondo: 5, deshace: 2.2, charcos: 0.2, libro: 'cripta', mojado: 0.8,
  amb: (A) => { adentroDe(A, { luna: 0.3, c: [1, 0.74, 0.62], cielo: 1.15, niebla: 0.008, nc: [0.05, 0.018, 0.016], exp: 1.5 }); A.vin = 0.7; A.espejo = 0.14; A.bajo.set(-22, -36, 0); } };
/** Vestida: el piso y la roca los pinta templo_glsl.ts (losas que se hunden en el mismo barro del cuerpo de ella) y la luz la compone templo_luz.ts. */
const VESTIDA: Tema3D = { ...GRIS, pisos: [[[0, 1]], [[0, 1]], [[0, 1]], [[0, 1]], [[0, 1]]], charcos: 0, mojado: 0.7, amb: (A) => aire(A, true) };
export const TEMA: Tema3D = enGris() ? GRIS : VESTIDA;
/** En obra: solo con `__acto3`. Quien lo vista lo quita. */ export const gris = true;
const N = (es: string, en: string): [string, string] => [es, en], q2 = (p: readonly number[]): P2 => [Math.floor(p[0]), Math.floor(p[1])];

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a3_templo2', '', semilla, { W, H }), C = vientre(); anotaVientre(); p.extra.gris = true; p.extra.parejo = 0.4; p.extra.terrazas = 7;
  for (let i = 0; i < W * H; i++) { p.cel[i] = C.cel[i]; p.mat[i] = C.mat[i]; } p.extra.altura = (x: number, y: number) => C.alto[y * W + x];
  p.punto('1', ...q2(LLEGA)).salida('a3_templo1', '1', 'sube', [1, 0], 6); for (const e of ['arriba', 'portal', 'centro']) p.entrada(e, q2(LLEGADA)); CUARTOS.forEach((q, i) => p.punto(String.fromCharCode(65 + i), ...q2(q.c)));
  p.jefe = { cx: Math.floor(MADRE[0]), cy: Math.floor(MADRE[1]), r: RUEDO }; p.extra.despierta = 17; p.extra.miraJefe = [0, 1]; p.extra.radioJefe = 3.2; p.extra.jefeSolo = true; p.extra.visteJefe = (globalThis as any).__madrePrestada ? 'trol_pantano' : 'madre_cienaga';
  // ------------------------------------------------------------------ los lugares
  const en = (id: string) => q2(cuarto(id).c), canal = CAMINOS.find((q) => q.id === 'canal')!.P[3];
  p.lugar(en('garganta'), 9, N('La Bajada Tibia', 'The Warm Descent'), N('La piedra suda. Más abajo ya no es de piedra.', 'The stone sweats. Further down it is no longer stone.'), 'hito').lugar(en('primero'), 11, N('El Primero', 'The Firstborn'), N('Está atado a la pared, como estuvimos todos.', 'He is tied to the wall, as all of us once were.'), 'hito')
    .lugar(en('dormidos'), 14, N('Los Que No Quisieron Salir', 'Those Who Would Not Come Out'), N('Duermen de lado, con las rodillas en el pecho.', 'They sleep on their sides, knees to their chests.'), 'hito').lugar(en('cordones'), 15, N('Los Cordones', 'The Cords'), N('Cada cordón mide lo que ella quiso que midiera.', 'Each cord is as long as she wanted it to be.'), 'hito')
    .lugar(q2(canal), 7, N('El Paso Angosto', 'The Narrow Way'), N('Aprieta, suelta, aprieta. Hacia abajo cuesta menos.', 'It squeezes, lets go, squeezes. Going down is easier.'), 'hito').lugar(en('sala'), 21, N('El Fondo', 'The Bottom'), undefined, 'hito')
    .lugar(en('cuna'), 6, N('La Cuna de Barro', 'The Mud Cradle'), N('Tiene el hueco de uno que ya se fue. El barro guardó la forma.', 'It holds the hollow of one who has left. The mud kept the shape.'), 'desvio').lugar(en('panal'), 6, N('El Panal', 'The Comb'), N('Bolsas vacías, abiertas desde adentro. Cuarenta.', 'Empty sacs, opened from the inside. Forty of them.'), 'desvio');
  // (los dos escondidos: no contárselo a Rick. Uno está al final de un cordón que no ata a nadie; al otro se entra por donde ellos salen)
  p.lugar(en('nadie'), 5, N('El Cordón de Nadie', 'No One\'s Cord'), N('No ata a ninguno. Está cortado con los dientes.', 'It is tied to no one. It was bitten through.'), 'desvio').lugar(en('adentro'), 5, N('Del Otro Lado', 'The Other Side'), N('Desde aquí se oye lo que oyen ellos antes de salir. Es tu respiración.', 'From in here you hear what they hear before they come out. It is your breathing.'), 'desvio');
  p.extra.mapaTinte = (x: number, y: number): [number, number, number] | null => { const i = ce(x, y); if (!C.que[i]) return null; const s = C.carne[i]; return [1.15 + 0.5 * s, 1.1 - 0.56 * s, 0.95 - 0.5 * s]; };
  // ------------------------------------------------------------------ lo que hace algo
  p.mec('vi_vientre', 'A', { id: 'vientre' }); for (const t of TELAS) { const L: number[] = []; for (let y = Math.floor(t.c[1] - t.r - 1); y <= t.c[1] + t.r + 1; y++) for (let x = Math.floor(t.c[0] - t.r - 2); x <= t.c[0] + t.r + 2; x++) { const q = queEs(x, y); if (q >= 20 && CAMINOS[q - 20].id === (t.id === 'cordon' ? 'a_nadie' : 'a_adentro') && Math.abs(y + 0.5 - t.c[1]) < 1.4) L.push(ce(x, y)); } p.mec('vi_tela', q2(t.c), { id: t.id, celdas: L, dato: { cada: 1 } }); }
  const cof = (id: string, tipo: string, dx: number, dy: number, op: object = {}) => p.cofre(q2([cuarto(id).c[0] + dx, cuarto(id).c[1] + dy]), 'cerrado', { id: tipo, ...op }); cof('cuna', 'com_cofre_herrado', -2, 0); cof('panal', 'cofre_noble', 2, 0); cof('nadie', 'cofre_noble', 0, 1, { escondido: true }); cof('adentro', 'com_cofre_herrado', -2, 0, { escondido: true });
  // ------------------------------------------------------------------ los hijos, uno por uno: cada cual tiene su cordón
  for (const q of HIJOS) p.pelea(q2(q.p), [[q.cuerpo, 1]], { r: 0.3, hace: q.que === 'duerme' ? 'duerme' : 'quieto', solo: true, id: q.id } as any);
  p.extra.cuerpos = ['hombre_cienaga', 'diablillo', 'trol_pantano']; return p;
}
