import { MATERIALES } from '../../../src/engine/gotico/materiales';
// Prueba de movimiento, modo B: el pintor del modelo 3D dentro del juego. Es la misma página que hornea el B
// (herramientas/b3d/pintar_b.html, copiada a mov/b3d/ por empacar_b.py) en un iframe escondido: arma el maniquí con el
// equipo y el aspecto del héroe y pinta cada cuadro con la receta con que se horneó (las recetas vienen en el manifiesto
// del B). Un cuadro por vez y con respiro entre uno y otro, para que el juego no se trabe mientras pinta.
let ifr: HTMLIFrameElement | null = null;
let listo: Promise<any> | null = null;
let base: Record<string, string[]> = {};
/** La página del pintor, lista para pintar (la primera vez baja three.js y los modelos: unos 17 MB). */
export function motorB(): Promise<any> {
  if (listo) return listo;
  listo = new Promise((ok, mal) => {
    ifr = document.createElement('iframe');
    ifr.setAttribute('aria-hidden', 'true'); ifr.tabIndex = -1;
    ifr.style.cssText = 'position:fixed;width:2px;height:2px;left:-20px;top:-20px;border:0;opacity:0;pointer-events:none';
    ifr.src = './mov/b3d/pintar_b.html';
    document.body.appendChild(ifr);
    const t0 = performance.now();
    const mirar = async () => {
      const w = ifr?.contentWindow as any;
      if (w?.__listo) {
        try { base = await (await fetch('./mov/b3d/materiales.json')).json(); w.__preparar(base); ok(w); } catch (e) { listo = null; mal(e); }
        return;
      }
      if (performance.now() - t0 > 180000) { listo = null; mal(new Error('el pintor del B no cargó')); return; }
      setTimeout(mirar, 250);
    };
    mirar();
  });
  return listo;
}
const semillaDe = (id: string) => [...id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) & 0xffff;
/** Arma el cuerpo (una vez por firma). */
let armado = '';
/** Arma solo si lo que está armado es otro (el pintor del héroe y el del cuerpo caído se turnan la misma página). */
export function armarSi(w: any, clave: string, clase: string, cuerpo: any, equipo: any) { if (armado !== clave) { armarB(w, clase, cuerpo, equipo); armado = clave; } }
export function armarB(w: any, clase: string, cuerpo: any, equipo: any) {
  armado = '';
  // los materiales teñidos de lo que cae (tela, cuero, metal del traje) no están en materiales.json: van con su rampa del motor
  const extra: Record<string, string[]> = {};
  const mirar = (v: any) => { if (typeof v === 'string') { if (!base[v] && (MATERIALES as any)[v]?.rampa) extra[v] = (MATERIALES as any)[v].rampa; } else if (v && typeof v === 'object') for (const x of Object.values(v)) mirar(x); };
  mirar(equipo); mirar(cuerpo);
  if (Object.keys(extra).length) w.__preparar({ ...base, ...extra });
  w.__armar({ cuerpo, equipo, liso: true, semilla: semillaDe(clase) });
}
/** Un cuadro de una receta en un rumbo (grados del B); `medio` toma el medio cuadro del paso fino. */
export function cuadroB(w: any, receta: any, i: number, dir: string, grados: number, medio = false): { cv: HTMLCanvasElement | null; rel: HTMLCanvasElement | null; alt: HTMLCanvasElement | null; w: number; h: number; ax: number; ay: number; hoja: number[] | null } {
  const k = medio && receta.medios ? receta.n + i : i;
  const pd = { ...receta, cuadros: [receta.cuadros[k]], sangre: receta.sangre ? [receta.sangre[k]] : null, tensa: receta.tensa ? [receta.tensa[k]] : null, est: receta.est ? [receta.est[k]] : undefined, medios: 0, rumbos: { [dir]: grados }, lienzo: true, uCuadro: receta.n > 1 ? i / (receta.n - 1) : 0, colorViejo: !!(globalThis as any).__colorViejo, relieve: !(globalThis as any).__bSinRelieve, contornoDuro: !!(globalThis as any).__contornoDuro }; // (color) __colorViejo vuelve a la pasada de color de antes
  const r = w.__cuadros(pd)[0];
  // (relieve: la normal y el alto de cada punto, para que la luz avanzada le pegue al héroe pintado en vivo como a lo horneado;
  // `__bSinRelieve` lo apaga)
  return { cv: r?.cv ?? null, rel: r?.cvRel ?? null, alt: r?.cvAlt ?? null, w: r?.w ?? 0, h: r?.h ?? 0, ax: r?.ax ?? 0, ay: r?.ay ?? 0, hoja: r?.hoja ?? null };
}
/** Los rumbos del B en grados (los mismos de hornear_b.cjs). */
export const RUMBO_B: Record<string, number> = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
