// Los números de daño: cifras de pixel con canto negro (el mismo grano del HUD), no texto liso del navegador.
//   - saltan del golpe con un brinco corto y se abren hacia un costado, cada uno por su lado, así no se enciman;
//   - el crítico nace más grande, se asienta y lleva doble canto y un destello;
//   - los golpes menores de una racha van chicos; lo que recibe el héroe, en rojo y hacia abajo;
//   - los letreros (falla, Bloqueo, ¡Remate!) usan la letra de los títulos con el mismo canto.
import type { Numero } from '../juego/mundo';
import { hudPintado } from '../ui/hud_piezas';
import { lienzoForjado } from '../ui/letra_forjada';
import { numerosVivos, numeroVivo, numeroRecibido, letreroVivo, cajaNumero, marcoDe } from './numeros_vivos';

const CIFRA: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'], '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'], '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
};
const cache = new Map<string, HTMLCanvasElement>();
const aclarar = (hex: string, k: number) => { const n = parseInt(hex.slice(1, 7), 16), f = (v: number) => Math.round(v + (255 - v) * k); return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
/** El número ya pintado: cifras con luz arriba, su color abajo y canto negro (doble si es crítico). */
function sello(txt: string, color: string, critico: boolean): HTMLCanvasElement {
  const k = `${txt}|${color}|${critico ? 1 : 0}`; let c = cache.get(k); if (c) return c;
  if (cache.size > 400) cache.clear();
  const m = critico ? 2 : 1, w = txt.length * 6 - 1 + m * 2, h = 7 + m * 2;
  c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!;
  const puntos: [number, number, number][] = [];
  [...txt].forEach((ch, i) => { const g = CIFRA[ch]; if (!g) return; for (let y = 0; y < 7; y++) for (let q = 0; q < 5; q++) if (g[y][q] === '1') puntos.push([m + i * 6 + q, m + y, y]); });
  if (critico) { x.fillStyle = '#5a0a00'; for (const [px, py] of puntos) x.fillRect(px - 2, py - 2, 5, 5); }
  x.fillStyle = '#000'; for (const [px, py] of puntos) x.fillRect(px - 1, py - 1, 3, 3);
  const claro = aclarar(color, 0.55);
  for (const [px, py, fila] of puntos) { x.fillStyle = fila < 3 ? claro : color; x.fillRect(px, py, 1, 1); }
  cache.set(k, c); return c;
}
// (23 dic 2026) Las cifras forjadas: el mismo hierro del HUD pintado en vez de bloques de pixel. Lo físico en hueso, lo elemental en su color, el crítico al rojo con su
// halo. Se arman a los puntos del aparato (afiladas a cualquier vista). `__numerosPixel` vuelve a las de bloques.
const TONO: Record<string, 'hueso' | 'sangre'> = { '#ffffff': 'hueso', '#ff4040': 'sangre' }, conForja = () => hudPintado() && !(window as any).__numerosPixel;
function forjado(txt: string, color: string, alto: number, critico: boolean): HTMLCanvasElement { const h = color.slice(0, 7).toLowerCase(), n = parseInt(h.slice(1), 16), t = critico && h === '#ffffff' ? 'brasa' : TONO[h] ?? ([(n >> 16) & 255, (n >> 8) & 255, n & 255] as [number, number, number]); return lienzoForjado(txt, t as any, 'grande', Math.max(0.5, Math.round(alto / 11 * 4) / 4)).c; }
const azar = new WeakMap<object, number>();
const lado = (n: object) => { let v = azar.get(n); if (v === undefined) { v = Math.random() * 2 - 1; azar.set(n, v); } return v; };

/** Dibuja los números del cuadro. `aPant` lleva del mundo a la pantalla; `fuente` es la letra de los títulos. */
export function dibujarNumeros(ctx: CanvasRenderingContext2D, numeros: Numero[], aPant: (x: number, y: number) => [number, number], fuente: string, heroe?: { x: number; y: number; escala?: number; muerto?: boolean }) {
  if (numerosVivos()) { dibujarVivos(ctx, numeros, aPant, heroe); return; }
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.textAlign = 'center';
  const puestos: [number, number, number, number][] = [];
  const viejo = (window as any).__numerosHeroeViejo;
  if (!viejo) fundirHeroe(numeros);
  // (la caja del cuerpo del héroe en pantalla: los números de los que le pegan pegados a él no se pintan encima de su cuerpo)
  let caja: [number, number, number, number] | null = null;
  if (!viejo && heroe && !heroe.muerto) { const [hx, hy] = aPant(heroe.x, heroe.y), e = heroe.escala ?? 1; caja = [hx - 17 * e, hy - 92 * e, 34 * e, 92 * e]; puestos.push(caja); }
  let nNum = 0;
  for (const n of numeros) {
    if (!viejo && esDelHeroe(n)) { numeroHeroe(ctx, n, aPant); continue; }
    const [px, py] = aPant(n.x, n.y), t = n.t, vida = 1.1;
    const alfa = t > 0.78 ? Math.max(0, (vida - t) / (vida - 0.78)) : 1;
    const s = lado(n), abre = 1 - Math.exp(-4.5 * t), brinco = Math.sin(Math.min(1, t / 0.3) * Math.PI) * (n.grande ? 9 : 6);
    const x = px + s * (n.grande ? 20 : 15) * abre; let y = py - n.z - brinco;
    ctx.globalAlpha = alfa * (n.chico ? 0.85 : 1);
    if (/^[0-9+\-]+$/.test(n.txt)) {
      const fo = conForja(), esc = fo ? ctx.getTransform().a : 1, c = fo ? forjado(n.txt, n.color.length >= 7 ? n.color : '#ffffff', (n.grande ? 19 : n.menor ? 9.5 : 13) * esc, !!n.grande) : sello(n.txt, n.color.length >= 7 ? n.color.slice(0, 7) : '#ffffff', !!n.grande);
      // tamaños enteros: el crítico nace a 4 y se asienta en 3, el normal va a 2 y el menor de una racha a 1 (con canto igual se lee)
      const k = fo ? (n.grande && t < 0.09 ? 1.28 : 1) / esc : n.grande ? (t < 0.09 ? 4 : 3) : n.menor ? 1.5 : 2, w = Math.round(c.width * k), h = Math.round(c.height * k);
      // que no se encimen: si este cae sobre uno ya puesto en el cuadro, sube un renglón (hasta cuatro)
      let x0 = Math.round(x - w / 2), y0 = Math.round(y - h);
      const pisa = (xa: number, ya: number) => puestos.some((q) => xa < q[0] + q[2] + 2 && xa + w + 2 > q[0] && ya < q[1] + q[3] + 1 && ya + h + 1 > q[1]);
      if (viejo || !caja) { for (let v = 0; v < 4 && pisa(x0, y0); v++) y0 -= h + 2; }
      else {
        // (antes subía de renglón en renglón hasta cuatro: con una pelea pegada al héroe la columna de cifras le tapaba la cabeza.
        //  Ahora prueba a los lados antes de subir, nunca encima del cuerpo del héroe, y con más de ocho a la vez los golpes menores
        //  se callan: el crítico y el que mata se leen igual. `__numerosHeroeViejo` vuelve a lo de antes)
        if (pisa(x0, y0)) {
          const s0 = s >= 0 ? 1 : -1, cand: [number, number][] = [];
          for (let v = 0; v < 3; v++) for (const lado of [0, s0, -s0, 2 * s0, -2 * s0]) cand.push([x0 + lado * (w + 3), y0 - v * (h + 2)]);
          const libre = cand.find(([xa, ya]) => !pisa(xa, ya));
          if (libre) [x0, y0] = libre; else if (!n.grande) continue; else y0 = Math.min(y0, caja[1] - h - 2);
        }
        if (++nNum > 8 && !n.grande && (n.menor || t > 0.35)) continue;
      }
      puestos.push([x0, y0, w, h]);
      if (fo) { ctx.imageSmoothingEnabled = true; if (n.grande) { const q = Math.max(0.25, 1 - t / 0.6), g = ctx.createRadialGradient(x0 + w / 2, y0 + h / 2, 0, x0 + w / 2, y0 + h / 2, w * 0.8); g.addColorStop(0, `rgba(255,120,30,${0.55 * q})`); g.addColorStop(1, 'rgba(255,80,10,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x0 - w * 0.4, y0 - w * 0.5, w * 1.8, h + w); ctx.restore(); } }
      ctx.drawImage(c, x0, y0, w, h); if (fo) ctx.imageSmoothingEnabled = false; y = y0 + h;
      if (n.grande && t < 0.22) { const q = 1 - t / 0.22, l = Math.round(6 + q * 8); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = q * 0.9; ctx.fillStyle = '#fff6c0'; ctx.fillRect(Math.round(x) - l, Math.round(y - h / 2), l * 2 + 1, 1); ctx.fillRect(Math.round(x), Math.round(y - h / 2) - l, 1, l * 2 + 1); ctx.globalCompositeOperation = 'source-over'; }
    } else {
      if (conForja() && n.chico) { ctx.font = 'italic 12px Alegreya, Georgia, serif'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(n.txt, x, y); ctx.fillStyle = '#cfc7b6'; ctx.fillText(n.txt, x, y); continue; }
      ctx.font = n.chico ? `italic 11px ${fuente}` : `bold ${n.grande ? 17 : 13}px ${fuente}`;
      const xx = Math.round(x), yy = Math.round(y);
      ctx.fillStyle = '#000'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) ctx.fillText(n.txt, xx + dx, yy + dy);
      ctx.fillStyle = n.color; ctx.fillText(n.txt, xx, yy);
    }
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left'; ctx.imageSmoothingEnabled = su;
}

/** (24 dic) Los números vivos: dónde va cada uno sin pisarse. Cada uno elige su corrimiento al nacer y se lo queda (antes se acomodaban de nuevo en cada cuadro y saltaban de sitio). */
const corre = new WeakMap<Numero, [number, number]>();
function dibujarVivos(ctx: CanvasRenderingContext2D, numeros: Numero[], aPant: (x: number, y: number) => [number, number], heroe?: { x: number; y: number; escala?: number; muerto?: boolean }) {
  fundirHeroe(numeros); const M = marcoDe(ctx); let caja: [number, number, number, number] | null = null; if (heroe && !heroe.muerto) { const [hx, hy] = aPant(heroe.x, heroe.y), e = heroe.escala ?? 1; caja = [hx - 15 * e, hy - 88 * e, 30 * e, 84 * e]; }
  const puestas: [number, number, number, number][] = [], nuevos: Numero[] = [], pisa = (a: number[], b: number[]) => a[0] < b[0] + b[2] + 1 && a[0] + a[2] + 1 > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1]; let vivos = 0;
  const sitio = (n: Numero): [number, number] => { const [px, py] = aPant(n.x, n.y); return [px, py - (n.z - 30 * n.t)]; };
  for (const n of numeros) if (n.elem && !esDelHeroe(n)) { const c = corre.get(n); if (!c) { nuevos.push(n); continue; } const [px, py] = sitio(n), q = cajaNumero(M, n, px + c[0], py + c[1]); puestas.push(q); vivos++; }
  for (const n of nuevos) { // (el que nace busca lugar: su sitio, a los lados, más arriba; con mucha gente encima el golpe menor se calla)
    if (vivos > 14 && n.menor && !n.crit && !n.mata) { corre.set(n, [1e5, 0]); continue; } const [px, py] = sitio(n), q0 = cajaNumero(M, n, px, py), [w, h] = [q0[2], q0[3]], l = (n.dx ?? 1) >= 0 ? 1 : -1; let el: [number, number] = [0, 0], hay = false;
    for (let v = 0; v < 4 && !hay; v++) for (const s of [0, l, -l]) { const c: [number, number] = [s * (w * 0.8 + 3), -v * h * 0.86], q = [q0[0] + c[0], q0[1] + c[1], w, h]; if (caja && pisa(q, caja) && !n.crit && !n.mata) continue; if (puestas.some((p) => pisa(q, p))) continue; el = c; hay = true; break; }
    if (!hay) { if (n.menor) { corre.set(n, [1e5, 0]); continue; } el = [0, -4 * h * 0.8]; } corre.set(n, el); puestas.push([q0[0] + el[0], q0[1] + el[1], w, h]); vivos++; }
  // (los comunes primero; encima los críticos y los que matan)
  const orden = (n: Numero) => (n.crit ? 2 : 0) + (n.mata ? 1 : 0); const L = numeros.filter((n) => n.elem && !esDelHeroe(n) && (corre.get(n)?.[0] ?? 0) < 9e4).sort((a, b) => orden(a) - orden(b) || b.t - a.t);
  for (const n of L) { const [px, py] = sitio(n); numeroVivo(M, n, px, py, corre.get(n)!); }
  for (const n of numeros) { if (n.elem && !esDelHeroe(n)) continue; const [px, py] = aPant(n.x, n.y); if (esDelHeroe(n)) numeroRecibido(M, n, px, py, Math.max(30, (n as any).z0 ?? n.z - 30 * n.t)); else letreroVivo(M, n, px, py - (n.z - 30 * n.t)); }
  ctx.globalAlpha = 1;
}

// ---- lo que recibe el héroe (11 dic 2026). Antes cada golpe recibido era un número rojo sobre su cabeza y, con cuatro o cinco
//  pegándole, la pila de rojos (hasta cuatro renglones) le tapaba la cabeza y los golpes que él daba. Ahora los golpes que le
//  llegan juntos (medio segundo) se suman en un solo número, que va chico a su izquierda, a la altura del pecho, y cae.
//  `__numerosHeroeViejo` vuelve a lo de antes.
const esDelHeroe = (n: Numero) => n.color === '#ff4040' && /^[0-9]+$/.test(n.txt);
const fundidos = new WeakSet<Numero>();
function fundirHeroe(numeros: Numero[]) {
  let i = 0;
  for (const n of numeros) {
    if (!esDelHeroe(n) || fundidos.has(n)) { numeros[i++] = n; continue; }
    const q = numeros.find((o) => o !== n && fundidos.has(o) && o.t < 0.5 && Math.abs(o.x - n.x) < 2.5 && Math.abs(o.y - n.y) < 2.5);
    if (q) { q.txt = String(+q.txt + +n.txt); q.f = (q.f ?? 0) + (n.f ?? 0); q.t = Math.min(q.t, 0.18); (q as any).pulso = 1; continue; } // (se suma y vuelve a latir)
    fundidos.add(n); (n as any).z0 = n.z - 30 * n.t; numeros[i++] = n;
  }
  numeros.length = i;
}
function numeroHeroe(ctx: CanvasRenderingContext2D, n: Numero, aPant: (x: number, y: number) => [number, number]) {
  const [px, py] = aPant(n.x, n.y), t = n.t, vida = 1.1, z0 = Math.max(30, (n as any).z0 ?? n.z - 30 * t);
  const alfa = t > 0.7 ? Math.max(0, (vida - t) / (vida - 0.7)) : 1;
  const fo = conForja(), esc = fo ? ctx.getTransform().a : 1, c = fo ? forjado(n.txt, '#ff4040', 11.5 * esc, false) : sello(n.txt, '#ff4040', false), pul = (n as any).pulso ? Math.max(0, 1 - t / 0.12) : 0;
  const k = fo ? (1 + 0.25 * pul) / esc : 1.5 + (pul > 0.5 ? 0.5 : 0), w = Math.round(c.width * k), h = Math.round(c.height * k);
  const x0 = Math.round(px - 22 - w), y0 = Math.round(py - z0 * 0.62 + t * 16 - h / 2);
  ctx.globalAlpha = alfa * 0.92; ctx.drawImage(c, x0, y0, w, h);
}
