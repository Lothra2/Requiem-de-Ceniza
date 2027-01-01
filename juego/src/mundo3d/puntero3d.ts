// El puntero de la página en 3D (31 dic 2026, Rick: «Mejora el puntero, quiero algo AAA también»). Antes era un dibujito quieto que el juego pintaba dentro del cuadro: llegaba tarde a donde estaba la mano y si el juego se trababa, se
// trababa con él. Ahora es el puntero del sistema con nuestras imágenes: lo mueve la tarjeta y va pegado a la mano aunque el juego baje de cuadros. Es una garra de hierro quemado con la brasa de la Marca en la punta, y la punta es el punto
// exacto del clic. Dice qué va a pasar antes de que pase: se abre en hoja y arde sobre un enemigo, baja y se vuelve vela sobre quien habla, se abre sobre lo que se toma, apunta hacia donde lleva una puerta, se apaga y humea donde no se
// puede, y con un poder elegido la punta es de su elemento. En los menús lleva una gota de sangre. Con el dedo no hay puntero, pero sí lo que dice: la brasa salta donde tocas y el que se va a llevar tu próximo golpe lleva el canto prendido.
// Las imágenes las arma puntero_arma.ts. `__punteroViejo` vuelve al de siempre. `__punteroLienzo` lo pinta en el lienzo, como donde el navegador no deja cambiar el del sistema (el iPad con trackpad).
import { ctx, E, ESCALA, H, RES, W, ZM, lienzo } from '../nucleo/lienzo';
import { esIOS } from '../motor/memoria_tactil';
import { costoMana, habilidadDe, type Juego, type Monstruo } from '../juego/mundo';
import { nivelHab } from '../juego/heroe';
import { estadoMision } from '../juego/historia';
import { pasable, type Salida } from '../mundo/zona';
import { aMundo, aPantUI, type Pick } from '../render/escena';
import { ui } from '../ui/juego_ui';
import { opciones } from '../ui/menus';
import { m3, pintor, RAIZ } from './escena3d';
import { TIPO } from './materia';
import { calidad } from './luz';
import { seEsconde } from './acecho3d';
import { Armador, claveDe, type Cuadro, type Hecho } from './puntero_arma';
import { colorDe, DE_PODER, type Elem } from './puntero_colores';
import { proximoGolpe } from './puntero_blanco';
import { HuellaBrasa3D } from './puntero_huella3d';

const G = globalThis as any, TAU = Math.PI * 2, viejo = () => !!G.__punteroViejo, azar = Math.random;
type Rumbo = 'e' | 'ne' | 'n' | 'no' | 'o' | 'so' | 's' | 'se'; const RUMBOS: Rumbo[] = ['e', 'ne', 'n', 'no', 'o', 'so', 's', 'se'];
/** Qué está diciendo: `senala:hielo`, `hoja`, `habla`, `toma`, `va:ne`, `nada` (no se puede), `menu`. */
type Dice = string;

// ------------------------------------------------------------------ el tamaño
/** Los tres tamaños de Opciones (el mediano no se guarda). */
export const TALLAS = ['chico', 'mediano', 'grande'] as const;
const FACTOR = { chico: 0.76, mediano: 1, grande: 1.34 };
/** Puntos CSS por unidad de la garra: la misma parte de la pantalla a 1080 que a 1440. Ninguna imagen pasa de los 128 puntos que acepta Chrome. */
const talla = (): number => Math.max(0.7, Math.min(2, Math.max(0.74, innerHeight / 1080) * (FACTOR[(opciones.puntero ?? 'mediano') as keyof typeof FACTOR] ?? 1)));
let U = 1, D = 1;

// ------------------------------------------------------------------ las imágenes
let A: Armador | null = null, pidiendo = false; const hechas = new Map<string, { h: Hecho; url: string; css: Map<string, string> }>(); let percha: HTMLDivElement | null = null;
/** Donde el navegador no deja poner un puntero propio, se pinta en el lienzo como antes. */
const SISTEMA = !esIOS && typeof CSS !== 'undefined' && CSS.supports('cursor', 'url("data:image/png;base64,AA") 1 1, default');
const CONJUNTO = SISTEMA && (CSS.supports('cursor', 'image-set(url("a.png") 1.5x) 1 1, default') ? 'image-set' : CSS.supports('cursor', '-webkit-image-set(url("a.png") 2x) 1 1, default') ? '-webkit-image-set' : '');
const enSistema = () => SISTEMA && !G.__punteroLienzo;
async function trae(): Promise<void> { if (A || pidiendo) return; pidiendo = true; try { A = await Armador.trae(RAIZ + 'ui/puntero.webp'); } catch { setTimeout(() => { pidiendo = false; }, 4000); } }
function dame(q: Cuadro) {
  const k = claveDe(q); let v = hechas.get(k); if (v) return v; const h = A!.arma(q, U, D); v = { h, url: enSistema() ? h.c.toDataURL('image/png') : '', css: new Map() }; hechas.set(k, v);
  if (enSistema()) { const s = document.createElement('div'); s.style.setProperty('cursor', cssDe(v, 0, 0), 'important'); (percha ??= cuelga()).appendChild(s); } return v;
}
/** Un rincón invisible que usa todas las imágenes: así el navegador las tiene listas y cambiar de una a otra no deja ver la flecha. */
function cuelga(): HTMLDivElement { const d = document.createElement('div'); d.id = 'percha-puntero'; d.style.cssText = 'position:fixed;left:-9px;top:-9px;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none'; d.setAttribute('aria-hidden', 'true'); document.body.appendChild(d); return d; }
const pon1 = (url: string) => (CONJUNTO ? `${CONJUNTO}(url("${url}") ${+D.toFixed(3)}x)` : `url("${url}")`);
/**
 * Lo que va en `cursor`. Chrome quita los punteros de más de 32 puntos cuando se asoman al borde de la ventana (para que nadie tape sus botones) y pasa al que sigue en la lista: ahí va el mismo dibujo, a la misma escala, recortado donde
 * termina la ventana. A pantalla completa no se nota, porque ahí lo cortaría igual el borde del monitor.
 */
function cssDe(v: { h: Hecho; url: string; css: Map<string, string> }, dx: number, dy: number, rec: [number, number, number, number] | null = null): string {
  const h = v.h, hx = Math.max(0, h.hx - dx), hy = Math.max(0, h.hy - dy), k = `${hx},${hy},${rec?.join() ?? ''}`; let s = v.css.get(k); if (s) return s; const w = h.w / D, a = h.h / D, L: string[] = [];
  const corta = (x0: number, y0: number, x1: number, y1: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round((x1 - x0) * D)); c.height = Math.max(1, Math.round((y1 - y0) * D)); c.getContext('2d')!.drawImage(h.c, -Math.round(x0 * D), -Math.round(y0 * D)); L.push(`${pon1(c.toDataURL('image/png'))} ${hx - x0} ${hy - y0}`); };
  if (rec) corta(...rec); else L.push(`${pon1(v.url)} ${hx} ${hy}`);
  if (w > 32 || a > 32) { const x0 = Math.max(0, Math.min(Math.floor(w) - 32, hx < w / 2 ? hx - 6 : hx - 25)), y0 = Math.max(0, Math.min(Math.floor(a) - 32, hy < a / 2 ? hy - 6 : hy - 25)); corta(Math.floor(x0), Math.floor(y0), Math.floor(x0) + Math.min(32, w), Math.floor(y0) + Math.min(32, a)); }
  s = L.join(', ') + ', default'; if (v.css.size > 60) v.css.clear(); v.css.set(k, s); return s;
}
let puesto = '';
function viste(s: string): void { if (s === puesto) return; puesto = s; document.documentElement.style.cursor = s; lienzo.style.cursor = 'inherit'; }
{ // los paneles de afuera del lienzo (copias, instalar) también llevan la garra, menos donde se escribe
  if (typeof document !== 'undefined' && SISTEMA) { const s = document.createElement('style'); s.textContent = 'html.garra body *:not(input):not(textarea) { cursor: inherit !important; }'; document.head.appendChild(s); }
}

// ------------------------------------------------------------------ qué dice
const rumboDe = (dx: number, dy: number): Rumbo => { const X = (dx - dy) * 16, Y = -(dx + dy) * 8; return RUMBOS[((Math.round(Math.atan2(Y, X) / (Math.PI / 4)) % 8) + 8) % 8]; };
function haciaDonde(j: Juego, s: Salida): Rumbo { const a = j.zona.entradas['salida_' + s.destino], h = j.heroe; let x = a ? s.cx - a[0] : 0, y = a ? s.cy - a[1] : 0; if (s.obj || Math.hypot(x, y) < 0.5) { x = s.cx + 0.5 - h.x; y = s.cy + 0.5 - h.y; } return rumboDe(x, y); }
/** ¿Se puede llegar cerca de ahí? (el clic en lo que no se pisa lleva a lo pisable más cercano: si queda lejos, no se puede) */
function sePisa(j: Juego, x: number, y: number): boolean { if (pasable(j.zona, x, y)) return true; for (let r = 1; r <= 2; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r && pasable(j.zona, x + a, y + b)) return true; return false; }
/** El elemento del poder elegido (el del botón derecho), y si alcanza el maná para lanzarlo. */
function poder(j: Juego): { el: Elem; ya: boolean } { const h = j.heroe, id = h.d.der; if (j.zona.tipo === 'pueblo' || !id || id === 'ataque') return { el: 'brasa', ya: true }; const hb = habilidadDe(id); if (hb.tipo === 'pasiva' || nivelHab(h.d, id, h.c) <= 0) return { el: 'brasa', ya: true }; return { el: DE_PODER[hb.elem] ?? 'brasa', ya: h.mana >= costoMana(j, hb) && !((h.recargas[id] ?? 0) > 0) }; }
let conPoder = true;
function decide(j: Juego | null, p: Pick | null): Dice {
  if (!j || ui.sobreUI || j.heroe.muerto || ui.izq === 'menu' || ui.mapa) return 'menu'; const po = poder(j); conPoder = po.ya;
  if (p) switch (p.tipo) {
    case 'monstruo': return 'hoja'; case 'npc': return 'habla'; case 'suelo': case 'objeto': return 'toma';
    case 'portal': return 'va:' + rumboDe((p.ref as { x: number }).x - j.heroe.x, (p.ref as { y: number }).y - j.heroe.y);
    case 'salida': { const s = p.ref as Salida; return s.sello && estadoMision(j.heroe.d, s.sello) === 0 ? 'nada' : 'va:' + haciaDonde(j, s); }
  }
  const [x, y] = aMundo(E.x / ZM, E.y / ZM); return sePisa(j, x, y) ? 'senala:' + po.el : 'nada';
}

// ------------------------------------------------------------------ los cuadros de cada cosa
const onda = (i: number, n: number) => Math.sin((i / n) * TAU), LENTO = 20;
/** Chispitas que suben (o copos que bajan) de la punta, una detrás de otra. */
const suben = (i: number, n: number, k: number, baja = false): [number, number, number, number][] => { const M: [number, number, number, number][] = []; for (let m = 0; m < k; m++) { const f = (i / n + m / k) % 1, v = m * 2.4 + 0.7; if (f > 0.72) continue; M.push(baja ? [1.6 + Math.sin(v * 3) * 2.2 + Math.sin(f * 5 + v) * 0.5, 1.6 + f * 9, 0.36, 0.72 * (1 - f / 0.72)] : [0.9 + Math.sin(v * 5) * 1.0 + Math.sin(f * 6 + v) * 0.7, -0.4 - f * 7.4, 0.40 - f * 0.18, 0.92 * (1 - f / 0.72) ** 0.7]); } return M; };
const gotea = (t: number): Partial<Cuadro> & { parche: string } => { const i = Math.min(4, Math.floor(t * 5.4)); return { parche: 'gota' + i }; };
interface Ahora { q: Cuadro; /** cuánto falta para el que sigue (s) */ dura: number }
let gotaEn = -9; /** cuándo se le cayó la gota */
/** El cuadro de un estado `t` segundos después de haber llegado. */
function vivo(d: Dice, t: number, now: number): Ahora {
  const c = (n: number, seg: number): [number, number] => [Math.floor((t / seg) * n) % n, seg / n];
  if (d === 'hoja') { const [i, s] = c(8, 0.72); return { q: { pose: 'hoja3', k: 0.92 + 0.08 * onda(i, 8), el: 'rojo', fuego: ['arde' + i, 'rojo', 0.66] }, dura: s }; }
  if (d === 'habla') { const [i, s] = c(8, 0.9); return { q: { pose: 'habla2', k: 0.42, el: 'vela', fuego: ['vela' + i, 'vela', 1] }, dura: s }; }
  if (d === 'toma') { const [i, s] = c(10, 1.7); return { q: { pose: 'toma2', k: 0.82 + 0.18 * onda(i, 10), el: 'brasa' }, dura: s }; }
  if (d.startsWith('va:')) { const [i, s] = c(10, 1.1), r = d.slice(3); return { q: { pose: r === 'no' ? 'senala' : 'va_' + r, k: 0.86 + 0.16 * onda(i, 10), el: 'brasa' }, dura: s }; }
  if (d === 'nada') { const [i, s] = c(12, 1.3); return { q: { pose: 'senala', k: 0, el: 'brasa', humo: ['humo' + i, Math.min(1, 0.35 + t * 1.6)] }, dura: s }; }
  if (d === 'menu') { const g = now - gotaEn, q: Cuadro = { pose: 'senala', k: 0.34, el: 'brasa', parche: 'gota0' }; if (g < 0.16) return { q, dura: 0.16 }; const i = Math.min(4, Math.floor((g - 0.16) / 0.17)); q.parche = 'gota' + i; return { q, dura: i < 4 ? 0.17 : 9 }; }
  const el = d.slice(7) as Elem, ya = conPoder ? 1 : 0.42;
  switch (el) {
    case 'fuego': { const [i, s] = c(10, 0.86); return ya < 1 ? { q: { pose: 'senala', k: 0.3, el }, dura: 9 } : { q: { pose: 'senala', k: 1, el, fuego: ['llama' + i, 'fuego', 1] }, dura: s }; }
    case 'sombra': { const [i, s] = c(10, 1.0); return ya < 1 ? { q: { pose: 'senala', k: 0.3, el }, dura: 9 } : { q: { pose: 'senala', k: 0.95, el, fuego: ['llama' + i, 'sombra', 1] }, dura: s }; }
    case 'rayo': { const S = [0, -1, 1, 2, -1, -1, 3, -1, 4, 5, -1, -1, 6, -1, 7, -1], [i, s] = c(16, 1.2), r = S[i]; return ya < 1 ? { q: { pose: 'senala', k: 0.3, el }, dura: 9 } : { q: { pose: 'senala', k: r >= 0 ? 1.05 : 0.7, el, ...(r >= 0 ? { fuego: ['rayo' + r, 'rayo', 0.92] as [string, Elem, number] } : {}) }, dura: s }; }
    case 'hielo': { const [i, s] = c(LENTO, 2.6); return { q: { pose: 'senala', k: (0.78 + 0.22 * onda(i, LENTO)) * ya, el, parche: 'hielo', ...(ya === 1 ? { motas: suben(i, LENTO, 2, true) } : {}) }, dura: s }; }
    case 'luz': { const [i, s] = c(LENTO, 2.4); return { q: { pose: 'senala', k: 0.85 * ya, el, ...(ya === 1 ? { estrella: 0.72 + 0.28 * onda(i, LENTO), motas: suben(i, LENTO, 2) } : {}) }, dura: s }; }
    case 'veneno': case 'sangre': { const g = t % 2.7; return { q: { pose: 'senala', k: (el === 'veneno' ? 0.8 : 0.4) * ya, el, ...(el === 'veneno' ? { tinte: 'veneno' as const } : {}), ...gotea(Math.max(0, g - 0.2)) }, dura: 0.18 }; }
  }
  const [i, s] = c(LENTO, 2.6); return { q: { pose: 'senala', k: 0.80 + 0.22 * onda(i, LENTO), el: 'brasa', motas: suben(i, LENTO, 2) }, dura: s };
}
/** Los dos o tres cuadros con que pasa de una cosa a otra. El primero ya se ve en el mismo cuadro en que cambia. */
function camino(de: Cuadro, a: Dice, now: number): Cuadro[] {
  const f = vivo(a, 0, now).q, P: Cuadro[] = [], base = (pose: string, el: Elem, k: number): Cuadro => ({ pose, el, k }), deRumbo = de.pose === 'senala' ? 3 : de.pose.startsWith('va_') ? RUMBOS.indexOf(de.pose.slice(3) as Rumbo) : -1, aRumbo = f.pose === 'senala' ? 3 : f.pose.startsWith('va_') ? RUMBOS.indexOf(f.pose.slice(3) as Rumbo) : -1;
  // lo que estaba abierto se cierra primero
  const cierra: Record<string, string> = { hoja3: 'hoja1', hoja2: 'hoja1', habla2: 'habla1', toma2: 'toma1', cierra: 'toma1' }; if (cierra[de.pose] && f.pose !== de.pose) P.push(base(cierra[de.pose], de.el, Math.min(0.7, de.k))); else if (deRumbo >= 0 && deRumbo !== 3 && aRumbo < 0) P.push(base('senala', 'brasa', 0.6));
  if (a === 'hoja') P.push(base('hoja1', 'rojo', 0.6), base('hoja2', 'rojo', 0.85)); else if (a === 'habla') P.push(base('habla1', 'vela', 0.35)); else if (a === 'toma') P.push(base('toma1', 'brasa', 0.75));
  else if (deRumbo >= 0 && aRumbo >= 0 && deRumbo !== aRumbo) { let g = ((aRumbo - deRumbo + 12) % 8) - 4; const n = Math.abs(g) >= 4 ? 2 : 1; for (let r = deRumbo; Math.abs(g) > n; ) { const paso = Math.sign(g) * n; r = (r + paso + 8) % 8; g -= paso; P.push(base(r === 3 ? 'senala' : 'va_' + RUMBOS[r], 'brasa', 0.7)); } }
  else if (a === 'nada') P.push({ ...base('senala', de.el, 0.5) }, base('senala', de.el, 0.2)); else if (a.startsWith('senala') && deRumbo === 3 && de.el !== f.el) P.push(base('senala', de.el, 0.34), base('senala', f.el, 0.4));
  return P.slice(0, 3);
}

// ------------------------------------------------------------------ el reloj del puntero
let dice: Dice = '', llego = 0, cola: { q: Cuadro; hasta: number }[] = [], ult: Cuadro | null = null, sinJuego = 99, bajoEn = -9, aprieta: { en: number; pose: string } | null = null, sale = 0; const PASO = 0.028;
const hoy = () => performance.now() / 1000;
/** Cuánto se corre la garra del punto (puntos CSS): baja dos al hacer clic y vuelve; en una puerta recula y empuja hacia donde lleva, y la punta termina siempre en su sitio. */
function corre(now: number): [number, number] {
  const c = now - bajoEn; let x = 0, y = c < 0.05 ? 2 : c < 0.085 ? 1 : 0; if (dice.startsWith('va:') && !cola.length) { const i = RUMBOS.indexOf(dice.slice(3) as Rumbo), a = (i * Math.PI) / 4, f = ((now - llego) % 1.1) / 1.1, k = 3.2 * (f < 0.62 ? Math.sin((f / 0.62) * Math.PI * 0.5) ** 2 : 1 - ((f - 0.62) / 0.38) ** 0.6); x -= Math.cos(a) * k; y += Math.sin(a) * k; } return [Math.round(x * U), Math.round(y * U)];
}
let quiereRec: [number, number] = [-99, -99];
/** ¿Se asoma al borde de la ventana? Entonces, lo que se ve, de a cuatro puntos. */
function recorte(h: Hecho, dx: number, dy: number): [number, number, number, number] | null {
  const w = h.w / D, a = h.h / D; if (w <= 32 && a <= 32) return null; const [mx, my] = quiereRec, x = mx - (h.hx - dx), y = my - (h.hy - dy); if (x >= 0 && y >= 0 && x + w <= innerWidth && y + a <= innerHeight) return null; const q = (v: number) => Math.floor(v / 4) * 4;
  const x0 = x < 0 ? Math.min(h.hx, Math.ceil(-x / 4) * 4) : 0, y0 = y < 0 ? Math.min(h.hy, Math.ceil(-y / 4) * 4) : 0, x1 = x + w > innerWidth ? Math.max(h.hx + 1, q(innerWidth - x)) : w, y1 = y + a > innerHeight ? Math.max(h.hy + 1, q(innerHeight - y)) : a; return [x0, y0, Math.max(x0 + 1, Math.min(w, x1)), Math.max(y0 + 1, Math.min(a, y1))];
}
function toca(now: number): { h: Hecho; dx: number; dy: number } | null {
  if (!A) return null; const u = talla(), d = enSistema() ? Math.max(0.5, Math.min(4, devicePixelRatio || 1)) : RES / ESCALA; if (Math.abs(u - U) > 0.004 || Math.abs(d - D) > 0.004) { U = u; D = d; hechas.clear(); if (percha) percha.textContent = ''; calienta = 0; }
  while (cola.length && now >= cola[0].hasta) { cola.shift(); if (!cola.length) llego = now; } let q: Cuadro; if (cola.length) q = cola[0].q; else if (aprieta && now - aprieta.en < 0.12) q = { pose: aprieta.pose, k: 1.15, el: 'brasa' }; else { q = vivo(dice, now - llego, now).q; if (now - bajoEn < 0.085 && q.k > 0.05 && dice !== 'menu') q = { ...q, k: 1.35 }; }
  ult = q; const v = dame(q), [dx, dy] = corre(now); if (enSistema()) viste(cssDe(v, dx, dy, recorte(v.h, dx, dy))); return { h: v.h, dx, dy };
}
function cambia(a: Dice, now: number): void {
  if (a === dice) return; if (!dice || !ult || sinJuego > 3) { dice = a; llego = now; cola = []; return; } let t = now + PASO; const C = camino(ult, a, now); dice = a; llego = now; aprieta = null; cola = C.map((q) => ({ q, hasta: (t += PASO) - PASO }));
}
/** Los cuadros que se van a necesitar se arman de a poco, cuando el navegador está libre: así el primer enemigo no espera. */
let calienta = 0, calentando = false;
function precalienta(): void {
  if (calentando || !A || !enSistema()) return; const el = dice.startsWith('senala') ? dice : 'senala:brasa', L: (() => void)[] = []; const de = (d: Dice, seg: number, n: number) => { for (let i = 0; i < n; i++) L.push(() => void dame(vivo(d, (i + 0.5) * (seg / n), hoy() + 99).q)); };
  de('menu', 1, 1); de(el, 2.6, LENTO); for (const [p, e, k] of [['hoja1', 'rojo', 0.6], ['hoja2', 'rojo', 0.85], ['habla1', 'vela', 0.35], ['toma1', 'brasa', 0.75], ['cierra', 'brasa', 1.15], ['hoja1', 'rojo', 0.7], ['habla1', 'vela', 0.42], ['toma1', 'brasa', 0.7]] as [string, Elem, number][]) L.push(() => void dame({ pose: p, el: e, k })); de('hoja', 0.72, 8); de('habla', 0.9, 8); de('toma', 1.7, 10); de('nada', 1.3, 12); if (el !== 'senala:brasa') de('senala:brasa', 2.6, LENTO); for (const r of RUMBOS) de('va:' + r, 1.1, 5);
  if (calienta >= L.length) return; calentando = true; const libre = (f: (d?: IdleDeadline) => void) => (G.requestIdleCallback ? G.requestIdleCallback(f, { timeout: 300 }) : setTimeout(f, 60)), u0 = U;
  const sigue = (dl?: IdleDeadline) => { if (U !== u0) { calentando = false; return; } const t0 = performance.now(); do { L[calienta++]?.(); } while (calienta < L.length && performance.now() - t0 < Math.min(6, Math.max(2, dl?.timeRemaining?.() ?? 0))); if (calienta < L.length) libre(sigue); else calentando = false; }; libre(sigue);
}

// ------------------------------------------------------------------ chispas y gotas (en el lienzo, encima de todo)
interface Chispa { x: number; y: number; vx: number; vy: number; t: number; dur: number; el: Elem; r: number; /** sangre: cae y salpica */ gota?: boolean; grande?: boolean; piso?: number }
let S: Chispa[] = [], tPinta = 0; const BRILLOS = new Map<string, HTMLCanvasElement>();
function brillo(el: Elem): HTMLCanvasElement { let c = BRILLOS.get(el); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d')!, d = x.createImageData(32, 32); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const r = Math.hypot(i - 15.5, j - 15.5) / 15.5, v = Math.max(0, 1 - r) ** 2, [a, b, z] = colorDe(el, 0.34 + 0.4 * v), o = (j * 32 + i) * 4; d.data[o] = a; d.data[o + 1] = b; d.data[o + 2] = z; d.data[o + 3] = 255 * v * 0.8; } x.putImageData(d, 0, 0); BRILLOS.set(el, c); return c; }
const elAhora = (): Elem => (dice.startsWith('senala:') ? (dice.slice(7) as Elem) : dice === 'hoja' ? 'rojo' : dice === 'habla' ? 'vela' : 'brasa'), esc = () => 1 / Math.max(0.5, ESCALA);
function salta(x: number, y: number, n: number, f: number, el: Elem, vx = 0, vy = 0): void { const k = esc() * Math.max(1, U); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (azar() - 0.5) * 2.5, v = f * (0.45 + azar() * 0.75) * k; S.push({ x, y, vx: Math.cos(a) * v + vx * (0.6 + azar() * 0.5), vy: Math.sin(a) * v + vy * (0.6 + azar() * 0.5), t: 0, dur: 0.24 + azar() * 0.34, el, r: (0.9 + azar() * 0.9) * k }); } if (S.length > 90) S.splice(0, S.length - 90); }
function salpica(x: number, y: number, n: number, f: number, vx = 0, vy = 0): void { const k = esc() * Math.max(1, U); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (azar() - 0.5) * 2.2, v = f * (0.35 + azar() * 0.7) * k; S.push({ x, y, vx: Math.cos(a) * v + vx * (0.6 + azar() * 0.5), vy: Math.sin(a) * v + vy * (0.6 + azar() * 0.5), t: 0, dur: 0.34 + azar() * 0.2, el: 'sangre', r: (0.8 + azar() * 1.0) * k, gota: true }); } }
let gotaC: { c: HTMLCanvasElement; u: number } | null = null;
function pintaChispas(): void {
  const now = performance.now(), dt = Math.min(0.05, (now - tPinta) / 1000); tPinta = now; if (!S.length) return; const k = esc() * Math.max(1, U), V: Chispa[] = []; ctx.save();
  for (const s of S) {
    s.t += dt; if (s.t >= s.dur) { if (s.grande) salpicaduras(s, V); continue; } const g = s.gota || s.grande ? 900 : 260; s.vy += g * k * dt; const r = Math.exp(-(s.gota || s.grande ? 0.3 : 2.4) * dt); s.vx *= r; s.vy *= s.grande ? 1 : r; s.x += s.vx * dt; s.y += s.vy * dt; V.push(s); const f = s.t / s.dur;
    if (s.grande && gotaC) { const l = gotaC.c, w = l.width / (RES || 1), h = l.height / (RES || 1); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; ctx.drawImage(l, s.x - w / 2, s.y - h * 0.3, w, h); continue; }
    if (s.gota) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, (1 - f) * 3); const L = Math.hypot(s.vx, s.vy) * 0.016, a = Math.atan2(s.vy, s.vx), q = s.r * 0.95; ctx.strokeStyle = '#4a0203'; ctx.lineWidth = q * 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s.x - Math.cos(a) * L, s.y - Math.sin(a) * L); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.strokeStyle = '#c4120c'; ctx.lineWidth = q * 0.8; ctx.stroke(); continue; }
    // la chispa: su resplandor, la cola y el corazón, enfriándose
    ctx.globalCompositeOperation = 'lighter'; const h = (1 - f) ** 0.8, b = brillo(s.el), R = s.r * (3.2 + 2 * h); ctx.globalAlpha = 0.55 * h; ctx.imageSmoothingEnabled = true; ctx.drawImage(b, s.x - R, s.y - R, R * 2, R * 2); const [cr, cg, cb] = colorDe(s.el, 0.36 + 0.58 * h), L = Math.min(9 * k, Math.hypot(s.vx, s.vy) * 0.022), a = Math.atan2(s.vy, s.vx); ctx.globalAlpha = Math.min(1, h * 1.6); ctx.strokeStyle = `rgb(${cr},${cg},${cb})`; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.6 / (RES || 1), s.r * (0.45 + 0.5 * h)); ctx.beginPath(); ctx.moveTo(s.x - Math.cos(a) * L, s.y - Math.sin(a) * L); ctx.lineTo(s.x + 0.01, s.y); ctx.stroke();
  }
  ctx.restore(); S = V;
}
function salpicaduras(s: Chispa, V: Chispa[]): void { const k = esc() * Math.max(1, U); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (azar() - 0.5) * 2.4, v = (60 + azar() * 90) * k; V.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dur: 0.22 + azar() * 0.16, el: 'sangre', r: (0.6 + azar() * 0.7) * k, gota: true }); } }
/** La gota que se suelta de la punta. */
function sueltaGota(): void { const now = hoy(); if (now - gotaEn < 0.36) { if (now - gotaEn > 0.1) salpica(E.x, E.y, 2, 90); gotaEn = now; return; } gotaEn = now; const k = esc() * U; if (A) { if (!gotaC || Math.abs(gotaC.u - U * RES / ESCALA) > 0.01) gotaC = { c: A.arma({ pose: 'cae', k: 0, el: 'brasa' }, U, RES / ESCALA).c, u: (U * RES) / ESCALA }; S.push({ x: E.x + 4 * k, y: E.y + 7 * k, vx: 0, vy: 30 * k, t: 0, dur: 0.30, el: 'sangre', r: k, grande: true }); } }

// ------------------------------------------------------------------ el canto del enemigo y la huella del piso
const FILO = { m: null as Monstruo | null, k: 0, a: null as any, t: 0 };
/** Al que tienes debajo (o al que se va a llevar tu próximo golpe) se le prende el canto: luz.ts lo pinta en el filo de su silueta. */
function filo(m: Monstruo | null, fuerza: number, dt: number): void {
  const M = m3.M; if (!M) { FILO.m = null; FILO.a = null; FILO.k = 0; return; } const F = FILO, quita = () => { const u = F.a?.c?.u?.uTipo; if (u && u.value === TIPO.cuerpo + 20) { u.value = TIPO.cuerpo; F.a.c.s && ((F.a.c.s as any).uniformsNeedUpdate = true); } F.a = null; };
  if (m !== F.m) { if (F.k > 0.02 && !m) { /* se apaga de a poco sobre el mismo */ } else { quita(); F.m = m; F.k = m ? Math.max(F.k * 0.5, 0.45) : 0; F.t = 0; } } F.t += dt; const quiere = m && m === F.m ? fuerza : 0; F.k += (quiere - F.k) * Math.min(1, dt * (quiere > F.k ? 22 : 9)); if (F.k < 0.02 && !m) { quita(); F.m = null; }
  if (F.m) { const a = M.actores.get(F.m); if (a !== F.a) { quita(); if (a) F.a = a; } const u = F.a?.c?.u?.uTipo; if (u && u.value === TIPO.cuerpo) u.value = TIPO.cuerpo + 20; } const f = pintor().u.uFilo?.value; if (f) f.set(3.1, 0.50, 0.045, F.k);
}
let ultDestino: unknown = null, apreto = 0; const huellas = new WeakMap<object, HuellaBrasa3D>();
function huella(j: Juego): void {
  const h = j.heroe, M = m3.M; if (!M) return; if (E.clicIzq) apreto = hoy(); const nuevo = h.destino && (h.destino as unknown) !== ultDestino; if (nuevo) ultDestino = h.destino;
  const suelta = E.soltoIzq && hoy() - apreto > 0.3 && !!h.destino; if (!(E.clicIzq && nuevo) && !suelta) return; if (ui.sobreUI || h.objetivo || h.recoger || h.hablar || h.usar || (h as any).salida || (h as any).portal || E.palanca?.viva || h.muerto) return;
  const c = h.camino, f = c?.length ? c[c.length - 1] : (h.destino as [number, number]); if (!f || Math.hypot(f[0] - h.x, f[1] - h.y) < 0.9) return; const p = c && c.length > 1 ? c[c.length - 2] : [h.x, h.y]; let H3 = huellas.get(M); if (!H3) { huellas.set(M, (H3 = new HuellaBrasa3D(M))); M.extra.push(H3); } H3.pon(f[0], f[1], Math.atan2(f[1] - p[1], f[0] - p[0]));
}

// ------------------------------------------------------------------ lo que oye del ratón y del dedo
let velX = 0, velY = 0, mT = 0, mX = 0, mY = 0, chispaT = 0, serie = 0;
function alMover(e: MouseEvent): void {
  quiereRec = [e.clientX, e.clientY]; const t = e.timeStamp / 1000, dt = Math.max(0.004, t - mT); if (dt < 0.1) { const a = Math.min(1, dt * 40); velX += ((e.clientX - mX) / dt - velX) * a; velY += ((e.clientY - mY) / dt - velY) * a; } else { velX = velY = 0; serie = 0; } mT = t; mX = e.clientX; mY = e.clientY; if (viejo() || E.tactil || !A || sinJuego > 3 || ui.mano) return;
  // tres o cuatro chispas cuando la mano va rápido (en los menús, gotas)
  const v = Math.hypot(velX, velY), now = hoy(); if (v < 900) { if (now - chispaT > 0.25) serie = 0; } else if (v > 1500 && serie < 4 && now - chispaT > 0.028) { chispaT = now; serie++; const r = lienzo.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H, k = esc() * 0.16; if (dice === 'menu') salpica(x, y, 1, 40, velX * k, velY * k); else if (dice !== 'nada') salta(x, y, 1, 60, elAhora(), velX * k, velY * k); }
  if (enSistema() && dice) toca(now);
}
function alApretar(e: MouseEvent): void {
  if (viejo() || !A || sinJuego > 3 || ui.mano) return; const now = hoy(); bajoEn = now; const r = lienzo.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
  if (dice === 'menu') sueltaGota(); else if (dice !== 'nada') { salta(x, y, dice === 'hoja' ? 7 : 5, 130, elAhora()); if (dice === 'toma') aprieta = { en: now, pose: 'cierra' }; } if (enSistema()) toca(now);
}
function alTocar(e: TouchEvent): void { // donde tocas salta la brasa (menos en el pulgar que lleva la palanca)
  if (viejo()) return; const r = lienzo.getBoundingClientRect(); for (const t of e.changedTouches) { const x = ((t.clientX - r.left) / r.width) * W, y = ((t.clientY - r.top) / r.height) * H; if (E.zonaPalanca && hoy() * 1000 - (E.zonaT ?? 0) < 400 && E.zonaPalanca(x, y)) continue; salta(x, y, 7, 190, 'brasa'); const k = esc(); S.push({ x, y, vx: (azar() - 0.5) * 40 * k, vy: -210 * k, t: 0, dur: 0.5, el: 'brasa', r: 2.6 * k }); }
}
if (typeof window !== 'undefined') { window.addEventListener('mousemove', alMover, { passive: true }); window.addEventListener('mousedown', alApretar, { passive: true }); lienzo.addEventListener('touchstart', alTocar, { passive: true }); }

// ------------------------------------------------------------------ el gancho
/** Un cuadro. Lo llama `dibujarCursor` (ui/juego_ui.ts), siempre lo último que se pinta. Devuelve true si el de siempre no tiene que dibujarse. */
let tAntes = 0;
export function puntero3d(_tipo: string, j: Juego | null = null, p: Pick | null = null): boolean {
  const now = hoy(), dt = Math.min(0.1, now - tAntes); tAntes = now; if (viejo()) { if (puesto) { puesto = ''; document.documentElement.style.cursor = ''; lienzo.style.cursor = ''; document.documentElement.classList.remove('garra'); } filo(null, 0, 1); return false; }
  if (E.tactil) { // con el dedo: la marca y las chispas
    if (puesto !== 'none' && SISTEMA && puesto) viste('none'); if (j && m3.M) { const b = ui.izq || ui.der || ui.mapa ? null : proximoGolpe(j), v = b && !seEsconde(b) && !(b as any).surgiendo && !(b as any).ciego3d /* (a quien no se ve no se lo marca: el Palacio Ahogado) */ ? enPantalla(b) : false, d = b ? Math.hypot(b.x - j.heroe.x, b.y - j.heroe.y) : 99; marcado = v ? b : null; filo(marcado, d < 6 ? 0.85 : 0.55, dt); if (marcado) brasitas(marcado, dt); huella(j); } pintaChispas(); return !ui.mano;
  }
  void trae(); if (!A) { if (now < 6) return true; return false; } sinJuego = 0; if (ui.mano) { if (enSistema()) viste('none'); pintaChispas(); dice = ''; return false; } // (con algo en la mano, el puntero es eso)
  if (enSistema()) document.documentElement.classList.add('garra'); cambia(decide(j, p), now); if (j && m3.M) { filo(p?.tipo === 'monstruo' ? (p.ref as Monstruo) : null, 1, dt); huella(j); }
  pintaChispas(); const r = toca(now); if (!enSistema() && r) { const k = 1 / RES; ctx.save(); ctx.imageSmoothingEnabled = false; const x = Math.round(E.x * RES - (r.h.hx - r.dx) * D) * k, y = Math.round(E.y * RES - (r.h.hy - r.dy) * D) * k; ctx.drawImage(r.h.c, x, y, r.h.w * k, r.h.h * k); ctx.restore(); }
  if (now - sale > 0.5) { sale = now; precalienta(); } return true;
}
let marcado: Monstruo | null = null, brasaT = 0;
function enPantalla(m: Monstruo): boolean { const [x, y] = aPantUI(m.x, m.y); return x > 8 && x < W - 8 && y > 20 && y < H + 20; }
/** Una brasita que se le desprende cada tanto al marcado, de la espalda para arriba: dice «este» sin letreros ni aros. */
function brasitas(m: Monstruo, dt: number): void { brasaT -= dt; if (brasaT > 0) return; brasaT = calidad.movil ? 0.34 : 0.24; const M = m3.M!, a = M.actores.get(m); if (!a) return; const al = Math.min(4.6, a.c.md.alto * 2.19 * a.c.talla), g = azar() * TAU; M.motas.echa({ x: m.x + Math.cos(g) * 0.35, y: a.c.y + al * (0.45 + azar() * 0.5), z: m.y + Math.sin(g) * 0.35, vx: Math.cos(g) * 0.2, vy: 0.9 + azar() * 0.7, vz: Math.sin(g) * 0.2, dur: 0.55 + azar() * 0.45, r: 5.5, g: 1.7, b: 0.3, ta: 0.026, gr: -0.3, roce: 1.4 }); }
/** Si el juego deja de pintarlo (una película, la carga), el puntero se esconde como siempre. Se cuentan cuadros y no tiempo: un tirón no lo borra. */
function vigila(): void { requestAnimationFrame(vigila); if (viejo() || !enSistema()) return; if (++sinJuego > 3 && puesto && puesto !== 'none' && !E.tactil) { viste('none'); dice = ''; } }
if (typeof window !== 'undefined') { requestAnimationFrame(vigila); G.__puntero3d = puntero3d; }
/** (pruebas) */
G.__puntero = { get dice() { return dice; }, get css() { return puesto; }, get armados() { return hechas.size; }, get marcado() { return marcado; }, get filo() { return FILO; }, get cuadro() { return ult; }, get talla() { return [U, D]; }, get arma() { return A; }, get chispas() { return S.length; }, dame, vivo, huellas: () => (m3.M ? huellas.get(m3.M) : null), sistema: enSistema, transito: () => cola.length, /** ¿se puede ir a este punto del lienzo? */ va: (j: Juego, x: number, y: number) => sePisa(j, ...aMundo(x / ZM, y / ZM)), escala: () => ESCALA, mide: () => [W, H, ZM], opciones, proximo: proximoGolpe };
