// La vigilia del modo B (14 dic 2026). Rick en el iPhone: la arcanista "tiene solo dos frames, se ve MUY chimbo. Ponle algo más bacano y
// profesional, con más movimientos y sprites". Antes el grande del B eran seis cuadros del reposo de cerca (muneco26/muneco14) y la carta
// cuatro. Ahora (hornear_b.cjs con VIGILIA_B=1, empacar_vigilia.py):
// - el reposo vivo: 48 cuadros (4 s a 12 por segundo) hacia la fogata: respira, pasa el peso de un pie al otro con la cabeza que se ladea al
//   revés, mira a un lado y vuelve (munecoV26 y munecoV20, el zoom por diez);
// - el gesto de la clase, 32 cuadros que salen del primer cuadro del reposo y vuelven a él (munecoVg26 y munecoVg20); la arcanista alza la
//   mano libre a la cara, la mira mientras nace la luz arcana (`luzArcana`) y la suelta hacia adelante;
// - la carta: el reposo vivo en 24 cuadros (munecoVc14).
// Con el diseño de la clase ('base') va lo horneado; con su equipo o su aspecto, la misma receta pintada en vivo por el 3D al tamaño exacto
// de la pantalla, de a un cuadro (el reposo salteado primero, así el bucle se afina mientras llega; el gesto después; las cartas al final).
// `__vigiliaBVieja` vuelve a lo de antes.
import { cuadrosHeroe, type Cuadro } from '../motor/assets';
import { motorB, armarSi, cuadroB, RUMBO_B } from '../motor/pintor_b';
import { memoriaJusta } from '../motor/memoria_tactil';

export const vigiliaBVieja = () => !!(globalThis as any).__vigiliaBVieja;
export const FPS_B = 12;
const G = globalThis as any;
/** Los tamaños horneados del grande (zoom). */
const ZB = [2.6, 2];
const suf = (z: number) => String(Math.round(z * 10));

/** El orden en que se pinta un bucle de n: de a la mitad, de a un cuarto... (el bucle entero se ve desde el principio y se afina). */
function salteado(n: number): number[] {
  const o: number[] = [], ya = new Set<number>();
  for (let paso = 1 << Math.ceil(Math.log2(n)); paso >= 1; paso >>= 1) for (let i = 0; i < n; i += paso) if (!ya.has(i)) { ya.add(i); o.push(i); }
  return o;
}

// ------------------------------------------------------------------ lo pintado en vivo
interface Vivo { fs: (Cuadro | null)[]; orden: number[]; hechos: number; t0: number; tFin: number; pide: number; prio: number; clase: string; cuerpo: any; equipo: any; firma: string; rc: any; fallos: number }
const vivos = new Map<string, Vivo>();
let bombeando = false;
async function bombear() {
  if (bombeando) return; bombeando = true;
  try {
    let w: any; try { w = await motorB(); } catch { return; }
    for (;;) {
      const ahora = performance.now();
      let mejor: Vivo | null = null;
      for (const v of vivos.values()) if (v.hechos < v.orden.length && v.fallos < 3 && ahora - v.pide < 1500 && (!mejor || v.prio > mejor.prio)) mejor = v;
      if (!mejor) break;
      const i = mejor.orden[mejor.hechos];
      await new Promise((r) => setTimeout(r, memoriaJusta() ? 14 : 4));
      G.__pintandoB = performance.now();
      try {
        armarSi(w, 'vig|' + mejor.firma, mejor.clase, mejor.cuerpo, mejor.equipo);
        const q = cuadroB(w, mejor.rc, i, 'so', RUMBO_B.so);
        if (q.cv) mejor.fs[i] = { img: q.cv, atlas: '', x: 0, y: 0, w: q.w, h: q.h, ax: q.ax, ay: q.ay, hoja: q.hoja ?? undefined } as Cuadro;
        mejor.hechos++; if (mejor.hechos === mejor.orden.length) mejor.tFin = performance.now() - mejor.t0;
      } catch (e) {
        if (/se soltó/.test(String(e))) { try { w = await motorB(); } catch { return; } } else mejor.fallos++;
      }
    }
  } finally { bombeando = false; }
}
/** Lo pintado en vivo de una receta a un zoom (se pide de nuevo en cada cuadro: lo que no se pide en 1,5 s se deja de pintar). */
function enVivo(clave: string, clase: string, cuerpo: any, equipo: any, firma: string, plantilla: any, zoom: number, prio: number, orden: number[]): Vivo | null {
  if (!plantilla) return null;
  let v = vivos.get(clave);
  if (!v) {
    const rc = { ...plantilla, zoom, tam: Math.ceil((220 * zoom) / 2) * 2 };
    v = { fs: new Array(plantilla.n).fill(null), orden, hechos: 0, t0: performance.now(), tFin: -1, pide: 0, prio, clase, cuerpo, equipo, firma, rc, fallos: 0 };
    vivos.set(clave, v);
    // (lo de otros héroes que ya no se mira se suelta: en el teléfono quedan dos grandes)
    const grandes = [...vivos.entries()].filter(([k]) => k.includes('|V|')).sort((a, b) => b[1].pide - a[1].pide);
    for (const [k] of grandes.slice(memoriaJusta() ? 4 : 8)) vivos.delete(k);
  }
  v.pide = performance.now(); v.prio = prio;
  void bombear();
  return v;
}

// ------------------------------------------------------------------ el grande
export interface GrandeB {
  reposo: (Cuadro | null)[]; gesto: (Cuadro | null)[] | null; gestoListo: boolean;
  /** escala con que se dibuja cada cuadro (1 nítido); `sil`: lo que hay es un relleno (va en silueta) */
  z: number; sil: boolean;
  /** la mano libre (puntos del cuadro desde el ancla) del cuadro i del reposo o del gesto */
  mano: (i: number, gesto: boolean) => [number, number] | null;
  info: Record<string, unknown>;
}
const recetaDe = (clase: string, acc: string) => G.__capaB?.recetas?.[clase]?.[acc];
/** (gestos, 17 dic 2026) El gesto de la vigilia de cada clase (munecoVg). `__gestosVigiliaViejos` vuelve al de antes, que va al lado (munecoVgx) en las
 *  siete clases que lo cambiaron; la arcanista no cambió y no lo tiene. */
const accGesto = (clase: string) => (G.__gestosVigiliaViejos && recetaDe(clase, 'munecoVgx26') ? 'munecoVgx' : 'munecoVg');
export function grandeB(clase: string, cuerpo: any, equipo: any, firma: string, K: number, prio: number): GrandeB | null {
  const horneado = firma === 'base' || G.__vigiliaBHorneada;
  // lo horneado que mejor llena K sin pasarse (o el más chico)
  const zb = ZB.find((z) => z <= K * 1.04) ?? ZB[ZB.length - 1];
  const rpH = cuadrosHeroe(clase, 'munecoV' + suf(zb), 'so'), gsH = cuadrosHeroe(clase, accGesto(clase) + suf(zb), 'so');
  if (!rpH.length) return null; // (manifiesto sin la vigilia nueva: lo de antes)
  const manoDe = (z0: number, k: number) => (i: number, g: boolean) => { const m = recetaDe(clase, (g ? accGesto(clase) : 'munecoV') + suf(z0))?.manoL?.[i]; return m ? [m[0] * k, m[1] * k] as [number, number] : null; };
  const zH = zb <= K * 1.04 ? 1 : K / zb;
  if (horneado) return { reposo: rpH, gesto: gsH.length ? gsH : null, gestoListo: gsH.length > 0, z: zH, sil: false, mano: manoDe(zb, 1), info: { fuente: 'horneado', zoom: zb } };
  const zoom = Math.max(1, Math.round(K * 20) / 20), k0 = 'vig|' + firma + '|V|' + zoom;
  const r = enVivo(k0 + '|r', clase, cuerpo, equipo, firma, recetaDe(clase, 'munecoV26'), zoom, prio + 2, salteado(recetaDe(clase, 'munecoV26')?.n ?? 48));
  const reposoListo = !!r && r.hechos >= r.orden.length;
  const ag = accGesto(clase), g = enVivo(k0 + '|' + ag, clase, cuerpo, equipo, firma, recetaDe(clase, ag + '26'), zoom, prio + 1, Array.from({ length: recetaDe(clase, ag + '26')?.n ?? 0 }, (_, i) => i));
  if (!r || r.hechos === 0) return { reposo: rpH, gesto: null, gestoListo: false, z: zH, sil: true, mano: () => null, info: { fuente: 'pintando', hechos: 0 } };
  const gl = !!g && g.hechos >= g.orden.length && reposoListo;
  return { reposo: r.fs, gesto: gl ? g!.fs : null, gestoListo: gl, z: 1, sil: false, mano: manoDe(2.6, zoom / 2.6), info: { fuente: 'vivo', zoom, hechos: r.hechos + (g?.hechos ?? 0), n: r.orden.length + (g?.orden.length ?? 0), msReposo: Math.round(r.tFin), msGesto: Math.round(g?.tFin ?? -1) } };
}

// ------------------------------------------------------------------ la carta
export function cartaB(clase: string, cuerpo: any, equipo: any, firma: string, zoomCarta: number): { fs: (Cuadro | null)[]; z: number; sil: boolean } | null {
  const fsH = cuadrosHeroe(clase, 'munecoVc14', 'so');
  if (!fsH.length) return null;
  if (firma === 'base' || G.__vigiliaBHorneada) return { fs: fsH, z: zoomCarta / 1.4, sil: false };
  const pl = recetaDe(clase, 'munecoVc14'), zoom = Math.max(0.6, Math.round(zoomCarta * 20) / 20);
  // (en vivo la mitad de los cuadros: unas cuantas cartas a la vez pintan mucho)
  const orden = salteado(pl?.n ?? 24).filter((i) => i % 2 === 0);
  const v = enVivo('vig|' + firma + '|C|' + zoom, clase, cuerpo, equipo, firma, pl, zoom, 0, orden);
  if (!v || v.hechos === 0) return { fs: fsH, z: zoomCarta / 1.4, sil: true };
  return { fs: v.fs, z: 1, sil: false };
}

/** El cuadro pintado más cercano a i (cíclico; null si no hay ninguno). */
export function cercanoB(fs: (Cuadro | null)[], i: number): Cuadro | null {
  const n = fs.length; if (!n) return null;
  for (let d = 0; d <= n / 2; d++) { const a = fs[(((i - d) % n) + n) % n], b = fs[(i + d) % n]; if (a) return a; if (b) return b; }
  return null;
}
/** Que el grande del héroe se vaya pintando antes de entrar a la vigilia (desde la portada, con menos prioridad). */
export function precalentarB(clase: string, cuerpo: any, equipo: any, firma: string, K: number) { grandeB(clase, cuerpo, equipo, firma, K, -1); }
(globalThis as any).__vigiliaBVivos = () => [...vivos.entries()].map(([k, v]) => [k, v.hechos, v.orden.length, Math.round(v.tFin)]);

// ------------------------------------------------------------------ la luz arcana de la arcanista
const hash = (a: number, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const env = (u: number, a: number, b: number, c: number, d: number) => { const s = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); }; return u <= a || u >= d ? 0 : u < b ? s((u - a) / (b - a)) : u <= c ? 1 : 1 - s((u - c) / (d - c)); };
/**
 * El gesto de la arcanista (u de 0 a 1, -1 en el reposo): la luz arcana nace en la mano libre mientras la alza y la mira (un núcleo frío
 * que late, motas que giran en un óvalo, runas de pixel que suben) y al soltarla hacia adelante se va en una ráfaga de motas. En el reposo
 * el orbe del báculo respira apenas. `mx, my`: la mano; `ox, oy`: el orbe (la punta del báculo). Todo a puntos enteros de Z.
 */
export function luzArcana(c: CanvasRenderingContext2D, mx: number | null, my: number | null, ox: number | null, oy: number | null, K: number, u: number, t: number) {
  const Z = Math.max(1, Math.round(K * 0.85)), cel = (x: number, y: number, z: number) => c.fillRect(Math.round(x / z) * z, Math.round(y / z) * z, z, z);
  c.save(); c.globalCompositeOperation = 'lighter';
  const enG = u >= 0, nace = enG ? env(u, 0.18, 0.36, 0.62, 0.7) : 0, suelta = enG ? env(u, 0.6, 0.66, 0.74, 0.9) : 0, lat = 0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1);
  // el orbe del báculo: respira siempre, se enciende con la mano
  if (ox != null && oy != null) {
    const k = (0.22 + 0.1 * Math.sin(t * 2.1)) + 0.5 * nace + 0.4 * suelta, r = (7 + 5 * nace) * K;
    const g = c.createRadialGradient(ox, oy, 0, ox, oy, r); g.addColorStop(0, `rgba(170,190,255,${0.55 * k})`); g.addColorStop(0.45, `rgba(110,120,255,${0.22 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(ox - r, oy - r, r * 2, r * 2);
    for (let i = 0; i < 5; i++) { const e = (t * 0.5 + hash(i, 61)) % 1, a = hash(i, 62) * 6.28 + t * 1.3; c.fillStyle = `rgba(180,200,255,${(1 - e) * 0.6 * k})`; cel(ox + Math.cos(a) * 4 * K * (0.4 + e), oy + Math.sin(a) * 2 * K - e * 10 * K, Z); }
  }
  if (enG && mx != null && my != null && nace + suelta > 0.01) {
    const k = Math.max(nace, suelta * 0.9) * lat;
    // el aire frío alrededor de la mano
    const gr = 24 * K, g = c.createRadialGradient(mx, my, 0, mx, my, gr); g.addColorStop(0, `rgba(150,175,255,${0.42 * k})`); g.addColorStop(0.35, `rgba(120,90,255,${0.16 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(mx - gr, my - gr, gr * 2, gr * 2);
    // el núcleo: una cruz de pixel blanca azulada que late
    const nz = Z * (nace > 0.6 ? 2 : 1);
    c.fillStyle = `rgba(235,242,255,${0.9 * k})`; cel(mx, my - 2 * K, nz); cel(mx - nz, my - 2 * K, nz); cel(mx + nz, my - 2 * K, nz); cel(mx, my - 2 * K - nz, nz); cel(mx, my - 2 * K + nz, nz);
    // motas que giran en un óvalo alrededor de la mano (con su estela)
    for (let i = 0; i < 14; i++) {
      const a0 = hash(i, 71) * 6.283, vel = 2.2 + hash(i, 72) * 1.6, rr = (6 + hash(i, 73) * 9) * K * (0.6 + 0.4 * nace);
      for (let tr = 2; tr >= 0; tr--) { const a = a0 + (t - tr * 0.04) * vel; const al = k * (1 - tr * 0.33) * (0.5 + 0.5 * hash(i, 74)); c.fillStyle = tr === 0 && hash(i, 75) < 0.3 ? `rgba(240,245,255,${al})` : `rgba(${130 + Math.round(60 * hash(i, 76))},150,255,${al})`; cel(mx + Math.cos(a) * rr, my - 2 * K + Math.sin(a) * rr * 0.45, Z); }
    }
    // runas que suben de la palma y se apagan
    for (let i = 0; i < 6; i++) {
      const e = (t * 0.6 + hash(i, 81)) % 1, x = mx + (hash(i, 82) - 0.5) * 10 * K, y = my - 4 * K - e * 22 * K, al = nace * (1 - e) * 0.8;
      if (al <= 0.02) continue; c.fillStyle = `rgba(170,150,255,${al})`;
      const f = Math.floor(hash(i, 83) * 3); cel(x, y, Z); if (f !== 0) cel(x + Z, y, Z); if (f !== 1) cel(x, y - Z, Z); if (f === 2) cel(x - Z, y + Z, Z);
    }
    // la ráfaga al soltarla: motas que salen hacia adelante (a la izquierda abajo de la pantalla, hacia la fogata) y se abren
    if (suelta > 0) {
      const e0 = Math.max(0, Math.min(1, (u - 0.62) / 0.3));
      for (let i = 0; i < 30; i++) {
        const e = e0 - hash(i, 91) * 0.25; if (e <= 0 || e >= 1) continue;
        const a = Math.PI * (0.85 + 0.35 * (hash(i, 92) - 0.5)), v = (30 + 50 * hash(i, 93)) * K;
        for (let tr = 2; tr >= 0; tr--) { const ee = Math.max(0, e - tr * 0.05), al = (1 - e) * (1 - tr * 0.3); c.fillStyle = ee < 0.3 && tr === 0 ? `rgba(245,248,255,${al})` : `rgba(${120 + Math.round(70 * hash(i, 94))},140,255,${al * 0.85})`; cel(mx + Math.cos(a) * v * ee, my - 2 * K + Math.sin(a) * v * ee * 0.5 - 6 * K * ee, Z); }
      }
    }
  }
  c.restore();
}
