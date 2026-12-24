// Lo que se ve en el mundo de las reglas de Diablo 2 (29 nov 2026): el cuerpo que dejó el héroe, el sello de la maldición que
// se abre bajo sus pies (con el hilo hasta la mano del que maldice), el glifo sobre su cabeza mientras le dura, la inmunidad que
// se quiebra y el tajo de luz del cambio de arma. Todo a puntos enteros y en el orden del mundo (cada cosa con su profundidad).
import { cuadrosHeroe, cuadrosMonstruo, dibujar, dibujarTenido } from '../motor/assets';
import { altoCabeza } from './barras_vida';
import type { Juego, Monstruo } from '../juego/mundo';
import { cadaveresEn } from '../juego/cadaveres';
import { lanzamientos, malActiva, MALES } from '../juego/maldiciones';
import { COLOR_INMUNE, inmunesDe, rotaInmunidad } from '../juego/inmunes';
import { picks } from './escena';
import { cuadroCadaver } from './cadaver_vivo';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void }
const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];

function glifoPix(c: CanvasRenderingContext2D, g: string[], x: number, y: number, s: number, color: string, a = 1) {
  c.save(); c.globalAlpha = a; x = Math.round(x); y = Math.round(y);
  c.fillStyle = '#0a0604'; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (g[j][i] === '#') c.fillRect(x + (i - 1) * s, y + (j - 1) * s, s * 3, s * 3);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (g[j][i] === '#') { c.fillStyle = j === 0 || g[j - 1][i] !== '#' ? '#fff4d8' : color; c.fillRect(x + i * s, y + j * s, s, s); }
  c.restore();
}
/** Un aro de pixel en el piso (achatado como el piso isométrico), a puntos enteros, con huecos si `corte`. */
function aroPiso(c: CanvasRenderingContext2D, px: number, py: number, r: number, color: string, a: number, corte = 0, giro = 0, g = 1) {
  c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.fillStyle = color;
  const n = Math.max(24, Math.round(r * 6.4));
  for (let i = 0; i < n; i++) { const u = i / n; if (corte && (u * corte) % 1 < 0.35) continue; const an = u * Math.PI * 2 + giro; c.fillRect(Math.round(px + Math.cos(an) * r), Math.round(py + Math.sin(an) * r * 0.5), g, g); }
  c.restore();
}
/** El velo del sello en el piso: una elipse llena, tenue, del color de la maldición. */
function veloPiso(c: CanvasRenderingContext2D, px: number, py: number, r: number, color: string, a: number) {
  c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.fillStyle = color; c.beginPath(); c.ellipse(Math.round(px), Math.round(py), r, r * 0.5, 0, 0, Math.PI * 2); c.fill(); c.restore();
}

export function itemsReglas(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number): Item[] {
  const out: Item[] = [], h = j.heroe;
  // ---- los cuerpos: el héroe caído (el último cuadro de su muerte), oscurecido, con la ceniza alrededor
  for (const { c: cad, o } of cadaveresEn(h.d, j.zona.id)) {
    const [px, py] = aP(cad.x, cad.y), dir = D8[Math.abs(Math.floor(cad.t / 997)) % 8], fs = cuadrosHeroe(h.d.clase, 'morir', dir), q = cuadroCadaver(h.d.clase, cad, dir, h.d) ?? fs[fs.length - 1];
    if (q) picks.push({ tipo: 'objeto', ref: o, x0: px - 22, y0: py - 26, x1: px + 22, y1: py + 8, prof: cad.x + cad.y });
    out.push({ prof: -1e6 + cad.x + cad.y + 0.6, draw: () => {
      // el charco de ceniza y una brasa que todavía no se apaga del todo
      c.save(); c.globalAlpha = 0.5; c.fillStyle = '#16100c'; c.beginPath(); c.ellipse(Math.round(px), Math.round(py), 20, 9, 0, 0, Math.PI * 2); c.fill(); c.restore();
      aroPiso(c, px, py, 20 + Math.sin(t * 2) * 1, '#d8c8a8', 0.45, 5, t * 0.2, 2);
    } });
    out.push({ prof: cad.x + cad.y - 0.6, draw: () => {
      if (!q) return;
      dibujar(c, q, px, py); dibujarTenido(c, q, px, py, '#1a1612', 0.45);
      const k = 0.5 + 0.5 * Math.sin(t * 3 + cad.t);
      c.fillStyle = `rgba(255,${120 + Math.round(60 * k)},40,${0.6 + 0.4 * k})`; c.fillRect(Math.round(px) - 1, Math.round(py) - 9, 2, 2);
    } });
  }
  // ---- los sellos de las maldiciones que se arman: el aro que se cierra bajo el héroe y el hilo desde la mano
  for (const l of lanzamientos(j)) {
    const d = MALES[l.tipo], [px, py] = aP(l.x, l.y), k = Math.min(1, l.t / l.dur), fin = l.fin, kf = fin ? Math.max(0, 1 - (l.tf ?? 0) / 0.5) : 1;
    const R = l.r * 22.6; // (radio en puntos del piso: una casilla mide unos 22,6 en la diagonal)
    out.push({ prof: -1e6 + l.x + l.y + 0.62, draw: () => {
      if (fin === 'cae') { veloPiso(c, px, py, R * (1 + (l.tf ?? 0)), d.color, 0.3 * kf); aroPiso(c, px, py, R * (1 + (l.tf ?? 0) * 1.5), d.color, kf, 0, 0, 2); return; }
      if (fin) { aroPiso(c, px, py, R * (0.6 + 0.4 * kf), '#6a6060', 0.6 * kf, 3, 0, 2); return; }
      // el sello: el velo que se oscurece, el aro de afuera firme (de acá hay que salir), el de adentro que se cierra girando
      veloPiso(c, px, py, R, '#000000', 0.25 + 0.2 * k); veloPiso(c, px, py, R, d.color, 0.1 + 0.18 * k);
      aroPiso(c, px, py, R, '#0a0604', 0.8, 0, 0, 3); aroPiso(c, px, py, R, d.color, 0.7 + 0.3 * k, 0, 0, 2);
      aroPiso(c, px, py, R * (1 - 0.7 * k) + 3, d.color, 0.9, 4, t * 3, 2);
      // cuatro glifos que giran hacia el centro: cuando llegan, cae
      for (let i = 0; i < 4; i++) { const an = (i / 4) * Math.PI * 2 + t * 2, rr = R * (1 - 0.8 * k); glifoPix(c, d.glifo, px + Math.cos(an) * rr - 5, py + Math.sin(an) * rr * 0.5 - 5, 2, d.color, 0.8 + 0.2 * k); }
    } });
    if (!fin && !l.m.muerto) {
      const m = l.m;
      out.push({ prof: Math.max(m.x + m.y, l.x + l.y) + 0.05, draw: () => {
        const [mx, my] = aP(m.x, m.y), x0 = mx, y0 = my - 44 * (m.escala ?? 1), n = 24;
        c.save(); c.fillStyle = d.color;
        for (let i = 0; i <= n; i++) { const u = i / n, ox = (Math.sin(u * 9 + t * 14) * 2) * (1 - Math.abs(u - 0.5) * 2); if ((i + Math.floor(t * 20)) % 3 === 0) continue; c.globalAlpha = 0.4 + 0.5 * k; c.fillRect(Math.round(x0 + (px - x0) * u + ox), Math.round(y0 + (py - 6 - y0) * u), 1, 1); }
        // la mano que maldice encendida
        c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 18); c.fillRect(Math.round(x0) - 1, Math.round(y0) - 1, 3, 3);
        c.restore();
      } });
    }
  }
  // ---- el Ceniciento lleva la brasa de los Cenicientos en el pecho (como la hebilla de Hald): un punto que late y su resplandor,
  // solo de frente (pulido visual, 30 nov 2026; `__mercSinBrasa` lo quita)
  if (!(window as any).__mercSinBrasa) for (const m of j.monstruos) {
    if (m.invocaId !== 'merc' || m.muerto || /^n/.test(m.dir)) continue;
    const [px, py] = aP(m.x, m.y), es = m.escala ?? 1, k = 0.5 + 0.5 * Math.sin(t * 3.1 + m.id);
    out.push({ prof: m.x + m.y + 0.012, draw: () => {
      // (modo B: el cuerpo del 3D es más alto que el sprite de siempre y la brasa a 31 puntos caía en la cadera; va a la misma
      // altura del cuerpo, 0,43 de lo que sube la cabeza. `__barraAlturaVieja` lo de antes)
      const fq = (globalThis as any).__modoAnim === 'b' && !(window as any).__barraAlturaVieja ? cuadrosMonstruo(m.def.sprite, 'quieto', 's')[0] : undefined;
      const alto = fq ? Math.min(150, altoCabeza(fq, fq)) * 0.43 : 31;
      const x = Math.round(px + (m.dir === 'so' || m.dir === 'o' ? -2 : m.dir === 'se' || m.dir === 'e' ? 2 : 0)), y = Math.round(py - alto * es);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.18 + 0.14 * k; c.fillStyle = '#ff7a2a'; c.fillRect(x - 2, y - 1, 5, 3); c.fillRect(x - 1, y - 2, 3, 5);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#5a1a08'; c.fillRect(x - 1, y - 1, 3, 3);
      c.fillStyle = k > 0.7 ? '#ffd070' : '#ff8a2a'; c.fillRect(x, y, 1, 1); c.fillStyle = '#e0561a'; c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 1, y, 1, 1);
      c.restore();
    } });
  }
  // ---- la maldición sobre la cabeza del héroe
  const ma = malActiva(j);
  if (ma && !h.muerto) {
    const d = MALES[ma.tipo], [px, py] = aP(h.x, h.y), k = Math.max(0, Math.min(1, ma.t / ma.total));
    out.push({ prof: h.x + h.y + 0.03, draw: () => {
      // (13 dic: en el modo B el héroe es más alto y el glifo a 80 le tapaba la cara; va sobre la cabeza. `__barraAlturaVieja` lo de antes)
      const y = py - ((globalThis as any).__modoAnim === 'b' && !(window as any).__barraAlturaVieja ? 112 : 80) + Math.sin(t * 2.5) * 1.5;
      glifoPix(c, d.glifo, px - 5, y, 2, d.color, ma.t < 1 ? 0.4 + 0.6 * (Math.floor(t * 8) % 2) : 1);
      c.fillStyle = '#0a0604'; c.fillRect(Math.round(px) - 7, Math.round(y) + 12, 14, 2); c.fillStyle = d.color; c.fillRect(Math.round(px) - 6, Math.round(y) + 12, Math.round(12 * k), 1);
    } });
  }
  // ---- la inmunidad que se quiebra: esquirlas del color del elemento que saltan del cuerpo
  for (const qb of ((j as any).quiebres ?? []) as { x: number; y: number; e: string; t: number; esc: number; id: number }[]) {
    const [px, py] = aP(qb.x, qb.y), col = COLOR_INMUNE[qb.e] ?? '#fff', u = Math.min(1, qb.t / 0.9);
    out.push({ prof: qb.x + qb.y + 0.1, draw: () => {
      c.save();
      for (let i = 0; i < 18; i++) { const an = (i / 18) * Math.PI * 2 + qb.id, v = 30 + (i * 37 % 23), x = px + Math.cos(an) * v * u, y = py - 30 * qb.esc + Math.sin(an) * v * u * 0.6 + 40 * u * u;
        c.globalAlpha = 1 - u; c.fillStyle = i % 3 ? col : '#ffffff'; c.fillRect(Math.round(x), Math.round(y), i % 4 ? 2 : 3, i % 4 ? 1 : 2); }
      // el sello roto: un rombo que se abre en cuatro
      if (u < 0.4) { c.globalAlpha = 1 - u / 0.4; c.fillStyle = col; const s = 6 + u * 30; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.fillRect(Math.round(px + ox * s) - 1, Math.round(py - 30 * qb.esc + oy * s * 0.7) - 1, 3, 3); }
      c.restore();
    } });
  }
  // ---- el cambio de arma: un tajo de luz cruzado frente al pecho
  const cm = (h as any).cambioArmaT as number | undefined;
  if (cm !== undefined && j.t - cm < 0.35 && !h.muerto) {
    const u = (j.t - cm) / 0.35, [px, py] = aP(h.x, h.y);
    out.push({ prof: h.x + h.y + 0.02, draw: () => {
      c.save(); c.globalAlpha = 1 - u; c.fillStyle = '#fff0c8';
      for (let i = -8; i <= 8; i++) { const s = i * (1 + u * 0.6); c.fillRect(Math.round(px + s), Math.round(py - 34 + s * 0.6 - u * 6), 2, 1); c.fillRect(Math.round(px - s), Math.round(py - 34 + s * 0.6 - u * 6), 2, 1); }
      c.restore();
    } });
  }
  return out;
}

/** Las gemas de inmunidad a la derecha de la barra de vida (`r` es el pintor de la barra, en sus unidades). */
export function gemasInmune(m: Monstruo, r: (x: number, y: number, w: number, h: number, c: string) => void, totW: number, totH: number) {
  const l = inmunesDe(m); if (!l.length) return;
  l.forEach((e, i) => {
    const x = totW + 1 + i * 4, roto = rotaInmunidad(m, e), col = roto ? '#5a5450' : COLOR_INMUNE[e];
    r(x, -1, 3, totH + 2, '#0b0706'); r(x, 0, 3, totH, col); if (!roto) r(x, 0, 1, 1, '#ffffff'); else r(x + 1, 0, 1, totH, '#0b0706');
  });
}
