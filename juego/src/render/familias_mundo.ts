// Lo que se ve de las familias con firma (juego/familias.ts): las manos del que agarra, la brasa de los huesos que se van a armar,
// el aullido de la manada, la llamada del cultista, el hilo y la sombra de la araña que cae del techo y la bruma de la aparecida que
// atraviesa. Todo a puntos enteros y en el orden del mundo (cada cosa con su profundidad), como reglas_mundo.ts.
import type { Juego, Monstruo } from '../juego/mundo';
import { brazosQueAgarran, hayManos } from './manos_b';
import { llamaDePie } from './llamas';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void }
const G = globalThis as any;

const h1 = (n: number) => { let k = Math.imul(n ^ 0x5bd1e995, 1540483477); k ^= k >>> 13; k = Math.imul(k, 1540483477); return ((k ^ (k >>> 15)) >>> 0) / 4294967296; };
/** (23 dic 2026) En el B, el aro es una línea que engorda y se afina, con hebras cortadas, y no una fila de cuadros parejos. `__aroPlano` lo apaga. */
function aroFino(c: CanvasRenderingContext2D, px: number, py: number, r: number, color: string, a: number, corte: number, giro: number, g: number, ky = 0.5, a0 = 0, a1 = Math.PI * 2) {
  c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.fillStyle = color; const n = Math.max(20, Math.round(r * Math.abs(a1 - a0) * 0.8)), fr = Math.max(7, r * 0.55), ab = a1 - a0 < 6.2; c.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / n; if (corte && (u * corte) % 1 < 0.35) continue; const an = a0 + (a1 - a0) * u + giro, q0 = (an / 6.2832) * fr + 60, k = Math.floor(q0), f = q0 - k, q = h1(k) * (1 - f) + h1(k + 1) * f, pu = ab ? Math.sin(u * Math.PI) ** 0.6 : 1, w = Math.round(g * (0.35 + 0.9 * q) * pu); if (w < 1) continue; const hor = Math.abs(Math.sin(an)) > Math.abs(Math.cos(an)) * ky; c.rect(Math.round(px + Math.cos(an) * r - (hor ? 1 : w / 2)), Math.round(py + Math.sin(an) * r * ky - (hor ? w / 2 : 1)), hor ? 2 : w, hor ? w : 2); }
  c.fill(); c.restore();
}
const enB = () => G.__modoAnim === 'b' && !G.__aroPlano;
/** Un aro de pixel en el piso (achatado), con huecos si `corte`. */
export function aroPiso(c: CanvasRenderingContext2D, px: number, py: number, r: number, color: string, a: number, corte = 0, giro = 0, g = 1) {
  if (enB()) { aroFino(c, px, py, r, color, a, corte, giro, g); return; }
  c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.fillStyle = color;
  const n = Math.max(24, Math.round(r * 6.4));
  for (let i = 0; i < n; i++) { const u = i / n; if (corte && (u * corte) % 1 < 0.35) continue; const an = u * Math.PI * 2 + giro; c.fillRect(Math.round(px + Math.cos(an) * r), Math.round(py + Math.sin(an) * r * 0.5), g, g); }
  c.restore();
}
/** El aro con su canto oscuro debajo: se lee sobre cualquier piso (arena clara, piedra oscura). */
export function aroMarcado(c: CanvasRenderingContext2D, px: number, py: number, r: number, color: string, a: number, corte = 0, giro = 0, g = 2) {
  aroPiso(c, px + 1, py + 1, r, '#080604', a * 0.85, corte, giro, g + 1); aroPiso(c, px, py, r, color, a, corte, giro, g);
}
/** El arco del sonido con su canto oscuro. */
export function arcoMarcado(c: CanvasRenderingContext2D, px: number, py: number, r: number, a0: number, a1: number, color: string, a: number, ky = 1, g = 2) {
  arco(c, px + 1, py + 1, r, a0, a1, '#080604', a * 0.85, ky, g + 1); arco(c, px, py, r, a0, a1, color, a, ky, g);
}
/** Un arco de pixel parado (la onda del sonido): de `a0` a `a1` radianes, achatado en y por `ky`. */
function arco(c: CanvasRenderingContext2D, px: number, py: number, r: number, a0: number, a1: number, color: string, a: number, ky = 1, g = 1) {
  if (enB()) { aroFino(c, px, py, r, color, a, 0, 0, g, ky, a0, a1); return; }
  c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.fillStyle = color;
  const n = Math.max(8, Math.round(r * Math.abs(a1 - a0) * 1.2));
  for (let i = 0; i <= n; i++) { const an = a0 + (a1 - a0) * (i / n); c.fillRect(Math.round(px + Math.cos(an) * r), Math.round(py + Math.sin(an) * r * ky), g, g); }
  c.restore();
}
// la mano podrida: 7 x 6, dedos hacia arriba (# carne, o uña, . sombra)
const MANO = ['.#.#.#.', '.#.#.#.', '##o#o##', '#######', '.#####.', '..###..'];
function mano(c: CanvasRenderingContext2D, x: number, y: number, s: number, piel: string, a: number, espejo: boolean) {
  c.save(); c.globalAlpha = a; x = Math.round(x); y = Math.round(y);
  c.fillStyle = '#0c0a06';
  for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) if (MANO[j][espejo ? 6 - i : i] !== '.') c.fillRect(x + (i - 1) * s, y + (j - 1) * s, s * 3, s * 3);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) { const ch = MANO[j][espejo ? 6 - i : i]; if (ch === '.') continue; c.fillStyle = ch === 'o' ? '#f0e8c0' : j === 0 || MANO[j - 1][espejo ? 6 - i : i] === '.' ? '#d8e0b0' : piel; c.fillRect(x + i * s, y + j * s, s, s); }
  c.restore();
}

export function itemsFamilias(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number): Item[] {
  const out: Item[] = [];
  if (G.__familiasViejas) return out;
  const h = j.heroe;
  // ---- el agarre: dos manos que salen del lado del que agarra y se cierran en las piernas del héroe, con el tirón hacia él
  const ag = (j as any).agarre;
  if (ag && !h.muerto) {
    const [hx, hy] = aP(h.x, h.y), m = ag.m as Monstruo, [mx, my] = aP(m.x, m.y);
    const fin = ag.fin ? Math.min(1, (j.t - ag.fin) / 0.4) : 0, k = ag.fin ? 1 : Math.min(1, ag.t / 0.12);
    const sx = Math.sign(mx - hx) || 1, piel = m.def.id === 'momia' ? '#c8b088' : m.def.id === 'ahogado' ? '#90b0b0' : '#a8b878';
    // el aviso que se lee en el teléfono: un aro verde sucio y grueso bajo los pies que late mientras sujeta (en el piso: no tapa al héroe)
    if (!ag.fin) out.push({ prof: -1e6 + h.x + h.y + 0.65, draw: () => { const lt = 0.5 + 0.5 * Math.sin(t * 14); aroMarcado(c, hx, hy, 14 + lt * 2, '#c8e080', 0.75 + 0.25 * lt, 0, 0, 3); } });
    out.push({ prof: h.x + h.y + 0.08, draw: () => {
      if (hayManos()) { brazosQueAgarran(c, hx, hy, mx, my, m.escala ?? 1, m.def.id as string, t, k, fin); return; }
      const a = 1 - fin, tiembla = ag.fin ? 0 : Math.round(Math.sin(t * 40) * 1);
      // el tirón: dos brazos de pixel que van de las manos a la altura del pecho del que agarra
      c.save(); c.globalAlpha = 0.9 * a * k;
      const n = 16, ex = mx - sx * 6, ey = my - 24 * (m.escala ?? 1);
      for (const [ox, oy] of [[sx * 8, -10], [sx * 4, -24]]) for (const [col, g, d] of [['#080604', 4, 1], [piel, 3, 0]] as [string, number, number][]) { c.fillStyle = col; for (let i = 0; i <= n; i++) { const u = i / n, x = hx + ox + (ex - hx - ox) * u, y = hy + oy + (ey - hy - oy) * u + Math.sin(u * Math.PI) * 3; c.fillRect(Math.round(x) - d, Math.round(y) - d, g, g); } }
      c.restore();
      const sale = fin * 12;
      // las manos a 3 puntos por punto del dibujo, a los costados del cuerpo (no tapan la cara ni el pecho)
      mano(c, hx + sx * 6 - 10 + tiembla + sx * sale, hy - 20 - sale, 3, piel, a * k, sx < 0);
      mano(c, hx + sx * 13 - 10 - tiembla + sx * sale * 1.4, hy - 38 - sale * 0.5, 3, piel, a * k, sx < 0);
    } });
  }
  // ---- la llamada que llegó: una onda de brasa que corre del que llamó hasta el grupo que despierta, y su aro allá
  const lv = (j as any).llamadaVista;
  if (lv?.ok && j.t - lv.t < 0.9) {
    const [x0, y0] = aP(lv.x0, lv.y0), [x1, y1] = aP(lv.x1, lv.y1), u = (j.t - lv.t) / 0.9;
    out.push({ prof: -1e6 + Math.max(lv.x0 + lv.y0, lv.x1 + lv.y1) + 0.7, draw: () => {
      const k = Math.min(1, u * 1.8);
      for (let i = 0; i < 4; i++) { const v = k - i * 0.06; if (v < 0) continue; aroMarcado(c, x0 + (x1 - x0) * v, y0 + (y1 - y0) * v, 8 - i * 1.5, '#ffa050', (1 - i * 0.22) * (1 - Math.max(0, u - 0.6) / 0.4), 0, 0, 3); }
      if (u > 0.5) aroMarcado(c, x1, y1, 10 + (u - 0.5) * 60, '#ffa050', 1 - (u - 0.5) / 0.5, 0, 0, 3);
    } });
  }
  for (const m of j.monstruos) {
    const q = m as any;
    // ---- los huesos que se van a armar: la brasa pálida del pecho que crece, el aro que se cierra y las astillas que acuden
    const r = q.rearme;
    if (m.muerto && r?.ok && m.tMuerto > 1) {
      const [px, py] = aP(m.x, m.y), k = Math.min(1, (m.tMuerto - 1) / 2.8);
      out.push({ prof: m.x + m.y + 0.12, draw: () => {
        aroMarcado(c, px, py, 24 - 13 * k, '#c8b8ff', 0.5 + 0.5 * k, 5, t * (1 + 3 * k), 3);
        if (enB()) llamaDePie(c, 'animas', Math.round(px), Math.round(py) - 5, 7 + 7 * k, t, m.id, 1, 0.45 + 0.55 * k);
        const lat = 0.5 + 0.5 * Math.sin(t * (6 + 12 * k)), s = k > 0.6 ? 6 : 4, bx = Math.round(px) - (s >> 1), by = Math.round(py) - 10;
        if (!enB()) { c.save(); c.globalAlpha = 0.35 * k * (0.6 + 0.4 * lat); c.fillStyle = '#9078e0'; c.fillRect(bx - 4, by - 4, s + 8, s + 8);
        c.globalAlpha = 0.9; c.fillStyle = '#080604'; c.fillRect(bx - 1, by - 1, s + 2, s + 2);
        c.globalAlpha = 0.6 + 0.4 * lat; c.fillStyle = '#b8a8ff'; c.fillRect(bx, by, s, s); c.fillStyle = '#ffffff'; c.fillRect(bx + 1, by + 1, s - 2, s - 2); c.restore(); }
        // astillas que acuden al centro en el último segundo (se nota que se va a parar)
        if (k > 0.65) { const u = (k - 0.65) / 0.35; c.save(); c.fillStyle = '#d8d0b8'; for (let i = 0; i < 6; i++) { const an = i * 1.047 + m.id, rr = 14 * (1 - u) + 2; c.globalAlpha = 0.95; c.fillRect(Math.round(px + Math.cos(an) * rr), Math.round(py - 4 + Math.sin(an) * rr * 0.5 - u * 6), 3, 2); } c.restore(); }
      } });
    } else if (m.muerto && q.rematado && j.t - q.rematado < 0.45) {
      const [px, py] = aP(m.x, m.y), u = (j.t - q.rematado) / 0.45;
      out.push({ prof: m.x + m.y + 0.12, draw: () => aroMarcado(c, px, py, 6 + 20 * u, '#f0e8d0', 1 - u, 0, 0, 3) });
    }
    if (m.muerto) continue;
    // ---- el aullido: ondas que suben de la cabeza del que da la voz
    const mn = q.manada;
    if (mn?.aulla && j.t - mn.t0 < 1.1) {
      const [px, py] = aP(m.x, m.y), u = (j.t - mn.t0) / 1.1, cab = py - 26 * (m.escala ?? 1);
      out.push({ prof: m.x + m.y + 0.2, draw: () => {
        for (let i = 0; i < 3; i++) { const v = (u * 2.2 - i * 0.3); if (v < 0 || v > 1) continue; const rr = 5 + v * 16; arcoMarcado(c, px, cab - v * 14, rr * 1.3, -Math.PI * 0.85, -Math.PI * 0.15, '#fff4e0', 1 - v * 0.8, 0.6, 3); }
      } });
    }
    // ---- la llamada: aros que se abren desde el que llama y, al terminar, la onda que viaja hasta el grupo de al lado
    const ll = q.llama;
    if (ll && m.acc === 'lanzar') {
      const [px, py] = aP(m.x, m.y), u = Math.min(1, m.t / Math.max(0.1, m.dur));
      out.push({ prof: m.x + m.y + 0.2, draw: () => {
        for (let i = 0; i < 3; i++) { const v = (u * 3 + i / 3) % 1; aroMarcado(c, px, py, 8 + v * 30, '#ffa050', (1 - v), 0, 0, 3); }
        const cab = py - 44 * (m.escala ?? 1); for (let i = 0; i < 2; i++) arcoMarcado(c, px, cab - i * 6, 9 + i * 6 + 3 * Math.sin(t * 16), -Math.PI * 0.9, -Math.PI * 0.1, '#ffc070', 0.95, 0.7, 3);
      } });
    }
    // ---- la araña que espera en el techo: la sombra que crece, el hilo que baja y la tierra que cae
    const e = q.emb;
    if (e && (e.fase === 'aviso' || e.fase === 'cae')) {
      const [px, py] = aP(m.x, m.y), alto = q.alto ?? 0, ka = e.fase === 'aviso' ? Math.max(0, Math.min(1, e.t / 0.6)) : 1;
      out.push({ prof: -1e6 + m.x + m.y + 0.6, draw: () => {
        c.save(); c.fillStyle = '#000000'; c.globalAlpha = 0.45 + 0.35 * ka; c.beginPath(); c.ellipse(Math.round(px), Math.round(py), 7 + 15 * ka, 3.5 + 7.5 * ka, 0, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 0.85; c.beginPath(); c.ellipse(Math.round(px), Math.round(py), 3 + 9 * ka, 1.5 + 4.5 * ka, 0, 0, Math.PI * 2); c.fill(); c.restore();
        aroMarcado(c, px, py, 24 - 6 * ka, '#f0f0d0', 0.6 + 0.4 * ka, 4, t * 2, 2);
      } });
      out.push({ prof: m.x + m.y + 0.05, draw: () => {
        const yTop = py - 240, yBot = e.fase === 'aviso' ? py - 240 + 215 * ka : py - alto - 14;
        // el hilo de 2 puntos con su canto oscuro, y un brillo que corre por él hacia abajo
        c.save();
        for (let y = Math.round(yTop); y < yBot; y += 2) { const x = Math.round(px + Math.sin(y * 0.05 + t * 3) * 0.6), br = Math.max(0, 1 - Math.abs(((y - yTop) / 60 - t * 4) % 3 - 1.5)); c.globalAlpha = 0.7; c.fillStyle = '#080604'; c.fillRect(x - 1, y, 4, 2); c.globalAlpha = 0.85 + 0.15 * br; c.fillStyle = br > 0.4 ? '#ffffff' : '#e8e8d8'; c.fillRect(x, y, 2, 2); }
        c.restore();
      } });
    }
    // ---- la aparecida que atraviesa: bruma de su color del sitio de donde salió hasta donde va
    const p = q.pasa;
    if (p) {
      const [x0, y0] = aP(p.x0, p.y0), [x1, y1] = aP(m.x, m.y), k = Math.min(1, p.t / 0.6);
      out.push({ prof: Math.max(p.x0 + p.y0, m.x + m.y) + 0.1, draw: () => {
        c.save(); c.fillStyle = '#c8e0f0';
        for (let i = 0; i < 18; i++) { const u = i / 17, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - 22 - Math.sin(u * Math.PI) * 6; c.globalAlpha = 0.5 * (1 - Math.abs(k - u)) * (k < 0.95 ? 1 : (1 - k) * 20); c.fillRect(Math.round(x + Math.sin(i * 2 + t * 9) * 2), Math.round(y + Math.cos(i * 3 + t * 7) * 3), 2, 2); }
        c.restore();
      } });
    }
  }
  return out;
}
