// Lo que la historia dibuja sobre el mundo: fantasmas pálidos, voces que flotan y las marcas de misión sobre la gente.
import { ctx, ZM, MW, W, H, ESCALA, E, ALTO_HUD } from '../nucleo/lienzo';
import { aPant, framesMonstruo } from '../render/escena';
import { dibujarTenido } from '../motor/assets';
import { fantasmas, ecos, marcaNpc } from '../juego/historia';
import { texto, TT, envolver, ancho } from './comun';
import { hudPintado, subtitulo } from './hud_piezas';
import type { Juego } from '../juego/mundo';
import { dibujarLevantate } from './piedra_ui';

export function dibujarHistoria(j: Juego, tiempo: number) {
  dibujarLevantate(j, tiempo); // («Levántate», ui/piedra_ui.ts)
  // fantasmas: una figura pálida que espera, habla y repite su muerte mientras se desvanece
  for (const f of fantasmas(j)) {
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
    const q = hudPintado() ? Math.max(0.5, 1.15 / ZM) : 1, ls = envolver(TT(e.txt), 300 * q, 13 * q), an = Math.max(...ls.map((l) => ancho(l, 13 * q))) / 2 + 6, X = hudPintado() ? Math.max(an, Math.min(MW - an, px)) : px, Y0 = hudPintado() ? Math.max(20 + ls.length * 16 * q, py - 118 - e.t * 6) : py - 118 - e.t * 6;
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
/** La voz de la Marca, abajo al medio, como el subtítulo de una película: quién habla en letra forjada y lo que dice en letra de libro. */
export function vozAbajo(j: Juego) {
  if (!hudPintado() || j.heroe.muerto || (window as any).__presentaActo) return; // (mientras se presenta el jefe la voz espera: le caía encima al título)
  const e = ecos(j).find((q) => q.sigue && q.t > 0); if (!e) return;
  // (las comillas se van solo si envuelven toda la frase: si abren a la mitad, la que cierra se queda)
  const a = Math.max(0, Math.min(1, e.t / 0.5, (e.dur - e.t) / 1.1)), s = TT(e.txt), m = /^([^:«“"]{2,24}):\s*(.*)$/.exec(s), quien = m ? m[1] : '', dicho = (m ? m[2] : s).replace(/^[«“"]([^«»“”"]*)[»”"]\.?$/, '$1'), tac = E.tactil, tam = tac ? 14 / Math.max(0.1, ESCALA) : 16, max = tac ? Math.min(W * 0.46, 400 / Math.max(0.1, ESCALA)) : Math.min(560, W * 0.5), alto = tac ? Math.max(ALTO_HUD, (window as any).__marcaAlto ?? 0) + 10 / Math.max(0.1, ESCALA) : ALTO_HUD + 48;
  const ls = parejo(dicho, max, tam); subtitulo(quien, ls, W / 2, H - alto, tam, e.color, a);
}
