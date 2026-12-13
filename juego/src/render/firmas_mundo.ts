// Lo que se ve de los monstruos con firma y de los mods nuevos (juego/firmas.ts): la barra de lo que se puede cortar (come, grita, se
// lame), el aro del que parpadea, el escudo del guardia, la grieta de la gárgola, el aro que crece del ardiente, las chispas del
// eléctrico, la furia roja del vengativo y el frenesí del penitente. Todo a puntos enteros, con canto oscuro, en el orden del mundo
// (lo del piso va antes que los cuerpos, lo que sale del cuerpo después) y sin leer el lienzo, como familias_mundo.ts.
import type { Juego } from '../juego/mundo';
import { aroMarcado, arcoMarcado } from './familias_mundo';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void }
const G = globalThis as any;
/** Un número al azar estable (0 a 1) según una semilla: lo que chispea no cambia de lugar en cada cuadro. */
const rr = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function cuadro(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, a = 1) { c.globalAlpha = a; c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); }
/** Un cuadrado con su canto oscuro (se lee sobre arena clara y sobre piedra negra). */
function punto(c: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, a = 1) { cuadro(c, x - 1, y - 1, s + 2, s + 2, '#080604', a * 0.8); cuadro(c, x, y, s, s, color, a); }
/** La barra que se llena sobre la cabeza: lo que se puede cortar pegándole (come, grita, se lame). */
function barra(c: CanvasRenderingContext2D, px: number, py: number, u: number, color: string) {
  const w = 28, x = Math.round(px) - 14, y = Math.round(py);
  c.save(); cuadro(c, x - 1, y - 1, w + 2, 7, '#080604', 0.9); cuadro(c, x, y, w, 5, '#2a2218', 0.9);
  cuadro(c, x, y, Math.max(1, Math.round(w * Math.min(1, u))), 5, color, 1); cuadro(c, x, y, Math.max(1, Math.round(w * Math.min(1, u))), 1, '#ffffff', 0.45); c.restore();
}
/** Un rayo quebrado de pixel entre dos puntos de pantalla: el halo azul y el alma blanca. */
function rayo(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, sem: number, g = 2, n = 5) {
  const pts: [number, number][] = [[x0, y0]];
  for (let i = 1; i < n; i++) { const u = i / n; pts.push([x0 + (x1 - x0) * u + (rr(sem + i) - 0.5) * 12, y0 + (y1 - y0) * u + (rr(sem + i * 3.1) - 0.5) * 12]); }
  pts.push([x1, y1]);
  for (const [col, gg, a] of [['#4a60ff', g + 3, 0.5], ['#d8e4ff', g, 1]] as [string, number, number][]) {
    c.fillStyle = col; c.globalAlpha = a;
    for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], k = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 2)); for (let q = 0; q <= k; q++) c.fillRect(Math.round(ax + (bx - ax) * q / k), Math.round(ay + (by - ay) * q / k), gg, gg); }
  }
}
function exclama(c: CanvasRenderingContext2D, x: number, y: number, color: string) { x = Math.round(x); y = Math.round(y); cuadro(c, x - 2, y - 1, 6, 11, '#080604', 0.9); cuadro(c, x - 1, y, 3, 6, color); cuadro(c, x - 1, y + 7, 3, 2, color); }

export function itemsFirmas(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number): Item[] {
  const out: Item[] = [];
  if (G.__firmasViejas) return out;
  const h = j.heroe, [o0x] = aP(0, 0), [o1x] = aP(1, 0), [o2x] = aP(0, 1), kx = Math.hypot(o1x - o0x, o2x - o0x); // (puntos de pantalla por casilla, en horizontal)
  // ---- el ardiente que va a reventar: el aro que crece 0,8 s hasta lo que va a quemar, y el ascua en el piso
  for (const a of (j as any).fmAvisos ?? []) {
    const [x, y] = aP(a.x, a.y), u = (j.t - a.t0) / a.dur, Rr = a.r * kx;
    if (u < 1) out.push({ prof: -1e6 + a.x + a.y + 0.6, draw: () => {
      c.save(); const lat = 0.5 + 0.5 * Math.sin(t * 30);
      c.globalAlpha = 0.14 + 0.3 * u; c.fillStyle = '#ff5a10'; c.beginPath(); c.ellipse(Math.round(x), Math.round(y), Rr * u, Rr * u * 0.5, 0, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 0.5 * u; c.fillStyle = '#ffd060'; c.beginPath(); c.ellipse(Math.round(x), Math.round(y), Math.max(2, 10 * u), Math.max(1, 5 * u), 0, 0, Math.PI * 2); c.fill();
      aroMarcado(c, x, y, Rr, '#ff7a28', 0.45 + 0.4 * lat, 9, 0, 3);
      aroMarcado(c, x, y, Math.max(6, Rr * u), '#ffe080', 0.9, 0, 0, 3);
      c.restore();
    } });
    else out.push({ prof: -1e6 + a.x + a.y + 0.6, draw: () => { const v = Math.min(1, (j.t - a.t0 - a.dur) / 0.35); c.save(); aroMarcado(c, x, y, Rr * (1 + 0.25 * v), '#fff0c0', 1 - v, 0, 0, 3); c.restore(); } });
  }
  // ---- la chispa que salta del eléctrico al que le pegó
  for (const a of (j as any).fmArcos ?? []) {
    const [x0, y0] = aP(a.x0, a.y0), [x1, y1] = aP(a.x1, a.y1), u = (j.t - a.t0) / a.dur, sem = a.s + Math.floor(u * 8) * 17;
    out.push({ prof: Math.max(a.x0 + a.y0, a.x1 + a.y1) + 0.3, draw: () => { c.save(); c.globalAlpha = 1 - u * 0.6; rayo(c, x0, y0 - 22, x1, y1 - 20, sem, 2, 6); c.restore(); } });
  }
  // ---- lo que le pasó al héroe: el pulso del sin rostro (mejoras cortadas o poderes caros)
  const fh = (j as any).fmHeroe;
  if (fh && !h.muerto) {
    const [hx, hy] = aP(h.x, h.y), u = Math.min(1, (j.t - fh.t0) / fh.dur);
    out.push({ prof: -1e6 + h.x + h.y + 0.65, draw: () => {
      c.save();
      if (fh.tipo === 'mejoras') aroMarcado(c, hx, hy, 8 + 40 * u, '#b890f0', 1 - u, 0, 0, 3);
      else { const lat = 0.5 + 0.5 * Math.sin(t * 9); aroMarcado(c, hx, hy, 17 + 2 * lat, '#9a68d8', (0.85 - 0.5 * u) * (0.7 + 0.3 * lat), 6, t * 1.5, 3); }
      c.restore();
    } });
  }
  for (const m of j.monstruos) {
    if (m.muerto) continue;
    const q = m as any, fm = q.fm; if (!fm) continue;
    const [px, py] = aP(m.x, m.y), e = m.escala ?? 1, cab = py - 42 * e, pecho = py - 22 * e, seed = m.id * 13;
    const suelo = (draw: () => void, dp = 0.6) => out.push({ prof: -1e6 + m.x + m.y + dp, draw: () => { c.save(); draw(); c.restore(); } });
    const cuerpo = (draw: () => void, dp = 0.2) => out.push({ prof: m.x + m.y + dp, draw: () => { c.save(); draw(); c.restore(); } });
    // ---- el necrófago: la barra de la comida, el aro en el muerto y el rastro de lo que se cura
    if (fm.come?.fase === 'come') {
      const cm = fm.come, [cx, cy] = aP(cm.cad.x, cm.cad.y), u = cm.t / 1.5;
      suelo(() => { aroMarcado(c, cx, cy, 20 - 11 * u, '#c8e060', 0.5 + 0.45 * u, 5, t * 3, 3); });
      cuerpo(() => { barra(c, px, cab - 8, u, '#b8d848'); for (let k = 0; k < 3; k++) { const s = seed + Math.floor(t * 10) * 3 + k; punto(c, cx + (rr(s) - 0.5) * 16, cy - 4 - rr(s + 1) * 10, 2, rr(s + 2) < 0.5 ? '#a01010' : '#d8c8a8'); } });
    }
    if (fm.comio !== undefined && j.t - fm.comio < 0.7) { const u = (j.t - fm.comio) / 0.7, rosa = !!fm.desol; suelo(() => { aroMarcado(c, px, py, 8 + 24 * u, rosa ? '#ff9ab0' : '#b8e060', 1 - u, 0, 0, 3); }, 0.55); cuerpo(() => { for (let k = 0; k < 3; k++) { const x = px + (k - 1) * 9, y = cab + 10 - u * 22 - k * 3; cuadro(c, x - 1, y - 3, 3, 9, '#080604', 1 - u); cuadro(c, x - 4, y, 9, 3, '#080604', 1 - u); cuadro(c, x, y - 2, 1, 7, rosa ? '#ffc0d0' : '#d8ff90', 1 - u); cuadro(c, x - 3, y + 1, 7, 1, rosa ? '#ffc0d0' : '#d8ff90', 1 - u); } }); }
    if (fm.corto !== undefined && j.t - fm.corto < 0.5) { const u = (j.t - fm.corto) / 0.5; suelo(() => { aroMarcado(c, px, py, 6 + 18 * u, '#ff5040', 1 - u, 0, 0, 3); }, 0.55); }
    // ---- el penitente: el látigo sobre la espalda y, después, la furia (aro rojo que late y sangre que corre)
    if (fm.frenesi?.fase === 'azota') {
      const u = Math.min(1, fm.frenesi.t / 0.8);
      suelo(() => { aroMarcado(c, px, py, 10 + 14 * u, '#ff3020', 0.55 + 0.4 * u, 5, t * 4, 3); });
      cuerpo(() => { const a0 = -Math.PI * (0.95 - 1.5 * ((u * 2.5) % 1)); arcoMarcado(c, px, cab + 8, 18, a0, a0 + 1.1, '#ff6a48', 1, 0.8, 3); arcoMarcado(c, px, cab + 8, 13, a0 + 0.2, a0 + 0.9, '#ffe0c0', 0.9, 0.8, 2); for (let k = 0; k < 4; k++) { const s = seed + Math.floor(t * 14) * 5 + k; punto(c, px + (rr(s) - 0.5) * 18, pecho - 8 + rr(s + 1) * 18, 2, '#c01010'); } });
    } else if (fm.frenesi?.fase === 'furia') {
      const lat = 0.5 + 0.5 * Math.sin(t * 11 + m.id);
      suelo(() => { c.globalAlpha = 0.16 + 0.1 * lat; c.fillStyle = '#ff2010'; c.beginPath(); c.ellipse(Math.round(px), Math.round(py), 13, 6.5, 0, 0, Math.PI * 2); c.fill(); aroMarcado(c, px, py, 11 + 2 * lat, '#ff2a18', 0.7 + 0.3 * lat, 0, 0, 2); });
      cuerpo(() => { for (let k = 0; k < 4; k++) { const v = (t * 1.6 + k * 0.27 + rr(seed + k)) % 1; punto(c, px + (rr(seed + k * 2.3) - 0.5) * 16, pecho - 10 + v * 30, 2, '#d01818', 1 - v * 0.7); } });
    }
    // ---- la gárgola que despierta: grietas desde los pies, el aro de polvo y los ojos que se encienden
    if (fm.estatua && fm.despierta !== undefined) {
      const u = Math.min(1, (j.t - fm.despierta) / 0.8);
      suelo(() => {
        aroMarcado(c, px, py, 8 + 34 * u, '#b8b0a0', 1 - u * 0.6, 0, 0, 3);
        for (let k = 0; k < 7; k++) { const an = k * 0.9 + (seed % 7) * 0.3, n = Math.round(3 + u * 10); for (let i = 1; i <= n; i++) { const r = i * 2.6, x = px + Math.cos(an) * r + (rr(seed + k * 9 + i) - 0.5) * 3, y = py + Math.sin(an) * r * 0.5; cuadro(c, x - 1, y - 1, 4, 4, '#080604', 0.8); cuadro(c, x, y, 2, 2, i % 3 ? '#3a3228' : '#9a9080', 0.95); } }
      }, 0.5);
      cuerpo(() => { if (u > 0.25) { const a = Math.min(1, (u - 0.25) / 0.4), lat = 0.7 + 0.3 * Math.sin(t * 40); for (const dx of [-4, 3]) { cuadro(c, px + dx - 2, cab + 6, 7, 7, '#ff3020', 0.3 * a * lat); cuadro(c, px + dx, cab + 8, 3, 3, '#ff5030', a); cuadro(c, px + dx + 1, cab + 9, 1, 1, '#ffffff', a); } } });
    }
    // ---- el sin rostro: el aro de hasta dónde llega, los aros que se cierran sobre él y la barra del grito
    if (fm.pulso) {
      const u = Math.min(1, fm.pulso.t / fm.pulso.dur);
      suelo(() => { aroMarcado(c, px, py, 9.5 * kx, '#7a50b8', 0.28 + 0.2 * u, 12, 0, 2); for (let i = 0; i < 3; i++) { const v = (u * 1.7 + i / 3) % 1; aroMarcado(c, px, py, 8 + kx * 4 * (1 - v), '#a070e0', 0.25 + 0.7 * v, 0, 0, 3); } aroMarcado(c, px, py, 12 - 3 * u, '#d8c0ff', 0.6 + 0.4 * u, 0, 0, 3); }, 0.55);
      cuerpo(() => { barra(c, px, cab - 8, u, '#a070e0'); });
    }
    if (fm.pulsoSale !== undefined && j.t - fm.pulsoSale < 0.45) { const u = (j.t - fm.pulsoSale) / 0.45; suelo(() => { aroMarcado(c, px, py, 10 + (9.5 * kx - 10) * u, '#d8c0ff', 1 - u, 0, 0, 3); aroMarcado(c, px, py, 8 + (9.5 * kx - 8) * u * 0.85, '#7a50b8', 0.7 * (1 - u), 0, 0, 3); }, 0.55); }
    if (fm.pulsoCorto !== undefined && j.t - fm.pulsoCorto < 0.5) { const u = (j.t - fm.pulsoCorto) / 0.5; suelo(() => { aroMarcado(c, px, py, 6 + 18 * u, '#ffe080', 1 - u, 0, 0, 3); }, 0.55); }
    // ---- el que huye: el signo de alarma, el polvo o la sangre que deja y, si se lame, la barra rosa
    if (fm.huida) {
      const u = fm.huida, bandido = u.como === 'bandido';
      if (u.fase === 'corre') {
        if (j.t - u.t0 < 0.9) cuerpo(() => { exclama(c, px, cab - 6 - 3 * Math.sin(t * 20), bandido ? '#ffd860' : '#ff7050'); });
        cuerpo(() => { for (let k = 0; k < 4; k++) { const s = seed + Math.floor(t * 16) * 7 + k; punto(c, px + (rr(s) - 0.5) * 18, py - rr(s + 1) * 6, k % 2 ? 3 : 2, bandido ? '#b89860' : '#a01010', 0.8); } }, -0.1);
      } else if (u.fase === 'lame') {
        const v = Math.min(1, u.t / 1.6);
        suelo(() => { aroMarcado(c, px, py, 12 + 2 * Math.sin(t * 8), '#ff9ab0', 0.55 + 0.3 * v, 6, t * 2, 3); }, 0.55);
        cuerpo(() => { barra(c, px, cab - 8, v, '#ff9ab0'); for (let k = 0; k < 3; k++) { const w = (t * 1.2 + k / 3) % 1; punto(c, px + (rr(seed + k) - 0.5) * 14, pecho - w * 26, 2, '#ffc0d0', 1 - w); } });
      }
    }
    // ---- el guardia: el escudo (placas de acero a un brazo del cuerpo, que gira despacio) y la guardia rota
    const gu = fm.guard ? fm.guardia : null;
    if (gu && Number.isFinite(gu.a)) {
      const rota = j.t < gu.rota, baja = m.acc === 'atacar' || m.acc === 'lanzar', flash = j.t - gu.bloqueoT < 0.14;
      if (!rota) {
        out.push({ prof: m.x + m.y + 0.45, draw: () => {
          c.save(); const a = baja ? 0.4 : 1, dy = baja ? 7 : 0;
          for (let i = -4; i <= 4; i++) {
            const an = gu.a + i * 0.24, [sx, sy] = aP(m.x + Math.cos(an) * 0.95, m.y + Math.sin(an) * 0.95), y = sy - 19 * e + dy + Math.abs(i) * 0.8;
            cuadro(c, sx - 5, y - 7, 11, 15, '#06080c', 0.9 * a); cuadro(c, sx - 4, y - 6, 9, 13, flash ? '#ffffff' : i % 2 ? '#7c8896' : '#a8b4c0', a); cuadro(c, sx - 4, y - 6, 9, 3, flash ? '#ffffff' : '#e8f0f8', a * 0.95); cuadro(c, sx - 1, y - 1, 3, 3, '#3a4450', a);
          }
          if (flash) { const [sx, sy] = aP(m.x + Math.cos(gu.a) * 0.95, m.y + Math.sin(gu.a) * 0.95); aroMarcado(c, sx, sy - 19 * e, 8 + 20 * ((j.t - gu.bloqueoT) / 0.14), '#f0f4ff', 0.9, 0, 0, 2); }
          c.restore();
        } });
      } else {
        const v = (j.t - gu.rotaT);
        suelo(() => { aroMarcado(c, px, py, 13 + 2 * Math.sin(t * 8), '#ffd060', 0.55 + 0.3 * Math.sin(t * 8), 6, t, 3); }, 0.55);
        if (v < 0.7) cuerpo(() => { const [sx, sy] = aP(m.x + Math.cos(gu.a) * 0.8, m.y + Math.sin(gu.a) * 0.8); for (let k = 0; k < 7; k++) { const s = seed + k * 5; punto(c, sx + (rr(s) - 0.5) * 30 * v, sy - 15 * e + 60 * v * v - 10 + (rr(s + 1) - 0.5) * 8, 4, k % 2 ? '#7c8896' : '#c0cad4', 1 - v / 0.7); } });
      }
    }
    // ---- el que parpadea: el aro de por dónde se va, el aro y la columna de luz de dónde llega
    if (fm.tp) {
      const tp = fm.tp, [dx, dy] = aP(tp.x1, tp.y1), [ox, oy] = aP(tp.x0, tp.y0);
      if (tp.fase === 'aviso') {
        const u = tp.t / 0.6;
        suelo(() => { aroMarcado(c, ox, oy, 8 + 22 * u, '#80d0ff', 1 - u * 0.7, 0, 0, 3); aroMarcado(c, dx, dy, 40 - 26 * u, '#80d0ff', 0.5 + 0.5 * u, 0, 0, 3); aroMarcado(c, dx, dy, 14, '#e0f4ff', 0.4 + 0.5 * u, 6, t * 3, 2); }, 0.55);
        out.push({ prof: tp.x1 + tp.y1 + 0.1, draw: () => { c.save(); for (let y = 0; y < 60; y += 2) cuadro(c, dx - 3 + (rr(seed + y + Math.floor(t * 20)) < 0.5 ? 0 : 1), dy - y, 6 - Math.floor(y / 20) * 2, 1, y % 4 ? '#a0e0ff' : '#e8f8ff', u * 0.7 * (1 - y / 70)); c.restore(); } });
      } else {
        const u = tp.t / 0.3;
        suelo(() => { aroMarcado(c, dx, dy, 12 + 28 * u, '#e8f8ff', 1 - u, 0, 0, 3); }, 0.55);
        out.push({ prof: tp.x1 + tp.y1 + 0.1, draw: () => { c.save(); for (let y = 0; y < 60; y += 2) cuadro(c, dx - 3, dy - y, 6, 1, '#d0f0ff', (1 - u) * 0.7 * (1 - y / 70)); c.restore(); } });
      }
    }
    // ---- el vengativo enfurecido: el aro rojo, las llamaradas que suben y los ojos
    if (fm.fuerza) {
      const lat = 0.5 + 0.5 * Math.sin(t * 13 + m.id), u0 = j.t - fm.fuerza.t0;
      suelo(() => { c.globalAlpha = 0.14 + 0.1 * lat; c.fillStyle = '#ff1810'; c.beginPath(); c.ellipse(Math.round(px), Math.round(py), 15, 7.5, 0, 0, Math.PI * 2); c.fill(); aroMarcado(c, px, py, 14 + 2 * lat, '#e02418', 0.75 + 0.25 * lat, 0, 0, 3); if (u0 < 0.5) aroMarcado(c, px, py, 8 + 50 * (u0 / 0.5), '#ff6048', 1 - u0 / 0.5, 0, 0, 3); });
      cuerpo(() => { for (let k = 0; k < 5; k++) { const v = (t * 1.5 + k * 0.2 + rr(seed + k)) % 1, x = px + (rr(seed + k * 3.7) - 0.5) * 18; cuadro(c, x - 1, py - 4 - v * 38 * e, 4, 8, '#080604', 0.8 * (1 - v)); cuadro(c, x, py - 3 - v * 38 * e, 2, 6, k % 2 ? '#ff3020' : '#ff8030', 1 - v); } for (const dx of [-4, 3]) { cuadro(c, px + dx - 1, cab + 8, 5, 5, '#ff2010', 0.35 * lat); cuadro(c, px + dx, cab + 9, 3, 3, '#ff4020'); } });
    }
    // ---- el eléctrico: arcos chicos por el cuerpo y chispas en el piso (más seguido despierto)
    if (m.mods.includes('electrico') && !G.__electricoViejo) {
      const paso = m.estado === 'dormido' ? 5 : 9, k = Math.floor(t * paso), va = (k + m.id) % (m.estado === 'dormido' ? 3 : 1) === 0;
      if (va) cuerpo(() => {
        for (let n = 0; n < 2; n++) {
          const s = seed + k * 11 + n * 3, an = rr(s) * Math.PI * 2, r = 8 + rr(s + 1) * 8, x0 = px + Math.cos(an) * r * 0.7, y0 = pecho + Math.sin(an) * 12 * e, x1 = x0 + (rr(s + 2) - 0.5) * 22, y1 = rr(s + 3) < 0.4 ? py : y0 + (rr(s + 4) - 0.5) * 24;
          rayo(c, x0, y0, x1, y1, s * 7, 1, 4); punto(c, x1, y1, 2, '#e8f0ff');
        }
      }, 0.3);
    }
  }
  return out;
}
