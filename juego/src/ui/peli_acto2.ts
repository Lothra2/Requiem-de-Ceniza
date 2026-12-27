// El cierre del acto 2, «Su sombra no lo esperó», rehecho con los cuadros vivos (24 dic 2026; el de antes, ui/cine_acto2.ts con `__pelisViejas`). Unos 70 s:
//  camara    el golpe final en la cámara donde lo enterraron, en 3D (escenas3d/a2_camara.ts): se abre, el golpe se lo apaga, cae de rodillas y levanta la cara mientras se le acaba el aceite a la lámpara
//  polvo     una sola toma: se le apaga la llama del cetro, después la gema y los ojos, uno y otro. Se vuelve polvo de la corona para abajo, y donde estaba el pecho queda la brasa. En la
//            pared, su sombra no se fue con él
//  sombra    en 3D (escenas3d/a2_sombra.ts): la sombra se arrastra sola detrás de la brasa, le roza las botas al héroe y calza un instante en el hueco que le dejaron en la pared
//  desierto  de noche: la brasa sale del templo y va hacia el este por encima de los colosos. Donde toca el horizonte, amanece
//  muelle    Oyá suelta las amarras
//  agua      algo pálido camina sobre el agua, cantando
//  tambores  nadie los toca: cada golpe hace saltar el agua de los cueros, las antorchas laten con ellos, las aves se van, y el acto que empieza
import { ctx, W, H } from '../nucleo/lienzo';
import { aPant, olvidarCubetas } from '../render/escena';
import { polvoEn } from '../render/llamas';
import { ondaAire } from '../render/aire';
import { cuadrosMonstruo, cuadrosHeroe, dibujar } from '../motor/assets';
import { lienzoTrabajo } from '../motor/lienzos';
import { cuadrosVivos } from '../motor/pintor';
import { tomaForja } from './escenas3d/toma';
import { MUELLE3 } from './escenas3d/a2_muelle';
import { CAMARA3 } from './escenas3d/a2_camara';
import { SOMBRA3 } from './escenas3d/a2_sombra';
import { CINE_ACTO2 } from './cine_acto2';
import { linea, vez, siluetaEnPiso } from './cine_kit';
import { fogonazo } from './cine_fuegos';
import { tomaCuadro, tituloEncima, peli, sua, golpe, mez } from './pelis_kit';
import { pedirFigura, suben, chispas, motas, arena, cuervos, resplandor, claves, h1, type V2, type V3 } from './cuadro_vivo';
import { salta, humito, luciernagas, estrellas, ruta, bruma, figura, anillos, barca } from './pelis_efectos';
import { trozo } from './pelis_motor';
import { CUEROS, ANTORCHAS } from './peli_acto3';
import type { EstadoToma, Texto, Toma } from './director';

const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => linea(2, n, t0, t1, o), VERDE: V3 = [0.42, 1, 0.45], FUEGO: V3 = [1, 0.50, 0.17], LUNA: V3 = [0.56, 0.70, 1], ARENA: V3 = [0.80, 0.62, 0.38];
const vieja = (id: string) => CINE_ACTO2.tomas.find((t) => t.id === id)!, CAMARA = vieja('camara'), SOMBRA = vieja('sombra'), MUELLE = vieja('muelle');
/** Lo que le sale al rey de la herida: arena. `revienta` la que salta con el golpe (con su polvo), y después un hilo que cae como el de un reloj. */
function arenaRey(e: EstadoToma, revienta: boolean, n: number) {
  const j = e.j, R = Math.random; if (!j) return;
  for (let i = 0; i < n; i++) { const a = -0.9 + R() * 1.9, v = revienta ? 0.8 + R() * 3.2 : 0.25 + R() * 0.2; j.particulas.push({ x: e.ax + 0.75 + R() * 0.1, y: e.ay + 0.55 + R() * 0.1, z: 86 + R() * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: revienta ? 20 + R() * 110 : 6 * R(), t: 0, dur: 1.1 + R() * 0.6, color: ['#f4dfa6', '#d9ba78', '#fff0c4', '#b8935a'][i % 4], tam: 1 + (i % 3 === 0 ? 1 : 0), grav: 250, tipo: 'ceniza' } as any); }
  if (revienta) for (let i = 0; i < 16; i++) { const a = -1.2 + R() * 2.4, v = 0.4 + R() * 1.6; j.particulas.push({ x: e.ax + 0.75, y: e.ay + 0.6, z: 80 + R() * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 4 + R() * 26, t: 0, dur: 0.9 + R() * 0.9, color: ['#cfae72', '#a98a55', '#8d7146'][i % 3], tam: 4 + R() * 5, grav: 26, tipo: 'humo' } as any); }
}
/** Por dónde se arrastra la sombra (relativo al ancla): a tirones, como quien avanza con los brazos. */
const RASTRO: [number, number, number][] = [[-0.6, 0, 0], [0.7, 0.9, -0.3], [2.3, 2.2, -0.5], [3.9, 3.4, 1.4], [5.4, 5.6, 4.4], [7.2, 8.6, 8.6]];
/** La sombra de Khamer-Ul, sola en el piso: su silueta de frente, larga, con la corona por delante. Ondula como un paño, tantea y tira de sí misma con los brazos (salen de los hombros, uno y otro), y tiene dos brasas donde
 *  el rey tenía los ojos. La del héroe tiembla y se estira hacia ella cuando le pasa por los pies. */
function sombraViva(e: EstadoToma, tl: number) {
  let i = 1; while (i < RASTRO.length - 1 && tl > RASTRO[i][0]) i++; const [t0, x0, y0] = RASTRO[i - 1], [t1, x1, y1] = RASTRO[i], u = sua(t0, t1, tl), xa = x0 + (x1 - x0) * u, ya = y0 + (y1 - y0) * u, la: number = e.mem.lado ?? 1, x = la > 0 ? xa : ya, y = la > 0 ? ya : xa;
  const q: any = cuadrosMonstruo('jefe_rey_sin_sombra', 'quieto', 's')[0]; if (q && !q.img) dibujar(lienzoTrabajo(4, 4).c, q, -999, -999); if (!q?.img) return;
  const pad = 80, w = q.w + pad * 2, h = q.h + 60, ax = q.ax + pad, ay = q.ay + 60, A = lienzoTrabajo(w, h), a = A.c, hom = 0.60 * q.ay;
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'copy'; a.drawImage(q.img, q.x, q.y, q.w, q.h, pad, 60, q.w, q.h); a.globalCompositeOperation = 'source-over'; a.clearRect(0, ay - 5, w, h); a.strokeStyle = '#000'; a.lineCap = 'round'; a.lineJoin = 'round';
  for (const s of [-1, 1]) { const f = 0.5 + 0.5 * Math.sin(tl * 2.4 + (s > 0 ? Math.PI : 0)), X0 = ax + s * 13, Y0 = ay - hom, X1 = ax + s * (44 + 6 * f), Y1 = Y0 - 6 - 26 * f, X2 = ax + s * (50 - 10 * f), Y2 = Y0 - 42 - 46 * f;
    a.lineWidth = 9; a.beginPath(); a.moveTo(X0, Y0 + 4); a.lineTo(X1, Y1); a.stroke(); a.lineWidth = 5.5; a.beginPath(); a.moveTo(X1, Y1); a.lineTo(X2, Y2); a.stroke(); for (const d of [-1, 0, 1, 2]) { a.lineWidth = 2; a.beginPath(); a.moveTo(X2, Y2); a.lineTo(X2 + (d - 0.4) * 5 * s, Y2 - 13 + Math.abs(d) * 2.5); a.stroke(); } }
  a.globalCompositeOperation = 'source-atop'; a.fillStyle = '#000'; a.fillRect(0, 0, w, h); a.globalCompositeOperation = 'source-over';
  const B = lienzoTrabajo(w, h), b = B.c, onda = (v: number) => Math.sin(v * 0.055 - tl * 4.2) * 3.4 * Math.min(1, (ay - v) / 60); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, w, h); for (let v = 0; v < h; v += 2) b.drawImage(A.cv, 0, v, w, 2, Math.round(onda(v)), v, w, 2);
  const [px, py] = aPant(e.ax + x, e.ay + y), k = Math.min(1, 0.55 + tl * 0.6), cx = la * (1.15 * k + 0.05 * Math.sin(tl * 3)), cy = 0.62 * k + 0.05;
  ctx.save(); ctx.translate(Math.round(px), Math.round(py)); ctx.transform(1, 0, -cx, -cy, 0, 0); ctx.globalAlpha = 0.97; ctx.drawImage(B.cv, 0, 0, w, h, -ax, -ay, w, h); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const par = 1 - 0.9 * Math.exp(-(((tl - 2.7) / 0.08) ** 2));
  for (const eo of [-3, 8]) { const v = 127, X = px + eo + onda(ay - v) + v * cx, Y = py + v * cy, r = 9, g = ctx.createRadialGradient(X, Y, 0, X, Y, r); ctx.globalAlpha = 0.8 * par; g.addColorStop(0, 'rgba(255,120,40,0.9)'); g.addColorStop(0.4, 'rgba(255,60,16,0.35)'); g.addColorStop(1, 'rgba(255,40,10,0)'); ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r * 2, r * 2); ctx.globalAlpha = par; ctx.fillStyle = '#ffd08a'; ctx.fillRect(Math.round(X) - 1, Math.round(Y), 3, 1); }
  ctx.restore();
  const H = e.actores.get('heroe') as any; if (!H) return; const d = Math.hypot(e.ax + x - H.x, e.ay + y - H.y); if (d > 2.6) return;
  const kk = 1 - d / 2.6, qh = cuadrosVivos('quieto', H.dir)?.[0] ?? cuadrosHeroe(e.heroe.clase, 'quieto', H.dir)[0], [hx, hy] = aPant(H.x, H.y), ti = Math.sin(tl * 40) * 0.12 * kk; siluetaEnPiso(qh, hx, hy, (0.55 + ti) * Math.sign((e.ax + x - H.x - (e.ay + y - H.y)) || 1), -0.3 - ti, 0.45 * kk);
}
/** Los ojos del rey en su máscara, la llama del cetro, la gema y dónde tenía el corazón. */
const OJO_I: V2 = [447, 370], OJO_D: V2 = [545, 390], LLAMA: V2 = [660, 850], GEMA: V2 = [490, 850];
/** Cuándo cae cada golpe de los tambores que suenan solos (los mismos de `tambores`, audio/sonido.ts, que empieza a 1,3 s). */
const TAMBOR = 1.3, GOLPES = (() => { const r: number[] = []; let x = 0, d = 0.7; while (x < 9) { r.push(+(x + TAMBOR).toFixed(3)); x += d; d = Math.max(0.28, d * 0.95); } return r; })();

/** La sombra que se va: la toma de antes desde su segundo 2,3 (el que sigue es el lado derecho; `preparar` la da vuelta si a la derecha hay un muro). */
const PASILLO: Toma = (() => { const q = trozo(SOMBRA, 2.3, 7.0, { mundo: (e, tl) => sombraViva(e, tl), entra: 0.35, sale: 0, textos: [L(1, 0.8, 6.4)], objetos: ['des2_duna|baja'],
  cam: [{ t: 0, x: 4.4, y: 0, alt: 26, zoom: 2, fy: 0.5 }, { t: 3.4, x: 7.2, y: 1.4, alt: 26, c: 'suave' }, { t: 7, x: 9.8, y: 3.5, alt: 26, c: 'suave' }],
  brasa: [{ t: 0, x: 5.4, y: 0.4, z: 36, k: 1, tam: 0.9 }, { t: 1.6, x: 9.2, y: -0.2, z: 40, c: 'sale' }, { t: 3.6, x: 13.1, y: 0.8, z: 44, c: 'suave' }, { t: 5.2, x: 16.4, y: 4.8, z: 48, c: 'suave' }, { t: 7, x: 20.5, y: 11, z: 54, c: 'suave' }],
  focos: [{ de: 'brasa', r: 230 }, { de: 'heroe', z: 30, r: 130, k: 0.85 }], luces: [{ id: 'frio', color: [130, 120, 180], sombra: true, claves: [{ t: 0, x: 1.5, y: 1.5, z: 160, r: 280, k: 0.42 }] }] }, ['sangre', 'pecho']); return { ...q, actores: q.actores!.filter((a) => a.id !== 'rey') }; })();

const tomas: Toma[] = [
  // (la corona entera en cuadro, y el corte cae con él todavía de pie: lo que le pasa después se ve de cerca. Lo que salta es arena, no sangre)
  ...tomaForja(CAMARA3, { entra: 0.7, sale: 0, sonidos: [{ t: 0, id: 'desierto', cine: true }, { t: 0.35, id: 'grunido', vol: 0.6 }, { t: 0.95, id: 'fuego_lanzar', vol: 0.45, tono: 0.65 }, { t: 3.0, id: 'coro_muerte', cine: true, tono: 0.94 }, { t: 3.0, id: 'golpe_carne' }, { t: 3.02, id: 'golpe_metal', vol: 0.4, tono: 0.7 }, { t: 4.6, id: 'arena_cae', cine: true }, { t: 4.85, id: 'golpe', cine: true }, { t: 4.85, id: 'sub', cine: true }] },
  { ...CAMARA, dur: 4.9, textos: [], sale: 0.3, temblores: [[3.3, 0.35, 2]], sonidos: CAMARA.sonidos!.filter((q) => q.t < 4),
    cam: [{ t: 0, x: 2.9, y: 1.2, alt: 74, zoom: 2, fy: 0.5 }, { t: 3.05, x: 1.8, y: 0.4, alt: 80, c: 'suave' }, { t: 3.06, x: 0.9, y: -0.5, alt: 97, zoom: 3, fy: 0.5 }, { t: 4.9, x: 0.8, y: -0.5, alt: 93, c: 'suave' }],
    actores: CAMARA.actores!.map((a) => a.id === 'rey' ? { ...a, claves: [{ t: 0, x: 0, y: 0, mira: [3, -0.6], acc: 'herido', dur: 1.6, ritmo: 0.5, bucle: true }, { t: 3.36, acc: 'morir', ritmo: 0.30 }] } : a) as Toma['actores'],
    paso: (e, tl, dt) => { vez(e, 'golpe', tl, 3.3, () => { const X = e.ax + 0.15, Y = e.ay + 0.1; ondaAire(X, Y, 4.3, { z: 34, amp: 1.5, n: 2, cada: 0.12 }); polvoEn(X, Y, 2.4, 'arena', 0.9); fogonazo(e, 0.55); arenaRey(e, true, 80); }); if (tl > 3.45) arenaRey(e, false, 3); } }),
  tomaCuadro('polvo', 'j2', 15.0, (k, t, dur) => {
    const fA = 1.9, eI = 4.9, eD = 5.9, B = 10.7, u = claves([[6.3, -0.36], [7.3, -0.02], [9.2, 0.46], [10.8, 0.96], [12.6, 1.95]], t), solo = sua(9.6, 12.2, t);
    k.camara([[0, 622, 822, 2.02, 1.2], [1.9, 602, 804, 2.12, 0.6], [4.2, 506, 366, 2.02, -0.5], [5.9, 502, 348, 1.96, -0.2], [7.3, 448, 232, 1.46, 0], [9.2, 474, 452, 1.44, 0.3], [10.9, 484, 770, 1.50, 0.4], [12.6, 452, 560, 1.14, 0.1], [dur, 446, 462, 1.02, 0]]);
    k.px = claves([[0, -12], [4, 9], [9, -7], [dur, 8]], t); k.py = claves([[0, 7], [4.4, -5], [dur, 4]], t); k.piv = mez(0.55, 0.1, solo); k.dol = claves([[0, 0.03], [dur, 0]], t); k.foco = claves([[0, 0.66], [2, 0.70], [3.8, 0.62], [9, 0.6], [11.5, 0.08]], t); k.desenfoque = claves([[0, 5], [10, 5], [12, 0]], t);
    // lo que arde es verde: la llama, la gema y los ojos. Se apagan en ese orden, y donde estaba la llama se ve la pared
    const vL = t < fA ? 0.80 + 0.08 * Math.sin(t * 9) - 0.42 * sua(0.9, fA, t) + 0.6 * Math.exp(-(((t - fA + 0.10) / 0.06) ** 2)) : 0, vG = 1 - sua(2.1, 3.3, t), ojo = (a: number, s: number) => t < a ? 1.0 + 0.10 * Math.sin(t * 7 + s) - 0.35 * sua(a - 1.4, a, t) + 0.9 * Math.exp(-(((t - a + 0.10) / 0.07) ** 2)) : 0, vI = ojo(eI, 0), vD = ojo(eD, 2);
    k.arco = [-0.62, 1.0, -0.30, 0.006, 0.055]; k.arde = 1; k.titila = 0.5; k.halo = 0.30; k.mas.fondo = true; k.mas.vacio = sua(11.4, 12.4, t); k.mas.tope = 0.15; k.fuente(LLAMA[0], LLAMA[1] - 20, 130, vL); k.fuente(LLAMA[0] + 6, LLAMA[1] - 130, 80, vL); k.fuente(GEMA[0], GEMA[1], 60, 0.95 * vG); k.fuente(OJO_I[0], OJO_I[1], 26, 1.35 * vI); k.fuente(OJO_D[0], OJO_D[1], 20, 1.35 * vD); k.fuente(500, 1400, 480, 0.75 - 0.35 * sua(2, 8, t));
    if (vL > 0.05) resplandor(k, LLAMA[0], LLAMA[1] - 24, 120, VERDE, 0.16 * vL, 0.6); if (vI > 0.05) resplandor(k, OJO_I[0], OJO_I[1], 44, VERDE, 0.20 * vI, 0.7); if (vD > 0.05) resplandor(k, OJO_D[0], OJO_D[1], 32, VERDE, 0.17 * vD, 0.7); humito(k, fA, LLAMA[0], LLAMA[1] + 20, { alto: 190, r: 9, a: 0.30, b: 0.75, viento: 26, dura: 4.2 }); humito(k, eI, OJO_I[0], OJO_I[1] - 4, { alto: 70, r: 4, a: 0.26, b: 0.7, viento: 16 }); humito(k, eD, OJO_D[0], OJO_D[1] - 4, { alto: 60, r: 3.4, a: 0.26, b: 0.7, viento: 16 }); chispas(k, fA, LLAMA[0], LLAMA[1], 34, 130, { b: 0.75, abre: 1.4, cae: 60, tinte: [0.32, 1.35, 0.42], g: 0.7 });
    // el polvo: de la corona para abajo, y el viento se lo lleva
    k.deshace = u; k.deshaceDe = [500, 40, 0.14, 1]; k.deshaceV = [1.2, -0.34]; k.deshaceC = [0.62, 0.46, 0.255]; k.deshaceHondo = 0.13;
    // la brasa estaba en el pecho: se queda latiendo, sube despacio por delante de la pared y se va
    const b = ruta([[B, 486, 846, 0.35], [B + 0.9, 486, 838, 0.62], [B + 2.2, 420, 610, 0.85], [B + 3.1, 560, 430, 1.0], [B + 3.9, 1090, 300, 1.7]], t), vb = sua(B, B + 0.6, t), la = 0.85 + 0.15 * Math.sin(t * 8);
    // su sombra en la pared: el polvo la va destapando y ella no se cae. Cuando la brasa le pasa por delante abre los ojos, y se va detrás
    const va = sua(B + 2.9, dur + 0.5, t) ** 1.4, sE = 0.80, sx = 430, sy = 930, sdx = 6 + 5 * Math.sin(t * 0.7) + 210 * va, sdy = -6 - 14 * va; k.mas.sombra = { dx: sdx, dy: sdy, e: sE, x: sx, y: sy, k: mez(0.55, 0.92, solo), suave: mez(3.2, 1.9, solo) };
    { const ab = sua(B + 1.9, B + 2.3, t) * (1 - 0.85 * Math.exp(-(((t - B - 2.75) / 0.09) ** 2))), O = (p: V2): V2 => [sx + (p[0] - sx) * sE + sdx, sy + (p[1] - sy) * sE + sdy]; if (ab > 0.02) for (const [p, g] of [[O(OJO_I), 1], [O(OJO_D), 0.72]] as [V2, number][]) { resplandor(k, p[0], p[1], 20 * g, [1, 0.36, 0.12], 0.60 * ab, 0.05); resplandor(k, p[0], p[1], 5.5 * g, [1.3, 0.85, 0.45], 0.95 * ab, 0.05); } }
    const a = mez(0.92, 0.78, sua(1.6, 6.2, t)) + 0.42 * solo; k.amb = [a * mez(0.96, 1.05, sua(6, 9, t)), a, a * 0.98]; const hay = vb > 0.02; k.luz(hay ? b.x : LLAMA[0], hay ? b.y : LLAMA[1] - 20, hay ? 150 : 150, hay ? 460 : 300, hay ? FUEGO : VERDE, hay ? 1.7 * vb * la : 0.75 * vL, true); k.luz(120, 40, 330, 620, [0.62, 0.70, 0.88], 0.95 * sua(4.8, 6.6, t) + 0.35 * solo); k.luz(496, 376, 150, 90, VERDE, 0.30 * (vI + vD) * 0.5); k.luz(430, 460, 300, 520, [1, 0.70, 0.44], 1.25 * solo * (1 - 0.35 * va));
    if (vb > 0.01) { k.cometa = { x: b.x, y: b.y, dx: b.dx || 0.01, dy: b.dy || -1, k: vb * la, s: b.s, largo: Math.max(4, Math.min(230, 846 - b.y + Math.max(0, b.x - 520))), tinte: [1, 1, 1] }; suben(k, b.x, b.y, 22, 46, 190, { a: 0.8 * vb, b: 0.5, g: 0.9 }); }
    k.nube = [16, -16]; k.anNube = 34; k.viento = 0.7 + 2.4 * sua(5.8, 7, t) * (1 - sua(11, 13, t)); k.niebla = [[0.040, 0.060, 0.046], 0.20 * (1 - solo)]; k.nieblaDe = [0.80, 1, 0.02]; arena(k, 90, ARENA, { v: 330, a: 0.55 * sua(6.2, 7.4, t) * (1 - sua(12, 14, t)), y: [0.08, 1] }); motas(k, 460, 620, 460, 420, 70, [0.95, 0.78, 0.50], { a: 0.55 * sua(6.6, 8, t), b: 0.4, sube: 10 }); motas(k, 560, 800, 300, 200, 26, [0.5, 1, 0.55], { a: 0.5 * vL, b: 0.7, sube: 30 });
    k.vineta = 0.74; k.contraste = 0.16; k.brillo = 0.95; k.filo = 0.42; k.sombras = [0.98, 1.0, 1.02];
  }, { corte: { como: 'funde', t: 0.8 }, sale: 0.45, textos: [L(0, 7.0, 11.6)],
    sonidos: [{ t: 0, id: 'fondo_pozo', cine: true, vol: 0.55, tono: 1.05 }, { t: 1.86, id: 'jefe_apaga', vol: 0.6 }, { t: 4.86, id: 'jefe_apaga', vol: 0.4, tono: 1.2 }, { t: 5.86, id: 'jefe_apaga', vol: 0.45, tono: 1.1 }, { t: 6.2, id: 'viento_arena', cine: true, vol: 0.8 }, { t: 6.5, id: 'arena_cae', cine: true }, { t: 8.6, id: 'arena_cae', cine: true, vol: 0.8, tono: 0.92 }, { t: 10.6, id: 'brasa_nace', cine: true }, { t: 11.7, id: 'latido', cine: true }, { t: 12.8, id: 'latido', cine: true, vol: 0.8 }, { t: 12.7, id: 'sombra', cine: true, vol: 0.6 }, { t: 13.7, id: 'brasa_vuela', cine: true, vol: 0.8 }] }),
  // (más abierta que la de antes: la sombra entera en cuadro, con la cabeza por delante detrás de la brasa. De él queda un montón de arena, y ella lleva dos brasas por ojos. La sala es la de cada
  // héroe: se va para el lado que tiene más piso, y todo lo demás se da vuelta con ella)
  ...tomaForja(SOMBRA3, { entra: 0.35, sale: 0, textos: [L(1, 0.8, 6.4)], sonidos: [{ t: 0.5, id: 'brasa_vuela', cine: true, vol: 0.5 }, { t: 0.8, id: 'sombra', cine: true, vol: 0.55 }, { t: 2.3, id: 'latido', cine: true }, { t: 4.15, id: 'sombra', cine: true, vol: 0.45, tono: 1.15 }, { t: 6.35, id: 'sub', cine: true, vol: 0.7 }, { t: 6.95, id: 'brasa_vuela', cine: true, vol: 0.6 }] },
  { ...PASILLO, cuerpos: ['jefe_rey_sin_sombra/quieto/s'], acomoda(z, ax, ay) {
    const libre = (X: number, Y: number) => { const x = Math.floor(ax + (X / 16 + Y / 8) / 2), y = Math.floor(ay + (Y / 8 - X / 16) / 2); return x > 0 && y > 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x] ? 1 : 0; };
    const cuenta = (s: number) => { let n = 0; for (let i = 0; i <= 10; i++) n += libre(s * (40 + 15 * i), 20 + 9 * i) + libre(s * (110 + 6 * i), 70 + 11 * i) + libre(s * (170 + 3 * i), 60 + 12 * i); return n; }, D = cuenta(1), I = cuenta(-1), la = I > D + 2 ? -1 : 1;
    const v = <K extends { x?: number; y?: number; mira?: [number, number] }>(L: K[]) => la > 0 ? L : L.map((k) => ({ ...k, x: k.y, y: k.x, ...(k.mira ? { mira: [k.mira[1], k.mira[0]] as [number, number] } : {}) })), tm = this as any; tm.lado = la; tm.cam = v(PASILLO.cam!); tm.brasa = v(PASILLO.brasa!); tm.luces = PASILLO.luces!.map((l) => ({ ...l, claves: v(l.claves) })); tm.actores = PASILLO.actores!.map((a) => ({ ...a, claves: v(a.claves as any) })); },
  preparar: (e) => {
    SOMBRA.preparar?.(e); const z = e.z; if (!z) return; const la: number = (e.mem.lado = (e.toma as any).lado ?? 1);
    // (los muros que quedan delante de por donde pasa, fuera: la cámara mira por encima de ellos)
    z.objetos = z.objetos.filter((o) => { if ((o as any).capa === 'monton') return false; const X = (o.cx + 0.5 - e.ax - (o.cy + 0.5 - e.ay)) * 16 * la, Y = (o.cx + 0.5 - e.ax + (o.cy + 0.5 - e.ay)) * 8; return !(X > -60 && X < 400 && Y > 34 && Y < 330 && Y > 34 + (X > 230 ? (X - 230) * 0.5 : 0)); });
    z.objetos.push({ id: 'des2_duna', v: 'baja', cx: e.ax - 0.9, cy: e.ay - 0.9, hw: 1, hh: 1, bloquea: false, capa: 'monton' } as any); olvidarCubetas(z); } }),
  tomaCuadro('desierto', 'a2', 10.4, (k, t, dur) => {
    // de noche la brasa sale por la puerta del templo y se va hacia el este: pasa por encima del disco y de los colosos, y cuando toca el horizonte sale el sol
    const S = 6.4, b = ruta([[0.5, 452, 136, 0.40], [1.7, 520, 74, 0.55], [3.2, 640, 176, 0.95], [4.7, 768, 118, 0.80], [S, 862, 104, 0.24]], t), va = sua(0.5, 0.8, t) * (1 - sua(S - 0.12, S + 0.1, t)), sol = sua(S, S + 3.0, t), da = golpe(t, S, 1.5) * (t > S ? 1 : 0), ba = Math.max(0, 1 - 790 * H / W / 444); // (en el teléfono se ve menos alto: la cámara queda un poco más arriba y el sol entra)
    k.camara([[0, 474, 152, 2.10, 0.9], [2.0, 540, 160, 1.86, 0.3], [4.6, 706, 176, 1.66, -0.4], [6.6, 716, 180 - 50 * ba, 1.56, -0.2], [dur, 632, 258 - 120 * ba, 1.16, 0]]); k.px = claves([[0, 15], [5, -9], [dur, -16]], t); k.py = claves([[0, 3], [dur, -4]], t); k.dol = claves([[0, 0.06], [dur, 0]], t); k.piv = 0.18; k.foco = claves([[0, 0.10], [4, 0.24], [dur, 0.2]], t); k.desenfoque = claves([[0, 6], [dur, 3]], t);
    k.arde = 0; k.muerto = [mez(0.13, 0.30, sol), mez(0.16, 0.19, sol), mez(0.27, 0.19, sol)]; k.titila = 0.1; k.mas.tope = 0.17; k.fuente(860, 100, 300, 1.04 * sua(S, S + 1.5, t) + 0.22 * da); k.halo = 0.42;
    const n = 1 - sol; k.amb = [mez(0.90, 0.36, n), mez(0.84, 0.47, n), mez(0.86, 0.86, n)]; k.luz(b.x, b.y + 14, 90, mez(150, 260, Math.min(1, b.s)), FUEGO, 1.9 * va, true); k.luz(120, -120, 380, 760, LUNA, 0.75 * n); k.luz(860, 92, 130, mez(120, 620, sol), [1, 0.46, 0.20], 0.42 * sol + 0.50 * da); k.luz(452, 134, 40, 70, FUEGO, 2.2 * golpe(t, 0.5, 0.9) * (t > 0.5 ? 1 : 0));
    k.cometa = va > 0.01 ? { x: b.x, y: b.y, dx: b.dx, dy: b.dy, k: va, s: b.s, largo: mez(30, 190, sua(0.5, 2.6, t)) * (0.5 + 0.7 * b.s), tras: claves([[0.5, 0.92], [2.4, 0.4], [4.4, 0.5], [6, 0.94]], t) } : null;
    // el disco caído y los colosos le devuelven la luz cuando pasa
    { const g = Math.exp(-(((t - 3.1) / 0.42) ** 2)); if (g > 0.02) { resplandor(k, 553, 283, 50, [1, 0.62, 0.28], 0.40 * g, 0.42); resplandor(k, 550, 281, 9, [1.2, 1, 0.7], 0.8 * g, 0.42); } } if (da > 0.02) { for (const [x, r, a] of [[860, 105, 0.26], [770, 90, 0.13], [950, 90, 0.13], [690, 70, 0.07]]) resplandor(k, x, 110, r, [1, 0.38, 0.14], a * da, 0.02); resplandor(k, 860, 109, 9, [1.4, 1.0, 0.6], da, 0.02); }
    estrellas(k, 0, 0, 290, 96, 90, { a: n * 0.9, sem: 3 }); estrellas(k, 590, 0, 1000, 98, 120, { a: n * 0.9, sem: 200 }); arena(k, 110, [mez(0.42, 0.95, sol), mez(0.50, 0.54, sol), mez(0.74, 0.32, sol)], { v: 250, a: 0.6 }); bruma(k, 330, 110, 10, [mez(0.20, 0.62, sol), mez(0.24, 0.30, sol), mez(0.40, 0.18, sol)], { a: 0.16, v: 34, b: 0.35 }); motas(k, 520, 330, 460, 150, 50, [mez(0.5, 1, sol), mez(0.6, 0.6, sol), mez(0.95, 0.35, sol)], { a: 0.35, sube: 5 });
    k.viento = 1.5; k.nube = [22, -3]; k.anNube = 26; k.niebla = [[mez(0.055, 0.21, sol), mez(0.070, 0.10, sol), mez(0.130, 0.075, sol)], 0.34]; k.nieblaDe = [0.70, 0.95, 0.03]; k.flash = 0.05 * da; k.sat = mez(0.62, 1.02, sol); k.vineta = 0.72; k.contraste = 0.16; k.sombras = [mez(0.86, 1.04, sol), mez(0.96, 1, sol), mez(1.18, 0.96, sol)];
  }, { corte: { como: 'quema', t: 1.0 }, sale: 0.7, textos: [L(2, 1.4, 8.8)], sonidos: [{ t: 0, id: 'viento_arena', cine: true, vol: 0.7 }, { t: 0.5, id: 'brasa_vuela', cine: true }, { t: 3.0, id: 'campana', cine: true, tono: 1.6, vol: 0.4 }, { t: 6.3, id: 'canto_alba', cine: true, vol: 0.55 }] }),
  // (el canal es el de la zona de cada héroe: se saca lo que otros dejaron cerca, que quedaba cortado en el borde)
  ...tomaForja(MUELLE3, { entra: 0.8, sale: 0.5, textos: [L(3, 3.6, 8.7)], sonidos: [{ t: 0, id: 'coro_agua', cine: true, vol: 0.45 }, { t: 0.45, id: 'puerta', vol: 0.22, tono: 0.7 }, { t: 1.1, id: 'chapoteo', vol: 0.22 }, { t: 3.0, id: 'puerta', vol: 0.12, tono: 0.62 }, ...[4.1, 7.4].map((q, i) => ({ t: q, id: 'chapoteo', vol: 0.18, tono: 0.95 - i * 0.05 }))] },
    { ...MUELLE, dur: 9.0, textos: [L(3, 3.4, 8.4)], preparar: (e) => { if (!e.z) return; e.z.objetos = e.z.objetos.filter((o) => o.id !== 'cine_barca' && !(/^(relato|matanza|escena|macabro|horror|interactivo|trampa)$/.test((o as any).capa ?? '') && Math.hypot(o.cx - e.ax, o.cy - e.ay) < 18)); MUELLE.preparar?.(e); olvidarCubetas(e.z); } }),
  tomaCuadro('agua', 'a3r', 9.0, (k, t, dur) => {
    // el farol de la barca se va por el canal, junto al barco hundido. Y detrás, sobre el agua, camina él
    const u = t / dur, px = mez(690, 356, sua(-0.5, dur + 2, t) * 0.55 + u * 0.45), py = 352 - 6 * sua(3, 9, t), ve = sua(1.0, 3.4, t), paso = 1.05, bx = mez(236, 150, u), be = mez(1.12, 0.52, u);
    k.camara([[0, 330, 268, 1.50, 0.6], [2.6, 372, 268, 1.56, 0.2], [dur, 412, 288, 2.10, -0.3]]); k.px = claves([[0, 13], [dur, -13]], t); k.py = claves([[0, 4], [dur, -3]], t); k.dol = claves([[0, 0.05], [dur, 0.01]], t); k.piv = 0.26; k.foco = claves([[0, 0.16], [3.5, 0.24]], t); k.desenfoque = 6;
    barca(k, bx, mez(246, 226, u), be, { a: 1 - 0.25 * u, b: 0.14 }); k.luz(bx - 20, 226, 46, 110, [1, 0.55, 0.22], 0.62 * (1 - 0.4 * u));
    // él: pálido, sin apuro, cantándole a algo de arriba. Alumbra un poco lo que tiene cerca, y el agua no se hunde
    const boya = -1.4 * Math.abs(Math.sin(t * Math.PI / paso)); resplandor(k, px, py - 66, 120, [0.62, 0.72, 0.95], 0.20 * ve, 0.3); figura(k, 'palido', px + 9 + 3 * Math.sin(t * 0.9), py + boya, 124, { a: 0.16 * ve, c: [1.0, 1.2, 1.4], espejo: true, pie: 0.62, b: 1.4, onda: 2.4, gira: 0.02 * Math.sin(t * 1.3 + 1), pies: 0.05 }); figura(k, 'palido', px, py + boya, 122, { a: 0.97 * ve, c: [1.24, 1.36, 1.44], espejo: true, pie: 0.62, b: 0.3, onda: 1.3, reflejo: 0.62, gira: 0.012 * Math.sin(t * 1.7), pies: 0.05 }); k.luz(px - 10, py - 74, 74, 150, [0.66, 0.78, 1], 1.05 * ve);
    for (let i = 0; i < 10; i++) { const q = 1.0 + i * paso, uu = q / dur; if (q > dur) break; anillos(k, q, mez(690, 356, sua(-0.5, dur + 2, q) * 0.55 + uu * 0.45) + (i % 2 ? 9 : -9), 352 - 6 * sua(3, 9, q) + 1, 58, { b: 0.3, a: 0.85 * sua(0.8, 2.6, q), n: 3 }); }
    k.amb = [0.56, 0.66, 0.74]; k.luz(300, -80, 330, 620, [0.52, 0.72, 0.86], 0.62, true); k.agua = 7; k.brilloAgua = 0.55; k.nube = [14, -3]; k.anNube = 26; k.viento = 1.0; k.niebla = [[0.070, 0.098, 0.100], 0.42]; k.nieblaDe = [0.66, 0.96, 0.02];
    bruma(k, 344, 40, 11, [0.34, 0.46, 0.48], { a: 0.13, v: -20, b: 0.28, g: 0.8 }); bruma(k, 420, 60, 6, [0.24, 0.34, 0.35], { a: 0.11, v: -30, b: 0.55, g: 1.1, sem: 60 }); luciernagas(k, 470, 330, 380, 100, 22, [0.62, 1, 0.46], { a: 0.6, b: 0.35, g: 0.8 }); motas(k, px, py - 60, 90, 80, 24, [0.78, 0.86, 1], { a: 0.5 * ve, b: 0.3, sube: 9 });
    k.sat = 0.80; k.filo = 0.12; k.sombras = [0.92, 1.0, 1.06]; k.vineta = 0.78; k.contraste = 0.18;
  }, { entra: 0.7, sale: 0, textos: [L(4, 2.2, 8.4)], sonidos: [{ t: 0, id: 'coro_agua', cine: true }, { t: 1.6, id: 'coro_vesperio', cine: true, vol: 0.55, tono: 0.92 }, ...[2.05, 4.15, 6.25, 8.3].map((q, i) => ({ t: q, id: 'chapoteo', vol: 0.12, tono: 1.25 - i * 0.04 }))] }),
  tomaCuadro('tambores', 'a3', 14.2, (k, t, dur) => {
    // nadie los toca. Empieza pegado a un cuero quieto, con agua encima
    const u = Math.min(1.2, GOLPES.reduce((s, q) => s + golpe(t, q, 8), 0)), ap = sua(1.3, 9, t), G = (i: number) => GOLPES.filter((_, j) => (i === 0 ? j < 40 : j >= [0, 2, 1, 4, 5][i] && (j + i) % (j > 9 ? 1 : 2) === 0));
    k.camara([[0, 400, 292, 4.3, -1.4], [TAMBOR, 402, 290, 4.1, -1.1], [4.4, 470, 268, 2.10, 0], [8.4, 520, 270, 1.28, 0.2], [dur, 500, 281, 1.0, 0]]); k.px = claves([[0, 7], [4, -6], [9, 10], [dur, 14]], t); k.py = claves([[0, -5], [4, 3], [dur, -2]], t); k.dol = claves([[0, 0], [dur, 0.03]], t); k.piv = 0.25; k.foco = 0.25; k.desenfoque = claves([[0, 9], [5, 6], [dur, 1.5]], t);
    k.arco = [1, 0, -0.86, 0.04, 0.26]; k.arde = 0.50; k.halo = 0.65; k.muerto = [0.30, 0.34, 0.31]; ANTORCHAS.forEach(([x, y], i) => { const e = 0.52 + 0.36 * ap + 0.62 * u * (0.6 + 0.4 * ap) + 0.07 * Math.sin(t * 10 + i * 2); k.fuente(x, y, 27, e); k.luz(x, y - 2, 60, 75, FUEGO, 0.15 * e * (0.6 + u)); });
    CUEROS.forEach(([x, y, rx, ry], i) => { const g = G(i); let m = 0; for (const q of g) if (t > q - 0.01) { m += golpe(t, q, 9) * Math.cos((t - q) * 46); if (t - q < 1.3) { const pr = i === 0 ? 1 - sua(2.2, 5, q) : 0; salta(k, q, x, y, rx, ry, Math.round(mez(20, 26, ap) + 26 * pr), 74 + 40 * ap + 22 * h1(i * 7 + q) + 34 * pr, { b: 0.24, sem: i * 97 + Math.round(q * 60), g: 1 + 0.25 * pr }); if (pr > 0.2) salta(k, q + 0.03, x, y, rx * 0.8, ry * 0.8, 22, 150, { b: 0.24, sem: i * 53 + Math.round(q * 90) + 400, g: 0.9 }); } } k.pedazo(x, y, rx * 1.5, ry * 2.4, { dy: 2.1 * m }); });
    // la luz: noche de selva, y el agua todavía es sangre
    k.mas.rio = { c: [0.40, 0.030, 0.020], k: 0.90, x: 604, y: 398, r: -200, an: 60 }; k.agua = 6 + 5 * u; k.brilloAgua = 0.40; const a = mez(0.66, 0.90, ap); k.amb = [a * 0.92, a, a * 1.06]; k.luz(850, -60, 380, 700, [0.50, 0.72, 0.86], 0.62);
    k.niebla = [[0.062, 0.092, 0.086], 0.36]; k.nieblaDe = [0.70, 0.96, 0.02]; k.nube = [18, -3]; k.anNube = 26; k.viento = 0.9 + 1.2 * u; k.sacude = 1.5 * u * (0.5 + 0.5 * ap);
    cuervos(k, 3.4, 620, 170, 60, -56, 9, { b: 0.1, g: 0.42, abre: 60, sem: 5 }); cuervos(k, 5.6, 300, 150, -70, -50, 14, { b: 0.1, g: 0.5, abre: 90, sem: 61 }); cuervos(k, 7.4, 760, 210, 80, -46, 12, { b: 0.1, g: 0.42, abre: 80, sem: 141 }); luciernagas(k, 560, 420, 430, 80, 34, [0.62, 1, 0.46], { a: 0.8 * sua(5, 8, t), b: 0.3, g: 0.9 }); motas(k, 480, 290, 320, 130, 40, [1, 0.72, 0.38], { a: 0.4 * ap, b: 0.25, sube: 16 });
    k.vineta = 0.74; k.contraste = 0.17;
  }, { corte: { como: 'funde', t: 1.0 }, sale: 1.5, textos: [L(5, 2.6, 7.8)], encima: tituloEncima(3, 8.2, 14.2), sonidos: [{ t: 0, id: 'coro_agua', cine: true, vol: 0.5 }, { t: TAMBOR, id: 'tambores', cine: true }, { t: 3.4, id: 'llamada', vol: 0.3 }, { t: 8.4, id: 'titulo', cine: true }] }),
];
export const PELI_ACTO2 = (() => { const g = peli('acto2', 2, tomas), p = g.prepara; g.prepara = (d) => { p?.(d); pedirFigura('palido'); }; return g; })();
