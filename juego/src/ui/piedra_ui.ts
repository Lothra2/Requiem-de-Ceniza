// Lo que se ve de «los que vinieron» («La piedra boca abajo», 24 dic 2026; la lógica, en juego/piedra_final.ts): la fila de quienes van contigo, con su
// llamita y lo que te dan, el renglón de su mejora en el diálogo, y el momento en que te levantan ante Aun-Saar.
import { ctx, W, H, MW, MH, ZM, E, ESCALA } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { aPant, aPantUI, framesMonstruo } from '../render/escena';
import { dibujarTenido, type Cuadro } from '../motor/assets';
import { LEVANTATE } from '../mundo/piedra';
import { NPCS } from '../datos/npcs';
import { EN_PIE, INTOCABLE, NOMBRE_CORTO, TRONO, finalPiedra, presentes, puestoDe, teLevantan, vieneDe } from '../juego/piedra_final';
import { dirDe, type Juego } from '../juego/mundo';
import { T, TT, ancho, texto } from './comun';
import { textoGotico } from './texto_gotico';
import { penumbra } from './hud_piezas';
import { hud } from './hud_rects';
import { disposicion } from './hud_tactil';

const cl = (v: number) => Math.max(0, Math.min(1, v)), suave = (v: number) => { const u = cl(v); return u * u * (3 - 2 * u); };
const azar = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------ una llamita de la misma fogata
/** Una llama de pixel con la base en (x, y): `u` es el lado de su punto. */
function llamita(x: number, y: number, u: number, t: number, sem: number) {
  const k = Math.floor(t * 9 + sem * 3.1), a = azar(k + sem * 17), b = azar(k * 1.3 + sem * 5), alto = 7 + (a > 0.62 ? 1 : 0) + (b > 0.8 ? 1 : 0), dx = a < 0.3 ? -1 : a > 0.75 ? 1 : 0;
  const p = (cx: number, cy: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x + cx * u, y - cy * u, w * u, h * u); };
  p(-2, 4, 5, 3, '#c8481a'); p(-1, 5, 4, 4, '#e8701e'); p(-1 + dx * 0, alto - 1, 2, alto - 3, '#e8701e'); p(dx, alto, 1, 2, '#c8481a');
  p(-1, 3, 3, 2, '#ffb040'); p(0, 5, 1, 3, '#ffb040'); p(0, 3, 1, 2, '#fff0b8');
}

// ------------------------------------------------------------------ quién va contigo
let yVista = -1;
/** La fila de los que van contigo, debajo de la misión: su llamita, su nombre y lo que te dan. En el teléfono los nombres van corridos, y en plena pelea quedan solo las llamitas. */
export function filaContigo(j: Juego) {
  const ids = finalPiedra(j).contigo; if (!ids.length || ui().izq || ui().der || j.heroe.muerto) { delete hud.contigo; yVista = -1; return; }
  const tac = E.tactil, L = (pt: number) => pt / Math.max(0.1, ESCALA), t = j.t, u = Math.max(1, Math.round((tac ? L(1.25) : 1.25) * 2) / 2);
  ctx.save();
  if (!tac) {
    const m = hud.mision, y0 = m ? m[1] + m[3] + 8 : 12; yVista = yVista < 0 ? y0 : yVista + (y0 - yVista) * 0.18; const x = 20, y = Math.round(yVista), lh = 17, tam = 12.5;
    const an = Math.max(...ids.map((id) => ancho(TT(NOMBRE_CORTO[id]), tam) + 8 + ancho(TT(vieneDe(id)!.que), tam))) + 22; penumbra(x - 10, y - 4, an + 16, ids.length * lh + 8, 0.55);
    ids.forEach((id, i) => { const yy = y + i * lh + 13, n = TT(NOMBRE_CORTO[id]); llamita(x + 3, yy, u, t, i + 1); texto(n, x + 14, yy, { tam, color: '#ffcf80' }); texto(TT(vieneDe(id)!.que), x + 14 + ancho(n, tam) + 8, yy, { tam, color: '#b8a888' }); });
    hud.contigo = [x - 10, y - 4, an + 16, ids.length * lh + 8];
  } else {
    const P = disposicion(), chico = !!(window as unknown as { __filaRecogida?: boolean }).__filaRecogida || (!!j.jefe && !j.jefe.muerto), tam = Math.max(9, Math.round(L(11))), r = hud.rastreo, x = P.m.l + L(4), y = (chico || !r ? P.m.t : r[1] + r[3] + L(3)) + L(13);
    let X = x; const paso: [string, number, string][] = ids.map((id) => { const n = chico ? '' : TT(NOMBRE_CORTO[id]), w = L(9) + (n ? ancho(n, tam) + L(8) : L(4)), q: [string, number, string] = [id, X, n]; X += w; return q; });
    penumbra(x - L(5), y - L(12), X - x + L(6), L(16), 0.5); paso.forEach(([, xx, n], i) => { llamita(xx + L(2), y, u, t, i + 1); if (n) texto(n, xx + L(8), y, { tam, color: '#ffcf80' }); }); hud.contigo = [x - L(5), y - L(12), X - x + L(6), L(16)];
  }
  ctx.restore();
}
let uiRef: { izq?: unknown; der?: unknown } | null = null;
const ui = () => (uiRef ??= (window as unknown as { __ui: { izq?: unknown; der?: unknown } }).__ui);
/** En el diálogo, debajo de lo que te dijo: que viene contigo y qué te da. */
export function pieVino(id: string, x: number, y: number, t: number) {
  const v = vieneDe(id); if (!v) return; const s = `${T('Va contigo', 'With you')}: ${TT(v.que)}`, w = ancho(s, 13) + 16, x0 = x + 160 - w / 2; llamita(x0 + 3, y, 1.5, t, 2); texto(s, x0 + 16, y, { tam: 13, color: '#ffc870' });
}

// ------------------------------------------------------------------ «Levántate»
let capa: HTMLCanvasElement | null = null;
/** La figura de luz de uno de los que vinieron: su reposo en una tira, ya teñido. */
interface Figura { cv: HTMLCanvasElement; n: number; w: number; h: number; ax: number; ay: number }
const figuras = new Map<string, Figura>();
function figuraDe(id: string): Figura | null {
  const ya = figuras.get(id); if (ya) return ya; const [dx, dy] = puestoDe(id, 3.5), n = vieneDe(id)!.npc, fs = framesMonstruo(NPCS[n]?.sprite ?? n, 'quieto', dirDe(-dx, -dy)); if (!fs.length) return null;
  const mas = (f: (q: Cuadro) => number) => Math.max(...fs.map(f)) + 2, ax = mas((q) => q.ax), ay = mas((q) => q.ay), w = ax + mas((q) => q.w - q.ax), h = ay + mas((q) => q.h - q.ay), cv = document.createElement('canvas'); cv.width = w * fs.length; cv.height = h;
  const c = cv.getContext('2d')!; c.imageSmoothingEnabled = false;
  for (let i = 0; i < fs.length; i++) {
    const q = fs[i], x = i * w + ax; for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) if (!dibujarTenido(c, q, x + a, ay + b, '#ffcf7a', 1)) return null; // (todavía no bajó: se vuelve a probar)
    dibujarTenido(c, q, x, ay, '#e8862c', 0.34); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.2; dibujarTenido(c, q, x, ay, '#ff9a3a', 1); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  const f = { cv, n: fs.length, w, h, ax, ay }; figuras.set(id, f); return f;
}
/** Se pintan al llegar al trono, una por cuadro: en el teléfono lo que no se ve se suelta a los segundos, y este momento no puede esperar a que vuelva a bajar. */
function alistarFiguras(j: Juego) {
  if (j.zona.id !== TRONO) { if (figuras.size) { for (const f of figuras.values()) f.cv.width = f.cv.height = 0; figuras.clear(); } return; }
  if (!finalPiedra(j).levanto && teLevantan(j.heroe.d)) presentes(j.heroe.d).some((id) => !figuras.has(id) && figuraDe(id));
}
/** El momento, sobre el mundo: todo se hunde menos el corro, los que vinieron están alrededor hechos de la luz de la fogata, y se le van adentro cuando se pone de pie. */
export function dibujarLevantate(j: Juego, tiempo: number) {
  alistarFiguras(j);
  const L = finalPiedra(j).levanta, h = j.heroe, falta = ((h as unknown as { intocable?: number }).intocable ?? 0) - j.t; if ((!L && falta <= 0) || h.muerto) return;
  const [px, py] = aPant(h.x, h.y), X = Math.round(px), Y = Math.round(py); ctx.save(); ctx.imageSmoothingEnabled = false;
  if (L) {
    const t = L.t, noche = suave(t / 0.2) * (1 - suave((t - 1.5) / 1.2)), a = suave((t - 0.06) / 0.34) * (1 - suave((t - 1.25) / 0.85));
    if (noche > 0.01) { ctx.save(); ctx.translate(X, Y - 26); ctx.scale(1, 0.72); const g = ctx.createRadialGradient(0, 0, 58, 0, 0, 250); g.addColorStop(0, 'rgba(10,4,3,0)'); g.addColorStop(0.42, `rgba(10,4,3,${(0.5 * noche).toFixed(3)})`); g.addColorStop(1, `rgba(5,2,3,${(0.9 * noche).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(-X - 8, (-Y + 18) / 0.72, MW + 16, MH / 0.72 + 40); ctx.restore(); }
    corroDeBrasas(X, Y, t);
    if (a > 0.01) {
      // (en un lienzo aparte, para que los de atrás no le caigan encima a él)
      const cw = 260, ch = 190, ox = 130, oy = 140; if (!capa) { capa = document.createElement('canvas'); capa.width = cw; capa.height = ch; } const c = capa.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cw, ch); c.imageSmoothingEnabled = false;
      const puesto = L.n.map((id) => { const [dx, dy] = puestoDe(id, 3.5); return { id, dx, dy }; }).sort((p, q) => p.dx + p.dy - q.dx - q.dy);
      for (const { id, dx, dy } of puesto) { const f = figuraDe(id); if (f) c.drawImage(f.cv, (Math.floor(tiempo * 5 + dx + 50) % f.n) * f.w, 0, f.w, f.h, ox + Math.round((dx - dy) * 16) - f.ax, oy + Math.round((dx + dy) * 8) - f.ay, f.w, f.h); }
      const q = (j as unknown as { cuadroHeroe?: Cuadro }).cuadroHeroe; c.globalCompositeOperation = 'destination-out'; if (q) for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 0]]) dibujarTenido(c, q, ox + x, oy + y, '#000', 1);
      ctx.globalAlpha = a * 0.92; ctx.drawImage(capa, X - ox, Y - oy); ctx.globalAlpha = 1;
    }
    motas(L.n, X, Y, t);
  }
  // lo que le queda sin que nada lo toque: un aro de brasas a sus pies que se va apagando
  if (falta > 0 && (!L || L.t > EN_PIE)) { const n = 28, k = cl(falta / INTOCABLE); for (let i = 0; i < n; i++) { if (i / n > k) break; const an = -Math.PI / 2 + (i / n) * 6.2832, b = azar(i + Math.floor(tiempo * 8)); ctx.globalAlpha = 0.55 + 0.45 * b; ctx.fillStyle = b > 0.7 ? '#fff0b8' : i % 2 ? '#ffb040' : '#e8701e'; ctx.fillRect(X + Math.round(Math.cos(an) * 19), Y + Math.round(Math.sin(an) * 9.5) - (b > 0.85 ? 1 : 0), 2, 1); } }
  ctx.restore();
}
/** El corro en el piso: se prende de a poco y, al levantarse, sale hacia afuera. */
function corroDeBrasas(X: number, Y: number, t: number) {
  const n = 96, prende = cl((t - 0.05) / 0.42), va = Math.max(0, t - EN_PIE), R = 66 + 190 * (1 - Math.exp(-va * 3.4)), a = va > 0 ? Math.max(0, 1 - va / 0.75) : 1; if (a <= 0) return;
  for (let i = 0; i < n; i++) { if (i / n > prende) break; const lado = i % 2 ? 1 : -1, an = Math.PI / 2 + lado * (Math.floor(i / 2) / (n / 2)) * Math.PI, b = azar(i * 3.3 + Math.floor(t * 14)), r = R + (azar(i * 7.7) - 0.5) * (4 + va * 26); ctx.globalAlpha = a * (0.45 + 0.55 * b); ctx.fillStyle = b > 0.75 ? '#fff0b8' : i % 3 ? '#ffa03a' : '#d8501a'; const s = b > 0.6 ? 2 : 1; ctx.fillRect(X + Math.round(Math.cos(an) * r), Y + Math.round(Math.sin(an) * r * 0.5) - Math.round(va > 0 ? 0 : b * 2), s + 1, s); }
  ctx.globalAlpha = 1;
}
/** Lo que cada uno le deja: motas que salen de su pecho y entran en el de él. */
function motas(n: string[], X: number, Y: number, t: number) {
  n.forEach((id, i) => { const [dx, dy] = puestoDe(id, 3.5), x0 = (dx - dy) * 16, y0 = (dx + dy) * 8 - 40; for (let k = 0; k < 14; k++) { const u = (t - EN_PIE - 0.12 - k * 0.045 - i * 0.03) / 0.6; if (u <= 0 || u >= 1) continue; const v = u * u * (3 - 2 * u), o = azar(i * 31 + k), x = x0 * (1 - v) + Math.sin(v * 3.14 + o * 6) * 7 * (1 - v), y = y0 * (1 - v) - 34 * v - Math.sin(v * 3.14) * (10 + 16 * o); ctx.globalAlpha = Math.min(1, u * 6); ctx.fillStyle = o > 0.6 ? '#fff0b8' : o > 0.25 ? '#ffb040' : '#ff7a24'; ctx.fillRect(X + Math.round(x), Y + Math.round(y), o > 0.5 ? 2 : 1, o > 0.5 ? 2 : 1); } });
  ctx.globalAlpha = 1;
}
/** Y lo que dicen, todos a la vez. */
export function textoLevantate(j: Juego) {
  const L = finalPiedra(j).levanta; if (!L) return; const t = L.t, a = suave((t - 0.22) / 0.24) * (1 - suave((t - 1.95) / 0.5)); if (a <= 0.01) return;
  // (en el teléfono, debajo de él y por encima de la Marca del HUD)
  const pt = (n: number) => n / Math.max(0.1, ESCALA), tam = E.tactil ? pt(34) : Math.round(H / 15), y = Math.round(E.tactil ? Math.min(H - ((window as unknown as { __marcaAlto?: number }).__marcaAlto ?? 0) - pt(16), aPantUI(j.heroe.x, j.heroe.y)[1] + 36 * ZM + pt(56)) : H * 0.74), tb = t > 0.22 && t < 0.56 ? Math.sin(t * 90) * 1.6 * (1 - (t - 0.22) / 0.34) * acc.temblor : 0;
  ctx.save(); ctx.globalAlpha = a; penumbra(W / 2 - tam * 4, y - tam * 1.9, tam * 8, tam * 2.5, 0.66); textoGotico(TT(LEVANTATE.quien), W / 2, y - tam * 1.05, tam * 0.42, { alin: 'center', tono: 'hueso' }); textoGotico(TT(LEVANTATE.dicho), W / 2 + tb, y, tam, { alin: 'center', tono: 'brasa' }); ctx.restore();
}
