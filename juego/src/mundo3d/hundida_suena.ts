// A qué suena la Ciudad Hundida. El golpe es uno solo y cada barrio lo contesta con lo que tiene: en los Telares los palos de todos los telares bajan a la vez, en los Tamborileros responden los tambores de las casas, en el mercado las conchas, en el
// atrio el jade. Donde vivían los del río no contesta nadie: el golpe llega por el barro. Con los ojos cerrados se sabe dónde está uno.
// La calma gotea. Cuando la tinta pasa por donde uno está, se oye, y detrás de ella la ciudad: gente lejos, una sartén, un telar. El río ruge antes de verse. Las sogas crujen mientras las canoas suben. Y con el agua arriba, abajo hablan.
// Los hace juego/hornear/sonido/hundida3d.py. Mientras bajan no suena nada de esto: quedan los de siempre, que los pone el guion.
import { enBanco, precalentar, sumaGrupo } from '../audio/banco';
import { RAIZ } from './escena3d';
import type { Guion3D } from './guion3d';
import { CASAS, FLOTAN, TAMBOR, type Ciudad } from './hundida_forma';
import type { Noche, Suceso } from './hundida_noche';
import type { Vista } from './hundida_gris';
import BANCO from './hu_banco.json';
import { precargaCueva } from './inundadas_suena';

const G = globalThis as any; let pedido = false;
const ids = ['golpe_plaza', 'golpe_telares', 'golpe_tambores', 'golpe_rio', 'golpe_mercado', 'golpe_atrio', 'rugido', 'ola', 'soga', 'voces', 'ciudad', 'tinta', 'apaga', 'cangrejos'];
function precarga() { precargaCueva(); if (pedido) return; pedido = true; void sumaGrupo('hu3', RAIZ + 'sonido/hu.bin', BANCO as unknown as Record<string, number[][]>).then(() => precalentar(ids.map((k) => 'hu3_' + k), 2)); }
/** En qué barrio está ese sitio. */
export const barrioEn = (x: number, z: number): 'plaza' | 'telares' | 'tambores' | 'rio' | 'mercado' | 'atrio' => (z < 62 && x > 42 && x < 114 ? 'atrio' : x >= 90 ? (z >= 129 ? 'rio' : 'tambores') : z >= 132 ? 'telares' : z < 88 ? 'mercado' : 'plaza');
export interface SuenaHundida { pasa(e: Suceso, n: Noche): void; paso(dt: number, v: Vista, m: { r: number; ola: number; bichos: number; lava: number }): void; gota(x: number, z: number): void }
export function suenaHundida(g: Guion3D, _C: Ciudad): SuenaHundida {
  precarga(); let hx = 0, hz = 0, tC = 3, tV = 2, tS = 1, tK = 2, paso0 = false, rugio = false, sono = false; const va = (id: string, x: number, z: number, v: number, t = 1) => { (G.__hundidaSono ??= []).push(id); if (G.__hundidaSono.length > 60) G.__hundidaSono.shift(); if (enBanco('hu3_' + id)) { g.suena('hu3_' + id, x, z, v, t); return true; } return false; }, R = Math.random;
  return {
    pasa(e, n) { if (e.que === 'golpe') { const b = barrioEn(hx, hz), d = Math.hypot(hx - TAMBOR.x, hz - TAMBOR.y), k = (e.n ?? 1) / 7; /* (desde más lejos llega por su barrio, no por el tambor: suena alrededor de uno) */ va('golpe_' + b, hx + (TAMBOR.x - hx) * Math.min(1, 9 / (d + 1)), hz + (TAMBOR.y - hz) * Math.min(1, 9 / (d + 1)), 0.62 + 0.3 * k, 1); } if (e.que === 'empieza') { paso0 = false; rugio = false; sono = false; } void n; },
    paso(dt, v, m) { hx = v.hx; hz = v.hz; const n = v.n, di = m.r - Math.hypot(hx - TAMBOR.x, hz - TAMBOR.y), aca = di > 0 && m.lava < -50;
      if (aca && !paso0) { paso0 = true; va('tinta', hx, hz, 0.8); tC = 1.2; } if (n.fase === 'calma') paso0 = false;
      // la ciudad que se acuerda: de la casa más cercana, nunca de donde uno está. En el barrio del río no hay nadie
      if (aca && (tC -= dt) <= 0) { tC = 9.2; if (barrioEn(hx, hz) !== 'rio') { const c = CASAS.filter((q) => !q.macizo && !q.oscura).map((q) => ({ x: (q.r[0] + q.r[2]) / 2, z: q.r[3] })).sort((a, b) => Math.hypot(a.x - hx, a.z - hz) - Math.hypot(b.x - hx, b.z - hz))[Math.floor(R() * 2)]; va('ciudad', c.x, c.z, 0.5 + 0.35 * Math.min(1, di / 50), 1); } }
      // el rugido: siete segundos antes de que se lo vea
      if (!rugio && n.fase === 'noche' && n.tn > n.P.rio - 6.6) { rugio = true; va('rugido', hx + (77 - hx) * 0.16, hz + (216 - hz) * 0.16, 1); }
      if (!sono && n.fase === 'sube') { const d = 218 - hz + Math.max(0, Math.abs(hx - 77) - 7) * 1.35; if (m.ola > d - 14) { sono = true; va('ola', hx, hz + 6, 0.95); } }
      if (n.fase === 'sube' && n.t > 3 && (tS -= dt) <= 0) { tS = 0.7 + R() * 1.1; const f = FLOTAN[Math.floor(R() * FLOTAN.length)], c = FLOTAN.reduce((a, b) => (Math.hypot(b.x - hx, b.y - hz) + R() * 9 < Math.hypot(a.x - hx, a.y - hz) ? b : a), f); va('soga', c.x, c.y, 0.8, 0.9 + R() * 0.25); }
      if (n.fase === 'noche' && m.bichos > 0.05 && (tK -= dt) <= 0) { tK = 2.8 + R() * 2.5; const a = R() * 6.28; va('cangrejos', hx + Math.cos(a) * 7, hz + Math.sin(a) * 7, 0.22 + 0.3 * m.bichos, 0.9 + R() * 0.2); }
      // con el agua arriba, abajo hablan
      if (n.fase === 'alta' && (tV -= dt) <= 0) { tV = 6.5 + R() * 3; const a = R() * 6.28, r = 4 + R() * 8; va('voces', hx + Math.cos(a) * r, hz + Math.sin(a) * r, 0.75, 0.9 + R() * 0.16); } if (n.fase !== 'alta') tV = 1.6;
    },
    gota(x, z) { const id = R() < 0.6 ? 'in3_gota_piedra' : 'in3_gota_agua'; if (enBanco(id)) g.suena(id, x, z, 0.5 + R() * 0.3, 0.8 + R() * 0.4); },
  };
}
