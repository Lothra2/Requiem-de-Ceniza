// La onda de aire (23 dic 2026). Los gritos del berserker, los rugidos y las campanas se dibujaban con óvalos de línea que se abrían uno dentro de otro: se
// leían como un radar. Un grito de verdad no se ve, se ve lo que mueve: el aire que se comprime y deforma lo que hay detrás (como el calor sobre el asfalto),
// el polvo que sale barrido del piso y las rayas de velocidad. Acá va el aire: un anillo que agranda y achica apenas lo ya pintado y corre hacia afuera, y
// los trazos cortos que lo empujan. El polvo lo pone quien grita (`polvoEn`). En el teléfono solo los trazos (copiar la pantalla cuesta).
// `__sinOndaAire` lo apaga.
import { E } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { lienzoTrabajo } from '../motor/lienzos';

const G = globalThis as any;
interface Onda { x: number; y: number; z: number; r: number; t: number; d: number; amp: number; rgb: [number, number, number]; sem: number; n: number; sigue: any }
const vivas: Onda[] = []; ((window as any).__limpiadores ??= []).push(() => { vivas.length = 0; });
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
export const hayAire = () => !G.__sinOndaAire && !G.__poderesDisco && G.__modoAnim === 'b';
/** El aire que se abre desde (x, y), a `z` puntos del piso, hasta `radio` casillas. `n` golpes seguidos (un grito largo son tres). `amp` cuánto deforma (1 un grito, 1,6 el de un jefe). */
export function ondaAire(x: number, y: number, radio: number, o: { z?: number; d?: number; t?: number; amp?: number; rgb?: [number, number, number]; n?: number; cada?: number; sigue?: any } = {}): boolean {
  if (!hayAire()) return false; const n = o.n ?? 1; for (let i = 0; i < n; i++) { if (vivas.length > 9) vivas.shift(); vivas.push({ x, y, z: o.z ?? 14, r: radio * (1 - 0.12 * i), t: (o.t ?? 0) - i * (o.cada ?? 0.13), d: o.d ?? 0.42 + 0.05 * radio, amp: Math.min(1.8, o.amp ?? 1) * (1 - 0.22 * i), rgb: o.rgb ?? [230, 224, 210], sem: Math.floor(Math.random() * 1e5), n: Math.round(16 + 5 * radio), sigue: o.sigue }); } return true;
}
export function moverAire(dt: number) { for (let i = vivas.length - 1; i >= 0; i--) { const q = vivas[i]; q.t += dt; if (q.t >= q.d) vivas.splice(i, 1); } }
/** Agranda (y achica por dentro) lo pintado en un anillo achatado. Todo en puntos del aparato. */
function deformar(ctx: CanvasRenderingContext2D, px: number, py: number, R: number, ancho: number, k: number) {
  const m = ctx.getTransform(), cv = ctx.canvas, cx = m.a * px + m.e, cy = m.d * py + m.f, Rd = R * m.a, W = ancho * m.a, A = 0.54, x0 = Math.max(0, Math.floor(cx - Rd - 4)), y0 = Math.max(0, Math.floor(cy - Rd * A - 4)), x1 = Math.min(cv.width, Math.ceil(cx + Rd + 4)), y1 = Math.min(cv.height, Math.ceil(cy + Rd * A + 4)), sw = x1 - x0, sh = y1 - y0; if (sw < 8 || sh < 8 || Rd < 6) return;
  const lz = lienzoTrabajo(sw, sh); lz.c.clearRect(0, 0, sw, sh); lz.c.drawImage(cv, x0, y0, sw, sh, 0, 0, sw, sh); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
  // en anillos finos, con lo que se corre subiendo y bajando de a poco (con dos anillos gruesos el piso quedaba cortado a cuchillo en el borde, y se comía el fuego de adelante)
  const N = 10, km = Math.min(k, (7 * m.a) / Rd); for (let i = 0; i < N; i++) { const q0 = i / N, q1 = (i + 1) / N, e = 1 - km * Math.sin((q0 + q1) * Math.PI) * (q0 < 0.5 ? 0.75 : 1), re = Math.max(1, Rd - W * (1 - q1)), ri = Math.max(0, Rd - W * (1 - q0)); if (Math.abs(e - 1) * Rd < 0.5) continue; ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, re, re * A, 0, 0, 6.2832); ctx.ellipse(cx, cy, ri, ri * A, 0, 0, 6.2832, true); ctx.clip('evenodd'); ctx.translate(cx, cy); ctx.scale(e, e); ctx.translate(-cx, -cy); ctx.drawImage(lz.cv, 0, 0, sw, sh, x0, y0, sw, sh); ctx.restore(); }
  ctx.restore();
}
type AP = (x: number, y: number) => [number, number];
export function itemsAire(ctx: CanvasRenderingContext2D, aP: AP): { prof: number; draw: () => void; ax: number; ay: number }[] {
  const out: any[] = []; for (const q of vivas) { if (q.t < 0) continue; const X = q.sigue?.x ?? q.x, Y = q.sigue?.y ?? q.y, u = q.t / q.d, e = 1 - (1 - u) ** 2.3, r = Math.max(0.25, q.r * e);
    out.push({ prof: X + Y + r + 0.5, ax: X, ay: Y, caja: [-r * 25.5 - 16, -q.z - r * 14 - 16, r * 25.5 + 16, r * 14 - q.z + 16], draw: () => { const [px, py] = aP(X, Y), fin = 1 - u, R = r * 22.63, cy = py - q.z; if (!E.tactil && !G.__sinCalima && (acc.temblor ?? 1) > 0.05) deformar(ctx, px, cy, R, 16 + 20 * fin, 0.055 * q.amp * fin ** 0.8);
      // los trazos: cortos, a pixel, salen con el frente y se van quedando
      const a0 = ctx.globalAlpha, m0 = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; const [cr, cg, cb] = q.rgb;
      for (let i = 0; i < q.n; i++) { const an = (i / q.n) * 6.2832 + hsh(q.sem, i) * 0.34, ca = Math.cos(an), sa = Math.sin(an) * 0.52, s = hsh(q.sem, i + 50), f = R * (0.72 + 0.34 * s), l = (7 + 17 * hsh(q.sem, i + 90)) * (0.35 + 0.65 * fin), al = 0.34 * fin * (0.4 + 0.6 * s) * Math.min(1, u * 7); if (al < 0.03) continue; const np = Math.ceil(l);
        for (let k = 0; k < np; k += 1) { const v = k / np; ctx.globalAlpha = a0 * al * (v > 0.75 ? 1 : v > 0.35 ? 0.7 : 0.35); ctx.fillStyle = `rgb(${cr},${cg},${cb})`; ctx.fillRect(Math.round(px + ca * (f - l + k)), Math.round(cy + sa * (f - l + k)), 1, 1); } }
      ctx.globalAlpha = a0; ctx.globalCompositeOperation = m0; } }); }
  return out;
}
G.__aire = { vivas, poner: ondaAire };
