// El dibujo de la vida de los monstruos antes de la pelea (juego/vida_monstruos.ts): qué cuadro se ve de cada quehacer (horneados con b3d/hornear_b.cjs, VIDA_B=1), el fuego vivo de la
// antorcha de la ronda, su luz con sombra y la antorcha que queda ardiendo en el piso cuando el que la llevaba te ve y la suelta. Con `__vidaVieja` nadie tiene quehacer: nada de esto corre.
import type { Juego, Monstruo } from '../juego/mundo';
import { manifiesto, type Cuadro } from '../motor/assets';
import { quehacerDe, vidaDe, type Quehacer } from '../juego/vida_monstruos';

type Da = (sprite: string, acc: string, dir: string) => Cuadro[];
export interface VistaVida { fs: Cuadro[]; i: number; acc: string }
const D8 = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'], dirA = (dx: number, dy: number) => D8[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
/** Los tirones del que desgarra (los cuadros del mordisco de la bestia: baja, tironea, levanta la cabeza). */
const TIRA = [6, 5, 4, 5, 6, 5, 4, 4, 5, 6, 7, 0, 0, 0, 7, 6, 5, 4, 5, 4, 5, 6];
/** Lo que se ve de quien está en lo suyo; null si se ve lo de siempre (o la pose no está horneada en este modo). */
export function cuadroVida(m: Monstruo, acc: string, dir: string, da: Da): VistaVida | null {
  if (m.muerto) return null; const sp = m.def.sprite, come = (m as any).fm?.come;
  // (el necrófago que se cura en plena pelea come de rodillas, no a manotazos)
  if (come?.fase === 'come' && come.cad) { const fs = da(sp, 'of_comer', dirA(come.cad.x - m.x, come.cad.y - m.y)); return fs.length ? { fs, i: Math.floor(come.t * 11) % fs.length, acc: 'of_comer' } : null; }
  const q = quehacerDe(m); if (!q) return null;
  if (q.antorcha) { const a = acc === 'caminar' ? 'v_ronda' : acc === 'quieto' ? 'v_vela' : ''; if (!a) return null; const fs = da(sp, a, dir); return fs.length ? { fs, i: -1, acc: a } : null; } // (el cuadro lo pone el paso de siempre: mismos cuadros por ciclo)
  const v = pose(q, sp, da); return v;
}
function pose(q: Quehacer, sp: string, da: Da): VistaVida | null {
  const t = q.t + q.f; let a = '', i = 0, fs: Cuadro[] = [];
  if (q.alza !== undefined) { a = q.q === 'duerme' ? 'v_despierta' : 'v_alza'; fs = da(sp, a, q.dir); return fs.length ? { fs, i: Math.min(fs.length - 1, Math.floor((q.alza / Math.max(0.05, q.dur)) * fs.length)), acc: a } : null; }
  switch (q.q) {
    case 'come': a = 'of_comer'; fs = da(sp, a, q.dir); { const c = t % 3.4; i = c > 2.7 ? 0 : Math.floor(c * 8.5); } break; // (mastica: cada tanto se queda un momento)
    case 'desgarra': a = 'atacar'; fs = da(sp, a, q.dir); i = Math.min(fs.length - 1, TIRA[Math.floor(t * 8) % TIRA.length]); break;
    case 'reza': a = 'of_rezo'; fs = da(sp, a, q.dir); { const c = (t % 4.6) / 4.6; i = Math.floor((c < 0.2 ? 0 : c < 0.45 ? (c - 0.2) / 0.25 * 0.5 : c < 0.7 ? 0.5 : 0.5 + (c - 0.7) / 0.3 * 0.49) * fs.length); } break; // (derecho, baja, se queda abajo, sube)
    case 'fuego': a = 'of_cuclillas'; fs = da(sp, a, q.dir); i = Math.floor(t * 3.4); break;
    case 'charla': a = 'of_charla'; fs = da(sp, a, q.dir); { const turno = Math.floor(t / 2.6) % 2; i = turno ? Math.floor(t * 7) : 0; } break; // (uno habla y el otro escucha)
    case 'duerme': a = 'v_duerme'; fs = da(sp, a, q.dir); if (!fs.length) { a = 'v_despierta'; fs = da(sp, a, q.dir).slice(0, 1); } i = Math.floor(t * 2.1); break;
    case 'huesos': a = 'morir'; fs = da(sp, a, q.dir).slice(-1); break;
    default: return null;
  }
  return fs.length ? { fs, i: i % fs.length, acc: a } : null;
}
/** El que está echado o hecho huesos no lleva la mancha redonda de los pies. */
export const echado = (m: unknown) => { const q = quehacerDe(m); return !!q && q.alza === undefined && (q.q === 'duerme' || q.q === 'huesos'); };

/** La sombra del que está echado: pegada al piso, del largo de su cuerpo (la de pie, proyectada desde los pies, no sirve tendido). */
export function sombraEchado(c: CanvasRenderingContext2D, q: Cuadro, px: number, py: number, esc: number) {
  const cx = px + (q.w / 2 - q.ax) * esc, cy = py + (q.h * 0.62 - q.ay) * esc, w = q.w * esc * 0.47, h = Math.max(6, q.h * esc * 0.36); c.save(); c.fillStyle = '#000';
  for (const [k, a] of [[1, 0.16], [0.86, 0.2], [0.68, 0.24]]) { c.globalAlpha = a; c.beginPath(); c.ellipse(cx, cy, w * k, h * k, 0, 0, Math.PI * 2); c.fill(); } c.restore();
}

// ------------------------------------------------------------------ el fuego de la antorcha: un fuego de Doom chico, armado una vez en 16 cuadros
const BANDAS = ['', '#4a1208', '#7e200a', '#b8380c', '#e2600f', '#f58a1c', '#ffb43a', '#ffdc78', '#fff4c4'];
let llamas: HTMLCanvasElement[] | null = null; const LW = 11, LH = 17;
function armar(): HTMLCanvasElement[] {
  const g = new Float32Array(LW * LH), out: HTMLCanvasElement[] = []; let s = 12345; const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let n = 0; n < 40 + 16; n++) {
    for (let x = 0; x < LW; x++) { const c = Math.abs(x - 5); g[(LH - 1) * LW + x] = c < 3 ? 8.6 - c * 0.7 + r() : 0; g[(LH - 2) * LW + x] = Math.max(g[(LH - 2) * LW + x], c < 2 ? 8 : 0); }
    for (let y = 0; y < LH - 1; y++) for (let x = 0; x < LW; x++) { const dx = Math.round((r() - 0.5) * 2.2 + (x < 5 ? -0.12 : x > 5 ? 0.12 : 0)), sx = Math.max(0, Math.min(LW - 1, x + dx)), v = g[(y + 1) * LW + sx] - r() * (0.75 + Math.abs(x - 5) * 0.12); g[y * LW + x] = Math.max(0, v); }
    if (n < 40) continue;
    const c = document.createElement('canvas'); c.width = LW; c.height = LH; const k = c.getContext('2d')!;
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const v = Math.min(8, Math.floor((g[y * LW + x] + g[y * LW + Math.min(LW - 1, x + 1)] * 0.5) / 1.5)); if (v > 0) { k.fillStyle = BANDAS[v]; k.fillRect(x, y, 1, 1); } }
    out.push(c);
  }
  return out;
}
const cuadroLlama = (t: number, f: number) => { llamas ??= armar(); return llamas[Math.floor(t * 14 + f * 5) & 15]; };
/** El fuego vivo sobre la antorcha del que ronda (la llama horneada queda debajo). (px, py) el ancla del cuerpo. */
export function llamaRonda(c: CanvasRenderingContext2D, m: Monstruo, px: number, py: number, esc: number, vv: { acc: string }, dir: string, i: number, t: number) {
  const q = quehacerDe(m); if (!q?.antorcha) return; const l = (manifiesto() as any).llama?.[`${m.def.sprite}/${vv.acc}/${dir}`]?.[i] as [number, number] | null | undefined; if (!l) return;
  const x = l[0] * esc, y = l[1] * esc, im = cuadroLlama(t, m.id % 7); (q as any).luz = [x, y];
  c.drawImage(im, Math.round(px + x - 5), Math.round(py + y - 11));
  if (((m.id * 7 + Math.floor(t * 9)) % 11) === 0) { c.fillStyle = '#ffb040'; c.fillRect(Math.round(px + x + Math.sin(t * 5 + m.id) * 4), Math.round(py + y - 14 - ((t * 26) % 12)), 1, 1); }
}

// ------------------------------------------------------------------ la luz de la ronda y las antorchas en el piso
const ARDE = 17; // (segundos que arde en el piso)
const fuerzaCaida = (e: number) => (e > ARDE ? 0 : Math.min(1, e * 5) * Math.min(1, (ARDE - e) / 6));
/** Las luces de la vida (la recoge luces.ts, en puntos de pantalla). */
export function lucesVida(j: Juego, aP: (x: number, y: number) => [number, number], t: number): { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; de?: unknown; prio?: number }[] {
  const out: ReturnType<typeof lucesVida> = [];
  for (const m of j.monstruos) { const q = quehacerDe(m) as (Quehacer & { luz?: [number, number] }) | undefined; if (!q?.antorcha || m.muerto) continue; const [px, py] = aP(m.x, m.y), l = q.luz ?? [0, -70], f = 0.9 + 0.1 * Math.sin(t * 11 + m.id) * Math.sin(t * 7.3 + m.id * 2); out.push({ id: 'ronda' + m.id, x: px + l[0], y: py + 2, h: Math.max(34, -l[1]), r: 168 * f, c: [255, 158, 72], k: 0.92 * f, de: m, prio: 1 }); }
  const V = vidaDe(j.zona); for (let i = V.caidas.length - 1; i >= 0; i--) { const a = V.caidas[i], e = j.t - a.t0, k = fuerzaCaida(e); if (e > ARDE + 1 || e < -1) { V.caidas.splice(i, 1); continue; } const [px, py] = aP(a.x, a.y), f = 0.88 + 0.12 * Math.sin(t * 13 + i * 3); if (k > 0.02) out.push({ id: 'caida' + Math.round(a.t0 * 100), x: px, y: py, h: 12, r: 130 * f, c: [255, 132, 52], k: 0.85 * k * f, prio: 1 }); }
  return out;
}
/** Las antorchas soltadas, en el orden del mundo. */
export function itemsVida(c: CanvasRenderingContext2D, j: Juego, aP: (x: number, y: number) => [number, number], t: number): { prof: number; draw: () => void }[] {
  const V = vidaDe(j.zona); if (!V.caidas.length) return [];
  return V.caidas.map((a, n) => ({ prof: a.x + a.y, draw: () => {
    const [x0, y0] = aP(a.x, a.y), e = j.t - a.t0, x = Math.round(x0), z = Math.max(0, Math.sin(Math.min(1, e / 0.32) * Math.PI) * 22 + (e < 0.32 ? (1 - e / 0.32) * 34 : 0)), y = Math.round(y0 - z), k = fuerzaCaida(e); if (e > ARDE + 1) return;
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(x - 11, Math.round(y0) + 1, 20, 3);
    for (let i = 0; i < 17; i++) { c.fillStyle = i < 12 ? (i % 5 ? '#4c3420' : '#2e1f14') : '#1a130e'; c.fillRect(x - 10 + i, y - Math.floor(i * 0.28), 1, i < 12 ? 2 : 3); c.fillStyle = i < 12 ? '#7a5636' : '#3a2a1c'; c.fillRect(x - 10 + i, y - Math.floor(i * 0.28) - 1, 1, 1); }
    if (k > 0.05) { const im = cuadroLlama(t, n * 3), hh = Math.max(5, Math.round(LH * (0.45 + 0.55 * k))); c.drawImage(im, 0, LH - hh, LW, hh, x + 1, y - 5 - hh + 3, LW, hh); }
    else { c.fillStyle = Math.sin(t * 5) > 0 ? '#7e200a' : '#4a1208'; c.fillRect(x + 4, y - 4, 2, 1); }
  } }));
}
