// «La piedra boca abajo» en juego (24 dic 2026). Los textos viven en mundo/piedra.ts (ojo: ahí se cuenta el secreto). Aquí, las huellas: se ponen
// al entrar a la zona, nunca al generarla (t855 da igual), siempre en el mismo sitio para la misma zona, y se leen con un clic como los restos de
// una matanza. Sin brillo ni signo en el mapa: se tropieza con ellas quien mira. `__sinPiedra` apaga todo el hilo.
import { HUELLAS, M_PIEDRA, PREGUNTAS, REFLEJO, SUENOS, V_MADRE, type Huella, type Par, type Pregunta } from '../mundo/piedra';
import { libreCerca, pasable, type ObjZ, type Zona } from '../mundo/zona';
import { spriteVesperio } from '../datos/vesperio';
import { dirDe, msg, type Juego } from './mundo';
import type { DatosHeroe } from './heroe';
import { decisionDe, eco, estadoMision, fantasmas, hist, prog, vozMarca, type Fantasma } from './historia';
import { actoAlcanzado } from './libro';
import { oirLibro } from './libro_oido';
import { buscarSitio, defPieza, lejosDePuertas, luzCortada, masTapada, ponerGrupo, terrenoDe, TAPADA, type PiezaSitio, type Terreno } from './sitios';
import { cubierta, regionCuerpo } from '../mundo/siluetas';
import { entrarFinal, leerFalta, pasoFinal } from './piedra_final';

export const MISION_PIEDRA = M_PIEDRA.id;
export const sinPiedra = () => !!(globalThis as { __sinPiedra?: boolean }).__sinPiedra;
/** ¿Ya leyó esta huella? */
export const huellaLeida = (d: DatosHeroe, id: string) => (hist(d).huellas ?? []).includes(id);
export function anotarHuella(d: DatosHeroe, id: string) { const l = (hist(d).huellas ??= []); if (!l.includes(id)) l.push(id); }

// ------------------------------------------------------------------ dónde van
/** Lo que se guarda en la zona viva: dónde quedó cada huella (casillas) y sus piezas. */
interface ZonaPiedra { sitios: Record<string, [number, number]>; piezas: Record<string, ObjZ[]>; /** El altarcito del borde del hoyo (misión del acto 5). */ velas?: ObjZ; aviso?: boolean }
export const piedraDe = (z: Zona): ZonaPiedra | null => ((z as unknown as { piedra?: ZonaPiedra }).piedra ?? null);
/** ¿Lo que se ponga en (x, y) taparía una huella o le robaría el clic? Lo pregunta `lugaresLejos` (historia.ts): las reliquias y los altares de otras misiones van a los
 *  mismos rincones apartados, y en el Pozo de los Nombres caían encima de la piedra una de cada dos veces. En puntos de la pantalla: lo alto tapa hacia arriba y su sombra va a la derecha. */
export const sobreHuella = (z: Zona, x: number, y: number) => Object.values(piedraDe(z)?.piezas ?? {}).some((os) => os.some((o) => { const dx = (x - y - o.cx + o.cy) * 16, dy = (x + y - o.cx - o.cy) * 8; return dx > -175 && dx < 130 && dy > -85 && dy < 200; }));
/** El altarcito de la misión del acto 5, entre el hoyo y la tumba de Maren: su lugar se guarda desde que se pone la tumba (y el de la piedra de pie). */
export const SITIO_VELAS: [number, number] = [0.4, 2.4];

const grupoDe = (h: Huella, ox = 0, oy = 0): (PiezaSitio & { h: string })[] => [
  { id: h.obj, v: h.v, dx: ox, dy: oy, ver: true, h: h.id },
  ...(h.con ?? []).map(([id, v, dx, dy]) => ({ id, v, dx: ox + dx, dy: oy + dy, ver: h.id === 'lapida', h: h.id })), // (la piedra boca abajo es de lo que va todo esto: tampoco la tapa nada)
  ...(h.id === 'lapida' ? [{ id: 'cem2_velas_tumba', v: 'altarcito', dx: ox + SITIO_VELAS[0], dy: oy + SITIO_VELAS[1], guarda: true, h: h.id }, { id: 'cem2_lapida_nombre', v: 'pergamino', dx: ox + h.con![0][2], dy: oy + h.con![0][3], guarda: true, ver: true, h: h.id }] : []),
];
/** Desde dónde se busca y hasta cuánto se aleja: por tandas, de la que se quiere a la que queda. Solo se pasa a la siguiente si en una no hay sitio. */
function anclas(z: Zona, h: Huella, t: Terreno): [number, number, number][][] {
  const lejos = lejosDePuertas(t).map(([x, y]) => [x, y, 7] as [number, number, number]).slice(0, 14);
  const junto = (x: number, y: number): [number, number, number][][] => [[[x, y, 12]], [[x, y, 24]], [[x, y, 40]], lejos];
  if (h.sitio === 'desvio') { const l = (z.lugares ?? []).find((q) => q.papel === 'desvio'); if (l) return junto(l.cx - 1, l.cy - 1); }
  if (h.sitio === 'hito') { const o = z.objetos.find((q) => q.id === 'acto_hito'); if (o) return junto(o.cx + 5, o.cy + 5); }
  return [lejos];
}
/** Dónde va el grupo: el sitio que menos molesta de la primera tanda donde cabe. */
function donde(z: Zona, h: Huella, t: Terreno, ps: PiezaSitio[]): { x: number; y: number } | null {
  for (const an of anclas(z, h, t)) {
    let mejor: { x: number; y: number; k: number } | null = null;
    for (const [x, y, R] of an) { const s = buscarSitio(t, ps, x, y, R); if (s && (!mejor || s.k < mejor.k)) mejor = s; if (mejor && mejor.k < 1.2) break; }
    if (!mejor) continue; if (an.length > 1) return mejor;
    // (si de cerca una pieza queda detrás de algo, o una vela con la luz cortada por el monte de adelante, vale alejarse unos pasos más)
    for (const R of [24, 40]) {
      const mal = masTapada(t, ps, mejor.x, mejor.y) > TAPADA; if (R <= an[0][2] || (!mal && (R > 24 || luzCortada(t, ps, mejor.x, mejor.y) <= 0.12))) continue;
      const s = buscarSitio(t, ps, an[0][0], an[0][1], R); if (s && s.k < mejor.k && (mal || luzCortada(t, ps, s.x, s.y) < 0.12)) mejor = s;
    }
    return mejor;
  }
  return null;
}
/** Al entrar a una zona (historia.ts): las huellas, las pistas de la misión y los que vinieron. Un error aquí nunca deja una zona sin cargar. */
export function entrarPiedra(j: Juego) { try { ponerHuellas(j); pistasPiedra(j); entrarFinal(j); } catch (e) { console.error('piedra', e); } }
/** Al entrar: las huellas de esta zona, una vez por zona viva. */
function ponerHuellas(j: Juego) {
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
    // las que van a unas casillas de esta entran con ella, en su sitio exacto («la tumba de al lado»); solo si en toda la zona no caben juntas, cada una donde pueda cerca de su lugar
    const suyas = hs.filter((q) => typeof q.sitio === 'object' && q.sitio.cerca === h.id).map((q) => ({ q, s: q.sitio as { dx: number; dy: number } }));
    const todo = [...grupoDe(h), ...suyas.flatMap(({ q, s }) => grupoDe(q, s.dx, s.dy))];
    const c = donde(z, h, t, todo); if (c) { poner(todo, c.x, c.y); zp.sitios[h.id] = [c.x, c.y]; for (const { q, s } of suyas) zp.sitios[q.id] = [c.x + s.dx, c.y + s.dy]; continue; }
    const sola = suyas.length ? donde(z, h, t, grupoDe(h)) : null; if (!sola) continue; poner(grupoDe(h), sola.x, sola.y); zp.sitios[h.id] = [sola.x, sola.y];
    for (const { q, s } of suyas) { const g = grupoDe(q), l = buscarSitio(t, g, sola.x + s.dx, sola.y + s.dy, 9); if (l) { poner(g, l.x, l.y); zp.sitios[q.id] = [l.x, l.y]; } }
  }
  // (quien estaba parado donde ahora hay una piedra se hace a un lado)
  for (const m of j.monstruos) if (z.bloq[Math.floor(m.y) * z.W + Math.floor(m.x)] === 1) { const q = libreCerca(z, m.x, m.y); m.x = q[0] + 0.5; m.y = q[1] + 0.5; m.camino = null; }
}

// ------------------------------------------------------------------ leerlas
/** Lo que se lee en una huella. La primera vez queda anotada y, al rato de cerrar la página, la Marca dice lo suyo. */
export function leerHuella(j: Juego, o: ObjZ): { titulo: Par; texto: Par } | null {
  if (o.dato?.falta && !sinPiedra()) return leerFalta(o); // (lo que dejó en la última fogata quien no vino)
  const h = HUELLAS.find((q) => q.id === o.dato?.huella); if (!h || sinPiedra()) return null;
  leida(j, h);
  // (lo que ya se miró con la misión se relee como entonces, y la piedra cuenta cómo quedó después de hablar con Odrán)
  const i = o.dato?.pista as number | undefined; if (i === undefined) return { titulo: h.titulo, texto: h.texto };
  return { titulo: M_PIEDRA.nombre, texto: (i === 0 && LAPIDA_DESPUES[decisionDe(j.heroe.d, 'piedra') ?? '']) || M_PIEDRA.pistas[i].texto };
}
/** Cómo está la piedra cuando todo terminó (lo mismo que cuenta el epílogo, leído ahí). */
const LAPIDA_DESPUES: Record<string, Par> = {
  perdonar: ['Una piedra nueva, de pie. Tiene tu nombre y una sola palabra. «Despertó».', 'A new stone, standing. It bears your name and a single word. "Woke".'],
  callar: ['Boca abajo otra vez. Alguien vino de noche y la dejó como estaba.', 'Face down again. Someone came in the night and left it as it was.'],
};
function leida(j: Juego, h: Huella) { if (huellaLeida(j.heroe.d, h.id)) return; anotarHuella(j.heroe.d, h.id); if (h.marca) hablaDespues(j, h.marca); }
/** La caja de clic de una huella en la pantalla: casi toda la pieza (es chica), con algo más de borde para el dedo. */
export function cajaHuella(q: { w: number; h: number; ax: number; ay: number }, px: number, py: number, tactil: boolean) {
  const g = tactil ? 10 : 0, w = Math.max(26, q.w * 0.72) + g * 2, h = Math.max(22, q.h * 0.72) + g * 2, x0 = px - q.ax + (q.w - w) / 2, y0 = py - q.ay + q.h * 0.92 - h + g;
  return { x0, y0, x1: x0 + w, y1: y0 + h };
}
interface EstadoPiedra { /** Lo que la Marca va a decir y cuánto falta (cuenta solo con la página cerrada). */ voz?: { txt: Par; t: number; zona: string }; /** El agua lo mostró en este cuadro. */ seVio?: boolean }
export const estadoPiedra = (j: Juego): EstadoPiedra => ((j as unknown as { piedra?: EstadoPiedra }).piedra ??= {});
const hablaDespues = (j: Juego, txt: Par) => { estadoPiedra(j).voz = { txt, t: 2, zona: j.zona.id }; };

// ------------------------------------------------------------------ la misión del acto 5
/** Con `__sinPiedra` esta misión no existe para nadie. */
export const sinMision = (id: string) => id === MISION_PIEDRA && sinPiedra();
/** No sale en la lista de misiones hasta que Odrán puede pedirla (la lista muestra las de todo el acto). */
export const ocultaMision = (d: DatosHeroe, id: string) => id === MISION_PIEDRA && (sinPiedra() || (estadoMision(d, id) === 0 && estadoMision(d, 'm5_heraldo') !== 3));
const LAPIDA = HUELLAS[0];
/**
 * Al entrar al camposanto con la misión empezada: la piedra, la tapa y el altarcito del borde del hoyo son las tres pistas, en el mismo sitio y
 * con las mismas piezas de la huella (nada queda dos encima). Lo que ya se leyó queda para releer.
 */
function pistasPiedra(j: Juego) {
  const z = j.zona, zp = piedraDe(z), d = j.heroe.d, est = estadoMision(d, MISION_PIEDRA); if (sinPiedra() || est < 1 || !zp?.sitios.lapida) return;
  const [tumba, piedra] = zp.piezas.lapida, bits = est >= 2 ? 7 : prog(d)[MISION_PIEDRA] ?? 0, [x, y] = zp.sitios.lapida;
  if (!zp.velas) { const cx = x + SITIO_VELAS[0], cy = y + SITIO_VELAS[1], i = Math.round(cy) * z.W + Math.round(cx); zp.velas = { id: 'cem2_velas_tumba', v: 'altarcito', cx, cy, hw: 1, hh: 1, bloquea: false, capa: 'huella' }; if (!z.bloq[i]) z.bloq[i] = 3; z.objetos.push(zp.velas); }
  [piedra, tumba, zp.velas].forEach((o, i) => { if ((bits >> i) & 1) o.tag = 'huella', o.dato = { huella: LAPIDA.id, pista: i }; else o.tag = 'pista', o.dato = { mision: MISION_PIEDRA, i }; });
  const dec = est === 3 ? decisionDe(d, 'piedra') : undefined;
  if (bits & 1) ponerPiedra(z, piedra, dec === 'callar' ? null : dec === 'perdonar' ? 'fronton' : 'pergamino', j); else ponerPiedra(z, piedra, null);
  if (est === 1 && !zp.aviso) { zp.aviso = true; msg(j, [`${M_PIEDRA.nombre[0]}: busca las señales. Brillan si te acercas.`, `${M_PIEDRA.nombre[1]}: look for the signs. They glow when you are near.`], '#ffd080'); }
}
/** La piedra de pie (con esa forma) o boca abajo (null), en el mismo sitio. De pie no se pisa: quien esté ahí se hace a un lado. */
function ponerPiedra(z: Zona, o: ObjZ, v: string | null, j?: Juego) {
  const i = Math.round(o.cy) * z.W + Math.round(o.cx); [o.id, o.v] = v ? ['cem2_lapida_nombre', v] : [LAPIDA.con![0][0], LAPIDA.con![0][1]];
  o.bloquea = !!v; z.bloq[i] = v ? 1 : 3;
  if (v && j) for (const e of [j.heroe, ...j.monstruos] as { x: number; y: number }[]) if (Math.floor(e.y) * z.W + Math.floor(e.x) === i) { const q = libreCerca(z, e.x, e.y); e.x = q[0] + 0.5; e.y = q[1] + 0.5; }
}
/** Se leyó una pista de la misión: queda para releer, y la piedra se da vuelta. Vale como haber encontrado la tumba. */
export function trasPista(j: Juego, o: ObjZ, id: string, i: number) {
  if (id !== MISION_PIEDRA) return;
  o.tag = 'huella'; o.dato = { huella: LAPIDA.id, pista: i }; if (i === 0) ponerPiedra(j.zona, o, 'pergamino', j);
  leida(j, LAPIDA);
}
/** Vesperio ante la tumba de su madre: con la misión empezada y él ya muerto. El otro fantasma de ese rincón le deja el lugar (y vuelve cuando a Vesperio ya se lo
 *  oyó y a él no, así nada se pierde). No cuenta para `ECO_VESPERIO`. */
export function vesperioMadre(j: Juego) {
  const z = j.zona, d = j.heroe.d, m = piedraDe(z)?.sitios.maren; if (sinPiedra() || !m || estadoMision(d, MISION_PIEDRA) < 1 || !hist(d).heraldoMuerto || fantasmas(j).some((f) => f.id === 'v_madre')) return;
  // (a un paso de la lápida, de preferencia donde nada alto le quede delante)
  const cs = [[-1.6, 1.6], [-2, 0.4], [1.2, 2.4], [0, -1.6], [-2.6, 2.6]].map(([a, b]) => [m[0] + 0.5 + a, m[1] + 0.5 + b]).filter(([x, y]) => pasable(z, x, y)), cerca = z.objetos.filter((o) => Math.abs(o.cx - m[0]) < 24 && Math.abs(o.cy - m[1]) < 24);
  const [x, y] = cs.find(([a, b]) => cubierta(regionCuerpo(a, b), a + b, cerca, (o) => !!defPieza(o.id)?.plano) < 0.12) ?? cs[0] ?? libreCerca(z, m[0], m[1] + 2).map((v) => v + 0.5);
  const f: Fantasma = { id: 'v_madre', sprite: spriteVesperio(), texto: V_MADRE.lineas[0], x, y, dir: dirDe(m[0] + 0.5 - x, m[1] + 0.5 - y), estado: 'espera', t: 0, lineas: V_MADRE.lineas, i: 0, voz: '#e0c8ff', luz: '#b48cff' };
  const oidos = hist(d).fantasmas ?? [], junto = fantasmas(j).filter((o) => Math.hypot(o.x - x, o.y - y) < 20); if (oidos.includes(f.id) && junto.some((o) => !oidos.includes(o.id))) return;
  (z as unknown as { fantasmas: Fantasma[] }).fantasmas = [...fantasmas(j).filter((o) => !junto.includes(o)), f];
}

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

// ------------------------------------------------------------------ los sueños
/** El último, la tapa que se abre: no sale al volver a la partida sino al terminar de hablar con Odrán en el acto 5. */
export const SUENO_TAPA = SUENOS.length - 1;
export const suenoVisto = (d: DatosHeroe, n: number) => (n === SUENO_TAPA ? !!hist(d).suenoTapa : (hist(d).suenos ?? 0) > n);
/** Qué se sueña al volver a la partida: el que sigue, si ya llegó a su acto y la historia empezó. De a uno por carga. (El de la tapa solo si se perdió: se cerró el juego justo al decidir.) */
export function suenoAlVolver(d: DatosHeroe): number | null {
  if (sinPiedra()) return null; if (decisionDe(d, 'piedra') && !suenoVisto(d, SUENO_TAPA)) return SUENO_TAPA;
  const n = hist(d).suenos ?? 0; return n < SUENO_TAPA && estadoMision(d, 'm1_hambre') >= 1 && SUENOS[n].acto <= actoAlcanzado(d) ? n : null;
}
/** Lo que se sueña al cerrar esta misión (solo la de la piedra, y una vez en la vida del héroe). */
export const suenoTras = (d: DatosHeroe, mision: string): number | null => (mision === MISION_PIEDRA && !sinPiedra() && !suenoVisto(d, SUENO_TAPA) ? SUENO_TAPA : null);
/** Empezó a soñarlo: ya cuenta, aunque lo salte. */
export function sonar(d: DatosHeroe, n: number) { const h = hist(d); if (n === SUENO_TAPA) h.suenoTapa = true; else h.suenos = Math.max(h.suenos ?? 0, n + 1); }

// ------------------------------------------------------------------ el agua
/** El agua no se equivoca con la gente: hasta que perdona a Odrán no lo muestra (render/reflejo_agua.ts pone solo su brasa). */
export const noSeRefleja = (d: DatosHeroe) => !sinPiedra() && decisionDe(d, 'piedra') !== 'perdonar';
/** El agua acaba de mostrarlo entero (lo avisa el dibujo; se cuenta en `pasoPiedra`). */
export function seVio(j: Juego) { if (!sinPiedra()) estadoPiedra(j).seVio = true; }

// ------------------------------------------------------------------ cada cuadro
/** `leyendo`: hay una página abierta (la Marca espera a que se cierre). */
export function pasoPiedra(j: Juego, dt: number, leyendo: boolean) {
  if (sinPiedra()) return; pasoFinal(j, dt);
  const e = estadoPiedra(j), h = j.heroe;
  // la primera vez que se ve entero en el agua (una sola en esta historia)
  if (e.seVio) { e.seVio = false; if (!leyendo && !h.muerto && decisionDe(h.d, 'piedra') === 'perdonar' && !huellaLeida(h.d, 'reflejo')) { anotarHuella(h.d, 'reflejo'); eco(j, h.x + 2, h.y + 2, REFLEJO, 6.5, '#a8c8d8'); msg(j, REFLEJO, '#88a8b8'); } }
  if (e.voz && !leyendo) { e.voz.t -= dt; if (e.voz.zona !== j.zona.id || j.heroe.muerto) e.voz = undefined; else if (e.voz.t <= 0) { vozMarca(j, e.voz.txt, 0); e.voz = undefined; } }
}
