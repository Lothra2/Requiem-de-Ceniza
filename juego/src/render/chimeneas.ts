// El humo de las chimeneas (24 dic 2026). La fragua del campamento y el horno de la mina traían el humo pegado al dibujo: tres piedras grises paradas en la punta del caño. Y la
// cabaña del Fortín, las casas con la ventana encendida y el casco habitado de Ysmeral no echaban nada, aunque adentro hay alguien con el fuego prendido. Ahora cada una suelta su
// columna: bocanadas de pixel que nacen angostas en la boca, suben frenándose, se abren, se tuercen con las ráfagas y se deshacen. El gris lleva la luz arriba y la panza oscura, así se lee igual
// contra lo negro que sobre la nieve, y la de una fragua sale teñida del fuego de abajo y suelta alguna chispa. `__fuegosViejos` la quita.
import { humoCv, HUMO_LADO as HL, HUMO_PASOS as HN, lumbreViva } from './lumbre_viva';
import { objetoMeta } from '../motor/assets';
import { E } from '../nucleo/lienzo';
import type { Juego } from '../juego/mundo';
import type { ObjZ } from '../mundo/zona';

/** La boca de cada chimenea, medida en la geometría de la pieza: x, y (en puntos desde el ancla), ancho, cuánto humo echa y si abajo hay una fragua. */
const P: [number, number, number, number, number?][] = [[-37, -379, 14, 1], [99, -298, 9, 0.7]], C: [number, number, number, number, number?][] = [[-49, -104, 3, 0.5]];
const BOCAS: Record<string, [number, number, number, number, number?][]> = {
  'camp_fragua|encendida': [[0, -117, 8, 1, 1]], 'casa_herreria|encendida': [[-6, -287, 13, 1.1, 1]], 'for_forja|activa': [[-1, -121, 16, 1]], 'min_horno|encendido': [[0, -70, 6, 0.9, 1]],
  'nie2_cabana|luz': [[-45, -167, 8, 0.85]], 'casa_piedra|iluminada': [[60, -169, 8, 0.85]], 'casa_nevada|iluminada': [[60, -169, 8, 0.85]], 'casa_entramado|iluminada': [[-31, -287, 11, 0.9]], 'casa_dos_pisos|iluminada': [[-12, -366, 10, 0.9]], 'casa_caseta_piedra|iluminada': [[9, -216, 8, 0.7]],
  'casa_posada|iluminada': P, 'casa_posada|de_dia': P, 'ahg_casco_pueblo|chozas': C, 'ahg_casco_pueblo|faroles': C, 'ahg_casco_pueblo|mercado': C, 'par_molino|quemado': [[0, -130, 14, 0.8]],
};
interface Bocanada { x: number; y: number; t: number; d: number; v: number; k: number; s: number; e0: number }
interface Chimenea { b: [number, number, number, number, number?]; hu: Bocanada[]; tH: number; ch: { x: number; y: number; vx: number; vy: number; t: number; d: number }[]; tC: number; sem: number; visto: number }
/** El humo de una casa: adentro hay un fuego, pero lejos. */
const CASA: [number, number, number] = [128, 112, 96];
const R = Math.random; let zona: unknown = null, nObj = -1, lista: { o: ObjZ; L: Chimenea[] }[] = [], t0 = 0, reloj = 0, cuadro = 0;
function paso(c: Chimenea, dt: number, viento: number) {
  const [bx, by, w, f, fragua] = c.b; c.tH -= dt; if (c.tH <= 0) { c.tH = (E.tactil ? 0.34 : 0.24) * (0.75 + R() * 0.5) / Math.max(0.5, f); if (c.hu.length < (E.tactil ? 14 : 20)) c.hu.push({ x: bx + (R() - 0.5) * w * 0.6, y: by + 2, t: 0, d: 4 + R() * 1.6, v: 25 + R() * 6, k: Math.floor(R() * 2), s: R() * 6, e0: Math.min(0.3, Math.max(0, (w - 5) / 40)) }); }
  for (let i = c.hu.length - 1; i >= 0; i--) { const q = c.hu[i]; q.t += dt; if (q.t > q.d) { c.hu.splice(i, 1); continue; } const u = q.t / q.d; q.y -= q.v * (1 - 0.5 * u) * dt; q.x += (viento * (0.2 + u * 1.25) + Math.sin(q.t * 1.7 + reloj * 0.6 + c.sem + q.s * 0.35) * (2.5 + 8 * u)) * dt; }
  if (!fragua) return; c.tC -= dt; if (c.tC <= 0) { c.tC = 0.5 + R() * 1.8; if (c.ch.length < 5) c.ch.push({ x: bx + (R() - 0.5) * w * 0.5, y: by, vx: viento * 0.5 + (R() - 0.5) * 14, vy: -(24 + R() * 26), t: 0, d: 0.7 + R() * 0.9 }); }
  for (let i = c.ch.length - 1; i >= 0; i--) { const q = c.ch[i]; q.t += dt; if (q.t > q.d) { c.ch.splice(i, 1); continue; } q.vx += (viento + Math.sin(q.t * 9 + i) * 18 - q.vx) * dt * 1.6; q.vy *= 1 - dt * 0.9; q.x += q.vx * dt; q.y += q.vy * dt; }
}
/** Las columnas a la vista: cada una entra en el orden justo después de su casa (lo que está delante de la casa también tapa su humo). */
export function itemsChimeneas(ctx: CanvasRenderingContext2D, j: Juego, aPant: (x: number, y: number) => [number, number], W: number, H: number): { prof: number; draw: () => void }[] {
  const z = j.zona; if (z !== zona || z.objetos.length !== nObj) { zona = z; nObj = z.objetos.length; lista = []; for (const o of z.objetos) { const b = BOCAS[o.id + '|' + o.v]; if (b) lista.push({ o, L: b.map((q) => ({ b: q, hu: [], tH: 0, ch: [], tC: R(), sem: (o.cx * 3.7 + o.cy * 1.3 + q[0]) % 6.28, visto: -9 })) }); } }
  if (!lista.length || !lumbreViva()) return []; const out: { prof: number; draw: () => void }[] = [], dt = Math.min(0.1, Math.max(0, j.t - t0)); t0 = j.t; reloj += dt; cuadro++;
  const viento = (z.lluvia ? 1.6 : 1) * (6 + 6 * Math.sin(reloj * 0.31) + 3 * Math.sin(reloj * 1.13 + 2));
  for (const { o, L } of lista) {
    const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5); if (px < -260 || px > W + 260 || py < -60 || py > H + 480 || !objetoMeta(o.id, o.v)) continue;
    for (const c of L) {
      const X = Math.round(px), Y = Math.round(py), [bx, by] = c.b; if (Y + by < -8 || Y + by - 110 > H || X + bx < -70 || X + bx > W + 70) continue;
      if (c.visto < cuadro - 90) { c.hu.length = c.ch.length = 0; c.tH = 0; for (let i = 0; i < 46; i++) paso(c, 0.1, viento); } else if (dt > 0) paso(c, dt, viento); c.visto = cuadro;
      out.push({ prof: o.cx + o.cy + (o.hw + o.hh) / 2 + 0.6, draw: () => {
        const fr = c.b[4], cv = humoCv(fr ? undefined : CASA), a0 = ctx.globalAlpha, fin = Math.min(1, 0.5 + c.b[2] / 16); for (const q of c.hu) { const u = q.t / q.d, k = Math.min(HN - 1, Math.floor((q.e0 + (fin - q.e0) * Math.pow(u, 0.8)) * HN)); ctx.globalAlpha = a0 * 0.66 * Math.min(1, u * 9 + 0.15) * Math.pow(1 - u, 0.85); ctx.drawImage(cv, k * HL, q.k * HL, HL, HL, X + Math.round(q.x) - (HL >> 1), Y + Math.round(q.y) - (HL >> 1), HL, HL); }
        if (fr) { ctx.globalAlpha = a0; for (const q of c.ch) { const u = q.t / q.d; ctx.fillStyle = u < 0.25 ? '#ffd890' : u < 0.55 ? '#ff9a3c' : u < 0.8 ? '#e0541c' : '#8a2a10'; ctx.fillRect(X + Math.round(q.x), Y + Math.round(q.y), 1, 1); } }
        ctx.globalAlpha = a0;
      } });
    }
  }
  return out;
}
(globalThis as any).__chimeneas = () => lista.map((l) => ({ id: l.o.id + '|' + l.o.v, cx: l.o.cx, cy: l.o.cy, humo: l.L.map((c) => c.hu.length) }));
