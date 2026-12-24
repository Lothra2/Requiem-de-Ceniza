// El héroe y la Corona de Aun-Saar (24 dic 2026): la pintura de su clase a oscuras, con la Corona de verdad (ui/corona_viva.ts) en el aire delante de él, bajándole sobre la cabeza o
// encendida detrás como el aro del dios. Lo usan el cierre del acto 7 (ui/peli_acto7.ts) y los cuatro finales (ui/peli_finales.ts).
import type { Toma } from './director';
import type { DatosHeroe } from '../juego/heroe';
import { ctx, W, H } from '../nucleo/lienzo';
import { dibujarRostro, rostroListo } from './cine_rostro';
import { dibujarCuadro, suben, chispas, motas, nieve, h1, fr, type Pincel, type V3, type Vida } from './cuadro_vivo';
import { MARCA, suCuerpo, conPintura, plano, sua, lub, golpe, mez, humo } from './pelis_kit';
import { suelto } from './pintura_gl';
import type { Corona } from './corona_viva';

/** Detrás de cada cabeza: dónde va el centro del aro, su radio (en unidades del cuadro) y qué tan hondo queda el fondo. */
export const HALO: Record<string, { x: number; y: number; r: number; h: number }> = {
  alquimista: { x: 474, y: 226, r: 204, h: 0.14 }, arcanista: { x: 492, y: 230, r: 204, h: 0.165 }, berserker: { x: 480, y: 240, r: 236, h: 0.21 }, cazadora: { x: 494, y: 236, r: 236, h: 0.2 },
  druida: { x: 508, y: 384, r: 268, h: 0.18 }, monje: { x: 494, y: 208, r: 198, h: 0.22 }, nigromante: { x: 484, y: 278, r: 210, h: 0.165 }, templario: { x: 450, y: 236, r: 204, h: 0.30 },
};
export const ORO: V3 = [1, 0.74, 0.34], BRASA: V3 = [1, 0.36, 0.10], FRIO: V3 = [0.62, 0.78, 1];
/** Lo que comparten todas: él a oscuras, respirando, con la luz fría de siempre desde arriba. `f` cuánto le arde la Marca y `la` su latido; `gris` si la tiene apagada. */
export function heroeAOscuras(k: Pincel, d: DatosHeroe, t: number, o: { f: number; la: number; gris?: boolean; frio?: number; luna?: number }) {
  const q = MARCA[d.clase], cara = suCuerpo(d), [mx, my] = q.m, [cx, cy] = cara ? q.c : [mx, my - 90], fr0 = o.frio ?? 0.10; k.amb = [fr0 * 0.80, fr0 * 0.92, fr0 * 1.25]; k.arde = 0; k.titila = 0.2; k.halo = 0; k.muerto = o.gris ? [0.11, 0.115, 0.125] : [0.05, 0.06, 0.075]; k.arco = [1, 0.1, -1.05, 0.05, 0.26];
  k.piv = 0.6; k.foco = 0.55; k.desenfoque = 5; k.viento = 0.45; k.brillo = 0.8; k.umbral = 0.62; k.vineta = 0.8; k.contraste = 0.16; k.filo = 0.4; const b = o.f * (0.34 + 0.95 * o.la);
  if (o.f > 0.01) { k.fuente(mx, my, 62, o.f * (0.55 + 1.6 * o.la)); k.luz(mx, my, 240, 180, [1, 0.27, 0.09], b * 2.5); k.luz(mx, my + 30, 330, 420, [1, 0.27, 0.09], b * 0.7); }
  k.luz(mx - 420, cy - 260, 520, 520, [0.42, 0.55, 0.95], o.luna ?? (o.gris ? 0.75 : 0.34)); k.pedazo(mx, my + 60, 330, 360, { e: 0.010 * Math.sin(t * 1.5), dy: -1.6 * Math.sin(t * 1.5) });
  return { mx, my, cx, cy, cara, q };
}
/** Una toma con la pintura de su clase; si la pintura no es de su cuerpo, el héroe grande de la vigilia (y si tampoco llegó, no se ve). */
export function tomaHeroe(id: string, dur: number, vida: (d: DatosHeroe) => Vida, o: Partial<Toma> & { late?: number } = {}): Toma {
  const { late = 1, ...r } = o; return { id, dur, entra: 0.5, sale: 0.7, ...r, cuadro: (d: DatosHeroe) => 'c_' + d.clase, omitir: (e: any) => (r.omitir?.(e) ?? false) || (!conPintura(e.heroe) && !rostroListo(e.heroe)),
    pantalla: (e: any, tl: number) => { if (conPintura(e.heroe)) { dibujarCuadro('c_' + e.heroe.clase, tl, dur, vida(e.heroe)); return; } ctx.save(); ctx.fillStyle = '#030202'; ctx.fillRect(0, 0, W, H); ctx.restore(); dibujarRostro(e.heroe, tl, lub(tl - 0.4) * late, Math.min(1, tl / 1.2)); } } as Toma;
}
/** El aro detrás de la cabeza de su clase. `s` 1 en su sitio. */
export const aroDetras = (d: DatosHeroe, o: Partial<Corona> = {}): Corona => { const h = HALO[d.clase] ?? HALO.monje; return { x: h.x, y: h.y, e: h.r / 100, n: [0.10, 0.05, 1], gi: -1.86, abre: 1, atras: true, lejos: 1100, ...o }; };
/** Prepara la capa de atrás para su clase. */
export const hondoDe = (k: Pincel, d: DatosHeroe) => { const h = HALO[d.clase] ?? HALO.monje; k.hondo = h.h; k.hondoY = h.y + h.r * 0.62; return h; };

/**
 * La Corona en sus manos: flota delante de él, a la altura del pecho, y él la mira. Con la Brasa bebida (`viva`) las siete brasas engastadas prenden de a una con cada latido de la Marca;
 * con la Marca gris no pasa nada, y se queda como un pedazo de oro frío.
 */
export function tomaLleva(id: string, dur: number, viva: boolean, o: Partial<Toma> = {}): Toma {
  return tomaHeroe(id, dur, (d) => (k, t) => {
    const u = t / dur, tf = t - 0.4, la = viva ? lub(tf) : 0, { mx, my, cx, cy, cara, q } = heroeAOscuras(k, d, t, { f: viva ? 0.75 + 0.3 * u : 0, la, gris: !viva, frio: viva ? undefined : 0.17, luna: viva ? undefined : 1.25 }), pl = plano(q, cara), ca = viva ? 0.35 + 0.65 * sua(0.10, 0.85, u) : 0.10 * (1 - sua(0.05, 0.4, u)), pr = viva ? Math.min(7, Math.max(0, tf / 1.1) * 1.25) : 0, bx = mx + (mx < 500 ? 10 : -10), by = my + 96 + 5 * Math.sin(t * 1.1);
    k.camara([[0, mez(bx, pl.x, 0.2), by - 30, pl.z * 1.70, 0.8], [dur * 0.5, mez(bx, pl.x, 0.6), mez(by, pl.y, 0.55), pl.z * 1.20, 0.1], [dur, pl.x, pl.y + 8, pl.z * 1.02, -0.5]]); k.px = 14 * Math.sin(u * 3 - 1.5); k.py = -5 + 8 * u;
    // (la luz que la Corona le devuelve desde abajo: de oro, y con la Brasa se le va poniendo roja)
    const lz = viva ? 0.62 + 0.75 * ca * (0.6 + 0.4 * la) : 1.0, c: V3 = viva ? [1, mez(0.70, 0.46, ca), mez(0.34, 0.15, ca)] : [0.86, 0.80, 0.70]; k.luz(bx, by - 40, 190, 330, c, lz * 1.15, true); if (cara) k.luz(mez(bx, cx, 0.6), cy + 170, 210, 300, c, lz * (viva ? 0.95 : 1.15)); k.neutro = 0.35;
    k.corona({ x: bx, y: by, e: 1.32, n: [0.10 + 0.05 * Math.sin(t * 0.7), 1, 0.30 + 0.04 * Math.sin(t * 0.9)], gi: 1.35 + 0.16 * t, alto: 14, lejos: 760, calor: ca * (0.75 + 0.35 * la), prende: pr, b: 1.0, de: [-0.45, 0.8, 0.35], luz: viva ? [0.80, 0.74, 0.72] : [1.05, 0.98, 0.90], deAtras: [0.2, -0.75, 0.5], atrasLuz: viva ? [1.0, 0.36, 0.12] : [0.40, 0.42, 0.50], aire: viva ? [0.115, 0.115, 0.135] : [0.17, 0.165, 0.17] });
    if (cara) k.pedazo(cx, cy, 190, 210, { g: 0.030 * sua(0.2, 0.7, u) + 0.012 * Math.sin(t * 0.5), gx: cx, gy: cy + 190 });
    if (viva) { suben(k, bx, by - 10, 18, 230, 300, { a: 0.75 * ca, b: 1.0 }); for (let i = 1; i <= 7; i++) chispas(k, 0.4 + i * 0.88, bx + Math.cos(i * 0.9) * 110, by + Math.sin(i * 0.9) * 30, 14, 90, { b: 1.0, abre: 1.6, cae: 90, sem: i * 40, g: 0.6 }); } else motas(k, mx, my, 400, 260, 46, [0.55, 0.6, 0.7], { a: 0.4, b: 0.8, sube: -10 });
    k.flash = la * 0.05 * ca; k.flashC = [1, 0.4, 0.14];
  }, { late: viva ? 1 : 0, ...o });
}

/**
 * Te la pones. La Corona baja del aire girando, pasa por detrás de la cabeza y se clava ahí. Con la Brasa bebida (`viva`) la reconoce: la Marca salta, las púas se abren como rayos, las
 * siete brasas prenden de golpe, el fuego corre por el aro y todo se llena de luz. Con la Marca gris no pasa nada: las púas empiezan a abrirse y se quedan a medio camino, y la escarcha le sube.
 */
export function tomaPonerse(id: string, dur: number, viva: boolean, o: Partial<Toma> = {}): Toma {
  const G = 4.2; return tomaHeroe(id, dur, (d) => (k, t) => {
    const h = hondoDe(k, d), g = t - G, pr = sua(0, 0.9, g), la = viva ? lub(g < 0 ? t - 0.4 : (g - 0.05) * 1.25) : 0, f = viva ? 0.6 + 0.9 * sua(0, 0.5, g) : 0, hi = viva ? 0 : sua(1.6, 7.5, g), { mx, my, cx, cy, cara, q } = heroeAOscuras(k, d, t, { f, la, gris: !viva, frio: 0.10 + (viva ? 0.10 * pr : 0.10), luna: viva ? 0.34 * (1 - pr * 0.6) : 1.35 + 0.35 * hi }), pl = plano(q, cara);
    // de dónde baja: de adelante y arriba, echada, y al llegar se para y le queda detrás
    const v = sua(0.3, G - 0.35, t), w = sua(G - 1.15, G, t), alto = mez(h.y - 330, h.y - 26, v) + 26 * w, e = (h.r / 100) * mez(1.18, 1, w), yy = alto + (g > 0 ? 9 * Math.exp(-g * 7) * Math.sin(g * 34) : 0), n: V3 = [mez(0.22, 0.10, w), mez(1, 0.05, w), mez(0.42, 1, w)], ab = viva ? sua(0.12, 0.62, g) * (1 + 0.12 * Math.exp(-Math.max(0, g - 0.5) * 5) * Math.sin(Math.max(0, g - 0.5) * 24)) : 0.42 * sua(0.2, 1.5, g), ca = viva ? 0.22 + 0.95 * sua(0, 0.35, g) + 0.18 * la * pr : 0.14 * (1 - sua(0, 0.9, g)), pe = viva ? 7 * sua(0.02, 0.75, g) + 0.8 : 0.4 * (1 - sua(0, 0.8, g)), fu = viva ? sua(0.35, 1.5, g) : 0;
    k.camara([[0, cx, cy - 130, pl.z * 1.18, 0.7], [G - 0.3, h.x, h.y + 6, pl.z * 1.30, 0.1], [G + 1.2, mez(h.x, mx, 0.3), mez(h.y, my, viva ? 0.34 : 0.12), pl.z * (viva ? 1.10 : 1.34), -0.3], [dur, mez(h.x, mx, viva ? 0.4 : 0.1), mez(h.y, my, viva ? 0.44 : 0.10), pl.z * (viva ? 0.98 : 1.58), -0.6]]); k.px = 10 * Math.sin(t * 0.35 - 1); k.py = 0;
    const base: Partial<Corona> = { x: h.x, y: yy, e, n, gi: mez(1.2 + t * 0.55, -1.86 + 6.283, w) - 0, abre: ab, calor: ca, prende: pe, fuego: fu, hielo: hi, lejos: 900, luz: viva ? [0.9, 0.74, 0.5] : [0.62, 0.72, 0.90], de: [-0.45, 0.75, 0.45], atrasLuz: viva ? [1.0, 0.42, 0.14] : [0.35, 0.44, 0.60], deAtras: [0.5, -0.4, 0.6], aire: viva ? [0.14, 0.115, 0.10] : [0.13, 0.145, 0.175] };
    // (echada, la mitad de atrás le pasa por detrás y la de adelante por delante de la frente; parada, toda queda detrás)
    if (w < 0.98) { k.corona({ ...base, atras: true } as Corona); k.corona({ ...base, parte: 1, a: 1 - sua(0.45, 0.85, w), b: 0.6 } as Corona); } else k.corona({ ...base, atras: true } as Corona);
    if (viva) {
      const lz = pr * (0.80 + 0.35 * la); k.luz(h.x, h.y - 60, -60, 420, [1, 0.42, 0.13], 1.5 * lz); k.luz(h.x - 190, h.y - 60, 120, 240, [1, 0.46, 0.15], 0.62 * lz); k.luz(h.x + 190, h.y - 60, 120, 240, [1, 0.46, 0.15], 0.62 * lz);
      gloria(k, h, pr, 0.8 + 0.2 * la);
      rayos(k, h.x, h.y, h.r, 0.75 * sua(0.2, 1.6, g), t); chispas(k, G + 0.02, h.x, h.y - h.r * 0.6, 150, 640, { b: 0.35, abre: 2, cae: 240, ancho: h.r * 1.6, g: 0.9, dura: 1.9 }); suben(k, h.x, h.y - h.r * 0.4, 46, h.r * 2.4, 420, { a: 0.95 * pr, b: 0.35 }); suben(k, mx, my, 18, 90, 320, { a: pr, b: 0.8, sem: 90 });
      k.sacude = 11 * golpe(t, G, 3.2) + 1.2 * pr * la; k.flash = 0.75 * golpe(t, G + 0.02, 3.6) + 0.10 * la * pr; k.flashC = [1, 0.46, 0.16]; k.vineta = 0.8; k.brillo = 0.55; k.umbral = 0.72;
    } else {
      k.luz(h.x, h.y - 60, -40, 360, [0.55, 0.70, 0.95], 0.55 * hi); k.sacude = 3 * golpe(t, G, 6); chispas(k, G, h.x, h.y - h.r * 0.9, 16, 120, { b: 0.3, abre: 1.4, cae: 200, c: [0.7, 0.76, 0.86], a: 0.6, g: 0.6 }); nieve(k, 90, { vx: 5, vy: 16, a: 0.75 * sua(1, 4, g), g: 0.85 }); motas(k, h.x, h.y, 420, 300, 40, [0.70, 0.82, 1], { a: 0.5 * hi, b: 0.6, sube: -8 });
      // (el aliento que se le ve)
      vaho(k, d, t, sua(1.5, 3, g)); k.sat = mez(1, 0.62, hi); k.vineta = 0.84;
    }
    if (cara) k.pedazo(cx, cy, 190, 210, { dy: 7 * Math.exp(-Math.max(0, g) * 6) * (g > 0 ? 1 : 0), g: 0.012 * Math.sin(t * 0.5) + (viva ? -0.03 * pr : 0.03 * sua(1, 4, g)), gx: cx, gy: cy + 190 });
  }, { late: viva ? 1 : 0, ...o });
}
/** El resplandor detrás de su cabeza: ancho y bajo, que se muere antes de los hombros (redondo se cortaba en una raya donde empieza el pecho). */
export function gloria(k: Pincel, h: { x: number; y: number; r: number }, a: number, la = 1) {
  if (a > 0.01) k.detras.push((z) => { const p = z.X(h.x, h.y - h.r * 0.52, k.hondo), p2 = z.X(h.x, h.y - h.r * 0.30, k.hondo), L = z.r('luz'), r = h.r * z.u; suelto(z.S, p[0], p[1], r * 6.2, r * 3.2, L, [1, 0.30, 0.09], 0.46 * a, 1); suelto(z.S, p2[0], p2[1], r * 3.3, r * 2.3, L, [1, 0.40, 0.13], 0.36 * a * la, 1); });
}
/** Los rayos de luz que salen del aro y giran despacio. */
export function rayos(k: Pincel, x: number, y: number, r: number, a: number, t: number, c: V3 = [1, 0.42, 0.14]) {
  if (a <= 0.01) return; k.detras.push((q) => { const L = q.r('luz'), o = q.X(x, y, k.hondo); for (let i = 0; i < 14; i++) { const an = i / 14 * 6.283 + t * 0.045 * (i % 2 ? 1 : -1) + 0.1 * Math.sin(t * 0.4 + i), l = r * (1.5 + 1.1 * h1(i)), f = (0.05 + 0.09 * Math.max(0, Math.sin(t * (0.6 + 0.5 * h1(i + 4)) + i * 1.7))) * a * (1 - sua(0.05, 0.45, Math.sin(an))), d0 = r * 0.95 + l / 2; suelto(q.S, o[0] + Math.cos(an) * d0 * q.u, o[1] + Math.sin(an) * d0 * q.u, l * 1.3 * q.u, (26 + 46 * h1(i + 9)) * q.u, L, c, f, 1, an); } });
}
/** El aliento en el frío: una nube chica cada vez que suelta el aire. */
export function vaho(k: Pincel, d: DatosHeroe, t: number, a: number) {
  if (a <= 0.01 || !suCuerpo(d)) return; const [cx, cy] = MARCA[d.clase].c, x0 = cx - 34, y0 = cy + 62; k.dibuja((q) => { const L = q.r('luz'); for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const n = (t + j * 2.1) / 4.2, g = fr(n) * 4.2 - i * 0.09; if (g < 0 || g > 2.2) continue; const u = g / 2.2, p = q.X(x0 - 62 * u * (0.7 + 0.6 * h1(i)) + 10 * Math.sin(i + t), y0 + 16 * u - 30 * u * u + (h1(i + 7) - 0.5) * 26 * u, 0.9), r = (18 + 70 * u) * q.u; suelto(q.S, p[0], p[1], r * 1.5, r, L, [0.62, 0.70, 0.82], 0.10 * a * Math.sin(Math.min(1, u * 1.15) * Math.PI), 0.7, i); } });
}
export { humo };
