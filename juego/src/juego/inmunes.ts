// Inmunidades (reglas de Diablo 2, 29 nov 2026). En Pesadilla e Infierno una parte de los monstruos es inmune a un elemento:
// resistencia de 100 o más, y ese daño no les hace nada. Más en Infierno y más entre los élites. En Normal no hay.
//
// Cómo se rompe (lo nuestro, no lo de Diablo): las maldiciones y el aura de sentencia del héroe bajan la resistencia a medias
// contra un inmune ("la Marca muerde, pero no entera lo que el pozo bendijo"), y el afijo nuevo «del Quiebre» la baja entera, a
// inmunes y no inmunes. Si con eso queda por debajo de 100, la inmunidad se quiebra: se ve (esquirlas del color del elemento,
// un crujido y «¡Quebrada!») y el daño entra con lo que le quede de resistencia. Cuando la maldición se va, se cierra sola.
//
// Nunca hay inmunes a lo físico ni a la sangre: el golpe del arma de cualquier clase siempre sirve. `__inmunesViejos` apaga todo.
import type { Elemento } from './tipos_objetos';
import { SUFIJOS } from '../datos/objetos_datos';
import { NOMBRE_STAT } from './objetos';
import { R } from '../nucleo/azar';
import { Sonido } from '../audio/sonido';
import { msg, type Juego, type Monstruo, type Heroe } from './mundo';

export const sinInmunes = () => !!(globalThis as any).__inmunesViejos;

/** Los elementos a los que se puede ser inmune, con su nombre y su color (el de los números de daño). */
export const ELEM_INMUNE: Elemento[] = ['fuego', 'frio', 'rayo', 'veneno', 'sombra', 'luz'];
export const NOMBRE_INMUNE: Record<string, [string, string]> = {
  fuego: ['Inmune al fuego', 'Immune to fire'], frio: ['Inmune al frío', 'Immune to cold'], rayo: ['Inmune al rayo', 'Immune to lightning'],
  veneno: ['Inmune al veneno', 'Immune to poison'], sombra: ['Inmune a la sombra', 'Immune to shadow'], luz: ['Inmune a la luz', 'Immune to holy'],
};
export const COLOR_INMUNE: Record<string, string> = { fuego: '#ff8030', frio: '#80c8ff', rayo: '#ffff90', veneno: '#80ff60', sombra: '#c070ff', luz: '#fff0b0' };

/** Qué parte sale inmune: [común, élite] por dificultad. Los jefes de acto nunca. */
// (30 nov 2026, flojo de contenido: medido con t1010 en Infierno, nivel 88, Selva, Glaciar y Llanuras, mismo dado con y sin
//  inmunes. Con 13 % y 34 % la arcanista de fuego y la nigromante de hueso mataban un 37 y un 46 % menos por minuto que sin
//  inmunes; con lo de ahora, -13 y -18 %, y ninguna clase baja más de un 12 % fuera de esas. Pesadilla baja a la par para que
//  Infierno siga teniendo más. `__inmunesInfiernoViejos` vuelve a los números y los pesos de antes)
const PROB: Record<number, [number, number]> = { 1: [0.04, 0.14], 2: [0.05, 0.17] };
const PROB_VIEJA: Record<number, [number, number]> = { 1: [0.07, 0.2], 2: [0.13, 0.34] };
const vjI = () => !!(globalThis as any).__inmunesInfiernoViejos;
const DOS_INFIERNO = () => ((globalThis as any).__inmunesInfiernoViejos ? 0.33 : 0.2);

// el afijo nuevo, que rompe inmunidades: en armas, orbes, varitas, báculos, cetros y amuletos, desde el nivel 38 del objeto
// (como los talismanes, se suma a la lista al importarse: objetos_datos no se toca)
let afijoPuesto = false;
export function ponerAfijoQuiebre() {
  if (afijoPuesto) return; afijoPuesto = true;
  if (!SUFIJOS.some((a) => a.id === 'del_quiebre')) {
    SUFIJOS.push({ id: 'del_quiebre', nombre: ['del Quiebre', 'of Breaking'], tipo: 'sufijo', nivel: 38, grupo: 'quiebra', donde: ['arma', 'orbe', 'libro', 'varita', 'baculo', 'cetro', 'amuleto'], stats: [{ stat: 'quiebra' as any, min: 6, max: 12 }], peso: 12 } as any);
    SUFIJOS.push({ id: 'del_cisma', nombre: ['del Cisma', 'of the Schism'], tipo: 'sufijo', nivel: 64, grupo: 'quiebra', donde: ['arma', 'orbe', 'libro', 'varita', 'baculo', 'cetro', 'amuleto'], stats: [{ stat: 'quiebra' as any, min: 13, max: 22 }], peso: 6 } as any);
  }
  NOMBRE_STAT.quiebra ??= ['Quiebra {v}% de la resistencia enemiga (también la de los inmunes)', 'Breaks {v}% of enemy resistance (immunes too)'];
}
ponerAfijoQuiebre();

/** Al poblar: a quién le toca ser inmune y a qué. Se elige por lo que el monstruo ya es (el de fuego al fuego, el helado al frío). */
export function asignarInmunidad(m: Monstruo, dif: number) {
  // (con `__inmunesViejos` se tira el mismo dado y no se pone nada: así el resto de la partida sale igual y t1010 compara lo mismo)
  if (dif < 1 || m.dueno || m.def.jefe) return;
  const p = ((globalThis as any).__inmunesInfiernoViejos ? PROB_VIEJA : PROB)[Math.min(2, dif)]; if (!p) return;
  const elite = m.calidad >= 1;
  if (R() > (elite ? p[1] : p[0])) return;
  // (la sombra, como la luz, sale la mitad: es el hueso del nigromante, que en Diablo 2 es magia y casi nadie la para)
  const pesos: Record<string, number> = {}; for (const e of ELEM_INMUNE) pesos[e] = e === 'luz' || (e === 'sombra' && !vjI()) ? 0.5 : 1;
  // (30 nov 2026: en Infierno los del frío del Glaciar salían casi todos inmunes al frío y la druida y la arcanista de frío perdían
  //  la mitad: lo propio de cada uno pesa menos, así se reparte; los mods del élite siguen mandando. `__inmunesInfiernoViejos`)
  const vj = !!(globalThis as any).__inmunesInfiernoViejos, kE = vj ? 4 : 1.5, kR = vj ? 3 : 1;
  if (m.def.elem && pesos[m.def.elem] !== undefined) pesos[m.def.elem] += kE;
  for (const [e, v] of Object.entries(m.def.res ?? {})) if (pesos[e] !== undefined && (v ?? 0) >= 40) pesos[e] += kR;
  // (los mods pesan menos que antes: el trío de campeones ardientes salía entero inmune al fuego y una clase de un solo elemento se
  //  quedaba un minuto pegándole con la varita)
  const kM = vj ? 5 : 2;
  if (m.mods.includes('ardiente')) pesos.fuego += kM; if (m.mods.includes('helado')) pesos.frio += kM; if (m.mods.includes('electrico')) pesos.rayo += kM;
  if (m.mods.includes('espectral')) pesos.sombra += 2;
  // (los comunes no salen inmunes a la sombra: con uno de cada cien la nigromante de hueso perdía un tercio de lo que mata,
  //  pegándole con la daga a uno que no se le moría; contra un élite inmune a la sombra le quedan sus muertos y la daga)
  if (!elite && !vjI()) pesos.sombra = 0;
  const tirar = (): Elemento => { let s = 0; for (const v of Object.values(pesos)) s += v; let q = R() * s; for (const [e, v] of Object.entries(pesos)) { q -= v; if (q <= 0) return e as Elemento; } return 'fuego'; };
  const lista: Elemento[] = [tirar()];
  // en Infierno un élite de cada cuatro trae dos (antes uno de cada tres)
  if (dif >= 2 && elite && R() < DOS_INFIERNO()) { pesos[lista[0]] = 0; lista.push(tirar()); }
  const vals = lista.map(() => (dif >= 2 ? 105 + Math.round(R() * 20) : 100 + Math.round(R() * 10)));
  if (sinInmunes()) return;
  lista.forEach((e, i) => { m.res[e] = Math.max(m.res[e] ?? 0, vals[i]); });
  (m as any).inmunes = lista;
}
export const inmunesDe = (m: Monstruo): Elemento[] => ((m as any).inmunes as Elemento[] | undefined) ?? [];

/** Lo que el héroe (y los suyos) le quitan de resistencia con lo que lleva: el afijo del Quiebre. */
export const quiebraDe = (h: Heroe | null) => (h ? Math.max(0, h.c.st?.quiebra ?? 0) : 0);

/**
 * La resistencia de un monstruo a un elemento en el momento de un golpe. Sin inmunidad es lo de siempre (la suya más la de la
 * maldición) menos el Quiebre. Con inmunidad, la maldición cuenta a medias. 100 o más: inmune (el daño no entra).
 */
export function resMonstruo(m: Monstruo, e: Elemento, h: Heroe | null): number {
  const base = m.res[e] ?? 0, mal = m.maldicion?.res ?? 0, q = quiebraDe(h);
  if (sinInmunes() || base < 100) return base + mal - q;
  return base + mal * 0.5 - q;
}

/** El golpe que no entró: «Inmune» que flota del color del elemento, uno por blanco cada 0,8 s. */
export function inmuneGolpe(j: Juego, m: Monstruo, e: Elemento) {
  const a = m as any; if (a.tInmune !== undefined && j.t - a.tInmune < 0.8) return; a.tInmune = j.t;
  j.numeros.push({ x: m.x, y: m.y, z: 58 * (m.escala ?? 1), txt: j.idi ? 'Immune' : 'Inmune', color: COLOR_INMUNE[e] ?? '#e0e0e0', t: 0 });
  if (R() < 0.5) Sonido.efecto('bloqueo', { vol: 0.25, tono: 1.4 });
  // la primera vez por elemento en la sesión, la pista: no es un error, es la regla (y cómo se le gana)
  const av: Set<string> = ((j as any).avisoInmune ??= new Set());
  if (!av.has(e) && j.heroe.d) { av.add(e); const n = NOMBRE_INMUNE[e]; if (n) msg(j, [`${n[0]}: con otro poder, con el golpe del arma o con una maldición que lo quiebre.`, `${n[1]}: use another skill, your weapon, or a curse that breaks it.`], COLOR_INMUNE[e]); }
}

/**
 * Cada cuadro: si una inmunidad quedó por debajo de 100 (por una maldición o por el Quiebre del héroe) se quiebra y se ve; si
 * vuelve a 100 o más, se cierra. Solo los que la tienen, y solo cerca del héroe.
 */
export function vigilarQuiebres(j: Juego, dt = 1 / 60) {
  if (sinInmunes()) return;
  const h = j.heroe;
  for (const m of j.monstruos) {
    const l = (m as any).inmunes as Elemento[] | undefined; if (!l || m.muerto) continue;
    if (Math.abs(m.x - h.x) + Math.abs(m.y - h.y) > 30) continue;
    const rotos: Record<string, boolean> = ((m as any).rotos ??= {});
    for (const e of l) {
      const roto = resMonstruo(m, e, h) < 100;
      if (roto && !rotos[e]) {
        rotos[e] = true;
        ((j as any).quiebres ??= []).push({ x: m.x, y: m.y, e, t: 0, esc: m.escala ?? 1, id: m.id });
        j.numeros.push({ x: m.x, y: m.y, z: 70 * (m.escala ?? 1), txt: j.idi ? 'Broken!' : '¡Quebrada!', color: COLOR_INMUNE[e] ?? '#fff', t: 0, grande: true });
        if ((globalThis as any).__sonidosReglasViejos) { Sonido.efecto('hielo_impacto', { vol: 0.7, tono: 0.8 }); Sonido.efecto('golpe_metal', { vol: 0.35, tono: 1.6 }); } else Sonido.efecto('inmune_quiebra', { vol: 0.85 });
      } else if (!roto && rotos[e]) rotos[e] = false;
    }
  }
  const q: any[] | undefined = (j as any).quiebres;
  if (q?.length) { for (const x of q) x.t += dt; (j as any).quiebres = q.filter((x) => x.t < 0.9); }
}
export const rotaInmunidad = (m: Monstruo, e: string) => !!(m as any).rotos?.[e];
