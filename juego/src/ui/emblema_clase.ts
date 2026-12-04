// El emblema de cada clase en su placa de crear héroe: pintado con el pintor de los íconos de habilidad (icono_pintor.ts,
// iconos_motivos.ts), sin fondo, para que asome tallado en el nicho de la placa. Hacha del berserker, cruz y escudo del
// templario, llama arcana, arco tenso de la cazadora, calavera del nigromante, puño del monje, garra y hoja del druida y el
// frasco de la alquimista. Se pinta una vez por tamaño (unos 2 a 4 ms) y se pega a puntos enteros del aparato.
import { Pintor, poli, trazo, curva, circ, caja, union } from './icono_pintor';
import * as M from './iconos_motivos';

type P = Pintor;
const RECETA: Record<string, (p: P) => void> = {
  berserker: (p) => {
    // el hacha de barba al sesgo, con la hoja ensangrentada
    p.con(17, 16, -0.55, 1, () => M.hacha(p, { hoja: 'acero', mango: 'madera' }));
    p.con(23, 9, 0.4, 0.32, () => M.gota(p, { m: 'sangre', b: 4 }));
  },
  templario: (p) => {
    // el escudo de lágrima con la cruz de oro
    p.con(16, 16, 0, 1.02, () => M.escudo(p, { campo: 'tela', borde: 'acero', emblema: (q) => q.dib(union(caja(0, -1, 3, 18, 0.4), caja(0, -4, 14, 3, 0.4)), { m: 'oro', b: 1.2 }) }));
  },
  arcanista: (p) => {
    // la llama arcana sobre la mano abierta, con motas que giran
    p.con(16, 22, 0, 0.62, () => M.mano(p, { m: 'piel', flaca: true }));
    p.con(16, 11, 0, 0.82, () => M.llama(p, { m: 'e_arcano', brillo: 1.3 }));
    for (const [x, y] of [[8, 8], [24, 12], [10, 17]] as [number, number][]) p.chispa(x, y, 'e_arcano');
  },
  cazadora: (p) => {
    // el arco tenso con la flecha montada, al sesgo
    p.con(15, 16, -0.75, 1, () => M.arco(p, { madera: 'madera', cuerda: true, tenso: true }));
    p.con(17, 15, -0.75 + Math.PI / 2, 0.9, () => M.flecha(p, { punta: 'acero', asta: 'madera', pluma: 'cuervo' }));
  },
  nigromante: (p) => {
    // la calavera con los ojos de alma verde y la grieta
    p.con(16, 15, 0, 1, () => M.calavera(p, { hueso: 'hueso', ojos: 'e_alma', grieta: true }));
  },
  monje: (p) => {
    // el puño vendado, con el viento que lo sigue
    p.con(16, 17, 0, 1.05, () => M.puno(p, { m: 'piel', nudillos: 'tela' }));
    p.dib(trazo(curva(3, 26, 6, 22, 4, 17), 0.6, 0.2), { m: 'e_viento', e: true, b: 0.8 });
    p.dib(trazo(curva(28, 26, 26, 21, 29, 16), 0.6, 0.2), { m: 'e_viento', e: true, b: 0.8 });
  },
  druida: (p) => {
    // la garra de la bestia sobre la hoja del roble
    p.dib(union(poli(16, 2, 23, 9, 26, 17, 22, 26, 16, 30, 10, 26, 6, 17, 9, 9)), { m: 'hoja', b: 3, trama: true });
    p.dib(trazo([16, 4, 16, 29], 0.45), { m: 'hoja', t: 1, sinBorde: true, sinSombra: true });
    for (const [y, s] of [[11, 1], [16, 1], [21, 1]] as [number, number][]) for (const sx of [-1, 1]) p.dib(trazo([16, y + 3, 16 + sx * 6 * s, y], 0.3), { m: 'hoja', t: 1, sinBorde: true, sinSombra: true });
    for (const dx of [-5, 0, 5]) p.dib(trazo(curva(16 + dx - 2, 5, 16 + dx + 1, 14, 16 + dx - 1, 25), 0.9, 0.25), { m: 'e_veneno', e: true, b: 0.9, brillo: 0.6 });
  },
  alquimista: (p) => {
    // el frasco de la mezcla, con su vapor
    p.con(16, 17, 0, 1, () => M.frasco(p, { liquido: 'e_veneno', nivel: -2, brillo: 1.2 }));
    p.dib(circ(19, 4, 1.4), { m: 'e_veneno', e: true, b: 1.4 }); p.dib(circ(14, 2, 0.9), { m: 'e_veneno', e: true, b: 0.9 });
  },
};

const cache = new Map<string, HTMLCanvasElement>();
/** El emblema de la clase a s × s puntos del aparato, sin fondo (lienzo listo para pegar). */
export function emblemaClase(clase: string, s: number): HTMLCanvasElement {
  const T = Math.max(12, Math.min(64, Math.round(s))), k = clase + '|' + T;
  let c = cache.get(k); if (c) return c;
  const p = new Pintor(T, 'fisico', 7);
  (RECETA[clase] ?? RECETA.berserker)(p);
  const d = p.final({ clase, soloGlifo: true });
  c = document.createElement('canvas'); c.width = c.height = T;
  c.getContext('2d')!.putImageData(new ImageData(d as any, T, T), 0, 0);
  cache.set(k, c); return c;
}
/** La calavera de la dificultad (encendida: hueso con los ojos de brasa; apagada: ceniza hundida), a s × s puntos del aparato. */
export function calaveraDificultad(on: boolean, s: number): HTMLCanvasElement {
  const T = Math.max(10, Math.min(48, Math.round(s))), k = 'dif|' + (on ? 1 : 0) + '|' + T;
  let c = cache.get(k); if (c) return c;
  const p = new Pintor(T, 'fisico', 3);
  p.con(16, 16, 0, 1.15, () => M.calavera(p, { hueso: on ? 'hueso' : 'ceniza', ojos: on ? 'e_fuego' : undefined }));
  const d = p.final({ soloGlifo: true });
  if (!on) for (let i = 0; i < d.length; i += 4) { d[i] *= 0.45; d[i + 1] *= 0.42; d[i + 2] *= 0.4; }
  c = document.createElement('canvas'); c.width = c.height = T;
  c.getContext('2d')!.putImageData(new ImageData(d as any, T, T), 0, 0);
  cache.set(k, c); return c;
}
