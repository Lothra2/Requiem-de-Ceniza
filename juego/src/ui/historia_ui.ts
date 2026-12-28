// Lo que la historia dibuja sobre el mundo: fantasmas pálidos, voces que flotan y las marcas de misión sobre la gente.
import { ctx, ZM, MW, MH, W, H, ESCALA, E, ALTO_HUD } from '../nucleo/lienzo';
import { aPant, framesMonstruo } from '../render/escena';
import { dibujarTenido } from '../motor/assets';
import { fantasmas, ecos, marcaNpc } from '../juego/historia';
import { texto, TT, envolver, ancho } from './comun';
import { hudPintado, subtitulo } from './hud_piezas';
import { hud, cruzan } from './hud_rects';
import type { Juego } from '../juego/mundo';
import { dibujarLevantate } from './piedra_ui';

/** (25 dic 2026) La línea de un fantasma parado arriba en la pantalla caía debajo de la fila de botones del teléfono y no se leía. Se corre al sitio
 *  libre más cercano (abajo o a un lado) que no pise lo que el HUD lleva arriba ni caiga encima del héroe, y se queda ahí mientras siga libre
 *  (x, y, w y h en puntos del mundo, `hud` en los de la interfaz; hx, hy los pies del héroe). `__ecoTapado` lo de antes. */
function sitioEco(e: object, x: number, y: number, w: number, h: number, hx: number, hy: number): [number, number] {
  if ((window as any).__ecoTapado) return [x, y];
  const R = Object.values(hud).filter((r) => r[1] < MH * ZM * 0.5), g = e as { cdx?: number; cdy?: number; vdx?: number; vdy?: number };
  const libre = (dx: number, dy: number, m = 0) => { const X = x + dx, Y = y + dy; if (X < 2 || X + w > MW - 2 || Y < 2) return false; if (X < hx + 24 - m && X + w > hx - 24 + m && Y < hy - m && Y + h > hy - 80 + m) return false; return !R.some((r) => cruzan([X * ZM, Y * ZM, w * ZM, h * ZM], [r[0] - 5 + m, r[1] - 3 + m, r[2] + 10 - 2 * m, r[3] + 6 - 2 * m])); };
  let bx = 0, by = 0;
  if (R.some((r) => cruzan([x * ZM, y * ZM, w * ZM, h * ZM], r))) {
    let mejor = Infinity; for (let dy = 0; dy <= 130; dy += 5) for (let dx = 0; dx <= 260; dx += 10) { const c = dy + dx * 0.6; if (c >= mejor) break; if (libre(dx, dy)) { mejor = c; bx = dx; by = dy; break; } if (dx && libre(-dx, dy)) { mejor = c; bx = -dx; by = dy; break; } }
    // (el sitio de antes sigue libre y no queda mucho peor: no salta de un lado al otro mientras el héroe camina)
    if (g.cdx !== undefined && (g.cdx || g.cdy) && g.cdy! + Math.abs(g.cdx) * 0.6 < mejor + 40 && libre(g.cdx, g.cdy!, 3)) { bx = g.cdx; by = g.cdy!; }
  }
  g.cdx = bx; g.cdy = by; g.vdx = g.vdx === undefined ? bx : g.vdx + (bx - g.vdx) * 0.15; g.vdy = g.vdy === undefined ? by : g.vdy + (by - g.vdy) * 0.15;
  return [x + g.vdx, y + g.vdy];
}

export function dibujarHistoria(j: Juego, tiempo: number) {
  dibujarLevantate(j, tiempo); // («Levántate», ui/piedra_ui.ts)
  // fantasmas: una figura pálida que espera, habla y repite su muerte mientras se desvanece
  if (!(globalThis as any).__espantos3d?.(j)) for (const f of fantasmas(j)) { // (acto 1 en 3D: tienen cuerpo, mundo3d/espantos3d.ts)
    if (f.estado === 'ido') continue;
    const [px, py0] = aPant(f.x, f.y);
    const py = py0 - 4 - Math.sin(tiempo * 1.6 + f.x) * 3;
    const muere = f.estado === 'muere';
    const fs = framesMonstruo(f.sprite, muere ? 'morir' : 'quieto', f.dir);
    const q = muere ? fs[Math.min(fs.length - 1, Math.floor(f.t * 5 * (fs.length / 8)))] : fs[Math.floor(tiempo * 5) % Math.max(1, fs.length)];
    const a = f.estado === 'espera' ? 0.22 + Math.sin(tiempo * 2.3 + f.y) * 0.08 : f.estado === 'habla' ? Math.min(0.55, 0.25 + f.t * 0.3) : 0.55 * Math.max(0, 1 - f.t / 2.2);
    ctx.save();
    const luz = f.luz ?? '#8fb0ff', cuerpo = f.luz ? '#efe2ff' : '#d8e6ff';
    ctx.globalAlpha = a; dibujarTenido(ctx, q, px, py, cuerpo, 0.82);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.35; dibujarTenido(ctx, q, px, py, luz, 1);
    // (los que traen su luz, Vesperio: motas de ceniza pálida que suben de él mientras espera y mientras habla, a puntos enteros)
    if (f.luz && f.estado !== 'muere') {
      ctx.fillStyle = luz;
      for (let k = 0; k < 9; k++) {
        const fase = (tiempo * 0.35 + k * 0.137 + f.x * 0.01) % 1, ox = Math.sin(k * 2.7 + tiempo * 0.9) * (6 + k % 4 * 3);
        ctx.globalAlpha = a * 0.9 * Math.sin(fase * Math.PI); const sz = k % 3 === 0 ? 2 : 1;
        ctx.fillRect(Math.round(px + ox), Math.round(py - 8 - fase * 64), sz, sz);
      }
    }
    ctx.restore();
  }
  // voces que flotan
  for (const e of ecos(j)) {
    if (e.t <= 0 || (e.sigue && hudPintado())) continue; // (con el HUD pintado la voz de la Marca va abajo, como subtítulo: `vozAbajo`)
    const [px, py] = e.sigue ? aPant(j.heroe.x, j.heroe.y) : aPant(e.x, e.y);
    const a = Math.min(1, e.t / 0.4, (e.dur - e.t) / 1.2);
    ctx.globalAlpha = Math.max(0, a);
    // (en el mundo ampliado la letra salía al doble y se iba de la pantalla: ahora mide lo mismo a cualquier vista y no se sale por los lados)
    const q = hudPintado() ? Math.max(0.5, 1.15 / ZM) : 1, ls = envolver(TT(e.txt), 300 * q, 13 * q), an = Math.max(...ls.map((l) => ancho(l, 13 * q))) / 2 + 6, X1 = hudPintado() ? Math.max(an, Math.min(MW - an, px)) : px, alto = ls.length * 16 * q, Y1 = hudPintado() ? Math.max(20 + alto, py - 118 - e.t * 6) : py - 118 - e.t * 6;
    let X = X1, Y0 = Y1; if (hudPintado()) { const [hx, hy] = aPant(j.heroe.x, j.heroe.y), [sx, sy] = sitioEco(e, X1 - an, Y1 - alto + 3 * q, an * 2, alto + 2, hx, hy); X = sx + an; Y0 = sy + alto - 3 * q; }
    ls.forEach((l, i) => texto(l, X, Y0 - (ls.length - 1 - i) * 16 * q, { alin: 'center', tam: 13 * q, color: e.color }));
    ctx.globalAlpha = 1;
  }
  // marcas de misión sobre la gente del pueblo
  for (const n of j.npcs) {
    const m = (n as { miraA?: unknown }).miraA ? null : marcaNpc(n.npc, j.heroe.d); if (!m) continue; // (los de la última fogata no dan ni reciben encargos)
    const [px, py] = aPant(n.x, n.y);
    texto(m, px, py - 86 + Math.sin(tiempo * 3) * 3, { alin: 'center', tam: 22, color: m === '?' ? '#80ff80' : '#ffd040' });
  }
}

const parejos = new Map<string, string[]>();
/** Un texto partido en renglones parejos: los mismos que pide el ancho, pero sin dejar dos palabras huérfanas en el último. */
function parejo(s: string, max: number, tam: number): string[] {
  const c = `${Math.round(max)}|${tam.toFixed(1)}|${s}`, ya = parejos.get(c); if (ya) return ya; let ls = envolver(s, max, tam);
  if (ls.length > 1) { let a = max * 0.45, b = max; for (let i = 0; i < 7; i++) { const m = (a + b) / 2, l = envolver(s, m, tam); if (l.length <= ls.length) { b = m; } else a = m; } const l = envolver(s, b, tam); if (l.length === ls.length) ls = l; }
  if (parejos.size > 40) parejos.clear(); parejos.set(c, ls); return ls;
}
/** El último cartel de jefe que vio la voz: si salió en este cuadro, espera (contar solo milisegundos fallaba cuando el cuadro tardaba más que eso). */
let cartelVisto = -1e9;
/** La voz de la Marca, abajo al medio, como el subtítulo de una película: quién habla en letra forjada y lo que dice en letra de libro. */
export function vozAbajo(j: Juego) {
  const w = window as any, cj = w.__cartelJefe ?? -1e9, salio = cj !== cartelVisto; cartelVisto = cj; if (!hudPintado() || j.heroe.muerto || w.__presentaActo || salio && cj > 0 || performance.now() - cj < 450) return; // (el cartel de la fase y el título del que cayó salen en el mismo sitio: la voz les deja el lugar; mientras se presenta el jefe la voz espera: le caía encima al título)
  const e = ecos(j).find((q) => q.sigue && q.t > 0); if (!e) return;
  // (las comillas se van solo si envuelven toda la frase: si abren a la mitad, la que cierra se queda)
  const a = Math.max(0, Math.min(1, e.t / 0.5, (e.dur - e.t) / 1.1)), s = TT(e.txt), m = /^([^:«“"]{2,24}):\s*(.*)$/.exec(s), quien = m ? m[1] : '', dicho = (m ? m[2] : s).replace(/^[«“"]([^«»“”"]*)[»”"]\.?$/, (_x, q: string) => (/[.!?…]$/.test(q) ? q : q + '.') /* (el punto iba después de la comilla y se perdía con ella) */), tac = E.tactil, tam = tac ? 14 / Math.max(0.1, ESCALA) : 16, max = tac ? Math.min(W * 0.46, 400 / Math.max(0.1, ESCALA)) : Math.min(560, W * 0.5), alto = tac ? Math.max(ALTO_HUD, (window as any).__marcaAlto ?? 0) + 10 / Math.max(0.1, ESCALA) : ALTO_HUD + 48;
  const ls = parejo(dicho, max, tam); subtitulo(quien, ls, W / 2, H - alto, tam, e.color, a);
}
