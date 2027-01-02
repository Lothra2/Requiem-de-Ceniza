// A qué suenan los Picos. Con los ojos cerrados se sabe por dónde se pisa, que es de lo que trata la tierra: la costra se quiebra, la nieve honda se aprieta y chilla, y la pizarra no dice nada. Es la misma costra que se ve (la misma cuenta de nieve_glsl.ts): el que mira el piso y el que lo escucha saben lo mismo.
// Además: el filo hueco antes de ceder y cuando se viene, las dos notas graves que contestan desde el Glaciar, la soga de la polea, lo que va por debajo, y el lobo que encontró el rastro o lo perdió. En la cumbre se calla el mundo.
// Los hace juego/hornear/sonido/picos3d.py. Si el banco todavía no llegó, suena lo de siempre. `__sinPicosSuena`.
import { enBanco, precalentar, sumaGrupo } from '../audio/banco';
import { agachar } from '../audio/mezcla';
import { RAIZ } from './escena3d';
import type { Guion3D } from './guion3d';
import BANCO from './pi_banco.json';
import { POLEA } from './picos_cosas';
import { cel } from './picos_forma';

const G = globalThis as any, R = Math.random; let pedido = false;
function precarga() { if (pedido) return; pedido = true; const B = BANCO as unknown as Record<string, number[][]>; void sumaGrupo('pi3', RAIZ + 'sonido/pi.bin', B).then(() => precalentar(Object.keys(B), 2)).catch(() => { pedido = false; }); }
const fr = (x: number) => x - Math.floor(x), h12 = (x: number, y: number) => { let a = fr(x * 0.1031), b = fr(y * 0.1031), c = fr(x * 0.1031); const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); }, rn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v), m = (a: number, b: number, t: number) => a + (b - a) * t; return m(m(h12(i, j), h12(i + 1, j), f), m(h12(i, j + 1), h12(i + 1, j + 1), f), g); };
/** Cuánta costra hay en ese punto de la nieve (0 polvo hondo, 1 placa dura). */ export const costra = (x: number, z: number) => { const t = Math.max(0, Math.min(1, (rn(x * 0.043 + 7, z * 0.043 + 7) * 0.62 + rn(x * 0.14 + 3, z * 0.14 + 3) * 0.38 - 0.43) / 0.18)); return t * t * (3 - 2 * t); };
export interface SuenaPicos { /** un paso del que juega: dónde, qué tan rápido va, y si es nieve limpia, pisada o piedra */ pisa(x: number, z: number, v: number, que: 'nieve' | 'pisada' | 'laja'): void; /** suena lo propio; si no está, lo de antes (`si no`) */ va(id: string, x: number, z: number, v: number, t: number, antes?: () => void): void; paso(dt: number, hx: number, hz: number, fuerza: number, arriba: boolean): void }
export function suenaPicos(g: Guion3D): SuenaPicos {
  const mudo = !!G.__sinPicosSuena; if (!mudo) precarga(); let tS = 4, tF = 6, tC = 0; const [px, pz] = cel(POLEA.a, POLEA.b), va: SuenaPicos['va'] = (id, x, z, v, t, antes) => { (G.__picosSono ??= []).push(id); if (G.__picosSono.length > 80) G.__picosSono.shift(); if (!mudo && enBanco('pi3_' + id)) g.suena('pi3_' + id, x, z, v, t); else antes?.(); };
  return {
    va, pisa(x, z, v, que) { const k = 0.34 + 0.3 * Math.min(1, v / 5); if (que === 'laja') return va('paso_laja', x, z, k * 0.8, 0.92 + R() * 0.18); const c = que === 'pisada' ? 0.25 : costra(x, z); va(R() < c ? 'paso_costra' : 'paso_honda', x, z, k * (que === 'pisada' ? 0.6 : 1), 0.93 + R() * 0.15); },
    paso(dt, hx, hz, fuerza, arriba) {
      if (arriba) { /* la cumbre: se calla todo menos los propios pasos */ if ((tC -= dt) <= 0) { tC = 0.9; try { agachar(-38, 1.25, true); } catch { /* sin sonido */ } } return; } tC = 0;
      const d = Math.hypot(px - hx, pz - hz); if (d < 62 && (tS -= dt) <= 0) { tS = (fuerza > 1.6 ? 3.4 : 8) + R() * 5; const k = Math.min(1, 15 / (d + 1)); va('soga', hx + (px - hx) * k, hz + (pz - hz) * k, 0.75 * (1 - d / 74), 0.9 + R() * 0.16); }
      if (fuerza > 1.25 && (tF -= dt) <= 0) { tF = 4.4 + R() * 2; va('filo', hx - 6 + R() * 12, hz - 6 + R() * 12, 0.5 * Math.min(1, fuerza / 3), 0.95 + R() * 0.1); }
    },
  };
}
