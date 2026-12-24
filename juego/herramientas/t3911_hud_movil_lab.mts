// Propuestas del HUD Rosetón en el teléfono (19 dic 2026, rama `b3d-visual5`). SOLO propuestas: nada de esto entra al juego.
// Rick eligió el Rosetón (concepto_2: la arcada en ruinas con el rosetón de la Marca y los vitrales, más la gárgola y la doliente de
// concepto_0) y en el PC se parece, pero en el teléfono casi no cambió. Tres propuestas talladas con el mismo `Taller` del juego (y los
// orbes, la gárgola y la doliente de verdad), pintadas en pixel a puntos enteros sobre una captura real de pelea en el
// teléfono acostado (844 x 390, sin el HUD de abajo: t3910_hud_movil_fotos.cjs). Los íconos (pociones, Golpe, Poder, la reliquia de la
// clase y los números de los orbes) se toman de la misma captura con el HUD de ahora; la fila recogida, el minimapa y el dintel del jefe
// (lo de arriba, ya arreglado en las tandas 1 a 4) se copian tal cual. Cada toque mide 44 pt o más y la zona del pulgar izquierdo queda
// libre. Mide la pantalla que tapa cada una contra la de ahora.
//   npx tsx juego/herramientas/t3911_hud_movil_lab.mts      (lee y escribe en /tmp/requiem-pruebas/visual5/hud_movil/)
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { decode, encode } from 'fast-png';
import { Taller, M, enOjiva, altoOjiva, bordeOjiva, gargola, doliente } from '../src/ui/forja_taller';
import { orbeVivo } from '../src/ui/forja_orbe';

const BASE = '/tmp/requiem-pruebas/visual5/hud_movil'; mkdirSync(BASE, { recursive: true });
type Img = { w: number; h: number; d: Uint8Array };
const leer = (f: string): Img => { const p = decode(readFileSync(f)); const d = new Uint8Array(p.width * p.height * 4); const ch = p.channels;
  for (let i = 0; i < p.width * p.height; i++) for (let c = 0; c < 4; c++) d[i * 4 + c] = c < ch ? (p.data as any)[i * ch + c] : 255; return { w: p.width, h: p.height, d }; };
const guardar = (f: string, im: Img) => writeFileSync(f, encode({ width: im.w, height: im.h, data: im.d, channels: 4 }));
const copia = (im: Img): Img => ({ w: im.w, h: im.h, d: new Uint8Array(im.d) });
/** Pega un raster RGBA sobre la imagen (alfa), y marca lo tapado. */
function pegar(dst: Img, src: { w: number; h: number; data: ArrayLike<number> }, ox: number, oy: number, tap?: Uint8Array, k = 1) {
  ox = Math.round(ox); oy = Math.round(oy);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const X = ox + x, Y = oy + y; if (X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue;
    const s = (y * src.w + x) * 4, a = (src.data[s + 3] / 255) * k; if (a <= 0) continue; const o = (Y * dst.w + X) * 4;
    for (let c = 0; c < 3; c++) dst.d[o + c] = Math.round(src.data[s + c] * a + dst.d[o + c] * (1 - a));
    if (tap && a > 0.5) tap[Y * dst.w + X] = 1; }
}
/** Un pedazo de la captura (un círculo o un rectángulo) para pegarlo en otro sitio: los íconos del HUD de ahora. */
function recorte(im: Img, x0: number, y0: number, w: number, h: number, circ = false, quitar?: Img, sinOscuro = false) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y; if (X < 0 || Y < 0 || X >= im.w || Y >= im.h) continue;
    if (circ && Math.hypot(x + 0.5 - w / 2, y + 0.5 - h / 2) > w / 2) continue; const s = (Y * im.w + X) * 4, o = (y * w + x) * 4;
    // (con `quitar`: solo lo que difiere del mundo, el ícono sin el fondo)
    if (quitar) { const dif = Math.abs(im.d[s] - quitar.d[s]) + Math.abs(im.d[s + 1] - quitar.d[s + 1]) + Math.abs(im.d[s + 2] - quitar.d[s + 2]); if (dif < 40) continue; }
    // (con `sinOscuro`: sin el fondo oscuro de la casilla de ahora, que tapaba el vitral de la propuesta)
    if (sinOscuro && Math.max(im.d[s], im.d[s + 1], im.d[s + 2]) < 52) continue;
    data[o] = im.d[s]; data[o + 1] = im.d[s + 1]; data[o + 2] = im.d[s + 2]; data[o + 3] = 255; }
  return { w, h, data };
}
/** Lo que tapa una imagen: donde difiere del mundo sin HUD y el mundo no se movió solo (mundo contra mundo2). */
function tapado(im: Img, mundo: Img, mundo2: Img, y0 = 0, y1 = im.h) {
  // (sin el cartel del nivel de la izquierda: es la pista del rosetón tocado en la captura, no el HUD)
  let n = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < im.w; x++) { if (x < 156 && y >= 234 && y < 294) continue; const i = (y * im.w + x) * 4;
    const d = Math.max(Math.abs(im.d[i] - mundo.d[i]), Math.abs(im.d[i + 1] - mundo.d[i + 1]), Math.abs(im.d[i + 2] - mundo.d[i + 2]));
    const q = Math.max(Math.abs(mundo2.d[i] - mundo.d[i]), Math.abs(mundo2.d[i + 1] - mundo.d[i + 1]), Math.abs(mundo2.d[i + 2] - mundo.d[i + 2]));
    if (d > 24 && q <= 12) n++; }
  return n / (im.w * im.h);
}

// ---------------------------------------------------------------- la disposición de ahora (los toques, en puntos de la captura)
// (de disposicionForja en hud_forja_tactil.ts con el teléfono de 844 x 390: lo mismo que mide t3910 en hud.json)
const W = 844, H = 390;
const O = 66, orbV: [number, number] = [73, 341], orbM: [number, number] = [771, 341], rA = 114, ANG = [180, 212, 238, 264, 290];
const en = (a: number, r = rA): [number, number] => [orbM[0] + Math.cos((a * Math.PI) / 180) * r, orbM[1] + Math.sin((a * Math.PI) / 180) * r];
const GOLPE = en(180), HABS = ANG.slice(1).map((a) => en(a)), AGRESIVO = en(264, 167);
const CINTO = { x: 321, y: 326, P: 46, gap: 6 }, RELIQUIA = [321, 282, 202, 34];
const XP = [122, 385, 600, 3];

type Toque = { id: string; x: number; y: number; w: number; h: number };
type Prop = { id: string; nombre: string; linea: string[]; tl: Taller; orbes: { cx: number; cy: number; r: number; tipo: 'vida' | 'mana' }[]; sello: [number, number] | null; iconos: { de: 'golpe' | 'poder' | 'hab' | 'calmo'; i?: number; cx: number; cy: number; r: number }[]; cinto: { x: number; y: number; P: number; gap: number }; reliquia: [number, number]; xp: number[]; vivo: (x: number, y: number) => number; toques: Toque[]; joy: number[] };

// ---------------------------------------------------------------- piezas talladas
/** El marco del orbe del concepto: remate en punta (ojiva alta), pilares rotos con pináculo, aro de hierro con remaches, púas en cruz. */
function casa(tl: Taller, cx: number, oy: number, R: number, alto = 1.62, pilares = true, abierto = true) {
  const a = R + 9, rho = a * alto, ys = oy - R * 0.45, ap = ys - altoOjiva(a, rho), B = tl.h;
  if (pilares) for (const s of [-1, 1]) { const px = cx + s * (R + 10), top = oy - R * 0.55;
    tl.caja(px - 4, top, 8, B - top, M.RUINA, 3, 2, { alto: 3 }); tl.capsula(px, top, px, top - 12, 2.6, 0.6, M.RUINA, 5, 1); }
  tl.forma(cx - a, ap, cx + a, oy, (x, y) => enOjiva(x, y, cx, ys, a, rho, oy), M.RUINA, 2, 3, { alto: 5 });
  tl.forma(cx - a + 5, ap + 5, cx + a - 5, oy, (x, y) => enOjiva(x, y, cx, ys, a - 5, (a - 5) * alto, oy), M.HUECO, 2, 2, { hundido: true, alto: 3, modo: 'set' });
  if (!abierto) { const tc = (ys + ap) / 2 + 3, tr = Math.max(3, (a - 5) * 0.28); for (const [qx, qy] of [[0, -tr * 0.9], [-tr * 0.85, tr * 0.45], [tr * 0.85, tr * 0.45]]) tl.anillo(cx + qx, tc + qy, tr - 1.6, tr + 0.3, M.HIERRO, 4, 1.4); }
  for (const [px, py] of bordeOjiva(cx, ys, a, rho, 8)) { if (py > ys - 10) continue; tl.capsula(px - 1, py, px - 3, py - 3, 1.4, 0.5, M.RUINA, 6, 1); tl.capsula(2 * cx - px + 1, py, 2 * cx - px + 3, py - 3, 1.4, 0.5, M.RUINA, 6, 1); }
  tl.capsula(cx, ap + 2, cx, ap - 10, 2, 0.8, M.HIERRO, 7, 1);
  tl.caja(cx - R - 6, oy, 2 * R + 12, B - oy, M.RUINA, 2, 3, { alto: 4, modo: 'set' });
  // (abierto: el arco en ruinas deja ver el mundo por dentro; antes del aro del orbe)
  if (abierto) for (let y = Math.floor(ap + 5); y < oy - R - 12; y++) for (let x = Math.floor(cx - a + 6); x <= cx + a - 6; x++) if (enOjiva(x, y, cx, ys, a - 6, (a - 6) * alto, oy) && tl.den(x, y)) { const i = y * tl.w + x; if (tl.mat[i] === M.HUECO || tl.mat[i] === M.HIERRO) { tl.mat[i] = 0; tl.alt[i] = 0; } }
  tl.anillo(cx, oy, R + 1, R + 11, M.RUINA, 5, 4); tl.anillo(cx, oy, R + 2, R + 8, M.HIERRO, 6, 3);
  for (let q = 0; q < 10; q++) { const an = (q / 10) * Math.PI * 2 + 0.3; tl.elipsoide(cx + Math.cos(an) * (R + 5), oy + Math.sin(an) * (R + 5), 1.3, 1.3, 2, M.HIERRO, 9, 0); }
  for (const an of [Math.PI, 0, Math.PI * 0.75, Math.PI * 0.25]) { const c = Math.cos(an), sn = Math.sin(an), r0 = R + 9, l = an === 0 || an === Math.PI ? 11 : 7; tl.capsula(cx + c * r0, oy + sn * r0, cx + c * (r0 + l), oy + sn * (r0 + l), 2.2, 0.4, M.HIERRO, 10, 1); }
  return { ap, ys, a };
}
/** Un rosetón: rueda de piedra con dovelas, plomo en pétalos y vidrio del material dado; `vivos` anota el vidrio que tiene luz detrás. */
function rueda(tl: Taller, mx: number, my: number, Rr: number, vid: number, petalos = 8, vivos?: [number, number, number][]) {
  const Rv = Rr - 4;
  tl.anillo(mx, my, Rv - 1, Rr + 1, M.RUINA, 12, 5); tl.anillo(mx, my, Rr - 3, Rr - 1.5, M.RUINA, 15, 1.2);
  for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2 + Math.PI / 12; tl.elipsoide(mx + Math.cos(an) * (Rr + 1), my + Math.sin(an) * (Rr + 1), 1.8, 1.8, 2.2, M.RUINA, 14, 1); }
  for (let y = Math.floor(my - Rv); y <= my + Rv; y++) for (let x = Math.floor(mx - Rv); x <= mx + Rv; x++) { const d = Math.hypot(x + 0.5 - mx, y + 0.5 - my); if (d > Rv) continue;
    const an = Math.atan2(y + 0.5 - my, x + 0.5 - mx), fr = ((an / (Math.PI * 2)) * petalos + petalos + 0.5) % 1, plomo = Math.abs(fr - 0.5) * d * (6.2 / petalos) < 0.55 || d > Rv - 1.1 || Math.abs(d - Rv * 0.45) < 0.6;
    tl.pon(x, y, plomo ? 9 : 6, plomo ? M.HIERRO : vid, 'set'); }
  vivos?.push([mx, my, Rv]);
}
/** Un vitral en ojiva (lanceta) con su plomo, en un marco de piedra: el fondo de un toque. */
function lanceta(tl: Taller, cx: number, cy: number, w: number, h: number, vid: number, vivos?: [number, number, number][], marco = 3) {
  const a = w / 2 + marco, rho = a * 1.45, yb = cy + h / 2 + marco, ys = cy - h / 2 + a * 0.6, ap = ys - altoOjiva(a, rho);
  tl.forma(cx - a, ap, cx + a, yb, (x, y) => enOjiva(x, y, cx, ys, a, rho, yb), M.RUINA, 3, 2, { alto: 3 });
  const ai = w / 2, ri = ai * 1.45;
  for (let y = Math.floor(ap); y <= yb; y++) for (let x = Math.floor(cx - ai); x <= cx + ai; x++) { if (!enOjiva(x, y, cx, ys, ai, ri, yb - marco)) continue;
    const plomo = Math.abs(x + 0.5 - cx) < 0.6 || ((y - Math.floor(ap)) % 9 === 0) || ((x + y) % 11 === 0 && (y % 3 === 0));
    tl.pon(x, y, plomo ? 6 : 4, plomo ? M.HIERRO : vid, 'set'); }
  vivos?.push([cx, cy, Math.max(w, h)]);
}
/** El medallón redondo de un toque: aro de hierro y vidrio con plomo radial. */
function medallon(tl: Taller, cx: number, cy: number, r: number, vid: number, vivos?: [number, number, number][]) {
  tl.anillo(cx, cy, r - 2, r + 4, M.RUINA, 4, 3); tl.anillo(cx, cy, r - 3, r + 1, M.HIERRO, 6, 2.4);
  for (let y = Math.floor(cy - r + 2); y <= cy + r - 2; y++) for (let x = Math.floor(cx - r + 2); x <= cx + r - 2; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > r - 2.5) continue;
    const an = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), fr = ((an / (Math.PI * 2)) * 6 + 6.5) % 1, plomo = (Math.abs(fr - 0.5) * d * 1.04 < 0.5 && d > r * 0.55) || Math.abs(d - r * 0.55) < 0.6;
    tl.pon(x, y, plomo ? 7 : 4, plomo ? M.HIERRO : vid, 'set'); }
  vivos?.push([cx, cy, r]);
}
const vivoDe = (vivos: [number, number, number][], f = 0.7) => (x: number, y: number) => (vivos.some(([cx, cy, r]) => Math.abs(x - cx) <= r + 1 && Math.abs(y - cy) <= r + 6) ? f : 0);
/** Una escultura a una escala, pegada con su pie en (px, py). */
function escultura(tl: Taller, cual: 'gargola' | 'doliente', f: number, s: number, px: number, py: number) {
  const e = cual === 'gargola' ? gargola(f, s) : doliente(f, s, false); tl.pegar(e.t, Math.round(px - e.pie[0]), Math.round(py - e.pie[1]), 6); return e;
}

// ---------------------------------------------------------------- las tres propuestas
const VIDS = [M.V_VERDE, M.V_AMBAR, M.V_MORADO, M.V_AZUL];
function base(): { tl: Taller; vivos: [number, number, number][] } { return { tl: new Taller(W, H), vivos: [] }; }
const habToques = (hs: [number, number][], r: number): Toque[] => hs.map(([x, y], i) => ({ id: i ? `hab${i}` : 'poder', x: x - r, y: y - r, w: 2 * r, h: 2 * r }));

/** 1. La arcada del concepto: el rosetón de la Marca al centro sobre la reliquia y el cinturón en vitrales, arbotantes de hierro hasta las casas. */
function propuesta1(): Prop {
  const { tl, vivos } = base(); const R = O / 2;
  // la cornisa baja en ruinas de punta a punta (8 puntos) con sillares y mellas
  tl.caja(-4, H - 8, W + 8, 12, M.RUINA, 0, 3, { alto: 3 }); tl.sillares(0, H - 7, W, 7, 7, 30, 11);
  casa(tl, orbV[0], orbV[1], R); casa(tl, orbM[0], orbM[1], R);
  // el rosetón de la Marca al centro, con su bloque de sillares y dos pilares de punta rota
  const mx = W / 2, my = 254, Rr = 30;
  tl.caja(mx - Rr - 14, my - 6, 2 * Rr + 28, 30, M.RUINA, 2, 3, { alto: 3 });
  for (const s of [-1, 1]) { const px = mx + s * (Rr + 11); tl.caja(px - 4, my - Rr - 4, 8, Rr + 30, M.RUINA, 3, 2, { alto: 3 }); tl.capsula(px, my - Rr - 4, px + s * 2, my - Rr - 16, 2.8, 0.6, M.RUINA, 5, 1); }
  rueda(tl, mx, my, Rr, M.V_ROJO, 8, vivos);
  // la reliquia bajo el rosetón y el cinturón en cuatro lancetas (verde, ámbar, morado, azul)
  const [rx, ry, rw, rh] = RELIQUIA; tl.caja(rx - 6, ry - 4, rw + 12, rh + 8, M.RUINA, 2, 3, { alto: 3 }); tl.caja(rx - 2, ry - 1, rw + 4, rh + 2, M.HUECO, 5, 1, { hundido: true, alto: 3, modo: 'set' });
  tl.caja(CINTO.x - 10, CINTO.y - 8, 4 * CINTO.P + 3 * CINTO.gap + 20, H - CINTO.y + 8, M.RUINA, 1, 3, { alto: 3 });
  for (let i = 0; i < 4; i++) lanceta(tl, CINTO.x + i * (CINTO.P + CINTO.gap) + CINTO.P / 2, CINTO.y + CINTO.P / 2, CINTO.P - 6, CINTO.P - 6, VIDS[i]!, vivos, 2);
  // los arbotantes: nervio de hierro con espinas de cada casa al rosetón (finos: tapan poco y no son de tocar)
  for (const s of [-1, 1]) { const x0 = s < 0 ? orbV[0] + R + 12 : GOLPE[0] - 40, y0 = 300, x1 = mx + s * (Rr + 14), y1 = my - 6;
    const pts: [number, number][] = []; for (let k = 0; k <= 30; k++) { const u = k / 30, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 26; pts.push([x, y]); }
    for (let k = 0; k < pts.length - 1; k++) tl.capsula(pts[k]![0], pts[k]![1], pts[k + 1]![0], pts[k + 1]![1], 2.2, 2.2, M.HIERRO, 6, 1.4);
    for (let k = 3; k < pts.length - 2; k += 4) tl.capsula(pts[k]![0], pts[k]![1], pts[k]![0] + 1, pts[k]![1] - 5, 1.2, 0.3, M.HIERRO, 7, 1); }
  // la rueda de acción: Golpe en un rosetón chico de brasa, Poder y los atajos en medallones de vitral, con su banda de piedra
  const r0 = 35; rueda(tl, GOLPE[0], GOLPE[1], r0, M.V_ROJO, 8, vivos);
  HABS.forEach(([x, y], i) => medallon(tl, x, y, 24, [M.V_AZUL, M.V_VERDE, M.V_AMBAR, M.V_MORADO][i]!, vivos));
  medallon(tl, AGRESIVO[0], AGRESIVO[1], 22, M.V_GRIS, vivos);
  // la gárgola sobre la casa de la vida, la doliente con su vela sobre la del maná (chicas: el teléfono es chico)
  escultura(tl, 'gargola', 0.62, 1, orbV[0] - 4, orbV[1] - R - 6);
  escultura(tl, 'doliente', 0.52, -1, orbM[0] + 6, orbM[1] - R - 6);
  tl.romper(0, W, 17, 3, 16); tl.musgo(43, 0.45);
  return { id: 'p1_arcada', nombre: 'La arcada', linea: ['La arcada del concepto: el rosetón de la Marca al centro sobre la reliquia, el cinturón en cuatro lancetas de color y arbotantes de hierro', 'que lo unen a las casas de los orbes (gárgola arriba de la vida, doliente con su vela arriba del maná); Golpe en un rosetón de brasa.'],
    tl, orbes: [{ cx: orbV[0], cy: orbV[1], r: R - 4, tipo: 'vida' }, { cx: orbM[0], cy: orbM[1], r: R - 4, tipo: 'mana' }], sello: [mx, my],
    iconos: [{ de: 'golpe', cx: GOLPE[0], cy: GOLPE[1], r: 24 }, ...HABS.map(([x, y], i) => ({ de: (i ? 'hab' : 'poder') as any, i, cx: x, cy: y, r: 17 })), { de: 'calmo', cx: AGRESIVO[0], cy: AGRESIVO[1], r: 16 }],
    cinto: CINTO, reliquia: [RELIQUIA[0]!, RELIQUIA[1]!], xp: XP, vivo: vivoDe(vivos),
    toques: [{ id: 'golpe', x: GOLPE[0] - 35, y: GOLPE[1] - 35, w: 70, h: 70 }, ...habToques(HABS, 23), { id: 'calmo', x: AGRESIVO[0] - 22, y: AGRESIVO[1] - 22, w: 44, h: 44 }, ...[0, 1, 2, 3].map((i) => ({ id: `poc${i}`, x: CINTO.x + i * (CINTO.P + CINTO.gap), y: CINTO.y, w: CINTO.P, h: CINTO.P })), { id: 'marca', x: mx - 22, y: my - 22, w: 44, h: 44 }],
    joy: [orbV[0] + R + 22, 150, CINTO.x - 30, H - 14] };
}

/** 2. La rueda es el rosetón: la acción en un cuarto de rosetón de vitral alrededor del maná; la Marca en el tímpano de la vida; el cinturón bajo un hastial. */
function propuesta2(): Prop {
  const { tl, vivos } = base(); const R = O / 2;
  const cv = casa(tl, orbV[0], orbV[1], R, 2.1, true, false); casa(tl, orbM[0], orbM[1], R, 1.4, false, false);
  // la Marca en el tímpano de la casa de la vida (más grande que ahora: el rosetón se lee como rosetón)
  const mx = orbV[0], my = orbV[1] - R - 26; rueda(tl, mx, my, 20, M.V_ROJO, 8, vivos);
  // el cuarto de rosetón: la banda de piedra de 168° a 300° con tracería de hierro y pétalos de vitral entre los medallones
  { const cx = orbM[0], cy = orbM[1], r1 = rA + 30, r0 = R + 10, a0 = (170 * Math.PI) / 180, a1 = (300 * Math.PI) / 180;
    const enArco = (x: number, y: number, ra: number, rb: number) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); if (a < 0) a += Math.PI * 2; return d >= ra && d <= rb && a >= a0 && a <= a1; };
    // el canto de piedra de afuera y los pétalos (cada uno un vidrio de su color entre dos nervios)
    tl.forma(cx - r1 - 6, cy - r1 - 6, cx + r1 + 6, cy + 6, (x, y) => enArco(x, y, r1 - 7, r1 + 3), M.RUINA, 3, 3, { alto: 4 });
    const pet = [M.V_ROJO, M.V_AZUL, M.V_VERDE, M.V_AMBAR, M.V_MORADO];
    for (let y = Math.floor(cy - r1); y <= cy; y++) for (let x = Math.floor(cx - r1); x <= Math.min(W - 1, cx + r1); x++) { if (!enArco(x, y, r0, r1 - 7)) continue;
      let a = (Math.atan2(y + 0.5 - cy, x + 0.5 - cx) * 180) / Math.PI; if (a < 0) a += 360; const k = ANG.reduce((m, q, i) => (Math.abs(q - a) < Math.abs(ANG[m]! - a) ? i : m), 0);
      const nervio = ANG.slice(0, 4).some((q, i) => Math.abs(a - (q + ANG[i + 1]!) / 2) * Math.hypot(x - cx, y - cy) * 0.0175 < 1.2) || Math.abs(Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - (r0 + 4)) < 1.2;
      // (el pétalo es vidrio apagado y fino: casi del mundo; tapa poco)
      if (nervio) tl.pon(x, y, 6, M.HIERRO, 'set'); else if ((x * 3 + y * 5) % 17 === 0 && Math.hypot(x - cx, y - cy) > r0 + 6) tl.pon(x, y, 3, pet[k]!, 'set'); }
    rueda(tl, GOLPE[0], GOLPE[1], 35, M.V_ROJO, 8, vivos);
    HABS.forEach(([x, y], i) => medallon(tl, x, y, 24, [M.V_AZUL, M.V_VERDE, M.V_AMBAR, M.V_MORADO][i]!, vivos));
    medallon(tl, AGRESIVO[0], AGRESIVO[1], 22, M.V_GRIS, vivos); }
  // el hastial del centro (como el del concepto_0): un arco apuntado sobre la reliquia, el cinturón en nichos
  { const cx = W / 2, ga = 34, grho = ga * 1.5, gys = RELIQUIA[1]! - 2, gap0 = gys - altoOjiva(ga, grho);
    // (el hastial: la bandeja de piedra sube hasta la reliquia y encima una corona en punta, chica, con su trébol de hierro)
    tl.caja(CINTO.x - 12, RELIQUIA[1]! - 6, 4 * CINTO.P + 3 * CINTO.gap + 24, H - RELIQUIA[1]! + 6, M.RUINA, 1, 3, { alto: 4 });
    tl.forma(cx - ga, gap0, cx + ga, gys + 2, (x, y) => enOjiva(x, y, cx, gys, ga, grho, gys + 2), M.RUINA, 2, 3, { alto: 4 });
    tl.forma(cx - ga + 5, gap0 + 5, cx + ga - 5, gys, (x, y) => enOjiva(x, y, cx, gys, ga - 5, (ga - 5) * 1.5, gys), M.HUECO, 3, 2, { hundido: true, alto: 2, modo: 'set' });
    const top = gys - 14;
    const [rx, ry, rw, rh] = RELIQUIA; tl.caja(rx - 2, ry - 1, rw + 4, rh + 2, M.HUECO, 5, 1, { hundido: true, alto: 3, modo: 'set' });
    for (let i = 0; i < 4; i++) { const px = CINTO.x + i * (CINTO.P + CINTO.gap); tl.forma(px - 2, CINTO.y - 10, px + CINTO.P + 2, CINTO.y + CINTO.P + 2, (x, y) => enOjiva(x, y, px + CINTO.P / 2, CINTO.y + 8, CINTO.P / 2 + 2, (CINTO.P / 2 + 2) * 1.4, CINTO.y + CINTO.P + 2), M.HIERRO, 4, 1, { alto: 1.5, modo: 'set' });
      tl.forma(px, CINTO.y - 8, px + CINTO.P, CINTO.y + CINTO.P, (x, y) => enOjiva(x, y, px + CINTO.P / 2, CINTO.y + 8, CINTO.P / 2, (CINTO.P / 2) * 1.4, CINTO.y + CINTO.P), VIDS[i]!, 3, 1, { hundido: true, alto: 2, modo: 'set' }); vivos.push([px + CINTO.P / 2, CINTO.y + CINTO.P / 2, CINTO.P / 2]); } }
  // la gárgola agazapada en el hombro de la casa de la vida, mirando al centro
  escultura(tl, 'gargola', 0.6, 1, orbV[0] + R + 14, orbV[1] - R + 10);
  void cv;
  tl.romper(0, W, 23, 3, 16); tl.musgo(47, 0.4);
  return { id: 'p2_rueda', nombre: 'La rueda es el rosetón', linea: ['La rueda de acción es un cuarto de rosetón de vitral alrededor del maná (pétalos de color entre nervios de hierro, Golpe en el ojo de brasa);', 'la Marca es el rosetón del tímpano de la casa de la vida, con la gárgola en su hombro; el cinturón en nichos de vitral bajo un hastial. Sin doliente.'],
    tl, orbes: [{ cx: orbV[0], cy: orbV[1], r: R - 4, tipo: 'vida' }, { cx: orbM[0], cy: orbM[1], r: R - 4, tipo: 'mana' }], sello: [mx, my],
    iconos: [{ de: 'golpe', cx: GOLPE[0], cy: GOLPE[1], r: 24 }, ...HABS.map(([x, y], i) => ({ de: (i ? 'hab' : 'poder') as any, i, cx: x, cy: y, r: 17 })), { de: 'calmo', cx: AGRESIVO[0], cy: AGRESIVO[1], r: 16 }],
    cinto: CINTO, reliquia: [RELIQUIA[0]!, RELIQUIA[1]!], xp: XP, vivo: vivoDe(vivos),
    toques: [{ id: 'golpe', x: GOLPE[0] - 35, y: GOLPE[1] - 35, w: 70, h: 70 }, ...habToques(HABS, 23), { id: 'calmo', x: AGRESIVO[0] - 22, y: AGRESIVO[1] - 22, w: 44, h: 44 }, ...[0, 1, 2, 3].map((i) => ({ id: `poc${i}`, x: CINTO.x + i * (CINTO.P + CINTO.gap), y: CINTO.y, w: CINTO.P, h: CINTO.P })), { id: 'marca', x: mx - 22, y: my - 22, w: 44, h: 44 }],
    joy: [orbV[0] + R + 22, 150, CINTO.x - 30, H - 14] };
}

/** 3. Dos torres y nada en medio: los orbes en torres finas (gárgola y doliente arriba), el cinturón en faroles colgados de una cadena. */
function propuesta3(): Prop {
  const { tl, vivos } = base(); const R = O / 2;
  // las torres: casa alta y angosta, la Marca de ventana sobre la vida, una lanceta azul sobre el maná
  casa(tl, orbV[0], orbV[1], R, 4.2, false, true); casa(tl, orbM[0], orbM[1], R, 4.2, false, true);
  const mx = orbV[0], my = orbV[1] - R - 34; rueda(tl, mx, my, 24, M.V_ROJO, 8, vivos);
  lanceta(tl, orbM[0], orbM[1] - R - 30, 16, 26, M.V_AZUL, vivos, 3);
  escultura(tl, 'gargola', 0.55, 1, orbV[0] + 2, orbV[1] - R - 70);
  escultura(tl, 'doliente', 0.5, -1, orbM[0] + 2, orbM[1] - R - 60);
  // el cinturón: cuatro faroles de hierro con vidrios de color, colgados de una cadena que cae en guirnalda (sin bandeja)
  { const y0 = CINTO.y - 18; const pts: [number, number][] = []; for (let k = 0; k <= 40; k++) { const u = k / 40, x = CINTO.x - 26 + (4 * CINTO.P + 3 * CINTO.gap + 52) * u; pts.push([x, y0 + Math.sin(u * Math.PI) * 6]); }
    for (let k = 0; k < pts.length - 1; k += 1) tl.elipsoide(pts[k]![0], pts[k]![1], k % 2 ? 1.6 : 1.1, k % 2 ? 1.1 : 1.6, 1.4, M.HIERRO, 6, 0);
    for (let i = 0; i < 4; i++) { const px = CINTO.x + i * (CINTO.P + CINTO.gap), cx = px + CINTO.P / 2;
      tl.capsula(cx, y0 + 3, cx, CINTO.y - 2, 1, 1, M.HIERRO, 6, 1);
      tl.caja(px + 2, CINTO.y - 3, CINTO.P - 4, 4, M.HIERRO, 5, 1, { alto: 2 }); tl.caja(px + 4, CINTO.y + CINTO.P - 3, CINTO.P - 8, 4, M.HIERRO, 5, 1, { alto: 2 });
      for (const q of [px + 3, px + CINTO.P - 5]) tl.caja(q, CINTO.y, 2, CINTO.P - 2, M.HIERRO, 5, 0.6, { alto: 1.5 });
      for (let y = CINTO.y + 1; y < CINTO.y + CINTO.P - 3; y++) for (let x = px + 5; x < px + CINTO.P - 5; x++) if ((x + y) % 2 === 0) tl.pon(x, y, 3, VIDS[i]!, 'set');
      vivos.push([cx, CINTO.y + CINTO.P / 2, CINTO.P / 2]); }
    // la reliquia en un marco de hierro fino colgado de la misma cadena
    const [rx, ry, rw, rh] = RELIQUIA; const yR = ry - 16; tl.caja(rx - 3, yR - 2, rw + 6, rh + 4, M.HIERRO, 4, 1, { alto: 2 }); tl.caja(rx - 1, yR, rw + 2, rh, M.HUECO, 5, 1, { hundido: true, alto: 2, modo: 'set' }); }
  // la acción: medallones de vitral sueltos, unidos por un aro fino de hierro (sin banda de piedra)
  { const cx = orbM[0], cy = orbM[1]; for (let k = 0; k <= 60; k++) { const a = ((176 + (120 * k) / 60) * Math.PI) / 180; tl.elipsoide(cx + Math.cos(a) * rA, cy + Math.sin(a) * rA, 1.4, 1.4, 1.2, M.HIERRO, 5, 0); } }
  rueda(tl, GOLPE[0], GOLPE[1], 35, M.V_ROJO, 8, vivos);
  HABS.forEach(([x, y], i) => medallon(tl, x, y, 24, [M.V_AZUL, M.V_VERDE, M.V_AMBAR, M.V_MORADO][i]!, vivos));
  medallon(tl, AGRESIVO[0], AGRESIVO[1], 22, M.V_GRIS, vivos);
  tl.romper(0, W, 29, 3, 16); tl.musgo(51, 0.35);
  const ry2 = RELIQUIA[1]! - 16;
  return { id: 'p3_torres', nombre: 'Dos torres', linea: ['Dos torres finas y nada en medio: la vida y el maná en torres altas y angostas (la Marca de ventana sobre la vida, gárgola y doliente en la punta),', 'el cinturón en cuatro faroles de vitral colgados de una cadena y la acción en medallones de vitral sobre un aro fino de hierro. La que menos tapa.'],
    tl, orbes: [{ cx: orbV[0], cy: orbV[1], r: R - 4, tipo: 'vida' }, { cx: orbM[0], cy: orbM[1], r: R - 4, tipo: 'mana' }], sello: [mx, my],
    iconos: [{ de: 'golpe', cx: GOLPE[0], cy: GOLPE[1], r: 24 }, ...HABS.map(([x, y], i) => ({ de: (i ? 'hab' : 'poder') as any, i, cx: x, cy: y, r: 17 })), { de: 'calmo', cx: AGRESIVO[0], cy: AGRESIVO[1], r: 16 }],
    cinto: CINTO, reliquia: [RELIQUIA[0]!, ry2], xp: XP, vivo: vivoDe(vivos),
    toques: [{ id: 'golpe', x: GOLPE[0] - 35, y: GOLPE[1] - 35, w: 70, h: 70 }, ...habToques(HABS, 23), { id: 'calmo', x: AGRESIVO[0] - 22, y: AGRESIVO[1] - 22, w: 44, h: 44 }, ...[0, 1, 2, 3].map((i) => ({ id: `poc${i}`, x: CINTO.x + i * (CINTO.P + CINTO.gap), y: CINTO.y, w: CINTO.P, h: CINTO.P })), { id: 'marca', x: mx - 22, y: my - 22, w: 44, h: 44 }],
    joy: [orbV[0] + R + 22, 150, CINTO.x - 30, H - 14] };
}

// ---------------------------------------------------------------- armar cada propuesta sobre la captura
const informe: any = {};
for (const esc of ['pelea', 'jefe']) {
  const F = `${BASE}/fotos/${esc}`, actual = leer(`${F}/actual.png`), mundo = leer(`${F}/mundo.png`), mundo2 = leer(`${F}/mundo2.png`);
  if (actual.w !== W || actual.h !== H) throw new Error(`la captura mide ${actual.w}x${actual.h}`);
  informe[esc] = { actual: { total: tapado(actual, mundo, mundo2), abajo: tapado(actual, mundo, mundo2, 150) } };
  // lo de ahora que se toma prestado: los íconos, la reliquia, los números, y lo de arriba (fila recogida, minimapa, dintel)
  const ic = {
    golpe: recorte(actual, Math.round(GOLPE[0]) - 24, Math.round(GOLPE[1]) - 24, 48, 48, true, undefined, true),
    poder: recorte(actual, Math.round(HABS[0]![0]) - 17, Math.round(HABS[0]![1]) - 17, 34, 34, true, undefined, true),
    hab: HABS.slice(1).map(([x, y]) => recorte(actual, Math.round(x) - 15, Math.round(y) - 15, 30, 30, true, mundo)),
    calmo: recorte(actual, Math.round(AGRESIVO[0]) - 16, Math.round(AGRESIVO[1]) - 16, 32, 32, true, mundo),
    pociones: [0, 1, 2, 3].map((i) => recorte(actual, CINTO.x + i * (CINTO.P + CINTO.gap) + 4, CINTO.y + 2, CINTO.P - 8, CINTO.P - 6, false, mundo, true)),
    sello: recorte(actual, 55, 268, 36, 36, true),
    reliquia: recorte(actual, RELIQUIA[0]! + 2, RELIQUIA[1]! + 3, RELIQUIA[2]! - 4, RELIQUIA[3]! - 6),
    numV: recorte(actual, orbV[0] - 24, orbV[1] + 14, 48, 12, false, mundo), numM: recorte(actual, orbM[0] - 24, orbM[1] + 14, 48, 12, false, mundo),
  };
  const arriba = recorte(actual, 0, 0, W, 150, false, mundo); // (en pelea: la fila recogida y el minimapa; con jefe: el dintel)
  // (de arriba solo lo de la derecha y el centro: el cartel del nivel de la izquierda es la pista del rosetón tocado, no del HUD)
  for (let y = 0; y < 150; y++) for (let x = 0; x < 240; x++) arriba.data[(y * W + x) * 4 + 3] = 0;
  for (const P of [propuesta1(), propuesta2(), propuesta3()]) {
    const t0 = Date.now(); const l = P.tl.hornear({ sombraMundo: 10, vidrioVivo: P.vivo }); const ms = Date.now() - t0;
    const im = copia(mundo), tap = new Uint8Array(W * H);
    pegar(im, l.r, 0, 0, tap);
    for (const o of P.orbes) { const r = orbeVivo(o.tipo, o.tipo === 'vida' ? 0.66 : 0.8, 3, o.r); pegar(im, r, o.cx - r.w / 2, o.cy - r.h / 2, tap); }
    pegar(im, ic.numV, P.orbes[0]!.cx - 24, P.orbes[0]!.cy + 14, tap); pegar(im, ic.numM, P.orbes[1]!.cx - 24, P.orbes[1]!.cy + 14, tap);
    if (P.sello) pegar(im, ic.sello, P.sello[0] - 18, P.sello[1] - 18, tap); // (el sello del nivel de verdad, tomado de la captura)
    for (const q of P.iconos) { const src = q.de === 'golpe' ? ic.golpe : q.de === 'poder' ? ic.poder : q.de === 'calmo' ? ic.calmo : ic.hab[(q.i ?? 1) - 1]!; pegar(im, src, q.cx - src.w / 2, q.cy - src.h / 2, tap); }
    ic.pociones.forEach((p, i) => pegar(im, p, P.cinto.x + i * (P.cinto.P + P.cinto.gap) + 4, P.cinto.y + 2, tap));
    pegar(im, ic.reliquia, P.reliquia[0] + 2, P.reliquia[1] + 3, tap);
    // la experiencia: la canaleta fina de siempre
    { const [x, y, w, h] = P.xp; for (let yy = y!; yy < y! + h!; yy++) for (let xx = x!; xx < x! + w!; xx++) { const o = (yy * W + xx) * 4, oro = xx < x! + w! * 0.02; im.d[o] = oro ? 242 : 40; im.d[o + 1] = oro ? 204 : 32; im.d[o + 2] = oro ? 96 : 22; tap[yy * W + xx] = 1; } }
    pegar(im, arriba, 0, 0, tap);
    const tot = tapado(im, mundo, mundo2), abajo = tapado(im, mundo, mundo2, 150);
    // los toques: ninguno de menos de 44 pt, y la zona del pulgar izquierdo libre de toques y de piedra
    const chicos = P.toques.filter((q) => q.w < 44 || q.h < 44).map((q) => q.id);
    const [jx0, jy0, jx1, jy1] = P.joy; let enJoy = 0, nJoy = 0; for (let y = jy0!; y < jy1!; y++) for (let x = jx0!; x < jx1!; x++) { nJoy++; if (tap[y * W + x]) enJoy++; }
    informe[esc][P.id] = { total: tot, abajo, toquesChicos: chicos, zonaPulgarTapada: enJoy / nJoy, msHornear: ms };
    guardar(`${BASE}/${P.id}_${esc}.png`, im);
    if (esc === 'pelea') writeFileSync(`${BASE}/${P.id}.txt`, `${P.nombre}\n${P.linea.join('\n')}\n`);
    console.log(esc, P.id, 'tapa', (tot * 100).toFixed(1) + '%', 'abajo de y 150', (abajo * 100).toFixed(1) + '%', 'toques chicos', chicos.length, 'pulgar', (enJoy / nJoy * 100).toFixed(1) + '%', ms + ' ms');
  }
  console.log(esc, 'actual tapa', (informe[esc].actual.total * 100).toFixed(1) + '%', 'abajo', (informe[esc].actual.abajo * 100).toFixed(1) + '%');
}
writeFileSync(`${BASE}/medidas.json`, JSON.stringify(informe, null, 1));
