// Opciones forjadas (Rick, 3 dic 2026: "cuando abro Opciones en el menú de inicio de verdad está muy tibio"). Un tablero de
// piedra y hierro tallado con el mismo taller del HUD (forja_taller.ts): marco de hierro con remaches y esquineros, la
// cresta con el título, cada sección en su campo hundido con su placa, las varas como canaletas de brasa que corre y las
// llaves como sellos de hierro que se encienden. Detrás la portada viva (o el mundo, desde la pausa) con un velo. Baja al
// entrar y sube al salir, se maneja con el ratón, el dedo y el teclado (flechas, Enter, Esc) y dice para qué sirve cada
// cosa al pasar o tocar. Lo que guarda es lo de siempre: quien arma las filas (menus.ts) pone y guarda cada opción.
// `__menusViejos` vuelve a la losa de antes. No va en src/engine/gotico (cambiaría __PINTOR__).
import { ctx, W, H, E, RES, SEGURO, pulso } from '../nucleo/lienzo';
import { T, IDI, dentro, anotarToque, DEDO, texto, envolver, rasterACanvas } from './comun';
import { textoGotico } from './texto_gotico';
import { Taller, M, hash } from './forja_taller';
import { Sonido } from '../audio/sonido';

export interface ItemOpc {
  id: string; sec: number; nom: string; tipo: 'vara' | 'llave' | 'accion';
  ops?: string[]; val: () => number; fijar: (v: number) => void; ayuda: string;
  /** la opción q no se puede elegir (la luz avanzada sin tarjeta) */
  no?: (q: number) => boolean;
}
type Rect = [number, number, number, number];
interface Fila { it: ItemOpc; idx: number; lab: [number, number]; ctl: Rect; pct: [number, number] | null; caja: Rect; arriba: boolean }
interface Plan {
  x: number; y: number; w: number; h: number; yT: number; tel: boolean;
  cresta: Rect; secs: { r: Rect; cab: Rect; nom: string }[]; filas: Fila[];
  ayuda: Rect; volver: Rect; tamRot: number; tamOp: number; tamTit: number; tamSec: number;
}
const SECC = () => [T('Sonido', 'Sound'), T('Video y vista', 'Video and view'), T('Juego', 'Game'), T('Interfaz', 'Interface'), T('Accesibilidad', 'Accessibility'), T('Partida', 'Save')];

const est = { nuevo: true, ult: -9, t0: 0, sale: -1, foco: -1, sub: 0, mx: -1, my: -1, agarra: '', sono: false, golpe: {} as Record<string, number>, ultPct: {} as Record<string, number> };

// ------------------------------------------------------------------ la disposición
function plan(items: ItemOpc[], tel: boolean): Plan {
  const D44 = DEDO(), secN = SECC();
  const porSec = secN.map((_, s) => items.filter((i) => i.sec === s));
  const secs: Plan['secs'] = [], filas: Fila[] = [];
  let x: number, y: number, w: number, h: number, yT: number, cresta: Rect, ayuda: Rect, volver: Rect;
  const cols = tel ? [[0], [1], [2, 3], [4, 5]] : [[0, 1], [2, 3, 4, 5]];
  if (tel) {
    const mg = Math.max(SEGURO.l / 0.78, SEGURO.r / 0.78, 40), cab = Math.max(68, D44 + 14);
    x = Math.round(mg - 26); w = W - 2 * x; y = 2; h = H - 4; yT = y + 6;
    const cw = 190; cresta = [W / 2 - cw / 2, y, cw, cab - 6];
    volver = [x + 18, y + 10, 118, D44]; ayuda = [W / 2 + cw / 2 + 12, y + 12, x + w - 18 - (W / 2 + cw / 2 + 12), cab - 24];
    const gap = 12, gx = x + 20, gw = w - 40, cw2 = (gw - gap * 3) / 4, top = y + cab + 2, hh = 22, rc = Math.floor((y + h - 12 - top - hh) / 5);
    cols.forEach((cs, c) => {
      const cx = gx + c * (cw2 + gap); let yy = top;
      for (const s of cs) {
        const y0 = yy; yy += hh;
        for (const it of porSec[s]) {
          const vh = Math.max(D44, rc - 22), ctl: Rect = [cx + 6, yy + 17, cw2 - 12, vh];
          filas.push({ it, idx: 0, lab: [cx + 8, yy + 9], ctl, pct: it.tipo === 'vara' ? [cx + cw2 - 8, yy + 9] : null, caja: [cx + 2, yy, cw2 - 4, rc], arriba: true });
          yy += rc;
        }
        secs.push({ r: [cx, y0, cw2, yy - y0 + 4], cab: [cx, y0, cw2, hh - 3], nom: secN[s] });
        yy += 4;
      }
    });
  } else {
    w = Math.min(W - 32, 1000); h = Math.min(H - 10, 706); x = Math.round(W / 2 - w / 2); y = Math.round(H / 2 - h / 2); yT = y + 22;
    const cab = 76, pie = 76, hh = 30, sg = 10, sp = 8, A = h - cab - pie;
    const rh = Math.max(24, Math.min(50, Math.floor((A - (2 * hh + sg + 2 * sp)) / 9), Math.floor((A - (4 * hh + 3 * sg + 4 * sp)) / 7)));
    const cw = 330; cresta = [W / 2 - cw / 2, y, cw, cab - 12];
    const pg = 30, gap = 26, colW = (w - 2 * pg - gap) / 2;
    cols.forEach((cs, c) => {
      const cx = x + pg + c * (colW + gap); let yy = y + cab;
      for (const s of cs) {
        const y0 = yy; yy += hh;
        for (const it of porSec[s]) {
          const vx = cx + colW * 0.39, vw = colW * 0.61 - (it.tipo === 'vara' ? 70 : 14);
          filas.push({ it, idx: 0, lab: [cx + 18, yy + rh / 2], ctl: [vx, yy + 5, vw, rh - 10], pct: it.tipo === 'vara' ? [cx + colW - 14, yy + rh / 2] : null, caja: [cx + 4, yy, colW - 8, rh], arriba: false });
          yy += rh;
        }
        secs.push({ r: [cx, y0, colW, yy - y0 + sp], cab: [cx, y0, colW, hh - 4], nom: secN[s] });
        yy += sp + sg;
      }
    });
    const by = y + h - pie + 12, bh = pie - 30;
    volver = [x + w - pg - 210, by + (bh - 44) / 2, 210, 44]; ayuda = [x + pg, by, w - 2 * pg - 230, bh];
  }
  // el orden del teclado: sección por sección
  filas.sort((a, b) => a.it.sec - b.it.sec || items.indexOf(a.it) - items.indexOf(b.it)).forEach((f, i) => (f.idx = i));
  return { x, y, w, h, yT, tel, cresta, secs, filas, ayuda, volver, tamRot: tel ? 11 : 13, tamOp: tel ? 11 : 13, tamTit: tel ? 21 : 27, tamSec: tel ? 11 : 13 };
}

// ------------------------------------------------------------------ lo tallado
const hornos = new Map<string, HTMLCanvasElement>();
const MARGEN = 12;
const D_ = () => Math.max(1, Math.round(RES * 1.15));
/** Dentro de un rectángulo de esquinas cortadas. */
const enChaf = (px: number, py: number, x0: number, y0: number, x1: number, y1: number, c: number) => px >= x0 && py >= y0 && px <= x1 && py <= y1 && px - x0 + (py - y0) >= c && x1 - px + (py - y0) >= c && px - x0 + (y1 - py) >= c && x1 - px + (y1 - py) >= c;
function tablero(p: Plan): HTMLCanvasElement {
  const D = D_(), f = RES / D;
  const k = `${p.w}x${p.h}|${p.tel}|${D}|${RES}|` + p.filas.map((q) => q.ctl.map(Math.round).join(',') + q.it.tipo + (q.it.ops?.length ?? 0)).join(';');
  let c = hornos.get(k); if (c) return c;
  const t0 = performance.now();
  const X = (v: number) => (v - p.x + MARGEN) * f, Y = (v: number) => (v - p.y + MARGEN) * f, L = (v: number) => v * f;
  const tw = Math.ceil((p.w + 2 * MARGEN) * f), th = Math.ceil((p.h + 2 * MARGEN) * f), tl = new Taller(tw, th);
  const b = Math.max(2, L(3));
  // el cuerpo de piedra con sus hiladas, y el marco de hierro de esquinas cortadas
  const x0 = X(p.x), y0 = Y(p.yT), x1 = X(p.x + p.w) - 1, y1 = Y(p.y + p.h) - 1, ch = L(18), bw = Math.max(3, L(9));
  tl.forma(x0, y0, x1, y1, (px, py) => enChaf(px, py, x0, y0, x1, y1, ch), M.PIEDRA, 0, b, { alto: 3 });
  tl.sillares(Math.ceil(x0 + bw), Math.ceil(y0 + bw), Math.floor(x1 - x0 - 2 * bw), Math.floor(y1 - y0 - 2 * bw), Math.max(8, Math.round(L(26))), Math.max(20, Math.round(L(72))), 7, 0.9);
  tl.forma(x0, y0, x1, y1, (px, py) => enChaf(px, py, x0, y0, x1, y1, ch) && !enChaf(px, py, x0 + bw, y0 + bw, x1 - bw, y1 - bw, ch * 0.7), M.HIERRO, 2, Math.max(1.5, L(2.5)), { alto: 3 });
  // remaches de latón por el marco
  const rr = Math.max(1.1, L(1.7)), paso = L(52);
  for (let q = x0 + ch + paso / 2; q < x1 - ch; q += paso) for (const yy of [y0 + bw / 2, y1 - bw / 2]) tl.elipsoide(q, yy, rr, rr, 1.6, M.LATON, 5);
  for (let q = y0 + ch + paso / 2; q < y1 - ch; q += paso) for (const xx of [x0 + bw / 2, x1 - bw / 2]) tl.elipsoide(xx, q, rr, rr, 1.6, M.LATON, 5);
  // esquineros: un rombo de hierro con su remache gordo en cada esquina
  const eq = L(15);
  for (const [cx, cy] of [[x0 + ch * 0.55, y0 + ch * 0.55], [x1 - ch * 0.55, y0 + ch * 0.55], [x0 + ch * 0.55, y1 - ch * 0.55], [x1 - ch * 0.55, y1 - ch * 0.55]]) {
    tl.forma(cx - eq, cy - eq, cx + eq, cy + eq, (px, py) => Math.abs(px + 0.5 - cx) + Math.abs(py + 0.5 - cy) <= eq, M.HIERRO, 4, Math.max(1.5, L(3)), { alto: 3 });
    tl.elipsoide(cx, cy, L(3), L(3), 3, M.LATON, 7);
  }
  // la cresta del título: una placa de hierro a dos aguas que rompe el canto de arriba, con su filete y el hueco del nombre
  { const [cx0, cy0, cw, chh] = p.cresta, a = X(cx0), bq = Y(cy0), cc = X(cx0 + cw) - 1, d = Y(cy0 + chh) - 1, ag = (d - bq) * 0.42;
    const enC = (px: number, py: number) => px >= a && px <= cc && py >= bq && py <= d && py - bq >= (ag - Math.min(px - a, cc - px)) * 0.9 && enChaf(px, py, a, bq, cc, d, L(6));
    tl.forma(a, bq, cc, d, enC, M.HIERRO, 3, Math.max(2, L(3.5)), { alto: 4 });
    const i = L(5); tl.forma(a + i, bq + i, cc - i, d - i, (px, py) => enC(px, py) && enChaf(px, py, a + i, bq + i, cc - i, d - i, L(4)) && py - bq - i >= (ag - Math.min(px - a, cc - px)) * 0.9, M.LATON, 6, Math.max(1, L(1.5)), { alto: 1.5 });
    const j = L(8); tl.forma(a + j, bq + j, cc - j, d - j, (px, py) => enC(px, py) && enChaf(px, py, a + j, bq + j, cc - j, d - j, L(4)) && py - bq - j >= (ag - Math.min(px - a, cc - px)) * 0.9, M.HUECO, 7, Math.max(1, L(2)), { hundido: true, alto: 3 });
    // los pináculos de las puntas y la gema de arriba
    for (const px of [a + L(4), cc - L(4)]) { tl.capsula(px, d - L(4), px, bq + ag * 0.9 - L(2), L(2.6), L(1.6), M.HIERRO, 4, 1); tl.elipsoide(px, bq + ag * 0.9 - L(4), L(2.6), L(2.6), 3, M.LATON, 6); }
    tl.elipsoide((a + cc) / 2, bq + L(4), L(3.2), L(3.2), 3, M.LATON, 8);
  }
  // cada sección: el campo de piedra hundido con su filete de latón y su placa de hierro arriba
  for (const s of p.secs) {
    const [sx, sy, sw, sh] = s.r, a = X(sx), bq = Y(sy), cc = X(sx + sw) - 1, d = Y(sy + sh) - 1;
    tl.forma(a, bq, cc, d, (px, py) => enChaf(px, py, a, bq, cc, d, L(7)), M.LATON, 3, Math.max(1, L(1.4)), { alto: 1.4 });
    const i = Math.max(1.5, L(2.2)); tl.forma(a + i, bq + i, cc - i, d - i, (px, py) => enChaf(px, py, a + i, bq + i, cc - i, d - i, L(6)), M.PIEDRA, 4.4, Math.max(1.5, L(3)), { hundido: true, alto: 3.4 });
    const [hx, hy, hw, hh] = s.cab, ha = X(hx) + L(3), hb = Y(hy) + L(3), hc = X(hx + hw) - L(3) - 1, hd = Y(hy + hh);
    tl.forma(ha, hb, hc, hd, (px, py) => enChaf(px, py, ha, hb, hc, hd, L(5)), M.HIERRO, 1.5, Math.max(1.5, L(2)), { alto: 2.5 });
    for (const px of [ha + L(6), hc - L(6)]) tl.elipsoide(px, (hb + hd) / 2, rr, rr, 1.5, M.LATON, 4);
  }
  // los mandos: la canaleta de cada vara y los zócalos de cada llave
  for (const q of p.filas) {
    const [vx, vy, vw, vh] = q.ctl;
    if (q.it.tipo === 'vara') {
      const cy = vy + vh / 2, a = X(vx), cc = X(vx + vw) - 1, hh = Math.max(4, L(11)), bq = Y(cy) - hh / 2, d = bq + hh;
      tl.forma(a - L(3), bq - L(2), cc + L(3), d + L(2), (px, py) => enChaf(px, py, a - L(3), bq - L(2), cc + L(3), d + L(2), L(3)), M.HIERRO, 1.5, Math.max(1, L(1.5)), { alto: 2 });
      tl.forma(a, bq + L(1.5), cc, d - L(1.5), () => true, M.HUECO, 3.5, Math.max(1, L(1.5)), { hundido: true, alto: 3 });
      for (let n = 1; n < 4; n++) tl.elipsoide(a + ((cc - a) * n) / 4, d + L(4), L(1.3), L(1.3), 1.2, M.LATON, 3);
    } else {
      const n = q.it.ops!.length, gp = q.arriba ? 6 : 7, tw = (vw - gp * (n - 1)) / n;
      for (let o = 0; o < n; o++) {
        const a = X(vx + o * (tw + gp)), bq = Y(vy), cc = X(vx + o * (tw + gp) + tw) - 1, d = Y(vy + vh) - 1;
        tl.forma(a, bq, cc, d, (px, py) => enChaf(px, py, a, bq, cc, d, L(4)), M.HUECO, 4.4, Math.max(1.5, L(2.5)), { hundido: true, alto: 3, modo: 'set' });
      }
    }
  }
  // el pie: el hueco de la ayuda y la placa de Volver
  { const [ax, ay, aw, ah] = p.ayuda, a = X(ax), bq = Y(ay), cc = X(ax + aw) - 1, d = Y(ay + ah) - 1;
    tl.forma(a, bq, cc, d, (px, py) => enChaf(px, py, a, bq, cc, d, L(5)), M.LATON, 3, Math.max(1, L(1.3)), { alto: 1.3 });
    const i = Math.max(1.5, L(2)); tl.forma(a + i, bq + i, cc - i, d - i, (px, py) => enChaf(px, py, a + i, bq + i, cc - i, d - i, L(4)), M.HUECO, 4.3, Math.max(1, L(2)), { hundido: true, alto: 3 }); }
  { const [vx, vy, vw, vh] = p.volver, a = X(vx), bq = Y(vy), cc = X(vx + vw) - 1, d = Y(vy + vh) - 1;
    tl.forma(a, bq, cc, d, (px, py) => enChaf(px, py, a, bq, cc, d, L(7)), M.LATON, 3, Math.max(1, L(1.5)), { alto: 1.5 });
    const i = Math.max(1.5, L(2.5)); tl.forma(a + i, bq + i, cc - i, d - i, (px, py) => enChaf(px, py, a + i, bq + i, cc - i, d - i, L(6)), M.HIERRO, 4.5, Math.max(1.5, L(3)), { alto: 3 });
    for (const px of [a + L(9), cc - L(9)]) tl.elipsoide(px, (bq + d) / 2, L(2), L(2), 2, M.LATON, 7.5); }
  const cv = rasterACanvas(tl.hornear({ sombraMundo: Math.max(4, Math.round(L(12))) }).r);
  c = D > 1 ? (() => { const z = document.createElement('canvas'); z.width = cv.width * D; z.height = cv.height * D; const g = z.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, z.width, z.height); return z; })() : cv;
  hornos.set(k, c); if (hornos.size > 4) hornos.delete(hornos.keys().next().value!);
  (window as any).__opcionesMs = performance.now() - t0;
  return c;
}
/** Una pieza chica horneada aparte (el sello de una llave, la perilla de la vara). */
function pieza(k: string, w: number, h: number, f: (tl: Taller, L: (v: number) => number, tw: number, th: number) => void): HTMLCanvasElement {
  const D = D_(), ff = RES / D, kk = `${k}|${Math.round(w)}x${Math.round(h)}|${D}|${RES}`;
  let c = hornos.get(kk); if (c) return c;
  const tw = Math.max(4, Math.round((w + 4) * ff)), th = Math.max(4, Math.round((h + 4) * ff)), tl = new Taller(tw, th);
  f(tl, (v) => v * ff, tw, th);
  const cv = rasterACanvas(tl.hornear({ sombraMundo: Math.max(2, Math.round(3 * ff)) }).r);
  c = D > 1 ? (() => { const z = document.createElement('canvas'); z.width = cv.width * D; z.height = cv.height * D; const g = z.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, z.width, z.height); return z; })() : cv;
  hornos.set(kk, c); if (hornos.size > 60) { const pr = [...hornos.keys()].find((q) => q.includes('|') && !q.startsWith('sello') && !q.startsWith('perilla')); if (pr) hornos.delete(pr); }
  return c;
}
const sello = (w: number, h: number) => pieza('sello', w, h, (tl, L, tw, th) => {
  const a = L(2), b = L(2), c = tw - L(2) - 1, d = th - L(2) - 1;
  tl.forma(a, b, c, d, (px, py) => enChaf(px, py, a, b, c, d, L(4)), M.LATON, 0, Math.max(1, L(1.4)), { alto: 1.6 });
  const i = Math.max(1.5, L(2)); tl.forma(a + i, b + i, c - i, d - i, (px, py) => enChaf(px, py, a + i, b + i, c - i, d - i, L(3.5)), M.HIERRO, 1.6, Math.max(1.5, L(2.5)), { alto: 3 });
  if (w > 40) for (const px of [a + L(6), c - L(6)]) tl.elipsoide(px, (b + d) / 2, L(1.6), L(1.6), 1.4, M.LATON, 4.4);
});
const perilla = (r: number) => pieza('perilla', r * 2, r * 2, (tl, L, tw, th) => {
  const cx = tw / 2, cy = th / 2; tl.anillo(cx, cy, L(r) * 0.6, L(r), M.LATON, 0, 2); tl.elipsoide(cx, cy, L(r) * 0.66, L(r) * 0.66, 3, M.HIERRO, 1.5); tl.elipsoide(cx - L(r) * 0.15, cy - L(r) * 0.15, L(r) * 0.2, L(r) * 0.2, 1, M.LATON, 4);
});
/** Pega lo horneado a puntos enteros del aparato (su esquina de arriba a la izquierda en (x, y) lógicos). */
function pegar(c: HTMLCanvasElement, x: number, y: number, alfa = 1) {
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alfa;
  ctx.drawImage(c, Math.round(x * RES) / RES, Math.round(y * RES) / RES, c.width / RES, c.height / RES);
  ctx.globalAlpha = a0; ctx.imageSmoothingEnabled = su;
}

// ------------------------------------------------------------------ la brasa que corre por la canaleta
const BRASA = ['#2a0703', '#5a1205', '#8e2408', '#c0400e', '#e8691c', '#ff9a3a', '#ffcc70', '#fff0b8'].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
let lava: HTMLCanvasElement | null = null;
/** Una tira de brasa en pixel (64 x 8) que se repite: vetas que se mueven, más viva en el medio. Se rehace 12 veces por segundo. */
function tiraLava(t: number): HTMLCanvasElement {
  const q = Math.floor(t * 12);
  if (lava && (lava as any).q === q) return lava;
  if (!lava) { lava = document.createElement('canvas'); lava.width = 64; lava.height = 8; }
  const g = lava.getContext('2d')!, im = g.createImageData(64, 8), BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 64; x++) {
    const mid = 1 - Math.abs(y - 3.5) / 4.2, vet = 0.5 + 0.5 * Math.sin((x + q * 0.7) * 0.55 + Math.sin(x * 0.21 + q * 0.13) * 2 + y * 0.6);
    const v = Math.max(0, Math.min(1, mid * 0.62 + vet * 0.34 + (hash(x, y, q >> 1) - 0.5) * 0.12));
    const tt = v * (BRASA.length - 1), b0 = Math.floor(tt), c = BRASA[Math.min(BRASA.length - 1, tt - b0 > (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? b0 + 1 : b0)], i = (y * 64 + x) * 4;
    im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); (lava as any).q = q; return lava;
}

// ------------------------------------------------------------------ la ayuda de cada opción
export const AYUDA: Record<string, [string, string]> = {
  general: ['Todo el sonido del juego junto.', 'All of the game sound together.'],
  musica: ['El órgano, el coro y las campanas de fondo.', 'The organ, the choir and the bells behind it all.'],
  efectos: ['Golpes, pasos, poderes y todo lo que suena en el mundo.', 'Hits, steps, powers and everything that sounds in the world.'],
  horror: ['Los susurros, los latidos y lo que acecha cuando hay miedo.', 'The whispers, the heartbeats and what lurks when fear rises.'],
  voz: ['Lo que dice tu héroe en voz alta. En cero, calla.', 'What your hero says out loud. At zero, silent.'],
  brillo: ['Aclara la noche si la pantalla se ve muy oscura.', 'Lightens the night if the screen looks too dark.'],
  temblor: ['Cuánto se sacude la cámara con los golpes y las cinemáticas.', 'How much the camera shakes with hits and cutscenes.'],
  idioma: ['El idioma de los textos y las voces.', 'The language of the texts and voices.'],
  vista: ['Cuánto se acerca la cámara: más cerca se ve el héroe más grande y menos alrededor.', 'How close the camera is: closer shows the hero bigger and less around.'],
  luz: ['Avanzada: cada fuego alumbra los cuerpos y los muros según su relieve. Pide tarjeta gráfica.', 'Advanced: each fire lights bodies and walls by their relief. Needs a graphics card.'],
  destellos: ['Suaves baja los fogonazos de pantalla entera de los rayos y los poderes grandes.', 'Soft tones down full screen flashes from lightning and big powers.'],
  hud: ['Forjado: el panel de piedra y hierro. Clásico: la barra de siempre.', 'Forged: the stone and iron panel. Classic: the old bar.'],
  barras: ['Las barras de vida sobre los enemigos: siempre, solo en pelea o nunca.', 'Health bars over enemies: always, only in combat or never.'],
  recoger: ['Con clic, el equipo del piso solo se recoge al tocarlo, como en Diablo. El oro y las pociones van solos.', 'On click, gear on the floor is only picked up when you click it, like in Diablo. Gold and potions go by themselves.'],
  pantalla: ['El juego en una ventana o en pantalla completa.', 'The game in a window or full screen.'],
  movimiento: ['La prueba de movimiento: cambiarlo recarga el juego.', 'The movement test: changing it reloads the game.'],
  partida: ['Sacar tu partida como código, traerla de otro sitio o volver a una copia de antes.', 'Export your save as a code, import it from another site or go back to an earlier backup.'],
  volver: ['Volver.', 'Back.'],
};
const PISTA: [string, string] = ['Flechas para elegir, Enter para cambiar, Esc para volver.', 'Arrows to choose, Enter to change, Esc to go back.'];

// ------------------------------------------------------------------ dibujar
const suave = (u: number) => u * u * (3 - 2 * u);
/**
 * Dibuja Opciones forjado. `fondo`: dibujar detrás la portada (si no, ya está el mundo de la pausa). Devuelve 'volver'
 * cuando terminó de subir el tablero.
 */
export function opcionesForja(t: number, fondo: boolean, items: ItemOpc[], dibujarFondo: () => boolean): 'volver' | null {
  const ahora = performance.now() / 1000;
  if (est.nuevo || ahora - est.ult > 3) { est.nuevo = false; est.t0 = ahora; est.sale = -1; est.foco = -1; est.sub = 0; est.mx = E.x; est.my = E.y; est.sono = false; est.agarra = ''; }
  est.ult = ahora;
  const ent = suave(Math.min(1, (ahora - est.t0) / 0.32)), sal = est.sale >= 0 ? suave(Math.min(1, (ahora - est.sale) / 0.24)) : 0, k = ent * (1 - sal);
  if (!est.sono && ahora - est.t0 > 0.22) { est.sono = true; Sonido.efecto('equipar', { vol: 0.55, tono: 0.55 }); }
  if (est.sale >= 0 && sal >= 1) return 'volver';
  const libre = est.sale < 0;
  // detrás: la portada viva (sin el título: lo tapa la cresta) o el mundo, con el velo y la viñeta
  if (fondo && !dibujarFondo()) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = `rgba(6,4,4,${(fondo ? 0.5 : 0.62) * k})`; ctx.fillRect(0, 0, W, H);
  { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.55 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const tel = E.tactil && H < 520 && W >= 600;
  const p = plan(items, tel);
  const pant: Record<string, [number, number]> = ((window as any).__pantalla = {});
  (window as any).__toquesMenu = {};
  // baja al entrar (con un rebote corto) y sube al salir
  const dy = Math.round(-(1 - ent) * 46 * (1 - 0.25 * Math.sin(ent * Math.PI)) - sal * 30);
  ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, k * 1.25);
  const cv = tablero(p); pegar(cv, p.x - MARGEN, p.y - MARGEN);
  const a0 = ctx.globalAlpha;
  // el título en la cresta, con el resplandor de brasa
  { const [cx, cy, cw, ch] = p.cresta; textoGotico(T('Opciones', 'Options'), cx + cw / 2, cy + ch * 0.6, p.tamTit, { alin: 'center', medio: true, tono: 'oro', brillo: 0.6 + 0.15 * Math.sin(t * 2.3), max: cw - 50 }); }
  for (const s of p.secs) textoGotico(s.nom, s.cab[0] + (p.tel ? 14 : 26), s.cab[1] + s.cab[3] / 2 + 2, p.tamSec, { medio: true, tono: 'oro', max: s.cab[2] - 40 });
  // el foco: con el ratón o el dedo, la fila que se pisa; con el teclado, la que se elige
  const movio = Math.abs(E.x - est.mx) + Math.abs(E.y - est.my) > 0.5 || E.clicIzq; est.mx = E.x; est.my = E.y;
  // (lo que se toca y lo que ven las pruebas va donde queda el tablero, no donde pasa mientras baja: con cuadros lentos el
  // primer toque caía corrido)
  const enY = (r: Rect) => dentro(r[0], r[1], r[2], r[3]);
  if (libre && movio) { const f = p.filas.find((q) => enY(q.caja)); if (f) { if (f.idx !== est.foco) est.sub = Math.max(0, f.it.val()); est.foco = f.idx; } else if (enY(p.volver)) est.foco = p.filas.length; }
  // el teclado
  if (libre) {
    const nf = p.filas.length;
    const mover = (d: number) => { est.foco = est.foco < 0 ? (d > 0 ? 0 : nf) : (est.foco + d + nf + 1) % (nf + 1); const f = p.filas[est.foco]; est.sub = f ? Math.max(0, f.it.val()) : 0; Sonido.efecto('click', { vol: 0.3, tono: 0.8 }); };
    if (pulso('ArrowDown')) mover(1); if (pulso('ArrowUp')) mover(-1);
    const f = p.filas[est.foco];
    for (const [tec, d] of [['ArrowLeft', -1], ['ArrowRight', 1]] as const) if (pulso(tec) && f) {
      if (f.it.tipo === 'vara') { f.it.fijar(Math.max(0, Math.min(1, Math.round((f.it.val() + d * 0.05) * 20) / 20))); Sonido.efecto('click', { vol: 0.3, tono: 0.6 + f.it.val() * 0.8 }); }
      else { const n = f.it.ops!.length; let q = est.sub + d; while (q >= 0 && q < n && f.it.no?.(q)) q += d; if (q >= 0 && q < n) { est.sub = q; if (f.it.tipo === 'llave') { f.it.fijar(q); est.golpe[f.it.id] = ahora; Sonido.efecto('equipar', { vol: 0.5 }); } else Sonido.efecto('click', { vol: 0.3 }); } }
    }
    if (pulso('Enter') || pulso(' ')) {
      if (est.foco === nf) { est.sale = ahora; Sonido.efecto('click', { vol: 0.5 }); }
      else if (f && f.it.tipo === 'accion') { E.clicIzq = false; E.izq = false; f.it.fijar(est.sub); }
    }
    if (pulso('Escape')) { est.sale = ahora; Sonido.efecto('click', { vol: 0.5, tono: 0.7 }); }
  }
  if (!E.izq) est.agarra = '';
  // las filas
  for (const q of p.filas) {
    const it = q.it, foc = est.foco === q.idx, [vx, vy, vw, vh] = q.ctl;
    if (foc) { // el foco: un canto de brasa alrededor de la fila y el rombo encendido junto al nombre
      const [bx, by, bw, bh] = q.caja, pl = 0.6 + 0.25 * Math.sin(t * 5);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, `rgba(255,120,30,${0.16 * pl})`); g.addColorStop(0.6, `rgba(255,110,30,${0.06 * pl})`); g.addColorStop(1, 'rgba(255,110,30,0)');
      ctx.fillStyle = g; ctx.fillRect(bx, by + 1, bw, bh - 2); ctx.restore();
      const rx = q.lab[0] - 9, ry = q.arriba ? q.lab[1] : q.lab[1];
      ctx.fillStyle = '#ffb050'; ctx.beginPath(); ctx.moveTo(rx, ry - 3.5); ctx.lineTo(rx + 3.5, ry); ctx.lineTo(rx, ry + 3.5); ctx.lineTo(rx - 3.5, ry); ctx.closePath(); ctx.fill();
    }
    textoGotico(it.nom, q.lab[0], q.lab[1], p.tamRot, { medio: true, tono: foc ? 'brasa' : 'hueso', max: q.arriba ? vw * 0.68 : vx - q.lab[0] - 10 });
    if (it.tipo === 'vara') {
      const v = it.val(), cy = vy + vh / 2, hh = 7, enc = enY([vx - 12, vy, vw + 24, vh]);
      anotarToque(it.id, vw + 24, vh);
      if (libre && E.izq && (est.agarra === it.id || (enc && !est.agarra))) {
        est.agarra = it.id; est.foco = q.idx; const nv = Math.max(0, Math.min(1, (E.x - vx) / vw)); it.fijar(nv);
        const paso = Math.round(nv * 20); if (est.ultPct[it.id] !== paso) { if (est.ultPct[it.id] !== undefined) Sonido.efecto('click', { vol: 0.22, tono: 0.6 + nv * 0.8 }); est.ultPct[it.id] = paso; }
      }
      const act = est.agarra === it.id || foc;
      // la brasa que corre adentro hasta el valor, con su latido y un filo blanco al frente
      const fw = Math.round(vw * v * RES) / RES;
      if (fw > 0) {
        const tl = tiraLava(t), cel = Math.max(1, Math.round(RES * 1.15)) / RES, su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.save(); ctx.beginPath(); ctx.rect(vx, cy - hh / 2, fw, hh); ctx.clip();
        const desp = (t * 9) % 64;
        for (let xx = vx - desp * cel; xx < vx + fw; xx += 64 * cel) ctx.drawImage(tl, xx, cy - 4 * cel, 64 * cel, 8 * cel);
        ctx.restore(); ctx.imageSmoothingEnabled = su;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lat = 0.75 + 0.25 * Math.sin(t * 6 + vx * 0.1);
        const g = ctx.createLinearGradient(vx, 0, vx + fw, 0); g.addColorStop(0, 'rgba(255,90,20,0)'); g.addColorStop(1, `rgba(255,150,50,${(act ? 0.4 : 0.22) * lat})`);
        ctx.fillStyle = g; ctx.fillRect(vx, cy - hh, fw, hh * 2); ctx.restore();
      }
      // la perilla: hierro con su aro de latón, con el calor debajo
      const px = vx + vw * v, r = act ? 9 : 8;
      { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(px, cy, 0, px, cy, act ? 26 : 18); g.addColorStop(0, `rgba(255,140,40,${act ? 0.55 : 0.3})`); g.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = g; ctx.fillRect(px - 28, cy - 28, 56, 56); ctx.restore(); }
      const pk = perilla(r); pegar(pk, px - pk.width / RES / 2, cy - pk.height / RES / 2);
      if (q.pct) textoGotico(`${Math.round(v * 100)} %`, q.pct[0], q.pct[1], p.tamOp, { alin: 'right', medio: true, tono: act ? 'brasa' : 'hueso' });
      pant[it.id] = [vx + vw / 2, cy];
    } else {
      const n = it.ops!.length, gp = q.arriba ? 6 : 7, tw = (vw - gp * (n - 1)) / n, cual = it.tipo === 'llave' ? it.val() : -1;
      it.ops!.forEach((o, qq) => {
        const bx = vx + qq * (tw + gp), sel = qq === cual, enc = libre && enY([bx, vy, tw, vh]), kf = foc && est.sub === qq, no = it.no?.(qq);
        anotarToque(it.id + qq, tw, vh);
        const gT = est.golpe[it.id] ?? -9, gk = sel ? Math.max(0, 1 - (ahora - gT) / 0.18) : 0;
        if (sel || it.tipo === 'accion') {
          const sc = sello(tw - 4, vh - 4); pegar(sc, bx + 2 - 2 - gk * 0, vy + 2 - 2 - gk * 3, no ? 0.5 : 1);
          if (sel) { // el sello encendido: la brasa que lo calienta desde adentro
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; const pl = 0.8 + 0.2 * Math.sin(t * 4 + qq);
            const g = ctx.createRadialGradient(bx + tw / 2, vy + vh / 2, 2, bx + tw / 2, vy + vh / 2, tw * 0.6); g.addColorStop(0, `rgba(255,110,20,${0.12 * pl + gk * 0.5})`); g.addColorStop(1, 'rgba(200,60,10,0)');
            ctx.fillStyle = g; ctx.fillRect(bx, vy, tw, vh);
            ctx.strokeStyle = `rgba(255,150,50,${0.55 * pl})`; ctx.lineWidth = 1; ctx.strokeRect(Math.round(bx * RES) / RES + 4.5, Math.round(vy * RES) / RES + 4.5, tw - 9, vh - 9); ctx.restore();
          }
        }
        if (enc || kf) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,170,80,${kf ? 0.75 : 0.45})`; ctx.lineWidth = 1; ctx.strokeRect(Math.round(bx * RES) / RES + 1.5, Math.round(vy * RES) / RES + 1.5, tw - 3, vh - 3); ctx.restore(); }
        textoGotico(o, bx + tw / 2, vy + vh / 2 - (gk * 3), p.tamOp, { alin: 'center', medio: true, max: tw - 10, tono: no ? 'ceniza' : sel ? 'brasa' : enc || kf ? 'hueso' : it.tipo === 'accion' ? 'hueso' : 'ceniza', encendido: sel ? 0.35 + 0.2 * Math.sin(t * 4) : enc && it.tipo === 'accion' ? 0.6 : 0 });
        if (enc && E.clicIzq && !no) {
          est.foco = q.idx; est.sub = qq;
          if (it.tipo === 'accion') { Sonido.efecto('click', { vol: 0.5 }); E.clicIzq = false; E.izq = false; it.fijar(qq); }
          else if (!sel) { E.clicIzq = false; est.golpe[it.id] = ahora; Sonido.efecto('equipar', { vol: 0.55 }); it.fijar(qq); }
        }
        pant[it.id + qq] = [bx + tw / 2, vy + vh / 2];
      });
    }
  }
  // Volver: la placa de hierro de abajo (arriba a la izquierda en el teléfono)
  { const [bx, by, bw, bh] = p.volver, enc = libre && enY(p.volver), foc = est.foco === p.filas.length || enc;
    anotarToque('volver', bw, bh);
    if (foc) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(bx + bw / 2, by + bh / 2, 2, bx + bw / 2, by + bh / 2, bw * 0.6); g.addColorStop(0, `rgba(255,120,30,${0.3 + 0.08 * Math.sin(t * 5)})`); g.addColorStop(1, 'rgba(200,60,10,0)'); ctx.fillStyle = g; ctx.fillRect(bx - 10, by - 10, bw + 20, bh + 20); ctx.restore(); }
    textoGotico((p.tel ? '‹ ' : '') + T('Volver', 'Back'), bx + bw / 2, by + bh / 2, p.tel ? 14 : 16, { alin: 'center', medio: true, tono: foc ? 'brasa' : 'hueso', encendido: foc ? 0.6 : 0, max: bw - 30 });
    if (enc && E.clicIzq) { E.clicIzq = false; est.sale = ahora; Sonido.efecto('click', { vol: 0.5 }); }
    pant.volver = [bx + bw / 2, by + bh / 2]; }
  // la ayuda de lo que tiene el foco (o cómo se maneja con el teclado)
  { const [ax, ay, aw, ah] = p.ayuda, f = p.filas[est.foco], s = f ? AYUDA[f.it.id] : est.foco === p.filas.length ? null : PISTA;
    if (s) { const tam = p.tel ? 12 : 13, ls = envolver(T(s[0], s[1]), aw - 24, tam).slice(0, p.tel ? 2 : 2), lh = tam + 3, y0 = ay + ah / 2 - (ls.length * lh) / 2 + tam * 0.8;
      ls.forEach((l, i) => texto(l, ax + 12, y0 + i * lh, { tam, color: f ? '#e0caa0' : '#9a8868' })); } }
  // brasas sueltas que suben de la cresta
  { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const [cx, cy, cw] = p.cresta;
    for (let i = 0; i < 14; i++) { const ph = (t * (0.18 + hash(i, 1, 3) * 0.2) + hash(i, 2, 3)) % 1, x = cx + cw * (0.15 + 0.7 * hash(i, 3, 3)) + Math.sin(t * 1.3 + i) * 6, y = cy + 20 - ph * 60, a = (1 - ph) * 0.8;
      ctx.fillStyle = `rgba(255,${130 + Math.round(90 * (1 - ph))},50,${a})`; const s = Math.max(1, Math.round(RES * 1.15)) / RES; ctx.fillRect(Math.round(x * RES) / RES, Math.round(y * RES) / RES, s, s); }
    ctx.restore(); }
  ctx.globalAlpha = a0;
  if (!p.tel) texto(T('Efectos: pixelfx (MIT) de Patch, Hugo Duprez y Hollow Crown', 'Effects: pixelfx (MIT) by Patch, Hugo Duprez and Hollow Crown'), W / 2, Math.min(H - 2, p.y + p.h + 9), { alin: 'center', tam: 9, color: '#5a4c38' });
  ctx.restore();
  void IDI;
  return null;
}
/** Hornea el tablero antes de abrirlo (la portada lo pide cuando está quieta: así al abrir no hay tirón). */
export function precalentarOpciones(items: ItemOpc[]) { try { tablero(plan(items, E.tactil && H < 520 && W >= 600)); } catch { /* nada */ } }

/** Quien abre Opciones lo avisa (main.ts): así la entrada arranca aunque los cuadros vengan lentos. */
export function reiniciarOpciones() { est.nuevo = true; }
