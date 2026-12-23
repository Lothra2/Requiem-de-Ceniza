// La luz con forma, el pintor (23 dic 2026; sin DOM, corre en el hilo del piso). Antes cada fuego era una bola redonda pintada encima de todo: alumbraba
// el techo de la casa de adelante, la cara del muro que le da la espalda y el cuarto de al lado. Acá se arma UNA vez por fuego quieto lo que de verdad
// alcanza: por cada punto de la pantalla se busca qué se ve ahí (el piso, la cara de un muro o su tapa), qué tan de frente le da el fuego y si algo
// lo tapa en el camino (con cuatro puntos de la llama: la sombra tiene penumbra). Sale una imagen de un punto cada dos a lo ancho (así el canto de cada muro, que en esta vista baja uno cada dos, sale clavado) que se pega como la bola.
export interface DatosLuz { W: number; H: number; /** Alto de lo que tapa por celda, en puntos (0 nada). */ alt: Uint8Array; /** Lo mismo solo de muros y casas: lo que se ve como cara o tapa (una columna da sombra pero no se pinta como superficie: taparía al que está delante). */ cara: Uint8Array; /** 1 donde lo que tapa es roca viva o monte (sin caras planas: la luz la envuelve). */ org: Uint8Array; tope: number }
export interface Lampara { x: number; y: number; w: number; h: number; px: Uint8ClampedArray }
/** Lo que alumbra un fuego según la distancia (0 al pie, 1 en el borde): fuerte al lado y una cola larga y tenue. */
const PERFIL = [1, 1, 0.94, 0.84, 0.73, 0.62, 0.515, 0.42, 0.34, 0.268, 0.206, 0.153, 0.11, 0.075, 0.046, 0.022, 0];
const perfil = (t: number) => { if (t >= 1) return 0; const q = t * 16, i = q | 0; return PERFIL[i] + (PERFIL[i + 1] - PERFIL[i]) * (q - i); };
/** Cuánto llega de la luz de (lx, ly, lh) al punto (x, y, h): 0 si hay un muro, una parte si solo hay una columna o un tronco. Camina la grilla celda por celda. */
export function llega(D: DatosLuz, x: number, y: number, h: number, lx: number, ly: number, lh: number): number {
  const { W, H, alt, cara } = D; let cx = Math.floor(x), cy = Math.floor(y); const ex = Math.floor(lx), ey = Math.floor(ly), dx = lx - x, dy = ly - y, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const tdx = dx ? Math.abs(1 / dx) : 1e9, tdy = dy ? Math.abs(1 / dy) : 1e9; let tx = dx ? (dx > 0 ? cx + 1 - x : x - cx) * tdx : 1e9, ty = dy ? (dy > 0 ? cy + 1 - y : y - cy) * tdy : 1e9, t = 0, r = 1;
  for (let n = 0; n < 80; n++) {
    if (cx === ex && cy === ey) return r;
    if (tx < ty) { t = tx; tx += tdx; cx += sx; } else { t = ty; ty += tdy; cy += sy; }
    if (t >= 1 || cx < 0 || cy < 0 || cx >= W || cy >= H || (cx === ex && cy === ey)) return r;
    const o = cy * W + cx, A = alt[o]; if (A && A > h + (lh - h) * t + 2) { if (cara[o]) return 0; r *= 0.45; if (r < 0.1) return r; }
  }
  return r;
}
/** Qué se ve en ese punto del mundo en pantalla: deja en S la celda (x, y), el alto y la cara (0 piso, 1 mira a +x, 2 mira a +y, 3 tapa). La mirada
 *  baja desde lo más alto hacia atrás, celda por celda, hasta que choca con algo. */
export const S = { x: 0, y: 0, h: 0, cara: 0, org: 0, A: 0 };
export function queSeVe(D: DatosLuz, X: number, Y: number) {
  const { W, H, cara, org } = D, b = X / 32; S.org = 0; let s = (Y + D.tope + 1) / 16, h = D.tope + 1, cx = Math.floor(s + b), cy = Math.floor(s - b), entro = 0;
  for (let n = 0; n < 64; n++) {
    const sx = cx - b, sy = cy + b, sn = sx > sy ? sx : sy, hs = sn * 16 - Y;
    if (cx >= 0 && cy >= 0 && cx < W && cy < H) { const o = cy * W + cx, A = cara[o]; if (A) {
      if (entro && A + 2 >= h) { S.cara = entro; S.h = h; S.x = s + b + (entro === 1 ? 0.02 : 0); S.y = s - b + (entro === 2 ? 0.02 : 0); S.org = org[o]; S.A = A; return; }
      if (A > hs) { S.cara = 3; S.h = A; const q = (Y + A) / 16; S.x = q + b; S.y = q - b; S.org = org[o]; S.A = A; return; } } }
    if (hs <= 0) break; if (sx > sy) { cx--; entro = 1; } else { cy--; entro = 2; } s = sn; h = hs;
  }
  s = Y / 16; S.x = s + b; S.y = s - b; S.h = 0; S.cara = 0;
}
const OFF = [[0.2, 0.1], [-0.1, 0.2], [-0.2, -0.1], [0.1, -0.2]];
/** La lámpara de un fuego quieto en (lx, ly) celdas, con la llama a lh puntos del piso y un alcance de r puntos. */
export function pintarLampara(D: DatosLuz, lx: number, ly: number, lh: number, r: number, c: number[], calido: boolean): Lampara {
  const RO = (r * 1.22) / 22.6, RX = Math.ceil(RO * 22.6 / 2) * 2, RY = Math.ceil(RO * 11.3 / 2) * 2, LX = Math.round((lx - ly) * 16), LY = Math.round((lx + ly) * 8), SUBE = Math.min(120, 40 + lh + r * 0.35) & ~1, x0 = LX - RX, y0 = LY - RY - SUBE, w = RX, h = RY * 2 + SUBE, px = new Uint8ClampedArray(w * h * 4), hc = lh / 19.6;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x0 + i * 2 + 1, Y = y0 + j + 0.5; queSeVe(D, X, Y); const { x, y, cara, org } = S, hp = S.h, dx = lx - x, dy = ly - y, dh = hc - hp / 19.6, pl = Math.hypot(dx, dy), d = Math.hypot(pl, dh * 0.6); if (d >= RO) continue;
    let e = perfil(d / RO), dif: number; if (e < 0.004) continue; const l3 = Math.hypot(pl, dh) + 1e-3;
    if (org) dif = Math.max(0.1, Math.min(1, 0.46 + 0.62 * (dx + dy) / (1.414 * l3 + 0.6))) * (1 - 0.8 * Math.pow(Math.min(1, hp / Math.max(20, S.A)), 2.2)); // (la roca viva y el monte: la luz los envuelve, sin caras de cajón)
    else if (cara === 0) dif = 0.5 + 0.5 * Math.min(1, (Math.max(0.35, dh) / l3) * 2.2); else if (cara === 3) dif = dh > 0 ? 0.12 + 0.5 * Math.min(1, (dh / l3) * 1.6) : 0.05; else { const q = (cara === 1 ? dx : dy) / l3; dif = q > 0 ? 0.22 + 0.85 * Math.pow(q, 0.7) : 0.07; }
    if (dif > 0.08 && pl > 0.7) { let v = 0; const sx = org ? x + 0.9 : cara === 1 ? x + 0.12 : x, sy = org ? y + 0.9 : cara === 2 ? y + 0.12 : y; for (const o of OFF) v += llega(D, sx, sy, hp, lx + o[0], ly + o[1], lh); dif *= 0.13 + 0.87 * v / 4; }
    e = Math.min(1, e * dif * 1.12); if (e < 0.006) continue; const o = (j * w + i) * 4, cerca = Math.max(0, 1 - d / (RO * 0.42)), lejos = Math.min(1, d / RO);
    // el fuego es casi blanco al lado y se pone rojo a lo lejos; las luces frías y mágicas guardan su color
    if (calido) { px[o] = c[0] + (255 - c[0]) * cerca * 0.5; px[o + 1] = (c[1] + (225 - c[1]) * cerca * 0.45) * (1 - lejos * 0.22); px[o + 2] = (c[2] + (150 - c[2]) * cerca * 0.4) * (1 - lejos * 0.35); }
    else { px[o] = c[0] + (255 - c[0]) * cerca * 0.28; px[o + 1] = c[1] + (255 - c[1]) * cerca * 0.28; px[o + 2] = c[2] + (255 - c[2]) * cerca * 0.28; }
    px[o + 3] = e * 255;
  }
  return { x: x0, y: y0, w, h, px };
}
/** El perfil de la antorcha del héroe (el mismo de siempre: entera al medio, a la mitad en 0,6 y nada en el borde). */
const perfilH = (t: number) => (t <= 0.15 ? 1 : t >= 1 ? 0 : t < 0.6 ? 1 - ((t - 0.15) / 0.45) * 0.45 : 0.55 * (1 - (t - 0.6) / 0.4));
/** La antorcha del héroe, armada de nuevo cada cuadro en su hilo: no pasa del otro lado de los muros (queda un resto, para que el cuarto de al lado se
 *  intuya) y enciende la cara que lo mira. Un punto cada cuatro a lo ancho y cada dos a lo alto. `cx, cy` es el centro en puntos del mundo; (hx, hy) el héroe en celdas. */
export function pintarAntorcha(D: DatosLuz, hx: number, hy: number, cx: number, cy: number, r: number): Lampara {
  const x0 = Math.floor((cx - r) / 4) * 4, y0 = Math.floor((cy - r) / 2) * 2, w = Math.ceil((r * 2) / 4) + 1, h = Math.ceil((r * 2) / 2) + 1, px = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x0 + i * 4 + 2, Y = y0 + j * 2 + 1, t = Math.hypot(X - cx, Y - cy) / r; if (t >= 1) continue; let e = perfilH(t); queSeVe(D, X, Y); const { x, y, cara, org } = S, dx = hx - x, dy = hy - y, pl = Math.hypot(dx, dy);
    if (org) e *= Math.max(0.36, Math.min(1, 0.62 + 0.5 * (dx + dy) / (1.414 * pl + 1)));
    else if (cara === 0) { if (pl > 0.8) e *= 0.36 + 0.64 * llega(D, x, y, 0, hx, hy, 58); } else if (cara === 3) e *= 0.72; else { const q = (cara === 1 ? dx : dy) / (pl + 0.8); e *= q > 0.03 ? Math.min(1.12, 0.5 + 0.75 * q) * (0.4 + 0.6 * llega(D, cara === 1 ? x + 0.12 : x, cara === 2 ? y + 0.12 : y, S.h, hx, hy, 58)) : 0.42; }
    px[(j * w + i) * 4 + 3] = Math.min(255, e * 255);
  }
  return { x: x0, y: y0, w, h, px };
}
