// El dibujo del héroe vivo (29 nov 2026, ver juego/heroe_vivo.ts): todo a puntos enteros del cuadro que se ve, recortado a
// su silueta (`mascaraDe`, render/electro.ts). Lo que va encima del sprite: el filo rojo del golpe, la sangre en la ropa y en
// el arma, el barro o el agua que suben por las botas, la nieve y la ceniza pegadas, el vaho del cansado y la Marca que sigue
// encendida en el cuerpo caído (con su luz, `luzMarca`). Además: los cuadros del gesto del reposo y de la muerte lenta
// (pintados aparte por `pintarSuelto`) y el paso que suena cuando el pie apoya, según el piso.
import { vueloDe } from '../motor/vuelo_b';
import { heroeVuelo, sinFundido } from './heroe_vuelo';
import type { Juego, Ent } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { mascaraDe } from './electro';
import { vivo, heroeVivo, brasaMuerte, CAE_S, GESTO_S, type Mancha } from '../juego/heroe_vivo';
import { pisadaHeroe, pieQueApoya } from './ambiente';
import { sonarPaso } from '../audio/pasos';
import { SENSACION } from '../juego/sensacion';
import { acc } from '../nucleo/accesible';
import { pedir, precalentarMorir, listaMuerte, anotarVivo, armarMuerte, clavesMorir, hayCaida, MORIR_N } from './heroe_cuadros';
import { metaDe, partesDe, mapaPartes, aPant, VISTA, fueraArmadura, type Partes, type MapaPartes } from './partes_heroe';
import { capaDesgaste, desgasteDe, pegarDesgaste } from './desgaste';
import { filoGolpe } from './filo_golpe';
import { precalentarCadaver } from './cadaver_vivo';
import { dejaCadaver } from '../juego/cadaveres';
import { fijarGolpeVivo } from './heroe_legible';
import { caido } from '../juego/piedra_final';
let golpeFiloK = 0; fijarGolpeVivo(() => golpeFiloK);

const W_ = () => window as any;
const hsh = (a: number, b: number, c = 0) => { let x = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

// ------------------------------------------------------------------ cuadros pintados aparte: el gesto y la muerte lenta
// (render/heroe_cuadros.ts: pintados en un obrero, guardados en su IndexedDB, la muerte en los 8 rumbos y su respaldo)
const muerteLista: Cuadro[] = [];
let cadaverDe = -1;
/**
 * Los cuadros que van en lugar de los de siempre (escena.ts, `dibujarEnt0`): el gesto si toca y está pintado, la muerte
 * lenta (con intermedios pintados en ese rumbo; si no, los del rumbo de al lado o armados de las claves). Null: los de siempre.
 */
export function cuadrosHeroeVivo(j: Juego, e: Ent, acc: string, fs: Cuadro[]): { fs: Cuadro[]; i: number; acc?: string } | null {
  anotarVivo('');
  if (!heroeVivo() || e.tipo !== 'heroe') return null;
  const h = j.heroe;
  // («Levántate», juego/piedra_final.ts: cae con los mismos cuadros de morir y se levanta por donde vino)
  { const r = caido(j); if (r !== null) { const l = vueloDe((j as any).firma) ? heroeVuelo(j, 'morir') : null, n = l ? l.length : MORIR_N, i = Math.round(r * (n - 1)); anotarVivo('morir'); if (l) { sinFundido(); return { fs: l, i, acc: 'morir' }; } return { fs: [listaMuerte(j, e.dir, clavesMorir(j, e.dir), i, n)], i: 0 }; } }
  // (al vuelo, render/heroe_vuelo.ts: el gesto y la caída salen de su receta en el momento, hacia donde mire)
  if (vueloDe((j as any).firma)) {
    if (acc === 'quieto' && vivo.quietoDesde >= 0 && vivo.gestoT0 >= 0 && !W_().__gestoViejo) { const u = (j.t - vivo.gestoT0) / GESTO_S, l = heroeVuelo(j, 'gesto'); if (u < 1 && l) { anotarVivo('gesto'); return { fs: l, i: Math.min(l.length - 1, Math.floor(u * l.length)), acc: 'gesto' }; } }
    if (h.muerto && vivo.muerteT >= 0 && cadaverDe !== vivo.muerteT) { cadaverDe = vivo.muerteT; if (dejaCadaver(h.d)) void precalentarCadaver(h.d); }
    if (acc === 'morir' && h.muerto && !W_().__muerteVieja) { const l = heroeVuelo(j, 'morir'); if (l) { const u = Math.min(1, Math.max(0, e.t) / CAE_S); anotarVivo('morir'); return { fs: l, i: Math.min(l.length - 1, Math.floor(Math.pow(u, 1.35) * (l.length - 1) + 1e-6)), acc: 'morir' }; } }
    return null;
  }
  // el gesto: se pide pintar ya a los 3 s de quieto, mirando hacia donde mira
  if (acc === 'quieto' && vivo.quietoDesde >= 0 && j.t - vivo.quietoDesde > 3 && !W_().__gestoViejo) {
    const g = pedir(j, 'gesto', e.dir);
    if (g && vivo.gestoT0 >= 0) { const u = (j.t - vivo.gestoT0) / GESTO_S; if (u < 1) { anotarVivo('gesto'); return { fs: g, i: Math.min(g.length - 1, Math.floor(u * g.length)) }; } }
  }
  // la muerte: la caída con intermedios hacia donde mira primero (con la vida bajo la mitad, ya), y después los otros 7 rumbos
  if (!h.muerto && !W_().__muerteVieja) {
    if (h.vida < h.vidaMax * 0.5) { pedir(j, 'morir', e.dir);
      // si en ese rumbo todavía no hay caída pintada (ni al lado), los intermedios se arman ya de las claves, por si acaso
      if (!hayCaida(j, e.dir)) armarMuerte(j, clavesMorir(j, e.dir), e.dir); }
    precalentarMorir(j, e.dir);
  }
  // el cuerpo que queda en Pesadilla e Infierno: su cuadro se guarda (o se pinta) ya, al caer (render/cadaver_vivo.ts)
  if (h.muerto && vivo.muerteT >= 0 && cadaverDe !== vivo.muerteT) { cadaverDe = vivo.muerteT; if (dejaCadaver(h.d)) void precalentarCadaver(h.d); }
  if (acc === 'morir' && h.muerto && !W_().__muerteVieja) {
    // las rodillas se doblan despacio y el cuerpo se va al piso más rápido al final (u^1.35), y se queda
    const n = MORIR_N, u = Math.min(1, Math.max(0, e.t) / CAE_S), i = Math.min(n - 1, Math.floor(Math.pow(u, 1.35) * (n - 1) + 1e-6));
    anotarVivo('morir');
    muerteLista.length = n; muerteLista.fill(undefined as any); muerteLista[i] = listaMuerte(j, e.dir, fs, i, n);
    return { fs: muerteLista, i };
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

/** Las partes del cuerpo del cuadro (render/partes_heroe.ts), si se sabe su pose. `__manchasViejas`: por la altura, como antes. */
function partesCuadro(j: Juego, q: Cuadro, M: { a: Uint8Array; w: number; h: number }): { P: Partes; MP: MapaPartes } | null {
  if (W_().__manchasViejas) return null;
  const meta = metaDe(q); if (!meta) return null;
  const P = partesDe(j.heroe.d, meta); if (!P) return null;
  return { P, MP: mapaPartes(q, P, M.a, M.w, M.h) };
}
type V3 = [number, number, number];
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mez3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Dónde cae una mancha en el cuadro (puntos del cuadro) siguiendo a su prenda, o null si su cara queda de espaldas a la cámara. */
function puntoMancha(m: Mancha, P: Partes, q: Cuadro): [number, number] | null {
  const e = P.e, S = P.S, ang = m.ang ?? 0, alt = m.alt ?? 0.5;
  let p: V3, c: V3;
  if (m.parte === 'brazo' || m.parte === 'pierna') {
    const b = m.parte === 'brazo' ? e.brazos[m.lado ?? 0] : e.piernas[m.lado ?? 0];
    if (!b) return null;
    const [h0, h1, h2] = m.parte === 'brazo' ? [b.hom, b.codo, b.mano] : [b.cad, b.rod, b.tob];
    c = alt < 0.5 ? mez3(h0, h1, alt * 2) : mez3(h1, h2, (alt - 0.5) * 2);
    const F = e.F as V3, R = e.R as V3, r = (m.parte === 'brazo' ? 1.5 : 2) * S;
    p = [c[0] + (F[0] * Math.cos(ang) + R[0] * Math.sin(ang)) * r, c[1] + (F[1] * Math.cos(ang) + R[1] * Math.sin(ang)) * r, c[2]];
  } else {
    const up = e.hombroZ - alt * (e.hombroZ - e.zc) * 0.95, r = 4.2 * S;
    c = e.T(0, 0, up); p = e.T(Math.cos(ang) * r, Math.sin(ang) * r, up);
  }
  const n = sub3(p, c), l = Math.hypot(n[0], n[1], n[2]) || 1;
  // de espaldas a la cámara no se ve (queda del otro lado de la prenda)
  if ((n[0] * VISTA[0] + n[1] * VISTA[1] + n[2] * VISTA[2]) / l > 0.18) return null;
  const s = aPant(p);
  return [q.ax + s[0], q.ay + s[1]];
}
const PARTE_DE: Record<string, number[]> = { torso: [5], brazo: [3, 4], pierna: [6, 7] };

/** La capa de suciedad y sangre de un cuadro, a puntos del cuadro. Se rearma solo cuando cambia lo que lleva (de a escalones). */
function capaSucia(j: Juego, q: Cuadro): HTMLCanvasElement | null {
  const M = mascaraDe(q); if (!M) return null;
  const seco = vivo.barroT < 0 ? 1 : Math.min(1, (j.t - vivo.barroT) / 25);
  const lluvia = lloviendo(j);
  const edades = vivo.manchas.map((m) => Math.min(5, Math.floor((j.t - m.t) / 8))).join('');
  const key = `${q4(vivo.barro)}${q4(seco)}${q4(vivo.mojado)}${q4(vivo.nieve)}${q4(vivo.ceniza)}${q4(vivo.polvo)}${lluvia ? 'l' : ''}|${vivo.barroRgb}|${vivo.manchas.length}:${vivo.manchas[0]?.s ?? 0}:${edades}`;
  const c0 = capas.get(q); if (c0 && c0.key === key) return c0.cv;
  const { w, h, a, arriba, abajo } = M, alto = abajo - arriba + 1;
  const cv = c0?.cv && c0.cv.width === w && c0.cv.height === h ? c0.cv : lienzo(w, h), x = cv.getContext('2d')!;
  x.clearRect(0, 0, w, h);
  const img = x.createImageData(w, h), D = img.data;
  const pon = (i: number, c: number[], al: number) => { if (!a[i]) return; const o = i * 4, k = al + (D[o + 3] / 255) * (1 - al); if (k <= 0) return; for (let n = 0; n < 3; n++) D[o + n] = Math.round((c[n] * al + D[o + n] * (D[o + 3] / 255) * (1 - al)) / k); D[o + 3] = Math.round(k * 255); };
  const arribaLibre = (i: number) => i - w < 0 || !a[i - w];
  // (flojo del héroe) por prenda: el barro, el agua y el polvo suben por las piernas del esqueleto (`pierna`: 0 la cadera, 1 el
  // tobillo, 1,15 el pie), no por la altura de la silueta; lo que cuelga sin hueso (el ruedo de la capa) se ensucia por abajo
  const PP = partesCuadro(j, q, M), MP = PP?.MP;
  const piernaDe = (i: number, v: number) => {
    if (!MP) return v > 0.45 ? ((v - 0.45) / 0.55) * 1.15 : -1;
    const pz = MP.pierna[i]; if (pz >= 0) return pz;
    return MP.parte[i] === 0 && v > 0.8 ? 0.7 + ((v - 0.8) / 0.2) * 0.45 : -1;
  };
  for (let y = arriba; y <= abajo; y++) {
    const v = (y - arriba) / alto; // 0 la cabeza, 1 los pies
    for (let xx = 0; xx < w; xx++) {
      const i = y * w + xx; if (!a[i]) continue;
      const r = hsh(xx, y, 7), pz = piernaDe(i, v), parte = MP ? MP.parte[i] : 0;
      // el agua: lo que se metió en el agua se oscurece hasta la marca (más alto cuanto más mojado), con brillos húmedos en los
      // cantos de arriba y en hilos que bajan; bajo la lluvia, todo el cuerpo un poco y los hombros y la cabeza brillan
      if (vivo.mojado > 0.05 || lluvia) {
        // (el brillo es de la luz de arriba a la izquierda: el canto de arriba y el de la izquierda, y gotas sueltas que relucen)
        const marca = 1.15 - 1.05 * Math.max(vivo.mojado, 0.05), dentro = pz >= marca, izqLibre = xx === 0 || !a[i - 1];
        // (bajo la lluvia sola: solo el canto de arriba brilla y el resto se oscurece poco; si no, se lee como nieve)
        const brillo = dentro ? (arribaLibre(i) && r < 0.7) || (izqLibre && r < 0.45) || hsh(xx, y, 21) < 0.045 : arribaLibre(i) && r < 0.4;
        const k = dentro ? Math.min(1, (pz - marca) / 0.12) * vivo.mojado : lluvia ? 0.4 : 0;
        if (k > 0) pon(i, brillo ? [178, 204, 230] : [4, 8, 14], brillo ? 0.45 * k + 0.2 : 0.62 * k);
        if (dentro && Math.abs(pz - marca) < 0.05 && vivo.mojado > 0.2) pon(i, [92, 112, 128], 0.35);
      }
      // el barro sube por las botas: hasta el muslo con todo; mojado oscuro y con brillo, seco pardo claro y mate
      if (vivo.barro > 0.03 && pz >= 0) { const tope = 1.15 - (0.22 + 0.78 * vivo.barro);
        // (el color del piso es el del barro seco: mojado va a 0,55 de eso, oscuro y con algún brillo; seco se aclara y se agrieta)
        const salpica = pz > tope - 0.12 && pz <= tope && hsh(xx >> 1, y >> 1, 11) < 0.14 * vivo.barro;
        // un manto entero hasta un borde irregular por columna (así se lee sobre cualquier tela) y salpicaduras arriba
        const borde = tope + (1.15 - tope) * (0.12 + 0.32 * hsh(xx, 3, 5) + 0.15 * hsh(xx >> 1, 4, 5));
        if (pz > borde || (pz > tope && r < 0.35) || salpica) { const b = vivo.barroRgb, hum = mez(b.map((c) => c * 0.55), b, 0), sec = mez(b, b.map((c) => Math.min(255, c * 1.22 + 10)), 1);
          const c = mez(hum, sec, seco); pon(i, r < 0.07 && seco < 0.5 ? [150, 140, 118] : seco > 0.6 && r > 0.93 ? mez(b, [30, 22, 14], 0.6) : c, pz > borde ? 0.95 : 0.85); } }
      // la nieve: en las botas y en lo que mira arriba de la cabeza, los hombros y los brazos (no en el arma)
      if (vivo.nieve > 0.03) { const tope = 1.15 - (0.15 + 0.35 * vivo.nieve), arriba2 = MP ? parte === 1 || parte === 2 || parte === 4 || parte === 5 : v > 0.14 && v < 0.75;
        if ((pz > tope && r < 0.6) || (arribaLibre(i) && arriba2 && r < 0.5 * vivo.nieve)) pon(i, r < 0.3 ? [236, 244, 255] : [196, 212, 230], 0.85); }
      // la ceniza: polvo gris regado de la cintura abajo y en lo que mira arriba
      if (vivo.ceniza > 0.03 && ((pz > 0.1 && r < 0.32 * vivo.ceniza * (0.4 + pz / 1.15)) || (arribaLibre(i) && r < 0.4 * vivo.ceniza))) pon(i, r < 0.1 ? [150, 146, 140] : [96, 92, 88], 0.7);
      // el polvo de la arena: de las rodillas abajo
      if (vivo.polvo > 0.03 && pz > 0.55 && r < 0.4 * vivo.polvo) pon(i, [150, 120, 78], 0.55);
    }
  }
  // la sangre: cada mancha va pegada a su prenda (el esqueleto del cuadro) y se ve solo si su cara mira a la cámara; con su gota
  // que baja. Fresca es roja y brilla; a los 40 s es casi negra
  const hoja = q.hoja as number[] | undefined;
  for (const m of vivo.manchas) {
    const edad = Math.min(1, (j.t - m.t) / 40), c = mez([150, 14, 12], [52, 10, 8], edad), cb = mez([200, 40, 30], [70, 14, 10], edad);
    let cx = -1, cy = -1;
    if (m.arma && hoja && hoja.length >= 9) {
      const hx = q.ax + hoja[5] + (hoja[7] - hoja[5]) * m.u, hy = q.ay + hoja[6] + (hoja[8] - hoja[6]) * m.u, tramo = Math.min(5, Math.floor(m.u * 6));
      if ((hoja[4] >> tramo) & 1) { cx = Math.round(hx); cy = Math.round(hy); }
    } else if (m.arma) continue;
    else if (PP && m.parte) {
      const pt = puntoMancha(m, PP.P, q); if (!pt) continue;
      // al punto de la silueta más cercano (de su prenda si hay, si no cualquiera), a lo sumo 3 puntos
      const quiere = PARTE_DE[m.parte] ?? [], x0 = Math.round(pt[0]), y0 = Math.round(pt[1]);
      let best = 1e9;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = x0 + dx, Y = y0 + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const ii = Y * w + X; if (!a[ii]) continue;
        const d2 = dx * dx + dy * dy + (quiere.includes(PP.MP.parte[ii]) ? 0 : 6); if (d2 < best) { best = d2; cx = X; cy = Y; } }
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
function fueraArm(j: Juego, q: Cuadro): Uint8Array | null { const M = mascaraDe(q); return M ? fueraArmadura(j.heroe.d, q, metaDe(q), M.a, M.w, M.h) : null; }
/** La silueta del cuadro en rojo (para multiplicar el blanco del golpe y que el filo se lea adentro). */
const rojas = new WeakMap<Cuadro, HTMLCanvasElement>();
function siluetaRoja(q: Cuadro, M: { w: number; h: number; a: Uint8Array }): HTMLCanvasElement {
  let c = rojas.get(q); if (c) return c;
  c = lienzo(M.w, M.h); const x = c.getContext('2d')!, im = x.createImageData(M.w, M.h);
  for (let i = 0; i < M.a.length; i++) if (M.a[i]) { im.data[i * 4] = 255; im.data[i * 4 + 1] = 92; im.data[i * 4 + 2] = 74; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); rojas.set(q, c); return c;
}
function acentoGesto(ctx: CanvasRenderingContext2D, j: Juego, q: Cuadro, ox: number, oy: number, esc: number, tiempo: number) {
  const cl = j.heroe.d.clase; if (W_().__gestoSinAcento || (cl !== 'arcanista' && cl !== 'alquimista')) return;
  const meta = metaDe(q); if (!meta || meta.acc !== 'gesto' || vivo.gestoT0 < 0) return;
  const P = partesDe(j.heroe.d, meta); if (!P) return;
  const u = (j.t - vivo.gestoT0) / GESTO_S, k = Math.max(0, Math.min(1, Math.min((u - 0.12) / 0.15, (0.88 - u) / 0.15)));
  if (k <= 0) return;
  // la mano que está más alta (la que sube en el gesto)
  let m = P.mano.reduce((a, b) => (b[1] < a[1] ? b : a));
  // (modo B: el cuerpo es el del 3D y las manos del esqueleto del motor no caen sobre él: la luz flotaba en el pecho. La arcanista
  // del B alza la vara: la luz va en su remate, el tramo vivo de la hoja del cuadro. El gesto de la alquimista del B no alza el
  // frasco: no lleva acento. `__acentoBMotor` vuelve a la mano del motor)
  if (W_().__modoAnim === 'b' && !W_().__acentoBMotor) {
    const hj = q.hoja; if (cl !== 'arcanista' || !hj || hj.length < 9) return;
    m = hj[6] <= hj[8] ? [hj[5], hj[6] + 1] : [hj[7], hj[8] + 1];
  }
  const cx = Math.round(ox + (q.ax + m[0]) * esc), cy = Math.round(oy + (q.ay + m[1] - 1) * esc), Pp = Math.max(1, Math.round(esc));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (cl === 'arcanista') {
    // dos motas que giran alrededor de la palma y una luz chica
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 9 * Pp); g.addColorStop(0, `rgba(150,140,255,${(0.6 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(90,60,255,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 9 * Pp, cy - 9 * Pp, 18 * Pp, 18 * Pp);
    for (let n = 0; n < 3; n++) { const a = tiempo * 4.2 + n * 2.09, x = cx + Math.round(Math.cos(a) * 3 * Pp), y = cy + Math.round(Math.sin(a) * 1.6 * Pp) - Pp;
      ctx.fillStyle = `rgba(${n ? '170,190,255' : '240,236,255'},${(0.9 * k).toFixed(2)})`; ctx.fillRect(x, y, Pp, Pp); }
  } else {
    // el frasco que brilla verde y suelta burbujas que suben
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 8 * Pp); g.addColorStop(0, `rgba(120,255,120,${(0.55 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(40,200,60,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 8 * Pp, cy - 8 * Pp, 16 * Pp, 16 * Pp);
    ctx.fillStyle = `rgba(170,255,150,${(0.85 * k).toFixed(2)})`; ctx.fillRect(cx, cy, Pp, Pp);
    for (let n = 0; n < 3; n++) { const f = (tiempo * 1.3 + n / 3) % 1, x = cx + Math.round(Math.sin(f * 9 + n) * Pp), y = cy - Math.round((2 + f * 8) * Pp);
      ctx.fillStyle = `rgba(190,255,170,${(0.8 * k * (1 - f)).toFixed(2)})`; ctx.fillRect(x, y, Pp, Pp); }
  }
  ctx.restore();
}
/** Llueve sobre el héroe (a cielo abierto). */
const lloviendo = (j: Juego) => !!(j.zona as any).lluvia && j.zona.tipo !== 'mazmorra' && !W_().__sinLluvia;
/** El filo de la silueta (los puntos del borde), para el destello rojo del golpe. */
function filo(q: Cuadro): HTMLCanvasElement | null {
  let f = filos.get(q); if (f) return f;
  const M = mascaraDe(q); if (!M) return null;
  f = lienzo(M.w, M.h); const x = f.getContext('2d')!, img = x.createImageData(M.w, M.h);
  for (let n = 0; n < M.borde.length; n++) { const o = M.borde[n] * 4; img.data[o] = 255; img.data[o + 1] = 36; img.data[o + 2] = 20; img.data[o + 3] = 255; }
  x.putImageData(img, 0, 0); filos.set(q, f); return f;
}

// el goteo: posiciones relativas a los pies del héroe (las gotas caen en menos de un cuarto de segundo)
const gotas: { x: number; y: number; vy: number; piso: number; t: number; rev: number }[] = [];
let gotaProx = 0;
function goteo(ctx: CanvasRenderingContext2D, j: Juego, e: Ent, q: Cuadro, px: number, py: number, esc: number, ox: number, oy: number, tiempo: number, dt: number) {
  if (W_().__sinGoteo || W_().__suciedadVieja) { gotas.length = 0; return; }
  const enAgua = vivo.fam === 'agua', k = e.muerto ? 0 : Math.max(vivo.mojado * (enAgua ? 0.25 : 1), lloviendo(j) ? 0.4 : 0);
  const M = mascaraDe(q);
  if (k > 0.12 && M && tiempo >= gotaProx) {
    gotaProx = tiempo + (0.42 - 0.3 * Math.min(1, k)) * (0.5 + Math.random());
    // de dónde: un punto del canto de abajo de la silueta (lo que tiene aire debajo) de la mitad de abajo, o de una mano
    const { w, a, arriba, abajo } = M, alto = abajo - arriba + 1;
    for (let n = 0; n < 12; n++) {
      const i = M.borde[(Math.random() * M.borde.length) | 0], x = i % w, y = (i / w) | 0;
      if (y < arriba + alto * 0.4 || (i + w < a.length && a[i + w])) continue;
      const gx = ox + x * esc - px, gy = oy + y * esc - py;
      gotas.push({ x: gx, y: gy, vy: 10 + Math.random() * 20, piso: 1 + Math.random() * 3, t: 0, rev: -1 });
      break;
    }
  }
  const P = Math.max(1, Math.round(esc));
  for (let n = gotas.length - 1; n >= 0; n--) {
    const g = gotas[n]; g.t += dt;
    if (g.rev < 0) { g.vy += 420 * esc * dt; g.y += g.vy * dt; if (g.y >= g.piso * esc) { g.y = g.piso * esc; g.rev = 0; } }
    else { g.rev += dt; if (g.rev > 0.32) { gotas.splice(n, 1); continue; } }
    const X = Math.round(px + g.x), Y = Math.round(py + g.y);
    if (g.rev < 0) {
      ctx.fillStyle = 'rgba(196,222,246,0.9)'; ctx.fillRect(X, Y, P, P); ctx.fillStyle = 'rgba(120,150,180,0.55)'; ctx.fillRect(X, Y - P, P, P);
    } else {
      // el anillo que se abre en el piso
      const r = Math.round((1 + g.rev * 10) * P), al = (0.6 * (1 - g.rev / 0.32)).toFixed(2);
      ctx.fillStyle = `rgba(170,200,226,${al})`; ctx.fillRect(X - r, Y, P, P); ctx.fillRect(X + r, Y, P, P); ctx.fillRect(X - Math.round(r * 0.6), Y - P, P, P); ctx.fillRect(X + Math.round(r * 0.6), Y - P, P, P);
      if (g.rev < 0.08) ctx.fillRect(X, Y - 2 * P, P, P);
    }
  }
  (W_().__gotas ??= [0])[0] = gotas.length;
}

// el vaho del cansado: bocanadas de pixel que salen de la boca y suben
const vaho: { x: number; y: number; vx: number; vy: number; t: number; v: number }[] = [];
let vahoProx = 0, ultT = 0;
/** Dónde quedó la Marca en pantalla (para su luz). */
const marca = { x: 0, y: 0, k: 0 };

/** Lo llama escena.ts después de dibujar al héroe (vivo o caído). */
export function dibujarHeroeVivo(ctx: CanvasRenderingContext2D, j: Juego, e: Ent, q: Cuadro, px: number, py: number, esc: number, tiempo: number) {
  // el equipo gastado (render/desgaste.ts): va primero, debajo de la suciedad y la sangre
  // (24 dic) pintado al vuelo ya trae puesto lo gastado, el barro, el agua y la sangre (render/sucio_vuelo.ts)
  const enVuelo = !!(q as any).vuelo && !W_().__suciedadCPU;
  if (e.tipo === 'heroe' && !enVuelo) { const [ga, gr] = desgasteDe(j.heroe.d); const cd = ga || gr ? capaDesgaste(q as any, ga, gr, 1, gr ? fueraArm(j, q) : null) : null; if (cd && !j.heroe.buffs.forma_oso && !j.heroe.buffs.forma_lobo) pegarDesgaste(ctx, cd, Math.round(px - q.ax * esc), Math.round(py - q.ay * esc), q.w * esc, q.h * esc); }
  if (!heroeVivo() || e.tipo !== 'heroe') { marca.k = 0; return; }
  const dt = Math.max(0, Math.min(0.1, tiempo - ultT)); ultT = tiempo;
  const ox = Math.round(px - q.ax * esc), oy = Math.round(py - q.ay * esc), w = q.w * esc, h = q.h * esc;
  if (!e.muerto) pasos(j, e);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  // la suciedad y la sangre
  if (!enVuelo && !W_().__suciedadVieja && (vivo.manchas.length || vivo.barro > 0.03 || vivo.mojado > 0.05 || lloviendo(j) || vivo.nieve > 0.03 || vivo.ceniza > 0.03 || vivo.polvo > 0.03)) {
    const c = capaSucia(j, q); if (c) ctx.drawImage(c, ox, oy, w, h);
  }
  // (flojo del héroe) el agua que escurre: recién salido del agua o bajo la lluvia, gotas que caen del ruedo, las botas y las
  // manos hasta el piso y revientan en un anillo de pixel. `__sinGoteo` lo quita
  goteo(ctx, j, e, q, px, py, esc, ox, oy, tiempo, dt);
  // el destello rojo en el filo de la silueta: 4 cuadros (0,16 s), más fuerte y más largo el grave
  const dg = j.t - vivo.golpeT, dur = (0.12 + 0.08 * vivo.golpeK) * (W_().__filoPlano ? 1 : 1.4);
  golpeFiloK = !e.muerto && dg >= 0 && dg < dur + 0.12 ? 1 - Math.max(0, dg - dur) / 0.12 : 0; // (el contorno de luz del héroe se aparta del filo rojo, heroe_legible.ts)
  if (!e.muerto && dg >= 0 && dg < dur && !W_().__golpeViejo) {
    const Mf = W_().__filoPlano ? null : mascaraDe(q);
    if (Mf) {
      // el filo trabajado (render/filo_golpe.ts): el canto que cae en dos tiempos, lo de adentro se apaga primero
      const u = dg / dur, k = (0.55 + 0.45 * vivo.golpeK) * Math.max(0.35, acc.destellos);
      const sx = vivo.golpeDx - vivo.golpeDy, sy = (vivo.golpeDx + vivo.golpeDy) * 0.5, l = Math.hypot(sx, sy);
      const fg = filoGolpe(q, Mf, l ? sx / l : 0, l ? sy / l : 0), x0 = ox - esc, y0 = oy - esc, W = (q.w + 2) * esc, H = (q.h + 2) * esc;
      // (flojo del héroe) con el cuerpo blanqueado por el golpe lo de adentro se perdía: primero se multiplica (corta el blanco
      // hacia el rojo hondo) y después se pinta más fuerte. `__filoSinBlanco` lo de antes
      const bl = W_().__filoSinBlanco ? 0 : Math.min(1, Math.max(0, (e.destello - 0.05) / 0.07));
      if (bl > 0) { const sr = siluetaRoja(q, Mf); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.min(1, k * bl * 0.5); ctx.drawImage(sr, ox, oy, w, h); ctx.globalAlpha = Math.min(1, k * bl * 1.1); ctx.drawImage(fg.dentro, x0, y0, W, H); ctx.drawImage(fg.canto, x0, y0, W, H); ctx.globalCompositeOperation = 'source-over'; }
      ctx.globalAlpha = Math.min(1, k * (1 + 0.6 * bl) * Math.max(0, 1 - u * 1.5) ** 0.8); ctx.drawImage(fg.dentro, x0, y0, W, H);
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
  // (flojo del héroe) el acento del gesto: en el teléfono el héroe mide unos 45 puntos y el gesto de mano del arcanista y del
  // alquimista no se leía. La mano que sube lleva lo suyo: una chispa arcana que gira, o el frasco que brilla y burbujea.
  // `__gestoSinAcento` lo quita
  acentoGesto(ctx, j, q, ox, oy, esc, tiempo);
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
    // (modo B: el cuerpo del 3D cae sentado o recostado y el medio de la silueta quedaba en el vientre o entre las piernas; el
    // pecho es el medio de los dos tercios de arriba de la silueta. `__marcaCentroViejo` lo de antes)
    const yTope = W_().__modoAnim === 'b' && !W_().__marcaCentroViejo ? M.arriba + 0.62 * (M.abajo - M.arriba) : Infinity;
    let sx = 0, sy = 0, n = 0; for (let i = 0; i < M.dentro.length; i++) { const k = M.dentro[i], y = (k / M.w) | 0; if (y > yTope) continue; sx += k % M.w; sy += y; n++; }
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
