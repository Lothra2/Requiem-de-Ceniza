// Caer, en el mundo de tres dimensiones: el color se va del campo y solo queda tibia la brasa del pecho. Los que comen se arriman (juego/vida_monstruos.ts), y arriba arde lo que pasó.
// La voz de la Marca, el silencio y cuándo se puede despertar son los de siempre (juego/heroe_vivo.ts). `__caida3dVieja` vuelve al cartel de antes y no le quita el color al mundo.
import { ctx, W, H, E } from '../nucleo/lienzo';
import type { Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import type { Luz } from './luz';
import { calidad } from './luz';
import { esperaMuerte, lineaCaida } from '../juego/heroe_vivo';
import { textoGotico } from '../ui/texto_gotico';
import { pegarGotico } from '../ui/letra_forjada';
import { puntoGotico, rasterGotico } from '../ui/letra_gotica';
import { brasaRenglon } from '../ui/brasa_menu';
import { TITULO } from '../ui/comun';
import { letraVela, velaCaida } from './momentos3d';

const cl = (v: number) => Math.max(0, Math.min(1, v)), su = (v: number) => { const q = cl(v); return q * q * (3 - 2 * q); }, me = (a: number, b: number, k: number) => a + (b - a) * k, R = Math.random;
const vieja = () => !!(globalThis as any).__caida3dVieja;
/** Segundos desde que cayó (-1 si sigue en pie). */
export const desdeCaida = (j: Juego): number => { const h = j.heroe as any; return h.muerto ? Math.max(0, j.t - (h.murioEn ?? j.t)) : -1; };

/** Lo que le pasa al mundo mientras el héroe está en el piso. */
export class Caida3D {
  k = 0; private b: { sat: number; vin: number; exp: number; r: number; az: number }; private e = 0; private p: [number, number, number] = [0, 0, 0];
  constructor(public M: Mundo3D) { const a = M.ambiente; this.b = { sat: a.sat, vin: a.vin, exp: a.exp, r: a.altas.r, az: a.somb.b }; }
  paso(dt: number, j: Juego, M: Mundo3D): void {
    const t = vieja() ? -1 : desdeCaida(j), q = t < 0 ? 0 : su((t - 0.35) / 2.4); this.k += (q - this.k) * Math.min(1, dt * (t < 0 ? 5 : 9)); if (this.k < 0.002 && t < 0) this.k = 0;
    const a = M.ambiente, b = this.b, k = this.k; a.sat = me(b.sat, 0.2, k); a.vin = me(b.vin, 1.25, k); a.altas.r = me(b.r, b.r + 0.035, k); a.somb.b = me(b.az, b.az + 0.012, k); this.e = 0;
    if (t < 0.8) return; const c = M.heroe?.c; if (!c) return; const p = c.hueso('spine_03'); this.p = [p.x, p.y + 0.22, p.z]; const la = 0.5 + 0.5 * Math.sin(t * 2.6), u = su((t - 0.8) / 0.9); this.e = u * (0.62 + 0.38 * la * la * la);
    // la brasa que no se apaga: respira en el pecho y suelta una chispa de vez en cuando
    M.llamas.pon(p.x, p.y + 0.16, p.z, 0.17 * u * (0.8 + 0.2 * la), 0.3, 0, 0.8); if (R() < dt * (calidad.movil ? 4 : 8) * u) M.motas.echa({ x: p.x + (R() - 0.5) * 0.3, y: p.y + 0.25, z: p.z + (R() - 0.5) * 0.3, vx: (R() - 0.5) * 0.5, vy: 0.9 + R() * 1.5, vz: (R() - 0.5) * 0.5, dur: 1 + R() * 1.8, r: 6, g: 1.7, b: 0.3, ta: 0.026, gr: -0.5, roce: 0.7 });
  }
  luces(L: Luz[]): void { if (this.e > 0.02) L.push({ x: this.p[0], y: this.p[1] + 0.5, z: this.p[2], r: 5.2, c: [7.4 * this.e, 2.1 * this.e, 0.42 * this.e], sombra: 9, baile: 0, id: 9401 }); }
}

let linea: { s: string; w: number; tam: number } | null = null;
/** Lo que se lee: el nombre de lo que pasó, la voz de la Marca y cómo levantarse. */
export function dibujarCaida(j: Juego): boolean {
  if (vieja()) return false; const t = desdeCaida(j), en = j.idi === 1, k = su((t - 1.7) / 1.2); if (k <= 0) { linea = null; return true; }
  const S0 = en ? 'YOU HAVE FALLEN' : 'HAS CAÍDO', lv = letraVela(S0), S = lv?.s ?? S0, A = ctx.getTransform().a || 1; let tam = Math.round(H / (E.tactil ? 8 : lv ? 8.3 : 7.4)), kp = puntoGotico(tam, A); const r = rasterGotico(S); while (tam > 18 && r.w * kp / A > W * 0.62) { tam -= 2; kp = puntoGotico(tam, A); }
  const cel = kp / A, ty = Math.round(H * (E.tactil ? 0.36 : lv ? 0.655 : 0.665) + (1 - k) * H * 0.012), tx = Math.round(W / 2 - ((r.w - 4) * cel) / 2), ox = tx - 2 * cel, oy = ty - (r.base + 1) * cel;
  ctx.save();
  { const g = ctx.createLinearGradient(0, ty - tam * 1.7, 0, ty + tam * 1.55), v = 0.62 * k; g.addColorStop(0, 'rgba(4,1,2,0)'); g.addColorStop(0.36, `rgba(4,1,2,${v})`); g.addColorStop(0.7, `rgba(4,1,2,${v})`); g.addColorStop(1, 'rgba(4,1,2,0)'); ctx.fillStyle = g; ctx.fillRect(0, ty - tam * 1.7, W, tam * 3.25); }
  { ctx.globalCompositeOperation = 'lighter'; const RR = r.w * cel * 0.62, g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1), la = 0.8 + 0.2 * Math.sin(t * 2.6); g.addColorStop(0, `rgba(200,34,12,${0.3 * k * la})`); g.addColorStop(1, 'rgba(120,10,4,0)'); ctx.save(); ctx.translate(W / 2, ty - tam * 0.36); ctx.scale(RR, tam * 1.15); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; }
  ctx.save(); if (lv) { /* (las letras, menos la que es una vela) */ const a = ox + lv.x0 * cel, b = ox + lv.x1 * cel; ctx.beginPath(); ctx.rect(0, 0, a - cel * 0.5, H); ctx.rect(b + cel * 0.5, 0, W, H); ctx.clip(); }
  brasaRenglon('caida3d', S, tam, TITULO, tx, ty, k * 0.9, t, 'atras', true); pegarGotico(S, 'sangre', 'grande', ox, oy, kp, k); ctx.save(); ctx.globalAlpha = k * (0.34 + 0.16 * Math.sin(t * 2.6)); pegarGotico(S, 'brasa', 'grande', ox, oy, kp, ctx.globalAlpha); ctx.restore(); brasaRenglon('caida3d', S, tam, TITULO, tx, ty, k * 0.8, t, 'adelante', true);
  ctx.restore(); if (lv) velaCaida(ox + lv.x0 * cel, ox + lv.x1 * cel, ty + cel, r.alto * cel, cel, t, k, en);
  // la voz de la Marca, debajo
  const v = lineaCaida(), k2 = su((t - (lv ? 3.25 : 2.7)) / 1); if (v && k2 > 0) { const s = v[en ? 1 : 0]; let q = Math.max(13, Math.round(H / 27)); if (!linea || linea.s !== s) { for (;;) { ctx.font = `italic 500 ${q}px Alegreya, Georgia, serif`; const w = ctx.measureText(s).width; if (w < W * 0.72 || q <= 11) { linea = { s, w, tam: q }; break; } q--; } } ctx.globalAlpha = k2; ctx.font = `italic 500 ${linea!.tam}px Alegreya, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, linea!.tam / 6); ctx.strokeStyle = 'rgba(8,2,2,.85)'; const y = ty + tam * (lv ? 0.80 : 0.72); ctx.strokeText(s, W / 2, y); ctx.fillStyle = '#ffab7c'; ctx.fillText(s, W / 2, y); }
  // y cómo levantarse, cuando ya se puede
  const k3 = su((t - esperaMuerte()) / 0.7); if (k3 > 0) { ctx.globalAlpha = k3 * (0.72 + 0.28 * Math.sin(t * 3.1)); textoGotico(E.tactil ? (en ? 'Tap to rise' : 'Toca para levantarte') : en ? 'Click to rise' : 'Haz clic para levantarte', W / 2, Math.round(E.tactil ? H * 0.7 : ty + tam * (lv ? 1.56 : 1.42)), Math.max(13, Math.round(H / 32)), { alin: 'center', tono: 'hueso', brillo: 0.35, max: W * 0.7 }); }
  ctx.restore(); return true;
}
