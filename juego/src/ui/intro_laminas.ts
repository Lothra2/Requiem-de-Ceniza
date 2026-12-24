// El prólogo pintado de la intro (12 dic 2026): cinco láminas de óleo pasadas a pixel (juego/hornear/laminas_intro.py, las
// imágenes de juego/hornear/laminas_intro_hf.py) que cuentan lo que las tomas del motor no pueden mostrar porque pasó antes del
// valle: la primera brasa de Aun-Saar hace mil inviernos, los cinco sellos, las siete voces, Vesperio que canta de noche y la
// astilla que se mete en el pecho de alguien que dormía. Van como tomas del director sin zona: la lámina se pega a puntos enteros
// del aparato y corre despacio (un paneo lento a puntos enteros, nunca suavizada), brasas de pixel del tamaño de un punto de la
// lámina encima, el texto en la letra gótica de la franja (el director) y fundidos a negro. Clic o tecla pasan a la siguiente
// lámina (main.ts, `clicPasa`); Esc salta la película entera como siempre. `__introSinLaminas` vuelve a la intro de antes.
import { ctx, W, H, RES } from '../nucleo/lienzo';
import { imagenPortada } from './portada';
import type { Toma, Texto, SonidoToma } from './director';
import { pedirVivas, conVivas, dibujarLaminaViva, SONIDO_VIVO } from './lamina_viva';

/** ¿Van las láminas? (`__introSinLaminas` las quita) */
export const conLaminas = () => !(globalThis as any).__introSinLaminas;
const ruta = (n: number) => `intro/lamina_${n}.webp`;
/** Las pide (al preparar la intro): pesan poco y así están cuando llegan. */
export function pedirLaminas() { if (!conLaminas()) return; for (let n = 1; n <= 5; n++) imagenPortada(ruta(n)); pedirVivas(); }

/** Los textos nuevos del prólogo (canon: CLAUDE.md, "Historia y canon"). */
export const PROLOGO: [string, string][] = [
  ['Arriba tiene sed Aun-Saar, el Dios Sediento. Hace mil inviernos, su sed cayó como una brasa.', 'Above, Aun-Saar thirsts, the Thirsting God. A thousand winters ago, his thirst fell as an ember.'],
  ['Los primeros hermanos de Santa Oria la partieron en cinco pedazos, cinco sellos.', 'The first brothers of Santa Oria broke it into five pieces, five seals.'],
  ['Y pusieron siete voces a cantarles, por si alguna se cansa.', 'And they set seven voices to sing to them, in case one grows tired.'],
  ['Pero Vesperio, el del coro, cantó de noche. Y su canto le mostró el camino a la segunda brasa.', 'But Vesperio, of the choir, sang at night. And his song showed the second ember the way.'],
  ['Al caer en el claustro soltó una astilla, y la astilla buscó a alguien que dormía.', 'When it fell into the cloister it shed a splinter, and the splinter sought someone asleep.'],
];
/** La de los sellos en la intro corta, que no lleva la de las siete voces: las dos cosas en una. */
export const SELLOS_CORTO: [string, string] = ['Los primeros hermanos de Santa Oria la partieron en cinco sellos, y siete voces les cantan.', 'The first brothers of Santa Oria broke it into five seals, and seven voices sing to them.'];

/** Cómo corre cada lámina: hacia dónde va el paneo (de −1 a 1 por eje, del principio al final), sus brasas y su sonido. */
interface Estilo { de: [number, number]; a: [number, number]; brasas: number; caen?: boolean; sonidos: SonidoToma[] }
const ESTILO: Estilo[] = [
  // la brasa que cae de la grieta: la cámara baja con ella
  { de: [0.2, -1], a: [-0.2, 1], brasas: 16, caen: true, sonidos: [{ t: 0, id: 'sub', cine: true, vol: 0.6 }, { t: 1.2, id: 'brasa_vuela', cine: true, vol: 0.7 }, { t: 3.4, id: 'trueno', vol: 0.45 }] },
  // las tenazas y el martillo: un golpe
  { de: [-1, 0.3], a: [1, -0.3], brasas: 22, sonidos: [{ t: 0.9, id: 'golpe', cine: true, vol: 0.8 }, { t: 0.95, id: 'campana', cine: true, tono: 0.5, vol: 0.45 }] },
  // las siete voces
  { de: [1, 0.2], a: [-1, -0.2], brasas: 10, sonidos: [{ t: 0.1, id: 'canto_alba', cine: true, vol: 0.8 }] },
  // Vesperio en la torre: la cámara sube hacia la grieta
  { de: [0, 1], a: [0, -1], brasas: 8, sonidos: [{ t: 0.1, id: 'canto_alba', cine: true, vol: 0.55, tono: 0.84 }, { t: 2.2, id: 'zumbido', cine: true, vol: 0.6 }] },
  // la astilla: la cámara se acerca al que duerme
  { de: [-0.6, -1], a: [0.4, 0.6], brasas: 12, caen: true, sonidos: [{ t: 0.2, id: 'dron_marca', cine: true, vol: 0.6 }, ...[1.6, 2.7, 3.8].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.7 + i * 0.12 }))] },
];

// ------------------------------------------------------------------ el dibujo
const suave = (k: number) => k * k * (3 - 2 * k);
const RAMPA = ['#3a0c06', '#7a1a08', '#c2410c', '#f08a24', '#ffd27a'];
const fr = (x: number) => x - Math.floor(x);
const hash = (i: number) => fr(Math.sin(i * 127.1 + 311.7) * 43758.5453);
/** Lo que se dibujó (las pruebas): escala, tamaño pegado y corrimiento. */
let ultimo: Record<string, number> | null = null;
(globalThis as any).__laminaIntro = () => ultimo;

/**
 * Pega la lámina n (1 a 5) en el instante tl de su toma: a un número entero de puntos del aparato por punto de la lámina, la
 * más chica que la deja más grande que la pantalla (con un poco de aire para correrse) y el corrimiento entero.
 */
let conQue: [number, boolean] = [0, false];
function dibujarLamina(n: number, tl: number, dur: number) {
  // (23 dic 2026: la pintura en movimiento, ui/lamina_viva.ts. Lo que se decide en el primer cuadro de la toma vale hasta el final: nunca salta de una a la otra)
  if (conQue[0] !== n || tl < 0.1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); conQue = [n, dibujarLaminaViva(n, tl, dur)]; if (conQue[1]) { ultimo = { n, viva: 1, cargada: 1, Wd: Math.round(W * RES), Hd: Math.round(H * RES), pw: Math.round(W * RES), s: 1 }; return; } }
  else if (conQue[1] && dibujarLaminaViva(n, tl, dur)) return;
  const st = ESTILO[n - 1], im = imagenPortada(ruta(n));
  const Wd = Math.round(W * RES), Hd = Math.round(H * RES);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, Wd, Hd);
  // (la lámina mide 480 x 270; si todavía no bajó, el negro con sus brasas y el texto)
  const iw = im?.naturalWidth || 480, ih = im?.naturalHeight || 270;
  // lo que se ve entre las franjas es lo que importa: la lámina cubre el ancho entero y el alto de adentro, con aire
  const franja = Math.round(H * 0.105) * RES, hIn = Hd - 2 * franja;
  let s = Math.max(1, Math.ceil(Math.max(Wd / iw, hIn / ih)));
  // (sin aire en ninguno de los dos ejes no hay paneo: un punto más grande)
  if (iw * s - Wd < Wd * 0.04 && ih * s - hIn < hIn * 0.04) s++;
  const pw = iw * s, ph = ih * s;
  // el paneo: del principio al final de la toma, con su curva, a puntos enteros del aparato
  const k = suave(Math.min(1, Math.max(0, tl / dur)));
  const px = st.de[0] + (st.a[0] - st.de[0]) * k, py = st.de[1] + (st.a[1] - st.de[1]) * k;
  // (−1 muestra el canto de arriba o de la izquierda de la lámina, 1 el de abajo o la derecha; en el alto se corre dentro de lo
  //  que no tapan las franjas: lo que queda debajo de ellas no se ve, y así su canto nunca asoma)
  const x0 = -Math.round((Math.max(0, pw - Wd) * (px + 1)) / 2);
  const lo = Hd - franja - ph, hi = franja;
  const y0 = Math.round(hi - ((hi - lo) * (py + 1)) / 2);
  if (im) ctx.drawImage(im, x0, y0, pw, ph);
  // la luz respira apenas (la brasa del cuadro está viva): un velo negro que sube y baja muy poco
  const resp = 0.06 + 0.05 * Math.sin(tl * 1.7 + n);
  ctx.globalAlpha = resp; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, Wd, Hd); ctx.globalAlpha = 1;
  // brasas de pixel del tamaño de un punto de la lámina (o dos), que suben (o caen) por el cuadro, a puntos enteros
  for (let i = 0; i < st.brasas; i++) {
    const h1 = hash(n * 97 + i), h2 = hash(n * 31 + i * 7), h3 = hash(n * 13 + i * 3);
    const vel = 0.07 + h2 * 0.09, fase = fr(h1 + tl * vel);
    const yy = st.caen ? fase : 1 - fase;
    const x = Math.round((h3 * Wd + Math.sin(tl * (0.6 + h1) + i) * s * 6) / s) * s;
    const y = Math.round((yy * (Hd + 40) - 20) / s) * s;
    const vida = Math.sin(fase * Math.PI), titila = 0.6 + 0.4 * Math.sin(tl * (5 + h2 * 7) + i * 3);
    const c = Math.min(RAMPA.length - 1, Math.max(0, Math.floor(vida * titila * RAMPA.length)));
    const t = h1 < 0.18 ? 2 * s : s;
    ctx.globalAlpha = Math.min(1, vida * 1.4); ctx.fillStyle = RAMPA[c]; ctx.fillRect(x, y, t, t);
    // el resplandor de las grandes: un punto más oscuro alrededor
    if (t > s && c >= 3) { ctx.globalAlpha = vida * 0.35; ctx.fillStyle = RAMPA[1]; ctx.fillRect(x - s, y, s, t); ctx.fillRect(x + t, y, s, t); ctx.fillRect(x, y - s, t, s); ctx.fillRect(x, y + t, t, s); }
  }
  ctx.globalAlpha = 1; ctx.restore();
  ultimo = { n, s, pw, ph, x0, y0, Wd, Hd, cargada: im ? 1 : 0 };
}

/** La toma de la lámina n (1 a 5), de `dur` segundos, con su texto. */
export function tomaLamina(n: number, dur: number, texto?: [string, string]): Toma {
  const [es, en] = texto ?? PROLOGO[n - 1], st = ESTILO[n - 1];
  const tx: Texto = { t0: 0.55, t1: dur - 0.35, es, en }, cabe = (s: SonidoToma) => s.t < dur - 0.3;
  const quietos = st.sonidos.filter((s) => s.t < dur - 0.4), vivos = [...st.sonidos.filter((s) => s.cine && s.id !== 'latido'), ...SONIDO_VIVO(n, dur)].filter(cabe);
  return {
    id: 'lamina_' + n, dur, entra: n === 1 ? 1.1 : 0.5, sale: 0.45, clicPasa: true,
    omitir: () => !conLaminas(),
    textos: [tx],
    get sonidos() { return conVivas() ? vivos : quietos; },
    pantalla: (_e, tl) => dibujarLamina(n, tl, dur),
  };
}
