// El Palacio Ahogado: una boda que no termina. Lo que falta en el cuarto está en el reflejo, y está de verdad para el que no rompe el agua: esa es la ley, y de ahí salen las puertas, el puente, la copa, los invitados y ella (palacio_forma.ts, con todas las medidas).
// Quién está abajo, en palacio_fiesta.ts; lo que pasa, en guion_palacio.ts y palacio_novia.ts; el reflejo, en espejismo3d.ts; lo que se ve en gris, en palacio_gris.ts (vestido, palacio_obras.ts); la ficha para quien lo vista, en notas/acto3_3d.md.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { capasCon } from '../temas3d';
import { ALTAR, BULTOS, cierra, COFRES, COPA, H, LUGARES, MENTIRA, palacio, PASOS, SITIOS, SILLA_SOLA, SILLAS, W, ce, type R4 } from '../palacio_forma';
import { GRUPOS } from '../palacio_fiesta';
import { anotaPalacio, sobre } from '../guion_palacio';
import { BORDE, MURO, PISO, Plano, VANO } from './plano';

/** En gris, con lo que ya había: losa en las salas, laja en la cocina y en los cuartos chicos, musgo en el jardín. Arriba es de noche y está frío: la luna entra por los techos que faltan. Lo único cálido es lo de abajo. */
export const TEMA: Tema3D = { forma: 'roca', capas: capasCon({ 0: 'losa_cripta', 1: 'barro_rojo', 3: 'musgo_sombra', 4: 'toba_piso', 6: 'cascajo', 7: 'roca_cueva' }), pisos: [[[0, 1], [3, 0.25, 1]], [[4, 1], [0, 0.4, 1]], [[3, 1], [0, 0.5, 1]], [[0, 1], [4, 0.5, 1]], [[4, 1], [3, 0.5, 1]]], sube: 9, hondo: 1.6, deshace: 0.2, charcos: 0, libro: 'selva', mojado: 0.35,
  amb: (A) => { A.lunaD.set(-0.34, 0.86, 0.38).normalize(); A.lunaC.setRGB(0.62, 0.92, 1.08); A.cielo.setRGB(0.2, 0.3, 0.34); A.suelo.setRGB(0.07, 0.09, 0.09); A.relleno.setRGB(0.36, 0.48, 0.5); A.niebla.den = 0.004; A.niebla.alto = 3; A.niebla.ruido = 0.5; A.niebla.c.setRGB(0.014, 0.026, 0.03); A.niebla.luna = 0.1; A.vin = 0.5; A.espejo = 0; A.bajo.set(-1.2, -3, 0); } };
/** En obra: solo con `__acto3`. Quien lo vista lo quita. */ export const gris = true;

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a3_hundida2', '', semilla, { W, H }), C = palacio(); anotaPalacio(); p.extra.sobre = sobre; p.extra.palacio = C; p.extra.gris = true; p.extra.sube = () => 0; p.extra.parejo = 0.34; p.extra.vano = { hondo: 2.4, negro: [0.05, 0.9], liso: 1 }; p.extra.agujas = 0;
  for (let i = 0; i < W * H; i++) { p.cel[i] = [VANO, PISO, MURO, VANO, 0, BORDE][C.cel[i]]; p.mat[i] = C.mat[i]; if (C.puente[i]) p.tabla[i] = 1; } p.extra.altura = (x: number, y: number) => C.alto[y * W + x];
  for (const [n, q] of Object.entries(SITIOS)) p.punto(n, q[0], q[1]);
  // ------------------------------------------------------------------ por dónde se llega y se sale: la calle está arriba, y el palacio se hundió con todo
  p.punto('1', 137, 57).salida('a3_hundida1', '1', 'sube', [0, 1], 5); for (const e of ['arriba', 'abajo', 'portal', 'centro']) p.entrada(e, [137, 60]);
  p.jefe = { cx: 73, cy: 23, r: 20 }; /* (el guion la sienta en su trono) */ p.extra.despierta = 1; p.extra.miraJefe = [0, 1]; p.extra.radioJefe = 1; p.extra.visteJefe = 'aparecida';
  for (const l of LUGARES) p.lugar(l.p, l.r, l.n, l.arriba, l.que);
  // ------------------------------------------------------------------ lo que hace algo
  const celdas = (r: R4) => { const L: number[] = []; for (let y = r[1]; y < r[3]; y++) for (let x = r[0]; x < r[2]; x++) L.push(ce(x, y)); return L; };
  p.mec('pa_palacio', [86, 30], { id: 'palacio' }); for (const q of PASOS) if (q.que === 'reflejo' || q.que === 'reja') { const r = cierra(q); p.mec('pa_puerta', [Math.floor((r[0] + r[2]) / 2), Math.floor((r[1] + r[3]) / 2)], { id: q.id, celdas: celdas(r) }); }
  p.mec('pa_copa', [Math.floor(COPA.x), Math.floor(COPA.y)], { id: 'copa' }); p.mec('pa_habla', [Math.floor(ALTAR.x), Math.floor(ALTAR.y)], { id: 'habla' });
  // ------------------------------------------------------------------ los rincones. (Los dos escondidos: no contárselo a Rick)
  for (const q of COFRES) p.cofre(q.p, 'cerrado', { id: q.id, escondido: !!q.escondido }); p.mec('pa_silla', [Math.floor(SILLAS[SILLA_SOLA].x), Math.floor(SILLAS[SILLA_SOLA].y)], { id: 'silla' });
  // ------------------------------------------------------------------ quién anda: los del agua y los de arriba
  GRUPOS.forEach((q, k) => p.pelea(q.p, q.quien, { r: q.r ?? 3, ...q.op, g3: k } as any)); p.extra.cuerpos = ['ahogado', 'hombre_cienaga', 'cangrejo_cripta', 'aparecida', 'nahla', 'qadir', 'al1_viuda', 'al2_tejedora', 'al2_aguadora', 'al2_mercader', 'al1_abuelo', 'al2_camellero', 'vesperio'];
  void BULTOS; void MENTIRA; return p;
}
