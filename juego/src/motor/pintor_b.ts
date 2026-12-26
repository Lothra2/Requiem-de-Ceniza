import { MATERIALES } from '../../../src/engine/gotico/materiales';
// Prueba de movimiento, modo B: el pintor del modelo 3D dentro del juego. Es la misma página que hornea el B
// (herramientas/b3d/pintar_b.html, copiada a mov/b3d/ por empacar_b.py) en un iframe escondido: arma el maniquí con el
// equipo y el aspecto del héroe y pinta cada cuadro con la receta con que se horneó (las recetas vienen en el manifiesto
// del B). Un cuadro por vez y con respiro entre uno y otro, para que el juego no se trabe mientras pinta.
import { memoriaJusta } from './memoria_tactil';
let ifr: HTMLIFrameElement | null = null;
let listo: Promise<any> | null = null;
let base: Record<string, string[]> = {};
const G = globalThis as any;
/**
 * (teléfono, 5 dic 2026) ¿Puede andar el 3D en este aparato? La página usa un importmap (Safari 16.4 en adelante) y WebGL. Si no puede,
 * `motorB` falla enseguida y el héroe queda con lo horneado del diseño (`__pintorBMuerto` dice por qué). Antes esperaba 3 minutos y
 * mientras tanto el héroe con equipo era una silueta. `__pintorBSinMirar` no mira.
 */
function porQueNoB(): string {
  if (G.__pintorBSinMirar) return '';
  try { if (typeof HTMLScriptElement === 'undefined' || !(HTMLScriptElement as any).supports?.('importmap')) return 'sin importmap (Safari anterior a 16.4)'; } catch { return 'sin importmap'; }
  try { const c = document.createElement('canvas'); const g = c.getContext('webgl2') ?? c.getContext('webgl'); if (!g) return 'sin WebGL'; (g as any).getExtension('WEBGL_lose_context')?.loseContext(); c.width = c.height = 0; } catch { return 'sin WebGL'; }
  return '';
}
/** Cuándo se usó la página por última vez (para soltarla en el teléfono si nadie pinta). */
let ultimoUso = 0;
const usar = () => { ultimoUso = performance.now(); };
/**
 * (teléfono) La página del 3D (three.js, los tres modelos, WebGL: unos 100 a 150 MB entre todo) se suelta si nadie la usa en 30 s; se
 * vuelve a abrir sola cuando haga falta (unos segundos: los modelos salen del caché del navegador). En el PC queda abierta como siempre.
 * `__pintorBQueda` la deja abierta también en el teléfono; `__pintorBOcioso` cambia los segundos.
 */
export function soltarMotorB() {
  const w = ifr?.contentWindow as any;
  try { w?.__soltarGL?.(); } catch { /* nada */ }
  ifr?.remove(); ifr = null; listo = null; armado = ''; G.__pintorBSuelto = (G.__pintorBSuelto ?? 0) + 1;
}
if (typeof window !== 'undefined') setInterval(() => {
  if (!ifr || !memoriaJusta() || G.__pintorBQueda || G.__vueloUsa?.()) return; // (el héroe al vuelo la usa siempre, motor/vuelo_b.ts)
  // (nadie pintando: ni el héroe, ni las poses, ni la carrera de 48)
  const ahora = performance.now(), quieto = (G.__pintorBOcioso ?? 30) * 1000;
  if (ahora - (G.__pintandoB ?? 0) < quieto || G.__posesB?.().ocupado || G.__carreraFina?.().ocupado) return;
  // (la corrida, 14 dic: tampoco mientras falte pintar la carrera de 48 del equipo que se lleva; abrirla otra vez cuesta segundos. `__corridaVieja` lo de antes)
  if (!G.__corridaVieja && G.__modoAnim === 'b' && (G.__carreraFina?.().cola ?? 0) > 0) return;
  if (ahora - ultimoUso > quieto) soltarMotorB();
}, 5000);
/** (teléfono) El lienzo que pinta el 3D nace en el documento del iframe: se copia a uno de la página (copia exacta) para poder soltar el iframe. */
function adoptar(cv: HTMLCanvasElement | null | undefined): HTMLCanvasElement | null {
  if (!cv || !memoriaJusta() || cv.ownerDocument === document) return cv ?? null;
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); if (!g) return cv;
  g.globalCompositeOperation = 'copy'; g.drawImage(cv, 0, 0); cv.width = cv.height = 0;
  return c;
}
/** La página del pintor, lista para pintar (la primera vez baja three.js y los modelos: unos 17 MB). */
export function motorB(): Promise<any> {
  usar();
  if (listo) return listo;
  if (G.__pintorBMuerto) return Promise.reject(new Error(G.__pintorBMuerto));
  { const no = porQueNoB(); if (no) { G.__pintorBMuerto = no; return Promise.reject(new Error(no)); } }
  listo = new Promise((ok, mal) => {
    let intento = 0, t0 = performance.now();
    const abrir = () => { ifr = document.createElement('iframe');
    ifr.setAttribute('aria-hidden', 'true'); ifr.tabIndex = -1;
    ifr.style.cssText = 'position:fixed;width:2px;height:2px;left:-20px;top:-20px;border:0;opacity:0;pointer-events:none';
    ifr.src = './mov/b3d/pintar_b.html' + (intento ? '?r=' + intento : '');
    document.body.appendChild(ifr); t0 = performance.now(); };
    const mirar = async () => {
      const w = ifr?.contentWindow as any;
      // (la página misma contestó «ocupado»: terminó de cargar y no es la nuestra)
      { let otra = false; try { const D = ifr?.contentDocument; otra = !!D && D.readyState === 'complete' && performance.now() - t0 > 600 && D.location.href !== 'about:blank' && !D.querySelector('script[type=importmap]'); } catch { otra = true; } if (otra && w && !w.__listo) w.__falloB ||= 'la página del 3D no bajó'; }
      // (la página avisa si su módulo falló al cargar: `__falloB`, ver pintar_b.html; antes se esperaba 3 minutos)
      // (25 dic 2026: recién publicada una versión, GitHub contesta «ocupado» a ratos; un archivo que faltó dejaba al héroe sin su 3D toda la sesión. Se vuelve a abrir hasta tres veces)
      if (w?.__falloB && !w.__listo && intento < 3 && !G.__redVieja) { console.warn('el pintor del B se vuelve a abrir:', String(w.__falloB).slice(0, 120)); intento++; ifr?.remove(); ifr = null; await new Promise((r) => setTimeout(r, [900, 2600, 6000][intento - 1])); abrir(); setTimeout(mirar, 250); return; }
      if (w?.__falloB && !w.__listo) { G.__pintorBMuerto = String(w.__falloB).slice(0, 160); listo = null; ifr?.remove(); ifr = null; mal(new Error(G.__pintorBMuerto)); return; }
      if (w?.__listo) {
        try { base = await (await fetch('./mov/b3d/materiales.json')).json(); w.__preparar(base); ok(w); } catch (e) { listo = null; mal(e); }
        return;
      }
      if (performance.now() - t0 > 180000) { listo = null; ifr?.remove(); ifr = null; mal(new Error('el pintor del B no cargó')); return; }
      usar();
      setTimeout(mirar, 250);
    };
    abrir(); mirar();
  });
  return listo;
}
const semillaDe = (id: string) => [...id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) & 0xffff;
/** (vuelta 2 del berserker, 13 dic) El metal de lo que cae (los metales de traje del motor: `cu_tinte_metal_*`, `cu_tinte_malla_*`, `*_pieza`,
 *  la placa oscura, la plata y el latón viejos) en el 3D del B: su rampa del motor sube el color y le suma luz arriba (pensada para el
 *  sprite), y en el B el brillo del metal la lleva al tope: el bronce y la malla de cobre salían naranja chillón, el acero azulado o
 *  crema plano. Aquí la rampa se apaga hacia el gris (el oro, el bronce y el latón guardan la mitad de su color) y lo de arriba se
 *  comprime (no pasa de un hierro claro). La rampa del motor no se toca (es de lo horneado). `__metalEquipoViejo` lo de antes. */
const METAL_CAE = /^cu_tinte_(metal|malla)_|_pieza$|^cu_placa_oscura$|^cu_plata_vieja$|^cu_laton_viejo$/;
export function metalEquipoB(id: string, r: string[]): string[] {
  if ((globalThis as any).__metalEquipoViejo || !METAL_CAE.test(id)) return r;
  const hex = (h: string) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const cs = r.map(hex), lum = (c: number[]) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
  const tibio = (() => { const t = cs[Math.floor(cs.length / 2)]; return t[0] - t[2] > 30; })(); // oro, bronce, latón, cobre
  const guarda = tibio ? 0.5 : 0.25, techo = tibio ? 178 : 168;
  return cs.map((c) => { const L = lum(c), Lt = L > techo * 0.8 ? techo * 0.8 + (L - techo * 0.8) * 0.35 : L, k = L > 0 ? Lt / L : 1;
    const g = c.map((v) => (L + (v - L) * guarda) * k); const f = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return '#' + g.map(f).join(''); });
}
/** Arma el cuerpo (una vez por firma). */
let armado = '';
/** Arma solo si lo que está armado es otro (el pintor del héroe y el del cuerpo caído se turnan la misma página). */
export function armarSi(w: any, clave: string, clase: string, cuerpo: any, equipo: any) { if (armado !== clave) { armarB(w, clase, cuerpo, equipo); armado = clave; } }
export function armarB(w: any, clase: string, cuerpo: any, equipo: any) {
  armado = ''; usar();
  // los materiales teñidos de lo que cae (tela, cuero, metal del traje) no están en materiales.json: van con su rampa del motor
  const extra: Record<string, string[]> = {};
  const mirar = (v: any) => { if (typeof v === 'string') { if (!base[v] && (MATERIALES as any)[v]?.rampa) extra[v] = clase === 'arcanista' ? (MATERIALES as any)[v].rampa : metalEquipoB(v, (MATERIALES as any)[v].rampa); } else if (v && typeof v === 'object') for (const x of Object.values(v)) mirar(x); };
  mirar(equipo); mirar(cuerpo);
  if (Object.keys(extra).length) w.__preparar({ ...base, ...extra });
  w.__armar({ cuerpo, equipo, liso: true, semilla: semillaDe(clase), clase }); // (clase: la arcanista no lleva las armas ni el metal de la vuelta 2 del berserker)
}
/** Un cuadro de una receta en un rumbo (grados del B); `medio` toma el medio cuadro del paso fino. */
/** (26 dic 2026) Lo vivo del arma en grande: qué le tapa el cuerpo a la llama, los puntos del tramo vivo que se ven, los del resto del arma, y sus tramos (desde el ancla), ver render/arma_grande.ts. */
export interface MascaraViva { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number; /** los mismos puntos, para quien los lee sin preguntarle a la tarjeta */ m: Uint8Array }
export interface CapaViva { tapa: MascaraViva | null; arma: MascaraViva | null; resto: MascaraViva | null; /** cuánto del arma está a la vista (0 a 1) */ visto: number; segs: [number, number, number, number][] }
export function cuadroB(w: any, receta: any, i: number, dir: string, grados: number, medio = false): { cv: HTMLCanvasElement | null; rel: HTMLCanvasElement | null; alt: HTMLCanvasElement | null; w: number; h: number; ax: number; ay: number; hoja: number[] | null; vivo?: CapaViva | null } {
  const k = medio && receta.medios ? receta.n + i : i;
  const pd = { ...receta, cuadros: [receta.cuadros[k]], sangre: receta.sangre ? [receta.sangre[k]] : null, tensa: receta.tensa ? [receta.tensa[k]] : null, est: receta.est ? [receta.est[k]] : undefined, agarre: receta.agarre && !(globalThis as any).__agarreRecetaViejo ? [receta.agarre[k]] : undefined, medios: 0, rumbos: { [dir]: grados }, lienzo: true, uCuadro: receta.n > 1 ? i / (receta.n - 1) : 0, colorViejo: !!(globalThis as any).__colorViejo, relieve: !(globalThis as any).__bSinRelieve && !(memoriaJusta() && !(globalThis as any).__relieveTel), contornoDuro: !!(globalThis as any).__contornoDuro }; // (color) __colorViejo vuelve a la pasada de color de antes
  usar();
  if (w !== ifr?.contentWindow) throw new Error('el pintor del B se soltó'); // (teléfono: la página se soltó por ociosa; quien llama vuelve a pedir)
  const r = w.__cuadros(pd)[0];
  // (teléfono: también la hoja, que es un arreglo del iframe: cualquier objeto del iframe guardado en el juego mantiene viva toda su página,
  // three.js y los modelos, aunque el iframe se haya quitado; medido: unos 140 MB de pila que no bajaban)
  if (r && memoriaJusta()) { r.cv = adoptar(r.cv); r.cvRel = adoptar(r.cvRel); r.cvAlt = adoptar(r.cvAlt); if (r.hoja) r.hoja = Array.from(r.hoja as number[]); if (r.vivo) { const m = (q: any) => (q ? { cv: adoptar(q.cv), x: +q.x, y: +q.y, w: +q.w, h: +q.h, m: Uint8Array.from(q.m as Uint8Array) } : null); r.vivo = { tapa: m(r.vivo.tapa), arma: m(r.vivo.arma), resto: m(r.vivo.resto), visto: +r.vivo.visto, segs: (r.vivo.segs as number[][]).map((l) => Array.from(l)) }; } }
  // (relieve: la normal y el alto de cada punto, para que la luz avanzada le pegue al héroe pintado en vivo como a lo horneado;
  // `__bSinRelieve` lo apaga)
  // (14 dic 2026, Rick en el iPhone: el héroe con equipo todo negro. En el teléfono los relieves de los atlas nunca bajan (el tope de
  // memoria), así que la luz avanzada solo reiluminaba al héroe, y cada cuadro pintado guardaba tres lienzos: color, relieve y alto.
  // Safari tiene un tope de memoria de lienzos; pasado, los lienzos nuevos salen vacíos o negros. Ahora en el teléfono el héroe se
  // pinta sin relieve: un tercio de los lienzos y la luz de siempre, como todo lo demás. `__relieveTel` lo de antes)
  return { cv: r?.cv ?? null, rel: r?.cvRel ?? null, alt: r?.cvAlt ?? null, w: r?.w ?? 0, h: r?.h ?? 0, ax: r?.ax ?? 0, ay: r?.ay ?? 0, hoja: r?.hoja ?? null, vivo: r?.vivo ?? null };
}
/** Los rumbos del B en grados (los mismos de hornear_b.cjs). */
export const RUMBO_B: Record<string, number> = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
