// «La piedra boca abajo» en juego (24 dic 2026). Los textos viven en mundo/piedra.ts (ojo: ahí se cuenta el secreto). Aquí, las huellas: se ponen
// al entrar a la zona, nunca al generarla (t855 da igual), siempre en el mismo sitio para la misma zona, y se leen con un clic como los restos de
// una matanza. Sin brillo ni signo en el mapa: se tropieza con ellas quien mira. `__sinPiedra` apaga todo el hilo.
import { HUELLAS, M_PIEDRA, PREGUNTAS, type Huella, type Par, type Pregunta } from '../mundo/piedra';
import { libreCerca, type ObjZ, type Zona } from '../mundo/zona';
import type { Juego } from './mundo';
import type { DatosHeroe } from './heroe';
import { estadoMision, hist, vozMarca } from './historia';
import { oirLibro } from './libro_oido';
import { buscarSitio, lejosDePuertas, ponerGrupo, terrenoDe, type PiezaSitio, type Terreno } from './sitios';

export const MISION_PIEDRA = M_PIEDRA.id;
export const sinPiedra = () => !!(globalThis as { __sinPiedra?: boolean }).__sinPiedra;
/** ¿Ya leyó esta huella? */
export const huellaLeida = (d: DatosHeroe, id: string) => (hist(d).huellas ?? []).includes(id);
export function anotarHuella(d: DatosHeroe, id: string) { const l = (hist(d).huellas ??= []); if (!l.includes(id)) l.push(id); }

// ------------------------------------------------------------------ dónde van
/** Lo que se guarda en la zona viva: dónde quedó cada huella (casillas) y sus piezas. */
interface ZonaPiedra { sitios: Record<string, [number, number]>; piezas: Record<string, ObjZ[]> }
export const piedraDe = (z: Zona): ZonaPiedra | null => ((z as unknown as { piedra?: ZonaPiedra }).piedra ?? null);
/** El altarcito que deja la misión del acto 5 entre el hoyo y la tumba de Maren: su lugar se guarda desde que se pone la tumba. */
export const SITIO_VELAS: [number, number] = [0.4, 2.4];

const grupoDe = (h: Huella, ox = 0, oy = 0): (PiezaSitio & { h: string })[] => [
  { id: h.obj, v: h.v, dx: ox, dy: oy, ver: true, h: h.id },
  ...(h.con ?? []).map(([id, v, dx, dy]) => ({ id, v, dx: ox + dx, dy: oy + dy, h: h.id })),
  ...(h.id === 'lapida' ? [{ id: 'cem2_velas_tumba', v: 'altarcito', dx: ox + SITIO_VELAS[0], dy: oy + SITIO_VELAS[1], guarda: true, h: h.id }] : []),
];
/** Desde dónde se busca y hasta cuánto se aleja: por tandas, de la que se quiere a la que queda. Solo se pasa a la siguiente si en una no hay sitio. */
function anclas(z: Zona, h: Huella, t: Terreno): [number, number, number][][] {
  const lejos = lejosDePuertas(t).map(([x, y]) => [x, y, 7] as [number, number, number]).slice(0, 14);
  const junto = (x: number, y: number): [number, number, number][][] => [[[x, y, 12]], [[x, y, 24]], lejos];
  if (h.sitio === 'desvio') { const l = (z.lugares ?? []).find((q) => q.papel === 'desvio'); if (l) return junto(l.cx - 1, l.cy - 1); }
  if (h.sitio === 'hito') { const o = z.objetos.find((q) => q.id === 'acto_hito'); if (o) return junto(o.cx + 5, o.cy + 5); }
  return [lejos];
}
/** Al entrar: las huellas de esta zona, una vez por zona viva. */
export function ponerHuellas(j: Juego) {
  const z = j.zona; if (sinPiedra() || piedraDe(z)) return;
  const hs = HUELLAS.filter((h) => h.zona === z.id); if (!hs.length) return;
  const zp: ZonaPiedra = { sitios: {}, piezas: {} }; (z as unknown as { piedra: ZonaPiedra }).piedra = zp;
  // (el fantasma que espera en el claro del desvío se para a un paso de su centro: ese lugar no se le ocupa)
  const des = (z.lugares ?? []).find((l) => l.papel === 'desvio'), t = terrenoDe(z, des ? [[des.cx + 1, des.cy + 1, 1.2]] : []);
  const poner = (ps: (PiezaSitio & { h: string })[], x: number, y: number) => {
    for (const o of ponerGrupo(t, ps, x, y, (q, p) => { q.tag = 'huella'; q.capa = 'huella'; q.dato = { huella: (p as PiezaSitio & { h: string }).h }; })) (zp.piezas[o.dato.huella] ??= []).push(o);
  };
  for (const h of hs) {
    if (typeof h.sitio === 'object') continue;
    // las que van a unas casillas de esta entran con ella, en su sitio exacto; si juntas no caben, cada una donde pueda cerca de su lugar
    const suyas = hs.filter((q) => typeof q.sitio === 'object' && q.sitio.cerca === h.id).map((q) => ({ q, s: q.sitio as { dx: number; dy: number } }));
    const todo = [...grupoDe(h), ...suyas.flatMap(({ q, s }) => grupoDe(q, s.dx, s.dy))];
    // (de cada tanda, el sitio que menos molesta; si el grupo no cabe entero en la tanda, se prueba con la primera pieza sola antes de irse más lejos)
    buscar: for (const an of anclas(z, h, t)) for (const ps of suyas.length ? [todo, grupoDe(h)] : [todo]) {
      let mejor: { x: number; y: number; k: number } | null = null;
      for (const [x, y, R] of an) { const s = buscarSitio(t, ps, x, y, R); if (s && (!mejor || s.k < mejor.k)) mejor = s; if (mejor && mejor.k < 1.2) break; }
      if (!mejor) continue;
      poner(ps, mejor.x, mejor.y); zp.sitios[h.id] = [mejor.x, mejor.y];
      for (const { q, s } of suyas) {
        if (ps === todo) { zp.sitios[q.id] = [mejor.x + s.dx, mejor.y + s.dy]; continue; }
        const g = grupoDe(q), c = buscarSitio(t, g, mejor.x + s.dx, mejor.y + s.dy, 9); if (c) { poner(g, c.x, c.y); zp.sitios[q.id] = [c.x, c.y]; }
      }
      break buscar;
    }
  }
  // (quien estaba parado donde ahora hay una piedra se hace a un lado)
  for (const m of j.monstruos) if (z.bloq[Math.floor(m.y) * z.W + Math.floor(m.x)] === 1) { const q = libreCerca(z, m.x, m.y); m.x = q[0] + 0.5; m.y = q[1] + 0.5; m.camino = null; }
}

// ------------------------------------------------------------------ leerlas
/** Lo que se lee en una huella. La primera vez queda anotada y, al rato de cerrar la página, la Marca dice lo suyo. */
export function leerHuella(j: Juego, o: ObjZ): { titulo: Par; texto: Par } | null {
  const h = HUELLAS.find((q) => q.id === o.dato?.huella); if (!h || sinPiedra()) return null;
  if (!huellaLeida(j.heroe.d, h.id)) { anotarHuella(j.heroe.d, h.id); if (h.marca) hablaDespues(j, h.marca); }
  return { titulo: h.titulo, texto: h.texto };
}
/** La caja de clic de una huella en la pantalla: casi toda la pieza (es chica), con algo más de borde para el dedo. */
export function cajaHuella(q: { w: number; h: number; ax: number; ay: number }, px: number, py: number, tactil: boolean) {
  const g = tactil ? 10 : 0, w = Math.max(26, q.w * 0.72) + g * 2, h = Math.max(22, q.h * 0.72) + g * 2, x0 = px - q.ax + (q.w - w) / 2, y0 = py - q.ay + q.h * 0.92 - h + g;
  return { x0, y0, x1: x0 + w, y1: y0 + h };
}
interface EstadoPiedra { /** Lo que la Marca va a decir y cuánto falta (cuenta solo con la página cerrada). */ voz?: { txt: Par; t: number; zona: string } }
export const estadoPiedra = (j: Juego): EstadoPiedra => ((j as unknown as { piedra?: EstadoPiedra }).piedra ??= {});
const hablaDespues = (j: Juego, txt: Par) => { estadoPiedra(j).voz = { txt, t: 2, zona: j.zona.id }; };

// ------------------------------------------------------------------ preguntar
/**
 * «Preguntar por la piedra»: lo que esta persona contesta ahora (la última de la lista que se cumpla), o null si no hay nada que preguntarle.
 * Odrán se calla en dos momentos, para no desmentirse: desde que vuelves de la Fragua (prometió contarlo y ofrece la misión) hasta que la
 * terminas. Y en el Refugio del principio ya no repite que la tumbó el viento.
 */
export function preguntaDe(npc: string, d: DatosHeroe): Pregunta | null {
  if (sinPiedra()) return null;
  const prometio = npc === 'odran' && estadoMision(d, 'm5_heraldo') === 3; let r: Pregunta | null = null;
  for (const q of PREGUNTAS) if (q.npc === npc && q.acto === d.acto && huellaLeida(d, q.pide) && (q.hecha ? estadoMision(d, q.hecha) === 3 : !prometio)) r = q;
  return r;
}
/** Se lo preguntó: lo que contestan, anotado para el Libro si es de las suyas. */
export function preguntar(d: DatosHeroe, q: Pregunta): Par { oirLibro(d, q.texto); return q.texto; }

// ------------------------------------------------------------------ cada cuadro
/** `leyendo`: hay una página abierta (la Marca espera a que se cierre). */
export function pasoPiedra(j: Juego, dt: number, leyendo: boolean) {
  if (sinPiedra()) return;
  const e = estadoPiedra(j);
  if (e.voz && !leyendo) { e.voz.t -= dt; if (e.voz.zona !== j.zona.id || j.heroe.muerto) e.voz = undefined; else if (e.voz.t <= 0) { vozMarca(j, e.voz.txt, 0); e.voz = undefined; } }
}
