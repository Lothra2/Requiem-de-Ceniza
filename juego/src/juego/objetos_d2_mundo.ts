// Objetos de Diablo 2 en el mundo: beber las pociones especiales, tirar los frascos, el cofre con llave, lo que cae de más,
// la herida roja que abre el relicario en el Refugio y lo que pasa cada cuadro. Usa las funciones del mundo (mundo.ts lo
// importa y este importa a mundo.ts: solo se llaman en tiempo de juego, nunca al cargar).
import { efecto, particulas, msg, recalc, dirDe, DIR_VEC, type Juego } from './mundo';
import { HABILIDADES } from '../datos/clases';
import { valorPocion, type Objeto, type Caida } from './objetos';
import { cant } from './heroe';
import { libreCerca, pasable } from '../mundo/zona';
import { ZONAS } from '../mundo/actos';
import { Sonido } from '../audio/sonido';
import { dist, clamp } from '../nucleo/azar';
import { marcarSinIdentificar } from './identificar';
import { esEspecial, esLanzable, danoFrasco, cofrePideLlave, gastarLlave, llavesDe, extrasMuerte, ZONA_SUENO, pocionesViejas, relicarioViejo } from './objetos_d2';

/** Dónde está el cursor en el mundo (lo deja main.ts cada cuadro): ahí cae lo que se tira desde el cinturón. */
let cursor: [number, number] = [0, 0];
export function cursorMundo(x: number, y: number) { cursor = [x, y]; }
/**
 * (30 nov 2026) En el táctil no hay cursor: el frasco del cinturón caía donde fue el último toque. Ahora apunta solo al
 * enemigo más cercano a tiro (9 casillas, prefiriendo el que tiene delante y el último que eligió el botón de golpe) y, sin
 * nadie, 4 casillas hacia donde mira. main.ts pone `tiro.tactil` cada cuadro. `__tiroTactilViejo` vuelve al último toque.
 */
export const tiro = { tactil: false };
export function blancoFrasco(j: Juego): [number, number] {
  const h = j.heroe, [fx, fy] = DIR_VEC[h.dir as string] ?? [0.71, 0.71], fa = Math.atan2(fy, fx), previo = (h as any).blancoTactil;
  let best: any = null, bd = Infinity;
  for (const m of j.monstruos) if (!m.muerto && !m.dueno && (m as any).estado !== 'surgir') {
    const d = dist(m.x, m.y, h.x, h.y); if (d > 9.5) continue;
    let da = Math.abs(Math.atan2(m.y - h.y, m.x - h.x) - fa); if (da > Math.PI) da = Math.PI * 2 - da;
    const p = d * (1 + 0.6 * (da / Math.PI)) * (m === previo ? 0.8 : 1);
    if (p < bd) { bd = p; best = m; }
  }
  return best ? [best.x, best.y] : [h.x + fx * 4, h.y + fy * 4];
}
const tactilAhora = () => tiro.tactil && !(globalThis as any).__tiroTactilViejo;

// ------------------------------------------------------------------ pociones
/**
 * El efecto de una poción especial. Devuelve false si no es especial (beberPocion sigue con lo suyo). Los frascos se tiran
 * hacia el cursor (desde el cinturón o con la mira); los demás se beben.
 */
export function beberEspecial(j: Juego, o: Objeto, destino?: [number, number]): boolean {
  if (pocionesViejas() || !esEspecial(o)) return false;
  const h = j.heroe, v = valorPocion(o), tam = o.tam ?? 0;
  if (esLanzable(o)) { tirarFrasco(j, o, destino ?? (tactilAhora() ? blancoFrasco(j) : cursor)); return true; }
  if (o.pocion === 'antidoto') {
    h.veneno = 0; h.venenoDps = 0;
    h.buffs.antidoto = { t: v, bonos: { res_veneno: 40 + tam * 15 }, hab: 'antidoto' } as any; recalc(j);
    msg(j, [`El veneno se va. Resistencia al veneno +${40 + tam * 15}% durante ${v} s.`, `The poison fades. Poison resistance +${40 + tam * 15}% for ${v} s.`], '#7ce070');
    particulas(j, h.x, h.y, 14, 'chispa', '#70e060', 0.7, 40);
  } else if (o.pocion === 'deshielo') {
    h.frio = 0; h.congelado = 0;
    h.buffs.deshielo = { t: v, bonos: { res_frio: 40 + tam * 15 }, hab: 'deshielo' } as any; recalc(j);
    msg(j, [`El frío se suelta de los huesos. Resistencia al frío +${40 + tam * 15}% durante ${v} s.`, `The cold lets go of your bones. Cold resistance +${40 + tam * 15}% for ${v} s.`], '#ffa860');
    particulas(j, h.x, h.y, 14, 'brasa', '#ff9a40', 0.8, 40);
  } else if (o.pocion === 'aguante') {
    // el aguante lo hace otra sesión (correr cansa): acá solo se le avisa cuánto sube
    (window as any).__aguanteSube?.(v);
    msg(j, ['Respiras hondo. Las piernas vuelven a ser tuyas.', 'You breathe deep. Your legs are yours again.'], '#f2c050');
    particulas(j, h.x, h.y, 12, 'chispa', '#f2c050', 0.7, 40);
  }
  (h as any).bebio = { t: j.t, tipo: o.pocion }; (h as any).bebioCol = -1;
  Sonido.efecto(!(globalThis as any).__sonidosReglasViejos && (o.pocion === 'antidoto' || o.pocion === 'deshielo') ? o.pocion : 'pocion');
  return true;
}
/** Tira un frasco hacia (x, y): un arco de 0,55 s, revienta en vidrio y deja fuego o una nube de veneno. */
export function tirarFrasco(j: Juego, o: Objeto, [x, y]: [number, number]) {
  const h = j.heroe; if (h.muerto) return;
  // a lo sumo 9 casillas: más lejos cae en el borde de ese alcance
  const dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy) || 1, r = Math.min(9, d);
  let tx = h.x + (dx / d) * r, ty = h.y + (dy / d) * r;
  if (!pasable(j.zona, tx, ty)) { const q = libreCerca(j.zona, tx, ty); tx = q[0] + 0.5; ty = q[1] + 0.5; }
  const fuego = o.pocion === 'fuego', dano = danoFrasco(o, h.d.nivel);
  // el frasco del alquimista ya tiene su dibujo (vidrio que revienta con lo que trae); el poder es solo para eso y para lo que deja
  const hab = HABILIDADES.find((q) => q.id === (fuego ? 'bomba_ignea' : 'frasco_peste'));
  j.proyectiles.push({ x: h.x, y: h.y, z: 30, vx: 0, vy: 0, vida: 9, dano: fuego ? dano : [Math.round(dano[0] * 0.3), Math.round(dano[1] * 0.3)], elem: fuego ? 'fuego' : 'veneno',
    deHeroe: true, perfora: false, explota: fuego ? 2.2 + (o.tam ?? 0) * 0.3 : 2.4 + (o.tam ?? 0) * 0.3, efecto: 'frasco', golpeados: new Set(), buscador: false, radio: 0.4, t: 0,
    arco: { x0: h.x, y0: h.y, x1: tx, y1: ty, t: 0, T: 0.55, n: 0 }, hab, nivelHab: 1 } as any);
  // el brazo que tira: la pose de lanzar, sin resolver ningún poder
  h.dir = dirDe(tx - h.x, ty - h.y); h.acc = 'lanzar'; h.t = 0; h.dur = 0.42; h.golpeEn = 0.2; h.golpeo = true; h.camino = null; h.destino = null;
  Sonido.efecto('tajo', { tono: 1.6, vol: 0.5 });
}

// ------------------------------------------------------------------ la mira (clic derecho en un frasco de la bolsa)
/** El frasco que se va a tirar con el próximo clic en el mundo (la bolsa queda cerrada mientras se apunta). */
export const mira: { o: Objeto | null; quitar: (() => void) | null } = { o: null, quitar: null };
export function apuntar(o: Objeto, quitar: () => void) { mira.o = o; mira.quitar = quitar; }
/** Tira el frasco de la mira a (x, y) (el botón «Tirar» del táctil y el clic en el mundo). */
export function tirarMira(j: Juego, p: [number, number]) { const o = mira.o; if (!o) return; mira.o = null; tirarFrasco(j, o, p); mira.quitar?.(); mira.quitar = null; }
/** Guarda el frasco sin tirarlo (Esc, o «Guardar» en el táctil). */
export function guardarMira() { mira.o = null; mira.quitar = null; }
/** Lo llama main.ts en `controlar` con el punto del mundo bajo el cursor: si se está apuntando, el clic tira. */
export function controlTiro(j: Juego, mx: number, my: number, sobreUI: boolean, clicIzq: boolean, clicDer: boolean, esc: boolean): boolean {
  cursorMundo(mx, my);
  if (!mira.o) return false;
  if (esc || j.heroe.muerto) { mira.o = null; mira.quitar = null; return false; }
  if (sobreUI) return false;
  if (clicIzq || clicDer) { tirarMira(j, [mx, my]); return true; }
  return false;
}

// ------------------------------------------------------------------ cofres con llave
/** Antes de abrir un cofre: si pide llave y no hay, avisa y no se abre (false). Con llave la gasta. */
export function abrirConLlave(j: Juego, o: { id: string; dato?: any; cx: number; cy: number }): boolean {
  if (!cofrePideLlave(o)) return true;
  const d = j.heroe.d;
  if (!gastarLlave(d)) {
    const t = (j as any).avisoLlave ?? 0;
    if (j.t - t > 1.2) { (j as any).avisoLlave = j.t; msg(j, ['Está cerrado con llave. La curandera vende llaves, y a veces se les caen a los muertos.', 'It is locked. The healer sells keys, and the dead sometimes drop them.'], '#d8b070'); }
    Sonido.efecto('cerrado' as any);
    particulas(j, o.cx + 0.5, o.cy + 0.5, 4, 'chispa', '#c0a070', 0.3, 18);
    return false;
  }
  Sonido.efecto('llave' as any);
  const q = llavesDe(d);
  msg(j, q ? [`La llave gira. Te quedan ${q}.`, `The key turns. You have ${q} left.`] : ['La llave gira. Era la última.', 'The key turns. It was your last.'], '#d8c090');
  return true;
}

// ------------------------------------------------------------------ al morir y al soltar
/** Lo de más que suelta un monstruo (llaves, trofeos, el botín del Sueño). */
export function caidasExtra(j: Juego, m: { def: { id: string; jefe?: boolean }; calidad: number; nivel: number; dueno?: any }): Caida[] {
  if (m.dueno) return [];
  return extrasMuerte({ id: m.def.id, jefe: !!m.def.jefe, calidad: m.calidad, nivel: m.nivel }, j.zona.id, j.heroe.c.hallazgo, j.heroe.c.oro_extra, j.heroe.d.clase);
}
/** Lo que cae al mundo cae sin identificar (si es de su rareza). */
export function alSoltar(caidas: Caida[]) { for (const c of caidas) if (c.obj) marcarSinIdentificar(c.obj); }

// ------------------------------------------------------------------ la herida roja
/** El portal al Sueño de Vesperio: queda abierto en la partida (campo opcional `herida` del héroe: los trofeos ya se gastaron). */
export function abrirHerida(j: Juego): boolean {
  if (j.zona.id !== 'a1_refugio') return false;
  const h = j.heroe, q = libreCerca(j.zona, h.x + 2.5, h.y - 1.5);
  if ((globalThis as any).__heridaSuelta) (j as any).herida = { cx: q[0], cy: q[1] }; else (j.heroe.d as any).herida = { cx: q[0], cy: q[1] };
  ponerHerida(j);
  j.sacudida = Math.max(j.sacudida, 0.6); j.congela = Math.max(j.congela ?? 0, 0.12);
  efecto(j, 'explosion_fuego', q[0] + 0.5, q[1] + 0.5, 0, 1.4);
  particulas(j, q[0] + 0.5, q[1] + 0.5, 40, 'sangre', '#a01020', 1.6, 60);
  Sonido.efecto('portal', { tono: 0.6 }); Sonido.efecto('trueno' as any, { vol: 0.5 });
  msg(j, ['El relicario se abre solo. En el aire del Refugio queda una herida roja que respira. Del otro lado alguien canta.', 'The reliquary opens by itself. In the air of the Refuge hangs a red wound that breathes. On the other side someone sings.'], '#ff5050');
  return true;
}
function ponerHerida(j: Juego) {
  const hr = (((globalThis as any).__heridaSuelta ? (j as any).herida : (j.heroe.d as any).herida)) as { cx: number; cy: number } | undefined; if (!hr || j.zona.id !== 'a1_refugio') return;
  if (j.zona.salidas.some((s) => s.destino === ZONA_SUENO)) return;
  j.zona.salidas.push({ cx: hr.cx, cy: hr.cy, destino: ZONA_SUENO, entrada: 'herida', nombre: ZONAS[ZONA_SUENO]?.nombre ?? ['El Sueño de Vesperio', 'Vesperio\'s Dream'] });
  // al volver del Sueño se aparece junto a la herida (entrarZona busca 'salida_' + la zona de donde viene)
  j.zona.entradas['salida_' + ZONA_SUENO] = [hr.cx + 1, hr.cy + 1];
}
/** Cada cuadro: la herida vuelve a estar si se sale y se vuelve al Refugio; las mejoras de las pociones se apagan. */
export function pasoD2(j: Juego, dt: number) {
  if (relicarioViejo()) return;
  void dt;
  ponerHerida(j);
  // la herida late: sangre que sube de la grieta
  const hr = (((globalThis as any).__heridaSuelta ? (j as any).herida : (j.heroe.d as any).herida)) as { cx: number; cy: number } | undefined;
  if (hr && j.zona.id === 'a1_refugio' && dist(j.heroe.x, j.heroe.y, hr.cx, hr.cy) < 22 && Math.random() < 0.3) particulas(j, hr.cx + 0.5 + (Math.random() - 0.5), hr.cy + 0.5 + (Math.random() - 0.5), 1, 'sangre', '#b01828', 0.4, 40 + Math.random() * 40);
  void clamp; void cant;
}
