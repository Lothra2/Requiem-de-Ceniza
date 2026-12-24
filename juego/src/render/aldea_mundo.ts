// Lo que se ve de las aldeas vivas además de los cuerpos (24 dic 2026, juego/aldea.ts): los globos cortos de lo que dicen, el vaho del frío, la luz de los faroles que llevan en
// la mano, las bolas de nieve y los dados sobre la alfombra. Los cuerpos los pinta escena.ts con los de todos.
import { aldeaDe, estadoAldea, type Vec } from '../juego/aldea';
import type { Juego } from '../juego/mundo';
import { marcaNpc } from '../juego/historia';
import { lucesFauna } from './fauna';
import { E, ZM } from '../nucleo/lienzo';
import { hud } from '../ui/hud_rects';

type AP = (x: number, y: number) => [number, number];
interface It { prof: number; draw: () => void }
const G = globalThis as any;

/** Los animales chicos no se reflejan en los charcos (son unas doce copias en tiras por cuerpo), y en el teléfono tampoco la gente que está en el borde de la pantalla. */
export const sinReflejo = (e: unknown, px: number, py: number, W: number, H: number): boolean => { const v = e as Vec; return !!v.vecino && !G.__vecinosCaros && (!!v.a.bicho || (E.tactil && (Math.abs(px - W / 2) > 250 || Math.abs(py - H / 2) > 130))); };
/** Un dado de 5 x 5 puntos con su cara. */
const CARAS: Record<number, [number, number][]> = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [1, 2], [1, 3], [3, 1], [3, 2], [3, 3]] };
function dado(ctx: CanvasRenderingContext2D, x: number, y: number, n: number) { ctx.fillStyle = '#120c08'; ctx.fillRect(x - 1, y, 7, 6); ctx.fillStyle = '#8f8468'; ctx.fillRect(x, y + 4, 5, 1); ctx.fillStyle = '#d9cfb2'; ctx.fillRect(x, y, 5, 4); ctx.fillStyle = '#2a1a12'; for (const [a, b] of CARAS[n]) ctx.fillRect(x + a, y + Math.min(3, b), 1, 1); }

/** En el orden del mundo: bolas de nieve, dados, vaho; y las luces de los faroles (después de `itemsFauna`, que vacía la lista). */
export function itemsAldea(ctx: CanvasRenderingContext2D, j: Juego, aPant: AP, W: number, H: number): It[] {
  const A = aldeaDe(j); if (!A) return []; const L: It[] = [], P = A.plano;
  for (const b of A.bolas) L.push({ prof: b.x + b.y + 0.3, draw: () => { const [px, py] = aPant(b.x, b.y), x = Math.round(px), y = Math.round(py); ctx.globalAlpha = 0.35; ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y, 3, 1); ctx.globalAlpha = 1; ctx.fillStyle = '#f2f6fa'; ctx.fillRect(x - 1, y - Math.round(b.z) - 1, 3, 3); ctx.fillStyle = '#a9bccd'; ctx.fillRect(x, y - Math.round(b.z) + 1, 2, 1); } });
  if (A.dadosT && P.dados.length === 2) { const d = A.dadosT, cx = (P.dados[0].x + P.dados[1].x) / 2, cy = (P.dados[0].y + P.dados[1].y) / 2, u = Math.min(1, d.t / 0.28), rueda = u < 1; L.push({ prof: cx + cy - 0.9, draw: () => { const [px, py] = aPant(cx, cy), alza = Math.round(10 * (1 - u) * Math.abs(Math.cos(u * 7))); const n = rueda ? 1 + (Math.floor(d.t * 40) % 6) : d.a, m = rueda ? 1 + (Math.floor(d.t * 40 + 3) % 6) : d.b; ctx.globalAlpha = Math.min(1, (1.6 - d.t) * 5); dado(ctx, Math.round(px - 9 + 4 * u), Math.round(py - 3 - alza), n); dado(ctx, Math.round(px + 2 + 3 * u), Math.round(py + 1 - alza), m); ctx.globalAlpha = 1; } }); }
  const frio = A.acto === 4;
  for (const v of A.gente) {
    const a = v.a; if (a.def && /al6_espera|al7_peregrino/.test(v.npc)) { const con = v.npc === 'al6_espera' || /quieto|caminar/.test(v.vivo.accVis); if (con) { const alza = v.vivo.accVis === 'of_alza', t = A.t * 3 + v.id; lucesFauna.push({ id: 'farol' + v.id, x: v.x + 0.35, y: v.y + 0.35, z: alza ? 66 : 38, r: alza ? 150 : 118, k: (alza ? 0.56 : 0.42) * (0.92 + 0.08 * Math.sin(t * 1.7) * Math.sin(t)), c: [255, 196, 120] }); } }
    if (!frio || !a.def) continue; const [px, py] = aPant(v.x, v.y); if (px < -20 || px > W + 20 || py < 0 || py > H + 90) continue;
    vaho(ctx, L, v, px, py, A.t);
  }
  return L;
}
/** El aliento en el frío: una bocanada chica cada tanto que se va con el viento. */
function vaho(ctx: CanvasRenderingContext2D, L: It[], v: Vec, px: number, py: number, t: number) {
  const T = 2.9 + (v.id % 5) * 0.23, u = ((t + v.id * 0.71) % T) / 1.15; if (u >= 1) return; const nino = v.a.rol === 'nino', alto = /sentado|teje|raspa|juega|tirado/.test(v.vivo.accVis) ? (nino ? 24 : 40) : nino ? 44 : 64, s = /^(se|e|ne)$/.test(v.dir) ? 1 : /^(so|o|no)$/.test(v.dir) ? -1 : 0; if (v.dir === 'n' || v.dir === 'ne' || v.dir === 'no') return;
  L.push({ prof: v.x + v.y + 0.05, draw: () => { const x = Math.round(px + s * (5 + u * 9) + u * 3), y = Math.round(py - alto - u * 6 - ((v as any).alto ?? 0)), r = 1 + Math.round(u * 3), k = Math.sin(Math.min(1, u * 3) * Math.PI * 0.5) * (1 - u); ctx.globalAlpha = 0.36 * k; ctx.fillStyle = '#dfe8ee'; ctx.fillRect(x - r, y - r + 1, r * 2, r * 2 - 1); ctx.globalAlpha = 0.22 * k; ctx.fillRect(x - r + s * 3, y - r - 1, r * 2 - 1, r * 2 - 1); ctx.fillRect(x - 1 - s * 2, y, r, r); ctx.globalAlpha = 1; } });
}

const medidas = new Map<string, { l: string[]; w: number }>();
type R4 = [number, number, number, number];
const toca = (a: R4, b: R4, m: number) => a[0] < b[0] + b[2] + m && a[0] + a[2] > b[0] - m && a[1] < b[1] + b[3] + m && a[1] + a[3] > b[1] - m;
/** Dónde se prueba el globo cuando arriba de la cabeza no cabe: corrido a los lados y, si no, más abajo. */
const PRUEBAS: [number, number][] = (() => { const L: [number, number][] = []; for (const y of [0, -0.7, 0.8, 1.7, 2.8, 4]) for (const x of [0, -0.25, 0.25, -0.5, 0.5, -0.8, 0.8, -1.15, 1.15]) L.push([x, y]); return L.sort((a, b) => Math.abs(a[0]) * 1.3 + Math.abs(a[1]) - Math.abs(b[0]) * 1.3 - Math.abs(b[1])); })();
/** Los globos: letra de hueso sobre una placa oscura con su punta hacia quien habla. Encima del mundo, nunca encima del HUD, de otro globo ni fuera de la pantalla. */
export function globosAldea(ctx: CanvasRenderingContext2D, j: Juego, aPant: AP, W: number, H: number, fuente: string) {
  const A = aldeaDe(j); if (!A || !A.globos.length) return;
  // (la letra a su tamaño en la pantalla de verdad: el mundo va a una, dos o tres veces según la vista, y a tamaño de mundo salía enorme en el PC y chica en el teléfono)
  const tac = E.tactil, k = Math.max(0.5, innerWidth / W), tam = (tac ? 13.5 : 16.5 * Math.max(1, Math.min(1.45, innerHeight / 760))) / k, lh = tam * 1.22, anchoMax = Math.min(W - 24, tam * 17), pico = Math.max(4, Math.round(7 / k)), puestos: R4[] = [], tapa = Object.values(hud).map(([a, b, c, d]) => [a / ZM, b / ZM, c / ZM, d / ZM] as R4);
  for (const n of j.npcs) if (marcaNpc(n.npc, j.heroe.d)) { const [x, y] = aPant(n.x, n.y); if (x > -20 && x < W + 20 && y > 0 && y < H + 110) tapa.push([x - 5, y - 108, 10, 27]); } // (los signos de misión van encima de todo: que no caigan sobre la letra)
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${tam.toFixed(2)}px ${fuente}`;
  for (const g of [...A.globos].sort((a, b) => a.t - b.t)) {
    const [px, py0] = aPant(g.e.x, g.e.y), py = py0 - ((g.e as any).alto ?? 0); if (px < -30 || px > W + 30 || py < 10 || py > H + 120) continue;
    const kk = Math.round(tam * 10) + '|' + g.txt; let m = medidas.get(kk); if (!m) { const l: string[] = []; let a = ''; for (const p of g.txt.split(' ')) { const b = a ? a + ' ' + p : p; if (a && ctx.measureText(b).width > anchoMax) { l.push(a); a = p; } else a = b; } if (a) l.push(a); if (l.length === 2 && l[1].split(' ').length === 1 && l[0].split(' ').length > 3) { const q = l[0].split(' '); l[1] = q.pop() + ' ' + l[1]; l[0] = q.join(' '); } m = { l, w: Math.max(...l.map((q) => ctx.measureText(q).width)) }; if (medidas.size > 200) medidas.clear(); medidas.set(kk, m); }
    const w = Math.ceil(m.w) + 10, h = Math.ceil(m.l.length * lh) + 4, cab = py - g.alto, y00 = cab - 3 - pico - h; let pos: R4 | null = null;
    // (primero donde ya estaba: el globo no salta de un sitio a otro mientras se lee)
    for (const [a, b] of g.sitio ? [g.sitio, ...PRUEBAS] : PRUEBAS) { const x = Math.max(4, Math.min(W - w - 4, px - w / 2 + a * w)), y = Math.max(4, y00 + b * h), q: R4 = [Math.round(x), Math.round(y), w, h]; if (y + h > H - 4 || tapa.some((t) => toca(q, t, 2)) || puestos.some((t) => toca(q, t, 3))) continue; pos = q; g.sitio = [a, b]; break; }
    if (!pos) continue; puestos.push(pos); const [x0, yb] = pos, ent = Math.min(1, g.t / 0.16), sal = Math.min(1, (g.T - g.t) / 0.28), al = ent * sal, y0 = yb + Math.round((1 - ent) * 5) + (g.fuerte && g.t < 0.4 ? Math.round(Math.sin(g.t * 30) * 1.5) : 0), x = x0 + w / 2, abajo = y0 + h <= cab + 4, tx = Math.round(Math.max(x0 + pico + 3, Math.min(x0 + w - pico - 3, px))), incl = Math.max(-1, Math.min(1, (px - tx) / 26));
    const fila = (i: number): [number, number, number] => { const c = tx + Math.round(incl * i), a = pico - i; return [c - a, abajo ? y0 + h + i : y0 - 1 - i, a * 2 + 1]; };
    ctx.globalAlpha = al * 0.86; ctx.fillStyle = '#0b0806'; ctx.fillRect(x0 + 1, y0, w - 2, h); ctx.fillRect(x0, y0 + 1, w, h - 2); for (let i = 0; i < pico; i++) { const [a, b, c] = fila(i); ctx.fillRect(a, b, c, 1); }
    ctx.globalAlpha = al * 0.95; ctx.fillStyle = g.fuerte ? '#9a6c34' : '#75603f'; const yp = abajo ? y0 + h - 1 : y0, yo = abajo ? y0 : y0 + h - 1; ctx.fillRect(x0 + 1, yo, w - 2, 1); ctx.fillRect(x0, y0 + 1, 1, h - 2); ctx.fillRect(x0 + w - 1, y0 + 1, 1, h - 2); ctx.fillRect(x0 + 1, yp, tx - pico - x0 - 1, 1); ctx.fillRect(tx + pico + 1, yp, x0 + w - 1 - (tx + pico + 1), 1); for (let i = 0; i < pico; i++) { const [a, b, c] = fila(i); ctx.fillRect(a, b, 1, 1); ctx.fillRect(a + c - 1, b, 1, 1); }
    ctx.globalAlpha = al; m.l.forEach((q, i) => { const yy = y0 + 2.4 + lh * (i + 0.5); ctx.fillStyle = '#000'; ctx.fillText(q, x + 1 / k, yy + 1 / k); ctx.fillStyle = g.fuerte ? '#ffdf9c' : '#e9dcc0'; ctx.fillText(q, x, yy); });
  }
  ctx.restore();
}
/** Para las pruebas: `__aldea()` (dónde está cada uno, qué hace y qué se dice). */
G.__aldea = () => { const j = G.__juego?.() as Juego | undefined; return j ? estadoAldea(j) : null; };
