// Lo que comparten las películas de acto nuevas (ui/peli_acto1.ts a peli_acto7.ts, 24 dic 2026): la toma que es un cuadro vivo (ui/cuadro_vivo.ts), el héroe a oscuras
// alumbrado por su Marca, el nombre del acto que empieza encima de su tierra, y las tomas del motor que se quedan (el golpe final, la barca, la sombra...).
// `__pelisViejas` vuelve a las películas de antes (ui/cine_acto1.ts a cine_acto7.ts), y también van ellas si no hay tarjeta.
import { ctx, W, H } from '../nucleo/lienzo';
import { dibujarCuadro, pedirCuadros, pedirQuietos, soltarCuadros, cuadrosListos, conCuadros, sua, lub, golpe, mez, type Vida, type Pincel, type V3 } from './cuadro_vivo';
import { hayPintura } from './pintura_gl';
import { dibujarRostro, rostroListo } from './cine_rostro';
import { cartel } from './cine_kit';
import type { Guion, Toma } from './director';
import type { Tela3 } from './mano_viva';
import type { DatosHeroe } from '../juego/heroe';
import { con3D, va as va3 } from './escenas3d/toma';
import { pintarToma3 } from './escenas3d/taller';
import { PUNO3, BEBE3 } from './escenas3d/a5_mano';

export const conPelisNuevas = () => !(window as any).__pelisViejas && hayPintura();
/** Una toma que es un cuadro vivo. `encima` va sobre el cuadro, ya en la pantalla. */
export function tomaCuadro(id: string, cuadro: string | ((d: DatosHeroe) => string), dur: number, vida: Vida, o: Partial<Toma> & { encima?: (tl: number) => void } = {}): Toma {
  const { encima, ...r } = o; return { id, dur, entra: 0.5, sale: 0.5, ...r, cuadro, pantalla: (e, tl) => { dibujarCuadro(typeof cuadro === 'function' ? cuadro(e.heroe) : cuadro, tl, dur, vida); encima?.(tl); } } as Toma;
}
/** El guion con sus cuadros pedidos en orden (la tarjeta se abre al preparar la película y se suelta al terminar). */
export function peli(id: string, acto: number, tomas: Toma[], mas: Partial<Guion> & { /** Dibujos sueltos que usa además de las pinturas. */ sueltas?: string[] } = {}): Guion {
  return con3D({ id, acto, tomas, prepara: (d) => { const ids = tomas.flatMap((t) => (t as any).cuadros ?? [(t as any).cuadro]).filter(Boolean).map((c: any) => (typeof c === 'function' ? c(d) : c)) as string[]; /* (`cuadros`: una toma que corta entre varios) */ pedirCuadros(ids, mas.sueltas); pedirQuietos(ids); }, espera: () => cuadrosListos(2), alTerminar: soltarCuadros, ...mas });
}

// ------------------------------------------------------------------ el héroe y su Marca
/** Dónde le arde la Marca y dónde tiene la cara cada pintura de clase; `neutra`: el pecho sirve para el otro cuerpo (no se le ve la cara). */
export const MARCA: Record<string, { m: [number, number]; c: [number, number]; neutra?: boolean }> = {
  alquimista: { m: [552, 500], c: [469, 250], neutra: true }, arcanista: { m: [452, 573], c: [490, 240], neutra: true }, berserker: { m: [594, 531], c: [479, 281] }, cazadora: { m: [479, 604], c: [510, 250] },
  druida: { m: [535, 819], c: [531, 406] }, monje: { m: [573, 563], c: [490, 208] }, nigromante: { m: [500, 615], c: [490, 292], neutra: true }, templario: { m: [510, 573], c: [448, 240], neutra: true },
};
const ELLA = new Set(['arcanista', 'cazadora', 'alquimista']);
/** ¿La pintura de su clase es la de su cuerpo? (el héroe puede ser él o ella en cualquier clase) */
export const suCuerpo = (d: DatosHeroe) => { const g = (d as any).aspecto?.genero as 'h' | 'm' | undefined; return !g || (g === 'm') === ELLA.has(d.clase); };
export const conPintura = (d: DatosHeroe) => conCuadros() && !!MARCA[d.clase] && (suCuerpo(d) || !!MARCA[d.clase].neutra);
export type ModoMarca = 'late' | 'crece' | 'gris' | 'entra' | 'oro' | 'calla' | 'responde' | 'elige' | 'puno' | 'bebe';
/** Qué lleva en la mano cada pintura de clase. */
export const MANO: Record<string, Tela3> = { alquimista: 'cuero', arcanista: 'vendas', berserker: 'piel', cazadora: 'cuero', druida: 'piel', monje: 'vendas', nigromante: 'cuero', templario: 'placa' };
/**
 * El héroe solo, a oscuras, con la Marca que late en el pecho y lo alumbra. `modo`: 'late' (un poco más cada vez), 'crece' (se apura y llena todo), 'gris' (se apaga y queda
 * fría), 'entra' (la Brasa se le mete), 'oro' (calla y vuelve con la luz del dios), 'calla'. Con la Brasa delante (acto 5): 'responde' (laten a destiempo hasta que laten
 * juntas), 'elige' (las dos juntas, sin moverse, el tiempo que haga falta), 'puno' (la mano sube a buscarla, se cierra dedo por dedo y la aprieta hasta que deja de latir: la Marca se queda gris) y 'bebe' (se la
 * lleva al pecho en la palma y la Marca se la bebe; las dos duran 10 s). Si la pintura de la clase no es la de su cuerpo se ve el pecho y no la cara; si
 * tampoco sirve, el héroe grande de la vigilia (cine_rostro.ts).
 */
export function tomaMarca(id: string, dur: number, modo: ModoMarca, o: Partial<Toma> = {}, ini = 0.4): Toma {
  const cuadro = (d: DatosHeroe) => 'c_' + d.clase;
  const vida = (d0: DatosHeroe): Vida => (k, t) => {
    const d = d0, q = MARCA[d.clase], cara = suCuerpo(d), [mx, my] = q.m, [cx, cy] = cara ? q.c : [q.m[0], q.m[1] + 70], u = t / dur, tf = t - ini;
    const apura = modo === 'crece' ? 1 + u * 0.9 : 1, la = lub(tf * apura), calla = modo === 'oro' ? [0.26, 0.52] : [2, 3];
    // la Brasa a la altura de las manos, delante de él: dónde, cuánto late y cuánto le queda
    const con = modo === 'responde' || modo === 'elige' || modo === 'puno' || modo === 'bebe', pl = plano(q, cara), [bx, by] = pl.b, cerro = modo === 'puno' ? sua(2.6, 3.7, t) : 0, seca = modo === 'bebe' ? sua(4.0, 6.6, t) : 0;
    // (las dos decisiones van en tres planos: él, la mano de cerca con el pecho desenfocado detrás, y otra vez él)
    const C0 = 1.35, C1 = modo === 'puno' ? 6.7 : 4.0, cerca = (modo === 'puno' || modo === 'bebe') && t >= C0 && t < C1, tras = (modo === 'puno' || modo === 'bebe') && t >= C1;
    const lb = modo === 'responde' ? lub(tf + 0.52 * (1 - sua(0.30, 0.52, u))) : la, kb = !con ? 0 : modo === 'responde' ? sua(0, 0.10, u) : modo === 'puno' ? 1 - sua(4.76, 4.96, t) : modo === 'bebe' ? (tras ? 1 - seca : 1) : 1, lucha = modo === 'puno' ? 0.9 * golpe(t, 3.75, 6) + 0.8 * golpe(t, 4.18, 7) + 1.1 * golpe(t, 4.58, 7) : 0;
    let f = modo === 'responde' ? 0.30 + 0.75 * sua(0.28, 0.56, u) : modo === 'elige' ? 1.05 : modo === 'puno' ? 1.05 * (1 - 0.35 * cerro) * (1 - sua(4.8, 5.6, t)) + 0.60 * golpe(t, 7.2, 3) + 0.28 * golpe(t, 8.3, 3) : modo === 'bebe' ? 0.85 + 0.42 * seca + 0.6 * golpe(t, 4.0, 1.8) : modo === 'gris' ? 1 - sua(0.30, 0.62, u) : modo === 'calla' ? 1 - sua(0.12, 0.34, u) : modo === 'oro' ? (u < calla[0] ? 1 : u < calla[1] ? 1 - sua(calla[0], calla[0] + 0.06, u) : 1.65 * sua(calla[1], calla[1] + 0.08, u)) : modo === 'crece' ? 0.7 + u * 0.7 : modo === 'entra' ? 0.35 + 1.25 * sua(0.34, 0.42, u) : 0.75 + u * 0.35;
    f = Math.max(0, f); const oro = modo === 'oro' ? sua(calla[1] - 0.02, calla[1] + 0.05, u) : 0, c: V3 = [mez(1, 1.0, oro), mez(0.27, 0.70, oro), mez(0.09, 0.26, oro)], b = f * ((modo === 'late' || modo === 'crece' ? 0.78 : 0.34) + 0.95 * la); // (entre latido y latido la armadura quedaba a oscuras)
    if (modo === 'responde') k.camara([[0, bx - 6, by - 26, pl.z * 1.9, 1.0], [dur * 0.45, mez(bx, mx, 0.5), mez(by, my, 0.55), pl.z * 1.55, 0.2], [dur, mez(mx, pl.x, 0.6), mez(my, pl.y, 0.8), pl.z * 1.16, -0.4]]);
    else if (modo === 'elige') k.camara([[0, pl.x, pl.y, pl.z * 1.05, -0.4], [dur, pl.x, pl.y, pl.z, 0]]);
    else if (modo === 'oro') { const mz2 = cara ? pl.z * 1.38 : 1.75, yy = cara ? mez(my, cy, 0.46) : my; k.camara([[0, mx, my - 16, mz2 * 1.28, -1.0], [dur * 0.5, mez(mx, cx, 0.3), mez(my, yy, 0.6), mz2 * 1.12, 0], [dur, mez(mx, cx, 0.5), yy, mz2, 0.5]]); }
    else if ((modo === 'puno' || modo === 'bebe') && t < C0) k.camara([[0, pl.x, pl.y, pl.z, 0], [C0, mez(pl.x, bx, 0.6), mez(pl.y, by - 30, 0.6), pl.z * 1.45, modo === 'puno' ? 0.4 : -0.4]]);
    else if (cerca) k.camara([[C0, bx + (modo === 'puno' ? 14 : 0), by - 26, pl.z * 1.75, modo === 'puno' ? 0.8 : -0.8], [C1, bx, by - (modo === 'puno' ? 20 : 62), pl.z * (modo === 'puno' ? 2.0 : 1.85), 0]]);
    else if (modo === 'puno') k.camara([[C1, mx, my + 10, pl.z * 1.7, 0.4], [dur, mez(mx, cx, cara ? 0.7 : 0.1), mez(my, cy, cara ? 0.62 : 0.1), pl.z * 1.45, -0.5]]);
    else if (modo === 'bebe') k.camara([[C1, mx, my + 34, pl.z * 2.05, 0.5], [6.4, mx, my + 4, pl.z * 1.8, 0], [dur, mez(mx, cx, cara ? 0.7 : 0.1), mez(my, cy, cara ? 0.66 : 0.1), pl.z * 1.42, -0.5]]);
    else k.camara([[0, mx + (cx - mx) * 0.15, my - 20, cara ? 1.55 : 1.9, -1.2], [dur * 0.5, mez(mx, cx, cara ? 0.55 : 0.3), mez(my, cy, cara ? 0.55 : 0.3), cara ? 1.62 : 2.0, 0], [dur, mez(mx, cx, cara ? 0.9 : 0.2), mez(my, cy, cara ? 0.95 : 0.1), cara ? 1.78 : 2.15, 0.8]]);
    k.px = Math.sin(u * Math.PI - Math.PI / 2) * 14; k.py = -5 + 8 * u; k.piv = 0.6; k.foco = cerca ? 1.45 : 0.62; k.desenfoque = cerca ? 24 : 5;
    const gris = modo === 'gris' || modo === 'puno', frio = gris ? 0.10 + 0.10 * sua(0.4, 0.7, u) : modo === 'late' || modo === 'crece' ? 0.17 : 0.10; k.amb = [frio * 0.80, frio * 0.92, frio * 1.25]; k.arde = 0; k.titila = 0.2; k.halo = 0; k.muerto = [0.05, 0.06, 0.075]; k.arco = [1, 0.1, -1.05, 0.05, 0.26];
    k.fuente(mx, my, 62 + 60 * seca, f * ((modo === 'late' || modo === 'crece' ? 0.95 : 0.55) + 1.6 * la)); if (gris && u > 0.5) k.muerto = [0.11, 0.115, 0.125];
    if (con && kb > 0.004 && !(tras && modo === 'bebe')) { const lz = kb * (0.42 + 0.62 * lb) * (1 - cerro * 0.62) + lucha * 0.5; k.luz(bx, by, mez(150, 90, cerro), mez(340, 190, cerro), [1, 0.42, 0.14], (cerca ? 1.2 : 2.0) * lz, true); k.luz(bx - 30, by - 40, 380, 460, [1, 0.40, 0.14], 0.46 * lz); }
    if (modo === 'responde' || modo === 'elige' || ((modo === 'puno' || modo === 'bebe') && t < C0)) brasaDelante(k, bx, by, kb, lb, pl.e);
    // la mano de cerca: mide lo que haga falta para llenar el cuadro
    if (cerca) {
      const ve = (H * 0.79) / (Math.max(W / 1000, H * 0.79 / 1500) * k.z), e = Math.min(0.74 * ve / 165, 0.86 * ve * (W / (H * 0.79)) / 190) * (modo === 'puno' ? 1 + 0.26 * sua(2.4, 4.7, t) : 1), g = t - C0, br = mez(by, k.y - 10 * e, 0.9);
      if (modo === 'puno') {
        const d = (a: number) => 0.10 + 0.08 * sua(1.7, 2.2, t) + 0.60 * sua(a, a + 0.80, t) + 0.22 * sua(3.7, 4.65, t) - 0.40 * sua(5.7, 6.6, t), ap = sua(3.6, 4.7, t), tie = ap * (1 - sua(4.8, 5.05, t)), mx2 = bx + 1.3 * Math.sin(t * 47) * tie * e, my2 = br + 1.1 * Math.sin(t * 39) * tie * e;
        if (t < 3.4) aura(k, mx2, my2, kb * (1 - cerro) * 0.9, lb, e * 0.95);
        k.mano = { x: mx2, y: my2, e, gira: 0.04 * ap + 0.012 * Math.sin(t * 31) * tie, dedos: [d(2.90), d(2.75), d(2.60), d(2.45)], pulgar: 0.05 + 0.95 * sua(3.15, 3.95, t) - 0.4 * sua(5.7, 6.6, t), luz: kb * (0.60 + 0.55 * lb) + lucha * kb, carbon: t > 4.95 ? 0 : 1 - 0.18 * sua(3.0, 3.8, t) - 0.30 * ap, piel: MANO[d0.clase], baja: 46 * (1 - sua(0, 0.7, g)) + 90 * sua(6.0, 6.7, t) ** 2 };
        for (const q of [3.75, 4.18, 4.58]) chispas(k, q, mx2, my2 - 8 * e, 24, 150 * e, { b: 1.05, abre: 1.5, cae: 130 * e, sem: q * 100, delante: true, ancho: 40 * e, g: 0.45 * e }); chispas(k, 4.9, mx2, my2 - 6 * e, 90, 200 * e, { b: 1.05, abre: 1.7, cae: 150 * e, sem: 900, delante: true, ancho: 50 * e, g: 0.45 * e }); humo(k, 4.86, mx2, my2 - 22 * e, 4.0, 30, { ancho: 60 * e, sube: 120 * e, delante: true, b: 1.05, a: 1.3 });
        // (lo que queda de ella: ceniza, que se le escurre entre los dedos)
        k.dibuja((q) => { for (let i = 0; i < 130; i++) { const v = t - 5.0 - h1(i + 3) * 1.7; if (v < 0 || v > 1.6) continue; const p = q.X(mx2 + (-40 + 76 * h1(i + 13)) * e + 4 * Math.sin(v * 4 + i) * e, my2 + (34 + 30 * v + 120 * v * v * 0.5) * e, 1.05), z = (0.7 + 1.7 * h1(i + 23) ** 2) * q.u * e; suelto(q.S, p[0], p[1], z * 1.8, z * 1.6, q.r('copo'), i % 6 ? [0.36, 0.35, 0.37] : [0.95, 0.36, 0.12], 0.8 * Math.min(1, v * 5) * (1 - v / 1.6), i % 6 ? 0 : 1); } }, true);
      } else {
        const ab = 0.12 + 0.05 * Math.sin(t * 1.3), sube = 34 * e * sua(2.6, 4.0, t), y = br + 14 * e - sube; aura(k, bx, y, 0.95 * kb, lb, e * 0.95);
        k.mano = { x: bx, y, e, dedos: [ab, ab * 0.9, ab * 0.95, ab * 1.1], pulgar: 0.06, luz: kb * (0.62 + 0.55 * lb), carbon: 1, piel: MANO[d0.clase], baja: 46 * (1 - sua(0, 0.7, g)) }; suben(k, bx, y - 20 * e, 16, 70 * e, 170 * e, { a: 0.9, b: 1.0, g: e * 0.8 });
      }
    }
    if (modo === 'bebe' && tras) { const a = 1 - sua(6.0, 7.0, t); if (va3(BEBE3)) { for (let i = 0; i < 5; i++) { const v = fr((t - C1) * 0.62 + i / 5), sv = v * v * (3 - 2 * v), x = mez(bx + (i % 2 ? 58 : -58), mx, sv) + 22 * Math.sin(i * 2.4 + v * 5) * (1 - sv), y = mez(by + 36, my, sv); k.luz(x, y, 74 - 26 * sv, 92 - 30 * sv, [1, 0.40, 0.13], 1.55 * a * Math.sin(Math.PI * Math.min(1, v * 1.08)) ** 0.8); } /* (con la mano en 3D el fuego ya se vio entrar por la manga: acá le termina de subir al pecho por debajo de la ropa) */ } else hilos(k, bx, my + 250, mx, my, a); k.luz(mx, my + 210, 160, 260, [1, 0.42, 0.14], 1.5 * a * (0.7 + 0.3 * lb)); suben(k, mx, my, 26, 120, 380, { a: sua(4.0, 5.0, t), b: 0.75 }); chispas(k, C1, mx, my, 90, 280, { b: 0.95, abre: 2, cae: 60, delante: true }); }
    k.luz(mx, my, 240, 180, c, b * 2.7, !con); k.luz(mx, my + 30, 330, 430, c, b * 0.85); k.luz(mx - 420, cy - 260, 520, 520, [0.42, 0.55, 0.95], modo === 'puno' && tras ? 1.25 : gris ? 0.42 + 0.4 * sua(0.4, 0.8, u) : 0.34);
    k.pedazo(mx, my + 60, 330, 360, { e: 0.010 * Math.sin(t * 1.5), dy: -1.6 * Math.sin(t * 1.5) }); if (cara) k.pedazo(cx, cy, 190, 210, { g: 0.020 * Math.sin(t * 0.5) + (gris || modo === 'calla' ? 0.045 * sua(0.4, 0.8, u) : 0), gx: cx, gy: cy + 190 }); k.viento = 0.45; k.neutro = 0.6 * oro;
    if (modo === 'entra') { const g = golpe(t, dur * 0.38, 2.2); k.flash = g * 1.1; k.sacude = g * 5; k.cometa = u < 0.38 ? (() => { const v = sua(0.02, 0.38, u); return { x: mez(mx + 520, mx, v ** 1.6), y: mez(my - 320, my, v ** 1.2) + Math.sin(t * 3) * 14 * (1 - v), dx: -520, dy: 320, k: sua(0, 0.06, u), s: 1.1 }; })() : null; if (k.cometa) k.luz(k.cometa.x, k.cometa.y, 260, 300, [1, 0.42, 0.14], 1.8 * k.cometa.k); }
    k.flash += la * f * (modo === 'crece' ? 0.10 + 0.22 * u : 0.05); k.flashC = c; k.brillo = 0.9; k.vineta = 0.8; k.contraste = 0.16; k.filo = 0.4;
  };
  // (las dos decisiones, de cerca, van con la mano esculpida en 3D: escenas3d/a5_mano.ts. Si la tarjeta no puede, la mano pintada de antes)
  const M3 = modo === 'puno' ? PUNO3 : modo === 'bebe' ? BEBE3 : null, M0 = 1.35, M1 = modo === 'puno' ? 6.7 : 4.0;
  return { id, dur, entra: 0.5, sale: 0.7, ...o, cuadro, ...(M3 ? { forja: M3 } : {}),
    // (sin la pintura de su cuerpo hace falta el grande de la vigilia: si tampoco llegó, la toma no se ve)
    omitir: (e) => !conPintura(e.heroe) && !rostroListo(e.heroe),
    pantalla: (e, tl) => {
      if (M3 && tl >= M0 && tl < M1 && va3(M3) && pintarToma3(M3, tl - M0)) return;
      if (conPintura(e.heroe)) { dibujarCuadro('c_' + e.heroe.clase, tl, dur, (k, t, du) => { vida(e.heroe)(k, t, du); (extra[modo] ?? nada)(k, t, du, MARCA[e.heroe.clase].m); }); return; }
      const u = tl / dur, f = modo === 'gris' || modo === 'calla' ? 1 - sua(0.3, 0.6, u) : modo === 'oro' && u > 0.26 && u < 0.52 ? 0 : 1; ctx.save(); ctx.fillStyle = '#030202'; ctx.fillRect(0, 0, W, H); ctx.restore(); dibujarRostro(e.heroe, tl, lub(tl - ini) * f, Math.min(1, tl / 1.2)); // (el héroe grande)
    } } as Toma;
}
import { suben, chispas, motas, h1, fr } from './cuadro_vivo';
import { suelto } from './pintura_gl';
/** Dónde queda la Brasa delante de él y desde dónde se ven los dos y su cara: entero entre las franjas, y con los botones abajo (parado) o a los lados (acostado). */
export function plano(q: { m: [number, number]; c: [number, number] }, cara: boolean) {
  const [mx, my] = q.m, cy = cara ? q.c[1] : my - 90, parado = H > W, b: [number, number] = [mx + (mx < 500 ? 26 : -26), my + 158], y0 = Math.max(cy - (cara ? 168 : 20), my - 520), y1 = b[1] + (cara ? 74 : 160), al = (y1 - y0) * (parado ? 0.79 / 0.52 : 1.0), z = Math.min(1.9, (H * 0.79) / (al * Math.max(W / 1000, H * 0.79 / 1500)));
  return { b, x: mez(mx, cara ? q.c[0] : mx, 0.4), y: y0 + al / 2, z, e: 1 };
}
/** El aire de la Brasa: su halo, la llama que le nace por detrás y lo que se le desprende (sin el carbón: cuando lo tiene la mano). */
export function aura(k: Pincel, x: number, y: number, a: number, l: number, e: number, b = 1.05) {
  if (!k.cometa && a > 0.02) k.cometa = { x: x + k.px * (b - 0.75), y: y + 8 * e + k.py * (b - 0.75), dx: 0.10 * Math.sin(k.t * 1.7), dy: 1, k: a * (0.40 + 0.34 * l), s: 0.92 * e, largo: (78 + 26 * l) * e, tinte: [1, 0.84, 0.66] };
  k.dibuja((q) => {
    const p = q.X(x, y, b), z = q.u * e, luz = q.r('luz'), br = q.r('brasa'), m = 0.50 + 0.50 * l, t = q.t;
    suelto(q.S, p[0], p[1], 360 * z, 330 * z, luz, [1, 0.30, 0.09], 0.40 * a * m, 1); suelto(q.S, p[0], p[1] + 6 * z, 132 * z, 124 * z, luz, [1, 0.44, 0.14], 0.60 * a * m, 1);
    // (lo que se le desprende)
    for (let i = 0; i < 9; i++) { const vi = 0.9 + h1(i) * 0.9, n = (t + h1(i + 9) * 3) / vi, u = fr(n), f = Math.floor(n), an = (h1(i + 21 + f * 3.7) - 0.5) * 46, px = p[0] + (an * (1 - u * 0.4) + Math.sin(t * 5 + i * 2) * 7 * u) * z, py = p[1] - (12 + u * (70 + 60 * h1(i + f))) * z, g = (3.4 * (1 - u) + 0.9) * z; suelto(q.S, px, py, g, g * 1.5, br, u < 0.3 ? [1.2, 0.86, 0.42] : u < 0.65 ? [1.1, 0.48, 0.14] : [0.8, 0.2, 0.05], (1 - u) * 0.9 * a, 1); }
  });
}
/** Lo que la Marca se bebe: hilos de fuego que salen del carbón y entran en el pecho, cada uno por su curva. */
export function hilos(k: Pincel, x0: number, y0: number, x1: number, y1: number, a: number) {
  if (a <= 0.01) return; k.dibuja((q) => {
    const br = q.r('brasa'), lz = q.r('luz'); for (let h = 0; h < 8; h++) {
      // (cada hilo serpentea por su lado, se junta con los demás y entra; adentro de cada uno corren gotas más vivas)
      const s = (h - 3.5) / 3.5, am = 46 + 52 * h1(h + 3), f0 = q.t * (1.1 + 0.5 * h1(h + 9)) + h * 1.9, N = q.tactil ? 22 : 34, gr = 0.55 + 0.9 * h1(h + 21), B = (u: number): [number, number] => { const o = Math.sin(u * Math.PI); return [mez(x0 + s * 58, x1, u * u * (3 - 2 * u)) + o * (s * am * 0.55 + 13 * Math.sin(u * 7.5 - f0 * 1.6)), mez(y0, y1, u) + o * 7 * Math.cos(u * 6 + f0)]; };
      for (let i = 0; i < N; i++) { const u = fr(q.t * (0.50 + 0.12 * h1(h)) + i / N), [px, py] = B(u), [nx, ny] = B(Math.min(1, u + 0.02)), p = q.X(px, py, 0.98), n = q.X(nx, ny, 0.98), vi = 0.35 + 0.65 * h1(i * 7 + h * 3) ** 2, g = (1.3 + 2.4 * vi) * gr * q.u, f = Math.min(1, u * 9) * (1 - sua(0.94, 1, u)); suelto(q.S, p[0], p[1], Math.max(g * 5, Math.hypot(x1 - x0, y1 - y0) / N * 2.6 * q.u), g, br, vi > 0.7 ? [1.25, 0.92, 0.52] : [1.15, 0.42 + 0.34 * u, 0.12], a * f * (0.30 + 0.62 * vi), 1, Math.atan2(n[1] - p[1], n[0] - p[0])); }
    }
    const m = q.X(x1, y1, 0.9); suelto(q.S, m[0], m[1], 150 * q.u, 150 * q.u, lz, [1, 0.42, 0.14], 0.55 * a, 1);
  }, true);
}
/** La Brasa delante de él: el carbón pintado de los primeros hermanos (hornear/cuadros_vivos.py, `carbon`), cada grieta latiendo a su tiempo, la llama que le nace por detrás y su aire.
 *  Late con `l`; `e` 1 mide unas 60 unidades de ancho; `gira` en radianes. */
export function brasaDelante(k: Pincel, x: number, y: number, a: number, l: number, e: number, b = 1.05, gira = 0) {
  aura(k, x, y, a, l, e, b);
  k.dibuja((q) => {
    const p = q.X(x, y, b), z = q.u * e, luz = q.r('luz'), br = q.r('brasa'), m = 0.50 + 0.50 * l, t = q.t, C = q.r('carbon0');
    if (C) {
      const an = 78 * z, al = an * C[3] / C[2]; suelto(q.S, p[0], p[1], an, al, C, [0.92, 0.88, 0.90], Math.min(1, a * 1.6), 0, gira);
      for (let i = 1; i < 4; i++) { const f = (0.42 + 0.95 * l + 0.26 * Math.sin(t * (2.3 + i * 0.7) + i * 2.1) + 0.12 * Math.sin(t * 11 + i * 4)) * a; if (f > 0.01) suelto(q.S, p[0], p[1], an, al, q.r('carbon' + i), [1.05 * f, 1.0 * f, 0.96 * f], 1, 1, gira); }
      suelto(q.S, p[0] + 6 * z * Math.sin(gira), p[1] + 17 * z * Math.cos(gira), 52 * z, 46 * z, luz, [1, 0.52, 0.18], a * (0.16 + 0.42 * l), 1);
    } else { suelto(q.S, p[0], p[1] + 2 * z, 46 * z, 40 * z, br, [0.10, 0.03, 0.02], 0.9 * a, 0); suelto(q.S, p[0], p[1] + 2 * z, 40 * z, 34 * z, br, [1.0, 0.34, 0.08], 0.85 * a * m, 1); }
  });
}
/** El farol gótico (hornear/cuadros_vivos.py, `farol`) colgado de (x, y) con su cadena; `al` es lo que mide de alto en unidades del cuadro, `gi` cuánto se mece. Devuelve dónde queda su luz. */
export function farol(k: Pincel, x: number, y: number, al: number, gi: number, o: { cadena?: number; b?: number; luz?: number } = {}): [number, number] {
  const ca = o.cadena ?? al * 0.25, b = o.b ?? 0.4, L = ca + al * 0.62, lx = x - Math.sin(gi) * L, ly = y + Math.cos(gi) * L, fa = (o.luz ?? 1) * (0.86 + 0.10 * Math.sin(k.t * 9.1) * Math.sin(k.t * 5.3) + 0.05 * Math.sin(k.t * 17));
  k.dibuja((q) => {
    const u = q.u, br = q.r('brasa'), lz = q.r('luz'), F = q.r('farol0'), c = Math.cos(gi), s = Math.sin(gi), P = (d: number) => q.X(x - s * d, y + c * d, b), n = Math.max(3, Math.round(ca / 3)); for (let i = 0; i < n; i++) { const p = P(ca * (i + 0.5) / n); suelto(q.S, p[0], p[1], 1.5 * u, ca / n * 1.5 * u, br, [0.035, 0.032, 0.034], 1, 0, gi + (i % 2 ? 0.35 : -0.35)); }
    const p = P(L); suelto(q.S, p[0], p[1], al * 3.4 * u, al * 3.4 * u, lz, [1, 0.50, 0.18], 0.34 * fa, 1); suelto(q.S, p[0], p[1], al * 1.25 * u, al * 1.25 * u, lz, [1, 0.58, 0.24], 0.40 * fa, 1); if (!F) return;
    const h = al * 1.09, w = h * F[2] / F[3], m = P(ca + h * 0.41); suelto(q.S, m[0] - w * 0.045 * u, m[1], w * u, h * u, F, [0.62, 0.62, 0.66], 1, 0, gi); suelto(q.S, m[0] - w * 0.045 * u, m[1], w * u, h * u, q.r('farol1'), [1.5 * fa, 1.3 * fa, 1.05 * fa], 1, 1, gi); suelto(q.S, p[0], p[1] + al * 0.03 * u, al * 0.16 * u, al * 0.24 * u, br, [1.2, 1.0, 0.66], 0.9 * fa, 1, gi);
  }); return [lx, ly];
}
const nada = () => { /* nada */ };
/** Humo gris que se escapa de lo que se apagó. */
export function humo(k: Pincel, t0: number, x: number, y: number, dura = 4, n = 22, o: { ancho?: number; sube?: number; b?: number; c?: V3; a?: number; delante?: boolean } = {}) {
  k.dibuja((q) => { const g0 = q.t - t0; if (g0 < 0 || g0 > dura + 2.5) return; for (let i = 0; i < n; i++) { const g = g0 - h1(i + 5) * dura * 0.55, vi = 1.8 + h1(i + 15) * 1.4; if (g < 0 || g > vi) continue; const u = g / vi, p = q.X(x + (h1(i + 25) - 0.5) * (o.ancho ?? 24) + Math.sin(u * 4 + i) * 16 * u + 10 * u, y - (o.sube ?? 150) * u * (0.6 + h1(i + 35) * 0.6), o.b ?? 0.9), r = (14 + 62 * u) * q.u; suelto(q.S, p[0], p[1], r * 1.6, r * 1.6, q.r('luz'), o.c ?? [0.20, 0.20, 0.22], Math.sin(Math.min(1, u * 1.2) * Math.PI) * 0.34 * (o.a ?? 1), 0.12, i); } }, o.delante);
}
/** Lo que vuela alrededor de la Marca según lo que le pasa. */
const extra: Partial<Record<ModoMarca, (k: Pincel, t: number, dur: number, m: [number, number]) => void>> = {
  late: (k, t, _d, m) => suben(k, m[0], m[1], 14, 60, 260, { a: 0.5 + 0.5 * lub(t - 0.4), b: 0.7 }),
  crece: (k, t, d, m) => { suben(k, m[0], m[1], 26, 90, 380, { a: 0.5 + t / d, b: 0.7 }); },
  gris: (k, t, d, m) => { suben(k, m[0], m[1], 12, 60, 240, { a: 1 - sua(0.3, 0.5, t / d), b: 0.7 }); chispas(k, d * 0.34, m[0], m[1], 40, 160, { b: 0.7, abre: 2, cae: 90 }); motas(k, m[0], m[1], 400, 260, 40, [0.55, 0.6, 0.7], { a: 0.4 * sua(0.4, 0.8, t / d), b: 0.8, sube: -10 }); },
  entra: (k, t, d, m) => { chispas(k, d * 0.38, m[0], m[1], 120, 330, { b: 0.75, abre: 2, cae: 60 }); suben(k, m[0], m[1], 24, 110, 360, { a: sua(0.38, 0.5, t / d), b: 0.7 }); },
  responde: (k, t, _d, m) => { suben(k, m[0], m[1] + 145, 16, 70, 300, { a: 0.9, b: 1.0 }); suben(k, m[0], m[1], 10, 60, 240, { a: 0.7 * lub(t - 0.4), b: 0.7, sem: 40 }); },
  elige: (k, t, _d, m) => { suben(k, m[0], m[1] + 145, 16, 70, 300, { a: 0.9, b: 1.0 }); suben(k, m[0], m[1], 10, 60, 240, { a: 0.4 + 0.5 * lub(t - 0.4), b: 0.7, sem: 40 }); },
  puno: (k, t, _d, m) => motas(k, m[0], m[1], 400, 260, 46, [0.55, 0.6, 0.7], { a: 0.45 * sua(6.7, 8.4, t), b: 0.8, sube: -10 }),
  oro: (k, t, d, m) => { suben(k, m[0], m[1], 12, 60, 240, { a: 1 - sua(0.22, 0.28, t / d), b: 0.7 }); motas(k, m[0], m[1] - 40, 420, 300, 70, [1, 0.82, 0.42], { a: 0.8 * sua(0.52, 0.66, t / d), b: 0.8, sube: 16 }); },
};

// ------------------------------------------------------------------ el nombre del acto que empieza, sobre su tierra
/** El título del acto (la letra que arde) encima de lo que haya: nace en `t0` y se queda hasta el fundido. Va en `encima` de una toma. */
export const tituloEncima = (acto: number, t0: number, dur: number) => (tl: number) => {
  const t = tl - t0; if (t < 0) return; const D = dur - t0, k = Math.min(1, t / 1.4), g = ctx.createLinearGradient(0, H * 0.22, 0, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.32, `rgba(3,1,1,${0.62 * k})`); g.addColorStop(0.68, `rgba(3,1,1,${0.62 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, H * 0.22, W, H * 0.56); ctx.restore(); cartel(t, D + 1.6, acto, true);
};
export { sua, lub, golpe, mez };
