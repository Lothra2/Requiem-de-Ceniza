// La fauna chica de cada mundo (23 dic 2026). Rick pide un juego pulido, y en el Páramo saltaba una rana verde de caricatura del tamaño del torso del héroe:
// era de la biblioteca genérica de efectos (también la baba, el ojo flotante, la medusa en tierra, el huevo, la mariposa gigante). Esto es lo que vive de
// verdad ahí, a la escala del mundo (el héroe mide unos 75 puntos, una mosca uno): moscas en los muertos, polillas en las llamas, la colonia de murciélagos
// que se descuelga del techo cuando pasas, escarabajos y arañitas que se abren a tu paso, sapos que se tiran al agua, culebras, cangrejos de costado y
// fuegos fatuos que se alejan de quien los sigue. Todo es dibujo: nada pega, estorba, suena fuerte ni se guarda. Los sitios salen de la semilla de la zona.
// `__sinFauna` la apaga, `__faunaVieja` vuelve a los bichos de la biblioteca.
import { E } from '../nucleo/lienzo';
import type { Juego } from '../juego/mundo';
import { ZONAS } from '../mundo/actos';
import { objetoMeta } from '../motor/assets';
import { aguaEn, ondaEn } from './suelo_vivo';
import { llamaDePie, remolinoEn } from './llamas';
import { mapita } from './mapitas';

const G = globalThis as any;
export const faunaNueva = () => !G.__faunaVieja && G.__modoAnim === 'b';
/** Lo de la biblioteca genérica que ya no va en el ambiente (render/pfx_mundo.ts lo saltea si la fauna nueva está puesta). */
export const DE_LIBRERIA = new Set(['fx_sapo', 'fx_serpiente', 'fx_murcielago', 'fx_cuervo', 'fx_espectro', 'fx_calavera_voladora', 'fx_medusa', 'fx_ojo_flotante', 'fx_fuego_fatuo', 'fx_llama_fatua', 'fx_baba', 'fx_polilla', 'fx_huevo_arana', 'fx_burbujas', 'fx_circulo_runas', 'fx_llamas_sombra', 'fx_nube_veneno', 'fx_tornado', 'fx_tornado_fuego', 'fx_gotera']);
type AP = (x: number, y: number) => [number, number];
export interface ItemF { prof: number; ax?: number; ay?: number; draw: () => void }
/** Las luces de los fuegos fatuos (casillas, altura, radio y fuerza): las lee render/luces.ts. */
export const lucesFauna: { id: string; x: number; y: number; z: number; r: number; k: number; c: [number, number, number] }[] = [];

const h2 = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const MUERTO = /cadaver|muerto|cuerpo_|cuerpos|empalad|ahorcad|desollad|calcinad|amortajad|bebido|fosa_comun|tumba_abierta|pila_|osario_fresco|mineros|carne|visceras|ahogado|desollado|despojo|carniz/, SIN_MOSCA = /arbol_muerto|carne_viva|muro|pared|puerta|flor|^arma_|pila_armas|linterna|calavera|huesos|craneos|agua|bautismal|casa|seco/;
const SIN_BICHO = /nieve|hielo|abismo|celestial|infierno|santuario|fortaleza/;

// ------------------------------------------------------------------ los dibujos, punto por punto
const MURCI = [
  ['d...............d', 'Xd.............dX', 'XXd...........dXX', 'lXXd...m.m...dXXl', '.lXXXd.XXX.dXXXl.', '..lXXXXhhhXXXXl..', '....lXXhhhXXl....', '......l.X.l......', '.................'],
  ['.................', '.......m.m.......', '..dddd.XXX.dddd..', 'dXXXXXXhhhXXXXXXd', 'XXXXXXXhhhXXXXXXX', 'Xl.lXl.XXX.lXl.lX', 'l...l..l.l..l...l', '.................', '.................'],
  ['.......m.m.......', '......dXXXd......', '....dXXhhhXXd....', '..dXXXXhhhXXXXd..', '.XXXXl.XXX.lXXXX.', 'XXXl...l.l...lXXX', 'XXl...........lXX', 'Xl.............lX', 'l...............l'],
];
const C_MURCI: Record<string, string> = { X: '#1d1517', h: '#3b2c2a', l: '#0c0809', d: '#574740', m: '#2c2021' }; // (silueta oscura con el canto apenas encendido: más claros salían rosados)
const SAPO = [['..oo..o..', '.ommmyoo.', 'ommlmmmmo', 'omlllmmmo', '.ommmmmo.', 'oo.oo.oo.'], ['.....oom.', '...ommyo.', '.oommllo.', 'oommmoo..', 'o..o.o...', 'o........']];
const C_SAPO: Record<string, string> = { o: '#1c200f', m: '#525c2c', l: '#8a9248', y: '#d0b048' };
const CANGREJO = [['X..o.o..X', 'XX.XXX.XX', '.XXXhXXX.', '..XhhXX..', '.o.o.o.o.'], ['X..o.o..X', 'XX.XXX.XX', '.XXXhXXX.', '..XhhXX..', 'o.o...o.o']];
const C_CANGREJO: Record<string, string> = { X: '#8a3c28', h: '#cc7248', o: '#34140e' };
const spr = (k: string, L: string[][], C: Record<string, string>, i: number, esp = false) => mapita(`fau_${k}_${i}`, L[i], (c) => C[c] ?? null, esp);

// ------------------------------------------------------------------ lo que hay en la zona
interface Bicho { k: 'sapo' | 'cangrejo'; x: number; y: number; t: number; lado: number; sx: number; sy: number; tx: number; ty: number; u: number; dur: number; oculto: number }
interface Culebra { x: number; y: number; a: number; cola: [number, number][]; t: number; v: number; sem: number }
interface Enjambre { x: number; y: number; susto: number; dx: number; dy: number; n: number; sem: number; vuelve: number }
interface Fatuo { x: number; y: number; ox: number; oy: number; k: number; apaga: number; sem: number; cola: [number, number, number][] }
let zona = '', muertos: { x: number; y: number; w: number }[] = [], llamas: { x: number; y: number; z: number }[] = [];
const bichos = new Map<number, Bicho | null>(), culebras = new Map<number, Culebra>(), enjambres = new Map<number, Enjambre>(), fatuos = new Map<number, Fatuo>(), colonias = new Map<number, { t: number; x: number; y: number; a: number }>();
const temaDe = (j: Juego): string => (ZONAS[j.zona.id] as any)?.tema ?? '';
const libre = (j: Juego, x: number, y: number) => { const z = j.zona, cx = Math.floor(x), cy = Math.floor(y); return cx >= 0 && cy >= 0 && cx < z.W && cy < z.H && !z.bloq[cy * z.W + cx] && !(z.hueco && z.hueco[cy * z.W + cx]); };
const llano = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

function armar(j: Juego) {
  const z = j.zona; zona = z.id + ':' + z.semilla; bichos.clear(); culebras.clear(); enjambres.clear(); fatuos.clear(); colonias.clear(); muertos = []; llamas = [];
  const frio = SIN_BICHO.test(temaDe(j));
  for (const o of z.objetos) {
    if (!frio && MUERTO.test(o.id) && !SIN_MOSCA.test(o.id)) muertos.push({ x: o.cx + 0.5, y: o.cy + 0.5, w: Math.max(o.hw, o.hh) });
    if (frio || !/vela|candel|antorcha|brasero|farol|linterna|lampara|fogata|hoguera/.test(o.id)) continue; const l = objetoMeta(o.id, o.v)?.luz as [number, any, number] | 0 | undefined; if (!l) continue;
    const c: number[] = Array.isArray(l[1]) ? l[1] : typeof l[1] === 'string' && /^#[0-9a-f]{6}$/i.test(l[1]) ? llano(l[1]) : [0, 0, 0]; if (c[0] > c[2] + 50 && l[2] > 6 && l[2] < 90) llamas.push({ x: o.cx + 0.5, y: o.cy + 0.5, z: l[2] }); // (solo la llama cálida: a la fría no se le arriman)
  }
}

// ------------------------------------------------------------------ cada uno
function moscas(ctx: CanvasRenderingContext2D, px: number, py: number, w: number, sem: number, t: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = h2(i + 1, sem), b = h2(sem, i + 7), q = h2(i * 3 + 2, sem * 1.7), posa = Math.sin(t * (0.3 + 0.25 * b) + a * 40) > 0.72; let x: number, y: number;
    if (posa) { x = px + (a - 0.5) * w * 18; y = py - 3 - q * 7; }
    else { const g = t * (2 + 2.6 * a) * (q > 0.5 ? 1 : -1) + b * 6.28, r = 4 + w * 4 * Math.abs(Math.sin(t * 0.9 + q * 6)), s = Math.floor(t * 20) + i * 13; x = px + Math.cos(g) * r * 1.5 + (h2(s, sem) - 0.5) * 4; y = py - 9 - 8 * q + Math.sin(g * 1.37) * r * 0.5 + (h2(sem, s) - 0.5) * 3; if ((s + i) & 1) { ctx.fillStyle = 'rgba(176,168,142,0.62)'; ctx.fillRect(Math.round(x) + (i & 1 ? 1 : -1), Math.round(y) - 1, 1, 1); } }
    ctx.fillStyle = '#0c0a08'; ctx.fillRect(Math.round(x), Math.round(y), posa ? 1 : 2, 1); // (el cuerpo oscuro y el ala que destella: solo oscuras no se veían de noche)
  }
}
function polillas(ctx: CanvasRenderingContext2D, px: number, py: number, sem: number, t: number) {
  const n = 1 + Math.floor(h2(sem, 5) * 2.6);
  for (let i = 0; i < n; i++) { const a = h2(i + 3, sem), b = h2(sem, i + 11), g = t * (2.4 + 1.6 * a) * (b > 0.5 ? 1 : -1) + a * 6.28, r = 8 + 13 * Math.abs(Math.sin(t * (0.7 + a) + b * 6)), x = Math.round(px + Math.cos(g) * r + Math.sin(t * 9 + i) * 1.5), y = Math.round(py + Math.sin(g * 1.21) * r * 0.62 + Math.cos(t * 11 + i * 2) * 1.5), ab = Math.sin(t * 34 + i * 2) > 0;
    ctx.fillStyle = '#4c4030'; ctx.fillRect(x, y, 1, 2); ctx.fillStyle = r < 13 ? '#ffe9b4' : '#c8b68c'; if (ab) { ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x + 1, y - 1, 2, 1); ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); } else { ctx.fillRect(x - 1, y - 1, 1, 2); ctx.fillRect(x + 1, y - 1, 1, 2); } }
}
/** La colonia: se descuelga del techo donde pasas, cruza la pantalla y se pierde en lo oscuro. */
function colonia(ctx: CanvasRenderingContext2D, aP: AP, c: { t: number; x: number; y: number; a: number }, sem: number): ItemF[] {
  const out: ItemF[] = [], n = (E.tactil ? 7 : 11) + Math.floor(h2(sem, 3) * 5);
  for (let i = 0; i < n; i++) {
    const p = h2(i + 1, sem), q = h2(sem, i + 5), s = h2(i * 2 + 1, sem * 3), t = c.t - p * 0.55, D = 2.1 + q * 0.6; if (t < 0 || t > D) continue;
    const an = c.a + (q - 0.5) * 2.1, v = 5.2 + 3.4 * s, x = c.x + (p - 0.5) * 2 + Math.cos(an) * v * t + Math.sin(t * (5 + 4 * p) + q * 6) * 0.35, y = c.y + (s - 0.5) * 2 + Math.sin(an) * v * t + Math.cos(t * (4 + 5 * q) + p * 6) * 0.35, baja = Math.sin(Math.PI * Math.min(1, t / 1.5)), z = 118 + 24 * s - (72 + 20 * q) * baja + 46 * Math.max(0, t - 1.2) ** 1.4 + Math.sin(t * 13 + p * 9) * 3.5;
    out.push({ prof: x + y + 7, draw: () => { const [px, py] = aP(x, y), al = Math.min(1, t / 0.18, (D - t) / 0.4), f = Math.floor(t * 17 + p * 4) & 3, im = spr('murci', MURCI, C_MURCI, f === 3 ? 1 : f), ga = ctx.globalAlpha, X = Math.round(px), Y = Math.round(py - z);
      ctx.globalAlpha = ga * al * 0.22 * Math.max(0.15, 1 - z / 130); ctx.fillStyle = '#000'; ctx.fillRect(X - 3, Math.round(py), 6, 2); ctx.globalAlpha = ga * al; ctx.drawImage(im, X - 8, Y - 4); ctx.globalAlpha = ga; } });
  }
  return out;
}
function bicho(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, b: Bicho, dt: number): ItemF | null {
  const h = j.heroe; if (b.oculto > 0) { b.oculto -= dt; return null; } const sapo = b.k === 'sapo', d = Math.hypot(b.x - h.x, b.y - h.y), huye = d < (sapo ? 2.6 : 3.2) && !h.muerto; b.t -= dt;
  if (b.u >= 1 && (b.t <= 0 || huye)) { // un salto (el sapo) o una carrera de costado (el cangrejo)
    const a = huye ? Math.atan2(b.y - h.y, b.x - h.x) + (Math.random() - 0.5) * 0.9 : Math.random() * 6.28, l = sapo ? (huye ? 1.5 : 0.5 + Math.random() * 0.4) : huye ? 1.8 : 0.5 + Math.random(), tx = b.x + Math.cos(a) * l, ty = b.y + Math.sin(a) * l, agua = aguaEn(tx, ty);
    if ((libre(j, tx, ty) || agua) && (huye || !agua)) { b.sx = b.x; b.sy = b.y; b.tx = tx; b.ty = ty; b.u = 0; b.dur = sapo ? 0.34 : l / (huye ? 4.6 : 1.7); b.lado = tx - ty < b.x - b.y ? -1 : 1; } b.t = huye ? 0.12 : 1.6 + Math.random() * 4.5; }
  let z = 0; if (b.u < 1) { b.u = Math.min(1, b.u + dt / b.dur); b.x = b.sx + (b.tx - b.sx) * b.u; b.y = b.sy + (b.ty - b.sy) * b.u; if (sapo) z = Math.sin(b.u * Math.PI) * 9; if (b.u >= 1 && aguaEn(b.x, b.y)) { ondaEn(b.x, b.y, 1.1); b.oculto = 22 + Math.random() * 20; return null; } }
  const mueve = b.u < 1, im = sapo ? spr('sapo', SAPO, C_SAPO, mueve ? 1 : 0, b.lado < 0) : spr('cangrejo', CANGREJO, C_CANGREJO, mueve && Math.floor(b.u * b.dur * 16) & 1 ? 1 : 0);
  return { prof: b.x + b.y, ax: b.x, ay: b.y, draw: () => { const [px, py] = aP(b.x, b.y), X = Math.round(px), Y = Math.round(py); ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(X - 4, Y, 8, 1); ctx.drawImage(im, X - 4, Math.round(Y - z) - (sapo ? 6 : 5) + 1); } };
}
function culebra(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, c: Culebra, dt: number, selva: boolean): ItemF {
  const h = j.heroe, d = Math.hypot(c.x - h.x, c.y - h.y), huye = d < 3 && !h.muerto; c.t -= dt; if (huye) { const m = Math.atan2(c.y - h.y, c.x - h.x); let q = m - c.a; q = ((q + 9.42478) % 6.28319) - 3.14159; c.a += q * Math.min(1, dt * 5); c.v = 2.7; c.t = 0.6; } else if (c.t <= 0) { c.v = Math.random() < 0.4 ? 0 : 0.8; c.a += (Math.random() - 0.5) * 1.6; c.t = 1.5 + Math.random() * 3; }
  const sem = c.sem, on = Math.sin(j.t * (huye ? 13 : 7) + sem) * 0.85, nx = c.x + Math.cos(c.a + on) * c.v * dt, ny = c.y + Math.sin(c.a + on) * c.v * dt; if (libre(j, nx, ny)) { c.x = nx; c.y = ny; } else c.a += 1.9;
  const u = c.cola[0]; if (!u || Math.hypot(c.x - u[0], c.y - u[1]) > 0.045) { c.cola.unshift([c.x, c.y]); if (c.cola.length > 24) c.cola.length = 24; }
  const [o, m, l] = selva ? ['#10160a', '#34461e', '#6a7a34'] : ['#2c1e10', '#7a5c34', '#b0905a'];
  return { prof: c.x + c.y - 0.3, ax: c.x, ay: c.y, draw: () => {
    const P = c.cola.map(([x, y]) => { const [a, b] = aP(x, y); return [Math.round(a), Math.round(b)]; }); ctx.fillStyle = 'rgba(0,0,0,0.28)'; for (const [a, b] of P) ctx.fillRect(a - 1, b + 1, 2, 1);
    for (let i = P.length - 1; i >= 0; i--) { const [a, b] = P[i], g = i > P.length - 6 ? 1 : 2; ctx.fillStyle = o; ctx.fillRect(a - 1, b, g + 1, 1); ctx.fillStyle = (i + 1) % 4 < 2 ? m : l; ctx.fillRect(a - 1, b - 1, g, 1); }
    const [a, b] = P[0] ?? [0, 0], s = Math.cos(c.a) - Math.sin(c.a) < 0 ? -1 : 1; ctx.fillStyle = m; ctx.fillRect(a - 1, b - 2, 3, 2); ctx.fillStyle = l; ctx.fillRect(a, b - 2, 1, 1); if (Math.sin(j.t * 5 + sem) > 0.55) { ctx.fillStyle = '#a02a20'; ctx.fillRect(a + (s > 0 ? 2 : -3), b - 1, 2, 1); } } };
}
function enjambre(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, e: Enjambre, dt: number, arana: boolean): ItemF | null {
  const h = j.heroe, d = Math.hypot(e.x - h.x, e.y - h.y); if (e.vuelve > 0) { e.vuelve -= dt; if (e.vuelve <= 0) e.susto = 0; return null; }
  if (e.susto > 0) { e.susto += dt; if (e.susto > 2) { e.vuelve = 35; return null; } } else if (d < 2.6 && !h.muerto) { e.susto = 0.001; e.dx = e.x - h.x; e.dy = e.y - h.y; }
  const s = e.susto, abre = s > 0 ? 1 - Math.exp(-s * 2.6) : 0;
  return { prof: e.x + e.y - 0.6, draw: () => { const [cx, cy] = aP(e.x, e.y), ga = ctx.globalAlpha, al = s > 0 ? Math.max(0, Math.min(1, (2 - s) / 0.7)) : 1, t = j.t; if (al <= 0) return; ctx.globalAlpha = ga * al;
    for (let i = 0; i < e.n; i++) { const p = h2(i + 1, e.sem), q = h2(e.sem, i + 3), g = p * 6.28 + t * 0.12 * (q - 0.5), r = 5 + q * 16, va = Math.sin(t * (0.6 + p) + q * 20) * 3, fu = Math.atan2(e.dx + e.dy + Math.sin(g) * 1.6, (e.dx - e.dy) + Math.cos(g) * 2.4), L = abre * (70 + 50 * p), X = Math.round(cx + Math.cos(g) * (r + va) * 1.3 + Math.cos(fu) * L), Y = Math.round(cy + Math.sin(g) * (r + va) * 0.62 + Math.sin(fu) * L * 0.55), pata = Math.sin(t * (s > 0 ? 40 : 12) + i) > 0;
      if (arana) { ctx.fillStyle = '#080506'; ctx.fillRect(X, Y, 2, 1); ctx.fillRect(X - (pata ? 1 : 2), Y - 1, 1, 1); ctx.fillRect(X + (pata ? 3 : 2), Y - 1, 1, 1); ctx.fillRect(X - (pata ? 2 : 1), Y + 1, 1, 1); ctx.fillRect(X + (pata ? 2 : 3), Y + 1, 1, 1); ctx.fillStyle = '#4a3a34'; ctx.fillRect(X, Y - 1, 1, 1); }
      else { ctx.fillStyle = '#0a090d'; ctx.fillRect(X - 1, Y - 1, 3, 2); ctx.fillStyle = pata ? '#0a090d' : '#1c1810'; ctx.fillRect(X - 2, Y, 1, 1); ctx.fillRect(X + 2, Y - 1, 1, 1); ctx.fillStyle = Math.sin(t * 2 + i * 1.7) > 0.3 ? '#3f8f86' : '#28504c'; ctx.fillRect(X, Y - 1, 1, 1); } }
    ctx.globalAlpha = ga; } };
}
function fatuo(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, f: Fatuo, dt: number, key: number): ItemF | null {
  const h = j.heroe, t = j.t, bx = f.x + Math.sin(t * 0.31 + f.sem) * 1.6, by = f.y + Math.cos(t * 0.23 + f.sem * 2) * 1.6, dx = bx + f.ox - h.x, dy = by + f.oy - h.y, d = Math.hypot(dx, dy) || 1;
  if (d < 5 && !h.muerto) { const e = (5 - d) * 0.9 * dt; f.ox += (dx / d) * e; f.oy += (dy / d) * e; } else { f.ox *= 1 - 0.12 * dt; f.oy *= 1 - 0.12 * dt; }
  if (d < 1.7) f.apaga = 5; f.apaga = Math.max(0, f.apaga - dt); const meta = f.apaga > 0 ? 0 : 0.72 + 0.28 * Math.sin(t * 2.3 + f.sem * 3); f.k += (meta - f.k) * Math.min(1, dt * (f.apaga > 0 ? 9 : 1.4)); if (f.k < 0.03) return null;
  const x = bx + f.ox, y = by + f.oy, z = 17 + 5 * Math.sin(t * 1.4 + f.sem); f.cola.unshift([x, y, z]); if (f.cola.length > 26) f.cola.length = 26; lucesFauna.push({ id: 'fat' + key, x, y, z: z + 6, r: 84, k: 0.5 * f.k, c: [150, 240, 190] });
  return { prof: x + y, ax: x, ay: y, draw: () => { const [px, py] = aP(x, y), ga = ctx.globalAlpha; llamaDePie(ctx, 'animas', px, py - z + 3, 8, t + f.sem, Math.floor(f.sem) & 3, 1, 0.9 * f.k); for (let i = -4; i <= 4; i++) { const w = Math.round(Math.sqrt(17 - i * i)), Y = Math.round(py - z) + i, X = Math.round(px); ctx.globalAlpha = ga * f.k * 0.95; ctx.fillStyle = i > 2 ? '#3f9c84' : i < -2 ? '#c8ffe8' : '#86e6c4'; ctx.fillRect(X - w, Y, w * 2 + 1, 1); if (Math.abs(i) < 3) { ctx.fillStyle = '#eafff6'; ctx.fillRect(X - w + 2, Y, w * 2 - 3, 1); } } // (la llama de pie quedaba cortada a regla por abajo: nace de una bola de luz)
    for (let i = 5; i < f.cola.length; i += 5) { const [qx, qy] = aP(f.cola[i][0], f.cola[i][1]); ctx.globalAlpha = ga * f.k * (1 - i / 28) * 0.7; ctx.fillStyle = i < 12 ? '#c8ffdc' : '#58b088'; ctx.fillRect(Math.round(qx + Math.sin(t * 6 + i) * 1.5), Math.round(qy - f.cola[i][2] - i * 0.12), 1, 1); } ctx.globalAlpha = ga; } };
}

/** Los remolinos de la llanura: cruzan un trecho y se deshacen. Arena en las Dunas, ceniza y brasa en el acto 5, nieve en los Picos. Eran el embudo del fluido, translúcido y del tamaño de una
 *  casa: tapaba la pelea y se leía como un poder. Ahora (24 dic 2026) es lo que el viento levanta: motas que giran subiendo, rayas cortas donde van rápido y la falda que barre el piso.
 *  `__remolinoFluido` vuelve al embudo. */
interface Rem { x: number; y: number; vx: number; vy: number; t: number; d: number; el: string; s: number; alto: number }
const rems: Rem[] = [], TONO_REM: Record<string, [string, string, string]> = { nieve: ['#f2f7fb', '#c6d6e2', '#8fa4b6'], arena: ['#f0d8a6', '#c9a468', '#8a6a3c'], ceniza: ['#cfc8c2', '#948b86', '#5a5250'] };
function dibRemolino(ctx: CanvasRenderingContext2D, q: Rem, px: number, py: number) {
  const u0 = q.t / q.d, vive = Math.min(1, u0 * 4) * Math.min(1, (1 - u0) * 3); if (vive < 0.03) return; const t = q.t, T = TONO_REM[q.el], sem = q.s, alto = q.alto * (0.5 + 0.5 * vive), n = E.tactil ? 44 : 74, a0 = ctx.globalAlpha;
  const eje = (h: number) => Math.sin(t * 1.3 + h * 0.045 + sem) * (2 + h * 0.13) + h * 0.10;
  ctx.fillStyle = T[2]; for (let i = 0; i < 18; i++) { const f = h2(i, sem) + t * (0.5 + h2(i, 7) * 0.4), u = f - Math.floor(f), an = i * 2.4 + t * 5.5, r = 5 + u * 17; ctx.globalAlpha = a0 * vive * 0.42 * (1 - u); ctx.fillRect(Math.round(px + Math.cos(an) * r) - 2, Math.round(py + Math.sin(an) * r * 0.42), 5, 1); }
  for (let i = 0; i < n; i++) {
    const v = 0.16 + h2(i * 3, sem) * 0.24, f = h2(i + 31, sem) + t * v, u = f - Math.floor(f), h = u * alto, r = 2.5 + h * 0.20 + h2(i, 5) * (3 + h * 0.10), an = i * 1.7 + t * (8.5 - h * 0.055), s = Math.sin(an), al = Math.min(1, u * 7) * Math.min(1, (1 - u) * 2.6) * vive * (s > 0 ? 0.85 : 0.45);
    const x = Math.round(px + eje(h) + Math.cos(an) * r), y = Math.round(py - h + s * r * 0.40), la = Math.round(1 + Math.abs(s) * Math.min(5, r * 0.32) * (h2(i, 13) > 0.45 ? 1 : 0)); ctx.globalAlpha = a0 * al * (la > 2 ? 0.55 : 1);
    ctx.fillStyle = q.el === 'ceniza' && h2(i, 41) > 0.86 ? '#ff8a3a' : T[h2(i, 17) > 0.62 ? 0 : 1]; ctx.fillRect(x - (la >> 1), y, la, 1); if (h2(i, 23) > 0.8) ctx.fillRect(x, y - 1, 1, 1);
  }
  ctx.globalAlpha = a0;
}
let tRemolino = 5, zonaRem = '';
function remolinos(j: Juego, dt: number) {
  const id = j.zona.id, el = /^a2_(dunas|oasis|ruinas)/.test(id) && j.zona.tipo === 'exterior' ? 'arena' : id === 'a5_llanuras' ? 'ceniza' : id === 'a4_picos' ? 'nieve' : null; const ya = G.__remolinoYa; if (!el || ((tRemolino -= dt) > 0 && !ya)) return; G.__remolinoYa = 0; tRemolino = (E.tactil ? 11 : 7) + Math.random() * 9;
  const h = j.heroe; for (let k = 0; k < 14; k++) { const a = Math.random() * 6.28, d = ya ? 4 : 6 + Math.random() * 7, x = h.x + Math.cos(a) * d, y = h.y + Math.sin(a) * d; if (!libre(j, x, y) || !libre(j, x + 1, y + 1)) continue; const v = 0.7 + Math.random() * 0.7, b = Math.random() * 6.28; if (G.__remolinoFluido) remolinoEn(x, y, 22 + Math.random() * 22, 4 + Math.random() * 2.5, el, { alfa: 0.62, vx: Math.cos(b) * v, vy: Math.sin(b) * v }); else rems.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, t: 0, d: 5 + Math.random() * 4, el, s: Math.random() * 50, alto: 44 + Math.random() * 30 }); return; }
}
/** Una gota del techo: cae, salpica y deja su anillo si había agua. `r` es el dado de la baldosa. */
function gotera(ctx: CanvasRenderingContext2D, aP: AP, x: number, y: number, r: number, t: number): ItemF | null {
  const per = 1.6 + r * 60 % 3.2, c = (t + r * 700) % per, cae = 0.42; if (c > cae + 0.26) return null; const n = Math.floor((t + r * 700) / per);
  if (c >= cae && c < cae + 0.05) ondaEn(x, y, 0.7);
  return { prof: x + y + 0.02, ax: x, ay: y, draw: () => { const [px, py] = aP(x, y), X = Math.round(px), Y = Math.round(py); if (c < cae) { const u = c / cae, z = 118 * (1 - u * u); ctx.fillStyle = 'rgba(150,178,196,0.75)'; ctx.fillRect(X, Math.round(Y - z) - 3, 1, 2 + Math.round(u * 3)); ctx.fillStyle = 'rgba(226,240,248,0.9)'; ctx.fillRect(X, Math.round(Y - z), 1, 1); }
    else { const u = (c - cae) / 0.26; for (let i = 0; i < 5; i++) { const a = h2(i, n) * 6.28, v = 3 + 5 * h2(n, i); ctx.fillStyle = i & 1 ? 'rgba(214,232,242,0.9)' : 'rgba(140,168,188,0.8)'; ctx.fillRect(Math.round(X + Math.cos(a) * v * u), Math.round(Y + Math.sin(a) * v * u * 0.5 - Math.sin(u * Math.PI) * (4 + 4 * h2(i, n + 9))), 1, 1); } } } };
}
/** Lo que vuela por encima de la luz (lo llama ambiente.ts con el aire): la colonia de murciélagos, que viene del techo hacia la cámara. */
export function faunaAire(ctx: CanvasRenderingContext2D, aP: AP) { if (G.__sinFauna || !faunaNueva()) return; for (const [k, c] of colonias) if (c.t < 3.4) for (const q of colonia(ctx, aP, c, k)) q.draw(); }

/** Todo lo que vive en lo que se ve, con su profundidad: entra en el orden del mundo (lo tapa lo que tiene delante). */
export function itemsFauna(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, W: number, H: number, t: number, dt: number): ItemF[] {
  lucesFauna.length = 0; if (G.__sinFauna || !faunaNueva()) return []; const z = j.zona; if (zona !== z.id + ':' + z.semilla) armar(j);
  const t0 = G.__medirFauna ? performance.now() : 0, out: ItemF[] = [], h = j.heroe, tac = E.tactil, d2 = Math.min(dt, 0.05), ve = (px: number, py: number, m = 20) => px > -m && py > -m && px < W + m && py < H + m;
  for (const [k, c] of colonias) { c.t += dt; if (c.t > 80 && Math.hypot(c.x - h.x, c.y - h.y) > 18) colonias.delete(k); }
  remolinos(j, dt); if (h.d === undefined || zonaRem !== zona) { rems.length = 0; zonaRem = zona; }
  for (let i = rems.length - 1; i >= 0; i--) { const q = rems[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > q.d) { rems.splice(i, 1); continue; } const [px, py] = aP(q.x, q.y); if (ve(px, py, 90)) out.push({ prof: q.x + q.y, draw: () => dibRemolino(ctx, q, px, py) }); }
  // los muertos con sus moscas (también los que acaban de caer, a los tres segundos) y las llamas con sus polillas: los más cercanos
  let nm = tac ? 4 : 9; for (const o of muertos) { if (nm <= 0) break; if (Math.abs(o.x - h.x) + Math.abs(o.y - h.y) > 26) continue; const [px, py] = aP(o.x, o.y); if (!ve(px, py)) continue; nm--; const s = o.x * 3.1 + o.y * 7.7; out.push({ prof: o.x + o.y + o.w / 2 + 0.2, draw: () => moscas(ctx, px, py, Math.min(3, o.w), s, t, tac ? 4 : 5 + Math.floor(h2(s, 1) * 4)) }); }
  const tema = temaDe(j); if (!SIN_BICHO.test(tema)) for (const m of j.monstruos) { if (nm <= 0) break; if (!m.muerto || ((m as any).tMuerto ?? 0) < 3 || (m as any).revienta !== undefined || /hueso|esquel|espect|apareci|golem|gargola/.test(m.def.sprite)) continue; const [px, py] = aP(m.x, m.y); if (!ve(px, py)) continue; nm--; out.push({ prof: m.x + m.y + 0.6, draw: () => moscas(ctx, px, py, 1, m.id, t, 3) }); }
  let nl = tac ? 3 : 6; for (const o of llamas) { if (nl <= 0) break; if (Math.abs(o.x - h.x) + Math.abs(o.y - h.y) > 24) continue; const [px, py] = aP(o.x, o.y); if (!ve(px, py, 10)) continue; nl--; out.push({ prof: o.x + o.y + 0.4, draw: () => polillas(ctx, px, py - o.z, o.x + o.y * 5, t) }); }
  // lo que tiene su sitio: un dado fijo por baldosa
  const sub = z.tipo === 'mazmorra', id = z.id, bx0 = Math.max(0, Math.floor((h.x - 17) / 5)), bx1 = Math.min(z.tw - 1, Math.floor((h.x + 17) / 5)), by0 = Math.max(0, Math.floor((h.y - 17) / 5)), by1 = Math.min(z.th - 1, Math.floor((h.y + 17) / 5));
  const conMurci = sub && /cueva|mina|cripta|catacumbas|tumba/.test(tema) && !SIN_BICHO.test(tema), conSapo = /paramo|selva|cementerio/.test(tema) && !sub, conCangrejo = !sub && /ahogada/.test(tema), conCulebra = /desierto|selva|templo/.test(tema), arana = /guarida|nido/.test(id), conEnjambre = arana || /tumba/.test(tema) || /escarabajo/.test(id), conFatuo = /a1_cementerio|a3_pantano|a6_criptas|a1_cripta/.test(id);
  const conGota = sub && /cueva|mina|cripta|catacumbas|ahogada/.test(tema);
  if (!(conMurci || conSapo || conCangrejo || conCulebra || conEnjambre || conFatuo || conGota)) return out;
  const sz = z.semilla % 997; let nc = 0, nf = 0;
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
    if (!z.pisos[by * z.tw + bx]) continue; const key = by * z.tw + bx, r = h2(bx * 1.31 + sz, by * 2.17), cx = bx * 5 + 1 + h2(bx, by * 3 + sz) * 3, cy = by * 5 + 1 + h2(bx * 3 + sz, by) * 3;
    if (conMurci && r < 0.05 && !colonias.has(key) && !h.muerto && h.acc !== 'quieto' && Math.hypot(cx - h.x, cy - h.y) < 4.2) colonias.set(key, { t: 0, x: cx, y: cy, a: Math.atan2(cy - h.y, cx - h.x) + (h2(key, 9) - 0.5) });
    if (conGota && r > 0.62 && r < (/ahogada/.test(tema) ? 0.74 : 0.67)) { const q = gotera(ctx, aP, cx, cy, r, t); if (q) out.push(q); }
    if (conEnjambre && r > 0.9) { let e = enjambres.get(key); if (!e && libre(j, cx, cy)) enjambres.set(key, (e = { x: cx, y: cy, susto: 0, dx: 0, dy: 0, n: (tac ? 7 : 11) + Math.floor(h2(key, 2) * 6), sem: key * 0.37, vuelve: 0 })); if (e) { const q = enjambre(ctx, j, aP, e, d2, arana); if (q) out.push(q); } }
    if ((conSapo || conCangrejo) && r > 0.72 && r < 0.9) { let b = bichos.get(key); if (b === undefined && Math.hypot(cx - h.x, cy - h.y) < 13) { // (el agua se sabe recién cuando el piso está pintado: se mira cerca)
        let orilla = false; for (let i = 0; i < 8 && !orilla; i++) orilla = aguaEn(cx + Math.cos(i * 0.785) * 1.8, cy + Math.sin(i * 0.785) * 1.8); b = libre(j, cx, cy) && !aguaEn(cx, cy) && (orilla || (conCangrejo && r > 0.84)) ? { k: conCangrejo ? 'cangrejo' : 'sapo', x: cx, y: cy, t: 1 + r * 3, lado: 1, sx: cx, sy: cy, tx: cx, ty: cy, u: 1, dur: 1, oculto: 0 } : null; bichos.set(key, b); }
      if (b) { const q = bicho(ctx, j, aP, b, d2); if (q) out.push(q); } }
    if (conCulebra && r > 0.55 && r < 0.6 && nc < 3) { let c = culebras.get(key); if (!c && libre(j, cx, cy)) culebras.set(key, (c = { x: cx, y: cy, a: h2(key, 4) * 6.28, cola: [], t: 1, v: 0.8, sem: key })); if (c) { nc++; out.push(culebra(ctx, j, aP, c, d2, /selva|templo/.test(tema))); } }
    if (conFatuo && r > 0.3 && r < 0.36 && nf < (tac ? 2 : 4)) { let f = fatuos.get(key); if (!f && libre(j, cx, cy)) fatuos.set(key, (f = { x: cx, y: cy, ox: 0, oy: 0, k: 0, apaga: 0, sem: h2(key, 6) * 20, cola: [] })); if (f) { nf++; const q = fatuo(ctx, j, aP, f, d2, key); if (q) out.push(q); } }
  }
  if (G.__medirFauna) G.__faunaMs = (G.__faunaMs ?? 0) * 0.95 + (performance.now() - t0) * 0.05;
  G.__fauna = { muertos: muertos.length, llamas: llamas.length, bichos: [...bichos.values()].filter(Boolean).length, culebras: culebras.size, enjambres: enjambres.size, fatuos: fatuos.size, colonias: [...colonias.values()].filter((c) => c.t < 3.4).length, items: out.length };
  return out;
}
/** (pruebas) Suelta la colonia más cercana ahora: `__murcielagosYa()`. */
G.__murcielagosYa = () => { const j = G.__juego?.(); if (!j) return; colonias.set(1e7 + Math.floor(Math.random() * 1e6), { t: 0, x: j.heroe.x - 2, y: j.heroe.y - 2, a: 0.4 }); };
/** (pruebas, t4620) Dónde está cada cosa. */
G.__faunaPos = () => ({ zona, muertos: muertos.map((m) => [m.x, m.y]), llamas: llamas.map((m) => [m.x, m.y, m.z]), bichos: [...bichos.values()].filter((b) => b && b.oculto <= 0).map((b) => [b!.x, b!.y, b!.k]), culebras: [...culebras.values()].map((c) => [c.x, c.y]), enjambres: [...enjambres.values()].map((e) => [e.x, e.y]), fatuos: [...fatuos.values()].map((f) => [f.x + f.ox, f.y + f.oy, f.k]) });
