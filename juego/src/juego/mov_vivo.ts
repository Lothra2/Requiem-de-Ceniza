// Movimiento vivo de los monstruos (rama movimiento, 11 dic 2026). Solo cómo se mueven: daño, vida, alcance, experiencia y botín no
// cambian. Cada parte con su bandera y `__movVivoViejo` apaga todo:
//   - los de tiro se reacomodan: con el héroe encima buscan un sitio libre a tiro (no se pegan al muro ni tiran a quemarropa la primera
//     vez), y entre tiro y tiro dan un paso al costado (`__tiroViejo`)
//   - los rápidos y los de enjambre entran por el flanco: se abren hacia un costado del héroe en vez de llegar todos en fila
//     (`__flancoViejo`)
//   - los cobardes (comunes vivos y livianos) huyen una vez al quedar bajos de vida y vuelven (`__cobardeViejo`)
//   - nadie queda encimado: el que ronda se separa como el que avanza y el que camina contra uno quieto se aparta del todo
//     (`__encimadosViejo`)
import type { Juego, Monstruo, Ent } from './mundo';
import { pasable, lineaPasable, lineaLibre } from '../mundo/zona';

type Deps = { mover: (j: Juego, e: Ent, tx: number, ty: number, vel: number, dt: number, ultimo?: boolean) => boolean; sonar: (j: Juego, id: string, x: number, y: number, vol?: number) => void };
let D: Deps | null = null;
export function depsMovVivo(d: Deps) { D = d; }
const G = globalThis as any;
const R = () => Math.random();
export const movVivo = (b: string) => !G.__movVivoViejo && !G[b];

// ------------------------------------------------------------------ los de tiro
/** El sitio adonde se reacomoda el de tiro: a 3,5 casillas, que se llegue caminando, que vea al blanco, lejos de él y del muro. */
function sitioTiro(j: Juego, m: Monstruo, obj: Ent): [number, number] | null {
  const z = j.zona, rango = m.def.rango ?? 7, base = Math.atan2(m.y - obj.y, m.x - obj.x);
  let mejor: [number, number] | null = null, ms = -1e9;
  for (let k = 0; k < 12; k++) {
    const a = base + ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 6, r = 3.2 + (k % 3) * 0.4;
    const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r;
    if (!pasable(z, x, y) || !lineaPasable(z, m.x, m.y, x, y)) continue;
    const dh = Math.hypot(x - obj.x, y - obj.y); if (dh < 3) continue;
    let libre = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4]]) if (pasable(z, x + dx, y + dy)) libre++;
    let gente = 0; for (const o of j.monstruos) if (o !== m && !o.muerto && Math.hypot(o.x - x, o.y - y) < 1.2) gente++;
    const s = Math.min(dh, rango - 0.8) * 1.4 + libre * 0.5 - gente * 2 + (lineaLibre(z, x, y, obj.x, obj.y) ? 3 : 0) - Math.abs(a - base) * 0.3;
    if (s > ms) { ms = s; mejor = [x, y]; }
  }
  return mejor;
}
/**
 * El de tiro con el blanco encima: devuelve true si este cuadro se ocupa en reacomodarse. La primera vez que lo tiene a menos de 2,6
 * se va a un sitio mejor en vez de tirar a quemarropa; si lleva 1,6 s escapando (o no tiene adónde) tira igual, como siempre.
 */
export function tiroReacomoda(j: Juego, m: Monstruo, obj: Ent, d: number, dt: number, lento: number): boolean {
  if (!D || !movVivo('__tiroViejo') || m.def.jefe || m.def.ia === 'invocador' || m.dueno) return false;
  const q = m as any;
  // (el paso al costado que ya empezó se termina antes de tirar: si no, el tiro lo daba vuelta en seco y volvía al paso)
  if (q.costado && tiroCostado(j, m, obj, dt, lento)) return true;
  q.tiroEsc = Math.max(0, (q.tiroEsc ?? 0) - dt * 0.35);
  if (q.tiroSitio && (q.tiroSitioT -= dt) > 0) {
    const [x, y] = q.tiroSitio;
    if (Math.hypot(x - m.x, y - m.y) > 0.25 && Math.hypot(obj.x - x, obj.y - y) > 2.4) { q.tiroEsc += dt * 1.35; if (D.mover(j, m, x, y, m.vel * lento, dt, true)) q.tiroSitio = null; m.acc = 'caminar'; return true; }
    q.tiroSitio = null;
  }
  if (d < 2.6 && (q.tiroEsc ?? 0) < 1.6) {
    const s = sitioTiro(j, m, obj);
    if (s) { q.tiroSitio = s; q.tiroSitioT = 0.9; q.tiroEsc += dt; D.mover(j, m, s[0], s[1], m.vel * lento, dt, true); m.acc = 'caminar'; return true; }
  }
  return false;
}
/** El de tiro que avanza y topa con otro (otro tirador parado delante): un paso al costado que vea al blanco, o se queda parado. */
export function tiroTopa(j: Juego, m: Monstruo, obj: Ent, d: number, dt: number, lento: number): boolean {
  if (!D || d > (m.def.rango ?? 7) + 1.5 || !topando(j, m)) return false;
  const q = m as any; q.costadoCd = 0;
  if (tiroCostado(j, m, obj, dt, lento, true)) return true;
  m.acc = 'quieto'; m.camino = null; return true;
}
/** Entre tiro y tiro, de vez en cuando un paso al costado (sin acercarse ni perder de vista al blanco): se ve vivo, no clavado. */
export function tiroCostado(j: Juego, m: Monstruo, obj: Ent, dt: number, lento: number, ya = false): boolean {
  if (!D || !movVivo('__tiroViejo') || m.def.jefe || m.dueno || m.def.ia === 'invocador') return false;
  const q = m as any, z = j.zona;
  if (q.costado) {
    const [x, y] = q.costado; q.costadoT -= dt;
    if (q.costadoT > 0 && Math.hypot(x - m.x, y - m.y) > 0.15) { D.mover(j, m, x, y, m.vel * lento * 0.75, dt, true); m.acc = 'caminar'; return true; }
    q.costado = null; q.costadoCd = 2 + R() * 1.8;
  }
  q.costadoCd = (q.costadoCd ?? 0.6 + R() * 1.2) - dt;
  if (q.costadoCd > 0) return false;
  q.costadoCd = 2 + R() * 1.6;
  if (!ya && R() < 0.45) return false;
  // (siempre hacia el mismo lado mientras se pueda: un paso a cada lado se leía como dudar, de acá para allá)
  q.costadoL ??= m.id % 2 ? 1 : -1;
  const r = 1.1 + R() * 0.8, base = Math.atan2(m.y - obj.y, m.x - obj.x);
  const vale = (lado: number): [number, number] | null => { const a = base + lado * (Math.PI / 2), x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r;
    if (!pasable(z, x, y) || !lineaPasable(z, m.x, m.y, x, y) || !lineaLibre(z, x, y, obj.x, obj.y)) return null;
    if (j.monstruos.some((o) => o !== m && !o.muerto && Math.hypot(o.x - x, o.y - y) < o.radio + m.radio + 0.1)) return null; return [x, y]; };
  let p = vale(q.costadoL); if (!p) { p = vale(-q.costadoL); if (p) q.costadoL = -q.costadoL; }
  if (!p) return false;
  const [x, y] = p;
  q.costado = [x, y]; q.costadoT = 1.1; D.mover(j, m, x, y, m.vel * lento * 0.75, dt, true); m.acc = 'caminar';
  return true;
}

// ------------------------------------------------------------------ el flanco
/** Los rápidos (paso de 3,2 o más, comunes) se abren hacia un costado del blanco cuando todavía están lejos (3,8 a 11 casillas), la mitad por cada lado. */
export function puntoFlanco(j: Juego, m: Monstruo, obj: Ent, dh: number): [number, number] | null {
  if (!movVivo('__flancoViejo') || m.dueno || m.calidad >= 1 || m.def.jefe || obj !== j.heroe) return null;
  if (!((m.def.ia === 'enjambre' || m.def.ia === 'normal') && m.vel >= 3.2)) return null;
  if (dh < 3.8 || dh > 11) return null;
  const q = m as any, z = j.zona;
  q.flancoL ??= m.id % 2 ? 1 : -1;
  // (en espiral: el punto va un poco más cerca y corrido de costado; al acercarse sigue girando y llega por el flanco)
  const giro = q.flancoL * (0.55 + (m.id % 3) * 0.1), a = Math.atan2(m.y - obj.y, m.x - obj.x) + giro, r = Math.max(3, dh - 2.2);
  const x = obj.x + Math.cos(a) * r, y = obj.y + Math.sin(a) * r;
  // (y desde ahí se llega derecho al blanco: en las minas un punto de flanco detrás de una esquina lo metía en otro túnel)
  if (!pasable(z, x, y) || !lineaPasable(z, m.x, m.y, x, y) || !lineaPasable(z, x, y, obj.x, obj.y)) return null;
  return [x, y];
}

// ------------------------------------------------------------------ los cobardes
const MUERTO_VIVO = /zombi|esqueleto|momia|espectro|fantasma|aparecid|golem|gargola|ahogad|calaver|hueso|sin_rostro|monja|penitente|lich|vampir|muerto|carcelero|caballero|verdugo/;
export function esCobarde(m: Monstruo) {
  const d = m.def; if (m.calidad >= 1 || m.dueno || d.jefe || d.ia === 'jefe' || d.ia === 'bruto' || d.ia === 'invocador') return false;
  if (d.sonido === 'hueso' || MUERTO_VIVO.test(d.id) || (m.escala ?? 1) > 1.25) return false;
  return d.ia === 'enjambre' || d.ia === 'normal' || d.ia === 'distancia' || d.ia === 'mago';
}
/** Huir una vez al quedar bajo un 22 % de vida: corre 1 a 1,7 s lejos del héroe y vuelve. Devuelve true mientras huye. */
export function cobardeHuye(j: Juego, m: Monstruo, dh: number, dt: number, lento: number): boolean {
  if (!D || !movVivo('__cobardeViejo')) return false;
  if ((m as any).heraldo) return false; // (Vesperio usa `huye` como seña, no como reloj: acá se le borraba y dejaba de escaparse)
  const q = m as any, h = j.heroe;
  if (!(q.huye > 0)) {
    if (q.huyo || m.estado !== 'perseguir' || m.objetivo !== h || dh > 6 || m.vida <= 0 || m.vida > m.vidaMax * 0.22 || !esCobarde(m)) return false;
    q.huyo = true; q.huye = 1.0 + R() * 0.7; q.huyeA = null;
    D.sonar(j, 'grunido', m.x, m.y, 0.55);
  }
  q.huye -= dt;
  if (q.huye <= 0) { q.huye = 0; return false; }
  const z = j.zona, base = Math.atan2(m.y - h.y, m.x - h.x);
  // (el rumbo de huida se sostiene medio segundo: si no, en un pasillo cambiaba de lado cada cuadro)
  q.huyeT = (q.huyeT ?? 0) - dt;
  if (!q.huyeA || q.huyeT <= 0) {
    q.huyeT = 0.5; q.huyeA = null;
    for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const a = base + da, x = m.x + Math.cos(a) * 2.5, y = m.y + Math.sin(a) * 2.5; if (pasable(z, x, y) && lineaPasable(z, m.x, m.y, x, y)) { q.huyeA = a; break; } }
  }
  if (q.huyeA == null) { q.huye = 0; return false; } // (acorralado: pelea)
  D.mover(j, m, m.x + Math.cos(q.huyeA) * 2.5, m.y + Math.sin(q.huyeA) * 2.5, m.vel * lento * 1.1, dt);
  m.acc = 'caminar'; m.camino = null;
  return true;
}

// ------------------------------------------------------------------ nadie encimado
/**
 * La separación del que camina: contra uno que va caminando se reparte el empujón (la mitad, como siempre); contra uno quieto o que
 * pega se aparta del todo (antes se metía la mitad en cada cuadro y quedaba encimado para siempre detrás del que pegaba).
 */
export function separarDe(j: Juego, m: Monstruo, dt = 1 / 60) {
  const viejo = !movVivo('__encimadosViejo'), q = m as any, x0 = m.x, y0 = m.y;
  for (const o of j.monstruos) {
    if (o === m || o.muerto) continue;
    const dx = m.x - o.x, dy = m.y - o.y, dd = Math.hypot(dx, dy), min = m.radio + o.radio;
    if (dd < min && dd > 0.001) {
      const oa = (o as any).accVis ?? o.acc, quieto = oa !== 'caminar' && oa !== 'correr';
      const k = (min - dd) * (viejo || !quieto ? 0.5 : 0.9);
      const nx = m.x + (dx / dd) * k, ny = m.y + (dy / dd) * k; if (pasable(j.zona, nx, ny)) { m.x = nx; m.y = ny; }
    }
  }
  // (¿topa? el empujón va contra su paso: camina contra la espalda de otro. Lo lee `topando` para que se pare en vez de pisar en el sitio)
  if (!viejo) { const px = m.x - x0, py = m.y - y0, ru = q.rumbo ?? 0, contra = -(px * Math.cos(ru) + py * Math.sin(ru)); if (contra > m.vel * dt * 0.45) q.topaT = (q.topaT ?? 0) + dt; else q.topaT = Math.max(0, (q.topaT ?? 0) - dt * 0.5); }
}
/**
 * Lleva un rato caminando contra otro cuerpo (más de 0,2 s): mejor parado que pisando en el sitio. Se queda parado 0,5 a 1 s y vuelve
 * a probar (si probara en cada cuadro, el paso y el empujón lo hacían temblar en el sitio).
 */
export function topando(j: Juego, m: Monstruo): boolean {
  if (!movVivo('__encimadosViejo')) return false;
  const q = m as any;
  if ((q.paradoHasta ?? -9) > j.t && q.paradoHasta - j.t < 2) return true;
  if ((q.topaT ?? 0) > 0.2) { q.topaT = 0; q.paradoHasta = j.t + 0.5 + R() * 0.5; return true; }
  return false;
}

// ------------------------------------------------------------------ el despertar y el abanico (entrega 2)
/**
 * El que despierta se sobresalta: se echa atrás un momento (la misma inclinación de un golpe, sin el empujón: `susto`), con la demora
 * que se le pida (los del grupo, mientras giran hacia el héroe). Solo de lo que se ve. `__despertarViejo` lo apaga.
 */
export function sustoDespertar(j: Juego, m: Monstruo, obj: Ent, retraso = 0) {
  if (!movVivo('__despertarViejo') || m.def.jefe || m.def.ia === 'jefe' || m.dueno || m.muerto) return;
  const dx = m.x - obj.x, dy = m.y - obj.y, l = Math.hypot(dx, dy) || 1;
  (m as any).sacud = { dx: dx / l, dy: dy / l, t: j.t + retraso, f: 0.2, k: 1, susto: true };
}
/** La pausa del que da la voz: 0,22 a 0,4 s girando hacia el héroe antes de venir (antes 0,12 a 0,35). */
export const alertaVoz = (vieja: number) => (movVivo('__despertarViejo') ? 0.22 + R() * 0.18 : vieja);
/**
 * Que el grupo no llegue en fila india: de lejos (4,5 a 12 casillas) cada uno apunta a un punto corrido de costado del héroe (de -1,7 a
 * 1,7 casillas según quién es), que se cierra al acercarse. Solo si se llega derecho y desde ahí se ve al héroe. `__filaViejo` lo apaga.
 */
export function puntoAbanico(j: Juego, m: Monstruo, obj: Ent, dh: number): [number, number] | null {
  if (!movVivo('__filaViejo') || m.dueno || m.calidad >= 2 || m.def.jefe || obj !== j.heroe || dh < 4.5 || dh > 12) return null;
  const z = j.zona, lat = (((m.id * 7) % 5) - 2) * 0.85 * Math.min(1, (dh - 4.5) / 3);
  if (!lat) return null;
  const ux = (m.x - obj.x) / dh, uy = (m.y - obj.y) / dh, x = obj.x - uy * lat + ux * 1.2, y = obj.y + ux * lat + uy * 1.2;
  if (!pasable(z, x, y) || !lineaPasable(z, m.x, m.y, x, y) || !lineaPasable(z, x, y, obj.x, obj.y)) return null;
  return [x, y];
}

