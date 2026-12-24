// El primer plano del héroe en las cinemáticas: el grande de la vigilia (motor/vigilia.ts, pixel art con su equipo de
// verdad, el mismo que el jugador ve al elegirlo; casi siempre ya está en IndexedDB `marca_vigilia`). Va en la oscuridad y lo
// alumbra solo la Marca, desde abajo, en el brazo del arma: una luz roja que late, calculada con el relieve del cuadro (la
// normal de cada punto mira o no a la Marca) y que se apaga con la distancia. Lo que no mira a la luz queda en sombra.
import { ctx, W, H, RES } from '../nucleo/lienzo';
import { pedidoGrande } from './vigilia';
import { cercano, cuadroV, SEL_ENT, SEL_N, type CuadroV } from '../motor/vigilia';
import type { DatosHeroe } from '../juego/heroe';

/** Pide el grande en segundo plano (al entrar a la zona del jefe, al caer el jefe). */
export function pedirRostro(d: DatosHeroe) { try { pedidoGrande(d, 0); } catch { /* nada */ } }
/** ¿Está el reposo pintado (al menos 6 cuadros, para que respire)? */
export function rostroListo(d: DatosHeroe): boolean {
  try { const p = pedidoGrande(d, 0); let n = 0; for (let f = SEL_ENT; f < SEL_N; f++) if (p.crudos[f]) n++; return n >= 6; } catch { return false; }
}
(window as any).__rostroListo = (d?: DatosHeroe) => { const j = (window as any).__juego?.(); const h = d ?? j?.heroe?.d; return h ? rostroListo(h) : false; };

const nrm = (a: number, b: number, c: number): [number, number, number] => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
/** La luz de la Marca sobre un cuadro: dónde (la mano del arma, un poco hacia el cuerpo y adelante) y cuánto a cada punto. */
const rojos = new Map<string, { c: HTMLCanvasElement; base: HTMLCanvasElement }>();
function luzMarca(q: CuadroV, pecho = false): { c: HTMLCanvasElement; base: HTMLCanvasElement } {
  const k = q.atlas + (pecho ? '|pecho' : '') + ((window as any).__rostroOscuro ? '|o' : ''); const ya = rojos.get(k); if (ya) return ya;
  if (pecho) { const r = luzPecho(q); rojos.set(k, r); if (rojos.size > 24) rojos.delete(rojos.keys().next().value!); return r; }
  const w = q.w, h = q.h, g = q.cv.getContext('2d')!, d = g.getImageData(0, 0, w, h).data;
  const rel = q.rel ? q.rel.getContext('2d')!.getImageData(0, 0, w, h).data : null;
  // la Marca: en el antebrazo del arma (la mano que sale de la hoja, corrida hacia el pecho); sin arma, a media altura
  const hx = q.hoja ? q.ax + q.hoja[0] : w * 0.5;
  const mx = hx + (q.ax - hx) * 0.5, my = q.ay * 0.4, mz = h * 0.3, R = q.ay * 0.3;
  const out = new ImageData(w, h), o = out.data, base = new ImageData(w, h), b = base.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (d[i + 3] < 10) continue;
    let n: [number, number, number] = [0, 0, 1];
    if (rel && rel[i + 3] / 255 >= 0.3) { const n0 = rel[i] / 127.5 - 1, n1 = rel[i + 1] / 127.5 - 1, n2 = rel[i + 2] / 127.5 - 1; n = nrm((n0 - n1) * 0.7071, (n0 + n1) * 0.7071, n2); }
    else {
      // (sin relieve, que solo viene con la luz por GPU: la forma sale del brillo del propio cuadro, como un bajorrelieve,
      //  y del borde de la silueta, que mira hacia afuera)
      const lu = (xx: number, yy: number) => { const j = (Math.min(h - 1, Math.max(0, yy)) * w + Math.min(w - 1, Math.max(0, xx))) * 4; return d[j + 3] < 10 ? -0.6 : (0.3 * d[j] + 0.59 * d[j + 1] + 0.11 * d[j + 2]) / 255; };
      n = nrm((lu(x - 1, y) - lu(x + 1, y)) * 2.2, (lu(x, y - 1) - lu(x, y + 1)) * 2.2, 1);
    }
    const L = nrm(mx - x, my - y, mz), dif = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
    const dd = Math.hypot(mx - x, (my - y) * 1.1), cae = 1 / (1 + (dd / R) ** 2.2);
    // desde abajo: lo que queda por encima de la Marca recibe menos (la luz sube y se pierde), lo de abajo casi nada
    const sube = y < my ? 1 : Math.max(0, 1 - (y - my) / (q.ay * 0.16));
    const lum = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
    // el filo del arma: lo que está a dos puntos de la hoja devuelve la luz entera
    let filo = 0;
    if (q.hoja && q.hoja.length >= 4) { const x0 = q.ax + q.hoja[0], y0 = q.ay + q.hoja[1], x1 = q.ax + q.hoja[2], y1 = q.ay + q.hoja[3], vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2)), dh = Math.hypot(x0 + vx * u - x, y0 + vy * u - y); if (dh < 2.5) filo = (1 - dh / 2.5) * (1 - u * 0.6); }
    // la luz se SUMA sobre el color de verdad (no lo reemplaza): rojo de brasa por la difusa y, en el metal claro, un brillo
    const kd = Math.min(1.4, dif * cae * sube * 1.7) + filo * 0.9, esp = lum > 0.5 ? Math.pow(dif, 5) * cae * sube * 1.4 : 0;
    o[i] = Math.min(255, (d[i] * 0.95 + 70) * kd + 255 * esp); o[i + 1] = Math.min(255, (d[i + 1] * 0.38 + 12) * kd + 120 * esp); o[i + 2] = Math.min(255, (d[i + 2] * 0.22 + 4) * kd + 60 * esp); o[i + 3] = d[i + 3];
    // el cuerpo en penumbra con sus colores (la noche, fría): se lee el equipo aunque no le dé la luz
    b[i] = d[i] * 0.3; b[i + 1] = d[i + 1] * 0.3; b[i + 2] = d[i + 2] * 0.38; b[i + 3] = d[i + 3];
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.putImageData(out, 0, 0);
  const bc = document.createElement('canvas'); bc.width = w; bc.height = h; bc.getContext('2d')!.putImageData(base, 0, 0);
  const r = { c, base: bc }; rojos.set(k, r); if (rojos.size > 24) rojos.delete(rojos.keys().next().value!);
  return r;
}

/**
 * La Marca en el pecho (la intro, con el héroe de muestra): una luz chica y suave en el medio del pecho que no hace hervir el
 * grano (la tela, la malla y la piel se alumbran con su color alisado, sin normales sacadas del brillo de cada punto), la cara
 * y lo demás en penumbra fría con sus colores, y el filo rojo del contorno de arriba (cabeza y hombros), como un canto que
 * devuelve la luz de abajo.
 */
function luzPecho(q: CuadroV): { c: HTMLCanvasElement; base: HTMLCanvasElement } {
  const w = q.w, h = q.h, d = q.cv.getContext('2d')!.getImageData(0, 0, w, h).data;
  // el color alisado (caja de 5 x 5 sobre lo que no es transparente): la luz lo toma de ahí y el grano no late
  const A = (x: number, y: number) => d[(y * w + x) * 4 + 3] >= 10;
  const lis = new Float32Array(w * h * 3), R2 = 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!A(x, y)) continue; let r = 0, g = 0, b = 0, n = 0;
    for (let yy = Math.max(0, y - R2); yy <= Math.min(h - 1, y + R2); yy++) for (let xx = Math.max(0, x - R2); xx <= Math.min(w - 1, x + R2); xx++) { const j = (yy * w + xx) * 4; if (d[j + 3] < 10) continue; r += d[j]; g += d[j + 1]; b += d[j + 2]; n++; }
    const i = (y * w + x) * 3; lis[i] = r / n; lis[i + 1] = g / n; lis[i + 2] = b / n;
  }
  // dónde está la Marca: el medio del pecho
  // (intro, cuarta vuelta: salía oscuro. Ahora la Marca alumbra un poco más ancho, sube por la barbilla hasta la cara, y la
  // penumbra es más clara con una luz fría de luna arriba a la izquierda que dibuja la cara y los hombros; `__rostroOscuro` lo de antes)
  const osc = !!(window as any).__rostroOscuro;
  const mx = q.ax, my = q.ay * 0.37, R = q.ay * (osc ? 0.13 : 0.16), cab = q.ay * 0.62, top = q.ay * 0.05;
  const out = new ImageData(w, h), o = out.data, base = new ImageData(w, h), b = base.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (d[i + 3] < 10) continue;
    const li = (y * w + x) * 3, lr = lis[li], lg = lis[li + 1], lb = lis[li + 2];
    // la luz: cae suave con la distancia (el núcleo chico), más arriba que abajo (sube por el pecho y se pierde en el cuello)
    const dd = Math.hypot((x - mx) * 1.05, (y - my) * (y < my ? 0.85 : 1.25)), cae = Math.exp(-((dd / R) ** 2));
    // el filo: lo que tiene un vacío a dos puntos, de los hombros para arriba
    let filo = 0;
    if (y < cab) { for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1], [-2, -1], [2, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h || !A(xx, yy)) { filo = 1; break; } } filo *= Math.min(1, (cab - y) / (q.ay * 0.12)) * (x < mx ? 0.55 : 1); }
    // lo que sube de la Marca por el cuello a la cara: tenue, solo arriba del pecho, cerca del eje del cuerpo
    const sube = osc || y >= my ? 0 : 0.32 * Math.exp(-(((x - mx) / (q.ay * 0.11)) ** 2)) * Math.min(1, (my - y) / (q.ay * 0.08)) * Math.max(0, 1 - (my - y) / (my - top));
    const kd = Math.min(1.25, cae * 1.5 + sube);
    o[i] = Math.min(255, (lr * 1.05 + 40) * kd + 150 * filo); o[i + 1] = Math.min(255, (lg * 0.42 + 8) * kd + 34 * filo); o[i + 2] = Math.min(255, (lb * 0.26 + 2) * kd + 16 * filo); o[i + 3] = d[i + 3];
    // la penumbra: los colores de verdad, fríos y bajos (se lee la malla, la tela y la cara)
    // (lo gris, la malla y el metal, frío y algo más claro que la piel: si no, la malla a oscuras se leía como torso desnudo)
    const gris = 1 - Math.min(1, (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 60);
    if (osc) { b[i] = d[i] * (0.3 + 0.04 * gris); b[i + 1] = d[i + 1] * (0.31 + 0.08 * gris); b[i + 2] = d[i + 2] * (0.4 + 0.16 * gris); }
    else {
      // la luna: de arriba a la izquierda, más en lo alto (la cabeza, los hombros) y del lado izquierdo de la figura
      // (el color medio entre el alisado y el de cada punto: la malla a la luz fría hervía en motas azules)
      const luna = 0.16 * Math.max(0, Math.min(1, (cab * 1.15 - y) / cab)) * (x < mx ? 1 : 0.6), r0 = lr * 0.55 + d[i] * 0.45, g0 = lg * 0.55 + d[i + 1] * 0.45, b0 = lb * 0.55 + d[i + 2] * 0.45;
      b[i] = r0 * (0.5 + 0.03 * gris + luna * 0.8); b[i + 1] = g0 * (0.5 + 0.06 * gris + luna); b[i + 2] = b0 * (0.6 + 0.1 * gris + luna * 1.35);
    }
    b[i + 3] = d[i + 3];
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.putImageData(out, 0, 0);
  const bc = document.createElement('canvas'); bc.width = w; bc.height = h; bc.getContext('2d')!.putImageData(base, 0, 0);
  return { c, base: bc };
}

/**
 * El primer plano: la figura grande, de la cabeza al pecho y la mano, en la oscuridad, alumbrada por la Marca que late (`lat`,
 * 0 a 1). `k` es la entrada (la luz sube desde el negro). Devuelve false si todavía no hay nada pintado.
 */
export function dibujarRostro(d: DatosHeroe, tl: number, lat: number, k: number, pecho = false): boolean {
  const p = pedidoGrande(d, 2);
  const f = cercano(p, SEL_ENT + (Math.floor(tl * 6) % (SEL_N - SEL_ENT)), SEL_ENT, SEL_N); if (f === null) return false;
  const q = cuadroV(p, f); if (!q) return false;
  const { c, base } = luzMarca(q, pecho);
  // a puntos enteros del aparato: la figura de algo más que la pantalla de alto (se ve de la cabeza a la cintura)
  const dev = Math.max(1, Math.round((H * RES * 1.25) / q.h)), esc = dev / RES;
  const acerca = tl * 0.6;
  const x = Math.round((W * 0.5 - q.ax * esc) * RES) / RES;
  const y = Math.round((H * 0.12 - acerca) * RES) / RES;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = k; ctx.drawImage(base, 0, 0, q.w, q.h, x, y, q.w * esc, q.h * esc);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * (pecho && !(window as any).__rostroOscuro ? 0.62 + 0.5 * lat : 0.45 + 0.55 * lat);
  ctx.drawImage(c, 0, 0, q.w, q.h, x, y, q.w * esc, q.h * esc);
  // un poco más encendido cerca de la Marca en el golpe del latido (el brazo arde un instante)
  ctx.restore();
  // el resplandor de la Marca en el aire (blando: es luz), donde está en la pantalla
  const hx = pecho ? q.ax : q.hoja ? q.ax + q.hoja[0] : q.w * 0.5;
  const mx = x + (pecho ? q.ax : hx + (q.ax - hx) * 0.5) * esc, my = y + q.ay * (pecho ? 0.37 : 0.4) * esc, R = q.h * esc * (pecho ? 0.1 + 0.03 * lat : 0.18 + 0.05 * lat);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(mx, my, 0, mx, my, R); g.addColorStop(0, `rgba(255,70,24,${0.32 * k * (0.5 + 0.6 * lat)})`); g.addColorStop(1, 'rgba(120,10,0,0)');
  ctx.fillStyle = g; ctx.fillRect(mx - R, my - R, R * 2, R * 2); ctx.restore();
  (window as any).__rostroDib = { f, esc, x, y, mx, my };
  return true;
}
