// Lo que comparten las películas de acto nuevas (ui/peli_acto1.ts a peli_acto7.ts, 24 dic 2026): la toma que es un cuadro vivo (ui/cuadro_vivo.ts), el héroe a oscuras
// alumbrado por su Marca, el nombre del acto que empieza encima de su tierra, y las tomas del motor que se quedan (el golpe final, la barca, la sombra...).
// `__pelisViejas` vuelve a las películas de antes (ui/cine_acto1.ts a cine_acto7.ts), y también van ellas si no hay tarjeta.
import { ctx, W, H } from '../nucleo/lienzo';
import { dibujarCuadro, pedirCuadros, pedirQuietos, soltarCuadros, cuadrosListos, conCuadros, sua, lub, golpe, mez, type Vida, type Pincel, type V3 } from './cuadro_vivo';
import { hayPintura } from './pintura_gl';
import { dibujarRostro, rostroListo } from './cine_rostro';
import { cartel } from './cine_kit';
import type { Guion, Toma } from './director';
import type { DatosHeroe } from '../juego/heroe';

export const conPelisNuevas = () => !(window as any).__pelisViejas && hayPintura();
/** Una toma que es un cuadro vivo. `encima` va sobre el cuadro, ya en la pantalla. */
export function tomaCuadro(id: string, cuadro: string | ((d: DatosHeroe) => string), dur: number, vida: Vida, o: Partial<Toma> & { encima?: (tl: number) => void } = {}): Toma {
  const { encima, ...r } = o; return { id, dur, entra: 0.5, sale: 0.5, ...r, cuadro, pantalla: (e, tl) => { dibujarCuadro(typeof cuadro === 'function' ? cuadro(e.heroe) : cuadro, tl, dur, vida); encima?.(tl); } } as Toma;
}
/** El guion con sus cuadros pedidos en orden (la tarjeta se abre al preparar la película y se suelta al terminar). */
export function peli(id: string, acto: number, tomas: Toma[], mas: Partial<Guion> = {}): Guion {
  return { id, acto, tomas, prepara: (d) => { const ids = tomas.map((t) => (t as any).cuadro).filter(Boolean).map((c: any) => (typeof c === 'function' ? c(d) : c)) as string[]; pedirCuadros(ids); pedirQuietos(ids); }, espera: () => cuadrosListos(2), alTerminar: soltarCuadros, ...mas };
}

// ------------------------------------------------------------------ el héroe y su Marca
/** Dónde le arde la Marca y dónde tiene la cara cada pintura de clase; `neutra`: el pecho sirve para el otro cuerpo (no se le ve la cara). */
const MARCA: Record<string, { m: [number, number]; c: [number, number]; neutra?: boolean }> = {
  alquimista: { m: [552, 500], c: [469, 250], neutra: true }, arcanista: { m: [452, 573], c: [490, 240], neutra: true }, berserker: { m: [594, 531], c: [479, 281] }, cazadora: { m: [479, 604], c: [510, 250] },
  druida: { m: [535, 819], c: [531, 406] }, monje: { m: [573, 563], c: [490, 208] }, nigromante: { m: [500, 615], c: [490, 292], neutra: true }, templario: { m: [510, 573], c: [448, 240], neutra: true },
};
const ELLA = new Set(['arcanista', 'cazadora', 'alquimista']);
/** ¿La pintura de su clase es la de su cuerpo? (el héroe puede ser él o ella en cualquier clase) */
const suCuerpo = (d: DatosHeroe) => { const g = (d as any).aspecto?.genero as 'h' | 'm' | undefined; return !g || (g === 'm') === ELLA.has(d.clase); };
const conPintura = (d: DatosHeroe) => conCuadros() && !!MARCA[d.clase] && (suCuerpo(d) || !!MARCA[d.clase].neutra);
export type ModoMarca = 'late' | 'crece' | 'gris' | 'entra' | 'oro' | 'calla';
/**
 * El héroe solo, a oscuras, con la Marca que late en el pecho y lo alumbra. `modo`: 'late' (un poco más cada vez), 'crece' (se apura y llena todo), 'gris' (se apaga y queda
 * fría), 'entra' (la Brasa se le mete), 'oro' (calla y vuelve con la luz del dios), 'calla'. Si la pintura de la clase no es la de su cuerpo se ve el pecho y no la cara; si
 * tampoco sirve, el héroe grande de la vigilia (cine_rostro.ts).
 */
export function tomaMarca(id: string, dur: number, modo: ModoMarca, o: Partial<Toma> = {}, ini = 0.4): Toma {
  const cuadro = (d: DatosHeroe) => 'c_' + d.clase;
  const vida = (d: DatosHeroe): Vida => (k, t) => {
    const q = MARCA[d.clase], cara = suCuerpo(d), [mx, my] = q.m, [cx, cy] = cara ? q.c : [q.m[0], q.m[1] + 70], u = t / dur, tf = t - ini;
    const apura = modo === 'crece' ? 1 + u * 0.9 : 1, la = lub(tf * apura), calla = modo === 'oro' ? [0.26, 0.52] : [2, 3];
    let f = modo === 'gris' ? 1 - sua(0.30, 0.62, u) : modo === 'calla' ? 1 - sua(0.12, 0.34, u) : modo === 'oro' ? (u < calla[0] ? 1 : u < calla[1] ? 1 - sua(calla[0], calla[0] + 0.06, u) : sua(calla[1], calla[1] + 0.08, u)) : modo === 'crece' ? 0.7 + u * 0.7 : modo === 'entra' ? 0.35 + 1.25 * sua(0.34, 0.42, u) : 0.75 + u * 0.35;
    f = Math.max(0, f); const oro = modo === 'oro' ? sua(calla[1] - 0.02, calla[1] + 0.05, u) : 0, c: V3 = [mez(1, 1.0, oro), mez(0.27, 0.70, oro), mez(0.09, 0.26, oro)], b = f * (0.34 + 0.95 * la);
    k.camara([[0, mx + (cx - mx) * 0.15, my - 20, cara ? 1.55 : 1.9, -1.2], [dur * 0.5, mez(mx, cx, cara ? 0.55 : 0.3), mez(my, cy, cara ? 0.55 : 0.3), cara ? 1.62 : 2.0, 0], [dur, mez(mx, cx, cara ? 0.9 : 0.2), mez(my, cy, cara ? 0.95 : 0.1), cara ? 1.78 : 2.15, 0.8]]);
    k.px = Math.sin(u * Math.PI - Math.PI / 2) * 14; k.py = -5 + 8 * u; k.piv = 0.6; k.foco = 0.62; k.desenfoque = 5;
    const frio = modo === 'gris' ? 0.10 + 0.10 * sua(0.4, 0.7, u) : 0.10; k.amb = [frio * 0.80, frio * 0.92, frio * 1.25]; k.arde = 0; k.titila = 0.2; k.halo = 0; k.muerto = [0.05, 0.06, 0.075]; k.arco = [1, 0.1, -1.05, 0.05, 0.26];
    k.fuente(mx, my, 62, f * (0.55 + 1.6 * la)); if (modo === 'gris' && u > 0.5) k.muerto = [0.11, 0.115, 0.125];
    k.luz(mx, my, 240, 180, c, b * 2.7, true); k.luz(mx, my + 30, 330, 430, c, b * 0.85); k.luz(mx - 420, cy - 260, 520, 520, [0.42, 0.55, 0.95], modo === 'gris' ? 0.42 + 0.4 * sua(0.4, 0.8, u) : 0.34);
    k.pedazo(mx, my + 60, 330, 360, { e: 0.010 * Math.sin(t * 1.5), dy: -1.6 * Math.sin(t * 1.5) }); if (cara) k.pedazo(cx, cy, 190, 210, { g: 0.020 * Math.sin(t * 0.5) + (modo === 'gris' || modo === 'calla' ? 0.045 * sua(0.4, 0.8, u) : 0), gx: cx, gy: cy + 190 }); k.viento = 0.45;
    if (modo === 'entra') { const g = golpe(t, dur * 0.38, 2.2); k.flash = g * 1.1; k.sacude = g * 5; k.cometa = u < 0.38 ? (() => { const v = sua(0.02, 0.38, u); return { x: mez(mx + 520, mx, v ** 1.6), y: mez(my - 320, my, v ** 1.2) + Math.sin(t * 3) * 14 * (1 - v), dx: -520, dy: 320, k: sua(0, 0.06, u), s: 1.1 }; })() : null; if (k.cometa) k.luz(k.cometa.x, k.cometa.y, 260, 300, [1, 0.42, 0.14], 1.8 * k.cometa.k); }
    k.flash += la * f * (modo === 'crece' ? 0.10 + 0.22 * u : 0.05); k.flashC = c; k.brillo = 0.9; k.vineta = 0.8; k.contraste = 0.16; k.filo = 0.4;
  };
  return { id, dur, entra: 0.5, sale: 0.7, ...o, cuadro,
    // (sin la pintura de su cuerpo hace falta el grande de la vigilia: si tampoco llegó, la toma no se ve)
    omitir: (e) => !conPintura(e.heroe) && !rostroListo(e.heroe),
    pantalla: (e, tl) => {
      if (conPintura(e.heroe)) { dibujarCuadro('c_' + e.heroe.clase, tl, dur, (k, t, du) => { vida(e.heroe)(k, t, du); (extra[modo] ?? nada)(k, t, du, MARCA[e.heroe.clase].m); }); return; }
      const u = tl / dur, f = modo === 'gris' || modo === 'calla' ? 1 - sua(0.3, 0.6, u) : modo === 'oro' && u > 0.26 && u < 0.52 ? 0 : 1; ctx.save(); ctx.fillStyle = '#030202'; ctx.fillRect(0, 0, W, H); ctx.restore(); dibujarRostro(e.heroe, tl, lub(tl - ini) * f, Math.min(1, tl / 1.2)); // (el héroe grande)
    } } as Toma;
}
import { suben, chispas, motas } from './cuadro_vivo';
const nada = () => { /* nada */ };
/** Lo que vuela alrededor de la Marca según lo que le pasa. */
const extra: Partial<Record<ModoMarca, (k: Pincel, t: number, dur: number, m: [number, number]) => void>> = {
  late: (k, t, _d, m) => suben(k, m[0], m[1], 14, 60, 260, { a: 0.5 + 0.5 * lub(t - 0.4), b: 0.7 }),
  crece: (k, t, d, m) => { suben(k, m[0], m[1], 26, 90, 380, { a: 0.5 + t / d, b: 0.7 }); },
  gris: (k, t, d, m) => { suben(k, m[0], m[1], 12, 60, 240, { a: 1 - sua(0.3, 0.5, t / d), b: 0.7 }); chispas(k, d * 0.34, m[0], m[1], 40, 160, { b: 0.7, abre: 2, cae: 90 }); motas(k, m[0], m[1], 400, 260, 40, [0.55, 0.6, 0.7], { a: 0.4 * sua(0.4, 0.8, t / d), b: 0.8, sube: -10 }); },
  entra: (k, t, d, m) => { chispas(k, d * 0.38, m[0], m[1], 120, 330, { b: 0.75, abre: 2, cae: 60 }); suben(k, m[0], m[1], 24, 110, 360, { a: sua(0.38, 0.5, t / d), b: 0.7 }); },
  oro: (k, t, d, m) => { suben(k, m[0], m[1], 12, 60, 240, { a: 1 - sua(0.22, 0.28, t / d), b: 0.7 }); motas(k, m[0], m[1] - 40, 420, 300, 70, [1, 0.82, 0.42], { a: 0.8 * sua(0.52, 0.66, t / d), b: 0.8, sube: 16 }); },
};

// ------------------------------------------------------------------ el nombre del acto que empieza, sobre su tierra
/** El título del acto (la letra que arde) encima de lo que haya: nace en `t0` y se queda hasta el fundido. Va en `encima` de una toma. */
export const tituloEncima = (acto: number, t0: number, dur: number) => (tl: number) => {
  const t = tl - t0; if (t < 0) return; const D = dur - t0, k = Math.min(1, t / 1.4), g = ctx.createLinearGradient(0, H * 0.22, 0, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.32, `rgba(3,1,1,${0.62 * k})`); g.addColorStop(0.68, `rgba(3,1,1,${0.62 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, H * 0.22, W, H * 0.56); ctx.restore(); cartel(t, D + 1.6, acto, true);
};
export { sua, lub, golpe, mez };
