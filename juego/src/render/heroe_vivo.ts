// El dibujo del héroe vivo (29 nov 2026, ver juego/heroe_vivo.ts): todo a puntos enteros del cuadro que se ve, recortado a
// su silueta (`mascaraDe`, render/electro.ts). Lo que va encima del sprite: el filo rojo del golpe, la sangre en la ropa y en
// el arma, el barro o el agua que suben por las botas, la nieve y la ceniza pegadas, el vaho del cansado y la Marca que sigue
// encendida en el cuerpo caído (con su luz, `luzMarca`). Además: los cuadros del gesto del reposo y de la muerte lenta
// (pintados aparte por `pintarSuelto`) y el paso que suena cuando el pie apoya, según el piso.
import type { Juego, Ent } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { mascaraDe } from './electro';
import { vivo, heroeVivo, brasaMuerte, CAE_S, GESTO_S } from '../juego/heroe_vivo';
import { pisadaHeroe, pieQueApoya } from './ambiente';
import { sonarPaso } from '../audio/pasos';
import { SENSACION } from '../juego/sensacion';
import { acc } from '../nucleo/accesible';
import { pintarSuelto, progresoPintura } from '../motor/pintor';
import { cuerpoDe, equipoVisual, firmaVisual } from '../juego/heroe';
import { GESTO_CUADROS } from '../../../src/engine/gotico/figura';
import { capaDesgaste, desgasteDe, pegarDesgaste } from './desgaste';
import { filoGolpe } from './filo_golpe';

const W_ = () => window as any;
const hsh = (a: number, b: number, c = 0) => { let x = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

// ------------------------------------------------------------------ cuadros pintados aparte: el gesto y la muerte lenta
/** Cuadros de muerte con intermedios: 22 (como los enemigos), sobre las 8 claves del motor. */
const MORIR_N = 22;
const pintados = new Map<string, Cuadro[] | 'pintando' | null>();
function pedir(j: Juego, acc: 'gesto' | 'morir', dir: string): Cuadro[] | null {
  const d = j.heroe.d, firma = (j as any).firma ?? firmaVisual(d), k = `${d.clase}|${firma}|${acc}|${dir}${acc === "gesto" && W_().__gestoSutil ? "|sutil" : ""}`;
  const v = pintados.get(k);
  if (v === undefined) {
    // (esperan a que el pintor de siempre termine: los dos a la vez se pelean los núcleos)
    if (progresoPintura < 1) return null;
    if ([...pintados.values()].some((x) => x === 'pintando')) return null;
    pintados.set(k, 'pintando');
    if (pintados.size > 40) { const k0 = pintados.keys().next().value; if (k0 !== undefined) pintados.delete(k0); }
    void pintarSuelto(cuerpoDe(d.clase), equipoVisual(d), acc, dir, acc === 'morir' ? MORIR_N : GESTO_CUADROS, acc === 'morir' ? 8 : undefined).then((fs) => { pintados.set(k, fs && fs.length ? fs : null); });
    return null;
  }
  return v === 'pintando' ? null : v;
}
(window as any).__pintadosVivo = () => [...pintados.entries()].map(([k, v]) => [k, v === 'pintando' ? 'pintando' : v ? v.length : 0]);

/**
 * Los cuadros que van en lugar de los de siempre (escena.ts, `dibujarEnt0`): el gesto si toca y está pintado, la muerte
 * lenta (con intermedios si ya se pintaron en ese rumbo; si no, los de siempre a otro ritmo). Null: los de siempre.
 */
export function cuadrosHeroeVivo(j: Juego, e: Ent, acc: string, fs: Cuadro[]): { fs: Cuadro[]; i: number } | null {
  if (!heroeVivo() || e.tipo !== 'heroe') return null;
  const h = j.heroe;
  // el gesto: se pide pintar ya a los 3 s de quieto, mirando hacia donde mira
  if (acc === 'quieto' && vivo.quietoDesde >= 0 && j.t - vivo.quietoDesde > 3 && !W_().__gestoViejo) {
    const g = pedir(j, 'gesto', e.dir);
    if (g && vivo.gestoT0 >= 0) { const u = (j.t - vivo.gestoT0) / GESTO_S; if (u < 1) return { fs: g, i: Math.min(g.length - 1, Math.floor(u * g.length)) }; }
  }
  // la muerte: cuando la vida baja de la mitad se pinta la caída con intermedios hacia donde mira (por si acaso)
  if (!h.muerto && h.vida < h.vidaMax * 0.5 && !W_().__muerteVieja) pedir(j, 'morir', e.dir);
  if (acc === 'morir' && h.muerto && !W_().__muerteVieja) {
    const m = pintados.get(`${h.d.clase}|${(j as any).firma ?? firmaVisual(h.d)}|morir|${e.dir}`);
    const lista = Array.isArray(m) ? m : fs, n = lista.length;
    // las rodillas se doblan despacio y el cuerpo se va al piso más rápido al final (u^1.35), y se queda
    const u = Math.min(1, Math.max(0, e.t) / CAE_S);
    return { fs: lista, i: Math.min(n - 1, Math.floor(Math.pow(u, 1.35) * (n - 1) + 1e-6)) };
  }
  return null;
}

// ------------------------------------------------------------------ el paso
let bestiaPaso = -1;
function pasos(j: Juego, e: Ent) {
  if (W_().__pasosViejos) return;
  const h = j.heroe, P = pisadaHeroe;
  let pie = false;
  if (P.bestia) { const medio = P.bestia === 'oso' ? 0.42 : 0.34, k = Math.floor((h.recorrido ?? 0) / medio); if ((h.acc === 'caminar' || h.acc === 'correr') && k !== bestiaPaso) { pie = bestiaPaso >= 0; bestiaPaso = k; } }
  else pie = pieQueApoya(h) >= 0;
  if (!pie) return;
  const z = j.zona, corre = h.acc === 'correr', cans = vivo.cansado;
  const eco = z.tipo === 'mazmorra' ? (/casa/.test(z.id) ? 0.35 : 1) : 0;
  sonarPaso(vivo.fam, { vol: (corre ? 0.42 : 0.32) * (SENSACION[h.d.clase]?.paso ?? 1) * (1 + 0.3 * cans), k: (corre ? 1.15 : 1) * (1 + 0.3 * cans) * (P.bestia === 'oso' ? 1.3 : 1), eco, tono: 1 - 0.12 * cans });
  (W_().__pasosHeroe ??= []).push([performance.now(), vivo.fam]); if (W_().__pasosHeroe.length > 60) W_().__pasosHeroe.shift();
}

// ------------------------------------------------------------------ lo de encima del sprite
interface Capa { key: string; cv: HTMLCanvasElement }
const capas = new WeakMap<Cuadro, Capa>();
const filos = new WeakMap<Cuadro, HTMLCanvasElement>();
const lienzo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mez = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const q4 = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 6);

/** La capa de suciedad y sangre de un cuadro, a puntos del cuadro. Se rearma solo cuando cambia lo que lleva (de a escalones). */
function capaSucia(j: Juego, q: Cuadro): HTMLCanvasElement | null {
  const M = mascaraDe(q); if (!M) return null;
  const seco = vivo.barroT < 0 ? 1 : Math.min(1, (j.t - vivo.barroT) / 25);
  const edades = vivo.manchas.map((m) => Math.min(5, Math.floor((j.t - m.t) / 8))).join('');
  const key = `${q4(vivo.barro)}${q4(seco)}${q4(vivo.mojado)}${q4(vivo.nieve)}${q4(vivo.ceniza)}${q4(vivo.polvo)}|${vivo.barroRgb}|${vivo.manchas.length}:${vivo.manchas[0]?.s ?? 0}:${edades}`;
  const c0 = capas.get(q); if (c0 && c0.key === key) return c0.cv;
  const { w, h, a, arriba, abajo } = M, alto = abajo - arriba + 1;
  const cv = c0?.cv && c0.cv.width === w && c0.cv.height === h ? c0.cv : lienzo(w, h), x = cv.getContext('2d')!;
  x.clearRect(0, 0, w, h);
  const img = x.createImageData(w, h), D = img.data;
  const pon = (i: number, c: number[], al: number) => { if (!a[i]) return; const o = i * 4, k = al + (D[o + 3] / 255) * (1 - al); if (k <= 0) return; for (let n = 0; n < 3; n++) D[o + n] = Math.round((c[n] * al + D[o + n] * (D[o + 3] / 255) * (1 - al)) / k); D[o + 3] = Math.round(k * 255); };
  const arribaLibre = (i: number) => i - w < 0 || !a[i - w];
  for (let y = arriba; y <= abajo; y++) {
    const v = (y - arriba) / alto; // 0 la cabeza, 1 los pies
    for (let xx = 0; xx < w; xx++) {
      const i = y * w + xx; if (!a[i]) continue;
      const r = hsh(xx, y, 7);
      // el agua oscurece lo de abajo (las botas y las piernas mojadas)
      if (vivo.mojado > 0.05 && v > 0.6) pon(i, (xx + y) % 5 === 0 && r < 0.3 ? [120, 140, 160] : [8, 12, 18], (xx + y) % 5 === 0 && r < 0.3 ? 0.4 * vivo.mojado : 0.42 * vivo.mojado * Math.min(1, (v - 0.6) / 0.1));
      // el barro sube por las botas: hasta un cuarto del cuerpo, más tupido abajo; mojado oscuro y con brillo, seco pardo claro y mate
      if (vivo.barro > 0.03) { const tope = 1 - (0.05 + 0.24 * vivo.barro);
        // (el color del piso es el del barro seco: mojado va a 0,55 de eso, oscuro y con algún brillo; seco se aclara y se agrieta)
        const salpica = v > tope - 0.07 && v <= tope && hsh(xx >> 1, y >> 1, 11) < 0.12 * vivo.barro;
        // un manto entero hasta un borde irregular por columna (así se lee sobre cualquier tela) y salpicaduras arriba
        const borde = tope + (1 - tope) * (0.18 + 0.32 * hsh(xx, 3, 5) + 0.15 * hsh(xx >> 1, 4, 5));
        if (v > borde || (v > tope && r < 0.35) || salpica) { const b = vivo.barroRgb, hum = mez(b.map((c) => c * 0.55), b, 0), sec = mez(b, b.map((c) => Math.min(255, c * 1.22 + 10)), 1);
          const c = mez(hum, sec, seco); pon(i, r < 0.07 && seco < 0.5 ? [150, 140, 118] : seco > 0.6 && r > 0.93 ? mez(b, [30, 22, 14], 0.6) : c, v > borde ? 0.95 : 0.85); } }
      // la nieve: en las botas y en lo que mira arriba (hombros, cabeza, el canto del arma)
      if (vivo.nieve > 0.03) { const tope = 1 - (0.04 + 0.1 * vivo.nieve);
        if ((v > tope && r < 0.6) || (arribaLibre(i) && v > 0.14 && v < 0.75 && r < 0.5 * vivo.nieve)) pon(i, r < 0.3 ? [236, 244, 255] : [196, 212, 230], 0.85); }
      // la ceniza: polvo gris regado de la cintura abajo y en lo que mira arriba
      if (vivo.ceniza > 0.03 && ((v > 0.45 && r < 0.32 * vivo.ceniza * (0.4 + v)) || (arribaLibre(i) && r < 0.4 * vivo.ceniza))) pon(i, r < 0.1 ? [150, 146, 140] : [96, 92, 88], 0.7);
      // el polvo de la arena: de las rodillas abajo
      if (vivo.polvo > 0.03 && v > 0.7 && r < 0.4 * vivo.polvo) pon(i, [150, 120, 78], 0.55);
    }
  }
  // la sangre: cada mancha cae en la silueta a su altura (u de lado a lado del cuerpo en esa fila), con su gota que baja.
  // Fresca es roja y brilla; a los 40 s es casi negra
  const hoja = q.hoja as number[] | undefined;
  for (const m of vivo.manchas) {
    const edad = Math.min(1, (j.t - m.t) / 40), c = mez([150, 14, 12], [52, 10, 8], edad), cb = mez([200, 40, 30], [70, 14, 10], edad);
    let cx = -1, cy = -1;
    if (m.arma && hoja && hoja.length >= 9) {
      const hx = q.ax + hoja[5] + (hoja[7] - hoja[5]) * m.u, hy = q.ay + hoja[6] + (hoja[8] - hoja[6]) * m.u, tramo = Math.min(5, Math.floor(m.u * 6));
      if ((hoja[4] >> tramo) & 1) { cx = Math.round(hx); cy = Math.round(hy); }
    } else {
      const y = Math.round(arriba + m.v * alto); let x0 = -1, x1 = -1;
      for (let xx = 0; xx < w; xx++) if (a[y * w + xx]) { if (x0 < 0) x0 = xx; x1 = xx; }
      if (x0 >= 0) { cx = Math.round(x0 + (x1 - x0) * m.u); cy = y; }
    }
    if (cx < 0 || cy < 0 || cx >= w || cy >= h) continue;
    const n = m.r === 2 ? 5 : 3;
    for (let k = 0; k < n; k++) { const dx = k === 0 ? 0 : Math.round((hsh(m.s, k) - 0.5) * 3), dy = k === 0 ? 0 : Math.round((hsh(m.s, k, 3) - 0.5) * 2); const xx = cx + dx, yy = cy + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) pon(yy * w + xx, k === 0 && edad < 0.3 ? cb : c, 0.92); }
    // la gota que corrió
    const largo = Math.floor(hsh(m.s, 9) * 4);
    for (let k = 1; k <= largo; k++) { const yy = cy + k; if (yy < h) pon(yy * w + cx, c, 0.85 - k * 0.12); }
  }
  x.putImageData(img, 0, 0);
  capas.set(q, { key, cv });
  return cv;
}
/** El filo de la silueta (los puntos del borde), para el destello rojo del golpe. */
function filo(q: Cuadro): HTMLCanvasElement | null {
  let f = filos.get(q); if (f) return f;
  const M = mascaraDe(q); if (!M) return null;
  f = lienzo(M.w, M.h); const x = f.getContext('2d')!, img = x.createImageData(M.w, M.h);
  for (let n = 0; n < M.borde.length; n++) { const o = M.borde[n] * 4; img.data[o] = 255; img.data[o + 1] = 36; img.data[o + 2] = 20; img.data[o + 3] = 255; }
  x.putImageData(img, 0, 0); filos.set(q, f); return f;
}

// el vaho del cansado: bocanadas de pixel que salen de la boca y suben
const vaho: { x: number; y: number; vx: number; vy: number; t: number; v: number }[] = [];
let vahoProx = 0, ultT = 0;
/** Dónde quedó la Marca en pantalla (para su luz). */
const marca = { x: 0, y: 0, k: 0 };

/** Lo llama escena.ts después de dibujar al héroe (vivo o caído). */
export function dibujarHeroeVivo(ctx: CanvasRenderingContext2D, j: Juego, e: Ent, q: Cuadro, px: number, py: number, esc: number, tiempo: number) {
  // el equipo gastado (render/desgaste.ts): va primero, debajo de la suciedad y la sangre
  if (e.tipo === 'heroe') { const [ga, gr] = desgasteDe(j.heroe.d); const cd = ga || gr ? capaDesgaste(q as any, ga, gr) : null; if (cd && !j.heroe.buffs.forma_oso && !j.heroe.buffs.forma_lobo) pegarDesgaste(ctx, cd, Math.round(px - q.ax * esc), Math.round(py - q.ay * esc), q.w * esc, q.h * esc); }
  if (!heroeVivo() || e.tipo !== 'heroe') { marca.k = 0; return; }
  const dt = Math.max(0, Math.min(0.1, tiempo - ultT)); ultT = tiempo;
  const ox = Math.round(px - q.ax * esc), oy = Math.round(py - q.ay * esc), w = q.w * esc, h = q.h * esc;
  if (!e.muerto) pasos(j, e);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  // la suciedad y la sangre
  if (!W_().__suciedadVieja && (vivo.manchas.length || vivo.barro > 0.03 || vivo.mojado > 0.05 || vivo.nieve > 0.03 || vivo.ceniza > 0.03 || vivo.polvo > 0.03)) {
    const c = capaSucia(j, q); if (c) ctx.drawImage(c, ox, oy, w, h);
  }
  // el destello rojo en el filo de la silueta: 4 cuadros (0,16 s), más fuerte y más largo el grave
  const dg = j.t - vivo.golpeT, dur = (0.12 + 0.08 * vivo.golpeK) * (W_().__filoPlano ? 1 : 1.4);
  if (!e.muerto && dg >= 0 && dg < dur && !W_().__golpeViejo) {
    const Mf = W_().__filoPlano ? null : mascaraDe(q);
    if (Mf) {
      // el filo trabajado (render/filo_golpe.ts): el canto que cae en dos tiempos, lo de adentro se apaga primero
      const u = dg / dur, k = (0.55 + 0.45 * vivo.golpeK) * Math.max(0.35, acc.destellos);
      const sx = vivo.golpeDx - vivo.golpeDy, sy = (vivo.golpeDx + vivo.golpeDy) * 0.5, l = Math.hypot(sx, sy);
      const fg = filoGolpe(q, Mf, l ? sx / l : 0, l ? sy / l : 0), x0 = ox - esc, y0 = oy - esc, W = (q.w + 2) * esc, H = (q.h + 2) * esc;
      ctx.globalAlpha = k * Math.max(0, 1 - u * 1.5) ** 0.8; ctx.drawImage(fg.dentro, x0, y0, W, H);
      ctx.globalAlpha = k * (1 - u * u); ctx.drawImage(fg.canto, x0, y0, W, H);
      // un poco de luz sumada solo al principio (el brillo del rojo, no un contorno de historieta)
      if (u < 0.45) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * 0.4 * (1 - u / 0.45); ctx.drawImage(fg.canto, x0, y0, W, H); ctx.globalCompositeOperation = 'source-over'; }
      ctx.globalAlpha = 1;
    }
    const f = Mf ? null : filo(q);
    if (f) { const k = (1 - dg / dur) * (0.55 + 0.45 * vivo.golpeK) * Math.max(0.35, acc.destellos);
      ctx.globalAlpha = k; ctx.drawImage(f, ox, oy, w, h);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * 0.5; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) ctx.drawImage(f, ox + dx, oy + dy, w, h);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  }
  // el vaho: con poca vida cada 1,1 a 1,6 s una bocanada que sale de la boca hacia donde mira
  const M = mascaraDe(q);
  if (!e.muerto && vivo.cansado > 0.3 && M && !W_().__cansancioViejo) {
    if (tiempo >= vahoProx) {
      vahoProx = tiempo + 1.1 + Math.random() * 0.5;
      const frio = j.zona.nieve || /nieve|hielo|glaciar|picos/.test(j.zona.id) ? 1 : 0.75;
      const D: Record<string, [number, number]> = { s: [0, 1], so: [-0.7, 0.7], o: [-1, 0], no: [-0.7, -0.4], n: [0, -0.4], ne: [0.7, -0.4], e: [1, 0], se: [0.7, 0.7] };
      const [dx] = D[e.dir] ?? [0, 0], bx = (M.arriba + 0.12 * (M.abajo - M.arriba)) * esc;
      for (let n = 0; n < 5; n++) vaho.push({ x: dx * 6 * esc + (Math.random() - 0.5) * 2, y: -(q.ay * esc - bx) + 2, vx: dx * (6 + Math.random() * 6), vy: -(4 + Math.random() * 6), t: -n * 0.06, v: frio * (0.6 + 0.3 * vivo.cansado) });
    }
  }
  for (let n = vaho.length - 1; n >= 0; n--) {
    const p = vaho[n]; p.t += dt; if (p.t > 1.1) { vaho.splice(n, 1); continue; } if (p.t < 0) continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96;
    const s = p.t < 0.25 ? 1 : p.t < 0.6 ? 2 : 3, al = p.v * (1 - p.t / 1.1) * (p.t < 0.6 ? 1 : 0.7);
    ctx.fillStyle = `rgba(220,228,236,${al.toFixed(3)})`; ctx.fillRect(Math.round(px + p.x), Math.round(py + p.y), s, s);
  }
  // la Marca en el caído: la brasa clavada sigue encendida (late), con sus chispas
  const bm = brasaMuerte(j);
  if (e.muerto && bm > 0 && M) {
    // el pecho del caído: el medio de la silueta, un poco hacia arriba
    let sx = 0, sy = 0, n = 0; for (let i = 0; i < M.dentro.length; i++) { const k = M.dentro[i]; sx += k % M.w; sy += (k / M.w) | 0; n++; }
    if (n) {
      const cx = Math.round(ox + (sx / n) * esc), cy = Math.round(oy + (sy / n - 2) * esc);
      marca.x = cx; marca.y = cy; marca.k = bm;
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 16 * esc); g.addColorStop(0, `rgba(255,120,40,${(0.5 * bm).toFixed(3)})`); g.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - 16 * esc, cy - 16 * esc, 32 * esc, 32 * esc);
      ctx.globalCompositeOperation = 'source-over';
      const P = Math.max(1, Math.round(esc));
      ctx.fillStyle = '#7a1a08'; ctx.fillRect(cx - 2 * P, cy - P, 5 * P, 3 * P); ctx.fillRect(cx - P, cy - 2 * P, 3 * P, 5 * P);
      ctx.fillStyle = bm > 0.85 ? '#ff9a2a' : '#e2561a'; ctx.fillRect(cx - P, cy - P, 3 * P, 3 * P);
      ctx.fillStyle = '#fff0b8'; ctx.fillRect(cx, cy, P, P);
      // una chispa que sube cada tanto
      const ch = (tiempo * 1.7) % 1; if (Math.floor(tiempo * 1.7) % 2 === 0) { ctx.fillStyle = `rgba(255,170,70,${(1 - ch).toFixed(2)})`; ctx.fillRect(cx + Math.round(Math.sin(tiempo * 5) * 2 * P), cy - Math.round(ch * 14 * P), P, P); }
    }
  } else marca.k = 0;
  ctx.restore();
}

/** La luz de la Marca sobre el caído y cuánto baja la antorcha (render/luces.ts). */
export function luzMarca(): { x: number; y: number; k: number } | null { return marca.k > 0.01 ? marca : null; }
export function antorchaMuerte(j: Juego): number {
  if (!heroeVivo() || W_().__muerteVieja || !j.heroe.muerto || vivo.muerteT < 0) return 1;
  return 1 - 0.7 * Math.min(1, (j.t - vivo.muerteT) / 1.6);
}
