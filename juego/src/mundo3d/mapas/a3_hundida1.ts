// La Ciudad Hundida, las Calles: la ciudad se hunde otra vez. A cada uno lo paró una cosa, y la cosa sigue ahí: esa es la ley, y de ahí sale el mapa entero (hundida_forma.ts). La noche que se repite está en hundida_noche.ts, lo que pasa en guion_hundida.ts,
// quién anda en hundida_puesto.ts, y la ficha para quien la vista en notas/acto3_3d.md.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { capasCon } from '../temas3d';
import { BOCA, celdas, CIERRAN, ciudad, COSAS, H, HONDO, PUERTA, QUE, SITIOS, TAMBORCITOS, TOLDOS, W } from '../hundida_forma';
import { COFRES, LUGARES, PELEAS } from '../hundida_puesto';
import { anotaHundida, sobre } from '../guion_hundida';
import { aire, enGris } from '../hundida_luz';
import { BORDE, Plano, PISO, VACIO } from './plano';

const GRIS = enGris();
/** Vestida: losa en las calles, laja en la calzada y el atrio, empedrado en el mercado y tierra de río donde vivían los del río. En gris, con lo que ya había: losa en las calles, sillar en la calzada, barro donde vivían los del río. Es de noche: la luna por detrás de las casas, y lo demás lo ponen las ventanas. */
export const TEMA: Tema3D = { forma: 'roca', capas: capasCon(GRIS ? { 0: 'losa_cripta', 1: 'barro_rojo', 3: 'musgo_sombra', 4: 'toba_piso', 6: 'cascajo', 7: 'roca_cueva' } : { 0: 'losa_cripta', 1: 'tierra', 2: 'empedrado', 3: 'musgo_sombra', 5: 'lajas', 6: 'cascajo', 7: 'roca_cueva' }), pisos: GRIS ? [[[0, 1], [3, 0.5, 1]], [[1, 1], [3, 0.35, 1]], [[4, 1], [0, 0.5, 1]], [[1, 1], [6, 0.4, 1]], [[6, 1], [0, 0.6, 1]]] : [[[0, 1], [3, 0.3, 1]], [[1, 1], [6, 0.2, 1]], [[5, 1], [0, 0.25, 1]], [[1, 1], [6, 0.4, 1]], [[6, 1], [0, 0.6, 1]], [[2, 1], [5, 0.2, 1]]], sube: 9, hondo: 6, deshace: 1, charcos: 0.4, libro: 'selva', mojado: 0.85,
  amb: (A) => { if (!enGris()) { aire(A); return; } A.lunaD.set(0.42, 0.82, -0.3).normalize(); A.lunaC.setRGB(0.86, 1.1, 1.34); A.cielo.setRGB(0.27, 0.36, 0.44); A.suelo.setRGB(0.09, 0.1, 0.1); A.relleno.setRGB(0.5, 0.6, 0.66); A.niebla.den = 0.006; A.niebla.alto = 5; A.niebla.ruido = 0.5; A.niebla.c.setRGB(0.02, 0.034, 0.044); A.niebla.luna = 0.16; A.vin = 0.5; A.espejo = 0.5; } };
/** En obra: solo con `__acto3`. Quien la vista lo quita. */ export const gris = true;

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a3_hundida1', '', semilla, { W, H }), C = ciudad(); anotaHundida(); p.extra.sobre = sobre; p.extra.ciudad = C;
  for (let i = 0; i < W * H; i++) { p.cel[i] = !C.pisa[i] ? VACIO : C.que[i] === QUE.macizo || C.que[i] === QUE.tapia ? BORDE : PISO; p.mat[i] = !GRIS && C.mat[i] === 1 && i < W * 84 ? 5 : [0, 1, 2, 3, 4][C.mat[i]]; } p.extra.altura = (x: number, y: number) => C.suelo[y * W + x]; p.extra.sube = (x: number, y: number) => (y < 46 || x < 14 ? 1 : 0.5);
  for (const [n, q] of Object.entries(SITIOS)) p.punto(n, q.p[0], q.p[1]);
  // ------------------------------------------------------------------ por dónde se llega y se sale
  p.punto('1', BOCA[0], BOCA[1]).salida('a3_pantano', '1', 'sube', [1, 0], 5); p.punto('2', HONDO[0], HONDO[1]).salida('a3_hundida2', '2', 'baja', [0, 1], 6);
  p.entrada('arriba', [15, 204]).entrada('abajo', [77, 39]).entrada('portal', [PUERTA[0] - 4, PUERTA[1]]).entrada('centro', [PUERTA[0] - 4, PUERTA[1]]); p.viaje([PUERTA[0] - 7, PUERTA[1] - 1]);
  for (const l of LUGARES) p.lugar([l.p[0], l.p[1]], l.r, l.n, l.d, l.que);
  // ------------------------------------------------------------------ lo que hace algo
  p.mec('hu_noche', [TAMBORCITOS[0].x | 0, TAMBORCITOS[0].y | 0], { id: 'noche' }); for (const q of CIERRAN) p.mec('hu_puerta', [q.r[0], q.r[1]], { id: q.id, celdas: celdas(q.r) });
  const toca = (tipo: string, x: number, y: number, mas: object = {}) => p.mec(tipo, [Math.floor(x), Math.floor(y)], { id: tipo + '_' + Math.round(x) + '_' + Math.round(y), dato: { x, y, ...mas } });
  toca('hu_cuerda', COSAS.cuerda.x, COSAS.cuerda.y); toca('hu_afuera', COSAS.afuera.x, COSAS.afuera.y); toca('hu_tranca', COSAS.tranca.x, COSAS.tranca.y); toca('hu_argollas', COSAS.argollas.x, COSAS.argollas.y); toca('hu_llave', COSAS.llave.x, COSAS.llave.y); toca('hu_cerradura', COSAS.cerradura.x, COSAS.cerradura.y); toca('hu_palma', COSAS.palma.x, COSAS.palma.y); toca('hu_cuero', COSAS.otro.x, COSAS.otro.y); toca('hu_porton', 77, 45.2);
  for (const q of TAMBORCITOS) toca('hu_chico', q.x, q.y); for (const q of TOLDOS) toca('hu_toldo', q.L[0][0], q.L[0][1], { L: q.L });
  // ------------------------------------------------------------------ los cofres: los de la calle premian al que baja, los de arriba al que volvió con el agua, y los que deja cada uno (`de`) aparecen cuando por fin pasa
  const dejan: { o: unknown; de: string }[] = []; for (const q of COFRES) { const o = p.cofre([q.x, q.y], 'cerrado', { id: q.id, escondido: q.escondido }); if (q.de) dejan.push({ o, de: q.de }); } p.mec('hu_deja', [77, 211], { id: 'deja', dato: dejan });
  // (los dos secretos: no contárselo a Rick)
  toca('hu_trampilla', 196.5, 163.5, { cofre: p.cofre([202, 162], 'cerrado', { id: 'com_cofre_herrado', escondido: true }) }); p.mec('hu_velo', [54, 54], { id: 'velo', dato: { cofre: p.cofre([46, 52], 'cerrado', { id: 'cofre_noble', escondido: true }) } });
  // ------------------------------------------------------------------ quién anda
  for (const q of PELEAS) p.pelea([q.x, q.y], q.quien, { r: 3, ...q.op }); p.extra.cuerpos = ['ahogado', 'hombre_cienaga', 'cangrejo_cripta', 'diablillo', 'brujo_diablillo', 'murcielago_gigante'];
  return p;
}
