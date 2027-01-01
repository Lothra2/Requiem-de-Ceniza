// Lo que suena y salta con los cuerpos de la Selva (gestos_selva: "cuerpo momento", como gestos_de.ts) y lo que pasa alrededor del Grande antes de que se le vea: el piso late con cada pisada y se sueltan hojas de arriba.
// Los cuatro cuerpos: cazacabezas.py, jabali_demonio.py y diablillos.py (herramientas/acto3d/cuerpos). `__selvaPrestada` vuelve a los de antes (actores.ts), `__sinTemblorGrande` apaga el temblor.
import type { Actor, Suceso } from './actores';
import type { Gestos3D } from './gestos3d';
import type { Mundo3D } from './escena3d';
import type { Juego, Ent } from '../juego/mundo';
import { calidad } from './luz';
import { NUBE } from './volumen';
import { DE } from './solidos';

type Hace = (g: Gestos3D, s: Suceso, a: Actor) => void; type V3 = [number, number, number];
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), KM = () => (calidad.movil ? 0.5 : calidad.tope ? 1.6 : 1), TIERRA: V3 = [0.16, 0.05, 0.022], HOJA: V3 = [0.2, 0.15, 0.05], LODO: V3 = [0.5, 0.42, 0.3], BRASA: V3 = [6, 2.2, 0.5];
const y = (...L: Hace[]): Hace => (g, s, a) => { for (const f of L) f(g, s, a); }, son = (id: string, vol: number, tono = 1, va = 0.06): Hace => (g, s) => g.son(id, s.x, s.z, vol, tono * rnd(1 - va, 1 + va));
const donde = (a: Actor, h: string, f = 0, sube = 0) => { const p = a.c.md.ix.has(h) ? a.c.hueso(h) : { x: a.x, y: a.y + 1, z: a.z }; return { x: p.x + Math.sin(a.giro) * f, y: p.y + sube, z: p.z + Math.cos(a.giro) * f }; };
const polvo = (h: string, r: number, n = 2, f = 0): Hace => (g, _s, a) => { const k = a.c.talla, p = donde(a, h, f * k), yy = g.M.altura(p.x, p.z); for (let i = 0; i < Math.ceil(n * KM()); i++) g.M.poder.nubes.echa({ x: p.x + rnd(-r, r) * 0.6 * k, y: yy + 0.2, z: p.z + rnd(-r, r) * 0.6 * k, r: r * k * rnd(0.45, 0.75), dur: rnd(0.6, 1.1), cl: NUBE.polvo, k: 0.45, crece: 1.1, vy: 0.6 }); };
/** Motas que saltan de un hueso: tierra, hojas secas, barro del pecho, brasas. `atras`: hacia dónde (1 adelante, -1 atrás). */
const salta = (h: string, n: number, c: V3, fu = 1, atras = 0, ta = 0.026, gr = 12, dur = 0.8): Hace => (g, _s, a) => { const p = donde(a, h), sx = Math.sin(a.giro), cz = Math.cos(a.giro); for (let i = 0, N = Math.ceil(n * KM()); i < N; i++) { const b = R() * 6.283, v = rnd(0.2, 1) * fu; g.M.motas.echa({ x: p.x, y: p.y, z: p.z, vx: Math.cos(b) * v + sx * atras * rnd(0.6, 2.4), vy: rnd(0.5, 2.2) * fu, vz: Math.sin(b) * v + cz * atras * rnd(0.6, 2.4), dur: rnd(0.5, 1) * dur, r: c[0], g: c[1], b: c[2], ta: ta * rnd(0.7, 1.3), gr, roce: 0.5, rebota: 0.15 }); } };
const hojas = (n: number, r: number): Hace => (g, s, a) => { const k = a.c.talla; for (let i = 0, N = Math.ceil(n * KM()); i < N; i++) { const b = R() * 6.283, d = rnd(0.1, r) * k; g.M.motas.echa({ x: s.x + Math.cos(b) * d, y: s.y + rnd(0.1, 0.6), z: s.z + Math.sin(b) * d, vx: Math.cos(b) * rnd(0.4, 2), vy: rnd(1, 3.4), vz: Math.sin(b) * rnd(0.4, 2), dur: rnd(0.9, 1.8), r: HOJA[0] * rnd(0.6, 1.5), g: HOJA[1] * rnd(0.6, 1.6), b: HOJA[2], ta: rnd(0.035, 0.07), gr: 3.4, roce: 1.7, rebota: 0 }); } };
const tiembla = (k: number): Hace => (g, s, a) => { const j = g.juego; if (!j) return; const d = Math.hypot(s.x - j.heroe.x, s.z - j.heroe.y); j.sacudida = Math.max(j.sacudida, k * a.c.talla * Math.max(0, 1 - d / 16)); };
const vaho = (h: string, f: number, n = 2): Hace => (g, _s, a) => { const k = a.c.talla, p = donde(a, h, f * k); for (let i = 0; i < n; i++) g.M.poder.nubes.echa({ x: p.x, y: p.y, z: p.z, r: 0.2 * k, dur: 0.7, cl: NUBE.polvo, k: 0.35, crece: 1.5, vx: Math.sin(a.giro) * 1.6 + rnd(-0.5, 0.5), vz: Math.cos(a.giro) * 1.6 + rnd(-0.5, 0.5), vy: 0.1 } as any); };
// el toque de «un hombre» en el pecho, con las mismas dos voces de los tambores (guion_selva.ts): corto, corto, corto, largo
const corto = y(son('jefe_tambor', 0.3, 1.9, 0.02), son('golpe_carne', 0.1, 0.75), salta('spine_03', 5, LODO, 0.9, 0.6, 0.018)), largo = y(son('jefe_tambor', 0.46, 0.72, 0.02), son('golpe_carne', 0.14, 0.55), salta('spine_03', 11, LODO, 1.3, 0.8, 0.02)), hoza = y(salta('quijada', 12, TIERRA, 1.5, 0.8), salta('quijada', 4, HOJA, 1.2, 0.5, 0.05, 5), son('grunido', 0.1, 1.25), polvo('quijada', 0.3, 1)), escarba = y(salta('dedos_dr', 14, TIERRA, 1.4, -1.6, 0.034), salta('dedos_dr', 5, HOJA, 1.3, -1, 0.05, 5), son('paso', 0.34, 0.7)), sona = y(son('rio_huesos', 0.14, 1.9, 0.1), salta('luz_sonajero', 7, BRASA, 0.9, 0, 0.016, 2.4, 1.2)), pisoton = y(son('paso', 0.3, 0.8), polvo('pelvis', 0.4, 2), hojas(7, 0.8));
export const GESTOS_SELVA: Record<string, Hace> = {
  'cazacabezas pecho': corto, 'cazacabezas pecho_2': corto, 'cazacabezas pecho_3': corto, 'cazacabezas pecho_4': largo, 'cazacabezas asoma': y(hojas(8, 0.9), son('paso', 0.12, 1.6)), 'cazacabezas sale': hojas(10, 1.1), 'cazacabezas saca': son('cambio_arma', 0.1, 1.35), 'cazacabezas planta': son('madera', 0.12, 0.8), 'cazacabezas amaga': son('paso', 0.24, 0.9), 'cazacabezas grita': hojas(5, 0.6),
  'cazacabezas sopla': y(son('virote', 0.2, 1.9), (g, _s, a) => { const k = a.c.talla, p = donde(a, 'arma_r', 2.5 * k); g.M.poder.nubes.echa({ x: p.x, y: p.y, z: p.z, r: 0.13 * k, dur: 0.4, cl: NUBE.polvo, k: 0.5, crece: 1.6, vx: Math.sin(a.giro) * 2, vz: Math.cos(a.giro) * 2 } as any); }),
  'jabali_demonio sacude': y(salta('lomo_3', 16, HOJA, 2, 0, 0.05, 5), salta('lomo_2', 12, TIERRA, 1.8), son('cambio_arma', 0.12, 0.5)), 'jabali_demonio bufa': y(vaho('cabeza', 1.5, 3), son('grunido', 0.34, 0.85)), 'jabali_demonio hoza': hoza, 'jabali_demonio hoza_2': hoza, 'jabali_demonio hoza_3': hoza, 'jabali_demonio escarba': escarba, 'jabali_demonio escarba_2': escarba, 'jabali_demonio frena': y(polvo('pata_dl_4', 0.5, 3), salta('dedos_dl', 14, TIERRA, 1.5, 1.4, 0.034)),
  'jabali_demonio rodillas': y(polvo('cabeza', 0.5, 2), salta('quijada', 12, TIERRA, 1.3, 1.5), tiembla(0.05)), 'jabali_demonio cae': y(polvo('lomo_3', 0.9, 5), hojas(16, 1.6), son('objeto_cae', 0.3, 0.45), tiembla(0.14)),
  'diablillo chilla': son('chillido', 0.24, 1.5, 0.12), 'diablillo nalgada': son('golpe_carne', 0.2, 1.9), 'diablillo nalgada_2': son('golpe_carne', 0.24, 2.1), 'diablillo rie': son('chillido', 0.1, 2.1, 0.2), 'diablillo rompe': y(hojas(14, 0.7), son('paso', 0.2, 1.5)), 'diablillo cae': y(hojas(6, 0.5), son('paso', 0.18, 1.4)),
  'brujo_diablillo suena': sona, 'brujo_diablillo chilla': son('chillido', 0.2, 1.1, 0.1), 'brujo_diablillo pisa': y(pisoton, sona), 'brujo_diablillo pisa_2': y(pisoton, sona), 'brujo_diablillo pisa_3': y(pisoton, sona), 'brujo_diablillo llama': y(son('llamada', 0.34, 1.3), salta('luz_sonajero', 26, BRASA, 2.2, 0, 0.02, 1.6, 1.7)), 'brujo_diablillo rompe': y(hojas(14, 0.7), son('paso', 0.2, 1.3)), 'brujo_diablillo cae': hojas(6, 0.5), 'brujo_diablillo escarba': salta('hand_l', 6, TIERRA, 0.8),
};

/** El Grande dormido es una loma con musgo. Al despertar se levanta, y eso toma su tiempo: mientras, no anda ni pega. Devuelve si se está levantando. */
export function levantaGrande(q: Ent): boolean {
  const o = q as any; if (o.surgiendo > 0) return true; if (o.muerto) return false; if (o.estado === 'dormido') { if (q.acc === 'quieto') o.echado3d = o.tumbado = true; return false; }
  if (!o.tumbado) return false; o.tumbado = false; o.surgiendo = o.surgeT = 1.25; o.nace3d = 'echado_sale'; q.acc = 'quieto'; return true;
}
let tPisa = 0;
/** El Grande se anuncia: cuando anda cerca, cada pisada suya se siente y sacude hojas de las copas alrededor del que juega, más cuanto más cerca. Con él a la vista, queda solo el temblor. */
export function grandeAnda(M: Mundo3D, q: Ent, j: Juego, dt: number): void {
  if ((globalThis as any).__sinTemblorGrande || (q as any).muerto || q.acc === 'quieto' || q.acc === 'herido') { tPisa = 0.2; return; } const h = j.heroe, d = Math.hypot(q.x - h.x, q.y - h.y); if (d > 46 || (tPisa -= dt) > 0) return;
  const corre = (q.acc as string) === 'correr' || !!(q as any).man, k = (1 - d / 46) ** 1.5; tPisa = corre ? 0.27 : 0.44; j.sacudida = Math.max(j.sacudida, 0.16 * k); const y0 = M.altura(h.x, h.y);
  if (d > 9) for (let i = 0, n = Math.ceil(7 * k * KM()); i < n; i++) { const a = R() * 6.283, r = rnd(1, 9); M.motas.echa({ x: h.x + Math.cos(a) * r, y: y0 + rnd(5, 8.5), z: h.y + Math.sin(a) * r, vx: rnd(-0.7, 0.7), vy: rnd(-1.2, 0), vz: rnd(-0.7, 0.7), dur: rnd(1.8, 3.2), r: HOJA[0] * rnd(0.5, 1.3), g: HOJA[1] * rnd(0.8, 2.2), b: HOJA[2], ta: rnd(0.04, 0.08), gr: 1.5, roce: 1.4, rebota: 0 }); }
}
void DE;
export { y as junto, son, salta, polvo, tiembla, vaho, donde }; // (los usa también cuerpos_tanda2.ts)
